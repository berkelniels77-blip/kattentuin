// Kattenhoeve in 3D: builds the island, buildings, fields and animals from the farm state.
// Pure geometry: the faces go to scene3d.mjs, and every tappable thing carries a tag that farm.mjs understands.
import * as R from './rules.mjs';
import {box, roof, cylinder, cone, ball, blob, flat, ellipse, face, place, spinY} from './scene3d.mjs';
import {isDoom} from '../season.mjs';

const MIN = 60000;
// The colours of the farm, warm and saturated, with the cacao ink of Katten Tuin as outline.
const C = {
  grass: '#8fcf5f', grass2: '#7fc254', grassDark: '#6aae45', cliff: '#b98552', cliff2: '#9c6a3e',
  water: '#59bde0', waterLight: '#9fe0f0', sand: '#f1d9a0', path: '#e2bf86', pathEdge: '#cda46c',
  soil: '#9a6238', soilDark: '#7d4c2a', soilWet: '#6e4024', wood: '#c58b52', woodDark: '#8e5b33',
  red: '#e0533f', redDark: '#b53a2c', white: '#fff6e8', roofBrown: '#7b4a35', cream: '#f6e3bf',
  leaf: '#5fae4a', leaf2: '#4f9a3e', leaf3: '#7cc65a', trunk: '#8a5a36', stone: '#c9c2b6', stone2: '#aaa298',
  glass: '#bfe6f2', glow: '#ffd77a'
};
export const colors = C;

// ---------- Layout (world units, about one metre each; x east, y north) ----------
export const PLOT = 2.2, STEP = 2.6;
// Three rows of plots; every new column of fields is added on the west side.
const FIELD_X = -2.9, FIELD_Y = -9.9, FIELD_ROWS = 3;
export function plotSpot(i) {
  const col = Math.floor(i / FIELD_ROWS), row = i % FIELD_ROWS;
  return [FIELD_X - col * STEP, FIELD_Y + row * STEP];
}
// Everything you use from level 1 (barn, fields, chickens, feed mill, board) lies on one strip
// that runs from the top to the bottom of a phone screen at the starting camera.
export const spots = {
  barn: [-9.6, 4.7],
  house: [15.2, 4.4],
  board: [5.2, -9.6],
  voermolen: [-1.46, 4.8],
  bakkerij: [-2.4, 9.4],
  zuivel: [4.5, 6.6],
  weverij: [10.5, 6.0],
  kip: [3.4, -1.5],
  koe: [11.0, -2.6],
  schaap: [12.0, -9.0],
  pond: [-14.6, 0.2]
};
// Pen sizes: half width and half depth of the fenced yard. The gate is in the north fence, by the road.
export const penSize = {kip: [2.7, 2.4], koe: [3.6, 3.2], schaap: [3.0, 2.4]};
export const camHome = {x: -2, y: -2};
export const bounds = {x0: -17, x1: 17, y0: -14, y1: 13};

// A small seeded random, so trees and flowers stay where they are.
function rand(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------- Ground: the island, water, paths ----------
function islandOutline() {
  const rnd = rand(7), pts = [];
  const rx = 18.2, ry = 15.2, n = 40;
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2;
    // A rounded rectangle with a few soft bumps.
    const c = Math.cos(a), s = Math.sin(a);
    const k = 1 / Math.pow(Math.pow(Math.abs(c), 4) + Math.pow(Math.abs(s), 4), 0.25);
    const wob = 1 + (rnd() - 0.5) * 0.06 + Math.sin(a * 3 + 1) * 0.025;
    pts.push([c * rx * k * wob, s * ry * k * wob]);
  }
  return pts;
}
export const OUTLINE = islandOutline();
const WAVES = OUTLINE.filter((_, i) => i % 3 === 0).map(([x, y]) => [x * 1.1, y * 1.11, -1.06]);

function ground(night) {
  const out = [];
  // Water far beyond the island, and a light ring of shallow water and sand around it.
  // Doemsdag: calm sea-green water.
  const doom = isDoom();
  out.push(flat([[-80, -80], [80, -80], [80, 80], [-80, 80]], -1.1, doom ? '#4fb3a0' : C.water, {line: false}));
  out.push(flat(OUTLINE.map(([x, y]) => [x * 1.13, y * 1.15]), -1.08, doom ? '#a8e6cf' : C.waterLight, {line: false}));
  out.push(flat(OUTLINE.map(([x, y]) => [x * 1.05, y * 1.06]), -0.85, C.sand, {line: false}));
  // The cliff: one face per outline edge, from the beach up to the grass.
  const low = -0.85;
  for (let i = 0; i < OUTLINE.length; i++) {
    const [ax, ay] = OUTLINE[i], [bx, by] = OUTLINE[(i + 1) % OUTLINE.length];
    out.push(face([[ax, ay, low], [bx, by, low], [bx, by, 0], [ax, ay, 0]], i % 2 ? C.cliff : C.cliff2, [0, 0, -0.4]));
  }
  out.push(flat(OUTLINE, 0, C.grass));
  // Lighter and darker grass patches give the meadow some life.
  const rnd = rand(11);
  for (let i = 0; i < 22; i++) {
    const x = (rnd() - 0.5) * 30, y = (rnd() - 0.5) * 24;
    out.push(ellipse(x, y, 1.2 + rnd() * 2.2, 0.8 + rnd() * 1.4, 0.005, rnd() > 0.5 ? C.grass2 : '#9ad66a', 9, {line: false}));
  }
  // Dirt paths: from the house to the board, past the fields, to the barn and the workshops.
  const path = (pts, w) => {
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, ay] = pts[i], [bx, by] = pts[i + 1];
      const l = Math.hypot(bx - ax, by - ay) || 1, nx = -(by - ay) / l * w, ny = (bx - ax) / l * w;
      out.push(flat([[ax + nx, ay + ny], [ax - nx, ay - ny], [bx - nx, by - ny], [bx + nx, by + ny]], 0.012, C.path, {line: false}));
      out.push(ellipse(bx, by, w, w, 0.013, C.path, 10, {line: false}));
    }
    out.push(ellipse(pts[0][0], pts[0][1], w, w, 0.013, C.path, 10, {line: false}));
  };
  path([[-12.6, 1.6], [15.8, 1.6]], 0.85);
  path([[0.0, 1.6], [0.0, -11.2], [8.6, -11.2]], 0.75);
  path([[-2.4, 7.0], [-4.6, 7.0], [-4.6, 1.6]], 0.55);
  path([[-1.46, 1.6], [-1.46, 3.3]], 0.6);
  path([[4.5, 1.6], [4.5, 5.0]], 0.6);
  path([[10.5, 1.6], [10.5, 4.3]], 0.6);
  path([[6.75, 1.6], [6.75, -6.2], [12.0, -6.2]], 0.38);
  // Stepping stones shaped like paw prints by the pond.
  for (const [x, y] of [[-12.4, -1.6], [-11.6, -0.9]]) {
    out.push(ellipse(x, y, 0.32, 0.26, 0.02, C.stone));
    for (let k = 0; k < 3; k++) out.push(ellipse(x - 0.28 + k * 0.28, y + 0.36, 0.11, 0.11, 0.02, C.stone, 7));
  }
  // The pond, with a stone rim and two lily pads.
  const [px, py] = spots.pond;
  out.push(ellipse(px, py, 2.2, 1.5, 0.02, C.stone2, 16));
  out.push(ellipse(px, py, 1.9, 1.25, 0.03, '#4fb0d6', 16));
  out.push(ellipse(px + 0.3, py + 0.2, 1.1, 0.62, 0.035, '#76c9e6', 12, {line: false}));
  out.push(ellipse(px - 0.8, py - 0.35, 0.34, 0.27, 0.04, C.leaf));
  out.push(ellipse(px + 1.0, py - 0.45, 0.28, 0.22, 0.04, C.leaf3));
  if (night > 0.4) out.push(ellipse(px + 0.5, py + 0.5, 0.5, 0.3, 0.045, '#fff6c8', 10, {line: false, alpha: 0.4}));
  return out;
}
const shadow = (x, y, rx, ry) => ellipse(x + 0.25, y + 0.3, rx, ry, 0.02, '#2d4a1c', 12, {line: false, alpha: 0.2});

