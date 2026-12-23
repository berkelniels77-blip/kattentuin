// The music: one song for every game, written out as notes. Only notes and rules here; sound.mjs plays them with the
// instruments of voices.mjs, and tools/test-music.mjs checks that every melody fits its chords.
//
// A tune is one line per bar: note/length, with the length in steps (four steps are one beat). "-" is a rest.
const STEPS = {c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11};
export const pitchOf = name => { const [, letter, sharp, octave] = /^([a-g])([#b]?)(\d)$/.exec(name); return STEPS[letter] + (sharp === '#' ? 1 : sharp === 'b' ? -1 : 0) + (Number(octave) + 1) * 12; };
export const hertz = pitch => 440 * 2 ** ((pitch - 69) / 12);
const KINDS = {'': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11], 6: [0, 4, 7, 9], dim: [0, 3, 6], sus: [0, 5, 7], add9: [0, 4, 7, 14]};
export function chordOf(name) {
  const [, letter, sharp, kind, , low] = /^([A-G])([#b]?)(maj7|m7|dim|sus|add9|m|7|6|)(\/([A-G][#b]?))?$/.exec(name), root = STEPS[letter.toLowerCase()] + (sharp === '#' ? 1 : sharp === 'b' ? -1 : 0);
  return {root: (root + 12) % 12, tones: KINDS[kind].map(step => root + step), low: low ? (pitchOf(low.toLowerCase() + '1') % 12) : (root + 12) % 12};
}
const bars = text => text.trim().split('\n').map(line => line.trim().split(/\s+/).map(word => { const [name, long] = word.split('/'); return [name === '-' ? null : pitchOf(name), Number(long)]; }));
const chords = text => text.trim().split(/\s+/);

// parts: the pieces of the song, each with its chords and its tune. order: how they follow each other; a part with a
// star has no tune, so there is some rest for the ears. band(bar): who plays what in one bar, around the chord.
export const songs = {
  // Home and the puzzles: slow, warm, and enough air to think.
  tuin: {bpm: 80, beats: 4, swing: .56, loud: .85, lead: ['kalimba', 'box'], leadVol: .5,
    parts: {
      a: [chords('G Em7 Cmaj7 D G Em7 Am7 D7'), bars(`d5/4 b4/2 d5/2 e5/4 d5/4
        b4/8 g4/4 a4/4
        b4/4 c5/2 b4/2 a4/4 g4/4
        a4/12 -/4
        d5/4 b4/2 d5/2 g5/4 d5/4
        e5/8 d5/4 b4/4
        c5/4 b4/2 a4/2 c5/4 e5/4
        a4/12 -/4`)],
      b: [chords('Cmaj7 Bm7 Am7 G Cmaj7 Bm7 Am7 D7'), bars(`e5/6 d5/2 c5/4 e5/4
        d5/12 b4/4
        c5/6 b4/2 a4/4 c5/4
        b4/12 d5/4
        e5/6 f#5/2 g5/4 e5/4
        f#5/8 d5/8
        c5/4 d5/4 e5/4 c5/4
        d5/8 f#4/4 a4/4`)]
    }, order: ['a', 'a*', 'b', 'a', 'b*', 'a*'],
    band: ({chord, low, up, play}) => {
      play('bass', low, 0, 6, .5); play('bass', low + 7, 10, 5, .3);
      for (const [at, tone] of [[0, 0], [2, 1], [4, 2], [6, 1], [8, 3], [10, 2], [12, 1], [14, 2]]) play('guitar', up(tone), at, 6, at % 8 ? .26 : .34, at % 4 ? .35 : -.35);
      for (const at of [2, 6, 10, 14]) play('shaker', 0, at, 1, at % 8 === 6 ? .16 : .1, .2);
    }},
  // The farm: a guitar in the morning sun. Always the same pace.
  hoeve: {bpm: 72, beats: 3, loud: 1.02, lead: ['flute', 'kalimba'], leadVol: .3,
    parts: {
      a: [chords('D D G D Bm G A A'), bars(`f#5/8 e5/4
        d5/12
        b4/4 d5/4 g5/4
        f#5/12
        f#5/8 d5/4
        b4/4 d5/4 e5/4
        c#5/12
        -/12`)],
      b: [chords('G D/F# Em D G A D D'), bars(`g5/8 d5/4
        f#5/4 e5/4 d5/4
        e5/8 g5/4
        f#5/12
        b4/4 d5/4 g5/4
        e5/4 c#5/4 e5/4
        d5/12
        -/12`)]
    }, order: ['a*', 'a', 'b*', 'b', 'a', 'a*'],
    band: ({low, up, play, bar, chance}) => {
      for (const [at, tone] of [[0, -1], [2, 1], [4, 2], [6, 3], [8, 2], [10, 1]]) play('guitar', tone < 0 ? low + 12 : up(tone), at, 10, tone < 0 ? .42 : .27, at % 4 ? .3 : -.25);
      play('bass', low, 0, 10, .3);
      if (bar % 2 === 0) for (const tone of [0, 1, 2]) play('pad', up(tone) - 12, 0, 24, .1);
      if (chance(3) < .3) play('bird', 84 + Math.floor(chance(4) * 8), Math.floor(chance(5) * 10), 3, .08, chance(6) * 1.6 - .8);
    }},
  // The runner: this one gets faster the further you come.
  renner: {bpm: 122, beats: 4, loud: .74, lead: ['wood', 'wood'], leadVol: .46,
    parts: {
      a: [chords('Am F C G Am F C G'), bars(`a4/2 c5/2 e5/2 c5/2 d5/2 c5/2 a4/2 g4/2
        a4/2 c5/2 f5/2 e5/2 c5/4 a4/4
        g4/2 c5/2 e5/2 g5/2 e5/2 d5/2 c5/2 d5/2
        b4/2 d5/2 g5/2 f5/2 d5/4 -/4
        a4/2 c5/2 e5/2 c5/2 d5/2 c5/2 a4/2 g4/2
        a4/2 c5/2 f5/2 g5/2 a5/4 f5/4
        g5/2 e5/2 c5/2 e5/2 g5/4 e5/4
        d5/2 e5/2 d5/2 b4/2 g4/4 -/4`)],
      b: [chords('F G Em Am F G C C'), bars(`f5/4 a5/2 g5/2 f5/4 c5/4
        d5/4 g5/2 f5/2 d5/4 b4/4
        e5/4 g5/2 b5/2 g5/4 e5/4
        c5/4 e5/2 a5/2 e5/8
        f5/2 g5/2 a5/4 c5/4 f5/4
        g5/2 a5/2 b5/4 d5/4 g5/4
        c6/4 g5/4 e5/4 g5/4
        c5/12 -/4`)]
    }, order: ['a', 'a', 'b', 'a*', 'b'],
    band: ({low, up, play, bar}) => {
      for (let at = 0; at < 16; at += 2) play('bass', low + (at % 8 === 6 ? 12 : at % 8 === 4 ? 7 : 0), at, 2, at % 4 ? .34 : .5);
      for (const at of [0, 8]) play('kick', 0, at, 2, .62); play('kick', 0, 14, 2, bar % 2 ? .3 : 0);
      for (const at of [4, 12]) play('brush', 0, at, 2, .34);
      for (let at = 2; at < 16; at += 4) play('hat', 0, at, 1, .17, .25);
      for (const at of [2, 6, 10, 14]) { play('pizz', up(1), at, 2, .2, -.4); play('pizz', up(2), at, 2, .2, .4); }
    }},
  // The box of blocks: plucked, playful, and a layer of little bells while you have a combo.
  blokken: {bpm: 94, beats: 4, swing: .55, loud: .92, lead: ['wood', 'kalimba'], leadVol: .46,
    parts: {
      a: [chords('F Dm Bb C'), bars(`c5/2 -/2 a4/2 -/2 f4/2 a4/2 c5/4
        d5/2 -/2 a4/2 -/2 f4/2 a4/2 d5/4
        bb4/2 d5/2 f5/2 d5/2 bb4/4 d5/4
        c5/2 e5/2 g5/4 e5/4 c5/4`)],
      b: [chords('Gm C Am Dm Bb C F F'), bars(`d5/4 bb4/2 d5/2 g5/4 d5/4
        e5/4 c5/2 e5/2 g5/8
        c5/4 a4/2 c5/2 e5/4 c5/4
        d5/8 f5/4 d5/4
        bb4/4 d5/2 f5/2 d5/8
        c5/4 e5/2 g5/2 e5/8
        f5/4 c5/4 a4/4 c5/4
        f4/8 -/8`)]
    }, order: ['a', 'a', 'b', 'a*', 'b', 'a*'],
    band: ({low, up, play}) => {
      play('bass', low, 0, 3, .5); play('bass', low + 7, 8, 3, .36); play('bass', low + 12, 14, 2, .2);
      for (const at of [4, 12]) for (const tone of [0, 1, 2]) play('pizz', up(tone), at, 3, .24, tone * .3 - .3);
      for (const [at, vol] of [[0, .12], [6, .16], [10, .12]]) play('block', 0, at, 1, vol, .4);
      for (let at = 2; at < 16; at += 4) play('shaker', 0, at, 1, .12, -.3);
      for (let at = 0; at < 16; at += 2) play('box', up(at / 2 % 4) + 12, at, 3, .15, at % 4 ? .5 : -.5, 'combo');
    }},
  // The bus: swinging and a little busy, like a small band on the back seat.
  bus: {bpm: 126, beats: 4, swing: .64, loud: .95, lead: ['reed', 'reed'], leadVol: .38,
    parts: {
      a: [chords('Bb6 G7 Cm7 F7 Bb6 G7 Cm7 F7'), bars(`f5/2 d5/2 bb4/2 d5/2 g5/4 f5/4
        -/2 b4/2 d5/2 f5/2 g5/2 f5/2 d5/4
        eb5/2 c5/2 g4/2 c5/2 eb5/4 c5/4
        c5/2 a4/2 f4/2 a4/2 c5/8
        f5/2 d5/2 bb4/2 d5/2 bb5/4 g5/4
        f5/2 d5/2 b4/2 d5/2 g5/8
        eb5/2 g5/2 f5/2 eb5/2 g5/4 eb5/4
        c5/4 -/4 f4/4 -/4`)],
      b: [chords('Eb Edim Bb/F G7 Cm7 F7 Bb F7'), bars(`g5/4 bb5/4 g5/4 eb5/4
        g5/4 bb5/4 g5/4 e5/4
        f5/4 d5/4 bb4/4 d5/4
        f5/2 g5/2 f5/2 d5/2 b4/8
        c5/2 d5/2 eb5/2 g5/2 bb5/4 g5/4
        a5/4 f5/4 c5/4 eb5/4
        d5/4 f5/4 bb5/8
        -/16`)]
    }, order: ['a', 'b', 'a*', 'a', 'b*'],
    band: ({chord, low, up, play, next}) => {
      const [, third, fifth] = chord.tones.map(tone => tone - chord.tones[0]);
      [low, low + third, low + fifth, next + (next > low + 5 ? -1 : 1)].forEach((pitch, beat) => play('bass', pitch, beat * 4, 4, .46));
      for (const at of [0, 4, 6, 8, 12, 14]) play('hat', 0, at, 1, at % 4 ? .1 : .16, .3);
      for (const at of [4, 12]) play('brush', 0, at, 2, .2, -.2);
      for (const at of [6, 14]) for (const tone of [1, 2, 3]) play('pizz', up(tone), at, 2, .17, -.35);
    }},
  // Cat Mail: a cheerful round with the mail van. The second layer comes in when it gets busy.
  post: {bpm: 108, beats: 4, swing: .58, loud: .9, lead: ['pizz', 'kalimba'], leadVol: .6,
    parts: {
      a: [chords('C Am F G C Em F G'), bars(`g4/2 c5/2 e5/2 c5/2 g5/4 e5/4
        e5/2 c5/2 a4/2 c5/2 e5/8
        f5/2 c5/2 a4/2 c5/2 f5/4 a5/4
        g5/4 d5/4 b4/8
        g4/2 c5/2 e5/2 c5/2 g5/4 e5/4
        e5/2 g5/2 b5/2 g5/2 e5/8
        a5/4 f5/4 c5/4 a4/4
        b4/4 d5/4 g5/8`)],
      b: [chords('F G Em Am F G C C'), bars(`a5/6 f5/2 c5/8
        b5/6 g5/2 d5/8
        g5/4 e5/4 b4/4 e5/4
        c5/4 e5/4 a5/8
        f5/4 a5/4 c6/8
        b5/4 g5/4 d5/4 g5/4
        e5/4 g5/4 c6/8
        c5/12 -/4`)]
    }, order: ['a', 'a', 'b', 'a*', 'b', 'a'],
    band: ({low, up, play}) => {
      play('bass', low, 0, 5, .4); play('bass', low + 7, 8, 5, .32);
      for (const at of [4, 12]) for (const tone of [0, 1, 2]) play('guitar', up(tone), at, 3, .2, tone * .3 - .3);
      for (const at of [2, 6, 10, 14]) play('brush', 0, at, 1, .12, .3);
      play('block', 0, 14, 1, .1, -.4);
      for (const at of [0, 8]) play('kick', 0, at, 3, .3, 0, 'spannend');
      for (let at = 0; at < 16; at += 2) play('shaker', 0, at, 1, .16, .3, 'spannend');
    }},
  // The capybara house: a music box at bedtime.
  capi: {bpm: 66, beats: 3, loud: 1, lead: ['box', 'box'], leadVol: .4,
    parts: {
      a: [chords('Eb Cm Ab Bb Eb Gm Ab Eb'), bars(`g5/8 bb5/4
        eb5/12
        c5/4 eb5/4 ab5/4
        f5/12
        g5/8 bb5/4
        bb4/4 d5/4 g5/4
        c5/4 eb5/4 c5/4
        eb5/12`)],
      b: [chords('Ab Eb Fm Bb Ab Gm Fm Bb'), bars(`c5/4 eb5/4 ab5/4
        g5/12
        ab5/8 f5/4
        d5/12
        eb5/4 ab5/4 c6/4
        bb5/8 g5/4
        ab5/4 f5/4 c5/4
        d5/12`)]
    }, order: ['a', 'b', 'a*', 'a', 'b*'],
    band: ({low, up, play, bar}) => {
      play('bass', low, 0, 10, .3);
      for (const [at, tone] of [[2, 1], [4, 2], [6, 3], [8, 2], [10, 1]]) play('guitar', up(tone), at, 8, .18, at % 4 ? .3 : -.3);
      if (bar % 2 === 0) for (const tone of [0, 1, 2]) play('pad', up(tone) - 12, 0, 24, .1);
    }},
  // The story: on the road, following the paw prints.
  verhaal: {bpm: 90, beats: 4, loud: .95, lead: ['flute', 'kalimba'], leadVol: .3,
    parts: {
      a: [chords('Em C G D Em C Am B7'), bars(`e5/6 f#5/2 g5/4 b5/4
        g5/4 e5/4 c5/8
        d5/6 e5/2 g5/4 b4/4
        a4/12 -/4
        e5/6 f#5/2 g5/4 b5/4
        c6/4 g5/4 e5/8
        a5/4 e5/4 c5/4 e5/4
        d#5/8 b4/8`)],
      b: [chords('G D Em C G D C B7'), bars(`b5/6 a5/2 g5/4 d5/4
        a5/8 f#5/4 d5/4
        g5/6 f#5/2 e5/8
        g5/4 e5/4 c5/8
        b5/6 a5/2 g5/4 b5/4
        d6/8 a5/8
        c6/4 g5/4 e5/4 g5/4
        f#5/8 d#5/8`)]
    }, order: ['a', 'b', 'a*', 'a', 'b*'],
    band: ({low, up, play}) => {
      play('bass', low, 0, 6, .46); play('bass', low, 8, 3, .3); play('bass', low + 7, 12, 3, .3);
      for (const [at, tone] of [[0, 0], [2, 2], [4, 1], [6, 2], [8, 3], [10, 2], [12, 1], [14, 2]]) play('guitar', up(tone), at, 5, at % 4 ? .24 : .32, at % 4 ? .35 : -.35);
      for (const [at, vol] of [[0, .3], [6, .16], [10, .2]]) play('drum', 0, at, 3, vol);
      for (const at of [4, 12]) play('shaker', 0, at, 1, .16, .3);
    }},
  // A boss: low, quick and stubborn. The second layer comes in for the last round.
  baas: {bpm: 126, beats: 4, loud: .85, lead: ['reed', 'reed'], leadVol: .36,
    parts: {
      a: [chords('Cm Cm Ab Bb Cm Cm Fm G'), bars(`c5/4 eb5/4 g5/8
        g5/4 eb5/4 c5/8
        ab5/6 eb5/2 c5/4 eb5/4
        d5/8 bb4/4 d5/4
        c5/4 eb5/4 g5/4 c6/4
        g5/4 eb5/4 c5/8
        f5/4 ab5/4 c6/4 ab5/4
        g5/8 b4/8`)],
      b: [chords('Ab Bb Cm Cm Ab Bb G G7'), bars(`eb5/4 c5/4 ab4/4 c5/4
        f5/4 d5/4 bb4/4 d5/4
        eb5/4 g5/4 c6/8
        g5/4 eb5/4 c5/8
        c6/4 ab5/4 eb5/4 ab5/4
        bb5/4 f5/4 d5/4 f5/4
        g5/8 d5/8
        b4/4 d5/4 f5/4 -/4`)]
    }, order: ['a', 'b', 'a*', 'b'],
    band: ({low, up, play}) => {
      const run = [0, 0, 12, 0, 7, 0, 12, 7];
      run.forEach((step, i) => play('pizz', low + 12 + step, i * 2, 2, i % 4 ? .34 : .5, i % 2 ? .25 : -.25));
      play('bass', low, 0, 4, .5); play('bass', low, 6, 2, .34); play('bass', low, 10, 4, .42);
      for (const [at, vol] of [[0, .6], [6, .34], [8, .5], [14, .3]]) play('drum', 0, at, 3, vol);
      for (const at of [4, 12]) play('brush', 0, at, 2, .3);
      for (let at = 0; at < 16; at += 1) play('hat', 0, at, 1, at % 4 ? .08 : .15, .3, 'spannend');
      for (let at = 0; at < 16; at += 2) play('wood', up(at / 2 % 3) + 12, at, 2, .16, at % 4 ? .5 : -.5, 'spannend');
    }}
};

const ready = new Map();
// The whole song as steps: for every step the notes that start there: {voice, pitch, long (steps), vol, pan, layer}.
export function compile(name) {
  if (ready.has(name)) return ready.get(name);
  const song = songs[name], size = song.beats * 4, steps = [];
  let bar = 0, round = 0, before = null;
  const list = song.order.flatMap(part => { const [chain, tune] = song.parts[part.replace('*', '')], lead = song.lead[round++ % 2]; return chain.map((chord, i) => ({chord, tune: part.endsWith('*') ? null : tune[i], lead})); });
  // The middle voices move as little as possible from chord to chord.
  const near = chord => {
    const base = [...new Set(chord.tones.map(tone => (tone + 120) % 12))].slice(0, 4), goal = before ?? 59;
    let best = null;
    for (let turn = 0; turn < base.length; turn++) for (const octave of [48, 60]) {
      const row = base.map((_, i) => base[(i + turn) % base.length]).reduce((all, tone) => { let pitch = tone + octave; while (all.length && pitch <= all.at(-1)) pitch += 12; return [...all, pitch]; }, []);
      const far = Math.abs(row.reduce((a, b) => a + b, 0) / row.length - goal);
      if (!best || far < best.far) best = {row, far};
    }
    before = before === null ? best.row.reduce((a, b) => a + b, 0) / best.row.length : before * .5 + 59 * .5;
    return best.row;
  };
  list.forEach(({chord: text, tune, lead}, index) => {
    const chord = chordOf(text), here = Array.from({length: size}, () => []), row = near(chord), low = 36 + chord.low - (chord.low > 7 ? 12 : 0), after = chordOf(list[(index + 1) % list.length].chord), next = 36 + after.low - (after.low > 7 ? 12 : 0);
    const play = (voice, pitch, at, long, vol, pan = 0, layer = '') => { if (vol > 0 && at < size) here[at].push({voice, pitch, long, vol, pan, layer}); };
    const up = tone => row[tone % row.length] + 12 * Math.floor(tone / row.length);
    const chance = seed => { const x = Math.sin(index * 91.7 + seed * 37.3) * 43758.5; return x - Math.floor(x); };
    song.band({chord, low, up, play, bar, next, chance});
    let at = 0;
    for (const [pitch, long] of tune || []) { if (pitch !== null) here[at].push({voice: lead, pitch, long, vol: song.leadVol * (at % 8 ? .88 : 1), pan: .08, layer: '', lead: true}); at += long; }
    steps.push(...here);
    bar++;
  });
  const done = {steps, bpm: song.bpm, swing: song.swing || .5, loud: song.loud, list};
  ready.set(name, done);
  return done;
}
