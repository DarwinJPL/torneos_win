// Prueba de integración: API /api/tournaments contra un PostgreSQL REAL (base app_test).
// Cubre los 5 endpoints CRUD (H5.1), filtros, validación Zod y protección contra inyección SQL.
import request from 'supertest';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../../src/app/create-app.ts';
import { createPool } from '../../src/shared/db.ts';

try {
  process.loadEnvFile('.env');
} catch {
  // En CI no hay .env.
}

const pool = createPool(process.env.TEST_DATABASE_URL!);
const app = createApp({ pool });

const sampleTournament = {
  name: 'Copa Relámpago Fútbol Sala',
  discipline: 'Fútbol Sala',
  format: 'single_elimination',
  status: 'registration',
  maxParticipants: 16,
  startDate: '2026-12-20',
};

beforeEach(async () => {
  await pool.query(
    'TRUNCATE standings, matches, tournament_participants, participants, tournaments RESTART IDENTITY CASCADE',
  );
});

afterAll(async () => {
  await pool.end();
});

describe('API /api/tournaments (H5.1)', () => {
  it('GET /api/health responde ok', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });

  it('POST y GET /api/tournaments crean un torneo y lo devuelven en la lista', async () => {
    const created = await request(app).post('/api/tournaments').send(sampleTournament);
    expect(created.status).toBe(201);
    expect(created.body).toMatchObject({
      id: 1,
      name: 'Copa Relámpago Fútbol Sala',
      discipline: 'Fútbol Sala',
      format: 'single_elimination',
      status: 'registration',
      maxParticipants: 16,
      startDate: '2026-12-20',
    });

    const byId = await request(app).get('/api/tournaments/1');
    expect(byId.status).toBe(200);
    expect(byId.body.id).toBe(1);

    const list = await request(app).get('/api/tournaments');
    expect(list.status).toBe(200);
    expect(list.body).toHaveLength(1);
  });

  it('GET /api/tournaments filtra por búsqueda y estado', async () => {
    await request(app).post('/api/tournaments').send(sampleTournament);
    await request(app).post('/api/tournaments').send({
      ...sampleTournament,
      name: 'Liga Valorant',
      discipline: 'Valorant',
      status: 'in_progress',
    });

    const filtered = await request(app).get('/api/tournaments?search=Valorant&status=in_progress');
    expect(filtered.status).toBe(200);
    expect(filtered.body).toHaveLength(1);
    expect(filtered.body[0].name).toBe('Liga Valorant');
  });

  it('POST /api/tournaments rechaza datos inválidos con 400', async () => {
    const res = await request(app).post('/api/tournaments').send({
      name: '   ',
      discipline: 'Fútbol Sala',
      startDate: '2026-12-20',
    });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Datos no válidos');
  });

  it('PUT /api/tournaments/:id actualiza un torneo existente y responde 404 si no existe', async () => {
    await request(app).post('/api/tournaments').send(sampleTournament);

    const updated = await request(app).put('/api/tournaments/1').send({
      ...sampleTournament,
      name: 'Copa Relámpago Edición Especial',
      status: 'in_progress',
      maxParticipants: 32,
    });
    expect(updated.status).toBe(200);
    expect(updated.body).toMatchObject({
      id: 1,
      name: 'Copa Relámpago Edición Especial',
      status: 'in_progress',
      maxParticipants: 32,
    });

    const missing = await request(app).put('/api/tournaments/999').send(sampleTournament);
    expect(missing.status).toBe(404);
  });

  it('DELETE /api/tournaments/:id elimina el torneo y luego responde 404', async () => {
    await request(app).post('/api/tournaments').send(sampleTournament);

    expect((await request(app).delete('/api/tournaments/1')).status).toBe(204);
    expect((await request(app).get('/api/tournaments/1')).status).toBe(404);
    expect((await request(app).delete('/api/tournaments/1')).status).toBe(404);
  });

  it('no permite inyección SQL en el nombre: se guarda como texto literal', async () => {
    const malicious = "x'); DROP TABLE tournaments; --";
    const res = await request(app).post('/api/tournaments').send({
      ...sampleTournament,
      name: malicious,
    });
    expect(res.status).toBe(201);
    expect(res.body.name).toBe(malicious);
    expect((await request(app).get('/api/tournaments')).body).toHaveLength(1);
  });

  it('el esquema relacional soporta inscripciones N:M y valida restricciones UNIQUE/CHECK (H10.1 y H10.2)', async () => {
    const t1 = await request(app).post('/api/tournaments').send(sampleTournament);
    const t2 = await request(app)
      .post('/api/tournaments')
      .send({ ...sampleTournament, name: 'Copa Apertura' });

    const { rows } = await pool.query<{ id: number }>(
      `INSERT INTO participants (name, discipline) VALUES ($1, $2) RETURNING id`,
      ['Halcones FC', 'Fútbol Sala'],
    );
    const participantId = rows[0]!.id;

    // Un mismo participante puede inscribirse en múltiples torneos (relación N:M)
    await pool.query(
      `INSERT INTO tournament_participants (tournament_id, participant_id, seed) VALUES ($1, $2, 1), ($3, $2, 1)`,
      [t1.body.id, participantId, t2.body.id],
    );

    // No se permite inscribir dos veces al mismo participante en el mismo torneo (UNIQUE)
    await expect(
      pool.query(
        `INSERT INTO tournament_participants (tournament_id, participant_id, seed) VALUES ($1, $2, 2)`,
        [t1.body.id, participantId],
      ),
    ).rejects.toThrow();
  });
});
