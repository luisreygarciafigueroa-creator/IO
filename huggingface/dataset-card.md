---
license: mit
language:
  - es
pretty_name: IOM-TCAAU Core (78 nodes · 390 directed candidates · 39 mirrorOf pairs)
size_categories:
  - n<1K
tags:
  - formal-methods
  - graph
  - knowledge-representation
  - category-theory
  - tcaau
configs:
  - config_name: nodes
    data_files: data/triad_nodes.csv
  - config_name: relation_candidates
    data_files: data/relation_candidates.csv
  - config_name: vector_steps
    data_files: data/vector_steps.csv
  - config_name: independent_eval
    data_files:
      - data/independent_eval/pairs.csv
      - data/independent_eval/annotations.json
      - data/independent_eval/rule_reference.json
extra_gated: false
---

# IOM-TCAAU Core — núcleo combinatorio verificable

Dataset estructural del corpus **IOM v1.10.0** (esquema 1.1.0, fuente 2026-11-09) y su fundamento, la **Teoría completa de la Creación Autónoma Absoluta del Universo (TCAAU)** de Luis Rey García Figueroa. Contiene el núcleo combinatorio contable: 78 nodos (13 tríadas × 6), 390 candidatos dirigidos etiquetados (`mirrorOf` / `creates` / `none`) y 39 pares `mirrorOf` no ordenados (26 laterales + 13 de centro o eigenformas I3), junto con el instrumento y las anotaciones del protocolo de evaluación independiente (Fleiss' κ = 0.6871, 3 anotadores × 14 ítems).

## Origen y trazabilidad (§11.3)

- **Fuente canónica:** actualización matricial `8 × (3×3)` del 7 de diciembre de 2026 (`public/assets/aistudio/IMG_20261207_144142_778e4253.jpg`), texto completo edición de las dos líneas (1 de diciembre de 2026, 41 pp., `public/assets/aistudio/Teor_a_completa_de_la_Creaci_n_Aut_noma_Absoluta_del_Universo___edici_n_de_las_dos_l_neas_3d434406.pdf`), edición actualizada de la tabla (`teoria-completa-tcaau_1f44ae1d.pdf`, 6 dic 2026), sitio HTML compañero (`TCAAU___Teor_a_de_la_Creaci_n_Aut_noma_Absoluta_del_Universo_5161916a.html`), borrador cromático del 5 dic (`Teor_a_completa_TCAAU___edici_n_de_la_tabla_6b9dbf46.pdf`, dictamen `R-11..R-16` en `docs/AUDITORIA_EDICION_TABLA_20261205.md`) y tratado TCD v1.10.0 (`docs/tcd_dos_lineas.tex`, `R-1..R-16`) en el [repositorio IOM](https://github.com/luisreygarciafigueroa-creator/IO). Su **Figura 2 bilateral vigente** (`1796507028106_21cb82f4.png`, 5–6 dic 2026 `R-B-B-R` + cubos duales + código de 4 colores `Prop. 5.2`, preservando `IO_c803d324.png` y `Meta_AI_teseracto_mixto_20261201_011833_25058c8b.png`) se acompaña de la **Figura 3** (`LR_e59ef9ae.jpg`, p. 15, 28 nov 16:57).
- **Ediciones previas:** `PDF_can_nico_restituido__0c337dfc__0c337dfc.pdf`, `teoria-completa-tcaau__2__47bdc33d.pdf`, `Teor_a_completa_TCAAU_416a7cc5.pdf` y `Teor_a_completa_TCAAU__3__1390bf98.pdf` se conservan como historial en `§7.6.5` del corpus; **no** son la fuente primaria de este dataset.
- **Generación:** los CSV se derivan deterministamente de `data/iom_spec.json` por `src/iomEngine.ts` (ver `datasets/GENERATED_FROM.json`).
- **Manifiesto y formato `C-1`:** cada archivo del repositorio fuente lleva huella SHA-256 en `MANIFEST.sha256` y el núcleo satisface serialización canónica `C-1`; el CI los verifica junto al protocolo `T0–T4` en cada cambio. Cambiar una arista, un par o una regla altera la huella (A5 y D11 aplicados al propio documento).

## Estructura

| Config | Archivo | Contenido |
|---|---|---|
| `nodes` | `data/triad_nodes.csv` | 78 nodos: `node_id` (`T##_(adv\|ret)_P#`), tríada, fase, dirección, posición, perspectiva, etiqueta |
| `relation_candidates` | `data/relation_candidates.csv` | 390 candidatos dirigidos con etiqueta de relación: `78 mirrorOf + 104 creates + 208 none` |
| `vector_steps` | `data/vector_steps.csv` | 20 pasos de los vectores evolución/involución |
| `independent_eval` | `data/independent_eval/*` | Instrumento (14 pares), anotaciones ciegas de A1/A2/A3 y referencia de reglas |

## Verificación por terceros (I6/P3)

El reconteo es ejecutable sin exterior:

```bash
git clone https://github.com/luisreygarciafigueroa-creator/IO && cd IO
npm install
npx tsx --test src/*.test.ts                                    # 78/390/39, C-1, protocolo T0–T4, invariancia 390/390
sha256sum --check MANIFEST.sha256                               # trazabilidad §11.3
```

La aplicación interactiva (todo corre en el navegador del visitante): [Simple7up/iom-tcaau](https://huggingface.co/spaces/Simple7up/iom-tcaau).

## Delimitación epistemológica

- Los anotadores externos y el acuerdo κ pertenecen al orden del **encuentro** (§11.5), no al del fundamento.
- Las 21 categorías L0–L4 (I8/P7) **están fuera del canon** mientras no se demuestre que proyectan exhaustivamente las 13 tríadas.
- «Virtual» significa aquí el dominio complementario de IOM (desambiguación I5); no el sentido de Deleuze, Baudrillard ni física de partículas.

## Citación

**DOI del dataset (Hugging Face):** [10.57967/hf/11986](https://doi.org/10.57967/hf/11986) · **DOI del texto canónico (Zenodo, v1.10.0):** [10.5281/zenodo.24664551](https://doi.org/10.5281/zenodo.24664551) · **DOI de todas las versiones del texto (Zenodo):** [10.5281/zenodo.24664550](https://doi.org/10.5281/zenodo.24664550)

```bibtex
@misc{iomtcaau2026,
  author       = {Rey Garc{\'i}a Figueroa, Luis},
  title        = {Teor{\'i}a completa de la Creaci{\'o}n Aut{\'o}noma Absoluta del Universo (IOM v1.10.0)},
  year         = {2026},
  month        = {11},
  doi          = {10.57967/hf/11986},
  howpublished = {\url{https://huggingface.co/datasets/Simple7up/iom-tcaau-core}},
  note         = {Texto can{\'o}nico: edici{\'o}n restituida del 28 de noviembre de 2026 (DOI del release v1.10.0: 10.5281/zenodo.24664551)}
}
```

## Publicación y reemplazo del layout anterior

El repositorio `Simple7up/iom-tcaau-core` contiene una versión anterior con los CSV en la raíz y `independent_eval/` fuera de `data/`. La subida del nuevo layout **no elimina** los archivos antiguos: antes de publicar, hay que sustituir el contenido completo del repositorio remoto:

```bash
npm run hf:dataset            # ensambla dist_hf_dataset/ (8 archivos)

git clone https://huggingface.co/datasets/Simple7up/iom-tcaau-core hf_repo
cd hf_repo && git rm -r triad_nodes.csv relation_candidates.csv vector_steps.csv independent_eval/
cp -r ../dist_hf_dataset/* .
git add -A && git commit -m "dataset: layout data/ con trazabilidad §11.3" && git push
cd .. && rm -rf hf_repo
```

Alternativa equivalente: borrar el repositorio en [huggingface.co](https://huggingface.co/datasets/Simple7up/iom-tcaau-core/settings) y volver a crearlo con `huggingface-cli upload Simple7up/iom-tcaau-core dist_hf_dataset . --repo-type dataset`.

## Licencia

MIT — Copyright (c) 2026 Luis Rey García Figueroa (heredada del repositorio fuente).
