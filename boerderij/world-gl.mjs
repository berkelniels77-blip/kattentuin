// Kattenhoeve in real 3D: the island, buildings, fields, crops and animals as smooth meshes for gl3d.mjs.
// Where everything stands comes from world3d.mjs (which still draws the farm on phones without WebGL),
// so the tips, the arrow and every tap point at the same places in both.
import * as R from './rules.mjs';
import {builder, M4, mix, rand, hash} from './mesh.mjs';
import {spots, plotSpot, PLOT, penSize, OUTLINE, KEEP, KEEP_SIZE, BRAZIERS, stageOf} from './world3d.mjs';
import {isCasino, isDoom, isWinter} from '../season.mjs';

const MIN = 60000;
const TAU = Math.PI * 2;
// The colours of the farm: warm, sunny and saturated.
export const C = {
  grass: '#79c257', grassLight: '#98d46c', grassDark: '#5ea944', sand: '#f3dca6', path: '#ecd09a', pathEdge: '#d2ad73',
  soil: '#93603a', soilWet: '#74472a', ridge: '#a56b40', ridgeWet: '#86522f', soilSide: '#6b4226',
  wood: '#c98d55', woodDark: '#8e5b33', woodLight: '#e0aa6c', white: '#fff7ea', cream: '#f6e3bf',
  red: '#d8483a', redDark: '#b13a2d', roof: '#7c3a2e', roofSide: '#5d2a21', stone: '#d4ccc0', stone2: '#b2aa9e',
  leaf: '#5fae4a', leaf2: '#4f9a3e', leaf3: '#78c45a', trunk: '#8a5a36', lamp: '#ffd77a', iron: '#3b3f4a'
};

// ---------- The coast ----------
// The island's outline from world3d.mjs, made rounder with a Catmull-Rom curve.
function smoothRing(pts, steps) {
  const out = [], n = pts.length;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    for (let s = 0; s < steps; s++) {
      const t = s / steps, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map(k => 0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3)));
    }
  }
  return out;
}
export const COAST = smoothRing(OUTLINE, 2);
export const SEA = -1.1;
const SHORE = 1.09;

function grassAt(x, y) {
  const n = Math.sin(x * 0.31 + 1.7) * Math.sin(y * 0.27 - 0.6) + Math.sin(x * 0.11 - y * 0.13) * 0.6;
  return mix(C.grass, n > 0 ? C.grassLight : C.grassDark, Math.min(1, Math.abs(n)) * 0.6);
}

function island(b) {
  const n = COAST.length, up = [0, 0, 1];
  const ks = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.68, 0.76, 0.83, 0.89, 0.94, 0.975, 1];
  const p = (k, i) => [COAST[i % n][0] * k, COAST[i % n][1] * k, 0];
  b.glow(3);
  for (let j = 0; j < ks.length - 1; j++) for (let i = 0; i < n; i++) {
    const a = p(ks[j], i), c = p(ks[j], i + 1), d = p(ks[j + 1], i + 1), e = p(ks[j + 1], i);
    const g = q => grassAt(q[0], q[1]);
    if (j === 0) b.tri(a, d, e, up, up, up, g(a), g(d), g(e));
    else b.quadN(a, up, g(a), c, up, g(c), d, up, g(d), e, up, g(e));
  }
  b.glow(0);
  // The edge: grass rolls over into a cliff of earth and rock, down to a sandy beach.
  const ring = (k, z, wob = 0) => COAST.map(([x, y], i) => { const w = 1 + wob * (hash(i * 3.1, k * 7) - 0.5); return [x * k * w, y * k * w, z]; });
  const cliff = [ring(1, 0), ring(1.006, -0.06), ring(1.012, -0.17), ring(1.02, -0.34, 0.012), ring(1.029, -0.56, 0.02), ring(1.036, -0.8, 0.02), ring(1.043, -1.0, 0.012)];
  const tones = ['#79c257', '#5ea944', '#7f6239', '#a3703f', '#956640', '#8d8478', '#a59d90'];
  b.surface(cliff, {inside: j => [0, 0, cliff[j][0][2] - 3], paint: j => tones[j]});
  const beach = [ring(1.043, -1.0), ring(1.06, -1.035), ring(1.08, -1.075), ring(1.105, -1.14), ring(1.15, -1.36)];
  b.surface(beach, {inside: () => [0, 0, -6], paint: j => (j < 2 ? C.sand : j < 3 ? '#ead09a' : '#cdb382')});
}

// The sea: rings from just under the beach out to far away. Its glow slot carries the distance to the shore.
export function seaMesh() {
  const b = builder(), n = COAST.length, up = [0, 0, 1];
  const ks = [1.05, 1.07, SHORE, 1.11, 1.135, 1.17, 1.22, 1.3, 1.42, 1.6, 1.9, 2.4, 3.2, 5, 8];
  const rows = ks.map(k => COAST.map(([x, y]) => [x * k, y * k, SEA, (k - SHORE) * Math.hypot(x, y)]));
  for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < n; i++) {
    const i2 = (i + 1) % n;
    for (const v of [rows[j][i], rows[j][i2], rows[j + 1][i2], rows[j][i], rows[j + 1][i2], rows[j + 1][i]]) {
      b.data.push(v[0], v[1], v[2], up[0], up[1], up[2], 0, 0, 0, v[3], 0);
    }
  }
  return b.data;
}

// ---------- Paths, the pond ----------
const PATHS = [
  [[[-12.6, 1.6], [15.8, 1.6]], 0.85],
  [[[0.0, 1.6], [0.0, -11.2], [8.6, -11.2]], 0.75],
  [[[-2.4, 7.0], [-4.6, 7.0], [-4.6, 1.6]], 0.55],
  [[[-1.46, 1.6], [-1.46, 3.3]], 0.6],
  [[[4.5, 1.6], [4.5, 5.0]], 0.6],
  [[[10.5, 1.6], [10.5, 4.3]], 0.6],
  [[[6.75, 1.6], [6.75, -6.2], [12.0, -6.2]], 0.38]
];
function paths(b) {
  for (const [pts, w] of PATHS) b.ribbon(pts, w + 0.13, 0.006, C.pathEdge);
  for (const [pts, w] of PATHS) b.ribbon(pts, w, 0.012, C.path);
  const r = rand(5);
  for (const [pts, w] of PATHS) for (let i = 0; i < pts.length - 1; i++) {
    const [ax, ay] = pts[i], [bx, by] = pts[i + 1], l = Math.hypot(bx - ax, by - ay), nx = -(by - ay) / l, ny = (bx - ax) / l;
    for (let s = 0.5; s < l; s += 0.8 + r() * 0.9) {
      const off = (w * 0.5 + r() * w * 0.4) * (r() < 0.5 ? -1 : 1);
      const x = ax + (bx - ax) * s / l + nx * off, y = ay + (by - ay) * s / l + ny * off;
      b.color(r() < 0.5 ? '#dacdb6' : '#c9b99d').ellipsoid(x, y, 0.014, 0.08 + r() * 0.06, 0.06 + r() * 0.05, 0.035, 7, 3, {from: 0});
    }
  }
}
function pond(b) {
  const [px, py] = spots.pond, r = rand(9);
  b.color('#5a9c45').disc(px, py, 0.005, 2.45, 1.75, 28);
  b.color('#3d97c2').disc(px, py, 0.018, 2.0, 1.36, 28);
  b.color('#5cb8df').disc(px + 0.2, py + 0.15, 0.021, 1.45, 0.9, 24);
  b.color('#8fd8ef').disc(px + 0.45, py + 0.35, 0.024, 0.6, 0.32, 16);
  b.vary(0.12);
  for (let i = 0; i < 18; i++) {
    const a = i / 18 * TAU + r() * 0.2;
    b.color(r() < 0.5 ? C.stone : C.stone2).ellipsoid(px + Math.cos(a) * 2.08, py + Math.sin(a) * 1.46, 0.05, 0.22 + r() * 0.1, 0.17 + r() * 0.08, 0.14, 9, 5);
  }
  b.vary(0);
  for (const [dx, dy, rr, flower] of [[-0.8, -0.35, 0.34, true], [1.0, -0.45, 0.28, false], [0.25, 0.62, 0.24, true]]) {
    b.color(C.leaf).cylinder(px + dx, py + dy, 0.02, 0.045, rr, rr, 14, C.leaf, C.leaf3);
    if (flower) {
      b.color('#f59fc0').ellipsoid(px + dx + 0.05, py + dy, 0.09, 0.08, 0.08, 0.07, 8, 5);
      b.color('#ffe08a').sphere(px + dx + 0.05, py + dy, 0.15, 0.03, 6, 4);
    }
  }
  for (const [dx, dy] of [[-1.75, 0.55], [-1.9, 0.15], [-1.62, 0.9], [1.78, 0.68], [1.6, 0.95]]) {
    b.wind(0.5, 0).color('#5f9a3e').cylinder(px + dx, py + dy, 0, 1.0, 0.026, 0.014, 5);
    b.color('#7a4c2c').ellipsoid(px + dx, py + dy, 0.92, 0.05, 0.05, 0.14, 7, 4).wind(0);
  }
  // Stepping stones shaped like paw prints.
  b.vary(0.08);
  for (const [x, y] of [[-12.4, -1.6], [-11.6, -0.9]]) {
    b.color(C.stone).cylinder(x, y, 0, 0.06, 0.32, 0.3, 14, C.stone2, C.stone);
    for (let k = 0; k < 3; k++) b.cylinder(x - 0.28 + k * 0.28, y + 0.38, 0, 0.06, 0.12, 0.11, 10, C.stone2, C.stone);
  }
  b.vary(0);
}

