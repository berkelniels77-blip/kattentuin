// The side games keep their own scores on the phone; the server cannot replay them like a puzzle,
// so it only checks that each is a whole number below a sensible ceiling.
// Blokkendoos, Tuinrenner and Kattenpost send everything ever scored there, added up on the phone (../ranking-sync.mjs).
export const sideGames = {hoeve: 10_000_000, blokken: 1_000_000_000, renner: 1_000_000_000, post: 1_000_000_000, bus: 100_000};
export const boardGames = ['puzzel', ...Object.keys(sideGames)];

export const gameTableSql = `CREATE TABLE IF NOT EXISTS game_scores (
  player TEXT NOT NULL REFERENCES players(id),
  game TEXT NOT NULL,
  points INTEGER NOT NULL,
  PRIMARY KEY (player, game)
)`;
export const gamesSql = `
  SELECT g.player AS id, p.name, g.game, g.points
  FROM game_scores g JOIN players p ON p.id = g.player
  WHERE g.points > 0
`;

const byScore = (a, b) => b.score - a.score || (b.levels || 0) - (a.levels || 0) ||
  a.name.localeCompare(b.name, 'nl', {sensitivity:'base'}) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);

// One list per game, plus "algemeen": in every game the best player gets 1000 points and everyone else
// a share of that, so a puzzle total of 90.000 and a runner record of 400 weigh the same. Player ids
// stay on the server; the lists only carry names and numbers.
export function buildBoards(puzzleRows, gameRows, limit = 50) {
  const players = new Map();
  const entry = (id, name) => {
    if (!players.has(id)) players.set(id, {id, name, scores:{}});
    return players.get(id);
  };
  for (const row of puzzleRows) {
    const player = entry(row.id, row.name);
    player.scores.puzzel = row.score;
    player.levels = row.levels;
    player.currentLevel = row.currentLevel;
    player.coins = row.coins;
  }
  for (const row of gameRows) {
    if (Object.hasOwn(sideGames, row.game) && row.points > 0) entry(row.id, row.name).scores[row.game] = row.points;
  }
  const everyone = [...players.values()];
  const strip = ({id, ...rest}) => rest;
  const boards = {};
  for (const game of boardGames) {
    boards[game] = everyone.filter(player => player.scores[game] > 0)
      .map(player => ({id:player.id, name:player.name, score:player.scores[game],
        ...(game === 'puzzel' ? {levels:player.levels, currentLevel:player.currentLevel, coins:player.coins} : {})}))
      .sort(byScore).slice(0, limit).map(strip);
  }
  // Algemeen: every point from every game, simply added up.
  boards.algemeen = everyone.map(player => {
    const parts = Object.fromEntries(boardGames.map(game => [game, player.scores[game] || 0]));
    return {id:player.id, name:player.name, score:Object.values(parts).reduce((sum, part) => sum + part, 0), parts};
  }).filter(player => player.score > 0).sort(byScore).slice(0, limit).map(strip);
  return boards;
}

// The levels from before Christmas 2026 keep the numbers they had ('classic' and '005', 1 to 650). The new ones ('006',
// ../puzzels.json) count on top of them, so there every number is 10000 higher.
export const newFrom = 10000;
const catalogs = ['classic', '005', '006'];

