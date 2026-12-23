// The trophies as real cups that turn in the light: one model with cat ears, drawn with WebGL. It is used for the
// cups around the cat on a profile, in the cabinet, and for the one you hold in your hand (profile.mjs, unlock.mjs).
// Without WebGL everything falls back on the flat drawing of trophies.mjs.
//
// The metal is not photographed but painted: the light of a small studio (a big lamp on the left, a strip on the right)
// picks a place on the four colours of the flat drawing. So both belong to each other. `fill` pours the metal in up to
// a level; what is above it is glass. That is how far you are.
import {metal, signs} from './trophies.mjs';

// ---------- The model ----------
const TAU = Math.PI * 2, clamp = (value, low = 0, high = 1) => Math.min(high, Math.max(low, value));
const norm = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const CUP = 0, METAL = 1, INSIDE = 2, FOOT = 3, POOL = 4;
// Through a few points, smoothly.
function smooth(points, steps) {
  const out = [];
  for (let i = 0; i < points.length - 1; i++) {
    const [a, b, c, d] = [points[Math.max(0, i - 1)], points[i], points[i + 1], points[Math.min(points.length - 1, i + 2)]];
    for (let s = 0; s < steps; s++) { const t = s / steps; out.push(b.map((_, k) => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t))); }
  }
  return [...out, points.at(-1)];
}
// How high the ears stand at this turn of the rim. They are a part of the cup, not something stuck on it.
const earAt = turn => { let high = 0; for (const side of [-1, 1]) { const off = Math.atan2(Math.sin(turn - side * 1.06), Math.cos(turn - side * 1.06)) / .62, up = 1.1 - Math.sqrt(off * off * 1.18 + .014); high = Math.max(high, (up + Math.sqrt(up * up + .008)) / 2 - .003); } return .37 * high; };
function build() {
  const data = [], index = [];
  let count = 0;
  const vertex = (p, n, mat, ao) => { data.push(...p, ...norm(n), mat, ao); return count++; };
  // A sheet of rings: at(u, v) gives [place, normal, ao].
  function sheet(us, vs, mat, at, flip) {
    const first = count;
    for (const v of vs) for (const u of us) { const [p, n, ao = 1] = at(u, v); vertex(p, n, mat, ao); }
    const w = us.length;
    for (let j = 0; j < vs.length - 1; j++) for (let i = 0; i < w - 1; i++) { const a = first + j * w + i, b = a + 1, c = a + w, d = c + 1; index.push(...(flip ? [a, c, b, b, c, d] : [a, b, c, b, d, c])); }
  }
  const round = n => Array.from({length: n + 1}, (_, i) => i / n * TAU), rows = n => Array.from({length: n + 1}, (_, i) => i / n);
  // Turned on a lathe: points are [radius, height, ao].
  function lathe(points, mat, segments, flip) {
    sheet(round(segments), points.map((_, i) => i), mat, (turn, i) => {
      const [r, y, ao = 1] = points[i], [r0, y0] = points[Math.max(0, i - 1)], [r1, y1] = points[Math.min(points.length - 1, i + 1)], s = Math.sin(turn), c = Math.cos(turn), side = flip ? -1 : 1;
      return [[r * s, y, r * c], [(y1 - y0) * s * side, (r0 - r1) * side, (y1 - y0) * c * side], ao];
    }, flip);
  }
  const wall = smooth([[.12, -.44], [.27, -.385], [.43, -.265], [.555, -.06], [.625, .18], [.66, .42], [.682, .6], [.7, .74]], 4), thick = .05;
  // Outside and inside of the bowl; the last part of both stretches up into the ears.
  const lift = rows(5);
  const shell = (points, mat, flip, dark) => {
    const all = [...points.map(([r, y]) => ({r, y, t: 0})), ...lift.slice(1).map(t => ({r: points.at(-1)[0] + (flip ? .012 : .02) * t, y: points.at(-1)[1], t}))];
    sheet(round(96), all.map((_, i) => i), mat, (turn, i) => {
      const {r, y, t} = all[i], ear = earAt(turn), high = y + t * ear, before = all[Math.max(0, i - 1)], after = all[Math.min(all.length - 1, i + 1)];
      const dy = after.y + after.t * Math.max(ear, .04) - before.y - before.t * Math.max(ear, .04) || .05, dr = after.r - before.r, s = Math.sin(turn), c = Math.cos(turn), side = flip ? -1 : 1;
      return [[r * s, high, r * c], [dy * s * side, -dr * side, dy * c * side], dark(high)];
    }, flip);
  };
  shell(wall, CUP, false, y => clamp(.62 + (y + .44) * 1.3, .55, 1));
  shell(wall.slice(2).map(([r, y], i) => [Math.max(.02, r - thick - (i ? 0 : .06)), y + (i ? 0 : .06)]), INSIDE, true, y => clamp(.2 + (y + .3) * .72, .18, 1));
  // A rolled rim that follows the ears.
  const edge = turn => { const ear = earAt(turn), r = .7 - thick / 2 + .008; return [(r + .015 * Math.min(1, ear * 3)) * Math.sin(turn), .745 + ear, (r + .015 * Math.min(1, ear * 3)) * Math.cos(turn)]; };
  sheet(round(144), rows(9), METAL, (turn, v) => {
    const p = edge(turn), ahead = edge(turn + .01), back = edge(turn - .01), along = norm(ahead.map((x, i) => x - back[i])), out = norm([Math.sin(turn), 0, Math.cos(turn)]), up = norm(cross(along, out)), a = v * TAU, r = .034;
    const n = out.map((x, i) => x * Math.cos(a) + up[i] * Math.sin(a));
    return [p.map((x, i) => x + n[i] * r), n, 1];
  });
  // The handles.
  const bow = smooth([[.63, .5], [.79, .575], [.945, .535], [1.005, .4], [.975, .22], [.86, .06], [.7, -.045], [.52, -.105]], 5);
  for (const side of [-1, 1]) sheet(round(14), bow.map((_, i) => i), METAL, (a, i) => {
    const [x, y] = bow[i], [x0, y0] = bow[Math.max(0, i - 1)], [x1, y1] = bow[Math.min(bow.length - 1, i + 1)], [tx, ty] = norm([x1 - x0, y1 - y0]), part = i / (bow.length - 1), fat = .05 + .022 * Math.sin(part * Math.PI);
    const nx = -ty * Math.cos(a), ny = tx * Math.cos(a), nz = Math.sin(a);
    return [[side * (x + nx * fat), y + ny * fat, nz * fat * 1.35], [side * nx, ny, nz / 1.35], .82 + .18 * Math.sin(part * Math.PI)];
  }, side > 0);
  // Stem with a knob, and a wide foot.
  lathe([...smooth([[.31, -.752, .8], [.3, -.728, .9], [.2, -.7, .8], [.105, -.655, .6], [.078, -.61, .5]], 3), ...smooth([[.078, -.61, .5], [.125, -.585, .8], [.142, -.545, .95], [.125, -.505, .8], [.08, -.482, .5]], 3), ...smooth([[.08, -.482, .5], [.1, -.455, .5], [.17, -.425, .5]], 2)], METAL, 40);
  // The block it stands on.
  lathe([[0, -1.0, .4], [.4, -1.0, .4], [.4, -1.0, .6], [.425, -.985, .8], [.43, -.96, .9], [.43, -.96, 1], [.43, -.8, 1], [.43, -.8, 1], [.42, -.768, 1], [.395, -.752, 1], [.395, -.752, .95], [.31, -.75, .55], [0, -.75, .5]], FOOT, 56);
  // The surface of what is poured in. The painter puts it at the right height; the radius is in parts of the bowl there.
  sheet(round(40), rows(3), POOL, (turn, v) => [[v * Math.sin(turn), 0, v * Math.cos(turn)], [0, 1, 0], 1]);
  return {data: new Float32Array(data), index: new Uint16Array(index), walls: Array.from({length: 10}, (_, i) => wide(-.44 + i / 9 * 1.18))};
  function wide(y) { const at = wall.findIndex(point => point[1] >= y); if (at <= 0) return 0; const [r0, y0] = wall[at - 1], [r1, y1] = wall[at]; return Math.max(0, r0 + (r1 - r0) * (y - y0) / (y1 - y0) - thick); }
}
let model = null;
export const cupModel = () => model ||= build();

