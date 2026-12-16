// Tuinrenner: the screen. A small perspective painter on a canvas: the path, the garden on both sides,
// obstacles, fish and the cat seen from behind. Rules live in rules.mjs.
import * as R from './rules.mjs';
import {store, buzz, calm, dark, rand, fitCanvas, confetti} from '../kit.mjs';
import {logQuest, logBest} from '../../questlog.mjs';

const $ = id => document.getElementById(id);
const save = store('renner.001');
const data = save.load({});
let best = Math.max(0, Number(data.best) || 0);
const canvas = $('run');
const ink = '#4a302b';

// ---------- World state ----------
let state = 'ready', world, last = 0, view = null;
function fresh() {
  const seed = Math.floor(Math.random() * 2 ** 31);
  return {
    rnd: rand(seed), t: 0, dist: 0, fish: 0, speed: R.speedAt(0),
    cat: {lane: 0, x: 0, y: 0, vy: 0, slide: 0, phase: 0},
    things: [], scenery: [], fx: [], nextRow: 34, nextScene: 0, crash: 0, why: '', dust: 0
  };
}
world = fresh();

// ---------- Camera ----------
// A camera a little above and behind the cat, looking down the path.
const CAM_Z = -4.8, CAM_H = 4, NEAR = CAM_Z + 0.45;
function frame(w, h) {
  return {w, h, hy: h * 0.27, f: Math.min(w * 1.1, h * 0.6), camX: world.cat.x * 0.55};
}
function proj(x, y, z) {
  const dz = z - CAM_Z;
  if (dz < 0.4) return null;
  const k = view.f / dz;
  return [view.w / 2 + (x - view.camX) * k, view.hy + (CAM_H - y) * k, k];
}

// ---------- Spawning ----------
const sceneryKinds = ['huis', 'boom', 'boom', 'struik', 'huis', 'bloemen', 'boom', 'zonnebloem', 'struik', 'paddo'];
const housePaint = ['#f3a2b4', '#7cc6e0', '#f6d65a', '#a387c4', '#fbe7cf', '#8cc07a'];
const roofPaint = ['#d0604c', '#7a5a9e', '#4f8f9c', '#c9783c'];
function spawn() {
  const hard = R.hardness(world.t);
  while (world.nextRow < world.dist + 90) {
    const row = R.makeRow(world.rnd, hard);
    for (const o of row.obstacles) world.things.push({type: o.kind, lane: o.lane, z: world.nextRow - world.dist});
    for (const f of row.fish) world.things.push({type: 'vis', lane: f.lane, z: world.nextRow - world.dist + f.dz, y: f.y});
    world.nextRow += R.gapAt(world.speed, hard, world.rnd);
  }
  while (world.nextScene < world.dist + 90) {
    for (const side of [-1, 1]) {
      const kind = sceneryKinds[Math.floor(world.rnd() * sceneryKinds.length)];
      world.scenery.push({kind, side, z: world.nextScene - world.dist + world.rnd() * 3, x: side * (R.LANE_W * 1.5 + (kind === 'huis' ? 3.1 : 2.2) + world.rnd() * 2.2),
        color: housePaint[Math.floor(world.rnd() * housePaint.length)], roof: roofPaint[Math.floor(world.rnd() * roofPaint.length)], size: 0.8 + world.rnd() * 0.5});
    }
    world.nextScene += 7 + world.rnd() * 4;
  }
}

