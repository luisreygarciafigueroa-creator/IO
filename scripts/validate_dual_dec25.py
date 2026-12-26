#!/usr/bin/env python3
"""Suite de validación — Diagrama Canónico v1.1.0, edición dual de dos láminas
(25 de diciembre de 2026: Lado A + Lado B, 32 tarjetas, clausura completa K₄,₄,
cruces de cuatro teseractos en dualidad de 90° y grupo ⟨OPP, NEI, VH, AB⟩ ≅ (ℤ₂)⁴).

Referencias canónicas exclusivas de la edición dual:
- Lado A: public/assets/aistudio/lado_A_210306e0.jpg
  (2048×1990, 667.904 B, MD5 3a67c4e856ae97480854881286ee1084,
   SHA-256 210306e06c18bcfec5af7787fef72b2162ce90f6c145b7c17554f7eb8320e9f2)
- Lado B: public/assets/aistudio/lado_B_7d101082.jpg
  (2048×2220, 605.596 B, MD5 889be283bf01e08035101c6b089d8785,
   SHA-256 7d1010828db881e8fb810ac02b3205a7f2f2531448d30bf1c362261bd354dd96)

Transcripción verificada sobre recortes enderezados en el marco local de lectura
de cada brazo (sin rótulo textual en el centro de ninguna lámina):
- Lado A (tarjetas 1–16): arriba 1–4 (0°), abajo 5–8 (180°),
  izquierda 9–12 (-90°), derecha 13–16 (+90°).
- Lado B (tarjetas 17–32): arriba 17–20 (+90°), abajo 21–24 (+90°),
  izquierda 25–28 (0°), derecha 29–32 (0°).

Pruebas:
- T5-a transcripción: 32 tarjetas (16 en Lado A, 16 en Lado B), numeración y brazos.
- T5-b simetría: transversal por brazo, cubo por dominio, roles por brazo,
  regla de fase dual (en Lado A por término; en Lado B por línea inversa) y
  polaridad exacta por (lado, brazo, línea).
- T5-c involuciones y grupo: Klein V₄ (OPP, NEI, COM) en Lado A y en Lado B,
  más VH y AB conmutando entre sí para formar (ℤ₂)⁴ con 2 órbitas de 16 tarjetas.
- T5-d clausura K₄,₄: confinamiento por identidad trans-panel §7.7.2,
  A ∩ B = ∅, A ∪ B = 16/16 pares (término, dominio) distintos × 2 apariciones.
- T5-e geometría y balance: dualidad de 90° en cruces de 4 teseractos,
  rotaciones de brazos y conteo exacto de flechas (4×4 por lado, 8×4 total).
- T5-f control negativo exhaustivo: toda mutación de un campo (416) y todo
  intercambio de contenido entre tarjetas C(32,2) = 496 debe detectarse.

Dictamen [V] y código de salida 0 si todo pasa.
"""
from collections import Counter
import itertools
import sys

