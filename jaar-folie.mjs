// Foil balloons: every number of your year is one, like the ones above a New Year's party. Nothing is a picture:
// the letter is blown up like a real balloon (a skin under pressure, Poisson), gets creases along its seam, and
// mirrors the lamps of the room. Used by the pages of "Jouw 2026" (jaar-doen.mjs) and by the poster.
const TINTS = {
  // Four steps: the shadow, the colour, the light, the lamp. And the light that comes from below.
  goud: ['#6b3200', '#e0951a', '#ffdc6e', '#fffdf0', '#ff9d5c'],
  roze: ['#7a0f45', '#f0508e', '#ffb3cf', '#fff6fa', '#b58cff'],
  zilver: ['#3b4668', '#a9b6d3', '#e9f0ff', '#ffffff', '#8fb4ff'],
  blauw: ['#0d2a7a', '#3f86f0', '#a4d8ff', '#f5fcff', '#8a7bff'],
  groen: ['#054a3c', '#17b183', '#93f2c8', '#f4fff9', '#5cc6ff'],
  paars: ['#33107d', '#8d5cf0', '#d0b4ff', '#faf6ff', '#ff86c8'],
  rood: ['#6e0716', '#ea3b45', '#ff9d8c', '#fff6f2', '#ff9d3c'],
  koper: ['#5d1f12', '#dd7a4d', '#ffc9a3', '#fff8f1', '#ff7f9f']
};
export const tints = Object.keys(TINTS);
// A foil in any other colour, made from that one colour.
const hexMix = (hex, other, share) => '#' + rgb(hex).map((value, i) => Math.round(value + (rgb(other)[i] - value) * share).toString(16).padStart(2, '0')).join('');
const stepsOf = tint => TINTS[tint] ||= tint[0] === '#' ? [hexMix(tint, '#1c0a3c', .66), tint, hexMix(tint, '#ffffff', .58), '#ffffff', hexMix(tint, '#ff9db4', .5)] : TINTS.goud;
const rgb = hex => [1, 3, 5].map(at => parseInt(hex.slice(at, at + 2), 16));
const clamp = (value, low = 0, high = 1) => value < low ? low : value > high ? high : value;
const ease = (from, to, value) => { const t = clamp((value - from) / (to - from)); return t * t * (3 - 2 * t); };
// The light of the room, 0 to 1.2, in the direction (x to the right, y up) that a spot of the foil looks at.
function room(x, y) {
  let light = .42 + .42 * ease(-.12, .85, y) - .2 * ease(-.1, .4, -y) + .3 * ease(.4, 1, -y);
  light -= .13 * ease(.3, 0, Math.abs(y + .08));
  // A window up on the left, a long lamp on the right and a few party lights.
  light += .78 * ease(.3, .2, Math.abs(x + .42 - y * .1)) * ease(.2, .12, Math.abs(y - .52));
  light += .5 * ease(.12, .05, Math.abs(x - .74 + y * y * .2)) * ease(.72, .5, Math.abs(y - .1));
  for (const [lx, ly, size, power] of lamps) { const far = Math.hypot(x - lx, y - ly); if (far < size) light += power * ease(size, size * .3, far); }
  return light;
}
const lamps = [[.32, .74, .09, .8], [.1, -.62, .1, .5], [-.72, -.2, .09, .45], [-.3, -.8, .12, .35], [.52, -.5, .08, .5], [.02, .2, .05, .3]];

