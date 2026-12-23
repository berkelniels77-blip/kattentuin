// Solves the puzzles of the story, with everything that can be on the board there (verhaal/regels.mjs). answers() finds
// every solution there is; think() does it the way a player does, one step at a time and without guessing.
import {across, clear, honest, perLine, ray, ring, taken, within} from '../verhaal/regels.mjs';

// Every way to put the cats so that they are alone in their row and column and never touch. There are not that many.
const known = new Map();
export function placements(n, each = 1) {
  const key = n + '-' + each;
  if (known.has(key)) return known.get(key);
  const rows = [], list = [], count = new Array(n).fill(0), path = [];
  for (let mask = 1; mask < 2 ** n; mask++) {
    if (mask & mask << 1) continue;
    const cols = [];
    for (let c = 0; c < n; c++) if (mask >> c & 1) cols.push(c);
    if (cols.length === each) rows.push([mask, cols]);
  }
  (function go(r, before) {
    if (r === n) { if (count.every(x => x === each)) list.push(Uint8Array.from(path)); return; }
    for (const [mask, cols] of rows) {
      if (mask & (before | before << 1 | before >> 1) || cols.some(c => count[c] === each)) continue;
      for (const c of cols) { count[c]++; path.push(r * n + c); }
      go(r + 1, mask);
      for (const c of cols) { count[c]--; path.pop(); }
    }
  }(0, 0));
  known.set(key, list);
  return list;
}
// The rules besides rows, columns, touching and colours, as a check on a list of cats.
export function extraRules(p) {
  const {n} = p, no = taken(p), rules = [];
  if (no.size) rules.push(cats => cats.every(cat => !no.has(cat)));
  for (const [from, way] of p.wijzers || []) { const there = new Set(ray(from, way, n)); rules.push(cats => cats.some(cat => there.has(cat))); }
  for (const wire of p.draden || []) { const on = new Set(wire); rules.push(cats => cats.filter(cat => on.has(cat)).length === 1); }
  for (const [count, stars] of p.beelden || []) { const on = new Set(stars); rules.push(cats => cats.filter(cat => on.has(cat)).length === count); }
  if (p.spiegel) rules.push(cats => cats.every(cat => cats.includes(across(cat, n))));
  if (p.muizen) rules.push(p.leugen === undefined ? cats => p.muizen.every(mouse => honest(mouse, cats, n)) : cats => p.muizen.filter(mouse => !honest(mouse, cats, n)).length === 1);
  return rules;
}
export function answers(p, limit = Infinity, from = placements(p.n, perLine(p))) {
  const each = perLine(p), bed = [...p.regions].map(x => parseInt(x, 36)), rules = extraRules(p), found = [], seen = new Uint8Array(36);
  for (const cats of from) {
    seen.fill(0);
    let good = true;
    for (const cat of cats) if (++seen[bed[cat]] > each) { good = false; break; }
    if (!good) continue;
    const list = [...cats];
    if (!rules.every(rule => rule(list))) continue;
    found.push(list);
    if (found.length >= limit) break;
  }
  return found;
}

