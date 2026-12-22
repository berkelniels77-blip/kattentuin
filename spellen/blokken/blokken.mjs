// Blokkendoos: the screen. Rules live in rules.mjs; this file draws the box and handles dragging.
import * as R from './rules.mjs';
import {store, buzz, calm, toast, confetti, chosenCat} from '../kit.mjs';
import {logQuest, logBest} from '../../questlog.mjs';
import {followScene} from '../../scene.mjs';
followScene(document.getElementById('garden'));
// The cat looking over the box is the cat you chose in Kattentuin.
const cat = chosenCat();
document.getElementById('peek').src = cat.art;
document.querySelector('.paws path').setAttribute('fill', cat.fur);

const $ = id => document.getElementById(id);
const save = store('blokken.001');
const data = save.load({});
let game = R.load(data.game);
let best = Math.max(0, Number(data.best) || 0, game.score);
const persist = () => save.save({game, best, seen: true});

const cells = [];
let drag = null;

function size() {
  // The box takes the width of the screen, but leaves room for your cat above it and the tray below it.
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
  const unit = Math.max(16, Math.min(28, Math.floor(innerWidth / 15)));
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

function drawScore(bump) {
  $('score').textContent = game.score.toLocaleString(globalThis.Language?.locale || 'nl-NL');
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
  // The block floats above your finger, so you can see where it goes.
  drag = {slot, piece, node, source, unit, rows, cols, id: event.pointerId, lift: unit * rows / 2 + 56, target: null};
  try { source.setPointerCapture(event.pointerId); } catch {}
  moveDrag(event);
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
  const {node, unit, rows, cols, lift} = drag;
  const left = event.clientX - unit * cols / 2, top = event.clientY - lift - unit * rows / 2;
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
  const before = game.board.slice();
  const result = R.place(game, slot, target[0], target[1]);
  if (!result.ok) return;
  // Battlepass quests: only counts, nothing else leaves this game.
  logQuest({'blokken-rijen': result.lines, 'blokken-dubbel': result.lines >= 2 ? 1 : 0, 'blokken-leeg': result.empty ? 1 : 0,
    'blokken-potjes': result.over ? 1 : 0});
  logBest('blokken-punten', game.score);
  logBest('blokken-play', 1);
  buzz(result.lines ? 24 : 10);
  celebrate(result, before);
  if (game.score > best) best = game.score;
  persist();
  drawBoard();
  drawTray(result.dealt);
  drawScore(true);
  mood(result.lines ? 'happy' : null, 900);
  if (result.over) { mood('sad'); setTimeout(gameOver, calm() ? 0 : 900); }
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
    // A few stars burst from the cleared lines.
    for (let k = 0; k < Math.min(18, result.cleared.length); k++) {
      const r = cells[result.cleared[Math.floor(Math.random() * result.cleared.length)]].getBoundingClientRect();
      const spark = document.createElement('i');
      spark.className = 'spark';
      const a = Math.random() * Math.PI * 2, d = 30 + Math.random() * 40;
      spark.style.setProperty('--dx', Math.cos(a) * d + 'px');
      spark.style.setProperty('--dy', Math.sin(a) * d + 'px');
      Object.assign(spark.style, {left: r.left + r.width / 2 - 4 + 'px', top: r.top + r.height / 2 - 4 + 'px'});
      document.body.append(spark);
      setTimeout(() => spark.remove(), 800);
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

// The peeking cat's face: 'happy' after a cleared line, 'sad' when the box is full.
let moodTimer;
function mood(name, ms) {
  clearTimeout(moodTimer);
  const crate = $('crate');
  if (name) crate.dataset.mood = name; else if (crate.dataset.mood !== 'sad') delete crate.dataset.mood;
  if (name && ms) moodTimer = setTimeout(() => { delete crate.dataset.mood; }, ms);
}
function gameOver() {
  $('over-score').textContent = game.score.toLocaleString(globalThis.Language?.locale || 'nl-NL');
  $('over-best').textContent = game.score >= best && game.score > 0 ? 'Je nieuwe record!' : 'Je record is ' + best.toLocaleString(globalThis.Language?.locale || 'nl-NL');
  if (game.score >= best && game.score > 0) confetti(50);
  if (!$('over').open) $('over').showModal();
}
function restart() {
  game = R.newGame();
  persist();
  if ($('over').open) $('over').close();
  mood(null);
  delete $('crate').dataset.mood;
  drawBoard();
  drawTray(true);
  drawScore(false);
}

// ---------- Start ----------
size();
buildBoard();
drawBoard();
drawTray();
drawScore(false);
$('again').onclick = restart;
$('help').onclick = () => $('intro').showModal();
addEventListener('resize', () => { size(); drawTray(); });
if (!data.seen) { $('intro').showModal(); persist(); }
else if (game.over) gameOver();
else if (game.score > 0) toast('Je spel stond nog klaar.');
