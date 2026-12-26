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
  parseCsvRows,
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

export type { TcaauCoreFilePresence };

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

export async function resolveFilePresence(): Promise<TcaauCoreFilePresence> {
  const [
    dec25DualSideA,
    dec25DualSideB,
    dec25DualPythonSuite,
    dec18Pdf,
    dec18PythonSuite,
    dec18CrossDiagram,
    dec16Pdf,
    dec16PythonSuite,
    dec16CrossDiagram,
    dec16OntologicalAnalysisPdf,
    dec15DictamenErrata,
    dec14AutoemparejamientoPdf,
    dec14AutoemparejamientoPythonSuite,
    dec14AutoemparejamientoCrossDiagram,
    priorDec14AutoemparejamientoPdf,
    priorDec14AutoemparejamientoPythonSuite,
    priorDec14AutoemparejamientoCrossDiagram,
    principalDec13Pdf,
    morningDec13PrincipalPdf,
    priorDec13PrincipalPdf,
    updatedCanonicalPdf,
    priorDec10CanonicalPdf,
    priorUnpublishedDec9Pdf,
    priorReissuedCanonicalPdf,
    canonicalPdf,
    tableEditionPdf,
    priorTableEditionPdf,
    companionHtmlSite,
    technicalSpecPdf,
    positionPaperPdf,
    ontologicalDictamenPdf,
    academicDictamenPdf,
    technicalAuditReportPdf,
    clausuraAuditReportPdf,
    v1104AuditReportPdf,
    v110AuditReportPdf,
    v110ExclusiveAuditReportPdf,
    v110PrincipalAuditReportPdf,
    morningDec13AuditReportPdf,
    pythonAuditSuite,
    horizontalPythonSuite,
    v110PythonSuite,
    v110ExclusivePythonSuite,
    v110PrincipalPythonSuite,
    morningDec13PythonSuite,
    horizontalTestNoteImage,
    horizontalCiNoteImage,
    principalCrossDiagram,
    morningDec13CrossDiagram,
    exclusiveVerticalDiagram,
    exclusiveHorizontalDiagram,
    crossFamilyHorizontalDiagram,
    crossFamilyVerticalDiagram,
    tesseractCross4AxisDiagram,
    tcdAuditedSource,
    priorTcdAuditedSource,
    canonicalDiagramBilateral,
    matrixBlocksDiagram,
    figure3LaminaDiagram,
    prior20261207LaminaDiagram,
    priorIoDiagram,
    priorMixedDiagram,
    figure3Diagram,
  ] = await Promise.all([
    assetExists('/assets/aistudio/lado_A_210306e0.jpg'),
    assetExists('/assets/aistudio/lado_B_7d101082.jpg'),
    assetExists('/scripts/validate_dual_dec25.py'),
    assetExists('/assets/aistudio/Teor_a_completa_TCAAU___edici_n_18_de_diciembre_de_2026_85e82479.pdf'),
    assetExists('/assets/aistudio/Suite_de_validaci_n_corregida___18-dic-2026_0b2e1362.py'),
    assetExists('/assets/aistudio/IMG_20261218_142018_073929e8.jpg'),
    assetExists('/assets/aistudio/Teor_a_completa_TCAAU___edici_n_16_de_diciembre_de_2026_8191210f.pdf'),
    assetExists('/assets/aistudio/Suite_de_validaci_n___autoemparejamiento_16-dic-2026_4109aea1.py'),
    assetExists('/assets/aistudio/1797483447182_84dfe6f5.jpg'),
    assetExists(
      '/assets/aistudio/An_lisis_Ontol_gico_de_la_TCAAU-_Autocreaci_n__Din_micas_de_Clausura_y_Colapso_Especular_en_Sistemas_Sin_Contenedor_Ex_geno_7f6c8d9a.pdf'
    ),
    assetExists(
      '/assets/aistudio/Nota_de_errata_del_dictamen___15_de_diciembre_de_2026_7d4c868f.md'
    ),
    assetExists(
      '/assets/aistudio/Teor_a_completa_TCAAU___edici_n_14_de_diciembre_de_2026__reemitida_20330fa7.pdf'
    ),
    assetExists(
      '/assets/aistudio/Suite_de_validaci_n___autoemparejamiento_v2_corregida__14-dic-2026_bf863985.py'
    ),
    assetExists('/assets/aistudio/IMG_20261214_204247_c1433db3.jpg'),
    assetExists(
      '/assets/aistudio/Teor_a_completa_TCAAU___edici_n_14_de_diciembre_de_2026__autoemparejamiento_965d592e.pdf'
    ),
    assetExists(
      '/assets/aistudio/Suite_de_validaci_n___autoemparejamiento__14-dic-2026_c1d990f3.py'
    ),
    assetExists('/assets/aistudio/1797287844801_edd06281.jpg'),
    assetExists(
      '/assets/aistudio/Teor_a_completa_TCAAU___edici_n_13_de_diciembre_de_2026__composici_n_principal_de_la_tarde_024da2a7.pdf'
    ),
    assetExists(
      '/assets/aistudio/Teor_a_completa_TCAAU___reemisi_n_13_de_diciembre_de_2026__tres_involuciones_177c2282.pdf'
    ),
    assetExists(
      '/assets/aistudio/Teor_a_completa_TCAAU___edici_n_13_de_diciembre_de_2026__composici_n_principal_e87efb7d.pdf'
    ),
    assetExists(
      '/assets/aistudio/Teor_a_completa_TCAAU___edici_n_v1.1.0__11_de_diciembre_de_2026_16e7caed.pdf'
    ),
    assetExists('/assets/aistudio/teoria-completa-tcaau_405ca50f.pdf'),
    assetExists('/assets/aistudio/teoria-completa-tcaau_ebe53c70.pdf'),
    assetExists('/assets/aistudio/teoria-completa-tcaau_983a176e.pdf'),
    assetExists(
      '/assets/aistudio/Teor_a_completa_de_la_Creaci_n_Aut_noma_Absoluta_del_Universo___edici_n_de_las_dos_l_neas_3d434406.pdf'
    ),
    assetExists('/assets/aistudio/teoria-completa-tcaau_1f44ae1d.pdf'),
    assetExists('/assets/aistudio/Teor_a_completa_TCAAU___edici_n_de_la_tabla_6b9dbf46.pdf'),
    assetExists(
      '/assets/aistudio/TCAAU___Teor_a_de_la_Creaci_n_Aut_noma_Absoluta_del_Universo_5161916a.html'
    ),
    assetExists(
      '/assets/aistudio/ESPECIFICACI_N_T_CNICA-_VERIFICABILIDAD_COMPUTACIONAL_Y_L_GICA_DEL_N_CLEO_INFORMACIONAL_IOM_v1.10.0_-_TCD_410d3133.pdf'
    ),
    assetExists(
      '/assets/aistudio/Documento_de_Posici_n-_Resonancias_Ontol_gicas__Isomorfismos_y_Fronteras_Inmanentes_de_la_TCD_frente_a_Marcos_Te_ricos_Externos_85f99240.pdf'
    ),
    assetExists(
      '/assets/aistudio/DICTAMEN_DE_VERIFICACI_N_ONTOL_GICA-_EVALUACI_N_DE_FORMALIZACI_N__INVARIANCIA_Y_TRAZABILIDAD_EJECUTABLE_DEL_SISTEMA_TCD-TCAAU_77b9be4e.pdf'
    ),
    assetExists(
      '/assets/aistudio/DICTAMEN_ACAD_MICO_Y_EVALUACI_N_CR_TICA_DEL_PROGRAMA_DE_INVESTIGACI_N_TCD__IOM_V1.10.0__241cd8f5.pdf'
    ),
    assetExists(
      '/assets/aistudio/INFORME_DE_AUDITOR_A_T_CNICA_E_INTEGRAL-_SISTEMA_IOM_v1.10.0_Y_TEOR_A_DE_LA_CLAUSURA_DISTINCIONAL__TCD__2a47a3f1.pdf'
    ),
    assetExists(
      '/assets/aistudio/Informe_de_Auditor_a_T_cnica-_Clausura__Invariancia_y_Trazabilidad_del_Sistema_Formal_IOM_ec63efc8.pdf'
    ),
    assetExists(
      '/assets/aistudio/INFORME_DE_AUDITOR_A_T_CNICA-_VALIDACI_N_DETERMINISTA_Y_EVALUACI_N_DE_INVARIANTES_DEL_SISTEMA_IOM_v1.10.4_e49e1913.pdf'
    ),
    assetExists(
      '/assets/aistudio/Informe_de_Auditor_a_T_cnica_y_Determinista_del_Sistema_IOM-TCD__Versi_n_v1.1.0_-_Corte_Diciembre_2026__e409aa9d.pdf'
    ),
    assetExists(
      '/assets/aistudio/Informe_de_Auditor_a_Determinista-_Evaluaci_n_y_Validaci_n_T_cnica_del_Sistema_IOM-TCD_v1.1.0_e70c94af.pdf'
    ),
    assetExists(
      '/assets/aistudio/Informe_de_Auditor_a_T_cnica-_Evaluaci_n_de_Invariantes__Simetr_as_Algebraicas_y_Verificaci_n_Determinista_del_Protocolo_IOM-TCD_v1.1.0_262914af.pdf'
    ),
    assetExists(
      '/assets/aistudio/INFORME_DE_AUDITOR_A_T_CNICA-_VALIDACI_N_DETERMINISTA_Y_CONSISTENCIA_GEOM_TRICA_DEL_PROTOCOLO_IOM-TCD_v1.1.0_a3ce559d.pdf'
    ),
    assetExists(
      '/assets/aistudio/Suite-de-Validaci_n-y-Auditor_a-Determinista-IOM-v1.10.0-TCD-corregida_25a919bc.py'
    ),
    assetExists('/assets/aistudio/suite_validaci_n_horizontal_dc4f35ad.py'),
    assetExists(
      '/assets/aistudio/Suite-de-Validaci_n-y-Auditor_a-Determinista-IOM-v1.10.0-TCD-corregida_e9285ad8.py'
    ),
    assetExists('/assets/aistudio/suite_validaci_n_d917b1d7.py'),
    assetExists(
      '/assets/aistudio/Suite_de_validaci_n___composici_n_principal_de_la_tarde__13-dic-2026_72b98a64.py'
    ),
    assetExists('/assets/aistudio/suite_validaci_n_e113e015.py'),
    assetExists('/assets/aistudio/note_1210_024826362_ea5a938f.png'),
    assetExists('/assets/aistudio/note_1210_024443934_56e4a3db.png'),
    assetExists('/assets/aistudio/1797201317531_c4d56b84.jpg'),
    assetExists('/assets/aistudio/IMG_20261213_023853_ee1b7e17.jpg'),
    assetExists('/assets/aistudio/IMG_20261212_050121_dfb68466.jpg'),
    assetExists('/assets/aistudio/IMG_20261212_004712_f70e29e0.jpg'),
    assetExists('/assets/aistudio/IMG_20261211_050107_426a0dee.jpg'),
    assetExists('/assets/aistudio/IMG_20261211_051342_0046b5ed.jpg'),
    assetExists('/assets/aistudio/IMG_20261211_012037_77158aec.jpg'),
    assetExists('/assets/aistudio/TCD_533bc746.txt'),
    assetExists('/assets/aistudio/Paste_December_02__2026_-_4_54PM_5d874758'),
    assetExists('/assets/aistudio/1796507028106_21cb82f4.png'),
    assetExists('/assets/aistudio/IMG_20261210_020127_bd6fd9c8.jpg'),
    assetExists('/assets/aistudio/IMG_20261209_192106_6b2e0d05.jpg'),
    assetExists('/assets/aistudio/IMG_20261207_144142_778e4253.jpg'),
    assetExists('/assets/aistudio/IO_c803d324.png'),
    assetExists('/assets/aistudio/Meta_AI_teseracto_mixto_20261201_011833_25058c8b.png'),
    assetExists('/assets/aistudio/LR_e59ef9ae.jpg'),
  ]);
  return {
    dec25DualSideA,
    dec25DualSideB,
    dec25DualPythonSuite,
    dec18Pdf,
    dec18PythonSuite,
    dec18CrossDiagram,
    dec16Pdf,
    dec16PythonSuite,
    dec16CrossDiagram,
    dec16OntologicalAnalysisPdf,
    dec15DictamenErrata,
    dec14AutoemparejamientoPdf,
    dec14AutoemparejamientoPythonSuite,
    dec14AutoemparejamientoCrossDiagram,
    priorDec14AutoemparejamientoPdf,
    priorDec14AutoemparejamientoPythonSuite,
    priorDec14AutoemparejamientoCrossDiagram,
    principalDec13Pdf,
    morningDec13PrincipalPdf,
    priorDec13PrincipalPdf,
    updatedCanonicalPdf,
    priorDec10CanonicalPdf,
    priorUnpublishedDec9Pdf,
    priorReissuedCanonicalPdf,
    canonicalPdf,
    tableEditionPdf,
    priorTableEditionPdf,
    companionHtmlSite,
    technicalSpecPdf,
    positionPaperPdf,
    ontologicalDictamenPdf,
    academicDictamenPdf,
    technicalAuditReportPdf,
    clausuraAuditReportPdf,
    v1104AuditReportPdf,
    v110AuditReportPdf,
    v110ExclusiveAuditReportPdf,
    v110PrincipalAuditReportPdf,
    morningDec13AuditReportPdf,
    pythonAuditSuite,
    horizontalPythonSuite,
    v110PythonSuite,
    v110ExclusivePythonSuite,
    v110PrincipalPythonSuite,
    morningDec13PythonSuite,
    horizontalTestNoteImage,
    horizontalCiNoteImage,
    principalCrossDiagram,
    morningDec13CrossDiagram,
    exclusiveVerticalDiagram,
    exclusiveHorizontalDiagram,
    crossFamilyHorizontalDiagram,
    crossFamilyVerticalDiagram,
    tesseractCross4AxisDiagram,
    tcdAuditedSource,
    priorTcdAuditedSource,
    matrixBlocksDiagram,
    figure3LaminaDiagram,
    prior20261207LaminaDiagram,
    canonicalDiagram:
      canonicalDiagramBilateral &&
      matrixBlocksDiagram &&
      dec25DualSideA &&
      dec25DualSideB &&
      dec18CrossDiagram &&
      dec16CrossDiagram &&
      dec14AutoemparejamientoCrossDiagram &&
      priorDec14AutoemparejamientoCrossDiagram &&
      principalCrossDiagram &&
      morningDec13CrossDiagram &&
      exclusiveVerticalDiagram &&
      exclusiveHorizontalDiagram &&
      crossFamilyHorizontalDiagram &&
      crossFamilyVerticalDiagram &&
      tesseractCross4AxisDiagram &&
      figure3LaminaDiagram &&
      prior20261207LaminaDiagram &&
      horizontalTestNoteImage &&
      horizontalCiNoteImage &&
      priorIoDiagram &&
      priorMixedDiagram &&
      figure3Diagram,
    manifest: embeddedManifest.trim().length > 0,
  };
}

export function loadSpecPayload() {
  const artifacts = generateArtifacts(embeddedSpec);
  return {
    spec: embeddedSpec,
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
  const pairs = parseCsvRows(embeddedPairsCsv);
  const report = scoreIndependentEval(embeddedAnnotations, embeddedRuleReference);
  return {
    annotations: embeddedAnnotations,
    ruleReference: embeddedRuleReference,
    pairs,
    report,
  };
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
  return embeddedQuiz;
}

export function scoreQuizPayload(answers: Record<string, string>) {
  return scoreQuiz(answers, embeddedQuiz);
}

export function loadTesseractPayload() {
  return buildTesseractModel();
}

export async function loadTcaauCorePayload() {
  const filePresence = await resolveFilePresence();
  const artifacts = generateArtifacts(embeddedSpec);
  return buildTcaauCoreSnapshot(embeddedCore, {
    spec: embeddedSpec,
    artifacts,
    filePresence,
    evalData: {
      annotations: embeddedAnnotations,
      ruleReference: embeddedRuleReference,
    },
  });
}
