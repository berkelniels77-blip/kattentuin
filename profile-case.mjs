// The cabinet with every trophy, and the one you take out of it. What is won stands there in metal; the rest is glass,
// and on your own profile it fills up with metal as you get closer. The doors open by themselves, the light goes on one
// place at a time, and now and then a cup turns round. One small WebGL canvas draws them all, one after the other.
// Without WebGL the flat drawings of trophies.mjs stand there.
import {calm} from './cat-life.mjs';
import {createSky} from './capy-fx.mjs';
import {createCups, rgb} from './trophy3d.mjs';
import {aim, doneText, tiers, trophyArt} from './trophies.mjs';
import {hit, ladder, noise} from './sound.mjs';

const TAU = Math.PI * 2, clamp = (value, low = 0, high = 1) => Math.min(high, Math.max(low, value)), out = x => 1 - (1 - clamp(x)) ** 3, smooth = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const el = (tag, className, content) => { const node = document.createElement(tag); if (className) node.className = className; if (content !== undefined) node.textContent = content; return node; };
const amount = value => (value || 0).toLocaleString(globalThis.Language?.locale || 'nl-NL');
const metals = {0: '#9fb3e6', 1: '#e2955c', 2: '#cdd8e6', 3: '#ffc83d'};

const blend = (a, b, part) => { const [x, y] = [rgb(a), rgb(b)]; return `rgb(${x.map((v, i) => Math.round((v + (y[i] - v) * part) * 255)).join(' ')})`; };

// The press: draws one cup and prints it on an ordinary canvas.
let press = null, tried = false;
function print(canvas, cup, time) {
  if (!tried) { tried = true; press = createCups(document.createElement('canvas')); }
  const wide = canvas.clientWidth, high = canvas.clientHeight, dots = Math.min(2, devicePixelRatio || 1);
  if (!press || press.lost || !wide) return false;
  if (canvas.width !== Math.round(wide * dots) || canvas.height !== Math.round(high * dots)) { canvas.width = Math.round(wide * dots); canvas.height = Math.round(high * dots); }
  press.fresh(wide, high);
  press.draw([{size: high * .97, tip: .13, ...cup}], time);
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(press.canvas, 0, 0, canvas.width, canvas.height);
  return true;
}
export const canPrint = () => { if (!tried) { tried = true; press = createCups(document.createElement('canvas')); } return !!press; };
// How far you are with a step, from 0 to 1. A drop shows as soon as you have begun.
const part = (trophy, tier, have, facts) => tier <= have ? 1 : !facts || trophy.special ? 0 : Math.min(.97, (Number(trophy.value(facts)) || 0) / trophy.steps[tier - 1]);

