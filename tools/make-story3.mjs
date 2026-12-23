// Makes the puzzles of chapter 3, 4 and 5 of the story (verhaal/puzzels3.mjs): node tools/make-story3.mjs
// What can lie on a board is explained in verhaal/regels.mjs, how a puzzle is made in story-maker.mjs. The boards of a
// boss are plain: there he is the one who makes it hard. node tools/make-story3.mjs 4-17 makes only that one again.
import {existsSync, writeFileSync} from 'node:fs';
import {make, start} from './story-maker.mjs';

const file = new URL('../verhaal/puzzels3.mjs', import.meta.url);
// first: the number of the first puzzle. levels: [size, lowest and highest difficulty, more].
const part = (chapter, first, kind, levels) => levels.map(([n, low, high, more], i) => ['' + chapter + '-' + (first + i), {n, kind, level: [low, high], ...more}]);
const boss = (name, levels) => levels.map(([n, low, high, more], i) => [name + '-' + (i + 1), {n, kind: 'kaal', level: [low, high], ...more}]);
export const plan = [
  // Chapter 3: the grey garden, the signposts in the wood, the mirror lake and the fog.
  ...part(3, 1, 'grijs', [[6, 112, 125], [6, 125, 140], [7, 138, 150], [7, 150, 162], [7, 160, 175], [7, 175, 190], [8, 178, 192], [8, 192, 208], [8, 208, 225], [8, 225, 248]]),
  ...part(3, 11, 'wijzers', [[6, 60, 80, {loose: 8}], [6, 82, 100, {loose: 9}], [7, 95, 112, {loose: 12}], [7, 112, 128, {loose: 14}], [7, 128, 146, {loose: 16}], [8, 135, 155, {loose: 16, least: 4}], [8, 155, 175, {loose: 18, least: 4}], [8, 172, 192, {loose: 20, least: 4}], [8, 190, 212, {loose: 24, least: 4}], [8, 210, 238, {loose: 28, least: 5}]]),
  ...boss('3-mosbaard', [[7, 140, 165], [8, 175, 200]]),
  ...part(3, 21, 'spiegel', [[6, 60, 84], [6, 84, 112], [8, 128, 142], [8, 142, 152], [8, 150, 160], [8, 158, 168], [8, 165, 178], [9, 178, 195], [8, 175, 200], [9, 200, 226]]),
  ...boss('3-rimpel', [[7, 145, 170], [8, 150, 172, {kind: 'spiegel'}]]),
  ...part(3, 31, 'mist', [[6, 90, 130, {fog: .6}], [6, 110, 150, {fog: .56}], [7, 120, 170, {fog: .56}], [7, 130, 185, {fog: .52}], [7, 140, 200, {fog: .5}], [7, 150, 215, {fog: .47}], [8, 170, 240, {fog: .66}], [8, 180, 255, {fog: .63}], [8, 190, 270, {fog: .5}], [8, 200, 310, {fog: .6}]]),
  ...boss('3-dwaallicht', [[7, 150, 172], [8, 182, 205], [8, 200, 225]]),
  // Chapter 4: the mice in the alley, the wires, the liar in the city hall and the lamps in the tower.
  ...part(4, 1, 'muizen', [[6, 55, 78, {loose: 8}], [7, 75, 95, {loose: 12}], [7, 92, 112, {loose: 14}], [7, 110, 130, {loose: 16}], [8, 118, 138, {loose: 18, least: 4}], [8, 136, 156, {loose: 20, least: 4}], [8, 154, 174, {loose: 22, least: 4}], [8, 172, 194, {loose: 26, least: 5}], [9, 175, 200, {loose: 24, least: 5}], [9, 198, 232, {loose: 28, least: 5}]]),
  ...part(4, 11, 'draden', [[7, 80, 102, {loose: 12}], [7, 100, 122, {loose: 14}], [7, 120, 140, {loose: 16}], [8, 128, 148, {loose: 18}], [8, 146, 166, {loose: 20, least: 4}], [8, 162, 182, {loose: 22, least: 4}], [8, 178, 200, {loose: 26, least: 4}], [8, 196, 218, {loose: 30, least: 4}], [9, 200, 226, {loose: 26, least: 4}], [9, 222, 256, {loose: 30, least: 5}]]),
  ...boss('4-espresso', [[7, 150, 175], [8, 185, 210]]),
  ...part(4, 21, 'leugens', [[6, 62, 88, {loose: 6}], [7, 88, 108, {loose: 7}], [7, 106, 126, {loose: 8}], [7, 124, 144, {loose: 9}], [7, 142, 164, {loose: 10, least: 5}], [8, 140, 162, {loose: 9}], [8, 160, 182, {loose: 10}], [8, 178, 202, {loose: 11, least: 5}], [8, 198, 224, {loose: 12, least: 5, most: 6}], [8, 220, 256, {loose: 13, least: 5, most: 6}]]),
  ...boss('4-stempel', [[7, 155, 178], [8, 192, 218]]),
  ...part(4, 31, 'lampen', [[8, 185, 202], [8, 200, 218], [8, 216, 236], [9, 208, 228], [9, 226, 244], [9, 240, 258], [9, 252, 272], [9, 266, 286], [9, 280, 302], [9, 296, 340]]),
  ...boss('4-warrel', [[7, 158, 180], [7, 168, 192], [8, 196, 222], [8, 150, 180]]),
  // Chapter 5: the islands of cloud, thunder and lightning, the constellations, and in the end everything together.
  ...part(5, 1, 'gaten', [[7, 80, 98, {shape: 'hoeken'}], [7, 96, 114, {shape: 'gat'}], [7, 110, 130, {shape: 'eilanden'}], [8, 120, 140, {shape: 'kruis'}], [8, 138, 158, {shape: 'maan'}], [8, 155, 175, {shape: 'gat'}], [8, 170, 192, {shape: 'eilanden'}], [9, 170, 195, {shape: 'ruit'}], [9, 190, 215, {shape: 'kruis'}], [9, 210, 245, {shape: 'eilanden'}]]),
  ...part(5, 11, 'dubbel', [[9, 150, 195, {kind: 'dubbel+roet', marks: 16}], [9, 170, 210, {kind: 'dubbel+roet', marks: 13}], [9, 190, 225, {kind: 'dubbel+roet', marks: 10}], [9, 205, 240, {kind: 'dubbel+roet', marks: 7}], [9, 215, 250, {kind: 'dubbel+roet', marks: 5}], [9, 235, 262], [9, 255, 278], [9, 272, 292], [9, 288, 308], [9, 304, 345]]),
  ...boss('5-donderstaart', [[8, 190, 215], [8, 205, 230]]),
  ...part(5, 21, 'beelden', [[7, 70, 95, {loose: 12}], [7, 92, 115, {loose: 14}], [8, 110, 132, {loose: 16}], [8, 130, 152, {loose: 18}], [8, 148, 170, {loose: 20, least: 4}], [8, 166, 188, {loose: 24, least: 4}], [9, 170, 196, {loose: 22, least: 4}], [9, 192, 218, {loose: 26, least: 4}], [9, 214, 240, {loose: 30, least: 4}], [9, 236, 275, {loose: 34, least: 5}]]),
  ...boss('5-niemand', [[7, 160, 185], [8, 200, 225]]),
  ...part(5, 31, 'alles', [
    [8, 160, 190, {kind: 'gaten+wijzers', loose: 14, least: 4, shape: 'kruis'}], [8, 150, 190, {kind: 'spiegel+draden', loose: 10}], [8, 170, 240, {kind: 'mist+muizen', loose: 8, least: 4, fog: .5}], [8, 175, 205, {kind: 'gaten+muizen', loose: 16, least: 4, shape: 'eilanden'}],
    [9, 200, 270, {kind: 'dubbel+beelden', loose: 10}], [9, 185, 230, {kind: 'spiegel+beelden', loose: 12}], [8, 195, 235, {kind: 'gaten+leugens', loose: 9, least: 5, shape: 'hoeken'}], [8, 190, 270, {kind: 'mist+wijzers', loose: 8, least: 4, fog: .48}],
    [9, 235, 275, {kind: 'lampen+draden', loose: 24, least: 4}], [9, 246, 310, {kind: 'gaten+beelden', loose: 34, least: 5, shape: 'eilanden'}]]),
  ...boss('5-sterre', [[8, 196, 220], [8, 210, 236], [9, 220, 250]]),
  ...boss('5-slot', [[8, 190, 215], [8, 200, 226], [9, 225, 255]])
];

