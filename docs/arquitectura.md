# Arquitectura · Screaming architecture (Torneos Win)

Este proyecto usa **screaming architecture** (arquitectura que grita): al abrir `src/` se entiende
de inmediato que el producto es **Torneos Win** (gestión de torneos, participantes, llaves,
partidos y tabla de posiciones), no con qué tecnología está hecho. Cada carpeta de primer nivel es
una **funcionalidad del negocio**, y cada funcionalidad agrupa su modelo, repositorio SQL, rutas
HTTP, cliente API y pantalla DOM.

## Funcionalidades de Torneos Win (`src/`)

```
src/
├── tournaments/                ← Gestión de torneos (entidad principal, CRUD completo)
│   ├── tournament.model.ts       tipos TypeScript + validación Zod compartidos (API y web)
│   ├── tournament.repository.ts  SQL escrito a mano y parametrizado ($1, $2…)
│   ├── tournament.routes.ts      endpoints REST (/api/tournaments)
│   ├── tournament.api.ts         cliente HTTP del frontend
│   └── tournament.view.ts        pantalla responsiva (DOM sin framework, sin innerHTML)
├── participants/               ← Participantes e inscripciones N:M en torneos
│   └── participant.model.ts
├── brackets/                   ← Generación y navegación de llaves de eliminación directa
│   └── bracket.model.ts
├── matches/                    ← Partidos y registro de marcadores con avance automático
│   └── match.model.ts
├── standings/                  ← Tabla de posiciones y criterios de desempate
│   └── standing.model.ts
├── shared/                     ← Lo técnico y reutilizable, sin reglas de negocio
│   ├── config.ts                 configuración por entorno (.env) y modo DEBUG (H2.2)
│   ├── db.ts                     pool de conexiones PostgreSQL
│   ├── logger.ts                 logs con supresión automática de debug en producción
│   ├── http-client.ts            wrapper genérico de fetch
│   ├── operation-log.ts          log de operaciones con descriptores (Sprint 3)
│   ├── structures/               estructuras de datos propias (E3 · Sprint 3)
│   └── algorithms/               algoritmos propios de ordenamiento/búsqueda (E4 · Sprint 4)
└── app/                        ← Arranque: conecta las funcionalidades
    ├── server.ts                 arranca la API y maneja SIGINT / SIGTERM
    ├── create-app.ts             monta /api/health, /api/tournaments y dist/web en producción
    └── web/                      index.html, main.ts, styles.css (empaquetados por Vite)
```

## Reglas comprobadas automáticamente

| Regla | Por qué |
| --- | --- |
| Una carpeta por funcionalidad, en inglés y plural (`tournaments`, `participants`…) | La estructura comunica el dominio sin leer código |
| Cada funcionalidad define su `*.model.ts` con Zod + tipos estrictos (sin `any`) | Una sola fuente de verdad entre API, BD y frontend |
| Prohibidas las carpetas por capa técnica (`controllers`, `models`, `services`, `views`…) | Evita dispersar una misma funcionalidad en cinco sitios |
| `shared/` no importa ninguna funcionalidad | Lo técnico no depende de reglas de negocio |
| Las funcionalidades no importan `app/` | `app/` ensambla las funcionalidades, no al revés |
| Cambios a PostgreSQL en `db/migrations/NNN_*.sql` | Orden único, transaccional y reproducible (`npm run db:reset`) |

`tests/unit/architecture.test.ts` verifica estas reglas en cada `npm test` y en la CI.

## Configuración por entorno y modo `DEBUG` (H2.2 · analogía con `#ifdef`)

En C, la compilación condicional (`#ifdef DEBUG ... #endif`) permite incluir trazas de depuración
solo en compilaciones de desarrollo y eliminarlas en producción. En Node.js / TypeScript moderno el
equivalente es la **configuración por variables de entorno** (`src/shared/config.ts` y
`src/shared/logger.ts`):

- `isDebugEnabled()` solo devuelve `true` cuando `DEBUG=true` **y** `NODE_ENV !== 'production'`.
- En producción (`NODE_ENV=production`), `logger.debug()` no imprime ningún mensaje aunque `DEBUG`
  esté definido, evitando fugas de información interna y ruido en logs sin cambiar una sola línea de
  código fuente.

## Build de producción con Vite (H2.3)

`npm run build` ejecuta Vite sobre `src/app/web` y genera `dist/web/`:

1. **Transpila** TypeScript a JavaScript estándar para navegadores.
2. **Empaqueta y hace tree-shaking** (elimina código no usado y une módulos).
3. **Minifica** JS y CSS y agrega **hashes de contenido** en los nombres de archivo para caché
   seguro en el navegador.
4. En producción (`npm start`), Express sirve `dist/web/` desde el mismo puerto junto con `/api/*`.

## Diagrama de flujo

```mermaid
flowchart LR
  U[Navegador] -->|HTTP| W[app/web<br/>main.ts · Vite]
  W --> V[tournaments/*.view.ts<br/>tournaments/*.api.ts]
  V -->|fetch /api/tournaments| R[tournaments/*.routes.ts<br/>Validación Zod]
  R --> P[tournaments/*.repository.ts<br/>SQL parametrizado]
  P -->|pg Pool| D[(PostgreSQL<br/>5 tablas · N:M)]
  R -. usa .-> S[shared/<br/>config · logger · structures · algorithms]
```
