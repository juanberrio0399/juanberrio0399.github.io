---
name: juanberrio0399.github.io
fuente: assets/css/*.css, *.html de la raíz, assets/js/flow.js, assets/js/playground.js   # brand/mascot/viewer.html va aparte
fecha: 2026-12-12
colors:
  fondo: "#FFFFFF"            # main.css:2 --bg
  superficie: "#F8FAFC"       # main.css:2 --bg2
  borde: "#E6EAF0"            # main.css:3 --line
  borde-hover: "#D4DBE6"      # main.css:62
  texto-titulo: "#0F172A"     # main.css:2 --ink
  texto: "#334155"            # main.css:2 --body
  texto-secundario: "#64748B" # main.css:2 --mut
  acento: "#15803D"           # main.css:3 --accent
  acento-suave: "#ECFDF3"     # main.css:3 --accent-soft
  acento-claro: "#22C55E"     # flow.css:167 (solo degradado de barras)
  ok: "#16A34A"               # main.css:33, flow.css:48
  aviso: "#D97706"            # flow.css:47
  error: "#B91C1C"            # flow.css:85
  error-fondo: "#FEF2F2"      # flow.css:130
  codigo-fondo: "#0F172A"     # case-study.css:16
typography:
  base:
    fontFamily: "'Inter', system-ui, sans-serif"   # main.css:7
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.7
  titulo:
    fontSize: "clamp(38px, 6vw, 60px)"   # main.css:34 (h1 del inicio)
    fontWeight: 700
    letterSpacing: "-.02em"
    lineHeight: 1.15
  h2:
    fontSize: "clamp(24px, 3.6vw, 32px)" # main.css:46
    fontWeight: 700
  etiqueta:
    fontSize: 13px                       # main.css:45 (.tag)
    fontWeight: 700
    letterSpacing: ".1em"
  mono:
    fontFamily: "Consolas, 'SFMono-Regular', Menlo, monospace"  # flow.css:5
rounded:
  sm: 6px      # main.css:68 chips de tecnología
  md: 8px      # main.css:25, 73 selector de idioma y tabs
  lg: 10px     # main.css:38 botones
  xl: 14px     # main.css:61 tarjetas de proyecto
  pill: 999px  # flow.css:27
spacing:
  base: no observado   # no hay escala; valores sueltos 8/12/16/24 px
  maxw: 880px          # main.css:3
  maxw-ancho: 1180px   # flow.css:9
---

# Sistema de diseño · juanberrio0399.github.io

## Ambiente
Portafolio claro y sobrio: fondo blanco, grises fríos de Tailwind (slate) y un solo acento verde. Se lee como
un CV largo, con poca densidad en el inicio y más densa en `flow.html` (diagrama, contadores, tablas). Aquí
las «páginas» son las 5 de la raíz: inicio, flow, playground, caso de estudio y 404. No hay modo oscuro y
ninguna usa el fondo navy de la marca. El look navy y cian vive en los banners de `docs/`, en `og-image.png`
(la vista previa al compartir el sitio, con el lobo) y en el visor 3D `brand/mascot/viewer.html`.

## Colores y roles
| Nombre | Hex | Rol | Dónde se define | Usos (CSS) |
|---|---|---|---|---|
| bg | `#FFFFFF` | fondo | main.css:2 | todo el sitio, 404.css:2 |
| bg2 | `#F8FAFC` | superficie | main.css:2 | chips, flujo, tablas, código en línea |
| line | `#E6EAF0` | borde | main.css:3 | separadores, tarjetas, inputs |
| ink | `#0F172A` | títulos | main.css:2 | h1–h3, tab activa de flow (flow.css:30) |
| body | `#334155` | texto | main.css:2 | párrafos |
| mut | `#64748B` | texto secundario | main.css:2 | nav, notas, leyendas |
| accent | `#15803D` | acento | main.css:3 | 43 coincidencias de `#15803D` o `var(--accent)` en los 5 CSS |
| accent-soft | `#ECFDF3` | fondo del acento | main.css:3 | pastilla, badges, nodo activo |
| verde claro | `#22C55E` | degradado | flow.css:167 | barras del gráfico de flow |
| ok | `#16A34A` | estado ok | main.css:33, 95; flow.css:48, 54, 102, 147 | punto "disponible", leyenda, barra auto |
| aviso | `#D97706` | estado manual | flow.css:47, 55, 68, 103, 146 | trabajo a mano en flow |
| aviso (texto oscuro) | `#B45309` / `#92400E` | texto ámbar | flow.css:87 (etiquetas manuales); flow.css:132 (filas `.hi`) | texto sobre fondos ámbar claros |
| error | `#B91C1C` / `#EF4444` | estado error | flow.css:85, 130, 56; flow.js:151 | rechazos, filas malas |
| error (texto oscuro) | `#991B1B` | texto de error | playground.css:24 | caja de error del playground |
| borde-hover | `#D4DBE6` | borde al pasar el cursor | main.css:62, 74 | tarjeta de proyecto y tabs del inicio |
| navy | `#123A5A` | color de datos | flow.js:15 | interpolación de color en el diagrama |

Tonos de apoyo de Tailwind para estados y rieles, sin rol de acento: `#FCA5A5`, `#F3C98B`, `#F6DCAE`,
`#FECACA`, `#FFFBEB`, `#D3DEED`, `#E8EDF5` y `#F1F5F9` (flow.css:37, 61, 65-67, 86, 101, 132) y `#E2E8F0`
(case-study.css:16). Sombras sueltas, sin token: la tinta `#0F172A` en `rgba(15,23,42,…)` con opacidad de .10
a .5 (lobo, main.css:145 y 404.css:10; sombra del lobo que corre, main.css:159; tarjeta en hover, main.css:62;
flow.css:37, 43, 73, 81, 115) y un halo del acento `rgba(21,128,61,.16)` en los nodos de flow (flow.css:81).
También sueltos en flow.css: `#F7FDF9` y `#D7F0DF` (columna de salida, línea 123),
`#166534` (texto verde oscuro de filas y líneas nuevas, líneas 131 y 137) y `#94A3B8` (fila tachada, línea 133).

Hoja de impresión en escala de grises: `#000`, `#111`, `#ccc` y `#ddd` (main.css:111-130), solo para el CV en PDF.

## Tipografía
Inter cargada desde Google Fonts en todas las páginas (index.html:60, flow.html:19, playground.html:21,
case-study-dataforge.html:18, 404.html:11), pesos 400/500/600/700 (el 404 solo 400/600/700). Pesos en uso:
500 (nav), 600 (botones, etiquetas), 700 (títulos). Código y datos en Consolas/Menlo (flow.css:5,
playground.css:3); el caso de estudio usa `ui-monospace` primero (case-study.css:17). Títulos con
`letter-spacing:-.02em`; etiquetas en mayúsculas con `.08–.1em`.

## Componentes
- **Encabezado:** nav pegajosa blanca al 85 % con desenfoque y borde inferior (main.css:16). Logo en tinta con
  el acento en un `span` (main.css:20). Selector de idioma ES/EN con el botón activo en verde (main.css:25-27).
- **Lobo:** `wolf-wave.webp` en la esquina del héroe, con flotación de 6 s (index.html:87, main.css:144); avatar
  de 28 px en el pie (index.html:352, main.css:149); lobo que corre en el margen al hacer scroll
  (main.css:154); `wolf-walk.webp` en el 404 (404.html:16). No aparece en flow, playground ni el caso de estudio.
- **Pastilla de disponibilidad:** texto verde sobre `accent-soft`, radio 30 px, punto `#16A34A` (main.css:31-33).
- **Botones:** borde gris, radio 10 px, 600, hover con borde y texto verde (main.css:38-40). Primario sólido
  verde con texto blanco (main.css:41).
- **Tarjeta de proyecto:** borde `line`, radio 14 px, sombra suave en hover (main.css:61-62), badge verde en
  pastilla y chips de tecnología grises (main.css:65-68).
- **Stats:** 5 columnas, número 700 en tinta y etiqueta 12,5 px gris (main.css:52-54); 2 columnas en móvil.
- **Tabs:** en el inicio, rectángulos de 8 px con el activo en verde (main.css:73-75); en flow, pastillas con el
  activo en **tinta** (flow.css:27-30).
- **Flow:** escenario con degradado gris (flow.css:36), nodos circulares con borde verde (flow.css:72),
  contadores con borde superior de color por estado (flow.css:46-49), tablas mono con filas ok/error/aviso
  (flow.css:126-133).
- **Playground:** editor SQL sobre `bg2` (playground.css:12), tabla de resultados con encabezado pegajoso
  (playground.css:29), caja de error roja (playground.css:24).

## Layout y responsive
Columna de 880 px (main.css:3) con 28 px de margen; flow y su nav se abren a 1180 px (flow.css:9-10).
Quiebres: 760 px (menú hamburguesa, stats a 2 columnas, main.css:133), 860 y 980 px en flow (flow.css:203, 209),
1099/1120 px para el lobo (main.css:147, 161). Hoja de impresión que arma el CV en PDF (main.css:106).

## Estados (vacío, carga, error, foco)
- **Foco:** contorno verde de 2 px en flow y playground (flow.css:14, playground.css:16-17). En el inicio no
  hay regla de foco propia: queda el del navegador.
- **Deshabilitado:** opacidad .45 en flow (flow.css:13) y .65 con cursor de espera en playground
  (playground.css:15).
- **Error:** caja roja del playground (playground.css:24) y filas `.bad` en flow (flow.css:130).
- **Carga:** solo el texto `.status` del playground (playground.css:23). Sin esqueleto ni spinner.
- **Vacío:** solo en el playground, como texto en `.status`: consulta sin filas (playground.js:81, 95, 273) y editor sin consulta (playground.js:82, 96, 281). En las otras páginas, no observado.
- **Movimiento reducido:** respetado en el lobo y en las animaciones de flow (main.css:150, flow.css:218, 404.css:12).

## No observado
Escala de espaciado como token, sombras como token, modo oscuro, `theme-color`, foco propio en
index.html, uso del navy `#0B2233` y del cian `#22D3EE` en las 5 páginas (el navy sí está en `og-image.png`;
el cian, en `og-image.png` y en `brand/mascot/viewer.html`).

## Alineación con la marca
Referencia: `brand/README.md:7-22`.

| Token de marca | Valor de marca | Observado en el sitio | Veredicto |
|---|---|---|---|
| Fondo navy | `#0B2233` → `#123A5A` | Páginas con fondo `#FFFFFF`; navy en `docs/banner*.svg`, en `og-image.png`, en `brand/mascot/viewer.html` (botones y barra `#123A5A`) y como color de datos en flow.js:15 | Aparte a propósito: la marca permite "verde sobre claro" para contenido de analista (brand/README.md:18) |
| Verde firma | `#15803D` | `--accent:#15803D` (main.css:3), 404.css:7, flow.css:79, 84, 177, 183 | Cuadra |
| Verde claro | `#22C55E` | En el degradado de barras (flow.css:167) y, en `og-image.png`, como verde del titular sobre navy (≈`#22C55E`) | Cuadra: sobre fondo oscuro la marca pide el verde claro; `#15803D` es el verde para fondo claro, no el único válido |
| Cian | `#22D3EE` | No observado en las 5 páginas; sí en `og-image.png` (pastilla con borde cian, subrayado verde a cian) y en `brand/mascot/viewer.html` (líneas 13, 14 y 18) | Falta en las 5 páginas; aceptable con el look claro |
| Texto sobre claro | `#0E1B24` | `#0F172A` (main.css:2) | Casi igual, no idéntico |
| Texto secundario | `#9FB6C8` (sobre oscuro) | `#64748B` (main.css:2) | No aplica: es el gris para fondo claro |
| Tipografía | Inter | Inter cargada en las 5 páginas | Cuadra |
| Mono | JetBrains Mono o Consolas | Consolas/Menlo | Cuadra |
| Lobo | hoodie verde, sin recolorear | Inicio (héroe, pie, scroll), 404 y `og-image.png` (lobo 3D con hoodie verde) | Cuadra; ausente en flow y playground |

**Fuera del sistema claro: `brand/mascot/viewer.html`.** Es el visor 3D del lobo, una herramienta de marca con
look navy y cian que se publica con el repo y no está enlazada desde las 5 páginas. Usa fondo `#06131E`
(línea 8), textos `#9FB6C8` y `#F5FAFF` (líneas 10-11), botones `#123A5A` con borde `#22D3EE` (líneas 13-14),
barra de carga de `#22C55E` a `#22D3EE` (líneas 17-18) y halo del piso `#1D6A8C`, `#124A63`, `#0B2A3D`
(línea 65). La escena 3D suma luces y partículas propias (líneas 57-60, 72 y 78). Pide Inter pero no la carga
(línea 8). Sus colores no sirven de referencia para las páginas.

## Inconsistencias
1. **Hover azul en el botón primario.** main.css:42 `.btn.primary:hover{background:#1843b8}` es un azul que
   ningún token ni la marca tiene. Corrección: un verde más oscuro (p. ej. `#166534`) o `#0E5A2B` de la marca.
2. **Dos verdes en el mismo rol.** `#16A34A` (main.css:33, 95; flow.css:48, 54, 102, 147) convive con
   `--accent:#15803D`. Corrección: usar `var(--accent)` o declarar `--ok` como token aparte.
3. **"brand green" que no es el de la marca.** flow.js:15 `GREEN = [22,163,74]` es `#16A34A` y el
   comentario lo llama verde de marca. Corrección: `[21,128,61]` (`#15803D`).
4. **Verde a mano en vez del token.** `#15803d` y `#ecfdf3` escritos en duro en main.css:84 y
   flow.css:79, 84, 131, 137, 177, 183. Además, flow.css:123 trae otro par de verdes sueltos (`#F7FDF9`,
   `#D7F0DF`) y flow.css:131, 137 un verde oscuro para texto (`#166534`). Corrección: `var(--accent)` /
   `var(--accent-soft)`.
5. **Tab activa con otro color en flow.** flow.css:30 la pinta en tinta; en el inicio es verde (main.css:75).
   Corrección: elegir uno y usarlo en ambas.
6. **Favicon fuera de la marca.** favicon.svg:1 usa `#0F172A` y Arial. Corrección: fondo navy `#0B2233` o el
   lobo plano (`brand/mascot/lobo-2d.svg`).
7. **Tinta casi igual a la de marca.** `#0F172A` (main.css:2) frente a `#0E1B24` (brand/README.md:12).
   Corrección: alinear uno de los dos.
8. **Sin foco visible propio en el inicio.** main.css no trae `:focus-visible`. Corrección: mover la regla
   de flow.css:14 a main.css.
9. **Contraste (sospecha).** Filas tachadas `#94A3B8` sobre blanco (flow.css:133) quedan cerca de 2,6:1.
   Es texto descartado a propósito; revisar si debe leerse.
10. **Tres rojos para el mismo rol de error.** `#B91C1C` (flow.css:85, 130), `#EF4444` (flow.css:56;
   flow.js:151) y `#991B1B` (playground.css:24). Corrección: elegir uno para texto y otro para relleno.
11. **Peso 500 sin cargar en el 404.** 404.html:11 pide 400;600;700. Hoy no se usa 500 ahí; anotar si cambia.
