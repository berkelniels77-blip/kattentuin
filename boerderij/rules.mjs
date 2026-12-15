// Kattenhoeve: the rules of the farm game. Pure logic, no DOM, so tools/test-farm.mjs can check it.
// Every time is in milliseconds on the farm clock (Date.now() plus the test-mode shift).
// Hoevemunten are the farm's own coins: they never touch the coins of Katten Tuin.
export const VERSION = 1;
const MIN = 60000;

export const items = {
  tarwe: {label: 'Tarwe', value: 1},
  mais: {label: 'Maïs', value: 2},
  wortel: {label: 'Wortel', value: 3},
  aardbei: {label: 'Aardbei', value: 5},
  pompoen: {label: 'Pompoen', value: 9},
  kattenkruid: {label: 'Kattenkruid', value: 14},
  ei: {label: 'Ei', value: 4},
  melk: {label: 'Melk', value: 7},
  wol: {label: 'Wol', value: 10},
  kippenvoer: {label: 'Kippenvoer', value: 2, feed: true},
  koeienvoer: {label: 'Koeienvoer', value: 3, feed: true},
  schapenvoer: {label: 'Schapenvoer', value: 3, feed: true},
  brood: {label: 'Brood', value: 7},
  boter: {label: 'Boter', value: 18},
  kaas: {label: 'Kaas', value: 26},
  aardbeientaart: {label: 'Aardbeientaart', value: 26},
  sjaal: {label: 'Sjaal', value: 30},
  pompoentaart: {label: 'Pompoentaart', value: 34},
  speelmuis: {label: 'Speelmuis', value: 46}
};

export const crops = {
  tarwe: {minutes: 1, level: 1, xp: 1},
  mais: {minutes: 3, level: 1, xp: 1},
  wortel: {minutes: 5, level: 2, xp: 2},
  aardbei: {minutes: 10, level: 4, xp: 3},
  pompoen: {minutes: 30, level: 7, xp: 5},
  kattenkruid: {minutes: 60, level: 8, xp: 7}
};
export const YIELD = 2;

export const animals = {
  kip: {label: 'Kippenhok', one: 'Kip', food: 'kippenvoer', product: 'ei', minutes: 5, level: 1, xp: 1, start: 3, price: 25},
  koe: {label: 'Koeienstal', one: 'Koe', food: 'koeienvoer', product: 'melk', minutes: 15, level: 3, xp: 2, start: 2, price: 60},
  schaap: {label: 'Schaapskooi', one: 'Schaap', food: 'schapenvoer', product: 'wol', minutes: 30, level: 5, xp: 3, start: 2, price: 90}
};
export const MAX_ANIMALS = 6;

export const workshops = {
  voermolen: {label: 'Voermolen', level: 1},
  bakkerij: {label: 'Bakkerij', level: 2},
  zuivel: {label: 'Zuivelhuisje', level: 4},
  weverij: {label: 'Weverij', level: 6}
};
export const recipes = {
  kippenvoer: {shop: 'voermolen', level: 1, minutes: 2, needs: {tarwe: 2, mais: 1}, makes: 2, xp: 1},
  koeienvoer: {shop: 'voermolen', level: 3, minutes: 3, needs: {mais: 2, wortel: 1}, makes: 2, xp: 1},
  schapenvoer: {shop: 'voermolen', level: 5, minutes: 4, needs: {tarwe: 2, wortel: 1}, makes: 2, xp: 1},
  brood: {shop: 'bakkerij', level: 2, minutes: 4, needs: {tarwe: 3}, makes: 1, xp: 2},
  aardbeientaart: {shop: 'bakkerij', level: 6, minutes: 12, needs: {tarwe: 2, ei: 1, aardbei: 2}, makes: 1, xp: 6},
  pompoentaart: {shop: 'bakkerij', level: 9, minutes: 20, needs: {pompoen: 1, ei: 1, boter: 1}, makes: 1, xp: 8},
  boter: {shop: 'zuivel', level: 4, minutes: 8, needs: {melk: 2}, makes: 1, xp: 4},
  kaas: {shop: 'zuivel', level: 5, minutes: 15, needs: {melk: 3}, makes: 1, xp: 5},
  sjaal: {shop: 'weverij', level: 6, minutes: 20, needs: {wol: 2}, makes: 1, xp: 6},
  speelmuis: {shop: 'weverij', level: 8, minutes: 25, needs: {wol: 1, kattenkruid: 2}, makes: 1, xp: 8}
};
export const QUEUE = 3;

