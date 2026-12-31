// The rocket of New Year: everybody who plays fills one rocket together, in the week of 28 December 2026. This file holds
// the rules: how many sparks everything brings in, who plays with whom, and what has to be done today. The server
// (cloudflare/accounts) only keeps what everybody did per day; every phone counts it all up in the same way.
// Pure: no DOM and no storage, so tools/test-vuurpijl.mjs can play a whole week.
import {questEvents} from './economy.mjs';
import {dailyQuests} from './battle-quests.mjs';

export const rocketWeek = '2026-12-28', rocketOpens = '2026-12-28', rocketLast = '2027-01-03';
export const sparks = {day: 2, week: 5, duo: 15, team: 30, puzzle: 1}, dayMost = 3;
// Three new puzzles give a spark, up to twenty a day: just playing counts, but nobody fills the rocket alone.
export const puzzlesPer = 3, puzzleMost = 20, puzzleSparks = puzzles => Math.min(puzzleMost, Math.floor((puzzles || 0) / puzzlesPer));
// Everybody's own part of a day. With this many sparks of your own you get in the rocket.
export const share = 8, goal = 275;
export const prize = {id: 'capibara', name: 'Capibara', art: 'skin-capibara.svg', from: 'Samen gelanceerd in de week van Oud en Nieuw.'};
export const stages = [{at: .25, xp: 50}, {at: .5, xp: 50}, {at: .75, xp: 50}], launchXp = 500;
const dayNumber = day => Date.parse(day + 'T00:00:00Z') / 86400000;
export const rocketDays = Array.from({length: 7}, (_, i) => new Date((dayNumber(rocketWeek) + i) * 86400000).toISOString().slice(0, 10));

// What a day of a player holds. Everything else is left out, on the phone and on the server.
export const kinds = ['s-dag', 's-week', 'puzzle', 'tuin-gaaf', 'hoeve-lever', 'hoeve-oogst', 'hoeve-dier', 'hoeve-maak', 'blokken-punten', 'blokken-rijen', 'renner-run', 'renner-vis', 'bus-levels', 'bus-gaafst', 'post-punten', 'post-rij'];
const of = (day, kind) => day?.[kind] || 0, sum = list => list.reduce((a, b) => a + b, 0);
const games = [
  {id: 'tuin', name: 'Puzzels', kind: 'puzzle', target: 7}, {id: 'hoeve', name: 'Kattenhoeve', kind: 'hoeve-lever', target: 5},
  {id: 'blokken', name: 'Blokkendoos', kind: 'blokken-punten', target: 700}, {id: 'renner', name: 'Tuinrenner', kind: 'renner-run', target: 400},
  {id: 'bus', name: 'Kattenbus', kind: 'bus-levels', target: 4}, {id: 'post', name: 'Kattenpost', kind: 'post-punten', target: 3500}
];
export const gamesPlayed = day => ['puzzle', 'hoeve-', 'blokken-', 'renner-', 'bus-', 'post-'].filter(game => Object.keys(day || {}).some(kind => kind.startsWith(game) && of(day, kind) > 0)).length;

