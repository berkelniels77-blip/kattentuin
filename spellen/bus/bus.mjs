// Kattenbus: the screen. Rules live in rules.mjs; this file draws the lot, the stops and the line of cats.
import * as R from './rules.mjs';
import {store, buzz, calm, dark, toast, fitCanvas, confetti, season, isDoom, meteor, aurora, chosenCat} from '../kit.mjs';
import {logQuest} from '../../questlog.mjs';
import {sfx} from '../sfx.mjs';
// Your chosen cat is the conductor, next to the progress bar.
document.getElementById('me').src = chosenCat().art;

const $ = id => document.getElementById(id);
const save = store('bus.001');
const data = save.load({});
let level = Math.max(1, Math.min(999, Number(data.level) || 1));
let game = R.makeLevel(level);
const canvas = $('lot');
const ink = '#4a302b';
const ANGLE = {E: 0, S: Math.PI / 2, W: Math.PI, N: -Math.PI / 2};

let anims = [];
let lastBoard = 0, queueShift = 0, flash = null, ended = false, layout = null, fx = [];
// Bumps cost stars; buses that fill up shortly after each other make a combo; one warning when the stops run out.
let bumps = 0, combo = 0, lastLeave = -1e9, warned = false, intro = performance.now();

// ---------- Layout ----------
function measure(w, h) {
  const pad = 8;
  const queueH = Math.max(108, Math.min(160, h * 0.21));
  const stopH = Math.max(84, Math.min(124, h * 0.17));
  const stopsTop = queueH + 22;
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
  for (const side of [-1, 1]) { ctx.beginPath(); ctx.ellipse(x + side * r * 0.36, y - r * 0.06, r * 0.12, r * 0.15, 0, 0, Math.PI * 2); ctx.fill(); }
  if (r >= 9) {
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
  ctx.translate(cx + depth * 0.5, cy + depth * 1.9);
  ctx.rotate(angle);
  roundRect(ctx, -L / 2, -W / 2, L, W, r);
  ctx.fillStyle = 'rgba(20,12,16,.3)';
  ctx.fill();
  ctx.restore();
  // Wheels peeking out, then the dark side of the bus: a hint of height.
  ctx.save();
  ctx.translate(cx, cy + depth);
  ctx.rotate(angle);
  ctx.fillStyle = '#2f2426';
  for (const wx of [L / 2 - unit * 0.34, -L / 2 + unit * 0.34]) for (const side of [-1, 1]) {
    roundRect(ctx, wx - unit * 0.14, side * W / 2 - unit * 0.08, unit * 0.28, unit * 0.16, unit * 0.06);
    ctx.fill();
  }
  roundRect(ctx, -L / 2, -W / 2, L, W, r);
  ctx.fillStyle = shade(fill, 0.7);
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
  ctx.lineWidth = opts.lit ? 3.6 : 2;
  ctx.strokeStyle = opts.lit ? '#e8495a' : ink;
  ctx.stroke();
  // A light roof panel, the windscreen with a glint, headlights and tail lights.
  roundRect(ctx, -L / 2 + unit * 0.14, -W / 2 + unit * 0.15, L - unit * 0.56, W - unit * 0.3, unit * 0.12);
  ctx.fillStyle = shade(fill, 1.13);
  ctx.fill();
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = 'rgba(74,48,43,.25)';
  ctx.stroke();
  roundRect(ctx, L / 2 - unit * 0.32, -W / 2 + unit * 0.09, unit * 0.2, W - unit * 0.18, unit * 0.07);
  ctx.fillStyle = '#bfe3ee';
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = ink;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(L / 2 - unit * 0.26, -W / 2 + unit * 0.18);
  ctx.lineTo(L / 2 - unit * 0.17, -W / 2 + unit * 0.3);
  ctx.strokeStyle = 'rgba(255,255,255,.85)';
  ctx.lineWidth = Math.max(1.2, unit * 0.035);
  ctx.lineCap = 'round';
  ctx.stroke();
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(L / 2 - unit * 0.055, side * W * 0.33, unit * 0.055, 0, Math.PI * 2);
    ctx.fillStyle = '#fff6a0';
    ctx.fill();
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = ink;
    ctx.stroke();
    roundRect(ctx, -L / 2 + unit * 0.01, side * W * 0.3 - unit * 0.06, unit * 0.06, unit * 0.12, 2);
    ctx.fillStyle = '#e8495a';
    ctx.fill();
  }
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
      if (i < filled) catHead(ctx, 0, seat * 0.08, seat * 0.36, fill);
      else { ctx.beginPath(); ctx.arc(0, 0, seat * 0.24, 0, Math.PI * 2); ctx.fillStyle = 'rgba(74,48,43,.16)'; ctx.fill(); ctx.lineWidth = 1.2; ctx.strokeStyle = 'rgba(74,48,43,.25)'; ctx.stroke(); }
      ctx.restore();
    }
  } else {
    // A white arrow with a dark outline says which way it drives.
    const a = Math.min(unit * 0.3, L * 0.22), lw = Math.max(3, unit * 0.12);
    ctx.beginPath();
    ctx.moveTo(-L * 0.24, 0);
    ctx.lineTo(L * 0.1, 0);
    ctx.moveTo(L * 0.1 - a * 0.7, -a * 0.7);
    ctx.lineTo(L * 0.1 + a * 0.05, 0);
    ctx.lineTo(L * 0.1 - a * 0.7, a * 0.7);
    ctx.lineCap = 'round';
    ctx.strokeStyle = ink;
    ctx.lineWidth = lw + 3.4;
    ctx.stroke();
    ctx.strokeStyle = '#fffbf4';
    ctx.lineWidth = lw;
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
  for (let i = 0; i < n; i++) { ctx.fillStyle = i % 2 ? (isDoom() ? '#1c2621' : '#fffbf4') : (isDoom() ? '#7cf06a' : season()?.accent || '#e8495a'); ctx.fillRect(x + i * stripe, y, stripe + 0.5, hgt); }
  ctx.fillStyle = 'rgba(255,255,255,.25)';
  ctx.fillRect(x, y, w, hgt * 0.3);
  ctx.restore();
  ctx.lineWidth = 2;
  ctx.strokeStyle = ink;
  for (let i = 0; i < n; i++) {
    ctx.beginPath();
    ctx.arc(x + i * stripe + stripe / 2, y + hgt, stripe / 2, 0, Math.PI);
    ctx.fillStyle = i % 2 ? (isDoom() ? '#1c2621' : '#fffbf4') : (isDoom() ? '#7cf06a' : season()?.accent || '#e8495a');
    ctx.fill();
    ctx.stroke();
  }
  roundRect(ctx, x, y, w, hgt, [12, 12, 0, 0]);
  ctx.stroke();
}
// Dots of grit on the asphalt, the same every frame.
const grit = Array.from({length: 70}, (_, i) => [((i * 61) % 97) / 97, ((i * 37) % 89) / 89, 0.8 + (i % 3) * 0.5]);