// ---------- Small parts used everywhere ----------
// A window in a wall: (x, y) on the wall, z its bottom; `face` is the way the wall looks (s, e, n, w).
const FACE = {s: 0, e: Math.PI / 2, n: Math.PI, w: -Math.PI / 2};
function windowOn(b, x, y, z, w, h, face, {frame = C.white, shutter, box, tilt = 0} = {}) {
  b.at(x, y, z, FACE[face]).push(M4.Rx(-tilt));
  b.rbox(-w / 2 - 0.09, -0.07, -0.09, w / 2 + 0.09, 0.03, h + 0.09, 0.03, frame);
  b.glow(1).box(-w / 2, -0.085, 0, w / 2, -0.07, h, C.lamp).glow(0);
  b.box(-0.025, -0.1, 0, 0.025, -0.08, h, frame).box(-w / 2, -0.1, h / 2 - 0.025, w / 2, -0.08, h / 2 + 0.025, frame);
  if (shutter) {
    b.rbox(-w / 2 - 0.36, -0.08, 0, -w / 2 - 0.1, -0.02, h, 0.025, shutter);
    b.rbox(w / 2 + 0.1, -0.08, 0, w / 2 + 0.36, -0.02, h, 0.025, shutter);
  }
  if (box) {
    b.rbox(-w / 2 - 0.05, -0.32, -0.2, w / 2 + 0.05, -0.04, -0.02, 0.03, C.woodDark);
    const r = rand(Math.round(x * 13 + y * 7));
    for (let k = 0; k < 5; k++) {
      b.color(C.leaf).sphere(-w / 2 + 0.08 + k * (w - 0.16) / 4, -0.18, 0.0, 0.08, 6, 4);
      b.color(box[k % box.length]).sphere(-w / 2 + 0.08 + k * (w - 0.16) / 4 + (r() - 0.5) * 0.05, -0.2, 0.09, 0.055, 6, 4);
    }
  }
  b.pop().pop();
}
function doorOn(b, x, y, face, w = 0.9, h = 1.55, colour = C.woodDark, z = 0, tilt = 0) {
  b.at(x, y, z, FACE[face]).push(M4.Rx(-tilt));
  b.rbox(-w / 2 - 0.1, -0.06, 0, w / 2 + 0.1, 0.03, h + 0.1, 0.03, C.white);
  b.rbox(-w / 2, -0.1, 0, w / 2, -0.02, h, 0.04, colour);
  for (const k of [-w / 4, 0, w / 4]) b.box(k - 0.012, -0.11, 0.05, k + 0.012, -0.1, h - 0.05, '#6b4024');
  b.color('#f2c14e').sphere(w / 2 - 0.13, -0.13, h * 0.5, 0.045, 6, 4);
  b.pop().pop();
}
// A gable roof of two thick panels; the ridge runs along `axis`.
function gableRoof(b, x0, y0, x1, y1, eave, ridge, axis, top, side, over = 0.32, t = 0.18) {
  if (axis === 'x') {
    const ym = (y0 + y1) / 2, drop = (ridge - eave) / (ym - y0) * over, a = x0 - over, c = x1 + over;
    b.slab([a, y0 - over, eave - drop], [c, y0 - over, eave - drop], [c, ym, ridge], [a, ym, ridge], t, top, side);
    b.slab([c, y1 + over, eave - drop], [a, y1 + over, eave - drop], [a, ym, ridge], [c, ym, ridge], t, top, side);
    b.push(M4.mul(M4.T(a, ym, ridge - 0.02), M4.Ry(Math.PI / 2))).color(side).cylinder(0, 0, 0, c - a, 0.12, 0.12, 10, side, side, {bottom: true}).pop();
  } else {
    const xm = (x0 + x1) / 2, drop = (ridge - eave) / (xm - x0) * over, a = y0 - over, c = y1 + over;
    b.slab([x0 - over, c, eave - drop], [x0 - over, a, eave - drop], [xm, a, ridge], [xm, c, ridge], t, top, side);
    b.slab([x1 + over, a, eave - drop], [x1 + over, c, eave - drop], [xm, c, ridge], [xm, a, ridge], t, top, side);
    b.push(M4.mul(M4.T(xm, a, ridge - 0.02), M4.Rx(-Math.PI / 2))).color(side).cylinder(0, 0, 0, c - a, 0.12, 0.12, 10, side, side, {bottom: true}).pop();
  }
}
// Gable walls under a roof whose ridge runs along `axis`.
function gables(b, x0, y0, x1, y1, eave, ridge, axis, colour) {
  if (axis === 'x') {
    const d = y1 - y0, outline = [[0, eave], [d, eave], [d / 2, ridge - 0.1]];
    b.wall(x0, y0, x0, y1, outline, 0.1, colour);
    b.wall(x1, y0, x1, y1, outline, 0.1, colour);
  } else {
    const w = x1 - x0, outline = [[0, eave], [w, eave], [w / 2, ridge - 0.1]];
    b.wall(x0, y0, x1, y0, outline, 0.1, colour);
    b.wall(x0, y1, x1, y1, outline, 0.1, colour);
  }
}
// A round bale of hay lying on its side.
function bale(b, x, y, angle) {
  b.at(x, y, 0.46, angle).push(M4.Rx(Math.PI / 2));
  b.cylinder(0, 0, -0.5, 0.5, 0.46, 0.46, 16, '#f0cf6a', '#e2b84a', {bottom: true});
  b.cylinder(0, 0, 0.5, 0.52, 0.3, 0.3, 12, '#e2b84a', '#d6a83e');
  b.pop().pop();
}
function crate(b, x, y, z, s, angle = 0, fill) {
  b.at(x, y, z, angle);
  b.rbox(-s, -s, 0, s, s, s * 1.3, 0.03, C.woodLight, C.wood);
  b.box(-s - 0.01, -s - 0.012, s * 0.55, s + 0.01, s + 0.012, s * 0.75, C.woodDark);
  if (fill) for (let k = 0; k < 4; k++) b.color(fill).sphere((k % 2 - 0.5) * s, (Math.floor(k / 2) - 0.5) * s, s * 1.35, s * 0.42, 8, 5);
  b.pop();
}
function barrel(b, x, y) {
  b.lathe(x, y, [[0, 0], [0.32, 0], [0.38, 0.4], [0.32, 0.82], [0, 0.82]], 14, {paint: (j) => (j === 1 || j === 3 ? '#6b4024' : C.wood)});
  b.color('#5e5a52').cylinder(x, y, 0.2, 0.26, 0.355, 0.36, 14).cylinder(x, y, 0.58, 0.64, 0.36, 0.35, 14);
}
// A fence along points; `gate` leaves out the piece between those two points.
function fence(b, points, {h = 0.75, colour = C.white, side = '#e8dcc8', post = 0.08} = {}) {
  for (let i = 0; i < points.length - 1; i++) {
    const [ax, ay] = points[i], [bx, by] = points[i + 1];
    const l = Math.hypot(bx - ax, by - ay), n = Math.max(1, Math.round(l / 1.15)), angle = Math.atan2(by - ay, bx - ax);
    for (let k = 0; k <= n; k++) {
      if (k === n && i < points.length - 2) continue;
      const x = ax + (bx - ax) * k / n, y = ay + (by - ay) * k / n;
      b.rbox(x - post, y - post, 0, x + post, y + post, h + 0.08, 0.025, colour, side);
      b.color(colour).cone(x, y, h + 0.08, h + 0.2, post * 1.15, 4);
    }
    b.at((ax + bx) / 2, (ay + by) / 2, 0, angle);
    for (const z of [h * 0.4, h * 0.78]) b.rbox(-l / 2, -0.035, z - 0.055, l / 2, 0.035, z + 0.055, 0.02, colour, side);
    b.pop();
  }
}
function lampPost(b, x, y) {
  b.color(C.iron).cylinder(x, y, 0, 0.22, 0.15, 0.12, 10).cylinder(x, y, 0.22, 2.25, 0.055, 0.045, 8);
  b.cylinder(x, y, 2.22, 2.3, 0.17, 0.17, 10);
  b.glow(1).color(C.lamp).ellipsoid(x, y, 2.48, 0.15, 0.15, 0.2, 10, 6).glow(0);
  b.color(C.iron).cone(x, y, 2.62, 2.9, 0.24, 8);
}

