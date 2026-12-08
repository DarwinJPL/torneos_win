// Modelo de la funcionalidad "standings" (tabla de posiciones y desempates).
import { z } from 'zod';

export const StandingSchema = z.object({
  id: z.number().int().positive(),
  tournamentId: z.number().int().positive(),
  participantId: z.number().int().positive(),
  played: z.number().int().min(0),
  won: z.number().int().min(0),
  drawn: z.number().int().min(0),
  lost: z.number().int().min(0),
  goalsFor: z.number().int().min(0),
  goalsAgainst: z.number().int().min(0),
  goalDiff: z.number().int(),
  points: z.number().int().min(0),
});

export type Standing = z.infer<typeof StandingSchema>;
