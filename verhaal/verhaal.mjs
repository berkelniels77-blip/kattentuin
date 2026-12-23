// The story: a map with a path, comics in between, puzzles with something of their own on the board and two bosses.
// It stands next to the normal levels: it has its own save and never touches theirs. Who says what is in story.mjs.
import {CAST, boardOf, chapters, choices, dropped, nodes, rounds, rules, strips, talk, valueOf} from './story.mjs';
import {puzzels} from './puzzels.mjs';
import {decor, front} from './decor.mjs';
import {createCover} from './bazen.mjs';
import {storyCats} from './gifts.mjs';
import {buzz, calm, chosenCat, store} from '../spellen/kit.mjs';
import {createShow, crossArt, headArt} from '../puzzle-show.mjs';
import {createSky} from '../capy-fx.mjs';
import {hop, liveCat, loadCat, mood, pick} from '../cat-life.mjs';
import {turnBoard, turnOver} from '../nightmare-test/show.mjs';
import {sfx} from '../spellen/sfx.mjs';
import {hit, ladder, music} from '../sound.mjs';
import {unlock} from '../unlock.mjs';
import {rarityOf} from '../rarity.mjs';

const $ = id => document.getElementById(id), asset = file => new URL('../assets/' + file, import.meta.url).href;
const el = (tag, className, content) => { const node = document.createElement(tag); if (className) node.className = className; if (content) node.textContent = content; return node; };
const save = store('verhaal.001'), data = save.load({});
for (const part of ['done', 'choice', 'read', 'gifts']) data[part] ||= {};
const keep = () => save.save(data);
const fileOf = who => who === 'ik' ? chosenCat().art : asset('skin-' + who + '.svg');
const furOf = who => who === 'ik' ? chosenCat().fur : CAST[who].fur;
// These cats are only a head; the others have shoulders, so they stand a little higher.
const onlyHead = who => /skin-(miso|pixel|mochi|luna|kaneel|mint|parel|nova|aurora|saffier)\.svg$/.test(fileOf(who));
const speakUp = (who, at = 0) => hit('mew', CAST[who]?.voice || 69, {vol: .15, at});
const felt = {cat: 12, miss: 35, win: 30};
const feedback = (kind, step = 0) => { sfx[kind]?.(kind === 'cat' ? Math.round(step / 2) : step); if (felt[kind]) buzz(felt[kind]); };
const theme = document.documentElement.dataset.theme;

// ---------- The comics ----------
let telling = null;
// Shows a comic, one picture for every tap. Gives back what was chosen, when there is something to choose.
function tell(id) {
  return new Promise(done => {
    const dialog = $('strip'), panels = strips[id].map(draw), question = choices[id];
    let at = -1;
    $('pages').replaceChildren(...panels.map(panel => panel.node));
    $('pages').dataset.count = panels.length;
    $('choice').hidden = true;
    $('turn').hidden = false;
    dialog.showModal();
    const end = choice => {
      if (telling !== me) return;
      telling = null;
      data.read[id] = true;
      if (question && choice) data.choice[question.key] = choice;
      keep();
      dialog.close();
      done(choice);
    };
    const ask = () => {
      $('turn').hidden = true;
      $('choice').hidden = false;
      $('choice').firstElementChild.textContent = question.ask;
      $('choice').lastElementChild.replaceChildren(...question.options.map(option => {
        const button = el('button', 'option'), words = el('span', '', option.label), picture = el('span', 'option-art');
        button.type = 'button';
        if (option.cat) picture.append(liveCat(fileOf(option.cat))); else picture.innerHTML = decor(option.decor);
        words.append(el('small', '', option.help));
        button.append(picture, words);
        button.onclick = () => { sfx.care(); end(option.id); };
        return button;
      }));
      if (!calm()) $('choice').animate([{opacity: 0, transform: 'translateY(26px)'}, {opacity: 1, transform: 'none'}], {duration: 320, easing: 'cubic-bezier(.3,.7,.3,1.2)'});
      // The pictures may have become smaller.
      telling.place();
      $('pages').scrollTop = 9999;
      $('choice').querySelector('button').focus();
    };
    const me = telling = {
      place() { for (const panel of panels) panel.place(); },
      next() {
        // Two taps quickly after each other show two pictures, never half of one.
        if (at === panels.length - 1) return question ? undefined : end();
        panels[++at].show();
        if (at < panels.length - 1) return;
        if (question) setTimeout(() => { if (telling === me) ask(); }, calm() ? 0 : 700);
        else $('turn').textContent = 'Verder';
      },
      skip() { if (!question) return end(); while (at < panels.length - 1) panels[++at].show(true); ask(); }
    };
    $('turn').textContent = 'Volgende';
    $('skip').hidden = false;
    me.next();
    $('turn').focus();
  });
}
$('turn').onclick = () => { sfx.tap(); telling?.next(); };
$('skip').onclick = () => { $('skip').hidden = true; telling?.skip(); };
$('pages').onclick = () => { if (!$('turn').hidden) $('turn').click(); };
$('strip').addEventListener('cancel', event => { event.preventDefault(); telling?.skip(); });

