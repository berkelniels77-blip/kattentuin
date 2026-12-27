// Kattenbus: the screen. Rules live in rules.mjs; this file draws the lot, the stops and the line of cats.
import * as R from './rules.mjs';
import {store, buzz, calm, dark, toast, fitCanvas, confetti, season, isDoom, meteor, aurora, chosenCat} from '../kit.mjs';
import {logQuest, logRun} from '../../questlog.mjs';
import {sfx} from '../sfx.mjs';
import {music} from '../../sound.mjs';
import {enliven, hop as jump, mood, shake} from '../../cat-life.mjs';
import {town} from '../zijwaarts.mjs';
const side = town();
// Your chosen cat is the conductor, next to the progress bar. It lives along with what happens on the lot.
document.getElementById('me').src = chosenCat().art;
const conductor = enliven(document.getElementById('me'));

const $ = id => document.getElementById(id);
const save = store('bus.001');
const data = save.load({});
let level = Math.max(1, Math.min(999, Number(data.level) || 1));
let game = R.makeLevel(level);
const canvas = $('lot');
// Only the cats have an ink outline; buses, stops and lot are plain shapes.
const ink = '#3b2630';
const font = (size, weight = 800) => `${weight} ${Math.round(size)}px Gabarito, ui-rounded, system-ui, sans-serif`;
const paper = () => dark() ? {bay: '#2b3551', lot: '#2b3551', line: 'rgba(255,255,255,.09)', text: '#f6f1ea', faint: 'rgba(255,255,255,.2)'}
  : {bay: '#fff', lot: '#d3e0e8', line: 'rgba(255,255,255,.75)', text: '#35242f', faint: 'rgba(53,36,47,.2)'};
const ANGLE = {E: 0, S: Math.PI / 2, W: Math.PI, N: -Math.PI / 2};

let anims = [];
let lastBoard = 0, queueShift = 0, flash = null, ended = false, layout = null, fx = [];
// Bumps cost stars; buses that fill up shortly after each other make a combo; one warning when the stops run out.
let bumps = 0, combo = 0, lastLeave = -1e9, warned = false;
// When the level opened, until when the line cheers, and which bus lets its engine rumble for a moment.
let opened = performance.now(), cheer = 0, rumble = {id: null, from: 0, next: performance.now() + 5000};
// A little too far, and back: for everything that pops up.
const pop = k => k >= 1 ? 1 : k <= 0 ? 0 : 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2;

// ---------- Layout ----------
function measure(w, h) {
  const pad = 8;
  // On its side: the line and the stops take the left half, and the car park stands next to them.
  if (w > h * 1.5) {
    const side = Math.round(w * 0.47), queueH = Math.min(150, h * 0.5), stopsTop = queueH + 22, stopH = Math.min(118, h - stopsTop - pad);
    const s = Math.min((w - side - pad * 3) / game.w, (h - pad * 2) / game.h);
    return {
      w, h, pad, queueH, stopH, stopsTop, s, side,
      lot: {x: side + pad + (w - side - pad * 2 - s * game.w) / 2, y: (h - s * game.h) / 2, w: s * game.w, h: s * game.h},
      bay: (side - pad * 2) / R.SLOTS
    };
  }
  const queueH = Math.max(108, Math.min(160, h * 0.21));
  const stopH = Math.max(84, Math.min(124, h * 0.17));
  const stopsTop = queueH + 22;
  const lotTop = stopsTop + stopH + 18;
  const lotH = h - lotTop - pad;
  const s = Math.min((w - pad * 2) / game.w, lotH / game.h);
  const lotW = s * game.w;
  return {
    w, h, pad, queueH, stopH, stopsTop, s, side: w,
    lot: {x: (w - lotW) / 2, y: lotTop + (lotH - s * game.h) / 2, w: lotW, h: s * game.h},
    bay: (w - pad * 2) / R.SLOTS
  };
}
const stopCenter = i => [layout.pad + layout.bay * (i + 0.5), layout.stopsTop + layout.stopH * 0.52];
const stopUnit = () => Math.min(layout.bay * 0.62, layout.stopH * 0.82 / 2.6);
function busCenter(bus) {
  const cells = R.cellsOf(bus), {lot, s} = layout;
  const xs = cells.map(([x]) => x), ys = cells.map(([, y]) => y);
  return [lot.x + (Math.min(...xs) + Math.max(...xs) + 1) / 2 * s, lot.y + (Math.min(...ys) + Math.max(...ys) + 1) / 2 * s];
}
// Where cat number i in the line stands: three rows that snake toward the stops.
function queueSpot(i) {
  const {side: w, pad, queueH} = layout;
  const gap = Math.max(20, Math.min(30, (w - pad * 2) / 12));
  const perRow = Math.floor((w - pad * 2 - gap) / gap);
  const row = Math.floor(i / perRow), col = i % perRow;
  const y = queueH - gap * 0.72 - row * gap * 1.2;
  // Row 0 runs from the right (front) to the left, row 1 back again, and so on.
  const x = row % 2 === 0 ? w - pad - gap * (col + 0.9) : pad + gap * (col + 0.9);
  return {x, y, r: gap * 0.42, row, perRow};
}

