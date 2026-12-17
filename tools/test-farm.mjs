// Kattenhoeve checks: growing, offline time, barn limit, orders, levels, saving and the Game Pass bridge.
// Runs in Node (CI) and in a browser page served from the repository root.
import * as R from '../boerderij/rules.mjs';
import {takeBonusXp} from '../economy.mjs';
import {scene, plotSpot, spots} from '../boerderij/world3d.mjs';
import {render, pick, camera, project} from '../boerderij/scene3d.mjs';
import {parts as glParts, live as glLive, movingMeshes, seaMesh} from '../boerderij/world-gl.mjs';
import {STRIDE, boundsOf} from '../boerderij/mesh.mjs';
import {cameraView, rayAt, toScreen, pick3d, lightFor} from '../boerderij/view-gl.mjs';

const failures = [];
const check = (ok, message) => { if (!ok) failures.push(message); };
const MIN = 60000;
const T0 = Date.UTC(2026, 11, 15, 9);
const canon = value => JSON.stringify(value, (key, inner) => (inner && typeof inner === 'object' && !Array.isArray(inner)
  ? Object.fromEntries(Object.keys(inner).sort().map(k => [k, inner[k]])) : inner));
const sane = (state, where) => {
  check(Object.values(state.items).every(n => Number.isInteger(n) && n >= 0), where + ': negatieve of kapotte voorraad.');
  check(Number.isInteger(state.coins) && state.coins >= 0, where + ': negatieve hoevemunten.');
  check(R.stock(state) <= R.capacity(state), where + ': schuur over het maximum.');
};

// 1. A new farm.
const farm = R.create(T0, 12345);
check(farm.coins === 30 && farm.items.tarwe === 4 && farm.items.mais === 2, 'Startvoorraad klopt niet.');
check(farm.plots.length === R.START_PLOTS && farm.pens.kip?.length === 3 && farm.shops.voermolen, 'Startboerderij is niet compleet.');
check(farm.orders.length === R.orderSlots(1) && farm.orders[0].lines?.tarwe === 2, 'Eerste bestelling is niet "2 tarwe".');

// 2. Growing and offline time.
check(R.plant(farm, 0, 'tarwe', T0).ok && farm.items.tarwe === 3, 'Tarwe zaaien gebruikt geen tarwe.');
check(!R.harvest(farm, 0, T0 + 30000).ok, 'Tarwe was al na 30 seconden rijp.');
check(!R.plant(farm, 0, 'mais', T0).ok, 'Op een bezette akker kon nog iets gezaaid worden.');
check(!R.plant(farm, 1, 'wortel', T0).ok, 'Wortel kon al op level 1.');
const closed = R.load(JSON.parse(JSON.stringify(farm)), T0 + 2 * 60 * MIN);
const picked = R.harvest(closed, 0, T0 + 2 * 60 * MIN);
check(picked.ok && closed.items.tarwe === 5 && picked.xp === 1, 'Groeien liep niet door terwijl de app dicht was.');

// 3. Seeds when you have none: pay coins, and wheat is always possible.
const poor = R.create(T0, 7);
poor.items.mais = 0;
poor.coins = 3;
check(!R.plant(poor, 0, 'mais', T0).ok && poor.coins === 3, 'Maïs zaaien zonder maïs en munten lukte toch.');
poor.items.tarwe = 0;
poor.coins = 0;
check(R.plant(poor, 0, 'tarwe', T0).ok, 'Tarwe zaaien zonder alles moet altijd kunnen (anders zit je vast).');

// 4. Barn limit.
const full = R.create(T0, 8);
R.plant(full, 0, 'tarwe', T0);
full.items.wol = R.free(full);
const before = canon(full);
check(R.harvest(full, 0, T0 + MIN).reason === R.FULL && canon(full) === before, 'Oogsten in een volle schuur veranderde iets.');
check(R.sell(full, 'wol', 1).ok && R.harvest(full, 0, T0 + MIN).reason === R.FULL, 'Eén plek vrij mag geen oogst van 2 toelaten.');
R.sell(full, 'wol', 1);
check(R.harvest(full, 0, T0 + MIN).ok && R.free(full) === 0, 'Oogsten na verkopen lukte niet.');

