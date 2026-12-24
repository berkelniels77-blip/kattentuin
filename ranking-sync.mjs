// The highest numbers the server accepts per side game (cloudflare/score-store.js).
export const sideGameCaps = {hoeve: 10_000_000, blokken: 1_000_000_000, renner: 1_000_000_000, post: 1_000_000_000, bus: 100_000};

// In Block Box, Garden Runner and Cat Mail every round counts: the leaderboard shows everything you ever scored there, not
// your best round. Each game keeps that in its own save, as `total`. Rounds from before 24 December 2026 were never kept,
// so whoever has no total yet starts with the best score; in Cat Mail with the best score of every day we still know.
const whole = value => Number.isInteger(value) && value > 0 ? value : 0;
export function totalOf(save) {
  if (Number.isInteger(save?.total) && save.total >= 0) return save.total;
  return Math.max(whole(save?.best), Object.values(save?.days || {}).reduce((sum, score) => sum + whole(score), 0));
}
// What a round that is still going has put into the total already. Before there was a total, only a best score went in.
export const countedOf = (save, score, best = save?.best) => Number.isInteger(save?.counted) ? Math.min(save.counted, score) : whole(best) <= score ? score : 0;

export function buildRankingChanges({player, best, synced = {}, currentLevel, coins, includeRanking, games = {}}) {
  const samePlayer = synced.token === player.token;
  // Side games: only a new best is sent.
  const dirtyGames = Object.fromEntries(Object.entries(games).flatMap(([game, raw]) => {
    if (!Object.hasOwn(sideGameCaps, game) || !Number.isInteger(raw) || raw <= 0) return [];
    const points = Math.min(raw, sideGameCaps[game]);
    return !samePlayer || points > (synced.games?.[game] || 0) ? [[game, points]] : [];
  }));
  const gamesChanged = Object.keys(dirtyGames).length > 0;
  const dirtyRuns = [...best].flatMap(([id, run]) =>
    !samePlayer || run.score > (synced.scores?.[id] || 0)
      ? [{id, attempts:run.attempts, catalog:run.catalog, score:run.score}]
      : []
  );
  const progressChanged = !samePlayer || synced.currentLevel !== currentLevel || synced.coins !== coins;
  const profileChanged = !samePlayer || synced.name !== player.name;
  if (!dirtyRuns.length && !progressChanged && !profileChanged && !gamesChanged) return null;

  return {
    body: {
      ...player,
      runs: dirtyRuns.map(({score, ...run}) => run),
      includeRanking,
      ...(progressChanged ? {currentLevel, coins} : {}),
      ...(gamesChanged ? {games:dirtyGames} : {})
    },
    acknowledged: {
      name: player.name,
      token: player.token,
      scores: Object.fromEntries(dirtyRuns.map(run => [run.id, run.score])),
      ...(progressChanged ? {currentLevel, coins} : {}),
      ...(gamesChanged ? {games:dirtyGames} : {})
    }
  };
}

export function applyRankingAcknowledgement(synced = {}, acknowledged) {
  const next = synced.token === acknowledged.token
    ? {...synced, scores:{...(synced.scores || {})}, games:{...(synced.games || {})}}
    : {scores:{}, games:{}};
  next.name = acknowledged.name;
  next.token = acknowledged.token;
  for (const [id, score] of Object.entries(acknowledged.scores || {})) {
    next.scores[id] = Math.max(next.scores[id] || 0, score);
  }
  for (const [game, points] of Object.entries(acknowledged.games || {})) {
    next.games[game] = Math.max(next.games[game] || 0, points);
  }
  if (acknowledged.currentLevel !== undefined) {
    next.currentLevel = acknowledged.currentLevel;
    next.coins = acknowledged.coins;
  }
  return next;
}
