import { initWheel, wheelCats } from './wheel.js';
import { catsNow } from './wheel-table.mjs';
import { chipSpot, takeChip } from './casino.mjs';
import { initPoker } from './poker.mjs';
import { initCase } from './zaak.mjs';
import { initAccusing } from './ontknoping.mjs';
import { murderStart } from './moord.mjs';
import {initYear, timesOf, watch} from './jaar.mjs';
import { initAccount } from './account-ui.mjs';
import { initProfile } from './profile.mjs';
import { hands } from './casino.mjs';
import { earnedStyles, initProvinces } from './provinces.mjs';
import { catOf, shelves, styleFile, styleOf, styles, stylesOf } from './locker.mjs';
import { initCapybara } from './capy.js';
import { initFeedback } from './effects.js';
import { maxLives, replay, runScore } from './game.js';
import { initWeekly } from './weekly.mjs';
import { dutchDay, isoDay, speedCoins, speedPoints, speedWindow } from './economy.mjs';
import {blank, both, furnish, introduce, isGrey, layout, lightsOut, paint as paintBoard, prepare, refresh, rulesOf, show as pointAt, sign, tileOf, told} from './level-ui.mjs';
import {earlier, isOld} from './oud.mjs';
import {rarityOf} from './rarity.mjs';
import {hold} from './wacht.mjs';
import {clash} from './verhaal/regels.mjs';
import {hideWhy, showWhy} from './verhaal/borden.mjs';
import {unlock} from './unlock.mjs';
import {catFile, initTravel, travelCats} from './travel.mjs';
import {enliven, liveCat, loadCat} from './cat-life.mjs';
import {createShow, crossArt, headArt} from './puzzle-show.mjs';
import {count, curtain, initHomeShow} from './home-show.mjs';
import {fileOf, packOf, packSize, total, worldOf, worldSize} from './worlds.mjs';
import {turnBoard} from './nightmare-test/show.mjs';
import {chosenCat, furOf} from './season.mjs';
import {applySeason, tintBar} from './season.mjs';
import {followScene} from './scene.mjs';
import {extraArt, extraFor, extras, kinds, setExtra, showGarden} from './extras.mjs';
import {initNewYear, yearCat} from './newyear.mjs';
import {initPresents} from './kerst.mjs';
import {initWeekStrip} from './weekstrips.mjs';
import {initCampfire} from './kampvuur.mjs';
import {music} from './sound.mjs';
import {initRocket} from './raket.mjs';
import {logChain, logQuest, logRun} from './questlog.mjs';
showGarden();
music.start('tuin');
applySeason();
import {applyRankingAcknowledgement, buildRankingChanges, totalOf} from './ranking-sync.mjs';

const byId = id => document.getElementById(id);
const board = byId('board');
const scoreText = value => value.toLocaleString(globalThis.Language?.locale || 'nl-NL');
const prefix = 'kattentuin.v1.' + new URL('./', import.meta.url).pathname + '.';
let lastTap = null;
let stroke = null;
const doubleTapMs = 310;
let levels = [], level, attempts, marks, cells, regionIcons;
// order: which square lies where, because some boards turn (level-ui.mjs).
let order = [];
let best = new Map();
// What you did in the levels that were here before (oud.mjs).
let past = {runs:new Map(), coins:0, speedy:0};
let profile;
let flash;
let awardedCoins = 0;
let elapsedMs = 0;
let clockStarted = null;
let speedBonus = 0;
let lastWallet;
let walletSync;
let rankingSyncInFlight;
const rankingSyncKey = 'ranking-sync.001';
// Before a level is on the screen its marks appear at once; after that every change is part of the show.
let lively = false;
let beginTimer;

function pauseClock() {
  if (clockStarted === null) return;
  elapsedMs += performance.now() - clockStarted;
  clockStarted = null;
}
function playedTime() {
  return Math.round(elapsedMs + (clockStarted === null ? 0 : performance.now() - clockStarted));
}
const levelKey = item => 'campaign.006.' + item.id;
const nextLevel = () => levels.find(item => !best.has(item.id) && !earned.has(item.id));
// The levels lie in packs of 600: everything up to this level, and the ones that come after it are fetched in time.
let fetching;
async function loadLevels(id) {
  while (levels.length < Math.min(total, packOf(id) * packSize)) await (fetching ||= (async () => {
    const response = await fetch('./' + fileOf(levels.length / packSize + 1));
    if (!response.ok) throw Error('Puzzels ontbreken');
    const fresh = (await response.json()).puzzles, stored = savedKeys();
    for (const item of fresh) {
      const attempts = stored.has('best.006.' + item.id) ? read('best.006.' + item.id, null) : null, points = runScore(item, attempts);
      if (points) best.set(item.id, {score:points, attempts});
    }
    levels = levels.concat(fresh);
  })().finally(() => { fetching = undefined; }));
}
// What every finished level brought in. Reading a save takes a moment, so each one is read once and after that only when it changes.
const earned = new Map(), sums = {coins:0, quick:0};
function tally(id) {
  const save = read('campaign.006.' + id, {}), before = earned.get(id);
  if (before) { sums.coins -= before.coins; sums.quick -= before.quick; earned.delete(id); }
  if (!save.completed) return;
  const now = {coins:(save.coinReward ?? 10) + speedCoins(save.speedBonus), quick:save.speedBonus > 0 ? 1 : 0};
  earned.set(id, now);
  sums.coins += now.coins;
  sums.quick += now.quick;
}
// Every puzzle you ever solved, the old levels too.
const solved = () => past.runs.size + best.size;
function speedMeter() {
  if (document.hidden) return;
  const meter=byId('puzzle-speed');
  const state=level && !byId('game').hidden ? replay(level,attempts) : null;
  meter.hidden=!state || state.won || !state.lives;
  if (meter.hidden) return;
  const elapsed=playedTime(), end=speedWindow(level).end*1000;
  const left=Math.max(0,end-elapsed), bonus=speedPoints(level,elapsed);
  const progress=byId('puzzle-speed-progress');
  progress.max=end;
  progress.value=left;
  if (progress.dataset.points!==String(bonus)) {
    if (progress.dataset.points) meter.animate([{transform:'none'},{transform:'scale(1.09) rotate(-1deg)',offset:.4},{transform:'none'}],{duration:340});
    progress.dataset.points=bonus;
  }
  meter.classList.toggle('over',!bonus);
  const label=bonus?'+'+speedCoins(bonus):'';
  const text=byId('puzzle-speed-label');
  if (text.textContent!==label) text.textContent=label;
}
let accounts, profiles, rocket;
function transact(change) {
  return navigator.locks ? navigator.locks.request(prefix + 'shop', change) : change();
}


