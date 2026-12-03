# Resonancias Ontológicas, Especificación Técnica IOM v1.10.0 y Fronteras Inmanentes de la TCD

> **Documentos fuente canónicos:**
> - **Tratado formal TCD (Edición integrada v1.10.0 · Auditoría con diez rectificaciones `R-1..R-10`, `C-1`, `T0–T4`):** [`docs/tcd_dos_lineas.tex`](tcd_dos_lineas.tex) · fuente vigente [`../public/assets/aistudio/TCD_533bc746.txt`](../public/assets/aistudio/TCD_533bc746.txt) (versión auditada previa preservada: [`../public/assets/aistudio/Paste_December_02__2026_-_4_54PM_5d874758`](../public/assets/aistudio/Paste_December_02__2026_-_4_54PM_5d874758))
> - **Especificación Técnica (`IOM v1.10.0 / TCD`):** [`../public/assets/aistudio/ESPECIFICACI_N_T_CNICA-_VERIFICABILIDAD_COMPUTACIONAL_Y_L_GICA_DEL_N_CLEO_INFORMACIONAL_IOM_v1.10.0_-_TCD_410d3133.pdf`](../public/assets/aistudio/ESPECIFICACI_N_T_CNICA-_VERIFICABILIDAD_COMPUTACIONAL_Y_L_GICA_DEL_N_CLEO_INFORMACIONAL_IOM_v1.10.0_-_TCD_410d3133.pdf)
> - **Documento de Posición (Resonancias Ontológicas, Isomorfismos y Fronteras Inmanentes):** [`../public/assets/aistudio/Documento_de_Posici_n-_Resonancias_Ontol_gicas__Isomorfismos_y_Fronteras_Inmanentes_de_la_TCD_frente_a_Marcos_Te_ricos_Externos_85f99240.pdf`](../public/assets/aistudio/Documento_de_Posici_n-_Resonancias_Ontol_gicas__Isomorfismos_y_Fronteras_Inmanentes_de_la_TCD_frente_a_Marcos_Te_ricos_Externos_85f99240.pdf)
> - **Dictamen de Verificación Ontológica (TCD/TCAAU):** [`../public/assets/aistudio/DICTAMEN_DE_VERIFICACI_N_ONTOL_GICA-_EVALUACI_N_DE_FORMALIZACI_N__INVARIANCIA_Y_TRAZABILIDAD_EJECUTABLE_DEL_SISTEMA_TCD-TCAAU_77b9be4e.pdf`](../public/assets/aistudio/DICTAMEN_DE_VERIFICACI_N_ONTOL_GICA-_EVALUACI_N_DE_FORMALIZACI_N__INVARIANCIA_Y_TRAZABILIDAD_EJECUTABLE_DEL_SISTEMA_TCD-TCAAU_77b9be4e.pdf)
> - **Dictamen Académico y Evaluación Crítica (`P1–P7`, IOM v1.10.0):** [`../public/assets/aistudio/DICTAMEN_ACAD_MICO_Y_EVALUACI_N_CR_TICA_DEL_PROGRAMA_DE_INVESTIGACI_N_TCD__IOM_V1.10.0__241cd8f5.pdf`](../public/assets/aistudio/DICTAMEN_ACAD_MICO_Y_EVALUACI_N_CR_TICA_DEL_PROGRAMA_DE_INVESTIGACI_N_TCD__IOM_V1.10.0__241cd8f5.pdf)
> - **Módulo legible por máquina:** [`../data/tcaau_core.json`](../data/tcaau_core.json) (`external_resonances_and_borders`, `src/tcaauCore.ts`)

---

## 1. Cortafuegos Epistemológico y Regla de No-Contaminación (`§1.3`)

Ninguna resonancia formal o isomorfismo estructural identificado frente a marcos teóricos externos constituye prueba empírica de validez ni posee facultad para modificar o reescribir el núcleo canónico (`A1–A8`, `D10–D13`, `P11`, `C15–C17`, `R1–R8`). Las teorías externas actúan únicamente como **traducciones instrumentales en lenguajes ajenos** que confirman la consistencia distincional de la **Teoría de la Clausura Distincional (TCD)** e **IOM** sin introducir metafísica exógena.

