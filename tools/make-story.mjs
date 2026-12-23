// Makes the puzzles of the story (verhaal/puzzels.mjs): node tools/make-story.mjs
// Every puzzle has one solution and can be solved without guessing (solver.mjs). On top of that each part of the story
// has something of its own on the board; that never takes anything away from what you can work out:
//   roet       black paw prints: Roetsnor walked here, so there is no cat for sure
//   kruimels   under exactly one of these squares with crumbs lies a cat
//   sneeuw     snowed under: the first tap wipes the snow away
//   donker     dark: you only see the colours near your finger and around the cats you found
//   ketting    chained: every cat you find breaks two of them
import {writeFileSync} from 'node:fs';
import {logicProfile, solvePuzzle} from '../solver.mjs';

let seed = 1;
const roll = () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const pick = list => list[Math.floor(roll() * list.length)];
const shuffle = list => { const all = [...list]; for (let i = all.length - 1; i > 0; i--) { const j = Math.floor(roll() * (i + 1)); [all[i], all[j]] = [all[j], all[i]]; } return all; };
const around = (i, n) => [i % n ? i - 1 : -1, i % n < n - 1 ? i + 1 : -1, i - n, i + n < n * n ? i + n : -1].filter(k => k >= 0);

function cats(n) {
  for (;;) {
    const cols = shuffle(Array.from({length: n}, (_, i) => i));
    if (cols.every((c, r) => !r || Math.abs(c - cols[r - 1]) > 1)) return cols.map((c, r) => r * n + c);
  }
}
function beds(n, solution) {
  const map = new Array(n * n).fill(-1), weight = solution.map(() => .25 + roll() ** 2 * 1.6);
  solution.forEach((cell, bed) => { map[cell] = bed; });
  for (let left = n * n - n; left;) {
    const edge = [];
    map.forEach((bed, i) => { if (bed >= 0) for (const k of around(i, n)) if (map[k] < 0) edge.push([k, bed, weight[bed]]); });
    let total = roll() * edge.reduce((sum, item) => sum + item[2], 0);
    const [cell, bed] = edge.find(item => (total -= item[2]) <= 0) || edge[0];
    map[cell] = bed; left--;
  }
  return map;
}
const whole = (map, n, bed) => { const all = map.flatMap((b, i) => b === bed ? [i] : []), seen = new Set([all[0]]), queue = [all[0]]; for (const i of queue) for (const k of around(i, n)) if (map[k] === bed && !seen.has(k)) { seen.add(k); queue.push(k); } return seen.size === all.length; };
const puzzle = (n, map, solution) => ({n, quota: 1, clues: [], regions: map.map(bed => bed.toString(36)).join(''), solution});