// ---------- Drawing helpers ----------
function roundRect(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function shade(hex, k) {
  const n = parseInt(hex.slice(1), 16);
  const c = [n >> 16, n >> 8 & 255, n & 255].map(v => Math.max(0, Math.min(255, Math.round(v * k))));
  return `rgb(${c.join(',')})`;
}
// shut: it blinks, or laughs when it is happy.
function catHead(ctx, x, y, r, fill, shut = '') {
  ctx.beginPath();
  ctx.moveTo(x - r * 0.92, y - r * 0.15);
  ctx.lineTo(x - r * 0.72, y - r * 1.15);
  ctx.lineTo(x - r * 0.2, y - r * 0.78);
  ctx.lineTo(x + r * 0.2, y - r * 0.78);
  ctx.lineTo(x + r * 0.72, y - r * 1.15);
  ctx.lineTo(x + r * 0.92, y - r * 0.15);
  ctx.arc(x, y, r, -0.1, Math.PI + 0.1);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = Math.max(1.4, r * 0.16);
  ctx.lineJoin = 'round';
  ctx.strokeStyle = ink;
  ctx.stroke();
  if (r < 6) return;
  ctx.fillStyle = 'rgba(243,162,180,.9)';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(x + side * r * 0.7, y - r * 0.55);
    ctx.lineTo(x + side * r * 0.68, y - r * 0.92);
    ctx.lineTo(x + side * r * 0.36, y - r * 0.7);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,251,244,.8)';
  ctx.beginPath();
  ctx.ellipse(x, y + r * 0.34, r * 0.42, r * 0.3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(232,73,90,.28)';
  for (const side of [-1, 1]) { ctx.beginPath(); ctx.arc(x + side * r * 0.6, y + r * 0.26, r * 0.15, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = ink;
  if (shut) {
    ctx.beginPath();
    for (const side of [-1, 1]) { const at = x + side * r * 0.36, up = shut === 'glad' ? -0.2 : 0.06; ctx.moveTo(at - r * 0.15, y - r * 0.02); ctx.quadraticCurveTo(at, y + r * up, at + r * 0.15, y - r * 0.02); }
    ctx.lineWidth = Math.max(1.2, r * 0.1);
    ctx.lineCap = 'round';
    ctx.stroke();
  } else for (const side of [-1, 1]) { ctx.beginPath(); ctx.ellipse(x + side * r * 0.36, y - r * 0.06, r * 0.12, r * 0.15, 0, 0, Math.PI * 2); ctx.fill(); }
  if (r >= 9 && !shut) {
    ctx.fillStyle = '#fff';
    for (const side of [-1, 1]) { ctx.beginPath(); ctx.arc(x + side * r * 0.36 + r * 0.04, y - r * 0.12, r * 0.045, 0, Math.PI * 2); ctx.fill(); }
  }
  ctx.beginPath();
  ctx.moveTo(x - r * 0.11, y + r * 0.18);
  ctx.lineTo(x + r * 0.11, y + r * 0.18);
  ctx.lineTo(x, y + r * 0.3);
  ctx.closePath();
  ctx.fillStyle = '#e07a8a';
  ctx.fill();
}
// A bus seen from above and a little from the front, pointing along `angle`, `len` cells long.
function drawBus(ctx, cx, cy, angle, len, unit, color, opts = {}) {
  const L = len * unit - unit * 0.16, W = unit * 0.78, depth = unit * 0.14, r = unit * 0.22;
  const fill = R.COLORS[color].fill;
  ctx.save();
  ctx.globalAlpha = opts.alpha ?? 1;
  ctx.lineJoin = 'round';
  // Shadow on the ground.
  ctx.save();
  ctx.translate(cx + depth * 0.4, cy + depth * 1.7);
  ctx.rotate(angle);
  roundRect(ctx, -L / 2, -W / 2, L, W, r);
  ctx.fillStyle = 'rgba(35,30,55,.18)';
  ctx.fill();
  ctx.restore();
  // Wheels peeking out, then the dark side of the bus: a hint of height.
  ctx.save();
  ctx.translate(cx, cy + depth);
  ctx.rotate(angle);
  ctx.fillStyle = '#35303f';
  for (const wx of [L / 2 - unit * 0.34, -L / 2 + unit * 0.34]) for (const side of [-1, 1]) {
    roundRect(ctx, wx - unit * 0.14, side * W / 2 - unit * 0.07, unit * 0.28, unit * 0.14, unit * 0.06);
    ctx.fill();
  }
  roundRect(ctx, -L / 2, -W / 2, L, W, r);
  ctx.fillStyle = shade(fill, 0.74);
  ctx.fill();
  ctx.restore();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  roundRect(ctx, -L / 2, -W / 2, L, W, r);
  ctx.fillStyle = fill;
  ctx.fill();
  if (opts.lit) { ctx.lineWidth = 4; ctx.strokeStyle = '#fff'; ctx.stroke(); }
  // The roof, the windscreen with a glint, and the lights.
  roundRect(ctx, -L / 2 + unit * 0.11, -W / 2 + unit * 0.11, L - unit * 0.52, W - unit * 0.22, unit * 0.14);
  ctx.fillStyle = shade(fill, 1.12);
  ctx.fill();
  roundRect(ctx, L / 2 - unit * 0.33, -W / 2 + unit * 0.1, unit * 0.2, W - unit * 0.2, unit * 0.07);
  ctx.fillStyle = '#e3f4fb';
  ctx.fill();
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(L / 2 - unit * 0.055, side * W * 0.32, unit * 0.05, 0, Math.PI * 2);
    ctx.fillStyle = '#fff3b0';
    ctx.fill();
  }
  if (opts.seats) {
    // Seats as little windows; the cats that got on look out.
    const {cap, filled} = opts.seats, rows = 2, per = cap / rows;
    const span = L - unit * 0.62, seat = Math.min(span / per, (W - unit * 0.24) / rows);
    for (let i = 0; i < cap; i++) {
      const col = Math.floor(i / rows), row = i % rows;
      const sx = -L / 2 + unit * 0.17 + seat * (col + 0.5), sy = -W / 2 + unit * 0.12 + (W - unit * 0.24) * (row + 0.5) / rows;
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(-angle);
      if (i < filled) catHead(ctx, 0, seat * 0.08, seat * 0.38, fill);
      else { ctx.beginPath(); ctx.arc(0, 0, seat * 0.24, 0, Math.PI * 2); ctx.fillStyle = 'rgba(53,36,47,.16)'; ctx.fill(); }
      ctx.restore();
    }
  } else {
    // A white arrow says which way it drives.
    const a = Math.min(unit * 0.3, L * 0.22);
    ctx.beginPath();
    ctx.moveTo(-L * 0.26, 0);
    ctx.lineTo(L * 0.1, 0);
    ctx.moveTo(L * 0.1 - a * 0.7, -a * 0.7);
    ctx.lineTo(L * 0.1 + a * 0.05, 0);
    ctx.lineTo(L * 0.1 - a * 0.7, a * 0.7);
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = Math.max(3.4, unit * 0.125);
    ctx.stroke();
  }
  ctx.restore();
}
// A striped awning over the stops, with scalloped edges.
function awning(ctx, x, y, w, hgt) {
  const n = Math.max(6, Math.round(w / 18)), stripe = w / n;
  ctx.save();
  roundRect(ctx, x, y, w, hgt, [12, 12, 0, 0]);
  ctx.clip();
  for (let i = 0; i < n; i++) { ctx.fillStyle = i % 2 ? (isDoom() ? '#1c2621' : '#fff') : (isDoom() ? '#7cf06a' : season()?.accent || '#d8702c'); ctx.fillRect(x + i * stripe, y, stripe + 0.5, hgt); }
  ctx.restore();
  for (let i = 0; i < n; i++) {
    ctx.beginPath();
    ctx.arc(x + i * stripe + stripe / 2, y + hgt - 0.5, stripe / 2 + 0.2, 0, Math.PI);
    ctx.fillStyle = i % 2 ? (isDoom() ? '#1c2621' : '#fff') : (isDoom() ? '#7cf06a' : season()?.accent || '#d8702c');
    ctx.fill();
  }
}
// ---------- Frame ----------
function draw(time) {
  const {ctx, w, h} = fitCanvas(canvas);
  layout = measure(w, h);
  const D = isDoom(), tone = paper();
  ctx.clearRect(0, 0, w, h);
  // Doemsdag: northern lights and a meteor high over the lot.
  if (D) {
    aurora(ctx, w, 0, Math.min(140, h * .2), calm() ? 0 : time);
    const k = (time % 5200) / 5200;
    if (!calm() && k < .4) meteor(ctx, w * (.95 - k * 1.6), h * (.02 + k * .25), 5, Math.PI * .82, Math.min(1, (.4 - k) * 6));
  }
  queueShift = Math.max(0, queueShift - 0.18);

  // The line of cats winds toward the stops; the front cat stands on a light spot.
  const first = queueSpot(0);
  // When the line is longer than three rows, the last spot shows how many more are waiting.
  const room = first.perRow * 3, shown = game.queue.length > room ? room - 1 : game.queue.length;
  for (let i = shown - 1; i >= 0; i--) {
    // Right after a cat got on, the others are still a step behind: they slide forward.
    const {x, y, r} = queueSpot(calm() ? i : i + queueShift);
    // The first one can hardly wait. The others sway and blink, and jump when a bus drives off.
    const glad = !calm() && time < cheer, blinks = !calm() && (time + i * 1370) % 4300 < 130;
    const hop = calm() ? 0 : i === 0 ? Math.abs(Math.sin(time / 180)) * 3 : glad ? Math.abs(Math.sin(time / 95 - i * .45)) * r * .55 : Math.sin(time / 430 + i * 1.3) * .8;
    if (i === 0) {
      ctx.beginPath();
      ctx.arc(x, y - r * 0.05, r * 1.85, 0, Math.PI * 2);
      ctx.fillStyle = tone.bay;
      ctx.fill();
    }
    catHead(ctx, x, y - hop, i === 0 ? r * 1.3 : r, R.COLORS[game.queue[i]].fill, glad ? 'glad' : blinks ? 'blink' : '');
  }
  if (game.queue.length > shown) {
    const spot = queueSpot(shown), label = '+' + (game.queue.length - shown);
    ctx.font = font(14);
    ctx.fillStyle = tone.text;
    ctx.textAlign = 'center';
    ctx.fillText(label, spot.x, spot.y + 5);
  }

  // The stops: five bays under a striped awning.
  const arriving = new Set(anims.filter(a => a.kind === 'drive').map(a => a.slot));
  const danger = !ended && game.slots.filter(s => !s).length <= 1;
  const pulse = calm() ? 1 : 0.55 + 0.45 * Math.sin(time / 160);
  for (let i = 0; i < R.SLOTS; i++) {
    const [x, y] = stopCenter(i), u = stopUnit();
    roundRect(ctx, x - layout.bay * 0.44, y - layout.stopH * 0.46, layout.bay * 0.88, layout.stopH * 0.94, 14);
    ctx.fillStyle = tone.bay;
    ctx.fill();
    if (danger && !game.slots[i]) { ctx.fillStyle = `rgba(226,74,90,${0.14 + 0.2 * pulse})`; ctx.fill(); }
    const stop = game.slots[i];
    if (stop && !arriving.has(i)) drawBus(ctx, x, y, -Math.PI / 2, stop.bus.len, u, stop.bus.color, {seats: {cap: stop.bus.cap, filled: stop.filled}});
    else {
      ctx.font = font(Math.min(22, layout.bay * 0.3));
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = tone.faint;
      ctx.fillText(String(i + 1), x, y);
      ctx.textBaseline = 'alphabetic';
    }
  }
  awning(ctx, layout.pad, layout.stopsTop - 13, layout.side - layout.pad * 2, 10);

  // The lot: one quiet field with a line between the places.
  const {lot, s} = layout;
  roundRect(ctx, lot.x - 7, lot.y - 7, lot.w + 14, lot.h + 14, 24);
  ctx.fillStyle = D ? '#1a231e' : tone.lot;
  ctx.fill();
  ctx.strokeStyle = D ? 'rgba(124,240,106,.38)' : tone.line;
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (let x = 1; x < game.w; x++) { ctx.moveTo(lot.x + x * s, lot.y + 8); ctx.lineTo(lot.x + x * s, lot.y + lot.h - 8); }
  for (let y = 1; y < game.h; y++) { ctx.moveTo(lot.x + 8, lot.y + y * s); ctx.lineTo(lot.x + lot.w - 8, lot.y + y * s); }
  ctx.stroke();
  // Buses on the lot, back to front so the front ones overlap.
  const moving = new Set(anims.filter(a => a.bus).map(a => a.bus.id));
  if (!calm() && time > rumble.next && game.buses.length) rumble = {id: game.buses[Math.floor(Math.random() * game.buses.length)].id, from: time, next: time + 2600 + Math.random() * 3200};
  for (const bus of [...game.buses].sort((a, b) => busCenter(a)[1] - busCenter(b)[1])) {
    if (moving.has(bus.id)) continue;
    const [cx, cy] = busCenter(bus), size = calm() ? 1 : pop((time - opened - 120 - (cx + cy) * .75) / 380), shiver = bus.id === rumble.id && time - rumble.from < 520 ? Math.sin(time / 16) * .035 : 0;
    if (size <= 0) continue;
    drawBus(ctx, cx, cy, ANGLE[bus.dir] + shiver, bus.len, s * size, bus.color, {lit: flash && flash.id === bus.id && time < flash.until});
  }

  // Animations on top.
  anims = anims.filter(a => {
    const k = Math.min(1, (time - a.start) / a.dur);
    a.run(ctx, k, time);
    if (k >= 1) a.done?.();
    return k < 1;
  });
  drawFx(ctx, time);
}

// ---------- Little effects: stars and words ----------
function burst(x, y, word) {
  if (word) word = globalThis.Language?.t(word) ?? word;
  const now = performance.now();
  if (word) fx.push({kind: 'word', x, y, word, start: now, dur: 900});
  if (calm()) return;
  for (let i = 0; i < 9; i++) {
    const a = i / 9 * Math.PI * 2;
    fx.push({kind: 'star', x, y, vx: Math.cos(a) * 70, vy: Math.sin(a) * 70 - 30, start: now, dur: 600, color: ['#f9c04a', '#fff', '#ee86a0'][i % 3]});
  }
}
function ring(x, y) {
  if (!calm()) fx.push({kind: 'ring', x, y, start: performance.now(), dur: 380});
}
function starPath(ctx, x, y, r) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r;
    ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  ctx.closePath();
}
function drawFx(ctx, time) {
  fx = fx.filter(f => time - f.start < f.dur);
  for (const f of fx) {
    const t = Math.max(0, (time - f.start) / f.dur);
    ctx.globalAlpha = 1 - t * t;
    if (f.kind === 'star') {
      const sec = t * f.dur / 1000;
      starPath(ctx, f.x + f.vx * sec, f.y + f.vy * sec + 120 * sec * sec, 7 * (1 - t * 0.4));
      ctx.fillStyle = f.color;
      ctx.fill();
    } else if (f.kind === 'ring') {
      ctx.beginPath();
      ctx.arc(f.x, f.y, 10 + t * 26, 0, Math.PI * 2);
      ctx.lineWidth = 3 * (1 - t);
      ctx.strokeStyle = '#fffbf4';
      ctx.stroke();
    } else if (f.kind === 'puff') {
      ctx.beginPath();
      ctx.arc(f.x + f.vx * t, f.y + f.vy * t, f.r * (0.6 + t * 1.2), 0, Math.PI * 2);
      ctx.fillStyle = night() ? 'rgba(180,170,190,.5)' : 'rgba(255,253,248,.85)';
      ctx.fill();
    } else if (f.kind === 'heart') {
      const x = f.x + Math.sin(t * 6 + f.vx) * 6, y = f.y - t * 46, s = 7 * (0.6 + Math.min(1, t * 4) * 0.4);
      ctx.beginPath();
      ctx.moveTo(x, y + s * 0.9);
      ctx.bezierCurveTo(x - s * 1.4, y - s * 0.1, x - s * 0.7, y - s * 1.2, x, y - s * 0.4);
      ctx.bezierCurveTo(x + s * 0.7, y - s * 1.2, x + s * 1.4, y - s * 0.1, x, y + s * 0.9);
      ctx.fillStyle = f.color;
      ctx.fill();
    } else {
      const big = f.size || 26;
      const y = f.y - 34 - t * 26, size = big * Math.min(1, t * 6) * (1 + 0.15 * Math.sin(Math.min(1, t * 3) * Math.PI));
      ctx.font = font(size);
      ctx.textAlign = 'center';
      // A dark label with light letters, kept on screen near the edges.
      const half = ctx.measureText(f.word).width / 2 + size * .6, x = Math.max(half + 4, Math.min(layout.w - half - 4, f.x));
      roundRect(ctx, x - half, y - size * .98, half * 2, size * 1.45, size * .72);
      ctx.fillStyle = '#35242f';
      ctx.fill();
      ctx.fillStyle = f.color || '#ffd873';
      ctx.fillText(f.word, x, y);
    }
  }
  ctx.globalAlpha = 1;
}
const night = () => dark();
function word(x, y, text, color, size = 26) {
  text = globalThis.Language?.t(text) ?? text;
  fx.push({kind: 'word', x, y, word: text, color, size, start: performance.now(), dur: 900});
}
function hearts(x, y, color) {
  if (calm()) return;
  const now = performance.now();
  for (let i = 0; i < 4; i++) fx.push({kind: 'heart', x: x + (i - 1.5) * 12, y: y - 6, vx: i * 1.7, color, start: now + i * 70, dur: 900});
}
// ---------- Moving buses ----------
function driveOut(bus, slot) {
  const from = busCenter(bus), [dx, dy] = R.DIRS[bus.dir], {lot, s} = layout;
  // Straight ahead to just past the edge of the lot, then to the stop.
  const exit = [
    dx > 0 ? lot.x + lot.w + s * 0.8 : dx < 0 ? lot.x - s * 0.8 : from[0],
    dy > 0 ? lot.y + lot.h + s * 0.8 : dy < 0 ? lot.y - s * 0.5 : from[1]
  ];
  const go = Math.hypot(exit[0] - from[0], exit[1] - from[1]);
  const anim = {kind: 'drive', bus, slot, start: performance.now(), dur: calm() ? 1 : 420 + go * 0.9};
  anim.run = (ctx, k) => {
    const to = stopCenter(slot), split = 0.5;
    let x, y, angle, unit;
    if (k < split) {
      const t = k / split;
      x = from[0] + (exit[0] - from[0]) * t; y = from[1] + (exit[1] - from[1]) * t;
      angle = ANGLE[bus.dir]; unit = s;
    } else {
      const t = (k - split) / (1 - split), e = t * t * (3 - 2 * t);
      x = exit[0] + (to[0] - exit[0]) * e; y = exit[1] + (to[1] - exit[1]) * e;
      // Turn smoothly toward "up".
      let turn = -Math.PI / 2 - ANGLE[bus.dir];
      turn = Math.atan2(Math.sin(turn), Math.cos(turn));
      angle = ANGLE[bus.dir] + turn * e; unit = s + (stopUnit() - s) * e;
    }
    drawBus(ctx, x, y, angle, bus.len, unit, bus.color);
    // Little clouds from the exhaust.
    const now = performance.now();
    if (!calm() && k < 0.95 && now - (anim.puffed || 0) > 45) {
      anim.puffed = now;
      const back = bus.len * unit / 2;
      fx.push({kind: 'puff', x: x - Math.cos(angle) * back, y: y - Math.sin(angle) * back, vx: -Math.cos(angle) * 14 + (Math.random() - 0.5) * 8,
        vy: -Math.sin(angle) * 14 - 6, r: unit * 0.12, start: now, dur: 420});
    }
  };
  anims.push(anim);
}
function bump(bus, blockerId) {
  const other = game.buses.find(b => b.id === blockerId);
  const [dx, dy] = R.DIRS[bus.dir], {s} = layout;
  // How far it can roll before touching the bus in the way.
  const ray = R.rayOf(bus, game.w, game.h);
  const otherCells = new Set(R.cellsOf(other).map(c => c + ''));
  const free = ray.findIndex(c => otherCells.has(c + ''));
  const room = (free + 0.12) * s;
  const from = busCenter(bus);
  flash = {id: blockerId, until: performance.now() + 500};
  anims.push({kind: 'bump', bus, start: performance.now(), dur: calm() ? 1 : 360, run(ctx, k) {
    const d = Math.sin(Math.PI * k) * room;
    drawBus(ctx, from[0] + dx * d, from[1] + dy * d, ANGLE[bus.dir], bus.len, s, bus.color);
  }});
}
function leave(bus, slot) {
  const [x, y] = stopCenter(slot), u = stopUnit();
  cheer = performance.now() + 900;
  mood(conductor, 'glad', 1100);
  jump(conductor, 16);
  hearts(x, y - u * 0.6, R.COLORS[bus.color].fill);
  anims.push({kind: 'leave', start: performance.now(), dur: calm() ? 1 : 520, run(ctx, k) {
    drawBus(ctx, x + k * k * layout.w * 0.9, y, -Math.PI / 2 + k * Math.PI / 2, bus.len, u, bus.color, {seats: {cap: bus.cap, filled: bus.cap}, alpha: 1 - k * 0.6});
  }});
}
function hop(color, slot) {
  const from = queueSpot(0), to = stopCenter(slot);
  anims.push({kind: 'hop', start: performance.now(), dur: calm() ? 1 : 230, run(ctx, k) {
    const e = k * k * (3 - 2 * k);
    const x = from.x + (to[0] - from.x) * e, y = from.y + (to[1] - from.y) * e - Math.sin(Math.PI * k) * 34;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.sin(Math.PI * k) * 0.5 * (to[0] < from.x ? -1 : 1));
    ctx.scale(1 + Math.sin(Math.PI * k) * 0.12, 1 - Math.sin(Math.PI * k) * 0.08);
    catHead(ctx, 0, 0, from.r, R.COLORS[color].fill);
    ctx.restore();
  }});
}