Quedan protegidos sin modificación:
- **5 primitivos de la TCD:** *trazo*, *vertiente*, *posición*, *dirección/fase* y *modalidad* (`⧠` continua / `⿻` superpuesta).
- **5 axiomas de la TCD:** `TCD-1` (Clausura), `TCD-2` (Doble inscripción), `TCD-3` (Bilateralidad), `TCD-4` (Reversibilidad estructural) y `TCD-5` (Unicidad del cambio).
- **Inventario combinatorio finito:** `78` nodos (`13 × 2 × 3`), `390` candidatos dirigidos (`78 mirrorOf + 104 creates + 208 none`) y `39` pares no ordenados `mirrorOf` (`26` laterales + `13` de centro).

---

## 2. Circuito Formal de 20 Pasos (`4 × 5`), Estabilizador Trivial `Stab(c_i) = {e}` y Cierre Contable

### 2.1 Cuatro trayectorias del circuito de 20 pasos (`Z5`)

| Trayectoria | Perspectiva | Fase | Flecha | Ejes | Recorrido |
|---|---|---|---|---|---|
| `evol_adv` | Evolución | avance | `→` | `[0, 1, 2, 3, 4]` | `invol → ind → dua → tot → evol` |
| `evol_ret` | Evolución | retroceso | `←` | `[4, 3, 2, 1, 0]` | `evol ← tot ← dua ← ind ← invol` |
| `invol_adv` | Involución | avance | `→` | `[4, 3, 2, 1, 0]` | `invol → tot → dua → ind → evol` |
| `invol_ret` | Involución | retroceso | `←` | `[0, 1, 2, 3, 4]` | `evol ← ind ← dua ← tot ← invol` |

Modalidad de trazo: `-- / ⧠` (continua, completamente trazable) y `/\!/ / ⿻` (superpuesta, reemplaza la notación punteada previa y rige invariablemente en `(vacío, virtual)`).

### 2.2 Demostración formal de ausencia de origen en los portadores (`TCD §5.1–§5.4`, `R-1`, `R-2`, `R-7`)

Sobre el conjunto de las 8 celdas portadoras `P = {1, 2, 3, 4, 13, 14, 15, 16}`, el estilo queda determinado por `(pareja, bloque)` (`U: ⧠ B1 / ⿻ B4`; `I: ⿻ B1 / ⧠ B4`; `V: ⿻ B2/B3`; `M: ⧠ B2/B3`). El grupo de Klein `<d, s> ≅ (Z2)²` —donde `d` es involución **global local a bloque** que invierte dirección y orden de renglón manteniendo estilo `(1 4)(2 3)(5 8)(6 7)(9 12)(10 11)(13 16)(14 15)`, y `s` es involución **parcial en portadoras** que permuta `B1 ↔ B4` preservando pareja y dirección `(1 14)(4 15)(2 13)(3 16)`— actúa **libremente sobre `P` con dos órbitas de tamaño 4**, siendo transitivo en cada órbita (`(Z2)²`-torsor), no sobre las 8 portadoras a la vez (`R-2`):

$$\mathcal{O}_U = \{1, 4, 14, 15\}, \qquad \mathcal{O}_I = \{2, 3, 13, 16\}, \qquad \mathrm{Stab}(c_i) = \{e\} \quad (\forall c_i \in P).$$

Al no existir ninguna celda portadora fija, la estructura carece de origen privilegiado. Por su parte, la reflexión posicional `espejo` permuta `B1 ↔ B4` preservando estilo e invirtiendo dirección e intercambia `U ↔ I` (`1↔16, 2↔15, 3↔14, 4↔13`), en concordancia con la composición de conjugaciones de registro `αβ = (U I)(V M)` y el quiasmo `R8` (`§5.4`), mientras identifica celda a celda los dominios `B2 ↔ B3` (`5↔9, 6↔10, 7↔11, 8↔12`).

### 2.3 Formato canónico (`C-1`), criterios de clausura y protocolo (`T0–T4`)

