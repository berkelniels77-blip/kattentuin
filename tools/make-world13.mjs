// Generator for world 13 "Kattenkunst" (levels 601–650). Runs in a browser page served from the repository root.
// Every level uses the normal rules and existing clue kinds; the theme is in the shape of the areas or the clue kind.
// A candidate is kept only if the independent solver (level-audit.mjs) proves it UNIQUE and the logic model of the
// game (solver.mjs) solves it without guessing (remaining 0). Per level the hardest such candidate wins.
import {auditPuzzle, countSolutions} from './level-audit.mjs';
import {logicProfile, nearby} from '../solver.mjs';

export const themes = [
  {id: 'spiraal', name: 'Spiraal', n: 10, regions: 'spiral', clues: ['forbidden', 'number']},
  {id: 'slinger', name: 'Slingerpad', n: 10, regions: 'snake', clues: ['forbidden', 'link']},
  {id: 'spiegel', name: 'Spiegeltuin', n: 11, regions: 'mirror', clues: ['forbidden', 'number']},
  {id: 'getallen', name: 'Getallenjacht', n: 10, regions: 'random', clues: ['number']},
  {id: 'trappen', name: 'Trappenhuis', n: 11, regions: 'stairs', clues: ['forbidden', 'diagonal']},
  {id: 'diagonaal', name: 'Diagonaaldans', n: 10, regions: 'random', clues: ['diagonal']},
  {id: 'koppels', name: 'Kattenkoppels', n: 11, regions: 'random', clues: ['link']},
  {id: 'draaikolk', name: 'Draaikolk', n: 11, regions: 'spiral', clues: ['forbidden', 'number']},
  {id: 'zones', name: 'Schatkaart', n: 11, regions: 'random', clues: ['zone']},
  {id: 'mix', name: 'Grote finale', n: 11, regions: 'spiral', clues: ['number', 'diagonal', 'link', 'zone']}
];

let seed = 1;
const rnd = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
const pick = list => list[Math.floor(rnd() * list.length)];
const shuffle = list => { for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; } return list; };

// One cat per row and column, never touching: a random permutation with |p[r]-p[r+1]| > 1.
function placeCats(n, symmetric) {
  for (let tries = 0; tries < 20000; tries++) {
    const cols = new Array(n).fill(-1), used = new Set();
    let ok = true;
    for (let r = 0; r < n && ok; r++) {
      if (cols[r] >= 0) continue;
      const options = [];
      for (let c = 0; c < n; c++) {
        if (used.has(c) || (r > 0 && Math.abs(cols[r - 1] - c) < 2)) continue;
        if (symmetric) {
          const r2 = n - 1 - r, c2 = n - 1 - c;
          if (r2 === r ? c2 !== c : (used.has(c2) || c2 === c)) continue;
          if (r2 === r + 1 && Math.abs(c2 - c) < 2) continue;
        }
        options.push(c);
      }
      if (!options.length) { ok = false; break; }
      const c = pick(options);
      cols[r] = c; used.add(c);
      if (symmetric && n - 1 - r !== r) { cols[n - 1 - r] = n - 1 - c; used.add(n - 1 - c); }
    }
    if (!ok) continue;
    if (cols.every((c, r) => r === 0 || Math.abs(c - cols[r - 1]) > 1)) return cols.map((c, r) => r * n + c);
  }
  return null;
}

// Paths through every cell; cutting a path between consecutive cats gives connected areas with one cat each.
function path(kind, n) {
  const cells = [];
  if (kind === 'spiral') {
    let top = 0, bottom = n - 1, left = 0, right = n - 1;
    while (top <= bottom && left <= right) {
      for (let c = left; c <= right; c++) cells.push(top * n + c);
      for (let r = top + 1; r <= bottom; r++) cells.push(r * n + right);
      if (top < bottom) for (let c = right - 1; c >= left; c--) cells.push(bottom * n + c);
      if (left < right) for (let r = bottom - 1; r > top; r--) cells.push(r * n + left);
      top++; bottom--; left++; right--;
    }
  } else if (kind === 'snake') {
    for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) cells.push(r * n + (r % 2 ? n - 1 - k : k));
  } else if (kind === 'columns') {
    for (let c = 0; c < n; c++) for (let k = 0; k < n; k++) cells.push((c % 2 ? n - 1 - k : k) * n + c);
  } else if (kind === 'stairs') {
    // Two-row bands walked column by column in a zigzag (odd n, so every band ends on its bottom row).
    for (let band = 0, b = 0; band < n; band += 2, b++) {
      for (let k = 0; k < n; k++) {
        const c = b % 2 ? n - 1 - k : k;
        for (const r of k % 2 ? [band + 1, band] : [band, band + 1]) if (r < n) cells.push(r * n + c);
      }
    }
  }
  return cells;
}
function cutPath(cells, cats, n) {
  const catSet = new Set(cats), regions = new Array(n * n);
  const positions = cells.map((cell, i) => (catSet.has(cell) ? i : -1)).filter(i => i >= 0);
  let start = 0;
  positions.forEach((pos, k) => {
    const next = positions[k + 1];
    const end = next === undefined ? cells.length : pos + 1 + Math.floor(rnd() * (next - pos));
    for (let i = start; i < end; i++) regions[cells[i]] = k;
    start = end;
  });
  return regions;
}

