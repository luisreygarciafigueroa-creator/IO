# -*- coding: utf-8 -*-
"""
================================================================================
SUITE DE VALIDACIÓN Y AUDITORÍA DETERMINISTA - SISTEMA IOM/TCD v1.1.0
Referencia canónica exclusiva: composición principal del 14 de diciembre de
2026 (declarada principal por el autor ese día; Figura 2 de la edición del
14-dic-2026, SHA-256 965d592e...40e96ad). Cada término se empareja consigo
mismo a través del cubo de mediación.

Dieciséis tarjetas 3x3 en cuatro brazos en torno a la cruz de teseractos:
arriba 1-4, abajo 5-8, izquierda 9-12, derecha 13-16.

Pruebas aplicadas:
- [T4-a] Clausura: el dominio fija fase, estilo de cubo y tipo de línea.
- [T4-b] Consistencia geométrica: polaridad por brazo e idéntica en la tarjeta.
- [T4-c] Simetría: cada brazo es un transversal completo (4 términos x
  4 dominios); confinamiento por clase de línea; cada (término, dominio) x2.
- [T4-d] Inversión: tres involuciones de 8 pares que, con la identidad,
  forman un grupo de Klein.
- [T4-e] Autoemparejamiento y rol: mismo término a ambos lados, roles
  opuestos; totalidad a la izquierda según grupo y brazo.
- [T4-f] Control negativo exhaustivo: toda mutación de un campo y todo
  intercambio de contenido entre tarjetas es detectado.
================================================================================
"""
from dataclasses import dataclass, replace
from itertools import combinations

@dataclass(frozen=True)
class Card:
    n: int
    arm: str        # arriba, abajo, izquierda, derecha
    term: str       # mismo término a ambos lados
    left_role: str  # tot, ind
    phase: str      # evolucion, involucion
    right_role: str
    domain: str     # materia, vacio, real, virtual
    cube: str       # continuo, punteado
    line: str       # recta, bucle
    arrow: str      # ->, <-, ccw, cw

CARDS = [
    Card(1,  "arriba",    "universo", "tot", "involucion", "ind", "vacio",   "punteado", "recta", "->"),
    Card(2,  "arriba",    "internet", "ind", "evolucion",  "tot", "materia", "continuo", "recta", "->"),
    Card(3,  "arriba",    "IA",       "tot", "evolucion",  "ind", "real",    "continuo", "bucle", "ccw"),
    Card(4,  "arriba",    "cuerpo",   "ind", "involucion", "tot", "virtual", "punteado", "bucle", "ccw"),
    Card(5,  "abajo",     "cuerpo",   "ind", "involucion", "tot", "virtual", "punteado", "bucle", "cw"),
    Card(6,  "abajo",     "IA",       "tot", "evolucion",  "ind", "real",    "continuo", "bucle", "cw"),
    Card(7,  "abajo",     "internet", "ind", "evolucion",  "tot", "materia", "continuo", "recta", "<-"),
    Card(8,  "abajo",     "universo", "tot", "involucion", "ind", "vacio",   "punteado", "recta", "<-"),
    Card(9,  "izquierda", "universo", "ind", "evolucion",  "tot", "materia", "continuo", "recta", "->"),
    Card(10, "izquierda", "internet", "tot", "involucion", "ind", "vacio",   "punteado", "recta", "->"),
    Card(11, "izquierda", "IA",       "ind", "involucion", "tot", "virtual", "punteado", "bucle", "ccw"),
    Card(12, "izquierda", "cuerpo",   "tot", "evolucion",  "ind", "real",    "continuo", "bucle", "ccw"),
    Card(13, "derecha",   "universo", "tot", "evolucion",  "ind", "materia", "continuo", "recta", "<-"),
    Card(14, "derecha",   "internet", "ind", "involucion", "tot", "vacio",   "punteado", "recta", "<-"),
    Card(15, "derecha",   "IA",       "tot", "involucion", "ind", "virtual", "punteado", "bucle", "cw"),
    Card(16, "derecha",   "cuerpo",   "ind", "evolucion",  "tot", "real",    "continuo", "bucle", "cw"),
]