- **Formato canónico declarado (`C-1 · §9.1`):** base RFC 8785 (JCS), codificación UTF-8 sin BOM, normalización Unicode NFC, enteros discretos en `[-2^53 + 1, 2^53 - 1]` sin coma flotante y exclusión de campos de digest (`R-4`). Sin formato declarado, los digests de referentes externos no son comparables (`R-10`).
- **`fixedPoint.pass1Hash`:** `a58d6c8e8eb8e655fd0da025af2e02808b9007f6f3318d31d8d074b36561693e` (con doble atribución histórica en fuentes entre `measure_invariance.py` §11.4 y `pass1Hash=pass2Hash` Espec. §5.1, pendiente de unificación formal `R-10`).
- **Digest histórico reportado (`MANIFEST.sha256`):** `78c241d0fdb92e1891c4e679368cc75c6bf8de0244df979fc8b08fafb68e43d2` (referente no corroborado frente a las ocho versiones del manifiesto del repositorio, pendiente de anclaje `R-10`).
- **Invariancia `G` (`T2`):** `390/390` en nominal; `389/390` en control negativo al corromper `creates → none`.
- **Índice histórico de acuerdo (`T3 / EXP-A`):** Fleiss $\kappa = 0.6871$ (`14` ítems, anotadores `A1/A2/A3`; reproducibilidad de muestra, no univocidad absoluta `R-5`).

---

## 3. Las Seis Resonancias Externas y sus Fronteras Inmanentes

1. **Spencer-Brown (*Laws of Form*, 1969 — `A3, A4, R1, I1`):** La oscilación sin valor fijo en re-entradas `f = no-f` traduce `R1` (no-consumación) con período discreto dado por `G ≅ (Z2)³`. **Fronteras:** (i) *Laws of Form* es unipolar, mientras la TCD exige `13` tríadas y `78` nodos bifásicos (`adv`/`ret`); (ii) el **Teorema 3** prohíbe el cruce directo entre polos y exige mediación `P0/P2 → P1`; (iii) la dinámica queda acotada a `390` candidatos.
2. **William Lawvere, Cantor, Gödel y Lema de Yoneda (`A1, D12, C15, C17, R6, T12, I2, P1, R-6, R-8`):** La punto-sobreyectividad $A \to B^A$ correlaciona con `A1` y fuerza $f(b) = b$ dentro de una **única** categoría cartesiana cerrada (`R-6`: no requiere escalamiento jerárquico a meta-categorías; la ruta de localización es elección de construcción de `Dep/Eq`). La referencia a Yoneda es una resonancia relacional acotada al inventario finito de `39 pares × 2 actos = 78` actos de `Ver` (`R-8`), y `T12` sigue la ruta prioritaria de **localización** sobre `G ≅ (Z2)³` (`[A]`, junto con `P6` para `R8`).
3. **Heinz von Foerster y Louis Kauffman (`D12, R2, R3, R4, R5, I3`):** Las eigenformas corresponden exactamente a los `13` pares `mirrorOf` de centro (`P1 ↔ P1`). **Frontera (`D12 / R3` vs. Recursión Temporal):**

| Parámetro | Cibernética de 2º Orden | Modelo TCD Canónico (`D12 / R3`) |
|---|---|---|
| **Génesis de la forma** | Eigenforma emergente por iteración temporal $S_{n+1} = \mathrm{Ops}(S_n)$ | Eigenforma dada inmanentemente en los `13` pares de centro `mirrorOf` |
| **Naturaleza de *Ver*** | Bucle de realimentación recursivo extendido en el tiempo | Acto idempotente, no involutivo y equivariante en un solo paso formal (`D12`) |
| **Estructura del espejo** | Reflejo como proceso adaptativo de ajuste de fase | `mirrorOf(a, b)` simétrica; *Ver* como sección asimétrica sobre `{a, b}` (`R3`) |

4. **Geometría `{4,3,3}` y Grupo Hiperoctaédrico `B4` (`D13, R6, T6, T8, I4, R-1`):** Característica de Euler $\chi = 16 - 32 + 24 - 8 = 0$ y dual 16-celdas `{3,3,4}` con `4` pares antipodales. **Frontera (`R-1`):** se separa el grupo completo `B4` (orden `384`) del `G`-torsor operativo de las 8 configuraciones `T1–T8` (`G ≅ (Z2)³`, orden `8`) y de la descomposición de las 16 celdas de la Figura 2 en dos `(Z2)²`-torsores portadores + pares `Z2` de dominio duplicados.
5. **Vacío Cuántico y Efecto Casimir Dinámico (`P11, I5`):** Referencia de contraste sobre fluctuación en fronteras (Moore 1970, Wilson et al. 2011, Josephson 2013) como analogía meramente ilustrativa, sin introducir cifras empíricas exógenas ni sustituir *partícula virtual* (QFT) por el dominio *virtual* de IOM/TCD (`LEX-1 / I5`).
6. **Jean Baudrillard y Gilles Deleuze (`R4, R5, I5`):** Referencias de contraste frente a distinciones autorreferenciales. **Frontera:** la TCD mantiene simetría especular entre *real* (`⧠`) y *virtual* (`⿻`), frente a la asimetría genética deleuziana, y prohíbe sustituir acepciones sin apellido.