// ---------- The kinds of quests. Each gives {value, target, done, each: what everybody has of it} ----------
const all = (kind, target) => days => { const each = days.map(day => Math.min(target, of(day, kind))); return {value: sum(each), target: target * days.length, done: each.every(n => n >= target), each}; };
const together = (kind, share) => days => { const each = days.map(day => of(day, kind)), target = share * days.length, value = Math.min(target, sum(each)); return {value, target, done: value >= target, each}; };
// Every round of the day counts: one sets a score and the other aims at it.
const twins = (least, apart) => days => {
  const rounds = days.map(day => (day?.rondes || []).filter(score => score >= least)), each = days.map(day => Math.max(0, ...(day?.rondes || []))), ready = rounds.filter(list => list.length).length;
  let gap = null;
  if (ready === days.length) for (const low of rounds.flat()) {
    const above = rounds.map(list => Math.min(...list.filter(score => score >= low)));
    if (above.every(Number.isFinite)) gap = Math.min(gap ?? Infinity, Math.max(...above) - low);
  }
  return {value: ready, target: days.length, done: gap !== null && gap <= apart * (days.length - 1 || 1), each, gap};
};
// One chain of everybody: puzzles without a mistake after each other, whoever solves them. One mistake and it breaks.
const chain = share => days => {
  const links = days.flatMap((day, who) => (day?.keten || []).map(([at, good]) => ({at, good, who}))).sort((a, b) => a.at - b.at);
  let now = 0, best = 0;
  for (const {good} of links) best = Math.max(best, now = good ? now + 1 : 0);
  const target = share * days.length;
  return {value: Math.min(target, best >= target ? best : now), target, done: best >= target, each: days.map((_, who) => links.filter(link => link.who === who && link.good).length), broken: links.length > 0 && !links.at(-1).good};
};
// Everybody shines in a game of their own: no two in the same one.
const corners = days => {
  const can = days.map(day => games.filter(game => of(day, game.kind) >= game.target).map(game => game.id)), taken = new Map();
  const seat = (who, seen) => can[who].some(id => !seen.has(id) && (seen.add(id), !taken.has(id) || seat(taken.get(id), seen)) && (taken.set(id, who), true));
  const most = Math.min(days.length, games.length), value = days.filter((_, who) => seat(who, new Set())).length;
  return {value, target: most, done: value >= most, each: days.map((_, who) => [...taken.values()].includes(who) ? 1 : 0), where: days.map((_, who) => [...taken].find(([, one]) => one === who)?.[0])};
};
const fullTable = days => { const each = days.map(gamesPlayed); return {value: sum(each.map(n => Math.min(4, n))), target: 4 * days.length, done: each.every(n => n >= 4), each}; };

// One for every pair and one for the whole group, a day each.
export const duoQuests = {
  '2026-12-28': {id: 'warmdraaien', game: 'tuin', name: 'Warmdraaien', text: 'Los allebei 6 nieuwe puzzels op', count: all('puzzle', 6)},
  '2026-12-29': {id: 'estafette', game: 'renner', name: 'Estafette', text: 'Ren allebei 600 meter in één run', count: all('renner-run', 600)},
  '2026-12-30': {id: 'tweeling', game: 'blokken', name: 'Tweeling', text: 'Haal in de Blokkendoos allebei minstens 500 punten, met hoogstens 50 verschil. Elke ronde van vandaag telt', count: twins(500, 50)},
  '2026-12-31': {id: 'blik', game: 'bus', name: 'Zonder blikschade', text: 'Haal samen 8 buslevels zonder te botsen', count: together('bus-gaafst', 4)},
  '2027-01-01': {id: 'nieuwjaarspost', game: 'post', name: 'Nieuwjaarspost', text: 'Haal samen 12.000 punten in Kattenpost, elk met je beste ronde', count: together('post-punten', 6000)},
  '2027-01-02': {id: 'vertrouwen', game: 'tuin', name: 'Blind vertrouwen', text: 'Los samen 16 nieuwe puzzels op zonder fout', count: together('tuin-gaaf', 8)},
  '2027-01-03': {id: 'marktkoopman', game: 'hoeve', name: 'Marktkooplui', text: 'Lever samen 14 bestellingen', count: together('hoeve-lever', 7)}
};
export const teamQuests = {
  '2026-12-28': {id: 'levering', game: 'hoeve', name: 'Vuurwerkbestelling', text: 'Lever samen {n} bestellingen', count: together('hoeve-lever', 5)},
  '2026-12-29': {id: 'vangst', game: 'renner', name: 'De grote vangst', text: 'Vang samen {n} vissen', count: together('renner-vis', 165)},
  '2026-12-30': {id: 'ketting', game: 'tuin', name: 'De ketting', text: 'Los samen {n} nieuwe puzzels op rij op. Maakt iemand een fout, dan breekt de ketting', count: chain(3)},
  '2026-12-31': {id: 'hoeken', name: 'Ieder zijn hoek', text: 'Blink allemaal uit in een ander spel', count: corners},
  '2027-01-01': {id: 'volle-bak', name: 'Volle bak', text: 'Speel allemaal vier verschillende spellen', count: fullTable},
  '2027-01-02': {id: 'toren', game: 'blokken', name: 'De blokkentoren', text: 'Maak samen {n} rijen vol', count: together('blokken-rijen', 40)},
  '2027-01-03': {id: 'slotakkoord', game: 'tuin', name: 'Slotakkoord', text: 'Los samen {n} nieuwe puzzels op', count: together('puzzle', 7)}
};
// The final: everybody a heavy job of their own, all on the same day. The next day everybody gets another one.
export const finalJobs = [
  {id: 'renner', game: 'renner', text: 'Ren 800 meter in één run', kind: 'renner-run', target: 800}, {id: 'blokken', game: 'blokken', text: 'Haal 1.200 punten in de Blokkendoos', kind: 'blokken-punten', target: 1200},
  {id: 'post', game: 'post', text: 'Bezorg 35 dozen op rij', kind: 'post-rij', target: 35}, {id: 'tuin', game: 'tuin', text: 'Los 8 nieuwe puzzels op zonder fout', kind: 'tuin-gaaf', target: 8},
  {id: 'bus', game: 'bus', text: 'Haal 6 buslevels zonder te botsen', kind: 'bus-gaafst', target: 6}, {id: 'hoeve', game: 'hoeve', text: 'Lever 10 bestellingen', kind: 'hoeve-lever', target: 10}
];
export const cornerGames = games;

