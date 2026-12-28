// Battlepass checks: theme file, upgrade of a week that was already started, skins along the track,
// and the quests for every game.
// Runs in Node (CI) and in a browser page served from the repository root.
import {extras, kinds} from '../extras.mjs';
import {giveYearCat, midnight} from '../newyear.mjs';
import {givePresents, presents} from '../kerst.mjs';
import {dutchDay, event,giveGift,activeWeek,claimQuest,createState,themeFor,validateThemes} from '../economy.mjs';
import {allQuests,applyQuestLog,dailyQuests,settleDays,gameQuests,questStart,questState} from '../battle-quests.mjs';
import {claimMilestone,requiredXp,stageClaimStatus,stageCoins,stageCount,stagePrize} from '../pass-track.mjs';
import {itemForStage} from '../pass-items.mjs';

const raw = globalThis.process?.versions?.node
  ? JSON.parse((await import('node:fs')).readFileSync(new URL('../themes.json', import.meta.url), 'utf8'))
  : await (await fetch(new URL('../themes.json', import.meta.url))).json();

const failures = [];
const check = (ok, message) => { if (!ok) failures.push(message); };
const dayOf = iso => Date.parse(iso + 'T00:00:00Z') / 86400000;

const config = validateThemes(raw);
const plainConfig = {themes: config.themes.filter(theme => !theme.skin && !theme.passItems)};
const doom = config.themes.find(theme => theme.mood === 'doom');
check(doom, 'Er is geen doemsdag-thema.');

if (doom) {
  const monday = dayOf(doom.start);

  // 1. A player who opened the app earlier this week has a stand-in theme stored. It must be replaced, XP kept.
  const state = createState();
  state.weeks[doom.start] = {theme: themeFor(plainConfig, monday), xp: 37, claims: {}, questClaims: {puzzle2: true},
    events: {puzzle: 4, care: 1}};
  state.latestWeek = monday;
  const week = activeWeek(state, config, monday + 1);
  check(week.theme.name === doom.name, 'Opgeslagen standaardthema is niet vervangen door ' + doom.name + '.');
  check(week.xp === 37 && week.events.puzzle === 4 && week.questClaims.puzzle2, 'XP of voortgang ging verloren bij het vervangen.');

  // 2. A week with claims keeps its theme.
  const claimedState = createState();
  const stand = themeFor(plainConfig, monday);
  claimedState.weeks[doom.start] = {theme: stand, xp: 5, claims: {}, questClaims: {}, events: {}, track: {claimed: {1: true}}};
  claimedState.latestWeek = monday;
  check(activeWeek(claimedState, config, monday).theme.name === stand.name, 'Een week met claims kreeg toch een nieuw thema.');

  // 3. Weeks without a planned theme keep the same rotation as before.
  for (let i = 1; i <= 6; i++) {
    if (config.themes.some(theme => dayOf(theme.start) === monday + 7 * i)) continue;
    check(themeFor(config, monday + 7 * i).name === themeFor(plainConfig, monday + 7 * i).name, 'Rotatie van week +' + i + ' is veranderd.');
    check(!themeFor(config, monday + 7 * i).skin, 'Een standaardweek kreeg een skin.');
  }

  // 4. Every stage of the doom pass has a prize; skins go to the shop, items to the house.
  week.xp = requiredXp(stageCount);
  const heroes = doom.passItems.filter(item => item.type === 'Skin');
  check(heroes.length >= 4, 'Minder dan vier heldenkatten.');
  for (const item of doom.passItems) {
    const receipt = claimMilestone(state, week, item.stage);
    check(receipt, 'Level ' + item.stage + ' kon niet geclaimd worden.');
    if (item.type === 'Skin') {
      check(state.passSkins?.[item.id]?.art === 'skin-' + item.id + '.svg', item.id + ' staat niet bij de skins.');
      check(!Object.keys(state.passItems || {}).some(id => id.endsWith('-' + item.id)), item.id + ' kwam in het capibarahuis terecht.');
    } else {
      check(state.passItems?.['pass-' + doom.start + '-' + item.id], item.id + ' staat niet in het capibarahuis.');
    }
    check(stageClaimStatus(state, week, item.stage) === 'claimed', 'Level ' + item.stage + ' staat niet op geclaimd.');
  }
  check(!week.track.skin, 'Een heldenkat werd als eindskin van de week opgeslagen.');
  const finale = claimMilestone(state, week, stageCount);
  check(finale?.skin?.id === doom.skin.id && week.track.skin?.id === doom.skin.id, 'Level 40 gaf niet ' + doom.skin.name + '.');
  check(stagePrize(week, 8).skin, 'Level 8 geeft geen skin.');
}

