// Tuinrenner: the screen. A small perspective painter on a canvas: the path, the garden on both sides,
// obstacles, fish and the cat seen from behind. Rules live in rules.mjs.
import * as R from './rules.mjs';
import {store, buzz, calm, dark, rand, fitCanvas} from '../kit.mjs';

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
    things: [], scenery: [], nextRow: 34, nextScene: 0, crash: 0, why: ''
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
const sceneryKinds = ['huis', 'boom', 'boom', 'struik', 'huis', 'bloemen', 'boom'];
const housePaint = ['#f3a2b4', '#7cc6e0', '#f6d65a', '#a387c4', '#fbe7cf', '#8cc07a'];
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
      world.scenery.push({kind, side, z: world.nextScene - world.dist + world.rnd() * 3, x: side * (R.LANE_W * 1.5 + 1.6 + world.rnd() * 2.2),
        color: housePaint[Math.floor(world.rnd() * housePaint.length)], size: 0.8 + world.rnd() * 0.5});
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
  return `rgb(${[n >> 16, n >> 8 & 255, n & 255].map(v => Math.min(255, Math.round(v * k))).join(',')})`;
}
// A box from x0..x1, y0..y1, z0..z1: the top, the side that faces the camera, and the front.
function box(ctx, x0, x1, y0, y1, z0, z1, color, line) {
  const lw = line ?? Math.max(1, Math.min(2.2, (proj(0, 0, z0)?.[2] || 10) / 40));
  poly(ctx, [proj(x0, y1, z0), proj(x1, y1, z0), proj(x1, y1, z1), proj(x0, y1, z1)], shade(color, 1.12), lw);
  if (x1 < view.camX) poly(ctx, [proj(x1, y0, z0), proj(x1, y0, z1), proj(x1, y1, z1), proj(x1, y1, z0)], shade(color, 0.78), lw);
  if (x0 > view.camX) poly(ctx, [proj(x0, y0, z0), proj(x0, y0, z1), proj(x0, y1, z1), proj(x0, y1, z0)], shade(color, 0.78), lw);
  poly(ctx, [proj(x0, y0, z0), proj(x1, y0, z0), proj(x1, y1, z0), proj(x0, y1, z0)], color, lw);
}
function ball(ctx, x, y, z, r, color) {
  const p = proj(x, y, z);
  if (!p) return;
  ctx.beginPath();
  ctx.arc(p[0], p[1], r * p[2], 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.lineWidth = Math.max(1, Math.min(2.2, p[2] / 40));
  ctx.strokeStyle = ink;
  ctx.stroke();
}

function drawGround(ctx, night) {
  const {w, h, hy} = view;
  const sky = ctx.createLinearGradient(0, 0, 0, hy);
  sky.addColorStop(0, night ? '#2c3f66' : '#8fd0ea');
  sky.addColorStop(1, night ? '#5a5f8a' : '#e3f4f7');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, hy + 1);
  // Sun (or moon) and far hills.
  ctx.beginPath();
  ctx.arc(w * 0.78, hy * 0.42, Math.min(w, h) * 0.07, 0, Math.PI * 2);
  ctx.fillStyle = night ? '#f4ecd0' : '#ffe08a';
  ctx.fill();
  ctx.fillStyle = night ? '#2f4a33' : '#a9d18e';
  for (const [cx, r] of [[0.1, 0.35], [0.45, 0.28], [0.85, 0.4]]) { ctx.beginPath(); ctx.ellipse(w * cx, hy + 2, w * r, hy * 0.28, 0, Math.PI, 0); ctx.fill(); }
  ctx.fillStyle = night ? '#3c5a3a' : '#9fd08a';
  ctx.fillRect(0, hy, w, h - hy);
  // Mowing stripes on the grass that rush past.
  const band = 6, offset = world.dist % (band * 2);
  ctx.fillStyle = night ? 'rgba(0,0,0,.08)' : 'rgba(255,255,255,.12)';
  for (let z = -offset - 4; z < 90; z += band * 2) {
    const a = proj(-60, 0, Math.max(z, NEAR)), b = proj(60, 0, Math.max(z, NEAR)), c = proj(60, 0, z + band), d = proj(-60, 0, z + band);
    if (a && b && c && d) poly(ctx, [a, b, c, d], ctx.fillStyle, 0);
  }
  // The path, its edges and the lane lines.
  const half = R.LANE_W * 1.5 + 0.25;
  poly(ctx, [proj(-half - 0.25, 0, NEAR), proj(half + 0.25, 0, NEAR), proj(half + 0.25, 0, 95), proj(-half - 0.25, 0, 95)], night ? '#5b4a3a' : '#cda46c', 0);
  poly(ctx, [proj(-half, 0, NEAR), proj(half, 0, NEAR), proj(half, 0, 95), proj(-half, 0, 95)], night ? '#7a6550' : '#e8c890', 0);
  const dash = 4, phase = world.dist % dash;
  ctx.fillStyle = night ? 'rgba(255,255,255,.25)' : 'rgba(255,251,244,.8)';
  for (const x of [-R.LANE_W / 2, R.LANE_W / 2]) {
    for (let z = -phase - 4; z < 80; z += dash) {
      const pts = [proj(x - 0.06, 0, Math.max(z, NEAR)), proj(x + 0.06, 0, Math.max(z, NEAR)), proj(x + 0.06, 0, z + dash / 2), proj(x - 0.06, 0, z + dash / 2)];
      if (pts.every(Boolean)) poly(ctx, pts, ctx.fillStyle, 0);
    }
  }
}