// ---------- Decor: trees, bushes, flowers, rocks and grass ----------
const TREES = [
  ['pine', -16.3, 6.0, 1.05], ['tree', -7.0, 12.9, 1.0], ['pine', -3.6, 13.4, 0.9], ['tree', 1.0, 12.6, 0.95],
  ['pine', 4.0, 11.6, 0.85], ['tree', 9.0, 10.8, 1.0], ['pine', 13.6, 9.6, 0.95], ['tree', -12.2, 10.6, 1.0],
  ['tree', 16.2, -8.4, 0.8], ['tree', 9.5, -13.2, 0.7], ['tree', 1.0, -13.6, 0.7], ['pine', -4.4, -12.8, 0.8],
  ['tree', -10.0, -12.6, 0.85], ['tree', -15.2, -11.0, 0.7], ['pine', -6.4, 9.6, 0.7], ['pine', -9.2, 11.6, 0.9]
];
function tree(b, x, y, s, seed) {
  const r = rand(seed * 31);
  b.cylinder(x, y, 0, 1.5 * s, 0.25 * s, 0.15 * s, 10, '#8a5a36', '#7a4c2c');
  for (let k = 0; k < 3; k++) {
    const a = k * 2.1 + seed;
    b.color('#7f5231').ellipsoid(x + Math.cos(a) * 0.22 * s, y + Math.sin(a) * 0.22 * s, 0.04, 0.17 * s, 0.11 * s, 0.1 * s, 6, 3);
  }
  const greens = ['#5fae4a', '#4f9f3f', '#73c055', '#66b24b'];
  b.wind(0.1, 1.2 * s).vary(0.07);
  b.color(greens[seed % 4]).blob(x, y, 2.2 * s, 1.18 * s, seed, 0.12);
  b.color(greens[(seed + 1) % 4]).blob(x + 0.62 * s, y - 0.36 * s, 1.78 * s, 0.8 * s, seed + 1, 0.14);
  b.color(greens[(seed + 2) % 4]).blob(x - 0.46 * s, y + 0.32 * s, 2.82 * s, 0.74 * s, seed + 2, 0.14);
  b.vary(0);
  if (r() > 0.45) for (let k = 0; k < 7; k++) {
    const a = r() * TAU, el = r() * 0.9 - 0.15, R0 = 1.14 * s;
    b.color(seed % 2 ? '#e8495a' : '#f6a33a').sphere(x + Math.cos(a) * Math.cos(el) * R0, y + Math.sin(a) * Math.cos(el) * R0, 2.2 * s + Math.sin(el) * R0, 0.12 * s, 6, 4);
  }
  b.wind(0);
}
function pine(b, x, y, s) {
  b.cylinder(x, y, 0, 0.9 * s, 0.2 * s, 0.14 * s, 8, '#7a4c2c');
  b.wind(0.06, 1 * s).vary(0.05);
  b.cone(x, y, 0.55 * s, 2.15 * s, 1.15 * s, 14, '#3f8a3e');
  b.cone(x, y, 1.35 * s, 2.95 * s, 0.88 * s, 14, '#4c9a44');
  b.cone(x, y, 2.15 * s, 3.7 * s, 0.58 * s, 14, '#5fae4a');
  b.vary(0).wind(0);
}
// The Christmas tree of the farm: a tall fir with lights that glow and a star on top.
const FIR = [-2.7, -0.4, 1.2], BULBS = ['#e8434f', '#ffd05a', '#58b4e0', '#ff8fb0'];
function christmasTree(b) {
  const [x, y, s] = FIR;
  pine(b, x, y, s);
  b.glow(2);
  let k = 0;
  for (const [z0, z1, r0, count] of [[0.55, 2.15, 1.15, 9], [1.35, 2.95, 0.88, 7], [2.15, 3.7, 0.58, 5]]) for (const [f, extra] of [[0.12, 0], [0.5, 0.5]]) {
    const n = Math.max(3, Math.round(count * (1 - f * 0.7)));
    for (let i = 0; i < n; i++) {
      const a = (i + extra) / n * TAU + z0, r = r0 * (1 - f) * s;
      b.color(BULBS[k++ % 4]).sphere(x + Math.cos(a) * r, y + Math.sin(a) * r, (z0 + (z1 - z0) * f) * s, 0.09, 7, 5);
    }
  }
  // Two flat stars, crossed, so it is a star from every side.
  const top = 3.82 * s, points = Array.from({length: 10}, (_, i) => { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.15 : 0.34; return [Math.cos(a) * r, Math.sin(a) * r]; });
  for (const turn of [0, Math.PI / 2]) for (let i = 0; i < 10; i++) {
    const [ax, az] = points[i], [bx, bz] = points[(i + 1) % 10], c = Math.cos(turn), n = Math.sin(turn);
    b.poly([[x, y, top], [x + ax * c, y + ax * n, top + az], [x + bx * c, y + bx * n, top + bz]], [n, -c, 0], '#ffd05a');
  }
  b.glow(0);
  for (const [dx, dy, r, c] of [[1.1, -0.75, 0.24, '#e8434f'], [0.62, -1.25, 0.2, '#4fb37a'], [-0.7, -1.15, 0.26, '#58b4e0']]) crate(b, x + dx, y + dy, 0, r, dx, c);
}
// The casino week: a slot machine as tall as the scarecrow, two big dice, and little lights along the fence.
function slotMachine(b) {
  const x = -2.7, y = -0.4, RED = '#d43546', DARK = '#8e1f30', GOLD = '#f2bd48';
  b.rbox(x - 0.95, y - 0.62, 0, x + 0.95, y + 0.62, 0.22, 0.05, GOLD, '#b9862a');
  b.rbox(x - 0.82, y - 0.5, 0.2, x + 0.82, y + 0.5, 2.5, 0.12, RED, DARK);
  b.rbox(x - 0.66, y - 0.42, 2.45, x + 0.66, y + 0.42, 3.1, 0.2, RED, DARK);
  b.rbox(x - 0.7, y - 0.6, 1.4, x + 0.7, y - 0.45, 2.16, 0.04, GOLD, '#b9862a');
  b.rbox(x - 0.86, y - 0.78, 0.95, x + 0.86, y - 0.4, 1.16, 0.05, GOLD, '#b9862a');
  b.rbox(x - 0.45, y - 0.6, 0.3, x + 0.45, y - 0.48, 0.62, 0.04, '#3b2630', '#2a1a22');
  // Three reels, each with a seven.
  b.glow(2);
  for (const dx of [-0.43, 0, 0.43]) {
    const front = y - 0.625, at = x + dx;
    b.box(at - 0.19, front, 1.48, at + 0.19, front + 0.02, 2.08, '#fffaf0');
    b.box(at - 0.12, front - 0.02, 1.9, at + 0.12, front, 1.99, '#e0303f');
    b.poly([[at + 0.03, front - 0.021, 1.92], [at + 0.12, front - 0.021, 1.92], [at + 0.01, front - 0.021, 1.56], [at - 0.09, front - 0.021, 1.56]], [0, -1, 0], '#e0303f');
  }
  for (let i = 0; i < 5; i++) b.color(i % 2 ? '#ffe9a0' : '#ff9ad0').sphere(x - 0.44 + i * 0.22, y - 0.45, 2.78, 0.075, 7, 5);
  for (const [dx, c] of [[-0.4, '#ffe08a'], [0, '#7fe3d4'], [0.4, '#ff9ad0']]) b.color(c).sphere(x + dx, y - 0.62, 1.17, 0.085, 7, 5);
  b.glow(0);
  b.cylinder(x + 0.98, y, 1.3, 2.25, 0.05, 0.05, 8, '#cfd6de', '#9aa3b0');
  b.color('#ffcf3f').sphere(x + 0.98, y, 2.34, 0.17, 10, 7);
  b.color('#9aa3b0').sphere(x + 0.9, y, 1.32, 0.15, 8, 6);
}
function dice(b, x, y, half, angle, colour, side, dots) {
  b.at(x, y, 0, angle);
  b.rbox(-half, -half, 0, half, half, half * 2, half * 0.28, colour, side);
  const dot = (dx, dy, dz) => b.color(dots).ellipsoid(dx, dy, dz, half * (dx === half ? 0.05 : 0.2), half * (dy === -half ? 0.05 : 0.2), half * (dz === half * 2 ? 0.05 : 0.2), 8, 5), k = half * 0.5;
  for (const [u, v] of [[-k, -k], [k, k], [0, 0], [-k, k], [k, -k]]) dot(u, v, half * 2);
  for (const [u, v] of [[-k, -k], [k, k]]) dot(u, -half, half + v);
  for (const [u, v] of [[-k, -k], [0, 0], [k, k]]) dot(half, u, half + v);
  b.pop();
}
function fenceLights(b) {
  b.glow(2);
  for (let i = 0; i < 6; i++) b.color(i % 2 ? '#ffe08a' : '#ff7fa8').sphere(-16.2, -2.6 - i * 1.55, 0.86, 0.1, 7, 5);
  for (let i = 0; i < 11; i++) b.color(i % 2 ? '#ffe08a' : '#ff7fa8').sphere(-16.0 + i * 1.53, -10.5, 0.86, 0.1, 7, 5);
  b.glow(0);
}
function bush(b, x, y, flowers, seed) {
  b.wind(0.08, 0).vary(0.08);
  b.color('#58a744').blob(x, y, 0.3, 0.58, seed, 0.15, 12, 8, 0.78);
  b.color('#6cbc52').blob(x + 0.48, y + 0.14, 0.26, 0.44, seed + 3, 0.15, 10, 7, 0.78);
  b.vary(0);
  if (flowers) {
    const r = rand(seed);
    for (let k = 0; k < 7; k++) {
      const a = r() * TAU, rr = 0.42 + r() * 0.12;
      b.color(flowers).sphere(x + Math.cos(a) * rr * 0.9 + 0.15, y + Math.sin(a) * rr * 0.75, 0.42 + r() * 0.2, 0.075, 6, 4);
    }
  }
  b.wind(0);
}
function rock(b, x, y, s, seed) {
  b.vary(0.1).color(C.stone2).blob(x, y, 0.05, 0.5 * s, seed, 0.18, 10, 7, 0.62);
  b.color(C.stone).blob(x + 0.42 * s, y - 0.2 * s, 0.02, 0.28 * s, seed + 2, 0.2, 9, 6, 0.7).vary(0);
}
function flowerPatch(b, x, y, seed) {
  const r = rand(seed), tones = ['#ffffff', '#ffd84a', '#f59fc0', '#b58ad8', '#ff8a5c'];
  b.wind(0.6, 0);
  for (let k = 0; k < 9; k++) {
    const fx = x + (r() - 0.5) * 1.8, fy = y + (r() - 0.5) * 1.2, h = 0.22 + r() * 0.18;
    b.color(C.leaf2).cylinder(fx, fy, 0, h, 0.02, 0.015, 4);
    const tone = tones[Math.floor(r() * tones.length)];
    // One flat flower head with a yellow heart.
    b.ellipsoid(fx, fy, h + 0.02, 0.1, 0.1, 0.035, 8, 3, {paint: (ux, uy, uz) => (uz > 0.75 ? '#f6c445' : tone)});
  }
  b.wind(0);
}
function tuft(b, x, y, seed) {
  const r = rand(seed);
  b.wind(0.55, 0);
  for (let k = 0; k < 3; k++) {
    const a = r() * TAU, h = 0.2 + r() * 0.17;
    b.color(r() < 0.5 ? '#5aa53f' : '#7ac35a').cone(x + Math.cos(a) * 0.06, y + Math.sin(a) * 0.06, 0, h, 0.045, 5);
  }
  b.wind(0);
}
// Where grass tufts may grow: not on fields, paths, pens, buildings or the pond.
function open(x, y) {
  const coast = (() => {
    const a = Math.atan2(y, x), i = Math.round((a < 0 ? a + TAU : a) / TAU * COAST.length) % COAST.length;
    return Math.hypot(...COAST[i]);
  })();
  if (Math.hypot(x, y) > coast * 0.95) return false;
  if (x > -16.6 && x < -0.2 && y > -10.8 && y < -2.0) return false;
  for (const [pts, w] of PATHS) for (let i = 0; i < pts.length - 1; i++) {
    const [ax, ay] = pts[i], [bx, by] = pts[i + 1], dx = bx - ax, dy = by - ay;
    const k = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
    if (Math.hypot(x - ax - dx * k, y - ay - dy * k) < w + 0.4) return false;
  }
  for (const kind of Object.keys(penSize)) {
    const [cx, cy] = spots[kind], [hw, hd] = penSize[kind];
    if (Math.abs(x - cx) < hw + 0.5 && Math.abs(y - cy) < hd + 0.5) return false;
  }
  const blocks = [['barn', 4.4, 3.6], ['house', 3, 2.8], ['board', 4.2, 1.6], ['voermolen', 2.2, 2.4], ['bakkerij', 2.7, 2.6], ['zuivel', 3, 2.4], ['weverij', 3, 2.4]];
  for (const [id, hw, hd] of blocks) if (Math.abs(x - spots[id][0]) < hw && Math.abs(y - spots[id][1]) < hd) return false;
  if (Math.hypot((x - spots.pond[0]) / 2.8, (y - spots.pond[1]) / 2.1) < 1) return false;
  for (const [, tx, ty] of TREES) if (Math.hypot(x - tx, y - ty) < 1.2) return false;
  return true;
}
function scarecrow(b, x, y) {
  b.color(C.woodDark).cylinder(x, y, 0, 1.95, 0.05, 0.045, 6);
  b.push(M4.mul(M4.T(x - 0.75, y, 1.42), M4.Ry(Math.PI / 2))).cylinder(0, 0, 0, 1.5, 0.04, 0.04, 6, C.woodDark).pop();
  b.rbox(x - 0.3, y - 0.17, 0.95, x + 0.3, y + 0.17, 1.55, 0.08, '#5b7fc4', '#4a6aa8');
  for (const sx of [-1, 1]) {
    b.color('#5b7fc4').ellipsoid(x + sx * 0.5, y, 1.42, 0.24, 0.12, 0.12, 10, 6);
    b.color('#f2c14e').cone(x + sx * 0.78, y, 1.3, 1.5, 0.08, 6);
  }
  b.color('#ead6a6').sphere(x, y, 1.82, 0.25, 12, 8);
  for (const sx of [-1, 1]) b.color('#ead6a6').cone(x + sx * 0.14, y, 1.95, 2.2, 0.09, 5);
  b.color('#3b2a26').sphere(x - 0.09, y - 0.22, 1.86, 0.035, 6, 4).sphere(x + 0.09, y - 0.22, 1.86, 0.035, 6, 4);
  b.color('#f4a94a').cone(x, y - 0.24, 1.8, 1.8, 0.03, 4);
  b.cylinder(x, y, 2.0, 2.04, 0.36, 0.36, 14, '#d9b04a').cylinder(x, y, 2.04, 2.3, 0.2, 0.16, 12, '#d9b04a', '#c99f3a');
}
function decor(b, doom, winter, casino) {
  TREES.forEach(([kind, x, y, s], i) => {
    if (i === 0 && doom) return;
    if (kind === 'tree') tree(b, x, y, s, i + 3); else pine(b, x, y, s);
  });
  [[-16.2, 9.2, null], [2.4, -12.8, '#f59fc0'], [16.0, 0.2, null], [-5.2, 12.0, '#ffd84a'], [3.2, 9.8, '#ffffff'], [-11.2, -11.6, '#b58ad8'], [-12.8, -12.2, '#ff8a5c'], [14.8, -11.2, '#ffd84a']]
    .forEach(([x, y, c], i) => bush(b, x, y, c, i * 5 + 2));
  [[15.6, 8.6, 1], [16.9, 2.0, 0.8], [-1.8, -12.9, 0.8], [-16.6, -1.8, 0.9], [7.2, -13.4, 0.7]].forEach(([x, y, s], i) => rock(b, x, y, s, i + 4));
  [[-7.8, -12.4, 1], [-4.6, -1.4, 2], [7.2, 9.6, 3], [14.6, 6.2, 4], [-13.2, 12.2, 5], [2.0, 3.6, 6]].forEach(([x, y, seed]) => flowerPatch(b, x, y, seed));
  // Mown grass where new fields can come, so the meadow inside the fence has a plan.
  for (let i = 0; i < R.MAX_PLOTS; i++) {
    const [x0, y0] = plotSpot(i);
    b.rbox(x0 + 0.08, y0 + 0.08, -0.03, x0 + PLOT - 0.08, y0 + PLOT - 0.08, 0.025, 0.06, '#93d466', '#7fbf55');
  }
  const r = rand(21);
  let tufts = 0;
  for (let k = 0; k < 900 && tufts < 140; k++) {
    const x = (r() - 0.5) * 36, y = (r() - 0.5) * 30;
    if (open(x, y)) { tuft(b, x, y, k); tufts++; }
  }
  bale(b, -8.2, -1.1, 0.3);
  bale(b, -7.1, -0.7, -0.5);
  bale(b, -5.6, 2.7, 1.2);
  crate(b, -13.6, 3.3, 0, 0.3, 0.2, '#f08a3c');
  crate(b, -13.7, 4.1, 0, 0.27, -0.1, '#e8495a');
  barrel(b, -13.5, 5.2);
  if (casino) { slotMachine(b); dice(b, -1.05, -0.75, 0.42, 0.35, '#e0404c', '#a52634', '#ffffff'); dice(b, -4.35, -0.95, 0.34, -0.3, '#fffaf0', '#dccfbd', '#d8303a'); fenceLights(b); }
  else if (winter) christmasTree(b); else scarecrow(b, -1.3, -1.3);
  // A wooden fence along the south and west side of the fields.
  fence(b, [[-16.2, -2.4], [-16.2, -10.5], [-0.5, -10.5]], {h: 0.62, colour: C.wood, side: C.woodDark, post: 0.07});
  for (const [x, y] of [[-7.6, 2.75], [3.0, 2.75], [9.0, 2.75], [-3.1, -10.9], [6.6, -11.9]]) lampPost(b, x, y);
  dock(b);
  if (doom) { keep(b); for (const [x, y] of BRAZIERS) brazier(b, x, y); }
}
function dock(b) {
  const r = rand(3);
  for (let x = 16.5; x < 21.0; x += 0.44) {
    const tone = r() < 0.5 ? C.wood : '#c08450';
    b.rbox(x, -3.05, -0.17, x + 0.4, -1.75, -0.03, 0.03, tone, C.woodDark);
  }
  for (const px of [17.3, 19.0, 20.7]) for (const py of [-3.12, -1.68]) b.cylinder(px, py, -1.6, 0.18, 0.1, 0.1, 8, C.woodDark, '#6b4024');
  // A rowboat tied to the jetty.
  b.at(20.5, -4.5, -1.05, 0.1);
  b.ellipsoid(0, 0, 0.32, 1.1, 0.46, 0.42, 16, 6, {from: -Math.PI / 2, to: 0, paint: () => '#e0533f'});
  b.color('#c98d55').disc(0, 0, 0.3, 1.0, 0.38, 18);
  b.rbox(-0.12, -0.42, 0.22, 0.12, 0.42, 0.34, 0.02, C.woodLight, C.wood);
  b.pop();
}

