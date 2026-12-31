// The show around the puzzle: everything that moves on and around the board. Only a show: app.js decides what happens.
// Nothing in here changes a level, a save or a score, and the player never has to wait for it.
//
// It is never quite the same: the board grows in another way every time, the cats say something else, now and then
// somebody comes by (visitors.mjs), and every win is another party. The Daily Nightmare uses it too, with night: true.
import {extraFor} from './extras.mjs';
import {createSky} from './capy-fx.mjs';
import {calm, catsIn, duck, hop, liveCat, lookAt, mood, pick, shake, stretch} from './cat-life.mjs';
import {createVisitors} from './visitors.mjs';

// What the cats say. {n} is a number. Every line is in language.js too.
export const lines = {
  start: ['Daar gaan we!', 'Zet ’m op!', 'Zin in!', 'Ik kijk mee!', 'Jij kunt dit!', 'Wie zit waar?', 'Rustig aan, hoor.', 'Spannend!'],
  hit: ['Raak!', 'Mooi!', 'Miauw!', 'Slim!', 'Goed zo!', 'Bingo!', 'Lekker!', 'Wauw!', 'Prrr!', 'Joepie!', 'Hier zit ik goed!'],
  streak: '{n} op rij!',
  row: 'Rij vol!', column: 'Kolom vol!', bed: 'Kleur vol!', double: 'Dubbel!', triple: 'Driedubbel!',
  miss: ['Oei!', 'Au!', 'Hé!', 'Oeps!', 'Mis!', 'Nee, niet hier!'],
  last: 'Nog één visje!',
  pet: ['Kriebel!', 'Prrr!', 'Hihi!', 'Nog een keer!', 'Miauw!'],
  think: ['Hmm…', 'Zie je het al?', 'Ik denk mee.', 'Lastig, hè?', 'Kijk eens goed…'],
  worried: ['Oei, krap!', 'Past dat nog?', 'Spannend!'],
  won: ['Alle katten zitten goed!', 'Opgelost!', 'Wat een talent!', 'Iedereen zit op zijn plek!', 'Dat was slim!'],
  flawless: 'Perfect gedaan!'
};

const el = (tag, className, content) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (content) node.textContent = content;
  return node;
};
const between = (low, high) => low + Math.random() * (high - low);
const inWords = text => globalThis.Language?.t(text) ?? text;
// Never the same twice in a row.
const before = new Map();
function another(name, list) {
  const rest = list.length > 1 ? list.filter(item => item !== before.get(name)) : list, choice = pick(rest);
  before.set(name, choice);
  return choice;
}
const mix = (color, other, share) => {
  const parts = text => [1, 3, 5].map(i => parseInt(text.slice(i, i + 2), 16)), a = parts(color), b = parts(other);
  return '#' + a.map((value, i) => Math.round(value * share + b[i] * (1 - share)).toString(16).padStart(2, '0')).join('');
};
const party = ['#ff7d92', '#ffd05a', '#7fd6a0', '#7cc6f0', '#c9a2ee', '#ff9f5a'];

// ---------- How a board grows ----------
// Every way gives each square a moment. The board is there in about half a second, however big it is.
const ways = {
  corner: ({r, c}) => r + c,
  otherCorner: ({r, c, n}) => n - 1 - r + c,
  middle: ({r, c, half}) => Math.hypot(r - half, c - half),
  edges: ({r, c, half}) => -Math.max(Math.abs(r - half), Math.abs(c - half)),
  snake: ({r, c, n}) => r * n + (r % 2 ? n - 1 - c : c),
  curtain: ({r, c, half}) => half - Math.abs(c - half) + r * .15,
  spiral: ({r, c, half}) => Math.hypot(r - half, c - half) + (Math.atan2(r - half, c - half) + Math.PI) / 6.283 * 2.4,
  rain: ({r, drops, c}) => r + drops[c],
  beds: ({bed, n, r, c}) => bed * n * .55 + (r + c) * .2,
  scatter: ({chance}) => chance
};
export function growth(level, name) {
  const {n, regions} = level, half = (n - 1) / 2, drops = Array.from({length: n}, () => Math.random() * n * .8);
  const order = [...new Set(regions)], way = ways[name] || ways.corner;
  const times = Array.from({length: n * n}, (_, i) => way({r: Math.floor(i / n), c: i % n, n, half, drops, bed: order.indexOf(regions[i]), chance: Math.random()}));
  const low = Math.min(...times), wide = Math.max(...times) - low || 1;
  return times.map(time => Math.round((time - low) / wide * 480));
}
export const growthWays = Object.keys(ways);
const styles = ['pop', 'drop', 'flip', 'turn'];

// ---------- Drawings ----------
export function crossArt({drawn = false, wrong = false, late = 0} = {}) {
  const holder = el('div'), kind = wrong ? '' : extraFor('cross'), stars = kind === 'sterretjes';
  if (stars) holder.innerHTML = '<svg class="cross star-cross' + (drawn ? ' drawn' : '') + '" viewBox="0 0 40 40" aria-hidden="true"><path pathLength="1" d="M20 9.5V30.5"/><path pathLength="1" d="M9.5 20H30.5"/><path pathLength="1" d="M12.8 12.8 27.2 27.2"/><path pathLength="1" d="M27.2 12.8 12.8 27.2"/><circle cx="20" cy="20" r="3.2"/></svg>';
  else if (kind === 'fiches') holder.innerHTML = '<svg class="cross chip-cross' + (drawn ? ' drawn' : '') + '" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="17"/><path class="chip-rim" d="M20 3v6M20 31v6M3 20h6M31 20h6M8 8l4.2 4.2M27.8 27.8 32 32M32 8l-4.2 4.2M12.2 27.8 8 32"/><path d="M15 15 25 25"/><path d="M25 15 15 25"/></svg>';
  // The number comes from the style sheet: it counts them along the board.
  else if (kind === 'bewijsbordjes') holder.innerHTML = '<span class="cross tag-cross' + (drawn ? ' drawn' : '') + '"><svg viewBox="0 0 40 40" aria-hidden="true"><path d="M12 5.5h16L34.5 33h-29Z"/></svg></span>';
  else if (kind === 'zuurstokken') holder.innerHTML = '<svg class="cross candy-cross' + (drawn ? ' drawn' : '') + '" viewBox="0 0 40 40" aria-hidden="true">' + [1, -1].map(side => { const cane = 'd="M25.500 32 14.200 13.600Q11 8.200 7.200 10.600T7.600 18"'; return '<g transform="translate(20 20) scale(' + side + ' 1) translate(-20 -20)"><path class="candy-edge" ' + cane + '/><path class="candy-white" ' + cane + '/><path class="candy-red" ' + cane + '/></g>'; }).join('') + '</svg>';
  else holder.innerHTML = '<svg class="cross' + (wrong ? ' wrong-cross' : '') + (drawn ? ' drawn' : '') + '" viewBox="0 0 40 40" aria-hidden="true"><path pathLength="1" d="M12 12 28 28"/><path pathLength="1" d="M28 12 12 28"/></svg>';
  if (late) holder.firstChild.style.setProperty('--late', late + 'ms');
  return holder.firstChild;
}
// The present a cat jumps out of (Cadeauknal): the paper, its shade and the ribbon.
const gifts = [['#d8404a', '#a8242f', '#fff6e4'], ['#3aa866', '#20744a', '#ffd34f'], ['#fff6e4', '#e2d2b4', '#d8404a'], ['#5b8fd8', '#33619f', '#fff6e4']];
const giftArt = (paper, shade, ribbon) => `<svg viewBox="0 0 60 60" aria-hidden="true"><g stroke="#3b2630" stroke-width="2.6" stroke-linejoin="round"><path d="M9 26h42v25q0 4-4 4H13q-4 0-4-4Z" fill="${paper}"/><path d="M41 28h9v23q0 3-3 3h-6Z" fill="${shade}" stroke="none"/><path d="M25 26h10v29H25Z" fill="${ribbon}"/><path d="M9 26h42v25q0 4-4 4H13q-4 0-4-4Z" fill="none"/><g class="lid"><path d="M7 17h46q2 0 2 2v7q0 2-2 2H7q-2 0-2-2v-7q0-2 2-2Z" fill="${paper}"/><path d="M25 17h10v11H25Z" fill="${ribbon}"/><path d="M29 16Q16 17 15 10t7-6q7 1 7 12Zm2 0q13 1 14-6t-7-6q-7 1-7 12Z" fill="${ribbon}"/></g></g></svg>`;
// A little head in the colour of a bed. It sleeps until its cat is found.
export function headArt() {
  const holder = el('div');
  holder.innerHTML = '<svg viewBox="0 0 64 64" aria-hidden="true"><path class="head-fur" d="M9 32 8 12q0-4 4-2l14 10q6-2 12 0L52 10q4-2 4 2l-1 20q5 8 2 16-4 11-25 11T7 48q-3-8 2-16Z"/><path class="head-shut" d="M15 38q5 5 10 0m14 0q5 5 10 0"/><path class="head-open" d="M20 35v5m24-5v5"/></svg>';
  return holder.firstChild;
}