// How far every spot is from the seam, and which spot of the seam is the nearest (Felzenszwalb, in two directions).
function seam(inside, w, h) {
  const none = 1e9, far = new Float32Array(w * h), near = new Int32Array(w * h), most = Math.max(w, h), f = new Float32Array(most), v = new Int32Array(most), z = new Float32Array(most + 1);
  const line = (count, get, put) => {
    for (let q = 0; q < count; q++) f[q] = get(q);
    let k = 0; v[0] = 0; z[0] = -none; z[1] = none;
    for (let q = 1; q < count; q++) {
      let s;
      do { const r = v[k]; s = (f[q] + q * q - f[r] - r * r) / (2 * q - 2 * r); } while (s <= z[k] && --k > -1);
      v[++k] = q; z[k] = s; z[k + 1] = none;
    }
    k = 0;
    for (let q = 0; q < count; q++) { while (z[k + 1] < q) k++; const r = v[k]; put(q, (q - r) * (q - r) + f[r], r); }
  };
  for (let x = 0; x < w; x++) line(h, y => inside[y * w + x] ? none : 0, (y, value, from) => { far[y * w + x] = value; near[y * w + x] = from; });
  const row = new Float32Array(w), from = new Int32Array(w);
  for (let y = 0; y < h; y++) {
    line(w, x => far[y * w + x], (x, value, at) => { row[x] = value; from[x] = at; });
    const keep = near.slice(y * w, y * w + w);
    for (let x = 0; x < w; x++) { far[y * w + x] = Math.sqrt(row[x]); near[y * w + x] = keep[from[x]] * w + from[x]; }
  }
  return {far, near};
}
// Smooth chance: the same place always gives the same value.
const grain = (x, y) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); };
function noise(x, y) { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (grain(i, j) * (1 - a) + grain(i + 1, j) * a) * (1 - b) + (grain(i, j + 1) * (1 - a) + grain(i + 1, j + 1) * a) * b; }

const kept = new Map();
// The letters are kept while you look at your year, and thrown away after it.
export const forget = () => kept.clear();
let font;
export const ready = () => font ||= document.fonts.load('800 80px Gabarito', '0123456789').catch(() => {});

