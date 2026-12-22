// How long this week's pass still runs: until Monday 00:00 in the Netherlands.
import {dutchDay,nextMidnight,weekStart} from './economy.mjs';

const dayMs=86400000;

export function untilDoom(now) {
  const day=dutchDay(now);
  const daysLeft=weekStart(day)+7-day;
  return nextMidnight(now)-now+(daysLeft-1)*dayMs;
}

// Whole days while there are days left; on the last day the hours and minutes.
export function timeLeft(now) {
  const days=weekStart(dutchDay(now))+7-dutchDay(now);
  if (days>1) return 'Nog '+days+' dagen';
  const minutes=Math.max(1,Math.ceil(untilDoom(now)/60000)), hours=Math.floor(minutes/60);
  return 'Nog '+(hours?hours+' uur en ':'')+minutes%60+' min';
}
