// The board of a level in the main game: its colours, what lies on it, and the words that go with it. How the special rules
// work is in verhaal/regels.mjs and how they look in verhaal/borden.mjs, because the story has them too. app.js decides what
// happens: nothing in here changes a save.
import {levelPalette} from './palettes.mjs';
import {across, clear, near, taken} from './verhaal/regels.mjs';
import {art, dimLines, drawLines, dress, kindsOf, lesson, pointOut, shades, things, water} from './verhaal/borden.mjs';
import {rules} from './verhaal/uitleg.mjs';
import {hold} from './wacht.mjs';

const id = name => document.getElementById(name), el = (tag, className, text) => { const node = document.createElement(tag); if (className) node.className = className; if (text) node.textContent = text; return node; };
export function mixSrgb(first, second, firstShare) {
  const channels = color => [1, 3, 5].map(index => parseInt(color.slice(index, index + 2), 16)), a = channels(first), b = channels(second);
  return '#' + a.map((value, index) => Math.round(value * firstShare + b[index] * (1 - firstShare)).toString(16).padStart(2, '0')).join('');
}
export const androidDarkTile = color => mixSrgb(color, '#241f32', .8);

// A level from the list (puzzels.json), with everything the game wants to know about it before you play it.
export function prepare(item) {
  if (item.fixed) return item;
  const holes = [...item.regions].flatMap((bed, i) => bed === '.' ? [i] : []), level = {...item, quota: item.dubbel ? 2 : 1, ...holes.length ? {gaten: holes} : {}};
  const fixed = taken(level);
  for (const i of level.slapers || []) fixed.add(i);
  return Object.assign(level, {logic: {rating: item.rating}, fixed, beds: new Set(item.regions.replaceAll('.', '')).size, kinds: kindsOf(level)});
}
// What is on the squares before you do anything: a cat that sleeps there, or something where no cat can be.
export const blank = level => Array.from({length: level.n ** 2}, (_, i) => level.slapers?.includes(i) ? 1 : level.fixed.has(i) ? 2 : 0);
// In the mirror water everything happens on two sides at once.
export const both = (level, i) => level.spiegel && across(i, level.n) !== i ? [i, across(i, level.n)] : [i];
// Which square lies where: after every cat the board of a "draaibord" has made a quarter turn.
export function layout(level, found) {
  const {n} = level, turns = level.molen ? found % 4 : 0;
  return Array.from({length: n * n}, (_, spot) => { let r = Math.floor(spot / n), c = spot % n; for (let k = 0; k < turns; k++) [r, c] = [n - 1 - c, r]; return r * n + c; });
}
// The lines lie over the squares, so they make the same quarter turns.
export const turnLines = (level, board, found) => { for (const lines of board.querySelectorAll('.lines')) lines.style.rotate = level.molen ? found % 4 * 90 + 'deg' : ''; };
// The squares where no cat can be any more, now that there is one here.
export const lightsOut = (level, cat) => { const {n, regions} = level, close = new Set(near(cat, level)); return [...regions].flatMap((bed, i) => i !== cat && bed !== '.' && (Math.floor(i / n) === Math.floor(cat / n) || i % n === cat % n || bed === regions[cat] || close.has(i)) ? [i] : []); };