// 5. Animals and workshops.
const yard = R.create(T0, 9);
check(!R.feed(yard, 'kip', 0, T0).ok, 'Een kip at zonder kippenvoer.');
yard.items.tarwe = 6; yard.items.mais = 3;
for (let i = 0; i < 3; i++) check(R.queue(yard, 'voermolen', 'kippenvoer', T0).ok, 'Kippenvoer ' + (i + 1) + ' kon niet in de wachtrij.');
check(yard.items.tarwe === 0 && yard.items.mais === 0, 'Ingrediënten zijn niet afgeschreven.');
check(yard.shops.voermolen[1].done === yard.shops.voermolen[0].done + 2 * MIN, 'De wachtrij werkt niet na elkaar.');
check(!R.queue(yard, 'voermolen', 'kippenvoer', T0).ok, 'De wachtrij nam meer dan ' + R.QUEUE + ' opdrachten aan.');
check(!R.collectShop(yard, 'voermolen', T0 + MIN).ok, 'Voer was al klaar na 1 minuut.');
const milled = R.collectShop(yard, 'voermolen', T0 + 4 * MIN);
check(milled.count === 2 && yard.items.kippenvoer === 4 && yard.shops.voermolen.length === 1, 'Ophalen van klaar voer klopt niet.');
const tended = R.tend(yard, 'kip', T0 + 4 * MIN);
check(tended.fed === 3 && yard.items.kippenvoer === 1, 'Verzorgen voerde niet alle kippen.');
check(!R.collect(yard, 'kip', 0, T0 + 6 * MIN).ok, 'Ei was te vroeg klaar.');
check(R.collect(yard, 'kip', 0, T0 + 9 * MIN).ok && yard.items.ei === 1, 'Ei ophalen lukte niet.');
const short = R.tend(yard, 'kip', T0 + 9 * MIN);
check(short.ok && short.count === 2 && short.fed === 1 && /kippenvoer/.test(short.hint), 'Verzorgen met te weinig voer meldde de hongerige kippen niet.');
const idle = R.tend(yard, 'kip', T0 + 9 * MIN);
check(!idle.ok && /kippenvoer/.test(idle.reason), 'Verzorgen zonder voer gaf geen uitleg.');

// 6. Orders, levels and the daily pass cap.
const shop = R.create(T0, 10);
const day = 20437;
const bare = R.create(T0, 10);
for (const id of Object.keys(bare.items)) bare.items[id] = 0;
const untouched = canon(bare);
check(!R.deliver(bare, 1, T0, day).ok && canon(bare) === untouched, 'Een bestelling werd geleverd zonder de spullen.');
const first = R.deliver(shop, 0, T0, day);
check(first.ok && shop.coins === 36 && shop.items.tarwe === 2 && first.pass === 2 && shop.orders[0].lines, 'Eerste levering klopt niet.');
check(R.trash(shop, 1, T0).ok && shop.orders[1].wait === T0 + 2 * MIN, 'Weggooien zette geen wachttijd.');
R.catchUp(shop, T0 + MIN);
check(shop.orders[1].wait !== undefined, 'Nieuwe klant kwam te vroeg.');
R.catchUp(shop, T0 + 2 * MIN);
check(shop.orders[1].lines, 'Na de wachttijd kwam er geen nieuwe klant.');
shop.xp = R.levels[1] - 1;
R.plant(shop, 0, 'tarwe', T0);
const up = R.harvest(shop, 0, T0 + MIN);
check(up.levelUp?.level === 2 && up.levelUp.coins === 20 && shop.shops.bakkerij && shop.orders.length === R.orderSlots(2),
  'Level 2 opende de bakkerij of het vierde bestelbord niet.');
