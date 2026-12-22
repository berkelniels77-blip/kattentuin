// Little sounds for the side games, made on the spot with Web Audio: no sound files to download.
// They follow the sound switch of Katten Tuin itself. iPhone only allows sound after a tap, so the
// audio wakes up on the first touch.
const root = new URL('../', import.meta.url);
const KEY = 'kattentuin.v1.' + root.pathname + '.sound-enabled';
let audio = null, master = null, noiseBuffer = null;

export function soundOn() {
  try { return JSON.parse(localStorage.getItem(KEY)) !== false; } catch { return true; }
}
function wake() {
  if (!soundOn()) return null;
  const Context = window.AudioContext || window.webkitAudioContext;
  if (!Context) return null;
  try {
    if (!audio) {
      audio = new Context();
      master = audio.createGain();
      master.gain.value = 0.55;
      master.connect(audio.destination);
    }
    if (audio.state === 'suspended') audio.resume().catch(() => {});
    return audio;
  } catch { return null; }
}
for (const type of ['pointerup', 'touchend', 'keydown']) addEventListener(type, () => wake(), {capture: true, passive: true});

// One note: a wave that starts at `freq`, may glide to `to`, with a quick fade in and out.
export function tone(freq, {type = 'sine', at = 0, dur = 0.14, vol = 0.18, to = null, attack = 0.008, filter = 0, q = 1, vibrato = 0} = {}) {
  const a = wake();
  if (!a) return;
  const start = a.currentTime + at, osc = a.createOscillator(), gain = a.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (to) osc.frequency.exponentialRampToValueAtTime(to, start + dur);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(vol, start + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  let tail = osc;
  if (vibrato) {
    const lfo = a.createOscillator(), depth = a.createGain();
    lfo.frequency.value = vibrato;
    depth.gain.value = freq * 0.04;
    lfo.connect(depth).connect(osc.frequency);
    lfo.start(start);
    lfo.stop(start + dur + 0.02);
  }
  if (filter) {
    const f = a.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = filter;
    f.Q.value = q;
    tail = tail.connect(f);
  }
  tail.connect(gain).connect(master);
  osc.start(start);
  osc.stop(start + dur + 0.02);
}
// A puff of noise through a filter: whooshes, thuds and rustles.
export function noise({at = 0, dur = 0.2, vol = 0.2, freq = 1200, to = null, type = 'bandpass', q = 0.8} = {}) {
  const a = wake();
  if (!a) return;
  if (!noiseBuffer) {
    noiseBuffer = a.createBuffer(1, a.sampleRate * 0.6, a.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  const start = a.currentTime + at, src = a.createBufferSource(), f = a.createBiquadFilter(), gain = a.createGain();
  src.buffer = noiseBuffer;
  f.type = type;
  f.frequency.setValueAtTime(freq, start);
  if (to) f.frequency.exponentialRampToValueAtTime(to, start + dur);
  f.Q.value = q;
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(vol, start + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  src.connect(f).connect(gain).connect(master);
  src.start(start);
  src.stop(start + dur + 0.02);
}
// A small cartoon "miauw": a buzzy voice that slides up and down through a mouth-like filter.
function meow(at = 0, pitch = 1) {
  const a = wake();
  if (!a) return;
  const start = a.currentTime + at, dur = 0.42;
  const osc = a.createOscillator(), f = a.createBiquadFilter(), gain = a.createGain();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(420 * pitch, start);
  osc.frequency.exponentialRampToValueAtTime(760 * pitch, start + dur * 0.35);
  osc.frequency.exponentialRampToValueAtTime(380 * pitch, start + dur);
  f.type = 'bandpass';
  f.Q.value = 4;
  f.frequency.setValueAtTime(900, start);
  f.frequency.exponentialRampToValueAtTime(2200, start + dur * 0.4);
  f.frequency.exponentialRampToValueAtTime(800, start + dur);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(0.32, start + 0.05);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  osc.connect(f).connect(gain).connect(master);
  osc.start(start);
  osc.stop(start + dur + 0.02);
}
const notes = (list, opts = {}) => list.forEach((freq, i) => tone(freq, {...opts, at: (opts.at || 0) + i * (opts.step || 0.07)}));

export const sfx = {
  tap: () => tone(620, {type: 'triangle', dur: 0.05, vol: 0.1, to: 700}),
  // Tuinrenner
  jump: () => tone(300, {type: 'square', dur: 0.2, vol: 0.07, to: 760, filter: 1800}),
  land: () => noise({dur: 0.08, vol: 0.12, freq: 400, type: 'lowpass'}),
  slide: () => noise({dur: 0.24, vol: 0.18, freq: 2600, to: 700, q: 0.6}),
  lane: () => noise({dur: 0.1, vol: 0.07, freq: 1800, to: 3400, q: 1.2}),
  fish: (combo = 0) => {
    const f = 880 * Math.pow(2, Math.min(combo, 14) / 12);
    tone(f, {type: 'sine', dur: 0.12, vol: 0.13});
    tone(f * 2, {type: 'sine', at: 0.04, dur: 0.12, vol: 0.06});
  },
  power: () => notes([523, 659, 784, 1047, 1319], {type: 'triangle', dur: 0.16, vol: 0.13, step: 0.055}),
  shieldPop: () => { noise({dur: 0.3, vol: 0.25, freq: 3000, to: 500}); tone(900, {dur: 0.25, vol: 0.12, to: 200}); },
  crash: () => { tone(170, {type: 'sine', dur: 0.4, vol: 0.32, to: 50}); noise({dur: 0.3, vol: 0.28, freq: 700, to: 150, type: 'lowpass'}); },
  milestone: () => notes([784, 1175], {type: 'triangle', dur: 0.22, vol: 0.12, step: 0.1}),
  count: last => tone(last ? 1046 : 523, {type: 'square', dur: last ? 0.32 : 0.14, vol: 0.07, filter: 2400}),
  record: () => { notes([523, 659, 784, 1047], {type: 'square', dur: 0.18, vol: 0.06, step: 0.11, filter: 2600}); notes([1319, 1568], {type: 'triangle', at: 0.48, dur: 0.4, vol: 0.12, step: 0.12}); },
  // Kattenbus
  honk: () => { for (const at of [0, 0.17]) { tone(370, {type: 'square', at, dur: 0.12, vol: 0.06, filter: 1400}); tone(466, {type: 'square', at, dur: 0.12, vol: 0.05, filter: 1400}); } },
  vroom: () => tone(80, {type: 'sawtooth', dur: 0.45, vol: 0.13, to: 210, filter: 700, q: 2}),
  board: i => tone(520 + (i % 6) * 60, {type: 'sine', dur: 0.09, vol: 0.12, to: 900 + (i % 6) * 60}),
  full: () => { meow(0, 1.05); notes([784, 988, 1175], {type: 'triangle', at: 0.15, dur: 0.14, vol: 0.09, step: 0.06}); },
  combo: n => notes([660, 880, 1100].map(f => f * Math.pow(2, Math.min(n, 8) / 24)), {type: 'triangle', dur: 0.12, vol: 0.1, step: 0.05}),
  warn: () => tone(330, {type: 'square', dur: 0.18, vol: 0.05, to: 300, filter: 1200}),
  win: () => { notes([523, 659, 784, 1047, 784, 1047], {type: 'triangle', dur: 0.2, vol: 0.13, step: 0.1}); meow(0.65, 1.15); },
  lose: () => notes([392, 330, 262], {type: 'triangle', dur: 0.3, vol: 0.12, step: 0.16}),
  // Kattenhoeve
  harvest: () => { noise({dur: 0.12, vol: 0.14, freq: 2400, q: 1.5}); tone(500, {type: 'sine', at: 0.03, dur: 0.12, vol: 0.12, to: 1100}); },
  coin: () => { tone(988, {type: 'square', dur: 0.08, vol: 0.05, filter: 3500}); tone(1319, {type: 'square', at: 0.07, dur: 0.22, vol: 0.05, filter: 3500}); },
  sparkle: () => notes([1568, 2093, 2637], {type: 'sine', dur: 0.1, vol: 0.05, step: 0.04}),
  moo: () => tone(150, {type: 'sawtooth', dur: 0.7, vol: 0.12, to: 118, filter: 520, q: 3, vibrato: 5, attack: 0.08}),
  baa: () => tone(330, {type: 'sawtooth', dur: 0.45, vol: 0.1, to: 300, filter: 1400, q: 4, vibrato: 18, attack: 0.04}),
  cluck: () => { for (const at of [0, 0.09, 0.2]) noise({at, dur: 0.05, vol: 0.16, freq: 1300, q: 6}); },
  meow: (pitch = 1) => meow(0, pitch),
  levelUp: () => { notes([523, 659, 784, 1047, 1319, 1568], {type: 'triangle', dur: 0.22, vol: 0.12, step: 0.08}); meow(0.55, 1.2); }
};
