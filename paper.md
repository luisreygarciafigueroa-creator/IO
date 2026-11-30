# IOM — Construcción formal de la unidad informativa y arquitectura TCAAU

Este documento sintetiza el repositorio **IOM** como **construcción formal de la unidad informativa** articulada con la **Teoría Completa de la Creación Autónoma Absoluta del Universo (TCAAU)**: una arquitectura autocontenida de distinciones, relaciones, integración y transformaciones verificable de manera determinista desde `data/iom_spec.json`, `data/tcaau_core.json`, los motores en TypeScript (`src/iomEngine.ts`, `src/tcaauCore.ts`, `src/tesseractFlowGraph.ts`) y las ocho proyecciones (`2 × 4`) de un único teseracto (`{4,3,3}`).

> **Tesis canónica en una frase:** *"No hay exterior; hay distinciones trazadas desde dentro que se sostienen por no consumarse, y cuyo límite no es un afuera, sino el punto en que dejan de poder trazarse."*

La **autonomía** opera como **criterio estructural** ($D11$, $R7$) —no como un objeto que pueda ser alcanzado, protegido o destruido—, cuyo único control legítimo sin exterior es el reconteo ejecutable desde dentro ($I6$). Los anotadores externos, la alineación con dominios culturales y los algoritmos de recuperación de reglas pertenecen al orden del **encuentro**, no al del fundamento.