// ---------- Play ----------
function tapAt(x, y) {
  if (ended || !layout) return;
  const {lot, s} = layout;
  const gx = (x - lot.x) / s, gy = (y - lot.y) / s;
  const bus = game.buses.find(b => R.cellsOf(b).some(([cx, cy]) => gx >= cx - 0.08 && gx < cx + 1.08 && gy >= cy - 0.08 && gy < cy + 1.08));
  if (!bus || anims.some(a => a.bus && a.bus.id === bus.id)) return;
  const result = R.tap(game, bus.id);
  if (result.ok) { buzz(10); sfx.vroom(); driveOut(bus, result.slot); }
  else if (result.blocked !== undefined) {
    buzz(25);
    sfx.honk();
    bumps++;
    logRun('bus-gaaf', false);
    side.fright();
    bump(bus, result.blocked);
    const [cx, cy] = busCenter(bus);
    word(cx, cy + 10, 'Toet!', '#fffbf4', 20);
    mood(conductor, 'small', 900);
    shake(conductor);
  }
  else if (result.full) { buzz(25); sfx.warn(); toast('Alle haltes zijn bezet. Wacht tot er een bus vertrekt.'); }
  // One warning per level when only one stop is left.
  const free = game.slots.filter(s => !s).length;
  if (free <= 1 && !warned && game.queue.length) { warned = true; sfx.warn(); toast('Let op: nog maar één halte vrij!'); }
  if (free >= 3) warned = false;
  hud();
}
canvas.addEventListener('pointerup', event => {
  const box = canvas.getBoundingClientRect();
  tapAt(event.clientX - box.left, event.clientY - box.top);
});

