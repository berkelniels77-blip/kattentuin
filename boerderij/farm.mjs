// Kattenhoeve: the screen. All rules live in rules.mjs; this file only draws and reacts to taps.
import * as R from './rules.mjs';
import {hold} from '../wacht.mjs';
import {icon, animal as animalSvg, building as buildingSvg} from './art.mjs';
import {shopsOf, shopSvg} from './winkels.mjs';
import {dutchDay} from '../economy.mjs';
import {logQuest, logBest} from '../questlog.mjs';
import {createView} from './view3d.mjs';
import {createGLView} from './view-gl.mjs';
import {plotSpot, spots, PLOT} from './world3d.mjs';
import {sfx} from '../spellen/sfx.mjs';
import {music} from '../sound.mjs';
import {applySeason, chosenCat, isManor} from '../season.mjs';
import {storm} from '../storm.mjs';
import {farmAir} from '../spellen/zijwaarts.mjs';
import {enliven} from '../cat-life.mjs';
import {comeIn, initWindowShow} from '../window-show.mjs';
applySeason();
farmAir();
// The cat you chose in Katten Tuin lives on the farm too: it gives the tips and walks along.
const myCat = chosenCat();

const root = new URL('../', import.meta.url);
const KEY = 'kattentuin.v1.' + root.pathname + '.farm.001';
const MIN = 60000;
const $ = id => document.getElementById(id);
const label = id => R.items[id].label;
const named = cat => cat[0].toUpperCase() + cat.slice(1);
let state;
let view = null;
// The coach can be switched off in the help sheet; that choice is kept apart from the farm itself.
const TIPS = KEY + '.tips';
let tipsOn = localStorage.getItem(TIPS) !== 'uit';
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
// A little burst of stars (or hearts) where you tapped.
function sparks(from, kind = 'star', count = 8) {
  if (!from || calm()) return;
  const cx = from.left + from.width / 2, cy = from.top + from.height / 2;
  for (let i = 0; i < count; i++) {
    const node = el('span', kind === 'heart' ? 'pop-heart' : 'pop-star');
    node.style.left = cx - 8 + 'px';
    node.style.top = cy - 8 + 'px';
    layer().append(node);
    const a = i / count * Math.PI * 2 + Math.random() * 0.5, d = 30 + Math.random() * 22, rise = kind === 'heart' ? 34 : 0;
    node.animate([
      {transform: 'translate(0,0) scale(.3)', opacity: 1},
      {transform: `translate(${Math.cos(a) * d}px, ${Math.sin(a) * d * 0.7 - rise}px) scale(1)`, opacity: 1, offset: .6},
      {transform: `translate(${Math.cos(a) * d * 1.2}px, ${Math.sin(a) * d * 0.8 - rise * 1.6}px) scale(.8)`, opacity: 0}
    ], {duration: 700 + Math.random() * 250, easing: 'cubic-bezier(.2,.8,.4,1)'}).onfinish = () => node.remove();
  }
}
// Confetti for a new level.
function confetti() {
  if (calm()) return;
  const colors = ['#f4a94a', '#8cc07a', '#7cc6e0', '#f3a2b4', '#a387c4', '#f6d65a'];
  for (let i = 0; i < 44; i++) {
    const bit = el('i', 'confetti-bit');
    bit.style.left = Math.random() * 100 + 'vw';
    bit.style.background = colors[i % colors.length];
    layer().append(bit);
    bit.animate([
      {transform: 'translate(0,-24px) rotate(0deg)'},
      {transform: `translate(${(Math.random() - 0.5) * 170}px, 105vh) rotate(${(Math.random() - 0.5) * 1440}deg)`}
    ], {duration: 1500 + Math.random() * 1200, delay: Math.random() * 400, easing: 'cubic-bezier(.3,.6,.6,1)', fill: 'backwards'}).onfinish = () => bit.remove();
  }
}
const voices = {kip: 'cluck', koe: 'moo', schaap: 'baa'};
function shake(node) {
  if (!node?.classList || calm()) return;
  node.classList.remove('shake');
  void node.offsetWidth;
  node.classList.add('shake');
}

// Applies a rule result: save, redraw, effects, level up. `quiet` leaves the message to the caller (swipes).
function act(result, source, success, quiet = false) {
  const from = source?.getBoundingClientRect?.();
  if (!result.ok) {
    if (!quiet) {
      toast(result.reason);
      shake(source);
    }
    return result;
  }
  save();
  countQuests(result);
  if (!quiet) toast(success ? success(result) : result.reason);
  const got = result.got || (result.item ? {[result.item]: result.amount} : {});
  // A sound and a burst of stars for everything that works out.
  if (result.customer) sfx.coin();
  else if (Object.keys(got).length) sfx.harvest();
  else if (result.coins) sfx.coin();
  else sfx.tap();
  if (result.xp) setTimeout(() => sfx.sparkle(), 170);
  sparks(from);
  Object.keys(got).slice(0, 3).forEach((item, i) => setTimeout(() => fly(item, from, 'dock-barn'), i * 90));
  if (result.coins && !result.item) fly('coin', from, 'coins');
  if (result.xp) floatText(from, '+' + result.xp + ' XP');
  render();
  if (result.levelUp) setTimeout(() => showLevelUp(result.levelUp), calm() ? 0 : 500);
  return result;
}

