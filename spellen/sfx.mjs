// The sounds of the games: wood, little bells, soft pops and small cats, all from the same box as the music (sound.mjs).
// Where a sound has a pitch it sings along with the song that plays.
import {hit, ladder, music, noise, soundOn, tone} from '../sound.mjs';
export {noise, soundOn, tone};

const near = (low, high) => low + Math.random() * (high - low);
// A row of notes on the ladder of the song: [step, seconds from now].
const run = (voice, steps, {step = .07, at = 0, vol = .22, long = 0} = {}) => steps.forEach((note, i) => hit(voice, ladder(note), {at: at + i * step, vol, long}));
export const mew = (pitch = 1, {at = 0, vol = .22} = {}) => hit('mew', 69 + 12 * Math.log2(pitch) + near(-.6, .6), {at, vol});

export const sfx = {
  tap: () => hit('wood', near(70, 72), {vol: .13}),
  // Tuinrenner
  jump: () => { hit('bubble', 60, {vol: .2}); hit('whoosh', 60, {vol: .1}); },
  land: () => hit('thud', 60, {vol: .22}),
  slide: () => hit('whoosh', 60, {vol: .22}),
  lane: () => hit('shaker', 60, {vol: .2}),
  // A row of fish climbs up the ladder, and starts again after two octaves.
  fish: (combo = 0) => { hit('kalimba', ladder(combo % 11 + 2), {vol: .3}); hit('box', ladder(combo % 11 + 7), {at: .03, vol: .07}); },
  power: () => { run('kalimba', [0, 2, 4, 5, 7, 9], {step: .06, vol: .26}); hit('bell', ladder(10), {at: .36, vol: .12}); },
  shieldPop: () => { hit('bubble', 55, {vol: .4}); hit('bubble', 64, {at: .06, vol: .3}); hit('brush', 60, {vol: .2}); },
  crash: () => { hit('drum', 60, {vol: .6}); hit('boink', 52, {at: .02, vol: .4}); mew(.72, {at: .16, vol: .26}); },
  milestone: () => { run('kalimba', [5, 7], {step: .1, vol: .28}); },
  count: last => hit('wood', last ? ladder(5) : ladder(2), {vol: last ? .42 : .3}),
  record: () => { music.duck(1.6); run('kalimba', [0, 2, 3, 5, 7, 8, 10], {step: .09, vol: .28}); hit('bell', ladder(10), {at: .66, vol: .16}); mew(1.2, {at: .8}); },
  // Kattenbus
  honk: () => { for (const at of [0, .16]) { hit('reed', 58, {at, vol: .24, long: .09}); hit('reed', 62, {at, vol: .18, long: .09}); } },
  vroom: () => { hit('purr', 60, {vol: .4}); hit('drum', 60, {vol: .14}); },
  board: i => hit('kalimba', ladder(i % 10), {vol: .24}),
  full: () => { run('kalimba', [5, 7, 9], {step: .06, vol: .24}); mew(1.08, {at: .1}); },
  combo: n => run('box', [n, n + 2, n + 4].map(step => step % 13), {step: .05, vol: .2}),
  warn: () => { for (const at of [0, .14]) hit('wood', 58, {at, vol: .24}); },
  win: () => { music.duck(1.6); run('kalimba', [0, 2, 3, 5, 3, 5, 7], {step: .1, vol: .3}); [0, 2, 3].forEach(step => hit('guitar', ladder(step), {at: .62, vol: .26})); mew(1.16, {at: .72}); },
  lose: () => { music.duck(1.4); run('kalimba', [3, 2, 0], {step: .17, vol: .26}); hit('boink', 50, {at: .52, vol: .3}); },
  // Kattenhoeve
  harvest: () => { hit('pizz', ladder(3), {vol: .3}); hit('brush', 60, {vol: .16}); hit('bubble', 68, {at: .05, vol: .16}); },
  coin: () => { hit('bell', ladder(9), {vol: .13}); hit('bell', ladder(12), {at: .07, vol: .15}); },
  sparkle: () => run('box', [10, 12, 14], {step: .05, vol: .09}),
  moo: () => tone(150, {type: 'triangle', dur: .7, vol: .16, to: 118, filter: 620, q: 2, vibrato: 5, attack: .1}),
  baa: () => { hit('reed', 63, {vol: .2, long: .34, speed: .97}); },
  cluck: () => { for (const [at, pitch] of [[0, 74], [.09, 76], [.2, 80]]) hit('chirp', pitch, {at, vol: .1}); },
  meow: (pitch = 1) => mew(pitch, {vol: .3}),
  levelUp: () => { music.duck(1.8); run('kalimba', [0, 2, 3, 5, 7, 8, 10], {step: .08, vol: .28}); [5, 7, 8].forEach(step => hit('box', ladder(step), {at: .6, vol: .14})); mew(1.2, {at: .74}); },
  // The puzzle and everything around it
  cross: () => hit('wood', near(79, 83), {vol: .085}),
  cat: (step = 0) => { hit('bubble', 57, {vol: .26}); hit('kalimba', ladder(step + 2), {vol: .34}); hit('kalimba', ladder(step + 7), {at: .06, vol: .1}); mew(.98 + step * .02, {at: .05, vol: .16}); },
  miss: () => { hit('boink', 54, {vol: .42}); hit('thud', 60, {vol: .26}); },
  line: (n = 0) => run('box', [n + 3, n + 5, n + 7].map(step => step % 14), {step: .055, vol: .14}),
  head: (n = 0) => hit('box', ladder(n % 9 + 5), {vol: .12}),
  puff: () => { hit('thud', 60, {vol: .2}); hit('brush', 60, {vol: .12, pan: near(-.6, .6)}); },
  pop: () => hit('bubble', near(64, 68), {vol: .24}),
  flap: () => { for (const at of [0, .08, .16]) hit('shaker', 60, {at, vol: .1}); },
  squeak: () => hit('chirp', near(79, 83), {vol: .1}),
  tick: () => hit('block', 60, {vol: .16}),
  bang: () => { hit('drum', 60, {vol: .5}); hit('brush', 60, {vol: .3}); run('box', [7, 9, 12], {at: .06, step: .04, vol: .12}); },
  gong: () => { hit('bell', 48, {vol: .5}); hit('bell', 55, {vol: .2}); },
  care: () => run('wood', [2, 4], {step: .08, vol: .24}),
  speed: () => run('kalimba', [2, 4, 5, 7, 9], {step: .05, vol: .2})
};
