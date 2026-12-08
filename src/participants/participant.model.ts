// Modelo de la funcionalidad "participants" e inscripciones N:M en torneos.
import { z } from 'zod';

export const PARTICIPANT_STATUSES = ['active', 'eliminated', 'withdrawn'] as const;
export const ParticipantStatusSchema = z.enum(PARTICIPANT_STATUSES);
export type ParticipantStatus = z.infer<typeof ParticipantStatusSchema>;

export const ParticipantInput = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'El nombre del participante es obligatorio')
    .max(100, 'Máximo 100 caracteres'),
  discipline: z
    .string()
    .trim()
    .min(1, 'La disciplina es obligatoria')
    .max(60, 'Máximo 60 caracteres'),
});

export type ParticipantInput = z.infer<typeof ParticipantInput>;

export const EnrollmentInput = z.object({
  tournamentId: z.coerce.number().int().positive(),
  participantId: z.coerce.number().int().positive(),
  seed: z.coerce.number().int().positive().nullable().default(null),
  status: ParticipantStatusSchema.default('active'),
});

export type EnrollmentInput = z.infer<typeof EnrollmentInput>;

export type Participant = {
  id: number;
  name: string;
  discipline: string;
  createdAt: string;
};

export type TournamentParticipant = {
  id: number;
  tournamentId: number;
  participantId: number;
  seed: number | null;
  status: ParticipantStatus;
  registeredAt: string;
};