// ---------- Doemsdag: an iron keep and fire baskets (the green flames are drawn on top) ----------
function keep(b) {
  const [x, y] = KEEP, k = KEEP_SIZE, half = 2.2 * k, wall = 2.2 * k, IRON = '#5f6b74', DARK = '#3b454c';
  b.vary(0.06).rbox(x - half, y - half, 0, x + half, y + half, wall, 0.06, IRON, DARK);
  const merlon = 0.35 * k, step = (half * 2 - merlon) / 3;
  for (let i = 0; i < 4; i++) for (const [ax, ay] of [[-half + i * step, -half], [-half + i * step, half - merlon], [-half, -half + i * step], [half - merlon, -half + i * step]]) {
    b.rbox(x + ax, y + ay, wall, x + ax + merlon, y + ay + merlon, wall + 0.45 * k, 0.03, IRON, DARK);
  }
  const tx = x - 0.4 * k, ty = y + 0.4 * k;
  b.cylinder(tx, ty, wall, 6.2 * k, 1.2 * k, 1.1 * k, 14, IRON, DARK);
  b.cone(tx, ty, 6.2 * k, 8.4 * k, 1.45 * k, 14, '#2f3a40').vary(0);
  b.glow(2).box(x + half + 0.01, y - 0.5 * k, 0, x + half + 0.06, y + 0.5 * k, 1.3 * k, '#1d262c');
  for (const wy of [-1.4, 1.4]) b.box(x + half + 0.01, y + (wy - 0.22) * k, 1.25 * k, x + half + 0.07, y + (wy + 0.22) * k, 1.75 * k, '#7cf06a');
  b.box(tx + 1.1 * k, ty - 0.25 * k, 4.6 * k, tx + 1.18 * k, ty + 0.25 * k, 5.3 * k, '#7cf06a').glow(0);
  for (const by of [-0.95, 0.95]) b.slab([x + half + 0.09, y + (by - 0.3) * k, 2.1 * k], [x + half + 0.09, y + (by + 0.3) * k, 2.1 * k], [x + half + 0.09, y + (by + 0.3) * k, 0.8 * k], [x + half + 0.09, y + (by - 0.3) * k, 0.8 * k], 0.03, '#2f8a52');
}
function brazier(b, x, y) {
  b.color('#3b454c').cylinder(x, y, 0, 0.75, 0.09, 0.07, 8);
  b.lathe(x, y, [[0.1, 0.7], [0.42, 0.85], [0.46, 1.05], [0.38, 1.06]], 12, {paint: () => '#5f6b74'});
  b.glow(2).color('#7cf06a').disc(x, y, 1.0, 0.36, 0.36, 12).glow(0);
}

// ---------- Buildings ----------
function barn(b, x, y) {
  const w = 3.4, d = 2.6, h = 2.6;
  b.rbox(x - w - 0.18, y - d - 0.18, -0.05, x + w + 0.18, y + d + 0.18, 0.2, 0.06, '#d8d0c2', '#bdb4a6');
  b.rbox(x - w, y - d, 0.15, x + w, y + d, h, 0.05, C.red, C.red);
  // Planks on the long walls, and white posts on the corners.
  for (let k = -d + 0.35; k < d - 0.2; k += 0.42) {
    b.box(x + w - 0.002, y + k - 0.018, 0.22, x + w + 0.012, y + k + 0.018, h - 0.08, C.redDark);
    b.box(x - w - 0.012, y + k - 0.018, 0.22, x - w + 0.002, y + k + 0.018, h - 0.08, C.redDark);
  }
  for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) b.rbox(x + sx * w - 0.13, y + sy * d - 0.13, 0.15, x + sx * w + 0.13, y + sy * d + 0.13, h - 0.1, 0.04, C.white);
  b.box(x - w - 0.02, y - d - 0.03, h - 0.16, x + w + 0.02, y + d + 0.03, h - 0.02, C.white);
  // A barn roof with two slopes on each side; the ridge runs north to south.
  const eave = h - 0.06, knee = h + 1.35, ridge = h + 2.3, kx = w * 0.6, Y0 = y - d - 0.42, Y1 = y + d + 0.42, ox = w + 0.38;
  const R = C.roof, RS = C.roofSide;
  b.slab([x - ox, Y0, eave - 0.22], [x - ox, Y1, eave - 0.22], [x - kx, Y1, knee], [x - kx, Y0, knee], 0.2, R, RS);
  b.slab([x - kx, Y0, knee], [x - kx, Y1, knee], [x, Y1, ridge], [x, Y0, ridge], 0.2, R, RS);
  b.slab([x + ox, Y1, eave - 0.22], [x + ox, Y0, eave - 0.22], [x + kx, Y0, knee], [x + kx, Y1, knee], 0.2, R, RS);
  b.slab([x + kx, Y1, knee], [x + kx, Y0, knee], [x, Y0, ridge], [x, Y1, ridge], 0.2, R, RS);
  b.push(M4.mul(M4.T(x, Y0, ridge - 0.03), M4.Rx(-Math.PI / 2))).cylinder(0, 0, 0, Y1 - Y0, 0.13, 0.13, 10, RS, RS, {bottom: true}).pop();
  const outline = [[0, eave], [2 * w, eave], [w + kx, knee - 0.07], [w, ridge - 0.1], [w - kx, knee - 0.07]];
  b.wall(x - w, y - d, x + w, y - d, outline, 0.1, C.red);
  b.wall(x - w, y + d, x + w, y + d, outline, 0.1, C.red);
  // White trim along the front gable.
  b.at(x, y - d - 0.07, 0);
  const trim = [[-w, eave], [-kx, knee], [0, ridge], [kx, knee], [w, eave]];
  for (let i = 0; i < trim.length - 1; i++) {
    const [ua, za] = trim[i], [ub, zb] = trim[i + 1], l = Math.hypot(ub - ua, zb - za);
    b.push(M4.mul(M4.T((ua + ub) / 2, 0, (za + zb) / 2), M4.Ry(-Math.atan2(zb - za, ub - ua)))).rbox(-l / 2 - 0.05, -0.05, -0.09, l / 2 + 0.05, 0.05, 0.09, 0.03, C.white).pop();
  }
  // The big doors with a white cross.
  b.rbox(-1.6, -0.06, 0.15, 1.6, 0.05, 2.5, 0.04, C.white);
  for (const cx of [-0.71, 0.71]) {
    b.rbox(cx - 0.66, -0.12, 0.2, cx + 0.66, -0.04, 2.34, 0.03, C.redDark);
    for (const sgn of [-1, 1]) {
      const a = Math.atan2(2.0, 1.2 * sgn), l = Math.hypot(1.2, 2.0);
      b.push(M4.mul(M4.T(cx, -0.13, 1.27), M4.Ry(-a))).rbox(-l / 2, -0.03, -0.07, l / 2, 0.03, 0.07, 0.02, C.white).pop();
    }
    b.rbox(cx - 0.66, -0.15, 0.2, cx + 0.66, -0.1, 0.34, 0.02, C.white).rbox(cx - 0.66, -0.15, 2.2, cx + 0.66, -0.1, 2.34, 0.02, C.white);
  }
  // The hay loft with hay poking out.
  b.rbox(-0.68, -0.06, 3.0, 0.68, 0.05, 4.05, 0.04, C.white);
  b.rbox(-0.52, -0.09, 3.14, 0.52, -0.02, 3.92, 0.03, '#3b2a26');
  b.color('#f2c14e').blob(0, -0.14, 3.24, 0.36, 4, 0.22, 12, 7, 0.55);
  b.pop();
  for (const k of [-1.2, 1.2]) {
    windowOn(b, x + w, y + k, 1.15, 0.8, 0.72, 'e');
    windowOn(b, x - w, y + k, 1.15, 0.8, 0.72, 'w');
  }
  // A cat weathervane on top.
  b.color(C.iron).cylinder(x, y - d + 0.3, ridge, ridge + 0.85, 0.035, 0.03, 6);
  b.at(x, y - d + 0.3, ridge + 0.85);
  b.color(C.iron).ellipsoid(0, 0, 0.08, 0.3, 0.04, 0.12, 8, 5).sphere(0.28, 0, 0.2, 0.1, 8, 5);
  b.cone(0.24, 0, 0.26, 0.4, 0.04, 4).cone(0.33, 0, 0.26, 0.4, 0.04, 4);
  b.tube([[-0.28, 0, 0.1], [-0.4, 0, 0.24], [-0.36, 0, 0.4]], 0.025, 6);
  b.pop();
}
function house(b, x, y) {
  const w = 2.1, d = 1.7, h = 2.15, top = h + 1.75, BLUE = '#5b7fc4', BLUE2 = '#3f5f9e';
  b.rbox(x - w - 0.16, y - d - 0.16, -0.05, x + w + 0.16, y + d + 0.16, 0.24, 0.05, '#d9d2c4', '#bdb4a6');
  b.rbox(x - w, y - d, 0.2, x + w, y + d, h, 0.05, C.cream, '#efd8ae');
  for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) b.rbox(x + sx * w - 0.1, y + sy * d - 0.1, 0.2, x + sx * w + 0.1, y + sy * d + 0.1, h, 0.03, C.woodDark);
  gableRoof(b, x - w, y - d, x + w, y + d, h, top, 'x', BLUE, BLUE2, 0.36, 0.2);
  gables(b, x - w, y - d, x + w, y + d, h, top, 'x', C.cream);
  // Cat ears on both ends of the roof.
  for (const sx of [-1, 1]) b.cylinder(x + sx * (w + 0.12), y, top - 0.25, top + 0.75, 0.42, 0, 4, BLUE, false, {phase: Math.PI / 4});
  for (const sx of [-1, 1]) {
    const ex = x + sx * (w + 0.12), z0 = top - 0.25;
    b.poly([[ex - 0.15, y - 0.265, z0 + 0.15], [ex + 0.15, y - 0.265, z0 + 0.15], [ex, y - 0.1, z0 + 0.7]], [0, -0.95, 0.3], '#f3a2b4');
  }
  b.rbox(x + 0.8, y + 0.35, h + 0.6, x + 1.35, y + 0.9, top + 0.55, 0.04, '#c9634d', '#a94f3c');
  b.rbox(x + 0.72, y + 0.27, top + 0.5, x + 1.43, y + 0.98, top + 0.7, 0.04, '#a94f3c');
  doorOn(b, x, y - d, 's', 0.9, 1.35, '#8e5b33', 0.2);
  for (const sx of [-1.35, 1.35]) windowOn(b, x + sx, y - d, 0.9, 0.72, 0.72, 's', {shutter: BLUE, box: ['#e8495a', '#f59fc0', '#ffd84a']});
  windowOn(b, x + w, y, 0.9, 0.72, 0.72, 'e', {shutter: BLUE});
  windowOn(b, x - w, y, 0.9, 0.72, 0.72, 'w', {shutter: BLUE});
  b.rbox(x - 0.8, y - d - 0.75, 0, x + 0.8, y - d, 0.2, 0.04, '#cfc6b8', '#b6ad9f');
  // A garden bench and a flower pot by the door.
  b.rbox(x - 1.95, y - d - 0.75, 0.32, x - 1.05, y - d - 0.45, 0.4, 0.02, C.wood);
  for (const sx of [-1.85, -1.15]) b.box(x + sx - 0.04, y - d - 0.72, 0, x + sx + 0.04, y - d - 0.48, 0.32, C.woodDark);
  b.lathe(x + 1.3, y - d - 0.5, [[0, 0], [0.16, 0], [0.2, 0.28], [0.17, 0.3]], 12, {paint: () => '#c9634d'});
  b.color(C.leaf).blob(x + 1.3, y - d - 0.5, 0.42, 0.2, 7, 0.2, 10, 6);
}
function board(b, x, y) {
  b.rbox(x - 1.55, y - 0.12, 0, x - 1.33, y + 0.12, 2.4, 0.04, C.woodDark);
  b.rbox(x + 1.33, y - 0.12, 0, x + 1.55, y + 0.12, 2.4, 0.04, C.woodDark);
  b.rbox(x - 1.6, y - 0.1, 0.75, x + 1.6, y + 0.1, 2.25, 0.05, C.wood, C.woodDark);
  b.rbox(x - 1.5, y - 0.13, 0.85, x + 1.5, y - 0.05, 2.15, 0.03, '#a8733f');
  b.slab([x - 1.85, y - 0.5, 2.3], [x + 1.85, y - 0.5, 2.3], [x + 1.85, y, 2.75], [x - 1.85, y, 2.75], 0.1, C.red, C.redDark);
  b.slab([x + 1.85, y + 0.5, 2.3], [x - 1.85, y + 0.5, 2.3], [x - 1.85, y, 2.75], [x + 1.85, y, 2.75], 0.1, C.red, C.redDark);
  const tones = ['#fffbf4', '#fff3b8', '#ffe1df', '#e3f3d6', '#fffbf4', '#d9d2f3'];
  for (let i = 0; i < 6; i++) {
    const cx = x - 0.95 + (i % 3) * 0.95, cz = i < 3 ? 1.8 : 1.2, tilt = (hash(i, 3) - 0.5) * 0.25;
    b.push(M4.mul(M4.T(cx, y - 0.15, cz), M4.Ry(tilt))).box(-0.34, -0.012, -0.25, 0.34, 0, 0.25, tones[i]).pop();
    b.color('#e8495a').sphere(cx, y - 0.17, cz + 0.2, 0.035, 6, 4);
  }
  // A cart full of crates next to the board.
  b.at(x + 2.85, y - 0.1, 0);
  b.rbox(-0.75, -0.6, 0.38, 0.75, 0.6, 0.5, 0.03, C.woodLight, C.wood);
  b.rbox(-0.75, -0.6, 0.5, -0.65, 0.6, 0.85, 0.02, C.wood).rbox(0.65, -0.6, 0.5, 0.75, 0.6, 0.85, 0.02, C.wood);
  b.rbox(-0.75, -0.6, 0.5, 0.75, -0.5, 0.85, 0.02, C.wood).rbox(-0.75, 0.5, 0.5, 0.75, 0.6, 0.85, 0.02, C.wood);
  for (const wx of [-0.42, 0.42]) for (const wy of [-0.66, 0.66]) {
    b.color(C.woodDark).torus(wx, wy, 0.34, 0.3, 0.05, 0, 18, 6);
    b.color(C.woodDark).push(M4.mul(M4.T(wx, wy, 0.34), M4.Rx(Math.PI / 2))).cylinder(0, 0, -0.07, 0.07, 0.07, 0.07, 8).pop();
  }
  crate(b, -0.3, -0.05, 0.5, 0.25, 0.1, '#f2c14e');
  crate(b, 0.32, 0.05, 0.5, 0.22, -0.2, '#e8495a');
  b.color(C.woodDark).tube([[-0.75, 0, 0.6], [-1.3, 0, 0.45], [-1.6, 0, 0.42]], 0.035, 6);
  b.pop();
}

