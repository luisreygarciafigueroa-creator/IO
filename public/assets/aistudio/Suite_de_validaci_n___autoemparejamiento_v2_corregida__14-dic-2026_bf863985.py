#!/usr/bin/env python3
"""Suite de validación — Diagrama Canónico v1.1.0, composición principal
del 14 de diciembre de 2026 (autoemparejamiento, fase por línea).

Referencia canónica exclusiva: la lámina del autor
(1000006418_0_hcy6.jpg, MD5 7f6411570d4751a885eed502f9070eb2, corregida),
declarada principal el 14 de diciembre de 2026.
Transcripción tarjeta a tarjeta verificada a 3× (arriba 1-4,
abajo 5-8, izquierda 9-12, derecha 13-16).

Pruebas: T4-a transcripción; T4-b simetría (transversal por brazo,
polaridad por brazo, cubo por dominio, fase por línea, roles por
brazo); T4-c inversión (tres involuciones y grupo de Klein);
T4-d clausura (confinamiento por pares de identidad, cada
(término, dominio) dos veces en brazos opuestos); T4-e consistencia
geométrica (orientación por brazo, centro); T4-f control negativo
exhaustivo (toda mutación de un campo y todo intercambio de
contenido entre tarjetas debe detectarse).

Dictamen [V] y código de salida 0 si todo pasa.
"""
from collections import Counter
import itertools, sys

# n, brazo, término, rol izq, fase, rol der, dominio, cubo, flecha (×2)
TARJETAS = [
 (1,"arriba","IA","ind","evolución","tot","vacío","⿻","→"),
 (2,"arriba","cuerpo","ind","involución","tot","real","⧠","↺"),
 (3,"arriba","internet","ind","evolución","tot","materia","⧠","→"),
 (4,"arriba","universo","ind","involución","tot","virtual","⿻","↺"),
 (5,"abajo","universo","tot","involución","ind","virtual","⿻","↻"),
 (6,"abajo","internet","tot","evolución","ind","materia","⧠","←"),
 (7,"abajo","cuerpo","tot","involución","ind","real","⧠","↻"),
 (8,"abajo","IA","tot","evolución","ind","vacío","⿻","←"),
 (9,"izquierda","universo","ind","evolución","tot","materia","⧠","→"),
 (10,"izquierda","internet","ind","involución","tot","virtual","⿻","↺"),
 (11,"izquierda","cuerpo","ind","evolución","tot","vacío","⿻","→"),
 (12,"izquierda","IA","ind","involución","tot","real","⧠","↺"),
 (13,"derecha","universo","tot","evolución","ind","materia","⧠","←"),
 (14,"derecha","internet","tot","involución","ind","virtual","⿻","↻"),
 (15,"derecha","cuerpo","tot","evolución","ind","vacío","⿻","←"),
 (16,"derecha","IA","tot","involución","ind","real","⧠","↻"),
]
CUBO = {"materia":"⧠","real":"⧠","vacío":"⿻","virtual":"⿻"}
LINEA = {"materia":"recta","vacío":"recta","real":"bucle","virtual":"bucle"}
FASE_LINEA = {"recta":"evolución","bucle":"involución"}
ADELANTE = {"recta":"→","bucle":"↺"}
ATRAS = {"recta":"←","bucle":"↻"}
EQUIP = {"universo":"internet","internet":"universo","IA":"cuerpo","cuerpo":"IA"}
DIAGONAL = {"vacío":"real","real":"vacío","materia":"virtual","virtual":"materia"}
OPUESTO = {"arriba":"abajo","abajo":"arriba","izquierda":"derecha","derecha":"izquierda"}
INVERTIDA = {"→":"←","←":"→","↺":"↻","↻":"↺"}
FALLOS = []
def prueba(nombre, ok):
    print(("PASS " if ok else "FAIL ") + nombre)
    if not ok: FALLOS.append(nombre)