// 4b. Kerstnacht: replaces a week that already started (also with claimed quests and tiers), every prize can be claimed.
const kerst = config.themes.find(theme => theme.mood === 'kerst');
check(kerst, 'Er is geen kerstthema.');
if (kerst) {
  const monday = dayOf(kerst.start), state = createState();
  state.weeks[kerst.start] = {theme: themeFor(plainConfig, monday), xp: 80, claims: {spark: true}, questClaims: {puzzle2: true}, events: {puzzle: 4}};
  state.latestWeek = monday;
  const week = activeWeek(state, config, monday + 1);
  check(week.theme.name === kerst.name && week.xp === 80 && week.claims.spark && week.questClaims.puzzle2, 'De begonnen week werd niet netjes de kerstpass.');
  week.xp = requiredXp(stageCount);
  for (const item of kerst.passItems) check(claimMilestone(state, week, item.stage), 'Kerstlevel ' + item.stage + ' kon niet geclaimd worden.');
  check(claimMilestone(state, week, stageCount)?.skin?.id === 'kerstman', 'Level 40 gaf niet de Kerstman.');
  check(Object.keys(state.passSkins).length >= 9 && Object.keys(state.passItems).length >= 12, 'Verwacht minstens 9 kerstkatten en 12 spullen.');
  // The present: once, and an earned skin stays as it was.
  check(giveGift(state) && state.passSkins.doemsnor?.art === 'skin-doemsnor.svg', 'Keizer Doemsnor werd niet cadeau gegeven.');
  check(!giveGift(state), 'Het cadeau werd twee keer gegeven.');
}

// 4b2. Oud en Nieuw: 6 cats, 4 extras, 12 things, and the cat of the new year for whoever comes by in time.
const eve = config.themes.find(theme => theme.mood === 'oudjaar');
check(eve?.start === '2026-12-28', 'De Oud-en-Nieuwpass begint niet op maandag 28 december.');
if (eve) {
  const state = createState(), week = activeWeek(state, config, dayOf(eve.start)), types = {};
  week.xp = requiredXp(stageCount);
  for (const item of eve.passItems) { types[item.type] = (types[item.type] || 0) + 1; check(claimMilestone(state, week, item.stage), 'Oud-en-Nieuwlevel ' + item.stage + ' kon niet geclaimd worden.'); }
  check(claimMilestone(state, week, stageCount)?.skin?.id === 'vadertijd', 'Level 40 gaf niet Vader Tijd.');
  check(Object.keys(state.passSkins).length === 6 && types.Extra === 4 && types.Meubel + types.Speelgoed + types.Accessoire === 12, 'Verwacht 6 katten, 4 extra’s en 12 spullen.');
  for (const item of eve.passItems) if (item.type === 'Extra') check(extras[item.id] && kinds[extras[item.id].kind], item.id + ' doet niets.');
  for (const [day, gets] of [['2026-12-31', false], ['2027-01-01', true], ['2027-01-10', true], ['2027-01-11', false]]) {
    const other = createState();
    check(giveYearCat(other, day) === gets && !!other.passSkins?.kat2027 === gets && !giveYearCat(other, day), 'De kat van 2027 klopt niet op ' + day + '.');
  }
  check(dutchDay(midnight) === dayOf('2027-01-01') && dutchDay(midnight - 1) === dayOf('2026-12-31'), 'Middernacht valt op het verkeerde moment.');
}

// 4b2b. The three presents for Christmas: one a day, the days before as well, the odd cat on 26 December only.
for (const [day, items, cat] of [['2026-12-23', 0, false], ['2026-12-24', 1, false], ['2026-12-25', 2, false], ['2026-12-26', 2, true], ['2026-12-27', 0, false]]) {
  const state = createState(), fresh = givePresents(state, day);
  check(fresh === items > 0 && Object.keys(state.passItems || {}).length === items && !!state.passSkins?.restjes === cat && !givePresents(state, day), 'De kerstcadeautjes kloppen niet op ' + day + '.');
  for (const id of Object.keys(state.passItems || {})) check(extras[id] && kinds[extras[id].kind], id + ' doet niets.');
}
{
  const state = createState();
  for (const {day} of presents) check(givePresents(state, day), 'Geen cadeautje op ' + day + '.');
  check(Object.keys(state.gifts).filter(name => name.startsWith('kerst-')).length === 3, 'Verwacht drie kerstcadeautjes.');
}

