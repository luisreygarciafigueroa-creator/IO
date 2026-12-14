# -*- coding: utf-8 -*-
"""
================================================================================
SUITE DE VALIDACIÓN Y AUDITORÍA DETERMINISTA - SISTEMA IOM/TCD v1.1.0
Referencia canónica exclusiva: composición principal de la tarde del
13 de diciembre de 2026 (declarada principal por el autor ese día; Figura 2
de la edición del 13-dic-2026, SHA-256 024da2a7...0e8329).

Dieciséis tarjetas 3x3 en cuatro brazos en torno a la cruz de teseractos:
arriba 1-4, abajo 5-8, izquierda 9-12, derecha 13-16.

Pruebas aplicadas:
- [T4-a] Clausura: el dominio fija fase, estilo de cubo y tipo de línea.
- [T4-b] Consistencia geométrica: polaridad por brazo e idéntica en la tarjeta.
- [T4-c] Simetría: cada brazo es un transversal completo (4 pares orientados
  x 4 dominios); cruce completo par x dominio en las 16.
- [T4-d] Inversión: tres involuciones de 8 pares que, con la identidad,
  forman un grupo de Klein.
- [T4-e] Rol por grupo y eje; conteos de etiquetas.
- [T4-f] Control negativo: mutar una tarjeta rompe las pruebas.
================================================================================
"""
from dataclasses import dataclass, replace
from itertools import product

@dataclass(frozen=True)
class Card:
    n: int
    arm: str        # arriba, abajo, izquierda, derecha
    left: str
    left_role: str  # tot, ind
    phase: str      # evolucion, involucion
    right: str
    right_role: str
    domain: str     # materia, vacio, real, virtual
    cube: str       # continuo (⧠), punteado (⿻)
    line: str       # recta, bucle
    arrow: str      # ->, <-, ccw (↺), cw (↻); idéntica en ambos lados

# Transcripción verificada tarjeta por tarjeta (lupa 3x y por código, 13-dic-2026)
CARDS = [
    # Brazo superior (1-4), hacia adelante
    Card(1,  "arriba",    "IA",       "tot", "involucion", "cuerpo",   "ind", "vacio",   "punteado", "recta", "->"),
    Card(2,  "arriba",    "cuerpo",   "ind", "evolucion",  "IA",       "tot", "materia", "continuo", "recta", "->"),
    Card(3,  "arriba",    "universo", "tot", "evolucion",  "internet", "ind", "real",    "continuo", "bucle", "ccw"),
    Card(4,  "arriba",    "internet", "ind", "involucion", "universo", "tot", "virtual", "punteado", "bucle", "ccw"),
    # Brazo inferior (5-8), hacia atrás
    Card(5,  "abajo",     "cuerpo",   "ind", "involucion", "IA",       "tot", "vacio",   "punteado", "recta", "<-"),
    Card(6,  "abajo",     "IA",       "tot", "evolucion",  "cuerpo",   "ind", "materia", "continuo", "recta", "<-"),
    Card(7,  "abajo",     "internet", "ind", "evolucion",  "universo", "tot", "real",    "continuo", "bucle", "cw"),
    Card(8,  "abajo",     "universo", "tot", "involucion", "internet", "ind", "virtual", "punteado", "bucle", "cw"),
    # Brazo izquierdo (9-12), hacia adelante
    Card(9,  "izquierda", "universo", "ind", "evolucion",  "internet", "tot", "materia", "continuo", "recta", "->"),
    Card(10, "izquierda", "internet", "tot", "involucion", "universo", "ind", "vacio",   "punteado", "recta", "->"),
    Card(11, "izquierda", "IA",       "ind", "involucion", "cuerpo",   "tot", "virtual", "punteado", "bucle", "ccw"),
    Card(12, "izquierda", "cuerpo",   "tot", "evolucion",  "IA",       "ind", "real",    "continuo", "bucle", "ccw"),
    # Brazo derecho (13-16), hacia atrás
    Card(13, "derecha",   "internet", "tot", "evolucion",  "universo", "ind", "materia", "continuo", "recta", "<-"),
    Card(14, "derecha",   "universo", "ind", "involucion", "internet", "tot", "vacio",   "punteado", "recta", "<-"),
    Card(15, "derecha",   "cuerpo",   "tot", "involucion", "IA",       "ind", "virtual", "punteado", "bucle", "cw"),
    Card(16, "derecha",   "IA",       "ind", "evolucion",  "cuerpo",   "tot", "real",    "continuo", "bucle", "cw"),
]

