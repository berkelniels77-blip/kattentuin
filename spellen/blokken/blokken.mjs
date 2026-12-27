// Blokkendoos: the screen. Rules live in rules.mjs; this file draws the box and handles dragging.
import {hit, ladder, music} from '../../sound.mjs';
import {sfx} from '../sfx.mjs';
import * as R from './rules.mjs';
import {store, buzz, calm, toast, confetti, countUp, chosenCat} from '../kit.mjs';
import {logQuest, logBest, logRound} from '../../questlog.mjs';
import {countedOf, totalOf} from '../../ranking-sync.mjs';
import {followScene} from '../../scene.mjs';
import {createSky} from '../../capy-fx.mjs';
import {duck, enliven, hop, mood as feel, shake} from '../../cat-life.mjs';
import {lines, sayBeside} from '../../puzzle-show.mjs';
import {createVisitors} from '../../visitors.mjs';
import {harbour, wide} from '../zijwaarts.mjs';
followScene(document.getElementById('garden'));
const side = harbour();
// The cat looking over the box is the cat you chose in Kattentuin.
const cat = chosenCat();
document.getElementById('peek').src = cat.art;
document.querySelector('.paws path').setAttribute('fill', cat.fur);

const $ = id => document.getElementById(id);
// ---------- The show: your cat lives, blocks burst, and now and then somebody comes by ----------
const peek = enliven($('peek')), {fx, wake} = createSky(document.body, 380), pick = list => list[Math.floor(Math.random() * list.length)];
const box = node => { const r = node.getBoundingClientRect(); return {x: r.left + r.width / 2, y: r.top + r.height / 2, size: r.width, top: r.top, bottom: r.bottom, left: r.left, right: r.right}; };
const say = (text, time) => { if (!calm()) sayBeside($('crate'), text, time); };
const visitors = createVisitors({game: document.body, board: $('board'), fx, wake, box, feedback() {}, mumble: say, boardCats: () => [], myCat: () => peek, thinking: () => pick(lines.think), asleep() {},
  acts: ['flutter', 'flutter', 'scurry', 'crawl', 'roll', 'stretch', 'hide', 'leap', 'bubbles', 'chase'], playing: () => !game.over && !drag && !document.hidden && !calm() && !document.querySelector('dialog[open]')});
const save = store('blokken.001');
const data = save.load({});
let game = R.load(data.game);
let best = Math.max(0, Number(data.best) || 0, game.score);
// Everything you ever scored here, for the leaderboard, and how much of this round is in it already.
let total = Math.max(totalOf(data), game.score), counted = countedOf(data, game.score);
function persist() {
  total += game.score - counted;
  counted = game.score;
  save.save({game, best, total, counted, start, seen: true});
}

const cells = [];
let drag = null;

function size() {
  // The box takes the width of the screen, but leaves room for your cat above it and the tray below it.
  const flat = innerWidth > innerHeight && innerHeight <= 560;
  if (flat) return $('board').style.setProperty('--cell', Math.max(22, Math.floor((document.querySelector('.play').clientHeight - 40 - 20) / R.SIZE)) + 'px');
  const short = innerHeight <= 640, height = document.querySelector('.play').clientHeight - (short ? 58 + 8 + 112 : 82 + 18 + 138);
  const room = Math.min(innerWidth - 32, height, 480) - 20;
  $('board').style.setProperty('--cell', Math.max(26, Math.floor(room / R.SIZE)) + 'px');
}

function buildBoard() {
  const board = $('board');
  for (let i = 0; i < R.SIZE * R.SIZE; i++) {
    const cell = document.createElement('div');
    cell.className = 'cell';
    cell.setAttribute('role', 'gridcell');
    cells.push(cell);
  }
  board.replaceChildren(...cells);
}
// The box opens: the squares come up from the middle.
function grow() {
  if (calm()) return;
  cells.forEach((cell, i) => cell.animate([{opacity: 0, transform: 'scale(0) rotate(-40deg)'}, {opacity: 1, transform: 'scale(1.12)', offset: .6}, {transform: 'none'}],
    {duration: 420, delay: 120 + Math.hypot(Math.floor(i / R.SIZE) - 3.5, i % R.SIZE - 3.5) * 62, fill: 'backwards', easing: 'cubic-bezier(.3,.7,.3,1)'}));
}