// Random areas grown from the cats; with `mirror` every cell and its 180° twin grow together.
function grow(cats, n, mirror) {
  const regions = new Array(n * n).fill(-1), twin = c => n * n - 1 - c;
  const catIndex = new Map(cats.map((c, k) => [c, k]));
  cats.forEach((c, k) => { regions[c] = k; });
  const sides = c => [c - n, c + n, c % n ? c - 1 : -1, c % n < n - 1 ? c + 1 : -1].filter(d => d >= 0 && d < n * n);
  for (let guard = 0; regions.includes(-1) && guard < n * n * 50; guard++) {
    const k = Math.floor(rnd() * cats.length);
    const own = regions.map((r, c) => (r === k ? c : -1)).filter(c => c >= 0);
    const frontier = [...new Set(own.flatMap(sides))].filter(c => regions[c] === -1);
    if (!frontier.length) continue;
    const c = pick(frontier);
    if (mirror) {
      const t = twin(c), kt = catIndex.get(twin(cats[k]));
      if (t === c ? kt !== k : regions[t] !== -1) continue;
      regions[t] = kt;
    }
    regions[c] = k;
  }
  return regions.includes(-1) ? null : regions;
}

function lineCells(n, start, step, length) { return Array.from({length}, (_, i) => start + i * step); }
function clueOptions(kind, n, solution) {
  const cats = new Set(solution), count = cells => cells.filter(c => cats.has(c)).length, out = [];
  if (kind === 'forbidden') for (let c = 0; c < n * n; c++) if (!cats.has(c)) out.push({kind, cells: [c], count: 0});
  if (kind === 'number') for (let c = 0; c < n * n; c++) {
    if (cats.has(c)) continue;
    const cells = nearby(c, n);
    out.push({kind, cells, count: count(cells), center: c});
  }
  if (kind === 'diagonal') for (let d = 4; d <= 2 * n - 6; d++) {
    const down = [], up = [];
    for (let r = 0; r < n; r++) {
      const c1 = d - r; if (c1 >= 0 && c1 < n) up.push(r * n + c1);
      const c2 = r - (d - n + 1); if (c2 >= 0 && c2 < n) down.push(r * n + c2);
    }
    for (const cells of [up, down]) if (cells.length >= 4) out.push({kind, cells, count: count(cells)});
  }
  if (kind === 'link') for (let i = 0; i < 400; i++) {
    const a = pick(solution), b = Math.floor(rnd() * n * n);
    if (!cats.has(b) && Math.abs(a % n - b % n) + Math.abs(Math.floor(a / n) - Math.floor(b / n)) > 2) out.push({kind, cells: rnd() < .5 ? [a, b] : [b, a], count: 1});
  }
  if (kind === 'zone') for (let i = 0; i < 300; i++) {
    const h = 2 + Math.floor(rnd() * 3), w = 2 + Math.floor(rnd() * 3);
    const r0 = Math.floor(rnd() * (n - h + 1)), c0 = Math.floor(rnd() * (n - w + 1)), cells = [];
    for (let r = r0; r < r0 + h; r++) for (let c = c0; c < c0 + w; c++) cells.push(r * n + c);
    out.push({kind, cells, count: count(cells)});
  }
  return out;
}

export const why = {};
const miss = reason => { why[reason] = (why[reason] || 0) + 1; return null; };
const encode = regions => regions.map(r => r.toString(36)).join('');
const sidesOf = (c, n) => [c - n, c + n, c % n ? c - 1 : -1, c % n < n - 1 ? c + 1 : -1].filter(d => d >= 0 && d < n * n);
function connectedWithout(regions, n, cell) {
  const id = regions[cell], cells = [];
  for (let i = 0; i < regions.length; i++) if (regions[i] === id && i !== cell) cells.push(i);
  if (!cells.length) return false;
  const seen = new Set([cells[0]]), stack = [cells[0]];
  while (stack.length) for (const d of sidesOf(stack.pop(), n)) if (d !== cell && regions[d] === id && !seen.has(d)) { seen.add(d); stack.push(d); }
  return seen.size === cells.length;
}
function asPuzzle(n, regions, cats, clues = []) {
  const map = new Map();
  for (const r of regions) if (!map.has(r)) map.set(r, map.size);
  return {n, regions: encode(regions.map(r => map.get(r))), quota: 1, clues, solution: [...cats].sort((a, b) => a - b)};
}
const solutions = (puzzle, limit = 60) => countSolutions(puzzle, limit).length;

