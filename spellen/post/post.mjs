// Cat Mail (Kattenpost): the screen. The rules are in rules.mjs; this file draws the room, follows your finger and makes the show.
import * as R from './rules.mjs';
import {store, buzz, calm, toast, countUp, chosenCat} from '../kit.mjs';
import {sfx} from '../sfx.mjs';
import {hit, ladder, music} from '../../sound.mjs';
import {createSky} from '../../capy-fx.mjs';
import {enliven, liveCat, mood, pick} from '../../cat-life.mjs';
import {currentPassLevel, requiredXp, stagesOf} from '../../pass-track.mjs';
import {isoDay, dutchDay, weekStart} from '../../economy.mjs';
import {logQuest, logBest} from '../../questlog.mjs';
import {countedOf, totalOf} from '../../ranking-sync.mjs';
import {mailVan} from '../zijwaarts.mjs';
const side = mailVan();

const $ = id => document.getElementById(id), root = new URL('../../', import.meta.url), prefix = 'kattentuin.v1.' + root.pathname + '.';
const save = store('nacht.001') /* the name from when this was another game: everybody keeps their score */, data = save.load({});
data.days ||= {};
data.paid ||= {};
// Every shift together, for the leaderboard; `counted` is how much of the running shift is in it already.
if (data.run) data.counted = countedOf(data, data.run.score, data.days[data.run.day]);
data.total = totalOf(data);
const words = value => value.toLocaleString(globalThis.Language?.locale || 'nl-NL');
const today = () => isoDay(dutchDay(Date.now()));
const {fx, wake} = createSky(document.body, 420);

// ---------- Drawings ----------
// [the box, its shade, the sign on the hatch]
const PAINT = [['#ff86b1', '#c9447a', '#7e1f49'], ['#ffd257', '#d2942a', '#7a4d08'], ['#64bdf7', '#2f7fc0', '#0f4574'], ['#74d694', '#2f9a5c', '#0f5a30'], ['#c9a2ff', '#8a5ed0', '#4c2a88']];
const SIGNS = [
  '<path d="M12 20s-8-4.6-8-10a4.3 4.3 0 0 1 8-2.2A4.3 4.3 0 0 1 20 10c0 5.4-8 10-8 10Z"/>', '<path d="m12 2.5 2.9 6 6.6.900-4.8 4.6 1.2 6.5-5.9-3.2-5.9 3.2 1.2-6.5L2.5 9.4l6.6-.9Z"/>',
  '<path d="M2.5 12q5-7 12-5.5 2.5.500 4 2.5l3.5-3v12l-3.5-3q-1.5 2-4 2.5-7 1.5-12-5.5Z"/>', '<path d="M12 11c4 0 7.5 4 6.5 7-1 2.6-4 1.2-6.5 1.2S6.5 20.6 5.5 18c-1-3 2.5-7 6.5-7Z"/><circle cx="4.6" cy="11" r="2.3"/><circle cx="9" cy="6.2" r="2.5"/><circle cx="15" cy="6.2" r="2.5"/><circle cx="19.4" cy="11" r="2.3"/>',
  '<path d="M14.5 3a9.3 9.3 0 1 0 6.5 13.5A7.6 7.6 0 0 1 14.5 3Z"/>'];
const sign = (color, fill = 'currentColor') => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="${fill}">${SIGNS[color]}</svg>`;
// The cats in the boxes: their fur, the inside of the ears and a mark.
const FURS = [['#f7b65c', '#ffd9b0', '<path d="M-6-22-4-13M6-22 4-13M0-23v9" stroke="#d98a2e" stroke-width="4" stroke-linecap="round"/>'], ['#fff6e8', '#ffc4cd', ''], ['#a9b2c8', '#e9c3cf', '<path d="M-13 24q0-15 13-15t13 15Z" fill="#fff" opacity=".85"/>'], ['#6b5a72', '#e7a9b6', '<path d="M-9 25q0-9 9-9t9 9Z" fill="#fff" opacity=".9"/>'], ['#fff6e8', '#ffc4cd', '<path d="M-29-7-31-28q0-7 7-4l13 8q-2 16-18 17Z" fill="#e79a4c"/>'], ['#d9a37c', '#ffd9c2', '<path d="M-14 24q0-14 14-14t14 14Z" fill="#fff3e2"/>']];
const GREY = ['#b9b2aa', '#857d76', '#4d4640'];
// A box seen from above, with a cat looking out of it and a sticker on the rest. One square is 100 wide.
function blockArt(block, face = true) {
  const {cells} = block, [light, dark, deep] = block.hidden ? GREY : PAINT[block.color], has = (r, c) => cells.some(([y, x]) => y === r && x === c);
  const w = Math.max(...cells.map(([, c]) => c)) + 1, h = Math.max(...cells.map(([r]) => r)) + 1;
  let shape = '';
  for (const [r, c] of cells) {
    shape += `M${c * 100 + 14} ${r * 100 + 14}h72v72h-72Z`;
    if (has(r, c + 1)) shape += `M${c * 100 + 50} ${r * 100 + 14}h100v72h-100Z`;
    if (has(r + 1, c)) shape += `M${c * 100 + 14} ${r * 100 + 50}h72v100h-72Z`;
    if (has(r, c + 1) && has(r + 1, c) && has(r + 1, c + 1)) shape += `M${c * 100 + 50} ${r * 100 + 50}h100v100h-100Z`;
  }
  const carton = (color, more = '') => `<path d="${shape}" fill="${color}" stroke="${color}" stroke-width="18" stroke-linejoin="round" ${more}/>`;
  // The cat sits in the square closest to the middle.
  const mid = [cells.reduce((sum, [r]) => sum + r, 0) / cells.length, cells.reduce((sum, [, c]) => sum + c, 0) / cells.length];
  const spot = [...cells].sort((a, b) => Math.hypot(a[0] - mid[0], a[1] - mid[1]) - Math.hypot(b[0] - mid[0], b[1] - mid[1]))[0];
  const pair = (cells.length === 2 || cells.length === 4) && w <= 2 && h <= 2, x = (pair ? mid[1] : spot[1]) * 100 + 50, y = (pair ? mid[0] : spot[0]) * 100 + 50, size = cells.length === 4 && pair ? 1.3 : 1;
  const [fur, ear, mark] = FURS[(block.id || 0) % FURS.length];
  const cat = `<g transform="translate(${x} ${y}) scale(${size})"><path d="M-37-30h74v62h-74Z" fill="${deep}" stroke="${deep}" stroke-width="8" stroke-linejoin="round" opacity=".62"/><path d="M-41-34-47-20v44l6 12ZM41-34l6 14v44l-6 12Z" fill="#fff" opacity=".42"/><g class="fur"><g transform="translate(0 -3)"><path d="M-29-6-31-28q0-7 7-4l13 8q11-3 22 0l13-8q7-3 7 4l-2 22q8 12 3 22-6 13-32 13T-32 16q-5-10 3-22Z" fill="${fur}" stroke="#3b2630" stroke-width="5" stroke-linejoin="round"/><path d="M-25-24l1 13 9-8m40-5-1 13-9-8" fill="${ear}"/>${mark}
