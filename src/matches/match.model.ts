export type MatchStatus = 'pendiente' | 'en_juego' | 'finalizado';

export interface Match {
  id: number;
  torneo_id: number;
  ronda: number;
  orden_llave: number;
  local_id: number | null;
  visitante_id: number | null;
  marcador_local: number;
  marcador_visitante: number;
  ganador_id: number | null;
  siguiente_partido_id: number | null;
  estado: MatchStatus;
  actualizado_en: string;
}