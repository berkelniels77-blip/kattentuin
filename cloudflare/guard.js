// What the leaderboard checks before it saves: every name once, a limit on new players, and no points out of nowhere.
// It keeps no IP addresses for this: the limit on new players is for everybody together.
export const newPerDay = 30;
// The most that can be added in one day. Far above what anybody really plays (the leaderboard itself only looks at the highest number).
export const mostPerDay = {hoeve: 20_000, blokken: 200_000, renner: 400_000, post: 500_000, bus: 300};
const plain = name => name.normalize('NFKC').toLowerCase();
export async function guard(db, input, now = Date.now()) {
  const {name, token, games} = input ?? {};
  // Anything odd is refused by the store itself.
  if (typeof name !== 'string' || typeof token !== 'string' || !/^[a-f0-9]{32}$/.test(token)) return {};
  const print = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token)), player = Array.from(new Uint8Array(print), byte => byte.toString(16).padStart(2, '0')).join('');
  const day = new Date(now).toISOString().slice(0, 10), list = async (sql, ...values) => (await db.prepare(sql).bind(...values).all()).results;
  const [known] = await list('SELECT name FROM players WHERE id = ?', player);
  if (!known || known.name !== name) {
    const others = await list('SELECT name FROM players WHERE id <> ?', player);
    if (others.some(other => plain(other.name) === plain(name))) return {error: 'taken', status: 409};
  }
  if (!known) {
    const [today] = await list('SELECT count FROM joins WHERE day = ?', day);
    if (today?.count >= newPerDay) return {error: 'busy', status: 429};
    await db.batch([db.prepare('DELETE FROM joins WHERE day < ?').bind(day), db.prepare('INSERT INTO joins (day, count) VALUES (?, 1) ON CONFLICT(day) DO UPDATE SET count = count + 1').bind(day)]);
  }
  const sent = games && typeof games === 'object' && !Array.isArray(games) ? Object.keys(games).filter(game => Object.hasOwn(mostPerDay, game) && games[game] > 0) : [];
  if (sent.length) {
    const have = Object.fromEntries((await list('SELECT game, points FROM game_scores WHERE player = ?', player)).map(row => [row.game, row.points]));
    const begin = Object.fromEntries((await list('SELECT game, points FROM game_days WHERE player = ? AND day = ?', player, day)).map(row => [row.game, row.points])), writes = [];
    for (const game of sent) {
      if (!(games[game] > (have[game] || 0))) continue;
      if (!(game in begin)) { begin[game] = have[game] || 0; writes.push(db.prepare('INSERT INTO game_days (player, game, day, points) VALUES (?1, ?2, ?3, ?4) ON CONFLICT(player, game) DO UPDATE SET day = ?3, points = ?4').bind(player, game, day, begin[game])); }
      games[game] = Math.min(games[game], begin[game] + mostPerDay[game]);
    }
    if (writes.length) await db.batch(writes);
  }
  return {};
}
