// What is on the prize wheel, when you may turn it again and what you win. No screen here: wheel.js draws it.
//
// Normally it turns once a day. A special week has a wheel of its own: bigger prizes, and a turn every few hours.
import {dutchDay, isoDay, nextMidnight, weekStart} from './economy.mjs';
import {casinoStart} from './casino.mjs';

// week: only to be won in the week that starts on this Monday.
export const wheelCats = [
  {id: 'aurora', name: 'Aurora'},
  {id: 'saffier', name: 'Saffier'},
  {id: 'gelukskat', name: 'Gelukskat', week: casinoStart}
];
// weight: the chance in percent; together they are 100. again: the coins for something that you have already.
const daily = {again: 65, line: '#fff', prizes: [
  {label: '10 muntjes', icon: '10', coins: 10, weight: 12, color: '#f6cfa4'},
  {label: '25 muntjes', icon: '25', coins: 25, weight: 18, color: '#edacc6'},
  {label: '45 muntjes', icon: '45', coins: 45, weight: 25, color: '#c1acd9'},
  {label: '65 muntjes', icon: '65', coins: 65, weight: 31, color: '#a6d6c1'},
  {label: 'Sterrenbril', icon: '🕶️', accessory: 'star-glasses', weight: 4, color: '#f9d983'},
  {label: 'Bloemenkrans', icon: '🌸', accessory: 'flower-wreath', weight: 4, color: '#f591ad'},
  {label: 'Aurora', cats: ['aurora'], weight: 3, color: '#8ccfda'},
  {label: 'Saffier', cats: ['saffier'], weight: 3, color: '#9c9ae7'}
]};
const RED = '#c42a3a', BLACK = '#2f2733', GREEN = '#1f8a5a';
const casino = {start: casinoStart, hours: 3, again: 150, line: '#f0c763', prizes: [
  {label: '50 muntjes', icon: '50', coins: 50, weight: 20, color: RED},
  {label: '75 muntjes', icon: '75', coins: 75, weight: 20, color: BLACK},
  {label: '100 muntjes', icon: '100', coins: 100, weight: 18, color: RED},
  {label: '777 muntjes', icon: '777', coins: 777, weight: 4, color: GREEN, jackpot: true},
  {label: '150 muntjes', icon: '150', coins: 150, weight: 14, color: BLACK},
  {label: '250 muntjes', icon: '250', coins: 250, weight: 9, color: RED},
  {label: '30 Battlepass-XP', icon: '30', xp: 30, weight: 8, color: BLACK},
  {label: 'Gelukskat', cats: ['gelukskat'], weight: 3, color: RED},
  {label: 'Aurora of Saffier', cats: ['aurora', 'saffier'], weight: 4, color: BLACK}
]};
const mondayOf = now => isoDay(weekStart(dutchDay(now)));
export const tableFor = (now = Date.now()) => mondayOf(now) === casino.start ? casino : daily;
export const catsNow = (won = [], now = Date.now()) => wheelCats.filter(cat => !cat.week || won.includes(cat.id) || cat.week === mondayOf(now));

// How long until the next turn, in milliseconds.
export function waitTime(state, now = Date.now()) {
  const day = dutchDay(now), last = state.spinDay ?? -Infinity, {hours} = tableFor(now);
  if (last < day && !hours) return 0;
  const midnight = nextMidnight(now) - now;
  if (!hours) return midnight;
  // The first turn of the special week never has to wait for a turn of the week before.
  if (!Number.isFinite(state.spinAt) || tableFor(state.spinAt) !== casino) return last > day ? midnight : 0;
  const wait = Math.max(0, state.spinAt + hours * 3600000 - now);
  // After its last evening the wheel is an ordinary one again, with a turn on every new day.
  return tableFor(now + wait) === casino ? wait : Math.min(wait, midnight);
}
// A gold chip (casino.mjs) is a turn that you do not have to wait for.
export const canTurn = (state, now = Date.now()) => !waitTime(state, now) || state.chips > 0;
export function drawPrize(state, now = Date.now(), random = globalThis.crypto) {
  const free = !waitTime(state, now);
  if (!free && !(state.chips > 0)) return null;
  const table = tableFor(now), sample = new Uint32Array(1), ceiling = Math.floor(2 ** 32 / 100) * 100;
  do { random.getRandomValues(sample); } while (sample[0] >= ceiling);
  const roll = sample[0] % 100;
  let start = 0;
  for (const prize of table.prizes) {
    if (roll < start + prize.weight) {
      const cats = [...(state.cats || [])], accessories = [...(state.accessories || [])];
      const cat = prize.cats?.find(id => !cats.includes(id)), accessory = accessories.includes(prize.accessory) ? undefined : prize.accessory;
      const again = (prize.cats && !cat) || (prize.accessory && !accessory), coins = again ? table.again : prize.coins || 0;
      if (cat) cats.push(cat);
      if (accessory) accessories.push(accessory);
      const label = again ? 'Dubbel gewonnen · ' + coins + ' muntjes' : cat ? wheelCats.find(item => item.id === cat).name : prize.label;
      const turn = free ? {spinDay: dutchDay(now), spinAt: now, nextSpin: table.hours ? now + table.hours * 3600000 : nextMidnight(now)} : {chips: state.chips - 1};
      return {...state, ...turn,
        coins: (state.coins || 0) + coins, xp: (state.xp || 0) + (prize.xp || 0), cats, accessories,
        last: {label, angle: (start + prize.weight / 2) * 3.6, week: table.start, coins, xp: prize.xp, cat, accessory, icon: prize.icon, again, jackpot: prize.jackpot}};
    }
    start += prize.weight;
  }
}
