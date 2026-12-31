// The Extras half of the locker: one kind at a time, and a small garden with a real board that shows what a thing does.
// It is the same show as in a puzzle (puzzle-show.mjs), so what you see here is what you get. What the things are is in extras.mjs.
import {bornIn, extraArt, extraFor, extras, kinds, sets, setExtra, tryExtra} from './extras.mjs';
import {createShow} from './puzzle-show.mjs';
import {mountScene} from './scene.mjs';
import {calm, hop, liveCat, mood} from './cat-life.mjs';

const icons = {
  cross: '<path d="M6 6 18 18M18 6 6 18" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round"/>',
  bang: '<path d="M4 5.5q0-2 1.800-1L9 7q3-.8 6 0l3.200-2.500q1.800-1 1.800 1L20 12q1 7-8 7.500Q3 19 4 12Z"/>',
  garden: '<path d="M12 2 5 11h3l-4 6h6.500v5h3v-5H20l-4-6h3Z"/>',
  party: '<path d="m12 2 2.900 6.600 7.100.7-5.400 4.700 1.600 7L12 17.300 5.800 21l1.600-7L2 9.300l7.100-.7Z"/>'
};
const icon = kind => `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${icons[kind]}</svg>`;
const el = (tag, className, content) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (content) node.textContent = content;
  return node;
};
const colors = ['#8fb3e8', '#f2c55c', '#9ed08a'], beds = '001201221', middle = 4, around = [0, 1, 2, 5, 8, 7, 6, 3];

