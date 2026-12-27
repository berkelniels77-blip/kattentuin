// Your 2026: the last minutes of the year, one page a minute, and on every page there is something to do (jaar-doen.mjs).
// It only tells what the saves really know. A page without anything to tell is skipped.
import {createSky} from './capy-fx.mjs';
import {calm} from './cat-life.mjs';
import {balloons, finely, forget, letter, ready as foilReady, recount, widthOf} from './jaar-folie.mjs';
import {hit, ladder, music, play} from './sound.mjs';
import {rarityOf} from './rarity.mjs';
import {unlock} from './unlock.mjs';
import {itemArt} from './capy-art.mjs';

// From the 27th of December, eight o'clock in the evening in the Netherlands.
export const yearFrom = Date.UTC(2026, 11, 27, 19), yearUntil = '2027-01-10';
export const isYearTime = (day, now = Date.now()) => now >= yearFrom && day <= yearUntil;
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

export const el = (tag, name = '', text) => { const node = document.createElement(tag); if (name) node.className = name; if (text !== undefined) node.textContent = text; return node; };
const t = text => globalThis.Language?.t(text) ?? text;

// ---------- From one page to the next ----------
// Every page leaves in its own way. old and page are the two scenes, [x, y] the spot where it starts, tints two colours that go ahead.
const ease = 'cubic-bezier(.6,0,.2,1)', sheet = (box, name, style = '') => { const node = el('i', 'yr-move ' + name); node.style.cssText = style; box.append(node); return node; };
const moves = {
  // Out of one spot: two discs of colour go first.
  iris(old, page, {box, at: [x, y], tints}) {
    const far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 20, open = (node, delay) => node.animate([{clipPath: `circle(0 at ${x}px ${y}px)`}, {clipPath: `circle(${far}px at ${x}px ${y}px)`}], {duration: 620, delay, easing: ease, fill: 'both'});
    const discs = tints.map((tint, i) => { const disc = sheet(box, '', 'background:' + tint); open(disc, i * 90); return disc; });
    box.append(page); page.style.zIndex = 4;
    return open(page, 190).finished.then(() => discs.forEach(disc => disc.remove()));
  },
  // Through a window: the old page flies past you, the new one is behind the glass.
  window(old, page, {rect}) {
    const cx = rect.x + rect.width / 2, cy = rect.y + rect.height / 2, side = innerWidth, high = innerHeight;
    old.style.transformOrigin = `${cx}px ${cy}px`;
    old.animate([{transform: 'none'}, {transform: `translate(${side / 2 - cx}px, ${high / 2 - cy}px) scale(${Math.min(30, side / rect.width * 1.1)})`}], {duration: 760, easing: 'cubic-bezier(.7,0,.5,1)', fill: 'both'});
    const small = Math.max(.12, rect.width / side);
    return page.animate([{clipPath: `inset(${rect.y}px ${side - rect.x - rect.width}px ${high - rect.y - rect.height}px ${rect.x}px round 4px)`, opacity: 0, transform: `scale(${1 - small * .1})`}, {opacity: 1, offset: .3}, {clipPath: 'inset(0 0 0 0 round 0)', opacity: 1, transform: 'none'}], {duration: 760, easing: 'cubic-bezier(.7,0,.4,1)', fill: 'both'}).finished;
  },
  flash(old, page, {box, tints}) {
    const light = sheet(box, 'yr-flash', 'background:' + (tints[0] || '#fff'));
    return light.animate([{opacity: 0}, {opacity: 1, offset: .16}, {opacity: 1, offset: .3}, {opacity: 0}], {duration: 780, easing: 'ease-out', fill: 'both'}).finished.then(() => light.remove());
  },
  // The camera goes up (or down): one scene lies on top of the other.
  rise(old, page) { return slide(old, page, 1); },
  fall(old, page) { return slide(old, page, -1); },
  curtain(old, page, {box}) {
    const sides = [-1, 1].map(side => sheet(box, 'yr-cloth ' + (side < 0 ? 'l' : 'r')));
    page.style.visibility = 'hidden';
    const shut = sides.map((cloth, i) => cloth.animate([{transform: `translateX(${i ? 101 : -101}%)`}, {transform: 'none'}], {duration: 420, easing: 'cubic-bezier(.4,0,.3,1)', fill: 'both'}).finished);
    return Promise.all(shut).then(() => { page.style.visibility = ''; old.remove(); return Promise.all(sides.map((cloth, i) => cloth.animate([{transform: 'none'}, {transform: `translateX(${i ? 101 : -101}%)`}], {duration: 620, delay: 90, easing: 'cubic-bezier(.6,0,.4,1)', fill: 'both'}).finished)); }).then(() => sides.forEach(cloth => cloth.remove()));
  },
  // Paint runs down over the screen: fat drops go first, long strings come last.
  paint(old, page, {box, tints}) {
    const paint = sheet(box, 'yr-paint'), wide = innerWidth, edge = (many, thin, long, seed) => {
      let d = 'M0-2', shine = '';
      for (let i = 0; i < many; i++) { const roll = (i * 7919 + seed * 131) % 97 / 97, half = wide / many / 2, x = (i * 2 + 1) * half, r = half * (thin + roll * .22), deep = long * (.3 + (i * 5 + seed) % 7 / 10 + roll * .1), foot = deep - r; d += `V0Q${(x - r).toFixed(1)} 0 ${(x - r).toFixed(1)} 16V${foot.toFixed(1)}A${r.toFixed(1)} ${r.toFixed(1)} 0 0 0 ${(x + r).toFixed(1)} ${foot.toFixed(1)}V16Q${(x + r).toFixed(1)} 0 ${(x + half).toFixed(1)} 0`; shine += `M${(x - r * .4).toFixed(1)} 14V${(foot - 4).toFixed(1)}`; }
      return `<path d="${d}V-2Z"/><path class="shine" d="${shine}"/>`;
    };
    paint.style.setProperty('--paint', tints[0]);
    paint.innerHTML = `<svg viewBox="0 0 ${wide} 190" preserveAspectRatio="none">${edge(Math.round(wide / 43), .5, 184, 3)}</svg><svg class="last" viewBox="0 0 ${wide} 190" preserveAspectRatio="none"><path d="M0-2V0${Array.from({length: Math.round(wide / 26)}, (_, i) => { const half = wide / Math.round(wide / 26) / 2, x = (i * 2 + 1) * half, tall = 45 + (i * 61 + 23) % 97 * 1.45, lean = (i * 37) % 9 - 4; return `Q${x - 3} 3 ${x + lean} ${tall.toFixed(0)}Q${x + 3} 3 ${x + half} 0`; }).join('')}V-2Z"/></svg>`;
    page.style.visibility = 'hidden';
    return paint.animate([{transform: 'translateY(calc(-100% - 195px))'}, {transform: 'translateY(0)'}], {duration: 600, easing: 'cubic-bezier(.45,.1,.7,1)', fill: 'both'}).finished
      .then(() => { page.style.visibility = ''; old.remove(); return paint.animate([{transform: 'translateY(0)'}, {transform: 'translateY(calc(100% + 195px))'}], {duration: 760, easing: 'cubic-bezier(.4,.05,.75,.7)', fill: 'both'}).finished; }).then(() => paint.remove());
  },
  // Clouds of steam come up out of the water, close the view, and blow away.
  mist(old, page, {box}) {
    const mist = sheet(box, ''), side = Math.max(innerWidth, innerHeight) * .27, step = side * .56, puffs = [];
    page.style.visibility = 'hidden';
    for (let y = 0, row = 0; y < innerHeight + step; y += step, row++) for (let x = row % 2 ? -step * .5 : 0; x < innerWidth + step; x += step) {
      const puff = document.createElement('i'), roll = Math.random(); puff.className = 'yr-puff'; puff.style.cssText = `width:${side / 2}px;height:${side / 2}px;left:${x - side / 4}px;top:${y - side / 4}px;z-index:${Math.round(y / 10 + roll * 30)}`;
      mist.append(puff); puffs.push({puff, up: y / innerHeight, roll});
    }
    const all = (from, to, easing) => Promise.all(puffs.map(({puff, up, roll}) => puff.animate([{transform: from}, {transform: to}], {duration: 330, delay: (1 - Math.min(1, up)) * 240 + roll * 40, easing, fill: 'both'}).finished));
    return all('translateY(150px) scale(0)', 'scale(2.15)', 'cubic-bezier(.3,.3,.4,1)').then(() => { page.style.visibility = ''; old.remove(); return all('scale(2.15)', 'translateY(-150px) scale(0)', 'cubic-bezier(.4,.1,.7,.9)'); }).then(() => mist.remove());
  },
  // A page of a book turns over.
  leaf(old, page) {
    old.style.zIndex = 2; old.style.transformOrigin = '0 50%';
    return old.animate([{transform: 'perspective(1400px) none', filter: 'brightness(1)'}, {transform: 'perspective(1400px) rotateY(-100deg)', filter: 'brightness(.6)'}], {duration: 680, easing: 'cubic-bezier(.5,0,.7,1)', fill: 'both'}).finished;
  },
  whip(old, page) {
    old.animate([{transform: 'none'}, {transform: 'translateX(-112%) skewX(9deg)'}], {duration: 460, easing: 'cubic-bezier(.7,0,.4,1)', fill: 'both'});
    return page.animate([{transform: 'translateX(112%) skewX(9deg)'}, {transform: 'translateX(-2%)', offset: .8}, {transform: 'none'}], {duration: 560, easing: 'cubic-bezier(.6,0,.3,1)', fill: 'both'}).finished;
  }
};
function slide(old, page, up) {
  old.animate([{transform: 'none'}, {transform: `translateY(${up * 100}%)`}], {duration: 860, easing: ease, fill: 'both'});
  return page.animate([{transform: `translateY(${-up * 100}%)`}, {transform: 'none'}], {duration: 860, easing: ease, fill: 'both'}).finished;
}

