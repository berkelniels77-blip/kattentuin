// node tools/make-levels.mjs [seed] 601-1200 — makes these levels of the main game and keeps all others. It takes a while.
// node tools/make-levels.mjs [seed] 12,57 — makes only these again. Never one that somebody has already played!
// The levels lie in packs of 600 (../puzzels.json, ../puzzels-2.json and so on), so the game only loads what you need.
//
// Every level starts with a recipe: how big, which rules, how the beds lie, and sometimes another shape of board or a drawing.
// The recipe that looks the least like the last levels wins. Then it makes some levels like that and keeps the one that differs
// the most from all others and is about as hard as it should be. tools/test-levels.mjs checks the whole list.
import {availableParallelism} from 'node:os';
import {existsSync, readFileSync, writeFileSync} from 'node:fs';
import {isMainThread, parentPort, Worker} from 'node:worker_threads';
import {attempt, bedsOf, pick, roll, start} from './level-maker.mjs';
import {boards, inks, pictures} from './level-art.mjs';
import {difference, fileOf, footprint, packs, packSize, worldOf, worldSize, worlds} from '../worlds.mjs';

const total = worlds.length * worldSize, seed = Number(process.argv[2]) || 2027, fileFor = pack => new URL('../' + fileOf(pack), import.meta.url);
// Where you meet every rule for the first time.
export const intro = {3: 'cactus', 5: 'gaten', 7: 'lampen', 10: 'wijzers', 14: 'kommen', 18: 'grijs', 23: 'muizen', 28: 'stenen', 34: 'draden', 41: 'spiegel', 49: 'slapers', 58: 'mist', 68: 'hekken', 79: 'molen', 91: 'beelden', 104: 'dubbel', 119: 'leugens', 135: 'leeg', 152: 'ruzie', 176: 'stukken', 205: 'rondom', 603: 'paarden', 655: 'zonnen'};
const clues = ['cactus', 'stenen', 'kommen', 'wijzers', 'muizen', 'leugens', 'draden', 'beelden', 'hekken', 'paarden', 'zonnen'], lines = ['draden', 'beelden', 'hekken'], signs = ['cactus', 'stenen', 'kommen', 'wijzers', 'muizen', 'paarden', 'zonnen'];
// Which rules go together on one board. A drawing stays clean, and what turns or goes past the edge has nothing that points.
const friends = {
  lampen: [...clues, 'slapers', 'spiegel', 'leeg', 'ruzie', 'stukken', 'rondom', 'molen'], grijs: [...clues, 'slapers', 'spiegel', 'ruzie', 'rondom'], molen: ['cactus', 'stenen', 'kommen', 'muizen', 'paarden', 'zonnen', 'slapers', 'leeg', 'ruzie', 'stukken', 'lampen'],
  mist: ['wijzers', 'muizen', 'stenen', 'paarden'], spiegel: [...signs, 'draden', 'lampen', 'grijs'], dubbel: ['wijzers', 'muizen'], leeg: [...signs, 'lampen', 'slapers', 'molen'], ruzie: [...signs, 'draden', 'lampen', 'slapers', 'molen', 'grijs'],
  stukken: [...signs, 'lampen', 'molen'], rondom: ['cactus', ...lines, 'lampen', 'grijs', 'slapers'], slapers: [...signs, ...lines, 'lampen', 'grijs', 'molen', 'leeg', 'ruzie', 'rondom'],
  paarden: [...signs, ...lines], zonnen: [...signs, ...lines], cactus: [...signs, ...lines, 'leugens'], stenen: [...signs, ...lines], kommen: [...signs, ...lines], wijzers: [...signs, ...lines], muizen: [...signs, ...lines], leugens: ['cactus'], draden: signs, beelden: signs, hekken: signs
};
const goes = (a, b) => a !== b && !!(friends[a]?.includes(b) || friends[b]?.includes(a)), strict = ['tegels', 'spiraal', 'slinger', 'kronkel', 'draai', 'vlinder'], loose = ['vlek', 'rond', 'slang', 'gelijk', 'reus', 'banen', 'trap', 'ringen', 'stralen', 'golf', 'blokken'];
// A quarrel on a small board can only end in a few ways, and so can a mirror.
const least = {ruzie: 9, dubbel: 9, mist: 7, beelden: 7, rondom: 7, stukken: 7, leeg: 7, spiegel: 8, hekken: 6}, open = {ruzie: 8, dubbel: 9, mist: 7, beelden: 7, stukken: 7, rondom: 7, leeg: 7, spiegel: 8, slapers: 7, molen: 7, hekken: 7, paarden: 7, zonnen: 7};
const level = (points, id) => { const k = points.findIndex(([at]) => at >= id), [a, x] = points[Math.max(0, k - 1)], [b, y] = points[k]; return b === a ? y : x + (id - a) / (b - a) * (y - x); };
// How hard, on average; and in every world it goes up and down, with a big one at the end.
const hard = [[1, 3], [10, 8], [25, 15], [50, 22], [100, 32], [200, 44], [300, 56], [400, 67], [500, 78], [600, 92],
  // After that it stays about as hard: there is always another one, so it must not become work.
  [601, 62], [900, 74], [1200, 80], [1800, 84], [100000, 86]];