// ---------- The paint ----------
const vertexCode = `
attribute vec3 place; attribute vec3 normal; attribute vec2 kind;
uniform mat4 project; uniform mat3 turn; uniform vec3 shift, up; uniform vec2 pool; uniform float stretch, time;
varying vec3 vPlace; varying vec3 vNormal; varying vec3 vObject; varying vec2 vKind;
void main() {
  vec3 p = place;
  // What is poured in stays level, also when you tip the cup.
  if (kind.x > 3.5) { p.xz *= pool.y; p.y = pool.x - (up.x * p.x + up.z * p.z) / up.y; }
  vObject = p; vKind = kind;
  p.y = -1.0 + (p.y + 1.0) * stretch; p.xz *= 1.0 / sqrt(stretch);
  vNormal = turn * normal; vPlace = turn * p;
  gl_Position = project * vec4(vPlace, 1.0);
  gl_Position.xy = gl_Position.xy * shift.z + shift.xy * gl_Position.w;
}`;
const fragmentCode = `
precision highp float;
varying vec3 vPlace; varying vec3 vNormal; varying vec3 vObject; varying vec2 vKind;
uniform vec3 eye, up; uniform mat3 turn; uniform sampler2D emblem; uniform vec3 body, dark, light, deep, room; uniform vec2 pool; uniform float walls[10];
uniform float fill, time, alpha, glow, sway, dim, fine, clear;
float inside(float x, float a, float b) { return smoothstep(-b, b, a - abs(x)); }
// How wide the bowl is at this height, on the inside.
float bowl(float y) {
  float q = (y + .44) / 1.18 * 9., r = 0.;
  if (q > 0. && q < 9.1) for (int i = 0; i < 9; i++) if (q >= float(i)) r = mix(walls[i], walls[i + 1], min(1., q - float(i)));
  return r;
}
// The studio: what a mirror sees when it looks that way. A big window on the left, a strip of light on the right,
// a dark line where the wall meets the floor, and the floor itself, bright where the light falls.
float lamp(vec3 r, vec3 a, vec2 size, vec2 soft) {
  a = normalize(a);
  vec3 u = normalize(cross(vec3(0., 1., 0.), a)), v = cross(a, u);
  return step(0., dot(r, a)) * inside(dot(r, u), size.x, soft.x) * inside(dot(r, v), size.y, soft.y);
}
float hill(float x, float wide) { x /= wide; return exp(-x * x); }
float studio(vec3 r) {
  float sky = mix(.42, .95, smoothstep(0., .9, r.y)), ground = mix(.3, .74, smoothstep(.1, .62, -r.y)) - .3 * smoothstep(.6, 1., -r.y);
  float s = mix(ground, sky, smoothstep(-.06, .07, r.y));
  s -= .3 * exp(-pow((r.y + .1) * 9., 2.));
  // Round you it is light and dark by turns: that makes it metal instead of paint.
  float around = atan(r.x + sway, r.z), wall = 1. - r.y * r.y;
  s += wall * (.3 * hill(around + .95, .55) - .42 * hill(around + 1.95, .42) + .22 * hill(around + 2.8, .4) - .2 * hill(around - .7, .5) - .46 * hill(around - 2.05, .42) + .26 * hill(around - 2.85, .4));
  float bars = 1. - .8 * inside(dot(r, normalize(vec3(.62, 0., .62))) + .0, .012, .008);
  s += .95 * lamp(r, vec3(-.66 + sway, .42, .62), vec2(.2, .3), vec2(.03, .04)) * bars;
  s += .7 * lamp(r, vec3(.86 + sway, .12, .5), vec2(.055, .6), vec2(.025, .1));
  return s;
}
vec3 ramp(float s) {
  vec3 c = mix(deep, dark, smoothstep(.02, .32, s));
  c = mix(c, body, smoothstep(.3, .62, s));
  c = mix(c, light, smoothstep(.74, 1.06, s));
  return mix(c, vec3(1.), smoothstep(1.12, 1.6, s) * .9);
}
void main() {
  vec3 n = normalize(vNormal), look = normalize(eye - vPlace);
  bool back = dot(n, look) < 0.;
  float over = vObject.y - pool.x + (up.x * vObject.x + up.z * vObject.z) / up.y, wide = vKind.x > 3.5 ? bowl(vObject.y) : 1., mark = 0.;
  if (clear > .5) { if (back || over < 0. || vKind.x > 3.5) discard; }
  else if (over > .002 || vKind.x > 3.5 && (pool.y <= 0. || length(vObject.xz) > wide)) discard;
  if (back) n = -n;
  // The sign is pressed into the bowl, in front and behind.
  if (vKind.x < .5) {
    float side = vObject.z < 0. ? -1. : 1.;
    vec2 uv = vec2(vObject.x * side / .76 + .5, (vObject.y - .235) / .76 + .5);
    if (uv.x > 0. && uv.x < 1. && uv.y > 0. && uv.y < 1. && abs(vObject.z) > .12) {
      vec4 t = texture2D(emblem, uv);
      float e = 1.6 / 128.;
      vec2 slope = vec2(texture2D(emblem, uv + vec2(e, 0.)).r - texture2D(emblem, uv - vec2(e, 0.)).r, texture2D(emblem, uv + vec2(0., e)).r - texture2D(emblem, uv - vec2(0., e)).r);
      mark = t.g;
      n = normalize(n + turn * vec3(slope.x * side, slope.y, 0.) * 1.15);
    }
    // Two grooves under the rim, and flutes at the foot of the bowl. Only when you can see them.
    float groove = exp(-pow((vObject.y - .635) * 60., 2.)) * (vObject.y - .635) + exp(-pow((vObject.y - .575) * 60., 2.)) * (vObject.y - .575);
    float around = atan(vObject.x, vObject.z), flute = sin(around * 22.) * smoothstep(-.1, -.2, vObject.y) * (1. - mark);
    n = normalize(n + fine * (turn[1] * groove * 70. + turn * vec3(cos(around), 0., -sin(around)) * flute * .34));
  }
  float face = max(dot(n, look), 0.), rim = pow(1. - face, 3.);
  vec3 r = reflect(-look, n);
  float s = studio(r);
  if (clear > .5) {
    // Not filled yet: thin glass, brightest along its edges.
    float edge = pow(1. - face, 2.4), shine = smoothstep(1.05, 1.5, s), far = step(1.5, vKind.x) * step(vKind.x, 2.5);
    float a = clamp((.05 + .7 * edge + .75 * shine + .34 * mark) * mix(1., .45, far), 0., 1.);
    a = max(a, .85 * smoothstep(.022, 0., over) * step(.001, fill)) * alpha * (1. - dim * .5);
    gl_FragColor = vec4(mix(vec3(1., .98, .95), room, .25) * a, a);
    return;
  }
  float soft = .5 + .5 * dot(n, normalize(vec3(-.45, .7, .6)));
  vec3 color;
  if (vKind.x > 3.5) color = mix(mix(dark, body, .6), light, .45 + .3 * sin(vObject.x * 9. + time * 2.6) * sin(vObject.z * 8. - time * 2.1)) + smoothstep(.93, 1., length(vObject.xz) / wide) * .25;
  else if (vKind.x > 2.5) {
    // The block: dark lacquer with a plate of the same metal.
    vec3 wood = mix(vec3(.12, .065, .09), vec3(.36, .2, .23), soft * soft);
    color = wood + vec3(.95, .85, .85) * (smoothstep(.92, 1.6, s) * .4 + rim * .25);
    float plate = inside(vObject.x, .2, .01) * inside(vObject.y + .88, .062, .008) * step(0., vObject.z);
    color = mix(color, ramp(s * .55 + soft * .42), plate);
  } else {
    float tone = (s * .72 + soft * .32 + rim * .25) * mix(.4, 1., vKind.y);
    if (vKind.x > 1.5) tone *= .84;
    color = ramp(tone);
    // Inside the sign it is darker, like enamel.
    color = mix(color, mix(deep * .8, dark, clamp(tone * .8 - .16, 0., 1.)) + smoothstep(1.05, 1.6, s) * .4, mark * .94);
  }
  // The colour of the room along the edges, and in what stands further back.
  color += room * rim * .5 + body * glow * (.25 + rim);
  color = mix(color, room * .32, dim);
  gl_FragColor = vec4(color * alpha, alpha);
}`;
export const rgb = color => [1, 3, 5].map(i => parseInt(color.slice(i, i + 2), 16) / 255);
const palettes = Object.fromEntries(Object.entries(metal).map(([tier, colors]) => [tier, colors.map(rgb)]));

