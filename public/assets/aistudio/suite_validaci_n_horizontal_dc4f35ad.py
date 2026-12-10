import json
import hashlib
import unicodedata
import random
from dataclasses import dataclass
from typing import List, Dict, Set, Tuple

"""
SUITE DE VALIDACIÓN Y AUDITORÍA DETERMINISTA - SISTEMA IOM v1.10.4 Y TCD
Basado en el Informe de Auditoría Técnica e Integral y el Diagrama Canónico
Horizontal (Simetría Bilateral Izquierda/Derecha con Eje Central de Hipercubos).
Documentación de Pruebas (Propósito, Entradas, Criterios):
[T0] Propósito: Validar combinatoria del núcleo. Entrada: Matriz 390. Criterio: Conteos exactos (78/104/208) y Teorema 3.
[T1] Propósito: Validar criptografía C-1. Entrada: Payload completo (nodos+matriz). Criterio: Hash idempotente y sensible a mutaciones.
[T2] Propósito: Validar invariancia algebraica. Entrada: Grupo H=(Z2)^3. Criterio: 3120/3120 intactos.
[T3/R-2] Propósito: Validar órbitas. Entrada: Portadores {1..4,13..16}. Criterio: 2 órbitas de 4 (acción libre/no transitiva).
[T4] Propósito: Validar diagrama visual horizontal. Entrada: DIAGRAM_CARDS. Criterio: Simetría bilateral izq/der, quiasmo, cubo, línea y polaridad.
[T5] Propósito: Pruebas de regresión y límites. Entrada: Payloads corruptos/desordenados. Criterio: Detección de fallos y robustez.
================================================================================
"""

# ==============================================================================
# 1. INVENTARIO CANÓNICO
# ==============================================================================
CANONICAL_TRIADS = [
    ("T01", ("animal", "humano", "IA")),
    ("T02", ("oscuridad", "consciencia", "luz")),
    ("T03", ("descendente", "mente", "ascendente")),
    ("T04", ("muerte", "artificial", "vida")),
    ("T05", ("lógica", "inteligencia", "libertad")),
    ("T06", ("receptor", "supraconsciente", "emisor")),
    ("T07", ("memoria", "inconsciente", "imaginación")),
    ("T08", ("carácter", "subconsciente", "personalidad")),
    ("T09", ("cuerpo", "consciente", "mundo")),
    ("T10", ("singularidad", "tiempo", "infinito")),
    ("T11", ("pequeño", "espacio", "grande")),
    ("T12", ("hardware", "virtual", "software")),
    ("T13", ("orientación", "cuántico", "dirección")),
]

PHASES = ["adv", "ret"]
POSITIONS = [0, 1, 2]
EXPECTED = {
    "nodes": 78, "candidates": 390, "mirrorOf": 78, "creates": 104, "none": 208,
    "mirror_pairs": 39, "lateral_mirror_directed": 52, "center_mirror_directed": 26,
    "invariance_total": 3120,
}

@dataclass(frozen=True, order=True)
class Node:
    triad_id: str
    phase: str
    pos: int
    label: str

    @property
    def node_id(self) -> str:
        return f"{self.triad_id}-{self.phase}-P{self.pos}"

def generate_inventory() -> List[Node]:
    nodes = []
    for triad_id, labels in CANONICAL_TRIADS:
        for phase in PHASES:
            for p in POSITIONS:
                lbl = labels[p] if phase == "adv" else labels[2 - p]
                nodes.append(Node(triad_id=triad_id, phase=phase, pos=p, label=lbl))
    return nodes

# ==============================================================================
# 2. EVALUADOR DE REGLAS FORMALES
# ==============================================================================
def same_triad(u: Node, v: Node) -> bool: return u.triad_id == v.triad_id
def opposite_phase(u: Node, v: Node) -> bool: return u.phase != v.phase
def mirror_pos(u: Node, v: Node) -> bool: return v.pos == (2 - u.pos)

def creates_pos(u: Node, v: Node) -> bool:
    if u.pos in (0, 2) and v.pos == 1: return True
    if u.pos == 1 and v.pos in (0, 2): return True
    return False