check(up.levelUp?.unlocks.some(unlock => unlock.id === 'wortel'), 'Level 2 meldde de wortel niet als nieuw.');
for (let i = 0; i < 14; i++) {
  for (const [id, n] of Object.entries(shop.orders[0].lines)) shop.items[id] = (shop.items[id] || 0) + n;
  check(R.deliver(shop, 0, T0, day).ok, 'Levering ' + (i + 2) + ' mislukte.');
}
check(shop.pass.today === R.PASS_CAP && shop.pass.total === R.PASS_CAP, 'Meer dan ' + R.PASS_CAP + ' pass-XP op één dag.');
for (const [id, n] of Object.entries(shop.orders[0].lines)) shop.items[id] = (shop.items[id] || 0) + n;
check(R.deliver(shop, 0, T0, day + 1).pass === 2 && shop.pass.today === 2 && shop.pass.total === R.PASS_CAP + 2, 'Pass-XP telde niet opnieuw op een nieuwe dag.');
check(R.levelFor(0) === 1 && R.levelFor(R.levels.at(-1)) === R.MAX_LEVEL && R.levelFor(1e9) === R.MAX_LEVEL, 'levelFor klopt niet.');
check(Object.keys(R.items).every(id => Number.isFinite(R.unlockLevel(id))), 'Er is iets dat nooit vrijkomt.');

// 7. Saving: a round trip changes nothing, broken saves are repaired.
R.catchUp(shop, T0 + 3 * MIN);
check(canon(R.load(JSON.parse(JSON.stringify(shop)), T0 + 3 * MIN)) === canon(shop), 'Opslaan en laden veranderde de boerderij.');
check(R.load(null, T0).v === R.VERSION && R.load('kapot', T0).coins === 30 && R.load({v: 99}, T0).coins === 30, 'Kapotte opslag gaf geen nieuwe boerderij.');
const repaired = R.load({v: 1, seed: 3, coins: -5, xp: 'veel', items: {tarwe: -2, ijs: 4}, plots: [{crop: 'ijs', ready: 5}], orders: [{lines: {tarwe: 999}}]}, T0);
sane(repaired, 'Gerepareerde opslag');
check(repaired.plots.length === R.START_PLOTS && !repaired.plots[0].crop && !repaired.items.ijs && repaired.orders.every(order => order.lines),
  'Kapotte onderdelen van een save werden niet hersteld.');

// 8. A long random game never breaks the rules.
const game = R.create(T0, 4242);
let seed = 99, t = T0;
const roll = n => { seed = (Math.imul(seed, 1103515245) + 12345) >>> 0; return (seed >>> 8) % n; };
const actions = [
  () => R.plant(game, roll(game.plots.length), Object.keys(R.crops)[roll(6)], t),
  () => R.harvestAll(game, t),
  () => R.tend(game, Object.keys(game.pens)[roll(Object.keys(game.pens).length)], t),
  () => { const shops = Object.keys(game.shops); const id = shops[roll(shops.length)];
    const list = Object.keys(R.recipes).filter(r => R.recipes[r].shop === id); return R.queue(game, id, list[roll(list.length)], t); },
  () => R.collectShop(game, Object.keys(game.shops)[roll(Object.keys(game.shops).length)], t),
  () => R.deliver(game, roll(game.orders.length), t, 20437 + Math.floor((t - T0) / (24 * 60 * MIN))),
  () => R.trash(game, roll(game.orders.length), t),
  () => R.sell(game, Object.keys(R.items)[roll(Object.keys(R.items).length)], 1),
  () => R.buyPlot(game), () => R.upgradeBarn(game), () => R.buyAnimal(game, Object.keys(game.pens)[roll(Object.keys(game.pens).length)])
];
const known = failures.length;
for (let step = 0; step < 4000; step++) {
  t += roll(4) * MIN;
  actions[roll(actions.length)]();
  R.catchUp(game, t);
  sane(game, 'Stap ' + step);
  if (failures.length > known) break;
}
check(game.delivered > 20 && game.level >= 3, 'Een lange testronde kwam niet verder dan level ' + game.level + ' (' + game.delivered + ' leveringen).');
check(canon(R.load(JSON.parse(JSON.stringify(game)), t)) === canon(game), 'Na een lange ronde veranderde opslaan en laden iets.');

