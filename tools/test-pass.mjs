// Game Pass checks: theme file, upgrade of a week that was already started, skins along the track.
// Runs in Node (CI) and in a browser page served from the repository root.
import {activeWeek,createState,themeFor,validateThemes} from '../economy.mjs';
import {claimMilestone,requiredXp,stageClaimStatus,stageCount,stagePrize} from '../pass-track.mjs';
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

// 5. Older passes are unchanged.
const autumn = {theme: config.themes.find(theme => theme.start === '2026-11-02')};
check(itemForStage(autumn, 4)?.label === 'Eikelhoed', 'Herfstpass level 4 is veranderd.');
check(!stagePrize(autumn, 4).skin, 'Herfstpass level 4 werd een skin.');

if (failures.length) {
  console.error(failures.join('\n'));
  if (globalThis.process) process.exit(1);
} else console.log('Game Pass: alle controles geslaagd.');
export default failures;