<g class="look" fill="#3b2630"><ellipse cx="-14" cy="2" rx="4.6" ry="6"/><ellipse cx="14" cy="2" rx="4.6" ry="6"/><circle cx="-15.5" cy="-.5" r="1.7" fill="#fff"/><circle cx="12.5" cy="-.5" r="1.7" fill="#fff"/></g><g class="glad" fill="none" stroke="#3b2630" stroke-width="4.5" stroke-linecap="round"><path d="M-20 4q6-7 12 0M8 4q6-7 12 0"/></g><path d="M-4 10h8l-4 4.5Z" fill="#e8798c"/></g></g>
<path d="M-41 28h82v10h-82Z" fill="${light}"/><g fill="${fur}" stroke="#3b2630" stroke-width="4"><ellipse cx="-17" cy="29" rx="9" ry="7"/><ellipse cx="17" cy="29" rx="9" ry="7"/></g></g>`;
  const sticker = (sx, sy, r) => `<g transform="translate(${sx} ${sy})"><circle r="${r}" fill="#fff" opacity=".88"/><g transform="scale(${r / 16.5}) translate(-12 -12)" fill="${deep}">${SIGNS[block.color]}</g></g>`;
  const stickers = block.hidden ? '' : pair && block.axis ? (block.axis === 'h' ? sticker(w * 100 - 25, h * 100 - 21, 12) : sticker(w * 100 - 21, h * 100 - 25, 12)) : pair ? sticker(w * 100 - (w > 1 ? 29 : 50), h * 100 - (h > 1 ? 29 : 50), 16) : cells.filter(cell => cell !== spot).map(([r, c]) => sticker(c * 100 + 50, r * 100 + 48, block.axis ? 16 : 23)).join('');
  const ice = block.ice ? `<g class="ice">${carton('#dff4ff')}</g><path d="M${x - 26} ${y - 30}l16 14m30-20-9 19m-28 44 17-9" stroke="#fff" stroke-width="5" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="30" fill="#fff" opacity=".92"/><text class="count" x="${x}" y="${y + 16}">${block.ice}</text>` : '';
  // An arrow on the first and on the last square of the way it can go.
  const across = block.axis === 'h', ends = [...cells].sort((a, b) => across ? a[1] - b[1] : a[0] - b[0]);
  const arrows = block.axis ? [[ends[0], 180], [ends.at(-1), 0]].map(([[r, c], turn]) => { const d = 'M26-15 39 0 26 15'; return `<g transform="translate(${c * 100 + 50} ${r * 100 + 50}) rotate(${turn + (across ? 0 : 90)})" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${d}" stroke="${deep}" stroke-width="20"/><path d="${d}" stroke="#fff" stroke-width="11"/></g>`; }).join('') : '';
  const query = block.hidden ? `<text x="${x + 34 * size}" y="${y - 20 * size}" fill="#fff" stroke="${deep}" stroke-width="7" paint-order="stroke" font-family="Gabarito, sans-serif" font-weight="800" font-size="44" text-anchor="middle">?</text>` : '';
  return `<svg viewBox="0 0 ${w * 100} ${h * 100}" aria-hidden="true"><g transform="translate(0 8)">${carton(dark)}</g>${carton(light, 'transform="translate(0 -3)"')}${stickers}${face ? cat : ''}${arrows}${ice}${query}</svg>`;
}
const TRICK = {
  ijs: {name: 'Bevroren dozen', help: 'Bezorg eerst andere dozen, dan smelt het ijs.', art: '<g stroke="#4aa9dc" stroke-width="2.6" stroke-linecap="round"><path d="M12 2.5v19M3.8 7.2l16.4 9.6M20.2 7.2 3.8 16.8M9.5 4.5 12 7l2.5-2.5M9.5 19.5 12 17l2.5 2.5"/></g>'},
  pijl: {name: 'Pijldozen', help: 'Die kunnen maar twee kanten op.', art: '<path d="M7.5 7 2.5 12l5 5m9-10 5 5-5 5M3 12h18" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>'},
  verstopt: {name: 'Verrassingsdozen', help: 'Pak ze op om de kleur te zien.', art: '<path d="M8 8.8a4 4 0 1 1 5.9 3.6c-1.3.700-1.9 1.4-1.9 2.7M12 19.5v.1" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>'},
  deuren: {name: 'Wisselende luiken', help: 'Af en toe krijgen de luiken een andere kleur.', art: '<rect x="3" y="4" width="8" height="16" rx="2.5" fill="#ff86b1"/><rect x="13" y="4" width="8" height="16" rx="2.5" fill="#64bdf7"/><circle cx="9" cy="12" r="1.2" fill="#fff"/><circle cx="19" cy="12" r="1.2" fill="#fff"/>'},
  draai: {name: 'Draaiende vloer', help: 'Af en toe draait alles een kwartslag.', art: '<path d="M19.5 12a7.5 7.5 0 1 1-2.6-5.7L19.5 8.5M19.5 4v4.5H15" fill="none" stroke="#e39a1e" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>'},
  spiegel: {name: 'Omgekeerde vloer', help: 'Af en toe wordt alles omgekeerd.', art: '<path d="M9.5 5v14L2.5 17ZM14.5 5v14l7-2Z" fill="#a06be0"/><path d="M12 3v2.5M12 9v2.5M12 15v2.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'}
};
const trickArt = trick => `<svg viewBox="0 0 24 24" aria-hidden="true">${TRICK[trick].art}</svg>`;

