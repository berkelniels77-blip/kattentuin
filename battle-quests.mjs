// Battlepass quests for every game in the hub. The week's theme brings its own Katten Tuin quests
// (themes.json); these come on top. Each week picks two quests per game from a pool, so weeks differ.
// Pure: no DOM or storage, so tools/test-pass.mjs can check it in Node.

// Weeks before this one had no game quests; their archive stays as it was.
export const questStart = '2026-12-14';

export const questGroups = [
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
      list.push({id: 'g-' + group + '-' + key, group, ...quest});
    }
  });
  list.push(bonus);
  return list;
}

// Everything to show in the pass for one week: the theme's quests first, then the games.
export function allQuests(week, weekId) {
  return [...(week?.theme?.quests || []).map(quest => ({...quest, group: 'tuin'})), ...gameQuests(weekId)];
}

const sideGames = ['hoeve', 'blokken', 'renner', 'bus'];
const kindPattern = /^(hoeve|blokken|renner|bus)-[a-z]{2,12}$/;

// Copies the side games' tally (questlog.mjs) into the week. Counts only ever go up, so reading the
// same tally twice changes nothing. Also counts how many of the 5 games were played this week.
export function applyQuestLog(week, weekId, log) {
  if (!week?.events) return false;
  let changed = false;
  if (log?.week === weekId && log.counts && typeof log.counts === 'object') {
    for (const [kind, raw] of Object.entries(log.counts)) {
      if (!kindPattern.test(kind)) continue;
      const n = Math.min(10_000_000, Math.floor(Number(raw)));
      if (!(n > 0) || (week.events[kind] || 0) >= n) continue;
      week.events[kind] = n;
      changed = true;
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
  (week?.events?.[quest.event] || 0) >= quest.target ? 'ready' : 'open';
