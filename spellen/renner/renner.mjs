// Tuinrenner: the screen. A small perspective painter on a canvas: the path, the garden on both sides,
// obstacles, fish and the cat seen from behind. Rules live in rules.mjs.
import * as R from './rules.mjs';
import {makeLands} from './landen.mjs';
import {store, buzz, calm, dark, rand, fitCanvas, confetti, countUp, season, isCasino, isDoom, isManor, isWinter as winter, meteor, aurora, chosenCat} from '../kit.mjs';
import {sfx} from '../sfx.mjs';
import {hit, music} from '../../sound.mjs';
import {logQuest, logBest} from '../../questlog.mjs';
import {totalOf} from '../../ranking-sync.mjs';
// The cat you chose in Katten Tuin runs here, in its own fur colours.
const myCat = chosenCat();

const $ = id => document.getElementById(id);
const save = store('renner.001');
const data = save.load({});
let best = Math.max(0, Number(data.best) || 0), total = totalOf(data); /* every run together, for the leaderboard */
const canvas = $('run');
const ink = '#3b2630';

// ---------- World state ----------
let state = 'ready', world, last = 0, view = null;
function fresh() {
  const seed = Math.floor(Math.random() * 2 ** 31);
  return {
    rnd: rand(seed), t: 0, dist: 0, fish: 0, speed: R.speedAt(0),
    cat: {lane: 0, x: 0, y: 0, vy: 0, slide: 0, phase: 0},
    things: [], scenery: [], fx: [], nextRow: 34, nextScene: 0, steps: 0, skyline: null, inside: 0, crash: 0, why: '', dust: 0,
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
const winterKinds = ['huis', 'den', 'den', 'sneeuwpop', 'huis', 'den', 'struik', 'den', 'lantaarn', 'molen', 'pakjes', 'den'];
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
      } else if (o.cross !== undefined) {
        // Not while a rolling cart is on its way through one of the lanes: then there would be too little room.
        if (R.LANES.every(lane => clear(lane))) world.things.push({type: o.kind, lane: 0, z: ahead, cross: o.cross, sx: 0, way: 1});
      } else world.things.push({type: o.kind, lane: o.lane, z: ahead});
    }
    for (const f of row.fish) if (clear(f.lane, f.dz)) world.things.push({type: 'vis', lane: f.lane, z: ahead + f.dz, y: f.y});
    if (row.power && clear(row.power.lane, row.power.dz)) world.things.push({type: 'power', kind: row.power.kind, lane: row.power.lane, z: ahead + row.power.dz, y: row.power.y});
    world.nextRow += R.gapAt(world.speed, hard, world.rnd);
  }
  while (world.nextScene < world.dist + 90) {
    // No houses or trees inside a tunnel, on a bridge or in the greenhouse (and a little room around them).
    const here = R.zoneAt(world.nextScene), near = R.zoneAt(world.nextScene + 6);
    if (here.kind !== 'tuin' || near.kind !== 'tuin') { world.nextScene = here.kind !== 'tuin' ? here.to + .4 : near.from + .4; world.steps = 0; continue; }
    if (here.land !== 'dorp') {
      world.nextScene += lands.place(here.land, world.rnd, world.nextScene - world.dist, world.steps++, thing => world.scenery.push(thing));
      continue;
    }
    for (const side of [-1, 1]) {
      const kinds = winter() ? winterKinds : sceneryKinds, kind = kinds[Math.floor(world.rnd() * kinds.length)];
      world.scenery.push({kind, side, z: world.nextScene - world.dist + world.rnd() * 3, x: side * (R.LANE_W * 1.5 + (kind === 'huis' || kind === 'molen' ? 3.1 : 2.2) + world.rnd() * 2.2),
        color: housePaint[Math.floor(world.rnd() * housePaint.length)], roof: roofPaint[Math.floor(world.rnd() * roofPaint.length)], size: 0.8 + world.rnd() * 0.5});
    }
    // Now and then a rose arch over the whole path.
    if (world.rnd() < 0.09) world.scenery.push({kind: 'boog', side: 0, x: 0, z: world.nextScene - world.dist + 1.5, size: 1});
    world.nextScene += 7 + world.rnd() * 4;
  }
}

// ---------- Drawing helpers ----------
// Only the cat has an ink outline. The garden is painted in plain shapes: a lighter top, a darker side.
const font = size => `800 ${Math.round(size)}px Gabarito, ui-rounded, system-ui, sans-serif`;
const bulbs = ['#e8434f', '#ffd05a', '#4fb37a', '#58b4e0'];
function poly(ctx, pts, fill) {
  if (pts.some(p => !p)) return;
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}
function dot(ctx, x, y, r, color) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = color; ctx.fill(); }
// A dot in the world: across, up, away, radius in metres.
function ball(ctx, x, y, z, r, color) { const p = proj(x, y, z); if (p) dot(ctx, p[0], p[1], Math.max(1, r * p[2]), color); }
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
// A box from x0..x1, y0..y1, z0..z1: the top, the side that faces the camera, and the front.
function box(ctx, x0, x1, y0, y1, z0, z1, color, top) {
  poly(ctx, [proj(x0, y1, z0), proj(x1, y1, z0), proj(x1, y1, z1), proj(x0, y1, z1)], top || shade(color, 1.14));
  if (x1 < view.camX) poly(ctx, [proj(x1, y0, z0), proj(x1, y0, z1), proj(x1, y1, z1), proj(x1, y1, z0)], shade(color, 0.8));
  if (x0 > view.camX) poly(ctx, [proj(x0, y0, z0), proj(x0, y0, z1), proj(x0, y1, z1), proj(x0, y1, z0)], shade(color, 0.8));
  poly(ctx, [proj(x0, y0, z0), proj(x1, y0, z0), proj(x1, y1, z0), proj(x0, y1, z0)], color);
}
// Several balls as one soft shape: tree tops, bushes, hedges. In winter each carries a cap of snow.
function blob(ctx, balls, color, snow) {
  const pts = balls.map(([x, y, z, r]) => { const p = proj(x, y, z); return p && [p[0], p[1], r * p[2]]; }).filter(Boolean);
  for (const [x, y, r] of pts) dot(ctx, x, y, r, color);
  if (snow) for (const [x, y, r] of pts) {
    ctx.beginPath();
    ctx.arc(x, y, r * 1.02, Math.PI * 1.08, Math.PI * 1.92);
    ctx.quadraticCurveTo(x + r * 0.4, y - r * 0.05, x, y - r * 0.28);
    ctx.quadraticCurveTo(x - r * 0.45, y - r * 0.02, x - r * 0.98, y - r * 0.25);
    ctx.fillStyle = '#fff';
    ctx.fill();
  }
  else for (const [x, y, r] of pts) dot(ctx, x - r * 0.25, y - r * 0.3, r * 0.55, shade(color, 1.13));
}
// A flat shape standing across the path at depth z; points are [across, up] in metres from (x, y).
function flat(ctx, x, y, z, pts, color) { poly(ctx, pts.map(([u, v]) => proj(x + u, y + v, z)), color); }
function star(ctx, x, y, r, color) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.5 : r;
    ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}
function glowAt(ctx, x, y, r, color, a) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba(color, a)); g.addColorStop(1, rgba(color, 0));
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
}

// ---------- Sky and far away ----------
const clouds = [[0.06, 0.34, 1], [0.4, 0.14, 0.7], [0.7, 0.42, 1.15], [1.02, 0.2, 0.85]];
const stars = Array.from({length: 46}, (_, i) => [((i * 97) % 101) / 101, ((i * 53) % 89) / 89, i]);
function cloud(ctx, cx, cy, s, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  for (const [x, y, r] of [[-1.15, 0.25, 0.42], [-0.5, -0.05, 0.68], [0.3, -0.22, 0.82], [1.1, 0.18, 0.5]]) { ctx.moveTo(cx + (x + r) * s, cy + y * s); ctx.arc(cx + x * s, cy + y * s, r * s, 0, Math.PI * 2); }
  ctx.roundRect(cx - 1.55 * s, cy + 0.1 * s, 3.1 * s, 0.56 * s, 0.28 * s);
  ctx.fill();
}
function hills(ctx, base, amp, waves, shift, fill, trees) {
  const {w} = view;
  const top = x => base - amp * (0.55 + 0.45 * Math.sin((x + shift) / w * waves * 6.283 + waves));
  // Little trees on the ridge, half behind it.
  if (trees) for (let i = 0; i < 11; i++) {
    const x = ((i * 0.137 + 0.05) % 1) * w, y = top(x) + 2, r = 5 + (i % 3) * 2.5;
    ctx.fillStyle = trees;
    if (winter()) { ctx.beginPath(); ctx.moveTo(x, y - r * 3); ctx.lineTo(x + r, y); ctx.lineTo(x - r, y); ctx.closePath(); ctx.fill(); }
    else dot(ctx, x, y - r * 0.8, r, trees);
  }
  ctx.beginPath();
  ctx.moveTo(-10, base + 60);
  for (let x = -10; x <= w + 10; x += 6) ctx.lineTo(x, top(x));
  ctx.lineTo(w + 10, base + 60);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}
