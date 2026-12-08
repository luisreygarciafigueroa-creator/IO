# Reproducción

**Runtime:** Node.js 22 (`npm`) con servidor Express + Vite/React + D3 en TypeScript (`puerto 3000`, host `0.0.0.0`).  
**Especificaciones fuente:** `data/iom_spec.json` (`spec_version` `1.10.0`) y núcleo TCAAU `data/tcaau_core.json` (esquema `data/tcaau_core.schema.json`, edición canónica actualizada del 8 dic 2026, reemisión E-11 `public/assets/aistudio/teoria-completa-tcaau_983a176e.pdf` [41 pp.], Figura 2 p. 13 Lámina 3×3 `public/assets/aistudio/IMG_20261207_144142_778e4253.jpg`, Figura 3 p. 15 Tabla 5–6 dic `public/assets/aistudio/1796507028106_21cb82f4.png`, archivo `§7.6.5` p. 16 con la edición de las dos líneas `3d434406.pdf`, edición intermedia `teoria-completa-tcaau_1f44ae1d.pdf` / `5161916a.html`, borrador cromático `6b9dbf46.pdf`, auditoría `docs/AUDITORIA_EDICION_TABLA_20261205.md` y tratado `docs/tcd_dos_lineas.tex` con rectificaciones `R-1..R-16`).

## Arranque, pruebas y compilación

```bash
npm install
npm run lint                                                                                   # Verificación estricta de tipos TypeScript (tsc --noEmit)
npx tsx --test src/*.test.ts                                                                   # Pruebas unitarias deterministas (incluye C-1 y protocolo T0–T4)
python3 public/assets/aistudio/Suite-de-Validaci_n-y-Auditor_a-Determinista-IOM-v1.10.0-TCD-corregida_25a919bc.py  # Suite Python v1.10.1 (T0/T3, T2 H 3120/3120, R-2, C-1 doble pasada)
npm run build                                                                                  # Compila el cliente React/Vite en dist/
npm run dev                                                                                    # Inicia servidor Express + Vite en http://0.0.0.0:3000
npm start                                                                                      # Sirve la aplicación compilada en producción (node server.ts)
```

## Núcleo verificado en TypeScript (`src/iomEngine.ts`, `src/tcaauCore.ts` y `src/tesseractFlowGraph.ts`)

La lógica estructural del repositorio se ejecuta de forma determinista y sin estado externo a partir de `data/iom_spec.json` y `data/tcaau_core.json`:

1. **Punto fijo idempotente `C-1` ($S_{n+1} = S_n$):** `GET /api/spec` y `POST /api/invariance` generan en dos pasadas los **78** nodos (`13 × 2 × 3`), **20** pasos vectoriales (`4 × 5`), **21** categorías expandidas y **390** candidatos dirigidos (`78 mirrorOf + 104 creates + 208 none = 390`), verificando igualdad SHA-256 `C-1` (`src/canonicalC1.ts`, `debae19a...43ac`) e igualdad heredada (`a58d6c8e...693e`) entre pasadas; la pestaña **Núcleo & 13 Tríadas** incluye un panel lateral colapsable (`src/SpecMetadataSidePanel.tsx`) con los metadatos completos de `specData` en JSON coloreado para auditoría técnica.
2. **Núcleo formal TCAAU y protocolo `T0–T4` (`GET /api/tcaau-core`):** `verifyTcaauCore()` (`src/tcaauCore.ts`) y `runT0T4VerificationProtocol()` (`src/protocolT0T4.ts`) contrastan `data/tcaau_core.json` contra el motor vivo, `scoreIndependentEval()` y `MANIFEST.sha256` verificando axiomas `A1–A8`, proposiciones `R1–R8`, definiciones `D10–D13`, Corolario `D11/P11`, la acción $(\mathbb{Z}_2)^3$ de `G` (`§11.1`), la integración del sitio (`§§11.2–11.6`), `39` pares `mirrorOf`, `32` trazas de `§7.7`, equivariancia `390/390`, doble control negativo (`389/390` y `382/390`), las rectificaciones `R-1..R-16` (`updatedCanonicalPdfExists = true`, `sourceDocumentsCount = 14`, `tableEditionPdfExists = true`, `priorTableEditionPdfExists = true`, `companionHtmlSiteExists = true`), la Figura 2 principal `8 × (3×3)` del 7–8 dic (`matrixBlocksDiagramExists = true`, `matrixBlocksDiagramVerified = true`, `12` centros `P1` sin `humano`, 6 puntos abiertos, errata E-11 resuelta y cierre 8 dic), la Figura 3 `16×2` (`colorCodingExact = true`) y punto fijo SHA-256 `C-1` idempotente, expuesto interactivamente en `src/TcaauCoreSection.tsx`.
3. **Reglas formales (`FormalRules`):** `POST /api/rule-check` evalúa `sameTriad`, `oppositePhase`, `mirrorPositional` y `createsPositional` para cualquier par de los 78 nodos.
4. **Teseracto único `{4,3,3}` (Figura 2 `8×(3×3)` · Figura 3 Tabla `16×2` `R-B-B-R` + 4 colores `Prop. 5.2` · Archivo `§7.6.5` / `2 × 4` + 12 ayudas cromáticas) y diagrama de flujo D3:** `GET /api/tesseract` entrega los **8 bloques `3×3`** (`M₁–M₈`) del torsor libre y transitivo `(Z₂)³` de la **Figura 2 p. 13** (`matrixBlocksDiagram`, `IMG_20261207_144142_778e4253.jpg`, con cubos duales `⧠/⿻` superior e `⿻/⧠` inferior, acoplamiento `{⧠ ↔ involución ↔ (materia, real)}` / `{⿻ ↔ evolución ↔ (vacío, virtual)}`, veredicto `8 ≠ 13`, `12` centros `P1`, 6 puntos analíticos abiertos, errata E-11 p. 14 resuelta `←` en M3/M7 y `→` en M1/M5 y `matrixBlocksVerified = true`), las 16 filas × 2 columnas (32 trazas) de la **Figura 3 p. 15** (`twoLinesDiagram`, `1796507028106_21cb82f4.png` Tabla del autor 5–6 dic con cubos duales superior/inferior, alternancia `int./ext.` y codificación de 4 colores `colorCodingExact = true`), y las **8** proyecciones (`T1–T8`, `2 × 4`) del **Archivo `§7.6.5` p. 16** (`cleanForm`, `LR_e59ef9ae.jpg` del 28 nov 16:57, junto con `IO_c803d324.png` / `6b9dbf46.pdf`, `Meta_AI_teseracto_mixto_20261201_011833_25058c8b.png` 1 dic, `Figura_3___imagen_del_28_de_noviembre__21_17__1__647c514b.jpg` 21:17, `LRGF13_73e96eed.jpg`, `13LRGF_2c1d1cb4.jpg`, las ediciones previas `teoria-completa-tcaau_4be33a9d.pdf`, `PDF_can_nico_restituido__0c337dfc__0c337dfc.pdf`, `Teor_a_completa_TCAAU_416a7cc5.pdf`, `teoria-completa-tcaau__2__47bdc33d.pdf` y `Teor_a_completa_TCAAU__3__1390bf98.pdf`, `LRGF_68fba07a.jpg` y `6dr__1__0283eca1.jpg`, verificando `cleanFormVerified = true` y `twoLinesVerified = true`) junto con las **12 ayudas cromáticas temporales** y el PDF actualizado `updatedCanonicalPdfPath` (`teoria-completa-tcaau_983a176e.pdf`), alimentando `buildTesseractFlowGraph` y `TesseractFlowchart`.
5. **Invariancia interna y control negativo:** `POST /api/invariance` verifica tasa de auto-regeneración `1.0`, invariancia por índice de tríada, reconstrucción LOO sobre las 13 tríadas y detección obligatoria de corrupción al alterar una arista (`detects_corruption = true`).

## Encuentro y evaluación (opcional)

- **EXP-E (alineación de dominio náhuatl):** `GET /api/domain-mapping` valida `experiments/domain_mapping/examples.json` (`NAH-01`–`NAH-05`) frente a los 78 nodos y 390 pares canónicos.
- **EXP-A (evaluación independiente / Fleiss' κ):** `GET /api/independent-eval` y `POST /api/independent-eval/score` calculan Fleiss' κ (`0.6871` sobre 14 pares y 3 anotadores, `null ≠ unsure`) con soporte interactivo de edición y descarga `.json` de `liveReport` + `editedAnnotations` (`src/evalAuditExport.ts`) en la interfaz web.
- **Autoevaluación de protocolo ciego:** `GET /api/quiz` y `POST /api/quiz/score` evalúan las preguntas `Q1`–`Q4` de `experiments/learning/quiz_blind_protocol.json`.

## Alcance de la migración

Las pruebas originales en Lean 4 (`lake build`), la serialización/validación RDF-SHACL (`rdflib`, `pyshacl`, `owlrl`) y el diagnóstico sintético en PyTorch (`PI-HGAT-T`) corresponden al histórico previo a la migración a Node.js; su equivalencia combinatoria, de reglas y de invariancia se ejecuta directamente en `src/iomEngine.ts` y `src/*.test.ts`.

## Cinco perspectivas

Individualidad, Dualidad, Totalidad, Evolución, Involución — no «cuatro operadores» como eje del modelo.