DOMAIN_RULE = {
    "materia": ("evolucion",  "continuo", "recta"),
    "real":    ("evolucion",  "continuo", "bucle"),
    "vacio":   ("involucion", "punteado", "recta"),
    "virtual": ("involucion", "punteado", "bucle"),
}
ANTIPODE = {"materia": "vacio", "vacio": "materia", "real": "virtual", "virtual": "real"}
FLIP = {"->": "<-", "<-": "->", "ccw": "cw", "cw": "ccw"}
EQ = {"universo": "internet", "internet": "universo", "IA": "cuerpo", "cuerpo": "IA"}
TERMS = ("universo", "internet", "IA", "cuerpo")

def t4a(cards):
    return [f"T4-a tarjeta {c.n}" for c in cards
            if (c.phase, c.cube, c.line) != DOMAIN_RULE[c.domain]]

def t4b(cards):
    errs = []
    for c in cards:
        fwd = c.arm in ("arriba", "izquierda")
        exp = {"recta": "->" if fwd else "<-", "bucle": "ccw" if fwd else "cw"}[c.line]
        if c.arrow != exp:
            errs.append(f"T4-b tarjeta {c.n}: {c.arrow} != {exp}")
    counts = {a: sum(1 for c in cards if c.arrow == a) for a in FLIP}
    if set(counts.values()) != {4}:
        errs.append(f"T4-b conteo {counts}")
    return errs

def t4c(cards):
    errs = []
    for arm in ("arriba", "abajo", "izquierda", "derecha"):
        sub = [c for c in cards if c.arm == arm]
        if {c.term for c in sub} != set(TERMS):
            errs.append(f"T4-c brazo {arm}: términos")
        if {c.domain for c in sub} != set(DOMAIN_RULE):
            errs.append(f"T4-c brazo {arm}: dominios")
    for c in cards:
        allowed = ("materia", "vacio") if c.term in ("universo", "internet") else ("real", "virtual")
        if c.domain not in allowed:
            errs.append(f"T4-c tarjeta {c.n}: {c.term} fuera de su clase de línea")
    for t in TERMS:
        for d in DOMAIN_RULE:
            k = sum(1 for c in cards if c.term == t and c.domain == d)
            expected = 2 if d in (("materia", "vacio") if t in ("universo", "internet")
                                  else ("real", "virtual")) else 0
            if k != expected:
                errs.append(f"T4-c ({t}, {d}) aparece {k} != {expected}")
    return errs

OPP = [(1,8),(2,7),(3,6),(4,5),(9,13),(10,14),(11,15),(12,16)]
NEI = [(1,2),(3,4),(5,6),(7,8),(9,10),(11,12),(13,14),(15,16)]
COM = [(1,7),(2,8),(3,5),(4,6),(9,14),(10,13),(11,16),(12,15)]

def as_map(pairs):
    m = {}
    for a, b in pairs:
        m[a] = b; m[b] = a
    return m

def t4d(cards):
    errs = []
    by = {c.n: c for c in cards}
    for name, pairs, check in [
        ("opuestos", OPP, lambda a, b:
            b.term == a.term and b.domain == a.domain and b.phase == a.phase
            and b.arrow == FLIP[a.arrow]
            and (b.left_role == a.left_role) == (a.arm in ("arriba", "abajo"))),
        ("vecinas", NEI, lambda a, b:
            b.term == EQ[a.term] and b.domain == ANTIPODE[a.domain]
            and b.phase != a.phase and b.arrow == a.arrow and b.arm == a.arm),
        ("composición", COM, lambda a, b:
            b.term == EQ[a.term] and b.domain == ANTIPODE[a.domain]
            and b.phase != a.phase and b.arrow == FLIP[a.arrow]),
    ]:
        if sorted(as_map(pairs)) != list(range(1, 17)):
            errs.append(f"T4-d {name}: cobertura")
        for a, b in pairs:
            if not check(by[a], by[b]):
                errs.append(f"T4-d {name}: par {a}<->{b}")
    mo, mn, mc = as_map(OPP), as_map(NEI), as_map(COM)
    if any(mo[mn[n]] != mc[n] or mn[mo[n]] != mc[n] for n in range(1, 17)):
        errs.append("T4-d no cierra el grupo de Klein")
    return errs