if (process.argv[1]?.endsWith('make-story3.mjs')) {
  const only = process.argv.slice(2), old = existsSync(file) ? (await import(file)).puzzels3 : {}, made = {}, notes = {};
  for (const [i, [name, wants]] of plan.entries()) {
    if (old[name] && !only.includes(name) && !only.includes('alles')) { made[name] = old[name]; continue; }
    start(20270101 + i * 7919 + (only.includes(name) ? 31 * Math.floor(performance.now()) : 0));
    const found = make(wants, wants.kind.includes('mist') ? 110 : wants.n === 9 ? 60 : 15);
    if (!found) { console.log(name, 'LUKT NIET'); continue; }
    const {off, good, rating, deductions, ...p} = found;
    made[name] = p; notes[name] = rating;
    console.log(name.padEnd(16), p.n, wants.kind.padEnd(16), 'moeilijk', String(rating).padStart(3), off ? 'NAAST ' + wants.level : '', 'goede', good);
    writeFileSync(file, `// The puzzles of chapter 3, 4 and 5 of the story. Made by tools/make-story3.mjs; what the words mean is in regels.mjs.
export const puzzels3 = {
${Object.entries(made).map(([id, one]) => `  '${id}': {${Object.entries(one).map(([key, value]) => key + ': ' + (typeof value === 'string' ? `'${value}'` : JSON.stringify(value))).join(', ')}}`).join(',\n')}
};
`);
  }
}
