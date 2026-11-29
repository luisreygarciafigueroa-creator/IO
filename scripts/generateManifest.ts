import { execSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const SELF = 'MANIFEST.sha256';

const tracked = execSync('git ls-files -z', { cwd: ROOT })
  .toString()
  .split('\0')
  .filter((f) => f.length > 0 && f !== SELF)
  .sort();

const lines = tracked.map((rel) => {
  const hash = crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT, rel))).digest('hex');
  return `${hash}  ./${rel}`;
});

fs.writeFileSync(path.join(ROOT, SELF), lines.join('\n') + '\n');
console.log(`${SELF} regenerado: ${lines.length} archivos`);