// Battlepass quests: what was harvested, collected, made or delivered. Only counts leave the farm.
const products = new Set(Object.values(R.animals).map(info => info.product));
function countQuests(result) {
  const got = result.got || (result.item ? {[result.item]: result.amount} : {});
  const add = {'hoeve-lever': result.customer ? 1 : 0};
  for (const [item, n] of Object.entries(got)) {
    const kind = R.crops[item] ? 'hoeve-oogst' : products.has(item) ? 'hoeve-dier' : R.recipes[item] ? 'hoeve-maak' : null;
    if (kind) add[kind] = (add[kind] || 0) + n;
  }
  logQuest(add);
  logBest('hoeve-play', 1);
}

// ---------- Drawing ----------
function render() {
  const t = now();
  const made = state.made;
  R.catchUp(state, t);
  if (state.made !== made) save();
  renderTop();
  updateWorld(t);
  if (sheetBuild && $('sheet').open) $('sheet-body').replaceChildren(sheetBuild(t));
}
function renderTop() {
  $('coins').textContent = state.coins.toLocaleString(globalThis.Language?.locale || 'nl-NL');
  $('level-num').textContent = state.level;
  const low = R.levels[state.level - 1], high = R.levels[state.level];
  $('xp-fill').style.width = high === undefined ? '100%' : Math.min(100, (state.xp - low) / (high - low) * 100) + '%';
  $('level').setAttribute('aria-label', 'Level ' + state.level + (high === undefined ? ', hoogste level' : ', nog ' + (high - state.xp) + ' XP tot level ' + (state.level + 1)));
  const stock = R.stock(state), room = R.capacity(state);
  $('barn-fill').textContent = stock + '/' + room;
  $('dock-barn').classList.toggle('full', stock >= room * 0.9);
}

// ---------- The 3D farm ----------
function updateWorld(t) {
  $('world-harvest').hidden = state.plots.filter(plot => plot.crop && plot.ready <= t).length < 2;
  $('world-plant').hidden = state.plots.filter(plot => !plot.crop).length < 2;
  const summary = R.summary(state, t);
  $('badge-orders').textContent = summary.deliverable || '';
  const step = tipsOn ? coachStep(t) : null;
  $('coach').hidden = !step;
  if (step) {
    $('coach-text').textContent = step.text;
    $('coach-text').setAttribute('aria-label', step.text + ' Tik om erheen te kijken.');
    // A new kind of step gets a little hop, so you notice that the tip changed.
    if ($('coach').dataset.tag !== step.tag) {
      $('coach').dataset.tag = step.tag;
      $('coach').classList.remove('new');
      if (!calm()) { void $('coach').offsetWidth; $('coach').classList.add('new'); }
    }
  }
  view?.setCoach(step && {tag: step.tag, at: step.at});
  view?.redraw();
}