// ---------- The window ----------
// facts(): the numbers of today. levelOf(id): that puzzle. rivals(): the leaderboard, or nothing. gift(): puts the watch in the house, true the first time.
export function initYear({read, write, today, facts, levelOf, rivals, gift, feedback, done}) {
  const dialog = document.getElementById('year-dialog'), chip = document.getElementById('year-open'), key = 'jaar.2026';
  let sky, pages = [], at = -1, stop = null, f, box, parts, busy = false, from = [innerWidth / 2, innerHeight / 2], shape = '';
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
    dress();
    chip.classList.toggle('full', !saved().seen);
  }

  // The button on the home screen has the year as small balloons.
  let dressed = false;
  function dress() {
    if (dressed) return;
    dressed = true;
    foilReady().then(() => {
      const words = t('Jouw 2026'), year = balloons('2026', {high: 23, tint: ['goud', 'roze', 'blauw', 'goud']}), name = el('span', '', words.replace('2026', '').trim());
      name.translate = false;
      chip.setAttribute('aria-label', words);
      chip.replaceChildren(name, year);
    });
  }

  // Four layers: the scene, what flies through it, the words, and the bar with the time.
  function build() {
    dialog.replaceChildren();
    box = el('div', 'yr-pages');
    dialog.append(box);
    sky = createSky(dialog, 640);
    const words = el('div', 'yr-words'), foil = el('div', 'yr-foil'), title = el('h2'), text = el('p'), foot = el('footer', 'yr-foot'), act = el('span', 'yr-act'), next = el('button', 'yr-next', 'Verder'), skip = el('button', 'yr-skip', 'Sla over');
    const bar = el('div', 'yr-bar'), dots = el('div', 'yr-dots'), clock = el('b', 'yr-clock'), shut = el('button', 'yr-shut');
    words.setAttribute('aria-live', 'polite');
    title.translate = text.translate = clock.translate = false;
    words.append(foil, title, text);
    next.type = skip.type = shut.type = 'button';
    foot.append(act, next, skip);
    shut.setAttribute('aria-label', 'Sluiten');
    shut.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>';
    shut.onclick = leave;
    dots.append(...pages.map(() => el('i')));
    bar.append(clock, dots, shut);
    dialog.append(words, foot, bar);
    return {dots, clock, words, foil, title, text, foot, act, next, skip};
  }
  // The words come up from behind a line, one after the other.
  function write_(node, words, {own = false, late = 0, quick = false} = {}) {
    words = own ? words : t(words);
    if (node.dataset.said === words) return;
    node.dataset.said = words;
    if (!words) return node.replaceChildren();
    if (quick) { node.textContent = words; return; }
    const list = words.split(' ').map((word, i) => { const outer = el('span', 'yr-word'), inner = el('span', '', word); inner.style.setProperty('--w', i); inner.style.setProperty('--late', late + 'ms'); outer.append(inner); return outer; });
    node.replaceChildren(...list.flatMap((word, i) => i ? [' ', word] : [word]));
  }

  // At the end everything goes back into the button on the home screen.
  function leave() {
    if (calm() || !dialog.animate) return dialog.close();
    if (dialog.classList.contains('yr-goes')) return;
    const spot = chip.getBoundingClientRect(), x = spot.width ? spot.left + spot.width / 2 : innerWidth / 2, y = spot.width ? spot.top + spot.height / 2 : innerHeight / 2, far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 20;
    dialog.classList.add('yr-goes');
    hit('whoosh', 54, {vol: .13});
    const move = dialog.animate([{clipPath: `circle(${far}px at ${x}px ${y}px)`}, {clipPath: `circle(0px at ${x}px ${y}px)`}], {duration: 560, easing: 'cubic-bezier(.5,0,.25,1)', fill: 'both'});
    move.finished.catch(() => {}).then(() => { dialog.close(); move.cancel(); dialog.classList.remove('yr-goes'); if (spot.width) chip.animate([{scale: 1}, {scale: 1.14}, {scale: 1}], {duration: 260, easing: 'ease-out'}); });
  }
  // One page: a scene where it happens, a title, what to do, and a button that comes when it is done.
  function open(index, again = false) {
    if (busy) return;
    while (index < pages.length && pages[index].when && !pages[index].when(f)) index++;
    if (index >= pages.length) return leave();
    const page = pages[index], node = el('section', 'yr-page yr-' + page.id), before = box.lastElementChild, leaves = !again && before && !calm() ? pages[at]?.leave || ['iris'] : null, exit = leaves && stop?.exit?.(), fresh = dialog.classList.contains('yr-comes');
    stop?.();
    busy = true;
    at = index;
    const left = pages.length - 1 - index, timers = new Set(), ends = [], {words, foil, title, text, foot, act, next, skip} = parts;
    let alive = true, ready = false, view;
    dialog.dataset.page = page.id;
    dialog.style.setProperty('--on', page.on || '#fff');
    dialog.classList.remove('ready');
    dialog.classList.toggle('left', page.side === 'left');
    foil.replaceChildren(); foil.style.setProperty('--wait', fresh ? '430ms' : '0ms');
    title.dataset.said = text.dataset.said = ''; title.replaceChildren(); text.replaceChildren();
    write_(title, typeof page.title === 'function' ? page.title(f) : page.title, {late: before ? 320 : fresh ? 620 : 120});
    write_(text, (typeof page.text === 'function' ? page.text(f) : page.text) || '', {late: before ? 480 : fresh ? 760 : 260});
    act.textContent = page.act || '';
    act.hidden = !page.act; skip.hidden = !!page.last; next.textContent = 'Verder'; next.hidden = true;
    // On a phone on its side a light scene gets a soft shade behind the words.
    if (page.veil) { node.classList.add('veiled'); node.style.setProperty('--veil', page.veil); }
    box.append(node);
    parts.clock.textContent = left ? '23:' + String(60 - left).padStart(2, '0') : '00:00';
    [...parts.dots.children].forEach((dot, i) => { dot.classList.toggle('on', i <= index); });

    const kit = {
      f, node, sky, feedback, foot, next, calm: calm(), levelOf, write: change => write(key, {...saved(), ...change}), kept: saved, t,
      get alive() { return alive; },
      // The size of the scene in its own measure: a phone is 390 wide, a phone on its side 390 high. zone: where the words are not.
      get view() {
        if (view) return view;
        const w = dialog.clientWidth || innerWidth, h = dialog.clientHeight || innerHeight, wide = w > h * 1.15, scale = wide ? Math.min(w / 760, h / 390) : Math.min(w / 390, h / 760), W = w / scale, H = h / scale;
        return view = {W, H, scale, wide, zone: wide ? {x: W * .38, y: 44, w: W * .62 - 12, h: H - 56} : {x: 0, y: Math.min(250, H * .29), w: W, h: H - Math.min(250, H * .29) - 118}};
      },
      // A drawing over the whole page.
      draw(inner, name = '') { const {W, H} = kit.view, holder = el('div', 'yr-art ' + name); holder.innerHTML = `<svg viewBox="0 0 ${W.toFixed(1)} ${H.toFixed(1)}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${inner}</svg>`; node.append(holder); const svg = holder.firstChild; svg.$ = name => svg.querySelector(name); svg.$$ = name => [...svg.querySelectorAll(name)]; return svg; },
      // Something of the page itself (a cat, a card) at a place in the drawing. y is where its bottom is.
      put(child, x, y, width, {high = 0, foot = true} = {}) { const {scale} = kit.view; Object.assign(child.style, {position: 'absolute', left: x * scale + 'px', top: y * scale + 'px', width: width * scale + 'px', ...high && {height: high * scale + 'px'}}); child.classList.add(foot ? 'yr-stands' : 'yr-hangs'); if (!child.parentNode) node.append(child); return child; },
      spot(event) { const r = node.getBoundingClientRect(), {scale} = kit.view; return [(event.clientX - r.left) / scale, (event.clientY - r.top) / scale]; },
      say(big, small = '', {own = false, quick = false} = {}) { write_(title, big, {own, quick}); write_(text, small, {own, quick, late: 140}); },
      act(words) { act.textContent = words; act.hidden = !words; },
      after(ms, run) { const id = setTimeout(() => { timers.delete(id); if (alive) run(); }, ms); timers.add(id); return id; },
      // Every picture on the screen: seconds since the one before, and since the page opened.
      loop(run) { let last = performance.now(), all = 0; const step = now => { if (!alive) return; const dt = Math.max(0, Math.min(.05, (now - last) / 1000)); last = now; all += dt; if (run(dt, all) !== false) requestAnimationFrame(step); }; requestAnimationFrame(step); },
      onEnd(run) { ends.push(run); },
      ding(step, vol = .22) { hit('glock', ladder(step) + 12, {vol}); },
      hit, play, ladder, balloons, recount,
      middle(target) { const r = target.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; },
      pop(target, kind = 'star', count = 12, color, more) { if (calm()) return; const [x, y] = Array.isArray(target) ? target : kit.middle(target); sky.fx.burst(kind, x, y, count, {color, speed: 230, up: 90, ...more}); sky.wake(); },
      burst(kind, x, y, count, more) { if (calm()) return; sky.fx.burst(kind, x, y, count, more); sky.wake(); },
      // Two cannons from below, along the sides, so the words stay free.
      party(colors = ['#ffd34f', '#ff7fa8', '#7fe3d4', '#9ab8ff', '#fff']) {
        if (calm()) return;
        for (const side of [-1, 1]) for (let i = 0; i < 34; i++) sky.fx.add({kind: i % 5 ? 'confetti' : 'star', x: side < 0 ? -8 : innerWidth + 8, y: innerHeight * (.62 + Math.random() * .1), vx: -side * (60 + Math.random() * 330), vy: -260 - Math.random() * 520, g: 620, drag: .9, sway: 40, spin: 5 * (Math.random() - .5), size: .8 + Math.random() * .7, life: 1.9 + Math.random() * .8, age: -Math.random() * .16, color: colors[i % colors.length]});
        sky.wake();
      },
      // How high the balloons above the words can be, so they fit.
      tall(words, high) {
        const {wide} = kit.view, full = dialog.clientHeight, room = wide ? dialog.clientWidth * .34 : dialog.clientWidth - 56, most = high || (wide ? Math.max(84, Math.min(full * .3, 190)) : Math.max(68, Math.min(full * (full < 700 ? .112 : dialog.clientWidth > 700 ? .115 : .135), 190)));
        return Math.floor(most * Math.min(1, room / widthOf(words, most)));
      },
      foil(words, {tint = 'goud', high, strings = 0} = {}) { const made = balloons(words, {high: kit.tall(words, high), tint, strings}); foil.replaceChildren(made); return made; },
      // Blowing up a balloon takes a moment. So the ones that are coming are made one by one while somebody plays: then they are there at once.
      warm(words, {tint = 'goud', high, size, like = words} = {}) {
        const list = Array.isArray(tint) ? tint : [tint], tall = size || kit.tall(like, high); let wait = 700;
        [...words].forEach((char, i) => { if (char !== ' ') kit.after(wait += 110, () => letter(char, tall * finely(tall), list[i % list.length])); });
      },
      // It is done: the number as balloons, what it means, and the way on.
      done({foil: number, tint, big = '', small = '', own = false, label = 'Verder', party = true, high, strings} = {}) {
        if (ready || !alive) return;
        ready = true;
        node.classList.add('ready');
        dialog.classList.add('ready');
        if (number) kit.foil(number, {tint, high, strings});
        write_(title, big, {own, late: number ? 220 : 60}); write_(text, small, {own, late: number ? 380 : 200});
        next.textContent = label; next.hidden = false; act.hidden = true; skip.hidden = true;
        if (party) { feedback('win'); kit.party(party.length ? party : undefined); }
        if (!calm()) next.animate([{transform: 'translateY(30px) scale(.8)', opacity: 0}, {transform: 'none', opacity: 1}], {duration: 420, delay: 260, fill: 'backwards', easing: 'cubic-bezier(.2,.9,.3,1.35)'});
      },
      again() { start(); }, close() { leave(); },
      go() { open(at + 1); },
      // Where the next page comes out of this one: a spot, or a window {x, y, width, height}.
      exit(run) { stop.exit = run; },
      gift(then) {
        const show = () => unlock({name: watch.label, art: itemArt(watch), rarity: {key: 'legendarisch', label: 'Alleen nu'}, detail: 'Voor je capibara. Je vindt het in zijn kledingkast.', after: then});
        Promise.resolve(gift()).then(fresh => fresh ? show() : then());
      }
    };
    // Words that belong to the scene grow with it on a large screen.
    node.style.setProperty('--s', Math.max(1, kit.view.scale).toFixed(3));
    next.onclick = skip.onclick = event => { from = [event.clientX || innerWidth / 2, event.clientY || innerHeight * .9]; kit.go(); };
    stop = () => { alive = false; for (const id of timers) clearTimeout(id); for (const end of ends) end(); stop = null; };
    const settle = () => { for (const other of [...box.children]) if (other !== node) other.remove(); busy = false; node.dispatchEvent(new Event('there')); };
    page.play(kit);
    if (page.soon) { const [words, tint, like] = page.soon(f, kit); kit.warm(words, {tint, like}); }
    // While it leaves, your finger already touches the new page.
    if (before) { before.style.zIndex = ''; before.style.pointerEvents = 'none'; }
    if (fresh) {
      // The first page comes out of the button on the home screen.
      moves.iris(null, node, {box, at: from, tints: ['#ffd34f', '#ff7fa8', '#4a3fb8']}).then(() => { dialog.classList.remove('yr-comes'); settle(); }, settle);
      kit.pop(from, 'star', 26, ['#ffd34f', '#ff7fa8', '#7fe3d4', '#fff'], {speed: 420, up: 40, g: 320, size: 1.1}); hit('whoosh', 58, {vol: .15});
    } else if (!leaves) settle();
    else {
      const [kind, ...tints] = leaves, rect = exit && !Array.isArray(exit) ? exit : null, spot = Array.isArray(exit) ? exit : rect ? [rect.x + rect.width / 2, rect.y + rect.height / 2] : from;
      hit('whoosh', 58, {vol: .13});
      Promise.resolve(moves[rect || kind !== 'window' ? kind : 'iris'](before, node, {box, at: spot, rect, tints: tints.map(tint => tint === 'aura' ? f.aura.color : tint)})).then(settle, settle);
    }
    for (let i = 1; i < 8; i++) music.layer('jaar' + i, i <= Math.floor(index * 8 / pages.length));
  }
  async function start(first = 0) {
    busy = false;
    stop?.();
    f = {...numbers(), night: today() <= '2026-12-31'};
    f.player = playerOf(f);
    f.aura = auraOf(f.cats.map(({fur}) => fur));
    const [{pages: all, prepare}] = await Promise.all([import('./jaar-doen.mjs'), foilReady()]);
    await prepare(f, {levelOf});
    f.levelOf = levelOf;
    pages = all.filter(page => page.wait || !page.when || page.when(f));
    rivals().then(list => { f.rivals = list; }).catch(() => {});
    parts = build();
    if (!dialog.open) { dialog.classList.toggle('yr-comes', !calm() && !!dialog.animate); dialog.showModal(); }
    shape = innerWidth > innerHeight ? 'wide' : 'tall';
    music.start('jaar');
    open(typeof first === 'string' ? Math.max(0, pages.findIndex(({id}) => id === first)) : first);
  }
  // Somebody turns the phone: the scene is drawn again for that shape.
  addEventListener('resize', () => { const now = innerWidth > innerHeight ? 'wide' : 'tall'; if (!dialog.open || now === shape || at < 0) return; shape = now; setTimeout(() => { if (dialog.open) { busy = false; open(at, true); } }, 260); });
  chip.onclick = event => { const spot = chip.getBoundingClientRect(); from = [event.clientX || spot.left + spot.width / 2, event.clientY || spot.top + spot.height / 2]; if (!calm()) chip.animate?.([{scale: 1}, {scale: .92}, {scale: 1.1}, {scale: 1}], {duration: 320, easing: 'ease-out'}); start().catch(error => { console.error(error); dialog.close(); }); };
  dialog.addEventListener('close', () => { dialog.classList.remove('yr-comes'); stop?.(); at = -1; forget(); dialog.replaceChildren(); music.start('tuin'); refresh(); done?.(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
  setInterval(refresh, 30000);
  refresh();
  return {open: start, refresh};
}
export {rarityOf};