// list(): what you have and can still win (weekly.mjs). catFile(): the picture of your cat. rarityOf: its colour.
// changed(): something else is on now. toPass(): open the Battlepass. redraw(): draw the locker again.
export function createExtrasView({host, list, catFile, rarityOf, feedback, changed, toPass, redraw}) {
  const tabs = el('nav', 'extra-kinds'), why = el('p', 'extra-why'), stage = el('div', 'extra-stage'), scene = el('div', 'scene'), board = el('div', 'board mini'), cat = el('span', 'extra-cat'), again = el('button', 'extra-again');
  const words = el('div', 'extra-words'), name = el('h3'), text = el('p'), shelf = el('div', 'shop-items');
  tabs.setAttribute('aria-label', 'Soorten');
  board.setAttribute('aria-hidden', 'true');
  board.style.cssText = '--wide:3;--high:3;--n:3';
  words.setAttribute('aria-live', 'polite');
  shelf.setAttribute('role', 'group');
  shelf.setAttribute('aria-label', 'Jouw extra’s');
  again.type = 'button';
  again.setAttribute('aria-label', 'Nog een keer');
  again.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19.500 12a7.500 7.500 0 1 1-2.400-5.500M19.500 3.500v4.700h-4.700"/></svg>';
  stage.append(scene, board, cat, again);
  stage.insertAdjacentHTML('beforeend', '<svg class="hill" viewBox="0 0 390 48" preserveAspectRatio="none" aria-hidden="true"><path d="M0 24Q62 8 128 7t130-1 132 15v28H0Z"/></svg>');
  words.append(name, text);
  host.append(tabs, why, stage, words, shelf);

  let kind = 'cross', shown = '', playing = '', loud = false, run = 0, timers = [];
  const looked = {}, dialog = host.closest('dialog');
  const show = createShow({game: stage, board, feedback: (...sound) => { if (loud) feedback(...sound); }, catFile, visits: null});

  // ---------- The little board ----------
  const here = () => dialog.open && !host.hidden && !document.hidden;
  function rest() { run++; timers.forEach(clearTimeout); timers = []; show.close(); }
  function play(sound = false) {
    rest();
    loud = sound;
    const mine = run, still = calm(), later = (time, act) => timers.push(setTimeout(() => { if (mine === run && here()) tryExtra(kind, shown, act); }, time));
    board.classList.remove('won');
    const marks = Array(9).fill(0), cells = [...beds].map(bed => { const cell = el('div', 'cell et er eb el'); cell.style.setProperty('--tile', colors[bed]); return cell; });
    const cross = (i, drawn) => { marks[i] = 2; const mark = show.cross(); if (!drawn) mark.classList.remove('drawn'); cells[i].replaceChildren(mark); if (drawn) show.press(i); };
    const land = quiet => { marks[middle] = 1; cells[middle].replaceChildren(liveCat(catFile())); if (!quiet) show.hit(middle); };
    board.replaceChildren(...cells);
    show.open({level: {n: 3, regions: beds}, cells, marks, heads: [], over: false, lives: 3});
    if (kind === 'cross' && !still) {
      around.forEach((i, k) => later(420 + k * 190, () => cross(i, true)));
      later(2150, () => land());
      later(6400, () => play());
      return;
    }
    tryExtra(kind, shown, () => around.forEach(i => cross(i)));
    if (still) return land(true);
    if (kind === 'bang') { later(650, () => land()); later(4700, () => play()); }
    // A party is for the whole screen, so it comes once and then only when you ask for it.
    if (kind === 'party') { land(true); later(500, () => { board.classList.add('won'); show.win(middle); }); later(6200, () => { board.classList.remove('won'); loud = false; }); }
  }
  function garden(sound) {
    rest();
    const {dataset} = document.documentElement, night = dataset.theme === 'dark', week = dataset.seasonMood || '';
    mountScene(scene, {night, mood: kind === 'garden' ? extras[shown]?.garden || week : dataset.garden || week});
    if (kind !== 'garden') return play(sound);
    const own = liveCat(catFile());
    cat.replaceChildren(own);
    if (sound && !calm()) { hop(own, 14); mood(own, 'glad', 1100); }
  }
  again.onclick = () => play(true);
  dialog.addEventListener('close', () => { rest(); playing = ''; });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && here() && playing && kind !== 'garden') play(); });

  // ---------- The words and the shelf ----------
  function tile({id = '', stage: level}, on) {
    const node = el('button', 'skin' + (level ? ' unowned' : '') + (on ? ' worn' : '')), art = el('span', 'skin-art'), item = extras[id], label = el('span', 'skin-label', item ? item.short || item.label : 'Standaard');
    node.type = 'button';
    node.dataset.key = 'extra-' + (id || kind);
    if (item) { node.dataset.rarity = rarityOf(id).key; art.append(extraArt(id)); label.append(el('small', '', level ? 'Level ' + level : sets[item.set].name)); }
    else { node.classList.add('plain'); art.innerHTML = icon(kind); }
    node.setAttribute('aria-pressed', id === shown);
    if (on) node.setAttribute('aria-description', 'staat aan');
    node.append(art, label);
    node.onclick = () => {
      looked[kind] = id;
      if (!level && !on) { if (id) setExtra(id); else if (extraFor(kind)) setExtra(extraFor(kind), false); changed(); }
      if (kind === 'garden') feedback('tap');
      playing = '';
      loud = true;
      redraw();
    };
    return node;
  }
  return {
    // Opens on the kind of what you just won, or on the first one.
    reset(id) { for (const each of Object.keys(looked)) delete looked[each]; kind = extras[id]?.kind || 'cross'; if (id) looked[kind] = id; playing = ''; },
    rest,
    draw() {
      const all = list().filter(({id}) => extras[id]?.kind === kind), active = extraFor(kind);
      shown = looked[kind] ?? active;
      if (shown && !all.some(({id}) => id === shown)) shown = active;
      const item = extras[shown], level = all.find(({id}) => id === shown)?.stage;
      tabs.replaceChildren(...Object.entries(kinds).map(([id, {label}]) => {
        const button = el('button');
        button.type = 'button';
        button.dataset.key = 'kind-' + id;
        button.innerHTML = icon(id);
        button.append(el('span', '', label));
        button.setAttribute('aria-pressed', id === kind);
        button.onclick = () => { kind = id; feedback('tap'); redraw(); };
        return button;
      }));
      why.textContent = kinds[kind].why;
      name.textContent = item ? item.short || item.label : 'Standaard';
      text.textContent = item ? item.description : kinds[kind].plain;
      // Where it comes from. What you can still win brings you there.
      words.querySelector('.extra-from')?.remove();
      const from = el(level ? 'button' : 'span', 'extra-from');
      if (item) {
        const picture = el('img');
        picture.src = './assets/' + sets[item.set].art;
        picture.alt = '';
        from.append(picture, el('span', '', bornIn(shown, level)));
        if (level) { from.type = 'button'; from.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg>'); from.onclick = toPass; }
        words.append(from);
      } else if (!all.length) { from.append(el('span', '', 'Je verdient ze met de Battlepass.')); words.append(from); }
      stage.dataset.kind = kind;
      shelf.replaceChildren(tile({}, !active), ...all.map(one => tile(one, one.id === active)));
      const key = kind + shown;
      if (playing === key) return;
      const sound = loud;
      playing = key;
      // The window slides in first.
      if (here()) garden(sound); else requestAnimationFrame(() => { if (here() && playing === key) garden(false); });
    }
  };
}
