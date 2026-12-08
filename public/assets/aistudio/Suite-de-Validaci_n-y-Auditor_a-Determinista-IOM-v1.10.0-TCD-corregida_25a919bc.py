import json
import hashlib
import unicodedata
from dataclasses import dataclass
from typing import List, Dict, Set, Tuple

"""
================================================================================
SUITE DE VALIDACIÓN Y AUDITORÍA DETERMINISTA - SISTEMA IOM v1.10.0 Y TCD
Basado en el Informe de Auditoría Técnica e Integral (Corte: 7 de diciembre de 2026)

v1.10.1 - Correcciones de auditoría:
  * Todos los resultados impresos se derivan del cómputo real (sin salidas fijas).
  * La idempotencia C-1 se verifica por doble pasada real, no se declara.
  * Chequeo del Teorema 3 con fuerza real (todo creates debe pasar por P1).
  * Control negativo re-ejecuta el pipeline completo sobre la matriz corrupta.
  * El digest C-1 se imprime junto con el payload serializado que lo origina,
    para trazabilidad bajo R-10 (incomparabilidad de huellas no serializadas
    bajo C-1).
================================================================================
"""

# ==============================================================================
# 1. INVENTARIO CANÓNICO (13 TRÍADAS, 2 FASES, 3 POSICIONES = 78 NODOS)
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

PHASES = ["adv", "ret"]   # Avance (->), Retroceso (<-)
POSITIONS = [0, 1, 2]     # P0 (Ind), P1 (Dual/Centro), P2 (Tot)

EXPECTED = {
    "nodes": 78,
    "candidates": 390,
    "mirrorOf": 78,
    "creates": 104,
    "none": 208,
    "mirror_pairs": 39,
    "lateral_mirror_directed": 52,
    "center_mirror_directed": 26,
    "invariance_total": 3120,
}


@dataclass(frozen=True, order=True)
class Node:
    triad_id: str
    phase: str      # 'adv' o 'ret'
    pos: int        # 0, 1, 2
    label: str

    @property
    def node_id(self) -> str:
        return f"{self.triad_id}-{self.phase}-P{self.pos}"


def generate_inventory() -> List[Node]:
    """Genera los 78 nodos informacionales canónicos."""
    nodes = []
    for triad_id, labels in CANONICAL_TRIADS:
        for phase in PHASES:
            for p in POSITIONS:
                lbl = labels[p] if phase == "adv" else labels[2 - p]
                nodes.append(Node(triad_id=triad_id, phase=phase, pos=p, label=lbl))
    return nodes


# ==============================================================================
# 2. EVALUADOR DE REGLAS FORMALES (FormalRules / creation_rules)
# ==============================================================================

def same_triad(u: Node, v: Node) -> bool:
    return u.triad_id == v.triad_id


def opposite_phase(u: Node, v: Node) -> bool:
    return u.phase != v.phase


def mirror_pos(u: Node, v: Node) -> bool:
    # mirrorPos: inversión simétrica de posición: p_v == (2 - p_u)
    return v.pos == (2 - u.pos)


def creates_pos(u: Node, v: Node) -> bool:
    """
    Reglas de transición de creación (creation_rules / FormalRules):
    - Lateral a Centro: (P0 o P2) en fase 1 -> P1 en fase opuesta.
    - Centro a Lateral: P1 en fase 1 -> (P0 o P2) en fase opuesta.
    - Teorema 3: prohíbe creación directa entre polos (P0 <-> P2); se verifica
      de forma independiente en la fase T0 (ver check_theorem_3).
    - Prohíbe P1 -> P1 (eigenforma: pertenece a mirrorOf).
    """
    if u.pos in (0, 2) and v.pos == 1:
        return True
    if u.pos == 1 and v.pos in (0, 2):
        return True
    return False


def eval_relation(u: Node, v: Node) -> str:
    """Evalúa la relación sintáctica entre dos nodos según FormalRules."""
    if not same_triad(u, v) or u == v:
        return "none"

    if opposite_phase(u, v):
        if mirror_pos(u, v):
            return "mirrorOf"
        elif creates_pos(u, v):
            return "creates"

    return "none"


