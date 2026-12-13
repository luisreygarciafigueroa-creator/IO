# -*- coding: utf-8 -*-
"""
================================================================================
SUITE DE VALIDACIÓN Y AUDITORÍA DETERMINISTA - SISTEMA IOM/TCD v1.1.0
Referencia Canónica Exclusiva: Nueva Edición 13 dic 2026
(IMG_20261213_5263c521.jpg — pila vertical superior 1–4, pila inferior 5/7/8,
 sección de composición central 6/9–16; Figura compuesta de doble cubo)
================================================================================
Gramática visual de la nueva versión (única referencia, sin ediciones previas):
- Cada tarjeta: [símbolo izquierdo] [concepto + rol] — [dominio / cubo / fase] — [concepto + rol] [símbolo derecho].
- Cuatro dominios: materia, vacío (recta), real, virtual (bucle).
- Fase ligada al dominio: materia|real -> evolución; vacío|virtual -> involución.
- Quiralidad especular: rectas convergentes (izq ->, der <-); bucles contrarrotativos (izq antihorario, der horario).
- Estilo de cubo (proyección de Schlegel): materia|real sólido; vacío|virtual punteado.
- Dos familias de ligadura rol: A (IA=totalidad, cuerpo=individualidad, universo=totalidad, internet=individualidad) y B (roles intercambiados).
Pruebas aplicadas:
- [T4-a] Clausura: dominio -> (fase, cubo, línea); vocabulario e inventarios exactos.
- [T4-b] Consistencia geométrica: convergencia de rectas, contrarrotación de bucles, espejo de símbolos, estilo de cubo.
- [T4-c] Simetría: el espejo M (intercambio de lados y roles) es involución libre -> 8 pares exactos.
- [T4-d] Inversión: I (espejo + antípoda de dominio + fase opuesta) es involución libre -> 8 pares exactos.
- [T4-e] Clausura algebraica: {id, M, D, I} ≅ V4 actúa libremente; 16 = 4 órbitas × 4; conmutatividad exacta.
================================================================================
"""

from dataclasses import dataclass
from typing import Dict, List, Optional, Tuple

DIAGRAM_VERSION = "IOM/TCD v1.1.0 (16 Configuraciones — Edición 13 dic 2026, pila vertical + composición central)"
CANONICAL_IMAGE = "IMG_20261213_5263c521.jpg"

# ==============================================================================
# 1. EXTRACCIÓN CANÓNICA DE LAS 16 CONFIGURACIONES
# ==============================================================================

CONCEPTS = ("IA", "cuerpo", "universo", "internet")
ROLES = ("tot", "ind")
DOMAINS = ("materia", "vacio", "real", "virtual")
PHASES = ("evolucion", "involucion")
LINE_TYPES = ("straight", "loop")
CUBE_STYLES = ("solid", "dotted")
POLARITIES = ("->", "<-", "ccw", "cw")

DOMAIN_PHASE: Dict[str, str] = {
    "materia": "evolucion",
    "real": "evolucion",
    "vacio": "involucion",
    "virtual": "involucion",
}
DOMAIN_CUBE: Dict[str, str] = {
    "materia": "solid",
    "real": "solid",
    "vacio": "dotted",
    "virtual": "dotted",
}
DOMAIN_LINE: Dict[str, str] = {
    "materia": "straight",
    "vacio": "straight",
    "real": "loop",
    "virtual": "loop",
}
DOMAIN_ANTIPODE: Dict[str, str] = {
    "materia": "vacio",
    "vacio": "materia",
    "real": "virtual",
    "virtual": "real",
}


@dataclass(frozen=True)
class DiagramCard:
    card_id: int
    region: str          # evidencia de posición en la imagen canónica
    left_side: str
    left_role: str       # "tot" o "ind"
    right_side: str
    right_role: str      # "tot" o "ind"
    phase: str           # "evolucion" o "involucion"
    domain: str          # materia | vacio | real | virtual
    cube_style: str      # solid | dotted
    line_type: str       # straight | loop
    left_polarity: str   # recta: "->" izq / "<-" der; bucle: "ccw" izq / "cw" der
    right_polarity: str