# n, lado, brazo, pos, término, rol_izq, fase, rol_der, dominio, cubo, flecha, rot_deg
TARJETAS_32 = [
    # Lado A (1–16)
    (1,  "A", "arriba",    1, "internet", "ind", "evolución",  "tot", "vacío",   "⿻", "→",   0),
    (2,  "A", "arriba",    2, "cuerpo",   "ind", "involución", "tot", "real",    "⧠", "↺",   0),
    (3,  "A", "arriba",    3, "universo", "ind", "evolución",  "tot", "materia", "⧠", "→",   0),
    (4,  "A", "arriba",    4, "IA",       "ind", "involución", "tot", "virtual", "⿻", "↺",   0),
    (5,  "A", "abajo",     1, "internet", "tot", "evolución",  "ind", "vacío",   "⿻", "←", 180),
    (6,  "A", "abajo",     2, "cuerpo",   "tot", "involución", "ind", "real",    "⧠", "↻", 180),
    (7,  "A", "abajo",     3, "universo", "tot", "evolución",  "ind", "materia", "⧠", "←", 180),
    (8,  "A", "abajo",     4, "IA",       "tot", "involución", "ind", "virtual", "⿻", "↻", 180),
    (9,  "A", "izquierda", 1, "internet", "ind", "evolución",  "tot", "real",    "⧠", "↺", -90),
    (10, "A", "izquierda", 2, "cuerpo",   "ind", "involución", "tot", "vacío",   "⿻", "→", -90),
    (11, "A", "izquierda", 3, "universo", "ind", "evolución",  "tot", "virtual", "⿻", "↺", -90),
    (12, "A", "izquierda", 4, "IA",       "ind", "involución", "tot", "materia", "⧠", "→", -90),
    (13, "A", "derecha",   1, "internet", "tot", "evolución",  "ind", "real",    "⧠", "↻",  90),
    (14, "A", "derecha",   2, "cuerpo",   "tot", "involución", "ind", "vacío",   "⿻", "←",  90),
    (15, "A", "derecha",   3, "universo", "tot", "evolución",  "ind", "virtual", "⿻", "↻",  90),
    (16, "A", "derecha",   4, "IA",       "tot", "involución", "ind", "materia", "⧠", "←",  90),
    # Lado B (17–32)
    (17, "B", "arriba",    1, "internet", "ind", "involución", "tot", "materia", "⧠", "←",  90),
    (18, "B", "arriba",    2, "cuerpo",   "ind", "evolución",  "tot", "virtual", "⿻", "↻",  90),
    (19, "B", "arriba",    3, "universo", "ind", "involución", "tot", "vacío",   "⿻", "←",  90),
    (20, "B", "arriba",    4, "IA",       "ind", "evolución",  "tot", "real",    "⧠", "↻",  90),
    (21, "B", "abajo",     1, "internet", "tot", "involución", "ind", "materia", "⧠", "→",  90),
    (22, "B", "abajo",     2, "cuerpo",   "tot", "evolución",  "ind", "virtual", "⿻", "↺",  90),
    (23, "B", "abajo",     3, "universo", "tot", "involución", "ind", "vacío",   "⿻", "→",  90),
    (24, "B", "abajo",     4, "IA",       "tot", "evolución",  "ind", "real",    "⧠", "↺",  90),
    (25, "B", "izquierda", 1, "internet", "tot", "evolución",  "ind", "virtual", "⿻", "↺",   0),
    (26, "B", "izquierda", 2, "cuerpo",   "tot", "involución", "ind", "materia", "⧠", "→",   0),
    (27, "B", "izquierda", 3, "universo", "tot", "evolución",  "ind", "real",    "⧠", "↺",   0),
    (28, "B", "izquierda", 4, "IA",       "tot", "involución", "ind", "vacío",   "⿻", "→",   0),
    (29, "B", "derecha",   1, "internet", "ind", "evolución",  "tot", "virtual", "⿻", "↻",   0),
    (30, "B", "derecha",   2, "cuerpo",   "ind", "involución", "tot", "materia", "⧠", "←",   0),
    (31, "B", "derecha",   3, "universo", "ind", "evolución",  "tot", "real",    "⧠", "↻",   0),
    (32, "B", "derecha",   4, "IA",       "ind", "involución", "tot", "vacío",   "⿻", "←",   0),
]

CRUZ_TESERACTOS = {
    "A": {"arriba": "ext_⿻/int_⧠", "abajo": "ext_⿻/int_⧠", "izquierda": "ext_⧠/int_⿻", "derecha": "ext_⧠/int_⿻"},
    "B": {"arriba": "ext_⧠/int_⿻", "abajo": "ext_⧠/int_⿻", "izquierda": "ext_⿻/int_⧠", "derecha": "ext_⿻/int_⧠"},
}