// A little cloud with words. It comes up, stays for a moment and floats away.
export function float(node, time) {
  node.animate([{opacity: 0, transform: 'scale(.2)'}, {opacity: 1, transform: 'scale(1.14)', offset: 110 / time}, {transform: 'scale(1)', offset: 200 / time}, {opacity: 1, transform: 'none', offset: .8}, {opacity: 0, transform: 'translateY(-9px)'}], {duration: time, easing: 'ease-out', fill: 'forwards'}).onfinish = () => node.remove();
  return node;
}
// Beside a cat that looks over an edge. The last one makes way.
export function sayBeside(host, text, time = 1900) {
  host.querySelector('.says')?.remove();
  const node = el('span', 'says beside', inWords(text));
  host.append(node);
  return float(node, time);
}

// board: where the squares are. livesRow, boardCat: the fish and your own cat behind the board, when there are any.
// guests: false for a second board on the same screen; then sky is the canvas of the first one.
// talk: what the one behind the board says instead (the story), a function that gives {start, miss, last, think}. visits: may somebody come by now? null: never.
export function createShow({game, board, livesRow = null, boardCat = null, feedback, catFile, sky = createSky(game, 420), night = false, guests = true, talk = null, visits = () => true}) {
  const words = name => talk?.()[name] || lines[name];
  const {fx, wake} = sky;
  const box = node => { const r = node.getBoundingClientRect(); return {x: r.left + r.width / 2, y: r.top + r.height / 2, size: r.width, top: r.top, bottom: r.bottom, left: r.left, right: r.right}; };

  // place: where a square lies now, for a board that turns.
  let place = index => index;
  let level = null, cells = [], heads = [], marks = [], groups = [], full = new Set(), cheered = new Map(), streak = 0, found = 0, over = true, lateAt = 0, late = 0;
  const myCat = () => boardCat?.querySelector('.cat-live');
  const catIn = index => cells[index]?.querySelector('.cat-live');
  const boardCats = () => catsIn(board).filter(cat => !cat.classList.contains('shade'));

  // ---------- Words ----------
  let saying, mine;
  // A cat on the board says something, in a little cloud above its square.
  function speak(index, text) {
    if (calm() || !cells[index]) return;
    saying?.remove();
    mine?.remove();
    const {x, top} = box(cells[index]), node = saying = el('span', 'says above', inWords(text));
    game.append(node);
    const wide = node.offsetWidth / 2 + 6, at = Math.max(wide, Math.min(innerWidth - wide, x));
    node.style.left = at + 'px';
    node.style.top = top + 'px';
    node.style.setProperty('--tail', x - at + 'px');
    float(node, 1150);
  }
  // Your own cat, behind the board.
  const talks = () => !calm() && !!myCat() && boardCat.offsetParent !== null;
  function mumble(text, time) {
    if (talks() && !document.querySelector('dialog[open]')) mine = sayBeside(boardCat, text, time);
  }

  // ---------- A level opens ----------
  // Before the squares are made: how do they come up this time?
  function plan(next) {
    board.dataset.grow = another('style', styles);
    return growth(next, another('way', growthWays));
  }
  // The old board flies off to the side.
  function leave() {
    if (calm() || !cells.length || game.hidden) return;
    const ghost = board.cloneNode(true);
    ghost.removeAttribute('id');
    Object.assign(ghost.style, {top: board.offsetTop + 'px', left: board.offsetLeft + 'px', width: board.offsetWidth + 'px'});
    ghost.classList.add('board-gone');
    ghost.setAttribute('aria-hidden', 'true');
    board.after(ghost);
    ghost.animate([{transform: 'none', opacity: 1}, {transform: 'translateX(-24%) rotate(-3deg) scale(.96)', opacity: 1, offset: .35}, {transform: 'translateX(-125%) rotate(-11deg) scale(.86)', opacity: .2}], {duration: 420, easing: 'cubic-bezier(.5,0,.8,.4)', fill: 'forwards'}).onfinish = () => ghost.remove();
  }
  // Which squares belong together: rows, columns and colours. names: for a board that turns, which square it really is.
  function arrange(next) {
    ({level, cells, marks} = next);
    const {n, regions} = level, numbers = Array.from({length: n}, (_, i) => i), names = next.names || [];
    groups = [
      ...numbers.map(r => ({kind: 'row', cells: numbers.map(c => r * n + c)})), ...numbers.map(c => ({kind: 'column', cells: numbers.map(r => r * n + c)})),
      ...(regions ? [...new Set(regions)].map(bed => ({kind: 'bed', cells: [...regions].flatMap((other, i) => other === bed ? [i] : [])})) : [])
    ];
    for (const group of groups) group.name = group.cells.map(i => names[i] ?? i).sort((a, b) => a - b).join();
  }
  // Returns after how many milliseconds the board is ready to be thought about.
  function open(next) {
    arrange(next);
    place = next.place || (index => index);
    const {n} = level;
    heads = next.heads;
    full = filled();
    cheered = new Map();
    streak = 0;
    found = marks.filter(mark => mark === 1).length;
    over = next.over;
    // Whoever fell asleep when the fish were gone is awake again.
    clearTimeout(dozing);
    if (myCat()) mood(myCat(), null);
    saying?.remove();
    mine?.remove();
    livesRow?.classList.toggle('last', next.lives === 1);
    visitors?.rest();
    if (calm()) return 0;
    const later = 180;
    heads.forEach((head, i) => head.animate([{opacity: 0, transform: 'translateY(16px) scale(.2)'}, {opacity: 1, transform: 'translateY(-5px) scale(1.2)', offset: .6}, {transform: 'none'}], {duration: 460, delay: later + 260 + Math.abs(i - (n - 1) / 2) * 34, fill: 'backwards', easing: 'cubic-bezier(.2,.8,.3,1)', composite: 'replace'}));
    [...livesRow?.children || []].forEach((fish, i) => fish.animate([{opacity: 0, transform: 'translateX(-58px) rotate(-22deg)'}, {opacity: 1, transform: 'translateX(9px) rotate(12deg)', offset: .6}, {transform: 'rotate(-6deg)', offset: .8}, {}], {duration: 620, delay: later + (2 - i) * 85, fill: 'backwards', easing: 'cubic-bezier(.2,.8,.3,1)'}));
    boardCat?.classList.remove('enters');
    void boardCat?.offsetWidth;
    boardCat?.classList.add('enters');
    if (!over && (talk || Math.random() < .72)) setTimeout(() => { if (level === next.level && !over) mumble(another('start', words('start')), talk ? 2400 : undefined); }, 1150);
    return 760;
  }

  // ---------- A cross ----------
  // Several squares in one swipe are drawn one after the other.
  function cross(wrong = false) {
    const now = performance.now();
    late = now - lateAt < 12 ? Math.min(late + 26, 160) : 0;
    lateAt = now;
    return crossArt({drawn: !calm(), wrong, late: wrong ? 430 : late});
  }
  function press(index) {
    if (calm()) return;
    if (marks[index] === 2 && extraFor('cross') === 'sterretjes') {
      const {x, y, size} = box(cells[index]);
      fx.burst('spark', x, y, 5, {color: ['#ffe27a', '#ffffff', '#ffb347'], speed: size * 2.4, up: size * .5, g: 120, size: size / 62, life: .5, drag: 2});
      wake();
    }
    if (marks[index] === 2 && extraFor('cross') === 'zuurstokken') {
      const {x, y, size} = box(cells[index]);
      fx.burst('flake', x, y, 3, {color: ['#ffffff'], speed: size * 1.6, up: size * .5, g: 60, size: size / 90, life: .7, drag: 2});
      fx.burst('crumb', x, y, 3, {color: ['#e0353f', '#ffffff'], speed: size * 2, up: size * .9, g: 420, size: size / 110, life: .55, drag: 1});
      wake();
    }
    if (marks[index] === 2 && extraFor('cross') === 'fiches') {
      const {x, y, size} = box(cells[index]);
      fx.add({kind: 'ring', x, y, reach: size * .55, wide: size * .1, color: '#fff', life: .34, age: -.12});
      wake();
    }
    cells[index].animate([{transform: 'scale(1)'}, {transform: 'scale(.86)', offset: .3}, {transform: 'scale(1.03)', offset: .7}, {transform: 'scale(1)'}], {duration: 210, delay: late, pseudoElement: '::before'});
  }
  // A cross that is wiped away shrinks for a moment.
  function wipe(index) {
    const old = cells[index].querySelector('.cross');
    if (!old || calm()) return cells[index].replaceChildren();
    old.classList.add('wiped');
    setTimeout(() => { if (old.classList.contains('wiped')) old.remove(); }, 130);
  }

  // ---------- Full rows, columns and colours ----------
  function filled() {
    const need = level.quota || 1;
    return new Set(groups.filter(group => group.cells.every(i => marks[i]) && group.cells.filter(i => marks[i] === 1).length === need).map(group => group.name));
  }
  function changed(index) {
    visitors?.touched();
    const now = filled(), time = performance.now(), fresh = groups.filter(({name}) => now.has(name) && !full.has(name) && !(time - (cheered.get(name) || -9e9) < 5000));
    full = now;
    for (const {name} of fresh) cheered.set(name, time);
    if (!fresh.length || over) return;
    feedback('line', Math.min(10, full.size));
    if (calm()) return;
    fresh.slice(0, 4).forEach((group, i) => setTimeout(() => sweep(group), i * 130));
    const cat = fresh[0].cells.find(i => marks[i] === 1);
    const words = fresh.length > 2 ? lines.triple : fresh.length > 1 ? lines.double : lines[lies(fresh[0])];
    // Right after a new cat its own words go first.
    setTimeout(() => { if (!over) speak(cat, words); }, time - hitAt < 200 ? 620 : 60);
  }
  // On a board that turned, a row stands up.
  const lies = group => { if (group.kind === 'bed') return 'bed'; const [a, b] = [group.cells[0], group.cells[1]].map(place); return Math.abs(a - b) === 1 ? 'row' : 'column'; };
  function sweep(group) {
    const spots = group.cells.filter(i => cells[i].offsetParent && !cells[i].classList.contains('hole')).map(i => box(cells[i])).sort((a, b) => a.x + a.y - b.x - b.y), first = spots[0], end = spots.at(-1), size = first.size;
    if (group.kind === 'bed') spots.forEach(({x, y}, i) => fx.add({kind: 'ring', x, y, reach: size * .62, wide: 5, color: '#fff', life: .5, age: -i * .028}));
    else {
      const down = lies(group) === 'column';
      fx.add({kind: 'beam', x: down ? first.x : first.left, y: down ? first.top : first.y, toX: down ? end.x : end.right, toY: down ? end.bottom : end.y, wide: size, life: .55});
      for (const {x, y} of [first, end]) fx.burst('spark', x, y, 5, {color: ['#fff', '#ffe08a'], speed: 90, up: 50, g: 90, size: .75, life: .6});
    }
    group.cells.forEach((i, k) => {
      const cat = catIn(i);
      if (cat) { hop(cat, 16, k * 26); mood(cat, 'glad', 1000); }
      else cells[i].querySelector('.cross')?.animate([{transform: 'scale(1)'}, {transform: 'scale(1.45) rotate(10deg)', offset: .4}, {transform: 'scale(1)'}], {duration: 300, delay: k * 26});
    });
    wake();
  }

  // ---------- A cat in the right place ----------
  let hitAt = -9e9;
  // From the cat before to this one runs a trail of light, in a bow over the board.
  let before = null;
  function trail(cell) {
    const from = before, a = from?.isConnected && box(from), b = box(cell);
    before = cell;
    if (!a || from === cell) return;
    const far = Math.hypot(b.x - a.x, b.y - a.y), side = b.x > a.x ? -1 : 1, up = Math.min(90, far * .4), mx = (a.x + b.x) / 2 + side * (b.y - a.y) / far * up * .5, my = (a.y + b.y) / 2 - up;
    for (let i = 0; i < 16; i++) {
      const k = i / 15, x = (1 - k) ** 2 * a.x + 2 * k * (1 - k) * mx + k * k * b.x, y = (1 - k) ** 2 * a.y + 2 * k * (1 - k) * my + k * k * b.y;
      setTimeout(() => { fx.burst(i % 3 ? 'spark' : 'star', x, y, 2, {color: ['#ffd34f', '#fff', '#ff9db4', '#9fe0ff'], speed: 34, up: 6, g: 30, size: .55 + k * .5, life: .7, drag: 2}); wake(); }, i * 15);
    }
  }
  function hit(index, head) {
    streak++;
    found++;
    hitAt = performance.now();
    feedback('cat', Math.min(12, streak - 1) * 2);
    const cat = catIn(index);
    if (!cat || calm()) return;
    trail(cells[index]);
    const cell = cells[index], {x, y, size} = box(cell), scale = size / 44, tile = cell.style.getPropertyValue('--tile').trim(), color = /^#[0-9a-f]{6}$/i.test(tile) ? tile : '#f3bc57';
    // A playing card lies on the square, turns over, and there is the cat.
    const card = extraFor('bang') === 'kaartflip', gift = extraFor('bang') === 'cadeauknal', torch = extraFor('bang') === 'zaklamp' && !board.querySelector('.torch'), wait = card ? 300 : gift ? 470 : torch ? 400 : 0;
    if (card) {
      const back = el('i', 'flip-card'), front = el('i', 'flip-card front');
      cell.append(front, back);
      back.animate([{opacity: 0, transform: 'perspective(300px) translateY(-60%) scale(1.5) rotate(-14deg)'}, {opacity: 1, transform: 'perspective(300px) scale(1.180) rotateY(0)', offset: .45}, {transform: 'perspective(300px) scale(1.3) rotateY(90deg)'}], {duration: 330, easing: 'ease-in', fill: 'forwards'}).onfinish = () => back.remove();
      front.animate([{opacity: 1, transform: 'perspective(300px) scale(1.3) rotateY(-90deg)'}, {opacity: 1, transform: 'perspective(300px) scale(1.180) rotateY(0)', offset: .32}, {opacity: 1, transform: 'scale(1.080)', offset: .75}, {opacity: 0, transform: 'scale(1)'}], {duration: 720, delay: 330, easing: 'ease-out', fill: 'both'}).onfinish = () => front.remove();
      setTimeout(() => { fx.burst(pick(['heart', 'diamond', 'spade', 'club']), x, y, 14, {color: ['#d8303a', '#3b2630', '#fff', '#d8303a'], speed: 250 * scale, up: 120 * scale, g: 300, size: scale * .8, life: 1.1, drag: 1.4}); feedback('flap'); wake(); }, 340);
    }
    // The light goes out, a torch looks around, and there it is.
    if (torch) {
      const night_ = el('i', 'torch'), beam = el('b'), whole = box(board), at = [x - whole.x, y - whole.y], away = [between(-.42, .42) * whole.size, between(-.42, .42) * whole.size], spot = ([dx, dy]) => `translate(${dx.toFixed(1)}px,${dy.toFixed(1)}px)`;
      night_.style.setProperty('--reach', size * .92 + 'px');
      night_.append(beam);
      board.append(night_);
      beam.animate([{transform: spot(away)}, {transform: spot([at[0] * .3 - away[0] * .5, at[1] * 1.2]), offset: .3}, {transform: spot([at[0] * 1.12, at[1] * 1.08]), offset: .52}, {transform: spot(at), offset: .62}, {transform: spot(at)}], {duration: 700, easing: 'ease-in-out', fill: 'forwards'});
      night_.animate([{opacity: 0}, {opacity: 1, offset: .08}, {opacity: 1, offset: .78}, {opacity: 0}], {duration: 1050, fill: 'forwards'}).onfinish = () => night_.remove();
      feedback('tick');
      setTimeout(() => { fx.add({kind: 'ring', x, y, reach: size * 1.1, wide: 8 * scale, color: '#fff3b8', life: .5}); fx.burst('star', x, y, 9, {color: ['#fff3b8', '#ffd34f', '#fff'], speed: 210 * scale, up: 90 * scale, g: 240, size: scale * .7, life: 1}); wake(); }, wait + 40);
    }
    // A present falls on the square, the lid flies off, and out comes the cat.
    if (gift) {
      const [paper, shade, ribbon] = another('paper', gifts), drop = el('i', 'gift-drop');
      drop.innerHTML = giftArt(paper, shade, ribbon);
      cell.append(drop);
      drop.animate([{opacity: 0, transform: 'translateY(-150%) rotate(-16deg) scale(1.2)'}, {opacity: 1, transform: 'translateY(-60%) rotate(-8deg) scale(1.2)', offset: .1}, {opacity: 1, transform: 'scale(1.2)', offset: .24, easing: 'ease-out'}, {transform: 'scale(1.42,.86)', offset: .34}, {transform: 'scale(1.12,1.3)', offset: .44}, {transform: 'scale(1.2) rotate(-7deg)', offset: .54}, {transform: 'scale(1.2) rotate(7deg)', offset: .64}, {transform: 'scale(1.2)', offset: .7}, {opacity: 1, transform: 'scale(1.38,.95)', offset: .8}, {opacity: 0, transform: 'scale(1.6)'}], {duration: 620, easing: 'ease-in', fill: 'forwards'}).onfinish = () => drop.remove();
      drop.querySelector('.lid').animate([{transform: 'none'}, {opacity: 1, transform: 'none', offset: .72}, {opacity: 0, transform: 'translate(' + (index % 2 ? 26 : -26) + 'px,-64px) rotate(' + (index % 2 ? 80 : -80) + 'deg)'}], {duration: 620, fill: 'forwards'});
      setTimeout(() => { feedback('puff'); fx.burst('flake', x, y + size * .3, 6, {color: ['#fff'], speed: 120 * scale, up: 40 * scale, g: 90, size: scale * .5, life: .7, drag: 2}); wake(); }, 150);
      setTimeout(() => {
        fx.add({kind: 'star', x, y, size: 3 * scale, grow: .9, life: .28, spin: 5, color: '#fff3c4'});
        fx.burst('confetti', x, y, 26, {color: [paper, ribbon, '#ffd34f', '#fff', '#3aa866', '#d8404a'], speed: 390 * scale, up: 220 * scale, g: 430, drag: 1.5, sway: 40, size: scale * .8, life: 1.5});
        fx.burst('flake', x, y, 12, {color: ['#fff', '#dff1ff'], speed: 250 * scale, up: 120 * scale, g: 70, drag: 1.6, sway: 26, size: scale * .7, life: 1.6});
        feedback('bang');
        wake();
      }, wait);
    }
    // It bursts out of its square: pieces of the tile fall down, the squares around it make way.
    cell.classList.add('fresh');
    setTimeout(() => cell.classList.remove('fresh'), 620 + (gift ? wait : 0));
    cat.firstElementChild.animate([
      {opacity: 0, transform: 'scale(.15) rotate(-30deg)', transformOrigin: '50% 58%'}, {opacity: 1, transform: 'scale(1.5,1.62) rotate(7deg) translateY(-10%)', offset: .34}, {transform: 'scale(1.42,1.2) translateY(-4%)', offset: .5},
      {transform: 'scale(1.2,.82) translateY(6%)', offset: .68}, {transform: 'scale(.94,1.08)', offset: .84}, {transform: 'none', transformOrigin: '50% 58%'}], {duration: 560, delay: wait, fill: 'backwards', easing: 'ease-out'});
    const bursts = () => {
      fx.add({kind: 'ring', x, y, reach: size * 1.35, wide: 9 * scale, color: '#fff', life: .5});
      fx.burst('shard', x, y, 11 + Math.min(9, streak * 2), {color: [color, mix(color, '#ffffff', .68), mix(color, '#35242f', .78)], speed: 215 * scale, up: 170 * scale, g: 760, size: scale * .95, life: .95, drag: .5});
      fx.burst('spark', x, y, 7 + Math.min(8, streak), {color: ['#fff', '#ffe08a', '#fff6d8'], speed: 170 * scale, up: 40, g: 60, size: scale * .85, life: .75, drag: 2});
      wake();
    };
    if (gift || torch) setTimeout(bursts, wait); else bursts();
    if (extraFor('bang') === 'knalplof') {
      fx.add({kind: 'star', x, y, size: 3.4 * scale, grow: .9, life: .3, spin: 5, color: '#fff3b0'});
      fx.add({kind: 'ring', x, y, reach: size * 2.3, wide: 13 * scale, color: '#ffd34f', life: .6});
      fx.burst('confetti', x, y, 34, {color: ['#ffd34f', '#fff3b0', '#ef5d8a', '#4fb3e0', '#8cc152'], speed: 430 * scale, up: 210 * scale, g: 420, drag: 1.5, sway: 40, size: scale * .82, life: 1.6});
      feedback('bang');
    }
    const n = level.n, row = Math.floor(index / n), col = index % n, distance = i => Math.hypot(Math.floor(i / n) - row, i % n - col);
    const others = marks.flatMap((mark, i) => mark === 1 && i !== index && catIn(i) ? [[distance(i), catIn(i)]] : []).sort((a, b) => a[0] - b[0]);
    cells.forEach((other, i) => {
      const far = distance(i);
      if (far > 0 && far < 2.9) other.animate([{transform: 'none'}, {transform: 'scale(' + (.8 + far * .055) + ')', offset: .35}, {transform: 'scale(1.05)', offset: .7}, {transform: 'none'}], {duration: 330, delay: far * 34});
    });
    mood(cat, 'glad', 1300);
    const words = streak > 2 && Math.random() < .75 ? lines.streak.replace('{n}', streak) : another('hit', lines.hit);
    if (gift) setTimeout(() => { if (performance.now() - hitAt < wait + 200) speak(index, words); }, wait + 40); else speak(index, words);
    // The other cats look up, the nearest one jumps along.
    setTimeout(() => lookAt(x, y, 1300), 60);
    others.slice(0, 3).forEach(([, other], i) => { hop(other, 12, 240 + i * 90); mood(other, 'glad', 1100); });
    if (myCat()) mood(myCat(), 'glad', 1200);
    if (head) comet(x, y, head, color);
    wake();
  }
  // A star flies to the little head of this colour and wakes it up.
  function comet(x, y, head, color) {
    const done = head.classList.contains('placed');
    if (done) head.classList.add('waits');
    const to = box(head), side = (to.x > x ? -1 : 1) * between(20, 70), bend = [[x, y], [x + side, y - 90], [to.x - side * .4, to.y - 150], [to.x, to.y]];
    fx.add({kind: 'star', x, y, age: -.3, life: .62, size: 1.35, spin: 9, color: '#ffc23d', trail: '#ffe08a', fly: part => {
      const k = part * part * (1.6 - .6 * part), m = 1 - k;
      return [0, 1].map(axis => m * m * m * bend[0][axis] + 3 * m * m * k * bend[1][axis] + 3 * m * k * k * bend[2][axis] + k * k * k * bend[3][axis]);
    }, end: () => {
      head.classList.remove('waits');
      feedback('head', found);
      const at = box(head);
      fx.burst('spark', at.x, at.y, 9, {color: ['#ffc23d', '#ffe08a', color], speed: 130, up: 40, g: 120, size: .7, life: .6});
      head.animate([{transform: 'none'}, {transform: 'translateY(-14px) scale(1.7) rotate(-14deg)', offset: .35}, {transform: 'translateY(0) scale(.9,.8)', offset: .7}, {}], {duration: 520, easing: 'cubic-bezier(.3,.7,.3,1)'});
      wake();
    }});
  }

  // ---------- No cat here ----------
  // reason: what was wrong, when the board shows it. Then your own cat says that.
  function miss(index, lives, reason) {
    streak = 0;
    feedback('miss');
    livesRow?.classList.toggle('last', lives === 1);
    if (calm()) return;
    const cell = cells[index], {x, y, size} = box(cell), scale = size / 44;
    // For a moment the shadow of a cat: it shakes its head and is gone in a puff.
    const file = myCat()?.dataset.cat || catFile?.();
    if (file) {
      const ghost = liveCat(file, 'shade');
      cell.append(ghost);
      ghost.animate([{opacity: 0, transform: 'scale(.2)'}, {opacity: 1, transform: 'scale(1.18)', offset: .25}, {transform: 'scale(1.05) rotate(-13deg)', offset: .42}, {transform: 'scale(1.05) rotate(13deg)', offset: .58}, {transform: 'scale(1.05) rotate(-9deg)', offset: .74}, {opacity: 1, transform: 'scale(1)', offset: .86}, {opacity: 0, transform: 'scale(.3)'}], {duration: 520}).onfinish = () => ghost.remove();
    }
    setTimeout(() => {
      fx.burst('smoke', x, y, 9, {color: ['#ffffff', '#e8dfe4', '#cfc4cc'], speed: 85 * scale, up: 30, g: -40, size: scale * 1.3, life: .6, drag: 2});
      wake();
    }, 430);
    // The fish is eaten: only the bones fall down.
    const fish = livesRow?.children[lives];
    if (fish) {
      const at = box(fish);
      fx.add({kind: 'bone', x: at.x, y: at.y, vx: between(20, 60), vy: -190, g: 820, spin: between(3, 6), turn: .2, size: 1.35, life: 1.4, color: getComputedStyle(fish).color});
      fx.burst('shard', at.x, at.y, 8, {color: ['#f3a63c', '#ffc76a', '#d97f22'], speed: 130, up: 90, g: 620, size: .5, life: .7});
      livesRow.animate([0, -5, 5, -4, 3, 0].map(far => ({transform: `translateX(${far}px)`})), {duration: 360});
    }
    // Everybody gets a fright and hides, first the ones close by. Not the cat that was in the way: that one hops (borden.mjs).
    for (const cat of boardCats()) { const at = box(cat); setTimeout(() => { if (!cat.closest('.hops')) duck(cat, between(1300, 2300)); }, Math.min(320, Math.hypot(at.x - x, at.y - y) * .8)); }
    if (myCat()) duck(myCat(), reason ? 700 : 1900);
    setTimeout(() => { if (!over) mumble(reason || (lives === 1 ? words('last') : another('miss', words('miss'))), reason ? 4200 : undefined); }, reason ? 850 : 1500);
    wake();
  }
  // No fish left: the cats fall asleep.
  function out() {
    over = true;
    visitors?.rest();
    if (calm()) return;
    setTimeout(() => {
      if (!over) return;
      for (const cat of [...boardCats(), myCat()].filter(Boolean)) { mood(cat, 'dozy', 0); stretch(cat); }
      doze();
    }, 1500);
  }
  let dozing;
  function doze() {
    clearTimeout(dozing);
    const asleep = catsIn(game).filter(cat => cat.classList.contains('is-dozy'));
    if (!asleep.length || game.hidden) return;
    const {x, y, size} = box(pick(asleep));
    for (let i = 0; i < 3; i++) fx.add({kind: 'words', text: 'z', x: x + size * .3 + i * 5, y: y - size * .3 - i * 7, vx: 7, vy: -20, sway: 10, size: .6 + i * .16, life: 1.7, age: -i * .32, color: '#6a5865'});
    wake();
    dozing = setTimeout(doze, 1500);
  }

  // ---------- Won ----------
  const winter = () => document.documentElement.dataset.seasonMood === 'kerst';
  const parties = {
    // Two cannons, from the corners below.
    cannons() {
      for (const side of [0, 1]) for (const wait of [0, 430]) setTimeout(() => {
        fx.burst('confetti', side ? innerWidth + 6 : -6, innerHeight * .84, 42, {color: party, speed: innerHeight * 1.6, up: innerHeight * .8, from: side ? -.56 : .56, spread: .62, g: 460, drag: 1.3, sway: 46, size: 1.1, life: 3});
        feedback('puff'); wake();
      }, 120 + wait + side * 100);
    },
    // Rockets from below, each with a tail.
    fireworks({left, top, size}) {
      for (let i = 0; i < 8; i++) {
        const x = left + between(.06, .94) * size, y = top + between(-.12, .72) * size, from = x + between(-60, 60), color = pick(party);
        fx.add({kind: 'spark', x: from, y: innerHeight, age: -i * .21, life: .5, size: 1.1, spin: 12, color: '#fff', trail: mix(color, '#ffffff', .6), fly: part => { const k = 1 - (1 - part) ** 2; return [from + (x - from) * k, innerHeight + (y - innerHeight) * k]; }, end: () => {
          fx.add({kind: 'ring', x, y, reach: 80, wide: 7, color, life: .6});
          fx.burst(pick(['star', 'spark', 'heart']), x, y, 22, {color: [color, '#fff', mix(color, '#ffffff', .5)], speed: 280, up: 20, g: 190, drag: 1.7, size: .74, life: 1.3});
          feedback('puff'); wake();
        }});
      }
    },
    // The clock counts down, and then everything goes off at once.
    midnight({left, top, size}) {
      const x = left + size / 2, y = top + size * .42;
      ['3', '2', '1'].forEach((text, i) => {
        fx.add({kind: 'words', text, x, y, size: 7, grow: .5, life: .42, age: -i * .36, color: '#ffcf3d', edge: '#3b2630'});
        fx.add({kind: 'ring', x, y, reach: size * .34, wide: 10, color: '#ffe08a', life: .5, age: -i * .36});
        setTimeout(() => { if (over) feedback(i < 2 ? 'tick' : 'gong'); }, i * 360);
      });
      setTimeout(() => {
        if (!over || game.hidden) return;
        for (let i = 0; i < 13; i++) {
          const at = left + between(-.08, 1.08) * size, high = top + between(-.18, .62) * size, color = pick(['#ffd34f', '#ff7fa8', '#7fe3d4', '#9ab8ff', '#ffffff', '#c9a2ee']);
          fx.add({kind: 'ring', x: at, y: high, reach: 96, wide: 7, color, life: .7, age: -i * .11});
          setTimeout(() => { if (!over) return; fx.burst(pick(['spark', 'star', 'spark']), at, high, 22, {color: [color, '#fff', mix(color === '#ffffff' ? '#ffe08a' : color, '#ffffff', .5)], speed: 330, up: 10, g: 170, drag: 1.8, size: .8, life: 1.5}); if (i % 2 === 0) feedback('puff'); wake(); }, i * 110);
        }
        fx.pour(2.2, 34, () => ({kind: 'confetti', x: Math.random() * innerWidth, y: -16, vy: between(90, 200), g: 90, sway: 50, spin: 3, size: between(.8, 1.3), life: 3.6, color: pick(['#ffd34f', '#fff3b0', '#e9a93a', '#3f4fa8'])}));
        wake();
      }, 1080);
    },
    // Police tape across the screen, everybody takes a photo, and down comes the stamp.
    closed({left, top, size}) {
      const scene = el('div', 'closed-party'), seal = el('strong', '', globalThis.Language?.t('Zaak gesloten') ?? 'Zaak gesloten'), x = left + size / 2, y = top + size / 2;
      scene.setAttribute('aria-hidden', 'true');
      scene.style.cssText = `--px:${x.toFixed(0)}px;--py:${y.toFixed(0)}px;--ps:${size.toFixed(0)}px`;
      scene.append(el('i'), el('i'), seal);
      game.append(scene);
      setTimeout(() => scene.remove(), 3600);
      for (const wait of [140, 330]) setTimeout(() => { if (over) feedback('flap'); }, wait);
      setTimeout(() => {
        if (!over || game.hidden) return;
        feedback('bang');
        fx.add({kind: 'ring', x, y, reach: size * .6, wide: 12, color: '#c4263a', life: .5});
        fx.burst('confetti', x, y, 46, {color: ['#ffd23e', '#2b2233', '#fffaf0', '#c4263a'], speed: size * 1.5, up: size * .5, g: 420, drag: 1.4, sway: 40, size: 1, life: 2.2});
        wake();
      }, 760);
      this.flashes({left, top, size}, 1);
    },
    // Photographers everywhere.
    flashes({left, top, size}, late = 0) {
      for (let i = 0; i < 9; i++) {
        const x = left + between(-.05, 1.05) * size, y = top + between(-.2, 1.1) * size, age = -late - i * .19 - Math.random() * .08;
        fx.add({kind: 'star', x, y, size: between(3.4, 5.4), grow: .3, spin: .6, life: .2, age, color: '#ffffff'});
        fx.add({kind: 'ring', x, y, reach: size * .16, wide: 10, color: '#fff6d8', life: .34, age});
        setTimeout(() => { if (over && !game.hidden) fx.burst('spark', x, y, 6, {color: ['#fff', '#ffe08a'], speed: 150, up: 20, g: 90, size: .7, life: .6}); }, -age * 1000);
      }
      wake();
    },
    // Three reels stop one after the other on a seven, and then the coins come.
    jackpot({left, top, size}) {
      const y = top + size * .42, wide = size * .3, end = i => .62 + i * .34;
      [0, 1, 2].forEach(i => {
        const x = left + size / 2 + (i - 1) * wide;
        for (let k = 0; k * .08 < end(i) - .04; k++) fx.add({kind: pick(['heart', 'spade', 'diamond', 'club', 'star']), x, y: y - size * .13, vy: size * 2.6, size: size / 105, life: .1, age: -k * .08, color: pick(['#ff6b74', '#ffd34f', '#7fe3d4', '#ff9ad0', '#ffffff'])});
        fx.add({kind: 'words', text: '7', x, y: y + size * .07, size: size / 48, grow: .06, life: 1.7 - i * .2, age: -end(i), color: '#ffcf3d', edge: '#a81f2f'});
        fx.add({kind: 'ring', x, y, reach: wide * .62, wide: 9, color: '#ffe08a', life: .5, age: -end(i)});
        setTimeout(() => { if (over) feedback(i < 2 ? 'tick' : 'gong'); }, end(i) * 1000);
      });
      setTimeout(() => {
        if (!over || game.hidden) return;
        const x = left + size / 2;
        fx.burst('coin', x, y, 46, {speed: size * 1.5, up: size * 1.2, g: 760, spread: 3.4, size: 1.150, life: 1.9, drag: .5});
        fx.pour(2.4, 46, () => ({kind: Math.random() < .8 ? 'coin' : 'spark', x: Math.random() * innerWidth, y: -18, vx: between(-20, 20), vy: between(160, 300), g: 420, spin: between(-4, 4), size: between(.8, 1.5), life: 2.8, color: '#fff3b0'}));
        feedback('puff'); wake();
      }, 1420);
    },
    // Chips and the four suits, thrown in from both sides.
    cards() {
      fx.pour(1.9, 40, () => { const side = Math.random() < .5 ? -1 : 1, suit = pick(['heart', 'diamond', 'spade', 'club', 'chip', 'chip']); return {kind: suit, x: innerWidth / 2 + side * innerWidth * .58, y: between(.1, .8) * innerHeight, vx: -side * between(160, 400), vy: -between(120, 330), g: 420, spin: between(-5, 5), size: between(1, 1.9), life: 3, color: suit === 'chip' ? pick(['#d8303a', '#13754f', '#f0b93c', '#3f6fc0']) : suit === 'spade' || suit === 'club' ? night ? '#fff' : '#3b2630' : '#e2404c'}; });
    },
    fishRain() {
      fx.pour(1.7, 38, () => ({kind: Math.random() < .72 ? 'fish' : 'star', x: Math.random() * innerWidth, y: -22, vx: between(-30, 30), vy: between(120, 260), g: 300, turn: between(-2.6, -.6), spin: between(-3, 3), size: between(.75, 1.35), life: 3, color: pick(['#f3a63c', '#ffc76a', '#7cc6f0', '#ff9f5a'])}));
    },
    balloons() {
      fx.pour(1.5, 15, () => ({kind: 'balloon', x: Math.random() * innerWidth, y: innerHeight + 26, vy: between(-330, -210), sway: 34, size: between(1.3, 2.1), life: 4.6, turn: between(-.12, .12), color: pick(party)}));
      fx.pour(1.6, 14, () => ({kind: 'heart', x: Math.random() * innerWidth, y: innerHeight + 14, vy: between(-280, -170), sway: 40, size: between(.5, .9), life: 4, color: pick(['#ff7d92', '#ffb0bf'])}));
    },
    // A gust of wind with snow, or with petals and leaves.
    flurry() {
      const cold = winter();
      fx.pour(2, 56, () => ({kind: cold ? 'flake' : pick(['petal', 'leaf', 'petal']), x: -30, y: between(-.15, .85) * innerHeight, vx: between(240, 430), vy: between(20, 100), sway: 60, spin: between(-4, 4), size: between(.8, 1.7), life: 3, color: cold ? pick(['#ffffff', '#9bd0ec', '#5fa9d3']) : pick(['#ff9db0', '#ffd05a', '#8fce8a', '#ffc1cd'])}));
    },
    // Paw prints all over the screen, as if a whole group of cats runs across it.
    paws() {
      for (let i = 0; i < 9; i++) {
        const side = i % 2 ? 1 : -1, turn = -side * between(.7, 1.45), color = party[i % party.length], stride = 38, x = side < 0 ? -10 : innerWidth + 10, y = between(.3, 1.05) * innerHeight;
        const steps = Math.ceil((innerWidth + 40) / (Math.abs(Math.sin(turn)) * stride));
        for (let k = 0; k < steps; k++) fx.add({kind: 'paw', x: x + Math.sin(turn) * stride * k + Math.cos(turn) * (k % 2 ? 9 : -9), y: y - Math.cos(turn) * stride * k + Math.sin(turn) * (k % 2 ? 9 : -9), turn, size: 1.45, life: 1.1, age: -i * .16 - k * .075, color});
        setTimeout(() => { if (over) feedback('head', i * 2); }, i * 160);
      }
    },
    // At night: a swarm out of the dark, ghosts that float up, and falling stars.
    bats() {
      fx.pour(1.5, 34, () => { const side = Math.random() < .5 ? -1 : 1; return {kind: 'bat', x: innerWidth / 2 + side * innerWidth * .62, y: between(.25, 1) * innerHeight, vx: -side * between(150, 380), vy: -between(90, 260), sway: 90, spin: between(-.6, .6), size: between(.9, 1.9), life: 3.2, color: pick(['#a797f5', '#7d6bd6', '#d9d0ff', '#f7d774'])}; });
      fx.pour(1.8, 14, () => ({kind: 'star', x: Math.random() * innerWidth, y: -16, vy: between(120, 240), g: 160, spin: 3, size: between(.6, 1), life: 3, color: '#f7d774'}));
    },
    ghosts() {
      fx.pour(1.7, 13, () => ({kind: 'ghost', x: Math.random() * innerWidth, y: innerHeight + 24, vy: -between(190, 330), sway: 52, turn: between(-.2, .2), size: between(1.3, 2.5), life: 4.6, alpha: .9, color: pick(['#ffffff', '#e6deff', '#ffd9e6'])}));
      fx.pour(2.2, 18, () => ({kind: 'spark', x: Math.random() * innerWidth, y: Math.random() * innerHeight, spin: 2, size: between(.5, 1), life: .9, color: pick(['#f7d774', '#ffffff'])}));
    },
    stars() {
      fx.pour(1.9, 40, () => ({kind: pick(['star', 'star', 'spark']), x: between(-.25, 1) * innerWidth, y: -18, vx: between(90, 190), vy: between(200, 380), g: 180, spin: between(-5, 5), size: between(.7, 1.7), life: 3, color: pick(['#f7d774', '#ffe9a8', '#ffffff', '#c4b8ff'])}));
    },
    // In the Christmas week it rains presents.
    gifts() {
      fx.pour(1.8, 19, () => ({kind: 'gift', x: Math.random() * innerWidth, y: -26, vx: between(-24, 24), vy: between(110, 230), g: 250, sway: 26, turn: between(-.5, .5), spin: between(-2.4, 2.4), size: between(1, 1.75), life: 3.4, color: pick(['#d8404a', '#3aa866', '#4f8fd6', '#f0b43c', '#a873d8']), ribbon: pick(['#ffffff', '#ffe08a'])}));
      fx.pour(2, 16, () => ({kind: 'spark', x: Math.random() * innerWidth, y: Math.random() * innerHeight * .8, g: 40, spin: 2, size: between(.5, 1), life: .8, color: pick(['#ffe08a', '#ffffff'])}));
    }
  };
  const byDay = ['cannons', 'fireworks', 'fishRain', 'balloons', 'flurry', 'paws'], byNight = ['fireworks', 'paws', 'bats', 'bats', 'ghosts', 'ghosts', 'stars'];
  function win(index) {
    over = true;
    visitors?.rest();
    mine?.remove();
    if (calm()) return;
    // A party in the dark is no party.
    for (const torch of board.querySelectorAll('.torch')) torch.remove();
    wake();
    // Measured once: asking every square where it is, in between moving them, makes a phone stutter.
    const all = box(board), size = all.size / level.n, spot = i => { const at = place(i); return {x: all.left + (at % level.n + .5) * size, y: all.top + (Math.floor(at / level.n) + .5) * size}; }, from = spot(index);
    // The crosses jump off the board.
    cells.forEach((cell, i) => {
      if (!cell.querySelector('.cross')) return;
      const at = spot(i);
      fx.add({kind: 'cross', x: at.x, y: at.y, vx: (at.x - from.x) * 1.1 + between(-60, 60), vy: -between(190, 430), g: 1000, spin: between(-9, 9), size: size * .021, life: 1.5, color: night ? '#d6ccff' : '#4b3934', alpha: .6, age: -Math.hypot(at.x - from.x, at.y - from.y) / 1500});
    });
    // A wave runs through the beds, then the cats start to dance.
    cells.forEach((cell, i) => { const at = spot(i); cell.animate([{transform: 'none'}, {transform: 'scale(.84)', offset: .3}, {transform: 'scale(1.07)', offset: .65}, {transform: 'none'}], {duration: 420, delay: Math.hypot(at.x - from.x, at.y - from.y) * .85}); });
    boardCats().forEach((cat, i) => {
      mood(cat, 'glad', 5200);
      const lean = i % 2 ? 1 : -1;
      setTimeout(() => cat.firstElementChild.animate([{transform: 'none'}, {transform: `translateY(-15%) rotate(${lean * 9}deg)`}, {transform: 'scale(1.09,.88)'}, {transform: `translateY(-15%) rotate(${lean * -9}deg)`}, {transform: 'scale(1.09,.88)'}, {transform: 'none'}], {duration: 860, iterations: 5, easing: 'ease-in-out'}), 420 + i * 55);
    });
    if (myCat()) mood(myCat(), 'glad', 5200);
    if (guests) parties[{middernachtfeest: 'midnight', jackpotfeest: 'jackpot', zaakgesloten: 'closed'}[extraFor('party')] || another('party', night ? byNight : winter() ? [...byDay, 'gifts'] : document.documentElement.dataset.seasonMood === 'oudjaar' ? [...byDay, 'fireworks', 'cannons'] : document.documentElement.dataset.seasonMood === 'casino' ? [...byDay, 'jackpot', 'cards', 'cards'] : document.documentElement.dataset.seasonMood === 'moord' ? [...byDay, 'flashes', 'flashes', 'bats', 'closed'] : byDay)]({left: all.left, top: all.top, size: all.size});
    wake();
  }
  // Big words that jump in letter by letter.
  function letters(node, text) {
    const words = inWords(text);
    if (calm()) { node.textContent = words; return; }
    const line = el('span', 'letters');
    line.translate = false;
    line.setAttribute('aria-hidden', 'true');
    let i = 0;
    // A word stays together on one line.
    line.append(...words.split(' ').flatMap((word, k) => { const part = el('span', 'letters-word'); part.append(...[...word].map(letter => { const one = el('i', '', letter); one.style.setProperty('--i', i++); return one; })); return k ? [' ', part] : [part]; }));
    node.replaceChildren(el('span', 'sr-only', words), line);
  }

  // ---------- Your cat behind the board ----------
  boardCat?.addEventListener('pointerdown', event => {
    const cat = myCat();
    if (!cat || !event.target.closest('.cat-live')) return;
    const {x, y} = box(cat);
    feedback('cat', Math.floor(Math.random() * 5));
    if (calm()) return;
    const act = another('pet', ['hop', 'hide', 'shake', 'hop']);
    if (act === 'hide') duck(cat, 1500); else if (act === 'shake') shake(cat); else hop(cat, 14);
    if (act !== 'hide') { mood(cat, 'glad', 1200); fx.burst('heart', x, y - 20, 6, {color: ['#ff7d92', '#ffb0bf'], speed: 90, up: 90, g: -30, size: .6, life: 1}); wake(); }
    if (Math.random() < .5) setTimeout(() => mumble(another('petting', lines.pet), 1300), act === 'hide' ? 1300 : 120);
    visitors?.touched();
  });

  const visitors = !guests || !visits ? null : createVisitors({night, game, board, fx, wake, box, feedback, mumble, boardCats, myCat, thinking: () => another('think', words('think')), asleep: doze, playing: () => !over && visits() && !game.hidden && !document.hidden && !calm() && !document.querySelector('dialog[open]')});
  return {
    plan, leave, arrange, open, cross, press, wipe, changed, hit, miss, out, win, letters, comet,
    // flawless: no fish was lost.
    praise: flawless => another('won', flawless ? [...lines.won, lines.flawless] : lines.won),
    visit: visitors?.call, mumble, talks,
    // Back to the menu: everything that still flies is gone.
    close() { over = true; visitors?.rest(); clearTimeout(dozing); fx.clear(); wake(); saying?.remove(); mine?.remove(); }
  };
}
