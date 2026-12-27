// Samsung Internet lays a dark filter of its own over every page, and a page cannot switch that off. Photos of a real
// phone (26 December 2026) show what it does: every plain colour in a drawing changes (a pale face turns brown, a dark
// outline turns light), and so does every background of the page, a CSS gradient too. But whatever a drawing paints with
// a gradient of its own stays exactly as it was. So on that browser alone (start.mjs) every plain colour in a drawing
// becomes a gradient from that colour to the same colour, and the squares of a board become a drawing. The files with
// drawings get the same in sw.js. Everything keeps its own colour, so on any other browser you would see no difference.
import {cut, read} from './inkt-verf.js';
const SVG = 'http://www.w3.org/2000/svg', root = document.documentElement, names = new Map(), was = new Map(), most = 4000;
const make = (tag, attributes = {}) => { const node = document.createElementNS(SVG, tag); for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value); return node; };
const pots = make('svg', {width: 0, height: 0, 'aria-hidden': 'true', class: 'ink-pots'}), probe = document.createElement('i');
pots.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none';
probe.hidden = true;
document.body.append(pots, probe);

// The gradient of a colour. One with a variable (var(--paper)) follows the theme by itself.
export function ink(color) {
  const key = color.trim().toLowerCase();
  let id = names.get(key);
  if (!id) {
    if (names.size >= most) return color;
    names.set(key, id = 'ink' + names.size);
    was.set(`url(#${id})`, color.trim());
    const pot = make('linearGradient', {id, gradientUnits: 'userSpaceOnUse', x1: 0, x2: 1, y1: 0, y2: 0});
    for (const offset of [0, 1]) { const stop = make('stop', {offset}); stop.style.stopColor = key; pot.append(stop); }
    pots.append(pot);
  }
  return `url(#${id})`;
}
const kept = /^(none|inherit|initial|unset|revert|revert-layer|transparent|freeze|remove|context-fill|context-stroke)$|^url\(/i;
const plain = value => !!value && !kept.test(value.trim()) && CSS.supports('color', value);

// ---------- What stands in a drawing itself ----------
function dip(node) {
  for (const name of ['fill', 'stroke']) {
    const value = node.getAttribute(name);
    if (!plain(value)) continue;
    // A variable, or the colour of the words around it: what it is at this place, and again when the theme changes.
    const loose = /var\(|currentcolor/i.test(value), next = ink(loose ? getComputedStyle(node)[name] : value);
    if (loose) node.setAttribute('data-ink-' + name, value);
    if (next !== value) node.setAttribute(name, next);
  }
}
// A shape that names no colour is black. That comes from the drawing as a whole.
const black = svg => { if (!svg.ownerSVGElement && svg !== pots && !svg.hasAttribute('fill') && getComputedStyle(svg).fill === 'rgb(0, 0, 0)') svg.setAttribute('fill', ink('#000')); };
function drawing(node) {
  if (node.nodeType !== 1 || node === pots) return;
  if (node.localName === 'svg') black(node);
  for (const svg of node.getElementsByTagName('svg')) black(svg);
  if (node.namespaceURI === SVG && (node.hasAttribute('fill') || node.hasAttribute('stroke'))) dip(node);
  for (const part of node.querySelectorAll('svg [fill], svg [stroke], svg[fill], svg[stroke]')) if (!pots.contains(part)) dip(part);
  if (node.namespaceURI === SVG) for (const part of node.querySelectorAll('[fill], [stroke]')) dip(part);
}
// ---------- What the style sheets say about drawings ----------
function sheet(rules) {
  for (const rule of rules) {
    if (rule.cssRules?.length && !(rule instanceof CSSKeyframesRule)) sheet(rule.cssRules);
    if (!rule.style || rule instanceof CSSKeyframeRule) continue;
    for (const name of ['fill', 'stroke']) {
      const value = rule.style.getPropertyValue(name);
      if (!plain(value) || /currentcolor/i.test(value)) continue;
      // Only variables of the whole page: a gradient does not know the variables of the place where it is used.
      const own = [...value.matchAll(/var\((--[\w-]+)/g)].map(([, variable]) => variable);
      if (own.some(variable => !getComputedStyle(root).getPropertyValue(variable))) continue;
      rule.style.setProperty(name, ink(value), rule.style.getPropertyPriority(name));
    }
  }
}

// ---------- Coloured surfaces ----------
// A background of the page gets the same colour from the painter (inkt-verf.js). That goes rule by rule, so a class or a
// variable that changes still does what it did. How light a colour is, from 0 to 100, tells what the words on it look like.
const light = color => {
  const list = real(color).match(/-?[\d.]+(?:e-?\d+)?/g)?.map(Number);
  if (!list) return null;
  const [r, g, b] = list.map(value => { const c = /^color/.test(probe.style.color) || list.slice(0, 3).every(one => one <= 1) ? value : value / 255; return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; }), y = .2126 * r + .7152 * g + .0722 * b;
  return y > .008856 ? 116 * Math.cbrt(y) - 16 : 903.3 * y;
};
export const surfaced = [];
// A browser does not let a page paint in a link (you could read there which pages somebody has seen). So the painted
// background comes in a rule of its own, right after the real one, with the same weight, and only for what is not in a link.
const free = ':where(:not(:any-link, :any-link *))';
const outside = selector => cut(selector, ',').map(one => { const at = one.search(/::?(?:before|after|marker|placeholder)$|::[-\w]+(?:\([^)]*\))?$/); return at < 0 ? one + free : one.slice(0, at) + free + one.slice(at); }).join(', ');
// `inherits`: dark words whose colour comes from their parent. `bare`: the words lie in a part of their own (`cutOut`).
// `large`: whole sheets of dark words on light paper.
const inherits = /figcaption|^\.bubble$/, bare = /^\.(m-card|v-paper)$/, large = /^\.strip$|folder|case-dialog|finale|\.note\b/;
const cutOut = ['.option span', '.p-frame b', '.x-sign b', '.d-plate b', '.m-card b', '.m-card small', '.v-paper b', '#capy-level'];
const bright = value => { const all = [...value.matchAll(/#[0-9a-f]{3,8}\b|(?:rgba?|color-mix|color|hsla?)\((?:[^()]|\([^()]*\))*\)|\bwhite\b|var\(--[\w-]+\)/gi)].map(([color]) => light(color)).filter(one => one !== null); return all.length ? all.reduce((a, b) => a + b) / all.length : 0; };
function surfaces(group) {
  for (let i = group.cssRules.length - 1; i >= 0; i--) {
    const rule = group.cssRules[i];
    if (rule.cssRules?.length && !(rule instanceof CSSKeyframesRule) && rule.insertRule) surfaces(rule);
    if (!rule.selectorText || /^(:root|html)(\[[^\]]*\])*$/.test(rule.selectorText)) continue;
    const style = rule.style, whole = style.getPropertyValue('background'), value = whole || style.getPropertyValue('background-image') || style.getPropertyValue('background-color');
    if (value === 'inherit') { group.insertRule(`${outside(rule.selectorText)} { --surface: inherit; background: paint(surface); }`, i + 1); continue; }
    if (!value || /paint\(|var\(--suits|^(none|initial|inherit|unset|transparent|currentcolor)\b/i.test(value) || /text/.test(style.getPropertyValue('background-clip'))) continue;
    // A picture on a colour (a tick on green): the picture stays, only the colour under it is painted.
    let front = '', paper = value;
    if (/url\(/.test(value)) {
      const layers = cut(value, ','), last = cut(layers.at(-1), ' '), at = last.findIndex(word => /^(var\(|#|rgba?\(|color)/.test(word));
      if (!whole || at < 0) continue;
      [paper] = last.splice(at, 1);
      front = [...layers.slice(0, -1), last.join(' ')].filter(Boolean).join(', ') + ', ';
    }
    // Dark words on it: the filter makes those light. In one short piece the words are painted too. In a large one (a comic,
    // a letter) the filter may have its way: it makes the paper dark and the words light, and that reads well.
    const words = style.getPropertyValue('color'), dark = !bare.test(rule.selectorText) && (words ? (light(words) ?? 0) < 50 : inherits.test(rule.selectorText));
    if (large.test(rule.selectorText) && (dark || /case-dialog/.test(rule.selectorText) && bright(value) > 55)) { surfaced.push(['groot met donkere tekst', rule.selectorText, value]); continue; }
    try { read(paper, {unknown: true}); } catch (error) { surfaced.push(['niet gelezen: ' + error.message, rule.selectorText, value]); continue; }
    const must = style.getPropertyPriority(whole ? 'background' : 'background-color') ? ' !important' : '';
    try {
      // A ring in the colour of the page would turn grey. It only has to keep a little distance, so it may be see-through.
      const ring = /solid var\(--(paper|card)\)/.test(style.getPropertyValue('border')) ? ` border-color: transparent${must}; background-clip: padding-box${must};` : '';
      if (front) group.insertRule(`${outside(rule.selectorText)} { --surface: ${paper}${must}; background: ${front}paint(surface)${must};${ring} }`, i + 1);
      else group.insertRule(`${outside(rule.selectorText)} { --surface: ${value}${must}; background-image: ${dark ? 'paint(words), ' : ''}paint(surface)${must}; background-color: transparent${must};${dark ? ` -webkit-background-clip: text, border-box${must}; background-clip: text, border-box${must}; -webkit-text-fill-color: transparent${must};` : ''} background-position: 0 0${must}; background-size: auto${must}; background-repeat: repeat${must};${ring} }`, i + 1);
      surfaced.push([dark ? 'met tekst' : 'ja', rule.selectorText, value]);
    } catch (error) { surfaced.push(['regel: ' + error.message, rule.selectorText, value]); }
  }
}
const painter = CSS.paintWorklet?.addModule(new URL('./inkt-verf.js', import.meta.url)).then(() => {
  try { CSS.registerProperty({name: '--surface', syntax: '*', inherits: false}); } catch {}
  return true;
}).catch(() => false);
let paints = false;
const sheets = () => { for (const one of document.styleSheets) if (!one.inked) { try { one.inked = true; sheet(one.cssRules); if (paints) surfaces(one); } catch {} } };

// ---------- The squares of a board ----------
const watched = new WeakSet(), size = 'ResizeObserver' in window ? new ResizeObserver(list => { for (const {target} of list) tiles(target); }) : null;
const real = color => { probe.style.color = ''; probe.style.color = color; return probe.style.color ? getComputedStyle(probe).color : ''; };
function tiles(board) {
  const cells = [...board.children].filter(node => node.classList.contains('cell')), wide = board.clientWidth;
  if (!cells.length || !wide || !board.isConnected) return;
  let layer = [...board.children].find(node => node.classList.contains('tile-ink'));
  if (!layer) { layer = make('svg', {class: 'tile-ink', 'aria-hidden': 'true'}); board.append(layer); }
  layer.setAttribute('viewBox', `0 0 ${wide} ${board.clientHeight}`);
  // Straight from the grid: the sizes the browser gives are rounded, and that would leave thin lines between the squares.
  const columns = getComputedStyle(board).gridTemplateColumns.split(' ').length, w1 = wide / columns, h1 = board.clientHeight / Math.ceil(cells.length / columns);
  const shapes = cells.map((cell, i) => {
    if (cell.classList.contains('hole')) return null;
    const style = getComputedStyle(cell, '::before'), color = real(getComputedStyle(cell).getPropertyValue('--fill')), px = name => parseFloat(style[name]) || 0;
    if (!color) return null;
    // Next to a square of the same bed it goes on a little further, so no thin line stays between them.
    const box = {x: i % columns * w1, y: Math.floor(i / columns) * h1, width: w1, height: h1}, x = box.x + px('left'), y = box.y + px('top'), seam = side => px(side) ? 0 : .7, w = box.width - px('left') - px('right') + seam('right'), h = box.height - px('top') - px('bottom') + seam('bottom'), [a, b, c, d] = ['TopLeft', 'TopRight', 'BottomRight', 'BottomLeft'].map(corner => px(`border${corner}Radius`));
    return make('path', {d: `M${x + a} ${y}H${x + w - b}A${b} ${b} 0 0 1 ${x + w} ${y + b}V${y + h - c}A${c} ${c} 0 0 1 ${x + w - c} ${y + h}H${x + d}A${d} ${d} 0 0 1 ${x} ${y + h - d}V${y + a}A${a} ${a} 0 0 1 ${x + a} ${y}Z`, fill: ink(color)});
  });
  layer.replaceChildren(...shapes.filter(Boolean));
  board.classList.add('inked');
  if (!watched.has(board)) { watched.add(board); size?.observe(board); }
}
// ---------- Colours that the code gives to one element, and links ----------
function coat(node) {
  const style = node.style, value = style.background || style.backgroundImage || style.backgroundColor;
  if (!value || /url\(|paint\(|^(none|initial|inherit|transparent)/.test(value) || node.closest(':any-link')) return;
  try { read(value); } catch { return; }
  style.background = 'none';
  style.setProperty('--surface', value);
  style.backgroundImage = 'paint(surface)';
}
// In a link nothing may be painted. There the colour lies under it as a drawing.
function under(link) {
  if (link.querySelector(':scope > .ink-under')) return;
  const own = getComputedStyle(link), color = own.backgroundColor;
  if (/^rgba\(.*, 0\)$|\/ 0\)$/.test(color) || own.display === 'inline') return;
  if (own.position === 'static') link.classList.add('ink-static');
  const layer = make('svg', {class: 'ink-under', 'aria-hidden': 'true'});
  layer.append(make('rect', {width: '100%', height: '100%', fill: ink(color)}));
  link.prepend(layer);
}
function flat(node) {
  if (!paints || node.nodeType !== 1 || node.namespaceURI === SVG) return;
  if (node.hasAttribute('style')) coat(node);
  for (const part of node.querySelectorAll('[style*="background"]')) if (part.namespaceURI !== SVG) coat(part);
  if (node.matches('a[href]')) under(node);
  for (const link of node.querySelectorAll('a[href]')) under(link);
}
const waiting = new Set();
// Called by dress() in verhaal/borden.mjs, each time the squares get their colours.
globalThis.inkBoard = cells => {
  if (!waiting.size) requestAnimationFrame(() => { const boards = new Set([...waiting].map(cell => cell.closest('.board')).filter(Boolean)); waiting.clear(); boards.forEach(tiles); });
  if (cells[0]) waiting.add(cells[0]);
};

// For code that wants to know the colour of a shape (verhaal/spullen.mjs).
globalThis.inkWas = value => was.get(value) ?? value;

// ---------- From now on ----------
paints = await painter;
sheets();
// Words that lie on the surface of their parent.
if (paints) document.head.append(Object.assign(document.createElement('style'), {textContent: `${cutOut.map(one => one + free).join(', ')} { background: paint(words); -webkit-background-clip: text; background-clip: text; -webkit-text-fill-color: transparent; }
  .is-new::before { box-shadow: none !important; }
  .ink-under { position: absolute !important; z-index: -1 !important; inset: 0 !important; width: 100% !important; height: 100% !important; margin: 0 !important; overflow: hidden !important; border-radius: inherit !important; pointer-events: none !important; stroke: none !important; transform: none !important; }
  .ink-under rect { stroke: none !important; }
  :any-link:has(> .ink-under) { isolation: isolate; background: none !important; } :any-link.ink-static { position: relative; }`}));
drawing(document.body);
flat(document.body);
new MutationObserver(list => {
  for (const {type, target, attributeName, addedNodes} of list)
    if (type === 'childList') for (const node of addedNodes) { drawing(node); flat(node); }
    else if (attributeName === 'style') { if (paints && target.namespaceURI !== SVG) coat(target); }
    else if (target.namespaceURI === SVG && !pots.contains(target)) dip(target);
}).observe(document.body, {childList: true, subtree: true, attributes: true, attributeFilter: ['fill', 'stroke', 'style']});
addEventListener('load', sheets);
new MutationObserver(() => {
  for (const name of ['fill', 'stroke']) for (const node of document.querySelectorAll(`[data-ink-${name}]`)) { node.setAttribute(name, node.getAttribute('data-ink-' + name)); node.setAttribute(name, ink(getComputedStyle(node)[name])); }
  for (const board of document.querySelectorAll('.board.inked')) tiles(board);
}).observe(root, {attributes: true, attributeFilter: ['data-theme']});