// ---------- The room ----------
let game = null, cell = 48, held = null, busy = false;
const nodes = new Map(), doors = [];
function measure() {
  const box = document.querySelector('.play').getBoundingClientRect();
  cell = Math.floor(Math.min(box.width - 2, box.height - 20, 560) / 7.92);
  $('room').style.setProperty('--cell', cell + 'px');
  if (game) for (const block of game.blocks) place(block);
}
const spread = block => [Math.max(...block.cells.map(([, c]) => c)) + 1, Math.max(...block.cells.map(([r]) => r)) + 1];
function place(block, row = block.row, col = block.col) {
  const node = nodes.get(block.id);
  if (node) node.style.transform = `translate(${(col * cell).toFixed(1)}px, ${(row * cell).toFixed(1)}px)`;
}
function dress(block) {
  let node = nodes.get(block.id);
  if (!node) {
    node = document.createElement('button');
    node.type = 'button';
    node.className = 'block';
    node.dataset.id = block.id;
    nodes.set(block.id, node);
    $('floor').append(node);
  }
  const [w, h] = spread(block), look = JSON.stringify([block.cells, block.color, block.ice, block.hidden, block.axis]);
  node.style.width = w * cell + 'px';
  node.style.height = h * cell + 'px';
  if (node.dataset.look !== look) { node.dataset.look = look; node.innerHTML = blockArt(block); }
  node.setAttribute('aria-label', (block.ice ? 'bevroren' : block.hidden ? 'grijs' : R.COLORS[block.color]) + ' doos van ' + block.cells.length);
  place(block);
  return node;
}
function drawDoors(fresh) {
  game.doors.forEach((door, i) => {
    const node = doors[i] ||= $('doors').appendChild(document.createElement('div'));
    const [light, , deep] = PAINT[door.color];
    node.className = 'door' + (i === fresh ? ' new' : '');
    node.dataset.side = door.side;
    node.style.setProperty('--from', door.from);
    node.style.setProperty('--c', light);
    node.style.setProperty('--d', deep);
    if (node.dataset.color !== String(door.color)) { node.dataset.color = door.color; node.innerHTML = sign(door.color); }
  });
  while (doors.length > game.doors.length) doors.pop().remove();
}
let shown = 0, counting = 0;
function drawStatus(bump) {
  const from = shown, to = game.score, start = performance.now();
  shown = to;
  cancelAnimationFrame(counting);
  if (!bump || calm()) $('score').textContent = words(to);
  else (function step(now) { const k = Math.min(1, Math.max(0, (now - start) / 420)); $('score').textContent = words(Math.round(from + (to - from) * (1 - (1 - k) ** 3))); if (k < 1) counting = requestAnimationFrame(step); }(start));
  if (bump) { $('score').classList.remove('bump'); void $('score').offsetWidth; $('score').classList.add('bump'); }
  drawTimes();
  const paid = data.paid[game.day], won = paid || game.score >= R.GOAL;
  // First the goal of the day, after that your own best of today.
  const aim = !won ? R.GOAL : game.target || 0, there = game.score >= aim;
  $('goal').classList.toggle('done', there);
  $('goal').style.setProperty('--p', there ? 1 : game.score / aim);
  $('goal-text').textContent = !won ? 'Doel: ' + words(aim) : !aim ? 'Dagdoel gehaald!' : there ? 'Je beste van vandaag!' : 'Beste vandaag: ' + words(aim);
  const clock = R.clockOf(game), [hours, minutes] = clock.split(':').map(Number);
  $('time').textContent = clock;
  // The hands only turn forward.
  const turn = game.saved / R.HOUR;
  $('hour').style.transform = `rotate(${(8 + turn) * 30}deg)`;
  $('minute').style.transform = `rotate(${turn * 360}deg)`;
  document.querySelector('.sky').style.setProperty('--late', Math.min(1, game.saved / (R.HOUR * 9)).toFixed(3));
  const [w, h] = spread(game.next), unit = Math.min(17, 40 / h, 62 / w);
  const look = JSON.stringify([game.next.id]);
  if ($('next').dataset.look !== look) {
    $('next').dataset.look = look;
    $('next').innerHTML = blockArt(game.next, false);
    const art = $('next').firstChild;
    art.style.width = w * unit + 'px'; art.style.height = h * unit + 'px';
    if (!calm()) art.animate([{transform: 'translateX(26px) scale(.4)', opacity: 0}, {transform: 'none', opacity: 1}], {duration: 260, easing: 'cubic-bezier(.3,.7,.3,1.2)'});
  }
  // Dots: so many moves until it falls. When it fits nowhere, the box asks for room.
  const next = R.coming(game), box = $('next').parentElement;
  $('wait').replaceChildren(...[0, 1].map(i => { const dot = document.createElement('i'); dot.className = i < next.wait ? 'on' : ''; return dot; }));
  if (next.count > 1) $('wait').append(Object.assign(document.createElement('b'), {textContent: '×' + next.count}));
  if (!next.room && !box.classList.contains('full') && !game.over) { hit('boink', 55, {vol: .3}); $('hint').textContent = 'Maak plek voor de volgende doos!'; }
  else if (next.room && box.classList.contains('full')) $('hint').textContent = '';
  box.classList.toggle('full', !next.room);
}
function draw() {
  for (const [id, node] of nodes) if (!game.blocks.some(block => block.id === id)) { node.remove(); nodes.delete(id); }
  for (const block of game.blocks) dress(block);
  drawDoors();
  drawStatus();
}

