// Pruebas unitarias de TournamentHistory (H3.2: dos pilas para deshacer y rehacer).
import { describe, expect, it } from 'vitest';
import { TournamentHistory } from '../../src/tournaments/tournament-history.ts';

describe('TournamentHistory (H3.2 · Undo / Redo con Stack)', () => {
  it('deshace y rehace cambios en orden LIFO', () => {
    const history = new TournamentHistory();
    expect(history.canUndo).toBe(false);
    expect(history.canRedo).toBe(false);

    history.record({
      tournamentId: 1,
      name: 'Copa Win',
      previousStatus: 'draft',
      nextStatus: 'registration',
    });
    history.record({
      tournamentId: 1,
      name: 'Copa Win',
      previousStatus: 'registration',
      nextStatus: 'in_progress',
    });

    expect(history.undoCount).toBe(2);
    expect(history.canUndo).toBe(true);
    expect(history.canRedo).toBe(false);

    expect(history.undo()?.nextStatus).toBe('in_progress');
    expect(history.undoCount).toBe(1);
    expect(history.redoCount).toBe(1);

    expect(history.redo()?.nextStatus).toBe('in_progress');
    expect(history.undoCount).toBe(2);
    expect(history.redoCount).toBe(0);
  });

  it('limpia la pila de rehacer al registrar una nueva acción', () => {
    const history = new TournamentHistory();
    history.record({
      tournamentId: 1,
      name: 'Copa Win',
      previousStatus: 'draft',
      nextStatus: 'registration',
    });
    history.undo();
    expect(history.canRedo).toBe(true);

    history.record({
      tournamentId: 1,
      name: 'Copa Win',
      previousStatus: 'draft',
      nextStatus: 'finished',
    });
    expect(history.canRedo).toBe(false);
    expect(history.redo()).toBeUndefined();
  });

  it('devuelve undefined si las pilas están vacías', () => {
    const history = new TournamentHistory();
    expect(history.undo()).toBeUndefined();
    expect(history.redo()).toBeUndefined();
  });
});