// The sign of a trophy as a relief: red is how high it lies (soft), green where it is.
function relief(id) {
  const size = 128, canvas = document.createElement('canvas'), found = /d="([^"]+)"/.exec(signs[id] || ''), out = new Uint8Array(size * size * 4);
  if (!found) return {size, out};
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d', {willReadFrequently: true});
  // Upside down: a texture starts at the bottom.
  ctx.setTransform(size / 32, 0, 0, -size / 32, size / 2 - 12 * size / 32, size / 2 + 12 * size / 32);
  ctx.fill(new Path2D(found[1]), signs[id].includes('evenodd') ? 'evenodd' : 'nonzero');
  const raw = ctx.getImageData(0, 0, size, size).data;
  let soft = Float32Array.from({length: size * size}, (_, i) => raw[i * 4 + 3]);
  for (let pass = 0; pass < 4; pass++) {
    const step = pass % 2 ? size : 1, next = new Float32Array(soft.length);
    for (let i = 0; i < soft.length; i++) next[i] = (soft[i - 2 * step] || 0) * .1 + (soft[i - step] || 0) * .24 + soft[i] * .32 + (soft[i + step] || 0) * .24 + (soft[i + 2 * step] || 0) * .1;
    soft = next;
  }
  for (let i = 0; i < soft.length; i++) { out[i * 4] = 255 - soft[i]; out[i * 4 + 1] = raw[i * 4 + 3]; out[i * 4 + 3] = 255; }
  return {size, out};
}
const reliefs = new Map();