// 9. Bridge to the Game Pass: only new XP, at most 20 a day, even with a new farm.
const pass = {};
const week = {xp: 0};
check(takeBonusXp(pass, week, 'farm', 'a', 6, 1) === 6 && week.xp === 6, 'Brug gaf de eerste pass-XP niet door.');
const ledger = JSON.stringify(pass);
check(takeBonusXp(pass, week, 'farm', 'a', 6, 1) === 0 && week.xp === 6, 'Brug gaf dezelfde XP twee keer.');
check(JSON.stringify(pass) === ledger, 'Brug veranderde de opslag terwijl er niets nieuws was.');
check(takeBonusXp(pass, week, 'farm', 'a', 40, 1) === 14 && week.xp === 20, 'Brug ging over het daglimiet.');
check(takeBonusXp(pass, week, 'farm', 'b', 10, 1) === 0, 'Een nieuwe boerderij omzeilde het daglimiet.');
check(takeBonusXp(pass, week, 'farm', 'b', 18, 2) === 8 && week.xp === 28, 'Brug telde een nieuwe dag of nieuwe boerderij niet goed.');
check(takeBonusXp(pass, week, 'farm', undefined, 50, 2) === 0 && takeBonusXp(pass, week, 'farm', 'b', 'veel', 2) === 0, 'Brug accepteerde kapotte gegevens.');

// 8. The 3D farm: everything is drawn without broken numbers, and a tap where a thing is drawn finds that thing.
// A pretend canvas: drawing calls do nothing, so this runs in Node too.
const pretend = new Proxy({}, {get: (target, key) => (key in target ? target[key] : () => {}), set: (target, key, value) => { target[key] = value; return true; }});
const tagShape = /^(plot:\d+|buyplot|animal:(kip|koe|schaap):\d+|pen:(kip|koe|schaap)|shop:(voermolen|bakkerij|zuivel|weverij)|board|barn|house|boat|decor)$/;
const look = Object.assign(camera(), {x: 0, y: 0, zoom: 9, width: 1000, height: 1000});
for (const [name, land] of [['nieuwe hoeve', R.create(T0, 777)], ['volle hoeve', (() => {
  const full = R.create(T0, 778);
  for (const id of Object.keys(R.workshops)) full.shops[id] ||= [];
  for (const [kind, info] of Object.entries(R.animals)) full.pens[kind] ||= Array.from({length: R.MAX_ANIMALS}, (_, i) => ({fed: i % 2 === 0, ready: T0 + (i - 2) * MIN}));
  while (full.plots.length < R.MAX_PLOTS) full.plots.push({crop: null, ready: 0});
  full.plots.forEach((plot, i) => { const crop = Object.keys(R.crops)[i % 6]; if (i % 4) { plot.crop = crop; plot.ready = T0 + (i % 3 - 1) * 20 * MIN; } });
  full.shops.bakkerij = [{r: 'brood', done: T0 - 1}, {r: 'brood', done: T0 + MIN}];
  return full;
})()]]) {
  const world = scene(land, T0, 0, 0);
  const faces = [...world.ground, ...world.objects.flatMap(o => o.faces)];
  check(faces.length > 500, name + ': de 3D-hoeve heeft bijna niets getekend.');
  check(faces.every(f => f.pts.every(p => p.every(Number.isFinite)) && f.n.every(Number.isFinite) && Math.abs(Math.hypot(...f.n) - 1) < 1e-6),
    name + ': een 3D-vlak heeft kapotte getallen.');
  const hits = render(pretend, look, world, () => 0);
  const tags = new Set(hits.map(h => h.tag));
  check([...tags].every(tag => tagShape.test(tag)), name + ': onbekend tikdoel ' + [...tags].filter(tag => !tagShape.test(tag)).join());
  const tapAt = point => { const [x, y] = project(look, point); return pick(hits, x, y); };
  land.plots.forEach((plot, i) => {
    const [x, y] = plotSpot(i);
    check(tapAt([x + 1.1, y + 1.1, 0.16]) === 'plot:' + i, name + ': tik op akker ' + (i + 1) + ' vindt ' + tapAt([x + 1.1, y + 1.1, 0.16]) + '.');
  });
  for (const id of Object.keys(R.workshops)) {
    const [x, y] = spots[id];
    check(tapAt([x, y, 1]) === 'shop:' + id, name + ': tik op ' + id + ' vindt ' + tapAt([x, y, 1]) + '.');
  }
  check(tapAt([spots.barn[0], spots.barn[1] - 2.6, 1]) === 'barn', name + ': tik op de schuur mist.');
  check(tapAt([spots.board[0], spots.board[1] - 0.12, 1.5]) === 'board', name + ': tik op het bestelbord mist.');
  for (const kind of Object.keys(R.animals)) {
    const [x, y] = spots[kind], found = tapAt([x - 0.4, y + 0.4, 0.02]);
    check(found === 'pen:' + kind || found?.startsWith('animal:' + kind + ':'), name + ': tik in de ' + kind + '-wei vindt ' + found + '.');
  }
  if (land.plots.length < R.MAX_PLOTS) {
    const [x, y] = plotSpot(land.plots.length);
    check(tapAt([x + 0.4, y + 0.4, 0.05]) === 'buyplot', name + ': het bord van de te koop staande akker mist.');
  }
}