// Farm XP needed for level 1 to 10.
export const levels = [0, 12, 35, 70, 120, 190, 280, 400, 550, 750];
export const MAX_LEVEL = levels.length;
export const START_PLOTS = 6;
export const MAX_PLOTS = 18;
export const MAX_BARN = 10;
export const PASS_PER_ORDER = 2;
export const PASS_CAP = 20;
// The customers are the cats of Katten Tuin.
export const customers = ['miso', 'pixel', 'mochi', 'luna', 'kaneel', 'mint', 'parel', 'nova'];
export const FULL = 'Je schuur is vol. Verkoop iets of maak de schuur groter.';

const fail = reason => ({ok: false, reason});
const lower = id => items[id].label.toLowerCase();

export function levelFor(xp) {
  let level = 1;
  for (let i = 1; i < levels.length; i++) if (xp >= levels[i]) level = i + 1;
  return level;
}
export function unlockLevel(id) {
  if (crops[id]) return crops[id].level;
  const animal = Object.values(animals).find(info => info.product === id);
  if (animal) return animal.level;
  return recipes[id]?.level ?? Infinity;
}
export function unlocksAt(level) {
  return [
    ...Object.entries(crops).filter(([, info]) => info.level === level).map(([id]) => ({kind: 'crop', id, label: items[id].label})),
    ...Object.entries(animals).filter(([, info]) => info.level === level).map(([id, info]) => ({kind: 'animal', id, label: info.label})),
    ...Object.entries(workshops).filter(([, info]) => info.level === level).map(([id, info]) => ({kind: 'shop', id, label: info.label})),
    ...Object.entries(recipes).filter(([, info]) => info.level === level).map(([id]) => ({kind: 'recipe', id, label: items[id].label}))
  ];
}

export const stock = state => Object.values(state.items).reduce((sum, n) => sum + n, 0);
export const capacity = state => 50 + 25 * state.barn;
export const free = state => capacity(state) - stock(state);
export const seedPrice = crop => items[crop].value * 2;
export const sellPrice = item => Math.max(1, Math.floor(items[item].value * 0.6));
export const plotPrice = state => Math.round(20 * 1.3 ** state.boughtPlots / 5) * 5;
export const barnPrice = state => Math.round(40 * 1.5 ** state.barn / 5) * 5;
export const animalPrice = (state, kind) => Math.round(animals[kind].price * 1.35 ** (state.bought[kind] || 0) / 5) * 5;
export const orderSlots = level => Math.min(6, level + 2);
export const passToday = (state, day) => (state.pass.day === day ? state.pass.today : 0);

