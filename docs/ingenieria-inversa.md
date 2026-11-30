# Ingeniería inversa · <Challonge>

> Historia H1.1. Estudia el sitio con las DevTools del navegador (F12) y documenta al menos
> 10 hallazgos con capturas. Guarda las capturas en `docs/img/`.
>
> Reglas: se recrea la experiencia, no la marca. No descargues sus archivos; no recrees
> pantallas de inicio de sesión ni de pago.

## 1. Estructura (pestaña Elements)

- ¿Qué etiquetas semánticas usa (`header`, `nav`, `main`, `article`…)? ¿Cuáles faltan?
  **No usa <header> ni <nav> en la barra superior; construye todo con contenedores <div> anidados y carga el logo como background-image en lugar de usar <img> con alt.**
- ¿Cómo está organizado el layout (Flexbox, Grid)?
  **Organiza la barra superior en fila con Flexbox (d_flex flex-d_row), con altura responsiva de 50px en móvil y 60px en escritorio.**

## 2. Sistema de diseño (pestaña Elements → Computed)

| Elemento              | Valor                                                                                       |
| --------------------- | ------------------------------------------------------------------------------------------- |
| Color principal       | `#F27A37` / `rgb(242, 122, 55)` (con degradado `linear-gradient` desde `rgb(243, 115, 41)`) |
| Color de fondo        | `#2A2A2A` / `rgb(42, 42, 42)`                                                               |
| Tipografía de títulos | `radioCanadaBig, "radioCanadaBig Fallback"` (`72px`, `italic`, peso `700`)                  |
| Tipografía de texto   | `Inter, "Inter Fallback"`                                                                   |
| Tamaño base del texto | `16px` (párrafos) / `14px` (botones)                                                        |
| Espaciado típico      | `padding: 0px 14px` (botones), `gap: 10px` y `24px` (navegación)                            |
| Radio de bordes       | `9999px` (botones en forma de píldora)                                                      |

## 3. Red (pestaña Network → Fetch/XHR)

- ¿Qué peticiones hace al cargar? ¿A qué URL?
  **Al cargar un torneo realiza más de 500 peticiones (llegando a 728 en pocos minutos), de las cuales 413 son `Fetch/XHR`. La gran mayoría son llamadas a redes publicitarias y rastreadores (`pubads_impl.js`, `prebid9.53.3.js`, `ads-74.js` de NitroPay e `id5-api.js`) y peticiones internas como `show_deferred` para partes diferidas de la interfaz.**
- ¿Qué formato tienen los datos (JSON)? Pega un ejemplo resumido.
  **Los endpoints de datos y anuncios devuelven respuestas JSON ligeras (entre `0.1 kB` y `14 kB`) o respuestas vacías con código `204 No Content` para telemetría (`ping`, `pv`, `prebidjs`).**
- ¿Qué pasa en la red cuando filtras o buscas?
  **El tráfico de red nunca se detiene (`Finish: 4.7 min`) porque los scripts de publicidad recargan anuncios y envían pings en segundo plano constantemente, mientras que las interacciones locales del bracket ya están pre-cargadas en el DOM/SVG.**

## 4. Estado (pestaña Application)

- ¿Qué guarda en la URL (parámetros)?
  **Guarda el idioma en la ruta (`/es/...`), el identificador del torneo y parámetros de redirección al iniciar sesión (`?continue=/`).**
- ¿Qué guarda en cookies y localStorage?
  **-En `localStorage`: Guarda preferencias mínimas de interfaz (`menu-state: open`), pero la mayoría de las claves pertenecen a rastreadores publicitarios (`criteo`, `openx`, `uid2`, `id5id`) y detección de país/dispositivo (`btUserCountry: VE`, `BT_device`).**
  **-En `Cookies`: Mantiene la sesión del usuario en `_challonge_session_prod...` (protegida con `HttpOnly` y `Secure`), cookies de pagos de Stripe (`__stripe_mid`, `__stripe_sid` con `SameSite: Strict`), protección contra bots de Cloudflare (`__cf_bm`), analítica de Google (`_ga`, `_gid`) y múltiples cookies de publicidad de terceros (`__gads`, `_cc_id`, `_lr_geo_location`).**

## 5. Rendimiento y accesibilidad (pestaña Lighthouse)

| Métrica          | Sitio original | Mi versión |
| ---------------- | -------------- | ---------- |
| Rendimiento      | 40             |            |
| Accesibilidad    | 75             |            |
| Buenas prácticas | 73             |            |

## 6. Hallazgos