// ---------- Decor ----------
function tree(x, y, size, seed) {
  const r = rand(seed), s = size;
  const faces = [...cylinder(x, y, 0, 1.3 * s, 0.22 * s, 5, C.trunk)];
  const greens = [C.leaf, C.leaf2, C.leaf3];
  faces.push(...ball(x, y, 1.9 * s, 1.05 * s, greens[seed % 3], 6, 4));
  faces.push(...ball(x + 0.5 * s, y - 0.3 * s, 1.55 * s, 0.7 * s, greens[(seed + 1) % 3], 5, 3));
  faces.push(...ball(x - 0.35 * s, y + 0.25 * s, 2.55 * s, 0.6 * s, greens[(seed + 2) % 3], 5, 3));
  if (r() > 0.55) for (let k = 0; k < 4; k++) {
    const a = r() * Math.PI * 2;
    faces.push(...ball(x + Math.cos(a) * 0.8 * s, y + Math.sin(a) * 0.8 * s - 0.3, 1.7 * s + r() * 0.7, 0.14 * s, '#e8495a', 4, 2));
  }
  return {at: [x, y, 1.2 * s], faces, shadow: shadow(x, y, 1.2 * s, 0.9 * s)};
}
function pine(x, y, size) {
  const s = size;
  return {at: [x, y, 1.2 * s], shadow: shadow(x, y, 0.9 * s, 0.7 * s), faces: [
    ...cylinder(x, y, 0, 0.6 * s, 0.18 * s, 5, C.trunk),
    ...cone(x, y, 0.5 * s, 2.0 * s, 1.0 * s, 6, C.leaf2),
    ...cone(x, y, 1.3 * s, 2.8 * s, 0.75 * s, 6, C.leaf),
    ...cone(x, y, 2.1 * s, 3.4 * s, 0.45 * s, 6, C.leaf3)
  ]};
}
function bush(x, y, color = C.leaf, flowers) {
  const faces = [...ball(x, y, 0.35, 0.55, color, 6, 3, 0.75), ...ball(x + 0.45, y + 0.1, 0.3, 0.42, C.leaf3, 5, 3, 0.75)];
  if (flowers) for (let k = 0; k < 4; k++) faces.push(...ball(x - 0.3 + k * 0.25, y - 0.32, 0.55, 0.09, flowers, 4, 2));
  return {at: [x, y, 0.3], faces, shadow: shadow(x, y, 0.75, 0.5)};
}
function hayBale(x, y) {
  return {at: [x, y, 0.4], shadow: shadow(x, y, 0.8, 0.6), faces: [
    ...cylinder(x, y, 0, 0.8, 0.55, 7, '#f0cf6a', '#e7bd4f'),
    ...cylinder(x + 0.9, y + 0.4, 0, 0.6, 0.42, 7, '#f2d57a', '#e4bd52')
  ]};
}
function rock(x, y, s) {
  return {at: [x, y, 0.2], faces: ball(x, y, 0.1, 0.5 * s, C.stone, 5, 3, 0.6)};
}
function flowers(x, y, seed) {
  const r = rand(seed), faces = [];
  const tones = ['#ffffff', '#ffd84a', '#f59fc0', '#b58ad8'];
  for (let k = 0; k < 6; k++) {
    const fx = x + (r() - 0.5) * 1.6, fy = y + (r() - 0.5) * 1.1;
    faces.push(...cylinder(fx, fy, 0, 0.25, 0.03, 3, C.leaf2));
    faces.push(...ball(fx, fy, 0.3, 0.11, tones[Math.floor(r() * tones.length)], 4, 2));
  }
  return {at: [x, y, 0.2], faces};
}
function fenceRun(points, height = 0.75) {
  if (!points.length) return [];
  // A fence along a line, split into short pieces so the painter's sort stays right.
  const out = [];
  for (let i = 0; i < points.length - 1; i++) {
    const [ax, ay] = points[i], [bx, by] = points[i + 1];
    const l = Math.hypot(bx - ax, by - ay), n = Math.max(1, Math.round(l / 1.1));
    for (let k = 0; k < n; k++) {
      const x0 = ax + (bx - ax) * k / n, y0 = ay + (by - ay) * k / n;
      const x1 = ax + (bx - ax) * (k + 1) / n, y1 = ay + (by - ay) * (k + 1) / n;
      const faces = box(x0 - 0.08, y0 - 0.08, 0, x0 + 0.08, y0 + 0.08, height + 0.1, C.white, C.cream);
      const dx = (x1 - x0), dy = (y1 - y0), along = Math.abs(dx) > Math.abs(dy);
      for (const z of [height * 0.45, height * 0.85]) {
        faces.push(...(along
          ? box(Math.min(x0, x1), y0 - 0.04, z - 0.06, Math.max(x0, x1), y0 + 0.04, z + 0.06, C.white, C.cream)
          : box(x0 - 0.04, Math.min(y0, y1), z - 0.06, x0 + 0.04, Math.max(y0, y1), z + 0.06, C.white, C.cream)));
      }
      out.push({at: [(x0 + x1) / 2, (y0 + y1) / 2, height / 2], faces});
    }
    const [ex, ey] = points[i + 1];
    if (i === points.length - 2) out.push({at: [ex, ey, height / 2], faces: box(ex - 0.08, ey - 0.08, 0, ex + 0.08, ey + 0.08, height + 0.1, C.white, C.cream)});
  }
  return out;
}

