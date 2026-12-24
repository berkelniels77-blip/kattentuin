// The sounds of the games. Nearly all of them are recorded (play); where a sound has a pitch it sings along with the
// song that plays (hit and ladder). While the recordings are not there yet, the instruments of sound.mjs fill in.
import {hit, ladder, music, noise, play, soundOn, tone} from '../sound.mjs';
export {noise, soundOn, tone};

const near = (low, high) => low + Math.random() * (high - low);
// Never twice exactly the same: a hair higher or lower.
const loose = (name, vol = 1, spread = .6, more) => play(name, {vol, pitch: near(-spread, spread), ...more});
// A row of notes on the ladder of the song: [step, seconds from now].
const run = (voice, steps, {step = .07, at = 0, vol = .22, long = 0} = {}) => steps.forEach((note, i) => hit(voice, ladder(note), {at: at + i * step, vol, long}));
// Three cats with their own voice take turns.
let turn = 0;
export const mew = (pitch = 1, {at = 0, vol = .22} = {}) => {
  const half = 12 * Math.log2(pitch);
  if (pitch < .85) return play('sad', {at, vol: vol * 3, pitch: near(-1, 1)}) || hit('mew', 69 + half, {at, vol});
  const name = ['meow', 'trill', 'mrrp'][turn++ % 3];
  return play(name, {at, vol: vol * 2.2, pitch: half * .6 + near(-.7, .7)}) || hit('mew', 69 + half, {at, vol});
};

