// Tuinrenner: the screen. A small perspective painter on a canvas: the path, the garden on both sides,
// obstacles, fish and the cat seen from behind. Rules live in rules.mjs.
import * as R from './rules.mjs';
import {store, buzz, calm, dark, rand, fitCanvas, confetti, season, isDoom, meteor, aurora, chosenCat} from '../kit.mjs';
import {sfx} from '../sfx.mjs';
import {logQuest, logBest} from '../../questlog.mjs';
// The cat you chose in Katten Tuin runs here, in its own fur colours.
const myCat = chosenCat();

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
    things: [], scenery: [], fx: [], nextRow: 34, nextScene: 0, crash: 0, why: '', dust: 0,
    // Per lane: up to where (in metres run) a rolling cart still has to roll, so nothing else stands there.
    rollPath: {},
    // Power-ups (seconds left), real fish caught, the fish streak, milestones, a big word on screen,
    // the 3-2-1 before the start, a moment of safety after the bubble pops, and where the sky cycle starts.
    powers: {}, caught: 0, combo: 0, lastFish: -9, nextMile: 250, banner: null, count: 0, safe: 0, trail: 0,
    beat: false, skyShift: dark() ? 820 : 0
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
const sceneryKinds = ['huis', 'boom', 'boom', 'struik', 'huis', 'bloemen', 'boom', 'zonnebloem', 'struik', 'paddo', 'molen'];
const housePaint = ['#f3a2b4', '#7cc6e0', '#f6d65a', '#a387c4', '#fbe7cf', '#8cc07a'];
const roofPaint = ['#d0604c', '#7a5a9e', '#4f8f9c', '#c9783c'];
function spawn() {
  const hard = R.hardness(world.t);
  while (world.nextRow < world.dist + 90) {
    const row = R.makeRow(world.rnd, hard, world.t > 3), ahead = world.nextRow - world.dist;
    const clear = (lane, dz = 0) => !(world.rollPath[lane] > world.nextRow + dz);
    for (const o of row.obstacles) {
      if (!clear(o.lane)) continue;
      if (o.rolling) {
        // A rolling cart starts further away and rolls toward the cat; its lane stays empty behind it.
        const z = R.rollFrom(ahead, world.speed);
        world.things.push({type: 'kar', lane: o.lane, z, rolling: true});
        world.rollPath[o.lane] = world.dist + z + R.KINDS.kar.depth + 3;
      } else world.things.push({type: o.kind, lane: o.lane, z: ahead});
    }
    for (const f of row.fish) if (clear(f.lane, f.dz)) world.things.push({type: 'vis', lane: f.lane, z: ahead + f.dz, y: f.y});
    if (row.power && clear(row.power.lane, row.power.dz)) world.things.push({type: 'power', kind: row.power.kind, lane: row.power.lane, z: ahead + row.power.dz, y: row.power.y});
    world.nextRow += R.gapAt(world.speed, hard, world.rnd);
  }
  while (world.nextScene < world.dist + 90) {
    // No houses or trees inside a tunnel, on a bridge or in the greenhouse (and a little room around them).
    const here = R.zoneAt(world.nextScene), near = R.zoneAt(world.nextScene + 6);
    if (here.kind !== 'tuin' || near.kind !== 'tuin') { world.nextScene += 7 + world.rnd() * 4; continue; }
    for (const side of [-1, 1]) {
      const kind = sceneryKinds[Math.floor(world.rnd() * sceneryKinds.length)];
      world.scenery.push({kind, side, z: world.nextScene - world.dist + world.rnd() * 3, x: side * (R.LANE_W * 1.5 + (kind === 'huis' || kind === 'molen' ? 3.1 : 2.2) + world.rnd() * 2.2),
        color: housePaint[Math.floor(world.rnd() * housePaint.length)], roof: roofPaint[Math.floor(world.rnd() * roofPaint.length)], size: 0.8 + world.rnd() * 0.5});
    }
    // Now and then a rose arch over the whole path.
    if (world.rnd() < 0.09) world.scenery.push({kind: 'boog', side: 0, x: 0, z: world.nextScene - world.dist + 1.5, size: 1});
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
// Colours that follow the time of day: the day colour, golden at sunset, the night colour after dark.
function mixHex(a, b, k) {
  const x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16);
  return '#' + [16, 8, 0].map(s => Math.round((x >> s & 255) + ((y >> s & 255) - (x >> s & 255)) * k).toString(16).padStart(2, '0')).join('');
}
const tint = (sky, day, gold, night) => mixHex(mixHex(day, gold, sky.gold), night, sky.night);
function rgba(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})`;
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
function cloud(ctx, cx, cy, s, fill, belly) {
  const bumps = [[-1.15, 0.25, 0.5], [-0.5, -0.05, 0.72], [0.3, -0.22, 0.86], [1.1, 0.18, 0.58], [0.1, 0.3, 0.6]];
  ctx.fillStyle = ink;
  for (const [x, y, r] of bumps) { ctx.beginPath(); ctx.arc(cx + x * s, cy + y * s, r * s + 2.2, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = fill;
  for (const [x, y, r] of bumps) { ctx.beginPath(); ctx.arc(cx + x * s, cy + y * s, r * s, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = belly;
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
// A hot-air balloon shaped like a cat's head drifts across the sky.
function balloon(ctx, time, sky) {
  const {w, h, hy} = view, r = Math.min(w, h) * 0.045;
  const k = calm() ? 0.22 : ((time / 1000) * 0.011 + 0.3) % 1.35 - 0.15;
  const x = k * w, y = hy * 0.5 + (calm() ? 0 : Math.sin(time / 1500) * hy * 0.04);
  ctx.save();
  ctx.globalAlpha = 1 - sky.night * 0.45;
  ctx.lineJoin = 'round';
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(x - r * 0.5, y + r * 0.8); ctx.lineTo(x - r * 0.26, y + r * 1.42);
  ctx.moveTo(x + r * 0.5, y + r * 0.8); ctx.lineTo(x + r * 0.26, y + r * 1.42);
  ctx.stroke();
  ctx.beginPath();
  ctx.roundRect(x - r * 0.32, y + r * 1.38, r * 0.64, r * 0.44, r * 0.08);
  ctx.fillStyle = '#c58b52';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.stroke();
  const head = () => {
    ctx.beginPath();
    ctx.moveTo(x - r * 0.78, y - r * 0.45);
    ctx.lineTo(x - r * 0.66, y - r * 1.25);
    ctx.lineTo(x - r * 0.24, y - r * 0.95);
    ctx.lineTo(x + r * 0.24, y - r * 0.95);
    ctx.lineTo(x + r * 0.66, y - r * 1.25);
    ctx.lineTo(x + r * 0.78, y - r * 0.45);
    ctx.bezierCurveTo(x + r * 1.08, y + r * 0.15, x + r * 0.55, y + r * 0.72, x + r * 0.32, y + r * 0.86);
    ctx.lineTo(x - r * 0.32, y + r * 0.86);
    ctx.bezierCurveTo(x - r * 0.55, y + r * 0.72, x - r * 1.08, y + r * 0.15, x - r * 0.78, y - r * 0.45);
    ctx.closePath();
  };
  head();
  ctx.fillStyle = '#f3a2b4';
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.fillStyle = '#fffbf4';
  for (const dx of [-0.62, 0.38]) ctx.fillRect(x + dx * r, y - r * 1.4, r * 0.24, r * 2.4);
  ctx.restore();
  head();
  ctx.lineWidth = 2.2;
  ctx.stroke();
  ctx.fillStyle = ink;
  for (const side of [-1, 1]) { ctx.beginPath(); ctx.ellipse(x + side * r * 0.3, y - r * 0.12, r * 0.08, r * 0.11, 0, 0, Math.PI * 2); ctx.fill(); }
  ctx.beginPath();
  ctx.moveTo(x - r * 0.07, y + r * 0.06); ctx.lineTo(x + r * 0.07, y + r * 0.06); ctx.lineTo(x, y + r * 0.14); ctx.closePath();
  ctx.fillStyle = '#e07a8a';
  ctx.fill();
  ctx.restore();
}
// Doemsdag: a storm night with northern lights, a big green moon, meteors and lightning.
function doomSky(ctx, sky, time) {
  const {w, hy} = view, u = Math.min(w, view.h), still = calm();
  const grad = ctx.createLinearGradient(0, 0, 0, hy);
  grad.addColorStop(0, '#07100b'); grad.addColorStop(.55, '#163022'); grad.addColorStop(1, '#3d7a4e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, hy + 2);
  aurora(ctx, w, hy * .02, hy * .45, still ? 0 : time);
  for (const [sx, sy, i] of stars) {
    ctx.globalAlpha = still ? .8 : .4 + .6 * Math.abs(Math.sin(time / 650 + i));
    ctx.fillStyle = i % 4 ? '#d8f7cc' : '#9df07f';
    ctx.beginPath(); ctx.arc(sx * w, sy * hy * .8, .8 + (i % 3) * .55, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // The doom moon: big, green, glowing.
  const mx = w * .76, my = hy * .34, r = u * .09;
  const halo = ctx.createRadialGradient(mx, my, r * .8, mx, my, r * 3.2);
  halo.addColorStop(0, 'rgba(124,240,106,.42)'); halo.addColorStop(1, 'rgba(124,240,106,0)');
  ctx.fillStyle = halo;
  ctx.beginPath(); ctx.arc(mx, my, r * 3.2, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(mx, my, r, 0, Math.PI * 2);
  ctx.fillStyle = '#c9f7a8'; ctx.fill();
  ctx.lineWidth = 2.6; ctx.strokeStyle = ink; ctx.stroke();
  ctx.fillStyle = '#9fd88a';
  for (const [dx, dy, rr] of [[-.3, -.25, .22], [.28, .12, .16], [-.08, .42, .12], [.35, -.38, .09]]) { ctx.beginPath(); ctx.arc(mx + dx * r, my + dy * r, rr * r, 0, Math.PI * 2); ctx.fill(); }
  // Meteors: two at a time, each on its own clock.
  if (!still) for (let m = 0; m < 2; m++) {
    const period = 3400 + m * 1500, k = ((time + m * 1900) % period) / period;
    if (k > .55) continue;
    const t = k / .55, seed = Math.floor((time + m * 1900) / period) * 0.618 % 1;
    const x = w * (.25 + .7 * seed) - t * w * .45, y = hy * (.05 + .1 * m) + t * hy * .5;
    meteor(ctx, x, y, u * (.014 + m * .004), Math.PI * .82, Math.min(1, (1 - t) * 3));
  }
  // Storm clouds.
  const drift = still ? 0 : time / 1000 * .012;
  for (const [cx, cy, s] of clouds) cloud(ctx, (((cx + drift * s) % 1.3) - .15) * w, cy * hy, s * u * .05, '#2b3a32', '#1c2621');
  // Lightning now and then: a bolt and a flash.
  const flash = (time % 7300) / 7300;
  if (!still && flash < .03) {
    const bx = w * (.2 + .6 * ((Math.floor(time / 7300) * .37) % 1));
    ctx.fillStyle = `rgba(216,247,204,${.22 * (1 - flash / .03)})`;
    ctx.fillRect(0, 0, w, hy + 2);
    ctx.strokeStyle = '#e9ffd9'; ctx.lineWidth = 3; ctx.lineJoin = 'round';
    ctx.shadowColor = '#7cf06a'; ctx.shadowBlur = 14;
    ctx.beginPath(); ctx.moveTo(bx, hy * .12);
    for (let i = 1; i <= 5; i++) ctx.lineTo(bx + (i % 2 ? -1 : 1) * u * .03, hy * (.12 + i * .14));
    ctx.stroke(); ctx.shadowBlur = 0;
  }
  balloon(ctx, time, sky);
  hills(ctx, hy + 2, hy * .26, 1.6, -view.camX * 6, '#1d3326', null);
  hills(ctx, hy + 2, hy * .14, 2.7, -view.camX * 12 + w * .3, '#23402d', '#2f5a3d');
}

function drawSky(ctx, sky, time) {
  if (isDoom()) return doomSky(ctx, sky, time);
  const {w, h, hy} = view;
  const u = Math.min(w, h);
  const grad = ctx.createLinearGradient(0, 0, 0, hy);
  // The sky carries this week's Battlepass colors, by day and (darker) by night.
  const s = season(), w8 = s ? 0.38 : 0;
  const top = mixHex('#74c4e8', s?.accent || '#74c4e8', w8), mid = mixHex('#a9dcee', s?.end || '#a9dcee', w8 + 0.1);
  const low = mixHex('#e8f7f3', s?.bg || '#e8f7f3', w8 + 0.2), nightTop = mixHex('#1b2448', s?.deep || '#1b2448', w8);
  grad.addColorStop(0, tint(sky, top, '#8d8fd6', nightTop));
  grad.addColorStop(0.55, tint(sky, mid, '#f4a3a0', '#2f3466'));
  grad.addColorStop(1, tint(sky, low, '#ffd59a', '#4f4f80'));
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, hy + 2);
  const still = calm();
  if (sky.night > 0.02) {
    for (const [sx, sy, i] of stars) {
      ctx.globalAlpha = sky.night * (still ? 0.8 : 0.45 + 0.55 * Math.abs(Math.sin(time / 700 + i)));
      ctx.fillStyle = '#fff6d8';
      ctx.beginPath();
      ctx.arc(sx * w, sy * hy * 0.85, 0.8 + (i % 3) * 0.55, 0, Math.PI * 2);
      ctx.fill();
    }
    // A shooting star now and then.
    const shoot = (time / 5200) % 1;
    if (!still && shoot < 0.12) {
      const k = shoot / 0.12, x = w * (0.15 + 0.5 * ((Math.floor(time / 5200) * 0.37) % 1)) + k * w * 0.25, y = hy * (0.12 + k * 0.22);
      ctx.globalAlpha = sky.night * (1 - k);
      ctx.strokeStyle = '#fff6d8';
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - w * 0.07, y - hy * 0.06); ctx.stroke();
    }
    ctx.globalAlpha = sky.night;
    const mx = w * 0.8, my = hy * (0.86 - 0.24 * sky.night), r = u * 0.06;
    ctx.fillStyle = 'rgba(255,246,216,.12)';
    ctx.beginPath(); ctx.arc(mx, my, r * 2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(mx, my, r, 0, Math.PI * 2);
    ctx.fillStyle = '#fbf1cf'; ctx.fill();
    ctx.lineWidth = 2.4; ctx.strokeStyle = ink; ctx.stroke();
    ctx.fillStyle = '#e8dcb4';
    for (const [dx, dy, rr] of [[-0.3, -0.2, 0.2], [0.25, 0.15, 0.14], [-0.05, 0.4, 0.1]]) { ctx.beginPath(); ctx.arc(mx + dx * r, my + dy * r, rr * r, 0, Math.PI * 2); ctx.fill(); }
    ctx.globalAlpha = 1;
  }
  if (sky.night < 0.98) {
    // The sun sinks and turns orange at sunset.
    ctx.globalAlpha = 1 - sky.night;
    const sx = w * 0.8, sy = hy * (0.64 + 0.3 * Math.max(sky.gold, sky.night)), r = u * (0.065 + sky.gold * 0.02);
    const glow = ctx.createRadialGradient(sx, sy, r * 0.5, sx, sy, r * (2.2 + sky.gold * 2.5));
    glow.addColorStop(0, rgba(tint(sky, '#fff0aa', '#ffb36b', '#fff0aa'), 0.55));
    glow.addColorStop(1, rgba(tint(sky, '#fff0aa', '#ff9b6a', '#fff0aa'), 0));
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(sx, sy, r * (2.2 + sky.gold * 2.5), 0, Math.PI * 2); ctx.fill();
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(still ? 0 : time / 4000);
    ctx.fillStyle = tint(sky, '#ffd25e', '#ff9b4a', '#ffd25e');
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
    ctx.fillStyle = tint(sky, '#ffe58e', '#ffb36b', '#ffe58e'); ctx.fill();
    ctx.lineWidth = 2.4; ctx.strokeStyle = ink; ctx.stroke();
    ctx.beginPath(); ctx.arc(sx - r * 0.35, sy - r * 0.35, r * 0.3, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,246,207,.85)'; ctx.fill();
    ctx.globalAlpha = 1;
  }
  // Clouds drift slowly to the right, pink at sunset.
  const drift = still ? 0 : time / 1000 * 0.008;
  ctx.globalAlpha = 1 - sky.night * 0.65;
  const fill = tint(sky, '#fffdf8', '#ffe0cf', '#c9c6e6'), belly = tint(sky, '#e6f2f6', '#f6b9a8', '#9d9ac8');
  for (const [cx, cy, s] of clouds) cloud(ctx, (((cx + drift * s) % 1.3) - 0.15) * w, cy * hy, s * u * 0.045, fill, belly);
  ctx.globalAlpha = 1;
  balloon(ctx, time, sky);
  // Two rows of hills that shift a little when the cat changes lanes.
  hills(ctx, hy + 2, hy * 0.26, 1.6, -view.camX * 6, tint(sky, '#bfe0c0', '#e0c49c', '#2e4a4a'), null);
  hills(ctx, hy + 2, hy * 0.14, 2.7, -view.camX * 12 + w * 0.3, tint(sky, '#a2d08c', '#c9b97a', '#2f4a33'), tint(sky, '#6fae5c', '#8f9a4c', '#26402b'));
}

// ---------- Ground ----------
const FENCE_X = R.LANE_W * 1.5 + 0.95, POST = 1.6;
function drawGround(ctx, sky) {
  const {w, h, hy} = view, night = sky.night > 0.5;
  ctx.fillStyle = tint(sky, '#9fd08a', '#b9c27a', '#35553a');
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
  poly(ctx, [proj(-half - 0.32, 0, NEAR), proj(half + 0.32, 0, NEAR), proj(half + 0.32, 0, 95), proj(-half - 0.32, 0, 95)], tint(sky, '#b98d5a', '#b47a4e', '#4e3f32'), 0);
  poly(ctx, [proj(-half, 0, NEAR), proj(half, 0, NEAR), proj(half, 0, 95), proj(-half, 0, 95)], tint(sky, '#ebcd96', '#f0bd88', '#7a6550'), 0);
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
  const haze = ctx.createLinearGradient(0, hy, 0, hy + h * 0.08), mist = tint(sky, '#e8f7f3', '#ffd59a', '#4f4f80');
  haze.addColorStop(0, rgba(mist, 0.85));
  haze.addColorStop(1, rgba(mist, 0));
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

// ---------- Stretches: tunnel, bridge, greenhouse ----------
// A tunnel and a greenhouse are drawn as slices from far to near, sorted in with everything else,
// so things inside them and the cat stay in front of the walls. The profile is the cross section.
const ZW = R.LANE_W * 1.5 + 0.7;
const PROFILE = [[-ZW, 0], [-ZW, 3.4], [-ZW * 0.55, 5], [ZW * 0.55, 5], [ZW, 3.4], [ZW, 0]];
const SLICE = 2;
// The stretches that are (partly) in view, nearest first.
function zonesInView() {
  const out = [];
  let m = world.dist + NEAR;
  while (m < world.dist + 95) {
    const zone = R.zoneAt(m);
    if (zone.kind !== 'tuin') out.push(zone);
    m = zone.to + 0.01;
  }
  return out;
}
const inZone = (z, kinds) => kinds.includes(R.zoneAt(world.dist + z).kind);
// Before the sorted things: the floor of a tunnel and the river under a bridge.
function drawZoneGround(ctx, sky, time) {
  const half = R.LANE_W * 1.5 + 0.3;
  for (const zone of zonesInView()) {
    const z0 = Math.max(zone.from - world.dist, NEAR + 0.05), z1 = Math.min(zone.to - world.dist, 95);
    if (z1 <= z0) continue;
    if (zone.kind === 'tunnel') {
      poly(ctx, [proj(-ZW, 0, z0), proj(ZW, 0, z0), proj(ZW, 0, z1), proj(-ZW, 0, z1)], tint(sky, '#6b6158', '#6b5a4c', '#2c2824'), 0);
      poly(ctx, [proj(-half, 0, z0), proj(half, 0, z0), proj(half, 0, z1), proj(-half, 0, z1)], 'rgba(20,14,10,.35)', 0);
    } else if (zone.kind === 'brug') {
      // Water on both sides, with ripples that slide past, and the wooden beam along each edge.
      for (const side of [-1, 1]) {
        const inner = side * (half + 0.32), outer = side * 60;
        poly(ctx, [proj(inner, -0.05, z0), proj(outer, -0.05, z0), proj(outer, -0.05, z1), proj(inner, -0.05, z1)], tint(sky, '#59bde0', '#e0a77a', '#1e3a5a'), 0);
        for (let i = 0; i < 6; i++) {
          const z = z0 + ((i * 9.3 - world.dist * 0.6) % (z1 - z0) + (z1 - z0)) % (z1 - z0), x = side * (half + 1.5 + (i * 2.7) % 9);
          const p = proj(x, -0.05, z);
          if (!p) continue;
          ctx.beginPath(); ctx.ellipse(p[0], p[1], 0.7 * p[2], 0.07 * p[2], 0, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.fill();
        }
        box(ctx, side < 0 ? inner - 0.25 : inner, side < 0 ? inner : inner + 0.25, -0.3, 0.12, z0, z1, '#8e5b33', lineAt(z0));
      }
      // Planks across the path.
      ctx.strokeStyle = 'rgba(110,70,40,.35)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      for (let z = Math.ceil((z0 + world.dist) / 0.9) * 0.9 - world.dist; z < z1; z += 0.9) {
        const a = proj(-half, 0, z), b = proj(half, 0, z);
        if (a && b) { ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); }
      }
      ctx.stroke();
    }
  }
}
// Sorted items for the walls and the entrance of tunnels and greenhouses.
function zoneItems(all) {
  for (const zone of zonesInView()) {
    if (zone.kind === 'brug') continue;
    const start = zone.from - world.dist, end = Math.min(zone.to - world.dist, 95);
    for (let z = Math.max(start, NEAR + 0.05); z < end; z += SLICE) all.push({z, slice: zone, z1: Math.min(z + SLICE, end)});
    if (start > NEAR + 0.05 && start < 95) all.push({z: start - 0.02, portal: zone});
  }
}
const STONE = ['#9a8b7c', '#857768', '#6f6357', '#857768', '#9a8b7c'];
function drawSlice(ctx, zone, za, zb, sky, time) {
  const kas = zone.kind === 'kas', ground = world.dist + za;
  const fade = 1 - Math.min(0.4, za / 140);
  for (let i = 0; i < PROFILE.length - 1; i++) {
    const [ax, ay] = PROFILE[i], [bx, by] = PROFILE[i + 1];
    const quad = [proj(ax, ay, za), proj(bx, by, za), proj(bx, by, zb), proj(ax, ay, zb)];
    poly(ctx, quad, kas ? 'rgba(205,238,250,.22)' : tint(sky, shade(STONE[i], fade), shade(STONE[i], fade * 0.95), shade(STONE[i], fade * 0.45)), 0);
  }
  // Every few metres a rib: stone bands in the tunnel, white frames in the greenhouse.
  const rib = kas ? 2 : 6;
  if (((ground % rib) + rib) % rib < SLICE) {
    const pts = PROFILE.map(([x, y]) => proj(x, y, za));
    if (pts.every(Boolean)) {
      ctx.beginPath();
      pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]));
      ctx.strokeStyle = kas ? 'rgba(255,255,255,.85)' : shade('#5e5247', fade);
      ctx.lineWidth = Math.max(1, (kas ? 0.09 : 0.3) * pts[0][2]);
      ctx.lineJoin = 'round';
      ctx.stroke();
    }
    // Lamps on the tunnel walls; tomato plants along the greenhouse walls.
    if (!kas && ((ground % 12) + 12) % 12 < SLICE) {
      for (const side of [-1, 1]) {
        const p = proj(side * (ZW - 0.05), 2.7, za);
        if (!p) continue;
        const r = 0.9 * p[2];
        const glow = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], r);
        glow.addColorStop(0, 'rgba(255,226,140,.85)'); glow.addColorStop(1, 'rgba(255,200,90,0)');
        ctx.fillStyle = glow;
        ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(p[0], p[1], 0.13 * p[2], 0, Math.PI * 2);
        ctx.fillStyle = '#fff1b8'; ctx.fill();
      }
    }
  }
  if (kas && ((ground % 4) + 4) % 4 < SLICE) {
    for (const side of [-1, 1]) {
      const x = side * (ZW - 0.55), z = za + 0.6;
      box(ctx, x - 0.3, x + 0.3, 0, 0.4, z, z + 0.5, '#c9783c', lineAt(z));
      blob(ctx, [[x, 0.9, z + 0.25, 0.38], [x - side * 0.15, 1.35, z + 0.25, 0.3], [x + side * 0.05, 1.7, z + 0.25, 0.22]], '#5c9a4c');
      for (const [dx, dy] of [[0.18, 1.0], [-0.12, 1.45], [0.1, 1.75]]) {
        const p = proj(x + dx * side, dy, z + 0.05);
        if (!p) continue;
        ctx.beginPath(); ctx.arc(p[0], p[1], 0.1 * p[2], 0, Math.PI * 2);
        ctx.fillStyle = '#e8495a'; ctx.fill();
      }
    }
  }
}
// The way in: a grassy hill with a stone arch for the tunnel, a white frame for the greenhouse.
function drawPortal(ctx, zone, z, sky) {
  const hole = PROFILE.map(([x, y]) => proj(x, y, z));
  if (!hole.every(Boolean)) return;
  const lw = lineAt(z);
  const path = (pts, close = true) => { pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); if (close) ctx.closePath(); };
  if (zone.kind === 'tunnel') {
    const hill = [];
    for (let i = 0; i <= 24; i++) {
      const u = i / 24 * 2 - 1, x = u * 34, y = Math.max(0, 9.5 * Math.cos(u * Math.PI / 2) ** 0.8 + Math.sin(u * 9) * 0.35);
      hill.push(proj(x, i === 0 || i === 24 ? 0 : y, z));
    }
    if (!hill.every(Boolean)) return;
    ctx.beginPath(); path(hill); path(hole);
    ctx.fillStyle = tint(sky, '#7cc06a', '#9fae5c', '#2f4a33'); ctx.fill('evenodd');
    ctx.lineWidth = lw; ctx.strokeStyle = ink; ctx.stroke();
    // A few bushes on top of the hill.
    for (const [x, y] of [[-12, 7.4], [-5, 8.9], [9, 8.2], [16, 6.2]]) blob(ctx, [[x, y + 0.5, z + 0.3, 0.9], [x + 0.8, y + 0.3, z + 0.3, 0.7]], tint(sky, '#5c9a4c', '#7a8a40', '#22402a'));
    // The stone arch around the opening.
    const ring = PROFILE.map(([x, y]) => proj(x * 1.18, y === 0 ? 0 : y * 1.1 + 0.4, z));
    if (!ring.every(Boolean)) return;
    ctx.beginPath(); path(ring); path(hole);
    ctx.fillStyle = tint(sky, '#b3a493', '#b59a80', '#4a433c'); ctx.fill('evenodd');
    ctx.stroke();
  } else {
    ctx.beginPath(); path(hole, false);
    ctx.strokeStyle = '#fffbf4'; ctx.lineWidth = Math.max(2, 0.16 * hole[0][2]); ctx.lineJoin = 'round'; ctx.stroke();
    ctx.lineWidth = lw; ctx.strokeStyle = ink;
    ctx.beginPath(); path(hole, false); ctx.stroke();
  }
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
    // A rolling cart is painted red, so you see at once that it comes at you.
    box(ctx, x - half, x + half, 0.38, 1.32, z, z + d, o.rolling ? '#d0604c' : '#c58b52', lw);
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
      // A rolling cart's wheels turn.
      if (o.rolling) {
        const a = calm() ? 0.6 : world.t * (world.speed + R.DRIVE) / 0.3;
        ctx.beginPath();
        for (const turn of [a, a + Math.PI / 2]) {
          const dx = Math.cos(turn) * r * 0.36, dy = Math.sin(turn) * r * 0.68;
          ctx.moveTo(p[0] - dx, p[1] - dy); ctx.lineTo(p[0] + dx, p[1] + dy);
        }
        ctx.strokeStyle = '#c58b52'; ctx.lineWidth = Math.max(1, lw * 0.8); ctx.stroke();
      }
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
    // A rolling cart carries a swinging lantern on a pole at the front, so you see it coming.
    if (o.rolling) {
      const swing = calm() ? 0 : Math.sin(world.t * 9 + o.lane) * 0.08;
      const foot = proj(x, 1.32, z + 0.25), lamp = proj(x + swing, 2.75, z + 0.25);
      if (foot && lamp) {
        ctx.beginPath(); ctx.moveTo(foot[0], foot[1]); ctx.lineTo(lamp[0], lamp[1] - 0.1 * lamp[2]);
        ctx.strokeStyle = '#4a302b'; ctx.lineWidth = Math.max(1.5, 0.07 * lamp[2]); ctx.stroke();
        const s = lamp[2], pulse = calm() ? 1 : 0.85 + Math.sin(world.t * 12) * 0.15;
        const glow = ctx.createRadialGradient(lamp[0], lamp[1], 0, lamp[0], lamp[1], s * 1.2 * pulse);
        glow.addColorStop(0, 'rgba(255,236,150,.9)'); glow.addColorStop(1, 'rgba(255,200,80,0)');
        ctx.fillStyle = glow;
        ctx.beginPath(); ctx.arc(lamp[0], lamp[1], s * 1.2 * pulse, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.roundRect(lamp[0] - s * 0.15, lamp[1] - s * 0.19, s * 0.3, s * 0.38, s * 0.06);
        ctx.fillStyle = '#ffe58e'; ctx.fill(); ctx.lineWidth = Math.max(1, lw * 0.8); ctx.strokeStyle = ink; ctx.stroke();
      }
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
  } else if (o.type === 'power') {
    // A soap bubble with the power-up inside, glowing in its colour.
    const bob = calm() ? 0 : Math.sin(world.t * 4 + o.z) * 0.1;
    const p = proj(x, o.y + bob, z), g = proj(x, 0, z);
    if (!p) return;
    const r = 0.44 * p[2], color = R.POWERS[o.kind].color;
    if (g) { ctx.beginPath(); ctx.ellipse(g[0], g[1], 0.3 * g[2], 0.08 * g[2], 0, 0, Math.PI * 2); ctx.fillStyle = 'rgba(42,28,30,.15)'; ctx.fill(); }
    const pulse = calm() ? 1 : 1 + Math.sin(world.t * 8) * 0.08;
    ctx.beginPath(); ctx.arc(p[0], p[1], r * 1.7 * pulse, 0, Math.PI * 2); ctx.fillStyle = rgba(color, 0.28); ctx.fill();
    ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,253,248,.7)'; ctx.fill();
    ctx.lineWidth = Math.max(1.2, r / 9); ctx.strokeStyle = ink; ctx.stroke();
    powerIcon(ctx, o.kind, p[0], p[1], r * 0.6);
    ctx.beginPath(); ctx.arc(p[0], p[1], r * 0.78, -2.5, -1.7); ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.lineWidth = Math.max(1.5, r / 6); ctx.lineCap = 'round'; ctx.stroke();
  }
}
// The picture inside a power-up: a magnet, a shield, or "x2".
function powerIcon(ctx, kind, x, y, s) {
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'butt';
  if (kind === 'magneet') {
    ctx.beginPath();
    ctx.moveTo(x - s * 0.55, y - s * 0.7);
    ctx.lineTo(x - s * 0.55, y);
    ctx.arc(x, y, s * 0.55, Math.PI, 0, true);
    ctx.lineTo(x + s * 0.55, y - s * 0.7);
    ctx.strokeStyle = ink; ctx.lineWidth = s * 0.62; ctx.stroke();
    ctx.strokeStyle = '#e8495a'; ctx.lineWidth = s * 0.38; ctx.stroke();
    for (const side of [-1, 1]) {
      ctx.beginPath(); ctx.rect(x + side * s * 0.55 - s * 0.19, y - s * 0.86, s * 0.38, s * 0.26);
      ctx.fillStyle = '#e9e4de'; ctx.fill(); ctx.lineWidth = Math.max(1, s * 0.1); ctx.strokeStyle = ink; ctx.stroke();
    }
  } else if (kind === 'schild') {
    ctx.beginPath();
    ctx.moveTo(x, y - s * 0.9);
    ctx.lineTo(x + s * 0.72, y - s * 0.6);
    ctx.quadraticCurveTo(x + s * 0.72, y + s * 0.45, x, y + s * 0.92);
    ctx.quadraticCurveTo(x - s * 0.72, y + s * 0.45, x - s * 0.72, y - s * 0.6);
    ctx.closePath();
    ctx.fillStyle = '#7cc6e0'; ctx.fill(); ctx.lineWidth = Math.max(1.2, s * 0.14); ctx.strokeStyle = ink; ctx.stroke();
    star(ctx, x, y, s * 0.36, '#fffbf4', Math.max(0.8, s * 0.06));
  } else {
    ctx.font = `900 ${Math.round(s * 1.25)}px ui-rounded, system-ui, sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = Math.max(2, s * 0.28); ctx.strokeStyle = ink; ctx.strokeText('x2', x, y + s * 0.05);
    ctx.fillStyle = '#f6c34f'; ctx.fillText('x2', x, y + s * 0.05);
  }
  ctx.restore();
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
  } else if (s.kind === 'molen') {
    // A little windmill whose sails keep turning.
    const bw = 0.95 * size, tw = 0.55 * size, hgt = 3.3 * size, zf = z + bw - tw;
    poly(ctx, [proj(x - bw, 0, z), proj(x + bw, 0, z), proj(x + tw, hgt, zf), proj(x - tw, hgt, zf)], '#c49a6c', lw);
    const sx = x < view.camX ? 1 : -1;
    poly(ctx, [proj(x + sx * bw, 0, z), proj(x + sx * bw, 0, z + bw * 2), proj(x + sx * tw, hgt, zf + tw * 2), proj(x + sx * tw, hgt, zf)], '#a07a52', lw);
    poly(ctx, [proj(x - tw - 0.2, hgt, zf - 0.1), proj(x + tw + 0.2, hgt, zf - 0.1), proj(x, hgt + 0.95 * size, zf + tw)], s.roof, lw);
    flat(ctx, x, 0, z - 0.01, [[-0.26, 0], [0.26, 0], [0.26, 0.75], [0, 0.92], [-0.26, 0.75]], '#8b5a3c', lw);
    const glow = night ? '#ffd76a' : '#bfe3ee', wy = hgt * 0.55;
    flat(ctx, x, wy, z + (bw - tw) * 0.55 - 0.01, [[-0.2, 0], [0.2, 0], [0.2, 0.36], [-0.2, 0.36]], glow, lw);
    const hub = [x, hgt - 0.15 * size, zf - 0.3], spin = calm() ? 0.5 : world.t * 1.4 + size * 3, L = 2.05 * size;
    for (let i = 0; i < 4; i++) {
      const a = spin + i * Math.PI / 2, c = Math.cos(a), sn = Math.sin(a), along = d => [c * d, sn * d], side = (d, wd) => [c * d - sn * wd, sn * d + c * wd];
      flat(ctx, hub[0], hub[1], hub[2], [along(0), side(0.08, 0.06), side(L, 0.06), side(L, -0.06), side(0.08, -0.06)], '#7a5236', Math.max(0.8, lw * 0.6));
      flat(ctx, hub[0], hub[1], hub[2] - 0.01, [side(L * 0.3, 0.07), side(L, 0.07), side(L, 0.44), side(L * 0.3, 0.44)], '#fffbf4', Math.max(0.8, lw * 0.7));
      flat(ctx, hub[0], hub[1], hub[2] - 0.02, [side(L * 0.3, 0.25), side(L, 0.25), side(L, 0.27), side(L * 0.3, 0.27)], 'rgba(74,48,43,.35)', 0);
    }
    const p = proj(...hub);
    if (p) { ctx.beginPath(); ctx.arc(p[0], p[1], 0.13 * p[2], 0, Math.PI * 2); ctx.fillStyle = '#7a5236'; ctx.fill(); ctx.lineWidth = lw; ctx.strokeStyle = ink; ctx.stroke(); }
  } else if (s.kind === 'boog') {
    // A rose arch over the whole path: two white posts under a bow of leaves and roses.
    const half = R.LANE_W * 1.5 + 0.55, top = 3.2;
    for (const side of [-1, 1]) box(ctx, side * half - 0.1, side * half + 0.1, 0, top, z, z + 0.2, '#fffbf4', lw);
    const leaves = [];
    for (let i = 0; i <= 12; i++) { const a = Math.PI - i / 12 * Math.PI; leaves.push([Math.cos(a) * half, top + Math.sin(a) * 0.95, z + 0.1, 0.34]); }
    for (const side of [-1, 1]) for (let y = 0.5; y < top; y += 0.7) leaves.push([side * (half + 0.05), y, z + 0.1, 0.24]);
    blob(ctx, leaves, '#6fae5c');
    leaves.forEach(([lx, ly], i) => {
      if (i % 2) return;
      const p = proj(lx + 0.08, ly + 0.05, z - 0.2);
      if (p) star(ctx, p[0], p[1], Math.max(2, 0.15 * p[2]), i % 4 ? '#e8495a' : '#f3a2b4', Math.max(0.8, lw * 0.6));
    });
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
  // Just after the bubble popped the cat blinks: it cannot be hit for a moment.
  if (world.safe > 0 && !calm() && Math.floor(time / 90) % 2) ctx.globalAlpha = 0.45;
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
  const {fur, stripe} = myCat, pad = '#f3a2b4';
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
  ctx.globalAlpha = 1;
  // The bubble shield around the cat, blinking when it is almost gone.
  const shield = world.powers.schild || 0;
  if (shield > 0 && !(shield < 2 && Math.floor(time / 130) % 2)) {
    const cx = bx, cy = by - 0.5 * k, r = 0.8 * k;
    const g = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.35, r * 0.1, cx, cy, r);
    g.addColorStop(0, 'rgba(255,255,255,.45)');
    g.addColorStop(0.7, 'rgba(124,198,224,.14)');
    g.addColorStop(1, 'rgba(124,198,224,.5)');
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = g; ctx.fill();
    ctx.lineWidth = 2.4; ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.stroke();
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(cx, cy, r * 0.84, -2.7, -1.9); ctx.strokeStyle = 'rgba(243,162,180,.85)'; ctx.lineWidth = 3; ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, r * 0.84, 0.3, 0.8); ctx.strokeStyle = 'rgba(246,214,90,.75)'; ctx.stroke();
  }
  // The magnet's pull: red rings on the ground and a magnet above the head.
  if (world.powers.magneet > 0) {
    if (!calm()) for (let i = 0; i < 3; i++) {
      const q = (time / 650 + i / 3) % 1;
      ctx.beginPath();
      ctx.ellipse(ground[0], ground[1], (0.5 + q * 2.4) * k, (0.15 + q * 0.7) * k, 0, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(232,73,90,${0.55 * (1 - q)})`;
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }
    const bob = calm() ? 0 : Math.sin(time / 200) * 0.05 * k;
    powerIcon(ctx, 'magneet', bx, by - 1.5 * k + bob, 0.26 * k);
  }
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
function sparkle(o, text, color = '#ffe58e') {
  const x = o.mx ?? o.lane * R.LANE_W, y = o.my ?? o.y;
  world.fx.push({kind: 'text', text, color, x, y: y + 0.4, z: 0.4, vx: 0, vy: 1.6, life: 0, max: 0.7});
  if (calm()) return;
  for (let i = 0; i < 7; i++) {
    const a = i / 7 * Math.PI * 2;
    world.fx.push({kind: 'spark', color, x, y, z: 0.4, vx: Math.cos(a) * 2.2, vy: Math.sin(a) * 2.2 + 0.6, life: 0, max: 0.45});
  }
}
// A ring of sparks in one colour around the cat: a power-up, or the bubble popping.
function burst(color, count = 14, speed = 3.2) {
  if (calm()) return;
  const c = world.cat;
  for (let i = 0; i < count; i++) {
    const a = i / count * Math.PI * 2;
    world.fx.push({kind: 'spark', color, x: c.x, y: c.y + 0.6, z: 0, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed + 1, life: 0, max: 0.55});
  }
}
// A big word in the middle of the screen: "Rennen!", "500 m!", "Magneet!".
function banner(text, color = '#ffe58e') { world.banner = {text, color, life: 0}; }
function drawWord(ctx, text, color, t, size) {
  const {w, h} = view;
  const pop = calm() ? 1 : t < 0.15 ? 0.55 + t / 0.15 * 0.6 : t < 0.28 ? 1.15 - (t - 0.15) * 1.15 : 1;
  ctx.save();
  ctx.globalAlpha = t > 0.72 ? Math.max(0, (1 - t) / 0.28) : 1;
  ctx.translate(w / 2, h * 0.36 - (calm() ? 0 : t * 16));
  ctx.scale(pop, pop);
  ctx.font = `900 ${Math.round(size)}px ui-rounded, system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineWidth = Math.max(6, size * 0.16);
  ctx.strokeStyle = ink;
  ctx.strokeText(text, 0, 0);
  ctx.fillStyle = color;
  ctx.fillText(text, 0, 0);
  ctx.restore();
}
function drawBanner(ctx) {
  const u = Math.min(view.w, view.h);
  if (state === 'count') {
    const n = Math.ceil(world.count / 0.5);
    if (n > 0) drawWord(ctx, String(n), '#fffbf4', 1 - (world.count - (n - 1) * 0.5) / 0.5, u * 0.22);
  }
  const b = world.banner;
  if (!b) return;
  if (b.life >= 1.1) { world.banner = null; return; }
  drawWord(ctx, b.text, b.color, b.life / 1.1, u * 0.105);
}
function stepFx(dt, step) {
  for (const f of world.fx) {
    f.life += dt;
    f.x += f.vx * dt;
    f.y += f.vy * dt;
    if (f.kind === 'dust' || f.trail) f.z -= step * 0.06;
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
      star(ctx, p[0], p[1], 0.1 * p[2] * (1 - t * 0.5), f.color || '#ffe58e', 1.2);
    } else {
      ctx.font = `900 ${Math.round(0.36 * p[2])}px ui-rounded, system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.lineWidth = 4; ctx.strokeStyle = ink; ctx.lineJoin = 'round';
      ctx.strokeText(f.text, p[0], p[1]);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, p[0], p[1]);
    }
  }
  ctx.globalAlpha = 1;
}
// White streaks at the edges of the screen once the cat runs fast.
function speedLines(ctx, time) {
  const {w, h, hy} = view, strength = Math.min(1.6, (world.speed - 15) / 9);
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
  // Doemsdag is always a storm night; other weeks follow the day cycle.
  const sky = isDoom() ? {night: .85, gold: 0} : R.skyAt(world.dist + world.skyShift), night = sky.night > 0.5;
  ctx.save();
  if (state === 'crash' && !calm()) ctx.translate(Math.sin(time / 25) * 5 * (1 - world.crash / 0.9), 0);
  drawSky(ctx, sky, time);
  drawGround(ctx, sky);
  drawZoneGround(ctx, sky, time);
  // Far to near: scenery, fence posts and things, with the cat in between at z = 0.
  const all = [];
  for (const s of world.scenery) all.push({z: s.z, s});
  for (const o of world.things) all.push({z: o.z, o});
  for (let z = -(world.dist % POST) - POST * 2; z < 56; z += POST) if (!inZone(z, ['tunnel', 'kas'])) for (const side of [-1, 1]) all.push({z: z - 0.8, fence: side, at: z});
  zoneItems(all);
  all.sort((a, b) => b.z - a.z);
  let catDrawn = false;
  for (const item of all) {
    if (!catDrawn && item.z < -0.3) { drawCat(ctx, time); catDrawn = true; }
    // Far things fade in instead of popping up.
    ctx.globalAlpha = Math.max(0, Math.min(1, (92 - item.z) / 30));
    if (item.s) drawScenery(ctx, item.s, night);
    else if (item.slice) drawSlice(ctx, item.slice, item.z, item.z1, sky, time);
    else if (item.portal) drawPortal(ctx, item.portal, item.z + 0.02, sky);
    else if (item.o?.knock) drawKnocked(ctx, item.o);
    else if (item.o) drawThing(ctx, item.o);
    else drawFence(ctx, item.fence, item.at);
    ctx.globalAlpha = 1;
  }
  if (!catDrawn) drawCat(ctx, time);
  drawFx(ctx);
  speedLines(ctx, time);
  if (sky.night > 0.02) { ctx.fillStyle = isDoom() ? `rgba(6,26,14,${0.14 * sky.night})` : `rgba(20,24,60,${0.16 * sky.night})`; ctx.fillRect(0, 0, w, h); }
  if (sky.gold > 0.02) { ctx.fillStyle = `rgba(255,140,70,${0.08 * sky.gold})`; ctx.fillRect(0, 0, w, h); }
  ctx.restore();
  drawBanner(ctx);
}
// A thing the bubble shield bumped away: it tumbles off to the side and fades.
function drawKnocked(ctx, o) {
  const base = proj(o.lane * R.LANE_W, 0.6, o.z), moved = proj(o.lane * R.LANE_W + o.knock.x, 0.6 + o.knock.y, o.z);
  if (!base || !moved) return;
  ctx.save();
  ctx.globalAlpha *= Math.max(0, 1 - o.knock.life / 1.1);
  ctx.translate(moved[0], moved[1]);
  ctx.rotate(o.knock.spin);
  ctx.translate(-base[0], -base[1]);
  drawThing(ctx, o);
  ctx.restore();
}

// ---------- Update ----------
function laneOf(x) { return Math.round(x / R.LANE_W); }
function update(dt) {
  const c = world.cat;
  if (world.banner) world.banner.life += dt;
  if (state === 'crash') {
    world.crash += dt;
    stepFx(dt, 0);
    if (world.crash > 0.9) gameOver();
    return;
  }
  if (state === 'count') {
    // 3, 2, 1... the cat already runs on the spot.
    const before = Math.ceil(world.count / 0.5);
    world.count -= dt;
    c.phase += dt * 9;
    const after = Math.ceil(world.count / 0.5);
    if (after !== before && after > 0) sfx.count(false);
    if (world.count <= 0) { state = 'run'; sfx.count(true); banner('Rennen!', '#8cc07a'); }
    stepFx(dt, 0);
    return;
  }
  if (state !== 'run') { c.phase += dt * 6; stepFx(dt, 0); return; }
  world.t += dt;
  world.speed = R.speedAt(world.t);
  const step = world.speed * dt;
  world.dist += step;
  for (const o of world.things) o.z -= step + (o.rolling && !o.knock ? R.DRIVE * dt : 0);
  for (const s of world.scenery) s.z -= step;
  world.things = world.things.filter(o => o.z > -6 && !o.taken && !(o.knock && o.knock.life > 1.1));
  world.scenery = world.scenery.filter(s => s.z > -8);
  spawn();
  // Lanes, jumping and sliding.
  const target = c.lane * R.LANE_W;
  c.x += Math.sign(target - c.x) * Math.min(Math.abs(target - c.x), dt * 13);
  if (c.y > 0 || c.vy > 0) {
    c.vy -= R.GRAVITY * dt * (c.slide > 0 ? 3 : 1);
    c.y = Math.max(0, c.y + c.vy * dt);
    if (c.y === 0) { c.vy = 0; puff(6, 1.3); sfx.land(); }
  }
  // Little clouds of dust from the paws.
  world.dust -= dt;
  if (c.y === 0 && world.dust <= 0) { puff(c.slide > 0 ? 3 : 1); world.dust = c.slide > 0 ? 0.06 : 0.14; }
  // Power-ups run out; with double fish the cat leaves a trail of coloured sparks.
  for (const kind of R.POWER_KINDS) if (world.powers[kind] > 0) world.powers[kind] = Math.max(0, world.powers[kind] - dt);
  world.safe = Math.max(0, world.safe - dt);
  world.trail -= dt;
  if (world.powers.dubbel > 0 && world.trail <= 0 && !calm()) {
    world.trail = 0.045;
    const colors = ['#f6c34f', '#f3a2b4', '#7cc6e0', '#8cc07a', '#a387c4'];
    world.fx.push({kind: 'spark', trail: true, color: colors[Math.floor(world.t * 20) % colors.length], x: c.x + (Math.random() - 0.5) * 0.5, y: c.y + 0.3 + Math.random() * 0.6, z: -0.2, vx: (Math.random() - 0.5) * 0.6, vy: 0.4, life: 0, max: 0.5});
  }
  stepFx(dt, step);
  c.slide = Math.max(0, c.slide - dt);
  c.phase += dt * world.speed * 1.1;
  // Every 250 metres a cheer, and one when you pass your best score.
  if (world.dist >= world.nextMile) {
    banner(world.nextMile.toLocaleString('nl-NL') + ' m!', '#fffbf4');
    sfx.milestone();
    world.nextMile += 250;
  }
  if (best > 0 && !world.beat && R.score(world.dist, world.fish) > best) {
    world.beat = true;
    banner('Nieuw record!', '#f3a2b4');
    sfx.milestone();
  }
  // The magnet pulls fish from every lane toward the cat.
  const magnet = world.powers.magneet > 0;
  for (const o of world.things) {
    if (o.knock) {
      o.knock.life += dt;
      o.knock.x += o.knock.vx * dt;
      o.knock.y += o.knock.vy * dt;
      o.knock.vy -= 20 * dt;
      o.knock.spin += o.knock.vx * dt * 0.6;
      continue;
    }
    if (!magnet || o.type !== 'vis' || o.z > 18 || o.z < -1) continue;
    o.mx ??= o.lane * R.LANE_W;
    o.my ??= o.y;
    const pull = Math.min(1, dt * (o.z < 7 ? 11 : 4));
    o.mx += (c.x - o.mx) * pull;
    o.my += (c.y + 0.5 - o.my) * pull;
    if (o.z > 0.1) o.z = Math.max(0.1, o.z - dt * 9);
  }
  // Hits, fish and power-ups: the cat is about half a metre deep, around z = 0.
  const lane = laneOf(c.x), between = Math.abs(c.x - lane * R.LANE_W) > R.LANE_W * 0.42;
  for (const o of world.things) {
    if (o.taken || o.knock) continue;
    if (o.type === 'vis') {
      const near = o.mx !== undefined ? Math.abs(o.mx - c.x) < 0.9 : o.lane === lane;
      if (Math.abs(o.z) < 0.6 && near && Math.abs((o.my ?? o.y) - (c.y + 0.5)) < 0.85) takeFish(o);
      continue;
    }
    if (o.type === 'power') {
      if (Math.abs(o.z) < 0.7 && o.lane === lane && Math.abs(o.y - (c.y + 0.5)) < 1.1) takePower(o);
      continue;
    }
    const depth = R.KINDS[o.type].depth;
    if (o.z < 0.3 && o.z + depth > -0.3 && o.lane === lane && !between && R.hits(o.type, c.y, c.slide > 0)) {
      if (world.safe > 0) continue;
      if (world.powers.schild > 0) { popShield(o); continue; }
      crash(o.type);
      return;
    }
  }
  if (world.t > 3.5) $('hint').hidden = true;
  hud();
}
function takeFish(o) {
  o.taken = true;
  const value = world.powers.dubbel > 0 ? 2 : 1;
  world.fish += value;
  world.caught++;
  // Fish close after each other ring higher and higher.
  world.combo = world.t - world.lastFish < 0.75 ? world.combo + 1 : 0;
  world.lastFish = world.t;
  sfx.fish(world.combo);
  buzz(6);
  sparkle(o, '+' + value * 10, value > 1 ? '#f3a2b4' : '#ffe58e');
}
function takePower(o) {
  o.taken = true;
  const info = R.POWERS[o.kind];
  world.powers[o.kind] = info.seconds;
  sfx.power();
  buzz(14);
  banner(info.label + '!', info.color);
  burst(info.color);
}
// The bubble takes the bump: the thing tumbles away and the cat runs on.
function popShield(o) {
  world.powers.schild = 0;
  world.safe = 1;
  const away = o.lane === 0 ? (Math.random() < 0.5 ? -1 : 1) : o.lane;
  o.knock = {x: 0, y: 0, vx: away * 7, vy: 7, spin: 0, life: 0};
  sfx.shieldPop();
  buzz(30);
  banner('Plop!', '#7cc6e0');
  burst('#bfe3ee', 18, 4);
}

function crash(kind) {
  state = 'crash';
  world.crash = 0;
  world.why = kind;
  buzz(40);
  sfx.crash();
}
function gameOver() {
  state = 'over';
  const points = R.score(world.dist, world.fish);
  const record = points > best;
  if (record) best = points;
  save.save({best, seen: true});
  // Battlepass quests: only counts, nothing else leaves this game.
  const metres = Math.floor(world.dist);
  logQuest({'renner-vis': world.caught, 'renner-runs': 1, 'renner-meters': metres});
  logBest('renner-run', metres);
  logBest('renner-play', 1);
  const why = {heg: 'Tegen een heg gebotst', lijn: 'In de was blijven hangen', kar: 'Tegen een kar met pompoenen'};
  const titles = {heg: 'Au, mijn snorharen!', lijn: 'Verstrikt in de sokken!', kar: 'Pompoenen overal!'};
  $('over-why').textContent = why[world.why] || 'Botsing!';
  $('over-title').textContent = titles[world.why] || 'Au!';
  $('over-score').textContent = points.toLocaleString('nl-NL');
  $('over-m').textContent = Math.floor(world.dist).toLocaleString('nl-NL');
  $('over-f').textContent = world.caught;
  $('over-best').textContent = record ? 'Nieuwe beste score!' : 'Beste: ' + best.toLocaleString('nl-NL');
  $('over-best').classList.toggle('record', record);
  $('over').showModal();
  if (record) { confetti(50); sfx.record(); }
}
let shownScore = -1, shownPowers = '';
function hud() {
  $('fish').textContent = world.caught;
  const points = R.score(world.dist, world.fish);
  if (points !== shownScore) { shownScore = points; $('score').textContent = points.toLocaleString('nl-NL'); }
  // The power-ups that are on, each with a bar that runs down.
  const active = R.POWER_KINDS.filter(kind => world.powers[kind] > 0), key = active.join();
  const box = $('powers');
  if (key !== shownPowers) {
    shownPowers = key;
    box.replaceChildren(...active.map(kind => {
      const chip = document.createElement('span');
      chip.className = 'power-chip';
      chip.dataset.kind = kind;
      chip.innerHTML = powerSvg[kind] + '<b>' + R.POWERS[kind].label + '</b>';
      return chip;
    }));
  }
  for (const chip of box.children) {
    const left = world.powers[chip.dataset.kind] || 0;
    chip.style.setProperty('--left', (left / R.POWERS[chip.dataset.kind].seconds).toFixed(3));
    chip.classList.toggle('ending', left < 2);
  }
}
const powerSvg = {
  magneet: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5v7a6 6 0 0 0 12 0V5" fill="none" stroke="#4a302b" stroke-width="7"/><path d="M6 5v7a6 6 0 0 0 12 0V5" fill="none" stroke="#e8495a" stroke-width="4"/><path d="M3.5 2.5h5v3.4h-5zM15.5 2.5h5v3.4h-5z" fill="#e9e4de" stroke="#4a302b" stroke-width="1.4"/></svg>',
  schild: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5 19.5 5.5c0 8-3 13-7.5 16-4.5-3-7.5-8-7.5-16Z" fill="#7cc6e0" stroke="#4a302b" stroke-width="2" stroke-linejoin="round"/><path d="m12 7.5 1.4 2.9 3.1.4-2.3 2.2.6 3.1-2.8-1.5-2.8 1.5.6-3.1-2.3-2.2 3.1-.4Z" fill="#fffbf4"/></svg>',
  dubbel: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#f6c34f" stroke="#4a302b" stroke-width="2"/><text x="12" y="16.3" text-anchor="middle" font-size="11.5" font-weight="900" font-family="system-ui,sans-serif" fill="#4a302b">x2</text></svg>'
};

// ---------- Controls ----------
function move(dir) {
  if (state !== 'run') return;
  const c = world.cat;
  if (dir === 'left' && c.lane > -1) { c.lane--; buzz(6); sfx.lane(); }
  else if (dir === 'right' && c.lane < 1) { c.lane++; buzz(6); sfx.lane(); }
  else if (dir === 'up' && c.y === 0) { c.vy = R.JUMP; c.slide = 0; c.y = 0.001; buzz(6); sfx.jump(); }
  else if (dir === 'down') { c.slide = R.SLIDE; buzz(6); sfx.slide(); }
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
  // A short 3-2-1 first, so your thumb is ready.
  state = calm() ? 'run' : 'count';
  world.count = 1.5;
  shownPowers = '';
  $('powers').replaceChildren();
  if (state === 'count') sfx.count(false);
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
