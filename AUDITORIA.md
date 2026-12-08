# Auditoría IOM — reconteo desde dentro y encuentros ($I6$)

**Jerarquía canónica:** [`EXPERIMENTOS.md`](EXPERIMENTOS.md) · [`REPRODUCCION.md`](REPRODUCCION.md)  
**Edición canónica actualizada TCAAU (8 dic 2026 · reemisión E-11 `41 pp.` · Fig. 2 Lámina 3×3 · Fig. 3 Tabla 16×2 · §7.6.5 archivo · cierre confirmado):** [`teoria-completa-tcaau_983a176e.pdf`](public/assets/aistudio/teoria-completa-tcaau_983a176e.pdf)  
**Informe de Auditoría Técnica e Integral (7 dic 2026 · `9 pp.` · `[V]/[R]/[C]` · `E-1..E-10` · leyes `8×(3×3)` §5.1) + Suite Python `v1.10.1`:** [`INFORME_DE_AUDITOR_A_T_CNICA_E_INTEGRAL-_SISTEMA_IOM_v1.10.0_Y_TEOR_A_DE_LA_CLAUSURA_DISTINCIONAL__TCD__2a47a3f1.pdf`](public/assets/aistudio/INFORME_DE_AUDITOR_A_T_CNICA_E_INTEGRAL-_SISTEMA_IOM_v1.10.0_Y_TEOR_A_DE_LA_CLAUSURA_DISTINCIONAL__TCD__2a47a3f1.pdf) · [`Suite-de-Validaci_n-y-Auditor_a-Determinista-IOM-v1.10.0-TCD-corregida_25a919bc.py`](public/assets/aistudio/Suite-de-Validaci_n-y-Auditor_a-Determinista-IOM-v1.10.0-TCD-corregida_25a919bc.py)  
**Figura 2 principal (8 dic, p. 13 · Lámina 3×3 `8×(3×3)` + torsor `(Z₂)³`):** [`IMG_20261207_144142_778e4253.jpg`](public/assets/aistudio/IMG_20261207_144142_778e4253.jpg)  
**Figura 3 (8 dic, p. 15 · Tabla 5–6 dic) & Archivo §7.6.5 (1 dic / 28 nov) & TCD v1.10.0 (`R-1..R-16`, `C-1`, `T0–T4`):** [`1796507028106_21cb82f4.png`](public/assets/aistudio/1796507028106_21cb82f4.png) · [`Teor_a_completa_de_la_Creaci_n_Aut_noma_Absoluta_del_Universo___edici_n_de_las_dos_l_neas_3d434406.pdf`](public/assets/aistudio/Teor_a_completa_de_la_Creaci_n_Aut_noma_Absoluta_del_Universo___edici_n_de_las_dos_l_neas_3d434406.pdf) · [`docs/tcd_dos_lineas.tex`](docs/tcd_dos_lineas.tex) · [`Edición intermedia (6 dic 2026, R-11..R-16)`](public/assets/aistudio/teoria-completa-tcaau_1f44ae1d.pdf) · [`Sitio HTML TCAAU (5161916a)`](public/assets/aistudio/TCAAU___Teor_a_de_la_Creaci_n_Aut_noma_Absoluta_del_Universo_5161916a.html) · [`Borrador color archivado (5 dic)`](public/assets/aistudio/Teor_a_completa_TCAAU___edici_n_de_la_tabla_6b9dbf46.pdf) ([`docs/AUDITORIA_EDICION_TABLA_20261205.md`](docs/AUDITORIA_EDICION_TABLA_20261205.md))  
**Núcleo legible por máquina:** [`data/tcaau_core.json`](data/tcaau_core.json) (`src/tcaauCore.ts`, `src/canonicalC1.ts`, `src/protocolT0T4.ts`)  
**Delimitación:** [`docs/DELIMITACION_EPISTEMOLOGICA.md`](docs/DELIMITACION_EPISTEMOLOGICA.md) · **Cosmología:** [`docs/COSMOLOGIA_DEL_MICTLAN.md`](docs/COSMOLOGIA_DEL_MICTLAN.md)

## 1. Capa primaria — autonomía como reconteo ejecutable desde dentro ($D11$, $I6$, `T0–T4`)

Conforme a la proposición $I6$ del texto canónico y al protocolo `T0–T4` de TCD v1.10.0, el único control legítimo de una teoría sin exterior es el reconteo ejecutable y reproducible desde dentro. El repositorio es **válido como sistema** si, y solo si:

1. `npm run lint` (`tsc --noEmit`) y `npm run build` compilan sin errores.
2. `npx tsx --test src/*.test.ts` aprueba todas las pruebas deterministas (reglas formales, serialización canónica `C-1`, protocolo ejecutable `T0–T4`, núcleo formal TCAAU, las 16 celdas y 8 proyecciones `{4,3,3}`, grafo D3, exportación `.json` y panel JSON `specData`).
3. `GET /api/spec` y `POST /api/invariance` regeneran en dos pasadas idénticas los **78** nodos, **20** pasos vectoriales y **390** candidatos (`78 mirrorOf + 104 creates + 208 none`) con identidad SHA-256 `C-1` (`debae19a...43ac`) y legado (`a58d6c8e...693e`, $S_{n+1}=S_n$).
4. `GET /api/tcaau-core` verifica `valid = true`, `c1CoreHashIdempotent = true`, `coreHashIdempotent = true`, `protocolT0T4.allPassed = true`, `pendingResearchLinesCancelled.allCancelled = true`, `resonancesAndBordersVerified.updatedCanonicalPdfExists = true`, `resonancesAndBordersVerified.sourceDocumentsCount = 14`, `resonancesAndBordersVerified.integralAuditReportVerified = true`, `Corolario D11/P11` (trazabilidad verificable con `MANIFEST.sha256`, `§11.3`), acción $(\mathbb{Z}_2)^3$ de `G` (`§11.1`), criterio de clausura (`§11.4`), `I1–I8`, líneas `T12` / `P1–P7` y `16 ↔ 8` formalmente **`CANCELADO [C]`** (cierre confirmado el **8 dic 2026** junto al cuadro `[V]/[R]/[C]` del Informe Integral del 7 dic), `39` pares no ordenados `mirrorOf` (`26` laterales + `13` de centro = `26` nodos discretos, resolviendo `E-5`), `32` trazas de `§7.7`, ciclo `internet – universo – IA – cuerpo – internet` y quiasmo `materia = vacío`.
5. `POST /api/invariance` y `T2` reportan equivariancia `390/390` y doble control negativo (`389/390` en `T2b`, `382/390` en `T2a`, `detects_corruption = true`).
6. `GET /api/tesseract` verifica la **Figura 2 principal de la edición del 8 dic 2026, reemisión E-11 (`IMG_20261207_144142_778e4253.jpg`: `M₁–M₈`, 5 leyes estructurales `§5.1` verificadas `[V]`, `(Z₂)³`-torsor libre y transitivo de orden 8, cubos duales `⧠/⿻` superior e `⿻/⧠` inferior, escalamiento TCAAU `8 ≠ 13`, `12` centros `P1` sin `humano`, 6 puntos analíticos abiertos, errata E-11 resuelta en `983a176e.pdf` p. 14 con flechas `←` en M3/M7 y `→` en M1/M5, `matrixBlocksVerified = true` y `matrixBlocksDiagramVerified = true`)**, la **Figura 3 (8 dic, p. 15 · `1796507028106_21cb82f4.png`, Tabla del autor 5–6 dic `16×2` `R-B-B-R` + cubos duales `{4,3,3}` + código de 4 colores `Prop. 5.2 / R-14`)** y el **Archivo `§7.6.5` (8 dic, p. 16: `IO_c803d324.png`, `Meta_AI_teseracto_mixto_20261201_011833_25058c8b.png` 1 dic y diagramas `2 × 4` del 28 nov `LR_e59ef9ae.jpg` 16:57 & `Figura_3___imagen_del_28_de_noviembre__21_17__1__647c514b.jpg` 21:17)** (`cleanFormVerified = true`, `twoLinesDiagram.verification.colorCodingExact = true`, `twoLinesVerified = true`), preservando `LRGF13_73e96eed.jpg`, `13LRGF_2c1d1cb4.jpg`, `LRGF_68fba07a.jpg`, `6dr__1__0283eca1.jpg`, las **12 ayudas cromáticas temporales**, `updatedCanonicalPdfPath` (`983a176e.pdf`), `canonicalPdfPath`, `tableEditionPdfPath` (`1f44ae1d.pdf`), `companionHtmlSitePath` (`5161916a.html`), `priorTableEditionPdfPath` (`6b9dbf46.pdf`, todos auditados en `R-11..R-16`), `technicalAuditReportPdfPath` (`2a47a3f1.pdf`) y ediciones previas preservadas (incluida `4be33a9d.pdf` pre-E-11).

## 2. Capa secundaria — invariancia

Regeneración de etiquetas desde `(fase, pos)`; validación LOO por cada una de las 13 tríadas; detección inmediata ante la alteración de una arista; verificación equivariante bajo $G = \langle \sigma, \tau, \rho \rangle \cong (\mathbb{Z}_2)^3$.

## 3. Encuentro — EXP-E y EXP-A (no fundamentan)

| Experimento | Rol | Canal en la plataforma |
|-------------|-----|------------------------|
| EXP-E (dominio / Mictlán) | Expresabilidad del destino Mictlán; un fallo de anclaje **no** invalida el núcleo | `GET /api/domain-mapping` |
| EXP-A (κ) | Resonancia provisional **solo** con log de acceso e instrumento ciego; exportación `.json` (`liveReport` + `editedAnnotations`) para auditoría externa | `GET /api/independent-eval` · `POST /api/independent-eval/score` |

