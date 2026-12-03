# EXP-E: cartografía del destino Mictlán

> **Fundamento teórico:** **TCAAU** — [`PDF_can_nico_restituido__0c337dfc__0c337dfc.pdf`](../../public/assets/aistudio/PDF_can_nico_restituido__0c337dfc__0c337dfc.pdf) · [`docs/TCAAU.md`](../../docs/TCAAU.md) · [`data/tcaau_core.json`](../../data/tcaau_core.json). Por `A8` / Teorema 1 y `§11.5`, los ejemplos nahuas pertenecen al registro de encuentro sin añadir aristas al inventario de 390 candidatos.

El Mictlán **no** es un dominio empírico entre otros. Es la **lectura de destino** del marco (inmanencia, transición entre dominios y autocreación desde el vacío). Este experimento comprueba que esa lectura es **estructuralmente expresable** en las 13 tríadas.

- [`public/assets/aistudio/PDF_can_nico_restituido__0c337dfc__0c337dfc.pdf`](../../public/assets/aistudio/PDF_can_nico_restituido__0c337dfc__0c337dfc.pdf) · [`docs/TCAAU.md`](../../docs/TCAAU.md)
- [`docs/CARACTER_REPOSITORIO.md`](../../docs/CARACTER_REPOSITORIO.md)
- [`docs/DEL_ORDEN_UNIVERSAL_A_LA_CREACION_DE_UNO_MISMO.md`](../../docs/DEL_ORDEN_UNIVERSAL_A_LA_CREACION_DE_UNO_MISMO.md)
- [`docs/COSMOLOGIA_DEL_MICTLAN.md`](../../docs/COSMOLOGIA_DEL_MICTLAN.md)
- [`docs/DOMINIO_COSMOS_NAHUATL.md`](../../docs/DOMINIO_COSMOS_NAHUATL.md)

## Qué mide

| Mide | No mide |
|------|--------|
| Que los nodos del sendero existen en la bóveda de 78 | «Validez empírica» por consenso |
| Que las aristas respetan `mirrorOf` / `creates` | κ de dominio |
| Expresabilidad del destino Mictlán en la arquitectura | Que el ensayo o la Cosmología queden «probados» por el mapeo |

## Ejecución

```bash
npx tsx -e "import { generateArtifacts, validateDomainMapping } from './src/iomEngine'; console.log(validateDomainMapping(generateArtifacts()));"
```

También disponible en vivo mediante `GET /api/domain-mapping` y en `.github/workflows/encuentro.yml` (antes documentado como artefacto no versionado `domain_mapping_validation.json`).

## Relación con otras capas

| ID | Capa |
|----|------|
| EXP-B / EXP-C | Autonomía formal (primarias) |
| **EXP-E** | Destino Mictlán (primaria de sentido) |
| EXP-D | Auto-generación |
| EXP-A | Residuo; no fundamento |

Registro: [`registry.json`](registry.json).
