// Kattenhoeve: the screen. All rules live in rules.mjs; this file only draws and reacts to taps.
import * as R from './rules.mjs';
import {icon, animal as animalSvg, building as buildingSvg} from './art.mjs';
import {dutchDay} from '../economy.mjs';
import {createView} from './view3d.mjs';

const root = new URL('../', import.meta.url);
const KEY = 'kattentuin.v1.' + root.pathname + '.farm.001';
const MIN = 60000;
const $ = id => document.getElementById(id);
const label = id => R.items[id].label;
const named = cat => cat[0].toUpperCase() + cat.slice(1);
let state;
const TABS = ['hoeve', 'akkers', 'dieren', 'maken', 'klanten', 'schuur'];
let tab = TABS.includes(sessionStorage.getItem('farm-tab')) ? sessionStorage.getItem('farm-tab') : 'hoeve';
let view = null;
let sheetBuild = null;
let toastTimer;

const now = () => Date.now() + state.clockShift;
const today = () => dutchDay(Date.now());

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}
function art(html, className = 'ico') {
  const node = el('span', className);
  node.innerHTML = html;
  return node;
}
function button(text, className, onClick) {
  const node = el('button', className, text);
  node.type = 'button';
  node.onclick = onClick;
  return node;
}
function fmt(ms) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), r = s % 60;
  return h ? h + 'u ' + String(m).padStart(2, '0') + 'm' : m + ':' + String(r).padStart(2, '0');
}
const growText = minutes => (minutes < 60 ? minutes + ' min' : minutes / 60 + ' uur');
function timer(until, className = 'timer') {
  const node = el('span', className, fmt(until - now()));
  node.dataset.until = until;
  return node;
}
function priceTag(amount) {
  const node = el('span', 'price');
  node.append(art(icon('coin')), String(amount));
  return node;
}

// ---------- Saving ----------
function load() {
  let raw = null;
  try { raw = JSON.parse(localStorage.getItem(KEY)); } catch {}
  const shift = Number.isInteger(raw?.clockShift) ? raw.clockShift : 0;
  state = R.load(raw, Date.now() + shift);
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); return true; }
  catch { toast('Je browser kan je hoeve niet bewaren.'); return false; }
}

// ---------- Feedback ----------
// An open dialog makes the rest of the page inert and covers it, so feedback goes inside that dialog.
const layer = () => document.querySelector('dialog[open]') || document.body;
function toast(text) {
  if (!text) return;
  const node = $('toast');
  if (node.parentNode !== layer()) layer().append(node);
  node.textContent = text;
  node.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { node.hidden = true; }, 2800);
}
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
function fly(item, from, target) {
  if (!from || calm()) return;
  const to = $(target).getBoundingClientRect();
  const node = art(icon(item), 'flyer');
  node.style.left = from.left + from.width / 2 - 17 + 'px';
  node.style.top = from.top + from.height / 2 - 17 + 'px';
  layer().append(node);
  const dx = to.left + to.width / 2 - (from.left + from.width / 2), dy = to.top + to.height / 2 - (from.top + from.height / 2);
  node.animate([
    {transform: 'translate(0,0) scale(1)'},
    {transform: `translate(${dx * .4}px, ${dy * .4 - 50}px) scale(1.25)`, offset: .45},
    {transform: `translate(${dx}px, ${dy}px) scale(.5)`, opacity: .3}
  ], {duration: 750, easing: 'cubic-bezier(.4,0,.6,1)'}).onfinish = () => node.remove();
}
function floatText(from, text) {
  if (!from || calm()) return;
  const node = el('span', 'float', text);
  node.style.left = from.left + from.width / 2 - 20 + 'px';
  node.style.top = from.top + 4 + 'px';
  layer().append(node);
  node.animate([{transform: 'translateY(0)', opacity: 1}, {transform: 'translateY(-36px)', opacity: 0}],
    {duration: 900, easing: 'ease-out'}).onfinish = () => node.remove();
}
function shake(node) {
  if (!node?.classList || calm()) return;
  node.classList.remove('shake');
  void node.offsetWidth;
  node.classList.add('shake');
}