# ==============================================================================
# 3. MATRIZ DE 390 CANDIDATOS (Rectificación R-3)
# ==============================================================================

@dataclass
class CandidateEdge:
    source: Node
    target: Node
    relation: str


def build_candidate_matrix(nodes: List[Node]) -> List[CandidateEdge]:
    """13 tríadas × (6 nodos × 5 destinos) = 390 candidatos intra-tríada."""
    matrix = []
    triads_dict: Dict[str, List[Node]] = {}
    for n in nodes:
        triads_dict.setdefault(n.triad_id, []).append(n)

    for triad_id in sorted(triads_dict):  # orden determinista
        triad_nodes = triads_dict[triad_id]
        for u in sorted(triad_nodes, key=lambda n: n.node_id):
            for v in sorted(triad_nodes, key=lambda n: n.node_id):
                if u != v:
                    rel = eval_relation(u, v)
                    matrix.append(CandidateEdge(source=u, target=v, relation=rel))
    return matrix


def recompute_matrix_relations(matrix: List[CandidateEdge]) -> int:
    """Re-ejecuta eval_relation sobre cada arista y cuenta coincidencias."""
    return sum(1 for e in matrix if e.relation == eval_relation(e.source, e.target))


# ==============================================================================
# 4. GRUPO DE TRANSFORMACIÓN H ≅ (Z2)^3 (E-3: Invariancia del Núcleo)
# ==============================================================================

class GroupH:
    """
    Grupo H = <phi, mu, iota> ≅ (Z2)^3:
    - phi: volteo de fase (adv <-> ret)
    - mu: espejo de posición (P0 <-> P2, P1 <-> P1)
    - iota: inversión de par ordenado ((u, v) <-> (v, u))
    """

    @staticmethod
    def apply_node_transform(node: Node, flip_phase: bool, mirror_position: bool) -> Node:
        new_phase = "ret" if (flip_phase and node.phase == "adv") else (
            "adv" if (flip_phase and node.phase == "ret") else node.phase)
        new_pos = (2 - node.pos) if mirror_position else node.pos
        triad_labels = dict(CANONICAL_TRIADS)[node.triad_id]
        lbl = triad_labels[new_pos] if new_phase == "adv" else triad_labels[2 - new_pos]
        return Node(triad_id=node.triad_id, phase=new_phase, pos=new_pos, label=lbl)

    @classmethod
    def transform_edge(cls, edge: CandidateEdge, g_code: int) -> CandidateEdge:
        phi = bool(g_code & 1)
        mu = bool(g_code & 2)
        iota = bool(g_code & 4)

        u_trans = cls.apply_node_transform(edge.source, flip_phase=phi, mirror_position=mu)
        v_trans = cls.apply_node_transform(edge.target, flip_phase=phi, mirror_position=mu)

        src, tgt = (v_trans, u_trans) if iota else (u_trans, v_trans)
        return CandidateEdge(source=src, target=tgt, relation=eval_relation(src, tgt))


# ==============================================================================
# 5. ANÁLISIS DE ÓRBITAS DEL GRUPO DE KLEIN <d, s> (Rectificación R-2)
# ==============================================================================

def verify_klein_group_orbits() -> List[Set[int]]:
    """Acción del grupo <d, s> ≅ (Z2)^2 sobre las 8 portadoras {1..4, 13..16}."""
    d_map = {1: 4, 4: 1, 14: 15, 15: 14, 2: 3, 3: 2, 13: 16, 16: 13}
    s_map = {1: 14, 14: 1, 4: 15, 15: 4, 2: 13, 13: 2, 3: 16, 16: 3}

    carrier_elements = {1, 2, 3, 4, 13, 14, 15, 16}
    visited: Set[int] = set()
    orbits: List[Set[int]] = []
    for elem in sorted(carrier_elements):
        if elem not in visited:
            orbit, queue = set(), [elem]
            while queue:
                curr = queue.pop(0)
                if curr not in orbit:
                    orbit.add(curr)
                    visited.add(curr)
                    for nxt in (d_map[curr], s_map[curr]):
                        if nxt not in orbit:
                            queue.append(nxt)
            orbits.append(orbit)
    return orbits