// ---------- The coach: one clear next step, with an arrow on the farm ----------
const plotPoint = i => [plotSpot(i)[0] + PLOT / 2, plotSpot(i)[1] + PLOT / 2, 0.9];
const shopPoint = id => [spots[id][0], spots[id][1], id === 'voermolen' ? 6.6 : 4.6];
function coachStep(t) {
  const lower = id => label(id).toLowerCase();
  for (const [id, jobs] of Object.entries(state.shops)) {
    const done = jobs.filter(job => job.done <= t);
    if (done.length) return {text: lower(done[0].r)[0].toUpperCase() + lower(done[0].r).slice(1) + ' is klaar in de ' + R.workshops[id].label.toLowerCase() + '. Tik op het gebouw om het op te halen.', tag: 'shop:' + id, at: shopPoint(id)};
  }
  const order = state.orders.find(o => o.lines && Object.entries(o.lines).every(([item, n]) => state.items[item] >= n));
  if (order) return {text: named(order.customer) + ' wacht bij het bestelbord en jij hebt alles. Tik op het bord om te leveren.', tag: 'board', at: [spots.board[0], spots.board[1], 3.6]};
  const ripe = state.plots.findIndex(plot => plot.crop && plot.ready <= t);
  if (ripe >= 0) return {text: 'Je ' + lower(state.plots[ripe].crop) + ' is rijp! Tik op de akker om te oogsten.', tag: 'plot:' + ripe, at: plotPoint(ripe)};
  for (const [kind, pen] of Object.entries(state.pens)) {
    const info = R.animals[kind], penPoint = [spots[kind][0], spots[kind][1], 2.4];
    if (pen.some(animal => animal.fed && animal.ready <= t)) return {text: 'Je ' + info.one.toLowerCase() + ' heeft ' + lower(info.product) + ' voor je. Tik op het dier met het gele wolkje.', tag: 'pen:' + kind, at: penPoint};
    if (pen.some(animal => !animal.fed)) {
      if (state.items[info.food] > 0) return {text: 'Een ' + info.one.toLowerCase() + ' met een roze wolkje heeft honger. Tik erop om hem ' + lower(info.food) + ' te geven.', tag: 'pen:' + kind, at: penPoint};
      const recipe = R.recipes[info.food], mill = state.shops[recipe.shop];
      if (mill && mill.length < R.QUEUE && recipe.level <= state.level && Object.entries(recipe.needs).every(([item, n]) => state.items[item] >= n)) {
        return {text: 'Je dieren hebben honger, maar je hebt geen ' + lower(info.food) + '. Tik op de ' + R.workshops[recipe.shop].label.toLowerCase() + ' om het te maken.', tag: 'shop:' + recipe.shop, at: shopPoint(recipe.shop)};
      }
    }
  }
  const empty = state.plots.findIndex(plot => !plot.crop);
  if (empty >= 0) return {text: 'Tik op een lege akker om iets te zaaien. Tarwe is het snelst klaar.', tag: 'plot:' + empty, at: plotPoint(empty)};
  const growing = state.plots.reduce((best, plot, i) => (plot.crop && (best < 0 || plot.ready < state.plots[best].ready) ? i : best), -1);
  if (growing >= 0) return {text: 'Je ' + lower(state.plots[growing].crop) + ' groeit. Over ' + fmt(state.plots[growing].ready - t) + ' kun je oogsten.', tag: 'plot:' + growing, at: plotPoint(growing)};
  return null;
}

// What a tap on the 3D farm does. `rect` is where the finger was, for the flying items.
function tapWorld(tag, rect) {
  const source = {getBoundingClientRect: () => rect};
  const [kind, a, b] = tag.split(':'), t = now();
  if (kind === 'plot') {
    const i = Number(a), plot = state.plots[i];
    if (!plot) return;
    if (!plot.crop) return view?.groundTag ? openTray(i, rect) : openSeeds(i);
    if (plot.ready <= t) return act(R.harvest(state, i, t), source);
    // A little sign above the field says how long it still needs.
    if (view?.flash?.(tag, label(plot.crop) + ' ' + fmt(plot.ready - t))) return sfx.tap();
    return toast(label(plot.crop) + ' groeit nog ' + fmt(plot.ready - t) + '.');
  }
  if (kind === 'buyplot') return act(R.buyPlot(state), source, r => 'Nieuwe akker gekocht voor ' + r.paid + ' hoevemunten.');
  if (kind === 'animal') {
    const animal = state.pens[a]?.[Number(b)];
    if (animal?.fed && animal.ready > t && view?.flash?.(tag, R.animals[a].one + ' ' + fmt(animal.ready - t))) return sfx.tap();
    return tapAnimal(a, Number(b), source);
  }
  if (kind === 'me') { sfx.meow(); sparks(rect, 'heart', 6); return toast(myCat.name.charAt(0).toUpperCase() + myCat.name.slice(1) + ' spint tevreden.'); }
  if (kind === 'pen') {
    if (!state.pens[a]) return toast(R.animals[a].label + ' komt vrij op level ' + R.animals[a].level + '.');
    return openPen(a);
  }
  if (kind === 'shop') {
    if (!state.shops[a]) return toast(R.workshops[a].label + ' komt vrij op level ' + R.workshops[a].level + '.');
    return openShop(a);
  }
  if (kind === 'board') return openOrders();
  if (kind === 'barn') return openBarn();
  if (kind === 'house') { sfx.meow(); return toast('Hier woont de boerenkat. Miauw!'); }
  if (kind === 'boat') { sfx.meow(1.25); sparks(rect, 'heart', 5); return toast('Ahoi! De zeilkat vaart rondjes om je eiland.'); }
}

