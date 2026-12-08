// Modelo de la funcionalidad "brackets" (llaves de eliminación directa).
import { z } from 'zod';

export const BracketNodeSchema = z.object({
  matchId: z.number().int().positive(),
  round: z.number().int().positive(),
  bracketOrder: z.number().int().positive(),
  nextMatchId: z.number().int().positive().nullable(),
});

export type BracketNode = z.infer<typeof BracketNodeSchema>;

export type BracketRound = {
  round: number;
  label: string;
  nodes: BracketNode[];
};