function tick(time) {
  // Cats get on one by one, but only while no bus is still on its way to a stop.
  if (!ended && time - lastBoard > (calm() ? 60 : 120) && !anims.some(a => a.kind === 'drive')) {
    const result = R.board(game);
    if (result) {
      lastBoard = time;
      queueShift = 1;
      // Battlepass quests: only counts, nothing else leaves this game.
      logQuest({'bus-katten': 1, 'bus-bussen': result.left ? 1 : 0});
      hop(result.color, result.slot);
      const [sx, sy] = stopCenter(result.slot);
      ring(sx, sy);
      sfx.board(game.boarded);
      if (result.left) {
        leave(result.bus, result.slot);
        side.drive(R.COLORS[result.bus.color].fill, .35);
        buzz(14);
        // Buses that fill up quickly after each other make a combo.
        combo = time - lastLeave < 2200 ? combo + 1 : 1;
        lastLeave = time;
        if (combo > 1) { burst(sx, sy, 'Combo x' + combo); sfx.combo(combo); }
        else { burst(sx, sy, ['Vol!', 'Miauw!', 'Rijden!'][game.boarded % 3]); sfx.full(); }
      }
      hud();
    } else if (!anims.length) {
      if (R.won(game)) finish(true);
      else if (R.lost(game)) finish(false);
    }
  }
  draw(time);
  requestAnimationFrame(tick);
}

