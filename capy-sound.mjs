// The sounds of the capybara house, made on the spot like the other little sounds (spellen/sfx.mjs), and the record
// player with its records.
import {noise, soundOn, tone} from './spellen/sfx.mjs';

const steps = (list, step, options = {}) => list.forEach((freq, i) => tone(freq, {...options, at: (options.at || 0) + i * step}));
export const sounds = {
  tap: () => tone(620, {type: 'triangle', dur: .05, vol: .1, to: 700}),
  // A capybara squeaks, clicks and purrs.
  squeak: (pitch = 1) => { tone(640 * pitch, {dur: .16, vol: .1, to: 1050 * pitch}); tone(980 * pitch, {at: .13, dur: .12, vol: .07, to: 760 * pitch}); },
  purr: () => { for (let i = 0; i < 5; i++) tone(96 + i % 2 * 10, {type: 'triangle', at: i * .055, dur: .06, vol: .1, filter: 420}); },
  boing: () => tone(190, {dur: .26, vol: .16, to: 430, vibrato: 14}),
  hop: () => tone(300, {type: 'triangle', dur: .16, vol: .1, to: 620}),
  munch: () => { noise({dur: .07, vol: .2, freq: 1700, q: 1.4}); noise({at: .06, dur: .06, vol: .13, freq: 900, q: 1.2}); },
  gulp: () => { tone(300, {dur: .1, vol: .16, to: 150}); tone(180, {at: .1, dur: .09, vol: .14, to: 330}); },
  scrub: () => noise({dur: .12, vol: .09, freq: 3600, to: 2300, q: .7}),
  pop: (pitch = 1) => tone(520 * pitch, {dur: .07, vol: .12, to: 1150 * pitch}),
  rain: () => noise({dur: .5, vol: .1, freq: 2600, q: .4}),
  splash: () => { noise({dur: .28, vol: .17, freq: 1500, to: 520, q: .6}); tone(420, {at: .04, dur: .12, vol: .07, to: 840}); },
  bounce: (power = 1) => { tone(150, {dur: .12, vol: .06 + .12 * power, to: 78}); noise({dur: .04, vol: .05 * power, freq: 700, type: 'lowpass'}); },
  whoosh: () => noise({dur: .34, vol: .12, freq: 700, to: 2600, q: .8}),
  click: () => { noise({dur: .03, vol: .22, freq: 2400, q: 2}); tone(1250, {type: 'square', dur: .02, vol: .03}); },
  bell: () => { for (const [i, freq] of [1568, 2093, 2637, 2093].entries()) tone(freq, {at: i * .075, dur: .22, vol: .06}); },
  jingle: () => { for (let i = 0; i < 6; i++) { tone(i % 2 ? 2960 : 2489, {at: i * .11, dur: .09, vol: .05}); noise({at: i * .11, dur: .05, vol: .04, freq: 7000, q: 3}); } },
  gong: () => { for (const [freq, vol] of [[196, .16], [392, .07], [587, .04]]) tone(freq, {dur: 1.3, vol}); },
  choo: () => { for (const at of [0, .34]) { tone(622, {type: 'triangle', at, dur: .26, vol: .09}); tone(740, {type: 'triangle', at, dur: .26, vol: .07}); } for (let i = 0; i < 9; i++) noise({at: .75 + i * .17, dur: .09, vol: .08, freq: 900, q: .7}); },
  quack: () => { for (const at of [0, .15]) tone(430, {type: 'sawtooth', at, dur: .11, vol: .1, to: 300, filter: 1500, q: 5}); },
  crackle: () => { noise({dur: .3, vol: .12, freq: 500, to: 1500, q: .6}); for (let i = 0; i < 6; i++) noise({at: .15 + Math.random() * .7, dur: .03, vol: .12, freq: 2800, q: 2}); },
  magic: () => steps([1047, 1319, 1568, 2093, 2637], .055, {dur: .16, vol: .06}),
  portal: () => { tone(180, {dur: .7, vol: .12, to: 920, vibrato: 9}); tone(1400, {at: .5, dur: .4, vol: .06, to: 500}); },
  page: () => noise({dur: .16, vol: .13, freq: 3000, to: 5200, q: .8}),
  coin: () => { tone(988, {type: 'square', dur: .08, vol: .05, filter: 3500}); tone(1319, {type: 'square', at: .07, dur: .22, vol: .05, filter: 3500}); },
  heart: () => { tone(880, {type: 'triangle', dur: .1, vol: .08}); tone(1175, {type: 'triangle', at: .07, dur: .16, vol: .08}); },
  yawn: () => tone(420, {dur: .8, vol: .1, to: 210, attack: .2, vibrato: 4}),
  snore: () => noise({dur: .8, vol: .05, freq: 240, to: 420, q: 2, type: 'lowpass'}),
  morning: () => steps([523, 659, 784, 1047], .12, {type: 'triangle', dur: .26, vol: .1}),
  level: () => { steps([523, 659, 784, 1047, 1319, 1568], .08, {type: 'triangle', dur: .24, vol: .12}); steps([262, 392], .24, {dur: .5, vol: .1}); },
  oops: () => tone(260, {type: 'triangle', dur: .24, vol: .1, to: 150}),
  toot: () => tone(392, {type: 'sawtooth', dur: .5, vol: .06, to: 440, filter: 1300, q: 3, vibrato: 22}),
  boom: () => { tone(110, {dur: .34, vol: .2, to: 46}); noise({dur: .4, vol: .08, freq: 900, to: 260, q: .5}); },
  thud: () => { tone(120, {dur: .16, vol: .2, to: 60}); noise({dur: .06, vol: .08, freq: 400, type: 'lowpass'}); }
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
const pitch = (steps, base) => base * 2 ** (steps / 12);
export const music = {
  get record() { return playing; },
  play(name) {
    this.stop();
    if (!records[name]) return;
    playing = name;
    const {tune, bass} = records[name], half = 1 / beatsPerSecond / 2;
    let note = 0, wait = 0, at = 0, next = performance.now();
    timer = setInterval(() => {
      if (document.hidden || !soundOn()) { next = performance.now(); return; }
      while (next < performance.now() + 160) {
        const start = Math.max(0, (next - performance.now()) / 1000);
        if (at % 2 === 0) { tone(pitch(bass[at / 2 % bass.length], 130.8), {type: 'triangle', at: start, dur: half * 1.8, vol: .1, filter: 900}); }
        else noise({at: start, dur: .035, vol: .035, freq: 7800, q: 1.5});
        if (!wait) {
          const [steps, length] = tune[note];
          if (steps !== null) { tone(pitch(steps, 261.6), {type: 'triangle', at: start, dur: half * length * .95 + .08, vol: .085}); tone(pitch(steps + 12, 261.6), {at: start, dur: half * length * .6, vol: .022}); }
          wait = length; note = (note + 1) % tune.length;
        }
        wait--; at++; next += half * 1000;
      }
    }, 50);
  },
  stop() { clearInterval(timer); timer = playing = null; }
};