function draw({decor: name, half, cast = [], say = [], caption, shout, low}) {
  const node = el('figure', 'panel' + (half ? ' half' : '') + (low ? ' low' : '') + (say.length > 1 ? ' two' : '') + (cast.length > 3 ? ' many' : '')), back = el('div', 'panel-back'), stage = el('div', 'panel-cast'), before = el('div', 'panel-front');
  back.innerHTML = decor(name);
  before.innerHTML = front(name);
  const actors = cast.map(({who, x, up = 0, big, cracks}) => {
    const actor = el('span', 'actor' + (big ? ' giant' : '') + (onlyHead(who) ? ' head' : ''));
    actor.style.setProperty('--x', x);
    actor.style.setProperty('--up', up);
    actor.append(liveCat(fileOf(who)));
    if (cracks) crack(actor.firstChild, cracks);
    stage.append(actor);
    return actor;
  });
  // In your own language right away, because the clouds are measured.
  const words = text => globalThis.Language?.t(text) ?? text;
  const bubbles = say.map(({who, text}) => { const bubble = el('p', 'bubble', words(text)); bubble.dataset.who = cast.findIndex(item => item.who === who); return bubble; });
  node.append(back, stage, before);
  if (caption) node.append(el('figcaption', '', words(caption)));
  node.append(...bubbles);
  if (shout) node.append(el('strong', 'shout', shout));
  // Each cloud with words hangs above the one who speaks, inside the picture.
  function place() {
    const {width} = node.getBoundingClientRect();
    if (!width) return;
    let top = node.querySelector('figcaption') && !low ? node.querySelector('figcaption').offsetHeight + 12 : 8;
    bubbles.forEach((bubble, i) => {
      const x = cast[bubble.dataset.who].x / 100 * width, wide = bubble.offsetWidth, left = Math.max(8, Math.min(width - wide - 8, x - wide / 2));
      bubble.style.left = left + 'px';
      bubble.style.top = top + 'px';
      bubble.style.setProperty('--tail', Math.max(18, Math.min(wide - 18, x - left)) + 'px');
      // The second one a bit lower, or under the first when they would touch.
      const other = bubbles[i + 1];
      if (other) { const to = cast[other.dataset.who].x / 100 * width, start = Math.max(8, Math.min(width - other.offsetWidth - 8, to - other.offsetWidth / 2)); top += start > left + wide + 4 || start + other.offsetWidth < left - 4 ? 16 : bubble.offsetHeight + 7; }
    });
  }
  function show(fast) {
    node.classList.add('shown');
    place();
    cast.forEach(({feel}, i) => { if (feel) setTimeout(() => mood(actors[i].firstChild, feel, feel === 'dozy' ? 1500 : 3200), feel === 'dozy' ? 0 : 420); });
    node.scrollIntoView({block: 'nearest', behavior: calm() ? 'auto' : 'smooth'});
    if (fast || calm()) return;
    hit('brush', 60, {vol: .1}); hit('wood', 62, {vol: .14});
    node.animate([{opacity: 0, transform: `translateY(34px) rotate(${half ? 2.5 : -1.5}deg) scale(.86)`}, {opacity: 1, transform: 'translateY(-4px) rotate(0) scale(1.015)', offset: .7}, {transform: 'none'}], {duration: 380, easing: 'cubic-bezier(.3,.7,.3,1)'});
    actors.forEach((actor, i) => actor.animate([{transform: 'translateY(105%)'}, {transform: 'translateY(-7%)', offset: .7}, {transform: 'none'}], {duration: 420, delay: 160 + i * 90, fill: 'backwards', easing: 'cubic-bezier(.3,.7,.3,1)'}));
    bubbles.forEach((bubble, i) => {
      const late = 430 + i * 520, {who} = cast[bubble.dataset.who];
      bubble.animate([{opacity: 0, transform: 'scale(.2)'}, {opacity: 1, transform: 'scale(1.07)', offset: .65}, {transform: 'none'}], {duration: 260, delay: late, fill: 'backwards', easing: 'ease-out'});
      setTimeout(() => { if (!telling || !node.isConnected) return; speakUp(who); hop(actors[bubble.dataset.who].firstChild, 9); }, late);
    });
    if (shout) { node.querySelector('.shout').animate([{opacity: 0, transform: 'rotate(-8deg) scale(3)'}, {opacity: 1, transform: 'rotate(-8deg) scale(.92)', offset: .6}, {transform: 'rotate(-8deg) scale(1)'}], {duration: 360, delay: 260, fill: 'backwards', easing: 'ease-in'}); setTimeout(() => { sfx.bang(); buzz(30); }, 460); }
  }
  return {node, show, place: () => { if (node.classList.contains('shown')) place(); }};
}
addEventListener('resize', () => telling?.place());
// The iron mask gets cracks: one more after every round.
const cracksAt = ['M41 33l5 8-5 6 6 8-3 5', 'M66 38l-7 7 6 6-8 6 4 8', 'M30 64l7-3 3 6 8-2'];
async function crack(cat, count) {
  await loadCat(cat.dataset.cat);
  await new Promise(done => setTimeout(done));
  cat.querySelector('svg')?.insertAdjacentHTML('beforeend', `<g fill="none" stroke="#141a1e" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${cracksAt.slice(0, count).map(d => `<path d="${d}"/>`).join('')}</g>`);
}

