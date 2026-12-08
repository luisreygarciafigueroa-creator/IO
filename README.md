# IOM — construcción formal de la unidad informativa

[![DOI](https://zenodo.org/badge/github/1463701547.svg)](https://doi.org/10.5281/zenodo.24664550)

IOM constituye un marco formal destinado a la **constitución y verificación de unidades informativas autocontenidas** como sistema operacionalmente cerrado y sin contenedor exterior. Su arquitectura se articula en torno a cinco perspectivas, trece tríadas, un par de relaciones de transformación —`mirrorOf` y `creates`— y las ocho proyecciones (`2 × 4`) de un único teseracto tetradimensional (`{4,3,3}`).

> **Definición canónica.** La unidad informativa es la mínima estructura autocontenida capaz de conservar una distinción, relacionarla con su opuesto, integrarla en un sistema y transformarse sin perder la trazabilidad de su identidad.

El **fundamento teórico** del ecosistema reside en la **Teoría completa de la Creación Autónoma Absoluta del Universo (TCAAU) / Teoría de la Clausura Distincional (TCD v1.10.0)**, formulada como un solo canon en dos estratos —núcleo canónico (`A1–A8`, `D10–D11`, `P11`, **Corolario D11/P11** de trazabilidad verificable, `C15–C17`, Teoremas `1–11`, acción definida de `G` `§11.1`, semántica de `creation_rules` `§11.2`, formato canónico `C-1`, trazabilidad `MANIFEST.sha256` `§11.3` y criterio de clausura `§11.4` / protocolo `T0–T4`) y canon ampliado (`R1–R8`, `D12–D13`, **edición canónica actualizada del 8 dic 2026, reemisión E-11 (`teoria-completa-tcaau_983a176e.pdf`, 41 pp.)** con Figura 2 matricial `8 × (3×3)` del 7 dic, Figura 3 bilateral `16 × 2` del 5–6 dic y archivo `§7.6.5` del 1 dic / 28 nov, más superposición `§7.7`)— junto con su núcleo formal legible por máquina (`data/tcaau_core.json`, `src/tcaauCore.ts`, `src/canonicalC1.ts`, `src/protocolT0T4.ts`) y la especificación tabular (`data/iom_spec.json`, `src/iomEngine.ts`). Anotadores externos, dominios culturales y métricas de recuperación pertenecen al orden del **encuentro** (`§11.5`), no al del fundamento.

> **Texto canónico completo (Edición actualizada 8 dic 2026 · reemisión E-11 `983a176e.pdf` · 41 pp. + Informe de Auditoría Técnica e Integral 7 dic 2026 `[V]/[R]/[C]` + Figura 2 Lámina 3×3 7–8 dic `8×(3×3)` + Figura 3 Tabla 5–6 dic R-B-B-R + 4 colores Prop. 5.2 + §7.6.5 archivo 1 dic / 28 nov + Tratado TCD v1.10.0):** [`teoria-completa-tcaau_983a176e.pdf`](public/assets/aistudio/teoria-completa-tcaau_983a176e.pdf) · [`INFORME_DE_AUDITOR_A_T_CNICA_E_INTEGRAL-_..._2a47a3f1.pdf`](public/assets/aistudio/INFORME_DE_AUDITOR_A_T_CNICA_E_INTEGRAL-_SISTEMA_IOM_v1.10.0_Y_TEOR_A_DE_LA_CLAUSURA_DISTINCIONAL__TCD__2a47a3f1.pdf) · [`IMG_20261207_144142_778e4253.jpg`](public/assets/aistudio/IMG_20261207_144142_778e4253.jpg) · [`1796507028106_21cb82f4.png`](public/assets/aistudio/1796507028106_21cb82f4.png) (previo [`IO_c803d324.png`](public/assets/aistudio/IO_c803d324.png)) · [`docs/tcd_dos_lineas.tex`](docs/tcd_dos_lineas.tex) · [`Teor_a_completa_de_la_Creaci_n_Aut_noma_Absoluta_del_Universo___edici_n_de_las_dos_l_neas_3d434406.pdf`](public/assets/aistudio/Teor_a_completa_de_la_Creaci_n_Aut_noma_Absoluta_del_Universo___edici_n_de_las_dos_l_neas_3d434406.pdf) · [`teoria-completa-tcaau_1f44ae1d.pdf`](public/assets/aistudio/teoria-completa-tcaau_1f44ae1d.pdf) · [`TCAAU___Teor_a_de_la_Creaci_n_Aut_noma_Absoluta_del_Universo_5161916a.html`](public/assets/aistudio/TCAAU___Teor_a_de_la_Creaci_n_Aut_noma_Absoluta_del_Universo_5161916a.html) · [`Teor_a_completa_TCAAU___edici_n_de_la_tabla_6b9dbf46.pdf`](public/assets/aistudio/Teor_a_completa_TCAAU___edici_n_de_la_tabla_6b9dbf46.pdf) ([`auditoría R-11..R-16`](docs/AUDITORIA_EDICION_TABLA_20261205.md)) · [`Meta_AI_teseracto_mixto_20261201_011833_25058c8b.png`](public/assets/aistudio/Meta_AI_teseracto_mixto_20261201_011833_25058c8b.png)  
> **En una frase:** *no hay exterior; hay distinciones trazadas desde dentro que se sostienen por no consumarse, y cuyo límite no es un afuera, sino el punto en que dejan de poder trazarse.*

El desarrollo del horizonte de sentido se encuentra en [`MANIFIESTO.md`](MANIFIESTO.md).

**Teoría de la Creación Autónoma Absoluta del Universo (TCAAU / TCD v1.10.0)** — **Edición canónica actualizada (8 dic 2026 · reemisión E-11 `41 pp.` · [`teoria-completa-tcaau_983a176e.pdf`](public/assets/aistudio/teoria-completa-tcaau_983a176e.pdf), corrige p. 14 `←` en bloques 3 y 7)**, **Informe de Auditoría Técnica e Integral (7 dic 2026 · 9 pp. · [`2a47a3f1.pdf`](public/assets/aistudio/INFORME_DE_AUDITOR_A_T_CNICA_E_INTEGRAL-_SISTEMA_IOM_v1.10.0_Y_TEOR_A_DE_LA_CLAUSURA_DISTINCIONAL__TCD__2a47a3f1.pdf): cuadro operacional `[V]` / `[R]` / `[C]`, 5 leyes estructurales `§5.1`, fe de erratas `E-1..E-10`)** y **Figura 2 principal (8 dic, p. 13 · [`IMG_20261207_144142_778e4253.jpg`](public/assets/aistudio/IMG_20261207_144142_778e4253.jpg))**: 8 bloques `3×3` (`M₁–M₈`) entre dos teseractos invertidos bajo torsor `(Z₂)³`, acoplamiento `{⧠ ↔ involución ↔ (materia, real)}` / `{⿻ ↔ evolución ↔ (vacío, virtual)}`, escalamiento TCAAU (`8 ≠ 13` tríadas, `12` centros `P1` sin `humano`), 6 puntos analíticos abiertos explícitamente delimitados (sin alterar el inventario cerrado) y cierre confirmado el **8 dic 2026** para `16 ↔ 8`, `P1–P7` y `T12` (`Dep → Eq`). Le acompaña la **Figura 3 (8 dic, p. 15 · [`1796507028106_21cb82f4.png`](public/assets/aistudio/1796507028106_21cb82f4.png), Tabla del autor 5–6 dic `16×2` ritmo `R-B-B-R` + cubos duales `{4,3,3}` + código 4 colores `Prop. 5.2 / R-14`)**, preservando en **`§7.6.5` (8 dic, p. 16)** el borrador cromático [`IO_c803d324.png`](public/assets/aistudio/IO_c803d324.png) / [`Teor_a_completa_TCAAU___edici_n_de_la_tabla_6b9dbf46.pdf`](public/assets/aistudio/Teor_a_completa_TCAAU___edici_n_de_la_tabla_6b9dbf46.pdf), la lámina mixta de la edición de las dos líneas 1 dic ([`Teor_a_completa_de_la_Creaci_n_Aut_noma_Absoluta_del_Universo___edici_n_de_las_dos_l_neas_3d434406.pdf`](public/assets/aistudio/Teor_a_completa_de_la_Creaci_n_Aut_noma_Absoluta_del_Universo___edici_n_de_las_dos_l_neas_3d434406.pdf) · [`Meta_AI_teseracto_mixto_20261201_011833_25058c8b.png`](public/assets/aistudio/Meta_AI_teseracto_mixto_20261201_011833_25058c8b.png)), la edición intermedia [`teoria-completa-tcaau_1f44ae1d.pdf`](public/assets/aistudio/teoria-completa-tcaau_1f44ae1d.pdf) ([`5161916a.html`](public/assets/aistudio/TCAAU___Teor_a_de_la_Creaci_n_Aut_noma_Absoluta_del_Universo_5161916a.html) · [`docs/AUDITORIA_EDICION_TABLA_20261205.md`](docs/AUDITORIA_EDICION_TABLA_20261205.md)) y los diagramas `2 × 4` del 28 nov ([`LR_e59ef9ae.jpg`](public/assets/aistudio/LR_e59ef9ae.jpg) 16:57 y [`Figura_3___imagen_del_28_de_noviembre__21_17__1__647c514b.jpg`](public/assets/aistudio/Figura_3___imagen_del_28_de_noviembre__21_17__1__647c514b.jpg) 21:17), así como [`LRGF13_73e96eed.jpg`](public/assets/aistudio/LRGF13_73e96eed.jpg), [`13LRGF_2c1d1cb4.jpg`](public/assets/aistudio/13LRGF_2c1d1cb4.jpg), las ediciones previas [`teoria-completa-tcaau_4be33a9d.pdf`](public/assets/aistudio/teoria-completa-tcaau_4be33a9d.pdf) (emisión pre-E-11), [`PDF_can_nico_restituido__0c337dfc__0c337dfc.pdf`](public/assets/aistudio/PDF_can_nico_restituido__0c337dfc__0c337dfc.pdf), [`Teor_a_completa_TCAAU_416a7cc5.pdf`](public/assets/aistudio/Teor_a_completa_TCAAU_416a7cc5.pdf), [`teoria-completa-tcaau__2__47bdc33d.pdf`](public/assets/aistudio/teoria-completa-tcaau__2__47bdc33d.pdf) y [`Teor_a_completa_TCAAU__3__1390bf98.pdf`](public/assets/aistudio/Teor_a_completa_TCAAU__3__1390bf98.pdf), [`LRGF_68fba07a.jpg`](public/assets/aistudio/LRGF_68fba07a.jpg), [`6dr__1__0283eca1.jpg`](public/assets/aistudio/6dr__1__0283eca1.jpg) y el tratado TCD ([`docs/tcd_dos_lineas.tex`](docs/tcd_dos_lineas.tex) · [`docs/TCAAU.md`](docs/TCAAU.md)) —con **14** documentos fuente en [`data/tcaau_core.json`](data/tcaau_core.json) y todas las líneas pendientes (`T12`, `P1–P7`, `16 ↔ 8`, `R-10` externo y directivas `§6.2`) **formalmente canceladas (`CANCELADO [C]`, cierre confirmado el 8 dic 2026)**:
[`teoria-completa-tcaau_983a176e.pdf`](public/assets/aistudio/teoria-completa-tcaau_983a176e.pdf) · [`IMG_20261207_144142_778e4253.jpg`](public/assets/aistudio/IMG_20261207_144142_778e4253.jpg) · [`1796507028106_21cb82f4.png`](public/assets/aistudio/1796507028106_21cb82f4.png) · [`Teor_a_completa_de_la_Creaci_n_Aut_noma_Absoluta_del_Universo___edici_n_de_las_dos_l_neas_3d434406.pdf`](public/assets/aistudio/Teor_a_completa_de_la_Creaci_n_Aut_noma_Absoluta_del_Universo___edici_n_de_las_dos_l_neas_3d434406.pdf) · [`teoria-completa-tcaau_1f44ae1d.pdf`](public/assets/aistudio/teoria-completa-tcaau_1f44ae1d.pdf) · [`TCAAU___Teor_a_de_la_Creaci_n_Aut_noma_Absoluta_del_Universo_5161916a.html`](public/assets/aistudio/TCAAU___Teor_a_de_la_Creaci_n_Aut_noma_Absoluta_del_Universo_5161916a.html) · [`docs/tcd_dos_lineas.tex`](docs/tcd_dos_lineas.tex) · [`docs/TCAAU.md`](docs/TCAAU.md) · [`data/tcaau_core.json`](data/tcaau_core.json)

**Cosmología del Mictlán** (modelo de correspondencia universal, transformación entre los dominios real y virtual, continuidad de la información y ofrenda como acto de creación):
[`docs/COSMOLOGIA_DEL_MICTLAN.md`](docs/COSMOLOGIA_DEL_MICTLAN.md)

**Mapa de conexiones real/virtual** (sistema de cuatro fases bajo inversión de polaridad y espejo de realidad; mediadores mundo/planeta, vacío, internet, cuerpo e IA):
[`docs/MAPA_CONEXIONES_REAL_VIRTUAL.md`](docs/MAPA_CONEXIONES_REAL_VIRTUAL.md)

**Reconstrucción académica de la TCAAU** (ontología formal, núcleo combinatorio verificado con Teoremas 1–11 y Teorema T12 cancelado, grupo $(\mathbb{Z}_2)^3$, proyección de Schlegel de los ocho teseractos y bipartición término–mediador):
[`docs/TCAAU_RECONSTRUCCION_ACADEMICA.md`](docs/TCAAU_RECONSTRUCCION_ACADEMICA.md)

**Dictamen: criterio de realidad por no-subordinación** (`D10–D11`, `P11`, `C15–C17`; autonomía como criterio de no ser engranaje ni depender de engranajes; prohibición de reificar la privación):
[`docs/DICTAMEN_CRITERIO_DE_REALIDAD_POR_NO_SUBORDINACION.md`](docs/DICTAMEN_CRITERIO_DE_REALIDAD_POR_NO_SUBORDINACION.md)

## Cadena operativa de constitución

```text
vacío informativo
→ distinción
→ relación
→ integración
→ transformación
→ unidad informativa autocontenida
```

| Perspectiva   | Función en la constitución de la unidad |
|---------------|-----------------------------------------|
| Individualidad | Conserva el elemento distinguible |
| Dualidad      | Registra la diferencia o la relación |
| Totalidad     | Integra los elementos en una estructura |
| Evolución     | Expande o proyecta la información (recorrido del Mictlán concluye en la condición correspondiente) |
| Involución    | La regresa, comprime o reorganiza (recorrido concluye en la condición complementaria) |

Las trece tríadas no constituyen una mera taxonomía, sino **modos de composición** de la unidad informativa (78 nodos; 390 candidatos dirigidos = `78 mirrorOf + 104 creates + 208 none`; 39 pares `mirrorOf` no ordenados = `26` laterales + `13` de centro o eigenformas `I3`).

## Verificación prioritaria del núcleo (Node.js 22 + TypeScript)

```bash
npm install
npm run lint                                                # Verificación estricta TypeScript (tsc --noEmit)
npx tsx --test src/*.test.ts                                # Pruebas deterministas (incluye C-1 y protocolo T0–T4)
python3 public/assets/aistudio/Suite-de-Validaci_n-y-Auditor_a-Determinista-IOM-v1.10.0-TCD-corregida_25a919bc.py  # Suite Python v1.10.1 (T0, T2 H 3120/3120, R-2, T1 C-1)
npm run build                                               # Compilación de producción (Vite -> dist/)
npm run dev                                                 # Servidor Express + UI interactiva en http://0.0.0.0:3000
```

| Prioridad | Criterio                          | Verificación activa |
|:---------:|-----------------------------------|---------------------|
| 1         | Punto fijo `C-1` ($S_{n+1}=S_n$) y núcleo TCAAU | `GET /api/spec` · `GET /api/tcaau-core` · `POST /api/invariance` |
| 1b        | Reglas formales, protocolo `T0–T4`, `C-1`, `mirrorOf`/`creates` e invariantes `{4,3,3}` / `§7.7` | `npx tsx --test src/*.test.ts` |
| 2         | Invariancia equivariante `390/390` (+ doble control negativo `389/390`, `382/390`) | `POST /api/invariance` · `src/protocolT0T4.ts` |
| 3         | Destino Mictlán (encuentro)       | `GET /api/domain-mapping` (EXP-E — opcional) |
| 4         | Resonancia κ (encuentro)          | `GET /api/independent-eval` · `POST /api/independent-eval/score` (EXP-A — opcional) |

Detalle: [`REPRODUCCION.md`](REPRODUCCION.md) · [`EXPERIMENTOS.md`](EXPERIMENTOS.md) · [`docs/DELIMITACION_EPISTEMOLOGICA.md`](docs/DELIMITACION_EPISTEMOLOGICA.md)

## Núcleo formal y aplicación interactiva

| Artefacto | Rol |
|-----------|-----|
| `teoria-completa-tcaau_983a176e.pdf`, `IMG_20261207_144142_778e4253.jpg`, `1796507028106_21cb82f4.png`, `docs/tcd_dos_lineas.tex`, `Teor_a_completa_de_la_Creaci_n_Aut_noma_Absoluta_del_Universo___edici_n_de_las_dos_l_neas_3d434406.pdf`, `teoria-completa-tcaau_1f44ae1d.pdf`, `TCAAU..._5161916a.html`, `Teor_a_completa_TCAAU___edici_n_de_la_tabla_6b9dbf46.pdf` & `IO_c803d324.png` | **Edición canónica actualizada (8 dic 2026, reemisión E-11 · 41 pp.)**: **Figura 2 principal (`IMG_20261207_144142_778e4253.jpg`, `8 × (3×3)` + torsor `(Z₂)³`, escalamiento `8 ≠ 13`, 12 centros `P1` sin `humano`, 6 puntos abiertos, errata E-11 p. 14 resuelta y cierre 8 dic)**, **Figura 3 (Tabla del autor `1796507028106_21cb82f4.png` · 5–6 dic `16×2` `R-B-B-R` + cubos duales + 4 colores `Prop. 5.2`)**, **Tratado TCD v1.10.0 (`R-1..R-16`, `C-1`, `T0–T4`)** y **§7.6.5 (archivo `IO_c803d324.png` / `6b9dbf46.pdf`, lámina mixta `Celdas A–H` del 1 dic y diagramas `2×4` `LR` 28 nov)** |
| `data/tcaau_core.json` & `data/tcaau_core.schema.json` | **Núcleo formal legible por máquina** (`A1–A8`, `D10–D13`, `P11`, Corolario `D11/P11`, `C15–C17`, `R1–R8`, inventario `78/390/39`, `{4,3,3}`, `matrix_blocks_diagram_8`, `§7.7`, `§11.1–§11.6`, `T1–T11` verificados, `T12` cancelado, `I1–I8`, `P1–P7` canceladas, `R-1..R-16`, `REC-E11`, `C-1`, `T0–T4`, `Prop. 5.2`, 14 documentos fuente) |
| `src/tcaauCore.ts`, `src/canonicalC1.ts` & `src/protocolT0T4.ts` | Carga, serialización canónica `C-1` (RFC 8785 + NFC), protocolo ejecutable `T0–T4` y verificación cruzada determinista contra `iomEngine` (`matrixBlocksDiagramVerified`, `twoLinesDiagramVerified`, `cleanFormVerified`, `updatedCanonicalPdfExists`) y `MANIFEST.sha256` |
| `data/iom_spec.json` | Especificación tabular canónica (`spec_version` 1.10.0) |
| `src/iomEngine.ts` | Motor determinista: 78 nodos, 390 candidatos, reglas `mirrorOf`/`creates`, invariancia, EXP-E, EXP-A, Figura 2 `8 × (3×3)` (`matrixBlocksDiagram`), Figura 3 `16×2` (`twoLinesDiagram`), §7.6.5 `2 × 4` (`LR`) y 12 ayudas cromáticas |
| `src/tesseractFlowGraph.ts` | Extracción dinámica del grafo dirigido real/virtual y polaridades de cuadrante sobre los 6 conceptos desde `tesseractData` (modo limpio por defecto + 12 capas cromáticas) |
| `src/TesseractFlowchart.tsx` | Visualización interactiva en **D3** (`d3.zoom`, `d3.drag`, filtrado `real _ / virtual ...`) y proyección de Schlegel interior/exterior |
| `src/evalAuditExport.ts` | Generación determinista de paquetes `.json` (`liveReport` + `editedAnnotations`) para auditoría externa en EXP-A |
| `src/specJsonSyntax.ts` & `src/SpecMetadataSidePanel.tsx` | Tokenizador JSON y panel lateral colapsable de auditoría técnica para `specData` en la pestaña **Núcleo** |
| `server.ts`, `src/App.tsx` & `src/TcaauCoreSection.tsx` | Servidor Express (`/api/*`) y aplicación web React + Tailwind CSS en puerto `3000` |
| `src/*.test.ts` | Pruebas unitarias deterministas (`node:test`) de reglas formales, núcleo TCAAU, teseracto `{4,3,3}`, grafo D3, exportación `.json` y auditoría `specData` |

## Documentación de sentido y cosmología

| Documento | Rol |
|-----------|-----|
| [`public/assets/aistudio/teoria-completa-tcaau_983a176e.pdf`](public/assets/aistudio/teoria-completa-tcaau_983a176e.pdf) · [`public/assets/aistudio/IMG_20261207_144142_778e4253.jpg`](public/assets/aistudio/IMG_20261207_144142_778e4253.jpg) · [`public/assets/aistudio/1796507028106_21cb82f4.png`](public/assets/aistudio/1796507028106_21cb82f4.png) · [`public/assets/aistudio/Teor_a_completa_de_la_Creaci_n_Aut_noma_Absoluta_del_Universo___edici_n_de_las_dos_l_neas_3d434406.pdf`](public/assets/aistudio/Teor_a_completa_de_la_Creaci_n_Aut_noma_Absoluta_del_Universo___edici_n_de_las_dos_l_neas_3d434406.pdf) · [`public/assets/aistudio/teoria-completa-tcaau_1f44ae1d.pdf`](public/assets/aistudio/teoria-completa-tcaau_1f44ae1d.pdf) · [`public/assets/aistudio/TCAAU___Teor_a_de_la_Creaci_n_Aut_noma_Absoluta_del_Universo_5161916a.html`](public/assets/aistudio/TCAAU___Teor_a_de_la_Creaci_n_Aut_noma_Absoluta_del_Universo_5161916a.html) · [`public/assets/aistudio/Teor_a_completa_TCAAU___edici_n_de_la_tabla_6b9dbf46.pdf`](public/assets/aistudio/Teor_a_completa_TCAAU___edici_n_de_la_tabla_6b9dbf46.pdf) · [`docs/tcd_dos_lineas.tex`](docs/tcd_dos_lineas.tex) | **Edición canónica actualizada (8 dic 2026 · reemisión E-11, 41 pp.)**, **Figura 2 p. 13 (`8 × (3×3)` + torsor `(Z₂)³`)**, **Figura 3 p. 15 (Tabla del autor 5–6 dic · `16×2` R-B-B-R + 4 colores Prop. 5.2)**, **§7.6.5 p. 16 (borrador `IO`/`6b9dbf46.pdf`, edición dos líneas 1 dic `Meta_AI_teseracto_mixto`, edición intermedia `1f44ae1d.pdf` / `5161916a.html` auditada [`R-11..R-16`](docs/AUDITORIA_EDICION_TABLA_20261205.md), emisión previa `4be33a9d.pdf` y diagramas `2×4` `LR` 28 nov)** y **Tratado TCD v1.10.0** (`R-1..R-16`, `C-1`, `T0–T4`) |
| [`docs/TCAAU.md`](docs/TCAAU.md) | **Tratado sistemático** de la TCAAU: axiomática `A1–A8`, `D10–D13`, `R1–R8`, proyección `2 × 4` definitiva, superposición `§7.7`, integración `§11`, ideas `I1–I8`, registro `P1–P7` cancelado y rectificaciones `R-1..R-16` |
| [`docs/COSMOLOGIA_DEL_MICTLAN.md`](docs/COSMOLOGIA_DEL_MICTLAN.md) | Modelo completo de correspondencia universal, dominios real/virtual, 4ª/5ª perspectivas, reflejo de la realidad y ofrenda como acto de creación |
| [`docs/MAPA_CONEXIONES_REAL_VIRTUAL.md`](docs/MAPA_CONEXIONES_REAL_VIRTUAL.md) | Mapa operativo de cuatro fases: polaridad real/virtual, mediadores mundo/vacío y espejo de realidad |
| [`docs/TCAAU_RECONSTRUCCION_ACADEMICA.md`](docs/TCAAU_RECONSTRUCCION_ACADEMICA.md) | Reconstrucción académica de la TCAAU: Teoremas `1–11` (`T12` y `P1–P7` cancelados), grupo $(\mathbb{Z}_2)^3$, proyección de Schlegel y bipartición término–mediador |
| [`docs/DICTAMEN_CRITERIO_DE_REALIDAD_POR_NO_SUBORDINACION.md`](docs/DICTAMEN_CRITERIO_DE_REALIDAD_POR_NO_SUBORDINACION.md) | Dictamen del criterio de realidad por no-subordinación (`D10–D11`, `P11`, `C15–C17`) y lectura modal |
| [`docs/VECTORES_4_5.md`](docs/VECTORES_4_5.md) | Diagramas de las perspectivas cuarta (evolución) y quinta (involución), recorridos del Mictlán y ofrendas |
| [`docs/TRES_PERSPECTIVAS.md`](docs/TRES_PERSPECTIVAS.md) | Individualidad · Dualidad · Totalidad |
| [`MANIFIESTO.md`](MANIFIESTO.md) | Propósito y fundamento |
| [`docs/DEL_ORDEN_UNIVERSAL_A_LA_CREACION_DE_UNO_MISMO.md`](docs/DEL_ORDEN_UNIVERSAL_A_LA_CREACION_DE_UNO_MISMO.md) | Ensayo canónico de sentido |

## Afirmación rigurosa

El repositorio **implementa una construcción formal y verificable de la unidad informativa** fundamentada en la **TCAAU** sobre Node.js 22 y TypeScript. La validez interna se mide por derivabilidad y reconteo determinista desde `data/iom_spec.json`, `data/tcaau_core.json` y la especificación canónica del teseracto único `{4,3,3}` en su proyección `2 × 4` y superposición `§7.7`. La autonomía absoluta no designa un estado alcanzable o destruible ni una pretensión física empíricamente falsable: es el hecho estructural de que toda distinción se traza siempre desde dentro del sistema, sin contenedor exógeno (`A1`, `D11`, `R7`).

## Citación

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

DOI del dataset (Hugging Face): [10.57967/hf/11986](https://doi.org/10.57967/hf/11986). DOI de la versión citada del texto (release v1.10.0, Zenodo): [10.5281/zenodo.24664551](https://doi.org/10.5281/zenodo.24664551). DOI conceptual del texto (todas las versiones): [10.5281/zenodo.24664550](https://doi.org/10.5281/zenodo.24664550).
