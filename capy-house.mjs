// The capybara house on the screen: four rooms next to each other, the living capybara in the middle, your things that
// all do something, and everything you do with your finger: stroking, feeding, washing, throwing a ball, moving things.
// It shows what capy.js gives it (show) and tells what happened (act); it saves nothing itself.
//
// Measures are those of capy-rooms.mjs: a room is 400 wide, y = 0 is where the wall meets the floor.
import {icons} from './capy-art.mjs';
import {createDark, createFx} from './capy-fx.mjs';
import {factsOf, inside, isBedtime, isWinter, lightAt, plainId, rooms, sparkles, zoneOf} from './capy-items.mjs';
import {createPet} from './capy-pet.mjs';
import {drawRoom} from './capy-rooms.mjs';
import {beatsPerSecond, music, sounds} from './capy-sound.mjs';
import {thingArt, things} from './capy-things.mjs';

const order = Object.keys(rooms);
const petSize = 240, feet = {living: 100, kitchen: 100, bath: 112, bedroom: 84};
const roomLamp = {living: [236, -318, 250], kitchen: [200, -284, 250], bath: [59, -200, 230], bedroom: [26, -112, 190]};
const glassAt = {living: [104, -205], kitchen: [90, -205], bath: [318, -250], bedroom: [200, -290]};
// Things that belong to the room itself and also do something: [what, x, y, width, height, name].
const fixtures = {
  living: [['lamp', 182, -372, 108, 62, 'Lamp'], ['cat', 262, -270, 78, 88, 'Schilderij van je kat']],
  kitchen: [['lamp', 154, -344, 92, 66, 'Lamp'], ['fridge', 334, -200, 66, 206, 'Koelkast']],
  bath: [['shower', 136, -320, 128, 60, 'Douche'], ['mirror', 12, -262, 94, 122, 'Spiegel']],
  bedroom: [['bedlamp', -8, -142, 72, 82, 'Nachtlampje'], ['alarm', 340, -122, 60, 60, 'Wekker']]
};
const stories = [
  'Capibara’s zijn de grootste knaagdieren ter wereld.', 'Een capibara kan wel vijf minuten onder water blijven.', 'Tussen hun tenen zitten vliezen. Daarom zwemmen ze zo goed.',
  'Hun tanden groeien hun hele leven door.', 'Ze wonen het liefst in een groep van tien tot twintig.', 'Vogels zitten graag op hun rug.',
  'In Japan zitten capibara’s ’s winters in een warm bad met citrusvruchten.', 'Capibara’s fluiten, klikken en spinnen als ze praten.', 'Een capibara kan net zo zwaar worden als een mens.', 'Een capibara van een week oud eet al gras.'
];
const crumbs = {berry: ['#6b7be0', '#8a5cc4'], wortel: ['#f58d33', '#ffb765'], mais: ['#ffd34f', '#fff0a0'], melon: ['#ff6b6b', '#4c9e5c'], taartje: ['#ffb3c7', '#fbd9b0'], mandarijn: ['#f7953c', '#ffc56b'], water: ['#8fd3f0'], juice: ['#ffd05a']};
const wait = seconds => new Promise(done => setTimeout(done, seconds * 1000));
const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
// Calls `done` when the finger that `node` holds on to lets go.
const onRelease = (node, done) => {
  const end = event => { if (event.target !== node) return; node.removeEventListener('lostpointercapture', end); done(); };
  node.addEventListener('lostpointercapture', end);
};
const el = (tag, name, text) => { const node = document.createElement(tag); if (name) node.className = name; if (text) node.textContent = text; return node; };