// A small seeded random generator, so orders can be replayed in tests.
function random(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function gain(state, xp, t, result) {
  state.xp += xp;
  result.xp = (result.xp || 0) + xp;
  const target = levelFor(state.xp);
  if (target > state.level) {
    const from = state.level;
    let coins = 0;
    const unlocks = [];
    for (let level = from + 1; level <= target; level++) {
      coins += 10 * level;
      unlocks.push(...unlocksAt(level));
    }
    state.level = target;
    state.coins += coins;
    result.levelUp = {from, level: target, coins, unlocks};
    catchUp(state, t);
  }
  return result;
}

export function create(t, seed = Math.floor(Math.random() * 2 ** 31)) {
  const state = {
    v: VERSION, id: 'hoeve-' + seed.toString(36) + '-' + t.toString(36), created: t, seed,
    coins: 30, xp: 0, level: 1, items: {tarwe: 4, mais: 2},
    plots: Array.from({length: START_PLOTS}, () => ({crop: null, ready: 0})), boughtPlots: 0,
    pens: {}, bought: {}, shops: {}, orders: [], made: 0, barn: 0, delivered: 0,
    pass: {day: null, today: 0, total: 0}, clockShift: 0
  };
  for (const id of Object.keys(items)) state.items[id] ||= 0;
  catchUp(state, t);
  return state;
}

// Reads a save defensively: unknown or broken parts fall back to a fresh start for that part.
export function load(raw, t) {
  if (!raw || typeof raw !== 'object' || raw.v !== VERSION) return create(t);
  const int = (value, fallback, min = 0, max = Number.MAX_SAFE_INTEGER) =>
    Number.isInteger(value) && value >= min && value <= max ? value : fallback;
  const state = create(t, int(raw.seed, 1));
  state.id = typeof raw.id === 'string' && raw.id.length <= 80 ? raw.id : state.id;
  state.created = int(raw.created, t);
  state.coins = int(raw.coins, 0);
  state.xp = int(raw.xp, 0);
  state.level = Math.min(levelFor(state.xp), int(raw.level, 1, 1, MAX_LEVEL));
  for (const id of Object.keys(items)) state.items[id] = int(raw.items?.[id], 0);
  state.boughtPlots = int(raw.boughtPlots, 0, 0, MAX_PLOTS - START_PLOTS);
  state.plots = Array.from({length: START_PLOTS + state.boughtPlots}, (_, i) => {
    const plot = raw.plots?.[i];
    return crops[plot?.crop] ? {crop: plot.crop, ready: int(plot.ready, t)} : {crop: null, ready: 0};
  });
  state.pens = {};
  state.bought = {};
  for (const kind of Object.keys(animals)) {
    if (!Array.isArray(raw.pens?.[kind])) continue;
    state.pens[kind] = raw.pens[kind].slice(0, MAX_ANIMALS)
      .map(animal => (animal?.fed === true ? {fed: true, ready: int(animal.ready, t)} : {fed: false, ready: 0}));
    state.bought[kind] = int(raw.bought?.[kind], 0, 0, MAX_ANIMALS);
  }
  state.shops = {};
  for (const shop of Object.keys(workshops)) {
    if (!Array.isArray(raw.shops?.[shop])) continue;
    state.shops[shop] = raw.shops[shop].slice(0, QUEUE)
      .filter(job => recipes[job?.r]?.shop === shop)
      .map(job => ({r: job.r, done: int(job.done, t)}));
  }
  state.made = int(raw.made, 0);
  state.orders = (Array.isArray(raw.orders) ? raw.orders : []).slice(0, 6).map(order => {
    if (order && Number.isInteger(order.wait)) return {wait: order.wait};
    const lines = order?.lines && typeof order.lines === 'object' ? Object.entries(order.lines) : [];
    if (!lines.length || !lines.every(([id, n]) => items[id] && !items[id].feed && int(n, 0, 1, 20))) return {wait: 0};
    return {id: int(order.id, 0), customer: customers.includes(order.customer) ? order.customer : 'miso',
      lines: Object.fromEntries(lines), coins: int(order.coins, 1), xp: int(order.xp, 1)};
  });
  state.barn = int(raw.barn, 0, 0, MAX_BARN);
  state.delivered = int(raw.delivered, 0);
  state.pass = {day: Number.isInteger(raw.pass?.day) ? raw.pass.day : null,
    today: int(raw.pass?.today, 0, 0, PASS_CAP), total: int(raw.pass?.total, 0)};
  state.clockShift = int(raw.clockShift, 0, 0, 365 * 24 * 60 * MIN);
  catchUp(state, t);
  return state;
}

// Opens what the level allows and fills empty order slots whose waiting time is over.
export function catchUp(state, t) {
  for (const [kind, info] of Object.entries(animals)) {
    if (info.level <= state.level && !state.pens[kind]) {
      state.pens[kind] = Array.from({length: info.start}, () => ({fed: false, ready: 0}));
      state.bought[kind] = 0;
    }
  }
  for (const [shop, info] of Object.entries(workshops)) {
    if (info.level <= state.level && !state.shops[shop]) state.shops[shop] = [];
  }
  while (state.orders.length < orderSlots(state.level)) state.orders.push(newOrder(state));
  state.orders = state.orders.map(order => (order.wait !== undefined && order.wait <= t ? newOrder(state) : order));
  return state;
}

export function orderable(level) {
  return Object.keys(items).filter(id => !items[id].feed && unlockLevel(id) <= level);
}
export function newOrder(state) {
  const rng = random(state.seed + state.made * 7919 + 1);
  state.made++;
  // The very first order teaches the loop: harvest wheat, deliver it.
  if (state.made === 1) return {id: 1, customer: 'miso', lines: {tarwe: 2}, coins: 6, xp: 3};
  const pool = orderable(state.level);
  const count = Math.min(pool.length, 1 + (rng() < 0.6 ? 1 : 0) + (state.level >= 3 && rng() < 0.4 ? 1 : 0));
  const lines = {};
  let worth = 0;
  while (Object.keys(lines).length < count) {
    // Newer things are asked a bit more often, so every level stays useful.
    const left = pool.filter(id => !lines[id]);
    const weights = left.map(id => (unlockLevel(id) >= state.level - 1 ? 2 : 1));
    let pick = rng() * weights.reduce((a, b) => a + b, 0);
    const id = left.find((_, i) => (pick -= weights[i]) < 0) ?? left.at(-1);
    const value = items[id].value;
    const most = value <= 2 ? 4 : value <= 5 ? 3 : value <= 12 ? 2 : 1;
    lines[id] = 1 + Math.floor(rng() * most);
    worth += value * lines[id];
  }
  return {id: state.made, customer: customers[Math.floor(rng() * customers.length)], lines,
    coins: Math.round(worth * (1.3 + rng() * 0.4)) + 2, xp: Math.max(1, Math.round(worth * 0.5))};
}

export function plant(state, index, crop, t) {
  const plot = state.plots[index];
  const info = crops[crop];
  if (!plot || !info) return fail('Onbekende akker.');
  if (info.level > state.level) return fail(items[crop].label + ' komt vrij op level ' + info.level + '.');
  if (plot.crop) return fail('Op deze akker groeit al iets.');
  let paid = 0;
  if (state.items[crop] > 0) state.items[crop]--;
  else if (state.coins >= seedPrice(crop)) {
    paid = seedPrice(crop);
    state.coins -= paid;
  } else if (crop !== 'tarwe') {
    return fail('Je hebt geen ' + lower(crop) + ' meer en te weinig hoevemunten voor zaad.');
  }
  plot.crop = crop;
  plot.ready = t + info.minutes * MIN;
  return {ok: true, paid};
}
export function plantAll(state, crop, t) {
  const result = {ok: false, count: 0, paid: 0};
  for (let i = 0; i < state.plots.length; i++) {
    if (state.plots[i].crop) continue;
    const step = plant(state, i, crop, t);
    if (!step.ok) { result.reason = step.reason; break; }
    result.ok = true;
    result.count++;
    result.paid += step.paid;
  }
  if (!result.ok && !result.reason) result.reason = 'Alle akkers zijn al bezet.';
  return result;
}

export function harvest(state, index, t) {
  const plot = state.plots[index];
  if (!plot?.crop) return fail('Hier groeit niets.');
  if (plot.ready > t) return fail(items[plot.crop].label + ' is nog niet rijp.');
  if (free(state) < YIELD) return fail(FULL);
  const crop = plot.crop;
  state.items[crop] += YIELD;
  plot.crop = null;
  plot.ready = 0;
  return gain(state, crops[crop].xp, t, {ok: true, item: crop, amount: YIELD});
}

// Runs one action over many targets and adds the results up.
function many(targets, action) {
  const result = {ok: false, count: 0, xp: 0, got: {}};
  for (const target of targets) {
    const step = action(target);
    if (!step.ok) { result.reason = step.reason; if (step.reason === FULL) break; continue; }
    result.ok = true;
    result.count++;
    result.xp += step.xp || 0;
    if (step.item) result.got[step.item] = (result.got[step.item] || 0) + step.amount;
    if (step.levelUp) result.levelUp = {...step.levelUp, from: result.levelUp?.from ?? step.levelUp.from,
      coins: (result.levelUp?.coins || 0) + step.levelUp.coins, unlocks: [...(result.levelUp?.unlocks || []), ...step.levelUp.unlocks]};
  }
  if (result.ok && result.reason !== FULL) delete result.reason;
  return result;
}
export function harvestAll(state, t) {
  const ripe = state.plots.map((plot, i) => (plot.crop && plot.ready <= t ? i : -1)).filter(i => i >= 0);
  return many(ripe, i => harvest(state, i, t));
}

export function feed(state, kind, index, t) {
  const info = animals[kind];
  const animal = state.pens[kind]?.[index];
  if (!animal) return fail('Dit dier woont hier niet.');
  if (animal.fed) return fail(animal.ready > t ? info.one + ' is al gevoerd.' : 'Haal eerst het ' + lower(info.product) + ' op.');
  if (!(state.items[info.food] > 0)) {
    return fail('Je hebt geen ' + lower(info.food) + '. Maak het in de voermolen.');
  }
  state.items[info.food]--;
  animal.fed = true;
  animal.ready = t + info.minutes * MIN;
  return {ok: true};
}
export function collect(state, kind, index, t) {
  const info = animals[kind];
  const animal = state.pens[kind]?.[index];
  if (!animal) return fail('Dit dier woont hier niet.');
  if (!animal.fed || animal.ready > t) return fail('Hier valt nog niets op te halen.');
  if (free(state) < 1) return fail(FULL);
  state.items[info.product]++;
  animal.fed = false;
  animal.ready = 0;
  return gain(state, info.xp, t, {ok: true, item: info.product, amount: 1});
}
// Collects everything that is ready, then feeds every hungry animal while there is food.
export function tend(state, kind, t) {
  const info = animals[kind];
  const pen = state.pens[kind] || [];
  const ready = pen.map((animal, i) => (animal.fed && animal.ready <= t ? i : -1)).filter(i => i >= 0);
  const collected = many(ready, i => collect(state, kind, i, t));
  const hungry = pen.map((animal, i) => (animal.fed ? -1 : i)).filter(i => i >= 0);
  const fed = many(hungry, i => feed(state, kind, i, t));
  // A hungry animal can only stay hungry for want of feed: say so, also when other work did succeed.
  const hint = hungry.length > fed.count ? 'Je hebt geen ' + lower(info.food) + ' meer. Maak het in de voermolen.' : undefined;
  return {...collected, ok: collected.ok || fed.ok, fed: fed.count, hint,
    reason: collected.reason === FULL ? FULL : !collected.ok && !fed.ok ? (hint || collected.reason || 'Alle dieren zijn al bezig.') : undefined};
}

export function queue(state, shop, recipe, t) {
  const info = recipes[recipe];
  const jobs = state.shops[shop];
  if (!info || info.shop !== shop || !jobs) return fail('Dat kan deze werkplaats niet maken.');
  if (info.level > state.level) return fail(items[recipe].label + ' komt vrij op level ' + info.level + '.');
  if (jobs.length >= QUEUE) return fail('De wachtrij is vol. Haal eerst op wat klaar is.');
  for (const [item, n] of Object.entries(info.needs)) {
    const missing = n - (state.items[item] || 0);
    if (missing > 0) return fail('Je mist nog ' + missing + ' ' + lower(item) + '.');
  }
  for (const [item, n] of Object.entries(info.needs)) state.items[item] -= n;
  const start = Math.max(t, jobs.at(-1)?.done || 0);
  jobs.push({r: recipe, done: start + info.minutes * MIN});
  return {ok: true};
}
export function collectShop(state, shop, t) {
  const jobs = state.shops[shop] || [];
  const done = [];
  for (const job of jobs) if (job.done <= t) done.push(job);
  const result = many(done, job => {
    const info = recipes[job.r];
    if (free(state) < info.makes) return fail(FULL);
    state.items[job.r] += info.makes;
    jobs.splice(jobs.indexOf(job), 1);
    return gain(state, info.xp, t, {ok: true, item: job.r, amount: info.makes});
  });
  if (!done.length) result.reason = 'Er is nog niets klaar.';
  return result;
}

export function deliver(state, slot, t, day) {
  const order = state.orders[slot];
  if (!order?.lines) return fail('Hier staat geen bestelling.');
  for (const [item, n] of Object.entries(order.lines)) {
    const missing = n - (state.items[item] || 0);
    if (missing > 0) return fail('Je mist nog ' + missing + ' ' + lower(item) + '.');
  }
  for (const [item, n] of Object.entries(order.lines)) state.items[item] -= n;
  state.coins += order.coins;
  state.delivered++;
  if (state.pass.day !== day) state.pass = {day, today: 0, total: state.pass.total};
  const pass = Math.max(0, Math.min(PASS_PER_ORDER, PASS_CAP - state.pass.today));
  state.pass.today += pass;
  state.pass.total += pass;
  state.orders[slot] = newOrder(state);
  return gain(state, order.xp, t, {ok: true, coins: order.coins, pass, customer: order.customer});
}
export function trash(state, slot, t) {
  if (!state.orders[slot]?.lines) return fail('Hier staat geen bestelling.');
  state.orders[slot] = {wait: t + 2 * MIN};
  return {ok: true};
}

export function buyPlot(state) {
  if (state.plots.length >= MAX_PLOTS) return fail('Je hoeve heeft het maximale aantal akkers.');
  const price = plotPrice(state);
  if (state.coins < price) return fail('Een nieuwe akker kost ' + price + ' hoevemunten.');
  state.coins -= price;
  state.boughtPlots++;
  state.plots.push({crop: null, ready: 0});
  return {ok: true, paid: price};
}
export function buyAnimal(state, kind) {
  const pen = state.pens[kind];
  if (!pen) return fail('Dit hok is nog op slot.');
  if (pen.length >= MAX_ANIMALS) return fail('Dit hok zit vol.');
  const price = animalPrice(state, kind);
  if (state.coins < price) return fail('Een nieuwe ' + animals[kind].one.toLowerCase() + ' kost ' + price + ' hoevemunten.');
  state.coins -= price;
  state.bought[kind] = (state.bought[kind] || 0) + 1;
  pen.push({fed: false, ready: 0});
  return {ok: true, paid: price};
}
export function upgradeBarn(state) {
  if (state.barn >= MAX_BARN) return fail('Je schuur is al zo groot als hij kan worden.');
  const price = barnPrice(state);
  if (state.coins < price) return fail('Een grotere schuur kost ' + price + ' hoevemunten.');
  state.coins -= price;
  state.barn++;
  return {ok: true, paid: price};
}
export function sell(state, item, amount = 1) {
  if (!items[item] || !Number.isInteger(amount) || amount < 1) return fail('Dat kun je niet verkopen.');
  if ((state.items[item] || 0) < amount) return fail('Zoveel ' + lower(item) + ' heb je niet.');
  state.items[item] -= amount;
  const coins = sellPrice(item) * amount;
  state.coins += coins;
  return {ok: true, coins};
}

// Counts for the badges on the tabs.
export function summary(state, t) {
  const ripe = state.plots.filter(plot => plot.crop && plot.ready <= t).length;
  const animalsReady = Object.values(state.pens).flat().filter(animal => animal.fed && animal.ready <= t).length;
  const shopsDone = Object.values(state.shops).flat().filter(job => job.done <= t).length;
  const deliverable = state.orders.filter(order => order.lines &&
    Object.entries(order.lines).every(([item, n]) => (state.items[item] || 0) >= n)).length;
  return {ripe, animalsReady, shopsDone, deliverable};
}