export const sfx = {
  tap: () => loose('tap', .32) || hit('wood', near(70, 72), {vol: .13}),
  // Tuinrenner
  jump: () => loose('jump', .5, 1) || hit('bubble', 60, {vol: .2}),
  land: () => hit('thud', 60, {vol: .2}),
  slide: () => loose('slide', .5) || hit('whoosh', 60, {vol: .22}),
  lane: () => loose('whoosh', .3, 1, {long: .14}) || hit('shaker', 60, {vol: .2}),
  // A row of fish climbs up the ladder, and starts again after two octaves.
  fish: (combo = 0) => { hit('kalimba', ladder(combo % 11 + 2), {vol: .28}); hit('box', ladder(combo % 11 + 7), {at: .03, vol: .07}); },
  power: () => play('power', {vol: .8, song: true}) || run('kalimba', [0, 2, 4, 5, 7, 9], {step: .06, vol: .26}),
  shieldPop: () => play('shield', {vol: .9}) || hit('bubble', 55, {vol: .4}),
  crash: () => { play('crash', {vol: 1.2}) || hit('drum', 60, {vol: .6}); mew(.72, {at: .2, vol: .26}); },
  milestone: () => run('kalimba', [5, 7], {step: .1, vol: .28}),
  count: last => hit('kalimba', last ? ladder(5) : ladder(2), {vol: last ? .34 : .26}),
  record: () => { music.duck(2); play('level', {song: true}) || run('kalimba', [0, 2, 3, 5, 7, 8, 10], {step: .09, vol: .28}); play('confetti', {at: .9, vol: .4}); mew(1.2, {at: 1.1}); },
  // Kattenbus
  honk: () => play('honk', {vol: .55}) || [0, .16].forEach(at => hit('reed', 58, {at, vol: .24, long: .09})),
  vroom: () => play('vroom', {vol: 1.1}) || hit('purr', 60, {vol: .4}),
  board: i => hit('kalimba', ladder(i % 10), {vol: .24}),
  full: () => { run('kalimba', [5, 7, 9], {step: .06, vol: .24}); play('trill', {at: .12, vol: .6, pitch: near(-1, 2)}); },
  combo: n => run('box', [n, n + 2, n + 4].map(step => step % 13), {step: .05, vol: .2}),
  warn: () => play('warn', {vol: .7}) || [0, .14].forEach(at => hit('wood', 58, {at, vol: .24})),
  win: () => { music.duck(1.9); play('win', {song: true}) || run('kalimba', [0, 2, 3, 5, 3, 5, 7], {step: .1, vol: .3}); mew(1.16, {at: .85}); },
  lose: () => { music.duck(1.6); play('lose', {vol: .9}) || run('kalimba', [3, 2, 0], {step: .17, vol: .26}); play('sad', {at: .75, vol: .45}); },
  // Kattenhoeve
  harvest: () => { loose('harvest', .5, 1.5) || hit('pizz', ladder(3), {vol: .3}); hit('bubble', near(60, 64), {at: .16, vol: .14}); },
  coin: () => loose('coin', .6, 1) || [9, 12].forEach((step, i) => hit('bell', ladder(step), {at: i * .07, vol: .14})),
  sparkle: () => loose('sparkle', .5, 2) || run('box', [10, 12, 14], {step: .05, vol: .09}),
  moo: () => loose('moo', .55, 1) || tone(150, {type: 'triangle', dur: .7, vol: .16, to: 118, filter: 620, q: 2, vibrato: 5, attack: .1}),
  baa: () => loose('baa', .45, 1.5) || hit('reed', 63, {vol: .2, long: .34, speed: .97}),
  cluck: () => loose('cluck', .5, 1.5) || hit('chirp', 76, {vol: .1}),
  meow: (pitch = 1) => mew(pitch, {vol: .3}),
  levelUp: () => { music.duck(2); play('level', {song: true}) || run('kalimba', [0, 2, 3, 5, 7, 8, 10], {step: .08, vol: .28}); mew(1.2, {at: 1}); },
  // Something new is yours: the shimmer goes with the shadow, the chime with the colour.
  reveal: () => { music.duck(1.8); play('reveal', {vol: .85, song: true}) || run('box', [5, 7, 8, 10, 12], {step: .1, vol: .14}); play('confetti', {at: .55, vol: .35}); },
  // The puzzle and everything around it
  cross: () => loose('cross', .45, 1.5) || hit('wood', near(79, 83), {vol: .085}),
  // Now and then a cat says something; not every time.
  cat: (step = 0) => { play('pop', {vol: .5, pitch: near(-1, 1)}); hit('kalimba', ladder(step + 2), {vol: .32}); hit('kalimba', ladder(step + 7), {at: .06, vol: .1}); play(turn++ % 2 ? 'trill' : 'mrrp', {at: .07, vol: .38, pitch: step * .3 + near(-1, 1)}); },
  miss: () => { play('miss', {vol: 1}) || hit('boink', 54, {vol: .42}); play('sad', {at: .14, vol: .28, pitch: near(-1, 1)}); },
  line: (n = 0) => run('box', [n + 3, n + 5, n + 7].map(step => step % 14), {step: .055, vol: .14}),
  head: (n = 0) => hit('box', ladder(n % 9 + 5), {vol: .11}),
  puff: () => hit('thud', 60, {vol: .2, pan: near(-.6, .6)}),
  pop: () => loose('pop', .55, 2) || hit('bubble', 66, {vol: .24}),
  flap: () => loose('flap', .5, 1) || hit('shaker', 60, {vol: .1}),
  squeak: () => loose('trill', .3, 1, {long: .2}) || hit('chirp', 81, {vol: .1}),
  lights: () => loose('light', .6, 1) || hit('wood', 60, {vol: .3}),
  tick: () => loose('tick', .5, .8) || hit('block', 60, {vol: .16}),
  bang: () => { play('confetti', {vol: .8}) || hit('drum', 60, {vol: .5}); run('box', [7, 9, 12], {at: .06, step: .04, vol: .1}); },
  gong: () => play('gong', {vol: 1}) || hit('bell', 48, {vol: .5}),
  care: () => run('kalimba', [2, 4], {step: .08, vol: .22}),
  speed: () => run('kalimba', [2, 4, 5, 7, 9], {step: .05, vol: .2})
};
