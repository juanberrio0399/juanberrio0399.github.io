<p align="center"><img src="docs/banner.es.svg" alt="juanberrio0399.github.io — sitio de portafolio con playground SQL" width="100%"></p>
<p align="center"><a href="README.md">English</a> · <b>Español</b></p>
<p><b>Qué hace:</b> es el código de <a href="https://juanberrio0399.github.io">juanberrio0399.github.io</a>, mi portafolio como Data &amp; Analytics Engineer: perfil, proyectos, hoja de vida en ES/EN, el caso de estudio de DataForge y un playground de SQL.</p>
<p><b>Cómo funciona:</b> HTML, CSS y JavaScript sin paso de build. GitHub Pages publica <code>main</code> tal cual, y el playground corre DuckDB-WASM en tu navegador sobre un snapshot pequeño de mi actividad pública en GitHub.</p>
<p><a href="https://github.com/juanberrio0399/juanberrio0399.github.io/actions/workflows/lighthouse.yml"><img src="https://github.com/juanberrio0399/juanberrio0399.github.io/actions/workflows/lighthouse.yml/badge.svg" alt="Lighthouse CI"></a> <a href="https://scorecard.dev/viewer/?uri=github.com/juanberrio0399/juanberrio0399.github.io"><img src="https://api.scorecard.dev/projects/github.com/juanberrio0399/juanberrio0399.github.io/badge" alt="OpenSSF Scorecard"></a> <a href="LICENSE"><img src="https://img.shields.io/badge/licencia-MIT-2ea44f" alt="Licencia MIT"></a></p>

---

## Por qué existe

Casi todo mi trabajo corre sobre datos privados de una empresa, así que un reclutador no puede simplemente abrir los repos. El sitio tiene dos trabajos. Primero, responderle a un reclutador en una sola página: selector ES/EN, pestañas por proyecto, hoja de vida descargable y una hoja de estilos de impresión, de modo que "Descargar portafolio (PDF)" es solo `window.print()` y no hay un PDF aparte que mantener al día. Segundo, mostrar el trabajo en vez de describirlo: [`playground.html`](playground.html) corre SQL de verdad en el navegador del visitante con el mismo patrón local-first que uso en los tableros de DataForge, en un tamaño que se lee de una sentada.

## Cómo funciona

### Sitio y publicación

```mermaid
flowchart LR
  PR["Pull request"] --> HR
  subgraph CI["GitHub Actions - cada action fijada por SHA"]
    direction TB
    HR["Harden-Runner<br/>auditoría de salida"] --> LH["Lighthouse CI, 3 corridas<br/>sirve la carpeta del repo"]
    HR --> SC["OpenSSF Scorecard<br/>semanal + push a main"]
  end
  SC --> CS["Alertas de code scanning<br/>pestaña Security"]
  LH -->|"pasa el check requerido 'lighthouse'"| MAIN["rama main"]
  MAIN --> PAGES["GitHub Pages<br/>deploy desde la rama, raíz, sin build"]
  PAGES --> USER["Navegador del visitante<br/>CSP en una etiqueta meta"]
```

Pages publica desde la rama (`main`, `/`), así que mergear es desplegar. `.nojekyll` apaga Jekyll; si no, se saltaría cualquier ruta que empiece por guion bajo y agregaría un paso de build que no hace falta.

Pages no puede enviar headers de respuesta, entonces la Content-Security-Policy va en una etiqueta `<meta http-equiv>` en cada página. La política base es `default-src 'none'` más los pocos hosts que el sitio usa de verdad (Google Fonts). `playground.html` tiene su propia política, más amplia, porque WebAssembly la necesita.

### Playground

```mermaid
flowchart TB
  Q["El visitante escribe SQL y da Run"] --> FIRST{"¿Primera consulta<br/>de la sesión?"}
  FIRST -->|"no"| EXEC
  FIRST -->|"sí"| BOOT
  subgraph BOOT["Arranque único (~7 MB, solo si se pide)"]
    direction TB
    API["assets/vendor/duckdb-wasm/duckdb-api.js<br/>API en JS alojada aquí"] --> CDN
    CDN["jsDelivr: worker + .wasm<br/>descargados con hashes SHA-384 fijados"] --> BLOB["URLs blob: -> Web Worker"]
    BLOB --> ARROW["descarga 5 archivos .arrow<br/>insertArrowFromIPCStream"]
  end
  ARROW --> EXEC["conn.query(sql) en el Worker"]
  EXEC --> TBL["Resultados en una tabla<br/>tope de filas elegido en la interfaz"]
```

El motor no carga con la página. Los 7 MB se descargan con el primer `Run`, así que quien nunca corre una consulta solo paga por una página HTML normal. El worker y el `.wasm` vienen de jsDelivr, pero se piden con `fetch(..., { integrity })` contra hashes SHA-384 fijados en [`assets/js/playground.js`](assets/js/playground.js) y arrancan desde URLs `blob:`. Si el CDN llegara a servir un archivo distinto, no carga en vez de ejecutarse. Las extensiones conocidas de DuckDB están apagadas (`autoinstall_known_extensions = false`), así que una consulta no puede traer código de un tercer host.

