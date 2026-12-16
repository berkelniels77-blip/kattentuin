// Kattenbus: the screen. Rules live in rules.mjs; this file draws the lot, the stops and the line of cats.
import * as R from './rules.mjs';
import {store, buzz, calm, dark, toast, fitCanvas} from '../kit.mjs';

const $ = id => document.getElementById(id);
const save = store('bus.001');
const data = save.load({});
let level = Math.max(1, Math.min(999, Number(data.level) || 1));
let game = R.makeLevel(level);
const canvas = $('lot');
const ink = '#4a302b';
const ANGLE = {E: 0, S: Math.PI / 2, W: Math.PI, N: -Math.PI / 2};

let anims = [];
let lastBoard = 0, queueShift = 0, flash = null, ended = false, layout = null;

// ---------- Layout ----------
function measure(w, h) {
  const pad = 8;
  const queueH = Math.max(96, Math.min(150, h * 0.2));
  const stopH = Math.max(84, Math.min(124, h * 0.17));
  const stopsTop = queueH + 6;
  const lotTop = stopsTop + stopH + 18;
  const lotH = h - lotTop - pad;
  const s = Math.min((w - pad * 2) / game.w, lotH / game.h);
  const lotW = s * game.w;
  return {
    w, h, pad, queueH, stopH, stopsTop, s,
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
  const {w, pad, queueH} = layout;
  const gap = Math.max(20, Math.min(30, (w - pad * 2) / 12));
  const perRow = Math.floor((w - pad * 2 - gap) / gap);
  const row = Math.floor(i / perRow), col = i % perRow;
  const y = queueH - gap * 0.75 - row * gap * 1.02;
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
function catHead(ctx, x, y, r, fill) {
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
  ctx.strokeStyle = ink;
  ctx.stroke();
  if (r < 6) return;
  ctx.fillStyle = ink;
  for (const dx of [-0.36, 0.36]) { ctx.beginPath(); ctx.arc(x + dx * r, y - r * 0.08, r * 0.12, 0, Math.PI * 2); ctx.fill(); }
  ctx.beginPath();
  ctx.moveTo(x - r * 0.1, y + r * 0.2);
  ctx.lineTo(x + r * 0.1, y + r * 0.2);
  ctx.lineTo(x, y + r * 0.32);
  ctx.closePath();
  ctx.fillStyle = '#e07a8a';
  ctx.fill();
}
// A bus seen from above and a little from the front, pointing along `angle`, `len` cells long.
function drawBus(ctx, cx, cy, angle, len, unit, color, opts = {}) {
  const L = len * unit - unit * 0.16, W = unit * 0.78, depth = unit * 0.14, r = unit * 0.2;
  const fill = R.COLORS[color].fill;
  ctx.save();
  ctx.globalAlpha = opts.alpha ?? 1;
  // Shadow on the ground, then the dark side, then the roof: a hint of height.
  ctx.save();
  ctx.translate(cx, cy + depth * 1.6);
  ctx.rotate(angle);
  roundRect(ctx, -L / 2, -W / 2, L, W, r);
  ctx.fillStyle = 'rgba(42,28,30,.22)';
  ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.translate(cx, cy + depth);
  ctx.rotate(angle);
  roundRect(ctx, -L / 2, -W / 2, L, W, r);
  ctx.fillStyle = shade(fill, 0.72);
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = ink;
  ctx.stroke();
  ctx.restore();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  roundRect(ctx, -L / 2, -W / 2, L, W, r);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = opts.lit ? 3.4 : 2;
  ctx.strokeStyle = opts.lit ? '#e8495a' : ink;
  ctx.stroke();
  // Windscreen at the front, side windows, a light roof panel.
  roundRect(ctx, L / 2 - unit * 0.3, -W / 2 + unit * 0.1, unit * 0.18, W - unit * 0.2, unit * 0.06);
  ctx.fillStyle = '#bfe3ee';
  ctx.fill();
  ctx.lineWidth = 1.4;
  ctx.stroke();
  roundRect(ctx, -L / 2 + unit * 0.14, -W / 2 + unit * 0.16, L - unit * 0.56, W - unit * 0.32, unit * 0.1);
  ctx.fillStyle = shade(fill, 1.12);
  ctx.fill();
  if (opts.seats) {
    // Seats as little windows; the cats that got on look out.
    const {cap, filled} = opts.seats, rows = 2, per = cap / rows;
    const span = L - unit * 0.7, seat = Math.min(span / per, (W - unit * 0.32) / rows);
    for (let i = 0; i < cap; i++) {
      const col = Math.floor(i / rows), row = i % rows;
      const sx = -L / 2 + unit * 0.2 + seat * (col + 0.5), sy = -W / 2 + unit * 0.16 + (W - unit * 0.32) * (row + 0.5) / rows;
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(-angle);
      if (i < filled) catHead(ctx, 0, seat * 0.08, seat * 0.34, fill);
      else { ctx.beginPath(); ctx.arc(0, 0, seat * 0.22, 0, Math.PI * 2); ctx.fillStyle = 'rgba(74,48,43,.18)'; ctx.fill(); }
      ctx.restore();
    }
  } else {
    // A white arrow on the roof says which way it drives.
    const a = Math.min(unit * 0.3, L * 0.22);
    ctx.beginPath();
    ctx.moveTo(-L * 0.24, 0);
    ctx.lineTo(L * 0.12, 0);
    ctx.moveTo(L * 0.12 - a * 0.7, -a * 0.7);
    ctx.lineTo(L * 0.12 + a * 0.05, 0);
    ctx.lineTo(L * 0.12 - a * 0.7, a * 0.7);
    ctx.strokeStyle = '#fffbf4';
    ctx.lineWidth = Math.max(3, unit * 0.12);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
  }
  ctx.restore();
}

// ---------- Frame ----------
function draw(time) {
  const {ctx, w, h} = fitCanvas(canvas);
  layout = measure(w, h);
  const night = dark();
  ctx.clearRect(0, 0, w, h);
  queueShift = Math.max(0, queueShift - 0.18);

  // The waiting line on a sandy path.
  const first = queueSpot(0);
  ctx.fillStyle = night ? '#3a3226' : '#ecd3a5';
  for (let row = 0; row < 3; row++) {
    const y = queueSpot(row * first.perRow).y;
    roundRect(ctx, layout.pad, y - first.r * 1.45, w - layout.pad * 2, first.r * 2.5, first.r * 1.2);
    ctx.fill();
  }
  const shown = Math.min(game.queue.length, first.perRow * 3);
  for (let i = shown - 1; i >= 0; i--) {
    // Right after a cat got on, the others are still a step behind: they slide forward.
    const {x, y, r} = queueSpot(calm() ? i : i + queueShift);
    const hop = !calm() && i === 0 ? Math.abs(Math.sin(time / 180)) * 3 : 0;
    catHead(ctx, x, y - hop, i === 0 ? r * 1.15 : r, R.COLORS[game.queue[i]].fill);
  }
  if (game.queue.length > shown) {
    const spot = queueSpot(shown - 1);
    ctx.font = '900 13px ui-rounded, system-ui, sans-serif';
    ctx.fillStyle = night ? '#f4e8da' : ink;
    ctx.textAlign = 'center';
    ctx.fillText('+' + (game.queue.length - shown), spot.x + (spot.row % 2 ? 1 : -1) * spot.r * 2.4, spot.y + 4);
  }

  // The stops: a pavement with five bays.
  roundRect(ctx, layout.pad, layout.stopsTop, w - layout.pad * 2, layout.stopH, 16);
  ctx.fillStyle = night ? '#352c3c' : '#f3e8da';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = ink;
  ctx.stroke();
  const arriving = new Set(anims.filter(a => a.kind === 'drive').map(a => a.slot));
  for (let i = 0; i < R.SLOTS; i++) {
    const [x, y] = stopCenter(i), u = stopUnit();
    ctx.setLineDash([5, 5]);
    roundRect(ctx, x - layout.bay * 0.42, y - layout.stopH * 0.42, layout.bay * 0.84, layout.stopH * 0.84, 10);
    ctx.strokeStyle = night ? '#6b5a72' : '#cdb89e';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.setLineDash([]);
    const stop = game.slots[i];
    if (stop && !arriving.has(i)) drawBus(ctx, x, y, -Math.PI / 2, stop.bus.len, u, stop.bus.color, {seats: {cap: stop.bus.cap, filled: stop.filled}});
  }

  // The lot: paving with a grid of parking spaces.
  const {lot, s} = layout;
  roundRect(ctx, lot.x - 6, lot.y - 6, lot.w + 12, lot.h + 12, 18);
  ctx.fillStyle = night ? '#2a2330' : '#e6dccd';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = ink;
  ctx.stroke();
  ctx.strokeStyle = night ? 'rgba(255,255,255,.07)' : 'rgba(74,48,43,.1)';
  ctx.lineWidth = 1.5;
  for (let x = 1; x < game.w; x++) { ctx.beginPath(); ctx.moveTo(lot.x + x * s, lot.y + 4); ctx.lineTo(lot.x + x * s, lot.y + lot.h - 4); ctx.stroke(); }
  for (let y = 1; y < game.h; y++) { ctx.beginPath(); ctx.moveTo(lot.x + 4, lot.y + y * s); ctx.lineTo(lot.x + lot.w - 4, lot.y + y * s); ctx.stroke(); }
  // Buses on the lot, back to front so the front ones overlap.
  const moving = new Set(anims.filter(a => a.bus).map(a => a.bus.id));
  for (const bus of [...game.buses].sort((a, b) => busCenter(a)[1] - busCenter(b)[1])) {
    if (moving.has(bus.id)) continue;
    const [cx, cy] = busCenter(bus);
    drawBus(ctx, cx, cy, ANGLE[bus.dir], bus.len, s, bus.color, {lit: flash && flash.id === bus.id && time < flash.until});
  }

  // Animations on top.
  anims = anims.filter(a => {
    const k = Math.min(1, (time - a.start) / a.dur);
    a.run(ctx, k, time);
    if (k >= 1) a.done?.();
    return k < 1;
  });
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
  anims.push({kind: 'leave', start: performance.now(), dur: calm() ? 1 : 520, run(ctx, k) {
    drawBus(ctx, x + k * k * layout.w * 0.9, y, -Math.PI / 2 + k * Math.PI / 2, bus.len, u, bus.color, {seats: {cap: bus.cap, filled: bus.cap}, alpha: 1 - k * 0.6});
  }});
}
function hop(color, slot) {
  const from = queueSpot(0), to = stopCenter(slot);
  anims.push({kind: 'hop', start: performance.now(), dur: calm() ? 1 : 200, run(ctx, k) {
    const x = from.x + (to[0] - from.x) * k, y = from.y + (to[1] - from.y) * k - Math.sin(Math.PI * k) * 26;
    catHead(ctx, x, y, from.r, R.COLORS[color].fill);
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
  if (result.ok) { buzz(10); driveOut(bus, result.slot); }
  else if (result.blocked !== undefined) { buzz(25); bump(bus, result.blocked); }
  else if (result.full) { buzz(25); toast('Alle haltes zijn bezet. Wacht tot er een bus vol is.'); }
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
      hop(result.color, result.slot);
      if (result.left) { leave(result.bus, result.slot); buzz(14); }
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
    $('done-title').textContent = 'Level ' + level + ' klaar!';
    $('done-text').textContent = game.total + ' katten zijn met de bus mee. Op naar level ' + (level + 1) + '!';
    level++;
    save.save({level, seen: true});
    $('done').showModal();
  } else {
    $('stuck').showModal();
  }
}
function start() {
  game = R.makeLevel(level);
  anims = [];
  ended = false;
  flash = null;
  for (const id of ['done', 'stuck']) if ($(id).open) $(id).close();
  hud();
}

$('next').onclick = start;
$('retry').onclick = start;
$('restart').onclick = () => { start(); toast('Level ' + level + ' opnieuw.'); };
$('help').onclick = () => $('intro').showModal();
hud();
// For tests: the level and where a bus is on screen.
canvas.busGame = {game: () => game, center: bus => busCenter(bus), level: () => level};
if (!data.seen) { $('intro').showModal(); save.save({level, seen: true}); }
requestAnimationFrame(tick);