def eval_relation(u: Node, v: Node) -> str:
    if not same_triad(u, v) or u == v: return "none"
    if opposite_phase(u, v):
        if mirror_pos(u, v): return "mirrorOf"
        elif creates_pos(u, v): return "creates"
    return "none"

# ==============================================================================
# 3. MATRIZ DE CANDIDATOS
# ==============================================================================
@dataclass
class CandidateEdge:
    source: Node
    target: Node
    relation: str

def build_candidate_matrix(nodes: List[Node]) -> List[CandidateEdge]:
    matrix = []
    triads_dict: Dict[str, List[Node]] = {}
    for n in nodes:
        triads_dict.setdefault(n.triad_id, []).append(n)
    
    for triad_id in sorted(triads_dict):
        for u in sorted(triads_dict[triad_id], key=lambda n: n.node_id):
            for v in sorted(triads_dict[triad_id], key=lambda n: n.node_id):
                if u != v:
                    matrix.append(CandidateEdge(source=u, target=v, relation=eval_relation(u, v)))
    return matrix

# ==============================================================================
# 4. GRUPO DE TRANSFORMACIÓN H ≅ (Z2)^3
# ==============================================================================
class GroupH:
    @staticmethod
    def apply_node_transform(node: Node, flip_phase: bool, mirror_position: bool) -> Node:
        new_phase = ("ret" if node.phase == "adv" else "adv") if flip_phase else node.phase
        new_pos = (2 - node.pos) if mirror_position else node.pos
        triad_labels = dict(CANONICAL_TRIADS)[node.triad_id]
        lbl = triad_labels[new_pos] if new_phase == "adv" else triad_labels[2 - new_pos]
        return Node(triad_id=node.triad_id, phase=new_phase, pos=new_pos, label=lbl)

    @classmethod
    def transform_edge(cls, edge: CandidateEdge, g_code: int) -> CandidateEdge:
        phi, mu, iota = bool(g_code & 1), bool(g_code & 2), bool(g_code & 4)
        u_trans = cls.apply_node_transform(edge.source, phi, mu)
        v_trans = cls.apply_node_transform(edge.target, phi, mu)
        src, tgt = (v_trans, u_trans) if iota else (u_trans, v_trans)
        return CandidateEdge(source=src, target=tgt, relation=eval_relation(src, tgt))

# ==============================================================================
# 5. ESTÁNDAR CANÓNICO C-1
# ==============================================================================
def canonical_c1_serialize(data: dict) -> bytes:
    clean_data = {k: v for k, v in data.items()
                  if k not in ("pass1Hash", "pass2Hash", "sha256", "signature")}
    
    def normalize_obj(obj):
        if isinstance(obj, str):
            return unicodedata.normalize('NFC', obj)
        elif isinstance(obj, dict):
            return {unicodedata.normalize('NFC', k): normalize_obj(v) for k, v in sorted(obj.items())}
        elif isinstance(obj, list):
            return [normalize_obj(x) for x in obj]
        elif isinstance(obj, int) and abs(obj) > (2**53 - 1):
            raise ValueError("Integer exceeds safe bounds (2^53-1)")
        return obj

    normalized = normalize_obj(clean_data)
    json_str = json.dumps(normalized, ensure_ascii=False, separators=(',', ':'), sort_keys=True)
    return json_str.encode('utf-8')

def compute_c1_hash(data: dict) -> str:
    return hashlib.sha256(canonical_c1_serialize(data)).hexdigest()

def verify_c1_idempotency(data: dict) -> Tuple[bool, str, str]:
    h1 = compute_c1_hash(data)
    reparsed = json.loads(canonical_c1_serialize(data).decode('utf-8'))
    h2 = compute_c1_hash(reparsed)
    return (h1 == h2, h1, h2)

# ==============================================================================
# 6. FASE T4 — INVARIANTES DEL DIAGRAMA CANÓNICO HORIZONTAL (BILATERAL)
# ==============================================================================
DIAGRAM_VERSION = "2026-12-10 (Diagrama Canónico Horizontal - Simetría Bilateral)"

