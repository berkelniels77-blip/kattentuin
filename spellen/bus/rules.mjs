// Kattenbus: the rules. Pure logic, no screen, so tools/test-games.mjs can check every level.
// Buses stand jammed on a parking lot. Tap one: it drives straight ahead in the direction of its arrow,
// if nothing is in the way, and waits at one of the bus stops. Cats wait in line; the front cat gets on
// a waiting bus of its own colour. A full bus drives away and frees its stop.
import {rand} from '../kit.mjs';

export const VERSION = 1;
export const SLOTS = 5;
export const COLORS = [
  {id: 'oranje', fill: '#f2943a'}, {id: 'groen', fill: '#5fb36a'}, {id: 'blauw', fill: '#4fa9d8'},
  {id: 'roze', fill: '#ee86a0'}, {id: 'paars', fill: '#8f78c9'}, {id: 'geel', fill: '#f6c945'}
];
// Arrow directions as steps on the grid (y grows downward on screen).
export const DIRS = {N: [0, -1], S: [0, 1], E: [1, 0], W: [-1, 0]};
export const CAP = {2: 4, 3: 6};

export function cellsOf(bus) {
  const horizontal = bus.dir === 'E' || bus.dir === 'W';
  return Array.from({length: bus.len}, (_, i) => (horizontal ? [bus.x + i, bus.y] : [bus.x, bus.y + i]));
}
// The cells in front of a bus, from its nose to the edge of the lot.
export function rayOf(bus, w, h) {
  const [dx, dy] = DIRS[bus.dir], out = [];
  const cells = cellsOf(bus);
  let [x, y] = dx > 0 || dy > 0 ? cells[cells.length - 1] : cells[0];
  for (;;) {
    x += dx; y += dy;
    if (x < 0 || y < 0 || x >= w || y >= h) return out;
    out.push([x, y]);
  }
}
function occupied(buses) {
  const map = new Map();
  for (const bus of buses) for (const [x, y] of cellsOf(bus)) map.set(x + ',' + y, bus.id);
  return map;
}
// The id of the first bus in the way, or null when the road is free.
export function blocker(game, bus) {
  const map = occupied(game.buses.filter(b => b.id !== bus.id));
  for (const [x, y] of rayOf(bus, game.w, game.h)) if (map.has(x + ',' + y)) return map.get(x + ',' + y);
  return null;
}

export function settings(level) {
  return {
    w: level < 6 ? 5 : level < 15 ? 6 : 7,
    h: level < 6 ? 6 : level < 15 ? 7 : 8,
    buses: Math.min(level < 6 ? 5 + level : 8 + Math.floor(level / 2), 18),
    colors: Math.min(COLORS.length, level < 3 ? 2 : level < 6 ? 3 : level < 10 ? 4 : level < 16 ? 5 : 6),
    // How many buses' cats get mixed in the line: more mixing needs more stops at once.
    // Never more than there are stops, so it can always be won.
    mix: level < 3 ? 1 : level < 8 ? 2 : level < 30 ? 3 : level < 60 ? 4 : 5
  };
}

// Builds a level that can always be won. Buses are placed one by one, each with a free road at that moment,
// so taking them away in reverse order always works. The line of cats follows that same order (a little
// mixed), so that order also fits through the stops.
export function makeLevel(level) {
  const set = settings(level);
  for (let attempt = 0; attempt < 50; attempt++) {
    const rnd = rand(level * 7919 + attempt * 104729 + 17);
    const buses = [];
    let tries = 0;
    while (buses.length < set.buses && tries++ < 2000) {
      const len = rnd() < 0.6 ? 2 : 3;
      const dir = 'NSEW'[Math.floor(rnd() * 4)];
      const horizontal = dir === 'E' || dir === 'W';
      const x = Math.floor(rnd() * (set.w - (horizontal ? len - 1 : 0)));
      const y = Math.floor(rnd() * (set.h - (horizontal ? 0 : len - 1)));
      const bus = {id: buses.length, x, y, len, dir, cap: CAP[len], color: 0};
      const map = occupied(buses);
      if (cellsOf(bus).some(([cx, cy]) => map.has(cx + ',' + cy))) continue;
      if (rayOf(bus, set.w, set.h).some(([cx, cy]) => map.has(cx + ',' + cy))) continue;
      // Not every bus may drive straight out: at least some must be stuck behind others, or it is too easy.
      buses.push(bus);
    }
    if (buses.length < set.buses) continue;
    // Colours: every colour at least once, the rest at random.
    const colors = buses.map((_, i) => (i < set.colors ? i : Math.floor(rnd() * set.colors)));
    for (let i = colors.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [colors[i], colors[j]] = [colors[j], colors[i]]; }
    buses.forEach((bus, i) => { bus.color = colors[i]; });
    const jammed = buses.filter(bus => blocker({buses, w: set.w, h: set.h}, bus) !== null).length;
    if (jammed < Math.min(3, buses.length - 2)) continue;
    // The line of cats: buses in reverse placement order, `mix` buses at a time shuffled together.
    const order = [...buses].reverse();
    const queue = [];
    for (let i = 0; i < order.length; i += set.mix) {
      const group = order.slice(i, i + set.mix).flatMap(bus => Array(bus.cap).fill(bus.color));
      for (let k = group.length - 1; k > 0; k--) { const j = Math.floor(rnd() * (k + 1)); [group[k], group[j]] = [group[j], group[k]]; }
      queue.push(...group);
    }
    return {v: VERSION, level, w: set.w, h: set.h, buses, queue, slots: Array(SLOTS).fill(null), boarded: 0, total: queue.length};
  }
  throw new Error('Kon geen level ' + level + ' maken');
}

// Tap a bus on the lot. Returns {ok, slot} when it drives to a stop, {blocked: id} or {full: true} otherwise.
export function tap(game, id) {
  const bus = game.buses.find(b => b.id === id);
  if (!bus) return {ok: false};
  const stop = blocker(game, bus);
  if (stop !== null) return {ok: false, blocked: stop};
  const slot = game.slots.indexOf(null);
  if (slot < 0) return {ok: false, full: true};
  game.buses = game.buses.filter(b => b !== bus);
  game.slots[slot] = {bus, filled: 0};
  return {ok: true, slot, bus};
}

// One cat gets on. Returns {slot, color, left} or null when the front cat has no bus waiting.
export function board(game) {
  if (!game.queue.length) return null;
  const color = game.queue[0];
  const slot = game.slots.findIndex(s => s && s.bus.color === color && s.filled < s.bus.cap);
  if (slot < 0) return null;
  const stop = game.slots[slot];
  stop.filled++;
  game.queue.shift();
  game.boarded++;
  const left = stop.filled >= stop.bus.cap;
  if (left) game.slots[slot] = null;
  return {slot, color, left, bus: stop.bus};
}

export const won = game => game.queue.length === 0;
// Lost: every stop holds a bus, and none of them is the colour of the front cat (or has room left).
export function lost(game) {
  if (won(game) || game.slots.includes(null)) return false;
  const color = game.queue[0];
  return !game.slots.some(s => s.bus.color === color && s.filled < s.bus.cap);
}