// ---------- Swipes: everything your finger passes over gets done, with one message at the end ----------
function canSwipe(tag) {
  const [kind, a, b] = tag.split(':'), t = now();
  if (kind === 'plot') {
    const plot = state.plots[Number(a)];
    return !!plot?.crop && plot.ready <= t;
  }
  if (kind === 'animal') {
    const animal = state.pens[a]?.[Number(b)];
    return !!animal && (animal.fed ? animal.ready <= t : state.items[R.animals[a].food] > 0);
  }
  return false;
}
let swiped = null;
function swipeWorld(tag, rect) {
  const [kind, a, b] = tag.split(':'), t = now(), source = {getBoundingClientRect: () => rect};
  swiped ||= {harvested: 0, collected: 0, fed: 0, got: {}, reason: '', sounds: 0};
  let result;
  if (kind === 'plot') {
    result = act(R.harvest(state, Number(a), t), source, null, true);
    if (result.ok) swiped.harvested++;
  } else if (kind === 'animal') {
    const animal = state.pens[a]?.[Number(b)];
    if (!animal) return;
    const feeding = !animal.fed;
    result = act(feeding ? R.feed(state, a, Number(b), t) : R.collect(state, a, Number(b), t), source, null, true);
    if (result.ok) {
      if (feeding) { swiped.fed++; sparks(rect, 'heart', 4); } else swiped.collected++;
      // Not every animal at once: a few voices sound happier than a choir.
      if (swiped.sounds++ < 3) setTimeout(() => sfx[voices[a]](), 90);
    }
  } else return;
  if (result.ok && result.item) swiped.got[result.item] = (swiped.got[result.item] || 0) + result.amount;
  if (!result.ok) swiped.reason = result.reason;
}
function swipeDone() {
  const done = swiped;
  swiped = null;
  if (!done) return;
  const parts = [];
  if (done.harvested) parts.push(done.harvested + (done.harvested === 1 ? ' akker' : ' akkers') + ' geoogst');
  if (done.collected) parts.push(done.collected + '× opgehaald');
  if (done.fed) parts.push(done.fed + ' gevoerd');
  const got = Object.entries(done.got).map(([item, n]) => '+' + n + ' ' + label(item).toLowerCase()).join(', ');
  const text = parts.join(', ') + (got ? ': ' + got : '');
  toast(text ? text + '.' + (done.reason ? ' ' + done.reason : '') : done.reason);
}

// ---------- The seed tray: drag a seed over empty fields, or tap a seed for the field you chose ----------
function openTray(index, rect) {
  const tray = $('tray'), seeds = $('tray-seeds');
  seeds.replaceChildren();
  // Every seed you can sow, and the next one that comes, so the tray stays small.
  const next = Object.values(R.crops).map(info => info.level).filter(level => level > state.level).sort((a, b) => a - b)[0];
  for (const [id, info] of Object.entries(R.crops)) {
    const locked = info.level > state.level;
    if (locked && info.level !== next) continue;
    const seed = el('button', 'tray-seed' + (locked ? ' locked' : ''));
    seed.type = 'button';
    seed.disabled = locked;
    const have = state.items[id];
    seed.append(art(icon(locked ? 'lock' : id), 'tray-art'));
    if (locked) seed.append(el('small', '', 'Lv ' + info.level));
    else if (have > 0) seed.append(el('small', '', '×' + have));
    else if (id === 'tarwe' && state.coins < R.seedPrice(id)) seed.append(el('small', '', 'gratis'));
    else seed.append(priceTag(R.seedPrice(id)));
    seed.setAttribute('aria-label', label(id) + (locked ? ', komt vrij op level ' + info.level : ', klaar in ' + growText(info.minutes)));
    if (!locked) dragSeed(seed, id, index);
    seeds.append(seed);
  }
  tray.hidden = false;
  // Next to the field: above your finger when there is room, otherwise below it.
  const box = tray.getBoundingClientRect();
  const x = Math.min(innerWidth - box.width - 8, Math.max(8, rect.left + rect.width / 2 - box.width / 2));
  const above = rect.top - box.height - 18;
  const y = above > 110 ? above : Math.min(innerHeight - box.height - 96, rect.top + rect.height + 18);
  tray.style.left = x + 'px';
  tray.style.top = Math.max(8, y) + 'px';
  if (!calm()) tray.animate([{transform: 'scale(.85)', opacity: 0}, {transform: 'none', opacity: 1}], {duration: 180, easing: 'cubic-bezier(.2,.8,.3,1.2)'});
}
function closeTray() { $('tray').hidden = true; }
function dragSeed(button, crop, index) {
  let planted = 0, paid = 0, reason = '';
  const plantAt = (i, at) => {
    const result = act(R.plant(state, i, crop, now()), {getBoundingClientRect: () => at}, null, true);
    if (!result.ok) { reason = result.reason; return; }
    planted++;
    paid += result.paid;
  };
  const finish = () => {
    closeTray();
    if (planted) toast(planted + '× ' + label(crop).toLowerCase() + ' gezaaid' + (paid ? ' (zaad: ' + paid + ' hoevemunten)' : '') + '.' + (reason ? ' ' + reason : ''));
    else if (reason) toast(reason);
    planted = paid = 0;
    reason = '';
  };
  // Keyboards press the button; fingers can also drag it.
  button.addEventListener('click', event => {
    if (event.detail !== 0) return;
    plantAt(index, button.getBoundingClientRect());
    finish();
  });
  button.addEventListener('pointerdown', event => {
    event.preventDefault();
    try { button.setPointerCapture(event.pointerId); } catch {}
    const start = [event.clientX, event.clientY];
    let ghost = null;
    const move = e => {
      if (!ghost && Math.hypot(e.clientX - start[0], e.clientY - start[1]) < 8) return;
      if (!ghost) {
        ghost = art(icon(crop), 'seed-ghost');
        document.body.append(ghost);
        $('tray').classList.add('dragging');
      }
      // The seed floats just above your finger, so you can see the field under it.
      ghost.style.transform = `translate(${e.clientX - 26}px, ${e.clientY - 64}px)`;
      const box = $('world').getBoundingClientRect();
      const tag = view?.groundTag?.(e.clientX - box.left, e.clientY - box.top);
      const i = tag?.startsWith('plot:') ? Number(tag.slice(5)) : -1;
      if (i >= 0 && !state.plots[i].crop) plantAt(i, {left: e.clientX - 20, top: e.clientY - 20, width: 40, height: 40});
    };
    const up = e => {
      button.removeEventListener('pointermove', move);
      button.removeEventListener('pointerup', up);
      button.removeEventListener('pointercancel', up);
      $('tray').classList.remove('dragging');
      if (ghost) ghost.remove();
      else if (e.type === 'pointerup') plantAt(index, button.getBoundingClientRect());
      finish();
    };
    button.addEventListener('pointermove', move);
    button.addEventListener('pointerup', up);
    button.addEventListener('pointercancel', up);
  });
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
        el('small', '', locked ? 'Komt vrij op level ' + info.level : growText(info.minutes) + ', geeft ' + R.YIELD + ' en ' + info.xp + ' XP'));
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