function windmill(b, x, y) {
  b.lathe(x, y, [[0, 0], [1.62, 0], [1.62, 0.45], [1.48, 0.55]], 16, {paint: () => '#cfc6b8'});
  b.vary(0.03).lathe(x, y, [[1.48, 0.5], [1.32, 2.0], [1.06, 3.65], [0, 3.65]], 8, {phase: Math.PI / 8, paint: (j) => (j === 1 ? '#f6e8cc' : '#f3e3c3')}).vary(0);
  const millR = z => (z < 2 ? 1.48 - (z - 0.5) * 0.1067 : 1.32 - (z - 2) * 0.1576) + 0.03;
  for (const z of [1.25, 2.55]) b.cylinder(x, y, z, z + 0.12, millR(z), millR(z + 0.12), 8, '#d9c39b', '#d9c39b', {phase: Math.PI / 8});
  b.lathe(x, y, [[1.18, 3.55], [1.24, 3.78], [1.02, 4.45], [0.6, 4.95], [0, 5.2]], 16, {paint: () => '#c0463a'});
  doorOn(b, x, y - 1.365, 's', 0.8, 1.3, C.woodDark, 0.5, 0.098);
  windowOn(b, x, y - 1.18, 2.3, 0.5, 0.55, 's', {tilt: 0.145});
  windowOn(b, x + 1.18, y, 2.3, 0.45, 0.5, 'e', {tilt: 0.145});
  for (const [dx, dy, a] of [[1.2, -1.5, 0.3], [1.65, -1.05, -0.2], [1.45, -1.9, 1]]) {
    b.at(x + dx, y + dy, 0, a);
    b.color('#ecd7b0').ellipsoid(0, 0, 0.3, 0.27, 0.22, 0.32, 10, 6).color('#d9c08f').ellipsoid(0, 0, 0.62, 0.1, 0.09, 0.08, 8, 4);
    b.color('#e8495a').cylinder(0, 0, 0.36, 0.44, 0.275, 0.27, 12);
    b.pop();
  }
}
// The windmill's sails: they turn round the hub, in the x-z plane (the wall faces south, -y).
export function bladesMesh() {
  const b = builder();
  for (let i = 0; i < 4; i++) {
    b.push(M4.Ry(i / 4 * TAU));
    b.rbox(0.15, -0.06, -0.06, 2.45, 0.04, 0.06, 0.02, C.woodDark);
    b.rbox(0.62, -0.02, 0.06, 2.4, 0.02, 0.55, 0.02, C.white, '#e8dcc8');
    for (let k = 0; k < 5; k++) b.box(0.62 + k * 0.44, -0.04, 0.06, 0.66 + k * 0.44, 0, 0.55, C.woodDark);
    b.pop();
  }
  b.push(M4.Rx(Math.PI / 2)).cylinder(0, 0, -0.5, 0.12, 0.2, 0.2, 12, C.woodDark, '#6b4024', {bottom: true}).pop();
  return b.data;
}
function bakery(b, x, y) {
  const w = 1.9, d = 1.5, h = 1.95, top = h + 1.5;
  b.rbox(x - w - 0.14, y - d - 0.14, -0.05, x + w + 0.14, y + d + 0.14, 0.2, 0.05, '#d9d2c4', '#bdb4a6');
  b.rbox(x - w, y - d, 0.15, x + w, y + d, h, 0.05, '#f6d7b0', '#ecc89c');
  gableRoof(b, x - w, y - d, x + w, y + d, h, top, 'x', '#e98a3c', '#c96f28', 0.32, 0.18);
  gables(b, x - w, y - d, x + w, y + d, h, top, 'x', '#f6d7b0');
  b.rbox(x + 0.8, y + 0.1, h + 0.4, x + 1.38, y + 0.68, top + 0.65, 0.04, '#b8a99a', '#a39484');
  b.rbox(x + 0.72, y + 0.02, top + 0.6, x + 1.46, y + 0.76, top + 0.78, 0.04, '#8f8275');
  // A striped awning over the shop window.
  for (let i = 0; i < 7; i++) {
    const a = x - 1.6 + i * 0.46;
    b.slab([a, y - d - 0.75, 1.45], [a + 0.46, y - d - 0.75, 1.45], [a + 0.46, y - d, 1.85], [a, y - d, 1.85], 0.04, i % 2 ? C.white : '#e8495a');
  }
  windowOn(b, x - 0.9, y - d, 0.6, 0.85, 0.65, 's');
  doorOn(b, x + 0.95, y - d, 's', 0.7, 1.35, '#8e5b33', 0.15);
  // A table with fresh bread.
  b.rbox(x - 1.6, y - d - 0.95, 0.5, x - 0.2, y - d - 0.45, 0.6, 0.03, C.woodLight, C.wood);
  for (const tx of [-1.5, -0.3]) for (const ty of [-0.9, -0.5]) b.box(x + tx - 0.03, y - d + ty - 0.03, 0, x + tx + 0.03, y - d + ty + 0.03, 0.5, C.woodDark);
  for (const [bx, by, a] of [[-1.3, -0.7, 0.3], [-0.95, -0.62, -0.2], [-0.55, -0.72, 0.1]]) {
    b.at(x + bx, y - d + by, 0.62, a).color('#d99a52').ellipsoid(0, 0, 0.06, 0.17, 0.09, 0.08, 10, 6);
    b.box(-0.08, -0.09, 0.1, -0.06, 0.09, 0.13, '#b87a3a').box(0.02, -0.09, 0.1, 0.04, 0.09, 0.13, '#b87a3a').pop();
  }
  b.color('#c98a42').torus(x - 0.95, y - d - 0.62, 0.74, 0.1, 0.035, 0.4, 14, 6);
}
function dairy(b, x, y) {
  const w = 1.8, d = 1.5, h = 1.95, top = h + 1.5;
  b.rbox(x - w - 0.14, y - d - 0.14, -0.05, x + w + 0.14, y + d + 0.14, 0.2, 0.05, '#d9d2c4', '#bdb4a6');
  b.rbox(x - w, y - d, 0.15, x + w, y + d, h, 0.05, '#fbfbff', '#eef0f7');
  gableRoof(b, x - w, y - d, x + w, y + d, h, top, 'y', '#5aa7d6', '#3f86b5', 0.32, 0.18);
  gables(b, x - w, y - d, x + w, y + d, h, top, 'y', '#fbfbff');
  // Black spots like a cow on the walls.
  for (const [px, py, pz, rx, rz, f] of [[x + w, y - 0.6, 0.95, 0.42, 0.3, 'e'], [x + w, y + 0.75, 1.3, 0.3, 0.22, 'e'], [x - w, y + 0.2, 1.1, 0.4, 0.28, 'w'], [x - 1.2, y + d, 1.2, 0.3, 0.22, 'n']]) {
    b.at(px, py, pz, FACE[f]).color('#3b3b46').ellipsoid(0, -0.01, 0, rx, 0.03, rz, 12, 6).pop();
  }
  doorOn(b, x, y - d, 's', 0.85, 1.4, '#5aa7d6', 0.15);
  windowOn(b, x - 1.1, y - d, 0.75, 0.55, 0.6, 's');
  windowOn(b, x + 1.1, y - d, 0.75, 0.55, 0.6, 's');
  // A giant milk can and a wheel of cheese.
  b.lathe(x - w - 0.55, y - 1.0, [[0, 0], [0.4, 0], [0.42, 0.75], [0.3, 0.95], [0.2, 1.05], [0.24, 1.18], [0, 1.18]], 16, {paint: (j) => (j >= 4 ? '#c9d1dc' : '#e3e8ef')});
  b.color('#5aa7d6').cylinder(x - w - 0.55, y - 1.0, 0.4, 0.55, 0.415, 0.418, 16);
  b.cylinder(x + w + 0.5, y - 1.0, 0, 0.32, 0.4, 0.4, 18, '#f6cf4a', '#f2c14e');
  b.color('#e9b93a').sphere(x + w + 0.6, y - 1.1, 0.32, 0.05, 6, 4).sphere(x + w + 0.35, y - 0.85, 0.32, 0.04, 6, 4);
}
function weaver(b, x, y) {
  const w = 1.8, d = 1.6, h = 2.1, top = h + 1.6;
  b.rbox(x - w - 0.14, y - d - 0.14, -0.05, x + w + 0.14, y + d + 0.14, 0.2, 0.05, '#d9d2c4', '#bdb4a6');
  b.rbox(x - w, y - d, 0.15, x + w, y + d, h, 0.05, '#e7d9f3', '#dccaf0');
  gableRoof(b, x - w, y - d, x + w, y + d, h, top, 'x', '#8d6bc2', '#6f50a3', 0.32, 0.18);
  gables(b, x - w, y - d, x + w, y + d, h, top, 'x', '#e7d9f3');
  doorOn(b, x + 0.9, y - d, 's', 0.75, 1.45, '#8d6bc2', 0.15);
  windowOn(b, x - 0.8, y - d, 0.75, 0.8, 0.7, 's', {box: ['#f59fc0', '#ffffff']});
  windowOn(b, x + w, y, 0.8, 0.7, 0.7, 'e');
  // Balls of yarn and a spinning wheel.
  for (const [dx, dy, r, c] of [[-w - 0.65, -0.8, 0.42, '#e58fb4'], [-w - 0.45, 0.3, 0.33, '#8fc7a8'], [-w - 0.85, -0.05, 0.27, '#7cb4e0']]) {
    b.color(c).sphere(x + dx, y + dy, r, r, 14, 9);
    b.color(mix(c, '#4a302b', 0.25)).torus(x + dx, y + dy, r, r * 0.98, 0.025, 0.7, 18, 4).torus(x + dx, y + dy, r, r * 0.98, 0.025, -0.5, 18, 4);
  }
  b.color(C.woodDark).torus(x + w + 0.55, y - 1.0, 0.75, 0.48, 0.045, Math.PI / 2, 22, 6);
  for (let k = 0; k < 4; k++) b.push(M4.mul(M4.T(x + w + 0.55, y - 1.0, 0.75), M4.Rx(k / 4 * Math.PI))).box(-0.015, -0.46, -0.015, 0.015, 0.46, 0.015, C.wood).pop();
  b.box(x + w + 0.52, y - 1.4, 0, x + w + 0.58, y - 0.6, 0.06, C.woodDark).box(x + w + 0.52, y - 1.04, 0, x + w + 0.58, y - 0.96, 0.75, C.woodDark);
}
function site(b, x, y) {
  b.rbox(x - 1.75, y - 1.45, -0.04, x + 1.75, y + 1.45, 0.1, 0.04, '#e2c48c', '#cda46c');
  for (const [dx, dy] of [[-1.4, -1.1], [1.4, -1.1], [-1.4, 1.1], [1.4, 1.1]]) b.rbox(x + dx - 0.1, y + dy - 0.1, 0, x + dx + 0.1, y + dy + 0.1, 1.85, 0.03, C.wood, C.woodDark);
  b.rbox(x - 1.55, y - 1.2, 1.72, x + 1.55, y - 1.0, 1.92, 0.03, C.wood, C.woodDark);
  b.rbox(x - 1.55, y + 1.0, 1.72, x + 1.55, y + 1.2, 1.92, 0.03, C.wood, C.woodDark);
  b.rbox(x - 1.0, y - 2.05, 0, x + 0.6, y - 1.65, 0.12, 0.02, '#d9a66a', C.wood).rbox(x - 0.9, y - 2.0, 0.12, x + 0.5, y - 1.7, 0.24, 0.02, '#e0b070', C.wood);
  b.vary(0.08).color(C.stone).blob(x + 1.2, y - 1.85, 0.15, 0.32, 3, 0.2, 9, 6, 0.7).vary(0);
  crate(b, x - 1.3, y - 1.75, 0, 0.25, 0.3);
  // A striped barrier in front.
  b.rbox(x - 1.25, y - 1.6, 0.45, x + 0.9, y - 1.52, 0.6, 0.02, '#f2c14e');
  for (let k = 0; k < 4; k++) b.box(x - 1.0 + k * 0.55, y - 1.61, 0.45, x - 0.8 + k * 0.55, y - 1.6, 0.6, '#3b3b46');
}
const SHOPS = {voermolen: windmill, bakkerij: bakery, zuivel: dairy, weverij: weaver};

