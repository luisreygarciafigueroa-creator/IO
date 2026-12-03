import { execSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const SELF = 'MANIFEST.sha256';

const EXCLUDED_DIRS = new Set([
  '.git',
  'node_modules',
  'dist',
  'dist_hf_dataset',
  '.playwright-cli',
  '.aistudio',
]);

function walkWorkspace(dir: string, baseRel = ''): string[] {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const results: string[] = [];
  for (const entry of entries) {
    const rel = baseRel ? `${baseRel}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      if (EXCLUDED_DIRS.has(entry.name)) continue;
      results.push(...walkWorkspace(path.join(dir, entry.name), rel));
    } else if (entry.isFile()) {
      if (rel === SELF || entry.name === '.DS_Store') continue;
      results.push(rel);
    }
  }
  return results;
}

let tracked: string[];
try {
  tracked = execSync('git ls-files -z', { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'] })
    .toString()
    .split('\0')
    .filter((f) => f.length > 0 && f !== SELF)
    .sort();
} catch {
  tracked = walkWorkspace(ROOT).sort();
}

const lines = tracked.map((rel) => {
  const hash = crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT, rel))).digest('hex');
  return `${hash}  ./${rel}`;
});

fs.writeFileSync(path.join(ROOT, SELF), lines.join('\n') + '\n');
console.log(`${SELF} regenerado: ${lines.length} archivos`);
