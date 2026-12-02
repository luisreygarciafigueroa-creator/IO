# Resonancias Ontológicas, Especificación Técnica IOM v1.10.0 y Fronteras Inmanentes de la TCD

> **Documentos fuente canónicos:**
> - **Especificación Técnica (`IOM v1.10.0 / TCD`):** [`../public/assets/aistudio/ESPECIFICACI_N_T_CNICA-_VERIFICABILIDAD_COMPUTACIONAL_Y_L_GICA_DEL_N_CLEO_INFORMACIONAL_IOM_v1.10.0_-_TCD_410d3133.pdf`](../public/assets/aistudio/ESPECIFICACI_N_T_CNICA-_VERIFICABILIDAD_COMPUTACIONAL_Y_L_GICA_DEL_N_CLEO_INFORMACIONAL_IOM_v1.10.0_-_TCD_410d3133.pdf)
> - **Documento de Posición (Resonancias Ontológicas, Isomorfismos y Fronteras Inmanentes):** [`../public/assets/aistudio/Documento_de_Posici_n-_Resonancias_Ontol_gicas__Isomorfismos_y_Fronteras_Inmanentes_de_la_TCD_frente_a_Marcos_Te_ricos_Externos_85f99240.pdf`](../public/assets/aistudio/Documento_de_Posici_n-_Resonancias_Ontol_gicas__Isomorfismos_y_Fronteras_Inmanentes_de_la_TCD_frente_a_Marcos_Te_ricos_Externos_85f99240.pdf)
> - **Dictamen de Verificación Ontológica (TCD/TCAAU):** [`../public/assets/aistudio/DICTAMEN_DE_VERIFICACI_N_ONTOL_GICA-_EVALUACI_N_DE_FORMALIZACI_N__INVARIANCIA_Y_TRAZABILIDAD_EJECUTABLE_DEL_SISTEMA_TCD-TCAAU_77b9be4e.pdf`](../public/assets/aistudio/DICTAMEN_DE_VERIFICACI_N_ONTOL_GICA-_EVALUACI_N_DE_FORMALIZACI_N__INVARIANCIA_Y_TRAZABILIDAD_EJECUTABLE_DEL_SISTEMA_TCD-TCAAU_77b9be4e.pdf)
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

### 2.2 Demostración formal de ausencia de origen en los portadores (`TCD §3.3`)

Sobre el conjunto de las 8 celdas portadoras `P = {C1, C2, C3, C4, C13, C14, C15, C16}`, el subgrupo `<d, s> ≅ (Z2)²` (donde `d` invierte dirección `→ ↔ ←` globalmente y `s` alterna modalidad `⧠ ↔ ⿻` únicamente sobre portadores) actúa libre y transitivamente con estabilizador trivial:

$$\mathrm{Stab}(c_i) = \{e\} \qquad (\forall c_i \in P).$$

Al no existir ninguna celda portadora inmóvil, la estructura carece de centro u origen absoluto.

### 2.3 Criterios de clausura e invariancia verificados

- **`fixedPoint.pass1Hash`:** `a58d6c8e8eb8e655fd0da025af2e02808b9007f6f3318d31d8d074b36561693e` (idéntico entre motor vivo y núcleo formal).
- **Digest de referencia en `MANIFEST.sha256`:** `78c241d0fdb92e1891c4e679368cc75c6bf8de0244df979fc8b08fafb68e43d2`.
- **Invariancia `G`:** `390/390` en nominal; `389/390` en control negativo al corromper cualquier arista.
- **Índice histórico de acuerdo (`EXP-A`):** Fleiss $\kappa = 0.6871$ (`14` ítems, anotadores `A1/A2/A3`; no fundamenta el núcleo).

---

## 3. Las Seis Resonancias Externas y sus Fronteras Inmanentes

1. **Spencer-Brown (*Laws of Form*, 1969 — `A3, A4, R1, I1`):** La oscilación sin valor fijo en re-entradas `f = no-f` traduce `R1` (no-consumación) con período discreto dado por `G ≅ (Z2)³`. **Fronteras:** (i) *Laws of Form* es unipolar, mientras la TCD exige `13` tríadas y `78` nodos bifásicos (`adv`/`ret`); (ii) el **Teorema 3** prohíbe el cruce directo entre polos y exige mediación `P0/P2 → P1`; (iii) la dinámica queda acotada a `390` candidatos.
2. **William Lawvere, Cantor, Gödel y Lema de Yoneda (`A1, D12, C15, C17, R6, T12, I2, P1`):** La punto-sobreyectividad $A \to B^A$ correlaciona con `A1` y fuerza $f(b) = b$; el Lema de Yoneda ilustra `D12` mediante los `78` actos de `Ver`, y `T12` sigue exclusivamente la ruta prioritaria de **localización** sobre `G ≅ (Z2)³`. **Frontera:** clausura categórica sin fuga jerárquica a meta-categorías (`C17, R6`).
3. **Heinz von Foerster y Louis Kauffman (`D12, R2, R3, R4, R5, I3`):** Las eigenformas corresponden exactamente a los `13` pares `mirrorOf` de centro (`P1 ↔ P1`). **Frontera (`D12 / R3` vs. Recursión Temporal):**

