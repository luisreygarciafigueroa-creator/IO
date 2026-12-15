# Nota de errata — Dictamen técnico de auditoría y verificación algebraica IOM/TCD v1.1.0

Documento acompañado: *Dictamen técnico de auditoría y verificación algebraica:
clausura combinatoria, grupo de Klein V₄ y suite determinista IOM/TCD v1.1.0*
(169.561 bytes; SHA-256 `3fa3be3f…7edd8a`), recibido el 15 de diciembre de 2026.

El dictamen audita correctamente el núcleo combinatorio y el Diagrama Canónico
v1.1.0 vigente (autoemparejamiento corregido del 14 de diciembre de 2026, fase
por línea): las órbitas de Klein V₄ {1,2,7,8}, {3,4,5,6}, {9,10,13,14} y
{11,12,15,16} son exactas, la suite vigente (144 líneas, 7.284 bytes) se
re-ejecutó con código de salida 0 y control negativo exhaustivo (208/208
mutaciones y 120/120 intercambios detectados), y las líneas P1–P7, T12,
16↔8 y R-10 constan como canceladas. La presente nota corrige los puntos en
que el veredicto «VERIFICADO V» se extiende a afirmaciones que no constan
verificadas, sin alterar ese alcance.

## Correcciones

1. **Huella C-1 (§3.2 y §4.1, criterio T1).** La huella `6f34ce3e…` de
   13.252 bytes se presenta como evaluación local determinista con doble
   pasada idempotente. En la auditoría del 8 de diciembre de 2026 esa huella
   constaba entre las huellas históricas no cubiertas por la suite; la
   idempotencia efectivamente ejecutada entonces fue sobre el payload propio
   de la suite (SHA-256 `9b882f5a…`). El estándar C-1/RFC 8785 tampoco
   aparece en el texto canónico del 14 de diciembre. Estado correcto:
   **REPORTADO R**, no verificado.
2. **Estabilizador {e, φι} (§4.1, criterio T2).** Se da por verificado,
   pero ninguna suite lo ha computado; ya constaba así el 8 de diciembre.
   La palabra «estabilizador» no aparece en el texto canónico. Estado
   correcto: **no computado**.
3. **Invariancia (§4.1, criterio T2).** Dice 390/390; la medida ejecutada
   fue **3120/3120** (390 candidatos × 8 elementos de H). El 389/390 es el
   control negativo, con otro denominador.
4. **Líneas abiertas (§5.2).** «Sin líneas de investigación activas
   pendientes» no se sostiene: el texto canónico deja abiertos, entre otros,
   la ausencia de humano entre los centros de mediación, las lecturas del
   4 de diciembre y el mapeo de las 16 configuraciones a las celdas, a
   §5.2 y a las 8 configuraciones.
5. **Fecha de cancelación (§3.2 y §5.2).** Dice «7 de diciembre de 2026»;
   la cancelación formal de P1–P7, T12, 16↔8 y R-10 fue el **8 de
   diciembre de 2026**.
6. **Huellas citadas (§5.1).** El hash de imagen `c1433db3…1b5d1` no
   corresponde a la lámina corregida del autor (SHA-256 `20d8fd01…acc2d`);
   el script se escribe «bf863985apy» y su huella como `bf863985aaa2d173`,
   cuando el SHA-256 real de la suite subida es `bf8639850bdc25a0…fe2d173`.

## Alcance del veredicto, con la errata

VERIFICADO V: núcleo combinatorio (78 nodos, 390 candidatos, 39 pares,
Teorema 3), invariancia 3120/3120 con control negativo 389/390, y el
Diagrama Canónico v1.1.0 vigente con sus leyes e involuciones de Klein.
REPORTADO R: huella C-1 histórica y coeficiente κ = 0,6871.
CANCELADO C: P1–P7, T12, 16↔8 y R-10 (8 de diciembre de 2026).