// ---------- Pens ----------
function roundedRect(cx, cy, hw, hd, r, seg = 4) {
  const pts = [];
  for (const [sx, sy, a0] of [[1, -1, -Math.PI / 2], [1, 1, 0], [-1, 1, Math.PI / 2], [-1, -1, Math.PI]]) {
    for (let k = 0; k <= seg; k++) {
      const a = a0 + k / seg * Math.PI / 2;
      pts.push([cx + sx * (hw - r) + Math.cos(a) * r, cy + sy * (hd - r) + Math.sin(a) * r]);
    }
  }
  return pts;
}
function pen(b, kind, open) {
  const [x, y] = spots[kind], [hw, hd] = penSize[kind];
  const floor = kind === 'kip' ? '#e6c98e' : kind === 'koe' ? '#9fd66a' : '#b2de7c';
  b.poly(roundedRect(x, y, hw + 0.05, hd + 0.05, 0.5).map(([px, py]) => [px, py, 0.02]), [0, 0, 1], floor);
  const r = rand(kind.length * 17);
  if (kind === 'kip') for (let k = 0; k < 40; k++) b.color(r() < 0.5 ? '#f2c14e' : '#d8b26a').disc(x + (r() - 0.5) * hw * 1.7, y + (r() - 0.5) * hd * 1.7, 0.026, 0.03, 0.03, 5);
  else for (let k = 0; k < 14; k++) tuft(b, x + (r() - 0.5) * hw * 1.6, y + (r() - 0.5) * hd * 1.4, k + kind.length);
  const c = [[x - hw, y - hd], [x + hw, y - hd], [x + hw, y + hd], [x - hw, y + hd]];
  fence(b, [[x - 0.8, y + hd], c[3], c[0], c[1], c[2], [x + 0.8, y + hd]]);
  if (!open) return;
  if (kind === 'kip') {
    // A little hen house on legs, with a ramp.
    const hx = x - 1.5, hy = y + 1.45;
    for (const [dx, dy] of [[-0.7, -0.5], [0.7, -0.5], [-0.7, 0.5], [0.7, 0.5]]) b.box(hx + dx - 0.05, hy + dy - 0.05, 0, hx + dx + 0.05, hy + dy + 0.05, 0.4, C.woodDark);
    b.rbox(hx - 0.85, hy - 0.62, 0.35, hx + 0.85, hy + 0.62, 1.4, 0.05, '#f2c14e', '#e7b23c');
    gableRoof(b, hx - 0.85, hy - 0.62, hx + 0.85, hy + 0.62, 1.4, 2.05, 'x', C.red, C.redDark, 0.18, 0.1);
    gables(b, hx - 0.85, hy - 0.62, hx + 0.85, hy + 0.62, 1.4, 2.05, 'x', '#f2c14e');
    b.rbox(hx - 0.28, hy - 0.66, 0.45, hx + 0.28, hy - 0.6, 1.05, 0.04, '#3b2a26');
    b.slab([hx - 0.25, hy - 1.35, 0.02], [hx + 0.25, hy - 1.35, 0.02], [hx + 0.25, hy - 0.62, 0.45], [hx - 0.25, hy - 0.62, 0.45], 0.04, C.wood);
  } else {
    const sx = x + hw - 1.25, sy = y + hd - 0.85, wall = kind === 'koe' ? C.red : '#d9c2a2', side = kind === 'koe' ? C.redDark : '#c3a985';
    b.rbox(sx - 1.0, sy - 0.62, 0, sx + 1.0, sy + 0.62, 1.55, 0.05, wall, side);
    gableRoof(b, sx - 1.0, sy - 0.62, sx + 1.0, sy + 0.62, 1.55, 2.3, 'x', C.roof, C.roofSide, 0.2, 0.12);
    gables(b, sx - 1.0, sy - 0.62, sx + 1.0, sy + 0.62, 1.55, 2.3, 'x', wall);
    b.rbox(sx - 0.55, sy - 0.66, 0, sx + 0.55, sy - 0.6, 1.2, 0.04, '#3b2a26');
    // A hay rack.
    b.rbox(sx - 2.4, sy - 0.35, 0.4, sx - 1.4, sy + 0.35, 0.9, 0.04, C.woodLight, C.wood);
    b.color('#f0cf6a').blob(sx - 1.9, sy, 0.92, 0.42, 5, 0.25, 12, 7, 0.55);
  }
  // A water trough at the front.
  b.rbox(x - hw + 0.3, y - hd + 0.35, 0, x - hw + 1.55, y - hd + 0.85, 0.36, 0.04, C.woodDark, '#6b4024');
  b.color('#59bde0').box(x - hw + 0.38, y - hd + 0.43, 0.3, x - hw + 1.47, y - hd + 0.77, 0.37, '#7fd0ea');
}

