import test from 'node:test';
import assert from 'node:assert/strict';
import {
  validateIndependentEvalBody,
  validateInvarianceBody,
  validateQuizScoreBody,
  validateRuleCheckBody,
} from './apiValidation';

test('validateRuleCheckBody acepta pares válidos y rechaza entradas malformadas o fuera de rango', () => {
  const ok = validateRuleCheckBody({ source: 'T01_adv_P0', target: 'T01_ret_P2' });
  assert.equal(ok.ok, true);

  for (const bad of [
    null,
    undefined,
    [],
    { source: 'T00_adv_P0', target: 'T01_ret_P2' },
    { source: 'T14_adv_P0', target: 'T01_ret_P2' },
    { source: ['T01_adv_P0'], target: 'T01_ret_P2' },
    { source: 'T01_adv_P0' },
  ]) {
    assert.equal(validateRuleCheckBody(bad).ok, false);
  }
});

test('validateInvarianceBody valida rango entero 0..candidateCount-1', () => {
  assert.deepEqual(validateInvarianceBody(undefined, 390), {
    ok: true,
    corruptCandidateIndex: undefined,
  });
  assert.deepEqual(validateInvarianceBody({ corruptCandidateIndex: 0 }, 390), {
    ok: true,
    corruptCandidateIndex: 0,
  });
  assert.deepEqual(validateInvarianceBody({ corruptCandidateIndex: 389 }, 390), {
    ok: true,
    corruptCandidateIndex: 389,
  });

  for (const bad of [
    null,
    'str',
    { corruptCandidateIndex: -1 },
    { corruptCandidateIndex: 390 },
    { corruptCandidateIndex: 1.5 },
    { corruptCandidateIndex: Number.NaN },
    { corruptCandidateIndex: '0' },
  ]) {
    assert.equal(validateInvarianceBody(bad, 390).ok, false);
  }
});

test('validateIndependentEvalBody valida minAnnotators, etiquetas y rechaza claves peligrosas', () => {
  const ok = validateIndependentEvalBody(
    {
      minAnnotators: 3,
      annotations: {
        annotators: ['A1', 'A2', 'A3'],
        items: [{ id: 'NR01', annotations: { A1: 'none', A2: 'none', A3: null } }],
      },
    }
  );
  assert.equal(ok.ok, true);

  const badMin = validateIndependentEvalBody({ minAnnotators: 1 });
  assert.equal(badMin.ok, false);

  const badLabel = validateIndependentEvalBody({
    annotations: {
      annotators: ['A1', 'A2'],
      items: [{ id: 'NR01', annotations: { A1: 'invalid_rel', A2: 'none' } }],
    },
  });
  assert.equal(badLabel.ok, false);

  const protoPayload = JSON.parse(
    '{"annotations":{"annotators":["A1"],"items":[{"id":"NR01","annotations":{"__proto__":"none"}}]}}'
  );
  assert.equal(validateIndependentEvalBody(protoPayload).ok, false);
});

test('validateQuizScoreBody exige diccionario clave-valor de cadenas', () => {
  assert.deepEqual(validateQuizScoreBody({ answers: { Q1: 'b' } }), {
    ok: true,
    answers: { Q1: 'b' },
  });
  assert.equal(validateQuizScoreBody({ answers: ['b'] }).ok, false);
  assert.equal(validateQuizScoreBody({ answers: { Q1: 123 } }).ok, false);
  assert.equal(validateQuizScoreBody(null).ok, false);
});
