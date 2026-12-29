// Historia H3.2 · Historial deshacer/rehacer para Torneos Win usando dos pilas (Stack).
// Cada cambio de estado de un torneo se apila en `undoStack`.
// Al deshacer (Ctrl+Z), se saca de `undoStack` y se mete en `redoStack`.
// Al rehacer (Ctrl+Y), se saca de `redoStack` y vuelve a `undoStack`.
// Cuando el usuario hace una acción nueva, `redoStack` se vacía.
import { Stack } from '../shared/structures/stack.ts';
import type { TournamentStatus } from './tournament.model.ts';

export type StatusChangeAction = {
  tournamentId: number;
  name: string;
  previousStatus: TournamentStatus;
  nextStatus: TournamentStatus;
};

export class TournamentHistory {
  #undoStack = new Stack<StatusChangeAction>();
  #redoStack = new Stack<StatusChangeAction>();

  /** Registra un nuevo cambio de estado y limpia la pila de rehacer. */
  record(action: StatusChangeAction): void {
    this.#undoStack.push(action);
    this.#redoStack.clear();
  }

  /** Saca la última acción para deshacerla y la mueve a la pila de rehacer. */
  undo(): StatusChangeAction | undefined {
    const action = this.#undoStack.pop();
    if (action) {
      this.#redoStack.push(action);
    }
    return action;
  }

  /** Saca la última acción deshecha para reaplicarla y la devuelve a deshacer. */
  redo(): StatusChangeAction | undefined {
    const action = this.#redoStack.pop();
    if (action) {
      this.#undoStack.push(action);
    }
    return action;
  }

  get canUndo(): boolean {
    return !this.#undoStack.isEmpty();
  }

  get canRedo(): boolean {
    return !this.#redoStack.isEmpty();
  }

  get undoCount(): number {
    return this.#undoStack.size;
  }

  get redoCount(): number {
    return this.#redoStack.size;
  }

  clear(): void {
    this.#undoStack.clear();
    this.#redoStack.clear();
  }
}
