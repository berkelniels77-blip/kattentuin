// Samsung Internet lays a dark filter of its own over every page, and a page cannot switch that off. Photos of a real
// phone (26 December 2026) show what it does: every plain colour in a drawing changes (a pale face turns brown, a dark
// outline turns light), and so does every background of the page, a CSS gradient too. But whatever a drawing paints with
// a gradient of its own stays exactly as it was. So on that browser alone (start.mjs) every plain colour in a drawing
// becomes a gradient from that colour to the same colour, and the squares of a board become a drawing. The files with
// drawings get the same in sw.js. Everything keeps its own colour, so on any other browser you would see no difference.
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
const sheets = () => { for (const one of document.styleSheets) if (!one.inked) { try { one.inked = true; sheet(one.cssRules); } catch {} } };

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
const waiting = new Set();
// Called by dress() in verhaal/borden.mjs, each time the squares get their colours.
globalThis.inkBoard = cells => {
  if (!waiting.size) requestAnimationFrame(() => { const boards = new Set([...waiting].map(cell => cell.closest('.board')).filter(Boolean)); waiting.clear(); boards.forEach(tiles); });
  if (cells[0]) waiting.add(cells[0]);
};

// A coloured box that is not a drawing (a block, a hatch) gets a small picture of its colour as its background.
const boxes = new Map();
globalThis.inkBox = (node, color) => {
  if (!boxes.has(color)) boxes.set(color, `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="${SVG}" viewBox="0 0 8 8" preserveAspectRatio="none"><defs><linearGradient id="k" gradientUnits="userSpaceOnUse" x1="0" x2="1" y1="0" y2="0"><stop stop-color="${color}"/><stop offset="1" stop-color="${color}"/></linearGradient></defs><path d="M0 0h8v8H0Z" fill="url(#k)"/></svg>`).replace(/'/g, '%27')}") 0 0 / 100% 100%`);
  node.style.setProperty('--c-art', boxes.get(color));
};

// For code that wants to know the colour of a shape (verhaal/spullen.mjs).
globalThis.inkWas = value => was.get(value) ?? value;

// ---------- From now on ----------
sheets();
drawing(document.body);
new MutationObserver(list => {
  for (const {type, target, addedNodes} of list) if (type === 'childList') for (const node of addedNodes) drawing(node); else if (target.namespaceURI === SVG && !pots.contains(target)) dip(target);
}).observe(document.body, {childList: true, subtree: true, attributes: true, attributeFilter: ['fill', 'stroke']});
addEventListener('load', sheets);
new MutationObserver(() => {
  for (const name of ['fill', 'stroke']) for (const node of document.querySelectorAll(`[data-ink-${name}]`)) { node.setAttribute(name, node.getAttribute('data-ink-' + name)); node.setAttribute(name, ink(getComputedStyle(node)[name])); }
  for (const board of document.querySelectorAll('.board.inked')) tiles(board);
}).observe(root, {attributes: true, attributeFilter: ['data-theme']});