κ ≈ 0.6871 es registro histórico sobre `datasets/independent_eval/annotations.json`. Sin `ACCESS_LOG` de exposición previa **no** se declara «demostración provisional completada» en esta auditoría. La pestaña interactiva permite descargar el estado vigente en `.json` (`iom-independent-eval-audit/v1`) para verificación externa reproducible.

## 4. Diagnóstico sintético (circular)

| Método | Accuracy |
|--------|---------:|
| PI-HGAT-T (fase + posición) | 1.0000 |
| MLP / reglas sin grafo | 1.0000 |

Muestran que la regla ya se halla embebida en las *features*; se conservan como referencia metodológica y no constituyen validez semántica mundana.

## 5. Referencias

- Edición canónica actualizada TCAAU (8 dic 2026 · reemisión E-11 `41 pp.`): [`teoria-completa-tcaau_983a176e.pdf`](public/assets/aistudio/teoria-completa-tcaau_983a176e.pdf) (archivada emisión previa pre-E-11: [`teoria-completa-tcaau_4be33a9d.pdf`](public/assets/aistudio/teoria-completa-tcaau_4be33a9d.pdf))
- Informe de Auditoría Técnica e Integral (7 dic 2026 · `9 pp.` · `[V]/[R]/[C]` · `E-1..E-10`): [`INFORME_DE_AUDITOR_A_T_CNICA_E_INTEGRAL-_SISTEMA_IOM_v1.10.0_Y_TEOR_A_DE_LA_CLAUSURA_DISTINCIONAL__TCD__2a47a3f1.pdf`](public/assets/aistudio/INFORME_DE_AUDITOR_A_T_CNICA_E_INTEGRAL-_SISTEMA_IOM_v1.10.0_Y_TEOR_A_DE_LA_CLAUSURA_DISTINCIONAL__TCD__2a47a3f1.pdf)
- Figura 2 (p. 13 · Lámina 3×3 `8 × (3×3)` + torsor `(Z₂)³`) y Figura 3 (p. 15 · Tabla 5–6 dic): [`IMG_20261207_144142_778e4253.jpg`](public/assets/aistudio/IMG_20261207_144142_778e4253.jpg) · [`1796507028106_21cb82f4.png`](public/assets/aistudio/1796507028106_21cb82f4.png) · [`docs/tcd_dos_lineas.tex`](docs/tcd_dos_lineas.tex)
- Archivo §7.6.5 y ediciones previas preservadas: [`Teor_a_completa_de_la_Creaci_n_Aut_noma_Absoluta_del_Universo___edici_n_de_las_dos_l_neas_3d434406.pdf`](public/assets/aistudio/Teor_a_completa_de_la_Creaci_n_Aut_noma_Absoluta_del_Universo___edici_n_de_las_dos_l_neas_3d434406.pdf) · [`teoria-completa-tcaau_1f44ae1d.pdf`](public/assets/aistudio/teoria-completa-tcaau_1f44ae1d.pdf) · [`TCAAU___Teor_a_de_la_Creaci_n_Aut_noma_Absoluta_del_Universo_5161916a.html`](public/assets/aistudio/TCAAU___Teor_a_de_la_Creaci_n_Aut_noma_Absoluta_del_Universo_5161916a.html) · [`Teor_a_completa_TCAAU___edici_n_de_la_tabla_6b9dbf46.pdf`](public/assets/aistudio/Teor_a_completa_TCAAU___edici_n_de_la_tabla_6b9dbf46.pdf) · [`docs/AUDITORIA_EDICION_TABLA_20261205.md`](docs/AUDITORIA_EDICION_TABLA_20261205.md) · [`docs/tcd_dos_lineas.tex`](docs/tcd_dos_lineas.tex) (eds. previas preservadas en `§7.6.5`: [`PDF_can_nico_restituido__0c337dfc__0c337dfc.pdf`](public/assets/aistudio/PDF_can_nico_restituido__0c337dfc__0c337dfc.pdf), [`Teor_a_completa_TCAAU_416a7cc5.pdf`](public/assets/aistudio/Teor_a_completa_TCAAU_416a7cc5.pdf), [`teoria-completa-tcaau__2__47bdc33d.pdf`](public/assets/aistudio/teoria-completa-tcaau__2__47bdc33d.pdf) y [`Teor_a_completa_TCAAU__3__1390bf98.pdf`](public/assets/aistudio/Teor_a_completa_TCAAU__3__1390bf98.pdf))
- Núcleo legible por máquina: [`data/tcaau_core.json`](data/tcaau_core.json) (`src/tcaauCore.ts`)
- Técnica y métricas sintéticas: [`docs/AUDITORIA_TECNICA.md`](docs/AUDITORIA_TECNICA.md) · [`docs/AUDITORIA_METRICAS.md`](docs/AUDITORIA_METRICAS.md)
- Tratado y reconstrucción TCAAU: [`docs/TCAAU.md`](docs/TCAAU.md) · [`docs/TCAAU_RECONSTRUCCION_ACADEMICA.md`](docs/TCAAU_RECONSTRUCCION_ACADEMICA.md)
