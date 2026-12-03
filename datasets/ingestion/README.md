# Ingesta guiada de dominios externos

> **Fundamento teórico:** **TCAAU / TCD v1.10.0** — [`Teor_a_completa_de_la_Creaci_n_Aut_noma_Absoluta_del_Universo___edici_n_de_las_dos_l_neas_3d434406.pdf`](../../public/assets/aistudio/Teor_a_completa_de_la_Creaci_n_Aut_noma_Absoluta_del_Universo___edici_n_de_las_dos_l_neas_3d434406.pdf) · [`docs/TCAAU.md`](../../docs/TCAAU.md) · [`data/tcaau_core.json`](../../data/tcaau_core.json). Esta carpeta pertenece al orden del **encuentro** (alineación hacia la ontología canónica de 78 nodos) y no reescribe las definiciones canónicas (`I5` / `§12–§17`).

Esta carpeta permite a investigadores de otras disciplinas **alinear conceptos nuevos** a la ontología canónica de 78 nodos **sin modificar** `data/iom_spec.json`, `data/tcaau_core.json`, RDF/OWL ni SHACL.

## Estructura

```
datasets/ingestion/
├── README.md                 ← este archivo
├── templates/
│   ├── plantilla_dominio.csv                 ← plantilla vacía
│   └── cosmos_nahuatl.csv                    ← Cinco Soles / Mictlán
└── aligned/                  ← salida del script (generada)
```

## Flujo rápido

1. Copia una plantilla o crea tu CSV con las columnas:
   - `external_id` (obligatorio)
   - `external_label` (obligatorio)
   - `mapped_node_id` (uno de los 78 de `datasets/triad_nodes.csv`)
   - `perspective`, `phase`, `position`, `relation_candidate`, `notes` (opcionales)

2. Valida la alineación contra los 78 nodos y reglas `mirrorOf` / `creates` mediante el catálogo y motor activo en TypeScript (`POST /api/domain-mapping` / `GET /api/domain-mapping` sobre `experiments/domain_mapping/examples.json`, o verificando los identificadores de `datasets/triad_nodes.csv` con `npx tsx --test src/iomEngine.test.ts`).

3. Todo mapeo externo acepta únicamente `mapped_node_id` perteneciente a los 78 nodos canónicos y queda segregado en el orden del encuentro (`§11.5`, `EXP-E`).

## Documentación de mapeo por dominio

Consulta el catálogo completo con ejemplos de cosmología náhuatl y otras disciplinas:

→ [`docs/CATALOGO_DOMINIOS.md`](../../docs/CATALOGO_DOMINIOS.md)

## Reglas de oro

- La ontología core es **inmutable** (bóveda bancaria).
- Los datos externos viven solo en `datasets/ingestion/`.
- Las relaciones candidatas se validan contra las mismas reglas `mirrorOf` / `creates` documentadas en [`docs/RELACIONES_OPERATIVAS.md`](../../docs/RELACIONES_OPERATIVAS.md).
