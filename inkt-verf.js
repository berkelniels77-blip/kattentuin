// Paints the backgrounds of the game on Samsung Internet (inkt.mjs): its dark filter recolours a CSS background, but not
// what is drawn by hand. A rule such as `background: linear-gradient(...)` becomes `--surface: linear-gradient(...);
// background: paint(surface)`, and here that text is read and drawn, so it looks the same as the browser would do it.
// This file runs twice: as a paint worklet, and as a module that tells which texts it can read.

// ---------- Reading ----------
export function cut(text, mark) {
  const parts = [];
  let deep = 0, from = 0;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === '(') deep++; else if (c === ')') deep--;
    else if (!deep && (mark === ' ' ? c === ' ' || c === '\n' || c === '\t' : c === mark)) { parts.push(text.slice(from, i)); from = i + 1; }
  }
  parts.push(text.slice(from));
  return parts.map(part => part.trim()).filter(Boolean);
}
const words = text => cut(cut(text, '/').join(' / '), ' '), inside = text => text.slice(text.indexOf('(') + 1, text.lastIndexOf(')'));
// A length or an angle, as {n, px, pct, turn}. It knows calc(). With `loose` a variable counts as some length: that is for
// a rule in a style sheet, where nobody knows its value yet.
let loose = false, em = 16;
const units = {'': ['n', 1], px: ['px', 1], '%': ['pct', .01], turn: ['turn', 1], deg: ['turn', 1 / 360], rad: ['turn', .5 / Math.PI], rem: ['px', 16], em: ['em', 1]};
export function measure(text) {
  if (loose) text = text.replace(/var\([^()]*(?:\([^()]*\)[^()]*)*\)/g, ' 1 ');
  const tokens = text.replace(/calc\(/g, '(').match(/\d*\.?\d+(?:e-?\d+)?(?:px|%|turn|deg|rad|rem|em)?|[-+*/()]|\S/g) || [];
  let at = 0;
  const zero = () => ({n: 0, px: 0, pct: 0, turn: 0}), times = (a, k) => ({n: a.n * k, px: a.px * k, pct: a.pct * k, turn: a.turn * k});
  function one() {
    const token = tokens[at++];
    if (token === '-') return times(one(), -1);
    if (token === '+') return one();
    if (token === '(') { const value = sum(); if (tokens[at++] !== ')') throw Error('calc'); return value; }
    const found = /^([\d.]+(?:e-?\d+)?)(\D*)$/.exec(token || ''), unit = found && units[found[2]];
    if (!unit) throw Error('unit ' + token);
    return unit[0] === 'em' ? {...zero(), px: found[1] * em} : {...zero(), [unit[0]]: found[1] * unit[1]};
  }
  function product() {
    let value = one();
    while (tokens[at] === '*' || tokens[at] === '/') { const by = tokens[at++], next = one(); value = by === '/' ? times(value, 1 / next.n) : next.px || next.pct || next.turn ? times(next, value.n) : times(value, next.n); }
    return value;
  }
  function sum() {
    let value = product();
    while (tokens[at] === '+' || tokens[at] === '-') { const sign = tokens[at++] === '-' ? -1 : 1, next = times(product(), sign); value = {n: value.n + next.n, px: value.px + next.px, pct: value.pct + next.pct, turn: value.turn + next.turn}; }
    return value;
  }
  const value = sum();
  if (at !== tokens.length) throw Error('rest ' + text);
  return value;
}
const isMeasure = text => /^[-+.\d]|^calc\(/.test(text), isUnknown = text => loose && /^var\(/.test(text), along = (value, whole) => value.px + value.pct * whole;
const sides = {left: 0, top: 0, center: .5, right: 1, bottom: 1};
function place(list) {
  if (list.length > 2) throw Error('place');
  let [x = 'center', y = 'center'] = list;
  if (/top|bottom/.test(x) || /left|right/.test(y)) [x, y] = [y, x];
  return [x, y].map(word => word in sides ? {px: 0, pct: sides[word]} : measure(word));
}
// The stops: {color, at}, `at` empty when it was not given.
function stopsOf(list) {
  const stops = [];
  for (const part of list) {
    const [color, ...spots] = cut(part, ' ');
    if (isMeasure(color)) throw Error('hint');
    if (!spots.length) stops.push({color, at: null});
    for (const spot of spots) stops.push({color, at: measure(spot)});
  }
  return stops;
}
function gradient(text) {
  const kind = /^(repeating-)?(linear|radial|conic)-gradient\(/.exec(text);
  if (!kind) throw Error('image ' + text);
  const parts = cut(inside(text), ','), first = parts[0], layer = {kind: kind[2], again: Boolean(kind[1])};
  if (layer.kind === 'linear') {
    if (/^to /.test(first)) { layer.to = first.slice(3).split(/\s+/); parts.shift(); } else if (isMeasure(first)) { layer.turn = measure(first).turn; parts.shift(); } else layer.turn = .5;
  } else if (layer.kind === 'radial') {
    layer.spot = place([]); layer.size = ['farthest-corner'];
    if (/^(at |circle|ellipse|closest|farthest)/.test(first) || isMeasure(first)) {
      const [shape, spot] = (' ' + first).split(/\sat\s/).map(piece => piece.trim()), list = cut(shape || '', ' ');
      layer.round = list.includes('circle');
      const size = list.filter(word => word !== 'circle' && word !== 'ellipse');
      if (size.length) layer.size = size.map(word => isMeasure(word) || isUnknown(word) ? measure(word) : word);
      if (layer.size.some(word => typeof word === 'string' && !/^(closest|farthest)-(side|corner)$/.test(word))) throw Error('size ' + layer.size);
      if (layer.size.length === 1 && typeof layer.size[0] === 'object') layer.round = true;
      if (spot) layer.spot = place(cut(spot, ' '));
      parts.shift();
    }
  } else {
    layer.spot = place([]); layer.turn = 0;
    if (/^(from|at) /.test(first)) {
      const [turn, spot] = (' ' + first).split(/\sat\s/).map(piece => piece.trim());
      if (/^from /.test(turn)) layer.turn = measure(turn.slice(5)).turn;
      if (spot) layer.spot = place(cut(spot, ' '));
      parts.shift();
    }
  }
  layer.stops = stopsOf(parts);
  return layer;
}
// The whole text: the layers, the front one first.
export function read(text, {unknown = false, size = 16} = {}) {
  loose = unknown; em = size;
  return cut(text, ',').map(part => {
    const layer = {spot2: [], size2: [], again2: 'repeat'}, list = words(part);
    let slash = false;
    for (const word of list) {
      if (word === '/') slash = true;
      else if (/-gradient\(/.test(word)) layer.image = gradient(word);
      else if (/^(no-repeat|repeat|repeat-x|repeat-y)$/.test(word)) layer.again2 = word;
      else if (/^(border|padding|content)-box$/.test(word)) continue;
      else if (word in sides || word === 'auto' || isMeasure(word) || isUnknown(word) && slash) (slash ? layer.size2 : layer.spot2).push(word);
      else if (layer.color) throw Error('word ' + word);
      else layer.color = word;
    }
    layer.spot2 = layer.spot2.length ? place(layer.spot2) : [{px: 0, pct: 0}, {px: 0, pct: 0}];
    layer.size2 = layer.size2.map(word => word === 'auto' ? null : measure(word));
    return layer;
  });
}

// ---------- Drawing ----------
const colors = new Map(), texts = new Map();
// Any way of writing a colour, as [r, g, b, a]: the canvas writes back what it was given in one way.
function rgba(x, text) {
  let value = colors.get(text);
  if (!value) {
    // Not every version can mix colours here, so that is counted out.
    if (/^color-mix\(\s*in srgb\s*,/.test(text)) value = mix(x, text);
    else x.fillStyle = '#010203';
    if (!value) x.fillStyle = text;
    const back = value ? '' : String(x.fillStyle), hex = /^#(..)(..)(..)$/.exec(back);
    if (back === '#010203') throw Error('color ' + text);
    if (value) { /* mixed */ } else if (hex) value = [...hex.slice(1).map(pair => parseInt(pair, 16)), 1];
    else { const list = back.match(/-?[\d.]+(?:e-?\d+)?/g)?.map(Number) || [0, 0, 0, 0], unit = /^color\(/.test(back) ? 255 : 1; value = [list[0] * unit, list[1] * unit, list[2] * unit, list[3] ?? 1]; }
    colors.set(text, value);
  }
  return value;
}
function mix(x, text) {
  const pair = cut(inside(text), ',').slice(1).map(part => { const list = cut(part, ' '), at = list.findIndex(word => /^[\d.]+%$/.test(word)), share = at < 0 ? null : parseFloat(list.splice(at, 1)[0]) / 100; return {share, color: rgba(x, list.join(' '))}; });
  let [a, b] = pair.map(one => one.share);
  if (a === null) a = b === null ? .5 : 1 - b;
  b ??= 1 - a;
  const all = a + b, mixed = between(pair[0].color, pair[1].color, b / all);
  return all < 1 ? [...mixed.slice(0, 3), mixed[3] * all] : mixed;
}
const css = ([r, g, b, a]) => `rgba(${r.toFixed(1)},${g.toFixed(1)},${b.toFixed(1)},${a.toFixed(4)})`;
// Between two colours the browser counts with the colour times how solid it is; a canvas does not. So more steps there.
function between(a, b, k) {
  const solid = a[3] + (b[3] - a[3]) * k;
  return solid < 1e-4 ? [...(a[3] > b[3] ? a : b).slice(0, 3), 0] : [0, 1, 2].map(i => (a[i] * a[3] * (1 - k) + b[i] * b[3] * k) / solid).concat(solid);
}
function spread(x, stops, whole, again) {
  let list = stops.map(({color, at}) => ({color: rgba(x, color), at: at && (whole ? at.px / whole : 0) + at.pct + at.turn}));
  if (list[0].at === null) list[0].at = 0;
  if (list.at(-1).at === null) list.at(-1).at = Math.max(1, ...list.map(stop => stop.at ?? 0));
  let high = -Infinity;
  for (const stop of list) if (stop.at !== null) stop.at = high = Math.max(high, stop.at);
  for (let i = 1; i < list.length; i++) if (list[i].at === null) { let j = i; while (list[j].at === null) j++; const from = list[i - 1].at, step = (list[j].at - from) / (j - i + 1); for (let k = i; k < j; k++) list[k].at = from + step * (k - i + 1); }
  if (again) {
    const from = list[0].at, long = list.at(-1).at - from;
    if (long > 1e-4) { const all = []; for (let turn = Math.floor(-from / long) - 1; from + turn * long < 1 && all.length < 1500; turn++) for (const stop of list) all.push({...stop, at: stop.at + turn * long}); list = all; }
  }
  // Only from 0 to 1, with the right colours at the two ends.
  const colorAt = spot => { const next = list.findIndex(stop => stop.at > spot); if (next < 0) return list.at(-1).color; if (!next) return list[0].color; const a = list[next - 1], b = list[next]; return between(a.color, b.color, (spot - a.at) / (b.at - a.at)); };
  const out = [{at: 0, color: colorAt(0)}];
  for (let i = 0; i < list.length; i++) {
    const stop = list[i], next = list[i + 1];
    if (stop.at >= 0 && stop.at <= 1) out.push(stop);
    if (next && stop.color[3] !== next.color[3] && next.at > stop.at) for (let k = 1; k < 12; k++) { const at = stop.at + (next.at - stop.at) * k / 12; if (at > 0 && at < 1) out.push({at, color: between(stop.color, next.color, k / 12)}); }
  }
  if (list.at(-1).at < 1 || !list.some(stop => stop.at === 1)) out.push({at: 1, color: colorAt(1)});
  return out;
}
const pour = (paint, stops) => { for (const {at, color} of stops) paint.addColorStop(Math.min(1, Math.max(0, at)), css(color)); return paint; };
// One picture of a gradient, w by h, at 0, 0.
function draw(x, image, w, h) {
  if (image.kind === 'linear') {
    let dx, dy;
    if (image.to) {
      const right = image.to.includes('right') - image.to.includes('left'), down = image.to.includes('bottom') - image.to.includes('top');
      [dx, dy] = right && down ? [right * h, down * w] : [right, down];
      const long = Math.hypot(dx, dy); dx /= long; dy /= long;
    } else { dx = Math.sin(image.turn * 2 * Math.PI); dy = -Math.cos(image.turn * 2 * Math.PI); }
    const long = Math.abs(w * dx) + Math.abs(h * dy), cx = w / 2, cy = h / 2;
    x.fillStyle = pour(x.createLinearGradient(cx - dx * long / 2, cy - dy * long / 2, cx + dx * long / 2, cy + dy * long / 2), spread(x, image.stops, long, image.again));
    x.fillRect(0, 0, w, h);
    return;
  }
  const cx = along(image.spot[0], w), cy = along(image.spot[1], h);
  if (image.kind === 'conic') {
    x.fillStyle = pour(x.createConicGradient((image.turn - .25) * 2 * Math.PI, cx, cy), spread(x, image.stops, 0, image.again));
    x.fillRect(0, 0, w, h);
    return;
  }
  let rx, ry;
  if (typeof image.size[0] === 'string') {
    const near = image.size[0].startsWith('closest'), corner = image.size[0].endsWith('corner'), pick = near ? Math.min : Math.max, fx = pick(Math.abs(cx), Math.abs(w - cx)), fy = pick(Math.abs(cy), Math.abs(h - cy));
    if (image.round) rx = ry = corner ? Math.hypot(fx, fy) : pick(fx, fy);
    else { const more = corner ? Math.SQRT2 : 1; rx = fx * more; ry = fy * more; }
  } else { rx = along(image.size[0], w); ry = image.size[1] ? along(image.size[1], h) : rx; }
  rx = Math.max(rx, .01); ry = Math.max(ry, .01);
  const flat = ry / rx;
  x.save();
  x.beginPath(); x.rect(0, 0, w, h); x.clip();
  x.translate(cx, cy); x.scale(1, flat);
  // Past the edge of the circle the last colour goes on, also for a gradient that repeats.
  const reach = image.again ? Math.max(1, Math.hypot(Math.max(cx, w - cx), Math.max(cy, h - cy) / flat) / rx) : 1;
  const stops = image.again ? spread(x, image.stops.map(stop => ({...stop, at: stop.at && {px: stop.at.px, pct: stop.at.pct / reach, turn: 0}})), rx * reach, true) : spread(x, image.stops, rx, false);
  x.fillStyle = pour(x.createRadialGradient(0, 0, 0, 0, 0, rx * reach), stops);
  x.fillRect(-cx, -cy / flat, w, h / flat);
  x.restore();
}
export function paintAll(x, w, h, text, size) {
  let layers = texts.get(size + text);
  if (!layers) { if (texts.size > 600) texts.clear(); texts.set(size + text, layers = read(text, {size})); }
  for (let i = layers.length - 1; i >= 0; i--) {
    const {image, color, spot2, size2, again2} = layers[i];
    // A plain colour too is painted with a gradient, from that colour to the same one.
    if (color && color !== 'none' && color !== 'transparent') { const flat = x.createLinearGradient(0, 0, Math.max(1, w), 0), tint = css(rgba(x, color)); flat.addColorStop(0, tint); flat.addColorStop(1, tint); x.fillStyle = flat; x.fillRect(0, 0, w, h); }
    if (!image) continue;
    const wide = size2[0] ? along(size2[0], w) : w, high = size2[1] ? along(size2[1], h) : h;
    if (wide <= 0 || high <= 0) continue;
    let left = along({px: spot2[0].px, pct: 0}, 0) + (w - wide) * spot2[0].pct, top = along({px: spot2[1].px, pct: 0}, 0) + (h - high) * spot2[1].pct;
    const across = /^(repeat|repeat-x)$/.test(again2), down = /^(repeat|repeat-y)$/.test(again2);
    if (across) left -= Math.ceil(left / wide) * wide;
    if (down) top -= Math.ceil(top / high) * high;
    let count = 0;
    for (let y = top; y < h && count < 4000; y += high) {
      for (let at = left; at < w && count < 4000; at += wide) { count++; x.save(); x.translate(at, y); draw(x, image, wide, high); x.restore(); if (!across) break; }
      if (!down) break;
    }
  }
}
// Dark words on a light surface: the filter would make them light. So they are cut out of this one even colour.
if (typeof registerPaint === 'function') registerPaint('words', class {
  static get inputProperties() { return ['color']; }
  paint(x, {width, height}, values) { paintAll(x, width, height, String(values.get('color')), 16); }
});
if (typeof registerPaint === 'function') registerPaint('surface', class {
  static get inputProperties() { return ['--surface', 'font-size']; }
  paint(x, {width, height}, values) {
    const text = String(values.get('--surface')).trim();
    try { paintAll(x, width, height, text, parseFloat(values.get('font-size')) || 16); }
    // Never nothing: then at least the last colour that stands in the text.
    catch { const plain = text.match(/#[0-9a-f]{3,8}\b|rgba?\([^()]*\)/gi)?.at(-1); if (plain) { x.fillStyle = plain; x.fillRect(0, 0, width, height); } }
  }
});