function openPen(kind) {
  const info = R.animals[kind];
  openSheet(info.label, t => {
    const pen = state.pens[kind];
    const card = el('div', 'pen');
    const head = el('div', 'pen-head');
    const title = el('div');
    title.append(el('h3', '', info.label),
      el('small', '', 'Je hebt ' + state.items[info.food] + ' keer ' + label(info.food).toLowerCase()));
    const tend = button('Verzorgen', 'primary small', () => tendPen(kind, tend));
    head.append(title, tend);
    const help = el('p', 'sheet-help', 'Roze wolkje: honger, tik om te voeren met ' + label(info.food).toLowerCase() + '. Geel wolkje: tik om ' + label(info.product).toLowerCase() + ' op te halen.');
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
    card.append(head, help, grid);
    return card;
  });
}

function tapAnimal(kind, i, source) {
  const info = R.animals[kind], animal = state.pens[kind]?.[i];
  if (!animal) return;
  if (!animal.fed) {
    const result = act(R.feed(state, kind, i, now()), source, () => info.one + ' gevoerd.');
    if (result.ok) { sfx[voices[kind]](); sparks(source.getBoundingClientRect(), 'heart', 5); }
    return result;
  }
  if (animal.ready <= now()) {
    const result = act(R.collect(state, kind, i, now()), source);
    if (result.ok) setTimeout(() => sfx[voices[kind]](), 120);
    return result;
  }
  toast(info.one + ' is nog ' + fmt(animal.ready - now()) + ' bezig.');
}
function tendPen(kind, source) {
  const info = R.animals[kind];
  const result = act(R.tend(state, kind, now()), source, r => {
    const parts = [];
    if (r.count) parts.push(r.count + '× ' + label(info.product).toLowerCase() + ' opgehaald');
    if (r.fed) parts.push(r.fed + ' gevoerd');
    return parts.join(', ') + '.' + (r.hint ? ' ' + r.hint : '') + (r.reason ? ' ' + r.reason : '');
  });
  if (result.ok) {
    setTimeout(() => sfx[voices[kind]](), 120);
    if (result.fed) sparks(source?.getBoundingClientRect?.(), 'heart', 5);
  }
  return result;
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
        el('small', '', locked ? 'Komt vrij op level ' + info.level : growText(info.minutes) + ', ' + info.xp + ' XP'));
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

