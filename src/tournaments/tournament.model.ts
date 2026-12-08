// Modelo de la funcionalidad "tournaments": tipos TypeScript y validación Zod
// compartidos entre la API (Express) y el frontend (DOM).
import { z } from 'zod';

export const TOURNAMENT_FORMATS = ['single_elimination', 'league', 'groups_and_knockout'] as const;
export const TOURNAMENT_STATUSES = ['draft', 'registration', 'in_progress', 'finished'] as const;

export const TournamentFormatSchema = z.enum(TOURNAMENT_FORMATS);
export const TournamentStatusSchema = z.enum(TOURNAMENT_STATUSES);

export type TournamentFormat = z.infer<typeof TournamentFormatSchema>;
export type TournamentStatus = z.infer<typeof TournamentStatusSchema>;

const IsoDatePattern = /^\d{4}-\d{2}-\d{2}$/;

/** Datos validados para crear o editar un torneo. */
export const TournamentInput = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'El nombre del torneo es obligatorio')
    .max(120, 'Máximo 120 caracteres'),
  discipline: z
    .string()
    .trim()
    .min(1, 'La disciplina es obligatoria')
    .max(60, 'Máximo 60 caracteres'),
  format: TournamentFormatSchema.default('single_elimination'),
  status: TournamentStatusSchema.default('draft'),
  maxParticipants: z.coerce
    .number()
    .int('El cupo máximo debe ser un número entero')
    .min(2, 'Mínimo 2 participantes')
    .max(128, 'Máximo 128 participantes')
    .default(16),
  startDate: z
    .string()
    .trim()
    .regex(IsoDatePattern, 'La fecha de inicio debe tener formato YYYY-MM-DD'),
});

export type TournamentInput = z.infer<typeof TournamentInput>;

/** Filtros opcionales para listar torneos (RF-02). */
export const TournamentFilter = z.object({
  search: z.string().trim().max(120).optional(),
  discipline: z.string().trim().max(60).optional(),
  status: TournamentStatusSchema.optional(),
});

export type TournamentFilter = z.infer<typeof TournamentFilter>;

/** Representación de un torneo devuelta por la API. */
export type Tournament = {
  id: number;
  name: string;
  discipline: string;
  format: TournamentFormat;
  status: TournamentStatus;
  maxParticipants: number;
  startDate: string;
  createdAt: string;
};
