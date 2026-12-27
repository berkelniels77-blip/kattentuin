// Puts the saves of two devices together when both went on without knowing of each other (account.mjs). before: what they
// had in common the last time, when that is still known. A save is a list of [name, text], as snapshot() makes it.
//
// Only one side changed something: that side counts. Both did: a level that is done stays done, the best try counts, what you
// own on either side is yours, and what you earned or spent on both sides is added up.
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b), plain = value => value !== null && typeof value === 'object' && !Array.isArray(value);
// Moments, records and levels: the highest one. Everything else that is a number is counted up.
const highest = /last|latest|next|until|day$|updated|best|level|streak|shift|version|angle|-run$|-play$|cleared|^x$|^y$/i;
// Half a game or one choice is never mixed.
const whole = new Set(['run', 'marks', 'attempts', 'theme', 'last', 'moves', 'needs']);
function mix(name, before, a, b, top) {
  if (same(a, b)) return a;
  if (before !== undefined) { if (same(a, before)) return b; if (same(b, before)) return a; }
  if (a === undefined) return b;
  if (b === undefined || whole.has(name)) return a;
  if (typeof a === 'number' && typeof b === 'number') return top || highest.test(name) || typeof before !== 'number' ? Math.max(a, b) : a + b - before;
  if (Array.isArray(a) && Array.isArray(b)) return top === 'poker' || [...a, ...b].some(item => item !== null && typeof item === 'object') ? (b.length > a.length ? b : a) : [...new Set([...a, ...b])];
  if (!plain(a) || !plain(b)) return a;
  const old = plain(before) ? before : {}, all = {};
  for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) { const value = mix(key, old[key], a[key], b[key], top); if (value !== undefined) all[key] = value; }
  return all;
}
function both(name, before, a, b) {
  if (/^best\./.test(name)) return Array.isArray(b) && (!Array.isArray(a) || b.length < a.length) ? b : a;
  if (/^(campaign|level|world)\./.test(name)) return !!a?.completed !== !!b?.completed ? (a?.completed ? a : b) : (b?.elapsedMs || 0) > (a?.elapsedMs || 0) && !a?.completed ? b : a;
  // Two farms cannot be one: the one that got furthest.
  if (name === 'farm.001') { const far = farm => [farm?.level || 0, farm?.pass?.total || 0], [x, y] = far(a), [u, v] = far(b); return u > x || u === x && v > y ? b : a; }
  return mix(name, before, a, b, /^(trophies|nacht\.001|travel|provinces|moord)/.test(name) ? 'top' : /^poker/.test(name) ? 'poker' : '');
}
export function together(before, here, there) {
  const [old, one, two] = [before || '[]', here, there].map(text => new Map(JSON.parse(text))), list = [];
  for (const key of new Set([...one.keys(), ...two.keys()])) {
    const o = old.get(key), a = one.get(key), b = two.get(key);
    let value = a;
    if (a !== b) {
      if (before && a === o) value = b;
      else if (before && b === o) value = a;
      else if (a === undefined) value = b;
      else if (b !== undefined) try { value = JSON.stringify(both(key.replace(/^@[^.]*\./, '').replace(/^@.*?\/\./, ''), o === undefined ? undefined : JSON.parse(o), JSON.parse(a), JSON.parse(b))); } catch { value = a; }
    }
    if (value !== undefined) list.push([key, value]);
  }
  return JSON.stringify(list.sort((a, b) => a[0] < b[0] ? -1 : 1));
}
