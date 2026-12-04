# Auditoría IOM — reconteo desde dentro y encuentros ($I6$)

**Jerarquía canónica:** [`EXPERIMENTOS.md`](EXPERIMENTOS.md) · [`REPRODUCCION.md`](REPRODUCCION.md)  
**Texto canónico TCAAU (PDF):** [`public/assets/aistudio/PDF_can_nico_restituido__0c337dfc__0c337dfc.pdf`](public/assets/aistudio/PDF_can_nico_restituido__0c337dfc__0c337dfc.pdf)  
**Núcleo legible por máquina:** [`data/tcaau_core.json`](data/tcaau_core.json) (`src/tcaauCore.ts`)  
**Delimitación:** [`docs/DELIMITACION_EPISTEMOLOGICA.md`](docs/DELIMITACION_EPISTEMOLOGICA.md) · **Cosmología:** [`docs/COSMOLOGIA_DEL_MICTLAN.md`](docs/COSMOLOGIA_DEL_MICTLAN.md)

## 1. Capa primaria — autonomía como reconteo ejecutable desde dentro ($D11$, $I6$)

Conforme a la proposición $I6$ del texto canónico, el único control legítimo de una teoría sin exterior es el reconteo ejecutable y reproducible desde dentro. El repositorio es **válido como sistema** si, y solo si:

1. `npm run lint` (`tsc --noEmit`) y `npm run build` compilan sin errores.
2. `npx tsx --test src/iomEngine.test.ts src/tcaauCore.test.ts src/tesseractFlowGraph.test.ts src/evalAuditExport.test.ts src/specJsonSyntax.test.ts` aprueba todas las pruebas deterministas (reglas formales, núcleo formal TCAAU `A1–A8` / `R1–R8` / `D10–D13` / `§7.7`, las 8 proyecciones `{4,3,3}`, grafo D3, exportación `.json` y panel JSON `specData`).
3. `GET /api/spec` y `POST /api/invariance` regeneran en dos pasadas idénticas los **78** nodos, **20** pasos vectoriales y **390** candidatos (`78 mirrorOf + 104 creates + 208 none`) con identidad SHA-256 ($S_{n+1}=S_n$), inspeccionables desde el panel lateral colapsable de auditoría JSON en la pestaña **Núcleo**.
4. `GET /api/tcaau-core` verifica `valid = true`, `coreHashIdempotent = true`, `Corolario D11/P11` (trazabilidad verificable con `MANIFEST.sha256`, `§11.3`), acción $(\mathbb{Z}_2)^3$ de `G` (`§11.1`), criterio de clausura (`§11.4`), `I1–I8` / `P1–P7`, `39` pares no ordenados `mirrorOf` (`26` laterales + `13` de centro, `78` actos en `D12`), `32` trazas de `§7.7`, ciclo `internet – universo – IA – cuerpo – internet` y quiasmo `materia = vacío`.
5. `POST /api/invariance` reporta invariancia **no trivial** con detección obligatoria de corrupción (`detects_corruption = true`).
6. `GET /api/tesseract` verifica la **forma general y definitiva** (`LR_e59ef9ae.jpg` · Figura 2 p. 13 del 28 nov 16:57, `cleanFormVerified = true`, doble eje simétrico `real/virtual` en `{T1, T4, T6, T7}` y `materia/vacío` en `{T2, T3, T5, T8}`, juegos directo e inverso en damero con identidad fija por flecha `4×` cada una y `2 rectas + 2 bucles`, 1 recta + 1 bucle por celda con sentido horario `↻` superior y antihorario `↺` inferior, `cleanFormOmitsPolarityLabels = true`, espejo H/V exacto), preservando la Figura 3 de las 21:17 (`Figura_3___imagen_del_28_de_noviembre__21_17__1__647c514b.jpg`, p. 15), `LRGF13_73e96eed.jpg`, `13LRGF_2c1d1cb4.jpg`, la versión intermedia (`LRGF_68fba07a.jpg`), `6dr__1__0283eca1.jpg`, las **12 ayudas cromáticas temporales en 6 pares involutivos** y la ruta del texto canónico `canonicalPdfPath` junto con sus ediciones previas preservadas.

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

