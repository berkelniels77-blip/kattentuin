// The story: a map with a path, comics in between, puzzles with something of their own on the board, and bosses. It stands
// next to the normal levels: it has its own save and never touches theirs. Who says what is in story.mjs, the comics are
// told by strips.mjs, the special rules are drawn by borden.mjs and the tricks of the bosses are in bazen.mjs.
import {CAST, boardOf, chapters, choices, crowd, dropped, nodes, rules, talk, valueOf, whoIs} from './story.mjs';
import {puzzels as first} from './puzzels.mjs';
import {puzzels3} from './puzzels3.mjs';
import {across, clash, taken} from './regels.mjs';
import {hold} from '../wacht.mjs';
import {art, dimLines, drawLines, dress, facesOf, hideWhy, kindsOf, lesson, pointOut, shades, showWhy, water} from './borden.mjs';
import {decor} from './decor.mjs';
import {createCover} from './bazen.mjs';
import {hero, asset, crack, createComics, el, fileOf, furOf, heroNow, portrait, setHero, speakUp, thunder} from './strips.mjs';
import {rolesFor, samePerson, stretches, stretchOf} from './rol.mjs';
import {storyCats} from './gifts.mjs';
import {dressed, putOn, tones} from './spullen.mjs';
import {buzz, calm, store} from '../spellen/kit.mjs';
import {createShow, crossArt, headArt} from '../puzzle-show.mjs';
import {createSky} from '../capy-fx.mjs';
import {hop, liveCat, loadCat, mood, pick} from '../cat-life.mjs';
import {turnBoard, turnOver} from '../nightmare-test/show.mjs';
import {sfx} from '../spellen/sfx.mjs';
import {hit, ladder, music, play as sound} from '../sound.mjs';
import {unlock} from '../unlock.mjs';
import {rarityOf} from '../rarity.mjs';
import {watchers} from '../spellen/zijwaarts.mjs';

const $ = id => document.getElementById(id), puzzels = {...first, ...puzzels3};
const save = store('verhaal.001'), data = save.load({});
for (const part of ['done', 'choice', 'read', 'gifts', 'hero']) data[part] ||= {};
const keep = () => save.save(data);
const tell = createComics({data, keep});
const felt = {cat: 12, miss: 35, win: 30};
const feedback = (kind, step = 0) => { sfx[kind]?.(kind === 'cat' ? Math.round(step / 2) : step); if (felt[kind]) buzz(felt[kind]); };
const theme = document.documentElement.dataset.theme;
// Everybody as you know them by now, and your own cat; in the city hall that one is in disguise.
const inHall = node => ['stadhuis', 'raadzaal'].includes(node?.place), person = who => portrait(who, data.choice), myCat = place => portrait('ik', {...data.choice, lamp: ''}, inHall(place));

// ---------- Who you are ----------
// data.hero: for every piece of the story who you were there.
const heroOf = stretch => { const who = data.hero[stretch.id]; return rolesFor(stretch, data.choice).includes(who) ? who : ''; };
// On the map you are who you were last, or who you will be next when that is known.
function heroOnMap() {
  const next = upNext(), at = next ? stretches.indexOf(stretchOf(next)) : stretches.length - 1;
  setHero(stretches.slice(0, at + 1).reverse().map(heroOf).find(Boolean) || 'miso');
}
// Before the first puzzle of a piece you choose. Only cats you will not meet there are in the list.
function chooseHero(stretch) {
  const known = heroOf(stretch);
  if (known) { setHero(known); return Promise.resolve(); }
  return new Promise(done => {
    const dialog = $('role');
    $('role-for').textContent = `Voor puzzel ${stretch.first} tot en met ${stretch.last}.`;
    $('role-list').replaceChildren(...rolesFor(stretch, data.choice).map(who => {
      const button = el('button', 'role'), picture = el('span', 'role-art');
      button.type = 'button';
      picture.append(person(who));
      button.append(picture, el('span', '', CAST[who].name));
      button.onclick = () => {
        data.hero[stretch.id] = who;
        keep();
        setHero(who);
        sfx.care();
        speakUp(who);
        const cat = picture.firstChild;
        hop(cat, 12); mood(cat, 'glad', 900);
        $('role-list').inert = true;
        setTimeout(() => { $('role-list').inert = false; dialog.close(); done(); }, calm() ? 0 : 420);
      };
      return button;
    }));
    dialog.oncancel = event => event.preventDefault();
    dialog.showModal();
    $('role-list').scrollTop = 0;
  });
}

