export interface BracketNode {
  partido_id: number;
  ronda: number;
  orden_llave: number;
  siguiente_partido_id: number | null;
}