// 4b3. Casino: 4 cats, 3 styles of them, 3 clothes, 8 things and 4 extras. A style brings its cat along.
const casino = config.themes.find(theme => theme.mood === 'casino');
check(casino?.start === '2027-01-04', 'De Casinopass begint niet op maandag 4 januari.');
if (casino) {
  const state = createState(), week = activeWeek(state, config, dayOf(casino.start)), types = {};
  week.xp = requiredXp(stageCount);
  for (const item of casino.passItems) { types[item.type] = (types[item.type] || 0) + 1; check(claimMilestone(state, week, item.stage), 'Casinolevel ' + item.stage + ' kon niet geclaimd worden.'); }
  check(claimMilestone(state, week, stageCount)?.skin?.id === 'casinobaas', 'Level 40 gaf niet De Casinobaas.');
  check(JSON.stringify([types.Skin, types.Accessoire, types.Meubel + types.Speelgoed, types.Extra]) === '[6,3,8,4]', 'De Casinopass heeft niet het juiste aantal prijzen: ' + JSON.stringify(types));
  for (const item of casino.passItems) if (item.type === 'Extra') check(extras[item.id] && kinds[extras[item.id].kind], item.id + ' doet niets.');
}

// 4c. Daily challenges: twenty a day, counted per day, and enough XP for level 40.
{
  const day = '2026-12-22', next = '2026-12-23', id = '2026-12-21', list = dailyQuests(day);
  check(!dailyQuests('2026-12-20').length && list.length === 20 && new Set(list.map(q => q.id)).size === 20, 'Verwacht 20 challenges per dag vanaf de kerstweek.');
  check(JSON.stringify(list.map(q => q.event + q.target)) !== JSON.stringify(dailyQuests(next).map(q => q.event + q.target)), 'Twee dagen op rij zijn gelijk.');
  for (let i = 0; i < 24; i++) check(dailyQuests(new Date(Date.parse(day) + i * 86400000).toISOString().slice(0, 10))
    .every(q => q.label.length <= 70 && !/punten$|run$/.test(q.event)), 'Een challenge is ongeldig.');
  const state = createState(), week = activeWeek(state, config, dayOf(id)), counts = {};
  for (const quest of list) if (quest.group !== 'tuin') counts[quest.event] = Math.max(counts[quest.event] || 0, quest.target);
  applyQuestLog(week, id, {week: id, counts, days: {[day]: counts, '2027-02-01': counts}});
  check(!week.days['2027-02-01'], 'Een dag buiten de week telde mee.');
  check(list.filter(q => questState(week, q) === 'ready').length === 16, 'De spellen tellen niet mee voor vandaag.');
  check(dailyQuests(next).every(q => questState(week, q) === 'open'), 'Voortgang van gisteren telde mee voor vandaag.');
  for (let i = 0; i < 8; i++) event(state, config, dayOf(day), 'puzzle');
  check(claimQuest(week, list[0].id, list) && week.xp === 8 && !claimQuest(week, list[0].id, list), 'De puzzelchallenge werkt niet precies één keer.');
  check(settleDays(week, day) === 0 && settleDays(week, next) === 17 * 8 && settleDays(week, next) === 0, 'Niet-geclaimde challenges zijn niet één keer uitbetaald.');
  for (const id2 of ['2026-12-21']) for (const quest of gameQuests(id2)) for (let i = 0; i < 7; i++)
    for (const small of dailyQuests(new Date(Date.parse(id2) + i * 86400000).toISOString().slice(0, 10)))
      if (small.event === quest.event) check(quest.target >= 5 * small.target && quest.xp > small.xp, quest.label + ': weekdoel is niet veel zwaarder dan het dagdoel.');
  check(gameQuests('2026-12-14').every(quest => quest.target <= 2000 && quest.xp < 60 || quest.group === 'bonus'), 'De Doemsdag-week kreeg andere doelen.');
  const weekly = allQuests(week, id).reduce((sum, q) => sum + q.xp, 0), daily = list.reduce((sum, q) => sum + q.xp, 0);
  check(weekly + 5 * daily >= requiredXp(stageCount), 'Vijf volle dagen plus de weekopdrachten is te weinig voor level 40.');
  console.log('XP: week ' + weekly + ' + 5 dagen ' + 5 * daily + ' / nodig ' + requiredXp(stageCount));
}