| Parámetro | Cibernética de 2º Orden | Modelo TCD Canónico (`D12 / R3`) |
|---|---|---|
| **Génesis de la forma** | Eigenforma emergente por iteración temporal $S_{n+1} = \mathrm{Ops}(S_n)$ | Eigenforma dada inmanentemente en los `13` pares de centro `mirrorOf` |
| **Naturaleza de *Ver*** | Bucle de realimentación recursivo extendido en el tiempo | Acto idempotente, no involutivo y equivariante en un solo paso formal (`D12`) |
| **Estructura del espejo** | Reflejo como proceso adaptativo de ajuste de fase | `mirrorOf(a, b)` simétrica; *Ver* como sección asimétrica sobre `{a, b}` (`R3`) |

4. **Geometría `{4,3,3}` y Grupo Hiperoctaédrico `B4` (`D13, R6, T6, T8, I4`):** Característica de Euler $\chi = 16 - 32 + 24 - 8 = 0$ y dual 16-celdas `{3,3,4}` con `4` pares antipodales. **Frontera:** se separa explícitamente el grupo completo `B4` (orden `384`) del subgrupo operativo torsor `G ≅ (Z2)³` (orden `8`) y de la acción parcial `<d, s>` en la Figura 2.
5. **Vacío Cuántico y Efecto Casimir Dinámico (`P11, I5`):** Analogía meramente ilustrativa sobre simetría en pares mediados. **Frontera:** cero afirmación física empírica y separación estricta entre *partícula virtual* (QFT) y el dominio *virtual* de IOM/TCD (`LEX-1 / I5`).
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

## 6. Dictamen Final de Validación Ontológica (`§1.1`, `§2.2`, `§6`)

- **Identidad intrínseca de tríadas (`§1.1`):** En `IOM v1.10.0`, la identidad de cada tríada reside exclusivamente en el conjunto intrínseco de sus tres etiquetas constitutivas (`T01` `animal|humano|IA` .. `T13` `orientación|cuántico|dirección`) y no en su ordinal de presentación, previniendo la dependencia de contenedores ordinales exógenos.
- **Tabla de rectificaciones del diagrama de las dos líneas (`§2.2`):**

| Dimensión | Supuesto Superado (Versiones Previas) | Revisión TCD Vigente (Diciembre 2026) |
|---|---|---|
| **Polaridad de Términos** | Polaridad variable: dos líneas rectas y dos bucles por término | Polaridad fija: Recta entorno `{universo, internet, vacío, materia}` y Bucle habitante `{cuerpo, IA, virtual, real}` en 4 parejas mínimas fijas |
| **Acción de Operaciones** | Acción uniforme del grupo de Klein sobre 16 celdas | Operaciones parciales: $d$ global sobre 16 celdas; $s$ parcial exclusivamente sobre las 8 celdas portadoras de los Bloques 1 y 4 |
| **Estructura de Torsor** | Emparejamiento fijo universal y torsor $(\mathbb{Z}_2)^3$ rederivado de la figura | Dos torsores $\langle d, s\rangle \cong (\mathbb{Z}_2)^2$ de orden 4 en portadores con estabilizador trivial; Bloques 2 y 3 se duplican idénticamente |

- **Criterios de adecuación formal (`§6`):**
  1. **`DICT-1` Consistencia Lógica e Invariancia Simétrica (`VERIFICADA`):** `78 + 104 + 208 = 390` e invariancia `390/390` bajo `G ≅ (Z2)³` con fallo inmediato en control negativo (`389/390`).
  2. **`DICT-2` Verificabilidad y Trazabilidad Computable (`VALIDEZ ABSOLUTA`):** Digest SHA-256 de referencia en `MANIFEST.sha256` (`78c241d0fdb92e1891c4e679368cc75c6bf8de0244df979fc8b08fafb68e43d2`) e idempotencia `pass1Hash = pass2Hash`.
  3. **`DICT-3` Veredicto de Clausura Formal (`SATISFECHO`):** Cumple integralmente consistencia lógica, recontabilidad interna y fidelidad de traducción (acuerdo sustancial Fleiss $\kappa = 0.6871$ sobre 14 ítems y `A1/A2/A3`).
- **Dictamen final:** *«ONTOLOGÍA OPERACIONAL CERRADA, INMANENTE Y AUTOCONTENIDA, formalizada sin requerir contenedor exógeno alguno.»*
