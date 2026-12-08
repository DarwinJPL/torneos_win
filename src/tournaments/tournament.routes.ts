// Rutas HTTP de la entidad principal "tournaments" (historia H5.1).
//
//   GET    /api/tournaments       200 lista (soporta ?search=&discipline=&status=)
//   GET    /api/tournaments/:id   200 un torneo · 404 si no existe · 400 id inválido
//   POST   /api/tournaments       201 creado    · 400 datos inválidos
//   PUT    /api/tournaments/:id   200 editado   · 400 · 404
//   DELETE /api/tournaments/:id   204 borrado   · 400 · 404
import { Router } from 'express';
import { z } from 'zod';
import { TournamentFilter, TournamentInput } from './tournament.model.ts';
import type { TournamentRepository } from './tournament.repository.ts';

const IdParam = z.coerce.number().int().positive('El ID debe ser un entero positivo');

function firstQueryString(value: unknown): string | undefined {
  if (typeof value === 'string' && value.trim().length > 0) {
    return value.trim();
  }
  return undefined;
}

export function createTournamentRouter(tournaments: TournamentRepository): Router {
  const router = Router();

  router.get('/', async (req, res) => {
    const filters = TournamentFilter.parse({
      search: firstQueryString(req.query.search),
      discipline: firstQueryString(req.query.discipline),
      status: firstQueryString(req.query.status),
    });
    res.json(await tournaments.list(filters));
  });

  router.get('/:id', async (req, res) => {
    const tournament = await tournaments.findById(IdParam.parse(req.params.id));
    if (!tournament) {
      res.status(404).json({ error: 'Torneo no encontrado' });
      return;
    }
    res.json(tournament);
  });

  router.post('/', async (req, res) => {
    const input = TournamentInput.parse(req.body);
    res.status(201).json(await tournaments.create(input));
  });

  router.put('/:id', async (req, res) => {
    const id = IdParam.parse(req.params.id);
    const input = TournamentInput.parse(req.body);
    const updated = await tournaments.update(id, input);
    if (!updated) {
      res.status(404).json({ error: 'Torneo no encontrado' });
      return;
    }
    res.json(updated);
  });

  router.delete('/:id', async (req, res) => {
    const removed = await tournaments.remove(IdParam.parse(req.params.id));
    if (!removed) {
      res.status(404).json({ error: 'Torneo no encontrado' });
      return;
    }
    res.status(204).end();
  });

  return router;
}