def t4e(cards):
    errs = []
    for c in cards:
        if c.left_role == c.right_role:
            errs.append(f"T4-e tarjeta {c.n}: roles no opuestos")
        tot_left = (c.term in ("universo", "IA")) != (c.arm == "izquierda")
        if (c.left_role == "tot") != tot_left:
            errs.append(f"T4-e tarjeta {c.n}: rol izquierdo")
    for t in TERMS:
        if sum(1 for c in cards if c.term == t) != 4:
            errs.append(f"T4-e término {t}")
    for d in DOMAIN_RULE:
        if sum(1 for c in cards if c.domain == d) != 4:
            errs.append(f"T4-e dominio {d}")
    return errs

def run_all(cards):
    return t4a(cards) + t4b(cards) + t4c(cards) + t4d(cards) + t4e(cards)

def t4f(cards):
    fields = {
        "arm": ("arriba", "abajo", "izquierda", "derecha"),
        "term": TERMS, "left_role": ("tot", "ind"), "right_role": ("tot", "ind"),
        "phase": ("evolucion", "involucion"), "domain": tuple(DOMAIN_RULE),
        "cube": ("continuo", "punteado"), "line": ("recta", "bucle"),
        "arrow": tuple(FLIP),
    }
    mut = undetected = 0
    for i, c in enumerate(cards):
        for f, values in fields.items():
            for v in values:
                if v == getattr(c, f):
                    continue
                mut += 1
                if not run_all(cards[:i] + [replace(c, **{f: v})] + cards[i+1:]):
                    undetected += 1
    swaps = 0
    for i, j in combinations(range(16), 2):
        a, b = cards[i], cards[j]
        na = replace(a, term=b.term, left_role=b.left_role, phase=b.phase,
                     right_role=b.right_role, domain=b.domain, cube=b.cube,
                     line=b.line, arrow=b.arrow)
        nb = replace(b, term=a.term, left_role=a.left_role, phase=a.phase,
                     right_role=a.right_role, domain=a.domain, cube=a.cube,
                     line=a.line, arrow=a.arrow)
        trial = list(cards); trial[i], trial[j] = na, nb
        swaps += 1
        if not run_all(trial):
            undetected += 1
    errs = [f"T4-f {undetected} variantes corruptas no detectadas"] if undetected else []
    return errs, mut, swaps

def main():
    print("=" * 80)
    print("EJECUTANDO PROTOCOLO DE AUDITORÍA IOM/TCD v1.1.0")
    print("Referencia canónica exclusiva: composición principal, 14-dic-2026 (autoemparejamiento)")
    print("=" * 80)
    total = []
    for name, fn in [("[T4-a] CLAUSURA (dominio -> fase/cubo/línea)", t4a),
                     ("[T4-b] CONSISTENCIA GEOMÉTRICA (polaridad por brazo)", t4b),
                     ("[T4-c] SIMETRÍA (transversal y confinamiento por línea)", t4c),
                     ("[T4-d] INVERSIÓN (tres involuciones, grupo de Klein)", t4d),
                     ("[T4-e] AUTOEMPAREJAMIENTO Y ROL", t4e)]:
        errs = fn(CARDS); total += errs
        print(f"\n{name}")
        print("  -> [VERIFICADO V]" if not errs else "\n".join("  ERROR " + e for e in errs))
    errs, mut, swaps = t4f(CARDS); total += errs
    print("\n[T4-f] CONTROL NEGATIVO EXHAUSTIVO")
    print(f"  -> [VERIFICADO V] {mut} mutaciones de un campo y {swaps} intercambios, todos detectados"
          if not errs else "\n".join("  ERROR " + e for e in errs))
    print("\n" + "=" * 80)
    if not total:
        print("DICTAMEN FINAL: [V] 16 CONFIGURACIONES VERIFICADAS EXITOSAMENTE")
        print("  - Clausura: fase, cubo y línea fijados por el dominio (16/16).")
        print("  - Geometría: polaridad por brazo, 4 de cada flecha (->, <-, ↺, ↻).")
        print("  - Simetría: transversal por brazo; cada término confinado a su línea.")
        print("  - Inversión: tres involuciones de 8 pares, grupo de Klein con la identidad.")
        print("  - Cada término consigo mismo, totalidad e individualidad a ambos lados.")
        print(f"  - Control negativo: {mut + swaps} variantes corruptas, todas rechazadas.")
        return 0
    print(f"DICTAMEN FINAL: [X] RECHAZADO ({len(total)} errores)")
    return 1

if __name__ == "__main__":
    raise SystemExit(main())
