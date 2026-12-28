import {itemForStage} from './pass-items.mjs';

export const firstSkin={id:'pompoenpoot',name:'Pompoenpoot',art:'skin-pompoenpoot.svg'};
// How long a Battlepass is and what a level costs. Until New Year: 40 levels that get more expensive step by step. The week of
// New Year goes on to 100 for whoever does not want to stop: every level after 40 costs as much as the last one, and holds
// coins and styles; its big cat stays on 40. From 4 January: 60 levels, the first 40 for twice the XP.
const base=i=>2+Math.floor(i*16/9), last=base(38);
const lengths=[
  {from:'2027-01-04', stages:60, finale:60, cost:i=>i<39 ? 2*base(i) : 140},
  {from:'2026-12-28', stages:100, finale:40, cost:i=>i<39 ? base(i) : last, coins:[40,100]},
  {from:'', stages:40, finale:40, cost:base}
].map(kind=>({...kind,thresholds:Array.from({length:kind.stages-1}).reduce((list,_,i)=>[...list,list[i]+kind.cost(i)],[0])}));
const kindOf=week=>lengths.find(({from})=>(week?.theme?.start || '')>=from);
export const stagesOf=week=>kindOf(week).stages;
// The level with the big cat of the week.
export const finaleStage=week=>kindOf(week).finale;
export const requiredXp=(stage,week)=>kindOf(week).thresholds[stage-1];

// Reference pace: ten estimated puzzle seconds per XP. Time spent waiting never increases the award. The rating of a level
// goes from about 5 to 200 (tools/make-levels.mjs), so a late level brings in about 15 XP and an early one about 6.
export function puzzleXp(puzzle) {
  return Math.round(Math.min(150,puzzle.n*7+(puzzle.logic?.rating || 0)*.8)/10);
}

export function currentPassLevel(week) {
  return Math.max(1,kindOf(week).thresholds.filter(xp=>xp<=(week?.xp || 0)).length,week?.track?.cleared || 0);
}

export function trackSkin(week) {
  return week.theme.skin ?? (week.theme.start==='2026-11-02' ? firstSkin : null);
}

export const stageReward=(week,stage)=>week.track?.prizes?.[stage] || itemForStage(week,stage);

// From this week on a level without a prize gives coins: 2 on the first one, rising to 30 on the last one.
const coinsFrom='2026-12-28';
const hasPrize=(week,stage)=>Boolean(stage===finaleStage(week) ? trackSkin(week) : stageReward(week,stage));
export function stageCoins(week,stage) {
  if (!(week.theme.start>=coinsFrom) || stage<2 || hasPrize(week,stage)) return 0;
  // Beyond the big cat, in the week of New Year: a lot more of them.
  const [least,most]=stage>finaleStage(week) ? kindOf(week).coins : [2,30], free=[];
  for (let i=stage>finaleStage(week) ? finaleStage(week)+1 : 2;i<=(stage>finaleStage(week) ? stagesOf(week) : finaleStage(week));i++) if (!hasPrize(week,i)) free.push(i);
  return Math.round(least+(most-least)*free.indexOf(stage)/Math.max(1,free.length-1));
}

export function stagePrize(week,stage) {
  const coins=stageCoins(week,stage);
  if (coins) return {coins};
  if (stage===finaleStage(week)) return {skin:trackSkin(week)};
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
    if (stage===finaleStage(week)) track.skin=skin;
  }
  return {stage,item,skin};
}
