CREATE TABLE IF NOT EXISTS players (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS scores (
  player TEXT NOT NULL REFERENCES players(id),
  level INTEGER NOT NULL,
  points INTEGER NOT NULL,
  PRIMARY KEY (player, level)
);

-- Best result per side game (Kattenhoeve XP, Blokkendoos and Tuinrenner records, Kattenbus levels).
CREATE TABLE IF NOT EXISTS game_scores (
  player TEXT NOT NULL REFERENCES players(id),
  game TEXT NOT NULL,
  points INTEGER NOT NULL,
  PRIMARY KEY (player, game)
);

CREATE TABLE IF NOT EXISTS player_progress (
  player TEXT PRIMARY KEY REFERENCES players(id),
  current_level INTEGER NOT NULL,
  coins INTEGER NOT NULL
);