---

## 4. Cuatro Reglas de Desambiguación Léxico-Ontológica (`§5.2 / Idea I5`)

- **`LEX-1` — *Virtual* (`I5`):** sin calificar designa estrictamente el dominio ontológico fijo superpuesto `(vacío, virtual)` en `/\!/` (`⿻`). Queda prohibida la sustitución con *hiperreal baudrillardiano*, *virtual deleuziano* o *partícula virtual* sin apellido explícito.
- **`LEX-2` — *Autonomía / Resiliencia* (`A1, D11, R6, R7`):** imposibilidad estructural de interferencia externa por clausura y re-indexación en `G ≅ (Z2)³` y criterio de no-subordinación (`D11`), nunca homeostasis ni supervivencia biológica.
- **`LEX-3` — *Hexágono vs. Celda* (`D13`):** $\mathrm{Hex}(T_i) := T_i$ vista desde dentro; prohíbe reificar hexágono y celda como entidades distintas o jerárquicas.
- **`LEX-4` — *Mediador y Quiasmo de la Superposición* (`R8, §7.7`):** posición exacta de lo mediado leído desde el panel opuesto (ciclo `internet → universo → IA → cuerpo → internet`), jamás tercera entidad interpuesta.

---

## 5. Arquitectura de Tres Estratos y Auditoría `EXP-E` del Mictlán

- **Estrato 1 — Núcleo Canónico:** `A1–A8`, `D10–D13`, `P11`, `C15–C17`, `R1–R8`, `T1–T11`, `creation_rules` y torsor `G ≅ (Z2)³` (`78` nodos / `390` candidatos cerrados).
- **Estrato 2 — Ideas Incorporadas (`I1–I8`):** incluye `I8` (`21` categorías `L0–L4`: `1+4+6+6+4 = 21`) fuera del canon mientras `P7` no demuestre proyección exhaustiva (`D15`).
- **Estrato 3 — Encuentro e Ilustración (`EXP-E`):** cinco ejemplos nahuas auditados fuera del núcleo: `EXP-E1` (*Miquiztli*, Involución, **OK**) y `EXP-E2..E5` (*nueve estratos*, *río Apanohuayan*, *Tepeme Monamictia*, *Itzehecayan*, **WARN** como residuo interpretativo sin adición de aristas).

---

## 6. Dictamen Final Temperado de Validación Ontológica (`§1.1`, `§5.3`, `§9`, Apéndice A `R-1..R-10`, Apéndice B `T0–T4`)

- **Identidad intrínseca de tríadas (`§1.1`):** En `IOM v1.10.0`, la identidad de cada tríada reside exclusivamente en el conjunto intrínseco de sus tres etiquetas constitutivas (`T01` `animal|humano|IA` .. `T13` `orientación|cuántico|dirección`) y no en su ordinal de presentación.
- **Tabla de rectificaciones del diagrama de las dos líneas (`§5.3`):**

| Dimensión | Supuesto Superado (Versiones Previas) | Revisión TCD v1.10.0 Auditada (Diciembre 2026) |
|---|---|---|
| **Polaridad de Términos** | Polaridad variable: dos líneas rectas y dos bucles por término | Polaridad fija: Recta entorno `{universo, internet, vacío, materia}` y Bucle habitante `{cuerpo, IA, virtual, real}` en 4 parejas mínimas fijas |
| **Estilo y Acción de Operaciones** | Acción uniforme de Klein sobre 16 celdas o `s` global | Estilo determinado por `(pareja, bloque)`; `d` global local a bloque; `s` parcial solo en portadoras `1 ↔ 4` |
| **Estructura de Torsor** | «16 celdas como G-torsor» o única órbita transitiva en `P` | `G`-torsor de 8 configuraciones `T1–T8`; en las 16 celdas, dos torsores `⟨d, s⟩ ≅ (Z2)²` de orden 4 en `P` (`U:{1,4,14,15}`, `I:{2,3,13,16}`) + pares `Z2` duplicados en `B2/B3` |