const inks = new Map();
export function tileOf(level, bed) {
  if (!inks.has(level.id)) inks.set(level.id, level.colors || levelPalette(level).colors);
  return inks.get(level.id)[parseInt(bed, 36)];
}
const greys = new Map();
const greyOf = (level, bed) => { if (!greys.has(level.id)) greys.set(level.id, shades([...level.regions], level.n)); return greys.get(level.id)[bed]; };
export const isGrey = (level, bed, marks) => !!level.grijs && ![...level.regions].some((other, i) => other === bed && marks[i] === 1);
// The colours and borders of every square, in the order in which they lie now. from: a wave starts on this square.
export function paint(level, cells, marks, order, from) {
  const {n} = level, cats = marks.flatMap((mark, i) => mark === 1 ? [i] : []), sight = level.mist && clear(level, cats);
  if (from !== undefined) cells.forEach((cell, i) => cell.style.setProperty('--wave', Math.round(Math.hypot(i % n - from % n, Math.floor(i / n) - Math.floor(from / n)) * 55) + 'ms'));
  else for (const cell of cells) cell.style.removeProperty('--wave');
  dress(order.map(i => cells[i]), order.map(i => sight && !sight.has(i) && level.regions[i] !== '.' ? '~' : level.regions[i]), n, bed => isGrey(level, bed, marks) ? greyOf(level, bed) : tileOf(level, bed));
  for (const cell of cells) { const tile = cell.style.getPropertyValue('--tile'); if (tile.startsWith('#')) cell.style.setProperty('--android-dark-tile', androidDarkTile(tile)); else cell.style.removeProperty('--android-dark-tile'); }
}
// Before the first colour: what lies there from the start, and the lines from square to square.
export function furnish(level, board, cells) {
  for (const old of board.querySelectorAll('.lines, .water')) old.remove();
  board.classList.toggle('lamps', !!level.lampen);
  board.classList.toggle('waves', !!(level.grijs || level.mist));
  for (const [i, kind, drawing] of things(level)) { const piece = el('i', 'piece on-' + kind); piece.innerHTML = drawing; cells[i].classList.toggle('taken', kind !== 'slaper'); cells[i].replaceChildren(piece); }
  drawLines(board, {...level, regions: [...level.regions]});
  if (level.spiegel) board.append(water());
}
export const refresh = (level, board, marks) => dimLines(board, level, marks);
export const show = (level, cells, i) => pointOut(cells, {...level, regions: [...level.regions]}, i);
const names = {wijzer: 'wegwijzer', muis: 'muis', cactus: 'cactus', steen: 'dobbelsteen', kom: 'vissenkom', paard: 'schaakpaard', zon: 'zon', slaper: 'slapende kat'}, ways = ['boven', 'rechtsboven', 'rechts', 'rechtsonder', 'onder', 'linksonder', 'links', 'linksboven'];
// What a screen reader says about a square that you cannot use.
export function told(level, i) {
  const [, kind] = things(level).find(([at]) => at === i) || [];
  return kind && names[kind] + (kind === 'wijzer' ? ' naar ' + ways[level.wijzers.find(([at]) => at === i)[1]] : kind === 'muis' ? ' ' + level.muizen.find(([at]) => at === i)[1] : kind === 'steen' ? ' ' + level.stenen.find(([at]) => at === i)[1] : kind === 'paard' ? ' ' + level.paarden.find(([at]) => at === i)[1] : kind === 'zon' ? ' ' + level.zonnen.find(([at]) => at === i)[1] : '');
}