// Moves the borders of the beds until only one solution is left.
function unique(n) {
  const solution = cats(n), map = beds(n, solution);
  for (let tries = 0; tries < 400; tries++) {
    const found = solvePuzzle(puzzle(n, map, solution), 2);
    if (found.count === 1) return puzzle(n, map, solution);
    const other = found.solutions.find(list => list.some(cell => !solution.includes(cell))), wrong = shuffle(other.filter(cell => !solution.includes(cell)));
    let moved = false;
    for (const cell of wrong) {
      const old = map[cell];
      for (const next of shuffle([...new Set(around(cell, n).map(k => map[k]).filter(bed => bed !== old))])) {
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
function make(n, low, high) {
  let best = null;
  for (let tries = 0; tries < 6000; tries++) {
    const found = unique(n);
    if (!found) continue;
    const {rating, remaining} = logicProfile(found), sizes = [...Array(n)].map((_, bed) => found.regions.split(bed.toString(36)).length - 1);
    // Not too many beds of one square: those give themselves away.
    if (remaining || sizes.filter(size => size < 2).length > (n < 7 ? 1 : 0)) continue;
    const off = rating < low ? low - rating : rating > high ? rating - high : 0;
    if (!best || off < best.off) best = {off, rating, found};
    if (!off) break;
  }
  return {...best.found, rating: best.rating};
}

// ---------- What lies on the board ----------
const extras = {
  roet(p, count) { return shuffle(all(p).filter(i => !p.solution.includes(i))).slice(0, count); },
  kruimels(p, sets) {
    // Next to each other in a trail, with one cat under it.
    return Array.from({length: sets}, (_, k) => { const home = p.solution[Math.floor((k + .5) * p.n / sets)], other = shuffle(all(p).filter(i => !p.solution.includes(i) && Math.hypot(i % p.n - home % p.n, Math.floor(i / p.n) - Math.floor(home / p.n)) < 3)); return [home, ...other.slice(0, 2)].sort((a, b) => a - b); });
  },
  sneeuw(p, count) { return shuffle(all(p)).slice(0, count).sort((a, b) => a - b); },
  ketting(p) { return shuffle([...shuffle(p.solution).slice(0, 2), ...extras.roet(p, 4)]); }
};
const all = p => Array.from({length: p.n ** 2}, (_, i) => i);
const plan = [
  // [name, size, lowest and highest difficulty, what lies on the board]
  ['1-1', 5, 55, 66, {roet: 6}], ['1-2', 5, 66, 76, {roet: 5}], ['1-3', 6, 85, 105, {roet: 7}], ['1-4', 6, 110, 128, {roet: 6}],
  ['1-5-dak', 6, 115, 135, {sneeuw: 10, kruimels: 1}], ['1-6-dak', 6, 130, 150, {sneeuw: 11, kruimels: 1}], ['1-7-dak', 7, 140, 160, {sneeuw: 14, kruimels: 1}], ['1-8-dak', 7, 150, 170, {sneeuw: 15, kruimels: 1}], ['1-9-dak', 7, 160, 185, {sneeuw: 16, kruimels: 1}],
  ['1-5-kelder', 6, 115, 135, {donker: 1, kruimels: 1}], ['1-6-kelder', 6, 130, 150, {donker: 1, kruimels: 1}], ['1-7-kelder', 7, 135, 155, {donker: 1, kruimels: 1}], ['1-8-kelder', 7, 145, 165, {donker: 1, kruimels: 1}], ['1-9-kelder', 7, 155, 180, {donker: 1, kruimels: 1}],
  ['1-baas', 7, 150, 175, {}],
  ['2-1', 7, 150, 170, {}], ['2-2', 7, 165, 185, {}], ['2-3', 8, 190, 215, {}], ['2-4', 8, 210, 235, {}],
  ['2-5', 7, 160, 180, {ketting: 1}], ['2-6', 8, 200, 220, {ketting: 1}], ['2-7', 8, 215, 235, {ketting: 1}], ['2-8', 8, 230, 255, {ketting: 1}], ['2-9', 8, 250, 285, {ketting: 1}],
  ['2-baas-1', 7, 150, 175, {}], ['2-baas-2', 7, 165, 185, {}], ['2-baas-3', 8, 200, 225, {}]
];
const lines = [];
for (const [i, [name, n, low, high, wants]] of plan.entries()) {
  seed = 20261228 + i * 7919;
  const {rating, ...p} = make(n, low, high), more = Object.entries(wants).map(([kind, count]) => `, ${kind}: ` + (kind === 'donker' ? 'true' : JSON.stringify(extras[kind](p, count)))).join('');
  lines.push(`  '${name}': {n: ${n}, regions: '${p.regions}', solution: ${JSON.stringify(p.solution)}${more}},   // ${rating}`);
  console.log(name, n, rating);
}
writeFileSync(new URL('../verhaal/puzzels.mjs', import.meta.url), `// The puzzles of the story. Made by tools/make-story.mjs; what the words mean is explained there. Behind each: how hard it is.
export const puzzels = {
${lines.join('\n')}
};
`);