// The order board: a note for every order, and below it the one you picked with the shop of that cat.
let picked = 0, seenOrders = null, turned = false;
const canDeliver = order => !!order?.lines && Object.entries(order.lines).every(([item, n]) => state.items[item] >= n);
// The first order that is complete, else the first one there is.
function pickOrder() {
  const ready = state.orders.findIndex(canDeliver);
  picked = ready >= 0 ? ready : Math.max(0, state.orders.findIndex(order => order.lines));
}
const showSheet = () => $('sheet-body').replaceChildren(sheetBuild(now()));
function openOrders() {
  pickOrder();
  seenOrders = null;
  openSheet('Bestelbord', () => {
    const passLeft = R.PASS_CAP - R.passToday(state, today()), order = state.orders[picked] || state.orders[0];
    const board = el('div', 'orders'), body = el('div', 'order-board'), fresh = [];
    state.orders.forEach((item, slot) => {
      if (!item.lines) {
        const empty = el('div', 'note waiting');
        empty.append(art(icon('clock')), timer(item.wait, 'wait'));
        empty.setAttribute('aria-label', 'Nieuwe klant komt eraan');
        board.append(empty);
        return;
      }
      const ready = canDeliver(item), note = button('', 'note', () => { picked = slot; turned = true; sfx.tap(); showSheet(); $('sheet-body').querySelector('.note[aria-pressed="true"]')?.focus({preventScroll: true}); });
      note.classList.toggle('ready', ready);
      note.setAttribute('aria-pressed', slot === picked);
      note.setAttribute('aria-label', named(item.customer) + (ready ? ', klaar om te leveren' : ''));
      note.style.setProperty('--pin', shopsOf[item.customer].trim);
      const face = el('img'), xp = el('span', 'price');
      face.src = new URL('../assets/skin-' + item.customer + '.svg', import.meta.url).href;
      face.alt = '';
      xp.append(art(icon('xp')), String(item.xp));
      note.append(face, priceTag(item.coins), xp);
      if (ready) note.append(art('<svg viewBox="0 0 24 24"><path d="m5 12.500 4.500 5L19 7"/></svg>', 'tick'));
      // Only a note that just arrived is pinned on with a little swing.
      if (seenOrders && !seenOrders.has(item.id)) note.classList.add('fresh');
      board.append(note);
    });
    for (let slot = state.orders.length; slot < 6; slot++) board.append(el('div', 'note locked', 'Level ' + (slot - 1)));
    seenOrders = new Set(state.orders.map(item => item.id));
    body.append(board, order?.lines ? orderCard(order, state.orders.indexOf(order), passLeft) : el('p', 'order-none', 'Nieuwe klant komt eraan'));
    body.append(el('p', 'sheet-help', passLeft > 0 ? 'Elke bestelling geeft ook Battlepass-XP. Vandaag nog ' + passLeft + '.' : 'Je hebt vandaag alle Battlepass-XP van de hoeve verdiend.'));
    turned = false;
    return body;
  });
}
function orderCard(order, slot, passLeft) {
  const card = el('article', 'order' + (turned ? ' turned' : '')), shop = art(shopSvg(order.customer), 'order-shop'), ready = canDeliver(order);
  const face = el('img');
  face.src = new URL('../assets/skin-' + order.customer + '.svg', import.meta.url).href;
  face.alt = '';
  shop.append(face);
  const list = el('ul');
  for (const [item, n] of Object.entries(order.lines)) {
    const have = state.items[item], line = el('li', have < n ? 'short' : '');
    line.append(art(icon(item), 'line-art'), el('b', '', have + '/' + n), el('span', '', label(item)));
    list.append(line);
  }
  const reward = el('div', 'reward'), xp = el('span', 'price');
  xp.append(art(icon('xp')), '+' + order.xp);
  reward.append(priceTag(order.coins), xp);
  if (passLeft > 0) {
    const pass = el('span', 'price');
    pass.append(art(icon('pass')), '+' + Math.min(R.PASS_PER_ORDER, passLeft));
    reward.append(pass);
  }
  const actions = el('div', 'order-actions');
  const deliver = button('Leveren', 'primary', () => {
    const result = R.deliver(state, slot, now(), today());
    if (result.ok) { pickOrder(); turned = true; }
    act(result, deliver, r => named(r.customer) + ' is blij! +' + r.coins + ' hoevemunten' + (r.pass ? ' en +' + r.pass + ' pass-XP' : '') + '.');
  });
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
    const result = R.trash(state, slot, now());
    if (result.ok) { pickOrder(); turned = true; }
    act(result, bin, () => 'Bestelling weggegooid.');
  };
  actions.append(bin, deliver);
  const name = el('h3', '', shopsOf[order.customer].name), head = el('div', 'order-head');
  head.append(name, reward);
  card.append(shop, head, list, actions);
  return card;
}