// ---------- The map ----------
const isOpen = node => { const i = nodes.findIndex(item => item.id === node.id); return !i || !!data.done[nodes[i - 1].id]; };
const upNext = () => nodes.find(node => !data.done[node.id]);
// The first two maps fit on the screen; the others are long, and you walk up.
const highOf = chapter => chapter.high || 520;
const seat = node => [node.at[0] * 3.6, node.at[1] * highOf(node.chapter) / 100];
// A soft line through all the places. upto: only the first so many pieces of it.
function road(list, upto = 99) {
  const points = list.map(seat);
  return points.slice(1).slice(0, upto).reduce((path, [x, y], i) => {
    const [x0, y0] = points[Math.max(0, i - 1)], [x1, y1] = points[i], [x3, y3] = points[Math.min(points.length - 1, i + 2)], pull = .19;
    return path + `C${(x1 + (x - x0) * pull).toFixed(1)} ${(y1 + (y - y0) * pull).toFixed(1)} ${(x - (x3 - x1) * pull).toFixed(1)} ${(y - (y3 - y1) * pull).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`;
  }, `M${points[0]}`);
}
let page = 0;
// from: the place you just finished; your cat walks on from there.
function openMap(from) {
  leaveGame();
  $('game').hidden = true;
  $('map').hidden = false;
  if (theme) document.documentElement.dataset.theme = theme; else delete document.documentElement.dataset.theme;
  // After the last boss of a chapter you are on the next map.
  const next = upNext(), at = from && from.id !== from.chapter.nodes.at(-1).id ? from : next;
  page = at ? chapters.indexOf(at.chapter) : chapters.length - 1;
  renderMap(from);
  // A boss is beaten: his cat is yours, also when the game was closed before you saw it.
  const owed = nodes.find(node => node.prize && data.done[node.id] && !data.gifts[node.prize]);
  if (owed) setTimeout(() => reward(owed), calm() ? 0 : 500);
}
// Who you found, or who came along, sits on the map again.
const friends = {
  1: [['mochi', 31, 85, '1-4'], ['peperkoek', 58, 86.5, '1-9']], 2: [['schildwacht', 50, 77.5]],
3: [['mochi', 42, 94.2, '3-1'], ['peperkoek', 62, 87.2, '3-5'], ['roetsnor', 89, 89, '3-8']], 4: [['nachtwaker', 82, 98.2, '4-1'], ['schildwacht', 57, 40.6, '4-21']], 5: [['roetsnor', 82, 98, '5-1']]
};
const songs = {3: 'bos', 4: 'stad', 5: 'sterren'};
function renderMap(from) {
  heroOnMap();
  const chapter = chapters[page], next = upNext(), here = chapter.nodes.find(node => node.id === next?.id) || chapter.nodes.at(-1), chart = $('chart'), high = highOf(chapter), long = high > 520;
  music.start(songs[chapter.id] || 'verhaal');
  $('chapters').replaceChildren(...chapters.map((item, i) => {
    const tab = el('button', '', String(item.id)), locked = !isOpen(item.nodes[0]);
    tab.type = 'button';
    tab.setAttribute('aria-pressed', i === page);
    tab.setAttribute('aria-label', 'Hoofdstuk ' + item.id + (locked ? ', nog op slot' : ''));
    tab.disabled = locked;
    if (locked) tab.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="3" fill="currentColor"/><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2.6"/></svg>');
    tab.onclick = () => { page = i; sfx.tap(); renderMap(); };
    return tab;
  }));
  $('chapter-name').textContent = chapter.name;
  const done = chapter.nodes.every(node => data.done[node.id]);
  chart.parentElement.classList.toggle('long', long);
  chart.style.setProperty('--high', high);
  chart.innerHTML = decor(chapter.map, {choice: data.choice, done, count: chapter.nodes.filter(node => data.done[node.id] && node.number <= 10).length}) + `<svg class="road" viewBox="0 0 360 ${high}" aria-hidden="true"><path d="${road(chapter.nodes)}"/><path class="gone" d="${road(chapter.nodes, chapter.nodes.indexOf(here))}"/></svg>`;
  for (const {name, at, from: begin} of chapter.areas || []) {
    const sign = el('h3', 'area-sign' + (isOpen(chapter.nodes.find(node => node.number === begin)) ? '' : ' ahead'), name);
    sign.style.top = at + '%';
    chart.append(sign);
  }
  chapter.nodes.forEach(node => {
    const spot = el('button', 'spot' + (node.boss ? ' boss' : '') + (node.boss && !node.final ? ' halfway' : '') + (data.done[node.id] ? ' done' : node.id === next?.id ? ' now' : ' locked'), node.boss ? '' : String(node.number));
    spot.type = 'button';
    spot.style.left = node.at[0] + '%';
    spot.style.top = node.at[1] + '%';
    spot.disabled = !isOpen(node);
    spot.setAttribute('aria-label', (node.boss ? (node.final ? 'Eindbaas: ' : 'Tussenbaas: ') + node.name : 'Puzzel ' + node.number) + (data.done[node.id] ? ', opgelost' : isOpen(node) ? '' : ', nog op slot'));
    // Niemand is on this map twice, first small and then big. You see him only where he is now.
    const there = nodes.some(other => other.boss === 'niemand' && data.done[other.id]);
    if (node.boss === (there ? 'niemand' : 'niemandgroot')) { spot.classList.add('gone'); spot.textContent = there ? '✓' : '?'; }
    // And you never see the cat you are.
    else if (node.boss && data.done[node.id] && samePerson(node.prize, heroNow())) { spot.classList.add('gone'); spot.textContent = '✓'; }
    // Whoever you beat sits there as you know him now. Before that he is only a shadow, without his things.
    else if (node.boss) spot.append((isOpen(node) ? person : portrait)(data.done[node.id] && node.prize !== 'warrelsjaal' ? node.prize : node.boss === 'niemandgroot' ? 'niemand' : node.boss));
    spot.onclick = () => { sfx.tap(); play(node); };
    chart.append(spot);
  });
  for (const [who, x, y, when] of friends[chapter.id]) if ((!when || data.done[when]) && !samePerson(who, heroNow())) {
    const friend = el('span', 'friend');
    friend.style.left = x + '%'; friend.style.top = y + '%';
    friend.append(person(who));
    friend.onclick = () => { hop(friend.firstChild, 14); mood(friend.firstChild, 'glad', 1100); speakUp(who); };
    chart.append(friend);
  }
  const walker = el('span', 'walker'), start = from && chapter.nodes.find(node => node.id === from.id), team = [walker];
  walker.append(long ? portrait('ik', data.choice, inHall(here)) : liveCat(hero().art));
  // Whoever you took along at the edge of the wood walks behind you.
  if (long && data.choice.maat && data.done['3-10']) { const pal = el('span', 'walker pal'); pal.append(person(whoIs('maat', data.choice))); team.unshift(pal); }
  // In front of a boss your cat stands beside him.
  const [left, top] = here.boss ? [here.at[0] + (here.at[0] > 40 ? -19 : 19), here.at[1] + (long ? 1.7 : 7)] : here.at;
  chart.append(...team);
  // The lamp you brought lights up the map behind you.
  if (long && data.choice.lamp) { const light = el('span', 'walker light'); light.style.setProperty('--lamp', tones.lamp[data.choice.lamp]); chart.querySelector('.road').after(light); team.push(light); }
  for (const one of team) { one.style.left = left + '%'; one.style.top = top + '%'; }
  const walks = start && start !== here && !calm(), view = chart.parentElement;
  // The place where you are is a bit below the middle, so you see what comes next.
  const scrollTo = node => Math.max(0, node.at[1] / 100 * chart.offsetHeight - view.clientHeight * .6);
  if (long) view.scrollTop = scrollTo(walks ? start : here); else view.scrollTop = 0;
  if (walks) {
    // Over the road from the last place to this one, with a hop at every step.
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'path'), a = chapter.nodes.indexOf(start), all = chapter.nodes.slice(0, a + 2);
    line.setAttribute('d', road(chapter.nodes));
    const far = line.getTotalLength(), near = target => { let best = 0, least = 1e9; for (let i = 0; i <= 600; i++) { const p = line.getPointAtLength(far * i / 600), d = Math.hypot(p.x - target[0], p.y - target[1]); if (d < least) { least = d; best = i / 600; } } return best; };
    const begin = near(seat(start)), end = near(seat(all.at(-1)));
    team.forEach((one, k) => one.animate(Array.from({length: 25}, (_, i) => { const p = line.getPointAtLength(far * (begin + (end - begin) * i / 24)); return {left: p.x / 3.6 + '%', top: p.y / high * 100 + '%', transform: `translate(-50%, ${-92 - Math.abs(Math.sin(i / 24 * Math.PI * 4)) * 22}%)`}; }), {duration: 1300, delay: one.classList.contains('pal') ? 430 : 250, fill: 'backwards', easing: 'ease-in-out'}));
    for (let i = 0; i < 4; i++) setTimeout(() => { if (!$('map').hidden) hit('wood', ladder(i), {vol: .16}); }, 420 + i * 320);
    if (long) setTimeout(() => view.scrollTo({top: scrollTo(here), behavior: 'smooth'}), 260);
  }
  const go = $('go');
  go.textContent = done ? page < chapters.length - 1 ? 'Naar hoofdstuk ' + (page + 2) : 'Lees het slot nog een keer' : here.boss ? here.go || 'Versla ' + here.name : 'Speel puzzel ' + here.number;
  go.onclick = () => {
    sfx.tap();
    if (!done) return play(here);
    if (page < chapters.length - 1) { page++; return renderMap(); }
    setHero(heroOf(stretches.at(-1)) || heroNow());
    tell('slot').then(heroOnMap);
  };
}

