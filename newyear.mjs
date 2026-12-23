// New Year. Everybody who opens the game in the first days of the new year gets the cat of that year, outside the
// Battlepass. And whoever is playing when it turns twelve sees the clock count down, with fireworks.
import {unlock} from './unlock.mjs';
import {rarityOf} from './rarity.mjs';
import {calm, pick} from './cat-life.mjs';
import {createSky} from './capy-fx.mjs';

export const yearCat = {id: 'kat2027', name: 'Kat van 2027', art: 'skin-kat2027.svg', from: 'Gekregen in de eerste dagen van 2027.'};
export const yearCatFrom = '2027-01-01', yearCatUntil = '2027-01-10';
export const midnight = Date.parse('2027-01-01T00:00:00+01:00');

// today: the Dutch day, like 2027-01-01. Once; the cat stays yours, also after the last day.
export function giveYearCat(state, today) {
  if (today < yearCatFrom || today > yearCatUntil || state.gifts?.[yearCat.id]) return false;
  (state.gifts ||= {})[yearCat.id] = true;
  (state.passSkins ||= {})[yearCat.id] ||= {...yearCat};
  return true;
}

const colors = ['#ffd34f', '#ff7fa8', '#7fe3d4', '#9ab8ff', '#ffffff', '#c9a2ee'];
const between = (low, high) => low + Math.random() * (high - low);

// owns(): is the cat yours already. refresh(): look at the calendar again. done(): the news is over.
export function initNewYear({read, write, feedback, wear, owns, refresh, done}) {
  let shown = false, counting = false, sky;
  function fireworks(count) {
    if (calm()) return;
    sky ||= createSky(document.body, 520);
    for (let i = 0; i < count; i++) setTimeout(() => {
      const x = between(.08, .92) * innerWidth, y = between(.06, .55) * innerHeight, color = pick(colors);
      sky.fx.add({kind: 'ring', x, y, reach: 100, wide: 7, color, life: .7});
      sky.fx.burst(pick(['spark', 'star', 'spark']), x, y, 24, {color: [color, '#fff'], speed: 340, up: 10, g: 160, drag: 1.7, size: .9, life: 1.6});
      if (i % 2 === 0) feedback('puff');
      sky.wake();
    }, i * 170);
    sky.fx.pour(3, 26, () => ({kind: 'confetti', x: Math.random() * innerWidth, y: -16, vy: between(90, 200), g: 90, sway: 50, spin: 3, size: between(.8, 1.3), life: 4, color: pick(colors)}));
    sky.wake();
  }
  // The new cat, as soon as you are on the home screen and nothing else is open.
  function visit() {
    if (shown || !owns() || read('newyear.2027', false) || document.hidden || document.getElementById('home').hidden || document.querySelector('dialog[open]')) return false;
    shown = true;
    write('newyear.2027', true);
    if (navigator.userActivation?.hasBeenActive !== false) feedback('win');
    unlock({name: yearCat.name, art: './assets/' + yearCat.art, rarity: rarityOf(yearCat.id), detail: 'Gelukkig nieuwjaar! Deze kat krijg je alleen nu.',
      action: {label: 'Kies ' + yearCat.name, run: () => wear('pass-' + yearCat.id)}, after: done});
    setTimeout(() => fireworks(9), 700);
    return true;
  }

  // ---------- Twelve o'clock ----------
  let timer = 0;
  function count() {
    clearTimeout(timer);
    const left = midnight - Date.now();
    if (left < -1500) return;
    if (left > 10400) { timer = setTimeout(count, Math.min(left - 10200, 3600000)); return; }
    counting = true;
    const words = document.createElement('div');
    words.className = 'midnight';
    words.setAttribute('role', 'status');
    words.popover = 'manual';
    document.body.append(words);
    let last = null;
    const beat = setInterval(() => {
      const second = Math.ceil((midnight - Date.now()) / 1000);
      if (second === last) return;
      last = second;
      if (!document.hidden) words.showPopover?.();
      if (second > 0) {
        words.textContent = second;
        words.animate?.([{opacity: 0, transform: 'scale(.4)'}, {opacity: 1, transform: 'scale(1.12)', offset: .25}, {transform: 'none', offset: .4}, {opacity: 1, offset: .75}, {opacity: 0}], {duration: 980, fill: 'forwards'});
        feedback('tick');
        return;
      }
      clearInterval(beat);
      words.classList.add('hooray');
      words.textContent = 'Gelukkig nieuwjaar!';
      words.animate?.([{opacity: 0, transform: 'scale(.3) rotate(-6deg)'}, {opacity: 1, transform: 'scale(1.1) rotate(2deg)', offset: .06}, {transform: 'none', offset: .1}, {opacity: 1, offset: .9}, {opacity: 0}], {duration: 5600, fill: 'forwards'});
      feedback('gong');
      feedback('win');
      fireworks(26);
      setTimeout(async () => { words.remove(); await refresh(); counting = false; if (!visit()) done(); }, 5700);
    }, 50);
  }
  count();
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !document.querySelector('.midnight')) { count(); visit(); } });
  for (const dialog of document.querySelectorAll('dialog')) dialog.addEventListener('close', () => setTimeout(visit));
  return {visit, busy: () => counting || !shown && owns() && !read('newyear.2027', false)};
}