# ==============================================================================
# 6. ESTÁNDAR CANÓNICO C-1 Y SERIALIZACIÓN CRIPTOGRÁFICA
# ==============================================================================

def canonical_c1_serialize(data: dict) -> bytes:
    """
    Serialización C-1 (§9.1): orden lexicográfico de claves, NFC en cadenas y
    claves, UTF-8 sin BOM, sin espacios insignificantes, y exclusión R-4 de los
    campos de digest.

    Nota de conformidad: esto implementa el subconjunto C-1 del corpus (claves
    ordenadas, NFC, sin espacios). No es RFC 8785 (JCS) completo: JCS ordena
    claves por unidades de código UTF-16 y exige formato numérico ECMAScript.
    Para payloads con enteros pequeños y claves BMP (como este núcleo), ambos
    producen el mismo byte stream.
    """
    clean_data = {k: v for k, v in data.items()
                  if k not in ("pass1Hash", "pass2Hash", "sha256", "signature")}

    def normalize_obj(obj):
        if isinstance(obj, str):
            return unicodedata.normalize('NFC', obj)
        elif isinstance(obj, dict):
            return {unicodedata.normalize('NFC', k): normalize_obj(v)
                    for k, v in sorted(obj.items())}
        elif isinstance(obj, list):
            return [normalize_obj(x) for x in obj]
        return obj

    normalized = normalize_obj(clean_data)
    json_str = json.dumps(normalized, ensure_ascii=False,
                          separators=(',', ':'), sort_keys=True)
    return json_str.encode('utf-8')


def compute_c1_hash(data: dict) -> str:
    return hashlib.sha256(canonical_c1_serialize(data)).hexdigest()


def verify_c1_idempotency(data: dict) -> Tuple[bool, str, str]:
    """
    Doble pasada real: serializa, re-parsea, re-serializa y compara huellas.
    Retorna (idempotente, hash_pasada_1, hash_pasada_2).
    """
    h1 = compute_c1_hash(data)
    reparsed = json.loads(canonical_c1_serialize(data).decode('utf-8'))
    h2 = compute_c1_hash(reparsed)
    return (h1 == h2, h1, h2)


# ==============================================================================
# 7. EJECUCIÓN PRINCIPAL
# ==============================================================================

def ok(condition: bool) -> str:
    return "[OK]" if condition else "[FALLO]"


def status_vr(condition: bool) -> str:
    return "[VERIFICADO V]" if condition else "[RECHAZADO]"


def check_theorem_3(matrix: List[CandidateEdge]) -> Tuple[int, int]:
    """
    Chequeo con fuerza real del Teorema 3:
    1. Ningún 'creates' conecta directamente los polos P0 <-> P2.
    2. Todo 'creates' media por P1 exactamente en uno de sus extremos.
    """
    direct_pole_creates = sum(
        1 for e in matrix
        if e.relation == "creates"
        and e.source.pos in (0, 2) and e.target.pos in (0, 2)
    )
    mediated_creates = sum(
        1 for e in matrix
        if e.relation == "creates"
        and (e.source.pos == 1 or e.target.pos == 1)
    )
    total_creates = sum(1 for e in matrix if e.relation == "creates")
    unmediated = total_creates - mediated_creates
    return direct_pole_creates, unmediated