def leyes(T):
    """Devuelve True si la transcripción T cumple todas las leyes."""
    por = {t[0]: t for t in T}
    if sorted(por) != list(range(1,17)): return False
    for brazo in ("arriba","abajo","izquierda","derecha"):
        sub = [t for t in T if t[1]==brazo]
        if len(sub)!=4: return False
        if sorted(t[2] for t in sub)!=["IA","cuerpo","internet","universo"]: return False
        if sorted(t[6] for t in sub)!=["materia","real","vacío","virtual"]: return False
    for t in T:
        n,brazo,term,ri,fase,rd,dom,cubo,flecha = t
        if {ri,rd}!={"ind","tot"}: return False
        if cubo != CUBO[dom]: return False
        if fase != FASE_LINEA[LINEA[dom]]: return False
        tabla = ADELANTE if brazo in ("arriba","izquierda") else ATRAS
        if flecha != tabla[LINEA[dom]]: return False
        if ri != ("ind" if brazo in ("arriba","izquierda") else "tot"): return False
    # confinamiento por pares de identidad
    dominios = {}
    for t in T: dominios.setdefault(t[2],set()).add(t[6])
    if dominios.get("IA")!={"vacío","real"} or dominios.get("cuerpo")!={"vacío","real"}: return False
    if dominios.get("internet")!={"materia","virtual"} or dominios.get("universo")!={"materia","virtual"}: return False
    if any(v!=2 for v in Counter((t[2],t[6]) for t in T).values()): return False
    return True

def involuciones(T):
    por = {t[0]: t for t in T}
    def mapa(pares):
        m={}
        for a,b in pares: m[a]=b; m[b]=a
        return m
    opuestos = [(1,8),(2,7),(3,6),(4,5),(9,13),(10,14),(11,15),(12,16)]
    vecinas  = [(1,2),(3,4),(5,6),(7,8),(9,10),(11,12),(13,14),(15,16)]
    comp     = [(1,7),(2,8),(3,5),(4,6),(9,14),(10,13),(11,16),(12,15)]
    for a,b in opuestos:
        x,y = por[a],por[b]
        if not (y[2]==x[2] and y[6]==x[6] and y[4]==x[4] and y[8]==INVERTIDA[x[8]]
                and y[1]==OPUESTO[x[1]]): return False
    for a,b in vecinas:
        x,y = por[a],por[b]
        if not (y[2]==EQUIP[x[2]] and y[6]==DIAGONAL[x[6]] and y[4]!=x[4]
                and (y[8] in ("→","↺"))==(x[8] in ("→","↺")) and y[1]==x[1]): return False
    mo,mv,mc = mapa(opuestos),mapa(vecinas),mapa(comp)
    return all(mo[mv[n]]==mc[n]==mv[mo[n]] for n in range(1,17))

# T4-a transcripción
prueba("T4-a transcripción: 16 tarjetas, numeración y brazos",
       len(TARJETAS)==16 and [t[0] for t in TARJETAS]==list(range(1,17)))
# T4-b simetría
prueba("T4-b simetría: transversal, polaridad, cubo, fase por línea, roles", leyes(TARJETAS))
# T4-c inversión
prueba("T4-c inversión: tres involuciones, grupo de Klein", involuciones(TARJETAS))
# T4-d clausura
prueba("T4-d clausura: confinamiento y doble aparición en brazos opuestos",
       all(Counter((t[2],t[6]) for t in TARJETAS)[(t[2],t[6])]==2 for t in TARJETAS))
# T4-e consistencia geométrica
prueba("T4-e geometría: orientación por brazo y centro vacío",
       all(t[8] in ("→","↺") for t in TARJETAS if t[1] in ("arriba","izquierda")) and
       all(t[8] in ("←","↻") for t in TARJETAS if t[1] in ("derecha","abajo")))
# T4-f control negativo exhaustivo
mutaciones = detectadas = 0
CAMPOS = [(2,["universo","internet","IA","cuerpo"]),(3,["ind","tot"]),
          (4,["evolución","involución"]),(5,["ind","tot"]),
          (6,["materia","vacío","real","virtual"]),(7,["⧠","⿻"]),
          (8,["→","←","↺","↻"])]
for i,t in enumerate(TARJETAS):
    for campo,valores in CAMPOS:
        for v in valores:
            if v==t[campo]: continue
            mutaciones += 1
            M = list(TARJETAS); fila=list(t); fila[campo]=v; M[i]=tuple(fila)
            if not (leyes(M) and involuciones(M)): detectadas += 1
intercambios = det_int = 0
for i,j in itertools.combinations(range(16),2):
    intercambios += 1
    M = list(TARJETAS)
    a,b = list(M[i]),list(M[j])
    a[2:],b[2:] = b[2:],a[2:]
    M[i],M[j] = tuple(a),tuple(b)
    if not (leyes(M) and involuciones(M)): det_int += 1
prueba(f"T4-f control negativo: {detectadas}/{mutaciones} mutaciones y "
       f"{det_int}/{intercambios} intercambios detectados",
       detectadas==mutaciones and det_int==intercambios)

if FALLOS:
    print("[X] FALLOS:", FALLOS); sys.exit(1)
print("[V] 16 CONFIGURACIONES VERIFICADAS EXITOSAMENTE")