// ---------- Sliding ----------
const at = event => { const box = $('floor').getBoundingClientRect(); return [(event.clientX - box.left) / cell, (event.clientY - box.top) / cell]; };
// The block under a finger, or the one right next to it: a finger is bigger than you think.
function under(x, y) {
  let best = null, near = .42;
  for (const block of game.blocks) for (const [r, c] of R.cellsOf(block)) {
    const far = Math.hypot(Math.max(c - x, 0, x - c - 1), Math.max(r - y, 0, y - r - 1));
    if (far < near && nodes.has(block.id)) { near = far; best = block; }
  }
  return best;
}
$('room').addEventListener('pointerdown', event => {
  if (held || busy || game.over || event.button) return;
  const [x, y] = at(event), block = under(x, y), node = block && nodes.get(block.id);
  if (!node) return;
  event.preventDefault();
  if (block.ice) { shakeOff(node); $('hint').textContent = 'Nog ' + block.ice + (block.ice === 1 ? ' doos bezorgen' : ' dozen bezorgen') + ', dan smelt het ijs.'; return; }
  if (block.hidden) { delete block.hidden; dress(block); sfx.pop(); persist(); }
  held = {block, node, id: event.pointerId, row: block.row, col: block.col, x, y, map: R.reach(game, block), from: [block.row, block.col]};
  node.classList.add('held');
  try { $('room').setPointerCapture(event.pointerId); } catch {}
  for (const [i, door] of game.doors.entries()) doors[i].classList.toggle('calls', door.color === block.color);
  hit('wood', 64, {vol: .2});
  buzz(8);
});
const free = (row, col) => row >= 0 && col >= 0 && row < R.SIZE && col < R.SIZE && held.map.has(row * R.SIZE + col);
$('room').addEventListener('pointermove', event => {
  if (!held || event.pointerId !== held.id) return;
  const [x, y] = at(event), wantRow = held.from[0] + y - held.y, wantCol = held.from[1] + x - held.x, far = (row, col) => Math.hypot(row - wantRow, col - wantCol);
  // Square by square towards the finger, around a corner when that is the way.
  for (let i = 0; i < 12; i++) {
    const near = [[0, 1], [1, 0], [0, -1], [-1, 0]].map(([r, c]) => [held.row + r, held.col + c]).filter(spot => free(...spot)).sort((a, b) => far(...a) - far(...b))[0];
    if (near && far(...near) < far(held.row, held.col) - .02) { [held.row, held.col] = near; hit('hat', 60, {vol: .1}); continue; }
    const goal = [Math.round(wantRow), Math.round(wantCol)], way = free(...goal) && far(...goal) < far(held.row, held.col) - .3 && around(goal);
    if (way) { [held.row, held.col] = goal; continue; }
    break;
  }
  const {block} = held, door = R.doorFor(game, block, held.row, held.col);
  const lean = (want, back, ahead) => want < 0 ? back ? Math.max(-.5, want) : Math.max(-.07, want * .15) : ahead ? Math.min(.5, want) : Math.min(.07, want * .15);
  const dr = wantRow - held.row, dc = wantCol - held.col;
  // Pushed through its door: out it goes.
  const push = door ? [-dr, dc, dr, -dc][door.side] : 0;
  if (push > .42) return leave(held.row, held.col, door);
  place(block, held.row + lean(dr, free(held.row - 1, held.col) || door?.side === 0, free(held.row + 1, held.col) || door?.side === 2), held.col + lean(dc, free(held.row, held.col - 1) || door?.side === 3, free(held.row, held.col + 1) || door?.side === 1));
});
// Is this square close by, over free squares? Never further than five steps, so a block does not jump over others.
function around([row, col]) {
  const seen = new Set([held.row * R.SIZE + held.col]);
  let edge = [[held.row, held.col]];
  for (let i = 0; i < 5; i++) {
    edge = edge.flatMap(([r, c]) => [[r, c + 1], [r + 1, c], [r, c - 1], [r - 1, c]]).filter(([r, c]) => free(r, c) && !seen.has(r * R.SIZE + c) && seen.add(r * R.SIZE + c));
    if (edge.some(([r, c]) => r === row && c === col)) return true;
  }
  return false;
}
function letGo() {
  const {node} = held;
  node.classList.remove('held');
  for (const door of doors) door.classList.remove('calls');
  held = null;
}
function drop(event) {
  if (!held || event.pointerId !== held.id) return;
  const {block, row, col} = held;
  const [x, y] = at(event), door = event.type === 'pointerup' && R.doorFor(game, block, row, col), dr = held.from[0] + y - held.y - row, dc = held.from[1] + x - held.x - col;
  if (door && [-dr, dc, dr, -dc][door.side] > .12) return leave(row, col, door);
  letGo();
  place(block, row, col);
  if (row === block.row && col === block.col) return;
  hit('thud', 60, {vol: .22});
  act(R.move(game, block.id, row, col));
}
for (const type of ['pointerup', 'pointercancel']) $('room').addEventListener(type, drop);
// With a keyboard: the arrows slide, Enter sends it out of its door from anywhere it can reach.
$('floor').addEventListener('keydown', event => {
  const node = event.target.closest('.block'), step = {ArrowUp: [-1, 0], ArrowRight: [0, 1], ArrowDown: [1, 0], ArrowLeft: [0, -1]}[event.key];
  if (!node || busy || game.over || (!step && event.key !== 'Enter')) return;
  event.preventDefault();
  const block = game.blocks.find(item => item.id === Number(node.dataset.id)), map = R.reach(game, block);
  if (step) { const [row, col] = [block.row + step[0], block.col + step[1]], door = R.doorFor(game, block, block.row, block.col); if (door && [-step[0], step[1], step[0], -step[1]][door.side] > 0) return leave(block.row, block.col, door, block); return map.has(row * R.SIZE + col) && row >= 0 && col >= 0 && col < R.SIZE ? act(R.move(game, block.id, row, col)) : shakeOff(node); }
  for (const key of map.keys()) { const row = Math.floor(key / R.SIZE), col = key % R.SIZE, door = R.doorFor(game, block, row, col); if (door) return leave(row, col, door, block); }
  shakeOff(node);
});
function shakeOff(node) { node.classList.remove('stuck'); void node.offsetWidth; node.classList.add('stuck'); hit('wood', 52, {vol: .3}); buzz(14); setTimeout(() => node.classList.remove('stuck'), 360); }

