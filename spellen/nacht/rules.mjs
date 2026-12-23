// Nightmare: the rules, without a screen, so tools/test-nacht.mjs can play hundreds of nights.
//
// Sleeping cats lie on coloured blocks in a square bedroom. Slide a block to the door in its colour and the cat is out
// of the nightmare. Every few moves a new block falls in; when the next one fits nowhere, the night is over. With every
// hour more happens. Everybody gets the same blocks and the same mischief on the same day.
export const SIZE = 7, DOOR = 3;
export const COLORS = ['roze', 'geel', 'blauw', 'groen', 'lila'];
// How each block looks: the squares it covers, [row, column].
export const SHAPES = {
  dot: [[0, 0]], two: [[0, 0], [0, 1]], tall: [[0, 0], [1, 0]], row: [[0, 0], [0, 1], [0, 2]], pole: [[0, 0], [1, 0], [2, 0]],
  corner: [[0, 0], [1, 0], [1, 1]], corner2: [[0, 0], [0, 1], [1, 0]], corner3: [[0, 0], [0, 1], [1, 1]], corner4: [[0, 1], [1, 0], [1, 1]],
  square: [[0, 0], [0, 1], [1, 0], [1, 1]], hook: [[0, 0], [1, 0], [2, 0], [2, 1]], hook2: [[0, 0], [0, 1], [0, 2], [1, 0]], tee: [[0, 0], [0, 1], [0, 2], [1, 1]], tee2: [[0, 1], [1, 0], [1, 1], [2, 1]], step: [[0, 0], [0, 1], [1, 1], [1, 2]]
};
const small = ['dot', 'two', 'tall', 'two', 'tall', 'corner', 'corner2'], medium = ['two', 'tall', 'row', 'pole', 'corner', 'corner2', 'corner3', 'corner4', 'square'], large = ['row', 'pole', 'corner', 'corner3', 'square', 'hook', 'hook2', 'tee', 'tee2', 'step'];

// The mischief of the night. From the third hour on one more joins in, every day in another order.
export const TRICKS = ['ijs', 'pijl', 'verstopt', 'deuren', 'draai', 'spiegel'];
export const START = 6;           // so many blocks at the beginning
export const HOUR = 9;            // so many cats out and it is an hour later
export const GOAL = 3000;         // the score that is worth two levels of the Battlepass
export const EMPTY = 100;         // for a bedroom without any block

