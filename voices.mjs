// The instruments of Kattentuin: small and soft, of wood, strings and bells. Every note is worked out as a row of numbers,
// so there is nothing to download, and tools/test-music.mjs can listen along without a speaker.
const TAU = Math.PI * 2;
const noiseFrom = seed => () => { seed = (seed * 16807) % 2147483647; return seed / 1073741823.5 - 1; };
// Partials that each fade on their own: [times the pitch, how loud, how long].
const struck = (freq, rate, seconds, partials, knock = 0) => {
  const out = new Float32Array(Math.floor(rate * seconds)), random = noiseFrom(911), soft = Math.floor(rate * .0025);
  for (const [times, loud, fade] of partials) {
    if (freq * times > rate * .45) continue;
    const step = TAU * freq * times / rate, lose = Math.exp(-1 / (fade * rate));
    let level = loud;
    for (let i = 0; i < out.length; i++) { out[i] += Math.sin(step * i) * level; level *= lose; }
  }
  if (knock) { let low = 0; for (let i = 0; i < rate * .012; i++) { low += (random() - low) * .22; out[i] += low * knock * (1 - i / (rate * .012)); } }
  for (let i = 0; i < soft; i++) out[i] *= i / soft;
  return ending(out, rate);
};
const ending = (out, rate, time = .02) => { const n = Math.min(out.length, Math.floor(rate * time)); for (let i = 0; i < n; i++) out[out.length - 1 - i] *= i / n; return out; };
// A string that is plucked: a burst of noise that goes round and round and gets softer (Karplus and Strong).
const string = (freq, rate, seconds, {bright = .5, hold = .996, body = 0} = {}) => {
  const out = new Float32Array(Math.floor(rate * seconds)), exact = rate / freq - .5, long = Math.floor(exact), part = exact - long, line = new Float32Array(long + 2), random = noiseFrom(4321);
  let low = 0;
  for (let i = 0; i < line.length; i++) { low += (random() - low) * bright; line[i] = low; }
  const mean = line.reduce((a, b) => a + b, 0) / line.length;
  for (let i = 0; i < line.length; i++) line[i] -= mean;
  let at = 0, before = 0, box = 0;
  for (let i = 0; i < out.length; i++) {
    const next = (at + 1) % line.length, now = line[at] * (1 - part) + line[next] * part, value = (now + before) * .5 * hold;
    before = now;
    line[at] = value;
    at = next;
    box += (now - box) * .3;
    out[i] = (now * (1 - body) + box * body) * 1.7;
  }
  const soft = Math.floor(rate * .003);
  for (let i = 0; i < soft; i++) out[i] *= i / soft;
  return ending(out, rate, .12);
};
// A held note: a few overtones with a slow start, a little breath and a gentle vibrato.
const blown = (freq, rate, seconds, tones, {rise = .06, breath = 0, wave = 4.6, deep = .0035} = {}) => {
  const out = new Float32Array(Math.floor(rate * seconds)), random = noiseFrom(77);
  let phase = 0, air = 0;
  for (let i = 0; i < out.length; i++) {
    const t = i / rate, late = Math.min(1, Math.max(0, (t - .18) / .35));
    phase += TAU * freq * (1 + Math.sin(TAU * wave * t) * deep * late) / rate;
    let value = 0;
    for (const [times, loud] of tones) if (freq * times < rate * .45) value += Math.sin(phase * times) * loud;
    air += (random() - air) * .12;
    out[i] = (value + air * breath) * (1 - Math.exp(-t / rise * 2.4));
  }
  return ending(out, rate, .05);
};
const hush = (rate, seconds, {low = 0, high = 1, fade = .05, rise = .002, seed = 5}) => {
  const out = new Float32Array(Math.floor(rate * seconds)), random = noiseFrom(seed);
  let a = 0, b = 0;
  for (let i = 0; i < out.length; i++) { const t = i / rate, r = random(); a += (r - a) * high; b += (a - b) * low; out[i] = (a - b) * Math.min(1, t / rise) * Math.exp(-t / fade); }
  return ending(out, rate);
};
const slide = (rate, seconds, from, to, fade, {bend = .25, second = 0} = {}) => {
  const out = new Float32Array(Math.floor(rate * seconds));
  let phase = 0;
  for (let i = 0; i < out.length; i++) {
    const t = i / rate, freq = to + (from - to) * Math.exp(-t / (seconds * bend));
    phase += TAU * freq / rate;
    out[i] = (Math.sin(phase) + Math.sin(phase * 2) * second) * Math.min(1, t / .003) * Math.exp(-t / fade);
  }
  return ending(out, rate);
};
// A cat, but a small and friendly one. Two mouth sounds slide from "mi" to "auw" over a soft voice.
const mew = (rate, pitch, {seconds = .34, curve = [1, 1.32, .86], open = .5} = {}) => {
  const out = new Float32Array(Math.floor(rate * seconds)), random = noiseFrom(31);
  let phase = 0;
  const bands = [0, 1].map(() => ({x1: 0, x2: 0, y1: 0, y2: 0}));
  for (let i = 0; i < out.length; i++) {
    const p = i / out.length, up = p < .34 ? p / .34 : 1 - (p - .34) / .66, freq = pitch * (p < .34 ? curve[0] + (curve[1] - curve[0]) * Math.sin(up * Math.PI / 2) : curve[2] + (curve[1] - curve[2]) * up ** .8);
    phase += freq / rate; phase %= 1;
    // A rounded sawtooth: strong enough for the mouth to shape, without the buzz.
    let voice = 0;
    for (let k = 1; k < 13 && freq * k < 7000; k++) voice += Math.sin(TAU * phase * k) / k ** 1.25;
    voice += random() * .05;
    const mouth = Math.sin(Math.min(1, p / open) * Math.PI / 2), spots = [[420 + 480 * mouth, 5, 1], [2350 - 1050 * mouth, 7, .5]];
    let sound = 0;
    spots.forEach(([center, q, loud], b) => {
      const w = TAU * center / rate, alpha = Math.sin(w) / (2 * q), a0 = 1 + alpha, s = bands[b];
      const y = (alpha * voice - alpha * s.x2 + 2 * Math.cos(w) * s.y1 - (1 - alpha) * s.y2) / a0;
      s.x2 = s.x1; s.x1 = voice; s.y2 = s.y1; s.y1 = y;
      sound += y * loud;
    });
    out[i] = (sound * .9 + voice * .1) * Math.min(1, p / .1) * Math.min(1, (1 - p) / .3) ** 1.2;
  }
  return out;
};