DOMAIN_RULE = {  # dominio -> (fase, cubo, línea)
    "materia": ("evolucion",  "continuo", "recta"),
    "real":    ("evolucion",  "continuo", "bucle"),
    "vacio":   ("involucion", "punteado", "recta"),
    "virtual": ("involucion", "punteado", "bucle"),
}
ANTIPODE = {"materia": "vacio", "vacio": "materia", "real": "virtual", "virtual": "real"}
FLIP_ARROW = {"->": "<-", "<-": "->", "ccw": "cw", "cw": "ccw"}
FORWARD_ARMS = {"arriba", "izquierda"}
PAIRS = {("IA", "cuerpo"), ("cuerpo", "IA"), ("universo", "internet"), ("internet", "universo")}

def t4a(cards):
    errs = []
    for c in cards:
        if (c.phase, c.cube, c.line) != DOMAIN_RULE[c.domain]:
            errs.append(f"T4-a tarjeta {c.n}: dominio {c.domain} != (fase, cubo, línea)")
    return errs

def t4b(cards):
    errs = []
    for c in cards:
        forward = c.arm in FORWARD_ARMS
        expected = {"recta": "->" if forward else "<-",
                    "bucle": "ccw" if forward else "cw"}[c.line]
        if c.arrow != expected:
            errs.append(f"T4-b tarjeta {c.n}: flecha {c.arrow} != {expected} (brazo {c.arm})")
    counts = {a: sum(1 for c in cards if c.arrow == a) for a in ("->", "<-", "ccw", "cw")}
    if set(counts.values()) != {4}:
        errs.append(f"T4-b conteo de flechas {counts} != 4 de cada una")
    return errs

def t4c(cards):
    errs = []
    for arm in ("arriba", "abajo", "izquierda", "derecha"):
        sub = [c for c in cards if c.arm == arm]
        if {(c.left, c.right) for c in sub} != PAIRS:
            errs.append(f"T4-c brazo {arm}: no contiene los 4 pares orientados")
        if {c.domain for c in sub} != set(DOMAIN_RULE):
            errs.append(f"T4-c brazo {arm}: no contiene los 4 dominios")
    if {((c.left, c.right), c.domain) for c in cards} != set(product(PAIRS, DOMAIN_RULE)):
        errs.append("T4-c cruce par x dominio incompleto o con duplicados")
    return errs

# Tres involuciones (conjuntos de pares verificados 13-dic-2026)
OPP = [(1,5),(2,6),(3,7),(4,8),(9,13),(10,14),(11,15),(12,16)]    # brazos opuestos
NEI = [(1,2),(3,4),(5,6),(7,8),(9,10),(11,12),(13,14),(15,16)]   # vecinas en el brazo
COM = [(1,6),(2,5),(3,8),(4,7),(9,14),(10,13),(11,16),(12,15)]   # composición

def as_map(pairs):
    m = {}
    for a, b in pairs:
        m[a] = b; m[b] = a
    return m

def t4d(cards):
    errs = []
    by = {c.n: c for c in cards}
    for name, pairs, check in [
        ("brazos opuestos", OPP, lambda a, b:
            (b.left, b.right) == (a.right, a.left)
            and (b.left_role, b.right_role) == (a.right_role, a.left_role)
            and b.phase == a.phase and b.domain == a.domain
            and b.cube == a.cube and b.line == a.line
            and b.arrow == FLIP_ARROW[a.arrow]),
        ("vecinas", NEI, lambda a, b:
            (b.left, b.right) == (a.right, a.left)
            and {a.left: a.left_role, a.right: a.right_role}
                == {b.left: b.left_role, b.right: b.right_role}
            and b.phase != a.phase and b.domain == ANTIPODE[a.domain]
            and b.arrow == a.arrow),
        ("composición", COM, lambda a, b:
            (b.left, b.right) == (a.left, a.right)
            and (b.left_role, b.right_role) == (a.left_role, a.right_role)
            and b.phase != a.phase and b.domain == ANTIPODE[a.domain]
            and b.arrow == FLIP_ARROW[a.arrow]),
    ]:
        m = as_map(pairs)
        if sorted(m) != list(range(1, 17)):
            errs.append(f"T4-d {name}: no cubre las 16 tarjetas")
        for a, b in pairs:
            if not check(by[a], by[b]):
                errs.append(f"T4-d {name}: par {a}<->{b} no cumple la operación")
    # Grupo de Klein: composición de dos involuciones = la tercera
    mo, mn, mc = as_map(OPP), as_map(NEI), as_map(COM)
    if any(mo[mn[n]] != mc[n] or mn[mo[n]] != mc[n] for n in range(1, 17)):
        errs.append("T4-d las tres involuciones no cierran un grupo de Klein")
    return errs

