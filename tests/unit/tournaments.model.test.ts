// Pruebas unitarias del modelo Zod compartido de torneos (H2.4).
import { describe, expect, it } from 'vitest';
import { TournamentFilter, TournamentInput } from '../../src/tournaments/tournament.model.ts';

describe('Modelo TournamentInput (Zod)', () => {
  it('valida y aplica valores por defecto a un torneo válido', () => {
    const parsed = TournamentInput.parse({
      name: '  Copa Relámpago  ',
      discipline: '  Fútbol Sala ',
      startDate: '2026-12-15',
    });

    expect(parsed).toEqual({
      name: 'Copa Relámpago',
      discipline: 'Fútbol Sala',
      format: 'single_elimination',
      status: 'draft',
      maxParticipants: 16,
      startDate: '2026-12-15',
    });
  });

  it('rechaza nombres vacíos, fechas inválidas y cupos fuera de rango', () => {
    expect(() =>
      TournamentInput.parse({
        name: '   ',
        discipline: 'Fútbol',
        startDate: '2026-12-15',
      }),
    ).toThrow();

    expect(() =>
      TournamentInput.parse({
        name: 'Copa Win',
        discipline: 'Fútbol',
        startDate: '15/12/2026',
      }),
    ).toThrow();

    expect(() =>
      TournamentInput.parse({
        name: 'Copa Win',
        discipline: 'Fútbol',
        maxParticipants: 1,
        startDate: '2026-12-15',
      }),
    ).toThrow();
  });

  it('valida filtros opcionales de búsqueda y estado', () => {
    const parsed = TournamentFilter.parse({ search: 'Copa', status: 'in_progress' });
    expect(parsed).toEqual({ search: 'Copa', status: 'in_progress' });
  });
});