// ---------- Doemsdag ----------
// An iron keep on the west shore (where a pine stands in other weeks), with green banners and
// glowing green windows, and iron fire baskets with green fire (the flames are sprites in view3d.mjs).
export const KEEP = [-16.4, 6.2];
export const KEEP_SIZE = 0.8;
export const BRAZIERS = [[-7.6, 2.6], [3.4, -8.0]];
const IRON = '#5f6b74', IRON_DARK = '#3b454c', CLOAK = '#2f8a52', GLOW = {glow: true};
function keepModel() {
  const [x, y] = KEEP, k = KEEP_SIZE, faces = [];
  // Walls with battlements.
  const half = 2.2 * k, wall = 2.2 * k;
  faces.push(...box(x - half, y - half, 0, x + half, y + half, wall, IRON, IRON_DARK));
  const merlon = 0.35 * k, step = (half * 2 - merlon) / 3;
  for (let i = 0; i < 4; i++) for (const [ax, ay] of [[-half + i * step, -half], [-half + i * step, half - merlon], [-half, -half + i * step], [half - merlon, -half + i * step]]) {
    faces.push(...box(x + ax, y + ay, wall, x + ax + merlon, y + ay + merlon, wall + 0.45 * k, IRON, IRON_DARK));
  }
  // The gate, glowing windows and green banners on the side that faces the farm (east).
  const front = x + half + 0.01;
  faces.push(face([[front, y - 0.55 * k, 0], [front, y + 0.55 * k, 0], [front, y + 0.55 * k, 1.3 * k], [front, y - 0.55 * k, 1.3 * k]], '#1d262c', [x, y, 1], GLOW));
  for (const wy of [-1.4, 1.4]) faces.push(face([[front, y + (wy - 0.22) * k, 1.25 * k], [front, y + (wy + 0.22) * k, 1.25 * k], [front, y + (wy + 0.22) * k, 1.75 * k], [front, y + (wy - 0.22) * k, 1.75 * k]], '#7cf06a', [x, y, 1], GLOW));
  for (const by of [-0.95, 0.95]) faces.push(face([[front + 0.02, y + (by - 0.3) * k, 2.1 * k], [front + 0.02, y + (by + 0.3) * k, 2.1 * k], [front + 0.02, y + (by + 0.3) * k, 0.95 * k], [front + 0.02, y + by * k, 0.7 * k], [front + 0.02, y + (by - 0.3) * k, 0.95 * k]], CLOAK, [x, y, 1]));
  // The tall tower with a dark spire and one green window.
  const tx = x - 0.4 * k, ty = y + 0.4 * k;
  faces.push(...cylinder(tx, ty, wall, 6.2 * k, 1.2 * k, 8, IRON, IRON_DARK));
  faces.push(...cone(tx, ty, 6.2 * k, 8.4 * k, 1.45 * k, 8, '#2f3a40'));
  faces.push(face([[tx + 1.21 * k, ty - 0.25 * k, 4.6 * k], [tx + 1.21 * k, ty + 0.25 * k, 4.6 * k], [tx + 1.21 * k, ty + 0.25 * k, 5.3 * k], [tx + 1.21 * k, ty - 0.25 * k, 5.3 * k]], '#7cf06a', [tx, ty, 5 * k], GLOW));
  return {at: [x, y, 1.5], shadow: shadow(x, y, half * 1.3, half * 1.3), faces};
}
function brazierModel(x, y) {
  return {at: [x, y, 0.6], shadow: shadow(x, y, 0.45, 0.4), faces: [
    ...cylinder(x, y, 0, 0.75, 0.09, 5, IRON_DARK),
    ...cylinder(x, y, 0.75, 1.05, 0.42, 7, IRON, '#1d262c')
  ]};
}

function dock() {
  // A wooden jetty on the east shore with a little rowboat.
  const faces = [...box(16.6, -3.0, -0.15, 21.0, -1.8, 0.0, C.wood, C.woodDark)];
  for (const px of [17.4, 19.0, 20.6]) for (const py of [-3.05, -1.85]) faces.push(...box(px - 0.1, py - 0.1, -1.1, px + 0.1, py + 0.1, 0.25, C.woodDark));
  faces.push(...box(19.6, -5.0, -1.05, 21.6, -4.0, -0.65, '#e0533f', C.redDark));
  faces.push(...box(19.8, -4.85, -0.66, 21.4, -4.15, -0.64, C.wood));
  return {at: [18.8, -3, -0.4], faces};
}

// ---------- Buildings ----------
function windowsOn(x0, x1, y, z0, z1, night, count = 2) {
  // Windows on a south wall (y fixed), drawn as decals so they always sit on top of the wall.
  const out = [], w = (x1 - x0) / (count * 2 + 1);
  for (let i = 0; i < count; i++) {
    const a = x0 + w * (1 + i * 2), b = a + w;
    out.push(face([[a, y - 0.01, z0], [b, y - 0.01, z0], [b, y - 0.01, z1], [a, y - 0.01, z1]],
      night > 0.4 ? C.glow : C.glass, [a, y + 1, z0], {decal: true, glow: night > 0.4}));
  }
  return out;
}
function barnModel(x, y, night) {
  const w = 3.4, d = 2.6, h = 2.6;
  const faces = [
    ...box(x - w, y - d, 0, x + w, y + d, h, C.red, C.red),
    ...roof(x - w, y - d, x + w, y + d, h, h + 2.2, 'y', C.roofBrown, C.red, 0.3)
  ];
  // White trim and the big doors with a cross, on the south side.
  const s = y - d - 0.015;
  const decal = (pts, color, extra) => face(pts, color, [x, y, h / 2], {decal: true, ...extra});
  faces.push(decal([[x - 1.5, s, 0], [x + 1.5, s, 0], [x + 1.5, s, 2.3], [x - 1.5, s, 2.3]], C.white));
  faces.push(decal([[x - 1.3, s - 0.01, 0], [x + 1.3, s - 0.01, 0], [x + 1.3, s - 0.01, 2.1], [x - 1.3, s - 0.01, 2.1]], C.redDark));
  faces.push(decal([[x - 1.3, s - 0.02, 0], [x - 1.0, s - 0.02, 0], [x + 1.3, s - 0.02, 2.1], [x + 1.0, s - 0.02, 2.1]], C.white));
  faces.push(decal([[x + 1.3, s - 0.02, 0], [x + 1.0, s - 0.02, 0], [x - 1.3, s - 0.02, 2.1], [x - 1.0, s - 0.02, 2.1]], C.white));
  faces.push(decal([[x - 0.06, s - 0.03, 0], [x + 0.06, s - 0.03, 0], [x + 0.06, s - 0.03, 2.1], [x - 0.06, s - 0.03, 2.1]], C.white));
  // A round hay-loft window in the gable, and a cat face painted above it.
  const gz = h + 0.9;
  const loft = [];
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; loft.push([x + Math.cos(a) * 0.55, s, gz + Math.sin(a) * 0.55]); }
  faces.push(decal(loft, C.white));
  faces.push(decal(loft.map(([px, py, pz]) => [x + (px - x) * 0.75, py - 0.01, gz + (pz - gz) * 0.75]), night > 0.4 ? C.glow : '#f2c14e', {glow: night > 0.4}));
  // Side windows on the east wall.
  for (const yy of [y - 1.2, y + 0.6]) {
    faces.push(face([[x + w + 0.01, yy, 1.0], [x + w + 0.01, yy + 0.9, 1.0], [x + w + 0.01, yy + 0.9, 1.8], [x + w + 0.01, yy, 1.8]],
      night > 0.4 ? C.glow : C.white, [x, y, 1], {decal: true, glow: night > 0.4}));
  }
  // A cat weathervane on the ridge.
  faces.push(...cylinder(x, y, h + 2.2, h + 3.0, 0.05, 4, '#3b3b46'));
  faces.push(...box(x - 0.4, y - 0.03, h + 2.9, x + 0.25, y + 0.03, h + 3.15, '#3b3b46'));
  faces.push(...box(x + 0.15, y - 0.03, h + 3.15, x + 0.25, y + 0.03, h + 3.35, '#3b3b46'));
  faces.push(...box(x - 0.05, y - 0.03, h + 3.15, x + 0.05, y + 0.03, h + 3.3, '#3b3b46'));
  return {at: [x, y, 1.5], faces, shadow: shadow(x, y, w + 0.8, d + 0.6)};
}
function houseModel(x, y, night) {
  // The farmer cat's cottage: cream walls, a blue roof with two cat ears on the gable.
  const w = 2.1, d = 1.7, h = 2.0;
  const faces = [...box(x - w, y - d, 0, x + w, y + d, h, C.cream, C.cream),
    ...roof(x - w, y - d, x + w, y + d, h, h + 1.7, 'x', '#5b7fc4', C.cream, 0.3)];
  faces.push(...cone(x - w + 0.2, y, h + 1.0, h + 2.1, 0.45, 3, '#5b7fc4'));
  faces.push(...cone(x + w - 0.2, y, h + 1.0, h + 2.1, 0.45, 3, '#5b7fc4'));
  faces.push(...box(x + 0.9, y + 0.2, h + 0.5, x + 1.4, y + 0.7, h + 2.0, '#c9634d'));
  const s = y - d - 0.01;
  faces.push(face([[x - 0.45, s, 0], [x + 0.45, s, 0], [x + 0.45, s, 1.45], [x - 0.45, s, 1.45]], '#8e5b33', [x, y, 1], {decal: true}));
  faces.push(...windowsOn(x - w, x + w, s, 0.8, 1.5, night, 2).map(f => f));
  faces.push(...box(x + w - 0.05, y - 0.6, 0.85, x + w + 0.02, y + 0.6, 1.55, night > 0.4 ? C.glow : C.glass, night > 0.4 ? C.glow : C.glass, {glow: night > 0.4}));
  return {at: [x, y, 1.2], faces, shadow: shadow(x, y, w + 0.6, d + 0.5)};
}
function boardModel(x, y) {
  const faces = [...box(x - 1.5, y - 0.12, 0, x - 1.3, y + 0.12, 2.3, C.woodDark),
    ...box(x + 1.3, y - 0.12, 0, x + 1.5, y + 0.12, 2.3, C.woodDark),
    ...box(x - 1.55, y - 0.1, 0.8, x + 1.55, y + 0.1, 2.25, C.wood, C.wood),
    ...roof(x - 1.7, y - 0.35, x + 1.7, y + 0.35, 2.3, 2.75, 'x', C.red, C.redDark, 0.05)];
  // Paper notes pinned on the board.
  const tones = ['#fffbf4', '#fff3b8', '#ffe1df', '#e3f3d6', '#fffbf4', '#d9d2f3'];
  for (let i = 0; i < 6; i++) {
    const cx = x - 1.0 + (i % 3) * 1.0, cz = i < 3 ? 1.85 : 1.2;
    faces.push(face([[cx - 0.36, y - 0.12, cz - 0.26], [cx + 0.36, y - 0.12, cz - 0.26], [cx + 0.36, y - 0.12, cz + 0.26], [cx - 0.36, y - 0.12, cz + 0.26]], tones[i], [x, y, 1], {decal: true}));
  }
  // A small delivery cart next to the board.
  faces.push(...box(x + 2.1, y - 0.7, 0.35, x + 3.5, y + 0.5, 0.95, C.wood, C.woodDark));
  for (const wx of [x + 2.4, x + 3.2]) faces.push(face(Array.from({length: 8}, (_, i) => {
    const a = i / 8 * Math.PI * 2; return [wx + Math.cos(a) * 0.34, y - 0.76, 0.34 + Math.sin(a) * 0.34];
  }), C.woodDark, [wx, y, 0.34], {decal: true}));
  faces.push(...box(x + 2.25, y - 0.55, 0.95, x + 2.75, y - 0.05, 1.3, '#f2c14e'));
  faces.push(...box(x + 2.9, y - 0.4, 0.95, x + 3.35, y + 0.3, 1.25, C.cream));
  return {at: [x, y, 1], faces, shadow: shadow(x + 0.8, y, 2.6, 0.8)};
}