// ---------- The map ----------
const isOpen = node => { const i = nodes.findIndex(item => item.id === node.id); return !i || !!data.done[nodes[i - 1].id]; };
const upNext = () => nodes.find(node => !data.done[node.id]);
const seat = node => [node.at[0] * 3.6, node.at[1] * 5.2];
// A soft line through all the places. upto: only the first so many pieces of it.
function road(list, upto = 99) {
  const points = list.map(seat);
  return points.slice(1).slice(0, upto).reduce((path, [x, y], i) => {
    const [x0, y0] = points[Math.max(0, i - 1)], [x1, y1] = points[i], [x3, y3] = points[Math.min(points.length - 1, i + 2)], pull = .19;
    return path + `C${(x1 + (x - x0) * pull).toFixed(1)} ${(y1 + (y - y0) * pull).toFixed(1)} ${(x - (x3 - x1) * pull).toFixed(1)} ${(y - (y3 - y1) * pull).toFixed(1)} ${x} ${y}`;
  }, `M${points[0]}`);
}
let page = 0;
// from: the place you just finished; your cat walks on from there.
function openMap(from) {
  leaveGame();
  $('game').hidden = true;
  $('map').hidden = false;
  if (theme) document.documentElement.dataset.theme = theme; else delete document.documentElement.dataset.theme;
  music.start('verhaal');
  const next = upNext();
  page = chapters.indexOf(chapters.find(chapter => chapter.nodes.some(node => node.id === (from && from.id !== chapter.nodes.at(-1).id ? from.id : next?.id))) || chapters.at(-1));
  renderMap(from);
  // A boss is beaten: his cat is yours, also when the game was closed before you saw it.
  const owed = chapters.find(item => data.done[item.nodes.at(-1).id] && !data.gifts[item.prize.id]);
  if (owed) setTimeout(() => reward(owed), calm() ? 0 : 500);
}
function renderMap(from) {
  const chapter = chapters[page], next = upNext(), here = chapter.nodes.find(node => node.id === next?.id) || chapter.nodes.at(-1), chart = $('chart');
  $('chapters').replaceChildren(...chapters.map((item, i) => {
    const tab = el('button', '', 'Hoofdstuk ' + item.id), locked = !isOpen(item.nodes[0]);
    tab.type = 'button';
    tab.setAttribute('aria-pressed', i === page);
    tab.disabled = locked;
    if (locked) tab.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="3" fill="currentColor"/><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2.6"/></svg>');
    tab.onclick = () => { page = i; sfx.tap(); renderMap(); };
    return tab;
  }));
  $('chapter-name').textContent = chapter.name;
  chart.innerHTML = decor(chapter.map) + `<svg class="road" viewBox="0 0 360 520" aria-hidden="true"><path d="${road(chapter.nodes)}"/><path class="gone" d="${road(chapter.nodes, chapter.nodes.indexOf(here))}"/></svg>`;
  chapter.nodes.forEach((node, i) => {
    const spot = el('button', 'spot' + (node.boss ? ' boss' : '') + (data.done[node.id] ? ' done' : node.id === next?.id ? ' now' : ' locked'), node.boss ? '' : String(i + 1));
    spot.type = 'button';
    spot.style.left = node.at[0] + '%';
    spot.style.top = node.at[1] + '%';
    spot.disabled = !isOpen(node);
    spot.setAttribute('aria-label', (node.boss ? 'Eindbaas: ' + node.name : 'Puzzel ' + (i + 1)) + (data.done[node.id] ? ', opgelost' : isOpen(node) ? '' : ', nog op slot'));
    if (node.boss) spot.append(liveCat(fileOf(data.done[node.id] && node.boss === 'doemsnor' ? 'doemsnorvrij' : node.boss)));
    spot.onclick = () => { sfx.tap(); play(node); };
    chart.append(spot);
  });
  // Who you found sits in the garden again.
  for (const [who, x, y, when] of page ? [['schildwacht', 50, 77.5, '']] : [['mochi', 31, 85, '1-4'], ['peperkoek', 58, 86.5, '1-9']]) if (!when || data.done[when]) {
    const friend = el('span', 'friend');
    friend.style.left = x + '%'; friend.style.top = y + '%';
    friend.append(liveCat(fileOf(who)));
    friend.onclick = () => { hop(friend.firstChild, 14); mood(friend.firstChild, 'glad', 1100); speakUp(who); };
    chart.append(friend);
  }
  const walker = el('span', 'walker'), start = from && chapter.nodes.find(node => node.id === from.id);
  walker.append(liveCat(chosenCat().art));
  // In front of a boss your cat stands beside him.
  const [left, top] = here.boss ? [here.at[0] - 19, here.at[1] + 7] : here.at;
  walker.style.left = left + '%'; walker.style.top = top + '%';
  chart.append(walker);
  if (start && start !== here && !calm()) {
    // Over the road from the last place to this one, with a hop at every step.
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'path'), a = chapter.nodes.indexOf(start), all = chapter.nodes.slice(0, a + 2);
    line.setAttribute('d', road(chapter.nodes));
    const long = line.getTotalLength(), near = target => { let best = 0, far = 1e9; for (let i = 0; i <= 200; i++) { const p = line.getPointAtLength(long * i / 200), d = Math.hypot(p.x - target[0], p.y - target[1]); if (d < far) { far = d; best = i / 200; } } return best; };
    const begin = near(seat(start)), end = near(seat(all.at(-1)));
    walker.animate(Array.from({length: 25}, (_, i) => { const p = line.getPointAtLength(long * (begin + (end - begin) * i / 24)); return {left: p.x / 3.6 + '%', top: p.y / 5.2 + '%', transform: `translate(-50%, ${-92 - Math.abs(Math.sin(i / 24 * Math.PI * 4)) * 22}%)`}; }), {duration: 1300, delay: 250, fill: 'backwards', easing: 'ease-in-out'});
    for (let i = 0; i < 4; i++) setTimeout(() => { if (!$('map').hidden) hit('wood', ladder(i), {vol: .16}); }, 420 + i * 320);
  }
  const go = $('go'), done = chapter.nodes.every(node => data.done[node.id]);
  go.textContent = done ? page < chapters.length - 1 ? 'Naar hoofdstuk ' + (page + 2) : 'Lees het slot nog een keer' : here.boss ? 'Versla ' + here.name : 'Speel puzzel ' + (chapter.nodes.indexOf(here) + 1);
  go.onclick = () => {
    sfx.tap();
    if (!done) return play(here);
    if (page < chapters.length - 1) { page++; return renderMap(); }
    tell('thuis');
  };
}

