// The sounds of the capybara house, recorded like the other little sounds (spellen/sfx.mjs), and the record player with
// its records.
import {hit, ladder, music as background, noise, play, soundOn} from './sound.mjs';
import {mew, sfx} from './spellen/sfx.mjs';

const near = (low, high) => low + Math.random() * (high - low);
const run = (voice, steps, step, {vol = .2, at = 0} = {}) => steps.forEach((note, i) => hit(voice, ladder(note), {at: at + i * step, vol}));
// Never twice exactly the same. half: half tones up or down.
const loose = (name, vol = 1, spread = .8, half = 0, long = 0) => play(name, {vol, long, pitch: half + near(-spread, spread)});
const half = pitch => 12 * Math.log2(pitch);
export const sounds = {
  tap: sfx.tap,
  // A capybara squeaks, clicks and purrs.
  squeak: (pitch = 1) => loose('capy', .6, 1, half(pitch)) || hit('chirp', 74 + half(pitch), {vol: .15}),
  purr: () => play('purr', {vol: 1, long: .6}) || hit('purr', 60, {vol: .42}),
  boing: () => loose('boing', .7, 1) || hit('bubble', 52, {vol: .3}),
  hop: () => loose('jump', .35, 1, -2) || hit('bubble', 60, {vol: .2}),
  munch: () => loose('munch', .6, 1.5) || hit('brush', 60, {vol: .22}),
  gulp: () => loose('gulp', .6, 1) || hit('boink', 55, {vol: .26}),
  scrub: () => loose('scrub', .38, 1.5) || hit('shaker', 60, {vol: .26}),
  pop: (pitch = 1) => loose('pop', .55, 1, half(pitch)) || hit('bubble', 64 + half(pitch), {vol: .22}),
  rain: () => play('rain', {vol: .4, long: 1.1}) || noise({dur: .6, vol: .1, freq: 2200, q: .4}),
  splash: () => loose('splash', .75) || hit('whoosh', 60, {vol: .26}),
  bounce: (power = 1) => loose('bounce', .25 + .75 * Math.min(1, power), 1) || hit('thud', 60, {vol: .14 + .2 * power}),
  whoosh: () => loose('whoosh', .55, 1) || hit('whoosh', 60, {vol: .22}),
  click: () => loose('click', .65) || hit('block', 60, {vol: .22}),
  bell: () => play('bell', {vol: .6}) || run('bell', [5, 7, 10], .08, {vol: .14}),
  jingle: () => loose('jingle', .55) || run('box', [12, 10, 12, 10], .11, {vol: .07}),
  gong: sfx.gong,
  choo: () => play('choo', {vol: .5}) || hit('flute', 63, {vol: .16, long: .3}),
  quack: () => loose('quack', .5, 1) || hit('reed', 56, {vol: .24, long: .06}),
  crackle: () => loose('crackle', 1.1) || hit('hat', 60, {vol: .2}),
  toot: () => loose('toot', .5) || hit('reed', 69, {vol: .3, long: .4}),
  boom: () => loose('boom', 1.1, 1.5) || hit('drum', 60, {vol: .44}),
  magic: () => loose('sparkle', .8, 1) || run('box', [5, 7, 8, 10, 12], .055, {vol: .13}),
  portal: () => play('portal', {vol: .7}) || run('bell', [5, 7, 10], .09, {vol: .1}),
  page: () => loose('page', .5) || hit('shaker', 60, {vol: .28}),
  coin: sfx.coin,
  heart: () => run('kalimba', [5, 7], .07, {vol: .18}),
  yawn: () => play('yawn', {vol: .5}) || hit('mew', 58, {vol: .2, speed: .5}),
  snore: () => loose('snore', .4) || hit('purr', 60, {vol: .24, speed: .7}),
  morning: () => play('morning', {vol: .8, song: true}) || run('kalimba', [0, 2, 3, 5], .12, {vol: .26}),
  level: sfx.levelUp,
  oops: () => play('miss', {vol: .7}) || hit('boink', 53, {vol: .28}),
  // The mackerel on the wall knows one song.
  sing: () => run('flute', [0, 2, 4, 2, 5, 4, 2, 0], .2, {vol: .2, long: .24}),
  thud: () => hit('thud', 60, {vol: .3}), mew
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
