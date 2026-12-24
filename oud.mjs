// The 650 levels from before Christmas 2026 are gone, because they looked too much alike. What you earned there stays yours:
// the points, the coins and the cups. This only reads those old saves (level.N, world.004.N, campaign.005.N and the best
// tries), it never changes them.
const many = text => text.split(' ').flatMap(part => { const [size, times = 1] = part.split('x').map(Number); return Array(times).fill(size); });
// How many cats every old level had: first the levels that were there last, then the ones from the very beginning.
const campaign = many('5x50 6x105 7 6x2 7 6x3 7 6 7 6x3 7x2 6x2 7 6 7 6 7x2 6 7 6 7 6 7 6 7 6 7 6 7 6 7 6x3 7 6 7 6 8x103 9x48 10 9x2 10x51 11x97 12x98 18 10x10 11x5 10x5 11x5 10x5 11x20');
const classic = many('4x9 5x32 6 5x2 6x87 7 6 7x2 6x12 7 6x4 7 6 7x4 6x3 7x14 9 7x5 8x3 7x5 8 7x2 8 9 7x5 8 7x11 8x2 7x17 8 7x11 8 7x2 8 7x9 8 7 8 9 7x6 9 8 7x3 9 7x8 8 7x4 8 7x2 8 7x4 8 7x5 9x2 7x4 8x2 7 8x2 7 9 8x3 7x2 8 9 8x2 7 9 8x2 7 8 7x3 9 8 7 8x4 7x3 8 7 8x2 7 8 7x2 8 7 9 8 7 8x7 7 8 7 9 8 9 8x2 9x2 8x2 7x2 8x4 7 9 7 9 7 8 9 7 8 9 8x2 7 8x3 9x2 8 7 8x3 9 8x3 7x4 8x2 7 8x3 9 8 9 8x4 7 9x2 8x9 9 8x9 9 8x4 9 8x4 9 8x3 9x3 8x5 9x2 8x8 9 8x7 9 8x7 9x2 8x4 9 8x16 9 8x9 9 8x4 9 8x5 9 8x2 9 8x3 9x2 8 9 8x4 9 8x4 9x5 8 9 8x2 9 8x2 9 8x4 9 8x3 9x2 8x3 9 8 9 8 9 8 9 8x3 9x2 8 9x6');
// The same points as game.js: 100 for a level and 20 for every fish that was left. A best try was only kept when it was won.
const points = (attempts, cats) => Array.isArray(attempts) && attempts.length >= cats && attempts.length < cats + 3 ? 160 - 20 * (attempts.length - cats) : 0;

export const isOld = name => /^(level|world\.004|campaign\.005|best|best\.005)\.\d+$/.test(name);
// read(name, fallback): one save. names: everything that is stored.
export function earlier(read, names) {
  const runs = new Map(), stored = new Set(names);
  let coins = 0, speedy = 0;
  classic.forEach((cats, i) => {
    const id = i + 1, attempts = stored.has('best.' + id) ? read('best.' + id, null) : null, score = points(attempts, cats), save = stored.has('level.' + id) ? read('level.' + id, {}) : {};
    if (score) runs.set(id, {score, attempts});
    if (save.completed || score) coins += save.coinReward ?? 10;
  });
  campaign.forEach((cats, i) => {
    const id = i + 1, attempts = stored.has('best.005.' + id) ? read('best.005.' + id, null) : null, score = points(attempts, cats), save = stored.has('campaign.005.' + id) ? read('campaign.005.' + id, {}) : {};
    if (score > (runs.get(id)?.score || 0)) runs.set(id, {score, attempts, catalog: '005'});
    if (save.completed) coins += save.coinReward ?? 10;
    if (runs.has(id) && save.speedBonus > 0) speedy++;
  });
  for (const name of stored) if (/^world\.004\.\d+$/.test(name)) { const save = read(name, {}); if (save.completed) coins += save.coinReward ?? 10; }
  return {runs, coins, speedy};
}
