// Kattenhoeve 3D: builds triangle meshes for the WebGL renderer (gl3d.mjs). Pure math, so the tests run in Node.
// World units are about one metre: x east, y north, z up.
// Every vertex has 11 numbers: position (3), normal (3), colour (3), wind (1) and glow (1).
//   wind: how far a vertex sways in the breeze (0 = it stands still).
//   glow: 0 lit by the sun, 1 a window that lights up at night, 2 always glowing, 3 grass (gets a soft pattern).
export const STRIDE = 11;

// ---------- Colours ----------
const colours = new Map();
export function rgb(hex) {
  if (Array.isArray(hex)) return hex;
  let v = colours.get(hex);
  if (!v) {
    const n = parseInt(hex.slice(1), 16);
    v = [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255];
    colours.set(hex, v);
  }
  return v;
}
export const mix = (a, b, k) => { const x = rgb(a), y = rgb(b); return [0, 1, 2].map(i => x[i] + (y[i] - x[i]) * k); };
export const shade = (c, k) => rgb(c).map(v => Math.min(1, v * k));

// A repeatable pseudo-random number from a position, for colour variation that stays put.
export function hash(x, y, z = 0) {
  const s = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453;
  return s - Math.floor(s);
}
// A small seeded random generator.
export function rand(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------- 4x4 matrices, column-major like WebGL ----------
export const M4 = {
  I: () => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
  mul(a, b) {
    const o = new Array(16);
    for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) {
      o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
    }
    return o;
  },
  T: (x, y, z) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1],
  S: (x, y = x, z = x) => [x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1],
  Rz: a => { const c = Math.cos(a), s = Math.sin(a); return [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; },
  Rx: a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]; },
  Ry: a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]; },
  // Move, turn around z, then scale: how most things are placed.
  place: (x, y, z, angle = 0, sx = 1, sy = sx, sz = sx) => M4.mul(M4.mul(M4.T(x, y, z), M4.Rz(angle)), M4.S(sx, sy, sz)),
  invert(m) {
    const [a00, a01, a02, a03, a10, a11, a12, a13, a20, a21, a22, a23, a30, a31, a32, a33] = m;
    const b00 = a00 * a11 - a01 * a10, b01 = a00 * a12 - a02 * a10, b02 = a00 * a13 - a03 * a10, b03 = a01 * a12 - a02 * a11;
    const b04 = a01 * a13 - a03 * a11, b05 = a02 * a13 - a03 * a12, b06 = a20 * a31 - a21 * a30, b07 = a20 * a32 - a22 * a30;
    const b08 = a20 * a33 - a23 * a30, b09 = a21 * a32 - a22 * a31, b10 = a21 * a33 - a23 * a31, b11 = a22 * a33 - a23 * a32;
    const det = b00 * b11 - b01 * b10 + b02 * b09 + b03 * b08 - b04 * b07 + b05 * b06;
    if (!det) return M4.I();
    const d = 1 / det;
    return [
      (a11 * b11 - a12 * b10 + a13 * b09) * d, (a02 * b10 - a01 * b11 - a03 * b09) * d, (a31 * b05 - a32 * b04 + a33 * b03) * d, (a22 * b04 - a21 * b05 - a23 * b03) * d,
      (a12 * b08 - a10 * b11 - a13 * b07) * d, (a00 * b11 - a02 * b08 + a03 * b07) * d, (a32 * b02 - a30 * b05 - a33 * b01) * d, (a20 * b05 - a22 * b02 + a23 * b01) * d,
      (a10 * b10 - a11 * b08 + a13 * b06) * d, (a01 * b08 - a00 * b10 - a03 * b06) * d, (a30 * b04 - a31 * b02 + a33 * b00) * d, (a21 * b02 - a20 * b04 - a23 * b00) * d,
      (a11 * b07 - a10 * b09 - a12 * b06) * d, (a00 * b09 - a01 * b07 + a02 * b06) * d, (a31 * b01 - a30 * b03 - a32 * b00) * d, (a20 * b03 - a21 * b01 + a22 * b00) * d
    ];
  },
  lookAt(eye, target, up) {
    const f = norm(sub(target, eye)), s = norm(cross(f, up)), u = cross(s, f);
    return [s[0], u[0], -f[0], 0, s[1], u[1], -f[1], 0, s[2], u[2], -f[2], 0, -dot(s, eye), -dot(u, eye), dot(f, eye), 1];
  },
  perspective(fovy, aspect, near, far) {
    const f = 1 / Math.tan(fovy / 2), nf = 1 / (near - far);
    return [f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) * nf, -1, 0, 0, 2 * far * near * nf, 0];
  },
  ortho(l, r, b, t, n, f) {
    return [2 / (r - l), 0, 0, 0, 0, 2 / (t - b), 0, 0, 0, 0, -2 / (f - n), 0, -(r + l) / (r - l), -(t + b) / (t - b), -(f + n) / (f - n), 1];
  },
  // A point through a matrix, with the perspective divide.
  point(m, p) {
    const x = m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], y = m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13];
    const z = m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14], w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15];
    return [x / w, y / w, z / w, w];
  }
};
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const scale = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const norm = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