export function createCase(root, {pick}) {
  const list = root.querySelector('.case-shelves');
  let places = [], frame = 0, timer = 0, opened = false;
  const inView = new Set();
  const watcher = new IntersectionObserver(entries => {
    let i = 0;
    for (const entry of entries) {
      const place = places.find(one => one.item === entry.target);
      if (!place) continue;
      if (!entry.isIntersecting) { inView.delete(place); continue; }
      inView.add(place);
      if (opened && place.begins === null) enter(place, i++ * .07);
    }
    go();
  }, {rootMargin: '-6px'});

  // got: {id: tier}. facts: only of yourself.
  function fill(trophies, got, facts) {
    stop();
    places = trophies.map(trophy => {
      const tier = got[trophy.id] || 0, next = aim(trophy, tier, facts), item = el('li', 'spot'), tile = el('button', 'cup-tile'), canvas = el('canvas');
      const state = tier ? tiers[tier].name : facts && next?.step ? amount(next.value) + '/' + amount(next.step) : 'Nog niet';
      tile.type = 'button';
      item.dataset.tier = tier;
      canvas.setAttribute('aria-hidden', 'true');
      tile.append(canPrint() ? canvas : trophyArt(trophy.id, tier), el('strong', '', trophy.name), el('small', '', state));
      const place = {trophy, tier, item, canvas, full: part(trophy, tier || (trophy.special ? 3 : 1), tier, facts), begins: null, whirl: null, still: false};
      tile.onclick = () => pick(place, canvas.getBoundingClientRect());
      item.append(tile);
      return place;
    });
    list.replaceChildren(...places.map(place => place.item));
    for (const place of places) watcher.observe(place.item);
  }
  function enter(place, wait) {
    place.begins = performance.now() / 1000 + wait;
    place.still = false;
    place.item.style.setProperty('--wait', wait + 's');
    place.item.classList.add('lit');
    if (!calm() && wait < .5) hit('block', 60, {vol: .05, at: wait + .04});
  }
  function draw(place, time) {
    const age = calm() ? 9 : place.begins === null ? -1 : time - place.begins;
    if (age < 0) return true;
    const come = out(age / 1.1), whirl = place.whirl === null ? 1 : smooth((time - place.whirl) / 1.25), pour = smooth((age - .45) / 1.3);
    print(place.canvas, {id: place.trophy.id, tier: place.tier || (place.trophy.special ? 3 : 1), fill: place.full < 1 ? place.full * pour : 1, turn: -(1 - come) * 7 + whirl * TAU, y: -(1 - come) * 26, stretch: 1 + (1 - come) * .08, alpha: clamp(age * 5)}, time);
    return age < 1.8 || whirl < 1;
  }
  function tick() {
    frame = 0;
    const time = performance.now() / 1000;
    let busy = false;
    for (const place of places) {
      if (!inView.has(place) || place.still) continue;
      if (draw(place, time)) busy = true; else place.still = place.begins !== null;
    }
    if (busy) frame = requestAnimationFrame(tick);
  }
  const go = () => { if (!frame && opened) frame = requestAnimationFrame(tick); };
  // Now and then one of them turns round.
  function idle() {
    timer = setTimeout(() => {
      const ready = [...inView].filter(place => place.still && (place.tier || place.full > .02));
      if (ready.length && !document.hidden && !document.querySelector('#trophy-dialog[open]')) turn(ready[Math.floor(Math.random() * ready.length)]);
      idle();
    }, 1300 + Math.random() * 1700);
  }
  function turn(place) { place.whirl = performance.now() / 1000; place.still = false; go(); }
  function open(quick) {
    if (opened) return;
    opened = true;
    root.classList.add('open');
    if (!calm()) { noise({dur: .5, vol: .05, freq: 300, to: 900, q: .7}); hit('wood', 55, {vol: .12}); hit('wood', 50, {vol: .1, at: .1}); }
    let i = 0;
    for (const place of places) if (inView.has(place) && place.begins === null) enter(place, (quick ? .1 : .34) + i++ * .08);
    if (!calm()) idle();
    go();
  }
  function stop() {
    cancelAnimationFrame(frame); clearTimeout(timer);
    frame = 0; opened = false;
    inView.clear();
    watcher.disconnect();
    root.classList.remove('open');
  }
  // On another width every cup is printed again.
  new ResizeObserver(() => { for (const place of places) place.still = false; go(); }).observe(list);
  return {fill, open, stop};
}

