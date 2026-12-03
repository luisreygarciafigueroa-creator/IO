import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { hasPathTraversal, resolveExistingStaticAsset, resolveStaticAsset } from './assetPaths';

const ROOTS = ['/srv/iom/public', '/srv/iom/dist'];

test('resolveStaticAsset resuelve rutas de URL dentro de las raíces permitidas', () => {
  assert.equal(
    resolveStaticAsset(ROOTS, '/assets/aistudio/LRGF13_73e96eed.jpg'),
    path.resolve('/srv/iom/public/assets/aistudio/LRGF13_73e96eed.jpg')
  );
  assert.equal(
    resolveStaticAsset(['/srv/iom/dist'], '/index.html'),
    path.resolve('/srv/iom/dist/index.html')
  );
});

test('resolveStaticAsset rechaza cualquier segmento de path traversal', () => {
  assert.equal(resolveStaticAsset(ROOTS, '/../server.ts'), null);
  assert.equal(resolveStaticAsset(ROOTS, '/../../etc/passwd'), null);
  assert.equal(resolveStaticAsset(ROOTS, '/assets/../../server.ts'), null);
  assert.equal(resolveStaticAsset(ROOTS, '/assets/%2e%2e/package.json'), null);
  assert.equal(resolveStaticAsset(ROOTS, '/assets/%252e%252e/package.json'), null);
  assert.equal(resolveStaticAsset(ROOTS, '/assets/..\\package.json'), null);
  assert.equal(resolveStaticAsset(ROOTS, '/assets/%ZZ/package.json'), null);
  assert.equal(resolveStaticAsset(ROOTS, '/assets/aistudio/../secret.txt'), null);
  assert.equal(resolveStaticAsset(ROOTS, '/./server.ts'), null);
  assert.equal(hasPathTraversal('/assets/%2e%2e/package.json'), true);
  assert.equal(hasPathTraversal('/assets/aistudio/LR_e59ef9ae.jpg'), false);
});

test('resolveStaticAsset rechaza bytes nulos y entradas vacías', () => {
  assert.equal(resolveStaticAsset(ROOTS, ''), null);
  assert.equal(resolveStaticAsset(ROOTS, undefined), null);
  assert.equal(resolveStaticAsset(ROOTS, '/assets/\0/etc/passwd'), null);
});

test('resolveStaticAsset nunca devuelve la raíz ni rutas fuera de ella', () => {
  assert.equal(resolveStaticAsset(ROOTS, '/'), null);
  assert.equal(resolveStaticAsset(ROOTS, '/assets'), path.resolve('/srv/iom/public/assets'));
});

test('resolveExistingStaticAsset busca en dist cuando el bundle compilado no existe en public', () => {
  const existingFiles = new Set([
    path.resolve('/srv/iom/public/assets/aistudio/LR_e59ef9ae.jpg'),
    path.resolve('/srv/iom/dist/assets/index-CqiHzlD5.js'),
  ]);
  const isFile = (candidate: string) => existingFiles.has(candidate);

  assert.equal(
    resolveExistingStaticAsset(ROOTS, '/assets/index-CqiHzlD5.js', isFile),
    path.resolve('/srv/iom/dist/assets/index-CqiHzlD5.js')
  );
  assert.equal(
    resolveExistingStaticAsset(ROOTS, '/assets/aistudio/LR_e59ef9ae.jpg', isFile),
    path.resolve('/srv/iom/public/assets/aistudio/LR_e59ef9ae.jpg')
  );
  assert.equal(resolveExistingStaticAsset(ROOTS, '/assets/../server.ts', isFile), null);
  assert.equal(resolveExistingStaticAsset(ROOTS, '/assets/missing.js', isFile), null);
});
