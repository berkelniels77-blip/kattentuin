// New Year. Everybody who opens the game in the first days of the new year gets the cat of that year, outside the
// Battlepass. And whoever is playing when it turns twelve sees the clock count down, with fireworks.
import {unlock} from './unlock.mjs';
import {rarityOf} from './rarity.mjs';
import {calm, liveCat, pick} from './cat-life.mjs';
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
const clockArt = `<svg viewBox="-60 -60 120 120" aria-hidden="true"><circle r="56" fill="#ffcf4a" stroke="#3b2630" stroke-width="4"/><circle r="46" fill="#fff8e6" stroke="#3b2630" stroke-width="3"/>${Array.from({length: 12}, (_, i) => `<path d="M0-41V${i % 3 ? -37 : -32}" transform="rotate(${i * 30})" stroke="#3b2630" stroke-width="${i % 3 ? 2.5 : 4}" stroke-linecap="round"/>`).join('')}
  <path class="hand" d="M0 6V-34" stroke="#3b2630" stroke-width="5" stroke-linecap="round"/><path class="hand" d="M0 5V-22" stroke="#d3303c" stroke-width="6" stroke-linecap="round"/><circle r="5" fill="#3b2630"/></svg>`;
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
  const free = () => !document.hidden && !document.getElementById('home').hidden && !document.querySelector('dialog[open], .midnight');
  function visit() {
    if (shown || !owns() || read('newyear.2027', false) || !free()) return false;
    shown = true;
    // Whoever was not there at twelve sees it now: Father Time turns back the clock. Not if you want less movement.
    if (read('newyear.klok', false) || calm()) gift(); else turnBack().then(gift);
    return true;
  }
  function gift() {
    write('newyear.2027', true); write('newyear.klok', true);
    if (navigator.userActivation?.hasBeenActive !== false) feedback('win');
    unlock({name: yearCat.name, art: './assets/' + yearCat.art, rarity: rarityOf(yearCat.id), detail: 'Gelukkig nieuwjaar! Deze kat krijg je alleen nu.',
      action: {label: 'Kies ' + yearCat.name, run: () => wear('pass-' + yearCat.id)}, after: done});
    setTimeout(() => fireworks(9), 700);
  }

  // ---------- Twelve o'clock ----------
  function number(words, second, time) {
    words.textContent = second;
    words.animate?.([{opacity: 0, transform: 'scale(.4)'}, {opacity: 1, transform: 'scale(1.12)', offset: .25}, {transform: 'none', offset: .4}, {opacity: 1, offset: .75}, {opacity: 0}], {duration: time, fill: 'forwards'});
    feedback('tick');
  }
  function hooray(words) {
    words.classList.add('hooray');
    words.textContent = 'Gelukkig nieuwjaar!';
    words.animate?.([{opacity: 0, transform: 'scale(.3) rotate(-6deg)'}, {opacity: 1, transform: 'scale(1.1) rotate(2deg)', offset: .06}, {transform: 'none', offset: .1}, {opacity: 1, offset: .9}, {opacity: 0}], {duration: 5600, fill: 'forwards'});
    feedback('gong');
    feedback('win');
    fireworks(26);
  }
  // For whoever opens the game later: the hands run back to ten seconds before midnight, and then it still happens.
  async function turnBack() {
    counting = true;
    const wait = time => new Promise(done => setTimeout(done, time)), node = document.createElement('div'), who = document.createElement('span'), clock = document.createElement('span'), text = document.createElement('p'), words = document.createElement('b');
    node.className = 'midnight back'; node.popover = 'manual'; node.setAttribute('role', 'status'); node.setAttribute('aria-label', 'Vader Tijd draait de klok terug');
    who.className = 'back-who'; who.append(liveCat('./assets/skin-vadertijd.svg')); clock.className = 'back-clock'; words.className = 'back-count';
    clock.innerHTML = clockArt; text.textContent = 'Middernacht gemist?';
    node.append(clock, words, text, who); document.body.append(node); node.showPopover?.();
    try {
      const [long, short] = clock.querySelectorAll('.hand'), now = new Date(), hours = Math.min(30, Math.max(2, (now - midnight) / 3600000));
      const at = (hand, turn) => { hand.setAttribute('transform', `rotate(${turn})`); };
      const from = hours * 360, slow = -1; at(long, from); at(short, from / 12);
      await wait(1900); text.textContent = 'Ik draai hem even voor je terug.'; await wait(1000);
      feedback('whoosh');
      const start = performance.now(), time = 2800; let ticks = 0;
      await new Promise(done => requestAnimationFrame(function step(now) {
        const t = Math.min(1, (now - start) / time), e = t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2, turn = from + (slow - from) * e;
        at(long, turn); at(short, turn / 12);
        if (Math.floor(-turn / 360) !== ticks) { ticks = Math.floor(-turn / 360); feedback('tick'); }
        if (t < 1) requestAnimationFrame(step); else done();
      }));
      text.textContent = ''; node.classList.add('counts');
      for (let second = 10; second > 0; second--) { at(long, slow * second / 10); number(words, second, 830); await wait(850); }
      at(long, 0); at(short, 0); node.className = 'midnight'; node.replaceChildren(); hooray(node);
      await wait(5700);
    } finally { node.remove(); counting = false; }
  }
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
      if (second > 0) return number(words, second, 980);
      clearInterval(beat);
      if (!document.hidden) write('newyear.klok', true);
      hooray(words);
      setTimeout(async () => { words.remove(); await refresh(); counting = false; if (!visit()) done(); }, 5700);
    }, 50);
  }
  count();
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !document.querySelector('.midnight')) { count(); visit(); } });
  for (const dialog of document.querySelectorAll('dialog')) dialog.addEventListener('close', () => setTimeout(visit));
  return {visit, busy: () => counting || !shown && owns() && !read('newyear.2027', false)};
}