# Lectura exacta de la nueva versión (imagen canónica exclusiva).
DIAGRAM_CARDS = [
    # --- Pila vertical superior (tarjetas 1–4) ---
    DiagramCard(1,  "pila-superior",  "IA",       "tot", "cuerpo",    "ind", "involucion", "vacio",   "dotted", "straight", "->", "<-"),
    DiagramCard(2,  "pila-superior",  "cuerpo",   "ind", "IA",        "tot", "evolucion",  "materia", "solid",  "straight", "->", "<-"),
    DiagramCard(3,  "pila-superior",  "universo", "tot", "internet",  "ind", "evolucion",  "real",    "solid",  "loop",     "ccw", "cw"),
    DiagramCard(4,  "pila-superior",  "internet", "ind", "universo",  "tot", "involucion", "virtual", "dotted", "loop",     "ccw", "cw"),
    # --- Pila vertical inferior (tarjetas 5, 7, 8) ---
    DiagramCard(5,  "pila-inferior",  "cuerpo",   "ind", "IA",        "tot", "involucion", "vacio",   "dotted", "straight", "->", "<-"),
    DiagramCard(7,  "pila-inferior",  "internet", "ind", "universo",  "tot", "evolucion",  "real",    "solid",  "loop",     "ccw", "cw"),
    DiagramCard(8,  "pila-inferior",  "universo", "tot", "internet",  "ind", "involucion", "virtual", "dotted", "loop",     "ccw", "cw"),
    # --- Sección de composición central (tarjetas 6, 9–16) ---
    DiagramCard(6,  "composicion-central", "IA",        "tot", "cuerpo",    "ind", "evolucion",  "materia", "solid",  "straight", "->", "<-"),
    DiagramCard(9,  "composicion-central", "IA",        "ind", "cuerpo",    "tot", "evolucion",  "real",    "solid",  "loop",     "ccw", "cw"),
    DiagramCard(10, "composicion-central", "cuerpo",    "tot", "IA",        "ind", "involucion", "virtual", "dotted", "loop",     "ccw", "cw"),
    DiagramCard(11, "composicion-central", "universo",  "ind", "internet",  "tot", "involucion", "vacio",   "dotted", "straight", "->", "<-"),
    DiagramCard(12, "composicion-central", "internet",  "tot", "universo",  "ind", "evolucion",  "materia", "solid",  "straight", "->", "<-"),
    DiagramCard(13, "composicion-central", "cuerpo",    "tot", "IA",        "ind", "evolucion",  "real",    "solid",  "loop",     "ccw", "cw"),
    DiagramCard(14, "composicion-central", "IA",        "ind", "cuerpo",    "tot", "involucion", "virtual", "dotted", "loop",     "ccw", "cw"),
    DiagramCard(15, "composicion-central", "internet",  "tot", "universo",  "ind", "involucion", "vacio",   "dotted", "straight", "->", "<-"),
    DiagramCard(16, "composicion-central", "universo",  "ind", "internet",  "tot", "evolucion",  "materia", "solid",  "straight", "->", "<-"),
]

FAMILY_A = {1, 2, 3, 4, 5, 6, 7, 8}   # IA/universo = tot; cuerpo/internet = ind
FAMILY_B = {9, 10, 11, 12, 13, 14, 15, 16}  # roles intercambiados


def key_of(c: DiagramCard) -> Tuple:
    return (c.left_side, c.left_role, c.right_side, c.right_role,
            c.phase, c.domain, c.cube_style, c.line_type,
            c.left_polarity, c.right_polarity)


def mirror_card(c: DiagramCard) -> DiagramCard:
    """Espejo M: intercambia lados y roles; conserva dominio, fase, cubo, línea y símbolos por lado."""
    return DiagramCard(
        c.card_id, c.region,
        c.right_side, c.right_role, c.left_side, c.left_role,
        c.phase, c.domain, c.cube_style, c.line_type,
        c.left_polarity, c.right_polarity,
    )


def antipode_card(c: DiagramCard) -> DiagramCard:
    """Antípoda de dominio D: mismos lados y roles; dominio opuesto, fase opuesta, cubo invertido, misma línea."""
    return DiagramCard(
        c.card_id, c.region,
        c.left_side, c.left_role, c.right_side, c.right_role,
        "involucion" if c.phase == "evolucion" else "evolucion",
        DOMAIN_ANTIPODE[c.domain],
        "dotted" if c.cube_style == "solid" else "solid",
        c.line_type,
        c.left_polarity, c.right_polarity,
    )