function openBarn() {
  openSheet('Schuur', () => {
  const stock = R.stock(state), room = R.capacity(state);
  const meter = el('div', 'barn-meter card');
  const bar = el('div', 'meter' + (stock >= room ? ' full' : ''));
  const fill = el('i');
  fill.style.width = Math.min(100, stock / room * 100) + '%';
  bar.append(fill);
  meter.append(el('p', '', stock + ' van de ' + room + ' plekken zijn bezet'), bar);
  if (state.barn < R.MAX_BARN) {
    const grow = el('button', 'primary');
    grow.type = 'button';
    grow.append('Vergroot je schuur', priceTag(R.barnPrice(state)));
    grow.onclick = () => act(R.upgradeBarn(state), grow, () => 'Je schuur is groter geworden!');
    meter.append(grow);
  }
  const owned = Object.keys(R.items).filter(id => state.items[id] > 0);
  const goods = el('div', 'goods');
  for (const id of owned) {
    const tile = el('div', 'good');
    const sell = el('button');
    sell.type = 'button';
    sell.append('Verkoop', priceTag(R.sellPrice(id)));
    sell.setAttribute('aria-label', 'Eén ' + label(id).toLowerCase() + ' verkopen voor ' + R.sellPrice(id) + ' hoevemunten');
    sell.onclick = () => act(R.sell(state, id, 1), sell, r => label(id) + ' verkocht voor ' + r.coins + '.');
    tile.append(art(icon(id), 'item-art'), el('strong', '', label(id)), el('b', '', String(state.items[id])), sell);
    goods.append(tile);
  }
  const stats = el('p', 'farm-stats', state.delivered + ' bestellingen geleverd en ' + state.xp + ' XP verdiend');
  const body = el('div');
  body.append(meter, owned.length ? goods : el('p', 'empty-note', 'Je schuur is leeg. Oogst iets op je akkers!'), stats);
  return body;
  });
}

// ---------- Help ----------
function openHelp() {
  openSheet('Zo werkt je hoeve', () => {
    const body = el('div', 'help');
    const rows = [
      ['field', 'Akkers', 'Tik op een lege akker: er komt een bakje met zaad. Sleep een zaadje over alle lege akkers, of tik erop. Glinstert een akker, dan is hij rijp: veeg met je vinger over de rijpe akkers om ze allemaal te oogsten.'],
      ['animals', 'Dieren', 'Een roze wolkje betekent honger, een geel wolkje dat er iets klaar is. Veeg over de dieren om ze te voeren of op te halen, tik op één dier, of tik op de wei om alles tegelijk te doen en er een dier bij te kopen.'],
      ['make', 'Werkplaatsen', 'Tik op een gebouw om er iets te laten maken, bijvoorbeeld voer of brood. Een ring boven het dak laat zien hoe ver het is.'],
      ['orders', 'Bestelbord', 'Klant-katten wachten bij het bord. Een groen vinkje betekent dat je een bestelling kunt leveren. Dat geeft hoevemunten, XP en Battlepass-XP. Leveren telt ook mee voor de Battlepass-opdrachten.'],
      ['barn', 'Schuur', 'Hier staat alles wat je hebt. Verkoop wat over is, of maak de schuur groter als hij vol raakt.'],
      ['coin', 'Rondkijken', 'Sleep met één vinger om te schuiven. Knijp met twee vingers om in of uit te zoomen en om te draaien. Met de knoppen rechts draai je een kwartslag of ga je terug naar het midden. Je eigen kat loopt mee naar waar je bezig bent.']
    ];
    for (const [drawing, title, text] of rows) {
      const row = el('div', 'help-row');
      const words = el('div');
      words.append(el('strong', '', title), el('p', '', text));
      row.append(art(icon(drawing), 'seed-art'), words);
      body.append(row);
    }
    const toggle = button(tipsOn ? 'Tips uitzetten' : 'Tips weer aanzetten', 'ghost', () => {
      tipsOn = !tipsOn;
      try { localStorage.setItem(TIPS, tipsOn ? 'aan' : 'uit'); } catch {}
      render();
    });
    body.append(toggle);
    return body;
  });
}

// ---------- Sheets and dialogs ----------
function openSheet(title, build) {
  $('sheet-title').textContent = title;
  sheetBuild = build;
  $('sheet-body').replaceChildren(build(now()));
  if (!$('sheet').open) {
    $('sheet').showModal();
    comeIn($('sheet-body').querySelectorAll('.note, .order, .good, .help-row, .barn-meter, .recipe, .card:not(.barn-meter)'));
  }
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
    row.style.setProperty('--i', info.unlocks.indexOf(unlock));
    const drawing = unlock.kind === 'animal' ? animalSvg(unlock.id) : unlock.kind === 'shop' ? buildingSvg(unlock.id) : icon(unlock.id);
    row.append(art(drawing, 'unlock-art'), el('span', '', kinds[unlock.kind] + ': ' + unlock.label));
    return row;
  });
  $('levelup-list').replaceChildren(...(list.length ? list : [el('li', '', 'Meer klanten en grotere bestellingen.')]));
  if (!$('levelup').open) $('levelup').showModal();
  hold($('levelup'));
  sfx.levelUp();
  confetti();
}