const wave = [.8, 1.05, .6, 1, 1.25, .75, .95, 1.35, .5, 1.1, 1.3, .7, 1, 1.45, .55, .9, 1.2, .7, 1.4, .6, 1, 1.3, .85, .5];
export function target(id) { const place = (id - 1) % worldSize, world = Math.ceil(id / worldSize); return level(hard, id) * (place === worldSize - 1 ? 1.6 : wave[(place + world * 7) % wave.length]); }

const met = Object.fromEntries(Object.entries(intro).map(([at, kind]) => [kind, Number(at)]));
const known = id => Object.entries(intro).filter(([at]) => at < id).map(([, kind]) => kind).filter(kind => kind !== 'gaten');
// list: the recipes of all levels so far, with holes where there is none yet.
function recipe(id, list) {
  const world = worldOf(id), fresh = intro[id], late = Math.min(1, id / 600), last = (id - 1) % worldSize === worldSize - 1;
  if (fresh) return fresh === 'gaten' ? {n: 7, kinds: [], shape: 'hoeken', style: 'rond'} : {n: open[fresh] || 6, kinds: fresh === 'mist' ? ['mist', 'wijzers'] : fresh === 'dubbel' ? ['dubbel', 'wijzers'] : [fresh], style: pick(['rond', 'vlek', 'gelijk'])};
  const can = known(id), since = kind => nearest(id, list, other => other.kinds.includes(kind), 40);
  const draw = options => { const weights = options.map(kind => (world.loves.includes(kind) ? 2.6 : 1) * Math.min(3, since(kind) / 9) ** 1.5 * (kind === 'dubbel' ? .7 : 1) * (id - met[kind] < 14 ? 2.2 : 1)); let at = roll() * weights.reduce((sum, w) => sum + w, 0); return options.find((_, i) => (at -= weights[i]) <= 0) || options[0]; };
  const kinds = [], add = test => { const options = can.filter(kind => test(kind) && kinds.every(other => goes(kind, other))); if (options.length) kinds.push(draw(options)); };
  const form = roll(), many = roll() < Math.max(.13, .24 - late * .2) ? 0 : roll() < Math.min(.72, late * 1.5 - .1) ? 2 : 1;
  if (!last && id > 5 && form < (id > 600 ? .045 : .1)) {
    const free = Object.keys(pictures).filter(name => !list.some(other => other?.picture === name));
    if (free.length) { add(kind => signs.includes(kind)); if (roll() < .3) add(kind => kind === 'grijs'); else if (many === 2) add(kind => kind === 'lampen'); return {picture: pick(free), kinds, style: 'rond'}; }
  }
  const shape = !last && id > 5 && form < .27 ? pick(Object.keys(boards)) : undefined;
  let n = shape && Array.isArray(boards[shape]) ? boards[shape].length : 0;
  for (let k = 0; k < many; k++) add(kind => !shape || !['spiegel', 'rondom', 'dubbel', 'beelden'].includes(kind) && !(kind === 'ruzie' && n === 8));
  if (kinds.includes('mist') && kinds.length < 2) add(kind => friends.mist.includes(kind));
  if (kinds.includes('dubbel') && kinds.length < 2) add(kind => friends.dubbel.includes(kind));
  if (id > 400 && kinds.length === 2 && roll() < .16) add(kind => kinds.some(other => signs.includes(other)) ? ['lampen', 'grijs', 'slapers'].includes(kind) : signs.includes(kind));
  if (!n) {
    const low = Math.max(...kinds.map(kind => least[kind] || 5), id < 3 ? 5 : id < 45 ? 6 : late < .5 ? roll() < .16 ? 6 : 7 : roll() < .12 ? 6 : 7), high = Math.max(low, id < 3 ? 5 : id < 10 ? 6 : id < 22 ? 7 : id < 50 ? 8 : id < 110 ? 9 : 10);
    n = last && id > 60 ? Math.min(10, high) : kinds.includes('mist') ? Math.min(8, Math.max(7, low)) : kinds.includes('dubbel') ? 9 : low + Math.floor((roll() + roll()) / 2 * (high - low + 1));
  }
  const clue = kinds.some(kind => clues.includes(kind)), rough = shape || ['dubbel', 'leeg', 'stukken'].some(kind => kinds.includes(kind));
  const styles = (roll() < .5 ? world.styles : [...loose, ...strict]).filter(style => strict.includes(style) ? !rough && !kinds.includes('spiegel') && !kinds.includes('rondom') && !kinds.includes('ruzie') && (clue || n < 8 && !['tegels', 'slinger', 'vlinder'].includes(style)) : !(style === 'reus' && !clue && n > 8 || style === 'banen' && !clue && n > 8 || kinds.includes('dubbel') && !['vlek', 'rond', 'slang', 'golf'].includes(style)));
  return {n, kinds, shape, style: styles.length ? pick(styles) : pick(['vlek', 'rond', 'slang'])};
}
const sizeOf = recipe => recipe.picture ? pictures[recipe.picture].map.length : Array.isArray(boards[recipe.shape]) ? boards[recipe.shape].length : recipe.n;
// How far away the closest level is that passes the test, on either side.
function nearest(id, list, test, none = 99) { for (let far = 1; far < none; far++) if ([list[id - 1 - far], list[id - 1 + far]].some(other => other && test(other))) return far; return none; }
const rulesOf = recipe => recipe.rules ??= [...recipe.kinds].sort().join('+'), lookOf = ({picture, shape, style}) => picture ? 'plaatje' : (shape || '') + style;
// How much a recipe looks like the levels around it. Drawings and other shapes have to come back in time.
function same(recipe, id, list) {
  let sum = 0;
  const size = sizeOf(recipe), sizes = [-2, -1, 1, 2].map(far => list[id - 1 + far] && sizeOf(list[id - 1 + far]));
  for (let far = 1; far <= 16; far++) for (const other of [list[id - 1 - far], list[id - 1 + far]]) {
    if (!other) continue;
    for (const kind of recipe.kinds) if (other.kinds.includes(kind)) sum += 26 / far ** 1.3;
    if (!recipe.kinds.length && !other.kinds.length) sum += 22 / far;
    if (!recipe.picture && !other.picture && recipe.style === other.style) sum += 20 / far;
    if (recipe.shape && other.shape) sum += 22 / far;
    if (sizeOf(other) === size) sum += far === 1 ? 5 : far === 2 ? 3 : 0;
    // Two in a row with the same rules or the same look: never.
    if (far === 1 && (rulesOf(other) === rulesOf(recipe) || lookOf(other) === lookOf(recipe))) sum += 1000;
  }
  if (recipe.picture) sum += 8 * (8 - Math.min(20, nearest(id, list, other => other.picture)));
  if (recipe.shape) sum += 4 * (4 - Math.min(12, nearest(id, list, other => other.shape)));
  if ([[0, 1], [1, 2], [2, 3]].some(pair => pair.every(k => sizes[k] === size))) sum += 1000;
  // Further away than this it does not matter any more.
  for (let i = Math.max(0, id - 501), to = Math.min(list.length, id + 500); i < to; i++) {
    const other = list[i], far = Math.abs(i - id + 1);
    if (!other || !far) continue;
    if (recipe.shape && other.shape === recipe.shape) sum += 900 / far ** 1.1;
    if (!recipe.picture && !recipe.shape && rulesOf(other) === rulesOf(recipe) && other.style === recipe.style) sum += 260 / far ** .9;
  }
  return sum;
}
const shade = (p, picture) => {
  const {n, regions} = p, drawn = pictures[picture].map.join(''), {map, many} = bedsOf(p), colors = [];
  for (let bed = 0; bed < many; bed++) { const near = new Set(); map.forEach((other, i) => { if (other === bed) for (const k of [i % n ? i - 1 : -1, i % n < n - 1 ? i + 1 : -1, i - n, i + n]) if (map[k] >= 0) near.add(map[k]); }); const list = inks[drawn[regions.indexOf(bed.toString(36))]]; colors.push(list.find(color => ![...near].some(other => colors[other] === color)) || list[bed % list.length]); }
  return colors;
};