// A hot-air balloon shaped like a cat's head drifts across the sky.
function balloon(ctx, time, sky) {
  const {w, h, hy} = view, r = Math.min(w, h) * 0.045;
  const k = calm() ? 0.22 : ((time / 1000) * 0.011 + 0.3) % 1.35 - 0.15;
  const x = k * w, y = hy * 0.62 + (calm() ? 0 : Math.sin(time / 1500) * hy * 0.04);
  ctx.save();
  ctx.globalAlpha = 1 - sky.night * 0.35;
  ctx.strokeStyle = 'rgba(80,60,70,.6)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(x - r * 0.5, y + r * 0.8); ctx.lineTo(x - r * 0.26, y + r * 1.42);
  ctx.moveTo(x + r * 0.5, y + r * 0.8); ctx.lineTo(x + r * 0.26, y + r * 1.42);
  ctx.stroke();
  ctx.beginPath();
  ctx.roundRect(x - r * 0.32, y + r * 1.38, r * 0.64, r * 0.44, r * 0.1);
  ctx.fillStyle = '#b9794a';
  ctx.fill();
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
  ctx.fillStyle = season()?.accent || '#ee86a0';
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.fillStyle = 'rgba(255,255,255,.85)';
  for (const dx of [-0.66, 0.4]) ctx.fillRect(x + dx * r, y - r * 1.4, r * 0.26, r * 2.4);
  ctx.restore();
  for (const side of [-1, 1]) dot(ctx, x + side * r * 0.26, y - r * 0.12, r * 0.09, '#fff');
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
  for (const [cx, cy, s] of clouds) cloud(ctx, (((cx + drift * s) % 1.3) - .15) * w, cy * hy, s * u * .05, '#2b3a32');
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
// The murder mystery week: the manor on the hill, rain, and lightning that lights up everything twice in a row.
const lightning = time => { if (calm()) return 0; const t = time % 11300; return t < 90 ? 1 : t < 170 ? .15 : t < 260 ? .8 : t < 760 ? .8 * (1 - (t - 260) / 500) : 0; };
const manorShape = typeof Path2D === 'function' && new Path2D('M-96 0V-46H-74V-92L-54-128-34-92V-46H-26V-62H-16V-54L4-74 26-52V-62H36V-46H62L78-30H98V0Z');
const manorLights = [[-60, -84, 10, 13], [-60, -34, 10, 13], [-1, -48, 12, 17], [-24, -26, 9, 11], [22, -26, 9, 11], [42, -26, 9, 11], [74, -20, 9, 10]];
const drops = Array.from({length: 54}, (_, i) => [i * .75488 % 1, i * .56984 % 1, .55 + i % 5 * .13]);
function manorHill(ctx, time) {
  const {w, h, hy} = view, scale = Math.min(w * .0036, hy * .0042, h * .0024), x = w * .27 - view.camX * 4, y = hy * .93, flash = lightning(time);
  if (flash > 0) {
    ctx.fillStyle = `rgba(226,236,255,${.42 * flash})`; ctx.fillRect(0, 0, w, hy + 2);
    const at = w * [.46, .62, .12, .54][Math.floor(time / 11300) % 4], high = hy * .72;
    ctx.globalAlpha = Math.min(1, flash * 1.3); ctx.strokeStyle = '#fff8d6'; ctx.lineWidth = Math.max(3, h * .006); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(at, 0); ctx.lineTo(at - w * .03, high * .3); ctx.lineTo(at + w * .015, high * .34); ctx.lineTo(at - w * .035, high * .68); ctx.lineTo(at + w * .005, high * .7); ctx.lineTo(at - w * .04, high); ctx.stroke();
    ctx.globalAlpha = 1;
  }
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.fillStyle = flash > .3 ? '#6b5a86' : '#2c2140';
  ctx.beginPath(); ctx.ellipse(0, 26, 170, 42, 0, 0, 6.3); ctx.fill();
  ctx.fillStyle = flash > .3 ? '#8d7aa8' : '#3a2b52'; ctx.fill(manorShape);
  ctx.fillStyle = '#ffc95c';
  manorLights.forEach(([lx, ly, lw, lh], i) => { if ((Math.floor(time / 2600) + i) % 7) ctx.fillRect(lx, ly, lw, lh); });
  ctx.restore();
}
function rainfall(ctx, time) {
  const {w, h} = view, t = calm() ? .3 : time / 1000, flash = lightning(time);
  ctx.strokeStyle = '#d5e6f0'; ctx.lineCap = 'round';
  for (const [fx, fy, r] of drops) {
    const y = ((fy + t * (1.1 + r * .9)) % 1.1 - .05) * h, x = ((fx - t * .1 * r) % 1 + 1) % 1 * w * 1.1, long = h * .035 * r;
    ctx.globalAlpha = (.2 + r * .3) * outdoors; ctx.lineWidth = 1 + r;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - long * .24, y + long); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  if (flash > 0) { ctx.fillStyle = `rgba(226,236,255,${.2 * flash * outdoors})`; ctx.fillRect(0, 0, w, h); }
}
// The casino week: a skyline with lit windows, neon signs and two searchlights behind the hills.
const towers = Array.from({length: 15}, (_, i) => ({x: i / 14, w: .05 + (i * 37 % 5) * .008, h: .24 + (i * 53 % 7) * .055}));
function neonTown(ctx, time, still) {
  const {w, h, hy} = view, shift = -view.camX * 4, slow = still ? 0 : time / 1000;
  for (const [at, turn] of [[.3, .25], [.68, 1.9]]) {
    const angle = Math.sin(slow * .35 + turn) * .32, x = w * at + shift, far = hy * 1.1;
    const light = ctx.createLinearGradient(x, hy, x + Math.sin(angle) * far, hy - far);
    light.addColorStop(0, 'rgba(255,246,216,.42)'); light.addColorStop(1, 'rgba(255,246,216,0)');
    ctx.fillStyle = light;
    ctx.beginPath(); ctx.moveTo(x - 3, hy); ctx.lineTo(x + Math.sin(angle - .09) * far, hy - far); ctx.lineTo(x + Math.sin(angle + .09) * far, hy - far); ctx.lineTo(x + 3, hy); ctx.fill();
  }
  const unit = Math.min(w, h * .7);
  towers.forEach((tower, i) => {
    const wide = tower.w * Math.max(unit, w * .75), high = tower.h * hy, x = tower.x * w * 1.08 - w * .04 - wide / 2 + shift, y = hy - high;
    ctx.fillStyle = ['#4b2766', '#3d1f57', '#583074'][i % 3];
    ctx.beginPath(); ctx.roundRect?.(x, y, wide, high + 4, [4, 4, 0, 0]); ctx.fill();
    ctx.fillStyle = '#ffd98a';
    const step = wide / 4;
    for (let row = 1; row * step * 1.3 < high - step; row++) for (let col = 0; col < 3; col++) if ((i * 3 + row * 7 + col * 5) % 5 > 1) ctx.fillRect(x + step * (col + .72), y + row * step * 1.3, step * .5, step * .6);
    if (i % 4 === 1) {
      ctx.globalAlpha = still ? 1 : .72 + .28 * Math.sin(slow * 2 + i);
      ctx.fillStyle = ['#ff7fc4', '#7fe3f5', '#ffd34f', '#ff6b74'][(i - 1) / 4 % 4];
      ctx.font = `800 ${Math.round(wide * .9)}px Gabarito, sans-serif`; ctx.textAlign = 'center';
      ctx.fillText(['777', '\u2660', '\u2666', '\u2665'][(i - 1) / 4 % 4], x + wide / 2, y - wide * .14);
      ctx.globalAlpha = 1;
    }
  });
}
function drawSky(ctx, sky, time) {
  if (isDoom()) return doomSky(ctx, sky, time);
  const {w, h, hy} = view, u = Math.min(w, h), W = winter(), C = isCasino(), M = isManor(), still = calm();
  const grad = ctx.createLinearGradient(0, 0, 0, hy);
  // The sky carries this week's colours, by day and (darker) by night.
  const s = season(), k = s && !W ? 0.3 : 0;
  grad.addColorStop(0, tint(sky, W ? '#8dbfe0' : mixHex('#7cc7ea', s?.accent || '#7cc7ea', k * 0.6), '#8d8fd6', W ? '#0c1530' : '#141d3d'));
  grad.addColorStop(0.55, tint(sky, W ? '#c6e1f0' : mixHex('#b3e0f0', s?.end || '#b3e0f0', k), '#f4a3a0', '#26376b'));
  grad.addColorStop(1, tint(sky, W ? '#fdeada' : mixHex('#eef8f3', s?.bg || '#eef8f3', k), '#ffd59a', '#4b6097'));
  if (C) { grad.addColorStop(0, '#2a1547'); grad.addColorStop(.55, '#8f3d76'); grad.addColorStop(1, '#f39a62'); }
  if (M) { grad.addColorStop(0, '#182836'); grad.addColorStop(.55, '#3a5663'); grad.addColorStop(1, '#8a9c90'); }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, hy + 2);
  if (sky.night > 0.02) {
    for (const [sx, sy, i] of stars) {
      ctx.globalAlpha = sky.night * (still ? 0.8 : 0.45 + 0.55 * Math.abs(Math.sin(time / 700 + i)));
      dot(ctx, sx * w, sy * hy * 0.85, 0.8 + (i % 3) * 0.55, '#fff');
    }
    // A shooting star now and then.
    const shoot = (time / 5200) % 1;
    if (!still && shoot < 0.12) {
      const q = shoot / 0.12, x = w * (0.15 + 0.5 * ((Math.floor(time / 5200) * 0.37) % 1)) + q * w * 0.25, y = hy * (0.12 + q * 0.22);
      ctx.globalAlpha = sky.night * (1 - q);
      ctx.strokeStyle = '#fff6d8';
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - w * 0.07, y - hy * 0.06); ctx.stroke();
    }
    ctx.globalAlpha = sky.night;
    const mx = w * 0.8, my = hy * (0.86 - 0.3 * sky.night), r = u * 0.055;
    glowAt(ctx, mx, my, r * 3.6, '#fff2cf', 0.45);
    dot(ctx, mx, my, r, '#fff2cf');
    for (const [dx, dy, rr] of [[-0.3, -0.2, 0.2], [0.25, 0.2, 0.13]]) dot(ctx, mx + dx * r, my + dy * r, rr * r, '#efdcae');
    ctx.globalAlpha = 1;
  }
  if (sky.night < 0.98) {
    // The sun sinks and turns orange at sunset.
    ctx.globalAlpha = 1 - sky.night;
    const sx = w * 0.8, sy = hy * (0.56 + 0.34 * Math.max(sky.gold, sky.night)), r = u * (0.06 + sky.gold * 0.02);
    const warm = tint(sky, '#fff1cc', '#ffb36b', '#fff1cc');
    glowAt(ctx, sx, sy, r * (4 + sky.gold * 1.5), warm, 0.85);
    dot(ctx, sx, sy, r, tint(sky, '#fff6dd', '#ffcf8a', '#fff6dd'));
    ctx.globalAlpha = 1;
  }
  // Clouds drift slowly to the right, pink at sunset.
  const drift = still ? 0 : time / 1000 * 0.008;
  ctx.globalAlpha = 0.85 - sky.night * 0.65;
  const fill = tint(sky, '#ffffff', '#ffe0cf', '#c9c6e6');
  for (const [cx, cy, size] of clouds) cloud(ctx, (((cx + drift * size) % 1.3) - 0.15) * w, cy * hy, size * u * 0.042, fill);
  ctx.globalAlpha = 1;
  if (C) neonTown(ctx, time, still);
  if (M) manorHill(ctx, time);
  balloon(ctx, time, sky);
  // Two rows of hills, or the shapes of the land you are coming to, that shift a little when the cat changes lanes.
  hills(ctx, hy + 2, hy * 0.26, 1.6, -view.camX * 6, W ? tint(sky, '#bcd6e9', '#dcb7bd', '#25376a') : tint(sky, '#bcdcb0', '#e0c49c', '#2b4a55'), null);
  const {land, was, k: grown} = skyline();
  const front = alpha => { if (alpha <= 0) return; ctx.globalAlpha = alpha; hills(ctx, hy + 2, hy * 0.14, 2.7, -view.camX * 12 + w * 0.3, W ? tint(sky, '#d3e6f2', '#efd2cb', '#304678') : tint(sky, '#a3cd90', '#c9b97a', '#2f5550'), W ? tint(sky, '#83b1bb', '#a98f9c', '#213a65') : tint(sky, '#7fb87c', '#8f9a4c', '#25444f')); ctx.globalAlpha = 1; };
  if (was === 'dorp') front(1); else if (was) lands.horizon(ctx, was, sky, 1 - (land === 'dorp' ? 0 : grown * grown), time);
  if (land === 'dorp') front(was ? grown : 1); else lands.horizon(ctx, land, sky, was ? grown : 1, time);
}

// The shapes on the horizon belong to the land ahead; they change slowly, while a tunnel or bridge comes by.
function skyline() {
  const land = landsInView().at(-1).land, now = world.t, line = world.skyline ||= {land, was: null, since: now - 9};
  if (line.land !== land) { line.was = line.land; line.land = land; line.since = now; }
  const k = Math.min(1, (now - line.since) / 1.4);
  if (k === 1) line.was = null;
  return {land: line.land, was: line.was, k};
}

// ---------- Ground ----------
const FENCE_X = R.LANE_W * 1.5 + 0.95, POST = 1.6;
function drawGround(ctx, sky) {
  const {w, h, hy} = view, night = sky.night > 0.5, W = winter();
  const stretches = landsInView();
  ctx.fillStyle = W ? tint(sky, '#e6f0f7', '#f5dfd3', '#3b5387') : tint(sky, '#9fd08a', '#b9c27a', '#35604f');
  ctx.fillRect(0, hy, w, h - hy);
  lands.ground(ctx, sky, stretches);
  // Soft bands on the ground that rush past.
  const band = 6, offset = world.dist % (band * 2);
  const stripe = night ? 'rgba(255,255,255,.04)' : W ? 'rgba(255,255,255,.6)' : 'rgba(255,255,255,.12)';
  for (let z = -offset - 4; z < 90; z += band * 2) {
    const a = proj(-60, 0, Math.max(z, NEAR)), b = proj(60, 0, Math.max(z, NEAR)), c = proj(60, 0, z + band), d = proj(-60, 0, z + band);
    if (a && b && c && d) poly(ctx, [a, b, c, d], stripe);
  }
  for (const one of stretches) if (one.land === 'zee') lands.sea(ctx, sky, one);
  // The path: an edge, the path itself, a few faint seams and the lane lines.
  const half = R.LANE_W * 1.5 + 0.3;
  lands.path(ctx, sky, stretches);
  ctx.strokeStyle = night ? 'rgba(0,0,0,.12)' : 'rgba(120,85,55,.11)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (let z = -(world.dist % 2.4) - 4; z < 45; z += 2.4) {
    const a = proj(-half, 0, Math.max(z, NEAR)), b = proj(half, 0, Math.max(z, NEAR));
    if (a && b) { ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); }
  }
  ctx.stroke();
  const dash = 4, phase = world.dist % dash, paint = night ? 'rgba(255,255,255,.32)' : 'rgba(255,255,255,.85)';
  for (const x of [-R.LANE_W / 2, R.LANE_W / 2]) for (let z = -phase - 4; z < 80; z += dash) {
    const pts = [proj(x - 0.06, 0, Math.max(z, NEAR)), proj(x + 0.06, 0, Math.max(z, NEAR)), proj(x + 0.06, 0, z + dash / 2), proj(x - 0.06, 0, z + dash / 2)];
    if (pts.every(Boolean)) poly(ctx, pts, paint);
  }
  // A soft haze where the ground meets the sky.
  const haze = ctx.createLinearGradient(0, hy, 0, hy + h * 0.08), mist = tint(sky, W ? '#f1f2f0' : '#eef8f3', '#ffd59a', '#4b6097');
  haze.addColorStop(0, rgba(mist, 0.9));
  haze.addColorStop(1, rgba(mist, 0));
  ctx.fillStyle = haze;
  ctx.fillRect(0, hy, w, h * 0.08);
}
// One post of the white picket fence along the path, with the rails to the next post.
function drawFence(ctx, side, z, sky) {
  const land = R.zoneAt(world.dist + z).land;
  if (land !== 'dorp') return lands.edge(ctx, land, side, z, Math.round((z + world.dist) / POST), POST, sky);
  const x = side * FENCE_X, W = winter(), white = tint(sky, '#ffffff', '#fff1e6', '#b4c4e4'), rail = tint(sky, W ? '#c3d5e2' : '#e6dcc9', '#e3c4b2', '#7a8dba');
  for (const y of [0.32, 0.62]) {
    const inner = x - side * 0.05;
    poly(ctx, [proj(inner, y, z), proj(inner, y, z + POST), proj(inner, y + 0.1, z + POST), proj(inner, y + 0.1, z)], rail);
  }
  box(ctx, x - 0.08, x + 0.08, 0, 0.86, z, z + 0.1, white);
  poly(ctx, [proj(x - 0.08, 0.86, z), proj(x + 0.08, 0.86, z), proj(x, 1.02, z)], white);
  // A string of coloured lights in the Christmas week.
  if (W && z > -1 && z < 30) {
    const i = Math.round((z + world.dist) / POST), lamp = bulbs[((i % 4) + 4) % 4], p = proj(x - side * 0.1, 0.78, z - 0.02);
    if (p) { if (sky.night > 0.4 && z < 18) glowAt(ctx, p[0], p[1], 0.5 * p[2], lamp, 0.6); dot(ctx, p[0], p[1], Math.max(1.2, 0.085 * p[2]), lamp); }
  }
}

