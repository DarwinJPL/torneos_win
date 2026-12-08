// Cliente HTTP del frontend para "tournaments".
// Comparte exactamente los mismos tipos de tournament.model.ts que el servidor.
import { request } from '../shared/http-client.ts';
import type { Tournament, TournamentFilter, TournamentInput } from './tournament.model.ts';

export const tournamentApi = {
  list(filters: TournamentFilter = {}): Promise<Tournament[]> {
    const params = new URLSearchParams();
    if (filters.search) params.set('search', filters.search);
    if (filters.discipline) params.set('discipline', filters.discipline);
    if (filters.status) params.set('status', filters.status);
    const query = params.toString();
    return request<Tournament[]>(query ? `/tournaments?${query}` : '/tournaments');
  },

  findById(id: number): Promise<Tournament> {
    return request<Tournament>(`/tournaments/${id}`);
  },

  create(input: TournamentInput): Promise<Tournament> {
    return request<Tournament>('/tournaments', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  },

  update(id: number, input: TournamentInput): Promise<Tournament> {
    return request<Tournament>(`/tournaments/${id}`, {
      method: 'PUT',
      body: JSON.stringify(input),
    });
  },

  remove(id: number): Promise<void> {
    return request<void>(`/tournaments/${id}`, { method: 'DELETE' });
  },
};
