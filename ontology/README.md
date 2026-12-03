# ontology/

> **Fundamento teórico:** **Teoría completa de la Creación Autónoma Absoluta del Universo (TCAAU / TCD v1.10.0)** — [`public/assets/aistudio/Teor_a_completa_de_la_Creaci_n_Aut_noma_Absoluta_del_Universo___edici_n_de_las_dos_l_neas_3d434406.pdf`](../public/assets/aistudio/Teor_a_completa_de_la_Creaci_n_Aut_noma_Absoluta_del_Universo___edici_n_de_las_dos_l_neas_3d434406.pdf) · [`docs/tcd_dos_lineas.tex`](../docs/tcd_dos_lineas.tex) · [`docs/TCAAU.md`](../docs/TCAAU.md) · Núcleo legible por máquina: [`data/tcaau_core.json`](../data/tcaau_core.json) (`src/tcaauCore.ts`). Las restricciones SHACL materializan la signatura de 78 nodos y las relaciones `mirrorOf` / `creates` sin alterar el núcleo combinatorio.

| Archivo | Rol |
|---------|-----|
| `io_shapes.ttl` | Restricciones SHACL canónicas; se versionan y verifican en `MANIFEST.sha256` |

## Verificación en Node.js 22 / TypeScript

La materialización OWL/RDF (`rdflib` / `pyshacl`) corresponde al entorno Python previo a la migración; el entorno activo verifica de manera determinista las mismas restricciones de `data/iom_spec.json` (`78` nodos, `390` candidatos, `39` pares `mirrorOf`, `C-1` y protocolo `T0–T4`) en TypeScript y regenera las huellas de trazabilidad mediante:

```bash
npm run lint
npx tsx --test src/*.test.ts
npm run manifest
sha256sum --check MANIFEST.sha256
```