function drawThing(ctx, o) {
  const x = o.lane * R.LANE_W, z = o.z, half = R.LANE_W * 0.43;
  if (o.type === 'heg') {
    box(ctx, x - half, x + half, 0, R.KINDS.heg.height, z, z + R.KINDS.heg.depth, '#6fae5c');
    for (const dx of [-0.5, -0.1, 0.3, 0.6]) ball(ctx, x + dx, 0.66, z + 0.05, 0.07, dx > 0 ? '#f3a2b4' : '#fff6c8');
  } else if (o.type === 'lijn') {
    for (const side of [-1, 1]) box(ctx, x + side * half - 0.06, x + side * half + 0.06, 0, 1.9, z, z + 0.12, '#c58b52');
    const a = proj(x - half, 1.75, z + 0.06), b = proj(x + half, 1.75, z + 0.06);
    if (a && b) {
      ctx.beginPath();
      ctx.moveTo(a[0], a[1]);
      ctx.quadraticCurveTo((a[0] + b[0]) / 2, a[1] + (b[0] - a[0]) * 0.08, b[0], b[1]);
      ctx.strokeStyle = ink;
      ctx.lineWidth = Math.max(1, a[2] / 45);
      ctx.stroke();
      // Laundry: a shirt, a sock and a towel.
      const items = [[-0.45, 0.42, 0.5, '#f3a2b4'], [0.05, 0.22, 0.45, '#7cc6e0'], [0.42, 0.36, 0.62, '#fff6c8']];
      for (const [dx, wide, long, color] of items) {
        const cx = x + dx;
        poly(ctx, [proj(cx - wide / 2, 1.72, z + 0.06), proj(cx + wide / 2, 1.72, z + 0.06), proj(cx + wide / 2, 1.72 - long, z + 0.06), proj(cx - wide / 2, 1.72 - long, z + 0.06)], color, Math.max(1, a[2] / 45));
      }
    }
  } else if (o.type === 'kar') {
    const d = R.KINDS.kar.depth;
    box(ctx, x - half, x + half, 0.32, 1.35, z, z + d, '#c58b52');
    for (const dz of [0.3, d - 0.3]) for (const side of [-1, 1]) {
      const p = proj(x + side * (half + 0.02), 0.28, z + dz);
      if (p) { ctx.beginPath(); ctx.arc(p[0], p[1], 0.28 * p[2], 0, Math.PI * 2); ctx.fillStyle = '#7a5236'; ctx.fill(); ctx.lineWidth = Math.max(1, p[2] / 45); ctx.strokeStyle = ink; ctx.stroke(); }
    }
    // Pumpkins on the cart.
    for (const [dx, dz] of [[-0.35, 0.6], [0.3, 0.9], [0, 1.6], [-0.3, 2.1], [0.35, 2.2]]) ball(ctx, x + dx, 1.55, z + dz, 0.3, '#f4a94a');
  } else if (o.type === 'vis') {
    const p = proj(x, o.y + Math.sin(world.t * 6 + o.z) * 0.06, z);
    if (!p) return;
    const s = 0.32 * p[2], turn = Math.cos(world.t * 5 + o.z);
    ctx.save();
    ctx.translate(p[0], p[1]);
    ctx.scale(Math.max(0.25, Math.abs(turn)), 1);
    ctx.beginPath();
    ctx.ellipse(0, 0, s, s * 0.55, 0, 0, Math.PI * 2);
    ctx.moveTo(s * 0.8, 0);
    ctx.lineTo(s * 1.45, -s * 0.5);
    ctx.lineTo(s * 1.45, s * 0.5);
    ctx.closePath();
    ctx.fillStyle = '#f6c34f';
    ctx.fill();
    ctx.lineWidth = Math.max(1, s / 8);
    ctx.strokeStyle = ink;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-s * 0.45, -s * 0.1, s * 0.12, 0, Math.PI * 2);
    ctx.fillStyle = ink;
    ctx.fill();
    ctx.restore();
  }
}

