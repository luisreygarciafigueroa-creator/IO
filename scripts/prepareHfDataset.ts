import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const OUT = path.join(ROOT, 'dist_hf_dataset');

const FILES = [
  ['huggingface/dataset-card.md', 'README.md'],
  ['datasets/triad_nodes.csv', 'data/triad_nodes.csv'],
  ['datasets/relation_candidates.csv', 'data/relation_candidates.csv'],
  ['datasets/vector_steps.csv', 'data/vector_steps.csv'],
  ['datasets/independent_eval/instrument/pairs.csv', 'data/independent_eval/pairs.csv'],
  ['datasets/independent_eval/annotations.json', 'data/independent_eval/annotations.json'],
  ['datasets/independent_eval/rule_reference.json', 'data/independent_eval/rule_reference.json'],
  ['datasets/GENERATED_FROM.json', 'GENERATED_FROM.json'],
];

fs.rmSync(OUT, { recursive: true, force: true });
for (const [srcRel, outRel] of FILES) {
  const dest = path.join(OUT, outRel);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(path.join(ROOT, srcRel), dest);
}

console.log(`dist_hf_dataset/ ensamblado: ${FILES.length} archivos`);
console.log('La subida NO reemplaza el layout anterior del repositorio remoto.');
console.log('Reemplazo completo (git):');
console.log('  git clone https://huggingface.co/datasets/Simple7up/iom-tcaau-core hf_repo');
console.log('  cd hf_repo && git rm -r triad_nodes.csv relation_candidates.csv vector_steps.csv independent_eval/');
console.log('  cp -r ../dist_hf_dataset/* .');
console.log('  git add -A && git commit -m "dataset: layout data/ con trazabilidad §11.3" && git push');
console.log('Alternativa: borrar el repo en Settings y recrearlo con:');
console.log('  huggingface-cli upload Simple7up/iom-tcaau-core dist_hf_dataset . --repo-type dataset');