function drawBoard() {
  game.board.forEach((value, i) => {
    const cell = cells[i];
    const on = value > 0;
    if (on !== cell.classList.contains('on') || (on && cell.style.getPropertyValue('--c') !== R.COLORS[value - 1])) {
      cell.classList.toggle('on', on);
      if (on) cell.style.setProperty('--c', R.COLORS[value - 1]); else cell.style.removeProperty('--c');
    }
    cell.setAttribute('aria-label', on ? 'vol' : 'leeg');
  });
}

function pieceNode(piece, unit, className) {
  const shape = R.SHAPES[piece.shape];
  const rows = Math.max(...shape.map(([r]) => r)) + 1, cols = Math.max(...shape.map(([, c]) => c)) + 1;
  const node = document.createElement('div');
  node.className = className;
  node.style.gridTemplateColumns = `repeat(${cols}, ${unit}px)`;
  node.style.gridTemplateRows = `repeat(${rows}, ${unit}px)`;
  for (const [r, c] of shape) {
    const block = document.createElement('i');
    block.className = 'block';
    block.style.gridRow = r + 1;
    block.style.gridColumn = c + 1;
    block.style.setProperty('--c', R.COLORS[piece.color]);
    node.append(block);
  }
  return {node, rows, cols};
}

function drawTray(dealt = false) {
  const tray = $('tray');
  const unit = wide.matches ? Math.max(14, Math.min(20, Math.floor((innerHeight - 120) / 15))) : Math.max(16, Math.min(28, Math.floor(innerWidth / 15)));
  tray.replaceChildren(...game.hand.map((piece, slot) => {
    const holder = document.createElement('div');
    if (!piece) return holder;
    const {node} = pieceNode(piece, unit, 'piece');
    node.classList.toggle('dim', !R.fitsAnywhere(game.board, piece.shape));
    node.setAttribute('aria-label', 'Blok van ' + R.SHAPES[piece.shape].length + ' vakjes');
    node.addEventListener('pointerdown', event => startDrag(event, slot, node));
    if (dealt && !calm()) { node.classList.add('new'); node.style.animationDelay = slot * 70 + 'ms'; }
    holder.append(node);
    return holder;
  }));
}

// Points count up; a new best score gets its own moment, once per game.
const written = value => value.toLocaleString(globalThis.Language?.locale || 'nl-NL');
let shown = null, counting = 0, toBeat = best;
// The record before this round, also when the round goes on after a break.
let start = Number.isInteger(data.start) ? data.start : best;
function drawScore(bump) {
  const from = shown ?? game.score, to = game.score, start = performance.now(), time = Math.min(700, 180 + (to - from) * 3);
  cancelAnimationFrame(counting);
  shown = to;
  if (!bump || calm() || to <= from) $('score').textContent = written(to);
  else (function step(now) {
    const k = Math.min(1, Math.max(0, (now - start) / time));
    $('score').textContent = written(Math.round(from + (to - from) * (1 - (1 - k) ** 3)));
    if (k < 1) counting = requestAnimationFrame(step);
  }(start));
  $('best').textContent = best.toLocaleString(globalThis.Language?.locale || 'nl-NL');
  if (bump && !calm()) { $('score').classList.remove('bump'); void $('score').offsetWidth; $('score').classList.add('bump'); }
}

// ---------- Dragging ----------
function startDrag(event, slot, source) {
  if (game.over || drag) return;
  event.preventDefault();
  const piece = game.hand[slot];
  const unit = parseFloat(getComputedStyle($('board')).getPropertyValue('--cell'));
  const {node, rows, cols} = pieceNode(piece, unit, 'drag');
  document.body.append(node);
  source.classList.add('lifted');
  visitors.touched();
  // The block floats above your finger, so you can see where it goes. On its side it floats next to it: there is no room
  // under the box, and your finger comes from the right.
  drag = {slot, piece, node, source, unit, rows, cols, id: event.pointerId, lift: wide.matches ? 0 : unit * rows / 2 + 56, aside: wide.matches ? unit * cols / 2 + 42 : 0, target: null};
  try { source.setPointerCapture(event.pointerId); } catch {}
  moveDrag(event);
  sfx.pop();
  buzz(8);
  const move = e => { if (e.pointerId === drag?.id) moveDrag(e); };
  const end = e => {
    if (e.pointerId !== drag?.id) return;
    source.removeEventListener('pointermove', move);
    source.removeEventListener('pointerup', end);
    source.removeEventListener('pointercancel', end);
    endDrag(e.type === 'pointerup');
  };
  source.addEventListener('pointermove', move);
  source.addEventListener('pointerup', end);
  source.addEventListener('pointercancel', end);
}