def run_audit_suite():
    print("=" * 80)
    print("EJECUTANDO PROTOCOLO DE AUDITORÍA Y VERIFICACIÓN DETERMINISTA IOM v1.10.0")
    print("Corte de Auditoría: 7 de diciembre de 2026 | Estado TCD: Canónico")
    print("=" * 80)

    failures = []

    # ---------- [T0] Reconteo combinatorio ----------
    nodes = generate_inventory()
    matrix = build_candidate_matrix(nodes)
    assert len(nodes) == EXPECTED["nodes"], f"Nodos: {len(nodes)} != {EXPECTED['nodes']}"
    assert len(matrix) == EXPECTED["candidates"], f"Matriz: {len(matrix)} != {EXPECTED['candidates']}"

    counts = {"mirrorOf": 0, "creates": 0, "none": 0}
    mirror_pairs: Set[frozenset] = set()
    center_mirror_directed = 0
    lateral_mirror_directed = 0

    for edge in matrix:
        counts[edge.relation] += 1
        if edge.relation == "mirrorOf":
            mirror_pairs.add(frozenset([edge.source.node_id, edge.target.node_id]))
            if edge.source.pos == 1 and edge.target.pos == 1:
                center_mirror_directed += 1
            else:
                lateral_mirror_directed += 1

    print(f"\n[FASE T0] RECONTEO COMBINATORIO")
    print(f"  • Nodos: {len(nodes)} (13 tríadas × 2 fases × 3 posiciones) "
          f"-> {ok(len(nodes) == EXPECTED['nodes'])}")
    print(f"  • Matriz de Candidatos Intra: {len(matrix)} "
          f"-> {ok(len(matrix) == EXPECTED['candidates'])}")
    for rel, label in (("mirrorOf", "mirrorOf (espejo)"), ("creates", "creates  (creación)"), ("none", "none     (ausencia)")):
        match = counts[rel] == EXPECTED[rel]
        print(f"    - {label}: {counts[rel]:>3} candidatos (Esperado: {EXPECTED[rel]:>3}) -> {ok(match)}")
        if not match:
            failures.append(f"T0: conteo {rel} = {counts[rel]} != {EXPECTED[rel]}")

    n_lateral = lateral_mirror_directed // 2
    n_center = center_mirror_directed // 2
    pairs_ok = (len(mirror_pairs) == EXPECTED["mirror_pairs"]
                and n_lateral + n_center == len(mirror_pairs)
                and lateral_mirror_directed == EXPECTED["lateral_mirror_directed"]
                and center_mirror_directed == EXPECTED["center_mirror_directed"])
    print(f"  • Pares mirrorOf: {len(mirror_pairs)} no ordenados "
          f"({n_lateral} laterales + {n_center} pares de centro / eigenformas) "
          f"-> {ok(pairs_ok)}")
    if not pairs_ok:
        failures.append(f"T0: partición de pares espejados inconsistente "
                        f"({n_lateral}+{n_center} != {len(mirror_pairs)})")

    # Teorema 3 (chequeo con fuerza real)
    direct_violations, unmediated = check_theorem_3(matrix)
    total_creates = counts["creates"]
    t3_ok = direct_violations == 0 and unmediated == 0 and total_creates == EXPECTED["creates"]
    print(f"  • Teorema 3 (Mediación Obligatoria en P1): "
          f"{total_creates - direct_violations - unmediated}/{total_creates} cumplidos "
          f"(Violaciones polares: {direct_violations}, Sin mediación: {unmediated}) "
          f"-> {status_vr(t3_ok)}")
    if not t3_ok:
        failures.append(f"T0: Teorema 3 violado (polares={direct_violations}, sin mediación={unmediated})")

    # ---------- [T2] Invariancia de Grupo ----------
    total_evals = len(matrix) * 8
    passes = sum(1 for e in matrix for g in range(8)
                 if GroupH.transform_edge(e, g).relation == e.relation)
    invariance_ok = passes == total_evals == EXPECTED["invariance_total"]
    pct = (passes / total_evals * 100) if total_evals else 0.0
    print(f"\n[FASE T2] INVARIANCIA DE GRUPO H ≅ (Z2)^3")
    print(f"  • Evaluaciones de Invariancia: {passes}/{total_evals} "
          f"({pct:.1f}% intacto) -> {status_vr(invariance_ok)}")
    if not invariance_ok:
        failures.append(f"T2: invariancia {passes}/{total_evals}")

    # Control Negativo: corromper 1 arista y re-ejecutar la evaluación completa
    corrupted_matrix = [CandidateEdge(source=e.source, target=e.target, relation=e.relation)
                        for e in matrix]
    corrupted_idx = next(i for i, e in enumerate(corrupted_matrix) if e.relation == "creates")
    corrupted_matrix[corrupted_idx].relation = "none"
    corrupted_valid = recompute_matrix_relations(corrupted_matrix)
    negative_ok = corrupted_valid == len(corrupted_matrix) - 1
    print(f"  • Control Negativo (1 arista corrupta en idx {corrupted_idx}): "
          f"{corrupted_valid}/{len(corrupted_matrix)} detectado "
          f"-> {status_vr(negative_ok)}")
    if not negative_ok:
        failures.append(f"T2: control negativo {corrupted_valid}/{len(corrupted_matrix)}")

    # ---------- [R-2] Órbitas de Klein ----------
    orbits = verify_klein_group_orbits()
    orbit_sizes_ok = len(orbits) == 2 and all(len(o) == 4 for o in orbits)
    u_sorted = sorted(orbits[0]) if orbit_sizes_ok else []
    i_sorted = sorted(orbits[1]) if orbit_sizes_ok else []
    expected_orbits = [{1, 4, 14, 15}, {2, 3, 13, 16}]
    orbits_ok = orbit_sizes_ok and any(
        set(u_sorted) == eo or set(i_sorted) == eo for eo in expected_orbits
    ) and {frozenset(o) for o in orbits} == {frozenset(eo) for eo in expected_orbits}
    print(f"\n[FASE R-2] ÓRBITAS DEL GRUPO DE KLEIN <d, s>")
    print(f"  • Órbita U (Universal): {u_sorted} (Tamaño: {len(orbits[0])})")
    print(f"  • Órbita I (Interna)  : {i_sorted} (Tamaño: {len(orbits[1])})")
    free_action = all(len(o) == 4 for o in orbits)  # |órbita| = |grupo| => acción libre
    print(f"  • Dictamen: Acción libre ({free_action}) y no transitiva "
          f"({len(orbits)} órbitas > 1) comprobada (Sin centro absoluto) "
          f"-> {status_vr(orbits_ok and free_action and len(orbits) > 1)}")
    if not orbits_ok:
        failures.append(f"R-2: órbitas {u_sorted} / {i_sorted} != esperado")

    # ---------- [T1 / C-1] Hash criptográfico e idempotencia ----------
    payload = {"system": "IOM", "version": "1.10.0", "triads": 13,
               "nodes": 78, "candidates": 390}
    idempotent, h1, h2 = verify_c1_idempotency(payload)
    serialized = canonical_c1_serialize(payload).decode('utf-8')
    print(f"\n[FASE T1] ESTÁNDAR CANÓNICO C-1 (subconjunto del corpus; ver docstring)")
    print(f"  • Payload serializado    : {serialized}")
    print(f"  • SHA-256 Digest (Local) : {h1}")
    print(f"  • Idempotencia C-1        : "
          f"{status_vr(idempotent)} (pasada 1 == pasada 2: {h1 == h2})")
    if not idempotent:
        failures.append(f"T1: idempotencia C-1 fallida ({h1} != {h2})")
    print(f"  • Nota R-10: este digest corresponde únicamente al payload de esta")
    print(f"    suite; no es comparable byte a byte con huellas históricas")

    # ---------- Dictamen final ----------
    print("\n" + "=" * 80)
    if failures:
        print(f"DICTAMEN: [RECHAZADO] - {len(failures)} discrepancia(s) detectada(s):")
        for f in failures:
            print(f"  - {f}")
        exit_code = 1
    else:
        print("DICTAMEN FINAL: [V] NÚCLEO VERIFICADO | [R] MÉTRICAS REPORTADAS | "
              "[C] LÍNEAS CANCELADAS")
        exit_code = 0
    print("=" * 80)
    return exit_code


if __name__ == "__main__":
    raise SystemExit(run_audit_suite())