// ---------- Drawing helpers ----------
function poly(ctx, pts, fill, line = 1.4) {
  if (pts.some(p => !p)) return;
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (line) { ctx.lineWidth = line; ctx.strokeStyle = ink; ctx.stroke(); }
}
function shade(hex, k) {
  const n = parseInt(hex.slice(1), 16);
  return '#' + [n >> 16, n >> 8 & 255, n & 255].map(v => Math.min(255, Math.round(v * k)).toString(16).padStart(2, '0')).join('');
}
// Outline width that shrinks with distance, like a sticker drawn smaller.
function lineAt(z) {
  const p = proj(0, 0, Math.max(z, NEAR + 0.05));
  return Math.max(1, Math.min(2.4, (p?.[2] || 10) / 38));
}
// A box from x0..x1, y0..y1, z0..z1: the top, the side that faces the camera, and the front.
function box(ctx, x0, x1, y0, y1, z0, z1, color, line) {
  const lw = line ?? lineAt(z0);
  poly(ctx, [proj(x0, y1, z0), proj(x1, y1, z0), proj(x1, y1, z1), proj(x0, y1, z1)], shade(color, 1.12), lw);
  if (x1 < view.camX) poly(ctx, [proj(x1, y0, z0), proj(x1, y0, z1), proj(x1, y1, z1), proj(x1, y1, z0)], shade(color, 0.8), lw);
  if (x0 > view.camX) poly(ctx, [proj(x0, y0, z0), proj(x0, y0, z1), proj(x0, y1, z1), proj(x0, y1, z0)], shade(color, 0.8), lw);
  poly(ctx, [proj(x0, y0, z0), proj(x1, y0, z0), proj(x1, y1, z0), proj(x0, y1, z0)], color, lw);
}
// Several balls as one soft shape with a single outline: tree tops, bushes, hedges.
function blob(ctx, balls, color) {
  const pts = balls.map(([x, y, z, r]) => { const p = proj(x, y, z); return p && [p[0], p[1], r * p[2]]; }).filter(Boolean);
  if (!pts.length) return;
  const lw = lineAt(balls[0][2]);
  ctx.fillStyle = ink;
  for (const [x, y, r] of pts) { ctx.beginPath(); ctx.arc(x, y, r + lw, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = color;
  for (const [x, y, r] of pts) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = shade(color, 1.16);
  for (const [x, y, r] of pts) { ctx.beginPath(); ctx.arc(x - r * 0.25, y - r * 0.3, r * 0.55, 0, Math.PI * 2); ctx.fill(); }
}
// A flat shape standing across the path at depth z; points are [across, up] in metres from (x, y).
function flat(ctx, x, y, z, pts, color, line) {
  poly(ctx, pts.map(([u, v]) => proj(x + u, y + v, z)), color, line ?? lineAt(z));
}
function star(ctx, x, y, r, color, lw = 1.5) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r;
    ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.lineWidth = lw;
  ctx.strokeStyle = ink;
  ctx.lineJoin = 'round';
  ctx.stroke();
}

// ---------- Sky and far away ----------
const clouds = [[0.06, 0.34, 1], [0.4, 0.14, 0.7], [0.7, 0.42, 1.15], [1.02, 0.2, 0.85]];
const stars = Array.from({length: 46}, (_, i) => [((i * 97) % 101) / 101, ((i * 53) % 89) / 89, i]);
function cloud(ctx, cx, cy, s) {
  const bumps = [[-1.15, 0.25, 0.5], [-0.5, -0.05, 0.72], [0.3, -0.22, 0.86], [1.1, 0.18, 0.58], [0.1, 0.3, 0.6]];
  ctx.fillStyle = ink;
  for (const [x, y, r] of bumps) { ctx.beginPath(); ctx.arc(cx + x * s, cy + y * s, r * s + 2.2, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = '#fffdf8';
  for (const [x, y, r] of bumps) { ctx.beginPath(); ctx.arc(cx + x * s, cy + y * s, r * s, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = '#e6f2f6';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 0.42 * s, 1.3 * s, 0.16 * s, 0, 0, Math.PI * 2);
  ctx.fill();
}
function hills(ctx, base, amp, waves, shift, fill, trees) {
  const {w} = view;
  const top = x => base - amp * (0.55 + 0.45 * Math.sin((x + shift) / w * waves * 6.283 + waves));
  ctx.beginPath();
  ctx.moveTo(-10, base + 60);
  for (let x = -10; x <= w + 10; x += 6) ctx.lineTo(x, top(x));
  ctx.lineTo(w + 10, base + 60);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = ink;
  ctx.stroke();
  if (!trees) return;
  // Little round trees on the ridge.
  for (let i = 0; i < 9; i++) {
    const x = ((i * 0.137 + 0.05) % 1) * w, y = top(x), r = 4 + (i % 3) * 2;
    ctx.fillStyle = ink;
    ctx.fillRect(x - 1.5, y - r, 3, r + 2);
    ctx.beginPath(); ctx.arc(x, y - r * 1.3, r + 1.8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = trees;
    ctx.beginPath(); ctx.arc(x, y - r * 1.3, r, 0, Math.PI * 2); ctx.fill();
  }
}
function drawSky(ctx, night, time) {
  const {w, h, hy} = view;
  const u = Math.min(w, h);
  const sky = ctx.createLinearGradient(0, 0, 0, hy);
  sky.addColorStop(0, night ? '#1b2448' : '#74c4e8');
  sky.addColorStop(1, night ? '#4f4f80' : '#e8f7f3');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, hy + 2);
  const still = calm();
  if (night) {
    for (const [sx, sy, i] of stars) {
      ctx.globalAlpha = still ? 0.8 : 0.45 + 0.55 * Math.abs(Math.sin(time / 700 + i));
      ctx.fillStyle = '#fff6d8';
      ctx.beginPath();
      ctx.arc(sx * w, sy * hy * 0.85, 0.8 + (i % 3) * 0.55, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    const mx = w * 0.8, my = hy * 0.62, r = u * 0.06;
    ctx.fillStyle = 'rgba(255,246,216,.12)';
    ctx.beginPath(); ctx.arc(mx, my, r * 2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(mx, my, r, 0, Math.PI * 2);
    ctx.fillStyle = '#fbf1cf'; ctx.fill();
    ctx.lineWidth = 2.4; ctx.strokeStyle = ink; ctx.stroke();
    ctx.fillStyle = '#e8dcb4';
    for (const [dx, dy, rr] of [[-0.3, -0.2, 0.2], [0.25, 0.15, 0.14], [-0.05, 0.4, 0.1]]) { ctx.beginPath(); ctx.arc(mx + dx * r, my + dy * r, rr * r, 0, Math.PI * 2); ctx.fill(); }
  } else {
    const sx = w * 0.8, sy = hy * 0.64, r = u * 0.065;
    ctx.fillStyle = 'rgba(255,240,170,.35)';
    ctx.beginPath(); ctx.arc(sx, sy, r * 2.1, 0, Math.PI * 2); ctx.fill();
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(still ? 0 : time / 4000);
    ctx.fillStyle = '#ffd25e';
    ctx.lineWidth = 2;
    ctx.strokeStyle = ink;
    ctx.lineJoin = 'round';
    for (let i = 0; i < 10; i++) {
      ctx.rotate(Math.PI / 5);
      ctx.beginPath();
      ctx.moveTo(-r * 0.22, -r * 1.12);
      ctx.lineTo(0, -r * 1.55);
      ctx.lineTo(r * 0.22, -r * 1.12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
    ctx.beginPath(); ctx.arc(sx, sy, r * 1.1, 0, Math.PI * 2);
    ctx.fillStyle = '#ffe58e'; ctx.fill();
    ctx.lineWidth = 2.4; ctx.strokeStyle = ink; ctx.stroke();
    ctx.beginPath(); ctx.arc(sx - r * 0.35, sy - r * 0.35, r * 0.3, 0, Math.PI * 2);
    ctx.fillStyle = '#fff6cf'; ctx.fill();
  }
  // Clouds drift slowly to the right.
  const drift = still ? 0 : time / 1000 * 0.008;
  ctx.globalAlpha = night ? 0.35 : 1;
  for (const [cx, cy, s] of clouds) cloud(ctx, (((cx + drift * s) % 1.3) - 0.15) * w, cy * hy, s * u * 0.045);
  ctx.globalAlpha = 1;
  // Two rows of hills that shift a little when the cat changes lanes.
  hills(ctx, hy + 2, hy * 0.26, 1.6, -view.camX * 6, night ? '#2e4a4a' : '#bfe0c0', null);
  hills(ctx, hy + 2, hy * 0.14, 2.7, -view.camX * 12 + w * 0.3, night ? '#2f4a33' : '#a2d08c', night ? '#26402b' : '#6fae5c');
}

// ---------- Ground ----------
const FENCE_X = R.LANE_W * 1.5 + 0.95, POST = 1.6;
function drawGround(ctx, night) {
  const {w, h, hy} = view;
  ctx.fillStyle = night ? '#35553a' : '#9fd08a';
  ctx.fillRect(0, hy, w, h - hy);
  // Mowing stripes on the grass that rush past.
  const band = 6, offset = world.dist % (band * 2);
  const stripe = night ? 'rgba(0,0,0,.09)' : 'rgba(255,255,255,.14)';
  for (let z = -offset - 4; z < 90; z += band * 2) {
    const a = proj(-60, 0, Math.max(z, NEAR)), b = proj(60, 0, Math.max(z, NEAR)), c = proj(60, 0, z + band), d = proj(-60, 0, z + band);
    if (a && b && c && d) poly(ctx, [a, b, c, d], stripe, 0);
  }
  // The path: a dark border, the sand, then pavers and the lane lines.
  const half = R.LANE_W * 1.5 + 0.3;
  poly(ctx, [proj(-half - 0.32, 0, NEAR), proj(half + 0.32, 0, NEAR), proj(half + 0.32, 0, 95), proj(-half - 0.32, 0, 95)], night ? '#4e3f32' : '#b98d5a', 0);
  poly(ctx, [proj(-half, 0, NEAR), proj(half, 0, NEAR), proj(half, 0, 95), proj(-half, 0, 95)], night ? '#7a6550' : '#ebcd96', 0);
  ctx.strokeStyle = night ? 'rgba(0,0,0,.18)' : 'rgba(150,105,60,.22)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  for (let z = -(world.dist % 1.2) - 4; z < 45; z += 1.2) {
    const a = proj(-half, 0, Math.max(z, NEAR)), b = proj(half, 0, Math.max(z, NEAR));
    if (a && b) { ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); }
  }
  ctx.stroke();
  const dash = 4, phase = world.dist % dash;
  const paint = night ? 'rgba(255,255,255,.28)' : 'rgba(255,251,244,.9)';
  for (const x of [-R.LANE_W / 2, R.LANE_W / 2]) {
    for (let z = -phase - 4; z < 80; z += dash) {
      const pts = [proj(x - 0.07, 0, Math.max(z, NEAR)), proj(x + 0.07, 0, Math.max(z, NEAR)), proj(x + 0.07, 0, z + dash / 2), proj(x - 0.07, 0, z + dash / 2)];
      if (pts.every(Boolean)) poly(ctx, pts, paint, 0);
    }
  }
  // A soft haze where the ground meets the sky.
  const haze = ctx.createLinearGradient(0, hy, 0, hy + h * 0.08);
  haze.addColorStop(0, night ? 'rgba(79,79,128,.8)' : 'rgba(232,247,243,.9)');
  haze.addColorStop(1, night ? 'rgba(79,79,128,0)' : 'rgba(232,247,243,0)');
  ctx.fillStyle = haze;
  ctx.fillRect(0, hy, w, h * 0.08);
}
// One post of the white picket fence along the path, with the rails to the next post.
function drawFence(ctx, side, z) {
  const x = side * FENCE_X, lw = lineAt(z), white = '#fffbf4';
  for (const y of [0.32, 0.62]) {
    const inner = x - side * 0.05;
    poly(ctx, [proj(inner, y, z), proj(inner, y, z + POST), proj(inner, y + 0.1, z + POST), proj(inner, y + 0.1, z)], '#efe2cf', lw);
  }
  box(ctx, x - 0.07, x + 0.07, 0, 0.86, z, z + 0.1, white, lw);
  poly(ctx, [proj(x - 0.07, 0.86, z), proj(x + 0.07, 0.86, z), proj(x, 1.0, z)], white, lw);
}

// ---------- Obstacles and fish ----------
const shirt = [[-0.22, 0], [0.22, 0], [0.34, -0.13], [0.25, -0.22], [0.18, -0.15], [0.18, -0.56], [-0.18, -0.56], [-0.18, -0.15], [-0.25, -0.22], [-0.34, -0.13]];
const sock = [[-0.07, 0], [0.08, 0], [0.08, -0.33], [0.2, -0.4], [0.18, -0.5], [-0.07, -0.47]];
const towel = [[-0.2, 0], [0.2, 0], [0.2, -0.62], [-0.2, -0.62]];
function drawThing(ctx, o) {
  const x = o.lane * R.LANE_W, z = o.z, half = R.LANE_W * 0.43, lw = lineAt(z);
  if (o.type === 'heg') {
    const hgt = R.KINDS.heg.height;
    box(ctx, x - half, x + half, 0, hgt - 0.1, z, z + R.KINDS.heg.depth, '#5c9a4c', lw);
    blob(ctx, [-0.55, -0.18, 0.18, 0.55].map(dx => [x + dx, hgt - 0.06, z + 0.06, 0.22]), '#6fae5c');
    for (const [dx, c] of [[-0.5, '#fff6c8'], [-0.12, '#f3a2b4'], [0.28, '#fff6c8'], [0.6, '#f3a2b4']]) {
      const p = proj(x + dx, hgt + 0.05, z);
      if (p) star(ctx, p[0], p[1], Math.max(2, 0.09 * p[2]), c, Math.max(0.8, lw * 0.6));
    }
  } else if (o.type === 'lijn') {
    for (const side of [-1, 1]) {
      box(ctx, x + side * half - 0.06, x + side * half + 0.06, 0, 1.92, z, z + 0.12, '#b47a46', lw);
      box(ctx, x + side * half - 0.2, x + side * half + 0.2, 1.84, 1.94, z, z + 0.12, '#b47a46', lw);
    }
    const a = proj(x - half, 1.78, z + 0.06), b = proj(x + half, 1.78, z + 0.06);
    if (!a || !b) return;
    ctx.beginPath();
    ctx.moveTo(a[0], a[1]);
    ctx.quadraticCurveTo((a[0] + b[0]) / 2, a[1] + (b[0] - a[0]) * 0.06, b[0], b[1]);
    ctx.strokeStyle = ink;
    ctx.lineWidth = Math.max(1, lw * 0.9);
    ctx.stroke();
    // Laundry: a shirt, a sock and a striped towel, each with a peg.
    const clothes = [[-0.42, shirt, '#f3a2b4'], [0.05, sock, '#7cc6e0'], [0.42, towel, '#fff6c8']];
    for (const [dx, shape, color] of clothes) {
      const sag = 0.06 * (1 - (dx / half) ** 2);
      flat(ctx, x + dx, 1.76 - sag, z + 0.06, shape, color, lw);
      if (shape === towel) for (const v of [-0.14, -0.46]) flat(ctx, x + dx, 1.76 - sag, z + 0.05, [[-0.2, v], [0.2, v], [0.2, v - 0.07], [-0.2, v - 0.07]], '#e8495a', 0);
      if (shape === shirt) flat(ctx, x + dx, 1.76 - sag, z + 0.05, [[-0.07, 0], [0, -0.1], [0.07, 0]], '#fffbf4', lw * 0.7);
      flat(ctx, x + dx, 1.82 - sag, z + 0.04, [[-0.03, 0], [0.03, 0], [0.03, -0.12], [-0.03, -0.12]], '#c58b52', lw * 0.7);
    }
  } else if (o.type === 'kar') {
    const d = R.KINDS.kar.depth;
    // Two shafts pointing at the cat.
    for (const side of [-1, 1]) box(ctx, x + side * 0.32 - 0.04, x + side * 0.32 + 0.04, 0.55, 0.63, z - 0.75, z, '#8b5a3c', lw);
    box(ctx, x - half, x + half, 0.38, 1.32, z, z + d, '#c58b52', lw);
    // Planks on the front.
    ctx.strokeStyle = 'rgba(74,48,43,.55)';
    ctx.lineWidth = Math.max(1, lw * 0.7);
    ctx.beginPath();
    for (const y of [0.7, 1.01]) { const p = proj(x - half, y, z), q = proj(x + half, y, z); if (p && q) { ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); } }
    ctx.stroke();
    // Wheels with spokes.
    for (const dz of [d - 0.4, 0.4]) for (const side of [-1, 1]) {
      const p = proj(x + side * (half + 0.03), 0.3, z + dz);
      if (!p) continue;
      const r = 0.3 * p[2];
      ctx.beginPath(); ctx.ellipse(p[0], p[1], r * 0.55, r, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#7a5236'; ctx.fill(); ctx.lineWidth = lw; ctx.strokeStyle = ink; ctx.stroke();
      ctx.beginPath(); ctx.ellipse(p[0], p[1], r * 0.36, r * 0.68, 0, 0, Math.PI * 2);
      ctx.strokeStyle = '#c58b52'; ctx.lineWidth = Math.max(1, lw * 0.8); ctx.stroke();
      ctx.beginPath(); ctx.arc(p[0], p[1], r * 0.16, 0, Math.PI * 2); ctx.fillStyle = ink; ctx.fill();
    }
    // A pile of pumpkins, the back ones first.
    for (const [dx, dz, r] of [[0.3, 2.2, 0.3], [-0.32, 2.05, 0.32], [0, 1.55, 0.36], [0.33, 0.95, 0.3], [-0.33, 0.7, 0.33]]) {
      const p = proj(x + dx, 1.32 + r * 0.8, z + dz);
      if (!p) continue;
      const rr = r * p[2];
      ctx.beginPath(); ctx.ellipse(p[0], p[1], rr * 1.12, rr * 0.9, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#f08a2c'; ctx.fill(); ctx.lineWidth = lw; ctx.strokeStyle = ink; ctx.stroke();
      ctx.beginPath(); ctx.ellipse(p[0], p[1], rr * 0.42, rr * 0.88, 0, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(74,48,43,.5)'; ctx.lineWidth = Math.max(1, lw * 0.7); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(p[0] - rr * 0.45, p[1] - rr * 0.35, rr * 0.22, rr * 0.14, -0.5, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.fill();
      ctx.fillStyle = '#5c8a4e';
      ctx.fillRect(p[0] - rr * 0.1, p[1] - rr * 1.12, rr * 0.2, rr * 0.3);
    }
  } else if (o.type === 'vis') {
    const bob = calm() ? 0 : Math.sin(world.t * 6 + o.z) * 0.06;
    const p = proj(x, o.y + bob, z);
    if (!p) return;
    const g = proj(x, 0, z);
    if (g && o.y > 0.3) { ctx.beginPath(); ctx.ellipse(g[0], g[1], 0.22 * g[2], 0.06 * g[2], 0, 0, Math.PI * 2); ctx.fillStyle = 'rgba(42,28,30,.15)'; ctx.fill(); }
    const s = 0.32 * p[2], turn = calm() ? 1 : Math.cos(world.t * 4 + o.z);
    ctx.beginPath(); ctx.arc(p[0], p[1], s * 1.5, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,230,140,.35)'; ctx.fill();
    ctx.save();
    ctx.translate(p[0], p[1]);
    ctx.scale(Math.max(0.3, Math.abs(turn)) * (turn < 0 ? -1 : 1), 1);
    ctx.beginPath();
    ctx.ellipse(0, 0, s, s * 0.58, 0, 0, Math.PI * 2);
    ctx.moveTo(s * 0.78, 0);
    ctx.lineTo(s * 1.5, -s * 0.55);
    ctx.quadraticCurveTo(s * 1.3, 0, s * 1.5, s * 0.55);
    ctx.closePath();
    ctx.fillStyle = '#f6c34f';
    ctx.fill();
    ctx.lineWidth = Math.max(1, s / 7);
    ctx.lineJoin = 'round';
    ctx.strokeStyle = ink;
    ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-s * 0.2, -s * 0.5); ctx.quadraticCurveTo(-s * 0.05, 0, -s * 0.2, s * 0.5); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(s * 0.15, -s * 0.2, s * 0.35, s * 0.1, 0, 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fill();
    ctx.beginPath(); ctx.arc(-s * 0.5, -s * 0.12, s * 0.13, 0, Math.PI * 2); ctx.fillStyle = ink; ctx.fill();
    ctx.restore();
    if (!calm() && Math.sin(world.t * 3 + o.z * 2) > 0.85) star(ctx, p[0] + s * 0.9, p[1] - s * 0.8, s * 0.35, '#fffbe0', 1);
  }
}

// ---------- The garden along the path ----------
function drawScenery(ctx, s, night) {
  const {x, z, size} = s, lw = lineAt(z);
  if (s.kind === 'huis') {
    const w2 = 1.2 * size, d = 2.3 * size, hgt = 1.65 * size, rh = 1.05 * size, x0 = x - w2, x1 = x + w2;
    box(ctx, x0, x1, 0, hgt, z, z + d, s.color, lw);
    poly(ctx, [proj(x0, hgt, z), proj(x1, hgt, z), proj(x, hgt + rh - 0.05, z)], s.color, lw);
    const e = 0.22, zf = z - 0.14, zb = z + d + 0.14;
    const left = [proj(x0 - e, hgt - 0.08, zf), proj(x, hgt + rh, zf), proj(x, hgt + rh, zb), proj(x0 - e, hgt - 0.08, zb)];
    const right = [proj(x1 + e, hgt - 0.08, zf), proj(x, hgt + rh, zf), proj(x, hgt + rh, zb), proj(x1 + e, hgt - 0.08, zb)];
    if (x < view.camX) { poly(ctx, left, shade(s.roof, 0.82), lw); poly(ctx, right, s.roof, lw); }
    else { poly(ctx, right, shade(s.roof, 0.82), lw); poly(ctx, left, s.roof, lw); }
    box(ctx, x + w2 * 0.35, x + w2 * 0.6, hgt + rh * 0.45, hgt + rh * 1.05, z + d * 0.55, z + d * 0.55 + 0.3, '#b0583f', lw);
    // A round attic window, a door and a window with a flower box.
    const glow = night ? '#ffd76a' : '#bfe3ee';
    const a = proj(x, hgt + rh * 0.38, z - 0.01);
    if (a) { ctx.beginPath(); ctx.arc(a[0], a[1], 0.2 * size * a[2], 0, Math.PI * 2); ctx.fillStyle = glow; ctx.fill(); ctx.lineWidth = lw; ctx.strokeStyle = ink; ctx.stroke(); }
    const door = x < 0 ? x1 - w2 * 0.55 : x0 + w2 * 0.55, win = x < 0 ? x0 + w2 * 0.55 : x1 - w2 * 0.55;
    flat(ctx, door, 0, z - 0.01, [[-0.28, 0], [0.28, 0], [0.28, 0.9], [0, 1.08], [-0.28, 0.9]], '#8b5a3c', lw);
    flat(ctx, win, 0.75, z - 0.01, [[-0.32, 0], [0.32, 0], [0.32, 0.55], [-0.32, 0.55]], glow, lw);
    flat(ctx, win, 0.75, z - 0.02, [[-0.32, 0.26], [0.32, 0.26], [0.32, 0.3], [-0.32, 0.3]], ink, 0);
    flat(ctx, win, 0.6, z - 0.03, [[-0.38, 0], [0.38, 0], [0.38, 0.15], [-0.38, 0.15]], '#c58b52', lw);
    for (const [dx, c] of [[-0.25, '#e8495a'], [0, '#f6d65a'], [0.25, '#f3a2b4']]) { const p = proj(win + dx, 0.8, z - 0.04); if (p) star(ctx, p[0], p[1], Math.max(1.5, 0.08 * p[2]), c, Math.max(0.6, lw * 0.5)); }
    if (night && a) { ctx.fillStyle = 'rgba(255,215,106,.18)'; ctx.beginPath(); ctx.arc(a[0], a[1], 0.7 * size * a[2], 0, Math.PI * 2); ctx.fill(); }
  } else if (s.kind === 'boom') {
    const blossom = s.color === '#f3a2b4' || s.color === '#a387c4';
    box(ctx, x - 0.15, x + 0.15, 0, 1.3 * size, z, z + 0.3, '#8b5a3c', lw);
    blob(ctx, [[x - 0.5 * size, 1.6 * size, z, 0.6 * size], [x + 0.5 * size, 1.65 * size, z, 0.62 * size], [x, 2.15 * size, z + 0.15, 0.85 * size]], blossom ? '#8cc07a' : '#6fae5c');
    const fruit = blossom ? '#fbe0ea' : '#e8495a';
    for (const [dx, dy] of [[-0.45, 1.75], [0.35, 2.4], [0.55, 1.6], [-0.2, 2.5]]) {
      const p = proj(x + dx * size, dy * size, z - 0.05);
      if (!p) continue;
      ctx.beginPath(); ctx.arc(p[0], p[1], 0.09 * size * p[2], 0, Math.PI * 2);
      ctx.fillStyle = fruit; ctx.fill(); ctx.lineWidth = Math.max(0.8, lw * 0.6); ctx.strokeStyle = ink; ctx.stroke();
    }
  } else if (s.kind === 'struik') {
    blob(ctx, [[x - 0.4, 0.4, z, 0.42 * size], [x + 0.4, 0.38, z, 0.4 * size], [x, 0.6, z + 0.1, 0.5 * size]], '#6fae5c');
    for (const [dx, dy] of [[-0.3, 0.6], [0.25, 0.75], [0.5, 0.45]]) { const p = proj(x + dx, dy, z - 0.05); if (p) star(ctx, p[0], p[1], Math.max(1.5, 0.1 * p[2]), '#f3a2b4', Math.max(0.6, lw * 0.5)); }
    if (night && !calm()) {
      // Fireflies above the bushes.
      for (let i = 0; i < 2; i++) {
        const t = world.t + i * 2 + z * 0.1;
        const p = proj(x + Math.sin(t * 1.3) * 0.6, 1.1 + Math.sin(t * 2.1) * 0.3, z);
        if (!p) continue;
        ctx.fillStyle = 'rgba(255,240,150,.35)'; ctx.beginPath(); ctx.arc(p[0], p[1], 0.12 * p[2], 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fff6a0'; ctx.beginPath(); ctx.arc(p[0], p[1], 0.04 * p[2] + 1, 0, Math.PI * 2); ctx.fill();
      }
    }
  } else if (s.kind === 'zonnebloem') {
    for (const dx of [-0.45, 0.45]) {
      box(ctx, x + dx - 0.04, x + dx + 0.04, 0, 1.6 * size, z, z + 0.08, '#5c8a4e', lw);
      const p = proj(x + dx, 1.7 * size, z - 0.02);
      if (!p) continue;
      const r = 0.32 * size * p[2];
      ctx.lineWidth = Math.max(0.8, lw * 0.7);
      ctx.strokeStyle = ink;
      for (let i = 0; i < 10; i++) {
        const ang = i * Math.PI / 5;
        ctx.beginPath(); ctx.ellipse(p[0] + Math.cos(ang) * r * 0.9, p[1] + Math.sin(ang) * r * 0.9, r * 0.45, r * 0.22, ang, 0, Math.PI * 2);
        ctx.fillStyle = '#ffd25e'; ctx.fill(); ctx.stroke();
      }
      ctx.beginPath(); ctx.arc(p[0], p[1], r * 0.55, 0, Math.PI * 2); ctx.fillStyle = '#8b5a3c'; ctx.fill(); ctx.stroke();
    }
  } else if (s.kind === 'paddo') {
    for (const [dx, sz] of [[-0.3, 1], [0.35, 0.7]]) {
      box(ctx, x + dx - 0.1 * sz, x + dx + 0.1 * sz, 0, 0.42 * sz, z, z + 0.15, '#fbf1e0', lw);
      const p = proj(x + dx, 0.42 * sz, z);
      if (!p) continue;
      const r = 0.36 * sz * p[2];
      ctx.beginPath(); ctx.ellipse(p[0], p[1], r, r * 0.75, 0, Math.PI, 0); ctx.closePath();
      ctx.fillStyle = '#e8495a'; ctx.fill(); ctx.lineWidth = lw; ctx.strokeStyle = ink; ctx.stroke();
      ctx.fillStyle = '#fffbf4';
      for (const [u, v, rr] of [[-0.45, -0.25, 0.14], [0.15, -0.5, 0.12], [0.5, -0.2, 0.1]]) { ctx.beginPath(); ctx.arc(p[0] + u * r, p[1] + v * r, rr * r, 0, Math.PI * 2); ctx.fill(); }
    }
  } else {
    // A flower bed: tulips in four colours.
    for (const [dx, c] of [[-0.6, '#f3a2b4'], [-0.2, '#f6d65a'], [0.2, '#a387c4'], [0.6, '#e8495a']]) {
      const stem = proj(x + dx, 0, z), head = proj(x + dx, 0.42, z);
      if (!stem || !head) continue;
      ctx.beginPath(); ctx.moveTo(stem[0], stem[1]); ctx.lineTo(head[0], head[1]);
      ctx.strokeStyle = '#5c8a4e'; ctx.lineWidth = Math.max(1, lw); ctx.stroke();
      const r = 0.13 * head[2];
      ctx.beginPath();
      ctx.moveTo(head[0] - r, head[1] - r * 1.4);
      ctx.lineTo(head[0] - r * 0.35, head[1] - r * 0.8);
      ctx.lineTo(head[0], head[1] - r * 1.4);
      ctx.lineTo(head[0] + r * 0.35, head[1] - r * 0.8);
      ctx.lineTo(head[0] + r, head[1] - r * 1.4);
      ctx.quadraticCurveTo(head[0] + r, head[1] + r * 0.2, head[0], head[1] + r * 0.2);
      ctx.quadraticCurveTo(head[0] - r, head[1] + r * 0.2, head[0] - r, head[1] - r * 1.4);
      ctx.fillStyle = c; ctx.fill(); ctx.lineWidth = Math.max(0.8, lw * 0.7); ctx.strokeStyle = ink; ctx.stroke();
    }
  }
}

// ---------- The cat, seen from behind ----------
function drawCat(ctx, time) {
  const c = world.cat, ground = proj(c.x, 0, 0);
  if (!ground) return;
  const k = ground[2], sliding = c.slide > 0, crashed = state === 'crash';
  const air = 1 + c.y * 0.6;
  ctx.beginPath();
  ctx.ellipse(ground[0], ground[1], 0.44 * k / air, 0.13 * k / air, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(42,28,30,.25)';
  ctx.fill();
  const [bx, by] = proj(c.x, c.y, 0);
  const run = calm() || c.y > 0.05 || state === 'over' ? 0 : Math.sin(c.phase);
  ctx.save();
  ctx.translate(bx, by);
  ctx.rotate(crashed ? Math.sin(world.crash * 30) * 0.2 : (c.lane * R.LANE_W - c.x) * 0.1);
  const stretch = sliding ? 0.55 : 1 + Math.max(-0.12, Math.min(0.14, c.vy / 55));
  ctx.scale(k / Math.sqrt(stretch), k * stretch);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  const fur = '#f4a94a', stripe = '#d9813c', pad = '#f3a2b4';
  const line = (width, color = ink) => { ctx.lineWidth = width; ctx.strokeStyle = color; };
  // Back feet: the pink soles show when a foot kicks up.
  if (!sliding) for (const side of [-1, 1]) {
    const lift = c.y > 0.05 ? 0.05 : Math.max(0, run * side) * 0.13;
    ctx.beginPath();
    ctx.roundRect(side * 0.16 - 0.08, -0.22 - lift, 0.16, 0.22, 0.07);
    ctx.fillStyle = shade(fur, 0.9);
    ctx.fill();
    line(0.035);
    ctx.stroke();
    if (lift > 0.03) {
      ctx.fillStyle = pad;
      ctx.beginPath(); ctx.ellipse(side * 0.16, -0.06 - lift, 0.045, 0.035, 0, 0, Math.PI * 2); ctx.fill();
      for (const t of [-0.045, 0, 0.045]) { ctx.beginPath(); ctx.arc(side * 0.16 + t, -0.12 - lift, 0.018, 0, Math.PI * 2); ctx.fill(); }
    }
  }
  // Body with tabby stripes on the flanks.
  ctx.beginPath();
  ctx.ellipse(0, -0.43, 0.31, 0.3, 0, 0, Math.PI * 2);
  ctx.fillStyle = fur;
  ctx.fill();
  line(0.035);
  ctx.stroke();
  line(0.05, stripe);
  ctx.beginPath();
  for (const dy of [-0.58, -0.45, -0.32]) {
    ctx.moveTo(-0.3, dy); ctx.quadraticCurveTo(-0.2, dy + 0.02, -0.13, dy + 0.05);
    ctx.moveTo(0.3, dy); ctx.quadraticCurveTo(0.2, dy + 0.02, 0.13, dy + 0.05);
  }
  ctx.moveTo(0, -0.68); ctx.lineTo(0, -0.5);
  ctx.stroke();
  // Whiskers poke out on both sides of the head.
  const hy = -0.88 + (sliding ? 0.12 : 0);
  line(0.016);
  ctx.beginPath();
  for (const side of [-1, 1]) {
    ctx.moveTo(side * 0.18, hy + 0.06); ctx.lineTo(side * 0.44, hy);
    ctx.moveTo(side * 0.18, hy + 0.1); ctx.lineTo(side * 0.43, hy + 0.13);
  }
  ctx.stroke();
  // A red collar.
  ctx.beginPath();
  ctx.ellipse(0, -0.7, 0.21, 0.065, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#e8495a';
  ctx.fill();
  line(0.03);
  ctx.stroke();
  // Head and ears, from behind.
  ctx.beginPath();
  ctx.moveTo(-0.24, hy - 0.05);
  ctx.lineTo(-0.21, hy - 0.35);
  ctx.lineTo(-0.06, hy - 0.21);
  ctx.lineTo(0.06, hy - 0.21);
  ctx.lineTo(0.21, hy - 0.35);
  ctx.lineTo(0.24, hy - 0.05);
  ctx.arc(0, hy, 0.25, -0.2, Math.PI + 0.2);
  ctx.closePath();
  ctx.fillStyle = fur;
  ctx.fill();
  line(0.035);
  ctx.stroke();
  ctx.fillStyle = stripe;
  for (const side of [-1, 1]) { ctx.beginPath(); ctx.moveTo(side * 0.21, hy - 0.35); ctx.lineTo(side * 0.17, hy - 0.26); ctx.lineTo(side * 0.235, hy - 0.25); ctx.closePath(); ctx.fill(); }
  line(0.045, stripe);
  ctx.beginPath();
  ctx.moveTo(-0.09, hy - 0.17); ctx.lineTo(-0.06, hy - 0.04);
  ctx.moveTo(0, hy - 0.2); ctx.lineTo(0, hy - 0.05);
  ctx.moveTo(0.09, hy - 0.17); ctx.lineTo(0.06, hy - 0.04);
  ctx.stroke();
  // The tail is closest to the camera and sways while running.
  const sway = calm() ? 0 : Math.sin(c.phase * 0.5) * 0.12;
  ctx.beginPath();
  ctx.moveTo(0, -0.2);
  ctx.bezierCurveTo(0.12 + sway, -0.1, 0.36 + sway, -0.48, 0.2 + sway * 1.6, -0.9);
  line(0.14);
  ctx.stroke();
  line(0.085, fur);
  ctx.stroke();
  ctx.setLineDash([0.05, 0.11]);
  line(0.085, stripe);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.arc(0.2 + sway * 1.6, -0.9, 0.055, 0, Math.PI * 2);
  ctx.fillStyle = '#fffbf4';
  ctx.fill();
  line(0.025);
  ctx.stroke();
  ctx.restore();
  if (crashed && !calm()) {
    for (let i = 0; i < 3; i++) {
      const a = time / 200 + i * 2.1;
      star(ctx, bx + Math.cos(a) * 0.38 * k, by - 1.2 * k + Math.sin(a) * 0.1 * k, 0.09 * k, '#ffe08a', 1.6);
    }
  }
}

// ---------- Little effects: dust, sparkles, +10 ----------
function puff(n, big = 1) {
  if (calm()) return;
  const c = world.cat;
  for (let i = 0; i < n; i++) world.fx.push({kind: 'dust', x: c.x + (Math.random() - 0.5) * 0.5, y: 0.05, z: -0.2, vx: (Math.random() - 0.5) * 1.2, vy: 0.3 + Math.random() * 0.5, life: 0, max: 0.35 + Math.random() * 0.15, r: (0.07 + Math.random() * 0.05) * big});
}
function sparkle(o) {
  const x = o.lane * R.LANE_W;
  world.fx.push({kind: 'text', x, y: o.y + 0.4, z: 0.4, vx: 0, vy: 1.6, life: 0, max: 0.7});
  if (calm()) return;
  for (let i = 0; i < 7; i++) {
    const a = i / 7 * Math.PI * 2;
    world.fx.push({kind: 'spark', x, y: o.y, z: 0.4, vx: Math.cos(a) * 2.2, vy: Math.sin(a) * 2.2 + 0.6, life: 0, max: 0.45});
  }
}
function stepFx(dt, step) {
  for (const f of world.fx) {
    f.life += dt;
    f.x += f.vx * dt;
    f.y += f.vy * dt;
    if (f.kind === 'dust') f.z -= step * 0.06;
  }
  world.fx = world.fx.filter(f => f.life < f.max);
}
function drawFx(ctx) {
  for (const f of world.fx) {
    const p = proj(f.x, f.y, f.z);
    if (!p) continue;
    const t = f.life / f.max;
    ctx.globalAlpha = 1 - t;
    if (f.kind === 'dust') {
      ctx.beginPath(); ctx.arc(p[0], p[1], f.r * (1 + t * 1.4) * p[2], 0, Math.PI * 2);
      ctx.fillStyle = dark() ? '#9a8670' : '#f6e6c8'; ctx.fill();
    } else if (f.kind === 'spark') {
      star(ctx, p[0], p[1], 0.1 * p[2] * (1 - t * 0.5), '#ffe58e', 1.2);
    } else {
      ctx.font = `900 ${Math.round(0.36 * p[2])}px ui-rounded, system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.lineWidth = 4; ctx.strokeStyle = ink; ctx.lineJoin = 'round';
      ctx.strokeText('+10', p[0], p[1]);
      ctx.fillStyle = '#ffe58e';
      ctx.fillText('+10', p[0], p[1]);
    }
  }
  ctx.globalAlpha = 1;
}
// White streaks at the edges of the screen once the cat runs fast.
function speedLines(ctx, time) {
  const {w, h, hy} = view, strength = (world.speed - 15) / 9;
  if (calm() || state !== 'run' || strength <= 0) return;
  ctx.strokeStyle = `rgba(255,255,255,${Math.min(0.55, strength * 0.55)})`;
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + 0.2, len = (time / 6 + i * 97) % 140;
    const r0 = Math.max(w, h) * 0.5 + len, cx = Math.cos(a), cy = Math.sin(a);
    if (cy > 0.55 && Math.abs(cx) < 0.6) continue;
    ctx.moveTo(w / 2 + cx * r0, hy + cy * r0);
    ctx.lineTo(w / 2 + cx * (r0 + 40), hy + cy * (r0 + 40));
  }
  ctx.stroke();
}

function draw(time) {
  const {ctx, w, h} = fitCanvas(canvas);
  view = frame(w, h);
  const night = dark();
  ctx.save();
  if (state === 'crash' && !calm()) ctx.translate(Math.sin(time / 25) * 5 * (1 - world.crash / 0.9), 0);
  drawSky(ctx, night, time);
  drawGround(ctx, night);
  // Far to near: scenery, fence posts and things, with the cat in between at z = 0.
  const all = [];
  for (const s of world.scenery) all.push({z: s.z, s});
  for (const o of world.things) all.push({z: o.z, o});
  for (let z = -(world.dist % POST) - POST * 2; z < 56; z += POST) for (const side of [-1, 1]) all.push({z: z - 0.8, fence: side, at: z});
  all.sort((a, b) => b.z - a.z);
  let catDrawn = false;
  for (const item of all) {
    if (!catDrawn && item.z < -0.3) { drawCat(ctx, time); catDrawn = true; }
    // Far things fade in instead of popping up.
    ctx.globalAlpha = Math.max(0, Math.min(1, (92 - item.z) / 30));
    if (item.s) drawScenery(ctx, item.s, night);
    else if (item.o) drawThing(ctx, item.o);
    else drawFence(ctx, item.fence, item.at);
    ctx.globalAlpha = 1;
  }
  if (!catDrawn) drawCat(ctx, time);
  drawFx(ctx);
  speedLines(ctx, time);
  if (night) { ctx.fillStyle = 'rgba(20,24,60,.16)'; ctx.fillRect(0, 0, w, h); }
  ctx.restore();
}

// ---------- Update ----------
function laneOf(x) { return Math.round(x / R.LANE_W); }
function update(dt) {
  const c = world.cat;
  if (state === 'crash') {
    world.crash += dt;
    if (world.crash > 0.9) gameOver();
    return;
  }
  if (state !== 'run') { c.phase += dt * 6; stepFx(dt, 0); return; }
  world.t += dt;
  world.speed = R.speedAt(world.t);
  const step = world.speed * dt;
  world.dist += step;
  for (const o of world.things) o.z -= step;
  for (const s of world.scenery) s.z -= step;
  world.things = world.things.filter(o => o.z > -6 && !o.taken);
  world.scenery = world.scenery.filter(s => s.z > -8);
  spawn();
  // Lanes, jumping and sliding.
  const target = c.lane * R.LANE_W;
  c.x += Math.sign(target - c.x) * Math.min(Math.abs(target - c.x), dt * 13);
  if (c.y > 0 || c.vy > 0) {
    c.vy -= R.GRAVITY * dt * (c.slide > 0 ? 3 : 1);
    c.y = Math.max(0, c.y + c.vy * dt);
    if (c.y === 0) { c.vy = 0; puff(6, 1.3); }
  }
  // Little clouds of dust from the paws.
  world.dust -= dt;
  if (c.y === 0 && world.dust <= 0) { puff(c.slide > 0 ? 3 : 1); world.dust = c.slide > 0 ? 0.06 : 0.14; }
  stepFx(dt, step);
  c.slide = Math.max(0, c.slide - dt);
  c.phase += dt * world.speed * 1.1;
  // Hits and fish: the cat is about half a metre deep, around z = 0.
  const lane = laneOf(c.x), between = Math.abs(c.x - lane * R.LANE_W) > R.LANE_W * 0.42;
  for (const o of world.things) {
    if (o.type === 'vis') {
      if (Math.abs(o.z) < 0.6 && o.lane === lane && Math.abs(o.y - (c.y + 0.5)) < 0.8) { o.taken = true; world.fish++; buzz(6); sparkle(o); }
      continue;
    }
    const depth = R.KINDS[o.type].depth;
    if (o.z < 0.3 && o.z + depth > -0.3 && o.lane === lane && !between && R.hits(o.type, c.y, c.slide > 0)) {
      crash(o.type);
      return;
    }
  }
  if (world.t > 3.5) $('hint').hidden = true;
  hud();
}

function crash(kind) {
  state = 'crash';
  world.crash = 0;
  world.why = kind;
  buzz(40);
}
function gameOver() {
  state = 'over';
  const points = R.score(world.dist, world.fish);
  const record = points > best;
  if (record) best = points;
  save.save({best, seen: true});
  // Battlepass quests: only counts, nothing else leaves this game.
  const metres = Math.floor(world.dist);
  logQuest({'renner-vis': world.fish, 'renner-runs': 1, 'renner-meters': metres});
  logBest('renner-run', metres);
  logBest('renner-play', 1);
  const why = {heg: 'Tegen een heg gebotst', lijn: 'In de was blijven hangen', kar: 'Tegen een kar met pompoenen'};
  const titles = {heg: 'Au, mijn snorharen!', lijn: 'Verstrikt in de sokken!', kar: 'Pompoenen overal!'};
  $('over-why').textContent = why[world.why] || 'Botsing!';
  $('over-title').textContent = titles[world.why] || 'Au!';
  $('over-score').textContent = points.toLocaleString('nl-NL');
  $('over-m').textContent = Math.floor(world.dist).toLocaleString('nl-NL');
  $('over-f').textContent = world.fish;
  $('over-best').textContent = record ? 'Nieuwe beste score!' : 'Beste: ' + best.toLocaleString('nl-NL');
  $('over-best').classList.toggle('record', record);
  $('over').showModal();
  if (record) confetti(50);
}
function hud() {
  $('fish').textContent = world.fish;
  $('score').textContent = R.score(world.dist, world.fish).toLocaleString('nl-NL');
}

// ---------- Controls ----------
function move(dir) {
  if (state !== 'run') return;
  const c = world.cat;
  if (dir === 'left' && c.lane > -1) { c.lane--; buzz(6); }
  else if (dir === 'right' && c.lane < 1) { c.lane++; buzz(6); }
  else if (dir === 'up' && c.y === 0) { c.vy = R.JUMP; c.slide = 0; c.y = 0.001; buzz(6); }
  else if (dir === 'down') { c.slide = R.SLIDE; buzz(6); }
}
let swipe = null;
canvas.addEventListener('pointerdown', event => { swipe = {x: event.clientX, y: event.clientY, done: false, id: event.pointerId}; });
canvas.addEventListener('pointermove', event => {
  if (!swipe || swipe.done || event.pointerId !== swipe.id) return;
  const dx = event.clientX - swipe.x, dy = event.clientY - swipe.y;
  if (Math.hypot(dx, dy) < 24) return;
  swipe.done = true;
  move(Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down'));
});
canvas.addEventListener('pointerup', () => { swipe = null; });
canvas.addEventListener('pointercancel', () => { swipe = null; });
addEventListener('keydown', event => {
  const keys = {ArrowLeft: 'left', a: 'left', ArrowRight: 'right', d: 'right', ArrowUp: 'up', w: 'up', ' ': 'up', ArrowDown: 'down', s: 'down'};
  if (keys[event.key]) { event.preventDefault(); move(keys[event.key]); }
});

function begin() {
  world = fresh();
  spawn();
  state = 'run';
  for (const id of ['intro', 'over', 'paused']) if ($(id).open) $(id).close();
  $('hint').textContent = 'Veeg links, rechts, omhoog of omlaag';
  $('hint').hidden = false;
  hud();
}
function pause() {
  if (state !== 'run') return;
  state = 'paused';
  $('paused').showModal();
}
$('go').onclick = begin;
$('again').onclick = begin;
$('pause').onclick = pause;
$('resume').onclick = () => { $('paused').close(); state = 'run'; };
$('paused').addEventListener('cancel', () => { state = 'run'; });
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });

function loop(time) {
  const dt = Math.min(0.05, (time - last) / 1000 || 0);
  last = time;
  update(dt);
  draw(time);
  requestAnimationFrame(loop);
}
// For tests: the world and a way to steer.
canvas.runner = {world: () => world, state: () => state, move, begin};
spawn();
$('intro-best').textContent = best ? 'Jouw beste score: ' + best.toLocaleString('nl-NL') : '';
$('intro').showModal();
$('intro').addEventListener('cancel', event => event.preventDefault());
requestAnimationFrame(loop);
