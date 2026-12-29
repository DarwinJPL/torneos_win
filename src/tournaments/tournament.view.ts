// Pantalla principal de la funcionalidad "tournaments": TypeScript + DOM sin framework.
// Usa textContent (nunca innerHTML) para prevenir XSS (H11.3).
import { tournamentApi } from './tournament.api.ts';
import { TournamentHistory } from './tournament-history.ts';
import type {
  Tournament,
  TournamentFormat,
  TournamentStatus,
} from './tournament.model.ts';

const FORMAT_LABELS: Record<TournamentFormat, string> = {
  single_elimination: 'Eliminación directa',
  league: 'Liga',
  groups_and_knockout: 'Grupos + Llave',
};

const STATUS_LABELS: Record<TournamentStatus, string> = {
  draft: 'Borrador',
  registration: 'Inscripciones',
  in_progress: 'En curso',
  finished: 'Finalizado',
};

const NEXT_STATUS: Record<TournamentStatus, TournamentStatus> = {
  draft: 'registration',
  registration: 'in_progress',
  in_progress: 'finished',
  finished: 'draft',
};

function byId<T extends HTMLElement>(id: string): T {
  const element = document.getElementById(id);
  if (!element) throw new Error(`No existe el elemento #${id}`);
  return element as T;
}