// On its side there is room for an audience: cats behind the fence that jump up when you come by.
const FAN = 2, fanCoats = ['#f2a65a', '#8a8a94', '#f7d9b0', '#c9a2ee', '#7fc4b4', '#e98a8a', '#6d5a52'], fanFlags = ['#ffd34f', '#ff7fa8', '#7fe3d4', '#9ab8ff', '#fff'];
function drawFan(ctx, side, z, i, time, sky) {
  const near = z < 24 ? 1 : .35, up = calm() ? 0 : Math.abs(Math.sin(time / 170 + i * 1.7)) * .34 * near, x = side * (FENCE_X + .42 + i % 2 * .3), p = proj(x, .62 + up, z);
  if (!p || p[2] < 5) return;
  const k = p[2] * .36, coat = tint(sky, fanCoats[i % 7], mixHex(fanCoats[i % 7], '#ffb27a', .2), mixHex(fanCoats[i % 7], '#28305f', .38)), outline = tint(sky, '#3b2630', '#3b2630', '#1c1733');
  ctx.save();
  ctx.translate(p[0], p[1]);
  ctx.rotate(Math.sin(time / 170 + i) * .09 * near);
  ctx.lineWidth = Math.max(1, k * .13); ctx.lineJoin = ctx.lineCap = 'round'; ctx.strokeStyle = outline;
  // A flag for one in three, waving paws for the others.
  if (i % 3 === 0) {
    const wave = Math.sin(time / 120 + i) * .35;
    ctx.save(); ctx.translate(k * 1.15, 0); ctx.rotate(wave + .2);
    ctx.beginPath(); ctx.moveTo(0, k * .9); ctx.lineTo(0, -k * 2.3); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -k * 2.3); ctx.lineTo(k * 1.5, -k * 1.8); ctx.lineTo(0, -k * 1.25); ctx.closePath(); ctx.fillStyle = fanFlags[i % 5]; ctx.fill(); ctx.stroke();
    ctx.restore();
  } else for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(s * k * 1.2, -k * (.5 + up * 2 + .25 * Math.sin(time / 90 + i + s)), k * .3, 0, 7); ctx.fillStyle = coat; ctx.fill(); ctx.stroke(); }
  ctx.beginPath(); ctx.ellipse(0, k * 1.5, k * .8, k * 1.1, 0, 0, 7); ctx.fillStyle = coat; ctx.fill(); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-k * .95, -k * .1); ctx.lineTo(-k * .8, -k * 1.2); ctx.lineTo(-k * .25, -k * .8); ctx.lineTo(k * .25, -k * .8); ctx.lineTo(k * .8, -k * 1.2); ctx.lineTo(k * .95, -k * .1);
  ctx.arc(0, 0, k, -.1, Math.PI + .1); ctx.closePath(); ctx.fillStyle = coat; ctx.fill(); ctx.stroke();
  if (k > 5) {
    ctx.beginPath(); for (const s of [-1, 1]) { ctx.moveTo(s * k * .4 - k * .18, 0); ctx.quadraticCurveTo(s * k * .4, -k * .28, s * k * .4 + k * .18, 0); } ctx.stroke();
    ctx.beginPath(); ctx.arc(0, k * .32, k * .24, 0, Math.PI); ctx.closePath(); ctx.fillStyle = '#e8637c'; ctx.fill();
  }
  ctx.restore();
}

// ---------- Stretches: tunnel, bridge, greenhouse ----------
// A tunnel and a greenhouse are drawn as slices from far to near, sorted in with everything else,
// so things inside them and the cat stay in front of the walls. The profile is the cross section.
const ZW = R.LANE_W * 1.5 + 0.7;
const PROFILE = [[-ZW, 0], [-ZW, 3.4], [-ZW * 0.55, 5], [ZW * 0.55, 5], [ZW, 3.4], [ZW, 0]];
const SLICE = 2;
// The lands in view, from near to far. A tunnel, bridge or greenhouse keeps the ground of the land next to it.
function landsInView() {
  const out = [];
  for (let m = world.dist + NEAR; m < world.dist + 95;) {
    const zone = R.zoneAt(m), z0 = m - world.dist, z1 = Math.min(95, zone.to - world.dist), land = R.LANDS.includes(zone.land) ? zone.land : R.zoneAt(zone.to + 1).land;
    if (out.at(-1)?.land === land) out.at(-1).z1 = z1; else out.push({land, z0, z1});
    m = zone.to + 0.01;
  }
  return out;
}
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
const lands = makeLands({proj, poly, box, blob, flat, ball, dot, glowAt, shade, tint, rgba, pine, present, winter, calm, NEAR, HALF: R.LANE_W * 1.5 + .3, EDGE: R.LANE_W * 1.5 + .95, view: () => view, world: () => world});
const inZone = (z, kinds) => kinds.includes(R.zoneAt(world.dist + z).kind);
// Before the sorted things: the floor of a tunnel and the river under a bridge.
function drawZoneGround(ctx, sky) {
  const half = R.LANE_W * 1.5 + 0.3, W = winter();
  for (const zone of zonesInView()) {
    const z0 = Math.max(zone.from - world.dist, NEAR + 0.05), z1 = Math.min(zone.to - world.dist, 95);
    if (z1 <= z0) continue;
    if (zone.kind === 'tunnel') {
      poly(ctx, [proj(-ZW, 0, z0), proj(ZW, 0, z0), proj(ZW, 0, z1), proj(-ZW, 0, z1)], zone.land === 'kristal' ? tint(sky, '#4d4f92', '#5a4a86', '#23275a') : tint(sky, '#6d6672', '#6b5a5c', '#2a2a3c'));
      poly(ctx, [proj(-half, 0, z0), proj(half, 0, z0), proj(half, 0, z1), proj(-half, 0, z1)], 'rgba(24,18,30,.22)');
    } else if (zone.kind === 'brug') {
      // Water on both sides (ice in the snow), with light patches that slide past, and a beam along each edge.
      for (const side of [-1, 1]) {
        const inner = side * (half + 0.32), outer = side * 60;
        poly(ctx, [proj(inner, -0.05, z0), proj(outer, -0.05, z0), proj(outer, -0.05, z1), proj(inner, -0.05, z1)], W ? tint(sky, '#a9d5ea', '#e0b7a0', '#294a7c') : tint(sky, '#5fbfe0', '#e0a77a', '#1f3f66'));
        for (let i = 0; i < 6; i++) {
          const z = z0 + ((i * 9.3 - world.dist * 0.6) % (z1 - z0) + (z1 - z0)) % (z1 - z0), x = side * (half + 1.5 + (i * 2.7) % 9);
          const p = proj(x, -0.05, z);
          if (!p) continue;
          ctx.beginPath(); ctx.ellipse(p[0], p[1], 0.9 * p[2], 0.08 * p[2], 0, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fill();
        }
        box(ctx, side < 0 ? inner - 0.25 : inner, side < 0 ? inner : inner + 0.25, -0.3, 0.12, z0, z1, '#96633c', W ? '#ffffff' : null);
      }
      // Planks across the path.
      ctx.strokeStyle = 'rgba(110,70,40,.22)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let z = Math.ceil((z0 + world.dist) / 0.9) * 0.9 - world.dist; z < z1; z += 0.9) {
        const a = proj(-half, 0, z), b = proj(half, 0, z);
        if (a && b) { ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); }
      }
      ctx.stroke();
    }
  }
}
// Sorted items for the walls and the entrance of tunnels and greenhouses. A tunnel is one piece, painted before everything
// inside it; whatever repeats along the walls stands still in the world and so glides by.
function zoneItems(all) {
  for (const zone of zonesInView()) {
    if (zone.kind === 'brug') continue;
    const start = zone.from - world.dist, end = Math.min(zone.to - world.dist, 95);
    if (start > 93) continue;
    if (zone.kind === 'tunnel') all.push({z: end, tunnel: zone, alpha: Math.min(1, (92 - start) / 30)});
    else for (let m = Math.floor((world.dist + Math.max(start, NEAR)) / SLICE) * SLICE; m < world.dist + end; m += SLICE) {
      const za = Math.max(m, zone.from) - world.dist, z1 = Math.min(m + SLICE - world.dist, end);
      if (z1 > NEAR + .05) all.push({z: za, slice: zone, m, z1});
    }
    if (start > NEAR + 0.05 && start < 95) all.push({z: start - 0.02, portal: zone});
  }
}
const ROCK = {steen: [['#a89cab', '#a5888a', '#4c4a63'], ['#c2b4c0', '#bd9c98', '#5b5873']], kristal: [['#6d74c4', '#7d6ab4', '#343a80'], ['#8a92dc', '#9a80cc', '#434a98']]};
const crystals = ['#8ff0ff', '#ff9fe0', '#b7a2ff', '#a4ffd6'];
function drawTunnel(ctx, zone, sky) {
  const z0 = Math.max(zone.from - world.dist, NEAR + .02), z1 = Math.min(zone.to - world.dist, 95), gem = zone.land === 'kristal', [low, high] = ROCK[zone.land].map(c => tint(sky, ...c));
  if (z1 <= z0) return;
  const far = PROFILE.map(([x, y]) => proj(x, y, z1)), near = PROFILE.map(([x, y]) => proj(x, y, z0));
  if (!far.every(Boolean) || !near.every(Boolean)) return;
  // The walls, each in one go from front to back, so there are no seams to shimmer.
  const tone = [.86, .72, .6, .78, .94];
  for (let i = 0; i < 5; i++) poly(ctx, [near[i], near[i + 1], far[i + 1], far[i]], shade(i === 0 || i === 4 ? high : low, tone[i]));
  // Rows of stones along the walls, and joints across them.
  ctx.beginPath();
  for (const side of [-1, 1]) for (const y of [.85, 1.7, 2.55]) { const a = proj(side * ZW, y, z0), b = proj(side * ZW, y, z1); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); }
  ctx.strokeStyle = 'rgba(30,20,45,.2)'; ctx.lineWidth = 1.5; ctx.stroke();
  // Ribs: broad arches, every eight metres.
  for (let m = Math.floor((world.dist + z1) / 8) * 8; m >= world.dist + z0; m -= 8) {
    const z = m - world.dist, deep = Math.min(z + .7, z1), a = PROFILE.map(([x, y]) => proj(x * .94, y * .965, z)), b = PROFILE.map(([x, y]) => proj(x, y, z)), c = PROFILE.map(([x, y]) => proj(x * .94, y * .965, deep));
    if (!a.every(Boolean) || !b.every(Boolean)) continue;
    for (let i = 0; i < 5; i++) { poly(ctx, [a[i], a[i + 1], c[i + 1], c[i]], shade(low, .55)); poly(ctx, [b[i], b[i + 1], a[i + 1], a[i]], shade(high, gem ? 1.1 : 1.06)); }
  }
  // Between the ribs: lanterns, or crystals that glow in the cave.
  for (let m = Math.floor((world.dist + z1 - 4) / 8) * 8 + 4, n; m >= world.dist + z0; m -= 8) {
    const z = m - world.dist; n = Math.round(m / 8);
    for (const side of [-1, 1]) {
      const p = proj(side * (ZW - .12), gem ? 1.1 : 2.75, z);
      if (!p) continue;
      const k = p[2];
      if (gem) {
        const c = crystals[(n + (side > 0 ? 2 : 0)) & 3];
        glowAt(ctx, p[0], p[1], 1.7 * k, c, .6);
        for (const [u, v, r, t] of [[-.1, 0, .24, 1.6], [.32, 0, .17, 1.05], [.6, 0, .12, .6]]) {
          const x = side * (ZW - .15 - u);
          flat(ctx, x, v, z - u * .2, [[-r, 0], [-r, t * .7], [0, t], [r, t * .7], [r, 0]], c); flat(ctx, x, v, z - u * .2 - .01, [[0, 0], [0, t], [r, t * .7], [r, 0]], shade(c, .78));
        }
        flat(ctx, side * 1.7, 0, z, [[-.2, 4.95], [.2, 4.95], [0, 3.75]], c);
      } else {
        glowAt(ctx, p[0], p[1], 1.5 * k, '#ffc872', .75);
        // The light on the path below it.
        const q = proj(side * 1.9, 0, z); ctx.beginPath(); ctx.ellipse(q[0], q[1], 1.3 * k, .3 * k, 0, 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,200,114,.16)'; ctx.fill();
        flat(ctx, side * (ZW - .25), 2.5, z, [[-.13, 0], [.13, 0], [.18, .46], [-.18, .46]], '#fff0b8'); flat(ctx, side * (ZW - .25), 2.96, z - .01, [[-.24, 0], [.24, 0], [0, .2]], '#40384a');
      }
    }
  }
  // Daylight falls in at the far end, and grows as you come closer.
  const mid = proj(0, 1.9, z1);
  if (zone.to - world.dist < 95) glowAt(ctx, mid[0], mid[1], Math.max(26, 5.4 * mid[2]), tint(sky, '#fff8e0', '#ffd9a8', '#a9c0ff'), .55);
}
function drawSlice(ctx, zone, m, za, zb, sky) {
  const whole = m >= zone.from && za > NEAR + .05;
  for (let i = 0; i < PROFILE.length - 1; i++) {
    const [ax, ay] = PROFILE[i], [bx, by] = PROFILE[i + 1];
    poly(ctx, [proj(ax, ay, za), proj(bx, by, za), proj(bx, by, zb), proj(ax, ay, zb)], 'rgba(205,238,250,.22)');
  }
  // White frames, and tomato plants along the walls.
  if (whole && m % 4 === 0) {
    const pts = PROFILE.map(([x, y]) => proj(x, y, za));
    if (pts.every(Boolean)) {
      ctx.beginPath();
      pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]));
      ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = Math.max(1, 0.1 * pts[0][2]); ctx.lineJoin = 'round'; ctx.stroke();
    }
  }
  if (whole && m % 4 === 2) for (const side of [-1, 1]) {
    const x = side * (ZW - 0.55), z = za + 0.6;
    box(ctx, x - 0.3, x + 0.3, 0, 0.4, z, z + 0.5, '#d0774a');
    blob(ctx, [[x, 0.9, z + 0.25, 0.38], [x - side * 0.15, 1.35, z + 0.25, 0.3], [x + side * 0.05, 1.7, z + 0.25, 0.22]], '#55a065');
    for (const [dx, dy] of [[0.18, 1.0], [-0.12, 1.45], [0.1, 1.75]]) ball(ctx, x + dx * side, dy, z + 0.05, 0.1, '#e8434f');
  }
}
// The way in: a hill with a stone arch for the tunnel, a white frame for the greenhouse.
function drawPortal(ctx, zone, z, sky) {
  const hole = PROFILE.map(([x, y]) => proj(x, y, z)), W = winter();
  if (!hole.every(Boolean)) return;
  const path = (pts, close = true) => { pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); if (close) ctx.closePath(); };
  if (zone.kind === 'tunnel') {
    const hill = [];
    for (let i = 0; i <= 24; i++) {
      const u = i / 24 * 2 - 1, x = u * 34, y = Math.max(0, 9.5 * Math.cos(u * Math.PI / 2) ** 0.8 + Math.sin(u * 9) * 0.35);
      hill.push(proj(x, i === 0 || i === 24 ? 0 : y, z));
    }
    if (!hill.every(Boolean)) return;
    for (const [x, y, s] of [[-12, 7.2, 1.1], [-5, 8.8, 0.9], [9, 8, 1.2], [16, 6, 1]]) {
      if (W) pine(ctx, x, y - 0.3, z + 0.3, s, sky); else blob(ctx, [[x, y + 0.5, z + 0.3, 0.9], [x + 0.8, y + 0.3, z + 0.3, 0.7]], tint(sky, '#5c9c62', '#7a8a40', '#1f4a45'));
    }
    ctx.beginPath(); path(hill); path(hole);
    ctx.fillStyle = W ? tint(sky, '#d6e6f1', '#efd2cb', '#35497d') : tint(sky, '#8fc07d', '#a9b064', '#345f50'); ctx.fill('evenodd');
    // The stone arch around the opening.
    const ring = PROFILE.map(([x, y]) => proj(x * 1.18, y === 0 ? 0 : y * 1.1 + 0.4, z));
    if (!ring.every(Boolean)) return;
    ctx.beginPath(); path(ring); path(hole);
    ctx.fillStyle = tint(sky, '#b1a9b6', '#b59a90', '#565468'); ctx.fill('evenodd');
  } else {
    ctx.beginPath(); path(hole, false);
    ctx.strokeStyle = tint(sky, '#ffffff', '#fff1e6', '#b4c4e4'); ctx.lineWidth = Math.max(2, 0.2 * hole[0][2]); ctx.lineJoin = 'round'; ctx.stroke();
  }
}