// One letter as a balloon. size: how high the figures are, in pixels of the picture.
export function letter(char, size = 200, tint = 'goud') {
  size = Math.round(size);
  const key = char + size + tint;
  if (kept.has(key)) return kept.get(key);
  const canvas = document.createElement('canvas'), ctx = canvas.getContext('2d', {willReadFrequently: true}), type = size * 1.36, fat = size * .085;
  ctx.font = `800 ${type}px Gabarito, sans-serif`;
  const heart = char === '♥', wide = heart ? size * 1.12 : ctx.measureText(char).width, pad = Math.ceil(fat * .5 + size * .05), w = canvas.width = Math.max(4, Math.ceil(wide + pad * 2)), h = canvas.height = Math.ceil(size * 1.28 + pad * 2);
  ctx.font = `800 ${type}px Gabarito, sans-serif`;
  ctx.lineJoin = ctx.lineCap = 'round'; ctx.lineWidth = fat; ctx.textBaseline = 'alphabetic';
  const base = pad + size * 1.02;
  if (heart) {
    const x = pad + wide / 2, y = base - size * .02, s = size;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.bezierCurveTo(x - s * .16, y - s * .17, x - s * .53, y - s * .36, x - s * .53, y - s * .67); ctx.bezierCurveTo(x - s * .53, y - s * 1.02, x - s * .11, y - s * 1.04, x, y - s * .75); ctx.bezierCurveTo(x + s * .11, y - s * 1.04, x + s * .53, y - s * 1.02, x + s * .53, y - s * .67); ctx.bezierCurveTo(x + s * .53, y - s * .36, x + s * .16, y - s * .17, x, y); ctx.closePath(); ctx.stroke(); ctx.fill();
  } else { ctx.strokeText(char, pad, base); ctx.fillText(char, pad, base); }
  const picture = ctx.getImageData(0, 0, w, h), data = picture.data, inside = new Uint8Array(w * h);
  let some = false;
  for (let i = 0; i < inside.length; i++) if (data[i * 4 + 3] > 127) { inside[i] = 1; some = true; }
  const made = {canvas, width: w / size, height: h / size, base: base / size, advance: (wide + fat * .55) / size, pad: pad / size};
  kept.set(key, made);
  if (!some) return made;
  const {far, near} = seam(inside, w, h);

  // The pressure: solved on a coarse grid, that is smooth and quick.
  const step = Math.max(2, Math.round(size / 58)), gw = Math.ceil(w / step) + 2, gh = Math.ceil(h / step) + 2, air = new Float32Array(gw * gh), open = new Uint8Array(gw * gh);
  for (let y = 1; y < gh - 1; y++) for (let x = 1; x < gw - 1; x++) { const px = Math.min(w - 1, Math.round((x - .5) * step)), py = Math.min(h - 1, Math.round((y - .5) * step)); open[y * gw + x] = inside[py * w + px]; }
  for (let round = 0; round < 130; round++) for (let odd = 0; odd < 2; odd++) for (let y = 1; y < gh - 1; y++) for (let x = 1 + (y + odd) % 2; x < gw - 1; x += 2) { const i = y * gw + x; if (open[i]) air[i] += 1.72 * ((air[i - 1] + air[i + 1] + air[i - gw] + air[i + gw] + 1) / 4 - air[i]); }
  const lift = new Float32Array(w * h), rim = size * .02, reach = size * .11;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x;
    if (!inside[i]) continue;
    const gx = x / step + .5, gy = y / step + .5, ix = Math.floor(gx), iy = Math.floor(gy), u = gx - ix, v = gy - iy, at = iy * gw + ix;
    const pressure = (air[at] * (1 - u) + air[at + 1] * u) * (1 - v) + (air[at + gw] * (1 - u) + air[at + gw + 1] * u) * v;
    // Creases stand straight on the seam and die out towards the middle.
    const d = far[i], n = near[i], sx = n % w, sy = (n - sx) / w, fold = noise(sx / size * 13 + 3, sy / size * 13) - .5 + (noise(sx / size * 31, sy / size * 31 + 9) - .5) * .42;
    lift[i] = Math.sqrt(Math.max(0, pressure)) * step * 1.02 + fold * size * .036 * ease(rim * .6, rim * 2.4, d) * Math.exp(-d / reach);
  }
  // A little softer, so the coarse grid does not show.
  const soft = new Float32Array(lift), near1 = Math.max(1, Math.round(step * .9));
  for (const [dx, dy] of [[1, 0], [0, 1]]) { const from = soft.slice(); for (let y = near1; y < h - near1; y++) for (let x = near1; x < w - near1; x++) { const i = y * w + x; if (!inside[i]) continue; let sum = 0, count = 0; for (let k = -near1; k <= near1; k++) { const j = i + k * (dx + dy * w); if (inside[j]) { sum += from[j]; count++; } } soft[i] = sum / count; } }
  const [c0, c1, c2, c3, below] = stepsOf(tint).map(rgb), tone = [0, 0, 0];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, o = i * 4;
    if (!data[o + 3]) continue;
    const d = far[i], j = inside[i] ? i : near[i], at = (k, back) => inside[k] ? soft[k] : back, here = soft[j];
    let nx = at(j - 1, here) - at(j + 1, here), ny = at(j - w, here) - at(j + w, here);
    nx *= .62; ny *= .62;
    // The seam itself is a flat edge with fine ribs.
    const flat = 1 - ease(rim * .7, rim * 2.1, d); nx *= 1 - flat; ny *= 1 - flat;
    const long = Math.hypot(nx, ny, 1), zx = nx / long, zy = -ny / long, zz = 1 / long;
    let light = room(2 * zz * zx, 2 * zz * zy);
    const edge = 1 - zz; light += .22 * edge * edge * edge;
    if (flat > 0) { const n = near[i], sx = n % w, sy = (n - sx) / w, rib = Math.sin((sx + sy * 1.3) / size * 150) * .06; light = light * (1 - flat) + flat * (.52 - .22 * (y / h) + rib + .24 * ease(rim * .9, 0, d)); }
    // Colour: from the shadow, over the foil itself, to the lamp.
    for (let k = 0; k < 3; k++) tone[k] = light < .34 ? c0[k] + (c1[k] - c0[k]) * ease(-.05, .34, light) : light < .7 ? c1[k] + (c2[k] - c1[k]) * (light - .34) / .36 : c2[k] + (c3[k] - c2[k]) * ease(.7, 1.02, light);
    const glow = ease(.25, .95, -zy) * .42 * (1 - flat);
    for (let k = 0; k < 3; k++) data[o + k] = tone[k] + (below[k] - tone[k]) * glow;
  }
  ctx.putImageData(picture, 0, 0);
  return made;
}