// ---------- In your hand ----------
// A cup, large, that you turn with your finger. Below it the three steps: tap one to see what it looks like.
export function createHand({feedback, opened, closed}) {
  const dialog = document.getElementById('trophy-dialog'), stage = dialog.querySelector('.hand-stage'), canvas = stage.querySelector('canvas'), steps = dialog.querySelector('.hand-steps'), text = document.getElementById('trophy-text'), more = document.getElementById('trophy-more');
  let cups = null, sky = null, now = null, frame = 0, last = 0, clock = 0, hold = null, from = null, small = [];
  const spin = {turn: 0, tip: .16, way: 0, dive: 0, glow: 0, flip: null}, slosh = {at: [0, 0], way: [0, 0], before: [0, .16]};

  function view(tier, first) {
    const {trophy, have, facts, theirs, mine} = now, done = tier <= have, step = trophy.special ? null : trophy.steps[tier - 1], value = facts && step ? Math.min(step, Math.floor(Number(trophy.value(facts)) || 0)) : 0;
    now.tier = tier;
    const color = metals[done ? tier : 0];
    dialog.style.setProperty('--metal', color); dialog.style.setProperty('--metal-room', blend(color, '#1a1030', .58));
    text.textContent = trophy.special ? trophy.help : doneText(trophy, tier);
    more.replaceChildren(...(done ? [el('b', 'done', 'Gehaald')] : facts && step ? [bar(value, step)] : [el('b', '', 'Nog niet gehaald')]));
    if (theirs) more.append(el('span', '', mine ? 'Jij hebt ' + tiers[mine].name.toLowerCase() : 'Jij hebt hem nog niet'));
    for (const one of small) one.button.setAttribute('aria-pressed', String(one.tier === tier));
    const cup = {tier, fill: part(trophy, tier, have, facts)};
    if (first || calm()) Object.assign(now, {cup, pour: first ? clock : clock - 9});
    else spin.flip = {at: clock, cup};
    if (calm()) paint();
  }
  function bar(value, step) {
    const row = el('span', 'trophy-bar'), track = el('i');
    track.style.setProperty('--p', Math.max(.02, value / step));
    row.append(track, el('b', '', amount(value) + ' van ' + amount(step)));
    return row;
  }
  // place: where the cup comes from, on the screen. theirs: it belongs to somebody else, mine is what you have of it.
  function show({trophy, have = 0, facts, theirs = false, mine = 0, place}) {
    if (!cups && canPrint()) cups = createCups(canvas, {color: '#8fa6e8'});
    sky ||= createSky(dialog, 150);
    now = {trophy, have, facts, theirs, mine, tier: 0, cup: null, pour: 0};
    from = place;
    document.getElementById('trophy-name').textContent = trophy.name;
    stage.querySelector('.trophy-art')?.remove();
    if (!cups) stage.append(trophyArt(trophy.id, have));
    small = trophy.special ? [] : [1, 2, 3].map(tier => {
      const button = el('button', 'hand-step'), picture = el('canvas'), item = el('li');
      button.type = 'button';
      picture.setAttribute('aria-hidden', 'true');
      button.append(canPrint() ? picture : trophyArt(trophy.id, tier <= have ? tier : 0), el('strong', '', tiers[tier].name), el('small', '', amount(trophy.steps[tier - 1])));
      button.onclick = () => { if (now.tier === tier) return; hit('box', ladder(tier * 2), {vol: .16}); view(tier); };
      item.append(button);
      return {tier, button, picture, item};
    });
    steps.replaceChildren(...small.map(one => one.item));
    steps.hidden = !small.length;
    Object.assign(spin, {turn: calm() ? 0 : -5.5, tip: .16, way: calm() ? 0 : 7, dive: 0, glow: 0, flip: null}); Object.assign(slosh, {at: [0, 0], way: [0, 0], before: [spin.turn, .16]});
    view(have || (trophy.special ? 3 : 1), true);
    if (!dialog.open) { dialog.showModal(); opened?.(); }
    for (const {tier, picture} of small) print(picture, {id: trophy.id, tier, fill: part(trophy, tier, have, facts), turn: .15}, 1);
    // It comes from its place in the cabinet or from beside the cat.
    if (from && !calm()) stage.animate([{transform: way(from)}, {transform: 'none'}], {duration: 620, easing: 'cubic-bezier(.2,.8,.25,1.12)'});
    hit('whoosh', 60, {vol: .14}); hit('box', ladder(have + 4), {vol: .16, at: .22});
    if (have) setTimeout(() => shine(9), 480);
    paint();
    go();
  }
  const way = ({x, y, size}) => { const box = stage.getBoundingClientRect(); return `translate(${x - box.left - box.width / 2}px,${y - box.top - box.height / 2}px) scale(${size / (box.height * .8)})`; };
  function paint() {
    if (!cups || !now) return;
    const w = canvas.clientWidth, h = canvas.clientHeight, {cup, pour, trophy} = now;
    if (!w || !cups.fresh(w, h)) return;
    const turned = spin.flip ? smooth((clock - spin.flip.at) / .7) * TAU : 0;
    cups.draw([{id: trophy.id, tier: cup.tier, fill: cup.fill < 1 ? cup.fill * (calm() ? 1 : smooth((clock - pour - .25) / 1.3)) : 1, turn: spin.turn + turned, tip: spin.tip, size: h * .8, rest: .16, slosh: slosh.at, y: h * .015 + Math.sin(clock * 1.6) * 4, glow: spin.glow, sway: Math.sin(clock * .7) * .12}], clock);
  }
  function tick(time) {
    frame = 0;
    if (!dialog.open) return;
    const step = Math.min(.05, (time - last) / 1000 || .016);
    last = time; clock += step;
    if (spin.flip) {
      const age = (clock - spin.flip.at) / .7;
      if (age > .5 && spin.flip.cup) { Object.assign(now, {cup: spin.flip.cup, pour: clock - .1}); spin.flip.cup = null; if (now.cup.fill >= 1) shine(7); }
      if (age >= 1) spin.flip = null;
    }
    if (!hold) {
      // It turns on by itself, slows down, and then shows you its front (or its back: there is a sign on both sides).
      spin.way *= Math.exp(-step * 1.5); spin.dive *= Math.exp(-step * 3);
      spin.turn += spin.way * step; spin.tip = clamp(spin.tip + spin.dive * step, -.45, .8);
      const calmness = clamp(1 - Math.abs(spin.way) / 1.6), goal = Math.round(spin.turn / Math.PI) * Math.PI + Math.sin(clock * .75) * .42;
      spin.turn += (goal - spin.turn) * step * 2.4 * calmness * calmness;
      spin.tip += (.16 + Math.sin(clock * .9) * .05 - spin.tip) * step * 1.6;
    }
    spin.glow *= Math.exp(-step * 3.2);
    // What is in the cup lags behind when you turn it, and swings on for a while.
    [spin.turn, spin.tip].forEach((value, i) => {
      const push = clamp((value - slosh.before[i]) / step, -9, 9) * (i ? .5 : .16);
      slosh.before[i] = value;
      slosh.way[i] += (-slosh.at[i] * 90 - slosh.way[i] * 3.4 + push * 9) * step;
      slosh.at[i] = clamp(slosh.at[i] + slosh.way[i] * step, -.4, .4);
    });
    paint();
    frame = requestAnimationFrame(tick);
  }
  const go = () => { if (!frame && !calm()) { last = performance.now(); frame = requestAnimationFrame(tick); } };
  function shine(count) {
    if (calm() || !dialog.open) return;
    const box = canvas.getBoundingClientRect();
    for (let i = 0; i < count; i++) sky.fx.add({kind: 'spark', x: box.left + box.width * (.2 + Math.random() * .6), y: box.top + box.height * (.12 + Math.random() * .55), age: -Math.random() * .5, life: .7, size: .6 + Math.random() * .9, spin: 1.5, grow: -.4, color: '#fff'});
    sky.wake();
  }
  function ring() {
    // A tap on metal sounds like metal, on glass like glass.
    const full = now.cup.fill >= 1;
    feedback('tap');
    hit(full ? 'bell' : 'box', full ? [0, 67, 72, 76][now.cup.tier] : 88, {vol: full ? .26 : .16});
    if (full) hit('bell', [0, 74, 79, 83][now.cup.tier], {vol: .08, at: .015});
    spin.glow = full ? 1.1 : .3;
    spin.way += (Math.random() < .5 ? -1 : 1) * 2.2;
    shine(full ? 8 : 3);
  }
  canvas.addEventListener('pointerdown', event => { if (!event.isPrimary) return; hold = {id: event.pointerId, x: event.clientX, y: event.clientY, far: 0, at: event.timeStamp}; try { canvas.setPointerCapture(event.pointerId); } catch {} });
  canvas.addEventListener('pointermove', event => {
    if (hold?.id !== event.pointerId) return;
    const dx = event.clientX - hold.x, dy = event.clientY - hold.y, time = Math.max(4, event.timeStamp - hold.at) / 1000;
    hold.far += Math.abs(dx) + Math.abs(dy);
    spin.turn += dx * .0125; spin.tip = clamp(spin.tip + dy * .008, -.45, .8);
    spin.way += (clamp(dx * .0125 / time, -16, 16) - spin.way) * .45; spin.dive += (clamp(dy * .008 / time, -4, 4) - spin.dive) * .45;
    Object.assign(hold, {x: event.clientX, y: event.clientY, at: event.timeStamp});
    if (calm()) paint();
  });
  const release = event => {
    if (hold?.id !== event.pointerId) return;
    const {far, at} = hold;
    hold = null;
    if (event.type === 'pointerup' && far < 8) return ring();
    if (event.timeStamp - at > 90 || calm()) spin.way = spin.dive = 0;
  };
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);
  // Back to its place.
  function leave() {
    if (dialog.dataset.leaves) return;
    if (!from || calm()) return dialog.close();
    dialog.dataset.leaves = '1';
    dialog.classList.add('leaves');
    hit('whoosh', 60, {vol: .1});
    stage.animate([{transform: 'none'}, {transform: way(from)}], {duration: 260, easing: 'cubic-bezier(.5,0,.8,.5)', fill: 'forwards'}).finished.catch(() => {}).then(move => { dialog.close(); move?.cancel(); });
  }
  dialog.addEventListener('cancel', event => { event.preventDefault(); leave(); });
  dialog.addEventListener('close', () => { closed?.(); delete dialog.dataset.leaves; dialog.classList.remove('leaves'); cancelAnimationFrame(frame); frame = 0; hold = null; });
  dialog.addEventListener('click', event => { if (event.target.closest('.close') || !event.target.closest('button, canvas, .hand-words')) { event.preventDefault(); leave(); } });
  new ResizeObserver(() => { if (dialog.open) { paint(); for (const {tier, picture} of small) print(picture, {id: now.trophy.id, tier, fill: part(now.trophy, tier, now.have, now.facts), turn: .15}, 1); } }).observe(dialog);
  return {show};
}

