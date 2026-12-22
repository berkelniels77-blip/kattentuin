// Battlepass quests for every game in the hub. The week's theme brings its own Katten Tuin quests
// (themes.json); these come on top. Each week picks two quests per game from a pool, so weeks differ.
// Pure: no DOM or storage, so tools/test-pass.mjs can check it in Node.

// Weeks before this one had no game quests; their archive stays as it was.
export const questStart = '2026-12-14';

import {claimQuest, questEvents} from './economy.mjs';

export const questGroups = [
  {id: 'dag', name: 'Vandaag'},
  {id: 'tuin', name: 'Katten Tuin'},
  {id: 'hoeve', name: 'Kattenhoeve', href: './boerderij/'},
  {id: 'blokken', name: 'Blokkendoos', href: './spellen/blokken/'},
  {id: 'renner', name: 'Tuinrenner', href: './spellen/renner/'},
  {id: 'bus', name: 'Kattenbus', href: './spellen/bus/'},
  {id: 'bonus', name: 'Bonus'}
];

const pools = {
  hoeve: [
    {key: 'oogst', event: 'hoeve-oogst', target: 30, xp: 30, label: 'Oogst 30 gewassen op je akkers'},
    {key: 'lever', event: 'hoeve-lever', target: 4, xp: 35, label: 'Lever 4 bestellingen bij het bord'},
    {key: 'dier', event: 'hoeve-dier', target: 10, xp: 25, label: 'Haal 10 eieren, melk of wol op'},
    {key: 'maak', event: 'hoeve-maak', target: 8, xp: 30, label: 'Maak 8 producten in de werkplaatsen'}
  ],
  blokken: [
    {key: 'rijen', event: 'blokken-rijen', target: 20, xp: 30, label: 'Maak 20 rijen vol'},
    {key: 'punten', event: 'blokken-punten', target: 1000, xp: 35, label: 'Haal 1.000 punten in één potje'},
    {key: 'dubbel', event: 'blokken-dubbel', target: 3, xp: 30, label: 'Ruim 3 keer twee rijen tegelijk op'},
    {key: 'potjes', event: 'blokken-potjes', target: 3, xp: 20, label: 'Speel 3 potjes tot de doos vol is'}
  ],
  renner: [
    {key: 'vis', event: 'renner-vis', target: 60, xp: 30, label: 'Vang 60 vissen'},
    {key: 'run', event: 'renner-run', target: 500, xp: 35, label: 'Ren 500 meter in één run'},
    {key: 'meters', event: 'renner-meters', target: 2000, xp: 30, label: 'Ren in totaal 2.000 meter'},
    {key: 'runs', event: 'renner-runs', target: 5, xp: 20, label: 'Doe 5 runs door de tuin'}
  ],
  bus: [
    {key: 'levels', event: 'bus-levels', target: 4, xp: 35, label: 'Speel 4 levels uit'},
    {key: 'katten', event: 'bus-katten', target: 100, xp: 30, label: 'Breng 100 katten naar de bus'},
    {key: 'bussen', event: 'bus-bussen', target: 15, xp: 25, label: 'Laat 15 volle bussen vertrekken'}
  ]
};
// From the Christmas week on the weekly quests are long hauls: the whole week's play, for more XP.
// Earlier weeks keep their old goals, so the archive does not change.
const hardStart = '2026-12-21';
const hard = {
  oogst: [250, 'Oogst 250 gewassen op je akkers'], lever: [25, 'Lever 25 bestellingen bij het bord'],
  dier: [60, 'Haal 60 eieren, melk of wol op'], maak: [40, 'Maak 40 producten in de werkplaatsen'],
  rijen: [200, 'Maak 200 rijen vol'], punten: [2000, 'Haal 2.000 punten in één potje'],
  dubbel: [35, 'Ruim 35 keer twee rijen tegelijk op'], potjes: [15, 'Speel 15 potjes tot de doos vol is'],
  vis: [600, 'Vang 600 vissen'], run: [1000, 'Ren 1.000 meter in één run'],
  meters: [15000, 'Ren in totaal 15.000 meter'], runs: [30, 'Doe 30 runs door de tuin'],
  levels: [25, 'Speel 25 levels uit'], katten: [600, 'Breng 600 katten naar de bus'], bussen: [100, 'Laat 100 volle bussen vertrekken']
};
const hardXp = 60;

