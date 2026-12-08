# PRD · Torneos Win

> Documento de requisitos del producto (Product Requirements Document).
> Complétalo en el Sprint 0 (historia H0.3) y pide la aprobación del profesor en un Issue.
> Cada requisito funcional (RF) se convierte en un Issue con la plantilla "Historia de usuario".

| Campo               | Valor                        |
| ------------------- | ---------------------------- |
| Alumno              | Darwin Pico                  |
| Proyecto n.º        | 45                           |
| Sitio de referencia | https://challonge.com/       |
| Compañero revisor   | Alvin Olaizola               |
| URL desplegada      | (se completa en el Sprint 5) |

## 1. Problema

Los organizadores de torneos deportivos amateur y universitarios suelen gestionar inscripciones, llaves de eliminación y tablas de posiciones en hojas de cálculo manuales o chats dispersos, lo que provoca errores al calcular desempates y confusión en los cruces. Las plataformas existentes están saturadas de anuncios, rastreadores y menús complejos que dificultan su uso rápido desde el teléfono en pleno evento. **Torneos Win** centraliza la creación de torneos, el avance automático de llaves y las posiciones en una interfaz limpia, rápida y accesible.

## 2. Usuarios

- **Usuario principal:** Organizador de torneos (coordinador deportivo o estudiante) que necesita crear campeonatos, registrar equipos, cargar marcadores en tiempo real y publicar llaves sin errores desde su teléfono (en cancha) o computador.
- **Usuario secundario:** Participante o espectador que entra principalmente desde el móvil para consultar horarios, cruces de la llave de eliminación directa y su posición actualizada en la tabla.

## 3. Objetivo y métrica de éxito

«Un organizador crea un torneo de 8 o 16 equipos, genera su llave de eliminación directa y registra el resultado de un partido con actualización automática de la siguiente ronda en menos de 15 segundos».

## 4. Alcance del MVP

Entre 5 y 8 funcionalidades que SÍ entran este semestre.

1. Gestión de torneos (crear, editar, listar, filtrar por disciplina/estado y eliminar).
2. Registro y siembra (_seeding_) de participantes o equipos por torneo.
3. Generación automática de llaves de eliminación directa (con manejo de pases libres/_byes_ cuando el número de equipos no es potencia de 2).
4. Registro y edición de marcadores por partido con avance automático del ganador a la siguiente ronda.
5. Cálculo automático de tabla de posiciones con criterios de desempate transparentes (puntos, diferencia de goles, partidos ganados, goles a favor).
6. Búsqueda, filtrado y paginación eficiente de torneos y partidos (preparado para grandes volúmenes de registros).

### Funcionalidades → carpetas de `src/` (screaming architecture)

Cada funcionalidad del alcance será una carpeta en `src/`. Nómbralas en inglés y en plural.

| Funcionalidad                       | Carpeta            |
| ----------------------------------- | ------------------ |
| Gestión de torneos                  | `src/tournaments`  |
| Registro y siembra de participantes | `src/participants` |
| Llaves de eliminación directa       | `src/brackets`     |
| Partidos y carga de resultados      | `src/matches`      |
| Tabla de posiciones y desempates    | `src/standings`    |

## 5. Fuera de alcance

Lo que NO vas a construir.

- Pasarelas de pago o cobro de inscripciones en línea.
- Transmisión de video en vivo (_streaming_) o chat en tiempo real entre jugadores.
- Aplicaciones móviles nativas (iOS/Android); el producto será web responsive.
- Formatos avanzados como eliminación doble compleja o sistema suizo en esta primera versión.
- Notificaciones por SMS o WhatsApp.

## 6. Requisitos funcionales

| ID    | Requisito                                                                                                                                       | Prioridad (alta, media, baja) |
| ----- | ----------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------- |
| RF-01 | Crear, listar, editar y eliminar torneos con nombre, disciplina, formato, cupo máximo, fecha de inicio y estado.                                | alta                          |
| RF-02 | Buscar y filtrar torneos por nombre, disciplina o estado desde la vista de listado.                                                             | alta                          |
| RF-03 | Inscribir, editar y eliminar participantes dentro de un torneo respetando el cupo máximo y asignando su posición de siembra (`seed`).           | alta                          |
| RF-04 | Generar automáticamente la llave de eliminación directa a partir de los participantes inscritos, enlazando cada partido con el siguiente cruce. | alta                          |
| RF-05 | Registrar y actualizar el marcador de un partido finalizado, determinando al ganador y avanzándolo automáticamente a la siguiente ronda.        | alta                          |
| RF-06 | Mostrar la tabla de posiciones calculada dinámicamente y ordenada según las reglas oficiales de desempate.                                      | alta                          |
| RF-07 | Validar la consistencia de resultados (impedir empates en eliminación directa o modificar rondas bloqueadas sin recalcular).                    | media                         |
| RF-08 | Paginar listados de torneos y partidos para mantener fluidez con más de 10.000 registros.                                                       | media                         |

