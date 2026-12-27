// The murder mystery week: every clue rules out exactly one suspect, the days and the accusing are right, and two devices of
// one player do not lose a clue. Who did it is never printed, not even when something is wrong.
import assert from 'node:assert/strict';
import {existsSync, readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {accuse, alibi, caseOpen, clue, clueSpot, clueWaits, cluesOut, cross, didIt, facts, fee, freshCase, isMurderWeek, leftAfter, lines, livesLeft, mayAccuse, suspects, takeClue, trails} from '../moord.mjs';
import {together} from '../samen.mjs';

const root = new URL('../', import.meta.url), at = (day, time = '12:00') => Date.parse(day + 'T' + time + ':00+01:00');
// Whatever trail it is: after every clue there is one suspect less, and after the last one there is one left.
for (const trail of trails) {
  assert.equal(new Set(trail).size, 5);
  for (let count = 0; count <= 5; count++) assert.equal(leftAfter(trail, count).length, 6 - count, 'na ' + count + ' aanwijzingen');
}
assert.equal(new Set(trails.map(trail => leftAfter(trail)[0].id)).size, trails.length, 'elk spoor leidt naar iemand anders');
assert.equal(suspects.filter(cat => didIt(cat.id)).length, 1, 'er is precies een dader');
assert([1, 2, 3, 4, 5].every(number => facts[clue(number)]));
for (const cat of suspects) {
  assert(existsSync(fileURLToPath(new URL('assets/skin-' + cat.id + '.svg', root))), cat.id);
  assert(didIt(cat.id) !== !!alibi(cat.id), 'wie het niet was, heeft een alibi');
  for (const [key] of lines) assert(cat[key], cat.id + ' ' + key);
}
for (const [id, fact] of Object.entries(facts)) {
  assert(existsSync(fileURLToPath(new URL('assets/bewijs-' + id + '.svg', root))), id);
  assert(lines.some(([key]) => key === fact.about), id);
}
// Nobody can read it by accident: the file does not say it in so many words.
assert.doesNotMatch(readFileSync(new URL('moord.mjs', root), 'utf8'), /\b(culprit|killer|dader)\w* *[=:] *'/);

// The days, in Dutch time.
for (const [moment, out, may, open] of [[at('2027-01-10', '23:59'), 0, false, false], [at('2027-01-11', '00:00'), 1, false, true], [at('2027-01-13'), 3, false, true], [at('2027-01-15', '23:59'), 5, false, true], [at('2027-01-16', '00:00'), 5, true, true], [at('2027-01-24', '23:59'), 5, true, true], [at('2027-01-25', '00:00'), 0, false, false]])
  assert.deepEqual([cluesOut(moment), mayAccuse(moment), caseOpen(moment)], [out, may, open], new Date(moment).toISOString());
assert(isMurderWeek(at('2027-01-17', '23:59')) && !isMurderWeek(at('2027-01-18', '00:00')));

// Finding: one a puzzle, never more than there are, always under a cat that is still to be found.
let state = freshCase();
const wednesday = at('2027-01-13');
for (let id = 1; id < 30; id++) {
  const open = [3, 11, 24, 38, 45], spot = clueSpot({state, open, id}, wednesday);
  assert.equal(spot >= 0, state.found < 3);
  if (spot >= 0) { assert(open.includes(spot)); state = takeClue(state, wednesday); }
}
assert.equal(state.found, 3);
assert.equal(takeClue(state, wednesday), null);
assert.equal(clueSpot({state: freshCase(), open: [], id: 5}, wednesday), -1);
assert(clueWaits(state, at('2027-01-14')) && !clueWaits(state, wednesday));
assert(clueWaits(state, at('2027-01-19')) && !clueWaits(freshCase(), at('2027-01-19')), 'de week erna alleen voor wie al begonnen was');

// Crossing out, accusing, and the lives of the Baron.
state = cross(cross(state, 'butler'), 'distel');
assert.deepEqual(cross(state, 'butler').crossed, ['distel']);
const saturday = at('2027-01-16'), innocent = suspects.find(cat => !didIt(cat.id)).id, guilty = suspects.find(cat => didIt(cat.id)).id;
assert.equal(accuse(state, innocent, wednesday), null, 'nog niet op woensdag');
let after = accuse(state, innocent, saturday);
assert(after.wrong.length === 1 && !after.solvedAt && livesLeft(after) === 7 && after.crossed.includes(innocent));
assert.equal(accuse(after, innocent, saturday), null, 'niet twee keer dezelfde');
assert.equal(accuse(after, 'iemand', saturday), null);
assert(accuse(after, guilty, saturday).solvedAt === saturday);
assert(fee(accuse(state, guilty, saturday)) > fee(accuse(after, guilty, saturday)));
assert.equal(accuse(accuse(state, guilty, saturday), innocent, saturday), null, 'dicht is dicht');
assert(!clueWaits(accuse(state, guilty, saturday), saturday));
for (const cat of suspects) if (!didIt(cat.id)) after = accuse(after, cat.id, saturday) || after;
assert(livesLeft(after) === 3, 'hij haalt het altijd');

// A phone and an iPad that both went on: the clues do not add up, and nothing gets lost.
const saves = value => JSON.stringify([['moord.2027', JSON.stringify(value)]]), before = {...freshCase(), found: 2, seen: 2, crossed: ['placebo']};
const both = JSON.parse(JSON.parse(together(saves(before), saves({...before, found: 4, seen: 3, crossed: ['placebo', 'seance']}), saves({...before, found: 3, seen: 3, crossed: ['placebo', 'kappertje']})))[0][1]);
assert.deepEqual([both.found, both.seen, both.crossed.sort()], [4, 3, ['kappertje', 'placebo', 'seance']]);
const solved = JSON.parse(JSON.parse(together(null, saves({...before, found: 5, seen: 5}), saves({...before, found: 5, seen: 5, solvedAt: saturday})))[0][1]);
assert.equal(solved.solvedAt, saturday);
console.log('Moordmysterie klopt: ' + suspects.length + ' verdachten, 5 aanwijzingen.');