// Applies a rule result: save, redraw, effects, level up.
function act(result, source, success) {
  const from = source?.getBoundingClientRect?.();
  if (!result.ok) {
    toast(result.reason);
    shake(source);
    return result;
  }
  save();
  const message = success ? success(result) : result.reason;
  toast(message);
  const got = result.got || (result.item ? {[result.item]: result.amount} : {});
  Object.keys(got).slice(0, 3).forEach((item, i) => setTimeout(() => fly(item, from, 'barn-chip'), i * 90));
  if (result.coins && !result.item) fly('coin', from, 'coins');
  if (result.xp) floatText(from, '+' + result.xp + ' XP');
  render();
  if (result.levelUp) setTimeout(() => showLevelUp(result.levelUp), calm() ? 0 : 500);
  return result;
}

// ---------- Drawing ----------
function render() {
  const t = now();
  const made = state.made;
  R.catchUp(state, t);
  if (state.made !== made) save();
  renderTop();
  const summary = R.summary(state, t);
  const badges = {akkers: summary.ripe, dieren: summary.animalsReady, maken: summary.shopsDone, klanten: summary.deliverable};
  for (const node of document.querySelectorAll('.tabs button')) {
    node.setAttribute('aria-pressed', node.dataset.tab === tab);
    node.querySelector('.badge').textContent = badges[node.dataset.tab] || '';
  }
  for (const section of document.querySelectorAll('.tab')) section.hidden = section.id !== 'tab-' + tab;
  document.body.classList.toggle('in-world', tab === 'hoeve');
  if (tab === 'hoeve' && !document.hidden) view?.start(); else view?.stop();
  ({hoeve: renderWorld, akkers: renderFields, dieren: renderPens, maken: renderShops, klanten: renderOrders, schuur: renderBarn})[tab](t);
  if (sheetBuild && $('sheet').open) $('sheet-body').replaceChildren(sheetBuild(t));
}
function renderTop() {
  $('coins').textContent = state.coins.toLocaleString('nl-NL');
  $('level-num').textContent = state.level;
  const low = R.levels[state.level - 1], high = R.levels[state.level];
  $('xp-fill').style.width = high === undefined ? '100%' : Math.min(100, (state.xp - low) / (high - low) * 100) + '%';
  $('level').setAttribute('aria-label', 'Level ' + state.level + (high === undefined ? ', hoogste level' : ', nog ' + (high - state.xp) + ' XP tot level ' + (state.level + 1)));
  const stock = R.stock(state), room = R.capacity(state);
  $('barn-fill').textContent = stock + '/' + room;
  $('barn-chip').classList.toggle('full', stock >= room * 0.9);
  $('pass-today').textContent = R.passToday(state, today()) + '/' + R.PASS_CAP;
  $('clock-shift').textContent = state.clockShift ? 'klok +' + Math.round(state.clockShift / MIN) + ' min' : '';
}