def invert_card(c: DiagramCard) -> DiagramCard:
    """Inversión I = M∘D: intercambia lados y roles, dominio antípoda, fase opuesta, cubo invertido."""
    return DiagramCard(
        c.card_id, c.region,
        c.right_side, c.right_role, c.left_side, c.left_role,
        "involucion" if c.phase == "evolucion" else "evolucion",
        DOMAIN_ANTIPODE[c.domain],
        "dotted" if c.cube_style == "solid" else "solid",
        c.line_type,
        c.left_polarity, c.right_polarity,
    )


# ==============================================================================
# 2. PRUEBAS DE VALIDACIÓN (T4)
# ==============================================================================

def test_closure(cards: List[DiagramCard]) -> List[str]:
    """[T4-a] Clausura: reglas dominio -> (fase, cubo, línea) + vocabulario + inventarios."""
    errs = []
    for c in cards:
        if c.domain not in DOMAINS:
            errs.append(f"Clausura: dominio '{c.domain}' fuera del vocabulario (tarjeta {c.card_id})")
            continue
        if c.phase != DOMAIN_PHASE[c.domain]:
            errs.append(f"Clausura: tarjeta {c.card_id} fase '{c.phase}' != ligada '{DOMAIN_PHASE[c.domain]}' al dominio '{c.domain}'")
        if c.cube_style != DOMAIN_CUBE[c.domain]:
            errs.append(f"Clausura: tarjeta {c.card_id} cubo '{c.cube_style}' != esperado '{DOMAIN_CUBE[c.domain]}'")
        if c.line_type != DOMAIN_LINE[c.domain]:
            errs.append(f"Clausura: tarjeta {c.card_id} línea '{c.line_type}' != esperado '{DOMAIN_LINE[c.domain]}'")
        if c.left_side not in CONCEPTS or c.right_side not in CONCEPTS:
            errs.append(f"Clausura: tarjeta {c.card_id} concepto fuera del vocabulario")
        if c.left_role not in ROLES or c.right_role not in ROLES:
            errs.append(f"Clausura: tarjeta {c.card_id} rol fuera del vocabulario")
        if c.left_role == c.right_role:
            errs.append(f"Clausura: tarjeta {c.card_id} con roles idénticos en ambos lados")
        if c.left_side == c.right_side:
            errs.append(f"Clausura: tarjeta {c.card_id} con el mismo concepto en ambos lados")
    ids = sorted(c.card_id for c in cards)
    if ids != list(range(1, 17)):
        errs.append(f"Clausura: ids de tarjetas {ids} != 1..16 sin duplicados")
    # Inventarios exactos
    concept_count = {k: 0 for k in CONCEPTS}
    domain_count = {k: 0 for k in DOMAINS}
    phase_count = {k: 0 for k in PHASES}
    for c in cards:
        concept_count[c.left_side] += 1
        concept_count[c.right_side] += 1
        domain_count[c.domain] += 1
        phase_count[c.phase] += 1
    for k, v in concept_count.items():
        if v != 8:
            errs.append(f"Clausura: concepto '{k}' aparece {v} veces, esperado 8")
    for k, v in domain_count.items():
        if v != 4:
            errs.append(f"Clausura: dominio '{k}' aparece {v} veces, esperado 4")
    for k, v in phase_count.items():
        if v != 8:
            errs.append(f"Clausura: fase '{k}' aparece {v} veces, esperado 8")
    # Ligadura (concepto, rol) por familia, 4 apariciones exactas por par
    binding_count: Dict[Tuple[str, str], int] = {}
    for c in cards:
        binding_count[(c.left_side, c.left_role)] = binding_count.get((c.left_side, c.left_role), 0) + 1
        binding_count[(c.right_side, c.right_role)] = binding_count.get((c.right_side, c.right_role), 0) + 1
    for concept in CONCEPTS:
        for role in ROLES:
            n = binding_count.get((concept, role), 0)
            if n != 4:
                errs.append(f"Clausura: ligadura ('{concept}','{role}') aparece {n} veces, esperado 4")
    return errs