// The workshops, each with its own shape.
function shopModel(id, x, y, t, night) {
  const faces = [];
  if (id === 'voermolen') {
    faces.push(...cylinder(x, y, 0, 3.6, 1.35, 8, '#f3e3c3', '#f3e3c3'));
    faces.push(...cone(x, y, 3.6, 5.3, 1.6, 8, C.redDark));
    faces.push(face([[x - 0.45, y - 1.36, 0], [x + 0.45, y - 1.36, 0], [x + 0.45, y - 1.36, 1.4], [x - 0.45, y - 1.36, 1.4]], C.woodDark, [x, y, 1], {decal: true}));
    faces.push(face([[x - 0.3, y - 1.36, 2.2], [x + 0.3, y - 1.36, 2.2], [x + 0.3, y - 1.36, 2.8], [x - 0.3, y - 1.36, 2.8]], night > 0.4 ? C.glow : C.glass, [x, y, 1], {decal: true, glow: night > 0.4}));
    faces.push(...box(x + 1.0, y - 2.0, 0, x + 1.8, y - 1.3, 0.8, C.cream, '#e6cfa3'));
    return {at: [x, y, 2], faces, shadow: shadow(x, y, 1.9, 1.5), blades: {pivot: [x, y - 1.45, 3.5]}};
  }
  if (id === 'bakkerij') {
    const w = 1.9, d = 1.5, h = 1.9;
    faces.push(...box(x - w, y - d, 0, x + w, y + d, h, '#f6d7b0', '#f6d7b0'));
    faces.push(...roof(x - w, y - d, x + w, y + d, h, h + 1.5, 'x', '#e98a3c', '#f6d7b0', 0.3));
    faces.push(...box(x + 0.8, y + 0.1, h + 0.4, x + 1.35, y + 0.65, h + 2.1, '#b8a99a', '#a39484'));
    // A striped awning over the shop window.
    for (let i = 0; i < 6; i++) {
      const a = x - 1.5 + i * 0.5;
      faces.push(face([[a, y - d - 0.02, 1.7], [a + 0.5, y - d - 0.02, 1.7], [a + 0.5, y - d - 0.7, 1.35], [a, y - d - 0.7, 1.35]], i % 2 ? C.white : '#e8495a', [x, y, 0]));
    }
    faces.push(...windowsOn(x - w, x + w, y - d - 0.01, 0.55, 1.3, night, 2));
    faces.push(...box(x - 0.6, y - d - 0.9, 0, x + 0.6, y - d - 0.5, 0.6, C.wood, C.woodDark));
    faces.push(...ball(x - 0.25, y - d - 0.7, 0.75, 0.2, '#d99a52', 5, 3, 0.7));
    faces.push(...ball(x + 0.25, y - d - 0.7, 0.75, 0.2, '#c98a42', 5, 3, 0.7));
    return {at: [x, y, 1.2], faces, shadow: shadow(x, y, w + 0.5, d + 0.6), smoke: [x + 1.07, y + 0.37, h + 2.2]};
  }
  if (id === 'zuivel') {
    const w = 1.8, d = 1.5, h = 1.9;
    faces.push(...box(x - w, y - d, 0, x + w, y + d, h, '#fbfbff', '#eef0f7'));
    faces.push(...roof(x - w, y - d, x + w, y + d, h, h + 1.5, 'y', '#5aa7d6', '#fbfbff', 0.3));
    faces.push(...windowsOn(x - w, x + w, y - d - 0.01, 0.55, 1.3, night, 2));
    // Black spots like a cow, and a giant milk can by the door.
    faces.push(face([[x + w + 0.01, y - 0.9, 0.5], [x + w + 0.01, y - 0.1, 0.7], [x + w + 0.01, y - 0.3, 1.4], [x + w + 0.01, y - 1.1, 1.2]], '#3b3b46', [x, y, 1], {decal: true}));
    faces.push(face([[x + w + 0.01, y + 0.5, 0.9], [x + w + 0.01, y + 1.1, 1.0], [x + w + 0.01, y + 1.0, 1.6], [x + w + 0.01, y + 0.6, 1.5]], '#3b3b46', [x, y, 1], {decal: true}));
    faces.push(...cylinder(x - w - 0.6, y - 1.0, 0, 1.0, 0.38, 7, '#d6dde6', '#eef0f7'));
    faces.push(...cylinder(x - w - 0.6, y - 1.0, 1.0, 1.25, 0.22, 7, '#d6dde6'));
    return {at: [x, y, 1.2], faces, shadow: shadow(x, y, w + 0.6, d + 0.6)};
  }
  // weverij
  const w = 1.8, d = 1.6, h = 2.1;
  faces.push(...box(x - w, y - d, 0, x + w, y + d, h, '#e7d9f3', '#e7d9f3'));
  faces.push(...roof(x - w, y - d, x + w, y + d, h, h + 1.6, 'x', '#8d6bc2', '#e7d9f3', 0.3));
  faces.push(...windowsOn(x - w, x + w, y - d - 0.01, 0.65, 1.45, night, 2));
  faces.push(...ball(x - w - 0.7, y - 0.8, 0.5, 0.5, '#e58fb4', 6, 4));
  faces.push(...ball(x - w - 0.5, y + 0.3, 0.38, 0.38, '#8fc7a8', 6, 4));
  return {at: [x, y, 1.2], faces, shadow: shadow(x, y, w + 0.6, d + 0.6)};
}
function bladeFaces(pivot) {
  const [px, py, pz] = pivot, out = [];
  for (let i = 0; i < 4; i++) {
    const a = i / 4 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
    const pt = (r, w) => [px + c * r - s * w, py - 0.05, pz + s * r + c * w];
    out.push(face([pt(0.2, -0.08), pt(2.2, -0.08), pt(2.2, 0.08), pt(0.2, 0.08)], C.woodDark, [px, py + 1, pz], {line: false}));
    out.push(face([pt(0.6, 0.08), pt(2.2, 0.08), pt(2.2, 0.55), pt(0.6, 0.5)], C.white, [px, py + 1, pz]));
  }
  out.push(...box(px - 0.18, py - 0.2, pz - 0.18, px + 0.18, py + 0.05, pz + 0.18, C.woodDark));
  return out;
}
function siteModel(x, y) {
  // A building site: a sandy foundation, a wooden frame and a few planks, for a workshop that is still locked.
  const faces = box(x - 1.7, y - 1.4, 0, x + 1.7, y + 1.4, 0.08, '#e2c48c', '#cda46c');
  for (const [dx, dy] of [[-1.4, -1.1], [1.4, -1.1], [-1.4, 1.1], [1.4, 1.1]]) faces.push(...box(x + dx - 0.1, y + dy - 0.1, 0, x + dx + 0.1, y + dy + 0.1, 1.8, C.wood, C.woodDark));
  faces.push(...box(x - 1.5, y - 1.2, 1.75, x + 1.5, y - 1.0, 1.95, C.wood, C.woodDark));
  faces.push(...box(x - 1.5, y + 1.0, 1.75, x + 1.5, y + 1.2, 1.95, C.wood, C.woodDark));
  faces.push(...box(x - 1.0, y - 2.0, 0, x + 0.6, y - 1.6, 0.3, '#d9a66a', C.wood));
  faces.push(...box(x + 0.9, y - 2.1, 0, x + 1.5, y - 1.5, 0.5, '#c9c2b6', C.stone2));
  return {at: [x, y, 0.9], faces, shadow: null};
}