// levels(name): a promise of the levels of one list, a Map from its number to {n, solution}.
export function createScoreStore({levels, runScore}) {
  const maxRuns = 3000;
  const rankingSql = `
    SELECT p.name, SUM(s.points) AS score, COUNT(*) AS levels,
      COALESCE(progress.current_level, COUNT(*) + 1) AS currentLevel,
      progress.coins AS coins
    FROM players p JOIN scores s ON p.id = s.player
    LEFT JOIN player_progress progress ON p.id = progress.player
    GROUP BY p.id ORDER BY score DESC, levels DESC, p.name COLLATE NOCASE, p.id LIMIT 50
  `;
  // The same list for every player, with the id kept on the server to join the side-game scores.
  const puzzleSql = rankingSql.replace('SELECT p.name,', 'SELECT p.id, p.name,').replace(' LIMIT 50', '');

  function validSubmission(input) {
    const {name, token, runs, currentLevel, coins, includeRanking, games} = input ?? {};
    const hasProgress = currentLevel !== undefined || coins !== undefined;
    const gamesOk = games === undefined || (games !== null && typeof games === 'object' && !Array.isArray(games) &&
      Object.entries(games).every(([game, points]) => Object.hasOwn(sideGames, game) &&
        Number.isInteger(points) && points >= 0 && points <= sideGames[game]));
    return typeof name === 'string' && name === name.trim() && name.length > 0 && name.length <= 24 &&
      !/[\p{C}]/u.test(name) && typeof token === 'string' && /^[a-f0-9]{32}$/.test(token) &&
      Array.isArray(runs) && runs.length <= maxRuns &&
      (!hasProgress || (Number.isInteger(currentLevel) && currentLevel >= 1 &&
        currentLevel <= 100000 && Number.isInteger(coins) && coins >= 0 && coins <= 2147483647)) &&
      (includeRanking === undefined || typeof includeRanking === 'boolean') && gamesOk;
  }

  // Every run is played again here, so nobody can make up a score.
  async function validatedScores(runs) {
    const scores = new Map();
    for (const run of runs) {
      const name = run?.catalog ?? 'classic';
      if (!catalogs.includes(name)) return null;
      const level = (await levels(name)).get(name === '006' ? run.id - newFrom : run?.id);
      const points = level ? runScore(level, run.attempts) : 0;
      if (!points || scores.has(run.id)) return null;
      scores.set(run.id, points);
    }
    return scores;
  }

  async function playerId(token) {
    const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token));
    return Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2, '0')).join('');
  }

  async function saveScores(db, input) {
    if (!validSubmission(input)) return null;
    const scores = await validatedScores(input.runs);
    if (!scores) return null;

    const player = await playerId(input.token);
    const writes = [db.prepare(`
      INSERT INTO players (id, name) VALUES (?, ?)
      ON CONFLICT(id) DO UPDATE SET name = excluded.name
      WHERE players.name IS NOT excluded.name
    `).bind(player, input.name)];

    if (input.currentLevel !== undefined) writes.push(db.prepare(`
      INSERT INTO player_progress (player, current_level, coins) VALUES (?, ?, ?)
      ON CONFLICT(player) DO UPDATE SET
        current_level = excluded.current_level,
        coins = excluded.coins
      WHERE player_progress.current_level IS NOT excluded.current_level
         OR player_progress.coins IS NOT excluded.coins
    `).bind(player, input.currentLevel, input.coins));

    const rows = [...scores];
    for (let offset = 0; offset < rows.length; offset += 30) {
      const chunk = rows.slice(offset, offset + 30);
      const placeholders = chunk.map(() => '(?, ?, ?)').join(', ');
      writes.push(db.prepare(`
        INSERT INTO scores (player, level, points) VALUES ${placeholders}
        ON CONFLICT(player, level) DO UPDATE SET points = excluded.points
        WHERE excluded.points > scores.points
      `).bind(...chunk.flatMap(([level, points]) => [player, level, points])));
    }

    const games = Object.entries(input.games || {}).filter(([, points]) => points > 0);
    if (games.length) writes.push(db.prepare(`
      INSERT INTO game_scores (player, game, points) VALUES ${games.map(() => '(?, ?, ?)').join(', ')}
      ON CONFLICT(player, game) DO UPDATE SET points = excluded.points
      WHERE excluded.points > game_scores.points
    `).bind(...games.flatMap(([game, points]) => [player, game, points])));

    const results = await db.batch(writes);
    return results.reduce((total, result) => total + (result?.meta?.changes ?? 0), 0);
  }

  return {maxRuns, rankingSql, puzzleSql, saveScores, validSubmission, validatedScores};
}
