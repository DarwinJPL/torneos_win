// Repositorio SQL de la funcionalidad "tournaments" (H5.1 y H10.4).
// Regla obligatoria: SQL escrito a mano, sin ORM, y siempre parametrizado ($1, $2...)
// para impedir inyección SQL.
import type { Pool } from '../shared/db.ts';
import type {
  Tournament,
  TournamentFilter,
  TournamentFormat,
  TournamentInput,
  TournamentStatus,
} from './tournament.model.ts';

type TournamentRow = {
  id: number;
  name: string;
  discipline: string;
  format: TournamentFormat;
  status: TournamentStatus;
  max_participants: number;
  start_date: string;
  created_at: Date;
};

const COLUMNS = `
  id,
  name,
  discipline,
  format,
  status,
  max_participants,
  to_char(start_date, 'YYYY-MM-DD') AS start_date,
  created_at
`;

function toTournament(row: TournamentRow): Tournament {
  return {
    id: row.id,
    name: row.name,
    discipline: row.discipline,
    format: row.format,
    status: row.status,
    maxParticipants: row.max_participants,
    startDate: row.start_date,
    createdAt: row.created_at.toISOString(),
  };
}

export function createTournamentRepository(pool: Pool) {
  return {
    async list(filters: TournamentFilter = {}): Promise<Tournament[]> {
      const conditions: string[] = [];
      const values: (string | number)[] = [];

      if (filters.search) {
        values.push(`%${filters.search}%`);
        const idx = values.length;
        conditions.push(`(name ILIKE $${idx} OR discipline ILIKE $${idx})`);
      }

      if (filters.discipline) {
        values.push(filters.discipline);
        conditions.push(`discipline ILIKE $${values.length}`);
      }

      if (filters.status) {
        values.push(filters.status);
        conditions.push(`status = $${values.length}`);
      }

      const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
      const { rows } = await pool.query<TournamentRow>(
        `SELECT ${COLUMNS} FROM tournaments ${where} ORDER BY created_at DESC, id DESC LIMIT 100`,
        values,
      );
      return rows.map(toTournament);
    },

    async findById(id: number): Promise<Tournament | null> {
      const { rows } = await pool.query<TournamentRow>(
        `SELECT ${COLUMNS} FROM tournaments WHERE id = $1`,
        [id],
      );
      const row = rows[0];
      return row ? toTournament(row) : null;
    },

    async create(input: TournamentInput): Promise<Tournament> {
      const { rows } = await pool.query<TournamentRow>(
        `INSERT INTO tournaments (name, discipline, format, status, max_participants, start_date)
         VALUES ($1, $2, $3, $4, $5, $6::date)
         RETURNING ${COLUMNS}`,
        [
          input.name,
          input.discipline,
          input.format,
          input.status,
          input.maxParticipants,
          input.startDate,
        ],
      );
      return toTournament(rows[0]!);
    },

    async update(id: number, input: TournamentInput): Promise<Tournament | null> {
      const { rows } = await pool.query<TournamentRow>(
        `UPDATE tournaments
         SET name = $2,
             discipline = $3,
             format = $4,
             status = $5,
             max_participants = $6,
             start_date = $7::date
         WHERE id = $1
         RETURNING ${COLUMNS}`,
        [
          id,
          input.name,
          input.discipline,
          input.format,
          input.status,
          input.maxParticipants,
          input.startDate,
        ],
      );
      const row = rows[0];
      return row ? toTournament(row) : null;
    },

    async remove(id: number): Promise<boolean> {
      const result = await pool.query('DELETE FROM tournaments WHERE id = $1', [id]);
      return (result.rowCount ?? 0) > 0;
    },
  };
}

export type TournamentRepository = ReturnType<typeof createTournamentRepository>;
