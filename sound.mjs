// All sound of Kattentuin goes through here: one volume for the music and one for the sounds, a little room around
// everything, and nothing that is ever loud. A phone only allows sound after the first tap, so everything waits for that.
//
//   play('meow', {vol: .8})            a recorded sound (assets/geluid.bin); false as long as it is not there yet
//   hit('kalimba', 72, {vol: .3})      one note or sound (voices.mjs)
//   music.start('hoeve')               the song of this page (songs.mjs); music.tempo(1.2), music.layer('combo', true)
//   levels.music, levels.sound         from 0 to 1, kept between visits
import {unpitched, voices} from './voices.mjs';
import {compile, hertz, songs} from './songs.mjs';

const root = new URL('./', import.meta.url), prefix = 'kattentuin.v1.' + root.pathname + '.', rate = 32000;
const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(prefix + key)) ?? fallback; } catch { return fallback; } };
const write = (key, value) => { try { localStorage.setItem(prefix + key, JSON.stringify(value)); } catch {} };
// Whoever had the sound off keeps it off, and gets no music either.
const silent = read('sound-enabled', true) === false;
const volume = {sound: read('sound-level', silent ? 0 : .8), music: read('music-level', silent ? 0 : .4)};
const strength = (level, name) => name === 'music' ? level ** 1.2 * 1.35 : level ** 1.5;

let audio = null, out = null, soundBus = null, musicBus = null, room = null;
export const levels = {
  get sound() { return volume.sound; }, get music() { return volume.music; },
  set sound(value) { volume.sound = value; write('sound-level', value); write('sound-enabled', value > 0); if (audio) soundBus.gain.setTargetAtTime(strength(value), audio.currentTime, .03); },
  set music(value) { const was = volume.music; volume.music = value; write('music-level', value); if (audio) musicBus.gain.setTargetAtTime(strength(value, 'music'), audio.currentTime, .06); if (!was && value) player.wake(); if (!value) player.rest(); }
};
export const soundOn = () => volume.sound > 0;

function build() {
  const Context = window.AudioContext || window.webkitAudioContext;
  if (!Context) return;
  // Someone who already listens to something keeps hearing it, and the silent switch of the phone counts.
  try { if (navigator.audioSession) navigator.audioSession.type = 'ambient'; } catch {}
  audio = new Context({latencyHint: 'interactive'});
  out = audio.createDynamicsCompressor();
  Object.entries({threshold: -14, knee: 16, ratio: 5, attack: .004, release: .18}).forEach(([name, value]) => { out[name].value = value; });
  const warm = audio.createBiquadFilter();
  warm.type = 'highshelf'; warm.frequency.value = 3800; warm.gain.value = -5;
  warm.connect(out).connect(audio.destination);
  // The room: a second of soft echo.
  const long = Math.floor(audio.sampleRate * 1.1), echo = audio.createBuffer(2, long, audio.sampleRate);
  for (const side of [0, 1]) { const data = echo.getChannelData(side); let low = 0; for (let i = 0; i < long; i++) { low += (Math.random() * 2 - 1 - low) * .32; data[i] = low * (1 - i / long) ** 3.2; } }
  room = audio.createConvolver();
  room.buffer = echo;
  const wet = audio.createGain();
  wet.gain.value = .5;
  room.connect(wet).connect(warm);
  [soundBus, musicBus] = [['sound', .2], ['music', .3]].map(([name, far]) => {
    const bus = audio.createGain(), send = audio.createGain();
    bus.gain.value = strength(volume[name], name);
    send.gain.value = far;
    bus.connect(warm);
    bus.connect(send).connect(room);
    return bus;
  });
}
// Called by a tap. Gives the audio back once it runs.
function wake() {
  if (!volume.sound && !volume.music) return null;
  try {
    if (!audio) build();
    if (audio && audio.state !== 'running' && !document.hidden) audio.resume().catch(() => {});
  } catch { return null; }
  return audio;
}
if (typeof window !== 'undefined') {
  for (const type of ['pointerdown', 'pointerup', 'touchend', 'keydown']) addEventListener(type, () => { if (wake()) player.wake(); }, {capture: true, passive: true});
  // In your pocket it is quiet.
  document.addEventListener('visibilitychange', () => { if (!audio) return; if (document.hidden) audio.suspend().catch(() => {}); else { audio.resume().catch(() => {}); player.wake(); } });
  addEventListener('pagehide', () => { audio?.suspend().catch(() => {}); });
}