// ---------- Obstacles and fish ----------
const shirt = [[-0.22, 0], [0.22, 0], [0.34, -0.13], [0.25, -0.22], [0.18, -0.15], [0.18, -0.56], [-0.18, -0.56], [-0.18, -0.15], [-0.25, -0.22], [-0.34, -0.13]];
const sock = [[-0.07, 0], [0.08, 0], [0.08, -0.33], [0.2, -0.4], [0.18, -0.5], [-0.07, -0.47]];
const towel = [[-0.2, 0], [0.2, 0], [0.2, -0.62], [-0.2, -0.62]];
// A present: a box with a ribbon and a bow.
function present(ctx, x, y, z, s, color, ribbon) {
  box(ctx, x - s, x + s, y, y + s * 1.7, z, z + s * 2, color);
  flat(ctx, x, y, z - 0.01, [[-s * 0.2, 0], [s * 0.2, 0], [s * 0.2, s * 1.7], [-s * 0.2, s * 1.7]], ribbon);
  for (const side of [-1, 1]) ball(ctx, x + side * s * 0.34, y + s * 1.95, z, s * 0.32, ribbon);
}
// The ducks that cross the path (penguins in winter), and the goose that flies over it. way: 1 to the right, -1 to the left.
// Each has a light rim and a scarf, so they stand out against every kind of path.
function drawDucks(ctx, x, z, way) {
  const W = winter(), step = calm() ? 0 : world.t * 10;
  for (const [back, size, i] of [[1.75, .98, 2], [.9, .92, 1], [0, 1.28, 0]]) {
    const wad = Math.sin(step + i * 1.4), s = size, at = x - way * back, up = Math.abs(wad) * .1 * s, tip = wad * .09, body = W ? '#262a44' : i ? '#ffd23e' : '#fffaf0', p = proj(at, 0, z);
    if (!p) continue;
    const k = p[2] * s, Y = v => p[1] - (v * s + up) * p[2], X = (u, v = 0) => p[0] + (way * u + tip * v) * k, egg = (u, v, rx, ry, c) => { ctx.beginPath(); ctx.ellipse(X(u, v), Y(v), rx * k, ry * k, 0, 0, Math.PI * 2); ctx.fillStyle = c; ctx.fill(); };
    ctx.beginPath(); ctx.ellipse(p[0], p[1], .44 * k, .12 * k, 0, 0, Math.PI * 2); ctx.fillStyle = 'rgba(30,20,45,.32)'; ctx.fill();
    for (const foot of [-.15, .15]) ball(ctx, at + foot * s, .06 + Math.max(0, wad * Math.sign(foot)) * .12, z, .12 * s, '#ff8a1f');
    // The rim.
    const rim = W ? '#ffffff' : '#7a4a2e'; egg(0, .42, .41, .47, rim); egg(.04, .93, .31, .3, rim);
    egg(0, .42, .36, .42, body); egg(.04, .93, .26, .25, body);
    if (W) { egg(.09, .37, .25, .34, '#ffffff'); egg(.14, .9, .16, .17, '#ffffff'); egg(.05, 1.03, .2, .1, body); } else egg(-.12, .44, .2, .24, shade(body, .9));
    // A flapping wing.
    const flap = calm() ? .1 : Math.abs(Math.sin(step * 1.3 + i)) * .3;
    poly(ctx, [[X(-.2, .6), Y(.62)], [X(-.42 - flap * .7, .4), Y(.3 + flap)], [X(-.24, .2), Y(.26)]], W ? '#262a44' : shade(body, .84));
    poly(ctx, [[X(.24, .95), Y(1)], [X(.56, .9), Y(.9)], [X(.24, .85), Y(.8)]], '#ff8a1f');
    egg(.16, .99, .045, .055, '#1d1828');
    const scarf = ['#ff3b4e', '#ffd23e', '#2fc4d6'][W ? i : (i + 2) % 3];
    poly(ctx, [[X(-.27, .74), Y(.78)], [X(.3, .74), Y(.78)], [X(.28, .62), Y(.65)], [X(-.27, .62), Y(.65)]], scarf); poly(ctx, [[X(-.22, .7), Y(.74)], [X(-.6, .6), Y(.66 + wad * .08)], [X(-.56, .5), Y(.5 + wad * .08)], [X(-.2, .6), Y(.62)]], scarf);
  }
}
// A zebra crossing with two blinking lights shows from afar where they cross.
function drawCrossing(ctx, z) {
  const half = R.LANE_W * 1.5 + .3;
  if (z < -4 || z > 80) return;
  const a = Math.max(z - .95, NEAR), b = Math.max(z + 1.15, NEAR);
  if (b <= a) return;
  poly(ctx, [proj(-half, 0, a), proj(half, 0, a), proj(half, 0, b), proj(-half, 0, b)], '#5b5670');
  for (let i = 0; i < 7; i++) { const x = -half + .16 + i * (half * 2) / 7; poly(ctx, [proj(x, 0, a), proj(x + .5, 0, a), proj(x + .5, 0, b), proj(x, 0, b)], '#ffffff'); }
}
function drawBeacons(ctx, z) {
  for (const side of [-1, 1]) {
    const x = side * (R.LANE_W * 1.5 + .52);
    for (let i = 0; i < 5; i++) box(ctx, x - .07, x + .07, i * .45, i * .45 + .45, z, z + .14, i % 2 ? '#ffffff' : '#2b2436');
    const p = proj(x, 2.5, z), on = calm() || Math.sin(world.t * 10 + side * 1.57) > -.2;
    if (!p) continue;
    if (on) glowAt(ctx, p[0], p[1], Math.max(16, 1.3 * p[2]), '#ffb21f', .9);
    dot(ctx, p[0], p[1], Math.max(3.5, .3 * p[2]), on ? '#ffc53d' : '#d98a1f');
  }
}
// A cart that comes at you: arrows run over its lane toward the cat, so you know which lane to leave.
function drawWarning(ctx, o) {
  if (o.z < 1 || o.z > 88 || o.knock) return;
  const x = o.lane * R.LANE_W, w = R.LANE_W * .44, a = Math.max(NEAR, o.z - 46), b = o.z, pulse = calm() ? .8 : .7 + .3 * Math.sin(world.t * 13);
  ctx.save();
  poly(ctx, [proj(x - w, 0, a), proj(x + w, 0, a), proj(x + w, 0, b), proj(x - w, 0, b)], `rgba(238,40,54,${.26 + .12 * pulse})`);
  const gap = 4, run = calm() ? 0 : (world.dist + world.t * 14) % gap;
  for (let z = b - run; z > a; z -= gap) {
    const pts = [[-w * .85, 1.5], [0, .2], [w * .85, 1.5], [w * .85, 2.3], [0, 1], [-w * .85, 2.3]].map(([u, v]) => proj(x + u, 0, z - 2 + v));
    ctx.globalAlpha = Math.min(1, (z - a) / 8) * (.65 + .35 * pulse);
    poly(ctx, pts, '#fff4d6');
  }
  ctx.restore();
}
// The runaway cart itself: bright red, big headlights, a cat at the wheel and a warning sign above it.
function drawRacer(ctx, o) {
  const W = winter(), x = o.lane * R.LANE_W, z = o.z, half = R.LANE_W * .46, d = R.KINDS.kar.depth, t = calm() ? 0 : world.t, hop = calm() ? 0 : Math.abs(Math.sin(t * 17 + o.lane)) * .09, tilt = calm() ? 0 : Math.sin(t * 11 + o.lane) * .05;
  const under = proj(x, 0, z);
  if (!under) return;
  // Dust, or snow, flies up behind it.
  if (!calm()) for (let i = 0; i < 7; i++) { const u = (t * 2.3 + i / 7) % 1; ctx.save(); ctx.globalAlpha *= .8 * (1 - u); ball(ctx, x + Math.sin(i * 2.4) * (half + u * .8), .25 + u * 1.5, z + d + u * 2.4, .28 + u * .5, W ? '#ffffff' : '#f3dfbb'); ctx.restore(); }
  ctx.beginPath(); ctx.ellipse(under[0], under[1], 1.02 * under[2], .16 * under[2], 0, 0, Math.PI * 2); ctx.fillStyle = 'rgba(40,20,40,.34)'; ctx.fill();
  for (const dz of [d - .4, .35]) for (const side of [-1, 1]) {
    const p = proj(x + side * (half + .06), .36, z + dz);
    if (!p) continue;
    const r = .36 * p[2], turn = t * (world.speed + R.DRIVE) / .36;
    ctx.beginPath(); ctx.ellipse(p[0], p[1], r * .55, r, 0, 0, Math.PI * 2); ctx.fillStyle = '#2b2436'; ctx.fill();
    ctx.beginPath(); ctx.ellipse(p[0], p[1], r * .32, r * .6, 0, 0, Math.PI * 2); ctx.fillStyle = '#ffd23e'; ctx.fill();
    ctx.beginPath(); for (const q of [turn, turn + Math.PI / 2]) { const u = Math.cos(q) * r * .32, v = Math.sin(q) * r * .6; ctx.moveTo(p[0] - u, p[1] - v); ctx.lineTo(p[0] + u, p[1] + v); }
    ctx.strokeStyle = '#2b2436'; ctx.lineWidth = Math.max(1, r * .12); ctx.stroke();
  }
  const y = .34 + hop;
  if (W) for (const [dx, dz, s, c, ribbon] of [[.32, 1.9, .3, '#4fa9d8', '#fff'], [-.34, 1.8, .32, '#3f9468', '#ffd05a'], [0, 1.4, .36, '#8f78c9', '#fff']]) present(ctx, x + dx, y + .95, z + dz, s, c, ribbon);
  else for (const [dx, dz, r] of [[.34, 2.1, .32], [-.36, 1.95, .34], [0, 1.5, .4]]) { ball(ctx, x + dx, y + 1.15, z + dz, r * 1.1, '#e8782c'); ball(ctx, x + dx - .05, y + 1.2, z + dz - .01, r * .7, '#f7a055'); }
  box(ctx, x - half, x + half, y, y + .95, z, z + d, '#ee2f3e');
  // The driver: a cat with goggles and a waving scarf.
  const cy = y + 1.3 + tilt, coat = '#4a4458', scarf = Math.sin(t * 15) * .12;
  flat(ctx, x, cy - .34, z + .3, [[.1, 0], [.95, .16 + scarf], [.9, .36 + scarf], [.1, .2]], '#ffd23e');
  ball(ctx, x, cy, z + .3, .38, coat);
  for (const e of [-1, 1]) flat(ctx, x, cy, z + .29, [[e * .37, .1], [e * .33, .62], [e * .06, .34]], coat);
  flat(ctx, x, cy, z + .28, [[-.38, .02], [.38, .02], [.38, .12], [-.38, .12]], '#2b2436');
  for (const e of [-.16, .16]) { ball(ctx, x + e, cy + .07, z + .27, .15, '#ffd23e'); ball(ctx, x + e, cy + .07, z + .26, .1, '#bff0ff'); }
  flat(ctx, x, cy - .16, z + .27, [[-.12, 0], [.12, 0], [.05, -.13], [-.05, -.13]], '#fff');
  // The front: a white and red bumper, and headlights.
  for (let i = 0; i < 6; i++) flat(ctx, x, y, z - .02, [[-half + i * half / 3, .04], [-half + (i + 1) * half / 3, .04], [-half + (i + 1) * half / 3, .28], [-half + i * half / 3, .28]], i % 2 ? '#2b2436' : '#ffd23e');
  flat(ctx, x, y, z - .02, [[-half, .9], [half, .9], [half, .96], [-half, .96]], '#ffffff');
  for (const e of [-1, 1]) {
    const p = proj(x + e * half * .62, y + .6, z - .03), q = proj(x + e * half * .7, 0, z - 2.6);
    if (!p) continue;
    if (q) { ctx.beginPath(); ctx.ellipse(q[0], q[1], .5 * q[2], .3 * q[2], 0, 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,240,170,.3)'; ctx.fill(); }
    glowAt(ctx, p[0], p[1], Math.max(5, .5 * p[2]), '#fff2a8', .8);
    dot(ctx, p[0], p[1], Math.max(2, .24 * p[2]), '#ffffff'); dot(ctx, p[0], p[1], Math.max(1.4, .17 * p[2]), '#fff2a8');
  }
  // The sign stays big enough to read when the cart is still far away.
  const p = proj(x, 2.95, z);
  if (!p || z < 5) return;
  const s = Math.max(.62 * p[2], 15) * (calm() ? 1 : 1 + .12 * Math.sin(t * 13)), top = Math.min(p[1], proj(x, 1.9, z)[1] - s);
  ctx.beginPath(); ctx.moveTo(p[0], top - s); ctx.lineTo(p[0] + s * 1.02, top + s * .72); ctx.lineTo(p[0] - s * 1.02, top + s * .72); ctx.closePath();
  ctx.lineJoin = 'round'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = s * .5; ctx.stroke(); ctx.strokeStyle = '#ee2f3e'; ctx.lineWidth = s * .3; ctx.stroke(); ctx.fillStyle = '#ffffff'; ctx.fill();
  ctx.fillStyle = '#2b2436'; ctx.beginPath(); ctx.roundRect(p[0] - s * .13, top - s * .4, s * .26, s * .62, s * .1); ctx.fill(); dot(ctx, p[0], top + s * .45, s * .15, '#2b2436');
}
function drawGoose(ctx, x, z, way) {
  const beat = calm() ? .3 : Math.sin(world.t * 15), y = 1.24 + (calm() ? 0 : Math.sin(world.t * 5) * .05), p = proj(x, 0, z), pt = (u, v) => proj(x + way * u, y + v, z);
  if (!p) return;
  ctx.beginPath(); ctx.ellipse(p[0], p[1], .5 * p[2], .12 * p[2], 0, 0, Math.PI * 2); ctx.fillStyle = 'rgba(40,30,50,.2)'; ctx.fill();
  poly(ctx, [pt(-.1, .05), pt(-.5, .75 * beat + .1), pt(-.75, .6 * beat), pt(-.45, 0)], '#cdd3e2');
  poly(ctx, [pt(-.42, .1), pt(-.86, .16), pt(-.44, -.1)], '#e4e8f2');
  ball(ctx, x - way * .12, y, z, .3, '#fff'); ball(ctx, x + way * .12, y, z, .24, '#fff');
  ball(ctx, x + way * .36, y + .1, z, .13, '#fff'); ball(ctx, x + way * .5, y + .19, z, .12, '#fff'); ball(ctx, x + way * .64, y + .27, z, .15, '#fff');
  poly(ctx, [pt(.76, .34), pt(1.02, .24), pt(.76, .18)], '#f28a2e');
  ball(ctx, x + way * .68, y + .31, z, .04, '#2b2436');
  poly(ctx, [pt(.12, .06), pt(-.2, .95 * beat + .12), pt(-.55, .85 * beat), pt(-.3, -.04)], '#f4f6fb');
  // A scarf, so you see it coming.
  ball(ctx, x + way * .43, y + .13, z, .11, '#e0475b');
}
function drawThing(ctx, o) {
  if (o.type === 'eend') return drawDucks(ctx, o.sx, o.z, o.way);
  if (o.type === 'kar' && o.rolling) return drawRacer(ctx, o);
  if (o.type === 'gans') return drawGoose(ctx, o.sx, o.z, o.way);
  const x = o.lane * R.LANE_W, z = o.z, half = R.LANE_W * 0.43, W = winter();
  const under = proj(x, 0, z);
  if (o.type === 'heg') {
    const hgt = R.KINDS.heg.height;
    box(ctx, x - half, x + half, 0, hgt - 0.1, z, z + R.KINDS.heg.depth, '#4a9360');
    blob(ctx, [-0.55, -0.18, 0.18, 0.55].map(dx => [x + dx, hgt - 0.06, z + 0.06, 0.22]), '#58a56e', W);
    if (W) for (const [dx, dy] of [[-0.48, 0.3], [-0.15, 0.48], [0.2, 0.28], [0.52, 0.46], [0.02, 0.18]]) ball(ctx, x + dx, dy, z - 0.02, 0.055, '#e8434f');
    else for (const [dx, c] of [[-0.5, '#fff6c8'], [-0.12, '#f59ab0'], [0.28, '#fff6c8'], [0.6, '#f59ab0']]) ball(ctx, x + dx, hgt + 0.05, z, 0.08, c);
  } else if (o.type === 'lijn') {
    for (const side of [-1, 1]) {
      box(ctx, x + side * half - 0.06, x + side * half + 0.06, 0, 1.92, z, z + 0.12, '#a86d43');
      box(ctx, x + side * half - 0.2, x + side * half + 0.2, 1.84, 1.94, z, z + 0.12, '#a86d43', W ? '#ffffff' : null);
    }
    const a = proj(x - half, 1.78, z + 0.06), b = proj(x + half, 1.78, z + 0.06);
    if (!a || !b) return;
    ctx.beginPath();
    ctx.moveTo(a[0], a[1]);
    ctx.quadraticCurveTo((a[0] + b[0]) / 2, a[1] + (b[0] - a[0]) * 0.06, b[0], b[1]);
    ctx.strokeStyle = '#7a5a52';
    ctx.lineWidth = Math.max(1, 0.035 * a[2]);
    ctx.stroke();
    // Laundry: a jumper, a sock and a striped towel, each with a peg.
    for (const [dx, shape, color] of [[-0.42, shirt, W ? '#d8404a' : '#ee86a0'], [0.05, sock, W ? '#3f9468' : '#4fa9d8'], [0.42, towel, '#fffaf0']]) {
      const sag = 0.06 * (1 - (dx / half) ** 2);
      flat(ctx, x + dx, 1.76 - sag, z + 0.06, shape, color);
      if (shape === towel) for (const v of [-0.14, -0.46]) flat(ctx, x + dx, 1.76 - sag, z + 0.05, [[-0.2, v], [0.2, v], [0.2, v - 0.09], [-0.2, v - 0.09]], '#e8434f');
      if (shape === sock) flat(ctx, x + dx, 1.76 - sag, z + 0.05, [[-0.07, 0], [0.08, 0], [0.08, -0.1], [-0.07, -0.1]], '#fff');
      if (shape === shirt) flat(ctx, x + dx, 1.76 - sag, z + 0.05, [[-0.18, -0.3], [0.18, -0.3], [0.18, -0.4], [-0.18, -0.4]], '#fff');
      flat(ctx, x + dx, 1.82 - sag, z + 0.04, [[-0.03, 0], [0.03, 0], [0.03, -0.12], [-0.03, -0.12]], '#c58b52');
    }
  } else if (o.type === 'kar') {
    const d = R.KINDS.kar.depth, body = '#b9794a';
    if (under) { ctx.beginPath(); ctx.ellipse(under[0], under[1], 0.95 * under[2], 0.12 * under[2], 0, 0, Math.PI * 2); ctx.fillStyle = 'rgba(40,28,40,.16)'; ctx.fill(); }
    // Two shafts pointing at the cat.
    for (const side of [-1, 1]) box(ctx, x + side * 0.32 - 0.04, x + side * 0.32 + 0.04, 0.55, 0.63, z - 0.75, z, '#8b5a3c');
    // Wheels behind the body.
    for (const dz of [d - 0.4, 0.4]) for (const side of [-1, 1]) {
      const p = proj(x + side * (half + 0.03), 0.3, z + dz);
      if (!p) continue;
      const r = 0.3 * p[2];
      ctx.beginPath(); ctx.ellipse(p[0], p[1], r * 0.55, r, 0, 0, Math.PI * 2); ctx.fillStyle = '#54383a'; ctx.fill();
      ctx.beginPath(); ctx.ellipse(p[0], p[1], r * 0.32, r * 0.62, 0, 0, Math.PI * 2); ctx.fillStyle = '#c98f5f'; ctx.fill();
    }
    box(ctx, x - half, x + half, 0.38, 1.32, z, z + d, body);
    for (const y of [0.66, 0.98]) flat(ctx, x, y, z - 0.01, [[-half, 0], [half, 0], [half, 0.035], [-half, 0.035]], shade(body, 0.82));
    if (W) {
      // Loaded with presents for everyone.
      for (const [dx, dz, s, c, ribbon] of [[0.3, 1.9, 0.27, '#4fa9d8', '#fff'], [-0.32, 1.8, 0.29, '#3f9468', '#ffd05a'], [0.02, 1.2, 0.33, '#d8404a', '#ffd05a'], [0.36, 0.45, 0.25, '#8f78c9', '#fff'], [-0.34, 0.35, 0.29, '#f6c945', '#d8404a']]) present(ctx, x + dx, 1.32, z + dz, s, c, ribbon);
    } else {
      // A pile of pumpkins, the back ones first.
      for (const [dx, dz, r] of [[0.3, 2.2, 0.3], [-0.32, 2.05, 0.32], [0, 1.55, 0.36], [0.33, 0.95, 0.3], [-0.33, 0.7, 0.33]]) {
        const p = proj(x + dx, 1.32 + r * 0.8, z + dz);
        if (!p) continue;
        const rr = r * p[2];
        for (const [k, c] of [[1.12, '#e8782c'], [0.72, '#f08a3c'], [0.3, '#f7a055']]) { ctx.beginPath(); ctx.ellipse(p[0], p[1], rr * k, rr * 0.9, 0, 0, Math.PI * 2); ctx.fillStyle = c; ctx.fill(); }
        ctx.beginPath(); ctx.roundRect(p[0] - rr * 0.1, p[1] - rr * 1.14, rr * 0.2, rr * 0.34, rr * 0.08); ctx.fillStyle = '#4a8a58'; ctx.fill();
      }
    }
  } else if (o.type === 'vis') {
    const bob = calm() ? 0 : Math.sin(world.t * 6 + o.z) * 0.06;
    const p = proj(x, o.y + bob, z);
    if (!p) return;
    if (under && o.y > 0.3) { ctx.beginPath(); ctx.ellipse(under[0], under[1], 0.22 * under[2], 0.06 * under[2], 0, 0, Math.PI * 2); ctx.fillStyle = 'rgba(42,28,30,.13)'; ctx.fill(); }
    const s = 0.33 * p[2], turn = calm() ? 1 : Math.cos(world.t * 4 + o.z);
    glowAt(ctx, p[0], p[1], s * 1.9, '#fff3c4', 0.8);
    ctx.save();
    ctx.translate(p[0], p[1]);
    ctx.scale(Math.max(0.3, Math.abs(turn)) * (turn < 0 ? -1 : 1), 1);
    ctx.beginPath();
    ctx.moveTo(s * 0.7, 0); ctx.lineTo(s * 1.45, -s * 0.58); ctx.quadraticCurveTo(s * 1.2, 0, s * 1.45, s * 0.58);
    ctx.closePath();
    ctx.fillStyle = '#e8932a'; ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, 0, s, s * 0.6, 0, 0, Math.PI * 2); ctx.fillStyle = '#f9b536'; ctx.fill();
    ctx.beginPath(); ctx.ellipse(s * 0.1, -s * 0.24, s * 0.5, s * 0.15, 0, 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fill();
    dot(ctx, -s * 0.52, -s * 0.08, s * 0.13, ink);
    ctx.restore();
  } else if (o.type === 'power') {
    // A soap bubble with the power-up inside, glowing in its colour.
    const bob = calm() ? 0 : Math.sin(world.t * 4 + o.z) * 0.1;
    const p = proj(x, o.y + bob, z);
    if (!p) return;
    const r = 0.46 * p[2], color = R.POWERS[o.kind].color;
    if (under) { ctx.beginPath(); ctx.ellipse(under[0], under[1], 0.3 * under[2], 0.08 * under[2], 0, 0, Math.PI * 2); ctx.fillStyle = 'rgba(42,28,30,.13)'; ctx.fill(); }
    glowAt(ctx, p[0], p[1], r * 2 * (calm() ? 1 : 1 + Math.sin(world.t * 8) * 0.08), color, 0.55);
    dot(ctx, p[0], p[1], r, 'rgba(255,255,255,.9)');
    powerIcon(ctx, o.kind, p[0], p[1], r * 0.6);
  }
}
// The picture inside a power-up: a magnet, a shield, or "x2".
function powerIcon(ctx, kind, x, y, s) {
  ctx.save();
  if (kind === 'magneet') {
    ctx.beginPath();
    ctx.moveTo(x - s * 0.55, y - s * 0.55);
    ctx.lineTo(x - s * 0.55, y);
    ctx.arc(x, y, s * 0.55, Math.PI, 0, true);
    ctx.lineTo(x + s * 0.55, y - s * 0.55);
    ctx.strokeStyle = '#e2475a'; ctx.lineWidth = s * 0.5; ctx.stroke();
    ctx.fillStyle = '#b9c3d0';
    for (const side of [-1, 1]) ctx.fillRect(x + side * s * 0.55 - s * 0.25, y - s * 0.86, s * 0.5, s * 0.34);
  } else if (kind === 'schild') {
    ctx.beginPath();
    ctx.moveTo(x, y - s * 0.95);
    ctx.lineTo(x + s * 0.78, y - s * 0.64);
    ctx.quadraticCurveTo(x + s * 0.78, y + s * 0.5, x, y + s * 0.98);
    ctx.quadraticCurveTo(x - s * 0.78, y + s * 0.5, x - s * 0.78, y - s * 0.64);
    ctx.closePath();
    ctx.fillStyle = '#4fa9d8'; ctx.fill();
    star(ctx, x, y - s * 0.02, s * 0.46, '#fff');
  } else {
    ctx.font = font(s * 1.5);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#d6921f'; ctx.fillText('x2', x, y + s * 0.08);
  }
  ctx.restore();
}

// ---------- The garden along the path ----------
// A fir tree in three tiers, each with its own snow; every third one is a Christmas tree.
function pine(ctx, x, y, z, s, sky, trimmed) {
  const light = tint(sky, '#5da28d', '#7d9a7c', '#28595f'), deep = tint(sky, '#4b8f7c', '#6a876c', '#1d4a52'), snow = tint(sky, '#ffffff', '#ffeadd', '#c4d3f0');
  box(ctx, x - 0.13 * s, x + 0.13 * s, y, y + 0.45 * s, z, z + 0.2, '#7b5a49');
  [[1.02, 0.35, 1.55], [0.8, 1.05, 2.2], [0.56, 1.75, 2.85]].forEach(([wide, low, top], i) => {
    const wd = wide * s, a = y + low * s, b = y + top * s, zz = z - i * 0.01;
    flat(ctx, x, 0, zz, [[-wd, a], [-wd * 0.5, a - 0.07 * s], [0, a], [0, b]], light);
    flat(ctx, x, 0, zz, [[wd, a], [wd * 0.5, a - 0.07 * s], [0, a], [0, b]], deep);
    const q = b - (b - a) * 0.5, wq = wd * 0.5;
    flat(ctx, x, 0, zz - 0.005, [[0, b], [wq, q], [wq * 0.62, q + 0.06 * s], [wq * 0.3, q - 0.08 * s], [0, q + 0.05 * s], [-wq * 0.34, q - 0.08 * s], [-wq * 0.66, q + 0.06 * s], [-wq, q]], snow);
  });
  if (!trimmed) return;
  [[-0.45, 0.55], [0.1, 0.7], [0.5, 0.5], [-0.25, 1.25], [0.3, 1.3], [0, 1.95]].forEach(([dx, dy], i) => {
    const p = proj(x + dx * s, y + dy * s, z - 0.05);
    if (!p) return;
    if (sky.night > 0.4) glowAt(ctx, p[0], p[1], 0.36 * s * p[2], bulbs[i % 4], 0.5);
    dot(ctx, p[0], p[1], Math.max(1, 0.075 * s * p[2]), bulbs[i % 4]);
  });
  const p = proj(x, y + 2.95 * s, z - 0.05);
  if (p) star(ctx, p[0], p[1], 0.24 * s * p[2], '#ffd05a');
}
function drawScenery(ctx, s, night, sky) {
  if (lands.has(s.kind)) return lands.draw(ctx, s, sky, night);
  const {x, z, size} = s, W = winter(), snow = tint(sky, '#ffffff', '#ffeadd', '#c4d3f0');
  const glow = night || W ? '#ffd98a' : '#d9f0f8';
  if (s.kind === 'huis') {
    const w2 = 1.2 * size, d = 2.3 * size, hgt = 1.65 * size, rh = 1.05 * size, x0 = x - w2, x1 = x + w2;
    const wall = W ? {'#f3a2b4': '#cb6552', '#7cc6e0': '#7fa3b8', '#f6d65a': '#d9a25f', '#a387c4': '#9a7fae', '#fbe7cf': '#c98268', '#8cc07a': '#8aa98a'}[s.color] : s.color, roof = W ? snow : s.roof;
    box(ctx, x0, x1, 0, hgt, z, z + d, wall);
    poly(ctx, [proj(x0, hgt, z), proj(x1, hgt, z), proj(x, hgt + rh - 0.05, z)], wall);
    const e = 0.22, zf = z - 0.14, zb = z + d + 0.14;
    const left = [proj(x0 - e, hgt - 0.08, zf), proj(x, hgt + rh, zf), proj(x, hgt + rh, zb), proj(x0 - e, hgt - 0.08, zb)];
    const right = [proj(x1 + e, hgt - 0.08, zf), proj(x, hgt + rh, zf), proj(x, hgt + rh, zb), proj(x1 + e, hgt - 0.08, zb)];
    if (x < view.camX) { poly(ctx, left, shade(roof, 0.84)); poly(ctx, right, roof); }
    else { poly(ctx, right, shade(roof, 0.84)); poly(ctx, left, roof); }
    // The thickness of the roof along the front, so a white roof stands out against the snow.
    for (const sx of [-1, 1]) { const q = x + sx * (w2 + e); poly(ctx, [proj(q, hgt - 0.08, zf - 0.01), proj(x, hgt + rh, zf - 0.01), proj(x, hgt + rh - 0.2, zf - 0.01), proj(q, hgt - 0.26, zf - 0.01)], shade(roof, W ? 0.92 : 0.74)); }
    box(ctx, x + w2 * 0.35, x + w2 * 0.6, hgt + rh * 0.45, hgt + rh * 1.05, z + d * 0.55, z + d * 0.55 + 0.3, '#a94b40', W ? snow : null);
    // A round attic window, a door and a window with a flower box.
    const a = proj(x, hgt + rh * 0.34, z - 0.01);
    if (a) { if (night) glowAt(ctx, a[0], a[1], 1.1 * size * a[2], '#ffd27a', 0.5); dot(ctx, a[0], a[1], 0.2 * size * a[2], glow); }
    const door = x < 0 ? x1 - w2 * 0.55 : x0 + w2 * 0.55, win = x < 0 ? x0 + w2 * 0.55 : x1 - w2 * 0.55;
    flat(ctx, door, 0, z - 0.01, [[-0.28, 0], [0.28, 0], [0.28, 0.85], [0.16, 1.04], [-0.16, 1.04], [-0.28, 0.85]], '#6b4147');
    if (W) { ball(ctx, door, 0.74, z - 0.02, 0.15, '#3f9468'); ball(ctx, door, 0.74, z - 0.03, 0.07, '#6b4147'); }
    if (night) { const g = proj(win, 1.02, z - 0.02); if (g) glowAt(ctx, g[0], g[1], 1.3 * g[2], '#ffd27a', 0.5); }
    flat(ctx, win, 0.75, z - 0.01, [[-0.32, 0], [0.32, 0], [0.32, 0.55], [-0.32, 0.55]], glow);
    flat(ctx, win, 0.75, z - 0.02, [[-0.32, 0.25], [0.32, 0.25], [0.32, 0.3], [-0.32, 0.3]], shade(wall, 0.8));
    flat(ctx, win, 0.75, z - 0.02, [[-0.025, 0], [0.025, 0], [0.025, 0.55], [-0.025, 0.55]], shade(wall, 0.8));
    flat(ctx, win, 0.6, z - 0.03, [[-0.38, 0], [0.38, 0], [0.38, 0.15], [-0.38, 0.15]], W ? snow : '#a86d43');
    if (!W) for (const [dx, c] of [[-0.25, '#e8434f'], [0, '#f6c945'], [0.25, '#ee86a0']]) ball(ctx, win + dx, 0.8, z - 0.04, 0.09, c);
  } else if (s.kind === 'den') pine(ctx, x, 0, z, 0.95 * size, sky, s.color === '#f3a2b4' || s.color === '#f6d65a');
  else if (s.kind === 'sneeuwpop') {
    const k = 0.75 * size, blue = tint(sky, '#c9dbe8', '#ecc9bd', '#8fa3cc');
    for (const [y, r] of [[0.5, 0.56], [1.28, 0.4]]) { ball(ctx, x, y * k, z, r * k, blue); ball(ctx, x - 0.05 * k, (y + 0.05) * k, z - 0.01, (r - 0.05) * k, snow); }
    flat(ctx, x, 0.98 * k, z - 0.05, [[-0.34 * k, 0], [0.34 * k, 0], [0.36 * k, 0.14 * k], [-0.36 * k, 0.14 * k]], '#d8404a');
    flat(ctx, x, 0.98 * k, z - 0.06, [[0.1 * k, 0.1 * k], [0.26 * k, 0.1 * k], [0.3 * k, -0.34 * k], [0.13 * k, -0.34 * k]], '#b52f39');
    for (const dx of [-0.13, 0.13]) ball(ctx, x + dx * k, 1.36 * k, z - 0.05, 0.05 * k, '#35242f');
    flat(ctx, x, 1.24 * k, z - 0.07, [[-0.02 * k, 0.07 * k], [-0.02 * k, -0.03 * k], [(x < 0 ? 0.3 : -0.3) * k, 0.01 * k]], '#f08a3c');
    flat(ctx, x, 1.6 * k, z - 0.05, [[-0.4 * k, 0], [0.4 * k, 0], [0.4 * k, 0.08 * k], [-0.4 * k, 0.08 * k]], '#40384a');
    flat(ctx, x, 1.66 * k, z - 0.05, [[-0.25 * k, 0], [0.25 * k, 0], [0.25 * k, 0.4 * k], [-0.25 * k, 0.4 * k]], '#40384a');
    flat(ctx, x, 1.68 * k, z - 0.06, [[-0.25 * k, 0], [0.25 * k, 0], [0.25 * k, 0.1 * k], [-0.25 * k, 0.1 * k]], '#3f9468');
  } else if (s.kind === 'pakjes') {
    present(ctx, x + 0.45, 0, z + 0.6, 0.34 * size, '#4fa9d8', '#fff');
    present(ctx, x - 0.35, 0, z + 0.4, 0.42 * size, '#d8404a', '#ffd05a');
    present(ctx, x + 0.15, 0, z, 0.28 * size, '#3f9468', '#fff');
  } else if (s.kind === 'lantaarn') {
    box(ctx, x - 0.05, x + 0.05, 0, 2.3, z, z + 0.1, '#54505f');
    const p = proj(x, 2.55, z);
    if (p) { glowAt(ctx, p[0], p[1], (night ? 2.4 : 1.1) * p[2], '#ffd27a', night ? 0.75 : 0.5); }
    flat(ctx, x, 2.3, z - 0.01, [[-0.16, 0], [0.16, 0], [0.22, 0.45], [-0.22, 0.45]], '#fff0b8');
    flat(ctx, x, 2.74, z - 0.02, [[-0.3, 0], [0.3, 0], [0.08, 0.2], [-0.08, 0.2]], W ? snow : '#54505f');
  } else if (s.kind === 'boom') {
    const blossom = s.color === '#f3a2b4' || s.color === '#a387c4';
    box(ctx, x - 0.15, x + 0.15, 0, 1.3 * size, z, z + 0.3, '#8b5a3c');
    blob(ctx, [[x - 0.5 * size, 1.6 * size, z, 0.6 * size], [x + 0.5 * size, 1.65 * size, z, 0.62 * size], [x, 2.15 * size, z + 0.15, 0.85 * size]], tint(sky, blossom ? '#7dbd76' : '#5fa565', '#93a55a', '#2a5a50'));
    for (const [dx, dy] of [[-0.45, 1.75], [0.35, 2.4], [0.55, 1.6], [-0.2, 2.5]]) ball(ctx, x + dx * size, dy * size, z - 0.05, 0.1 * size, blossom ? '#fbdbe6' : '#e8434f');
  } else if (s.kind === 'struik') {
    blob(ctx, [[x - 0.4, 0.4, z, 0.42 * size], [x + 0.4, 0.38, z, 0.4 * size], [x, 0.6, z + 0.1, 0.5 * size]], tint(sky, W ? '#5da28d' : '#66ad68', '#93a55a', '#2a5a50'), W);
    for (const [dx, dy] of [[-0.3, 0.42], [0.25, 0.55], [0.5, 0.3]]) ball(ctx, x + dx, dy, z - 0.05, W ? 0.06 : 0.1, W ? '#e8434f' : '#f59ab0');
    if (night && !W && !calm()) for (let i = 0; i < 2; i++) {
      // Fireflies above the bushes.
      const t = world.t + i * 2 + z * 0.1, p = proj(x + Math.sin(t * 1.3) * 0.6, 1.1 + Math.sin(t * 2.1) * 0.3, z);
      if (p) { glowAt(ctx, p[0], p[1], 0.16 * p[2] + 2, '#fff096', 0.7); dot(ctx, p[0], p[1], 0.04 * p[2] + 0.8, '#fff6a0'); }
    }
  } else if (s.kind === 'zonnebloem') {
    for (const dx of [-0.45, 0.45]) {
      box(ctx, x + dx - 0.04, x + dx + 0.04, 0, 1.6 * size, z, z + 0.08, '#58a56e');
      const p = proj(x + dx, 1.7 * size, z - 0.02);
      if (!p) continue;
      const r = 0.32 * size * p[2];
      for (let i = 0; i < 10; i++) {
        const ang = i * Math.PI / 5;
        ctx.beginPath(); ctx.ellipse(p[0] + Math.cos(ang) * r * 0.9, p[1] + Math.sin(ang) * r * 0.9, r * 0.45, r * 0.24, ang, 0, Math.PI * 2);
        ctx.fillStyle = i % 2 ? '#ffcf4d' : '#f9bb36'; ctx.fill();
      }
      dot(ctx, p[0], p[1], r * 0.58, '#7b4c38');
    }
  } else if (s.kind === 'molen') {
    // A little windmill whose sails keep turning.
    const bw = 0.95 * size, tw = 0.55 * size, hgt = 3.3 * size, zf = z + bw - tw;
    poly(ctx, [proj(x - bw, 0, z), proj(x + bw, 0, z), proj(x + tw, hgt, zf), proj(x - tw, hgt, zf)], '#c99a72');
    const sx = x < view.camX ? 1 : -1;
    poly(ctx, [proj(x + sx * bw, 0, z), proj(x + sx * bw, 0, z + bw * 2), proj(x + sx * tw, hgt, zf + tw * 2), proj(x + sx * tw, hgt, zf)], '#a87a58');
    poly(ctx, [proj(x - tw - 0.2, hgt, zf - 0.1), proj(x + tw + 0.2, hgt, zf - 0.1), proj(x, hgt + 0.95 * size, zf + tw)], W ? snow : s.roof);
    flat(ctx, x, 0, z - 0.01, [[-0.26, 0], [0.26, 0], [0.26, 0.72], [0.14, 0.9], [-0.14, 0.9], [-0.26, 0.72]], '#6b4147');
    const wy = hgt * 0.55;
    flat(ctx, x, wy, z + (bw - tw) * 0.55 - 0.01, [[-0.2, 0], [0.2, 0], [0.2, 0.36], [-0.2, 0.36]], glow);
    const hub = [x, hgt - 0.15 * size, zf - 0.3], spin = calm() ? 0.5 : world.t * 1.4 + size * 3, L = 2.05 * size;
    for (let i = 0; i < 4; i++) {
      const a = spin + i * Math.PI / 2, c = Math.cos(a), sn = Math.sin(a), side = (d, wd) => [c * d - sn * wd, sn * d + c * wd];
      flat(ctx, hub[0], hub[1], hub[2], [[0, 0], side(0.08, 0.06), side(L, 0.06), side(L, -0.06), side(0.08, -0.06)], '#7a5236');
      flat(ctx, hub[0], hub[1], hub[2] - 0.01, [side(L * 0.3, 0.07), side(L, 0.07), side(L, 0.44), side(L * 0.3, 0.44)], tint(sky, '#fffaf0', '#ffeadd', '#c4d3f0'));
    }
    ball(ctx, ...hub, 0.14, '#7a5236');
  } else if (s.kind === 'boog') {
    // An arch over the whole path: roses in summer, fir and lights at Christmas.
    // It fades once the cat is through: the camera flies right through the leaves.
    ctx.globalAlpha *= Math.max(0, Math.min(1, (z + 2.2) / 1.8));
    if (z <= -2.2) return;
    const half = R.LANE_W * 1.5 + 0.55, top = 3.2;
    for (const side of [-1, 1]) box(ctx, side * half - 0.1, side * half + 0.1, 0, top, z, z + 0.2, tint(sky, '#ffffff', '#fff1e6', '#b4c4e4'));
    const leaves = [];
    for (let i = 0; i <= 12; i++) { const a = Math.PI - i / 12 * Math.PI; leaves.push([Math.cos(a) * half, top + Math.sin(a) * 0.95, z + 0.1, 0.34]); }
    for (const side of [-1, 1]) for (let y = 0.5; y < top; y += 0.7) leaves.push([side * (half + 0.05), y, z + 0.1, 0.24]);
    blob(ctx, leaves, tint(sky, W ? '#4b8f7c' : '#66ad68', '#93a55a', '#28595f'), W);
    leaves.forEach(([lx, ly], i) => {
      if (i % 2) return;
      const p = proj(lx + 0.08, ly - 0.02, z - 0.2);
      if (!p) return;
      const c = W ? bulbs[(i / 2) % 4] : i % 4 ? '#e8434f' : '#f59ab0';
      if (W && night) glowAt(ctx, p[0], p[1], 0.5 * p[2], c, 0.6);
      dot(ctx, p[0], p[1], Math.max(1.5, (W ? 0.09 : 0.13) * p[2]), c);
    });
  } else if (s.kind === 'paddo') {
    for (const [dx, sz] of [[-0.3, 1], [0.35, 0.7]]) {
      box(ctx, x + dx - 0.1 * sz, x + dx + 0.1 * sz, 0, 0.42 * sz, z, z + 0.15, '#fbf1e0');
      const p = proj(x + dx, 0.42 * sz, z);
      if (!p) continue;
      const r = 0.36 * sz * p[2];
      ctx.beginPath(); ctx.ellipse(p[0], p[1], r, r * 0.75, 0, Math.PI, 0); ctx.closePath();
      ctx.fillStyle = '#e0505a'; ctx.fill();
      for (const [u, v, rr] of [[-0.45, -0.25, 0.14], [0.15, -0.5, 0.12], [0.5, -0.2, 0.1]]) dot(ctx, p[0] + u * r, p[1] + v * r, rr * r, '#fff');
    }
  } else {
    // A flower bed: tulips in four colours.
    for (const [dx, c] of [[-0.6, '#ee86a0'], [-0.2, '#f6c945'], [0.2, '#8f78c9'], [0.6, '#e8434f']]) {
      const stem = proj(x + dx, 0, z), head = proj(x + dx, 0.42, z);
      if (!stem || !head) continue;
      ctx.beginPath(); ctx.moveTo(stem[0], stem[1]); ctx.lineTo(head[0], head[1]);
      ctx.strokeStyle = '#4a9360'; ctx.lineWidth = Math.max(1, 0.05 * head[2]); ctx.stroke();
      const r = 0.14 * head[2];
      ctx.beginPath();
      ctx.moveTo(head[0] - r, head[1] - r * 1.4);
      ctx.lineTo(head[0] - r * 0.35, head[1] - r * 0.8);
      ctx.lineTo(head[0], head[1] - r * 1.4);
      ctx.lineTo(head[0] + r * 0.35, head[1] - r * 0.8);
      ctx.lineTo(head[0] + r, head[1] - r * 1.4);
      ctx.quadraticCurveTo(head[0] + r, head[1] + r * 0.2, head[0], head[1] + r * 0.2);
      ctx.quadraticCurveTo(head[0] - r, head[1] + r * 0.2, head[0] - r, head[1] - r * 1.4);
      ctx.fillStyle = c; ctx.fill();
    }
  }
}
let outdoors = 1; /* 0 inside a tunnel or greenhouse: no snow or petals there, and it fades in and out */
// Snow in front of everything, a little to the side because you run into it.
const flakes = Array.from({length: 46}, (_, i) => [((i * 61) % 97) / 97, ((i * 37) % 89) / 89, 0.8 + (i % 4) * 0.7]);
function snowfall(ctx, time) {
  const {w, h} = view, t = calm() ? 0 : time / 1000;
  ctx.fillStyle = '#fff';
  for (const [fx, fy, r] of flakes) {
    ctx.globalAlpha = (0.35 + r * 0.16) * outdoors;
    ctx.beginPath();
    ctx.arc(((fx + Math.sin(t * 0.7 + fy * 9) * 0.02) % 1) * w, ((fy + t * (0.06 + r * 0.045)) % 1) * h, r, 0, 6.3);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

// Outside the winter petals and leaves blow along, turning as they fall, and faster when you do.
const petals = ['#ffd6e4', '#ff9db4', '#fff6ea', '#ffe08a'];
function blossom(ctx, time) {
  const {w, h} = view, t = calm() ? 0 : time / 1000, rush = 1 + world.speed / 26;
  flakes.forEach(([fx, fy, r], i) => {
    if (i % 2) return;
    const x = ((fx + t * .035 * rush + Math.sin(t * 1.3 + i) * .03) % 1) * w, y = ((fy + t * .07 * rush) % 1) * h, s = 2.6 + r * 1.7;
    ctx.save();
    ctx.globalAlpha = .75 * outdoors;
    ctx.translate(x, y);
    ctx.rotate(t * 1.8 + i);
    ctx.scale(1, .35 + Math.abs(Math.sin(t * 2.4 + i)) * .65);
    ctx.beginPath(); ctx.moveTo(0, -s); ctx.quadraticCurveTo(s * 1.1, 0, 0, s); ctx.quadraticCurveTo(-s * 1.1, 0, 0, -s);
    ctx.fillStyle = petals[i % 4]; ctx.fill();
    ctx.restore();
  });
  ctx.globalAlpha = 1;
}

// ---------- The cat, seen from behind ----------
// What some cats wear, seen from behind. Units are the cat's own; hy is the middle of its head.
const shape = (ctx, line, d, fill, width = 0.035) => { const p = new Path2D(d); ctx.fillStyle = fill; ctx.fill(p); if (width) { line(width); ctx.stroke(p); } };
const pointed = (cloth, band, tip) => (ctx, hy, line) => {
  shape(ctx, line, `M-.25 ${hy - .1}C-.22 ${hy - .42} -.05 ${hy - .62} .12 ${hy - .6} .28 ${hy - .58} .36 ${hy - .44} .36 ${hy - .3} .3 ${hy - .36} .24 ${hy - .36} .21 ${hy - .3}Q.25 ${hy - .2} .25 ${hy - .1}Z`, cloth);
  shape(ctx, line, `M-.27 ${hy - .17}Q0 ${hy - .27} .27 ${hy - .17}Q.32 ${hy - .1} .26 ${hy - .05}Q0 ${hy - .14} -.26 ${hy - .05}Q-.32 ${hy - .1} -.27 ${hy - .17}Z`, band);
  ctx.beginPath(); ctx.arc(.36, hy - .27, .055, 0, 6.3); ctx.fillStyle = tip; ctx.fill(); line(0.028); ctx.stroke();
};
const hats = {
  belletje: pointed('#3aa866', '#d8404a', '#f6c34f'),
  kerstman: pointed('#d8404a', '#fff', '#fff'),
  warrel: pointed('#d8404a', '#fff', '#fff'),
  sneeuwpop(ctx, hy, line) {
    shape(ctx, line, `M-.18 ${hy - .22}V${hy - .56}Q0 ${hy - .6} .18 ${hy - .56}V${hy - .22}Z`, '#40384a');
    shape(ctx, line, `M-.18 ${hy - .23}V${hy - .33}Q0 ${hy - .37} .18 ${hy - .33}V${hy - .23}Z`, '#3aa866', 0);
    shape(ctx, line, `M-.31 ${hy - .19}Q0 ${hy - .3} .31 ${hy - .19}Q0 ${hy - .12} -.31 ${hy - .19}Z`, '#40384a');
  },
  rinkel(ctx, hy, line) {
    const p = new Path2D(`M-.12 ${hy - .24}Q-.2 ${hy - .4} -.32 ${hy - .5}M-.2 ${hy - .37}Q-.3 ${hy - .36} -.36 ${hy - .4}M-.22 ${hy - .41}Q-.2 ${hy - .52} -.24 ${hy - .6}M.12 ${hy - .24}Q.2 ${hy - .4} .32 ${hy - .5}M.2 ${hy - .37}Q.3 ${hy - .36} .36 ${hy - .4}M.22 ${hy - .41}Q.2 ${hy - .52} .24 ${hy - .6}`);
    line(0.1); ctx.stroke(p); line(0.052, '#c99a62'); ctx.stroke(p);
  },
  notenkraker(ctx, hy, line) {
    shape(ctx, line, `M-.21 ${hy - .14}V${hy - .56}Q0 ${hy - .64} .21 ${hy - .56}V${hy - .14}Q0 ${hy - .22} -.21 ${hy - .14}Z`, '#27427a');
    shape(ctx, line, `M-.21 ${hy - .14}V${hy - .24}Q0 ${hy - .32} .21 ${hy - .24}V${hy - .14}Q0 ${hy - .22} -.21 ${hy - .14}Z`, '#f6c34f');
  },
  kerstengel(ctx, hy, line) {
    for (const k of [-1, 1]) shape(ctx, line, `M${k * .06} -.56Q${k * .3} -.78 ${k * .5} -.66 ${k * .52} -.5 ${k * .4} -.42 ${k * .42} -.3 ${k * .26} -.3 ${k * .14} -.32 ${k * .06} -.42Z`, '#fffdf2');
    ctx.beginPath(); ctx.ellipse(0, hy - .46, .17, .05, 0, 0, 6.3); line(0.08); ctx.stroke(); line(0.042, '#ffe07a'); ctx.stroke();
  },
  pegel(ctx, hy, line) {
    const p = new Path2D(`M-.25 ${hy}Q-.24 ${hy - .3} 0 ${hy - .3} .24 ${hy - .3} .25 ${hy}`);
    line(0.09); ctx.stroke(p); line(0.045, '#7fd0e6'); ctx.stroke(p);
    for (const k of [-1, 1]) { ctx.beginPath(); ctx.arc(k * .26, hy + .02, .085, 0, 6.3); ctx.fillStyle = '#7fd0e6'; ctx.fill(); line(0.03); ctx.stroke(); }
  },
  roetsnor(ctx, hy, line) {
    shape(ctx, line, `M-.25 ${hy - .12}Q-.24 ${hy - .36} 0 ${hy - .37} .24 ${hy - .36} .25 ${hy - .12}Q0 ${hy - .2} -.25 ${hy - .12}Z`, '#8a6a4a');
  },
  peperkoek(ctx, hy, line) {
    line(0.03, '#fff3e0');
    ctx.stroke(new Path2D(`M-.2 ${hy + .02}q.05-.06 .1-.01t.1 0 .1 0 .1 .01M-.27-.34q.07-.06 .13-.01t.14 0 .14 0 .13 .01`));
  },
  doemsnor(ctx, hy, line) {
    shape(ctx, line, 'M-.2 -.72Q0 -.78 .2 -.72L.36 -.14Q0 -.04 -.36 -.14Z', '#2f6b4a');
    shape(ctx, line, `M-.17 ${hy - .2}L-.2 ${hy - .42}L-.08 ${hy - .3}L0 ${hy - .46}L.08 ${hy - .3}L.2 ${hy - .42}L.17 ${hy - .2}Z`, '#b9c4cb');
  },
  pompoenpoot(ctx, hy, line) {
    shape(ctx, line, `M-.04 ${hy - .22}Q-.06 ${hy - .36} .06 ${hy - .4}L.1 ${hy - .35}Q.04 ${hy - .3} .05 ${hy - .22}Z`, '#5c8a4e', 0.028);
  }
};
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
  if (hats[myCat.name]) hats[myCat.name](ctx, hy, line);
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
      star(ctx, bx + Math.cos(a) * 0.38 * k, by - 1.2 * k + Math.sin(a) * 0.1 * k, 0.1 * k, '#f9c04a');
    }
  }
}