// 4b. From 28 December every level without a prize gives coins, rising from 2 to 30.
for (const start of ['2026-12-28', '2027-01-04', '2027-01-11']) {
  const theme = config.themes.find(item => item.start === start) || {start, name: 'Leeg'};
  const week = {theme, xp: requiredXp(stageCount)}, state = {coins: 5}, coins = [];
  for (let stage = 2; stage <= stageCount; stage++) {
    check(stageClaimStatus(state, week, stage) === 'ready', start + ': level ' + stage + ' geeft niets.');
    const receipt = claimMilestone(state, week, stage);
    if (receipt?.coins) coins.push(receipt.coins);
    check(stageClaimStatus(state, week, stage) === 'claimed' && !claimMilestone(state, week, stage), start + ': level ' + stage + ' kan twee keer.');
  }
  check(coins[0] === 2 && coins.at(-1) === 30 && coins.every((n, i) => !i || n >= coins[i - 1]), start + ': muntjes lopen niet op van 2 naar 30.');
  check(state.coins === 5 + coins.reduce((a, b) => a + b, 0), start + ': muntjes zijn niet bijgeschreven.');
  console.log(start + ': ' + coins.join(' ') + ' = ' + (state.coins - 5));
}
check(stageCoins({theme: config.themes.find(theme => theme.start === '2026-12-21')}, 4) === 0, 'De Kerstpass kreeg ook muntjes.');
{
  const theme = config.themes.find(item => item.start === '2027-01-04'), week = {theme: {start: theme.start}, xp: requiredXp(5)}, state = {coins: 0};
  claimMilestone(state, week, 2); claimMilestone(state, week, 3);
  week.theme = theme;
  check(stageClaimStatus(state, week, 2) === 'ready' && stageClaimStatus(state, week, 3) === 'claimed', 'Een latere pass verliest een prijs.');
}

// 5. Older passes are unchanged.
const autumn = {theme: config.themes.find(theme => theme.start === '2026-11-02')};
check(itemForStage(autumn, 4)?.label === 'Eikelhoed', 'Herfstpass level 4 is veranderd.');
check(!stagePrize(autumn, 4).skin, 'Herfstpass level 4 werd een skin.');