// The matrix that turns normals: the cofactors of the 3x3 part (the inverse transpose, up to its length).
function normalMatrix(m) {
  const a00 = m[0], a01 = m[4], a02 = m[8], a10 = m[1], a11 = m[5], a12 = m[9], a20 = m[2], a21 = m[6], a22 = m[10];
  const c = [
    a11 * a22 - a12 * a21, -(a10 * a22 - a12 * a20), a10 * a21 - a11 * a20,
    -(a01 * a22 - a02 * a21), a00 * a22 - a02 * a20, -(a00 * a21 - a01 * a20),
    a01 * a12 - a02 * a11, -(a00 * a12 - a02 * a10), a00 * a11 - a01 * a10
  ];
  const det = a00 * c[0] + a01 * c[1] + a02 * c[2];
  return det < 0 ? c.map(v => -v) : c;
}

// ---------- The builder: collects triangles, with a colour, wind and glow that you set as you go ----------
export function builder() {
  const data = [];
  let colour = [1, 1, 1], wind = 0, windBase = 0, glow = 0, vary = 0, matrix = null, normals = null;
  const stack = [];

  function vert(p, n, c = colour) {
    let [x, y, z] = p, [nx, ny, nz] = n;
    if (matrix) {
      const m = matrix, N = normals;
      const X = m[0] * x + m[4] * y + m[8] * z + m[12], Y = m[1] * x + m[5] * y + m[9] * z + m[13], Z = m[2] * x + m[6] * y + m[10] * z + m[14];
      const NX = N[0] * nx + N[1] * ny + N[2] * nz, NY = N[3] * nx + N[4] * ny + N[5] * nz, NZ = N[6] * nx + N[7] * ny + N[8] * nz;
      x = X; y = Y; z = Z; nx = NX; ny = NY; nz = NZ;
    }
    const l = Math.hypot(nx, ny, nz) || 1;
    let [r, g, bl] = c;
    if (vary) { const k = 1 + (hash(x * 1.7, y * 1.7, z * 1.7) - 0.5) * vary; r *= k; g *= k; bl *= k; }
    data.push(x, y, z, nx / l, ny / l, nz / l, Math.min(1, r), Math.min(1, g), Math.min(1, bl), wind ? wind * Math.max(0, z - windBase) : 0, glow);
  }
  const face = (a, b, c) => norm(cross(sub(b, a), sub(c, a)));
  function tri(a, b, c, na, nb, nc, ca, cb, cc) {
    if (!na) na = nb = nc = face(a, b, c);
    vert(a, na, ca); vert(b, nb || na, cb || ca); vert(c, nc || na, cc || ca);
  }
  function quad(a, b, c, d, n, col) {
    const k = col ? rgb(col) : colour;
    const m = n || face(a, b, c);
    tri(a, b, c, m, m, m, k, k, k);
    tri(a, c, d, m, m, m, k, k, k);
  }
  // A quad whose corners each have their own normal and colour (rounded edges).
  function quadN(a, na, ca, b, nb, cb, c, nc, cc, d, nd, cd) {
    tri(a, b, c, na, nb, nc, ca, cb, cc);
    tri(a, c, d, na, nc, nd, ca, cc, cd);
  }
  // A smooth surface from rows of points. `inside(j, i)` gives a point inside the shape, so the normals point out.
  function surface(rows, {wrap = true, inside, paint} = {}) {
    const J = rows.length, I = rows[0].length;
    const at = (j, i) => rows[Math.max(0, Math.min(J - 1, j))][wrap ? (i + I) % I : Math.max(0, Math.min(I - 1, i))];
    const normal = (j, i) => {
      const p = rows[j][i];
      let n = cross(sub(at(j, i + 1), at(j, i - 1)), sub(at(j + 1, i), at(j - 1, i)));
      const into = inside ? sub(p, inside(j, i)) : [0, 0, 1];
      if (Math.hypot(...n) < 1e-9) n = into;
      return dot(n, into) < 0 ? scale(n, -1) : n;
    };
    const N = rows.map((row, j) => row.map((_, i) => normal(j, i)));
    const C = rows.map((row, j) => row.map((p, i) => (paint ? rgb(paint(j, i, p)) : colour)));
    const last = wrap ? I : I - 1;
    for (let j = 0; j < J - 1; j++) for (let i = 0; i < last; i++) {
      const i2 = (i + 1) % I;
      quadN(rows[j][i], N[j][i], C[j][i], rows[j][i2], N[j][i2], C[j][i2], rows[j + 1][i2], N[j + 1][i2], C[j + 1][i2], rows[j + 1][i], N[j + 1][i], C[j + 1][i]);
    }
  }

  const b = {
    data,
    get count() { return data.length / STRIDE; },
    color(c) { colour = rgb(c); return b; },
    wind(w, base = 0) { wind = w; windBase = base; return b; },
    glow(g) { glow = g; return b; },
    vary(v) { vary = v; return b; },
    push(m) {
      stack.push([matrix, normals]);
      matrix = matrix ? M4.mul(matrix, m) : m;
      normals = normalMatrix(matrix);
      return b;
    },
    pop() { [matrix, normals] = stack.pop(); return b; },
    at(x, y, z = 0, angle = 0, sx = 1, sy = sx, sz = sx) { return b.push(M4.place(x, y, z, angle, sx, sy, sz)); },
    tri, quad, quadN, surface,
    // A flat polygon; with `n` its normal, otherwise from its corners (pass them anticlockwise seen from outside).
    poly(pts, n, col) {
      const m = n || face(pts[0], pts[1], pts[2]);
      const k = col ? rgb(col) : colour;
      for (let i = 1; i < pts.length - 1; i++) tri(pts[0], pts[i], pts[i + 1], m, m, m, k, k, k);
      return b;
    },
    // A flat ellipse lying on the ground (or anything flat facing up).
    disc(cx, cy, z, rx, ry = rx, seg = 16, col) {
      const k = col ? rgb(col) : colour, up = [0, 0, 1];
      for (let i = 0; i < seg; i++) {
        const a = i / seg * Math.PI * 2, c = (i + 1) / seg * Math.PI * 2;
        tri([cx, cy, z], [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, z], [cx + Math.cos(c) * rx, cy + Math.sin(c) * ry, z], up, up, up, k, k, k);
      }
      return b;
    },
    // A plain box. `top` colours the lid, `side` the walls.
    box(x0, y0, z0, x1, y1, z1, top, side = top, bottom = false) {
      const T = rgb(top), S = rgb(side);
      quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1], T);
      quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [0, -1, 0], S);
      quad([x1, y1, z0], [x0, y1, z0], [x0, y1, z1], [x1, y1, z1], [0, 1, 0], S);
      quad([x0, y1, z0], [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [-1, 0, 0], S);
      quad([x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1], [1, 0, 0], S);
      if (bottom) quad([x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [x1, y0, z0], [0, 0, -1], S);
      return b;
    },
    // A box with soft, rounded edges: the edge strips blend the light of both sides.
    rbox(x0, y0, z0, x1, y1, z1, r, top, side = top) {
      r = Math.max(0.001, Math.min(r, (x1 - x0) / 2 - 1e-4, (y1 - y0) / 2 - 1e-4, (z1 - z0) / 2 - 1e-4));
      const T = rgb(top), S = rgb(side);
      const X0 = x0 + r, X1 = x1 - r, Y0 = y0 + r, Y1 = y1 - r, Z0 = z0 + r, Z1 = z1 - r;
      const U = [0, 0, 1], D = [0, 0, -1], So = [0, -1, 0], No = [0, 1, 0], W = [-1, 0, 0], E = [1, 0, 0];
      const q = (a, na, ca, bb, nb, cb, c, nc, cc, d, nd, cd) => quadN(a, na, ca, bb, nb, cb, c, nc, cc, d, nd, cd);
      // Faces.
      q([X0, Y0, z1], U, T, [X1, Y0, z1], U, T, [X1, Y1, z1], U, T, [X0, Y1, z1], U, T);
      q([X0, Y0, z0], D, S, [X0, Y1, z0], D, S, [X1, Y1, z0], D, S, [X1, Y0, z0], D, S);
      q([X0, y0, Z0], So, S, [X1, y0, Z0], So, S, [X1, y0, Z1], So, S, [X0, y0, Z1], So, S);
      q([X1, y1, Z0], No, S, [X0, y1, Z0], No, S, [X0, y1, Z1], No, S, [X1, y1, Z1], No, S);
      q([x0, Y1, Z0], W, S, [x0, Y0, Z0], W, S, [x0, Y0, Z1], W, S, [x0, Y1, Z1], W, S);
      q([x1, Y0, Z0], E, S, [x1, Y1, Z0], E, S, [x1, Y1, Z1], E, S, [x1, Y0, Z1], E, S);
      // Edges along the top.
      q([X0, Y0, z1], U, T, [X1, Y0, z1], U, T, [X1, y0, Z1], So, S, [X0, y0, Z1], So, S);
      q([X1, Y1, z1], U, T, [X0, Y1, z1], U, T, [X0, y1, Z1], No, S, [X1, y1, Z1], No, S);
      q([X0, Y1, z1], U, T, [X0, Y0, z1], U, T, [x0, Y0, Z1], W, S, [x0, Y1, Z1], W, S);
      q([X1, Y0, z1], U, T, [X1, Y1, z1], U, T, [x1, Y1, Z1], E, S, [x1, Y0, Z1], E, S);
      // Edges along the bottom.
      q([X0, Y0, z0], D, S, [X1, Y0, z0], D, S, [X1, y0, Z0], So, S, [X0, y0, Z0], So, S);
      q([X1, Y1, z0], D, S, [X0, Y1, z0], D, S, [X0, y1, Z0], No, S, [X1, y1, Z0], No, S);
      q([X0, Y1, z0], D, S, [X0, Y0, z0], D, S, [x0, Y0, Z0], W, S, [x0, Y1, Z0], W, S);
      q([X1, Y0, z0], D, S, [X1, Y1, z0], D, S, [x1, Y1, Z0], E, S, [x1, Y0, Z0], E, S);
      // Upright edges.
      q([X1, y0, Z0], So, S, [X1, y0, Z1], So, S, [x1, Y0, Z1], E, S, [x1, Y0, Z0], E, S);
      q([x1, Y1, Z0], E, S, [x1, Y1, Z1], E, S, [X1, y1, Z1], No, S, [X1, y1, Z0], No, S);
      q([X0, y1, Z0], No, S, [X0, y1, Z1], No, S, [x0, Y1, Z1], W, S, [x0, Y1, Z0], W, S);
      q([x0, Y0, Z0], W, S, [x0, Y0, Z1], W, S, [X0, y0, Z1], So, S, [X0, y0, Z0], So, S);
      // Corners.
      for (const [X, Y, sx, sy] of [[X0, Y0, -1, -1], [X1, Y0, 1, -1], [X1, Y1, 1, 1], [X0, Y1, -1, 1]]) {
        const ny = [0, sy, 0], nx = [sx, 0, 0], ex = sx < 0 ? x0 : x1, ey = sy < 0 ? y0 : y1;
        tri([X, Y, z1], [X, ey, Z1], [ex, Y, Z1], U, ny, nx, T, S, S);
        tri([X, Y, z0], [X, ey, Z0], [ex, Y, Z0], D, ny, nx, S, S, S);
      }
      return b;
    },
    // An upright cylinder or cone (r1 = 0) with smooth sides. top: false leaves it open.
    cylinder(cx, cy, z0, z1, r0, r1 = r0, seg = 12, side, top, {bottom = false, smooth = true, phase = 0} = {}) {
      const S = side ? rgb(side) : colour, T = top === false ? null : rgb(top || side || colour);
      const slope = (r0 - r1) / Math.max(1e-6, z1 - z0);
      for (let i = 0; i < seg; i++) {
        const a0 = phase + i / seg * Math.PI * 2, a1 = phase + (i + 1) / seg * Math.PI * 2;
        const c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1);
        let n0 = [c0, s0, slope], n1 = [c1, s1, slope];
        if (!smooth) { const am = (a0 + a1) / 2; n0 = n1 = [Math.cos(am), Math.sin(am), slope]; }
        quadN([cx + c0 * r0, cy + s0 * r0, z0], n0, S, [cx + c1 * r0, cy + s1 * r0, z0], n1, S,
          [cx + c1 * r1, cy + s1 * r1, z1], n1, S, [cx + c0 * r1, cy + s0 * r1, z1], n0, S);
        if (T && r1 > 0) tri([cx, cy, z1], [cx + c0 * r1, cy + s0 * r1, z1], [cx + c1 * r1, cy + s1 * r1, z1], [0, 0, 1], [0, 0, 1], [0, 0, 1], T, T, T);
        if (bottom) tri([cx, cy, z0], [cx + c1 * r0, cy + s1 * r0, z0], [cx + c0 * r0, cy + s0 * r0, z0], [0, 0, -1], [0, 0, -1], [0, 0, -1], S, S, S);
      }
      return b;
    },
    cone(cx, cy, z0, z1, r, seg = 10, col) { return b.cylinder(cx, cy, z0, z1, r, 0, seg, col, false); },
    // A smooth egg shape; `paint(ux, uy, uz)` may colour it by direction (spots, stripes, a white belly).
    ellipsoid(cx, cy, cz, rx, ry, rz, seg = 12, rings = 8, {paint, from = -Math.PI / 2, to = Math.PI / 2} = {}) {
      const rows = [];
      for (let j = 0; j <= rings; j++) {
        const lat = from + (to - from) * j / rings, row = [];
        for (let i = 0; i < seg; i++) {
          const lon = i / seg * Math.PI * 2;
          row.push([cx + Math.cos(lat) * Math.cos(lon) * rx, cy + Math.cos(lat) * Math.sin(lon) * ry, cz + Math.sin(lat) * rz]);
        }
        rows.push(row);
      }
      const unit = p => [(p[0] - cx) / rx, (p[1] - cy) / ry, (p[2] - cz) / rz];
      // Exact normals of an ellipsoid, so even a few facets look round.
      const N = rows.map(row => row.map(p => { const u = unit(p); return [u[0] / rx, u[1] / ry, u[2] / rz]; }));
      const C = rows.map(row => row.map(p => (paint ? rgb(paint(...unit(p))) : colour)));
      for (let j = 0; j < rings; j++) for (let i = 0; i < seg; i++) {
        const i2 = (i + 1) % seg;
        quadN(rows[j][i], N[j][i], C[j][i], rows[j][i2], N[j][i2], C[j][i2], rows[j + 1][i2], N[j + 1][i2], C[j + 1][i2], rows[j + 1][i], N[j + 1][i], C[j + 1][i]);
      }
      return b;
    },
    sphere(cx, cy, cz, r, seg = 12, rings = 8, opts) { return b.ellipsoid(cx, cy, cz, r, r, r, seg, rings, opts); },
    // A lumpy ball, like a cartoon tree crown or a bush.
    blob(cx, cy, cz, r, seed = 1, bump = 0.12, seg = 14, rings = 9, squash = 1) {
      const rows = [], k = seed * 1.37;
      for (let j = 0; j <= rings; j++) {
        const lat = -Math.PI / 2 + Math.PI * j / rings, row = [];
        for (let i = 0; i < seg; i++) {
          const lon = i / seg * Math.PI * 2;
          const u = [Math.cos(lat) * Math.cos(lon), Math.cos(lat) * Math.sin(lon), Math.sin(lat)];
          const n = Math.sin(u[0] * 3.1 + k) * Math.sin(u[1] * 2.7 + k * 2) * Math.sin(u[2] * 2.3 + k * 3) + Math.sin(u[0] * 5.3 - k) * 0.35;
          const rr = r * (1 + bump * n);
          row.push([cx + u[0] * rr, cy + u[1] * rr, cz + u[2] * rr * squash]);
        }
        rows.push(row);
      }
      surface(rows, {inside: () => [cx, cy, cz]});
      return b;
    },
    // Turns a profile ([radius, height] from bottom to top) around an upright axis: pots, cans, a windmill.
    // ribs > 0 gives it grooves, like a pumpkin.
    // The profile runs up the outside of the shape: outward is to the right as you walk it.
    lathe(cx, cy, profile, seg = 16, {ribs = 0, depth = 0, phase = 0, paint} = {}) {
      const angle = i => phase + i / seg * Math.PI * 2;
      const rows = profile.map(([r, z]) => Array.from({length: seg}, (_, i) => {
        const a = angle(i), rr = r * (1 - depth * (0.5 - 0.5 * Math.cos(a * ribs)));
        return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, z];
      }));
      const out = profile.map((_, j) => {
        const [r0, z0] = profile[Math.max(0, j - 1)], [r1, z1] = profile[Math.min(profile.length - 1, j + 1)];
        const l = Math.hypot(r1 - r0, z1 - z0) || 1;
        return [(z1 - z0) / l, -(r1 - r0) / l];
      });
      surface(rows, {paint, inside: (j, i) => {
        const [nr, nz] = out[j], a = angle(i), p = rows[j][i];
        return [p[0] - Math.cos(a) * nr * 0.01, p[1] - Math.sin(a) * nr * 0.01, p[2] - nz * 0.01];
      }});
      return b;
    },
    // A round tube through points (tails, stems, handles).
    tube(points, radius, seg = 8) {
      const rows = points.map((p, j) => {
        const next = points[Math.min(points.length - 1, j + 1)], prev = points[Math.max(0, j - 1)];
        const dir = norm(sub(next, prev));
        const helper = Math.abs(dir[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1];
        const u = norm(cross(dir, helper)), v = cross(dir, u);
        const r = typeof radius === 'function' ? radius(j / (points.length - 1)) : radius;
        return Array.from({length: seg}, (_, i) => {
          const a = i / seg * Math.PI * 2;
          return add(p, add(scale(u, Math.cos(a) * r), scale(v, Math.sin(a) * r)));
        });
      });
      surface(rows, {inside: j => points[j]});
      return b;
    },
    // A ring (wheels, yarn). It stands upright and faces `angle` (0 = it faces y).
    torus(cx, cy, cz, R, r, angle = 0, segR = 16, segr = 8) {
      const c = Math.cos(angle), s = Math.sin(angle);
      const centre = t => [cx + Math.cos(t) * R * c, cy + Math.cos(t) * R * s, cz + Math.sin(t) * R];
      const rows = [];
      for (let j = 0; j <= segR; j++) {
        const t = j / segR * Math.PI * 2, m = centre(t);
        const out = [Math.cos(t) * c, Math.cos(t) * s, Math.sin(t)], side = [-s, c, 0];
        rows.push(Array.from({length: segr}, (_, i) => {
          const a = i / segr * Math.PI * 2;
          return add(m, add(scale(out, Math.cos(a) * r), scale(side, Math.sin(a) * r)));
        }));
      }
      surface(rows, {inside: j => centre(j / segR * Math.PI * 2)});
      return b;
    },
    // A thick slab from four top corners: roof panels, planks. It is `t` thick, below its top.
    slab(p0, p1, p2, p3, t, top, side = top) {
      const n = norm(cross(sub(p1, p0), sub(p3, p0)));
      const up = n[2] < 0 ? scale(n, -1) : n, down = scale(up, -t);
      const q = [p0, p1, p2, p3].map(p => add(p, down));
      const mid = [0, 1, 2].map(i => (p0[i] + p1[i] + p2[i] + p3[i] + q[0][i] + q[1][i] + q[2][i] + q[3][i]) / 8);
      const out = pts => { const f = norm(cross(sub(pts[1], pts[0]), sub(pts[2], pts[0]))); const c = pts.reduce((s, p) => add(s, scale(p, 1 / pts.length)), [0, 0, 0]); return dot(f, sub(c, mid)) < 0 ? scale(f, -1) : f; };
      const tops = [p0, p1, p2, p3];
      quad(p0, p1, p2, p3, up, top);
      quad(q[0], q[1], q[2], q[3], scale(up, -1), side);
      for (let i = 0; i < 4; i++) {
        const j = (i + 1) % 4, f = [tops[i], tops[j], q[j], q[i]];
        quad(...f, out(f), side);
      }
      return b;
    },
    // A wall shaped like a polygon (gable ends): points [u, z] along the line from (x0, y0) to (x1, y1), `t` thick.
    wall(x0, y0, x1, y1, outline, t, col) {
      const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, nx = uy, ny = -ux;
      const pt = ([u, z], off) => [x0 + ux * u + nx * off, y0 + uy * u + ny * off, z];
      const front = outline.map(p => pt(p, t / 2)), back = outline.map(p => pt(p, -t / 2));
      b.poly(front, [nx, ny, 0], col);
      b.poly(back.slice().reverse(), [-nx, -ny, 0], col);
      // The rim: each edge faces away from the middle of the outline.
      const mu = outline.reduce((s, [u]) => s + u, 0) / outline.length, mz = outline.reduce((s, [, z]) => s + z, 0) / outline.length;
      for (let i = 0; i < outline.length; i++) {
        const j = (i + 1) % outline.length, [ua, za] = outline[i], [ub, zb] = outline[j];
        let ou = zb - za, oz = -(ub - ua);
        if (ou * ((ua + ub) / 2 - mu) + oz * ((za + zb) / 2 - mz) < 0) { ou = -ou; oz = -oz; }
        quad(front[i], front[j], back[j], back[i], norm([ux * ou, uy * ou, oz]), col);
      }
      return b;
    },
    // A flat strip along points on the ground (paths); round ends and joints.
    ribbon(points, half, z, col) {
      const k = col ? rgb(col) : colour, up = [0, 0, 1];
      for (let i = 0; i < points.length - 1; i++) {
        const [ax, ay] = points[i], [bx, by] = points[i + 1];
        const l = Math.hypot(bx - ax, by - ay) || 1, nx = -(by - ay) / l * half, ny = (bx - ax) / l * half;
        quad([ax + nx, ay + ny, z], [ax - nx, ay - ny, z], [bx - nx, by - ny, z], [bx + nx, by + ny, z], up, k);
      }
      for (const [x, y] of points) b.disc(x, y, z, half, half, 14, k);
      return b;
    },
    // Copies another builder's triangles in, through the current transform.
    add(other) {
      const d = other.data || other;
      const keep = [wind, glow, vary];
      wind = 0; vary = 0;
      for (let i = 0; i < d.length; i += STRIDE) {
        glow = d[i + 10];
        vert([d[i], d[i + 1], d[i + 2]], [d[i + 3], d[i + 4], d[i + 5]], [d[i + 6], d[i + 7], d[i + 8]]);
        data[data.length - 2] = d[i + 9];
      }
      [wind, glow, vary] = keep;
      return b;
    }
  };
  return b;
}