Referencias principales:
- **DOI (Zenodo, versión v1.10.0):** [10.5281/zenodo.24664551](https://doi.org/10.5281/zenodo.24664551) · **DOI de todas las versiones:** [10.5281/zenodo.24664550](https://doi.org/10.5281/zenodo.24664550)
- **Texto canónico completo (PDF restituido, 28 nov 2026, 41 pp.):** [`public/assets/aistudio/PDF_can_nico_restituido__0c337dfc__0c337dfc.pdf`](public/assets/aistudio/PDF_can_nico_restituido__0c337dfc__0c337dfc.pdf) (ediciones previas conservadas en `§7.6.5`: [`Teor_a_completa_TCAAU_416a7cc5.pdf`](public/assets/aistudio/Teor_a_completa_TCAAU_416a7cc5.pdf), [`teoria-completa-tcaau__2__47bdc33d.pdf`](public/assets/aistudio/teoria-completa-tcaau__2__47bdc33d.pdf) y [`Teor_a_completa_TCAAU__3__1390bf98.pdf`](public/assets/aistudio/Teor_a_completa_TCAAU__3__1390bf98.pdf))
- **Núcleo formal legible por máquina:** [`data/tcaau_core.json`](data/tcaau_core.json) (`data/tcaau_core.schema.json`) · [`src/tcaauCore.ts`](src/tcaauCore.ts) (`GET /api/tcaau-core`)
- **Tratado y reconstrucción:** [`docs/TCAAU.md`](docs/TCAAU.md) · [`docs/TCAAU_RECONSTRUCCION_ACADEMICA.md`](docs/TCAAU_RECONSTRUCCION_ACADEMICA.md)
- **Criterio de no-subordinación y epistemología:** [`docs/DICTAMEN_CRITERIO_DE_REALIDAD_POR_NO_SUBORDINACION.md`](docs/DICTAMEN_CRITERIO_DE_REALIDAD_POR_NO_SUBORDINACION.md) · [`docs/DELIMITACION_EPISTEMOLOGICA.md`](docs/DELIMITACION_EPISTEMOLOGICA.md)
- **Especificación y jerarquía experimental:** [`data/iom_spec.json`](data/iom_spec.json) · [`EXPERIMENTOS.md`](EXPERIMENTOS.md)

---

## 1. Propósito, canon en dos estratos y registros epistémicos

> **Definición canónica.** La unidad informativa es la mínima estructura autocontenida capaz de conservar una distinción, relacionarla con su opuesto, integrarla en un sistema y transformarse sin perder la trazabilidad de su identidad.

El tratado integra **un solo canon en dos estratos**, sin anexo interpretativo separado:

1. **Núcleo canónico:** Axiomas $A1$–$A8$ (con $A8$ derivado como Teorema 1), definiciones $D10$–$D11$, postulado $P11$, **Corolario $D11/P11$** (trazabilidad verificable con `MANIFEST.sha256`, `§11.3`), corolarios $C15$–$C17$, las cinco perspectivas en ciclo modular $\mathbb{Z}_5$ (*Individualidad, Dualidad, Totalidad, Evolución, Involución*), las trece tríadas como modos de composición (`78` nodos, `390` candidatos dirigidos = `78 mirrorOf + 104 creates + 208 none` bajo `creation_rules` `§11.2`, `39` pares no ordenados `mirrorOf` = `26` laterales + `13` de centro), la signatura $\mathcal{C} = \{U, \emptyset, M_{\mathrm{mat}}/P, N, C, A, M\}$ más los clasificadores de dominio $\mathcal{D} = \{r, v\}$ (desambiguando «virtual» como dominio complementario de IOM conforme a $I5$), la acción explícita de $G \cong (\mathbb{Z}_2)^3$ (`§11.1`), el criterio de clausura (`§11.4`, `κ = 0.6871` e invariancia `390/389`) y los Teoremas `T1–T11`.
2. **Canon ampliado (`R1–R8`, `D12–D13`, diagrama `2 × 4` y superposición `§7.7`):**
   - En el núcleo: **$R1$** (la no-consumación sostiene el proceso), **$R2$** (al consumarse aparece el otro describiéndose con el nombre de uno; imagen exacta en los `13` pares `mirrorOf` de centro), **$R3$** (el espejo es simétrico en `mirrorOf` y asimétrico en el acto de *ver* $D12$), **$R4$–$R5$** (la prisión reside en la visibilidad de la distinción; la libertad es su nombre visto desde el otro lado; salir es que la distinción devenga inoperante), **$R6$** (`D13`: $\mathrm{Hex}(T_i) := T_i$ vista desde dentro; todo anidamiento de colmenas es re-indexación bajo $G = \langle \sigma, \tau, \rho \rangle \cong (\mathbb{Z}_2)^3$, nunca jerarquía) y **$R7$** (autonomía absoluta como inmanencia de toda distinción).
   - **Definición $D12$ (Ver):** acto equivariante bajo $G$ en tres niveles (configuraciones, `39` pares `mirrorOf` = `78` actos sin añadir aristas, polos vía $\sigma$), idempotente y no involutivo.
   - En el nivel de la proyección (`§5.2` acotado + `§7.7` + **$R8$**): el diagrama `2 × 4` restituido del 28 de noviembre a las 16:57 (**Figura 2**, p. 13, `LR_e59ef9ae.jpg`) en doble eje simétrico (`continuo = real` en `{T1, T4, T6, T7}` y `continuo = materia` en `{T2, T3, T5, T8}`) con juegos directo (`T1,T4,T6,T7`) e inverso (`T2,T3,T5,T8`) en damero, una sola identidad fija por flecha (`4×` cada una: `2 rectas + 2 bucles`) y transición recta / bucle como forma del trazo —horario (`↻`, `›`) superior vs. antihorario (`↺`, `‹`) inferior— (preservando en `§7.6.5` la **Figura 3** de las 21:17 `Figura_3___imagen_del_28_de_noviembre__21_17__1__647c514b.jpg` p. 15, `LRGF13_73e96eed.jpg`, `13LRGF_2c1d1cb4.jpg`, las ediciones previas `Teor_a_completa_TCAAU_416a7cc5.pdf`, `teoria-completa-tcaau__2__47bdc33d.pdf` y `Teor_a_completa_TCAAU__3__1390bf98.pdf`, `LRGF_68fba07a.jpg` del 27 de noviembre y `6dr__1__0283eca1.jpg` del 26 de noviembre), cuya superposición entre paneles inferior y superior produce `32` trazas (`8` flechas dirigidas × `4` ocurrencias), el ciclo de cuatro términos sin término fijo `internet – universo – IA – cuerpo – internet`, la coincidencia del mediador (`R8`) y el análisis final `materia = vacío` por quiasmo posicional sin cambiar el grafo de `78` nodos ni las jerarquías de $D11$.
3. **Parte III (Ideas `I1–I8`, Investigaciones `§§12–19`, Teorema `T12` propuesto con ruta prioritaria de localización `§11.6` y programa `P1–P7`):** Diálogo externo (Spencer-Brown, Lawvere/Yoneda, von Foerster/Kauffman, grupo completo $B_4$ de orden `384`, vacío cuántico, desambiguación $I5$, verificación sin exterior $I6$, superposición $I7$ y correspondencias operativas $I8$ / `21` categorías `L0–L4`), juzgado siempre en los términos y anclas internas de IOM.

Se distingue explícitamente lo **demostrado en IOM** (combinatoria finita y `T1–T11`), lo **conjeturado** (`T12` propuesto y programa `P1–P7`) y la **analogía estructural**.

---

## 2. Núcleo autónomo (fundamento verificable en Node.js 22 + TypeScript)

La validez del sistema como arquitectura formal se comprueba de manera determinista mediante cinco capas ejecutables (`src/iomEngine.ts`, `src/tcaauCore.ts`, `src/tesseractFlowGraph.ts`, `server.ts`):

1. **Punto fijo idempotente ($S_{n+1} = S_n$):** `generateArtifacts()` (`GET /api/spec` y `POST /api/invariance`) regenera en dos pasadas los **78** nodos, **20** pasos vectoriales (`4 × 5`), **21** categorías expandidas (`I8`/`P7`, `§11.5`) y **390** candidatos dirigidos (`78 mirrorOf + 104 creates + 208 none`) con identidad criptográfica SHA-256 entre pasadas.
2. **Núcleo formal TCAAU legible por máquina:** `verifyTcaauCore()` (`GET /api/tcaau-core`) cruza `data/tcaau_core.json` con `generateArtifacts()`, `buildTesseractModel()` y `MANIFEST.sha256`, comprobando los `8` axiomas, `8` proposiciones `R1–R8`, `D10–D13`, Corolario `D11/P11`, la acción definida $(\mathbb{Z}_2)^3$ de `G` (`§11.1`), la integración del sitio (`§§11.2–11.6`), `39` pares `mirrorOf` (`26` laterales + `13` de centro), `32` trazas de `§7.7`, el ciclo de cuatro términos y el quiasmo `materia = vacío` con punto fijo SHA-256 propio.
3. **Reglas formales e invariancia no trivial:** `evaluatePairRule()` y `runInvarianceAudit()` (`POST /api/rule-check` y `POST /api/invariance`) reproducen los predicados originalmente formalizados en Lean 4 / SHACL, verifican reconstrucción *leave-one-triad-out* (13/13 tríadas) e imponen el control negativo obligatorio (`detects_corruption = true`).
4. **Modelo del teseracto único `{4,3,3}` y diagrama de flujo D3:** `buildTesseractModel()` (`GET /api/tesseract`) verifica la forma general definitiva (`cleanForm`, `LR_e59ef9ae.jpg` · Figura 2 p. 13 del 28 nov 16:57, `cleanFormVerified = true`, doble eje simétrico `cleanFormCheckerboardDomainValid = true`, un bucle y una recta por celda `cleanFormOneLoopPerCell = true`, identidad fija por flecha en sus 4 apariciones y balance `2 rectas + 2 bucles` `cleanFormEachArrowBalancedByDomain = true` e inversión espacial H/V exacta) junto con Figura 3 (`Figura_3___imagen_del_28_de_noviembre__21_17__1__647c514b.jpg`, p. 15), `LRGF13_73e96eed.jpg`, `13LRGF_2c1d1cb4.jpg`, `LRGF_68fba07a.jpg`, `6dr__1__0283eca1.jpg` y las **12 ayudas cromáticas temporales en 6 pares involutivos** (`coloringsCount = 12`, `allColoringsClosed = true`, `allColoringInvolutionsExact = true`), alimentando la visualización dinámica con **D3** en `src/TesseractFlowchart.tsx`.
5. **Suite de pruebas unitarias y tipado estricto:** `npm run lint` (`tsc --noEmit`), `npx tsx --test src/iomEngine.test.ts src/tcaauCore.test.ts src/tesseractFlowGraph.test.ts src/evalAuditExport.test.ts src/specJsonSyntax.test.ts` y `npm run build`.

---

## 3. Encuentro (no fundamenta)

- **EXP-E (cartografía del tránsito / dominio náhuatl):** `GET /api/domain-mapping` comprueba la expresabilidad del destino Mictlán (`NAH-01`–`NAH-05`) dentro del vocabulario de 13 tríadas. Un desajuste de mapeo no invalida el núcleo.
- **EXP-A (concordancia interanotador residual):** `GET /api/independent-eval` calcula Fleiss' $\kappa \approx 0.6871$ sobre los 14 pares históricos y 3 anotadores. En ausencia de `ACCESS_LOG` de no-exposición previa —y por principio epistemológico de autonomía absoluta—, el consenso externo se documenta como archivo residual y nunca como demostración fundante.

---

## 4. Diagnóstico circular y límite de la afirmación

Los modelos sintéticos de referencia (`PI-HGAT-T` y perceptrones multicapa) alcanzan exactitud `1.0000` bajo partición *leave-one-triad-out* porque `mirrorOf` y `creates` son funciones deterministas ya codificadas en `(fase, posición)`. Dicha recuperabilidad constituye una tautología informacional y **no** demuestra validez empírica en el mundo externo.

El repositorio **implementa y verifica** una construcción formal de unidad informativa y su articulación con la ontología combinatoria de la TCAAU. No formula predicciones físicas empíricamente falsables ni deriva verdades de consenso estadístico; su validez interna se mide estrictamente por derivabilidad, invariancia y trazabilidad determinista desde las especificaciones canónicas.

---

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
