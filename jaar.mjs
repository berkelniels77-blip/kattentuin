// Your 2026: the last minutes of the year, one page a minute, and on every page there is something to do (jaar-doen.mjs).
// It only tells what the saves really know. A page without anything to tell is skipped.
import {createSky} from './capy-fx.mjs';
import {calm} from './cat-life.mjs';
import {hit, ladder, music, play} from './sound.mjs';
import {rarityOf} from './rarity.mjs';
import {unlock} from './unlock.mjs';
import {itemArt} from './capy-art.mjs';

export const yearFrom = '2026-12-31', yearUntil = '2027-01-10';
export const isYearTime = day => day >= yearFrom && day <= yearUntil;
export const watch = {id: 'zakhorloge', type: 'Accessoire', label: 'Gouden zakhorloge'};

// ---------- The numbers ----------
const minute = 60000, longest = 30 * minute;
// saves: [{id, ms, wrong}] of the levels that are finished. A puzzle that lay open for hours counts for half an hour at most.
export function timesOf(saves) {
  const timed = saves.filter(({ms}) => ms > 0).map(save => ({...save, ms: Math.min(longest, save.ms)}));
  const fair = timed.filter(({ms}) => ms >= 3000);
  return {
    minutes: Math.round(timed.reduce((sum, {ms}) => sum + ms, 0) / minute),
    average: timed.length ? timed.reduce((sum, {ms}) => sum + ms, 0) / timed.length / minute : 0,
    wrong: saves.reduce((sum, save) => sum + save.wrong, 0),
    fastest: fair.reduce((best, save) => !best || save.ms < best.ms ? save : best, null),
    hardest: fair.reduce((most, save) => !most || save.ms + save.wrong * minute > most.ms + most.wrong * minute ? save : most, null)
  };
}

// Which of the eight players are you? Every one gets a mark from 0 to 1; the highest wins.
export const players = {
  perfectionist: {name: 'De Perfectionist', text: 'Jij maakt bijna nooit een fout.', color: '#5b8def', deep: '#27418c'},
  sprinter: {name: 'De Sprinter', text: 'Jij bent al klaar als de rest begint.', color: '#ff8a3c', deep: '#a8420c'},
  verzamelaar: {name: 'De Kattenverzamelaar', text: 'Bij jou is altijd plek voor nog een kat.', color: '#f06a9b', deep: '#8f2354'},
  denker: {name: 'De Denker', text: 'Jij neemt de tijd, en dan klopt het ook.', color: '#8a6fe0', deep: '#432b8f'},
  avonturier: {name: 'De Avonturier', text: 'Jij wilt altijd weten hoe het verhaal verdergaat.', color: '#22a58c', deep: '#0b564a'},
  allesspeler: {name: 'De Alleskunner', text: 'Jij speelt elk spel dat je tegenkomt.', color: '#e0a21e', deep: '#7c5204'},
  capivriend: {name: 'De Capivriend', text: 'Jij vergeet nooit een mandarijn.', color: '#c98548', deep: '#6d3d13'},
  doorzetter: {name: 'De Doorzetter', text: 'Jij geeft nooit op, ook niet bij de laatste vis.', color: '#e2574c', deep: '#85211a'}
};
export function playerOf(f) {
  const part = (value, full) => Math.max(0, Math.min(1, (value || 0) / full)), many = Math.max(1, f.puzzles);
  const marks = {
    perfectionist: f.puzzles >= 5 ? part(f.flawless / many - .35, .6) : 0, sprinter: f.puzzles >= 5 ? part(f.quick / many - .3, .65) : 0,
    verzamelaar: part(f.cats.length, 42), denker: part(f.average - 1, 6), avonturier: part(f.story, 90),
    allesspeler: part(f.games.filter(({value}) => value > 0).length, 5) * .8, capivriend: part(f.capy?.level, 22), doorzetter: part(f.wrong / many, 1.3)
  };
  return Object.keys(marks).reduce((best, id) => marks[id] > marks[best] ? id : best, 'doorzetter');
}

