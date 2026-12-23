// Checks the music without a speaker: every bar is full, every melody fits its chord, every note has a recorded
// instrument close to its pitch, and both files with recordings are whole.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {chordOf, compile, hertz, songs} from '../songs.mjs';
import {unpitched, voices} from '../voices.mjs';

const rate = 32000, wrong = [], source = readFileSync(new URL('../sound.mjs', import.meta.url), 'utf8');
// A file with recordings: how long the list is, the list [name, pitch, bytes], the sounds.
function pack(file) {
  const data = readFileSync(new URL('../assets/' + file, import.meta.url)), size = data.readUInt32LE(0), list = JSON.parse(data.subarray(4, 4 + size)), found = new Map();
  let at = 4 + size;
  for (const [name, pitch, bytes] of list) {
    const head = data.subarray(at, at + 2);
    assert(bytes > 300 && (head.toString() === 'ID' || head[0] === 255 && (head[1] & 224) === 224), file + ': ' + name + ' is geen mp3');
    found.set(name, [...found.get(name) || [], pitch]);
    at += bytes;
  }
  assert.equal(at, data.length, file + ' is niet heel');
  return found;
}
const band = pack('muziek.bin'), sounds = pack('geluid.bin');
const stand = Object.fromEntries([.../stand = \{([^}]*)\}/.exec(source)[1].matchAll(/(\w+): '(\w+)'/g)].map(([, voice, other]) => [voice, other]));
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
  for (const step of compile(name).steps) for (const note of step) {
    const notes = band.get(note.voice);
    assert(notes, name + ': ' + note.voice + ' is niet opgenomen');
    assert(voices[stand[note.voice] || note.voice], name + ': ' + note.voice + ' heeft geen invaller');
    assert(Number.isFinite(note.pitch) && note.pitch >= 0 && note.pitch < 110, name + ': vreemde noot ' + JSON.stringify(note));
    if (notes.length > 1) assert(Math.min(...notes.map(pitch => Math.abs(pitch - note.pitch))) < 5.5, name + ': ' + note.voice + ' ' + note.pitch + ' ligt te ver van een opname');
  }
}
assert.deepEqual(wrong, [], 'Deze noten wringen met hun akkoord');

for (const voice of Object.keys(voices)) { const out = voices[voice](hertz(unpitched.has(voice) ? 60 : 72), rate), top = out.reduce((most, value) => Math.max(most, Math.abs(value)), 0); assert(top > .05 && top < 1.6 && out.every(Number.isFinite), voice + ' is te hard of te zacht: ' + top.toFixed(2)); }
// Every sound the game asks for exists.
const asked = new Set();
for (const file of ['sound.mjs', 'spellen/sfx.mjs', 'capy-sound.mjs', 'profile-stage.mjs', 'profile-case.mjs', 'profile-duel.mjs', 'verhaal/verhaal.mjs', 'verhaal/bazen.mjs', 'verhaal/strips.mjs']) for (const [, name] of readFileSync(new URL('../' + file, import.meta.url), 'utf8').matchAll(/(?:\bplay|\bloose|\bsound)\('(\w+)'/g)) asked.add(name);
for (const name of asked) assert(sounds.has(name), name + ' staat niet in geluid.bin');
console.log('Muziek: ' + Object.keys(songs).length + ' liedjes op ' + band.size + ' opgenomen instrumenten, elke noot past. ' + sounds.size + ' opgenomen geluiden.');