// ---------- The 3D farm ----------
function renderWorld(t) {
  $('world-harvest').hidden = state.plots.filter(plot => plot.crop && plot.ready <= t).length < 2;
  $('world-plant').hidden = state.plots.filter(plot => !plot.crop).length < 2;
  view?.redraw();
}
function openTab(name) {
  tab = name;
  sessionStorage.setItem('farm-tab', tab);
  render();
  scrollTo({top: 0, behavior: 'auto'});
}
// What a tap on the 3D farm does. `rect` is where the finger was, for the flying items.
function tapWorld(tag, rect) {
  const source = {getBoundingClientRect: () => rect};
  const [kind, a, b] = tag.split(':'), t = now();
  if (kind === 'plot') {
    const i = Number(a), plot = state.plots[i];
    if (!plot) return;
    if (!plot.crop) return openSeeds(i);
    if (plot.ready <= t) return act(R.harvest(state, i, t), source);
    return toast(label(plot.crop) + ' groeit nog · ' + fmt(plot.ready - t));
  }
  if (kind === 'buyplot') return act(R.buyPlot(state), source, r => 'Nieuwe akker gekocht voor ' + r.paid + ' hoevemunten.');
  if (kind === 'animal') return tapAnimal(a, Number(b), source);
  if (kind === 'pen') {
    if (!state.pens[a]) return toast(R.animals[a].label + ' komt vrij op level ' + R.animals[a].level + '.');
    return tendPen(a, source);
  }
  if (kind === 'shop') {
    if (!state.shops[a]) return toast(R.workshops[a].label + ' komt vrij op level ' + R.workshops[a].level + '.');
    return openShop(a);
  }
  if (kind === 'board') return openTab('klanten');
  if (kind === 'barn') return openTab('schuur');
  if (kind === 'house') return toast('Hier woont de boerenkat. Miauw!');
}

function renderFields(t) {
  const nodes = state.plots.map((plot, i) => {
    const node = el('button', 'plot');
    node.type = 'button';
    if (!plot.crop) {
      node.classList.add('empty');
      node.append(el('span', 'plot-hint', 'Zaaien'));
      node.setAttribute('aria-label', 'Lege akker ' + (i + 1) + ': zaaien');
      node.onclick = () => openSeeds(i);
      return node;
    }
    const info = R.crops[plot.crop], left = plot.ready - t, ripe = left <= 0;
    node.dataset.stage = ripe ? 'ripe' : left > info.minutes * MIN / 2 ? 'sprout' : 'grow';
    node.classList.toggle('ripe', ripe);
    node.append(art(node.dataset.stage === 'sprout' ? icon('sprout') : icon(plot.crop), 'crop'));
    if (!ripe) node.append(timer(plot.ready));
    node.setAttribute('aria-label', label(plot.crop) + (ripe ? ': rijp, oogsten' : ': groeit nog'));
    node.onclick = () => (plot.ready <= now()
      ? act(R.harvest(state, i, now()), node)
      : toast(label(plot.crop) + ' groeit nog · ' + fmt(plot.ready - now())));
    return node;
  });
  if (state.plots.length < R.MAX_PLOTS) {
    const buy = el('button', 'plot buy');
    buy.type = 'button';
    buy.append(el('strong', '', '+ Akker'), priceTag(R.plotPrice(state)));
    buy.onclick = () => act(R.buyPlot(state), buy, r => 'Nieuwe akker gekocht voor ' + r.paid + ' hoevemunten.');
    nodes.push(buy);
  }
  $('plots').replaceChildren(...nodes);
  const ripe = state.plots.filter(plot => plot.crop && plot.ready <= t).length;
  $('harvest-all').hidden = ripe < 2;
  $('plant-all').hidden = state.plots.filter(plot => !plot.crop).length < 2;
}
function openSeeds(index) {
  openSheet(index === 'all' ? 'Alle lege akkers zaaien' : 'Wat wil je zaaien?', () => {
    const list = el('div', 'seed-list');
    for (const [id, info] of Object.entries(R.crops)) {
      const locked = info.level > state.level;
      const row = el('button', 'seed' + (locked ? ' locked' : ''));
      row.type = 'button';
      row.disabled = locked;
      const text = el('span', 'seed-text');
      text.append(el('strong', '', label(id)),
        el('small', '', locked ? 'Komt vrij op level ' + info.level : growText(info.minutes) + ' · oogst ' + R.YIELD + ' · +' + info.xp + ' XP'));
      const have = state.items[id];
      const side = locked ? art(icon('lock'), 'seed-side ico')
        : have > 0 ? el('span', 'seed-side', 'Je hebt ' + have)
        : id === 'tarwe' && state.coins < R.seedPrice(id) ? el('span', 'seed-side', 'Gratis zaad') : priceTag(R.seedPrice(id));
      row.append(art(icon(id), 'seed-art'), text, side);
      row.onclick = () => {
        const result = index === 'all' ? R.plantAll(state, id, now()) : R.plant(state, index, id, now());
        if (result.ok) closeSheet();
        act(result, row, r => (index === 'all' ? r.count + '× ' + label(id).toLowerCase() + ' gezaaid' : label(id) + ' gezaaid')
          + (r.paid ? ' (zaad: ' + r.paid + ' hoevemunten)' : '') + (r.reason ? '. ' + r.reason : '.'));
      };
      list.append(row);
    }
    return list;
  });
}

