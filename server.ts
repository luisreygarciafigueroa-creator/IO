import express from 'express';
import http from 'node:http';
import path from 'node:path';
import fs from 'node:fs';
import {
  buildTesseractModel,
  evaluatePairRule,
  generateArtifacts,
  loadIndependentEvalData,
  loadQuiz,
  loadSpec,
  runInvarianceAudit,
  scoreIndependentEval,
  scoreQuiz,
  validateDomainMapping,
} from './src/iomEngine.ts';
import type { AnnotationsPayload, GeneratedArtifacts } from './src/iomEngine.ts';
import { buildTcaauCoreSnapshot } from './src/tcaauCore.ts';
import { hasPathTraversal, resolveExistingStaticAsset } from './src/assetPaths.ts';
import {
  validateIndependentEvalBody,
  validateInvarianceBody,
  validateQuizScoreBody,
  validateRuleCheckBody,
} from './src/apiValidation.ts';

let cachedArtifacts: GeneratedArtifacts | null = null;

function getArtifacts(): GeneratedArtifacts {
  if (!cachedArtifacts) {
    cachedArtifacts = generateArtifacts();
  }
  return cachedArtifacts;
}

function sendInternalError(res: express.Response, context: string, error: unknown) {
  console.error(`[IOM API Error] ${context}:`, error);
  return res.status(500).json({ error: 'Error interno del servidor.' });
}

function readCliFlag(flagName: string): string | undefined {
  const idx = process.argv.indexOf(flagName);
  if (idx !== -1 && idx + 1 < process.argv.length) {
    return process.argv[idx + 1];
  }
  const prefix = `${flagName}=`;
  const eqArg = process.argv.find((arg) => arg.startsWith(prefix));
  return eqArg ? eqArg.slice(prefix.length) : undefined;
}

const PORT = Number(readCliFlag('--port') ?? process.env.PORT ?? 3000);
const HOST = readCliFlag('--host') ?? process.env.HOST ?? '0.0.0.0';