// ---------- A puzzle ----------
const colors = ['#eabd49', '#eb91ba', '#67b9d9', '#a78ada', '#8ec66f', '#48a9a4', '#f4a877', '#b1c6da', '#ad7958'];
const board = $('board'), sky = createSky($('game'), 420);
let node = null, round = 0, puzzle = null, marks = [], cells = [], heads = [], lives = 3, tint = [], grey = {}, over = true, locked = false, fixed = new Set(), used = {}, moves = '', stroke = null, lastTap = null, waiting = 0;
const mate = () => whoIs(valueOf(node.boss || node.mate, data.choice), data.choice), lines = () => { const says = talk[node.talk || mate()]; return {...says, hit: says.hit.map(text => valueOf(text, data.choice))}; }, boardCat = () => $('board-cat').querySelector('.cat-live');
const trickNow = () => node.rounds?.[round] || {};
const show = createShow({game: $('game'), board, livesRow: $('lives'), boardCat: $('board-cat'), feedback, catFile: () => hero().art, sky, talk: () => trickNow().line ? {...lines(), start: [trickNow().line]} : lines(), visits: () => !node?.boss});
const cover = createCover({cover: $('cover'), board: () => ({n: puzzle.n, cells, marks, solution: puzzle.solution, regions: puzzle.regions}), fx: sky.fx, wake: sky.wake, boss: boardCat, paint: () => paintBoard(), drink: () => tones.drankje[data.choice.drankje || 'koffie'], burn: list => {
  for (const i of list) if (marks[i] === 2 && !fixed.has(i)) { marks[i] = 0; renderCell(i); }
  keepRun();
}});
const catsIn = at => puzzels[boardOf(node, data.choice, at)].solution.length;
const total = () => node.rounds.reduce((sum, _, i) => sum + catsIn(i), 0);
const found = () => marks.filter(mark => mark === 1).length;

const talesAfter = place => [valueOf(place.after, data.choice)].flat().filter(Boolean);
async function play(next) {
  // The game was closed before you read what came after the last puzzle? Then that comes first.
  const last = nodes[nodes.indexOf(next) - 1];
  if (last && !data.done[next.id]) for (const id of talesAfter(last)) if (!data.read[id]) { setHero(heroOf(stretchOf(last)) || rolesFor(stretchOf(last), data.choice)[0]); await tell(id); }
  await chooseHero(stretchOf(next));
  for (const id of [next.before || []].flat()) if (!data.read[id] || data.done[next.id]) await tell(id);
  // Closed the game in the middle of a comic with a question? Then it is asked now.
  if (next.needs && !data.choice[choices[next.needs].key]) await tell(next.needs);
  const run = data.run?.id === next.id ? data.run : null;
  open(next, run ? run.round : 0, run);
}
function leaveGame() {
  cover.clear();
  clearTimeout(waiting);
  clearInterval(rush.timer);
  $('game').querySelector('.falling')?.remove();
  if (!$('game').hidden) show.close();
  over = true;
}
// What a boss can do with a board. r: a quarter to the right, h: left and right change places, v: top and bottom.
// source: where a square gets its things from; target: where the thing on this square goes.
const source = {r: (i, n) => (n - 1 - i % n) * n + Math.floor(i / n), h: (i, n) => i - i % n + n - 1 - i % n, v: (i, n) => (n - 1 - Math.floor(i / n)) * n + i % n};
const target = {...source, r: (i, n) => i % n * n + n - 1 - Math.floor(i / n)};
const moved = (list, how, n) => list.map((_, i) => list[source[how](i, n)]);

