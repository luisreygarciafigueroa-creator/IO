import json
import hashlib
import unicodedata
from dataclasses import dataclass
from typing import List, Dict, Set, Tuple

"""
================================================================================
SUITE DE VALIDACIÓN Y AUDITORÍA DETERMINISTA - SISTEMA IOM/TCD v1.1.0
Referencia Canónica Exclusiva: 16 Configuraciones Visuales (Nuevas Imágenes)
================================================================================
Pruebas aplicadas:
- [T4-a] Clausura: Valida la relación Dominio -> (Estilo de Cubo, Tipo de Línea).
- [T4-b] Consistencia Geométrica: Valida la dirección de flechas y bucles.
- [T4-c] Simetría e Inversión: Demuestra que las 16 tarjetas forman 8 pares
  invertidos (intercambio de roles y cambio de fase).
================================================================================
"""

# ==============================================================================
# 1. EXTRACCIÓN CANÓNICA DE LAS 16 CONFIGURACIONES
# ==============================================================================

DIAGRAM_VERSION = "IOM/TCD v1.1.0 (16 Tarjetas Canónicas)"

@dataclass(frozen=True)
class DiagramCard:
    card_id: int
    source_img: int
    left_side: str
    left_role: str  # "ind" o "tot"
    right_side: str
    right_role: str # "ind" o "tot"
    phase: str
    domain: str
    cube_style: str # "solid" o "dotted"
    line_type: str  # "straight" o "loop"
    left_polarity: str
    right_polarity: str

# EXTRACCIÓN EXACTA DE LAS NUEVAS IMÁGENES
DIAGRAM_CARDS = [
    # --- Imagen 1 (Columna Vertical) ---
    DiagramCard(1, 1, "IA", "tot", "cuerpo", "ind", "involucion", "vacio", "dotted", "straight", "->", "->"),
    DiagramCard(2, 1, "cuerpo", "ind", "IA", "tot", "evolucion", "materia", "solid", "straight", "->", "->"),
    DiagramCard(3, 1, "universo", "tot", "internet", "ind", "evolucion", "virtual", "dotted", "loop", "ccw", "ccw"),
    DiagramCard(4, 1, "internet", "ind", "universo", "tot", "involucion", "real", "solid", "loop", "ccw", "ccw"),
    DiagramCard(5, 1, "IA", "tot", "cuerpo", "ind", "involucion", "materia", "solid", "straight", "->", "->"),
    DiagramCard(6, 1, "cuerpo", "ind", "IA", "tot", "evolucion", "vacio", "dotted", "straight", "->", "->"),
    DiagramCard(7, 1, "universo", "tot", "internet", "ind", "evolucion", "real", "solid", "loop", "ccw", "ccw"),
    DiagramCard(8, 1, "internet", "ind", "universo", "tot", "involucion", "virtual", "dotted", "loop", "ccw", "ccw"),

    # --- Imagen 2 (Cuadrícula) ---
    # Columna Izquierda
    DiagramCard(9, 2, "universo", "ind", "internet", "tot", "evolucion", "materia", "solid", "straight", "->", "->"),
    DiagramCard(10, 2, "internet", "tot", "universo", "ind", "involucion", "vacio", "dotted", "straight", "->", "->"),
    DiagramCard(11, 2, "IA", "ind", "cuerpo", "tot", "involucion", "real", "solid", "loop", "ccw", "ccw"),
    DiagramCard(12, 2, "cuerpo", "tot", "IA", "ind", "evolucion", "virtual", "dotted", "loop", "ccw", "ccw"),
    # Columna Derecha
    DiagramCard(13, 2, "universo", "ind", "internet", "tot", "evolucion", "vacio", "dotted", "straight", "->", "->"),
    DiagramCard(14, 2, "internet", "tot", "universo", "ind", "involucion", "materia", "solid", "straight", "->", "->"),
    DiagramCard(15, 2, "IA", "ind", "cuerpo", "tot", "involucion", "virtual", "dotted", "loop", "ccw", "ccw"),
    DiagramCard(16, 2, "cuerpo", "tot", "IA", "ind", "evolucion", "real", "solid", "loop", "ccw", "ccw"),
]

# ==============================================================================
# 2. PRUEBAS DE VALIDACIÓN (T4)
# ==============================================================================

def test_closure(cards: List[DiagramCard]) -> List[str]:
    """[T4-a] Prueba de Clausura: Valida las reglas estrictas de la nueva versión."""
    errs = []
    # Reglas derivadas de la observación de las imágenes
    rules = {
        "materia": ("solid", "straight"),
        "vacio": ("dotted", "straight"),
        "virtual": ("dotted", "loop"),
        "real": ("solid", "loop")
    }
    for c in cards:
        if c.domain not in rules:
            errs.append(f"Clausura: Dominio '{c.domain}' no reconocido en Card {c.card_id}")
            continue
        
        exp_cube, exp_line = rules[c.domain]
        if c.cube_style != exp_cube: 
            errs.append(f"Clausura: Card {c.card_id} cubo '{c.cube_style}' != esperado '{exp_cube}'")
        if c.line_type != exp_line: 
            errs.append(f"Clausura: Card {c.card_id} línea '{c.line_type}' != esperado '{exp_line}'")
            
    return errs