// ---------- The words ----------
const line = '#3b2630', drawn = inner => `<svg viewBox="0 0 48 48">${inner}</svg>`, head = (x, y, size, fur) => `<path transform="translate(${x} ${y}) scale(${size})" d="M17 18.500c.1-3 2.400-4 4.600-2.300l6.400 4.900q4-1.100 8 0l6.400-4.900c2.200-1.700 4.500-.7 4.600 2.300l.6 12c1.600 11-6.600 18.500-15.600 18.500s-17.200-7.500-15.600-18.500Z" fill="${fur}" stroke="${line}" stroke-width="${2.6 / size}" stroke-linejoin="round"/>`;
const square = (x, y, size, fill, more = '') => `<rect x="${x}" y="${y}" width="${size}" height="${size}" rx="5" fill="${fill}" stroke="${line}" stroke-width="2.600" ${more}/>`, stroke = (d, color = line, wide = 3) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${wide}" stroke-linecap="round" stroke-linejoin="round"/>`;
export const signs = {
  cactus: art.cactus, stenen: () => art.steen(3), kommen: art.kom, paarden: () => art.paard(2), zonnen: () => art.zon(2), slapers: art.slaper, wijzers: () => art.wijzer(1), muizen: () => art.muis(2),
  leugens: () => art.muis('?'),
  draden: () => drawn(stroke('M6 14Q14 34 26 24T43 32', line, 7) + stroke('M6 14Q14 34 26 24T43 32', '#ffd34f', 3) + `<circle cx="6" cy="14" r="4.500" fill="#fff6c4" stroke="${line}" stroke-width="2.400"/><circle cx="43" cy="32" r="4.500" fill="#fff6c4" stroke="${line}" stroke-width="2.400"/>`),
  beelden: () => drawn(stroke('M9 35 24 13 40 32', '#fff', 7) + stroke('M9 35 24 13 40 32', '#7b6fc4', 3) + [[9, 35], [24, 13], [40, 32]].map(([x, y]) => `<path transform="translate(${x} ${y})" d="m0-8 2.400 5.400 5.800.6-4.400 3.900 1.300 5.800L0 4.800l-5.100 2.900 1.300-5.800-4.400-3.900 5.800-.6Z" fill="#ffd34f" stroke="${line}" stroke-width="2" stroke-linejoin="round"/>`).join('')),
  hekken: () => drawn(`<path d="M4 20h40v5H4Zm0 11h40v5H4Z" fill="#e2c193" stroke="${line}" stroke-width="2.200"/>` + [7, 19, 31].map(x => `<path d="M${x} 14l5-6 5 6v29h-10Z" fill="#fff1d6" stroke="${line}" stroke-width="2.400" stroke-linejoin="round"/>`).join('')),
  spiegel: () => drawn(head(4, -6, .62, '#f6c766') + `<path d="M3 25h42v17q0 4-4 4H7q-4 0-4-4Z" fill="#8ccff0" stroke="${line}" stroke-width="2.400"/>` + `<g opacity=".75" transform="translate(0 50) scale(1 -1)">${head(6.500, -4, .54, '#c8dcb0')}</g>`),
  mist: () => drawn(`<path d="M13 38q-9 0-9-8.500 0-7 7.500-8.500Q13 10 24.500 10q9.500 0 12 9Q45 20 45 28.500q0 9.500-9.500 9.500Z" fill="#dfe7ec" stroke="${line}" stroke-width="2.600" stroke-linejoin="round"/>` + stroke('M13 30h15m6 0h1M19 24h14', '#a9b8c4', 2.8)),
  grijs: () => drawn(square(4, 14, 24, '#a3a8b8') + square(20, 8, 24, '#f39bb8')),
  lampen: () => drawn(`<path d="M24 4q14 0 14 14 0 7-5.500 11.500Q31 31 31 35H17q0-4-1.500-5.500Q10 25 10 18 10 4 24 4Z" fill="#ffe27a" stroke="${line}" stroke-width="2.600"/><path d="M17 36h14v5q0 4-4 4h-6q-4 0-4-4Z" fill="#c9c3d1" stroke="${line}" stroke-width="2.600"/>` + stroke('M20 20l4 4 4-4m-4 4v10', '#c98a2b', 2.4)),
  dubbel: () => drawn(head(-6, -7, .72, '#f6c766') + head(9, 3, .72, '#c9b2ef')),
  ruzie: () => drawn(square(4, 28, 16, '#ffd9a0') + square(28, 4, 16, '#ffd9a0') + stroke('M12 24V12h11', '#d8404a', 3.600) + stroke('m18.500 7 5 5-5 5', '#d8404a', 3.600)),
  leeg: () => drawn(`<rect x="7" y="7" width="34" height="34" rx="9" fill="#fff" stroke="${line}" stroke-width="2.800" stroke-dasharray="6 5.500"/>` + stroke('M18 18l12 12m0-12L18 30', '#a294a6', 3.400)),
  molen: () => drawn(stroke('M39.500 20A16.500 16.500 0 1 0 40 28', line, 7.500) + stroke('M39.500 20A16.500 16.500 0 1 0 40 28', '#7fc6a4', 3.200) + `<path d="M31 19.500h12.500V7Z" fill="#7fc6a4" stroke="${line}" stroke-width="2.600" stroke-linejoin="round"/>`),
  stukken: () => drawn(square(3, 3, 17, '#8fd0c0') + square(28, 28, 17, '#8fd0c0') + stroke('M20 20l8 8', line, 7) + stroke('M20.500 20.500l7 7', '#fff', 3)),
  rondom: () => drawn(square(14, 14, 20, '#ffe2a8') + stroke('M9 19l-5 5 5 5m30-10 5 5-5 5M19 9l5-5 5 5M19 39l5 5 5-5', line, 3.200))
};
export function sign(kind) { const node = el('span', 'sign-art'); node.innerHTML = signs[kind](); node.firstChild.setAttribute('aria-hidden', 'true'); return node; }
// Under the board: what is special about this level. A tap opens the whole explanation.
export function rulesOf(level, panel) {
  const kinds = level.kinds.filter(kind => rules[kind].short);
  panel.hidden = !kinds.length;
  panel.replaceChildren(...kinds.map(kind => { const item = el('span'); item.append(sign(kind), rules[kind].short); return item; }), el('i', 'more-about', '?'));
  panel.onclick = () => explain(level.kinds);
}
function ask(className, title, ...inside) {
  const dialog = el('dialog', className), close = el('button', 'big', 'Begrepen');
  close.onclick = () => dialog.close();
  dialog.addEventListener('close', () => dialog.remove());
  dialog.append(el('h2', '', title), ...inside, close);
  document.body.append(dialog);
  dialog.showModal();
  return dialog;
}
function explain(kinds) {
  const list = el('ul');
  for (const kind of kinds.filter(kind => signs[kind])) { const item = el('li'), words = el('p'), {title, text, help} = rules[kind]; words.append(el('strong', '', title), text, ...help ? [' ', el('span', '', help)] : []); item.append(sign(kind), words); list.append(item); }
  return ask('rules', 'Speciale regels', list);
}
// The first time something new lies on the board, a little board shows how it works. Gives the window, so the clock can wait.
export function introduce(level, seen, write, {cat, cross}) {
  const kind = level.kinds.find(kind => !seen.includes(kind));
  if (!kind) return;
  write([...seen, kind]);
  const {title, text, help} = rules[kind], small = el('div', 'lesson-board');
  small.append(lesson(kind, {cat, cross, tiles: Array.from({length: 5}, (_, i) => tileOf(level, String(i % level.beds)))}));
  const dialog = ask('rules lesson', title, small, el('p', '', text), ...help ? [el('small', '', help)] : []);
  hold(dialog, 2500);
  return dialog;
}