// Where it is light, the page looks like you chose it; everywhere else it is dark.
const bright = new Set(['spoor', 'mist', 'steeg', 'koffiestraat', 'cafe', 'bar', 'stadhuis', 'raadzaal']);
function open(next, at = 0, run = null) {
  node = next;
  round = at;
  const id = boardOf(node, data.choice, round), base = puzzels[id], {trick} = trickNow(), old = {roet: 'spoor', dak: 'dak', kelder: 'kelder', streng: 'poort', ketting: 'kerker'}[valueOf(node.rule, data.choice)];
  puzzle = {...base, regions: [...base.regions], solution: [...base.solution]};
  const {n} = puzzle, size = n * n;
  // Until version 70 a save only had the number of quarter turns.
  moves = run?.moves ?? 'r'.repeat((run?.turns || 0) % 4);
  for (const how of moves) { puzzle.regions = moved(puzzle.regions, how, n); puzzle.solution = puzzle.solution.map(cell => target[how](cell, n)); }
  if (!$('game').hidden) show.leave();
  leaveGame();
  $('map').hidden = true;
  $('game').hidden = false;
  fixed = taken(base);
  marks = run?.marks?.length === size ? [...run.marks] : Array.from({length: size}, (_, i) => fixed.has(i) ? 2 : 0);
  lives = run?.lives || node.lives || 3;
  used = {...run?.used};
  tint = run?.tint?.length === n ? run.tint : Array.from({length: n}, (_, i) => i);
  grey = shades(puzzle.regions, n);
  over = locked = false;
  stroke = lastTap = null;
  crumbs.clear();
  const place = node.place || old || (node.boss === 'roetsnor' ? 'stookhok' : 'troon'), kinds = kindsOf(base);
  if (!bright.has(place)) document.documentElement.dataset.theme = 'dark'; else if (theme) document.documentElement.dataset.theme = theme; else delete document.documentElement.dataset.theme;
  $('backdrop').innerHTML = decor(place, {choice: data.choice});
  $('game').classList.toggle('fight', !!node.boss);
  // What you ordered is what he spills.
  tones.drankje[data.choice.drankje || 'koffie'].forEach((color, i) => $('game').style.setProperty('--drink' + i, color));
  $('game').classList.toggle('last-fight', !!node.help);
  $('game-title').textContent = node.boss ? node.name : 'Puzzel ' + node.number;
  // One line for every rule on this board.
  const told = node.boss ? ['baas-' + trick] : old ? [valueOf(node.rule, data.choice)] : kinds;
  $('rule').replaceChildren(...told.map(kind => el('span', '', rules[kind].text)));
  for (const line of $('help').querySelectorAll('.extra')) line.remove();
  $('help-count').hidden = !!base.dubbel;
  $('help-count').parentElement.append(...told.map(kind => { const item = el('li', 'extra'), {text, help} = rules[kind]; item.append(el('span', '', old && help || text)); if (help && !old) item.append(' ', el('span', '', help)); return item; }));
  $('feedback').textContent = '';
  $('feedback').classList.remove('won');
  $('on').hidden = $('retry').hidden = true;
  $('lives').replaceChildren(...Array.from({length: node.lives || 3}, () => { const fish = el('img'); fish.src = asset('fish.png'); fish.alt = ''; return fish; }));
  board.classList.remove('won');
  board.classList.toggle('waves', !!(base.grijs || base.mist || node.chapter.high && node.boss));
  board.classList.toggle('lamps', !!base.lampen);
  board.classList.toggle('mirror', !!base.spiegel);
  board.style.setProperty('--n', n);
  $('cover').style.setProperty('--n', n);
  const moments = show.plan({n, regions: puzzle.regions.join('')});
  cells = puzzle.regions.map((_, i) => {
    const cell = el('button', 'cell');
    cell.type = 'button';
    cell.dataset.index = i;
    cell.tabIndex = -1;
    cell.style.setProperty('--delay', moments[i] + 'ms');
    cell.onkeydown = event => keyCell(event, i);
    cell.onclick = event => { if (event.detail === 0) tap(i); };
    return cell;
  });
  cells[puzzle.regions.findIndex(bed => bed !== '.')].tabIndex = 0;
  heads = tint.map(() => { const head = el('span'); head.append(headArt()); return head; });
  board.replaceChildren(...cells);
  $('region-strip').replaceChildren(...heads);
  drawLines(board, puzzle);
  setCat();
  paintBoard();
  lively = false;
  renderAll();
  lively = true;
  drawState();
  show.open({level: {n, regions: puzzle.regions.join(''), quota: base.dubbel ? 2 : 1}, cells, heads, marks, lives, over: false});
  // What lies on the board from the start.
  if (base.spiegel) $('cover').append(water());
  for (const i of base.roet || []) if (node.chapter.id > 2) cover.fix('schroei', i, art.schroei(), 200 + Math.random() * 300); else cover.put('poot', i);
  for (const [i, way] of base.wijzers || []) cover.fix('wijzer', i, art.wijzer(way), 260 + Math.random() * 300);
  for (const [i, far] of base.muizen || []) cover.fix('muis', i, art.muis(far), 260 + Math.random() * 300);
  for (const i of base.sneeuw || []) if (!marks[i]) cover.put('sneeuw', i, 300 + Math.random() * 400);
  for (const i of (base.kruimels || []).flat()) if (cover.kind(i) !== 'sneeuw') cover.put('kruimel', i); else crumbs.add(i);
  (base.ketting || []).slice(found() * 2).forEach((i, k) => cover.put('ketting', i, 300 + k * 60));
  if (base.donker || trick === 'onweer') { cover.dark(trick === 'onweer'); cover.light(); }
  if (trick === 'dwaal') cover.lure(5);
  if (used.halt > 0) cover.hush(true);
  music.start(trick === 'stil' ? 'sterren' : node.boss ? 'baas' : songs[node.chapter.id] || 'verhaal');
  music.layer('spannend', !!node.boss && trick !== 'stil' && round === node.rounds.length - 1 && round > 0);
  startRush(trick === 'haast');
  crowdRow();
  if (node.rule === 'alles') starFall();
  keepRun();
  teach(node.rule === 'alles' ? 'alles' : old || node.boss ? '' : kinds[0]);
}
const crumbs = new Set();
const auras = {
  roetsnor: '255 154 61 / .8', mosbaard: '166 214 108 / .55', spiegel: '120 205 255 / .65', dwaallicht: '127 245 230 / .75', espresso: '255 186 104 / .75', stempel: '255 116 104 / .5', warreluitvinder: '204 164 255 / .6',
  donderstaart: '255 226 120 / .65', niemand: '112 122 255 / .55', sterre: '255 240 186 / .8', niemandgroot: '96 84 255 / .75'
};
function setCat() {
  const holder = $('board-cat'), who = mate();
  holder.style.setProperty('--fur', furOf(who));
  holder.style.setProperty('--aura', `rgb(${auras[who] || '124 240 106 / .5'})`);
  const cat = person(who);
  holder.firstElementChild.replaceChildren(cat);
  holder.classList.remove('sad', 'won', 'happy', 'dives', 'fallen');
  holder.classList.toggle('backwards', who === 'spiegel');
  if (node.boss === 'doemsnor' && round) crack(cat, round);
}
// Lost to a boss: the rounds before this one stay won.
function keepRun() { data.run = over ? node.boss && round && lives < 1 ? {id: node.id, round, used: {}} : null : {id: node.id, round, marks, lives, moves, tint, used}; keep(); }

// The colours and the borders of every bed. from: a wave starts on this square.
const bedFound = bed => puzzle.solution.some(i => puzzle.regions[i] === bed && marks[i] === 1);
const tileOf = bed => puzzle.grijs && !bedFound(bed) || cover.spell.grey.has(bed) ? grey[bed] : colors[tint[parseInt(bed, 36)]];
function paintBoard(from) {
  const {n, regions} = puzzle;
  if (from !== undefined) cells.forEach((cell, i) => cell.style.setProperty('--wave', Math.round(Math.hypot(i % n - from % n, Math.floor(i / n) - Math.floor(from / n)) * 55) + 'ms'));
  else for (const cell of cells) cell.style.removeProperty('--wave');
  dress(cells, facesOf(puzzle, puzzle.solution.filter(i => marks[i] === 1), cover.spell.haze), n, tileOf);
  heads.forEach((head, bed) => head.style.setProperty('--tile', tileOf(bed.toString(36))));
  if (puzzle.mist || puzzle.grijs || cover.spell.haze || cover.spell.grey.size) cells.forEach((_, i) => nameCell(i));
}
let lively = false;
// marks: 0 nothing, 1 a cat, 2 a cross, 3 a mistake.
const sides = ['boven', 'rechtsboven', 'rechts', 'rechtsonder', 'onder', 'linksonder', 'links', 'linksboven'];
function nameCell(i) {
  const {n, regions} = puzzle, cell = cells[i], mark = marks[i], post = puzzle.wijzers?.find(([at]) => at === i), mouse = puzzle.muizen?.find(([at]) => at === i);
  const piece = post ? 'wegwijzer naar ' + sides[post[1]] : mouse ? 'muis ' + mouse[1] : puzzle.roet?.includes(i) ? node.chapter.id > 2 ? 'schroeiplek' : 'pootafdruk' : '';
  const state = piece || ['leeg', 'kat', 'kruisje', 'rood kruisje'][mark], hidden = cell.classList.contains('fogged') ? 'mist' : tileOf(regions[i]) === grey[regions[i]] ? 'geen kleur' : '';
  cell.setAttribute('aria-label', `Rij ${Math.floor(i / n) + 1}, kolom ${i % n + 1}, ${hidden ? mark || piece ? state : hidden : `kleur ${parseInt(regions[i], 36) + 1}, ${state}`}`);
}
function renderCell(i) {
  const mark = marks[i], cell = cells[i], look = mark + (mark === 1 ? hero().id : '');
  nameCell(i);
  if (cell.dataset.mark === look) return;
  cell.dataset.mark = look;
  if (fixed.has(i)) return;
  if (mark === 1) cell.replaceChildren(myCat(node));
  else if (mark) cell.replaceChildren(lively ? show.cross(mark === 3) : crossArt({wrong: mark === 3}));
  else if (lively) show.wipe(i);
  else cell.replaceChildren();
  cell.classList.toggle('deep', !!puzzle.spiegel && i >= cells.length / 2);
  if (lively && mark !== 1) show.press(i);
}
const renderAll = () => cells.forEach((_, i) => renderCell(i));
// Who helps you: once in every round of a boss, and once when a puzzle did not work out the last time.
function helperNow() {
  if (over) return '';
  if (node.helper) return data.choice[node.helper] || (node.helper === 'maat' ? 'luna' : '');
  return node.chapter.high && !node.boss && data.missed === node.id ? 'tip' : '';
}
const helperWords = {vonkpoot: 'Vonk!', spreukpoot: 'Spreuk!', luna: 'Maanlicht!', doemsnor: 'Halt!'};
function drawState() {
  $('lives').setAttribute('aria-label', lives + ' van ' + (node.lives || 3) + ' levens');
  [...$('lives').children].forEach((fish, i) => fish.classList.toggle('spent', i >= lives));
  heads.forEach((head, bed) => head.classList.toggle('placed', puzzle.solution.every(i => parseInt(puzzle.regions[i], 36) !== bed || marks[i] === 1)));
  dimLines(board, puzzle, marks);
  const bar = $('boss-bar');
  bar.hidden = !node.boss;
  if (node.boss) {
    const before = node.rounds.slice(0, round).reduce((sum, _, i) => sum + catsIn(i), 0), left = total() - before - found();
    bar.style.setProperty('--p', left / total());
    bar.setAttribute('aria-label', 'Nog ' + left + ' katten tot je wint');
    $('boss-dots').replaceChildren(...node.rounds.length > 1 ? node.rounds.map((_, i) => el('b', i < round ? 'gone' : i === round ? 'on' : '')) : []);
  }
  const helper = helperNow(), button = $('helper');
  button.hidden = !helper;
  if (button.hidden) return;
  if (button.dataset.who !== helper + mate()) {
    button.dataset.who = helper + mate();
    const who = helper === 'tip' ? mate() : helper === 'doemsnor' ? 'doemsnorvrij' : helper;
    // Whoever sits behind the board is not on the button too.
    button.replaceChildren(...helper === 'tip' ? [] : [person(who)], el('span', '', helper === 'tip' ? 'Tip van ' + CAST[who].name : helperWords[helper]));
  }
  button.disabled = !!used.helper;
}