// ---------- Fields and crops ----------
const cropColor = {tarwe: '#f2c14e', mais: '#f6cf4a', wortel: '#f08a3c', aardbei: '#e8495a', pompoen: '#f08a3c', kattenkruid: '#b58ad8'};
function plant(crop, x, y, grow, sway) {
  // grow: 0.35 sprout, 0.7 growing, 1 ripe. One small plant at (x, y).
  const g = grow, faces = [];
  if (g < 0.5) {
    faces.push(...cone(x, y, 0, 0.35, 0.12, 3, C.leaf3));
    faces.push(...cone(x + 0.1, y + 0.05, 0, 0.25, 0.09, 3, C.leaf));
    return faces;
  }
  const ripe = g >= 1, s = g;
  const top = (z) => [x + sway * z * 0.12, y, z];
  if (crop === 'tarwe') {
    for (const [dx, dy] of [[-0.1, 0], [0.1, 0.06], [0, -0.1]]) {
      faces.push(...cone(x + dx, y + dy, 0, 0.9 * s, 0.07, 3, ripe ? '#d9b04a' : '#a5c96a'));
      faces.push(...ball(top(0.95 * s)[0] + dx, y + dy, 0.95 * s, 0.11, ripe ? '#f2c14e' : '#c7d77a', 4, 2, 2.2));
    }
  } else if (crop === 'mais') {
    faces.push(...cylinder(x, y, 0, 1.35 * s, 0.06, 4, C.leaf2));
    faces.push(...cone(x - 0.15, y, 0.4 * s, 1.0 * s, 0.12, 3, C.leaf3));
    faces.push(...cone(x + 0.15, y, 0.6 * s, 1.2 * s, 0.12, 3, C.leaf));
    if (ripe) faces.push(...ball(x + 0.12, y - 0.08, 0.85, 0.12, '#f6cf4a', 4, 3, 2));
  } else if (crop === 'wortel') {
    faces.push(...cone(x, y, 0, 0.55 * s, 0.16, 4, C.leaf3));
    faces.push(...cone(x + 0.12, y + 0.05, 0, 0.45 * s, 0.12, 3, C.leaf));
    if (ripe) faces.push(...cone(x, y, 0, 0.14, 0.15, 5, '#f08a3c'));
  } else if (crop === 'aardbei') {
    faces.push(...ball(x, y, 0.16, 0.3 * s, C.leaf, 5, 3, 0.6));
    if (ripe) for (const [dx, dy] of [[-0.18, -0.12], [0.16, -0.1], [0, 0.16]]) faces.push(...ball(x + dx, y + dy, 0.2, 0.09, '#e8495a', 4, 2));
  } else if (crop === 'pompoen') {
    faces.push(...ball(x, y, 0.05, 0.3 * s, C.leaf2, 5, 2, 0.5));
    if (g > 0.6) faces.push(...ball(x, y - 0.05, 0.22 * s, 0.32 * s, ripe ? '#f08a3c' : '#c6c25a', 7, 3, 0.7));
    if (ripe) faces.push(...cylinder(x, y - 0.05, 0.4, 0.55, 0.04, 3, C.trunk));
  } else {
    faces.push(...cone(x, y, 0, 0.75 * s, 0.18, 4, '#7fc27a'));
    faces.push(...ball(top(0.8 * s)[0], y, 0.8 * s, 0.13, ripe ? '#b58ad8' : '#9fcf8f', 4, 2, 1.5));
  }
  return faces;
}
export const stageOf = (plot, t) => {
  if (!plot.crop) return 0;
  const left = plot.ready - t;
  return left <= 0 ? 1 : left > R.crops[plot.crop].minutes * MIN / 2 ? 0.35 : 0.7;
};
function plotModel(i, plot, t) {
  const [x0, y0] = plotSpot(i), x1 = x0 + PLOT, y1 = y0 + PLOT, cx = x0 + PLOT / 2, cy = y0 + PLOT / 2;
  const tag = 'plot:' + i;
  const faces = box(x0, y0, 0, x1, y1, 0.16, plot.crop ? C.soilDark : C.soil, C.soilDark, {tag});
  // Furrows across the soil.
  for (let k = 1; k < 4; k++) {
    const yy = y0 + k * PLOT / 4;
    faces.push(face([[x0 + 0.12, yy - 0.05, 0.161], [x1 - 0.12, yy - 0.05, 0.161], [x1 - 0.12, yy + 0.05, 0.161], [x0 + 0.12, yy + 0.05, 0.161]], C.soilWet, [cx, cy, -1], {decal: true, line: false, tag}));
  }
  const objects = [{at: [cx, cy, 0.05], faces, tag}];
  if (!plot.crop) return objects;
  const grow = stageOf(plot, t), big = plot.crop === 'pompoen';
  const n = big ? 2 : 3, gap = PLOT / n;
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
    const px = x0 + gap * (c + 0.5), py = y0 + gap * (r + 0.5);
    objects.push({at: [px, py, 0.4], faces: place(plant(plot.crop, 0, 0, grow, (r + c) % 2 ? 0.6 : -0.6), {x: px, y: py, z: 0.16, scale: big ? 1.7 : 1.45}), tag});
  }
  return objects;
}
function forSale(i) {
  const [x0, y0] = plotSpot(i), cx = x0 + PLOT / 2, cy = y0 + PLOT / 2, tag = 'buyplot';
  const faces = [
    ...box(x0 + 0.1, y0 + 0.1, 0, x0 + PLOT - 0.1, y0 + PLOT - 0.1, 0.05, '#a7d97a', C.grassDark, {tag}),
    ...box(cx - 0.05, cy - 0.05, 0, cx + 0.05, cy + 0.05, 1.1, C.woodDark, C.woodDark, {tag}),
    ...box(cx - 0.55, cy - 0.08, 0.65, cx + 0.55, cy - 0.02, 1.15, C.white, C.cream, {tag})
  ];
  return {at: [cx, cy, 0.3], faces, tag};
}