function renderPens(t) {
  const nodes = Object.entries(R.animals).map(([kind, info]) => {
    const pen = state.pens[kind];
    const card = el('article', 'pen card');
    if (!pen) {
      card.classList.add('locked');
      card.append(art(animalSvg(kind), 'pen-art'), el('strong', '', info.label), el('small', '', 'Komt vrij op level ' + info.level));
      return card;
    }
    const head = el('div', 'pen-head');
    const title = el('div');
    title.append(el('h3', '', info.label),
      el('small', '', pen.length + ' van ' + R.MAX_ANIMALS + ' · ' + label(info.food) + ': ' + state.items[info.food]));
    const tend = button('Verzorgen', 'primary small', () => tendPen(kind, tend));
    head.append(title, tend);
    const grid = el('div', 'animals');
    pen.forEach((animal, i) => {
      const node = el('button', 'animal');
      node.type = 'button';
      node.append(art(animalSvg(kind), 'animal-art'));
      node.onclick = () => tapAnimal(kind, i, node);
      if (!animal.fed) {
        node.classList.add('hungry');
        node.append(art(icon(info.food), 'bubble'));
        node.setAttribute('aria-label', info.one + ' heeft honger: voeren met ' + label(info.food).toLowerCase());
      } else if (animal.ready <= t) {
        node.classList.add('ready');
        node.append(art(icon(info.product), 'bubble'));
        node.setAttribute('aria-label', label(info.product) + ' ophalen');
      } else {
        node.classList.add('busy');
        node.append(timer(animal.ready));
        node.setAttribute('aria-label', info.one + ' is bezig');
      }
      grid.append(node);
    });
    if (pen.length < R.MAX_ANIMALS) {
      const buy = el('button', 'animal buy');
      buy.type = 'button';
      buy.append(el('strong', '', '+ ' + info.one), priceTag(R.animalPrice(state, kind)));
      buy.onclick = () => act(R.buyAnimal(state, kind), buy, r => 'Nieuwe ' + info.one.toLowerCase() + ' voor ' + r.paid + ' hoevemunten!');
      grid.append(buy);
    }
    card.append(head, grid);
    return card;
  });
  $('pens').replaceChildren(...nodes);
}

function tapAnimal(kind, i, source) {
  const info = R.animals[kind], animal = state.pens[kind]?.[i];
  if (!animal) return;
  if (!animal.fed) return act(R.feed(state, kind, i, now()), source, () => info.one + ' gevoerd.');
  if (animal.ready <= now()) return act(R.collect(state, kind, i, now()), source);
  toast(info.one + ' is bezig · nog ' + fmt(animal.ready - now()));
}
function tendPen(kind, source) {
  const info = R.animals[kind];
  return act(R.tend(state, kind, now()), source, r => {
    const parts = [];
    if (r.count) parts.push(r.count + '× ' + label(info.product).toLowerCase() + ' opgehaald');
    if (r.fed) parts.push(r.fed + ' gevoerd');
    return parts.join(', ') + '.' + (r.hint ? ' ' + r.hint : '') + (r.reason ? ' ' + r.reason : '');
  });
}