def test_geometric_consistency(cards: List[DiagramCard]) -> List[str]:
    """[T4-b] Consistencia geométrica: quiralidad especular de la nueva versión."""
    errs = []
    for c in cards:
        if c.line_type == "straight":
            if c.left_polarity != "->" or c.right_polarity != "<-":
                errs.append(f"Geometría: tarjeta {c.card_id} recta convergente requiere ('->','<-'), tiene ('{c.left_polarity}','{c.right_polarity}')")
        elif c.line_type == "loop":
            if c.left_polarity != "ccw" or c.right_polarity != "cw":
                errs.append(f"Geometría: tarjeta {c.card_id} bucle contrarrotativo requiere ('ccw','cw'), tiene ('{c.left_polarity}','{c.right_polarity}')")
        else:
            errs.append(f"Geometría: tarjeta {c.card_id} tipo de línea '{c.line_type}' no reconocido")
    # El reflejo especular intercambia exactamente los símbolos por lado
    reflect = {"->": "<-", "<-": "->", "ccw": "cw", "cw": "ccw"}
    for c in cards:
        if reflect[c.left_polarity] != c.right_polarity:
            errs.append(f"Geometría: tarjeta {c.card_id} símbolos ('{c.left_polarity}','{c.right_polarity}') no son especulares")
    return errs


def _pair_map(cards: List[DiagramCard], transform, label: str) -> Tuple[List[str], List[Tuple[int, int]]]:
    """Verifica que transform sea una involución libre cuyo grafo cae dentro del conjunto; devuelve pares."""
    errs: List[str] = []
    by_key = {key_of(c): c.card_id for c in cards}
    pairs: List[Tuple[int, int]] = []
    for c in cards:
        t = transform(c)
        if key_of(t) == key_of(c):
            errs.append(f"{label}: tarjeta {c.card_id} es punto fijo de la operación")
            continue
        partner = by_key.get(key_of(t))
        if partner is None:
            errs.append(f"{label}: la imagen de la tarjeta {c.card_id} no está en el conjunto canónico")
            continue
        pairs.append((min(c.card_id, partner), max(c.card_id, partner)))
        t2 = transform(t)
        if key_of(t2) != key_of(c):
            errs.append(f"{label}: la operación no es involución en la tarjeta {c.card_id}")
    unique = sorted(set(pairs))
    if len(unique) != 8:
        errs.append(f"{label}: se esperaban 8 pares exactos, hay {len(unique)}")
    covered = {i for p in unique for i in p}
    if covered != set(range(1, 17)):
        errs.append(f"{label}: tarjetas no cubiertas por la relación: {sorted(set(range(1, 17)) - covered)}")
    return errs, unique


def test_symmetry(cards: List[DiagramCard]) -> List[str]:
    """[T4-c] Simetría: espejo M como involución libre -> 8 pares."""
    errs, pairs = _pair_map(cards, mirror_card, "Simetría")
    if errs:
        return errs
    ids = {i for p in pairs for i in p}
    if sorted(ids) != list(range(1, 17)):
        errs.append("Simetría: los pares de espejo no cubren exactamente las 16 tarjetas")
    return errs


def test_inversion(cards: List[DiagramCard]) -> List[str]:
    """[T4-d] Inversión: I = M∘D como involución libre -> 8 pares."""
    errs, pairs = _pair_map(cards, invert_card, "Inversión")
    if errs:
        return errs
    ids = {i for p in pairs for i in p}
    if sorted(ids) != list(range(1, 17)):
        errs.append("Inversión: los pares de inversión no cubren exactamente las 16 tarjetas")
    # Invariancia: la inversión conserva la ligadura (concepto, rol) de cada tarjeta
    for c in cards:
        inv = invert_card(c)
        if {frozenset((c.left_side, c.left_role)), frozenset((c.right_side, c.right_role))} != \
           {frozenset((inv.left_side, inv.left_role)), frozenset((inv.right_side, inv.right_role))}:
            errs.append(f"Inversión: tarjeta {c.card_id} no conserva su ligadura (concepto, rol)")
    return errs


