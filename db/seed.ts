// Datos de prueba reproducibles (historia H10.3).  Ejecuta:  npm run seed
//
// Genera 10.000 torneos deterministas con generate_series de PostgreSQL, más
// participantes, inscripciones (N:M), una llave de 8 equipos y tabla de posiciones
// para el primer torneo. No usa random(), así siempre produce exactamente los mismos datos.
import pg from 'pg';

const url = process.env.DATABASE_URL;
if (!url) {
  console.error('Falta DATABASE_URL. Copia .env.example a .env.');
  process.exit(1);
}

const TOTAL_TOURNAMENTS = 10_000;
const client = new pg.Client({ connectionString: url });
await client.connect();

try {
  await client.query('BEGIN');
  await client.query(
    'TRUNCATE standings, matches, tournament_participants, participants, tournaments RESTART IDENTITY CASCADE',
  );

  // 1. 10.000 torneos deterministas (sin funciones aleatorias)
  await client.query(
    `INSERT INTO tournaments (name, discipline, format, status, max_participants, start_date, created_at)
     SELECT
       CASE n
         WHEN 1 THEN 'Copa Relámpago Fútbol Sala'
         WHEN 2 THEN 'Torneo Universitario Baloncesto 3x3'
         WHEN 3 THEN 'Abierto de Voleibol Mixto'
         WHEN 4 THEN 'Liga Tenis de Mesa Individual'
         ELSE 'Torneo Win #' || n
       END,
       (ARRAY['Fútbol Sala', 'Baloncesto 3x3', 'Voleibol', 'Tenis de Mesa', 'Valorant', 'FIFA'])[1 + ((n - 1) % 6)],
       (ARRAY['single_elimination', 'league', 'groups_and_knockout'])[1 + ((n - 1) % 3)],
       (ARRAY['in_progress', 'registration', 'finished', 'draft'])[1 + ((n - 1) % 4)],
       (ARRAY[8, 16, 32, 64])[1 + ((n - 1) % 4)],
       DATE '2026-11-01' + ((n - 1) % 365),
       TIMESTAMPTZ '2026-12-01 12:00:00+00' - (n || ' minutes')::interval
     FROM generate_series(1, $1::int) AS n`,
    [TOTAL_TOURNAMENTS],
  );

  // 2. 8 participantes de muestra
  await client.query(
    `INSERT INTO participants (name, discipline)
     VALUES
       ('Halcones FC', 'Fútbol Sala'),
       ('Águilas Doradas', 'Fútbol Sala'),
       ('Deportivo Chuao', 'Fútbol Sala'),
       ('Atlético Norte', 'Fútbol Sala'),
       ('Guerreros FC', 'Fútbol Sala'),
       ('Rayos FC', 'Fútbol Sala'),
       ('Leones del Sur', 'Fútbol Sala'),
       ('Titanes SC', 'Fútbol Sala')`,
  );

  // 3. Inscripciones N:M (los 8 equipos inscritos en el torneo 1 y algunos también en el torneo 2)
  await client.query(
    `INSERT INTO tournament_participants (tournament_id, participant_id, seed, status)
     SELECT 1, id, id, CASE WHEN id IN (1, 3) THEN 'active' ELSE 'eliminated' END
     FROM participants
     ORDER BY id`,
  );
  await client.query(
    `INSERT INTO tournament_participants (tournament_id, participant_id, seed, status)
     VALUES (2, 1, 1, 'active'), (2, 2, 2, 'active'), (2, 3, 3, 'active'), (2, 4, 4, 'active')`,
  );

  // 4. Llave de eliminación directa para el torneo 1 (final -> semis -> cuartos)
  const finalResult = await client.query<{ id: number }>(
    `INSERT INTO matches (tournament_id, round, bracket_order, home_participant_id, away_participant_id, home_score, away_score, winner_id, next_match_id, status)
     VALUES (1, 3, 1, 1, 3, 0, 0, NULL, NULL, 'pending')
     RETURNING id`,
  );
  const finalId = finalResult.rows[0]!.id;

  const semi1Result = await client.query<{ id: number }>(
    `INSERT INTO matches (tournament_id, round, bracket_order, home_participant_id, away_participant_id, home_score, away_score, winner_id, next_match_id, status)
     VALUES (1, 2, 1, 1, 5, 3, 2, 1, $1, 'finished')
     RETURNING id`,
    [finalId],
  );
  const semi2Result = await client.query<{ id: number }>(
    `INSERT INTO matches (tournament_id, round, bracket_order, home_participant_id, away_participant_id, home_score, away_score, winner_id, next_match_id, status)
     VALUES (1, 2, 2, 2, 3, 1, 2, 3, $1, 'finished')
     RETURNING id`,
    [finalId],
  );

  await client.query(
    `INSERT INTO matches (tournament_id, round, bracket_order, home_participant_id, away_participant_id, home_score, away_score, winner_id, next_match_id, status)
     VALUES
       (1, 1, 1, 1, 8, 3, 1, 1, $1, 'finished'),
       (1, 1, 2, 4, 5, 2, 4, 5, $1, 'finished'),
       (1, 1, 3, 2, 7, 2, 0, 2, $2, 'finished'),
       (1, 1, 4, 3, 6, 5, 3, 3, $2, 'finished')`,
    [semi1Result.rows[0]!.id, semi2Result.rows[0]!.id],
  );

  // 5. Tabla de posiciones consistente con los resultados del torneo 1
  await client.query(
    `INSERT INTO standings (tournament_id, participant_id, played, won, drawn, lost, goals_for, goals_against, goal_diff, points)
     VALUES
       (1, 1, 2, 2, 0, 0, 6, 3,  3, 6),
       (1, 3, 2, 2, 0, 0, 7, 4,  3, 6),
       (1, 5, 2, 1, 0, 1, 6, 5,  1, 3),
       (1, 2, 2, 1, 0, 1, 3, 2,  1, 3),
       (1, 4, 1, 0, 0, 1, 2, 4, -2, 0),
       (1, 6, 1, 0, 0, 1, 3, 5, -2, 0),
       (1, 8, 1, 0, 0, 1, 1, 3, -2, 0),
       (1, 7, 1, 0, 0, 1, 0, 2, -2, 0)`,
  );

  await client.query('COMMIT');
  console.log(`Listo: ${TOTAL_TOURNAMENTS.toLocaleString('es-VE')} torneos, 8 participantes, inscripciones N:M, llave y posiciones insertados.`);
} catch (error) {
  await client.query('ROLLBACK');
  console.error('No se pudieron cargar los datos:', (error as Error).message);
  process.exitCode = 1;
} finally {
  await client.end();
}