Los datos son cinco archivos Apache Arrow IPC, unos 28 KB en total: 7 repos, 12 filas de lenguajes, 77 días con commits, 154 pull requests y 1 fila de snapshot tomada el 2026-09-15. Usé Arrow y no Parquet porque DuckDB-WASM lee Arrow de forma nativa; con Parquet el navegador tendría que bajar la extensión de parquet en tiempo de ejecución.

Los diagramas de los proyectos que describe el sitio (DataForge y el Serverless RAG Assistant) están en [docs/project-architecture.md](docs/project-architecture.md) (en inglés).

### Flujos animados

[`flow.html`](flow.html) explica cinco proyectos (pipeline de datos, robots de la operación, asistente de IA, fábrica de videos y herramienta de calidad) como flujos de datos. Cada flujo es un diagrama 2D que corre solo: las etapas son nodos sobre un riel, y las unidades de trabajo salen de la entrada, pasan por cada etapa y llegan a la salida en un ciclo de unos cuatro segundos. Debajo de cada etapa dice qué hace y cuánto tarda de forma manual y automatizada. Las unidades que detiene una validación se salen del riel, y una segunda pista muestra el mismo trabajo hecho manualmente, una unidad a la vez, a su ritmo frente a la corrida automatizada.

Cuatro contadores encima del diagrama suman las unidades procesadas, el tiempo manual equivalente, el tiempo automatizado y el tiempo ahorrado. Al elegir una etapa se abre su detalle abajo: el dato de ejemplo que entra, el que sale, el tiempo manual y automatizado por unidad, y qué queda bajo control para quien gestiona el proceso. Dos controles (volumen diario y minutos manuales por unidad) recalculan toda la página. Todo lo del diagrama es inventado para la demo; cada proyecto lista aparte lo que sí es real.

No hay ninguna librería detrás: [`assets/js/flow.js`](assets/js/flow.js) dibuja el riel y las unidades en SVG y los nodos en HTML normal, y así la página conserva la CSP base (`script-src 'self'`). La posición de cada unidad es una función pura del tiempo transcurrido. En pantallas angostas el riel se dobla en filas, y con `prefers-reduced-motion` el diagrama se dibuja quieto.

## Con qué se conecta