function read(key, fallback) {
  try { return JSON.parse(localStorage.getItem(prefix + key)) ?? fallback; }
  catch { return fallback; }
}
function write(key, value) {
  try { localStorage.setItem(prefix + key, JSON.stringify(value)); return true; }
  catch { byId('storage').hidden = false; return false; }
}
// Names (without prefix) of everything this game has stored. Scanning the stored keys once is much
// cheaper than parsing a save for each level, most of which were never played.
function savedKeys() {
  const keys = new Set();
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key?.startsWith(prefix)) keys.add(key.slice(prefix.length));
    }
  } catch {}
  return keys;
}
function image(file, directory = './assets/') {
  const img = document.createElement('img');
  img.src = directory + file;
  img.alt = '';
  return img;
}
function clearTaps() {
  if (stroke) saveRun();
  stroke = null;
  lastTap = null;
}
function showHome(moveFocus = true) {
  show.close();
  pauseClock();
  clearTaps();
  if (level && !byId('game').hidden) saveRun();
  byId('game').hidden = true;
  byId('home').hidden = false;
  tintBar();
  const next = nextLevel();
  const play = byId('play');
  const more = !next && levels.length < total;
  play.textContent = next ? 'Speel level ' + next.id : more ? 'Laden…' : 'Alle katten thuis!';
  if (more) loadLevels(levels.length + 1).then(() => { if (!byId('home').hidden) showHome(false); }).catch(() => {});
  play.disabled = !next;
  play.onclick = () => { if (next) curtain(play, () => openLevel(next)); };
  refreshWallet();
  profiles?.again();
  if (moveFocus) { play.focus(); openDay(); }
}
// What waits for you on the home screen, one thing at a time: the cat of the new year, a present for Christmas, a cat of a new country, the wheel.
function openDay() { if (!weekStrip.visit() && !newYear.visit() && !presents.visit() && !travel.visit()) visitWheel(); }
function openLevel(item, reset = false) {
  const next = prepare(item);
  show.leave();
  pauseClock();
  clearTimeout(beginTimer);
  clearTaps();
  clearTimeout(flash);
  board.classList.remove('won');
  catMood();
  byId('gains').hidden = true;
  level = next;
  awardedCoins = 0;
  const saved = reset ? {} : read(levelKey(level), {});
  elapsedMs = saved.elapsedMs || 0;
  speedBonus = 0;
  // The three basic rules are only spelled out in the first levels; later they are under the settings button.
  byId('rule-strip').hidden = level.id > 5;
  attempts = replay(level, saved.attempts) ? saved.attempts : [];
  const {cats} = replay(level, attempts);
  marks = blank(level);
  if (saved.marks?.length === marks.length) saved.marks.forEach((mark, index) => { if (mark === 2) marks[index] ||= 2; });
  else for (const cat of level.lampen ? level.slapers || [] : []) for (const index of lightsOut(level, cat)) marks[index] ||= 2;
  for (const cat of cats) marks[cat] = 1;
  order = layout(level, cats.size);
  byId('level-number').textContent = level.id;
  nameBoard();
  board.style.setProperty('--n', level.n);
  const moments = show.plan(level);
  cells = [...level.regions].map((region, index) => {
    const cell = document.createElement('button');
    cell.className = 'cell';
    cell.type = 'button';
    cell.style.setProperty('--delay', moments[index] + 'ms');
    cell.tabIndex = -1;
    cell.dataset.index = index;
    cell.onclick = event => { if (event.detail === 0) cross(index); };
    cell.onkeydown = event => keyCell(event, index);
    return cell;
  });
  cells[order.find(index => level.regions[index] !== '.')].tabIndex = 0;
  regionIcons = Array.from({length:level.beds}, () => {
    const span = document.createElement('span');
    span.append(headArt());
    return span;
  });
  byId('region-strip').replaceChildren(...regionIcons);
  board.replaceChildren(...order.map(index => cells[index]));
  furnish(level, board, cells);
  rulesOf(level, byId('puzzle-rules'));
  colorBoard();
  byId('home').hidden = true;
  byId('game').hidden = false;
  tintBar();
  if (reset) saveRun();
  lively = false;
  render();
  lively = true;
  const introduction=introduce(level, read('rules.006', []), seen => write('rules.006', seen), {cross:() => crossArt(), cat:deep => {
    const cat = liveCat(skinFile(selectedSkin()));
    if (deep) cat.classList.add('deep');
    return cat;
  }});
  const state = replay(level, attempts);
  const fresh = !state.won && !best.has(level.id) && !read(levelKey(level), {}).completed;
  chipCell = fresh ? chipSpot({solved:weekly.solvedToday(), wheel:read('wheel', {}), open:level.solution.filter(cat => !state.cats.has(cat)), id:level.id}) : -1;
  byId('chip-here').hidden = chipCell < 0;
  clueCell = fresh ? murder.spot({open:level.solution.filter(cat => !state.cats.has(cat)), id:level.id}) : -1;
  byId('clue-here').hidden = clueCell < 0;
  const startClock=()=>{
    clearTimeout(beginTimer);
    if (clockStarted===null && !state.won && state.lives && !document.hidden && !byId('game').hidden && level===next) clockStarted=performance.now();
  };
  // The clock waits until the board has grown, or until your first tap.
  const ready = show.open({level, cells, heads:regionIcons, marks, lives:state.lives, over:state.won || !state.lives, place:index => order.indexOf(index)});
  if (introduction) introduction.addEventListener('close',startClock,{once:true});
  else if (ready) {
    beginTimer = setTimeout(startClock, ready);
    board.addEventListener('pointerdown', startClock, {capture:true, once:true});
  } else startClock();
  byId('back').focus();
}
// The colours and borders, and the little heads under the board. from: a wave starts on this square.
function colorBoard(from) {
  paintBoard(level, cells, marks, order, from);
  regionIcons.forEach((icon, bed) => {
    const cell = cells[level.regions.indexOf(bed.toString(36))];
    icon.style.setProperty('--tile', isGrey(level, bed.toString(36), marks) ? '#a3a8b8' : tileOf(level, bed.toString(36)));
    const dark = cell.style.getPropertyValue('--android-dark-tile');
    if (dark) icon.style.setProperty('--android-dark-tile', dark);
  });
}
// A drawing has a name. Without its colours you first have to find out what it is.
function nameBoard() {
  const name = byId('level-name'), secret = level.grijs && !replay(level, attempts).won;
  name.hidden = !level.name;
  name.textContent = !level.name ? '' : secret ? '?' : level.name;
}
// The gold chip of the casino week lay under this cat: it jumps up, turns round and flies to the top. One more turn at the wheel.
let chipCell = -1, clueCell = -1;
async function foundChip(index) {
  chipCell = -1;
  const mark = byId('chip-here'), from = cells[index].getBoundingClientRect(), to = mark.getBoundingClientRect();
  const got = await transact(() => { const wheel = takeChip(read('wheel', {})); return wheel && write('wheel', wheel); });
  mark.hidden = true;
  if (!got) return;
  weekly.refresh();
  const note = document.createElement('p'), coin = image('fiche.svg');
  note.className = 'chip-note';
  note.setAttribute('role', 'status');
  note.append(image('fiche.svg'), 'Gouden fiche! Eén extra draai aan het rad.');
  document.body.append(note);
  setTimeout(() => note.remove(), 3600);
  setTimeout(() => feedback('coin'), 260);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  coin.className = 'chip-fly';
  document.body.append(coin);
  const spot = (box, x, y, scale, turn) => `translate(${box.left + box.width / 2 + x}px,${box.top + box.height / 2 + y}px) translate(-50%,-50%) scale(${scale}) rotateY(${turn}deg)`;
  await coin.animate([{transform:spot(from, 0, 0, .3, 0)}, {transform:spot(from, 0, -70, 1.7, 540), offset:.4}, {transform:spot(from, 0, -58, 1.6, 720), offset:.62}, {transform:spot(to, 0, 0, .5, 1080), opacity:1, offset:.96}, {transform:spot(to, 0, 0, .2, 1080), opacity:0}], {duration:1500, easing:'ease-in-out'}).finished.catch(() => {});
  coin.remove();
}
function saveRun() {
  const {won, lives} = replay(level, attempts);
  const previous = read(levelKey(level), {});
  const alreadyCompleted = previous.completed === true || best.has(level.id);
  const reward = won && !alreadyCompleted ? 6 + 2 * lives : 0;
  if (won) setTimeout(() => loadLevels(Math.min(total, level.id + 60)).catch(() => {}), 1200);
  write(levelKey(level), {
    marks, attempts, completed: alreadyCompleted || won,
    elapsedMs: playedTime(), speedBonus: previous.speedBonus ?? (speedBonus || undefined),
    coinReward: previous.coinReward ?? (alreadyCompleted ? 10 : reward || undefined)
  });
  if (won) tally(level.id);
  refresh(level, board, marks);
  return reward;
}
function focusCell(index, focus) {
  const tabStop = board.querySelector('[tabindex="0"]');
  if (tabStop) tabStop.tabIndex = -1;
  cells[index].tabIndex = 0;
  if (focus) cells[index].focus();
}
function keyCell(event, index) {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    if (event.repeat) return;
    lastTap = null;
    if (event.key === 'Enter') placeCat(index);
    else cross(index);
    return;
  }
  const {n} = level, from = order.indexOf(index);
  const step = {ArrowLeft:-1, ArrowRight:1, ArrowUp:-n, ArrowDown:n}[event.key];
  if (!step) return;
  event.preventDefault();
  // Over the holes in the board, until the edge.
  for (let at = from + step; at >= 0 && at < n * n && (Math.abs(step) > 1 || Math.floor(at / n) === Math.floor(from / n)); at += step) {
    if (level.regions[order[at]] !== '.') return focusCell(order[at], true);
  }
}
// Pointer input paints immediately. Pointer capture keeps a stroke alive outside the board.
board.onpointerdown = event => {
  if (!event.isPrimary || event.button !== 0 || stroke) return;
  const cell = event.target.closest('.cell');
  if (!cell || !board.contains(cell)) return;
  event.preventDefault();
  const index = Number(cell.dataset.index);
  focusCell(index, false);
  // A signpost, a mouse and the like show which squares they are about.
  if (level.fixed.has(index)) { lastTap = null; pointAt(level, cells, index); return; }
  const now = performance.now();
  if (lastTap?.index === index && now - lastTap.time <= doubleTapMs) {
    if (canPlay(index)) {
      setMark(index, lastTap.before);
      placeCat(index);
    }
    lastTap = null;
    return;
  }
  lastTap = null;
  if (!canPlay(index)) return;
  const before = marks[index];
  stroke = {id:event.pointerId, index, before, value:before === 2 ? 0 : 2,
    visited:new Set(), dragged:false, x:event.clientX, y:event.clientY};
  board.setPointerCapture(event.pointerId);
  paint(index);
};
function paint(index) {
  if (stroke.visited.has(index)) return;
  stroke.visited.add(index);
  if (!canPlay(index)) return;
  if (marks[index] === stroke.value) return;
  setMark(index, stroke.value);
  if (stroke.value === 2) feedback('cross');
  show.changed(index);
}
// One square, or two in the mirror water.
function setMark(index, value) {
  for (const at of both(level, index)) if (marks[at] !== 1 && !level.fixed.has(at) && marks[at] !== value) { marks[at] = value; renderCell(at); }
}
board.onpointermove = event => {
  if (!stroke || event.pointerId !== stroke.id) return;
  const distance = Math.hypot(event.clientX - stroke.x, event.clientY - stroke.y);
  const step = Math.max(4, board.clientWidth / level.n / 3);
  const steps = Math.ceil(distance / step);
  for (let part = 1; part <= steps; part++) {
    const x = stroke.x + (event.clientX - stroke.x) * part / steps;
    const y = stroke.y + (event.clientY - stroke.y) * part / steps;
    const cell = document.elementFromPoint(x, y)?.closest('.cell');
    if (!cell || !board.contains(cell)) continue;
    const index = Number(cell.dataset.index);
    if (index !== stroke.index) stroke.dragged = true;
    paint(index);
  }
  stroke.x = event.clientX;
  stroke.y = event.clientY;
};
function endStroke(event) {
  if (!stroke || event.pointerId !== stroke.id) return;
  if (event.type === 'pointerup' && !stroke.dragged) {
    lastTap = {index:stroke.index, before:stroke.before, time:performance.now()};
  }
  saveRun();
  stroke = null;
}
board.onpointerup = endStroke;
board.onpointercancel = endStroke;
board.onlostpointercapture = endStroke;
window.addEventListener('pagehide', () => {
  pauseClock();
  if (level && !byId('game').hidden) saveRun();
});
document.addEventListener('visibilitychange', () => {
  if (!level || byId('game').hidden) return;
  if (document.hidden) {
    pauseClock();
    saveRun();
  } else {
    const state = replay(level, attempts);
    if (!state.won && state.lives && clockStarted === null && !document.querySelector('dialog[open]')) clockStarted = performance.now();
  }
});
function canPlay(index) {
  const state = replay(level, attempts);
  return !state.won && state.lives > 0 && marks[index] !== 1 && !level.fixed.has(index);
}
function cross(index) {
  if (level.fixed.has(index)) pointAt(level, cells, index);
  if (!canPlay(index)) return;
  setMark(index, marks[index] === 2 ? 0 : 2);
  if (marks[index] === 2) feedback('cross');
  saveRun();
  show.changed(index);
}
function placeCat(index) {
  if (!canPlay(index)) return;
  const hit = level.solution.includes(index);
  // In the mirror water you find two cats at once, but a mistake costs one fish.
  attempts.push(...(hit ? both(level, index).filter(at => marks[at] !== 1) : [index]));
  const state = replay(level, attempts);
  for (const at of both(level, index)) marks[at] = hit ? 1 : 2;
  const dark = hit && level.lampen ? lightsOut(level, index).concat(level.spiegel ? lightsOut(level, both(level, index)[1] ?? index) : []).filter(at => !marks[at]) : [];
  for (const at of dark) marks[at] = 2;
  if (state.won || !state.lives) pauseClock();
  // For the weekly quests only a puzzle counts that you had not solved yet.
  const fresh = !best.has(level.id) && !read(levelKey(level), {}).completed;
  if (state.won && fresh) speedBonus=speedPoints(level,playedTime());
  if (!hit && fresh) { logRun('tuin-schoon', false); logChain(false); }
  if (state.won && fresh) {
    if (attempts.every(at => level.solution.includes(at))) { logRun('tuin-schoon', true); logChain(true); logQuest({'tuin-gaaf':1}); }
    const hour = Number(new Intl.DateTimeFormat('en-GB', {hour:'2-digit', hourCycle:'h23', timeZone:'Europe/Amsterdam'}).format(new Date()));
    logQuest({'tuin-flits':speedBonus >= 40 ? 1 : 0, 'tuin-nacht':hour >= 22 || hour < 4 ? 1 : 0});
  }
  awardedCoins = saveRun();
  if (state.won) {
    const points = runScore(level, attempts);
    if (points > (best.get(level.id)?.score ?? 0)) {
      best.set(level.id, {score:points, attempts:attempts.slice()});
      write('best.006.' + level.id, attempts);
      if (profile) syncRanking(profile, false).catch(() => {});
    }
  }
  catMood(state.won ? 'won' : hit ? 'happy' : 'sad', !state.lives);
  let reason = '';
  render(hit ? '' : 'Daar kan geen kat zitten. Je bent een visje kwijt.', dark, index);
  if (hit) hideWhy(board);
  else {
    const bed = level.regions[index], words = reason = showWhy(board, cells, clash(level, marks.flatMap((mark, i) => mark === 1 ? [i] : []), index, cells[index].classList.contains('fogged') || isGrey(level, bed, marks)));
    // First your cat says it. When her cloud is gone it still stands under the board, so you never see it twice.
    if (words && state.lives) byId('feedback').replaceChildren(Object.assign(document.createElement('strong'), {textContent: words, className: show.talks() ? 'later' : ''}));
  }
  if (hit && both(level, index).includes(chipCell)) foundChip(chipCell);
  // In the murder mystery week there is a clue under one of them (zaak.mjs).
  if (hit && both(level, index).includes(clueCell)) { murder.found(cells[clueCell], byId('clue-here')); clueCell = -1; }
  if (hit) {
    if (level.grijs || level.mist) colorBoard(index);
    show.hit(index, regionIcons[parseInt(level.regions[index], 36)]);
    for (const at of both(level, index).slice(1)) setTimeout(() => { if (marks[at] === 1) show.hit(at, regionIcons[parseInt(level.regions[at], 36)]); }, 260);
    if (state.won) nameBoard();
    else if (level.molen) turnAround(state.cats.size);
  }
  else {
    show.miss(index, state.lives, reason);
    if (!state.lives) show.out();
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) board.animate(
      [{transform:'translateX(0)'},{transform:'translateX(-7px)'},{transform:'translateX(6px)'},{transform:'translateX(-3px)'},{transform:'translateX(0)'}],
      {duration:330});
  }
  if (state.won) {
    const done = level;
    // A new puzzle in the casino week: a card for your poker hand.
    weekly.win(level).then(xp => { const still = () => level === done && !byId('game').hidden && !byId('gains').hidden; if (xp != null) { rocket?.won(byId('gains'), still); poker.won(byId('gains'), still); } });
    setTimeout(() => murder.won(byId('gains'), () => level === done && !byId('game').hidden && !byId('gains').hidden), 60);
    refreshWallet();
    show.win(index);
    board.classList.add('won');
    feedback('win');
    if (awardedCoins) newWorld(level);
    if (awardedCoins) setTimeout(() => feedback('coin'), 330);
    if (speedBonus) setTimeout(() => feedback('speed'), 600);
  }
  if (!state.won) show.changed(index);
  if (!hit) {
    clearTimeout(flash);
    board.querySelector('.miss')?.classList.remove('miss');
    const cell = cells[index];
    cell.classList.add('miss');
    flash = setTimeout(() => cell.classList.remove('miss'), 360);
  }
}
// After a cat the board makes a quarter turn. Everything on it stays upright.
function turnAround(found) {
  const done = level;
  setTimeout(() => {
    if (level !== done || byId('game').hidden) return;
    clearTaps();
    order = layout(level, found);
    // Without moving the squares that already lie there: only the grid changes.
    const layers = [...board.children].filter(node => !node.classList.contains('cell'));
    board.replaceChildren(...order.map(index => cells[index]), ...layers);
    colorBoard();
    cells.forEach((_, index) => nameCell(index));
    feedback('flap');
    turnBoard(board, 'turn', 0);
  }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 720);
}
// Your cat on the edge of the board: happy or sad for a moment. It stays sad when all lives are gone.
let moodTimer;
function catMood(mood, stay) {
  const cat = byId('board-cat');
  clearTimeout(moodTimer);
  cat.classList.remove('happy', 'sad', 'won', 'enters');
  if (!mood) return;
  void cat.offsetWidth;
  cat.classList.add(mood);
  if (!stay) moodTimer = setTimeout(() => cat.classList.remove(mood), mood === 'won' ? 2900 : mood === 'sad' ? 1500 : 600);
}
// Once, for whoever played the levels that were here before: they are all new, and nothing is lost.
function tellNewLevels() {
  const art = document.createElement('div'), tiles = worldOf(1).colors, on = {0:'cactus', 2:'wijzers', 4:'kommen', 6:'stenen', 8:'muizen'};
  art.className = 'levels-art';
  for (let i = 0; i < 9; i++) {
    const tile = document.createElement('span');
    tile.style.background = tiles[[0, 2, 6, 2, 2, 6, 3, 3, 11][i]];
    if (on[i]) tile.append(sign(on[i]));
    art.append(tile);
  }
  write('levels-006', true);
  unlock({name:scoreText(total) + ' nieuwe levels', art, detail:'Iedereen begint weer bij level 1. Je punten, muntjes en katten houd je.', after:openDay});
}
// Every twenty-five levels a new world opens.
function newWorld(done) {
  if (done.id % worldSize || done.id >= total) return;
  const world = worldOf(done.id + 1), art = document.createElement('div'), beds = [0, 0, 1, 2, 0, 1, 2, 3, 3];
  art.className = 'world-art';
  art.innerHTML = '<svg viewBox="0 0 96 96">' + beds.map((bed, i) => '<rect x="' + (4 + i % 3 * 30) + '" y="' + (4 + Math.floor(i / 3) * 30) + '" width="28" height="28" rx="8" fill="' + world.colors[bed * 2] + '"/>').join('') + '</svg>';
  setTimeout(() => {
    if (level === done && !byId('game').hidden) unlock({name:world.name, art, detail:'Een nieuwe wereld is open: level ' + (done.id + 1) + ' tot en met ' + (done.id + worldSize) + '.'});
  }, 1700);
}
const isWrong = index => marks[index] === 2 && !level.solution.includes(index) && both(level, index).some(at => attempts.includes(at));
function nameCell(index) {
  const {n, regions} = level, spot = order.indexOf(index), bed = regions[index], cell = cells[index];
  if (bed === '.') return;
  const place = 'Rij ' + (Math.floor(spot / n) + 1) + ', kolom ' + (spot % n + 1) + ', ', there = told(level, index) || (isWrong(index) ? 'rood kruisje' : ['leeg','kat','kruisje'][marks[index]]);
  const color = cell.classList.contains('fogged') ? 'mist' : isGrey(level, bed, marks) ? 'geen kleur' : 'gebied ' + (parseInt(bed, 36) + 1);
  cell.setAttribute('aria-label', place + color + ', ' + there);
}
// late: this one is drawn a little later (the lamps go out one after the other).
function renderCell(index, late = 0) {
  if (level.fixed.has(index)) return nameCell(index);
  if (late) return void setTimeout(() => { if (marks[index] === 2 && cells[index]?.isConnected) renderCell(index); }, late);
  const mark = marks[index];
  const cell = cells[index];
  const wrong = isWrong(index);
  const skin = mark === 1 ? selectedSkin() : '';
  const signature = mark + ':' + (skin || (wrong ? 'wrong' : ''));
  if (cell.dataset.mark === signature) return;
  cell.dataset.mark = signature;
  nameCell(index);
  if (mark === 1) cell.replaceChildren(liveCat(cellFile(skin)));
  else if (mark === 2) cell.replaceChildren(lively ? show.cross(wrong) : crossArt({wrong}));
  else if (lively) show.wipe(index);
  else cell.replaceChildren();
  cell.classList.toggle('deep', !!level.spiegel && index >= cells.length / 2);
  if (lively && mark !== 1) show.press(index);
}
// late: squares that change one after the other, seen from the square `from`.
function render(message = '', late = [], from = 0) {
  const {lives, won, cats} = replay(level, attempts), {n} = level;
  for (const [index] of cells.entries()) renderCell(index, late.includes(index) ? 160 + Math.hypot(index % n - from % n, Math.floor(index / n) - Math.floor(from / n)) * 70 : 0);
  if (late.length) feedback('lights');
  const regionCounts=Array(level.beds).fill(0);
  for (const index of [...cats, ...level.slapers || []]) regionCounts[parseInt(level.regions[index],36)]++;
  for (const [index,icon] of regionIcons.entries()) icon.classList.toggle('placed',regionCounts[index]===level.quota);
  refresh(level, board, marks);
  byId('lives').setAttribute('aria-label', lives + ' van ' + maxLives + ' levens');
  for (const [index, icon] of [...byId('lives').children].entries()) icon.classList.toggle('spent', index >= lives);
  const next=won && nextLevel();
  byId('next').hidden = !next;
  byId('done').hidden = !(won && !next);
  byId('retry').hidden = lives !== 0;
  byId('feedback').classList.toggle('won', won);
  if (won) show.letters(byId('feedback'), show.praise(lives === maxLives));
  else byId('feedback').textContent = !lives ? 'Je visjes zijn op. Probeer het nog een keer.' : message || (level.id > 8 ? '' : 'Tik voor een kruisje, tik twee keer voor een kat.');
  // What this win brought in, each on its own little chip.
  const gains = byId('gains');
  gains.hidden = !won;
  if (gains.hidden) return;
  const chip = (icon, label, i) => {
    const item = document.createElement('li');
    item.style.setProperty('--i', i);
    item.append(image(icon), label);
    return item;
  };
  gains.replaceChildren(...[['ster.svg', '+' + scoreText(runScore(level, attempts))], ...(awardedCoins ? [['coin.svg', '+' + awardedCoins]] : [])].map(([icon, label], i) => chip(icon, label, i)));
  // What you got for being quick stands beside the other coins.
  if (awardedCoins && speedBonus) gains.lastChild.append(image('bliksem.svg'), '+' + speedCoins(speedBonus));
}

