import { sha256C1Hex } from './canonicalC1.ts';
import {
  buildTesseractModel,
  fleissKappa,
  parseNodeId,
  ruleLabel,
  scoreIndependentEval,
  type AnnotationsPayload,
  type EvalLabel,
  type GeneratedArtifacts,
  type IomSpec,
  type RelationCandidate,
  type RelationLabel,
} from './iomEngine.ts';
import type { TcaauCoreDocument } from './tcaauCore.ts';

type TesseractModel = ReturnType<typeof buildTesseractModel>;

export interface CandidateTransformElement {
  phi: 0 | 1;
  mu: 0 | 1;
  iota: 0 | 1;
}

export interface GeneratorPairingCheck {
  symbol: string;
  coordinateFlip: [0 | 1, 0 | 1, 0 | 1];
  expectedPairing: string;
  computedPairing: string;
  matches: boolean;
}

export interface T0T4ProtocolReport {
  t0: {
    id: 'T0';
    status: 'VERIFICADO [V]';
    passed: boolean;
    nodesCount: number;
    triadsCount: number;
    candidatesTotal: number;
    mirrorDirected: number;
    createsDirected: number;
    noneDirected: number;
    zeroSelfLoops: boolean;
    mirrorSymmetric: boolean;
    createsSymmetric: boolean;
    unorderedMirrorTotal: number;
    lateralMirrorPairs: number;
    centerMirrorPairs: number;
    theorem3AllMediated: boolean;
    directUniverseVacuumLinks: number;
    configCount: number;
    antipodalPairsCount: number;
    z2CubeFreeAndTransitive: boolean;
    z2CubeAntipodalMatchesSigma: boolean;
    generatorChecks: GeneratorPairingCheck[];
  };
  t1: {
    id: 'T1';
    status: 'REPORTADO [R] · C-1 VERIFICADO';
    passed: boolean;
    c1Idempotent: boolean;
    c1CoreIdempotent: boolean;
    c1InventoryPass1Hash: string;
    c1InventoryPass2Hash: string;
    legacyPass1Hash: string;
    c1CorePass1Hash: string;
    r4DigestExclusionInvariant: boolean;
    nfcNfdEquivalent: boolean;
    negativeControlMutationDetected: boolean;
    r10Note: string;
  };
  t2: {
    id: 'T2';
    status: 'ESTRUCTURAL [V] · TASAS [R]';
    passed: boolean;
    equivariantMatched: number;
    equivariantTotal: number;
    ruleMatched: number;
    ruleTotal: number;
    centerStabilizerExact: boolean;
    nonCenterTrivialStabilizerExact: boolean;
    negativeControlCorruptedEdge: string;
    negativeControlRuleMatched: number;
    negativeControlEquivariantMatched: number;
    negativeControlOrbitBrokenSize: number;
    negativeControlDetected: boolean;
  };
  t3: {
    id: 'T3';
    status: 'REPORTADO [R]';
    passed: boolean;
    fleissKappa: number;
    threshold: number;
    itemsScored: number;
    annotatorsCount: number;
    majorityAgreementRate: number;
  };
  t4: {
    id: 'T4';
    status: 'VERIFICADO [V]';
    passed: boolean;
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
    mictlanAbsent: boolean;
  };
  allPassed: boolean;
}

const ALL_Z2_CUBE_ELEMENTS: readonly CandidateTransformElement[] = [
  { phi: 0, mu: 0, iota: 0 },
  { phi: 1, mu: 0, iota: 0 },
  { phi: 0, mu: 1, iota: 0 },
  { phi: 0, mu: 0, iota: 1 },
  { phi: 1, mu: 1, iota: 0 },
  { phi: 1, mu: 0, iota: 1 },
  { phi: 0, mu: 1, iota: 1 },
  { phi: 1, mu: 1, iota: 1 },
];

export function applyCandidateGroupElement(
  source: string,
  target: string,
  g: CandidateTransformElement
): { source: string; target: string } {
  const transformEndpoint = (nodeId: string): string => {
    const parsed = parseNodeId(nodeId);
    const triad = `T${String(parsed.triad).padStart(2, '0')}`;
    const phase = g.phi === 1 ? (parsed.phase === 'adv' ? 'ret' : 'adv') : parsed.phase;
    const pos = g.mu === 1 ? 2 - parsed.pos : parsed.pos;
    return `${triad}_${phase}_P${pos}`;
  };
  const s = transformEndpoint(source);
  const t = transformEndpoint(target);
  return g.iota === 1 ? { source: t, target: s } : { source: s, target: t };
}

