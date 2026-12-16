// A tiny low-poly 3D renderer for a 2D canvas: orthographic camera, flat shading with a sun, ink outlines.
// No library and no WebGL, so it works offline and on every iPhone. World units: x east, y north, z up.
// Painter's order: the ground first, then objects far to near, and inside an object its faces far to near.

const normalize = v => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
const SUN = normalize([-0.45, -0.75, 1.1]);
const centroid = pts => {
  let x = 0, y = 0, z = 0;
  for (const p of pts) { x += p[0]; y += p[1]; z += p[2]; }
  return [x / pts.length, y / pts.length, z / pts.length];
};
// Newell's method gives the plane normal; `inside` is a point inside the solid, so the normal can point outward.
function normalOf(pts, inside) {
  let x = 0, y = 0, z = 0;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length];
    x += (a[1] - b[1]) * (a[2] + b[2]); y += (a[2] - b[2]) * (a[0] + b[0]); z += (a[0] - b[0]) * (a[1] + b[1]);
  }
  let n = normalize([x, y, z]);
  if (inside) {
    const c = centroid(pts);
    if ((c[0] - inside[0]) * n[0] + (c[1] - inside[1]) * n[1] + (c[2] - inside[2]) * n[2] < 0) n = [-n[0], -n[1], -n[2]];
  }
  return n;
}
export function face(pts, color, inside, extra) {
  return {pts, color, n: normalOf(pts, inside), ...extra};
}
const UP = [0, 0, -50];

