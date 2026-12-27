// "Jouw 2026": the numbers are honest, every kind of player can be had, everything it shows exists, and it is there on the right days.
import assert from 'node:assert/strict';
import {existsSync, readFileSync} from 'node:fs';
import {auraOf, blend, clockText, heightOf, isYearTime, playerOf, players, timesOf, watch} from '../jaar.mjs';
import {outfits} from '../capy-outfits.mjs';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
assert.deepEqual([['2026-12-27', '2026-12-27T19:59:59+01:00'], ['2026-12-27', '2026-12-27T20:00:00+01:00'], ['2026-12-31', '2026-12-31T12:00:00+01:00'], ['2027-01-10', '2027-01-10T23:00:00+01:00'], ['2027-01-11', '2027-01-11T00:01:00+01:00']].map(([day, time]) => isYearTime(day, Date.parse(time))), [false, true, true, true, false]);

// A puzzle that lay open all night counts for half an hour, and one without a time is not the fastest.
const times = timesOf([{id: 1, ms: 0, wrong: 0}, {id: 2, ms: 1200, wrong: 0}, {id: 3, ms: 24000, wrong: 0}, {id: 4, ms: 9e7, wrong: 1}, {id: 5, ms: 120000, wrong: 2}]);
assert.deepEqual([times.minutes, times.wrong, times.fastest.id, times.hardest.id], [32, 3, 3, 4]);
const none = timesOf([]);
assert.deepEqual([none.minutes, none.average, none.wrong, none.fastest, none.hardest], [0, 0, 0, null, null]);
assert.deepEqual([clockText(24000), clockText(59900), clockText(605000)], ['0:24', '1:00', '10:05']);
assert.deepEqual([heightOf(5).like, heightOf(60).like, heightOf(2000).like], [undefined, 'een giraf', 'de Domtoren']);

const cats = Array.from({length: 4}, (_, i) => ({id: 'x' + i})), base = {puzzles: 100, flawless: 30, quick: 20, cats, average: 1, story: 0, games: [], capy: {level: 1}, wrong: 5};
const found = {
  perfectionist: {flawless: 98}, sprinter: {quick: 97}, verzamelaar: {cats: Array(45).fill({})}, denker: {average: 9}, avonturier: {story: 100},
  allesspeler: {games: [1, 2, 3, 4, 5].map(value => ({value}))}, capivriend: {capy: {level: 25}}, doorzetter: {wrong: 180}
};
assert.deepEqual(Object.keys(found).sort(), Object.keys(players).sort());
for (const [id, change] of Object.entries(found)) assert.equal(playerOf({...base, ...change}), id);
assert(players[playerOf({puzzles: 0, flawless: 0, quick: 0, cats: [], average: 0, story: 0, games: [], capy: null, wrong: 0})], 'ook wie net begint is iemand');

assert.equal(blend('#000000', '#ffffff', 1), '#ffffff');
for (const furs of [[], ['#ffffff'], ['#1b2146'], ['#f4a94a', '#a88be0', '#fffdf8']]) { const {color, name} = auraOf(furs); assert(/^#[0-9a-f]{6}$/.test(color) && name); }

// The watch is drawn, and the files are in the game for whoever plays without internet.
assert.equal(outfits[watch.id].slot, 'neck');
const parts = ['jaar-een.mjs', 'jaar-twee.mjs', 'jaar-drie.mjs'];
for (const file of ['jaar.mjs', 'jaar-doen.mjs', ...parts, 'jaar-kit.mjs', 'jaar-folie.mjs', 'jaar-lijf.mjs', 'jaar-kaart.mjs', 'jaar-vuur.mjs', 'jaar-poster.mjs', 'jaar.css']) assert(existsSync(new URL('../' + file, import.meta.url)) && read('sw.js').includes("'./" + file + "'"), file);
const ids = parts.flatMap(file => {
  const text = read(file), made = [...text.matchAll(/^const (\w+) = \{id: '(\w+)'/gm)].map(([, name, id]) => { assert.equal(name, id); return id; }), shown = text.match(/^export const pages = \[(.*)\];/m)[1].split(', ');
  assert.deepEqual(shown, made, file + ' toont al zijn pagina\'s');
  return shown;
});
assert.equal(new Set(ids).size, 19);
// Every page but the last has a way to leave that exists.
const ways = new Set([...read('jaar.mjs').matchAll(/^ {2}(\w+)\(old, page/gm)].map(([, name]) => name));
const leaves = parts.flatMap(file => [...read(file).matchAll(/leave: \['(\w+)'/g)].map(([, name]) => name));
assert.equal(leaves.length, 18);
for (const name of leaves) assert(ways.has(name), 'overgang ' + name);
// A picture on the card for each of the eight.
for (const id of Object.keys(players)) assert(read('jaar-kaart.mjs').includes('\n  ' + id + ': '), 'kaart van ' + id);
// Only names that are recorded.
const pack = readFileSync(new URL('../assets/geluid.bin', import.meta.url)), sounds = new Set(JSON.parse(pack.subarray(4, 4 + pack.readUInt32LE(0))).map(([name]) => name));
for (const file of parts) for (const [, name, other] of read(file).matchAll(/kit\.play\((?:\w+ \? )?'(\w+)'(?: : '(\w+)')?/g)) for (const one of [name, other]) assert(!one || sounds.has(one), one);
console.log('Jouw 2026: ' + ids.length + ' pagina\'s, acht soorten spelers, eerlijke cijfers.');
