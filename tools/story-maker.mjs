// Makes puzzles for chapter 3, 4 and 5 of the story: a board first, then what lies on it, so that you need it. Every puzzle
// has one solution and can be solved without guessing (story-solver.mjs). make-story.mjs says which ones there have to be.
import {across, honest, lifted, ray, steps, taken} from '../verhaal/regels.mjs';
import {answers, placements, think} from './story-solver.mjs';

let seed = 1;
export const start = number => { seed = number; };
export const roll = () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const pick = list => list[Math.floor(roll() * list.length)];
export const shuffle = list => { const all = [...list]; for (let i = all.length - 1; i > 0; i--) { const j = Math.floor(roll() * (i + 1)); [all[i], all[j]] = [all[j], all[i]]; } return all; };
const squares = n => Array.from({length: n * n}, (_, i) => i);
const beside = (i, n) => [i % n ? i - 1 : -1, i % n < n - 1 ? i + 1 : -1, i - n, i + n < n * n ? i + n : -1].filter(k => k >= 0);

// ---------- Beds ----------
// They grow from the cats, some faster than others. holes: squares that are not there.
function grow(n, homes, holes) {
  const map = new Array(n * n).fill(-1), weight = homes.map(() => .25 + roll() ** 2 * 1.6);
  for (const i of holes) map[i] = -2;
  homes.forEach((cells, bed) => cells.forEach(cell => { map[cell] = bed; }));
  for (;;) {
    const edge = [];
    map.forEach((bed, i) => { if (bed >= 0) for (const k of beside(i, n)) if (map[k] === -1) edge.push([k, bed, weight[bed]]); });
    if (!edge.length) break;
    let total = roll() * edge.reduce((sum, item) => sum + item[2], 0);
    const [cell, bed] = edge.find(item => (total -= item[2]) <= 0) || edge[0];
    map[cell] = bed;
  }
  return map.includes(-1) ? null : map;
}
const whole = (map, n, bed) => { const all = map.flatMap((other, i) => other === bed ? [i] : []), seen = new Set([all[0]]), queue = [all[0]]; for (const i of queue) for (const k of beside(i, n)) if (map[k] === bed && !seen.has(k)) { seen.add(k); queue.push(k); } return seen.size === all.length; };
// A hole has no colour: a dot.
const letters = map => map.map(bed => bed < 0 ? '.' : bed.toString(36)).join('');
// The squares of a pair with the shortest way between them.
function together(n, pair, busy) {
  const [from, to] = pair, before = new Map([[from, -1]]), queue = [from];
  for (const i of queue) { if (i === to) break; for (const k of shuffle(beside(i, n))) if (!before.has(k) && !busy.has(k)) { before.set(k, i); queue.push(k); } }
  if (!before.has(to)) return null;
  const path = [];
  for (let i = to; i >= 0; i = before.get(i)) path.push(i);
  return path;
}
// Moves borders until at most `most` solutions are left. extra: what counts besides the colours.
function tighten(n, map, solution, extra, most, from, tries = 260) {
  const home = new Set(solution), base = () => ({n, regions: letters(map), ...extra});
  for (let turn = 0; turn < tries; turn++) {
    const found = answers(base(), most + 6, from);
    if (found.length <= most) return found;
    const other = pick(found.filter(list => list.some(cell => !home.has(cell)))), wrong = shuffle(other.filter(cell => !home.has(cell)));
    let moved = false;
    for (const cell of wrong) {
      const old = map[cell];
      for (const next of shuffle([...new Set(beside(cell, n).map(k => map[k]).filter(bed => bed >= 0 && bed !== old))])) {
        map[cell] = next;
        if (whole(map, n, old)) { moved = true; break; }
        map[cell] = old;
      }
      if (moved) break;
    }
    if (!moved) return null;
  }
  return null;
}
// A board with its solution. want: {most: how many solutions may be left, extra: rules that hold already}.
export function board(n, {most = 1, extra = {}, holes = []} = {}) {
  const each = extra.dubbel ? 2 : 1, gone = new Set(holes);
  let from = placements(n, each);
  if (holes.length) from = from.filter(cats => cats.every(cat => !gone.has(cat)));
  if (extra.spiegel) from = from.filter(cats => cats.every(cat => cats.includes(across(cat, n))));
  if (!from.length) return null;
  const solution = [...pick(from)];
  let homes;
  if (each === 1) homes = solution.map(cell => [cell]);
  else {
    // Two by two, the ones that are closest first.
    const rest = shuffle(solution), busy = new Set(solution);
    homes = [];
    while (rest.length) {
      const one = rest.pop(), other = rest.map((cell, i) => [steps(one, cell, n) + roll() * 1.4, i]).sort((a, b) => a[0] - b[0])[0][1], two = rest.splice(other, 1)[0];
      busy.delete(two);
      const path = together(n, [one, two], busy);
      if (!path) return null;
      path.forEach(cell => busy.add(cell));
      homes.push(path);
    }
  }
  const map = grow(n, homes, holes);
  if (!map) return null;
  const found = tighten(n, map, solution, extra, most, from);
  return found && {n, regions: letters(map), solution: solution.sort((a, b) => a - b), ...extra, ...holes.length && {gaten: [...holes]}, others: found, from};
}