// ---------- Fields and crops ----------
// Plants are built standing on (0, 0, 0); g is how far they are (0.35 sprout, 0.7 growing, 1 ripe).
function leaf(b, x, y, z, angle, tilt, len, wid, col) {
  b.push(M4.mul(M4.mul(M4.T(x, y, z), M4.Rz(angle)), M4.Ry(tilt)));
  b.color(col).ellipsoid(len * 0.5, 0, 0, len * 0.5, wid, wid * 0.3, 6, 3);
  b.pop();
}
function sprout(b, r) {
  for (let k = 0; k < 3; k++) leaf(b, 0, 0, 0.02, k * 2.1 + r() * 0.5, -0.9, 0.2, 0.06, k % 2 ? '#8fd06a' : '#6fbf55');
}
const CROPS = {
  tarwe(b, g, r) {
    const ripe = g >= 1, h = ripe ? 0.85 : 0.55;
    for (let k = 0; k < 6; k++) {
      const a = k / 6 * TAU + r() * 0.6, d = 0.05 + r() * 0.07, x = Math.cos(a) * d, y = Math.sin(a) * d, hh = h * (0.8 + r() * 0.35);
      b.color(ripe ? '#d8b04c' : '#8fbf5a').cylinder(x, y, 0, hh, 0.02, 0.014, 5);
      b.color(ripe ? (k % 2 ? '#f3c74f' : '#e8b843') : '#b9d878').ellipsoid(x, y, hh + 0.09, 0.05, 0.05, 0.15, 5, 3);
    }
    leaf(b, 0, 0, 0.05, r() * TAU, -0.6, 0.3, 0.04, '#8fbf5a');
  },
  mais(b, g, r) {
    const ripe = g >= 1, h = ripe ? 1.45 : 0.95;
    b.color('#6aaa45').cylinder(0, 0, 0, h, 0.045, 0.03, 6);
    for (let k = 0; k < 4; k++) leaf(b, 0, 0, h * (0.25 + k * 0.17), k * 2.4 + r(), -0.5 - r() * 0.3, 0.55, 0.07, k % 2 ? '#5fa743' : '#78c45a');
    if (ripe) {
      for (const [a, z] of [[0.6, 0.65], [3.6, 0.85]]) {
        b.at(Math.cos(a) * 0.08, Math.sin(a) * 0.08, z, a).push(M4.Ry(0.5));
        b.color('#f6cf4a').ellipsoid(0, 0, 0.12, 0.07, 0.07, 0.17, 7, 4);
        b.color('#8fc760').ellipsoid(-0.02, 0, 0.06, 0.08, 0.08, 0.12, 7, 3);
        b.pop().pop();
      }
      for (let k = 0; k < 3; k++) leaf(b, 0, 0, h, k * 2.1, -1.2, 0.16, 0.03, '#d9b04a');
    }
  },
  wortel(b, g, r) {
    const ripe = g >= 1;
    for (let k = 0; k < 5; k++) leaf(b, 0, 0, 0.02, k / 5 * TAU + r() * 0.4, -1.15 + r() * 0.2, ripe ? 0.42 : 0.3, 0.06, k % 2 ? '#5fae4a' : '#7cc65a');
    if (ripe) b.cylinder(0, 0, -0.18, 0.07, 0, 0.1, 10, '#f08a3c', '#f39a4c');
  },
  aardbei(b, g, r) {
    const ripe = g >= 1;
    for (let k = 0; k < 5; k++) leaf(b, 0, 0, 0.03, k / 5 * TAU + r() * 0.3, -0.35, 0.25, 0.1, k % 2 ? '#4f9a3e' : '#5fae4a');
    const n = ripe ? 4 : 2;
    for (let k = 0; k < n; k++) {
      const a = k / n * TAU + 0.4, x = Math.cos(a) * 0.17, y = Math.sin(a) * 0.17;
      if (ripe) {
        b.color('#e8344a').ellipsoid(x, y, 0.1, 0.07, 0.07, 0.09, 6, 4);
        b.color('#5fae4a').cone(x, y, 0.17, 0.2, 0.05, 5);
      } else b.color('#ffffff').sphere(x, y, 0.18, 0.045, 6, 4).color('#f6c445').sphere(x, y, 0.21, 0.02, 5, 3);
    }
  },
  pompoen(b, g, r) {
    const ripe = g >= 1;
    for (let k = 0; k < 4; k++) leaf(b, 0, 0, 0.02, k / 4 * TAU + 0.4 + r() * 0.3, -0.15, 0.5, 0.18, k % 2 ? '#4f9a3e' : '#62b04a');
    const s = ripe ? 1 : 0.55;
    b.lathe(0.05, -0.05, [[0, 0.02], [0.22 * s, 0.03], [0.34 * s, 0.17 * s], [0.3 * s, 0.33 * s], [0.12 * s, 0.4 * s], [0, 0.38 * s]], 18,
      {ribs: 8, depth: 0.12, paint: () => (ripe ? '#f08a3c' : '#b9c25a')});
    b.color('#6b8a3a').cylinder(0.05, -0.05, 0.36 * s, 0.36 * s + 0.12, 0.035, 0.025, 6);
  },
  kattenkruid(b, g, r) {
    const ripe = g >= 1, h = ripe ? 0.75 : 0.5;
    for (let k = 0; k < 3; k++) {
      const a = k / 3 * TAU + r() * 0.4, x = Math.cos(a) * 0.06, y = Math.sin(a) * 0.06, hh = h * (0.8 + r() * 0.3);
      b.color('#6fae5a').cylinder(x, y, 0, hh, 0.02, 0.014, 5);
      for (let j = 1; j < 4; j++) leaf(b, x, y, hh * j / 4, a + j * 1.7, -0.5, 0.17, 0.06, '#8fcf7a');
      if (ripe) for (let j = 0; j < 4; j++) b.color(j % 2 ? '#b58ad8' : '#c9a6e8').sphere(x, y, hh + j * 0.05, 0.05 - j * 0.008, 5, 3);
    }
  }
};
export const plotCentre = i => [plotSpot(i)[0] + PLOT / 2, plotSpot(i)[1] + PLOT / 2];
function plotMesh(b, i, plot, stage) {
  const [x0, y0] = plotSpot(i), x1 = x0 + PLOT, y1 = y0 + PLOT, wet = !!plot.crop;
  b.rbox(x0, y0, -0.06, x1, y1, 0.16, 0.08, wet ? C.soilWet : C.soil, C.soilSide);
  for (let k = 0; k < 4; k++) {
    const yy = y0 + PLOT * (k + 0.5) / 4;
    b.push(M4.mul(M4.T(x0 + 0.16, yy, 0.12), M4.Ry(Math.PI / 2)));
    b.cylinder(0, 0, 0, PLOT - 0.32, 0.17, 0.17, 10, wet ? C.ridgeWet : C.ridge, wet ? C.ridgeWet : C.ridge, {bottom: true});
    b.pop();
  }
  if (!plot.crop) return;
  const r = rand(i * 97 + 13), make = CROPS[plot.crop];
  b.wind(stage >= 0.5 ? 1.1 : 0.5, 0.25);
  if (plot.crop === 'pompoen' && stage >= 0.5) {
    for (const [fx, fy] of [[0.27, 0.27], [0.73, 0.27], [0.27, 0.73], [0.73, 0.73]]) {
      b.at(x0 + PLOT * fx, y0 + PLOT * fy, 0.24, r() * TAU, 1.25);
      make(b, stage, r);
      b.pop();
    }
  } else {
    for (let k = 0; k < 4; k++) for (let c = 0; c < 3; c++) {
      b.at(x0 + PLOT * (c + 0.5) / 3 + (r() - 0.5) * 0.08, y0 + PLOT * (k + 0.5) / 4, 0.27, r() * TAU, 1.2);
      if (stage < 0.5) sprout(b, r); else make(b, stage, r);
      b.pop();
    }
  }
  b.wind(0);
}
function forSale(b, i) {
  const [x0, y0] = plotSpot(i), cx = x0 + PLOT / 2, cy = y0 + PLOT / 2;
  b.rbox(x0 + 0.1, y0 + 0.1, -0.02, x0 + PLOT - 0.1, y0 + PLOT - 0.1, 0.06, 0.05, '#a7d97a', '#86bf5e');
  for (const [dx, dy] of [[0.15, 0.15], [PLOT - 0.15, 0.15], [PLOT - 0.15, PLOT - 0.15], [0.15, PLOT - 0.15]]) b.color(C.wood).cylinder(x0 + dx, y0 + dy, 0, 0.32, 0.04, 0.035, 6);
  b.rbox(cx - 0.05, cy - 0.05, 0, cx + 0.05, cy + 0.05, 1.1, 0.02, C.woodDark);
  b.rbox(cx - 0.58, cy - 0.09, 0.62, cx + 0.58, cy - 0.03, 1.15, 0.03, C.white, '#e8dcc8');
}

// ---------- Animals (one mesh each, moved as a whole) ----------
function chicken(b) {
  b.color('#fffaf2').ellipsoid(0, 0, 0.34, 0.3, 0.24, 0.25, 14, 9);
  b.at(-0.27, 0, 0.47, 0).push(M4.Ry(-0.5)).color('#fffaf2').ellipsoid(0, 0, 0, 0.09, 0.12, 0.17, 10, 6).pop().pop();
  for (const s of [-1, 1]) b.color('#f1e6d4').ellipsoid(-0.02, s * 0.215, 0.36, 0.17, 0.05, 0.11, 10, 6);
  b.color('#fffaf2').sphere(0.25, 0, 0.6, 0.15, 12, 8);
  for (const [dx, r] of [[0.2, 0.045], [0.26, 0.055], [0.32, 0.045]]) b.color('#e8495a').sphere(dx, 0, 0.76, r, 7, 5);
  b.push(M4.mul(M4.T(0.37, 0, 0.6), M4.Ry(Math.PI / 2))).cone(0, 0, 0, 0.13, 0.05, 6, '#f4a94a').pop();
  b.color('#e8495a').ellipsoid(0.34, 0, 0.5, 0.03, 0.025, 0.05, 6, 4);
  for (const s of [-1, 1]) b.color('#2b1d1a').sphere(0.34, s * 0.075, 0.65, 0.024, 6, 4);
  for (const s of [-1, 1]) {
    b.color('#f4a94a').cylinder(0, s * 0.08, 0, 0.14, 0.02, 0.02, 5);
    b.ellipsoid(0.05, s * 0.08, 0.01, 0.07, 0.04, 0.012, 6, 3);
  }
}
const spots3 = (ux, uy, uz) => {
  const n = Math.sin(ux * 4.1 + 1.3) * Math.sin(uy * 3.3 + 0.4) + Math.sin(uz * 5.2 - ux * 2.1) * 0.45;
  return n > 0.42 ? '#3b3b46' : '#fbfbff';
};
function cow(b) {
  for (const [lx, ly] of [[-0.38, -0.16], [-0.38, 0.16], [0.3, -0.16], [0.3, 0.16]]) {
    b.cylinder(lx, ly, 0.1, 0.55, 0.075, 0.085, 8, '#fbfbff');
    b.cylinder(lx, ly, 0, 0.1, 0.08, 0.075, 8, '#5a4a45', '#5a4a45', {bottom: true});
  }
  b.ellipsoid(-0.05, 0, 0.72, 0.62, 0.34, 0.31, 18, 11, {paint: spots3});
  b.color('#f5b5c0').ellipsoid(-0.22, 0, 0.44, 0.13, 0.13, 0.08, 8, 5);
  b.color('#fbfbff').ellipsoid(0.62, 0, 0.98, 0.22, 0.19, 0.21, 12, 8);
  b.color('#f5b5c0').ellipsoid(0.82, 0, 0.9, 0.13, 0.16, 0.12, 12, 8);
  for (const s of [-1, 1]) {
    b.color('#c97f8c').sphere(0.94, s * 0.06, 0.92, 0.025, 6, 4);
    b.color('#2b1d1a').sphere(0.74, s * 0.13, 1.06, 0.03, 6, 4);
    b.color('#fbfbff').ellipsoid(0.56, s * 0.25, 1.08, 0.06, 0.13, 0.045, 8, 5);
    b.color('#e8d9b0').cylinder(0.6, s * 0.12, 1.15, 1.32, 0.04, 0.012, 6);
  }
  b.color('#fbfbff').tube([[-0.66, 0, 0.88], [-0.72, 0, 0.7], [-0.7, 0, 0.5]], 0.025, 6);
  b.color('#3b3b46').ellipsoid(-0.7, 0, 0.46, 0.045, 0.045, 0.07, 6, 4);
}
function sheep(b) {
  for (const [lx, ly] of [[-0.3, -0.13], [-0.3, 0.13], [0.22, -0.13], [0.22, 0.13]]) b.cylinder(lx, ly, 0, 0.42, 0.05, 0.05, 6, '#4a3c3a', '#4a3c3a');
  b.vary(0.05);
  for (const [dx, dy, dz, r] of [[-0.25, 0, 0.6, 0.33], [0.12, 0, 0.62, 0.33], [-0.05, 0.19, 0.74, 0.27], [-0.05, -0.19, 0.74, 0.27], [-0.06, 0, 0.86, 0.27],
    [-0.36, 0.15, 0.7, 0.22], [-0.36, -0.15, 0.7, 0.22], [0.2, 0.17, 0.72, 0.22], [0.2, -0.17, 0.72, 0.22], [-0.45, 0, 0.62, 0.22]]) b.color('#fffdf8').sphere(dx, dy, dz, r, 12, 8);
  b.vary(0);
  b.color('#4a3c3a').ellipsoid(0.48, 0, 0.66, 0.18, 0.14, 0.15, 12, 8);
  b.color('#fffdf8').sphere(0.44, 0, 0.8, 0.12, 10, 6);
  for (const s of [-1, 1]) {
    b.color('#4a3c3a').ellipsoid(0.42, s * 0.19, 0.72, 0.05, 0.11, 0.035, 8, 4);
    b.color('#ffffff').sphere(0.6, s * 0.07, 0.72, 0.03, 6, 4).color('#1d1416').sphere(0.625, s * 0.07, 0.72, 0.016, 5, 3);
  }
}
function duck(b) {
  b.color('#fffaf2').ellipsoid(0, 0, 0.12, 0.2, 0.13, 0.11, 12, 7);
  b.ellipsoid(-0.17, 0, 0.18, 0.06, 0.07, 0.06, 8, 5);
  b.sphere(0.14, 0, 0.29, 0.09, 10, 6);
  b.push(M4.mul(M4.T(0.21, 0, 0.27), M4.Ry(Math.PI / 2))).cylinder(0, 0, 0, 0.08, 0.035, 0.02, 6, '#f4a94a').pop();
  for (const s of [-1, 1]) b.color('#2b1d1a').sphere(0.19, s * 0.05, 0.31, 0.015, 5, 3);
}
function boat(b) {
  b.ellipsoid(0, 0, 0.5, 1.6, 0.6, 0.55, 18, 6, {from: -Math.PI / 2, to: 0, paint: (ux, uy, uz) => (uz > -0.35 ? '#e0533f' : '#fff7ea')});
  b.color('#e0b077').disc(0, 0, 0.48, 1.5, 0.52, 20);
  b.color('#8b5a3c').cylinder(0.1, 0, 0.45, 3.0, 0.06, 0.05, 8);
  for (const side of [0.01, -0.01]) {
    b.poly([[0.22, side, 0.85], [0.22, side, 2.85], [1.4, side, 0.85]], [0, Math.sign(side), 0], '#fffbf4');
    b.poly([[-0.05, side, 0.95], [-0.05, side, 2.35], [-1.05, side, 0.95]], [0, Math.sign(side), 0], '#f3a2b4');
    b.poly([[0.1, side, 3.0], [0.1, side, 2.75], [-0.45, side, 2.88]], [0, Math.sign(side), 0], '#e8495a');
  }
  b.color('#f4a94a').ellipsoid(-1.0, 0, 0.75, 0.2, 0.18, 0.24, 10, 7).sphere(-0.95, 0, 1.05, 0.17, 10, 7);
  for (const s of [-1, 1]) b.cone(-0.95, s * 0.09, 1.15, 1.35, 0.07, 5, '#f4a94a');
}
let shapes = null;
// Meshes for things that move; built once.
export function movingMeshes() {
  if (shapes) return shapes;
  const make = fn => { const b = builder(); fn(b); return b.data; };
  shapes = {kip: make(chicken), koe: make(cow), schaap: make(sheep), duck: make(duck), boat: make(boat), blades: bladesMesh()};
  return shapes;
}