function moveDrag(event) {
  const {node, unit, rows, cols, lift, aside} = drag;
  const left = event.clientX - aside - unit * cols / 2, top = event.clientY - lift - unit * rows / 2;
  node.style.left = left + 'px';
  node.style.top = top + 'px';
  const box = cells[0].getBoundingClientRect();
  const step = unit;
  const col = Math.round((left - box.left) / step), row = Math.round((top - box.top) / step);
  const target = R.fits(game.board, drag.piece.shape, row, col) ? [row, col] : null;
  if (String(target) !== String(drag.target)) {
    drag.target = target;
    preview();
  }
}

function preview() {
  for (const cell of cells) { cell.classList.remove('ghost', 'glow'); if (!cell.classList.contains('on')) cell.style.removeProperty('--c'); }
  if (!drag?.target) return;
  const [row, col] = drag.target;
  for (const [r, c] of R.SHAPES[drag.piece.shape]) {
    const cell = cells[(row + r) * R.SIZE + col + c];
    cell.classList.add('ghost');
    cell.style.setProperty('--c', R.COLORS[drag.piece.color]);
  }
  const {rows, cols} = R.wouldClear(game.board, drag.piece.shape, row, col);
  for (const r of rows) for (let c = 0; c < R.SIZE; c++) cells[r * R.SIZE + c].classList.add('glow');
  for (const c of cols) for (let r = 0; r < R.SIZE; r++) cells[r * R.SIZE + c].classList.add('glow');
}

