import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { sha256Hex } from './sha256';

test('sha256Hex reproduce los vectores de prueba oficiales de FIPS 180-4', () => {
  assert.equal(sha256Hex(''), 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855');
  assert.equal(sha256Hex('abc'), 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
  assert.equal(
    sha256Hex('abcdbcdecdefdefgefghfghighijhijkijkljklmklmnlmnomnopnopq'),
    '248d6a61d20638b8e5c026930c3e6039a33ce45964ff2167f6ecedd419db06c1'
  );
});

test('sha256Hex coincide con node:crypto en cadenas largas y multibyte', () => {
  const long = 'T01_adv_P0->T01_ret_P2:mirrorOf\n'.repeat(1000);
  assert.equal(sha256Hex(long), crypto.createHash('sha256').update(long).digest('hex'));

  const unicode = 'vacío ↔ universo ·mirrorOf· κ = 0,6871 🜁';
  assert.equal(sha256Hex(unicode), crypto.createHash('sha256').update(unicode, 'utf-8').digest('hex'));

  const surrogate = '𝕏'.repeat(5000);
  assert.equal(
    sha256Hex(surrogate),
    crypto.createHash('sha256').update(surrogate, 'utf-8').digest('hex')
  );
});