// What a player can know: only the rows, the columns, the colours in sight and what lies on the board.
export function think(p) {
  const {n} = p, size = n * n, each = perLine(p), state = new Int8Array(size), all = Array.from({length: size}, (_, i) => i);
  const near = all.map(i => all.filter(k => k !== i && Math.abs(Math.floor(i / n) - Math.floor(k / n)) < 2 && Math.abs(i % n - k % n) < 2));
  const lines = [...Array(n).keys()].flatMap(k => [{cells: all.filter(i => Math.floor(i / n) === k), min: each, max: each}, {cells: all.filter(i => i % n === k), min: each, max: each}]);
  const clues = [
    ...(p.wijzers || []).map(([from, way]) => ({cells: ray(from, way, n), min: 1, max: 99})), ...(p.draden || []).map(cells => ({cells, min: 1, max: 1})), ...(p.beelden || []).map(([count, cells]) => ({cells, min: count, max: count}))
  ];
  const mice = (p.muizen || []).map(([from, far]) => ({out: within(from, far, n), there: {cells: ring(from, far, n), min: 1, max: 99}, truth: p.leugen === undefined ? true : null}));
  let groups = [], placed = -1;
  // In the fog you know of a colour that it has at most one cat, and only that it has one when you see its whole border.
  function look() {
    const cats = all.filter(i => state[i] === 1);
    if (cats.length === placed && !(p.mist && placed < 0)) return false;
    placed = cats.length;
    const sight = p.mist ? clear(p, cats) : null, beds = [...new Set(p.regions)].filter(bed => /[0-9a-z]/.test(bed)).map(bed => {
      const cells = all.filter(i => p.regions[i] === bed && (!sight || sight.has(i)));
      const whole = !sight || cells.length > 0 && cells.every(i => [i % n ? i - 1 : -1, i % n < n - 1 ? i + 1 : -1, i - n, i + n < size ? i + n : -1].every(k => k < 0 || sight.has(k)));
      return {cells, min: whole ? each : 0, max: each};
    });
    groups = [...lines, ...beds, ...clues, ...mice.filter(mouse => mouse.truth).map(mouse => mouse.there)];
    return true;
  }
  const lies = (mouse, now) => mouse.out.some(i => now[i] === 1) || mouse.there.cells.every(i => now[i] === -1);
  // Everything that follows straight away. False: this cannot be.
  function follow(now, more = []) {
    const list = more.length ? [...groups, ...more] : groups;
    for (let changed = true; changed;) {
      changed = false;
      let good = true;
      const mark = (i, value) => {
        if (now[i] === value) return;
        if (now[i]) { good = false; return; }
        now[i] = value; changed = true;
        if (p.spiegel) mark(across(i, n), value);
        if (value === 1) for (const k of near[i]) mark(k, -1);
      };
      for (const {cells, min, max} of list) {
        let cats = 0, free = 0;
        for (const i of cells) if (now[i] === 1) cats++; else if (!now[i]) free++;
        if (cats > max || cats + free < min) return false;
        if (!free) continue;
        if (cats === max) for (const i of cells) { if (!now[i]) mark(i, -1); }
        else if (cats + free === min) for (const i of cells) if (!now[i]) mark(i, 1);
        if (!good) return false;
      }
      if (!good) return false;
    }
    // Only one mouse lies, so two at once is impossible.
    return mice.filter(mouse => mouse.truth === null && lies(mouse, now)).length < 2;
  }
  const believe = mouse => { mouse.truth = true; for (const i of mouse.out) if (!state[i]) state[i] = -1; else if (state[i] === 1) throw Error('een muis klopt niet'); placed = -1; look(); };
  const left = () => state.reduce((sum, value) => sum + !value, 0);
  for (const i of taken(p)) state[i] = -1;
  for (const mouse of mice) if (mouse.truth) for (const i of mouse.out) state[i] = -1;
  let probes = 0, deductions = 0, first = null;
  for (;;) {
    look();
    if (!follow(state)) return {remaining: 999, rating: 9999, wrong: true};
    if (look()) continue;
    first ??= left();
    if (!left()) break;
    let step = false;
    if (mice.some(mouse => mouse.truth === null)) {
      for (const mouse of mice) {
        if (mouse.truth !== null) continue;
        const now = state.slice();
        probes++;
        if (mouse.out.some(i => now[i] === 1) || (mouse.out.forEach(i => { now[i] = -1; }), !follow(now, [mouse.there]))) {
          // This one cannot be right, so the others are.
          mouse.truth = false; deductions += 2; step = true;
          for (const other of mice) if (other.truth === null) believe(other);
          break;
        }
      }
      if (!step) for (const mouse of mice) {
        if (mouse.truth !== null) continue;
        const now = state.slice(), others = mice.filter(other => other !== mouse && other.truth === null);
        probes++;
        if (others.some(other => other.out.some(i => now[i] === 1)) || (others.forEach(other => other.out.forEach(i => { now[i] = -1; })), !follow(now, others.map(other => other.there)))) { believe(mouse); deductions += 2; step = true; break; }
      }
      // Two mice who both say there is no cat here: one of them is telling the truth.
      if (!step) for (const i of all) if (!state[i] && mice.filter(mouse => mouse.truth === null && mouse.out.includes(i)).length > 1) { state[i] = -1; step = true; }
      if (step) continue;
    }
    for (const i of all) {
      if (state[i] || probes > 260) continue;
      for (const value of [1, -1]) {
        const now = state.slice();
        now[i] = value;
        if (value === 1) { for (const k of near[i]) if (now[k] === 1) now[i] = -1; else now[k] = -1; }
        if (p.spiegel) now[across(i, n)] = value;
        probes++;
        if ((value === 1 && now[i] !== 1) || !follow(now)) { state[i] = -value; if (p.spiegel) state[across(i, n)] = -value; deductions++; step = true; break; }
      }
      if (step) break;
    }
    if (!step) break;
  }
  const remaining = left();
  return {remaining, probes, deductions, first, cats: all.filter(i => state[i] === 1), rating: first * 2 + deductions * 3 + Math.round(probes / 4) + remaining * 5};
}