// The colour of your year: the coats of all your cats in one pot.
const channels = hex => [1, 3, 5].map(at => parseInt(hex.slice(at, at + 2), 16));
const hexOf = list => '#' + list.map(value => Math.round(Math.max(0, Math.min(255, value))).toString(16).padStart(2, '0')).join('');
export const blend = (from, to, share) => { const a = channels(from), b = channels(to); return hexOf(a.map((value, i) => value + (b[i] - value) * share)); };
const hues = [[16, 'Zonsondergang'], [34, 'Warme avondzon'], [54, 'Honinggoud'], [95, 'Lentegras'], [165, 'Bosmeer'], [205, 'Zomerlucht'], [250, 'Blauw uurtje'], [295, 'Toverschemering'], [340, 'Rozentuin'], [361, 'Zonsondergang']];
export function auraOf(furs) {
  const list = furs.length ? furs.map(channels) : [[240, 169, 90]], mean = [0, 1, 2].map(i => list.reduce((sum, color) => sum + color[i], 0) / list.length);
  const high = Math.max(...mean), low = Math.min(...mean), reach = high - low;
  if (reach < 9) return high > 120 ? {color: '#c9d2f2', name: 'Maanlicht'} : {color: '#4a4a86', name: 'Middernacht'};
  const [r, g, b] = mean, hue = ((high === r ? (g - b) / reach : high === g ? 2 + (b - r) / reach : 4 + (r - g) / reach) * 60 + 360) % 360;
  // Paint that has been stirred gets dull. A year is brighter than that.
  const bright = 138 / reach, middle = (high + low) / 2, goal = Math.max(158, Math.min(188, middle));
  return {color: hexOf(mean.map(value => goal + (value - middle) * bright)), name: hues.find(([until]) => hue < until)[1]};
}

export const heights = [[1, 'een springende kat'], [2, 'een deur'], [5.5, 'een giraf'], [9, 'een huis'], [18, 'een vuurtoren'], [30, 'een kerktoren'], [50, 'een reuzenrad'], [93, 'het Vrijheidsbeeld'], [112, 'de Domtoren']];
export const heightOf = puzzles => { const metres = puzzles / 10; return {metres, like: heights.filter(([high]) => high <= metres).at(-1)?.[1]}; };
export const clockText = ms => { const all = Math.round(ms / 1000); return Math.floor(all / 60) + ':' + String(all % 60).padStart(2, '0'); };

const el = (tag, name = '', text) => { const node = document.createElement(tag); if (name) node.className = name; if (text !== undefined) node.textContent = text; return node; };
export {el};