// ---------- The lesson ----------
// The first time something new lies on the board, a little board shows how it works.
function teach(kind) {
  if (!kind || !rules[kind].title || data.read['les-' + kind]) return;
  data.read['les-' + kind] = true;
  keep();
  const small = $('lesson'), {title, text, help} = rules[kind], place = small.querySelector('.lesson-board');
  small.querySelector('h2').textContent = title;
  small.querySelector('p').textContent = text;
  small.querySelector('small').textContent = help || '';
  place.replaceChildren(...kind === 'alles' ? ['mosbaard', 'espresso', 'nachtwaker', 'rimpel', 'stempel'].filter(who => !samePerson(who, heroNow())).map(person) : [lesson(kind, {cat: deep => { const cat = liveCat(hero().art); if (deep) cat.classList.add('deep'); return cat; }, cross: () => crossArt(), tiles: colors})]);
  place.classList.toggle('row', kind === 'alles');
  setTimeout(() => { if ($('game').hidden || document.querySelector('dialog[open]')) { delete data.read['les-' + kind]; return keep(); } small.showModal(); hold(small, 2500); sound('page', {vol: .5}); }, calm() ? 0 : 620);
}

// ---------- Your finger ----------
const canPlay = i => !over && !locked && marks[i] !== 1 && !fixed.has(i);
// In the mirror water everything happens on two sides at once.
const both = i => puzzle.spiegel ? [i, across(i, puzzle.n)] : [i];
// Snow, soot and the like first have to go; a chain only rattles. True when the tap was for that.
function covered(i) {
  if (cover.blocks(i)) { cover.rattle(i); return true; }
  if (cover.twice(i)) { cover.work(i); return true; }
  if (!cover.wipes(i)) return false;
  cover.take(i, 'wipe');
  if (crumbs.delete(i)) setTimeout(() => cover.put('kruimel', i), 90);
  return true;
}
function setMark(i, value) {
  let changed = false;
  for (const at of both(i)) if (canPlay(at) && !!marks[at] !== !!value) { marks[at] = value; renderCell(at); changed = true; }
  return changed;
}
function tap(i) {
  if (fixed.has(i)) return pointAt(i);
  if (!canPlay(i) || covered(i)) return;
  const value = marks[i] ? 0 : 2;
  setMark(i, value);
  if (value) feedback('cross');
  drawState();
  show.changed(i);
  keepRun();
}
// A signpost or a mouse shows which squares it is about.
function pointAt(i) {
  if (over || !pointOut(cells, puzzle, i)) return;
  puzzle.wijzers ? sound('click', {vol: .5}) || sfx.tap() : sound('mrrp', {vol: .3, pitch: 9}) || sfx.tap();
}
function keyCell(event, i) {
  const {n} = puzzle, step = {ArrowLeft: i % n ? -1 : 0, ArrowRight: i % n < n - 1 ? 1 : 0, ArrowUp: i >= n ? -n : 0, ArrowDown: i < n * (n - 1) ? n : 0}[event.key];
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    if (event.repeat) return;
    if (event.key === ' ' || fixed.has(i)) tap(i); else if (canPlay(i) && !covered(i)) placeCat(i);
  } else if (step !== undefined) {
    event.preventDefault();
    // Over the holes in the board.
    let at = i + step;
    while (step && puzzle.regions[at] === '.') { const next = at + step; if (next < 0 || next >= n * n || Math.abs(step) === 1 && Math.floor(next / n) !== Math.floor(i / n)) return; at = next; }
    focusCell(at, true);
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
  if (fixed.has(i)) { lastTap = null; return pointAt(i); }
  if (lastTap?.i === i && now - lastTap.time <= 310) {
    const {before} = lastTap;
    lastTap = null;
    if (!canPlay(i)) return;
    for (const at of both(i)) if (canPlay(at)) { marks[at] = before; renderCell(at); }
    placeCat(i);
    return;
  }
  lastTap = null;
  if (over || locked) return;
  const wipe = cover.wipes(i);
  if (!wipe && (cover.kind(i) && covered(i) || !canPlay(i))) return;
  stroke = {id: event.pointerId, i, before: marks[i], value: marks[i] ? 0 : 2, wipe, seen: new Set(), dragged: false, x: event.clientX, y: event.clientY};
  board.setPointerCapture(event.pointerId);
  paint(i);
};
function paint(i) {
  if (stroke.seen.has(i)) return;
  stroke.seen.add(i);
  if (cover.wipes(i)) { covered(i); return; }
  if (stroke.wipe || cover.blocks(i) || cover.twice(i) || !canPlay(i) || !setMark(i, stroke.value)) return;
  if (stroke.value) feedback('cross');
  dimLines(board, puzzle, marks);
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
  $('feedback').textContent = '';
  if (puzzle.solution.includes(i)) { hideWhy(board); return right(i); }
  const dark = cells[i].classList.contains('fogged') || !!puzzle.grijs || !!cover.kind(i);
  for (const at of both(i)) { marks[at] = 3; renderCell(at); }
  lives--;
  drawState();
  show.miss(i, lives);
  $('feedback').textContent = showWhy(board, cells, clash(puzzle, marks.flatMap((mark, k) => mark === 1 ? [k] : []), i, dark));
  if (!calm()) board.animate([0, -7, 6, -3, 0].map(x => ({transform: `translateX(${x}px)`})), {duration: 330});
  if (lives) {
    // Warrel does not help. He only drops something, even when you fight against him.
    if (lives === 1 && ['roetsnor', 'warreluitvinder'].includes(node.boss) && !used.fish) dropFish(node.boss === 'roetsnor' ? 'warrel' : 'warreluitvinder', dropped);
    show.changed(i);
    return keepRun();
  }
  over = true;
  data.missed = node.id;
  keepRun();
  clearInterval(rush.timer);
  show.out();
  sfx.lose();
  drawState();
  $('feedback').textContent = 'Je visjes zijn op. Probeer het nog een keer.';
  $('retry').hidden = false;
}
// Somebody looks in from the side and says something.
function passBy(who, words, time = 3600) {
  $('game').querySelector('.passer')?.remove();
  const helper = el('span', 'passer');
  helper.dataset.who = who;
  helper.append(person(who), el('span', 'says', words));
  $('game').append(helper);
  speakUp(who, .3);
  if (calm()) setTimeout(() => helper.remove(), time);
  else helper.animate([{transform: 'translateX(-130%)'}, {transform: 'none', offset: 430 / time}, {transform: 'none', offset: 1 - 500 / time}, {transform: 'translateX(-130%)'}], {duration: time, easing: 'ease-in-out'}).onfinish = () => helper.remove();
  return helper;
}
// A fish flies from somebody to your row of fish.
function throwFish(helper, wait) {
  const box = $('lives').children[Math.min(lives, 2)].getBoundingClientRect();
  if (!calm()) { const from = helper.getBoundingClientRect(), x = Math.max(from.right, from.width); sky.fx.add({kind: 'fish', x, y: from.top + 40, age: -wait, life: .7, size: 2, spin: 7, color: '#f3a63c', fly: k => [x + (box.left + box.width / 2 - x) * k, from.top + 40 + (box.top + box.height / 2 - from.top - 40) * k - Math.sin(k * 3.14) * 90]}); sky.wake(); }
  cover.later(() => { if (over) return; lives = Math.min(node.lives || 3, lives + 1); drawState(); sfx.coin(); $('lives').classList.remove('last'); keepRun(); }, calm() ? 0 : (wait + .75) * 1000);
}
function dropFish(who, words) {
  used.fish = true;
  // Somebody who is behind the board already throws it from there.
  cover.later(() => {
    if (over) return;
    if (who !== mate()) return throwFish(passBy(who, words), .7);
    show.mumble(valueOf(words, data.choice), 3600);
    speakUp(who, .3);
    throwFish($('board-cat'), .7);
  }, 1500);
}
function right(i) {
  const fresh = both(i).filter(at => marks[at] !== 1), head = at => heads[parseInt(puzzle.regions[at], 36)];
  for (const at of fresh) { marks[at] = 1; renderCell(at); }
  drawState();
  show.hit(i, head(i));
  if (fresh.length > 1) cover.later(() => { const at = fresh.find(other => other !== i); sound('splash', {vol: .4, pitch: 4}); show.hit(at, head(at)); }, calm() ? 0 : 260);
  cover.light();
  if (puzzle.mist || puzzle.grijs) { paintBoard(i); sound('sparkle', {vol: .3, at: .15, pitch: -3}); }
  if (puzzle.lampen) lightsOut(i);
  if (puzzle.ketting) for (const at of cover.list('ketting').slice(0, 2)) cover.later(() => cover.take(at), 260);
  if (found() === puzzle.solution.length) return won(i);
  show.changed(i);
  if (node.boss) {
    rush.at = 0;
    cover.ouch();
    if (used.halt > 0 && !--used.halt) cover.hush(false);
    if (!(used.halt > 0)) cover.later(trick, calm() ? 60 : 850);
    if (node.help) cover.later(() => joinIn(), calm() ? 200 : 1500);
    const told = trickNow().tells?.[found() - 1];
    if (told) cover.later(() => show.mumble(told, 3400), 700);
    else if (!node.help && Math.random() < .55) cover.later(() => show.mumble(pick(lines().hit), 1700), 900);
  } else if (Math.random() < .34) cover.later(() => show.mumble(pick(lines().hit), 1700), 500);
  keepRun();
}
// Every lamp near a cat goes out: that is a cross on every square where no other cat can be.
function lightsOut(from) {
  const {n, regions} = puzzle, row = Math.floor(from / n), col = from % n;
  const near = cells.flatMap((_, i) => { const r = Math.floor(i / n), c = i % n; return canPlay(i) && marks[i] !== 3 && (r === row || c === col || regions[i] === regions[from] || Math.max(Math.abs(r - row), Math.abs(c - col)) < 2) ? [[Math.hypot(r - row, c - col), i]] : []; }).filter(([, i]) => !marks[i]).sort((a, b) => a[0] - b[0]);
  sound('light', {vol: .7}) || hit('wood', 60, {vol: .3});
  for (const [far, i] of near) { marks[i] = 2; if (calm()) renderCell(i); else cover.later(() => { renderCell(i); }, 160 + far * 70); }
  near.slice(0, 5).forEach((_, k) => sound('click', {vol: .22, at: .2 + k * .09, pitch: -k}));
}
// The boss does something back.
function trick() {
  if (over) return;
  const {trick: kind, big} = trickNow(), left = puzzle.solution.length - found(), more = big ? 2 : 0;
  if (node.boss === 'roetsnor') music.layer('spannend', left < 4);
  const act = {
    roet: () => cover.blowSoot(left < 4 ? 11 : 7), ketting: () => cover.throwChains(left < 3 ? 6 : 4), klimop: () => cover.ivy(round ? 5 : 3, round ? 1700 : 2600),
    grauw: () => cover.drain(2, 9000), dwaal: () => cover.lure(5), nevel: () => cover.fog(7500), koffie: () => cover.spill(left < 4 ? 7 : 5), haast: () => {}, stil: () => {},
    formulier: () => cover.paperwork(left < 4 ? 5 : 4), lint: () => cover.ribbon(8000), onweer: () => {}, inslag: () => cover.strike(), net: () => cover.castNet(left < 4 ? 2 : 1, 10000),
    gaatjes: () => cover.holes(5 + more, 9000), leegte: () => cover.emptyBed(8000), verslind: () => { if (left % 2) cover.emptyBed(8000); else cover.holes(6 + more, 9000); }
  }[kind];
  if (act) act();
  else if (kind === 'draai' || kind === 'koepel') moveBoard('r');
  else if (kind === 'omgekeerd') moveBoard(round && found() % 2 ? 'v' : 'h');
  else mixColors(kind === 'sterrenstof');
  keepRun();
}
// The board turns or flips, with everything that is on it.
function moveBoard(how) {
  // Nothing you were doing may end up in another square.
  stroke = lastTap = null;
  const {n} = puzzle;
  locked = true;
  cover.pump(1.12);
  moves += how;
  puzzle.regions = moved(puzzle.regions, how, n);
  puzzle.solution = puzzle.solution.map(cell => target[how](cell, n));
  marks = moved(marks, how, n);
  grey = shades(puzzle.regions, n);
  lively = false;
  paintBoard();
  renderAll();
  lively = true;
  show.arrange({level: {n, regions: puzzle.regions.join('')}, cells, marks});
  sound('whoosh', {vol: .7, pitch: -4}) || hit('whoosh', 60, {vol: .32, speed: .6});
  if (how === 'v' && !calm()) board.animate([{transform: 'perspective(1100px) rotateX(180deg)'}, {transform: 'perspective(1100px) rotateX(0deg)'}], {duration: 640, delay: 60, easing: 'cubic-bezier(.45,0,.25,1)', fill: 'backwards'});
  else turnBoard(board, how === 'r' ? 'turn' : 'mirror', 60);
  waiting = setTimeout(() => { locked = false; }, calm() ? 0 : 720);
}
function mixColors(stars) {
  stroke = lastTap = null;
  const old = [...tint], {n} = puzzle, from = Math.floor(Math.random() * n * n);
  // Every bed gets another colour than it had.
  do tint = [...old].sort(() => Math.random() - .5); while (tint.some((color, bed) => color === old[bed]));
  cover.pump(1.16);
  if (stars && !calm()) { const box = board.getBoundingClientRect(); sky.fx.pour(.9, 40, () => ({kind: 'star', x: box.left + Math.random() * box.width, y: box.top - 12, vy: 160 + Math.random() * 160, g: 120, spin: 4, size: .5 + Math.random() * .6, life: 1.6, color: pick(['#fff3b0', '#ffffff', '#ffd34f'])})); sky.wake(); sound('sparkle', {vol: .5}); }
  hit('shaker', 60, {vol: .3}); hit('bell', ladder(1), {vol: .14});
  cells.forEach((cell, i) => turnOver(cell, Math.hypot(i % n - from % n, Math.floor(i / n) - Math.floor(from / n)) * 42, () => cell.style.setProperty('--tile', tileOf(puzzle.regions[i]))));
  setTimeout(() => heads.forEach((head, bed) => head.style.setProperty('--tile', colors[tint[bed]])), calm() ? 0 : 300);
}
// Espresso cannot wait: his cup fills up, and when it is full it goes over the board.
const rush = {timer: 0, at: 0};
function startRush(on) {
  clearInterval(rush.timer);
  rush.at = 0;
  $('rush').toggleAttribute('hidden', !on);
  $('rush').style.setProperty('--full', 0);
  if (!on) return;
  rush.timer = setInterval(() => {
    if (over || document.hidden || document.querySelector('dialog[open]') || used.halt > 0) return;
    rush.at += .25 / (calm() ? 45 : 22);
    $('rush').style.setProperty('--full', Math.min(1, rush.at));
    $('rush').classList.toggle('almost', rush.at > .75);
    if (rush.at < 1) return;
    rush.at = 0;
    cover.spill(7);
    cover.later(() => show.mumble(pick(lines().miss), 1700), 600);
  }, 250);
}