CUBO = {"materia": "⧠", "real": "⧠", "vacío": "⿻", "virtual": "⿻"}
LINEA = {"materia": "recta", "vacío": "recta", "real": "bucle", "virtual": "bucle"}
IDENTIDAD = {"internet": "cuerpo", "cuerpo": "internet", "universo": "IA", "IA": "universo"}
DIAGONAL = {"vacío": "real", "real": "vacío", "materia": "virtual", "virtual": "materia"}
MISMA_LINEA = {"vacío": "materia", "materia": "vacío", "real": "virtual", "virtual": "real"}
OPUESTO = {"arriba": "abajo", "abajo": "arriba", "izquierda": "derecha", "derecha": "izquierda"}
INVERTIDA = {"→": "←", "←": "→", "↺": "↻", "↻": "↺"}

# Polaridad esperada por (lado, brazo): (rol_izq, flecha_recta, flecha_bucle, rot_deg)
POLARIDAD = {
    ("A", "arriba"):    ("ind", "→", "↺",   0),
    ("A", "abajo"):     ("tot", "←", "↻", 180),
    ("A", "izquierda"): ("ind", "→", "↺", -90),
    ("A", "derecha"):   ("tot", "←", "↻",  90),
    ("B", "arriba"):    ("ind", "←", "↻",  90),
    ("B", "abajo"):     ("tot", "→", "↺",  90),
    ("B", "izquierda"): ("tot", "→", "↺",   0),
    ("B", "derecha"):   ("ind", "←", "↻",   0),
}

FALLOS = []


def prueba(nombre, ok):
    print(("PASS " if ok else "FAIL ") + nombre)
    if not ok:
        FALLOS.append(nombre)


def opp_map(n):
    off = 0 if n <= 16 else 16
    r = n - off
    return off + (r + 4 if ((r - 1) % 8) < 4 else r - 4)


def nei_map(n):
    return n + 1 if n % 2 == 1 else n - 1


def vh_map(n):
    off = 0 if n <= 16 else 16
    r = n - off
    return off + (r + 8 if r <= 8 else r - 8)


def ab_map(n):
    return n + 16 if n <= 16 else n - 16


def leyes(T):
    por = {t[0]: t for t in T}
    if sorted(por) != list(range(1, 33)):
        return False
    for lado in ("A", "B"):
        for brazo in ("arriba", "abajo", "izquierda", "derecha"):
            sub = [t for t in T if t[1] == lado and t[2] == brazo]
            if len(sub) != 4:
                return False
            if sorted(t[4] for t in sub) != ["IA", "cuerpo", "internet", "universo"]:
                return False
            if sorted(t[8] for t in sub) != ["materia", "real", "vacío", "virtual"]:
                return False
            if [t[4] for t in sub] != ["internet", "cuerpo", "universo", "IA"]:
                return False
    for t in T:
        n, lado, brazo, pos, term, ri, fase, rd, dom, cubo, flecha, rot = t
        if {ri, rd} != {"ind", "tot"}:
            return False
        if cubo != CUBO[dom]:
            return False
        # Regla de fase dual:
        # Lado A -> por término ({internet, universo}=evolución, {cuerpo, IA}=involución)
        # Lado B -> por línea inversa (bucle=evolución, recta=involución)
        if lado == "A":
            exp_fase = "evolución" if term in ("internet", "universo") else "involución"
        else:
            exp_fase = "evolución" if LINEA[dom] == "bucle" else "involución"
        if fase != exp_fase:
            return False
        exp_ri, exp_recta, exp_bucle, exp_rot = POLARIDAD[(lado, brazo)]
        if ri != exp_ri or rot != exp_rot:
            return False
        if flecha != (exp_recta if LINEA[dom] == "recta" else exp_bucle):
            return False
    # Clausura completa K₄,₄ por identidad trans-panel §7.7.2
    dom_a, dom_b = {}, {}
    for t in T:
        target = dom_a if t[1] == "A" else dom_b
        target.setdefault(t[4], set()).add(t[8])
    if dom_a.get("internet") != {"vacío", "real"} or dom_a.get("cuerpo") != {"vacío", "real"}:
        return False
    if dom_a.get("universo") != {"materia", "virtual"} or dom_a.get("IA") != {"materia", "virtual"}:
        return False
    if dom_b.get("internet") != {"materia", "virtual"} or dom_b.get("cuerpo") != {"materia", "virtual"}:
        return False
    if dom_b.get("universo") != {"vacío", "real"} or dom_b.get("IA") != {"vacío", "real"}:
        return False
    pares_a = {(t[4], t[8]) for t in T if t[1] == "A"}
    pares_b = {(t[4], t[8]) for t in T if t[1] == "B"}
    if len(pares_a) != 8 or len(pares_b) != 8 or (pares_a & pares_b):
        return False
    if len(pares_a | pares_b) != 16:
        return False
    if any(v != 2 for v in Counter((t[4], t[8]) for t in T).values()):
        return False
    return True


