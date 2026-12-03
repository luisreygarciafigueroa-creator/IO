import assert from 'node:assert/strict';
import test from 'node:test';
import { canonicalizeC1, sha256C1Hex, stripDigestFields } from './canonicalC1.ts';

test('C-1 ordena claves por unidades de código UTF-16 sin espacios y preserva el orden de arreglos', () => {
  const input = {
    '𝕏': 1,
    b: [3, 1, 2],
    a: { z: 'dos', a: 'uno' },
    '\uE000': 'pua',
  };
  const c1 = canonicalizeC1(input, { discreteIntegersOnly: true });
  // 'a' (0x0061) < 'b' (0x0062) < '𝕏' (high surrogate 0xD835) < '\uE000' (0xE000)
  assert.equal(c1, '{"a":{"a":"uno","z":"dos"},"b":[3,1,2],"𝕏":1,"\uE000":"pua"}');
});

test('C-1 normaliza NFC en claves y valores de cadena', () => {
  const nfcObj = { 'vacío': 'evolución', regla: 'mediación' };
  const nfdObj = {
    ['vaci\u0301o']: 'evolucio\u0301n',
    regla: 'mediacio\u0301n',
  };
  const r1 = sha256C1Hex(nfcObj, { discreteIntegersOnly: true });
  const r2 = sha256C1Hex(nfdObj, { discreteIntegersOnly: true });
  assert.equal(r1.canonicalJson, r2.canonicalJson);
  assert.equal(r1.hash, r2.hash);
});

test('C-1 normaliza -0 a 0 y rechaza flotantes cuando discreteIntegersOnly=true', () => {
  assert.equal(canonicalizeC1({ zero: -0 }, { discreteIntegersOnly: true }), '{"zero":0}');
  assert.throws(
    () => canonicalizeC1({ kappa: 0.6871 }, { discreteIntegersOnly: true }),
    /enteros discretos/
  );
  assert.equal(
    canonicalizeC1({ kappa: 0.6871 }, { discreteIntegersOnly: false }),
    '{"kappa":0.6871}'
  );
  assert.throws(() => canonicalizeC1({ bad: Number.NaN }), /no finitos/);
});

test('C-1 cumple R-4 excluyendo pass1Hash/pass2Hash y huellas del payload hasheado', () => {
  const base = {
    nodes: 78,
    candidates: 390,
    nested: { label: 'Núcleo' },
  };
  const withDigests = {
    ...base,
    pass1Hash: 'aaaa'.repeat(16),
    pass2Hash: 'bbbb'.repeat(16),
    c1Pass1Hash: 'cccc'.repeat(16),
    signature: 'external',
    nested: { label: 'Núcleo', sha256: 'dddd'.repeat(16) },
  };
  const h1 = sha256C1Hex(base, { discreteIntegersOnly: true, excludeDigestFields: true });
  const h2 = sha256C1Hex(withDigests, { discreteIntegersOnly: true, excludeDigestFields: true });
  assert.equal(h1.canonicalJson, h2.canonicalJson);
  assert.equal(h1.hash, h2.hash);
  assert.deepEqual(stripDigestFields(withDigests), base);
});
