# Aprendizaje: protocolo ciego y capas A–E

> **Fundamento teórico:** **TCAAU** — [`PDF_can_nico_restituido__0c337dfc__0c337dfc.pdf`](../../public/assets/aistudio/PDF_can_nico_restituido__0c337dfc__0c337dfc.pdf) · [`docs/TCAAU.md`](../../docs/TCAAU.md) · [`data/tcaau_core.json`](../../data/tcaau_core.json). Este material pedagógico delimita la autonomía formal (`A1`, `D11`, `I6`) frente al orden residual del encuentro (`EXP-A`).

Material pedagógico derivado de los manuales y del dictamen técnico.

| Artefacto | Descripción |
|---|---|
| [`quiz_blind_protocol.json`](quiz_blind_protocol.json) | 4 preguntas de autoevaluación |
| [`src/iomEngine.ts`](../../src/iomEngine.ts) (`scoreQuiz`) | Evaluador activo en TypeScript y vía `POST /api/quiz/score` |

```bash
npx tsx -e "import { scoreQuiz } from './src/iomEngine'; console.log(scoreQuiz({ Q1: 'b', Q2: 'b', Q3: 'c', Q4: 'c' }));"
```

Fundamento y manuales:

- [`public/assets/aistudio/PDF_can_nico_restituido__0c337dfc__0c337dfc.pdf`](../../public/assets/aistudio/PDF_can_nico_restituido__0c337dfc__0c337dfc.pdf) · [`docs/TCAAU.md`](../../docs/TCAAU.md)
- [`docs/MANUAL_APRENDIZAJE_PROTOCOLO_CIEGO.md`](../../docs/MANUAL_APRENDIZAJE_PROTOCOLO_CIEGO.md)
- [`docs/MANUAL_APRENDIZAJE_CONCORDANCIA.md`](../../docs/MANUAL_APRENDIZAJE_CONCORDANCIA.md)
- [`docs/DICTAMEN_TECNICO_EPISTEMOLOGICO.md`](../../docs/DICTAMEN_TECNICO_EPISTEMOLOGICO.md)

**No** forma parte de las métricas del marco (κ, PI-HGAT-T, SHACL). Solo evalúa comprensión de la jerarquía metodológica y del diseño experimental.
