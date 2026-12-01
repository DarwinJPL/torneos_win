export type ParticipantStatus = 'activo' | 'eliminado' | 'retirado';

export interface Participant {
  id: number;
  torneo_id: number;
  nombre: string;
  seed: number | null;
  estado: ParticipantStatus;
  creado_en: string;
}