def involuciones_grupo(T):
    por = {t[0]: t for t in T}
    # OPP en ambos lados
    for n in range(1, 33):
        x, y = por[n], por[opp_map(n)]
        if not (
            y[1] == x[1] and y[2] == OPUESTO[x[2]] and y[3] == x[3]
            and y[4] == x[4] and y[8] == x[8] and y[6] == x[6]
            and y[9] == x[9] and y[10] == INVERTIDA[x[10]] and y[5] == x[7]
        ):
            return False
    # NEI en ambos lados (empareja por identidad trans-panel §7.7.2)
    for n in range(1, 33):
        x, y = por[n], por[nei_map(n)]
        if not (
            y[1] == x[1] and y[2] == x[2]
            and y[4] == IDENTIDAD[x[4]] and y[8] == DIAGONAL[x[8]]
            and y[6] != x[6] and y[9] != x[9] and y[5] == x[5]
            and (y[10] in ("→", "↺")) == (x[10] in ("→", "↺"))
        ):
            return False
    # VH (vertical <-> horizontal en mismo lado)
    for n in range(1, 33):
        x, y = por[n], por[vh_map(n)]
        if not (y[1] == x[1] and y[3] == x[3] and y[4] == x[4] and y[8] == DIAGONAL[x[8]] and y[9] != x[9]):
            return False
        if x[1] == "A" and y[6] != x[6]:
            return False
        if x[1] == "B" and y[6] == x[6]:
            return False
    # AB (lado A <-> lado B, mismo brazo y posición -> misma línea, cubo opuesto)
    for n in range(1, 33):
        x, y = por[n], por[ab_map(n)]
        if not (y[1] != x[1] and y[2] == x[2] and y[3] == x[3] and y[4] == x[4] and y[8] == MISMA_LINEA[x[8]] and y[9] != x[9]):
            return False
        if x[2] in ("arriba", "abajo"):
            if not (y[6] != x[6] and y[10] == INVERTIDA[x[10]] and y[5] == x[5]):
                return False
        else:
            if not (y[6] == x[6] and y[10] == x[10] and y[5] == x[7]):
                return False
    # Conmutación exacta de ⟨OPP, NEI, VH, AB⟩ ≅ (ℤ₂)⁴
    gens = [opp_map, nei_map, vh_map, ab_map]
    for f in gens:
        if not all(f(f(n)) == n for n in range(1, 33)):
            return False
    for f, g in itertools.combinations(gens, 2):
        if not all(f(g(n)) == g(f(n)) for n in range(1, 33)):
            return False
    # Exactamente 2 órbitas de tamaño 16
    seen, orbits = set(), []
    for n in range(1, 33):
        if n in seen:
            continue
        orb, stack = set(), [n]
        while stack:
            cur = stack.pop()
            if cur in orb:
                continue
            orb.add(cur)
            for f in gens:
                stack.append(f(cur))
        seen |= orb
        orbits.append(sorted(orb))
    return len(orbits) == 2 and all(len(o) == 16 for o in orbits)


# T5-a transcripción
prueba(
    "T5-a transcripción: 32 tarjetas (16 A + 16 B), numeración y brazos",
    len(TARJETAS_32) == 32
    and [t[0] for t in TARJETAS_32] == list(range(1, 33))
    and sum(1 for t in TARJETAS_32 if t[1] == "A") == 16
    and sum(1 for t in TARJETAS_32 if t[1] == "B") == 16,
)

