-- Migración 002 · Esquema relacional de Torneos Win (H10.1 y H10.2).
-- 5 tablas con claves primarias, foráneas, NOT NULL, UNIQUE, CHECK e índices,
-- incluyendo la relación muchos a muchos tournaments <-> participants
-- mediante la tabla puente tournament_participants.
-- También elimina la tabla de ejemplo `tasks` de la migración 001.

DROP TABLE IF EXISTS tasks;

CREATE TABLE tournaments (
  id                integer     GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name              text        NOT NULL CHECK (char_length(trim(name)) BETWEEN 1 AND 120),
  discipline        text        NOT NULL CHECK (char_length(trim(discipline)) BETWEEN 1 AND 60),
  format            text        NOT NULL DEFAULT 'single_elimination'
                                CHECK (format IN ('single_elimination', 'league', 'groups_and_knockout')),
  status            text        NOT NULL DEFAULT 'draft'
                                CHECK (status IN ('draft', 'registration', 'in_progress', 'finished')),
  max_participants  integer     NOT NULL DEFAULT 16 CHECK (max_participants BETWEEN 2 AND 128),
  start_date        date        NOT NULL,
  created_at        timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE participants (
  id                integer     GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name              text        NOT NULL CHECK (char_length(trim(name)) BETWEEN 1 AND 100),
  discipline        text        NOT NULL CHECK (char_length(trim(discipline)) BETWEEN 1 AND 60),
  created_at        timestamptz NOT NULL DEFAULT now(),
  UNIQUE (name, discipline)
);

-- Tabla puente N:M: un participante puede competir en muchos torneos y un torneo tiene muchos participantes.
CREATE TABLE tournament_participants (
  id                integer     GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  tournament_id     integer     NOT NULL REFERENCES tournaments(id) ON DELETE CASCADE,
  participant_id    integer     NOT NULL REFERENCES participants(id) ON DELETE CASCADE,
  seed              integer     CHECK (seed IS NULL OR seed > 0),
  status            text        NOT NULL DEFAULT 'active'
                                CHECK (status IN ('active', 'eliminated', 'withdrawn')),
  registered_at     timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tournament_id, participant_id),
  UNIQUE (tournament_id, seed)
);

CREATE TABLE matches (
  id                   integer     GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  tournament_id        integer     NOT NULL REFERENCES tournaments(id) ON DELETE CASCADE,
  round                integer     NOT NULL CHECK (round > 0),
  bracket_order        integer     NOT NULL CHECK (bracket_order > 0),
  home_participant_id  integer     REFERENCES participants(id) ON DELETE SET NULL,
  away_participant_id  integer     REFERENCES participants(id) ON DELETE SET NULL,
  home_score           integer     NOT NULL DEFAULT 0 CHECK (home_score >= 0),
  away_score           integer     NOT NULL DEFAULT 0 CHECK (away_score >= 0),
  winner_id            integer     REFERENCES participants(id) ON DELETE SET NULL,
  next_match_id        integer     REFERENCES matches(id) ON DELETE SET NULL,
  status               text        NOT NULL DEFAULT 'pending'
                                   CHECK (status IN ('pending', 'live', 'finished')),
  updated_at           timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tournament_id, round, bracket_order),
  CHECK (
    home_participant_id IS NULL
    OR away_participant_id IS NULL
    OR home_participant_id <> away_participant_id
  ),
  CHECK (
    winner_id IS NULL
    OR winner_id = home_participant_id
    OR winner_id = away_participant_id
  )
);

CREATE TABLE standings (
  id                integer     GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  tournament_id     integer     NOT NULL REFERENCES tournaments(id) ON DELETE CASCADE,
  participant_id    integer     NOT NULL REFERENCES participants(id) ON DELETE CASCADE,
  played            integer     NOT NULL DEFAULT 0 CHECK (played >= 0),
  won               integer     NOT NULL DEFAULT 0 CHECK (won >= 0),
  drawn             integer     NOT NULL DEFAULT 0 CHECK (drawn >= 0),
  lost              integer     NOT NULL DEFAULT 0 CHECK (lost >= 0),
  goals_for         integer     NOT NULL DEFAULT 0 CHECK (goals_for >= 0),
  goals_against     integer     NOT NULL DEFAULT 0 CHECK (goals_against >= 0),
  goal_diff         integer     NOT NULL DEFAULT 0,
  points            integer     NOT NULL DEFAULT 0 CHECK (points >= 0),
  UNIQUE (tournament_id, participant_id),
  CHECK (played = won + drawn + lost),
  CHECK (goal_diff = goals_for - goals_against)
);

CREATE INDEX idx_tournaments_status ON tournaments (status);
CREATE INDEX idx_tournaments_discipline ON tournaments (discipline);
CREATE INDEX idx_tournament_participants_tournament ON tournament_participants (tournament_id);
CREATE INDEX idx_matches_tournament_round ON matches (tournament_id, round, bracket_order);
CREATE INDEX idx_standings_ranking ON standings (tournament_id, points DESC, goal_diff DESC, won DESC, goals_for DESC);
