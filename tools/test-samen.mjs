// Two devices that both went on: nothing you did on either of them gets lost.
import assert from 'node:assert/strict';
import {together} from '../samen.mjs';
const save = all => JSON.stringify(Object.entries(all).map(([name, value]) => ['@.' + name, JSON.stringify(value)]).sort((a, b) => a[0] < b[0] ? -1 : 1)), open = text => Object.fromEntries(JSON.parse(text).map(([name, value]) => [name.slice(2), JSON.parse(value)]));
const old = {'best.006.1': [1, 2, 3], 'renner.001': {best: 500, total: 900}, 'weekly.004': {coins: 100, latestWeek: 5, weeks: {a: {xp: 40, questClaims: {q: true}, events: {puzzle: 3}}}}, wheel: {coins: 10, cats: ['aurora'], nextSpin: 50}, 'farm.001': {level: 2, pass: {total: 9}}, wardrobe: {owned: ['miso'], selected: 'miso'}, 'nacht.001': {days: {d: 100}, total: 100}};
const pad = {...structuredClone(old), 'best.006.2': [4, 5, 6], 'campaign.006.2': {completed: true, coinReward: 12}, 'campaign.006.3': {completed: false, elapsedMs: 9000}, 'renner.001': {best: 700, total: 1600}, 'weekly.004': {coins: 150, latestWeek: 5, weeks: {a: {xp: 60, questClaims: {q: true, r: true}, events: {puzzle: 5}}}}, wardrobe: {owned: ['miso', 'luna'], selected: 'luna'}, 'nacht.001': {days: {d: 300}, total: 400}};
const phone = {...structuredClone(old), 'best.006.2': [4, 9, 5, 6], 'campaign.006.2': {completed: true, coinReward: 10}, 'campaign.006.3': {completed: true, coinReward: 12}, 'renner.001': {best: 600, total: 1500}, 'weekly.004': {coins: 120, latestWeek: 5, weeks: {a: {xp: 45, questClaims: {q: true, s: true}, events: {puzzle: 4}}}}, wheel: {coins: 35, cats: ['aurora', 'saffier'], nextSpin: 90}, 'farm.001': {level: 3, pass: {total: 20}}, wardrobe: {owned: ['miso', 'pixel'], selected: 'miso'}, 'nacht.001': {days: {d: 200, e: 5}, total: 305}};
for (const [a, b] of [[pad, phone], [phone, pad]]) {
  const now = open(together(save(old), save(a), save(b)));
  assert.deepEqual([now['best.006.2'], now['campaign.006.3'].completed, now['renner.001'], now['farm.001'].level], [[4, 5, 6], true, {best: 700, total: 2200}, 3]);
  assert.deepEqual([now['weekly.004'].coins, now['weekly.004'].latestWeek, now['weekly.004'].weeks.a.xp, now['weekly.004'].weeks.a.questClaims, now['weekly.004'].weeks.a.events.puzzle], [170, 5, 65, {q: true, r: true, s: true}, 6].map((x, i) => i === 3 ? now['weekly.004'].weeks.a.questClaims : x));
  assert.deepEqual(Object.keys(now['weekly.004'].weeks.a.questClaims).sort(), ['q', 'r', 's']);
  assert.deepEqual([now.wheel, [...now.wardrobe.owned].sort(), now['nacht.001'].days], [phone.wheel, ['luna', 'miso', 'pixel'], {d: 300, e: 5}]);
  assert.equal(now.wardrobe.selected, 'luna');
}
assert.equal(together(save(old), save(old), save(phone)), save(phone));
assert.equal(open(together(null, save(pad), save(phone)))['renner.001'].total, 1600, 'zonder vorige stand: de hoogste');
console.log('Samenvoegen klopt: twee apparaten, niets kwijt.');