function renderShops(t) {
  const nodes = Object.entries(R.workshops).map(([id, info]) => {
    const jobs = state.shops[id];
    const card = el('button', 'shop card');
    card.type = 'button';
    card.append(art(buildingSvg(id), 'shop-art'), el('strong', '', info.label));
    if (!jobs) {
      card.classList.add('locked');
      card.disabled = true;
      card.append(el('small', '', 'Komt vrij op level ' + info.level));
      return card;
    }
    const done = jobs.filter(job => job.done <= t).length;
    const working = jobs.find(job => job.done > t);
    const status = el('small');
    if (working) status.append('Maakt ' + label(working.r).toLowerCase() + ' · ', timer(working.done));
    else status.textContent = done ? 'Alles is klaar' : 'Wacht op werk';
    card.append(status);
    if (done) card.append(el('span', 'ready-badge', done + ' klaar'));
    card.setAttribute('aria-label', info.label + (done ? ', ' + done + ' klaar' : ''));
    card.onclick = () => openShop(id);
    return card;
  });
  $('shops').replaceChildren(...nodes);
}
function openShop(id) {
  openSheet(R.workshops[id].label, t => {
    const body = el('div');
    const jobs = state.shops[id];
    const queue = el('div', 'queue');
    for (let i = 0; i < R.QUEUE; i++) {
      const job = jobs[i];
      const slot = el('div', 'slot' + (job ? (job.done <= t ? ' done' : ' busy') : ''));
      if (job) slot.append(art(icon(job.r), 'slot-art'), job.done <= t ? el('span', '', 'Klaar') : timer(job.done));
      else slot.append(el('span', '', 'Vrij'));
      queue.append(slot);
    }
    const done = jobs.filter(job => job.done <= t).length;
    const take = button(done ? 'Ophalen (' + done + ')' : 'Nog niets klaar', 'primary collect', () => act(R.collectShop(state, id, now()), take,
      r => Object.entries(r.got).map(([item, n]) => n + '× ' + label(item).toLowerCase()).join(', ') + ' opgehaald.' + (r.reason ? ' ' + r.reason : '')));
    take.disabled = !done;
    const list = el('div', 'recipes');
    for (const [recipe, info] of Object.entries(R.recipes).filter(([, info]) => info.shop === id)) {
      const locked = info.level > state.level;
      const row = el('div', 'recipe' + (locked ? ' locked' : ''));
      const text = el('div', 'recipe-text');
      text.append(el('strong', '', label(recipe) + (info.makes > 1 ? ' ×' + info.makes : '')),
        el('small', '', locked ? 'Komt vrij op level ' + info.level : growText(info.minutes) + ' · +' + info.xp + ' XP'));
      const needs = el('div', 'needs');
      let short = false;
      for (const [item, n] of Object.entries(info.needs)) {
        const have = state.items[item];
        if (have < n) short = true;
        const chip = el('span', 'need' + (have < n ? ' short' : ''));
        chip.append(art(icon(item)), have + '/' + n);
        chip.title = label(item);
        needs.append(chip);
      }
      text.append(needs);
      const make = button('Maak', 'primary small', () => act(R.queue(state, id, recipe, now()), make, () => label(recipe) + ' staat in de wachtrij.'));
      make.disabled = locked || short || jobs.length >= R.QUEUE;
      row.append(art(icon(recipe), 'seed-art'), text, make);
      list.append(row);
    }
    body.append(queue, take, list);
    return body;
  });
}

