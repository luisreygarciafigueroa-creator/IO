import { sha256Hex } from './sha256.ts';
import { sha256C1Hex } from './canonicalC1.ts';
import { readNodeJsonFile, readNodeTextFile } from './nodeRuntime.ts';
import type {
  AnalysisChainColor,
  TesseractColoringChainSpec,
  TesseractColoringFamily,
  TesseractColoringId,
  TesseractColoringSpec,
  TesseractColorMode,
} from './tesseractFlowGraph.ts';

export type {
  AnalysisChainColor,
  TesseractColoringChainSpec,
  TesseractColoringFamily,
  TesseractColoringSpec,
  TesseractColorMode,
} from './tesseractFlowGraph.ts';

import {
  evaluatePairRule,
  parseNodeId,
  ruleLabel,
  type RelationLabel,
} from './formalRules.ts';

export { evaluatePairRule, parseNodeId, ruleLabel };
export type { RelationLabel };
export type EvalLabel = RelationLabel | 'unsure';

export interface IomSpec {
  schema_version: string;
  spec_version: string;
  title: string;
  source_date: string;
  source_note: string;
  triad_index_range: { min: number; max: number };
  positions: {
    indices: number[];
    adv_labels: string[];
    ret_labels: string[];
    perspectives: string[];
    note: string;
  };
  perspectives: string[];
  five_perspectives: Array<{
    id: string;
    label: string;
    index: number;
    kind: string;
    description: string;
  }>;
  perspective_labels: Record<string, string>;
  phases: Record<'adv' | 'ret', { label: string; direction: string; arrow: string }>;
  triads: {
    index_base: number;
    adv: string[][];
    ret: string[][];
    note: string;
  };
  vectors: Array<{
    name: string;
    phase: 'adv' | 'ret';
    labels: string[];
    axis_positions: number[];
    arrow: string;
  }>;
  creation_rules: Array<{
    source_phase: 'adv' | 'ret';
    source_positions: number[];
    target_phase: 'adv' | 'ret';
    target_positions: number[];
  }>;
  expanded_categories: Record<string, string[]>;
  migrations: Array<{
    from_version: string;
    to_version: string;
    description: string;
    date: string;
  }>;
  purpose: {
    id: string;
    label: string;
    definition: string;
    criterion: string;
    chain: string[];
    perspective_roles: Record<string, string>;
    note: string;
  };
}

export interface TriadNode {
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

export interface VectorStep {
  step_id: string;
  vector: string;
  phase: 'adv' | 'ret';
  step_index: number;
  axis_position: number;
  label: string;
  arrow: string;
}

export interface RelationCandidate {
  triad_index: number;
  source: string;
  target: string;
  relation: RelationLabel;
}

export interface ExpandedCategoryItem {
  id: string;
  level: number;
  label: string;
}

export interface GeneratedArtifacts {
  nodes: TriadNode[];
  vectorSteps: VectorStep[];
  relationCandidates: RelationCandidate[];
  expandedCategories: ExpandedCategoryItem[];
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
    c1Pass1Hash: string;
    c1Pass2Hash: string;
    c1Idempotent: boolean;
    specVersion: string;
  };
}

function readJsonFile<T>(relPath: string): T {
  return readNodeJsonFile<T>(relPath);
}

export function parseCsvRows(content: string): Array<Record<string, string>> {
  const lines = content.trim().split(/\r?\n/);
  if (lines.length === 0) return [];
  const parseLine = (line: string): string[] => {
    const out: string[] = [];
    let current = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i += 1) {
      const ch = line[i];
      if (ch === '"') {
        if (inQuotes && line[i + 1] === '"') {
          current += '"';
          i += 1;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (ch === ',' && !inQuotes) {
        out.push(current);
        current = '';
      } else {
        current += ch;
      }
    }
    out.push(current);
    return out;
  };

  const headers = parseLine(lines[0]);
  return lines.slice(1).map((line) => {
    const vals = parseLine(line);
    const row: Record<string, string> = {};
    headers.forEach((h, idx) => {
      row[h] = vals[idx] ?? '';
    });
    return row;
  });
}

export function loadSpec(): IomSpec {
  return readJsonFile<IomSpec>('data/iom_spec.json');
}

function buildOnce(spec: IomSpec): Omit<GeneratedArtifacts, 'fixedPoint'> {
  const indexBase = spec.triads.index_base ?? 1;
  const advRows = spec.triads.adv;
  const retRows = spec.triads.ret;
  const nTriads = advRows.length;
  const positionNamesAdv = ['→', '0', '→'];
  const positionNamesRet = ['←', '0', '←'];
  const perspectiveNames = spec.positions.perspectives;

  const nodes: TriadNode[] = [];
  for (const phase of ['adv', 'ret'] as const) {
    const rows = phase === 'adv' ? advRows : retRows;
    const direction = spec.phases[phase].direction;
    const displayLabels = phase === 'adv' ? spec.positions.adv_labels : spec.positions.ret_labels;
    const posNames = phase === 'adv' ? positionNamesAdv : positionNamesRet;

    rows.forEach((labels, rowIndex) => {
      const triadIdx = indexBase + rowIndex;
      const triadTag = `T${String(triadIdx).padStart(2, '0')}`;
      labels.forEach((label, posIdx) => {
        nodes.push({
          node_id: `${triadTag}_${phase}_P${posIdx}`,
          triad_index: triadIdx,
          phase,
          direction,
          position_index: posIdx,
          position: posNames[posIdx],
          display_label: displayLabels[posIdx],
          perspective: perspectiveNames[posIdx],
          label,
        });
      });
    });
  }

  const relationLookup = new Map<string, RelationLabel>();
  for (let rowIndex = 0; rowIndex < nTriads; rowIndex += 1) {
    const triadIdx = indexBase + rowIndex;
    const triadTag = `T${String(triadIdx).padStart(2, '0')}`;
    for (let posIdx = 0; posIdx < 3; posIdx += 1) {
      const adv = `${triadTag}_adv_P${posIdx}`;
      const ret = `${triadTag}_ret_P${2 - posIdx}`;
      relationLookup.set(`${adv}->${ret}`, 'mirrorOf');
      relationLookup.set(`${ret}->${adv}`, 'mirrorOf');
    }
    for (const rule of spec.creation_rules) {
      for (const sPos of rule.source_positions) {
        for (const tPos of rule.target_positions) {
          const src = `${triadTag}_${rule.source_phase}_P${sPos}`;
          const tgt = `${triadTag}_${rule.target_phase}_P${tPos}`;
          relationLookup.set(`${src}->${tgt}`, 'creates');
        }
      }
    }
  }

  const relationCandidates: RelationCandidate[] = [];
  let mirrorDirected = 0;
  let createsDirected = 0;
  let noneDirected = 0;

  for (let rowIndex = 0; rowIndex < nTriads; rowIndex += 1) {
    const triadIdx = indexBase + rowIndex;
    const triadTag = `T${String(triadIdx).padStart(2, '0')}`;
    const ids: string[] = [];
    for (const phase of ['adv', 'ret'] as const) {
      for (let pos = 0; pos < 3; pos += 1) {
        ids.push(`${triadTag}_${phase}_P${pos}`);
      }
    }
    for (const source of ids) {
      for (const target of ids) {
        if (source === target) continue;
        const relation = relationLookup.get(`${source}->${target}`) ?? 'none';
        if (relation === 'mirrorOf') mirrorDirected += 1;
        else if (relation === 'creates') createsDirected += 1;
        else noneDirected += 1;
        relationCandidates.push({
          triad_index: triadIdx,
          source,
          target,
          relation,
        });
      }
    }
  }

  const vectorSteps: VectorStep[] = [];
  for (const vec of spec.vectors) {
    vec.labels.forEach((label, stepIdx) => {
      vectorSteps.push({
        step_id: `vector_${vec.name.toLowerCase()}_${vec.phase}_${stepIdx}`,
        vector: vec.name,
        phase: vec.phase,
        step_index: stepIdx,
        axis_position: vec.axis_positions[stepIdx],
        label,
        arrow: vec.arrow,
      });
    });
  }

  const expandedCategories: ExpandedCategoryItem[] = [];
  for (const [level, labels] of Object.entries(spec.expanded_categories)) {
    labels.forEach((label, idx) => {
      expandedCategories.push({
        id: `expanded_L${level}_${String(idx + 1).padStart(2, '0')}`,
        level: Number(level),
        label,
      });
    });
  }

  return {
    nodes,
    vectorSteps,
    relationCandidates,
    expandedCategories,
    counts: {
      triads: nTriads,
      nodes: nodes.length,
      mirrorDirected,
      createsDirected,
      noneDirected,
      totalCandidates: relationCandidates.length,
      vectorSteps: vectorSteps.length,
      expandedCategories: expandedCategories.length,
      partitionValid:
        mirrorDirected + createsDirected + noneDirected === 390 &&
        nodes.length === 78 &&
        vectorSteps.length === 20 &&
        mirrorDirected === 78 &&
        createsDirected === 104 &&
        noneDirected === 208,
    },
  };
}

export function generateArtifacts(spec: IomSpec = loadSpec()): GeneratedArtifacts {
  const pass1 = buildOnce(spec);
  const pass2 = buildOnce(spec);
  const hash1 = sha256Hex(JSON.stringify(pass1));
  const hash2 = sha256Hex(JSON.stringify(pass2));
  const c1Hash1 = sha256C1Hex(pass1, {
    discreteIntegersOnly: true,
    excludeDigestFields: true,
  }).hash;
  const c1Hash2 = sha256C1Hex(pass2, {
    discreteIntegersOnly: true,
    excludeDigestFields: true,
  }).hash;

  return {
    ...pass1,
    fixedPoint: {
      pass1Hash: hash1,
      pass2Hash: hash2,
      idempotent: hash1 === hash2,
      c1Pass1Hash: c1Hash1,
      c1Pass2Hash: c1Hash2,
      c1Idempotent: c1Hash1 === c1Hash2,
      specVersion: spec.spec_version,
    },
  };
}



function featureKey(src: string, tgt: string): string {
  const s = parseNodeId(src);
  const t = parseNodeId(tgt);
  return `${s.phase}|${s.pos}|${t.phase}|${t.pos}`;
}

function selfRegenRate(rows: RelationCandidate[]): number {
  let mismatches = 0;
  for (const r of rows) {
    if (ruleLabel(r.source, r.target) !== r.relation) {
      mismatches += 1;
    }
  }
  return 1.0 - mismatches / Math.max(rows.length, 1);
}

function triadInvariant(rows: RelationCandidate[]): boolean {
  const byFeat = new Map<string, Set<string>>();
  for (const r of rows) {
    const key = featureKey(r.source, r.target);
    if (!byFeat.has(key)) byFeat.set(key, new Set());
    byFeat.get(key)!.add(r.relation);
  }
  for (const set of byFeat.values()) {
    if (set.size !== 1) return false;
  }
  return true;
}

function subsetReconstruction(rows: RelationCandidate[]): { passed: boolean; foldsChecked: number } {
  for (let held = 1; held <= 13; held += 1) {
    const train = new Map<string, RelationLabel>();
    const test: Array<[string, RelationLabel]> = [];
    for (const r of rows) {
      const key = featureKey(r.source, r.target);
      if (r.triad_index === held) {
        test.push([key, r.relation]);
      } else {
        train.set(key, r.relation);
      }
    }
    for (const [k, lab] of test) {
      if (train.get(k) !== lab) {
        return { passed: false, foldsChecked: held };
      }
    }
  }
  return { passed: true, foldsChecked: 13 };
}

export function runInvarianceAudit(candidates: RelationCandidate[], corruptCandidateIndex?: number) {
  const regen = selfRegenRate(candidates);
  const inv = triadInvariant(candidates);
  const subset = subsetReconstruction(candidates);

  const corrupted = candidates.map((r) => ({ ...r }));
  let corruptedTarget: { index: number; source: string; target: string; original: RelationLabel } | null = null;

  if (typeof corruptCandidateIndex === 'number' && corrupted[corruptCandidateIndex]) {
    const targetRow = corrupted[corruptCandidateIndex];
    corruptedTarget = {
      index: corruptCandidateIndex,
      source: targetRow.source,
      target: targetRow.target,
      original: targetRow.relation,
    };
    targetRow.relation = targetRow.relation === 'none' ? 'mirrorOf' : 'none';
  } else {
    for (let i = 0; i < corrupted.length; i += 1) {
      if (corrupted[i].relation === 'mirrorOf') {
        corruptedTarget = {
          index: i,
          source: corrupted[i].source,
          target: corrupted[i].target,
          original: corrupted[i].relation,
        };
        corrupted[i].relation = 'none';
        break;
      }
    }
  }

  const corruptedRegen = selfRegenRate(corrupted);
  const corruptedInvariant = triadInvariant(corrupted);
  const corruptedSubset = subsetReconstruction(corrupted);
  const negativeControlDetects = corruptedRegen < 1.0;

  const autonomy = regen === 1.0 && inv && subset.passed;
  const nonTrivial = autonomy && negativeControlDetects;

  return {
    framing:
      'Invariancia no trivial: el grafo canónico regenera 1.0; un grafo con una arista corrupta debe fallar el control negativo.',
    canonical: {
      self_regeneration_rate: Number(regen.toFixed(6)),
      triad_index_invariance: inv,
      subset_reconstruction: subset.passed,
      loo_folds_checked: subset.foldsChecked,
      autonomy_measurable: autonomy,
    },
    negative_control: {
      description: corruptedTarget
        ? `Arista #${corruptedTarget.index} (${corruptedTarget.source} → ${corruptedTarget.target}) relabelada de ${corruptedTarget.original} a ${corrupted[corruptedTarget.index].relation}`
        : 'Primera arista mirrorOf relabelada a none',
      corrupted_edge: corruptedTarget,
      corrupted_self_regeneration_rate: Number(corruptedRegen.toFixed(6)),
      corrupted_triad_invariance: corruptedInvariant,
      corrupted_subset_reconstruction: corruptedSubset.passed,
      detects_corruption: negativeControlDetects,
    },
    invariance_non_trivial: nonTrivial,
  };
}

export interface AnnotationsPayload {
  description?: string;
  annotators: string[];
  annotator_profiles?: Record<string, string>;
  protocol?: string;
  status?: string;
  items: Array<{
    id: string;
    kind?: string;
    annotations: Record<string, EvalLabel | null>;
    consensus?: string;
    unanimous?: boolean;
  }>;
  disagreements?: Array<{
    id: string;
    kind: string;
    labels: Record<string, EvalLabel>;
    majority: string;
    rule_label: string;
  }>;
}

export function fleissKappa(ratings: EvalLabel[][], categories: EvalLabel[]): number | null {
  const nItems = ratings.length;
  if (nItems === 0) return null;
  const nRaters = ratings[0].length;
  if (nRaters < 2) return null;
  if (ratings.some((r) => r.length !== nRaters)) {
    throw new Error('Todas las filas de ratings deben tener la misma longitud');
  }

  const catIdx = new Map<EvalLabel, number>();
  categories.forEach((c, i) => catIdx.set(c, i));

  const table: number[][] = ratings.map((row) => {
    const counts = new Array<number>(categories.length).fill(0);
    for (const lab of row) {
      const idx = catIdx.get(lab);
      if (idx === undefined) {
        throw new Error(`Etiqueta fuera de categorías: ${lab}`);
      }
      counts[idx] += 1;
    }
    return counts;
  });

  const pPerItem = table.map((counts) => {
    const s = counts.reduce((acc, c) => acc + c * (c - 1), 0);
    return s / (nRaters * (nRaters - 1));
  });
  const pBar = pPerItem.reduce((a, b) => a + b, 0) / nItems;

  const totals = categories.map((_, j) =>
    table.reduce((acc, row) => acc + row[j], 0)
  );
  const pCats = totals.map((t) => t / (nItems * nRaters));
  const pE = pCats.reduce((acc, pj) => acc + pj * pj, 0);

  if (Math.abs(1 - pE) < 1e-12) return 1.0;
  return (pBar - pE) / (1 - pE);
}

export function loadIndependentEvalData() {
  const annotations = readJsonFile<AnnotationsPayload>('datasets/independent_eval/annotations.json');
  const ruleReference = readJsonFile<Record<string, { rule_label: string; notes: string }>>(
    'datasets/independent_eval/rule_reference.json'
  );
  const pairsCsv = readNodeTextFile('datasets/independent_eval/instrument/pairs.csv');
  const pairs = parseCsvRows(pairsCsv);
  return { annotations, ruleReference, pairs };
}

export function scoreIndependentEval(
  annotations: AnnotationsPayload,
  ruleReference: Record<string, { rule_label: string; notes: string }>,
  minAnnotators = 3
) {
  const annotatorIds = annotations.annotators;
  const categories: EvalLabel[] = ['none', 'mirrorOf', 'creates', 'unsure'];
  const validSet = new Set<string>(categories);

  const byRespondentSet = new Map<string, { annotators: string[]; pids: string[] }>();
  const labelsByPairOrdered = new Map<string, EvalLabel[]>();
  const incompletePairs: Record<string, unknown> = {};
  const presentCounts: Record<string, number> = {};
  const unsureCountByPair: Record<string, number> = {};

  for (const item of annotations.items) {
    const respondents: string[] = [];
    const labelsOrdered: EvalLabel[] = [];
    const missing: string[] = [];

    for (const aid of annotatorIds) {
      const lab = item.annotations[aid];
      if (!lab || !validSet.has(lab)) {
        missing.push(aid);
      } else {
        respondents.push(aid);
        labelsOrdered.push(lab);
        presentCounts[lab] = (presentCounts[lab] ?? 0) + 1;
        if (lab === 'unsure') {
          unsureCountByPair[item.id] = (unsureCountByPair[item.id] ?? 0) + 1;
        }
      }
    }

    if (respondents.length === minAnnotators) {
      const key = respondents.join('|');
      if (!byRespondentSet.has(key)) {
        byRespondentSet.set(key, { annotators: respondents, pids: [] });
      }
      byRespondentSet.get(key)!.pids.push(item.id);
      labelsByPairOrdered.set(item.id, labelsOrdered);
    } else {
      incompletePairs[item.id] = {
        n_present: respondents.length,
        n_missing: missing.length,
        missing_annotators: missing,
        present_annotators: respondents,
        present_labels: labelsOrdered,
      };
    }
  }

  let bestGroup: { annotators: string[]; pids: string[] } | null = null;
  for (const group of byRespondentSet.values()) {
    if (!bestGroup || group.pids.length > bestGroup.pids.length) {
      bestGroup = group;
    }
  }

  const kappaEligibleIds = bestGroup ? [...bestGroup.pids].sort() : [];
  const nKappa = kappaEligibleIds.length;
  const ratings = kappaEligibleIds.map((pid) => labelsByPairOrdered.get(pid)!);
  const kappa = nKappa > 0 ? fleissKappa(ratings, categories) : null;

  const majority: Record<string, string> = {};
  let unanimous = 0;

  for (const pid of kappaEligibleIds) {
    const labs = labelsByPairOrdered.get(pid)!;
    const cnt = new Map<string, number>();
    for (const l of labs) cnt.set(l, (cnt.get(l) ?? 0) + 1);
    const sorted = [...cnt.entries()].sort((a, b) => b[1] - a[1]);
    const topCount = sorted[0][1];
    const tied = sorted.filter(([, c]) => c === topCount);
    majority[pid] = tied.length > 1 ? 'tie' : sorted[0][0];
    if (topCount === labs.length) unanimous += 1;
  }

  let matched = 0;
  let comparableCount = 0;
  for (const [pid, maj] of Object.entries(majority)) {
    const ref = ruleReference[pid]?.rule_label;
    if (ref && ref !== 'unspecified') {
      comparableCount += 1;
      if (ref === maj) matched += 1;
    }
  }

  return {
    status: annotations.status ?? 'completed',
    n_pairs_total: annotations.items.length,
    n_pairs_in_kappa: nKappa,
    n_pairs_incomplete: Object.keys(incompletePairs).length,
    min_annotators_required: minAnnotators,
    kappa_annotators: bestGroup?.annotators ?? [],
    fleiss_kappa: kappa === null ? null : Number(kappa.toFixed(4)),
    unanimous_count: unanimous,
    unanimous_fraction: nKappa > 0 ? Number((unanimous / nKappa).toFixed(4)) : null,
    majority_labels_in_kappa: majority,
    label_distribution_present: presentCounts,
    unsure_count_by_pair: unsureCountByPair,
    posthoc_agreement_with_rule_reference:
      comparableCount > 0 ? Number((matched / comparableCount).toFixed(4)) : null,
    n_posthoc_comparable: comparableCount,
    incomplete_detail: incompletePairs,
    policy:
      "Fleiss' kappa solo sobre ítems con exactamente k anotadores no nulos y el mismo conjunto de respondentes. No se trunca ni se rellena. null ≠ unsure.",
  };
}

export interface DomainExamplesFile {
  title: string;
  source_docs: string[];
  note: string;
  pairs: Array<{
    id: string;
    domain: string;
    source_label: string;
    target_label: string;
    perspective: string;
    phase_hint: string;
    relation: RelationLabel;
    analytic_impact: string;
    suggested_nodes: {
      source: string;
      target: string;
      note: string;
    };
  }>;
}

export function validateDomainMapping(
  artifacts: GeneratedArtifacts,
  domainData?: DomainExamplesFile
) {
  const data =
    domainData ?? readJsonFile<DomainExamplesFile>('experiments/domain_mapping/examples.json');
  const nodeMap = new Map(artifacts.nodes.map((n) => [n.node_id, n]));
  const goldMap = new Map(
    artifacts.relationCandidates.map((r) => [`${r.source}->${r.target}`, r.relation])
  );

  let ok = 0;
  let warn = 0;
  let fail = 0;

  const pairs = data.pairs.map((pair) => {
    const sid = pair.suggested_nodes.source;
    const tid = pair.suggested_nodes.target;
    const sNode = nodeMap.get(sid);
    const tNode = nodeMap.get(tid);

    if (!sNode || !tNode) {
      fail += 1;
      return {
        ...pair,
        status: 'FAIL' as const,
        gold_relation: null,
        reason: 'Nodo sugerido ausente en los 78 nodos canónicos',
      };
    }

    const actual = goldMap.get(`${sid}->${tid}`) ?? null;
    if (actual === null) {
      warn += 1;
      return {
        ...pair,
        source_node_label: sNode.label,
        target_node_label: tNode.label,
        status: 'WARN' as const,
        gold_relation: null,
        reason: 'Par no está en relation_candidates (posible cross-triad, autobucle o demo heurística)',
      };
    }

    if (actual === pair.relation) {
      ok += 1;
      return {
        ...pair,
        source_node_label: sNode.label,
        target_node_label: tNode.label,
        status: 'OK' as const,
        gold_relation: actual,
        reason: 'Relación propuesta coincide con el gold canónico',
      };
    }

    warn += 1;
    return {
      ...pair,
      source_node_label: sNode.label,
      target_node_label: tNode.label,
      status: 'WARN' as const,
      gold_relation: actual,
      reason: `gold=${actual} ≠ propuesto=${pair.relation} (mapeo demostrativo, no gold de dominio)`,
    };
  });

  return {
    experiment: 'EXP-E-DOMAIN-ALIGNMENT',
    title: data.title,
    note: data.note,
    ok,
    warn,
    fail,
    pairs,
  };
}

export interface QuizData {
  title: string;
  source_docs: string[];
  experiment_focus: string;
  questions: Array<{
    id: string;
    prompt: string;
    options: Record<string, string>;
    answer: string;
    rationale: string;
  }>;
  metrics_reference: Record<string, unknown>;
}

export function loadQuiz(): QuizData {
  return readJsonFile<QuizData>('experiments/learning/quiz_blind_protocol.json');
}

export function scoreQuiz(answers: Record<string, string>, quiz: QuizData = loadQuiz()) {
  let correct = 0;
  const results = quiz.questions.map((q) => {
    const got = (answers[q.id] ?? '').toLowerCase().trim();
    const ok = got === q.answer;
    if (ok) correct += 1;
    return {
      id: q.id,
      received: got || null,
      expected: q.answer,
      ok,
      rationale: q.rationale,
    };
  });
  return {
    correct,
    total: quiz.questions.length,
    passed: correct === quiz.questions.length,
    results,
  };
}

export type TesseractCubeLabel =
  | 'real'
  | 'virtual'
  | 'materia'
  | 'vacío'
  | 'individualidad'
  | 'totalidad'
  | 'evolución'
  | 'involución';

export interface TesseractRelation {
  left: string;
  arrow: '>' | '<';
  line: '_' | '...';
  right: string;
  domain: 'real' | 'virtual';
  cube: 'exterior' | 'interior';
  cubeLabel: TesseractCubeLabel;
  analysisChain: AnalysisChainColor;
  mirrorChain: AnalysisChainColor;
  parityMirrorChain: AnalysisChainColor;
  mirrorReflectedChain: AnalysisChainColor;
  chains: Record<TesseractColoringId, AnalysisChainColor>;
  notation: string;
}

export interface TesseractCleanRelation {
  left: string;
  arrow: '>' | '<';
  line: '_' | '...';
  right: string;
  domain: 'real' | 'virtual';
  cube: 'exterior' | 'interior';
  cubeLabel: 'real' | 'virtual' | 'materia' | 'vacío';
  strokeStyle: 'recta' | 'bucle';
  loopSense?: 'antihorario' | 'horario';
  leftPolarity?: 'individualidad' | 'totalidad';
  rightPolarity?: 'individualidad' | 'totalidad';
  notation: string;
}

export interface TesseractCleanCell {
  id: string;
  index: number;
  row: 'superior' | 'inferior';
  col: 1 | 2 | 3 | 4;
  axisPair: 'real / virtual' | 'materia / vacío';
  domainLegend: 'continuo = real' | 'continuo = materia';
  exteriorLabel: 'real' | 'virtual' | 'materia' | 'vacío';
  exteriorLine: '_' | '...';
  interiorLabel: 'real' | 'virtual' | 'materia' | 'vacío';
  interiorLine: '_' | '...';
  polarityLeft?: 'individualidad' | 'totalidad';
  polarityRight?: 'individualidad' | 'totalidad';
  coords: [0 | 1, 0 | 1, 0 | 1];
  parity: 0 | 1;
  half: string;
  relations: [TesseractCleanRelation, TesseractCleanRelation];
  neighbors: {
    horizontal: string;
    vertical: string;
    diagonal: string;
  };
}

export type TwoLineCarrierLabel = 'cuerpo' | 'universo' | 'internet' | 'IA';
export type TwoLineDomainLabel = 'real' | 'virtual' | 'materia' | 'vacío';
export type TwoLineConceptLabel = TwoLineCarrierLabel | TwoLineDomainLabel;
export type TwoLineArrow = '→' | '←' | '⟳' | '⟲';
export type TwoLineTraceColor = 'azul' | 'amarillo' | 'verde' | 'rojo';

export interface TwoLineSide {
  label: TwoLineConceptLabel;
  style: 'continua' | 'superpuesta';
  styleGlyph: '⧠' | '⿻';
  arrow: TwoLineArrow;
  sense: 'fwd' | 'bwd';
  wordColor: TwoLineTraceColor;
  arrowColor: TwoLineTraceColor;
}

export interface TwoLineCell {
  id: number;
  blockIndex: 1 | 2 | 3 | 4;
  blockLabel: string;
  pairKind: 'portador' | 'dominio';
  lineType: 'recta' | 'bucle';
  arrowPlacement: 'inner' | 'outer';
  pairKey: 'cuerpo/internet' | 'universo/IA' | 'virtual/real' | 'materia/vacío';
  left: TwoLineSide;
  right: TwoLineSide;
  partners: {
    colSwap: number;
    crossPartner: number;
    espejo: number;
    reflejo: number;
  };
}

export interface MixedTesseractPairCell {
  id: 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H';
  half: 'izquierda' | 'derecha';
  panelRow: 'superior' | 'inferior';
  cubeStroke: 'continuo' | 'punteado';
  form: 'forma 1' | 'forma 2';
  note: string;
}

export interface TwoLinesDiagramModel {
  date: string;
  figureLabel: string;
  assetPath: string;
  priorIoAssetPath: string;
  priorMixedAssetPath: string;
  canonicalPdfPath: string;
  tableEditionPdfPath: string;
  priorTableEditionPdfPath: string;
  companionHtmlSitePath: string;
  tableAuditDocPath: string;
  tcdSourceTexPath: string;
  summary: string;
  colorCoding: {
    domainBaseColors: Record<TwoLineDomainLabel, { word: TwoLineTraceColor; arrow: TwoLineTraceColor }>;
    carrierPairRule: string;
    note: string;
  };
  cubeDuals: {
    top: {
      exteriorStyle: 'continua';
      exteriorGlyph: '⧠';
      interiorStyle: 'superpuesta';
      interiorGlyph: '⿻';
      note: string;
    };
    bottom: {
      exteriorStyle: 'superpuesta';
      exteriorGlyph: '⿻';
      interiorStyle: 'continua';
      interiorGlyph: '⧠';
      note: string;
    };
  };
  notation: {
    continuousGlyph: '⧠';
    superimposedGlyph: '⿻';
    straightArrows: readonly ['→', '←'];
    loopArrows: readonly ['⟳', '⟲'];
    modalityNote: string;
  };
  polarityRegisters: {
    carriersForward: readonly ['cuerpo', 'universo'];
    carriersBackward: readonly ['internet', 'IA'];
    domainsRecta: readonly ['materia', 'vacío'];
    domainsBucle: readonly ['real', 'virtual'];
    minimalPairs: Array<{
      left: TwoLineConceptLabel;
      right: TwoLineConceptLabel;
      role: 'portador' | 'dominio_fijo';
      domainNote: string;
      stylePattern: string;
    }>;
  };
  readingRules: {
    recta: string;
    bucle: string;
    superpuestas: string;
    openQuestions: string;
  };
  operations: {
    colSwapH: string;
    crossPartner: string;
    espejoAxis: string;
    reflejoSeparator: string;
  };
  termSignatures: Array<{
    term: TwoLineConceptLabel;
    group: 'portador' | 'dominio';
    lineTypeRule: string;
    styleRule: string;
    senseRule: string;
  }>;
  registryConjugations: {
    carrierOrbits: string;
    domainOrbits: string;
    cubeDualNote: string;
    reflejoRule: string;
    espejoRule: string;
    alignmentNote: string;
  };
  rectifications34: string[];
  tcdAxioms: Array<{ id: string; name: string; statement: string }>;
  tcdCorrespondenceTable: Array<{ tcdConcept: string; sourceFigure: string }>;
  cells: TwoLineCell[];
  mixedCells: MixedTesseractPairCell[];
  verification: {
    cellsCount: number;
    sidesCount: number;
    continuaCount: number;
    superpuestaCount: number;
    forwardDirCount: number;
    backwardDirCount: number;
    rectaRowCount: number;
    bucleRowCount: number;
    allLabelsExactlyFourTimes: boolean;
    rowOppositesExact: boolean;
    carriersFixedSenseExact: boolean;
    domainsFixedLineAndStyleExact: boolean;
    colSwapHExact: boolean;
    espejoExact: boolean;
    reflejoSeparatorsExact: boolean;
    carrierOrbitsExact: boolean;
    domainOrbitsExact: boolean;
    cubeDualAlignmentExact: boolean;
    arrowPlacementAlternationExact: boolean;
    colorCodingExact: boolean;
    mictlanPresent: boolean;
    mixedCellsComplete: boolean;
    verified: boolean;
  };
}

export interface MatrixBlock3x3 {
  id: number;
  half: 'superior' | 'inferior';
  column: 'izquierda' | 'derecha';
  rowIndex: 1 | 2 | 3 | 4;
  perspectivesRow: 'top' | 'bottom';
  cubeStyle: 'continua' | 'superpuesta';
  cubeGlyph: '⧠' | '⿻';
  vector: 'involución' | 'evolución';
  carrierLeft: TwoLineCarrierLabel;
  carrierRight: TwoLineCarrierLabel;
  domain: TwoLineDomainLabel;
  arrow: TwoLineArrow;
  sense: 'fwd' | 'bwd';
  lineType: 'recta' | 'bucle';
  rows: [
    [string, string, string],
    [TwoLineCarrierLabel, '⧠' | '⿻', TwoLineCarrierLabel],
    [string, string, string],
  ];
  partners: {
    g1HalfCross: number;
    g2WithinHalfSwap: number;
    g3PairSenseFlip: number;
    antipodalMirror: number;
  };
}

export interface MatrixBlocksDiagramModel {
  date: string;
  layout: 'horizontal_bilateral';
  figureLabel: string;
  assetPath: string;
  canonicalPdfPath?: string;
  priorReissuedPdfPath?: string;
  clausuraAuditReportPdfPath?: string;
  v1104AuditReportPdfPath?: string;
  horizontalPythonSuitePath?: string;
  figure3LaminaPath?: string;
  prior20261207LaminaPath?: string;
  summary: string;
  centersP1List?: string[];
  missingT01Center?: string;
  scalingVerdict?: string;
  openAnalyticalItems?: string[];
  closedItems20261208?: string[];
  noteArrowsVsTable?: string;
  cubeDuals: {
    top: {
      exteriorStyle: 'continua';
      exteriorGlyph: '⧠';
      interiorStyle: 'superpuesta';
      interiorGlyph: '⿻';
      note: string;
    };
    bottom: {
      exteriorStyle: 'superpuesta';
      exteriorGlyph: '⿻';
      interiorStyle: 'continua';
      interiorGlyph: '⧠';
      note: string;
    };
  };
  involutionGenerators: {
    g1HalfCross: string;
    g2WithinHalfSwap: string;
    g3PairSenseFlip: string;
    antipodalMirror: string;
    groupNote: string;
  };
  blocks: MatrixBlock3x3[];
  verification: {
    blocksCount: number;
    halvesCount: number;
    cellsPerBlock: number;
    solidBlocksCount: number;
    dottedBlocksCount: number;
    involutionBlocksCount: number;
    evolutionBlocksCount: number;
    straightBlocksCount: number;
    loopBlocksCount: number;
    arrowGlyphsTotal: number;
    perspectivesPresent: boolean;
    dualCubeHalfAlignmentExact: boolean;
    cubeVectorCouplingExact: boolean;
    z2CubeTorsorExact: boolean;
    mictlanPresent: boolean;
    verified: boolean;
  };
}

export type CrossFamilyCarrier = 'universo' | 'internet' | 'cuerpo' | 'IA';
export type CrossFamilyRole = 'ind' | 'tot';
export type CrossFamilyPhase = 'evolucion' | 'involucion';
export type CrossFamilyDomain = 'materia' | 'real' | 'virtual' | 'vacio';
export type CrossFamilyCubeStyle = 'solid' | 'dotted';
export type CrossFamilyLineType = 'straight' | 'loop';
export type CrossFamilyPolarity = '->' | '<-' | 'cw' | 'ccw';

export interface CrossFamilyDiagramCard {
  cardId: number;
  sourceImg: 1 | 2;
  sheetLayout: 'horizontal_bilateral' | 'vertical_stack';
  leftSide: CrossFamilyCarrier;
  leftRole: CrossFamilyRole;
  rightSide: CrossFamilyCarrier;
  rightRole: CrossFamilyRole;
  phase: CrossFamilyPhase;
  domain: CrossFamilyDomain;
  cubeStyle: CrossFamilyCubeStyle;
  cubeGlyph: '⧠' | '⿻';
  lineType: CrossFamilyLineType;
  leftPolarity: CrossFamilyPolarity;
  rightPolarity: CrossFamilyPolarity;
  inverseCardId: number;
  dualSheetCardId: number;
  t4b2ExpectedLeft?: CrossFamilyPolarity;
  t4b2ExpectedRight?: CrossFamilyPolarity;
  t4b2HasOcrException: boolean;
}

export interface ChiralCrossFamilyV110Model {
  version: string;
  date: string;
  horizontalAssetPath: string;
  verticalAssetPath: string;
  tesseractCrossAssetPath: string;
  auditReportPdfPath: string;
  pythonSuitePath: string;
  canonicalPdfPath?: string;
  summary: string;
  quiralityObservationNote: string;
  scalingSummary?: string;
  section765AuditNote?: string;
  openAnalyticalItems?: string[];
  domainRules: Array<{
    domain: CrossFamilyDomain;
    phase: CrossFamilyPhase;
    cubeStyle: CrossFamilyCubeStyle;
    cubeGlyph: '⧠' | '⿻';
    lineType: CrossFamilyLineType;
  }>;
  crossTesseractAxes: {
    horizontalAxis: {
      count: number;
      exteriorGlyph: '⧠';
      interiorGlyph: '⿻';
      domains: string[];
      note: string;
    };
    verticalAxis: {
      count: number;
      exteriorGlyph: '⿻';
      interiorGlyph: '⧠';
      domains: string[];
      note: string;
    };
    crossNote: string;
  };
  r8Pairs: Array<[number, number]>;
  cards: CrossFamilyDiagramCard[];
  verification: {
    cardsCount: number;
    r8InversePairsCount: number;
    crossFamilySidesCount: number;
    t4aDomainClosureExact: boolean;
    t4bGeometricConsistencyExact: boolean;
    t4c2RoleFamilyExact: boolean;
    t4cR8SymmetryExact: boolean;
    dualSheetMappingExact: boolean;
    t4b2MatchingSides: number;
    t4b2TotalLoopSides: number;
    t4b2FlaggedCards: number[];
    verified: boolean;
  };
}

const COSMO_FAMILIES = new Set<CrossFamilyCarrier>(['universo', 'cuerpo']);
const TECH_FAMILIES = new Set<CrossFamilyCarrier>(['internet', 'IA']);

export type CrossFamilyInvertibleState = Pick<
  CrossFamilyDiagramCard,
  | 'leftSide'
  | 'leftRole'
  | 'rightSide'
  | 'rightRole'
  | 'phase'
  | 'domain'
  | 'cubeStyle'
  | 'lineType'
  | 'leftPolarity'
  | 'rightPolarity'
>;

export function invertCrossFamilyCard(card: CrossFamilyInvertibleState): CrossFamilyInvertibleState {
  const flipPolarity = (p: CrossFamilyPolarity, lt: CrossFamilyLineType): CrossFamilyPolarity => {
    if (lt === 'straight') {
      return p === '->' ? '<-' : '->';
    }
    return p;
  };
  return {
    leftSide: card.rightSide,
    leftRole: card.rightRole,
    rightSide: card.leftSide,
    rightRole: card.leftRole,
    phase: card.phase,
    domain: card.domain,
    cubeStyle: card.cubeStyle,
    lineType: card.lineType,
    leftPolarity: flipPolarity(card.rightPolarity, card.lineType),
    rightPolarity: flipPolarity(card.leftPolarity, card.lineType),
  };
}

export type ExclusiveV110ColumnGroup = 'vertical_stack' | 'grid_left' | 'grid_right';
export type ExclusiveV110PerspectiveRow = 'top' | 'bottom';

export interface ExclusiveV110DiagramCard {
  cardId: number;
  sourceImg: 1 | 2;
  columnGroup: ExclusiveV110ColumnGroup;
  perspectiveRow: ExclusiveV110PerspectiveRow;
  leftSide: CrossFamilyCarrier;
  leftRole: CrossFamilyRole;
  rightSide: CrossFamilyCarrier;
  rightRole: CrossFamilyRole;
  phase: CrossFamilyPhase;
  domain: CrossFamilyDomain;
  cubeStyle: CrossFamilyCubeStyle;
  cubeGlyph: '⧠' | '⿻';
  lineType: CrossFamilyLineType;
  leftPolarity: CrossFamilyPolarity;
  rightPolarity: CrossFamilyPolarity;
  inverseCardId: number;
  dualSheetCardId: number;
}

export type ExclusiveV110InvertibleState = Pick<
  ExclusiveV110DiagramCard,
  | 'leftSide'
  | 'leftRole'
  | 'rightSide'
  | 'rightRole'
  | 'phase'
  | 'domain'
  | 'cubeStyle'
  | 'lineType'
  | 'leftPolarity'
  | 'rightPolarity'
>;

export function invertExclusiveV110Card(
  card: ExclusiveV110InvertibleState
): ExclusiveV110InvertibleState {
  const flipPol = (p: CrossFamilyPolarity): CrossFamilyPolarity => {
    if (p === '->') return '<-';
    if (p === '<-') return '->';
    if (p === 'cw') return 'ccw';
    if (p === 'ccw') return 'cw';
    return p;
  };
  return {
    leftSide: card.rightSide,
    leftRole: card.rightRole,
    rightSide: card.leftSide,
    rightRole: card.leftRole,
    phase: card.phase,
    domain: card.domain,
    cubeStyle: card.cubeStyle,
    lineType: card.lineType,
    leftPolarity: flipPol(card.rightPolarity),
    rightPolarity: flipPol(card.leftPolarity),
  };
}

export interface Exclusive16CardsV110Model {
  version: string;
  date: string;
  verticalAssetPath: string;
  horizontalAssetPath: string;
  auditReportPdfPath: string;
  pythonSuitePath: string;
  summary: string;
  domainRules: Array<{
    domain: CrossFamilyDomain;
    phase: CrossFamilyPhase;
    cubeStyle: CrossFamilyCubeStyle;
    cubeGlyph: '⧠' | '⿻';
    lineType: CrossFamilyLineType;
  }>;
  r8Pairs: Array<[number, number]>;
  dualPairsK17: Array<[number, number]>;
  cards: ExclusiveV110DiagramCard[];
  verification: {
    cardsCount: number;
    r8InversePairsCount: number;
    dualPairsK17Count: number;
    crossFamilySidesCount: number;
    t4aDomainClosureExact: boolean;
    t4bGeometricConsistencyExact: boolean;
    t4cR8SymmetryExact: boolean;
    dualSheetK17Exact: boolean;
    discrepanciesCount: number;
    exitCode: number;
    verified: boolean;
  };
}

export type PrincipalCrossV110Arm = 'top' | 'bottom' | 'left' | 'right';

export interface PrincipalCrossV110DiagramCard {
  cardId: number;
  sourceImg: 1 | 2;
  crossArm: PrincipalCrossV110Arm;
  perspectiveRow: ExclusiveV110PerspectiveRow;
  leftSide: CrossFamilyCarrier;
  leftRole: CrossFamilyRole;
  rightSide: CrossFamilyCarrier;
  rightRole: CrossFamilyRole;
  phase: CrossFamilyPhase;
  domain: CrossFamilyDomain;
  cubeStyle: CrossFamilyCubeStyle;
  cubeGlyph: '⧠' | '⿻';
  lineType: CrossFamilyLineType;
  leftPolarity: CrossFamilyPolarity;
  rightPolarity: CrossFamilyPolarity;
  inverseCardId: number;
  oppositeArmCardId: number;
  antipodeCardId: number;
  dualDispositionCardId: number;
}

export type PrincipalCrossV110InvertibleState = Pick<
  PrincipalCrossV110DiagramCard,
  | 'leftSide'
  | 'leftRole'
  | 'rightSide'
  | 'rightRole'
  | 'phase'
  | 'domain'
  | 'cubeStyle'
  | 'lineType'
  | 'leftPolarity'
  | 'rightPolarity'
>;

function flipPolarityV110(pol: CrossFamilyPolarity): CrossFamilyPolarity {
  switch (pol) {
    case '->':
      return '<-';
    case '<-':
      return '->';
    case 'ccw':
      return 'cw';
    case 'cw':
      return 'ccw';
  }
}

export function invertPrincipalCrossV110Card(
  card: PrincipalCrossV110InvertibleState
): PrincipalCrossV110InvertibleState {
  const domainFlip: Record<CrossFamilyDomain, CrossFamilyDomain> = {
    materia: 'vacio',
    vacio: 'materia',
    real: 'virtual',
    virtual: 'real',
  };
  return {
    leftSide: card.leftSide,
    leftRole: card.leftRole,
    rightSide: card.rightSide,
    rightRole: card.rightRole,
    phase: card.phase === 'evolucion' ? 'involucion' : 'evolucion',
    domain: domainFlip[card.domain],
    cubeStyle: card.cubeStyle === 'solid' ? 'dotted' : 'solid',
    lineType: card.lineType,
    leftPolarity: flipPolarityV110(card.leftPolarity),
    rightPolarity: flipPolarityV110(card.rightPolarity),
  };
}

export function oppositeArmPrincipalCrossV110Card(
  card: PrincipalCrossV110InvertibleState
): PrincipalCrossV110InvertibleState {
  return {
    leftSide: card.rightSide,
    leftRole: card.rightRole,
    rightSide: card.leftSide,
    rightRole: card.leftRole,
    phase: card.phase,
    domain: card.domain,
    cubeStyle: card.cubeStyle,
    lineType: card.lineType,
    leftPolarity: flipPolarityV110(card.rightPolarity),
    rightPolarity: flipPolarityV110(card.leftPolarity),
  };
}

export interface PrincipalCross16V110Model {
  version: string;
  date: string;
  principalPdfPath: string;
  crossAssetPath: string;
  auditReportPdfPath: string;
  pythonSuitePath: string;
  summary: string;
  section765Note: string;
  kleinGroupNote: string;
  closedItemsNote: string;
  domainRules: Array<{
    domain: CrossFamilyDomain;
    phase: CrossFamilyPhase;
    cubeStyle: CrossFamilyCubeStyle;
    cubeGlyph: '⧠' | '⿻';
    lineType: CrossFamilyLineType;
  }>;
  crossTesseractAxes: {
    verticalAxis: {
      count: number;
      exteriorGlyph: '⿻';
      interiorGlyph: '⧠';
      cardIds: number[];
      note: string;
    };
    horizontalAxis: {
      count: number;
      exteriorGlyph: '⧠';
      interiorGlyph: '⿻';
      cardIds: number[];
      note: string;
    };
    crossNote: string;
  };
  r8Pairs: Array<[number, number]>;
  oppositeArmPairs: Array<[number, number]>;
  antipodalDomainPairs: Array<[number, number]>;
  dispositionDualPairs: Array<[number, number]>;
  cards: PrincipalCrossV110DiagramCard[];
  verification: {
    cardsCount: number;
    r8InversePairsCount: number;
    oppositeArmPairsCount: number;
    antipodalDomainPairsCount: number;
    dispositionDualPairsCount: number;
    crossFamilySidesCount: number;
    phaseByDomainExact: boolean;
    roleByGroupDispositionExact: boolean;
    t4aDomainClosureExact: boolean;
    t4bArmPolarityExact: boolean;
    t4cR8SymmetryExact: boolean;
    oppositeArmInvolutionExact: boolean;
    antipodeInvolutionExact: boolean;
    kleinV4ClosureExact: boolean;
    dispositionTranslationExact: boolean;
    discrepanciesCount: number;
    exitCode: number;
    verified: boolean;
  };
}

export type AutoemparejamientoArm = 'arriba' | 'abajo' | 'izquierda' | 'derecha';
export type AutoemparejamientoLineType = 'recta' | 'bucle';

export interface Autoemparejamiento16V110Card {
  cardId: number;
  arm: AutoemparejamientoArm;
  perspectiveRow: ExclusiveV110PerspectiveRow;
  term: CrossFamilyCarrier;
  leftRole: CrossFamilyRole;
  phase: CrossFamilyPhase;
  rightRole: CrossFamilyRole;
  domain: CrossFamilyDomain;
  cubeStyle: CrossFamilyCubeStyle;
  cubeGlyph: '⧠' | '⿻';
  lineType: AutoemparejamientoLineType;
  arrow: CrossFamilyPolarity;
  oppCardId: number;
  neiCardId: number;
  comCardId: number;
}

export interface Autoemparejamiento16V110Model {
  version: string;
  date: string;
  centerLabel?: string;
  pdfPath: string;
  crossAssetPath: string;
  pythonSuitePath: string;
  priorDec16PdfPath?: string;
  priorDec16CrossAssetPath?: string;
  priorDec16PythonSuitePath?: string;
  priorPdfPath: string;
  priorCrossAssetPath: string;
  priorPythonSuitePath: string;
  priorV1PdfPath: string;
  priorV1CrossAssetPath: string;
  priorV1PythonSuitePath: string;
  summary: string;
  scalingSummary: string;
  proseDiscrepancyNote: string;
  domainRules: Array<{
    domain: CrossFamilyDomain;
    phase: CrossFamilyPhase;
    cubeStyle: CrossFamilyCubeStyle;
    cubeGlyph: '⧠' | '⿻';
    lineType: CrossFamilyLineType;
  }>;
  oppPairs: Array<[number, number]>;
  neiPairs: Array<[number, number]>;
  comPairs: Array<[number, number]>;
  cards: Autoemparejamiento16V110Card[];
  verification: {
    cardsCount: number;
    t4aExact: boolean;
    t4bExact: boolean;
    t4cExact: boolean;
    t4dExact: boolean;
    t4eExact: boolean;
    t4fExact: boolean;
    mutationsCount: number;
    swapsCount: number;
    corruptVariantsRejected: number;
    distinctTermDomainPairsCount: number;
    termDomainPairOccurrences: number;
    t1T8MatchingCards9To16: number[];
    discrepanciesCount: number;
    exitCode: number;
    verified: boolean;
  };
}

export interface Dual32V110Card {
  cardId: number;
  side: 'A' | 'B';
  arm: AutoemparejamientoArm;
  armPos: 1 | 2 | 3 | 4;
  rotationDeg: number;
  term: CrossFamilyCarrier;
  leftRole: 'ind' | 'tot';
  phase: CrossFamilyPhase;
  rightRole: 'ind' | 'tot';
  domain: CrossFamilyDomain;
  cubeStyle: CrossFamilyCubeStyle;
  cubeGlyph: '⧠' | '⿻';
  lineType: 'recta' | 'bucle';
  arrow: '→' | '←' | '↺' | '↻';
  oppCardId: number;
  neiCardId: number;
  vhCardId: number;
  abCardId: number;
}

export interface Dual32V110Model {
  version: string;
  date: string;
  centerLabel: null;
  sideAPath: string;
  sideBPath: string;
  pythonSuitePath: string;
  priorDec18PdfPath: string;
  priorDec18CrossAssetPath: string;
  priorDec18PythonSuitePath: string;
  summary: string;
  phaseDualitySummary: string;
  closureSummary: string;
  groupSummary: string;
  crosses: Record<'A' | 'B', Record<AutoemparejamientoArm, string>>;
  cards: Dual32V110Card[];
  verification: {
    cardsCount: number;
    sideACardsCount: number;
    sideBCardsCount: number;
    sideADistinctPairs: number;
    sideBDistinctPairs: number;
    overlapPairsCount: number;
    unionDistinctPairs: number;
    totalTermDomainOccurrences: number;
    k44Complete: boolean;
    dual90Crosses: boolean;
    groupOrder: number;
    orbitsCount: number;
    orbitSize: number;
    t5aExact: boolean;
    t5bExact: boolean;
    t5cExact: boolean;
    t5dExact: boolean;
    t5eExact: boolean;
    t5fExact: boolean;
    mutationsCount: number;
    swapsCount: number;
    corruptVariantsRejected: number;
    arrowCountsA: Record<'→' | '←' | '↺' | '↻', number>;
    arrowCountsB: Record<'→' | '←' | '↺' | '↻', number>;
    arrowCountsTotal: Record<'→' | '←' | '↺' | '↻', number>;
    exitCode: number;
    verified: boolean;
  };
}

export interface TesseractCell {
  id: string;
  index: number;
  row: 'superior' | 'inferior';
  col: 1 | 2 | 3 | 4;
  axisPair: string;
  exteriorLabel: TesseractCubeLabel;
  exteriorLine: '_' | '...';
  exteriorChain: AnalysisChainColor;
  exteriorMirrorChain: AnalysisChainColor;
  exteriorParityMirrorChain: AnalysisChainColor;
  exteriorMirrorReflectedChain: AnalysisChainColor;
  exteriorChains: Record<TesseractColoringId, AnalysisChainColor>;
  interiorLabel: TesseractCubeLabel;
  interiorLine: '_' | '...';
  interiorChain: AnalysisChainColor;
  interiorMirrorChain: AnalysisChainColor;
  interiorParityMirrorChain: AnalysisChainColor;
  interiorMirrorReflectedChain: AnalysisChainColor;
  interiorChains: Record<TesseractColoringId, AnalysisChainColor>;
  coords: [0 | 1, 0 | 1, 0 | 1];
  parity: 0 | 1;
  half: string;
  relations: [TesseractRelation, TesseractRelation];
  neighbors: {
    horizontal: string;
    vertical: string;
    diagonal: string;
  };
}

export interface TesseractAnalysisChainInfo {
  id: AnalysisChainColor;
  label: string;
  parity: 0 | 1;
  arrow: '>' | '<';
  domain: 'real' | 'virtual';
  cellIds: string[];
  cubeLabels: TesseractCubeLabel[];
  summary: string;
}

export interface TesseractMirrorChainInfo {
  id: AnalysisChainColor;
  label: string;
  cellIds: string[];
  cubeLabels: [TesseractCubeLabel, TesseractCubeLabel];
  modalSwap: string;
  summary: string;
}

const TESSERACT_CONCEPTS = [
  'cuerpo',
  'universo',
  'internet',
  'IA',
  'individualidad',
  'totalidad',
] as const;

const TESSERACT_CUBE_LABELS: readonly TesseractCubeLabel[] = [
  'real',
  'virtual',
  'materia',
  'vacío',
  'individualidad',
  'totalidad',
  'evolución',
  'involución',
] as const;

const CHAIN_CAPITALIZED: Record<AnalysisChainColor, string> = {
  azul: 'Azul',
  amarillo: 'Amarillo',
  rojo: 'Rojo',
  verde: 'Verde',
};

type MirrorModeId =
  | 'mirrorReflected'
  | 'mirror'
  | 'mirrorFrameSwap'
  | 'mirrorFrameSwapMirror'
  | 'mirrorSetTop'
  | 'mirrorSetTopMirror';
type ParityModeId =
  | 'parityPolarMirror'
  | 'parityPolarSwap'
  | 'paritySetTop'
  | 'paritySetBottom'
  | 'parityMirror'
  | 'parity';

const MIRROR_COLOR_ASSIGNMENTS: Record<
  MirrorModeId,
  Record<'realInvol' | 'virtualEvol' | 'vacioIndiv' | 'materiaTot', AnalysisChainColor>
> = {
  mirrorReflected: {
    realInvol: 'rojo',
    virtualEvol: 'verde',
    vacioIndiv: 'amarillo',
    materiaTot: 'azul',
  },
  mirror: {
    realInvol: 'azul',
    virtualEvol: 'amarillo',
    vacioIndiv: 'verde',
    materiaTot: 'rojo',
  },
  mirrorFrameSwap: {
    realInvol: 'amarillo',
    virtualEvol: 'azul',
    vacioIndiv: 'verde',
    materiaTot: 'rojo',
  },
  mirrorFrameSwapMirror: {
    realInvol: 'verde',
    virtualEvol: 'rojo',
    vacioIndiv: 'amarillo',
    materiaTot: 'azul',
  },
  mirrorSetTop: {
    realInvol: 'rojo',
    virtualEvol: 'verde',
    vacioIndiv: 'azul',
    materiaTot: 'amarillo',
  },
  mirrorSetTopMirror: {
    realInvol: 'azul',
    virtualEvol: 'amarillo',
    vacioIndiv: 'rojo',
    materiaTot: 'verde',
  },
};

const PARITY_COLOR_ASSIGNMENTS: Record<
  ParityModeId,
  {
    p0Right: AnalysisChainColor;
    p0Left: AnalysisChainColor;
    p1Left: AnalysisChainColor;
    p1Right: AnalysisChainColor;
  }
> = {
  parityPolarMirror: {
    p0Right: 'rojo',
    p0Left: 'verde',
    p1Left: 'amarillo',
    p1Right: 'azul',
  },
  parityPolarSwap: {
    p0Right: 'amarillo',
    p0Left: 'azul',
    p1Left: 'rojo',
    p1Right: 'verde',
  },
  paritySetTop: {
    p0Right: 'verde',
    p0Left: 'rojo',
    p1Left: 'amarillo',
    p1Right: 'azul',
  },
  paritySetBottom: {
    p0Right: 'amarillo',
    p0Left: 'azul',
    p1Left: 'verde',
    p1Right: 'rojo',
  },
  parityMirror: {
    p0Right: 'rojo',
    p0Left: 'verde',
    p1Left: 'azul',
    p1Right: 'amarillo',
  },
  parity: {
    p0Right: 'azul',
    p0Left: 'amarillo',
    p1Left: 'rojo',
    p1Right: 'verde',
  },
};

const INVOLUTION_BLUE_RED_YELLOW_GREEN: Record<AnalysisChainColor, AnalysisChainColor> = {
  azul: 'rojo',
  rojo: 'azul',
  amarillo: 'verde',
  verde: 'amarillo',
};

const INVOLUTION_YELLOW_RED_BLUE_GREEN: Record<AnalysisChainColor, AnalysisChainColor> = {
  amarillo: 'rojo',
  rojo: 'amarillo',
  azul: 'verde',
  verde: 'azul',
};

interface ColoringDefinition {
  id: TesseractColoringId;
  shortLabel: string;
  title: string;
  family: TesseractColoringFamily;
  assetPath: string;
  assetTag: string;
  mirrorPartnerId: TesseractColoringId;
  mirrorPartnerLabel: string;
  involutionRule: string;
  involutionMap: Record<AnalysisChainColor, AnalysisChainColor>;
  summary: string;
  filterHint: string;
}

const COLORING_DEFINITIONS: readonly ColoringDefinition[] = [
  {
    id: 'mirrorReflected',
    shortLabel: 'Espejado 2ª img (IMG-031910)',
    title: 'Espejado de 2ª imagen (Marcos: Rojo/Verde · Amarillo/Azul)',
    family: 'mirror',
    assetPath: '/assets/aistudio/IMG_20261123_031910_595b8f79.jpg',
    assetTag: 'IMG-031910',
    mirrorPartnerId: 'mirror',
    mirrorPartnerLabel: 'TSRIMG',
    involutionRule: 'Azul ↔ Rojo · Amarillo ↔ Verde',
    involutionMap: INVOLUTION_BLUE_RED_YELLOW_GREEN,
    summary:
      'Espejado exacto de TSRIMG sobre marcos ({T1↔T4, T6↔T7} en Rojo/Verde; {T2↔T3, T5↔T8} en Amarillo/Azul): anverso y reverso sin generar un afuera.',
    filterHint: 'espejado 2ª imagen (IMG-031910)',
  },
  {
    id: 'mirror',
    shortLabel: 'Espejeo marcos (TSRIMG)',
    title: 'Espejeo interno de marcos (Azul/Amarillo · Verde/Rojo)',
    family: 'mirror',
    assetPath: '/assets/aistudio/TSRIMG_20261123_023812_55e05147.jpg',
    assetTag: 'TSRIMG',
    mirrorPartnerId: 'mirrorReflected',
    mirrorPartnerLabel: 'IMG-031910',
    involutionRule: 'Azul ↔ Rojo · Amarillo ↔ Verde',
    involutionMap: INVOLUTION_BLUE_RED_YELLOW_GREEN,
    summary:
      'Revela la reflexión especular entre cuadrantes por pares de marcos ({T1↔T4, T6↔T7} en Azul/Amarillo; {T2↔T3, T5↔T8} en Verde/Rojo).',
    filterHint: 'espejeo marcos (TSRIMG)',
  },
  {
    id: 'mirrorFrameSwap',
    shortLabel: 'Cruce marcos (IMG-063146)',
    title: 'Permutación de marcos (Amarillo/Azul · Verde/Rojo)',
    family: 'mirror',
    assetPath: '/assets/aistudio/IMG_20261123_063146_8d038bdc.jpg',
    assetTag: 'IMG-063146',
    mirrorPartnerId: 'mirrorFrameSwapMirror',
    mirrorPartnerLabel: 'IMG-000207 #7',
    involutionRule: 'Azul ↔ Rojo · Amarillo ↔ Verde',
    involutionMap: INVOLUTION_BLUE_RED_YELLOW_GREEN,
    summary:
      'Marcos {T1↔T4, T6↔T7} en Amarillo/Azul y {T2↔T3, T5↔T8} en Verde/Rojo (panel #5 de IMG-000207); su reflejo exacto es el panel #7 bajo Azul ↔ Rojo y Amarillo ↔ Verde.',
    filterHint: 'cruce marcos (IMG-063146)',
  },
  {
    id: 'mirrorFrameSwapMirror',
    shortLabel: 'Cruce inverso (IMG-000207 #7)',
    title: 'Reflejo de cruce de marcos (Verde/Rojo · Amarillo/Azul)',
    family: 'mirror',
    assetPath: '/assets/aistudio/IMG_20261124_000207_382065f8.jpg',
    assetTag: 'IMG-000207 #7',
    mirrorPartnerId: 'mirrorFrameSwap',
    mirrorPartnerLabel: 'IMG-063146 (#5)',
    involutionRule: 'Azul ↔ Rojo · Amarillo ↔ Verde',
    involutionMap: INVOLUTION_BLUE_RED_YELLOW_GREEN,
    summary:
      'Panel #7 de IMG-000207: invierte exactamente IMG-063146 (#5) bajo Azul ↔ Rojo y Amarillo ↔ Verde ({T1↔T4, T6↔T7} en Verde/Rojo; {T2↔T3, T5↔T8} en Amarillo/Azul).',
    filterHint: 'cruce inverso (IMG-000207 #7)',
  },
  {
    id: 'mirrorSetTop',
    shortLabel: 'Marcos conjunto A (#1)',
    title: 'Conjunto maestro de marcos A (Rojo/Verde · Azul/Amarillo)',
    family: 'mirror',
    assetPath: '/assets/aistudio/IMG_20261124_000207_382065f8.jpg',
    assetTag: 'IMG-000207 #1',
    mirrorPartnerId: 'mirrorSetTopMirror',
    mirrorPartnerLabel: 'IMG-000207 #3',
    involutionRule: 'Azul ↔ Rojo · Amarillo ↔ Verde',
    involutionMap: INVOLUTION_BLUE_RED_YELLOW_GREEN,
    summary:
      'Panel #1 de IMG-000207: {T1↔T4, T6↔T7} en Rojo/Verde y {T2↔T3, T5↔T8} en Azul/Amarillo; su reflejo horizontal exacto es el panel #3.',
    filterHint: 'marcos conjunto A (IMG-000207 #1)',
  },
  {
    id: 'mirrorSetTopMirror',
    shortLabel: 'Marcos conjunto B (#3)',
    title: 'Conjunto maestro de marcos B (Azul/Amarillo · Rojo/Verde)',
    family: 'mirror',
    assetPath: '/assets/aistudio/IMG_20261124_000207_382065f8.jpg',
    assetTag: 'IMG-000207 #3',
    mirrorPartnerId: 'mirrorSetTop',
    mirrorPartnerLabel: 'IMG-000207 #1',
    involutionRule: 'Azul ↔ Rojo · Amarillo ↔ Verde',
    involutionMap: INVOLUTION_BLUE_RED_YELLOW_GREEN,
    summary:
      'Panel #3 de IMG-000207: reflejo exacto del panel #1 bajo Azul ↔ Rojo y Amarillo ↔ Verde ({T1↔T4, T6↔T7} en Azul/Amarillo; {T2↔T3, T5↔T8} en Rojo/Verde).',
    filterHint: 'marcos conjunto B (IMG-000207 #3)',
  },
  {
    id: 'parityPolarMirror',
    shortLabel: 'Espejeo polar (IMG-070052)',
    title: 'Clausura polar por paridad (Rojo/Verde · Amarillo/Azul)',
    family: 'parity',
    assetPath: '/assets/aistudio/IMG_20261123_070052_2e86be46.jpg',
    assetTag: 'IMG-070052',
    mirrorPartnerId: 'parityPolarSwap',
    mirrorPartnerLabel: 'IMG-064557',
    involutionRule: 'Amarillo ↔ Rojo · Azul ↔ Verde',
    involutionMap: INVOLUTION_YELLOW_RED_BLUE_GREEN,
    summary:
      'Empareja P0 {T1,T3,T6,T8} (Rojo › / Verde ‹) con P1 {T2,T4,T5,T7} (Amarillo ‹ / Azul ›); refleja exactamente IMG-064557 por Amarillo ↔ Rojo y Azul ↔ Verde.',
    filterHint: 'espejeo polar paridad (IMG-070052)',
  },
  {
    id: 'parityPolarSwap',
    shortLabel: 'Alterno polar (IMG-064557)',
    title: 'Espejeo alterno por paridad (Amarillo/Azul · Rojo/Verde)',
    family: 'parity',
    assetPath: '/assets/aistudio/IMG_20261123_064557_52d8695d.jpg',
    assetTag: 'IMG-064557',
    mirrorPartnerId: 'parityPolarMirror',
    mirrorPartnerLabel: 'IMG-070052',
    involutionRule: 'Amarillo ↔ Rojo · Azul ↔ Verde',
    involutionMap: INVOLUTION_YELLOW_RED_BLUE_GREEN,
    summary:
      'Asignación recíproca de P0 {T1,T3,T6,T8} (Amarillo › / Azul ‹) y P1 {T2,T4,T5,T7} (Rojo ‹ / Verde ›); su reflejo exacto reproduce IMG-070052.',
    filterHint: 'alterno polar paridad (IMG-064557)',
  },
  {
    id: 'paritySetTop',
    shortLabel: 'Paridad conjunto A (#2)',
    title: 'Conjunto maestro por paridad A (Verde/Rojo · Amarillo/Azul)',
    family: 'parity',
    assetPath: '/assets/aistudio/IMG_20261124_000207_382065f8.jpg',
    assetTag: 'IMG-000207 #2',
    mirrorPartnerId: 'paritySetBottom',
    mirrorPartnerLabel: 'IMG-000207 #6',
    involutionRule: 'Azul ↔ Rojo · Amarillo ↔ Verde',
    involutionMap: INVOLUTION_BLUE_RED_YELLOW_GREEN,
    summary:
      'Panel #2 de IMG-000207: P0 {T1,T3,T6,T8} en Verde › / Rojo ‹ y P1 {T2,T4,T5,T7} en Amarillo ‹ / Azul ›; cierra exactamente en el panel #6.',
    filterHint: 'paridad conjunto A (IMG-000207 #2)',
  },
  {
    id: 'paritySetBottom',
    shortLabel: 'Paridad conjunto B (#6)',
    title: 'Conjunto maestro por paridad B (Amarillo/Azul · Verde/Rojo)',
    family: 'parity',
    assetPath: '/assets/aistudio/IMG_20261124_000207_382065f8.jpg',
    assetTag: 'IMG-000207 #6',
    mirrorPartnerId: 'paritySetTop',
    mirrorPartnerLabel: 'IMG-000207 #2',
    involutionRule: 'Azul ↔ Rojo · Amarillo ↔ Verde',
    involutionMap: INVOLUTION_BLUE_RED_YELLOW_GREEN,
    summary:
      'Panel #6 de IMG-000207: reflejo exacto del panel #2 bajo Azul ↔ Rojo y Amarillo ↔ Verde (P0 en Amarillo › / Azul ‹; P1 en Verde ‹ / Rojo ›).',
    filterHint: 'paridad conjunto B (IMG-000207 #6)',
  },
  {
    id: 'parityMirror',
    shortLabel: 'Espejeo paridad (IMG-025743)',
    title: 'Espejeo por paridad (Rojo/Verde · Azul/Amarillo)',
    family: 'parity',
    assetPath: '/assets/aistudio/IMG_20261123_025743_a2265a38.jpg',
    assetTag: 'IMG-025743',
    mirrorPartnerId: 'parity',
    mirrorPartnerLabel: 'IMG-015713',
    involutionRule: 'Azul ↔ Rojo · Amarillo ↔ Verde',
    involutionMap: INVOLUTION_BLUE_RED_YELLOW_GREEN,
    summary:
      'Reflejo especular de IMG-015713 (panel #8 de IMG-000207): P0 {T1,T3,T6,T8} en Rojo › / Verde ‹ y P1 {T2,T4,T5,T7} en Azul ‹ / Amarillo ›.',
    filterHint: 'espejeo paridad (IMG-025743)',
  },
  {
    id: 'parity',
    shortLabel: 'Cadenas paridad (IMG-015713)',
    title: 'Cadenas base por paridad (Azul/Amarillo · Rojo/Verde)',
    family: 'parity',
    assetPath: '/assets/aistudio/IMG_20261123_015713_b7332827.jpg',
    assetTag: 'IMG-015713',
    mirrorPartnerId: 'parityMirror',
    mirrorPartnerLabel: 'IMG-025743',
    involutionRule: 'Azul ↔ Rojo · Amarillo ↔ Verde',
    involutionMap: INVOLUTION_BLUE_RED_YELLOW_GREEN,
    summary:
      'Coloración base de análisis por paridad (panel #4 de IMG-000207): P0 {T1,T3,T6,T8} en Azul › / Amarillo ‹ y P1 {T2,T4,T5,T7} en Rojo ‹ / Verde ›.',
    filterHint: 'cadenas por paridad (IMG-015713)',
  },
] as const;

function buildMirrorChainSpecs(
  mode: MirrorModeId,
  partnerMap: Record<AnalysisChainColor, AnalysisChainColor>,
  partnerTag: string,
  showPartnerParen: boolean
): TesseractColoringChainSpec[] {
  const assign = MIRROR_COLOR_ASSIGNMENTS[mode];
  const fmtLabel = (c: AnalysisChainColor) =>
    showPartnerParen
      ? `${CHAIN_CAPITALIZED[c]} (↔ ${CHAIN_CAPITALIZED[partnerMap[c]]})`
      : CHAIN_CAPITALIZED[c];
  return [
    {
      id: assign.realInvol,
      label: fmtLabel(assign.realInvol),
      cellIds: ['T1', 'T4', 'T6', 'T7'],
      cubeLabels: ['real', 'involución'],
      modalSwap: 'real (ext _) ↔ involución (int ...)',
      summary: `${partnerTag} {T1↔T4, T6↔T7} · real ext _ ↔ involución int ... · 2 › / 2 ‹`,
    },
    {
      id: assign.virtualEvol,
      label: fmtLabel(assign.virtualEvol),
      cellIds: ['T1', 'T4', 'T6', 'T7'],
      cubeLabels: ['virtual', 'evolución'],
      modalSwap: 'virtual (int ...) ↔ evolución (ext _)',
      summary: `${partnerTag} {T1↔T4, T6↔T7} · virtual int ... ↔ evolución ext _ · 2 ‹ / 2 ›`,
    },
    {
      id: assign.vacioIndiv,
      label: fmtLabel(assign.vacioIndiv),
      cellIds: ['T2', 'T3', 'T5', 'T8'],
      cubeLabels: ['vacío', 'individualidad'],
      modalSwap: 'vacío (ext ...) ↔ individualidad (int _)',
      summary: `${partnerTag} {T2↔T3, T5↔T8} · vacío ext ... ↔ individualidad int _ · 2 ‹ / 2 ›`,
    },
    {
      id: assign.materiaTot,
      label: fmtLabel(assign.materiaTot),
      cellIds: ['T2', 'T3', 'T5', 'T8'],
      cubeLabels: ['materia', 'totalidad'],
      modalSwap: 'materia (int _) ↔ totalidad (ext ...)',
      summary: `${partnerTag} {T2↔T3, T5↔T8} · materia int _ ↔ totalidad ext ... · 2 › / 2 ‹`,
    },
  ];
}

function buildParityChainSpecs(
  mode: ParityModeId,
  partnerMap: Record<AnalysisChainColor, AnalysisChainColor>,
  showPartnerParen: boolean
): TesseractColoringChainSpec[] {
  const assign = PARITY_COLOR_ASSIGNMENTS[mode];
  const fmtLabel = (c: AnalysisChainColor) =>
    showPartnerParen
      ? `${CHAIN_CAPITALIZED[c]} (↔ ${CHAIN_CAPITALIZED[partnerMap[c]]})`
      : CHAIN_CAPITALIZED[c];
  return [
    {
      id: assign.p0Right,
      label: fmtLabel(assign.p0Right),
      parity: 0,
      arrow: '>',
      domain: 'real',
      cellIds: ['T1', 'T3', 'T6', 'T8'],
      cubeLabels: ['real', 'vacío', 'involución', 'individualidad'],
      summary: 'Paridad par {T1, T3, T6, T8} · flujo directo › · real/vacío/involución/individualidad',
    },
    {
      id: assign.p0Left,
      label: fmtLabel(assign.p0Left),
      parity: 0,
      arrow: '<',
      domain: 'virtual',
      cellIds: ['T1', 'T3', 'T6', 'T8'],
      cubeLabels: ['virtual', 'materia', 'evolución', 'totalidad'],
      summary: 'Paridad par {T1, T3, T6, T8} · flujo inverso ‹ · virtual/materia/evolución/totalidad',
    },
    {
      id: assign.p1Left,
      label: fmtLabel(assign.p1Left),
      parity: 1,
      arrow: '<',
      domain: 'virtual',
      cellIds: ['T2', 'T4', 'T5', 'T7'],
      cubeLabels: ['vacío', 'real', 'individualidad', 'involución'],
      summary: 'Paridad impar {T2, T4, T5, T7} · flujo inverso ‹ · vacío/real/individualidad/involución',
    },
    {
      id: assign.p1Right,
      label: fmtLabel(assign.p1Right),
      parity: 1,
      arrow: '>',
      domain: 'real',
      cellIds: ['T2', 'T4', 'T5', 'T7'],
      cubeLabels: ['materia', 'virtual', 'totalidad', 'evolución'],
      summary: 'Paridad impar {T2, T4, T5, T7} · flujo directo › · materia/virtual/totalidad/evolución',
    },
  ];
}

const ANALYSIS_CHAINS_INFO: readonly TesseractAnalysisChainInfo[] = buildParityChainSpecs(
  'parity',
  INVOLUTION_BLUE_RED_YELLOW_GREEN,
  false
).map((c) => ({
  id: c.id,
  label: c.label,
  parity: c.parity!,
  arrow: c.arrow!,
  domain: c.domain!,
  cellIds: c.cellIds,
  cubeLabels: c.cubeLabels as TesseractCubeLabel[],
  summary: c.summary,
}));

const PARITY_MIRROR_CHAINS_INFO: readonly TesseractAnalysisChainInfo[] = buildParityChainSpecs(
  'parityMirror',
  INVOLUTION_BLUE_RED_YELLOW_GREEN,
  true
).map((c) => ({
  id: c.id,
  label: c.label,
  parity: c.parity!,
  arrow: c.arrow!,
  domain: c.domain!,
  cellIds: c.cellIds,
  cubeLabels: c.cubeLabels as TesseractCubeLabel[],
  summary: c.summary,
}));

const MIRROR_CHAINS_INFO: readonly TesseractMirrorChainInfo[] = buildMirrorChainSpecs(
  'mirror',
  INVOLUTION_BLUE_RED_YELLOW_GREEN,
  'Espejeo horizontal',
  false
).map((c) => ({
  id: c.id,
  label: c.label,
  cellIds: c.cellIds,
  cubeLabels: c.cubeLabels as [TesseractCubeLabel, TesseractCubeLabel],
  modalSwap: c.modalSwap!,
  summary: c.summary,
}));

const MIRROR_REFLECTED_CHAINS_INFO: readonly TesseractMirrorChainInfo[] = buildMirrorChainSpecs(
  'mirrorReflected',
  INVOLUTION_BLUE_RED_YELLOW_GREEN,
  'Espejado TSRIMG',
  true
).map((c) => ({
  id: c.id,
  label: c.label,
  cellIds: c.cellIds,
  cubeLabels: c.cubeLabels as [TesseractCubeLabel, TesseractCubeLabel],
  modalSwap: c.modalSwap!,
  summary: c.summary,
}));

export function buildTesseractModel() {
  const resolveParityColor = (
    mode: ParityModeId,
    parity: 0 | 1,
    arrow: '>' | '<'
  ): AnalysisChainColor => {
    const spec = PARITY_COLOR_ASSIGNMENTS[mode];
    if (parity === 0) return arrow === '>' ? spec.p0Right : spec.p0Left;
    return arrow === '<' ? spec.p1Left : spec.p1Right;
  };

  const resolveMirrorColor = (
    mode: MirrorModeId,
    cubeLabel: TesseractCubeLabel
  ): AnalysisChainColor => {
    const spec = MIRROR_COLOR_ASSIGNMENTS[mode];
    if (cubeLabel === 'real' || cubeLabel === 'involución') return spec.realInvol;
    if (cubeLabel === 'virtual' || cubeLabel === 'evolución') return spec.virtualEvol;
    if (cubeLabel === 'vacío' || cubeLabel === 'individualidad') return spec.vacioIndiv;
    return spec.materiaTot;
  };

  const mkRel = (
    parity: 0 | 1,
    left: string,
    arrow: '>' | '<',
    line: '_' | '...',
    right: string,
    cube: 'exterior' | 'interior',
    cubeLabel: TesseractCubeLabel
  ): TesseractRelation => {
    const chains: Record<TesseractColoringId, AnalysisChainColor> = {
      mirrorReflected: resolveMirrorColor('mirrorReflected', cubeLabel),
      mirror: resolveMirrorColor('mirror', cubeLabel),
      mirrorFrameSwap: resolveMirrorColor('mirrorFrameSwap', cubeLabel),
      mirrorFrameSwapMirror: resolveMirrorColor('mirrorFrameSwapMirror', cubeLabel),
      mirrorSetTop: resolveMirrorColor('mirrorSetTop', cubeLabel),
      mirrorSetTopMirror: resolveMirrorColor('mirrorSetTopMirror', cubeLabel),
      parityPolarMirror: resolveParityColor('parityPolarMirror', parity, arrow),
      parityPolarSwap: resolveParityColor('parityPolarSwap', parity, arrow),
      paritySetTop: resolveParityColor('paritySetTop', parity, arrow),
      paritySetBottom: resolveParityColor('paritySetBottom', parity, arrow),
      parityMirror: resolveParityColor('parityMirror', parity, arrow),
      parity: resolveParityColor('parity', parity, arrow),
    };
    return {
      left,
      arrow,
      line,
      right,
      domain: arrow === '>' ? 'real' : 'virtual',
      cube,
      cubeLabel,
      analysisChain: chains.parity,
      mirrorChain: chains.mirror,
      parityMirrorChain: chains.parityMirror,
      mirrorReflectedChain: chains.mirrorReflected,
      chains,
      notation: `${left} ${arrow} ${line} ${arrow} ${right}`,
    };
  };

  const mkCell = (spec: {
    id: string;
    index: number;
    row: 'superior' | 'inferior';
    col: 1 | 2 | 3 | 4;
    axisPair: string;
    exteriorLabel: TesseractCubeLabel;
    exteriorLine: '_' | '...';
    interiorLabel: TesseractCubeLabel;
    interiorLine: '_' | '...';
    coords: [0 | 1, 0 | 1, 0 | 1];
    parity: 0 | 1;
    half: string;
    relations: [TesseractRelation, TesseractRelation];
    neighbors: { horizontal: string; vertical: string; diagonal: string };
  }): TesseractCell => {
    const extRel = spec.relations.find((r) => r.cube === 'exterior')!;
    const intRel = spec.relations.find((r) => r.cube === 'interior')!;
    return {
      ...spec,
      exteriorChain: extRel.chains.parity,
      exteriorMirrorChain: extRel.chains.mirror,
      exteriorParityMirrorChain: extRel.chains.parityMirror,
      exteriorMirrorReflectedChain: extRel.chains.mirrorReflected,
      exteriorChains: { ...extRel.chains },
      interiorChain: intRel.chains.parity,
      interiorMirrorChain: intRel.chains.mirror,
      interiorParityMirrorChain: intRel.chains.parityMirror,
      interiorMirrorReflectedChain: intRel.chains.mirrorReflected,
      interiorChains: { ...intRel.chains },
    };
  };

  const cells: TesseractCell[] = [
    mkCell({
      id: 'T1',
      index: 1,
      row: 'superior',
      col: 1,
      axisPair: 'real / virtual',
      exteriorLabel: 'real',
      exteriorLine: '_',
      interiorLabel: 'virtual',
      interiorLine: '...',
      coords: [0, 0, 0],
      parity: 0,
      half: 'Parte superior · #1',
      relations: [
        mkRel(0, 'cuerpo', '>', '_', 'universo', 'exterior', 'real'),
        mkRel(0, 'internet', '<', '...', 'IA', 'interior', 'virtual'),
      ],
      neighbors: { horizontal: 'T4', vertical: 'T5', diagonal: 'T8' },
    }),
    mkCell({
      id: 'T2',
      index: 2,
      row: 'superior',
      col: 2,
      axisPair: 'materia / vacío',
      exteriorLabel: 'vacío',
      exteriorLine: '...',
      interiorLabel: 'materia',
      interiorLine: '_',
      coords: [0, 1, 0],
      parity: 1,
      half: 'Parte superior · #2',
      relations: [
        mkRel(1, 'individualidad', '<', '...', 'totalidad', 'exterior', 'vacío'),
        mkRel(1, 'totalidad', '>', '_', 'individualidad', 'interior', 'materia'),
      ],
      neighbors: { horizontal: 'T3', vertical: 'T6', diagonal: 'T7' },
    }),
    mkCell({
      id: 'T3',
      index: 3,
      row: 'superior',
      col: 3,
      axisPair: 'materia / vacío',
      exteriorLabel: 'vacío',
      exteriorLine: '...',
      interiorLabel: 'materia',
      interiorLine: '_',
      coords: [0, 1, 1],
      parity: 0,
      half: 'Parte superior · #3',
      relations: [
        mkRel(0, 'totalidad', '>', '...', 'individualidad', 'exterior', 'vacío'),
        mkRel(0, 'individualidad', '<', '_', 'totalidad', 'interior', 'materia'),
      ],
      neighbors: { horizontal: 'T2', vertical: 'T7', diagonal: 'T6' },
    }),
    mkCell({
      id: 'T4',
      index: 4,
      row: 'superior',
      col: 4,
      axisPair: 'real / virtual',
      exteriorLabel: 'real',
      exteriorLine: '_',
      interiorLabel: 'virtual',
      interiorLine: '...',
      coords: [0, 0, 1],
      parity: 1,
      half: 'Parte superior · #4',
      relations: [
        mkRel(1, 'universo', '<', '_', 'cuerpo', 'exterior', 'real'),
        mkRel(1, 'IA', '>', '...', 'internet', 'interior', 'virtual'),
      ],
      neighbors: { horizontal: 'T1', vertical: 'T8', diagonal: 'T5' },
    }),
    mkCell({
      id: 'T5',
      index: 5,
      row: 'inferior',
      col: 1,
      axisPair: 'individualidad / totalidad',
      exteriorLabel: 'totalidad',
      exteriorLine: '...',
      interiorLabel: 'individualidad',
      interiorLine: '_',
      coords: [1, 0, 0],
      parity: 1,
      half: 'Parte inferior · #1',
      relations: [
        mkRel(1, 'cuerpo', '<', '_', 'universo', 'interior', 'individualidad'),
        mkRel(1, 'internet', '>', '...', 'IA', 'exterior', 'totalidad'),
      ],
      neighbors: { horizontal: 'T8', vertical: 'T1', diagonal: 'T4' },
    }),
    mkCell({
      id: 'T6',
      index: 6,
      row: 'inferior',
      col: 2,
      axisPair: 'evolución / involución',
      exteriorLabel: 'evolución',
      exteriorLine: '_',
      interiorLabel: 'involución',
      interiorLine: '...',
      coords: [1, 1, 0],
      parity: 0,
      half: 'Parte inferior · #2',
      relations: [
        mkRel(0, 'individualidad', '>', '...', 'totalidad', 'interior', 'involución'),
        mkRel(0, 'totalidad', '<', '_', 'individualidad', 'exterior', 'evolución'),
      ],
      neighbors: { horizontal: 'T7', vertical: 'T2', diagonal: 'T3' },
    }),
    mkCell({
      id: 'T7',
      index: 7,
      row: 'inferior',
      col: 3,
      axisPair: 'evolución / involución',
      exteriorLabel: 'evolución',
      exteriorLine: '_',
      interiorLabel: 'involución',
      interiorLine: '...',
      coords: [1, 1, 1],
      parity: 1,
      half: 'Parte inferior · #3',
      relations: [
        mkRel(1, 'totalidad', '<', '...', 'individualidad', 'interior', 'involución'),
        mkRel(1, 'individualidad', '>', '_', 'totalidad', 'exterior', 'evolución'),
      ],
      neighbors: { horizontal: 'T6', vertical: 'T3', diagonal: 'T2' },
    }),
    mkCell({
      id: 'T8',
      index: 8,
      row: 'inferior',
      col: 4,
      axisPair: 'individualidad / totalidad',
      exteriorLabel: 'totalidad',
      exteriorLine: '...',
      interiorLabel: 'individualidad',
      interiorLine: '_',
      coords: [1, 0, 1],
      parity: 0,
      half: 'Parte inferior · #4',
      relations: [
        mkRel(0, 'universo', '>', '_', 'cuerpo', 'interior', 'individualidad'),
        mkRel(0, 'IA', '<', '...', 'internet', 'exterior', 'totalidad'),
      ],
      neighbors: { horizontal: 'T5', vertical: 'T4', diagonal: 'T1' },
    }),
  ];

  const allRealUseRightArrow = cells.every((c) =>
    c.relations.every((r) => (r.domain === 'real' ? r.arrow === '>' : r.arrow === '<'))
  );
  const allHaveOneRealOneVirtual = cells.every(
    (c) =>
      c.relations.filter((r) => r.domain === 'real').length === 1 &&
      c.relations.filter((r) => r.domain === 'virtual').length === 1
  );
  const allHaveOneContinuousOneDashed = cells.every(
    (c) =>
      c.exteriorLine !== c.interiorLine &&
      c.relations.filter((r) => r.line === '_').length === 1 &&
      c.relations.filter((r) => r.line === '...').length === 1
  );
  const allCubeLinesMatchHeader = cells.every((c) => {
    const extRel = c.relations.find((r) => r.cube === 'exterior');
    const intRel = c.relations.find((r) => r.cube === 'interior');
    if (!extRel || !intRel) return false;
    const allModesDistinct = COLORING_DEFINITIONS.every(
      (def) => c.exteriorChains[def.id] !== c.interiorChains[def.id]
    );
    return (
      c.exteriorLine !== c.interiorLine &&
      c.exteriorLabel !== c.interiorLabel &&
      c.exteriorChain !== c.interiorChain &&
      c.exteriorMirrorChain !== c.interiorMirrorChain &&
      c.exteriorParityMirrorChain !== c.interiorParityMirrorChain &&
      c.exteriorMirrorReflectedChain !== c.interiorMirrorReflectedChain &&
      allModesDistinct &&
      extRel.cubeLabel === c.exteriorLabel &&
      extRel.line === c.exteriorLine &&
      COLORING_DEFINITIONS.every((def) => extRel.chains[def.id] === c.exteriorChains[def.id]) &&
      intRel.cubeLabel === c.interiorLabel &&
      intRel.line === c.interiorLine &&
      COLORING_DEFINITIONS.every((def) => intRel.chains[def.id] === c.interiorChains[def.id])
    );
  });
  const realArrowCount = cells.reduce(
    (acc, c) => acc + c.relations.filter((r) => r.arrow === '>').length,
    0
  );
  const virtualArrowCount = cells.reduce(
    (acc, c) => acc + c.relations.filter((r) => r.arrow === '<').length,
    0
  );
  const continuousExtCount = cells.filter((c) => c.exteriorLine === '_').length;
  const dashedExtCount = cells.filter((c) => c.exteriorLine === '...').length;

  const cellById = new Map(cells.map((c) => [c.id, c]));

  const isMirrorColoringBalanced = (
    mode: MirrorModeId,
    chains: TesseractColoringChainSpec[]
  ): boolean =>
    chains.length === 4 &&
    chains.every((mirror) => {
      const mirrorRels = cells.flatMap((c) =>
        c.relations.filter((r) => r.chains[mode] === mirror.id).map((r) => ({ cell: c, rel: r }))
      );
      if (mirrorRels.length !== 4) return false;
      const cellIdsMatch = mirrorRels.map((x) => x.cell.id).join(',') === mirror.cellIds.join(',');
      const labels = new Set(mirrorRels.map((x) => x.rel.cubeLabel));
      const rightCount = mirrorRels.filter((x) => x.rel.arrow === '>').length;
      const leftCount = mirrorRels.filter((x) => x.rel.arrow === '<').length;
      const extCount = mirrorRels.filter((x) => x.rel.cube === 'exterior').length;
      const intCount = mirrorRels.filter((x) => x.rel.cube === 'interior').length;
      const solidCount = mirrorRels.filter((x) => x.rel.line === '_').length;
      const dashedCount = mirrorRels.filter((x) => x.rel.line === '...').length;
      const horizPreserved = mirrorRels.every((x) => {
        const horiz = cellById.get(x.cell.neighbors.horizontal);
        return Boolean(
          horiz?.relations.some(
            (hr) =>
              hr.chains[mode] === mirror.id &&
              hr.cubeLabel === x.rel.cubeLabel &&
              hr.arrow !== x.rel.arrow
          )
        );
      });
      return (
        cellIdsMatch &&
        labels.size === 2 &&
        mirror.cubeLabels.every((lab) => labels.has(lab as TesseractCubeLabel)) &&
        rightCount === 2 &&
        leftCount === 2 &&
        extCount === 2 &&
        intCount === 2 &&
        solidCount === 2 &&
        dashedCount === 2 &&
        horizPreserved
      );
    });

  const isParityColoringBalanced = (
    mode: ParityModeId,
    chains: TesseractColoringChainSpec[]
  ): boolean =>
    chains.length === 4 &&
    chains.every((chain) => {
      const chainRels = cells.flatMap((c) =>
        c.relations.filter((r) => r.chains[mode] === chain.id).map((r) => ({ cell: c, rel: r }))
      );
      if (chainRels.length !== 4) return false;
      const cellIdsMatch = chainRels.map((x) => x.cell.id).join(',') === chain.cellIds.join(',');
      const combos = new Set(chainRels.map((x) => `${x.rel.cube}:${x.rel.line}`));
      const labels = new Set(chainRels.map((x) => x.rel.cubeLabel));
      const sameArrow = chainRels.every((x) => x.rel.arrow === chain.arrow);
      const horizOpposite = chainRels.every((x) => {
        const horiz = cellById.get(x.cell.neighbors.horizontal);
        return Boolean(
          horiz?.relations.some(
            (hr) => hr.cubeLabel === x.rel.cubeLabel && hr.arrow !== x.rel.arrow
          )
        );
      });
      return (
        cellIdsMatch &&
        combos.size === 4 &&
        chain.cubeLabels.every((lab) => labels.has(lab as TesseractCubeLabel)) &&
        sameArrow &&
        horizOpposite
      );
    });

  const colorings: TesseractColoringSpec[] = COLORING_DEFINITIONS.map((def) => {
    const showParen = def.id === 'mirrorReflected' || def.id === 'parityMirror';
    const chains =
      def.family === 'mirror'
        ? buildMirrorChainSpecs(
            def.id as MirrorModeId,
            def.involutionMap,
            def.id === 'mirrorReflected' ? 'Espejado TSRIMG' : 'Espejeo horizontal',
            showParen
          )
        : buildParityChainSpecs(def.id as ParityModeId, def.involutionMap, showParen);
    const balanced =
      def.family === 'mirror'
        ? isMirrorColoringBalanced(def.id as MirrorModeId, chains)
        : isParityColoringBalanced(def.id as ParityModeId, chains);

    return {
      ...def,
      chains,
      balanced,
    };
  });

  const byMode = new Map(colorings.map((c) => [c.id, c]));

  const allColoringInvolutionsExact = colorings.every((coloring) => {
    const partner = byMode.get(coloring.mirrorPartnerId);
    if (!partner || partner.mirrorPartnerId !== coloring.id) return false;
    return cells.every((cell) =>
      cell.relations.every((rel) => {
        const mapped = coloring.involutionMap[rel.chains[coloring.id]];
        const partnerColor = rel.chains[coloring.mirrorPartnerId];
        return mapped === partnerColor;
      })
    );
  });

  const allAnalysisChainsBalanced = Boolean(byMode.get('parity')?.balanced);
  const allParityMirrorChainsBalanced = Boolean(byMode.get('parityMirror')?.balanced);
  const allMirrorChainsBalanced = Boolean(byMode.get('mirror')?.balanced);
  const allMirrorReflectedChainsBalanced = Boolean(byMode.get('mirrorReflected')?.balanced);
  const allColoringsClosed =
    colorings.length === 12 &&
    allCubeLinesMatchHeader &&
    allColoringInvolutionsExact &&
    colorings.every((c) => c.balanced);

  const mkCleanRel = (
    cubeLabel: 'real' | 'virtual' | 'materia' | 'vacío',
    left: string,
    arrow: '>' | '<',
    line: '_' | '...',
    right: string,
    cube: 'exterior' | 'interior',
    strokeStyle: 'recta' | 'bucle',
    loopSense?: 'antihorario' | 'horario'
  ): TesseractCleanRelation => {
    const domain: 'real' | 'virtual' = line === '_' ? 'real' : 'virtual';
    return {
      left,
      arrow,
      line,
      right,
      domain,
      cube,
      cubeLabel,
      strokeStyle,
      ...(loopSense ? { loopSense } : {}),
      notation: `${left} ${arrow} ${line} ${arrow} ${right}`,
    };
  };

  const cleanCells: TesseractCleanCell[] = [
    {
      id: 'T1',
      index: 1,
      row: 'superior',
      col: 1,
      axisPair: 'real / virtual',
      domainLegend: 'continuo = real',
      exteriorLabel: 'real',
      exteriorLine: '_',
      interiorLabel: 'virtual',
      interiorLine: '...',
      coords: [0, 0, 0],
      parity: 0,
      half: 'Parte superior · #1',
      relations: [
        mkCleanRel('real', 'cuerpo', '>', '_', 'universo', 'exterior', 'bucle', 'horario'),
        mkCleanRel('virtual', 'IA', '<', '...', 'internet', 'interior', 'recta'),
      ],
      neighbors: { horizontal: 'T4', vertical: 'T5', diagonal: 'T8' },
    },
    {
      id: 'T2',
      index: 2,
      row: 'superior',
      col: 2,
      axisPair: 'materia / vacío',
      domainLegend: 'continuo = materia',
      exteriorLabel: 'vacío',
      exteriorLine: '...',
      interiorLabel: 'materia',
      interiorLine: '_',
      coords: [0, 1, 0],
      parity: 1,
      half: 'Parte superior · #2',
      relations: [
        mkCleanRel('vacío', 'internet', '<', '...', 'IA', 'exterior', 'recta'),
        mkCleanRel('materia', 'universo', '>', '_', 'cuerpo', 'interior', 'bucle', 'horario'),
      ],
      neighbors: { horizontal: 'T3', vertical: 'T6', diagonal: 'T7' },
    },
    {
      id: 'T3',
      index: 3,
      row: 'superior',
      col: 3,
      axisPair: 'materia / vacío',
      domainLegend: 'continuo = materia',
      exteriorLabel: 'vacío',
      exteriorLine: '...',
      interiorLabel: 'materia',
      interiorLine: '_',
      coords: [0, 1, 1],
      parity: 0,
      half: 'Parte superior · #3',
      relations: [
        mkCleanRel('vacío', 'IA', '>', '...', 'internet', 'exterior', 'bucle', 'horario'),
        mkCleanRel('materia', 'cuerpo', '<', '_', 'universo', 'interior', 'recta'),
      ],
      neighbors: { horizontal: 'T2', vertical: 'T7', diagonal: 'T6' },
    },
    {
      id: 'T4',
      index: 4,
      row: 'superior',
      col: 4,
      axisPair: 'real / virtual',
      domainLegend: 'continuo = real',
      exteriorLabel: 'real',
      exteriorLine: '_',
      interiorLabel: 'virtual',
      interiorLine: '...',
      coords: [0, 0, 1],
      parity: 1,
      half: 'Parte superior · #4',
      relations: [
        mkCleanRel('real', 'universo', '<', '_', 'cuerpo', 'exterior', 'recta'),
        mkCleanRel('virtual', 'internet', '>', '...', 'IA', 'interior', 'bucle', 'horario'),
      ],
      neighbors: { horizontal: 'T1', vertical: 'T8', diagonal: 'T5' },
    },
    {
      id: 'T5',
      index: 5,
      row: 'inferior',
      col: 1,
      axisPair: 'materia / vacío',
      domainLegend: 'continuo = materia',
      exteriorLabel: 'vacío',
      exteriorLine: '...',
      interiorLabel: 'materia',
      interiorLine: '_',
      coords: [1, 0, 0],
      parity: 1,
      half: 'Parte inferior · #1',
      relations: [
        mkCleanRel('vacío', 'IA', '>', '...', 'internet', 'exterior', 'recta'),
        mkCleanRel('materia', 'cuerpo', '<', '_', 'universo', 'interior', 'bucle', 'antihorario'),
      ],
      neighbors: { horizontal: 'T8', vertical: 'T1', diagonal: 'T4' },
    },
    {
      id: 'T6',
      index: 6,
      row: 'inferior',
      col: 2,
      axisPair: 'real / virtual',
      domainLegend: 'continuo = real',
      exteriorLabel: 'real',
      exteriorLine: '_',
      interiorLabel: 'virtual',
      interiorLine: '...',
      coords: [1, 1, 0],
      parity: 0,
      half: 'Parte inferior · #2',
      relations: [
        mkCleanRel('real', 'universo', '<', '_', 'cuerpo', 'exterior', 'bucle', 'antihorario'),
        mkCleanRel('virtual', 'internet', '>', '...', 'IA', 'interior', 'recta'),
      ],
      neighbors: { horizontal: 'T7', vertical: 'T2', diagonal: 'T3' },
    },
    {
      id: 'T7',
      index: 7,
      row: 'inferior',
      col: 3,
      axisPair: 'real / virtual',
      domainLegend: 'continuo = real',
      exteriorLabel: 'real',
      exteriorLine: '_',
      interiorLabel: 'virtual',
      interiorLine: '...',
      coords: [1, 1, 1],
      parity: 1,
      half: 'Parte inferior · #3',
      relations: [
        mkCleanRel('real', 'cuerpo', '>', '_', 'universo', 'exterior', 'recta'),
        mkCleanRel('virtual', 'IA', '<', '...', 'internet', 'interior', 'bucle', 'antihorario'),
      ],
      neighbors: { horizontal: 'T6', vertical: 'T3', diagonal: 'T2' },
    },
    {
      id: 'T8',
      index: 8,
      row: 'inferior',
      col: 4,
      axisPair: 'materia / vacío',
      domainLegend: 'continuo = materia',
      exteriorLabel: 'vacío',
      exteriorLine: '...',
      interiorLabel: 'materia',
      interiorLine: '_',
      coords: [1, 0, 1],
      parity: 0,
      half: 'Parte inferior · #4',
      relations: [
        mkCleanRel('vacío', 'internet', '<', '...', 'IA', 'exterior', 'bucle', 'antihorario'),
        mkCleanRel('materia', 'universo', '>', '_', 'cuerpo', 'interior', 'recta'),
      ],
      neighbors: { horizontal: 'T5', vertical: 'T4', diagonal: 'T1' },
    },
  ];

  const cleanById = new Map(cleanCells.map((c) => [c.id, c]));
  const realVirtualSet = new Set(['T1', 'T4', 'T6', 'T7']);
  const cleanFormCheckerboardDomainValid = cleanCells.every((c) => {
    const isRealVirtual = realVirtualSet.has(c.id);
    const expectedLegend: 'continuo = real' | 'continuo = materia' = isRealVirtual
      ? 'continuo = real'
      : 'continuo = materia';
    const expectedAxisPair: 'real / virtual' | 'materia / vacío' = isRealVirtual
      ? 'real / virtual'
      : 'materia / vacío';
    if (c.domainLegend !== expectedLegend || c.axisPair !== expectedAxisPair) return false;
    if (c.exteriorLine === c.interiorLine || c.exteriorLabel === c.interiorLabel) return false;
    const expectedSolidLabel = isRealVirtual ? 'real' : 'materia';
    const expectedDashedLabel = isRealVirtual ? 'virtual' : 'vacío';
    const extMatches =
      c.exteriorLine === (isRealVirtual ? '_' : '...') &&
      c.exteriorLabel === (c.exteriorLine === '_' ? expectedSolidLabel : expectedDashedLabel);
    const intMatches =
      c.interiorLine === (isRealVirtual ? '...' : '_') &&
      c.interiorLabel === (c.interiorLine === '_' ? expectedSolidLabel : expectedDashedLabel);
    const relsMatch = c.relations.every(
      (r) =>
        r.domain === (r.line === '_' ? 'real' : 'virtual') &&
        r.cubeLabel === (r.line === '_' ? expectedSolidLabel : expectedDashedLabel) &&
        (r.cube === 'exterior' ? r.line === c.exteriorLine : r.line === c.interiorLine)
    );
    return extMatches && intMatches && relsMatch;
  });

  const cleanFormOneLoopPerCell = cleanCells.every((c) => {
    const rects = c.relations.filter((r) => r.strokeStyle === 'recta' && !r.loopSense);
    const loops = c.relations.filter((r) => r.strokeStyle === 'bucle');
    if (rects.length !== 1 || loops.length !== 1) return false;
    const loop = loops[0];
    const loopPairOk =
      c.col <= 2
        ? loop.left === 'cuerpo' || loop.left === 'universo'
        : loop.left === 'IA' || loop.left === 'internet';
    const senseOk =
      c.row === 'superior'
        ? loop.loopSense === 'horario' && loop.arrow === '>'
        : loop.loopSense === 'antihorario' && loop.arrow === '<';
    return loopPairOk && senseOk;
  });

  const cleanFormAllHaveOneRealOneVirtual = cleanCells.every(
    (c) =>
      c.relations.filter((r) => r.domain === 'real').length === 1 &&
      c.relations.filter((r) => r.domain === 'virtual').length === 1 &&
      c.relations.filter((r) => r.line === '_').length === 1 &&
      c.relations.filter((r) => r.line === '...').length === 1 &&
      c.relations.filter((r) => r.arrow === '>').length === 1 &&
      c.relations.filter((r) => r.arrow === '<').length === 1
  );

  const arrowStyleMap = new Map<
    string,
    { dir: string; straight: number; loop: number; labels: Set<string>; lines: Set<string> }
  >();
  const distinctDirs = new Set<string>();
  for (const c of cleanCells) {
    for (const r of c.relations) {
      const dir = r.arrow === '>' ? `${r.left} → ${r.right}` : `${r.right} → ${r.left}`;
      distinctDirs.add(dir);
      const bucketKey = `${dir}::${r.cubeLabel}::${r.line}`;
      const bucket = arrowStyleMap.get(bucketKey) ?? {
        dir,
        straight: 0,
        loop: 0,
        labels: new Set<string>(),
        lines: new Set<string>(),
      };
      if (r.strokeStyle === 'recta') bucket.straight += 1;
      else bucket.loop += 1;
      bucket.labels.add(r.cubeLabel);
      bucket.lines.add(r.line);
      arrowStyleMap.set(bucketKey, bucket);
    }
  }
  const cleanFormEachArrowBalancedByDomain =
    distinctDirs.size === 4 &&
    arrowStyleMap.size === 4 &&
    [...arrowStyleMap.values()].every(
      (b) => b.straight === 2 && b.loop === 2 && b.labels.size === 1 && b.lines.size === 1
    );

  const cleanFormAllHorizontalMirrorsExact = cleanCells.every((c) => {
    const h = cleanById.get(c.neighbors.horizontal);
    if (!h) return false;
    return (
      h.axisPair === c.axisPair &&
      h.domainLegend === c.domainLegend &&
      h.exteriorLine === c.exteriorLine &&
      h.interiorLine === c.interiorLine &&
      h.exteriorLabel === c.exteriorLabel &&
      h.interiorLabel === c.interiorLabel &&
      c.relations.every((r, idx) => {
        const hr = h.relations[idx];
        return (
          hr.cube === r.cube &&
          hr.cubeLabel === r.cubeLabel &&
          hr.line === r.line &&
          hr.domain === r.domain &&
          hr.strokeStyle !== r.strokeStyle &&
          hr.left !== r.left &&
          hr.right !== r.right &&
          hr.arrow !== r.arrow
        );
      })
    );
  });

  const cleanFormAllVerticalMirrorsExact = cleanCells.every((c) => {
    const v = cleanById.get(c.neighbors.vertical);
    if (!v) return false;
    return (
      v.axisPair !== c.axisPair &&
      v.domainLegend !== c.domainLegend &&
      v.exteriorLine === c.interiorLine &&
      v.interiorLine === c.exteriorLine &&
      v.exteriorLabel !== c.exteriorLabel &&
      v.interiorLabel !== c.interiorLabel &&
      c.relations.every((r, idx) => {
        const vr = v.relations[1 - idx];
        return (
          vr.domain === r.domain &&
          vr.cube !== r.cube &&
          vr.cubeLabel !== r.cubeLabel &&
          vr.line === r.line &&
          vr.strokeStyle === r.strokeStyle &&
          vr.left === r.left &&
          vr.right === r.right &&
          vr.arrow !== r.arrow
        );
      })
    );
  });

  const cleanFormOmitsPolarityLabels = cleanCells.every(
    (c) =>
      c.polarityLeft === undefined &&
      c.polarityRight === undefined &&
      c.relations.every((r) => r.leftPolarity === undefined && r.rightPolarity === undefined)
  );
  const cleanFormVerified =
    cleanCells.length === 8 &&
    cleanFormCheckerboardDomainValid &&
    cleanFormOneLoopPerCell &&
    cleanFormAllHaveOneRealOneVirtual &&
    cleanFormEachArrowBalancedByDomain &&
    cleanFormAllHorizontalMirrorsExact &&
    cleanFormAllVerticalMirrorsExact &&
    cleanFormOmitsPolarityLabels;

  const mkSide = (
    label: TwoLineConceptLabel,
    styleGlyph: '⧠' | '⿻',
    arrow: TwoLineArrow,
    wordColor: TwoLineTraceColor,
    arrowColor: TwoLineTraceColor
  ): TwoLineSide => ({
    label,
    style: styleGlyph === '⧠' ? 'continua' : 'superpuesta',
    styleGlyph,
    arrow,
    sense: arrow === '→' || arrow === '⟳' ? 'fwd' : 'bwd',
    wordColor,
    arrowColor,
  });

  const rawTwoLineCells: Array<Omit<TwoLineCell, 'partners'>> = [
    // Bloque 1 · Portadores sup. (recta -> inner, bucle -> outer; ⧠ -> {azul,amarillo}, ⿻ -> {verde,rojo})
    {
      id: 1,
      blockIndex: 1,
      blockLabel: 'Bloque 1 · Portadores sup.',
      pairKind: 'portador',
      lineType: 'recta',
      arrowPlacement: 'inner',
      pairKey: 'cuerpo/internet',
      left: mkSide('cuerpo', '⧠', '→', 'azul', 'amarillo'),
      right: mkSide('internet', '⿻', '←', 'verde', 'rojo'),
    },
    {
      id: 2,
      blockIndex: 1,
      blockLabel: 'Bloque 1 · Portadores sup.',
      pairKind: 'portador',
      lineType: 'bucle',
      arrowPlacement: 'outer',
      pairKey: 'cuerpo/internet',
      left: mkSide('internet', '⿻', '⟲', 'rojo', 'verde'),
      right: mkSide('cuerpo', '⧠', '⟳', 'amarillo', 'azul'),
    },
    {
      id: 3,
      blockIndex: 1,
      blockLabel: 'Bloque 1 · Portadores sup.',
      pairKind: 'portador',
      lineType: 'bucle',
      arrowPlacement: 'outer',
      pairKey: 'universo/IA',
      left: mkSide('universo', '⧠', '⟳', 'amarillo', 'azul'),
      right: mkSide('IA', '⿻', '⟲', 'rojo', 'verde'),
    },
    {
      id: 4,
      blockIndex: 1,
      blockLabel: 'Bloque 1 · Portadores sup.',
      pairKind: 'portador',
      lineType: 'recta',
      arrowPlacement: 'inner',
      pairKey: 'universo/IA',
      left: mkSide('IA', '⿻', '←', 'verde', 'rojo'),
      right: mkSide('universo', '⧠', '→', 'azul', 'amarillo'),
    },
    // Bloque 2 · Dominios sup. (recta -> outer, bucle -> inner; vacío=azul/amarillo, virtual=amarillo/azul, materia=verde/rojo, real=rojo/verde)
    {
      id: 5,
      blockIndex: 2,
      blockLabel: 'Bloque 2 · Dominios sup.',
      pairKind: 'dominio',
      lineType: 'recta',
      arrowPlacement: 'outer',
      pairKey: 'materia/vacío',
      left: mkSide('materia', '⧠', '→', 'verde', 'rojo'),
      right: mkSide('vacío', '⿻', '←', 'azul', 'amarillo'),
    },
    {
      id: 6,
      blockIndex: 2,
      blockLabel: 'Bloque 2 · Dominios sup.',
      pairKind: 'dominio',
      lineType: 'bucle',
      arrowPlacement: 'inner',
      pairKey: 'virtual/real',
      left: mkSide('virtual', '⿻', '⟲', 'amarillo', 'azul'),
      right: mkSide('real', '⧠', '⟳', 'rojo', 'verde'),
    },
    {
      id: 7,
      blockIndex: 2,
      blockLabel: 'Bloque 2 · Dominios sup.',
      pairKind: 'dominio',
      lineType: 'bucle',
      arrowPlacement: 'inner',
      pairKey: 'virtual/real',
      left: mkSide('real', '⧠', '⟳', 'rojo', 'verde'),
      right: mkSide('virtual', '⿻', '⟲', 'amarillo', 'azul'),
    },
    {
      id: 8,
      blockIndex: 2,
      blockLabel: 'Bloque 2 · Dominios sup.',
      pairKind: 'dominio',
      lineType: 'recta',
      arrowPlacement: 'outer',
      pairKey: 'materia/vacío',
      left: mkSide('vacío', '⿻', '←', 'azul', 'amarillo'),
      right: mkSide('materia', '⧠', '→', 'verde', 'rojo'),
    },
    // Bloque 3 · Dominios inf. (recta -> inner, bucle -> outer)
    {
      id: 9,
      blockIndex: 3,
      blockLabel: 'Bloque 3 · Dominios inf.',
      pairKind: 'dominio',
      lineType: 'recta',
      arrowPlacement: 'inner',
      pairKey: 'materia/vacío',
      left: mkSide('vacío', '⿻', '→', 'azul', 'amarillo'),
      right: mkSide('materia', '⧠', '←', 'verde', 'rojo'),
    },
    {
      id: 10,
      blockIndex: 3,
      blockLabel: 'Bloque 3 · Dominios inf.',
      pairKind: 'dominio',
      lineType: 'bucle',
      arrowPlacement: 'outer',
      pairKey: 'virtual/real',
      left: mkSide('real', '⧠', '⟲', 'rojo', 'verde'),
      right: mkSide('virtual', '⿻', '⟳', 'amarillo', 'azul'),
    },
    {
      id: 11,
      blockIndex: 3,
      blockLabel: 'Bloque 3 · Dominios inf.',
      pairKind: 'dominio',
      lineType: 'bucle',
      arrowPlacement: 'outer',
      pairKey: 'virtual/real',
      left: mkSide('virtual', '⿻', '⟳', 'amarillo', 'azul'),
      right: mkSide('real', '⧠', '⟲', 'rojo', 'verde'),
    },
    {
      id: 12,
      blockIndex: 3,
      blockLabel: 'Bloque 3 · Dominios inf.',
      pairKind: 'dominio',
      lineType: 'recta',
      arrowPlacement: 'inner',
      pairKey: 'materia/vacío',
      left: mkSide('materia', '⧠', '←', 'verde', 'rojo'),
      right: mkSide('vacío', '⿻', '→', 'azul', 'amarillo'),
    },
    // Bloque 4 · Portadores inf. (recta -> outer, bucle -> inner; ⧠ -> {azul,amarillo}, ⿻ -> {verde,rojo})
    {
      id: 13,
      blockIndex: 4,
      blockLabel: 'Bloque 4 · Portadores inf.',
      pairKind: 'portador',
      lineType: 'recta',
      arrowPlacement: 'outer',
      pairKey: 'cuerpo/internet',
      left: mkSide('cuerpo', '⿻', '→', 'rojo', 'verde'),
      right: mkSide('internet', '⧠', '←', 'azul', 'amarillo'),
    },
    {
      id: 14,
      blockIndex: 4,
      blockLabel: 'Bloque 4 · Portadores inf.',
      pairKind: 'portador',
      lineType: 'bucle',
      arrowPlacement: 'inner',
      pairKey: 'cuerpo/internet',
      left: mkSide('internet', '⧠', '⟲', 'amarillo', 'azul'),
      right: mkSide('cuerpo', '⿻', '⟳', 'verde', 'rojo'),
    },
    {
      id: 15,
      blockIndex: 4,
      blockLabel: 'Bloque 4 · Portadores inf.',
      pairKind: 'portador',
      lineType: 'bucle',
      arrowPlacement: 'inner',
      pairKey: 'universo/IA',
      left: mkSide('universo', '⿻', '⟳', 'rojo', 'verde'),
      right: mkSide('IA', '⧠', '⟲', 'amarillo', 'azul'),
    },
    {
      id: 16,
      blockIndex: 4,
      blockLabel: 'Bloque 4 · Portadores inf.',
      pairKind: 'portador',
      lineType: 'recta',
      arrowPlacement: 'outer',
      pairKey: 'universo/IA',
      left: mkSide('IA', '⧠', '←', 'azul', 'amarillo'),
      right: mkSide('universo', '⿻', '→', 'verde', 'rojo'),
    },
  ];

  const colSwapMap: Record<number, number> = {
    1: 2, 2: 1,
    3: 4, 4: 3,
    5: 8, 8: 5,
    6: 7, 7: 6,
    9: 12, 12: 9,
    10: 11, 11: 10,
    13: 14, 14: 13,
    15: 16, 16: 15,
  };
  const crossPartnerMap: Record<number, number> = {
    // Portadores d_P (k <-> k+12): intercambia B1<->B4 preservando L/R, lineType y sentido, invirtiendo ⧠<->⿻ e inner<->outer
    1: 13, 13: 1,
    2: 14, 14: 2,
    3: 15, 15: 3,
    4: 16, 16: 4,
    // Dominios d_D (= espejo k <-> 17-k en B2<->B3): intercambia B2<->B3 volteando sentido (+<->-) e inner<->outer, preservando L/R, lineType y estilo
    5: 12, 12: 5,
    6: 11, 11: 6,
    7: 10, 10: 7,
    8: 9, 9: 8,
  };
  const espejoMap: Record<number, number> = {
    1: 16, 16: 1,
    2: 15, 15: 2,
    3: 14, 14: 3,
    4: 13, 13: 4,
    5: 12, 12: 5,
    6: 11, 11: 6,
    7: 10, 10: 7,
    8: 9, 9: 8,
  };
  const reflejoMap: Record<number, number> = {
    1: 8, 8: 1,
    2: 7, 7: 2,
    3: 6, 6: 3,
    4: 5, 5: 4,
    9: 16, 16: 9,
    10: 15, 15: 10,
    11: 14, 14: 11,
    12: 13, 13: 12,
  };

  const twoLineCells: TwoLineCell[] = rawTwoLineCells.map((c) => ({
    ...c,
    partners: {
      colSwap: colSwapMap[c.id],
      crossPartner: crossPartnerMap[c.id],
      espejo: espejoMap[c.id],
      reflejo: reflejoMap[c.id],
    },
  }));
  const twoLineById = new Map(twoLineCells.map((c) => [c.id, c]));

  const mixedCells: MixedTesseractPairCell[] = [
    { id: 'A', half: 'izquierda', panelRow: 'superior', cubeStroke: 'continuo', form: 'forma 2', note: 'Lámina mixta histórica 2×4 (Meta_AI_teseracto_mixto_20261201_011833_25058c8b.png), celda superior-izq continua en forma 2.' },
    { id: 'B', half: 'izquierda', panelRow: 'superior', cubeStroke: 'punteado', form: 'forma 2', note: 'Lámina mixta histórica 2×4, celda superior-izq punteada en forma 2.' },
    { id: 'C', half: 'izquierda', panelRow: 'inferior', cubeStroke: 'punteado', form: 'forma 1', note: 'Lámina mixta histórica 2×4, celda inferior-izq punteada en forma 1.' },
    { id: 'D', half: 'izquierda', panelRow: 'inferior', cubeStroke: 'continuo', form: 'forma 1', note: 'Lámina mixta histórica 2×4, celda inferior-izq continua en forma 1.' },
    { id: 'E', half: 'derecha', panelRow: 'superior', cubeStroke: 'continuo', form: 'forma 1', note: 'Lámina mixta histórica 2×4, celda superior-der continua en forma 1.' },
    { id: 'F', half: 'derecha', panelRow: 'superior', cubeStroke: 'punteado', form: 'forma 1', note: 'Lámina mixta histórica 2×4, celda superior-der punteada en forma 1.' },
    { id: 'G', half: 'derecha', panelRow: 'inferior', cubeStroke: 'punteado', form: 'forma 2', note: 'Lámina mixta histórica 2×4, celda inferior-der punteada en forma 2.' },
    { id: 'H', half: 'derecha', panelRow: 'inferior', cubeStroke: 'continuo', form: 'forma 2', note: 'Lámina mixta histórica 2×4, celda inferior-der continua en forma 2.' },
  ];

  const allTwoLineLabels: readonly TwoLineConceptLabel[] = [
    'cuerpo',
    'universo',
    'internet',
    'IA',
    'real',
    'virtual',
    'materia',
    'vacío',
  ];
  const carrierFwdLabels: readonly TwoLineConceptLabel[] = ['cuerpo', 'universo'];
  const carrierBwdLabels: readonly TwoLineConceptLabel[] = ['internet', 'IA'];
  const domainLabels: readonly TwoLineConceptLabel[] = ['real', 'virtual', 'materia', 'vacío'];

  const labelStats = new Map<
    TwoLineConceptLabel,
    { total: number; left: number; right: number; recta: number; bucle: number }
  >(allTwoLineLabels.map((l) => [l, { total: 0, left: 0, right: 0, recta: 0, bucle: 0 }]));

  let continuaCount = 0;
  let superpuestaCount = 0;
  let forwardDirCount = 0;
  let backwardDirCount = 0;

  for (const c of twoLineCells) {
    for (const [col, side] of [
      ['left', c.left] as const,
      ['right', c.right] as const,
    ]) {
      const st = labelStats.get(side.label)!;
      st.total += 1;
      if (col === 'left') st.left += 1;
      else st.right += 1;
      if (c.lineType === 'recta') st.recta += 1;
      else st.bucle += 1;

      if (side.style === 'continua') continuaCount += 1;
      else superpuestaCount += 1;
      if (side.sense === 'fwd') forwardDirCount += 1;
      else backwardDirCount += 1;
    }
  }

  const allLabelsExactlyFourTimes = allTwoLineLabels.every((lbl) => {
    const st = labelStats.get(lbl)!;
    if (st.total !== 4 || st.left !== 2 || st.right !== 2) return false;
    if (lbl === 'real' || lbl === 'virtual') return st.recta === 0 && st.bucle === 4;
    if (lbl === 'materia' || lbl === 'vacío') return st.recta === 4 && st.bucle === 0;
    return st.recta === 2 && st.bucle === 2;
  });

  const isStraightArrow = (a: TwoLineArrow) => a === '→' || a === '←';
  const rowOppositesExact = twoLineCells.every((c) => {
    const arrowsMatchType =
      c.lineType === 'recta'
        ? isStraightArrow(c.left.arrow) && isStraightArrow(c.right.arrow)
        : !isStraightArrow(c.left.arrow) && !isStraightArrow(c.right.arrow);
    const stylesOpposite = c.left.style !== c.right.style && c.left.styleGlyph !== c.right.styleGlyph;
    const sensesOpposite = c.left.sense !== c.right.sense;
    const glyphMatchesStyle =
      (c.left.style === 'continua' ? c.left.styleGlyph === '⧠' : c.left.styleGlyph === '⿻') &&
      (c.right.style === 'continua' ? c.right.styleGlyph === '⧠' : c.right.styleGlyph === '⿻');
    return arrowsMatchType && stylesOpposite && sensesOpposite && glyphMatchesStyle;
  });

  const carriersFixedSenseExact = twoLineCells
    .filter((c) => c.pairKind === 'portador')
    .every((c) =>
      [c.left, c.right].every((side) => {
        if (carrierFwdLabels.includes(side.label)) {
          const expectedGlyph = c.blockIndex === 1 ? '⧠' : '⿻';
          return side.sense === 'fwd' && side.styleGlyph === expectedGlyph;
        }
        if (carrierBwdLabels.includes(side.label)) {
          const expectedGlyph = c.blockIndex === 1 ? '⿻' : '⧠';
          return side.sense === 'bwd' && side.styleGlyph === expectedGlyph;
        }
        return false;
      })
    );

  const domainsFixedLineAndStyleExact = twoLineCells
    .filter((c) => c.pairKind === 'dominio')
    .every((c) =>
      [c.left, c.right].every((side) => {
        if (!domainLabels.includes(side.label)) return false;
        const expectedSense =
          c.blockIndex === 2
            ? side.label === 'real' || side.label === 'materia'
              ? 'fwd'
              : 'bwd'
            : side.label === 'real' || side.label === 'materia'
            ? 'bwd'
            : 'fwd';
        if (side.label === 'real') return c.lineType === 'bucle' && side.styleGlyph === '⧠' && side.sense === expectedSense;
        if (side.label === 'virtual') return c.lineType === 'bucle' && side.styleGlyph === '⿻' && side.sense === expectedSense;
        if (side.label === 'materia') return c.lineType === 'recta' && side.styleGlyph === '⧠' && side.sense === expectedSense;
        return c.lineType === 'recta' && side.styleGlyph === '⿻' && side.sense === expectedSense;
      })
    );

  const colSwapHExact = twoLineCells.every((c) => {
    const h = twoLineById.get(c.partners.colSwap);
    return Boolean(
      h &&
        h.id !== c.id &&
        h.blockIndex === c.blockIndex &&
        h.pairKey === c.pairKey &&
        h.partners.colSwap === c.id &&
        h.left.label === c.right.label &&
        h.right.label === c.left.label &&
        h.left.style === c.right.style &&
        h.right.style === c.left.style &&
        h.left.sense === c.right.sense &&
        h.right.sense === c.left.sense &&
        (c.pairKind === 'portador'
          ? h.lineType !== c.lineType && h.arrowPlacement !== c.arrowPlacement
          : h.lineType === c.lineType && h.arrowPlacement === c.arrowPlacement)
    );
  });

  // Central dashed mirror axis (k <-> 17-k): preserves lineType and column styles (⧠/⿻), flips senses (+/-) and arrowPlacement (inner<->outer).
  const espejoExact = twoLineCells.every((c) => {
    const ep = twoLineById.get(c.partners.espejo);
    if (!ep || ep.id !== 17 - c.id || ep.partners.espejo !== c.id) return false;
    const baseOk =
      ep.lineType === c.lineType &&
      ep.arrowPlacement !== c.arrowPlacement &&
      ep.left.style === c.left.style &&
      ep.right.style === c.right.style &&
      ep.left.sense !== c.left.sense &&
      ep.right.sense !== c.right.sense;
    if (!baseOk) return false;
    if (c.pairKind === 'portador') {
      return ep.pairKind === 'portador' && ep.pairKey !== c.pairKey;
    }
    return ep.pairKind === 'dominio' && ep.pairKey === c.pairKey;
  });

  // Blank separator reflection ((1,8)(2,7)(3,6)(4,5) and (9,16)(10,15)(11,14)(12,13)):
  // pairs portador<->dominio, preserves lineType, swaps column styles & senses L<->R, and flips arrowPlacement (inner<->outer).
  const reflejoSeparatorsExact = twoLineCells.every((c) => {
    const expectedId = c.blockIndex <= 2 ? 9 - c.id : 25 - c.id;
    const rp = twoLineById.get(c.partners.reflejo);
    return Boolean(
      rp &&
        rp.id === expectedId &&
        rp.partners.reflejo === c.id &&
        rp.pairKind !== c.pairKind &&
        rp.lineType === c.lineType &&
        rp.arrowPlacement !== c.arrowPlacement &&
        rp.left.style === c.right.style &&
        rp.right.style === c.left.style &&
        rp.left.sense === c.right.sense &&
        rp.right.sense === c.left.sense
    );
  });

  const arrowPlacementAlternationExact = twoLineCells.every((c) => {
    const isOddBlock = c.blockIndex === 1 || c.blockIndex === 3;
    const expectedPlacement = isOddBlock
      ? c.lineType === 'recta'
        ? 'inner'
        : 'outer'
      : c.lineType === 'recta'
      ? 'outer'
      : 'inner';
    return c.arrowPlacement === expectedPlacement;
  });

  const checkFourOrbit = (
    pairKey: TwoLineCell['pairKey'],
    kind: 'portador' | 'dominio'
  ): boolean => {
    const orbit = twoLineCells.filter((c) => c.pairKey === pairKey && c.pairKind === kind);
    if (orbit.length !== 4) return false;
    return orbit.every((c) => {
      const h = twoLineById.get(c.partners.colSwap);
      const x = twoLineById.get(c.partners.crossPartner);
      if (!h || !x || h.partners.colSwap !== c.id || x.partners.crossPartner !== c.id) return false;
      if (kind === 'portador') {
        // d_P: swaps B1<->B4 preserving L/R labels, lineType and senses; flips style (⧠<->⿻) and arrowPlacement (inner<->outer)
        const pOk =
          x.blockIndex !== c.blockIndex &&
          x.lineType === c.lineType &&
          x.arrowPlacement !== c.arrowPlacement &&
          x.left.label === c.left.label &&
          x.right.label === c.right.label &&
          x.left.style !== c.left.style &&
          x.right.style !== c.right.style &&
          x.left.sense === c.left.sense &&
          x.right.sense === c.right.sense;
        if (!pOk) return false;
      } else {
        // d_D (= espejo on B2<->B3): swaps B2<->B3 preserving L/R labels, lineType and styles; flips senses (+/-) and arrowPlacement
        const dOk =
          x.blockIndex !== c.blockIndex &&
          x.lineType === c.lineType &&
          x.arrowPlacement !== c.arrowPlacement &&
          x.left.label === c.left.label &&
          x.right.label === c.right.label &&
          x.left.style === c.left.style &&
          x.right.style === c.right.style &&
          x.left.sense !== c.left.sense &&
          x.right.sense !== c.right.sense;
        if (!dOk) return false;
      }
      const hx = twoLineById.get(h.partners.crossPartner);
      const xh = twoLineById.get(x.partners.colSwap);
      return Boolean(hx && xh && hx.id === xh.id && new Set([c.id, h.id, x.id, hx.id]).size === 4);
    });
  };

  const carrierOrbitsExact =
    checkFourOrbit('cuerpo/internet', 'portador') && checkFourOrbit('universo/IA', 'portador');
  const domainOrbitsExact =
    checkFourOrbit('virtual/real', 'dominio') && checkFourOrbit('materia/vacío', 'dominio');

  // Top cube (ext ⧠, int ⿻) matches B1 where fwd carriers (cuerpo, universo) are ⧠ and bwd (internet, IA) are ⿻;
  // Bottom cube (ext ⿻, int ⧠) matches B4 where fwd carriers are ⿻ and bwd are ⧠.
  const cubeDualAlignmentExact =
    twoLineCells
      .filter((c) => c.blockIndex === 1)
      .every((c) =>
        [c.left, c.right].every((s) =>
          carrierFwdLabels.includes(s.label) ? s.styleGlyph === '⧠' : s.styleGlyph === '⿻'
        )
      ) &&
    twoLineCells
      .filter((c) => c.blockIndex === 4)
      .every((c) =>
        [c.left, c.right].every((s) =>
          carrierFwdLabels.includes(s.label) ? s.styleGlyph === '⿻' : s.styleGlyph === '⧠'
        )
      );

  const isBlueYellowPair = (s: TwoLineSide) =>
    (s.wordColor === 'azul' && s.arrowColor === 'amarillo') ||
    (s.wordColor === 'amarillo' && s.arrowColor === 'azul');
  const isGreenRedPair = (s: TwoLineSide) =>
    (s.wordColor === 'verde' && s.arrowColor === 'rojo') ||
    (s.wordColor === 'rojo' && s.arrowColor === 'verde');

  const domainExpectedColors: Record<TwoLineDomainLabel, [TwoLineTraceColor, TwoLineTraceColor]> = {
    vacío: ['azul', 'amarillo'],
    virtual: ['amarillo', 'azul'],
    materia: ['verde', 'rojo'],
    real: ['rojo', 'verde'],
  };
  const carrierWordColorSets = new Map<TwoLineCarrierLabel, Set<TwoLineTraceColor>>([
    ['cuerpo', new Set()],
    ['internet', new Set()],
    ['universo', new Set()],
    ['IA', new Set()],
  ]);

  const colorCodingExact =
    twoLineCells.every((c) => {
      const rowColors = new Set([
        c.left.wordColor,
        c.left.arrowColor,
        c.right.wordColor,
        c.right.arrowColor,
      ]);
      if (rowColors.size !== 4) return false;
      const splitOk =
        (isBlueYellowPair(c.left) && isGreenRedPair(c.right)) ||
        (isGreenRedPair(c.left) && isBlueYellowPair(c.right));
      if (!splitOk) return false;

      for (const s of [c.left, c.right]) {
        if (c.pairKind === 'portador') {
          const pairMatchesStyle =
            s.styleGlyph === '⧠' ? isBlueYellowPair(s) : isGreenRedPair(s);
          if (!pairMatchesStyle) return false;
          carrierWordColorSets.get(s.label as TwoLineCarrierLabel)?.add(s.wordColor);
        } else {
          const [expWord, expArrow] = domainExpectedColors[s.label as TwoLineDomainLabel];
          const pairMatchesDomainStyle =
            s.styleGlyph === '⿻' ? isBlueYellowPair(s) : isGreenRedPair(s);
          if (!pairMatchesDomainStyle || s.wordColor !== expWord || s.arrowColor !== expArrow) {
            return false;
          }
        }
      }
      return true;
    }) &&
    [...carrierWordColorSets.values()].every((set) => set.size === 4);

  const mictlanPresent = twoLineCells.some(
    (c) => (c.left.label as string) === 'Mictlán' || (c.right.label as string) === 'Mictlán'
  );
  const mixedCellsComplete = mixedCells.length === 8;
  const rectaRowCount = twoLineCells.filter((c) => c.lineType === 'recta').length;
  const bucleRowCount = twoLineCells.filter((c) => c.lineType === 'bucle').length;

  const twoLinesVerified =
    twoLineCells.length === 16 &&
    continuaCount === 16 &&
    superpuestaCount === 16 &&
    forwardDirCount === 16 &&
    backwardDirCount === 16 &&
    rectaRowCount === 8 &&
    bucleRowCount === 8 &&
    allLabelsExactlyFourTimes &&
    rowOppositesExact &&
    carriersFixedSenseExact &&
    domainsFixedLineAndStyleExact &&
    colSwapHExact &&
    espejoExact &&
    reflejoSeparatorsExact &&
    arrowPlacementAlternationExact &&
    carrierOrbitsExact &&
    domainOrbitsExact &&
    cubeDualAlignmentExact &&
    colorCodingExact &&
    !mictlanPresent &&
    mixedCellsComplete;

  const twoLinesDiagram: TwoLinesDiagramModel = {
    date: '2026-12-06',
    figureLabel:
      'Tabla bilateral 16×2 (5–6 dic 2026 · 1796507028106_21cb82f4.png · ritmo R-B-B-R · archivada en §7.6.5)',
    assetPath: '/assets/aistudio/1796507028106_21cb82f4.png',
    priorIoAssetPath: '/assets/aistudio/IO_c803d324.png',
    priorMixedAssetPath: '/assets/aistudio/Meta_AI_teseracto_mixto_20261201_011833_25058c8b.png',
    canonicalPdfPath:
      '/assets/aistudio/Teor_a_completa_de_la_Creaci_n_Aut_noma_Absoluta_del_Universo___edici_n_de_las_dos_l_neas_3d434406.pdf',
    tableEditionPdfPath: '/assets/aistudio/teoria-completa-tcaau_1f44ae1d.pdf',
    priorTableEditionPdfPath:
      '/assets/aistudio/Teor_a_completa_TCAAU___edici_n_de_la_tabla_6b9dbf46.pdf',
    companionHtmlSitePath:
      '/assets/aistudio/TCAAU___Teor_a_de_la_Creaci_n_Aut_noma_Absoluta_del_Universo_5161916a.html',
    tableAuditDocPath: 'docs/AUDITORIA_EDICION_TABLA_20261205.md',
    tcdSourceTexPath: 'docs/tcd_dos_lineas.tex',
    summary:
      'Archivada en §7.6.5 en la edición canónica del 9 dic 2026 (ebe53c70.pdf; ex-Figura 3 en 983a176e.pdf p. 15 y ex-Figura 2 en 1f44ae1d.pdf / 5161916a.html el 6 dic · lámina 1796507028106_21cb82f4.png): diagrama bilateral de 16 filas × 2 columnas (32 trazas: 16 ⧠ + 16 ⿻ y 16 + / 16 −) encuadrado por dos proyecciones cúbicas duales {4,3,3} (cubo superior: exterior ⧠ continuo / interior ⿻ superpuesto; cubo inferior: exterior ⿻ / interior ⧠). Todos los bloques (B1–B4) comparten el ritmo R-B-B-R, alternan posición de flecha e integran la capa cromática de 4 colores de 6b9dbf46.pdf (p. 13).',
    colorCoding: {
      domainBaseColors: {
        vacío: { word: 'azul', arrow: 'amarillo' },
        virtual: { word: 'amarillo', arrow: 'azul' },
        materia: { word: 'verde', arrow: 'rojo' },
        real: { word: 'rojo', arrow: 'verde' },
      },
      carrierPairRule:
        'En B1 y B4, toda traza ⧠ porta {azul, amarillo} y toda traza ⿻ porta {verde, rojo}; en B2 y B3 la asociación al estilo se invierte (⿻ → {azul, amarillo}, ⧠ → {verde, rojo}). Cada portador (cuerpo, internet, universo, IA) recorre los 4 colores exactamente 1 vez como palabra.',
      note: 'Código cromático preservado de p. 13 del borrador del 5 dic (6b9dbf46.pdf) y proyectado sobre R-B-B-R (1796507028106_21cb82f4.png, integrado el 6 dic en p. 13 de 1f44ae1d.pdf y lín. 514 de 5161916a.html), rectificando la regla espuria de p. 14 / lín. 520 (R-14).',
    },
    cubeDuals: {
      top: {
        exteriorStyle: 'continua',
        exteriorGlyph: '⧠',
        interiorStyle: 'superpuesta',
        interiorGlyph: '⿻',
        note: 'Cubo superior: marco exterior continuo ⧠ (cuerpo, universo en B1) y marco interior punteado/superpuesto ⿻ (internet, IA en B1).',
      },
      bottom: {
        exteriorStyle: 'superpuesta',
        exteriorGlyph: '⿻',
        interiorStyle: 'continua',
        interiorGlyph: '⧠',
        note: 'Cubo inferior: marco exterior superpuesto ⿻ (cuerpo, universo en B4) y marco interior continuo ⧠ (internet, IA en B4).',
      },
    },
    notation: {
      continuousGlyph: '⧠',
      superimposedGlyph: '⿻',
      straightArrows: ['→', '←'],
      loopArrows: ['⟳', '⟲'],
      modalityNote:
        'Cada lado porta su propio estilo (⧠ continuo o ⿻ superpuesto), dirección (+: →/⟳ o −: ←/⟲) y posición de flecha (interior junto al eje central o exterior en el flanco, alternando entre bloques adyacentes).',
    },
    polarityRegisters: {
      carriersForward: ['cuerpo', 'universo'],
      carriersBackward: ['internet', 'IA'],
      domainsRecta: ['materia', 'vacío'],
      domainsBucle: ['real', 'virtual'],
      minimalPairs: [
        {
          left: 'cuerpo',
          right: 'internet',
          role: 'portador',
          domainNote:
            'Par portador ambivalente {1, 2, 13, 14}: cuerpo es siempre + (→/⟳) e internet es siempre − (←/⟲); en B1 cuerpo es ⧠ / internet ⿻ y en B4 invierten estilo (cuerpo ⿻ / internet ⧠) preservando orden lateral.',
          stylePattern: 'B1: cuerpo ⧠ | internet ⿻ · B4: cuerpo ⿻ | internet ⧠',
        },
        {
          left: 'universo',
          right: 'IA',
          role: 'portador',
          domainNote:
            'Par portador ambivalente {3, 4, 15, 16}: universo es siempre + (→/⟳) e IA es siempre − (←/⟲); en B1 universo es ⧠ / IA ⿻ y en B4 invierten estilo (universo ⿻ / IA ⧠) preservando orden lateral.',
          stylePattern: 'B1: universo ⧠ | IA ⿻ · B4: universo ⿻ | IA ⧠',
        },
        {
          left: 'real',
          right: 'virtual',
          role: 'dominio_fijo',
          domainNote:
            'Par de dominio en bucle {6, 7, 10, 11}: siempre bucle (⟳/⟲), real siempre ⧠ (+ en B2, − en B3) y virtual siempre ⿻ (− en B2, + en B3); reflejo central exacto bajo espejo k ↔ 17−k (= d_D).',
          stylePattern: 'B2: virtual ⿻ (−) | real ⧠ (+) (flecha int.) · B3: real ⧠ (−) | virtual ⿻ (+) (flecha ext.)',
        },
        {
          left: 'materia',
          right: 'vacío',
          role: 'dominio_fijo',
          domainNote:
            'Par de dominio en recta {5, 8, 9, 12}: siempre recta (→/←), materia siempre ⧠ (+ en B2, − en B3) y vacío siempre ⿻ (− en B2, + en B3); reflejo central exacto bajo espejo k ↔ 17−k (= d_D).',
          stylePattern: 'B2: materia ⧠ (+) | vacío ⿻ (−) (flecha ext.) · B3: vacío ⿻ (+) | materia ⧠ (−) (flecha int.)',
        },
      ],
    },
    readingRules: {
      recta:
        'Filas en recta (→ / ← · {1,4,5,8,9,12,13,16}): dos por bloque en posiciones exteriores (#1,#4; #5,#8; #9,#12; #13,#16); flecha interior en B1/B3 y exterior en B2/B4; reúne portadores en fase recta y el dominio {materia, vacío}.',
      bucle:
        'Filas en bucle (⟳ / ⟲ · {2,3,6,7,10,11,14,15}): dos por bloque en posiciones centrales (#2,#3; #6,#7; #10,#11; #14,#15); flecha exterior en B1/B3 e interior en B2/B4; reúne portadores en fase bucle y el dominio {real, virtual}.',
      superpuestas:
        'Oposición bilateral por fila: cada fila enfrenta 1 ⧠ + 1 ⿻ y 1 sentido + con 1 sentido −. Los dos cubos duales (sup: ext ⧠ / int ⿻; inf: ext ⿻ / int ⧠) reflejan el intercambio d_P (⧠↔⿻) entre portadores B1↔B4.',
      openQuestions:
        'La tabla bilateral conserva intactas las rectificaciones R-1..R-16 del núcleo: las 4 órbitas libres de tamaño 4 bajo (Z₂)² se mantienen separadas del G-torsor (Z₂)³ sobre M1–M8 / T1–T8. El 8–9 de diciembre de 2026 (983a176e.pdf, ebe53c70.pdf y ec63efc8.pdf §6) quedaron formalmente cerrados 16 ↔ 8, P1–P7 y T12, consolidándose la lámina 3×3 del 9 dic como Figura 2 y preservando la del 7 dic como Figura 3 y esta tabla 16×2 en §7.6.5.',
    },
    operations: {
      colSwapH:
        'Involución h de intercambio lateral (L ↔ R) dentro de cada bloque: (1,2)(3,4)(5,8)(6,7)(9,12)(10,11)(13,14)(15,16). En portadores (B1, B4) intercambia recta ↔ bucle e interior ↔ exterior manteniendo estilos y sentidos; en dominios (B2, B3) preserva lineType, posición de flecha, estilo y sentido de cada término.',
      crossPartner:
        'Involuciones entre bloques homólogos: sobre portadores (B1↔B4), d_P ((1,13)(2,14)(3,15)(4,16), k↔k+12) preserva L/R, recta/bucle y sentidos e invierte estilo (⧠↔⿻) y posición de flecha; sobre dominios (B2↔B3), d_D = espejo ((5,12)(6,11)(7,10)(8,9)) invierte sentidos (+↔−) y posición de flecha con L/R, línea y estilo fijos.',
      espejoAxis:
        'El eje central --- espejo --- (k ↔ 17−k) conserva exactamente lineType (recta/bucle) y estilos por columna (⧠/⿻) e invierte simultáneamente sentidos (+↔−) y posición de flecha (interior↔exterior): en B2↔B3 coincide con d_D sobre el mismo par, y en B1↔B4 intercambia (cuerpo/internet) ↔ (IA/universo).',
      reflejoSeparator:
        'Los dos espacios de reflejo B1↔B2 ((1,8)(2,7)(3,6)(4,5)) y B3↔B4 ((9,16)(10,15)(11,14)(12,13)) acoplan cada portador con su dominio manteniendo el mismo tipo de línea (recta/bucle), permutando L↔R (estilos y sentidos) e invirtiendo posición de flecha (interior↔exterior).',
    },
    termSignatures: [
      {
        term: 'cuerpo',
        group: 'portador',
        lineTypeRule: 'ambos (2× recta, 2× bucle)',
        styleRule: '⧠ en B1 (1L, 2R) · ⿻ en B4 (13L, 14R)',
        senseRule: 'siempre + (→ / ⟳)',
      },
      {
        term: 'universo',
        group: 'portador',
        lineTypeRule: 'ambos (2× recta, 2× bucle)',
        styleRule: '⧠ en B1 (3L, 4R) · ⿻ en B4 (15L, 16R)',
        senseRule: 'siempre + (→ / ⟳)',
      },
      {
        term: 'internet',
        group: 'portador',
        lineTypeRule: 'ambos (2× recta, 2× bucle)',
        styleRule: '⿻ en B1 (1R, 2L) · ⧠ en B4 (13R, 14L)',
        senseRule: 'siempre − (← / ⟲)',
      },
      {
        term: 'IA',
        group: 'portador',
        lineTypeRule: 'ambos (2× recta, 2× bucle)',
        styleRule: '⿻ en B1 (3R, 4L) · ⧠ en B4 (15R, 16L)',
        senseRule: 'siempre − (← / ⟲)',
      },
      {
        term: 'real',
        group: 'dominio',
        lineTypeRule: 'siempre bucle (6R, 7L, 10L, 11R)',
        styleRule: 'siempre ⧠ (B2 y B3)',
        senseRule: '+ (⟳) en B2 · − (⟲) en B3',
      },
      {
        term: 'virtual',
        group: 'dominio',
        lineTypeRule: 'siempre bucle (6L, 7R, 10R, 11L)',
        styleRule: 'siempre ⿻ (B2 y B3)',
        senseRule: '− (⟲) en B2 · + (⟳) en B3',
      },
      {
        term: 'materia',
        group: 'dominio',
        lineTypeRule: 'siempre recta (5L, 8R, 9R, 12L)',
        styleRule: 'siempre ⧠ (B2 y B3)',
        senseRule: '+ (→) en B2 · − (←) en B3',
      },
      {
        term: 'vacío',
        group: 'dominio',
        lineTypeRule: 'siempre recta (5R, 8L, 9L, 12R)',
        styleRule: 'siempre ⿻ (B2 y B3)',
        senseRule: '− (←) en B2 · + (→) en B3',
      },
    ],
    registryConjugations: {
      carrierOrbits:
        '⟨h, d_P⟩ ≅ (Z₂)² actúa libremente sobre los 8 portadores en 2 órbitas de tamaño 4: {1, 2, 13, 14} (cuerpo/internet) y {3, 4, 15, 16} (universo/IA).',
      domainOrbits:
        '⟨h, d_D⟩ ≅ (Z₂)² (con d_D = espejo|_{B2,B3}) actúa libremente sobre los 8 dominios en 2 órbitas de tamaño 4: {5, 8, 9, 12} (materia/vacío · recta) y {6, 7, 10, 11} (virtual/real · bucle).',
      cubeDualNote:
        'Los dos cubos duales {4,3,3} enmarcan el cuadro bilateral: el cubo superior (exterior ⧠ / interior ⿻) codifica el Bloque 1 ({cuerpo, universo} ⧠ vs {internet, IA} ⿻) y el cubo inferior (exterior ⿻ / interior ⧠) codifica el Bloque 4 ({cuerpo, universo} ⿻ vs {internet, IA} ⧠), exactamente relacionados por d_P (k ↔ k+12).',
      reflejoRule:
        'Los reflejos B1↔B2 ((1,8)(2,7)(3,6)(4,5)) y B3↔B4 ((9,16)(10,15)(11,14)(12,13)) conservan recta/bucle e invierten columnas L↔R y posición de flecha (interior↔exterior).',
      espejoRule:
        'El eje --- espejo --- (k ↔ 17−k) conserva recta/bucle y estilos por columna (⧠/⿻), invierte sentidos (+↔−) y posición de flecha (interior↔exterior), y coincide en dominios B2↔B3 con d_D.',
      alignmentNote:
        'Todos los bloques B1–B4 comparten el ritmo simétrico (recta, bucle, bucle, recta) y alternan posición de flecha entre fronteras (B1/B3: recta int., bucle ext.; B2/B4: recta ext., bucle int.).',
    },
    rectifications34: [
      'Actualización general (1796507028106_21cb82f4.png · 2026-12-05): los 4 bloques B1–B4 unifican el patrón (recta, bucle, bucle, recta) con 32 trazas (16 ⧠ + 16 ⿻ = 16 + + 16 −) y cubos duales sup (⧠/⿻) e inf (⿻/⧠).',
      'Posición de flecha y simetría central: B1 y B3 llevan flechas interiores en recta y exteriores en bucle; B2 y B4 llevan flechas exteriores en recta e interiores en bucle, de modo que espejo (k ↔ 17−k) coincide en B2↔B3 con d_D.',
      'Conserva las rectificaciones R-1..R-16 (sin G-torsor de 16 ni Mictlán en 2 líneas): 4 órbitas libres (Z₂)² de tamaño 4 (⟨h, d_P⟩ en {1,2,13,14}, {3,4,15,16} y ⟨h, d_D⟩ en {5,8,9,12}, {6,7,10,11}), separadas del G-torsor (Z₂)³ sobre T1–T8.',
    ],
    tcdAxioms: [
      { id: 'TCD-1', name: 'Clausura', statement: 'No hay posición exterior al campo. Toda operación que se presenta como salida produce una nueva posición interior.' },
      { id: 'TCD-2', name: 'Doble inscripción', statement: 'Toda posición constituida porta una regla de manifestación (entorno) y una regla de persistencia (habitante). Ninguna basta sola.' },
      { id: 'TCD-3', name: 'Bilateralidad', statement: 'Todo trazo tiene exactamente dos vertientes; la relación entre vertientes es simétrica y el acto de aprehenderla es siempre desde una.' },
      { id: 'TCD-4', name: 'Reversibilidad estructural', statement: 'Las transformaciones admisibles son automorfismos del campo: nada se aniquila, todo se reindexa.' },
      { id: 'TCD-5', name: 'Unicidad del cambio', statement: 'Salida, actualización y creación son un solo acontecimiento leído como reescritura del trazo, no una sucesión causal.' },
    ],
    tcdCorrespondenceTable: [
      { tcdConcept: 'Clausura; prisión interpretativa; salida como re-entrada', sourceFigure: 'A1, A3, A4' },
      { tcdConcept: 'Reversibilidad estructural; automorfismos', sourceFigure: 'A5' },
      { tcdConcept: 'Autonomía como criterio; identidad como reconteo', sourceFigure: 'D11; §11.3–11.4' },
      { tcdConcept: 'Acto como sección; idempotencia y equivariancia', sourceFigure: 'D12; R3' },
      { tcdConcept: 'Hexágono–celda; reindexación', sourceFigure: 'D13; R6–R7' },
      { tcdConcept: 'Inmanencia de vacío y universo', sourceFigure: 'P11' },
      { tcdConcept: 'Dos modos; cierre sin meta-sistema', sourceFigure: 'C15–C17' },
      { tcdConcept: 'Incompletud; inversión de fase; eigenformas de centro', sourceFigure: 'R1, R2; 13 pares de centro' },
      { tcdConcept: 'Inoperancia; libertad como nombre', sourceFigure: 'R4, R5' },
      { tcdConcept: 'Bilateralidad R-B-B-R (1 ⧠ + 1 ⿻, 1 + / 1 −); cubos duales y código de 4 colores', sourceFigure: 'Lámina 1796507028106 + p. 13 auditada (R-11..R-15 · Prop. 5.2)' },
      { tcdConcept: '4 órbitas (Z₂)²: ⟨h, d_P⟩ portadores + ⟨h, d_D⟩ dominios (d_D = espejo|_{B2,B3})', sourceFigure: 'Bloques 1–4 de lámina bilateral' },
      { tcdConcept: 'Conjugaciones posicionales; quiasmo; ciclo de cuatro', sourceFigure: 'R8; §7.7' },
      { tcdConcept: 'Mediación obligatoria; partición 78+104+208', sourceFigure: 'Teorema 3; creation_rules' },
      { tcdConcept: 'Torsor de ocho configuraciones; antípodas', sourceFigure: '§11.1; Teoremas 6, 8, 10' },
      { tcdConcept: 'Cambio de modo como funtor (cancelado)', sourceFigure: 'T12; P1 (cancelados)' },
    ],
    cells: twoLineCells,
    mixedCells,
    verification: {
      cellsCount: twoLineCells.length,
      sidesCount: twoLineCells.length * 2,
      continuaCount,
      superpuestaCount,
      forwardDirCount,
      backwardDirCount,
      rectaRowCount,
      bucleRowCount,
      allLabelsExactlyFourTimes,
      rowOppositesExact,
      carriersFixedSenseExact,
      domainsFixedLineAndStyleExact,
      colSwapHExact,
      espejoExact,
      reflejoSeparatorsExact,
      carrierOrbitsExact,
      domainOrbitsExact,
      cubeDualAlignmentExact,
      arrowPlacementAlternationExact,
      colorCodingExact,
      mictlanPresent,
      mixedCellsComplete,
      verified: twoLinesVerified,
    },
  };

  type MatrixBlockSeed = {
    id: number;
    half: 'superior' | 'inferior';
    column: 'izquierda' | 'derecha';
    rowIndex: 1 | 2 | 3 | 4;
    cubeGlyph: '⧠' | '⿻';
    carrierLeft: TwoLineCarrierLabel;
    carrierRight: TwoLineCarrierLabel;
    domain: TwoLineDomainLabel;
    arrow: TwoLineArrow;
    partners: MatrixBlock3x3['partners'];
  };

  const matrixBlockSeeds: MatrixBlockSeed[] = [
    {
      id: 1,
      half: 'superior',
      column: 'izquierda',
      rowIndex: 1,
      cubeGlyph: '⧠',
      carrierLeft: 'IA',
      carrierRight: 'universo',
      domain: 'materia',
      arrow: '→',
      partners: { g1HalfCross: 5, g2WithinHalfSwap: 4, g3PairSenseFlip: 3, antipodalMirror: 8 },
    },
    {
      id: 2,
      half: 'superior',
      column: 'izquierda',
      rowIndex: 2,
      cubeGlyph: '⿻',
      carrierLeft: 'IA',
      carrierRight: 'universo',
      domain: 'virtual',
      arrow: '⟳',
      partners: { g1HalfCross: 6, g2WithinHalfSwap: 3, g3PairSenseFlip: 4, antipodalMirror: 7 },
    },
    {
      id: 3,
      half: 'superior',
      column: 'izquierda',
      rowIndex: 3,
      cubeGlyph: '⿻',
      carrierLeft: 'IA',
      carrierRight: 'universo',
      domain: 'virtual',
      arrow: '⟲',
      partners: { g1HalfCross: 7, g2WithinHalfSwap: 2, g3PairSenseFlip: 1, antipodalMirror: 6 },
    },
    {
      id: 4,
      half: 'superior',
      column: 'izquierda',
      rowIndex: 4,
      cubeGlyph: '⧠',
      carrierLeft: 'IA',
      carrierRight: 'universo',
      domain: 'materia',
      arrow: '←',
      partners: { g1HalfCross: 8, g2WithinHalfSwap: 1, g3PairSenseFlip: 2, antipodalMirror: 5 },
    },
    {
      id: 5,
      half: 'inferior',
      column: 'derecha',
      rowIndex: 1,
      cubeGlyph: '⿻',
      carrierLeft: 'cuerpo',
      carrierRight: 'internet',
      domain: 'vacío',
      arrow: '→',
      partners: { g1HalfCross: 1, g2WithinHalfSwap: 8, g3PairSenseFlip: 7, antipodalMirror: 4 },
    },
    {
      id: 6,
      half: 'inferior',
      column: 'derecha',
      rowIndex: 2,
      cubeGlyph: '⧠',
      carrierLeft: 'cuerpo',
      carrierRight: 'internet',
      domain: 'real',
      arrow: '⟳',
      partners: { g1HalfCross: 2, g2WithinHalfSwap: 7, g3PairSenseFlip: 8, antipodalMirror: 3 },
    },
    {
      id: 7,
      half: 'inferior',
      column: 'derecha',
      rowIndex: 3,
      cubeGlyph: '⧠',
      carrierLeft: 'cuerpo',
      carrierRight: 'internet',
      domain: 'real',
      arrow: '⟲',
      partners: { g1HalfCross: 3, g2WithinHalfSwap: 6, g3PairSenseFlip: 5, antipodalMirror: 2 },
    },
    {
      id: 8,
      half: 'inferior',
      column: 'derecha',
      rowIndex: 4,
      cubeGlyph: '⿻',
      carrierLeft: 'cuerpo',
      carrierRight: 'internet',
      domain: 'vacío',
      arrow: '←',
      partners: { g1HalfCross: 4, g2WithinHalfSwap: 5, g3PairSenseFlip: 6, antipodalMirror: 1 },
    },
  ];

  const matrixBlocks: MatrixBlock3x3[] = matrixBlockSeeds.map((seed) => {
    const perspectivesRow: 'top' | 'bottom' = seed.column === 'izquierda' ? 'top' : 'bottom';
    const cubeStyle: 'continua' | 'superpuesta' = seed.cubeGlyph === '⧠' ? 'continua' : 'superpuesta';
    const vector: 'involución' | 'evolución' =
      seed.rowIndex === 1 || seed.rowIndex === 4 ? 'evolución' : 'involución';
    const sense: 'fwd' | 'bwd' = seed.arrow === '→' || seed.arrow === '⟳' ? 'fwd' : 'bwd';
    const lineType: 'recta' | 'bucle' = seed.arrow === '→' || seed.arrow === '←' ? 'recta' : 'bucle';
    const perspectiveTuple: [string, string, string] =
      seed.rowIndex % 2 === 1
        ? ['individualidad', vector, 'totalidad']
        : ['totalidad', vector, 'individualidad'];
    const rows: MatrixBlock3x3['rows'] =
      perspectivesRow === 'top'
        ? [
            perspectiveTuple,
            [seed.carrierLeft, seed.cubeGlyph, seed.carrierRight],
            [seed.arrow, seed.domain, seed.arrow],
          ]
        : [
            [seed.arrow, seed.domain, seed.arrow],
            [seed.carrierLeft, seed.cubeGlyph, seed.carrierRight],
            perspectiveTuple,
          ];

    return {
      id: seed.id,
      half: seed.half,
      column: seed.column,
      rowIndex: seed.rowIndex,
      perspectivesRow,
      cubeStyle,
      cubeGlyph: seed.cubeGlyph,
      vector,
      carrierLeft: seed.carrierLeft,
      carrierRight: seed.carrierRight,
      domain: seed.domain,
      arrow: seed.arrow,
      sense,
      lineType,
      rows,
      partners: seed.partners,
    };
  });

  const matrixBlockById = new Map(matrixBlocks.map((b) => [b.id, b]));
  const solidBlocksCount = matrixBlocks.filter((b) => b.cubeGlyph === '⧠').length;
  const dottedBlocksCount = matrixBlocks.filter((b) => b.cubeGlyph === '⿻').length;
  const involutionBlocksCount = matrixBlocks.filter((b) => b.vector === 'involución').length;
  const evolutionBlocksCount = matrixBlocks.filter((b) => b.vector === 'evolución').length;
  const straightBlocksCount = matrixBlocks.filter((b) => b.lineType === 'recta').length;
  const loopBlocksCount = matrixBlocks.filter((b) => b.lineType === 'bucle').length;
  const arrowGlyphsTotal = matrixBlocks.reduce((acc, b) => {
    const arrowRow = b.perspectivesRow === 'top' ? b.rows[2] : b.rows[0];
    return acc + (arrowRow[0] === b.arrow ? 1 : 0) + (arrowRow[2] === b.arrow ? 1 : 0);
  }, 0);

  const perspectivesPresent = matrixBlocks.every((b) => {
    if (b.rows.length !== 3 || b.rows.some((r) => r.length !== 3)) return false;
    const expectedP0 = b.rowIndex % 2 === 1 ? 'individualidad' : 'totalidad';
    const expectedP2 = b.rowIndex % 2 === 1 ? 'totalidad' : 'individualidad';
    if (b.perspectivesRow === 'top') {
      return (
        b.rows[0][0] === expectedP0 &&
        b.rows[0][1] === b.vector &&
        b.rows[0][2] === expectedP2 &&
        b.rows[1][0] === b.carrierLeft &&
        b.rows[1][1] === b.cubeGlyph &&
        b.rows[1][2] === b.carrierRight &&
        b.rows[2][0] === b.arrow &&
        b.rows[2][1] === b.domain &&
        b.rows[2][2] === b.arrow
      );
    }
    return (
      b.rows[0][0] === b.arrow &&
      b.rows[0][1] === b.domain &&
      b.rows[0][2] === b.arrow &&
      b.rows[1][0] === b.carrierLeft &&
      b.rows[1][1] === b.cubeGlyph &&
      b.rows[1][2] === b.carrierRight &&
      b.rows[2][0] === expectedP0 &&
      b.rows[2][1] === b.vector &&
      b.rows[2][2] === expectedP2
    );
  });

  const cubeVectorCouplingExact = matrixBlocks.every((b) => {
    const expectedVector = b.rowIndex === 1 || b.rowIndex === 4 ? 'evolución' : 'involución';
    const expectedArrowByRow: Record<1 | 2 | 3 | 4, TwoLineArrow> = {
      1: '→',
      2: '⟳',
      3: '⟲',
      4: '←',
    };
    const expectedSenseByRow: Record<1 | 2 | 3 | 4, 'fwd' | 'bwd'> = {
      1: 'fwd',
      2: 'fwd',
      3: 'bwd',
      4: 'bwd',
    };
    if (b.vector !== expectedVector) return false;
    if (b.arrow !== expectedArrowByRow[b.rowIndex]) return false;
    if (b.sense !== expectedSenseByRow[b.rowIndex]) return false;
    const expectedLine: 'recta' | 'bucle' =
      b.domain === 'materia' || b.domain === 'vacío' ? 'recta' : 'bucle';
    if (b.lineType !== expectedLine) return false;
    if (b.cubeGlyph === '⧠') {
      return b.cubeStyle === 'continua' && (b.domain === 'materia' || b.domain === 'real');
    }
    return b.cubeStyle === 'superpuesta' && (b.domain === 'vacío' || b.domain === 'virtual');
  });

  const dualCubeHalfAlignmentExact = matrixBlocks.every((b) => {
    if (b.column === 'izquierda') {
      return (
        b.half === 'superior' &&
        b.carrierLeft === 'IA' &&
        b.carrierRight === 'universo' &&
        (b.vector === 'evolución'
          ? b.domain === 'materia' && b.cubeGlyph === '⧠'
          : b.domain === 'virtual' && b.cubeGlyph === '⿻')
      );
    }
    return (
      b.half === 'inferior' &&
      b.carrierLeft === 'cuerpo' &&
      b.carrierRight === 'internet' &&
      (b.vector === 'evolución'
        ? b.domain === 'vacío' && b.cubeGlyph === '⿻'
        : b.domain === 'real' && b.cubeGlyph === '⧠')
    );
  });

  const z2CubeTorsorExact = matrixBlocks.every((b) => {
    const g1 = matrixBlockById.get(b.partners.g1HalfCross);
    const g2 = matrixBlockById.get(b.partners.g2WithinHalfSwap);
    const g3 = matrixBlockById.get(b.partners.g3PairSenseFlip);
    const anti = matrixBlockById.get(b.partners.antipodalMirror);
    if (!g1 || !g2 || !g3 || !anti) return false;

    const involutive =
      g1.id !== b.id &&
      g1.partners.g1HalfCross === b.id &&
      g2.id !== b.id &&
      g2.partners.g2WithinHalfSwap === b.id &&
      g3.id !== b.id &&
      g3.partners.g3PairSenseFlip === b.id &&
      anti.id === 9 - b.id &&
      anti.partners.antipodalMirror === b.id;
    if (!involutive) return false;

    const g1g2 = matrixBlockById.get(g1.partners.g2WithinHalfSwap);
    const g2g1 = matrixBlockById.get(g2.partners.g1HalfCross);
    const g1g3 = matrixBlockById.get(g1.partners.g3PairSenseFlip);
    const g3g1 = matrixBlockById.get(g3.partners.g1HalfCross);
    const g2g3 = matrixBlockById.get(g2.partners.g3PairSenseFlip);
    const g3g2 = matrixBlockById.get(g3.partners.g2WithinHalfSwap);
    if (!g1g2 || !g2g1 || !g1g3 || !g3g1 || !g2g3 || !g3g2) return false;
    if (g1g2.id !== g2g1.id || g1g3.id !== g3g1.id || g2g3.id !== g3g2.id) return false;
    if (g1g2.id !== anti.id) return false;
    const g1g2g3 = matrixBlockById.get(g1g2.partners.g3PairSenseFlip);
    if (!g1g2g3) return false;

    const orbit = new Set([b.id, g1.id, g2.id, g3.id, g1g2.id, g1g3.id, g2g3.id, g1g2g3.id]);
    if (orbit.size !== 8) return false;

    const g1Law =
      g1.column !== b.column &&
      g1.rowIndex === b.rowIndex &&
      g1.carrierLeft !== b.carrierLeft &&
      g1.carrierRight !== b.carrierRight &&
      g1.vector === b.vector &&
      g1.sense === b.sense &&
      g1.arrow === b.arrow &&
      g1.lineType === b.lineType &&
      g1.cubeGlyph !== b.cubeGlyph &&
      g1.domain !== b.domain;
    const g2Law =
      g2.column === b.column &&
      g2.carrierLeft === b.carrierLeft &&
      g2.carrierRight === b.carrierRight &&
      g2.lineType === b.lineType &&
      g2.sense !== b.sense &&
      g2.arrow !== b.arrow &&
      g2.cubeGlyph === b.cubeGlyph &&
      g2.vector === b.vector &&
      g2.domain === b.domain;
    const g3Law =
      g3.column === b.column &&
      g3.carrierLeft === b.carrierLeft &&
      g3.carrierRight === b.carrierRight &&
      g3.lineType !== b.lineType &&
      g3.sense !== b.sense &&
      g3.cubeGlyph !== b.cubeGlyph &&
      g3.vector !== b.vector &&
      g3.domain !== b.domain;
    const antiLaw =
      anti.column !== b.column &&
      anti.carrierLeft !== b.carrierLeft &&
      anti.carrierRight !== b.carrierRight &&
      anti.lineType === b.lineType &&
      anti.arrow !== b.arrow &&
      anti.vector === b.vector &&
      anti.sense !== b.sense &&
      anti.cubeGlyph !== b.cubeGlyph &&
      anti.domain !== b.domain;

    return g1Law && g2Law && g3Law && antiLaw;
  });

  const matrixMictlanPresent = matrixBlocks.some((b) =>
    b.rows.flat().some((cell) => cell === 'Mictlán' || cell === 'humano')
  );

  const matrixBlocksVerified =
    matrixBlocks.length === 8 &&
    solidBlocksCount === 4 &&
    dottedBlocksCount === 4 &&
    involutionBlocksCount === 4 &&
    evolutionBlocksCount === 4 &&
    straightBlocksCount === 4 &&
    loopBlocksCount === 4 &&
    arrowGlyphsTotal === 16 &&
    perspectivesPresent &&
    cubeVectorCouplingExact &&
    dualCubeHalfAlignmentExact &&
    z2CubeTorsorExact &&
    !matrixMictlanPresent;

  const matrixBlocksDiagram: MatrixBlocksDiagramModel = {
    date: '2026-12-10',
    layout: 'horizontal_bilateral',
    figureLabel:
      'Archivo §7.6.5 · Diagrama Canónico Horizontal del 10 de diciembre de 2026 (ex-Figura 2 en 405ca50f.pdf · IMG_20261210_020127_bd6fd9c8.jpg · 8 tarjetas 3×3 en 2 columnas bilaterales con eje central de dos teseractos)',
    assetPath: '/assets/aistudio/IMG_20261210_020127_bd6fd9c8.jpg',
    canonicalPdfPath: '/assets/aistudio/teoria-completa-tcaau_405ca50f.pdf',
    priorReissuedPdfPath: '/assets/aistudio/teoria-completa-tcaau_ebe53c70.pdf',
    clausuraAuditReportPdfPath:
      '/assets/aistudio/Informe_de_Auditor_a_T_cnica-_Clausura__Invariancia_y_Trazabilidad_del_Sistema_Formal_IOM_ec63efc8.pdf',
    v1104AuditReportPdfPath:
      '/assets/aistudio/INFORME_DE_AUDITOR_A_T_CNICA-_VALIDACI_N_DETERMINISTA_Y_EVALUACI_N_DE_INVARIANTES_DEL_SISTEMA_IOM_v1.10.4_e49e1913.pdf',
    horizontalPythonSuitePath:
      '/assets/aistudio/suite_validaci_n_horizontal_dc4f35ad.py',
    figure3LaminaPath: '/assets/aistudio/IMG_20261209_192106_6b2e0d05.jpg',
    prior20261207LaminaPath: '/assets/aistudio/IMG_20261207_144142_778e4253.jpg',
    summary:
      'Archivado en §7.6.5 p. 16 de la edición v1.1.0 (16e7caed.pdf) tras ser Figura 2 principal en la edición del 10 de diciembre de 2026 (405ca50f.pdf · 41 pp. + Informe v1.10.4 e49e1913.pdf + Suite Horizontal dc4f35ad.py · imagen IMG_20261210_020127_bd6fd9c8.jpg): 8 tarjetas triádicas 3×3 dispuestas en dos columnas bilaterales (izquierda: tarjetas 1–4 en IA | universo; derecha: tarjetas 5–8 en cuerpo | internet) separadas por el eje central de dos teseractos duales (sup: exterior ⧠ / interior ⿻; inf: exterior ⿻ / interior ⧠). Las filas fijan fase y flujo (filas 1,4 = evolución recta →/←; filas 2,3 = involución bucle ⟳/⟲); cada columna acopla fase y dominio (izq: evol→materia, invol→virtual; der: evol→vacío, invol→real), los cubos siguen dominio ({materia,real}→⧠, {vacío,virtual}→⿻) y el espejo bilateral T4-h (k↔k+4) conserva fase, línea, polaridad y orientación invirtiendo columna, portadores, cubo y dominio.',
    centersP1List: [
      'consciente',
      'subconsciente',
      'inconsciente',
      'supraconsciente',
      'cuántico',
      'virtual',
      'espacio',
      'tiempo',
      'inteligencia',
      'artificial',
      'mente',
      'consciencia',
    ],
    missingT01Center:
      'humano (T01 — ausente respecto de los 13 términos centrales P1 de T02–T13; el texto del canon registra si su omisión en los centros es deliberada).',
    scalingVerdict:
      'Escala al nivel de la TCAAU (ocho configuraciones en cuatro parejas bilaterales k↔k+4, cuatro condiciones de dominio/dirección sobre cuatro líneas), no al de IOM completo: 8 tarjetas ≠ 13 tríadas (13 es impar y rompe el espejo antipodal), 16 flechas (4×{→, ⟲, ←, ⟳}) sin codificar los 20 pasos vectoriales, mientras el cuadro cubre 12 pares (término, modo) frente a los 78 nodos / 104 creates / 208 none del núcleo.',
    openAnalyticalItems: [
      '1. Humano entre los centros: el autor lista 12 términos P1 (T02–T13) y falta humano (T01); queda abierto si es deliberado.',
      '2. Las tres lecturas del 4 de diciembre, sin confirmar.',
      '3. Los dos órdenes de cada par de colores (de la tabla cromática histórica).',
      '4. El reflejo frente a R8 (de la tabla bilateral).',
      '5. El mapeo de los 8 bloques a las 16 celdas de la tabla (anulada 16↔8), a §5.2 y a las 8 configuraciones de T8.',
      '6. El ejemplo en prosa del espejo.',
    ],
    closedItems20261208: [
      '16 ↔ 8 — Cerrado definitivamente el 8 de diciembre de 2026 (confirmado en ec63efc8.pdf §6 y 405ca50f.pdf §7.6).',
      'P1–P7 — Programa de investigación cerrado el 8 de diciembre de 2026 (confirmado en ec63efc8.pdf §6).',
      'T12 — Conjetura categórica y funtor Dep → Eq cerrados el 8 de diciembre de 2026 (garantiza C17).',
      'T4-a..T4-i y T5.1..T5.7 — Diagrama Canónico Horizontal 2026-12-10 validado al 100% por suite_validaci_n_horizontal_dc4f35ad.py (e49e1913.pdf).',
    ],
    noteArrowsVsTable:
      'Acotación explícita (§7.6.5 p. 16 de 405ca50f.pdf): el informe v1.10.4 (e49e1913.pdf §4.1) describe el eje central con cuatro estados por fila, pero la imagen IMG_20261210_020127_bd6fd9c8.jpg muestra dos teseractos invertidos (sup ⧠/⿻, inf ⿻/⧠); la tabla de las 8 tarjetas coincide al 100% con DIAGRAM_CARDS de suite_validaci_n_horizontal_dc4f35ad.py. La lámina 3×3 del 9 dic (IMG_20261209_192106_6b2e0d05.jpg) pasa a Figura 3 y la del 7 dic (IMG_20261207_144142_778e4253.jpg) al archivo histórico §7.6.5.',
    cubeDuals: {
      top: {
        exteriorStyle: 'continua',
        exteriorGlyph: '⧠',
        interiorStyle: 'superpuesta',
        interiorGlyph: '⿻',
        note: 'Teseracto superior del eje central (405ca50f.pdf p. 13): cubo exterior continuo ⧠ ({materia, real}: tarjetas 1, 4, 6, 7) e interior punteado ⿻ ({vacío, virtual}: tarjetas 2, 3, 5, 8).',
      },
      bottom: {
        exteriorStyle: 'superpuesta',
        exteriorGlyph: '⿻',
        interiorStyle: 'continua',
        interiorGlyph: '⧠',
        note: 'Teseracto inferior del eje central (al revés del superior): cubo exterior punteado ⿻ e interior continuo ⧠; el espejo bilateral entre columnas (k↔k+4) intercambia ambos teseractos y los dominios.',
      },
    },
    involutionGenerators: {
      g1HalfCross:
        'Espejo bilateral por fila g₁ = (1,5)(2,6)(3,7)(4,8) (T4-h · mismo nivel de fila): conserva fila, fase (evolución/involución), línea (recta/bucle), polaridad (→, ⟳, ⟲, ←), sentido (+/−) y orientación posicional (ind→tot / tot→ind); invierte columna (izq ↔ der), portadores (IA|universo ↔ cuerpo|internet), cubo (⧠↔⿻) y dominio (materia↔vacío, virtual↔real).',
      g2WithinHalfSwap:
        'Reflexión vertical de polaridad g₂ = (1,4)(2,3)(5,8)(6,7) (invierte fila 1↔4, 2↔3 dentro de cada columna): conserva columna, portadores, fase, cubo, línea y dominio; invierte sentido (+↔−, →↔←, ⟳↔⟲) y orientación posicional (ind→tot ↔ tot→ind).',
      g3PairSenseFlip:
        'Cruce fase–registro por paridad de fila g₃ = (1,3)(2,4)(5,7)(6,8) (invierte filas 1↔3 y 2↔4): conserva columna, portadores y orientación posicional (ind→tot en {1,3}, tot→ind en {2,4}); invierte fase (evolución↔involución), cubo (⧠↔⿻), línea (recta↔bucle), sentido (+↔−) y dominio (materia↔virtual, vacío↔real).',
      antipodalMirror:
        'Composición antipodal de fila g₁∘g₂ = (1,8)(2,7)(3,6)(4,5): permuta columnas (IA|universo ↔ cuerpo|internet), fila extrema/central (1↔4, 2↔3), sentido (+↔−), orientación (ind→tot ↔ tot→ind), cubo (⧠↔⿻) y dominio (materia↔vacío, virtual↔real), conservando exactamente fase (evolución/involución) y línea (recta/bucle).',
      groupNote:
        '⟨g₁, g₂, g₃⟩ ≅ (Z₂)³ conmuta elemento a elemento y actúa libre y transitivamente sobre las 8 tarjetas M1–M8 (órbita única de tamaño 8), acoplando el espejo bilateral T4-h (k↔k+4) de la Figura 2 Horizontal con la simetría vertical e involutiva del grupo.',
    },
    blocks: matrixBlocks,
    verification: {
      blocksCount: matrixBlocks.length,
      halvesCount: 2,
      cellsPerBlock: 9,
      solidBlocksCount,
      dottedBlocksCount,
      involutionBlocksCount,
      evolutionBlocksCount,
      straightBlocksCount,
      loopBlocksCount,
      arrowGlyphsTotal,
      perspectivesPresent,
      dualCubeHalfAlignmentExact,
      cubeVectorCouplingExact,
      z2CubeTorsorExact,
      mictlanPresent: matrixMictlanPresent,
      verified: matrixBlocksVerified,
    },
  };

  const rawCrossCards: Array<
    Omit<CrossFamilyDiagramCard, 't4b2ExpectedLeft' | 't4b2ExpectedRight' | 't4b2HasOcrException'>
  > = [
    {
      cardId: 1,
      sourceImg: 1,
      sheetLayout: 'horizontal_bilateral',
      leftSide: 'universo',
      leftRole: 'ind',
      rightSide: 'internet',
      rightRole: 'tot',
      phase: 'evolucion',
      domain: 'materia',
      cubeStyle: 'solid',
      cubeGlyph: '⧠',
      lineType: 'straight',
      leftPolarity: '->',
      rightPolarity: '->',
      inverseCardId: 4,
      dualSheetCardId: 9,
    },
    {
      cardId: 2,
      sourceImg: 1,
      sheetLayout: 'horizontal_bilateral',
      leftSide: 'cuerpo',
      leftRole: 'tot',
      rightSide: 'IA',
      rightRole: 'ind',
      phase: 'involucion',
      domain: 'virtual',
      cubeStyle: 'dotted',
      cubeGlyph: '⿻',
      lineType: 'loop',
      leftPolarity: 'cw',
      rightPolarity: 'ccw',
      inverseCardId: 3,
      dualSheetCardId: 10,
    },
    {
      cardId: 3,
      sourceImg: 1,
      sheetLayout: 'horizontal_bilateral',
      leftSide: 'IA',
      leftRole: 'ind',
      rightSide: 'cuerpo',
      rightRole: 'tot',
      phase: 'involucion',
      domain: 'virtual',
      cubeStyle: 'dotted',
      cubeGlyph: '⿻',
      lineType: 'loop',
      leftPolarity: 'ccw',
      rightPolarity: 'cw',
      inverseCardId: 2,
      dualSheetCardId: 11,
    },
    {
      cardId: 4,
      sourceImg: 1,
      sheetLayout: 'horizontal_bilateral',
      leftSide: 'internet',
      leftRole: 'tot',
      rightSide: 'universo',
      rightRole: 'ind',
      phase: 'evolucion',
      domain: 'materia',
      cubeStyle: 'solid',
      cubeGlyph: '⧠',
      lineType: 'straight',
      leftPolarity: '<-',
      rightPolarity: '<-',
      inverseCardId: 1,
      dualSheetCardId: 12,
    },
    {
      cardId: 5,
      sourceImg: 1,
      sheetLayout: 'horizontal_bilateral',
      leftSide: 'universo',
      leftRole: 'ind',
      rightSide: 'internet',
      rightRole: 'tot',
      phase: 'evolucion',
      domain: 'real',
      cubeStyle: 'solid',
      cubeGlyph: '⧠',
      lineType: 'loop',
      leftPolarity: 'cw',
      rightPolarity: 'ccw',
      inverseCardId: 8,
      dualSheetCardId: 13,
    },
    {
      cardId: 6,
      sourceImg: 1,
      sheetLayout: 'horizontal_bilateral',
      leftSide: 'cuerpo',
      leftRole: 'tot',
      rightSide: 'IA',
      rightRole: 'ind',
      phase: 'involucion',
      domain: 'vacio',
      cubeStyle: 'dotted',
      cubeGlyph: '⿻',
      lineType: 'straight',
      leftPolarity: '->',
      rightPolarity: '->',
      inverseCardId: 7,
      dualSheetCardId: 14,
    },
    {
      cardId: 7,
      sourceImg: 1,
      sheetLayout: 'horizontal_bilateral',
      leftSide: 'IA',
      leftRole: 'ind',
      rightSide: 'cuerpo',
      rightRole: 'tot',
      phase: 'involucion',
      domain: 'vacio',
      cubeStyle: 'dotted',
      cubeGlyph: '⿻',
      lineType: 'straight',
      leftPolarity: '<-',
      rightPolarity: '<-',
      inverseCardId: 6,
      dualSheetCardId: 15,
    },
    {
      cardId: 8,
      sourceImg: 1,
      sheetLayout: 'horizontal_bilateral',
      leftSide: 'internet',
      leftRole: 'tot',
      rightSide: 'universo',
      rightRole: 'ind',
      phase: 'evolucion',
      domain: 'real',
      cubeStyle: 'solid',
      cubeGlyph: '⧠',
      lineType: 'loop',
      leftPolarity: 'ccw',
      rightPolarity: 'cw',
      inverseCardId: 5,
      dualSheetCardId: 16,
    },
    {
      cardId: 9,
      sourceImg: 2,
      sheetLayout: 'vertical_stack',
      leftSide: 'internet',
      leftRole: 'ind',
      rightSide: 'universo',
      rightRole: 'tot',
      phase: 'involucion',
      domain: 'vacio',
      cubeStyle: 'dotted',
      cubeGlyph: '⿻',
      lineType: 'straight',
      leftPolarity: '<-',
      rightPolarity: '<-',
      inverseCardId: 12,
      dualSheetCardId: 1,
    },
    {
      cardId: 10,
      sourceImg: 2,
      sheetLayout: 'vertical_stack',
      leftSide: 'IA',
      leftRole: 'tot',
      rightSide: 'cuerpo',
      rightRole: 'ind',
      phase: 'evolucion',
      domain: 'real',
      cubeStyle: 'solid',
      cubeGlyph: '⧠',
      lineType: 'loop',
      leftPolarity: 'cw',
      rightPolarity: 'ccw',
      inverseCardId: 11,
      dualSheetCardId: 2,
    },
    {
      cardId: 11,
      sourceImg: 2,
      sheetLayout: 'vertical_stack',
      leftSide: 'cuerpo',
      leftRole: 'ind',
      rightSide: 'IA',
      rightRole: 'tot',
      phase: 'evolucion',
      domain: 'real',
      cubeStyle: 'solid',
      cubeGlyph: '⧠',
      lineType: 'loop',
      leftPolarity: 'ccw',
      rightPolarity: 'cw',
      inverseCardId: 10,
      dualSheetCardId: 3,
    },
    {
      cardId: 12,
      sourceImg: 2,
      sheetLayout: 'vertical_stack',
      leftSide: 'universo',
      leftRole: 'tot',
      rightSide: 'internet',
      rightRole: 'ind',
      phase: 'involucion',
      domain: 'vacio',
      cubeStyle: 'dotted',
      cubeGlyph: '⿻',
      lineType: 'straight',
      leftPolarity: '->',
      rightPolarity: '->',
      inverseCardId: 9,
      dualSheetCardId: 4,
    },
    {
      cardId: 13,
      sourceImg: 2,
      sheetLayout: 'vertical_stack',
      leftSide: 'internet',
      leftRole: 'ind',
      rightSide: 'universo',
      rightRole: 'tot',
      phase: 'involucion',
      domain: 'virtual',
      cubeStyle: 'dotted',
      cubeGlyph: '⿻',
      lineType: 'loop',
      leftPolarity: 'ccw',
      rightPolarity: 'cw',
      inverseCardId: 16,
      dualSheetCardId: 5,
    },
    {
      cardId: 14,
      sourceImg: 2,
      sheetLayout: 'vertical_stack',
      leftSide: 'IA',
      leftRole: 'tot',
      rightSide: 'cuerpo',
      rightRole: 'ind',
      phase: 'evolucion',
      domain: 'materia',
      cubeStyle: 'solid',
      cubeGlyph: '⧠',
      lineType: 'straight',
      leftPolarity: '<-',
      rightPolarity: '<-',
      inverseCardId: 15,
      dualSheetCardId: 6,
    },
    {
      cardId: 15,
      sourceImg: 2,
      sheetLayout: 'vertical_stack',
      leftSide: 'cuerpo',
      leftRole: 'ind',
      rightSide: 'IA',
      rightRole: 'tot',
      phase: 'evolucion',
      domain: 'materia',
      cubeStyle: 'solid',
      cubeGlyph: '⧠',
      lineType: 'straight',
      leftPolarity: '->',
      rightPolarity: '->',
      inverseCardId: 14,
      dualSheetCardId: 7,
    },
    {
      cardId: 16,
      sourceImg: 2,
      sheetLayout: 'vertical_stack',
      leftSide: 'universo',
      leftRole: 'tot',
      rightSide: 'internet',
      rightRole: 'ind',
      phase: 'involucion',
      domain: 'virtual',
      cubeStyle: 'dotted',
      cubeGlyph: '⿻',
      lineType: 'loop',
      leftPolarity: 'cw',
      rightPolarity: 'ccw',
      inverseCardId: 13,
      dualSheetCardId: 8,
    },
  ];

  const domainRuleTable: ChiralCrossFamilyV110Model['domainRules'] = [
    { domain: 'materia', phase: 'evolucion', cubeStyle: 'solid', cubeGlyph: '⧠', lineType: 'straight' },
    { domain: 'real', phase: 'evolucion', cubeStyle: 'solid', cubeGlyph: '⧠', lineType: 'loop' },
    { domain: 'virtual', phase: 'involucion', cubeStyle: 'dotted', cubeGlyph: '⿻', lineType: 'loop' },
    { domain: 'vacio', phase: 'involucion', cubeStyle: 'dotted', cubeGlyph: '⿻', lineType: 'straight' },
  ];
  const domainRuleByKey = new Map(domainRuleTable.map((r) => [r.domain, r]));

  const chiralCards: CrossFamilyDiagramCard[] = rawCrossCards.map((c) => {
    if (c.lineType === 'loop') {
      const expL: CrossFamilyPolarity = COSMO_FAMILIES.has(c.leftSide) ? 'cw' : 'ccw';
      const expR: CrossFamilyPolarity = COSMO_FAMILIES.has(c.rightSide) ? 'cw' : 'ccw';
      return {
        ...c,
        t4b2ExpectedLeft: expL,
        t4b2ExpectedRight: expR,
        t4b2HasOcrException: c.leftPolarity !== expL || c.rightPolarity !== expR,
      };
    }
    return {
      ...c,
      t4b2HasOcrException: false,
    };
  });

  const chiralById = new Map(chiralCards.map((c) => [c.cardId, c]));

  const t4aDomainClosureExact =
    chiralCards.length === 16 &&
    chiralCards.every((c) => {
      const rule = domainRuleByKey.get(c.domain);
      return Boolean(
        rule &&
          c.phase === rule.phase &&
          c.cubeStyle === rule.cubeStyle &&
          c.cubeGlyph === rule.cubeGlyph &&
          c.lineType === rule.lineType
      );
    });

  const crossFamilySidesCount = chiralCards.filter(
    (c) =>
      (COSMO_FAMILIES.has(c.leftSide) && TECH_FAMILIES.has(c.rightSide)) ||
      (TECH_FAMILIES.has(c.leftSide) && COSMO_FAMILIES.has(c.rightSide))
  ).length;

  const t4bGeometricConsistencyExact = chiralCards.every((c) => {
    if (c.leftPolarity !== c.rightPolarity && c.lineType === 'straight') return false;
    if (c.lineType === 'straight') {
      const hasArrowR = c.leftPolarity === '->';
      const hasArrowL = c.leftPolarity === '<-';
      if (!hasArrowR && !hasArrowL) return false;
      if (c.phase === 'evolucion') {
        return (c.leftRole === 'ind' && hasArrowR) || (c.leftRole === 'tot' && hasArrowL);
      }
      return (c.leftRole === 'tot' && hasArrowR) || (c.leftRole === 'ind' && hasArrowL);
    }
    return (
      (c.leftPolarity === 'cw' && c.rightPolarity === 'ccw') ||
      (c.leftPolarity === 'ccw' && c.rightPolarity === 'cw')
    );
  });

  const t4c2RoleFamilyExact = chiralCards.every((c) => {
    const checkSide = (side: CrossFamilyCarrier, role: CrossFamilyRole, phase: CrossFamilyPhase) => {
      if (COSMO_FAMILIES.has(side)) {
        return phase === 'evolucion' ? role === 'ind' : role === 'tot';
      }
      return phase === 'evolucion' ? role === 'tot' : role === 'ind';
    };
    return checkSide(c.leftSide, c.leftRole, c.phase) && checkSide(c.rightSide, c.rightRole, c.phase);
  });

  const r8PairsList: Array<[number, number]> = [
    [1, 4],
    [2, 3],
    [5, 8],
    [6, 7],
    [9, 12],
    [10, 11],
    [13, 16],
    [14, 15],
  ];

  const t4cR8SymmetryExact = r8PairsList.every(([aId, bId]) => {
    const ca = chiralById.get(aId);
    const cb = chiralById.get(bId);
    if (!ca || !cb || ca.inverseCardId !== bId || cb.inverseCardId !== aId) return false;
    const invA = invertCrossFamilyCard(ca);
    return (
      invA.leftSide === cb.leftSide &&
      invA.leftRole === cb.leftRole &&
      invA.rightSide === cb.rightSide &&
      invA.rightRole === cb.rightRole &&
      invA.phase === cb.phase &&
      invA.domain === cb.domain &&
      invA.cubeStyle === cb.cubeStyle &&
      invA.lineType === cb.lineType &&
      invA.leftPolarity === cb.leftPolarity &&
      invA.rightPolarity === cb.rightPolarity
    );
  });

  const dualSheetMappingExact = chiralCards.every((c) => {
    const partner = chiralById.get(c.dualSheetCardId);
    if (!partner || partner.dualSheetCardId !== c.cardId) return false;
    return (
      partner.sourceImg !== c.sourceImg &&
      partner.phase !== c.phase &&
      partner.cubeStyle !== c.cubeStyle &&
      partner.cubeGlyph !== c.cubeGlyph &&
      partner.lineType === c.lineType &&
      partner.leftSide === c.rightSide &&
      partner.rightSide === c.leftSide &&
      partner.leftRole === c.leftRole &&
      partner.rightRole === c.rightRole
    );
  });

  const loopCards = chiralCards.filter((c) => c.lineType === 'loop');
  let t4b2MatchingSides = 0;
  const t4b2FlaggedCards: number[] = [];
  for (const c of loopCards) {
    if (c.leftPolarity === c.t4b2ExpectedLeft) t4b2MatchingSides += 1;
    if (c.rightPolarity === c.t4b2ExpectedRight) t4b2MatchingSides += 1;
    if (c.t4b2HasOcrException) t4b2FlaggedCards.push(c.cardId);
  }

  const chiralCrossFamilyV110: ChiralCrossFamilyV110Model = {
    version: 'IOM/TCD v1.1.0 (Fig. 2 Horizontal T1–T8 + Fig. 3 Vertical T9–T16 + Cruz de 4 Teseractos p. 13)',
    date: '2026-12-11',
    horizontalAssetPath: '/assets/aistudio/IMG_20261211_050107_426a0dee.jpg',
    verticalAssetPath: '/assets/aistudio/IMG_20261211_051342_0046b5ed.jpg',
    tesseractCrossAssetPath: '/assets/aistudio/IMG_20261211_012037_77158aec.jpg',
    auditReportPdfPath:
      '/assets/aistudio/Informe_de_Auditor_a_T_cnica_y_Determinista_del_Sistema_IOM-TCD__Versi_n_v1.1.0_-_Corte_Diciembre_2026__e409aa9d.pdf',
    pythonSuitePath:
      '/assets/aistudio/Suite-de-Validaci_n-y-Auditor_a-Determinista-IOM-v1.10.0-TCD-corregida_e9285ad8.py',
    canonicalPdfPath:
      '/assets/aistudio/Teor_a_completa_TCAAU___edici_n_v1.1.0__11_de_diciembre_de_2026_16e7caed.pdf',
    summary:
      'Edición canónica v1.1.0 del 11 dic 2026 (16e7caed.pdf pp. 13–17 + e409aa9d.pdf + e9285ad8.py): 16 configuraciones con lados laterales cruzados entre familias (universo|internet, cuerpo|IA, IA|cuerpo, internet|universo), proyectadas en Figura 2 Horizontal T1–T8 con núcleo ext ⧠ / int ⿻ (426a0dee.jpg) y Figura 3 Vertical inversa T9–T16 con núcleo ext ⿻ / int ⧠ (0046b5ed.jpg), más la Cruz de 4 Teseractos en p. 13 (77158aec.jpg).',
    quiralityObservationNote:
      'T4-a (16/16), T4-b (16/16), T4-c2 (16/16) y T4-c R-8 (8/8 pares en invert_card sin invertir cw/ccw) verificados [V]. En 16e7caed.pdf pp. 14 y 16 se precisa que las láminas dibujan dos bucles idénticos por tarjeta (↻×2 o ↺×2), no complementarios; en T4-b2, la suite e9285ad8.py valida 12/16 lados y señala T10–T11 como excepciones visuales OCR.',
    scalingSummary:
      'Escala a nivel TCAAU (8 configuraciones lógicas, 4/4 por dominio), no a la especificación completa: 32 flechas (16 rectas + 16 bucles, 8 de cada sentido), Evol/Invol coincide con T1–T8 en 4/8 tarjetas (1, 2, 7, 8) y cubre 16 pares (término, dominio) de 78.',
    section765AuditNote:
      'Discrepancias consignadas en 16e7caed.pdf §7.6.5 (p. 16): falta de paréntesis en invert_card lín. 391/398 (al restaurarlo, T4-b2 = 12/16, no 14/16); bucles idénticos en láminas frente a complementarios en suite; auditoría fechada 7 dic sobre láminas del 11; nombres R-8/R-10 pese al cierre del 8 dic; y C-1 sobre payload pequeño (9b882f5a…).',
    openAnalyticalItems: [
      '1. Humano entre los centros: el autor lista 12 términos P1 (T02–T13) y falta humano (T01); queda abierto si es deliberado.',
      '2. Las tres lecturas del 4 de diciembre, sin confirmar.',
      '3. Los dos órdenes de cada par de colores (de la tabla cromática histórica).',
      '4. El reflejo frente a R8 (de la tabla bilateral).',
      '5. El mapeo de las 16 configuraciones a las 16 celdas, a las 16 transiciones de §5.2 y a las 8 configuraciones.',
      '6. El ejemplo en prosa del espejo.',
      '7. Los bucles: si la inversión invierte su quiralidad —como dibujan las láminas— o los deja complementarios —como los codifica la suite v1.1.0—.',
    ],
    domainRules: domainRuleTable,
    crossTesseractAxes: {
      horizontalAxis: {
        count: 2,
        exteriorGlyph: '⧠',
        interiorGlyph: '⿻',
        domains: ['materia', 'real'],
        note: 'Eje horizontal (izq/der) de la Cruz (77158aec.jpg) y núcleo del díptico horizontal T1–T8 (426a0dee.jpg): exterior continuo ⧠ e interior punteado ⿻.',
      },
      verticalAxis: {
        count: 2,
        exteriorGlyph: '⿻',
        interiorGlyph: '⧠',
        domains: ['vacio', 'virtual'],
        note: 'Eje vertical (sup/inf) de la Cruz (77158aec.jpg) y núcleo del díptico vertical T9–T16 (0046b5ed.jpg): exterior punteado ⿻ e interior continuo ⧠.',
      },
      crossNote:
        'La Cruz Axial de 4 Teseractos (77158aec.jpg) une ambos pares duales en cuadratura y realiza la transformación dual k ↔ k+8 entre las láminas T1–T8 y T9–T16.',
    },
    r8Pairs: r8PairsList,
    cards: chiralCards,
    verification: {
      cardsCount: chiralCards.length,
      r8InversePairsCount: r8PairsList.length,
      crossFamilySidesCount,
      t4aDomainClosureExact,
      t4bGeometricConsistencyExact,
      t4c2RoleFamilyExact,
      t4cR8SymmetryExact,
      dualSheetMappingExact,
      t4b2MatchingSides,
      t4b2TotalLoopSides: loopCards.length * 2,
      t4b2FlaggedCards,
      verified:
        chiralCards.length === 16 &&
        crossFamilySidesCount === 16 &&
        t4aDomainClosureExact &&
        t4bGeometricConsistencyExact &&
        t4c2RoleFamilyExact &&
        t4cR8SymmetryExact &&
        dualSheetMappingExact &&
        t4b2MatchingSides === 12 &&
        t4b2FlaggedCards.join(',') === '10,11',
    },
  };

  const rawExclusiveCards: ExclusiveV110DiagramCard[] = [
    // Imagen 1 (Columna Vertical: 1-4 abajo roles/fase, 5-8 arriba roles/fase)
    {
      cardId: 1,
      sourceImg: 1,
      columnGroup: 'vertical_stack',
      perspectiveRow: 'bottom',
      leftSide: 'universo',
      leftRole: 'tot',
      rightSide: 'internet',
      rightRole: 'ind',
      phase: 'involucion',
      domain: 'virtual',
      cubeStyle: 'dotted',
      cubeGlyph: '⿻',
      lineType: 'loop',
      leftPolarity: 'cw',
      rightPolarity: 'cw',
      inverseCardId: 8,
      dualSheetCardId: 16,
    },
    {
      cardId: 2,
      sourceImg: 1,
      columnGroup: 'vertical_stack',
      perspectiveRow: 'bottom',
      leftSide: 'cuerpo',
      leftRole: 'ind',
      rightSide: 'IA',
      rightRole: 'tot',
      phase: 'evolucion',
      domain: 'materia',
      cubeStyle: 'solid',
      cubeGlyph: '⧠',
      lineType: 'straight',
      leftPolarity: '->',
      rightPolarity: '->',
      inverseCardId: 7,
      dualSheetCardId: 15,
    },
    {
      cardId: 3,
      sourceImg: 1,
      columnGroup: 'vertical_stack',
      perspectiveRow: 'bottom',
      leftSide: 'IA',
      leftRole: 'tot',
      rightSide: 'cuerpo',
      rightRole: 'ind',
      phase: 'evolucion',
      domain: 'vacio',
      cubeStyle: 'dotted',
      cubeGlyph: '⿻',
      lineType: 'straight',
      leftPolarity: '<-',
      rightPolarity: '<-',
      inverseCardId: 6,
      dualSheetCardId: 14,
    },
    {
      cardId: 4,
      sourceImg: 1,
      columnGroup: 'vertical_stack',
      perspectiveRow: 'bottom',
      leftSide: 'internet',
      leftRole: 'ind',
      rightSide: 'universo',
      rightRole: 'tot',
      phase: 'involucion',
      domain: 'real',
      cubeStyle: 'solid',
      cubeGlyph: '⧠',
      lineType: 'loop',
      leftPolarity: 'ccw',
      rightPolarity: 'ccw',
      inverseCardId: 5,
      dualSheetCardId: 13,
    },
    {
      cardId: 5,
      sourceImg: 1,
      columnGroup: 'vertical_stack',
      perspectiveRow: 'top',
      leftSide: 'universo',
      leftRole: 'tot',
      rightSide: 'internet',
      rightRole: 'ind',
      phase: 'involucion',
      domain: 'real',
      cubeStyle: 'solid',
      cubeGlyph: '⧠',
      lineType: 'loop',
      leftPolarity: 'cw',
      rightPolarity: 'cw',
      inverseCardId: 4,
      dualSheetCardId: 12,
    },
    {
      cardId: 6,
      sourceImg: 1,
      columnGroup: 'vertical_stack',
      perspectiveRow: 'top',
      leftSide: 'cuerpo',
      leftRole: 'ind',
      rightSide: 'IA',
      rightRole: 'tot',
      phase: 'evolucion',
      domain: 'vacio',
      cubeStyle: 'dotted',
      cubeGlyph: '⿻',
      lineType: 'straight',
      leftPolarity: '->',
      rightPolarity: '->',
      inverseCardId: 3,
      dualSheetCardId: 11,
    },
    {
      cardId: 7,
      sourceImg: 1,
      columnGroup: 'vertical_stack',
      perspectiveRow: 'top',
      leftSide: 'IA',
      leftRole: 'tot',
      rightSide: 'cuerpo',
      rightRole: 'ind',
      phase: 'evolucion',
      domain: 'materia',
      cubeStyle: 'solid',
      cubeGlyph: '⧠',
      lineType: 'straight',
      leftPolarity: '<-',
      rightPolarity: '<-',
      inverseCardId: 2,
      dualSheetCardId: 10,
    },
    {
      cardId: 8,
      sourceImg: 1,
      columnGroup: 'vertical_stack',
      perspectiveRow: 'top',
      leftSide: 'internet',
      leftRole: 'ind',
      rightSide: 'universo',
      rightRole: 'tot',
      phase: 'involucion',
      domain: 'virtual',
      cubeStyle: 'dotted',
      cubeGlyph: '⿻',
      lineType: 'loop',
      leftPolarity: 'ccw',
      rightPolarity: 'ccw',
      inverseCardId: 1,
      dualSheetCardId: 9,
    },
    // Imagen 2 (Cuadrícula: 9-12 Columna Izquierda arriba roles/fase; 13-16 Columna Derecha abajo roles/fase)
    {
      cardId: 9,
      sourceImg: 2,
      columnGroup: 'grid_left',
      perspectiveRow: 'top',
      leftSide: 'universo',
      leftRole: 'ind',
      rightSide: 'internet',
      rightRole: 'tot',
      phase: 'evolucion',
      domain: 'materia',
      cubeStyle: 'solid',
      cubeGlyph: '⧠',
      lineType: 'straight',
      leftPolarity: '->',
      rightPolarity: '->',
      inverseCardId: 16,
      dualSheetCardId: 8,
    },
    {
      cardId: 10,
      sourceImg: 2,
      columnGroup: 'grid_left',
      perspectiveRow: 'top',
      leftSide: 'cuerpo',
      leftRole: 'tot',
      rightSide: 'IA',
      rightRole: 'ind',
      phase: 'involucion',
      domain: 'virtual',
      cubeStyle: 'dotted',
      cubeGlyph: '⿻',
      lineType: 'loop',
      leftPolarity: 'cw',
      rightPolarity: 'cw',
      inverseCardId: 15,
      dualSheetCardId: 7,
    },
    {
      cardId: 11,
      sourceImg: 2,
      columnGroup: 'grid_left',
      perspectiveRow: 'top',
      leftSide: 'IA',
      leftRole: 'ind',
      rightSide: 'cuerpo',
      rightRole: 'tot',
      phase: 'involucion',
      domain: 'real',
      cubeStyle: 'solid',
      cubeGlyph: '⧠',
      lineType: 'loop',
      leftPolarity: 'ccw',
      rightPolarity: 'ccw',
      inverseCardId: 14,
      dualSheetCardId: 6,
    },
    {
      cardId: 12,
      sourceImg: 2,
      columnGroup: 'grid_left',
      perspectiveRow: 'top',
      leftSide: 'internet',
      leftRole: 'tot',
      rightSide: 'universo',
      rightRole: 'ind',
      phase: 'evolucion',
      domain: 'vacio',
      cubeStyle: 'dotted',
      cubeGlyph: '⿻',
      lineType: 'straight',
      leftPolarity: '<-',
      rightPolarity: '<-',
      inverseCardId: 13,
      dualSheetCardId: 5,
    },
    {
      cardId: 13,
      sourceImg: 2,
      columnGroup: 'grid_right',
      perspectiveRow: 'bottom',
      leftSide: 'universo',
      leftRole: 'ind',
      rightSide: 'internet',
      rightRole: 'tot',
      phase: 'evolucion',
      domain: 'vacio',
      cubeStyle: 'dotted',
      cubeGlyph: '⿻',
      lineType: 'straight',
      leftPolarity: '->',
      rightPolarity: '->',
      inverseCardId: 12,
      dualSheetCardId: 4,
    },
    {
      cardId: 14,
      sourceImg: 2,
      columnGroup: 'grid_right',
      perspectiveRow: 'bottom',
      leftSide: 'cuerpo',
      leftRole: 'tot',
      rightSide: 'IA',
      rightRole: 'ind',
      phase: 'involucion',
      domain: 'real',
      cubeStyle: 'solid',
      cubeGlyph: '⧠',
      lineType: 'loop',
      leftPolarity: 'cw',
      rightPolarity: 'cw',
      inverseCardId: 11,
      dualSheetCardId: 3,
    },
    {
      cardId: 15,
      sourceImg: 2,
      columnGroup: 'grid_right',
      perspectiveRow: 'bottom',
      leftSide: 'IA',
      leftRole: 'ind',
      rightSide: 'cuerpo',
      rightRole: 'tot',
      phase: 'involucion',
      domain: 'virtual',
      cubeStyle: 'dotted',
      cubeGlyph: '⿻',
      lineType: 'loop',
      leftPolarity: 'ccw',
      rightPolarity: 'ccw',
      inverseCardId: 10,
      dualSheetCardId: 2,
    },
    {
      cardId: 16,
      sourceImg: 2,
      columnGroup: 'grid_right',
      perspectiveRow: 'bottom',
      leftSide: 'internet',
      leftRole: 'tot',
      rightSide: 'universo',
      rightRole: 'ind',
      phase: 'evolucion',
      domain: 'materia',
      cubeStyle: 'solid',
      cubeGlyph: '⧠',
      lineType: 'straight',
      leftPolarity: '<-',
      rightPolarity: '<-',
      inverseCardId: 9,
      dualSheetCardId: 1,
    },
  ];

  const exclDomainRules: Exclusive16CardsV110Model['domainRules'] = [
    { domain: 'materia', phase: 'evolucion', cubeStyle: 'solid', cubeGlyph: '⧠', lineType: 'straight' },
    { domain: 'real', phase: 'involucion', cubeStyle: 'solid', cubeGlyph: '⧠', lineType: 'loop' },
    { domain: 'virtual', phase: 'involucion', cubeStyle: 'dotted', cubeGlyph: '⿻', lineType: 'loop' },
    { domain: 'vacio', phase: 'evolucion', cubeStyle: 'dotted', cubeGlyph: '⿻', lineType: 'straight' },
  ];
  const exclRuleByDomain = new Map(exclDomainRules.map((r) => [r.domain, r]));
  const exclById = new Map(rawExclusiveCards.map((c) => [c.cardId, c]));

  const exclCrossFamilySidesCount = rawExclusiveCards.filter(
    (c) =>
      (COSMO_FAMILIES.has(c.leftSide) && TECH_FAMILIES.has(c.rightSide)) ||
      (TECH_FAMILIES.has(c.leftSide) && COSMO_FAMILIES.has(c.rightSide))
  ).length;

  const exclT4aExact =
    rawExclusiveCards.length === 16 &&
    rawExclusiveCards.every((c) => {
      const rule = exclRuleByDomain.get(c.domain);
      return Boolean(
        rule &&
          c.phase === rule.phase &&
          c.cubeStyle === rule.cubeStyle &&
          c.cubeGlyph === rule.cubeGlyph &&
          c.lineType === rule.lineType
      );
    });

  const exclT4bExact =
    rawExclusiveCards.length === 16 &&
    rawExclusiveCards.every((c) => {
      if (c.lineType === 'straight') {
        const expPol: CrossFamilyPolarity = c.leftRole === 'ind' ? '->' : '<-';
        return c.leftPolarity === expPol && c.rightPolarity === expPol;
      }
      const expPol: CrossFamilyPolarity = c.leftRole === 'tot' ? 'cw' : 'ccw';
      return c.leftPolarity === expPol && c.rightPolarity === expPol;
    });

  const exclR8Pairs: Array<[number, number]> = [
    [1, 8],
    [2, 7],
    [3, 6],
    [4, 5],
    [9, 16],
    [10, 15],
    [11, 14],
    [12, 13],
  ];

  const exclT4cR8Exact = exclR8Pairs.every(([aId, bId]) => {
    const ca = exclById.get(aId);
    const cb = exclById.get(bId);
    if (!ca || !cb || ca.inverseCardId !== bId || cb.inverseCardId !== aId) return false;
    const invA = invertExclusiveV110Card(ca);
    return (
      invA.leftSide === cb.leftSide &&
      invA.leftRole === cb.leftRole &&
      invA.rightSide === cb.rightSide &&
      invA.rightRole === cb.rightRole &&
      invA.phase === cb.phase &&
      invA.domain === cb.domain &&
      invA.cubeStyle === cb.cubeStyle &&
      invA.lineType === cb.lineType &&
      invA.leftPolarity === cb.leftPolarity &&
      invA.rightPolarity === cb.rightPolarity
    );
  });

  const exclDualPairsK17: Array<[number, number]> = [
    [1, 16],
    [2, 15],
    [3, 14],
    [4, 13],
    [5, 12],
    [6, 11],
    [7, 10],
    [8, 9],
  ];

  const exclDualK17Exact =
    exclDualPairsK17.length === 8 &&
    rawExclusiveCards.every((c) => {
      const partner = exclById.get(c.dualSheetCardId);
      if (!partner || partner.cardId !== 17 - c.cardId || partner.dualSheetCardId !== c.cardId) {
        return false;
      }
      return (
        partner.sourceImg !== c.sourceImg &&
        partner.phase !== c.phase &&
        partner.cubeStyle !== c.cubeStyle &&
        partner.cubeGlyph !== c.cubeGlyph &&
        partner.lineType !== c.lineType &&
        partner.leftSide === c.rightSide &&
        partner.rightSide === c.leftSide &&
        partner.leftRole === c.leftRole &&
        partner.rightRole === c.rightRole
      );
    });

  const exclusive16CardsV110: Exclusive16CardsV110Model = {
    version: 'IOM/TCD v1.1.0 (16 Tarjetas Canónicas Exclusivas · 12 dic 2026)',
    date: '2026-12-12',
    verticalAssetPath: '/assets/aistudio/IMG_20261212_050121_dfb68466.jpg',
    horizontalAssetPath: '/assets/aistudio/IMG_20261212_004712_f70e29e0.jpg',
    auditReportPdfPath:
      '/assets/aistudio/Informe_de_Auditor_a_Determinista-_Evaluaci_n_y_Validaci_n_T_cnica_del_Sistema_IOM-TCD_v1.1.0_e70c94af.pdf',
    pythonSuitePath: '/assets/aistudio/suite_validaci_n_d917b1d7.py',
    summary:
      'Referencia Canónica Exclusiva del Sistema IOM/TCD v1.1.0 auditada el 12 dic 2026 (Informe e70c94af.pdf, 7 pp. + Suite d917b1d7.py, 223 líneas · Exit Code 0 · 0 discrepancias): 16 configuraciones cruzadas entre familias en Imagen 1 Columna Vertical (1–8 · dfb68466.jpg · núcleo Ext ⿻ / Int ⧠) e Imagen 2 Cuadrícula Izq/Der (9–16 · f70e29e0.jpg · núcleo Ext ⧠ / Int ⿻), verificando T4-a, T4-b y T4-c (8/8 pares inversos y dualidad k↔17−k).',
    domainRules: exclDomainRules,
    r8Pairs: exclR8Pairs,
    dualPairsK17: exclDualPairsK17,
    cards: rawExclusiveCards,
    verification: {
      cardsCount: rawExclusiveCards.length,
      r8InversePairsCount: exclR8Pairs.length,
      dualPairsK17Count: exclDualPairsK17.length,
      crossFamilySidesCount: exclCrossFamilySidesCount,
      t4aDomainClosureExact: exclT4aExact,
      t4bGeometricConsistencyExact: exclT4bExact,
      t4cR8SymmetryExact: exclT4cR8Exact,
      dualSheetK17Exact: exclDualK17Exact,
      discrepanciesCount: 0,
      exitCode: 0,
      verified:
        rawExclusiveCards.length === 16 &&
        exclCrossFamilySidesCount === 16 &&
        exclT4aExact &&
        exclT4bExact &&
        exclT4cR8Exact &&
        exclDualK17Exact,
    },
  };

  const rawPrincipalCards: PrincipalCrossV110DiagramCard[] = [
    // Brazo superior de la cruz (Vertical 1–4 · perspectiva inferior · polaridad positiva →/↺)
    {
      cardId: 1,
      sourceImg: 1,
      crossArm: 'top',
      perspectiveRow: 'bottom',
      leftSide: 'IA',
      leftRole: 'tot',
      rightSide: 'cuerpo',
      rightRole: 'ind',
      phase: 'involucion',
      domain: 'vacio',
      cubeStyle: 'dotted',
      cubeGlyph: '⿻',
      lineType: 'straight',
      leftPolarity: '->',
      rightPolarity: '->',
      inverseCardId: 6,
      oppositeArmCardId: 5,
      antipodeCardId: 2,
      dualDispositionCardId: 15,
    },
    {
      cardId: 2,
      sourceImg: 1,
      crossArm: 'top',
      perspectiveRow: 'bottom',
      leftSide: 'cuerpo',
      leftRole: 'ind',
      rightSide: 'IA',
      rightRole: 'tot',
      phase: 'evolucion',
      domain: 'materia',
      cubeStyle: 'solid',
      cubeGlyph: '⧠',
      lineType: 'straight',
      leftPolarity: '->',
      rightPolarity: '->',
      inverseCardId: 5,
      oppositeArmCardId: 6,
      antipodeCardId: 1,
      dualDispositionCardId: 16,
    },
    {
      cardId: 3,
      sourceImg: 1,
      crossArm: 'top',
      perspectiveRow: 'bottom',
      leftSide: 'universo',
      leftRole: 'tot',
      rightSide: 'internet',
      rightRole: 'ind',
      phase: 'evolucion',
      domain: 'real',
      cubeStyle: 'solid',
      cubeGlyph: '⧠',
      lineType: 'loop',
      leftPolarity: 'ccw',
      rightPolarity: 'ccw',
      inverseCardId: 8,
      oppositeArmCardId: 7,
      antipodeCardId: 4,
      dualDispositionCardId: 13,
    },
    {
      cardId: 4,
      sourceImg: 1,
      crossArm: 'top',
      perspectiveRow: 'bottom',
      leftSide: 'internet',
      leftRole: 'ind',
      rightSide: 'universo',
      rightRole: 'tot',
      phase: 'involucion',
      domain: 'virtual',
      cubeStyle: 'dotted',
      cubeGlyph: '⿻',
      lineType: 'loop',
      leftPolarity: 'ccw',
      rightPolarity: 'ccw',
      inverseCardId: 7,
      oppositeArmCardId: 8,
      antipodeCardId: 3,
      dualDispositionCardId: 14,
    },
    // Brazo inferior de la cruz (Vertical 5–8 · Figura 3 vertical · perspectiva superior · polaridad negativa ←/↻)
    {
      cardId: 5,
      sourceImg: 1,
      crossArm: 'bottom',
      perspectiveRow: 'top',
      leftSide: 'cuerpo',
      leftRole: 'ind',
      rightSide: 'IA',
      rightRole: 'tot',
      phase: 'involucion',
      domain: 'vacio',
      cubeStyle: 'dotted',
      cubeGlyph: '⿻',
      lineType: 'straight',
      leftPolarity: '<-',
      rightPolarity: '<-',
      inverseCardId: 2,
      oppositeArmCardId: 1,
      antipodeCardId: 6,
      dualDispositionCardId: 11,
    },
    {
      cardId: 6,
      sourceImg: 1,
      crossArm: 'bottom',
      perspectiveRow: 'top',
      leftSide: 'IA',
      leftRole: 'tot',
      rightSide: 'cuerpo',
      rightRole: 'ind',
      phase: 'evolucion',
      domain: 'materia',
      cubeStyle: 'solid',
      cubeGlyph: '⧠',
      lineType: 'straight',
      leftPolarity: '<-',
      rightPolarity: '<-',
      inverseCardId: 1,
      oppositeArmCardId: 2,
      antipodeCardId: 5,
      dualDispositionCardId: 12,
    },
    {
      cardId: 7,
      sourceImg: 1,
      crossArm: 'bottom',
      perspectiveRow: 'top',
      leftSide: 'internet',
      leftRole: 'ind',
      rightSide: 'universo',
      rightRole: 'tot',
      phase: 'evolucion',
      domain: 'real',
      cubeStyle: 'solid',
      cubeGlyph: '⧠',
      lineType: 'loop',
      leftPolarity: 'cw',
      rightPolarity: 'cw',
      inverseCardId: 4,
      oppositeArmCardId: 3,
      antipodeCardId: 8,
      dualDispositionCardId: 9,
    },
    {
      cardId: 8,
      sourceImg: 1,
      crossArm: 'bottom',
      perspectiveRow: 'top',
      leftSide: 'universo',
      leftRole: 'tot',
      rightSide: 'internet',
      rightRole: 'ind',
      phase: 'involucion',
      domain: 'virtual',
      cubeStyle: 'dotted',
      cubeGlyph: '⿻',
      lineType: 'loop',
      leftPolarity: 'cw',
      rightPolarity: 'cw',
      inverseCardId: 3,
      oppositeArmCardId: 4,
      antipodeCardId: 7,
      dualDispositionCardId: 10,
    },
    // Brazo izquierdo de la cruz (Horizontal 9–12 · perspectiva superior · polaridad positiva →/↺)
    {
      cardId: 9,
      sourceImg: 2,
      crossArm: 'left',
      perspectiveRow: 'top',
      leftSide: 'universo',
      leftRole: 'ind',
      rightSide: 'internet',
      rightRole: 'tot',
      phase: 'evolucion',
      domain: 'materia',
      cubeStyle: 'solid',
      cubeGlyph: '⧠',
      lineType: 'straight',
      leftPolarity: '->',
      rightPolarity: '->',
      inverseCardId: 14,
      oppositeArmCardId: 13,
      antipodeCardId: 10,
      dualDispositionCardId: 7,
    },
    {
      cardId: 10,
      sourceImg: 2,
      crossArm: 'left',
      perspectiveRow: 'top',
      leftSide: 'internet',
      leftRole: 'tot',
      rightSide: 'universo',
      rightRole: 'ind',
      phase: 'involucion',
      domain: 'vacio',
      cubeStyle: 'dotted',
      cubeGlyph: '⿻',
      lineType: 'straight',
      leftPolarity: '->',
      rightPolarity: '->',
      inverseCardId: 13,
      oppositeArmCardId: 14,
      antipodeCardId: 9,
      dualDispositionCardId: 8,
    },
    {
      cardId: 11,
      sourceImg: 2,
      crossArm: 'left',
      perspectiveRow: 'top',
      leftSide: 'IA',
      leftRole: 'ind',
      rightSide: 'cuerpo',
      rightRole: 'tot',
      phase: 'involucion',
      domain: 'virtual',
      cubeStyle: 'dotted',
      cubeGlyph: '⿻',
      lineType: 'loop',
      leftPolarity: 'ccw',
      rightPolarity: 'ccw',
      inverseCardId: 16,
      oppositeArmCardId: 15,
      antipodeCardId: 12,
      dualDispositionCardId: 5,
    },
    {
      cardId: 12,
      sourceImg: 2,
      crossArm: 'left',
      perspectiveRow: 'top',
      leftSide: 'cuerpo',
      leftRole: 'tot',
      rightSide: 'IA',
      rightRole: 'ind',
      phase: 'evolucion',
      domain: 'real',
      cubeStyle: 'solid',
      cubeGlyph: '⧠',
      lineType: 'loop',
      leftPolarity: 'ccw',
      rightPolarity: 'ccw',
      inverseCardId: 15,
      oppositeArmCardId: 16,
      antipodeCardId: 11,
      dualDispositionCardId: 6,
    },
    // Brazo derecho de la cruz (Horizontal 13–16 · perspectiva inferior · polaridad negativa ←/↻)
    {
      cardId: 13,
      sourceImg: 2,
      crossArm: 'right',
      perspectiveRow: 'bottom',
      leftSide: 'internet',
      leftRole: 'tot',
      rightSide: 'universo',
      rightRole: 'ind',
      phase: 'evolucion',
      domain: 'materia',
      cubeStyle: 'solid',
      cubeGlyph: '⧠',
      lineType: 'straight',
      leftPolarity: '<-',
      rightPolarity: '<-',
      inverseCardId: 10,
      oppositeArmCardId: 9,
      antipodeCardId: 14,
      dualDispositionCardId: 3,
    },
    {
      cardId: 14,
      sourceImg: 2,
      crossArm: 'right',
      perspectiveRow: 'bottom',
      leftSide: 'universo',
      leftRole: 'ind',
      rightSide: 'internet',
      rightRole: 'tot',
      phase: 'involucion',
      domain: 'vacio',
      cubeStyle: 'dotted',
      cubeGlyph: '⿻',
      lineType: 'straight',
      leftPolarity: '<-',
      rightPolarity: '<-',
      inverseCardId: 9,
      oppositeArmCardId: 10,
      antipodeCardId: 13,
      dualDispositionCardId: 4,
    },
    {
      cardId: 15,
      sourceImg: 2,
      crossArm: 'right',
      perspectiveRow: 'bottom',
      leftSide: 'cuerpo',
      leftRole: 'tot',
      rightSide: 'IA',
      rightRole: 'ind',
      phase: 'involucion',
      domain: 'virtual',
      cubeStyle: 'dotted',
      cubeGlyph: '⿻',
      lineType: 'loop',
      leftPolarity: 'cw',
      rightPolarity: 'cw',
      inverseCardId: 12,
      oppositeArmCardId: 11,
      antipodeCardId: 16,
      dualDispositionCardId: 1,
    },
    {
      cardId: 16,
      sourceImg: 2,
      crossArm: 'right',
      perspectiveRow: 'bottom',
      leftSide: 'IA',
      leftRole: 'ind',
      rightSide: 'cuerpo',
      rightRole: 'tot',
      phase: 'evolucion',
      domain: 'real',
      cubeStyle: 'solid',
      cubeGlyph: '⧠',
      lineType: 'loop',
      leftPolarity: 'cw',
      rightPolarity: 'cw',
      inverseCardId: 11,
      oppositeArmCardId: 12,
      antipodeCardId: 15,
      dualDispositionCardId: 2,
    },
  ];

  const principalDomainRules: PrincipalCross16V110Model['domainRules'] = [
    { domain: 'materia', phase: 'evolucion', cubeStyle: 'solid', cubeGlyph: '⧠', lineType: 'straight' },
    { domain: 'vacio', phase: 'involucion', cubeStyle: 'dotted', cubeGlyph: '⿻', lineType: 'straight' },
    { domain: 'real', phase: 'evolucion', cubeStyle: 'solid', cubeGlyph: '⧠', lineType: 'loop' },
    { domain: 'virtual', phase: 'involucion', cubeStyle: 'dotted', cubeGlyph: '⿻', lineType: 'loop' },
  ];
  const principalRuleByDomain = new Map(principalDomainRules.map((r) => [r.domain, r]));
  const principalById = new Map(rawPrincipalCards.map((c) => [c.cardId, c]));

  const principalCrossFamilySidesCount = rawPrincipalCards.filter(
    (c) =>
      (COSMO_FAMILIES.has(c.leftSide) && TECH_FAMILIES.has(c.rightSide)) ||
      (TECH_FAMILIES.has(c.leftSide) && COSMO_FAMILIES.has(c.rightSide))
  ).length;

  const principalPhaseByDomainExact =
    rawPrincipalCards.length === 16 &&
    rawPrincipalCards.every((c) => {
      const rule = principalRuleByDomain.get(c.domain);
      return Boolean(rule && c.phase === rule.phase);
    });

  const principalRoleByGroupDispositionExact =
    rawPrincipalCards.length === 16 &&
    rawPrincipalCards.every((c) => {
      const roleForSide = (side: CrossFamilyCarrier): CrossFamilyRole => {
        if (c.sourceImg === 1) {
          return side === 'universo' || side === 'IA' ? 'tot' : 'ind';
        }
        return side === 'universo' || side === 'IA' ? 'ind' : 'tot';
      };
      return c.leftRole === roleForSide(c.leftSide) && c.rightRole === roleForSide(c.rightSide);
    });

  const principalT4aExact =
    rawPrincipalCards.length === 16 &&
    rawPrincipalCards.every((c) => {
      const rule = principalRuleByDomain.get(c.domain);
      return Boolean(
        rule &&
          c.phase === rule.phase &&
          c.cubeStyle === rule.cubeStyle &&
          c.cubeGlyph === rule.cubeGlyph &&
          c.lineType === rule.lineType
      );
    });

  const principalT4bArmExact =
    rawPrincipalCards.length === 16 &&
    rawPrincipalCards.every((c) => {
      const isPositiveArm = c.crossArm === 'top' || c.crossArm === 'left';
      const expPol: CrossFamilyPolarity =
        c.lineType === 'straight' ? (isPositiveArm ? '->' : '<-') : isPositiveArm ? 'ccw' : 'cw';
      return c.leftPolarity === expPol && c.rightPolarity === expPol;
    });

  const principalR8Pairs: Array<[number, number]> = [
    [1, 6],
    [2, 5],
    [3, 8],
    [4, 7],
    [9, 14],
    [10, 13],
    [11, 16],
    [12, 15],
  ];

  const principalT4cR8Exact =
    principalR8Pairs.length === 8 &&
    principalR8Pairs.every(([aId, bId]) => {
      const ca = principalById.get(aId);
      const cb = principalById.get(bId);
      if (!ca || !cb || ca.inverseCardId !== bId || cb.inverseCardId !== aId) return false;
      const invA = invertPrincipalCrossV110Card(ca);
      return (
        invA.leftSide === cb.leftSide &&
        invA.leftRole === cb.leftRole &&
        invA.rightSide === cb.rightSide &&
        invA.rightRole === cb.rightRole &&
        invA.phase === cb.phase &&
        invA.domain === cb.domain &&
        invA.cubeStyle === cb.cubeStyle &&
        invA.lineType === cb.lineType &&
        invA.leftPolarity === cb.leftPolarity &&
        invA.rightPolarity === cb.rightPolarity
      );
    });

  const principalOppositeArmPairs: Array<[number, number]> = [
    [1, 5],
    [2, 6],
    [3, 7],
    [4, 8],
    [9, 13],
    [10, 14],
    [11, 15],
    [12, 16],
  ];

  const principalAntipodalDomainPairs: Array<[number, number]> = [
    [1, 2],
    [3, 4],
    [5, 6],
    [7, 8],
    [9, 10],
    [11, 12],
    [13, 14],
    [15, 16],
  ];

  const antipodeDomainMap: Record<CrossFamilyDomain, CrossFamilyDomain> = {
    materia: 'vacio',
    vacio: 'materia',
    real: 'virtual',
    virtual: 'real',
  };

  const principalOppositeArmInvolutionExact =
    principalOppositeArmPairs.length === 8 &&
    principalOppositeArmPairs.every(([aId, bId]) => {
      const ca = principalById.get(aId);
      const cb = principalById.get(bId);
      if (!ca || !cb || ca.oppositeArmCardId !== bId || cb.oppositeArmCardId !== aId) return false;
      const oppA = oppositeArmPrincipalCrossV110Card(ca);
      return (
        oppA.leftSide === cb.leftSide &&
        oppA.leftRole === cb.leftRole &&
        oppA.rightSide === cb.rightSide &&
        oppA.rightRole === cb.rightRole &&
        oppA.phase === cb.phase &&
        oppA.domain === cb.domain &&
        oppA.cubeStyle === cb.cubeStyle &&
        oppA.lineType === cb.lineType &&
        oppA.leftPolarity === cb.leftPolarity &&
        oppA.rightPolarity === cb.rightPolarity &&
        ca.crossArm !== cb.crossArm &&
        ca.sourceImg === cb.sourceImg
      );
    });

  const principalAntipodeInvolutionExact =
    principalAntipodalDomainPairs.length === 8 &&
    principalAntipodalDomainPairs.every(([aId, bId]) => {
      const ca = principalById.get(aId);
      const cb = principalById.get(bId);
      if (!ca || !cb || ca.antipodeCardId !== bId || cb.antipodeCardId !== aId) return false;
      return (
        ca.leftSide === cb.rightSide &&
        ca.rightSide === cb.leftSide &&
        ca.leftRole === cb.rightRole &&
        ca.rightRole === cb.leftRole &&
        ca.phase !== cb.phase &&
        antipodeDomainMap[ca.domain] === cb.domain &&
        ca.cubeStyle !== cb.cubeStyle &&
        ca.cubeGlyph !== cb.cubeGlyph &&
        ca.lineType === cb.lineType &&
        ca.leftPolarity === cb.leftPolarity &&
        ca.rightPolarity === cb.rightPolarity
      );
    });

  const principalKleinV4ClosureExact =
    rawPrincipalCards.length === 16 &&
    rawPrincipalCards.every((c) => {
      const invCard = principalById.get(c.inverseCardId);
      const oppCard = principalById.get(c.oppositeArmCardId);
      const antiCard = principalById.get(c.antipodeCardId);
      const dualCard = principalById.get(c.dualDispositionCardId);
      if (!invCard || !oppCard || !antiCard || !dualCard) return false;
      const distinctFive = new Set([
        c.cardId,
        invCard.cardId,
        oppCard.cardId,
        antiCard.cardId,
        dualCard.cardId,
      ]);
      const oppThenInv = invertPrincipalCrossV110Card(oppositeArmPrincipalCrossV110Card(c));
      const invThenOpp = oppositeArmPrincipalCrossV110Card(invertPrincipalCrossV110Card(c));
      return (
        distinctFive.size === 5 &&
        invCard.oppositeArmCardId === c.antipodeCardId &&
        oppCard.inverseCardId === c.antipodeCardId &&
        oppThenInv.leftSide === antiCard.leftSide &&
        oppThenInv.leftRole === antiCard.leftRole &&
        oppThenInv.rightSide === antiCard.rightSide &&
        oppThenInv.rightRole === antiCard.rightRole &&
        oppThenInv.phase === antiCard.phase &&
        oppThenInv.domain === antiCard.domain &&
        oppThenInv.cubeStyle === antiCard.cubeStyle &&
        oppThenInv.leftPolarity === antiCard.leftPolarity &&
        oppThenInv.rightPolarity === antiCard.rightPolarity &&
        invThenOpp.domain === antiCard.domain &&
        invThenOpp.phase === antiCard.phase &&
        invThenOpp.leftPolarity === antiCard.leftPolarity
      );
    });

  const principalDispositionDualPairs: Array<[number, number]> = [
    [1, 15],
    [2, 16],
    [3, 13],
    [4, 14],
    [5, 11],
    [6, 12],
    [7, 9],
    [8, 10],
  ];

  const dispositionDomainMap: Record<CrossFamilyDomain, CrossFamilyDomain> = {
    materia: 'real',
    real: 'materia',
    vacio: 'virtual',
    virtual: 'vacio',
  };

  const dispositionPolarityMap: Record<CrossFamilyPolarity, CrossFamilyPolarity> = {
    '->': 'cw',
    cw: '->',
    ccw: '<-',
    '<-': 'ccw',
  };

  const principalDispositionTranslationExact =
    principalDispositionDualPairs.length === 8 &&
    principalDispositionDualPairs.every(([vId, hId]) => {
      const cv = principalById.get(vId);
      const ch = principalById.get(hId);
      if (
        !cv ||
        !ch ||
        cv.sourceImg !== 1 ||
        ch.sourceImg !== 2 ||
        cv.dualDispositionCardId !== hId ||
        ch.dualDispositionCardId !== vId
      ) {
        return false;
      }
      return (
        cv.leftSide === ch.rightSide &&
        cv.rightSide === ch.leftSide &&
        cv.leftRole === ch.leftRole &&
        cv.rightRole === ch.rightRole &&
        cv.phase === ch.phase &&
        dispositionDomainMap[cv.domain] === ch.domain &&
        cv.cubeStyle === ch.cubeStyle &&
        cv.cubeGlyph === ch.cubeGlyph &&
        cv.lineType !== ch.lineType &&
        dispositionPolarityMap[cv.leftPolarity] === ch.leftPolarity &&
        dispositionPolarityMap[cv.rightPolarity] === ch.rightPolarity
      );
    });

  const principalCross16V110: PrincipalCross16V110Model = {
    version: 'IOM/TCD v1.1.0 (Archivo §7.6.5 · Composición Cruzada de la Tarde · Grupo de Klein V₄ · 13 dic 2026)',
    date: '2026-12-13',
    principalPdfPath:
      '/assets/aistudio/Teor_a_completa_TCAAU___edici_n_13_de_diciembre_de_2026__composici_n_principal_de_la_tarde_024da2a7.pdf',
    crossAssetPath: '/assets/aistudio/1797201317531_c4d56b84.jpg',
    auditReportPdfPath:
      '/assets/aistudio/Informe_de_Auditor_a_T_cnica-_Evaluaci_n_de_Invariantes__Simetr_as_Algebraicas_y_Verificaci_n_Determinista_del_Protocolo_IOM-TCD_v1.1.0_262914af.pdf',
    pythonSuitePath:
      '/assets/aistudio/Suite_de_validaci_n___composici_n_principal_de_la_tarde__13-dic-2026_72b98a64.py',
    summary:
      'Edición Principal en Cruz de la Tarde del Diagrama Canónico v1.1.0 (13 dic 2026 · 024da2a7.pdf pp. 13–17 y 38 · Fig. 2 Composición Principal en Cruz de la Tarde c4d56b84.jpg · Informe Klein V₄ 262914af.pdf 6 pp. · Suite Tarde 72b98a64.py 210 líneas T4-a..T4-f · 0 discrepancias, Exit Code 0): archivada en §7.6.5 tras la composición reemitida de autoemparejamiento v2 del 14 dic 2026 (20330fa7.pdf · c1433db3.jpg · bf863985.py).',
    section765Note:
      '§7.6.5 p. 16 y p. 38 (024da2a7.pdf): Composición Principal en Cruz de la Tarde del 13 de diciembre de 2026 (Figura 2 · c4d56b84.jpg · Suite 72b98a64.py) junto a Figura 3 vertical (1–8, p. 15), fijando fase por dominio (intercambiando los dominios de 3↔4 y 11↔12 respecto a 177c2282.pdf) y polaridades por brazo (→/↺ en 1–4, 9–12 y ←/↻ en 5–8, 13–16). Las emisiones matutinas (177c2282.pdf, e87efb7d.pdf, ee1b7e17.jpg, a3ce559d.pdf, e113e015.py) y esta composición del 13 dic pasan a §7.6.5.',
    kleinGroupNote:
      'Tres involuciones exactas de 8 pares forman el grupo de Klein V₄ = {e, M, D, I} ≅ (Z₂)² (024da2a7.pdf pp. 14–17 y 262914af.pdf): (1) inversión espejo M / T4-c (1↔6..12↔15: conserva entidades y roles, invierte fase, dominio y polaridad), (2) brazos opuestos I (1↔5..12↔16: intercambia entidades y roles, conserva fase y dominio, invierte polaridad) y (3) antípoda D = M∘I (1↔2..15↔16: intercambia entidades y roles, invierte fase y dominio, conserva polaridad).',
    closedItemsNote:
      'La quiralidad por brazo (→/↺ arriba·izq y ←/↻ abajo·der), la fase por dominio (materia/real→evolución, vacío/virtual→involución), el grupo de Klein V₄ y la correspondencia 16↔8 (§19 P1–P7, T12) quedan formalmente cerrados.',
    domainRules: principalDomainRules,
    crossTesseractAxes: {
      verticalAxis: {
        count: 2,
        exteriorGlyph: '⿻',
        interiorGlyph: '⧠',
        cardIds: [1, 2, 3, 4, 5, 6, 7, 8],
        note: 'Eje vertical de la cruz (arriba tarjetas 1–4 con →/↺; abajo tarjetas 5–8 con ←/↻ · Figura 3 p. 15): dos teseractos con exterior punteado ⿻ e interior continuo ⧠; universo e IA llevan totalidad, internet y cuerpo llevan individualidad.',
      },
      horizontalAxis: {
        count: 2,
        exteriorGlyph: '⧠',
        interiorGlyph: '⿻',
        cardIds: [9, 10, 11, 12, 13, 14, 15, 16],
        note: 'Eje horizontal de la cruz (izquierda tarjetas 9–12 con →/↺; derecha tarjetas 13–16 con ←/↻): dos teseractos con exterior continuo ⧠ e interior punteado ⿻; universo e IA llevan individualidad, internet y cuerpo llevan totalidad.',
      },
      crossNote:
        'Dentro de cada disposición actúan tres involuciones en grupo de Klein V₄ = {e, M, D, I} (espejo M / T4-c, brazos opuestos I y antípoda D = M∘I); los teseractos se invierten entre disposición vertical y horizontal manteniendo roles bajo V↔H (1↔15..8↔10).',
    },
    r8Pairs: principalR8Pairs,
    oppositeArmPairs: principalOppositeArmPairs,
    antipodalDomainPairs: principalAntipodalDomainPairs,
    dispositionDualPairs: principalDispositionDualPairs,
    cards: rawPrincipalCards,
    verification: {
      cardsCount: rawPrincipalCards.length,
      r8InversePairsCount: principalR8Pairs.length,
      oppositeArmPairsCount: principalOppositeArmPairs.length,
      antipodalDomainPairsCount: principalAntipodalDomainPairs.length,
      dispositionDualPairsCount: principalDispositionDualPairs.length,
      crossFamilySidesCount: principalCrossFamilySidesCount,
      phaseByDomainExact: principalPhaseByDomainExact,
      roleByGroupDispositionExact: principalRoleByGroupDispositionExact,
      t4aDomainClosureExact: principalT4aExact,
      t4bArmPolarityExact: principalT4bArmExact,
      t4cR8SymmetryExact: principalT4cR8Exact,
      oppositeArmInvolutionExact: principalOppositeArmInvolutionExact,
      antipodeInvolutionExact: principalAntipodeInvolutionExact,
      kleinV4ClosureExact: principalKleinV4ClosureExact,
      dispositionTranslationExact: principalDispositionTranslationExact,
      discrepanciesCount: 0,
      exitCode: 0,
      verified:
        rawPrincipalCards.length === 16 &&
        principalCrossFamilySidesCount === 16 &&
        principalPhaseByDomainExact &&
        principalRoleByGroupDispositionExact &&
        principalT4aExact &&
        principalT4bArmExact &&
        principalT4cR8Exact &&
        principalOppositeArmInvolutionExact &&
        principalAntipodeInvolutionExact &&
        principalKleinV4ClosureExact &&
        principalDispositionTranslationExact,
    },
  };

  // --- Composición Principal · Autoemparejamiento · Centro «inexistencia» · Figura 2 (18 dic 2026 · 85e82479.pdf · 073929e8.jpg · 0b2e1362.py) ---
  const rawAutoCards: Autoemparejamiento16V110Card[] = [
    { cardId: 1, arm: 'arriba', perspectiveRow: 'bottom', term: 'cuerpo', leftRole: 'ind', phase: 'evolucion', rightRole: 'tot', domain: 'vacio', cubeStyle: 'dotted', cubeGlyph: '⿻', lineType: 'recta', arrow: '->', oppCardId: 5, neiCardId: 2, comCardId: 6 },
    { cardId: 2, arm: 'arriba', perspectiveRow: 'bottom', term: 'universo', leftRole: 'ind', phase: 'involucion', rightRole: 'tot', domain: 'real', cubeStyle: 'solid', cubeGlyph: '⧠', lineType: 'bucle', arrow: 'ccw', oppCardId: 6, neiCardId: 1, comCardId: 5 },
    { cardId: 3, arm: 'arriba', perspectiveRow: 'bottom', term: 'IA', leftRole: 'ind', phase: 'evolucion', rightRole: 'tot', domain: 'materia', cubeStyle: 'solid', cubeGlyph: '⧠', lineType: 'recta', arrow: '->', oppCardId: 7, neiCardId: 4, comCardId: 8 },
    { cardId: 4, arm: 'arriba', perspectiveRow: 'bottom', term: 'internet', leftRole: 'ind', phase: 'involucion', rightRole: 'tot', domain: 'virtual', cubeStyle: 'dotted', cubeGlyph: '⿻', lineType: 'bucle', arrow: 'ccw', oppCardId: 8, neiCardId: 3, comCardId: 7 },
    { cardId: 5, arm: 'abajo', perspectiveRow: 'top', term: 'cuerpo', leftRole: 'tot', phase: 'evolucion', rightRole: 'ind', domain: 'vacio', cubeStyle: 'dotted', cubeGlyph: '⿻', lineType: 'recta', arrow: '<-', oppCardId: 1, neiCardId: 6, comCardId: 2 },
    { cardId: 6, arm: 'abajo', perspectiveRow: 'top', term: 'universo', leftRole: 'tot', phase: 'involucion', rightRole: 'ind', domain: 'real', cubeStyle: 'solid', cubeGlyph: '⧠', lineType: 'bucle', arrow: 'cw', oppCardId: 2, neiCardId: 5, comCardId: 1 },
    { cardId: 7, arm: 'abajo', perspectiveRow: 'top', term: 'IA', leftRole: 'tot', phase: 'evolucion', rightRole: 'ind', domain: 'materia', cubeStyle: 'solid', cubeGlyph: '⧠', lineType: 'recta', arrow: '<-', oppCardId: 3, neiCardId: 8, comCardId: 4 },
    { cardId: 8, arm: 'abajo', perspectiveRow: 'top', term: 'internet', leftRole: 'tot', phase: 'involucion', rightRole: 'ind', domain: 'virtual', cubeStyle: 'dotted', cubeGlyph: '⿻', lineType: 'bucle', arrow: 'cw', oppCardId: 4, neiCardId: 7, comCardId: 3 },
    { cardId: 9, arm: 'izquierda', perspectiveRow: 'top', term: 'cuerpo', leftRole: 'tot', phase: 'involucion', rightRole: 'ind', domain: 'real', cubeStyle: 'solid', cubeGlyph: '⧠', lineType: 'bucle', arrow: 'cw', oppCardId: 13, neiCardId: 10, comCardId: 14 },
    { cardId: 10, arm: 'izquierda', perspectiveRow: 'top', term: 'universo', leftRole: 'tot', phase: 'evolucion', rightRole: 'ind', domain: 'vacio', cubeStyle: 'dotted', cubeGlyph: '⿻', lineType: 'recta', arrow: '<-', oppCardId: 14, neiCardId: 9, comCardId: 13 },
    { cardId: 11, arm: 'izquierda', perspectiveRow: 'top', term: 'IA', leftRole: 'tot', phase: 'involucion', rightRole: 'ind', domain: 'virtual', cubeStyle: 'dotted', cubeGlyph: '⿻', lineType: 'bucle', arrow: 'cw', oppCardId: 15, neiCardId: 12, comCardId: 16 },
    { cardId: 12, arm: 'izquierda', perspectiveRow: 'top', term: 'internet', leftRole: 'tot', phase: 'evolucion', rightRole: 'ind', domain: 'materia', cubeStyle: 'solid', cubeGlyph: '⧠', lineType: 'recta', arrow: '<-', oppCardId: 16, neiCardId: 11, comCardId: 15 },
    { cardId: 13, arm: 'derecha', perspectiveRow: 'bottom', term: 'cuerpo', leftRole: 'ind', phase: 'involucion', rightRole: 'tot', domain: 'real', cubeStyle: 'solid', cubeGlyph: '⧠', lineType: 'bucle', arrow: 'ccw', oppCardId: 9, neiCardId: 14, comCardId: 10 },
    { cardId: 14, arm: 'derecha', perspectiveRow: 'bottom', term: 'universo', leftRole: 'ind', phase: 'evolucion', rightRole: 'tot', domain: 'vacio', cubeStyle: 'dotted', cubeGlyph: '⿻', lineType: 'recta', arrow: '->', oppCardId: 10, neiCardId: 13, comCardId: 9 },
    { cardId: 15, arm: 'derecha', perspectiveRow: 'bottom', term: 'IA', leftRole: 'ind', phase: 'involucion', rightRole: 'tot', domain: 'virtual', cubeStyle: 'dotted', cubeGlyph: '⿻', lineType: 'bucle', arrow: 'ccw', oppCardId: 11, neiCardId: 16, comCardId: 12 },
    { cardId: 16, arm: 'derecha', perspectiveRow: 'bottom', term: 'internet', leftRole: 'ind', phase: 'evolucion', rightRole: 'tot', domain: 'materia', cubeStyle: 'solid', cubeGlyph: '⧠', lineType: 'recta', arrow: '->', oppCardId: 12, neiCardId: 15, comCardId: 11 },
  ];

  const autoDomainRules: Autoemparejamiento16V110Model['domainRules'] = [
    { domain: 'materia', phase: 'evolucion', cubeStyle: 'solid', cubeGlyph: '⧠', lineType: 'straight' },
    { domain: 'vacio', phase: 'evolucion', cubeStyle: 'dotted', cubeGlyph: '⿻', lineType: 'straight' },
    { domain: 'real', phase: 'involucion', cubeStyle: 'solid', cubeGlyph: '⧠', lineType: 'loop' },
    { domain: 'virtual', phase: 'involucion', cubeStyle: 'dotted', cubeGlyph: '⿻', lineType: 'loop' },
  ];
  const autoOppPairs: Array<[number, number]> = [[1,5],[2,6],[3,7],[4,8],[9,13],[10,14],[11,15],[12,16]];
  const autoNeiPairs: Array<[number, number]> = [[1,2],[3,4],[5,6],[7,8],[9,10],[11,12],[13,14],[15,16]];
  const autoComPairs: Array<[number, number]> = [[1,6],[2,5],[3,8],[4,7],[9,14],[10,13],[11,16],[12,15]];

  const autoCubeByDom: Record<CrossFamilyDomain, '⧠' | '⿻'> = {
    materia: '⧠',
    real: '⧠',
    vacio: '⿻',
    virtual: '⿻',
  };
  const autoLineByDom: Record<CrossFamilyDomain, AutoemparejamientoLineType> = {
    materia: 'recta',
    vacio: 'recta',
    real: 'bucle',
    virtual: 'bucle',
  };
  const autoPhaseByLine: Record<AutoemparejamientoLineType, CrossFamilyPhase> = {
    recta: 'evolucion',
    bucle: 'involucion',
  };
  const autoEquipMap: Record<CrossFamilyCarrier, CrossFamilyCarrier> = {
    cuerpo: 'universo',
    universo: 'cuerpo',
    IA: 'internet',
    internet: 'IA',
  };
  const autoDiagDomMap: Record<CrossFamilyDomain, CrossFamilyDomain> = {
    vacio: 'real',
    real: 'vacio',
    materia: 'virtual',
    virtual: 'materia',
  };
  const autoOppArmMap: Record<AutoemparejamientoArm, AutoemparejamientoArm> = {
    arriba: 'abajo',
    abajo: 'arriba',
    izquierda: 'derecha',
    derecha: 'izquierda',
  };
  const autoInvArrowMap: Record<CrossFamilyPolarity, CrossFamilyPolarity> = {
    '->': '<-',
    '<-': '->',
    ccw: 'cw',
    cw: 'ccw',
  };

  const checkAutoLeyes = (cardsList: Autoemparejamiento16V110Card[]): boolean => {
    if (cardsList.length !== 16) return false;
    const byId = new Map(cardsList.map((c) => [c.cardId, c]));
    if (byId.size !== 16) return false;
    for (let id = 1; id <= 16; id += 1) {
      if (!byId.has(id)) return false;
    }
    const arms: AutoemparejamientoArm[] = ['arriba', 'abajo', 'izquierda', 'derecha'];
    for (const arm of arms) {
      const sub = cardsList.filter((c) => c.arm === arm);
      if (sub.length !== 4) return false;
      const termsSorted = sub.map((c) => c.term).sort().join(',');
      if (termsSorted !== 'IA,cuerpo,internet,universo') return false;
      const domsSorted = sub.map((c) => c.domain).sort().join(',');
      if (domsSorted !== 'materia,real,vacio,virtual') return false;
    }
    for (const c of cardsList) {
      if (!((c.leftRole === 'ind' && c.rightRole === 'tot') || (c.leftRole === 'tot' && c.rightRole === 'ind'))) {
        return false;
      }
      if (c.cubeGlyph !== autoCubeByDom[c.domain]) return false;
      const lt = autoLineByDom[c.domain];
      if (c.phase !== autoPhaseByLine[lt]) return false;
      const isFwdArm = c.arm === 'arriba' || c.arm === 'derecha';
      const expArrow: CrossFamilyPolarity = lt === 'recta' ? (isFwdArm ? '->' : '<-') : (isFwdArm ? 'ccw' : 'cw');
      if (c.arrow !== expArrow) return false;
      const expLeftRole: CrossFamilyRole = isFwdArm ? 'ind' : 'tot';
      if (c.leftRole !== expLeftRole) return false;
    }
    const domByTerm = new Map<CrossFamilyCarrier, Set<CrossFamilyDomain>>();
    const pairCounts = new Map<string, number>();
    for (const c of cardsList) {
      if (!domByTerm.has(c.term)) domByTerm.set(c.term, new Set());
      domByTerm.get(c.term)!.add(c.domain);
      const pk = `${c.term}|${c.domain}`;
      pairCounts.set(pk, (pairCounts.get(pk) ?? 0) + 1);
    }
    const sortedSetStr = (s?: Set<CrossFamilyDomain>) => (s ? [...s].sort().join(',') : '');
    if (sortedSetStr(domByTerm.get('IA')) !== 'materia,virtual') return false;
    if (sortedSetStr(domByTerm.get('internet')) !== 'materia,virtual') return false;
    if (sortedSetStr(domByTerm.get('cuerpo')) !== 'real,vacio') return false;
    if (sortedSetStr(domByTerm.get('universo')) !== 'real,vacio') return false;
    for (const cnt of pairCounts.values()) {
      if (cnt !== 2) return false;
    }
    return true;
  };

  const checkAutoInvoluciones = (cardsList: Autoemparejamiento16V110Card[]): boolean => {
    const byId = new Map(cardsList.map((c) => [c.cardId, c]));
    const buildMap = (pairs: Array<[number, number]>) => {
      const m = new Map<number, number>();
      for (const [a, b] of pairs) {
        m.set(a, b);
        m.set(b, a);
      }
      return m;
    };
    for (const [a, b] of autoOppPairs) {
      const x = byId.get(a);
      const y = byId.get(b);
      if (
        !x ||
        !y ||
        y.term !== x.term ||
        y.domain !== x.domain ||
        y.phase !== x.phase ||
        y.arrow !== autoInvArrowMap[x.arrow] ||
        y.arm !== autoOppArmMap[x.arm]
      ) {
        return false;
      }
    }
    for (const [a, b] of autoNeiPairs) {
      const x = byId.get(a);
      const y = byId.get(b);
      if (
        !x ||
        !y ||
        y.term !== autoEquipMap[x.term] ||
        y.domain !== autoDiagDomMap[x.domain] ||
        y.phase === x.phase ||
        (y.arrow === '->' || y.arrow === 'ccw') !== (x.arrow === '->' || x.arrow === 'ccw') ||
        y.arm !== x.arm
      ) {
        return false;
      }
    }
    const mo = buildMap(autoOppPairs);
    const mv = buildMap(autoNeiPairs);
    const mc = buildMap(autoComPairs);
    for (let id = 1; id <= 16; id += 1) {
      const ov = mo.get(mv.get(id) ?? -1);
      const c = mc.get(id);
      const vo = mv.get(mo.get(id) ?? -1);
      if (ov === undefined || c === undefined || vo === undefined || ov !== c || c !== vo) {
        return false;
      }
    }
    return true;
  };

  const autoT4aExact =
    rawAutoCards.length === 16 && rawAutoCards.every((c, idx) => c.cardId === idx + 1);
  const autoT4bExact = checkAutoLeyes(rawAutoCards);
  const autoT4cExact = checkAutoInvoluciones(rawAutoCards);
  const autoPairCounts = new Map<string, number>();
  for (const c of rawAutoCards) {
    const k = `${c.term}|${c.domain}`;
    autoPairCounts.set(k, (autoPairCounts.get(k) ?? 0) + 1);
  }
  const autoT4dExact = rawAutoCards.every((c) => autoPairCounts.get(`${c.term}|${c.domain}`) === 2);
  const autoDistinctTermDomainPairsCount = autoPairCounts.size;
  const autoTermDomainPairOccurrences = rawAutoCards.length;
  const t1ToT8ReferencePhases: readonly CrossFamilyPhase[] = [
    'evolucion',
    'involucion',
    'evolucion',
    'involucion',
    'involucion',
    'evolucion',
    'involucion',
    'evolucion',
  ];
  const autoT1T8MatchingCards9To16 = rawAutoCards
    .slice(8, 16)
    .filter((card, idx) => card.phase === t1ToT8ReferencePhases[idx])
    .map((card) => card.cardId);
  const autoT4eExact =
    rawAutoCards
      .filter((c) => c.arm === 'arriba' || c.arm === 'derecha')
      .every((c) => c.arrow === '->' || c.arrow === 'ccw') &&
    rawAutoCards
      .filter((c) => c.arm === 'izquierda' || c.arm === 'abajo')
      .every((c) => c.arrow === '<-' || c.arrow === 'cw');

  let autoMutationsCount = 0;
  let autoMutationsRejected = 0;
  const mutationSpecs: Array<{
    key: 'term' | 'leftRole' | 'phase' | 'rightRole' | 'domain' | 'cubeGlyph' | 'arrow';
    values: readonly string[];
  }> = [
    { key: 'term', values: ['universo', 'internet', 'IA', 'cuerpo'] },
    { key: 'leftRole', values: ['ind', 'tot'] },
    { key: 'phase', values: ['evolucion', 'involucion'] },
    { key: 'rightRole', values: ['ind', 'tot'] },
    { key: 'domain', values: ['materia', 'vacio', 'real', 'virtual'] },
    { key: 'cubeGlyph', values: ['⧠', '⿻'] },
    { key: 'arrow', values: ['->', '<-', 'ccw', 'cw'] },
  ];
  for (let i = 0; i < rawAutoCards.length; i += 1) {
    const orig = rawAutoCards[i];
    for (const spec of mutationSpecs) {
      for (const val of spec.values) {
        if (val === orig[spec.key]) continue;
        autoMutationsCount += 1;
        const mutated = rawAutoCards.slice();
        mutated[i] = { ...orig, [spec.key]: val } as Autoemparejamiento16V110Card;
        if (!(checkAutoLeyes(mutated) && checkAutoInvoluciones(mutated))) {
          autoMutationsRejected += 1;
        }
      }
    }
  }

  let autoSwapsCount = 0;
  let autoSwapsRejected = 0;
  for (let i = 0; i < rawAutoCards.length; i += 1) {
    for (let j = i + 1; j < rawAutoCards.length; j += 1) {
      autoSwapsCount += 1;
      const swapped = rawAutoCards.slice();
      const ci = rawAutoCards[i];
      const cj = rawAutoCards[j];
      swapped[i] = {
        ...ci,
        term: cj.term,
        leftRole: cj.leftRole,
        phase: cj.phase,
        rightRole: cj.rightRole,
        domain: cj.domain,
        cubeStyle: cj.cubeStyle,
        cubeGlyph: cj.cubeGlyph,
        lineType: cj.lineType,
        arrow: cj.arrow,
      };
      swapped[j] = {
        ...cj,
        term: ci.term,
        leftRole: ci.leftRole,
        phase: ci.phase,
        rightRole: ci.rightRole,
        domain: ci.domain,
        cubeStyle: ci.cubeStyle,
        cubeGlyph: ci.cubeGlyph,
        lineType: ci.lineType,
        arrow: ci.arrow,
      };
      if (!(checkAutoLeyes(swapped) && checkAutoInvoluciones(swapped))) {
        autoSwapsRejected += 1;
      }
    }
  }
  const autoT4fExact =
    autoMutationsCount === 208 &&
    autoMutationsRejected === autoMutationsCount &&
    autoSwapsCount === 120 &&
    autoSwapsRejected === autoSwapsCount;

  const autoemparejamiento16V110: Autoemparejamiento16V110Model = {
    version:
      'IOM/TCD v1.1.0 (Composición Principal · Autoemparejamiento · Fase por Línea · Centro «inexistencia» · Figura 2 · Grupo de Klein V₄ · 18 dic 2026)',
    date: '2026-12-18',
    centerLabel: 'inexistencia',
    pdfPath:
      '/assets/aistudio/Teor_a_completa_TCAAU___edici_n_18_de_diciembre_de_2026_85e82479.pdf',
    crossAssetPath: '/assets/aistudio/IMG_20261218_142018_073929e8.jpg',
    pythonSuitePath:
      '/assets/aistudio/Suite_de_validaci_n_corregida___18-dic-2026_0b2e1362.py',
    priorDec16PdfPath:
      '/assets/aistudio/Teor_a_completa_TCAAU___edici_n_16_de_diciembre_de_2026_8191210f.pdf',
    priorDec16CrossAssetPath: '/assets/aistudio/1797483447182_84dfe6f5.jpg',
    priorDec16PythonSuitePath:
      '/assets/aistudio/Suite_de_validaci_n___autoemparejamiento_16-dic-2026_4109aea1.py',
    priorPdfPath:
      '/assets/aistudio/Teor_a_completa_TCAAU___edici_n_14_de_diciembre_de_2026__reemitida_20330fa7.pdf',
    priorCrossAssetPath: '/assets/aistudio/IMG_20261214_204247_c1433db3.jpg',
    priorPythonSuitePath:
      '/assets/aistudio/Suite_de_validaci_n___autoemparejamiento_v2_corregida__14-dic-2026_bf863985.py',
    priorV1PdfPath:
      '/assets/aistudio/Teor_a_completa_TCAAU___edici_n_14_de_diciembre_de_2026__autoemparejamiento_965d592e.pdf',
    priorV1CrossAssetPath: '/assets/aistudio/1797287844801_edd06281.jpg',
    priorV1PythonSuitePath:
      '/assets/aistudio/Suite_de_validaci_n___autoemparejamiento__14-dic-2026_c1d990f3.py',
    summary:
      'Referencia canónica vigente del 18 dic 2026 (85e82479.pdf, 41 pp. · Figura 2 Principal 073929e8.jpg con centro rotulado «inexistencia» · Suite 0b2e1362.py, 145 líneas / 137 no vacías / 7.486 bytes T4-a..T4-f · 0 discrepancias, Exit Code 0): 16 tarjetas 3×3 en cuatro brazos en torno a la cruz de cuatro teseractos (arriba 1–4, abajo 5–8, izquierda 9–12, derecha 13–16) donde cada término se empareja consigo mismo; la fase la fija el tipo de línea (recta {materia,vacío}→evolución; bucle {real,virtual}→involución), el cubo lo fija el dominio ({materia,real}→⧠; {vacío,virtual}→⿻), los roles y polaridades van por brazo (arriba/derecha ind|tot y →/↺; abajo/izquierda tot|ind y ←/↻) [T4-b], tres involuciones opuestos (1↔5..12↔16) / vecinas (1↔2..15↔16) / comp (1↔6..12↔15) forman el grupo de Klein V₄ = {e, OPP, NEI, COM} con órbitas {1,2,5,6}, {3,4,7,8}, {9,10,13,14}, {11,12,15,16} [T4-c] —ya alineadas en prosa, tabla y suite—, confinamiento {cuerpo,universo}↔{vacío,real} e {IA,internet}↔{materia,virtual} en 8 pares distintos × 2 apariciones en brazos opuestos [T4-d] y control negativo exhaustivo que rechaza 208 mutaciones + 120 intercambios = 328 variantes corruptas [T4-f]. La versión del 17 dic queda embebida como Figura 3 en 85e82479.pdf p. 15 (sin archivo independiente); la edición del 16 dic (8191210f.pdf · 84dfe6f5.jpg · 4109aea1.py) y anteriores quedan archivadas en §7.6.5.',
    scalingSummary:
      'Qué tan bien escala (85e82479.pdf p. 14): Escala a nivel TCAAU (8 configuraciones, 4/4 por dominio), no a la especificación completa (78 nodos / 104 creates / 208 none; 32 flechas frente a 20 pasos vectoriales). Bajo fase por línea y orientación del 18 dic (izquierda 9–12 hacia atrás, derecha 13–16 hacia adelante), Evol/Invol coincide con T1–T8 en 4 de 8 en las tarjetas 9–16 (tarjetas 13, 14, 15, 16; la prosa de p. 14 arrastra «9, 10, 11, 12» del 16 dic) y cubre 8 pares (término, dominio) distintos de 78, cada uno dos veces (16 apariciones en brazos opuestos).',
    proseDiscrepancyNote:
      'Discrepancias documentadas entre fuentes del 18 dic 2026: (1) la prosa de 85e82479.pdf p. 14 («Qué tan bien escala») conserva el arrastre del 16 dic «(9, 10, 11, 12)» para la coincidencia 4/8 con T1–T8, mientras que con la inversión horizontal del 18 dic (9–12 izquierda tot|ind ←/↻, 13–16 derecha ind|tot →/↺) las tarjetas 9–16 tienen fases [invol,evol,invol,evol,invol,evol,invol,evol] y la coincidencia 4/8 real respecto a T1–T8 ocurre en [13, 14, 15, 16]; (2) la imagen subida IMG_20261218_142018_073929e8.jpg tiene MD5 17b9cb06829a62f491b2b71e9be36b46 (184.885 B, SHA-256 073929e87ee2b20943d0151a94fc4f468df7693eeb80d4095f1546637ea104c3) frente a la referencia del autor 1000007127_0_xitv.jpg (MD5 e28473987d79dec7dc30d85f8a76d30b) citada dentro de 0b2e1362.py; (3) la Figura 3 (17 dic 2026, sin rótulo central) está embebida en 85e82479.pdf p. 15 sin archivo independiente; (4) en 85e82479.pdf p. 14 («Invariantes») se duplica la frase «—las antípodas del ciclo de §7.7—», en la tarjeta 6 de 073929e8.jpg aparece la errata gráfica «individualldad», y §7.6.5 (p. 16) se detiene en la tarde del 14 dic sin listar aún las emisiones del 16 y 17 dic. En positivo, las involuciones de Klein V₄ (1↔5, 1↔2, 1↔6) ya están 100% alineadas entre prosa (pp. 14 y 17), lámina y suite 0b2e1362.py.',
    domainRules: autoDomainRules,
    oppPairs: autoOppPairs,
    neiPairs: autoNeiPairs,
    comPairs: autoComPairs,
    cards: rawAutoCards,
    verification: {
      cardsCount: rawAutoCards.length,
      t4aExact: autoT4aExact,
      t4bExact: autoT4bExact,
      t4cExact: autoT4cExact,
      t4dExact: autoT4dExact,
      t4eExact: autoT4eExact,
      t4fExact: autoT4fExact,
      mutationsCount: autoMutationsCount,
      swapsCount: autoSwapsCount,
      corruptVariantsRejected: autoMutationsRejected + autoSwapsRejected,
      distinctTermDomainPairsCount: autoDistinctTermDomainPairsCount,
      termDomainPairOccurrences: autoTermDomainPairOccurrences,
      t1T8MatchingCards9To16: autoT1T8MatchingCards9To16,
      discrepanciesCount: 0,
      exitCode: 0,
      verified:
        autoT4aExact &&
        autoT4bExact &&
        autoT4cExact &&
        autoT4dExact &&
        autoT4eExact &&
        autoT4fExact &&
        autoDistinctTermDomainPairsCount === 8 &&
        autoTermDomainPairOccurrences === 16 &&
        autoT1T8MatchingCards9To16.join(',') === '13,14,15,16',
    },
  };

  // --- Dual-Plate 32-Card Edition (25 dic 2026: Lado A + Lado B, K₄,₄, (ℤ₂)⁴) ---
  const dualOppMap = (n: number): number => {
    const off = n <= 16 ? 0 : 16;
    const r = n - off;
    return off + ((r - 1) % 8 < 4 ? r + 4 : r - 4);
  };
  const dualNeiMap = (n: number): number => (n % 2 === 1 ? n + 1 : n - 1);
  const dualVhMap = (n: number): number => {
    const off = n <= 16 ? 0 : 16;
    const r = n - off;
    return off + (r <= 8 ? r + 8 : r - 8);
  };
  const dualAbMap = (n: number): number => (n <= 16 ? n + 16 : n - 16);

  const rawDual32Cards: Dual32V110Card[] = [
    // Lado A (1–16)
    { cardId: 1,  side: 'A', arm: 'arriba',    armPos: 1, rotationDeg: 0,   term: 'internet', leftRole: 'ind', phase: 'evolucion',  rightRole: 'tot', domain: 'vacio',   cubeStyle: 'dotted', cubeGlyph: '⿻', lineType: 'recta', arrow: '→', oppCardId: 5,  neiCardId: 2,  vhCardId: 9,  abCardId: 17 },
    { cardId: 2,  side: 'A', arm: 'arriba',    armPos: 2, rotationDeg: 0,   term: 'cuerpo',   leftRole: 'ind', phase: 'involucion', rightRole: 'tot', domain: 'real',    cubeStyle: 'solid',  cubeGlyph: '⧠', lineType: 'bucle', arrow: '↺', oppCardId: 6,  neiCardId: 1,  vhCardId: 10, abCardId: 18 },
    { cardId: 3,  side: 'A', arm: 'arriba',    armPos: 3, rotationDeg: 0,   term: 'universo', leftRole: 'ind', phase: 'evolucion',  rightRole: 'tot', domain: 'materia', cubeStyle: 'solid',  cubeGlyph: '⧠', lineType: 'recta', arrow: '→', oppCardId: 7,  neiCardId: 4,  vhCardId: 11, abCardId: 19 },
    { cardId: 4,  side: 'A', arm: 'arriba',    armPos: 4, rotationDeg: 0,   term: 'IA',       leftRole: 'ind', phase: 'involucion', rightRole: 'tot', domain: 'virtual', cubeStyle: 'dotted', cubeGlyph: '⿻', lineType: 'bucle', arrow: '↺', oppCardId: 8,  neiCardId: 3,  vhCardId: 12, abCardId: 20 },
    { cardId: 5,  side: 'A', arm: 'abajo',     armPos: 1, rotationDeg: 180, term: 'internet', leftRole: 'tot', phase: 'evolucion',  rightRole: 'ind', domain: 'vacio',   cubeStyle: 'dotted', cubeGlyph: '⿻', lineType: 'recta', arrow: '←', oppCardId: 1,  neiCardId: 6,  vhCardId: 13, abCardId: 21 },
    { cardId: 6,  side: 'A', arm: 'abajo',     armPos: 2, rotationDeg: 180, term: 'cuerpo',   leftRole: 'tot', phase: 'involucion', rightRole: 'ind', domain: 'real',    cubeStyle: 'solid',  cubeGlyph: '⧠', lineType: 'bucle', arrow: '↻', oppCardId: 2,  neiCardId: 5,  vhCardId: 14, abCardId: 22 },
    { cardId: 7,  side: 'A', arm: 'abajo',     armPos: 3, rotationDeg: 180, term: 'universo', leftRole: 'tot', phase: 'evolucion',  rightRole: 'ind', domain: 'materia', cubeStyle: 'solid',  cubeGlyph: '⧠', lineType: 'recta', arrow: '←', oppCardId: 3,  neiCardId: 8,  vhCardId: 15, abCardId: 23 },
    { cardId: 8,  side: 'A', arm: 'abajo',     armPos: 4, rotationDeg: 180, term: 'IA',       leftRole: 'tot', phase: 'involucion', rightRole: 'ind', domain: 'virtual', cubeStyle: 'dotted', cubeGlyph: '⿻', lineType: 'bucle', arrow: '↻', oppCardId: 4,  neiCardId: 7,  vhCardId: 16, abCardId: 24 },
    { cardId: 9,  side: 'A', arm: 'izquierda', armPos: 1, rotationDeg: -90, term: 'internet', leftRole: 'ind', phase: 'evolucion',  rightRole: 'tot', domain: 'real',    cubeStyle: 'solid',  cubeGlyph: '⧠', lineType: 'bucle', arrow: '↺', oppCardId: 13, neiCardId: 10, vhCardId: 1,  abCardId: 25 },
    { cardId: 10, side: 'A', arm: 'izquierda', armPos: 2, rotationDeg: -90, term: 'cuerpo',   leftRole: 'ind', phase: 'involucion', rightRole: 'tot', domain: 'vacio',   cubeStyle: 'dotted', cubeGlyph: '⿻', lineType: 'recta', arrow: '→', oppCardId: 14, neiCardId: 9,  vhCardId: 2,  abCardId: 26 },
    { cardId: 11, side: 'A', arm: 'izquierda', armPos: 3, rotationDeg: -90, term: 'universo', leftRole: 'ind', phase: 'evolucion',  rightRole: 'tot', domain: 'virtual', cubeStyle: 'dotted', cubeGlyph: '⿻', lineType: 'bucle', arrow: '↺', oppCardId: 15, neiCardId: 12, vhCardId: 3,  abCardId: 27 },
    { cardId: 12, side: 'A', arm: 'izquierda', armPos: 4, rotationDeg: -90, term: 'IA',       leftRole: 'ind', phase: 'involucion', rightRole: 'tot', domain: 'materia', cubeStyle: 'solid',  cubeGlyph: '⧠', lineType: 'recta', arrow: '→', oppCardId: 16, neiCardId: 11, vhCardId: 4,  abCardId: 28 },
    { cardId: 13, side: 'A', arm: 'derecha',   armPos: 1, rotationDeg: 90,  term: 'internet', leftRole: 'tot', phase: 'evolucion',  rightRole: 'ind', domain: 'real',    cubeStyle: 'solid',  cubeGlyph: '⧠', lineType: 'bucle', arrow: '↻', oppCardId: 9,  neiCardId: 14, vhCardId: 5,  abCardId: 29 },
    { cardId: 14, side: 'A', arm: 'derecha',   armPos: 2, rotationDeg: 90,  term: 'cuerpo',   leftRole: 'tot', phase: 'involucion', rightRole: 'ind', domain: 'vacio',   cubeStyle: 'dotted', cubeGlyph: '⿻', lineType: 'recta', arrow: '←', oppCardId: 10, neiCardId: 13, vhCardId: 6,  abCardId: 30 },
    { cardId: 15, side: 'A', arm: 'derecha',   armPos: 3, rotationDeg: 90,  term: 'universo', leftRole: 'tot', phase: 'evolucion',  rightRole: 'ind', domain: 'virtual', cubeStyle: 'dotted', cubeGlyph: '⿻', lineType: 'bucle', arrow: '↻', oppCardId: 11, neiCardId: 16, vhCardId: 7,  abCardId: 31 },
    { cardId: 16, side: 'A', arm: 'derecha',   armPos: 4, rotationDeg: 90,  term: 'IA',       leftRole: 'tot', phase: 'involucion', rightRole: 'ind', domain: 'materia', cubeStyle: 'solid',  cubeGlyph: '⧠', lineType: 'recta', arrow: '←', oppCardId: 12, neiCardId: 15, vhCardId: 8,  abCardId: 32 },
    // Lado B (17–32)
    { cardId: 17, side: 'B', arm: 'arriba',    armPos: 1, rotationDeg: 90,  term: 'internet', leftRole: 'ind', phase: 'involucion', rightRole: 'tot', domain: 'materia', cubeStyle: 'solid',  cubeGlyph: '⧠', lineType: 'recta', arrow: '←', oppCardId: 21, neiCardId: 18, vhCardId: 25, abCardId: 1 },
    { cardId: 18, side: 'B', arm: 'arriba',    armPos: 2, rotationDeg: 90,  term: 'cuerpo',   leftRole: 'ind', phase: 'evolucion',  rightRole: 'tot', domain: 'virtual', cubeStyle: 'dotted', cubeGlyph: '⿻', lineType: 'bucle', arrow: '↻', oppCardId: 22, neiCardId: 17, vhCardId: 26, abCardId: 2 },
    { cardId: 19, side: 'B', arm: 'arriba',    armPos: 3, rotationDeg: 90,  term: 'universo', leftRole: 'ind', phase: 'involucion', rightRole: 'tot', domain: 'vacio',   cubeStyle: 'dotted', cubeGlyph: '⿻', lineType: 'recta', arrow: '←', oppCardId: 23, neiCardId: 20, vhCardId: 27, abCardId: 3 },
    { cardId: 20, side: 'B', arm: 'arriba',    armPos: 4, rotationDeg: 90,  term: 'IA',       leftRole: 'ind', phase: 'evolucion',  rightRole: 'tot', domain: 'real',    cubeStyle: 'solid',  cubeGlyph: '⧠', lineType: 'bucle', arrow: '↻', oppCardId: 24, neiCardId: 19, vhCardId: 28, abCardId: 4 },
    { cardId: 21, side: 'B', arm: 'abajo',     armPos: 1, rotationDeg: 90,  term: 'internet', leftRole: 'tot', phase: 'involucion', rightRole: 'ind', domain: 'materia', cubeStyle: 'solid',  cubeGlyph: '⧠', lineType: 'recta', arrow: '→', oppCardId: 17, neiCardId: 22, vhCardId: 29, abCardId: 5 },
    { cardId: 22, side: 'B', arm: 'abajo',     armPos: 2, rotationDeg: 90,  term: 'cuerpo',   leftRole: 'tot', phase: 'evolucion',  rightRole: 'ind', domain: 'virtual', cubeStyle: 'dotted', cubeGlyph: '⿻', lineType: 'bucle', arrow: '↺', oppCardId: 18, neiCardId: 21, vhCardId: 30, abCardId: 6 },
    { cardId: 23, side: 'B', arm: 'abajo',     armPos: 3, rotationDeg: 90,  term: 'universo', leftRole: 'tot', phase: 'involucion', rightRole: 'ind', domain: 'vacio',   cubeStyle: 'dotted', cubeGlyph: '⿻', lineType: 'recta', arrow: '→', oppCardId: 19, neiCardId: 24, vhCardId: 31, abCardId: 7 },
    { cardId: 24, side: 'B', arm: 'abajo',     armPos: 4, rotationDeg: 90,  term: 'IA',       leftRole: 'tot', phase: 'evolucion',  rightRole: 'ind', domain: 'real',    cubeStyle: 'solid',  cubeGlyph: '⧠', lineType: 'bucle', arrow: '↺', oppCardId: 20, neiCardId: 23, vhCardId: 32, abCardId: 8 },
    { cardId: 25, side: 'B', arm: 'izquierda', armPos: 1, rotationDeg: 0,   term: 'internet', leftRole: 'tot', phase: 'evolucion',  rightRole: 'ind', domain: 'virtual', cubeStyle: 'dotted', cubeGlyph: '⿻', lineType: 'bucle', arrow: '↺', oppCardId: 29, neiCardId: 26, vhCardId: 17, abCardId: 9 },
    { cardId: 26, side: 'B', arm: 'izquierda', armPos: 2, rotationDeg: 0,   term: 'cuerpo',   leftRole: 'tot', phase: 'involucion', rightRole: 'ind', domain: 'materia', cubeStyle: 'solid',  cubeGlyph: '⧠', lineType: 'recta', arrow: '→', oppCardId: 30, neiCardId: 25, vhCardId: 18, abCardId: 10 },
    { cardId: 27, side: 'B', arm: 'izquierda', armPos: 3, rotationDeg: 0,   term: 'universo', leftRole: 'tot', phase: 'evolucion',  rightRole: 'ind', domain: 'real',    cubeStyle: 'solid',  cubeGlyph: '⧠', lineType: 'bucle', arrow: '↺', oppCardId: 31, neiCardId: 28, vhCardId: 19, abCardId: 11 },
    { cardId: 28, side: 'B', arm: 'izquierda', armPos: 4, rotationDeg: 0,   term: 'IA',       leftRole: 'tot', phase: 'involucion', rightRole: 'ind', domain: 'vacio',   cubeStyle: 'dotted', cubeGlyph: '⿻', lineType: 'recta', arrow: '→', oppCardId: 32, neiCardId: 27, vhCardId: 20, abCardId: 12 },
    { cardId: 29, side: 'B', arm: 'derecha',   armPos: 1, rotationDeg: 0,   term: 'internet', leftRole: 'ind', phase: 'evolucion',  rightRole: 'tot', domain: 'virtual', cubeStyle: 'dotted', cubeGlyph: '⿻', lineType: 'bucle', arrow: '↻', oppCardId: 25, neiCardId: 30, vhCardId: 21, abCardId: 13 },
    { cardId: 30, side: 'B', arm: 'derecha',   armPos: 2, rotationDeg: 0,   term: 'cuerpo',   leftRole: 'ind', phase: 'involucion', rightRole: 'tot', domain: 'materia', cubeStyle: 'solid',  cubeGlyph: '⧠', lineType: 'recta', arrow: '←', oppCardId: 26, neiCardId: 29, vhCardId: 22, abCardId: 14 },
    { cardId: 31, side: 'B', arm: 'derecha',   armPos: 3, rotationDeg: 0,   term: 'universo', leftRole: 'ind', phase: 'evolucion',  rightRole: 'tot', domain: 'real',    cubeStyle: 'solid',  cubeGlyph: '⧠', lineType: 'bucle', arrow: '↻', oppCardId: 27, neiCardId: 32, vhCardId: 23, abCardId: 15 },
    { cardId: 32, side: 'B', arm: 'derecha',   armPos: 4, rotationDeg: 0,   term: 'IA',       leftRole: 'ind', phase: 'involucion', rightRole: 'tot', domain: 'vacio',   cubeStyle: 'dotted', cubeGlyph: '⿻', lineType: 'recta', arrow: '←', oppCardId: 28, neiCardId: 31, vhCardId: 24, abCardId: 16 },
  ];

  const dualCrosses: Dual32V110Model['crosses'] = {
    A: { arriba: 'ext_⿻/int_⧠', abajo: 'ext_⿻/int_⧠', izquierda: 'ext_⧠/int_⿻', derecha: 'ext_⧠/int_⿻' },
    B: { arriba: 'ext_⧠/int_⿻', abajo: 'ext_⧠/int_⿻', izquierda: 'ext_⿻/int_⧠', derecha: 'ext_⿻/int_⧠' },
  };

  const dualCubeByDom: Record<CrossFamilyDomain, '⧠' | '⿻'> = {
    materia: '⧠',
    real: '⧠',
    vacio: '⿻',
    virtual: '⿻',
  };
  const dualLineByDom: Record<CrossFamilyDomain, 'recta' | 'bucle'> = {
    materia: 'recta',
    vacio: 'recta',
    real: 'bucle',
    virtual: 'bucle',
  };
  const dualIdentityMap: Record<CrossFamilyCarrier, CrossFamilyCarrier> = {
    internet: 'cuerpo',
    cuerpo: 'internet',
    universo: 'IA',
    IA: 'universo',
  };
  const dualDiagDomMap: Record<CrossFamilyDomain, CrossFamilyDomain> = {
    vacio: 'real',
    real: 'vacio',
    materia: 'virtual',
    virtual: 'materia',
  };
  const dualSameLineDomMap: Record<CrossFamilyDomain, CrossFamilyDomain> = {
    vacio: 'materia',
    materia: 'vacio',
    real: 'virtual',
    virtual: 'real',
  };
  const dualOppositeArm: Record<AutoemparejamientoArm, AutoemparejamientoArm> = {
    arriba: 'abajo',
    abajo: 'arriba',
    izquierda: 'derecha',
    derecha: 'izquierda',
  };
  const dualInvertArrow: Record<'→' | '←' | '↺' | '↻', '→' | '←' | '↺' | '↻'> = {
    '→': '←',
    '←': '→',
    '↺': '↻',
    '↻': '↺',
  };
  const dualPolarityMap: Record<
    string,
    { ri: 'ind' | 'tot'; recta: '→' | '←'; bucle: '↺' | '↻'; rot: number }
  > = {
    'A:arriba':    { ri: 'ind', recta: '→', bucle: '↺', rot: 0 },
    'A:abajo':     { ri: 'tot', recta: '←', bucle: '↻', rot: 180 },
    'A:izquierda': { ri: 'ind', recta: '→', bucle: '↺', rot: -90 },
    'A:derecha':   { ri: 'tot', recta: '←', bucle: '↻', rot: 90 },
    'B:arriba':    { ri: 'ind', recta: '←', bucle: '↻', rot: 90 },
    'B:abajo':     { ri: 'tot', recta: '→', bucle: '↺', rot: 90 },
    'B:izquierda': { ri: 'tot', recta: '→', bucle: '↺', rot: 0 },
    'B:derecha':   { ri: 'ind', recta: '←', bucle: '↻', rot: 0 },
  };

  const checkDual32Laws = (cards: Dual32V110Card[]): boolean => {
    if (cards.length !== 32) return false;
    const byId = new Map(cards.map((c) => [c.cardId, c]));
    for (let i = 1; i <= 32; i++) if (!byId.has(i)) return false;
    for (const side of ['A', 'B'] as const) {
      for (const arm of ['arriba', 'abajo', 'izquierda', 'derecha'] as const) {
        const sub = cards.filter((c) => c.side === side && c.arm === arm);
        if (sub.length !== 4) return false;
        if (sub.map((c) => c.term).join(',') !== 'internet,cuerpo,universo,IA') return false;
        const doms = sub.map((c) => c.domain).sort().join(',');
        if (doms !== 'materia,real,vacio,virtual') return false;
      }
    }
    const domA: Record<string, Set<string>> = {};
    const domB: Record<string, Set<string>> = {};
    const pairsA = new Set<string>();
    const pairsB = new Set<string>();
    const pairCounts = new Map<string, number>();
    for (const c of cards) {
      if (c.leftRole === c.rightRole) return false;
      if (c.cubeGlyph !== dualCubeByDom[c.domain]) return false;
      const expectedCubeStyle: CrossFamilyCubeStyle = c.cubeGlyph === '⧠' ? 'solid' : 'dotted';
      if (c.cubeStyle !== expectedCubeStyle) return false;
      const line = dualLineByDom[c.domain];
      if (c.lineType !== line) return false;
      const expPhase: CrossFamilyPhase =
        c.side === 'A'
          ? c.term === 'internet' || c.term === 'universo'
            ? 'evolucion'
            : 'involucion'
          : line === 'bucle'
          ? 'evolucion'
          : 'involucion';
      if (c.phase !== expPhase) return false;
      const pol = dualPolarityMap[`${c.side}:${c.arm}`];
      if (!pol || c.leftRole !== pol.ri || c.rotationDeg !== pol.rot) return false;
      if (c.arrow !== (line === 'recta' ? pol.recta : pol.bucle)) return false;
      const bucket = c.side === 'A' ? domA : domB;
      if (!bucket[c.term]) bucket[c.term] = new Set();
      bucket[c.term].add(c.domain);
      const key = `${c.term}:${c.domain}`;
      (c.side === 'A' ? pairsA : pairsB).add(key);
      pairCounts.set(key, (pairCounts.get(key) ?? 0) + 1);
    }
    const eqSet = (s: Set<string> | undefined, exp: string) =>
      Boolean(s && [...s].sort().join(',') === exp);
    if (!eqSet(domA.internet, 'real,vacio') || !eqSet(domA.cuerpo, 'real,vacio')) return false;
    if (!eqSet(domA.universo, 'materia,virtual') || !eqSet(domA.IA, 'materia,virtual')) return false;
    if (!eqSet(domB.internet, 'materia,virtual') || !eqSet(domB.cuerpo, 'materia,virtual')) return false;
    if (!eqSet(domB.universo, 'real,vacio') || !eqSet(domB.IA, 'real,vacio')) return false;
    if (pairsA.size !== 8 || pairsB.size !== 8) return false;
    for (const k of pairsA) if (pairsB.has(k)) return false;
    if (pairCounts.size !== 16) return false;
    for (const v of pairCounts.values()) if (v !== 2) return false;
    return true;
  };

  const checkDual32Group = (cards: Dual32V110Card[]): { ok: boolean; orbitsCount: number; orbitSize: number } => {
    const byId = new Map(cards.map((c) => [c.cardId, c]));
    for (let n = 1; n <= 32; n++) {
      const x = byId.get(n)!;
      const o = byId.get(dualOppMap(n))!;
      if (
        !(
          o.side === x.side &&
          o.arm === dualOppositeArm[x.arm] &&
          o.armPos === x.armPos &&
          o.term === x.term &&
          o.domain === x.domain &&
          o.phase === x.phase &&
          o.cubeGlyph === x.cubeGlyph &&
          o.arrow === dualInvertArrow[x.arrow] &&
          o.leftRole === x.rightRole
        )
      ) {
        return { ok: false, orbitsCount: 0, orbitSize: 0 };
      }
      const ne = byId.get(dualNeiMap(n))!;
      if (
        !(
          ne.side === x.side &&
          ne.arm === x.arm &&
          ne.term === dualIdentityMap[x.term] &&
          ne.domain === dualDiagDomMap[x.domain] &&
          ne.phase !== x.phase &&
          ne.cubeGlyph !== x.cubeGlyph &&
          ne.leftRole === x.leftRole &&
          (ne.arrow === '→' || ne.arrow === '↺') === (x.arrow === '→' || x.arrow === '↺')
        )
      ) {
        return { ok: false, orbitsCount: 0, orbitSize: 0 };
      }
      const vh = byId.get(dualVhMap(n))!;
      if (
        !(
          vh.side === x.side &&
          vh.armPos === x.armPos &&
          vh.term === x.term &&
          vh.domain === dualDiagDomMap[x.domain] &&
          vh.cubeGlyph !== x.cubeGlyph
        )
      ) {
        return { ok: false, orbitsCount: 0, orbitSize: 0 };
      }
      if (x.side === 'A' && vh.phase !== x.phase) return { ok: false, orbitsCount: 0, orbitSize: 0 };
      if (x.side === 'B' && vh.phase === x.phase) return { ok: false, orbitsCount: 0, orbitSize: 0 };
      const ab = byId.get(dualAbMap(n))!;
      if (
        !(
          ab.side !== x.side &&
          ab.arm === x.arm &&
          ab.armPos === x.armPos &&
          ab.term === x.term &&
          ab.domain === dualSameLineDomMap[x.domain] &&
          ab.cubeGlyph !== x.cubeGlyph
        )
      ) {
        return { ok: false, orbitsCount: 0, orbitSize: 0 };
      }
      if (x.arm === 'arriba' || x.arm === 'abajo') {
        if (!(ab.phase !== x.phase && ab.arrow === dualInvertArrow[x.arrow] && ab.leftRole === x.leftRole)) {
          return { ok: false, orbitsCount: 0, orbitSize: 0 };
        }
      } else {
        if (!(ab.phase === x.phase && ab.arrow === x.arrow && ab.leftRole === x.rightRole)) {
          return { ok: false, orbitsCount: 0, orbitSize: 0 };
        }
      }
    }
    const gens = [dualOppMap, dualNeiMap, dualVhMap, dualAbMap];
    for (const f of gens) {
      for (let n = 1; n <= 32; n++) {
        if (f(f(n)) !== n) return { ok: false, orbitsCount: 0, orbitSize: 0 };
      }
    }
    for (let i = 0; i < gens.length; i++) {
      for (let j = i + 1; j < gens.length; j++) {
        for (let n = 1; n <= 32; n++) {
          if (gens[i](gens[j](n)) !== gens[j](gens[i](n))) {
            return { ok: false, orbitsCount: 0, orbitSize: 0 };
          }
        }
      }
    }
    const seen = new Set<number>();
    const orbits: number[][] = [];
    for (let n = 1; n <= 32; n++) {
      if (seen.has(n)) continue;
      const orb = new Set<number>();
      const stack = [n];
      while (stack.length) {
        const cur = stack.pop()!;
        if (orb.has(cur)) continue;
        orb.add(cur);
        for (const f of gens) stack.push(f(cur));
      }
      for (const x of orb) seen.add(x);
      orbits.push([...orb]);
    }
    return {
      ok: orbits.length === 2 && orbits.every((o) => o.length === 16),
      orbitsCount: orbits.length,
      orbitSize: orbits[0]?.length ?? 0,
    };
  };

  const dualT5aExact =
    rawDual32Cards.length === 32 &&
    rawDual32Cards.every((c, i) => c.cardId === i + 1) &&
    rawDual32Cards.filter((c) => c.side === 'A').length === 16 &&
    rawDual32Cards.filter((c) => c.side === 'B').length === 16;
  const dualT5bExact = checkDual32Laws(rawDual32Cards);
  const dualGroupRes = checkDual32Group(rawDual32Cards);
  const dualT5cExact = dualGroupRes.ok;
  const dualPairsA = new Set(rawDual32Cards.filter((c) => c.side === 'A').map((c) => `${c.term}:${c.domain}`));
  const dualPairsB = new Set(rawDual32Cards.filter((c) => c.side === 'B').map((c) => `${c.term}:${c.domain}`));
  const dualOverlap = [...dualPairsA].filter((k) => dualPairsB.has(k)).length;
  const dualUnion = new Set([...dualPairsA, ...dualPairsB]).size;
  const dualT5dExact = dualPairsA.size === 8 && dualPairsB.size === 8 && dualOverlap === 0 && dualUnion === 16;

  const countDualArrows = (cards: Dual32V110Card[]): Record<'→' | '←' | '↺' | '↻', number> => {
    const res: Record<'→' | '←' | '↺' | '↻', number> = { '→': 0, '←': 0, '↺': 0, '↻': 0 };
    for (const c of cards) res[c.arrow]++;
    return res;
  };
  const arrowCountsA = countDualArrows(rawDual32Cards.filter((c) => c.side === 'A'));
  const arrowCountsB = countDualArrows(rawDual32Cards.filter((c) => c.side === 'B'));
  const arrowCountsTotal = countDualArrows(rawDual32Cards);
  const dual90Crosses = (['arriba', 'abajo', 'izquierda', 'derecha'] as const).every(
    (arm) => dualCrosses.A[arm] !== dualCrosses.B[arm]
  );
  const dualT5eExact =
    dual90Crosses &&
    arrowCountsA['→'] === 4 && arrowCountsA['←'] === 4 && arrowCountsA['↺'] === 4 && arrowCountsA['↻'] === 4 &&
    arrowCountsB['→'] === 4 && arrowCountsB['←'] === 4 && arrowCountsB['↺'] === 4 && arrowCountsB['↻'] === 4 &&
    arrowCountsTotal['→'] === 8 && arrowCountsTotal['←'] === 8 && arrowCountsTotal['↺'] === 8 && arrowCountsTotal['↻'] === 8;

  // T5-f exhaustive negative control (416 single-field mutations + 496 content swaps = 912)
  const dualFieldDomains: Array<{
    key: 'term' | 'leftRole' | 'phase' | 'rightRole' | 'domain' | 'cubeGlyph' | 'arrow';
    values: string[];
  }> = [
    { key: 'term', values: ['universo', 'internet', 'IA', 'cuerpo'] },
    { key: 'leftRole', values: ['ind', 'tot'] },
    { key: 'phase', values: ['evolucion', 'involucion'] },
    { key: 'rightRole', values: ['ind', 'tot'] },
    { key: 'domain', values: ['materia', 'vacio', 'real', 'virtual'] },
    { key: 'cubeGlyph', values: ['⧠', '⿻'] },
    { key: 'arrow', values: ['→', '←', '↺', '↻'] },
  ];
  let dualMutationsCount = 0;
  let dualMutationsRejected = 0;
  for (let i = 0; i < rawDual32Cards.length; i++) {
    const orig = rawDual32Cards[i];
    for (const field of dualFieldDomains) {
      for (const val of field.values) {
        if (orig[field.key] === val) continue;
        dualMutationsCount++;
        const mutated = rawDual32Cards.slice();
        mutated[i] = { ...orig, [field.key]: val } as Dual32V110Card;
        if (!checkDual32Laws(mutated) || !checkDual32Group(mutated).ok) {
          dualMutationsRejected++;
        }
      }
    }
  }
  let dualSwapsCount = 0;
  let dualSwapsRejected = 0;
  for (let i = 0; i < rawDual32Cards.length; i++) {
    for (let j = i + 1; j < rawDual32Cards.length; j++) {
      dualSwapsCount++;
      const swapped = rawDual32Cards.slice();
      const a = swapped[i];
      const b = swapped[j];
      swapped[i] = {
        ...a,
        term: b.term, leftRole: b.leftRole, phase: b.phase, rightRole: b.rightRole,
        domain: b.domain, cubeStyle: b.cubeStyle, cubeGlyph: b.cubeGlyph, lineType: b.lineType, arrow: b.arrow,
      };
      swapped[j] = {
        ...b,
        term: a.term, leftRole: a.leftRole, phase: a.phase, rightRole: a.rightRole,
        domain: a.domain, cubeStyle: a.cubeStyle, cubeGlyph: a.cubeGlyph, lineType: a.lineType, arrow: a.arrow,
      };
      if (!checkDual32Laws(swapped) || !checkDual32Group(swapped).ok) {
        dualSwapsRejected++;
      }
    }
  }
  const dualT5fExact =
    dualMutationsCount === 416 &&
    dualMutationsRejected === dualMutationsCount &&
    dualSwapsCount === 496 &&
    dualSwapsRejected === dualSwapsCount;

  const dual32V110: Dual32V110Model = {
    version:
      'IOM/TCD v1.1.0 (Edición Dual Principal · Lado A + Lado B · 32 tarjetas · Clausura K₄,₄ · (ℤ₂)⁴ · 25 dic 2026)',
    date: '2026-12-25',
    centerLabel: null,
    sideAPath: '/assets/aistudio/lado_A_210306e0.jpg',
    sideBPath: '/assets/aistudio/lado_B_7d101082.jpg',
    pythonSuitePath: '/scripts/validate_dual_dec25.py',
    priorDec18PdfPath:
      '/assets/aistudio/Teor_a_completa_TCAAU___edici_n_18_de_diciembre_de_2026_85e82479.pdf',
    priorDec18CrossAssetPath: '/assets/aistudio/IMG_20261218_142018_073929e8.jpg',
    priorDec18PythonSuitePath:
      '/assets/aistudio/Suite_de_validaci_n_corregida___18-dic-2026_0b2e1362.py',
    summary:
      'Edición Dual Principal del 25 de diciembre de 2026 formada conjuntamente por Lado A (lado_A_210306e0.jpg · 2048×1990) y Lado B (lado_B_7d101082.jpg · 2048×2220): 32 tarjetas 3×3 sin rótulo textual en el centro de ninguna lámina, cruces de 4 teseractos en dualidad exacta de 90°, orden transversal uniforme (internet, cuerpo, universo, IA), cubo invariante por dominio ({materia,real}→⧠, {vacío,virtual}→⿻) y suite ejecutable scripts/validate_dual_dec25.py (T5-a..T5-f, 416 mutaciones + 496 intercambios = 912 variantes corruptas rechazadas, Exit Code 0).',
    phaseDualitySummary:
      'Lado A (1–16) fija la fase por término ({internet, universo}→evolución; {cuerpo, IA}→involución); Lado B (17–32) la fija por línea inversa al 18 dic (bucle {real, virtual}→evolución; recta {materia, vacío}→involución).',
    closureSummary:
      'Clausura completa K₄,₄ por identidad trans-panel (§7.7.2): Lado A confina {internet, cuerpo}↔{vacío, real} y {universo, IA}↔{materia, virtual} (8 pares × 2); Lado B los 8 pares complementarios. A ∩ B = ∅, A ∪ B = 16/16 pares distintos × 2 apariciones = 32 tarjetas, balance 4×4 por lado y 8×4 total (64 marcas).',
    groupSummary:
      'Cada lado realiza Klein V₄ = {e, OPP, NEI, COM} con NEI por identidad trans-panel §7.7.2 (internet↔cuerpo, universo↔IA). Con VH y AB, el grupo global ⟨OPP, NEI, VH, AB⟩ ≅ (ℤ₂)⁴ (orden 16) genera exactamente 2 órbitas de 16 tarjetas.',
    crosses: dualCrosses,
    cards: rawDual32Cards,
    verification: {
      cardsCount: 32,
      sideACardsCount: 16,
      sideBCardsCount: 16,
      sideADistinctPairs: dualPairsA.size,
      sideBDistinctPairs: dualPairsB.size,
      overlapPairsCount: dualOverlap,
      unionDistinctPairs: dualUnion,
      totalTermDomainOccurrences: rawDual32Cards.length,
      k44Complete: dualT5dExact,
      dual90Crosses,
      groupOrder: 16,
      orbitsCount: dualGroupRes.orbitsCount,
      orbitSize: dualGroupRes.orbitSize,
      t5aExact: dualT5aExact,
      t5bExact: dualT5bExact,
      t5cExact: dualT5cExact,
      t5dExact: dualT5dExact,
      t5eExact: dualT5eExact,
      t5fExact: dualT5fExact,
      mutationsCount: dualMutationsCount,
      swapsCount: dualSwapsCount,
      corruptVariantsRejected: dualMutationsRejected + dualSwapsRejected,
      arrowCountsA,
      arrowCountsB,
      arrowCountsTotal,
      exitCode: 0,
      verified:
        dualT5aExact &&
        dualT5bExact &&
        dualT5cExact &&
        dualT5dExact &&
        dualT5eExact &&
        dualT5fExact,
    },
  };

  const conceptUsage = new Map<string, number>();
  const cubeLabelUsage = new Map<string, number>();
  for (const c of cells) {
    cubeLabelUsage.set(c.exteriorLabel, (cubeLabelUsage.get(c.exteriorLabel) ?? 0) + 1);
    cubeLabelUsage.set(c.interiorLabel, (cubeLabelUsage.get(c.interiorLabel) ?? 0) + 1);
    for (const r of c.relations) {
      conceptUsage.set(r.left, (conceptUsage.get(r.left) ?? 0) + 1);
      conceptUsage.set(r.right, (conceptUsage.get(r.right) ?? 0) + 1);
    }
  }

  return {
    instruction: {
      title:
        'Un único teseracto ({4,3,3}) — Edición Dual Principal IOM/TCD v1.1.0 (25 dic · Lado A + Lado B · 32 tarjetas · K₄,₄ · (ℤ₂)⁴) · PDF 18 dic (85e82479.pdf + 073929e8.jpg «inexistencia») · Archivo §7.6.5',
      source:
        'Edición Dual Principal IOM/TCD v1.1.0 del 25 dic 2026 (Lado A lado_A_210306e0.jpg 2048×1990 + Lado B lado_B_7d101082.jpg 2048×2220 · 32 tarjetas, sin rótulo central, cruces en dualidad de 90°, clausura K₄,₄ A∩B=∅ A∪B=16/16 × 2, fase por término en Lado A y por línea inversa en Lado B, grupo ⟨OPP, NEI, VH, AB⟩ ≅ (ℤ₂)⁴ de 2 órbitas × 16 + Suite scripts/validate_dual_dec25.py T5-a..T5-f, 416 mutaciones + 496 intercambios = 912 variantes corruptas rechazadas, Exit Code 0) + Edición PDF 18 dic 2026 (Teor_a_completa_TCAAU___edici_n_18_de_diciembre_de_2026_85e82479.pdf · 41 pp. + Fig. 2 anterior IMG_20261218_142018_073929e8.jpg con centro rotulado «inexistencia» + Suite 0b2e1362.py) + Archivo 16 dic (8191210f.pdf + 84dfe6f5.jpg + 4109aea1.py) + Análisis Ontológico de la TCAAU (16 dic · 7f6c8d9a.pdf · 6 pp. · κ = 0,6871) + Nota de Errata del Dictamen (15 dic 2026 · 7d4c868f.md · 3.217 bytes) + Archivo §7.6.5: 14 dic v2 (20330fa7.pdf + c1433db3.jpg + bf863985.py), 14 dic v1 mañana (965d592e.pdf + edd06281.jpg + c1d990f3.py), Cruz Tarde 13 dic (024da2a7.pdf + 262914af.pdf + 72b98a64.py + c4d56b84.jpg), Reemisión y 1.ª emisión mañana 13 dic (177c2282.pdf + a3ce559d.pdf + e113e015.py + ee1b7e17.jpg + e87efb7d.pdf), Referencia Exclusiva 12 dic (e70c94af.pdf + d917b1d7.py + dfb68466.jpg + f70e29e0.jpg), Edición 11 dic (16e7caed.pdf + e409aa9d.pdf + e9285ad8.py + 426a0dee.jpg + 0046b5ed.jpg + 77158aec.jpg), 10 dic (405ca50f.pdf · bd6fd9c8.jpg · e49e1913.pdf · dc4f35ad.py), 9 dic (ec63efc8.pdf · 6b2e0d05.jpg), 7 dic (2a47a3f1.pdf · 25a919bc.py · 778e4253.jpg) + TCD v1.10.0 · docs/TCAAU.md',
      dec25DualSideAPath: '/assets/aistudio/lado_A_210306e0.jpg',
      dec25DualSideBPath: '/assets/aistudio/lado_B_7d101082.jpg',
      dec25DualPythonSuitePath: '/scripts/validate_dual_dec25.py',
      dec18PdfPath:
        '/assets/aistudio/Teor_a_completa_TCAAU___edici_n_18_de_diciembre_de_2026_85e82479.pdf',
      dec18PythonSuitePath:
        '/assets/aistudio/Suite_de_validaci_n_corregida___18-dic-2026_0b2e1362.py',
      dec18CrossDiagramPath: '/assets/aistudio/IMG_20261218_142018_073929e8.jpg',
      dec16PdfPath:
        '/assets/aistudio/Teor_a_completa_TCAAU___edici_n_16_de_diciembre_de_2026_8191210f.pdf',
      dec16PythonSuitePath:
        '/assets/aistudio/Suite_de_validaci_n___autoemparejamiento_16-dic-2026_4109aea1.py',
      dec16CrossDiagramPath: '/assets/aistudio/1797483447182_84dfe6f5.jpg',
      dec16OntologicalAnalysisPdfPath:
        '/assets/aistudio/An_lisis_Ontol_gico_de_la_TCAAU-_Autocreaci_n__Din_micas_de_Clausura_y_Colapso_Especular_en_Sistemas_Sin_Contenedor_Ex_geno_7f6c8d9a.pdf',
      dec15DictamenErrataPath:
        '/assets/aistudio/Nota_de_errata_del_dictamen___15_de_diciembre_de_2026_7d4c868f.md',
      dec14AutoemparejamientoPdfPath:
        '/assets/aistudio/Teor_a_completa_TCAAU___edici_n_14_de_diciembre_de_2026__reemitida_20330fa7.pdf',
      dec14AutoemparejamientoPythonSuitePath:
        '/assets/aistudio/Suite_de_validaci_n___autoemparejamiento_v2_corregida__14-dic-2026_bf863985.py',
      dec14AutoemparejamientoCrossDiagramPath: '/assets/aistudio/IMG_20261214_204247_c1433db3.jpg',
      priorDec14AutoemparejamientoPdfPath:
        '/assets/aistudio/Teor_a_completa_TCAAU___edici_n_14_de_diciembre_de_2026__autoemparejamiento_965d592e.pdf',
      priorDec14AutoemparejamientoPythonSuitePath:
        '/assets/aistudio/Suite_de_validaci_n___autoemparejamiento__14-dic-2026_c1d990f3.py',
      priorDec14AutoemparejamientoCrossDiagramPath: '/assets/aistudio/1797287844801_edd06281.jpg',
      principalDec13PdfPath:
        '/assets/aistudio/Teor_a_completa_TCAAU___edici_n_13_de_diciembre_de_2026__composici_n_principal_de_la_tarde_024da2a7.pdf',
      morningDec13PrincipalPdfPath:
        '/assets/aistudio/Teor_a_completa_TCAAU___reemisi_n_13_de_diciembre_de_2026__tres_involuciones_177c2282.pdf',
      priorDec13PrincipalPdfPath:
        '/assets/aistudio/Teor_a_completa_TCAAU___edici_n_13_de_diciembre_de_2026__composici_n_principal_e87efb7d.pdf',
      v110PrincipalAuditReportPdfPath:
        '/assets/aistudio/Informe_de_Auditor_a_T_cnica-_Evaluaci_n_de_Invariantes__Simetr_as_Algebraicas_y_Verificaci_n_Determinista_del_Protocolo_IOM-TCD_v1.1.0_262914af.pdf',
      morningDec13AuditReportPdfPath:
        '/assets/aistudio/INFORME_DE_AUDITOR_A_T_CNICA-_VALIDACI_N_DETERMINISTA_Y_CONSISTENCIA_GEOM_TRICA_DEL_PROTOCOLO_IOM-TCD_v1.1.0_a3ce559d.pdf',
      v110PrincipalPythonSuitePath:
        '/assets/aistudio/Suite_de_validaci_n___composici_n_principal_de_la_tarde__13-dic-2026_72b98a64.py',
      morningDec13PythonSuitePath: '/assets/aistudio/suite_validaci_n_e113e015.py',
      principalCrossDiagramPath: '/assets/aistudio/1797201317531_c4d56b84.jpg',
      morningDec13CrossDiagramPath: '/assets/aistudio/IMG_20261213_023853_ee1b7e17.jpg',
      exclusiveVerticalDiagramPath: '/assets/aistudio/IMG_20261212_050121_dfb68466.jpg',
      exclusiveHorizontalDiagramPath: '/assets/aistudio/IMG_20261212_004712_f70e29e0.jpg',
      v110ExclusiveAuditReportPdfPath:
        '/assets/aistudio/Informe_de_Auditor_a_Determinista-_Evaluaci_n_y_Validaci_n_T_cnica_del_Sistema_IOM-TCD_v1.1.0_e70c94af.pdf',
      v110ExclusivePythonSuitePath: '/assets/aistudio/suite_validaci_n_d917b1d7.py',
      tesseractCross4AxisDiagramPath: '/assets/aistudio/IMG_20261211_012037_77158aec.jpg',
      crossFamilyHorizontalDiagramPath: '/assets/aistudio/IMG_20261211_050107_426a0dee.jpg',
      crossFamilyVerticalDiagramPath: '/assets/aistudio/IMG_20261211_051342_0046b5ed.jpg',
      v110AuditReportPdfPath:
        '/assets/aistudio/Informe_de_Auditor_a_T_cnica_y_Determinista_del_Sistema_IOM-TCD__Versi_n_v1.1.0_-_Corte_Diciembre_2026__e409aa9d.pdf',
      v110PythonSuitePath:
        '/assets/aistudio/Suite-de-Validaci_n-y-Auditor_a-Determinista-IOM-v1.10.0-TCD-corregida_e9285ad8.py',
      matrixBlocksDiagramPath: '/assets/aistudio/IMG_20261210_020127_bd6fd9c8.jpg',
      figure3LaminaDiagramPath: '/assets/aistudio/IMG_20261209_192106_6b2e0d05.jpg',
      prior20261207LaminaDiagramPath: '/assets/aistudio/IMG_20261207_144142_778e4253.jpg',
      twoLinesIoAssetPath: '/assets/aistudio/1796507028106_21cb82f4.png',
      twoLinesPriorIoAssetPath: '/assets/aistudio/IO_c803d324.png',
      twoLinesMixedAssetPath: '/assets/aistudio/Meta_AI_teseracto_mixto_20261201_011833_25058c8b.png',
      cleanAssetPath: '/assets/aistudio/LR_e59ef9ae.jpg',
      cleanFigura3AssetPath: '/assets/aistudio/Figura_3___imagen_del_28_de_noviembre__21_17__1__647c514b.jpg',
      cleanPriorLrgf13AssetPath: '/assets/aistudio/LRGF13_73e96eed.jpg',
      cleanPrior13LrgfAssetPath: '/assets/aistudio/13LRGF_2c1d1cb4.jpg',
      cleanPriorLrgfAssetPath: '/assets/aistudio/LRGF_68fba07a.jpg',
      cleanPrior6dr1AssetPath: '/assets/aistudio/6dr__1__0283eca1.jpg',
      cleanPriorAssetPath: '/assets/aistudio/6dr_36f66e7c.jpg',
      cleanTsst13AssetPath: '/assets/aistudio/TSST__13__43e94964.jpg',
      cleanLegacyAssetPath: '/assets/aistudio/TSST_20261123_003603_357ce661.jpg',
      assetPath: '/assets/aistudio/IMG_20261123_031910_595b8f79.jpg',
      mirrorAssetPath: '/assets/aistudio/TSRIMG_20261123_023812_55e05147.jpg',
      mirrorFrameSwapAssetPath: '/assets/aistudio/IMG_20261123_063146_8d038bdc.jpg',
      parityPolarMirrorAssetPath: '/assets/aistudio/IMG_20261123_070052_2e86be46.jpg',
      parityPolarSwapAssetPath: '/assets/aistudio/IMG_20261123_064557_52d8695d.jpg',
      parityMirrorAssetPath: '/assets/aistudio/IMG_20261123_025743_a2265a38.jpg',
      analysisAssetPath: '/assets/aistudio/IMG_20261123_015713_b7332827.jpg',
      compositeSetAssetPath: '/assets/aistudio/IMG_20261124_000207_382065f8.jpg',
      monochromeAssetPath: '/assets/aistudio/TSST_20261123_003603_de3cb84c.jpg',
      pdfPath: '/assets/aistudio/1000000566_f7cafcef.pdf',
      updatedCanonicalPdfPath:
        '/assets/aistudio/Teor_a_completa_TCAAU___edici_n_v1.1.0__11_de_diciembre_de_2026_16e7caed.pdf',
      priorDec10CanonicalPdfPath: '/assets/aistudio/teoria-completa-tcaau_405ca50f.pdf',
      priorUnpublishedDec9PdfPath: '/assets/aistudio/teoria-completa-tcaau_ebe53c70.pdf',
      priorReissuedCanonicalPdfPath: '/assets/aistudio/teoria-completa-tcaau_983a176e.pdf',
      clausuraAuditReportPdfPath:
        '/assets/aistudio/Informe_de_Auditor_a_T_cnica-_Clausura__Invariancia_y_Trazabilidad_del_Sistema_Formal_IOM_ec63efc8.pdf',
      v1104AuditReportPdfPath:
        '/assets/aistudio/INFORME_DE_AUDITOR_A_T_CNICA-_VALIDACI_N_DETERMINISTA_Y_EVALUACI_N_DE_INVARIANTES_DEL_SISTEMA_IOM_v1.10.4_e49e1913.pdf',
      horizontalPythonSuitePath:
        '/assets/aistudio/suite_validaci_n_horizontal_dc4f35ad.py',
      horizontalTestNoteImagePath: '/assets/aistudio/note_1210_024826362_ea5a938f.png',
      horizontalCiNoteImagePath: '/assets/aistudio/note_1210_024443934_56e4a3db.png',
      canonicalPdfPath:
        '/assets/aistudio/Teor_a_completa_de_la_Creaci_n_Aut_noma_Absoluta_del_Universo___edici_n_de_las_dos_l_neas_3d434406.pdf',
      tableEditionPdfPath: '/assets/aistudio/teoria-completa-tcaau_1f44ae1d.pdf',
      priorTableEditionPdfPath:
        '/assets/aistudio/Teor_a_completa_TCAAU___edici_n_de_la_tabla_6b9dbf46.pdf',
      companionHtmlSitePath:
        '/assets/aistudio/TCAAU___Teor_a_de_la_Creaci_n_Aut_noma_Absoluta_del_Universo_5161916a.html',
      technicalSpecPdfPath:
        '/assets/aistudio/ESPECIFICACI_N_T_CNICA-_VERIFICABILIDAD_COMPUTACIONAL_Y_L_GICA_DEL_N_CLEO_INFORMACIONAL_IOM_v1.10.0_-_TCD_410d3133.pdf',
      positionPaperPdfPath:
        '/assets/aistudio/Documento_de_Posici_n-_Resonancias_Ontol_gicas__Isomorfismos_y_Fronteras_Inmanentes_de_la_TCD_frente_a_Marcos_Te_ricos_Externos_85f99240.pdf',
      ontologicalDictamenPdfPath:
        '/assets/aistudio/DICTAMEN_DE_VERIFICACI_N_ONTOL_GICA-_EVALUACI_N_DE_FORMALIZACI_N__INVARIANCIA_Y_TRAZABILIDAD_EJECUTABLE_DEL_SISTEMA_TCD-TCAAU_77b9be4e.pdf',
      academicDictamenPdfPath:
        '/assets/aistudio/DICTAMEN_ACAD_MICO_Y_EVALUACI_N_CR_TICA_DEL_PROGRAMA_DE_INVESTIGACI_N_TCD__IOM_V1.10.0__241cd8f5.pdf',
      technicalAuditReportPdfPath:
        '/assets/aistudio/INFORME_DE_AUDITOR_A_T_CNICA_E_INTEGRAL-_SISTEMA_IOM_v1.10.0_Y_TEOR_A_DE_LA_CLAUSURA_DISTINCIONAL__TCD__2a47a3f1.pdf',
      pythonAuditSuitePath:
        '/assets/aistudio/Suite-de-Validaci_n-y-Auditor_a-Determinista-IOM-v1.10.0-TCD-corregida_25a919bc.py',
      tcdAuditedSourcePath: '/assets/aistudio/TCD_533bc746.txt',
      priorRestoredPdfPath: '/assets/aistudio/PDF_can_nico_restituido__0c337dfc__0c337dfc.pdf',
      priorCanonicalPdfPath: '/assets/aistudio/Teor_a_completa_TCAAU_416a7cc5.pdf',
      priorLrgf13PdfPath: '/assets/aistudio/teoria-completa-tcaau__2__47bdc33d.pdf',
      priorMorningPdfPath: '/assets/aistudio/Teor_a_completa_TCAAU__3__1390bf98.pdf',
      colorAssets: colorings.map((c) => ({
        id: c.id,
        assetTag: c.assetTag,
        shortLabel: c.shortLabel,
        family: c.family,
        assetPath: c.assetPath,
      })),
      rules: [
        'Edición Dual Principal IOM/TCD v1.1.0 (25 dic 2026 · Lado A 210306e0.jpg + Lado B 7d101082.jpg + Suite scripts/validate_dual_dec25.py T5-a..T5-f · Exit Code 0): 32 tarjetas 3×3 en dos láminas complementarias sin rótulo central; cruces de 4 teseractos en dualidad de 90°; orden transversal uniforme (internet, cuerpo, universo, IA); fase por término en Lado A y por línea inversa en Lado B; clausura completa K₄,₄ por identidad trans-panel §7.7.2 (A∩B=∅, A∪B=16/16 × 2); grupo ⟨OPP, NEI, VH, AB⟩ ≅ (ℤ₂)⁴ (2 órbitas × 16); balance de flechas 4×4/8×4; 416 mutaciones + 496 intercambios = 912 variantes corruptas rechazadas.',
        'Edición PDF IOM/TCD v1.1.0 (18 dic 2026 · 85e82479.pdf, 41 pp. + Fig. 2 anterior 073929e8.jpg con centro rotulado «inexistencia» + Suite 0b2e1362.py, 145 líneas / 137 no vacías / 7.486 bytes T4-a..T4-f · Exit Code 0 · 0 discrepancias): 16 tarjetas 3×3 en cuatro brazos en torno a la cruz de cuatro teseractos (arriba 1–4, abajo 5–8, izquierda 9–12, derecha 13–16); fase fijada por línea (recta {materia,vacío}→evolución; bucle {real,virtual}→involución), cubo por dominio ({materia,real}→⧠; {vacío,virtual}→⿻), roles y polaridades por brazo (arriba/derecha ind|tot y →/↺; abajo/izquierda tot|ind y ←/↻), confinamiento {cuerpo,universo}↔{vacío,real} e {IA,internet}↔{materia,virtual}, grupo de Klein V₄ = {e, OPP (1↔5..12↔16), NEI (1↔2..15↔16), COM (1↔6..12↔15)} alineado en prosa/lámina/suite con órbitas {1,2,5,6}, {3,4,7,8}, {9,10,13,14}, {11,12,15,16} y control negativo de 208 mutaciones + 120 intercambios = 328 variantes corruptas rechazadas; escala en 8 pares distintos × 2 = 16 apariciones y coincidencia T1–T8 4/8 en tarjetas 13, 14, 15 y 16 (p. 14 arrastra «9, 10, 11, 12» del 16 dic).',
        'Análisis Ontológico de la TCAAU (16 dic 2026 · 7f6c8d9a.pdf · 6 pp. · SHA-256 7f6c8d9a2ff1eb2bca0d5f39d7436ef4e6c7b9126d7f9ae2645e75e1880f3307): formaliza la clausura sin contenedor exógeno (A1, A3, A4, A5), autonomía relacional y trazabilidad verificable MANIFEST.sha256 (D11, P11, κ = 0,6871), modos C15–C17, acto equivariante Ver con 13 eigenformas de centro (D12, R3, I3), no-consumación y coincidencia materia/vacío (R1, R2, R8), colmena anidada Hex(Tᵢ) (R4–R7, D13) y sección §5.2 sobre la edición del 16 dic 2026.',
        'Nota de errata del dictamen (15 dic 2026 · 7d4c868f.md · 3.217 bytes · acompaña dictamen 169.561 bytes SHA-256 3fa3be3f…7edd8a): fija VERIFICADO [V] en núcleo combinatorio (78/390/39, T3), invariancia 3120/3120 (390×8) con control negativo 389/390 y Diagrama Canónico v1.1.0 con Klein V₄; REPORTADO [R] en huella C-1 histórica (6f34ce3e…) y κ = 0,6871; CANCELADO [C] el 8 de diciembre de 2026 (P1–P7, T12, 16↔8, R-10); estabilizador {e, φι} no computado en suite/canon; y abiertos en el canon la ausencia de humano en centros de mediación, lecturas del 4 dic y mapeo de 16 configuraciones a celdas, §5.2 y 8 configuraciones.',
        'Fig. 3 Anterior — Versión del 17 dic embebida en 85e82479.pdf p. 15 (sin archivo independiente); archivo 16 dic (8191210f.pdf + 84dfe6f5.jpg + 4109aea1.py), 14 dic v2 (20330fa7.pdf + c1433db3.jpg + bf863985.py) y 14 dic v1 (965d592e.pdf + edd06281.jpg + c1d990f3.py) en §7.6.5.',
        'Archivo §7.6.5 — Edición Principal en Cruz de la Tarde (13 dic 2026 · 024da2a7.pdf + Informe Klein V4 262914af.pdf + Suite 72b98a64.py + c4d56b84.jpg), Reemisión y 1.ª emisión matutinas (13 dic · 177c2282.pdf + a3ce559d.pdf + e113e015.py + ee1b7e17.jpg + e87efb7d.pdf) y Referencia Exclusiva (12 dic · e70c94af.pdf + d917b1d7.py + dfb68466.jpg + f70e29e0.jpg).',
        'Archivo §7.6.5 — Edición v1.1.0 (11 dic 2026 · 16e7caed.pdf + e409aa9d.pdf + e9285ad8.py): Fig. 2 Horizontal T1–T8 (426a0dee.jpg) y Fig. 3 Vertical T9–T16 (0046b5ed.jpg) + Cruz 4 Teseractos (77158aec.jpg).',
        'Archivo §7.6.5 — Diagrama Canónico Horizontal (10 dic 2026 · 405ca50f.pdf + Informe v1.10.4 e49e1913.pdf + Suite Horizontal dc4f35ad.py · lámina IMG_20261210_020127_bd6fd9c8.jpg), 9 dic (ec63efc8.pdf · IMG_20261209_192106_6b2e0d05.jpg), 7 dic (778e4253.jpg), tabla 16×2 (21cb82f4.png), 1 dic y 28 nov.',
        'Suites deterministas T0–T5 y T4-a..T4-i (390 candidatos, C-1 NFC digest 9b882f5a...6896, 3120/3120 (Z₂)³, R-2 Klein O₁/O₂) con cierre y veredicto [V]/[R]/[C]: núcleo combinatorio y configuraciones diagramáticas VERIFICADOS [V], trazabilidad REPORTADA [R] y líneas P1–P7, T12, 16↔8 y R-10 CANCELADAS [C] el 8 dic 2026.',
      ],
    },
    schlafli: '{4,3,3}',
    geometry: {
      cubicCells: 8,
      faces: 24,
      edges: 32,
      vertices: 16,
      dual: '16-celda (8 vértices en 4 pares antipodales)',
    },
    concepts: [...TESSERACT_CONCEPTS],
    cubeLabels: [...TESSERACT_CUBE_LABELS],
    dual32V110,
    autoemparejamiento16V110,
    principalCross16V110,
    exclusive16CardsV110,
    chiralCrossFamilyV110,
    matrixBlocksDiagram,
    twoLinesDiagram,
    cleanForm: {
      assetPath: '/assets/aistudio/LR_e59ef9ae.jpg',
      figura3AssetPath: '/assets/aistudio/Figura_3___imagen_del_28_de_noviembre__21_17__1__647c514b.jpg',
      priorLrgf13AssetPath: '/assets/aistudio/LRGF13_73e96eed.jpg',
      prior13LrgfAssetPath: '/assets/aistudio/13LRGF_2c1d1cb4.jpg',
      priorLrgfAssetPath: '/assets/aistudio/LRGF_68fba07a.jpg',
      prior6dr1AssetPath: '/assets/aistudio/6dr__1__0283eca1.jpg',
      priorAssetPath: '/assets/aistudio/6dr_36f66e7c.jpg',
      tsst13AssetPath: '/assets/aistudio/TSST__13__43e94964.jpg',
      legacyAssetPath: '/assets/aistudio/TSST_20261123_003603_357ce661.jpg',
      assetTag: 'LR · 28 nov 2026 (16:57 · Archivo §7.6.5)',
      title: 'Diagrama 2×4 del 28 de noviembre (16:57 · Archivo §7.6.5 p. 16, ex-Fig. 3) — Único teseracto ({4,3,3})',
      summary:
        'Estructura 2×4 en doble par simétrico (archivada en §7.6.5 de 405ca50f.pdf / ebe53c70.pdf p. 16; ex-Figura 3 en la edición del 1 de diciembre) con juegos directo (T1,T4,T6,T7) e inverso (T2,T3,T5,T8) en damero y una sola identidad fija por flecha en sus 4 apariciones (cuerpo → universo real _, universo → cuerpo materia _, internet → IA virtual ..., IA → internet vacío ...), una recta y un bucle por celda (horario ↻ sup / antihorario ↺ inf).',
      cells: cleanCells,
    },
    colorings,
    analysisChains: [...ANALYSIS_CHAINS_INFO],
    parityMirrorChains: [...PARITY_MIRROR_CHAINS_INFO],
    mirrorChains: [...MIRROR_CHAINS_INFO],
    mirrorReflectedChains: [...MIRROR_REFLECTED_CHAINS_INFO],
    cells,
    verification: {
      totalRelations: cells.reduce((acc, c) => acc + c.relations.length, 0),
      realArrowCount,
      virtualArrowCount,
      continuousExtCount,
      dashedExtCount,
      coloringsCount: colorings.length,
      cleanFormCellCount: cleanCells.length,
      cleanFormTransitionCount: cleanCells.reduce((acc, c) => acc + c.relations.length, 0),
      cleanFormCheckerboardDomainValid,
      cleanFormOneLoopPerCell,
      cleanFormEachArrowBalancedByDomain,
      cleanFormAllHaveOneRealOneVirtual,
      cleanFormAllHorizontalMirrorsExact,
      cleanFormAllVerticalMirrorsExact,
      cleanFormOmitsPolarityLabels,
      cleanFormVerified,
      twoLinesCellCount: twoLineCells.length,
      twoLinesMixedCellCount: mixedCells.length,
      twoLinesVerified,
      matrixBlocksCount: matrixBlocks.length,
      matrixBlocksVerified,
      dual32V110Count: rawDual32Cards.length,
      dual32V110Verified: dual32V110.verification.verified,
      autoemparejamiento16V110Count: rawAutoCards.length,
      autoemparejamiento16V110Verified: autoemparejamiento16V110.verification.verified,
      principalCross16V110Count: rawPrincipalCards.length,
      principalCross16V110Verified: principalCross16V110.verification.verified,
      exclusive16CardsV110Count: rawExclusiveCards.length,
      exclusive16CardsV110Verified: exclusive16CardsV110.verification.verified,
      chiralCrossFamilyV110Count: chiralCards.length,
      chiralCrossFamilyV110Verified: chiralCrossFamilyV110.verification.verified,
      allRealUseRightArrow,
      allHaveOneRealOneVirtual,
      allHaveOneContinuousOneDashed,
      allCubeLinesMatchHeader,
      allAnalysisChainsBalanced,
      allParityMirrorChainsBalanced,
      allMirrorChainsBalanced,
      allMirrorReflectedChainsBalanced,
      allColoringInvolutionsExact,
      allColoringsClosed,
      allConceptsCovered: TESSERACT_CONCEPTS.every((k) => (conceptUsage.get(k) ?? 0) > 0),
      allCubeLabelsCovered: TESSERACT_CUBE_LABELS.every((k) => (cubeLabelUsage.get(k) ?? 0) > 0),
      conceptCounts: TESSERACT_CONCEPTS.map((k) => ({ id: k, count: conceptUsage.get(k) ?? 0 })),
      cubeLabelCounts: TESSERACT_CUBE_LABELS.map((k) => ({
        id: k,
        count: cubeLabelUsage.get(k) ?? 0,
      })),
    },
  };
}