// ---------- What lies on it ----------
const spread = (list, cell, n, far = 2) => list.every(other => steps(other, cell, n) >= far);
// Everything of one kind that would be true here, as [thing, does it still fit these cats?].
const offers = {
  wijzers(p) {
    const {n, solution} = p, no = taken(p);
    return squares(n).filter(i => !solution.includes(i) && !no.has(i)).flatMap(i => [0, 1, 2, 3, 4, 5, 6, 7].flatMap(way => { const there = ray(i, way, n).filter(k => !p.gaten?.includes(k)), on = new Set(there); return there.length > 1 && solution.some(cat => on.has(cat)) ? [[[i, way], cats => cats.some(cat => on.has(cat)), i]] : []; }));
  },
  muizen(p) {
    const {n, solution} = p, no = taken(p);
    return squares(n).filter(i => !solution.includes(i) && !no.has(i)).map(i => { const mouse = [i, Math.min(...solution.map(cat => steps(i, cat, n)))]; return [mouse, cats => honest(mouse, cats, n), i]; });
  },
  draden(p) {
    const {n, solution} = p, no = taken(p), list = [];
    for (let k = 0; k < 220; k++) {
      // It hangs from left to right or from top to bottom, with a bend now and then.
      const long = 3 + Math.floor(roll() * 3), down = roll() < .5, wire = [pick(squares(n))];
      while (wire.length < long) {
        const at = wire.at(-1), r = Math.floor(at / n), c = at % n, side = pick([-1, 0, 0, 1]), next = down ? [r + 1, c + side] : [r + side, c + 1];
        if (next[0] < 0 || next[1] < 0 || next[0] >= n || next[1] >= n) break;
        wire.push(next[0] * n + next[1]);
      }
      if (wire.length < 3 || wire.some(i => no.has(i)) || solution.filter(cat => wire.includes(cat)).length !== 1) continue;
      const on = new Set(wire);
      list.push([wire, cats => cats.filter(cat => on.has(cat)).length === 1, wire]);
    }
    return list;
  },
  beelden(p) {
    const {n, solution} = p, no = taken(p), list = [];
    for (let k = 0; k < 260; k++) {
      // Stars with some sky between them, the next one never far from the last.
      const many = 4 + Math.floor(roll() * 3), stars = [pick(squares(n))];
      for (let tries = 0; stars.length < many && tries < 40; tries++) {
        const next = pick(squares(n)), far = steps(stars.at(-1), next, n);
        if (far >= 1 && far <= 2 && !stars.includes(next) && stars.slice(0, -1).every(star => steps(star, next, n) > 1)) stars.push(next);
      }
      if (stars.length < many || stars.some(i => no.has(i))) continue;
      const on = new Set(stars), count = solution.filter(cat => on.has(cat)).length;
      if (!count || count > (p.dubbel ? 4 : 3)) continue;
      list.push([[count, stars], cats => cats.filter(cat => on.has(cat)).length === count, stars]);
    }
    return list;
  }
};
// Lays things on the board until only the solution fits, the most useful ones first but never quite the same.
// least: so many at least, so it always looks like something.
function lay(p, kind, {least, most}, others) {
  const list = shuffle(offers[kind](p)), chosen = [];
  let left = others;
  const free = where => { const cells = [where].flat(); return chosen.every(([, , other]) => [other].flat().every(k => cells.every(i => steps(i, k, p.n) >= (Array.isArray(where) ? 1 : 2) && i !== k))); };
  while ((left.length > 1 || chosen.length < least) && chosen.length < most) {
    const good = list.filter(item => free(item[2]) && !chosen.includes(item));
    if (!good.length) return null;
    const scored = shuffle(good).slice(0, 26).map(item => [left.filter(item[1]).length + roll() * left.length * .25, item]).sort((a, b) => a[0] - b[0]), item = scored[0][1];
    chosen.push(item);
    left = left.filter(item[1]);
  }
  return {things: chosen.map(item => item[0]), left};
}
const shapes = {
  // Which squares are missing, for each size: a star, a moon, a cloud, islands with sky between them.
  hoeken: n => squares(n).filter(i => { const r = Math.floor(i / n), c = i % n, a = Math.min(r, n - 1 - r), b = Math.min(c, n - 1 - c); return a + b < 2; }),
  ruit: n => squares(n).filter(i => { const h = (n - 1) / 2, a = Math.abs(Math.floor(i / n) - h), b = Math.abs(i % n - h); return a + b > h + 1.6; }),
  gat: n => squares(n).filter(i => { const h = (n - 1) / 2, a = Math.abs(Math.floor(i / n) - h), b = Math.abs(i % n - h); return Math.max(a, b) < 1.2; }),
  maan: n => squares(n).filter(i => { const h = (n - 1) / 2, r = Math.floor(i / n), c = i % n; return Math.hypot(r - h, c - h - n * .34) < n * .3 || Math.hypot(r - h, c - h) > n * .62; }),
  kruis: n => squares(n).filter(i => { const r = Math.floor(i / n), c = i % n, k = n > 8 ? 2 : 2; return (r < k || r >= n - k) && (c < k || c >= n - k) && !(r === k - 1 && c === k - 1) && !(r === k - 1 && c === n - k) && !(r === n - k && c === k - 1) && !(r === n - k && c === n - k); }),
  eilanden: n => { const list = new Set(); let guard = 0; while (list.size < Math.round(n * 1.4) && guard++ < 400) { const i = pick(squares(n)); if (beside(i, n).filter(k => list.has(k)).length < 2) list.add(i); } return [...list]; },
  streep: n => { let c = 1 + Math.floor(roll() * (n - 2)); return Array.from({length: n}, (_, r) => { const i = r * n + c; c = Math.max(1, Math.min(n - 2, c + pick([-1, 0, 1]))); return i; }).filter((_, r) => r !== Math.floor(n / 2) && r !== 0); }
};
// All squares that are left must hang together, or be islands of some size.
export const shapeNames = Object.keys(shapes);