// ---------- Start ----------
for (const node of document.querySelectorAll('[data-icon]')) node.innerHTML = icon(node.dataset.icon);
load();
save();
const viewOptions = {
  getState: () => state, now, onTap: tapWorld, calm, canSwipe, onSwipe: swipeWorld, onSwipeEnd: swipeDone,
  insets: () => ({
    top: ($('coach').hidden ? document.querySelector('.top') : $('coach')).getBoundingClientRect().bottom,
    bottom: innerHeight - document.querySelector('.dock').getBoundingClientRect().top + 60
  }),
  // If WebGL stops working halfway, the flat view takes over.
  onFail: () => { view = flatView(); render(); view?.start(); }
};
// A canvas that has tried WebGL cannot draw flat any more, so the flat view gets a fresh one.
function flatView() {
  const old = $('world'), fresh = old.cloneNode(false);
  old.replaceWith(fresh);
  try { return createView({canvas: fresh, ...viewOptions}); } catch {
    // Without a canvas there is nothing to show; say so instead of a blank screen.
    $('no-3d').hidden = false;
    return null;
  }
}
try { view = createGLView({canvas: $('world'), ...viewOptions}); } catch (error) { console.warn('Kattenhoeve 3D:', error); view = null; }
if (!view) view = flatView();
// The tip comes from your own cat.
const coachFace = new Image();
coachFace.alt = '';
coachFace.src = myCat.art;
document.querySelector('.coach-cat').replaceChildren(coachFace);
enliven(coachFace);
initWindowShow({catFile: () => myCat.art, fur: () => myCat.fur, skip: '.unlock'});
// The seed tray closes when you touch anything else.
document.addEventListener('pointerdown', event => { if (!$('tray').hidden && !$('tray').contains(event.target)) closeTray(); }, true);
document.addEventListener('keydown', event => { if (event.key === 'Escape') closeTray(); });
$('world-harvest').onclick = () => act(R.harvestAll(state, now()), $('world-harvest'), r => r.count + ' akkers geoogst.' + (r.reason ? ' ' + r.reason : ''));
$('world-plant').onclick = () => openSeeds('all');
$('world-home').onclick = () => view?.home();
$('world-turn').onclick = () => view?.turn(Math.PI / 2);
$('dock-barn').onclick = openBarn;
// Tapping the tip's text glides the camera to what it is about.
$('coach-text').onclick = () => { const step = coachStep(now()); if (step) view?.focus(step.at); };
$('dock-orders').onclick = openOrders;
$('world-help').onclick = openHelp;
$('coach-close').onclick = () => {
  tipsOn = false;
  try { localStorage.setItem(TIPS, 'uit'); } catch {}
  render();
  toast('Tips staan uit. Je zet ze weer aan met de ?-knop.');
};
$('level').onclick = () => {
  const high = R.levels[state.level];
  toast(high === undefined ? 'Je hoeve is op het hoogste level!' : 'Nog ' + (high - state.xp) + ' XP tot level ' + (state.level + 1) + '.');
};
$('sheet').addEventListener('close', () => { sheetBuild = null; });
window.addEventListener('storage', event => { if (event.key === KEY) { load(); render(); } });
document.addEventListener('visibilitychange', () => { if (document.hidden) view?.stop(); else { render(); view?.start(); } });
setInterval(() => {
  if (document.hidden) return;
  const t = now();
  let crossed = false;
  for (const node of document.querySelectorAll('[data-until]')) {
    const left = Number(node.dataset.until) - t;
    if (left <= 0) crossed = true;
    else node.textContent = fmt(left);
  }
  // New customers and ripe crops also change the coach, so the farm is checked every second.
  const made = state.made;
  R.catchUp(state, t);
  if (crossed || state.made !== made) { if (state.made !== made) save(); render(); } else updateWorld(t);
}, 1000);
render();
view?.start();
if (!state.delivered && state.xp === 0) toast('Welkom op je hoeve! Volg de tips bovenin, of tik op ? voor uitleg.');
music.start('hoeve');

// The murder mystery week: it rains on the farm too.
let raining = false;
function weather() {
  if (raining || !isManor()) return;
  raining = true;
  const sky = document.createElement('div');
  sky.className = 'farm-storm';
  sky.setAttribute('aria-hidden', 'true');
  document.getElementById('world').after(sky);
  storm(sky);
}
// The look of the week may come in a little later, the first time.
for (const wait of [0, 1200, 4000]) setTimeout(weather, wait);
