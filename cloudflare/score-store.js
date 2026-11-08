export function createScoreStore({classicLevels, campaignLevels, runScore}) {
  const maxRuns = Math.max(classicLevels.size, campaignLevels.size);
  const rankingSql = `
    SELECT p.name, SUM(s.points) AS score, COUNT(*) AS levels,
      COALESCE(progress.current_level, MIN(${campaignLevels.size}, MAX(s.level) + 1)) AS currentLevel,
      progress.coins AS coins
    FROM players p JOIN scores s ON p.id = s.player
    LEFT JOIN player_progress progress ON p.id = progress.player
    GROUP BY p.id ORDER BY score DESC, levels DESC, p.name COLLATE NOCASE, p.id LIMIT 50
  `;

  function validSubmission(input) {
    const {name, token, runs, currentLevel, coins, includeRanking} = input ?? {};
    const hasProgress = currentLevel !== undefined || coins !== undefined;
    return typeof name === 'string' && name === name.trim() && name.length > 0 && name.length <= 24 &&
      !/[\p{C}]/u.test(name) && typeof token === 'string' && /^[a-f0-9]{32}$/.test(token) &&
      Array.isArray(runs) && runs.length <= maxRuns &&
      (!hasProgress || (Number.isInteger(currentLevel) && currentLevel >= 1 &&
        currentLevel <= campaignLevels.size && Number.isInteger(coins) && coins >= 0 && coins <= 2147483647)) &&
      (includeRanking === undefined || typeof includeRanking === 'boolean');
  }

  function validatedScores(runs) {
    const scores = new Map();
    for (const run of runs) {
      if (run?.catalog !== undefined && run.catalog !== '005') return null;
      const level = (run?.catalog === '005' ? campaignLevels : classicLevels).get(run?.id);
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
    const scores = validatedScores(input.runs);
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

    const results = await db.batch(writes);
    return results.reduce((total, result) => total + (result?.meta?.changes ?? 0), 0);
  }

  return {maxRuns, rankingSql, saveScores, validSubmission, validatedScores};
}
