// The side games count what you did this week (lines, fish, buses, orders) for the Battlepass quests.
// Only counts live here: no coins, XP or scores. The main app (weekly.mjs) reads them and copies them
// into the pass, where the quests can be claimed. A new week starts a fresh tally.
import {dutchDay, isoDay, weekStart} from './economy.mjs';

const key = 'kattentuin.v1.' + new URL('./', import.meta.url).pathname + '.quests.001';
const limit = 10_000_000;

export const thisWeek = (now = Date.now()) => isoDay(weekStart(dutchDay(now)));

export function readLog() {
  try {
    const raw = JSON.parse(localStorage.getItem(key));
    return raw && typeof raw.week === 'string' && raw.counts && typeof raw.counts === 'object' ? raw : null;
  } catch { return null; }
}

function update(change) {
  try {
    const week = thisWeek();
    const old = readLog();
    const log = old?.week === week ? old : {week, counts: {}};
    change(log.counts);
    // The same tally per Dutch day, for the daily challenges.
    const day = isoDay(dutchDay(Date.now()));
    change((log.days ||= {})[day] ||= {});
    localStorage.setItem(key, JSON.stringify(log));
  } catch {}
}

// Adds to running totals, for example {'renner-vis': 12}.
export function logQuest(amounts) {
  update(counts => {
    for (const [kind, n] of Object.entries(amounts)) {
      if (!Number.isInteger(n) || n <= 0) continue;
      counts[kind] = Math.min(limit, (Number(counts[kind]) || 0) + n);
    }
  });
}

// Every new puzzle with the moment it was solved, or went wrong: for the chain of the rocket (vuurpijl.mjs).
// And the score of every round of the Blokkendoos.
function logLine(name, item, most) {
  try {
    const week = thisWeek(), old = readLog(), log = old?.week === week ? old : {week, counts: {}}, day = isoDay(dutchDay(Date.now())), list = (log[name] ||= {})[day] ||= [];
    list.push(item);
    list.splice(0, list.length - most);
    localStorage.setItem(key, JSON.stringify(log));
  } catch {}
}
export const logChain = good => logLine('chains', [Math.floor(Date.now() / 1000), good ? 1 : 0], 150);
export const logRound = score => { if (Number.isInteger(score) && score > 0) logLine('rounds', score, 60); };

// How many times in a row something went well. One mistake and it starts again; the best row of the week counts.
export function logRun(kind, good) {
  let row = 0;
  try {
    const week = thisWeek(), old = readLog(), log = old?.week === week ? old : {week, counts: {}}, runs = log.runs ||= {};
    row = good ? (Number(runs[kind]) || 0) + 1 : 0;
    if (!good && !runs[kind]) return;
    runs[kind] = row;
    localStorage.setItem(key, JSON.stringify(log));
  } catch {}
  if (row) logBest(kind, row);
}

// Keeps the highest value, for "in one game" quests such as a score in a single run.
export function logBest(kind, value) {
  if (!Number.isInteger(value) || value <= 0) return;
  update(counts => { counts[kind] = Math.min(limit, Math.max(Number(counts[kind]) || 0, value)); });
}