function drawScenery(ctx, s) {
  const {x, z, size} = s;
  if (s.kind === 'huis') {
    const w2 = 1.3 * size, d = 2.4 * size, hgt = 1.9 * size;
    box(ctx, x - w2, x + w2, 0, hgt, z, z + d, s.color);
    // A gable roof seen from the front.
    poly(ctx, [proj(x - w2 - 0.2, hgt, z - 0.1), proj(x + w2 + 0.2, hgt, z - 0.1), proj(x, hgt + 1.1 * size, z - 0.1)], '#d0604c', Math.max(1, (proj(x, 0, z)?.[2] || 10) / 40));
    box(ctx, x - 0.3, x + 0.3, 0, 0.95, z - 0.02, z, '#8b5a3c');
    box(ctx, x + w2 * 0.45, x + w2 * 0.8, 1.05, 1.45, z - 0.02, z, '#bfe3ee');
  } else if (s.kind === 'boom') {
    box(ctx, x - 0.15, x + 0.15, 0, 1.3 * size, z, z + 0.3, '#8b5a3c');
    ball(ctx, x, 1.9 * size, z + 0.15, 0.95 * size, '#6fae5c');
    ball(ctx, x - 0.4 * size, 1.55 * size, z, 0.55 * size, '#7fbd6a');
  } else if (s.kind === 'struik') {
    ball(ctx, x, 0.45, z, 0.6 * size, '#6fae5c');
    ball(ctx, x + 0.2, 0.75, z - 0.1, 0.12, '#f3a2b4');
  } else {
    for (const [dx, c] of [[-0.6, '#f3a2b4'], [0, '#f6d65a'], [0.6, '#a387c4']]) ball(ctx, x + dx, 0.25, z, 0.22, c);
  }
}

// The cat, seen from behind: body, little legs, a waving tail, ears.
function drawCat(ctx, time) {
  const c = world.cat, p = proj(c.x, 0, 0);
  if (!p) return;
  const k = p[2], sliding = c.slide > 0, crashed = state === 'crash';
  // Shadow on the ground.
  ctx.beginPath();
  ctx.ellipse(p[0], p[1], 0.42 * k / (1 + c.y * 0.5), 0.12 * k / (1 + c.y * 0.5), 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(42,28,30,.22)';
  ctx.fill();
  const [bx, by] = proj(c.x, c.y, 0);
  const run = calm() ? 0 : Math.sin(c.phase);
  ctx.save();
  ctx.translate(bx, by);
  if (crashed) ctx.rotate(Math.sin(world.crash * 30) * 0.2);
  const squash = sliding ? 0.55 : 1;
  ctx.scale(k, k * squash);
  ctx.lineWidth = 0.035;
  ctx.strokeStyle = ink;
  ctx.lineJoin = 'round';
  const fur = '#f4a94a', stripe = '#d9813c';
  // Legs, moving while running on the ground.
  if (!sliding) for (const side of [-1, 1]) {
    const lift = c.y > 0.05 ? 0.06 : Math.max(0, run * side) * 0.12;
    ctx.beginPath();
    ctx.roundRect(side * 0.17 - 0.07, -0.2 - lift, 0.14, 0.2, 0.05);
    ctx.fillStyle = shade(fur, 0.85);
    ctx.fill();
    ctx.stroke();
  }
  // Tail.
  ctx.beginPath();
  ctx.moveTo(0, -0.3);
  ctx.bezierCurveTo(0.1 + run * 0.08, -0.2, 0.32 + run * 0.12, -0.55, 0.18 + run * 0.15, -0.85);
  ctx.lineWidth = 0.13;
  ctx.strokeStyle = ink;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.lineWidth = 0.075;
  ctx.strokeStyle = fur;
  ctx.stroke();
  ctx.lineWidth = 0.035;
  ctx.strokeStyle = ink;
  // Body.
  ctx.beginPath();
  ctx.ellipse(0, -0.42, 0.3, 0.3, 0, 0, Math.PI * 2);
  ctx.fillStyle = fur;
  ctx.fill();
  ctx.stroke();
  for (const dy of [-0.55, -0.42, -0.3]) {
    ctx.beginPath();
    ctx.moveTo(-0.2, dy);
    ctx.quadraticCurveTo(0, dy + 0.06, 0.2, dy);
    ctx.strokeStyle = stripe;
    ctx.lineWidth = 0.05;
    ctx.stroke();
  }
  ctx.strokeStyle = ink;
  ctx.lineWidth = 0.035;
  // Head with ears, from behind.
  const hy = -0.86 + (sliding ? 0.12 : 0);
  ctx.beginPath();
  ctx.moveTo(-0.24, hy - 0.05);
  ctx.lineTo(-0.2, hy - 0.33);
  ctx.lineTo(-0.06, hy - 0.2);
  ctx.lineTo(0.06, hy - 0.2);
  ctx.lineTo(0.2, hy - 0.33);
  ctx.lineTo(0.24, hy - 0.05);
  ctx.arc(0, hy, 0.25, -0.2, Math.PI + 0.2);
  ctx.closePath();
  ctx.fillStyle = fur;
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-0.08, hy - 0.18); ctx.lineTo(-0.05, hy - 0.04);
  ctx.moveTo(0.08, hy - 0.18); ctx.lineTo(0.05, hy - 0.04);
  ctx.strokeStyle = stripe;
  ctx.lineWidth = 0.045;
  ctx.stroke();
  ctx.restore();
  if (crashed && !calm()) {
    // Little stars around a dizzy head.
    for (let i = 0; i < 3; i++) {
      const a = time / 200 + i * 2.1;
      ctx.font = `${Math.round(0.22 * k)}px system-ui`;
      ctx.fillText('⭐', bx + Math.cos(a) * 0.35 * k - 0.1 * k, by - 1.15 * k + Math.sin(a) * 0.1 * k);
    }
  }
}