// ---------- A new one ----------
// For the screen when you win a trophy (unlock.mjs): a glass cup into which the metal is poured, and then it turns round.
export function winCup(id, tier) {
  if (!canPrint()) return trophyArt(id, tier);
  const canvas = el('canvas', 'win-cup'), born = performance.now();
  canvas.setAttribute('aria-hidden', 'true');
  let seen = false, rang = false;
  const step = () => {
    if (canvas.isConnected) seen = true; else if (seen || performance.now() - born > 60000) return;
    const time = performance.now() / 1000;
    if (seen && canvas.start === undefined) canvas.start = time;
    const age = calm() ? 9 : time - (canvas.start ?? time), full = smooth((age - .45) / 1.05);
    if (canvas.isConnected) print(canvas, {id, tier, size: canvas.clientHeight * .86, fill: full >= .995 ? 1 : full * .97, turn: -.3 + out((age - 1.45) / 1.7) * (TAU + .3) + Math.sin(Math.max(0, age - 3.2) * .8) * .4, glow: age > 1.45 ? Math.exp(-(age - 1.45) * 3) * 1.2 : 0, stretch: 1 + .07 * Math.exp(-Math.max(0, age - 1.45) * 5) * Math.sin(Math.max(0, age - 1.45) * 16)}, time);
    if (!rang && age > .45 && age < 3) { rang = true; for (let i = 0; i < 6; i++) hit('box', ladder(i), {vol: .06 + i * .012, at: i * .15}); hit('bell', ladder(5 + tier), {vol: .24, at: 1}); }
    if (!calm() || !seen) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
  return canvas;
}