// Changes the areas step by step (cats stay put) while that does not add solutions, until `goal` is reached.
function climb(theme, cats, goal) {
  const {n} = theme, mirror = theme.regions === 'mirror', catSet = new Set(cats), twin = c => n * n - 1 - c;
  let regions, cells, positions, cuts;
  if (theme.regions === 'random' || mirror) {
    regions = grow(cats, n, mirror);
    if (!regions) return null;
  } else {
    cells = path(theme.regions, n);
    positions = cells.map((cell, i) => (catSet.has(cell) ? i : -1)).filter(i => i >= 0);
    cuts = positions.slice(0, -1).map((pos, k) => pos + 1 + Math.floor(rnd() * (positions[k + 1] - pos)));
  }
  const fromCuts = () => {
    const out = new Array(n * n);
    let k = 0;
    cells.forEach((cell, i) => { while (k < cuts.length && i >= cuts[k]) k++; out[cell] = k; });
    return out;
  };
  if (cuts) regions = fromCuts();
  let score = solutions(asPuzzle(n, regions, cats));
  for (let step = 0; step < 400 && score > goal; step++) {
    let next, nextCuts;
    if (cuts) {
      const k = Math.floor(rnd() * cuts.length);
      nextCuts = cuts.slice();
      nextCuts[k] = positions[k] + 1 + Math.floor(rnd() * (positions[k + 1] - positions[k]));
      const saved = cuts; cuts = nextCuts; next = fromCuts(); cuts = saved;
    } else {
      const c = Math.floor(rnd() * n * n);
      if (catSet.has(c)) continue;
      const targets = sidesOf(c, n).map(d => regions[d]).filter(r => r !== regions[c]);
      if (!targets.length || !connectedWithout(regions, n, c)) continue;
      next = regions.slice();
      next[c] = pick(targets);
      if (mirror) {
        const t = twin(c);
        if (t === c || catSet.has(t)) continue;
        const kt = regions[cats.find(x => x === twin(cats.find(y => regions[y] === next[c])))];
        if (kt === undefined || !connectedWithout(next, n, t)) continue;
        next[t] = kt;
      }
    }
    const value = solutions(asPuzzle(n, next, cats));
    if (value && value <= score) { score = value; regions = next; if (nextCuts) cuts = nextCuts; }
  }
  return {regions, score};
}

function candidate(theme) {
  const {n} = theme, mirror = theme.regions === 'mirror';
  const cats = placeCats(n, mirror);
  if (!cats) return miss('cats');
  // Clue themes stop a little before unique, so their clues are needed; other themes aim for unique areas.
  const clueTheme = !theme.clues.includes('forbidden');
  const goal = clueTheme ? 2 + Math.floor(rnd() * 2) : 1;
  const climbed = climb(theme, cats, goal);
  if (!climbed) return miss('regions');
  const puzzle = asPuzzle(n, climbed.regions, cats);
  const pool = shuffle(theme.clues.flatMap(kind => clueOptions(kind, n, puzzle.solution)));
  for (let step = 0; step < 6; step++) {
    const problems = auditPuzzle(puzzle);
    if (!problems.length) {
      if (clueTheme && !puzzle.clues.length) return miss('noclue');
      const logic = logicProfile(puzzle);
      if (logic.remaining) return miss('guess');
      const {steps, ...kept} = logic;
      return {...puzzle, logic: kept};
    }
    if (!problems[0].startsWith('MULTIPLE')) return miss(problems[0]);
    // Add the clue that rules out the most other solutions, among clues the second solution breaks.
    const other = new Set(countSolutions(puzzle, 2)[1]);
    const breaks = pool.filter(clue => clue.cells.filter(c => other.has(c)).length !== clue.count).slice(0, 12);
    if (!breaks.length) return miss('pool');
    let chosen, fewest = Infinity;
    for (const clue of breaks) {
      const left = solutions({...puzzle, clues: [...puzzle.clues, clue]}, 40);
      if (left < fewest) { fewest = left; chosen = clue; }
    }
    pool.splice(pool.indexOf(chosen), 1);
    puzzle.clues.push(chosen);
  }
  return miss('clues');
}

// Builds one level: the hardest logically solvable candidate found within `ms` milliseconds.
export function makeLevel(theme, id, ms = 4000, startSeed = id * 7919) {
  seed = startSeed;
  let best = null, tried = 0;
  const until = performance.now() + ms;
  while (performance.now() < until) {
    tried++;
    const found = candidate(theme);
    if (found && found.clues.length <= 4 && (!best || found.logic.rating > best.logic.rating)) best = found;
  }
  return best && {id, world: 13, theme: theme.name, ...best, tried};
}