// 6. Battlepass quests for every game: two per game each week, plus the bonus.
check(gameQuests('2026-12-07').length === 0, 'Weken vóór de spelopdrachten kregen toch opdrachten.');
const weekIds = ['2026-12-14', '2026-12-21'];
for (const id of weekIds) {
  const list = gameQuests(id);
  check(list.length === 9, id + ': verwacht 9 spelopdrachten, kreeg ' + list.length + '.');
  check(new Set(list.map(quest => quest.id)).size === list.length, id + ': dubbele opdracht-ID.');
  for (const group of ['hoeve', 'blokken', 'renner', 'bus'])
    check(list.filter(quest => quest.group === group).length === 2, id + ': ' + group + ' heeft geen 2 opdrachten.');
  check(list.every(quest => quest.id.startsWith('g-') && Number.isInteger(quest.target) && quest.target > 0 &&
    Number.isInteger(quest.xp) && quest.xp > 0 && quest.xp <= 60 && quest.label.length <= 70), id + ': een opdracht is ongeldig.');
  check(JSON.stringify(list) === JSON.stringify(gameQuests(id)), id + ': de keuze is niet vast.');
}
check(JSON.stringify(gameQuests('2026-12-14')) !== JSON.stringify(gameQuests('2026-12-21')), 'Twee weken op rij hebben dezelfde opdrachten.');
// 6b. From 28 December: thirteen original quests and a final, each one worth something, and the theme's counting quests are gone.
for (const id of ['2026-12-28', '2027-01-04', '2027-06-07']) {
  const list = gameQuests(id), last = list.at(-1), monday = dayOf(id), state = createState();
  check(list.length === 14 && new Set(list.map(q => q.id)).size === 14 && new Set(list.map(q => q.event)).size === 14, id + ': verwacht 13 eigen taken en een finale.');
  check(list.every(q => q.name && q.label.length <= 75 && q.target > 0), id + ': een taak mist een naam of doel.');
  const week = activeWeek(state, config, monday), shown = allQuests(week, id, id);
  check(shown.length === 34, id + ': oude themataken staan er nog tussen.');
  check(shown.reduce((sum, q) => sum + q.xp * (q.day ? 5 : 1), 0) >= requiredXp(stageCount), id + ': te weinig XP voor level 40.');
  check(list.reduce((sum, q) => sum + q.xp, 0) === 760, id + ': samen geen 760 XP.');
  // Five games on one day, three days long; the best day of orders; and the final counts the quests themselves.
  const full = {'hoeve-lever': 3, 'blokken-rijen': 2, 'renner-runs': 1, 'bus-katten': 9, 'post-play': 1}, days = {};
  for (let i = 0; i < 3; i++) days[new Date(Date.parse(id) + i * 86400000).toISOString().slice(0, 10)] = {...full};
  days[id]['hoeve-lever'] = 8; days[id]['bus-katten'] = 0;
  const log = {week: id, counts: {'renner-record': 1, 'tuin-schoon': 4, 'blokken-drie': 3, 'post-rij': 26, 'post-leeg': 5, 'blokken-leeg': 1, 'renner-dieet': 301}, days};
  applyQuestLog(week, id, log);
  const is = key => questState(week, list.find(q => q.key === key));
  check(is('vijfkamp') === 'open' && week.events['dag-vijf'] === 2, id + ': een dag met vier spellen telde als vijf.');
  check(is('topdag') === 'ready' && is('record') === 'ready' && is('schoon') === 'open', id + ': een afgeleide telling klopt niet.');
  check(week.events['week-klaar'] === 7 && questState(week, last) === 'open', id + ': de finale telt verkeerd: ' + week.events['week-klaar']);
  event(state, config, monday, 'puzzle'); // the fifth game of that Monday
  Object.assign(log.counts, {'tuin-schoon': 5, 'bus-gaaf': 5});
  applyQuestLog(week, id, log);
  check(is('vijfkamp') === 'ready' && questState(week, last) === 'ready', id + ': de finale komt niet vrij bij tien taken.');
  check(!applyQuestLog(week, id, log), id + ': twee keer lezen verandert iets.');
  check(claimQuest(week, last.id, list) && !claimQuest(week, last.id, list) && week.xp === 110, id + ': de finale betaalt niet precies één keer.');
}
for (const theme of config.themes) check(theme.quests.every(quest => !quest.id.startsWith('g-')),
  theme.name + ': een thema-opdracht gebruikt het voorvoegsel van de spelopdrachten.');

if (doom) {
  const state = createState();
  const monday = dayOf(questStart);
  const week = activeWeek(state, config, monday);
  week.events.puzzle = 1;
  // The tally only counts for its own week, ignores unknown kinds and never lowers a count.
  check(!applyQuestLog(week, questStart, {week: '2026-12-07', counts: {'renner-vis': 99}}) || !week.events['renner-vis'],
    'Een telling van een andere week telde mee.');
  applyQuestLog(week, questStart, {week: questStart, counts: {'renner-vis': 70, 'blokken-rijen': '25', coins: 500,
    'weekly-xp': 9, 'bus-katten': -4, 'hoeve-lever': 1.7}});
  check(week.events['renner-vis'] === 70 && week.events['blokken-rijen'] === 25, 'De telling van de spellen kwam niet over.');
  check(!('coins' in week.events) && !('weekly-xp' in week.events) && !('bus-katten' in week.events), 'Een vreemde telling kwam in de pass.');
  check(week.events['hoeve-lever'] === 1, 'Een kommagetal werd niet naar beneden afgerond.');
  applyQuestLog(week, questStart, {week: questStart, counts: {'renner-vis': 10}});
  check(week.events['renner-vis'] === 70, 'Een lagere telling verlaagde de voortgang.');
  check(week.events.games === 4, 'Gespeelde spellen: verwacht 4 (puzzel, renner, blokken, hoeve), kreeg ' + week.events.games + '.');
  check(week.xp === 0, 'Alleen tellen mag geen XP geven.');

  // Claiming: once, only when done, and the XP lands in this week.
  const extra = gameQuests(questStart);
  const quests = allQuests(week, questStart);
  check(quests.length === week.theme.quests.length + 9, 'allQuests mist opdrachten.');
  const fish = extra.find(quest => quest.event === 'renner-vis');
  const open = extra.find(quest => questState(week, quest) === 'open');
  if (fish) {
    check(questState(week, fish) === 'ready', 'De visopdracht staat niet klaar.');
    check(claimQuest(week, fish.id, extra)?.id === fish.id && week.xp === fish.xp, 'Claimen gaf niet de XP van de opdracht.');
    check(claimQuest(week, fish.id, extra) === null && week.xp === fish.xp, 'Een opdracht kon twee keer geclaimd worden.');
    check(questState(week, fish) === 'claimed', 'De opdracht staat niet als geclaimd.');
  }
  if (open) check(claimQuest(week, open.id, extra) === null, 'Een opdracht die niet af is kon geclaimd worden.');
  check(claimQuest(week, 'g-onbekend', extra) === null, 'Een onbekende opdracht kon geclaimd worden.');
  const xp = week.xp;
  check(claimQuest(week, fish?.id) === null && week.xp === xp, 'Zonder spelopdrachten kon een spelopdracht toch geclaimd worden.');
}