export function startTournamentView(): void {
  const form = byId<HTMLFormElement>('tournament-form');
  const nameInput = byId<HTMLInputElement>('tournament-name');
  const disciplineInput = byId<HTMLInputElement>('tournament-discipline');
  const formatSelect = byId<HTMLSelectElement>('tournament-format');
  const maxParticipantsInput = byId<HTMLInputElement>('tournament-max');
  const startDateInput = byId<HTMLInputElement>('tournament-start-date');
  const statusSelect = byId<HTMLSelectElement>('tournament-status');
  const formError = byId<HTMLParagraphElement>('form-error');

  const searchInput = byId<HTMLInputElement>('filter-search');
  const statusFilter = byId<HTMLSelectElement>('filter-status');
  const undoButton = byId<HTMLButtonElement>('btn-undo');
  const redoButton = byId<HTMLButtonElement>('btn-redo');
  const historyStatus = byId<HTMLParagraphElement>('history-status');
  const list = byId<HTMLUListElement>('tournament-list');
  const count = byId<HTMLSpanElement>('tournament-count');
  const emptyState = byId<HTMLParagraphElement>('empty-state');

  if (!startDateInput.value) {
    startDateInput.value = new Date().toISOString().slice(0, 10);
  }

  let tournaments: Tournament[] = [];
  const history = new TournamentHistory();
  let isApplyingHistory = false;

  function updateHistoryControls(message?: string): void {
    undoButton.disabled = !history.canUndo || isApplyingHistory;
    redoButton.disabled = !history.canRedo || isApplyingHistory;
    if (message !== undefined) {
      historyStatus.textContent = message;
    }
  }

  function render(): void {
    list.replaceChildren(
      ...tournaments.map((tournament) => {
        const item = document.createElement('li');
        item.className = 'tournament-card';

        const header = document.createElement('div');
        header.className = 'card-header';

        const badge = document.createElement('span');
        badge.className = `badge status-${tournament.status}`;
        badge.textContent = STATUS_LABELS[tournament.status];

        const dateTag = document.createElement('span');
        dateTag.className = 'muted';
        dateTag.textContent = tournament.startDate;

        header.append(badge, dateTag);

        const title = document.createElement('h3');
        title.textContent = tournament.name;

        const meta = document.createElement('p');
        meta.className = 'card-meta';
        meta.textContent = `${tournament.discipline} · ${FORMAT_LABELS[tournament.format]} · Cupo ${tournament.maxParticipants}`;

        const actions = document.createElement('div');
        actions.className = 'card-actions';

        const advanceButton = document.createElement('button');
        advanceButton.type = 'button';
        advanceButton.className = 'btn-secondary';
        const nextStatus = NEXT_STATUS[tournament.status];
        advanceButton.textContent = `Pasar a ${STATUS_LABELS[nextStatus]}`;
        advanceButton.addEventListener('click', () => void updateStatus(tournament, nextStatus));

        const removeButton = document.createElement('button');
        removeButton.type = 'button';
        removeButton.className = 'link';
        removeButton.textContent = 'Eliminar';
        removeButton.setAttribute('aria-label', `Eliminar ${tournament.name}`);
        removeButton.addEventListener('click', () => void removeTournament(tournament));

        actions.append(advanceButton, removeButton);
        item.append(header, title, meta, actions);
        return item;
      }),
    );

    count.textContent = `(${tournaments.length})`;
    emptyState.hidden = tournaments.length > 0;
  }

  async function load(): Promise<void> {
    formError.textContent = '';
    const statusValue = statusFilter.value as TournamentStatus | '';
    tournaments = await tournamentApi.list({
      search: searchInput.value.trim() || undefined,
      status: statusValue || undefined,
    });
    render();
  }

  async function applyStatusChange(
    tournament: Tournament,
    status: TournamentStatus,
    recordInHistory: boolean,
  ): Promise<Tournament> {
    const updated = await tournamentApi.update(tournament.id, {
      name: tournament.name,
      discipline: tournament.discipline,
      format: tournament.format,
      maxParticipants: tournament.maxParticipants,
      startDate: tournament.startDate,
      status,
    });
    if (recordInHistory) {
      history.record({
        tournamentId: tournament.id,
        name: tournament.name,
        previousStatus: tournament.status,
        nextStatus: status,
      });
    }
    tournaments = tournaments.map((t) => (t.id === updated.id ? updated : t));
    render();
    return updated;
  }

  async function updateStatus(tournament: Tournament, status: TournamentStatus): Promise<void> {
    try {
      await applyStatusChange(tournament, status, true);
      updateHistoryControls(
        `Estado de "${tournament.name}" cambiado a ${STATUS_LABELS[status]} (Ctrl+Z para deshacer).`,
      );
    } catch (error) {
      formError.textContent = error instanceof Error ? error.message : 'No se pudo actualizar el estado';
    }
  }

  async function undoLastAction(): Promise<void> {
    if (isApplyingHistory || !history.canUndo) return;
    const action = history.undo();
    if (!action) return;

    const current = tournaments.find((t) => t.id === action.tournamentId);
    if (!current) {
      updateHistoryControls('El torneo ya no está en pantalla para deshacer.');
      return;
    }

    isApplyingHistory = true;
    updateHistoryControls();
    try {
      await applyStatusChange(current, action.previousStatus, false);
      updateHistoryControls(
        `Deshecho: "${action.name}" volvió a ${STATUS_LABELS[action.previousStatus]}.`,
      );
    } catch (error) {
      // Si la API falla, restauramos la acción en la pila de deshacer.
      history.redo();
      formError.textContent = error instanceof Error ? error.message : 'No se pudo deshacer el cambio';
    } finally {
      isApplyingHistory = false;
      updateHistoryControls();
    }
  }

  async function redoLastAction(): Promise<void> {
    if (isApplyingHistory || !history.canRedo) return;
    const action = history.redo();
    if (!action) return;

    const current = tournaments.find((t) => t.id === action.tournamentId);
    if (!current) {
      updateHistoryControls('El torneo ya no está en pantalla para rehacer.');
      return;
    }

    isApplyingHistory = true;
    updateHistoryControls();
    try {
      await applyStatusChange(current, action.nextStatus, false);
      updateHistoryControls(
        `Rehecho: "${action.name}" pasó a ${STATUS_LABELS[action.nextStatus]}.`,
      );
    } catch (error) {
      history.undo();
      formError.textContent = error instanceof Error ? error.message : 'No se pudo rehacer el cambio';
    } finally {
      isApplyingHistory = false;
      updateHistoryControls();
    }
  }

  async function removeTournament(tournament: Tournament): Promise<void> {
    try {
      await tournamentApi.remove(tournament.id);
      tournaments = tournaments.filter((t) => t.id !== tournament.id);
      render();
    } catch (error) {
      formError.textContent = error instanceof Error ? error.message : 'No se pudo eliminar el torneo';
    }
  }

  undoButton.addEventListener('click', () => {
    void undoLastAction();
  });

  redoButton.addEventListener('click', () => {
    void redoLastAction();
  });

  document.addEventListener('keydown', (event) => {
    const target = event.target as HTMLElement | null;
    const isTyping =
      target !== null &&
      (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT');
    if (isTyping) return;

    if ((event.ctrlKey || event.metaKey) && !event.altKey) {
      const key = event.key.toLowerCase();
      if (key === 'z' && !event.shiftKey) {
        event.preventDefault();
        void undoLastAction();
      } else if (key === 'y' || (key === 'z' && event.shiftKey)) {
        event.preventDefault();
        void redoLastAction();
      }
    }
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    formError.textContent = '';
    try {
      const created = await tournamentApi.create({
        name: nameInput.value,
        discipline: disciplineInput.value,
        format: formatSelect.value as TournamentFormat,
        maxParticipants: Number(maxParticipantsInput.value),
        startDate: startDateInput.value,
        status: statusSelect.value as TournamentStatus,
      });
      tournaments = [created, ...tournaments];
      nameInput.value = '';
      disciplineInput.value = '';
      render();
    } catch (error) {
      formError.textContent = error instanceof Error ? error.message : 'No se pudo guardar el torneo';
    }
  });

  searchInput.addEventListener('input', () => {
    void load();
  });

  statusFilter.addEventListener('change', () => {
    void load();
  });

  load().catch(() => {
    formError.textContent = 'No se pudo conectar con la API. ¿Está corriendo `npm run dev`?';
  });
}