// A program with its uniforms by name, and a shape to draw with it (attributes: [name, size] in the order of the data).
export function paint(gl, vertex, fragment, data, index, attributes) {
  const compile = (type, code) => { const shader = gl.createShader(type); gl.shaderSource(shader, code); gl.compileShader(shader); if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS) && !gl.isContextLost()) throw Error(gl.getShaderInfoLog(shader)); return shader; };
  const program = gl.createProgram(), points = gl.createBuffer(), order = index && gl.createBuffer(), wide = attributes.reduce((sum, [, size]) => sum + size, 0) * 4;
  gl.attachShader(program, compile(gl.VERTEX_SHADER, vertex));
  gl.attachShader(program, compile(gl.FRAGMENT_SHADER, fragment));
  gl.linkProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, points);
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  if (index) { gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, order); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index, gl.STATIC_DRAW); }
  let from = 0;
  const spots = attributes.map(([name, size]) => { const spot = [gl.getAttribLocation(program, name), size, from]; from += size * 4; return spot; }), at = new Proxy({}, {get: (all, name) => all[name] ??= gl.getUniformLocation(program, name)});
  return {at, program, use() {
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, points);
    for (let i = 0; i < 4; i++) gl.disableVertexAttribArray(i);
    for (const [spot, size, start] of spots) { gl.enableVertexAttribArray(spot); gl.vertexAttribPointer(spot, size, gl.FLOAT, false, wide, start); }
    if (index) gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, order);
    return at;
  }, go() { if (index) gl.drawElements(gl.TRIANGLES, index.length, gl.UNSIGNED_SHORT, 0); else gl.drawArrays(gl.TRIANGLES, 0, data.byteLength / wide); }};
}
// Turned round its own axis, then towards you, then sideways; column by column. And the camera: a long lens, a little
// above the thing, that puts it at a place on the canvas in pixels.
export function turned(turn, tip = 0, lean = 0) {
  const c = Math.cos(turn), s = Math.sin(turn), ct = Math.cos(tip), st = Math.sin(tip), cl = Math.cos(lean), sl = Math.sin(lean);
  return [[c, st * s, -ct * s], [0, ct, st], [s, -st * c, ct * c]].flatMap(([a, b, d]) => [a * cl - b * sl, a * sl + b * cl, d]);
}
const far = 7.4, lens = 1 / Math.tan(.158), near = .1, end = 20, high = .06;
export const eye = [0, high, far];
export const camera = (w, h) => { const b = (end + near) / (near - end), d = 2 * end * near / (near - end); return [lens * h / w, 0, 0, 0, 0, lens, 0, 0, 0, 0, b, -1, 0, -high * lens, -far * b + d, far]; };
// How much bigger, so that one unit of the model is `pixels` high.
export const zoomFor = (pixels, h) => pixels / h * 2 * far / lens;