byId('back').onclick = byId('done').onclick = event => curtain(event.currentTarget, () => showHome());
byId('next').onclick = () => { if (replay(level, attempts).won) { const next = nextLevel(); if (next) openLevel(next); else showHome(); } };
byId('retry').onclick = () => openLevel(level, true);
// Settings shows whether the whole game is on the device; setupUpdates fills this in.
let checkOffline = () => {};
function showHelp() {
  checkOffline();
  byId('restart').hidden = byId('game').hidden;
  if (!byId('game').hidden) {
    pauseClock();
    saveRun();
  }
  byId('help-dialog').showModal();
}
byId('help-dialog').addEventListener('close', () => {
  if (byId('game').hidden || document.hidden || clockStarted !== null) return;
  const state = replay(level, attempts);
  if (!state.won && state.lives) clockStarted = performance.now();
});
byId('home-help').onclick = byId('game-help').onclick = showHelp;
byId('restart').onclick = () => {
  byId('help-dialog').close();
  openLevel(level, true);
};

const skins = [
  {id:'miso', name:'Miso', price:0, description:'Een zonnig snoetje.'},
  {id:'pixel', name:'Pixel', price:90, previousPrice:30, description:'Zacht zwart, grote ogen.'},
  {id:'mochi', name:'Mochi', price:180, previousPrice:60, description:'Een wolkje van een kat.'},
  {id:'luna', name:'Luna', price:270, previousPrice:90, description:'Een beetje maanmagie.'},
  {id:'kaneel', name:'Kaneel', price:480, previousPrice:160, description:'Rode vacht en sproetjes.'},
  {id:'mint', name:'Mint', price:720, previousPrice:240, description:'Met een klavertje op het oor.'},
  {id:'parel', name:'Parel', price:1080, previousPrice:360, description:'Een glimmend kroontje.'},
  {id:'nova', name:'Nova', price:1560, previousPrice:520, description:'Sterren in haar vacht.'}
];
function inventory() {
  const saved = read('wardrobe', {});
  const sold = [...skins, ...styles.filter(style => style.price)];
  const owned = sold.filter(skin => skin.price === 0 || saved.owned?.includes(skin.id)).map(skin => skin.id);
  for (const cat of wheelCats) {
    if (read('wheel', {}).cats?.includes(cat.id)) owned.push(cat.id);
  }
  owned.push(...weekly.skins().map(skin=>skin.id), ...travelCats(read('travel', null)).map(cat => cat.id), ...earnedStyles(read('provinces', null)));
  const paid = Object.fromEntries(sold.filter(skin => owned.includes(skin.id)).map(skin =>
    [skin.id, saved.paid?.[skin.id] ?? skin.previousPrice ?? 0]
  ));
  return {owned, paid, selected:owned.includes(saved.selected) ? saved.selected : 'miso'};
}
function selectedSkin() { return inventory().selected; }
// The side games show your chosen cat too: they read its picture from this key (see season.mjs).
// The drawing of a cat, wherever it comes from.
function skinFile(id) {
  const pass = weekly.skinArt(id);
  return pass ? './assets/' + pass : (wheelCats.some(cat => cat.id === id) ? './skin-' : './assets/skin-') + id + '.svg';
}
// In a small square of the board the capybara is only its head: whole it would be too small to see.
const cellFile = id => skinFile(id).replace('skin-capibara.svg', 'skin-capibara-kop.svg');
function publishCat() {
  const id = selectedSkin(), pass = weekly.skinArt(id);
  loadCat(skinFile(id)); loadCat(cellFile(id));
  const art = pass ? 'assets/' + pass : wheelCats.some(cat => cat.id === id) ? 'skin-' + id + '.svg' : 'assets/skin-' + id + '.svg';
  try { localStorage.setItem(prefix + 'cat', JSON.stringify({id, art})); } catch {}
}
function coins(wardrobe = inventory()) {
  return past.coins + sums.coins + weekly.coins() + (read('wheel', {}).coins || 0) + (read('poker', null)?.coins || 0) - Object.values(wardrobe.paid).reduce((sum, amount) => sum + amount, 0) + (read('capybara', null)?.earned || 0) - (read('capybara', null)?.spent || 0);
}
function refreshWallet() {
  const amount = coins();
  if (profile && lastWallet !== undefined && lastWallet !== amount) {
    clearTimeout(walletSync);
    walletSync = setTimeout(() => syncRanking(profile, false).catch(() => {}), 600);
  }
  lastWallet = amount;
  accounts?.note();
  count(byId('home-coins'), amount);
  count(byId('shop-coins'), amount);
}
// Every cat in one list: from the shop, from the wheel, from the Battlepass and from your travels, and their styles. One
// window shows either the cats you have ("Mijn katten", on shelves) or what you can still get ("Katjeswinkel").
const today = () => isoDay(dutchDay(Date.now()));
let shownSkin = null, mine = false, shownExtra = null, inExtras = false, openShelf = null, buyStyles = false;
function allSkins() {
  const won = read('wheel', {}).cats || [];
  const cats = [...skins.map(skin => ({...skin, file:'./assets/skin-' + skin.id + '.svg'})),
    ...weekly.skins().filter(skin => !styleOf(skin.id)).map(skin => ({...skin, file:'./assets/' + skin.art})),
    ...travelCats(read('travel', null)).map(cat => ({...cat, file:catFile(cat)})),
    ...catsNow(won).map(cat => ({...cat, file:'./skin-' + cat.id + '.svg', wheel:true,
      description:won.includes(cat.id) ? 'Gewonnen met het prijzenrad.' : 'Te winnen met het prijzenrad.'}))];
  return [...cats, ...styles.map(style => ({...style, name:style.label, file:styleFile(style.id)}))];
}
// The second half of the locker: what you won for outside the capybara house (extras.mjs).
function renderExtras() {
  const list = weekly.extras(), shown = list.find(item => item.id === shownExtra) || list[0], stage = byId('shop-extra');
  stage.hidden = !shown;
  byId('shop-status').textContent = '';
  byId('shop-items').setAttribute('aria-label', 'Jouw extra’s');
  byId('shop-items').hidden = !list.length;
  byId('shop-rarity').hidden = !shown;
  byId('shop-styles').hidden = byId('province-open').hidden = true;
  byId('shop-items').className = 'shop-items';
  const action = byId('shop-action');
  action.hidden = !shown;
  if (!shown) {
    byId('shop-name').textContent = 'Nog geen extra’s';
    byId('shop-text').textContent = 'Je verdient ze met de Battlepass.';
    byId('shop-light').dataset.rarity = 'gewoon';
    return;
  }
  const {label, description, kind} = extras[shown.id], on = extraFor(kind) === shown.id, rarity = rarityOf(shown.id);
  if (stage.dataset.extra !== shown.id) { stage.dataset.extra = shown.id; stage.replaceChildren(extraArt(shown.id)); }
  stage.classList.toggle('on', on);
  byId('shop-name').textContent = label;
  byId('shop-rarity').textContent = rarity.label;
  byId('shop-rarity').dataset.rarity = byId('shop-light').dataset.rarity = rarity.key;
  byId('shop-text').textContent = description;
  action.textContent = shown.stage ? 'Battlepass level ' + shown.stage : on ? 'Zet uit' : 'Zet aan';
  action.disabled = !!shown.stage;
  action.onclick = () => {
    setExtra(shown.id, !on);
    feedback(on ? 'tap' : 'speed');
    tintBar();
    renderShop();
  };
  byId('shop-items').replaceChildren(...list.map(({id, stage:level}) => {
    const tile = document.createElement('button'), art = document.createElement('span'), name = document.createElement('span'), worn = extraFor(extras[id].kind) === id && !level;
    tile.type = 'button';
    tile.className = 'skin' + (level ? ' unowned' : '') + (worn ? ' worn' : '');
    tile.dataset.rarity = rarityOf(id).key;
    tile.setAttribute('aria-pressed', id === shown.id);
    tile.setAttribute('aria-label', extras[id].label + ', ' + (level ? 'Battlepass level ' + level : worn ? 'staat aan' : 'staat uit'));
    art.className = 'skin-art';
    art.append(extraArt(id));
    name.className = 'skin-label';
    name.textContent = level ? 'Level ' + level : kinds[extras[id].kind];
    tile.append(art, name);
    tile.onclick = () => { shownExtra = id; renderShop(); };
    return tile;
  }));
}
for (const [tab, extra] of [['cats-tab', false], ['extras-tab', true]]) byId(tab).onclick = () => { inExtras = extra; renderShop(); };
for (const [tab, choice] of [['buy-cats', false], ['buy-styles', true]]) byId(tab).onclick = () => { buyStyles = choice; shownSkin = null; renderShop(); };
// One picture you can tap. key: finds it back after everything is drawn again, so the keyboard stays where it was.
function skinTile({file, rarity, pressed, worn, faded, label, count, name, key, tap}) {
  const tile = document.createElement('button'), art = document.createElement('span'), portrait = document.createElement('img');
  tile.type = 'button';
  tile.className = 'skin' + (faded ? ' unowned' : '') + (worn ? ' worn' : '');
  tile.dataset.key = key;
  if (rarity) tile.dataset.rarity = rarity;
  tile.setAttribute('aria-pressed', pressed);
  tile.setAttribute('aria-label', name);
  art.className = 'skin-art';
  portrait.src = file;
  portrait.alt = '';
  portrait.loading = 'lazy';
  art.append(portrait);
  tile.append(art);
  if (label) {
    const text = document.createElement('span');
    text.className = 'skin-label';
    text.append(...label);
    tile.append(text);
  }
  if (count > 1) {
    const number = document.createElement('b');
    number.className = 'skin-count';
    number.textContent = count;
    tile.append(number);
  }
  tile.onclick = tap;
  return tile;
}
const heading = (text, small) => {
  const title = document.createElement('h3');
  title.className = 'shelf-title';
  title.append(text);
  if (small) { const more = document.createElement('small'); more.textContent = small; title.append(more); }
  return title;
};
function renderShop() {
  const focus = document.activeElement?.closest?.('#shop-dialog [data-key]')?.dataset.key;
  drawShop();
  if (focus) byId('shop-dialog').querySelector('[data-key="' + focus + '"]')?.focus({preventScroll:true});
}
function drawShop() {
  refreshWallet();
  const extra = mine && inExtras, forStyles = !mine && buyStyles;
  byId('cat-tabs').hidden = !mine;
  byId('shop-tabs').hidden = mine;
  byId('cats-tab').setAttribute('aria-pressed', !extra);
  byId('extras-tab').setAttribute('aria-pressed', extra);
  byId('buy-cats').setAttribute('aria-pressed', !forStyles);
  byId('buy-styles').setAttribute('aria-pressed', forStyles);
  byId('shop-dialog').classList.toggle('in-extras', extra);
  byId('shop-extra').hidden = true;
  byId('shop-rarity').hidden = byId('shop-action').hidden = false;
  const wardrobe = inventory(), balance = coins(wardrobe), all = allSkins(), find = id => all.find(skin => skin.id === id);
  const has = skin => wardrobe.owned.includes(skin.id), winnable = weekly.winnable();
  // For sale: the cats you do not have, or the styles of cats you do have. A style of a cat you can win this week is shown too.
  const list = mine ? [] : all.filter(skin => !has(skin) && !skin.story && !skin.place && !skin.pass && !!skin.of === forStyles);
  const ready = list.filter(skin => !skin.of || wardrobe.owned.includes(skin.of)), later = list.filter(skin => skin.of && winnable.some(cat => cat.id === skin.of));
  // What you just bought leaves the list but stays on the stage. With nothing left to buy the shop shows your own cat.
  const shown = find(shownSkin) || (mine ? null : ready[0] || later[0]) || find(wardrobe.selected) || all[0];
  const cat = find(catOf(shown.id)) || winnable.find(item => item.id === shown.of);
  byId('shop-title').textContent = mine ? 'Mijn katten' : 'Katjeswinkel';
  byId('shop-dialog').dataset.view = mine ? 'mine' : 'shop';
  byId('shop-items').setAttribute('aria-label', mine ? 'Jouw katten' : forStyles ? 'Stijlen die je nog kunt krijgen' : 'Katten die je nog kunt krijgen');
  byId('shop-items').hidden = !mine && !ready.length && !later.length;
  if (extra) return renderExtras();
  travel.refresh();
  byId('shop-capy-label').textContent = mine ? 'Spullen van je capibara' : 'Spullen voor je capibara';
  // The stage: the cat you tapped, with the one button that fits.
  const preview = byId('shop-preview');
  if (preview.getAttribute('src') !== shown.file) {
    const first = !preview.hasAttribute('src');
    preview.src = shown.file;
    preview.classList.remove('fresh');
    void preview.offsetWidth;
    if (!first) preview.classList.add('fresh');
  }
  // In the locker a style is still that cat; in the shop you buy the style.
  byId('shop-name').textContent = mine && cat ? cat.name : shown.name;
  byId('shop-rarity').textContent = rarityOf(shown.id).label;
  byId('shop-rarity').dataset.rarity = byId('shop-light').dataset.rarity = rarityOf(shown.id).key;
  byId('shop-text').textContent = !mine && !ready.length && !later.length ? (forStyles ? 'Je hebt alle stijlen voor jouw katten.' : 'Je hebt alle katten uit de winkel.')
    : !mine && shown.of ? 'Stijl voor ' + cat.name + '. ' + shown.description : shown.description;
  // Everything this cat can wear. What you do not have yet is a shadow until you tap it.
  // The styles of the provinces are too many for that: only the ones you have, and a button to the map.
  const wardrobeOf = mine ? stylesOf(cat.id).filter(style => !style.place || has(style)) : [], row = byId('shop-styles'), tour = byId('province-open');
  tour.hidden = !mine || !stylesOf(cat.id).some(style => style.place);
  tour.querySelector('span:last-of-type').textContent = provinces.count();
  row.hidden = !wardrobeOf.length;
  row.replaceChildren(...(wardrobeOf.length ? [cat, ...wardrobeOf.map(style => find(style.id))] : []).map(skin => skinTile({
    file:skin.file, pressed:skin === shown, worn:wardrobe.selected === skin.id, faded:!has(skin), key:'stijl-' + skin.id,
    label:[skin.of ? skin.label : 'Origineel'], name:(skin.of ? skin.label : 'Origineel') + (wardrobe.selected === skin.id ? ', jouw kat' : has(skin) ? ', in bezit' : ', nog niet in bezit'),
    tap:() => { shownSkin = skin.id; renderShop(); }
  })));
  // With a long row the one you look at is always in sight.
  const here = row.querySelector('[aria-pressed="true"]');
  if (here && row.scrollWidth > row.clientWidth) row.scrollLeft = here.offsetLeft - row.offsetLeft - (row.clientWidth - here.offsetWidth) / 2;
  const action = byId('shop-action'), active = wardrobe.selected === shown.id, short = (shown.price ?? 0) - balance;
  const needs = shown.of && !wardrobe.owned.includes(shown.of), story = shown.story && !has(shown);
  // A style that is a prize of the Battlepass: this week you can go there, later it is too late.
  const prize = shown.pass && !has(shown), open = prize && winnable.some(item => item.id === shown.id);
  action.textContent = active ? 'Dit is je kat' : has(shown) ? 'Dragen' : prize ? open ? 'Win hem in de Battlepass' : 'Zat in de Battlepass' : story ? 'Verdien hem in het verhaal' : needs ? 'Win eerst ' + cat.name : shown.wheel ? 'Naar het prijzenrad'
    : short > 0 ? 'Nog ' + scoreText(short) + ' muntjes nodig' : 'Koop voor ' + scoreText(shown.price) + ' muntjes';
  action.disabled = active || (prize && !open) || (!has(shown) && !shown.wheel && !story && !prize && !needs && short > 0);
  action.onclick = () => {
    if (has(shown)) chooseSkin(shown);
    else if (story) location.href = byId('story-open').href;
    else if (needs || prize) { byId('shop-dialog').close(); byId('pass-open').click(); }
    else if (shown.wheel) { byId('shop-dialog').close(); byId('wheel-open').click(); }
    else chooseSkin(shown);
  };
  const items = byId('shop-items');
  if (mine) {
    items.className = 'shelves';
    return items.replaceChildren(...renderShelves(wardrobe, find, cat));
  }
  items.className = 'shop-items';
  const tile = skin => skinTile({
    file:skin.file, rarity:rarityOf(skin.id).key, pressed:skin === shown, faded:true, key:skin.id,
    label:skin.wheel ? ['Rad'] : [image('coin.svg'), scoreText(skin.price)],
    name:skin.name + ', ' + rarityOf(skin.id).label.toLowerCase() + (skin.wheel ? ', te winnen met het prijzenrad' : ', ' + skin.price + ' muntjes'),
    tap:() => { shownSkin = skin.id; renderShop(); }
  });
  items.replaceChildren(...ready.map(tile), ...(later.length ? [heading('Win eerst de kat', 'Battlepass'), ...later.map(tile)] : []));
}
// The locker: a few shelves, one of them open. Every cat has one place, with the number of styles you have for it.
let freshShelf = false;
function renderShelves(wardrobe, find, cat) {
  const {now, weeks, season, always, before} = shelves(wardrobe.owned, today());
  const styled = id => 1 + stylesOf(id).filter(style => wardrobe.owned.includes(style.id)).length;
  const worn = catOf(wardrobe.selected), rank = id => rarityOf(id).rank;
  const picture = id => find(id === worn ? wardrobe.selected : id)?.file;
  const draw = shelf => {
    const box = document.createElement('section'), head = document.createElement('button'), name = document.createElement('strong'), count = document.createElement('span'), open = shelf.id === openShelf;
    const cats = shelf.cats.filter(find).sort((a, b) => rank(b) - rank(a));
    box.className = 'shelf' + (open ? ' open' : '');
    head.type = 'button';
    head.className = 'shelf-head';
    head.dataset.key = 'plank-' + shelf.id;
    head.setAttribute('aria-expanded', open);
    name.textContent = shelf.name;
    count.textContent = cats.length + ' van ' + shelf.total;
    head.append(name);
    if (!open) {
      const peek = document.createElement('span');
      peek.className = 'shelf-peek';
      peek.append(...cats.slice(0, 3).map(id => { const img = document.createElement('img'); img.src = picture(id); img.alt = ''; return img; }));
      head.append(peek);
    }
    head.append(count);
    head.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9.500 6 6 6-6"/></svg>');
    head.onclick = () => { openShelf = open ? null : shelf.id; freshShelf = !open; renderShop(); };
    box.append(head);
    if (!open) return box;
    const grid = document.createElement('div');
    grid.className = 'shelf-cats' + (freshShelf ? ' fresh' : '');
    freshShelf = false;
    grid.append(...cats.map(id => skinTile({
      file:picture(id), rarity:rarityOf(id).key, pressed:id === cat.id, worn:id === worn, count:styled(id), key:id,
      name:find(id).name + ', ' + rarityOf(id).label.toLowerCase() + (id === worn ? ', jouw kat' : ', in bezit'),
      tap:() => {
        shownSkin = id === worn ? wardrobe.selected : id;
        renderShop();
        byId('shop-dialog').scrollTo({top:0, behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
      }
    })));
    box.append(grid);
    if (!cats.length) { const hint = document.createElement('p'); hint.textContent = shelf.id === 'reis' ? 'Open het spel in een ander land en je krijgt daar een kat.' : 'Je verdient ze met de Battlepass.'; grid.replaceWith(hint); }
    if (shelf.id === 'reis') {
      const map = document.createElement('button');
      map.type = 'button';
      map.className = 'ghost';
      map.textContent = 'Bekijk de kaart';
      map.onclick = () => byId('travel-open').click();
      box.append(map);
    }
    return box;
  };
  return [...(season.length ? [heading(now.name, weeks > 1 ? 'Nog ' + weeks + ' weken' : 'Laatste week'), ...season.map(draw)] : []),
    heading('Altijd'), ...always.map(draw), ...(before.length ? [heading('Eerdere seizoenen'), ...before.map(draw)] : [])];
}
async function chooseSkin(skin) {
  shownSkin = skin.id;
  const change = () => {
    const wardrobe = inventory();
    const owned = wardrobe.owned.includes(skin.id);
    if (!owned && (skin.price === undefined || coins(wardrobe) < skin.price || (skin.of && !wardrobe.owned.includes(skin.of)))) return;
    if (!owned) {
      wardrobe.owned.push(skin.id);
      wardrobe.paid[skin.id] = skin.price;
    }
    wardrobe.selected = skin.id;
    try {
      localStorage.setItem(prefix + 'wardrobe', JSON.stringify(wardrobe));
      byId('shop-status').textContent = skin.name + ' is gekozen.';
      if (!owned) {
        feedback('speed');
        unlock({name:skin.name, art:skin.file, rarity:rarityOf(skin.id), detail:skin.of ? 'Een nieuwe stijl voor je kat.' : 'Dit is nu jouw kat.'});
      }
    } catch {
      byId('shop-status').textContent = 'Opslaan lukte niet. Probeer het nog eens.';
    }
    renderShop();
    publishCat();
    showCat();
    if (level) cells.forEach((_, index) => renderCell(index));
  };
  await transact(change);
}
function applyTheme(dark) {
  document.documentElement.dataset.theme = dark || document.documentElement.dataset.seasonMood === 'doom' ? 'dark' : 'light';
  tintBar();
  byId('theme-toggle').checked = dark;
}
applyTheme(globalThis.startDark);
for (const button of document.querySelectorAll('[data-language]')) {
  button.setAttribute('aria-pressed', button.dataset.language === (globalThis.Language?.current || 'nl'));
  button.onclick = () => { if (button.getAttribute('aria-pressed') !== 'true') globalThis.Language?.set(button.dataset.language); };
}
byId('theme-toggle').onchange = event => {
  applyTheme(event.target.checked);
  write('dark-mode', event.target.checked);
};

function openCats(own, forStyles = false) {
  byId('shop-status').textContent = '';
  shownSkin = null;
  mine = own;
  inExtras = false;
  buyStyles = forStyles;
  // The shelf with your own cat is open already.
  const {season, always, before} = shelves(inventory().owned, today());
  openShelf = [...season, ...always, ...before].find(shelf => shelf.cats.includes(catOf(selectedSkin())))?.id || null;
  renderShop();
  byId('shop-dialog').showModal();
  byId('shop-dialog').scrollTop = 0;
}
byId('shop-open').onclick = byId('wallet-open').onclick = () => openCats(false);
byId('cats-open').onclick = () => openCats(true);
window.addEventListener('storage', event => {
  if (!event.key?.startsWith(prefix)) return;
  const name = event.key.slice(prefix.length), done = name.match(/^campaign\.006\.(\d+)$/);
  if (isOld(name)) past = earlier(read, savedKeys());
  if (done) tally(Number(done[1]));
  refreshWallet();
  if (byId('shop-dialog').open) renderShop();
  if (level) cells.forEach((_, index) => renderCell(index));
});

const wear = id => {
  const skin = allSkins().find(item => item.id === id);
  if (skin) return chooseSkin(skin);
};
const feedback = initFeedback(read, write);
const show = createShow({game:byId('game'), board, livesRow:byId('lives'), boardCat:byId('board-cat'), feedback});
// Every picture of your own cat, and the hero of the week, comes alive.
for (const picture of document.querySelectorAll('.mascot, [data-my-cat], #home-hero, #shop-preview')) enliven(picture);
initHomeShow({catFile:() => skinFile(selectedSkin()), fur:() => chosenCat().fur});
const weekly=initWeekly({read,write,transact,refreshWallet,openPuzzle() {
  const item=nextLevel();
  if (!item) return false;
  openLevel(item);
  return true;
}, wear, useItem:item => capy.use(item), feedback});
const capy = initCapybara({read, write, coins, refreshWallet, transact, feedback, rewards:weekly});
// A new country goes first, then the prize wheel of the day.
const travel = initTravel({read, write, feedback, wear, worn:selectedSkin, done:() => visitWheel()});
const visitWheel = initWheel({read, write, transact, refreshWallet, feedback, onSpin:weekly.spin, wear, useItem:item => capy.use(item), busy:() => weekStrip.busy() || newYear.busy() || presents.busy() || travel.busy()});
const poker = initPoker({read, write, transact, refreshWallet, feedback, openPuzzle() {
  const item = nextLevel();
  if (item) openLevel(item);
}});
const murder = initCase({read, write, transact, refreshWallet, feedback, accusing:initAccusing({wear}), ready:() => solved() > 0, reward:weekly.solveCase, openPuzzle() {
  const item = nextLevel();
  if (item) openLevel(item);
}});
initCampfire();
// The comic of the week goes before everything else.
const weekStrip = initWeekStrip({read, write, myCat:() => allSkins().find(item => item.id === selectedSkin())?.file || './assets/skin-miso.svg', ready:() => solved() > 0, done:strip => {
  // On Saturday everybody is in the drawing room, waiting for you to say who did it.
  if (strip === murderStart + '.slot' && !murder.solved()) murder.open(() => openDay()); else openDay();
}});
const newYear = initNewYear({read, write, feedback, wear, owns:() => weekly.skins().some(skin => skin.id === 'pass-' + yearCat.id), refresh:weekly.refresh, done:() => { if (!presents.visit() && !travel.visit()) visitWheel(); }});
const presents = initPresents({read, write, feedback, wear, gave:weekly.gave, today, refresh:weekly.refresh, done:() => { if (!travel.visit()) visitWheel(); }});
byId('travel-open').onclick = travel.open;
const provinces = initProvinces({read, write, feedback, wear, worn:selectedSkin, changed() {
  // Standing in a province means you are in the Netherlands, so its cat is yours too.
  const save = read('travel', {});
  if (!save.visits?.nl) write('travel', {...save, visits:{...save.visits, nl:today()}});
  if (byId('shop-dialog').open) renderShop();
}});
byId('province-open').onclick = provinces.open;
// Your own cat sits in the garden on the home screen, next to the hero of the week.
function showCat() {
  const id = selectedSkin(), skin = allSkins().find(item => item.id === id);
  if (skin) {
    for (const picture of document.querySelectorAll('.mascot, [data-my-cat]')) picture.src = skin.file;
    byId('board-cat').style.setProperty('--fur', chosenCat().fur);
  }
  const hero = byId('home-hero');
  // Wearing the hero yourself? Then once is enough.
  hero.hidden = !hero.dataset.art || skin?.file.endsWith('/' + hero.dataset.art);
}
document.addEventListener('season', showCat);
byId('home-cat').onclick = () => {
  const cat = byId('home-cat');
  logQuest({'tuin-aai':1});
  feedback('cat');
  cat.classList.remove('hop');
  void cat.offsetWidth;
  cat.classList.add('hop');
};
followScene(byId('scene'));
// Only inside the page: with a garden of your own the word stands on <html> too, and that is not a place for a scene.
for (const garden of document.querySelectorAll('body [data-garden]')) followScene(garden, {falling:garden.matches('.game-scene, .wheel-yard .scene')});
const news = byId('news-dialog');
byId('news-open').onclick = () => { byId('help-dialog').close(); news.showModal(); };
news.addEventListener('close', () => {
  write('seen-news-016', true);
});

const rankingUrl = location.origin === 'https://berkelniels77-blip.github.io'
  ? 'https://kattentuin-klassement.kattentuin-berkelniels77.workers.dev/api/leaderboard'
  : './api/leaderboard';
async function rankingRequest(options) {
  const response = await fetch(rankingUrl, {...options, signal:AbortSignal.timeout(6500)});
  if (!response.ok) throw Error('Klassement onbereikbaar');
  return response.json();
}
// On the server the new levels have their own numbers, so they count on top of the old ones.
const rankedFrom = 10000;
function rankingChanges(player, includeRanking) {
  const synced = read(rankingSyncKey, {scores:{}});
  const currentLevel = solved() + 1;
  const balance = Math.max(0, coins());
  const ranked = new Map([...past.runs, ...[...best].map(([id, run]) => [rankedFrom + id, {...run, catalog:'006'}])]);
  return buildRankingChanges({player, best:ranked, synced, currentLevel, coins:balance, includeRanking, games:sideGameScores()});
}
// What you have in each side game, read from its own save (never written here). Every round counts (ranking-sync.mjs).
function sideGameScores() {
  const count = value => Number.isInteger(value) && value > 0 ? value : 0;
  return {
    hoeve: count(read('farm.001', null)?.xp),
    blokken: count(totalOf(read('blokken.001', null))),
    renner: count(totalOf(read('renner.001', null))),
    post: count(totalOf(read('nacht.001', null))),
    bus: count((read('bus.001', null)?.level ?? 1) - 1)
  };
}
// A server that does not know the side games yet ignores them: then they are sent again later.
function rememberRankingSync(acknowledged, response) {
  const {games, ...rest} = acknowledged;
  write(rankingSyncKey, applyRankingAcknowledgement(read(rankingSyncKey, {scores:{}}), response?.games === true ? acknowledged : rest));
}
async function syncRanking(player = profile, includeRanking = true) {
  if (!player) return includeRanking ? rankingRequest() : null;
  if (rankingSyncInFlight) {
    try { await rankingSyncInFlight; }
    catch { /* De volgende poging probeert de nog niet bevestigde verschillen opnieuw. */ }
    return syncRanking(player, includeRanking);
  }
  const changes = rankingChanges(player, includeRanking);
  if (!changes) return includeRanking ? rankingRequest() : null;
  rankingSyncInFlight = rankingRequest({
    method:'POST',
    headers:{'Content-Type':'application/json'},
    body:JSON.stringify(changes.body)
  });
  try {
    const response = await rankingSyncInFlight;
    rememberRankingSync(changes.acknowledged, response);
    return response;
  } finally {
    rankingSyncInFlight = null;
  }
}
// One tab per game, and "Algemeen" first: there all points of all games are added up.
const boardInfo = {
  algemeen: {name:'Algemeen', explain:'Al je spellen samen. Een minuut spelen telt overal ongeveer even zwaar.'},
  puzzel: {name:'Puzzels', explain:'Je beste score per level, bij elkaar opgeteld.'},
  hoeve: {name:'Kattenhoeve', explain:'Alle XP die je hoeve heeft verdiend.'},
  blokken: {name:'Blokkendoos', explain:'Al je potjes bij elkaar opgeteld.'},
  renner: {name:'Tuinrenner', explain:'Al je runs bij elkaar opgeteld.'},
  post: {name:'Kattenpost', explain:'Al je diensten bij elkaar opgeteld.'},
  bus: {name:'Kattenbus', explain:'Hoeveel levels je hebt uitgespeeld.'}
};
// A minute in one game counts about as much as a minute in another. Only for the total: every tab keeps its own points.
const weights = {renner:.07, post:.2, hoeve:10, bus:150};
function fair(result) {
  const all = result?.boards?.algemeen;
  if (!all?.every(player => player.parts)) return result;
  const algemeen = all.map(player => {
    const parts = Object.fromEntries(Object.entries(player.parts).map(([game, points]) => [game, Math.round(points * (weights[game] ?? 1))]));
    return {...player, parts, score:Object.values(parts).reduce((sum, part) => sum + part, 0)};
  }).sort((a, b) => b.score - a.score);
  return {...result, boards:{...result.boards, algemeen}};
}
let rankingData = null, rankingBoard = 'algemeen', rankingMessage = '', rankingOld = false;
for (const tab of document.querySelectorAll('.rank-tabs [data-board]')) {
  tab.onclick = () => showBoard(tab.dataset.board, true);
}
byId('ranking-tabs').addEventListener('keydown', event => {
  const tabs = [...byId('ranking-tabs').querySelectorAll('[role=tab]')];
  const step = {ArrowRight:1, ArrowLeft:-1}[event.key];
  if (!step) return;
  const next = tabs[(tabs.findIndex(tab => tab.dataset.board === rankingBoard) + step + tabs.length) % tabs.length];
  showBoard(next.dataset.board, true);
  next.focus();
});
function boardLine(board, player) {
  const li = document.createElement('li');
  const me = profile?.name === player.name;
  if (me) li.classList.add('me');
  const points = document.createElement('strong');
  points.textContent = scoreText(player.score) + (board === 'hoeve' ? ' XP' : board === 'bus' ? (player.score === 1 ? ' level' : ' levels') : '');
  const name = document.createElement('span');
  name.className = 'rank-name';
  // On the podium: your own cat for you, a cat in the colour of the medal for the others.
  const cat = document.createElement('span');
  cat.className = 'rank-cat';
  cat.setAttribute('aria-hidden', 'true');
  if (me) { const picture = document.createElement('img'); picture.src = chosenCat().art; picture.alt = ''; cat.append(picture); }
  // A name someone typed is never translated.
  name.translate = false;
  name.textContent = player.name + (me ? globalThis.Language?.current === 'nl' ? ' (jij)' : ' (you)' : '');
  if (board === 'puzzel') {
    const details = document.createElement('small');
    // This lies inside the name, so it has to be translated here.
    const solvedText = player.levels === 1 ? '1 puzzel' : scoreText(player.levels) + ' puzzels';
    details.textContent = globalThis.Language?.t(solvedText) ?? solvedText;
    name.append(details);
  }
  li.append(cat, name, points);
  profiles?.decorate(li, board, player);
  return li;
}
function showBoard(board, picked) {
  rankingBoard = board;
  for (const tab of byId('ranking-tabs').querySelectorAll('[role=tab]')) {
    const on = tab.dataset.board === board;
    tab.setAttribute('aria-selected', on);
    tab.tabIndex = on ? 0 : -1;
  }
  byId('ranking-name').textContent = boardInfo[board].name;
  byId('ranking-explain').textContent = boardInfo[board].explain;
  if (!rankingData) return;
  // An older server only knows the puzzle list.
  const players = rankingData.boards ? rankingData.boards[board] || [] : board === 'puzzel' ? rankingData.players : null;
  byId('ranking-list').replaceChildren(...(players || []).map(player => boardLine(board, player)));
  byId('ranking-list').classList.toggle('podium', (players?.length || 0) > 2);
  profiles?.podium(byId('ranking-list'), board, players || []);
  byId('ranking-status').textContent = ((!picked || rankingOld) && rankingMessage) || (players === null
    ? 'Dit klassement komt eraan zodra de klassementserver is bijgewerkt.'
    : players.length ? '' : 'Hier staan nog geen scores. Speel ' + boardInfo[board].name + ' om de eerste te zijn!');
}
function renderRanking(result, message, old = false) {
  result = fair(result);
  rankingData = result;
  rankingOld = old;
  if (!old) write('ranking-last', result);
  rankingMessage = message || '';
  showBoard(result.boards || rankingBoard === 'puzzel' ? rankingBoard : 'puzzel');
  byId('ranking-form').hidden = old;
  byId('ranking-form').querySelector('button').textContent = profile ? 'Wijzig' : 'Doe mee';
}
byId('ranking-open').onclick = async () => {
  byId('ranking-status').textContent = 'Klassement laden…';
  byId('ranking-form').hidden = true;
  byId('ranking-list').replaceChildren();
  rankingData = null;
  showBoard(rankingBoard);
  byId('nickname').value = profile?.name ?? '';
  profiles?.mine();
  byId('ranking-dialog').showModal();
  try {
    const result = profile ? await syncRanking() : await rankingRequest();
    renderRanking(result);
  } catch {
    const last = read('ranking-last', null);
    if (last) renderRanking(last, 'Geen verbinding. Dit is de laatst bekende stand.', true);
    else byId('ranking-status').textContent = 'Het gedeelde klassement is hier niet bereikbaar. Je kunt wel gewoon spelen.';
  }
};
byId('ranking-form').onsubmit = async event => {
  event.preventDefault();
  const name = byId('nickname').value.trim();
  if (!name) return;
  const token = profile?.token ?? [...crypto.getRandomValues(new Uint8Array(16))]
    .map(byte => byte.toString(16).padStart(2,'0')).join('');
  const player = {name, token};
  const button = event.submitter;
  button.disabled = true;
  try {
    const result = await syncRanking(player);
    profile = player;
    write('ranking', profile);
    renderRanking(result, best.size ? 'Je score is gedeeld.' : 'Je doet mee. Speel een level om een score te delen.');
  } catch {
    byId('ranking-status').textContent = 'Delen lukte niet. Probeer het opnieuw als je verbinding hebt.';
  } finally {
    button.disabled = false;
  }
};
// Everything the trophies look at (trophies.mjs), from the saves of all games.
function trophyFacts() {
  const {owned} = inventory(), wheel = read('wheel', {}), poker = read('poker', {});
  // Only a new level can have a new speed bonus.
  return {
    puzzles:solved(), flawless:[...past.runs.values(), ...best.values()].filter(run => run.score >= 160).length, speedy:past.speedy + sums.quick,
    cats:owned.filter(id => !styleOf(id)).length, styles:owned.filter(id => styleOf(id)).length, ...weekly.trophies(), coins:Math.max(0, coins()),
    story:Object.keys(read('verhaal.001', {}).done || {}).length, farm:read('farm.001', {}).level, blocks:read('blokken.001', {}).best, runner:read('renner.001', {}).best, bus:read('bus.001', {}).level,
    mail:read('nacht.001', {}).best, capybara:read('capybara', {}).level, provinces:Object.keys(read('provinces', {}).visits || {}).length, countries:travelCats(read('travel', null)).length,
    newYear:owned.includes('pass-' + yearCat.id), luckyCat:!!wheel.cats?.includes('gelukskat'), poker:hands.findIndex(hand => hand.id === poker.best) >= 4, murder:murder.solved()
  };
}
// Everything "Jouw 2026" tells (jaar.mjs). Only what the saves know; the cat of 2027 is not one of last year.
function yearFacts() {
  const saves = [...earned.keys()].flatMap(id => {
    const save = read('campaign.006.' + id, {}), item = levels.find(level => level.id === id), misses = item ? (save.attempts || []).filter(cat => !item.solution.includes(cat)) : [];
    return item ? [{id, ms:Number(save.elapsedMs) || 0, wrong:misses.length, misses}] : [];
  });
  const before = [...past.runs.keys()].map(id => ({id, ms:Number(read('campaign.005.' + id, {}).elapsedMs) || 0}));
  const {minutes:_, ...times} = timesOf(saves), {owned, selected} = inventory(), all = allSkins(), wins = trophyFacts(), pet = read('capybara', null), count = value => Number.isInteger(value) && value > 0 ? value : 0;
  const plain = id => id && String(id).replace(/^pass-\d{4}-\d{2}-\d{2}-/, '');
  return {
    ...times, minutes:timesOf([...before.map(save => ({...save, wrong:0})), ...saves]).minutes, puzzles:solved(), flawless:wins.flawless, quick:wins.speedy, story:wins.story, choice:read('verhaal.001', {}).choice || {}, name:profile?.name || '',
    cats:all.filter(cat => owned.includes(cat.id) && !styleOf(cat.id) && cat.id !== 'pass-' + yearCat.id).map(({id, name, file}) => ({id, name, file, fur:furOf(file)})),
    mine:skinFile(selected), mineId:selected, capy:pet && {level:pet.level || 1, look:{color:pet.color || 'honey', pattern:pet.pattern || 'plain'}, outfit:Object.fromEntries(Object.entries(pet.outfit || {}).map(([slot, id]) => [slot, plain(id)]))},
    games:[
      {icon:'./assets/spel-renner.svg', name:'Tuinrenner', value:count(wins.runner), unit:'punten'}, {icon:'./assets/spel-blokken.svg', name:'Blokkendoos', value:count(wins.blocks), unit:'punten'},
      {icon:'./assets/spel-post.svg', name:'Kattenpost', value:count(wins.mail), unit:'punten'}, {icon:'./assets/spel-bus.svg', name:'Kattenbus', value:count((wins.bus || 1) - 1), unit:'levels'}, {icon:'./assets/spel-hoeve.svg', name:'Kattenhoeve', value:count(wins.farm) > 1 ? wins.farm : 0, unit:'level'}]
  };
}
let year;
const profileCard = () => { const {owned, selected} = inventory(); return {name:profile?.name, token:profile?.token, cat:selected, art:skinFile(selected), level:solved(), cats:owned.filter(id => !styleOf(id)).length, pass:weekly.level()}; };
window.addEventListener('online', () => { if (profile) syncRanking(profile, false).catch(() => {}); });
// A tap next to a window closes it, just like the cross.
for (const id of ['news-dialog', 'wheel-dialog', 'shop-dialog', 'help-dialog', 'ranking-dialog', 'pass-dialog', 'poker-dialog', 'account-dialog']) {
  const dialog = byId(id);
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientY < box.top || event.clientY > box.bottom || event.clientX < box.left || event.clientX > box.right) dialog.close();
  });
}
let installer;
window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault();
  installer = event;
  byId('install').hidden = false;
});
byId('install').onclick = async () => {
  if (!installer) return;
  const prompt = installer;
  installer = undefined;
  byId('install').hidden = true;
  await prompt.prompt();
};