function renderOrders(t) {
  const passLeft = R.PASS_CAP - R.passToday(state, today());
  $('order-note').textContent = 'Game Pass-XP vandaag: ' + R.passToday(state, today()) + ' / ' + R.PASS_CAP;
  const nodes = state.orders.map((order, slot) => {
    const card = el('article', 'order card');
    if (!order.lines) {
      card.classList.add('waiting');
      card.append(art(icon('clock')), el('strong', '', 'Nieuwe klant komt eraan'), timer(order.wait, 'wait'));
      return card;
    }
    const head = el('div', 'order-head');
    const face = el('img');
    face.src = new URL('../assets/skin-' + order.customer + '.svg', import.meta.url).href;
    face.alt = '';
    head.append(face, el('strong', '', named(order.customer)));
    const list = el('ul');
    let ready = true;
    for (const [item, n] of Object.entries(order.lines)) {
      const have = state.items[item];
      if (have < n) ready = false;
      const line = el('li');
      line.append(art(icon(item), 'line-art'), el('span', '', label(item)), el('span', 'have' + (have < n ? ' short' : ''), Math.min(have, n) + '/' + n));
      list.append(line);
    }
    const reward = el('div', 'reward');
    const xp = el('span', 'price');
    xp.append(art(icon('xp')), '+' + order.xp);
    reward.append(priceTag(order.coins), xp);
    if (passLeft > 0) {
      const pass = el('span', 'price');
      pass.append(art(icon('pass')), '+' + Math.min(R.PASS_PER_ORDER, passLeft));
      reward.append(pass);
    }
    const actions = el('div', 'order-actions');
    const deliver = button('Leveren', 'primary', () => act(R.deliver(state, slot, now(), today()), deliver,
      r => named(r.customer) + ' is blij! +' + r.coins + ' hoevemunten' + (r.pass ? ' en +' + r.pass + ' pass-XP' : '') + '.'));
    deliver.disabled = !ready;
    const bin = el('button', 'ghost');
    bin.type = 'button';
    bin.setAttribute('aria-label', 'Bestelling van ' + named(order.customer) + ' weggooien');
    bin.append(art(icon('trash')));
    bin.onclick = () => {
      if (!bin.classList.contains('armed')) {
        bin.classList.add('armed');
        toast('Tik nog een keer om deze bestelling weg te gooien. Er komt over 2 minuten een nieuwe.');
        setTimeout(() => bin.classList.remove('armed'), 3000);
        return;
      }
      act(R.trash(state, slot, now()), bin, () => 'Bestelling weggegooid.');
    };
    actions.append(deliver, bin);
    card.classList.toggle('ready', ready);
    card.append(head, list, reward, actions);
    return card;
  });
  $('orders').replaceChildren(...nodes);
}

function renderBarn() {
  const stock = R.stock(state), room = R.capacity(state);
  const meter = el('div', 'barn-meter card');
  const bar = el('div', 'meter' + (stock >= room ? ' full' : ''));
  const fill = el('i');
  fill.style.width = Math.min(100, stock / room * 100) + '%';
  bar.append(fill);
  meter.append(el('p', '', stock + ' van de ' + room + ' plekken bezet'), bar);
  if (state.barn < R.MAX_BARN) {
    const grow = el('button', 'primary');
    grow.type = 'button';
    grow.append('Schuur vergroten (+25) · ', priceTag(R.barnPrice(state)));
    grow.onclick = () => act(R.upgradeBarn(state), grow, () => 'Je schuur is groter geworden!');
    meter.append(grow);
  }
  const owned = Object.keys(R.items).filter(id => state.items[id] > 0);
  const goods = el('div', 'goods');
  for (const id of owned) {
    const tile = el('div', 'good');
    const sell = el('button');
    sell.type = 'button';
    sell.append('Verkoop ', priceTag(R.sellPrice(id)));
    sell.setAttribute('aria-label', 'Eén ' + label(id).toLowerCase() + ' verkopen voor ' + R.sellPrice(id) + ' hoevemunten');
    sell.onclick = () => act(R.sell(state, id, 1), sell, r => label(id) + ' verkocht voor ' + r.coins + '.');
    tile.append(art(icon(id), 'item-art'), el('strong', '', label(id)), el('b', '', String(state.items[id])), sell);
    goods.append(tile);
  }
  const stats = el('p', 'farm-stats', state.delivered + ' bestellingen geleverd · level ' + state.level + ' · ' + state.xp + ' XP');
  $('barn').replaceChildren(meter, owned.length ? goods : el('p', 'empty-note', 'Je schuur is leeg. Oogst iets op je akkers!'), stats);
}