// ---------- A puzzle ----------
const colors = ['#eabd49', '#eb91ba', '#67b9d9', '#a78ada', '#8ec66f', '#48a9a4', '#f4a877', '#b1c6da', '#ad7958'];
const board = $('board'), sky = createSky($('game'), 420);
let node = null, round = 0, puzzle = null, marks = [], cells = [], heads = [], lives = 3, tint = [], over = true, locked = false, fixed = new Set(), used = {}, turns = 0, stroke = null, lastTap = null, waiting = 0;
const mate = () => node.boss || valueOf(node.mate, data.choice), boardCat = () => $('board-cat').querySelector('.cat-live');
const show = createShow({game: $('game'), board, livesRow: $('lives'), boardCat: $('board-cat'), feedback, catFile: () => chosenCat().art, sky, talk: () => talk[mate()], visits: () => !node?.boss});
const cover = createCover({cover: $('cover'), board: () => ({n: puzzle.n, cells, marks, solution: puzzle.solution}), fx: sky.fx, wake: sky.wake, boss: boardCat});
const total = () => node.rounds.reduce((sum, item, i) => sum + puzzels[boardOf(node, data.choice, i)].n, 0);
const found = () => marks.filter(mark => mark === 1).length;

async function play(next) {
  if (next.before && (!data.read[next.before] || data.done[next.id])) await tell(next.before);
  // Closed the game in the middle of a comic with a question? Then it is asked now.
  if (next.needs && !data.choice[choices[next.needs].key]) await tell(next.needs);
  const run = data.run?.id === next.id ? data.run : null;
  open(next, run ? run.round : 0, run);
}
function leaveGame() {
  cover.clear();
  clearTimeout(waiting);
  if (!$('game').hidden) show.close();
  over = true;
}
// A square and everything on it a quarter to the right.
const turned = (list, n) => list.map((_, i) => list[(n - 1 - i % n) * n + Math.floor(i / n)]);
const turnedAt = (i, n) => i % n * n + n - 1 - Math.floor(i / n);