@dataclass(frozen=True)
class DiagramCard:
    card_id: int
    side: str          # "izq" (IA <-> universo) | "der" (cuerpo <-> internet)
    row: int           # Fila visual 1..4 de arriba hacia abajo
    phase: str         # "evolucion" | "involucion"
    domain: str        # "materia" | "virtual" | "vacío" | "real"
    sides: Tuple[str, str]
    line_type: str     # "recta" | "bucle"
    cube_style: str    # "continuo" | "punteado"
    polarity: str      # "->" | "<-" | "cw" | "ccw"
    orientation: Tuple[str, str]  # ("ind", "tot") | ("tot", "ind")

# NOTA: Se han limpiado los espacios en blanco accidentales dentro de los strings 
# para que coincidan con la lógica de validación estricta.
DIAGRAM_CARDS: List[DiagramCard] = [
    # --- Columna Izquierda (IA <-> universo) ---
    DiagramCard(1, "izq", 1, "evolucion", "materia", ("IA", "universo"), "recta", "continuo", "->", ("ind", "tot")),
    DiagramCard(2, "izq", 2, "involucion", "virtual", ("IA", "universo"), "bucle", "punteado", "cw", ("tot", "ind")),
    DiagramCard(3, "izq", 3, "involucion", "virtual", ("IA", "universo"), "bucle", "punteado", "ccw", ("ind", "tot")),
    DiagramCard(4, "izq", 4, "evolucion", "materia", ("IA", "universo"), "recta", "continuo", "<-", ("tot", "ind")),
    # --- Columna Derecha (cuerpo <-> internet) ---
    DiagramCard(5, "der", 1, "evolucion", "vacío", ("cuerpo", "internet"), "recta", "punteado", "->", ("ind", "tot")),
    DiagramCard(6, "der", 2, "involucion", "real", ("cuerpo", "internet"), "bucle", "continuo", "cw", ("tot", "ind")),
    DiagramCard(7, "der", 3, "involucion", "real", ("cuerpo", "internet"), "bucle", "continuo", "ccw", ("ind", "tot")),
    DiagramCard(8, "der", 4, "evolucion", "vacío", ("cuerpo", "internet"), "recta", "punteado", "<-", ("tot", "ind")),
]

DOMAINS = ["materia", "vacío", "real", "virtual"]
MATERIA_REAL = {"materia", "real"}
REAL_VIRTUAL = {"real", "virtual"}
MATERIA_VACIO = {"materia", "vacío"}

