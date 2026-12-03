import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluatePairRule, isValidNodeId, parseNodeId, ruleLabel } from './formalRules';

test('parseNodeId descompone identificadores canónicos T##_phase_P#', () => {
  const parsed = parseNodeId('T01_adv_P0');
  assert.deepEqual(parsed, { triad: 1, phase: 'adv', pos: 0 });

  const parsedRet = parseNodeId('T13_ret_P2');
  assert.deepEqual(parsedRet, { triad: 13, phase: 'ret', pos: 2 });
});

test('parseNodeId rechaza identificadores malformados con error descriptivo', () => {
  for (const bad of ['', 'T00_adv_P0', 'T14_ret_P0', 'T1_adv_P0', 'T01_adv_P3', 'T01_mid_P0', 'T01_adv_Px', 'T01_adv']) {
    assert.throws(() => parseNodeId(bad), /Formato esperado/);
  }
});

test('isValidNodeId acepta solo identificadores canónicos', () => {
  assert.equal(isValidNodeId('T01_adv_P0'), true);
  assert.equal(isValidNodeId('T13_ret_P2'), true);
  assert.equal(isValidNodeId('T00_adv_P0'), false);
  assert.equal(isValidNodeId('T14_adv_P0'), false);
  assert.equal(isValidNodeId('T01_adv_P3'), false);
  assert.equal(isValidNodeId('../../server.ts'), false);
  assert.equal(isValidNodeId(''), false);
});

test('ruleLabel clasifica mirrorOf en posición espejada con fase opuesta', () => {
  assert.equal(ruleLabel('T01_adv_P0', 'T01_ret_P2'), 'mirrorOf');
  assert.equal(ruleLabel('T01_ret_P2', 'T01_adv_P0'), 'mirrorOf');
  assert.equal(ruleLabel('T07_adv_P1', 'T07_ret_P1'), 'mirrorOf');
});

test('ruleLabel clasifica creates en transición lateral → centro y simétrica', () => {
  assert.equal(ruleLabel('T01_adv_P0', 'T01_ret_P1'), 'creates');
  assert.equal(ruleLabel('T01_adv_P2', 'T01_ret_P1'), 'creates');
  assert.equal(ruleLabel('T01_ret_P1', 'T01_adv_P0'), 'creates');
  assert.equal(ruleLabel('T01_ret_P1', 'T01_adv_P2'), 'creates');
});

test('ruleLabel devuelve none fuera de la tríada o en la misma fase', () => {
  assert.equal(ruleLabel('T01_adv_P0', 'T02_ret_P2'), 'none');
  assert.equal(ruleLabel('T01_adv_P0', 'T01_adv_P2'), 'none');
  assert.equal(ruleLabel('T01_adv_P1', 'T02_ret_P1'), 'none');
});

test('evaluatePairRule informa la explicación por cada rama de la regla', () => {
  const mirror = evaluatePairRule('T01_adv_P0', 'T01_ret_P2');
  assert.equal(mirror.relation, 'mirrorOf');
  assert.equal(mirror.sameTriad, true);
  assert.equal(mirror.oppositePhase, true);
  assert.equal(mirror.mirrorPositional, true);
  assert.match(mirror.explanation, /isMirrorRel verdadero/);

  const creates = evaluatePairRule('T01_adv_P0', 'T01_ret_P1');
  assert.equal(creates.relation, 'creates');
  assert.match(creates.explanation, /isCreatesRel verdadero/);

  const cross = evaluatePairRule('T01_adv_P0', 'T02_ret_P2');
  assert.equal(cross.relation, 'none');
  assert.match(cross.explanation, /sameTriad falso/);

  const samePhase = evaluatePairRule('T01_adv_P0', 'T01_adv_P2');
  assert.equal(samePhase.relation, 'none');
  assert.match(samePhase.explanation, /oppositePhase falso/);
});

test('evaluatePairRule rechaza identificadores malformados en lugar de devolver resultados NaN', () => {
  assert.throws(() => evaluatePairRule('malformed', 'T01_ret_P2'), /invalido/);
});
