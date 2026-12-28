import {itemForStage} from './pass-items.mjs';

// From 4 January 2027 a Battlepass has 60 levels. The first 40 cost what they always did; every one after that is a long one.
export const longFrom='2027-01-04', longXp=100, mostStages=60;
export const stagesOf=week=>week?.theme?.start>=longFrom ? mostStages : 40;
export const firstSkin={id:'pompoenpoot',name:'Pompoenpoot',art:'skin-pompoenpoot.svg'};
const thresholds=[0];
for (let i=0;i<mostStages-1;i++) thresholds.push(thresholds[i]+(i<39 ? 2+Math.floor(i*16/9) : longXp));
export const requiredXp=stage=>thresholds[stage-1];

// Reference pace: ten estimated puzzle seconds per XP. Time spent waiting never increases the award. The rating of a level
// goes from about 5 to 200 (tools/make-levels.mjs), so a late level brings in about 15 XP and an early one about 6.
export function puzzleXp(puzzle) {
  return Math.round(Math.min(150,puzzle.n*7+(puzzle.logic?.rating || 0)*.8)/10);
}

export function currentPassLevel(week) {
  return Math.max(1,Math.min(stagesOf(week),thresholds.filter(xp=>xp<=(week?.xp || 0)).length),week?.track?.cleared || 0);
}

export function trackSkin(week) {
  return week.theme.skin ?? (week.theme.start==='2026-11-02' ? firstSkin : null);
}

export const stageReward=(week,stage)=>week.track?.prizes?.[stage] || itemForStage(week,stage);

// From this week on a level without a prize gives coins: 2 on the first one, rising to 30 on the last one.
const coinsFrom='2026-12-28';
const hasPrize=(week,stage)=>Boolean(stage===stagesOf(week) ? trackSkin(week) : stageReward(week,stage));
export function stageCoins(week,stage) {
  if (!(week.theme.start>=coinsFrom) || stage<2 || hasPrize(week,stage)) return 0;
  const free=[];
  for (let i=2;i<=stagesOf(week);i++) if (!hasPrize(week,i)) free.push(i);
  return Math.round(2+28*free.indexOf(stage)/Math.max(1,free.length-1));
}

export function stagePrize(week,stage) {
  const coins=stageCoins(week,stage);
  if (coins) return {coins};
  if (stage===stagesOf(week)) return {skin:trackSkin(week)};
  const item=stageReward(week,stage);
  return item?.skin ? {skin:item.skin} : {item};
}

export function stageClaimStatus(state,week,stage) {
  const {item,skin,coins}=stagePrize(week,stage), claimed=week.track?.claimed?.[stage];
  if (coins) return claimed ? 'claimed' : stage<=currentPassLevel(week) ? 'ready' : 'locked';
  if (!item && !skin) return 'empty';
  // A number: coins were collected here before this week got its own pass. The prize itself is still to come.
  if (stage<=(week.track?.awardedThrough || 0) || claimed===true ||
      (item && state.passItems?.[item.id]) || (skin && state.passSkins?.[skin.id])) return 'claimed';
  return stage<=currentPassLevel(week) ? 'ready' : 'locked';
}

export function claimMilestone(state,week,stage) {
  if (stageClaimStatus(state,week,stage)!=='ready') return null;
  const {item,skin,coins}=stagePrize(week,stage);
  const track=week.track ||= {};
  (track.claimed ||= {})[stage]=coins || true;
  if (coins) {
    state.coins=(state.coins || 0)+coins;
    return {stage,coins};
  }
  if (item) {
    (track.prizes ||= {})[stage]=item;
    (state.passItems ||= {})[item.id]=item;
  }
  if (skin) {
    (state.passSkins ||= {})[skin.id]=skin;
    if (stage===stagesOf(week)) track.skin=skin;
  }
  return {stage,item,skin};
}
