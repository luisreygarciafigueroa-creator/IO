# Parche — cabecera del sitio TCAAU a 768 px

**Sitio:** https://iom-studio-tcaau.ai.studio
**Build verificado:** `assets/index-Brx57Fu3.js` (cabecera en la función `rt`)
**Fecha:** 2026-11-30

## Problema

A 768 px de ancho la cabecera desborda ~28 px: logo (105,2 px) + navegación
(458,7 px) + botón "Verificar núcleo" (120,5 px) + gaps del contenedor (64 px)
= 748,4 px frente a 720 px útiles (768 − 2×24 px de `px-6`). El botón queda
probablemente recortado o con scroll horizontal. Solo afecta a viewports de
~768–795 px. Medición tipográfica con las fuentes reales (Fraunces 600 y
Plus Jakarta Sans 500); margen de error de pocos píxeles.

## Cambio (en el código fuente, no en el bundle)

En el componente de la cabecera, dos clases:

### 1. Contenedor de la cabecera: `gap-8` → `gap-4`

Antes:

```
max-w-[1200px] mx-auto px-6 h-16 flex items-center justify-between gap-8
```

Después:

```
max-w-[1200px] mx-auto px-6 h-16 flex items-center justify-between gap-4
```

### 2. Navegación: `gap-7` → `gap-5`

Antes:

```
hidden md:flex items-center gap-7
```

Después:

```
hidden md:flex items-center gap-5
```

Nada más cambia: el logo, los 5 enlaces, el botón "Verificar núcleo" y el
menú hamburguesa (`md:hidden`) quedan como están.

## Resultado esperado

- Total a 768 px: 105,2 + 426,7 + 120,5 + 32 = **684,4 px** frente a 720 px
  útiles → sobran **~36 px**.
- El botón "Verificar núcleo" queda entero dentro del padding derecho, sin
  scroll horizontal.
- A 800 px el margen crece; por encima de ~796 px ya no había desbordamiento.

## Verificación

Después de desplegar, abrir el sitio a 768 px de ancho y comprobar que la
cabecera muestra logo, los 5 enlaces y el botón "Verificar núcleo" completos,
sin scroll horizontal. Una captura a 768 px es la confirmación final (esta
medición es tipográfica, no una captura renderizada).

## Alternativa (si no bastara)

Ocultar el botón "Verificar núcleo" por debajo de `lg`:

```
hidden sm:inline-flex ...  →  hidden lg:inline-flex ...
```

Libera 120 px, pero esconde una acción; los dos gaps son preferibles.
