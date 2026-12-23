// The sounds of the capybara house, made on the spot like the other little sounds (spellen/sfx.mjs), and the record
// player with its records.
import {hit, ladder, music as background, noise, soundOn, tone} from './sound.mjs';
import {mew, sfx} from './spellen/sfx.mjs';

const near = (low, high) => low + Math.random() * (high - low);
const run = (voice, steps, step, {vol = .2, at = 0} = {}) => steps.forEach((note, i) => hit(voice, ladder(note), {at: at + i * step, vol}));
export const sounds = {
  tap: sfx.tap,
  // A capybara squeaks, clicks and purrs.
  squeak: (pitch = 1) => { hit('chirp', 74 + 12 * Math.log2(pitch) + near(-.5, .5), {vol: .15}); hit('chirp', 78 + 12 * Math.log2(pitch), {at: .13, vol: .1}); },
  purr: () => hit('purr', 60, {vol: .42}),
  boing: () => { hit('bubble', 52, {vol: .3}); hit('pizz', 48, {vol: .24}); },
  hop: () => hit('bubble', near(58, 61), {vol: .2}),
  munch: () => { hit('brush', 60, {vol: .22, speed: 1.3}); hit('wood', 52, {at: .06, vol: .12}); },
  gulp: () => { hit('boink', 55, {vol: .26, speed: 1.4}); hit('bubble', 52, {at: .1, vol: .24}); },
  scrub: () => hit('shaker', 60, {vol: .26, speed: near(.8, 1.05)}),
  pop: (pitch = 1) => hit('bubble', 64 + 12 * Math.log2(pitch) + near(-1, 1), {vol: .22}),
  rain: () => noise({dur: .6, vol: .1, freq: 2200, q: .4}),
  splash: () => { hit('whoosh', 60, {vol: .26, speed: .8}); hit('bubble', 62, {at: .05, vol: .14}); hit('bubble', 69, {at: .12, vol: .1}); },
  bounce: (power = 1) => { hit('thud', 60, {vol: .14 + .2 * power}); hit('wood', 50, {vol: .1 * power}); },
  whoosh: () => hit('whoosh', 60, {vol: .22}),
  click: () => hit('block', 60, {vol: .22}),
  bell: () => run('bell', [5, 7, 10], .08, {vol: .14}),
  jingle: () => { for (let i = 0; i < 6; i++) { hit('box', i % 2 ? 93 : 90, {at: i * .11, vol: .07}); hit('hat', 60, {at: i * .11, vol: .07}); } },
  gong: sfx.gong,
  choo: () => { for (const at of [0, .34]) for (const note of [63, 66]) hit('flute', note, {at, vol: .16, long: .22}); for (let i = 0; i < 9; i++) hit('shaker', 60, {at: .75 + i * .17, vol: .16, speed: .7}); },
  quack: () => { for (const at of [0, .15]) hit('reed', 56, {at, vol: .24, long: .06, speed: .95}); },
  crackle: () => { for (let i = 0; i < 9; i++) hit('hat', 60, {at: Math.random() * .8, vol: near(.08, .2), speed: near(.4, .9)}); hit('whoosh', 60, {vol: .1, speed: .5}); },
  toot: () => { hit('reed', 64, {vol: .3, long: .16}); hit('reed', 69, {at: .15, vol: .34, long: .42}); },
  boom: () => { hit('drum', 60, {vol: .44}); hit('brush', 60, {vol: .24, speed: .8}); },
  magic: () => run('box', [5, 7, 8, 10, 12], .055, {vol: .13}),
  portal: () => { tone(180, {dur: .7, vol: .12, to: 720, vibrato: 7}); run('bell', [10, 7, 5], .09, {at: .45, vol: .1}); },
  page: () => hit('shaker', 60, {vol: .28, speed: .8}),
  coin: sfx.coin,
  heart: () => run('kalimba', [5, 7], .07, {vol: .18}),
  yawn: () => hit('mew', 58, {vol: .2, speed: .5}),
  snore: () => hit('purr', 60, {vol: .24, speed: .7}),
  morning: () => run('kalimba', [0, 2, 3, 5], .12, {vol: .26}),
  level: () => { background.duck(1.8); sfx.levelUp(); },
  oops: () => hit('boink', 53, {vol: .28}),
  thud: () => hit('thud', 60, {vol: .36}), mew
};

