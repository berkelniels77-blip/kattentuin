// Tuinrenner: the rules of the runner. Pure logic, no screen, so tools/test-games.mjs can check it.
// A cat runs down a garden path with three lanes. Swipe to change lanes, jump over hedges,
// duck under washing lines and go around carts. Fish are worth points.
export const LANES = [-1, 0, 1];
export const LANE_W = 1.7;
export const KINDS = {
  heg: {label: 'heg', height: 0.62, depth: 0.6},   // jump over, or go around
  lijn: {label: 'waslijn', height: 1.0, depth: 0.3}, // duck under, or go around
  kar: {label: 'kar', height: 1.9, depth: 2.6}     // only around
};
export const GRAVITY = 26, JUMP = 9.2, SLIDE = 0.62;

// Running speed in metres a second after `t` seconds: it slowly gets faster.
export const speedAt = t => Math.min(24, 10 + t * 0.16);
// How hard rows get, 0 to 1.
export const hardness = t => Math.min(1, t / 90);

// One row of things on the path. There is always at least one lane you can get through somehow,
// and never three carts side by side.
export function makeRow(rnd, hard) {
  const count = rnd() < 0.25 + hard * 0.35 ? 2 : 1;
  const lanes = [...LANES].sort(() => rnd() - 0.5).slice(0, count + (hard > 0.6 && rnd() < 0.25 ? 1 : 0));
  const obstacles = lanes.map(lane => {
    const roll = rnd();
    return {lane, kind: roll < 0.4 ? 'heg' : roll < 0.7 ? 'lijn' : 'kar'};
  });
  if (obstacles.length === 3 && obstacles.every(o => o.kind === 'kar')) obstacles[Math.floor(rnd() * 3)].kind = 'heg';
  // Fish: a line of five in a lane, or a little arc over a hedge.
  const fish = [];
  const free = LANES.filter(lane => !obstacles.some(o => o.lane === lane));
  const hedge = obstacles.find(o => o.kind === 'heg');
  if (hedge && rnd() < 0.4) for (let i = 0; i < 5; i++) fish.push({lane: hedge.lane, dz: (i - 2) * 1.2, y: 0.6 + Math.sin((i / 4) * Math.PI) * 1.2});
  else if (free.length && rnd() < 0.75) {
    const lane = free[Math.floor(rnd() * free.length)];
    for (let i = 0; i < 5; i++) fish.push({lane, dz: -6 + i * 1.6, y: 0.5});
  }
  return {obstacles, fish};
}

// True when some lane in the row can be passed: an empty lane, or a hedge to jump, or a line to duck under.
export const passable = row => LANES.some(lane => {
  const here = row.obstacles.filter(o => o.lane === lane);
  return here.every(o => o.kind !== 'kar');
});

// Room between rows, so there is always time to react: at least 0.8 s of running.
export function gapAt(speed, hard, rnd) {
  return speed * (0.8 + (1 - hard) * 0.6 + rnd() * 0.5);
}

// Does a cat at height `y` (0 on the ground), sliding or not, hit this obstacle?
export function hits(kind, y, sliding) {
  if (kind === 'heg') return y < KINDS.heg.height - 0.05;
  if (kind === 'lijn') return !sliding && y < 1.6;
  return true;
}

// Points: one per metre, ten per fish.
export const score = (metres, fish) => Math.floor(metres) + fish * 10;