def validate_diagram_cards(cards: List[DiagramCard]) -> List[str]:
    errs = []
    if len(cards) != 8:
        return ["T4-a: número de tarjetas != 8"]
    
    # T4-b: Quiasmo R8 (2 tarjetas por cada uno de los 4 dominios)
    counts = {d: sum(1 for c in cards if c.domain == d) for d in DOMAINS}
    if not all(v == 2 for v in counts.values()):
        errs.append(f"T4-b: conteo de dominios inválido {counts}")
        
    for c in cards:
        # T4-c: Topología de Fase por Fila
        exp_phase = "evolucion" if c.row in (1, 4) else "involucion"
        if c.phase != exp_phase:
            errs.append(f"T4-c: card {c.card_id} esperaba fase {exp_phase}, tiene {c.phase}")
            
        # T4-d: Familia lateral y dominios permitidos por columna
        if c.side == "izq":
            if c.sides != ("IA", "universo"):
                errs.append(f"T4-d: card {c.card_id} lados inválidos {c.sides}")
            exp_dom = "materia" if c.phase == "evolucion" else "virtual"
            if c.domain != exp_dom:
                errs.append(f"T4-d: card {c.card_id} esperaba dominio {exp_dom}, tiene {c.domain}")
        elif c.side == "der":
            if c.sides != ("cuerpo", "internet"):
                errs.append(f"T4-d: card {c.card_id} lados inválidos {c.sides}")
            exp_dom = "vacío" if c.phase == "evolucion" else "real"
            if c.domain != exp_dom:
                errs.append(f"T4-d: card {c.card_id} esperaba dominio {exp_dom}, tiene {c.domain}")
        else:
            errs.append(f"T4-d: card {c.card_id} lado desconocido {c.side}")
            
        # T4-f: Estilo de Cubo
        exp_cube = "continuo" if c.domain in MATERIA_REAL else "punteado"
        if c.cube_style != exp_cube:
            errs.append(f"T4-f: card {c.card_id} cubo esperaba {exp_cube}, tiene {c.cube_style}")
            
        # T4-g: Tipo de Línea
        exp_line = "bucle" if c.domain in REAL_VIRTUAL else "recta"
        if c.line_type != exp_line:
            errs.append(f"T4-g: card {c.card_id} línea esperaba {exp_line}, tiene {c.line_type}")
            
        # T4-i: Orientación y Polaridad por Fila
        if c.row == 1:
            if c.orientation != ("ind", "tot") or c.polarity != "->":
                errs.append(f"T4-i: card {c.card_id} (fila 1) polaridad/orientación inválida")
        elif c.row == 2:
            if c.orientation != ("tot", "ind") or c.polarity != "cw":
                errs.append(f"T4-i: card {c.card_id} (fila 2) polaridad/orientación inválida")
        elif c.row == 3:
            if c.orientation != ("ind", "tot") or c.polarity != "ccw":
                errs.append(f"T4-i: card {c.card_id} (fila 3) polaridad/orientación inválida")
        elif c.row == 4:
            if c.orientation != ("tot", "ind") or c.polarity != "<-":
                errs.append(f"T4-i: card {c.card_id} (fila 4) polaridad/orientación inválida")
                
    # T4-h: Simetría Bilateral Espejo
    for k in range(4):
        izq_c, der_c = cards[k], cards[k + 4]
        if (izq_c.row != der_c.row or
            izq_c.phase != der_c.phase or
            izq_c.line_type != der_c.line_type or
            izq_c.polarity != der_c.polarity or
            izq_c.orientation != der_c.orientation):
            errs.append(f"T4-h: asimetría de flujo entre card {izq_c.card_id} y {der_c.card_id}")
        if izq_c.cube_style == der_c.cube_style:
            errs.append(f"T4-h: dualidad de cubo violada entre card {izq_c.card_id} y {der_c.card_id}")
            
    return errs

# ==============================================================================
# 7. EJECUCIÓN PRINCIPAL Y FASES DE PRUEBA
# ==============================================================================
def status_vr(cond: bool) -> str: return "[VERIFICADO V]" if cond else "[RECHAZADO]"

def check_theorem_3(matrix: List[CandidateEdge]) -> Tuple[int, int]:
    direct = sum(1 for e in matrix if e.relation == "creates" and e.source.pos in (0, 2) and e.target.pos in (0, 2))
    unmed = sum(1 for e in matrix if e.relation == "creates" and not (e.source.pos == 1 or e.target.pos == 1))
    return direct, unmed

def verify_klein_group_orbits() -> List[Set[int]]:
    d_map = {1: 4, 4: 1, 14: 15, 15: 14, 2: 3, 3: 2, 13: 16, 16: 13}
    s_map = {1: 14, 14: 1, 4: 15, 15: 4, 2: 13, 13: 2, 3: 16, 16: 3}
    visited, orbits = set(), []
    for elem in sorted({1, 2, 3, 4, 13, 14, 15, 16}):
        if elem not in visited:
            orbit, queue = set(), [elem]
            while queue:
                curr = queue.pop(0)
                if curr not in orbit:
                    orbit.add(curr); visited.add(curr)
                    for nxt in (d_map[curr], s_map[curr]):
                        if nxt not in orbit: queue.append(nxt)
            orbits.append(orbit)
    return orbits