// ---------- Out of the door ----------
const friends = ['miso', 'pixel', 'mochi', 'luna', 'kaneel', 'mint', 'parel', 'nova'].map(name => new URL('assets/skin-' + name + '.svg', root).href);
const center = node => { const box = node.getBoundingClientRect(); return [box.left + box.width / 2, box.top + box.height / 2]; };
function leave(row, col, door, block = held.block) {
  const node = nodes.get(block.id), index = game.doors.indexOf(door);
  if (held) letGo();
  const result = R.move(game, block.id, row, col, true);
  if (!result.ok) { place(block); return; }
  nodes.delete(block.id);
  side.add(PAINT[block.color][0]);
  const [w, h] = spread(block), [dx, dy] = [[0, -h - .7], [w + .7, 0], [0, h + .7], [-w - .7, 0]][door.side], [x, y] = center(doors[index]), scale = cell / 44;
  node.style.zIndex = 1;
  if (calm()) node.remove();
  else node.animate([{transform: `translate(${col * cell}px, ${row * cell}px)`}, {transform: `translate(${(col + dx) * cell}px, ${(row + dy) * cell}px)`}], {duration: 240, easing: 'cubic-bezier(.4,0,.9,.6)', fill: 'forwards'}).onfinish = () => node.remove();
  sfx.fish(result.combo - 1);
  sfx.meow(1 + Math.min(8, result.combo) * .035);
  buzz(18);
  if (!calm()) {
    const [light, dark] = PAINT[block.color];
    doors[index].animate([{filter: 'brightness(1)'}, {filter: 'brightness(1.7)', offset: .3}, {filter: 'brightness(1)'}], {duration: 460});
    fx.add({kind: 'ring', x, y, reach: 62 * scale, wide: 9, color: light, life: .5});
    fx.burst('star', x, y, 10 + Math.min(12, result.combo * 2), {color: [light, '#fff', '#ffe08a'], speed: 230 * scale, up: 60, g: 320, size: .85, life: .9});
    // The cat is awake and jumps away, to the score.
    const cat = liveCat(pick(friends), 'leaver'), [tx, ty] = center($('score'));
    document.body.append(cat);
    cat.style.left = x + 'px'; cat.style.top = y + 'px';
    mood(cat, 'glad', 1200);
    cat.animate([{transform: 'scale(.3)'}, {transform: `translate(${(tx - x) * .12}px, ${-46}px) scale(1.12)`, offset: .28}, {transform: `translate(${(tx - x) * .55}px, ${(ty - y) * .5 - 70}px) scale(.95) rotate(${tx > x ? 14 : -14}deg)`, offset: .66}, {transform: `translate(${tx - x}px, ${ty - y}px) scale(.25)`, opacity: .3}], {duration: 720, easing: 'ease-in-out'}).onfinish = () => cat.remove();
    const gain = document.createElement('div'), times = R.timesFor(result.combo);
    gain.className = 'gain';
    gain.textContent = '+' + result.points;
    if (times > 1) gain.append(Object.assign(document.createElement('small'), {textContent: '×' + times}));
    document.body.append(gain);
    const half = gain.offsetWidth / 2 + 8;
    gain.style.left = Math.max(half, Math.min(innerWidth - half, x)) + 'px'; gain.style.top = Math.max(120, y - 10) + 'px';
    gain.animate([{opacity: 0, transform: 'scale(.4)'}, {opacity: 1, transform: 'scale(1.18)', offset: .2}, {transform: 'none', offset: .34}, {opacity: 1, offset: .75}, {opacity: 0, transform: 'translateY(-34px)'}], {duration: 950}).onfinish = () => gain.remove();
    wake();
  }
  act(result, true);
}