// ---------- Frame ----------
function draw(time) {
  const {ctx, w, h} = fitCanvas(canvas);
  layout = measure(w, h);
  const night = dark(), D = isDoom();
  ctx.clearRect(0, 0, w, h);
  // Doemsdag: northern lights and a meteor high over the lot.
  if (D) {
    aurora(ctx, w, 0, Math.min(140, h * .2), calm() ? 0 : time);
    const k = (time % 5200) / 5200;
    if (!calm() && k < .4) meteor(ctx, w * (.95 - k * 1.6), h * (.02 + k * .25), 5, Math.PI * .82, Math.min(1, (.4 - k) * 6));
  }
  queueShift = Math.max(0, queueShift - 0.18);

  // The waiting area: a pavement with ropes that make the line snake toward the stops.
  const first = queueSpot(0), top = queueSpot(first.perRow * 2).y - first.r * 1.7, bottom = first.y + first.r * 1.35;
  roundRect(ctx, layout.pad, top, w - layout.pad * 2, bottom - top, 18);
  ctx.fillStyle = D ? '#22302a' : night ? '#3a3226' : '#f1dcb4';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = ink;
  ctx.stroke();
  const gapX = Math.abs(queueSpot(1).x - first.x);
  for (let row = 0; row < 2; row++) {
    const y = (queueSpot(row * first.perRow).y + queueSpot((row + 1) * first.perRow).y) / 2;
    // Row 0 turns at the left end, row 1 at the right end.
    const x0 = row === 0 ? layout.pad + gapX * 1.25 : layout.pad + 12, x1 = row === 0 ? w - layout.pad - 12 : w - layout.pad - gapX * 1.25;
    ctx.beginPath();
    ctx.moveTo(x0, y);
    ctx.quadraticCurveTo((x0 + x1) / 2, y + 5, x1, y);
    ctx.strokeStyle = ink;
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.strokeStyle = '#d0404f';
    ctx.lineWidth = 2.6;
    ctx.stroke();
    for (const x of [x0, (x0 + x1) / 2, x1]) {
      ctx.beginPath();
      ctx.arc(x, y, 4.2, 0, Math.PI * 2);
      ctx.fillStyle = '#f6c34f';
      ctx.fill();
      ctx.lineWidth = 1.8;
      ctx.strokeStyle = ink;
      ctx.stroke();
    }
  }
  // When the line is longer than three rows, the last spot shows how many more are waiting.
  const room = first.perRow * 3, shown = game.queue.length > room ? room - 1 : game.queue.length;
  for (let i = shown - 1; i >= 0; i--) {
    // Right after a cat got on, the others are still a step behind: they slide forward.
    const {x, y, r} = queueSpot(calm() ? i : i + queueShift);
    const hop = !calm() && i === 0 ? Math.abs(Math.sin(time / 180)) * 3 : 0;
    if (i === 0) {
      ctx.beginPath();
      ctx.arc(x, y + r * 0.1, r * 1.65, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,251,244,.75)';
      ctx.fill();
    }
    catHead(ctx, x, y - hop, i === 0 ? r * 1.15 : r, R.COLORS[game.queue[i]].fill);
    if (i === 0 && !ended && !anims.length && time - lastBoard > 1400 && !game.slots.some(s => s && s.bus.color === game.queue[0])) wish(ctx, x, y - hop - r * 1.9, r, game.queue[0], time);
  }
  if (game.queue.length > shown) {
    const spot = queueSpot(shown), label = '+' + (game.queue.length - shown);
    ctx.font = '900 12px ui-rounded, system-ui, sans-serif';
    const bw = Math.max(spot.r * 2.2, ctx.measureText(label).width + 12);
    roundRect(ctx, spot.x - bw / 2, spot.y - 10, bw, 20, 10);
    ctx.fillStyle = '#fffbf4';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = ink;
    ctx.stroke();
    ctx.fillStyle = ink;
    ctx.textAlign = 'center';
    ctx.fillText(label, spot.x, spot.y + 4);
  }

  // The stops: a tiled pavement under a striped awning, with five numbered bays.
  roundRect(ctx, layout.pad, layout.stopsTop, w - layout.pad * 2, layout.stopH, [0, 0, 16, 16]);
  ctx.fillStyle = D ? '#26332c' : night ? '#352c3c' : '#f6ecdf';
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.strokeStyle = night ? 'rgba(255,255,255,.05)' : 'rgba(74,48,43,.07)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = layout.pad + 18; x < w - layout.pad; x += 18) { ctx.moveTo(x, layout.stopsTop); ctx.lineTo(x, layout.stopsTop + layout.stopH); }
  for (let y = layout.stopsTop + 18; y < layout.stopsTop + layout.stopH; y += 18) { ctx.moveTo(layout.pad, y); ctx.lineTo(w - layout.pad, y); }
  ctx.stroke();
  ctx.restore();
  roundRect(ctx, layout.pad, layout.stopsTop, w - layout.pad * 2, layout.stopH, [0, 0, 16, 16]);
  ctx.lineWidth = 2;
  ctx.strokeStyle = ink;
  ctx.stroke();
  const arriving = new Set(anims.filter(a => a.kind === 'drive').map(a => a.slot));
  const danger = !ended && game.slots.filter(s => !s).length <= 1;
  const pulse = calm() ? 1 : 0.55 + 0.45 * Math.sin(time / 160);
  for (let i = 0; i < R.SLOTS; i++) {
    const [x, y] = stopCenter(i), u = stopUnit();
    if (danger && !game.slots[i]) {
      roundRect(ctx, x - layout.bay * 0.44, y - layout.stopH * 0.44, layout.bay * 0.88, layout.stopH * 0.88, 11);
      ctx.fillStyle = `rgba(232,73,90,${0.18 * pulse})`;
      ctx.fill();
    }
    ctx.setLineDash([7, 5]);
    roundRect(ctx, x - layout.bay * 0.42, y - layout.stopH * 0.42, layout.bay * 0.84, layout.stopH * 0.84, 10);
    ctx.strokeStyle = danger && !game.slots[i] ? `rgba(232,73,90,${0.5 + 0.5 * pulse})` : night ? '#8a7a4a' : '#e2b54a';
    ctx.lineWidth = 2.6;
    ctx.stroke();
    ctx.setLineDash([]);
    const stop = game.slots[i];
    if (stop && !arriving.has(i)) drawBus(ctx, x, y, -Math.PI / 2, stop.bus.len, u, stop.bus.color, {seats: {cap: stop.bus.cap, filled: stop.filled}});
    else {
      ctx.font = `900 ${Math.round(Math.min(22, layout.bay * 0.3))}px ui-rounded, system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = night ? 'rgba(255,255,255,.14)' : 'rgba(74,48,43,.14)';
      ctx.fillText(String(i + 1), x, y);
      ctx.textBaseline = 'alphabetic';
    }
  }
  awning(ctx, layout.pad - 2, layout.stopsTop - 16, w - layout.pad * 2 + 4, 12);

  // The lot: a kerb, asphalt with grit and painted parking lines.
  const {lot, s} = layout;
  roundRect(ctx, lot.x - 8, lot.y - 8, lot.w + 16, lot.h + 16, 20);
  if (D) {
    // An iron frame with hazard stripes and rivets, glowing green.
    ctx.save();
    ctx.shadowColor = 'rgba(124,240,106,.45)'; ctx.shadowBlur = 18;
    ctx.fillStyle = '#3a4640'; ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.clip();
    ctx.fillStyle = '#f6c34f';
    ctx.fillRect(lot.x - 8, lot.y - 8, lot.w + 16, lot.h + 16);
    ctx.fillStyle = '#1a1f1c';
    for (let x = lot.x - lot.h - 16; x < lot.x + lot.w + 16; x += 16) {
      ctx.beginPath(); ctx.moveTo(x, lot.y + lot.h + 8); ctx.lineTo(x + 8, lot.y + lot.h + 8); ctx.lineTo(x + 8 + lot.h + 16, lot.y - 8); ctx.lineTo(x + lot.h + 16, lot.y - 8); ctx.fill();
    }
    ctx.restore();
  } else {
    ctx.fillStyle = night ? '#4a4152' : '#efe2cf';
    ctx.fill();
  }
  ctx.lineWidth = 2;
  ctx.strokeStyle = ink;
  ctx.stroke();
  roundRect(ctx, lot.x - 2, lot.y - 2, lot.w + 4, lot.h + 4, 14);
  ctx.fillStyle = D ? '#141c18' : night ? '#2a2530' : '#6f6876';
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,.07)';
  for (const [gx, gy, gr] of grit) { ctx.beginPath(); ctx.arc(lot.x + gx * lot.w, lot.y + gy * lot.h, gr, 0, Math.PI * 2); ctx.fill(); }
  ctx.strokeStyle = D ? 'rgba(124,240,106,.38)' : night ? 'rgba(255,251,244,.16)' : 'rgba(255,251,244,.4)';
  ctx.lineWidth = 2;
  ctx.setLineDash([s * 0.34, s * 0.16]);
  ctx.lineDashOffset = -s * 0.08;
  for (let x = 1; x < game.w; x++) { ctx.beginPath(); ctx.moveTo(lot.x + x * s, lot.y + 4); ctx.lineTo(lot.x + x * s, lot.y + lot.h - 4); ctx.stroke(); }
  for (let y = 1; y < game.h; y++) { ctx.beginPath(); ctx.moveTo(lot.x + 4, lot.y + y * s); ctx.lineTo(lot.x + lot.w - 4, lot.y + y * s); ctx.stroke(); }
  ctx.setLineDash([]);
  ctx.lineDashOffset = 0;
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
  if (D) {
    // Rivets in the four corners of the frame.
    ctx.fillStyle = '#8d9a93';
    for (const [rx, ry] of [[lot.x - 2, lot.y - 2], [lot.x + lot.w + 2, lot.y - 2], [lot.x - 2, lot.y + lot.h + 2], [lot.x + lot.w + 2, lot.y + lot.h + 2]]) { ctx.beginPath(); ctx.arc(rx, ry, 3.2, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = 1.2; ctx.stroke(); }
  }
  drawFx(ctx, time);
  levelTitle(ctx, time);
}

// ---------- Little effects: stars and words ----------
function burst(x, y, word) {
  const now = performance.now();
  if (word) fx.push({kind: 'word', x, y, word, start: now, dur: 900});
  if (calm()) return;
  for (let i = 0; i < 9; i++) {
    const a = i / 9 * Math.PI * 2;
    fx.push({kind: 'star', x, y, vx: Math.cos(a) * 70, vy: Math.sin(a) * 70 - 30, start: now, dur: 600, color: ['#ffe58e', '#fffbf4', '#f3a2b4'][i % 3]});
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
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = ink;
      ctx.stroke();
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
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = 'rgba(74,48,43,.3)';
      ctx.stroke();
    } else if (f.kind === 'heart') {
      const x = f.x + Math.sin(t * 6 + f.vx) * 6, y = f.y - t * 46, s = 7 * (0.6 + Math.min(1, t * 4) * 0.4);
      ctx.beginPath();
      ctx.moveTo(x, y + s * 0.9);
      ctx.bezierCurveTo(x - s * 1.4, y - s * 0.1, x - s * 0.7, y - s * 1.2, x, y - s * 0.4);
      ctx.bezierCurveTo(x + s * 0.7, y - s * 1.2, x + s * 1.4, y - s * 0.1, x, y + s * 0.9);
      ctx.fillStyle = f.color;
      ctx.fill();
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = ink;
      ctx.stroke();
    } else {
      const big = f.size || 26;
      const y = f.y - 34 - t * 26, size = big * Math.min(1, t * 6) * (1 + 0.15 * Math.sin(Math.min(1, t * 3) * Math.PI));
      ctx.font = `900 ${Math.round(size)}px ui-rounded, system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.lineJoin = 'round';
      ctx.lineWidth = 5;
      ctx.strokeStyle = ink;
      // Keep the word on screen near the edges.
      const half = ctx.measureText(f.word).width / 2 + 6, x = Math.max(half, Math.min(layout.w - half, f.x));
      ctx.strokeText(f.word, x, y);
      ctx.fillStyle = f.color || '#ffe58e';
      ctx.fillText(f.word, x, y);
    }
  }
  ctx.globalAlpha = 1;
}
const night = () => dark();
function word(x, y, text, color, size = 26) {
  fx.push({kind: 'word', x, y, word: text, color, size, start: performance.now(), dur: 900});
}
function hearts(x, y, color) {
  if (calm()) return;
  const now = performance.now();
  for (let i = 0; i < 4; i++) fx.push({kind: 'heart', x: x + (i - 1.5) * 12, y: y - 6, vx: i * 1.7, color, start: now + i * 70, dur: 900});
}
// A thought bubble over the front cat: the colour of bus it is waiting for.
function wish(ctx, x, y, r, color, time) {
  const bob = calm() ? 0 : Math.sin(time / 300) * 2, w = r * 2.6, h = r * 1.7;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2, w, h, h / 2);
  ctx.fillStyle = '#fffbf4';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = ink;
  ctx.stroke();
  for (const [dx, dy, rr] of [[r * 0.3, h / 2 + 4, 3.2], [r * 0.5, h / 2 + 10, 2]]) {
    ctx.beginPath(); ctx.arc(dx, dy, rr, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  drawBus(ctx, 0, -1, 0, 2, r * 1.05, color);
  ctx.restore();
}
// A big "Level 12" over the lot when a level starts.
function levelTitle(ctx, time) {
  const t = (time - intro) / 1300;
  if (t < 0 || t > 1 || calm()) return;
  const {lot} = layout, size = Math.min(54, lot.w * 0.16);
  const pop = t < 0.15 ? 0.5 + t / 0.15 * 0.65 : t < 0.28 ? 1.15 - (t - 0.15) * 1.15 : 1;
  ctx.save();
  ctx.globalAlpha = t > 0.7 ? (1 - t) / 0.3 : 1;
  ctx.translate(lot.x + lot.w / 2, lot.y + lot.h / 2);
  ctx.scale(pop, pop);
  ctx.font = `900 ${Math.round(size)}px ui-rounded, system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 9;
  ctx.strokeStyle = ink;
  ctx.strokeText('Level ' + level, 0, 0);
  ctx.fillStyle = '#fffbf4';
  ctx.fillText('Level ' + level, 0, 0);
  ctx.restore();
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
    bump(bus, result.blocked);
    const [cx, cy] = busCenter(bus);
    word(cx, cy + 10, 'Toet!', '#fffbf4', 20);
  }
  else if (result.full) { buzz(25); sfx.warn(); toast('Alle haltes zijn bezet. Wacht tot er een bus vol is.'); }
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
    // Stars: three without a single bump, two with at most two bumps.
    const stars = bumps === 0 ? 3 : bumps <= 2 ? 2 : 1;
    $('done-stars').replaceChildren(...[0, 1, 2].map(i => {
      const star = document.createElement('i');
      star.className = i < stars ? 'on' : '';
      star.style.animationDelay = 0.25 + i * 0.22 + 's';
      return star;
    }));
    $('done-stars').setAttribute('aria-label', stars + ' van de 3 sterren');
    $('done-title').textContent = 'Level ' + level + ' klaar!';
    $('done-text').textContent = game.total + ' katten zijn met de bus mee' +
      (stars === 3 ? ', zonder één keer te botsen!' : bumps === 1 ? '. Eén keer gebotst.' : '. ' + bumps + ' keer gebotst.') +
      ' Op naar level ' + (level + 1) + '!';
    level++;
    save.save({level, seen: true});
    logQuest({'bus-levels': 1});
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
  intro = performance.now();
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