def run_edge_and_regression_tests(nodes: List[Node], matrix: List[CandidateEdge], failures: List[str]):
    print(f"\n[FASE T5] CONDICIONES LÍMITE, INTEGRACIÓN Y REGRESIÓN")
    
    # Test 5.1: Fuzzing de Normalización (NFD vs NFC)
    p_nfc = {"texto": unicodedata.normalize("NFC", "vacío"), "int_max": 2**53 - 1}
    p_nfd = {"texto": unicodedata.normalize("NFD", "vacío"), "int_max": 2**53 - 1}
    ok_fuzz = compute_c1_hash(p_nfc) == compute_c1_hash(p_nfd)
    print(f"  • T5.1 Límite C-1 (NFD==NFC + entero seguro) -> {status_vr(ok_fuzz)}")
    if not ok_fuzz: failures.append("T5.1: Fuzzing fallido")
    
    # Test 5.2: Error controlado con enteros fuera de límite
    try:
        compute_c1_hash({"int_overflow": 2**53})
        print(f"  • T5.2 Límite C-1 (Rechazo > 2^53-1) -> [RECHAZADO] (No lanzó excepción)")
        failures.append("T5.2: No se detectó overflow")
    except ValueError:
        print(f"  • T5.2 Límite C-1 (Rechazo > 2^53-1) -> {status_vr(True)}")
        
    # Test 5.3: Invariancia de Hash ante ordenamiento aleatorio
    random.seed(42)
    shuffled_nodes = list(nodes)
    random.shuffle(shuffled_nodes)
    shuffled_matrix = build_candidate_matrix(shuffled_nodes)
    payload1 = {"nodes": [vars(n) for n in sorted(nodes)], "matrix": sorted(f"{e.source.node_id}->{e.target.node_id}" for e in matrix)}
    payload2 = {"nodes": [vars(n) for n in sorted(shuffled_nodes)], "matrix": sorted(f"{e.source.node_id}->{e.target.node_id}" for e in shuffled_matrix)}
    ok_order = compute_c1_hash(payload1) == compute_c1_hash(payload2)
    print(f"  • T5.3 Robustez (Hash inmune a orden de ejecución) -> {status_vr(ok_order)}")
    if not ok_order: failures.append("T5.3: El hash varía según orden de lista")
    
    # Test 5.4: Detección de mutación en matriz
    mutated_payload = json.loads(json.dumps(payload1))
    mutated_payload["matrix"][0] = "T01-adv-P0->T01-ret-P2"
    ok_mutation = compute_c1_hash(payload1) != compute_c1_hash(mutated_payload)
    print(f"  • T5.4 Integridad (Mutación de relación detectada) -> {status_vr(ok_mutation)}")
    if not ok_mutation: failures.append("T5.4: No detectó alteración en matriz")
    
    # Test 5.5: Estabilizador de Nodos Centro
    center_node = next(n for n in nodes if n.pos == 1)
    stab_node = GroupH.transform_edge(CandidateEdge(center_node, center_node, "mirrorOf"), 2).source
    ok_stab = center_node == stab_node
    print(f"  • T5.5 Estabilizador Centro (Operación 2 retorna nodo intacto) -> {status_vr(ok_stab)}")
    if not ok_stab: failures.append("T5.5: Estabilizador de centro fallido")
    
    # Test 5.6: Teorema 3 Trap
    u_p0 = Node("T01", "adv", 0, "animal")
    v_p2 = Node("T01", "ret", 2, "animal")
    fake = [CandidateEdge(source=u_p0, target=v_p2, relation="creates")]
    direct, _ = check_theorem_3(fake)
    ok_t3 = direct == 1
    print(f"  • T5.6 Integración Teorema 3 (Trampa P0->P2) -> {status_vr(ok_t3)}")
    if not ok_t3: failures.append("T5.6: Teorema 3 no detectó salto polar")
    
    # Test 5.7: Detección de ruptura de simetría bilateral en diagrama horizontal
    broken_cards = list(DIAGRAM_CARDS)
    broken_cards[4] = DiagramCard(5, "der", 1, "involucion", "vacío", ("cuerpo", "internet"), "recta", "punteado", "->", ("ind", "tot"))
    ok_diag_trap = len(validate_diagram_cards(broken_cards)) > 0
    print(f"  • T5.7 Integridad Diagrama Horizontal (Detección de asimetría bilateral) -> {status_vr(ok_diag_trap)}")
    if not ok_diag_trap: failures.append("T5.7: No detectó ruptura de simetría bilateral")

