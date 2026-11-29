import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  buildTesseractModel,
  generateArtifacts,
  loadQuiz,
  loadSpec,
  parseCsvRows,
  runInvarianceAudit,
  scoreQuiz,
  validateDomainMapping,
  type DomainExamplesFile,
} from './iomEngine.ts';
import {
  getProjectRoot,
  isNodeRuntime,
  nodeFileExists,
  readNodeJsonFile,
  readNodeTextFile,
} from './nodeRuntime.ts';
import {
  buildTcaauCoreSnapshot,
  extractUnorderedMirrorPairs,
  loadTcaauCore,
  verifyTcaauCore,
} from './tcaauCore.ts';

function withoutGlobalProcess<T>(fn: () => T): T {
  const desc = Object.getOwnPropertyDescriptor(globalThis, 'process');
  Object.defineProperty(globalThis, 'process', {
    value: undefined,
    configurable: true,
    writable: true,
  });
  try {
    return fn();
  } finally {
    if (desc) {
      Object.defineProperty(globalThis, 'process', desc);
    }
  }
}

test('nodeRuntime helpers operate in Node and fail safely when globalThis.process is absent', () => {
  assert.equal(isNodeRuntime(), true);
  assert.equal(getProjectRoot(), process.cwd());
  assert.equal(nodeFileExists('data/iom_spec.json'), true);
  assert.equal(nodeFileExists('data/no_such_file.json'), false);

  const rawPairs = readNodeTextFile('datasets/independent_eval/instrument/pairs.csv');
  assert.ok(parseCsvRows(rawPairs).length > 0);

  withoutGlobalProcess(() => {
    assert.equal(isNodeRuntime(), false);
    assert.equal(nodeFileExists('data/iom_spec.json'), false);
    assert.throws(() => getProjectRoot(), /navegador/);
    assert.throws(() => readNodeTextFile('data/iom_spec.json'), /fuera de Node\.js/);
  });
});

test('iomEngine and tcaauCore run cleanly without globalThis.process when preloaded data is supplied', () => {
  const spec = loadSpec();
  const core = loadTcaauCore();
  const domainData = readNodeJsonFile<DomainExamplesFile>('experiments/domain_mapping/examples.json');
  const quiz = loadQuiz();

  const browserResult = withoutGlobalProcess(() => {
    const artifacts = generateArtifacts(spec);
    const tesseract = buildTesseractModel();
    const invariance = runInvarianceAudit(artifacts.relationCandidates);
    const domain = validateDomainMapping(artifacts, domainData);
    const quizScore = scoreQuiz({ Q1: quiz.questions[0].answer }, quiz);
    const mirrorPairs = extractUnorderedMirrorPairs(artifacts);
    const snapshot = buildTcaauCoreSnapshot(core, {
      artifacts,
      filePresence: {
        canonicalPdf: true,
        canonicalDiagram: true,
        manifest: true,
      },
    });
    const verification = verifyTcaauCore(core, {
      artifacts,
      filePresence: {
        canonicalPdf: true,
        canonicalDiagram: true,
        manifest: true,
      },
    });

    return {
      artifacts,
      tesseract,
      invariance,
      domain,
      quizScore,
      mirrorPairs,
      snapshot,
      verification,
    };
  });

  assert.equal(browserResult.artifacts.counts.partitionValid, true);
  assert.equal(browserResult.artifacts.fixedPoint.idempotent, true);
  assert.equal(browserResult.tesseract.verification.cleanFormVerified, true);
  assert.equal(browserResult.invariance.invariance_non_trivial, true);
  assert.equal(browserResult.domain.fail, 0);
  assert.equal(browserResult.quizScore.total, quiz.questions.length);
  assert.equal(browserResult.mirrorPairs.length, 39);
  assert.equal(browserResult.snapshot.verification.valid, true);
  assert.equal(browserResult.verification.corePass1Hash, browserResult.snapshot.verification.corePass1Hash);
});

test('iomEngine.ts and tcaauCore.ts contain no top-level process.cwd() or runtime node:* imports', () => {
  for (const relPath of ['src/iomEngine.ts', 'src/tcaauCore.ts']) {
    const src = fs.readFileSync(path.join(process.cwd(), relPath), 'utf-8');
    assert.equal(/\bprocess\.cwd\s*\(/.test(src), false, `${relPath} must not call process.cwd()`);
    assert.equal(
      /^import\s+(?!type\b).*['"]node:/m.test(src),
      false,
      `${relPath} must not have runtime node:* imports`
    );
  }
});
