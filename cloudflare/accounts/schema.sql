CREATE TABLE IF NOT EXISTS accounts (id TEXT PRIMARY KEY, name TEXT NOT NULL, name_key TEXT NOT NULL UNIQUE, salt TEXT NOT NULL, pass TEXT NOT NULL, recover TEXT NOT NULL, created INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS sessions (token TEXT PRIMARY KEY, account TEXT NOT NULL, created INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS sessions_account ON sessions (account);
CREATE TABLE IF NOT EXISTS saves (account TEXT PRIMARY KEY, version INTEGER NOT NULL, body BLOB NOT NULL, packed INTEGER NOT NULL, card TEXT NOT NULL, device TEXT NOT NULL, saved INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS versions (id INTEGER PRIMARY KEY AUTOINCREMENT, account TEXT NOT NULL, body BLOB NOT NULL, packed INTEGER NOT NULL, card TEXT NOT NULL, device TEXT NOT NULL, saved INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS versions_account ON versions (account);
CREATE TABLE IF NOT EXISTS passkeys (id TEXT PRIMARY KEY, account TEXT NOT NULL, public TEXT NOT NULL, alg INTEGER NOT NULL, created INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS passkeys_account ON passkeys (account);
CREATE TABLE IF NOT EXISTS challenges (id TEXT PRIMARY KEY, since INTEGER NOT NULL);
-- The rocket of New Year (vuurpijl.mjs): what every player did per day. Player '*' holds who takes part on that day.
CREATE TABLE IF NOT EXISTS together (week TEXT NOT NULL, player TEXT NOT NULL, day TEXT NOT NULL, body TEXT NOT NULL, saved INTEGER NOT NULL, PRIMARY KEY (week, player, day));
CREATE TABLE IF NOT EXISTS profiles (player TEXT PRIMARY KEY, body TEXT NOT NULL, saved INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS tries (what TEXT PRIMARY KEY, count INTEGER NOT NULL, since INTEGER NOT NULL);
-- Who may set players on pause (accounts), and which players of the leaderboard are on pause now.
CREATE TABLE IF NOT EXISTS bosses (account TEXT PRIMARY KEY);
CREATE TABLE IF NOT EXISTS pauses (player TEXT PRIMARY KEY, since INTEGER NOT NULL);
-- The secret of today for the code of a visitor. Gone after a day, and then no code can be traced back to an address.
CREATE TABLE IF NOT EXISTS salts (day TEXT PRIMARY KEY, salt TEXT NOT NULL);
