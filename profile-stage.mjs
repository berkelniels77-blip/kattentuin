// The stage of a profile. The curtain is closed until we know who comes. Then it opens, the lamps find the pedestal,
// the cat lands on its cushion and the best trophies start to circle around it, some in front and some behind.
// Drag to turn everything, tap a cup to take it in your hand, tap the cat for a little party.
//
// From the back to the front: the set (stage-decor.mjs), lamps, pedestal and the cups behind the cat (WebGL), the cat on
// its cushion, the cups before it and the curtain (WebGL), and what flies around. Without WebGL the flat drawings do it.
import {calm, hop, liveCat, loadCat, look, mood} from './cat-life.mjs';
import {createFx} from './capy-fx.mjs';
import {createCups, rgb} from './trophy3d.mjs';
import {backPainters, frontPainters} from './stage-paint.mjs';
import {sets} from './stage-decor.mjs';
import {trophyArt} from './trophies.mjs';
import {hit, ladder, noise} from './sound.mjs';

const TAU = Math.PI * 2, clamp = (value, low = 0, high = 1) => Math.min(high, Math.max(low, value));
const smooth = x => { x = clamp(x); return x * x * (3 - 2 * x); }, over = x => { x = clamp(x) - 1; return 1 + 2.2 * x * x * x + 1.2 * x * x; };
const between = (low, high) => low + Math.random() * (high - low);
const mix = (a, b, part) => { const [x, y] = [rgb(a), rgb(b)]; return '#' + x.map((v, i) => Math.round((v + (y[i] - v) * part) * 255).toString(16).padStart(2, '0')).join(''); };
const el = (tag, className) => { const node = document.createElement(tag); if (className) node.className = className; return node; };
// Everything below is drawn for a stage of 390 by 412; `scale` makes it fit.
const WIDE = 390, HIGH = 412, TABLE = 270, UNIT = 106, RING = 147, DEEP = 54, MIDDLE = 222, FLOOR = 378, most = 8;
// When what happens, in seconds after the curtain starts to move.
const LIGHTS = .1, OPENS = .3, FALLS = .95, LANDS = 1.36, FIRST = 1.5, EACH = .09, FLIGHT = .95, SMOOTH = .022;

const cushion = `<path class="c-back" d="M17 24Q4 11 22 8 60 1 100 1t78 7q18 3 5 16 15 18-3 25-36 13-80 13T20 49Q2 42 17 24Z"/><ellipse class="c-dent" cx="100" cy="24" rx="66" ry="14"/>`, lip = `<defs><linearGradient id="c-shade" x2="0" y2="1"><stop stop-color="#fff" stop-opacity=".2"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#3a1430" stop-opacity=".4"/></linearGradient></defs><path class="c-lip" d="M17 24Q50 37 100 37t83-13q15 18-3 25-36 13-80 13T20 49Q2 42 17 24Z"/><path fill="url(#c-shade)" d="M17 24Q50 37 100 37t83-13q15 18-3 25-36 13-80 13T20 49Q2 42 17 24Z"/><path class="c-shine" d="M34 38q30 8 66 8"/><path class="c-cord" d="M17 24Q50 37 100 37t83-13"/><g class="c-cord knots"><circle cx="13" cy="50" r="4.5"/><circle cx="187" cy="50" r="4.5"/><path d="M11 53 7 65M14 54v12M189 53l4 12M186 54v12"/></g>`;