def t4e(cards):
    errs = []
    for c in cards:
        vertical = c.arm in ("arriba", "abajo")
        for term, role in ((c.left, c.left_role), (c.right, c.right_role)):
            expected = "tot" if (term in ("universo", "IA")) == vertical else "ind"
            if role != expected:
                errs.append(f"T4-e tarjeta {c.n}: {term} rol {role} != {expected}")
        if (c.left, c.right) not in PAIRS:
            errs.append(f"T4-e tarjeta {c.n}: par fuera de la equiparación")
    for term in ("universo", "cuerpo", "internet", "IA"):
        k = sum(1 for c in cards for t in (c.left, c.right) if t == term)
        if k != 8:
            errs.append(f"T4-e etiqueta {term} aparece {k} veces != 8")
    for dom in DOMAIN_RULE:
        k = sum(1 for c in cards if c.domain == dom)
        if k != 4:
            errs.append(f"T4-e dominio {dom} aparece {k} veces != 4")
    return errs

def run_all(cards):
    return t4a(cards) + t4b(cards) + t4c(cards) + t4d(cards) + t4e(cards)

def main():
    print("=" * 80)
    print("EJECUTANDO PROTOCOLO DE AUDITORÍA IOM/TCD v1.1.0")
    print("Referencia canónica exclusiva: composición principal de la tarde, 13-dic-2026")
    print("=" * 80)
    tests = [("[T4-a] CLAUSURA (dominio -> fase/cubo/línea)", t4a),
             ("[T4-b] CONSISTENCIA GEOMÉTRICA (polaridad por brazo)", t4b),
             ("[T4-c] SIMETRÍA (transversal por brazo, cruce completo)", t4c),
             ("[T4-d] INVERSIÓN (tres involuciones, grupo de Klein)", t4d),
             ("[T4-e] ROL POR GRUPO Y EJE; CONTEOS", t4e)]
    total = []
    for name, fn in tests:
        errs = fn(CARDS)
        total += errs
        print(f"\n{name}")
        print("  -> [VERIFICADO V]" if not errs else "\n".join("  ERROR " + e for e in errs))
    # Control negativo: una mutación debe romper la suite
    mutated = [replace(c, phase="evolucion") if c.n == 1 else c for c in CARDS]
    neg = run_all(mutated)
    print("\n[T4-f] CONTROL NEGATIVO (mutar la fase de la tarjeta 1)")
    print(f"  -> [VERIFICADO V] la mutación produce {len(neg)} errores" if neg
          else "  ERROR la mutación no fue detectada")
    print("\n" + "=" * 80)
    if not total and neg:
        print("DICTAMEN FINAL: [V] 16 CONFIGURACIONES VERIFICADAS EXITOSAMENTE")
        print("  - Clausura: fase, cubo y línea fijados por el dominio (16/16).")
        print("  - Geometría: polaridad por brazo, 4 de cada flecha (->, <-, ↺, ↻).")
        print("  - Simetría: cada brazo, transversal completo; cruce par x dominio 16/16.")
        print("  - Inversión: tres involuciones de 8 pares, grupo de Klein con la identidad.")
        print("  - Rol por grupo y eje; cada etiqueta 8 veces, cada dominio 4.")
        return 0
    print(f"DICTAMEN FINAL: [X] RECHAZADO ({len(total)} errores)")
    return 1

if __name__ == "__main__":
    raise SystemExit(main())