// ---------- Together ----------
// In the last fight all your friends stand under the board, and after every cat one of them does something for you.
// The friend you took along is on the button already, so not here.
const helpers = () => crowd.filter(({who}) => who !== whoIs('maat', data.choice) && !samePerson(who, heroNow()));
// Whoever looks in from the side is not in the row for a moment.
function stepOut() {
  const away = $('game').querySelector('.passer')?.dataset.who;
  for (const cat of $('crowd').children) cat.classList.toggle('out', cat.dataset.who === away);
}
function crowdRow() {
  const row = $('crowd');
  row.hidden = !node.help;
  if (!node.help) return row.replaceChildren();
  row.replaceChildren(...helpers().slice(0, 6 + round * 5).map(({who}, i) => { const cat = person(who); cat.dataset.who = who; cat.style.setProperty('--i', i); return cat; }));
  stepOut();
}
function joinIn() {
  if (over) return;
  const team = helpers(), {who, line, gives} = team[(node.rounds.slice(0, round).reduce((sum, _, i) => sum + catsIn(i), 0) + found() - 1) % team.length], helper = passBy(who, valueOf(line, data.choice), 3000);
  stepOut();
  setTimeout(stepOut, 3150);
  if (who === 'donderstaartwolk') cover.later(() => thunder(data.choice.donder), 500);
  [...$('crowd').children].forEach((cat, i) => { hop(cat, 18, i * 40); mood(cat, 'glad', 1400); });
  if (gives === 'vis' && lives < 3) return throwFish(helper, .6);
  if (gives === 'licht') return cover.later(() => { cover.clean(); sound('sparkle', {vol: .6}); if (!calm()) { const box = board.getBoundingClientRect(); sky.fx.add({kind: 'ring', x: box.left + box.width / 2, y: box.top + box.height / 2, reach: box.width * .8, wide: 26, color: '#fff3b0', life: .8}); sky.wake(); } }, calm() ? 0 : 900);
  crossOut(3, helper, calm() ? 0 : 700);
}
// Crosses out a few squares where no cat is.
function crossOut(count, from, wait = 0) {
  const wrong = cover.mix(marks.flatMap((mark, i) => !mark && !fixed.has(i) && !puzzle.solution.includes(i) ? [i] : [])).slice(0, count), start = from?.getBoundingClientRect();
  wrong.forEach((i, k) => cover.later(() => {
    if (over || marks[i]) return;
    if (cover.wipes(i) || cover.blocks(i) || cover.twice(i)) cover.take(i, 'wipe');
    for (const at of both(i)) if (!marks[at]) { marks[at] = 2; renderCell(at); }
    if (!calm()) { const box = cells[i].getBoundingClientRect(); sky.fx.burst('spark', box.left + box.width / 2, box.top + box.height / 2, 7, {color: ['#ffd34f', '#ff9f5a', '#fff'], speed: 130, up: 50, g: 160, size: .8, life: .6}); sky.wake(); }
    feedback('cross');
    dimLines(board, puzzle, marks);
    show.changed(i);
    keepRun();
  }, wait + k * 110));
  if (start && !calm()) { for (const i of wrong) { const box = cells[i].getBoundingClientRect(), x = start.left + start.width / 2, y = start.top + start.height / 2; sky.fx.add({kind: 'star', x, y, age: -Math.max(0, wait / 1000 - .4), life: .42, size: 1.1, spin: 9, color: '#ffd34f', trail: '#fff3b0', fly: k => [x + (box.left + box.width / 2 - x) * k, y + (box.top + box.height / 2 - y) * k - Math.sin(k * 3.14) * 50]}); } sky.wake(); }
  return wrong.length;
}
// At the Observatory now and then a star falls. Catch it, and it shows you three squares without a cat.
function starFall() {
  cover.later(() => {
    if (over) return;
    starFall();
    if (document.hidden || document.querySelector('dialog[open]') || $('game').querySelector('.falling')) return;
    const star = el('button', 'falling'), left = Math.random() < .5, time = calm() ? 7000 : 4600;
    star.type = 'button';
    star.setAttribute('aria-label', 'Een vallende ster!');
    star.innerHTML = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="m24 4 6 13 14 1.6-10.4 9.6L36.5 42 24 35l-12.5 7 2.9-13.8L4 18.600 18 17Z" fill="#ffd34f" stroke="#fff6d0" stroke-width="3" stroke-linejoin="round"/></svg>';
    $('game').append(star);
    sound('sparkle', {vol: .5, pitch: 5});
    const high = innerHeight * (.1 + Math.random() * .16), end = high + innerHeight * .34;
    if (calm()) { star.style.left = '50%'; star.style.top = '14%'; setTimeout(() => star.remove(), time); }
    else star.animate([{transform: `translate(${left ? -60 : innerWidth + 10}px, ${high}px) rotate(0)`}, {transform: `translate(${left ? innerWidth + 10 : -60}px, ${end}px) rotate(${left ? 420 : -420}deg)`}], {duration: time, easing: 'cubic-bezier(.3,.2,.7,.8)'}).onfinish = () => star.remove();
    star.onpointerdown = star.onclick = () => {
      if (over || !star.isConnected) return;
      const count = crossOut(3, star, 380);
      star.remove();
      if (count) { sfx.power(); show.mumble('Een vallende ster!', 1600); }
    };
  }, 15000 + Math.random() * 9000);
}