function open(next, at = 0, run = null) {
  node = next;
  round = at;
  const id = boardOf(node, data.choice, round), base = puzzels[id], rule = node.rounds ? 'baas-' + node.rounds[round].trick : valueOf(node.rule, data.choice);
  puzzle = {...base, regions: [...base.regions], solution: [...base.solution]};
  turns = run?.turns || 0;
  for (let i = 0; i < turns % 4; i++) { puzzle.regions = turned(puzzle.regions, puzzle.n); puzzle.solution = puzzle.solution.map(cell => turnedAt(cell, puzzle.n)); }
  const {n} = puzzle, size = n * n;
  if (!$('game').hidden) show.leave();
  leaveGame();
  $('map').hidden = true;
  $('game').hidden = false;
  fixed = new Set(base.roet || []);
  marks = run?.marks?.length === size ? [...run.marks] : Array.from({length: size}, (_, i) => fixed.has(i) ? 2 : 0);
  lives = run?.lives || node.lives || 3;
  used = {...run?.used};
  tint = run?.tint?.length === n ? run.tint : Array.from({length: n}, (_, i) => i);
  over = locked = false;
  stroke = lastTap = null;
  crumbs.clear();
  // In the cellar and in the castle it is dark.
  const place = {roet: 'spoor', dak: 'dak', kelder: 'kelder', streng: 'poort', ketting: 'kerker'}[rule] || (node.boss === 'roetsnor' ? 'stookhok' : 'troon');
  if (place !== 'spoor') document.documentElement.dataset.theme = 'dark'; else if (theme) document.documentElement.dataset.theme = theme; else delete document.documentElement.dataset.theme;
  $('backdrop').innerHTML = decor(place);
  $('game').classList.toggle('fight', !!node.boss);
  $('game-title').textContent = node.boss ? node.name : 'Puzzel ' + (node.chapter.nodes.findIndex(item => item.id === node.id) + 1);
  $('rule').textContent = rules[rule].text;
  $('help-rule').textContent = rules[rule].help || rules[rule].text;
  $('feedback').textContent = '';
  $('feedback').classList.remove('won');
  $('on').hidden = $('retry').hidden = true;
  $('lives').replaceChildren(...Array.from({length: node.lives || 3}, () => { const fish = el('img'); fish.src = asset('fish.png'); fish.alt = ''; return fish; }));
  board.classList.remove('won');
  board.style.setProperty('--n', n);
  $('cover').style.setProperty('--n', n);
  const moments = show.plan({n, regions: puzzle.regions.join('')});
  cells = puzzle.regions.map((_, i) => {
    const cell = el('button', 'cell');
    cell.type = 'button';
    cell.dataset.index = i;
    cell.tabIndex = i ? -1 : 0;
    cell.style.setProperty('--delay', moments[i] + 'ms');
    cell.onkeydown = event => keyCell(event, i);
    cell.onclick = event => { if (event.detail === 0) tap(i); };
    return cell;
  });
  heads = tint.map(() => { const head = el('span'); head.append(headArt()); return head; });
  board.replaceChildren(...cells);
  $('region-strip').replaceChildren(...heads);
  setCat();
  paintBoard();
  lively = false;
  renderAll();
  lively = true;
  drawState();
  show.open({level: {n, regions: puzzle.regions.join('')}, cells, heads, marks, lives, over: false});
  // What lies on the board from the start.
  for (const i of base.roet || []) cover.put('poot', i);
  for (const i of base.sneeuw || []) if (!marks[i]) cover.put('sneeuw', i, 300 + Math.random() * 400);
  for (const i of (base.kruimels || []).flat()) if (cover.kind(i) !== 'sneeuw') cover.put('kruimel', i); else crumbs.add(i);
  (base.ketting || []).slice(found() * 2).forEach((i, k) => cover.put('ketting', i, 300 + k * 60));
  if (base.donker) { cover.dark(); cover.light(); }
  music.start(node.boss ? 'baas' : 'verhaal');
  music.layer('spannend', !!node.boss && round === node.rounds.length - 1 && round > 0);
  if (node.boss) setTimeout(() => { if (!over) show.mumble(round || node.boss === 'doemsnor' ? rounds[round] : pick(talk[node.boss].start), 2400); }, 900);
  keepRun();
}
const crumbs = new Set();
function setCat(sad) {
  const holder = $('board-cat'), who = mate();
  holder.style.setProperty('--fur', furOf(who));
  holder.style.setProperty('--aura', who === 'roetsnor' ? 'rgb(255 154 61 / .8)' : 'rgb(124 240 106 / .5)');
  const cat = liveCat(fileOf(who));
  holder.firstElementChild.replaceChildren(cat);
  holder.classList.remove('sad', 'won', 'happy', 'dives', 'fallen');
  if (sad) holder.classList.add('sad');
  if (node.boss === 'doemsnor' && round) crack(cat, round);
}
function keepRun() { data.run = over ? null : {id: node.id, round, marks, lives, turns, tint, used}; keep(); }

// The colours and the borders of every bed.
function paintBoard() {
  const {n, regions} = puzzle;
  cells.forEach((cell, i) => {
    const row = Math.floor(i / n), col = i % n;
    cell.style.setProperty('--tile', colors[tint[parseInt(regions[i], 36)]]);
    for (const [side, other, edge] of [['t', i - n, !row], ['r', i + 1, col === n - 1], ['b', i + n, row === n - 1], ['l', i - 1, !col]]) {
      cell.classList.toggle('e' + side, edge);
      cell.classList.toggle('r' + side, !edge && regions[other] !== regions[i]);
    }
  });
  heads.forEach((head, bed) => head.style.setProperty('--tile', colors[tint[bed]]));
}
let lively = false;
// marks: 0 nothing, 1 a cat, 2 a cross, 3 a mistake.
function renderCell(i) {
  const mark = marks[i], cell = cells[i], look = mark + (mark === 1 ? chosenCat().id : '');
  cell.setAttribute('aria-label', `Rij ${Math.floor(i / puzzle.n) + 1}, kolom ${i % puzzle.n + 1}, kleur ${parseInt(puzzle.regions[i], 36) + 1}, ${fixed.has(i) ? 'pootafdruk' : ['leeg', 'kat', 'kruisje', 'rood kruisje'][mark]}`);
  if (cell.dataset.mark === look) return;
  cell.dataset.mark = look;
  if (fixed.has(i)) return;
  if (mark === 1) cell.replaceChildren(liveCat(chosenCat().art));
  else if (mark) cell.replaceChildren(lively ? show.cross(mark === 3) : crossArt({wrong: mark === 3}));
  else if (lively) show.wipe(i);
  else cell.replaceChildren();
  if (lively && mark !== 1) show.press(i);
}
const renderAll = () => cells.forEach((_, i) => renderCell(i));
function drawState() {
  $('lives').setAttribute('aria-label', lives + ' van ' + (node.lives || 3) + ' levens');
  [...$('lives').children].forEach((fish, i) => fish.classList.toggle('spent', i >= lives));
  heads.forEach((head, bed) => head.classList.toggle('placed', puzzle.solution.some(i => parseInt(puzzle.regions[i], 36) === bed && marks[i] === 1)));
  const bar = $('boss-bar');
  bar.hidden = !node.boss;
  if (node.boss) {
    const before = node.rounds.slice(0, round).reduce((sum, _, i) => sum + puzzels[boardOf(node, data.choice, i)].n, 0), left = total() - before - found();
    bar.style.setProperty('--p', left / total());
    bar.setAttribute('aria-label', 'Nog ' + left + ' katten tot je wint');
    $('boss-dots').replaceChildren(...node.rounds.length > 1 ? node.rounds.map((_, i) => el('b', i < round ? 'gone' : i === round ? 'on' : '')) : []);
  }
  // Whoever you freed first helps you once in every round.
  const helper = node.boss === 'doemsnor' && data.choice.helper, button = $('helper');
  button.hidden = !helper || over;
  if (button.hidden) return;
  if (button.dataset.who !== helper) {
    button.dataset.who = helper;
    button.replaceChildren(liveCat(fileOf(helper)), el('span', '', helper === 'vonkpoot' ? 'Vonk!' : 'Spreuk!'));
  }
  button.disabled = !!used.helper;
}