function parsePairingString(pairing: string): Map<string, string> {
  const map = new Map<string, string>();
  const matches = pairing.matchAll(/\((T\d)\s*,\s*(T\d)\)/g);
  for (const m of matches) {
    map.set(m[1], m[2]);
    map.set(m[2], m[1]);
  }
  return map;
}

function formatPairingFromFlip(
  coordMap: Map<string, [0 | 1, 0 | 1, 0 | 1]>,
  reverseMap: Map<string, string>,
  flip: [0 | 1, 0 | 1, 0 | 1]
): string {
  const seen = new Set<string>();
  const pairs: string[] = [];
  for (let i = 1; i <= 8; i += 1) {
    const cell = `T${i}`;
    if (seen.has(cell)) continue;
    const coords = coordMap.get(cell);
    if (!coords) continue;
    const flipped: [number, number, number] = [
      coords[0] ^ flip[0],
      coords[1] ^ flip[1],
      coords[2] ^ flip[2],
    ];
    const partner = reverseMap.get(flipped.join(','));
    if (partner && partner !== cell) {
      seen.add(cell);
      seen.add(partner);
      pairs.push(`(${cell},${partner})`);
    }
  }
  return pairs.join('');
}

export function verifyCandidateEquivariance(candidates: RelationCandidate[]) {
  const relMap = new Map<string, RelationLabel>();
  for (const c of candidates) {
    relMap.set(`${c.source}->${c.target}`, c.relation);
  }

  let equivariantMatched = 0;
  let ruleMatched = 0;
  let centerStabilizerExact = true;
  let nonCenterTrivialStabilizerExact = true;

  for (const c of candidates) {
    if (ruleLabel(c.source, c.target) === c.relation) {
      ruleMatched += 1;
    }

    let allGMatch = true;
    const stabilizers: string[] = [];

    for (const g of ALL_Z2_CUBE_ELEMENTS) {
      const mapped = applyCandidateGroupElement(c.source, c.target, g);
      if (mapped.source === c.source && mapped.target === c.target) {
        stabilizers.push(`${g.phi}${g.mu}${g.iota}`);
      }
      const mappedRel = relMap.get(`${mapped.source}->${mapped.target}`);
      if (mappedRel !== c.relation) {
        allGMatch = false;
      }
    }

    if (allGMatch) {
      equivariantMatched += 1;
    }

    const sParsed = parseNodeId(c.source);
    const tParsed = parseNodeId(c.target);
    const sorted = [...stabilizers].sort().join(',');
    const isCenterPair =
      sParsed.triad === tParsed.triad &&
      sParsed.pos === 1 &&
      tParsed.pos === 1 &&
      sParsed.phase !== tParsed.phase;
    const isLateralMirrorPair =
      sParsed.triad === tParsed.triad &&
      sParsed.pos !== 1 &&
      sParsed.pos + tParsed.pos === 2 &&
      sParsed.phase !== tParsed.phase;
    const isSamePhaseWingPair =
      sParsed.triad === tParsed.triad &&
      sParsed.pos !== 1 &&
      sParsed.pos + tParsed.pos === 2 &&
      sParsed.phase === tParsed.phase;
    const isSameWingCrossPhasePair =
      sParsed.triad === tParsed.triad &&
      sParsed.pos !== 1 &&
      sParsed.pos === tParsed.pos &&
      sParsed.phase !== tParsed.phase;

    if (isCenterPair) {
      if (sorted !== '000,010,101,111') {
        centerStabilizerExact = false;
      }
    } else if (isLateralMirrorPair) {
      if (sorted !== '000,111') {
        nonCenterTrivialStabilizerExact = false;
      }
    } else if (isSamePhaseWingPair) {
      if (sorted !== '000,011') {
        nonCenterTrivialStabilizerExact = false;
      }
    } else if (isSameWingCrossPhasePair) {
      if (sorted !== '000,101') {
        nonCenterTrivialStabilizerExact = false;
      }
    } else if (sorted !== '000') {
      nonCenterTrivialStabilizerExact = false;
    }
  }

  return {
    equivariantMatched,
    equivariantTotal: candidates.length,
    ruleMatched,
    ruleTotal: candidates.length,
    centerStabilizerExact,
    nonCenterTrivialStabilizerExact,
  };
}