async function startServer() {
  const app = express();
  const httpServer = http.createServer(app);
  app.disable('x-powered-by');
  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');
    const urlPath = req.originalUrl.split('?')[0] ?? '';
    if (hasPathTraversal(urlPath)) {
      return res.status(400).json({ error: 'Ruta inválida.' });
    }
    return next();
  });
  app.use(express.json({ limit: '256kb' }));
  app.use(
    (
      err: unknown,
      _req: express.Request,
      res: express.Response,
      next: express.NextFunction
    ) => {
      if (err && typeof err === 'object') {
        const errObj = err as { type?: string; status?: number };
        if (errObj.type === 'entity.too.large' || errObj.status === 413) {
          return res.status(413).json({ error: 'El cuerpo JSON excede el límite permitido (256 KB).' });
        }
        if (errObj.type === 'entity.parse.failed' || errObj.status === 400 || err instanceof SyntaxError) {
          return res.status(400).json({ error: 'JSON inválido en el cuerpo de la solicitud.' });
        }
      }
      return next(err);
    }
  );

  // API Routes
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'iom-informational-unit', port: PORT });
  });

  app.get('/api/spec', (_req, res) => {
    try {
      const spec = loadSpec();
      const artifacts = getArtifacts();
      res.json({
        spec,
        counts: artifacts.counts,
        fixedPoint: artifacts.fixedPoint,
        vectorSteps: artifacts.vectorSteps,
        expandedCategories: artifacts.expandedCategories,
      });
    } catch (error) {
      return sendInternalError(res, 'GET /api/spec', error);
    }
  });

  app.get('/api/triads', (_req, res) => {
    try {
      const artifacts = getArtifacts();
      res.json({
        nodes: artifacts.nodes,
        relationCandidates: artifacts.relationCandidates,
        counts: artifacts.counts,
      });
    } catch (error) {
      return sendInternalError(res, 'GET /api/triads', error);
    }
  });

  app.post('/api/rule-check', (req, res) => {
    try {
      const parsed = validateRuleCheckBody(req.body);
      if (!parsed.ok) {
        return res.status(400).json({ error: parsed.error });
      }
      return res.json(evaluatePairRule(parsed.source, parsed.target));
    } catch (error) {
      return sendInternalError(res, 'POST /api/rule-check', error);
    }
  });

  app.post('/api/invariance', (req, res) => {
    try {
      const artifacts = getArtifacts();
      const parsed = validateInvarianceBody(req.body, artifacts.relationCandidates.length);
      if (!parsed.ok) {
        return res.status(400).json({ error: parsed.error });
      }
      const report = runInvarianceAudit(artifacts.relationCandidates, parsed.corruptCandidateIndex);
      return res.json({
        fixedPoint: artifacts.fixedPoint,
        counts: artifacts.counts,
        invariance: report,
      });
    } catch (error) {
      return sendInternalError(res, 'POST /api/invariance', error);
    }
  });

  app.get('/api/independent-eval', (_req, res) => {
    try {
      const { annotations, ruleReference, pairs } = loadIndependentEvalData();
      const report = scoreIndependentEval(annotations, ruleReference);
      res.json({
        annotations,
        ruleReference,
        pairs,
        report,
      });
    } catch (error) {
      return sendInternalError(res, 'GET /api/independent-eval', error);
    }
  });

  app.post('/api/independent-eval/score', (req, res) => {
    try {
      const parsed = validateIndependentEvalBody(req.body);
      if (!parsed.ok) {
        return res.status(400).json({ error: parsed.error });
      }
      const base = loadIndependentEvalData();
      const payload = parsed.annotations ?? base.annotations;
      const report = scoreIndependentEval(payload, base.ruleReference, parsed.minAnnotators);
      return res.json({ report });
    } catch (error) {
      return res.status(400).json({ error: 'No fue posible calcular el acuerdo con los datos proporcionados.' });
    }
  });

  app.get('/api/domain-mapping', (_req, res) => {
    try {
      const artifacts = getArtifacts();
      const validation = validateDomainMapping(artifacts);
      res.json(validation);
    } catch (error) {
      return sendInternalError(res, 'GET /api/domain-mapping', error);
    }
  });

  app.get('/api/quiz', (_req, res) => {
    try {
      const quiz = loadQuiz();
      res.json(quiz);
    } catch (error) {
      return sendInternalError(res, 'GET /api/quiz', error);
    }
  });

  app.post('/api/quiz/score', (req, res) => {
    try {
      const parsed = validateQuizScoreBody(req.body);
      if (!parsed.ok) {
        return res.status(400).json({ error: parsed.error });
      }
      const result = scoreQuiz(parsed.answers);
      return res.json(result);
    } catch (error) {
      return sendInternalError(res, 'POST /api/quiz/score', error);
    }
  });

  app.get('/api/tesseract', (_req, res) => {
    try {
      res.json(buildTesseractModel());
    } catch (error) {
      return sendInternalError(res, 'GET /api/tesseract', error);
    }
  });

  app.get('/api/tcaau-core', (_req, res) => {
    try {
      res.json(buildTcaauCoreSnapshot());
    } catch (error) {
      return sendInternalError(res, 'GET /api/tcaau-core', error);
    }
  });

  const coreJsonPath = path.join(process.cwd(), 'data', 'tcaau_core.json');
  const sendCoreJson = (
    req: express.Request,
    res: express.Response,
    next: express.NextFunction
  ) => {
    if (
      'import' in req.query ||
      'raw' in req.query ||
      'url' in req.query ||
      req.headers['sec-fetch-dest'] === 'script'
    ) {
      return next();
    }
    if (!fs.existsSync(coreJsonPath)) {
      return res.status(404).json({ error: 'tcaau_core.json not found' });
    }
    return res.type('application/json; charset=utf-8').sendFile(coreJsonPath);
  };
  app.get('/tcaau_core.json', sendCoreJson);
  app.get('/assets/aistudio/tcaau_core.json', sendCoreJson);
  app.get('/data/tcaau_core.json', sendCoreJson);

  const dualSuitePath = path.join(process.cwd(), 'scripts', 'validate_dual_dec25.py');
  app.get('/scripts/validate_dual_dec25.py', (_req, res) => {
    if (!fs.existsSync(dualSuitePath)) {
      return res.status(404).json({ error: 'validate_dual_dec25.py not found' });
    }
    return res.type('text/plain; charset=utf-8').sendFile(dualSuitePath);
  });

  app.use('/assets', (req, res, next) => {
    const cleanPath = req.originalUrl.split('?')[0] ?? '';
    const assetPath = resolveExistingStaticAsset(
      [path.join(process.cwd(), 'public'), path.join(process.cwd(), 'dist')],
      cleanPath
    );
    if (assetPath) {
      return next();
    }
    return res.status(404).json({ error: 'Recurso no encontrado.' });
  });

  const isProd = process.env.NODE_ENV === 'production';
  const distDir = path.join(process.cwd(), 'dist');
  const publicDir = path.join(process.cwd(), 'public');

  let viteInstance: { close: () => Promise<void> } | null = null;
  if (!isProd || !fs.existsSync(distDir)) {
    const vitePromise = import('vite').then(async ({ createServer: createViteServer }) => {
      const server = await createViteServer({
        server: {
          middlewareMode: true,
          hmr: false,
          ws: false,
        },
        appType: 'spa',
      });
      viteInstance = server;
      return server;
    });
    vitePromise.catch((err) => {
      console.error('Failed to initialize Vite middleware:', err);
      process.exit(1);
    });
    app.use(async (req, res, next) => {
      try {
        const vite = await vitePromise;
        return vite.middlewares(req, res, next);
      } catch (err) {
        return next(err);
      }
    });
  } else {
    app.use(express.static(distDir));
    if (fs.existsSync(publicDir)) {
      app.use(express.static(publicDir));
    }
    app.get('/{*splat}', (req, res) => {
      if (req.path.startsWith('/api/')) {
        return res.status(404).json({ error: 'API route not found' });
      }
      return res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  let shuttingDown = false;
  const shutdown = (signal: string) => {
    if (shuttingDown) return;
    shuttingDown = true;
    console.log(`Received ${signal}, shutting down IOM server...`);
    const forceExit = setTimeout(() => process.exit(0), 3000);
    forceExit.unref?.();
    Promise.resolve()
      .then(() => viteInstance?.close())
      .catch(() => {})
      .finally(() => {
        httpServer.close(() => {
          clearTimeout(forceExit);
          process.exit(0);
        });
      });
  };
  process.once('SIGTERM', () => shutdown('SIGTERM'));
  process.once('SIGINT', () => shutdown('SIGINT'));

  httpServer.on('error', (err) => {
    console.error('IOM server failed to listen:', err);
    process.exit(1);
  });

  httpServer.listen(PORT, HOST, () => {
    console.log(`IOM server listening on http://${HOST}:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