// ---------- Sheets and dialogs ----------
function openSheet(title, build) {
  $('sheet-title').textContent = title;
  sheetBuild = build;
  $('sheet-body').replaceChildren(build(now()));
  if (!$('sheet').open) $('sheet').showModal();
}
function closeSheet() {
  if ($('sheet').open) $('sheet').close();
}
function showLevelUp(info) {
  const kinds = {crop: 'Nieuw gewas', animal: 'Nieuw dier', shop: 'Nieuwe werkplaats', recipe: 'Nieuw recept'};
  $('levelup-title').textContent = 'Level ' + info.level + '!';
  $('levelup-coins').replaceChildren('Cadeau: ', priceTag(info.coins));
  const list = info.unlocks.map(unlock => {
    const row = el('li');
    const drawing = unlock.kind === 'animal' ? animalSvg(unlock.id) : unlock.kind === 'shop' ? buildingSvg(unlock.id) : icon(unlock.id);
    row.append(art(drawing, 'unlock-art'), el('span', '', kinds[unlock.kind] + ': ' + unlock.label));
    return row;
  });
  $('levelup-list').replaceChildren(...(list.length ? list : [el('li', '', 'Meer klanten en grotere bestellingen.')]));
  if (!$('levelup').open) $('levelup').showModal();
}

// ---------- Start ----------
for (const node of document.querySelectorAll('[data-icon]')) node.innerHTML = icon(node.dataset.icon);
load();
save();
try {
  view = createView({canvas: $('world'), getState: () => state, now, onTap: tapWorld, calm});
} catch {
  // Without a canvas the farm still works through the other tabs.
  view = null;
  document.querySelector('[data-tab="hoeve"]').hidden = true;
  if (tab === 'hoeve') tab = 'akkers';
}
for (const node of document.querySelectorAll('.tabs button')) node.onclick = () => openTab(node.dataset.tab);
$('world-harvest').onclick = () => act(R.harvestAll(state, now()), $('world-harvest'), r => r.count + ' akkers geoogst.' + (r.reason ? ' ' + r.reason : ''));
$('world-plant').onclick = () => openSeeds('all');
$('world-home').onclick = () => view?.home();
$('world-turn').onclick = () => view?.turn(Math.PI / 2);
// A short hint once per visit; it stores nothing.
if (!sessionStorage.getItem('farm-hint3d')) {
  $('world-hint').hidden = false;
  setTimeout(() => { $('world-hint').hidden = true; }, 6000);
  sessionStorage.setItem('farm-hint3d', '1');
}
$('barn-chip').onclick = () => document.querySelector('[data-tab="schuur"]').click();
$('level').onclick = () => {
  const high = R.levels[state.level];
  toast(high === undefined ? 'Je hoeve is op het hoogste level!' : 'Nog ' + (high - state.xp) + ' XP tot level ' + (state.level + 1) + '.');
};
$('harvest-all').onclick = () => act(R.harvestAll(state, now()), $('harvest-all'), r => r.count + ' akkers geoogst.' + (r.reason ? ' ' + r.reason : ''));
$('plant-all').onclick = () => openSeeds('all');
$('skip').onclick = () => {
  state.clockShift += 5 * MIN;
  save();
  render();
  toast('Testklok: 5 minuten vooruit.');
};
$('sheet').addEventListener('close', () => { sheetBuild = null; });
window.addEventListener('storage', event => { if (event.key === KEY) { load(); render(); } });
document.addEventListener('visibilitychange', () => { if (document.hidden) view?.stop(); else render(); });
setInterval(() => {
  if (document.hidden) return;
  const t = now();
  let crossed = false;
  for (const node of document.querySelectorAll('[data-until]')) {
    const left = Number(node.dataset.until) - t;
    if (left <= 0) crossed = true;
    else node.textContent = fmt(left);
  }
  if (crossed) render();
}, 1000);
render();
if (!state.delivered && state.xp === 0) toast('Welkom op je hoeve! Kijk bij Klanten: Miso wil al 2 tarwe.');