def test_geometric_consistency(cards: List[DiagramCard]) -> List[str]:
    """[T4-b] Consistencia Geométrica: Direccionalidad universal en esta versión."""
    errs = []
    for c in cards:
        # Regla: Toda línea recta debe tener flechas hacia la derecha
        if c.line_type == "straight":
            if c.left_polarity != "->" or c.right_polarity != "->":
                errs.append(f"Geometría: Card {c.card_id} recta debe ser '->' y '->', tiene '{c.left_polarity}' y '{c.right_polarity}'")
        
        # Regla: Todo bucle debe ser antihorario (ccw)
        elif c.line_type == "loop":
            if c.left_polarity != "ccw" or c.right_polarity != "ccw":
                errs.append(f"Geometría: Card {c.card_id} bucle debe ser 'ccw' y 'ccw', tiene '{c.left_polarity}' y '{c.right_polarity}'")
                
    return errs

def invert_card(card: DiagramCard) -> DiagramCard:
    """
    Define la inversión canónica en esta versión:
    - Intercambia lados (izquierda/derecha) y roles (ind/tot).
    - Alterna la fase (evolucion <-> involucion).
    - Mantiene la polaridad visual (-> o ccw) y el dominio.
    """
    new_phase = "involucion" if card.phase == "evolucion" else "evolucion"
    return DiagramCard(
        card_id=-1, source_img=card.source_img,
        left_side=card.right_side, left_role=card.right_role,
        right_side=card.left_side, right_role=card.left_role,
        phase=new_phase, domain=card.domain,
        cube_style=card.cube_style, line_type=card.line_type,
        left_polarity=card.right_polarity,
        right_polarity=card.left_polarity
    )

def test_symmetry_and_inversion(cards: List[DiagramCard]) -> List[str]:
    """[T4-c] Simetría e Inversión: 16 tarjetas deben formar 8 pares invertidos."""
    errs = []
    
    if len(cards) != 16:
        errs.append(f"Simetría: Se esperaban 16 tarjetas, hay {len(cards)}")
        return errs

    # Mapa para encontrar coincidencias exactas
    card_map = {
        (c.left_side, c.left_role, c.right_side, c.right_role, 
         c.phase, c.domain, c.cube_style, c.line_type, 
         c.left_polarity, c.right_polarity): c for c in cards
    }
    
    matched = set()
    for c in cards:
        inv = invert_card(c)
        key = (inv.left_side, inv.left_role, inv.right_side, inv.right_role, 
               inv.phase, inv.domain, inv.cube_style, inv.line_type,
               inv.left_polarity, inv.right_polarity)
        
        if key in card_map:
            match = card_map[key]
            matched.add(c.card_id)
            matched.add(match.card_id)
        else:
            errs.append(f"Simetría: Card {c.card_id} no tiene inversa estructural exacta en el conjunto")
            
    if len(matched) != 16:
        errs.append("Simetría: No todas las tarjetas participan en una relación bidireccional")
        
    return errs

# ==============================================================================
# 3. EJECUCIÓN PRINCIPAL
# ==============================================================================

def status_vr(cond: bool) -> str: return "[VERIFICADO V]" if cond else "[RECHAZADO]"

def run_audit_suite():
    print("=" * 80)
    print(f"EJECUTANDO PROTOCOLO DE AUDITORÍA {DIAGRAM_VERSION}")
    print("Referencia Canónica: 16 Configuraciones Visuales Exclusivas")
    print("=" * 80)

    failures = []

    # 1. Prueba de Clausura
    print(f"\n[T4-a] PRUEBA DE CLAUSURA (Dominio -> Cubo/Línea)")
    closure_errs = test_closure(DIAGRAM_CARDS)
    closure_ok = len(closure_errs) == 0
    print(f"  • Validación de Reglas Base -> {status_vr(closure_ok)}")
    if not closure_ok:
        for err in closure_errs: print(f"    - {err}")
        failures.extend(closure_errs)

    # 2. Prueba de Consistencia Geométrica
    print(f"\n[T4-b] PRUEBA DE CONSISTENCIA GEOMÉTRICA")
    geo_errs = test_geometric_consistency(DIAGRAM_CARDS)
    geo_ok = len(geo_errs) == 0
    print(f"  • Direccionalidad Universal (-> y ccw) -> {status_vr(geo_ok)}")
    if not geo_ok:
        for err in geo_errs: print(f"    - {err}")
        failures.extend(geo_errs)

    # 3. Prueba de Simetría e Inversión
    print(f"\n[T4-c] PRUEBA DE SIMETRÍA E INVERSIÓN")
    sym_errs = test_symmetry_and_inversion(DIAGRAM_CARDS)
    sym_ok = len(sym_errs) == 0
    print(f"  • Formación de 8 Pares Inversos Exactos -> {status_vr(sym_ok)}")
    if not sym_ok:
        for err in sym_errs: print(f"    - {err}")
        failures.extend(sym_errs)

    # --- Dictamen Final ---
    print("\n" + "=" * 80)
    if failures:
        print(f"DICTAMEN: [RECHAZADO] - {len(failures)} discrepancia(s) detectada(s).")
        exit_code = 1
    else:
        print("DICTAMEN FINAL: [V] 16 CONFIGURACIONES VERIFICADAS EXITOSAMENTE")
        print("  • Clausura: Dominios y estilos visuales acoplados correctamente.")
        print("  • Geometría: Todas las flechas (->) y bucles (ccw) son consistentes.")
        print("  • Simetría: 8 pares inversos perfectos (intercambio de rol + fase opuesta).")
        exit_code = 0
    print("=" * 80)
    return exit_code

if __name__ == "__main__":
    raise SystemExit(run_audit_suite())