// ---------- Your finger ----------
const canPlay = i => !over && !locked && marks[i] !== 1 && !fixed.has(i);
// Snow and soot first have to go; a chain only rattles. True when the tap was for that.
function covered(i) {
  const kind = cover.kind(i);
  if (kind === 'ketting') { cover.rattle(i); return true; }
  if (kind !== 'roet' && kind !== 'sneeuw') return false;
  cover.take(i, 'wipe');
  if (crumbs.delete(i)) setTimeout(() => cover.put('kruimel', i), 90);
  return true;
}
function tap(i) {
  if (!canPlay(i) || covered(i)) return;
  marks[i] = marks[i] ? 0 : 2;
  if (marks[i]) feedback('cross');
  renderCell(i);
  show.changed(i);
  keepRun();
}
function keyCell(event, i) {
  const {n} = puzzle, step = {ArrowLeft: i % n ? -1 : 0, ArrowRight: i % n < n - 1 ? 1 : 0, ArrowUp: i >= n ? -n : 0, ArrowDown: i < n * (n - 1) ? n : 0}[event.key];
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    if (event.repeat || !canPlay(i)) return;
    if (event.key === ' ') tap(i); else if (!covered(i)) placeCat(i);
  } else if (step !== undefined) {
    event.preventDefault();
    focusCell(i + step, true);
  }
}
function focusCell(i, focus) {
  const stop = board.querySelector('[tabindex="0"]');
  if (stop) stop.tabIndex = -1;
  cells[i].tabIndex = 0;
  if (focus) cells[i].focus();
}
board.onpointerdown = event => {
  const cell = event.target.closest('.cell');
  if (!event.isPrimary || event.button || stroke || !cell) return;
  event.preventDefault();
  const i = Number(cell.dataset.index), now = performance.now();
  focusCell(i, false);
  if (lastTap?.i === i && now - lastTap.time <= 310) {
    const {before} = lastTap;
    lastTap = null;
    if (!canPlay(i)) return;
    marks[i] = before;
    renderCell(i);
    placeCat(i);
    return;
  }
  lastTap = null;
  if (over || locked) return;
  const wipe = ['roet', 'sneeuw'].includes(cover.kind(i));
  if (!wipe && (cover.kind(i) === 'ketting' ? covered(i) : !canPlay(i))) return;
  stroke = {id: event.pointerId, i, before: marks[i], value: marks[i] ? 0 : 2, wipe, seen: new Set(), dragged: false, x: event.clientX, y: event.clientY};
  board.setPointerCapture(event.pointerId);
  paint(i);
};
function paint(i) {
  if (stroke.seen.has(i)) return;
  stroke.seen.add(i);
  const kind = cover.kind(i);
  if (kind === 'roet' || kind === 'sneeuw') { covered(i); return; }
  if (stroke.wipe || kind === 'ketting' || !canPlay(i) || !!marks[i] === !!stroke.value) return;
  marks[i] = stroke.value;
  renderCell(i);
  if (stroke.value) feedback('cross');
  show.changed(i);
}
board.onpointermove = event => {
  if (event.pointerId !== stroke?.id) return;
  const far = Math.hypot(event.clientX - stroke.x, event.clientY - stroke.y), steps = Math.ceil(far / Math.max(4, board.clientWidth / puzzle.n / 3));
  for (let part = 1; part <= steps; part++) {
    const cell = document.elementFromPoint(stroke.x + (event.clientX - stroke.x) * part / steps, stroke.y + (event.clientY - stroke.y) * part / steps)?.closest('.cell');
    if (!cell || cell.parentElement !== board) continue;
    const i = Number(cell.dataset.index);
    if (i !== stroke.i) stroke.dragged = true;
    paint(i);
  }
  stroke.x = event.clientX;
  stroke.y = event.clientY;
};
const lift = event => {
  if (event.pointerId !== stroke?.id) return;
  if (event.type === 'pointerup' && !stroke.dragged && !stroke.wipe) lastTap = {i: stroke.i, before: stroke.before, time: performance.now()};
  stroke = null;
  keepRun();
};
board.onpointerup = board.onpointercancel = board.onlostpointercapture = lift;