// ---------- Shapes ----------
export function box(x0, y0, z0, x1, y1, z1, top, side = top, extra) {
  const c = [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2];
  return [
    face([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], top, c, extra),
    face([[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], side, c, extra),
    face([[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]], side, c, extra),
    face([[x1, y1, z0], [x0, y1, z0], [x0, y1, z1], [x1, y1, z1]], side, c, extra),
    face([[x0, y1, z0], [x0, y0, z0], [x0, y0, z1], [x0, y1, z1]], side, c, extra)
  ];
}
// A gable roof over a rectangle; the ridge runs along `axis`. `over` lets the roof stick out a little.
export function roof(x0, y0, x1, y1, z0, z1, axis, color, gable, over = 0.15) {
  const c = [(x0 + x1) / 2, (y0 + y1) / 2, z0 + (z1 - z0) / 3], out = [];
  if (axis === 'x') {
    const ym = (y0 + y1) / 2, a = x0 - over, b = x1 + over;
    out.push(face([[a, y0 - over, z0], [b, y0 - over, z0], [b, ym, z1], [a, ym, z1]], color, c));
    out.push(face([[b, y1 + over, z0], [a, y1 + over, z0], [a, ym, z1], [b, ym, z1]], color, c));
    out.push(face([[x0, y0, z0], [x0, y1, z0], [x0, ym, z1]], gable, c));
    out.push(face([[x1, y0, z0], [x1, y1, z0], [x1, ym, z1]], gable, c));
  } else {
    const xm = (x0 + x1) / 2, a = y0 - over, b = y1 + over;
    out.push(face([[x0 - over, a, z0], [x0 - over, b, z0], [xm, b, z1], [xm, a, z1]], color, c));
    out.push(face([[x1 + over, b, z0], [x1 + over, a, z0], [xm, a, z1], [xm, b, z1]], color, c));
    out.push(face([[x0, y0, z0], [x1, y0, z0], [xm, y0, z1]], gable, c));
    out.push(face([[x0, y1, z0], [x1, y1, z0], [xm, y1, z1]], gable, c));
  }
  return out;
}
export function cylinder(cx, cy, z0, z1, r, seg, side, top = side, extra) {
  const c = [cx, cy, (z0 + z1) / 2], ring = [], out = [];
  for (let i = 0; i < seg; i++) { const a = i / seg * Math.PI * 2; ring.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
  for (let i = 0; i < seg; i++) {
    const [ax, ay] = ring[i], [bx, by] = ring[(i + 1) % seg];
    out.push(face([[ax, ay, z0], [bx, by, z0], [bx, by, z1], [ax, ay, z1]], side, c, extra));
  }
  out.push(face(ring.map(([x, y]) => [x, y, z1]), top, c, extra));
  return out;
}
export function cone(cx, cy, z0, z1, r, seg, color, extra) {
  const c = [cx, cy, z0 + (z1 - z0) / 4], out = [];
  for (let i = 0; i < seg; i++) {
    const a = i / seg * Math.PI * 2, b = (i + 1) / seg * Math.PI * 2;
    out.push(face([[cx + Math.cos(a) * r, cy + Math.sin(a) * r, z0], [cx + Math.cos(b) * r, cy + Math.sin(b) * r, z0], [cx, cy, z1]], color, c, extra));
  }
  return out;
}
// A low-poly ball; `squash` flattens it (bushes, pumpkins).
export function ball(cx, cy, cz, r, color, seg = 6, rings = 4, squash = 1, extra) {
  return blob(cx, cy, cz, r, r, r * squash, color, seg, rings, extra);
}
// A low-poly egg shape with its own radius along x, y and z (bodies of animals).
export function blob(cx, cy, cz, rx, ry, rz, color, seg = 6, rings = 4, extra) {
  const c = [cx, cy, cz], out = [];
  const point = (i, j) => {
    const lat = -Math.PI / 2 + j / rings * Math.PI, lon = i / seg * Math.PI * 2 + (j % 2) * Math.PI / seg;
    return [cx + Math.cos(lat) * Math.cos(lon) * rx, cy + Math.cos(lat) * Math.sin(lon) * ry, cz + Math.sin(lat) * rz];
  };
  for (let j = 0; j < rings; j++) for (let i = 0; i < seg; i++) {
    const pts = [point(i, j), point(i + 1, j), point(i + 1, j + 1), point(i, j + 1)];
    out.push(face(j === 0 ? [pts[0], pts[2], pts[3]] : j === rings - 1 ? [pts[0], pts[1], pts[2]] : pts, color, c, extra));
  }
  return out;
}
// A flat polygon on the ground (paths, pen floors, shadows).
export function flat(points, z, color, extra) {
  return face(points.map(([x, y]) => [x, y, z]), color, UP, extra);
}
export function ellipse(cx, cy, rx, ry, z, color, seg = 14, extra) {
  const pts = [];
  for (let i = 0; i < seg; i++) { const a = i / seg * Math.PI * 2; pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
  return flat(pts, z, color, extra);
}
// Turns faces around z (radians), scales and moves them: for animals and spinning parts.
export function place(faces, {angle = 0, x = 0, y = 0, z = 0, scale = 1}) {
  const c = Math.cos(angle), s = Math.sin(angle);
  const move = ([px, py, pz]) => [x + (px * c - py * s) * scale, y + (px * s + py * c) * scale, z + pz * scale];
  return faces.map(f => ({...f, pts: f.pts.map(move), n: [f.n[0] * c - f.n[1] * s, f.n[0] * s + f.n[1] * c, f.n[2]], _c: null, _fill: null}));
}
// Turns faces around a horizontal axis through `pivot` along x (windmill blades on a wall facing -y).
export function spinY(faces, angle, pivot) {
  const c = Math.cos(angle), s = Math.sin(angle);
  const turn = ([px, py, pz]) => {
    const dx = px - pivot[0], dz = pz - pivot[2];
    return [pivot[0] + dx * c - dz * s, py, pivot[2] + dx * s + dz * c];
  };
  return faces.map(f => ({...f, pts: f.pts.map(turn), n: [f.n[0] * c - f.n[2] * s, f.n[1], f.n[0] * s + f.n[2] * c], _c: null, _fill: null}));
}

// ---------- Camera ----------
export function camera() {
  return {yaw: -0.7, pitch: 0.72, zoom: 30, x: -2, y: -3, width: 300, height: 300, night: 0};
}
export function project(cam, p) {
  const c = Math.cos(cam.yaw), s = Math.sin(cam.yaw), sp = Math.sin(cam.pitch), cp = Math.cos(cam.pitch);
  const dx = p[0] - cam.x, dy = p[1] - cam.y;
  const rx = dx * c - dy * s, ry = dx * s + dy * c;
  return [cam.width / 2 + rx * cam.zoom, cam.height * 0.52 - (ry * sp + p[2] * cp) * cam.zoom, ry * cp - p[2] * sp];
}
// Moves the camera so the picture follows a finger: screen pixels to world units.
export function pan(cam, dx, dy) {
  const c = Math.cos(cam.yaw), s = Math.sin(cam.yaw), sp = Math.sin(cam.pitch);
  const rx = -dx / cam.zoom, ry = dy / (cam.zoom * sp);
  cam.x += rx * c + ry * s;
  cam.y += -rx * s + ry * c;
}
// ---------- Drawing ----------
// The camera's numbers for one frame, so the trigonometry runs once per frame and not once per point.
function frameOf(cam) {
  const c = Math.cos(cam.yaw), s = Math.sin(cam.yaw), sp = Math.sin(cam.pitch), cp = Math.cos(cam.pitch);
  const cx = cam.width / 2, cy = cam.height * 0.52, z = cam.zoom, x = cam.x, y = cam.y;
  return {
    point: p => {
      const dx = p[0] - x, dy = p[1] - y;
      return [cx + (dx * c - dy * s) * z, cy - ((dx * s + dy * c) * sp + p[2] * cp) * z];
    },
    depth: p => ((p[0] - x) * s + (p[1] - y) * c) * cp - p[2] * sp,
    facing: n => -(n[0] * s + n[1] * c) * cp + n[2] * sp > 0.001
  };
}
const rgbCache = new Map();
function rgb(hex) {
  let v = rgbCache.get(hex);
  if (!v) { v = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)); rgbCache.set(hex, v); }
  return v;
}
// The colour of a face in the sun; kept on the face, since most faces never move.
function fillOf(f, night) {
  if (f._night === night && f._fill) return f._fill;
  let fill;
  if (f.alpha) fill = `rgba(${rgb(f.color).join(',')},${f.alpha})`;
  else if (f.glow) fill = f.color;
  else {
    const [r, g, b] = rgb(f.color);
    const light = Math.max(0, f.n[0] * SUN[0] + f.n[1] * SUN[1] + f.n[2] * SUN[2]);
    // Soft faces (animals) get more light from all around, so white fur stays white.
    const k = (f.soft ? 0.8 + 0.25 * light : 0.6 + 0.42 * light) * (1 - night * 0.38);
    fill = `rgb(${Math.min(255, r * k) | 0},${Math.min(255, g * k) | 0},${Math.min(255, b * k + night * 18) | 0})`;
  }
  f._fill = fill;
  f._night = night;
  return fill;
}
const middle = f => f._c || (f._c = centroid(f.pts));

// scene = {ground: faces, objects: [{at, faces, tag}], sprites: [{at, tag}]}, plus scene.lit: the tag to light up,
// and scene.pop = {tag, k}: objects with that tag are drawn k times their size around their anchor (a tap "boing").
// drawSprite(ctx, sprite, x, y) draws a sprite and returns its tap radius.
// Returns what was drawn where, newest on top, for tapping.
export function render(ctx, cam, scene, drawSprite) {
  const view = frameOf(cam), hits = [], w = cam.width, h = cam.height;
  const ink = 'rgba(74,48,43,.55)', width = Math.max(0.6, Math.min(1.3, cam.zoom / 30));
  ctx.lineJoin = 'round';
  ctx.strokeStyle = ink;
  ctx.lineWidth = width;
  const draw = (f, pts, tag, lit) => {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
    ctx.fillStyle = fillOf(f, cam.night);
    ctx.fill();
    if (lit && !f.alpha) {
      ctx.fillStyle = 'rgba(255,240,190,.28)';
      ctx.fill();
    }
    if (f.line !== false) {
      if (lit) { ctx.strokeStyle = '#ffcf3a'; ctx.lineWidth = 2.2; }
      ctx.stroke();
      if (lit) { ctx.strokeStyle = ink; ctx.lineWidth = width; }
    }
    if (tag) hits.push({pts, tag});
  };
  // Only what can be on screen is drawn: ground faces by their outline, objects by their anchor plus a margin.
  for (const f of scene.ground) {
    if (!f.alpha && !view.facing(f.n)) continue;
    const pts = f.pts.map(view.point);
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (const [x, y] of pts) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < 0 || x0 > w || y1 < 0 || y0 > h) continue;
    draw(f, pts, f.tag, f.tag && f.tag === scene.lit);
  }
  const side = cam.zoom * 5, below = cam.zoom * 9;
  const objects = [];
  for (const o of scene.objects) {
    const [x, y] = view.point(o.at);
    if (x < -side || x > w + side || y < -side || y > h + below) continue;
    objects.push({o, d: view.depth(o.at)});
  }
  objects.sort((a, b) => b.d - a.d);
  for (const {o} of objects) {
    const faces = [], decals = [];
    for (const f of o.faces) if (view.facing(f.n)) (f.decal ? decals : faces).push({f, d: view.depth(middle(f))});
    faces.sort((a, b) => b.d - a.d);
    const lit = o.tag && o.tag === scene.lit;
    let toScreen = view.point;
    if (scene.pop && o.tag === scene.pop.tag && scene.pop.k !== 1) {
      const [ax, ay] = view.point(o.at), k = scene.pop.k;
      toScreen = p => { const [x, y] = view.point(p); return [ax + (x - ax) * k, ay + (y - ay) * k]; };
    }
    for (const {f} of faces) draw(f, f.pts.map(toScreen), f.tag || o.tag, lit);
    for (const {f} of decals) draw(f, f.pts.map(toScreen), f.tag || o.tag, lit);
  }
  const sprites = scene.sprites.map(s => ({s, p: view.point(s.at), d: view.depth(s.at)})).sort((a, b) => b.d - a.d);
  for (const {s, p} of sprites) {
    const r = drawSprite(ctx, s, p[0], p[1]);
    if (s.tag && r) hits.push({circle: [p[0], p[1] - r, r], tag: s.tag});
  }
  return hits;
}

function inside(pts, x, y) {
  let hit = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i], [xj, yj] = pts[j];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
}
// The tag of the top-most thing under (x, y), checking round tap areas (sprites, animals) first.
export function pick(hits, x, y) {
  for (let i = hits.length - 1; i >= 0; i--) {
    const h = hits[i];
    if (h.circle && Math.hypot(x - h.circle[0], y - h.circle[1]) <= h.circle[2]) return h.tag;
  }
  for (let i = hits.length - 1; i >= 0; i--) if (hits[i].pts && inside(hits[i].pts, x, y)) return hits[i].tag;
  return null;
}
