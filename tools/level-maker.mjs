// Makes levels for the main game: first the beds, in one of many styles, then what lies on them, so that you need it.
// Every level has one solution and can be solved without guessing (level-solver.mjs). make-levels.mjs says which ones there
// have to be, and in which order.
import {across, beside, eight, honest, knights, lifted, ray, round, slants, steps, taken} from '../verhaal/regels.mjs';
import {bedsOf, solve, think} from './level-solver.mjs';
import {pick, roll, shuffle, start} from './story-maker.mjs';
import {boards, pictures} from './level-art.mjs';
export {pick, roll, shuffle, start};

const lists = new Map();
const squares = n => { if (!lists.has(n)) lists.set(n, Array.from({length: n * n}, (_, i) => i)); return lists.get(n); };
const letters = map => map.map(bed => bed < 0 ? '.' : bed.toString(36)).join('');
const between = (low, high) => low + Math.floor(roll() * (high - low + 1));

// ---------- Cats ----------
// One way to put the cats, by chance. gone: squares that are not there. Rules: spiegel, dubbel, ruzie.
export function cats(n, {gone = new Set(), spiegel, dubbel, ruzie, rondom} = {}, tries = 60) {
  const each = dubbel ? 2 : 1;
  for (let turn = 0; turn < tries; turn++) {
    let budget = 900;
    const rows = [], full = new Array(n).fill(0), half = spiegel ? Math.ceil(n / 2) : n;
    const clash = (r, c) => {
      if (rondom) { for (const other of [...rows[r - 1] || [], ...r === n - 1 ? rows[0] : []]) if (Math.abs(other - c) <= 1 || Math.abs(other - c) === n - 1) return true; }
      for (const [y, far] of ruzie ? [[1, 2], [2, 1]] : [[1, 1]]) for (const other of rows[r - y] || []) if (Math.abs(other - c) <= far && !(y === 2 && other === c)) return true;
      return false;
    };
    const go = r => {
      if (!budget--) return false;
      if (r === half) return true;
      const free = shuffle(Array.from({length: n}, (_, c) => c)).filter(c => full[c] < each && !gone.has(r * n + c) && !clash(r, c));
      const options = each === 1 ? free.map(c => [c]) : free.flatMap((a, i) => free.slice(i + 1).filter(b => Math.abs(a - b) > 1).map(b => [a, b]));
      for (const option of options.slice(0, 7)) {
        if (spiegel) {
          const other = option.map(c => n - 1 - c);
          if (r === n - 1 - r ? option.some(c => c !== n - 1 - c) : option.some(c => full[c] + (option.includes(n - 1 - c) ? 2 : 1) > each || full[n - 1 - c] >= each || gone.has(across(r * n + c, n)))) continue;
          if (r === n - 2 - r && option.some(c => other.some(k => Math.abs(k - c) < 2))) continue;
          if (r !== n - 1 - r) other.forEach(c => full[c]++);
        }
        option.forEach(c => full[c]++);
        rows[r] = option;
        if (go(r + 1)) return true;
        option.forEach(c => { full[c]--; if (spiegel && r !== n - 1 - r) full[n - 1 - c]--; });
      }
      rows.length = r;
      return false;
    };
    if (!go(0)) continue;
    const list = rows.flatMap((row, r) => row.map(c => r * n + c));
    return [...new Set(spiegel ? [...list, ...list.map(i => across(i, n))] : list)].sort((a, b) => a - b);
  }
  return null;
}

