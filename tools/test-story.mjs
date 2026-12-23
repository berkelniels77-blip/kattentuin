// Checks the story: does every puzzle have one solution without guessing, does what lies on the board tell the truth, and
// is everything there that the comics and the map ask for?
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {logicProfile, solvePuzzle} from '../solver.mjs';
import {CAST, boardOf, chapters, choices, nodes, rounds, rules, strips, talk, valueOf} from '../verhaal/story.mjs';
import {puzzels} from '../verhaal/puzzels.mjs';
import {decors} from '../verhaal/decor.mjs';
import {giveStoryCats, storyCats} from '../verhaal/gifts.mjs';

const used = new Set(), seen = new Set();
for (const route of ['dak', 'kelder']) for (const helper of ['vonkpoot', 'spreukpoot']) {
  const choice = {route, helper};
  for (const node of nodes) {
    for (let round = 0; round < (node.rounds?.length || 1); round++) {
      const id = boardOf(node, choice, round), rule = node.rounds ? 'baas-' + node.rounds[round].trick : valueOf(node.rule, choice);
      assert(puzzels[id], 'Puzzel ' + id + ' ontbreekt');
      assert(rules[rule], 'Regel ' + rule + ' ontbreekt');
      used.add(id);
    }
    for (const tale of [node.before, valueOf(node.after, choice), node.needs].flat().filter(Boolean)) { assert(strips[tale], 'Strip ' + tale + ' ontbreekt'); seen.add(tale); }
    const mate = node.boss || valueOf(node.mate, choice);
    for (const part of ['start', 'hit', 'miss', 'think', 'last', 'won']) assert(talk[mate]?.[part]?.length, mate + ' zegt niks bij ' + part);
    assert(CAST[mate].fur, mate + ' heeft geen vacht');
  }
}
assert.deepEqual([...used].sort(), Object.keys(puzzels).sort(), 'Een puzzel wordt niet gebruikt');
assert.deepEqual([...seen].sort(), Object.keys(strips).sort(), 'Een strip wordt niet gebruikt');
for (const [id, puzzle] of Object.entries(puzzels)) {
  const {n, regions, solution} = puzzle, full = {n, regions, solution, quota: 1, clues: []}, found = solvePuzzle(full, 2);
  assert(regions.length === n * n && new Set(regions).size === n, id + ' heeft niet ' + n + ' kleuren');
  assert.equal(found.count, 1, id + ' heeft niet precies één oplossing');
  assert.deepEqual([...found.solutions[0]].sort((a, b) => a - b), [...solution].sort((a, b) => a - b), id + ' heeft een andere oplossing');
  assert.equal(logicProfile(full).remaining, 0, id + ' kan niet zonder gokken');
  for (const cell of puzzle.roet || []) assert(!solution.includes(cell), id + ': een kat op een pootafdruk');
  for (const trail of puzzle.kruimels || []) assert(trail.length === 3 && trail.filter(cell => solution.includes(cell)).length === 1, id + ': de kruimels liegen');
  // Every cat breaks two chains: there has to be a cat you can reach every time.
  if (puzzle.ketting) assert(solution.filter(cell => !puzzle.ketting.includes(cell)).length >= Math.ceil(puzzle.ketting.length / 2), id + ': je kunt vast komen te zitten');
}
for (const [id, panels] of Object.entries(strips)) for (const {decor, cast = [], say = []} of panels) {
  assert(decors.includes(decor), id + ': decor ' + decor + ' ontbreekt');
  for (const {who} of cast) assert(who === 'ik' || existsSync(new URL('../assets/skin-' + who + '.svg', import.meta.url)), id + ': ' + who + ' heeft geen tekening');
  for (const {who} of say) assert(cast.some(item => item.who === who), id + ': ' + who + ' praat maar staat er niet');
  assert(say.length < 3, id + ': te veel tekst in één plaatje');
}
for (const {options} of Object.values(choices)) assert.equal(options.length, 2);
for (const chapter of chapters) assert(decors.includes(chapter.map) && storyCats[chapter.prize.id] && chapter.nodes.length === 10, 'Hoofdstuk ' + chapter.id + ' klopt niet');
assert.equal(rounds.length, nodes.at(-1).rounds.length);
const state = {};
assert(!giveStoryCats(state, null) && !giveStoryCats(state, {gifts: {}}) && giveStoryCats(state, {gifts: {warrelsjaal: true}}) && !giveStoryCats(state, {gifts: {warrelsjaal: true}}), 'De kat van het verhaal komt niet precies één keer');
assert.deepEqual(Object.keys(state.passSkins), ['warrel', 'warrelsjaal']);
console.log('Verhaal klopt: ' + chapters.length + ' hoofdstukken, ' + Object.keys(puzzels).length + ' puzzels, ' + Object.values(strips).flat().length + ' stripplaatjes.');