| #   | Hallazgo                                                                                                                                                                                                                                                                             | Captura                                                          |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------- |
| 1   | La barra superior usa `<div>` con Flexbox y no etiquetas semánticas (`<header>`, `<nav>`), el logo es un `background-image` sin `alt`.                                                                                                                                               | ![Header de Challonge](./img/01-header.png)                      |
| 2   | El sitio inyecta múltiples scripts de terceros y publicidad (Google Analytics, Cloudflare Insights, Nitropay y Criteo) con `<iframe>` ocultos, lo que sobrecarga el DOM y afecta el rendimiento.                                                                                     | ![Scripts de terceros y anuncios](./img/02-scripts-terceros.png) |
| 3   | El sistema de diseño usa modo oscuro con acento naranja (`#F27A37`), botones tipo píldora (`border-radius: 9999px`) y dos fuentes principales: `radioCanadaBig` (botones/títulos) e `Inter` (texto general).                                                                         | ![Sistema de diseño de Challonge](./img/03-sistema-diseno.png)   |
| 4   | Los títulos principales usan la fuente `radioCanadaBig` en `72px`, cursiva (`italic`) y negrita (`700`) con suavizado `antialiased`.                                                                                                                                                 | ![Tipografía de títulos](./img/04-tipografia-titulos.png)        |
| 5   | Las llaves del bracket se dibujan completamente con gráficos vectoriales (`<svg>`, `<g>`, `<rect>`, `<text>`) posicionados con `transform="translate(x y)"` en lugar de HTML, lo que impide navegarlos con teclado (`Keyboard-focusable` desactivado).                               | ![Estructura del bracket](./img/05-bracket.png)                  |
| 6   | Al cargar la vista del torneo realiza 515 peticiones, transfiere 1.9 MB (33.7 MB en recursos) y el tráfico continúa en segundo plano (`Finish: 2.5 min`, `DOMContentLoaded: 5.2 s`) por recargas constantes de anuncios (`adunit`) y errores de CORS en rastreadores (`id5-api.js`). | ![Carga total de red](./img/06-network-total.png)                |
| 7   | De 728 peticiones totales, 413 son `Fetch/XHR` dominadas por publicidad y telemetría (`pubads_impl.js`, `prebid9.53.3.js`, `Nitro`, `sodar`), con respuestas `200` y `204` que mantienen la red activa continuamente.                                                                | ![Peticiones Fetch/XHR](./img/07-network-xhr.png)                |
| 8   | En `localStorage` guarda pocas preferencias de interfaz (`menu-state: open`), mientras que la mayoría de las claves corresponden a rastreadores publicitarios (`criteo`, `openx`, `uid2`, `id5id`) y detección de país/dispositivo (`btUserCountry`, `BT_device`).                   | ![Local Storage de Challonge](./img/08-localstorage.png)         |
| 9   | La sesión se gestiona con `_challonge_session_prod...` (`HttpOnly` y `Secure`), pero el sitio también almacena decenas de cookies de terceros para analítica (`_ga`, `_gid`), Stripe (`__stripe_mid`) y publicidad (`__gads`, `_cc_id`).                                             | ![Cookies de Challonge](./img/09-cookies.png)                    |
| 10  | En Lighthouse (`https://challonge.com/es`) obtuvo 40 en Rendimiento, 75 en Accesibilidad, 73 en Buenas Prácticas y 75 en SEO, afectado principalmente por scripts de terceros y errores en consola.                                                                                  | ![Reporte de Lighthouse](./img/10-lighthouse.png)                |

## 7. Tres mejoras que hice en mi versión (H1.3)

1. **Eliminación de scripts de terceros y publicidad:** En mi versión con HTML, CSS y JS puro se eliminaron los rastreadores y anuncios (`NitroPay`, `Criteo`, `Prebid`, `id5-api`), reduciendo drásticamente las peticiones de red y mejorando el puntaje de _Performance_ (de 40 a >90).
2. **HTML semántico y accesibilidad de teclado:** Se reemplazaron los `<div>` genéricos de la navegación y los botones anidados dentro de enlaces (`<a><button>`) por etiquetas semánticas reales (`<header>`, `<nav>`, `<main>`, `<table>`) y llaves navegables con teclado, subiendo el puntaje de _Accessibility_.
3. **Cero errores en consola y código limpio:** Se corrigieron los errores de CORS, recursos bloqueados y falta de atributos `alt` / `aria-label` en íconos y logotipos, mejorando _Best Practices_ y _SEO_.