// ---------- What a move sets off ----------
const later = time => new Promise(done => setTimeout(done, calm() ? 0 : time));
async function act(result, scored) {
  if (!result.ok) { draw(); return; }
  if (!$('next').parentElement.classList.contains('full')) $('hint').textContent = '';
  const before = Number.isInteger(game.record) ? game.record : game.record = data.best || 0;
  persist();
  // Battlepass quests: only counts, nothing else leaves this game.
  logQuest({'post-leeg': result.events.some(event => event.kind === 'empty') ? 1 : 0, 'post-record': game.over && !game.ended && before > 0 && game.score > before ? 1 : 0});
  logBest('post-rij', game.combo);
  logBest('post-punten', game.score);
  logBest('post-play', 1);
  const goalBefore = data.paid[game.day];
  if (scored) setTimeout(() => drawStatus(true), calm() ? 0 : 420);
  const events = result.events, has = kind => events.filter(event => event.kind === kind);
  const room = events.find(event => ['deuren', 'draai', 'spiegel'].includes(event.kind)), fresh = new Set(has('new').map(event => event.id));
  // You can play on right away; only while the room itself moves you have to wait.
  busy = !!room || game.over;
  const now = game;
  if (has('thaw').length) {
    await later(220);
    for (const {id} of has('thaw')) { const node = nodes.get(id); if (!node) continue; const [x, y] = center(node); if (!calm()) { fx.burst('shard', x, y, 16, {color: ['#dff4ff', '#a9e2ff', '#fff'], speed: 220, up: 120, g: 700, size: .9, life: .8}); wake(); } hit('box', ladder(9), {vol: .16}); hit('brush', 60, {vol: .2}); }
  }
  if (now !== game) return;
  // First the blocks that were already there, so the numbers on the ice count down.
  if (!room) for (const block of game.blocks) if (nodes.has(block.id) && block !== held?.block) dress(block);
  if (has('empty').length) {
    toast('Alles bezorgd! +' + R.EMPTY, 1500);
    sfx.power();
    if (!calm()) { const [x, y] = center($('floor')); fx.burst('spark', x, y, 40, {color: ['#ffe08a', '#fff', '#c9a2ff'], speed: 420, up: 60, g: 200, size: 1.2, life: 1.2}); wake(); }
    await later(360);
  }
  for (const event of has('hour')) { hourBanner(event); music.layer('spannend', event.hour > 2); }
  if (has('door').length) { drawDoors(game.doors.length - 1); hit('bell', ladder(5), {vol: .16}); }
  if (room) await stir(room.kind, fresh);
  else drawDoors(has('door').length ? game.doors.length - 1 : -1);
  if (fresh.size) await later(scored ? 200 : 90);
  for (const id of fresh) {
    const block = now === game && game.blocks.find(item => item.id === id);
    if (!block) continue;
    const node = dress(block);
    if (!calm()) { node.classList.add('new'); setTimeout(() => node.classList.remove('new'), 460); }
    setTimeout(() => { hit('thud', 60, {vol: .3}); hit('wood', 48, {vol: .16}); }, calm() ? 0 : 240);
    await later(90);
  }
  if (now !== game) return;
  drawStatus();
  if (room && !game.over) busy = false;
  if (!goalBefore && game.score >= R.GOAL) reward();
  if (game.over && !game.ended) { game.ended = true; finish(); }
}
// The whole room turns or flips. It is drawn in the new way and comes from the old one.
async function stir(kind, fresh) {
  hit('whoosh', 60, {vol: .34, speed: .6});
  $('hint').textContent = TRICK[kind].name;
  if (kind === 'deuren') {
    if (!calm()) for (const door of doors) door.animate([{transform: 'none'}, {transform: 'scale(.8)'}, {transform: 'scale(1.12)'}, {transform: 'none'}], {duration: 520, easing: 'ease-in-out'});
    await later(160);
    drawDoors();
    for (const block of game.blocks) if (!fresh.has(block.id)) dress(block);
    return later(300);
  }
  const old = $('floor').style.transition;
  for (const node of nodes.values()) node.style.transition = 'none';
  for (const block of game.blocks) if (!fresh.has(block.id)) dress(block);
  // The doors move along with their place, not their colour.
  drawDoors();
  if (!calm()) {
    const from = kind === 'draai' ? 'rotate(-90deg)' : 'scaleX(-1)';
    $('room').animate([{transform: from}, {transform: kind === 'draai' ? 'rotate(4deg)' : 'scaleX(1.03)', offset: .8}, {transform: 'none'}], {duration: 720, easing: 'cubic-bezier(.4,0,.2,1)'});
    for (const node of nodes.values()) node.querySelector('.fur')?.animate([{opacity: .2}, {opacity: 1}], {duration: 700});
  }
  $('floor').style.transition = old;
  await later(730);
  for (const node of nodes.values()) node.style.transition = '';
}
// ×2, ×3… hangs over the room as long as your row lasts. After one move without a cat it turns pale: the next has to count.
let worth = 1;
function drawTimes() {
  const box = $('times'), times = R.timesFor(game.combo + 1), last = game.combo > 0 && game.idle > 0;
  if (times > 1) {
    box.hidden = false;
    box.textContent = '×' + times;
    box.classList.toggle('last', last);
    if (times > worth && !calm()) box.animate([{transform: 'scale(.3)'}, {transform: 'scale(1.7)', offset: .45}, {transform: 'none'}], {duration: 460, easing: 'cubic-bezier(.3,.7,.3,1.2)'});
  } else if (!box.hidden) {
    const done = () => { if (R.timesFor(game.combo + 1) < 2) box.hidden = true; };
    if (calm()) done(); else box.animate([{transform: 'none'}, {transform: 'translateY(60px) rotate(38deg)', opacity: 0}], {duration: 420, easing: 'ease-in'}).onfinish = done;
  }
  worth = times;
}
let bannerTimer;
function hourBanner({hour, trick}) {
  const box = $('banner'), [time, name, help] = box.children;
  time.textContent = String((8 + hour) % 24).padStart(2, '0') + ':00';
  name.textContent = trick ? TRICK[trick].name : hour === 1 ? 'Er komt een kleur bij' : 'Het wordt drukker';
  help.textContent = trick ? TRICK[trick].help : '';
  box.hidden = false;
  hit('bell', 72, {vol: .26}); hit('bell', 67, {at: .2, vol: .26});
  clearTimeout(bannerTimer);
  if (!calm()) box.animate([{opacity: 0, transform: 'scaleY(.2)'}, {opacity: 1, transform: 'none', offset: .1}, {opacity: 1, offset: .86}, {opacity: 0}], {duration: trick ? 2600 : 1500});
  bannerTimer = setTimeout(() => { box.hidden = true; }, trick ? 2580 : 1480);
}
// It is never in the way: a touch and it is gone.
addEventListener('pointerdown', () => { const box = $('banner'); if (box.hidden) return; clearTimeout(bannerTimer); for (const move of box.getAnimations()) move.cancel(); if (calm()) box.hidden = true; else box.animate([{opacity: 1}, {opacity: 0}], {duration: 140}).onfinish = () => { box.hidden = true; }; }, true);