// One puzzle of a kind. Gives nothing back when this try did not work out.
export function attempt({n, kind, loose = 12, least = 3, most = 7, shape, sight = 3, fog = .5, marks = 8}) {
  const kinds = kind.split('+'), extra = {};
  if (kinds.includes('spiegel')) extra.spiegel = true;
  if (kinds.includes('dubbel')) extra.dubbel = true;
  const holes = kinds.includes('gaten') ? shapes[shape || pick(shapeNames)](n) : [];
  const clue = kinds.find(name => offers[name] || name === 'leugens'), p = board(n, {most: clue ? loose : 1, extra, holes});
  if (!p) return null;
  const {others, from} = p;
  delete p.others; delete p.from;
  // With the mirror you have to need the mirror: without it more than one solution.
  if (extra.spiegel && !clue && answers({...p, spiegel: false}, 2, placements(n)).length < 2) return null;
  if (clue === 'leugens') {
    const laid = lay(p, 'muizen', {least: Math.max(4, least), most: Math.max(5, most)}, others);
    if (!laid) return null;
    // One of them starts to lie: another number, that could have been true somewhere else.
    p.muizen = laid.things.map(mouse => [...mouse]);
    const liar = Math.floor(roll() * p.muizen.length), real = p.muizen[liar][1], other = pick([1, 2, 3].filter(far => far !== real));
    p.muizen[liar][1] = other;
    p.leugen = liar;
    if (answers(p, 2, from).length !== 1) return null;
  } else if (clue) {
    if (others.length < (clue === 'muizen' ? 3 : 2)) return null;
    const laid = lay(p, clue, {least, most}, others);
    if (!laid || laid.left.length !== 1) return null;
    p[clue] = laid.things;
  }
  if (kinds.includes('mist')) {
    // The clear spots that help the most, as few as possible.
    p.mist = [];
    for (let k = 0; k < sight; k++) {
      let best = null;
      for (const i of squares(n)) {
        const seen = [...new Set([...p.mist, i, ...lifted(i, n)])], value = think({...p, mist: seen}).remaining * 10 + seen.length;
        if (!best || value < best.value) best = {value, seen};
      }
      p.mist = best.seen.sort((a, b) => a - b);
      if (best.value < 1000 && !think(p).remaining) break;
    }
    if (p.mist.length > n * n * fog) return null;
  }
  if (kinds.includes('roet')) p.roet = shuffle(squares(n).filter(i => !p.solution.includes(i))).slice(0, marks);
  if (kinds.includes('grijs')) p.grijs = true;
  if (kinds.includes('lampen')) p.lampen = true;
  const {remaining, rating, deductions} = think(p);
  if (remaining) return null;
  const sizes = [...new Set(p.regions)].filter(bed => bed !== '.').map(bed => p.regions.split(bed).length - 1);
  // Not too many beds of one square: those give themselves away.
  if (!p.dubbel && sizes.filter(size => size < 2).length > (n < 7 ? 1 : clue ? 1 : 0)) return null;
  return {...p, rating, deductions};
}
// seconds: how long it may look for one of the right difficulty.
export function make(plan, seconds = 20) {
  const until = performance.now() + seconds * 1000;
  let best = null, good = 0;
  while (performance.now() < until) {
    const found = attempt(plan);
    if (!found) continue;
    good++;
    const [low, high] = plan.level, off = found.rating < low ? low - found.rating : found.rating > high ? found.rating - high : 0;
    if (!best || off < best.off) best = {off, ...found};
    if (!off) break;
  }
  return best && {...best, good};
}