function draw(time) {
  const {ctx, w, h} = fitCanvas(canvas);
  view = frame(w, h);
  const night = dark();
  ctx.save();
  if (state === 'crash' && !calm()) ctx.translate(Math.sin(time / 25) * 5 * (1 - world.crash / 0.9), 0);
  drawGround(ctx, night);
  // Far to near: scenery and things, with the cat in between at z = 0.
  const all = [...world.scenery.map(s => ({z: s.z, s})), ...world.things.map(o => ({z: o.z + (o.type === 'kar' ? 0 : 0), o}))].sort((a, b) => b.z - a.z);
  let catDrawn = false;
  for (const item of all) {
    if (!catDrawn && item.z < -0.3) { drawCat(ctx, time); catDrawn = true; }
    if (item.s) drawScenery(ctx, item.s); else drawThing(ctx, item.o);
  }
  if (!catDrawn) drawCat(ctx, time);
  if (night) { ctx.fillStyle = 'rgba(20,24,60,.18)'; ctx.fillRect(0, 0, w, h); }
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
  if (state !== 'run') { c.phase += dt * 6; return; }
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
    if (c.y === 0) c.vy = 0;
  }
  c.slide = Math.max(0, c.slide - dt);
  c.phase += dt * world.speed * 1.1;
  // Hits and fish: the cat is about half a metre deep, around z = 0.
  const lane = laneOf(c.x), between = Math.abs(c.x - lane * R.LANE_W) > R.LANE_W * 0.42;
  for (const o of world.things) {
    if (o.type === 'vis') {
      if (Math.abs(o.z) < 0.6 && o.lane === lane && Math.abs(o.y - (c.y + 0.5)) < 0.8) { o.taken = true; world.fish++; buzz(6); }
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
  const why = {heg: 'Tegen een heg gebotst', lijn: 'In de was blijven hangen', kar: 'Tegen een kar met pompoenen'};
  const titles = {heg: 'Au, mijn snorharen!', lijn: 'Verstrikt in de sokken!', kar: 'Pompoenen overal!'};
  $('over-why').textContent = why[world.why] || 'Botsing!';
  $('over-title').textContent = titles[world.why] || 'Au!';
  $('over-score').textContent = points.toLocaleString('nl-NL');
  $('over-best').textContent = record ? 'Nieuwe beste score! 👑' : Math.floor(world.dist) + ' meter · ' + world.fish + ' visjes · beste: ' + best.toLocaleString('nl-NL');
  $('over').showModal();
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