export function createHouse(scene, act) {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  scene.innerHTML = `<div class="ch-world ch-behind"></div><div class="ch-spot"><div class="ch-pet"></div><button class="ch-touch" type="button"></button></div><div class="ch-world ch-before"></div>
    <canvas class="ch-dark" aria-hidden="true"></canvas><div class="ch-show" aria-hidden="true"></div><div class="ch-air" aria-hidden="true"></div><canvas class="ch-fx" aria-hidden="true"></canvas><p class="ch-bubble" role="status"></p>`;
  const q = name => scene.querySelector('.' + name), behind = q('ch-behind'), before = q('ch-before'), spot = q('ch-spot'), touch = q('ch-touch'), air = q('ch-air'), bubble = q('ch-bubble'), lights = q('ch-show');
  const animal = createPet(q('ch-pet'), {calm: motion.matches}), fx = createFx(q('ch-fx')), dark = createDark(q('ch-dark'));
  motion.addEventListener('change', () => animal.calm(motion.matches));
  touch.setAttribute('aria-label', 'Aai je capibara');

  let view = null, room = 'living', place = 0, unit = 1, width = 1, height = 1, floorLine = 204, running = false, frameId = 0, last = 0, editing = false, chosen = null, game = null;
  const built = {}, nodes = new Map(), helpers = new Set();

  // ---------- Measuring ----------
  const at = (x, y) => [x * unit, height - (floorLine - y) * unit];
  function local(x, y) { const box = scene.getBoundingClientRect(); return [x - box.left, y - box.top]; }
  const part = name => local(...animal.point(name));
  function middle(node) { const box = node.getBoundingClientRect(); return local(box.left + box.width / 2, box.top + box.height / 2); }
  new ResizeObserver(() => {
    if (!scene.clientWidth) return;
    width = scene.clientWidth; height = scene.clientHeight; unit = width / 400;
    // On a low screen, or above a sheet, the floor gives way first, so its head and its hat stay in sight.
    floorLine = Math.round(clamp((height - 66) / unit - 178, 84, 204));
    scene.style.setProperty('--floor', floorLine);
    fx.resize(width, height);
    ball.draw();
    lighting();
  }).observe(scene);

  // ---------- Rooms ----------
  function build(id) {
    if (built[id]) return built[id];
    const make = world => { const node = el('div', 'ch-room'); node.dataset.room = id; node.hidden = true; world.append(node); return node; };
    const made = built[id] = {back: make(behind), front: make(before), paper: ''};
    for (const [what, x, y, w, h, name] of fixtures[id]) {
      const button = el('button', 'ch-fixture');
      button.type = 'button';
      button.dataset.what = what;
      button.setAttribute('aria-label', name);
      button.style.cssText = `--x:${x};--y:${y};--w:${w};--h:${h}`;
      button.onclick = () => { if (!editing && !game) fixture(what, button); };
      made.back.append(button);
    }
    return made;
  }
  function paper(id) {
    const made = build(id), wall = view.look.wall[id], floor = view.look.floor[id], key = wall + ' ' + floor;
    if (made.paper !== key) {
      const art = drawRoom(id, wall, floor);
      for (const old of made.back.querySelectorAll(':scope > svg')) old.remove();
      made.back.insertAdjacentHTML('afterbegin', art.back + art.live);
      if (!made.paper) made.front.insertAdjacentHTML('afterbegin', art.front);
      made.paper = key;
    }
    const portrait = made.back.querySelector('.ch-cat');
    if (portrait && portrait.getAttribute('href') !== view.cat) portrait.setAttribute('href', view.cat);
  }
  function reveal(id, step) {
    paper(id);
    for (const node of [built[id].back, built[id].front]) { node.hidden = false; node.style.left = (place + step) * 100 + '%'; }
    for (const [key, node] of nodes) if (view.placed[key]?.room === id) node.hidden = false;
  }
  function tidy() { for (const id of order) if (id !== room && built[id]) built[id].back.hidden = built[id].front.hidden = true; }
  const shift = (extra = 0) => { behind.style.transform = before.style.transform = `translateX(calc(${-place * 100}% + ${extra.toFixed(1)}px))`; };
  // The room you left stays until it is really out of sight; the timer is only for when nothing moves.
  let tidying;
  const tidyLater = () => { clearTimeout(tidying); tidying = setTimeout(tidy, 1500); };
  behind.addEventListener('transitionend', event => { if (event.target === behind) { clearTimeout(tidying); tidy(); } });
  function go(next, step) {
    if (next === room && built[room]?.paper) return;
    const from = room, first = !built[from]?.paper;
    step ||= Math.sign(order.indexOf(next) - order.indexOf(from)) || 1;
    room = next;
    scene.dataset.room = next;
    if (first) { reveal(next, 0); shift(); }
    else {
      reveal(next, step);
      void behind.offsetWidth;
      place += step;
      shift();
      animal.hop(.55); animal.bump(-step, .5);
      sounds.whoosh();
      say('');
      tidyLater();
    }
    spot.style.setProperty('--feet', feet[next]);
    sitOrLeave();
    lighting();
    if (ball.node) ball.rest();
  }
  // Asleep it lies in bed; the other rooms are empty then.
  const sleepsHere = () => view.asleep && room === 'bedroom', isAway = () => view.asleep && room !== 'bedroom';
  function sitOrLeave() { spot.hidden = isAway(); }

  // ---------- Light ----------
  function lighting() {
    if (!view || height < 2) return;
    const now = new Date(), outside = lightAt(now), shiners = Object.entries(view.placed).filter(([id, where]) => where.room === room && ['sterrenlamp', 'melkweglamp', 'discobal'].includes(plainId(id)));
    // A room where nothing can switch the light on again is never left in the dark.
    const out = sleepsHere() || Boolean(view.dark[room]) && (shiners.length > 0 || fixtures[room][0][0] === 'lamp');
    scene.dataset.light = outside;
    scene.dataset.winter = String(isWinter(now) || ['kerst', 'oudjaar'].includes(document.documentElement.dataset.seasonMood));
    scene.classList.toggle('lampoff', out);
    const strength = sleepsHere() ? .64 : out ? .54 : {night: .1, evening: .05}[outside] || 0, list = [];
    const spotlight = (x, y, reach, color, power) => { const [px, py] = at(x, y); list.push({x: px / width, y: py / height, reach: reach * unit / width, color, power}); };
    if (!out) spotlight(...roomLamp[room], '#ffd89a');
    // Enough light left to see its face.
    else if (!view.asleep) spotlight(204, feet[room] - 110, 190, '#cbbcff', .5);
    spotlight(...glassAt[room], outside === 'night' ? 74 : 150, outside === 'night' ? '#9fb4ff' : '#cfe6ff');
    for (const [id, where] of Object.entries(view.placed)) {
      const plain = plainId(id), shine = things[plain]?.light;
      if (where.room !== room || !factsOf(id).lamp || view.off[id] || !shine) continue;
      spotlight(where.x + shine[0], where.y + shine[1], shine[2], shine[3]);
    }
    dark(height / width, strength, list);
    projector(out ? shiners.filter(([id]) => !view.off[id]).map(([id]) => plainId(id)) : []);
  }
  // Stars or disco lights that go over the walls while the lamp is off.
  let shown = '';
  function projector(kinds) {
    if (shown === kinds.join()) return;
    shown = kinds.join();
    lights.replaceChildren(...kinds.flatMap((kind, k) => Array.from({length: kind === 'discobal' ? 16 : 28}, (_, n) => {
      const light = el('i', kind), i = n + k * 7;
      light.style.cssText = `left:${(i * 37 + 11) % 100}%;top:${(i * 53 + 7) % 78}%;--s:${(.6 + i % 4 * .3).toFixed(1)};--d:${(-i * .73).toFixed(2)}s;--c:${['#ff8fb8', '#ffe07a', '#8fe0ff', '#b9ff9a', '#d2a6ff'][i % 5]}`;
      return light;
    })));
  }

  // ---------- Your things ----------
  function thingNode(item) {
    const plain = plainId(item.id), box = things[plain]?.box || [-30, -58, 60, 62], node = el('button', 'ch-thing');
    node.type = 'button';
    node.dataset.thing = plain;
    node.dataset.zone = zoneOf(item);
    node.setAttribute('aria-label', item.label);
    if (things[plain]) node.innerHTML = thingArt(plain);
    else {
      node.innerHTML = '<svg viewBox="-30 -58 60 62" aria-hidden="true"><text y="-8" text-anchor="middle" font-size="46"></text></svg>';
      node.querySelector('text').textContent = item.icon;
    }
    node.style.cssText = `--bx:${box[0]};--by:${box[1]};--w:${box[2]};--h:${box[3]};transform-origin:${(-box[0] / box[2] * 100).toFixed(1)}% ${(-box[1] / box[3] * 100).toFixed(1)}%`;
    node.onclick = () => { if (!editing && !game) trick(item.id); };
    node.onpointerdown = event => { if (editing) drag(event, item, node); };
    return node;
  }
  function putNode(node, item, where) {
    const zone = zoneOf(item), front = zone === 'tub' || zone === 'floor' && where.y > feet[where.room] + 4, home = build(where.room)[front ? 'front' : 'back'];
    if (node.parentNode !== home) home.append(node);
    node.style.setProperty('--x', where.x);
    node.style.setProperty('--y', where.y);
    node.style.zIndex = zone === 'mat' ? 1 : zone === 'wall' ? 2 : zone === 'bed' ? 4 : zone === 'hang' ? 6 : zone === 'tub' ? 3 : 10 + Math.max(0, Math.round(where.y));
  }
  let held = null;
  function syncThings() {
    for (const [id, node] of nodes) if (!view.placed[id]) { node.remove(); nodes.delete(id); }
    for (const [id, where] of Object.entries(view.placed)) {
      const item = view.items.get(id);
      if (!item) continue;
      let node = nodes.get(id);
      if (!node) {
        nodes.set(id, node = thingNode(item));
        if (view.dropped === id && !motion.matches) node.classList.add('ch-drop');
      }
      if (held !== id) putNode(node, item, where);
      node.classList.toggle('off', Boolean(view.off[id]));
      node.classList.toggle('ch-try', view.trying === id);
      node.classList.toggle('chosen', editing && chosen === id);
      const waiting = Boolean(view.ready?.has(id)), mark = node.querySelector('.ch-gift');
      if (waiting && !mark) { const gift = el('span', 'ch-gift'); gift.innerHTML = icons.gift; node.append(gift); }
      else if (!waiting) mark?.remove();
    }
    tellTime();
  }
  function tellTime() {
    const now = new Date();
    for (const node of nodes.values()) {
      if (!['doemsdagklok', 'staande-klok'].includes(node.dataset.thing)) continue;
      node.querySelector('.ch-hour').style.transform = `rotate(${now.getHours() % 12 * 30 + now.getMinutes() / 2}deg)`;
      node.querySelector('.ch-minute').style.transform = `rotate(${now.getMinutes() * 6}deg)`;
    }
  }
  // Moving things around while you decorate.
  function drag(event, item, node) {
    if (event.button) return;
    event.preventDefault();
    const start = [event.clientX, event.clientY], from = {...view.placed[item.id]};
    let where = from, moved = false;
    held = chosen = item.id;
    node.setPointerCapture(event.pointerId);
    node.classList.add('held');
    act.choose(item.id);
    const move = step => {
      const dx = (step.clientX - start[0]) / unit, dy = (step.clientY - start[1]) / unit;
      if (Math.hypot(dx, dy) > 4) moved = true;
      const [x, y] = inside(item, from.x + dx, from.y + dy);
      where = {...from, x, y};
      putNode(node, item, where);
      animal.look([step.clientX, step.clientY]);
    };
    const stop = () => {
      node.removeEventListener('pointermove', move);
      node.classList.remove('held');
      held = null;
      animal.look(null);
      if (moved && view.placed[item.id]) { sounds.thud(); act.move(item.id, where); }
    };
    node.addEventListener('pointermove', move);
    onRelease(node, stop);
  }

  // ---------- What everything does when you tap it ----------
  const play = (node, frames, ms) => motion.matches ? null : node.animate(frames, {duration: ms, easing: 'ease-in-out'});
  const swing = node => play(node, ['none', 'rotate(13deg)', 'rotate(-10deg)', 'rotate(6deg)', 'rotate(-3deg)', 'none'].map(transform => ({transform})), 1500);
  const squish = node => play(node, ['none', 'scale(1.14,.82)', 'scale(.92,1.1)', 'scale(1.03,.97)', 'none'].map(transform => ({transform})), 460);
  const shake = node => play(node, ['none', 'rotate(-6deg)', 'rotate(6deg)', 'rotate(-5deg)', 'rotate(4deg)', 'none'].map(transform => ({transform})), 480);
  const burst = (...all) => { if (!motion.matches) fx.burst(...all); };
  const pour = (...all) => motion.matches ? () => {} : fx.pour(...all);
  // Out of the room on one side and in again on the other.
  async function drive(node, {lift = 0, seconds = 2.6, trail}) {
    if (motion.matches || node.driving) return;
    node.driving = true;
    node.classList.add('driving');
    const box = middle(node), out = width - box[0] + node.offsetWidth, back = -box[0] - node.offsetWidth;
    const stop = pour(seconds, 16, () => { const [x, y] = middle(node); return trail(x, y); });
    await node.animate([{transform: 'none'}, {transform: `translate(${out}px,${-lift}px) rotate(${-lift / 14}deg)`}], {duration: seconds * 480, easing: 'cubic-bezier(.5,0,.9,.6)'}).finished;
    await node.animate([{transform: `translate(${back}px,${-lift}px) rotate(${lift / 14}deg)`}, {transform: 'none'}], {duration: seconds * 520, easing: 'cubic-bezier(.1,.4,.4,1)'}).finished;
    stop();
    node.classList.remove('driving');
    node.driving = false;
  }
  const snowfall = seconds => pour(seconds, 26, () => ({kind: 'flake', x: Math.random() * width, y: -12, vy: 70 + Math.random() * 60, sway: 26, spin: 1, size: .5 + Math.random() * .6, life: 8}));
  const oneOf = list => list[Math.floor(Math.random() * list.length)];
  const cheer = (seconds = 1.3) => { if (!view.asleep) { animal.express('happy', seconds); animal.hop(.6); } };
  const toggle = (id, node) => { sounds.click(); squish(node); return act.toggle(id); };
  const tricks = {
    plant({node, x, y}) { shake(node); sounds.page(); burst('leaf', x, y - 20 * unit, 7, {color: ['#7cc48a', '#57a36d'], g: 120}); },
    rug({x, y}) { sounds.squeak(1.2); burst('petal', x, y, 16, {color: ['#fbb8a6', '#ffd9a0', '#f49a86'], up: 170, speed: 190, spread: 3}); if (!view.asleep) { animal.express('laugh', 1.2); animal.hop(1); } },
    boekenkast({node}) { sounds.page(); play(node, ['none', 'translateY(-3px)', 'none'].map(transform => ({transform})), 260); say(stories[Math.floor(Math.random() * stories.length)], 5.5); },
    platenspeler({x, y, node}) {
      const winter = document.documentElement.dataset.seasonMood === 'kerst', list = winter ? ['kerst', 'bad'] : ['bad', 'kerst'], next = list[list.indexOf(music.record) + 1];
      sounds.click();
      if (next) { music.play(next); burst('note', x, y - 30 * unit, 5, {color: ['#ee6f62', '#5b78b8', '#f0bd58'], g: -40, up: 60}); } else music.stop();
      node.classList.toggle('playing', Boolean(next));
      animal.dance(Boolean(next) && !view.asleep);
    },
    aquarium({node, x, y}) { sounds.pop(1.4); sounds.gulp(); node.classList.add('busy'); setTimeout(() => node.classList.remove('busy'), 3600); burst('crumb', x, y - 34 * unit, 8, {color: ['#e8604f', '#ffd05a'], speed: 60, up: 10, g: 60, size: .5}); say('Smakelijk eten, vissen!'); },
    'open-haard'({node, x, y}) { play(node, ['none', 'scale(1.015,.985)', 'none'].map(transform => ({transform})), 260); sounds.crackle(); burst('spark', x, y + 24 * unit, 16, {color: ['#ffc044', '#f58233', '#fff2b0'], up: 170, g: -30, size: .55}); cheer(2.4); say('Lekker warm!'); },
    // With a present under it the lights stay on.
    kerstboom({id, node, x, y, on, waiting}) { if (!waiting) toggle(id, node); if (!on || waiting) { sounds.bell(); burst('star', x, y - 40 * unit, 14, {color: ['#ffd34f', '#fff6cf', '#ff9aa0'], spread: 6.3}); } },
    kerstkrans({node, x, y}) { swing(node); sounds.jingle(); burst('flake', x, y, 16, {g: 90, up: 40, life: 1.6, sway: 30}); },
    kerstbal({node, x, y}) { swing(node); sounds.bell(); burst('star', x, y, 12, {color: ['#ffd34f', '#fff', '#ff9aa0']}); },
    treintje({node}) { sounds.choo(); drive(node, {trail: (x, y) => ({kind: 'smoke', x: x + 20 * unit, y: y - 26 * unit, vy: -46, vx: -30, size: 1.4, grow: 1.6, life: .9, color: '#fff', alpha: .7})}); if (!view.asleep) animal.express('laugh', 2); },
    sneeuwbol({node}) { shake(node); sounds.magic(); snowfall(8); say('Het sneeuwt binnen!'); cheer(); },
    cadeauberg({node, x, y}) { shake(node); sounds.page(); burst('confetti', x, y - 20 * unit, 10); },
    arrenslee({node}) { sounds.jingle(); setTimeout(sounds.jingle, 1100); drive(node, {lift: 190 * unit, seconds: 3.2, trail: (x, y) => ({kind: 'star', x: x - 30 * unit, y: y + 20 * unit, vy: 40, g: 60, size: .7, life: 1.1, color: Math.random() < .5 ? '#ffd34f' : '#fff6cf', spin: 3})}); if (!view.asleep) animal.express('wow', 2.4); },
    oliebollenkraam({id, node, x, y, on, waiting}) { if (!waiting) toggle(id, node); if (!on || waiting) { sounds.bell(); burst('flake', x, y - 10 * unit, 14, {g: 120, up: 60, life: 1.3, size: .6}); say('Vers en nog warm!'); } },
    dansvloer({id, node, x, y, on}) {
      toggle(id, node);
      if (on) return animal.dance(false);
      sounds.magic();
      burst('note', x, y - 10 * unit, 9, {color: ['#ff7fa8', '#ffd34f', '#6fd6b0', '#7cb8f2'], g: -40, up: 120, spread: 3});
      if (view.asleep) return;
      animal.dance(true);
      setTimeout(() => { if (!music.record) animal.dance(false); }, 6000);
    },
    'staande-klok'({node, x, y}) {
      const now = new Date(), left = new Date(now.getFullYear() + 1, 0, 1) - now, days = Math.floor(left / 86400000), hours = Math.floor(left / 3600000);
      play(node, ['none', 'rotate(-1.5deg)', 'rotate(1.5deg)', 'none'].map(transform => ({transform})), 500);
      sounds.gong(); burst('star', x, y - 70 * unit, 9, {color: ['#ffd34f', '#fff6cf']});
      say(now.getMonth() !== 11 ? 'Het is ' + now.getHours() + ':' + String(now.getMinutes()).padStart(2, '0') + '.' : days > 1 ? 'Nog ' + days + ' nachtjes tot het nieuwe jaar!' : hours > 1 ? 'Nog ' + hours + ' uur tot het nieuwe jaar!' : 'Bijna twaalf uur!');
    },
    dobbelstenen({node, x, y}) {
      const roll = () => 1 + Math.floor(Math.random() * 6), a = roll(), b = roll();
      play(node, ['none', 'translateY(-46px) rotate(160deg)', 'translateY(0) rotate(340deg)', 'translateY(-12px) rotate(352deg)', 'rotate(360deg)'].map(transform => ({transform})), 900);
      sounds.pop(1.2); setTimeout(() => { sounds.bounce(.8); burst('diamond', x, y, 7, {color: ['#ff6b74', '#fff'], up: 120}); say(a === b ? 'Dubbel ' + a + '!' : 'Je gooit ' + (a + b) + '.'); if (a === b) cheer(1.8); }, 620);
    },
    pokertafel({node, x, y}) { squish(node); sounds.page(); burst(['heart', 'spade'][Math.floor(Math.random() * 2)], x, y - 30 * unit, 9, {color: ['#d8303a', '#3b2630', '#fff'], up: 150}); say(['Hij kijkt je strak aan.', 'Zou hij bluffen?', 'Hij heeft vier azen. Zegt hij.'][Math.floor(Math.random() * 3)]); },
    // Moordmysterie.
    krijtkleed({x, y}) { sounds.page(); burst('crumb', x, y, 9, {color: ['#ffffff', '#efe6f5'], up: 70, size: .8}); say(oneOf(['Hij past er precies in.', 'Dit kleed heeft iets meegemaakt.', 'Niet over de lijn lopen!'])); },
    'zingende-makreel'({node, x, y}) {
      if (node.dataset.busy) return;
      node.dataset.busy = '1';
      const flap = (part, angle, times) => motion.matches || node.querySelector(part)?.animate([{transform: 'none'}, {transform: `rotate(${angle}deg)`, offset: .5}, {transform: 'none'}], {duration: 400, iterations: times, easing: 'ease-in-out'});
      flap('.ch-fish-head', -24, 4); flap('.ch-fish-tail', 26, 4);
      sounds.sing();
      for (let i = 0; i < 4; i++) setTimeout(() => burst('note', x + 40 * unit, y - 14 * unit, 2, {color: ['#5d92b5', '#ffd34f', '#ee6f62'], g: -50, up: 80, size: .9, life: 1.5}), i * 400);
      say(oneOf(['Hij kent maar één liedje.', 'Vals. Maar met gevoel.', 'Dit was het moordwapen.']));
      if (!view.asleep) { animal.dance(true); }
      setTimeout(() => { delete node.dataset.busy; if (!node.closest('.scene, body')?.querySelector('.playing')) animal.dance(false); }, 1900);
    },
    'geheime-gang'({node, x, y}) {
      const open = node.classList.toggle('open');
      sounds.click();
      setTimeout(open ? sounds.whoosh : sounds.thud, 260);
      if (open) { burst('smoke', x, y + 60 * unit, 7, {color: ['#cbbfd3', '#a89ab5'], speed: 60, g: -10, size: 1.1, life: 1.2}); say(oneOf(['Is daar iemand?', 'Het tocht hier.', 'Dus zo kwam de dader weg!'])); }
    },
    'meekijkend-portret'({node}) { sounds.tap(); play(node.querySelector('.ch-wax'), ['none', 'translateY(-3px) rotate(-5deg)', 'rotate(5deg)', 'translateY(-2px) rotate(-3deg)', 'none'].map(transform => ({transform})), 620); say(oneOf(['Hij knipperde. Toch?', 'Zijn ogen volgen je.', 'Opa Baron zag alles.'])); },
    'verdachte-thee'({node, x, y, waiting}) { shake(node); if (waiting) return; sounds.gulp(); burst('drop', x + 20 * unit, y - 30 * unit, 7, {color: ['#8fd15c', '#c6ef9b'], up: 130, g: 480, size: .6}); say(oneOf(['Ruikt naar amandelen.', 'Na jou.', 'Eén klontje of twee?'])); },
    'kristallen-bol'({id, node, x, y, on}) {
      if (!on) toggle(id, node);
      const next = (Number(node.dataset.vision ?? 3) + 1) % 4;
      node.dataset.vision = next;
      sounds.magic();
      burst('star', x, y - 20 * unit, 10, {color: ['#c3a8ff', '#ffffff', '#ffd34f'], up: 110, size: .8});
      say(['Ik zie vis. Veel vis.', 'Iemand denkt aan je. Het is de kat.', 'Ik zie een kat. Verrassend.', 'Morgen win je. Of overmorgen.'][next]);
    },
    harnas({node, x, y}) {
      const visor = node.querySelector('.ch-visor');
      sounds.click();
      if (!motion.matches) visor?.animate([{transform: 'none'}, {transform: 'translateY(-19px) scaleY(.5)', offset: .14}, {transform: 'translateY(-19px) scaleY(.5)', offset: .82}, {transform: 'none', offset: .9}, {transform: 'translateY(-3px)', offset: .95}, {transform: 'none'}], {duration: 1900, easing: 'ease-in-out'});
      setTimeout(sounds.thud, 1680);
      say(oneOf(['Er zit niemand in. Toch?', 'Hij zag jou ook.', 'Niet aankomen. Net gepoetst.']));
    },
    'fluwelen-gordijn'({node, x, y}) {
      sounds.whoosh();
      for (const [name, side] of [['.ch-left', -1], ['.ch-right', 1]]) node.querySelector(name)?.animate([{transform: 'none'}, {transform: `translateX(${side * -5}px) scaleX(1.3)`, offset: .4}, {transform: 'none'}], {duration: 1300, easing: 'ease-in-out'});
      setTimeout(() => { sounds.magic(); burst('star', x, y + 20 * unit, 16, {color: ['#ffd34f', '#fff6cf', '#ff9aa8'], spread: 6.3}); cheer(1.6); }, 560);
    },
    roulettewiel({node, x, y}) {
      const turn = 1080 + Math.random() * 360;
      node.querySelector('.ch-roulette')?.animate([{transform: 'none'}, {transform: `rotate(${turn}deg)`}], {duration: 2600, easing: 'cubic-bezier(.15,.7,.2,1)'});
      for (let i = 0; i < 12; i++) setTimeout(sounds.click, 60 + i * i * 15);
      setTimeout(() => { const red = Math.random() < .5; sounds.bell(); burst(red ? 'heart' : 'spade', x, y - 40 * unit, 12, {color: red ? ['#d8303a', '#ff9aa8'] : ['#3b2630', '#8f8a9c'], up: 140}); say(red ? 'Rood!' : 'Zwart!'); cheer(1.2); }, 2450);
    },
    cocktailbar({id, node, x, y, on, waiting}) { if (!waiting) toggle(id, node); if (!on || waiting) { sounds.gulp(); burst('drop', x, y - 40 * unit, 9, {color: ['#ff9d7a', '#ff7fc4', '#7fe3d4'], up: 130, g: 420, size: .7}); say('Geschud, niet gemorst.'); } },
    kroonluchter({id, node, x, y, on}) { swing(node); toggle(id, node); if (!on) { sounds.jingle(); burst('diamond', x, y + 30 * unit, 12, {color: ['#d6f3ff', '#fff', '#ffe39b'], g: 200, size: .7}); } },
    gokkast({node, x, y, id, on}) {
      if (!on) toggle(id, node);
      if (node.dataset.busy) return;
      node.dataset.busy = '1';
      sounds.click();
      node.querySelector('.ch-lever')?.animate([{transform: 'none'}, {transform: 'scaleY(-.7)', offset: .35}, {transform: 'none'}], {duration: 620, easing: 'ease-in-out'});
      const reels = [...node.querySelectorAll('.ch-reel')], won = Math.random() < .4, odd = Math.floor(Math.random() * 3);
      // Without a prize one of the reels stops on a heart or a coin.
      reels.forEach((reel, i) => { reel.style.transform = won || i !== odd ? '' : `translateY(${Math.random() < .5 ? 38 : -36}px)`; });
      reels.forEach((reel, i) => { reel.animate([{transform: 'translateY(-34px)'}, {transform: 'translateY(34px)'}], {duration: 170, iterations: 7 + i * 4}); setTimeout(() => sounds.bounce(.5), 170 * (7 + i * 4)); });
      setTimeout(() => {
        delete node.dataset.busy;
        if (won) { sounds.coin(); sounds.jingle(); burst('chip', x, y - 10 * unit, 34, {color: ['#ffd34f', '#ffe9a0', '#f0b93c'], speed: 320 * unit, up: 260 * unit, g: 460, spread: 2.4}); say('Drie op een rij! Jammer dat het maar speelgoed is.'); cheer(2); }
        else { sounds.oops(); say(['Bijna!', 'Net niet. Nog een keer?', 'De kast wint. Alweer.'][Math.floor(Math.random() * 3)]); }
      }, 170 * 15 + 120);
    },
    slingers({node, x, y}) { play(node, ['none', 'skewX(9deg)', 'skewX(-8deg)', 'skewX(5deg)', 'none'].map(transform => ({transform})), 1100); sounds.page(); burst('confetti', x, y + 10 * unit, 16, {up: 40, g: 200}); },
    vuurwerkraam({id, node, x, y, on}) { toggle(id, node); if (!on) { for (const [i, color] of ['#ffd34f', '#ff7fa8', '#7fe3d4'].entries()) setTimeout(() => { sounds.boom(); burst('spark', x + (i - 1) * 26 * unit, y - 30 * unit, 14, {color: [color, '#fff'], speed: 130, g: 60, size: .7}); }, i * 330); if (!view.asleep) animal.express('wow', 2); } },
    roltoeter({node, x, y}) { play(node, ['none', 'scale(1.25,.9) rotate(-8deg)', 'scale(1.25,.9) rotate(-8deg)', 'none'].map(transform => ({transform})), 620); sounds.toot(); burst('note', x + 30 * unit, y, 5, {color: ['#ff7fa8', '#7a5ac8', '#ffd34f'], g: -40, up: 90}); if (!view.asleep) animal.express('laugh', 1.6); },
    ballonnen({node, x, y}) { swing(node); sounds.boing(); burst('balloon', x, y - 40 * unit, 5, {color: ['#f5bd3f', '#ef6f8e', '#3f4fa8'], g: -160, up: 60, life: 2.4, sway: 30}); cheer(); },
    confettikanon({node, x, y}) { play(node, ['none', 'translate(-9px,5px) rotate(-6deg)', 'none'].map(transform => ({transform})), 380); sounds.boom(); burst('confetti', x + 30 * unit, y - 30 * unit, 60, {speed: 520 * unit, up: 260 * unit, from: .6, spread: 1.1, g: 380, drag: 1.1, sway: 40, life: 2.6}); cheer(1.8); },
    doemsdagklok({node, x, y}) { swing(node); sounds.gong(); burst('spark', x, y, 10, {color: '#8dff7a'}); const now = new Date(); say('Het is ' + now.getHours() + ':' + String(now.getMinutes()).padStart(2, '0') + '.'); },
    noodvoorraad({node}) { shake(node); sounds.thud(); },
    kastanjemand({node, x, y}) { shake(node); sounds.page(); burst('leaf', x, y - 20 * unit, 6, {color: ['#e07a35', '#c9842c']}); },
    portaalspiegel({x, y}) { if (view.asleep) return sounds.magic(); teleport(x, y); },
    nachttelescoop({x, y}) {
      sounds.magic();
      for (let i = 0; i < 3; i++) setTimeout(() => { const left = Math.random() * width * .5; pour(.7, 40, (() => { let t = 0; return () => { t += .025; return {kind: 'star', x: left + t * width * .7, y: 40 * unit + t * 150 * unit, size: .75 - t * .4, life: .5, color: '#fff3b0', spin: 2}; }; })()); }, i * 620);
      say('Een vallende ster! Doe een wens.'); cheer(2);
    },
    duck({node, x, y}) { sounds.quack(); swing(node); burst('drop', x, y + 14 * unit, 10, {color: '#a9dcea', up: 150, g: 520, size: .6}); },
    other({node, x, y}) { squish(node); sounds.pop(); burst('star', x, y, 8, {color: '#ffd34f'}); }
  };
  const soft = ({node, x, y}) => { squish(node); sounds.boing(); burst('feather', x, y - 10 * unit, 7, {g: 50, up: 90, sway: 40, life: 1.8, size: .8}); };
  Object.assign(tricks, {pillow: soft, maankussen: soft, pompoenkussen: soft});
  for (const [name, color] of [['eikenbladkleed', ['#e58a3a', '#f4b15a']], ['sterrenbadmat', ['#ffe08a', '#c7d0ff']]]) {
    tricks[name] = ({node, x, y}) => { squish(node); sounds.squeak(.9); burst(name === 'sterrenbadmat' ? 'star' : 'leaf', x, y, 12, {color, up: 160, spread: 3}); };
  }
  // These only shine in the dark, so one tap turns the big lamp off for them, and the next one on again.
  for (const name of ['discobal', 'sterrenlamp', 'melkweglamp']) tricks[name] = ({id, node, x, y, on}) => {
    if (sleepsHere()) return toggle(id, node);
    const light = !(view.dark[room] && on);
    sounds.click();
    swing(node);
    if (light) { burst('star', x, y, 10, {color: things[name].light[3], speed: 120, g: 0}); sounds.magic(); if (!view.asleep) { animal.express('wow', 1.6); animal.hop(.6); } }
    if (light && !on) act.toggle(id);
    if (light !== Boolean(view.dark[room])) act.lamp(room);
  };
  function lamp({id, node, x, y, on}) {
    toggle(id, node);
    if (!on) burst('star', x, y, 8, {color: things[plainId(id)]?.light?.[3] || '#ffe39b', speed: 90, g: 0});
    if (!on && !view.dark[room] && !view.asleep) say('Doe de grote lamp eens uit!');
  }
  async function trick(id) {
    const node = nodes.get(id), item = view.items.get(id);
    if (!node || !item || view.trying) return;
    const plain = plainId(id), [x, y] = middle(node), info = {id, node, item, x, y, on: !view.off[id], waiting: Boolean(view.ready?.has(id))};
    (tricks[plain] || (factsOf(id).lamp ? lamp : tricks.other))(info);
    if (view.asleep) return;
    const got = await act.trick(id);
    if (!got) return;
    if (got.food) { await feed({id: 'kastanje', art: plain, from: [x, y], small: true}); say(plain === 'kastanjemand' ? 'Dank je wel, mandje!' : 'Mmm, een oliebol!'); }
    if (got.item) { burst('confetti', x, y, 14); sounds.magic(); await fly(thingArt(got.item), [x, y], [width / 2, height + 30], {seconds: .9, lift: 130, size: 58}); }
    if (got.coins) coinRain(x, y, got.coins);
    hearts(got.hearts, x, y - 24 * unit);
  }
  async function teleport(x, y) {
    if (spot.jumping) return;
    spot.jumping = true;
    sounds.portal();
    const [px, py] = part('body'), frames = [{transform: 'none', opacity: 1}, {transform: `translate(${(x - px) * .8}px,${(y - py) * .8}px) rotate(340deg) scale(.05)`, opacity: .4}];
    burst('spark', x, y, 18, {color: ['#7df0a0', '#eafff0'], g: 0});
    if (!motion.matches) await q('ch-pet').animate(frames, {duration: 720, easing: 'ease-in', fill: 'forwards'}).finished;
    const others = order.filter(name => name !== room), next = others[Math.floor(Math.random() * others.length)];
    await act.room(next);
    await wait(.45);
    for (const animation of q('ch-pet').getAnimations()) animation.cancel();
    if (!motion.matches) q('ch-pet').animate([{transform: 'rotate(-340deg) scale(.05)'}, {transform: 'none'}], {duration: 560, easing: 'cubic-bezier(.2,.9,.3,1.2)'});
    const [nx, ny] = part('body');
    burst('spark', nx, ny, 18, {color: ['#7df0a0', '#eafff0'], g: 0});
    sounds.pop(); animal.express('wow', 1.4);
    say('Hé, waar ben ik nu?');
    spot.jumping = false;
  }
  function fixture(what, button) {
    const [x, y] = middle(button);
    if (what === 'lamp') { sounds.click(); act.lamp(room); }
    else if (what === 'bedlamp') act.sleep(!view.asleep);
    else if (what === 'cat') { sounds.tap(); act.meow(); burst('heart', x, y, 5, {color: '#ff8fa8', g: -30}); }
    else if (what === 'fridge') act.shop('food');
    else if (what === 'mirror') act.closet();
    else if (what === 'shower') rinse();
    else if (what === 'alarm') {
      if (view.asleep) act.sleep(false);
      else { sounds.bell(); shake(button); const now = new Date(); say('Het is ' + now.getHours() + ':' + String(now.getMinutes()).padStart(2, '0') + (isBedtime(now) ? '. Bijna bedtijd!' : '.')); }
    }
  }

  // ---------- Small shows ----------
  let bubbleTimer;
  function say(text, seconds = 2.8) {
    clearTimeout(bubbleTimer);
    bubble.textContent = text;
    bubble.classList.toggle('show', Boolean(text));
    if (text) bubbleTimer = setTimeout(() => bubble.classList.remove('show'), seconds * 1000);
    // As wide as its longest line (measured after the text got its language).
    bubble.style.width = '';
    requestAnimationFrame(() => { const words = document.createRange(); words.selectNodeContents(bubble); bubble.style.width = Math.ceil(words.getBoundingClientRect().width * bubble.offsetWidth / bubble.getBoundingClientRect().width) + 36 + 'px'; });
  }
  function hearts(count, x, y) {
    if (!count) return;
    if (x === undefined) [x, y] = part('top');
    fx.say('+' + count, x, y - 6);
    burst('heart', x, y, Math.min(9, 3 + Math.round(count / 3)), {color: ['#ff6f8f', '#ff9ab0'], g: -60, up: 80, speed: 100});
    sounds.heart();
    act.hearts(count);
  }
  function coinRain(x, y, count) {
    burst('coin', x, y, Math.min(14, 4 + count), {up: 220, g: 620, speed: 150});
    fx.say('+' + count, x, y - 34, '#a8660a');
    sounds.coin();
  }
  // Sends a picture from one place to another, in a bow.
  async function fly(art, from, to, {seconds = .5, lift = 70, size = 56, end = .5} = {}) {
    if (motion.matches) return;
    const node = el('span', 'ch-flyer');
    node.innerHTML = art;
    node.style.width = node.style.height = size + 'px';
    air.append(node);
    const spotAt = ([x, y], scale) => `translate(${x - size / 2}px,${y - size / 2}px) scale(${scale})`, half = [(from[0] + to[0]) / 2, Math.min(from[1], to[1]) - lift];
    await node.animate([{transform: spotAt(from, .7), easing: 'ease-out'}, {transform: spotAt(half, 1.15), easing: 'ease-in'}, {transform: spotAt(to, end)}], {duration: seconds * 1000}).finished;
    node.remove();
  }

  // ---------- Stroking ----------
  const furBits = () => {
    const worn = Object.values(view.outfit).map(id => sparkles[plainId(id || '')]).filter(Boolean);
    const [kind, color] = worn.length && Math.random() < .6 ? worn[Math.floor(Math.random() * worn.length)] : ['heart', '#ff8fa8'];
    return [kind, color || undefined];
  };
  touch.addEventListener('pointerdown', event => {
    if (editing || game || event.button) return;
    let far = 0, since = 0, x = event.clientX, y = event.clientY, busy = 0;
    touch.setPointerCapture(event.pointerId);
    animal.look([x, y]);
    const move = step => {
      const dx = step.clientX - x, dy = step.clientY - y, d = Math.hypot(dx, dy);
      x = step.clientX; y = step.clientY; far += d; since += d;
      if (view.asleep) return;
      animal.look(null);
      animal.stroke(clamp(dx / 7, -1, 1) || .2);
      if (since > 64) {
        since = 0;
        const [kind, color] = furBits(), [px, py] = local(x, y);
        burst(kind, px, py - 12, 2, {color, g: -40, up: 50, speed: 50, size: .85});
        if (!busy) sounds.purr();
        if (++busy % 2 === 0) act.stroke().then(got => got && hearts(got.hearts));
      }
    };
    touch.addEventListener('pointermove', move);
    onRelease(touch, () => {
      touch.removeEventListener('pointermove', move);
      animal.stroke(0);
      animal.look(null);
      if (far < 9) poke(...local(x, y));
      else if (!view.asleep) animal.express('happy', .8);
    });
  });
  touch.onclick = event => { if (!event.detail) poke(...part('head')); };
  let poked = 0;
  function poke(x, y) {
    if (view.asleep) { sounds.snore(); return; }
    const now = performance.now(), often = now - poked < 900;
    poked = now;
    const side = x < part('head')[0] ? 1 : -1;
    animal.bump(side, often ? 1.1 : .7);
    animal.hop(often ? .8 : .4);
    animal.express(often ? 'laugh' : 'happy', .9);
    sounds.squeak(often ? 1.25 : 1);
    const [kind, color] = furBits();
    burst(kind, x, y, 3, {color, g: -30, up: 60, speed: 60});
    if (!often) act.stroke().then(got => got && hearts(got.hearts));
  }

  // ---------- Feeding and washing: from the tray to the capybara ----------
  let busyEating = false;
  async function feed({id, art = id, from, drink, node, small}) {
    if (busyEating) { node?.remove(); return; }
    busyEating = true;
    const picture = node || el('span', 'ch-carry');
    if (!node) { picture.innerHTML = thingArt(art); picture.style.setProperty('--size', small ? '46px' : '64px'); air.append(picture); }
    const size = picture.offsetWidth, put = (x, y, scale, turn = 0) => `translate(${(x - size / 2).toFixed(1)}px,${(y - size / 2).toFixed(1)}px) rotate(${turn}deg) scale(${scale})`;
    animal.look(animal.point('mouth'));
    animal.wide(1);
    const [mx, my] = part('mouth');
    if (motion.matches) picture.style.transform = put(mx + 4, my + 4, .8);
    else {
      await picture.animate([{transform: put(...from, 1), easing: 'ease-out'}, {transform: put((from[0] + mx) / 2, Math.min(from[1], my) - (node ? 0 : 60 * unit), 1.06), easing: 'ease-in'}, {transform: put(mx + 4, my + 4, .8, drink ? -28 : 0)}], {duration: node ? 170 : 460, fill: 'forwards'}).finished;
    }
    const eaten = id === 'kastanje' ? null : act.eat(id);
    animal.look(null);
    for (const scale of [.62, .4, 0]) {
      animal.wide(0);
      animal.chew(.3);
      if (drink) sounds.gulp(); else sounds.munch();
      const [x, y] = part('mouth');
      burst(drink ? 'drop' : 'crumb', x, y + 4, 5, {color: crumbs[id] || ['#8a4a2b', '#e6c79f'], speed: 90, up: 50, g: 420, size: .55, life: .6});
      if (motion.matches) picture.style.opacity = scale ? 1 : 0;
      else picture.animate([{transform: put(x + 4, y + 4, scale, drink ? -28 : 0)}], {duration: 110, fill: 'forwards'});
      await wait(.3);
      if (scale > .4) animal.wide(.75);
      await wait(.09);
    }
    picture.remove();
    animal.wide(0);
    animal.express('happy', 1.1);
    animal.hop(.5);
    busyEating = false;
    const got = await eaten;
    if (got) hearts(got.hearts);
  }

  let foam = 0, soap = null, rinsing = false, scrubbed = 0;
  function lather(amount, x, y) {
    foam = clamp(foam + amount, 0, 1);
    animal.foam(foam);
    scrubbed += amount;
    if (scrubbed > .045) { scrubbed = 0; sounds.scrub(); if (!motion.matches) fx.add({kind: 'bubble', x: x + (Math.random() - .5) * 40, y, vx: (Math.random() - .5) * 60, vy: -40 - Math.random() * 50, g: -12, size: .5 + Math.random() * .8, life: 1.7, sway: 18}); }
  }
  function soaped(id) {
    soap = id;
    scene.classList.add('ch-rinse');
    say('Nu nog afspoelen: tik op de douche!', 4);
    act.soaped(true);
  }
  // Whatever happens to the foam (rinsed off, or you walk away), the soap has done its work once.
  async function washed() {
    const id = soap;
    soap = null; foam = 0;
    scene.classList.remove('ch-rinse');
    animal.foam(0);
    act.soaped(false);
    return id ? act.wash(id) : null;
  }
  async function rinse() {
    if (rinsing || isAway()) return;
    rinsing = true;
    const [left, top] = at(152, -280), [right] = at(248, -280), [, water] = at(200, 6), had = foam, seconds = motion.matches ? .3 : 2.3;
    say('');
    pour(seconds, 120, () => { const x = left + Math.random() * (right - left), over = Math.abs(x - part('head')[0]) < 52 * unit; return {kind: 'drop', x, y: top, vy: 520, g: 300, size: .8, life: 1.4, color: '#a5dff2', alpha: .9, floor: over ? part('top')[1] + Math.random() * 30 : water, splash: true}; });
    animal.express('happy', seconds + .4);
    for (let i = 1; i <= 9; i++) { if (i % 2) sounds.rain(); await wait(seconds / 9); if (had) animal.foam(had * (1 - i / 9)); }
    sounds.splash();
    animal.shiver(.6);
    const [x, y] = part('head');
    burst('drop', x, y, 18, {color: '#a5dff2', speed: 260, up: 60, g: 620, size: .6, life: .7});
    rinsing = false;
    const got = await washed();
    if (got) { burst('star', x, y, 12, {color: ['#fff', '#bfeaff', '#ffe08a'], speed: 190, g: 40}); hearts(got.hearts); say('Heerlijk schoon!'); }
  }

  // Something from the tray, under your finger. kind: eat or wash.
  function carry(event, {id, kind, drink}) {
    const node = el('span', 'ch-carry held'), token = event.currentTarget;
    node.innerHTML = thingArt(id);
    air.append(node);
    let [x, y] = local(event.clientX, event.clientY), px = x, py = y, over = false;
    const size = node.offsetWidth, put = () => { node.style.transform = `translate(${(x - size / 2).toFixed(1)}px,${(y - size * .72).toFixed(1)}px)`; };
    const start = middle(token);
    put();
    sounds.pop();
    const follow = step => {
      [x, y] = local(step.clientX, step.clientY);
      put();
      animal.look([step.clientX, step.clientY - size * .3]);
      const [mx, my] = part(kind === 'eat' ? 'mouth' : 'body'), far = Math.hypot(x - mx, y - size * .3 - my) / (petSize * unit);
      if (kind === 'eat') { over = far < .34; animal.wide(clamp(1.45 - far * 2.1, 0, 1)); }
      else {
        over = far < .52;
        if (over) lather(Math.hypot(x - px, y - py) / unit / 900, x, y - size * .3);
      }
      px = x; py = y;
    };
    const drop = () => {
      token.removeEventListener('pointermove', follow);
      animal.look(null);
      animal.wide(0);
      node.classList.remove('held');
      if (kind === 'eat' && over && act.canEat(id)) return feed({id, drink, node, from: [x, y - size * .22]});
      if (kind === 'wash' && foam > .3 && !soap) { node.remove(); return soaped(id); }
      if (kind === 'wash' && !soap) { foam = 0; animal.foam(0); }
      if (motion.matches) return node.remove();
      node.animate([{transform: node.style.transform}, {transform: `translate(${start[0] - size / 2}px,${start[1] - size / 2}px) scale(.7)`}], {duration: 220, easing: 'ease-in'}).finished.then(() => node.remove());
    };
    token.addEventListener('pointermove', follow);
    onRelease(token, drop);
    token.setPointerCapture(event.pointerId);
    follow(event);
  }
  // A tap on the tray does the whole thing for you.
  async function useFrom(token, {id, kind, drink}) {
    const from = middle(token);
    if (kind === 'eat') { if (act.canEat(id)) feed({id, drink, from}); return; }
    if (soap || rinsing) return;
    const [bx, by] = part('body');
    await fly(thingArt(id), from, [bx, by], {seconds: .45});
    if (soap) return;
    soaped(id);
    say('');
    for (let i = 0; i < 12; i++) { lather(1 / 12, bx + Math.sin(i * 2.1) * 60 * unit, by - 60 * unit + Math.cos(i * 1.7) * 60 * unit); await wait(.07); }
    await wait(.25);
    rinse();
  }

  // ---------- The ball ----------
  const ball = {
    node: null, id: null, x: 300, h: 0, vx: 0, vh: 0, turn: 0, held: false, moving: false, hits: 0, size: 23, lane: 132,
    set(id) {
      if (this.id === id && this.node) return;
      this.node?.remove();
      const plain = plainId(id), heavy = plain === 'meteorietbal', floaty = plain === 'komeetbal';
      Object.assign(this, {id, bounce: plain === 'ball' ? .8 : heavy ? .35 : plain === 'dennenappelspeeltje' ? .55 : floaty ? .74 : .5, g: floaty ? 900 : heavy ? 2700 : 1900, heavy, floaty});
      const node = this.node = el('button', 'ch-ball');
      node.type = 'button';
      node.dataset.thing = plain;
      node.setAttribute('aria-label', 'Gooi de bal');
      node.innerHTML = things[plain] ? thingArt(plain) : thingArt('ball');
      node.addEventListener('pointerdown', event => this.grab(event));
      node.onclick = event => { if (!event.detail) this.toss(); };
      build('living').front.append(node);
      this.rest();
    },
    rest() { Object.assign(this, {h: 0, vx: 0, vh: 0, held: false, moving: false}); this.x = clamp(this.x, 40, 360); if (this.x > 110 && this.x < 290) this.x = 316; this.draw(); },
    draw() { if (this.node) this.node.style.transform = `translate(${(this.x * unit).toFixed(1)}px,${(-this.h * unit).toFixed(1)}px)`; this.node?.firstElementChild?.style.setProperty('transform', `rotate(${this.turn.toFixed(0)}deg)`); },
    // A tap throws it up so that it comes down on the head of the capybara.
    toss() {
      if (editing || game || view.asleep) return;
      const goal = 208 + (Math.random() - .5) * 26, up = this.floaty ? 760 : this.heavy ? 1330 : 1120, top = up * up / 2 / this.g, time = up / this.g + Math.sqrt(2 * Math.max(10, top - 250) / this.g);
      Object.assign(this, {vh: up, vx: (goal - this.x) / time, moving: true});
      sounds.hop();
    },
    grab(event) {
      if (editing || game || event.button) return;
      const node = this.node, trail = [];
      let far = 0, [sx, sy] = local(event.clientX, event.clientY);
      node.setPointerCapture(event.pointerId);
      const move = step => {
        const [x, y] = local(step.clientX, step.clientY);
        far = Math.max(far, Math.hypot(x - sx, y - sy));
        if (far < 7) return;
        this.held = true; this.moving = true;
        this.x = clamp(x / unit, 20, 380);
        this.h = clamp(this.lane - (y - height) / unit - floorLine - this.size, 0, 560);
        trail.push([performance.now(), this.x, this.h]);
        if (trail.length > 6) trail.shift();
        animal.look([step.clientX, step.clientY]);
      };
      node.addEventListener('pointermove', move);
      onRelease(node, () => {
        node.removeEventListener('pointermove', move);
        if (!this.held) return this.toss();
        this.held = false;
        const first = trail[0], end = trail.at(-1), time = Math.max(.016, (performance.now() - first[0]) / 1000), quick = performance.now() - end[0] < 90;
        this.vx = quick ? clamp((end[1] - first[1]) / time, -1100, 1100) : 0;
        this.vh = quick ? clamp((end[2] - first[2]) / time, -900, Math.sqrt(2 * this.g * Math.max(80, 540 - this.h))) : 0;
        if (Math.hypot(this.vx, this.vh) > 240) sounds.whoosh();
      });
    },
    tick(dt) {
      if (!this.node || room !== 'living') return;
      if (this.moving && !this.held) {
        this.vh -= this.g * dt; this.h += this.vh * dt; this.x += this.vx * dt; this.turn += this.vx * dt * 2.4;
        if (this.x < 22 || this.x > 378) { this.x = clamp(this.x, 22, 378); this.vx *= -.78; sounds.bounce(.4); }
        if (this.h <= 0) {
          this.h = 0;
          const hard = Math.min(1, -this.vh / 900);
          if (hard > .12) { sounds.bounce(hard); if (this.heavy && hard > .5) { scene.classList.remove('ch-quake'); void scene.offsetWidth; scene.classList.add('ch-quake'); } }
          this.vh = hard > .1 ? -this.vh * this.bounce : 0;
          this.vx *= .82;
          if (!this.vh && Math.abs(this.vx) < 26) { this.moving = false; this.hits = 0; animal.look(null); this.draw(); }
        }
        // It heads the ball back, and goes for it when it comes close.
        const dx = this.x - 208, dh = this.h - 190;
        if (!view.asleep && this.hits < 3 && this.vh < 0 && dh > 0 && dh < 190 && Math.abs(dx) < 140) this.vx -= dx * 15 * dt;
        if (!view.asleep && this.vh < 0 && Math.hypot(dx, dh) < 72) {
          this.hits++;
          this.vh = this.floaty ? 560 : 640 + Math.random() * 180;
          this.vx = clamp(dx * 5 + (Math.random() - .5) * 190, -330, 330);
          this.h = Math.max(this.h, 190 + Math.sqrt(Math.max(0, 66 * 66 - dx * dx)));
          animal.bump(-Math.sign(dx || 1), .8); animal.hop(.35); animal.express(this.hits > 2 ? 'laugh' : 'happy', .8);
          sounds.boing();
          const [bx, by] = at(this.x, this.lane - this.h);
          burst('star', bx, by, 7, {color: ['#ffd34f', '#fff'], speed: 170});
          if (this.hits > 1) fx.say(this.hits + '×', bx, by - 26, '#6a4fc0');
          act.play().then(got => got && hearts(got.hearts));
        }
        if (this.moving) { const box = this.node.getBoundingClientRect(); animal.look([box.left + box.width / 2, box.top + box.height / 2]); }
      }
      if (this.moving || this.held) this.draw();
    }
  };

  // ---------- Swiping to the next room ----------
  scene.addEventListener('pointerdown', event => {
    if (game || event.button || event.target.closest(editing ? '.ch-thing' : '.ch-touch, .ch-ball')) return;
    const start = [event.clientX, event.clientY];
    let dx = 0, sliding = false;
    animal.look(start);
    const move = step => {
      dx = step.clientX - start[0];
      animal.look([step.clientX, step.clientY]);
      if (!sliding && Math.abs(dx) > 14 && Math.abs(dx) > Math.abs(step.clientY - start[1]) * 1.3) {
        sliding = swiped = true;
        scene.setPointerCapture(event.pointerId);
        const index = order.indexOf(room);
        reveal(order[(index + 1) % 4], 1); reveal(order[(index + 3) % 4], -1);
        clearTimeout(tidying);
        scene.classList.add('ch-sliding');
      }
      if (sliding) shift(dx);
    };
    const stop = () => {
      scene.removeEventListener('pointermove', move);
      for (const name of ['pointerup', 'pointercancel']) removeEventListener(name, stop);
      animal.look(null);
      if (!sliding) return;
      scene.classList.remove('ch-sliding');
      setTimeout(() => { swiped = false; }, 60);
      const step = dx < -52 ? 1 : dx > 52 ? -1 : 0;
      if (step) act.room(order[(order.indexOf(room) + step + 4) % 4], step);
      else { shift(); tidyLater(); }
    };
    scene.addEventListener('pointermove', move);
    for (const name of ['pointerup', 'pointercancel']) addEventListener(name, stop);
  });
  // After a swipe the thing under your finger must not think it was tapped.
  let swiped = false;
  scene.addEventListener('click', event => { if (swiped) { event.stopPropagation(); event.preventDefault(); } }, true);
  // It also looks at a mouse that goes by.
  scene.addEventListener('pointermove', event => { if (event.pointerType === 'mouse' && !event.buttons && !ball.moving && !busyEating) animal.look([event.clientX, event.clientY]); });
  scene.addEventListener('pointerleave', event => { if (event.pointerType === 'mouse') animal.look(null); });

  // ---------- Every picture ----------
  let snoring = 0;
  function frame(now) {
    if (!running) return;
    frameId = requestAnimationFrame(frame);
    if (!view) return;
    // Just sitting there it breathes thirty times a second, which saves the battery.
    if (now - last < 30 && !(ball.moving || held || game || fx.busy || animal.lively)) return;
    const dt = Math.min(.05, (now - last) / 1000);
    last = now;
    ball.tick(dt);
    for (const helper of helpers) helper(dt);
    animal.tick(dt);
    fx.tick(dt);
    if (sleepsHere() && now > snoring) {
      snoring = now + 2600;
      const [x, y] = part('top');
      if (!motion.matches) for (let i = 0; i < 3; i++) fx.add({kind: 'words', text: 'z', x: x + 26 + i * 13, y: y + 12 - i * 13, vy: -20, vx: 9, sway: 9, life: 2.1 + i * .3, size: .8 + i * .25, color: '#7b6cc4'});
    }
  }

  // view: {pet, items, look, outfit, placed, off, dark, asleep, mood, dirty, cat, room, toy, ready, trying, dropped}
  function show(next, step) {
    const slept = view?.asleep;
    view = next;
    animal.dress(view.look);
    animal.outfit(Object.fromEntries(Object.entries(view.outfit).map(([slot, id]) => [slot, id && plainId(id)])));
    animal.mood(view.mood);
    animal.dirty(foam ? 0 : view.dirty);
    animal.sleep(view.asleep);
    touch.setAttribute('aria-label', 'Aai je capibara');
    if (slept !== undefined && slept !== view.asleep) animal.dance(Boolean(music.record) && !view.asleep);
    if (view.room !== room || !built[room]?.paper) {
      if (soap) washed();
      foam = 0;
      animal.foam(0);
      go(view.room, step);
    } else paper(room);
    ball.set(view.toy);
    ball.node.hidden = Boolean(game) || Boolean(view.trying);
    syncThings();
    sitOrLeave();
    lighting();
  }
  return {
    show, say, hearts, coinRain, carry, useFrom, rinse, animal, fx, scene,
    get soaping() { return Boolean(soap); },
    start() {
      if (running) return;
      running = true;
      last = performance.now();
      frameId = requestAnimationFrame(frame);
    },
    stop() {
      running = false;
      cancelAnimationFrame(frameId);
      if (soap) washed();
      music.stop();
      animal.dance(false);
      for (const node of nodes.values()) node.classList.remove('playing');
      fx.clear();
      say('');
    },
    edit(on) { editing = on; if (!on) chosen = null; scene.classList.toggle('ch-editing', on); if (view) syncThings(); },
    choose(id) { chosen = id; syncThings(); },
    throwBall() { ball.toss(); },
    light: lighting,
    // The mandarin game borrows the room: it moves the capybara and gets a turn in every picture.
    borrow(helper) {
      game = helper;
      helpers.add(helper);
      scene.classList.add('ch-playing');
      ball.node.hidden = true;
      return {
        at, part, air, get unit() { return unit; }, get width() { return width; }, get height() { return height; }, calm: () => motion.matches,
        petTo(x) { spot.style.transform = `translateX(${(x * unit).toFixed(1)}px)`; },
        give() { game = null; helpers.delete(helper); spot.style.transform = ''; scene.classList.remove('ch-playing'); ball.node.hidden = false; }
      };
    },
    beat: beatsPerSecond
  };
}
