import specJson from '../data/iom_spec.json';
import coreJson from '../data/tcaau_core.json';
import annotationsJson from '../datasets/independent_eval/annotations.json';
import ruleReferenceJson from '../datasets/independent_eval/rule_reference.json';
import pairsCsv from '../datasets/independent_eval/instrument/pairs.csv?raw';
import domainExamplesJson from '../experiments/domain_mapping/examples.json';
import quizJson from '../experiments/learning/quiz_blind_protocol.json';
import manifestRaw from '../MANIFEST.sha256?raw';
import {
  buildTesseractModel,
  generateArtifacts,
  loadIndependentEvalData,
  loadQuiz,
  loadSpec,
  runInvarianceAudit,
  scoreIndependentEval,
  scoreQuiz,
  validateDomainMapping,
  type AnnotationsPayload,
  type DomainExamplesFile,
  type IomSpec,
  type QuizData,
} from './iomEngine.ts';
import {
  buildTcaauCoreSnapshot,
  type TcaauCoreDocument,
  type TcaauCoreFilePresence,
} from './tcaauCore.ts';

export const embeddedSpec = specJson as unknown as IomSpec;
export const embeddedCore = coreJson as unknown as TcaauCoreDocument;
export const embeddedAnnotations = annotationsJson as unknown as AnnotationsPayload;
export const embeddedRuleReference = ruleReferenceJson as unknown as Record<
  string,
  { rule_label: string; notes: string }
>;
export const embeddedPairsCsv = pairsCsv;
export const embeddedDomainExamples = domainExamplesJson as unknown as DomainExamplesFile;
export const embeddedQuiz = quizJson as unknown as QuizData;
export const embeddedManifest = manifestRaw;

async function assetExists(urlPath: string): Promise<boolean> {
  try {
    const res = await fetch(urlPath, { method: 'HEAD' });
    return res.ok;
  } catch {
    return false;
  }
}

async function resolveFilePresence(): Promise<TcaauCoreFilePresence> {
  const [canonicalPdf, canonicalDiagram] = await Promise.all([
    assetExists('/assets/aistudio/teoria-completa-tcaau__2__47bdc33d.pdf'),
    assetExists('/assets/aistudio/LRGF13_73e96eed.jpg'),
  ]);
  return {
    canonicalPdf,
    canonicalDiagram,
    manifest: embeddedManifest.trim().length > 0,
  };
}

export function loadSpecPayload() {
  const spec = loadSpec(embeddedSpec);
  const artifacts = generateArtifacts(spec);
  return {
    spec,
    counts: artifacts.counts,
    fixedPoint: artifacts.fixedPoint,
    vectorSteps: artifacts.vectorSteps,
    expandedCategories: artifacts.expandedCategories,
  };
}

export function loadTriadsPayload() {
  const artifacts = generateArtifacts(embeddedSpec);
  return {
    nodes: artifacts.nodes,
    relationCandidates: artifacts.relationCandidates,
    counts: artifacts.counts,
  };
}

export function runInvariancePayload(corruptCandidateIndex?: number) {
  const artifacts = generateArtifacts(embeddedSpec);
  const report = runInvarianceAudit(artifacts.relationCandidates, corruptCandidateIndex);
  return {
    fixedPoint: artifacts.fixedPoint,
    counts: artifacts.counts,
    invariance: report,
  };
}

export function loadIndependentEvalPayload() {
  const { annotations, ruleReference, pairs } = loadIndependentEvalData({
    annotations: embeddedAnnotations,
    ruleReference: embeddedRuleReference,
    pairsCsv: embeddedPairsCsv,
  });
  const report = scoreIndependentEval(annotations, ruleReference);
  return { annotations, ruleReference, pairs, report };
}

export function scoreIndependentEvalPayload(
  annotations: AnnotationsPayload,
  minAnnotators = 3
) {
  const report = scoreIndependentEval(annotations, embeddedRuleReference, minAnnotators);
  return { report };
}

export function loadDomainMappingPayload() {
  const artifacts = generateArtifacts(embeddedSpec);
  return validateDomainMapping(artifacts, embeddedDomainExamples);
}

export function loadQuizPayload(): QuizData {
  return loadQuiz(embeddedQuiz);
}

export function scoreQuizPayload(answers: Record<string, string>) {
  return scoreQuiz(answers, embeddedQuiz);
}

export function loadTesseractPayload() {
  return buildTesseractModel();
}

export async function loadTcaauCorePayload() {
  return buildTcaauCoreSnapshot(
    embeddedCore,
    generateArtifacts(embeddedSpec),
    await resolveFilePresence()
  );
}