function hud() {
  $('level').textContent = level;
  $('left').textContent = game.queue.length + (game.queue.length === 1 ? ' kat' : ' katten');
  $('progress').style.width = (game.boarded / game.total * 100) + '%';
}
function finish(won) {
  ended = true;
  if (won) {
    buzz(30);
    sfx.win();
    side.parade(R.COLORS.slice(0, 5).map(({fill}) => fill));
    // Stars: three without a single bump, two with at most two bumps.
    const stars = bumps === 0 ? 3 : bumps <= 2 ? 2 : 1;
    $('done-stars').replaceChildren(...[0, 1, 2].map(i => {
      const star = document.createElement('i');
      star.className = i < stars ? 'on' : '';
      star.style.animationDelay = 0.25 + i * 0.22 + 's';
      return star;
    }));
    $('done-stars').setAttribute('aria-label', stars + ' van de 3 sterren');
    $('done-text').textContent = 'Level ' + level + ' gehaald' + (stars === 3 ? ', zonder één keer te botsen!' : bumps === 1 ? '. Je botste één keer.' : '. Je botste ' + bumps + ' keer.');
    level++;
    save.save({level, seen: true});
    logQuest({'bus-levels': 1});
    if (!bumps) { logRun('bus-gaaf', true); logQuest({'bus-gaafst': 1}); }
    $('done').showModal();
    confetti(60);
  } else {
    sfx.lose();
    $('stuck').showModal();
  }
}
function start() {
  game = R.makeLevel(level);
  anims = [];
  fx = [];
  ended = false;
  flash = null;
  bumps = 0;
  combo = 0;
  warned = false;
  open();
  for (const id of ['done', 'stuck']) if ($(id).open) $(id).close();
  hud();
}

// The buses pop up on the lot and the line of cats walks in.
function open() {
  opened = performance.now();
  cheer = 0;
  queueShift = calm() ? 0 : 13;
  rumble = {id: null, from: 0, next: opened + 4000};
}

$('next').onclick = start;
$('retry').onclick = start;
$('restart').onclick = () => { start(); toast('Level ' + level + ' opnieuw.'); };
$('help').onclick = () => $('intro').showModal();
hud();
open();
// For tests: the level and where a bus is on screen.
canvas.busGame = {game: () => game, center: bus => busCenter(bus), level: () => level};
if (!data.seen) { $('intro').showModal(); save.save({level, seen: true}); }
requestAnimationFrame(tick);
music.start('bus');