function endDrag(dropped) {
  const {slot, node, source, target} = drag;
  node.remove();
  source.classList.remove('lifted');
  drag = null;
  preview();
  if (!dropped || !target) return;
  const before = game.board.slice(), landed = R.SHAPES[game.hand[slot].shape].map(([r, c]) => (target[0] + r) * R.SIZE + target[1] + c);
  const result = R.place(game, slot, target[0], target[1]);
  if (!result.ok) return;
  // Battlepass quests: only counts, nothing else leaves this game.
  logQuest({'blokken-rijen': result.lines, 'blokken-dubbel': result.lines >= 2 ? 1 : 0, 'blokken-leeg': result.empty ? 1 : 0, 'blokken-drie': result.lines >= 3 ? 1 : 0, 'blokken-record': result.over && start > 0 && game.score > start ? 1 : 0,
    'blokken-potjes': result.over ? 1 : 0});
  logBest('blokken-punten', game.score);
  if (result.over) logRound(game.score);
  logBest('blokken-play', 1);
  buzz(result.lines ? 24 : 10);
  thump(landed);
  // A block lands on wood, and every full line sings one step higher.
  hit('thud', 60, {vol: .3}); hit('wood', 52 + landed.length, {vol: .3});
  if (result.lines) sfx.combo(Math.min(9, result.lines + result.streak * 2));
  if (result.lines > 1 || result.empty) { hit('bell', ladder(10), {at: .22, vol: .14}); sfx.meow(1.15); }
  // As long as your combo lasts, little bells play along.
  music.layer('combo', result.streak > 1);
  celebrate(result, before);
  if (result.lines) side.add(result.lines, R.COLORS[Math.floor(Math.random() * R.COLORS.length)]);
  if (result.over) side.fright();
  if (game.score > best) best = game.score;
  persist();
  drawBoard();
  drawTray(result.dealt);
  drawScore(true);
  mood(result.lines ? 'happy' : null, 900);
  if (toBeat && game.score > toBeat && !result.over) { toBeat = 0; record(); }
  // Your cat gets worried when hardly anything fits any more.
  const fitting = game.hand.filter(piece => piece && R.fitsAnywhere(game.board, piece.shape)).length;
  if (!result.over && !result.lines && fitting < 2 && game.hand.filter(Boolean).length > 1) { feel(peek, 'small', 1600); shake(peek); say(pick(lines.worried)); }
  if (result.over) { sfx.lose(); mood('sad'); tumble(); setTimeout(gameOver, calm() ? 0 : 1500); }
}
// A block lands: a little dust, and the squares around it give way.
function thump(landed) {
  if (calm()) return;
  const at = landed.map(i => [Math.floor(i / R.SIZE), i % R.SIZE]);
  for (const i of landed) { const {x, bottom, size} = box(cells[i]); fx.burst('smoke', x, bottom - 3, 2, {color: ['#ffffff', '#e9e2e6'], speed: 60, up: 6, g: -20, size: size / 60, life: .42, drag: 3}); }
  cells.forEach((cell, i) => {
    if (landed.includes(i)) return;
    const far = Math.min(...at.map(([r, c]) => Math.hypot(r - Math.floor(i / R.SIZE), c - i % R.SIZE)));
    if (far < 2.3) cell.animate([{transform: 'none'}, {transform: `scale(${.8 + far * .07})`, offset: .4}, {transform: 'scale(1.04)', offset: .72}, {transform: 'none'}], {duration: 260, delay: far * 24});
  });
  hop(peek, 7);
  wake();
}
function record() {
  sfx.record();
  $('best').parentElement.animate([{transform: 'none'}, {transform: 'scale(1.5) rotate(-5deg)', offset: .4}, {transform: 'none'}], {duration: 620, easing: 'cubic-bezier(.3,.7,.3,1)'});
  if (calm()) return;
  const {x, y} = box($('best').parentElement);
  fx.burst('star', x, y, 22, {color: ['#ffc23d', '#ffe08a', '#fff'], speed: 330, up: 90, g: 420, size: .95, life: 1.3});
  wake();
  say('Je nieuwe record!', 2200);
}
// The box is full: everything falls out.
function tumble() {
  if (calm()) return;
  duck(peek, 1400);
  for (const [i, cell] of cells.entries()) {
    if (!cell.classList.contains('on')) continue;
    const {x, y, size} = box(cell), side = i % R.SIZE - 3.5, wait = (R.SIZE - 1 - Math.floor(i / R.SIZE)) * 42 + Math.random() * 130;
    cell.animate([{opacity: 0}, {opacity: 0}], {delay: wait, duration: 1, fill: 'forwards'});
    fx.add({kind: 'block', x, y, wide: size, age: -wait / 1000, life: 2.4, vx: side * 26 + (Math.random() - .5) * 90, vy: -90 - Math.random() * 110, g: 1500, spin: side * .7 + (Math.random() - .5) * 5, color: cell.style.getPropertyValue('--c')});
  }
  wake();
}

