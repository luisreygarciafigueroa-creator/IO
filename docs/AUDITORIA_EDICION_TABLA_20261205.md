# Auditoría y corrección rigurosa — *Edición de la tabla* (`6b9dbf46.pdf`, 5 dic 2026)

**Documento auditado:** [`public/assets/aistudio/Teor_a_completa_TCAAU___edici_n_de_la_tabla_6b9dbf46.pdf`](../public/assets/aistudio/Teor_a_completa_TCAAU___edici_n_de_la_tabla_6b9dbf46.pdf) (41 pp., 5 de diciembre de 2026).  
**Tratado formal corregido:** [`docs/tcd_dos_lineas.tex`](tcd_dos_lineas.tex) (`TCD v1.10.0 · R-1..R-16 · C-1 · T0–T4`).  
**Lámina bilateral vigente verificada:** [`public/assets/aistudio/1796507028106_21cb82f4.png`](../public/assets/aistudio/1796507028106_21cb82f4.png) (matriz `16 × 2` uniforme `R-B-B-R`, cubos duales `{4,3,3}` y alternancia `int./ext.`).

---

## 1. Dictamen de análisis: seis defectos graves (`R-11..R-16`) y cuatro defectos menores

La *Edición de la tabla* (`6b9dbf46.pdf`) promueve la tabla de 16 filas del 5 de diciembre a **Figura 2**, desplaza la edición de las dos líneas del 1 de diciembre a **Figura 3 (p. 15)** y archiva la lámina de las 16:57 del 28 de noviembre (`LR_e59ef9ae.jpg`) en `§7.6.5` (p. 16). Aunque ese reordenamiento de figuras es coherente con el historial del corpus, el PDF contiene **contradicciones matemáticas, visuales y combinatorias graves** que deben corregirse antes de su integración definitiva:

| ID | Páginas del PDF | Defecto detectado | Corrección rigurosa aplicada |
|---|---|---|---|
| **R-11** | p. 13 (`Figura 2`) | La imagen en color incrustada (`535 × 2048`) está pintada sobre el borrador previo `B1(RBBR)–B2(BRRB)–B3(RBBR)–B4(BRRB)` (`IO_c803d324.png`), donde B2 y B4 invierten el ritmo `R-B-B-R` y rompen el espejo central `k ↔ 17−k` (p. ej., fila 8 `bucle` ↔ fila 9 `recta`). | La lámina bilateral vigente es `1796507028106_21cb82f4.png` con ritmo uniforme **`R-B-B-R`** en `B1–B4`, alternancia `int./ext.` por paridad de bloque y preservación exacta del espejo `k ↔ 17−k`. La imagen cromática de p. 13 se preserva como registro histórico de coloración sobre la maqueta previa `B-R-R-B`, proyectando su código cromático sobre `R-B-B-R`. |
| **R-12** | p. 13 (pie), p. 14 (tabla y texto), p. 17, p. 22, pp. 37–38 | Se afirma que *"cada celda es la diagonal de un bloque de 2 × 2 y lleva dos líneas, una recta y una en bucle, del mismo estilo"* y *"ocho celdas de cada estilo"*. En consecuencia, la **tabla completa de la p. 14** (`1..16`) es falsa en todas sus filas: colapsa dos filas bilaterales en pares mono-etiqueta inexistentes (`cuerpo/cuerpo`, `internet/internet`, `universo/universo`, `IA/IA`) o cruces inexistentes (`vacío/virtual`, `materia/real`), y atribuye un único estilo por fila. | Ninguna fila de la tabla del 5 de diciembre mezcla `recta` y `bucle`, ni tiene un solo estilo: **8 filas son puramente de `recta`** (`#1,4,5,8,9,12,13,16`) y **8 filas son puramente de `bucle`** (`#2,3,6,7,10,11,14,15`). Cada una de las **16 filas** enfrenta **dos trazas opuestas** (`1 ⧠ continua` vs `1 ⿻ superpuesta`, y `1 +` vs `1 −`), totalizando **32 trazas** (`16 ⧠ + 16 ⿻`). Lo de *"una recta y una en bucle del mismo estilo"* pertenecía a la edición anterior del 1 de diciembre (`Figura 3`, p. 15). |
| **R-13** | p. 16 (`§7.6.5`) | Afirma falsamente: *"Una segunda lámina del mismo diagrama (blanco sobre negro, matriz 16 × 2) se comprobó celda por celda contra la transcripción (p. 14) y coincide en las dieciséis celdas."* | En realidad, ni la lámina blanco sobre negro (`1796507028106_21cb82f4.png`) coincide con la imagen en color de p. 13 (difieren en las 8 filas de B2 y B4) ni ninguna de las dos coincide con la tabla errónea de la p. 14. La transcripción verificada celda por celda es la tabla bilateral de `16 filas × 2 columnas` de `docs/tcd_dos_lineas.tex` (`§5.1`) y `iomEngine.ts`. |
| **R-14** | p. 14 (*"Los colores"*), p. 38 | Afirma: *"La recta toma un color y el bucle el otro, con la flecha en el color contrario; impares {azul, amarillo}, pares {verde, rojo}."* La propia imagen de la p. 13 lo refuta fila por fila. | **Código cromático exacto verificado en p. 13:** cada fila usa simultáneamente los **4 colores**: `{azul, amarillo}` en una columna y `{verde, rojo}` en la opuesta. En dominios (`B2, B3`), `vacío = azul` / `virtual = amarillo` (`⿻`) portan `{azul, amarillo}`, y `materia = verde` / `real = rojo` (`⧠`) portan `{verde, rojo}` (palabra en su color fijo, flecha en el color compañero). En portadores (`B1, B4`), `⧠` porta `{azul, amarillo}` y `⿻` porta `{verde, rojo}`, recorriendo cada portador los **4 colores exactamente 1 vez**. |
| **R-15** | p. 14 (*"Reflejo y espejo"* y *"El teseracto"*), p. 15, p. 17, p. 38 | Contradice la propia tabla de p. 14 y la geometría del diagrama al escribir que *"el espejo ya no invierte las direcciones: las conserva"* y al referirse a *"los dos teseractos de la tabla"*. Además p. 14 (*"Lo que queda abierto"*) incluye supuestos problemas fabricados por su tabla errónea (p. ej. órdenes de pares de colores). | El separador central `--- espejo ---` (`k ↔ 17−k`) sobre `1796507028106_21cb82f4.png` **conserva el tipo de línea (`recta/bucle`) y los estilos (`⧠/⿻`)** e **invierte los sentidos (`+ ↔ −`) y la posición de flecha (`int. ↔ ext.`)**, coincidiendo en `B2 ↔ B3` exactamente con `d_D`. El teseracto `{4,3,3}` es **uno solo** (como corrige la propia p. 16), mostrado arriba y abajo en sus **dos proyecciones cúbicas duales** (sup. `⧠/⿻`, inf. `⿻/⧠`). La estructura de `16 × 2` se descompone en cuatro órbitas libres de tamaño 4 bajo `(Z₂)²`: `⟨h, d_P⟩` en `{1,2,13,14}`, `{3,4,15,16}` y `⟨h, d_D⟩` en `{5,8,9,12}`, `{6,7,10,11}`. |
| **R-16** | p. 23 (`§11.1`) | La tabla de coordenadas binarias de `{T₁,…,T₈}` asigna `T₂=(1,0,0), T₃=(0,1,0), T₄=(0,0,1), T₅=(1,1,1), T₆=(0,1,1), T₇=(1,0,1), T₈=(1,1,0)`, emparejando `σ=(1,0,0)` con `(T₁,T₂)` en vez de `(T₁,T₅)`, rompiendo la bipartición de paridad `{T₁..T₄}` vs `{T₅..T₈}` y atribuyendo los pares antipodales del Teorema 8 a `στρ=(1,1,1)` en lugar de a `σ`. | Corrección verificada en base `(σ, τ, ρ)` desde `T₁=(0,0,0)`: paridad par `T₁=(0,0,0), T₂=(1,0,1), T₃=(0,1,1), T₄=(1,1,0)`; paridad impar `T₅=(1,0,0), T₆=(0,0,1), T₇=(1,1,1), T₈=(0,1,0)`. Así `σ=(1,0,0)` induce exactamente los pares antipodales `(T₁,T₅)(T₂,T₆)(T₃,T₇)(T₄,T₈)` (Teorema 5 y Teorema 8), mientras `στρ=(1,1,1)` induce `(17)(28)(35)(46)`. |

Observaciones técnicas adicionales heredadas (**§11.3–§11.4**, pp. 4, 24–25, 38 y **§7.7**, p. 18):
1. El texto sigue citando `measure_invariance.py` y un prefijo `a58d6c8e…` sin separar el digest legado (`JSON.stringify`, `a58d6c8e...693e`) del digest normativo **C-1** (RFC 8785 + UTF-8 + NFC + enteros discretos + exclusión R-4: `debae19a...43ac`) ni el control negativo dual (`T2b = 389/390` y `T2a = 382/390` en órbita 8), ahora formalizado en el protocolo ejecutable `T0–T4`.
2. En la p. 14 queda bien señalada la observación abierta real sobre la ausencia de `humano` (`T01`) y de `Mictlán` (`A8`, `mictlan_present = false`) en las 16 filas, así como la correspondencia abierta `16 ↔ 8` (celdas de la tabla vs configuraciones `T₁..T₈`) y `T12` / `P1–P7`.
3. En la p. 18 (`Figura 5` del 25 de noviembre), `Internet` lleva mayúscula inicial en la lámina histórica frente a `internet` en minúscula en la `Figura 4` (errata gráfica menor sin impacto en los invariantes `32 trazas / 8 flechas / ciclo de cuatro`).

---

## 2. Transcripción bilateral y cromática corregida (sustituye p. 14 de `6b9dbf46.pdf`)