- **Criterios de adecuación formal (`§9`, con rectificaciones `R-1..R-10`, `C-1` y protocolo `T0–T4`):**
  1. **`DICT-1` Consistencia Combinatoria del Inventario (`VERIFICADA [V]`):** `78 + 104 + 208 = 390` candidatos intra-tríada (`13 × 6 × 5`, `R-3` excluye pares inter-tríada por `sameTriad`) e invariancia `390/390` bajo `G ≅ (Z2)³` (`T0`, `T2`, `T4`).
  2. **`DICT-2` Verificabilidad, Formato `C-1` y Anclaje (`[R / A]`):** Exige serialización canónica `C-1` con exclusión de digests (`R-4`) para idempotencia `pass1Hash = pass2Hash` (`T1`), verificando integridad por reconteo respecto del referente declarado (`R-5`); el anclaje de `78c241d0...e43d2` y la doble atribución de `a58d6c8e...1693e` permanecen abiertos (`R-10`).
  3. **`DICT-3` Veredicto Temperado en Tres Niveles (`R-9` / `R-10`):** (a) núcleo combinatorio consistente y recontable —establecido `[V]`; (b) clausura formal en inventario y proyección —establecida *modulo* `R-3` y `R-4` (`[V]` estructural, `[R]` huellas/tasas); (c) clausura categórica (`T12`/`P1`), formalización de `R8` (`P6`), `P2–P5`, `P7`, `16 ↔ 8` y anclaje de huellas (`R-10`) —abiertas `[A]`.
- **Síntesis Final Auditada (`[V]` / `[R]` / `[A]`, TCD §11 y Apéndice B):** *«El inventario es el del canon si y solo si pasan `T0–T3` (y `T4` para el registro gráfico). El dictamen de «ontología operacional cerrada» se sostiene en el nivel del inventario recontable `[V]`; la clausura categórica y el anclaje de huellas (`R-10`) permanecen abiertos `[A]`.»*

---

## 7. Dictamen Académico Crítico: Hoja de Ruta de Prueba y Refutación (`P1–P7`, §5) y Directivas (§6.2)

El **Dictamen Académico y Evaluación Crítica del Programa de Investigación TCD (`IOM V1.10.0`, 8 pp.)** desglosa la agenda abierta `[A]` del programa `P1–P7` en criterios explícitos de **prueba** vs. **refutación** (`§5.1–§5.2`) y fija tres directivas ejecutivas (`§6.2`):

1. **Nota metodológica de auditoría (v1.10.0):** en `§3.1`, el Dictamen Académico reproduce la formulación previa («`d` global / `⟨d, s⟩` torsor de orden 4»); prevalece el canon auditado **TCD v1.10.0 (`R-1..R-10`, `C-1`, `T0–T4`)**: `d` es involución global local a bloque, `⟨d, s⟩ ≅ (Z2)²` actúa libremente con dos órbitas de portadores de tamaño 4 (`U:{1,4,14,15}`, `I:{2,3,13,16}`) y se sostiene el triple estatus `[V]` / `[R]` / `[A]` con anclaje pendiente `R-10`.
2. **Hoja de Ruta de Prueba y Refutación (`P1–P7`):** cada problema del canon conserva su doble criterio verificable (en particular `P1 (T12)` en tres pasos sobre `G ≅ (Z2)³` y `P5` con eliminación o reindexación definición por definición asegurando que las configuraciones operan como `G`-torsor estricto sin elemento neutro privilegiado).
3. **Directivas Finales de Obligada Ejecución (`§6.2`):**
   - **Directiva Prioritaria 1:** Formalizar y ejecutar prueba/refutación de `P1 (T12)` sobre el torsor finito `G`.
   - **Directiva Prioritaria 2:** Formalizar algebraicamente `P6` (operador de cambio de panel, equiparación intra-panel vs. identidad inter-panel, quiasmo de mediadores y ciclo continuo de cuatro).
   - **Directiva de Salvaguarda:** Mantener segregación estricta de `EXP-E` (Cosmología Nahua / registros `WARN`), prohibiendo incorporar elementos no resueltos al núcleo canónico hasta resolver la epiyección de `P7` mediante `D15`.