// How wide a word gets, without blowing it up. And how many pixels a letter gets: two for every point is sharp enough for foil.
let ruler;
export function widthOf(text, high) {
  ruler ||= document.createElement('canvas').getContext('2d');
  ruler.font = '800 136px Gabarito, sans-serif';
  return [...text].reduce((sum, char) => sum + (char === ' ' ? .3 : (char === '♥' ? 1.12 : ruler.measureText(char).width / 100) + .085 * .55), 0) * high;
}
export const finely = high => Math.min(2.2, globalThis.devicePixelRatio || 1, 420 / high);

// A word or a number of balloons. Every one hangs and sways by itself (jaar.css, .foil).
// high: how high the figures are on the screen. strings: they are tied together, that many pixels below.
export function balloons(text, {high = 120, tint = 'goud', className = '', strings = 0, sharp} = {}) {
  const node = document.createElement('span'), scale = sharp || finely(high), list = Array.isArray(tint) ? tint : [tint];
  node.className = ('foil ' + className).trim();
  node.setAttribute('role', 'img');
  node.setAttribute('aria-label', text);
  node.style.setProperty('--high', high + 'px');
  fill(node, text, {high, scale, list, strings});
  return node;
}
// The number changes while you look: only the balloons that are different are made again, without blowing up.
export function recount(node, text) {
  const old = node.getAttribute('aria-label');
  if (old === text) return;
  node.setAttribute('aria-label', text);
  const {high, scale, list, strings} = node.kept, same = old.length === text.length && ![...text].some((char, i) => char !== old[i] && !(/\d/.test(char) && /\d/.test(old[i])));
  node.classList.add('counts');
  if (!same) { node.replaceChildren(); return fill(node, text, {high, scale, list, strings}); }
  let x = 0;
  [...text].forEach((char, i) => {
    const one = node.children[i], body = letter(char, high * scale, list[i % list.length]);
    if (char !== old[i]) { const picture = one.querySelector('canvas'); picture.width = body.canvas.width; picture.height = body.canvas.height; picture.getContext('2d').drawImage(body.canvas, 0, 0); one.style.width = body.width * high + 'px'; }
    one.style.left = x - body.pad * high + 'px';
    x += body.advance * high;
  });
  node.style.width = x + 'px';
}
function fill(node, text, {high, scale, list, strings}) {
  node.kept = {high, scale, list, strings};
  const parts = [...text], bodies = parts.map((char, i) => char === ' ' ? null : letter(char, high * scale, list[i % list.length])), gap = high * .3;
  let x = 0;
  const places = bodies.map(body => { const at = x; x += body ? body.advance * high : gap; return at; }), wide = x;
  node.style.width = wide + 'px';
  // A comma and a slash hang below the line.
  node.classList.toggle('low', /[,/]/.test(text));
  bodies.forEach((body, i) => {
    if (!body) return;
    const one = document.createElement('span'), picture = document.createElement('canvas'), left = places[i] - body.pad * high, turn = ((i * 7919) % 11 - 5) * .7;
    one.className = 'foil-one';
    Object.assign(one.style, {left: left + 'px', top: (1.02 - body.base) * high + 'px', width: body.width * high + 'px', height: body.height * high + 'px'});
    one.style.setProperty('--i', i); one.style.setProperty('--turn', turn + 'deg');
    picture.width = body.canvas.width; picture.height = body.canvas.height; picture.getContext('2d').drawImage(body.canvas, 0, 0);
    if (strings) {
      // The ribbon runs from the bottom of the balloon to the knot in the middle.
      const from = [body.width * high / 2, body.base * high], to = [wide / 2 - left, 1.02 * high + strings - (1.02 - body.base) * high], bend = (to[0] - from[0]) * .25;
      one.insertAdjacentHTML('beforeend', `<svg class="foil-line" aria-hidden="true"><path d="M${from[0].toFixed(1)} ${from[1].toFixed(1)}C${(from[0] - bend).toFixed(1)} ${(from[1] + strings * .5).toFixed(1)} ${(to[0] - bend * 2).toFixed(1)} ${(to[1] - strings * .45).toFixed(1)} ${to[0].toFixed(1)} ${to[1].toFixed(1)}"/></svg>`);
    }
    one.append(picture);
    node.append(one);
  });
}