| Repo o sistema | Cómo |
|---|---|
| [juanberrio0399](https://github.com/juanberrio0399/juanberrio0399) | El README de mi perfil de GitHub enlaza aquí como portafolio principal |
| [serverless-rag-assistant](https://github.com/juanberrio0399/serverless-rag-assistant) | Tarjeta de proyecto con enlace al repo y a la demo en vivo |
| [dockerized-data-tool](https://github.com/juanberrio0399/dockerized-data-tool) | Tarjeta de proyecto con enlace al repo |
| [video-forge](https://github.com/juanberrio0399/video-forge) | Tarjeta de proyecto con enlace al repo |
| Signal Halo Studio, UGPP Shield Pro, CAOS CITY y las herramientas de la operación (privados) | Tarjetas sin enlace; solo cuentan qué hace cada uno |
| DataForge y DataForge Cloud (privados) | Se describen en `case-study-dataforge.html`, anonimizados. Esa página es ahora la fuente; antes vivía en un repo privado |
| API REST de GitHub | `scripts/playground/build_data.py` lee mi actividad pública para reconstruir el snapshot del playground. El sitio nunca la llama en tiempo de ejecución |

## Cómo correrlo

Sirve cualquier servidor de archivos estáticos. Las páginas usan rutas relativas (menos `404.html`, a propósito).

```sh
python -m http.server 8000
# http://localhost:8000/  ·  /playground.html  ·  /case-study-dataforge.html  ·  /flow.html
```

Abrir los archivos con `file://` no funciona: `playground.js` es un módulo ES y los Arrow se piden al mismo origen.

Actualizar el snapshot del playground (escribe en `assets/data/playground/`):

```sh
pip install duckdb pyarrow
GITHUB_TOKEN=$(gh auth token) python scripts/playground/build_data.py
```

El token es opcional, solo sube el límite de la API de GitHub. Una corrida toma unos minutos e imprime cuántas filas quedó cada tabla.

Volver a generar la API de DuckDB-WASM cuando se sube la versión del motor (necesita `npm` y `openssl`):

```sh
sh scripts/playground/vendor_duckdb.sh
```

Reescribe `assets/vendor/duckdb-wasm/duckdb-api.js` e imprime las cuatro líneas SHA-384 que van en el mapa `SRI` de `assets/js/playground.js`. `ENGINE_VERSION` y las versiones de `THIRD_PARTY_NOTICES.txt` tienen que cambiar en el mismo commit.

La medición (Microsoft Clarity) está apagada mientras `window.CLARITY_ID` esté vacío en `assets/js/clarity-config.js`: sin aviso, sin script y sin peticiones. Para encenderla, pega ahí el ID del proyecto y pon el enmascarado en Strict en Clarity. Para apagarla, déjalo vacío otra vez. Sus pruebas:

```sh
node --test "tests/*.test.mjs"
```

No hay comando local para la compuerta de calidad. `npx @lhci/cli autorun` sí corre las auditorías en Windows, pero chrome-launcher no logra borrar su carpeta temporal (`EPERM`) y termina con error de todos modos; los números que cuentan son los del job de Lighthouse en el PR, cuyo log enlaza el reporte HTML completo.

## Estructura

| Ruta | Qué hay |
|---|---|
| `index.html` | El portafolio: perfil, habilidades, pestañas de proyectos, contacto. JSON-LD y la CSP de la página |
| `case-study-dataforge.html` | Caso de estudio y detalle técnico de DataForge, ES/EN, con `assets/css/case-study.css` y `assets/js/case-study.js` |
| `playground.html` | El playground de SQL: consultas de ejemplo, editor, esquemas de tablas y su propia CSP |
| `flow.html` | Los flujos animados de cinco proyectos (etapas, tiempo manual contra automatizado, control) con el detalle de cada etapa |
| `privacy.html` | Qué mide el sitio y cómo cambiar esa elección, EN/ES |
| `404.html` | Lo sirve Pages para cualquier ruta desconocida; por eso usa rutas absolutas desde la raíz |
| `assets/js/main.js` | Selector de idioma, pestañas, animación al hacer scroll, impresión. Sin handlers inline, así la CSP no necesita `'unsafe-inline'` |
| `assets/js/flow.js`, `assets/js/flow-data.js` | El diagrama 2D y su animación; y el contenido de cada flujo (etapas, textos EN/ES, datos de ejemplo) |
| `assets/js/playground.js` | Arranque del motor, hashes SRI, consultas de ejemplo, mensajes ES/EN, tabla de resultados |
| `assets/js/clarity-config.js`, `assets/js/clarity-loader.js` | Microsoft Clarity: el ID del proyecto y el aviso que lo carga solo si el visitante acepta |
| `assets/css/` | `main.css` (sitio + impresión), `consent.css` (aviso y enlaces del pie), `case-study.css`, `playground.css`, `flow.css`, `404.css` |
| `assets/cv/` | Las hojas de vida descargables, ES y EN (PDF) |
| `assets/vendor/duckdb-wasm/` | API en JS de DuckDB-WASM (~215 KB, la genera el script de vendor) y sus avisos de terceros |
| `assets/data/playground/*.arrow` | El snapshot versionado que consulta el playground |
| `scripts/playground/` | `build_data.py` (reconstruye los Arrow) y `vendor_duckdb.sh` (reconstruye la API e imprime los hashes) |
| `docs/` | Diagramas de los proyectos, decisiones y operación, documento de producto (historias, flujos, datos), banners |
| `DESIGN.md` | Sistema de diseño del sitio: tokens, componentes, estados, alineación con la marca e inconsistencias conocidas |
| `brand/` | Guía de marca: colores, tipografía y la mascota, con su visor 3D |
| `.github/workflows/` | `lighthouse.yml` (compuerta de calidad en cada PR) y `scorecard.yml` (puntaje de cadena de suministro) |
| `.github/dependabot.yml` | Actualización semanal agrupada de los SHA de las actions |
| `.lighthouserc.json` | Qué páginas audita Lighthouse (inicio, playground, caso de estudio, flujo, privacidad) y los umbrales |
| `tests/` | Cargador del aviso, dominios de la CSP y enlaces del pie (`node --test`, sin dependencias) |
| `SECURITY.md` | Alcance y cómo reportar una vulnerabilidad |
| `robots.txt`, `sitemap.xml`, `og-image.png`, `favicon.svg`, `.nojekyll` | Indexación, vista previa en redes y la desactivación de Jekyll |

Por qué no hay framework, por qué la CSP va en una etiqueta meta, qué corre solo y qué hacer cuando Lighthouse se pone en rojo: [docs/operation.es.md](docs/operation.es.md).

## Estado

En vivo en <https://juanberrio0399.github.io>. Funcionan las cinco páginas, el playground de punta a punta, los dos workflows de CI, Dependabot y la política de seguridad. El snapshot del playground todavía se actualiza a mano (issue [#42](https://github.com/juanberrio0399/juanberrio0399.github.io/issues/42)). Dónde está y qué sigue: [PLAN.md](PLAN.md) (en inglés). Historias de usuario, flujos y datos: [docs/PRODUCTO.md](docs/PRODUCTO.md).

## Mantenimiento

Las dependencias las mantiene al día Dependabot, que configuré yo en [`.github/dependabot.yml`](.github/dependabot.yml). Cada PR que abre me lo asigna a mí con la etiqueta `mantenimiento-automatico`, solo entra si pasan las pruebas y los cambios de versión mayor los reviso a mano.

## Licencia

<img src="docs/wolf.webp" width="28" height="28" alt="" align="absmiddle"> [MIT](LICENSE) · Juan Berrio