// ---------- The still parts of the farm ----------
// Each part has an id, a key that changes when it should be built again, a tag for taps and an anchor point.
export function parts(state, t) {
  const doom = isDoom(), winter = isWinter(), casino = isCasino(), list = [];
  const make = fn => () => { const b = builder(); fn(b); return b.data; };
  list.push({id: 'island', key: 'eiland', tag: null, build: make(b => { island(b); paths(b); pond(b); })});
  list.push({id: 'decor', key: 'decor' + doom + winter + casino, tag: 'decor', build: make(b => decor(b, doom, winter, casino))});
  list.push({id: 'house', key: 'huis', tag: 'house', anchor: [spots.house[0], spots.house[1], 2.2], build: make(b => house(b, ...spots.house))});
  list.push({id: 'barn', key: 'schuur', tag: 'barn', anchor: [spots.barn[0], spots.barn[1], 2.6], build: make(b => barn(b, ...spots.barn))});
  list.push({id: 'board', key: 'bord', tag: 'board', anchor: [spots.board[0], spots.board[1], 1.4], build: make(b => board(b, ...spots.board))});
  for (const id of Object.keys(R.workshops)) {
    const ready = !!state.shops[id];
    list.push({id: 'shop:' + id, key: ready ? 'open' : 'bouw', tag: 'shop:' + id, anchor: [spots[id][0], spots[id][1], 1.6],
      build: make(b => (ready ? SHOPS[id] : site)(b, ...spots[id]))});
  }
  for (const kind of Object.keys(R.animals)) {
    const ready = !!state.pens[kind];
    list.push({id: 'pen:' + kind, key: ready ? 'open' : 'dicht', tag: 'pen:' + kind, anchor: [spots[kind][0], spots[kind][1], 0.4], build: make(b => pen(b, kind, ready))});
  }
  state.plots.forEach((plot, i) => {
    const stage = stageOf(plot, t);
    list.push({id: 'plot:' + i, key: (plot.crop || '-') + stage, tag: 'plot:' + i, anchor: [...plotCentre(i), 0.3], build: make(b => plotMesh(b, i, plot, stage))});
  });
  if (state.plots.length < R.MAX_PLOTS) {
    const i = state.plots.length;
    list.push({id: 'buyplot', key: 'koop' + i, tag: 'buyplot', anchor: [...plotCentre(i), 0.3], build: make(b => forSale(b, i))});
  }
  return list;
}

// ---------- What moves: animals, sails, the boat, ducks, and what floats above things ----------
const animalScale = {kip: 1.55, koe: 1.4, schaap: 1.45};
const FLUTTER = [[-7.8, -12.4], [-4.6, -1.4], [7.2, 9.6], [-16.2, 9.2], [3.2, 9.8], [-3.5, -6.5], [-12.5, -5.5], [14.6, 6.2]];
const WINGS = ['#f3a2b4', '#f6d65a', '#a387c4', '#7cc6e0', '#fffbf4', '#f4a94a', '#8cc07a'];
export const MILL_PIVOT = [spots.voermolen[0], spots.voermolen[1] - 1.55, 3.55];

// time: real milliseconds for animation; t: the farm clock for the rules.
export function live(state, t, time, night = 0) {
  const instances = [], blobs = [], sprites = [], cards = [];
  // Ripe fields sparkle.
  state.plots.forEach((plot, i) => {
    if (plot.crop && plot.ready <= t) sprites.push({kind: 'sparkle', at: [...plotCentre(i), 1.2], phase: i});
  });
  if (state.plots.length < R.MAX_PLOTS) sprites.push({kind: 'price', amount: R.plotPrice(state), at: [...plotCentre(state.plots.length), 1.35], tag: 'buyplot'});
  // Workshops: sails, smoke, what is done and how far the work is.
  for (const [id, info] of Object.entries(R.workshops)) {
    const [x, y] = spots[id], jobs = state.shops[id], tag = 'shop:' + id, top = id === 'voermolen' ? 5.9 : 4.1;
    if (id === 'voermolen') {
      const turn = jobs?.some(job => job.done > t) ? time / 500 : time / 4200;
      if (jobs) instances.push({mesh: 'blades', model: M4.mul(M4.T(...MILL_PIVOT), M4.Ry(turn)), tag, pick: {at: MILL_PIVOT, r: 1.6}});
    }
    if (!jobs) { sprites.push({kind: 'lock', level: info.level, at: [x, y, 2.4], tag}); continue; }
    const working = jobs.some(job => job.done > t), done = jobs.filter(job => job.done <= t);
    if (id === 'bakkerij' && working) sprites.push({kind: 'smoke', at: [x + 1.09, y + 0.39, 4.3]});
    if (done.length) sprites.push({kind: 'bubble', item: done[0].r, count: done.length, at: [x, y, top], tag, ready: true});
    else if (working) {
      const job = jobs.find(j => j.done > t), total = R.recipes[job.r].minutes * MIN;
      sprites.push({kind: 'progress', item: job.r, left: (job.done - t) / total, at: [x, y, top], tag});
    }
  }
  // Animals: each wanders round its own spot; a hungry one stands and waits.
  for (const [kind, info] of Object.entries(R.animals)) {
    const pen = state.pens[kind];
    if (!pen) { sprites.push({kind: 'lock', level: info.level, at: [spots[kind][0], spots[kind][1], 1.3], tag: 'pen:' + kind}); continue; }
    const [x, y] = spots[kind], [hw, hd] = penSize[kind], sc = animalScale[kind];
    pen.forEach((animal, i) => {
      const col = i % 3, row = Math.floor(i / 3);
      const homeX = x - hw * 0.55 + col * hw * 0.55, homeY = y - hd * 0.55 + row * hd * 0.48;
      const moving = animal.fed && animal.ready > t, phase = i * 1.7 + (kind === 'koe' ? 3 : kind === 'schaap' ? 5 : 0);
      const wander = moving ? 0.4 : 0;
      const ax = homeX + Math.sin(time / 2300 + phase) * wander, ay = homeY + Math.cos(time / 3100 + phase) * wander * 0.7;
      const angle = moving ? Math.atan2(-Math.sin(time / 3100 + phase) * 0.7 * wander, Math.cos(time / 2300 + phase) * wander) : -Math.PI * 0.4 + (col - 1) * 0.3;
      const hop = kind === 'kip' && moving ? Math.abs(Math.sin(time / 170 + phase)) * 0.05 : kind === 'schaap' && moving ? Math.abs(Math.sin(time / 260 + phase)) * 0.04 : 0;
      const breathe = 1 + Math.sin(time / 650 + phase) * 0.025;
      let model = M4.mul(M4.place(ax, ay, hop, angle), M4.S(sc, sc, sc * breathe));
      // Hens peck at the ground now and then, cows chew.
      if (kind === 'kip' && !moving) model = M4.mul(model, M4.Ry(Math.max(0, Math.sin(time / 300 + phase * 3)) * 0.45));
      if (kind === 'kip' && moving) model = M4.mul(model, M4.Ry(Math.max(0, Math.sin(time / 420 + phase * 2) - 0.6) * 1.2));
      const tag = 'animal:' + kind + ':' + i;
      const height = (kind === 'koe' ? 1.3 : kind === 'schaap' ? 1.05 : 0.95) * sc + 0.25;
      instances.push({mesh: kind, model, tag, pick: {at: [ax, ay, height * 0.4], r: (kind === 'koe' ? 0.75 : 0.55) * sc}});
      blobs.push({x: ax, y: ay, rx: (kind === 'koe' ? 0.75 : 0.42) * sc, ry: (kind === 'koe' ? 0.42 : 0.36) * sc, angle, alpha: 0.3});
      if (!animal.fed) sprites.push({kind: 'bubble', item: info.food, at: [ax, ay, height], tag, hungry: true});
      else if (animal.ready <= t) sprites.push({kind: 'bubble', item: info.product, at: [ax, ay, height], tag, ready: true});
    });
  }
  // The sailboat goes round the island in about three minutes; two ducks swim in the pond.
  const lap = time / 28000 + 0.6, bx = Math.cos(lap) * 23.5, by = Math.sin(lap) * 20;
  const heading = Math.atan2(Math.cos(lap) * 20, -Math.sin(lap) * 23.5), sway = Math.sin(time / 650) * 0.05;
  instances.push({mesh: 'boat', model: M4.mul(M4.place(bx, by, SEA - 0.3 + sway, heading, 1.15), M4.Rx(Math.sin(time / 900) * 0.05)), tag: 'boat', pick: {at: [bx, by, 0.5], r: 2.2}});
  for (let k = 0; k < 2; k++) {
    const a = time / (7000 + k * 2300) + k * 2.6, [px, py] = spots.pond;
    const dx = Math.cos(a) * (1.05 - k * 0.3), dy = Math.sin(a) * (0.62 - k * 0.15);
    instances.push({mesh: 'duck', model: M4.place(px + 0.2 + dx, py + 0.1 + dy, 0.02 + Math.sin(time / 500 + k) * 0.01, a + Math.PI / 2, 1.3), tag: 'decor'});
  }
  // Butterflies by day and fireflies at night (not in the snow); smoke from the farmhouse chimney.
  if (!isWinter()) FLUTTER.forEach(([cx, cy], i) => {
    const a = time / (1900 + i * 260) + i * 2.3;
    sprites.push({kind: night > 0.3 ? 'firefly' : 'butterfly', phase: i, color: WINGS[i % WINGS.length],
      at: [cx + Math.cos(a) * 1.7, cy + Math.sin(a * 1.3) * 1.3, 1.2 + Math.sin(a * 2.3) * 0.45]});
  });
  sprites.push({kind: 'smoke', at: [spots.house[0] + 1.08, spots.house[1] + 0.62, 4.75], soft: true});
  // Customers wait in front of the order board.
  const [ox, oy] = spots.board;
  state.orders.filter(order => order.lines).slice(0, 3).forEach((order, i) => {
    const bob = Math.abs(Math.sin(time / 420 + i)) * 0.06;
    const at = [ox - 1.4 + i * 1.25, oy - 1.5 - (i % 2) * 0.45, bob];
    cards.push({skin: order.customer, at, size: 1.25, tag: 'board', flip: i % 2 === 1});
    blobs.push({x: at[0], y: at[1], rx: 0.42, ry: 0.3, alpha: 0.3});
  });
  const ready = R.summary(state, t).deliverable;
  if (ready) sprites.push({kind: 'badge', count: ready, at: [ox + 1.5, oy, 3.25], tag: 'board'});
  if (R.stock(state) >= R.capacity(state) * 0.9) sprites.push({kind: 'full', at: [spots.barn[0], spots.barn[1], 5.6], tag: 'barn'});
  if (isDoom()) {
    BRAZIERS.forEach(([x, y], i) => sprites.push({kind: 'greenfire', at: [x, y, 1.05], phase: i}));
    sprites.push({kind: 'greenfire', at: [KEEP[0] - 0.4 * KEEP_SIZE, KEEP[1] + 0.4 * KEEP_SIZE, 8.5 * KEEP_SIZE], phase: 7, big: true});
  }
  return {instances, blobs, sprites, cards};
}
