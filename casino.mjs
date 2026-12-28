// What only happens in the casino week: happy hour, the gold chip and the poker hand. Only the rules; the screens are
// in poker.mjs (the hand), app.js (the chip in a puzzle), wheel.js (what the chip is good for) and weekly.mjs (the XP).
// Nothing here ever costs a coin: cards come from puzzles, and a hand always wins something.
import {dutchDay, isoDay, weekStart} from './economy.mjs';

export const casinoStart = '2027-01-04';
export const isCasinoWeek = (now = Date.now()) => isoDay(weekStart(dutchDay(now))) === casinoStart;

// ---------- Happy hour: every evening from eight to nine, all XP counts twice ----------
const clock = new Intl.DateTimeFormat('en-GB', {timeZone: 'Europe/Amsterdam', hour: 'numeric', hourCycle: 'h23'});
export const happyHour = (now = Date.now()) => isCasinoWeek(now) && Number(clock.format(now)) === 20;
// ---------- And from the weekend of 9 January every Saturday and Sunday, the whole day ----------
export const doubleWeekend = (now = Date.now()) => { const day = dutchDay(now), monday = weekStart(day); return isoDay(monday) >= casinoStart && day - monday >= 5; };
export const xpFactor = now => happyHour(now) || doubleWeekend(now) ? 2 : 1;

// ---------- The gold chip: one a day, under a cat in one of the first three puzzles ----------
const mixed = text => { let h = 2166136261; for (const letter of text) h = Math.imul(h ^ letter.charCodeAt(0), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); return (h ^ h >>> 13) >>> 0; };
export const chipPuzzle = day => 1 + mixed('fiche' + day) % 3;
// solved: puzzles of today; wheel: the save of the wheel, that also keeps the chips; open: the cats that are not found yet.
export function chipSpot({solved, wheel, open, id}, now = Date.now()) {
  const day = dutchDay(now);
  if (!isCasinoWeek(now) || !open.length || wheel.chipDay >= day || solved + 1 < chipPuzzle(day)) return -1;
  return open[mixed(day + '-' + id) % open.length];
}
export function takeChip(wheel, now = Date.now()) {
  const day = dutchDay(now);
  return wheel.chipDay >= day ? null : {...wheel, chipDay: day, chips: (wheel.chips || 0) + 1};
}

// ---------- The poker hand ----------
// A card is a number from 0 to 51: its suit is card % 4, its height 2 (two) to 14 (ace).
export const suits = ['heart', 'spade', 'diamond', 'club'];
export const heightOf = card => 2 + Math.floor(card / 4);
export const hands = [
  {id: 'hoog', name: 'Hoge kaart', coins: 15},
  {id: 'paar', name: 'Eén paar', coins: 30},
  {id: 'tweepaar', name: 'Twee paar', coins: 60},
  {id: 'drie', name: 'Drie gelijke', coins: 100},
  {id: 'straat', name: 'Straat', coins: 150},
  {id: 'flush', name: 'Flush', coins: 200},
  {id: 'fullhouse', name: 'Full house', coins: 300},
  {id: 'vier', name: 'Vier gelijke', coins: 500},
  {id: 'straatflush', name: 'Straatflush', coins: 777},
  {id: 'royal', name: 'Royal flush', coins: 2027}
];
export function rank(cards) {
  const heights = cards.map(heightOf).sort((a, b) => a - b), counts = {};
  for (const height of heights) counts[height] = (counts[height] || 0) + 1;
  const groups = Object.values(counts).sort((a, b) => b - a), flush = new Set(cards.map(card => card % 4)).size === 1;
  // The ace also counts as a one: A 2 3 4 5.
  const row = groups.length === 5 && (heights[4] - heights[0] === 4 || heights.join() === '2,3,4,5,14');
  const id = row && flush ? heights[0] === 10 ? 'royal' : 'straatflush' : groups[0] === 4 ? 'vier' : groups[0] === 3 && groups[1] === 2 ? 'fullhouse' : flush ? 'flush' : row ? 'straat'
    : groups[0] === 3 ? 'drie' : groups[0] === 2 ? groups[1] === 2 ? 'tweepaar' : 'paar' : 'hoog';
  return hands.find(hand => hand.id === id);
}
const lot = (count, random) => { const sample = new Uint32Array(1), ceiling = Math.floor(2 ** 32 / count) * count; do { random.getRandomValues(sample); } while (sample[0] >= ceiling); return sample[0] % count; };
function draw(gone, random) {
  const left = Array.from({length: 52}, (_, card) => card).filter(card => !gone.includes(card));
  return left[lot(left.length, random)];
}
// hand: your cards; done: what it became; stash: cards that came in while a full hand was still waiting.
export const freshHand = () => ({hand: [], done: '', stash: 0, coins: 0, played: 0, best: ''});
const add = (state, random) => { state.hand = [...state.hand, draw(state.hand, random)]; };
export function nextHand(old, random = globalThis.crypto) {
  const state = {...old, hand: [], done: ''};
  while (state.stash && state.hand.length < 5) { state.stash--; add(state, random); }
  return state;
}
// One card for a solved puzzle.
export function deal(old, random = globalThis.crypto) {
  let state = {...freshHand(), ...old};
  if (state.done) state = nextHand(state, random);
  if (state.hand.length < 5) add(state, random); else state.stash++;
  return state;
}
// Swap the cards on these places (or none) for others. Then the hand counts.
export function play(old, places = [], random = globalThis.crypto) {
  if (old.done || old.hand.length !== 5) return null;
  const gone = [...old.hand], hand = [...old.hand];
  for (const place of new Set(places)) { const card = draw(gone, random); gone.push(card); hand[place] = card; }
  const won = rank(hand), best = hands.findIndex(item => item.id === old.best);
  return {...old, hand, done: won.id, coins: old.coins + won.coins, played: old.played + 1, best: hands.indexOf(won) > best ? won.id : old.best};
}
