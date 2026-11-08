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

CREATE TABLE IF NOT EXISTS player_progress (
  player TEXT PRIMARY KEY REFERENCES players(id),
  current_level INTEGER NOT NULL,
  coins INTEGER NOT NULL
);