// ---------- Picking: which triangle does a ray hit first ----------
// Möller–Trumbore; returns the distance along the ray, or Infinity.
export function rayTriangle(o, d, a, b, c) {
  const e1 = sub(b, a), e2 = sub(c, a), p = cross(d, e2), det = dot(e1, p);
  if (Math.abs(det) < 1e-9) return Infinity;
  const inv = 1 / det, s = sub(o, a), u = dot(s, p) * inv;
  if (u < 0 || u > 1) return Infinity;
  const q = cross(s, e1), v = dot(d, q) * inv;
  if (v < 0 || u + v > 1) return Infinity;
  const t = dot(e2, q) * inv;
  return t > 1e-6 ? t : Infinity;
}
export function rayBox(o, d, box) {
  let near = -Infinity, far = Infinity;
  for (let i = 0; i < 3; i++) {
    if (Math.abs(d[i]) < 1e-12) { if (o[i] < box[0][i] || o[i] > box[1][i]) return Infinity; continue; }
    let t0 = (box[0][i] - o[i]) / d[i], t1 = (box[1][i] - o[i]) / d[i];
    if (t0 > t1) [t0, t1] = [t1, t0];
    near = Math.max(near, t0); far = Math.min(far, t1);
    if (near > far) return Infinity;
  }
  return far < 0 ? Infinity : Math.max(0, near);
}
// The bounding box of vertex data.
export function boundsOf(data) {
  const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < data.length; i += STRIDE) for (let k = 0; k < 3; k++) {
    const v = data[i + k];
    if (v < lo[k]) lo[k] = v;
    if (v > hi[k]) hi[k] = v;
  }
  return [lo, hi];
}
// The nearest hit of a ray on vertex data, or Infinity.
export function rayMesh(o, d, data, box = boundsOf(data)) {
  if (rayBox(o, d, box) === Infinity) return Infinity;
  let best = Infinity;
  for (let i = 0; i < data.length; i += STRIDE * 3) {
    const t = rayTriangle(o, d, [data[i], data[i + 1], data[i + 2]], [data[i + STRIDE], data[i + STRIDE + 1], data[i + STRIDE + 2]],
      [data[i + STRIDE * 2], data[i + STRIDE * 2 + 1], data[i + STRIDE * 2 + 2]]);
    if (t < best) best = t;
  }
  return best;
}