function won(i) {
  over = true;
  cover.clear();
  clearInterval(rush.timer);
  $('rush').toggleAttribute('hidden', true);
  $('game').querySelector('.falling')?.remove();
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
  delete data.missed;
  keep();
  paintBoard();
  drawState();
  show.win(i);
  board.classList.add('won');
  feedback('win');
  $('feedback').classList.add('won');
  show.letters($('feedback'), node.boss ? 'Verslagen!' : show.praise(flawless));
  if (puzzle.leugen !== undefined) unmask(puzzle.muizen[puzzle.leugen]);
  if (node.boss) { cover.ouch(true); $('board-cat').classList.add('fallen'); speakUp(node.boss, .2); }
  setTimeout(() => show.mumble(lines().won, 2600), calm() ? 0 : 700);
  $('on').hidden = false;
  $('on').onclick = () => { $('on').onclick = null; afterwards(first); };
}
// Now you see which mouse did not tell the truth.
function unmask([i, far]) {
  const mouse = el('i', 'mini-piece liar'), words = el('b', 'says above busted', 'Betrapt!');
  mouse.innerHTML = art.muis(far);
  cells[i].append(mouse, words);
  if (!calm()) mouse.animate([0, -12, 12, -9, 7, 0].map(turn => ({transform: `rotate(${turn}deg) scale(1.15)`})), {duration: 600, delay: 700, iterations: 2});
}
async function afterwards(first) {
  sfx.tap();
  const from = node;
  // Behind the comic the map is ready already.
  for (const id of talesAfter(from)) if (first || from.boss) await tell(id);
  openMap(first ? from : undefined);
}
$('retry').onclick = () => open(node, round, null);
$('restart').onclick = () => { $('help').close(); data.run = null; open(node, round, null); };
$('back').onclick = () => { sfx.tap(); keepRunOnLeave(); openMap(); };
const keepRunOnLeave = () => { if (!over) keepRun(); };
$('game-help').onclick = () => $('help').showModal();
addEventListener('pagehide', keepRunOnLeave);

