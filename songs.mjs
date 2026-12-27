// The music: one song for every game, written out as notes. Only notes and rules here; sound.mjs plays them with
// recorded instruments (assets/muziek.bin), and tools/test-music.mjs checks that every melody fits its chords.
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
// The little bells only sound well high up.
const bell = pitch => pitch < 64 ? pitch + 24 : pitch + 12;

// parts: the pieces of the song, each with its chords and its tune. order: how they follow each other; a part with a
// star has no tune, so there is some rest for the ears. lead: who sings the tune, in turns. second: who plays along
// softly below it, only the second time a part comes by. band(bar): who plays what in one bar, around the chord.
// full is false in the parts with a star, so the band can step back; last is the last bar of a part.
export const songs = {
  // Home and the puzzles: an old piano and a harp by the window, with enough air to think.
  tuin: {bpm: 76, beats: 4, swing: .54, loud: 1.06, lead: ['piano', 'vibes'], leadVol: .62, second: 'harp',
    parts: {
      a: [chords('G D/F# Em7 Cmaj7 G/B Cmaj7 Am7 D7'), bars(`b4/6 d5/2 g5/8
        f#5/4 e5/2 d5/2 a4/8
        g4/4 b4/4 e5/6 d5/2
        b4/12 -/4
        b4/6 d5/2 g5/6 a5/2
        g5/4 e5/4 c5/4 e5/4
        a4/4 c5/4 e5/4 c5/4
        d5/12 -/4`)],
      b: [chords('Em7 Bm7 Cmaj7 G Em7 Bm7 Am7 D7'), bars(`e5/4 g5/4 b5/8
        a5/4 f#5/4 d5/8
        e5/6 d5/2 c5/4 e5/4
        d5/12 -/4
        e5/4 g5/4 b5/6 a5/2
        f#5/4 a5/4 d5/8
        c5/4 e5/4 a5/4 g5/4
        f#5/8 a4/8`)]
    }, order: ['a*', 'a', 'b', 'a*', 'b', 'a'],
    band: ({low, up, play, bar, full}) => {
      play('bass', low, 0, 7, .5); play('bass', low, 10, 5, .3);
      for (const [at, tone] of [[0, 0], [2, 1], [4, 2], [6, 3], [8, 4], [10, 3], [12, 2], [14, 1]]) if (full || at % 4 === 0 || bar % 2) play('harp', up(tone), at, 8, at % 8 ? .24 : .32, at % 4 ? .35 : -.35);
      for (const tone of [0, 1, 2]) play('strings', up(tone), 0, 15, full ? .1 : .07, tone * .4 - .4);
      if (full) for (const at of [4, 12]) play('shaker', 0, at, 1, .1, .25);
    }},
  // The farm: a flute over a harp in the morning sun. Always the same pace.
  hoeve: {bpm: 70, beats: 3, loud: .95, lead: ['flute', 'clar'], leadVol: .42, second: 'vibes',
    parts: {
      a: [chords('D A/C# Bm G D/F# G Em A'), bars(`a5/6 f#5/2 d5/4
        e5/8 c#5/4
        d5/6 e5/2 f#5/4
        d5/8 b4/4
        a4/4 d5/4 f#5/4
        g5/6 f#5/2 d5/4
        e5/4 g5/4 b5/4
        a5/12`)],
      b: [chords('G A F#m Bm G D Em A'), bars(`b5/8 g5/4
        a5/4 e5/4 c#5/4
        f#5/8 a5/4
        b5/6 a5/2 f#5/4
        g5/4 d5/4 b4/4
        a4/4 d5/4 f#5/4
        g5/6 f#5/2 e5/4
        e5/12`)]
    }, order: ['a*', 'a', 'b', 'a*', 'a', 'b'],
    band: ({low, up, play, bar, full, last}) => {
      play('bass', low, 0, 10, .4);
      for (const [at, tone] of [[0, 0], [2, 1], [4, 2], [6, 3], [8, 2], [10, 1]]) play('harp', up(tone), at, 10, at % 4 ? .24 : .34, at % 4 ? .3 : -.3);
      if (bar % 2 === 0) for (const tone of [0, 1, 2]) play('strings', up(tone), 0, 12, .08, tone * .4 - .4);
      if (last) for (const [i, tone] of [3, 4, 5].entries()) play('glock', up(tone) + 12, 6 + i * 2, 6, .1, .3);
      if (!full && bar % 2) play('tri', 0, 0, 4, .07, .4);
    }},
  // The runner: marimba on the run. This one gets faster the further you come.
  renner: {bpm: 124, beats: 4, loud: 1, lead: ['marimba', 'reed'], leadVol: .6, second: 'glock',
    parts: {
      a: [chords('Am G F G Am C F G'), bars(`a4/2 a4/2 c5/2 e5/4 d5/2 c5/4
        b4/2 b4/2 d5/2 g5/4 d5/2 b4/4
        a4/2 c5/2 f5/2 a5/4 g5/2 f5/4
        g5/6 d5/2 b4/4 -/4
        e5/2 e5/2 a5/2 e5/4 d5/2 c5/4
        e5/2 g5/2 e5/2 c5/4 d5/2 e5/4
        f5/2 a5/2 c6/2 a5/4 g5/2 f5/4
        g5/4 b5/4 d5/4 -/4`)],
      b: [chords('F C G Am F C Dm G'), bars(`a5/6 g5/2 f5/4 c5/4
        g5/6 e5/2 c5/8
        d5/4 g5/4 b5/4 g5/4
        a5/4 e5/4 c5/8
        a5/6 g5/2 f5/4 a5/4
        c6/6 g5/2 e5/8
        d5/4 f5/4 a5/4 f5/4
        g5/8 -/8`)]
    }, order: ['a', 'a', 'b', 'a*', 'a', 'b'],
    band: ({low, up, play, full, last}) => {
      for (const [at, step, vol] of [[0, 0, .55], [3, 0, .3], [6, 12, .36], [8, 0, .46], [11, 7, .3], [14, 12, .34]]) play('bass', low + step, at, 2, vol);
      for (const at of [0, 8, 11]) play('kick', 0, at, 2, at === 11 ? .3 : .5);
      for (const at of [4, 12]) play('cajon', 1, at, 2, .42);
      for (let at = 0; at < 16; at += 2) play('hat', 0, at, 1, at % 4 ? .16 : .09, .3);
      for (const at of [2, 6, 10, 14]) for (const tone of [1, 2]) play('violin', up(tone) + 12, at, 2, .24, tone * .7 - 1.05);
      if (last) for (const at of [12, 13, 14, 15]) play('conga', 0, at, 1, .2 + (at - 12) * .06, -.3);
      if (full) for (const tone of [0, 1, 2]) play('strings', up(tone), 0, 14, .06, tone * .4 - .4);
    }},
  // The box of blocks: plucked, playful, and a layer of little bells while you have a combo.
  blokken: {bpm: 96, beats: 4, swing: .56, loud: .95, lead: ['marimba', 'vibes'], leadVol: .6, second: 'pizz',
    parts: {
      a: [chords('F C/E Dm Bb F/A Bb C C'), bars(`f4/2 a4/2 c5/2 f5/4 e5/2 c5/4
        e5/2 c5/2 g4/2 c5/4 d5/2 e5/4
        f5/2 d5/2 a4/2 d5/4 e5/2 f5/4
        d5/4 bb4/4 f4/4 -/4
        a4/2 c5/2 f5/2 a5/4 g5/2 f5/4
        d5/2 f5/2 bb5/2 f5/4 g5/2 d5/4
        e5/4 g5/4 c5/8
        c5/4 e5/4 g4/4 -/4`)],
      b: [chords('Dm Am Bb F Gm Dm Bb C'), bars(`f5/4 d5/2 f5/2 a5/8
        e5/4 c5/2 e5/2 a4/8
        d5/4 bb4/2 d5/2 f5/8
        c5/12 -/4
        d5/4 g5/2 bb5/2 g5/8
        f5/4 a5/2 f5/2 d5/8
        bb4/4 d5/4 f5/4 d5/4
        e5/8 c5/8`)]
    }, order: ['a', 'b', 'a*', 'a', 'b', 'a*'],
    band: ({low, up, play, full}) => {
      play('bass', low, 0, 3, .5); play('bass', low + 7, 6, 2, .3); play('bass', low + 12, 8, 3, .36); play('bass', low + 7, 14, 2, .24);
      for (const at of [4, 12]) for (const tone of [0, 1, 2]) play('pizz', up(tone), at, 3, .3, tone * .4 - .4);
      for (const at of [10]) play('fagot', low + 12, at, 2, .2, -.3);
      for (const [at, vol] of [[2, .1], [7, .14], [15, .08]]) play('block', 0, at, 1, vol, .4);
      for (let at = 0; at < 16; at += 2) play('shaker', 0, at, 1, at % 4 ? .13 : .06, -.3);
      if (full) for (const at of [0, 8]) play('kick', 0, at, 2, .26);
      for (let at = 0; at < 16; at += 2) play('glock', up(at / 2 % 4) + 24, at, 3, .12, at % 4 ? .5 : -.5, 'combo');
    }},
  // "Jouw 2026": a music box alone in the night. Every few pages somebody joins in, until the whole band plays.
  jaar: {bpm: 104, beats: 4, swing: .55, loud: 1.05, lead: ['vibes', 'piano'], leadVol: .56, second: 'violin',
    parts: {
      a: [chords('F Am Dm Bb F/A C Bb C'), bars(`c5/4 f5/4 a5/6 g5/2
        e5/4 c5/4 a4/8
        d5/4 f5/4 a5/4 f5/4
        d5/4 bb4/4 f5/8
        a5/4 f5/4 c5/6 f5/2
        e5/4 g5/4 c5/8
        d5/4 f5/4 bb5/4 f5/4
        g5/12 -/4`)],
      b: [chords('Dm Bb F C Dm Bb C C'), bars(`a5/6 f5/2 d5/8
        f5/4 d5/4 bb4/8
        c5/4 f5/4 a5/8
        g5/4 e5/4 c5/8
        a5/4 f5/4 d5/4 f5/4
        d5/4 f5/4 bb5/8
        c6/4 g5/4 e5/4 g5/4
        c5/12 -/4`)]
    }, order: ['a', 'b', 'a', 'b*'],
    band: ({low, up, play, full, last}) => {
      for (let at = 0; at < 16; at += 4) play('glock', up([0, 2, 1, 3][at / 4]) + 24, at + 2, 3, .13, at % 8 ? .4 : -.4);
      play('bass', low, 0, 6, .46, 0, 'jaar1'); play('bass', low + 7, 8, 5, .34, 0, 'jaar1');
      for (const at of [0, 6, 10]) for (const tone of [0, 1, 2]) play('harp', up(tone), at + tone, 5, .24, -.35, 'jaar2');
      for (let at = 0; at < 16; at += 2) play('shaker', 0, at, 1, at % 4 ? .13 : .07, .35, 'jaar3');
      for (const at of [4, 12]) for (const tone of [0, 1, 2]) play('pizz', up(tone), at, 3, .26, tone * .3 - .3, 'jaar3');
      for (const at of [0, 8]) play('kick', 0, at, 2, .36, 0, 'jaar4'); for (const at of [4, 12]) play('snare', 0, at, 2, .15, -.15, 'jaar4');
      for (const tone of [0, 1, 2]) play('strings', up(tone), 0, 15, .17, tone * .5 - .5, 'jaar5');
      if (full) for (const at of [2, 6, 10, 14]) play('tamb', 0, at, 1, .14, .45, 'jaar6');
      for (let at = 0; at < 16; at += 2) play('glock', up(at / 2 % 4) + 24, at, 2, .1, at % 4 ? .5 : -.5, 'jaar7');
      if (last) for (const at of [8, 10, 12, 13, 14, 15]) play('snare', 0, at, 1, .08 + (at - 8) * .015, -.2, 'jaar4');
    }},
  // The bus: a clarinet and a walking bass, like a small band on the back seat.
  bus: {bpm: 120, beats: 4, swing: .64, loud: 1.2, lead: ['reed', 'piano'], leadVol: .5, second: 'violin',
    parts: {
      a: [chords('Bb6 Gm7 Cm7 F7 Dm7 G7 Cm7 F7'), bars(`bb4/2 d5/2 f5/4 g5/2 f5/2 d5/4
        bb4/4 d5/2 f5/2 g5/8
        eb5/2 g5/2 bb5/4 g5/2 eb5/2 c5/4
        a4/4 c5/2 eb5/2 f5/4 -/4
        f5/2 a5/2 c6/4 a5/2 f5/2 d5/4
        b4/4 d5/2 f5/2 g5/8
        eb5/4 c5/2 eb5/2 g5/4 bb5/4
        a5/4 f5/4 c5/4 -/4`)],
      b: [chords('Eb6 Edim Bb/F G7 Cm7 F7 Bb6 F7'), bars(`g5/6 eb5/2 c5/4 eb5/4
        g5/6 e5/2 bb4/4 e5/4
        f5/4 bb5/4 f5/4 d5/4
        b4/4 d5/4 f5/4 g5/4
        g5/2 f5/2 eb5/2 c5/2 g4/4 c5/4
        c5/2 eb5/2 f5/2 a5/2 c6/8
        bb5/4 f5/4 d5/4 bb4/4
        -/16`)]
    }, order: ['a', 'b', 'a*', 'a', 'b'],
    band: ({chord, low, up, play, next, full, last}) => {
      const [, third, fifth] = chord.tones.map(tone => tone - chord.tones[0]);
      [low, low + third, low + fifth, next + (next > low + 5 ? -1 : 1)].forEach((pitch, beat) => play('bass', pitch, beat * 4, 4, beat % 2 ? .44 : .52));
      for (const at of [0, 4, 6, 8, 12, 14]) play('hat', 0, at, 1, at % 4 ? .1 : at % 8 ? .2 : .12, .3);
      for (const at of [4, 12]) play('snare', 0, at, 2, full ? .14 : .09, -.2);
      for (const at of full ? [6, 14] : [2, 6, 10, 14]) for (const tone of [1, 2, 3]) play('piano', up(tone), at, 2, .22, -.35);
      if (last) for (const at of [8, 10, 12, 14]) play('snare', 0, at, 1, .1 + (at - 8) * .015, -.2);
    }},
  // Cat Mail: a cheerful round with the mail van. The second layer comes in when it gets busy.
  post: {bpm: 106, beats: 4, swing: .57, loud: .86, lead: ['violin', 'flute'], leadVol: .6, second: 'marimba',
    parts: {
      a: [chords('C G/B Am Em F C/E Dm G'), bars(`e5/2 g5/2 c5/4 e5/2 g5/2 c6/4
        b5/4 g5/4 d5/8
        c5/2 e5/2 a4/4 c5/2 e5/2 a5/4
        g5/4 e5/4 b4/8
        a4/2 c5/2 f5/4 a5/4 f5/4
        g5/4 e5/4 c5/4 e5/4
        f5/2 e5/2 d5/4 f5/4 a5/4
        g5/8 d5/4 -/4`)],
      b: [chords('Am F C G Am F G G'), bars(`a5/6 g5/2 e5/8
        f5/6 a5/2 c6/8
        g5/6 e5/2 c5/8
        d5/4 b4/4 g4/4 b4/4
        c5/4 e5/4 a5/8
        a5/4 f5/4 c5/4 f5/4
        g5/4 b5/4 d6/8
        b5/4 g5/4 d5/4 -/4`)]
    }, order: ['a', 'b', 'a*', 'a', 'b', 'a'],
    band: ({low, up, play, full, last}) => {
      play('bass', low, 0, 5, .46); play('bass', low + 7, 8, 5, .36);
      for (const at of [4, 12]) for (const tone of [0, 1, 2]) play('harp', up(tone), at, 4, .28, tone * .3 - .3);
      if (full) for (const at of [2, 6, 10, 14]) play('pizz', up(at % 8 === 2 ? 1 : 2), at, 2, .2, .35);
      for (const at of [4, 12]) play('cajon', 1, at, 1, .16, .3);
      play('block', 0, 14, 1, .1, -.4);
      if (last) for (const [i, tone] of [2, 3, 4].entries()) play('glock', up(tone) + 12, 8 + i * 2, 4, .12, .3);
      for (const at of [0, 8]) play('kick', 0, at, 3, .36, 0, 'spannend');
      for (let at = 0; at < 16; at += 2) play('shaker', 0, at, 1, at % 4 ? .22 : .12, .3, 'spannend');
      for (let at = 0; at < 16; at += 2) play('cello', low + 12, at, 2, at % 8 ? .16 : .26, -.3, 'spannend');
    }},
  // The capybara house: soft piano at bedtime.
  capi: {bpm: 64, beats: 3, loud: .94, lead: ['vibes', 'piano'], leadVol: .5, second: 'harp',
    parts: {
      a: [chords('Eb Bb/D Cm Gm Ab Eb/G Fm Bb'), bars(`g5/6 f5/2 eb5/4
        f5/8 bb4/4
        eb5/6 f5/2 g5/4
        d5/12
        c5/4 eb5/4 ab5/4
        g5/8 eb5/4
        f5/6 eb5/2 c5/4
        d5/8 bb4/4`)],
      b: [chords('Cm Ab Eb Bb Cm Ab Bb Eb'), bars(`eb5/4 g5/4 c6/4
        c6/6 bb5/2 ab5/4
        bb5/8 g5/4
        f5/12
        g5/4 eb5/4 c5/4
        eb5/6 f5/2 ab5/4
        bb5/4 f5/4 d5/4
        eb5/12`)]
    }, order: ['a', 'b', 'a*', 'a', 'b'],
    band: ({low, up, play, bar, full}) => {
      play('bass', low, 0, 10, .34);
      for (const [at, tone] of [[2, 0], [4, 1], [6, 2], [8, 3], [10, 2]]) play('harp', up(tone), at, 9, .2, at % 4 ? .3 : -.3);
      for (const tone of [0, 1, 2]) play('strings', up(tone), 0, 11, full ? .08 : .1, tone * .4 - .4);
      if (!full && bar % 2) play('glock', up(3) + 12, 4, 8, .08, .3);
    }},
  // The story: on the road, following the paw prints.
  verhaal: {bpm: 88, beats: 4, loud: .95, lead: ['flute', 'clar'], leadVol: .42, second: 'harp',
    parts: {
      a: [chords('Em D C G/B Am Em C D'), bars(`e5/6 g5/2 b5/8
        a5/6 f#5/2 d5/8
        e5/4 g5/4 c6/6 b5/2
        b5/8 g5/4 d5/4
        c6/4 a5/4 e5/4 a5/4
        b5/6 g5/2 e5/8
        g5/4 e5/4 c5/4 e5/4
        f#5/12 -/4`)],
      b: [chords('G D Em Bm C G Am B7'), bars(`d5/4 g5/4 b5/8
        a5/4 d5/4 f#5/8
        g5/6 f#5/2 e5/4 b4/4
        d5/4 f#5/4 b5/8
        c6/6 b5/2 g5/4 e5/4
        d5/4 g5/4 b5/4 d6/4
        c6/4 a5/4 e5/4 c5/4
        d#5/8 f#5/8`)]
    }, order: ['a*', 'a', 'b', 'a*', 'a', 'b'],
    band: ({low, up, play, full}) => {
      play('bass', low, 0, 6, .48); play('bass', low, 8, 3, .3); play('bass', low + 7, 12, 3, .3);
      for (const [at, tone] of [[0, 0], [2, 2], [4, 1], [6, 2], [8, 3], [10, 2], [12, 1], [14, 2]]) play('harp', up(tone), at, 6, at % 4 ? .24 : .34, at % 4 ? .35 : -.35);
      for (const tone of [0, 1, 2]) play('strings', up(tone), 0, 15, full ? .11 : .08, tone * .4 - .4);
      for (const [at, vol] of [[0, .3], [6, .15], [10, .2]]) play('frame', 0, at, 4, vol);
      if (full) for (const at of [4, 12]) play('tamb', 0, at, 1, .1, .3);
      for (let at = 0; at < 16; at += 2) play('cello', low + 12, at, 2, at % 8 ? .14 : .24, -.3, 'spannend');
    }},
  // Chapter 3 of the story: the wood at night, where somebody is always just out of sight.
  bos: {bpm: 96, beats: 3, loud: .95, lead: ['clar', 'vibes'], leadVol: .44, second: 'harp',
    parts: {
      a: [chords('Am Em F C Dm Am Bb E7'), bars(`a4/4 c5/4 e5/4
        b4/6 g4/2 e4/4
        a4/4 c5/4 f5/4
        e5/8 g4/4
        f5/6 e5/2 d5/4
        c5/6 b4/2 a4/4
        bb4/4 d5/4 f5/4
        e5/8 g#4/4`)],
      b: [chords('F G C Am Dm E7 Am Am'), bars(`a5/6 g5/2 f5/4
        g5/6 d5/2 b4/4
        c5/4 e5/4 g5/4
        e5/8 c5/4
        d5/4 f5/4 a5/4
        g#5/6 e5/2 b4/4
        a4/4 c5/4 e5/4
        a4/8 -/4`)]
    }, order: ['a*', 'a', 'b', 'a*', 'a', 'b'],
    band: ({low, up, play, bar, full, chance}) => {
      play('bass', low, 0, 9, .46);
      for (const [at, tone] of [[0, 0], [2, 2], [4, 1], [6, 3], [8, 2], [10, 4]]) if (full || at % 4 === 0) play('harp', up(tone), at, 8, at ? .22 : .3, at % 4 ? .4 : -.4);
      for (const tone of [0, 1, 2]) play('strings', up(tone), 0, 12, full ? .08 : .11, tone * .4 - .4);
      play('frame', 0, 0, 4, .22); if (bar % 2) play('frame', 0, 8, 3, .12);
      // Fireflies.
      if (chance(1) < (full ? .3 : .75)) play('glock', bell(up(Math.floor(chance(2) * 4))), 2 + Math.floor(chance(3) * 8), 6, .07, chance(4) - .5);
    }},
  // Chapter 4: a city where the coffee houses never close.
  stad: {bpm: 108, beats: 4, swing: .62, loud: .95, lead: ['clar', 'vibes'], leadVol: .46, second: 'piano',
    parts: {
      a: [chords('Dm7 G7 Cmaj7 Am7 Dm7 G7 Cmaj7 A7'), bars(`d5/2 f5/2 a5/4 g5/2 f5/2 d5/4
        b4/6 d5/2 f5/4 d5/4
        e5/6 g5/2 b5/4 g5/4
        e5/4 c5/4 a4/8
        f5/2 a5/2 c6/4 a5/4 f5/4
        g5/6 f5/2 d5/4 b4/4
        c5/4 e5/4 g5/4 e5/4
        c#5/8 e5/4 g5/4`)],
      b: [chords('Fmaj7 Fm Em7 A7 Dm7 G7 C6 C6'), bars(`a5/6 g5/2 f5/4 e5/4
        ab5/6 g5/2 f5/4 c5/4
        g5/4 e5/4 b4/4 d5/4
        c#5/4 e5/4 g5/4 a5/4
        f5/6 e5/2 d5/4 a4/4
        b4/4 d5/4 f5/8
        e5/4 g5/4 a5/4 g5/4
        c5/10 -/6`)]
    }, order: ['a*', 'a', 'b', 'a', 'a*', 'b'],
    band: ({chord, low, up, play, next, full, chance, bar}) => {
      // The bass walks, and steps to the next chord from one key beside it.
      play('bass', low, 0, 4, .5); play('bass', low + chord.tones[1] - chord.tones[0], 4, 4, .38); play('bass', low + 7, 8, 4, .44); play('bass', next + (chance(1) < .5 ? 1 : -1), 12, 4, .38);
      for (const at of bar % 2 ? [6, 14] : [2, 10]) for (const tone of [0, 1, 2, 3]) play('piano', up(tone), at, 2, .13, tone * .2 - .3);
      for (const [at, vol] of [[0, .12], [4, .1], [6, .08], [8, .12], [12, .1], [14, .08]]) play(at % 8 === 4 ? 'snare' : 'hat', 0, at, 2, vol, .2);
      if (!full) for (const [at, tone] of [[4, 2], [6, 3], [10, 1]]) play('vibes', up(tone) + 12, at, 4, .15, .3);
    }},
  // Chapter 5: high above the clouds, where it is almost quiet.
  sterren: {bpm: 68, beats: 4, loud: 1, lead: ['vibes', 'flute'], leadVol: .46, second: 'glock',
    parts: {
      a: [chords('Cmaj7 D Bm7 Em7 Cmaj7 D G G'), bars(`g5/8 e5/4 b4/4
        f#5/8 a5/8
        d5/6 f#5/2 b5/8
        g5/8 e5/8
        e5/4 g5/4 b5/8
        a5/6 f#5/2 d5/8
        b4/4 d5/4 g5/8
        d5/12 -/4`)],
      b: [chords('Am7 Bm7 Cmaj7 D Am7 Bm7 Cmaj7 D'), bars(`c5/4 e5/4 a5/8
        b5/6 a5/2 f#5/8
        g5/4 b5/4 e5/8
        a5/8 d5/8
        e5/6 g5/2 c6/8
        b5/4 f#5/4 d5/8
        e5/4 g5/4 c5/8
        d5/12 -/4`)]
    }, order: ['a*', 'a', 'b', 'a*', 'a', 'b'],
    band: ({low, up, play, bar, full, chance}) => {
      play('bass', low, 0, 14, .38);
      for (const tone of [0, 1, 2, 3]) play('strings', up(tone), 0, 16, full ? .1 : .12, tone * .3 - .45);
      for (const [at, tone] of [[0, 0], [4, 2], [8, 4], [12, 3]]) play('harp', up(tone), at, 10, .24, at % 8 ? .35 : -.35);
      if (bar % 2) play('cello', low + 12, 8, 8, .12, -.2);
      // Stars, here and there.
      for (const seed of [1, 2, 3]) if (chance(seed) < (full ? .3 : .6)) play('glock', bell(up(Math.floor(chance(seed + 9) * 5))), Math.floor(chance(seed + 20) * 8) * 2, 8, .07, chance(seed + 30) * 1.4 - .7);
    }},
  // A boss: low strings that never stop. The second layer comes in for the last round.
  baas: {bpm: 130, beats: 4, loud: .9, lead: ['clar', 'violin'], leadVol: .5, second: 'fagot',
    parts: {
      a: [chords('Cm Ab Fm G Cm Ab Fm G'), bars(`c5/6 d5/2 eb5/4 g5/4
        ab5/8 eb5/8
        f5/6 g5/2 ab5/4 c6/4
        b5/8 g5/8
        g5/6 f5/2 eb5/4 c5/4
        c5/4 eb5/4 ab5/8
        f5/4 ab5/4 c5/4 f5/4
        g5/4 d5/4 b4/8`)],
      b: [chords('Ab Bb Eb Cm Ab Fm G G'), bars(`c6/6 bb5/2 ab5/8
        bb5/6 ab5/2 f5/8
        g5/6 f5/2 eb5/4 g5/4
        c6/8 g5/8
        ab5/4 eb5/4 c5/4 eb5/4
        f5/4 c5/4 ab4/4 c5/4
        b4/4 d5/4 g5/8
        b5/8 d5/4 -/4`)]
    }, order: ['a*', 'a', 'b', 'a*', 'b'],
    band: ({low, up, play, last}) => {
      [0, 0, 12, 0, 7, 0, 12, 7].forEach((step, i) => play('cello', low + 12 + step, i * 2, 2, i % 4 ? .34 : .52, i % 2 ? .25 : -.25));
      play('bass', low, 0, 4, .5); play('bass', low, 6, 2, .34); play('bass', low, 10, 4, .42);
      for (const [at, vol] of [[0, .5], [6, .3], [8, .4], [14, .3]]) play('frame', 0, at, 3, vol);
      play('kick', 0, 0, 4, .5);
      for (const at of [4, 12]) play('snare', 0, at, 2, .16);
      for (const tone of [0, 1, 2]) play('strings', up(tone), 0, 14, .1, tone * .4 - .4);
      if (last) for (const at of [8, 10, 12, 13, 14, 15]) play('conga', 0, at, 1, .22 + (at - 8) * .02, .3);
      for (let at = 0; at < 16; at++) play('shaker', 0, at, 1, at % 4 ? .1 : .2, .3, 'spannend');
      for (let at = 0; at < 16; at += 2) play('marimba', up(at / 2 % 3) + 12, at, 2, .24, at % 4 ? .5 : -.5, 'spannend');
    }}
};