Regla cromática sobre la tabla bilateral vigente `R-B-B-R` (`1796507028106_21cb82f4.png`) integrando el código de colores verificado de la p. 13:
- **Colores de base (dominios fijos):** `vacío` (`⿻`) = **azul**, `virtual` (`⿻`) = **amarillo**, `materia` (`⧠`) = **verde**, `real` (`⧠`) = **rojo** (en B2/B3 la flecha toma el color compañero del mismo par).
- **Portadores (`B1, B4`):** `⧠` porta el par `{azul, amarillo}` y `⿻` porta el par `{verde, rojo}`. Cada portador aparece exactamente **1 vez en cada uno de los 4 colores**.

| Fila | Bloque | Tipo | Flecha | Columna Izquierda (estilo · color palabra / color flecha) | Columna Derecha (estilo · color palabra / color flecha) |
|---:|---:|:---:|:---:|---|---|
| 1 | B1 | `recta` | `int.` | `cuerpo ⧠ →` (`+`, **azul** / flecha **amarillo**) | `← ⿻ internet` (`−`, **verde** / flecha **rojo**) |
| 2 | B1 | `bucle` | `ext.` | `⟲ ⿻ internet` (`−`, **rojo** / flecha **verde**) | `cuerpo ⧠ ⟳` (`+`, **amarillo** / flecha **azul**) |
| 3 | B1 | `bucle` | `ext.` | `⟳ ⧠ universo` (`+`, **amarillo** / flecha **azul**) | `IA ⿻ ⟲` (`−`, **rojo** / flecha **verde**) |
| 4 | B1 | `recta` | `int.` | `IA ⿻ ←` (`−`, **verde** / flecha **rojo**) | `→ ⧠ universo` (`+`, **azul** / flecha **amarillo**) |
| — | `reflejo` | — | — | `1 ↔ 8, 2 ↔ 7, 3 ↔ 6, 4 ↔ 5` | invierte `⧠ ↔ ⿻`, estilos, sentidos y `int. ↔ ext.` |
| 5 | B2 | `recta` | `ext.` | `→ ⧠ materia` (`+`, **verde** / flecha **rojo**) | `vacío ⿻ ←` (`−`, **azul** / flecha **amarillo**) |
| 6 | B2 | `bucle` | `int.` | `virtual ⿻ ⟲` (`−`, **amarillo** / flecha **azul**) | `⟳ ⧠ real` (`+`, **rojo** / flecha **verde**) |
| 7 | B2 | `bucle` | `int.` | `real ⧠ ⟳` (`+`, **rojo** / flecha **verde**) | `⟲ ⿻ virtual` (`−`, **amarillo** / flecha **azul**) |
| 8 | B2 | `recta` | `ext.` | `← ⿻ vacío` (`−`, **azul** / flecha **amarillo**) | `materia ⧠ →` (`+`, **verde** / flecha **rojo**) |
| — | `espejo` | — | — | `k ↔ 17 − k` (eje central) | conserva `recta/bucle` y `⧠/⿻`; invierte `+ ↔ −` y `int. ↔ ext.` |
| 9 | B3 | `recta` | `int.` | `vacío ⿻ →` (`+`, **azul** / flecha **amarillo**) | `← ⧠ materia` (`−`, **verde** / flecha **rojo**) |
| 10 | B3 | `bucle` | `ext.` | `⟲ ⧠ real` (`−`, **rojo** / flecha **verde**) | `virtual ⿻ ⟳` (`+`, **amarillo** / flecha **azul**) |
| 11 | B3 | `bucle` | `ext.` | `⟳ ⿻ virtual` (`+`, **amarillo** / flecha **azul**) | `real ⧠ ⟲` (`−`, **rojo** / flecha **verde**) |
| 12 | B3 | `recta` | `int.` | `materia ⧠ ←` (`−`, **verde** / flecha **rojo**) | `→ ⿻ vacío` (`+`, **azul** / flecha **amarillo**) |
| — | `reflejo` | — | — | `9 ↔ 16, 10 ↔ 15, 11 ↔ 14, 12 ↔ 13` | invierte `⧠ ↔ ⿻`, estilos, sentidos y `int. ↔ ext.` |
| 13 | B4 | `recta` | `ext.` | `→ ⿻ cuerpo` (`+`, **rojo** / flecha **verde**) | `internet ⧠ ←` (`−`, **azul** / flecha **amarillo**) |
| 14 | B4 | `bucle` | `int.` | `internet ⧠ ⟲` (`−`, **amarillo** / flecha **azul**) | `⟳ ⿻ cuerpo` (`+`, **verde** / flecha **rojo**) |
| 15 | B4 | `bucle` | `int.` | `universo ⿻ ⟳` (`+`, **rojo** / flecha **verde**) | `⟲ ⧠ IA` (`−`, **amarillo** / flecha **azul**) |
| 16 | B4 | `recta` | `ext.` | `← ⧠ IA` (`−`, **azul** / flecha **amarillo**) | `universo ⿻ →` (`+`, **verde** / flecha **rojo**) |