// ---------- The prize of the day ----------
// Two levels of the Battlepass, once a day. The puzzles that were here before paid the same prize, so whoever had it today is done.
const locked = change => navigator.locks ? navigator.locks.request(prefix + 'shop', change) : change();
const old = () => { try { return JSON.parse(localStorage.getItem('kattentuin.nightmare.live.v1'))?.rewarded || {}; } catch { return {}; } };
for (const day of Object.keys(old())) data.paid[day] ||= true;
async function reward() {
  const {day} = game;
  if (data.paid[day]) return;
  const done = await locked(() => {
    try {
      const key = prefix + 'weekly.004', state = JSON.parse(localStorage.getItem(key)), pass = state?.weeks?.[isoDay(weekStart(Math.round(Date.parse(day + 'T00:00:00Z') / 86400000)))];
      if (!pass) return false;
      // Already paid on the home screen (weekly.mjs).
      if (!pass.mail?.[day]) pass.xp = Math.max(pass.xp, requiredXp(Math.min(stagesOf(pass), currentPassLevel(pass) + 2), pass));
      localStorage.setItem(key, JSON.stringify(state));
      return true;
    } catch { return false; }
  });
  if (!done) return;
  data.paid[day] = true;
  game.prize = true;
  persist();
  drawStatus();
  music.duck(1.6);
  sfx.power();
  toast('Dagdoel gehaald! Je Battlepass stijgt 2 levels.', 3200);
  if (!calm()) { const [x, y] = center($('goal')); fx.burst('star', x, y, 26, {color: ['#f7c948', '#fff', '#ffe08a'], speed: 320, up: 70, g: 380, size: 1, life: 1.3}); wake(); }
}