// ---------- Notes ----------
const store = new Map();
// A note is worked out once for every three half tones; the ones in between are played a touch faster or slower.
function sample(voice, pitch) {
  const free = unpitched.has(voice), near = free ? 60 : Math.round(pitch / 3) * 3, key = voice + near;
  let buffer = store.get(key);
  if (!buffer) {
    const data = voices[voice](hertz(near), rate);
    buffer = audio.createBuffer(1, data.length, rate);
    buffer.getChannelData(0).set(data);
    store.set(key, buffer);
  }
  return [buffer, free ? 1 : 2 ** ((pitch - near) / 12)];
}
function start(bus, buffer, rate, {when, vol = .3, long = 0, pan = 0, from = 0}) {
  const source = audio.createBufferSource(), gain = audio.createGain();
  source.buffer = buffer;
  source.playbackRate.value = rate;
  gain.gain.setValueAtTime(vol, when);
  if (long) gain.gain.setTargetAtTime(0, when + long, Math.min(.075, long * .6));
  source.connect(gain);
  if (pan && audio.createStereoPanner) { const side = audio.createStereoPanner(); side.pan.value = pan; gain.connect(side).connect(bus); } else gain.connect(bus);
  source.start(when, from);
  if (long) source.stop(when + long + .5);
}
// The music plays on recorded instruments; one that did not load gets its place taken by one from voices.mjs.
const band = new Map(), stand = {piano: 'kalimba', vibes: 'box', harp: 'guitar', glock: 'box', marimba: 'wood', violin: 'pizz', cello: 'pizz', strings: 'pad', clar: 'flute', fagot: 'bass', cajon: 'brush', snare: 'brush', conga: 'drum', frame: 'drum', tamb: 'shaker', tri: 'hat'};
function recordedOr(voice, pitch) {
  const notes = band.get(voice);
  if (!notes) return [...sample(stand[voice] || voice, pitch), 0];
  let best = notes[0];
  for (const note of notes) if (Math.abs(note.pitch - pitch) < Math.abs(best.pitch - pitch)) best = note;
  return [best.buffer, notes.length > 1 ? 2 ** ((pitch - best.pitch) / 12) : 1, best.from];
}
function synth(bus, voice, pitch, options) {
  const [buffer, tune] = sample(voice, pitch);
  start(bus, buffer, tune * (options.speed || 1), options);
}
function sound(bus, voice, pitch, options) {
  const [buffer, tune, from] = recordedOr(voice, pitch);
  start(bus, buffer, tune * (options.speed || 1), {...options, from});
}

// ---------- Recorded sounds ----------
// They come in one file: how long the list is, the list [name, its pitch, bytes], and then every sound as an mp3. The
// sounds (geluid.bin) are read before the first tap, the instruments of a song (muziek.bin) when it is about to play.
// Until then, or without the file, the instruments of voices.mjs play instead.
const files = new Map();
const open = file => {
  if (!files.has(file)) files.set(file, fetch(new URL(file, root)).then(answer => { if (!answer.ok) throw Error(file); return answer.arrayBuffer(); }).catch(error => { files.delete(file); throw error; }));
  return files.get(file);
};
async function unpack(file, wants, found) {
  const Offline = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  if (!Offline) return;
  const data = await open(file), size = new DataView(data).getUint32(0, true);
  const list = JSON.parse(new TextDecoder().decode(new Uint8Array(data, 4, size))), reader = new Offline(1, 1, 44100);
  let at = 4 + size;
  for (const [name, pitch, bytes] of list) {
    const begin = at;
    at += bytes;
    if (!wants(name)) continue;
    const part = data.slice(begin, at);
    try {
      const buffer = await new Promise((done, fail) => reader.decodeAudioData(part, done, fail)), wave = buffer.getChannelData(0);
      // Some phones put a little silence in front of an mp3, and then every tap would sound late.
      let quiet = 0;
      while (quiet < wave.length && Math.abs(wave[quiet]) < .003) quiet++;
      found(name, {buffer, pitch, from: Math.max(0, quiet - 40) / buffer.sampleRate});
    } catch {}
  }
}
const recorded = new Map();
// The page itself goes first.
if (typeof window !== 'undefined') { const load = () => unpack('./assets/geluid.bin', () => true, (name, one) => recorded.set(name, one)).then(() => files.delete('./assets/geluid.bin')).catch(() => {}); if (document.readyState === 'complete') load(); else addEventListener('load', load, {once: true}); }
async function gather(voices) {
  const missing = new Set([...voices].filter(voice => !band.has(voice))), fresh = new Map();
  if (!missing.size) return;
  await unpack('./assets/muziek.bin', name => missing.has(name), (name, one) => fresh.set(name, [...fresh.get(name) || [], one]));
  for (const [name, notes] of fresh) band.set(name, notes);
}
// The songs are in different keys; a recorded tune moves along with them.
const tuned = () => (music.key - 60 + 6) % 12 - 6;
// pitch: half tones up or down. long: stop after so many seconds. song: a little tune, so in the key of the music.
export function play(name, {at = 0, vol = 1, pitch = 0, long = 0, pan = 0, song = false} = {}) {
  const found = recorded.get(name);
  if (!found) return false;
  if (!volume.sound || !wake() || audio.state === 'suspended' && document.hidden) return true;
  try {
    const {buffer, from} = found, rate = 2 ** ((pitch + (song ? tuned() : 0)) / 12);
    start(soundBus, buffer, rate, {when: audio.currentTime + at + .003, vol, long, pan, from});
  } catch {}
  return true;
}
// Which recorded sound takes the place of an instrument: [name, its own pitch, how much louder, how far it follows the pitch, stop after].
const instead = {
  kalimba: ['marimba', 72, 2.8, 1], wood: ['marimba', 72, 2.2, 1, .07], box: ['glock', 91, 2.4, 1], bell: ['glock', 91, 2.4, 1], bubble: ['pop', 62, 2.6, 1],
  boink: ['miss', 54, 2.4, 1], mew: ['meow', 69, 2.8, .5], chirp: ['trill', 69, 3, .5], thud: ['thud', 60, 4, 0], block: ['click', 60, 3, 0],
  whoosh: ['whoosh', 60, 2.6, 0], purr: ['purr', 60, 2.2, 0], shaker: ['flap', 60, 2.6, 0, .08], brush: ['slide', 60, 1.8, 0, .2]
};