// ---------- Animals ----------
function chicken() {
  return [
    ...blob(0, 0, 0.34, 0.32, 0.26, 0.26, '#fffaf0', 7, 4),
    ...ball(0.26, 0, 0.6, 0.16, '#fffaf0', 6, 3),
    ...blob(-0.02, -0.2, 0.36, 0.16, 0.06, 0.12, '#f1e7d6', 5, 3),
    ...blob(-0.02, 0.2, 0.36, 0.16, 0.06, 0.12, '#f1e7d6', 5, 3),
    ...box(0.24, -0.03, 0.76, 0.3, 0.03, 0.86, '#e8495a'),
    ...box(0.38, -0.04, 0.54, 0.5, 0.04, 0.6, '#f4a94a'),
    ...box(-0.34, -0.06, 0.4, -0.2, 0.06, 0.62, '#f1e7d6'),
    ...box(-0.03, -0.1, 0, 0.03, -0.06, 0.12, '#f4a94a'),
    ...box(-0.03, 0.06, 0, 0.03, 0.1, 0.12, '#f4a94a')
  ];
}
function cow() {
  const faces = [];
  for (const [lx, ly] of [[-0.42, -0.2], [-0.42, 0.1], [0.28, -0.2], [0.28, 0.1]]) faces.push(...box(lx, ly, 0, lx + 0.12, ly + 0.1, 0.48, '#fbfbff', '#e9e9f0'));
  faces.push(...blob(-0.05, 0, 0.7, 0.62, 0.34, 0.3, '#fbfbff', 8, 4));
  // Black patches on the back and flank.
  faces.push(...blob(-0.25, -0.12, 0.86, 0.24, 0.2, 0.16, '#3b3b46', 6, 3));
  faces.push(...blob(0.22, 0.14, 0.84, 0.18, 0.16, 0.14, '#3b3b46', 5, 3));
  faces.push(...blob(0.62, 0, 0.92, 0.24, 0.2, 0.2, '#fbfbff', 6, 3));
  faces.push(...blob(0.84, 0, 0.84, 0.13, 0.16, 0.11, '#f5b5c0', 6, 3));
  faces.push(...cone(0.6, -0.16, 1.08, 1.26, 0.05, 3, '#e8d9b0'));
  faces.push(...cone(0.6, 0.16, 1.08, 1.26, 0.05, 3, '#e8d9b0'));
  faces.push(...blob(0.55, -0.27, 1.0, 0.05, 0.1, 0.05, '#fbfbff', 4, 2));
  faces.push(...blob(0.55, 0.27, 1.0, 0.05, 0.1, 0.05, '#fbfbff', 4, 2));
  faces.push(...box(-0.7, -0.03, 0.45, -0.64, 0.03, 0.8, '#fbfbff'));
  return faces;
}
function sheep() {
  const faces = [];
  for (const [dx, dy, dz, r] of [[-0.25, 0, 0.55, 0.36], [0.15, 0, 0.58, 0.36], [-0.05, 0.18, 0.75, 0.3], [-0.05, -0.18, 0.72, 0.3], [-0.05, 0, 0.82, 0.28]]) faces.push(...ball(dx, dy, dz, r, '#fffdf8', 6, 3));
  faces.push(...blob(0.5, 0, 0.62, 0.2, 0.15, 0.17, '#4a3c3a', 6, 3));
  faces.push(...blob(0.46, -0.2, 0.68, 0.05, 0.11, 0.04, '#4a3c3a', 4, 2));
  faces.push(...blob(0.46, 0.2, 0.68, 0.05, 0.11, 0.04, '#4a3c3a', 4, 2));
  faces.push(...ball(0.44, 0, 0.8, 0.13, '#fffdf8', 5, 3));
  for (const [lx, ly] of [[-0.35, -0.15], [-0.35, 0.08], [0.2, -0.15], [0.2, 0.08]]) faces.push(...box(lx, ly, 0, lx + 0.09, ly + 0.08, 0.32, '#4a3c3a'));
  return faces;
}
// Animals are soft and have no lines between their facets, so they read as round and furry.
const soft = faces => faces.map(f => ({...f, soft: true, line: false}));
const animalModel = {kip: soft(chicken()), koe: soft(cow()), schaap: soft(sheep())};
const animalScale = {kip: 1.55, koe: 1.4, schaap: 1.45};

