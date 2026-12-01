# Sprint 1 · Ingeniería inversa

Aquí va tu recreación de 3 pantallas del sitio de referencia (historia H1.2), en
**HTML, CSS y JavaScript puro**, sin TypeScript ni frameworks.

1. Estudia el sitio con DevTools y documenta lo que encuentres en `docs/ingenieria-inversa.md`.
2. Crea una página por pantalla: `index.html`, `listado.html`, `detalle.html`.
3. Usa tu propia marca: nombre, logo, colores e imágenes tuyos.
4. Verifica que se vea bien a 375 px (teléfono) y a 1280 px (computador).
5. Para verla en vivo, abre esta carpeta con la extensión Live Server de VS Code.

## Pantallas implementadas

- `index.html`: portada con propuesta de valor y navegación responsiva.
- `listado.html`: listado de torneos con búsqueda en tiempo real (`main.js`).
- `detalle.html`: llave de eliminación directa navegable por teclado + tabla de posiciones con filtro por equipo.

## Lighthouse (antes vs. después)

- **Challonge (original):** Rendimiento `40` · Accesibilidad `75` · Buenas prácticas `73` · SEO `75`
- **Torneos Win (`clon/`):** Rendimiento **`100`** · Accesibilidad **`100`** · Buenas prácticas **`100`** · SEO **`100`**

Desde el Sprint 2 el producto se construye en `src/` con TypeScript.