// ---------- Right or wrong ----------
function placeCat(i) {
  if (!canPlay(i)) return;
  if (puzzle.solution.includes(i)) return right(i);
  marks[i] = 3;
  lives--;
  renderCell(i);
  drawState();
  show.miss(i, lives);
  if (!calm()) board.animate([0, -7, 6, -3, 0].map(x => ({transform: `translateX(${x}px)`})), {duration: 330});
  if (lives) {
    // Warrel does not help. He only drops something.
    if (lives === 1 && node.boss === 'roetsnor' && !used.fish) dropFish();
    show.changed(i);
    return keepRun();
  }
  over = true;
  keepRun();
  show.out();
  sfx.lose();
  drawState();
  $('feedback').textContent = 'Je visjes zijn op. Probeer het nog een keer.';
  $('retry').hidden = false;
}
function dropFish() {
  used.fish = true;
  cover.later(() => {
    if (over) return;
    const box = $('lives').children[1].getBoundingClientRect(), helper = el('span', 'passer');
    helper.append(liveCat(fileOf('warrel')), el('span', 'says', dropped));
    $('game').append(helper);
    speakUp('warrel', .3);
    if (!calm()) helper.animate([{transform: 'translateX(-130%)'}, {transform: 'none', offset: .12}, {transform: 'none', offset: .86}, {transform: 'translateX(-130%)'}], {duration: 3600, easing: 'ease-in-out'}).onfinish = () => helper.remove();
    else setTimeout(() => helper.remove(), 3600);
    if (!calm()) { const from = helper.getBoundingClientRect(); sky.fx.add({kind: 'fish', x: from.right, y: from.top + 40, age: -.7, life: .7, size: 2, spin: 7, color: '#f3a63c', fly: k => [from.right + (box.left + box.width / 2 - from.right) * k, from.top + 40 + (box.top + box.height / 2 - from.top - 40) * k - Math.sin(k * 3.14) * 90]}); sky.wake(); }
    cover.later(() => { if (over) return; lives = Math.min(3, lives + 1); drawState(); sfx.coin(); $('lives').classList.remove('last'); keepRun(); }, calm() ? 0 : 1450);
  }, 1500);
}
function right(i) {
  marks[i] = 1;
  renderCell(i);
  drawState();
  show.hit(i, heads[parseInt(puzzle.regions[i], 36)]);
  cover.light();
  if (puzzle.ketting) for (const at of cover.list('ketting').slice(0, 2)) cover.later(() => cover.take(at), 260);
  if (found() === puzzle.n) return won(i);
  show.changed(i);
  if (node.boss) { cover.ouch(); cover.later(trick, calm() ? 60 : 850); if (Math.random() < .55) cover.later(() => show.mumble(pick(talk[node.boss].hit), 1300), 900); }
  else if (Math.random() < .34) cover.later(() => show.mumble(pick(talk[mate()].hit), 1400), 500);
  keepRun();
}
// The boss does something back.
function trick() {
  if (over) return;
  const kind = node.rounds[round].trick, left = puzzle.n - found();
  if (node.boss === 'roetsnor') music.layer('spannend', left < 4);
  if (kind === 'roet') return cover.blowSoot(left < 4 ? 11 : 7);
  if (kind === 'ketting') return cover.throwChains(left < 3 ? 6 : 4);
  // Nothing you were doing may end up in another square.
  stroke = lastTap = null;
  if (kind === 'draai') {
    const {n} = puzzle;
    locked = true;
    cover.pump(1.12);
    turns++;
    puzzle.regions = turned(puzzle.regions, n);
    puzzle.solution = puzzle.solution.map(cell => turnedAt(cell, n));
    marks = turned(marks, n);
    lively = false;
    paintBoard();
    renderAll();
    lively = true;
    show.arrange({level: {n, regions: puzzle.regions.join('')}, cells, marks});
    hit('whoosh', 60, {vol: .32, speed: .6});
    turnBoard(board, 'turn', 60);
    waiting = setTimeout(() => { locked = false; }, calm() ? 0 : 720);
  } else {
    const old = [...tint], {n} = puzzle, from = Math.floor(Math.random() * n * n);
    // Every bed gets another colour than it had.
    do tint = [...old].sort(() => Math.random() - .5); while (tint.some((color, bed) => color === old[bed]));
    cover.pump(1.16);
    hit('shaker', 60, {vol: .3}); hit('bell', ladder(1), {vol: .14});
    cells.forEach((cell, i) => turnOver(cell, Math.hypot(i % n - from % n, Math.floor(i / n) - Math.floor(from / n)) * 42, () => cell.style.setProperty('--tile', colors[tint[parseInt(puzzle.regions[i], 36)]])));
    setTimeout(() => heads.forEach((head, bed) => head.style.setProperty('--tile', colors[tint[bed]])), calm() ? 0 : 300);
  }
  keepRun();
}
function won(i) {
  over = true;
  cover.clear();
  const last = !node.rounds || round === node.rounds.length - 1, flawless = lives === (node.lives || 3);
  if (!last) {
    // On to the next round; the boss is angrier now.
    data.run = {id: node.id, round: round + 1, used: {}};
    keep();
    sfx.levelUp();
    cover.ouch(true);
    show.mumble(node.boss === 'doemsnor' ? 'Grrr!' : '', 900);
    waiting = setTimeout(() => open(node, round + 1), calm() ? 400 : 1700);
    return;
  }
  const first = !data.done[node.id];
  data.done[node.id] = true;
  data.run = null;
  keep();
  drawState();
  show.win(i);
  board.classList.add('won');
  feedback('win');
  $('feedback').classList.add('won');
  show.letters($('feedback'), node.boss ? 'Verslagen!' : show.praise(flawless));
  if (node.boss) { cover.ouch(true); $('board-cat').classList.add('fallen'); speakUp(node.boss, .2); }
  setTimeout(() => show.mumble(talk[mate()].won, 2600), calm() ? 0 : 700);
  $('on').hidden = false;
  $('on').onclick = () => { $('on').onclick = null; afterwards(first); };
}
async function afterwards(first) {
  sfx.tap();
  const from = node, tales = [valueOf(node.after, data.choice)].flat().filter(Boolean);
  // Behind the comic the map is ready already.
  for (const id of tales) if (first || node.boss) await tell(id);
  openMap(first ? from : undefined);
}
$('retry').onclick = () => open(node, round, null);
$('restart').onclick = () => { $('help').close(); data.run = null; open(node, round, null); };
$('back').onclick = () => { sfx.tap(); keepRunOnLeave(); openMap(); };
const keepRunOnLeave = () => { if (!over) keepRun(); };
$('game-help').onclick = () => $('help').showModal();
addEventListener('pagehide', keepRunOnLeave);