export function createStage(host, {pick, land}) {
  const decor = el('div', 'stage-decor'), behind = el('canvas'), star = el('div', 'stage-star'), before = el('canvas'), air = el('canvas'), body = el('div', 'stage-cat'), name = host.querySelector('.stage-name');
  for (const canvas of [behind, before, air]) canvas.setAttribute('aria-hidden', 'true');
  star.innerHTML = `<svg class="cushion" viewBox="0 0 200 68" aria-hidden="true">${cushion}</svg><svg class="cushion front" viewBox="0 0 200 68" aria-hidden="true">${lip}</svg>`;
  star.insertBefore(body, star.lastChild);
  const pillows = [...star.querySelectorAll('.cushion')];
  host.prepend(decor, behind, star);
  host.append(before, air);
  const back = createCups(behind, {more: backPainters}), front = back && createCups(before, {more: frontPainters}), fx = createFx(air, 150), solid = !!(back && front);
  host.classList.toggle('flat', !solid);
  let w = 0, h = 0, scale = 1, sharp = Math.min(2, devicePixelRatio || 1), pace = {frames: 0, time: 0, before: 0};
  let set = sets.wacht, colors = null, old = null, dyed = 0, cups = [], cat = null, began = null, fast = 1, jumped = 0, landed = false, bare = false;
  let spin = 0, speed = 0, hold = null, frame = 0, last = 0, clock = 0, seen = true, away = false, party = 0, dust = 0, follow = -1, watched = 0, nextTurn = 4, pointer = [0, 0], touched = -9;

  // ---------- How it looks ----------
  function dress(family) {
    const next = sets[family] || sets.tuin;
    if (next === set && colors) return;
    // The curtain is dyed in the new colour while it still hangs there.
    old = calm() ? null : colors; dyed = clock;
    set = next;
    colors = {room: rgb(set.room), cloth: rgb(set.cloth)};
    decor.innerHTML = `<svg viewBox="0 0 390 150" aria-hidden="true">${set.art()}</svg>`;
    const sheet = host.closest('dialog') || host;
    for (const [key, value] of Object.entries({
      top: set.top, low: set.low, cloth: set.cloth, room: set.room, far: mix(set.low, set.top, .3), near: mix(set.low, set.top, .68), deep: mix(set.top, '#000000', .25), panel: mix(set.top, set.low, .3), wood: mix(set.cloth, '#ffffff', .06), 'wood-top': mix(set.cloth, '#ffffff', .34), 'wood-edge': mix(set.cloth, '#000000', .1), 'wood-low': mix(set.cloth, '#000000', .38), pillow: mix(set.cloth, '#fff1dc', .74), 'pillow-top': mix(set.cloth, '#fff1dc', .84)
    })) sheet.style.setProperty('--' + key, value);
    if (solid) { back.color = set.room; front.color = set.room; }
  }
  function fit() {
    const wide = host.clientWidth, room = (host.closest('dialog')?.clientHeight || innerHeight) * .94;
    if (!wide) return false;
    const next = Math.min(1.12, wide / WIDE, Math.max(.66, room / HIGH)), tall = Math.round(HIGH * next);
    if (wide === w && tall === h) return true;
    [w, h, scale] = [wide, tall, next];
    host.style.setProperty('--s', scale);
    host.style.height = h + 'px';
    fx.resize(w, h, sharp);
    if (!solid) lay();
    return true;
  }
  // Its own height follows from its width, so not while the browser is still measuring.
  new ResizeObserver(() => requestAnimationFrame(() => { if (fit()) paint(); })).observe(host);
  // Where a cup is: in front (z above 0) or behind the cat.
  function place(cup, i, t) {
    const from = (t - FIRST - i * EACH) / FLIGHT, out = over(from), p = clamp(from), angle = cup.at + spin - (1 - smooth(from)) * 3.4, x = Math.sin(angle), z = Math.cos(angle), leap = cup.leap === undefined ? 0 : Math.max(0, Math.sin(clamp((clock - cup.leap) / .62) * Math.PI));
    return {x: w / 2 + x * RING * scale * out * Math.min(1.16, w / WIDE / scale), y: (MIDDLE + z * DEEP * out + x * 9 * Math.sin(clock * .23) + Math.sin(clock * 1.7 + i * 2.1) * 3 - (1 - out) * 46 - leap * 34) * scale, z,
      size: 67 * scale * (1 + z * .24) * (.25 + .75 * Math.min(1.1, out)), alpha: clamp(p * 5), dim: z < 0 ? -z * .42 : 0,
      turn: Math.sin(clock * .8 + i * 1.3) * .32 - x * .18 + (1 - smooth(from)) * 9 + (cup.whirl === undefined ? 0 : smooth((clock - cup.whirl) / 1.15) * TAU), lean: clamp(-speed * .05, -.3, .3), stretch: 1 + leap * .06};
  }
  const tint = name => old && clock - dyed < .8 ? colors[name].map((v, i) => old[name][i] + (v - old[name][i]) * smooth((clock - dyed) / .8)) : colors[name];
  const now = () => began === null ? -1 : calm() ? 99 : (clock - began) * fast + jumped;

  // ---------- One picture ----------
  function paint() {
    if (!w) return;
    const room = tint('room'), cloth = tint('cloth'), t = now(), waiting = t < 0, open = smooth((t - OPENS) / 1.05), lit = waiting ? 0 : smooth((t - LIGHTS) / .35);
    // The cat falls, the cushion gives way and pushes back.
    const fall = clamp((t - FALLS) / (LANDS - FALLS)), after = t - LANDS, dent = after > 0 ? Math.exp(-after * 5.2) * Math.cos(after * 19) : 0;
    body.style.transform = `translateY(${((fall * fall - 1) * 330).toFixed(1)}px) scale(${(1 + dent * .16).toFixed(3)},${(1 - dent * .2 + (fall > .02 && fall < 1 ? .07 : 0)).toFixed(3)})`;
    body.style.visibility = t < FALLS ? 'hidden' : '';
    for (const part of pillows) part.style.transform = `scale(${(1 + dent * .09).toFixed(3)},${(1 - dent * .26).toFixed(3)})`;
    if (!solid) return;
    const wiggle = party > clock ? Math.sin(clock * 9) * 34 * (party - clock) : 0, search = 1 - smooth((t + .1) / .5);
    const goal = side => [w / 2 + side * 7 * scale + Math.sin(clock * .6 + side) * 5 + wiggle * side + side * (1 - open) * 40, 196 * scale + Math.cos(clock * .5 + side) * 4];
    const list = cups.map((cup, i) => ({...cup, ...place(cup, i, t)})).filter(cup => cup.alpha > 0).sort((a, b) => a.z - b.z), at = cup => ({...cup, x: cup.x - w / 2, y: cup.y - h / 2});
    if (open > 0 && back.fresh(w, h)) {
      back.more.light({w, h, beams: [[w * .13, -34 * scale, ...goal(-1)], [w * .87, -34 * scale, ...goal(1)], [w / 2, -120 * scale, w / 2, 300 * scale]], power: [lit, lit, lit * .35], spot: [w / 2, FLOOR * scale, 186 * scale], warm: [1, .93, .78], room, time: clock});
      back.more.stand({w, h, x: w / 2, y: TABLE * scale, unit: UNIT * scale, tip: .25, spin, time: clock, trim: cloth, room, lit: .25 + .75 * lit, party: party > clock ? 1 : 0});
      back.draw(list.filter(cup => cup.z < 0).map(at), clock);
    }
    if (front.fresh(w, h)) {
      front.draw(list.filter(cup => cup.z >= 0).map(at), clock);
      const roam = (phase, side) => { const x = w / 2 + Math.sin(clock * 1.25 + phase) * w * .33, y = h * (.42 + .2 * Math.sin(clock * 1.9 + phase * 2)); return [x + (w / 2 - x) * (1 - search) + side * (1 - search) * 16, y + (h * .44 - y) * (1 - search), 74 * scale * (1 + (1 - search) * .25)]; };
      front.more.curtain({w, h, open, time: clock, color: cloth, room, lit: .42 + .58 * open, a: roam(0, -1), b: roam(2.6, 1), beam: 1 - open});
    }
  }
  // A phone that cannot keep up gets coarser pictures: smooth is worth more than sharp. But a phone that saves its
  // battery shows 30 pictures a second whatever we do. So this is a try: does it not help, then it is sharp again.
  function keepUp(step) {
    if (!pace || now() < FIRST + 2) return;
    pace.time += step;
    if (++pace.frames < 45) return;
    const mean = pace.time / pace.frames, {before} = pace, set = value => { sharp = value; if (solid) back.sharp = front.sharp = value; fx.resize(w, h, value); };
    if (before && mean > before * .82 && mean < .045) { set(Math.min(2, sharp * 4 / 3)); pace = null; return; }
    if (mean < SMOOTH || sharp <= 1) { pace = null; return; }
    set(Math.max(1, sharp * .75));
    pace = {frames: 0, time: 0, before: mean};
  }
  function tick(time) {
    frame = 0;
    if (!seen || away || document.hidden || !fit()) return;
    const step = Math.min(.05, (time - last) / 1000 || .016), t0 = now();
    last = time; clock += step;
    const t = now();
    keepUp(step);
    if (!hold) { const wanted = .3 + 1.5 * Math.exp(-Math.max(0, t - FIRST) * 1.1); speed += (wanted * (speed < 0 && Math.abs(speed) > .35 ? -1 : 1) - speed) * step * 1.4; spin += speed * step; }
    happen(t0, t);
    float(step, t);
    fx.tick(step);
    paint();
    frame = requestAnimationFrame(tick);
  }
  const go = () => { if (!frame && !calm()) { last = performance.now(); frame = requestAnimationFrame(tick); } };
  // What happens once, on its moment.
  function happen(from, to) {
    const past = moment => from < moment && to >= moment && to - from < 2;
    if (past(LIGHTS)) { hit('block', 60, {vol: .22}); hit('thud', 60, {vol: .12, at: .02}); }
    if (past(OPENS)) { noise({dur: .95, vol: .1, freq: 420, to: 1500, q: .5}); hit('whoosh', 60, {vol: .2, at: .12}); }
    if (!landed && to >= LANDS) {
      landed = true;
      land?.();
      if (cat && !bare) {
        const x = w / 2, y = TABLE * scale;
        hit('thud', 60, {vol: .34}); hit('chirp', 67, {vol: .2, at: .1});
        fx.burst('confetti', x, y - 20, 26, {speed: 210 * scale, up: 190 * scale, g: 320, size: .8, life: 1.5, drag: 1.6, color: ['#ffd24f', set.room, set.cloth, '#ffffff']});
        for (const side of [-1, 1]) fx.burst('spark', x + side * 62 * scale, y, 7, {from: side * 1.3, spread: .8, speed: 170 * scale, up: 20, g: 90, size: .7, life: .7, color: '#fff3cf'});
        mood(cat, 'glad', 1500);
      }
    }
    cups.forEach((cup, i) => {
      if (!past(FIRST + i * EACH + FLIGHT * .42)) return;
      const {x, y, z} = place(cup, i, to);
      hit('box', ladder(i + (cup.tier > 2 ? 5 : 2)), {vol: .11, pan: (x / w - .5) * .7});
      if (z > -.5) fx.burst('spark', x, y, 5, {speed: 90, up: 30, g: 60, size: .7, life: .6, color: ['#fff', '#ffe9a8']});
    });
  }
  // What floats through the air, the cat that watches a cup, and now and then a cup that turns round for you.
  function float(step, t) {
    if (t < LANDS) return;
    const [kind, tints, many, way] = set.air;
    dust += step * many;
    while (dust > 1) {
      dust--;
      const x = between(.05, .95) * w, color = tints[Math.floor(Math.random() * tints.length)];
      if (way === 'fall') fx.add({kind, color, x, y: -8, vy: between(22, 40), vx: between(-6, 6), sway: between(8, 24), spin: between(-1.6, 1.6), size: kind === 'flake' ? between(.16, .42) : between(.4, .75), life: h / 28, alpha: .8});
      else if (way === 'rise') fx.add({kind, color, x, y: h * .93, vy: -between(26, 60), sway: 14, spin: 2, size: between(.14, .34), life: between(2.5, 5), alpha: .9});
      else fx.add({kind, color, x, y: between(.05, .82) * h, vx: way === 'glow' ? between(-9, 9) : 0, vy: way === 'glow' ? between(-9, 5) : 0, sway: way === 'glow' ? 12 : 0, spin: .8, grow: -.6, size: between(.24, .56), life: between(1.6, 3.4), alpha: .85});
    }
    if (clock - touched > 1.9 && clock - watched > .13 && cat && cups.length) {
      watched = clock;
      const spots = cups.map((cup, i) => ({i, ...place(cup, i, t)}));
      if (follow < 0 || !spots[follow] || spots[follow].z < .1) follow = spots.reduce((best, spot) => spot.z > .1 && (best < 0 || spot.x < spots[best].x) ? spot.i : best, -1);
      if (follow >= 0) look(cat, clamp((spots[follow].x / w - .5) * 2.6, -1, 1), .55);
    }
    if (clock > nextTurn && cups.length && t > FIRST + 3) {
      nextTurn = clock + between(1.3, 2.8);
      const i = Math.floor(Math.random() * cups.length), cup = cups[i], {x, y, z, size} = place(cup, i, t);
      if (cup.whirl === undefined || clock - cup.whirl > 2) cup.whirl = clock;
      if (z > -.3) fx.add({kind: 'spark', color: '#fff', x: x - size * .2, y: y - size * .3, vx: speed * 40, size: 1.1, life: .7, spin: 2.4, grow: -.5});
    }
  }

  // ---------- Your finger ----------
  const local = event => { const box = host.getBoundingClientRect(); return [event.clientX - box.left, event.clientY - box.top]; };
  function cupAt([x, y]) {
    const t = now(), spots = cups.map((cup, i) => ({cup, ...place(cup, i, t)})).sort((a, b) => b.z - a.z);
    return spots.find(spot => spot.z > -.75 && Math.abs(x - spot.x) < Math.max(24, spot.size * .5) && Math.abs(y - spot.y) < Math.max(24, spot.size * .54));
  }
  host.addEventListener('pointerdown', event => {
    if (event.target.closest('button') || !event.isPrimary) return;
    touched = clock;
    hold = {id: event.pointerId, x: event.clientX, y: event.clientY, far: 0, at: event.timeStamp};
  });
  host.addEventListener('pointermove', event => {
    if (event.isPrimary) touched = clock;
    if (hold?.id !== event.pointerId) return;
    const step = event.clientX - hold.x, time = Math.max(4, event.timeStamp - hold.at) / 1000;
    hold.far += Math.abs(step) + Math.abs(event.clientY - hold.y) * .5;
    if (hold.far > 7 && !hold.drags) { hold.drags = true; try { host.setPointerCapture(event.pointerId); } catch {} }
    if (hold.drags) { spin += step * .0105 / scale; speed += (clamp(step * .0105 / scale / time, -9, 9) - speed) * .4; }
    Object.assign(hold, {x: event.clientX, y: event.clientY, at: event.timeStamp});
    if (calm()) paint();
  });
  const release = event => {
    if (hold?.id !== event.pointerId) return;
    const {drags, at} = hold;
    hold = null;
    if (event.type === 'pointercancel') return;
    if (drags) { if (event.timeStamp - at > 90) speed = 0; return; }
    // During the show a tap goes straight to the end of it.
    const t = now();
    if (t < 0) return;
    if (t < FIRST + cups.length * EACH + FLIGHT) { if (landed) jumped += 9; else skip(); mood(cat, 'glad', 900); return paint(); }
    const spot = local(event), found = cupAt(spot);
    if (found) { const box = host.getBoundingClientRect(); return pick?.(found.cup, {x: box.left + found.x, y: box.top + found.y, size: found.size}); }
    if (Math.abs(spot[0] - w / 2) < 84 * scale && spot[1] > 96 * scale && spot[1] < 300 * scale) cheer();
  };
  host.addEventListener('pointerup', release);
  host.addEventListener('pointercancel', release);
  // A little party: every cup jumps, one after the other, and the lamps swing along.
  function cheer() {
    if (!cat || bare || calm()) return;
    party = clock + 1.9;
    hop(cat, 12); mood(cat, 'glad', 1700);
    hit('chirp', 69, {vol: .24});
    const line = cups.map((cup, i) => ({cup, x: place(cup, i, now()).x})).sort((a, b) => a.x - b.x);
    line.forEach(({cup}, i) => { cup.leap = clock + .12 + i * .075; cup.whirl = cup.leap; hit('box', ladder(i), {vol: .1, at: .14 + i * .075}); });
    fx.burst('heart', w / 2, 140 * scale, 7, {speed: 120, up: 120, g: 60, size: .9, life: 1.3, color: ['#ff8fa6', '#ffd05a', '#fff']});
    for (const side of [.12, .88]) fx.burst('confetti', w * side, h * .8, 16, {from: side < .5 ? .5 : -.5, spread: .7, speed: 420 * scale, up: 120, g: 420, drag: 1.3, size: .8, life: 1.7});
  }

  // Without WebGL: the flat drawings, standing still around the cat.
  function lay() {
    for (const old of host.querySelectorAll('.stage-flat')) old.remove();
    cups.slice(0, 6).forEach((cup, i) => {
      const art = trophyArt(cup.id, cup.tier), side = i % 2 ? 1 : -1, row = Math.floor(i / 2);
      art.classList.add('stage-flat');
      art.style.cssText = `left:${w / 2 + side * (112 + (row % 2) * 40) * scale}px;top:${(120 + row * 62) * scale}px;width:${62 * scale}px;height:${62 * scale}px`;
      host.append(art);
    });
  }

  // Whoever scrolls on before the cat has landed does not have to wait for it: the rest begins at once.
  const skip = () => { jumped += 9; landed = true; land?.(); };
  const sight = new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; if (seen) go(); else if (began !== null && !landed) skip(); }, {rootMargin: '20px'});
  sight.observe(host);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && w) go(); });
  dress('wacht');
  return {
    solid, dress,
    // Somebody comes. Of yourself we know at once which cat it is.
    wait(family = 'wacht') {
      dress(family);
      began = null; jumped = 0; landed = false; cups = []; cat = null; follow = -1; party = 0;
      body.replaceChildren();
      fx.clear();
      if (fit()) paint();
      go();
    },
    // file: the drawing of the cat. got: [{id, tier}], the best first. shadow: nobody knows what this one looks like.
    show({file, family, got = [], shadow = false, quick = 1}) {
      dress(family);
      cups = got.slice(0, most).map((cup, i, all) => ({...cup, at: i / all.length * TAU}));
      bare = shadow;
      cat = liveCat(file);
      // Some of the oldest cats are only a head, with room below it.
      loadCat(file).then(text => cat?.classList.toggle('head-only', text.includes('viewBox="0 0 80 80"')));
      body.replaceChildren(cat);
      host.classList.toggle('shadow', shadow);
      fast = quick; jumped = 0; landed = false; spin = 0; speed = 1.8; follow = -1; nextTurn = clock + 4;
      began = clock;
      if (!solid) lay();
      if (calm() || !seen) skip();
      if (fit()) paint();
      go();
    },
    pause() { away = true; },
    resume() { away = false; go(); },
    stop() { began = null; seen = away = false; cancelAnimationFrame(frame); frame = 0; fx.clear(); cat = null; body.replaceChildren(); },
    paint
  };
}
