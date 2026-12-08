// Modelo de la funcionalidad "matches" (partidos y carga de marcadores).
import { z } from 'zod';

export const MATCH_STATUSES = ['pending', 'live', 'finished'] as const;
export const MatchStatusSchema = z.enum(MATCH_STATUSES);
export type MatchStatus = z.infer<typeof MatchStatusSchema>;

export const MatchScoreInput = z.object({
  homeScore: z.coerce.number().int().min(0, 'El marcador local no puede ser negativo'),
  awayScore: z.coerce.number().int().min(0, 'El marcador visitante no puede ser negativo'),
  status: MatchStatusSchema.default('finished'),
});

export type MatchScoreInput = z.infer<typeof MatchScoreInput>;

export type Match = {
  id: number;
  tournamentId: number;
  round: number;
  bracketOrder: number;
  homeParticipantId: number | null;
  awayParticipantId: number | null;
  homeScore: number;
  awayScore: number;
  winnerId: number | null;
  nextMatchId: number | null;
  status: MatchStatus;
  updatedAt: string;
};
