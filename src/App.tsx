import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  ArrowLeftRight,
  BookOpen,
  CheckCircle2,
  Compass,
  GitBranch,
  Layers,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  AlertTriangle,
  HelpCircle,
  Box,
  Download,
  FileText,
} from 'lucide-react';
import {
  ANALYSIS_CHAIN_STYLES,
  CubeGlyph,
  getAnalysisChainColor,
  getAnalysisChainTextColor,
  TesseractFlowchart,
  TesseractMiniSchlegel,
  type AnalysisChainColor,
  type FlowFilter,
  type TesseractColoringSpec,
  type TesseractColorMode,
} from './TesseractFlowchart.tsx';
import { buildEvalAuditFilename, serializeEvalAuditPayload } from './evalAuditExport';
import { SpecMetadataSidePanel } from './SpecMetadataSidePanel';
import { TcaauCoreSection, type TcaauCorePayload } from './TcaauCoreSection';
import { evaluatePairRule } from './formalRules';
import {
  invertCrossFamilyCard,
  invertExclusiveV110Card,
  invertPrincipalCrossV110Card,
  oppositeArmPrincipalCrossV110Card,
  type Autoemparejamiento16V110Model,
  type ChiralCrossFamilyV110Model,
  type Dual32V110Card,
  type Dual32V110Model,
  type Exclusive16CardsV110Model,
  type MatrixBlocksDiagramModel,
  type PrincipalCross16V110Model,
  type TwoLineCell,
  type TwoLinesDiagramModel,
} from './iomEngine';
import {
  loadDomainMappingPayload,
  loadIndependentEvalPayload,
  loadQuizPayload,
  loadSpecPayload,
  loadTcaauCorePayload,
  loadTesseractPayload,
  loadTriadsPayload,
  runInvariancePayload,
  scoreIndependentEvalPayload,
  scoreQuizPayload,
} from './appData';

type TabId = 'core' | 'tesseracts' | 'invariance' | 'eval' | 'domain';
type RelationLabel = 'none' | 'mirrorOf' | 'creates';
type EvalLabel = RelationLabel | 'unsure';

interface SpecResponse {
  spec: {
    schema_version: string;
    spec_version: string;
    title: string;
    source_date: string;
    source_note: string;
    five_perspectives: Array<{
      id: string;
      label: string;
      index: number;
      kind: string;
      description: string;
    }>;
    vectors: Array<{
      name: string;
      phase: 'adv' | 'ret';
      labels: string[];
      axis_positions: number[];
      arrow: string;
    }>;
    purpose: {
      label: string;
      definition: string;
      criterion: string;
      chain: string[];
      note: string;
    };
  };
  counts: {
    triads: number;
    nodes: number;
    mirrorDirected: number;
    createsDirected: number;
    noneDirected: number;
    totalCandidates: number;
    vectorSteps: number;
    expandedCategories: number;
    partitionValid: boolean;
  };
  fixedPoint: {
    pass1Hash: string;
    pass2Hash: string;
    idempotent: boolean;
    c1Pass1Hash?: string;
    c1Pass2Hash?: string;
    c1Idempotent?: boolean;
    specVersion: string;
  };
  vectorSteps?: unknown[];
  expandedCategories: Array<{ id: string; level: number; label: string }>;
  [key: string]: unknown;
}

interface TriadNode {
  node_id: string;
  triad_index: number;
  phase: 'adv' | 'ret';
  direction: string;
  position_index: number;
  position: string;
  display_label: string;
  perspective: string;
  label: string;
}

interface RelationCandidate {
  triad_index: number;
  source: string;
  target: string;
  relation: RelationLabel;
}

interface RuleCheckResult {
  source: string;
  target: string;
  sameTriad: boolean;
  oppositePhase: boolean;
  mirrorPositional: boolean;
  createsPositional: boolean;
  relation: RelationLabel;
  explanation: string;
}

interface InvarianceResponse {
  fixedPoint: SpecResponse['fixedPoint'];
  counts: SpecResponse['counts'];
  invariance: {
    framing: string;
    canonical: {
      self_regeneration_rate: number;
      triad_index_invariance: boolean;
      subset_reconstruction: boolean;
      loo_folds_checked: number;
      autonomy_measurable: boolean;
    };
    negative_control: {
      description: string;
      corrupted_edge: {
        index: number;
        source: string;
        target: string;
        original: RelationLabel;
      } | null;
      corrupted_self_regeneration_rate: number;
      corrupted_triad_invariance: boolean;
      corrupted_subset_reconstruction: boolean;
      detects_corruption: boolean;
    };
    invariance_non_trivial: boolean;
  };
}

interface IndependentEvalResponse {
  annotations: {
    description: string;
    annotators: string[];
    annotator_profiles: Record<string, string>;
    status: string;
    items: Array<{
      id: string;
      kind?: string;
      annotations: Record<string, EvalLabel | null>;
      consensus?: string;
      unanimous?: boolean;
    }>;
  };
  ruleReference: Record<string, { rule_label: string; notes: string }>;
  pairs: Array<{ id: string; source_label: string; target_label: string; context: string }>;
  report: EvalReport;
}

interface EvalReport {
  status: string;
  n_pairs_total: number;
  n_pairs_in_kappa: number;
  n_pairs_incomplete: number;
  min_annotators_required: number;
  kappa_annotators: string[];
  fleiss_kappa: number | null;
  unanimous_count: number;
  unanimous_fraction: number | null;
  majority_labels_in_kappa: Record<string, string>;
  label_distribution_present: Record<string, number>;
  unsure_count_by_pair: Record<string, number>;
  posthoc_agreement_with_rule_reference: number | null;
  n_posthoc_comparable: number;
  incomplete_detail: Record<string, unknown>;
  policy: string;
}

interface DomainMappingResponse {
  experiment: string;
  title: string;
  note: string;
  ok: number;
  warn: number;
  fail: number;
  pairs: Array<{
    id: string;
    domain: string;
    source_label: string;
    target_label: string;
    perspective: string;
    phase_hint: string;
    relation: RelationLabel;
    analytic_impact: string;
    suggested_nodes: { source: string; target: string; note: string };
    source_node_label?: string;
    target_node_label?: string;
    status: 'OK' | 'WARN' | 'FAIL';
    gold_relation: string | null;
    reason: string;
  }>;
}

interface QuizResponse {
  title: string;
  questions: Array<{
    id: string;
    prompt: string;
    options: Record<string, string>;
    answer: string;
    rationale: string;
  }>;
  metrics_reference: Record<string, unknown>;
}

interface QuizScoreResponse {
  correct: number;
  total: number;
  passed: boolean;
  results: Array<{
    id: string;
    received: string | null;
    expected: string;
    ok: boolean;
    rationale: string;
  }>;
}

interface TesseractRelation {
  left: string;
  arrow: '>' | '<';
  line: '_' | '...';
  right: string;
  domain: 'real' | 'virtual';
  cube: 'exterior' | 'interior';
  cubeLabel: string;
  strokeStyle?: 'recta' | 'bucle';
  loopSense?: 'antihorario' | 'horario';
  leftPolarity?: 'individualidad' | 'totalidad';
  rightPolarity?: 'individualidad' | 'totalidad';
  analysisChain?: AnalysisChainColor;
  mirrorChain?: AnalysisChainColor;
  parityMirrorChain?: AnalysisChainColor;
  mirrorReflectedChain?: AnalysisChainColor;
  chains?: Partial<Record<TesseractColorMode, AnalysisChainColor>>;
  notation: string;
}

interface TesseractResponse {
  instruction: {
    title: string;
    source: string;
    exclusiveVerticalDiagramPath?: string;
    exclusiveHorizontalDiagramPath?: string;
    v110ExclusiveAuditReportPdfPath?: string;
    v110ExclusivePythonSuitePath?: string;
    tesseractCross4AxisDiagramPath?: string;
    crossFamilyHorizontalDiagramPath?: string;
    crossFamilyVerticalDiagramPath?: string;
    v110AuditReportPdfPath?: string;
    v110PythonSuitePath?: string;
    matrixBlocksDiagramPath?: string;
    figure3LaminaDiagramPath?: string;
    prior20261207LaminaDiagramPath?: string;
    twoLinesIoAssetPath?: string;
    twoLinesPriorIoAssetPath?: string;
    twoLinesMixedAssetPath?: string;
    cleanAssetPath?: string;
    cleanPrior13LrgfAssetPath?: string;
    cleanPriorLrgfAssetPath?: string;
    cleanFigura3AssetPath?: string;
    cleanPriorLrgf13AssetPath?: string;
    cleanPrior6dr1AssetPath?: string;
    cleanPriorAssetPath?: string;
    cleanTsst13AssetPath?: string;
    cleanLegacyAssetPath?: string;
    assetPath?: string;
    parityMirrorAssetPath?: string;
    mirrorAssetPath?: string;
    mirrorFrameSwapAssetPath?: string;
    parityPolarMirrorAssetPath?: string;
    parityPolarSwapAssetPath?: string;
    compositeSetAssetPath?: string;
    analysisAssetPath?: string;
    monochromeAssetPath?: string;
    pdfPath?: string;
    dec25DualSideAPath?: string;
    dec25DualSideBPath?: string;
    dec25DualPythonSuitePath?: string;
    dec18PdfPath?: string;
    dec18PythonSuitePath?: string;
    dec18CrossDiagramPath?: string;
    dec16PdfPath?: string;
    dec16PythonSuitePath?: string;
    dec16CrossDiagramPath?: string;
    dec16OntologicalAnalysisPdfPath?: string;
    dec15DictamenErrataPath?: string;
    dec14AutoemparejamientoPdfPath?: string;
    dec14AutoemparejamientoPythonSuitePath?: string;
    dec14AutoemparejamientoCrossDiagramPath?: string;
    priorDec14AutoemparejamientoPdfPath?: string;
    priorDec14AutoemparejamientoPythonSuitePath?: string;
    priorDec14AutoemparejamientoCrossDiagramPath?: string;
    principalDec13PdfPath?: string;
    morningDec13PrincipalPdfPath?: string;
    priorDec13PrincipalPdfPath?: string;
    v110PrincipalAuditReportPdfPath?: string;
    morningDec13AuditReportPdfPath?: string;
    v110PrincipalPythonSuitePath?: string;
    morningDec13PythonSuitePath?: string;
    principalCrossDiagramPath?: string;
    morningDec13CrossDiagramPath?: string;
    updatedCanonicalPdfPath?: string;
    priorDec10CanonicalPdfPath?: string;
    priorUnpublishedDec9PdfPath?: string;
    priorReissuedCanonicalPdfPath?: string;
    clausuraAuditReportPdfPath?: string;
    v1104AuditReportPdfPath?: string;
    horizontalPythonSuitePath?: string;
    horizontalTestNoteImagePath?: string;
    horizontalCiNoteImagePath?: string;
    canonicalPdfPath?: string;
    tableEditionPdfPath?: string;
    priorTableEditionPdfPath?: string;
    companionHtmlSitePath?: string;
    technicalSpecPdfPath?: string;
    positionPaperPdfPath?: string;
    ontologicalDictamenPdfPath?: string;
    academicDictamenPdfPath?: string;
    technicalAuditReportPdfPath?: string;
    pythonAuditSuitePath?: string;
    tcdAuditedSourcePath?: string;
    priorRestoredPdfPath?: string;
    priorCanonicalPdfPath?: string;
    priorLrgf13PdfPath?: string;
    priorMorningPdfPath?: string;
    colorAssets?: Array<{
      id: TesseractColorMode;
      assetTag: string;
      shortLabel: string;
      family: 'mirror' | 'parity';
      assetPath: string;
    }>;
    rules: string[];
  };
  schlafli: string;
  geometry: {
    cubicCells: number;
    faces: number;
    edges: number;
    vertices: number;
    dual: string;
  };
  concepts: string[];
  cubeLabels: string[];
  dual32V110?: Dual32V110Model;
  autoemparejamiento16V110?: Autoemparejamiento16V110Model;
  principalCross16V110?: PrincipalCross16V110Model;
  exclusive16CardsV110?: Exclusive16CardsV110Model;
  chiralCrossFamilyV110?: ChiralCrossFamilyV110Model;
  matrixBlocksDiagram?: MatrixBlocksDiagramModel;
  twoLinesDiagram?: TwoLinesDiagramModel;
  colorings?: TesseractColoringSpec[];
  cleanForm?: {
    assetPath: string;
    prior13LrgfAssetPath?: string;
    priorLrgfAssetPath?: string;
    figura3AssetPath?: string;
    priorLrgf13AssetPath?: string;
    prior6dr1AssetPath?: string;
    priorAssetPath?: string;
    tsst13AssetPath?: string;
    legacyAssetPath?: string;
    assetTag: string;
    title: string;
    summary: string;
    cells: TesseractResponse['cells'];
  };
  analysisChains: Array<{
    id: AnalysisChainColor;
    label: string;
    parity: 0 | 1;
    arrow: '>' | '<';
    domain: 'real' | 'virtual';
    cellIds: string[];
    cubeLabels: string[];
    summary: string;
  }>;
  parityMirrorChains: Array<{
    id: AnalysisChainColor;
    label: string;
    parity: 0 | 1;
    arrow: '>' | '<';
    domain: 'real' | 'virtual';
    cellIds: string[];
    cubeLabels: string[];
    summary: string;
  }>;
  mirrorChains: Array<{
    id: AnalysisChainColor;
    label: string;
    cellIds: string[];
    cubeLabels: string[];
    modalSwap: string;
    summary: string;
  }>;
  mirrorReflectedChains: Array<{
    id: AnalysisChainColor;
    label: string;
    cellIds: string[];
    cubeLabels: string[];
    modalSwap: string;
    summary: string;
  }>;
  cells: Array<{
    id: string;
    index: number;
    row: 'superior' | 'inferior';
    col: 1 | 2 | 3 | 4;
    axisPair: string;
    exteriorLabel: string;
    exteriorLine: '_' | '...';
    exteriorChain?: AnalysisChainColor;
    exteriorMirrorChain?: AnalysisChainColor;
    exteriorParityMirrorChain?: AnalysisChainColor;
    exteriorMirrorReflectedChain?: AnalysisChainColor;
    exteriorChains?: Partial<Record<TesseractColorMode, AnalysisChainColor>>;
    interiorLabel: string;
    interiorLine: '_' | '...';
    interiorChain?: AnalysisChainColor;
    interiorMirrorChain?: AnalysisChainColor;
    interiorParityMirrorChain?: AnalysisChainColor;
    interiorMirrorReflectedChain?: AnalysisChainColor;
    interiorChains?: Partial<Record<TesseractColorMode, AnalysisChainColor>>;
    polarityLeft?: string;
    polarityRight?: string;
    domainLegend?: 'continuo = real' | 'continuo = materia' | 'punteado = real';
    coords: [0 | 1, 0 | 1, 0 | 1];
    parity: 0 | 1;
    half: string;
    relations: [TesseractRelation, TesseractRelation];
    neighbors: { horizontal: string; vertical: string; diagonal: string };
  }>;
  verification: {
    totalRelations: number;
    realArrowCount: number;
    virtualArrowCount: number;
    continuousExtCount: number;
    dashedExtCount: number;
    coloringsCount?: number;
    cleanFormCellCount?: number;
    cleanFormTransitionCount?: number;
    cleanFormCheckerboardDomainValid?: boolean;
    cleanFormOneLoopPerCell?: boolean;
    cleanFormEachArrowBalancedByDomain?: boolean;
    cleanFormAllHaveOneRealOneVirtual?: boolean;
    cleanFormOmitsPolarityLabels?: boolean;
    cleanFormAllEndpointPolaritiesExact?: boolean;
    cleanFormAllHorizontalMirrorsExact?: boolean;
    cleanFormAllVerticalMirrorsExact?: boolean;
    cleanFormVerified?: boolean;
    twoLinesCellCount?: number;
    twoLinesMixedCellCount?: number;
    twoLinesVerified?: boolean;
    allRealUseRightArrow: boolean;
    allHaveOneRealOneVirtual: boolean;
    allHaveOneContinuousOneDashed: boolean;
    allCubeLinesMatchHeader: boolean;
    allAnalysisChainsBalanced: boolean;
    allParityMirrorChainsBalanced: boolean;
    allMirrorChainsBalanced: boolean;
    allMirrorReflectedChainsBalanced: boolean;
    allColoringInvolutionsExact?: boolean;
    allColoringsClosed?: boolean;
    allConceptsCovered: boolean;
    allCubeLabelsCovered: boolean;
    conceptCounts: Array<{ id: string; count: number }>;
    cubeLabelCounts: Array<{ id: string; count: number }>;
    dual32V110Count?: number;
    dual32V110Verified?: boolean;
    autoemparejamiento16V110Count?: number;
    autoemparejamiento16V110Verified?: boolean;
    principalCross16V110Count?: number;
    principalCross16V110Verified?: boolean;
  };
}

function RelationBadge({ relation }: { relation: string }) {
  const styles: Record<string, string> = {
    mirrorOf: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
    creates: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    none: 'bg-slate-800 text-slate-400 border-slate-700',
    unsure: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    tie: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
  };
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-mono border ${
        styles[relation] ?? styles.none
      }`}
    >
      {relation}
    </span>
  );
}

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('core');
  const [specData, setSpecData] = useState<SpecResponse | null>(null);
  const [nodes, setNodes] = useState<TriadNode[]>([]);
  const [candidates, setCandidates] = useState<RelationCandidate[]>([]);
  const [selectedTriad, setSelectedTriad] = useState<number>(1);
  const [ruleSource, setRuleSource] = useState<string>('T01_adv_P0');
  const [ruleTarget, setRuleTarget] = useState<string>('T01_ret_P2');
  const [ruleResult, setRuleResult] = useState<RuleCheckResult | null>(null);

  const [invarianceData, setInvarianceData] = useState<InvarianceResponse | null>(null);
  const [corruptIdx, setCorruptIdx] = useState<number>(0);

  const [evalData, setEvalData] = useState<IndependentEvalResponse | null>(null);
  const [editedAnnotations, setEditedAnnotations] = useState<
    IndependentEvalResponse['annotations'] | null
  >(null);
  const [liveReport, setLiveReport] = useState<EvalReport | null>(null);

  const [domainData, setDomainData] = useState<DomainMappingResponse | null>(null);
  const [quizData, setQuizData] = useState<QuizResponse | null>(null);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, string>>({});
  const [quizScore, setQuizScore] = useState<QuizScoreResponse | null>(null);
  const [tesseractData, setTesseractData] = useState<TesseractResponse | null>(null);
  const [tcaauCoreData, setTcaauCoreData] = useState<TcaauCorePayload | null>(null);
  const [selectedCellId, setSelectedCellId] = useState<string>('T1');
  const [selectedTwoLineCellId, setSelectedTwoLineCellId] = useState<number>(1);
  const [selectedMatrixBlockId, setSelectedMatrixBlockId] = useState<number>(1);
  const [selectedDualCardId, setSelectedDualCardId] = useState<number>(1);
  const [dualViewMode, setDualViewMode] = useState<'both' | 'A' | 'B'>('both');
  const [selectedAutoCardId, setSelectedAutoCardId] = useState<number>(1);
  const [selectedPrincipalCardId, setSelectedPrincipalCardId] = useState<number>(1);
  const [selectedExclusiveCardId, setSelectedExclusiveCardId] = useState<number>(1);
  const [selectedChiralCardId, setSelectedChiralCardId] = useState<number>(1);
  const [showTwoLineColors, setShowTwoLineColors] = useState<boolean>(false);
  const [flowFilter, setFlowFilter] = useState<FlowFilter>('all');
  const [colorMode, setColorMode] = useState<TesseractColorMode>('clean');
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function fetchJsonOrFallback<T>(
    request: () => Promise<Response>,
    fallback: () => T | Promise<T>
  ): Promise<T> {
    try {
      const res = await request();
      const contentType = res.headers.get('content-type') ?? '';
      if (res.ok && contentType.includes('application/json')) {
        return (await res.json()) as T;
      }
    } catch {
      // Static/offline mode: fall back to bundled canonical artifacts.
    }
    return await fallback();
  }

  useEffect(() => {
    async function loadInitial() {
      try {
        setLoading(true);
        const [specRes, triadsRes, invRes, evalRes, domRes, quizRes, tessRes, tcaauRes] = await Promise.all([
          fetchJsonOrFallback<SpecResponse>(() => fetch('/api/spec'), loadSpecPayload),
          fetchJsonOrFallback<{ nodes: TriadNode[]; relationCandidates: RelationCandidate[] }>(
            () => fetch('/api/triads'),
            loadTriadsPayload
          ),
          fetchJsonOrFallback<InvarianceResponse>(
            () =>
              fetch('/api/invariance', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({}),
              }),
            () => runInvariancePayload()
          ),
          fetchJsonOrFallback<IndependentEvalResponse>(
            () => fetch('/api/independent-eval'),
            () => loadIndependentEvalPayload() as unknown as IndependentEvalResponse
          ),
          fetchJsonOrFallback<DomainMappingResponse>(
            () => fetch('/api/domain-mapping'),
            () => loadDomainMappingPayload() as unknown as DomainMappingResponse
          ),
          fetchJsonOrFallback<QuizResponse>(() => fetch('/api/quiz'), loadQuizPayload),
          fetchJsonOrFallback<TesseractResponse>(
            () => fetch('/api/tesseract'),
            () => loadTesseractPayload() as unknown as TesseractResponse
          ),
          fetchJsonOrFallback<TcaauCorePayload>(
            () => fetch('/api/tcaau-core'),
            () => loadTcaauCorePayload() as unknown as TcaauCorePayload
          ),
        ]);

        setSpecData(specRes);
        setNodes(triadsRes.nodes);
        setCandidates(triadsRes.relationCandidates);
        setInvarianceData(invRes);
        setEvalData(evalRes);
        setEditedAnnotations(evalRes.annotations);
        setLiveReport(evalRes.report);
        setDomainData(domRes);
        setQuizData(quizRes);
        setTesseractData(tessRes);
        setTcaauCoreData(tcaauRes);
      } catch (err) {
        setErrorMsg((err as Error).message);
      } finally {
        setLoading(false);
      }
    }
    loadInitial();
  }, []);

  const syncRuleResult = useMemo<RuleCheckResult | null>(() => {
    if (!ruleSource || !ruleTarget) return null;
    return evaluatePairRule(ruleSource, ruleTarget);
  }, [ruleSource, ruleTarget]);

  useEffect(() => {
    if (!ruleSource || !ruleTarget) return;
    const controller = new AbortController();
    async function checkRule() {
      try {
        const res = await fetch('/api/rule-check', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ source: ruleSource, target: ruleTarget }),
          signal: controller.signal,
        });
        if (!res.ok) return;
        const data = (await res.json()) as RuleCheckResult;
        if (!controller.signal.aborted && data && typeof data.relation === 'string') {
          setRuleResult(data);
        }
      } catch {
        // Fallback already computed synchronously by syncRuleResult
      }
    }
    checkRule();
    return () => controller.abort();
  }, [ruleSource, ruleTarget]);

  const activeRuleResult =
    ruleResult && ruleResult.source === ruleSource && ruleResult.target === ruleTarget
      ? ruleResult
      : syncRuleResult;

  const triadsGrouped = useMemo(() => {
    const map = new Map<number, { adv: TriadNode[]; ret: TriadNode[] }>();
    for (const node of nodes) {
      if (!map.has(node.triad_index)) {
        map.set(node.triad_index, { adv: [], ret: [] });
      }
      const bucket = map.get(node.triad_index)!;
      if (node.phase === 'adv') bucket.adv.push(node);
      else bucket.ret.push(node);
    }
    for (const bucket of map.values()) {
      bucket.adv.sort((a, b) => a.position_index - b.position_index);
      bucket.ret.sort((a, b) => a.position_index - b.position_index);
    }
    return [...map.entries()].sort((a, b) => a[0] - b[0]);
  }, [nodes]);

  const selectedTriadCandidates = useMemo(
    () => candidates.filter((c) => c.triad_index === selectedTriad),
    [candidates, selectedTriad]
  );

  const nodeLabelMap = useMemo(() => {
    const m = new Map<string, string>();
    for (const n of nodes) m.set(n.node_id, n.label);
    return m;
  }, [nodes]);

  async function runInvarianceWithCorruption(idx: number) {
    setCorruptIdx(idx);
    const res = await fetchJsonOrFallback<InvarianceResponse>(
      () =>
        fetch('/api/invariance', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ corruptCandidateIndex: idx }),
        }),
      () => runInvariancePayload(idx)
    );
    setInvarianceData(res);
  }

  async function updateEvalAnnotation(
    itemId: string,
    annotatorId: string,
    value: string
  ) {
    if (!editedAnnotations) return;
    const next: IndependentEvalResponse['annotations'] = {
      ...editedAnnotations,
      items: editedAnnotations.items.map((item) => {
        if (item.id !== itemId) return item;
        return {
          ...item,
          annotations: {
            ...item.annotations,
            [annotatorId]: value === '__null__' ? null : (value as EvalLabel),
          },
        };
      }),
    };
    setEditedAnnotations(next);
    const res = await fetchJsonOrFallback<{ report?: EvalReport }>(
      () =>
        fetch('/api/independent-eval/score', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ annotations: next, minAnnotators: 3 }),
        }),
      () => scoreIndependentEvalPayload(next, 3) as { report?: EvalReport }
    );
    if (res.report) setLiveReport(res.report);
  }

  async function resetAnnotations() {
    if (!evalData) return;
    setEditedAnnotations(evalData.annotations);
    setLiveReport(evalData.report);
  }

  function downloadEvalAuditJson() {
    if (!liveReport || !editedAnnotations) return;
    const now = new Date();
    const json = serializeEvalAuditPayload(liveReport, editedAnnotations, now.toISOString());
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = buildEvalAuditFilename(now);
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function submitQuiz() {
    const res = await fetchJsonOrFallback<QuizScoreResponse>(
      () =>
        fetch('/api/quiz/score', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ answers: quizAnswers }),
        }),
      () => scoreQuizPayload(quizAnswers)
    );
    setQuizScore(res);
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-200 flex items-center justify-center">
        <div className="flex items-center gap-3 text-sm text-slate-400">
          <RefreshCw className="w-4 h-4 animate-spin text-sky-400" />
          Cargando especificación canónica IOM y artefactos verificados...
        </div>
      </div>
    );
  }

  if (errorMsg || !specData) {
    return (
      <div className="min-h-screen bg-slate-950 text-rose-300 flex items-center justify-center p-6">
        <div className="max-w-lg border border-rose-500/30 bg-rose-950/30 rounded-xl p-6">
          <h2 className="font-semibold text-base mb-2">Error al cargar IOM</h2>
          <p className="text-sm text-rose-200/80">{errorMsg ?? 'Sin respuesta del servidor'}</p>
        </div>
      </div>
    );
  }

  const tabs: Array<{ id: TabId; label: string; icon: React.ReactNode }> = [
    { id: 'core', label: 'Núcleo & 13 Tríadas', icon: <Layers className="w-4 h-4" /> },
    { id: 'tesseracts', label: 'Teseractos ({4,3,3})', icon: <Box className="w-4 h-4" /> },
    { id: 'invariance', label: 'Invariancia & Punto Fijo', icon: <ShieldCheck className="w-4 h-4" /> },
    { id: 'eval', label: "Evaluación Independiente (κ)", icon: <Activity className="w-4 h-4" /> },
    { id: 'domain', label: 'Dominio (EXP-E) & Quiz', icon: <Compass className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800/80 bg-slate-900/60 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="px-2 py-0.5 text-xs font-mono rounded bg-sky-500/15 text-sky-300 border border-sky-500/30">
                  spec v{specData.spec.spec_version}
                </span>
                <span className="px-2 py-0.5 text-xs font-mono rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                  {specData.counts.nodes} nodos · {specData.counts.totalCandidates} candidatos
                </span>
                <a
                  href={
                    tesseractData?.instruction.dec25DualSideAPath ??
                    '/assets/aistudio/lado_A_210306e0.jpg'
                  }
                  target="_blank"
                  rel="noreferrer"
                  title="Edición Dual Principal · Lado A (25 dic 2026 · lado_A_210306e0.jpg · 2048×1990 · tarjetas 1–16 · fase por término)"
                  className="inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-mono rounded bg-emerald-500/25 hover:bg-emerald-500/35 text-emerald-100 border border-emerald-400/75 font-semibold transition"
                >
                  <Layers className="w-3 h-3" />
                  Lado A (25 dic)
                </a>
                <a
                  href={
                    tesseractData?.instruction.dec25DualSideBPath ??
                    '/assets/aistudio/lado_B_7d101082.jpg'
                  }
                  target="_blank"
                  rel="noreferrer"
                  title="Edición Dual Principal · Lado B (25 dic 2026 · lado_B_7d101082.jpg · 2048×2220 · tarjetas 17–32 · fase por línea inversa)"
                  className="inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-mono rounded bg-indigo-500/25 hover:bg-indigo-500/35 text-indigo-100 border border-indigo-400/75 font-semibold transition"
                >
                  <Layers className="w-3 h-3" />
                  Lado B (25 dic)
                </a>
                <a
                  href={
                    tesseractData?.instruction.dec25DualPythonSuitePath ??
                    '/scripts/validate_dual_dec25.py'
                  }
                  target="_blank"
                  rel="noreferrer"
                  title="Suite de validación Dual (25 dic 2026 · scripts/validate_dual_dec25.py · T5-a..T5-f · 416 mutaciones + 496 intercambios = 912 rechazadas · Exit Code 0)"
                  className="inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-mono rounded bg-cyan-500/25 hover:bg-cyan-500/35 text-cyan-100 border border-cyan-400/70 font-semibold transition"
                >
                  <FileText className="w-3 h-3" />
                  Suite Dual (.py · 25 dic)
                </a>
                <a
                  href={
                    tesseractData?.instruction.dec18PdfPath ??
                    '/assets/aistudio/Teor_a_completa_TCAAU___edici_n_18_de_diciembre_de_2026_85e82479.pdf'
                  }
                  target="_blank"
                  rel="noreferrer"
                  title="Archivo §7.6.5 · Teoría completa TCAAU — Edición 18 de diciembre de 2026 (85e82479.pdf · 41 pp. · Fig. 2 anterior 073929e8.jpg con centro «inexistencia» · Suite 0b2e1362.py)"
                  className="inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-mono rounded bg-slate-800/80 hover:bg-slate-700 text-slate-300 border border-slate-700 transition"
                >
                  <FileText className="w-3 h-3" />
                  Archivo 18 dic (PDF)
                </a>
                <a
                  href={
                    tesseractData?.instruction.dec18PythonSuitePath ??
                    '/assets/aistudio/Suite_de_validaci_n_corregida___18-dic-2026_0b2e1362.py'
                  }
                  target="_blank"
                  rel="noreferrer"
                  title="Archivo §7.6.5 · Suite de validación 18 dic 2026 (0b2e1362.py · 145 líneas / 137 no vacías / 7.486 bytes · T4-a..T4-f · 208 mutaciones + 120 intercambios = 328 rechazadas · Exit Code 0)"
                  className="inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-mono rounded bg-slate-800/80 hover:bg-slate-700 text-slate-300 border border-slate-700 transition"
                >
                  <FileText className="w-3 h-3" />
                  Suite 18 dic (.py)
                </a>
                <a
                  href={
                    tesseractData?.instruction.dec18CrossDiagramPath ??
                    '/assets/aistudio/IMG_20261218_142018_073929e8.jpg'
                  }
                  target="_blank"
                  rel="noreferrer"
                  title="Archivo §7.6.5 · Fig. 2 anterior Diagrama Canónico v1.1.0 (18 dic 2026 · 073929e8.jpg · centro «inexistencia» · arriba/derecha →/↺ · izquierda/abajo ←/↻)"
                  className="inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-mono rounded bg-slate-800/80 hover:bg-slate-700 text-slate-300 border border-slate-700 transition"
                >
                  Fig. 2 Ant. (18 dic)
                </a>
                <a
                  href={
                    tesseractData?.instruction.dec16PdfPath ??
                    '/assets/aistudio/Teor_a_completa_TCAAU___edici_n_16_de_diciembre_de_2026_8191210f.pdf'
                  }
                  target="_blank"
                  rel="noreferrer"
                  title="Archivo §7.6.5 · Edición TCAAU 16 de diciembre de 2026 (8191210f.pdf · 41 pp. · Fig. 2 previa 84dfe6f5.jpg · Suite 4109aea1.py)"
                  className="inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-mono rounded bg-slate-800/80 hover:bg-slate-700 text-slate-300 border border-slate-700 transition"
                >
                  <FileText className="w-3 h-3" />
                  Archivo 16 dic (PDF)
                </a>
                <a
                  href={
                    tesseractData?.instruction.dec16OntologicalAnalysisPdfPath ??
                    '/assets/aistudio/An_lisis_Ontol_gico_de_la_TCAAU-_Autocreaci_n__Din_micas_de_Clausura_y_Colapso_Especular_en_Sistemas_Sin_Contenedor_Ex_geno_7f6c8d9a.pdf'
                  }
                  target="_blank"
                  rel="noreferrer"
                  title="Análisis Ontológico de la TCAAU (16 dic 2026 · 7f6c8d9a.pdf · 6 pp. · 165.887 bytes · κ = 0,6871)"
                  className="inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-mono rounded bg-violet-500/20 hover:bg-violet-500/30 text-violet-100 border border-violet-400/55 font-semibold transition"
                >
                  <FileText className="w-3 h-3" />
                  Análisis Ontológico (16 dic · PDF)
                </a>
                <a
                  href={
                    tesseractData?.instruction.dec15DictamenErrataPath ??
                    '/assets/aistudio/Nota_de_errata_del_dictamen___15_de_diciembre_de_2026_7d4c868f.md'
                  }
                  target="_blank"
                  rel="noreferrer"
                  title="Nota de errata — Dictamen técnico IOM/TCD v1.1.0 (15 dic 2026 · 7d4c868f.md · 3.217 bytes)"
                  className="inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-mono rounded bg-amber-500/20 hover:bg-amber-500/30 text-amber-100 border border-amber-400/60 font-semibold transition"
                >
                  <FileText className="w-3 h-3" />
                  Errata Dictamen (15 dic)
                </a>
                <a
                  href={
                    tesseractData?.instruction.dec14AutoemparejamientoCrossDiagramPath ??
                    '/assets/aistudio/IMG_20261214_204247_c1433db3.jpg'
                  }
                  target="_blank"
                  rel="noreferrer"
                  title="Figura 3 Anterior · Autoemparejamiento v2 (14 dic 2026 tarde · 20330fa7.pdf + c1433db3.jpg + bf863985.py)"
                  className="inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-mono rounded bg-slate-800/80 hover:bg-slate-700 text-amber-200 border border-amber-400/45 transition"
                >
                  Fig. 3 Ant. v2 (14 dic)
                </a>
                <a
                  href={
                    tesseractData?.instruction.priorDec14AutoemparejamientoCrossDiagramPath ??
                    '/assets/aistudio/1797287844801_edd06281.jpg'
                  }
                  target="_blank"
                  rel="noreferrer"
                  title="Archivo §7.6.5 · Autoemparejamiento v1 (14 dic mañana · 965d592e.pdf + edd06281.jpg + c1d990f3.py)"
                  className="inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-mono rounded bg-slate-800/80 hover:bg-slate-700 text-slate-200 border border-slate-700 transition"
                >
                  §7.6.5 v1 (14 dic m.)
                </a>
                <a
                  href={
                    tesseractData?.instruction.principalDec13PdfPath ??
                    '/assets/aistudio/Teor_a_completa_TCAAU___edici_n_13_de_diciembre_de_2026__composici_n_principal_de_la_tarde_024da2a7.pdf'
                  }
                  target="_blank"
                  rel="noreferrer"
                  title="Archivo §7.6.5 · Edición 13 de diciembre de 2026, composición principal de la tarde (024da2a7.pdf · 41 pp.)"
                  className="inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-mono rounded bg-slate-800/80 hover:bg-slate-700 text-slate-200 border border-slate-700 transition"
                >
                  <FileText className="w-3 h-3" />
                  §7.6.5 Cruz Tarde (13 dic)
                </a>
                <a
                  href={
                    tesseractData?.instruction.v110PrincipalAuditReportPdfPath ??
                    '/assets/aistudio/Informe_de_Auditor_a_T_cnica-_Evaluaci_n_de_Invariantes__Simetr_as_Algebraicas_y_Verificaci_n_Determinista_del_Protocolo_IOM-TCD_v1.1.0_262914af.pdf'
                  }
                  target="_blank"
                  rel="noreferrer"
                  title="Informe de Auditoría Técnica: Evaluación de Invariantes, Simetrías Algebraicas (Grupo de Klein V₄) y Verificación Determinista del Protocolo IOM-TCD v1.1.0 (13 dic 2026 · 262914af.pdf · 6 pp. · Exit Code 0 · 0 discrepancias)"
                  className="inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-mono rounded bg-amber-500/20 hover:bg-amber-500/30 text-amber-100 border border-amber-400/55 font-semibold transition"
                >
                  <FileText className="w-3 h-3" />
                  Auditoría Klein V₄ (6 pp.)
                </a>
                <a
                  href={
                    tesseractData?.instruction.v110PrincipalPythonSuitePath ??
                    '/assets/aistudio/Suite_de_validaci_n___composici_n_principal_de_la_tarde__13-dic-2026_72b98a64.py'
                  }
                  target="_blank"
                  rel="noreferrer"
                  title="Suite de validación determinista para la composición principal en cruz de la tarde v1.1.0 (13 dic 2026 · 72b98a64.py · 210 líneas · T4-a..T4-f · Exit Code 0 · 0 discrepancias)"
                  className="inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-mono rounded bg-slate-800/80 hover:bg-slate-700 text-cyan-200 border border-cyan-500/35 transition"
                >
                  <FileText className="w-3 h-3" />
                  Suite 13 dic (.py)
                </a>
                <a
                  href={
                    tesseractData?.instruction.principalCrossDiagramPath ??
                    '/assets/aistudio/1797201317531_c4d56b84.jpg'
                  }
                  target="_blank"
                  rel="noreferrer"
                  title="Archivo §7.6.5 · Composición Principal en Cruz de la Tarde (13 dic 2026 · c4d56b84.jpg)"
                  className="inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-mono rounded bg-slate-800/80 hover:bg-slate-700 text-slate-300 border border-slate-700 transition"
                >
                  Cruz 13 dic
                </a>
                <a
                  href={
                    tesseractData?.instruction.v110ExclusiveAuditReportPdfPath ??
                    '/assets/aistudio/Informe_de_Auditor_a_Determinista-_Evaluaci_n_y_Validaci_n_T_cnica_del_Sistema_IOM-TCD_v1.1.0_e70c94af.pdf'
                  }
                  target="_blank"
                  rel="noreferrer"
                  title="Archivo §7.6.5 · Informe de Auditoría Determinista: Evaluación y Validación Técnica del Sistema IOM-TCD v1.1.0 (12 dic 2026 · e70c94af.pdf · 7 pp. · Referencia Canónica Exclusiva · Exit Code 0 · 0 discrepancias)"
                  className="inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-mono rounded bg-slate-800/80 hover:bg-slate-700 text-emerald-200 border border-emerald-400/35 transition"
                >
                  <FileText className="w-3 h-3" />
                  §7.6.5 Auditoría Exclusiva (12 dic)
                </a>
                <a
                  href={
                    tesseractData?.instruction.v110ExclusivePythonSuitePath ??
                    '/assets/aistudio/suite_validaci_n_d917b1d7.py'
                  }
                  target="_blank"
                  rel="noreferrer"
                  title="Suite de validación determinista para las 16 tarjetas exclusivas v1.1.0 (12 dic 2026 · suite_validaci_n_d917b1d7.py · T4-a, T4-b, T4-c · Exit Code 0)"
                  className="inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-mono rounded bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-200 border border-cyan-400/45 transition"
                >
                  <FileText className="w-3 h-3" />
                  Suite 16 Tarjetas (.py · 12 dic)
                </a>
                <a
                  href={
                    tesseractData?.instruction.updatedCanonicalPdfPath ??
                    '/assets/aistudio/Teor_a_completa_TCAAU___edici_n_v1.1.0__11_de_diciembre_de_2026_16e7caed.pdf'
                  }
                  target="_blank"
                  rel="noreferrer"
                  title="Teoría completa TCAAU — Edición v1.1.0 del 11 de diciembre de 2026 (16e7caed.pdf, 41 pp.): Fig. 2 Horizontal v1.1.0 T1–T8, Fig. 3 Vertical v1.1.0 T9–T16, Cruz 4 Teseractos p. 13 y archivo §7.6.5"
                  className="inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-mono rounded bg-amber-500/15 hover:bg-amber-500/25 text-amber-200 border border-amber-400/40 transition"
                >
                  <FileText className="w-3 h-3" />
                  Texto canónico TCAAU v1.1.0 (PDF · 11 dic)
                </a>
                <a
                  href={
                    tesseractData?.instruction.v110AuditReportPdfPath ??
                    '/assets/aistudio/Informe_de_Auditor_a_T_cnica_y_Determinista_del_Sistema_IOM-TCD__Versi_n_v1.1.0_-_Corte_Diciembre_2026__e409aa9d.pdf'
                  }
                  target="_blank"
                  rel="noreferrer"
                  title="Informe de Auditoría Técnica y Determinista del Sistema IOM-TCD (Versión v1.1.0 · 11 de diciembre de 2026 · e409aa9d.pdf): Cruz Axial de 4 Teseractos, 16 tarjetas cruzadas T1–T16 y simetría R-8"
                  className="inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-mono rounded bg-teal-500/15 hover:bg-teal-500/25 text-teal-200 border border-teal-400/40 transition"
                >
                  <FileText className="w-3 h-3" />
                  Auditoría IOM-TCD v1.1.0 (11 dic)
                </a>
              </div>
              <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-white mt-2">
                {specData.spec.title}
              </h1>
              <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-3xl">
                {specData.spec.purpose.definition}
              </p>
            </div>
            <div className="bg-slate-950/70 border border-slate-800 rounded-lg px-3.5 py-2.5 text-xs text-slate-300 font-mono">
              <div className="text-slate-500 mb-1">Cadena operativa</div>
              <div className="flex flex-wrap items-center gap-1">
                {specData.spec.purpose.chain.map((step, i) => (
                  <React.Fragment key={step}>
                    <span className="text-sky-300">{step}</span>
                    {i < specData.spec.purpose.chain.length - 1 && (
                      <span className="text-slate-600">→</span>
                    )}
                  </React.Fragment>
                ))}
              </div>
            </div>
          </div>

          <nav className="flex flex-wrap gap-2 mt-5">
            {tabs.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition cursor-pointer ${
                    active
                      ? 'bg-sky-500/20 text-sky-200 border border-sky-500/40'
                      : 'bg-slate-900/80 text-slate-400 border border-slate-800 hover:text-slate-200 hover:border-slate-700'
                  }`}
                >
                  {tab.icon}
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {activeTab === 'core' && (
          <div className="flex flex-col lg:flex-row gap-6 items-start">
            <div className="flex-1 min-w-0 w-full space-y-6">
            <section className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-3.5">
                <div className="text-xs text-slate-400">Tríadas</div>
                <div className="text-2xl font-semibold font-mono text-white mt-1">
                  {specData.counts.triads}
                </div>
                <div className="text-[11px] text-slate-500">modos de composición</div>
              </div>
              <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-3.5">
                <div className="text-xs text-slate-400">Nodos (13×2×3)</div>
                <div className="text-2xl font-semibold font-mono text-white mt-1">
                  {specData.counts.nodes}
                </div>
                <div className="text-[11px] text-slate-500">avance + retroceso</div>
              </div>
              <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-3.5">
                <div className="text-xs text-slate-400">mirrorOf</div>
                <div className="text-2xl font-semibold font-mono text-sky-300 mt-1">
                  {specData.counts.mirrorDirected}
                </div>
                <div className="text-[11px] text-slate-500">13 × 6 dirigidas</div>
              </div>
              <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-3.5">
                <div className="text-xs text-slate-400">creates</div>
                <div className="text-2xl font-semibold font-mono text-emerald-300 mt-1">
                  {specData.counts.createsDirected}
                </div>
                <div className="text-[11px] text-slate-500">13 × 8 dirigidas</div>
              </div>
              <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-3.5">
                <div className="text-xs text-slate-400">Vectores (4×5)</div>
                <div className="text-2xl font-semibold font-mono text-amber-300 mt-1">
                  {specData.counts.vectorSteps}
                </div>
                <div className="text-[11px] text-slate-500">Evol / Invol</div>
              </div>
              <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-3.5">
                <div className="text-xs text-slate-400">Partición 390</div>
                <div className="text-2xl font-semibold font-mono text-white mt-1">
                  {specData.counts.partitionValid ? 'OK' : 'ERR'}
                </div>
                <div className="text-[11px] text-slate-500">78 + 104 + 208 = 390</div>
              </div>
            </section>

            {tcaauCoreData && <TcaauCoreSection data={tcaauCoreData} />}

            <section className="space-y-6">
              <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-4 sm:p-5">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-base font-semibold text-white flex items-center gap-2">
                    <GitBranch className="w-4 h-4 text-sky-400" />
                    Las 13 Tríadas (Avance →|0|→ y Retroceso ←|0|←)
                  </h2>
                  <span className="text-xs text-slate-400">Clic para inspeccionar pares</span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-400">
                        <th className="py-2 pr-2 font-mono">ID</th>
                        <th className="py-2 px-2">Avance (Ind · D · Tot)</th>
                        <th className="py-2 pl-2">Retroceso (Ind · D · Tot)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60">
                      {triadsGrouped.map(([idx, group]) => {
                        const isSelected = selectedTriad === idx;
                        return (
                          <tr
                            key={idx}
                            onClick={() => setSelectedTriad(idx)}
                            className={`cursor-pointer transition ${
                              isSelected ? 'bg-sky-500/10' : 'hover:bg-slate-800/40'
                            }`}
                          >
                            <td className="py-2.5 pr-2 font-mono text-sky-300 font-medium">
                              T{String(idx).padStart(2, '0')}
                            </td>
                            <td className="py-2.5 px-2">
                              <div className="flex flex-wrap gap-1.5">
                                {group.adv.map((n) => (
                                  <span
                                    key={n.node_id}
                                    className="px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-slate-200"
                                  >
                                    <span className="text-slate-500 mr-1 font-mono">{n.display_label}</span>
                                    {n.label}
                                  </span>
                                ))}
                              </div>
                            </td>
                            <td className="py-2.5 pl-2">
                              <div className="flex flex-wrap gap-1.5">
                                {group.ret.map((n) => (
                                  <span
                                    key={n.node_id}
                                    className="px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-slate-300"
                                  >
                                    <span className="text-slate-500 mr-1 font-mono">{n.display_label}</span>
                                    {n.label}
                                  </span>
                                ))}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-4 sm:p-5">
                  <h2 className="text-base font-semibold text-white flex items-center gap-2 mb-3">
                    <ArrowLeftRight className="w-4 h-4 text-emerald-400" />
                    Evaluador FormalRules (Lean 4 → TypeScript)
                  </h2>
                  <p className="text-xs text-slate-400 mb-4">
                    Evalúa <code className="text-sky-300">sameTriad</code>,{' '}
                    <code className="text-sky-300">isMirrorRel</code> e{' '}
                    <code className="text-sky-300">isCreatesRel</code> sobre cualquier par de los 78 nodos.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                    <div>
                      <label htmlFor="formal-rule-source" className="block text-xs text-slate-400 mb-1">
                        Origen (source)
                      </label>
                      <select
                        id="formal-rule-source"
                        value={ruleSource}
                        onChange={(e) => setRuleSource(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2 text-xs text-slate-100 font-mono"
                      >
                        {nodes.map((n) => (
                          <option key={n.node_id} value={n.node_id}>
                            {n.node_id} — {n.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="formal-rule-target" className="block text-xs text-slate-400 mb-1">
                        Destino (target)
                      </label>
                      <select
                        id="formal-rule-target"
                        value={ruleTarget}
                        onChange={(e) => setRuleTarget(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2 text-xs text-slate-100 font-mono"
                      >
                        {nodes.map((n) => (
                          <option key={n.node_id} value={n.node_id}>
                            {n.node_id} — {n.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  {activeRuleResult && (
                    <div
                      data-testid="formal-rule-result"
                      className="bg-slate-950/80 border border-slate-800 rounded-lg p-3.5 space-y-2 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400">Relación derivada:</span>
                        <RelationBadge relation={activeRuleResult.relation} />
                      </div>
                      <div className="grid grid-cols-2 gap-2 pt-1 font-mono text-[11px]">
                        <div className="text-slate-400">
                          sameTriad:{' '}
                          <span className={activeRuleResult.sameTriad ? 'text-emerald-300' : 'text-rose-300'}>
                            {String(activeRuleResult.sameTriad)}
                          </span>
                        </div>
                        <div className="text-slate-400">
                          oppositePhase:{' '}
                          <span className={activeRuleResult.oppositePhase ? 'text-emerald-300' : 'text-rose-300'}>
                            {String(activeRuleResult.oppositePhase)}
                          </span>
                        </div>
                        <div className="text-slate-400">
                          mirrorPos:{' '}
                          <span className={activeRuleResult.mirrorPositional ? 'text-sky-300' : 'text-slate-500'}>
                            {String(activeRuleResult.mirrorPositional)}
                          </span>
                        </div>
                        <div className="text-slate-400">
                          createsPos:{' '}
                          <span className={activeRuleResult.createsPositional ? 'text-emerald-300' : 'text-slate-500'}>
                            {String(activeRuleResult.createsPositional)}
                          </span>
                        </div>
                      </div>
                      <p className="text-slate-300 pt-1 border-t border-slate-800/80">
                        {activeRuleResult.explanation}
                      </p>
                    </div>
                  )}
                </div>

                <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-4 sm:p-5">
                  <h3 className="text-sm font-semibold text-white mb-3">
                    Tríada T{String(selectedTriad).padStart(2, '0')} — 30 Pares Dirigidos
                  </h3>
                  <div className="max-h-72 overflow-y-auto divide-y divide-slate-800/60 text-xs">
                    {selectedTriadCandidates.map((c) => (
                      <div
                        key={`${c.source}-${c.target}`}
                        className="py-1.5 flex items-center justify-between gap-2"
                      >
                        <div className="font-mono text-slate-300 truncate">
                          {c.source}{' '}
                          <span className="text-slate-500">({nodeLabelMap.get(c.source)})</span> →{' '}
                          {c.target}{' '}
                          <span className="text-slate-500">({nodeLabelMap.get(c.target)})</span>
                        </div>
                        <RelationBadge relation={c.relation} />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-4 sm:p-5">
                <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  Las 5 Perspectivas Canónicas
                </h3>
                <div className="space-y-2.5">
                  {specData.spec.five_perspectives.map((p) => (
                    <div
                      key={p.id}
                      className="bg-slate-950/70 border border-slate-800 rounded-lg p-3 text-xs"
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-semibold text-white">
                          {p.index}. {p.label} ({p.id})
                        </span>
                        <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-mono text-[11px]">
                          {p.kind}
                        </span>
                      </div>
                      <p className="text-slate-400">{p.description}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-4 sm:p-5">
                <h3 className="text-sm font-semibold text-white mb-3">
                  Secuencias Vectoriales (4 × 5 = 20 pasos)
                </h3>
                <div className="space-y-3">
                  {specData.spec.vectors.map((v) => (
                    <div
                      key={`${v.name}-${v.phase}`}
                      className="bg-slate-950/70 border border-slate-800 rounded-lg p-3 text-xs"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-mono font-semibold text-sky-300">
                          {v.name} · fase {v.phase} ({v.arrow})
                        </span>
                        <span className="font-mono text-slate-500">
                          ejes [{v.axis_positions.join(', ')}]
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5 font-mono">
                        {v.labels.map((lab, i) => (
                          <React.Fragment key={`${lab}-${i}`}>
                            <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-slate-200">
                              {lab}
                            </span>
                            {i < v.labels.length - 1 && (
                              <span className="text-slate-500">{v.arrow}</span>
                            )}
                          </React.Fragment>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
            </div>

            <SpecMetadataSidePanel specData={specData} />
          </div>
        )}

        {activeTab === 'tesseracts' && tesseractData && (() => {
          const isCleanMode = colorMode === 'clean';
          const allColorings = tesseractData.colorings ?? [];
          const activeColoring = isCleanMode
            ? undefined
            : allColorings.find((c) => c.id === colorMode) ?? allColorings[0];
          const mirrorColorings = allColorings.filter((c) => c.family === 'mirror');
          const parityColorings = allColorings.filter((c) => c.family === 'parity');
          const activeCells =
            isCleanMode && tesseractData.cleanForm?.cells?.length
              ? tesseractData.cleanForm.cells
              : tesseractData.cells;

          const selectColorMode = (nextMode: TesseractColorMode) => {
            setColorMode(nextMode);
            if (
              nextMode === 'clean' &&
              (flowFilter === 'azul' ||
                flowFilter === 'amarillo' ||
                flowFilter === 'rojo' ||
                flowFilter === 'verde')
            ) {
              setFlowFilter('all');
            }
          };

          const resolveRelChain = (rel: TesseractRelation): AnalysisChainColor | undefined => {
            if (isCleanMode) return undefined;
            return (
              rel.chains?.[colorMode] ??
              (colorMode === 'mirrorReflected'
                ? rel.mirrorReflectedChain
                : colorMode === 'parityMirror'
                ? rel.parityMirrorChain
                : colorMode === 'mirror'
                ? rel.mirrorChain
                : rel.analysisChain)
            );
          };

          const resolveCellExtChain = (
            cell: TesseractResponse['cells'][number]
          ): AnalysisChainColor | undefined => {
            if (isCleanMode) return undefined;
            return (
              cell.exteriorChains?.[colorMode] ??
              (colorMode === 'mirrorReflected'
                ? cell.exteriorMirrorReflectedChain
                : colorMode === 'parityMirror'
                ? cell.exteriorParityMirrorChain
                : colorMode === 'mirror'
                ? cell.exteriorMirrorChain
                : cell.exteriorChain)
            );
          };

          const resolveCellIntChain = (
            cell: TesseractResponse['cells'][number]
          ): AnalysisChainColor | undefined => {
            if (isCleanMode) return undefined;
            return (
              cell.interiorChains?.[colorMode] ??
              (colorMode === 'mirrorReflected'
                ? cell.interiorMirrorReflectedChain
                : colorMode === 'parityMirror'
                ? cell.interiorParityMirrorChain
                : colorMode === 'mirror'
                ? cell.interiorMirrorChain
                : cell.interiorChain)
            );
          };

          const selectedCell =
            activeCells.find((c) => c.id === selectedCellId) ?? activeCells[0];
          const superiorCells = activeCells.filter((c) => c.row === 'superior');
          const inferiorCells = activeCells.filter((c) => c.row === 'inferior');
          const isChainFilter =
            !isCleanMode &&
            (flowFilter === 'azul' ||
              flowFilter === 'amarillo' ||
              flowFilter === 'rojo' ||
              flowFilter === 'verde');

          const renderCellCard = (cell: TesseractResponse['cells'][number], idx: number) => {
            const active = cell.id === selectedCell.id;
            const extChain = resolveCellExtChain(cell);
            const intChain = resolveCellIntChain(cell);
            const cellMatchesChain =
              !isChainFilter || extChain === flowFilter || intChain === flowFilter;
            const continuousLabel =
              cell.exteriorLine === '_' ? cell.exteriorLabel : cell.interiorLabel;
            const continuousDomain: 'real' | 'virtual' =
              cell.exteriorLine === '_'
                ? cell.exteriorLabel === 'virtual'
                  ? 'virtual'
                  : 'real'
                : cell.interiorLabel === 'virtual'
                ? 'virtual'
                : 'real';
            const continuousChain =
              cell.exteriorLine === '_' ? extChain : intChain;
            const dashedLabel =
              cell.exteriorLine === '...' ? cell.exteriorLabel : cell.interiorLabel;
            const dashedDomain: 'real' | 'virtual' =
              cell.exteriorLine === '...'
                ? cell.exteriorLabel === 'real'
                  ? 'real'
                  : 'virtual'
                : cell.interiorLabel === 'real'
                ? 'real'
                : 'virtual';
            const dashedChain =
              cell.exteriorLine === '...' ? extChain : intChain;

            return (
              <div
                key={cell.id}
                className={`relative ${
                  idx > 0
                    ? 'md:before:content-[""] md:before:absolute md:before:-left-2 md:before:top-2 md:before:bottom-2 md:before:border-l-2 md:before:border-dashed md:before:border-slate-700/80'
                    : ''
                }`}
              >
                <button
                  onClick={() => setSelectedCellId(cell.id)}
                  className={`w-full h-full text-left rounded-xl p-3 border transition cursor-pointer flex flex-col justify-between ${
                    active
                      ? isCleanMode
                        ? 'bg-slate-100/10 border-slate-300/60'
                        : 'bg-sky-500/15 border-sky-400/60'
                      : 'bg-slate-900/70 border-slate-800 hover:border-slate-700'
                  } ${!cellMatchesChain ? 'opacity-40' : ''}`}
                >
                  <div>
                      <div className="flex flex-wrap items-center justify-between gap-1 mb-1.5">
                        <span className="font-mono font-semibold text-sm text-white">
                          {cell.id}
                        </span>
                        <span className="px-1.5 py-0.5 rounded font-mono text-[9.5px] leading-tight bg-slate-800 text-slate-200 whitespace-nowrap">
                          {isCleanMode && cell.domainLegend ? cell.domainLegend : cell.axisPair}
                        </span>
                      </div>
                      <div className="mb-2">
                        <TesseractMiniSchlegel cell={cell} colorMode={colorMode} />
                      </div>
                      <div className="text-[9.5px] font-mono text-slate-400 space-y-1 mb-2 tracking-tight">
                        <div className="flex items-center gap-1 whitespace-nowrap">
                          <CubeGlyph
                            dashed={false}
                            color={getAnalysisChainColor(continuousChain, continuousDomain, isCleanMode)}
                            size={12}
                          />
                          <span>continuas:</span>
                          <span style={{ color: getAnalysisChainTextColor(continuousChain, continuousDomain, isCleanMode) }}>
                            {continuousLabel}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 whitespace-nowrap">
                          <CubeGlyph
                            dashed={true}
                            color={getAnalysisChainColor(dashedChain, dashedDomain, isCleanMode)}
                            size={12}
                          />
                          <span>punteadas:</span>
                          <span style={{ color: getAnalysisChainTextColor(dashedChain, dashedDomain, isCleanMode) }}>
                            {dashedLabel}
                          </span>
                        </div>
                      </div>
                    {isCleanMode &&
                      cell.polarityLeft &&
                      cell.polarityRight &&
                      !cell.relations[0]?.leftPolarity && (
                      <div className="flex items-center justify-between text-[9.5px] font-mono text-slate-300 border-y border-slate-800/90 py-1 mb-2 px-0.5">
                        <span>{cell.polarityLeft}</span>
                        <span className="text-slate-600">|</span>
                        <span>{cell.polarityRight}</span>
                      </div>
                    )}
                  </div>
                  <div className="space-y-1.5 font-mono text-[10px] leading-snug tracking-tight">
                    {cell.relations.map((rel, i) => {
                      const arrowGlyph = rel.arrow === '>' ? '→' : '←';
                      const relChain = resolveRelChain(rel);
                      const glyphColor = getAnalysisChainColor(relChain, rel.domain, isCleanMode);
                      const textColor = getAnalysisChainTextColor(relChain, rel.domain, isCleanMode);
                      const relMatches = isCleanMode
                        ? flowFilter === 'all' ||
                          (flowFilter !== 'real' && flowFilter !== 'virtual') ||
                          rel.domain === flowFilter
                        : !isChainFilter || relChain === flowFilter;
                      const relHighlighted = isCleanMode
                        ? (flowFilter === 'real' || flowFilter === 'virtual') &&
                          rel.domain === flowFilter
                        : isChainFilter && relMatches;
                      const showEndpointPolarities =
                        isCleanMode && Boolean(rel.leftPolarity) && Boolean(rel.rightPolarity);
                      return (
                        <div key={i} className="space-y-0.5">
                          {showEndpointPolarities && i === 0 && (
                            <div className="flex items-center justify-between px-1 text-[8.5px] font-mono text-slate-400 leading-none">
                              <span>{rel.leftPolarity}</span>
                              <span>{rel.rightPolarity}</span>
                            </div>
                          )}
                          <div
                            aria-label={rel.notation}
                            style={{
                              color: textColor,
                              borderColor: relMatches ? `${glyphColor}66` : 'rgba(51, 65, 85, 0.5)',
                              backgroundColor:
                                relHighlighted && relChain
                                  ? ANALYSIS_CHAIN_STYLES[relChain].bg
                                  : relHighlighted
                                  ? 'rgba(241, 245, 249, 0.08)'
                                  : 'rgba(2, 6, 23, 0.85)',
                            }}
                            className={`px-2 py-1 rounded border flex flex-wrap items-center justify-between gap-x-1 transition ${
                              rel.line === '...' ? 'border-dashed' : 'border-solid'
                            } ${!relMatches ? 'opacity-35' : ''}`}
                          >
                            <span>{rel.left}</span>
                            <span className="inline-flex items-center gap-1">
                              <span className="opacity-90">
                                {rel.strokeStyle === 'bucle'
                                  ? rel.loopSense === 'antihorario'
                                    ? '↺'
                                    : '↻'
                                  : arrowGlyph}
                              </span>
                              <CubeGlyph dashed={rel.line === '...'} color={glyphColor} size={13} />
                              <span className="opacity-90">
                                {rel.strokeStyle === 'bucle'
                                  ? rel.loopSense === 'antihorario'
                                    ? '↺'
                                    : '↻'
                                  : arrowGlyph}
                              </span>
                            </span>
                            <span>{rel.right}</span>
                          </div>
                          {showEndpointPolarities && i === 1 && (
                            <div className="flex items-center justify-between px-1 text-[8.5px] font-mono text-slate-400 leading-none">
                              <span>{rel.leftPolarity}</span>
                              <span>{rel.rightPolarity}</span>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </button>
              </div>
            );
          };

          const selectedExtChain = resolveCellExtChain(selectedCell);
          const selectedIntChain = resolveCellIntChain(selectedCell);
          const selectedExtDomain: 'real' | 'virtual' =
            selectedCell.exteriorLabel === 'real'
              ? 'real'
              : selectedCell.exteriorLabel === 'virtual'
              ? 'virtual'
              : selectedCell.exteriorLine === '_'
              ? 'real'
              : 'virtual';
          const selectedIntDomain: 'real' | 'virtual' =
            selectedCell.interiorLabel === 'real'
              ? 'real'
              : selectedCell.interiorLabel === 'virtual'
              ? 'virtual'
              : selectedCell.interiorLine === '_'
              ? 'real'
              : 'virtual';

          return (
          <div className="space-y-6">
            <section className="bg-slate-900/70 border border-slate-800 rounded-xl p-5 space-y-4">
              <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <h2 className="text-base font-semibold text-white flex items-start gap-2">
                    <Box className="w-4 h-4 text-sky-400 shrink-0 mt-1" />
                    <span>{tesseractData.instruction.title}</span>
                  </h2>
                  <p className="text-xs font-mono text-slate-400 mt-1 leading-relaxed break-words [overflow-wrap:anywhere]">
                    Fuente: {tesseractData.instruction.source} · Dual: {tesseractData.geometry.dual}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs font-mono lg:max-w-[46%] lg:justify-end">
                  <span className="px-2 py-0.5 rounded bg-sky-500/15 text-sky-300 border border-sky-500/30">
                    1 teseracto · {tesseractData.geometry.cubicCells} proyecciones (2 × 4)
                  </span>
                  <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                    v1.1.0: 32 duales (25 dic · A+B · K₄,₄ · (ℤ₂)⁴) · 16 (18 dic · «inexistencia») · §7.6.5 · {allColorings.length} cromáticas ·{' '}
                    {tesseractData.verification.totalRelations} transiciones
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono">
                <span className="text-slate-500 mr-1">
                  Láminas fuente (
                  {[
                    tesseractData.instruction.dec25DualSideAPath,
                    tesseractData.instruction.dec25DualSideBPath,
                    tesseractData.instruction.dec25DualPythonSuitePath,
                    tesseractData.instruction.dec18PdfPath,
                    tesseractData.instruction.dec18PythonSuitePath,
                    tesseractData.instruction.dec18CrossDiagramPath,
                    tesseractData.instruction.dec16PdfPath,
                    tesseractData.instruction.dec16PythonSuitePath,
                    tesseractData.instruction.dec16CrossDiagramPath,
                    tesseractData.instruction.dec16OntologicalAnalysisPdfPath,
                    tesseractData.instruction.dec15DictamenErrataPath,
                    tesseractData.instruction.dec14AutoemparejamientoPdfPath,
                    tesseractData.instruction.dec14AutoemparejamientoPythonSuitePath,
                    tesseractData.instruction.dec14AutoemparejamientoCrossDiagramPath,
                    tesseractData.instruction.priorDec14AutoemparejamientoPdfPath,
                    tesseractData.instruction.priorDec14AutoemparejamientoPythonSuitePath,
                    tesseractData.instruction.priorDec14AutoemparejamientoCrossDiagramPath,
                    tesseractData.instruction.principalDec13PdfPath,
                    tesseractData.instruction.v110PrincipalAuditReportPdfPath,
                    tesseractData.instruction.v110PrincipalPythonSuitePath,
                    tesseractData.instruction.principalCrossDiagramPath,
                    tesseractData.instruction.morningDec13PrincipalPdfPath,
                    tesseractData.instruction.morningDec13AuditReportPdfPath,
                    tesseractData.instruction.morningDec13PythonSuitePath,
                    tesseractData.instruction.morningDec13CrossDiagramPath,
                    tesseractData.instruction.priorDec13PrincipalPdfPath,
                    tesseractData.instruction.v110ExclusiveAuditReportPdfPath,
                    tesseractData.instruction.v110ExclusivePythonSuitePath,
                    tesseractData.instruction.exclusiveVerticalDiagramPath,
                    tesseractData.instruction.exclusiveHorizontalDiagramPath,
                    tesseractData.instruction.v110AuditReportPdfPath,
                    tesseractData.instruction.v110PythonSuitePath,
                    tesseractData.instruction.tesseractCross4AxisDiagramPath,
                    tesseractData.instruction.crossFamilyHorizontalDiagramPath,
                    tesseractData.instruction.crossFamilyVerticalDiagramPath,
                    tesseractData.instruction.updatedCanonicalPdfPath,
                    tesseractData.instruction.priorDec10CanonicalPdfPath,
                    tesseractData.instruction.v1104AuditReportPdfPath,
                    tesseractData.instruction.horizontalPythonSuitePath,
                    tesseractData.instruction.horizontalTestNoteImagePath,
                    tesseractData.instruction.horizontalCiNoteImagePath,
                    tesseractData.instruction.priorUnpublishedDec9PdfPath,
                    tesseractData.instruction.clausuraAuditReportPdfPath,
                    tesseractData.instruction.priorReissuedCanonicalPdfPath,
                    tesseractData.instruction.canonicalPdfPath,
                    tesseractData.instruction.tableEditionPdfPath,
                    tesseractData.instruction.companionHtmlSitePath,
                    tesseractData.instruction.priorTableEditionPdfPath,
                    tesseractData.instruction.technicalSpecPdfPath,
                    tesseractData.instruction.positionPaperPdfPath,
                    tesseractData.instruction.ontologicalDictamenPdfPath,
                    tesseractData.instruction.academicDictamenPdfPath,
                    tesseractData.instruction.technicalAuditReportPdfPath,
                    tesseractData.instruction.pythonAuditSuitePath,
                    tesseractData.instruction.tcdAuditedSourcePath,
                    tesseractData.instruction.priorRestoredPdfPath,
                    tesseractData.instruction.priorCanonicalPdfPath,
                    tesseractData.instruction.priorLrgf13PdfPath,
                    tesseractData.instruction.priorMorningPdfPath,
                    tesseractData.instruction.matrixBlocksDiagramPath,
                    tesseractData.instruction.figure3LaminaDiagramPath,
                    tesseractData.instruction.prior20261207LaminaDiagramPath,
                    tesseractData.instruction.twoLinesIoAssetPath,
                    tesseractData.instruction.twoLinesPriorIoAssetPath,
                    tesseractData.instruction.twoLinesMixedAssetPath,
                    tesseractData.instruction.cleanAssetPath,
                    tesseractData.instruction.cleanFigura3AssetPath,
                    tesseractData.instruction.cleanPriorLrgf13AssetPath,
                    tesseractData.instruction.cleanPrior13LrgfAssetPath,
                    tesseractData.instruction.cleanPriorLrgfAssetPath,
                    tesseractData.instruction.cleanPrior6dr1AssetPath,
                    tesseractData.instruction.cleanPriorAssetPath,
                    tesseractData.instruction.cleanTsst13AssetPath,
                    tesseractData.instruction.cleanLegacyAssetPath,
                    tesseractData.instruction.monochromeAssetPath,
                    tesseractData.instruction.pdfPath,
                  ].filter(Boolean).length +
                    new Set((tesseractData.instruction.colorAssets ?? []).map((a) => a.assetPath)).size}
                  ):
                </span>
                {tesseractData.instruction.dec25DualSideAPath && (
                  <a
                    href={tesseractData.instruction.dec25DualSideAPath}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded border bg-emerald-500/25 hover:bg-emerald-500/35 text-emerald-100 border-emerald-400/75 font-semibold transition"
                    title="Edición Dual Principal · Lado A (25 dic 2026 · lado_A_210306e0.jpg · 2048×1990 · tarjetas 1–16)"
                  >
                    <Layers className="w-3 h-3" />
                    Dual · Lado A (25 dic)
                  </a>
                )}
                {tesseractData.instruction.dec25DualSideBPath && (
                  <a
                    href={tesseractData.instruction.dec25DualSideBPath}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded border bg-indigo-500/25 hover:bg-indigo-500/35 text-indigo-100 border-indigo-400/75 font-semibold transition"
                    title="Edición Dual Principal · Lado B (25 dic 2026 · lado_B_7d101082.jpg · 2048×2220 · tarjetas 17–32)"
                  >
                    <Layers className="w-3 h-3" />
                    Dual · Lado B (25 dic)
                  </a>
                )}
                {tesseractData.instruction.dec25DualPythonSuitePath && (
                  <a
                    href={tesseractData.instruction.dec25DualPythonSuitePath}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded border bg-cyan-500/25 hover:bg-cyan-500/35 text-cyan-100 border-cyan-400/70 font-semibold transition"
                    title="Suite Dual (25 dic 2026 · scripts/validate_dual_dec25.py · T5-a..T5-f · 912 rechazadas · Exit Code 0)"
                  >
                    <FileText className="w-3 h-3" />
                    Suite Dual (.py · 25 dic)
                  </a>
                )}
                {tesseractData.instruction.dec18PdfPath && (
                  <a
                    href={tesseractData.instruction.dec18PdfPath}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded border bg-slate-800/80 hover:bg-slate-700 text-slate-300 border-slate-700 transition"
                    title="Archivo §7.6.5 · Teoría completa TCAAU — Edición 18 de diciembre de 2026 (85e82479.pdf · 41 pp.)"
                  >
                    <FileText className="w-3 h-3" />
                    Archivo 18 dic (PDF)
                  </a>
                )}
                {tesseractData.instruction.dec18PythonSuitePath && (
                  <a
                    href={tesseractData.instruction.dec18PythonSuitePath}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded border bg-slate-800/80 hover:bg-slate-700 text-slate-300 border-slate-700 transition"
                    title="Archivo §7.6.5 · Suite determinista 18 dic 2026 (0b2e1362.py · 145 líneas / 137 no vacías / 7.486 bytes · T4-a..T4-f · 328 variantes corruptas rechazadas · Exit Code 0)"
                  >
                    <FileText className="w-3 h-3" />
                    Suite 18 dic (.py)
                  </a>
                )}
                {tesseractData.instruction.dec18CrossDiagramPath && (
                  <a
                    href={tesseractData.instruction.dec18CrossDiagramPath}
                    target="_blank"
                    rel="noreferrer"
                    className="px-2 py-0.5 rounded border bg-slate-800/80 hover:bg-slate-700 text-slate-300 border-slate-700 transition"
                    title="Archivo §7.6.5 · Fig. 2 anterior Diagrama Canónico v1.1.0 (18 dic 2026 · 073929e8.jpg · centro «inexistencia» · arriba/derecha →/↺ · izquierda/abajo ←/↻)"
                  >
                    Fig. 2 Ant. (18 dic)
                  </a>
                )}
                {tesseractData.instruction.dec16PdfPath && (
                  <a
                    href={tesseractData.instruction.dec16PdfPath}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded border bg-slate-800/80 hover:bg-slate-700 text-slate-300 border-slate-700 transition"
                    title="Archivo §7.6.5 · Edición TCAAU 16 de diciembre de 2026 (8191210f.pdf · 41 pp.)"
                  >
                    <FileText className="w-3 h-3" />
                    Archivo 16 dic (PDF)
                  </a>
                )}
                {tesseractData.instruction.dec16PythonSuitePath && (
                  <a
                    href={tesseractData.instruction.dec16PythonSuitePath}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded border bg-slate-800/80 hover:bg-slate-700 text-slate-300 border-slate-700 transition"
                    title="Archivo §7.6.5 · Suite 16 dic 2026 (4109aea1.py · 145 líneas / 144 no vacías / 7.305 bytes)"
                  >
                    <FileText className="w-3 h-3" />
                    Suite 16 dic (.py)
                  </a>
                )}
                {tesseractData.instruction.dec16CrossDiagramPath && (
                  <a
                    href={tesseractData.instruction.dec16CrossDiagramPath}
                    target="_blank"
                    rel="noreferrer"
                    className="px-2 py-0.5 rounded border bg-slate-800/80 hover:bg-slate-700 text-slate-300 border-slate-700 transition"
                    title="Archivo §7.6.5 · Lámina v1.1.0 (16 dic 2026 · 84dfe6f5.jpg)"
                  >
                    Lámina 16 dic
                  </a>
                )}
                {tesseractData.instruction.dec16OntologicalAnalysisPdfPath && (
                  <a
                    href={tesseractData.instruction.dec16OntologicalAnalysisPdfPath}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded border bg-violet-500/25 hover:bg-violet-500/35 text-violet-100 border-violet-400/70 font-semibold transition"
                    title="Análisis Ontológico de la TCAAU (16 dic 2026 · 7f6c8d9a.pdf · 6 pp. · 165.887 bytes · κ = 0,6871)"
                  >
                    <FileText className="w-3 h-3" />
                    Análisis Ontológico (PDF · 16 dic)
                  </a>
                )}
                {tesseractData.instruction.dec15DictamenErrataPath && (
                  <a
                    href={tesseractData.instruction.dec15DictamenErrataPath}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded border bg-amber-500/25 hover:bg-amber-500/35 text-amber-100 border-amber-400/70 font-semibold transition"
                    title="Nota de errata — Dictamen técnico IOM/TCD v1.1.0 (15 dic 2026 · 7d4c868f.md · 3.217 bytes)"
                  >
                    <FileText className="w-3 h-3" />
                    Errata Dictamen (.md · 15 dic)
                  </a>
                )}
                {tesseractData.instruction.dec14AutoemparejamientoPdfPath && (
                  <a
                    href={tesseractData.instruction.dec14AutoemparejamientoPdfPath}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded border bg-amber-500/20 hover:bg-amber-500/30 text-amber-100 border-amber-400/55 font-semibold transition"
                    title="Figura 3 Anterior — Edición reemitida v2 14 dic 2026 (20330fa7.pdf · 41 pp.)"
                  >
                    <FileText className="w-3 h-3" />
                    Fig. 3 Ant. v2 (20330fa7.pdf)
                  </a>
                )}
                {tesseractData.instruction.dec14AutoemparejamientoPythonSuitePath && (
                  <a
                    href={tesseractData.instruction.dec14AutoemparejamientoPythonSuitePath}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded border bg-slate-800/85 hover:bg-slate-700 text-amber-200 border-amber-400/40 transition"
                    title="Suite determinista autoemparejamiento v2 (14 dic 2026 · bf863985.py · 144 líneas / 7.284 bytes)"
                  >
                    <FileText className="w-3 h-3" />
                    Suite v2 (bf863985.py)
                  </a>
                )}
                {tesseractData.instruction.dec14AutoemparejamientoCrossDiagramPath && (
                  <a
                    href={tesseractData.instruction.dec14AutoemparejamientoCrossDiagramPath}
                    target="_blank"
                    rel="noreferrer"
                    className="px-2 py-0.5 rounded border bg-amber-500/15 hover:bg-amber-500/25 text-amber-200 border-amber-400/50 font-semibold transition"
                    title="Figura 3 Anterior · Autoemparejamiento v2 (14 dic 2026 · c1433db3.jpg)"
                  >
                    Fig. 3 Ant. v2 (c1433db3.jpg)
                  </a>
                )}
                {tesseractData.instruction.priorDec14AutoemparejamientoPdfPath && (
                  <a
                    href={tesseractData.instruction.priorDec14AutoemparejamientoPdfPath}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded border bg-slate-800/85 hover:bg-slate-700 text-slate-300 border-slate-700 transition"
                    title="Archivo §7.6.5 — Edición matutina v1 14 dic 2026 (965d592e.pdf · 41 pp.)"
                  >
                    <FileText className="w-3 h-3" />
                    §7.6.5 v1 (965d592e.pdf)
                  </a>
                )}
                {tesseractData.instruction.priorDec14AutoemparejamientoPythonSuitePath && (
                  <a
                    href={tesseractData.instruction.priorDec14AutoemparejamientoPythonSuitePath}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded border bg-slate-800/85 hover:bg-slate-700 text-slate-300 border-slate-700 transition"
                    title="Suite autoemparejamiento v1 de la mañana (14 dic 2026 · c1d990f3.py)"
                  >
                    <FileText className="w-3 h-3" />
                    Suite v1 (c1d990f3.py)
                  </a>
                )}
                {tesseractData.instruction.priorDec14AutoemparejamientoCrossDiagramPath && (
                  <a
                    href={tesseractData.instruction.priorDec14AutoemparejamientoCrossDiagramPath}
                    target="_blank"
                    rel="noreferrer"
                    className="px-2 py-0.5 rounded border bg-slate-800/85 hover:bg-slate-700 text-slate-300 border-slate-700 transition"
                    title="Archivo §7.6.5 · Autoemparejamiento v1 (14 dic mañana · edd06281.jpg)"
                  >
                    §7.6.5 v1 (edd06281.jpg)
                  </a>
                )}
                {tesseractData.instruction.principalDec13PdfPath && (
                  <a
                    href={tesseractData.instruction.principalDec13PdfPath}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded border bg-slate-800/80 hover:bg-slate-700 text-emerald-200 border-emerald-400/40 transition"
                    title="Archivo §7.6.5 · Edición 13 de diciembre de 2026, composición principal de la tarde (024da2a7.pdf · 41 pp.)"
                  >
                    <FileText className="w-3 h-3" />
                    §7.6.5 Cruz Tarde (13 dic · PDF)
                  </a>
                )}
                {tesseractData.instruction.v110PrincipalAuditReportPdfPath && (
                  <a
                    href={tesseractData.instruction.v110PrincipalAuditReportPdfPath}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded border bg-amber-500/20 hover:bg-amber-500/30 text-amber-100 border-amber-400/60 font-semibold transition"
                    title="Informe de Auditoría Técnica: Evaluación de Invariantes, Simetrías Algebraicas (Klein V₄) y Verificación Determinista del Protocolo IOM-TCD v1.1.0 (13 dic 2026 · 262914af.pdf · 6 pp. · Exit Code 0 · 0 discrepancias)"
                  >
                    <FileText className="w-3 h-3" />
                    Auditoría Klein V₄ (PDF · 6 pp.)
                  </a>
                )}
                {tesseractData.instruction.v110PrincipalPythonSuitePath && (
                  <a
                    href={tesseractData.instruction.v110PrincipalPythonSuitePath}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded border bg-slate-800/80 hover:bg-slate-700 text-cyan-200 border-cyan-500/35 transition"
                    title="Archivo §7.6.5 · Suite Composición Principal en Cruz de la Tarde (13 dic 2026 · 72b98a64.py · 210 líneas · T4-a..T4-f · Exit Code 0)"
                  >
                    <FileText className="w-3 h-3" />
                    §7.6.5 Suite 13 dic (.py)
                  </a>
                )}
                {tesseractData.instruction.principalCrossDiagramPath && (
                  <a
                    href={tesseractData.instruction.principalCrossDiagramPath}
                    target="_blank"
                    rel="noreferrer"
                    className="px-2 py-0.5 rounded border bg-slate-800/80 hover:bg-slate-700 text-slate-200 border-slate-700 transition"
                    title="Archivo §7.6.5 · Composición Principal en Cruz de la Tarde blanca sobre negro (13 dic 2026 · c4d56b84.jpg)"
                  >
                    §7.6.5 Cruz Tarde (13 dic)
                  </a>
                )}
                {tesseractData.instruction.morningDec13PrincipalPdfPath && (
                  <a
                    href={tesseractData.instruction.morningDec13PrincipalPdfPath}
                    target="_blank"
                    rel="noreferrer"
                    className="px-2 py-0.5 rounded border bg-slate-800/80 hover:bg-slate-700 text-slate-300 border-slate-700 transition"
                    title="Archivo §7.6.5 · Reemisión matutina del 13 de diciembre de 2026 (177c2282.pdf · 41 pp.)"
                  >
                    Reemisión mañana (177c2282.pdf)
                  </a>
                )}
                {tesseractData.instruction.morningDec13AuditReportPdfPath && (
                  <a
                    href={tesseractData.instruction.morningDec13AuditReportPdfPath}
                    target="_blank"
                    rel="noreferrer"
                    className="px-2 py-0.5 rounded border bg-slate-800/80 hover:bg-slate-700 text-slate-300 border-slate-700 transition"
                    title="Archivo §7.6.5 · Informe determinista matutino del 13 de diciembre de 2026 (a3ce559d.pdf · 5 pp.)"
                  >
                    Auditoría mañana (a3ce559d.pdf · 5 pp.)
                  </a>
                )}
                {tesseractData.instruction.morningDec13PythonSuitePath && (
                  <a
                    href={tesseractData.instruction.morningDec13PythonSuitePath}
                    target="_blank"
                    rel="noreferrer"
                    className="px-2 py-0.5 rounded border bg-slate-800/80 hover:bg-slate-700 text-slate-300 border-slate-700 transition"
                    title="Archivo §7.6.5 · Suite determinista matutina del 13 de diciembre de 2026 (suite_validaci_n_e113e015.py · 217 líneas · Exit Code 0)"
                  >
                    Suite mañana (e113e015.py)
                  </a>
                )}
                {tesseractData.instruction.morningDec13CrossDiagramPath && (
                  <a
                    href={tesseractData.instruction.morningDec13CrossDiagramPath}
                    target="_blank"
                    rel="noreferrer"
                    className="px-2 py-0.5 rounded border bg-slate-800/80 hover:bg-slate-700 text-slate-300 border-slate-700 transition"
                    title="Archivo §7.6.5 · Lámina Fig. 2 matutina del 13 de diciembre de 2026 (ee1b7e17.jpg)"
                  >
                    Fig. 2 mañana (ee1b7e17.jpg)
                  </a>
                )}
                {tesseractData.instruction.v110ExclusiveAuditReportPdfPath && (
                  <a
                    href={tesseractData.instruction.v110ExclusiveAuditReportPdfPath}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded border bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-100 border-emerald-400/60 font-semibold transition"
                    title="Informe de Auditoría Determinista: Evaluación y Validación Técnica del Sistema IOM-TCD v1.1.0 (12 dic 2026 · e70c94af.pdf · 7 pp. · 0 discrepancias · Exit Code 0)"
                  >
                    <FileText className="w-3 h-3" />
                    Auditoría Determinista v1.1.0 (PDF · 12 dic)
                  </a>
                )}
                {tesseractData.instruction.v110ExclusivePythonSuitePath && (
                  <a
                    href={tesseractData.instruction.v110ExclusivePythonSuitePath}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded border bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-100 border-cyan-400/60 font-semibold transition"
                    title="Suite determinista de las 16 tarjetas canónicas exclusivas v1.1.0 (12 dic 2026 · suite_validaci_n_d917b1d7.py · 223 líneas · Exit Code 0)"
                  >
                    <FileText className="w-3 h-3" />
                    Suite 16 Tarjetas (.py · 12 dic)
                  </a>
                )}
                {tesseractData.instruction.exclusiveVerticalDiagramPath && (
                  <a
                    href={tesseractData.instruction.exclusiveVerticalDiagramPath}
                    target="_blank"
                    rel="noreferrer"
                    className="px-2 py-0.5 rounded border bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-200 border-emerald-400/50 font-semibold transition"
                    title="Imagen 1 · Columna Vertical Canónica Exclusiva (card_id 1–8 · 12 dic 2026 · dfb68466.jpg · núcleo Ext ⿻ / Int ⧠)"
                  >
                    Col. Vertical 1–8 (12 dic)
                  </a>
                )}
                {tesseractData.instruction.exclusiveHorizontalDiagramPath && (
                  <a
                    href={tesseractData.instruction.exclusiveHorizontalDiagramPath}
                    target="_blank"
                    rel="noreferrer"
                    className="px-2 py-0.5 rounded border bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-200 border-emerald-400/50 font-semibold transition"
                    title="Imagen 2 · Cuadrícula Izq/Der Canónica Exclusiva (card_id 9–16 · 12 dic 2026 · f70e29e0.jpg · núcleo Ext ⧠ / Int ⿻)"
                  >
                    Cuadrícula 9–16 (12 dic)
                  </a>
                )}
                {tesseractData.instruction.v110AuditReportPdfPath && (
                  <a
                    href={tesseractData.instruction.v110AuditReportPdfPath}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded border bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-100 border-cyan-400/60 font-semibold transition"
                    title="Informe de Auditoría Técnica y Determinista del Sistema IOM/TCD — Versión v1.1.0 (11 dic 2026 · e409aa9d.pdf · 7 pp.)"
                  >
                    <FileText className="w-3 h-3" />
                    Auditoría v1.1.0 (PDF · 11 dic)
                  </a>
                )}
                {tesseractData.instruction.v110PythonSuitePath && (
                  <a
                    href={tesseractData.instruction.v110PythonSuitePath}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded border bg-sky-500/20 hover:bg-sky-500/30 text-sky-100 border-sky-400/60 font-semibold transition"
                    title="Suite de Validación y Auditoría Determinista IOM v1.10.0 / TCD v1.1.0 con DIAGRAM_CARDS T1–T16 y leyes de quiralidad (e9285ad8.py)"
                  >
                    <FileText className="w-3 h-3" />
                    Suite v1.1.0 Quiralidad (.py)
                  </a>
                )}
                {tesseractData.instruction.tesseractCross4AxisDiagramPath && (
                  <a
                    href={tesseractData.instruction.tesseractCross4AxisDiagramPath}
                    target="_blank"
                    rel="noreferrer"
                    className="px-2 py-0.5 rounded border bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-200 border-cyan-400/50 font-semibold transition"
                    title="Cruz de 4 Teseractos (16e7caed.pdf p. 13 · 11 dic 2026 · 77158aec.jpg): eje vertical Ext ⿻ / Int ⧠ y eje horizontal Ext ⧠ / Int ⿻"
                  >
                    Cruz 4 Teseractos p. 13 (11 dic)
                  </a>
                )}
                {tesseractData.instruction.crossFamilyHorizontalDiagramPath && (
                  <a
                    href={tesseractData.instruction.crossFamilyHorizontalDiagramPath}
                    target="_blank"
                    rel="noreferrer"
                    className="px-2 py-0.5 rounded border bg-sky-500/15 hover:bg-sky-500/25 text-sky-200 border-sky-400/50 font-semibold transition"
                    title="Figura 2 · Diagrama Canónico v1.1.0 Horizontal T1–T8 (16e7caed.pdf · 11 dic 2026 · 426a0dee.jpg)"
                  >
                    Fig. 2 · Horiz. v1.1.0 T1–T8 (11 dic)
                  </a>
                )}
                {tesseractData.instruction.crossFamilyVerticalDiagramPath && (
                  <a
                    href={tesseractData.instruction.crossFamilyVerticalDiagramPath}
                    target="_blank"
                    rel="noreferrer"
                    className="px-2 py-0.5 rounded border bg-sky-500/15 hover:bg-sky-500/25 text-sky-200 border-sky-400/50 font-semibold transition"
                    title="Figura 3 · Disposición Vertical v1.1.0 T9–T16 (16e7caed.pdf · 11 dic 2026 · 0046b5ed.jpg)"
                  >
                    Fig. 3 · Vert. v1.1.0 T9–T16 (11 dic)
                  </a>
                )}
                {tesseractData.instruction.updatedCanonicalPdfPath && (
                  <a
                    href={tesseractData.instruction.updatedCanonicalPdfPath}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded border bg-amber-500/20 hover:bg-amber-500/30 text-amber-100 border-amber-400/60 font-semibold transition"
                    title="Texto canónico TCAAU — Edición v1.1.0 (11 dic 2026 · 16e7caed.pdf, 41 pp.): Fig. 2 Horizontal v1.1.0 T1–T8, Fig. 3 Vertical v1.1.0 T9–T16, Cruz p. 13, archivo §7.6.5 y cierre P1–P7, T12 y 16↔8"
                  >
                    <FileText className="w-3 h-3" />
                    Texto canónico TCAAU v1.1.0 (PDF · 11 dic)
                  </a>
                )}
                {tesseractData.instruction.priorDec10CanonicalPdfPath && (
                  <a
                    href={tesseractData.instruction.priorDec10CanonicalPdfPath}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded border bg-slate-800/80 hover:bg-slate-700 text-amber-200 border-amber-400/30 transition"
                    title="Edición previa del 10 dic 2026 (405ca50f.pdf · 41 pp.) archivada en §7.6.5 p. 16 de 16e7caed.pdf"
                  >
                    <FileText className="w-3 h-3" />
                    Edición 10 dic (405ca50f)
                  </a>
                )}
                {tesseractData.instruction.v1104AuditReportPdfPath && (
                  <a
                    href={tesseractData.instruction.v1104AuditReportPdfPath}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded border bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-100 border-emerald-400/60 font-semibold transition"
                    title="Informe de Auditoría Técnica IOM v1.10.4 (10 dic 2026 · e49e1913.pdf · 7 pp.): T0, T1 C-1, T2 (Z₂)³ 3120/3120, R-2 Klein O₁/O₂, T4-a..T4-i y T5.1–T5.7"
                  >
                    <FileText className="w-3 h-3" />
                    Auditoría v1.10.4 (PDF · 10 dic)
                  </a>
                )}
                {tesseractData.instruction.horizontalPythonSuitePath && (
                  <a
                    href={tesseractData.instruction.horizontalPythonSuitePath}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded border bg-violet-500/20 hover:bg-violet-500/30 text-violet-100 border-violet-400/60 font-semibold transition"
                    title="Suite determinista horizontal IOM v1.10.4 (suite_validaci_n_horizontal_dc4f35ad.py · exit 0 · T0–T5 + T4-a..T4-i)"
                  >
                    <FileText className="w-3 h-3" />
                    Suite Horizontal v1.10.4 (.py)
                  </a>
                )}
                {tesseractData.instruction.horizontalTestNoteImagePath && (
                  <a
                    href={tesseractData.instruction.horizontalTestNoteImagePath}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded border bg-slate-800/80 hover:bg-slate-700 text-sky-200 border-sky-400/40 transition"
                    title="Nota ejecutable test_iom.py (note_1210_024826362_ea5a938f.png): pytest de run_audit_suite() y validate_diagram_cards()"
                  >
                    test_iom.py (PNG)
                  </a>
                )}
                {tesseractData.instruction.horizontalCiNoteImagePath && (
                  <a
                    href={tesseractData.instruction.horizontalCiNoteImagePath}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded border bg-slate-800/80 hover:bg-slate-700 text-sky-200 border-sky-400/40 transition"
                    title="Nota CI GitHub Actions (note_1210_024443934_56e4a3db.png): iom_audit_horizontal.yml con pytest test_iom.py"
                  >
                    CI Horizontal (.yml PNG)
                  </a>
                )}
                {tesseractData.instruction.priorUnpublishedDec9PdfPath && (
                  <a
                    href={tesseractData.instruction.priorUnpublishedDec9PdfPath}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded border bg-slate-800/80 hover:bg-slate-700 text-amber-200 border-amber-400/30 transition"
                    title="Edición previa del 9 dic 2026 (ebe53c70.pdf · 41 pp.) reemplazada el 10 dic por 405ca50f.pdf"
                  >
                    <FileText className="w-3 h-3" />
                    Edición 9 dic (ebe53c70)
                  </a>
                )}
                {tesseractData.instruction.clausuraAuditReportPdfPath && (
                  <a
                    href={tesseractData.instruction.clausuraAuditReportPdfPath}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded border bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-100 border-cyan-400/60 font-semibold transition"
                    title="Informe de Auditoría Técnica: Clausura, Invariancia y Trazabilidad del Sistema Formal IOM (9 dic 2026 · ec63efc8.pdf · 7 pp.)"
                  >
                    <FileText className="w-3 h-3" />
                    Informe Clausura/Invariancia (PDF · 9 dic)
                  </a>
                )}
                {tesseractData.instruction.priorReissuedCanonicalPdfPath && (
                  <a
                    href={tesseractData.instruction.priorReissuedCanonicalPdfPath}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded border bg-slate-800/80 hover:bg-slate-700 text-amber-200 border-amber-400/30 transition"
                    title="Reemisión E-11 previa del 8 dic 2026 (983a176e.pdf · 41 pp.)"
                  >
                    <FileText className="w-3 h-3" />
                    Edición 8 dic (E-11)
                  </a>
                )}
                {tesseractData.instruction.canonicalPdfPath && (
                  <a
                    href={tesseractData.instruction.canonicalPdfPath}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded border bg-slate-800/80 hover:bg-slate-700 text-amber-200 border-amber-400/30 transition"
                    title="Edición previa de las dos líneas (1 dic 2026, 41 pp., archivada en §7.6.5)"
                  >
                    <FileText className="w-3 h-3" />
                    Edición dos líneas (PDF · 1 dic)
                  </a>
                )}
                {tesseractData.instruction.tableEditionPdfPath && (
                  <a
                    href={tesseractData.instruction.tableEditionPdfPath}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded border bg-rose-500/15 hover:bg-rose-500/25 text-rose-200 border-rose-400/40 font-semibold transition"
                    title="Edición de la tabla actualizada (6 dic 2026, 41 pp., Fig. 2 blanca/negra R-B-B-R) · Auditada R-11..R-16 con código de 4 colores de 6b9dbf46.pdf p. 13"
                  >
                    <FileText className="w-3 h-3" />
                    Edición de la tabla (PDF · 6 dic · R-11..R-16)
                  </a>
                )}
                {tesseractData.instruction.companionHtmlSitePath && (
                  <a
                    href={tesseractData.instruction.companionHtmlSitePath}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded border bg-teal-500/15 hover:bg-teal-500/25 text-teal-200 border-teal-400/40 font-semibold transition"
                    title="Sitio HTML compañero TCAAU (1.033 líneas, embebe Figura 2 blanca/negra R-B-B-R; auditado R-11..R-16 incl. JS COORDS)"
                  >
                    <FileText className="w-3 h-3" />
                    Sitio HTML TCAAU (5161916a)
                  </a>
                )}
                {tesseractData.instruction.priorTableEditionPdfPath && (
                  <a
                    href={tesseractData.instruction.priorTableEditionPdfPath}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded border bg-slate-800/80 hover:bg-slate-700 text-slate-300 border-slate-700 transition"
                    title="Borrador cromático previo del 5 dic 2026 (41 pp., 6b9dbf46.pdf · Fig. 2 en color sobre maqueta B-R-R-B)"
                  >
                    <FileText className="w-3 h-3" />
                    Tabla color (PDF 5 dic)
                  </a>
                )}
                {tesseractData.instruction.technicalSpecPdfPath && (
                  <a
                    href={tesseractData.instruction.technicalSpecPdfPath}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded border bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-200 border-emerald-400/40 font-semibold transition"
                    title="Especificación Técnica: Verificabilidad Computacional y Lógica del Núcleo Informacional IOM v1.10.0 / TCD"
                  >
                    <FileText className="w-3 h-3" />
                    Espec. Técnica v1.10.0 / TCD (PDF)
                  </a>
                )}
                {tesseractData.instruction.positionPaperPdfPath && (
                  <a
                    href={tesseractData.instruction.positionPaperPdfPath}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded border bg-sky-500/15 hover:bg-sky-500/25 text-sky-200 border-sky-400/40 font-semibold transition"
                    title="Documento de Posición: Resonancias Ontológicas, Isomorfismos y Fronteras Inmanentes de la TCD frente a Marcos Teóricos Externos"
                  >
                    <FileText className="w-3 h-3" />
                    Resonancias y Fronteras TCD (PDF)
                  </a>
                )}
                {tesseractData.instruction.ontologicalDictamenPdfPath && (
                  <a
                    href={tesseractData.instruction.ontologicalDictamenPdfPath}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded border bg-violet-500/15 hover:bg-violet-500/25 text-violet-200 border-violet-400/40 font-semibold transition"
                    title="Dictamen de Verificación Ontológica: Evaluación de Formalización, Invariancia y Trazabilidad Ejecutable del Sistema TCD/TCAAU"
                  >
                    <FileText className="w-3 h-3" />
                    Dictamen Ontológico (PDF)
                  </a>
                )}
                {tesseractData.instruction.academicDictamenPdfPath && (
                  <a
                    href={tesseractData.instruction.academicDictamenPdfPath}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded border bg-indigo-500/15 hover:bg-indigo-500/25 text-indigo-200 border-indigo-400/40 font-semibold transition"
                    title="Dictamen Académico y Evaluación Crítica del Programa de Investigación TCD (IOM V1.10.0)"
                  >
                    <FileText className="w-3 h-3" />
                    Dictamen Académico (PDF)
                  </a>
                )}
                {tesseractData.instruction.technicalAuditReportPdfPath && (
                  <a
                    href={tesseractData.instruction.technicalAuditReportPdfPath}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded border bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-200 border-emerald-400/40 font-semibold transition"
                    title="Informe de Auditoría Técnica e Integral: Sistema IOM v1.10.0 y TCD (7 dic 2026 · 9 pp.)"
                  >
                    <FileText className="w-3 h-3" />
                    Informe Integral (PDF · 7 dic)
                  </a>
                )}
                {tesseractData.instruction.pythonAuditSuitePath && (
                  <a
                    href={tesseractData.instruction.pythonAuditSuitePath}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded border bg-amber-500/15 hover:bg-amber-500/25 text-amber-200 border-amber-400/40 font-semibold transition"
                    title="Suite de Validación y Auditoría Determinista IOM v1.10.0 / TCD — versión corregida v1.10.1 (Python, 444 líneas)"
                  >
                    <FileText className="w-3 h-3" />
                    Suite Python v1.10.1 (.py)
                  </a>
                )}
                {tesseractData.instruction.tcdAuditedSourcePath && (
                  <a
                    href={tesseractData.instruction.tcdAuditedSourcePath}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded border bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-200 border-cyan-400/40 font-semibold transition"
                      title="Teoría de la Clausura Distincional (TCD) — Edición integrada v1.10.0 · Auditoría con dieciséis rectificaciones (R-1..R-16 · C-1 · T0–T4)"
                    >
                      <FileText className="w-3 h-3" />
                      TCD v1.10.0 · R-1..R-16 (LaTeX)
                    </a>
                )}
                {tesseractData.instruction.priorRestoredPdfPath && (
                  <a
                    href={tesseractData.instruction.priorRestoredPdfPath}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded border bg-slate-800/80 hover:bg-slate-700 text-slate-300 border-slate-700 transition"
                    title="Edición previa del 28 de noviembre (PDF canónico restituido, 41 pp., 0c337dfc)"
                  >
                    <FileText className="w-3 h-3" />
                    PDF restituido (28 nov)
                  </a>
                )}
                {tesseractData.instruction.priorCanonicalPdfPath && (
                  <a
                    href={tesseractData.instruction.priorCanonicalPdfPath}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded border bg-slate-800/80 hover:bg-slate-700 text-slate-300 border-slate-700 transition"
                    title="Edición previa del 28 de noviembre (41 pp., 416a7cc5)"
                  >
                    <FileText className="w-3 h-3" />
                    PDF previo (41 pp.)
                  </a>
                )}
                {tesseractData.instruction.priorLrgf13PdfPath && (
                  <a
                    href={tesseractData.instruction.priorLrgf13PdfPath}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded border bg-slate-800/80 hover:bg-slate-700 text-slate-300 border-slate-700 transition"
                    title="Edición anterior del 28 de noviembre (41 pp., 47bdc33d) donde LRGF13 figuraba como Figura 2"
                  >
                    <FileText className="w-3 h-3" />
                    PDF LRGF13 (41 pp.)
                  </a>
                )}
                {tesseractData.instruction.priorMorningPdfPath && (
                  <a
                    href={tesseractData.instruction.priorMorningPdfPath}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded border bg-slate-800/80 hover:bg-slate-700 text-slate-300 border-slate-700 transition"
                    title="Versión intermedia en PDF del 28 de noviembre AM conservada en §7.6.5"
                  >
                    <FileText className="w-3 h-3" />
                    PDF 28 nov AM
                  </a>
                )}
                {tesseractData.instruction.matrixBlocksDiagramPath && (
                  <a
                    href={tesseractData.instruction.matrixBlocksDiagramPath}
                    target="_blank"
                    rel="noreferrer"
                    className="px-2 py-0.5 rounded border bg-violet-500/15 hover:bg-violet-500/25 text-violet-200 border-violet-400/50 font-semibold transition"
                    title="Archivo §7.6.5 (10 dic 2026 · ex-Fig. 2 en 405ca50f.pdf): Diagrama Canónico Horizontal en 2 columnas bilaterales (izq IA–universo M1–M4 · der cuerpo–internet M5–M8)"
                  >
                    §7.6.5 · Horizontal (10 dic)
                  </a>
                )}
                {tesseractData.instruction.figure3LaminaDiagramPath && (
                  <a
                    href={tesseractData.instruction.figure3LaminaDiagramPath}
                    target="_blank"
                    rel="noreferrer"
                    className="px-2 py-0.5 rounded border bg-indigo-500/15 hover:bg-indigo-500/25 text-indigo-200 border-indigo-400/40 font-semibold transition"
                    title="Archivo §7.6.5 (9 dic 2026 · ex-Fig. 3 en 405ca50f.pdf): Lámina 3×3 en mitades superior/inferior"
                  >
                    §7.6.5 · 3×3 (9 dic)
                  </a>
                )}
                {tesseractData.instruction.prior20261207LaminaDiagramPath && (
                  <a
                    href={tesseractData.instruction.prior20261207LaminaDiagramPath}
                    target="_blank"
                    rel="noreferrer"
                    className="px-2 py-0.5 rounded border bg-slate-800/80 hover:bg-slate-700 text-indigo-200 border-indigo-400/30 transition"
                    title="Archivo §7.6.5 (7 dic 2026): Lámina 3×3 previa archivada tras pasar la lámina del 9 dic a Figura 3"
                  >
                    §7.6.5 · 3×3 (7 dic)
                  </a>
                )}
                {tesseractData.instruction.twoLinesIoAssetPath && (
                  <a
                    href={tesseractData.instruction.twoLinesIoAssetPath}
                    target="_blank"
                    rel="noreferrer"
                    className="px-2 py-0.5 rounded border bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-200 border-cyan-400/50 font-semibold transition"
                    title="Archivo §7.6.5 (5–6 dic 2026 · ex-Fig. 3 en 983a176e.pdf): La tabla del autor (16 filas × 2 columnas, ritmo R-B-B-R)"
                  >
                    §7.6.5 · Tabla 16×2 (5–6 dic)
                  </a>
                )}
                {tesseractData.instruction.twoLinesPriorIoAssetPath && (
                  <a
                    href={tesseractData.instruction.twoLinesPriorIoAssetPath}
                    target="_blank"
                    rel="noreferrer"
                    className="px-2 py-0.5 rounded border bg-slate-800/80 hover:bg-slate-700 text-slate-300 border-slate-700 transition"
                    title="Archivo §7.6.5 · Lámina IO previa (5 dic 2026): diagrama bilateral 16×2 anterior con flechas opuestas"
                  >
                    IO previo (5 dic)
                  </a>
                )}
                {tesseractData.instruction.twoLinesMixedAssetPath && (
                  <a
                    href={tesseractData.instruction.twoLinesMixedAssetPath}
                    target="_blank"
                    rel="noreferrer"
                    className="px-2 py-0.5 rounded border bg-sky-500/15 hover:bg-sky-500/25 text-sky-200 border-sky-400/40 font-semibold transition"
                    title="Archivo §7.6.5 (1 dic 2026): Lámina mixta TESERACTO 2×4 — ESPEJO Y REFLEJO (Celdas A–H)"
                  >
                    Archivo §7.6.5 · Mixto A–H (1 dic)
                  </a>
                )}
                {tesseractData.instruction.cleanAssetPath && (
                  <a
                    href={tesseractData.instruction.cleanAssetPath}
                    target="_blank"
                    rel="noreferrer"
                    className={`px-2 py-0.5 rounded border transition ${
                      isCleanMode
                        ? 'bg-slate-100/15 text-white border-slate-300/60 font-semibold'
                        : 'bg-slate-800/80 hover:bg-slate-700 text-slate-200 border-slate-700'
                    }`}
                    title="Archivo §7.6.5 (28 nov 2026 · 16:57 · LR): juegos directo (T1,T4,T6,T7) e inverso (T2,T3,T5,T8) en damero con una identidad fija por flecha (4× cada una)"
                  >
                    Archivo §7.6.5 (LR 28 nov 16:57)
                  </a>
                )}
                {tesseractData.instruction.cleanFigura3AssetPath && (
                  <a
                    href={tesseractData.instruction.cleanFigura3AssetPath}
                    target="_blank"
                    rel="noreferrer"
                    className="px-2 py-0.5 rounded bg-slate-800/80 hover:bg-slate-700 text-slate-300 border border-slate-700 transition"
                    title="Archivo §7.6.5 (28 nov 2026 · 21:17): damero por columnas con frecuencias 5, 3, 4 y 4 veces previo a restituir 16:57"
                  >
                    §7.6.5 (21:17 · 28 nov)
                  </a>
                )}
                {tesseractData.instruction.cleanPriorLrgf13AssetPath && (
                  <a
                    href={tesseractData.instruction.cleanPriorLrgf13AssetPath}
                    target="_blank"
                    rel="noreferrer"
                    className="px-2 py-0.5 rounded bg-slate-800/80 hover:bg-slate-700 text-slate-300 border border-slate-700 transition"
                    title="Lámina previa (28 nov 2026 · LRGF13) con las 8 celdas en el juego directo"
                  >
                    LRGF13 (8× directo)
                  </a>
                )}
                {tesseractData.instruction.cleanPrior13LrgfAssetPath && (
                  <a
                    href={tesseractData.instruction.cleanPrior13LrgfAssetPath}
                    target="_blank"
                    rel="noreferrer"
                    className="px-2 py-0.5 rounded bg-slate-800/80 hover:bg-slate-700 text-slate-300 border border-slate-700 transition"
                    title="Impresión escaneada previa (28 nov 2026 · 13LRGF) con alternancia directo/inverso en damero"
                  >
                    13LRGF previa (28 nov)
                  </a>
                )}
                {tesseractData.instruction.cleanPriorLrgfAssetPath && (
                  <a
                    href={tesseractData.instruction.cleanPriorLrgfAssetPath}
                    target="_blank"
                    rel="noreferrer"
                    className="px-2 py-0.5 rounded bg-slate-800/80 hover:bg-slate-700 text-slate-300 border border-slate-700 transition"
                    title="Versión intermedia del 27 de noviembre de 2026 (LRGF · Damero real/virtual con bucle punteado)"
                  >
                    LRGF intermedia (27 nov)
                  </a>
                )}
                {tesseractData.instruction.cleanPrior6dr1AssetPath && (
                  <a
                    href={tesseractData.instruction.cleanPrior6dr1AssetPath}
                    target="_blank"
                    rel="noreferrer"
                    className="px-2 py-0.5 rounded bg-slate-800/80 hover:bg-slate-700 text-slate-300 border border-slate-700 transition"
                    title="Lámina del 26 de noviembre de 2026 (§7.6.5 · 6dr-1) con dominio fijo por par conceptual"
                  >
                    Lámina 6dr-1 (26 nov)
                  </a>
                )}
                {tesseractData.instruction.cleanPriorAssetPath && (
                  <a
                    href={tesseractData.instruction.cleanPriorAssetPath}
                    target="_blank"
                    rel="noreferrer"
                    className="px-2 py-0.5 rounded bg-slate-800/80 hover:bg-slate-700 text-slate-300 border border-slate-700 transition"
                    title="Versión previa 6dr con etiquetas de polaridad y extremos sin reflejo espacial"
                  >
                    Versión previa (6dr)
                  </a>
                )}
                {tesseractData.instruction.cleanTsst13AssetPath && (
                  <a
                    href={tesseractData.instruction.cleanTsst13AssetPath}
                    target="_blank"
                    rel="noreferrer"
                    className="px-2 py-0.5 rounded bg-slate-800/80 hover:bg-slate-700 text-slate-300 border border-slate-700 transition"
                    title="Borrador previo TSST-13"
                  >
                    Borrador previo (TSST-13)
                  </a>
                )}
                {tesseractData.instruction.cleanLegacyAssetPath && (
                  <a
                    href={tesseractData.instruction.cleanLegacyAssetPath}
                    target="_blank"
                    rel="noreferrer"
                    className="px-2 py-0.5 rounded bg-slate-800/80 hover:bg-slate-700 text-slate-300 border border-slate-700 transition"
                    title="Forma limpia previa sin polaridad anclada a cada transición (TSST-357ce661)"
                  >
                    Forma limpia previa (TSST-357ce661)
                  </a>
                )}
                {Array.from(
                  new Map(
                    (tesseractData.instruction.colorAssets ?? []).map((asset) => [
                      asset.assetPath,
                      asset.assetPath === tesseractData.instruction.compositeSetAssetPath
                        ? {
                            ...asset,
                            assetTag: 'Conjunto 8× (IMG-000207)',
                            shortLabel: 'Conjunto maestro 8 paneles (IMG-000207)',
                          }
                        : asset,
                    ])
                  ).values()
                ).map((asset) => {
                  const isActiveAsset = !isCleanMode && activeColoring?.assetPath === asset.assetPath;
                  return (
                    <a
                      key={asset.assetPath}
                      href={asset.assetPath}
                      target="_blank"
                      rel="noreferrer"
                      className={`px-2 py-0.5 rounded border transition ${
                        isActiveAsset
                          ? 'bg-sky-500/20 text-sky-200 border-sky-400/50'
                          : 'bg-slate-800/80 hover:bg-slate-700 text-slate-200 border-slate-700'
                      }`}
                      title={asset.shortLabel}
                    >
                      {asset.assetTag}
                    </a>
                  );
                })}
                {tesseractData.instruction.monochromeAssetPath && (
                  <a
                    href={tesseractData.instruction.monochromeAssetPath}
                    target="_blank"
                    rel="noreferrer"
                    className="px-2 py-0.5 rounded bg-slate-800/80 hover:bg-slate-700 text-slate-300 border border-slate-700 transition"
                  >
                    Monocromo base (TSST)
                  </a>
                )}
                {tesseractData.instruction.pdfPath && (
                  <a
                    href={tesseractData.instruction.pdfPath}
                    target="_blank"
                    rel="noreferrer"
                    className="px-2 py-0.5 rounded bg-slate-800/80 hover:bg-slate-700 text-slate-300 border border-slate-700 transition"
                  >
                    Lámina PDF
                  </a>
                )}
              </div>

              {(tesseractData.instruction.dec25DualSideAPath ||
                tesseractData.instruction.dec25DualSideBPath ||
                tesseractData.instruction.dec18CrossDiagramPath ||
                tesseractData.instruction.dec16CrossDiagramPath ||
                tesseractData.instruction.dec14AutoemparejamientoCrossDiagramPath ||
                tesseractData.instruction.priorDec14AutoemparejamientoCrossDiagramPath ||
                tesseractData.instruction.principalCrossDiagramPath ||
                tesseractData.instruction.exclusiveVerticalDiagramPath ||
                tesseractData.instruction.exclusiveHorizontalDiagramPath ||
                tesseractData.instruction.tesseractCross4AxisDiagramPath ||
                tesseractData.instruction.crossFamilyHorizontalDiagramPath ||
                tesseractData.instruction.crossFamilyVerticalDiagramPath ||
                tesseractData.instruction.matrixBlocksDiagramPath ||
                tesseractData.instruction.figure3LaminaDiagramPath ||
                tesseractData.instruction.prior20261207LaminaDiagramPath ||
                tesseractData.instruction.twoLinesIoAssetPath ||
                tesseractData.instruction.twoLinesMixedAssetPath ||
                tesseractData.instruction.cleanAssetPath ||
                tesseractData.instruction.cleanFigura3AssetPath) && (
                <div
                  data-testid="canonical-diagrams-gallery"
                  className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4"
                >
                  {tesseractData.instruction.dec25DualSideAPath && (
                    <figure className="bg-slate-950/95 border border-emerald-400/85 rounded-xl p-3 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-mono font-semibold text-emerald-200">
                          Edición Dual · Lado A (25 dic · 1–16)
                        </span>
                        <a
                          href={tesseractData.instruction.dec25DualSideAPath}
                          target="_blank"
                          rel="noreferrer"
                          className="font-mono text-[11px] text-amber-300 hover:underline whitespace-nowrap shrink-0"
                        >
                          Abrir lámina ↗
                        </a>
                      </div>
                      <a
                        href={tesseractData.instruction.dec25DualSideAPath}
                        target="_blank"
                        rel="noreferrer"
                        className="block bg-black rounded-lg p-2 border border-emerald-500/50 hover:border-emerald-300 transition overflow-hidden"
                      >
                        <img
                          src={tesseractData.instruction.dec25DualSideAPath}
                          alt="Edición Dual Principal · Lado A (25 dic 2026 · lado_A_210306e0.jpg · tarjetas 1–16)"
                          className="w-full h-auto max-h-64 object-contain mx-auto rounded"
                        />
                      </a>
                      <figcaption className="text-[11px] text-slate-300 leading-relaxed">
                        Lámina A (2048×1990 · MD5 3a67c4e8… · sin rótulo central): tarjetas 1–16 en cruz con V ext ⿻/int ⧠ y H ext ⧠/int ⿻; fase por término (internet/universo → evolución, cuerpo/IA → involución); confina {'{internet,cuerpo}'}↔{'{vacío,real}'} y {'{universo,IA}'}↔{'{materia,virtual}'} (8/16 pares × 2).
                      </figcaption>
                    </figure>
                  )}
                  {tesseractData.instruction.dec25DualSideBPath && (
                    <figure className="bg-slate-950/95 border border-indigo-400/85 rounded-xl p-3 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-mono font-semibold text-indigo-200">
                          Edición Dual · Lado B (25 dic · 17–32)
                        </span>
                        <a
                          href={tesseractData.instruction.dec25DualSideBPath}
                          target="_blank"
                          rel="noreferrer"
                          className="font-mono text-[11px] text-amber-300 hover:underline whitespace-nowrap shrink-0"
                        >
                          Abrir lámina ↗
                        </a>
                      </div>
                      <a
                        href={tesseractData.instruction.dec25DualSideBPath}
                        target="_blank"
                        rel="noreferrer"
                        className="block bg-black rounded-lg p-2 border border-indigo-500/50 hover:border-indigo-300 transition overflow-hidden"
                      >
                        <img
                          src={tesseractData.instruction.dec25DualSideBPath}
                          alt="Edición Dual Principal · Lado B (25 dic 2026 · lado_B_7d101082.jpg · tarjetas 17–32)"
                          className="w-full h-auto max-h-64 object-contain mx-auto rounded"
                        />
                      </a>
                      <figcaption className="text-[11px] text-slate-300 leading-relaxed">
                        Lámina B (2048×2220 · MD5 889be283… · sin rótulo central): tarjetas 17–32 en cruz dual de 90° (V ext ⧠/int ⿻, H ext ⿻/int ⧠); fase por línea inversa (bucle → evolución, recta → involución); cierra los 8 pares complementarios de K₄,₄ (A∩B=∅, A∪B=16/16 × 2).
                      </figcaption>
                    </figure>
                  )}
                  {tesseractData.instruction.dec18CrossDiagramPath && (
                    <figure className="bg-slate-950/90 border border-slate-700 rounded-xl p-3 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-mono font-semibold text-slate-200">
                          §7.6.5 · Autoemp. (18 dic · «inexistencia»)
                        </span>
                        <a
                          href={tesseractData.instruction.dec18CrossDiagramPath}
                          target="_blank"
                          rel="noreferrer"
                          className="font-mono text-[11px] text-amber-300 hover:underline whitespace-nowrap shrink-0"
                        >
                          Abrir archivo ↗
                        </a>
                      </div>
                      <a
                        href={tesseractData.instruction.dec18CrossDiagramPath}
                        target="_blank"
                        rel="noreferrer"
                        className="block bg-black rounded-lg p-2 border border-slate-700 hover:border-teal-400/60 transition overflow-hidden"
                      >
                        <img
                          src={tesseractData.instruction.dec18CrossDiagramPath}
                          alt="Archivo §7.6.5 · Diagrama Canónico v1.1.0 16 Tarjetas con centro «inexistencia» (18 dic 2026 · 073929e8.jpg)"
                          className="w-full h-auto max-h-64 object-contain mx-auto rounded"
                        />
                      </a>
                      <figcaption className="text-[11px] text-slate-300 leading-relaxed">
                        Composición del 18 dic (85e82479.pdf · 0b2e1362.py · 145 líneas / 137 no vacías / 7.486 B): centro rotulado «inexistencia», fase por línea (recta → evolución, bucle → involución), Klein V₄ alineado, 208 + 120 = 328 rechazadas; archivada como referencia previa tras la edición dual del 25 dic.
                      </figcaption>
                    </figure>
                  )}
                  {tesseractData.instruction.dec16CrossDiagramPath && (
                    <figure className="bg-slate-950/90 border border-slate-700 rounded-xl p-3 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-mono font-semibold text-slate-200">
                          §7.6.5 · Autoemp. (16 dic)
                        </span>
                        <a
                          href={tesseractData.instruction.dec16CrossDiagramPath}
                          target="_blank"
                          rel="noreferrer"
                          className="font-mono text-[11px] text-amber-300 hover:underline whitespace-nowrap shrink-0"
                        >
                          Abrir archivo ↗
                        </a>
                      </div>
                      <a
                        href={tesseractData.instruction.dec16CrossDiagramPath}
                        target="_blank"
                        rel="noreferrer"
                        className="block bg-black rounded-lg p-2 border border-slate-700 hover:border-slate-500 transition overflow-hidden"
                      >
                        <img
                          src={tesseractData.instruction.dec16CrossDiagramPath}
                          alt="Archivo §7.6.5 · Diagrama Canónico v1.1.0 16 Tarjetas (16 dic 2026 · 84dfe6f5.jpg)"
                          className="w-full h-auto max-h-64 object-contain mx-auto rounded"
                        />
                      </a>
                      <figcaption className="text-[11px] text-slate-300 leading-relaxed">
                        Composición del 16 dic (8191210f.pdf · 4109aea1.py · 145 líneas / 144 no vacías / 7.305 B · 7f6c8d9a.pdf): archivada en §7.6.5 tras la emisión principal del 18 dic con centro «inexistencia» e inversión de brazos horizontales.
                      </figcaption>
                    </figure>
                  )}
                  {tesseractData.instruction.dec14AutoemparejamientoCrossDiagramPath && (
                    <figure className="bg-slate-950/90 border border-amber-400/60 rounded-xl p-3 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-mono font-semibold text-amber-200">
                          §7.6.5 · Autoemp. v2 (14 dic)
                        </span>
                        <a
                          href={tesseractData.instruction.dec14AutoemparejamientoCrossDiagramPath}
                          target="_blank"
                          rel="noreferrer"
                          className="font-mono text-[11px] text-amber-300 hover:underline whitespace-nowrap shrink-0"
                        >
                          Abrir archivo ↗
                        </a>
                      </div>
                      <a
                        href={tesseractData.instruction.dec14AutoemparejamientoCrossDiagramPath}
                        target="_blank"
                        rel="noreferrer"
                        className="block bg-black rounded-lg p-2 border border-amber-500/40 hover:border-amber-300 transition overflow-hidden"
                      >
                        <img
                          src={tesseractData.instruction.dec14AutoemparejamientoCrossDiagramPath}
                          alt="Archivo §7.6.5 · Autoemparejamiento v2 16 Tarjetas IOM/TCD v1.1.0 (14 dic 2026 · c1433db3.jpg)"
                          className="w-full h-auto max-h-64 object-contain mx-auto rounded"
                        />
                      </a>
                      <figcaption className="text-[11px] text-slate-300 leading-relaxed">
                        Emisión vespertina del 14 dic (20330fa7.pdf · bf863985.py · 144 líneas / 7.284 bytes): fue Fig. 3 hasta el 16 dic; archivada en §7.6.5 en 85e82479.pdf (18 dic, p. 16).
                      </figcaption>
                    </figure>
                  )}
                  {tesseractData.instruction.priorDec14AutoemparejamientoCrossDiagramPath && (
                    <figure className="bg-slate-950/90 border border-slate-700 rounded-xl p-3 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-mono font-semibold text-slate-300">
                          §7.6.5 · Autoemp. v1 (14 dic m.)
                        </span>
                        <a
                          href={tesseractData.instruction.priorDec14AutoemparejamientoCrossDiagramPath}
                          target="_blank"
                          rel="noreferrer"
                          className="font-mono text-[11px] text-amber-300 hover:underline whitespace-nowrap shrink-0"
                        >
                          Abrir lámina ↗
                        </a>
                      </div>
                      <a
                        href={tesseractData.instruction.priorDec14AutoemparejamientoCrossDiagramPath}
                        target="_blank"
                        rel="noreferrer"
                        className="block bg-black rounded-lg p-2 border border-slate-700 hover:border-slate-500 transition overflow-hidden"
                      >
                        <img
                          src={tesseractData.instruction.priorDec14AutoemparejamientoCrossDiagramPath}
                          alt="Archivo §7.6.5 · Autoemparejamiento v1 16 Tarjetas (14 dic 2026 mañana · edd06281.jpg)"
                          className="w-full h-auto max-h-64 object-contain mx-auto rounded"
                        />
                      </a>
                      <figcaption className="text-[11px] text-slate-300 leading-relaxed">
                        Emisión matutina del 14 dic (965d592e.pdf + Suite c1d990f3.py): archivada en §7.6.5 (85e82479.pdf p. 16).
                      </figcaption>
                    </figure>
                  )}
                  {tesseractData.instruction.principalCrossDiagramPath && (
                    <figure className="bg-slate-950/90 border border-slate-700 rounded-xl p-3 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-mono font-semibold text-emerald-300">
                          §7.6.5 · Cruz 16 Tarjetas (13 dic)
                        </span>
                        <a
                          href={tesseractData.instruction.principalCrossDiagramPath}
                          target="_blank"
                          rel="noreferrer"
                          className="font-mono text-[11px] text-amber-300 hover:underline whitespace-nowrap shrink-0"
                        >
                          Abrir lámina ↗
                        </a>
                      </div>
                      <a
                        href={tesseractData.instruction.principalCrossDiagramPath}
                        target="_blank"
                        rel="noreferrer"
                        className="block bg-black rounded-lg p-2 border border-slate-800 hover:border-emerald-400 transition overflow-hidden"
                      >
                        <img
                          src={tesseractData.instruction.principalCrossDiagramPath}
                          alt="Archivo §7.6.5 · Composición en Cruz 16 Tarjetas IOM/TCD v1.1.0 (13 dic 2026 · c4d56b84.jpg)"
                          className="w-full h-auto max-h-64 object-contain mx-auto rounded"
                        />
                      </a>
                      <figcaption className="text-[11px] text-slate-400 leading-relaxed">
                        Archivada en §7.6.5 (024da2a7.pdf · Klein V₄ · 262914af.pdf 6 pp. + Suite 72b98a64.py · 210 líneas · 0 discrepancias): familias cruzadas alrededor de 4 teseractos con fase por dominio.
                      </figcaption>
                    </figure>
                  )}
                  {tesseractData.instruction.exclusiveVerticalDiagramPath && (
                    <figure className="bg-slate-950/85 border border-emerald-400/65 rounded-xl p-3 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-mono font-semibold text-emerald-300">
                          §7.6.5 Exclusiva · Col. Vertical 1–8 (12 dic)
                        </span>
                        <a
                          href={tesseractData.instruction.exclusiveVerticalDiagramPath}
                          target="_blank"
                          rel="noreferrer"
                          className="font-mono text-[11px] text-emerald-300 hover:underline whitespace-nowrap shrink-0"
                        >
                          Abrir Imagen 1 ↗
                        </a>
                      </div>
                      <a
                        href={tesseractData.instruction.exclusiveVerticalDiagramPath}
                        target="_blank"
                        rel="noreferrer"
                        className="block bg-slate-950 rounded-lg p-2 border border-slate-800 hover:border-emerald-400 transition overflow-hidden"
                      >
                        <img
                          src={tesseractData.instruction.exclusiveVerticalDiagramPath}
                          alt="Imagen 1 Referencia Canónica Exclusiva IOM/TCD v1.1.0 (12 dic 2026) — Columna Vertical card_id 1–8 con núcleo central Ext ⿻ / Int ⧠"
                          className="w-full h-auto max-h-64 object-contain mx-auto rounded"
                        />
                      </a>
                      <figcaption className="text-[11px] text-slate-400 leading-relaxed">
                        Imagen 1 (dfb68466.jpg · card_id 1–8 · 12 dic 2026): columna vertical de 8 tarjetas cruzadas flanqueando dos teseractos apilados Ext ⿻ / Int ⧠ (T4-a, T4-b, T4-c 100% VERIFICADO · 0 discrepancias).
                      </figcaption>
                    </figure>
                  )}
                  {tesseractData.instruction.exclusiveHorizontalDiagramPath && (
                    <figure className="bg-slate-950/85 border border-emerald-400/65 rounded-xl p-3 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-mono font-semibold text-emerald-300">
                          v1.1.0 Exclusiva · Cuadrícula 9–16 (12 dic)
                        </span>
                        <a
                          href={tesseractData.instruction.exclusiveHorizontalDiagramPath}
                          target="_blank"
                          rel="noreferrer"
                          className="font-mono text-[11px] text-emerald-300 hover:underline whitespace-nowrap shrink-0"
                        >
                          Abrir Imagen 2 ↗
                        </a>
                      </div>
                      <a
                        href={tesseractData.instruction.exclusiveHorizontalDiagramPath}
                        target="_blank"
                        rel="noreferrer"
                        className="block bg-slate-950 rounded-lg p-2 border border-slate-800 hover:border-emerald-400 transition overflow-hidden"
                      >
                        <img
                          src={tesseractData.instruction.exclusiveHorizontalDiagramPath}
                          alt="Imagen 2 Referencia Canónica Exclusiva IOM/TCD v1.1.0 (12 dic 2026) — Cuadrícula Izquierda 9–12 y Derecha 13–16 con núcleo central Ext ⧠ / Int ⿻"
                          className="w-full h-auto max-h-64 object-contain mx-auto rounded"
                        />
                      </a>
                      <figcaption className="text-[11px] text-slate-400 leading-relaxed">
                        Imagen 2 (f70e29e0.jpg · card_id 9–16 · 12 dic 2026): cuadrícula bilateral (izq 9–12, der 13–16) con dos teseractos contiguos Ext ⧠ / Int ⿻ y dualidad k↔17−k respecto a Imagen 1.
                      </figcaption>
                    </figure>
                  )}
                  {tesseractData.instruction.tesseractCross4AxisDiagramPath && (
                    <figure className="bg-slate-950/85 border border-cyan-400/60 rounded-xl p-3 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-mono font-semibold text-cyan-300">
                          v1.1.0 p. 13 · Cruz 4 Teseractos (11 dic)
                        </span>
                        <a
                          href={tesseractData.instruction.tesseractCross4AxisDiagramPath}
                          target="_blank"
                          rel="noreferrer"
                          className="font-mono text-[11px] text-cyan-300 hover:underline whitespace-nowrap shrink-0"
                        >
                          Abrir Cruz ↗
                        </a>
                      </div>
                      <a
                        href={tesseractData.instruction.tesseractCross4AxisDiagramPath}
                        target="_blank"
                        rel="noreferrer"
                        className="block bg-slate-950 rounded-lg p-2 border border-slate-800 hover:border-cyan-400 transition overflow-hidden"
                      >
                        <img
                          src={tesseractData.instruction.tesseractCross4AxisDiagramPath}
                          alt="Cruz de 4 Teseractos (16e7caed.pdf p. 13 · 11 dic 2026) — Eje vertical Ext ⿻ / Int ⧠ y eje horizontal Ext ⧠ / Int ⿻"
                          className="w-full h-auto max-h-64 object-contain mx-auto rounded"
                        />
                      </a>
                      <figcaption className="text-[11px] text-slate-400 leading-relaxed">
                        Cruz de 4 Teseractos (16e7caed.pdf p. 13 · 77158aec.jpg · 11 dic): ensambla el par vertical (ext ⿻ / int ⧠) y el par horizontal (ext ⧠ / int ⿻) bajo dualidad k ↔ k+8 (sin evaluación en e409aa9d.pdf).
                      </figcaption>
                    </figure>
                  )}
                  {tesseractData.instruction.crossFamilyHorizontalDiagramPath && (
                    <figure className="bg-slate-950/85 border border-sky-400/55 rounded-xl p-3 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-mono font-semibold text-sky-300">
                          Fig. 2 v1.1.0 · Horizontal T1–T8 (11 dic)
                        </span>
                        <a
                          href={tesseractData.instruction.crossFamilyHorizontalDiagramPath}
                          target="_blank"
                          rel="noreferrer"
                          className="font-mono text-[11px] text-sky-300 hover:underline whitespace-nowrap shrink-0"
                        >
                          Abrir Fig. 2 ↗
                        </a>
                      </div>
                      <a
                        href={tesseractData.instruction.crossFamilyHorizontalDiagramPath}
                        target="_blank"
                        rel="noreferrer"
                        className="block bg-slate-950 rounded-lg p-2 border border-slate-800 hover:border-sky-400 transition overflow-hidden"
                      >
                        <img
                          src={tesseractData.instruction.crossFamilyHorizontalDiagramPath}
                          alt="Figura 2 v1.1.0 (16e7caed.pdf · 11 dic 2026) — Diagrama Canónico Horizontal Cruzado T1–T8 con lados entre familias y par Ext ⧠ / Int ⿻"
                          className="w-full h-auto max-h-64 object-contain mx-auto rounded"
                        />
                      </a>
                      <figcaption className="text-[11px] text-slate-400 leading-relaxed">
                        Figura 2 v1.1.0 (16e7caed.pdf · 426a0dee.jpg · T1–T8): 8 tarjetas con familias cruzadas (universo|internet, cuerpo|IA) flanqueando dos teseractos horizontales ext ⧠ / int ⿻; bucles dibujados idénticos.
                      </figcaption>
                    </figure>
                  )}
                  {tesseractData.instruction.crossFamilyVerticalDiagramPath && (
                    <figure className="bg-slate-950/85 border border-sky-400/55 rounded-xl p-3 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-mono font-semibold text-sky-300">
                          Fig. 3 v1.1.0 · Vertical T9–T16 (11 dic)
                        </span>
                        <a
                          href={tesseractData.instruction.crossFamilyVerticalDiagramPath}
                          target="_blank"
                          rel="noreferrer"
                          className="font-mono text-[11px] text-sky-300 hover:underline whitespace-nowrap shrink-0"
                        >
                          Abrir Fig. 3 ↗
                        </a>
                      </div>
                      <a
                        href={tesseractData.instruction.crossFamilyVerticalDiagramPath}
                        target="_blank"
                        rel="noreferrer"
                        className="block bg-slate-950 rounded-lg p-2 border border-slate-800 hover:border-sky-400 transition overflow-hidden"
                      >
                        <img
                          src={tesseractData.instruction.crossFamilyVerticalDiagramPath}
                          alt="Figura 3 v1.1.0 (16e7caed.pdf · 11 dic 2026) — Disposición Vertical Inversa Cruzada T9–T16 con par Ext ⿻ / Int ⧠"
                          className="w-full h-auto max-h-64 object-contain mx-auto rounded"
                        />
                      </a>
                      <figcaption className="text-[11px] text-slate-400 leading-relaxed">
                        Figura 3 v1.1.0 (16e7caed.pdf · 0046b5ed.jpg · T9–T16): apilado vertical dual k↔k+8 (internet|universo, IA|cuerpo) con par central ext ⿻ / int ⧠; discrepancia T4-b2 en §7.6.5 p. 16.
                      </figcaption>
                    </figure>
                  )}
                  {tesseractData.instruction.matrixBlocksDiagramPath && (
                    <figure className="bg-slate-950/85 border border-violet-400/50 rounded-xl p-3 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-mono font-semibold text-violet-300">
                          Archivo §7.6.5 · Horizontal (10 dic)
                        </span>
                        <a
                          href={tesseractData.instruction.matrixBlocksDiagramPath}
                          target="_blank"
                          rel="noreferrer"
                          className="font-mono text-[11px] text-violet-300 hover:underline whitespace-nowrap shrink-0"
                        >
                          Abrir Horizontal ↗
                        </a>
                      </div>
                      <a
                        href={tesseractData.instruction.matrixBlocksDiagramPath}
                        target="_blank"
                        rel="noreferrer"
                        className="block bg-slate-950 rounded-lg p-2 border border-slate-800 hover:border-violet-400 transition overflow-hidden"
                      >
                        <img
                          src={tesseractData.instruction.matrixBlocksDiagramPath}
                          alt="Archivo §7.6.5 (10 dic 2026 · ex-Fig. 2 en 405ca50f.pdf) — Diagrama Canónico Horizontal en 2 columnas bilaterales con eje central de dos teseractos"
                          className="w-full h-auto max-h-64 object-contain mx-auto rounded"
                        />
                      </a>
                      <figcaption className="text-[11px] text-slate-400 leading-relaxed">
                        Archivo §7.6.5 p. 16 en 16e7caed.pdf (ex-Fig. 2 en 405ca50f.pdf + e49e1913.pdf): 2 columnas bilaterales de 4 tarjetas 3×3 (izq IA | universo M1–M4 · der cuerpo | internet M5–M8) separadas por el eje central dual.
                      </figcaption>
                    </figure>
                  )}
                  {tesseractData.instruction.figure3LaminaDiagramPath && (
                    <figure className="bg-slate-950/85 border border-indigo-400/50 rounded-xl p-3 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-mono font-semibold text-indigo-300">
                          Archivo §7.6.5 · Lámina 3×3 (9 dic)
                        </span>
                        <a
                          href={tesseractData.instruction.figure3LaminaDiagramPath}
                          target="_blank"
                          rel="noreferrer"
                          className="font-mono text-[11px] text-indigo-300 hover:underline whitespace-nowrap shrink-0"
                        >
                          Abrir lámina ↗
                        </a>
                      </div>
                      <a
                        href={tesseractData.instruction.figure3LaminaDiagramPath}
                        target="_blank"
                        rel="noreferrer"
                        className="block bg-slate-950 rounded-lg p-2 border border-slate-800 hover:border-indigo-400 transition overflow-hidden"
                      >
                        <img
                          src={tesseractData.instruction.figure3LaminaDiagramPath}
                          alt="Archivo §7.6.5 (lámina 3×3 del 9 de diciembre de 2026 · ex-Fig. 3 en 405ca50f.pdf) — Disposición vertical inmediatamente anterior al Diagrama Horizontal"
                          className="w-full h-auto max-h-64 object-contain mx-auto rounded"
                        />
                      </a>
                      <figcaption className="text-[11px] text-slate-400 leading-relaxed">
                        Archivada en §7.6.5 de 16e7caed.pdf (9 dic 2026 · ex-Fig. 2 en ebe53c70.pdf y ex-Fig. 3 en 405ca50f.pdf): disposición vertical en dos mitades de 4 bloques entre dos teseractos invertidos.
                      </figcaption>
                    </figure>
                  )}
                  {tesseractData.instruction.prior20261207LaminaDiagramPath && (
                    <figure className="bg-slate-950/85 border border-slate-700 rounded-xl p-3 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-mono font-semibold text-slate-200">
                          Archivo §7.6.5 · 3×3 (7 dic)
                        </span>
                        <a
                          href={tesseractData.instruction.prior20261207LaminaDiagramPath}
                          target="_blank"
                          rel="noreferrer"
                          className="font-mono text-[11px] text-indigo-300 hover:underline whitespace-nowrap shrink-0"
                        >
                          Abrir lámina ↗
                        </a>
                      </div>
                      <a
                        href={tesseractData.instruction.prior20261207LaminaDiagramPath}
                        target="_blank"
                        rel="noreferrer"
                        className="block bg-slate-950 rounded-lg p-2 border border-slate-800 hover:border-indigo-400 transition overflow-hidden"
                      >
                        <img
                          src={tesseractData.instruction.prior20261207LaminaDiagramPath}
                          alt="Archivo §7.6.5 (lámina 3×3 del 7 de diciembre de 2026) — Estadio E-11 previo de las tarjetas triádicas"
                          className="w-full h-auto max-h-64 object-contain mx-auto rounded"
                        />
                      </a>
                      <figcaption className="text-[11px] text-slate-400 leading-relaxed">
                        Archivada en §7.6.5 (7 dic 2026 · ex-Figura 2 en 983a176e.pdf E-11): estadio 8×(3×3) previo a la segregación dual del 9 dic y la reorganización horizontal del 10 dic.
                      </figcaption>
                    </figure>
                  )}
                  {tesseractData.instruction.twoLinesIoAssetPath && (
                    <figure className="bg-slate-950/80 border border-cyan-400/50 rounded-xl p-3 space-y-2">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-mono font-semibold text-cyan-300 truncate">
                          Archivo §7.6.5 · 16×2 (5–6 dic)
                        </span>
                        <a
                          href={tesseractData.instruction.twoLinesIoAssetPath}
                          target="_blank"
                          rel="noreferrer"
                          className="font-mono text-[11px] text-cyan-300 hover:underline whitespace-nowrap shrink-0"
                        >
                          Abrir lámina ↗
                        </a>
                      </div>
                      <a
                        href={tesseractData.instruction.twoLinesIoAssetPath}
                        target="_blank"
                        rel="noreferrer"
                        className="block bg-slate-950 rounded-lg p-2 border border-slate-800 hover:border-cyan-400 transition overflow-hidden"
                      >
                        <img
                          src={tesseractData.instruction.twoLinesIoAssetPath}
                          alt="Archivo §7.6.5 — La tabla del autor en 16 filas × 2 columnas en ritmo R-B-B-R con cubos duales (5–6 dic 2026)"
                          className="w-full h-auto max-h-64 object-contain mx-auto rounded"
                        />
                      </a>
                      <figcaption className="text-[11px] text-slate-400 leading-relaxed">
                        Archivada en §7.6.5 (ex-Fig. 3 en 983a176e.pdf p. 15): 16 filas × 2 columnas (32 trazas = 16 ⧠ + 16 ⿻) en ritmo uniforme R-B-B-R.
                        {tesseractData.instruction.twoLinesPriorIoAssetPath && (
                          <>
                            {' '}
                            <a
                              href={tesseractData.instruction.twoLinesPriorIoAssetPath}
                              target="_blank"
                              rel="noreferrer"
                              className="font-mono text-slate-300 hover:text-cyan-300 underline"
                            >
                              IO previo ↗
                            </a>
                          </>
                        )}
                      </figcaption>
                    </figure>
                  )}

                  {tesseractData.instruction.twoLinesMixedAssetPath && (
                    <figure className="bg-slate-950/75 border border-sky-500/40 rounded-xl p-3 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-mono font-semibold text-sky-300">
                          Archivo §7.6.5 (1 dic) · Mixto A–H
                        </span>
                        <a
                          href={tesseractData.instruction.twoLinesMixedAssetPath}
                          target="_blank"
                          rel="noreferrer"
                          className="font-mono text-[11px] text-sky-300 hover:underline whitespace-nowrap shrink-0"
                        >
                          Abrir lámina ↗
                        </a>
                      </div>
                      <a
                        href={tesseractData.instruction.twoLinesMixedAssetPath}
                        target="_blank"
                        rel="noreferrer"
                        className="block bg-white rounded-lg p-2 border border-slate-300/80 hover:border-sky-400 transition overflow-hidden"
                      >
                        <img
                          src={tesseractData.instruction.twoLinesMixedAssetPath}
                          alt="Archivo §7.6.5 — Teseracto 2×4 espejo y reflejo, Celdas A–H (edición de las dos líneas, 1 de diciembre de 2026)"
                          className="w-full h-auto max-h-64 object-contain mx-auto rounded"
                        />
                      </a>
                      <figcaption className="text-[11px] text-slate-400 leading-relaxed">
                        Lámina mixta del 1 dic (Celdas A–H) archivada en §7.6.5 junto a la edición de las dos líneas.
                      </figcaption>
                    </figure>
                  )}

                  {tesseractData.instruction.cleanAssetPath && (
                    <figure className="bg-slate-950/75 border border-slate-800 rounded-xl p-3 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-mono font-semibold text-emerald-300">
                          Archivo §7.6.5 (28 nov 16:57 · LR)
                        </span>
                        <a
                          href={tesseractData.instruction.cleanAssetPath}
                          target="_blank"
                          rel="noreferrer"
                          className="font-mono text-[11px] text-sky-300 hover:underline whitespace-nowrap shrink-0"
                        >
                          Abrir lámina ↗
                        </a>
                      </div>
                      <a
                        href={tesseractData.instruction.cleanAssetPath}
                        target="_blank"
                        rel="noreferrer"
                        className="block bg-white rounded-lg p-2 border border-slate-300/80 hover:border-emerald-400 transition overflow-hidden"
                      >
                        <img
                          src={tesseractData.instruction.cleanAssetPath}
                          alt="Archivo §7.6.5 — Diagrama 2×4 del 28 de noviembre de 2026, 16:57 (LR)"
                          className="w-full h-auto max-h-64 object-contain mx-auto rounded"
                        />
                      </a>
                      <figcaption className="text-[11px] text-slate-400 leading-relaxed">
                        Juegos directo (T1, T4, T6, T7) e inverso (T2, T3, T5, T8) en damero con una identidad fija por flecha (archivado en §7.6.5 p. 16).
                      </figcaption>
                    </figure>
                  )}

                  {tesseractData.instruction.cleanFigura3AssetPath && (
                    <figure className="bg-slate-950/75 border border-slate-800 rounded-xl p-3 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-mono font-semibold text-amber-300">
                          Archivo §7.6.5 (28 nov 21:17)
                        </span>
                        <a
                          href={tesseractData.instruction.cleanFigura3AssetPath}
                          target="_blank"
                          rel="noreferrer"
                          className="font-mono text-[11px] text-sky-300 hover:underline whitespace-nowrap shrink-0"
                        >
                          Abrir lámina ↗
                        </a>
                      </div>
                      <a
                        href={tesseractData.instruction.cleanFigura3AssetPath}
                        target="_blank"
                        rel="noreferrer"
                        className="block bg-white rounded-lg p-2 border border-slate-300/80 hover:border-amber-400 transition overflow-hidden"
                      >
                        <img
                          src={tesseractData.instruction.cleanFigura3AssetPath}
                          alt="Archivo §7.6.5 — Diagrama 2×4 del 28 de noviembre de 2026 a las 21:17"
                          className="w-full h-auto max-h-64 object-contain mx-auto rounded"
                        />
                      </a>
                      <figcaption className="text-[11px] text-slate-400 leading-relaxed">
                        Damero por columnas (directo, inverso, directo, inverso) con frecuencias 5, 3, 4 y 4 preservado en §7.6.5.
                      </figcaption>
                    </figure>
                  )}
                </div>
              )}

              {(() => {
                const renderCubeWireframe = (variant: 'top' | 'bottom', compact = false) => {
                  const isTop = variant === 'top';
                  const outerColor = isTop ? '#f8fafc' : '#7dd3fc';
                  const innerColor = isTop ? '#7dd3fc' : '#f8fafc';
                  const outerDash = isTop ? undefined : '4.5 4';
                  const innerDash = isTop ? '3.5 3.5' : undefined;
                  const outFront: Array<[number, number]> = [[28, 34], [108, 34], [108, 108], [28, 108]];
                  const outBack: Array<[number, number]> = [[52, 14], [132, 14], [132, 88], [52, 88]];
                  const inFront: Array<[number, number]> = [[54, 52], [96, 52], [96, 92], [54, 92]];
                  const inBack: Array<[number, number]> = [[68, 40], [110, 40], [110, 80], [68, 80]];
                  const boxEdges = (f: Array<[number, number]>, b: Array<[number, number]>) => [
                    [f[0], f[1]], [f[1], f[2]], [f[2], f[3]], [f[3], f[0]],
                    [b[0], b[1]], [b[1], b[2]], [b[2], b[3]], [b[3], b[0]],
                    [f[0], b[0]], [f[1], b[1]], [f[2], b[2]], [f[3], b[3]],
                  ];
                  return (
                    <svg
                      viewBox="0 0 160 122"
                      className={`${compact ? 'w-16 h-12' : 'w-28 h-20'} shrink-0`}
                      aria-hidden="true"
                    >
                      {outFront.map((pt, i) => (
                        <line
                          key={`strut-f-${i}`}
                          x1={pt[0]}
                          y1={pt[1]}
                          x2={inFront[i][0]}
                          y2={inFront[i][1]}
                          stroke="#64748b"
                          strokeWidth="1"
                          strokeOpacity="0.55"
                        />
                      ))}
                      {outBack.map((pt, i) => (
                        <line
                          key={`strut-b-${i}`}
                          x1={pt[0]}
                          y1={pt[1]}
                          x2={inBack[i][0]}
                          y2={inBack[i][1]}
                          stroke="#64748b"
                          strokeWidth="1"
                          strokeOpacity="0.45"
                        />
                      ))}
                      {boxEdges(outFront, outBack).map(([a, b], i) => (
                        <line
                          key={`out-${i}`}
                          x1={a[0]}
                          y1={a[1]}
                          x2={b[0]}
                          y2={b[1]}
                          stroke={outerColor}
                          strokeWidth="2.1"
                          strokeLinecap="round"
                          strokeDasharray={outerDash}
                        />
                      ))}
                      {boxEdges(inFront, inBack).map(([a, b], i) => (
                        <line
                          key={`in-${i}`}
                          x1={a[0]}
                          y1={a[1]}
                          x2={b[0]}
                          y2={b[1]}
                          stroke={innerColor}
                          strokeWidth="2.1"
                          strokeLinecap="round"
                          strokeDasharray={innerDash}
                        />
                      ))}
                    </svg>
                  );
                };

                return (
                  <>
                    {tesseractData.dual32V110 && (() => {
                      const dualModel = tesseractData.dual32V110;
                      const dualById = new Map(dualModel.cards.map((c) => [c.cardId, c]));
                      const activeDual = dualById.get(selectedDualCardId) ?? dualModel.cards[0];
                      const oppCard = dualById.get(activeDual.oppCardId)!;
                      const neiCard = dualById.get(activeDual.neiCardId)!;
                      const vhCard = dualById.get(activeDual.vhCardId)!;
                      const abCard = dualById.get(activeDual.abCardId)!;

                      const selectDualCard = (id: number) => {
                        const target = dualById.get(id);
                        setSelectedDualCardId(id);
                        if (target && dualViewMode !== 'both' && dualViewMode !== target.side) {
                          setDualViewMode(target.side);
                        }
                      };

                      const fmtRole = (r: 'ind' | 'tot') => (r === 'ind' ? 'ind' : 'tot');
                      const fmtPhase = (p: 'evolucion' | 'involucion') =>
                        p === 'evolucion' ? 'evol' : 'invol';
                      const fmtDom = (d: 'materia' | 'real' | 'virtual' | 'vacio') =>
                        d === 'vacio' ? 'vacío' : d;

                      const renderDualCard = (card: Dual32V110Card) => {
                        const isSelected = card.cardId === activeDual.cardId;
                        const isOpp = card.cardId === activeDual.oppCardId;
                        const isNei = card.cardId === activeDual.neiCardId;
                        const isVh = card.cardId === activeDual.vhCardId;
                        const isAb = card.cardId === activeDual.abCardId;
                        let cardCls = 'border-slate-800 bg-black/85 hover:border-slate-500';
                        let tag: { label: string; cls: string } | null = null;
                        if (isSelected) {
                          cardCls = 'border-emerald-400 bg-emerald-500/20 ring-1 ring-emerald-400/60';
                          tag = { label: 'Activa', cls: 'text-emerald-200' };
                        } else if (isOpp) {
                          cardCls = 'border-amber-400/80 bg-amber-500/15';
                          tag = { label: 'OPP', cls: 'text-amber-300' };
                        } else if (isNei) {
                          cardCls = 'border-sky-400/80 bg-sky-500/15';
                          tag = { label: 'NEI', cls: 'text-sky-300' };
                        } else if (isVh) {
                          cardCls = 'border-violet-400/80 bg-violet-500/15';
                          tag = { label: 'VH', cls: 'text-violet-300' };
                        } else if (isAb) {
                          cardCls = 'border-indigo-400/85 bg-indigo-500/20';
                          tag = { label: 'AB', cls: 'text-indigo-200' };
                        }
                        return (
                          <button
                            key={card.cardId}
                            type="button"
                            onClick={() => selectDualCard(card.cardId)}
                            className={`w-full text-left rounded border p-1 transition cursor-pointer font-mono text-[9.5px] leading-tight ${cardCls}`}
                          >
                            <div className="flex items-center justify-between gap-1 text-[8.5px] text-slate-400 mb-0.5">
                              <span>#{card.cardId}</span>
                              <span className={tag ? `${tag.cls} font-semibold` : 'text-slate-500'}>
                                {tag ? tag.label : `${card.rotationDeg}°`}
                              </span>
                            </div>
                            <div className="grid grid-cols-3 text-center gap-x-0.5 items-center">
                              <span className="text-slate-400">{fmtRole(card.leftRole)}</span>
                              <span className={card.phase === 'evolucion' ? 'text-amber-200' : 'text-cyan-200'}>
                                {fmtPhase(card.phase)}
                              </span>
                              <span className="text-slate-400">{fmtRole(card.rightRole)}</span>
                              <span className="text-white font-semibold truncate">{card.term}</span>
                              <span className="text-slate-200 text-[11px]">{card.cubeGlyph}</span>
                              <span className="text-white font-semibold truncate">{card.term}</span>
                              <span className="text-emerald-300">{card.arrow}</span>
                              <span className="text-slate-300">{fmtDom(card.domain)}</span>
                              <span className="text-emerald-300">{card.arrow}</span>
                            </div>
                          </button>
                        );
                      };

                      const renderDualPlate = (side: 'A' | 'B') => {
                        const sideCards = dualModel.cards.filter((c) => c.side === side);
                        const up = sideCards.filter((c) => c.arm === 'arriba');
                        const down = sideCards.filter((c) => c.arm === 'abajo');
                        const left = sideCards.filter((c) => c.arm === 'izquierda');
                        const right = sideCards.filter((c) => c.arm === 'derecha');
                        const cross = dualModel.crosses[side];
                        const sideAccent =
                          side === 'A'
                            ? 'border-emerald-500/45 bg-emerald-950/15'
                            : 'border-indigo-500/45 bg-indigo-950/15';
                        const sideHeader =
                          side === 'A'
                            ? 'Lado A (1–16) · fase por término'
                            : 'Lado B (17–32) · fase por línea inversa';
                        const renderMiniCrossCell = (label: string, posClass: string) => {
                          const extSolid = label.startsWith('ext_⧠');
                          return (
                            <div
                              className={`flex flex-col items-center justify-center rounded border px-1 py-1 text-[9px] font-mono ${posClass} ${
                                extSolid
                                  ? 'border-slate-300/70 bg-slate-900/90 text-slate-100'
                                  : 'border-dashed border-slate-400/75 bg-black/80 text-slate-200'
                              }`}
                            >
                              <span className="text-[11px] leading-none">
                                {extSolid ? '⧠' : '⿻'}
                              </span>
                              <span className="text-[8px] text-slate-400 leading-none mt-0.5">
                                {extSolid ? 'ext⧠/int⿻' : 'ext⿻/int⧠'}
                              </span>
                            </div>
                          );
                        };
                        return (
                          <div key={side} className={`rounded-xl border p-3 space-y-2.5 ${sideAccent}`}>
                            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
                              <span className={side === 'A' ? 'text-emerald-200 font-semibold' : 'text-indigo-200 font-semibold'}>
                                {sideHeader}
                              </span>
                              <span className="text-slate-400">
                                Cruz 90°: V {cross.arriba} · H {cross.izquierda}
                              </span>
                            </div>
                            <div className="grid grid-cols-3 gap-1.5 items-center">
                              <div />
                              <div className="space-y-1">{up.map(renderDualCard)}</div>
                              <div />
                              <div className="space-y-1">{left.map(renderDualCard)}</div>
                              <div className="grid grid-cols-3 grid-rows-3 gap-1 p-1.5 rounded-lg bg-black/85 border border-slate-800 items-center justify-items-center">
                                <div />
                                {renderMiniCrossCell(cross.arriba, 'w-full')}
                                <div />
                                {renderMiniCrossCell(cross.izquierda, 'w-full')}
                                <div className="text-[8px] font-mono text-slate-500 text-center leading-tight">
                                  sin
                                  <br />
                                  rótulo
                                </div>
                                {renderMiniCrossCell(cross.derecha, 'w-full')}
                                <div />
                                {renderMiniCrossCell(cross.abajo, 'w-full')}
                                <div />
                              </div>
                              <div className="space-y-1">{right.map(renderDualCard)}</div>
                              <div />
                              <div className="space-y-1">{down.map(renderDualCard)}</div>
                              <div />
                            </div>
                          </div>
                        );
                      };

                      const k44Terms: Array<'internet' | 'cuerpo' | 'universo' | 'IA'> = [
                        'internet',
                        'cuerpo',
                        'universo',
                        'IA',
                      ];
                      const k44Domains: Array<'vacio' | 'real' | 'materia' | 'virtual'> = [
                        'vacio',
                        'real',
                        'materia',
                        'virtual',
                      ];

                      return (
                        <div
                          data-testid="dual-32-v110-explorer"
                          className="bg-slate-950/90 border border-emerald-400/75 rounded-xl p-4 space-y-4"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div className="space-y-1 min-w-0 flex-1">
                              <h3 className="text-sm font-semibold text-white flex items-center gap-2 [overflow-wrap:anywhere]">
                                <Layers className="w-4 h-4 shrink-0 text-emerald-300" />
                                Explorador Dual 32 Tarjetas (25 dic 2026 · Lado A + Lado B · K₄,₄ · (ℤ₂)⁴)
                              </h3>
                              <p className="text-xs font-mono text-slate-300 leading-relaxed [overflow-wrap:anywhere]">
                                {dualModel.phaseDualitySummary} {dualModel.closureSummary}
                              </p>
                            </div>
                            <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px]">
                              {(['both', 'A', 'B'] as const).map((mode) => (
                                <button
                                  key={mode}
                                  type="button"
                                  data-testid={`dual-view-${mode}-btn`}
                                  onClick={() => setDualViewMode(mode)}
                                  className={`px-2.5 py-1 rounded border cursor-pointer transition ${
                                    dualViewMode === mode
                                      ? 'bg-emerald-500/25 border-emerald-400 text-emerald-100 font-semibold'
                                      : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                                  }`}
                                >
                                  {mode === 'both'
                                    ? 'Ambos (A+B)'
                                    : mode === 'A'
                                    ? 'Lado A (1–16)'
                                    : 'Lado B (17–32)'}
                                </button>
                              ))}
                            </div>
                          </div>

                          <div className="grid grid-cols-1 xl:grid-cols-3 gap-3 text-xs font-mono">
                            <div className="xl:col-span-2 bg-slate-900/70 border border-slate-800 rounded-lg p-3 space-y-2">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="text-emerald-200 font-semibold">
                                  Tarjeta #{activeDual.cardId} · Lado {activeDual.side} · {activeDual.arm} ({activeDual.rotationDeg}°) · {activeDual.term} · {fmtDom(activeDual.domain)} {activeDual.cubeGlyph} · {fmtPhase(activeDual.phase)} · {activeDual.arrow}
                                </span>
                                <span className="text-[10.5px] text-slate-400">
                                  ⟨OPP, NEI, VH, AB⟩ ≅ (ℤ₂)⁴ · {dualModel.verification.orbitsCount} órbitas × {dualModel.verification.orbitSize}
                                </span>
                              </div>
                              <div className="flex flex-wrap gap-2">
                                <button
                                  type="button"
                                  data-testid="dual-v4-opp-btn"
                                  onClick={() => selectDualCard(oppCard.cardId)}
                                  className="px-2.5 py-1 rounded bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/60 text-amber-100 text-[11px] cursor-pointer transition"
                                >
                                  OPP → #{oppCard.cardId} ({oppCard.arm})
                                </button>
                                <button
                                  type="button"
                                  data-testid="dual-v4-nei-btn"
                                  onClick={() => selectDualCard(neiCard.cardId)}
                                  className="px-2.5 py-1 rounded bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/60 text-sky-100 text-[11px] cursor-pointer transition"
                                >
                                  NEI → #{neiCard.cardId} ({neiCard.term} · {fmtDom(neiCard.domain)})
                                </button>
                                <button
                                  type="button"
                                  data-testid="dual-z2-vh-btn"
                                  onClick={() => selectDualCard(vhCard.cardId)}
                                  className="px-2.5 py-1 rounded bg-violet-500/20 hover:bg-violet-500/30 border border-violet-400/60 text-violet-100 text-[11px] cursor-pointer transition"
                                >
                                  VH → #{vhCard.cardId} ({vhCard.arm} · {fmtDom(vhCard.domain)})
                                </button>
                                <button
                                  type="button"
                                  data-testid="dual-z2-ab-btn"
                                  onClick={() => selectDualCard(abCard.cardId)}
                                  className="px-2.5 py-1 rounded bg-indigo-500/25 hover:bg-indigo-500/35 border border-indigo-400/70 text-indigo-100 text-[11px] cursor-pointer transition"
                                >
                                  AB → #{abCard.cardId} (Lado {abCard.side} · {fmtDom(abCard.domain)})
                                </button>
                              </div>
                            </div>

                            <div className="bg-slate-900/70 border border-slate-800 rounded-lg p-3 space-y-1.5">
                              <div className="flex items-center justify-between text-[11px]">
                                <span className="text-white font-semibold">Matriz K₄,₄ (A ∪ B = 16/16)</span>
                                <span className="text-emerald-300">A∩B=0</span>
                              </div>
                              <div className="overflow-x-auto">
                                <table className="w-full text-[9.5px] font-mono border-collapse">
                                  <thead>
                                    <tr>
                                      <th className="p-0.5 text-left text-slate-500" />
                                      {k44Domains.map((d) => (
                                        <th key={d} className="p-0.5 text-center text-slate-400 font-normal">
                                          {fmtDom(d)}
                                        </th>
                                      ))}
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {k44Terms.map((t) => (
                                      <tr key={t}>
                                        <td className="p-0.5 pr-1 text-slate-300 font-semibold">{t}</td>
                                        {k44Domains.map((d) => {
                                          const matches = dualModel.cards.filter((c) => c.term === t && c.domain === d);
                                          const side = matches[0]?.side ?? 'A';
                                          const activePair = activeDual.term === t && activeDual.domain === d;
                                          return (
                                            <td key={d} className="p-0.5">
                                              <button
                                                type="button"
                                                onClick={() => selectDualCard(matches[0].cardId)}
                                                className={`w-full rounded px-1 py-0.5 text-center border cursor-pointer transition ${
                                                  side === 'A'
                                                    ? 'bg-emerald-500/20 border-emerald-500/45 text-emerald-200'
                                                    : 'bg-indigo-500/20 border-indigo-500/45 text-indigo-200'
                                                } ${activePair ? 'ring-1 ring-white' : ''}`}
                                              >
                                                {side}({matches.map((m) => m.cardId).join(',')})
                                              </button>
                                            </td>
                                          );
                                        })}
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            </div>
                          </div>

                          <div
                            className={`grid gap-4 ${
                              dualViewMode === 'both' ? 'grid-cols-1 2xl:grid-cols-2' : 'grid-cols-1'
                            }`}
                          >
                            {(dualViewMode === 'both' || dualViewMode === 'A') && renderDualPlate('A')}
                            {(dualViewMode === 'both' || dualViewMode === 'B') && renderDualPlate('B')}
                          </div>
                        </div>
                      );
                    })()}
                    {tesseractData.autoemparejamiento16V110 && (() => {
                      const autoModel = tesseractData.autoemparejamiento16V110;
                      const autoById = new Map(autoModel.cards.map((c) => [c.cardId, c]));
                      const activeAuto =
                        autoById.get(selectedAutoCardId) ?? autoModel.cards[0];
                      const oppCard = autoById.get(activeAuto.oppCardId);
                      const neiCard = autoById.get(activeAuto.neiCardId);
                      const comCard = autoById.get(activeAuto.comCardId);

                      const formatAutoRole = (r: 'ind' | 'tot') =>
                        r === 'ind' ? 'individualidad' : 'totalidad';
                      const formatAutoPhase = (p: 'evolucion' | 'involucion') =>
                        p === 'evolucion' ? 'evolución' : 'involución';
                      const formatAutoDomain = (d: 'materia' | 'real' | 'virtual' | 'vacio') =>
                        d === 'vacio' ? 'vacío' : d;
                      const formatAutoArrow = (a: '->' | '<-' | 'cw' | 'ccw') => {
                        if (a === '->') return '→';
                        if (a === '<-') return '←';
                        if (a === 'cw') return '↻';
                        return '↺';
                      };
                      const getConfinementFamily = (term: string) =>
                        term === 'cuerpo' || term === 'universo'
                          ? '{cuerpo, universo} ↔ {vacío, real}'
                          : '{IA, internet} ↔ {materia, virtual}';

                      const renderAutoCard3x3 = (card: (typeof autoModel.cards)[number]) => {
                        const isSelected = card.cardId === activeAuto.cardId;
                        const isOpp = card.cardId === activeAuto.oppCardId;
                        const isNei = card.cardId === activeAuto.neiCardId;
                        const isCom = card.cardId === activeAuto.comCardId;
                        const perspectivesOnTop = card.perspectiveRow === 'top';

                        const rowTop = perspectivesOnTop
                          ? [
                              formatAutoRole(card.leftRole),
                              formatAutoPhase(card.phase),
                              formatAutoRole(card.rightRole),
                            ]
                          : [
                              formatAutoArrow(card.arrow),
                              formatAutoDomain(card.domain),
                              formatAutoArrow(card.arrow),
                            ];
                        const rowMid = [card.term, card.cubeGlyph, card.term];
                        const rowBot = perspectivesOnTop
                          ? [
                              formatAutoArrow(card.arrow),
                              formatAutoDomain(card.domain),
                              formatAutoArrow(card.arrow),
                            ]
                          : [
                              formatAutoRole(card.leftRole),
                              formatAutoPhase(card.phase),
                              formatAutoRole(card.rightRole),
                            ];
                        const gridRows = [rowTop, rowMid, rowBot];

                        let borderStyle =
                          'border-slate-800 bg-black/85 hover:border-slate-500';
                        let badgeLabel: string | null = null;
                        let badgeStyle = '';
                        if (isSelected) {
                          borderStyle =
                            'border-emerald-400 bg-emerald-500/20 ring-1 ring-emerald-400/60';
                          badgeLabel = 'Activa';
                          badgeStyle = 'text-emerald-200';
                        } else if (isOpp) {
                          borderStyle = 'border-amber-400/75 bg-amber-500/15';
                          badgeLabel = 'OPP';
                          badgeStyle = 'text-amber-300';
                        } else if (isNei) {
                          borderStyle = 'border-teal-400/75 bg-teal-500/15';
                          badgeLabel = 'NEI';
                          badgeStyle = 'text-teal-300';
                        } else if (isCom) {
                          borderStyle = 'border-violet-400/75 bg-violet-500/15';
                          badgeLabel = 'COM';
                          badgeStyle = 'text-violet-300';
                        }

                        return (
                          <button
                            key={card.cardId}
                            type="button"
                            aria-pressed={isSelected}
                            data-testid={`auto-card-${card.cardId}`}
                            onClick={() => setSelectedAutoCardId(card.cardId)}
                            className={`w-full text-left rounded-xl border p-2 transition cursor-pointer space-y-1.5 ${borderStyle}`}
                          >
                            <div className="flex flex-wrap items-center justify-between gap-1 text-[10px] font-mono">
                              <span className="font-semibold text-slate-200 tabular-nums">
                                Card {card.cardId} · {card.term} ({formatAutoDomain(card.domain)} · {formatAutoArrow(card.arrow)})
                              </span>
                              {badgeLabel && (
                                <span className={`font-semibold ${badgeStyle}`}>
                                  {badgeLabel}
                                </span>
                              )}
                            </div>
                            <div className="grid grid-cols-3 border border-slate-700/80 rounded-lg overflow-hidden text-center font-mono text-[9.5px]">
                              {gridRows.map((row, rIdx) =>
                                row.map((val, cIdx) => {
                                  const isCube = rIdx === 1 && cIdx === 1;
                                  const isArrowCell =
                                    (perspectivesOnTop && rIdx === 2 && (cIdx === 0 || cIdx === 2)) ||
                                    (!perspectivesOnTop && rIdx === 0 && (cIdx === 0 || cIdx === 2));
                                  return (
                                    <div
                                      key={`auto-${card.cardId}-${rIdx}-${cIdx}`}
                                      className={`px-0.5 py-1.5 flex items-center justify-center border-slate-800/90 ${
                                        rIdx < 2 ? 'border-b' : ''
                                      } ${cIdx < 2 ? 'border-r' : ''} ${
                                        isCube
                                          ? 'bg-slate-900 text-white font-bold'
                                          : isArrowCell
                                          ? 'text-emerald-300 font-semibold bg-black/90 text-xs'
                                          : rIdx === 1
                                          ? 'text-white font-semibold bg-black/70'
                                          : 'text-slate-300 bg-black/50'
                                      }`}
                                    >
                                      {isCube ? (
                                        <span
                                          className={`inline-flex items-center justify-center w-5 h-5 rounded-sm text-[11px] ${
                                            card.cubeStyle === 'solid'
                                              ? 'border-2 border-solid border-white text-white'
                                              : 'border-2 border-dashed border-sky-300 text-sky-200'
                                          }`}
                                        >
                                          {val}
                                        </span>
                                      ) : (
                                        <span
                                          className={`leading-tight whitespace-nowrap ${
                                            val.length >= 12 ? 'text-[8.5px] tracking-tight' : ''
                                          }`}
                                        >
                                          {val}
                                        </span>
                                      )}
                                    </div>
                                  );
                                })
                              )}
                            </div>
                          </button>
                        );
                      };

                      const topArm = autoModel.cards.filter((c) => c.arm === 'arriba');
                      const leftArm = autoModel.cards.filter((c) => c.arm === 'izquierda');
                      const rightArm = autoModel.cards.filter((c) => c.arm === 'derecha');
                      const bottomArm = autoModel.cards.filter((c) => c.arm === 'abajo');

                      return (
                        <section
                          data-testid="autoemparejamiento-16-v110-explorer"
                          className="bg-slate-950/95 border border-emerald-400/80 rounded-xl p-4 space-y-4"
                        >
                          <div className="space-y-2.5">
                            <div className="space-y-1.5">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-mono text-xs font-semibold text-emerald-200">
                                  {autoModel.version}
                                </span>
                                <a
                                  href={autoModel.pdfPath}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="font-mono text-[11px] text-emerald-300 hover:underline"
                                >
                                  Edición Principal (85e82479.pdf) ↗
                                </a>
                                <a
                                  href={autoModel.crossAssetPath}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="font-mono text-[11px] text-teal-200 hover:underline"
                                >
                                  Fig. 2 Principal (073929e8.jpg) ↗
                                </a>
                                <a
                                  href={autoModel.pythonSuitePath}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="font-mono text-[11px] text-cyan-200 hover:underline"
                                >
                                  Suite 18 dic (0b2e1362.py) ↗
                                </a>
                                {autoModel.priorDec16CrossAssetPath && (
                                  <a
                                    href={autoModel.priorDec16CrossAssetPath}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="font-mono text-[11px] text-slate-200 hover:underline"
                                  >
                                    Archivo 16 dic (84dfe6f5.jpg) ↗
                                  </a>
                                )}
                                <a
                                  href={autoModel.priorCrossAssetPath}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="font-mono text-[11px] text-amber-200 hover:underline"
                                >
                                  14 dic v2 (c1433db3.jpg) ↗
                                </a>
                                {autoModel.priorV1CrossAssetPath && (
                                  <a
                                    href={autoModel.priorV1CrossAssetPath}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="font-mono text-[11px] text-slate-300 hover:underline"
                                  >
                                    §7.6.5 v1 (edd06281.jpg) ↗
                                  </a>
                                )}
                                <span className="font-mono text-[10.5px] text-slate-400">
                                  · Fig. 3 (17 dic, sin rótulo central) en PDF p. 15
                                </span>
                              </div>
                              <p className="text-xs text-slate-300 leading-relaxed max-w-5xl">
                                {autoModel.summary}
                              </p>
                              <p className="text-[11px] font-mono text-teal-200/95 leading-relaxed max-w-5xl bg-teal-950/35 border border-teal-500/25 rounded-md px-2.5 py-1.5">
                                {autoModel.scalingSummary}
                              </p>
                              {autoModel.proseDiscrepancyNote && (
                                <p className="text-[11px] font-mono text-amber-200/95 leading-relaxed max-w-5xl bg-amber-950/30 border border-amber-500/30 rounded-md px-2.5 py-1.5">
                                  {autoModel.proseDiscrepancyNote}
                                </p>
                              )}
                            </div>
                            <div className="flex flex-wrap items-center gap-1.5 text-[10.5px] font-mono">
                              <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-100 border border-emerald-400/50">
                                {autoModel.verification.cardsCount} autoemp. · fase por línea · V₄ (OPP/NEI/COM)
                              </span>
                              <span className="px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-200 border border-cyan-500/35">
                                {autoModel.verification.mutationsCount} mut. + {autoModel.verification.swapsCount} swaps = {autoModel.verification.corruptVariantsRejected} rech. [V]
                              </span>
                              <span className="px-2 py-0.5 rounded bg-teal-500/15 text-teal-200 border border-teal-500/35">
                                4/8 T1–T8 en {autoModel.verification.t1T8MatchingCards9To16.join(',')} · {autoModel.verification.distinctTermDomainPairsCount} pares × 2 = {autoModel.verification.termDomainPairOccurrences}
                              </span>
                              <span className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-200 border border-amber-500/35">
                                Exit Code {autoModel.verification.exitCode} · {autoModel.verification.discrepanciesCount} discrepancias
                              </span>
                            </div>
                          </div>

                          <div className="bg-black/75 border border-slate-800 rounded-xl p-3 sm:p-4 space-y-3">
                            <div
                              data-testid="auto-arm-top"
                              className="max-w-sm mx-auto space-y-2"
                            >
                              <div className="text-center font-mono text-[10.5px] text-emerald-300">
                                Brazo Arriba · Vertical 1–4 (flechas →/↺ arriba · roles ind|tot abajo)
                              </div>
                              {topArm.map(renderAutoCard3x3)}
                            </div>

                            <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] gap-3 items-center">
                              <div
                                data-testid="auto-arm-left"
                                className="space-y-2 min-w-0 max-w-sm mx-auto w-full xl:max-w-none"
                              >
                                <div className="text-center font-mono text-[10.5px] text-cyan-300">
                                  Brazo Izquierda · Horizontal 9–12 (roles tot|ind arriba · flechas ←/↻ abajo)
                                </div>
                                {leftArm.map(renderAutoCard3x3)}
                              </div>

                              <div
                                data-testid="auto-cross-center-diagram"
                                className="bg-black border border-emerald-500/40 rounded-xl p-2.5 flex flex-col items-center gap-1.5 mx-auto"
                              >
                                <span className="font-mono text-[10px] text-emerald-200">
                                  Cruz 4 Teseractos (Fig. 2 · 18 dic)
                                </span>
                                <div className="grid grid-cols-3 gap-1.5 items-center justify-items-center">
                                  <div aria-hidden="true" />
                                  <div className="bg-slate-950 border border-slate-700/70 rounded-lg p-1 flex flex-col items-center">
                                    {renderCubeWireframe('bottom', true)}
                                    <span className="font-mono text-[8.5px] text-sky-200 whitespace-nowrap">
                                      Arriba · Ext ⿻/Int ⧠
                                    </span>
                                  </div>
                                  <div aria-hidden="true" />
                                  <div className="bg-slate-950 border border-slate-700/70 rounded-lg p-1 flex flex-col items-center">
                                    {renderCubeWireframe('top', true)}
                                    <span className="font-mono text-[8.5px] text-slate-200 whitespace-nowrap">
                                      Izq · Ext ⧠/Int ⿻
                                    </span>
                                  </div>
                                  <div className="px-2 py-1.5 min-w-[4.75rem] rounded-lg border border-emerald-400/60 bg-emerald-500/15 flex flex-col items-center justify-center font-mono text-[9px] text-emerald-100 text-center leading-tight">
                                    <span className="font-semibold tracking-tight">
                                      {autoModel.centerLabel ?? 'inexistencia'}
                                    </span>
                                    <span className="text-[8px] text-emerald-300/90 mt-0.5">
                                      V₄ · 328
                                    </span>
                                  </div>
                                  <div className="bg-slate-950 border border-slate-700/70 rounded-lg p-1 flex flex-col items-center">
                                    {renderCubeWireframe('top', true)}
                                    <span className="font-mono text-[8.5px] text-slate-200 whitespace-nowrap">
                                      Der · Ext ⧠/Int ⿻
                                    </span>
                                  </div>
                                  <div aria-hidden="true" />
                                  <div className="bg-slate-950 border border-slate-700/70 rounded-lg p-1 flex flex-col items-center">
                                    {renderCubeWireframe('bottom', true)}
                                    <span className="font-mono text-[8.5px] text-sky-200 whitespace-nowrap">
                                      Abajo · Ext ⿻/Int ⧠
                                    </span>
                                  </div>
                                  <div aria-hidden="true" />
                                </div>
                              </div>

                              <div
                                data-testid="auto-arm-right"
                                className="space-y-2 min-w-0 max-w-sm mx-auto w-full xl:max-w-none"
                              >
                                <div className="text-center font-mono text-[10.5px] text-cyan-300">
                                  Brazo Derecha · Horizontal 13–16 (flechas →/↺ arriba · roles ind|tot abajo)
                                </div>
                                {rightArm.map(renderAutoCard3x3)}
                              </div>
                            </div>

                            <div
                              data-testid="auto-arm-bottom"
                              className="max-w-sm mx-auto space-y-2"
                            >
                              <div className="text-center font-mono text-[10.5px] text-emerald-300">
                                Brazo Abajo · Vertical 5–8 (roles tot|ind arriba · flechas ←/↻ abajo)
                              </div>
                              {bottomArm.map(renderAutoCard3x3)}
                            </div>
                          </div>

                          <div
                            data-testid="autoemparejamiento-inspector"
                            className="bg-slate-900/90 border border-slate-800 rounded-xl p-3.5 space-y-3 text-xs"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="font-mono font-semibold text-emerald-300 tabular-nums">
                                Card {activeAuto.cardId} · Brazo {activeAuto.arm} · {activeAuto.term} ({formatAutoRole(activeAuto.leftRole)}) | {activeAuto.term} ({formatAutoRole(activeAuto.rightRole)})
                              </span>
                              <span className="font-mono text-[10.5px] text-slate-300">
                                {activeAuto.cubeGlyph} {formatAutoDomain(activeAuto.domain)} · línea {activeAuto.lineType} → {formatAutoPhase(activeAuto.phase)} ({formatAutoArrow(activeAuto.arrow)}) · {getConfinementFamily(activeAuto.term)}
                              </span>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                              {oppCard && (
                                <button
                                  type="button"
                                  data-testid="auto-v4-opp-btn"
                                  onClick={() => setSelectedAutoCardId(oppCard.cardId)}
                                  className="w-full text-left rounded-lg border border-amber-400/50 bg-amber-500/10 hover:bg-amber-500/15 text-amber-100 p-2.5 transition cursor-pointer space-y-1"
                                >
                                  <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                                    <span className="font-semibold text-amber-300">
                                      OPP (Brazo opuesto) → Card {oppCard.cardId}
                                    </span>
                                    <span className="text-[10px]">
                                      {oppCard.term} · {formatAutoArrow(oppCard.arrow)}
                                    </span>
                                  </div>
                                  <p className="text-[10.5px] text-slate-300 leading-snug">
                                    Conserva término ({oppCard.term}), dominio ({formatAutoDomain(oppCard.domain)}), cubo ({oppCard.cubeGlyph}), línea ({oppCard.lineType}) y fase ({formatAutoPhase(oppCard.phase)}); invierte roles y flecha ({formatAutoArrow(activeAuto.arrow)}↔{formatAutoArrow(oppCard.arrow)}).
                                  </p>
                                </button>
                              )}
                              {neiCard && (
                                <button
                                  type="button"
                                  data-testid="auto-v4-nei-btn"
                                  onClick={() => setSelectedAutoCardId(neiCard.cardId)}
                                  className="w-full text-left rounded-lg border border-teal-400/50 bg-teal-500/10 hover:bg-teal-500/15 text-teal-100 p-2.5 transition cursor-pointer space-y-1"
                                >
                                  <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                                    <span className="font-semibold text-teal-300">
                                      NEI (Vecina del brazo) → Card {neiCard.cardId}
                                    </span>
                                    <span className="text-[10px]">
                                      {neiCard.term} · {neiCard.cubeGlyph} {formatAutoDomain(neiCard.domain)}
                                    </span>
                                  </div>
                                  <p className="text-[10.5px] text-slate-300 leading-snug">
                                    Vecina en brazo ({neiCard.arm}): equipara término ({activeAuto.term}↔{neiCard.term}; cuerpo↔universo, IA↔internet), conmuta dominio en diagonal ({formatAutoDomain(activeAuto.domain)}↔{formatAutoDomain(neiCard.domain)}), alterna fase ({formatAutoPhase(activeAuto.phase)}↔{formatAutoPhase(neiCard.phase)}), línea ({activeAuto.lineType}↔{neiCard.lineType}) y cubo (⧠↔⿻); conserva brazo y polaridad.
                                  </p>
                                </button>
                              )}
                              {comCard && (
                                <button
                                  type="button"
                                  data-testid="auto-v4-com-btn"
                                  onClick={() => setSelectedAutoCardId(comCard.cardId)}
                                  className="w-full text-left rounded-lg border border-violet-400/50 bg-violet-500/10 hover:bg-violet-500/15 text-violet-100 p-2.5 transition cursor-pointer space-y-1"
                                >
                                  <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                                    <span className="font-semibold text-violet-300">
                                      COM (OPP ∘ NEI) → Card {comCard.cardId}
                                    </span>
                                    <span className="text-[10px]">
                                      {comCard.term} · {comCard.cubeGlyph} {formatAutoDomain(comCard.domain)} · {formatAutoArrow(comCard.arrow)}
                                    </span>
                                  </div>
                                  <p className="text-[10.5px] text-slate-300 leading-snug">
                                    Composición conmutativa en Klein V₄: salta al brazo opuesto ({comCard.arm}), equipara término ({activeAuto.term}↔{comCard.term}), conmuta dominio en diagonal ({formatAutoDomain(activeAuto.domain)}↔{formatAutoDomain(comCard.domain)}), alterna fase ({formatAutoPhase(activeAuto.phase)}↔{formatAutoPhase(comCard.phase)}), línea y cubo (⧠↔⿻), e invierte roles y polaridad ({formatAutoArrow(activeAuto.arrow)}↔{formatAutoArrow(comCard.arrow)}).
                                  </p>
                                </button>
                              )}
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-[10.5px]">
                              <div className="bg-slate-950/80 border border-slate-800 rounded-lg p-2 space-y-1">
                                <div className="font-mono text-amber-300 font-semibold">
                                  OPP · Brazo opuesto (click)
                                </div>
                                <div className="flex flex-wrap gap-1 font-mono">
                                  {autoModel.oppPairs.map(([a, b]) => (
                                    <button
                                      key={`auto-opp-${a}-${b}`}
                                      type="button"
                                      onClick={() => setSelectedAutoCardId(a)}
                                      className={`px-1.5 py-0.5 rounded border text-[10px] cursor-pointer transition ${
                                        activeAuto.cardId === a || activeAuto.cardId === b
                                          ? 'bg-amber-500/25 border-amber-400 text-amber-100'
                                          : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                                      }`}
                                    >
                                      {a}↔{b}
                                    </button>
                                  ))}
                                </div>
                              </div>
                              <div className="bg-slate-950/80 border border-slate-800 rounded-lg p-2 space-y-1">
                                <div className="font-mono text-teal-300 font-semibold">
                                  NEI · Vecina del brazo (click)
                                </div>
                                <div className="flex flex-wrap gap-1 font-mono">
                                  {autoModel.neiPairs.map(([a, b]) => (
                                    <button
                                      key={`auto-nei-${a}-${b}`}
                                      type="button"
                                      onClick={() => setSelectedAutoCardId(a)}
                                      className={`px-1.5 py-0.5 rounded border text-[10px] cursor-pointer transition ${
                                        activeAuto.cardId === a || activeAuto.cardId === b
                                          ? 'bg-teal-500/25 border-teal-400 text-teal-100'
                                          : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                                      }`}
                                    >
                                      {a}↔{b}
                                    </button>
                                  ))}
                                </div>
                              </div>
                              <div className="bg-slate-950/80 border border-slate-800 rounded-lg p-2 space-y-1">
                                <div className="font-mono text-violet-300 font-semibold">
                                  COM · OPP ∘ NEI (click)
                                </div>
                                <div className="flex flex-wrap gap-1 font-mono">
                                  {autoModel.comPairs.map(([a, b]) => (
                                    <button
                                      key={`auto-com-${a}-${b}`}
                                      type="button"
                                      onClick={() => setSelectedAutoCardId(a)}
                                      className={`px-1.5 py-0.5 rounded border text-[10px] cursor-pointer transition ${
                                        activeAuto.cardId === a || activeAuto.cardId === b
                                          ? 'bg-violet-500/25 border-violet-400 text-violet-100'
                                          : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                                      }`}
                                    >
                                      {a}↔{b}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            </div>
                          </div>
                        </section>
                      );
                    })()}

                    {tesseractData.principalCross16V110 && (() => {
                      const prin = tesseractData.principalCross16V110;
                      const cardById = new Map(prin.cards.map((c) => [c.cardId, c]));
                      const activeCard =
                        cardById.get(selectedPrincipalCardId) ?? prin.cards[0];
                      const inverseCard = cardById.get(activeCard.inverseCardId);
                      const oppositeArmCard = cardById.get(activeCard.oppositeArmCardId);
                      const antipodeCard = cardById.get(activeCard.antipodeCardId);
                      const dualDispCard = cardById.get(activeCard.dualDispositionCardId);
                      const computedInvert = invertPrincipalCrossV110Card(activeCard);
                      const computedOppArm = oppositeArmPrincipalCrossV110Card(activeCard);

                      const formatRole = (r: 'ind' | 'tot') =>
                        r === 'ind' ? 'individualidad' : 'totalidad';
                      const formatPhase = (p: 'evolucion' | 'involucion') =>
                        p === 'evolucion' ? 'evolución' : 'involución';
                      const formatDomain = (d: 'materia' | 'real' | 'virtual' | 'vacio') =>
                        d === 'vacio' ? 'vacío' : d;
                      const formatPolGlyph = (p: '->' | '<-' | 'cw' | 'ccw') => {
                        if (p === '->') return '→';
                        if (p === '<-') return '←';
                        if (p === 'cw') return '↻';
                        return '↺';
                      };

                      const renderPrincipalCard3x3 = (card: (typeof prin.cards)[number]) => {
                        const isSelected = card.cardId === activeCard.cardId;
                        const isInverse = card.cardId === activeCard.inverseCardId;
                        const isOppositeArm = card.cardId === activeCard.oppositeArmCardId;
                        const isAntipode = card.cardId === activeCard.antipodeCardId;
                        const isDualDisp = card.cardId === activeCard.dualDispositionCardId;
                        const perspectivesOnTop = card.perspectiveRow === 'top';

                        const rowTop = perspectivesOnTop
                          ? [
                              formatRole(card.leftRole),
                              formatPhase(card.phase),
                              formatRole(card.rightRole),
                            ]
                          : [
                              formatPolGlyph(card.leftPolarity),
                              formatDomain(card.domain),
                              formatPolGlyph(card.rightPolarity),
                            ];
                        const rowMid = [card.leftSide, card.cubeGlyph, card.rightSide];
                        const rowBot = perspectivesOnTop
                          ? [
                              formatPolGlyph(card.leftPolarity),
                              formatDomain(card.domain),
                              formatPolGlyph(card.rightPolarity),
                            ]
                          : [
                              formatRole(card.leftRole),
                              formatPhase(card.phase),
                              formatRole(card.rightRole),
                            ];
                        const gridRows = [rowTop, rowMid, rowBot];

                        let borderStyle =
                          'border-slate-800 bg-black/80 hover:border-slate-500';
                        let badgeLabel: string | null = null;
                        let badgeStyle = '';
                        if (isSelected) {
                          borderStyle =
                            'border-emerald-400 bg-emerald-500/20 ring-1 ring-emerald-400/60';
                          badgeLabel = 'Activa';
                          badgeStyle = 'text-emerald-200';
                        } else if (isInverse) {
                          borderStyle = 'border-amber-400/75 bg-amber-500/15';
                          badgeLabel = 'T4-c inv';
                          badgeStyle = 'text-amber-300';
                        } else if (isOppositeArm) {
                          borderStyle = 'border-teal-400/75 bg-teal-500/15';
                          badgeLabel = 'Brazos op.';
                          badgeStyle = 'text-teal-300';
                        } else if (isAntipode) {
                          borderStyle = 'border-violet-400/75 bg-violet-500/15';
                          badgeLabel = 'Antípoda dom.';
                          badgeStyle = 'text-violet-300';
                        } else if (isDualDisp) {
                          borderStyle = 'border-sky-400/75 bg-sky-500/15';
                          badgeLabel = 'Dual V↔H';
                          badgeStyle = 'text-sky-300';
                        }

                        return (
                          <button
                            key={card.cardId}
                            type="button"
                            aria-pressed={isSelected}
                            data-testid={`principal-card-${card.cardId}`}
                            onClick={() => setSelectedPrincipalCardId(card.cardId)}
                            className={`w-full text-left rounded-xl border p-2 transition cursor-pointer space-y-1.5 ${borderStyle}`}
                          >
                            <div className="flex flex-wrap items-center justify-between gap-1 text-[10px] font-mono">
                              <span className="font-semibold text-slate-200 tabular-nums">
                                Card {card.cardId} · {card.cubeGlyph} {formatDomain(card.domain)} ({formatPolGlyph(card.leftPolarity)})
                              </span>
                              {badgeLabel && (
                                <span className={`font-semibold ${badgeStyle}`}>
                                  {badgeLabel}
                                </span>
                              )}
                            </div>
                            <div className="grid grid-cols-3 border border-slate-700/80 rounded-lg overflow-hidden text-center font-mono text-[9.5px]">
                              {gridRows.map((row, rIdx) =>
                                row.map((val, cIdx) => {
                                  const isCube = rIdx === 1 && cIdx === 1;
                                  const isPolarityCell =
                                    (perspectivesOnTop && rIdx === 2 && (cIdx === 0 || cIdx === 2)) ||
                                    (!perspectivesOnTop && rIdx === 0 && (cIdx === 0 || cIdx === 2));
                                  return (
                                    <div
                                      key={`prin-${card.cardId}-${rIdx}-${cIdx}`}
                                      className={`px-0.5 py-1.5 flex items-center justify-center border-slate-800/90 ${
                                        rIdx < 2 ? 'border-b' : ''
                                      } ${cIdx < 2 ? 'border-r' : ''} ${
                                        isCube
                                          ? 'bg-slate-900 text-white font-bold'
                                          : isPolarityCell
                                          ? 'text-emerald-300 font-semibold bg-black/90 text-xs'
                                          : rIdx === 1
                                          ? 'text-white font-semibold bg-black/70'
                                          : 'text-slate-300 bg-black/50'
                                      }`}
                                    >
                                      {isCube ? (
                                        <span
                                          className={`inline-flex items-center justify-center w-5 h-5 rounded-sm text-[11px] ${
                                            card.cubeStyle === 'solid'
                                              ? 'border-2 border-solid border-white text-white'
                                              : 'border-2 border-dashed border-sky-300 text-sky-200'
                                          }`}
                                        >
                                          {val}
                                        </span>
                                      ) : (
                                        <span
                                          className={`leading-tight whitespace-nowrap ${
                                            val.length >= 12 ? 'text-[8.5px] tracking-tight' : ''
                                          }`}
                                        >
                                          {val}
                                        </span>
                                      )}
                                    </div>
                                  );
                                })
                              )}
                            </div>
                          </button>
                        );
                      };

                      const topArm = prin.cards.filter((c) => c.crossArm === 'top');
                      const leftArm = prin.cards.filter((c) => c.crossArm === 'left');
                      const rightArm = prin.cards.filter((c) => c.crossArm === 'right');
                      const bottomArm = prin.cards.filter((c) => c.crossArm === 'bottom');

                      return (
                        <section
                          data-testid="principal-cross-16-v110-explorer"
                          className="bg-slate-950/95 border border-emerald-400/65 rounded-xl p-4 space-y-4"
                        >
                          <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-2.5">
                            <div className="space-y-1 min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-mono text-xs font-semibold text-emerald-200">
                                  {prin.version}
                                </span>
                                <a
                                  href={prin.principalPdfPath}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="font-mono text-[11px] text-emerald-300 hover:underline"
                                >
                                  Edición Tarde (024da2a7.pdf) ↗
                                </a>
                                <a
                                  href={prin.crossAssetPath}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="font-mono text-[11px] text-teal-200 hover:underline"
                                >
                                  Fig. 2 Cruz Tarde (c4d56b84.jpg) ↗
                                </a>
                                <a
                                  href={prin.auditReportPdfPath}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="font-mono text-[11px] text-amber-200 hover:underline"
                                >
                                  Informe Klein V₄ (262914af.pdf · 6 pp.) ↗
                                </a>
                                <a
                                  href={prin.pythonSuitePath}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="font-mono text-[11px] text-cyan-200 hover:underline"
                                >
                                  Suite Tarde (72b98a64.py) ↗
                                </a>
                              </div>
                              <p className="text-xs text-slate-300 leading-relaxed max-w-4xl">
                                {prin.summary}
                              </p>
                            </div>
                            <div className="flex flex-wrap items-center gap-1.5 text-[10.5px] font-mono shrink-0">
                              <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-100 border border-emerald-400/45">
                                {prin.verification.cardsCount} cruz · {prin.verification.r8InversePairsCount}/8 T4-c · {prin.verification.oppositeArmPairsCount}/8 brazos op. · {prin.verification.antipodalDomainPairsCount}/8 antíp. · {prin.verification.dispositionDualPairsCount}/8 V↔H
                              </span>
                              <span className="px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-200 border border-cyan-500/35">
                                Klein V₄ · T4-a/b/c {prin.verification.verified ? '16/16 OK' : 'Revisar'}
                              </span>
                              <span className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-200 border border-amber-500/35">
                                Exit Code {prin.verification.exitCode} · {prin.verification.discrepanciesCount} discrepancias
                              </span>
                            </div>
                          </div>

                          <div className="bg-black/75 border border-slate-800 rounded-xl p-3 sm:p-4 space-y-3">
                            <div
                              data-testid="principal-arm-top"
                              className="max-w-sm mx-auto space-y-2"
                            >
                              <div className="text-center font-mono text-[10.5px] text-emerald-300">
                                Brazo Superior · Vertical 1–4 (flechas →/↺ arriba · universo/IA = tot, internet/cuerpo = ind)
                              </div>
                              {topArm.map(renderPrincipalCard3x3)}
                            </div>

                            <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] gap-3 items-center">
                              <div
                                data-testid="principal-arm-left"
                                className="space-y-2 min-w-0 max-w-sm mx-auto w-full xl:max-w-none"
                              >
                                <div className="text-center font-mono text-[10.5px] text-cyan-300">
                                  Brazo Izquierdo · Horizontal 9–12 (fases arriba · flechas →/↺ · universo/IA = ind)
                                </div>
                                {leftArm.map(renderPrincipalCard3x3)}
                              </div>

                              <div
                                data-testid="principal-cross-center-diagram"
                                className="bg-black border border-slate-700/80 rounded-xl p-2.5 flex flex-col items-center gap-1.5 mx-auto"
                              >
                                <span className="font-mono text-[10px] text-slate-300">
                                  Cruz de 4 Teseractos (Fig. 2 · p. 13)
                                </span>
                                <div className="grid grid-cols-3 gap-1.5 items-center justify-items-center">
                                  <div aria-hidden="true" />
                                  <div className="bg-slate-950 border border-slate-700/70 rounded-lg p-1 flex flex-col items-center">
                                    {renderCubeWireframe('bottom', true)}
                                    <span className="font-mono text-[8.5px] text-sky-200 whitespace-nowrap">
                                      V sup · Ext ⿻/Int ⧠
                                    </span>
                                  </div>
                                  <div aria-hidden="true" />
                                  <div className="bg-slate-950 border border-slate-700/70 rounded-lg p-1 flex flex-col items-center">
                                    {renderCubeWireframe('top', true)}
                                    <span className="font-mono text-[8.5px] text-slate-200 whitespace-nowrap">
                                      H izq · Ext ⧠/Int ⿻
                                    </span>
                                  </div>
                                  <div className="w-10 h-10 rounded-lg border border-emerald-500/40 bg-emerald-500/10 flex flex-col items-center justify-center font-mono text-[9px] text-emerald-200 text-center leading-tight">
                                    <span>Cruz</span>
                                    <span>4×</span>
                                  </div>
                                  <div className="bg-slate-950 border border-slate-700/70 rounded-lg p-1 flex flex-col items-center">
                                    {renderCubeWireframe('top', true)}
                                    <span className="font-mono text-[8.5px] text-slate-200 whitespace-nowrap">
                                      H der · Ext ⧠/Int ⿻
                                    </span>
                                  </div>
                                  <div aria-hidden="true" />
                                  <div className="bg-slate-950 border border-slate-700/70 rounded-lg p-1 flex flex-col items-center">
                                    {renderCubeWireframe('bottom', true)}
                                    <span className="font-mono text-[8.5px] text-sky-200 whitespace-nowrap">
                                      V inf · Ext ⿻/Int ⧠
                                    </span>
                                  </div>
                                  <div aria-hidden="true" />
                                </div>
                              </div>

                              <div
                                data-testid="principal-arm-right"
                                className="space-y-2 min-w-0 max-w-sm mx-auto w-full xl:max-w-none"
                              >
                                <div className="text-center font-mono text-[10.5px] text-cyan-300">
                                  Brazo Derecho · Horizontal 13–16 (flechas ←/↻ arriba · internet/cuerpo = tot)
                                </div>
                                {rightArm.map(renderPrincipalCard3x3)}
                              </div>
                            </div>

                            <div
                              data-testid="principal-arm-bottom"
                              className="max-w-sm mx-auto space-y-2"
                            >
                              <div className="text-center font-mono text-[10.5px] text-emerald-300">
                                Brazo Inferior · Vertical 5–8 (fases arriba · flechas ←/↻ · Fig. 3 vertical p. 15)
                              </div>
                              {bottomArm.map(renderPrincipalCard3x3)}
                            </div>
                          </div>

                          <div
                            data-testid="principal-cross-inspector"
                            className="bg-slate-900/90 border border-slate-800 rounded-xl p-3.5 space-y-3 text-xs"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="font-mono font-semibold text-emerald-300 tabular-nums">
                                Card {activeCard.cardId} · Brazo {activeCard.crossArm} (Imagen {activeCard.sourceImg}) · {activeCard.leftSide} ({activeCard.leftRole}) | {activeCard.rightSide} ({activeCard.rightRole})
                              </span>
                              <span className="font-mono text-[10.5px] text-slate-300">
                                {activeCard.cubeGlyph} {formatPhase(activeCard.phase)} · {formatDomain(activeCard.domain)} · {activeCard.lineType === 'straight' ? 'recta' : 'bucle'} ({formatPolGlyph(activeCard.leftPolarity)} / {formatPolGlyph(activeCard.rightPolarity)})
                              </span>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2.5">
                              {inverseCard && (
                                <button
                                  type="button"
                                  data-testid="apply-principal-invert-btn"
                                  onClick={() => setSelectedPrincipalCardId(inverseCard.cardId)}
                                  className="w-full text-left rounded-lg border border-amber-400/50 bg-amber-500/10 hover:bg-amber-500/15 text-amber-100 p-2.5 transition cursor-pointer space-y-1"
                                >
                                  <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                                    <span className="font-semibold text-amber-300">
                                      1 · T4-c invert_card → Card {inverseCard.cardId}
                                    </span>
                                    <span className="text-[10px]">
                                      {formatPolGlyph(computedInvert.leftPolarity)} / {formatPolGlyph(computedInvert.rightPolarity)}
                                    </span>
                                  </div>
                                  <p className="text-[10.5px] text-slate-300 leading-snug">
                                    Conserva lados y roles ({computedInvert.leftSide}/{computedInvert.leftRole} | {computedInvert.rightSide}/{computedInvert.rightRole}); invierte fase a {formatPhase(computedInvert.phase)}, dominio a {formatDomain(computedInvert.domain)} (⧠↔⿻) y polaridad ({formatPolGlyph(activeCard.leftPolarity)}↔{formatPolGlyph(computedInvert.leftPolarity)}).
                                  </p>
                                </button>
                              )}
                              {oppositeArmCard && (
                                <button
                                  type="button"
                                  data-testid="apply-principal-opposite-arm-btn"
                                  onClick={() => setSelectedPrincipalCardId(oppositeArmCard.cardId)}
                                  className="w-full text-left rounded-lg border border-teal-400/50 bg-teal-500/10 hover:bg-teal-500/15 text-teal-100 p-2.5 transition cursor-pointer space-y-1"
                                >
                                  <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                                    <span className="font-semibold text-teal-300">
                                      2 · Brazos opuestos → Card {oppositeArmCard.cardId}
                                    </span>
                                    <span className="text-[10px]">
                                      {formatPolGlyph(computedOppArm.leftPolarity)} · {formatDomain(computedOppArm.domain)}
                                    </span>
                                  </div>
                                  <p className="text-[10.5px] text-slate-300 leading-snug">
                                    Intercambia lados y roles ({computedOppArm.leftSide}/{computedOppArm.leftRole} | {computedOppArm.rightSide}/{computedOppArm.rightRole}) e invierte polaridad ({formatPolGlyph(activeCard.leftPolarity)}↔{formatPolGlyph(computedOppArm.leftPolarity)}); conserva fase ({formatPhase(computedOppArm.phase)}), dominio ({formatDomain(computedOppArm.domain)}) y cubo.
                                  </p>
                                </button>
                              )}
                              {antipodeCard && (
                                <button
                                  type="button"
                                  data-testid="switch-principal-antipode-btn"
                                  onClick={() => setSelectedPrincipalCardId(antipodeCard.cardId)}
                                  className="w-full text-left rounded-lg border border-violet-400/50 bg-violet-500/10 hover:bg-violet-500/15 text-violet-100 p-2.5 transition cursor-pointer space-y-1"
                                >
                                  <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                                    <span className="font-semibold text-violet-300">
                                      3 · Antípoda (comp.) → Card {antipodeCard.cardId}
                                    </span>
                                    <span className="text-[10px]">
                                      {antipodeCard.cubeGlyph} {formatDomain(antipodeCard.domain)}
                                    </span>
                                  </div>
                                  <p className="text-[10.5px] text-slate-300 leading-snug">
                                    Composición exacta de (1) y (2) en V₄: conmuta vacío↔materia o virtual↔real, cubo (⧠↔⿻), lados/roles y fase entre tarjetas vecinas manteniendo la polaridad ({formatPolGlyph(antipodeCard.leftPolarity)}).
                                  </p>
                                </button>
                              )}
                              {dualDispCard && (
                                <button
                                  type="button"
                                  data-testid="switch-principal-dual-btn"
                                  onClick={() => setSelectedPrincipalCardId(dualDispCard.cardId)}
                                  className="w-full text-left rounded-lg border border-sky-400/50 bg-sky-500/10 hover:bg-sky-500/15 text-sky-100 p-2.5 transition cursor-pointer space-y-1"
                                >
                                  <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                                    <span className="font-semibold text-sky-300">
                                      Traslación V↔H → Card {dualDispCard.cardId}
                                    </span>
                                    <span className="text-[10px]">
                                      {dualDispCard.cubeGlyph} {formatDomain(dualDispCard.domain)} · Img {dualDispCard.sourceImg}
                                    </span>
                                  </div>
                                  <p className="text-[10.5px] text-slate-300 leading-snug">
                                    Conserva roles (tot/ind), fase y cubo; intercambia lados, conmuta dominio recta↔bucle ({formatDomain(activeCard.domain)}↔{formatDomain(dualDispCard.domain)}) y traslada polaridad ({formatPolGlyph(activeCard.leftPolarity)}↔{formatPolGlyph(dualDispCard.leftPolarity)}).
                                  </p>
                                </button>
                              )}
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2 text-[10.5px]">
                              <div className="bg-slate-950/80 border border-slate-800 rounded-lg p-2 space-y-1">
                                <div className="font-mono text-amber-300 font-semibold">
                                  1 · Espejo M / T4-c (click)
                                </div>
                                <div className="flex flex-wrap gap-1 font-mono">
                                  {prin.r8Pairs.map(([a, b]) => (
                                    <button
                                      key={`r8-${a}-${b}`}
                                      type="button"
                                      onClick={() => setSelectedPrincipalCardId(a)}
                                      className={`px-1.5 py-0.5 rounded border text-[10px] cursor-pointer transition ${
                                        activeCard.cardId === a || activeCard.cardId === b
                                          ? 'bg-amber-500/25 border-amber-400 text-amber-100'
                                          : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                                      }`}
                                    >
                                      {a}↔{b}
                                    </button>
                                  ))}
                                </div>
                              </div>
                              <div className="bg-slate-950/80 border border-slate-800 rounded-lg p-2 space-y-1">
                                <div className="font-mono text-teal-300 font-semibold">
                                  2 · Brazos opuestos I (V₄ · ±)
                                </div>
                                <div className="flex flex-wrap gap-1 font-mono">
                                  {prin.oppositeArmPairs.map(([a, b]) => (
                                    <button
                                      key={`opp-${a}-${b}`}
                                      type="button"
                                      onClick={() => setSelectedPrincipalCardId(a)}
                                      className={`px-1.5 py-0.5 rounded border text-[10px] cursor-pointer transition ${
                                        activeCard.cardId === a || activeCard.cardId === b
                                          ? 'bg-teal-500/25 border-teal-400 text-teal-100'
                                          : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                                      }`}
                                    >
                                      {a}↔{b}
                                    </button>
                                  ))}
                                </div>
                              </div>
                              <div className="bg-slate-950/80 border border-slate-800 rounded-lg p-2 space-y-1">
                                <div className="font-mono text-violet-300 font-semibold">
                                  3 · Antípodas de dominio (comp.)
                                </div>
                                <div className="flex flex-wrap gap-1 font-mono">
                                  {prin.antipodalDomainPairs.map(([a, b]) => (
                                    <button
                                      key={`anti-${a}-${b}`}
                                      type="button"
                                      onClick={() => setSelectedPrincipalCardId(a)}
                                      className={`px-1.5 py-0.5 rounded border text-[10px] cursor-pointer transition ${
                                        activeCard.cardId === a || activeCard.cardId === b
                                          ? 'bg-violet-500/25 border-violet-400 text-violet-100'
                                          : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                                      }`}
                                    >
                                      {a}↔{b}
                                    </button>
                                  ))}
                                </div>
                              </div>
                              <div className="bg-slate-950/80 border border-slate-800 rounded-lg p-2 space-y-1">
                                <div className="font-mono text-sky-300 font-semibold">
                                  Dualidad Vertical↔Horizontal
                                </div>
                                <div className="flex flex-wrap gap-1 font-mono">
                                  {prin.dispositionDualPairs.map(([v, h]) => (
                                    <button
                                      key={`disp-${v}-${h}`}
                                      type="button"
                                      onClick={() => setSelectedPrincipalCardId(v)}
                                      className={`px-1.5 py-0.5 rounded border text-[10px] cursor-pointer transition ${
                                        activeCard.cardId === v || activeCard.cardId === h
                                          ? 'bg-sky-500/25 border-sky-400 text-sky-100'
                                          : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                                      }`}
                                    >
                                      {v}↔{h}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            </div>

                            <div className="bg-slate-950/75 border border-slate-800 rounded-lg p-2.5 text-[10.5px] text-slate-300 leading-relaxed space-y-1">
                              <div>
                                <span className="font-mono text-teal-300 font-semibold">Grupo de Klein V₄ (p. 14, 16, 17, 38):</span>{' '}
                                {prin.kleinGroupNote}
                              </div>
                              <div>
                                <span className="font-mono text-emerald-300 font-semibold">§7.6.5 p. 16 y p. 38:</span>{' '}
                                {prin.section765Note}
                              </div>
                              <div>
                                <span className="font-mono text-cyan-300 font-semibold">Cierre de quiralidad y puntos abiertos:</span>{' '}
                                {prin.closedItemsNote}
                              </div>
                            </div>
                          </div>
                        </section>
                      );
                    })()}

                    {tesseractData.exclusive16CardsV110 && (() => {
                      const excl = tesseractData.exclusive16CardsV110;
                      const cardById = new Map(excl.cards.map((c) => [c.cardId, c]));
                      const activeCard =
                        cardById.get(selectedExclusiveCardId) ?? excl.cards[0];
                      const inverseCard = cardById.get(activeCard.inverseCardId);
                      const dualCard = cardById.get(activeCard.dualSheetCardId);
                      const computedInvert = invertExclusiveV110Card(activeCard);

                      const formatRole = (r: 'ind' | 'tot') =>
                        r === 'ind' ? 'individualidad' : 'totalidad';
                      const formatPhase = (p: 'evolucion' | 'involucion') =>
                        p === 'evolucion' ? 'evolución' : 'involución';
                      const formatDomain = (d: 'materia' | 'real' | 'virtual' | 'vacio') =>
                        d === 'vacio' ? 'vacío' : d;
                      const formatPolGlyph = (p: '->' | '<-' | 'cw' | 'ccw') => {
                        if (p === '->') return '→';
                        if (p === '<-') return '←';
                        if (p === 'cw') return '↻';
                        return '↺';
                      };

                      const renderExclusiveCard3x3 = (card: (typeof excl.cards)[number]) => {
                        const isSelected = card.cardId === activeCard.cardId;
                        const isInverse = card.cardId === activeCard.inverseCardId;
                        const isDualSheet = card.cardId === activeCard.dualSheetCardId;
                        const perspectivesOnTop = card.perspectiveRow === 'top';

                        const rowTop = perspectivesOnTop
                          ? [
                              formatRole(card.leftRole),
                              formatPhase(card.phase),
                              formatRole(card.rightRole),
                            ]
                          : [
                              formatPolGlyph(card.leftPolarity),
                              formatDomain(card.domain),
                              formatPolGlyph(card.rightPolarity),
                            ];
                        const rowMid = [card.leftSide, card.cubeGlyph, card.rightSide];
                        const rowBot = perspectivesOnTop
                          ? [
                              formatPolGlyph(card.leftPolarity),
                              formatDomain(card.domain),
                              formatPolGlyph(card.rightPolarity),
                            ]
                          : [
                              formatRole(card.leftRole),
                              formatPhase(card.phase),
                              formatRole(card.rightRole),
                            ];
                        const gridRows = [rowTop, rowMid, rowBot];

                        let borderStyle =
                          'border-slate-800 bg-slate-950/90 hover:border-slate-600';
                        let badgeLabel: string | null = null;
                        let badgeStyle = '';
                        if (isSelected) {
                          borderStyle =
                            'border-emerald-400 bg-emerald-500/15 ring-1 ring-emerald-400/50';
                          badgeLabel = 'Activa';
                          badgeStyle = 'text-emerald-200';
                        } else if (isInverse) {
                          borderStyle = 'border-amber-400/70 bg-amber-500/10';
                          badgeLabel = 'R-8 inv';
                          badgeStyle = 'text-amber-300';
                        } else if (isDualSheet) {
                          borderStyle = 'border-violet-400/65 bg-violet-500/10';
                          badgeLabel = 'Dual k↔17−k';
                          badgeStyle = 'text-violet-300';
                        }

                        return (
                          <button
                            key={card.cardId}
                            type="button"
                            aria-pressed={isSelected}
                            data-testid={`exclusive-card-${card.cardId}`}
                            onClick={() => setSelectedExclusiveCardId(card.cardId)}
                            className={`w-full text-left rounded-xl border p-2 transition cursor-pointer space-y-1.5 ${borderStyle}`}
                          >
                            <div className="flex flex-wrap items-center justify-between gap-1 text-[10px] font-mono">
                              <span className="font-semibold text-slate-200">
                                Card {card.cardId} · {card.cubeGlyph} {formatDomain(card.domain)} ({card.lineType === 'straight' ? 'recta' : 'bucle'})
                              </span>
                              {badgeLabel && (
                                <span className={`font-semibold ${badgeStyle}`}>
                                  {badgeLabel}
                                </span>
                              )}
                            </div>
                            <div className="grid grid-cols-3 border border-slate-700/80 rounded-lg overflow-hidden text-center font-mono text-[9.5px]">
                              {gridRows.map((row, rIdx) =>
                                row.map((val, cIdx) => {
                                  const isCube = rIdx === 1 && cIdx === 1;
                                  const isPolarityCell =
                                    (perspectivesOnTop && rIdx === 2 && (cIdx === 0 || cIdx === 2)) ||
                                    (!perspectivesOnTop && rIdx === 0 && (cIdx === 0 || cIdx === 2));
                                  return (
                                    <div
                                      key={`excl-${card.cardId}-${rIdx}-${cIdx}`}
                                      className={`px-0.5 py-1.5 flex items-center justify-center border-slate-800/90 ${
                                        rIdx < 2 ? 'border-b' : ''
                                      } ${cIdx < 2 ? 'border-r' : ''} ${
                                        isCube
                                          ? 'bg-slate-900 text-white font-bold'
                                          : isPolarityCell
                                          ? 'text-emerald-300 font-semibold bg-slate-950/80 text-xs'
                                          : rIdx === 1
                                          ? 'text-white font-semibold bg-slate-950/60'
                                          : 'text-slate-300 bg-slate-950/40'
                                      }`}
                                    >
                                      {isCube ? (
                                        <span
                                          className={`inline-flex items-center justify-center w-5 h-5 rounded-sm text-[11px] ${
                                            card.cubeStyle === 'solid'
                                              ? 'border-2 border-solid border-white text-white'
                                              : 'border-2 border-dashed border-sky-300 text-sky-200'
                                          }`}
                                        >
                                          {val}
                                        </span>
                                      ) : (
                                        <span
                                          className={`leading-tight whitespace-nowrap ${
                                            val.length >= 12 ? 'text-[8.5px] tracking-tight' : ''
                                          }`}
                                        >
                                          {val}
                                        </span>
                                      )}
                                    </div>
                                  );
                                })
                              )}
                            </div>
                          </button>
                        );
                      };

                      const img1Top = excl.cards.filter((c) => c.cardId >= 1 && c.cardId <= 4);
                      const img1Bottom = excl.cards.filter((c) => c.cardId >= 5 && c.cardId <= 8);
                      const img2Left = excl.cards.filter((c) => c.cardId >= 9 && c.cardId <= 12);
                      const img2Right = excl.cards.filter((c) => c.cardId >= 13 && c.cardId <= 16);

                      return (
                        <section
                          data-testid="exclusive-16-cards-v110-explorer"
                          className="bg-slate-950/90 border border-emerald-500/50 rounded-xl p-4 space-y-4"
                        >
                          <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-2.5">
                            <div className="space-y-1 min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-mono text-xs font-semibold text-emerald-300">
                                  {excl.version}
                                </span>
                                <a
                                  href={excl.verticalAssetPath}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="font-mono text-[11px] text-emerald-200 hover:underline"
                                >
                                  Imagen 1 Vertical (dfb68466) ↗
                                </a>
                                <a
                                  href={excl.horizontalAssetPath}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="font-mono text-[11px] text-emerald-200 hover:underline"
                                >
                                  Imagen 2 Cuadrícula (f70e29e0) ↗
                                </a>
                                <a
                                  href={excl.auditReportPdfPath}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="font-mono text-[11px] text-cyan-200 hover:underline"
                                >
                                  Informe Determinista (e70c94af.pdf) ↗
                                </a>
                                <a
                                  href={excl.pythonSuitePath}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="font-mono text-[11px] text-sky-200 hover:underline"
                                >
                                  Suite Determinista (d917b1d7.py) ↗
                                </a>
                              </div>
                              <p className="text-xs text-slate-300 leading-relaxed max-w-4xl">
                                {excl.summary}
                              </p>
                            </div>
                            <div className="flex flex-wrap items-center gap-1.5 text-[10.5px] font-mono shrink-0">
                              <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-200 border border-emerald-500/35">
                                {excl.verification.cardsCount} exclusivas · {excl.verification.r8InversePairsCount}/8 inversos · {excl.verification.dualPairsK17Count}/8 k↔17−k
                              </span>
                              <span className="px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-200 border border-cyan-500/35">
                                T4-a · T4-b · T4-c {excl.verification.verified ? '16/16 OK' : 'Revisar'}
                              </span>
                              <span className="px-2 py-0.5 rounded bg-teal-500/15 text-teal-200 border border-teal-500/35">
                                Exit Code {excl.verification.exitCode} · {excl.verification.discrepanciesCount} discrepancias
                              </span>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
                            <div
                              data-testid="exclusive-sheet-1"
                              className="xl:col-span-4 bg-slate-900/60 border border-slate-800 rounded-xl p-3 space-y-2.5 min-w-0"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
                                <span className="font-semibold text-emerald-300">
                                  Imagen 1 · Columna Vertical 1–8 (dfb68466.jpg)
                                </span>
                                <span className="text-slate-400">
                                  Núcleo Ext ⿻ / Int ⧠
                                </span>
                              </div>
                              <div className="space-y-2">
                                {img1Top.map(renderExclusiveCard3x3)}
                              </div>
                              <div className="flex flex-col items-center gap-2 py-1">
                                <div className="w-full max-w-[180px] bg-slate-950 border border-slate-800 rounded-lg p-1.5 flex flex-col items-center">
                                  {renderCubeWireframe('bottom')}
                                  <span className="font-mono text-[9.5px] text-sky-200">
                                    Sup · Ext ⿻ / Int ⧠
                                  </span>
                                </div>
                                <div className="w-full max-w-[180px] bg-slate-950 border border-slate-800 rounded-lg p-1.5 flex flex-col items-center">
                                  {renderCubeWireframe('bottom')}
                                  <span className="font-mono text-[9.5px] text-sky-200">
                                    Inf · Ext ⿻ / Int ⧠
                                  </span>
                                </div>
                              </div>
                              <div className="space-y-2">
                                {img1Bottom.map(renderExclusiveCard3x3)}
                              </div>
                            </div>

                            <div
                              data-testid="exclusive-sheet-2"
                              className="xl:col-span-8 bg-slate-900/60 border border-slate-800 rounded-xl p-3 space-y-2.5 min-w-0"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
                                <span className="font-semibold text-emerald-300">
                                  Imagen 2 · Cuadrícula Izq 9–12 / Der 13–16 (f70e29e0.jpg)
                                </span>
                                <span className="text-slate-400">
                                  Núcleo Ext ⧠ / Int ⿻
                                </span>
                              </div>
                              <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] gap-2.5 items-center">
                                <div className="space-y-2 min-w-0">
                                  {img2Left.map(renderExclusiveCard3x3)}
                                </div>
                                <div className="flex flex-row items-center justify-center gap-1.5 py-1">
                                  <div className="bg-slate-950 border border-slate-800 rounded-lg p-1.5 flex flex-col items-center">
                                    {renderCubeWireframe('top', true)}
                                    <span className="font-mono text-[8.5px] text-slate-200 whitespace-nowrap">
                                      Izq · Ext ⧠/Int ⿻
                                    </span>
                                  </div>
                                  <div className="bg-slate-950 border border-slate-800 rounded-lg p-1.5 flex flex-col items-center">
                                    {renderCubeWireframe('top', true)}
                                    <span className="font-mono text-[8.5px] text-slate-200 whitespace-nowrap">
                                      Der · Ext ⧠/Int ⿻
                                    </span>
                                  </div>
                                </div>
                                <div className="space-y-2 min-w-0">
                                  {img2Right.map(renderExclusiveCard3x3)}
                                </div>
                              </div>
                            </div>
                          </div>

                          <div
                            data-testid="exclusive-card-inspector"
                            className="bg-slate-900/85 border border-slate-800 rounded-xl p-3.5 space-y-3 text-xs"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="font-mono font-semibold text-emerald-300 tabular-nums">
                                Card {activeCard.cardId} · Imagen {activeCard.sourceImg} ({activeCard.columnGroup === 'vertical_stack' ? 'Columna Vertical' : activeCard.columnGroup === 'grid_left' ? 'Cuadrícula Izq' : 'Cuadrícula Der'}) · {activeCard.leftSide} ({activeCard.leftRole}) | {activeCard.rightSide} ({activeCard.rightRole})
                              </span>
                              <span className="font-mono text-[10.5px] text-slate-300">
                                {activeCard.cubeGlyph} {formatPhase(activeCard.phase)} · {formatDomain(activeCard.domain)} · {activeCard.lineType === 'straight' ? 'recta' : 'bucle'} ({formatPolGlyph(activeCard.leftPolarity)} / {formatPolGlyph(activeCard.rightPolarity)})
                              </span>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                              {inverseCard && (
                                <button
                                  type="button"
                                  data-testid="apply-exclusive-invert-btn"
                                  onClick={() => setSelectedExclusiveCardId(inverseCard.cardId)}
                                  className="w-full text-left rounded-lg border border-amber-400/45 bg-amber-500/10 hover:bg-amber-500/15 text-amber-100 p-2.5 transition cursor-pointer space-y-1"
                                >
                                  <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                                    <span className="font-semibold text-amber-300">
                                      Simetría T4-c invert_card(Card {activeCard.cardId}) → Card {inverseCard.cardId}
                                    </span>
                                    <span className="text-[10px]">
                                      {formatPolGlyph(computedInvert.leftPolarity)} / {formatPolGlyph(computedInvert.rightPolarity)}
                                    </span>
                                  </div>
                                  <p className="text-[10.5px] text-slate-300 leading-snug">
                                    Permuta lados y roles ({computedInvert.leftSide}/{computedInvert.leftRole} | {computedInvert.rightSide}/{computedInvert.rightRole}) e invierte ambas polaridades (→↔← y cw↔ccw).
                                  </p>
                                </button>
                              )}
                              {dualCard && (
                                <button
                                  type="button"
                                  data-testid="switch-exclusive-dual-btn"
                                  onClick={() => setSelectedExclusiveCardId(dualCard.cardId)}
                                  className="w-full text-left rounded-lg border border-violet-400/45 bg-violet-500/10 hover:bg-violet-500/15 text-violet-100 p-2.5 transition cursor-pointer space-y-1"
                                >
                                  <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                                    <span className="font-semibold text-violet-300">
                                      Dual entre láminas (k ↔ 17−k) → Card {dualCard.cardId}
                                    </span>
                                    <span className="text-[10px]">
                                      {dualCard.cubeGlyph} {formatDomain(dualCard.domain)} · Img {dualCard.sourceImg}
                                    </span>
                                  </div>
                                  <p className="text-[10.5px] text-slate-300 leading-snug">
                                    Enlaza Imagen 1 (1–8 · Ext ⿻/Int ⧠) con Imagen 2 (9–16 · Ext ⧠/Int ⿻) conservando roles y conmutando fase ({formatPhase(activeCard.phase)}↔{formatPhase(dualCard.phase)}), dominio ({formatDomain(activeCard.domain)}↔{formatDomain(dualCard.domain)}), cubo (⧠↔⿻) y lados.
                                  </p>
                                </button>
                              )}
                            </div>
                          </div>
                        </section>
                      );
                    })()}

                    {tesseractData.chiralCrossFamilyV110 && (() => {
                      const chiral = tesseractData.chiralCrossFamilyV110;
                      const cardById = new Map(chiral.cards.map((c) => [c.cardId, c]));
                      const activeCard =
                        cardById.get(selectedChiralCardId) ?? chiral.cards[0];
                      const inverseCard = cardById.get(activeCard.inverseCardId);
                      const dualCard = cardById.get(activeCard.dualSheetCardId);
                      const computedInvert = invertCrossFamilyCard(activeCard);

                      const formatRole = (r: 'ind' | 'tot') =>
                        r === 'ind' ? 'individualidad' : 'totalidad';
                      const formatPhase = (p: 'evolucion' | 'involucion') =>
                        p === 'evolucion' ? 'evolución' : 'involución';
                      const formatDomain = (d: 'materia' | 'real' | 'virtual' | 'vacio') =>
                        d === 'vacio' ? 'vacío' : d;
                      const formatPolGlyph = (p: '->' | '<-' | 'cw' | 'ccw') => {
                        if (p === '->') return '→';
                        if (p === '<-') return '←';
                        if (p === 'cw') return '↻';
                        return '↺';
                      };

                      const renderChiralCard3x3 = (card: (typeof chiral.cards)[number]) => {
                        const isSelected = card.cardId === activeCard.cardId;
                        const isInverse = card.cardId === activeCard.inverseCardId;
                        const isDualSheet = card.cardId === activeCard.dualSheetCardId;
                        const perspectivesOnTop =
                          card.domain === 'materia' || card.domain === 'virtual';

                        const rowTop = perspectivesOnTop
                          ? [
                              formatRole(card.leftRole),
                              formatPhase(card.phase),
                              formatRole(card.rightRole),
                            ]
                          : [
                              formatPolGlyph(card.leftPolarity),
                              formatDomain(card.domain),
                              formatPolGlyph(card.rightPolarity),
                            ];
                        const rowMid = [card.leftSide, card.cubeGlyph, card.rightSide];
                        const rowBot = perspectivesOnTop
                          ? [
                              formatPolGlyph(card.leftPolarity),
                              formatDomain(card.domain),
                              formatPolGlyph(card.rightPolarity),
                            ]
                          : [
                              formatRole(card.leftRole),
                              formatPhase(card.phase),
                              formatRole(card.rightRole),
                            ];
                        const gridRows = [rowTop, rowMid, rowBot];

                        let borderStyle =
                          'border-slate-800 bg-slate-950/90 hover:border-slate-600';
                        let badgeLabel: string | null = null;
                        let badgeStyle = '';
                        if (isSelected) {
                          borderStyle =
                            'border-cyan-400 bg-cyan-500/15 ring-1 ring-cyan-400/50';
                          badgeLabel = 'Activa';
                          badgeStyle = 'text-cyan-200';
                        } else if (isInverse) {
                          borderStyle = 'border-amber-400/70 bg-amber-500/10';
                          badgeLabel = 'R-8 inv';
                          badgeStyle = 'text-amber-300';
                        } else if (isDualSheet) {
                          borderStyle = 'border-violet-400/65 bg-violet-500/10';
                          badgeLabel = 'Dual k↔k±8';
                          badgeStyle = 'text-violet-300';
                        }

                        return (
                          <button
                            key={card.cardId}
                            type="button"
                            aria-pressed={isSelected}
                            data-testid={`chiral-card-${card.cardId}`}
                            onClick={() => setSelectedChiralCardId(card.cardId)}
                            className={`w-full text-left rounded-xl border p-2 transition cursor-pointer space-y-1.5 ${borderStyle}`}
                          >
                            <div className="flex flex-wrap items-center justify-between gap-1 text-[10px] font-mono">
                              <span className="font-semibold text-slate-200">
                                T{card.cardId} · {card.cubeGlyph} {formatDomain(card.domain)} ({card.lineType === 'straight' ? 'recta' : 'bucle'})
                              </span>
                              <div className="flex items-center gap-1">
                                {card.t4b2HasOcrException && (
                                  <span className="px-1 py-0.2 rounded bg-amber-500/20 border border-amber-400/50 text-amber-200 text-[9px]">
                                    OCR T4-b2
                                  </span>
                                )}
                                {badgeLabel && (
                                  <span className={`font-semibold ${badgeStyle}`}>
                                    {badgeLabel}
                                  </span>
                                )}
                              </div>
                            </div>
                            <div className="grid grid-cols-3 border border-slate-700/80 rounded-lg overflow-hidden text-center font-mono text-[10px]">
                              {gridRows.map((row, rIdx) =>
                                row.map((val, cIdx) => {
                                  const isCube = rIdx === 1 && cIdx === 1;
                                  const isPolarityCell =
                                    (perspectivesOnTop && rIdx === 2 && (cIdx === 0 || cIdx === 2)) ||
                                    (!perspectivesOnTop && rIdx === 0 && (cIdx === 0 || cIdx === 2));
                                  return (
                                    <div
                                      key={`${card.cardId}-${rIdx}-${cIdx}`}
                                      className={`px-1 py-1.5 flex items-center justify-center border-slate-800/90 ${
                                        rIdx < 2 ? 'border-b' : ''
                                      } ${cIdx < 2 ? 'border-r' : ''} ${
                                        isCube
                                          ? 'bg-slate-900 text-white font-bold'
                                          : isPolarityCell
                                          ? 'text-cyan-300 font-semibold bg-slate-950/80 text-xs'
                                          : rIdx === 1
                                          ? 'text-white font-semibold bg-slate-950/60'
                                          : 'text-slate-300 bg-slate-950/40'
                                      }`}
                                    >
                                      {isCube ? (
                                        <span
                                          className={`inline-flex items-center justify-center w-5 h-5 rounded-sm text-[11px] ${
                                            card.cubeStyle === 'solid'
                                              ? 'border-2 border-solid border-white text-white'
                                              : 'border-2 border-dashed border-sky-300 text-sky-200'
                                          }`}
                                        >
                                          {val}
                                        </span>
                                      ) : (
                                        <span className="leading-tight whitespace-nowrap truncate max-w-full">
                                          {val}
                                        </span>
                                      )}
                                    </div>
                                  );
                                })
                              )}
                            </div>
                          </button>
                        );
                      };

                      const sheet1Left = chiral.cards.filter((c) => c.cardId >= 1 && c.cardId <= 4);
                      const sheet1Right = chiral.cards.filter((c) => c.cardId >= 5 && c.cardId <= 8);
                      const sheet2Top = chiral.cards.filter((c) => c.cardId >= 9 && c.cardId <= 12);
                      const sheet2Bottom = chiral.cards.filter((c) => c.cardId >= 13 && c.cardId <= 16);
                      const onSheet1 = activeCard.sourceImg === 1;

                      return (
                        <section
                          data-testid="chiral-cross-family-v110-explorer"
                          className="bg-slate-950/85 border border-cyan-500/40 rounded-xl p-4 space-y-4"
                        >
                          <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-2.5">
                            <div className="space-y-1 min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-mono text-xs font-semibold text-cyan-300">
                                  {chiral.version} · {chiral.date}
                                </span>
                                {chiral.canonicalPdfPath && (
                                  <a
                                    href={chiral.canonicalPdfPath}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="font-mono text-[11px] text-amber-200 hover:underline"
                                  >
                                    Texto canónico v1.1.0 (16e7caed.pdf) ↗
                                  </a>
                                )}
                                <a
                                  href={chiral.tesseractCrossAssetPath}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="font-mono text-[11px] text-cyan-200 hover:underline"
                                >
                                  Cruz 4 Teseractos p. 13 ↗
                                </a>
                                <a
                                  href={chiral.auditReportPdfPath}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="font-mono text-[11px] text-emerald-300 hover:underline"
                                >
                                  Auditoría v1.1.0 (PDF) ↗
                                </a>
                              </div>
                              <p className="text-xs text-slate-300 leading-relaxed max-w-4xl">
                                {chiral.summary}
                              </p>
                              {(chiral.scalingSummary || chiral.section765AuditNote) && (
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-2 pt-1 text-[11px]">
                                  {chiral.scalingSummary && (
                                    <div className="bg-slate-900/75 border border-slate-800 rounded-lg px-2.5 py-2 text-slate-300 leading-relaxed">
                                      <span className="font-mono font-semibold text-cyan-300">
                                        Escala TCAAU (p. 14):{' '}
                                      </span>
                                      {chiral.scalingSummary}
                                    </div>
                                  )}
                                  {chiral.section765AuditNote && (
                                    <div className="bg-amber-500/10 border border-amber-400/35 rounded-lg px-2.5 py-2 text-amber-100 leading-relaxed">
                                      <span className="font-mono font-semibold text-amber-300">
                                        Cotejo §7.6.5 (p. 16):{' '}
                                      </span>
                                      {chiral.section765AuditNote}
                                    </div>
                                  )}
                                </div>
                              )}
                              {chiral.openAnalyticalItems && chiral.openAnalyticalItems.length > 0 && (
                                <div
                                  data-testid="chiral-v110-open-items"
                                  className="bg-slate-900/70 border border-slate-800 rounded-lg px-2.5 py-2 text-[11px] space-y-1"
                                >
                                  <div className="font-mono font-semibold text-amber-300 text-[10.5px]">
                                    {chiral.openAnalyticalItems.length} puntos analíticos abiertos en 16e7caed.pdf (p. 14)
                                  </div>
                                  <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-0.5 text-slate-300">
                                    {chiral.openAnalyticalItems.map((item) => (
                                      <li key={item} className="leading-snug">
                                        {item}
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              )}
                            </div>
                            <div className="flex flex-wrap items-center gap-1.5 text-[10.5px] font-mono shrink-0">
                              <span className="px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-200 border border-cyan-500/35">
                                {chiral.verification.cardsCount} cruzadas · {chiral.verification.r8InversePairsCount}/8 R-8
                              </span>
                              <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/35">
                                T4-a · T4-b · T4-c2 · T4-c {chiral.verification.verified ? '16/16 OK' : 'Revisar'}
                              </span>
                              <span className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-200 border border-amber-500/35">
                                T4-b2: {chiral.verification.t4b2MatchingSides}/{chiral.verification.t4b2TotalLoopSides} lados · T{chiral.verification.t4b2FlaggedCards.join(',T')} OCR
                              </span>
                            </div>
                          </div>

                          <div
                            data-testid="tesseract-cross-4axis"
                            className="bg-slate-900/75 border border-slate-800 rounded-xl p-3 space-y-2.5"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
                              <span className="font-semibold text-cyan-300">
                                Cruz Axial de 4 Teseractos (77158aec.jpg · cuadratura k ↔ k+8)
                              </span>
                              <span className="text-slate-400">
                                Vertical Sup/Inf: Ext ⿻ / Int ⧠ · Horizontal Izq/Der: Ext ⧠ / Int ⿻
                              </span>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 items-center max-w-4xl mx-auto">
                              <div className="hidden md:block" />
                              <div
                                className={`bg-slate-950/90 border rounded-lg p-2 flex flex-col items-center text-center gap-1 transition ${
                                  !onSheet1
                                    ? 'border-cyan-400/70 ring-1 ring-cyan-400/35'
                                    : 'border-slate-800'
                                }`}
                              >
                                {renderCubeWireframe('bottom')}
                                <div className="font-mono text-[10px] font-semibold text-sky-200">
                                  Vert. Sup · Ext ⿻ / Int ⧠
                                </div>
                                <div className="font-mono text-[9.5px] text-slate-400">
                                  T9–T12 · vacío / real
                                </div>
                              </div>
                              <div className="hidden md:block" />

                              <div
                                className={`bg-slate-950/90 border rounded-lg p-2 flex flex-col items-center text-center gap-1 transition ${
                                  onSheet1
                                    ? 'border-cyan-400/70 ring-1 ring-cyan-400/35'
                                    : 'border-slate-800'
                                }`}
                              >
                                {renderCubeWireframe('top')}
                                <div className="font-mono text-[10px] font-semibold text-slate-100">
                                  Horiz. Izq · Ext ⧠ / Int ⿻
                                </div>
                                <div className="font-mono text-[9.5px] text-slate-400">
                                  T1–T4 · materia / virtual
                                </div>
                              </div>

                              <div className="bg-slate-950 border border-cyan-500/40 rounded-lg p-2.5 text-center space-y-1">
                                <div className="font-mono text-[10.5px] font-semibold text-cyan-300">
                                  Núcleo Dual 4×{'{4,3,3}'}
                                </div>
                                <div className="font-mono text-[10px] text-slate-200">
                                  Activa: T{activeCard.cardId} (Lám. {activeCard.sourceImg})
                                </div>
                                <div className="font-mono text-[9.5px] text-amber-300">
                                  R-8 ↔ T{activeCard.inverseCardId} · Dual ↔ T{activeCard.dualSheetCardId}
                                </div>
                              </div>

                              <div
                                className={`bg-slate-950/90 border rounded-lg p-2 flex flex-col items-center text-center gap-1 transition ${
                                  onSheet1
                                    ? 'border-cyan-400/70 ring-1 ring-cyan-400/35'
                                    : 'border-slate-800'
                                }`}
                              >
                                {renderCubeWireframe('top')}
                                <div className="font-mono text-[10px] font-semibold text-slate-100">
                                  Horiz. Der · Ext ⧠ / Int ⿻
                                </div>
                                <div className="font-mono text-[9.5px] text-slate-400">
                                  T5–T8 · real / vacío
                                </div>
                              </div>

                              <div className="hidden md:block" />
                              <div
                                className={`bg-slate-950/90 border rounded-lg p-2 flex flex-col items-center text-center gap-1 transition ${
                                  !onSheet1
                                    ? 'border-cyan-400/70 ring-1 ring-cyan-400/35'
                                    : 'border-slate-800'
                                }`}
                              >
                                {renderCubeWireframe('bottom')}
                                <div className="font-mono text-[10px] font-semibold text-sky-200">
                                  Vert. Inf · Ext ⿻ / Int ⧠
                                </div>
                                <div className="font-mono text-[9.5px] text-slate-400">
                                  T13–T16 · virtual / materia
                                </div>
                              </div>
                              <div className="hidden md:block" />
                            </div>
                          </div>

                          <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
                            <div
                              data-testid="chiral-sheet-1"
                              className="xl:col-span-7 bg-slate-900/60 border border-slate-800 rounded-xl p-3 space-y-2.5 min-w-0"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
                                <span className="font-semibold text-sky-300">
                                  Lámina 1 · Díptico Horizontal T1–T8 (426a0dee.jpg)
                                </span>
                                <span className="text-slate-400">
                                  Par horizontal Ext ⧠ / Int ⿻
                                </span>
                              </div>
                              <div className="grid grid-cols-1 md:grid-cols-11 gap-2.5 items-center">
                                <div className="md:col-span-4 space-y-2 min-w-0">
                                  {sheet1Left.map(renderChiralCard3x3)}
                                </div>
                                <div className="md:col-span-3 flex flex-row md:flex-col items-center justify-center gap-2 py-1">
                                  <div className="bg-slate-950 border border-slate-800 rounded-lg p-1.5 flex flex-col items-center">
                                    {renderCubeWireframe('top')}
                                    <span className="font-mono text-[9.5px] text-slate-300">
                                      Ext ⧠ / Int ⿻
                                    </span>
                                  </div>
                                  <div className="bg-slate-950 border border-slate-800 rounded-lg p-1.5 flex flex-col items-center">
                                    {renderCubeWireframe('top')}
                                    <span className="font-mono text-[9.5px] text-slate-300">
                                      Ext ⧠ / Int ⿻
                                    </span>
                                  </div>
                                </div>
                                <div className="md:col-span-4 space-y-2 min-w-0">
                                  {sheet1Right.map(renderChiralCard3x3)}
                                </div>
                              </div>
                            </div>

                            <div
                              data-testid="chiral-sheet-2"
                              className="xl:col-span-5 bg-slate-900/60 border border-slate-800 rounded-xl p-3 space-y-2.5 min-w-0"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
                                <span className="font-semibold text-sky-300">
                                  Lámina 2 · Díptico Vertical T9–T16 (0046b5ed.jpg)
                                </span>
                                <span className="text-slate-400">
                                  Par vertical Ext ⿻ / Int ⧠
                                </span>
                              </div>
                              <div className="space-y-2">
                                {sheet2Top.map(renderChiralCard3x3)}
                              </div>
                              <div className="grid grid-cols-2 gap-2 py-1">
                                <div className="bg-slate-950 border border-slate-800 rounded-lg p-1.5 flex flex-col items-center">
                                  {renderCubeWireframe('bottom')}
                                  <span className="font-mono text-[9.5px] text-sky-200">
                                    Sup · Ext ⿻ / Int ⧠
                                  </span>
                                </div>
                                <div className="bg-slate-950 border border-slate-800 rounded-lg p-1.5 flex flex-col items-center">
                                  {renderCubeWireframe('bottom')}
                                  <span className="font-mono text-[9.5px] text-sky-200">
                                    Inf · Ext ⿻ / Int ⧠
                                  </span>
                                </div>
                              </div>
                              <div className="space-y-2">
                                {sheet2Bottom.map(renderChiralCard3x3)}
                              </div>
                            </div>
                          </div>

                          <div
                            data-testid="chiral-card-inspector"
                            className="bg-slate-900/85 border border-slate-800 rounded-xl p-3.5 space-y-3 text-xs"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="font-mono font-semibold text-cyan-300 tabular-nums">
                                Tarjeta T{activeCard.cardId} · Lámina {activeCard.sourceImg} ({activeCard.sheetLayout === 'horizontal_bilateral' ? 'Horizontal' : 'Vertical'}) · {activeCard.leftSide} ({activeCard.leftRole}) | {activeCard.rightSide} ({activeCard.rightRole})
                              </span>
                              <span className="font-mono text-[10.5px] text-slate-300">
                                {activeCard.cubeGlyph} {formatPhase(activeCard.phase)} · {formatDomain(activeCard.domain)} · {activeCard.lineType === 'straight' ? 'recta' : 'bucle'} ({formatPolGlyph(activeCard.leftPolarity)} / {formatPolGlyph(activeCard.rightPolarity)})
                              </span>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                              {inverseCard && (
                                <button
                                  type="button"
                                  data-testid="apply-r8-invert-btn"
                                  onClick={() => setSelectedChiralCardId(inverseCard.cardId)}
                                  className="w-full text-left rounded-lg border border-amber-400/45 bg-amber-500/10 hover:bg-amber-500/15 text-amber-100 p-2.5 transition cursor-pointer space-y-1"
                                >
                                  <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                                    <span className="font-semibold text-amber-300">
                                      Simetría R-8 invert_card(T{activeCard.cardId}) → T{inverseCard.cardId}
                                    </span>
                                    <span className="text-[10px]">
                                      {formatPolGlyph(computedInvert.leftPolarity)} / {formatPolGlyph(computedInvert.rightPolarity)}
                                    </span>
                                  </div>
                                  <p className="text-[10.5px] text-slate-300 leading-snug">
                                    Permuta lados y roles ({computedInvert.leftSide}/{computedInvert.leftRole} | {computedInvert.rightSide}/{computedInvert.rightRole}), invierte →↔← en rectas y conserva cw/ccw en bucles porque el intercambio lateral ya invierte el giro percibido.
                                  </p>
                                </button>
                              )}
                              {dualCard && (
                                <button
                                  type="button"
                                  data-testid="switch-dual-sheet-btn"
                                  onClick={() => setSelectedChiralCardId(dualCard.cardId)}
                                  className="w-full text-left rounded-lg border border-violet-400/45 bg-violet-500/10 hover:bg-violet-500/15 text-violet-100 p-2.5 transition cursor-pointer space-y-1"
                                >
                                  <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                                    <span className="font-semibold text-violet-300">
                                      Dual entre láminas (k ↔ k±8) → T{dualCard.cardId}
                                    </span>
                                    <span className="text-[10px]">
                                      {dualCard.cubeGlyph} {formatDomain(dualCard.domain)} · Lám. {dualCard.sourceImg}
                                    </span>
                                  </div>
                                  <p className="text-[10.5px] text-slate-300 leading-snug">
                                    Cambia entre Díptico Horiz. T1–T8 y Díptico Vert. T9–T16 invirtiendo fase ({formatPhase(activeCard.phase)}↔{formatPhase(dualCard.phase)}), dominio ({formatDomain(activeCard.domain)}↔{formatDomain(dualCard.domain)}), cubo (⧠↔⿻) y lados (L↔R).
                                  </p>
                                </button>
                              )}
                            </div>

                            {activeCard.t4b2HasOcrException ? (
                              <div className="bg-amber-500/15 border border-amber-400/50 rounded-lg p-2.5 text-[11px] text-amber-100 leading-relaxed">
                                <span className="font-mono font-semibold text-amber-300">
                                  Excepción T4-b2 señalada en T{activeCard.cardId}:
                                </span>{' '}
                                observado {activeCard.leftSide}={activeCard.leftPolarity} / {activeCard.rightSide}={activeCard.rightPolarity}; la ley por familia espera cosmológico=cw y tecnológico=ccw ({activeCard.leftSide}={activeCard.t4b2ExpectedLeft}, {activeCard.rightSide}={activeCard.t4b2ExpectedRight}). Se conserva tal cual en suite determinista e9285ad8.py para inspección visual OCR.
                              </div>
                            ) : (
                              <div className="bg-slate-950/75 border border-slate-800 rounded-lg px-3 py-2 text-[11px] text-slate-300 leading-relaxed">
                                {chiral.quiralityObservationNote}
                              </div>
                            )}
                          </div>
                        </section>
                      );
                    })()}

                    {tesseractData.matrixBlocksDiagram && (() => {
                      const matrixDiag = tesseractData.matrixBlocksDiagram;
                      const activeBlock =
                        matrixDiag.blocks.find((b) => b.id === selectedMatrixBlockId) ??
                        matrixDiag.blocks[0];
                      const blockById = new Map(matrixDiag.blocks.map((b) => [b.id, b]));
                      const g1Target = blockById.get(activeBlock.partners.g1HalfCross);
                      const g2Target = blockById.get(activeBlock.partners.g2WithinHalfSwap);
                      const g3Target = blockById.get(activeBlock.partners.g3PairSenseFlip);
                      const antiTarget = blockById.get(activeBlock.partners.antipodalMirror);

                      const renderMatrixBlockCard = (block: (typeof matrixDiag.blocks)[number]) => {
                        const isSelected = block.id === activeBlock.id;
                        const isG1 = block.id === activeBlock.partners.g1HalfCross;
                        const isG2 = block.id === activeBlock.partners.g2WithinHalfSwap;
                        const isG3 = block.id === activeBlock.partners.g3PairSenseFlip;
                        const isAnti = block.id === activeBlock.partners.antipodalMirror;

                        let ringClass = 'border-slate-800 bg-slate-950/90 hover:border-slate-600';
                        let badgeText: string | null = null;
                        let badgeColor = '';
                        if (isSelected) {
                          ringClass = 'border-violet-400 bg-violet-500/15 ring-1 ring-violet-400/50';
                          badgeText = 'Activo';
                          badgeColor = 'text-violet-200';
                        } else if (isG1) {
                          ringClass = 'border-amber-400/60 bg-amber-500/10';
                          badgeText = 'g₁ cruce';
                          badgeColor = 'text-amber-300';
                        } else if (isG2) {
                          ringClass = 'border-emerald-400/60 bg-emerald-500/10';
                          badgeText = 'g₂ intra';
                          badgeColor = 'text-emerald-300';
                        } else if (isG3) {
                          ringClass = 'border-sky-400/60 bg-sky-500/10';
                          badgeText = 'g₃ sentido';
                          badgeColor = 'text-sky-300';
                        } else if (isAnti) {
                          ringClass = 'border-rose-400/60 bg-rose-500/10';
                          badgeText = 'antípoda';
                          badgeColor = 'text-rose-300';
                        }

                        return (
                          <button
                            key={block.id}
                            type="button"
                            aria-pressed={isSelected}
                            data-testid={`matrix-block-${block.id}`}
                            onClick={() => setSelectedMatrixBlockId(block.id)}
                            className={`w-full text-left rounded-xl border p-2.5 transition cursor-pointer space-y-1.5 ${ringClass}`}
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2 text-[10.5px] font-mono">
                              <span className="font-semibold text-slate-200">
                                T{block.id} · {block.column === 'izquierda' ? 'Col. izq' : 'Col. der'} · Fila {block.rowIndex} · {block.cubeGlyph} {block.vector} ({block.lineType})
                              </span>
                              {badgeText && (
                                <span className={`font-semibold ${badgeColor}`}>{badgeText}</span>
                              )}
                            </div>
                            <div className="grid grid-cols-3 border border-slate-700/80 rounded-lg overflow-hidden text-center font-mono text-[10.5px] sm:text-[11px]">
                              {block.rows.map((row, rIdx) =>
                                row.map((cellVal, cIdx) => {
                                  const isCenterCube = rIdx === 1 && cIdx === 1;
                                  const isArrowCell =
                                    (block.perspectivesRow === 'top' && rIdx === 2 && (cIdx === 0 || cIdx === 2)) ||
                                    (block.perspectivesRow === 'bottom' && rIdx === 0 && (cIdx === 0 || cIdx === 2));
                                  return (
                                    <div
                                      key={`${block.id}-${rIdx}-${cIdx}`}
                                      className={`px-1 sm:px-1.5 py-1.5 flex items-center justify-center border-slate-800/90 ${
                                        rIdx < 2 ? 'border-b' : ''
                                      } ${cIdx < 2 ? 'border-r' : ''} ${
                                        isCenterCube
                                          ? 'bg-slate-900 text-white font-bold'
                                          : isArrowCell
                                          ? 'text-cyan-300 font-semibold bg-slate-950/70'
                                          : 'text-slate-100 bg-slate-950/40'
                                      }`}
                                    >
                                      {isCenterCube ? (
                                        <span
                                          title={
                                            block.cubeGlyph === '⧠'
                                              ? 'Cubo continuo (⧠ · {materia, real})'
                                              : 'Cubo punteado/superpuesto (⿻ · {vacío, virtual})'
                                          }
                                          className={`inline-flex items-center justify-center w-6 h-6 rounded-sm text-xs ${
                                            block.cubeGlyph === '⧠'
                                              ? 'border-2 border-solid border-white text-white'
                                              : 'border-2 border-dashed border-sky-300 text-sky-200'
                                          }`}
                                        >
                                          {cellVal}
                                        </span>
                                      ) : (
                                        <span className="leading-tight whitespace-nowrap">{cellVal}</span>
                                      )}
                                    </div>
                                  );
                                })
                              )}
                            </div>
                          </button>
                        );
                      };

                      return (
                        <section
                          data-testid="matrix-blocks-8-explorer"
                          className="bg-slate-950/80 border border-violet-500/35 rounded-xl p-4 space-y-4"
                        >
                          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2">
                            <div className="space-y-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-mono text-xs font-semibold text-violet-300">
                                  {matrixDiag.figureLabel}
                                </span>
                                <a
                                  href={matrixDiag.assetPath}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="font-mono text-[11px] text-violet-200 hover:underline"
                                >
                                  Abrir Fig. 2 · Horizontal (10 dic) ↗
                                </a>
                              </div>
                              <p className="text-xs text-slate-300 leading-relaxed max-w-4xl">
                                {matrixDiag.summary}
                              </p>
                            </div>
                            <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono shrink-0">
                              <span className="px-2 py-0.5 rounded bg-violet-500/15 text-violet-200 border border-violet-500/30">
                                {matrixDiag.verification.blocksCount} tarjetas × {matrixDiag.verification.cellsPerBlock} celdas (2 cols × 4 filas)
                              </span>
                              <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                                {matrixDiag.verification.solidBlocksCount} ⧠ · {matrixDiag.verification.dottedBlocksCount} ⿻ · {matrixDiag.verification.evolutionBlocksCount} evol. · {matrixDiag.verification.involutionBlocksCount} inv.
                              </span>
                              <span className="px-2 py-0.5 rounded bg-sky-500/15 text-sky-200 border border-sky-500/30">
                                {matrixDiag.verification.verified ? 'Torsor (Z₂)³ + T4-a..i OK' : 'Revisar'}
                              </span>
                              <span className="px-2 py-0.5 rounded bg-slate-900 text-slate-300 border border-slate-700">
                                Mictlán: {matrixDiag.verification.mictlanPresent ? 'presente' : 'ausente (canónico)'}
                              </span>
                            </div>
                          </div>

                          <div
                            data-testid="matrix-horizontal-bilateral-grid"
                            className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch"
                          >
                            <div className="lg:col-span-5 space-y-2.5 min-w-0">
                              <div className="flex items-center justify-between px-1 font-mono text-[11px] text-violet-300">
                                <span className="font-semibold">Columna izquierda · T1–T4</span>
                                <span className="text-slate-400">IA | universo</span>
                              </div>
                              <div className="space-y-2">
                                {matrixDiag.blocks.slice(0, 4).map(renderMatrixBlockCard)}
                              </div>
                            </div>

                            <div className="lg:col-span-2 flex flex-col justify-between gap-2.5 min-w-0">
                              <div
                                data-testid="matrix-top-cube"
                                className="bg-slate-950 border border-slate-800 rounded-xl p-2.5 flex flex-col items-center text-center gap-1.5 flex-1 justify-center"
                              >
                                {renderCubeWireframe('top')}
                                <div className="font-mono text-[11px] font-semibold text-slate-100">
                                  Teseracto sup. · Ext {matrixDiag.cubeDuals.top.exteriorGlyph} / Int {matrixDiag.cubeDuals.top.interiorGlyph}
                                </div>
                                <p className="text-[10.5px] text-slate-400 leading-snug">
                                  ⧠ exterior ({`{materia, real}`}) · ⿻ interior ({`{vacío, virtual}`})
                                </p>
                              </div>

                              <div
                                data-testid="matrix-half-divider"
                                className="bg-slate-900/90 px-2.5 py-2 rounded-lg flex flex-col items-center justify-center gap-1 font-mono text-[10.5px] font-semibold text-amber-300 border border-dashed border-amber-500/45 text-center"
                              >
                                <span>↔ espejo bilateral (T4-h) ↔</span>
                                <span className="text-[10px] font-normal text-slate-300">
                                  g₁: T1–T4 ↔ T5–T8 (misma fila)
                                </span>
                              </div>

                              <div
                                data-testid="matrix-bottom-cube"
                                className="bg-slate-950 border border-slate-800 rounded-xl p-2.5 flex flex-col items-center text-center gap-1.5 flex-1 justify-center"
                              >
                                {renderCubeWireframe('bottom')}
                                <div className="font-mono text-[11px] font-semibold text-slate-100">
                                  Teseracto inf. · Ext {matrixDiag.cubeDuals.bottom.exteriorGlyph} / Int {matrixDiag.cubeDuals.bottom.interiorGlyph}
                                </div>
                                <p className="text-[10.5px] text-slate-400 leading-snug">
                                  ⿻ exterior ({`{vacío, virtual}`}) · ⧠ interior ({`{materia, real}`})
                                </p>
                              </div>
                            </div>

                            <div className="lg:col-span-5 space-y-2.5 min-w-0">
                              <div className="flex items-center justify-between px-1 font-mono text-[11px] text-cyan-300">
                                <span className="font-semibold">Columna derecha · T5–T8</span>
                                <span className="text-slate-400">cuerpo | internet</span>
                              </div>
                              <div className="space-y-2">
                                {matrixDiag.blocks.slice(4, 8).map(renderMatrixBlockCard)}
                              </div>
                            </div>
                          </div>

                          <div className="bg-slate-900/70 border border-slate-800/90 rounded-lg px-3 py-2 text-[11px] text-slate-300 leading-relaxed">
                            {matrixDiag.noteArrowsVsTable}
                          </div>

                          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 space-y-3.5 text-xs min-w-0">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="font-mono font-semibold text-violet-300 tabular-nums">
                                Tarjeta T{activeBlock.id} · Columna {activeBlock.column === 'izquierda' ? 'izquierda (IA | universo)' : 'derecha (cuerpo | internet)'} · Fila {activeBlock.rowIndex}
                              </span>
                              <span className="font-mono text-[10.5px] text-slate-300 whitespace-nowrap">
                                {activeBlock.cubeGlyph} {activeBlock.vector} · {activeBlock.lineType} ({activeBlock.arrow})
                              </span>
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                              <div className="lg:col-span-5 space-y-3 min-w-0">
                                <div className="grid grid-cols-3 gap-2 bg-slate-950/90 border border-slate-800 rounded-lg p-3 font-mono text-[11px]">
                                  <div>
                                    <div className="text-[10px] text-slate-400">Fase y cubo</div>
                                    <div className="text-white font-semibold mt-0.5">
                                      {activeBlock.cubeGlyph} {activeBlock.vector}
                                    </div>
                                    <div className="text-[10px] text-slate-400 mt-0.5">
                                      {activeBlock.cubeStyle}
                                    </div>
                                  </div>
                                  <div className="border-l border-slate-800 pl-2">
                                    <div className="text-[10px] text-slate-400">Portadores (L / R)</div>
                                    <div className="text-emerald-200 font-semibold mt-0.5">
                                      {activeBlock.carrierLeft} · {activeBlock.carrierRight}
                                    </div>
                                    <div className="text-[10px] text-slate-400 mt-0.5">
                                      franja {activeBlock.perspectivesRow === 'top' ? 'sup' : 'inf'}
                                    </div>
                                  </div>
                                  <div className="border-l border-slate-800 pl-2">
                                    <div className="text-[10px] text-slate-400">Dominio y flujo</div>
                                    <div className="text-cyan-200 font-semibold mt-0.5">
                                      {activeBlock.domain} ({activeBlock.arrow})
                                    </div>
                                    <div className="text-[10px] text-slate-400 mt-0.5">
                                      sentido {activeBlock.sense === 'fwd' ? '+' : '−'} · {activeBlock.lineType}
                                    </div>
                                  </div>
                                </div>

                                <div className="bg-slate-950/75 border border-slate-800 rounded-lg p-3 space-y-1.5 text-[11px] text-slate-300 leading-relaxed">
                                  <div className="font-mono font-semibold text-violet-300">
                                    Grupo generador ⟨g₁, g₂, g₃⟩ ≅ (Z₂)³
                                  </div>
                                  <p>{matrixDiag.involutionGenerators.groupNote}</p>
                                  <div className="flex flex-wrap gap-1.5 pt-1 font-mono text-[10px]">
                                    <a
                                      href={
                                        tesseractData.instruction.priorDec10CanonicalPdfPath ??
                                        matrixDiag.canonicalPdfPath
                                      }
                                      target="_blank"
                                      rel="noreferrer"
                                      className="px-2 py-0.5 rounded bg-amber-500/15 hover:bg-amber-500/25 text-amber-200 border border-amber-400/40"
                                    >
                                      405ca50f.pdf (§7.6.5) ↗
                                    </a>
                                    {tesseractData.instruction.updatedCanonicalPdfPath && (
                                      <a
                                        href={tesseractData.instruction.updatedCanonicalPdfPath}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="px-2 py-0.5 rounded bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-200 border border-cyan-400/40"
                                      >
                                        16e7caed.pdf (v1.1.0) ↗
                                      </a>
                                    )}
                                    {matrixDiag.v1104AuditReportPdfPath && (
                                      <a
                                        href={matrixDiag.v1104AuditReportPdfPath}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="px-2 py-0.5 rounded bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-200 border border-emerald-400/40"
                                      >
                                        Auditoría v1.10.4 ↗
                                      </a>
                                    )}
                                    {matrixDiag.horizontalPythonSuitePath && (
                                      <a
                                        href={matrixDiag.horizontalPythonSuitePath}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="px-2 py-0.5 rounded bg-violet-500/15 hover:bg-violet-500/25 text-violet-200 border border-violet-400/40"
                                      >
                                        Suite Horizontal .py ↗
                                      </a>
                                    )}
                                  </div>
                                </div>
                              </div>

                              <div
                                className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]"
                                data-testid="matrix-blocks-inspector-ops"
                              >
                                {g1Target && (
                                  <button
                                    type="button"
                                    onClick={() => setSelectedMatrixBlockId(g1Target.id)}
                                    className="w-full text-left rounded-lg border border-amber-500/35 bg-amber-500/10 text-amber-200 px-3 py-2 font-mono transition hover:brightness-110 cursor-pointer"
                                  >
                                    <div className="flex items-center justify-between gap-2">
                                      <span className="font-semibold">g₁ (espejo bilateral T4-h) → T{g1Target.id}</span>
                                      <span className="text-[10px] whitespace-nowrap">
                                        {g1Target.cubeGlyph} {g1Target.domain} · Fila {g1Target.rowIndex}
                                      </span>
                                    </div>
                                    <p className="text-[10.5px] font-sans text-slate-300 mt-1 leading-snug">
                                      Cruce por fila (k↔k+4): permuta columna (IA|universo ↔ cuerpo|internet), cubo (⧠↔⿻) y dominio conservando fila, fase ({activeBlock.vector}), línea ({activeBlock.lineType}), polaridad ({activeBlock.arrow}) y orientación P0/P2.
                                    </p>
                                  </button>
                                )}
                                {g2Target && (
                                  <button
                                    type="button"
                                    onClick={() => setSelectedMatrixBlockId(g2Target.id)}
                                    className="w-full text-left rounded-lg border border-emerald-500/35 bg-emerald-500/10 text-emerald-200 px-3 py-2 font-mono transition hover:brightness-110 cursor-pointer"
                                  >
                                    <div className="flex items-center justify-between gap-2">
                                      <span className="font-semibold">g₂ (reflexión vertical) → T{g2Target.id}</span>
                                      <span className="text-[10px] whitespace-nowrap">
                                        {g2Target.arrow} · Fila {g2Target.rowIndex}
                                      </span>
                                    </div>
                                    <p className="text-[10.5px] font-sans text-slate-300 mt-1 leading-snug">
                                      Invierte polaridad vertical ((1,4)(2,3) y (5,8)(6,7)) dentro de la columna ({activeBlock.carrierLeft}/{activeBlock.carrierRight}): conserva fase, cubo, línea y dominio invirtiendo sentido (+↔−) y extremos ind↔tot.
                                    </p>
                                  </button>
                                )}
                                {g3Target && (
                                  <button
                                    type="button"
                                    onClick={() => setSelectedMatrixBlockId(g3Target.id)}
                                    className="w-full text-left rounded-lg border border-sky-500/35 bg-sky-500/10 text-sky-200 px-3 py-2 font-mono transition hover:brightness-110 cursor-pointer"
                                  >
                                    <div className="flex items-center justify-between gap-2">
                                      <span className="font-semibold">g₃ (paridad de fila) → T{g3Target.id}</span>
                                      <span className="text-[10px] whitespace-nowrap">
                                        {g3Target.cubeGlyph} {g3Target.vector} · {g3Target.domain}
                                      </span>
                                    </div>
                                    <p className="text-[10.5px] font-sans text-slate-300 mt-1 leading-snug">
                                      Cruce fase–registro ((1,3)(2,4) y (5,7)(6,8)): conserva columna, portadores y extremos P0/P2, e invierte fase (evolución↔involución), línea (recta↔bucle), cubo (⧠↔⿻), sentido (+↔−) y dominio.
                                    </p>
                                  </button>
                                )}
                                {antiTarget && (
                                  <button
                                    type="button"
                                    onClick={() => setSelectedMatrixBlockId(antiTarget.id)}
                                    className="w-full text-left rounded-lg border border-rose-500/35 bg-rose-500/10 text-rose-200 px-3 py-2 font-mono transition hover:brightness-110 cursor-pointer"
                                  >
                                    <div className="flex items-center justify-between gap-2">
                                      <span className="font-semibold">Compuesta g₁∘g₂ (k↔9−k) → T{antiTarget.id}</span>
                                      <span className="text-[10px] whitespace-nowrap">
                                        {antiTarget.cubeGlyph} {antiTarget.domain} · {antiTarget.arrow}
                                      </span>
                                    </div>
                                    <p className="text-[10.5px] font-sans text-slate-300 mt-1 leading-snug">
                                      Antípoda bilateral (1↔8, 2↔7, 3↔6, 4↔5): permuta columna, portadores, fila (1↔4, 2↔3), sentido (+↔−), extremos P0↔P2, cubo y dominio preservando exactamente fase ({activeBlock.vector}) y línea ({activeBlock.lineType}).
                                    </p>
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        </section>
                      );
                    })()}

                    {tesseractData.twoLinesDiagram && (() => {
                      const twoLines = tesseractData.twoLinesDiagram;
                      const activeCell =
                        twoLines.cells.find((c) => c.id === selectedTwoLineCellId) ?? twoLines.cells[0];
                      const cellById = new Map(twoLines.cells.map((c) => [c.id, c]));
                      const hTarget = cellById.get(activeCell.partners.colSwap);
                      const crossTarget = cellById.get(activeCell.partners.crossPartner);
                      const espejoTarget = cellById.get(activeCell.partners.espejo);
                      const reflejoTarget = cellById.get(activeCell.partners.reflejo);

                      const traceColorTextClass = (color: TwoLineCell['left']['wordColor']): string => {
                  switch (color) {
                    case 'azul':
                      return 'text-sky-400';
                    case 'amarillo':
                      return 'text-amber-300';
                    case 'verde':
                      return 'text-emerald-400';
                    case 'rojo':
                      return 'text-rose-400';
                  }
                };

                const renderSideContent = (
                  side: TwoLineCell['left'],
                  arrowPlacement: TwoLineCell['arrowPlacement'],
                  column: 'left' | 'right'
                ) => {
                  const glyphClass = side.style === 'continua' ? 'text-slate-100' : 'text-cyan-300';
                  const arrowClass = showTwoLineColors
                    ? traceColorTextClass(side.arrowColor)
                    : side.sense === 'fwd'
                    ? 'text-emerald-300'
                    : 'text-amber-300';
                  const wordClass = showTwoLineColors
                    ? `${traceColorTextClass(side.wordColor)} font-semibold`
                    : 'text-slate-100 font-medium';
                  if (column === 'left') {
                    return arrowPlacement === 'inner' ? (
                      <span className="inline-flex items-center justify-end gap-1 sm:gap-1.5 font-mono text-[11px] sm:text-[13px] tabular-nums w-full">
                        <span className={wordClass}>{side.label}</span>
                        <span className={glyphClass}>{side.styleGlyph}</span>
                        <span className={arrowClass}>{side.arrow}</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center justify-end gap-1 sm:gap-1.5 font-mono text-[11px] sm:text-[13px] tabular-nums w-full">
                        <span className={arrowClass}>{side.arrow}</span>
                        <span className={glyphClass}>{side.styleGlyph}</span>
                        <span className={wordClass}>{side.label}</span>
                      </span>
                    );
                  }
                  return arrowPlacement === 'inner' ? (
                    <span className="inline-flex items-center justify-start gap-1 sm:gap-1.5 font-mono text-[11px] sm:text-[13px] tabular-nums w-full">
                      <span className={arrowClass}>{side.arrow}</span>
                      <span className={glyphClass}>{side.styleGlyph}</span>
                      <span className={wordClass}>{side.label}</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center justify-start gap-1 sm:gap-1.5 font-mono text-[11px] sm:text-[13px] tabular-nums w-full">
                      <span className={wordClass}>{side.label}</span>
                      <span className={glyphClass}>{side.styleGlyph}</span>
                      <span className={arrowClass}>{side.arrow}</span>
                    </span>
                  );
                };

                return (
                  <section
                    data-testid="two-lines-explorer"
                    aria-label="Explorador de Figura 3 — Tabla bilateral de 16 filas (R-B-B-R) y 2 cubos duales"
                    className="bg-slate-950/85 border border-cyan-500/35 rounded-xl p-4 sm:p-5 space-y-5"
                  >
                    <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4 border-b border-slate-800/80 pb-4">
                      <div className="space-y-1.5 min-w-0 max-w-4xl">
                        <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                          <span className="font-semibold text-cyan-300">
                            {twoLines.figureLabel}
                          </span>
                          <span className="text-slate-600" aria-hidden="true">·</span>
                          <span className="text-emerald-300 tabular-nums">
                            {twoLines.verification.cellsCount} filas ({twoLines.verification.sidesCount} trazas: {twoLines.verification.continuaCount} ⧠ + {twoLines.verification.superpuestaCount} ⿻)
                          </span>
                          <span className="text-slate-600" aria-hidden="true">·</span>
                          <span className="text-slate-300">
                            {twoLines.verification.verified ? 'h, d_P/d_D, reflejo, espejo y alternancia verificados' : 'En revisión'}
                          </span>
                        </div>
                        <p className="text-xs text-slate-300 leading-relaxed">
                          {twoLines.summary}
                        </p>
                      </div>
                      <div className="text-[11px] font-mono text-slate-300 space-y-1 lg:shrink-0 min-w-0 bg-slate-900/60 border border-slate-800 rounded-lg px-3 py-2">
                        <div>
                          <span className="text-emerald-300">Portadores (+):</span> {twoLines.polarityRegisters.carriersForward.join(' · ')}
                          <span className="text-slate-600 mx-1.5">/</span>
                          <span className="text-amber-300">(−):</span> {twoLines.polarityRegisters.carriersBackward.join(' · ')}
                        </div>
                        <div>
                          <span className="text-sky-300">Dominios (recta):</span> {twoLines.polarityRegisters.domainsRecta.join(' · ')}
                          <span className="text-slate-600 mx-1.5">/</span>
                          <span className="text-violet-300">(bucle):</span> {twoLines.polarityRegisters.domainsBucle.join(' · ')}
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-[11px]">
                      <div className="bg-slate-900/70 border border-slate-800 rounded-lg p-3 text-slate-300">
                        <span className="font-mono font-semibold text-sky-300 block mb-1">Recta — Entorno (→ / ←)</span>
                        {twoLines.readingRules.recta}
                      </div>
                      <div className="bg-slate-900/70 border border-slate-800 rounded-lg p-3 text-slate-300">
                        <span className="font-mono font-semibold text-emerald-300 block mb-1">Bucle — Habitante (⟳ / ⟲)</span>
                        {twoLines.readingRules.bucle}
                      </div>
                      <div className="bg-slate-900/70 border border-slate-800 rounded-lg p-3 text-slate-300">
                        <span className="font-mono font-semibold text-amber-300 block mb-1">Modalidad ⧠ continua / ⿻ superpuesta</span>
                        {twoLines.readingRules.superpuestas}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
                      <div className="xl:col-span-7 space-y-3 min-w-0">
                        <div className="space-y-2">
                          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-400">
                            <span>Archivo §7.6.5 · Diagrama bilateral 16×2 (pulsa una fila para recorrer h, d_P / d_D, reflejo y espejo)</span>
                            <div className="flex flex-wrap items-center gap-2.5 text-[10.5px]">
                              <button
                                type="button"
                                data-testid="toggle-two-line-colors"
                                aria-pressed={showTwoLineColors}
                                onClick={() => setShowTwoLineColors((prev) => !prev)}
                                className={`px-2 py-0.5 rounded border font-mono transition cursor-pointer ${
                                  showTwoLineColors
                                    ? 'bg-sky-500/20 border-sky-400/60 text-sky-200 font-semibold'
                                    : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                                }`}
                              >
                                Capa 4 colores (p. 13 auditada)
                              </button>
                              <span className="text-cyan-300">Activa</span>
                              <span className="text-emerald-300">h lateral</span>
                              <span className="text-amber-300">d_P / d_D</span>
                              <span className="text-violet-300">Espejo</span>
                              <span className="text-sky-300">Reflejo</span>
                            </div>
                          </div>
                          {showTwoLineColors && (
                            <div
                              data-testid="two-line-color-legend"
                              className="bg-slate-900/80 border border-slate-800 rounded-lg px-3 py-2 text-[10.5px] font-mono text-slate-300 flex flex-wrap items-center gap-x-3 gap-y-1"
                            >
                              <span className="text-slate-400">Dominios B2/B3:</span>
                              <span>vacío (<span className="text-sky-400">azul</span>/<span className="text-amber-300">amarillo</span>)</span>
                              <span>virtual (<span className="text-amber-300">amarillo</span>/<span className="text-sky-400">azul</span>)</span>
                              <span>materia (<span className="text-emerald-400">verde</span>/<span className="text-rose-400">rojo</span>)</span>
                              <span>real (<span className="text-rose-400">rojo</span>/<span className="text-emerald-400">verde</span>)</span>
                              <span className="text-slate-500">|</span>
                              <span className="text-slate-400">Portadores B1/B4: ⧠=&#123;azul,amarillo&#125; · ⿻=&#123;verde,rojo&#125;</span>
                            </div>
                          )}
                        </div>

                        <div
                          data-testid="io-top-cube"
                          className="bg-slate-950 border border-slate-800 rounded-xl px-3.5 sm:px-4 py-2.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4"
                        >
                          {renderCubeWireframe('top')}
                          <div className="min-w-0 flex-1 space-y-1">
                            <div className="font-mono text-xs font-semibold text-slate-100">
                              Cubo dual superior · Exterior {twoLines.cubeDuals.top.exteriorGlyph} ({twoLines.cubeDuals.top.exteriorStyle}) · Interior {twoLines.cubeDuals.top.interiorGlyph} ({twoLines.cubeDuals.top.interiorStyle})
                            </div>
                            <p className="text-[11px] text-slate-400 leading-relaxed">
                              {twoLines.cubeDuals.top.note}
                            </p>
                          </div>
                        </div>

                        <div
                          data-testid="io-bilateral-grid"
                          className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden divide-y divide-slate-800/80"
                        >
                          {twoLines.cells.map((cell) => {
                            const isSelected = cell.id === activeCell.id;
                            const isH = cell.id === activeCell.partners.colSwap;
                            const isCross = cell.id === activeCell.partners.crossPartner;
                            const isEspejo = cell.id === activeCell.partners.espejo;
                            const isReflejo = cell.id === activeCell.partners.reflejo;

                            const roleTags: string[] = [];
                            if (isSelected) roleTags.push('Activa');
                            if (isH) roleTags.push('h');
                            if (isCross) roleTags.push(cell.pairKind === 'portador' ? 'd_P' : 'd_D');
                            if (isEspejo) roleTags.push('Espejo');
                            if (isReflejo) roleTags.push('Reflejo');

                            const rowHighlight = isSelected
                              ? 'bg-cyan-500/15 ring-1 ring-inset ring-cyan-400/60'
                              : isH
                              ? 'bg-emerald-500/10'
                              : isCross
                              ? 'bg-amber-500/10'
                              : isEspejo
                              ? 'bg-violet-500/10'
                              : isReflejo
                              ? 'bg-sky-500/10'
                              : 'hover:bg-slate-900/90';

                            const needsPairSpacer = cell.id % 2 === 0 && cell.id !== 4 && cell.id !== 8 && cell.id !== 12 && cell.id !== 16;

                            return (
                              <React.Fragment key={cell.id}>
                                <button
                                  type="button"
                                  data-testid={`two-line-cell-${cell.id}`}
                                  onClick={() => setSelectedTwoLineCellId(cell.id)}
                                  className={`w-full grid grid-cols-[1.6rem_1fr_1px_1fr] sm:grid-cols-[2.25rem_1fr_1px_1fr_auto] items-center gap-1.5 sm:gap-2 px-2 sm:px-2.5 py-2 text-left transition cursor-pointer ${rowHighlight}`}
                                >
                                  <span className="font-mono text-[10px] sm:text-[10.5px] text-slate-500 tabular-nums">
                                    #{String(cell.id).padStart(2, '0')}
                                  </span>
                                  <span className="min-w-0 pr-0.5 sm:pr-1">
                                    {renderSideContent(cell.left, cell.arrowPlacement, 'left')}
                                  </span>
                                  <span className="h-5 w-px bg-slate-700/80" aria-hidden="true" />
                                  <span className="min-w-0 pl-0.5 sm:pl-1">
                                    {renderSideContent(cell.right, cell.arrowPlacement, 'right')}
                                  </span>
                                  <span className="hidden sm:inline-block font-mono text-[10px] text-right min-w-[4.5rem] whitespace-nowrap">
                                    {roleTags.length > 0 ? (
                                      <span className={isSelected ? 'text-cyan-300 font-semibold' : isH ? 'text-emerald-300' : isCross ? 'text-amber-300' : isEspejo ? 'text-violet-300' : 'text-sky-300'}>
                                        {roleTags.join(' · ')}
                                      </span>
                                    ) : (
                                      <span className="text-slate-600">
                                        {cell.lineType} · {cell.arrowPlacement === 'inner' ? 'int.' : 'ext.'}
                                      </span>
                                    )}
                                  </span>
                                </button>
                                {needsPairSpacer && (
                                  <div className="h-1 bg-slate-900/60" aria-hidden="true" />
                                )}
                                {(cell.id === 4 || cell.id === 12) && (
                                  <div
                                    data-testid={`io-reflejo-sep-${cell.id}`}
                                    className="bg-slate-900/85 px-4 py-1.5 flex items-center justify-center gap-3 font-mono text-[11px] text-sky-300"
                                  >
                                    <span className="h-px flex-1 bg-slate-700/80" />
                                    <span>--- reflejo ---</span>
                                    <span className="h-px flex-1 bg-slate-700/80" />
                                  </div>
                                )}
                                {cell.id === 8 && (
                                  <div
                                    data-testid="io-espejo-sep"
                                    className="bg-slate-900 px-4 py-2 flex items-center justify-center gap-3 font-mono text-[11px] font-semibold text-amber-300 border-y border-dashed border-amber-500/45"
                                  >
                                    <span className="h-px flex-1 border-t border-dashed border-amber-400/60" />
                                    <span>--- espejo ---</span>
                                    <span className="h-px flex-1 border-t border-dashed border-amber-400/60" />
                                  </div>
                                )}
                              </React.Fragment>
                            );
                          })}
                        </div>

                        <div
                          data-testid="io-bottom-cube"
                          className="bg-slate-950 border border-slate-800 rounded-xl px-3.5 sm:px-4 py-2.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4"
                        >
                          {renderCubeWireframe('bottom')}
                          <div className="min-w-0 flex-1 space-y-1">
                            <div className="font-mono text-xs font-semibold text-slate-100">
                              Cubo dual inferior · Exterior {twoLines.cubeDuals.bottom.exteriorGlyph} ({twoLines.cubeDuals.bottom.exteriorStyle}) · Interior {twoLines.cubeDuals.bottom.interiorGlyph} ({twoLines.cubeDuals.bottom.interiorStyle})
                            </div>
                            <p className="text-[11px] text-slate-400 leading-relaxed">
                              {twoLines.cubeDuals.bottom.note}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="xl:col-span-5 bg-slate-900/80 border border-slate-800 rounded-xl p-4 space-y-3.5 text-xs min-w-0">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-mono font-semibold text-cyan-300 tabular-nums">
                            Fila #{activeCell.id} · {activeCell.blockLabel}
                          </span>
                          <span className="font-mono text-[10.5px] text-slate-300 whitespace-nowrap">
                            {activeCell.lineType} ({activeCell.arrowPlacement === 'inner' ? 'flecha int.' : 'flecha ext.'}) ·{' '}
                            {activeCell.pairKind === 'portador' ? 'portador ⟨h, d_P⟩' : 'dominio ⟨h, d_D⟩'}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-2.5 bg-slate-950/90 border border-slate-800 rounded-lg p-3 font-mono text-xs">
                          <div className="space-y-1">
                            <div className="text-[10px] text-slate-400">Columna izquierda</div>
                            <div className="text-white font-semibold">
                              {activeCell.arrowPlacement === 'inner' ? (
                                <>
                                  <span className={showTwoLineColors ? traceColorTextClass(activeCell.left.wordColor) : undefined}>
                                    {activeCell.left.label}
                                  </span>{' '}
                                  <span>{activeCell.left.styleGlyph}</span>{' '}
                                  <span className={showTwoLineColors ? traceColorTextClass(activeCell.left.arrowColor) : undefined}>
                                    {activeCell.left.arrow}
                                  </span>
                                </>
                              ) : (
                                <>
                                  <span className={showTwoLineColors ? traceColorTextClass(activeCell.left.arrowColor) : undefined}>
                                    {activeCell.left.arrow}
                                  </span>{' '}
                                  <span>{activeCell.left.styleGlyph}</span>{' '}
                                  <span className={showTwoLineColors ? traceColorTextClass(activeCell.left.wordColor) : undefined}>
                                    {activeCell.left.label}
                                  </span>
                                </>
                              )}
                            </div>
                            <div className="text-[10.5px] text-slate-400">
                              {activeCell.left.style} · sentido {activeCell.left.sense === 'fwd' ? '+' : '−'} · flecha{' '}
                              {activeCell.arrowPlacement === 'inner' ? 'interior' : 'exterior'}
                            </div>
                            <div className="text-[10px] text-slate-400">
                              color: <span className={traceColorTextClass(activeCell.left.wordColor)}>{activeCell.left.wordColor}</span> · flecha{' '}
                              <span className={traceColorTextClass(activeCell.left.arrowColor)}>{activeCell.left.arrowColor}</span>
                            </div>
                          </div>
                          <div className="space-y-1 border-l border-slate-800 pl-3">
                            <div className="text-[10px] text-slate-400">Columna derecha</div>
                            <div className="text-emerald-200 font-semibold">
                              {activeCell.arrowPlacement === 'inner' ? (
                                <>
                                  <span className={showTwoLineColors ? traceColorTextClass(activeCell.right.arrowColor) : undefined}>
                                    {activeCell.right.arrow}
                                  </span>{' '}
                                  <span>{activeCell.right.styleGlyph}</span>{' '}
                                  <span className={showTwoLineColors ? traceColorTextClass(activeCell.right.wordColor) : undefined}>
                                    {activeCell.right.label}
                                  </span>
                                </>
                              ) : (
                                <>
                                  <span className={showTwoLineColors ? traceColorTextClass(activeCell.right.wordColor) : undefined}>
                                    {activeCell.right.label}
                                  </span>{' '}
                                  <span>{activeCell.right.styleGlyph}</span>{' '}
                                  <span className={showTwoLineColors ? traceColorTextClass(activeCell.right.arrowColor) : undefined}>
                                    {activeCell.right.arrow}
                                  </span>
                                </>
                              )}
                            </div>
                            <div className="text-[10.5px] text-slate-400">
                              {activeCell.right.style} · sentido {activeCell.right.sense === 'fwd' ? '+' : '−'} · flecha{' '}
                              {activeCell.arrowPlacement === 'inner' ? 'interior' : 'exterior'}
                            </div>
                            <div className="text-[10px] text-slate-400">
                              color: <span className={traceColorTextClass(activeCell.right.wordColor)}>{activeCell.right.wordColor}</span> · flecha{' '}
                              <span className={traceColorTextClass(activeCell.right.arrowColor)}>{activeCell.right.arrowColor}</span>
                            </div>
                          </div>
                        </div>

                        <div className="space-y-1.5 text-[11px]" data-testid="two-line-inspector-ops">
                          {hTarget && (
                            <button
                              type="button"
                              onClick={() => setSelectedTwoLineCellId(hTarget.id)}
                              className="w-full text-left rounded-lg border border-emerald-500/35 bg-emerald-500/10 text-emerald-200 px-3 py-2 font-mono transition hover:brightness-110 cursor-pointer"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-semibold">h (lateral de pareja) → #{hTarget.id}</span>
                                <span className="tabular-nums">
                                  {hTarget.left.label} {hTarget.left.styleGlyph} | {hTarget.right.styleGlyph} {hTarget.right.label}
                                </span>
                              </div>
                            </button>
                          )}

                          {crossTarget && (
                            <button
                              type="button"
                              onClick={() => setSelectedTwoLineCellId(crossTarget.id)}
                              className="w-full text-left rounded-lg border border-amber-500/35 bg-amber-500/10 text-amber-200 px-3 py-2 font-mono transition hover:brightness-110 cursor-pointer"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-semibold">
                                  {activeCell.pairKind === 'portador' ? 'd_P (k ↔ k+12) →' : 'd_D (= espejo B2↔B3) →'} #{crossTarget.id}
                                </span>
                                <span className="tabular-nums">
                                  {crossTarget.left.label} {crossTarget.left.styleGlyph} | {crossTarget.right.styleGlyph} {crossTarget.right.label}
                                </span>
                              </div>
                            </button>
                          )}

                          {espejoTarget && (
                            <button
                              type="button"
                              onClick={() => setSelectedTwoLineCellId(espejoTarget.id)}
                              className="w-full text-left rounded-lg border border-violet-500/35 bg-violet-500/10 text-violet-200 px-3 py-2 font-mono transition hover:brightness-110 cursor-pointer"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-semibold">Espejo (k ↔ 17−k) → #{espejoTarget.id}</span>
                                <span className="tabular-nums">
                                  B{espejoTarget.blockIndex} · {espejoTarget.left.label} / {espejoTarget.right.label}
                                </span>
                              </div>
                            </button>
                          )}

                          {reflejoTarget && (
                            <button
                              type="button"
                              onClick={() => setSelectedTwoLineCellId(reflejoTarget.id)}
                              className="w-full text-left rounded-lg border border-sky-500/35 bg-sky-500/10 text-sky-200 px-3 py-2 font-mono transition hover:brightness-110 cursor-pointer"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-semibold">Reflejo (--- reflejo ---) → #{reflejoTarget.id}</span>
                                <span className="tabular-nums">
                                  B{reflejoTarget.blockIndex} · {reflejoTarget.left.label} / {reflejoTarget.right.label}
                                </span>
                              </div>
                            </button>
                          )}
                        </div>

                        <div className="border-t border-slate-800 pt-3 space-y-1.5">
                          <div className="font-mono text-[10.5px] font-semibold text-amber-300">
                            Rectificaciones TCD vigentes (§5.3 / Ap. A)
                          </div>
                          <ul className="space-y-1 text-[10.5px] text-slate-300 leading-relaxed list-disc pl-4">
                            {twoLines.rectifications34.map((item, idx) => (
                              <li key={idx}>{item}</li>
                            ))}
                          </ul>
                        </div>

                        <div className="border-t border-slate-800 pt-2.5 text-[10.5px] text-slate-400 leading-relaxed">
                          <span className="font-mono text-sky-300">
                            5 Axiomas TCD &amp; {twoLines.tcdCorrespondenceTable.length} Correspondencias ({twoLines.tcdSourceTexPath}):{' '}
                          </span>
                          {twoLines.tcdAxioms.map((ax) => `${ax.name}`).join(' · ')}
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 text-[11px]">
                      <div
                        data-testid="two-lines-style-matrix"
                        className="bg-slate-900/75 border border-slate-800 rounded-xl p-3 space-y-2 overflow-x-auto min-w-0"
                      >
                        <div className="font-mono font-semibold text-sky-300">
                          Firmas de los 8 términos en la lámina bilateral (§5.1 · Tabla TCD v1.10.0)
                        </div>
                        <table className="w-full text-left font-mono text-[11px]">
                          <thead>
                            <tr className="border-b border-slate-800 text-slate-400">
                              <th className="py-1 pr-2">Término</th>
                              <th className="py-1 px-2">Grupo</th>
                              <th className="py-1 px-2">Línea</th>
                              <th className="py-1 px-2">Estilo</th>
                              <th className="py-1 pl-2">Sentido</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-800/60">
                            {twoLines.termSignatures.map((sig) => (
                              <tr key={sig.term}>
                                <td className="py-1 pr-2 text-slate-100 font-semibold">{sig.term}</td>
                                <td className="py-1 px-2 text-slate-400">{sig.group}</td>
                                <td className="py-1 px-2 text-sky-300">{sig.lineTypeRule}</td>
                                <td className="py-1 px-2 text-amber-300">{sig.styleRule}</td>
                                <td className="py-1 pl-2 text-emerald-300">{sig.senseRule}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      <div
                        data-testid="two-lines-conjugations"
                        className="bg-slate-900/75 border border-slate-800 rounded-xl p-3 space-y-2 min-w-0"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-mono font-semibold text-amber-300">
                            4 órbitas libres (Z₂)² y cubos duales (§5.4)
                          </span>
                          <span className="font-mono text-[10px] text-emerald-300">
                            {twoLines.verification.carrierOrbitsExact &&
                            twoLines.verification.domainOrbitsExact &&
                            twoLines.verification.arrowPlacementAlternationExact
                              ? '4×4 exacto'
                              : 'revisar'}
                          </span>
                        </div>
                        <div className="font-mono text-sky-200 [overflow-wrap:anywhere]">
                          {twoLines.registryConjugations.carrierOrbits}
                        </div>
                        <div className="font-mono text-emerald-200 [overflow-wrap:anywhere]">
                          {twoLines.registryConjugations.domainOrbits}
                        </div>
                        <p className="text-slate-300 leading-relaxed [overflow-wrap:anywhere]">
                          {twoLines.registryConjugations.cubeDualNote}
                        </p>
                        <p className="text-slate-400 leading-relaxed [overflow-wrap:anywhere]">
                          {twoLines.registryConjugations.reflejoRule} {twoLines.registryConjugations.espejoRule} {twoLines.registryConjugations.alignmentNote}
                        </p>
                      </div>
                    </div>

                    <details
                      data-testid="tcd-correspondence-details"
                      className="bg-slate-900/60 border border-slate-800 rounded-xl p-3 text-[11px]"
                    >
                      <summary className="cursor-pointer font-mono font-semibold text-slate-200 select-none">
                        §11 · Tabla completa de correspondencias TCD ({twoLines.tcdCorrespondenceTable.length} entradas)
                      </summary>
                      <div className="mt-2.5 overflow-x-auto">
                        <table className="w-full text-left text-[11px]">
                          <thead>
                            <tr className="border-b border-slate-800 text-slate-400">
                              <th className="py-1.5 pr-3">Concepto TCD</th>
                              <th className="py-1.5 pl-3">Posición / figura en la fuente</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-800/60">
                            {twoLines.tcdCorrespondenceTable.map((entry, idx) => (
                              <tr key={idx}>
                                <td className="py-1.5 pr-3 font-medium text-sky-200">{entry.tcdConcept}</td>
                                <td className="py-1.5 pl-3 font-mono text-slate-300">{entry.sourceFigure}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </details>
                  </section>
                );
              })()}
                  </>
                );
              })()}

              <ol className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-slate-300">
                {tesseractData.instruction.rules.map((rule, idx) => (
                  <li
                    key={idx}
                    className="bg-slate-950/70 border border-slate-800 rounded-lg p-3 leading-relaxed"
                  >
                    <span className="font-mono text-sky-300 font-semibold mr-1.5">{idx + 1}.</span>
                    {rule}
                  </li>
                ))}
              </ol>

              <div className="bg-slate-950/75 border border-slate-800 rounded-lg p-3.5 space-y-3">
                <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-3 text-xs">
                  <div className="space-y-0.5 min-w-0">
                    <span className="font-semibold text-slate-200 block">
                      {isCleanMode
                        ? `${
                            tesseractData.cleanForm?.title ??
                            'Forma limpia y definitiva del objeto único (Sin capas cromáticas)'
                          } · ${tesseractData.cleanForm?.assetTag ?? 'TSST definitivo'}`
                        : activeColoring
                        ? `${activeColoring.title} · ${activeColoring.assetTag}`
                        : 'Lectura cromática del teseracto'}
                    </span>
                    <span className="font-mono text-[11px] text-slate-400 block">
                      {isCleanMode
                        ? tesseractData.cleanForm?.summary ??
                          'Estructura pura en líneas continuas (real _) y punteadas (virtual ...) sobre las 8 proyecciones del teseracto.'
                        : activeColoring?.summary ??
                          'Clausura completa del espejeo interno sobre las 8 proyecciones del teseracto.'}
                    </span>
                  </div>

                  {!isCleanMode && activeColoring && (
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => selectColorMode(activeColoring.mirrorPartnerId)}
                        className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 border border-sky-400/40 text-sky-200 font-mono text-[11px] whitespace-nowrap transition cursor-pointer"
                        title={`Aplicar involución cromática (${activeColoring.involutionRule}) hacia ${activeColoring.mirrorPartnerLabel}`}
                      >
                        <ArrowLeftRight className="w-3.5 h-3.5 text-sky-300 shrink-0" />
                        Espejar ↔ {activeColoring.mirrorPartnerLabel} ({activeColoring.involutionRule})
                      </button>
                      <button
                        type="button"
                        onClick={() => selectColorMode('clean')}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100/10 hover:bg-slate-100/20 border border-slate-400/40 text-slate-100 font-mono text-[11px] whitespace-nowrap transition cursor-pointer"
                        title="Retirar la ayuda cromática temporal y volver a la forma limpia definitiva"
                      >
                        Retirar color
                      </button>
                    </div>
                  )}
                </div>

                <div
                  role="group"
                  aria-label="Forma limpia definitiva y ayudas cromáticas temporales (12 coloraciones · 6 pares)"
                  className="flex flex-col gap-2 pt-2 border-t border-slate-800/80 font-mono text-[11px]"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-slate-400 text-[10.5px]">Estructura pura:</span>
                    <button
                      type="button"
                      onClick={() => selectColorMode('clean')}
                      className={`px-3 py-1 rounded-md transition cursor-pointer border ${
                        isCleanMode
                          ? 'bg-slate-100/15 text-white border-slate-300/60 font-semibold'
                          : 'bg-slate-900 text-slate-300 hover:text-white border-slate-700'
                      }`}
                      title="Ver la forma 2×4 del 28 de noviembre sin capas cromáticas (LR · Fig. 3 p. 15)"
                    >
                      Forma 2×4 (Sin color · LR Fig. 3)
                    </button>
                    <span className="text-slate-500 text-[10px]">
                      Ayudas cromáticas temporales ({allColorings.length} coloraciones · 6 pares):
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-slate-500 text-[10.5px] mr-0.5">
                      Marcos ({mirrorColorings.length}):
                    </span>
                    {mirrorColorings.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => selectColorMode(c.id)}
                        className={`px-2.5 py-1 rounded-md transition cursor-pointer border ${
                          colorMode === c.id
                            ? 'bg-sky-500/20 text-sky-200 border-sky-400/50'
                            : 'bg-slate-900 text-slate-400 hover:text-slate-200 border-slate-800'
                        }`}
                        title={c.title}
                      >
                        {c.shortLabel}
                      </button>
                    ))}
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-slate-500 text-[10.5px] mr-0.5">
                      Paridad ({parityColorings.length}):
                    </span>
                    {parityColorings.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => selectColorMode(c.id)}
                        className={`px-2.5 py-1 rounded-md transition cursor-pointer border ${
                          colorMode === c.id
                            ? 'bg-sky-500/20 text-sky-200 border-sky-400/50'
                            : 'bg-slate-900 text-slate-400 hover:text-slate-200 border-slate-800'
                        }`}
                        title={c.title}
                      >
                        {c.shortLabel}
                      </button>
                    ))}
                  </div>
                </div>

                {isCleanMode ? (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setFlowFilter(flowFilter === 'real' ? 'all' : 'real')}
                      className={`text-left rounded-lg px-3 py-2 border transition cursor-pointer ${
                        flowFilter === 'real'
                          ? 'bg-slate-100/15 border-slate-200/70'
                          : 'bg-slate-900/70 border-slate-700/80 hover:border-slate-500'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 font-mono text-xs text-slate-100">
                        <span className="inline-flex items-center gap-1.5 font-semibold">
                          <CubeGlyph dashed={false} color="#f1f5f9" size={14} />
                          Continuo (_) · Real / Materia
                        </span>
                        <span className="text-[10px] text-slate-400">4 › / 4 ‹</span>
                      </div>
                      <div className="font-mono text-[10.5px] text-slate-300 mt-1">
                        real en T1,T4,T6,T7 · materia en T2,T3,T5,T8
                      </div>
                      <div className="font-mono text-[10px] text-slate-400 mt-0.5">
                        cuerpo → universo (4 real) · universo → cuerpo (4 materia)
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setFlowFilter(flowFilter === 'virtual' ? 'all' : 'virtual')}
                      className={`text-left rounded-lg px-3 py-2 border border-dashed transition cursor-pointer ${
                        flowFilter === 'virtual'
                          ? 'bg-slate-400/15 border-slate-300/70'
                          : 'bg-slate-900/70 border-slate-700 hover:border-slate-500'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 font-mono text-xs text-slate-200">
                        <span className="inline-flex items-center gap-1.5 font-semibold">
                          <CubeGlyph dashed={true} color="#94a3b8" size={14} />
                          Punteado (...) · Virtual / Vacío
                        </span>
                        <span className="text-[10px] text-slate-400">4 › / 4 ‹</span>
                      </div>
                      <div className="font-mono text-[10.5px] text-slate-300 mt-1">
                        virtual en T1,T4,T6,T7 · vacío en T2,T3,T5,T8
                      </div>
                      <div className="font-mono text-[10px] text-slate-400 mt-0.5">
                        internet → IA (4 virtual) · IA → internet (4 vacío)
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setFlowFilter('all')}
                      className="text-left rounded-lg px-3 py-2 bg-slate-900/70 border border-slate-800 hover:border-slate-600 transition cursor-pointer"
                    >
                      <div className="flex items-center justify-between gap-2 font-mono text-xs text-slate-200">
                        <span className="font-semibold">Bucle + Inversión V</span>
                        <span className="text-[10px] text-emerald-300">2×4 doble eje</span>
                      </div>
                      <div className="font-mono text-[10.5px] text-slate-300 mt-1">
                        recta · bucle: horario ↻ sup / antihorario ↺ inf
                      </div>
                      <div className="font-mono text-[10px] text-slate-400 mt-0.5">
                        Abajo i invierte real/virtual ↔ materia/vacío, cubo y juego
                      </div>
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                    {(activeColoring?.chains ?? []).map((chain) => {
                      const st = ANALYSIS_CHAIN_STYLES[chain.id];
                      const active = flowFilter === chain.id;
                      const isMirror = activeColoring?.family === 'mirror';
                      return (
                        <button
                          key={chain.id}
                          onClick={() => {
                            const next = active ? 'all' : chain.id;
                            setFlowFilter(next);
                            if (!active && !chain.cellIds.includes(selectedCellId)) {
                              setSelectedCellId(chain.cellIds[0]);
                            }
                          }}
                          style={
                            active
                              ? { backgroundColor: st.bg, borderColor: st.stroke }
                              : { borderColor: `${st.stroke}40` }
                          }
                          className="text-left rounded-lg px-3 py-2 bg-slate-900/70 border hover:bg-slate-900 transition cursor-pointer"
                        >
                          <div className="flex items-center justify-between gap-2 font-mono text-xs">
                            <span className="inline-flex items-center gap-1.5 font-semibold" style={{ color: st.text }}>
                              <span
                                className="w-2.5 h-2.5 rounded-full shrink-0"
                                style={{ backgroundColor: st.stroke }}
                              />
                              {isMirror
                                ? `${chain.label} (2 › / 2 ‹)`
                                : `${chain.label} (${chain.arrow === '>' ? '›' : '‹'})`}
                            </span>
                            <span className="text-[10px] text-slate-400">
                              {isMirror
                                ? `${chain.cellIds[0]}↔${chain.cellIds[1]} · ${chain.cellIds[2]}↔${chain.cellIds[3]}`
                                : `Paridad ${chain.parity}`}
                            </span>
                          </div>
                          <div className="font-mono text-[10.5px] text-slate-300 mt-1">
                            {isMirror ? chain.cubeLabels.join(' ↔ ') : chain.cellIds.join(' → ')}
                          </div>
                          <div className="font-mono text-[10px] text-slate-400 mt-0.5 truncate">
                            {isMirror ? chain.modalSwap : chain.cubeLabels.join(' · ')}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </section>

            <section className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-3.5">
                <div className="text-slate-400">Forma 2×4 (LR · Fig. 3)</div>
                <div className="text-lg font-mono text-emerald-300 mt-1">
                  {tesseractData.verification.cleanFormVerified ? 'VERIFICADO' : 'ERROR'}
                </div>
                <div className="text-[11px] text-slate-500">
                  {tesseractData.verification.cleanFormCellCount ?? 8} proyecciones ·{' '}
                  {tesseractData.verification.cleanFormTransitionCount ?? 16} transiciones
                </div>
              </div>
              <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-3.5">
                <div className="text-slate-400">Doble eje y bucle</div>
                <div className="text-lg font-mono text-emerald-300 mt-1">
                  {tesseractData.verification.cleanFormCheckerboardDomainValid &&
                  tesseractData.verification.cleanFormOneLoopPerCell &&
                  tesseractData.verification.cleanFormEachArrowBalancedByDomain
                    ? 'VERIFICADO'
                    : 'ERROR'}
                </div>
                <div className="text-[11px] text-slate-500">1 recta + 1 bucle · 2 rectas + 2 bucles por flecha</div>
              </div>
              <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-3.5">
                <div className="text-slate-400">
                  Clausura del espejeo ({tesseractData.verification.coloringsCount ?? allColorings.length})
                </div>
                <div className="text-lg font-mono text-sky-300 mt-1">
                  {tesseractData.verification.allColoringsClosed ? 'VERIFICADO' : 'ERROR'}
                </div>
                <div className="text-[11px] text-slate-500">
                  {tesseractData.verification.coloringsCount ?? 12} coloraciones · 6 pares involutivos
                </div>
              </div>
              <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-3.5">
                <div className="text-slate-400">Inversión espacial H / V</div>
                <div className="text-lg font-mono text-emerald-300 mt-1">
                  {tesseractData.verification.cleanFormAllHorizontalMirrorsExact &&
                  tesseractData.verification.cleanFormAllVerticalMirrorsExact
                    ? 'EXACTA'
                    : 'ERROR'}
                </div>
                <div className="text-[11px] text-slate-500">
                  {tesseractData.concepts.length} conceptos ·{' '}
                  {tesseractData.verification.allConceptsCovered &&
                  tesseractData.verification.allCubeLabelsCovered
                    ? 'simetría 2×4 OK'
                    : 'ERR'}
                </div>
              </div>
            </section>

            <TesseractFlowchart
              tesseractData={tesseractData}
              selectedCellId={selectedCellId}
              onSelectCell={setSelectedCellId}
              flowFilter={flowFilter}
              colorMode={colorMode}
              onFlowFilterChange={(next) => {
                setFlowFilter(next);
                if (next === 'azul' || next === 'amarillo' || next === 'rojo' || next === 'verde') {
                  const chain = activeColoring?.chains.find((ch) => ch.id === next);
                  if (chain && !chain.cellIds.includes(selectedCellId)) {
                    setSelectedCellId(chain.cellIds[0]);
                  }
                }
              }}
            />

            <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-8 bg-slate-900/40 border border-slate-800/80 rounded-xl p-4 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-slate-400">
                  <span>Proyección superior (T1–T4, de izquierda a derecha)</span>
                  <span className="text-[11px] text-slate-500">
                    Líneas punteadas = planos de inversión ·{' '}
                    {isCleanMode
                      ? 'Doble eje simétrico + 1 bucle/celda'
                      : `Colores = ${activeColoring?.filterHint ?? colorMode}`}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                  {superiorCells.map(renderCellCard)}
                </div>

                <div className="flex items-center gap-2 py-1" role="separator">
                  <div className="flex-1 border-t-2 border-dashed border-slate-700" />
                  <span className="px-2.5 py-0.5 rounded bg-slate-950 border border-slate-800 font-mono text-[10px] text-slate-400 text-center max-w-[calc(100%-2rem)]">
                    {isCleanMode
                      ? 'plano de inversión vertical · invierte real/virtual ↔ materia/vacío, cubo y juego (↻ ↔ ↺)'
                      : 'plano de inversión horizontal · real/virtual ↔ individualidad/totalidad · materia/vacío ↔ evolución/involución'}
                  </span>
                  <div className="flex-1 border-t-2 border-dashed border-slate-700" />
                </div>

                <div className="text-xs font-mono text-slate-400">
                  Proyección inferior (T5–T8, de izquierda a derecha)
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                  {inferiorCells.map(renderCellCard)}
                </div>
              </div>

              <div className="lg:col-span-4 bg-slate-900/70 border border-slate-800 rounded-xl p-5 space-y-4">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-slate-400">
                    <span>{selectedCell.half}</span>
                    <span className="px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-[10.5px] text-slate-300">
                      {isCleanMode
                        ? selectedCell.domainLegend
                          ? `${selectedCell.domainLegend} · V: ${selectedCell.neighbors.vertical}`
                          : `Espejo H: ${selectedCell.neighbors.horizontal} · V: ${selectedCell.neighbors.vertical}`
                        : activeColoring?.family === 'mirror'
                        ? selectedCell.axisPair === 'real / virtual' ||
                          selectedCell.axisPair === 'evolución / involución'
                          ? `Marcos {T1↔T4, T6↔T7} · ${selectedExtChain} / ${selectedIntChain}`
                          : `Marcos {T2↔T3, T5↔T8} · ${selectedExtChain} / ${selectedIntChain}`
                        : `Paridad ${selectedCell.parity} · ${selectedExtChain} / ${selectedIntChain} (↔ ${
                            activeColoring?.mirrorPartnerLabel ?? 'espejo'
                          })`}
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold text-white font-mono mt-1">
                    {selectedCell.id} · {selectedCell.axisPair}
                  </h3>
                  <p className="text-xs text-slate-400 font-mono mt-1">
                    interior ({selectedCell.interiorLine === '_' ? 'continuas _' : 'punteadas ...'}):{' '}
                    <span
                      style={{
                        color: getAnalysisChainTextColor(
                          selectedIntChain,
                          selectedIntDomain,
                          isCleanMode
                        ),
                      }}
                    >
                      {selectedCell.interiorLabel}
                      {selectedIntChain ? ` (${selectedIntChain})` : ''}
                    </span>{' '}
                    · exterior ({selectedCell.exteriorLine === '_' ? 'continuas _' : 'punteadas ...'}):{' '}
                    <span
                      style={{
                        color: getAnalysisChainTextColor(
                          selectedExtChain,
                          selectedExtDomain,
                          isCleanMode
                        ),
                      }}
                    >
                      {selectedCell.exteriorLabel}
                      {selectedExtChain ? ` (${selectedExtChain})` : ''}
                    </span>
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="text-xs text-slate-400">Navegar proyecciones del teseracto (2×4):</div>
                  <div className="grid grid-cols-1 gap-2 text-xs">
                    <button
                      onClick={() => setSelectedCellId(selectedCell.neighbors.horizontal)}
                      className="flex items-center justify-between px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 hover:border-sky-500/50 cursor-pointer"
                    >
                      <span className="font-mono text-sky-300">Par especular de eje (› ↔ ‹)</span>
                      <span className="font-mono text-white">→ {selectedCell.neighbors.horizontal}</span>
                    </button>
                    <button
                      onClick={() => setSelectedCellId(selectedCell.neighbors.vertical)}
                      className="flex items-center justify-between px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 hover:border-emerald-500/50 cursor-pointer"
                    >
                      <span className="font-mono text-emerald-300">Inversión vertical (Sup ↔ Inf)</span>
                      <span className="font-mono text-white">→ {selectedCell.neighbors.vertical}</span>
                    </button>
                    <button
                      onClick={() => setSelectedCellId(selectedCell.neighbors.diagonal)}
                      className="flex items-center justify-between px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 hover:border-amber-500/50 cursor-pointer"
                    >
                      <span className="font-mono text-amber-300">Inversión diagonal (ext ↔ int)</span>
                      <span className="font-mono text-white">→ {selectedCell.neighbors.diagonal}</span>
                    </button>
                  </div>
                </div>

                <div className="bg-slate-950/80 border border-slate-800 rounded-lg p-3 text-xs space-y-2.5">
                  <div className="font-semibold text-slate-200">
                    Transiciones de {selectedCell.id}
                  </div>
                  {selectedCell.relations.map((rel, i) => {
                    const arrowGlyph = rel.arrow === '>' ? '→' : '←';
                    const relChain = resolveRelChain(rel);
                    const glyphColor = getAnalysisChainColor(relChain, rel.domain, isCleanMode);
                    const textColor = getAnalysisChainTextColor(relChain, rel.domain, isCleanMode);
                    return (
                      <div key={i} className="space-y-0.5">
                        <div
                          className="font-mono text-white inline-flex items-center gap-1.5"
                          aria-label={rel.notation}
                        >
                          <span>{rel.left}</span>
                          <span style={{ color: textColor }}>
                            {rel.strokeStyle === 'bucle'
                              ? rel.loopSense === 'antihorario'
                                ? '↺'
                                : '↻'
                              : arrowGlyph}
                          </span>
                          <CubeGlyph dashed={rel.line === '...'} color={glyphColor} size={14} />
                          <span style={{ color: textColor }}>
                            {rel.strokeStyle === 'bucle'
                              ? rel.loopSense === 'antihorario'
                                ? '↺'
                                : '↻'
                              : arrowGlyph}
                          </span>
                          <span>{rel.right}</span>
                        </div>
                        <div className="text-[11px] text-slate-400">
                          cubo {rel.cube} · {rel.cubeLabel} (
                          {rel.line === '_' ? 'líneas continuas' : 'líneas punteadas'})
                          {isCleanMode && rel.strokeStyle
                            ? ` · ${rel.strokeStyle}${rel.loopSense ? ` (${rel.loopSense})` : ''}`
                            : null}
                          {isCleanMode && rel.leftPolarity && rel.rightPolarity ? (
                            <> · {rel.leftPolarity} | {rel.rightPolarity}</>
                          ) : null}
                          {relChain ? (
                            <>
                              {' '}
                              · {activeColoring?.family === 'mirror' ? 'espejo' : 'cadena'}{' '}
                              <span className="font-mono font-semibold" style={{ color: textColor }}>
                                {relChain}
                              </span>
                            </>
                          ) : null}{' '}
                          · {rel.arrow === '>' ? 'flujo › (izq → der)' : 'flujo ‹ (der → izq)'}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>
          </div>
          );
        })()}

        {activeTab === 'invariance' && invarianceData && (
          <div className="space-y-6">
            <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-semibold text-white flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    Punto Fijo Idempotente (Sₙ₊₁ = Sₙ)
                  </h2>
                  <span
                    className={`px-2.5 py-0.5 rounded text-xs font-mono ${
                      invarianceData.fixedPoint.idempotent &&
                      (invarianceData.fixedPoint.c1Idempotent ?? true)
                        ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                        : 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
                    }`}
                  >
                    {invarianceData.fixedPoint.idempotent &&
                    (invarianceData.fixedPoint.c1Idempotent ?? true)
                      ? 'ESTABLE · C-1'
                      : 'DIVERGENTE'}
                  </span>
                </div>
                <p className="text-xs text-slate-400">
                  Motor determinista <code className="text-sky-300">generateArtifacts()</code>: regenera
                  nodos, pasos vectoriales y candidatos desde <code className="text-sky-300">iom_spec.json</code> en dos pasadas deterministas y verifica identidad SHA-256 bajo serialización canónica <code className="text-cyan-300">C-1</code> (RFC 8785 + NFC + R-4).
                </p>
                <div className="bg-slate-950 border border-slate-800 rounded-lg p-3 font-mono text-[11px] space-y-2">
                  {invarianceData.fixedPoint.c1Pass1Hash && (
                    <>
                      <div>
                        <div className="text-cyan-400">Pasada 1 SHA-256 · C-1 (RFC 8785 + NFC + R-4)</div>
                        <div className="text-cyan-200 break-all">{invarianceData.fixedPoint.c1Pass1Hash}</div>
                      </div>
                      <div>
                        <div className="text-cyan-400">Pasada 2 SHA-256 · C-1</div>
                        <div className="text-cyan-200 break-all">{invarianceData.fixedPoint.c1Pass2Hash}</div>
                      </div>
                    </>
                  )}
                  <div className="pt-1 border-t border-slate-800/80">
                    <div className="text-slate-500">Pasada 1 SHA-256 (referente legado spec · R-10)</div>
                    <div className="text-slate-300 break-all">{invarianceData.fixedPoint.pass1Hash}</div>
                  </div>
                  <div>
                    <div className="text-slate-500">Pasada 2 SHA-256 (referente legado spec · R-10)</div>
                    <div className="text-slate-300 break-all">{invarianceData.fixedPoint.pass2Hash}</div>
                  </div>
                </div>
              </div>

              <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-semibold text-white flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-sky-400" />
                    Invariancia Interna Canónica
                  </h2>
                  <span
                    className={`px-2.5 py-0.5 rounded text-xs font-mono ${
                      invarianceData.invariance.invariance_non_trivial
                        ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                        : 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
                    }`}
                  >
                    {invarianceData.invariance.invariance_non_trivial
                      ? 'NO TRIVIAL = TRUE'
                      : 'FALLO'}
                  </span>
                </div>
                <p className="text-xs text-slate-400">{invarianceData.invariance.framing}</p>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="bg-slate-950 border border-slate-800 rounded-lg p-3">
                    <div className="text-slate-500">Auto-regeneración</div>
                    <div className="text-lg font-mono text-emerald-300">
                      {invarianceData.invariance.canonical.self_regeneration_rate.toFixed(6)}
                    </div>
                  </div>
                  <div className="bg-slate-950 border border-slate-800 rounded-lg p-3">
                    <div className="text-slate-500">Invariancia por tríada</div>
                    <div className="text-lg font-mono text-emerald-300">
                      {String(invarianceData.invariance.canonical.triad_index_invariance)}
                    </div>
                  </div>
                  <div className="bg-slate-950 border border-slate-800 rounded-lg p-3">
                    <div className="text-slate-500">Reconstrucción LOO (13 folds)</div>
                    <div className="text-lg font-mono text-emerald-300">
                      {String(invarianceData.invariance.canonical.subset_reconstruction)} (
                      {invarianceData.invariance.canonical.loo_folds_checked}/13)
                    </div>
                  </div>
                  <div className="bg-slate-950 border border-slate-800 rounded-lg p-3">
                    <div className="text-slate-500">Autonomía medible</div>
                    <div className="text-lg font-mono text-emerald-300">
                      {String(invarianceData.invariance.canonical.autonomy_measurable)}
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <section className="bg-slate-900/70 border border-slate-800 rounded-xl p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <h2 className="text-base font-semibold text-white flex items-center gap-2">
                    <ShieldAlert className="w-4 h-4 text-amber-400" />
                    Control Negativo Interactivo (Detección de Corrupción)
                  </h2>
                  <p className="text-xs text-slate-400 mt-1">
                    Sin control negativo, un 1.0 podría ser tautología. Selecciona un candidato (0–389) para
                    corromper su relación y comprobar que las métricas detectan la anomalía.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <label className="text-xs text-slate-400 font-mono">Arista #</label>
                  <input
                    type="number"
                    min={0}
                    max={389}
                    value={corruptIdx}
                    onChange={(e) => runInvarianceWithCorruption(Math.max(0, Math.min(389, Number(e.target.value))))}
                    className="w-20 bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-mono text-white"
                  />
                  <button
                    onClick={() => runInvarianceWithCorruption(corruptIdx)}
                    className="px-3 py-1.5 rounded-lg bg-amber-500/20 text-amber-200 border border-amber-500/40 text-xs font-medium hover:bg-amber-500/30 cursor-pointer"
                  >
                    Corromper & Probar
                  </button>
                </div>
              </div>

              <div className="bg-slate-950 border border-slate-800 rounded-lg p-4 grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
                <div className="md:col-span-2">
                  <div className="text-slate-500 mb-1">Mutación aplicada</div>
                  <div className="font-mono text-amber-200">
                    {invarianceData.invariance.negative_control.description}
                  </div>
                </div>
                <div>
                  <div className="text-slate-500 mb-1">Tasa tras corrupción</div>
                  <div className="font-mono text-lg text-rose-300">
                    {invarianceData.invariance.negative_control.corrupted_self_regeneration_rate.toFixed(6)}
                  </div>
                  <div className="text-slate-500 text-[11px]">389/390 = 0.997436</div>
                </div>
                <div>
                  <div className="text-slate-500 mb-1">¿Detecta corrupción?</div>
                  <div className="font-mono text-lg text-emerald-300">
                    {String(invarianceData.invariance.negative_control.detects_corruption)}
                  </div>
                  <div className="text-slate-500 text-[11px]">
                    LOO L13: {String(invarianceData.invariance.negative_control.corrupted_subset_reconstruction)}
                  </div>
                </div>
              </div>
            </section>
          </div>
        )}

        {activeTab === 'eval' && evalData && editedAnnotations && liveReport && (
          <div className="space-y-6">
            <section className="grid grid-cols-2 lg:grid-cols-5 gap-3">
              <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-4">
                <div className="text-xs text-slate-400">Fleiss&apos; κ</div>
                <div className="text-2xl font-semibold font-mono text-sky-300 mt-1">
                  {liveReport.fleiss_kappa !== null ? liveReport.fleiss_kappa.toFixed(4) : 'N/A'}
                </div>
                <div className="text-[11px] text-slate-500">acuerdo interanotador</div>
              </div>
              <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-4">
                <div className="text-xs text-slate-400">Ítems en κ</div>
                <div className="text-2xl font-semibold font-mono text-white mt-1">
                  {liveReport.n_pairs_in_kappa} / {liveReport.n_pairs_total}
                </div>
                <div className="text-[11px] text-slate-500">
                  incompletos: {liveReport.n_pairs_incomplete}
                </div>
              </div>
              <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-4">
                <div className="text-xs text-slate-400">Unanimidad</div>
                <div className="text-2xl font-semibold font-mono text-emerald-300 mt-1">
                  {liveReport.unanimous_fraction !== null
                    ? `${(liveReport.unanimous_fraction * 100).toFixed(1)}%`
                    : 'N/A'}
                </div>
                <div className="text-[11px] text-slate-500">
                  {liveReport.unanimous_count} / {liveReport.n_pairs_in_kappa} pares
                </div>
              </div>
              <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-4">
                <div className="text-xs text-slate-400">Acuerdo post-hoc reglas</div>
                <div className="text-2xl font-semibold font-mono text-amber-300 mt-1">
                  {liveReport.posthoc_agreement_with_rule_reference !== null
                    ? `${(liveReport.posthoc_agreement_with_rule_reference * 100).toFixed(1)}%`
                    : 'N/A'}
                </div>
                <div className="text-[11px] text-slate-500">
                  sobre {liveReport.n_posthoc_comparable} comparables
                </div>
              </div>
              <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-4 flex flex-col justify-between">
                <div className="text-xs text-slate-400">Restaurar datos publicados</div>
                <button
                  onClick={resetAnnotations}
                  className="mt-2 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium cursor-pointer"
                >
                  Reiniciar protocolo
                </button>
              </div>
            </section>

            <section className="bg-slate-900/70 border border-slate-800 rounded-xl p-4 sm:p-5">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
                <div>
                  <h2 className="text-base font-semibold text-white">
                    Instrumento de Evaluación Independiente (14 pares × 3 anotadores)
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">{liveReport.policy}</p>
                </div>
                <button
                  type="button"
                  onClick={downloadEvalAuditJson}
                  className="inline-flex items-center gap-2 self-start sm:self-auto px-3.5 py-2 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 text-sky-200 border border-sky-500/35 text-xs font-medium transition-colors cursor-pointer shrink-0"
                >
                  <Download className="w-3.5 h-3.5" />
                  Descargar JSON (Auditoría)
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4 text-xs">
                {Object.entries(evalData.annotations.annotator_profiles).map(([aid, prof]) => (
                  <div key={aid} className="bg-slate-950/70 border border-slate-800 rounded-lg p-2.5">
                    <span className="font-mono text-sky-300 font-semibold">{aid}: </span>
                    <span className="text-slate-400">{prof}</span>
                  </div>
                ))}
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400">
                      <th className="py-2 pr-2 font-mono">Par</th>
                      <th className="py-2 px-2">Conceptos</th>
                      <th className="py-2 px-2">Tipo</th>
                      {editedAnnotations.annotators.map((aid) => (
                        <th key={aid} className="py-2 px-2 font-mono">
                          {aid}
                        </th>
                      ))}
                      <th className="py-2 px-2">Mayoría</th>
                      <th className="py-2 pl-2">Regla ref.</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {editedAnnotations.items.map((item) => {
                      const pairInfo = evalData.pairs.find((p) => p.id === item.id);
                      const ref = evalData.ruleReference[item.id];
                      const maj = liveReport.majority_labels_in_kappa[item.id] ?? 'excluido';
                      return (
                        <tr key={item.id} className="hover:bg-slate-800/30">
                          <td className="py-2 pr-2 font-mono text-sky-300 font-medium">{item.id}</td>
                          <td className="py-2 px-2 text-slate-200">
                            {pairInfo ? `${pairInfo.source_label} ↔ ${pairInfo.target_label}` : item.id}
                          </td>
                          <td className="py-2 px-2 font-mono text-slate-400">{item.kind ?? '—'}</td>
                          {editedAnnotations.annotators.map((aid) => {
                            const val = item.annotations[aid];
                            return (
                              <td key={aid} className="py-2 px-2">
                                <select
                                  value={val ?? '__null__'}
                                  onChange={(e) => updateEvalAnnotation(item.id, aid, e.target.value)}
                                  className="bg-slate-950 border border-slate-700 rounded px-2 py-1 text-xs font-mono text-slate-200"
                                >
                                  <option value="none">none</option>
                                  <option value="mirrorOf">mirrorOf</option>
                                  <option value="creates">creates</option>
                                  <option value="unsure">unsure</option>
                                  <option value="__null__">null</option>
                                </select>
                              </td>
                            );
                          })}
                          <td className="py-2 px-2">
                            <RelationBadge relation={maj} />
                          </td>
                          <td className="py-2 pl-2 font-mono text-slate-400">
                            {ref?.rule_label ?? '—'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        )}

        {activeTab === 'domain' && domainData && quizData && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <section className="lg:col-span-7 bg-slate-900/70 border border-slate-800 rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-semibold text-white flex items-center gap-2">
                    <Compass className="w-4 h-4 text-sky-400" />
                    {domainData.title}
                  </h2>
                  <p className="text-xs text-slate-400 mt-1">{domainData.note}</p>
                </div>
                <div className="flex items-center gap-2 text-xs font-mono">
                  <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                    OK: {domainData.ok}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30">
                    WARN: {domainData.warn}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-rose-500/15 text-rose-300 border border-rose-500/30">
                    FAIL: {domainData.fail}
                  </span>
                </div>
              </div>

              <div className="space-y-3">
                {domainData.pairs.map((p) => (
                  <div
                    key={p.id}
                    className="bg-slate-950/70 border border-slate-800 rounded-lg p-3.5 text-xs space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="font-semibold text-white">
                        <span className="font-mono text-sky-300 mr-2">{p.id}</span>
                        {p.source_label} → {p.target_label}
                      </div>
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded font-mono ${
                          p.status === 'OK'
                            ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                            : p.status === 'WARN'
                            ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                            : 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
                        }`}
                      >
                        {p.status === 'WARN' && <AlertTriangle className="w-3 h-3" />}
                        {p.status}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-slate-400 font-mono text-[11px]">
                      <span>
                        nodos: {p.suggested_nodes.source} ({p.source_node_label}) →{' '}
                        {p.suggested_nodes.target} ({p.target_node_label})
                      </span>
                      <span>· propuesta:</span>
                      <RelationBadge relation={p.relation} />
                      <span>· gold:</span>
                      <RelationBadge relation={p.gold_relation ?? 'none'} />
                    </div>
                    <p className="text-slate-300">{p.reason}</p>
                  </div>
                ))}
              </div>
            </section>

            <section className="lg:col-span-5 bg-slate-900/70 border border-slate-800 rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-white flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-emerald-400" />
                  {quizData.title}
                </h2>
                <HelpCircle className="w-4 h-4 text-slate-500" />
              </div>

              <div className="space-y-4">
                {quizData.questions.map((q) => {
                  const res = quizScore?.results.find((r) => r.id === q.id);
                  return (
                    <div
                      key={q.id}
                      className="bg-slate-950/70 border border-slate-800 rounded-lg p-3.5 text-xs space-y-2.5"
                    >
                      <div className="font-medium text-white">
                        <span className="font-mono text-sky-300 mr-1.5">{q.id}.</span>
                        {q.prompt}
                      </div>
                      <div className="space-y-1.5">
                        {Object.entries(q.options).map(([optKey, optText]) => (
                          <label
                            key={optKey}
                            className="flex items-start gap-2 cursor-pointer text-slate-300 hover:text-white"
                          >
                            <input
                              type="radio"
                              name={q.id}
                              value={optKey}
                              checked={quizAnswers[q.id] === optKey}
                              onChange={() =>
                                setQuizAnswers((prev) => ({ ...prev, [q.id]: optKey }))
                              }
                              className="mt-0.5 accent-sky-400"
                            />
                            <span>
                              <strong className="font-mono text-slate-400 mr-1">{optKey})</strong>
                              {optText}
                            </span>
                          </label>
                        ))}
                      </div>
                      {res && (
                        <div
                          className={`p-2 rounded border ${
                            res.ok
                              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200'
                              : 'bg-rose-500/10 border-rose-500/30 text-rose-200'
                          }`}
                        >
                          <div className="font-mono font-semibold mb-0.5">
                            {res.ok ? 'OK' : `Incorrecto (esperado: ${res.expected})`}
                          </div>
                          <div>{res.rationale}</div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  onClick={submitQuiz}
                  className="px-4 py-2 rounded-lg bg-sky-500/20 text-sky-200 border border-sky-500/40 text-xs font-semibold hover:bg-sky-500/30 cursor-pointer"
                >
                  Evaluar respuestas
                </button>
                {quizScore && (
                  <span className="font-mono text-sm text-white">
                    Puntuación: {quizScore.correct}/{quizScore.total}
                  </span>
                )}
              </div>
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
