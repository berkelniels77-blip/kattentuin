// Battlepass quests for every game in the hub. The week's theme brings its own Katten Tuin quests
// (themes.json); these come on top. Each week picks two quests per game from a pool, so weeks differ.
// Pure: no DOM or storage, so tools/test-pass.mjs can check it in Node.

// Weeks before this one had no game quests; their archive stays as it was.
export const questStart = '2026-12-14';

import {claimQuest, questEvents} from './economy.mjs';

export const questGroups = [
  {id: 'tuin', name: 'Puzzels'},
  {id: 'hoeve', name: 'Kattenhoeve', href: './boerderij/'},
  {id: 'blokken', name: 'Blokkendoos', href: './spellen/blokken/'},
  {id: 'renner', name: 'Tuinrenner', href: './spellen/renner/'},
  {id: 'bus', name: 'Kattenbus', href: './spellen/bus/'},
  {id: 'post', name: 'Kattenpost', href: './spellen/post/'},
  {id: 'overal', name: 'Overal en nergens'},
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

// Daily challenges: twenty short goals, four per game, every day, for a little XP each. All of them on
// five days plus the weekly quests is enough for level 40 (tools/test-pass.mjs checks that).
// Only running totals, no "in one game" records. Each goal walks through its targets day by day.
export const dailyStart = '2026-12-21';
export const dailyXp = 8;
const dailyPools = {
  tuin: [['puzzle', [2], 'Los {n} puzzels op'], ['puzzle', [5, 6, 4], 'Los {n} puzzels op'],
    ['care', [4, 3], 'Verzorg je capibara {n} keer'], ['daily', [1], 'Haal je dagcadeau op']],
  hoeve: [['hoeve-oogst', [30, 40, 35], 'Oogst {n} gewassen'], ['hoeve-lever', [3, 4], 'Lever {n} bestellingen'],
    ['hoeve-dier', [10, 8, 12], 'Haal {n} eieren, melk of wol op'], ['hoeve-maak', [5, 7, 6], 'Maak {n} producten']],
  blokken: [['blokken-rijen', [10, 12], 'Maak {n} rijen vol'], ['blokken-rijen', [25, 30], 'Maak {n} rijen vol'],
    ['blokken-dubbel', [5, 4, 6], 'Ruim {n} keer twee rijen tegelijk op'], ['blokken-potjes', [2, 3], 'Speel {n} potjes tot de doos vol is']],
  renner: [['renner-vis', [30, 40], 'Vang {n} vissen'], ['renner-vis', [80, 100, 90], 'Vang {n} vissen'],
    ['renner-meters', [2500, 3000, 2000], 'Ren samen {n} meter'], ['renner-runs', [4, 5], 'Doe {n} runs door de tuin']],
  bus: [['bus-levels', [2], 'Speel {n} levels uit'], ['bus-levels', [4, 5], 'Speel {n} levels uit'],
    ['bus-katten', [100, 120], 'Breng {n} katten naar de bus'], ['bus-bussen', [18, 20, 15], 'Laat {n} volle bussen vertrekken']]
};
const isDay = day => typeof day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(day);
export function dailyQuests(day) {
  if (!isDay(day) || day < dailyStart) return [];
  const index = Math.floor(Date.parse(day + 'T00:00:00Z') / 86400000);
  return Object.entries(dailyPools).flatMap(([group, pool]) => pool.map(([event, targets, label], i) => {
    const target = targets[(index + i) % targets.length];
    return {id: 'd-' + day + '-' + event + '-' + target, group, day, event, target, xp: dailyXp,
      label: label.replace('{n}', target.toLocaleString(globalThis.Language?.locale || 'nl-NL'))};
  }));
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
// From the last week of 2026 on the weekly quests are no counting any more ("solve 30 puzzles"): each one asks for a trick,
// a gamble or a riddle. They replace the quests of the theme too. run: so many times in a row, and one mistake starts it
// again. secret: only a riddle, and what it was once you have found it. `later`: the name after New Year.
export const originalStart = '2026-12-28';
const original = [
  {key: 'schoon', group: 'tuin', event: 'tuin-schoon', target: 5, run: true, name: 'Schone lei', label: 'Los 5 nieuwe puzzels achter elkaar op zonder één fout'},
  {key: 'flits', group: 'tuin', event: 'tuin-flits', target: 5, name: 'Voor de klok', label: 'Los 5 nieuwe puzzels op zolang de bliksem nog +6 geeft'},
  {key: 'nacht', group: 'tuin', event: 'tuin-nacht', target: 3, name: 'Nachtploeg', label: 'Los 3 nieuwe puzzels op na tien uur ’s avonds'},
  {key: 'topdag', group: 'hoeve', event: 'dag-lever', target: 8, name: 'Oudejaarsinkoop', later: 'Marktdag', label: 'Lever 8 bestellingen op één dag'},
  {key: 'leeg', group: 'blokken', event: 'blokken-leeg', target: 1, name: 'Grote schoonmaak', label: 'Speel de doos helemaal leeg'},
  {key: 'drie', group: 'blokken', event: 'blokken-drie', target: 3, name: 'Knaller', label: 'Ruim 3 keer drie rijen op met één blok'},
  {key: 'dieet', group: 'renner', event: 'renner-dieet', target: 300, name: 'Goede voornemens', later: 'Op dieet', label: 'Ren 300 meter zonder één vis te pakken'},
  {key: 'gaaf', group: 'bus', event: 'bus-gaaf', target: 5, run: true, name: 'Geen krasje', label: 'Haal 5 levels achter elkaar zonder te botsen'},
  {key: 'rij', group: 'post', event: 'post-rij', target: 25, name: 'Op dreef', label: 'Bezorg 25 dozen achter elkaar'},
  {key: 'vloer', group: 'post', event: 'post-leeg', target: 5, name: 'Lege vloer', label: 'Bezorg 5 keer alles, tot er geen doos meer ligt'},
  {key: 'vijfkamp', group: 'overal', event: 'dag-vijf', target: 3, name: 'Vijfkamp', label: 'Speel op 3 dagen 5 verschillende spellen'},
  {key: 'record', group: 'overal', event: 'spel-record', target: 1, name: 'Alles of niets', label: 'Verbeter je record in Blokkendoos, Tuinrenner of Kattenpost'},
  {key: 'raadsel', group: 'overal', event: 'tuin-aai', target: 12, secret: 'Aai je kat op het beginscherm, één keer voor elke slag', name: 'Geheime taak', label: 'De klok slaat twaalf. Jij ook, maar dan heel zacht, op iets wat spint.'}
];
const originalXp = 50, finale = {id: 'w-finale', group: 'bonus', event: 'week-klaar', target: 10, xp: 110, finale: true, name: 'De finale', label: 'Haal 10 van deze 13 taken'};
const originalQuests = weekId => [...original.map(({key, later, ...quest}) => ({id: 'w-' + key, key, xp: originalXp, ...quest, name: weekId > originalStart && later || quest.name})), finale];
// What follows from the other counts: the best day, how many days were full, and how many quests are done.
const recordKinds = ['blokken-record', 'renner-record', 'post-record'], dayGames = ['hoeve', 'blokken', 'renner', 'bus', 'post'];
export const gamesOn = day => (day?.puzzle > 0 ? 1 : 0) + dayGames.filter(game => Object.keys(day || {}).some(kind => kind.startsWith(game + '-') && day[kind] > 0)).length;
function deriveCounts(week, weekId) {
  if (weekId < originalStart) return false;
  const days = Object.values(week.days || {}), events = week.events, before = JSON.stringify(events);
  const up = (kind, n) => { if (n > (events[kind] || 0)) events[kind] = n; };
  up('dag-lever', Math.max(0, ...days.map(day => day['hoeve-lever'] || 0)));
  up('dag-vijf', days.filter(day => gamesOn(day) >= 5).length);
  up('spel-record', recordKinds.reduce((sum, kind) => sum + (events[kind] || 0), 0));
  up(finale.event, original.filter(({event, target}) => (events[event] || 0) >= target).length);
  return before !== JSON.stringify(events);
}

const bonus = {id: 'g-bonus-alles', group: 'bonus', event: 'games', target: 5, xp: 50, label: 'Speel deze week alle 5 spellen'};
const weekMs = 7 * 86400000;

export function gameQuests(weekId) {
  if (typeof weekId !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(weekId) || weekId < questStart) return [];
  if (weekId >= originalStart) return originalQuests(weekId);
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
  return [...dailyQuests(today), ...(weekId >= originalStart ? [] : week?.theme?.quests || []).map(quest => ({...quest, group: 'tuin'})), ...gameQuests(weekId)];
}

const sideGames = ['hoeve', 'blokken', 'renner', 'bus'];
const kindPattern = /^(hoeve|blokken|renner|bus|post|tuin)-[a-z]{2,12}$/;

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
  return deriveCounts(week, weekId) || changed;
}

export const questState = (week, quest) => week?.questClaims?.[quest.id] ? 'claimed' :
  (questEvents(week, quest)?.[quest.event] || 0) >= quest.target ? 'ready' : 'open';
