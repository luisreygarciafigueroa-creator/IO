import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildTesseractModel,
  generateArtifacts,
  loadIndependentEvalData,
  loadSpec,
} from './iomEngine.ts';
import {
  applyCandidateGroupElement,
  runT0T4VerificationProtocol,
  verifyCandidateEquivariance,
} from './protocolT0T4.ts';
import { loadTcaauCore } from './tcaauCore.ts';

test('Protocolo T0-T4 verifica en vivo inventario, C-1, equivariancia (Z2)^3, kappa y 16 celdas', () => {
  const spec = loadSpec();
  const artifacts = generateArtifacts(spec);
  const tesseract = buildTesseractModel();
  const core = loadTcaauCore();
  const { annotations, ruleReference } = loadIndependentEvalData();

  const report = runT0T4VerificationProtocol({
    spec,
    artifacts,
    tesseract,
    core,
    annotations,
    ruleReference,
  });

  assert.equal(report.t0.passed, true);
  assert.equal(report.t0.nodesCount, 78);
  assert.equal(report.t0.candidatesTotal, 390);
  assert.equal(report.t0.z2CubeFreeAndTransitive, true);
  assert.equal(report.t0.z2CubeAntipodalMatchesSigma, true);
  assert.equal(report.t0.generatorChecks.every((g) => g.matches), true);

  assert.equal(report.t1.passed, true);
  assert.equal(report.t1.c1Idempotent, true);
  assert.equal(report.t1.r4DigestExclusionInvariant, true);
  assert.equal(report.t1.nfcNfdEquivalent, true);
  assert.equal(report.t1.negativeControlMutationDetected, true);

  assert.equal(report.t2.passed, true);
  assert.equal(report.t2.equivariantMatched, 390);
  assert.equal(report.t2.ruleMatched, 390);
  assert.equal(report.t2.centerStabilizerExact, true);
  assert.equal(report.t2.nonCenterTrivialStabilizerExact, true);
  assert.equal(report.t2.negativeControlRuleMatched, 389);
  assert.equal(report.t2.negativeControlEquivariantMatched, 382);
  assert.equal(report.t2.negativeControlOrbitBrokenSize, 8);

  assert.equal(report.t3.passed, true);
  assert.equal(report.t3.fleissKappa, 0.6871);
  assert.equal(report.t3.itemsScored, 14);
  assert.equal(report.t3.annotatorsCount, 3);

  assert.equal(report.t4.passed, true);
  assert.equal(report.t4.cellsCount, 16);
  assert.equal(report.t4.sidesCount, 32);
  assert.equal(report.t4.continuaCount, 16);
  assert.equal(report.t4.superpuestaCount, 16);
  assert.equal(report.t4.rowOppositesExact, true);
  assert.equal(report.t4.carriersFixedSenseExact, true);
  assert.equal(report.t4.domainsFixedLineAndStyleExact, true);
  assert.equal(report.t4.carrierOrbitsExact, true);
  assert.equal(report.t4.domainOrbitsExact, true);
  assert.equal(report.t4.cubeDualAlignmentExact, true);
  assert.equal(report.t4.arrowPlacementAlternationExact, true);
  assert.equal(report.t4.colorCodingExact, true);
  assert.equal(report.t4.mictlanAbsent, true);

  assert.equal(report.allPassed, true);
});

test('Acción ⟨φ, μ, ι⟩ sobre candidatos fija exactamente los pares de centro bajo φι', () => {
  const mappedCenter = applyCandidateGroupElement('T01_adv_P1', 'T01_ret_P1', {
    phi: 1,
    mu: 0,
    iota: 1,
  });
  assert.deepEqual(mappedCenter, { source: 'T01_adv_P1', target: 'T01_ret_P1' });

  const eq = verifyCandidateEquivariance(generateArtifacts().relationCandidates);
  assert.equal(eq.equivariantMatched, 390);
  assert.equal(eq.centerStabilizerExact, true);
});