// ---------- Beginning and end ----------
function persist() {
  data.days[game.day] = Math.max(data.days[game.day] || 0, game.score);
  data.best = Math.max(data.best || 0, game.score);
  data.total += game.score - Math.min(data.counted || 0, game.score);
  data.counted = game.score;
  data.run = game.over ? null : game;
  // Two weeks is enough for the calendar.
  for (const list of [data.days, data.paid]) for (const day of Object.keys(list).sort().slice(0, -21)) delete list[day];
  save.save(data);
}
function begin(again) {
  const day = today();
  const goesOn = !again && data.run?.day === day && !data.run.over;
  game = goesOn ? data.run : Object.assign(R.newGame(day), {target: data.days[day] || 0});
  if (!goesOn) data.counted = 0;
  for (const node of nodes.values()) node.remove();
  nodes.clear();
  document.body.classList.remove('over');
  shown = game.score;
  busy = false;
  measure();
  draw();
  music.layer('spannend', R.hourOf(game.saved) > 2);
  $('hint').textContent = game.moves ? '' : 'Schuif elke doos naar zijn eigen luik.';
  if (!calm()) for (const [i, block] of game.blocks.entries()) { const node = nodes.get(block.id); node.firstElementChild.animate([{transform: 'scale(1.6)', opacity: 0}, {transform: 'none', opacity: 1}], {duration: 380, delay: i * 90, fill: 'backwards', easing: 'cubic-bezier(.3,.7,.3,1.2)'}); }
}
function lobby() {
  const day = today(), best = data.days[day] || 0, paid = data.paid[day], going = data.run?.day === day && data.run.moves > 0;
  $('lobby-text').textContent = 'Iedereen krijgt vandaag dezelfde dozen. Je mag zo vaak proberen als je wilt.';
  $('lobby-best').textContent = best ? 'Vandaag: ' + words(best) + ' punten' : 'Nog niet gespeeld';
  $('lobby-goal').textContent = paid ? 'Je Battlepass steeg al 2 levels.' : 'Haal ' + words(R.GOAL) + ' voor 2 Battlepass-levels.';
  $('lobby-ring').style.setProperty('--p', paid ? 1 : Math.min(1, best / R.GOAL));
  // In the order they come; a tap tells what each one does.
  $('trick-text').textContent = 'Tik op een plaatje om te zien wat het is.';
  $('lobby-tricks').replaceChildren(...R.tricksOf(day).map(trick => {
    const item = document.createElement('li'), button = document.createElement('button');
    button.type = 'button';
    button.innerHTML = trickArt(trick);
    button.setAttribute('aria-label', TRICK[trick].name);
    button.setAttribute('aria-pressed', 'false');
    button.onclick = () => {
      for (const other of $('lobby-tricks').querySelectorAll('button')) other.setAttribute('aria-pressed', other === button);
      $('trick-text').textContent = TRICK[trick].help;
      hit('kalimba', 72, {vol: .2});
    };
    item.append(button);
    return item;
  }));
  const monday = weekStart(dutchDay(Date.now())), name = new Intl.DateTimeFormat(globalThis.Language?.locale || 'nl-NL', {weekday: 'short', timeZone: 'UTC'});
  $('week').replaceChildren(...Array.from({length: 7}, (_, i) => {
    const date = isoDay(monday + i), item = document.createElement('li'), label = document.createElement('span');
    item.className = [date === day ? 'today' : '', data.paid[date] ? 'won' : data.days[date] ? 'played' : ''].join(' ').trim();
    item.innerHTML = '<i><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="m5.5 12.5 4.5 4.5 9-10" fill="none" stroke="' + (data.paid[date] ? '#fff' : 'none') + '" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></svg></i>';
    label.translate = false;
    label.textContent = name.format(new Date((monday + i) * 86400000));
    item.append(label);
    return item;
  }));
  $('start').textContent = going ? 'Verder spelen' : 'Spelen';
  $('lobby').showModal();
}
$('start').onclick = () => { $('lobby').close(); sfx.tap(); if (game.day !== today()) begin(); if (!data.seen) { data.seen = true; save.save(data); $('intro').showModal(); } };
$('lobby').addEventListener('cancel', event => { event.preventDefault(); location.href = '../../'; });
$('help').onclick = () => $('intro').showModal();
$('again').onclick = () => { $('over').close(); begin(true); };
const cat = $('over-cat');
cat.src = chosenCat().art;
const face = enliven(cat);
async function finish() {
  const record = game.score > 0 && game.score >= (data.best || 0) && (data.before || 0) < game.score;
  busy = true;
  document.body.classList.add('over');
  $('hint').textContent = 'De volgende doos past nergens meer.';
  music.duck(2.5);
  sfx.lose();
  buzz(40);
  if (!calm()) {
    [...nodes.values()].forEach((node, i) => node.firstElementChild.animate([{transform: 'none'}, {transform: 'rotate(-3deg)'}, {transform: 'rotate(3deg)'}, {transform: 'none'}], {duration: 260, iterations: 3, delay: i * 20}));
    const [x, y] = center($('floor'));
    for (let i = 0; i < 6; i++) fx.add({kind: 'words', text: '!', x: x + (i - 3) * 26, y: y - i * 9, vx: 8, vy: -34, sway: 14, size: 1.2 + i * .15, life: 2, age: -i * .15, color: '#fff', edge: '#a02c37'});
    wake();
  }
  persist();
  await new Promise(done => setTimeout(done, calm() ? 200 : 1300));
  const wonNow = game.prize;
  $('over-title').textContent = record && data.before ? 'Nieuw record!' : 'Je dienst zit erop!';
  data.before = Math.max(data.before || 0, game.score);
  save.save(data);
  $('over-text').textContent = game.score >= data.days[game.day] ? 'Je beste score van vandaag.' : 'Je beste van vandaag is ' + words(data.days[game.day]) + '.';
  $('over-saved').textContent = game.saved;
  $('over-row').textContent = game.best;
  $('over-time').textContent = R.clockOf(game);
  $('over-prize').hidden = !wonNow;
  $('over-prize').textContent = 'Je Battlepass steeg 2 levels!';
  $('over').showModal();
  countUp($('over-score'), game.score);
  mood(face, 'glad', 2600);
  if (record) { sfx.record(); if (!calm()) { fx.pour(1.8, 30, () => ({kind: 'star', x: Math.random() * innerWidth, y: -16, vy: 140 + Math.random() * 120, g: 120, spin: 3, size: .7 + Math.random() * .8, life: 3, color: pick(['#f7c948', '#fff', '#c9a2ff'])})); wake(); } }
  if (matchMedia('(min-width: 1px)').matches) busy = false;
}
// Only what you did, nothing that spoils the day for someone else.
$('share').onclick = async () => {
  const english = globalThis.Language?.current === 'en', date = new Date(game.day + 'T12:00:00').toLocaleDateString(english ? 'en-GB' : 'nl-NL', {day: 'numeric', month: 'long'});
  const text = 'Kattentuin ' + (english ? 'Cat Mail, ' : 'Kattenpost, ') + date + '\n📦 ' + game.saved + (english ? ' boxes delivered' : ' dozen bezorgd') + '\n🔥 ' + game.best + (english ? ' in a row' : ' op een rij') + '\n🕐 ' + R.clockOf(game) + '\n⭐ ' + words(game.score) + (english ? ' points' : ' punten') + (game.score >= R.GOAL ? ' ✅' : '');
  try {
    if (navigator.share) await navigator.share({text: text + '\n' + root.href});
    else { await navigator.clipboard.writeText(text + '\n' + root.href); toast('Gekopieerd. Plak het waar je wilt.'); }
  } catch {}
};
$('how-1').innerHTML = blockArt({cells: R.SHAPES.two, color: 0}).replace('<svg ', '<svg style="height:24px;width:48px" ');
$('how-2').innerHTML = blockArt({cells: R.SHAPES.dot, color: 1});
$('how-3').innerHTML = blockArt({cells: R.SHAPES.corner, color: 2});
addEventListener('resize', measure);
new ResizeObserver(measure).observe(document.querySelector('.play'));
begin();
lobby();
music.start('post');