function penStatic(kind, pen) {
  const [x, y] = spots[kind], [hw, hd] = penSize[kind], objects = [];
  const corners = [[x - hw, y - hd], [x + hw, y - hd], [x + hw, y + hd], [x - hw, y + hd]];
  // The fence, with a gap in the north side as the gate to the road.
  objects.push(...fenceRun([[x - 0.8, y + hd], corners[3], corners[0], corners[1], corners[2], [x + 0.8, y + hd]]));
  const floor = kind === 'kip' ? '#e2c48c' : kind === 'koe' ? '#a5d86f' : '#b4df7e';
  const ground = [flat(corners, 0.02, floor, {line: false, tag: 'pen:' + kind})];
  if (!pen) return {objects, ground};
  // A little house or shelter at the back of every pen, with a water trough at the front.
  if (kind === 'kip') {
    objects.push({at: [x - 1.4, y + 1.2, 0.8], tag: 'pen:' + kind, faces: [
      ...box(x - 2.2, y + 0.6, 0.3, x - 0.6, y + 1.8, 1.4, '#f2c14e', '#e7b23c'),
      ...roof(x - 2.2, y + 0.6, x - 0.6, y + 1.8, 1.4, 2.1, 'x', C.red, '#f2c14e', 0.15),
      ...box(x - 2.1, y + 0.7, 0, x - 1.95, y + 0.85, 0.3, C.woodDark), ...box(x - 0.85, y + 0.7, 0, x - 0.7, y + 0.85, 0.3, C.woodDark),
      face([[x - 1.6, y + 0.59, 0.4], [x - 1.2, y + 0.59, 0.4], [x - 1.2, y + 0.59, 0.95], [x - 1.6, y + 0.59, 0.95]], '#3b2a26', [x, y + 2, 0.5], {decal: true})
    ]});
  } else {
    objects.push({at: [x + hw - 1.2, y + hd - 0.9, 1], tag: 'pen:' + kind, faces: [
      ...box(x + hw - 2.2, y + hd - 1.4, 0, x + hw - 0.3, y + hd - 0.2, 1.5, kind === 'koe' ? C.red : '#d9c2a2', kind === 'koe' ? C.redDark : '#c3a985'),
      ...roof(x + hw - 2.2, y + hd - 1.4, x + hw - 0.3, y + hd - 0.2, 1.5, 2.2, 'x', C.roofBrown, kind === 'koe' ? C.red : '#d9c2a2', 0.15)
    ]});
  }
  objects.push({at: [x - hw + 0.9, y - hd + 0.6, 0.2], tag: 'pen:' + kind, faces: [
    ...box(x - hw + 0.3, y - hd + 0.4, 0, x - hw + 1.5, y - hd + 0.8, 0.3, C.woodDark),
    face([[x - hw + 0.4, y - hd + 0.48, 0.301], [x - hw + 1.4, y - hd + 0.48, 0.301], [x - hw + 1.4, y - hd + 0.72, 0.301], [x - hw + 0.4, y - hd + 0.72, 0.301]], C.water, [0, 0, 0], {decal: true})
  ]});
  return {objects, ground};
}
// Each animal wanders around its own home spot; a hungry one stands still.
function penAnimals(kind, pen, t, time) {
  const [x, y] = spots[kind], [hw, hd] = penSize[kind], objects = [], sprites = [], ground = [];
  const info = R.animals[kind];
  pen.forEach((animal, i) => {
    const cols = 3, col = i % cols, row = Math.floor(i / cols);
    const homeX = x - hw * 0.58 + col * hw * 0.58, homeY = y - hd * 0.5 + row * hd * 0.5;
    const moving = animal.fed && animal.ready > t;
    const phase = i * 1.7 + (kind === 'koe' ? 3 : kind === 'schaap' ? 5 : 0);
    const wander = moving ? 0.35 : 0;
    const ax = homeX + Math.sin(time / 2300 + phase) * wander, ay = homeY + Math.cos(time / 3100 + phase) * wander * 0.7;
    const angle = moving ? Math.atan2(Math.cos(time / 2300 + phase) * 0.7, -Math.sin(time / 3100 + phase) * 0.5) * 0.4 + (col - 1) * 0.6 + Math.PI * 0.85 : -Math.PI * 0.35;
    const hop = kind === 'kip' && moving ? Math.abs(Math.sin(time / 180 + phase)) * 0.06 : 0;
    const tag = 'animal:' + kind + ':' + i;
    objects.push({at: [ax, ay, 0.4], tag, faces: place(animalModel[kind], {x: ax, y: ay, z: hop, angle, scale: animalScale[kind]})});
    ground.push(ellipse(ax, ay, 0.45 * animalScale[kind] * (kind === 'koe' ? 1.5 : 1), 0.32 * animalScale[kind], 0.03, '#2d4a1c', 10, {line: false, alpha: 0.18}));
    const height = (kind === 'koe' ? 1.25 : kind === 'schaap' ? 1.05 : 0.95) * animalScale[kind] + 0.2;
    if (!animal.fed) sprites.push({kind: 'bubble', item: info.food, at: [ax, ay, height], tag, hungry: true});
    else if (animal.ready <= t) sprites.push({kind: 'bubble', item: info.product, at: [ax, ay, height], tag, ready: true});
  });
  return {objects, sprites, ground};
}

// ---------- Customers at the order board ----------
function customerSprites(state, t, time) {
  const [x, y] = spots.board, out = [];
  const waiting = state.orders.filter(order => order.lines).slice(0, 3);
  waiting.forEach((order, i) => {
    const bob = Math.abs(Math.sin(time / 420 + i)) * 0.08;
    out.push({kind: 'cat', skin: order.customer, at: [x - 1.6 + i * 1.3, y - 1.5 - (i % 2) * 0.5, bob], tag: 'board'});
  });
  return out;
}

// ---------- The whole scene ----------
// What the still parts of the scene depend on: plots and their crop stage, what is unlocked, day or night.
function stillKey(state, t, night) {
  return [
    state.plots.map(plot => (plot.crop || '-') + stageOf(plot, t)).join(),
    Object.keys(state.shops).join(), Object.entries(state.pens).map(([kind, pen]) => kind + pen.length).join(),
    state.plots.length < R.MAX_PLOTS, night > 0.4, isDoom()
  ].join('|');
}
function stillParts(state, t, night) {
  const groundFaces = ground(night), objects = [];
  const add = (obj, tag) => {
    if (obj.shadow) groundFaces.push(obj.shadow);
    objects.push({...obj, tag: obj.tag || tag});
  };
  // Decor trees around the edge, bushes, flowers and rocks.
  const decor = [
    ['pine', -16.3, 6.0, 1.05], ['tree', -7.0, 12.9, 1.0], ['pine', -3.6, 13.4, 0.9], ['tree', 1.0, 12.6, 0.95],
    ['pine', 4.0, 11.6, 0.85], ['tree', 9.0, 10.8, 1.0], ['pine', 13.6, 9.6, 0.95], ['tree', -12.2, 10.6, 1.0],
    ['tree', 16.2, -8.4, 0.8], ['tree', 9.5, -13.2, 0.7], ['tree', 1.0, -13.6, 0.7], ['pine', -4.4, -12.8, 0.8],
    ['tree', -10.0, -12.6, 0.85], ['tree', -15.2, -11.0, 0.7], ['pine', -6.4, 9.6, 0.7], ['pine', -9.2, 11.6, 0.9]
  ];
  // Doemsdag: the iron keep stands where the first pine grows.
  decor.forEach(([kind, x, y, s], i) => { if (!(i === 0 && isDoom())) add(kind === 'tree' ? tree(x, y, s, i + 3) : pine(x, y, s), 'decor'); });
  for (const [x, y, c] of [[-16.2, 9.2, null], [2.4, -12.8, '#f59fc0'], [16.0, 0.2, null], [-5.2, 12.0, '#ffd84a'], [3.2, 9.8, '#ffffff'], [-11.2, -11.6, '#b58ad8']]) add(bush(x, y, C.leaf, c), 'decor');
  for (const [x, y, s] of [[15.6, 8.6, 1], [16.9, 2.0, 0.8], [-1.8, -12.9, 0.8]]) add(rock(x, y, s), 'decor');
  for (const [x, y, seed] of [[-7.8, -12.4, 1], [-4.6, -1.4, 2], [7.2, 9.6, 3]]) add(flowers(x, y, seed), 'decor');
  add(hayBale(-8.2, -1.1), 'decor');

  add(houseModel(...spots.house, night), 'house');
  add(barnModel(...spots.barn, night), 'barn');
  add(boardModel(...spots.board), 'board');
  // A low fence along the south side of the fields.
  for (const piece of fenceRun([[-16.2, -2.4], [-16.2, -10.4], [-0.6, -10.4]], 0.6)) add(piece, 'decor');
  add(dock(), 'decor');
  if (isDoom()) {
    add(keepModel(), 'decor');
    for (const [x, y] of BRAZIERS) add(brazierModel(x, y), 'decor');
  }

  // Fields: the plots you own, then one plot for sale.
  state.plots.forEach((plot, i) => objects.push(...plotModel(i, plot, t)));
  if (state.plots.length < R.MAX_PLOTS) add(forSale(state.plots.length));

  // Workshops: a building when unlocked, a building site when not.
  const mills = [];
  for (const id of Object.keys(R.workshops)) {
    const [x, y] = spots[id], tag = 'shop:' + id;
    if (!state.shops[id]) { add(siteModel(x, y), tag); continue; }
    const model = shopModel(id, x, y, t, night);
    add(model, tag);
    if (model.blades) mills.push({id, tag, pivot: model.blades.pivot, faces: bladeFaces(model.blades.pivot)});
  }
  // Animal pens: fences, floors and shelters.
  for (const kind of Object.keys(R.animals)) {
    const pen = penStatic(kind, state.pens[kind]);
    groundFaces.push(...pen.ground);
    for (const obj of pen.objects) objects.push({...obj, tag: obj.tag || 'pen:' + kind});
  }
  return {ground: groundFaces, objects, mills};
}

