export function buildRankingChanges({player, best, synced = {}, currentLevel, coins, includeRanking}) {
  const samePlayer = synced.token === player.token;
  const dirtyRuns = [...best].flatMap(([id, run]) =>
    !samePlayer || run.score > (synced.scores?.[id] || 0)
      ? [{id, attempts:run.attempts, catalog:run.catalog, score:run.score}]
      : []
  );
  const progressChanged = !samePlayer || synced.currentLevel !== currentLevel || synced.coins !== coins;
  const profileChanged = !samePlayer || synced.name !== player.name;
  if (!dirtyRuns.length && !progressChanged && !profileChanged) return null;

  return {
    body: {
      ...player,
      runs: dirtyRuns.map(({score, ...run}) => run),
      includeRanking,
      ...(progressChanged ? {currentLevel, coins} : {})
    },
    acknowledged: {
      name: player.name,
      token: player.token,
      scores: Object.fromEntries(dirtyRuns.map(run => [run.id, run.score])),
      ...(progressChanged ? {currentLevel, coins} : {})
    }
  };
}

export function applyRankingAcknowledgement(synced = {}, acknowledged) {
  const next = synced.token === acknowledged.token
    ? {...synced, scores:{...(synced.scores || {})}}
    : {scores:{}};
  next.name = acknowledged.name;
  next.token = acknowledged.token;
  for (const [id, score] of Object.entries(acknowledged.scores || {})) {
    next.scores[id] = Math.max(next.scores[id] || 0, score);
  }
  if (acknowledged.currentLevel !== undefined) {
    next.currentLevel = acknowledged.currentLevel;
    next.coins = acknowledged.coins;
  }
  return next;
}