// ---------- Beds ----------
// Every style says how much a bed wants a square (0…1). field: beds follow lines, rings, rays or blocks.
const fields = {
  banen: () => { const down = roll() < .5; return (r, c) => down ? c : r; },
  trap: () => { const by = between(0, 1), up = roll() < .5; return (r, c, n) => Math.floor(((up ? n - 1 - r : r) + c + by) / 2); },
  ringen: () => (r, c, n) => Math.min(r, c, n - 1 - r, n - 1 - c),
  stralen: () => { const at = roll() * 6.28, y = (roll() - .5) * 2.2, x = (roll() - .5) * 2.2; return (r, c, n) => Math.floor((Math.atan2(r - (n - 1) / 2 - y, c - (n - 1) / 2 - x) + 6.283 + at) / 6.283 * n) % n; },
  golf: () => { const high = 1 + roll() * .8, long = .75 + roll() * .4, at = roll() * 6, down = roll() < .5; return (r, c) => { if (down) [r, c] = [c, r]; return Math.floor((r + high * Math.sin(c * long + at) + 9) / 1.25); }; },
  blokken: () => { const y = between(0, 1), x = between(0, 1); return (r, c) => Math.floor((r + y) / 2) * 20 + Math.floor((c + x) / 2); }
};
export const styles = ['vlek', 'rond', 'slang', 'gelijk', 'reus', 'banen', 'trap', 'ringen', 'stralen', 'golf', 'blokken', 'tegels', 'spiraal', 'slinger', 'kronkel', 'draai', 'vlinder'];
// layer: beds stay inside their own part (a picture).
function grow(n, homes, {style = 'vlek', gone, layer, twin}) {
  const map = new Array(n * n).fill(-1), size = homes.map(cells => cells.length), field = fields[style]?.(), giant = Math.floor(roll() * homes.length);
  const weight = homes.map((_, bed) => style === 'reus' ? bed === giant ? 13 : .5 + roll() : ['vlek', 'slang'].includes(style) ? .25 + roll() ** 2 * 1.6 : .6 + roll() * .8);
  const at = i => [Math.floor(i / n), i % n], lane = field && squares(n).map(i => field(...at(i), n));
  for (const i of gone || []) map[i] = -2;
  homes.forEach((cells, bed) => cells.forEach(cell => { map[cell] = bed; }));
  const wish = (cell, from, bed) => {
    if (field) return lane[cell] === lane[from] ? 1 : .012;
    if (style === 'rond') return 1 / Math.min(...homes[bed].map(home => { const [r, c] = at(home), [y, x] = at(cell); return ((r - y) ** 2 + (c - x) ** 2) ** 1.7; }));
    if (style === 'slang') return beside(cell, n).filter(k => map[k] === bed).length === 1 ? 1 : .015;
    if (style === 'gelijk') return 1 / 40 ** size[bed];
    return 1;
  };
  for (;;) {
    const edge = [];
    let total = 0;
    for (let i = 0; i < map.length; i++) if (map[i] >= 0) for (const k of beside(i, n)) if (map[k] === -1 && (!layer || layer[k] === layer[i]) && !(twin && k === across(k, n) && !homes[map[i]].includes(k) && twin[map[i]] !== map[i])) { const w = weight[map[i]] * wish(k, i, map[i]); total += w; edge.push([k, map[i], w]); }
    if (!edge.length) break;
    let left = roll() * total;
    const [cell, bed] = edge.find(item => (left -= item[2]) <= 0) || edge[0];
    map[cell] = bed;
    size[bed]++;
    if (twin) { const other = across(cell, n); if (other !== cell) { map[other] = twin[bed]; size[twin[bed]]++; } }
  }
  return map.includes(-1) ? null : map;
}
// Only rectangles: cut the board until every piece has one cat.
function tiles(n, homes) {
  const map = new Array(n * n).fill(-1), row = i => Math.floor(i / n);
  const cut = (top, left, bottom, right, list) => {
    if (list.length === 1) { for (let r = top; r < bottom; r++) for (let c = left; c < right; c++) map[r * n + c] = list[0]; return; }
    const lines = [];
    for (let r = top + 1; r < bottom; r++) { const above = list.filter(bed => row(homes[bed][0]) < r); if (above.length && above.length < list.length) lines.push([Math.min(above.length, list.length - above.length) + .4, above, r, 0]); }
    for (let c = left + 1; c < right; c++) { const before = list.filter(bed => homes[bed][0] % n < c); if (before.length && before.length < list.length) lines.push([Math.min(before.length, list.length - before.length) + .4, before, 0, c]); }
    let at = roll() * lines.reduce((sum, line) => sum + line[0], 0);
    const [, one, r, c] = lines.find(line => (at -= line[0]) <= 0) || lines[0], other = list.filter(bed => !one.includes(bed));
    if (r) { cut(top, left, r, right, one); cut(r, left, bottom, right, other); } else { cut(top, left, bottom, c, one); cut(top, c, bottom, right, other); }
  };
  cut(0, 0, n, n, homes.map((_, bed) => bed));
  return map;
}
// One long path over the whole board, cut between the cats.
function path(n, style) {
  const list = [];
  if (style === 'spiraal') {
    let top = 0, bottom = n - 1, left = 0, right = n - 1;
    while (top <= bottom && left <= right) {
      for (let c = left; c <= right; c++) list.push(top * n + c);
      for (let r = top + 1; r <= bottom; r++) list.push(r * n + right);
      if (top < bottom) for (let c = right - 1; c >= left; c--) list.push(bottom * n + c);
      if (left < right) for (let r = bottom - 1; r > top; r--) list.push(r * n + left);
      top++; bottom--; left++; right--;
    }
  } else for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) list.push(r * n + (r % 2 ? n - 1 - k : k));
  if (style === 'kronkel') {
    // Take an end, tie it to a square beside it, and cut the loop open again: after many times nothing is left of the start.
    for (let turn = 0; turn < n * n * 14; turn++) {
      if (roll() < .5) list.reverse();
      const end = list[0], next = pick(beside(end, n).filter(k => k !== list[1])), at = list.indexOf(next);
      list.splice(0, at, ...list.slice(0, at).reverse());
    }
  }
  const turn = between(0, 7);
  return list.map(i => { let r = Math.floor(i / n), c = i % n; if (turn & 1) c = n - 1 - c; if (turn & 2) r = n - 1 - r; if (turn & 4) [r, c] = [c, r]; return r * n + c; });
}
function cutPath(n, homes, style) {
  const way = path(n, style), bed = new Map(homes.map((cells, k) => [cells[0], k])), map = new Array(n * n), stops = way.flatMap((cell, i) => bed.has(cell) ? [i] : []);
  let from = 0;
  stops.forEach((stop, k) => { const next = stops[k + 1], to = next === undefined ? way.length : stop + 1 + Math.floor((roll() + roll()) / 2 * (next - stop)); for (let i = from; i < to; i++) map[way[i]] = bed.get(way[stop]); from = to; });
  return map;
}
// The left half is the mirror of the right half. Which cats lie there is decided afterwards.
function butterfly(n) {
  const half = Math.ceil(n / 2), flip = i => i - i % n + n - 1 - i % n, middle = n % 2 ? pick([1, 3]) : pick([2, 4]), pairs = (n - middle) / 2, map = new Array(n * n).fill(-1), left = squares(n).filter(i => i % n < half);
  if (!Number.isInteger(pairs) || pairs < 1) return null;
  const spots = shuffle(left.filter(i => i % n === half - 1)).slice(0, middle), sides = shuffle(left.filter(i => i % n < half - 1)).slice(0, pairs), homes = [...spots, ...sides];
  homes.forEach((cell, bed) => { map[cell] = bed; });
  const weight = homes.map(() => .4 + roll());
  for (;;) {
    const edge = left.flatMap(i => map[i] < 0 ? [] : beside(i, n).filter(k => k % n < half && map[k] < 0 && !(n % 2 && k % n === half - 1 && map[i] >= middle)).map(k => [k, map[i], weight[map[i]]]));
    if (!edge.length) break;
    let at = roll() * edge.reduce((sum, item) => sum + item[2], 0);
    const [cell, bed] = edge.find(item => (at -= item[2]) <= 0) || edge[0];
    map[cell] = bed;
  }
  for (const i of left) { if (map[i] < 0) return null; map[flip(i)] = map[i] < middle ? map[i] : map[i] + pairs; }
  return map;
}
const whole = (map, n, bed) => { const all = map.flatMap((other, i) => other === bed ? [i] : []), seen = new Set([all[0]]), queue = [all[0]]; for (const i of queue) for (const k of beside(i, n)) if (map[k] === bed && !seen.has(k)) { seen.add(k); queue.push(k); } return seen.size === all.length; };
// Moves borders until at most `most` solutions are left. moves: how much of the style may go.
function tighten(p, map, most, layer, moves, join = map => map) {
  const {n} = p, home = new Set([...p.solution, ...p.slapers || []]);
  for (let turn = 0; turn <= moves; turn++) {
    p.regions = letters(join(map));
    const found = solve(p, most + 8);
    if (found.length <= most) return found;
    const other = pick(found.filter(list => list.some(cell => !home.has(cell)))), wrong = shuffle(other.filter(cell => !home.has(cell)));
    let moved = false;
    for (const cell of wrong) {
      const old = map[cell];
      for (const next of shuffle([...new Set(beside(cell, n).filter(k => map[k] >= 0 && map[k] !== old && (!layer || layer[k] === layer[cell])).map(k => map[k]))])) {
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
// The shortest way between two cats of one bed.
function together(n, [from, to], busy) {
  const before = new Map([[from, -1]]), queue = [from], list = [];
  for (const i of queue) { if (i === to) break; for (const k of shuffle(beside(i, n))) if (!before.has(k) && !busy.has(k)) { before.set(k, i); queue.push(k); } }
  if (!before.has(to)) return null;
  for (let i = to; i >= 0; i = before.get(i)) list.push(i);
  return list;
}

// ---------- What lies on it ----------
// Everything of one kind that would be true here, as [thing, does it still fit these cats?, where].
const offers = {
  cactus: p => free(p).map(i => [i, cats => !cats.includes(i), i]),
  stenen: p => free(p).flatMap(i => { const near = eight(i, p.n), count = among(p.all, near); return count ? [[[i, count], cats => among(cats, near) === count, i]] : []; }),
  kommen: p => free(p).flatMap(i => { const near = round(i, p); return near.length > 1 && among(p.all, near) === 1 ? [[i, cats => among(cats, near) === 1, i]] : []; }),
  // A knight or a sun that sees nobody tells a lot, so there are only a few of those.
  paarden: p => free(p).flatMap(i => counted(p, i, knights(i, p.n))),
  zonnen: p => free(p).flatMap(i => counted(p, i, slants(i, p.n))),
  wijzers: p => free(p).flatMap(i => [0, 1, 2, 3, 4, 5, 6, 7].flatMap(way => { const there = ray(i, way, p.n).filter(k => p.regions[k] !== '.'); return there.length > 1 && among(p.all, there) ? [[[i, way], cats => among(cats, there) > 0, i]] : []; })),
  muizen: p => free(p).map(i => { const mouse = [i, Math.min(...p.all.map(cat => steps(i, cat, p.n)))]; return [mouse, cats => honest(mouse, cats, p.n), i]; }),
  draden(p) {
    const {n} = p, no = taken(p), list = [];
    for (let k = 0; k < 240; k++) {
      // It hangs from left to right or from top to bottom, with a bend now and then.
      const long = between(3, n > 7 ? 6 : 5), down = roll() < .5, wire = [pick(squares(n))];
      while (wire.length < long) {
        const at = wire.at(-1), r = Math.floor(at / n), c = at % n, side = pick([-1, 0, 0, 1]), next = down ? [r + 1, c + side] : [r + side, c + 1];
        if (next[0] < 0 || next[1] < 0 || next[0] >= n || next[1] >= n) break;
        wire.push(next[0] * n + next[1]);
      }
      if (wire.length < 3 || wire.some(i => no.has(i)) || among(p.all, wire) !== 1) continue;
      list.push([wire, cats => among(cats, wire) === 1, wire]);
    }
    return list;
  },
  beelden(p) {
    const {n} = p, no = taken(p), list = [];
    for (let k = 0; k < 260; k++) {
      // Stars with some sky between them, the next one never far from the last.
      const many = between(4, 6), stars = [pick(squares(n))];
      for (let tries = 0; stars.length < many && tries < 40; tries++) {
        const next = pick(squares(n)), far = steps(stars.at(-1), next, n);
        if (far >= 1 && far <= 2 && !stars.includes(next) && stars.slice(0, -1).every(star => steps(star, next, n) > 1)) stars.push(next);
      }
      if (stars.length < many || stars.some(i => no.has(i)) || crosses(stars, stars, n)) continue;
      const count = among(p.all, stars);
      if (count && count < 5) list.push([[count, stars], cats => among(cats, stars) === count, stars]);
    }
    return list;
  },
  hekken(p) {
    const {n} = p, list = [];
    for (let k = 0; k < 200; k++) {
      const high = between(2, 4), wide = between(2, 4), top = between(0, n - high), left = between(0, n - wide);
      if (high * wide > 12) continue;
      const cells = squares(n).filter(i => { const r = Math.floor(i / n), c = i % n; return r >= top && r < top + high && c >= left && c < left + wide; });
      if (cells.some(i => p.regions[i] === '.')) continue;
      const count = among(p.all, cells);
      // An empty fence is less fun, so not too many of those.
      if (count < 4 && (count || roll() < .12)) list.push([[count, cells], cats => among(cats, cells) === count, cells]);
    }
    return list;
  }
};
// Do two lines from square to square cross? One line: does it cross itself?
export function crosses(a, b, n) {
  const at = i => [i % n, Math.floor(i / n)], parts = list => list.slice(1).map((to, k) => [at(list[k]), at(to)]), side = ([x, y], [u, v], [p, q]) => Math.sign((u - x) * (q - y) - (v - y) * (p - x));
  const one = parts(a), two = a === b ? one : parts(b);
  return one.some(([p, q], i) => two.some(([u, v], k) => !(a === b && Math.abs(i - k) < 2) && side(p, q, u) * side(p, q, v) <= 0 && side(u, v, p) * side(u, v, q) <= 0 && (side(p, q, u) || side(p, q, v) || Math.max(Math.min(p[0], q[0]), Math.min(u[0], v[0])) <= Math.min(Math.max(p[0], q[0]), Math.max(u[0], v[0])) && Math.max(Math.min(p[1], q[1]), Math.min(u[1], v[1])) <= Math.min(Math.max(p[1], q[1]), Math.max(u[1], v[1])))));
}
const counted = (p, i, cells) => { const near = cells.filter(k => p.regions[k] !== '.'), count = among(p.all, near); return near.length > 2 && count < 6 && (count || roll() < .12) ? [[[i, count], cats => among(cats, near) === count, i]] : []; };
const among = (cats, cells) => { let count = 0; for (const cat of cats) if (cells.includes(cat)) count++; return count; };
const free = p => { const no = taken(p), busy = new Set([...p.all, ...(p.draden || []).flat(), ...(p.beelden || []).flatMap(([, stars]) => stars)]); return squares(p.n).filter(i => !busy.has(i) && !no.has(i)); };
export const pieces = Object.keys(offers);
const least = {cactus: 3, stenen: 2, kommen: 2, paarden: 2, zonnen: 2, wijzers: 3, muizen: 2, draden: 3, beelden: 2, hekken: 2}, most = {cactus: 8, stenen: 5, kommen: 5, paarden: 5, zonnen: 5, wijzers: 7, muizen: 5, draden: 6, beelden: 4, hekken: 4};
// Lays things on the board until only the solution fits, the most useful ones first but never quite the same.
function lay(p, kinds, found, more = 0) {
  const chosen = [];
  let left = found;
  const far = (where, other) => { const a = [where].flat(), b = [other].flat(); return a.every(i => b.every(k => steps(i, k, p.n) >= (a.length > 1 || b.length > 1 ? 1 : 2))); };
  const many = kind => chosen.filter(item => item[3] === kind).length, line = kind => kind === 'draden' || kind === 'beelden';
  for (;;) {
    if (left.length <= 1 && solve(p, 2).length === 1) { if (kinds.every(kind => many(kind) >= least[kind])) break; }
    const open = kinds.filter(kind => many(kind) < (kinds.length > 1 ? Math.max(least[kind], most[kind] - 2) : most[kind]) + more), short = open.filter(kind => many(kind) < least[kind]);
    if (!open.length) return false;
    const kind = pick(short.length ? short : open), good = shuffle(offers[kind](p).filter(item => chosen.every(other => far(item[2], other[2]) && !(line(kind) && line(other[3]) && crosses(item[2], other[2], p.n))))).slice(0, 26);
    if (!good.length) return false;
    const item = good.map(offer => [left.filter(offer[1]).length + roll() * left.length * .3, offer]).sort((a, b) => a[0] - b[0])[0][1];
    chosen.push([...item, kind]);
    (p[kind] ||= []).push(item[0]);
    left = solve(p, 60);
  }
  return true;
}
// A board that asks too much gets some more on it: the things that take away the most squares that are still open.
function ease(p, kinds, high) {
  const kind = kinds.find(name => ['cactus', 'stenen', 'kommen', 'wijzers', 'muizen', 'paarden', 'zonnen'].includes(name));
  for (let extra = 0; kind && extra < 7; extra++) {
    const now = think(p);
    if (!now.used.stel && now.score <= high) return;
    const good = shuffle(offers[kind](p).filter(item => p[kind].every(other => steps([other].flat()[0], item[2], p.n) > 1))).slice(0, 9).map(item => [think({...p, [kind]: [...p[kind], item[0]]}).score, item[0]]).sort((a, b) => a[0] - b[0]);
    if (!good.length) return;
    p[kind].push(good[Math.min(good.length - 1, Math.floor(roll() * 3))][1]);
  }
}
// Leaves out what you do not need, as long as enough is left to look like something.
function prune(p, kinds) {
  for (const kind of kinds) for (const thing of shuffle(p[kind])) {
    if (p[kind].length <= least[kind]) break;
    const rest = p[kind].filter(other => other !== thing), before = p[kind];
    p[kind] = rest;
    if (solve(p, 2).length !== 1) p[kind] = before;
  }
}

// ---------- One level ----------
// n, kinds, style, shape (a board that is not square), picture (beds that make a drawing), loose: how many solutions the
// colours alone may leave. Gives nothing when this try did not work out.
export function attempt({n, kinds = [], style = 'vlek', shape, picture, loose = 40, moves, sight = 3, sleepers = 1, high = 0}) {
  const on = name => kinds.includes(name), art = picture && pictures[picture], form = typeof boards[shape] === 'function' ? boards[shape](n) : boards[shape];
  if (art) n = art.map.length;
  if (form) n = form.length;
  const drawn = (art?.map || form)?.join(''), gone = new Set(drawn ? squares(n).filter(i => drawn[i] === '.') : []), rules = {gone, spiegel: on('spiegel'), dubbel: on('dubbel'), ruzie: on('ruzie'), rondom: on('rondom')};
  const p = {n, regions: '', solution: []};
  for (const name of ['spiegel', 'dubbel', 'ruzie', 'leeg', 'rondom', 'stukken']) if (on(name)) p[name] = true;
  if (gone.size) p.gaten = [...gone];
  const clues = kinds.flatMap(kind => offers[kind] ? [kind] : kind === 'leugens' ? ['muizen'] : []), strict = ['tegels', 'spiraal', 'slinger', 'kronkel', 'draai', 'vlinder'].includes(style) && !art;
  let map, layer = null;
  if (style === 'vlinder' && !art) {
    // Here the beds come first.
    map = butterfly(n);
    if (!map) return null;
    p.regions = letters(map);
    const found = solve(p, 60);
    if (!found.length) return null;
    p.solution = pick(found);
  } else {
    if (art) {
      // Every part of the drawing gets as many beds as there are cats in it.
      layer = new Array(n * n).fill(-1);
      let part = 0;
      for (const i of squares(n)) { if (layer[i] >= 0 || gone.has(i)) continue; const queue = [i]; layer[i] = part; for (const k of queue) for (const m of beside(k, n)) if (layer[m] < 0 && drawn[m] === drawn[k]) { layer[m] = part; queue.push(m); } part++; }
      for (let turn = 0; ; turn++) { if (turn > 400) return null; const list = cats(n, rules, 4); if (list && new Set(list.map(i => layer[i])).size === part) { p.solution = list; break; } }
    } else p.solution = cats(n, {...rules, spiegel: rules.spiegel || style === 'draai'});
    if (!p.solution) return null;
    let homes = p.solution.map(cell => [cell]);
    if (p.dubbel) {
      // Two by two, the ones that are closest first.
      const rest = shuffle(p.solution), busy = new Set([...p.solution, ...gone]);
      homes = [];
      while (rest.length) {
        const one = rest.pop(), near = rest.map((cell, i) => [steps(one, cell, n) + roll() * 1.4, i]).filter(([, i]) => !layer || layer[rest[i]] === layer[one]).sort((a, b) => a[0] - b[0])[0];
        if (!near) return null;
        const two = rest.splice(near[1], 1)[0];
        busy.delete(two);
        const way = together(n, [one, two], busy);
        if (!way || layer && way.some(i => layer[i] !== layer[one])) return null;
        way.forEach(cell => busy.add(cell));
        homes.push(way);
      }
    }
    // One bed more than there are cats.
    if (p.leeg) homes.push([pick(squares(n).filter(i => !gone.has(i) && !p.solution.includes(i)))]);
    // Colours in two places: some more pieces, and afterwards each goes with a bed that does not lie next to it.
    if (p.stukken) { const busy = new Set([...homes.flat(), ...gone]); for (const i of shuffle(squares(n).filter(i => !busy.has(i))).slice(0, pick([1, 2, 2, 3]))) homes.push([i]); }
    if (style === 'draai' && !art) { const at = new Map(homes.map((cells, bed) => [cells[0], bed])), twin = homes.map(cells => at.get(across(cells[0], n))); map = grow(n, homes, {twin}); }
    else if (strict) { if (p.dubbel || p.leeg || p.stukken || gone.size) return null; map = style === 'tegels' ? tiles(n, homes) : cutPath(n, homes, style); }
    else map = grow(n, homes, {style, gone, layer});
    if (!map) return null;
  }
  let join = map => map;
  if (p.stukken) {
    const many = p.solution.length, partner = [], used = new Set();
    for (let extra = many; map.includes(extra); extra++) {
      const near = new Set(map.flatMap((bed, i) => bed === extra ? beside(i, n).map(k => map[k]) : [])), options = Array.from({length: many}, (_, bed) => bed).filter(bed => !near.has(bed) && !used.has(bed) && (!layer || layer[map.indexOf(bed)] !== layer[map.indexOf(extra)]));
      if (!options.length || map.filter(bed => bed === extra).length < 2) return null;
      partner[extra] = pick(options); used.add(partner[extra]);
    }
    join = map => map.map(bed => partner[bed] ?? bed);
  }
  // Beds of one square give themselves away.
  const sizes = () => { const list = []; for (const bed of map) if (bed >= 0) list[bed] = (list[bed] || 0) + 1; return list; };
  p.all = [...p.solution];
  if (on('slapers')) { p.slapers = shuffle(p.solution).slice(0, sleepers); p.solution = p.solution.filter(i => !p.slapers.includes(i)); }
  const found = strict ? (p.regions = letters(map), solve(p, clues.length ? 60 : 2)) : tighten(p, map, clues.length ? loose : 1, layer, moves ?? (style === 'vlek' || p.dubbel ? 260 : 60), join);
  if (!found || !clues.length && found.length !== 1 || clues.length && found.length < 2) return null;
  const lonely = sizes().filter(size => size < 2).length;
  if (lonely > (n < 7 || clues.length ? 1 : 0)) return null;
  // What you are told has to matter.
  if (p.spiegel && !clues.length && solve({...p, spiegel: false}, 2).length < 2) return null;
  if (p.ruzie && !clues.length && solve({...p, ruzie: false}, 2).length < 2) return null;
  if (p.rondom && !clues.length && solve({...p, rondom: false}, 2).length < 2) return null;
  // Two pieces of one colour may not have grown together.
  if (p.stukken && squares(n).some(i => map[i] >= 0 && beside(i, n).some(k => map[k] !== map[i] && p.regions[k] === p.regions[i]))) return null;
  if (p.slapers && !clues.length && solve({...p, slapers: undefined}, 2).length < 2) return null;
  if (clues.length) { if (!lay(p, clues, found, p.dubbel ? 4 : 0)) return null; prune(p, clues); if (high) ease(p, clues, high); }
  if (on('leugens')) {
    // One of the mice starts to lie: another number, that could have been true somewhere else.
    while (p.muizen.length < 4) { const extra = pick(offers.muizen(p).filter(([, , i]) => p.muizen.every(([k]) => steps(i, k, n) > 1))); if (!extra) return null; p.muizen.push(extra[0]); }
    const liar = Math.floor(roll() * p.muizen.length), real = p.muizen[liar][1];
    p.muizen = p.muizen.map((mouse, i) => i === liar ? [mouse[0], pick([1, 2, 3].filter(far => far !== real))] : mouse);
    p.leugen = liar;
    if (solve(p, 2).length !== 1) return null;
  }
  if (on('mist')) {
    // The clear spots that help the most, as few as possible.
    p.mist = [];
    for (let k = 0; k < sight; k++) {
      let best = null;
      for (const i of shuffle(squares(n).filter(i => !gone.has(i) && !p.mist.includes(i))).slice(0, 16)) { const seen = [...new Set([...p.mist, i, ...lifted(i, n)])], value = think({...p, mist: seen}).remaining * 10 + seen.length; if (!best || value < best.value) best = {value, seen}; }
      p.mist = best.seen.sort((a, b) => a - b);
      if (best.value < 1000 && !think(p).remaining) break;
    }
    if (p.mist.length > n * n * .55) return null;
  }
  for (const name of ['grijs', 'lampen', 'molen']) if (on(name)) p[name] = true;
  const idea = think(p);
  if (idea.remaining) return null;
  delete p.all;
  for (const kind of pieces) if (p[kind]) p[kind].sort((a, b) => [a].flat(2)[0] - [b].flat(2)[0]);
  if (p.leugen !== undefined) p.leugen = p.muizen.findIndex(mouse => !honest(mouse, [...p.solution, ...p.slapers || []], n));
  return {...p, style: art ? undefined : style, shape, picture, score: idea.score, used: idea.used, opening: idea.opening, chain: idea.chain};
}
export {bedsOf, solve, think};
