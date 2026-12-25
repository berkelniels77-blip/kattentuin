// node tools/test-levels.mjs — every level of the main game can be solved in one way, without guessing, and none looks like
// another one. The search for solutions here does not use level-solver.mjs, so a mistake in there cannot hide here.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {think} from './level-solver.mjs';
import {intro} from './make-levels.mjs';
import {difference, footprint, total, worldOf, worlds, worldSize} from '../worlds.mjs';
import {levelPalette} from '../palettes.mjs';
import {blank, both, layout, lightsOut, prepare, signs} from '../level-ui.mjs';
import {kindsOf} from '../verhaal/borden.mjs';
import {rules} from '../verhaal/uitleg.mjs';
import {earlier} from '../oud.mjs';
import {replay, runScore} from '../game.js';

const levels = JSON.parse(readFileSync(new URL('../puzzels.json', import.meta.url), 'utf8')).puzzles;
assert.equal(levels.length, total, 'elke wereld heeft ' + worldSize + ' levels');
assert.deepEqual(levels.map(level => level.id), levels.map((_, i) => i + 1), 'de nummers lopen door');

// ---------- One solution ----------
// Bed by bed, with every rule written out again.
function solutions(p, most = 2) {
  const {n} = p, row = i => Math.floor(i / n), col = i => i % n, each = p.dubbel ? 2 : 1, sleeping = p.slapers || [], blocked = new Set([...p.cactus || [], ...p.kommen || [], ...[...p.stenen || [], ...p.paarden || [], ...p.zonnen || [], ...p.wijzers || [], ...p.muizen || []].map(([i]) => i)]);
  const far = (a, b) => Math.max(Math.abs(row(a) - row(b)), Math.abs(col(a) - col(b))), round = (a, b) => Math.max(Math.min(Math.abs(row(a) - row(b)), n - Math.abs(row(a) - row(b))), Math.min(Math.abs(col(a) - col(b)), n - Math.abs(col(a) - col(b))));
  const clash = (a, b) => (p.rondom ? round(a, b) : far(a, b)) < 2 || !!p.ruzie && Math.abs(row(a) - row(b)) * Math.abs(col(a) - col(b)) === 2;
  const beds = [...new Set(p.regions)].filter(bed => bed !== '.').map(bed => [...p.regions].flatMap((other, i) => other === bed && !blocked.has(i) ? [i] : []));
  const way = [[-1, 0], [-1, 1], [0, 1], [1, 1], [1, 0], [1, -1], [0, -1], [-1, -1]], inside = (cats, cells) => cats.filter(cat => cells.includes(cat)).length;
  const fits = cats => (p.wijzers || []).every(([i, w]) => cats.some(cat => { const y = row(cat) - row(i), x = col(cat) - col(i), k = Math.max(Math.abs(y), Math.abs(x)); return k > 0 && way[w][0] * k === y && way[w][1] * k === x; }))
    && (p.draden || []).every(wire => inside(cats, wire) === 1) && [...p.beelden || [], ...p.hekken || []].every(([count, cells]) => inside(cats, cells) === count)
    && (p.kommen || []).every(bowl => cats.filter(cat => Math.abs(row(cat) - row(bowl)) + Math.abs(col(cat) - col(bowl)) === 1).length === 1) && (p.stenen || []).every(([die, eyes]) => cats.filter(cat => far(cat, die) === 1).length === eyes)
    && (p.paarden || []).every(([i, count]) => cats.filter(cat => Math.abs(row(cat) - row(i)) * Math.abs(col(cat) - col(i)) === 2).length === count) && (p.zonnen || []).every(([i, count]) => cats.filter(cat => cat !== i && Math.abs(row(cat) - row(i)) === Math.abs(col(cat) - col(i))).length === count)
    && (!p.spiegel || cats.every(cat => cats.includes(n * n - 1 - cat))) && (p.muizen || []).filter(([mouse, steps]) => Math.min(...cats.map(cat => far(mouse, cat))) !== steps).length === (p.leugen === undefined ? 0 : 1);
  const rows = new Array(n).fill(0), cols = new Array(n).fill(0), cats = [], found = [];
  const put = i => { rows[row(i)]++; cols[col(i)]++; cats.push(i); }, take = () => { const i = cats.pop(); rows[row(i)]--; cols[col(i)]--; }, can = i => rows[row(i)] < each && cols[col(i)] < each && cats.every(cat => !clash(cat, i));
  for (const i of sleeping) put(i);
  // The bed with the fewest squares that are left goes first.
  (function next(left, empty) {
    if (found.length >= most) return;
    if (!left.length) { if (cats.length === n * each && fits(cats)) found.push([...cats]); return; }
    const open = left.map(bed => bed.filter(can)), pick = open.reduce((best, list, k) => list.length < open[best].length ? k : best, 0), rest = left.filter((_, k) => k !== pick), list = open[pick];
    if (each === 1) for (const i of list) { put(i); next(rest, empty); take(); }
    else list.forEach((a, k) => { put(a); for (const b of list.slice(k + 1)) if (can(b)) { put(b); next(rest, empty); take(); } take(); });
    if (p.leeg && !empty) next(rest, true);
  }(beds.filter(bed => !sleeping.some(i => bed.includes(i))), false));
  return found;
}
const kinds = level => kindsOf(prepare(level)), told = Object.values(intro);
for (const level of levels) {
  const {id, n, regions, solution} = level, at = 'level ' + id, ready = prepare(level);
  assert.ok(n >= 5 && n <= 10 && regions.length === n * n, at + ': de maat klopt');
  const beds = new Set(regions.replaceAll('.', '')), pieces = [...beds].reduce((sum, bed) => { const all = new Set([...regions].flatMap((other, i) => other === bed ? [i] : [])); let many = 0; while (all.size) { many++; const queue = [all.values().next().value]; all.delete(queue[0]); for (const i of queue) for (const k of [i % n ? i - 1 : -1, i % n < n - 1 ? i + 1 : -1, i - n, i + n]) if (all.delete(k)) queue.push(k); } return sum + many; }, 0);
  assert.equal(beds.size, n + (level.leeg ? 1 : 0), at + ': elke kat haar kleur');
  assert.ok(level.stukken ? pieces > n && pieces <= n + 3 : pieces === beds.size, at + ': elke kleur is één stuk');
  const found = solutions(level), all = [...solution, ...level.slapers || []].sort((a, b) => a - b).join();
  assert.equal(found.length, 1, at + ': één oplossing');
  assert.equal(found[0].sort((a, b) => a - b).join(), all, at + ': en dat is deze');
  const idea = think(level);
  assert.equal(idea.remaining, 0, at + ': op te lossen');
  assert.equal(idea.used.stel, 0, at + ': zonder te gokken');
  // What the game makes of it.
  assert.ok(solution.every(i => !ready.fixed.has(i)), at + ': waar een kat hoort, ligt niets');
  assert.equal(runScore(ready, solution), 160, at + ': foutloos is 160 punten');
  assert.deepEqual([...replay(ready, solution.flatMap(i => both(ready, i)).filter((i, k, list) => list.indexOf(i) === k)).cats].sort((a, b) => a - b), solution, at + ': ook in spiegelbeeld');
  assert.equal(blank(ready).filter(mark => mark === 1).length, (level.slapers || []).length);
  for (let turn = 0; turn < 4; turn++) assert.equal(new Set(layout(ready, turn)).size, n * n);
  if (level.lampen) for (const cat of solution) assert.ok(!lightsOut(ready, cat).some(i => solution.includes(i)), at + ': een lamp gaat nooit uit waar een kat ligt');
  const colors = level.colors || levelPalette(ready).colors;
  assert.ok(colors.length === beds.size && colors.every(color => /^#[0-9a-f]{6}$/.test(color)), at + ': elke kleur bestaat');
  if (!level.colors) assert.equal(new Set(colors).size, beds.size, at + ': geen kleur twee keer');
  for (const kind of ready.kinds) assert.ok(rules[kind].text && (kind === 'gaten' || signs[kind]), at + ': uitleg voor ' + kind);
}

// ---------- And all different ----------
const same = [], prints = new Map();
levels.forEach((level, i) => {
  const print = footprint(level), before = prints.get(print), near = (level.n > 6 ? .42 : level.n > 5 ? .34 : .2);
  // On a small board there are not that many solutions, so there one may come back, long after.
  assert.ok(!before || level.id - before >= (level.n > 8 ? 9999 : level.n > 7 ? 500 : level.n > 6 ? 100 : 30), `level ${level.id} heeft dezelfde oplossing als level ${before}`);
  prints.set(print, level.id);
  for (const other of levels.slice(0, i)) if (other.n === level.n && difference(other, level) < near) same.push([other.id, level.id]);
});
assert.deepEqual(same, [], 'deze levels lijken te veel op elkaar');
const main = level => [...kinds(level).filter(kind => kind !== 'gaten')].sort().join('+') || 'gewoon', look = level => level.name ? 'plaatje' : (level.shape || '') + level.style, mix = level => main(level) + (level.shape ? ' op een andere vorm' : '');
levels.forEach((level, i) => {
  const [one, two] = [levels[i - 1], levels[i - 2]];
  if (one && level.id > 2) assert.ok(mix(one) !== mix(level), `level ${one.id} en ${level.id} hebben dezelfde regels`);
  if (one) assert.ok(look(one) !== look(level), `level ${one.id} en ${level.id} zijn op dezelfde manier getekend`);
  if (two) assert.ok(new Set([one.n, two.n, level.n]).size > 1, `drie keer dezelfde maat tot en met level ${level.id}`);
});
// In every ten levels in a row there is a lot to see. At the start you still have to learn most rules.
for (let i = 0; i + 10 <= levels.length; i++) {
  const ten = levels.slice(i, i + 10);
  assert.ok(new Set(ten.map(mix)).size >= (i < 15 ? 5 : i < 60 ? 7 : i < 600 ? 9 : 7), `level ${i + 1} tot en met ${i + 10}: te weinig verschillende regels`);
  assert.ok(new Set(ten.map(look)).size >= (i < 600 ? 8 : 6), `level ${i + 1} tot en met ${i + 10}: te weinig verschillende tekeningen`);
}
// Every rule comes in on its own, and never before its turn.
const known = new Set();
for (const level of levels) {
  if (intro[level.id]) known.add(intro[level.id] === 'leugens' ? 'leugens' : intro[level.id]);
  for (const kind of kinds(level)) assert.ok(known.has(kind), `level ${level.id} heeft ${kind} al`);
}
assert.deepEqual(told.filter(kind => !rules[kind]), []);
const drawings = levels.filter(level => level.name);
assert.equal(new Set(drawings.map(level => level.name)).size, drawings.length, 'elke tekening één keer');

// ---------- What you earned before ----------
{
  const save = {'level.1': {completed: true}, 'best.2': [1, 3, 4, 6, 8, 11, 15], 'campaign.005.3': {completed: true, coinReward: 12, speedBonus: 25}, 'best.005.3': [2, 8, 9, 15, 21, 5], 'campaign.005.4': {completed: false}, 'world.004.9': {completed: true, coinReward: 8}, 'campaign.006.3': {completed: true, coinReward: 12}};
  const {runs, coins, speedy} = earlier((name, fallback) => save[name] ?? fallback, Object.keys(save));
  assert.deepEqual([coins, speedy, [...runs].map(([id, run]) => [id, run.score, run.catalog])], [10 + 12 + 8, 1, [[3, 140, '005']]], 'muntjes en punten van vroeger blijven staan');
}
const count = list => { const all = {}; for (const item of list) all[item] = (all[item] || 0) + 1; return Object.entries(all).sort((a, b) => b[1] - a[1]).map(([name, times]) => name + ' ' + times).join(', '); };
console.log(`Levels kloppen: ${levels.length}, elk met één oplossing en zonder gokken. ${new Set(levels.map(mix)).size} verschillende soorten, ${drawings.length} tekeningen, ${levels.filter(level => level.shape).length} borden met een andere vorm.`);
console.log('Maten: ' + count(levels.map(level => level.n + ' bij ' + level.n)) + '\nRegels: ' + count(levels.flatMap(kinds)));