async function setupUpdates() {
  if (!('serviceWorker' in navigator)) { byId('offline-row').hidden = true; return; }
  let wasControlled = !!navigator.serviceWorker.controller;
  let reloading = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (wasControlled && !reloading) {
      reloading = true;
      location.reload();
    }
    wasControlled = true;
  });
  let registration;
  // A first download that broke off leaves nothing behind, so this can be called again to start over.
  async function connect() {
    const found = await navigator.serviceWorker.register('./sw.js', {updateViaCache: 'none'});
    if (found === registration) return;
    registration = found;
    watchInstallation();
    registration.addEventListener('updatefound', watchInstallation);
    showUpdate();
  }
  function showUpdate() {
    const dialog = byId('update');
    if (registration?.waiting && navigator.serviceWorker.controller) {
      // Never in the middle of a puzzle or over another window: it waits for a quiet home screen.
      if (!byId('home').hidden && !document.querySelector('dialog[open]')) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }
  function watchInstallation() {
    const worker = registration.installing;
    worker?.addEventListener('statechange', () => {
      showUpdate();
      // The connection fell away halfway. What came in is kept, so try again soon for the rest.
      if (worker.state === 'redundant' && !registration.waiting && !reloading) setTimeout(look, 20000);
    });
  }
  const look = () => { if (!document.hidden && navigator.onLine) registration?.update().catch(() => {}); };
  const later = (time, value) => new Promise(done => setTimeout(done, time, value));
  function filesMissing(worker) {
    const {port1, port2} = new MessageChannel();
    const answer = new Promise(done => { port1.onmessage = event => done(event.data); });
    worker.postMessage('offline', [port2]);
    return Promise.race([answer, later(30000, -1)]);
  }
  let checking = false;
  checkOffline = async () => {
    if (checking) return;
    checking = true;
    const state = byId('offline-state');
    if (state.dataset.state !== 'ready') { state.dataset.state = 'busy'; state.textContent = 'Opslaan…'; }
    let ready = false;
    try {
      await connect();
      const worker = registration.active || (await Promise.race([navigator.serviceWorker.ready, later(60000)]))?.active;
      ready = !!worker && await filesMissing(worker) === 0;
    } catch { /* Zonder internet valt er de eerste keer niets op te slaan. */ }
    state.dataset.state = ready ? 'ready' : 'no';
    state.textContent = ready ? 'Staat klaar' : 'Nog internet nodig';
    checking = false;
  };
  window.addEventListener('online', () => { checkOffline(); look(); });
  checkOffline();
  // Ask the phone not to clean up the game and the progress. Firefox would show a question, so there only in the installed app.
  if (matchMedia('(display-mode: standalone)').matches || !navigator.userAgent.includes('Firefox')) navigator.storage?.persist?.().catch(() => {});
  // It takes a second or two before the new version has taken over and the page starts again.
  byId('update-apply').onclick = event => {
    if (!registration?.waiting) return;
    event.currentTarget.disabled = true;
    event.currentTarget.textContent = 'Bijwerken…';
    registration.waiting.postMessage('activate');
  };
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
      showUpdate();
      look();
    }
  });
  showUpdate();
  setInterval(() => { if (registration?.waiting) showUpdate(); }, 3000);
}


