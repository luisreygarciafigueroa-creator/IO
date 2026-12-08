# Experimentos del marco I.O. — unidad informativa y núcleo TCAAU

> Propósito: construcción formal de **unidad informativa** fundamentada en la **TCAAU / TCD v1.10.0** (`public/assets/aistudio/Teor_a_completa_de_la_Creaci_n_Aut_noma_Absoluta_del_Universo___edici_n_de_las_dos_l_neas_3d434406.pdf` y `docs/tcd_dos_lineas.tex`). La verificación ejecutable desde dentro ($I6$, `§11.3–§11.4`, `C-1`, `T0–T4`) constituye el único control legítimo de una teoría sin exterior.

> Manifiesto: [`MANIFIESTO.md`](MANIFIESTO.md) · Reproducción: [`REPRODUCCION.md`](REPRODUCCION.md) · Núcleo legible por máquina: [`data/tcaau_core.json`](data/tcaau_core.json) (`src/tcaauCore.ts`)

El marco se autoconstituye. Lo externo pertenece al orden del **encuentro**, no al del fundamento.

**Intérprete y entorno:** Node.js 22 (`npm` + `tsx`) ejecutando el motor formal en `src/iomEngine.ts`, el verificador TCAAU en `src/tcaauCore.ts` y la interfaz en `http://0.0.0.0:3000`.

---

## 1. Jerarquía de prioridades

| Prioridad | Capa | Runner / Endpoint | ¿Bloquea «repo válido»? |
|:---------:|------|-------------------|:-----------------------:|
| **1** | Punto fijo `C-1` ($S_{n+1}=S_n$) & Núcleo TCAAU | `GET /api/spec` · `GET /api/tcaau-core` · `POST /api/invariance` | sí |
| **1b** | Reglas formales, `C-1`, protocolo `T0–T4`, `R1–R8`/`D12–D13`/`§7.7` & Teseractos `{4,3,3}` | `npx tsx --test src/*.test.ts` | sí |
| **2** | Invariancia equivariante `390/390` y doble control negativo (`389/390`, `382/390`) | `POST /api/invariance` · `src/protocolT0T4.ts` | sí |
| **3** | Destino Mictlán (EXP-E) | `GET /api/domain-mapping` | **no** (encuentro) |
| **4** | Resonancia κ (EXP-A) | `GET /api/independent-eval` | **no** (requiere ACCESS_LOG) |

---

## 2. Punto fijo `C-1`, protocolo `T0–T4` y pruebas unitarias

```bash
npm run lint
npx tsx --test src/*.test.ts
npm run build
```

En ejecución (`npm run dev`), `POST /api/invariance` regenera en dos pasadas deterministas desde `data/iom_spec.json` y compara las firmas SHA-256 (`c1Pass1Hash === c1Pass2Hash` bajo `C-1`, más `pass1Hash === pass2Hash`), mientras `GET /api/tcaau-core` verifica de forma idempotente el núcleo formal de `data/tcaau_core.json` y ejecuta el protocolo `T0–T4` (incluidos `§11.1–§11.6`, el criterio de clausura y el registro de cancelación formal de las líneas `T12` / `P1–P7`, con `0` líneas pendientes).

---

## 3. Invariancia no trivial y control negativo

`POST /api/invariance` ejecuta la regeneración desde `(fase, pos)`, la validación *leave-one-triad-out* (LOO) sobre las 13 tríadas y la prueba obligatoria de corrupción sobre una arista (`detects_corruption = true`).

---

## 4. Teseracto único `{4,3,3}` (8 proyecciones, superposición `§7.7`) y flujo D3

`GET /api/tesseract` entrega las **16 celdas revisadas (Figura 2 pp. 13–14, `Meta_AI_teseracto_mixto_20261201_011833_25058c8b.png` y `docs/tcd_dos_lineas.tex`)** junto con la **forma pura `2 × 4` de la Figura 3 p. 15** (`cleanForm`, `LR_e59ef9ae.jpg` del 28 de noviembre a las 16:57 —preservando en `§7.6.5` `Figura_3___imagen_del_28_de_noviembre__21_17__1__647c514b.jpg`, `LRGF13_73e96eed.jpg`, `13LRGF_2c1d1cb4.jpg`, las ediciones previas `PDF_can_nico_restituido__0c337dfc__0c337dfc.pdf`, `Teor_a_completa_TCAAU_416a7cc5.pdf`, `teoria-completa-tcaau__2__47bdc33d.pdf` y `Teor_a_completa_TCAAU__3__1390bf98.pdf`, `LRGF_68fba07a.jpg` y `6dr__1__0283eca1.jpg`, verificando `cleanFormVerified = true` y `twoLinesDiagramVerified = true`—), así como las **12 ayudas cromáticas temporales (6 pares involutivos simétricos)** sobre las láminas fuente. Por su parte, `GET /api/tcaau-core` verifica la superposición `§7.7` (`32` trazas, `8` flechas dirigidas × `4` ocurrencias, ciclo de cuatro `internet – universo – IA – cuerpo – internet`, `R8` y análisis final `materia = vacío` por quiasmo exacto). La pestaña **Teseractos ({4,3,3})** abre por defecto en `colorMode = 'clean'` sobre el diagrama de flujo en **D3** (`src/TesseractFlowchart.tsx`).

---

## 5. EXP-E (opcional)

`GET /api/domain-mapping` evalúa los ejemplos de `experiments/domain_mapping/examples.json` (`NAH-01`–`NAH-05`) frente a los 78 nodos y 390 candidatos dirigidos. Un fallo de anclaje de dominio **no** invalida el núcleo formal.

---

## 6. EXP-A (opcional; κ no cerrado sin log)

Instrumento: `datasets/independent_eval/instrument/`.  
`GET /api/independent-eval` y `POST /api/independent-eval/score` calculan Fleiss' κ sobre las anotaciones activas, con exportación directa `.json` de `liveReport` y `editedAnnotations` para auditoría externa. Un κ histórico (~0.6871) **no** se presenta como demostración completada mientras no exista `ACCESS_LOG` de exposición previa. `rule_reference.json` es post-hoc; no se entrega al anotador.
