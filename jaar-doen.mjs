// The pages of "Jouw 2026" (jaar.mjs). Every page is something you do with your finger, and what you make on the way
// (the photo, the colour) comes back on the poster at the end.
import {auraOf, blend, clockText, el, heightOf, players, rarityOf} from './jaar.mjs';
import {hop, liveCat, mood, shake} from './cat-life.mjs';
import {createPet} from './capy-pet.mjs';
import {prepare as setUp, tileOf} from './level-ui.mjs';
import {burst, print, share} from './jaar-poster.mjs';

const say = value => Math.round(value).toLocaleString(globalThis.Language?.locale || 'nl-NL');
// A cat of your travels is special, but a legendary one goes first.
const rare = ({id}) => { const {key, rank} = rarityOf(id); return key === 'reis' ? 3.5 : rank; };
const dice = seed => () => { seed = seed * 16807 % 2147483647; return (seed - 1) / 2147483646; };
const limit = (value, low, high) => Math.max(low, Math.min(high, value));
// A drawing on the stage, and where a finger is on it.
function draw(stage, inner, {w = 360, h = 400, fit = 'xMidYMid meet'} = {}) {
  const holder = el('div', 'yr-art');
  holder.innerHTML = `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="${fit}" aria-hidden="true">${inner}</svg>`;
  stage.append(holder);
  const svg = holder.firstChild;
  return {svg, holder, $: name => svg.querySelector('.' + name), at(event) { const m = svg.getScreenCTM(); return [(event.clientX - m.e) / m.a, (event.clientY - m.f) / m.d]; }};
}
// Follows one finger, also when it leaves the picture.
function drag(node, {down, move, up}) {
  let held = null;
  node.style.touchAction = 'none';
  node.addEventListener('pointerdown', event => { if (held !== null) return; held = event.pointerId; try { node.setPointerCapture(held); } catch {} down?.(event); });
  node.addEventListener('pointermove', event => { if (event.pointerId === held) move?.(event); });
  for (const name of ['pointerup', 'pointercancel']) node.addEventListener(name, event => { if (event.pointerId !== held) return; held = null; up?.(event); });
}
// Where a hand shows what to do, until somebody does it.
function hint(stage, way) { const hand = el('i', 'yr-hand ' + way); hand.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 11.500V4.700a1.700 1.700 0 0 1 3.400 0v5l5.300 1.100a2.600 2.600 0 0 1 2 3l-.8 4.200A4.200 4.200 0 0 1 14.800 21.500h-2.600a4.500 4.500 0 0 1-3.600-1.800l-4-5.400a1.500 1.500 0 0 1 2.200-2Z"/></svg>'; stage.append(hand); return () => { hand.classList.add('gone'); setTimeout(() => hand.remove(), 300); }; }
const cat = (file, name = '') => liveCat(file, 'yr-cat ' + name);
const button = (name, text) => { const node = el('button', name, text); node.type = 'button'; return node; };
const timeText = minutes => minutes < 60 ? minutes + ' min' : Math.floor(minutes / 60) + ' uur en ' + minutes % 60 + ' min';

// The first choice of the story has no drawings of its own.
const ways = {
  dak: '<svg viewBox="0 0 120 88" aria-hidden="true"><rect width="120" height="88" rx="14" fill="#2c3a78"/><circle cx="96" cy="20" r="9" fill="#fff2c4"/><path d="M8 88V60l40-34 40 34v28Z" fill="#b34a4f"/><path d="M4 62 48 24l44 38-8 6-36-31-36 31Z" fill="#f4f8ff"/><path d="M66 24h14v22l-14-12Z" fill="#7c3a3f"/><path d="M63 20h20v7H63Z" fill="#f4f8ff"/><g fill="#fff"><circle cx="22" cy="18" r="2.500"/><circle cx="46" cy="10" r="2"/><circle cx="104" cy="50" r="2.500"/><circle cx="110" cy="76" r="2"/></g></svg>',
  kelder: '<svg viewBox="0 0 120 88" aria-hidden="true"><rect width="120" height="88" rx="14" fill="#4a3f4e"/><path d="M60 0v16" stroke="#2a2230" stroke-width="3"/><path d="M60 26 14 88h92Z" fill="#ffd97a" opacity=".35"/><path d="M46 27q0-13 14-13t14 13Z" fill="#c0394a"/><circle cx="60" cy="29" r="6" fill="#ffe9a8"/><path d="M8 88V74h22V62h22V88Z" fill="#7a6a7c"/><path d="M8 74h22M30 62h22" stroke="#9d8c9f" stroke-width="4"/></svg>'
};
let story = null;
export async function prepare(f) {
  story = null;
  if (!Object.keys(f.choice || {}).length) return;
  try {
    const [{choices}, {pictures}] = await Promise.all([import('./verhaal/story.mjs'), import('./verhaal/spullen.mjs'), import('./verhaal/taal.js')]);
    const asked = Object.values(choices).filter(({key, options}) => f.choice[key] && options.some(({id}) => id === f.choice[key]) && options.every(({label}) => typeof label === 'string'));
    // The ones with a drawing for every answer go first.
    const drawn = asked.filter(({key, options}) => options.every(({id, cat: who}) => pictures[key]?.[id] || ways[id] || who && !['ik', 'maat'].includes(who)));
    if (drawn.length >= 2) asked.splice(0, asked.length, ...drawn);
    // From the beginning, the middle and the end of what you played.
    story = {asked: asked.length > 3 ? [asked[0], asked[Math.floor(asked.length / 2)], asked.at(-1)] : asked, pictures};
  } catch {}
}

export const pages = [
  // ---------- Turn the clock ----------
  {id: 'klok', title: 'Draai de klok vooruit', text: 'Pak de wijzer en draai naar middernacht.', colors: {top: '#1c2456', end: '#4b4a92', on: '#fff'}, play(kit) {
    const marks = Array.from({length: 12}, (_, i) => `<path d="M180 ${i % 3 ? 78 : 74}V${i % 3 ? 88 : 96}" transform="rotate(${i * 30} 180 190)" stroke="#8d5b1f" stroke-width="${i % 3 ? 5 : 9}" stroke-linecap="round"/>`).join('');
    const rays = Array.from({length: 12}, (_, i) => `<path d="M180 40 172 8h16Z" transform="rotate(${i * 30} 180 190)"/>`).join('');
    const {svg, $, at, holder} = draw(kit.stage, `<g class="k-rays" fill="#ffd97a" opacity=".5">${rays}</g><path d="M160 34q0-24 20-24t20 24" fill="none" stroke="#d9a63d" stroke-width="11"/><rect x="166" y="28" width="28" height="22" rx="6" fill="#d9a63d"/>
      <circle cx="180" cy="190" r="142" fill="#a8751f"/><circle cx="180" cy="186" r="142" fill="#e9b64a"/><circle cx="180" cy="188" r="122" fill="#fff6dc"/><path d="M180 66a122 122 0 0 1 0 244" fill="#f4e4bd" opacity=".6"/>${marks}
      <g class="k-hour"><path d="M180 200v-66" stroke="#3b2f66" stroke-width="13" stroke-linecap="round"/></g><g class="k-min"><path d="M180 206V96" stroke="#c0394a" stroke-width="9" stroke-linecap="round"/><circle cx="180" cy="96" r="15" fill="#c0394a"/><circle cx="180" cy="96" r="7" fill="#fff"/></g><circle cx="180" cy="190" r="11" fill="#3b2f66"/>`);
    const old = cat('./assets/skin-vadertijd.svg', 'k-old'), gone = hint(kit.stage, 'round');
    kit.stage.append(old);
    // From five o'clock in the afternoon to just before midnight: one and a half times round is enough.
    const full = 594; let turned = 0, last = 0, tick = 0;
    const show = () => {
      const share = turned / full;
      $('k-min').setAttribute('transform', `rotate(${turned + 18} 180 190)`);
      $('k-hour').setAttribute('transform', `rotate(${151 + share * 200} 180 190)`);
      kit.node.style.setProperty('--dawn', 1 - share);
    };
    const angle = event => { const [x, y] = at(event); return Math.atan2(y - 190, x - 180) * 180 / Math.PI; };
    drag(holder, {down(event) { last = angle(event); }, move(event) {
      if (turned >= full) return;
      const now = angle(event), step = ((now - last + 540) % 360) - 180;
      last = now;
      turned = limit(turned + step, 0, full);
      if (turned > 20) gone();
      if (Math.floor(turned / 28) !== tick) { tick = Math.floor(turned / 28); kit.hit('wood', 72 + tick, {vol: .14}); }
      show();
      if (turned >= full) { old.classList.add('up'); holder.classList.add('up'); hop(old, 12, 300); kit.hit('bell', 50, {vol: .4}); kit.done('Nog even en 2026 is voorbij', 'Vader Tijd laat je eerst zien wat jij allemaal deed.', {label: 'Laat zien'}); }
    }});
    show();
    kit.svg = svg;
  }},

  // ---------- Guess ----------
  {id: 'raad', title: 'Raad eens', text: 'Hoeveel puzzels haalde jij?', when: f => f.puzzles >= 4, colors: {top: '#ff8a4c', end: '#f0603c', on: '#43160a'}, play(kit) {
    const right = kit.f.puzzles, near = share => { const value = Math.max(1, Math.round(right * share)); return value === right ? right + 3 : value; };
    const options = [near(.52), right, near(1.63)].sort((a, b) => (a * 7919 % 13) - (b * 7919 % 13)), mine = cat(kit.f.mine, 'r-cat');
    const list = el('div', 'r-list'), all = options.map((value, i) => { const node = button('r-pick', say(value)); node.style.setProperty('--i', i); node.onclick = () => choose(node, value); list.append(node); return node; });
    kit.stage.append(list, mine);
    function choose(node, value) {
      if (list.classList.contains('told')) return;
      list.classList.add('told');
      const good = value === right, answer = all[options.indexOf(right)];
      node.classList.add(good ? 'good' : 'bad');
      kit.play(good ? 'sparkle' : 'miss');
      if (!good) shake(node);
      kit.after(good ? 250 : 750, () => {
        answer.classList.add('good');
        for (const other of all) if (other !== answer) other.classList.add('gone');
        mood(mine, 'glad', 2500); hop(mine, 20);
        kit.pop(answer, 'star', 18, ['#ffd34f', '#fff']);
        kit.done(good ? 'Precies goed!' : say(right) + ' puzzels!', good ? 'Jij kent jezelf goed.' : right > value ? 'Dat zijn er meer dan je dacht.' : 'Je dacht zelfs nog meer. Lekker zelfvertrouwen.');
      });
    }
  }},

  // ---------- The town ----------
  {id: 'stad', title: 'Veeg de lichtjes aan', text: 'Elke puzzel die je haalde is een raam.', when: f => f.puzzles >= 1, colors: {top: '#0d1540', end: '#3a4390', on: '#fff'}, play(kit) {
    const wide = limit(400 * kit.stage.clientWidth / Math.max(1, kit.stage.clientHeight), 180, 900), roll = dice(29), windows = [], total = kit.f.puzzles;
    let art = '', x = -6;
    for (let i = 0; i < 26; i++) art += `<circle cx="${(roll() * wide).toFixed(0)}" cy="${(roll() * 150).toFixed(0)}" r="${(.8 + roll() * 1.3).toFixed(1)}" fill="#fff" opacity=".8"/>`;
    art += `<g transform="translate(${(wide - 330).toFixed(0)} -6)"><path d="M288 30a23 23 0 1 0 21 31 19 19 0 0 1-21-31Z" fill="#fff2c4"/></g>`;
    const back = dice(5); let far = ''; for (let bx = -10; bx < wide + 10;) { const w = 24 + back() * 26, h = 170 + back() * 120; far += `M${bx.toFixed(0)} 400v-${h.toFixed(0)}h${w.toFixed(0)}v${h.toFixed(0)}Z`; bx += w; }
    art += `<path d="${far}" fill="#212a66"/>`;
    while (x < wide - 4) {
      const columns = 2 + Math.floor(roll() * 3), w = columns * 15 + 9, floors = 7 + Math.floor(roll() * 9), top = 372 - floors * 19 - 8, wall = ['#2b3478', '#343d86', '#2f2d70', '#3d3a80'][Math.floor(roll() * 4)];
      art += roll() > .5 ? `<path d="M${x} ${top}l${w / 2}-${14 + Math.floor(roll() * 12)} ${w / 2} ${14}V400H${x}Z" fill="${wall}"/>` : `<path d="M${x} ${top}h${w}V400H${x}ZM${x + 6} ${top}v-13h9v13Z" fill="${wall}"/>`;
      for (let r = 0; r < floors; r++) for (let c = 0; c < columns; c++) if (x + 7 + c * 15 < wide - 14) windows.push([x + 7 + c * 15, top + 9 + r * 19]);
      x += w + 2;
    }
    const order = windows.map((_, i) => i).sort((a, b) => (a * 7919 % 1009) - (b * 7919 % 1009)), count = Math.min(total, windows.length), lit = new Set(order.slice(0, count));
    art += windows.map(([wx, wy], i) => `<rect class="${lit.has(i) ? 's-win' : ''}" x="${wx}" y="${wy}" width="9" height="12" rx="1.500" fill="#141b4a"/>`).join('') + '<path d="M0 372h900v28H0Z" fill="#0d1236"/>';
    const {svg, holder, at} = draw(kit.stage, art, {w: wide.toFixed(0), fit: 'xMidYMax slice'}), mine = cat(kit.f.mine, 's-cat'), counter = el('b', 's-count', '0'), gone = hint(kit.stage, 'side');
    counter.translate = false;
    kit.stage.append(mine, counter);
    const nodes = [...svg.querySelectorAll('.s-win')], places = [...lit].sort((a, b) => a - b).map(i => windows[i]), done = new Set();
    let sound = 0, over = false;
    const light = i => { if (done.has(i)) return false; done.add(i); nodes[i].classList.add('on'); counter.textContent = say(total * done.size / count); return true; };
    function wipe(event) {
      const [px, py] = at(event); let some = false;
      places.forEach(([wx, wy], i) => { if (Math.hypot(wx + 4 - px, wy + 6 - py) < 34) some = light(i) || some; });
      if (some && performance.now() - sound > 70) { sound = performance.now(); kit.ding(done.size % 12, .13); }
      if (some) gone();
      if (!over && done.size >= count * .8) finish();
    }
    function finish() {
      over = true;
      places.forEach((_, i) => kit.after(i % 40 * 12, () => light(i)));
      kit.after(650, () => { counter.classList.add('big'); mood(mine, 'glad', 3000); hop(mine, 22); kit.done(say(total) + (total === 1 ? ' puzzel' : ' puzzels'), 'De hele stad is wakker, en dat komt door jou.'); });
    }
    drag(holder, {down: wipe, move: wipe});
  }},

  // ---------- The tower of boards ----------
  {id: 'stapel', title: 'Stapel al je puzzels', text: 'Tik om een stapel te laten vallen.', when: f => f.puzzles >= 8, colors: {top: '#7fd8c6', end: '#d9f2d8', on: '#0c3f38'}, play(kit) {
    const tints = ['#ff8a6b', '#ffd05a', '#6fc6f0', '#c79bf0', '#7fd38f', '#ff9fc0'], many = 9, high = 30, wide = 118, {metres, like} = heightOf(kit.f.puzzles);
    const bundle = i => `<g class="t-block"><rect x="${-wide / 2}" y="${-high}" width="${wide}" height="${high - 2}" rx="7" fill="${tints[i % 6]}"/><path d="M${-wide / 2 + 5} ${-high / 2 - 1}h${wide - 10}" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".65"/><path d="M${-wide / 2 + 5} -5h${wide - 10}" stroke="#35242f" stroke-width="3" stroke-linecap="round" opacity=".16"/></g>`;
    const {$, holder} = draw(kit.stage, `<g class="t-cloud" fill="#fff" opacity=".7"><path d="M30 90q0-16 18-16 6-18 24-14 14-14 28 2 18 0 18 16t-18 14H48q-18 0-18-2Z"/><path d="M262 150q0-13 15-13 5-14 20-11 12-11 23 2 15 0 15 13t-15 11h-43q-15 0-15-2Z"/></g><g class="t-world"><path d="M-4000 384Q180 358 4400 384v3000H-4000Z" fill="#5fae7c"/><g class="t-pile"></g></g><g class="t-new"></g>`);
    const world = $('t-world'), pile = $('t-pile'), fresh = $('t-new'), mine = cat(kit.f.mine, 't-cat'), gone = hint(kit.stage, 'tap');
    kit.stage.append(mine);
    let count = 0, top = 180, x = 180, y = 0, fall = 0, wait = 0, over = false, camera = 0;
    const next = () => { fresh.innerHTML = bundle(count); fall = 0; wait = .25; };
    const ground = () => 366 - count * high;
    function drop() { if (over || fall || wait > 0) return; gone(); fall = 1; y = 66; kit.hit('whoosh', 60, {vol: .1}); }
    kit.loop((dt, time) => {
      const lift = Math.max(0, count - 5) * high;
      camera += (lift - camera) * Math.min(1, dt * 6);
      if (over) return;
      world.setAttribute('transform', `translate(0 ${camera.toFixed(1)})`);
      wait -= dt;
      if (!fall) { x = 180 + Math.sin(time * (1.7 + count * .13)) * 128; y = 66; }
      else {
        fall += dt * 1500; y += fall * dt;
        const goal = ground() + camera;
        if (y >= goal) {
          if (count && Math.abs(x - top) > wide * .72) {
            // Next to the tower: it tumbles down, and you try again.
            kit.play('miss'); fresh.firstChild.animate([{transform: 'none'}, {transform: `translate(${x > top ? 60 : -60}px, 260px) rotate(${x > top ? 120 : -120}deg)`, opacity: 0}], {duration: 500, fill: 'forwards', easing: 'ease-in'});
            kit.say('Oeps!', 'Die lag ernaast. Nog een keer.'); fall = 0; wait = .6; kit.after(520, next); y = 66; return;
          }
          top = count ? x : (top = x);
          pile.insertAdjacentHTML('beforeend', `<g transform="translate(${x.toFixed(1)} ${ground()})">${bundle(count)}</g>`);
          pile.lastChild.firstChild.animate?.([{transform: 'scale(1.12,.7)'}, {transform: 'scale(.96,1.08)', offset: .5}, {transform: 'none'}], {duration: 260});
          kit.hit('thud', 60, {vol: .3}); kit.ding(count, .2); hop(mine, 8);
          count++;
          if (count === many) return finish();
          next();
        }
      }
      fresh.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
    });
    function finish() {
      over = true; fresh.innerHTML = '';
      // Step back: what you stacked is only the top of a much higher tower.
      const tall = [...tints, ...tints, ...tints, ...tints, ...tints, ...tints].map((tint, i) => `<rect x="${top - wide / 2 + Math.sin(i * 1.7) * 9}" y="${366 - (i + 1) * high}" width="${wide}" height="${high - 2}" rx="7" fill="${tint}"/>`).join('');
      pile.innerHTML = tall;
      const size = .3, move = [{transform: `translate(0px, ${camera}px) scale(1)`}, {transform: `translate(${180 - top * size}px, ${372 - 366 * size}px) scale(${size})`}];
      world.removeAttribute('transform');
      world.animate(move, {duration: kit.calm ? 1 : 1100, fill: 'forwards', easing: 'cubic-bezier(.5,0,.2,1)'});
      mine.classList.add('high');
      kit.hit('harp', 60, {vol: .3});
      kit.after(kit.calm ? 0 : 1100, () => kit.done((metres < 10 && metres % 1 ? metres.toFixed(1).replace('.', globalThis.Language?.current === 'en' ? '.' : ',') : say(metres)) + ' meter', 'Zo hoog wordt je stapel als elk bord 10 centimeter dik is.' + (like ? ' Hoger dan ' + like + '!' : '')));
    }
    holder.addEventListener('pointerdown', drop);
    next();
  }},

  // ---------- Hold the time ----------
  {id: 'tijd', title: 'Houd de zon vast', text: 'Dan tellen we hoelang je puzzelde.', when: f => f.minutes >= 2, colors: {top: '#8fd3f7', end: '#fbe9b7', on: '#15324a'}, play(kit) {
    const {$, holder} = draw(kit.stage, `<g class="z-stars" fill="#fff">${Array.from({length: 26}, (_, i) => `<circle cx="${(i * 97 + 20) % 360}" cy="${(i * 61 + 12) % 210}" r="${1 + i % 3 * .7}"/>`).join('')}</g><g class="z-orb"><g class="z-sun"><circle r="40" fill="#ffcf4a"/><g stroke="#ffcf4a" stroke-width="9" stroke-linecap="round">${Array.from({length: 10}, (_, i) => `<path d="M0-54v-13" transform="rotate(${i * 36})"/>`).join('')}</g></g></g><g class="z-moon"><circle r="34" fill="#fff2c4"/><circle cx="-9" cy="-8" r="6" fill="#eadba4"/><circle cx="12" cy="9" r="8" fill="#eadba4"/></g><path d="M-700 330Q-250 268 180 302T1060 296v900H-700Z" fill="#6fb67a"/><path d="M-700 366Q-200 316 230 344T1060 336v900H-700Z" fill="#4f9a66"/>`);
    const mine = cat(kit.f.mine, 'z-cat'), counter = el('b', 'z-count'), gone = hint(kit.stage, 'press'), days = 3;
    counter.textContent = timeText(0);
    kit.stage.append(counter, mine);
    holder.tabIndex = 0; holder.setAttribute('role', 'button'); holder.setAttribute('aria-label', 'Houd vast');
    let held = false, share = 0, beat = 0, over = false;
    const hold = on => { held = on; if (on) gone(); holder.classList.toggle('held', on); };
    drag(holder, {down: () => hold(true), up: () => hold(false)});
    holder.onkeydown = event => { if (event.key === ' ' || event.key === 'Enter') { event.preventDefault(); hold(true); } }; holder.onkeyup = () => hold(false);
    kit.loop((dt, time) => {
      if (held && !over) share = Math.min(1, share + dt / 4.2);
      const angle = share * days * 2 * Math.PI - .5, put = (name, a) => $(name).setAttribute('transform', `translate(${(180 + Math.sin(a) * 150).toFixed(1)} ${(250 - Math.cos(a) * 150).toFixed(1)}) rotate(${(time * 14).toFixed(0)}) scale(${held ? 1.12 : 1})`);
      put('z-orb', angle); put('z-moon', angle + Math.PI);
      const dark = limit(.5 - Math.cos(angle) * .9, 0, 1);
      kit.node.style.setProperty('--dark', dark.toFixed(2)); $('z-stars').setAttribute('opacity', dark.toFixed(2));
      const eased = share * share * (3 - 2 * share);
      counter.textContent = timeText(Math.round(kit.f.minutes * eased));
      if (held && !over && Math.floor(share * 24) !== beat) { beat = Math.floor(share * 24); kit.ding(beat % 15, .12); }
      if (share >= 1 && !over) {
        over = true;
        const films = Math.round(kit.f.minutes / 120), songs = Math.max(1, Math.round(kit.f.minutes / 3));
        mood(mine, 'dozy', 0);
        kit.done(timeText(kit.f.minutes), films > 1 ? 'Dat is net zo lang als ' + films + ' films achter elkaar.' : 'Dat is net zo lang als ' + songs + ' liedjes achter elkaar.');
      }
    });
  }},

  // ---------- The sprint ----------
  {id: 'snel', title: 'Tik zo snel je kunt!', text: 'Ren naar de finish.', when: f => !!f.fastest, colors: {top: '#ffd34f', end: '#ff9f43', on: '#4a2505'}, play(kit) {
    const {$, holder} = draw(kit.stage, `<path d="M-700 250H1060v900H-700Z" fill="#7cc26b"/><g class="n-far" fill="#f7b23a">${Array.from({length: 16}, (_, i) => `<path d="M${i * 120 - 440} 250l50-${70 + i % 3 * 26} 52 ${70 + i % 3 * 26}Z"/>`).join('')}</g><path d="M-700 276H1060v82H-700Z" fill="#c96f4a"/><g class="n-tufts" stroke="#5aa652" stroke-width="5" stroke-linecap="round">${Array.from({length: 40}, (_, i) => `<path d="M${i * 70 - 400} ${396 + i * 37 % 150}l-5-13m5 13 1-17m-1 17 8-12"/>`).join('')}</g><g class="n-line" stroke="#fff" stroke-width="5" stroke-dasharray="36 26"><path d="M-900 317H1500"/></g><g class="n-end"><path d="M0 176v182" stroke="#fff" stroke-width="7"/><path d="M96 176v182" stroke="#fff" stroke-width="7"/><path d="M-6 160h108v40H-6Z" fill="#fff"/><g fill="#35242f">${Array.from({length: 18}, (_, i) => `<rect x="${-6 + (i % 9) * 12}" y="${160 + (i < 9 ? 0 : 20) + (i % 2 ? 10 : 0)}" width="12" height="10"/>`).join('')}</g></g><g class="n-wind" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="0"><path d="M20 190h70M60 226h80M10 262h60"/></g>`);
    const runner = cat(kit.f.mine, 'n-cat'), gone = hint(kit.stage, 'tap');
    kit.stage.append(runner);
    let speed = 0, place = 0, steps = 0, over = false;
    const length = 1500;
    const step = () => { if (over) return; gone(); speed = Math.min(620, speed + 88); steps++; kit.hit('wood', 64 + steps % 2 * 5 + Math.floor(speed / 90), {vol: .2}); if (!kit.calm) { const r = runner.getBoundingClientRect(); kit.burst('crumb', r.left + r.width * .2, r.bottom - 6, 3, {color: '#fff1c9', speed: 90, size: .7}); } };
    holder.parentNode.addEventListener('pointerdown', step);
    kit.loop((dt, time) => {
      speed = Math.max(over ? speed * .94 : 0, speed - dt * 260);
      place = Math.min(length + 200, place + speed * dt);
      const fast = speed / 620;
      $('n-far').setAttribute('transform', `translate(${(-place * .18).toFixed(1)} 0)`); $('n-tufts').setAttribute('transform', `translate(${(-place).toFixed(1)} 0)`); $('n-line').setAttribute('transform', `translate(${(-place).toFixed(1)} 0)`);
      $('n-end').setAttribute('transform', `translate(${(length + 150 - place).toFixed(1)} 0)`); $('n-wind').setAttribute('opacity', limit(fast - .4, 0, .8).toFixed(2)); $('n-wind').setAttribute('transform', `translate(${(-time * 600 % 120).toFixed(0)} 0)`);
      runner.style.transform = `translateY(${(-Math.abs(Math.sin(place / 34)) * 26 * Math.min(1, fast * 2)).toFixed(1)}px) rotate(${(fast * 11 + Math.sin(place / 34) * 4 * fast).toFixed(1)}deg)`;
      if (place >= length && !over) {
        over = true;
        const flash = el('i', 'yr-flash'); kit.stage.append(flash); kit.after(700, () => flash.remove());
        kit.play('cabinet'); mood(runner, 'glad', 3000);
        const {id, ms, wrong} = kit.f.fastest;
        kit.done(clockText(ms), 'Je snelste puzzel ooit: level ' + id + (wrong ? '.' : ', zonder één fout.'), {own: true});
      }
    });
  }},

  // ---------- The hardest board ----------
  {id: 'zwaar', title: 'Dit was je zwaarste puzzel', text: 'Zet de laatste katten nog één keer neer.', when: f => !!f.hardest && f.puzzles >= 3, colors: {top: '#6d4fc4', end: '#b58cf0', on: '#fff'}, play(kit) {
    const {id, ms, wrong, misses = []} = kit.f.hardest, item = kit.levelOf(id);
    if (!item) return kit.go();
    const level = setUp(item), {n, regions} = level, sleepers = level.slapers || [], own = level.solution.filter(i => !sleepers.includes(i)), open = new Set(own.filter((_, i) => i >= own.length - 3)), board = el('div', 'b-board');
    let slips = 0;
    board.style.setProperty('--n', n);
    const cells = [...regions].map((bed, i) => {
      const cell = button('b-cell'); cell.style.setProperty('--late', (i % n + Math.floor(i / n)) * 45 + 'ms');
      cell.setAttribute('aria-label', 'Rij ' + (Math.floor(i / n) + 1) + ', kolom ' + (i % n + 1));
      if (bed === '.') { cell.classList.add('hole'); cell.disabled = true; } else cell.style.setProperty('--tile', tileOf(level, bed));
      cell.onclick = () => tap(i);
      board.append(cell);
      return cell;
    });
    kit.stage.append(board);
    const put = i => { const mine = cat(kit.f.mine); cells[i].replaceChildren(mine); if (!kit.calm) mine.animate([{transform: 'translateY(-60%) scale(.4)'}, {transform: 'translateY(6%) scale(1.12,.9)', offset: .7}, {transform: 'none'}], {duration: 340}); return mine; };
    const cross = i => { const mark = el('i', 'b-cross'); mark.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>'; cells[i].replaceChildren(mark); };
    const set = [...sleepers, ...own.filter(i => !open.has(i))];
    set.forEach((i, k) => kit.after(700 + k * 130, () => { put(i); kit.hit('mew', 66 + k * 2, {vol: .08}); }));
    misses.filter(i => regions[i] !== '.' && !level.solution.includes(i)).slice(0, 5).forEach((i, k) => kit.after(800 + set.length * 130 + k * 160, () => { cross(i); kit.hit('brush', 60, {vol: .1}); }));
    const show = () => { for (const i of open) cells[i].classList.toggle('glows', slips > 0); };
    function tap(i) {
      if (cells[i].firstChild || !open.size) return;
      if (!open.has(i)) { slips++; cells[i].animate([{transform: 'none'}, {transform: 'translateX(-5px)'}, {transform: 'translateX(5px)'}, {transform: 'none'}], {duration: 240}); kit.play('miss', {vol: .6}); return show(); }
      open.delete(i); cells[i].classList.remove('glows');
      const mine = put(i); mood(mine, 'glad', 2000); kit.ding(8 - open.size * 2); kit.pop(cells[i], 'star', 10, ['#ffd34f', '#fff']);
      if (open.size) return;
      kit.after(400, () => { own.forEach((at, k) => cells[at].firstChild && hop(cells[at].firstChild, 10, k * 80)); kit.done('Level ' + id, (ms >= 60000 ? timeText(Math.round(ms / 60000)) : clockText(ms) + ' min') + (wrong ? wrong === 1 ? ' en 1 fout. En toch gehaald!' : ' en ' + wrong + ' fouten. En toch gehaald!' : ', en geen enkele fout. Knap!')); });
    }
  }},

  // ---------- Mistakes ----------
  {id: 'fouten', title: 'Tik je fouten weg', text: 'Die nemen we niet mee naar 2027.', when: f => f.wrong >= 1, colors: {top: '#e2574c', end: '#ff9a76', on: '#fff'}, play(kit) {
    const {wrong, flawless} = kit.f, many = Math.min(14, wrong), field = el('div', 'f-field'), roll = dice(wrong + 3);
    const mine = cat(kit.f.mine, 'f-cat'); kit.stage.append(mine, field);
    let left = many;
    const bits = Array.from({length: many}, (_, i) => {
      const node = button('f-cross'); node.setAttribute('aria-label', 'Fout ' + (i + 1));
      node.innerHTML = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="m13 12 22 24M35 12 13 36" stroke="#7d1620" stroke-width="13" stroke-linecap="round"/><path d="m13 12 22 24M35 12 13 36" stroke="#fff" stroke-width="7" stroke-linecap="round"/><circle cx="18" cy="21" r="3.400" fill="#7d1620"/><circle cx="30" cy="21" r="3.400" fill="#7d1620"/></svg>';
      const bit = {node, x: .12 + (i % 4 + roll() * .5) / 4 * .82, y: .1 + (Math.floor(i / 4) + roll() * .5) / Math.ceil(many / 4) * .84, vx: (roll() - .5) * .3, vy: (roll() - .5) * .3, spin: roll() * 6};
      node.onpointerdown = () => kill(bit); node.onclick = () => kill(bit);
      field.append(node);
      return bit;
    });
    function kill(bit) {
      if (bit.dead) return;
      bit.dead = true; left--;
      kit.pop(bit.node, 'shard', 10, ['#fff', '#ffd9cf']); kit.play('pop', {pitch: (many - left) % 12}); bit.node.classList.add('gone');
      for (const other of bits) if (!other.dead) { const dx = other.x - bit.x, dy = other.y - bit.y, far = Math.hypot(dx, dy) || 1; if (far < .4) { other.vx += dx / far * .25; other.vy += dy / far * .25; } }
      hop(mine, 6);
      if (!left) { mine.classList.add('proud'); mood(mine, 'glad', 4000); hop(mine, 30, 200); }
      if (!left) kit.after(300, () => kit.done(wrong === 1 ? '1 fout, en hij is weg' : say(wrong) + ' fouten, allemaal weg', flawless > 1 ? 'En ' + say(flawless) + ' puzzels haalde je helemaal zonder fout.' : 'Van fouten word je beter. Echt.'));
    }
    kit.loop((dt, time) => {
      const w = field.clientWidth, h = field.clientHeight;
      for (const bit of bits) {
        if (bit.dead) continue;
        bit.vx *= 1 - dt * .4; bit.vy *= 1 - dt * .4;
        if (Math.hypot(bit.vx, bit.vy) < .1 && !kit.calm) { bit.vx += Math.sin(time + bit.spin) * dt * .5; bit.vy += Math.cos(time * 1.3 + bit.spin) * dt * .5; }
        bit.x += bit.vx * dt; bit.y += bit.vy * dt;
        if (bit.x < .06 || bit.x > .94) { bit.vx *= -1; bit.x = limit(bit.x, .06, .94); }
        if (bit.y < .08 || bit.y > .92) { bit.vy *= -1; bit.y = limit(bit.y, .08, .92); }
        bit.node.style.transform = `translate(${(bit.x * w).toFixed(1)}px, ${(bit.y * h).toFixed(1)}px) translate(-50%,-50%) rotate(${(Math.sin(time * 2 + bit.spin) * 14).toFixed(1)}deg)`;
      }
    });
  }},

  // ---------- The group photo ----------
  {id: 'foto', title: 'Maak de groepsfoto', text: 'Wacht tot ze springen, en klik!', when: f => f.cats.length >= 1, colors: {top: '#2f9e8f', end: '#a6e3c4', on: '#06352d'}, play(kit) {
    const frame = el('div', 'p-frame'), view = el('div', 'p-view'), snap = button('p-snap'), all = kit.f.cats, group = [...all].sort((a, b) => (b.id === kit.f.mineId) - (a.id === kit.f.mineId) || rare(b) - rare(a)).slice(0, 13);
    snap.setAttribute('aria-label', 'Maak de foto');
    const rows = group.length > 8 ? [group.slice(8), group.slice(3, 8), group.slice(0, 3)] : group.length > 3 ? [group.slice(3), group.slice(0, 3)] : [group];
    const actors = rows.flatMap((row, r) => row.map((one, i) => {
      const big = [.21, .235, .28][r + 3 - rows.length], node = cat(one.file, 'p-cat'), x = (i + 1) / (row.length + 1), y = [.42, .66, .97][r + 3 - rows.length];
      Object.assign(node.style, {width: big * 100 + '%', left: x * 100 + '%', top: y * 100 + '%', zIndex: r + 1});
      view.append(node);
      return {node, file: one.file, x, y, big, phase: (i * 2.4 + r * 1.7) % 6.28, pace: 2.6 + (i * 7 + r * 3) % 5 * .22, up: 0, turn: 0};
    }));
    view.insertAdjacentHTML('afterbegin', '<svg viewBox="0 0 300 260" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d="M0 0h300v260H0Z" fill="#8fd0ee"/><circle cx="246" cy="46" r="22" fill="#ffe08a"/><path d="M0 150q70-46 150-22t150-14v146H0Z" fill="#7cc58a"/><path d="M0 196q90-30 170-12t130-10v86H0Z" fill="#5fae72"/></svg>');
    frame.append(view); kit.stage.append(frame, snap);
    let frozen = false;
    kit.loop((dt, time) => {
      if (frozen) return;
      // Now and then they all jump together: that is the moment.
      const together = Math.max(0, Math.sin(time * 1.25)) ** 6;
      for (const actor of actors) {
        const alone = Math.max(0, Math.sin(time * actor.pace + actor.phase)) ** 2 * .45;
        actor.up = kit.calm ? .4 : Math.max(alone, together * (.75 + Math.sin(actor.phase) * .2)); actor.turn = Math.sin(time * 1.9 + actor.phase) * 7 * actor.up;
        actor.node.style.transform = `translate(-50%,-100%) translateY(${(-actor.up * 46).toFixed(1)}%) rotate(${actor.turn.toFixed(1)}deg)`;
      }
    });
    snap.onclick = () => {
      if (frozen) { frozen = false; frame.classList.remove('shot'); snap.classList.remove('again'); return; }
      frozen = true;
      const high = actors.filter(({up}) => up > .4).length, flash = el('i', 'yr-flash');
      kit.play('cabinet'); kit.stage.append(flash); kit.after(700, () => flash.remove());
      kit.write({photo: actors.map(({file, x, y, big, up, turn}) => [file, +x.toFixed(3), +y.toFixed(3), big, +up.toFixed(2), +turn.toFixed(1)])});
      frame.classList.add('shot'); snap.classList.add('again');
      const text = high === actors.length ? 'Iedereen in de lucht. Perfect!' : high === 0 ? 'Allemaal keurig op de grond.' : high + ' van de ' + actors.length + ' in de lucht.', count = all.length === 1 ? '1 kat' : say(all.length) + ' katten';
      if (kit.node.classList.contains('ready')) kit.say(count, text); else kit.done(count, text + ' Tik nog eens voor een nieuwe foto.');
    };
  }},

  // ---------- Scratch ----------
  {id: 'top', title: 'Kras je top drie open', text: 'Dit zijn jouw zeldzaamste katten.', when: f => f.cats.length >= 3, colors: {top: '#c23d7a', end: '#ff9cc0', on: '#fff'}, play(kit) {
    const best = [...kit.f.cats].sort((a, b) => rare(b) - rare(a) || b.id.localeCompare(a.id)).slice(0, 3), row = el('div', 'x-row');
    let left = 3;
    [2, 0, 1].forEach(place => {
      const one = best[place], card = el('div', 'x-card x-' + (place + 1)), face = el('div', 'x-face'), foil = el('canvas', 'x-foil'), name = el('b', '', one.name), kind = el('small', '', rarityOf(one.id).label);
      card.dataset.rarity = rarityOf(one.id).key;
      const actor = cat(one.file); face.append(actor, name, kind);
      card.append(el('i', 'x-num', String(place + 1)), face, foil); row.append(card);
      const seen = new Set(); let ctx, w = 0, h = 0, last = null, open = false, sound = 0;
      kit.after(30, () => {
        w = foil.clientWidth; h = foil.clientHeight; const sharp = Math.min(2, devicePixelRatio || 1);
        foil.width = w * sharp; foil.height = h * sharp; ctx = foil.getContext('2d'); ctx.scale(sharp, sharp);
        const shine = ctx.createLinearGradient(0, 0, w, h), metal = [['#fff0b0', '#f2b938', '#ffe48a'], ['#ffffff', '#b9c2d4', '#eef2fa'], ['#ffd9b8', '#c9824e', '#f5c096']][place];
        metal.forEach((color, i) => shine.addColorStop(i / 2, color)); ctx.fillStyle = shine; ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = 'rgb(255 255 255 / .4)'; for (let i = 0; i < 26; i++) { ctx.save(); ctx.translate(i * 53 % w, i * 37 % h); ctx.rotate(i); ctx.fillRect(-7, -1.5, 14, 3); ctx.restore(); }
        ctx.fillStyle = 'rgb(60 30 20 / .5)'; ctx.font = '900 ' + Math.round(w * .5) + 'px Gabarito, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('?', w / 2, h / 2);
        ctx.globalCompositeOperation = 'destination-out'; ctx.lineCap = ctx.lineJoin = 'round'; ctx.lineWidth = Math.max(26, w * .34);
      });
      const scratch = event => {
        if (open || !ctx) return;
        const r = foil.getBoundingClientRect(), x = (event.clientX - r.left) / r.width * w, y = (event.clientY - r.top) / r.height * h;
        ctx.beginPath(); ctx.moveTo(...(last || [x - .1, y])); ctx.lineTo(x, y); ctx.stroke();
        const steps = last ? Math.ceil(Math.hypot(x - last[0], y - last[1]) / 8) : 1;
        for (let i = 1; i <= steps; i++) { const px = last ? last[0] + (x - last[0]) * i / steps : x, py = last ? last[1] + (y - last[1]) * i / steps : y; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const gx = Math.floor(px / w * 7 + a * .8), gy = Math.floor(py / h * 9 + b * .8); if (gx >= 0 && gx < 7 && gy >= 0 && gy < 9) seen.add(gx + ',' + gy); } }
        last = [x, y];
        if (performance.now() - sound > 90) { sound = performance.now(); kit.hit('brush', 70, {vol: .12}); kit.burst('confetti', event.clientX, event.clientY, 2, {color: ['#ffe08a', '#fff'], speed: 90, size: .5}); }
        if (seen.size < 40) return;
        open = true; foil.classList.add('gone'); left--;
        kit.pop(card, 'star', place ? 14 : 30, ['#ffd34f', '#fff', '#ff9cc0']); kit.ding(5 + (2 - place) * 3, .3); mood(actor, 'glad', 2600); hop(actor, 16);
        if (!left) kit.after(500, () => kit.done('Wat een gezelschap', 'Op nummer één: ' + (globalThis.Language?.t(best[0].name) || best[0].name) + '!', {}));
      };
      drag(card, {down(event) { last = null; scratch(event); }, move: scratch});
      // Without a finger: a key scratches it all at once.
      foil.tabIndex = 0; foil.setAttribute('role', 'button'); foil.setAttribute('aria-label', 'Kraslot ' + (place + 1));
      foil.onkeydown = event => { if (event.key !== 'Enter' && event.key !== ' ') return; event.preventDefault(); for (let i = 0; i < 63; i++) seen.add(i % 7 + ',' + Math.floor(i / 7)); const r = foil.getBoundingClientRect(); scratch({clientX: r.left + 5, clientY: r.top + 5}); };
    });
    kit.stage.append(row);
  }},

  // ---------- Stir ----------
  {id: 'kleur', title: 'Roer de kleur van jouw jaar', text: 'Alle vachten van je katten in één pot.', when: f => f.cats.length >= 2, colors: {top: '#33285f', end: '#6d5aa8', on: '#fff'}, play(kit) {
    const canvas = el('canvas', 'm-pot'), pot = el('div', 'm-ring'), spoon = el('i', 'm-spoon'), gone = hint(kit.stage, 'round'), {color, name} = kit.f.aura;
    const furs = [...new Set(kit.f.cats.map(({fur}) => fur))], tints = furs.length > 9 ? furs.filter((_, i) => i % Math.ceil(furs.length / 9) === 0) : furs;
    spoon.innerHTML = '<svg viewBox="0 0 60 150" aria-hidden="true"><path d="M27 60 40 6q3-7 10-3t3 10L36 66Z" fill="#b9783f"/><ellipse cx="28" cy="92" rx="21" ry="30" fill="#d99a5c" transform="rotate(12 28 92)"/><ellipse cx="27" cy="94" rx="13" ry="21" fill="#a96a34" transform="rotate(12 27 94)"/></svg>';
    pot.append(canvas, spoon); kit.stage.append(pot);
    canvas.width = canvas.height = 360; const ctx = canvas.getContext('2d'); let mixed = 0, twist = 0, spin = 0, last = null, over = false, sound = 0, x = 250, y = 120;
    drag(pot, {down(event) { last = null; stir(event); }, move: stir});
    function stir(event) {
      const r = pot.getBoundingClientRect(), px = (event.clientX - r.left) / r.width * 360, py = (event.clientY - r.top) / r.height * 360, a = Math.atan2(py - 180, px - 180);
      if (last !== null) { const step = Math.atan2(Math.sin(a - last), Math.cos(a - last)); if (Math.abs(step) < 1.2) { spin += step * 1.4; if (!over) mixed = Math.min(1, mixed + Math.abs(step) / 26); if (mixed > .06) gone(); if (performance.now() - sound > 210) { sound = performance.now(); kit.hit('bubble', 55 + mixed * 22 + Math.random() * 4, {vol: .16}); } } }
      last = a; const far = Math.min(118, Math.hypot(px - 180, py - 180)); x = 180 + Math.cos(a) * far; y = 180 + Math.sin(a) * far;
    }
    const shades = tints.map(() => '');
    kit.loop(dt => {
      spin *= 1 - dt * 2.2; twist += spin * dt * 2.6;
      const share = mixed ** 1.5, slice = Math.PI * 2 / tints.length;
      tints.forEach((tint, i) => { shades[i] = blend(tint, color, share); });
      ctx.save(); ctx.beginPath(); ctx.arc(180, 180, 178, 0, 7); ctx.clip();
      for (let ring = 180; ring > 0; ring -= 9) { const turn = twist * (1.6 - ring / 180) + Math.sin(ring / 26 + twist * .5) * .3; tints.forEach((_, i) => { ctx.fillStyle = shades[i]; ctx.beginPath(); ctx.moveTo(180, 180); ctx.arc(180, 180, ring, turn + i * slice, turn + (i + 1) * slice + .03); ctx.fill(); }); }
      const light = ctx.createRadialGradient(130, 110, 10, 180, 180, 190); light.addColorStop(0, 'rgb(255 255 255 / .34)'); light.addColorStop(.5, 'rgb(255 255 255 / 0)'); light.addColorStop(1, 'rgb(20 10 40 / .28)'); ctx.fillStyle = light; ctx.fillRect(0, 0, 360, 360); ctx.restore();
      Object.assign(spoon.style, {left: x / 3.6 + '%', top: y / 3.6 + '%'});
      if (mixed >= 1 && !over) {
        over = true; kit.node.style.setProperty('--top', blend(color, '#1a1236', .25)); kit.node.style.setProperty('--end', blend(color, '#ffffff', .3)); kit.node.classList.add('mixed');
        kit.hit('harp', 60, {vol: .3}); [0, 2, 4, 7].forEach((step, i) => kit.after(i * 90, () => kit.ding(step + 3, .22)));
        kit.pop(pot, 'spark', 26, [color, '#fff']); kit.done(name, 'Zo ziet jouw jaar eruit als het een kleur is.');
      }
    });
  }},

  // ---------- The theatre ----------
  {id: 'toneel', title: 'Trek het doek open', text: 'Jouw records in de andere spellen.', when: f => f.games.some(({value}) => value > 0), colors: {top: '#5a1026', end: '#a3223f', on: '#fff'}, play(kit) {
    const house = el('div', 'o-house'), show = el('div', 'o-show'), left = el('i', 'o-cloth l'), right = el('i', 'o-cloth r'), games = kit.f.games.filter(({value}) => value > 0), gone = hint(kit.stage, 'side');
    const tiles = games.map(({icon, name, value, unit}, i) => { const tile = el('div', 'o-game'), art = el('img'), number = el('b', '', '0'); art.src = icon; art.alt = ''; number.translate = false; tile.style.setProperty('--i', i); tile.append(art, el('span', '', name), number, el('small', '', unit)); show.append(tile); return {tile, number, value}; });
    show.style.setProperty('--many', games.length);
    house.append(show, left, right, el('i', 'o-top')); kit.stage.append(house);
    let open = 0, start = 0, base = 0, side = 1, over = false, speed = 0, held = false;
    const paint = () => { house.style.setProperty('--open', open.toFixed(3)); };
    drag(house, {down(event) { held = true; start = event.clientX; base = open; const r = house.getBoundingClientRect(); side = event.clientX < r.left + r.width / 2 ? -1 : 1; }, move(event) {
      if (over) return;
      // Pulling to either side opens it.
      open = limit(base + Math.abs(event.clientX - start) / (house.clientWidth * .42), 0, 1); if (open > .05) gone(); paint();
      if (open > .6) reveal();
    }, up() { held = false; }});
    function reveal() {
      over = true; kit.hit('whoosh', 60, {vol: .2}); kit.play('curtain', {vol: .8});
      kit.loop(dt => { speed += dt * 6; open = Math.min(1, open + speed * dt); paint(); return open < 1; });
      tiles.forEach(({tile, number, value}, i) => kit.after(250 + i * 420, () => {
        tile.classList.add('on'); kit.ding(i * 2 + 2, .26);
        const begin = performance.now(); kit.loop(() => { const t = Math.min(1, (performance.now() - begin) / (kit.calm ? 1 : 700)); number.textContent = say(value * (1 - (1 - t) ** 3)); return t < 1; });
        if (i === tiles.length - 1) kit.after(800, () => kit.done(games.length > 3 ? 'Wat een voorstelling!' : 'Applaus!', games.length === 1 ? 'Eén spel, en meteen een record.' : games.length + ' spellen, en overal een record.'));
      }));
    }
    kit.loop(dt => { if (over) return false; if (!held && open > 0) { open = Math.max(0, open - dt * .5); paint(); } });
    house.tabIndex = 0; house.setAttribute('role', 'button'); house.setAttribute('aria-label', 'Trek het doek open'); house.onkeydown = event => { if (!over && (event.key === 'Enter' || event.key === ' ')) { event.preventDefault(); reveal(); } };
  }},

  // ---------- The capybara ----------
  {id: 'capi', title: 'Kriebel je capibara', text: 'Wrijf over zijn buik.', when: f => !!f.capy, colors: {top: '#f2b277', end: '#fde3bd', on: '#4c2708'}, play(kit) {
    const {capy} = kit.f, host = el('div', 'c-pet ch-portrait'), meter = el('i', 'c-meter'), gone = hint(kit.stage, 'side'); kit.stage.append(host, meter);
    const animal = createPet(host, {calm: kit.calm}); animal.dress(capy.look); animal.outfit(capy.outfit);
    let love = 0, last = null, over = false, rest = 0, sound = 0;
    drag(kit.stage, {down(event) { last = [event.clientX, event.clientY]; }, move(event) {
      const dx = event.clientX - last[0], dy = event.clientY - last[1]; last = [event.clientX, event.clientY];
      animal.stroke(Math.sign(dx) || 1); rest = .25; animal.look?.([event.clientX, event.clientY]);
      if (over) return;
      love = Math.min(1, love + Math.hypot(dx, dy) / 1200); if (love > .05) gone(); meter.style.setProperty('--p', love);
      if (performance.now() - sound > 260) { sound = performance.now(); kit.burst('heart', event.clientX, event.clientY - 20, 2, {color: ['#ff7d92', '#ffb3c1'], speed: 70, up: 120, g: 30, sway: 24, size: .9}); kit.hit('kalimba', kit.ladder(Math.floor(love * 12)), {vol: .2}); }
      if (love < 1) return;
      over = true; animal.express('laugh', 3); animal.hop(1); kit.pop(host, 'heart', 30, ['#ff7d92', '#ffb3c1', '#fff']);
      kit.done('Beste vrienden', capy.level > 1 ? 'Samen haalden jullie level ' + capy.level + '.' : 'Jullie avontuur begint nog maar net.');
    }, up() { animal.stroke(0); animal.look?.(null); }});
    kit.loop(dt => { rest -= dt; if (rest < 0) animal.stroke(0); animal.tick(dt); });
  }},

  // ---------- What did you choose ----------
  {id: 'verhaal', title: 'Weet je het nog?', text: '', when: () => !!story?.asked.length, colors: {top: '#1f7a6b', end: '#8fd6b0', on: '#fff'}, play(kit) {
    const list = el('div', 'v-list'), {asked, pictures} = story; let turn = 0, good = 0; kit.stage.append(list);
    function ask() {
      const {key, ask: question, options} = asked[turn]; kit.say('Wat koos jij?', question); list.replaceChildren();
      const nodes = options.map(({id, label, cat: who}, i) => {
        const node = button('v-card'), picture = el('span', 'v-pic'), drawing = pictures[key]?.[id] || ways[id]; node.style.setProperty('--i', i);
        if (drawing) picture.innerHTML = drawing; else if (who && !['ik', 'maat'].includes(who)) picture.append(cat('./assets/skin-' + who + '.svg')); else picture.append(cat(kit.f.mine));
        node.append(picture, el('b', '', label)); node.onclick = () => pick(id); list.append(node); return {id, node};
      });
      let told = false;
      function pick(id) {
        if (told) return; told = true;
        const right = id === kit.f.choice[key]; if (right) good++;
        kit.play(right ? 'sparkle' : 'miss', {vol: .7}); nodes.forEach(({id: other, node}) => { node.classList.add(other === kit.f.choice[key] ? 'good' : 'gone'); });
        kit.pop(nodes.find(({id: other}) => other === kit.f.choice[key]).node, 'star', 14, ['#ffd34f', '#fff']);
        kit.after(1300, () => { turn++; if (turn < asked.length) ask(); else kit.done(good === asked.length ? 'Alles nog geweten!' : good + ' van de ' + asked.length + ' goed', 'Deze keuzes maakten jouw verhaal anders dan alle andere.'); });
      }
    }
    ask();
  }},

  // ---------- The stairs ----------
  {id: 'plek', wait: true, title: 'Spring de trap op', text: 'Tik en spring langs de andere spelers.', when: f => { const i = f.rivals?.findIndex(({name}) => name === f.name) ?? -1; return i >= 0 && i < f.rivals.length - 1; }, colors: {top: '#2d6fd0', end: '#9fd0ff', on: '#fff'}, play(kit) {
    const {rivals, name} = kit.f, me = rivals.findIndex(one => one.name === name), passed = rivals.slice(me + 1, me + 6).reverse(), stairs = el('div', 'q-stairs'), mine = cat(kit.f.mine, 'q-cat'), gone = hint(kit.stage, 'tap'), many = passed.length + 1;
    stairs.style.setProperty('--many', many + 1);
    const steps = [{name: '', from: true}, ...passed, {name: me === 0 ? '1' : '', mine: true}].map((one, i) => { const step = el('div', 'q-step'); step.style.setProperty('--i', i); if (one.name && !one.mine) { const label = el('span', '', one.name); label.translate = false; step.append(label); } if (one.mine) { step.classList.add('mine'); const place = el('span', '', String(me + 1)); place.translate = false; step.append(place); } stairs.append(step); return step; });
    kit.stage.append(stairs); stairs.append(mine);
    let at = 0, busy = false; mine.style.setProperty('--at', 0);
    kit.stage.addEventListener('pointerdown', jump);
    function jump() {
      if (busy || at >= many) return; gone(); busy = true; at++; mine.style.setProperty('--at', at); hop(mine, 34); kit.ding(at * 2, .26); kit.hit('boink', 60 + at * 3, {vol: .14});
      kit.after(330, () => {
        busy = false; steps[at].classList.add('hit'); kit.pop(steps[at], 'puff', 5); if (at < many) return;
        mood(mine, 'glad', 3000); kit.pop(mine, 'star', 26, ['#ffd34f', '#fff']);
        const above = rivals[me - 1], gap = above ? above.score - rivals[me].score : 0;
        kit.done(me === 0 ? 'Jij staat bovenaan!' : 'Plek ' + (me + 1), me === 0 ? 'Niemand had dit jaar meer punten.' : 'Nog ' + say(gap + 1) + ' punten en je springt weer een trede hoger.');
      });
    }
  }},

  // ---------- The card ----------
  {id: 'kaart', title: 'Wie ben jij?', text: 'Veeg je kaart om.', when: f => f.puzzles >= 5, colors: {top: '#1d1840', end: '#4a3a94', on: '#fff'}, play(kit) {
    const who = players[kit.f.player], card = el('div', 'd-card'), back = el('div', 'd-side d-back'), front = el('div', 'd-side d-front'), gone = hint(kit.stage, 'side');
    card.style.setProperty('--card', who.color); card.style.setProperty('--deep', who.deep);
    back.innerHTML = '<svg viewBox="0 0 96 96" aria-hidden="true"><path d="M20 26 21 9q0-4 4-2l14 12h18L71 7q4-2 4 2l1 17q8 50-28 50T20 26Z"/></svg>'; back.append(el('b', '', '?'));
    const actor = cat(kit.f.mine); front.append(el('small', '', 'Dit ben jij in 2026'), actor, el('h3', '', who.name), el('p', '', who.text), el('i', 'd-shine')); card.append(back, front); kit.stage.append(card);
    let turn = 0, base = 0, start = 0, open = false, held = false, tip = 0;
    const paint = () => { card.style.setProperty('--turn', turn.toFixed(1) + 'deg'); card.style.setProperty('--tip', tip.toFixed(1) + 'deg'); card.style.setProperty('--gleam', ((turn - 180) * 2.4 + 50).toFixed(0) + '%'); };
    drag(kit.stage, {down(event) { held = true; start = event.clientX; base = turn; }, move(event) {
      const r = card.getBoundingClientRect(); gone(); turn = open ? 180 + limit((event.clientX - r.left - r.width / 2) / r.width * 44, -26, 26) : limit(base + Math.abs(event.clientX - start) * .8, 0, 180); tip = open ? limit((r.top + r.height / 2 - event.clientY) / r.height * 26, -16, 16) : 0; paint();
      if (!open && turn > 95) flip();
    }, up() { held = false; if (!open && turn < 4) flip(); }});
    function flip() {
      open = true; kit.play('page') || kit.hit('whoosh', 60, {vol: .2}); kit.hit('harp', 67, {vol: .3});
      kit.after(420, () => { kit.pop(card, 'star', 34, [who.color, '#ffd34f', '#fff']); mood(actor, 'glad', 3000); hop(actor, 18); kit.done(who.name, 'Een van de acht soorten spelers. Beweeg de kaart maar eens.'); });
    }
    kit.loop(dt => { if (held) return; const goal = open ? 180 : 0; turn += (goal - turn) * Math.min(1, dt * 9); tip += -tip * Math.min(1, dt * 9); paint(); });
  }},

  // ---------- Counting down ----------
  {id: 'aftel', title: 'Tel af!', text: 'Prik de ballonnen van 10 naar 1.', colors: {top: '#16123a', end: '#7a3f8f', on: '#fff'}, play(kit) {
    const field = el('div', 'e-field'), spots = [[18, 20], [50, 12], [82, 22], [31, 40], [68, 41], [14, 61], [49, 60], [85, 62], [30, 82], [70, 83]].sort((a, b) => (a[0] * 31 + a[1] * 17) % 23 - (b[0] * 31 + b[1] * 17) % 23), tints = ['#ff7d92', '#ffd05a', '#7fd6a0', '#7cc6f0', '#c9a2ee']; let next = 10; kit.stage.append(field);
    const all = spots.map(([x, y], i) => { const number = 10 - i, node = button('e-ball', String(number)); node.translate = false; node.style.cssText = `left:${x}%;top:${y}%;--tint:${tints[i % 5]};--i:${i}`; const poke = () => { if (node.classList.contains('gone')) return; if (number !== next) { shake(node); node.animate([{rotate: '0deg'}, {rotate: '-9deg'}, {rotate: '9deg'}, {rotate: '0deg'}], {duration: 260}); return kit.hit('boink', 50, {vol: .15}); } pop(node, i); }; node.onpointerdown = poke; node.onclick = poke; field.append(node); return node; });
    function pop(node, i) {
      node.classList.add('gone'); kit.pop(node, 'confetti', 16, [tints[i % 5], '#fff']); kit.play('pop', {pitch: 10 - next}); kit.ding(10 - next, .28); next--; all.forEach((other, k) => other.classList.toggle('now', 10 - k === next));
      if (next) return kit.say(String(next), next > 3 ? 'Prik de ballonnen van 10 naar 1.' : 'Bijna!', true); kit.hit('bell', 50, {vol: .5}); kit.say('Nu!', ''); kit.after(900, () => kit.go());
    }
    all[0].classList.add('now');
  }},

  // ---------- Fireworks ----------
  {id: 'vuurwerk', title: 'Steek jouw vuurwerk af', text: 'Tik overal in de lucht.', colors: {top: '#080a28', end: '#33307a', on: '#fff'}, play(kit) {
    const canvas = el('canvas', 'w-sky'), row = el('div', 'w-row'), ctx = canvas.getContext('2d'), tints = [...new Set([...kit.f.cats.map(({fur}) => blend(auraOf([fur]).color, '#ffffff', .12)), '#ff7fa8', kit.f.aura.color, '#ffd34f'])], fans = kit.f.cats.slice(0, 5).map(({file}) => cat(file)); let bits = [], rockets = [], shots = 0, over = false, w = 0, h = 0; row.append(...fans); kit.stage.append(canvas, row); const gone = hint(kit.stage, 'tap');
    const size = () => { const sharp = Math.min(1.5, devicePixelRatio || 1); w = kit.node.clientWidth; h = kit.node.clientHeight; canvas.width = w * sharp; canvas.height = h * sharp; ctx.setTransform(sharp, 0, 0, sharp, 0, 0); }; size(); addEventListener('resize', size); kit.onEnd(() => removeEventListener('resize', size));
    function fire(x, y) { shots++; rockets.push({x: w / 2 + (x - w / 2) * .5, y: h, tx: x, ty: y, age: 0, color: tints[shots * 3 % tints.length], other: tints[(shots * 5 + 1) % tints.length], kind: shots % 5, step: shots}); kit.hit('whoosh', 66, {vol: .12}); }
    function blow({tx, ty, color, other, kind, step}) {
      bits.push(...burst({x: tx, y: ty, color, other, kind, count: kit.calm ? 26 : 74})); kit.play('boom', {vol: .35}) || kit.hit('drum', 50, {vol: .3}); [0, 2, 4].forEach((add, i) => kit.hit('glock', kit.ladder(step % 7 + add) + 12, {vol: .16, at: i * .06})); hop(fans[step % fans.length], 16);
      if (shots >= 9 && !over) { over = true; for (let i = 0; i < 9; i++) kit.after(300 + i * 230, () => fire(w * (.12 + (i * 37 % 76) / 100), h * (.12 + (i * 23 % 34) / 100))); kit.after(1500, () => kit.done(kit.f.night ? 'Op naar 2027!' : 'Gelukkig nieuwjaar!', 'Vader Tijd heeft nog iets voor je.', {label: 'Pak je cadeau'})); kit.node.querySelector('.yr-next').onclick = () => finish(); }
    }
    kit.node.addEventListener('pointerdown', event => { if (event.target.closest('button')) return; gone(); const r = kit.node.getBoundingClientRect(); if (shots < 60) fire(event.clientX - r.left, Math.min(event.clientY - r.top, h * .72)); });
    kit.loop(dt => {
      ctx.globalCompositeOperation = 'destination-out'; ctx.fillStyle = `rgb(0 0 0 / ${Math.min(.5, dt * 7).toFixed(3)})`; ctx.fillRect(0, 0, w, h); ctx.globalCompositeOperation = 'source-over';
      for (const r of rockets) { r.age += dt / .55; const t = Math.min(1, r.age), e = 1 - (1 - t) ** 2; ctx.fillStyle = '#ffe9b0'; ctx.beginPath(); ctx.arc(r.x + (r.tx - r.x) * e, r.y + (r.ty - r.y) * e, 3, 0, 7); ctx.fill(); if (t === 1) { r.dead = true; blow(r); } }
      rockets = rockets.filter(r => !r.dead);
      for (const b of bits) { b.age += dt; const slow = 1 - dt * b.drag; b.vx *= slow; b.vy = b.vy * slow + b.g * dt; b.x += b.vx * dt; b.y += b.vy * dt; const left = 1 - b.age / b.life; if (left <= 0) continue; ctx.globalAlpha = Math.min(1, left * 1.7) * (b.blink && Math.random() < .4 ? .2 : 1); ctx.fillStyle = b.color; ctx.beginPath(); ctx.arc(b.x, b.y, b.r * (.4 + left * .6), 0, 7); ctx.fill(); }
      ctx.globalAlpha = 1; bits = bits.filter(b => b.age < b.life);
    });
    function finish() { kit.write({seen: true}); kit.gift(() => kit.alive && kit.go()); }
  }},

  // ---------- The poster ----------
  {id: 'poster', title: 'Jouw 2026', text: '', colors: {top: '#2a1f52', end: '#7d63bd', on: '#fff'}, play(kit) {
    const {color} = kit.f.aura; kit.node.style.setProperty('--top', blend(color, '#1a1458', .86)); kit.node.style.setProperty('--end', blend(color, '#5b2f8f', .5));
    const frame = el('div', 'g-frame'), send = button('yr-next go', 'Deel je poster'), more = el('div', 'g-more'), again = button('g-link', 'Nog een keer'), close = button('g-link', 'Klaar'); let file = null;
    frame.append(el('i', 'g-wait')); kit.stage.append(frame); more.append(again, close); kit.foot.replaceChildren(send, more); kit.write({seen: true});
    again.onclick = kit.again; close.onclick = kit.close; send.onclick = () => file && share(file).then(said => { if (said) kit.say('Jouw 2026', said); });
    print(kit.f, kit.kept().photo).then(blob => { if (!kit.alive) return; file = blob; const image = el('img'); image.alt = 'Jouw poster van 2026'; image.src = URL.createObjectURL(blob); kit.onEnd(() => URL.revokeObjectURL(image.src)); frame.replaceChildren(image); if (!kit.calm) frame.animate([{transform: 'translateY(60px) rotate(-7deg) scale(.7)', opacity: 0}, {transform: 'rotate(1deg) scale(1.03)', offset: .7}, {transform: 'none'}], {duration: 620, easing: 'ease-out'}); kit.play('sparkle', {vol: .6}); kit.rain(1.2); }).catch(error => { console.error(error); send.hidden = true; frame.replaceChildren(); kit.say('Jouw 2026', 'De poster lukt op dit toestel niet.'); });
  }}
];