// Who plays with whom: everybody sits in a circle that turns one place a day, so you get another partner each time.
// With an odd number the last one joins the first pair.
export function pairsOf(roster, day) {
  const list = [...roster].sort(), turn = dayNumber(day) - dayNumber(rocketOpens);
  if (list.length < 2) return [];
  const spare = list.length % 2 ? list.splice(((turn % list.length) + list.length) % list.length, 1) : [], [first, ...ring] = list, shift = ((turn % ring.length) + ring.length) % ring.length;
  const around = [first, ...ring.slice(shift), ...ring.slice(0, shift)], pairs = Array.from({length: around.length / 2}, (_, i) => [around[i], around[around.length - 1 - i]]);
  pairs[0].push(...spare);
  return pairs;
}
export const jobsOf = (roster, day) => [...roster].sort().map((who, i) => ({who, job: finalJobs[(i + dayNumber(day)) % finalJobs.length]}));

// What you did, per day of the week: for the server and for your own count. week: that week in the pass, log: questlog.mjs.
export function tallyOf(week, log, today) {
  const out = {}, now = log?.week === rocketWeek ? log : null;
  for (const day of rocketDays) {
    if (day > today) break;
    const counts = {...now?.days?.[day], ...week?.days?.[day]}, line = {};
    for (const kind of kinds) if (counts[kind] > 0) line[kind] = Math.max(counts[kind], now?.days?.[day]?.[kind] || 0);
    const small = dailyQuests(day).filter(quest => (questEvents(week, quest)?.[quest.event] || 0) >= quest.target).length;
    if (small) line['s-dag'] = Math.min(dayMost, small);
    if (day === today && week?.events?.['week-klaar']) line['s-week'] = Math.min(13, week.events['week-klaar']);
    if (now?.chains?.[day]?.length) line.keten = now.chains[day];
    if (now?.rounds?.[day]?.length) line.rondes = now.rounds[day];
    if (Object.keys(line).length) out[day] = line;
  }
  return out;
}

// Once a day is over it only counts for who was there: somebody who did not play never holds up the others.
const present = (group, tally, over, least) => { const there = group.filter(id => gamesPlayed(tally(id)) > 0); return over && there.length >= least ? there : group; };