// ---------- The record player ----------
// A record is a tune and a bass, in half beats: [how many half steps above the C, how long]. null is a rest.
const pairs = text => text.trim().split(/\s+/).map(word => { const [note, length] = word.split('/'); return [note === '-' ? null : Number(note), Number(length)]; });
const records = {
  // My own little tune for a bathing capybara.
  bad: {tune: pairs('16/1 19/1 21/2 19/1 16/1 14/2 12/1 14/1 16/2 19/2 -/2 21/1 24/1 21/2 19/1 16/1 19/2 16/1 14/1 12/4 -/2 21/1 21/1 24/2 21/1 19/1 21/2 19/1 16/1 19/2 16/2 -/2 14/1 16/1 17/2 16/1 14/1 19/2 14/1 11/1 12/4 -/2'),
    bass: [0, 7, 0, 7, 5, 0, 5, 0, 9, 4, 9, 4, 7, 2, 7, 2, 5, 0, 5, 0, 0, 7, 0, 7, 5, 0, 7, 2, 0, 7, 0, 7]},
  // "Jingle Bells" by James Pierpont, 1857.
  kerst: {tune: pairs('16/2 16/2 16/4 16/2 16/2 16/4 16/2 19/2 12/3 14/1 16/8 17/2 17/2 17/3 17/1 17/2 16/2 16/2 16/1 16/1 16/2 14/2 14/2 16/2 14/4 19/4 16/2 16/2 16/4 16/2 16/2 16/4 16/2 19/2 12/3 14/1 16/8 17/2 17/2 17/3 17/1 17/2 16/2 16/2 16/1 16/1 19/2 19/2 17/2 14/2 12/8'),
    bass: [0, 7, 0, 7, 0, 7, 0, 7, 0, 7, 0, 7, 0, 7, 0, 7, 5, 0, 5, 0, 0, 7, 0, 7, 2, 9, 2, 9, 7, 2, 7, 2, 0, 7, 0, 7, 0, 7, 0, 7, 0, 7, 0, 7, 0, 7, 0, 7, 5, 0, 5, 0, 0, 7, 0, 7, 7, 2, 7, 2, 0, 7, 0, 7]}
};
export const beatsPerSecond = 1.75;
let timer = null, playing = null;
export const music = {
  get record() { return playing; },
  play(name) {
    this.stop();
    if (!records[name]) return;
    playing = name;
    background.stop(.5);
    const {tune, bass} = records[name], half = 1 / beatsPerSecond / 2;
    let note = 0, wait = 0, at = 0, next = performance.now();
    timer = setInterval(() => {
      if (document.hidden || !soundOn()) { next = performance.now(); return; }
      while (next < performance.now() + 160) {
        const start = Math.max(0, (next - performance.now()) / 1000);
        if (at % 2 === 0) hit('bass', 48 + bass[at / 2 % bass.length], {at: start, long: half * 1.8, vol: .34});
        else hit('hat', 60, {at: start, vol: .1});
        if (!wait) {
          const [steps, length] = tune[note];
          if (steps !== null) { hit('guitar', 60 + steps, {at: start, long: half * length + .1, vol: .34}); hit('box', 72 + steps, {at: start, vol: .07}); }
          wait = length; note = (note + 1) % tune.length;
        }
        wait--; at++; next += half * 1000;
      }
    }, 50);
  },
  stop() { clearInterval(timer); if (playing) background.start('capi'); timer = playing = null; }
};