const cheers = ['Miauw!', 'Mooi zo!', 'Kattastisch!', 'Purrfect!', 'Spinnen maar!'];
function celebrate(result, before) {
  const box = cells[0].getBoundingClientRect(), unit = box.width + 3;
  // Points float up from where the block landed.
  const spot = cells[result.cleared[0] ?? 0]?.getBoundingClientRect() || box;
  const float = document.createElement('span');
  float.className = 'float';
  float.textContent = '+' + result.points;
  float.style.left = spot.left + 'px';
  float.style.top = spot.top + 'px';
  document.body.append(float);
  setTimeout(() => float.remove(), 900);
  if (!result.lines) return;
  if (!calm()) {
    burst(result, before);
    for (const i of result.cleared) {
      const color = before[i] ? R.COLORS[before[i] - 1] : null;
      const r = cells[i].getBoundingClientRect();
      const poof = document.createElement('i');
      poof.className = 'poof';
      poof.style.setProperty('--c', color || '#ffffff');
      Object.assign(poof.style, {left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', animationDelay: (i % R.SIZE) * 18 + 'ms'});
      document.body.append(poof);
      setTimeout(() => poof.remove(), 800);
    }
  }
  const text = result.empty ? 'Doos leeg! +300' : result.lines > 1 ? result.lines + ' rijen! ' + cheers[result.lines % cheers.length]
    : result.streak > 1 ? 'Combo ×' + Math.min(result.streak, 5) + '!' : cheers[Math.floor(Math.random() * cheers.length)];
  const combo = $('combo');
  combo.hidden = true;
  void combo.offsetWidth;
  combo.textContent = text;
  if (result.empty || result.lines >= 3) confetti();
  combo.hidden = false;
  clearTimeout(celebrate.timer);
  celebrate.timer = setTimeout(() => { combo.hidden = true; }, 1000);
  void unit;
}

// Light runs through every full line, the blocks fall to pieces, and stars fly to your score.
function burst(result, before) {
  const cleared = new Set(result.cleared), numbers = [...Array(R.SIZE).keys()];
  const full = [...numbers.map(r => numbers.map(c => r * R.SIZE + c)), ...numbers.map(c => numbers.map(r => r * R.SIZE + c))].filter(line => line.every(i => cleared.has(i)));
  for (const line of full) {
    const first = box(cells[line[0]]), last = box(cells[line.at(-1)]), down = line[1] - line[0] > 1;
    fx.add({kind: 'beam', x: down ? first.x : first.left, y: down ? first.top : first.y, toX: down ? last.x : last.right, toY: down ? last.bottom : last.y, wide: first.size, life: .5});
  }
  const goal = box($('score'));
  result.cleared.forEach((i, k) => {
    const {x, y, size} = box(cells[i]), color = before[i] ? R.COLORS[before[i] - 1] : pick(R.COLORS);
    fx.burst('shard', x, y, 3, {color: [color, color, '#ffffff'], speed: 190, up: 190, g: 780, size: size / 52, life: .95, drag: .6});
    if (k % 3 || k > 26) return;
    const side = (Math.random() - .5) * 160;
    fx.add({kind: 'star', x, y, age: -.12 - k * .018, life: .7, size: 1.05, spin: 8, color: '#ffc23d', trail: '#ffe08a', fly: part => { const p = part * part * (1.7 - .7 * part), m = 1 - p; return [m * m * x + 2 * m * p * (x + side) + p * p * goal.x, m * m * y + 2 * m * p * (y - 40) + p * p * goal.y]; }});
  });
  feel(peek, 'glad', 1500);
  hop(peek, 15);
  if (Math.random() < .5) setTimeout(() => say(pick(lines.hit)), 450);
  wake();
}

// The peeking cat's face: 'happy' after a cleared line, 'sad' when the box is full.
let moodTimer;
function mood(name, ms) {
  clearTimeout(moodTimer);
  const crate = $('crate');
  if (name) crate.dataset.mood = name; else if (crate.dataset.mood !== 'sad') delete crate.dataset.mood;
  if (name && ms) moodTimer = setTimeout(() => { delete crate.dataset.mood; }, ms);
}
function gameOver() {
  countUp($('over-score'), game.score);
  $('over-best').textContent = game.score >= best && game.score > 0 ? 'Je nieuwe record!' : 'Je record is ' + best.toLocaleString(globalThis.Language?.locale || 'nl-NL');
  const top = game.score >= best && game.score > 0;
  if (top) confetti(50);
  $('over').dataset.mood = top ? 'glad' : 'dozy';
  if (!$('over').open) $('over').showModal();
}
function restart() {
  game = R.newGame();
  counted = 0;
  persist();
  if ($('over').open) $('over').close();
  mood(null);
  delete $('crate').dataset.mood;
  for (const cell of cells) for (const move of cell.getAnimations()) move.cancel();
  toBeat = start = best;
  shown = null;
  drawBoard();
  drawTray(true);
  drawScore(false);
  grow();
  visitors.rest();
}

// ---------- Start ----------
size();
buildBoard();
drawBoard();
drawTray(true);
drawScore(false);
grow();
visitors.rest();
$('again').onclick = restart;
$('help').onclick = () => $('intro').showModal();
addEventListener('resize', () => { size(); drawTray(); });
if (!data.seen) { $('intro').showModal(); persist(); }
else if (game.over) gameOver();
else if (game.score > 0) toast('Je spel stond nog klaar.');
music.start('blokken');
