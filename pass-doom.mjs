// Doomsday clock for the "Doemsdag" pass: counts down to the end of the pass week (Monday 00:00 in the Netherlands).
import {dutchDay,nextMidnight,weekStart} from './economy.mjs';

const dayMs=86400000;
let timer;

export function untilDoom(now) {
  const day=dutchDay(now);
  const daysLeft=weekStart(day)+7-day;
  return nextMidnight(now)-now+(daysLeft-1)*dayMs;
}

export function doomText(ms) {
  const minutes=Math.max(0,Math.floor(ms/60000));
  const days=Math.floor(minutes/1440), hours=Math.floor(minutes%1440/60), rest=minutes%60;
  return (days?days+'d ':'')+hours+'u '+String(rest).padStart(2,'0')+'m';
}

export function doomClock(node,on) {
  clearInterval(timer);
  if (!node) return;
  node.hidden=!on;
  if (!on) return;
  const value=node.querySelector('strong');
  const paint=()=>{
    const left=untilDoom(Date.now());
    value.textContent=doomText(left);
    node.classList.toggle('doom-near',left<dayMs);
  };
  paint();
  timer=setInterval(()=>{
    if (!node.isConnected || node.hidden || !node.closest('dialog[open]')) clearInterval(timer);
    else paint();
  },20000);
}