// Some levels like this recipe, so there is something to choose. turn: how often it did not work out before.
function make({id, plan, goal, seed, turn}) {
  start(seed);
  const fresh = !!intro[id], began = performance.now(), double = plan.kinds.includes('dubbel'), slow = double || plan.kinds.includes('mist'), wide = 1 + turn * .08, low = fresh ? 0 : goal * .7 / wide, high = fresh ? 13 : goal * 1.35 * wide, until = began + (slow ? 7000 : 2000), good = [], close = [];
  while (performance.now() < until && good.length < (slow ? 2 : 6)) {
    const p = attempt({...plan, high: Math.max(high, double ? 60 : 0)});
    // Never one where you have to try something out ("stel").
    if (!p || p.used.stel || p.score > Math.max(high, double ? 100 : 0)) continue;
    if (p.score >= low) good.push(p); else if (close.length < 12) close.push(p);
  }
  const list = [...good, ...close].map(p => ({...p, recipe: plan, off: Math.abs(Math.log((p.score + 2) / (goal + 2)))})).filter(({off}) => good.length || off < .8).sort((a, b) => a.off - b.off);
  return {id, list: list.slice(0, 7), time: performance.now() - began};
}
const fields = ['ruzie', 'rondom', 'stukken', 'leeg', 'dubbel', 'spiegel', 'cactus', 'stenen', 'kommen', 'paarden', 'zonnen', 'wijzers', 'muizen', 'leugen', 'draden', 'beelden', 'hekken', 'slapers', 'mist', 'grijs', 'lampen', 'molen'];
if (!isMainThread) parentPort.on('message', job => parentPort.postMessage(make(job)));
else if (process.argv[1]?.endsWith('make-levels.mjs')) {
  // First only the recipes.
  const chosen = new Array(total).fill(null), jobs = [], found = [], wish = process.argv[3] || '', range = wish.match(/^(\d+)-(\d+)$/)?.slice(1).map(Number), again = wish && !range ? wish.split(',').map(Number) : null, shift = again ? Date.now() % 1e6 : 0;
  const wanted = id => range ? id >= range[0] && id <= range[1] : again.includes(id);
  if (!wish) throw Error('Welke levels? Bijvoorbeeld: node tools/make-levels.mjs 2030 601-1200');
  // What did not work out here before is not tried again.
  const failed = new Map(), about = ({kinds, picture, shape, style}) => [...kinds, picture, shape, style].join();
  const plan = (id, turn = 0) => {
    if (turn) failed.set(id, (failed.get(id) || new Set()).add(about(chosen[id - 1])));
    chosen[id - 1] = null;
    start(seed * 1000 + id + turn * 777777 + shift);
    chosen[id - 1] = Array.from({length: intro[id] ? 6 : 160}, () => recipe(id, chosen)).filter(option => !failed.get(id)?.has(about(option)) && !(turn > 3 && (option.picture || option.kinds.includes('dubbel') || option.kinds.includes('mist')))).map(option => [same(option, id, chosen) + roll() * 4, option]).sort((a, b) => a[0] - b[0])[0][1];
    return {id, plan: chosen[id - 1], goal: target(id), seed: seed * 1000 + id + turn * 777777 + shift, turn};
  };
  for (let pack = 1; pack <= packs; pack++) if (existsSync(fileFor(pack))) for (const p of JSON.parse(readFileSync(fileFor(pack), 'utf8')).puzzles) if (!wanted(p.id)) {
    const picture = Object.keys(pictures).find(name => pictures[name].name === p.name), {name, colors, shape, rating, ...rest} = p;
    chosen[p.id - 1] = {n: p.n, kinds: fields.filter(kind => p[kind] !== undefined && kind !== 'leugen').map(kind => kind === 'muizen' && p.leugen !== undefined ? 'leugens' : kind), style: p.style, shape, picture};
    found[p.id - 1] = {...rest, colors, rating, score: rating / 1.65, print: footprint(p), recipe: chosen[p.id - 1]};
  }
  for (let id = 1; id <= total; id++) if (!found[id - 1] && wanted(id)) jobs.push(plan(id));
  // Then the levels, on every core. What looks too much like another one is made again.
  // The same solution never comes back, except on a small board, long after: there are not that many.
  const limit = n => n > 6 ? .42 : n > 5 ? .34 : .2, apart = n => n > 8 ? 9999 : n > 7 ? 500 : n > 6 ? 100 : 30, began = performance.now();
  const accept = ({id, list, time}, turn) => {
    let best = null;
    for (const p of list) {
      const print = footprint(p), others = found.filter(other => other?.n === p.n), near = others.reduce((least, other) => Math.min(least, difference(other, p)), 1);
      if (near < limit(p.n) || others.some(other => other.print === print && Math.abs(other.id - id) < apart(p.n))) continue;
      const value = Math.min(.66, near) * 70 - p.off * 22 - [-2, -1, 1, 2].filter(far => found[id - 1 + far]?.opening === p.opening).length * 3;
      if (!best || value > best.value) best = {...p, id, value, near, print};
    }
    // The last one of a world has to be a real end, and no level may be much lighter than it should be.
    if (!best || turn < 5 && !intro[id] && best.off > (id % worldSize ? .5 : .3)) return false;
    if (best.recipe.picture) best.colors = shade(best, best.recipe.picture);
    found[id - 1] = best;
    console.log(String(id).padStart(3), best.n, best.recipe.kinds.join('+').padEnd(24), (best.recipe.picture || best.recipe.shape || '').padEnd(12), (best.style || '').padEnd(8), String(best.score).padStart(5), 'doel', Math.round(target(id)), 'verschil', best.near.toFixed(2), Math.round(time) + 'ms', jobs.length, 'te gaan');
    return true;
  };
  const mine = Array.from({length: packs}, (_, i) => i + 1).filter(pack => range ? pack >= Math.ceil(range[0] / packSize) && pack <= Math.ceil(range[1] / packSize) : again.some(id => Math.ceil(id / packSize) === pack));
  const save = () => mine.forEach(pack => writeFileSync(fileFor(pack), '{"puzzles":[\n' + found.filter(p => p && Math.ceil(p.id / packSize) === pack).map(p => JSON.stringify({id: p.id, n: p.n, regions: p.regions, solution: p.solution, ...Object.fromEntries(fields.filter(name => p[name] !== undefined && p[name] !== false).map(name => [name, p[name]])),
    ...p.recipe.picture ? {name: pictures[p.recipe.picture].name, colors: p.colors} : {}, style: p.recipe.picture ? 'plaatje' : p.style, ...p.recipe.shape ? {shape: p.recipe.shape} : {}, rating: p.rating ?? Math.round(p.score * 1.65)})).join(',\n') + '\n]}\n'));
  let busy = 0;
  const next = worker => { const job = jobs.shift(); if (job) { busy++; worker.job = job; worker.postMessage(job); } else if (!busy) { save(); console.log('klaar', found.filter(Boolean).length, Math.round((performance.now() - began) / 1000) + 's'); process.exit(); } else setTimeout(() => next(worker), 200); };
  for (let k = 0; k < availableParallelism(); k++) {
    const worker = new Worker(new URL(import.meta.url), {argv: process.argv.slice(2)});
    worker.on('message', answer => { busy--; if (!accept(answer, worker.job.turn)) { const {job} = worker; console.log(answer.id, 'nog eens', job.turn + 1, job.plan.n, job.plan.kinds.join('+'), job.plan.picture || job.plan.shape || '', job.plan.style, answer.list.length); jobs.push(plan(answer.id, job.turn + 1)); } if (answer.id % 20 === 0) save(); next(worker); });
    next(worker);
  }
}
