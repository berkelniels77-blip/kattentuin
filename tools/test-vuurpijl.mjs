// The rocket of New Year: four players on four phones play the whole week, with the real server in between.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {handle} from '../cloudflare/accounts/worker.js';
import {gameTableSql} from '../cloudflare/score-store.js';
import {localD1} from './d1-local.mjs';
import {cornerGames, countRocket, duoQuests, finalJobs, goal, jobsOf, kinds, pairsOf, rewardsOf, rocketDays, rocketLast, rocketOpens, rocketWeek, seatsOf, share, tallyOf, teamQuests, toGo} from '../vuurpijl.mjs';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8'), sha = text => createHash('sha256').update(text).digest('hex');
const db = localD1(read('cloudflare/accounts/schema.sql')), rank = localD1(read('cloudflare/schema.sql') + ';' + gameTableSql);
const tokens = ['a', 'b', 'c', 'd', 'e'].map(letter => letter.repeat(32)), names = ['Muis', 'Kater', 'Poes', 'Snor', 'Laat'];
const enter = i => rank.sqlite.prepare('INSERT INTO players (id, name) VALUES (?, ?)').run(sha(tokens[i]), names[i]);
for (let i = 0; i < 4; i++) enter(i);
let now = Date.parse('2026-12-28T12:00:00+01:00');
const at = (day, time = '12:00:00') => { now = Date.parse(day + 'T' + time + '+01:00'); };
async function turn(who, days = {}) {
  const request = new Request('https://x.test/account/rocket', {method: 'POST', body: JSON.stringify({token: tokens[who], days}), duplex: 'half'});
  try { return await handle(request, db, now, 'https://spel.test', rank); } catch (error) { if (!error.status) throw error; return {status: error.status, error: error.message}; }
}
// Before and after it is closed, and only for who is on the leaderboard.
at('2026-12-27'); assert.equal((await turn(0)).status, 410);
at('2027-01-11', '00:00:01'); assert.equal((await turn(0)).status, 410);
at('2026-12-28');
assert.equal((await handle(new Request('https://x.test/account/rocket', {method: 'POST', body: JSON.stringify({token: 'f'.repeat(32)}), duplex: 'half'}), db, now, '', rank).catch(error => error)).status, 404);

// Monday: everybody drops in.
for (let i = 0; i < 4; i++) await turn(i, {'2026-12-28': {'s-dag': 3, 's-week': 1, puzzle: 5}});
let data = await turn(0), state = countRocket(data, data.today);
assert.deepEqual([state.total, data.members.length, Object.keys(data.rosters).length], [4 * (6 + 5 + 1), 4, 1]);
assert.equal(goal, 275); assert.equal(data.goal, goal, 'de server en het spel hebben hetzelfde doel');
// Counts only go up, unknown things and days outside the week are left out, and nobody can read an id.
await turn(1, {'2026-12-28': {'s-dag': 1, puzzle: 2, coins: 9999, 's-week': 99}, '2027-02-01': {puzzle: 5}, '2026-12-30': {puzzle: 50}});
data = await turn(1);
assert.deepEqual(data.days[data.me], {'2026-12-28': {'s-dag': 3, 's-week': 13, puzzle: 5}});
for (const token of tokens) assert(!JSON.stringify(data).includes(sha(token)) && !JSON.stringify(data).includes(token));
db.sqlite.prepare("UPDATE together SET body = ? WHERE player = ?").run(JSON.stringify({'s-dag': 3, 's-week': 1, puzzle: 5}), sha(tokens[1]));