def test_algebraic_closure(cards: List[DiagramCard]) -> List[str]:
    """[T4-e] Clausura algebraica: {id, M, D, I} ≅ V4, acción libre, 4 órbitas de 4."""
    errs = []
    by_key = {key_of(c): c for c in cards}
    ops = {"M": mirror_card, "D": antipode_card, "I": invert_card}

    for name, op in ops.items():
        for c in cards:
            t = by_key.get(key_of(op(c)))
            if t is None:
                errs.append(f"V4: {name}('tarjeta {c.card_id}') cae fuera del conjunto")
            elif key_of(op(t)) != key_of(c):
                errs.append(f"V4: {name} no es involución sobre la tarjeta {c.card_id}")

    # Conmutatividad M∘D = D∘M = I
    for c in cards:
        md = mirror_card(antipode_card(c))
        dm = antipode_card(mirror_card(c))
        if key_of(md) != key_of(dm):
            errs.append(f"V4: M∘D ≠ D∘M en la tarjeta {c.card_id}")
        if key_of(md) != key_of(invert_card(c)):
            errs.append(f"V4: M∘D ≠ I en la tarjeta {c.card_id}")

    # Órbitas: 4 órbitas exactas de tamaño 4
    seen = set()
    orbits = []
    for c in cards:
        if c.card_id in seen:
            continue
        orb = {c.card_id}
        for op in ops.values():
            t = by_key.get(key_of(op(c)))
            if t is not None:
                orb.add(t.card_id)
        orbits.append(sorted(orb))
        seen |= orb
    sizes = sorted(len(o) for o in orbits)
    if sizes != [4, 4, 4, 4]:
        errs.append(f"V4: órbitas de tamaños {sizes}, esperado [4, 4, 4, 4]")
    if len(orbits) != 4:
        errs.append(f"V4: {len(orbits)} órbitas, esperado 4")
    return errs


# ==============================================================================
# 3. EJECUCIÓN PRINCIPAL
# ==============================================================================

def status_vr(cond: bool) -> str:
    return "[VERIFICADO V]" if cond else "[RECHAZADO]"


def run_audit_suite() -> int:
    print("=" * 80)
    print(f"EJECUTANDO PROTOCOLO DE AUDITORÍA {DIAGRAM_VERSION}")
    print(f"Referencia Canónica Exclusiva: {CANONICAL_IMAGE} (16 configuraciones)")
    print("=" * 80)

    failures: List[str] = []

    print("\n[T4-a] PRUEBA DE CLAUSURA (dominio -> fase/cubo/línea + inventarios)")
    closure_errs = test_closure(DIAGRAM_CARDS)
    print(f"  • Reglas de ligadura y vocabulario cerrado -> {status_vr(not closure_errs)}")
    failures.extend(closure_errs)

    print("\n[T4-b] PRUEBA DE CONSISTENCIA GEOMÉTRICA (quiralidad especular)")
    geo_errs = test_geometric_consistency(DIAGRAM_CARDS)
    print(f"  • Rectas convergentes (-> , <-) y bucles contrarrotativos (ccw, cw) -> {status_vr(not geo_errs)}")
    failures.extend(geo_errs)

    print("\n[T4-c] PRUEBA DE SIMETRÍA (espejo de lados y roles)")
    sym_errs = test_symmetry(DIAGRAM_CARDS)
    print(f"  • 8 pares de espejo exactos, sin puntos fijos -> {status_vr(not sym_errs)}")
    failures.extend(sym_errs)

    print("\n[T4-d] PRUEBA DE INVERSIÓN (espejo + antípoda de dominio + fase opuesta)")
    inv_errs = test_inversion(DIAGRAM_CARDS)
    print(f"  • 8 pares de inversión exactos, sin puntos fijos -> {status_vr(not inv_errs)}")
    failures.extend(inv_errs)

    print("\n[T4-e] PRUEBA DE CLAUSURA ALGEBRAICA (grupo de Klein V4)")
    v4_errs = test_algebraic_closure(DIAGRAM_CARDS)
    print(f"  • {{id, M, D, I}} ≅ V4 libre; 16 = 4 órbitas × 4 -> {status_vr(not v4_errs)}")
    failures.extend(v4_errs)

    print("\n" + "=" * 80)
    if failures:
        print(f"DICTAMEN: [RECHAZADO] - {len(failures)} discrepancia(s) detectada(s).")
        for err in failures:
            print(f"  - {err}")
        exit_code = 1
    else:
        print("DICTAMEN FINAL: [V] 16 CONFIGURACIONES VERIFICADAS EXITOSAMENTE")
        print("  • Clausura: fase, cubo y línea ligados al dominio; vocabulario e inventarios exactos.")
        print("  • Geometría: quiralidad especular uniforme (-> / <- y antihorario / horario).")
        print("  • Simetría: 8 pares de espejo exactos (intercambio de lados y roles).")
        print("  • Inversión: 8 pares exactos (espejo + antípoda de dominio materia↔vacío, real↔virtual).")
        print("  • V4: acción libre de {id, M, D, I} con 4 órbitas de 4 tarjetas.")
        exit_code = 0
    print("=" * 80)
    return exit_code


if __name__ == "__main__":
    raise SystemExit(run_audit_suite())