$('helper').onclick = () => {
  if (over || locked || used.helper) return;
  used.helper = true;
  const {n, regions, solution} = puzzle, left = solution.filter(i => marks[i] !== 1);
  speakUp(data.choice.helper);
  hop($('helper').firstChild, 16);
  if (data.choice.helper === 'spreukpoot') {
    const i = pick(left);
    cover.take(i);
    sfx.power();
    if (!calm()) { const box = cells[i].getBoundingClientRect(), from = $('helper').getBoundingClientRect(); sky.fx.add({kind: 'star', x: from.left + 30, y: from.top, life: .5, size: 1.6, spin: 9, color: '#c9a2ff', trail: '#e8d8ff', fly: k => [from.left + 30 + (box.left + box.width / 2 - from.left - 30) * k, from.top + (box.top + box.height / 2 - from.top) * k - Math.sin(k * 3.14) * 70]}); sky.wake(); }
    drawState();
    cover.later(() => { if (!over && marks[i] !== 1) right(i); }, calm() ? 0 : 500);
  } else {
    // Sparks burn the wrong squares out of the biggest bed that is left; one of them stays, so you still have to choose.
    const beds = left.map(i => regions[i]), size = bed => regions.filter((other, i) => other === bed && !marks[i]).length, bed = beds.sort((a, b) => size(b) - size(a))[0];
    const wrong = regions.flatMap((other, i) => other === bed && !marks[i] && !solution.includes(i) ? [i] : []);
    wrong.splice(Math.floor(Math.random() * wrong.length), 1);
    sfx.bang();
    wrong.forEach((i, k) => cover.later(() => {
      if (over || marks[i]) return;
      if (['ketting'].includes(cover.kind(i))) cover.take(i);
      marks[i] = 2;
      renderCell(i);
      if (!calm()) { const box = cells[i].getBoundingClientRect(); sky.fx.burst('spark', box.left + box.width / 2, box.top + box.height / 2, 7, {color: ['#ffd34f', '#ff9f5a', '#fff'], speed: 130, up: 50, g: 160, size: .8, life: .6}); sky.wake(); }
      show.changed(i);
      keepRun();
    }, k * 60));
    drawState();
  }
  keepRun();
};

// ---------- What you earn ----------
function reward(chapter) {
  const cat = storyCats[chapter.prize.id];
  if (data.gifts[cat.id]) return;
  data.gifts[cat.id] = true;
  keep();
  unlock({name: cat.name, art: asset(cat.art), rarity: rarityOf(cat.id), detail: 'Deze kat krijg je alleen in het verhaal.', action: {label: 'Kies ' + cat.name, run: () => {
    // The main game picks this up (app.js); the pages in between see it at once.
    try { const prefix = save.key.replace(/verhaal\.001$/, ''); localStorage.setItem(prefix + 'story-wear', JSON.stringify('pass-' + cat.id)); localStorage.setItem(prefix + 'cat', JSON.stringify({id: 'pass-' + cat.id, art: 'assets/' + cat.art})); } catch {}
    renderMap();
  }}});
}

for (const who of Object.keys(CAST)) if (who !== 'ik') loadCat(fileOf(who));
openMap();
// The very first time the story begins by itself.
if (!data.read.begin) tell('begin');