$('helper').onclick = () => {
  const helper = helperNow();
  if (!helper || locked || used.helper) return;
  used.helper = true;
  if (helper === 'tip') delete data.missed;
  const {regions, solution} = puzzle, left = solution.filter(i => marks[i] !== 1 && !both(i).some(at => marks[at] === 1)), me = $('helper');
  speakUp(helper === 'tip' ? mate() : helper);
  hop(helper === 'tip' ? boardCat() : me.firstChild, 16);
  if (helper === 'doemsnor') {
    // The boss has to be quiet until you found three cats, and four squares get a cross.
    used.halt = 3;
    cover.hush(true);
    rush.at = 0;
    sound('gong', {vol: .8}) || sfx.power();
    if (!calm()) shakeAll();
    drawState();
    crossOut(4, me, 420);
  } else if (helper === 'vonkpoot') {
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
  } else {
    // A cat in its place: with a spell, with moonlight or as a hint.
    const i = pick(left);
    cover.take(i);
    sfx.power();
    const color = helper === 'luna' ? ['#fff3b0', '#ffffff'] : helper === 'tip' ? ['#ffd34f', '#fff3b0'] : ['#c9a2ff', '#e8d8ff'];
    if (!calm()) { const box = cells[i].getBoundingClientRect(), from = me.getBoundingClientRect(); sky.fx.add({kind: 'star', x: from.left + 30, y: from.top, life: .5, size: 1.6, spin: 9, color: color[0], trail: color[1], fly: k => [from.left + 30 + (box.left + box.width / 2 - from.left - 30) * k, from.top + (box.top + box.height / 2 - from.top) * k - Math.sin(k * 3.14) * 70]}); sky.wake(); }
    drawState();
    cover.later(() => { if (!over && marks[i] !== 1) right(i); }, calm() ? 0 : 500);
  }
  keepRun();
};
const shakeAll = () => $('game').querySelector('.table').animate([0, -5, 5, -3, 2, 0].map(y => ({transform: `translateY(${y}px)`})), {duration: 380});

// ---------- What you earn ----------
function reward({prize}) {
  const cat = storyCats[prize];
  if (data.gifts[cat.id]) return;
  data.gifts[cat.id] = true;
  keep();
  unlock({name: cat.name, art: asset(cat.art), rarity: rarityOf(cat.id), detail: 'Deze kat krijg je alleen in het verhaal.', action: {label: 'Kies ' + cat.name, run: () => {
    // The main game picks this up (app.js); the pages in between see it at once.
    try { const prefix = save.key.replace(/verhaal\.001$/, ''); localStorage.setItem(prefix + 'story-wear', JSON.stringify('pass-' + cat.id)); localStorage.setItem(prefix + 'cat', JSON.stringify({id: 'pass-' + cat.id, art: 'assets/' + cat.art})); } catch {}
    renderMap();
  }}});
}

openMap();
// The drawings of whoever you meet in this chapter are read in advance.
for (const node of chapters[page].nodes) for (const who of [node.boss, node.prize, valueOf(node.mate, data.choice)]) if (who && who !== 'spiegel') loadCat(fileOf(whoIs(who, data.choice)));
// The very first time the story begins by itself.
if (!data.read.begin) chooseHero(stretches[0]).then(() => { renderMap(); return tell('begin'); });
watchers($('region-strip'), () => $('game').classList.contains('fight'));