// ---------- Little effects: dust, sparkles, +10 ----------
function puff(n, big = 1) {
  if (calm()) return;
  const c = world.cat;
  for (let i = 0; i < n; i++) world.fx.push({kind: 'dust', x: c.x + (Math.random() - 0.5) * 0.5, y: 0.05, z: -0.2, vx: (Math.random() - 0.5) * 1.2, vy: 0.3 + Math.random() * 0.5, life: 0, max: 0.35 + Math.random() * 0.15, r: (0.07 + Math.random() * 0.05) * big});
}
function sparkle(o, text, color = '#ffd873') {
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
function banner(text, color = '#ffd873') { world.banner = {text: globalThis.Language?.t(text) ?? text, color, life: 0}; }
function drawWord(ctx, text, color, t, size, y = view.h * 0.36, x = view.w / 2) {
  const pop = calm() ? 1 : t < 0.15 ? 0.55 + t / 0.15 * 0.6 : t < 0.28 ? 1.15 - (t - 0.15) * 1.15 : 1;
  ctx.save();
  ctx.globalAlpha = t > 0.72 ? Math.max(0, (1 - t) / 0.28) : 1;
  ctx.translate(x, y - (calm() ? 0 : t * 16));
  ctx.scale(pop, pop);
  // Light letters on a dark label: readable on snow, grass and night.
  ctx.font = font(size);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const wide = Math.max(size * 1.7, ctx.measureText(text).width + size * 1.1), high = size * 1.62;
  ctx.beginPath();
  ctx.roundRect(-wide / 2, -high / 2, wide, high, high / 2);
  ctx.fillStyle = 'rgba(53,36,47,.92)';
  ctx.fill();
  ctx.fillStyle = color;
  ctx.fillText(text, 0, size * 0.05);
  ctx.restore();
}
function drawBanner(ctx) {
  const u = Math.min(view.w, view.h);
  if (state === 'count') {
    const n = Math.ceil(world.count / 0.5);
    if (n > 0) drawWord(ctx, String(n), '#fff', 1 - (world.count - (n - 1) * 0.5) / 0.5, Math.min(110, u * 0.19));
  }
  const b = world.banner;
  if (!b) return;
  if (b.life >= 1.1) { world.banner = null; return; }
  // In the sky, just above the horizon, so it never hides what is coming at you.
  const size = Math.min(40, u * 0.075);
  drawWord(ctx, b.text, b.color, b.life / 1.1, size, view.hy - size * 0.7, view.w > view.h * 1.4 ? view.w * 0.29 : view.w / 2); // On its side: next to the score, not behind it.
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
      ctx.fillStyle = winter() ? '#fff' : dark() ? '#9a8670' : '#f6e6c8'; ctx.fill();
    } else if (f.kind === 'spark') {
      star(ctx, p[0], p[1], 0.1 * p[2] * (1 - t * 0.5), f.color || '#f9c04a');
    } else {
      ctx.font = font(0.38 * p[2]);
      ctx.textAlign = 'center';
      ctx.lineWidth = 5; ctx.strokeStyle = '#fff'; ctx.lineJoin = 'round';
      ctx.strokeText(f.text, p[0], p[1]);
      ctx.fillStyle = ink;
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
  const sky = isDoom() ? {night: .85, gold: 0} : isCasino() ? {night: .55, gold: .35} : isManor() ? {night: .66, gold: 0} : R.skyAt(world.dist + world.skyShift), night = sky.night > 0.5;
  ctx.save();
  if (state === 'crash' && !calm()) ctx.translate(Math.sin(time / 25) * 5 * (1 - world.crash / 0.9), 0);
  drawSky(ctx, sky, time);
  drawGround(ctx, sky);
  drawZoneGround(ctx, sky);
  for (const o of world.things) if (o.type === 'eend') drawCrossing(ctx, o.z); else if (o.rolling) drawWarning(ctx, o);
  // Far to near: scenery, fence posts and things, with the cat in between at z = 0.
  const all = [];
  for (const s of world.scenery) all.push({z: s.z + (s.deep || 0), s});
  for (const o of world.things) { all.push({z: o.z, o}); if (o.type === 'eend') all.push({z: o.z + .05, beacons: true}); }
  for (let z = -(world.dist % POST) - POST * 2; z < 56; z += POST) if (!inZone(z, ['tunnel', 'kas'])) for (const side of [-1, 1]) all.push({z: z - 0.8, fence: side, at: z});
  if (w > h * 1.4 && !isDoom()) for (let z = -(world.dist % FAN) - FAN; z < 50; z += FAN) {
    const i = Math.round((z + world.dist) / FAN), mixed = (i * 2654435761 >>> 0) % 100;
    // They stand together in groups, with a quiet stretch in between.
    if (Math.floor(i / 9) % 4 !== 3 && mixed < 84 && z > 1.2 && !inZone(z, ['tunnel', 'kas', 'brug'])) for (const side of mixed % 3 === 0 ? [-1, 1] : [mixed % 2 ? 1 : -1]) all.push({z: z + .3, fan: side, i: i + (side > 0 ? 3 : 0)});
  }
  zoneItems(all);
  all.sort((a, b) => b.z - a.z);
  let catDrawn = false;
  for (const item of all) {
    if (!catDrawn && item.z < -0.3) { drawCat(ctx, time); catDrawn = true; }
    // Far things fade in instead of popping up.
    ctx.globalAlpha = Math.max(0, Math.min(1, (92 - item.z) / 30));
    if (item.beacons) drawBeacons(ctx, item.z);
    else if (item.fan) drawFan(ctx, item.fan, item.z, Math.abs(item.i), time, sky);
    else if (item.s) drawScenery(ctx, item.s, night, sky);
    else if (item.tunnel) { ctx.globalAlpha = Math.max(0, item.alpha); drawTunnel(ctx, item.tunnel, sky); }
    else if (item.slice) drawSlice(ctx, item.slice, item.m, item.z, item.z1, sky);
    else if (item.portal) drawPortal(ctx, item.portal, item.z + 0.02, sky);
    else if (item.o?.knock) drawKnocked(ctx, item.o);
    else if (item.o) drawThing(ctx, item.o);
    else drawFence(ctx, item.fence, item.at, sky);
    ctx.globalAlpha = 1;
  }
  if (!catDrawn) drawCat(ctx, time);
  drawFx(ctx);
  speedLines(ctx, time);
  if (sky.night > 0.02) { ctx.fillStyle = isDoom() ? `rgba(6,26,14,${0.14 * sky.night})` : `rgba(20,24,60,${0.16 * sky.night})`; ctx.fillRect(0, 0, w, h); }
  if (sky.gold > 0.02) { ctx.fillStyle = `rgba(255,140,70,${0.08 * sky.gold})`; ctx.fillRect(0, 0, w, h); }
  if (world.inside < .98) {
    const layer = 1 - world.inside;
    ctx.save(); outdoors = layer;
    if (winter()) snowfall(ctx, time); else if (isManor()) rainfall(ctx, time); else if (!isDoom() && !isCasino()) blossom(ctx, time);
    ctx.restore();
  }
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
    if (world.count <= 0) { state = 'run'; music.tempo(1); sfx.count(true); banner('Rennen!', '#8cc07a'); }
    stepFx(dt, 0);
    return;
  }
  if (state !== 'run') { c.phase += dt * 6; stepFx(dt, 0); return; }
  world.t += dt;
  world.speed = R.speedAt(world.t);
  // The music runs along: faster with every step, and a little more once you are past the top speed.
  music.tempo(1 + .4 * (world.speed - 12) / (R.TOP_SPEED - 12) + Math.min(.18, world.dist / 14000));
  const step = world.speed * dt;
  world.dist += step;
  for (const o of world.things) o.z -= step + (o.rolling && !o.knock ? R.DRIVE * dt : 0);
  for (const o of world.things) if (o.cross !== undefined && !o.knock) {
    const at = R.crossAt(world.t, o.cross) * R.LANE_W;
    if (at !== o.sx) o.way = at > o.sx ? 1 : -1;
    o.sx = at;
    o.lane = laneOf(at);
    // It lets you know that it comes.
    if (!o.called && o.z < 26) { o.called = true; hit('reed', o.type === 'gans' ? 57 : 72, {vol: .13, long: .12}); hit('reed', o.type === 'gans' ? 55 : 72, {vol: .13, at: .17, long: .12}); }
  }
  world.inside += ((inZone(1, ['tunnel', 'kas']) ? 1 : 0) - world.inside) * Math.min(1, dt * 7);
  for (const o of world.things) if (o.rolling && !o.called && o.z < 62 && !o.knock) { o.called = true; for (const at of [0, .16]) { hit('reed', 62, {vol: .16, at, long: .1}); hit('reed', 66, {vol: .13, at, long: .1}); } }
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
    banner(world.nextMile.toLocaleString(globalThis.Language?.locale || 'nl-NL') + ' m!', '#fffbf4');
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
    const inWay = o.cross !== undefined ? Math.abs(o.sx - c.x) < 0.85 : o.lane === lane && !between;
    if (o.z < 0.3 && o.z + depth > -0.3 && inWay && R.hits(o.type, c.y, c.slide > 0)) {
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
  if (!world.caught) world.lean = world.dist;
  world.caught++;
  // Fish close after each other ring higher and higher.
  world.combo = world.t - world.lastFish < 0.75 ? world.combo + 1 : 0;
  world.lastFish = world.t;
  sfx.fish(world.combo);
  buzz(6);
  sparkle(o, '+' + value * 10, value > 1 ? '#ee86a0' : '#f9c04a');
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
  // Out of breath: the music slows down with you.
  for (let i = 0; i < 6; i++) setTimeout(() => { if (state !== 'run') music.tempo(1 - i * .07); }, i * 110);
  buzz(40);
  sfx.crash();
}
// Whoever leaves in the middle of a run keeps what it brought in.
addEventListener('pagehide', () => { if (['run', 'paused', 'count'].includes(state) && world?.dist > 1) { bank(); state = 'over'; } });
addEventListener('pageshow', event => { if (event.persisted) location.reload(); });
function bank() {
  const points = R.score(world.dist, world.fish);
  const record = points > best, better = record && best > 0;
  if (record) best = points;
  total += points;
  save.save({best, total, seen: true});
  // Battlepass quests: only counts, nothing else leaves this game.
  const metres = Math.floor(world.dist);
  logQuest({'renner-vis': world.caught, 'renner-runs': 1, 'renner-meters': metres, 'renner-record': better ? 1 : 0});
  logBest('renner-dieet', world.caught ? Math.floor(world.lean) : metres);
  logBest('renner-run', metres);
  logBest('renner-play', 1);
  return {points, record, metres};
}
function gameOver() {
  state = 'over';
  const {points, record, metres} = bank();
  const why = {eend: winter() ? 'Over een pinguïn gestruikeld' : 'Over een eendje gestruikeld', gans: 'Tegen een gans gevlogen', heg: 'Tegen een heg gebotst', lijn: 'In de was blijven hangen', kar: winter() ? 'Tegen een kar vol cadeaus' : 'Tegen een kar met pompoenen'};
  const titles = {eend: 'Kwak!', gans: 'Gak gak!', heg: 'Au, mijn snorharen!', lijn: 'Verstrikt in de sokken!', kar: winter() ? 'Cadeaus overal!' : 'Pompoenen overal!'};
  $('over-why').textContent = why[world.why] || 'Botsing!';
  $('over-title').textContent = titles[world.why] || 'Au!';
  countUp($('over-score'), points);
  $('over-m').textContent = Math.floor(world.dist).toLocaleString(globalThis.Language?.locale || 'nl-NL');
  $('over-f').textContent = world.caught;
  $('over-best').textContent = record ? 'Je nieuwe record!' : 'Je record is ' + best.toLocaleString(globalThis.Language?.locale || 'nl-NL');
  $('over-best').classList.toggle('record', record);
  $('over').dataset.mood = record ? 'glad' : 'small';
  $('over').showModal();
  if (record) { confetti(50); sfx.record(); }
}
let shownScore = -1, shownPowers = '';
function hud() {
  $('fish').textContent = world.caught;
  const points = R.score(world.dist, world.fish);
  if (points !== shownScore) { shownScore = points; $('score').textContent = points.toLocaleString(globalThis.Language?.locale || 'nl-NL'); }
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
  magneet: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 8v4a5.5 5.5 0 0 0 11 0V8" fill="none" stroke="#e2475a" stroke-width="5"/><path d="M4 4h5v4H4Zm11 0h5v4h-5Z" fill="#b9c3d0"/></svg>',
  schild: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5 20 5.6c0 8-3 13-8 16-5-3-8-8-8-16Z" fill="#4fa9d8"/></svg>',
  dubbel: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.5" fill="#f9c04a"/><path d="m5.5 9 4 6m0-6-4 6m7-4.5q.4-2 2.5-2 2.300 0 2.300 2 0 1.700-4.800 4.5h5" fill="none" stroke="#3b2608" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>'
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
  $('hint').textContent = 'Veeg opzij, omhoog of omlaag';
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
// Again a short 3-2-1.
const resume = () => { state = calm() ? 'run' : 'count'; world.count = 1.5; if (state === 'count') sfx.count(false); };
$('resume').onclick = () => { $('paused').close(); resume(); };
$('paused').addEventListener('cancel', resume);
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
$('intro-best').textContent = best ? 'Je record is ' + best.toLocaleString(globalThis.Language?.locale || 'nl-NL') : '';
$('intro').showModal();
$('intro').addEventListener('cancel', event => event.preventDefault());
requestAnimationFrame(loop);
music.start('renner');