// pitch: a number like on a piano (60 is the middle C). at: seconds from now.
export function hit(voice, pitch = 60, {at = 0, vol = .3, long = 0, pan = 0, speed = 1} = {}) {
  if (!volume.sound || !wake() || audio.state === 'suspended' && document.hidden) return;
  // A low bell is a gong.
  const [name, own, loud, follow, stop] = voice === 'bell' && pitch < 60 ? ['gong', 61, 2, 1] : instead[voice] || [];
  if (name && play(name, {at, vol: vol * loud, pan, long: long || stop, pitch: (pitch - own) * follow + 12 * Math.log2(speed)})) return;
  // The record player of the capybara house plays along with the band of that page.
  const real = {guitar: 'harp', bass: 'bass', flute: 'flute'}[voice];
  try { if (real && band.has(real)) sound(soundBus, real, pitch, {when: audio.currentTime + at + .003, vol: vol * 1.2, long, pan, speed}); else synth(soundBus, voice, pitch, {when: audio.currentTime + at + .003, vol, long, pan, speed}); } catch {}
}
export const pitchFrom = freq => 69 + 12 * Math.log2(freq / 440);
// For the odd sound that no instrument has: a wave that slides, always rounded off.
export function tone(freq, {type = 'sine', at = 0, dur = .14, vol = .18, to = null, attack = .012, filter = 0, q = 1, vibrato = 0} = {}) {
  if (!volume.sound || !wake()) return;
  const start = audio.currentTime + at, wave = audio.createOscillator(), gain = audio.createGain(), round = audio.createBiquadFilter();
  wave.type = type === 'square' ? 'triangle' : type;
  wave.frequency.setValueAtTime(freq, start);
  if (to) wave.frequency.exponentialRampToValueAtTime(to, start + dur);
  gain.gain.setValueAtTime(.0001, start);
  gain.gain.exponentialRampToValueAtTime(vol * .9, start + Math.max(.01, attack));
  gain.gain.exponentialRampToValueAtTime(.0001, start + dur + .04);
  round.type = 'lowpass'; round.frequency.value = Math.min(filter || 3200, 3200); round.Q.value = Math.min(q, 3);
  if (vibrato) { const slow = audio.createOscillator(), deep = audio.createGain(); slow.frequency.value = vibrato; deep.gain.value = freq * .03; slow.connect(deep).connect(wave.frequency); slow.start(start); slow.stop(start + dur + .06); }
  wave.connect(round).connect(gain).connect(soundBus);
  wave.start(start); wave.stop(start + dur + .06);
}
let hiss = null;
export function noise({at = 0, dur = .2, vol = .2, freq = 1200, to = null, type = 'bandpass', q = .8} = {}) {
  if (!volume.sound || !wake()) return;
  if (!hiss) { hiss = audio.createBuffer(1, rate, rate); const data = hiss.getChannelData(0); for (let i = 0; i < rate; i++) data[i] = Math.random() * 2 - 1; }
  const start = audio.currentTime + at, source = audio.createBufferSource(), filter = audio.createBiquadFilter(), gain = audio.createGain();
  source.buffer = hiss; source.loop = true;
  filter.type = type; filter.Q.value = Math.min(q, 2);
  filter.frequency.setValueAtTime(Math.min(freq, 5200), start);
  if (to) filter.frequency.exponentialRampToValueAtTime(Math.min(to, 5200), start + dur);
  gain.gain.setValueAtTime(.0001, start);
  gain.gain.exponentialRampToValueAtTime(vol * .7, start + Math.min(.03, dur * .3));
  gain.gain.exponentialRampToValueAtTime(.0001, start + dur);
  source.connect(filter).connect(gain).connect(soundBus);
  source.start(start, Math.random() * .5); source.stop(start + dur + .02);
}
// Far away and low: a crack that rolls on. Never loud.
export function thunder(vol = 1) {
  noise({dur: .45, vol: .1 * vol, freq: 520, to: 130, type: 'lowpass'});
  noise({at: .1, dur: 2.3, vol: .3 * vol, freq: 170, to: 48, type: 'lowpass'});
  noise({at: .85, dur: 1.9, vol: .17 * vol, freq: 120, to: 42, type: 'lowpass'});
}