// ---------- A sailboat with a cat on board, going round the island ----------
function boatModel() {
  const L = 1.5, W = 0.55, H = 0.5, faces = [], c = [0, 0, H / 2];
  const top = [[-L, -W, H], [L * 0.6, -W, H], [L * 1.1, 0, H], [L * 0.6, W, H], [-L, W, H]];
  const bottom = top.map(([x, y]) => [x * 0.82, y * 0.5, 0]);
  faces.push(face(top, '#e8c890', c));
  top.forEach((_, i) => { const j = (i + 1) % top.length; faces.push(face([bottom[i], bottom[j], top[j], top[i]], i % 2 ? '#c0603c' : '#d0704a', c)); });
  faces.push(...box(-0.06, -0.06, H, 0.06, 0.06, H + 2.5, '#8b5a3c'));
  // Sails and a flag have two sides, so they show from every angle.
  const twoSided = (pts, color) => [face(pts, color, [0.4, 0.4, H + 1]), face(pts, color, [0.4, -0.4, H + 1])];
  faces.push(...twoSided([[0.12, 0, H + 0.35], [0.12, 0, H + 2.35], [1.35, 0, H + 0.35]], '#fffbf4'));
  faces.push(...twoSided([[-0.12, 0, H + 0.5], [-0.12, 0, H + 1.9], [-1.0, 0, H + 0.5]], '#f3a2b4'));
  faces.push(...twoSided([[0, 0, H + 2.5], [0, 0, H + 2.2], [-0.5, 0, H + 2.35]], '#e8495a'));
  // The captain: an orange cat at the back.
  faces.push(...ball(-1.05, 0, H + 0.28, 0.3, '#f4a94a', 7, 4));
  faces.push(...cone(-1.05, -0.14, H + 0.45, H + 0.72, 0.1, 4, '#f4a94a'), ...cone(-1.05, 0.14, H + 0.45, H + 0.72, 0.1, 4, '#f4a94a'));
  return faces;
}
const BOAT = boatModel();
// Butterflies by day and fireflies at night, around the flowers, the bushes and the fields.
const FLUTTER = [[-7.8, -12.4], [-4.6, -1.4], [7.2, 9.6], [-16.2, 9.2], [3.2, 9.8], [-3.5, -6.5], [-12.5, -5.5]];
const WINGS = ['#f3a2b4', '#f6d65a', '#a387c4', '#7cc6e0', '#fffbf4', '#f4a94a', '#8cc07a'];

let still = null;
// time: real milliseconds for animations; t: farm clock for the rules.
export function scene(state, t, time, night = 0) {
  const key = stillKey(state, t, night);
  if (!still || still.key !== key) still = {key, ...stillParts(state, t, night)};
  const groundFaces = [...still.ground], objects = [...still.objects], sprites = [];

  state.plots.forEach((plot, i) => {
    if (plot.crop && plot.ready <= t) sprites.push({kind: 'sparkle', at: [plotSpot(i)[0] + PLOT / 2, plotSpot(i)[1] + PLOT / 2, 1.3], phase: i});
  });
  if (state.plots.length < R.MAX_PLOTS) {
    const [sx, sy] = plotSpot(state.plots.length);
    sprites.push({kind: 'price', amount: R.plotPrice(state), at: [sx + PLOT / 2, sy + PLOT / 2 - 0.05, 0.9], tag: 'buyplot'});
  }
  for (const [id, info] of Object.entries(R.workshops)) {
    const [x, y] = spots[id], jobs = state.shops[id], tag = 'shop:' + id, top = id === 'voermolen' ? 5.8 : 3.9;
    if (!jobs) { sprites.push({kind: 'lock', level: info.level, at: [x, y, 2.3], tag}); continue; }
    const working = jobs.some(job => job.done > t), done = jobs.filter(job => job.done <= t);
    const mill = still.mills.find(m => m.id === id);
    if (mill) {
      const turn = working ? time / 500 : time / 4000;
      objects.push({at: [mill.pivot[0], mill.pivot[1] - 0.3, mill.pivot[2]], tag, faces: spinY(mill.faces, turn, mill.pivot)});
    }
    if (id === 'bakkerij' && working) sprites.push({kind: 'smoke', at: [x + 1.07, y + 0.37, 4.1]});
    if (done.length) sprites.push({kind: 'bubble', item: done[0].r, count: done.length, at: [x, y, top], tag, ready: true});
    else if (working) {
      const job = jobs.find(j => j.done > t), total = R.recipes[job.r].minutes * MIN;
      sprites.push({kind: 'progress', item: job.r, left: (job.done - t) / total, at: [x, y, top], tag});
    }
  }
  for (const [kind, info] of Object.entries(R.animals)) {
    const pen = state.pens[kind];
    if (!pen) { sprites.push({kind: 'lock', level: info.level, at: [...spots[kind], 1.2], tag: 'pen:' + kind}); continue; }
    const live = penAnimals(kind, pen, t, time);
    groundFaces.push(...live.ground);
    objects.push(...live.objects);
    sprites.push(...live.sprites);
  }

  // Little white waves that come and go along the beach.
  if (time) WAVES.forEach((at, i) => sprites.push({kind: 'wave', at, phase: i * 1.7}));
  // The sailboat: one lap round the island takes about three minutes.
  const lap = time / 28000 + 0.6, bx = Math.cos(lap) * 23, by = Math.sin(lap) * 19.5;
  const heading = Math.atan2(Math.cos(lap) * 19.5, -Math.sin(lap) * 23), sway = time ? Math.sin(time / 650) * 0.06 : 0;
  objects.push({at: [bx, by, -0.5], tag: 'boat', faces: place(BOAT, {x: bx, y: by, z: -1.12 + sway, angle: heading, scale: 1.15})});
  if (time) FLUTTER.forEach(([cx, cy], i) => {
    const a = time / (1900 + i * 260) + i * 2.3;
    sprites.push({kind: night > 0.3 ? 'firefly' : 'butterfly', phase: i, color: WINGS[i % WINGS.length],
      at: [cx + Math.cos(a) * 1.7, cy + Math.sin(a * 1.3) * 1.3, 1.2 + Math.sin(a * 2.3) * 0.45]});
  });
  // Customers and the board's badge.
  sprites.push(...customerSprites(state, t, time));
  // Doemsdag: green fire in the iron baskets and a green beacon on top of the keep.
  if (isDoom()) {
    BRAZIERS.forEach(([x, y], i) => sprites.push({kind: 'greenfire', at: [x, y, 1.1], phase: i}));
    sprites.push({kind: 'greenfire', at: [KEEP[0] - 0.4 * KEEP_SIZE, KEEP[1] + 0.4 * KEEP_SIZE, 8.5 * KEEP_SIZE], phase: 7, big: true});
  }
  // Your own cat (the one you chose in Katten Tuin) strolls up and down the path by the fields.
  const stroll = Math.sin(time / 2600);
  sprites.push({kind: 'me', at: [-4.2 + stroll * 1.1, -2.2, Math.abs(Math.sin(time / 260)) * 0.06], flip: Math.cos(time / 2600) < 0});
  const ready = R.summary(state, t).deliverable;
  if (ready) sprites.push({kind: 'badge', count: ready, at: [spots.board[0] + 1.5, spots.board[1], 3.2], tag: 'board'});
  if (R.stock(state) >= R.capacity(state) * 0.9) sprites.push({kind: 'full', at: [spots.barn[0], spots.barn[1], 6.6], tag: 'barn'});
  return {ground: groundFaces, objects, sprites};
}