# T5-b simetría
prueba(
    "T5-b simetría: transversal, cubo, roles, fase dual y polaridad por (lado, brazo)",
    leyes(TARJETAS_32),
)

# T5-c involuciones y grupo (ℤ₂)⁴
prueba(
    "T5-c grupo: Klein V₄ en Lado A y Lado B + ⟨OPP, NEI, VH, AB⟩ ≅ (ℤ₂)⁴ (2 órbitas × 16)",
    involuciones_grupo(TARJETAS_32),
)

# T5-d clausura completa K₄,₄
pares_a = {(t[4], t[8]) for t in TARJETAS_32 if t[1] == "A"}
pares_b = {(t[4], t[8]) for t in TARJETAS_32 if t[1] == "B"}
prueba(
    "T5-d clausura K₄,₄: A∩B=∅, A∪B=16/16 pares (término, dominio) × 2 apariciones",
    len(pares_a) == 8 and len(pares_b) == 8 and not (pares_a & pares_b)
    and len(pares_a | pares_b) == 16
    and all(v == 2 for v in Counter((t[4], t[8]) for t in TARJETAS_32).values()),
)

# T5-e geometría y balance de flechas
flechas_a = Counter(t[10] for t in TARJETAS_32 if t[1] == "A")
flechas_b = Counter(t[10] for t in TARJETAS_32 if t[1] == "B")
flechas_all = Counter(t[10] for t in TARJETAS_32)
dual_cruz = all(
    CRUZ_TESERACTOS["A"][b] != CRUZ_TESERACTOS["B"][b]
    for b in ("arriba", "abajo", "izquierda", "derecha")
)
prueba(
    "T5-e geometría: cruces en dualidad de 90° y balance 4×4 por lado / 8×4 total",
    dual_cruz
    and all(flechas_a[k] == 4 for k in ("→", "←", "↺", "↻"))
    and all(flechas_b[k] == 4 for k in ("→", "←", "↺", "↻"))
    and all(flechas_all[k] == 8 for k in ("→", "←", "↺", "↻")),
)

# T5-f control negativo exhaustivo (mutaciones de un campo + intercambios de contenido)
mutaciones = det_mut = 0
CAMPOS = [
    (4, ["universo", "internet", "IA", "cuerpo"]),
    (5, ["ind", "tot"]),
    (6, ["evolución", "involución"]),
    (7, ["ind", "tot"]),
    (8, ["materia", "vacío", "real", "virtual"]),
    (9, ["⧠", "⿻"]),
    (10, ["→", "←", "↺", "↻"]),
]
for i, t in enumerate(TARJETAS_32):
    for campo, valores in CAMPOS:
        for v in valores:
            if v == t[campo]:
                continue
            mutaciones += 1
            M = list(TARJETAS_32)
            fila = list(t)
            fila[campo] = v
            M[i] = tuple(fila)
            if not (leyes(M) and involuciones_grupo(M)):
                det_mut += 1

intercambios = det_int = 0
for i, j in itertools.combinations(range(32), 2):
    intercambios += 1
    M = list(TARJETAS_32)
    a, b = list(M[i]), list(M[j])
    a[4:11], b[4:11] = b[4:11], a[4:11]
    M[i], M[j] = tuple(a), tuple(b)
    if not (leyes(M) and involuciones_grupo(M)):
        det_int += 1

prueba(
    f"T5-f control negativo: {det_mut}/{mutaciones} mutaciones y "
    f"{det_int}/{intercambios} intercambios detectados",
    det_mut == mutaciones and det_int == intercambios,
)

if FALLOS:
    print("[X] FALLOS:", FALLOS)
    sys.exit(1)
print(
    f"[V] 32 CONFIGURACIONES DUALES (LADO A + LADO B) VERIFICADAS EXITOSAMENTE "
    f"— {det_mut + det_int}/{mutaciones + intercambios} variantes corruptas rechazadas"
)