// Tuesday: four take part. Whoever comes later that day joins tomorrow.
at(rocketOpens); data = await turn(0);
assert.equal(data.rosters[rocketOpens].length, 4);
data = await turn(0); enter(4); data = await turn(4); assert(!data.rosters[rocketOpens].includes(data.me) && data.members.length === 5);
db.sqlite.prepare('DELETE FROM together WHERE player = ?').run(sha(tokens[4]));
// Another partner every day, and in three days everybody has played with everybody.
const seen = new Set();
for (const day of rocketDays.slice(1)) { const pairs = pairsOf(data.rosters[rocketOpens], day); assert.equal(pairs.flat().length, 4); assert.equal(new Set(pairs.flat()).size, 4); for (const pair of pairs) seen.add([...pair].sort().join()); }
assert.equal(seen.size, 6);
for (const n of [2, 3, 5, 7, 8]) for (const day of rocketDays.slice(1)) { const list = Array.from({length: n}, (_, i) => 'p' + i), pairs = pairsOf(list, day); assert.equal(new Set(pairs.flat()).size, n); assert(pairs.every(pair => pair.length === 2 || pair.length === 3)); }
assert.deepEqual(pairsOf(['x'], rocketOpens), []);

// Each quest: just not, and then done.
const tests = {
  warmdraaien: [[{puzzle: 5}, {puzzle: 30}], [{puzzle: 6}, {puzzle: 30}]],  estafette: [[{'renner-run': 599}, {'renner-run': 900}], [{'renner-run': 600}, {'renner-run': 900}]], tweeling: [[{rondes: [700, 1200]}, {rondes: [751, 300]}], [{rondes: [700, 1200]}, {rondes: [300, 750]}]],
  blik: [[{'bus-gaafst': 7}, {}], [{'bus-gaafst': 7}, {'bus-gaafst': 1}]], nieuwjaarspost: [[{'post-punten': 11999}, {}], [{'post-punten': 9000}, {'post-punten': 3000}]], vertrouwen: [[{'tuin-gaaf': 15}, {}], [{'tuin-gaaf': 15}, {'tuin-gaaf': 1}]], marktkoopman: [[{'hoeve-lever': 13}, {}], [{'hoeve-lever': 13}, {'hoeve-lever': 1}]]
};
for (const quest of Object.values(duoQuests)) { const [no, yes] = tests[quest.id]; assert(!quest.count(no).done, quest.id); assert(quest.count(yes).done, quest.id); assert(!quest.count([{}, {}]).done, quest.id); }
const twins = duoQuests['2026-12-30'].count;
assert(!twins([{rondes: [10]}, {rondes: [20]}]).done, 'gelijk maar te laag');
assert(twins([{rondes: [700, 1200]}, {rondes: [750, 2000]}]).done, 'een betere ronde maakt het niet ongedaan');
assert(twins([{rondes: [600]}, {rondes: [700]}, {rondes: [650]}]).done && !twins([{rondes: [600]}, {rondes: [701]}, {rondes: [650]}]).done, 'drie samen');
const link = (from, n, good = 1) => Array.from({length: n}, (_, i) => [from + i, good]);
const chain = teamQuests['2026-12-30'].count;
assert(chain([{keten: link(100, 7)}, {keten: link(200, 5)}, {}, {}]).done);
let broken = chain([{keten: link(100, 7)}, {keten: [[150, 0], ...link(200, 8)]}, {}, {}]);
assert.deepEqual([broken.done, broken.value, broken.broken], [false, 8, false]);
assert(chain([{keten: [...link(1, 20), [90, 0]]}, {}, {}, {}]).done, 'eenmaal gehaald blijft gehaald');
const corner = teamQuests['2026-12-31'].count, full = Object.fromEntries(cornerGames.map(({kind, target}) => [kind, target]));
assert(corner([full, full, full, {'renner-run': 600}]).done); assert.equal(corner([full, {'renner-run': 400}, {'renner-run': 700}, full]).value, 3);
assert(corner([full, {'renner-run': 600}, full, full]).where[1] === 'renner');
const table = teamQuests['2027-01-01'].count, every = {puzzle: 1, 'hoeve-oogst': 1, 'blokken-rijen': 1, 'renner-vis': 1, 'bus-levels': 1, 'post-punten': 10};
assert(table([every, every, every, every]).done); assert(table([every, every, every, {...every, 'bus-levels': 0}]).done); assert(!table([every, every, every, {puzzle: 1, 'bus-levels': 1, 'post-punten': 9}]).done);
for (const quest of Object.values(finalJobs)) assert(kinds.includes(quest.kind), quest.id);

