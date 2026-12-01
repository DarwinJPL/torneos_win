export type TournamentFormat = 'eliminacion_directa' | 'liga' | 'grupos_y_llave';
export type TournamentStatus = 'borrador' | 'inscripcion' | 'en_curso' | 'finalizado';

export interface Tournament {
  id: number;
  nombre: string;
  disciplina: string;
  formato: TournamentFormat;
  estado: TournamentStatus;
  max_participantes: number;
  fecha_inicio: string;
  creado_en: string;
}