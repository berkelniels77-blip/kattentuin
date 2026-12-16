// The highest numbers the server accepts per side game (cloudflare/score-store.js).
export const sideGameCaps = {hoeve: 10_000_000, blokken: 1_000_000, renner: 1_000_000, bus: 100_000};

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