// The week. A group that does nearly everything gets there on Saturday; one that only does the small things never does.
const good = {'s-dag': 3, puzzle: 12, 'tuin-gaaf': 9, 'hoeve-lever': 10, 'blokken-punten': 1250, 'blokken-rijen': 70, 'renner-run': 820, 'renner-vis': 300, 'bus-levels': 7, 'bus-gaafst': 6, 'post-punten': 7000, 'post-rij': 36, 'hoeve-oogst': 3, rondes: [640, 1250]};
let full100 = 0, launched;
for (const [i, day] of rocketDays.entries()) {
  if (!i) continue;
  at(day);
  const secs = Math.floor(Date.parse(day + 'T10:00:00+01:00') / 1000);
  for (let who = 0; who < 4; who++) data = await turn(who, {[day]: {...good, 's-week': Math.min(13, 2 * i + 1), keten: link(secs + who * 100, 6)}});
  state = countRocket(data, day);
  assert(state.per[day].duos.every(({done}) => done) && state.per[day].team.done, day);
  if (state.open && !full100) full100 = i;
  launched ||= state.launched;
}
assert.equal(state.total, 4 * 7 * 6 + 4 * 13 * 5 + 6 * 2 * 15 + 6 * 30 + 4 * (6 * 4 + 1));
assert(full100 >= 1 && full100 <= 4, 'vol op dag ' + full100); assert(launched);
// What the home screen promises: three players who only do their own part of eight every day get it full.
const only = {goal, members: ['p', 'q', 'r'].map(id => ({id})), rosters: Object.fromEntries(rocketDays.map(day => [day, ['p', 'q', 'r']])), days: Object.fromEntries(['p', 'q', 'r'].map(id => [id, Object.fromEntries(rocketDays.map((day, i) => [day, {'s-dag': 3, puzzle: 6, 's-week': Math.min(13, i + 1)}]))]))};
assert(countRocket(only, rocketLast).total >= goal, 'met ieders eigen deel en één weektaak per dag haal je het');
const lazy = {...only, days: {p: only.days.p, q: {}, r: {}}}; assert(!countRocket(lazy, rocketLast).open, 'in je eentje niet');
// Puzzles: three for a spark, at most twenty a day.
const count = puzzle => countRocket({...only, members: [{id: 'p'}], days: {p: {[rocketOpens]: {puzzle}}}}, rocketOpens).own.p;
assert.deepEqual([0, 2, 3, 59, 60, 400].map(count), [0, 0, 1, 19, 20, 20]);
// The windows: empty in the morning, you first, and in with eight sparks of your own.
{
  const day = '2026-12-31', week = {goal, members: ['a', 'b', 'c'].map(id => ({id})), rosters: {[day]: ['a', 'b', 'c']}, days: {a: {[day]: {'s-dag': 3, puzzle: 5}}, b: {[day]: {'s-dag': 1, puzzle: 60}}, c: {}}};
  const seats = seatsOf(countRocket(week, day), day, 'a');
  assert.deepEqual(seats.map(({id, own, in: inside}) => [id, own, inside]), [['a', 7, false], ['b', 22, true], ['c', 0, false]]);
  assert.deepEqual(toGo(week.days.a[day], 7), {quests: 0, puzzles: 1}); assert.deepEqual(toGo({}, 0), {quests: 3, puzzles: 6}); assert.deepEqual(toGo({'s-dag': 1}, 2), {quests: 2, puzzles: 6}); assert.deepEqual(toGo({'s-dag': 1}, 7), {quests: 0, puzzles: 3});
  assert(seatsOf(countRocket(week, '2027-01-01'), '2027-01-01', 'a').every(seat => !seat.in), 'de volgende ochtend is iedereen eruit');
  // Full: now it is about the last job. Launched: everybody is in.
  const last = countRocket({...week, goal: 20}, day), jobs = seatsOf(last, day, 'a'); assert(last.open && jobs.every(({job}) => job)); assert(seatsOf({...last, launched: day}, day, 'a').every(seat => seat.in));
}
// The final: everybody another job, on one day, and only once the rocket is full.
for (const day of rocketDays.slice(1)) assert.equal(new Set(jobsOf(data.rosters[rocketOpens], day).map(({job}) => job.id)).size, 4);
const early = structuredClone(data); early.goal = 9999; assert.equal(countRocket(early, rocketLast).launched, null);
const one = structuredClone(data); for (const day of rocketDays) one.days[one.me][day] = {...one.days[one.me][day], 'renner-run': 1, 'blokken-punten': 1, 'post-rij': 1, 'tuin-gaaf': 1, 'bus-gaafst': 1, 'hoeve-lever': 1};
one.goal = 200; assert.equal(countRocket(one, rocketLast).launched, null, 'één haalt zijn opdracht niet');
// The prizes: each once, 650 XP together, and only for who helped.
let prizes = rewardsOf(state, data.me);
assert(prizes.length === 4 && prizes.every(({ready}) => ready)); assert.equal(prizes.reduce((sum, {xp}) => sum + xp, 0), 650);
assert(rewardsOf(state, data.me, {trap1: true, trap2: true, trap3: true, eind: true}).every(({ready, claimed}) => !ready && claimed));
assert(rewardsOf(state, 'niemand').every(({ready}) => !ready));
// Three players: one trio, a smaller goal for the day, and it still works.
assert.equal(pairsOf(['a', 'b', 'c'], rocketOpens)[0].length, 3); assert.equal(teamQuests[rocketOpens].count([{}, {}, {}]).target, 15);
// Somebody who does not play: the day itself waits for them, the next morning it counts for who was there.
const away = structuredClone(data), gone = data.rosters[rocketOpens].find(id => id !== data.me); delete away.days[gone]['2026-12-29'];
const that = countRocket(away, '2026-12-29').per['2026-12-29'], later = countRocket(away, '2026-12-30').per['2026-12-29'];
assert(that.duos.filter(({done}) => done).length === 1, 'die dag zelf nog niet'); assert(later.team.done && later.duos.every(({done}) => done) && later.team.there.length === 3, 'de dag erna wel');
const alone = structuredClone(data); for (const {id} of data.members) if (id !== data.me) alone.days[id] = {}; assert(!countRocket(alone, rocketLast).launched, 'in je eentje kan het niet');
// What a phone sends: the counts of the pass and of the side games, the day quests that are done, and the chain.
const mine = tallyOf({days: {[rocketOpens]: {puzzle: 30, care: 9, daily: 1, 'hoeve-lever': 9, 'renner-run': 5}}, events: {'week-klaar': 4}}, {week: rocketWeek, days: {[rocketOpens]: {'renner-run': 700}}, chains: {[rocketOpens]: [[5, 1]]}, rounds: {[rocketOpens]: [512]}}, rocketOpens);
assert.deepEqual(mine, {[rocketOpens]: {puzzle: 30, 'hoeve-lever': 9, 'renner-run': 700, 's-dag': 3, 's-week': 4, keten: [[5, 1]], rondes: [512]}});
// Two devices at once never undo each other.
at(rocketLast, '18:00:00'); await turn(2, {[rocketLast]: {puzzle: 20}}); data = await turn(2, {[rocketLast]: {puzzle: 13, 'post-rij': 40}});
assert.deepEqual([data.days[data.me][rocketLast].puzzle, data.days[data.me][rocketLast]['post-rij'], data.days[data.me][rocketLast].keten.length], [20, 40, 6]);
// After Sunday you can still look and collect, but nothing is added any more.
at('2027-01-05'); data = await turn(0, {'2027-01-05': {puzzle: 9}}); assert(!data.days[data.me]['2027-01-05']); assert.equal(countRocket(data, data.today).launched, launched);
console.log('De vuurpijl klopt: vier spelers, een hele week, vol op dag ' + (full100 + 1) + ' en gelanceerd op ' + launched + '.');