export const voices = {
  // For tunes. Each gets the pitch and the sample rate.
  kalimba: (f, r) => struck(f, r, 1.5, [[1, .62, .42], [2.01, .1, .2], [5.42, .07, .05], [8.9, .025, .02]], .5),
  wood: (f, r) => struck(f, r, .8, [[1, .68, .17], [3.93, .15, .05], [9.4, .035, .015]], .55),
  box: (f, r) => struck(f, r, 2, [[1, .42, .7], [2, .12, .45], [3.01, .1, .24], [6.3, .05, .07]], .18),
  bell: (f, r) => struck(f, r, 2.2, [[1, .4, .8], [2.76, .12, .34], [5.4, .05, .12]], .1),
  guitar: (f, r) => string(f, r, 2, {bright: .3, hold: .9965, body: .55}),
  pizz: (f, r) => string(f, r, .5, {bright: .34, hold: .972, body: .5}),
  bass: (f, r) => struck(f, r, 1.1, [[1, .46, .38], [2, .32, .26], [3, .15, .14], [4, .06, .08]], .2),
  flute: (f, r) => blown(f, r, 3, [[1, .42], [2, .07], [3, .03]], {rise: .09, breath: .16}),
  reed: (f, r) => blown(f, r, 2.2, [[1, .34], [2, .05], [3, .14], [5, .05], [7, .015]], {rise: .035, breath: .05, deep: .003}),
  pad: (f, r) => blown(f, r, 5, [[1, .22], [1.004, .2], [2, .06], [3, .02]], {rise: .9, deep: .001}),
  // For the beat.
  kick: (f, r) => slide(r, .24, 130, 58, .07, {bend: .12, second: .25}),
  drum: (f, r) => slide(r, .5, 112, 74, .15, {bend: .2, second: .3}),
  brush: (f, r) => hush(r, .2, {low: .12, high: .55, fade: .055, rise: .006}),
  hat: (f, r) => hush(r, .06, {low: .62, high: 1, fade: .014}),
  shaker: (f, r) => hush(r, .1, {low: .45, high: .9, fade: .028, rise: .014}),
  block: (f, r) => struck(880, r, .1, [[1, .5, .02], [1.52, .3, .014]], .4),
  // Loose sounds.
  bubble: (f, r) => slide(r, .13, f, f * 2.1, .045, {bend: .6}),
  boink: (f, r) => slide(r, .3, f, f * .52, .1, {bend: .28, second: .1}),
  thud: (f, r) => slide(r, .22, 150, 62, .06, {bend: .16}),
  mew: (f, r) => mew(r, f), chirp: (f, r) => mew(r, f * 1.25, {seconds: .17, curve: [.9, 1.3, 1.22], open: .8}), purr: (f, r) => {
    const out = hush(r, .7, {low: .012, high: .07, fade: 9, rise: .1, seed: 12});
    for (let i = 0; i < out.length; i++) out[i] *= 3.4 * (.45 + .55 * Math.max(0, Math.sin(TAU * 24 * i / r))) * Math.sin(Math.PI * i / out.length);
    return out;
  },
  whoosh: (f, r) => { const out = hush(r, .4, {low: .05, high: .3, fade: 9, seed: 8}); for (let i = 0; i < out.length; i++) out[i] *= Math.sin(Math.PI * i / out.length) ** 2 * .9; return out; },
  bird: (f, r) => { const out = new Float32Array(Math.floor(r * .42)); let phase = 0; for (let i = 0; i < out.length; i++) { const t = i / r, k = (t * 7.5) % 1, on = t < .4 ? Math.sin(Math.PI * k) ** 2 : 0; phase += TAU * f * (1 + .22 * Math.sin(k * 5) + .05 * Math.floor(t * 7.5)) / r; out[i] = Math.sin(phase) * on * .3; } return ending(out, r); }
};
// Which voices sound the same whatever pitch you ask for.
export const unpitched = new Set(['kick', 'drum', 'brush', 'hat', 'shaker', 'block', 'thud', 'purr', 'whoosh']);