// 10. The WebGL farm: every mesh has sound numbers, and a ray through a thing on the screen finds that thing.
const badMesh = (data, sea = false) => {
  if (!data.length || data.length % (STRIDE * 3)) return 'geen hele driehoeken';
  for (let i = 0; i < data.length; i += STRIDE) {
    const v = Array.from(data.slice(i, i + STRIDE));
    if (!v.every(Number.isFinite)) return 'kapot getal';
    if (Math.abs(Math.hypot(v[3], v[4], v[5]) - 1) > 1e-3) return 'richting (normaal) is niet 1 lang';
    if (v.slice(6, 9).some(c => c < 0 || c > 1)) return 'kleur buiten 0..1';
    if (!sea && (v[9] < 0 || ![0, 1, 2, 3].includes(v[10]))) return 'wind of gloed klopt niet';
  }
  return null;
};
check(!badMesh(seaMesh(), true), 'WebGL: de zee heeft kapotte getallen.');
for (const [id, data] of Object.entries(movingMeshes())) check(!badMesh(data), 'WebGL: ' + id + ': ' + badMesh(data) + '.');
for (const [night, dusk, doom] of [[0, 0, false], [0, 1, false], [0.8, 0, false], [0.35, 0, true]]) {
  const light = lightFor(night, dusk, doom);
  check(Object.values(light).every(v => v.every(Number.isFinite)) && Math.abs(Math.hypot(...light.sun) - 1) < 1e-9, 'WebGL: licht met kapotte getallen.');
}
for (const [name, land] of [['nieuwe hoeve', R.create(T0, 777)], ['volle hoeve', (() => {
  const full = R.create(T0, 779);
  for (const id of Object.keys(R.workshops)) full.shops[id] ||= [];
  for (const kind of Object.keys(R.animals)) full.pens[kind] ||= Array.from({length: R.MAX_ANIMALS}, (_, i) => ({fed: i % 2 === 0, ready: T0 + (i - 2) * MIN}));
  while (full.plots.length < R.MAX_PLOTS - 1) full.plots.push({crop: null, ready: 0});
  full.plots.forEach((plot, i) => { const crop = Object.keys(R.crops)[i % 6]; if (i % 4) { plot.crop = crop; plot.ready = T0 + (i % 3 - 1) * 20 * MIN; } });
  full.shops.voermolen = [{r: 'kippenvoer', done: T0 + MIN}];
  return full;
})()]]) {
  const built = glParts(land, T0).map(part => {
    const data = part.build(), problem = badMesh(data);
    check(!problem, 'WebGL ' + name + ': ' + part.id + ': ' + problem + '.');
    check(part.tag === null || tagShape.test(part.tag), 'WebGL ' + name + ': onbekend tikdoel ' + part.tag + '.');
    return {...part, data, box: boundsOf(data)};
  });
  const triangles = built.reduce((sum, part) => sum + part.data.length / STRIDE / 3, 0);
  check(triangles > 20000 && triangles < 200000, 'WebGL ' + name + ': ' + Math.round(triangles) + ' driehoeken (verwacht 20.000 tot 200.000).');
  const world = glLive(land, T0, 12345, 0);
  check(world.instances.every(inst => inst.model.every(Number.isFinite) && tagShape.test(inst.tag)), 'WebGL ' + name + ': een dier of boot heeft kapotte getallen.');
  check([...world.sprites, ...world.cards].every(s => s.at.every(Number.isFinite)), 'WebGL ' + name + ': een bordje staat op een kapotte plek.');
  // Look straight at each thing (from high up, like zoomed out) and shoot a ray through it.
  const cam = {x: 0, y: 0, zoom: 13, yaw: -0.7, width: 400, height: 800};
  const tapGL = (point, animals = false) => {
    Object.assign(cam, {x: point[0], y: point[1]});
    const view = cameraView(cam), [sx, sy] = toScreen(view, point), ray = rayAt(view, sx, sy);
    const back = [point[0] - ray.o[0], point[1] - ray.o[1], point[2] - ray.o[2]], along = back[0] * ray.d[0] + back[1] * ray.d[1] + back[2] * ray.d[2];
    check(Math.hypot(back[0] - ray.d[0] * along, back[1] - ray.d[1] * along, back[2] - ray.d[2] * along) < 1e-3, 'WebGL: scherm en wereld lopen uit elkaar.');
    return pick3d(ray, built, animals ? world.instances : []).tag;
  };
  land.plots.forEach((plot, i) => {
    const [x, y] = plotSpot(i), found = tapGL([x + 1.1, y + 1.1, 0.3]);
    check(found === 'plot:' + i, 'WebGL ' + name + ': tik op akker ' + (i + 1) + ' vindt ' + found + '.');
  });
  for (const id of Object.keys(R.workshops)) {
    const [x, y] = spots[id], found = tapGL([x, y, 1]);
    check(found === 'shop:' + id, 'WebGL ' + name + ': tik op ' + id + ' vindt ' + found + '.');
  }
  for (const [tag, point] of [['barn', [spots.barn[0], spots.barn[1] - 2.6, 1]], ['house', [spots.house[0] + 1.2, spots.house[1], 3.85]], ['board', [spots.board[0], spots.board[1] - 0.12, 1.5]]]) {
    const found = tapGL(point);
    check(found === tag, 'WebGL ' + name + ': tik op ' + tag + ' vindt ' + found + '.');
  }
  for (const kind of Object.keys(R.animals)) {
    const [x, y] = spots[kind], found = tapGL([x - 0.4, y + 0.4, 0.02]);
    check(found === 'pen:' + kind, 'WebGL ' + name + ': tik in de ' + kind + '-wei vindt ' + found + '.');
  }
  for (const inst of world.instances.filter(n => n.tag.startsWith('animal:'))) {
    const found = tapGL(inst.pick.at, true);
    check(found === inst.tag, 'WebGL ' + name + ': tik op ' + inst.tag + ' vindt ' + found + '.');
  }
  if (land.plots.length < R.MAX_PLOTS) {
    const [x, y] = plotSpot(land.plots.length), found = tapGL([x + 0.4, y + 0.4, 0.05]);
    check(found === 'buyplot', 'WebGL ' + name + ': het bord van de te koop staande akker vindt ' + found + '.');
  }
}

if (failures.length) {
  console.error(failures.join('\n'));
  if (globalThis.process?.versions?.node) process.exit(1);
} else console.log('Kattenhoeve: alle controles geslaagd.');
export default failures;