## 5. Anclaje de huellas (R-10) — ejecutado

Consecuencia del protocolo de verificación T0–T4 y del criterio R-10 (toda huella reportada debe declarar su objeto, su formato canónico y su versión):

1. **Barrido de anclaje [V]:** se calculó SHA-256 de los **862 blobs** de la historia completa del repositorio y del working tree. Ninguno coincide con los dos digests reportados por las fuentes del corpus:
   - `78c241d0fdb92e1891c4e679368cc75c6bf8de0244df979fc8b08fafb68e43d2` (atribuido a `MANIFEST.sha256` sobre `tcaau_core.json`)
   - `a58d6c8e8eb8e655fd0da025af2e02808b9007f6f3318d31d8d074b36561693e` (atribuido por el corpus §11.4 a `measure_invariance.py` y por la Espec. §5.1 a `pass1Hash`=`pass2Hash`)

   Ambos permanecen **[R] con referente no corroborado**: mientras la fuente no publique el objeto exacto hasheado y su serialización, no son comparables con las huellas del repositorio ni entre sí.

2. **Referente regenerado [V]:** la ejecución del código real (`npx tsx` sobre `src/tcaauCore.ts` → `verifyTcaauCore`) produce:

   ```
   corePass1Hash = corePass2Hash =
   0aa15b6576841ffdb9f15aefb8b15e4caf4de1054bd6251edd586472156781fb
   coreHashIdempotent = true · valid = true
   ```

   La idempotencia se cumple **por construcción** (`digestPayload` con los campos de digest excluidos, conforme a R-4): `corePass1Hash === corePass2Hash` al hashear dos veces el mismo payload. Este valor `0aa15b65…` queda registrado como **referente regenerable y reproducible** de la huella del núcleo v1.10.0 bajo la serialización del repositorio (`JSON.stringify`, orden de inserción). Reproducible con:

   ```bash
   npx tsx -e "import('./src/tcaauCore').then(m => { const v = m.verifyTcaauCore(m.loadTcaauCore(), {}); console.log(v.corePass1Hash, v.corePass2Hash, v.coreHashIdempotent); })"
   ```

3. **Desglose L0–L4 verificado [V]:** `expanded_categories` en [`data/iom_spec.json`](data/iom_spec.json) contiene `{L0: 1, L1: 4, L2: 6, L3: 6, L4: 4}` → `1+4+6+6+4 = 21`, coherente con `expanded_categories_count: 21` (§11.5). El desglose por nivel queda verificado contra la fuente, no solo el total.

## 6. Referencias

- Texto canónico PDF restituido (28 nov 2026, 41 pp.): [`public/assets/aistudio/PDF_can_nico_restituido__0c337dfc__0c337dfc.pdf`](public/assets/aistudio/PDF_can_nico_restituido__0c337dfc__0c337dfc.pdf) (ediciones previas preservadas en `§7.6.5`: [`Teor_a_completa_TCAAU_416a7cc5.pdf`](public/assets/aistudio/Teor_a_completa_TCAAU_416a7cc5.pdf), [`teoria-completa-tcaau__2__47bdc33d.pdf`](public/assets/aistudio/teoria-completa-tcaau__2__47bdc33d.pdf) y [`Teor_a_completa_TCAAU__3__1390bf98.pdf`](public/assets/aistudio/Teor_a_completa_TCAAU__3__1390bf98.pdf))
- Núcleo legible por máquina: [`data/tcaau_core.json`](data/tcaau_core.json) (`src/tcaauCore.ts`)
- Técnica y métricas sintéticas: [`docs/AUDITORIA_TECNICA.md`](docs/AUDITORIA_TECNICA.md) · [`docs/AUDITORIA_METRICAS.md`](docs/AUDITORIA_METRICAS.md)
- Tratado y reconstrucción TCAAU: [`docs/TCAAU.md`](docs/TCAAU.md) · [`docs/TCAAU_RECONSTRUCCION_ACADEMICA.md`](docs/TCAAU_RECONSTRUCCION_ACADEMICA.md)