// A garden of your own puts data-garden on <html> as well. Whoever looks for places for a scene must stay inside the page,
// or the scene takes the place of the whole game.
if (globalThis.process) {
  const {readFileSync} = await import('node:fs');
  if (/querySelector(All)?\('\[data-garden/.test(readFileSync(new URL('../app.js', import.meta.url), 'utf8'))) failures.push('app.js: a scene may not land on <html>');
}
if (failures.length) {
  console.error(failures.join('\n'));
  if (globalThis.process) process.exit(1);
} else console.log('Battlepass: alle controles geslaagd.');
export default failures;

// ---------- Never a whole Battlepass on one day ----------
{
  const {activeWeek, dayMost, dutchDay, emptyBank, giftCoins, giftXp, limitDay, recordWeekPuzzle, startDay} = await import('../economy.mjs');
  const {launchXp, stages} = await import('../vuurpijl.mjs'), {readFileSync} = await import('node:fs');
  const config = JSON.parse(readFileSync(new URL('../themes.json', import.meta.url), 'utf8')), at = date => dutchDay(Date.parse(date + 'T12:00:00+01:00'));
  const state = {coins: 0, weeks: {}, daily: {}, items: {}}, tuesday = at('2026-12-29'), full = requiredXp(40);
  let week = activeWeek(state, config, tuesday); startDay(week, tuesday);
  // The day of 28 December again: 104 late levels, and then every quest there is, twice over.
  for (let i = 0; i < 104; i++) { recordWeekPuzzle(state, config, tuesday, 'p' + i, 15); limitDay(state, week, full); }
  if (week.xp !== dayMost || state.coins !== Math.floor((104 * 15 - dayMost) / giftXp) * giftCoins) throw Error('Doorspelen geeft cadeaus: ' + state.coins);
  const coins = state.coins; limitDay(state, week, full); if (state.coins !== coins) throw Error('Een cadeau komt één keer');
  week.xp += 2000; limitDay(state, week, full); if (state.coins - coins !== 20 * giftCoins) throw Error('Ook daarna gaat het door');
  if (week.xp !== dayMost) throw Error('Dagmaximum');
  const rocket = launchXp + stages.reduce((sum, {xp}) => sum + xp, 0), post = requiredXp(40) - requiredXp(38);
  if (dayMost + rocket + post >= requiredXp(40)) throw Error('Zelfs met de vuurpijl en Kattenpost mag het niet op één dag');
  // Nothing is lost: the rest comes on the next days, and what is left when the week is over.
  const bank = week.dayXp.bank, all = week.xp + bank;
  startDay(week, tuesday); if (week.xp !== dayMost) throw Error('Dezelfde dag betaalt niet uit');
  startDay(week, tuesday + 1); limitDay(state, week, full); if (week.xp !== 2 * dayMost || week.dayXp.bank !== bank - dayMost) throw Error('De volgende dag');
  emptyBank(week); emptyBank(week); if (week.xp !== all) throw Error('Er ging XP verloren');
  // Monday 28 December stays as it was.
  const old = {xp: 1425}; startDay(old, tuesday - 1); limitDay(state, old, full); if (old.xp !== 1425 || old.dayXp) throw Error('Wie al klaar is, houdt alles');
  startDay(old, tuesday); const mine = {coins: 0}; limitDay(mine, old, full); if (old.xp !== 1425 || mine.coins) throw Error('Ook een dag later');
  // Whoever has all levels already keeps getting presents.
  for (let i = 0; i < 20; i++) { old.xp += 14; limitDay(mine, old, full); } if (mine.coins !== 2 * giftCoins || old.dayXp.bank) throw Error('Na level 40 ook cadeaus: ' + mine.coins);
  console.log('Dagmaximum: ' + dayMost + ' XP, niets gaat verloren.');
}
