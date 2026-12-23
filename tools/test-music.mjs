// Listens to the music without a speaker: every bar is full, every melody fits its chord, no voice is louder than the
// others, and nothing clips. With a folder behind it, it also writes every song as a wav file.
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {chordOf, compile, hertz, songs} from '../songs.mjs';
import {unpitched, voices} from '../voices.mjs';

const rate = 32000, folder = process.argv[2], wrong = [];
for (const [name, song] of Object.entries(songs)) {
  const size = song.beats * 4;
  for (const [part, [chords, tune]] of Object.entries(song.parts)) {
    assert.equal(chords.length, tune.length, name + ' ' + part + ': evenveel akkoorden als maten');
    tune.forEach((bar, i) => {
      assert.equal(bar.reduce((sum, [, long]) => sum + long, 0), size, name + ' ' + part + ' maat ' + (i + 1) + ' is niet vol');
      const chord = chordOf(chords[i]), tones = chord.tones.map(tone => (tone + 120) % 12);
      let at = 0;
      for (const [pitch, long] of bar) {
        // Long notes and notes on a strong beat may not rub against the chord.
        if (pitch !== null && (long >= 4 || at % 8 === 0) && !tones.includes(pitch % 12) && tones.some(tone => [1, 11].includes((pitch - tone + 120) % 12))) wrong.push(name + ' ' + part + (i + 1) + ' ' + chords[i] + ' noot ' + pitch % 12);
        at += long;
      }
    });
  }
  for (const step of compile(name).steps) for (const note of step) assert(voices[note.voice] && Number.isFinite(note.pitch) && note.pitch >= 0 && note.pitch < 110, name + ': vreemde noot ' + JSON.stringify(note));
}
assert.deepEqual(wrong, [], 'Deze noten wringen met hun akkoord');

const cache = new Map();
const sound = (voice, pitch) => { const key = voice + (unpitched.has(voice) ? '' : pitch); if (!cache.has(key)) cache.set(key, voices[voice](hertz(pitch), rate)); return cache.get(key); };
for (const voice of Object.keys(voices)) { const out = sound(voice, 72), top = out.reduce((most, value) => Math.max(most, Math.abs(value)), 0); assert(top > .05 && top < 1.6 && out.every(Number.isFinite), voice + ' is te hard of te zacht: ' + top.toFixed(2)); }

export function mix(name, seconds, {tempo = 1, layers = []} = {}) {
  const {steps, bpm, swing, loud} = compile(name), out = [0, 1].map(() => new Float32Array(rate * seconds)), step = 60 / bpm / 4 / tempo;
  for (let i = 0; ; i++) {
    const start = (i + (i % 4 === 2 ? (swing - .5) * 4 : 0)) * step;
    if (start >= seconds) break;
    for (const {voice, pitch, long, vol, pan, layer} of steps[i % steps.length]) {
      if (layer && !layers.includes(layer)) continue;
      const data = sound(voice, pitch), begin = Math.floor(start * rate), hold = long * step, sides = [Math.cos((pan + 1) * Math.PI / 4), Math.sin((pan + 1) * Math.PI / 4)];
      for (let k = 0; k < data.length && begin + k < out[0].length; k++) { const t = k / rate, value = data[k] * vol * loud * (t < hold ? 1 : Math.exp(-(t - hold) / .09)); if (t > hold + .5) break; out[0][begin + k] += value * sides[0]; out[1][begin + k] += value * sides[1]; }
    }
  }
  return out;
}
const lines = [];
for (const name of Object.keys(songs)) {
  const out = mix(name, 24), all = [...out[0]].map((value, i) => (value + out[1][i]) / 2), power = Math.sqrt(all.reduce((sum, value) => sum + value * value, 0) / all.length), top = Math.max(...out.map(side => side.reduce((most, value) => Math.max(most, Math.abs(value)), 0)));
  lines.push(name + ' ' + (20 * Math.log10(power)).toFixed(1) + ' dB, top ' + top.toFixed(2));
  assert(top < 1.6, name + ' wordt te hard: ' + top.toFixed(2));
  if (folder) {
    const long = mix(name, 44), data = Buffer.alloc(44 + long[0].length * 4);
    data.write('RIFF', 0); data.writeUInt32LE(data.length - 8, 4); data.write('WAVEfmt ', 8); data.writeUInt32LE(16, 16); data.writeUInt16LE(1, 20); data.writeUInt16LE(2, 22); data.writeUInt32LE(rate, 24); data.writeUInt32LE(rate * 4, 28); data.writeUInt16LE(4, 32); data.writeUInt16LE(16, 34); data.write('data', 36); data.writeUInt32LE(data.length - 44, 40);
    for (let i = 0; i < long[0].length; i++) for (const side of [0, 1]) data.writeInt16LE(Math.max(-1, Math.min(1, Math.tanh(long[side][i] * .8))) * 32000, 44 + i * 4 + side * 2);
    writeFileSync(folder + '/' + name + '.wav', data);
  }
}
console.log('Muziek: ' + Object.keys(songs).length + ' liedjes, elke noot past. ' + lines.join('; '));