// ---------- Music ----------
const layers = new Set();
let wanted = null, playing = null, pace = 1, timer = 0;
const player = {
  // Gets the instruments first, and works out what is missing a few notes at a time, so nothing stutters. Then it begins.
  wake() {
    if (!audio || !wanted || !volume.music || playing?.name === wanted || document.hidden) return;
    const name = wanted, {steps} = compile(name), need = new Map();
    for (const step of steps) for (const note of step) need.set(note.voice + Math.round(note.pitch / 3), note);
    const first = [], fade = audio.createGain();
    player.rest();
    fade.gain.value = 0;
    fade.connect(musicBus);
    const me = playing = {name, steps, fade, at: 0, next: 0, ready: false};
    const prepare = () => {
      if (playing !== me) return;
      const until = performance.now() + 7;
      while (first.length && performance.now() < until) { const note = first.pop(); sample(stand[note.voice] || note.voice, note.pitch); }
      if (first.length) return setTimeout(prepare, 12);
      me.ready = true;
      me.next = audio.currentTime + .15;
      fade.gain.setTargetAtTime(1, audio.currentTime + .1, .5);
      clearInterval(timer);
      timer = setInterval(tick, 60);
    };
    const begin = () => { first.push(...[...need.values()].filter(note => !band.has(note.voice))); prepare(); };
    gather(new Set([...need.values()].map(note => note.voice))).then(begin, begin);
  },
  rest(time = .35) {
    if (!playing) return;
    const {fade} = playing;
    playing = null;
    clearInterval(timer);
    fade.gain.cancelScheduledValues(audio.currentTime);
    fade.gain.setTargetAtTime(0, audio.currentTime, time / 3);
    setTimeout(() => fade.disconnect(), time * 1000 + 700);
  }
};
function tick() {
  if (!playing?.ready || audio.state !== 'running') return;
  const {name, steps, fade} = playing, {bpm, swing, loud} = compile(name), now = audio.currentTime;
  // After a pause it goes on from here instead of catching up.
  if (playing.next < now - .1) playing.next = now + .05;
  while (playing.next < now + .22) {
    const step = 60 / bpm / 4 / pace, {at} = playing, start = playing.next + (at % 4 === 2 ? (swing - .5) * 4 * step : 0);
    for (const note of steps[at % steps.length]) {
      if (note.layer && !layers.has(note.layer)) continue;
      // Nobody plays every note equally hard.
      sound(fade, note.voice, note.pitch, {when: Math.max(now, start + Math.random() * .006), vol: note.vol * loud * (.93 + Math.random() * .1), long: note.long * step, pan: note.pan});
    }
    playing.at = at + 1;
    playing.next += step;
  }
}
export const music = {
  get name() { return wanted; },
  // The key of the song, so the sounds can sing along: a pitch between 60 and 71.
  get key() { return wanted ? 60 + ({tuin: 7, hoeve: 2, renner: 0, blokken: 5, bus: 10, post: 0, capi: 3, jaar: 5, verhaal: 7, baas: 3}[wanted] ?? 0) : 60; },
  start(name) { if (!songs[name] || wanted === name) return; wanted = name; pace = 1; layers.clear(); player.wake(); },
  stop(time = .8) { wanted = null; player.rest(time); },
  tempo(value) { pace = Math.max(.6, Math.min(1.7, value)); },
  layer(name, on = true) { if (on) layers.add(name); else layers.delete(name); },
  // A step back for something that wants to be heard.
  duck(seconds = 1.2) {
    if (!audio || !volume.music) return;
    const now = audio.currentTime, full = strength(volume.music, 'music');
    musicBus.gain.cancelScheduledValues(now);
    musicBus.gain.setTargetAtTime(full * .4, now, .05);
    musicBus.gain.setTargetAtTime(full, now + seconds, .4);
  }
};
// The note on the ladder of the song: 0 is the lowest, five steps are an octave. They always sound good together.
export const ladder = step => music.key + [0, 2, 4, 7, 9][((step % 5) + 5) % 5] + 12 * Math.floor(step / 5);