// Daily challenges: one short but hard goal per game, every day. All of them on five days plus the weekly quests
// is enough for level 40 (tools/test-pass.mjs checks that). Only running totals, no "in one game" records.
export const dailyStart = '2026-12-21';
export const dailyXp = 30;
const dailyPools = [
  [{event: 'puzzle', target: 4, label: 'Katten Tuin: los 4 puzzels op'}, {event: 'puzzle', target: 5, label: 'Katten Tuin: los 5 puzzels op'},
    {event: 'puzzle', target: 6, label: 'Katten Tuin: los 6 puzzels op'}],
  [{event: 'hoeve-oogst', target: 40, label: 'Kattenhoeve: oogst 40 gewassen'}, {event: 'hoeve-lever', target: 4, label: 'Kattenhoeve: lever 4 bestellingen'},
    {event: 'hoeve-dier', target: 10, label: 'Kattenhoeve: haal 10 eieren, melk of wol op'}, {event: 'hoeve-maak', target: 7, label: 'Kattenhoeve: maak 7 producten'}],
  [{event: 'blokken-rijen', target: 25, label: 'Blokkendoos: maak 25 rijen vol'}, {event: 'blokken-dubbel', target: 5, label: 'Blokkendoos: ruim 5 keer twee rijen tegelijk op'}],
  [{event: 'renner-vis', target: 80, label: 'Tuinrenner: vang 80 vissen'}, {event: 'renner-meters', target: 2500, label: 'Tuinrenner: ren samen 2.500 meter'}],
  [{event: 'bus-levels', target: 4, label: 'Kattenbus: speel 4 levels uit'}, {event: 'bus-katten', target: 110, label: 'Kattenbus: breng 110 katten naar de bus'},
    {event: 'bus-bussen', target: 18, label: 'Kattenbus: laat 18 volle bussen vertrekken'}]
];
const isDay = day => typeof day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(day);
export function dailyQuests(day) {
  if (!isDay(day) || day < dailyStart) return [];
  const index = Math.floor(Date.parse(day + 'T00:00:00Z') / 86400000);
  return dailyPools.map((pool, i) => {
    const quest = pool[(index + i) % pool.length];
    return {id: 'd-' + day + '-' + quest.event, group: 'dag', day, xp: dailyXp, ...quest};
  });
}
// A finished challenge that was not claimed in time is paid out by itself on a later day.
export function settleDays(week, today) {
  let xp = 0;
  for (const day of Object.keys(week?.days || {})) {
    if (day >= today) continue;
    const quests = dailyQuests(day);
    for (const quest of quests) xp += claimQuest(week, quest.id, quests)?.xp || 0;
  }
  return xp;
}
const bonus = {id: 'g-bonus-alles', group: 'bonus', event: 'games', target: 5, xp: 50, label: 'Speel deze week alle 5 spellen'};
const weekMs = 7 * 86400000;

export function gameQuests(weekId) {
  if (typeof weekId !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(weekId) || weekId < questStart) return [];
  const index = Math.floor(Date.parse(weekId + 'T00:00:00Z') / weekMs);
  const list = [];
  Object.entries(pools).forEach(([group, pool], offset) => {
    const first = (index + offset) % pool.length;
    for (const step of [0, 1]) {
      const {key, ...quest} = pool[(first + step) % pool.length];
      if (weekId >= hardStart) Object.assign(quest, {target: hard[key][0], label: hard[key][1], xp: hardXp});
      list.push({id: 'g-' + group + '-' + key, group, ...quest});
    }
  });
  list.push(bonus);
  return list;
}

// Everything to show in the pass for one week: the theme's quests first, then the games.
export function allQuests(week, weekId, today) {
  return [...dailyQuests(today), ...(week?.theme?.quests || []).map(quest => ({...quest, group: 'tuin'})), ...gameQuests(weekId)];
}

const sideGames = ['hoeve', 'blokken', 'renner', 'bus'];
const kindPattern = /^(hoeve|blokken|renner|bus)-[a-z]{2,12}$/;

// Copies the side games' tally (questlog.mjs) into the week. Counts only ever go up, so reading the
// same tally twice changes nothing. Also counts how many of the 5 games were played this week.
function copyCounts(target, counts) {
  let changed = false;
  if (!counts || typeof counts !== 'object') return false;
  for (const [kind, raw] of Object.entries(counts)) {
    if (!kindPattern.test(kind)) continue;
    const n = Math.min(10_000_000, Math.floor(Number(raw)));
    if (!(n > 0) || (target[kind] || 0) >= n) continue;
    target[kind] = n;
    changed = true;
  }
  return changed;
}
export function applyQuestLog(week, weekId, log) {
  if (!week?.events) return false;
  let changed = false;
  if (log?.week === weekId && log.counts && typeof log.counts === 'object') {
    changed = copyCounts(week.events, log.counts);
    const end = new Date(Date.parse(weekId + 'T00:00:00Z') + weekMs).toISOString().slice(0, 10);
    for (const [day, counts] of Object.entries(log.days || {})) {
      if (isDay(day) && day >= weekId && day < end) changed = copyCounts((week.days ||= {})[day] ||= {}, counts) || changed;
    }
  }
  const played = ((week.events.puzzle || 0) > 0 ? 1 : 0) +
    sideGames.filter(game => Object.keys(week.events).some(kind => kind.startsWith(game + '-') && week.events[kind] > 0)).length;
  if (played > (week.events.games || 0)) {
    week.events.games = played;
    changed = true;
  }
  return changed;
}

export const questState = (week, quest) => week?.questClaims?.[quest.id] ? 'claimed' :
  (questEvents(week, quest)?.[quest.event] || 0) >= quest.target ? 'ready' : 'open';