// A die that always rolls the same for the same day.
export function dice(seed) {
  let a = 2166136261;
  for (const letter of String(seed)) a = Math.imul(a ^ letter.charCodeAt(0), 16777619);
  return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
const pick = (list, roll) => list[Math.floor(roll() * list.length)];
const shuffle = (list, roll) => { const all = [...list]; for (let i = all.length - 1; i > 0; i--) { const j = Math.floor(roll() * (i + 1)); [all[i], all[j]] = [all[j], all[i]]; } return all; };

// Which tricks this night has, in the order they come.
export const tricksOf = day => shuffle(TRICKS, dice('streken ' + day));
export const hourOf = saved => Math.floor(saved / HOUR);
export const tricksAt = (night, hour = hourOf(night.saved)) => night.tricks.slice(0, Math.max(0, hour - 1));
const colorsAt = hour => hour < 1 ? 3 : hour < 4 ? 4 : 5;

// ---------- A block and its place ----------
export const cellsOf = (block, row = block.row, col = block.col) => block.cells.map(([r, c]) => [row + r, col + c]);
const wide = cells => Math.max(...cells.map(([, c]) => c)) + 1, high = cells => Math.max(...cells.map(([r]) => r)) + 1;
export function taken(night, but) {
  const map = new Set();
  for (const block of night.blocks) if (block.id !== but) for (const [r, c] of cellsOf(block)) map.add(r * SIZE + c);
  return map;
}
export const fits = (map, cells, row, col) => cells.every(([r, c]) => row + r >= 0 && row + r < SIZE && col + c >= 0 && col + c < SIZE && !map.has((row + r) * SIZE + col + c));
// Through which door can this block leave from here? A door is {side, from, color}: side 0 top, 1 right, 2 bottom, 3 left.
export function doorFor(night, block, row, col) {
  const w = wide(block.cells), h = high(block.cells);
  return night.doors.find(({side, from, color}) => color === block.color && (side % 2 ? (block.axis !== 'v' && (side === 1 ? col + w === SIZE : col === 0) && row >= from && row + h <= from + DOOR) : (block.axis !== 'h' && (side === 0 ? row === 0 : row + h === SIZE) && col >= from && col + w <= from + DOOR)));
}
// Every place a block can slide to: a map from row * SIZE + col to where it came from.
export function reach(night, block) {
  const map = taken(night, block.id), from = new Map([[block.row * SIZE + block.col, null]]), queue = [[block.row, block.col]];
  if (block.ice) return from;
  for (const [row, col] of queue) for (const [dr, dc] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) {
    if (block.axis === 'h' && dr || block.axis === 'v' && dc) continue;
    const r = row + dr, c = col + dc, key = r * SIZE + c;
    if (r < 0 || c < 0 || r >= SIZE || c >= SIZE || from.has(key) || !fits(map, block.cells, r, c)) continue;
    from.set(key, row * SIZE + col);
    queue.push([r, c]);
  }
  return from;
}

// ---------- A new night ----------
function doorsFor(colors, roll) {
  // Two places on every side; the first four doors each get a side of their own.
  const sides = shuffle([0, 1, 2, 3], roll), count = Math.min(8, colors + 1), list = [];
  for (let i = 0; i < count; i++) list.push({side: sides[i % 4], from: i < 4 ? roll() < .5 ? 0 : 4 : -1, color: i % colors});
  for (const door of list) if (door.from < 0) door.from = 4 - list.find(other => other.side === door.side && other.from >= 0).from;
  // The spare door is for the colour of the opposite side.
  return list;
}
function draw(night) {
  const hour = hourOf(night.saved), roll = dice(night.day + ' blok ' + night.drawn++), size = roll(), tricks = tricksAt(night);
  const list = size < Math.max(.12, .52 - hour * .09) ? small : size < .9 - hour * .05 ? medium : large;
  const block = {id: night.drawn, cells: SHAPES[pick(list, roll)], color: Math.floor(roll() * colorsAt(hour))};
  // Three times the same colour in a row is no fun.
  if (night.last?.[0] === block.color && night.last?.[1] === block.color) block.color = (block.color + 1) % colorsAt(hour);
  night.last = [block.color, night.last?.[0]];
  const luck = roll(), kind = tricks.filter(trick => ['ijs', 'pijl', 'verstopt'].includes(trick));
  if (kind.length && luck < .16 + kind.length * .07) {
    const trick = pick(kind, roll);
    if (trick === 'ijs') block.ice = 2 + Math.floor(roll() * 2);
    if (trick === 'verstopt') block.hidden = true;
    if (trick === 'pijl') {
      const ways = night.doors.filter(door => door.color === block.color).map(door => door.side % 2 ? 'h' : 'v');
      if (ways.length) block.axis = pick(ways, roll);
    }
  }
  return block;
}
export const newNight = day => {
  const night = {day, tricks: tricksOf(day), blocks: [], doors: [], drawn: 0, saved: 0, score: 0, combo: 0, best: 0, moves: 0, owed: 0, over: false};
  night.doors = doorsFor(3, dice('deuren ' + day));
  for (let i = 0; i < START; i++) land(night, draw(night));
  night.next = draw(night);
  return night;
};
// Where a new block falls. It never lies on another one, and early in the night it does not lie in the way.
function land(night, block) {
  const map = taken(night), spots = [], roll = dice(night.day + ' plek ' + night.drawn + ' ' + night.moves);
  for (let row = 0; row < SIZE; row++) for (let col = 0; col < SIZE; col++) {
    if (!fits(map, block.cells, row, col)) continue;
    if (doorFor(night, block, row, col) && night.blocks.length > 2) continue;
    // An arrow only makes sense in the right lane.
    if (block.axis && !night.doors.some(door => door.color === block.color && (block.axis === 'h' ? door.side % 2 && row >= door.from && row + high(block.cells) <= door.from + DOOR : !(door.side % 2) && col >= door.from && col + wide(block.cells) <= door.from + DOOR))) continue;
    spots.push([row, col]);
  }
  if (!spots.length && block.axis) { delete block.axis; return land(night, block); }
  if (!spots.length) for (let row = 0; row < SIZE; row++) for (let col = 0; col < SIZE; col++) if (fits(map, block.cells, row, col)) spots.push([row, col]);
  if (!spots.length) return false;
  const tries = Math.max(1, 5 - Math.floor(hourOf(night.saved) / 2)), choice = Array.from({length: tries}, () => pick(spots, roll));
  // The one that leaves the others the most room.
  const room = ([row, col]) => { const cells = new Set(cellsOf(block, row, col).map(([r, c]) => r * SIZE + c)); let free = 0; for (const key of cells) for (const step of [1, -1, SIZE, -SIZE]) if (map.has(key + step)) free--; return free; };
  [block.row, block.col] = choice.sort((a, b) => room(b) - room(a))[0];
  night.blocks.push(block);
  return true;
}
// How many blocks fall for every move: first one in two moves, by the morning more than one and a half for every move.
const rate = night => Math.min(1.7, .55 + hourOf(night.saved) * .1);
// What is coming: after so many moves so many blocks fall, and is there room for the first one now?
export function coming(night) {
  const step = rate(night);
  let wait = 1, owed = night.owed + step;
  while (owed < 1 - 1e-6) { wait++; owed += step; }
  const map = taken(night);
  let room = false;
  for (let row = 0; row < SIZE && !room; row++) for (let col = 0; col < SIZE && !room; col++) room = fits(map, night.next.cells, row, col);
  return {wait, count: Math.floor(owed + 1e-6), room};
}
const stuck = night => night.blocks.every(item => item.ice || (reach(night, item).size < 2 && !doorFor(night, item, item.row, item.col)));

// ---------- A move ----------
// Every third cat in a row makes the next ones worth more: ×2, ×3 and so on, up to ×6.
export const timesFor = combo => Math.min(6, 1 + Math.floor(Math.max(0, combo - 1) / 3));
// Slides a block to (row, col), or out of the door there. Gives back what happened, for the screen.
export function move(night, id, row, col, out = false) {
  const block = night.blocks.find(item => item.id === id), result = {ok: false, events: []};
  if (!block || night.over || block.ice) return result;
  const places = reach(night, block), door = out && doorFor(night, block, row, col);
  if (!places.has(row * SIZE + col) || (out && !door) || (!out && block.row === row && block.col === col)) return result;
  result.ok = true;
  block.row = row; block.col = col;
  delete block.hidden;
  night.moves++;
  const before = hourOf(night.saved);
  if (out) {
    night.blocks = night.blocks.filter(item => item !== block);
    night.combo = night.combo + 1;
    night.best = Math.max(night.best, night.combo);
    night.idle = 0;
    night.saved++;
    const points = block.cells.length * 10 * timesFor(night.combo);
    night.score += points;
    Object.assign(result, {door, points, combo: night.combo});
    for (const other of night.blocks) if (other.ice && !--other.ice) { delete other.ice; result.events.push({kind: 'thaw', id: other.id}); }
    if (!night.blocks.length) { night.score += EMPTY; night.empties = (night.empties || 0) + 1; result.events.push({kind: 'empty'}); }
  } else if ((night.idle = (night.idle || 0) + 1) > 1) night.combo = 0;   // one move to make room does not break your row
  const hour = hourOf(night.saved);
  if (hour > before) {
    result.events.push({kind: 'hour', hour, trick: hour >= 2 ? night.tricks[hour - 2] : undefined});
    // A new colour needs a door.
    if (colorsAt(hour) > colorsAt(before)) {
      const color = colorsAt(hour) - 1, free = [0, 1, 2, 3].flatMap(side => [0, 4].map(from => ({side, from}))).filter(spot => !night.doors.some(item => item.side === spot.side && item.from === spot.from));
      night.doors.push({...pick(free, dice(night.day + ' deur ' + color)), color});
      result.events.push({kind: 'door', color});
    }
  }
  // Mischief with the whole room, every so many moves and never in the middle of something else.
  const tricks = tricksAt(night), rooms = tricks.filter(trick => ['deuren', 'draai', 'spiegel'].includes(trick));
  if (rooms.length && (night.calm = (night.calm || 0) + 1) >= 8) {
    night.calm = 0;
    const trick = rooms[Math.floor(night.moves / 8) % rooms.length];
    if (trick === 'deuren') { const colors = night.doors.map(item => item.color), turn = 1 + Math.floor(dice(night.day + night.moves)() * (colors.length - 1)); night.doors.forEach((item, i) => { item.color = colors[(i + turn) % colors.length]; }); for (const other of night.blocks) if (other.axis && !night.doors.some(item => item.color === other.color && (item.side % 2 ? 'h' : 'v') === other.axis)) delete other.axis; }
    else turn(night, trick);
    result.events.push({kind: trick});
  }
  // An empty room fills up again at once; otherwise the blocks that are due fall. When nothing can move (only ice is left,
  // for example) the next one comes early.
  let count = 0;
  if (!night.blocks.length) { count = Math.min(START + 2, START - 1 + Math.floor(hour / 2)); night.owed = 0; }
  else { night.owed += rate(night); count = Math.floor(night.owed + 1e-6); night.owed = Math.max(0, night.owed - count); }
  while (count-- > 0 || stuck(night)) {
    const fresh = night.next;
    if (!land(night, fresh)) { night.over = true; result.events.push({kind: 'over'}); break; }
    result.events.push({kind: 'new', id: fresh.id});
    night.next = draw(night);
  }
  return result;
}
// The whole room turns a quarter to the right, or into its mirror image.
function turn(night, trick) {
  for (const block of night.blocks) {
    const h = high(block.cells), w = wide(block.cells);
    if (trick === 'draai') {
      [block.row, block.col] = [block.col, SIZE - block.row - h];
      block.cells = block.cells.map(([r, c]) => [c, h - 1 - r]);
      if (block.axis) block.axis = block.axis === 'h' ? 'v' : 'h';
    } else { block.col = SIZE - block.col - w; block.cells = block.cells.map(([r, c]) => [r, w - 1 - c]); }
  }
  for (const door of night.doors) {
    if (trick === 'draai') { if (door.side % 2) door.from = SIZE - door.from - DOOR; door.side = (door.side + 1) % 4; }
    else if (door.side % 2) door.side = 4 - door.side; else door.from = SIZE - door.from - DOOR;
  }
}
// The time on the clock: it starts at ten in the evening.
export const clockOf = night => String((22 + hourOf(night.saved)) % 24).padStart(2, '0') + ':' + String(Math.floor(night.saved % HOUR * 60 / HOUR)).padStart(2, '0');