try {
  const stored = savedKeys(), mine = [...stored].flatMap(name => name.match(/^(?:best|campaign)\.006\.(\d+)$/)?.[1] ?? []).map(Number);
  for (const id of new Set(mine)) tally(id);
  await loadLevels(Math.min(total, Math.max(0, ...mine) + 1));
  past = earlier(read, stored);
  await weekly.start();
  profile = read('ranking', null);
  if (profile) syncRanking(profile, false).catch(() => {});
  byId('play').disabled = false;
  accounts = initAccount({card:() => ({level:solved(), coins:Math.max(0, coins())}), home:() => !byId('home').hidden && !document.querySelector('dialog[open]'), nickname:() => read('ranking', null)?.name});
  profiles = initProfile({read, write, facts:trophyFacts, me:profileCard, today, feedback, home:() => !byId('home').hidden && !document.querySelector('dialog[open], .midnight')});
  rocket = initRocket({read, write, today, feedback, weekly:weekly.rocket, me:() => ({token:read('ranking', null)?.token, cat:selectedSkin()}), home:() => !byId('home').hidden && !document.querySelector('dialog[open], .midnight'),
    play:() => byId('play').click(), join:() => byId('ranking-open').click(), wear});
  year = initYear({read, write, today, feedback, facts:yearFacts, levelOf:id => levels.find(item => item.id === id), gift:() => weekly.present('jaar-2026', watch),
    async rivals() { const {boards, players} = await rankingRequest(); return (boards?.algemeen || players || []).map(({name, score}) => ({name, score})); }});
  showHome(false);
  if (!read('seen-news-016', false)) { news.showModal(); hold(news); }
  capy.nudge();
  if (past.runs.size && !read('levels-006', false)) tellNewLevels(); else openDay();
  setupUpdates().catch(error => console.warn('Offline modus kon niet worden gestart.', error));
  setInterval(speedMeter,120);
} catch (error) {
  byId('load-error').hidden = false;
  console.error(error);
}
// At the end of a chapter of the story you can put the new cat on right away (verhaal/).
try {
  const wish = read('story-wear', null);
  if (wish) { localStorage.removeItem(prefix + 'story-wear'); wear(wish); }
} catch {}
try { publishCat(); showCat(); } catch {}

