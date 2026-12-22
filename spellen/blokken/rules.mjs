// Blokkendoos: the rules of the block puzzle. Pure logic, no screen, so tools/test-games.mjs can check it.
// An 8 by 8 box. You get three blocks at a time; a full row or column empties itself.
export const SIZE = 8;
export const VERSION = 1;
export const COLORS = ['#f39a3d', '#5fb36a', '#4fa9d8', '#ee86a0', '#8f78c9', '#f6c945', '#e2664f'];

// Every block as a list of [row, col] cells. Rotations are listed as their own block.
const parse = rows => rows.flatMap((line, r) => [...line].flatMap((c, col) => (c === '#' ? [[r, col]] : [])));
export const SHAPES = [
  ['#'],
  ['##'], ['#', '#'],
  ['###'], ['#', '#', '#'],
  ['####'], ['#', '#', '#', '#'],
  ['#####'], ['#', '#', '#', '#', '#'],
  ['##', '##'],
  ['###', '###', '###'],
  ['##', '#.'], ['##', '.#'], ['#.', '##'], ['.#', '##'],
  ['#..', '###'], ['..#', '###'], ['###', '#..'], ['###', '..#'],
  ['##', '#.', '#.'], ['##', '.#', '.#'], ['#.', '#.', '##'], ['.#', '.#', '##'],
  ['###', '.#.'], ['.#.', '###'], ['#.', '##', '#.'], ['.#', '##', '.#'],
  ['##.', '.##'], ['.##', '##.'], ['#.', '##', '.#'], ['.#', '##', '#.'],
  ['###', '#..', '#..'], ['###', '..#', '..#'], ['#..', '#..', '###'], ['..#', '..#', '###']
].map(parse);
// Small blocks come more often than big ones, so the box stays playable.
const WEIGHT = SHAPES.map(cells => (cells.length <= 2 ? 3 : cells.length <= 4 ? 4 : cells.length === 5 ? 2 : 1));

export function newGame(seed = Math.floor(Math.random() * 2 ** 31)) {
  const game = {v: VERSION, board: Array(SIZE * SIZE).fill(0), hand: [], score: 0, streak: 0, seed, turn: 0, over: false};
  game.hand = deal(game);
  return game;
}

function rng(game) {
  // A fresh, repeatable random number from the seed and the turn.
  let t = (game.seed ^ Math.imul(++game.turn, 0x9E3779B1)) >>> 0;
  t = Math.imul(t ^ t >>> 16, 0x85EBCA6B);
  t = Math.imul(t ^ t >>> 13, 0xC2B2AE35);
  return ((t ^ t >>> 16) >>> 0) / 4294967296;
}
function pickShape(game) {
  const total = WEIGHT.reduce((a, b) => a + b, 0);
  let roll = rng(game) * total;
  for (let i = 0; i < SHAPES.length; i++) if ((roll -= WEIGHT[i]) < 0) return i;
  return 0;
}

// Three new blocks. At least one of them always fits when any block in the game could fit,
// so a new hand is never lost before you have played it.
export function deal(game) {
  for (let attempt = 0; attempt < 30; attempt++) {
    const hand = [0, 1, 2].map(() => ({shape: pickShape(game), color: Math.floor(rng(game) * COLORS.length)}));
    if (hand.some(piece => fitsAnywhere(game.board, piece.shape))) return hand;
  }
  const small = SHAPES.findIndex(cells => cells.length === 1);
  return [{shape: small, color: 0}, ...[0, 1].map(() => ({shape: pickShape(game), color: Math.floor(rng(game) * COLORS.length)}))];
}

export function fits(board, shape, row, col) {
  return SHAPES[shape].every(([r, c]) => {
    const y = row + r, x = col + c;
    return y >= 0 && y < SIZE && x >= 0 && x < SIZE && !board[y * SIZE + x];
  });
}
export function fitsAnywhere(board, shape) {
  for (let row = 0; row < SIZE; row++) for (let col = 0; col < SIZE; col++) if (fits(board, shape, row, col)) return true;
  return false;
}

// Which rows and columns would be full after putting a block here (for the preview glow).
export function wouldClear(board, shape, row, col) {
  const next = board.slice();
  for (const [r, c] of SHAPES[shape]) next[(row + r) * SIZE + col + c] = 1;
  return fullLines(next);
}
function fullLines(board) {
  const rows = [], cols = [];
  for (let i = 0; i < SIZE; i++) {
    let row = true, col = true;
    for (let j = 0; j < SIZE; j++) {
      if (!board[i * SIZE + j]) row = false;
      if (!board[j * SIZE + i]) col = false;
    }
    if (row) rows.push(i);
    if (col) cols.push(i);
  }
  return {rows, cols};
}

// Puts hand[slot] at (row, col). Returns what happened, or {ok: false} if it does not fit.
// Points: 1 per cell, plus 10 per line times the number of lines, times the streak of turns in a row that cleared.
export function place(game, slot, row, col) {
  const piece = game.hand[slot];
  if (game.over || !piece || !fits(game.board, piece.shape, row, col)) return {ok: false};
  const cells = SHAPES[piece.shape];
  for (const [r, c] of cells) game.board[(row + r) * SIZE + col + c] = piece.color + 1;
  const {rows, cols} = fullLines(game.board);
  const lines = rows.length + cols.length;
  const cleared = new Set();
  for (const r of rows) for (let c = 0; c < SIZE; c++) cleared.add(r * SIZE + c);
  for (const c of cols) for (let r = 0; r < SIZE; r++) cleared.add(r * SIZE + c);
  for (const i of cleared) game.board[i] = 0;
  game.streak = lines ? game.streak + 1 : 0;
  const points = cells.length + (lines ? lines * 10 * lines * Math.min(game.streak, 5) : 0);
  const empty = game.board.every(cell => !cell);
  const bonus = lines && empty ? 300 : 0;
  game.score += points + bonus;
  game.hand[slot] = null;
  let dealt = false;
  if (game.hand.every(p => !p)) { game.hand = deal(game); dealt = true; }
  game.over = !game.hand.some(p => p && fitsAnywhere(game.board, p.shape));
  return {ok: true, points: points + bonus, lines, rows, cols, cleared: [...cleared], streak: game.streak, empty, dealt, over: game.over};
}

// Reads a save defensively: anything odd starts a new game.
export function load(raw) {
  if (!raw || raw.v !== VERSION || !Array.isArray(raw.board) || raw.board.length !== SIZE * SIZE || !Array.isArray(raw.hand)) return newGame();
  const ok = raw.board.every(c => Number.isInteger(c) && c >= 0 && c <= COLORS.length) &&
    raw.hand.length === 3 && raw.hand.every(p => p === null || (Number.isInteger(p.shape) && SHAPES[p.shape] && Number.isInteger(p.color) && COLORS[p.color]));
  if (!ok) return newGame();
  return {v: VERSION, board: raw.board.slice(), hand: raw.hand.map(p => p && {shape: p.shape, color: p.color}),
    score: Math.max(0, Number(raw.score) || 0), streak: Math.max(0, Number(raw.streak) || 0), seed: Number(raw.seed) >>> 0,
    turn: Math.max(0, Number(raw.turn) || 0), over: !!raw.over};
}
