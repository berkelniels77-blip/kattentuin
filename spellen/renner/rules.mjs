// Tuinrenner: the rules of the runner. Pure logic, no screen, so tools/test-games.mjs can check it.
// A cat runs down a garden path with three lanes. Swipe to change lanes, jump over hedges,
// duck under washing lines and go around carts. Fish are worth points.
export const LANES = [-1, 0, 1];
export const LANE_W = 1.7;
export const KINDS = {
  heg: {label: 'heg', height: 0.62, depth: 0.6},   // jump over, or go around
  lijn: {label: 'waslijn', height: 1.0, depth: 0.3}, // duck under, or go around
  kar: {label: 'kar', height: 1.9, depth: 2.6},    // only around
  // These two cross the whole path from side to side. They are always alone in their row, so there is a way in every lane.
  eend: {label: 'eendjes', height: 0.55, depth: 0.5}, // jump over, or time it
  gans: {label: 'gans', height: 1.0, depth: 0.5}      // duck under, or time it
};
export const GRAVITY = 26, JUMP = 9.2, SLIDE = 0.62;

// Power-ups float in a free lane now and then. They last a few seconds; a new one of the same kind starts the clock again.
// magneet: fish from every lane fly to the cat. schild: a soap bubble that takes one bump. dubbel: every fish counts twice.
export const POWERS = {
  magneet: {label: 'Magneet', seconds: 9, color: '#e8495a'},
  schild: {label: 'Bubbelschild', seconds: 15, color: '#7cc6e0'},
  dubbel: {label: 'Dubbele vis', seconds: 10, color: '#f6c34f'}
};
export const POWER_KINDS = Object.keys(POWERS);
export const POWER_CHANCE = 0.1;

// Rolling carts: after the first stretch some carts are not parked but roll toward the cat,
// DRIVE metres a second on top of your own speed. They start further away by exactly the distance
// they roll, so they reach you at the spot where a parked cart would stand: just as fair.
export const DRIVE = 9;
export const rollingChance = hard => hard < 0.3 ? 0 : 0.2 + hard * 0.33;
export const rollFrom = (ahead, speed) => ahead + DRIVE * ahead / speed;

// Where something that crosses the path is after `t` seconds, from -1 to 1. It turns around at the edge.
export const CROSS = 0.42;
export const crossAt = (t, phase) => { const k = ((t * CROSS + phase) % 2 + 2) % 2; return k < 1 ? k * 2 - 1 : 3 - k * 2; };
export const crossChance = hard => hard < 0.3 ? 0 : 0.1 + hard * 0.08;

// Running speed in metres a second after `t` seconds. It starts brisk and keeps speeding up
// for about 50 seconds, like a real endless runner, to a top speed of 35.
export const TOP_SPEED = 35;
export const speedAt = t => Math.min(TOP_SPEED, 13 + t * 0.44);
// How hard rows get, 0 to 1: a few seconds to warm up, and full after half a minute.
export const hardness = t => Math.min(1, 0.2 + t / 38);

// One row of things on the path. There is always at least one lane you can get through somehow,
// and never three carts side by side. With `powers` on, a power-up sometimes floats in a free lane.
export function makeRow(rnd, hard, powers = false) {
  if (rnd() < crossChance(hard)) {
    // Something crosses: with a line of fish in one of the lanes, to make it tempting.
    const lane = LANES[Math.floor(rnd() * 3)];
    return {obstacles: [{lane: 0, kind: rnd() < 0.55 ? 'eend' : 'gans', cross: rnd() * 2}], fish: rnd() < 0.6 ? [0, 1, 2, 3, 4].map(i => ({lane, dz: -6 + i * 1.6, y: 0.5})) : [], power: null};
  }
  // Later on nearly every row blocks two lanes, and often all three (then you must jump or duck).
  const count = rnd() < 0.5 + hard * 0.45 ? 2 : 1;
  const lanes = [...LANES].sort(() => rnd() - 0.5).slice(0, count + (hard > 0.3 && rnd() < 0.15 + hard * 0.35 ? 1 : 0));
  const obstacles = lanes.map(lane => {
    const roll = rnd();
    return {lane, kind: roll < 0.4 ? 'heg' : roll < 0.7 ? 'lijn' : 'kar'};
  });
  if (obstacles.length === 3 && obstacles.every(o => o.kind === 'kar')) obstacles[Math.floor(rnd() * 3)].kind = 'heg';
  for (const o of obstacles) if (o.kind === 'kar' && rnd() < rollingChance(hard)) o.rolling = true;
  // Fish: a line of five in a lane, or a little arc over a hedge.
  const fish = [];
  const free = LANES.filter(lane => !obstacles.some(o => o.lane === lane));
  const hedge = obstacles.find(o => o.kind === 'heg');
  if (hedge && rnd() < 0.4) for (let i = 0; i < 5; i++) fish.push({lane: hedge.lane, dz: (i - 2) * 1.2, y: 0.6 + Math.sin((i / 4) * Math.PI) * 1.2});
  else if (free.length && rnd() < 0.75) {
    const lane = free[Math.floor(rnd() * free.length)];
    for (let i = 0; i < 5; i++) fish.push({lane, dz: -6 + i * 1.6, y: 0.5});
  }
  let power = null;
  if (powers && free.length && rnd() < POWER_CHANCE) {
    const open = free.filter(lane => !fish.some(f => f.lane === lane));
    const lane = (open.length ? open : free)[Math.floor(rnd() * (open.length || free.length))];
    power = {lane, kind: POWER_KINDS[Math.floor(rnd() * POWER_KINDS.length)], dz: open.length ? 0 : 2.4, y: 0.95};
  }
  return {obstacles, fish, power};
}