const ready = new Map();
// The whole song as steps: for every step the notes that start there: {voice, pitch, long (steps), vol, pan, layer}.
export function compile(name) {
  if (ready.has(name)) return ready.get(name);
  const song = songs[name], size = song.beats * 4, steps = [];
  let bar = 0, round = 0, before = null;
  const list = song.order.flatMap(part => { const [chain, tune] = song.parts[part.replace('*', '')], turn = song.order.slice(0, round).filter(other => other === part).length, lead = song.lead[round++ % 2]; return chain.map((chord, i) => ({chord, tune: part.endsWith('*') ? null : tune[i], lead, again: turn > 0, last: i === chain.length - 1})); });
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
  list.forEach(({chord: text, tune, lead, again, last}, index) => {
    const chord = chordOf(text), here = Array.from({length: size}, () => []), row = near(chord), low = 36 + chord.low - (chord.low > 7 ? 12 : 0), after = chordOf(list[(index + 1) % list.length].chord), next = 36 + after.low - (after.low > 7 ? 12 : 0);
    const play = (voice, pitch, at, long, vol, pan = 0, layer = '') => { if (vol > 0 && at < size) here[at].push({voice, pitch, long, vol, pan, layer}); };
    const up = tone => row[tone % row.length] + 12 * Math.floor(tone / row.length);
    const chance = seed => { const x = Math.sin(index * 91.7 + seed * 37.3) * 43758.5; return x - Math.floor(x); };
    song.band({chord, low, up, play, bar, next, chance, full: !!tune, last});
    let at = 0;
    for (const [pitch, long] of tune || []) { if (pitch !== null) here[at].push({voice: lead, pitch, long, vol: song.leadVol * (at % 8 ? .88 : 1), pan: .08, layer: '', lead: true});
      // The second voice: the note of the chord a third to a sixth below, under the long notes.
      if (pitch !== null && again && long >= 4) {
        const under = [3, 4, 5, 6, 7, 8, 9].map(step => pitch - step).find(low => chord.tones.some(tone => (tone - low + 120) % 12 === 0));
        if (under) here[at].push({voice: song.second, pitch: under + (song.second === 'glock' ? 12 : song.second === 'fagot' ? -12 : 0), long, vol: song.leadVol * .45, pan: -.25, layer: ''});
      }
      at += long;
    }
    steps.push(...here);
    bar++;
  });
  const done = {steps, bpm: song.bpm, swing: song.swing || .5, loud: song.loud, list};
  ready.set(name, done);
  return done;
}