// ---------- The window ----------
// facts(): the numbers of today. levelOf(id): that puzzle. rivals(): the leaderboard, or nothing. gift(): puts the watch in the house, true the first time.
export function initYear({read, write, today, facts, levelOf, rivals, gift, feedback, done}) {
  const dialog = document.getElementById('year-dialog'), chip = document.getElementById('year-open'), key = 'jaar.2026';
  let sky, pages = [], at = -1, stop = null, f, box, busy = false, from = [innerWidth / 2, innerHeight / 2];
  const saved = () => read(key, null) || {};
  // From the first of January on the numbers stand still: what you play then belongs to the next year.
  function numbers() {
    const kept = saved().facts;
    if (kept) return kept;
    const now = facts();
    if (today() > '2026-12-31') write(key, {...saved(), facts: now});
    return now;
  }
  function refresh() {
    const open = isYearTime(today());
    chip.hidden = !open;
    if (!open) return;
    numbers();
    chip.classList.toggle('full', !saved().seen);
  }

  function build() {
    dialog.replaceChildren();
    const bar = el('div', 'yr-bar'), dots = el('div', 'yr-dots'), clock = el('b', 'yr-clock'), shut = el('button', 'yr-shut');
    shut.type = 'button';
    shut.setAttribute('aria-label', 'Sluiten');
    shut.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>';
    shut.onclick = () => dialog.close();
    dots.append(...pages.map(() => el('i')));
    clock.translate = false;
    bar.append(clock, dots, shut);
    box = el('div', 'yr-pages');
    dialog.append(bar, box);
    sky = createSky(dialog, 520);
    return {dots, clock};
  }
  let parts;
  // One page: a title, a stage where it happens, and a button that comes when it is done.
  function open(index) {
    if (busy) return;
    while (index < pages.length && pages[index].when && !pages[index].when(f)) index++;
    if (index >= pages.length) return dialog.close();
    stop?.();
    busy = true;
    at = index;
    const page = pages[index], node = el('section', 'yr-page yr-' + page.id), head = el('header', 'yr-head'), title = el('h2'), text = el('p'), stage = el('div', 'yr-stage'), foot = el('footer', 'yr-foot'), next = el('button', 'yr-next', 'Sla over');
    const left = pages.length - 1 - index, timers = new Set(), ends = [];
    let alive = true, ready = false;
    next.type = 'button';
    head.setAttribute('aria-live', 'polite');
    head.append(title, text);
    foot.append(next);
    node.append(head, stage, foot);
    for (const [name, value] of Object.entries(page.colors || {})) node.style.setProperty('--' + name, value);
    title.textContent = page.title;
    text.textContent = page.text || '';
    box.append(node);
    parts.clock.textContent = left ? '23:' + (60 - left) : '00:00';
    [...parts.dots.children].forEach((dot, i) => { dot.classList.toggle('on', i <= index); });
    const kit = {
      f, stage, node, foot, sky, feedback, calm: calm(), levelOf, write: change => write(key, {...saved(), ...change}), kept: saved,
      get alive() { return alive; },
      say(big, small = '', own = false) {
        title.textContent = big; text.textContent = small; title.translate = !own;
        if (!calm()) title.animate([{transform: 'scale(.7)', opacity: 0}, {transform: 'scale(1.06)', offset: .6}, {transform: 'none'}], {duration: 420, easing: 'ease-out'});
      },
      after(ms, run) { const id = setTimeout(() => { timers.delete(id); if (alive) run(); }, ms); timers.add(id); },
      // Every picture on the screen: seconds since the one before, and since the page opened.
      loop(run) { let last = performance.now(), all = 0; const step = now => { if (!alive) return; const dt = Math.min(.05, (now - last) / 1000); last = now; all += dt; if (run(dt, all) !== false) requestAnimationFrame(step); }; requestAnimationFrame(step); },
      onEnd(run) { ends.push(run); },
      ding(step, vol = .22) { hit('glock', ladder(step) + 12, {vol}); },
      hit, play, ladder,
      pop(node, kind = 'star', count = 12, color) { if (calm()) return; const r = node.getBoundingClientRect(); sky.fx.burst(kind, r.left + r.width / 2, r.top + r.height / 2, count, {color, speed: 230, up: 90}); sky.wake(); },
      burst(kind, x, y, count, more) { if (calm()) return; sky.fx.burst(kind, x, y, count, more); sky.wake(); },
      rain(seconds = 1.6) { if (calm()) return; sky.fx.pour(seconds, 34, () => ({kind: 'confetti', x: Math.random() * innerWidth, y: -16, vy: 110 + Math.random() * 120, g: 100, sway: 50, spin: 3, size: .8 + Math.random() * .5, life: 3.4, color: ['#ffd34f', '#ff7fa8', '#7fe3d4', '#9ab8ff', '#fff'][Math.floor(Math.random() * 5)]})); sky.wake(); },
      // It is done: the result, and the way on.
      done(big, small, {own = false, label = 'Verder', party = true} = {}) {
        if (ready || !alive) return;
        ready = true;
        node.classList.add('ready');
        if (big) kit.say(big, small, own);
        next.textContent = label;
        next.classList.add('go');
        if (party) { feedback('win'); kit.rain(.9); }
        if (!calm()) next.animate([{transform: 'translateY(40px)', opacity: 0}, {transform: 'none', opacity: 1}], {duration: 360, easing: 'cubic-bezier(.2,.9,.3,1.3)'});
      },
      go() { open(at + 1); }, again() { start(); }, close() { dialog.close(); },
      gift(then) {
        const fresh = gift(), show = () => unlock({name: watch.label, art: itemArt(watch), rarity: {key: 'legendarisch', label: 'Alleen nu'}, detail: 'Voor je capibara. Je vindt het in zijn kledingkast.', after: then});
        Promise.resolve(fresh).then(fresh => fresh ? show() : then());
      }
    };
    next.onclick = event => { from = [event.clientX || innerWidth / 2, event.clientY || innerHeight / 2]; kit.go(); };
    stop = () => { alive = false; for (const id of timers) clearTimeout(id); for (const end of ends) end(); stop = null; };
    const before = [...box.children].filter(other => other !== node), settle = () => { for (const other of before) other.remove(); busy = false; };
    // The new page grows out of the spot where you tapped.
    const [x, y] = from, far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    if (before.length && !calm()) { node.animate([{clipPath: `circle(0 at ${x}px ${y}px)`}, {clipPath: `circle(${far}px at ${x}px ${y}px)`}], {duration: 520, easing: 'cubic-bezier(.5,0,.2,1)'}).finished.then(settle, settle); hit('whoosh', 60, {vol: .12}); }
    else settle();
    for (let i = 1; i < 8; i++) music.layer('jaar' + i, i <= Math.floor(index * 8 / pages.length));
    page.play(kit);
  }
  async function start() {
    busy = false;
    stop?.();
    f = {...numbers(), night: today() <= '2026-12-31'};
    f.player = playerOf(f);
    f.aura = auraOf(f.cats.map(({fur}) => fur));
    const {pages: all, prepare} = await import('./jaar-doen.mjs');
    await prepare(f);
    f.levelOf = levelOf;
    pages = all.filter(page => page.wait || !page.when || page.when(f));
    rivals().then(list => { f.rivals = list; }).catch(() => {});
    parts = build();
    if (!dialog.open) dialog.showModal();
    music.start('jaar');
    open(0);
  }
  chip.onclick = event => { from = [event.clientX || innerWidth / 2, event.clientY || 80]; start().catch(error => { console.error(error); dialog.close(); }); };
  dialog.addEventListener('close', () => { stop?.(); dialog.replaceChildren(); music.start('tuin'); refresh(); done?.(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
  setInterval(refresh, 30000);
  refresh();
  return {open: () => chip.click(), refresh};
}
export {rarityOf};
