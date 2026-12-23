// The prize wheel: the chances add up, once a day normally, every three hours in the casino week, and nothing goes wrong
// on the evening that one week turns into the next.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {catsNow, drawPrize, tableFor, waitTime, wheelCats} from '../wheel-table.mjs';
import {rarityOf} from '../rarity.mjs';
import {families} from '../locker.mjs';

const at = text => Date.parse(text + '+01:00'), hour = 3600000;
const normal = at('2026-12-23T15:00'), casino = at('2027-01-05T15:00');
for (const now of [normal, casino]) assert.equal(tableFor(now).prizes.reduce((sum, prize) => sum + prize.weight, 0), 100);
for (const cat of wheelCats) {
  assert(existsSync(new URL('../skin-' + cat.id + '.svg', import.meta.url)), cat.id);
  assert(families.some(family => family.cats.includes(cat.id)) && rarityOf(cat.id));
}
// Every number from 0 to 99 once: exactly the chances that the list shows.
const fixed = roll => ({getRandomValues(list) { list[0] = roll; }});
const all = (now, state = {}) => Array.from({length: 100}, (_, roll) => drawPrize(state, now, fixed(roll)));
const mean = now => all(now).reduce((sum, result) => sum + result.coins, 0) / 100;
for (const now of [normal, casino]) for (const prize of tableFor(now).prizes) if (prize.coins) assert.equal(all(now).filter(result => result.last.label === prize.label).length, prize.weight);
assert.equal(mean(normal), 37.1);
assert(mean(casino) > 2.5 * mean(normal));
assert.equal(all(casino).filter(result => result.xp === 30).length, 8);
assert.equal(all(casino).filter(result => result.cats[0] === 'gelukskat').length, 3);
assert(all(normal).every(result => !result.xp && !result.cats.includes('gelukskat')));
// Aurora first, then Saffier, then coins.
const both = 98;
assert.deepEqual(drawPrize({cats: ['aurora']}, casino, fixed(both)).cats, ['aurora', 'saffier']);
assert.equal(drawPrize({cats: ['aurora', 'saffier']}, casino, fixed(both)).coins, 150);

// Once a day.
let state = drawPrize({}, normal, fixed(0));
assert.equal(waitTime(state, normal), 9 * hour);
assert.equal(drawPrize(state, normal + hour), null);
assert.equal(waitTime(state, at('2026-12-24T00:00')), 0);
// Every three hours, also past midnight.
state = drawPrize(state, casino, fixed(0));
assert.equal(waitTime(state, casino), 3 * hour);
assert.equal(drawPrize(state, casino + 3 * hour - 1), null);
assert.equal(waitTime(state, casino + 3 * hour), 0);
state = drawPrize(state, at('2027-01-05T23:00'), fixed(0));
assert.equal(waitTime(state, at('2027-01-06T00:00')), 2 * hour);
// Into the week: a turn on Sunday evening does not count. A save of the version before this one neither.
state = drawPrize({}, at('2027-01-03T23:50'), fixed(0));
assert.equal(waitTime(state, at('2027-01-04T00:00')), 0);
assert.equal(waitTime({spinDay: state.spinDay, nextSpin: state.nextSpin}, at('2027-01-04T00:00')), 0);
// Out of it: on Monday there is an ordinary turn.
state = drawPrize({}, at('2027-01-10T22:30'), fixed(0));
assert.equal(waitTime(state, at('2027-01-10T22:30')), 1.5 * hour);
assert.equal(waitTime(state, at('2027-01-11T00:00')), 0);
assert(!tableFor(at('2027-01-11T00:00')).hours);
// The Gelukskat is only on show in its week, or when it is yours.
assert.deepEqual([catsNow([], normal), catsNow([], casino), catsNow(['gelukskat'], normal)].map(list => list.length), [2, 3, 3]);
console.log('Prijzenrad klopt: gemiddeld ' + mean(normal) + ' muntjes per dag, in de casinoweek ' + mean(casino) + ' per draai.');