## 7. Requisitos no funcionales

- Responsive, móvil primero (375 px y 1280 px).
- Lighthouse ≥ 90 en Accesibilidad y Buenas prácticas.
- 0 errores en la consola del navegador.
- Funciona con 10.000 registros sin congelarse.

## 8. Modelo de datos

Diagrama entidad-relación (5 tablas con relación muchos a muchos `TORNEO ↔ PARTICIPANTE` mediante `INSCRIPCION`) y tablas PostgreSQL con tipos, claves primarias/foráneas y restricciones (`NOT NULL`, `UNIQUE`, `CHECK`).

```mermaid
erDiagram
  TORNEO ||--o{ INSCRIPCION : registra
  PARTICIPANTE ||--o{ INSCRIPCION : participa_en
  TORNEO ||--o{ PARTIDO : contiene
  TORNEO ||--o{ POSICION : clasifica
  PARTICIPANTE ||--o{ PARTIDO : juega_local
  PARTICIPANTE ||--o{ PARTIDO : juega_visitante
  PARTICIPANTE ||--o{ PARTIDO : gana
  PARTICIPANTE ||--o{ POSICION : acumula
  PARTIDO }o--o| PARTIDO : avanza_a

  TORNEO {
    int id PK
    text name
    text discipline
    text format
    text status
    int max_participants
    date start_date
    timestamptz created_at
  }

  PARTICIPANTE {
    int id PK
    text name
    text discipline
    timestamptz created_at
  }

  INSCRIPCION {
    int id PK
    int tournament_id FK
    int participant_id FK
    int seed
    text status
    timestamptz registered_at
  }

  PARTIDO {
    int id PK
    int tournament_id FK
    int round
    int bracket_order
    int home_participant_id FK
    int away_participant_id FK
    int home_score
    int away_score
    int winner_id FK
    int next_match_id FK
    text status
    timestamptz updated_at
  }

  POSICION {
    int id PK
    int tournament_id FK
    int participant_id FK
    int played
    int won
    int drawn
    int lost
    int goals_for
    int goals_against
    int goal_diff
    int points
  }
```

## 9. Reto técnico distintivo

Generación determinista de llaves de eliminación directa con avance automático y cálculo consistente de desempates.

Para resolverlo:

Árbol de cruces enlazado: Cada partido guarda una referencia recursiva (siguiente_partido_id) y su orden_llave, lo que permite construir y renderizar llaves de cualquier potencia de 2 (4, 8, 16, 32) y asignar byes automáticos si faltan equipos.

Actualización transaccional: Al guardar el marcador de un partido en PostgreSQL, una transacción atómica valida que no haya empate en eliminación directa, actualiza el ganador_id, lo coloca en local_id o visitante_id del siguiente_partido_id y recalcula la fila correspondiente en posiciones.

Desempates ordenados en SQL: Las consultas de tabla ordenan estrictamente por puntos DESC, dg DESC, pg DESC, gf DESC con índices compuestos sobre (torneo_id, puntos, dg) para responder rápido incluso con 10.000 registros.

## 10. Riesgos y preguntas abiertas

Edición retroactiva de resultados: ¿Qué ocurre si un organizador corrige el marcador de una ronda anterior cuando la siguiente ronda ya tiene resultados cargados? Se plantea bloquear la edición o reiniciar automáticamente los cruces descendientes previa confirmación.

Número impar de participantes: Confirmar si los pases libres (byes) se asignan siempre a los mejores sembrados (seed 1, 2, ...) o de forma aleatoria.

Criterios de desempate adicionales: Evaluar si en el futuro se requerirá incluir el enfrentamiento directo (head-to-head) antes de la diferencia de goles.