// A place to draw cups in. draw() paints a list of them, the one furthest away first.
// Each: {id, tier, turn, tip, lean, x, y, size, fill, alpha, glow, sway, stretch, dim}; x and y in pixels from the middle,
// size is the height in pixels. rest: how it is tipped when it stands still (so what is in it knows what is level),
// slosh: how far that is out of level. more(gl) makes other painters for the same canvas.
export function createCups(canvas, {sharp = 2, color = '#7f93d8', more} = {}) {
  let room = rgb(color);
  const gl = canvas.getContext('webgl', {alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'low-power'});
  if (!gl) return null;
  let ready = null, width = 0, height = 0, ratio = 1;
  function prepare() {
    cupModel();
    ready = {painter: paint(gl, vertexCode, fragmentCode, model.data, model.index, [['place', 3], ['normal', 3], ['kind', 2]]), textures: new Map()};
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0, 0, 0, 0);
    ready.walls = gl.getUniformLocation(ready.painter.program, 'walls[0]');
    // What else is painted on this canvas (profile-stage.mjs).
    ready.more = more?.(gl);
  }
  function signOf(id) {
    if (!ready.textures.has(id)) {
      if (!reliefs.has(id)) reliefs.set(id, relief(id));
      const {size, out} = reliefs.get(id), texture = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, size, size, 0, gl.RGBA, gl.UNSIGNED_BYTE, out);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      for (const wrap of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, wrap, gl.CLAMP_TO_EDGE);
      ready.textures.set(id, texture);
    }
    gl.bindTexture(gl.TEXTURE_2D, ready.textures.get(id));
  }
  try { prepare(); } catch (error) { console.warn('Trofee', error); return null; }
  canvas.addEventListener('webglcontextlost', event => { event.preventDefault(); ready = null; });
  canvas.addEventListener('webglcontextrestored', () => { try { prepare(); width = 0; } catch {} });
  return {
    canvas,
    get lost() { return !ready; },
    set color(value) { room = rgb(value); },
    get gl() { return gl; },
    get more() { return ready?.more; },
    // A clean canvas of this size.
    fresh(w, h) {
      if (!ready) return false;
      if (w !== width || h !== height || sharp !== ratio) {
        [width, height, ratio] = [w, h, sharp];
        const dots = Math.min(sharp, devicePixelRatio || 1);
        canvas.width = Math.max(1, Math.round(w * dots)); canvas.height = Math.max(1, Math.round(h * dots));
        gl.viewport(0, 0, canvas.width, canvas.height);
      }
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      return true;
    },
    set sharp(value) { sharp = value; },
    get sharp() { return sharp; },
    draw(cups, time = 0) {
      if (!ready || !cups.length) return;
      const at = ready.painter.use();
      gl.enable(gl.DEPTH_TEST);
      gl.uniformMatrix4fv(at.project, false, camera(width, height));
      gl.uniform3fv(at.eye, eye);
      gl.uniform3fv(at.room, room);
      gl.uniform1fv(ready.walls, model.walls);
      for (const {id, tier, turn = 0, tip = .16, lean = 0, x = 0, y = 0, size = 100, fill = 1, alpha = 1, glow = 0, sway = 0, stretch = 1, dim = 0, rest = tip, slosh = [0, 0]} of cups) {
        const [body, dark, light, deep] = palettes[tier || 1];
        const m = turned(turn, tip, lean), above = [slosh[0], Math.cos(rest), Math.sin(rest) + slosh[1]];
        gl.uniformMatrix3fv(at.turn, false, m);
        // Which way is up for the cup itself.
        gl.uniform3f(at.up, ...[0, 3, 6].map(i => m[i] * above[0] + m[i + 1] * above[1] + m[i + 2] * above[2]));
        // The cup is 2.32 high; that has to become `size` pixels.
        gl.uniform3f(at.shift, x / width * 2, -y / height * 2, zoomFor(size / 2.32, height));
        for (const [name, color] of [['body', body], ['dark', dark], ['light', light], ['deep', deep]]) gl.uniform3fv(at[name], color);
        // From the foot to the tips of the ears. A drop shows at once, and the last bit only when it is really full.
        const level = fill >= 1 ? 9 : fill <= 0 ? -9 : -.99 + 1.98 * (.06 + .94 * fill) + .012 * Math.sin(time * 2.2 + x);
        gl.uniform2f(at.pool, level, fill > 0 && fill < 1 && level > -.4 ? .7 : 0);
        for (const [name, value] of [['fill', fill], ['time', time], ['alpha', alpha], ['glow', glow], ['sway', sway], ['stretch', stretch], ['dim', dim], ['fine', clamp((size - 90) / 120)]]) gl.uniform1f(at[name], value);
        signOf(id);
        // First what is metal, then the glass over it.
        for (const clear of [...(fill > 0 ? [0] : []), ...(fill < 1 ? [1] : [])]) {
          gl.uniform1f(at.clear, clear);
          gl.depthMask(!clear);
          ready.painter.go();
        }
        gl.depthMask(true);
        gl.clear(gl.DEPTH_BUFFER_BIT);
      }
    },
    // Phones only allow a few of these at a time.
    free() { gl.getExtension('WEBGL_lose_context')?.loseContext(); }
  };
}
