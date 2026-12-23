// The casino week: only that week, happy hour on Dutch time, one gold chip a day, and an honest poker hand.
import assert from 'node:assert/strict';
import {chipPuzzle, chipSpot, deal, freshHand, hands, happyHour, isCasinoWeek, nextHand, play, rank, takeChip, xpFactor} from '../casino.mjs';
import {canTurn, drawPrize, waitTime} from '../wheel-table.mjs';
import {dutchDay} from '../economy.mjs';

const at = text => Date.parse(text + '+01:00');
assert.deepEqual(['2027-01-03T23:59', '2027-01-04T00:00', '2027-01-10T23:59', '2027-01-11T00:00', '2026-12-23T20:30'].map(text => isCasinoWeek(at(text))), [false, true, true, false, false]);
assert.deepEqual(['2027-01-05T19:59', '2027-01-05T20:00', '2027-01-05T20:59', '2027-01-05T21:00', '2026-12-30T20:30'].map(text => happyHour(at(text))), [false, true, true, false, false]);
assert.deepEqual([xpFactor(at('2027-01-06T20:15')), xpFactor(at('2027-01-06T12:15'))], [2, 1]);

// The chip: every day in one of the first three puzzles, and once a day.
const places = new Set();
for (let day = 4; day <= 10; day++) {
  const now = at('2027-01-' + String(day).padStart(2, '0') + 'T15:00'), number = chipPuzzle(dutchDay(now)), open = [3, 9, 14, 20, 31];
  places.add(number);
  assert(number >= 1 && number <= 3);
  for (let solved = 0; solved < 5; solved++) assert.equal(open.includes(chipSpot({solved, wheel: {}, open, id: 60}, now)), solved + 1 >= number);
  const wheel = takeChip({coins: 5}, now);
  assert.deepEqual([wheel.chips, wheel.coins, takeChip(wheel, now), chipSpot({solved: 4, wheel, open, id: 60}, now)], [1, 5, null, -1]);
}
assert(places.size > 1);
assert.equal(chipSpot({solved: 4, wheel: {}, open: [1], id: 1}, at('2026-12-24T12:00')), -1);
// It is a turn that you do not wait for, and the clock of the free turn goes on.
const now = at('2027-01-05T15:00');
let wheel = drawPrize(takeChip({}, now), now);
assert.deepEqual([wheel.chips, canTurn(wheel, now), waitTime(wheel, now)], [1, true, 3 * 3600000]);
const again = drawPrize(wheel, now + 3600000);
assert.deepEqual([again.chips, again.spinAt, canTurn(again, now + 3600000), waitTime(again, now + 3600000)], [0, now, false, 2 * 3600000]);
assert.equal(drawPrize(again, now + 3600000), null);

// The hands. c('h', 14) is the ace of hearts.
const c = (suit, height) => (height - 2) * 4 + 'hsdc'.indexOf(suit), of = text => rank(text.split(' ').map(card => c(card[0], Number(card.slice(1))))).id;
for (const [cards, id] of [['h2 s5 d9 c11 h13', 'hoog'], ['h2 s2 d9 c11 h13', 'paar'], ['h2 s2 d9 c9 h13', 'tweepaar'], ['h2 s2 d2 c9 h13', 'drie'], ['h2 s3 d4 c5 h6', 'straat'], ['h14 s2 d3 c4 h5', 'straat'],
  ['h10 s11 d12 c13 h14', 'straat'], ['h12 s13 d14 c2 h3', 'hoog'], ['h2 h5 h9 h11 h13', 'flush'], ['h2 s2 d2 c9 h9', 'fullhouse'], ['h2 s2 d2 c2 h9', 'vier'], ['s5 s6 s7 s8 s9', 'straatflush'], ['d14 d2 d3 d4 d5', 'straatflush'], ['c10 c11 c12 c13 c14', 'royal']])
  assert.equal(of(cards), id, cards);
assert(hands.every((hand, i) => !i || hand.coins > hands[i - 1].coins));
// Five puzzles, then play. A sixth card waits for the next hand.
let state = freshHand();
for (let i = 0; i < 7; i++) state = deal(state);
assert.deepEqual([state.hand.length, state.stash, new Set(state.hand).size], [5, 2, 5]);
const kept = play(state, []), swapped = play(state, [0, 0, 4]);
assert.deepEqual([kept.hand, kept.coins, play(kept, [1])], [state.hand, rank(state.hand).coins, null]);
assert.deepEqual([swapped.hand.slice(1, 4), new Set(swapped.hand).size], [state.hand.slice(1, 4), 5]);
assert(!state.hand.includes(swapped.hand[0]) && !state.hand.includes(swapped.hand[4]));
state = nextHand(swapped);
assert.deepEqual([state.hand.length, state.stash, state.done, state.coins], [2, 0, '', swapped.coins]);
assert.equal(deal(swapped).hand.length, 3);
assert.equal(play(state, []), null);
// What it brings in on average when you keep pairs and swap the rest.
let total = 0;
const rounds = 20000, seen = {};
for (let i = 0; i < rounds; i++) {
  let hand = freshHand();
  for (let k = 0; k < 5; k++) hand = deal(hand);
  const same = hand.hand.map(card => hand.hand.filter(other => other >> 2 === card >> 2).length), strong = ['straat', 'flush', 'fullhouse', 'vier', 'straatflush', 'royal'].includes(rank(hand.hand).id);
  const end = play(hand, strong ? [] : same.flatMap((count, place) => count === 1 ? [place] : []));
  total += end.coins; seen[end.done] = (seen[end.done] || 0) + 1;
}
assert(total / rounds > 35 && total / rounds < 60);
console.log('Casino klopt: een pokerhand geeft gemiddeld ' + (total / rounds).toFixed(1) + ' muntjes. ' + hands.filter(hand => seen[hand.id]).map(hand => hand.name + ' ' + (seen[hand.id] / rounds * 100).toFixed(1) + '%').join(', ') + '.');