// data: {goal, members: [{id}], rosters: {day: [ids]}, days: {id: {day: tally}}}. today: the Dutch day.
export function countRocket(data, today) {
  const until = today < rocketLast ? today : rocketLast, ids = data.members.map(({id}) => id), own = Object.fromEntries(ids.map(id => [id, 0]));
  const tally = (id, day) => data.days[id]?.[day] || {}, per = {}, weekly = Object.fromEntries(ids.map(id => [id, 0]));
  let total = 0, launched = null;
  for (const day of rocketDays) {
    if (day > until) break;
    const roster = data.rosters[day] || [], line = per[day] = {roster, own: {}, duos: [], team: null, jobs: null};
    for (const id of ids) {
      const small = Math.min(dayMost, of(tally(id, day), 's-dag')) * sparks.day, done = Math.max(weekly[id], Math.min(13, of(tally(id, day), 's-week')));
      const gain = line.own[id] = small + (done - weekly[id]) * sparks.week + puzzleSparks(of(tally(id, day), 'puzzle'));
      weekly[id] = done; own[id] += gain; total += gain;
    }
    if (duoQuests[day]) line.duos = pairsOf(roster, day).map(pair => {
      const there = present(pair, id => tally(id, day), day < today, 1), count = duoQuests[day].count(there.map(id => tally(id, day)));
      if (count.done) { total += sparks.duo; for (const id of there) own[id] = (own[id] || 0) + sparks.duo / there.length; }
      return {pair, there, ...count};
    });
    const there = present(roster, id => tally(id, day), day < today, 2);
    if (teamQuests[day] && roster.length > 1) {
      line.team = {there, ...teamQuests[day].count(there.map(id => tally(id, day)))};
      if (line.team.done) { const gain = Math.round(sparks.team * roster.length / 4); total += gain; for (const id of there) own[id] = (own[id] || 0) + gain / there.length; }
    }
    line.total = total;
    if (total >= data.goal && roster.length) {
      line.jobs = jobsOf(roster, day).map(({who, job}) => ({who, job, value: Math.min(job.target, of(tally(who, day), job.kind)), done: of(tally(who, day), job.kind) >= job.target}));
      if (!launched && line.jobs.filter(({who}) => there.includes(who)).every(({done}) => done)) launched = day;
    }
  }
  return {total, goal: data.goal, part: Math.min(1, total / data.goal), own: Object.fromEntries(Object.entries(own).map(([id, n]) => [id, Math.round(n)])), per, launched, open: total >= data.goal, over: today > rocketLast};
}
// Who is in the rocket today: every morning it is empty, and whoever did a part of the day gets in. Once the rocket is full
// it is about the last job instead. You are always the first; somebody who is not on the list of today joins by playing.
export function seatsOf(state, today, me) {
  const line = state.per[today] || {roster: [], own: {}}, jobs = line.jobs, ids = [me, ...line.roster.filter(id => id !== me)];
  for (const [id, n] of Object.entries(line.own)) if (n > 0 && !ids.includes(id)) ids.push(id);
  return ids.filter(Boolean).slice(0, 6).map(id => {
    const job = jobs?.find(({who}) => who === id), part = state.launched ? 1 : jobs ? job ? job.value / job.job.target : 1 : Math.min(1, (line.own[id] || 0) / share);
    return {id, part, in: part >= 1, own: line.own[id] || 0, job: job?.job || null};
  });
}
// What you still have to do to get in, the shortest way: day quests first, and puzzles for the rest.
export function toGo(tally, own) {
  const left = Math.max(0, share - own), quests = Math.min(dayMost - Math.min(dayMost, of(tally, 's-dag')), Math.floor(left / sparks.day)), rest = left - quests * sparks.day;
  return {quests, puzzles: rest ? rest * puzzlesPer - of(tally, 'puzzle') % puzzlesPer : 0};
}
// What you may collect: `claims` is what you had already.
export function rewardsOf(state, me, claims = {}) {
  const helped = (state.own[me] || 0) > 0;
  return [...stages.map(({at, xp}, i) => ({id: 'trap' + (i + 1), at, need: Math.ceil(state.goal * at), xp, ready: state.total >= state.goal * at})), {id: 'eind', at: 1, need: state.goal, xp: launchXp, skin: prize, ready: !!state.launched}]
    .map(one => ({...one, ready: one.ready && helped && !claims[one.id], claimed: !!claims[one.id]}));
}