// True when some lane in the row can be passed: an empty lane, or a hedge to jump, or a line to duck under.
export const passable = row => LANES.some(lane => {
  const here = row.obstacles.filter(o => o.lane === lane);
  return here.every(o => o.kind !== 'kar');
});

// Room between rows, so there is always time to react: at least 0.6 s of running
// (switching two lanes takes about 0.25 s, a jump 0.7 s).
export function gapAt(speed, hard, rnd) {
  return speed * (0.62 + (1 - hard) * 0.34 + rnd() * 0.22);
}

// Does a cat at height `y` (0 on the ground), sliding or not, hit this obstacle?
export function hits(kind, y, sliding) {
  if (kind === 'heg' || kind === 'eend') return y < KINDS[kind].height - 0.05;
  if (kind === 'lijn' || kind === 'gans') return !sliding && y < 1.6;
  return true;
}

// Stretches of path, so it does not look the same all the time. You run through five lands (village, canal town, coast,
// forest, fairground) and between two lands there is always a tunnel, a bridge or a greenhouse, so the change is hidden.
// zoneAt(metres) says which stretch that spot is in, which land it belongs to, and where it starts and ends (in metres run).
export const ZONE_START = 115;
export const LANDS = ['dorp', 'stad', 'zee', 'bos', 'kermis'];
export const ZONES = [['tunnel', 62, 'steen'], ['tuin', 235, 'stad'], ['brug', 55, 'stad'], ['tuin', 230, 'zee'], ['tunnel', 75, 'kristal'], ['tuin', 225, 'bos'], ['kas', 60, 'bos'], ['tuin', 235, 'kermis'], ['brug', 50, 'kermis'], ['tuin', 190, 'dorp']];
const ZONE_LAP = ZONES.reduce((sum, [, length]) => sum + length, 0);
export function zoneAt(metres) {
  if (metres < ZONE_START) return {kind: 'tuin', land: 'dorp', from: -Infinity, to: ZONE_START};
  const lap = Math.floor((metres - ZONE_START) / ZONE_LAP), base = ZONE_START + lap * ZONE_LAP;
  let at = base;
  for (const [kind, length, land] of ZONES) {
    if (metres < at + length) return {kind, land, from: at, to: at + length};
    at += length;
  }
  return {kind: 'tuin', land: 'dorp', from: at, to: at + 1};
}

// Points: one per metre, ten per fish (with dubbel a fish counts as two).
export const score = (metres, fish) => Math.floor(metres) + fish * 10;

// The sky changes while you run: day, sunset, night, dawn and day again, every 1400 metres.
// Returns how dark it is (0 day, 1 night) and how golden (0 none, 1 full sunset).
export const CYCLE = 1400;
export function skyAt(metres) {
  const m = ((metres % CYCLE) + CYCLE) % CYCLE;
  const ramp = (a, b) => Math.max(0, Math.min(1, (m - a) / (b - a)));
  const night = m < 560 ? 0 : m < 760 ? ramp(560, 760) : m < 1080 ? 1 : m < 1260 ? 1 - ramp(1080, 1260) : 0;
  const gold = m < 300 ? 0 : m < 470 ? ramp(300, 470) : m < 680 ? 1 - ramp(470, 680) : m < 1100 ? 0 : m < 1180 ? ramp(1100, 1180) : 1 - ramp(1180, 1330);
  return {night, gold};
}