export function runT0T4VerificationProtocol(params: {
  spec: IomSpec;
  artifacts: GeneratedArtifacts;
  tesseract: TesseractModel;
  core: TcaauCoreDocument;
  c1CorePass1Hash?: string;
  c1CorePass2Hash?: string;
  annotations?: AnnotationsPayload;
  ruleReference?: Record<string, { rule_label: string; notes: string }>;
}): T0T4ProtocolReport {
  const { spec, artifacts, tesseract, core } = params;

  // --- T0: Reconteo combinatorio y torsor (Z2)^3 ---
  const candidates = artifacts.relationCandidates;
  const relMap = new Map<string, RelationLabel>();
  for (const c of candidates) {
    relMap.set(`${c.source}->${c.target}`, c.relation);
  }
  const zeroSelfLoops = candidates.every((c) => c.source !== c.target);
  const mirrorSymmetric = candidates
    .filter((c) => c.relation === 'mirrorOf')
    .every((c) => relMap.get(`${c.target}->${c.source}`) === 'mirrorOf');
  const createsSymmetric = candidates
    .filter((c) => c.relation === 'creates')
    .every((c) => relMap.get(`${c.target}->${c.source}`) === 'creates');

  const lateralSet = new Set<string>();
  const centerSet = new Set<string>();
  for (const c of candidates) {
    if (c.relation !== 'mirrorOf') continue;
    const key = [c.source, c.target].sort().join('<->');
    const s = parseNodeId(c.source);
    const t = parseNodeId(c.target);
    if (s.pos === 1 && t.pos === 1) {
      centerSet.add(key);
    } else {
      lateralSet.add(key);
    }
  }

  const nodeLabelMap = new Map(artifacts.nodes.map((n) => [n.node_id, n.label]));
  let directUniverseVacuumLinks = 0;
  let createsMediatedCount = 0;
  for (const c of candidates) {
    if (c.relation !== 'creates') continue;
    createsMediatedCount += 1;
    const ls = nodeLabelMap.get(c.source);
    const lt = nodeLabelMap.get(c.target);
    if (
      (ls === 'Universo' && lt === 'Vacío') ||
      (ls === 'Vacío' && lt === 'Universo')
    ) {
      directUniverseVacuumLinks += 1;
    }
  }

  const coordsList = core.combinatorial_inventory.tesseract_group.coordinates_z2_3 ?? [];
  const coordMap = new Map<string, [0 | 1, 0 | 1, 0 | 1]>(
    coordsList.map((entry) => [entry.cell, entry.coordinates])
  );
  const reverseCoordMap = new Map<string, string>(
    coordsList.map((entry) => [entry.coordinates.join(','), entry.cell])
  );

  const generatorFlipBySymbol: Record<string, [0 | 1, 0 | 1, 0 | 1]> = {
    'σ': [1, 0, 0],
    'τ': [0, 1, 0],
    'ρ': [0, 0, 1],
  };

  const generatorChecks: GeneratorPairingCheck[] =
    core.combinatorial_inventory.tesseract_group.generators.map((gen) => {
      const flip = generatorFlipBySymbol[gen.symbol] ?? [0, 0, 0];
      const expectedMap = parsePairingString(gen.pairing);
      const computedPairing = formatPairingFromFlip(coordMap, reverseCoordMap, flip);
      const computedMap = parsePairingString(computedPairing);
      const matches =
        expectedMap.size === 8 &&
        computedMap.size === 8 &&
        [...expectedMap.entries()].every(([k, v]) => computedMap.get(k) === v);
      return {
        symbol: gen.symbol,
        coordinateFlip: flip,
        expectedPairing: gen.pairing,
        computedPairing,
        matches,
      };
    });

  // Check free & transitive action of (Z2)^3 on T1..T8 coordinates
  let z2CubeFreeAndTransitive =
    coordsList.length === 8 &&
    reverseCoordMap.size === 8 &&
    coordMap.get('T1')?.join(',') === '0,0,0' &&
    generatorChecks.length === 3 &&
    generatorChecks.every((gc) => gc.matches);

  if (z2CubeFreeAndTransitive) {
    for (const startCell of coordMap.keys()) {
      const startCoord = coordMap.get(startCell)!;
      const reached = new Set<string>();
      for (const bit0 of [0, 1] as const) {
        for (const bit1 of [0, 1] as const) {
          for (const bit2 of [0, 1] as const) {
            const targetKey = `${startCoord[0] ^ bit0},${startCoord[1] ^ bit1},${startCoord[2] ^ bit2}`;
            const targetCell = reverseCoordMap.get(targetKey);
            if (!targetCell) {
              z2CubeFreeAndTransitive = false;
            } else {
              reached.add(targetCell);
              if (
                (bit0 !== 0 || bit1 !== 0 || bit2 !== 0) &&
                targetCell === startCell
              ) {
                z2CubeFreeAndTransitive = false;
              }
            }
          }
        }
      }
      if (reached.size !== 8) {
        z2CubeFreeAndTransitive = false;
      }
    }
  }

  // Antipodal pairs [T1,T5], [T2,T6], [T3,T7], [T4,T8] correspond exactly to generator σ = +(1,0,0)
  const antipodalPairs = core.combinatorial_inventory.tesseract_group.antipodal_pairs;
  const z2CubeAntipodalMatchesSigma =
    antipodalPairs.length === 4 &&
    antipodalPairs.every(([a, b]) => {
      const ca = coordMap.get(a);
      const cb = coordMap.get(b);
      return Boolean(
        ca &&
          cb &&
          (ca[0] ^ 1) === cb[0] &&
          ca[1] === cb[1] &&
          ca[2] === cb[2]
      );
    });

  const t0Passed =
    artifacts.counts.nodes === 78 &&
    artifacts.counts.triads === 13 &&
    artifacts.counts.totalCandidates === 390 &&
    artifacts.counts.mirrorDirected === 78 &&
    artifacts.counts.createsDirected === 104 &&
    artifacts.counts.noneDirected === 208 &&
    zeroSelfLoops &&
    mirrorSymmetric &&
    createsSymmetric &&
    lateralSet.size === 26 &&
    centerSet.size === 13 &&
    directUniverseVacuumLinks === 0 &&
    createsMediatedCount === 104 &&
    z2CubeFreeAndTransitive &&
    z2CubeAntipodalMatchesSigma;

  // --- T1: Trazabilidad C-1 ---
  const inventorySnapshot = {
    nodes: artifacts.nodes,
    vectorSteps: artifacts.vectorSteps,
    relationCandidates: artifacts.relationCandidates,
    expandedCategories: artifacts.expandedCategories,
    counts: artifacts.counts,
  };
  const withFakeDigests = {
    ...inventorySnapshot,
    pass1Hash: 'deadbeef'.repeat(8),
    pass2Hash: 'cafebabe'.repeat(8),
    c1Pass1Hash: '12345678'.repeat(8),
    signature: 'external-ignored',
  };
  const r4HashClean = sha256C1Hex(inventorySnapshot, {
    discreteIntegersOnly: true,
    excludeDigestFields: true,
  }).hash;
  const r4HashWithDigests = sha256C1Hex(withFakeDigests, {
    discreteIntegersOnly: true,
    excludeDigestFields: true,
  }).hash;
  const r4DigestExclusionInvariant =
    r4HashClean === r4HashWithDigests &&
    r4HashClean === artifacts.fixedPoint.c1Pass1Hash;

  const nfcSample = sha256C1Hex(
    { spec: spec.title.normalize('NFC'), triads: spec.triads.adv[0] },
    { discreteIntegersOnly: true }
  ).hash;
  const nfdSample = sha256C1Hex(
    { spec: spec.title.normalize('NFD'), triads: spec.triads.adv[0].map((s) => s.normalize('NFD')) },
    { discreteIntegersOnly: true }
  ).hash;
  const nfcNfdEquivalent = nfcSample === nfdSample;

  const mutatedCandidates = candidates.map((c, idx) =>
    idx === 0 ? { ...c, relation: c.relation === 'none' ? 'creates' : 'none' } : c
  );
  const mutatedHash = sha256C1Hex(
    {
      ...inventorySnapshot,
      relationCandidates: mutatedCandidates,
    },
    { discreteIntegersOnly: true, excludeDigestFields: true }
  ).hash;
  const negativeControlMutationDetected = mutatedHash !== artifacts.fixedPoint.c1Pass1Hash;

  const c1CorePass1Hash = params.c1CorePass1Hash ?? sha256C1Hex(core, { excludeDigestFields: true }).hash;
  const c1CorePass2Hash = params.c1CorePass2Hash ?? sha256C1Hex(core, { excludeDigestFields: true }).hash;
  const c1CoreIdempotent = c1CorePass1Hash === c1CorePass2Hash;

  const t1Passed =
    artifacts.fixedPoint.c1Idempotent &&
    c1CoreIdempotent &&
    r4DigestExclusionInvariant &&
    nfcNfdEquivalent &&
    negativeControlMutationDetected;

  // --- T2: Equivariancia ⟨φ, μ, ι⟩ ≅ (Z2)^3 y control negativo ---
  const nominalEq = verifyCandidateEquivariance(candidates);
  // Select an asymmetric edge with trivial stabilizer {e} (orbit size 8, e.g. creates P0 -> P1)
  const fullOrbitIdx = candidates.findIndex((c) => {
    const s = parseNodeId(c.source);
    const t = parseNodeId(c.target);
    return c.relation === 'creates' && s.pos !== 1 && t.pos === 1;
  });
  const targetIdx = fullOrbitIdx >= 0 ? fullOrbitIdx : 0;
  const originalRel = candidates[targetIdx].relation;
  const corruptedRel: RelationLabel = originalRel === 'none' ? 'creates' : 'none';
  const corruptedCandidates = candidates.map((c, idx) =>
    idx === targetIdx ? { ...c, relation: corruptedRel } : c
  );
  const corruptedEq = verifyCandidateEquivariance(corruptedCandidates);
  const negRuleMatched = corruptedEq.ruleMatched;
  const negEquivMatched = corruptedEq.equivariantMatched;
  const negativeControlDetected =
    negRuleMatched === 389 &&
    negEquivMatched === 382 &&
    nominalEq.equivariantMatched === 390 &&
    nominalEq.ruleMatched === 390;

  const t2Passed =
    nominalEq.equivariantMatched === 390 &&
    nominalEq.ruleMatched === 390 &&
    nominalEq.centerStabilizerExact &&
    nominalEq.nonCenterTrivialStabilizerExact &&
    negativeControlDetected;

  // --- T3: Acuerdo inter-anotador Fleiss κ ---
  let kappa = core.external_resonances_and_borders.audit_digests.fleiss_kappa;
  let itemsScored = core.external_resonances_and_borders.audit_digests.kappa_items;
  let annotatorsCount = core.external_resonances_and_borders.audit_digests.kappa_annotators.length;
  let majorityAgreementRate = 0;

  if (params.annotations && params.ruleReference) {
    const evalReport = scoreIndependentEval(params.annotations, params.ruleReference);
    if (evalReport.fleiss_kappa !== null) {
      kappa = evalReport.fleiss_kappa;
    } else {
      const ratings: EvalLabel[][] = params.annotations.items.map((item) =>
        params.annotations!.annotators.map((a) => item.annotations[a] as EvalLabel)
      );
      const rawK = fleissKappa(ratings, ['none', 'mirrorOf', 'creates', 'unsure']);
      if (rawK !== null) kappa = Number(rawK.toFixed(4));
    }
    itemsScored = evalReport.n_pairs_in_kappa;
    annotatorsCount = evalReport.kappa_annotators.length;
    majorityAgreementRate = evalReport.posthoc_agreement_with_rule_reference ?? 0;
  }

  const t3Passed =
    kappa >= 0.61 &&
    Math.abs(kappa - 0.6871) < 0.001 &&
    itemsScored === 14 &&
    annotatorsCount === 3;

  // --- T4: Invariantes del diagrama bilateral IO de las dos líneas ---
  const tlv = tesseract.twoLinesDiagram.verification;
  const t4Passed =
    tlv.cellsCount === 16 &&
    tlv.sidesCount === 32 &&
    tlv.continuaCount === 16 &&
    tlv.superpuestaCount === 16 &&
    tlv.forwardDirCount === 16 &&
    tlv.backwardDirCount === 16 &&
    tlv.rectaRowCount === 8 &&
    tlv.bucleRowCount === 8 &&
    tlv.allLabelsExactlyFourTimes &&
    tlv.rowOppositesExact &&
    tlv.carriersFixedSenseExact &&
    tlv.domainsFixedLineAndStyleExact &&
    tlv.colSwapHExact &&
    tlv.espejoExact &&
    tlv.reflejoSeparatorsExact &&
    tlv.carrierOrbitsExact &&
    tlv.domainOrbitsExact &&
    tlv.cubeDualAlignmentExact &&
    tlv.arrowPlacementAlternationExact &&
    tlv.colorCodingExact &&
    !tlv.mictlanPresent &&
    tlv.verified;

  return {
    t0: {
      id: 'T0',
      status: 'VERIFICADO [V]',
      passed: t0Passed,
      nodesCount: artifacts.counts.nodes,
      triadsCount: artifacts.counts.triads,
      candidatesTotal: artifacts.counts.totalCandidates,
      mirrorDirected: artifacts.counts.mirrorDirected,
      createsDirected: artifacts.counts.createsDirected,
      noneDirected: artifacts.counts.noneDirected,
      zeroSelfLoops,
      mirrorSymmetric,
      createsSymmetric,
      unorderedMirrorTotal: lateralSet.size + centerSet.size,
      lateralMirrorPairs: lateralSet.size,
      centerMirrorPairs: centerSet.size,
      theorem3AllMediated: directUniverseVacuumLinks === 0 && createsMediatedCount === 104,
      directUniverseVacuumLinks,
      configCount: coordsList.length,
      antipodalPairsCount: antipodalPairs.length,
      z2CubeFreeAndTransitive,
      z2CubeAntipodalMatchesSigma,
      generatorChecks,
    },
    t1: {
      id: 'T1',
      status: 'REPORTADO [R] · C-1 VERIFICADO',
      passed: t1Passed,
      c1Idempotent: artifacts.fixedPoint.c1Idempotent,
      c1CoreIdempotent,
      c1InventoryPass1Hash: artifacts.fixedPoint.c1Pass1Hash,
      c1InventoryPass2Hash: artifacts.fixedPoint.c1Pass2Hash,
      legacyPass1Hash: artifacts.fixedPoint.pass1Hash,
      c1CorePass1Hash,
      r4DigestExclusionInvariant,
      nfcNfdEquivalent,
      negativeControlMutationDetected,
      r10Note:
        'Anclaje R-10: legacyPass1Hash (a58d6c8e...) corresponde al JSON.stringify(buildOnce(spec)); C-1 usa JCS+NFC+exclusión R-4; 78c241d0... figura como referente histórico externo no corroborado.',
    },
    t2: {
      id: 'T2',
      status: 'ESTRUCTURAL [V] · TASAS [R]',
      passed: t2Passed,
      equivariantMatched: nominalEq.equivariantMatched,
      equivariantTotal: nominalEq.equivariantTotal,
      ruleMatched: nominalEq.ruleMatched,
      ruleTotal: nominalEq.ruleTotal,
      centerStabilizerExact: nominalEq.centerStabilizerExact,
      nonCenterTrivialStabilizerExact: nominalEq.nonCenterTrivialStabilizerExact,
      negativeControlCorruptedEdge: `${candidates[targetIdx].source} -> ${candidates[targetIdx].target} (${originalRel} -> ${corruptedRel})`,
      negativeControlRuleMatched: negRuleMatched,
      negativeControlEquivariantMatched: negEquivMatched,
      negativeControlOrbitBrokenSize: nominalEq.equivariantMatched - negEquivMatched,
      negativeControlDetected,
    },
    t3: {
      id: 'T3',
      status: 'REPORTADO [R]',
      passed: t3Passed,
      fleissKappa: kappa,
      threshold: 0.61,
      itemsScored,
      annotatorsCount,
      majorityAgreementRate,
    },
    t4: {
      id: 'T4',
      status: 'VERIFICADO [V]',
      passed: t4Passed,
      cellsCount: tlv.cellsCount,
      sidesCount: tlv.sidesCount,
      continuaCount: tlv.continuaCount,
      superpuestaCount: tlv.superpuestaCount,
      forwardDirCount: tlv.forwardDirCount,
      backwardDirCount: tlv.backwardDirCount,
      rectaRowCount: tlv.rectaRowCount,
      bucleRowCount: tlv.bucleRowCount,
      allLabelsExactlyFourTimes: tlv.allLabelsExactlyFourTimes,
      rowOppositesExact: tlv.rowOppositesExact,
      carriersFixedSenseExact: tlv.carriersFixedSenseExact,
      domainsFixedLineAndStyleExact: tlv.domainsFixedLineAndStyleExact,
      colSwapHExact: tlv.colSwapHExact,
      espejoExact: tlv.espejoExact,
      reflejoSeparatorsExact: tlv.reflejoSeparatorsExact,
      carrierOrbitsExact: tlv.carrierOrbitsExact,
      domainOrbitsExact: tlv.domainOrbitsExact,
      cubeDualAlignmentExact: tlv.cubeDualAlignmentExact,
      arrowPlacementAlternationExact: tlv.arrowPlacementAlternationExact,
      colorCodingExact: tlv.colorCodingExact,
      mictlanAbsent: !tlv.mictlanPresent,
    },
    allPassed: t0Passed && t1Passed && t2Passed && t3Passed && t4Passed,
  };
}