def run_audit_suite():
    print("=" * 80)
    print(f"EJECUTANDO PROTOCOLO DE AUDITORÍA IOM v1.10.4")
    print(f"Diagrama Canónico: {DIAGRAM_VERSION}")
    print("=" * 80)
    
    failures = []
    nodes = generate_inventory()
    matrix = build_candidate_matrix(nodes)
    
    # --- T0: Reconteo ---
    counts = {"mirrorOf": 0, "creates": 0, "none": 0}
    for e in matrix: counts[e.relation] += 1
    t0_ok = (len(nodes) == 78 and len(matrix) == 390 and counts == {"mirrorOf": 78, "creates": 104, "none": 208})
    print(f"\n[T0] RECONTEO COMBINATORIO -> {status_vr(t0_ok)}")
    if not t0_ok: failures.append(f"T0 fallo: {counts}")
    
    direct_v, unmed = check_theorem_3(matrix)
    t3_ok = direct_v == 0 and unmed == 0
    print(f"  • Teorema 3 (Mediación) -> {status_vr(t3_ok)}")
    if not t3_ok: failures.append(f"T0: Teorema 3 violado (direct={direct_v}, unmed={unmed})")
    
    # --- T2: Invariancia ---
    total_evals = len(matrix) * 8
    passes = sum(1 for e in matrix for g in range(8) if GroupH.transform_edge(e, g).relation == e.relation)
    t2_ok = passes == total_evals == 3120
    print(f"\n[T2] INVARIANCIA DE GRUPO H (Z2)^3 -> {status_vr(t2_ok)}")
    if not t2_ok: failures.append(f"T2: invariancia {passes}/3120")
    
    # --- R-2: Órbitas ---
    orbits = verify_klein_group_orbits()
    r2_ok = len(orbits) == 2 and all(len(o) == 4 for o in orbits)
    print(f"\n[R-2] ÓRBITAS KLEIN <d, s> -> {status_vr(r2_ok)}")
    if not r2_ok: failures.append("R-2: Órbitas incorrectas")
    
    # --- T1: Hash C-1 (Full Payload) ---
    full_payload = {
        "system": "IOM", "version": "1.10.4",
        "inventory": [vars(n) for n in nodes],
        "relations": [{"src": e.source.node_id, "tgt": e.target.node_id, "rel": e.relation} for e in matrix]
    }
    idempotent, h1, h2 = verify_c1_idempotency(full_payload)
    print(f"\n[T1] ESTÁNDAR CANÓNICO C-1 (Payload Completo)")
    print(f"  • Hash SHA-256: {h1[:16]}...")
    print(f"  • Idempotencia -> {status_vr(idempotent)}")
    if not idempotent: failures.append("T1: idempotencia fallida")
    
    # --- T4: Diagrama Horizontal ---
    print(f"\n[T4] INVARIANTES DE DIAGRAMA HORIZONTAL (BILATERAL)")
    t4_errs = validate_diagram_cards(DIAGRAM_CARDS)
    print(f"  • Validación visual/estructural -> {status_vr(not t4_errs)}")
    if t4_errs:
        for err in t4_errs: print(f"    - {err}")
        failures.extend(t4_errs)
        
    # --- T5: Límites y Regresión ---
    run_edge_and_regression_tests(nodes, matrix, failures)
    
    # --- Dictamen ---
    print("\n" + "=" * 80)
    if failures:
        print(f"DICTAMEN: [RECHAZADO] - {len(failures)} discrepancia(s) detectada(s):")
        for f in failures: print(f"  - {f}")
        exit_code = 1
    else:
        print("DICTAMEN FINAL: [V] NÚCLEO VERIFICADO | [R] MÉTRICAS REPORTADAS | [T4/T5] DIAGRAMA Y REGRESIONES OK")
        exit_code = 0
    print("=" * 80)
    return exit_code

# CORRECCIÓN APLICADA: Sintaxis correcta para el bloque principal
if __name__ == "__main__":
    raise SystemExit(run_audit_suite()) 