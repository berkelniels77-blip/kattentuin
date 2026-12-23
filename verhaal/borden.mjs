// What the special rules of chapter 3, 4 and 5 look like on a board: signposts, mice, wires and constellations, fog, holes,
// water and lamps, and the little lesson the first time you meet one. What they mean is in regels.mjs, and which board has
// which rule in puzzels3.mjs; verhaal.mjs plays with it.
import {clear, ray, ring} from './regels.mjs';
import {calm} from '../spellen/kit.mjs';

const ink = '#3b2630', el = (tag, className) => { const node = document.createElement(tag); if (className) node.className = className; return node; };
// ---------- What lies on a square from the start ----------
export const art = {
  // way: 0 is up, and then with the clock.
  wijzer: way => `<svg viewBox="0 0 48 48"><g transform="rotate(${way * 45} 24 24)"><path d="M24 3 41 21h-9.5v23h-15V21H7Z" fill="#c98f5c" stroke="${ink}" stroke-width="2.8" stroke-linejoin="round"/><path d="M21 25v14m6-12v9" stroke="#8f6038" stroke-width="2.2" stroke-linecap="round"/><circle cx="24" cy="15" r="2.2" fill="#6b4630"/></g></svg>`,
  muis: far => `<svg viewBox="0 0 48 48"><g stroke="${ink}" stroke-width="2.4" stroke-linejoin="round"><circle cx="12.5" cy="12" r="8" fill="#aab1c1"/><circle cx="35.5" cy="12" r="8" fill="#aab1c1"/><path d="M24 7q15 0 15 15T24 36 9 22 24 7Z" fill="#c9cfdb"/></g><circle cx="12.5" cy="12" r="4" fill="#efb7c4"/><circle cx="35.5" cy="12" r="4" fill="#efb7c4"/><circle cx="18" cy="17" r="2.3" fill="${ink}"/><circle cx="30" cy="17" r="2.3" fill="${ink}"/><path d="M21.8 20.5h4.4L24 23Z" fill="#d9738f"/><rect x="9" y="24.5" width="30" height="21.5" rx="6.5" fill="#fff" stroke="${ink}" stroke-width="2.6"/><text x="24" y="42.5" text-anchor="middle" font-size="21" font-weight="800" fill="${ink}">${far}</text></svg>`,
  schroei: () => `<svg viewBox="0 0 48 48"><path d="m24 4 3.5 10L37 8l-3 11 11 1.5-9.5 6.5 7.5 9.5-11.5-2L30.5 45 24 36.5 17.5 45 16.5 34.5 5 36.5 12.5 27 3 20.5 14 19 11 8l9.5 6Z" fill="#241c38" opacity=".88"/><path d="m24 15 2.5 6 6-1.5-4 5 4 4.5-6-.5L24 34l-2.5-5.5-6 .5 4-4.5-4-5 6 1.5Z" fill="#ffb347"/><circle cx="24" cy="24.5" r="3" fill="#fff0b8"/></svg>`
};
// Which rules a board has, in the order in which they are told.
export const kindsOf = puzzle => [
  puzzle.gaten && 'gaten', puzzle.dubbel && 'dubbel', puzzle.grijs && 'grijs', puzzle.mist && 'mist', puzzle.spiegel && 'spiegel', puzzle.wijzers && 'wijzers',
  puzzle.muizen && (puzzle.leugen === undefined ? 'muizen' : 'leugens'), puzzle.draden && 'draden', puzzle.beelden && 'beelden', puzzle.lampen && 'lampen'
].filter(Boolean);

// ---------- Squares ----------
// Beds next to each other get another shade of grey, so you can still tell them apart.
const greys = ['#8d92a3', '#b3b7c3', '#747a8e', '#9ea3b2', '#c4c8d1'];
export function shades(regions, n) {
  const beds = [...new Set(regions)].filter(bed => bed !== '.'), near = Object.fromEntries(beds.map(bed => [bed, new Set()])), shade = {};
  regions.forEach((bed, i) => { for (const other of [i % n < n - 1 ? regions[i + 1] : bed, regions[i + n] ?? bed]) if (bed !== '.' && other !== '.' && other !== bed) { near[bed].add(other); near[other].add(bed); } });
  for (const bed of beds.sort((a, b) => near[b].size - near[a].size)) shade[bed] = greys.find((_, k) => ![...near[bed]].some(other => shade[other] === greys[k])) || greys[0];
  return shade;
}
// The colour and the borders of every square. faces: what you see there: a bed, '~' for fog, '.' for no square at all.
export function dress(cells, faces, wide, tile) {
  const high = cells.length / wide;
  cells.forEach((cell, i) => {
    const row = Math.floor(i / wide), col = i % wide, face = faces[i];
    cell.classList.toggle('hole', face === '.');
    cell.classList.toggle('fogged', face === '~');
    if (face !== '.' && face !== '~') cell.style.setProperty('--tile', tile(face, i)); else if (face === '~') cell.style.setProperty('--tile', 'var(--fog)');
    for (const [side, other, edge] of [['t', i - wide, !row], ['r', i + 1, col === wide - 1], ['b', i + wide, row === high - 1], ['l', i - 1, !col]]) {
      const end = edge || faces[other] === '.';
      cell.classList.toggle('e' + side, end);
      cell.classList.toggle('r' + side, !end && faces[other] !== face);
    }
  });
}
// What you see on every square, with these cats found. haze: fog that a boss made, over everything but the cats.
export function facesOf(puzzle, cats, haze) {
  if (!puzzle.mist && !haze) return puzzle.regions;
  const sight = clear({mist: puzzle.mist || [], n: puzzle.n}, cats);
  return puzzle.regions.map((bed, i) => bed === '.' || sight.has(i) ? bed : '~');
}

// ---------- Wires and constellations ----------
const lights = ['#fff3b0', '#ffffff', '#b9e4ff', '#ffc9e2', '#cdf7c4', '#ffd2a8'];
const star = (x, y, r) => { let path = ''; for (let i = 0; i < 10; i++) { const turn = Math.PI * i / 5 - Math.PI / 2, far = i % 2 ? r * .46 : r; path += (i ? 'L' : 'M') + (x + Math.cos(turn) * far).toFixed(3) + ' ' + (y + Math.sin(turn) * far).toFixed(3); } return path + 'Z'; };
export function drawLines(board, puzzle, wide = puzzle.n, high = puzzle.n) {
  for (const old of board.querySelectorAll('.lines')) old.remove();
  if (!puzzle.draden && !puzzle.beelden) return;
  const spot = i => [i % wide + .5, Math.floor(i / wide) + .5], under = [], over = [];
  for (const wire of puzzle.draden || []) {
    const points = wire.map(spot), path = 'M' + points.map(point => point.join(' ')).join('L');
    // The bulbs hang at both ends, away from the next square, so a cat does not sit in front of them.
    const ends = [[points[0], points[1]], [points.at(-1), points.at(-2)]].map(([[x, y], [a, b]]) => { const far = Math.hypot(x - a, y - b) || 1; return [x + (x - a) / far * .3, y + (y - b) / far * .3, x, y]; });
    under.push(`<g class="clue wire" data-line="${under.length}"><path class="wire-dark" d="${path}"/><path class="wire-light" d="${path}"/>${ends.map(([x, y, a, b]) => `<path class="wire-dark" d="M${a} ${b}L${x} ${y}"/><circle class="bulb-glow" cx="${x}" cy="${y}" r=".24"/><circle class="bulb" cx="${x}" cy="${y}" r=".125"/>`).join('')}</g>`);
    over.push('');
  }
  for (const [count, stars] of puzzle.beelden || []) {
    const points = stars.map(spot), path = 'M' + points.map(point => point.join(' ')).join('L'), color = lights[under.length % lights.length], [x, y] = points[0];
    under.push(`<g class="clue sign" data-line="${under.length}"><path class="sign-dark" d="${path}"/><path class="sign-light" stroke="${color}" d="${path}"/>${points.map(([a, b]) => `<path class="sign-star" fill="${color}" d="${star(a, b, .2)}"/>`).join('')}</g>`);
    over.push(`<g class="clue sign" data-line="${under.length - 1}"><circle class="sign-tag" fill="${color}" cx="${x - .29}" cy="${y - .29}" r=".205"/><text class="sign-count" x="${x - .29}" y="${y - .175}">${count}</text></g>`);
  }
  board.insertAdjacentHTML('beforeend', `<svg class="lines clue-lines" viewBox="0 0 ${wide} ${high}" aria-hidden="true">${under.join('')}</svg><svg class="lines clue-tags" viewBox="0 0 ${wide} ${high}" aria-hidden="true">${over.join('')}</svg>`);
}
// A wire or constellation that has its cats goes out.
export function dimLines(board, puzzle, marks) {
  const all = [...(puzzle.draden || []).map(cells => [1, cells]), ...puzzle.beelden || []];
  all.forEach(([count, cells], k) => { const full = cells.filter(i => marks[i] === 1).length === count && (count > 0 || cells.every(i => marks[i])); for (const line of board.querySelectorAll(`.lines [data-line="${k}"]`)) line.classList.toggle('full', full); });
}
// The squares that a signpost or a mouse is about light up one after the other.
export function pointOut(cells, puzzle, i) {
  const post = puzzle.wijzers?.find(([at]) => at === i), mouse = puzzle.muizen?.find(([at]) => at === i);
  const list = post ? ray(i, post[1], puzzle.n) : mouse ? ring(i, mouse[1], puzzle.n) : [];
  list.filter(at => puzzle.regions[at] !== '.').forEach((at, k) => {
    const light = el('i', 'lit');
    cells[at].append(light);
    light.animate([{opacity: 0, transform: 'scale(.6)'}, {opacity: .95, transform: 'none', offset: .2}, {opacity: .95, offset: .65}, {opacity: 0}], {duration: calm() ? 1600 : 1250, delay: calm() ? 0 : post ? k * 55 : (k % 4) * 30, fill: 'both'}).onfinish = () => light.remove();
  });
  return list.length > 0;
}
// The lower half is the water in which you see the upper half.
export const water = () => { const node = el('div', 'water'); node.innerHTML = '<svg viewBox="0 0 200 10" preserveAspectRatio="none"><path d="M0 6q12.5-7 25 0t25 0 25 0 25 0 25 0 25 0 25 0 25 0V10H0Z"/></svg><i></i><i></i><i></i>'; return node; };

// ---------- The lesson ----------
// A little board that shows what is new. a, b, c…: beds; cat, twin (a cat in the water), cross and piece: on which squares.
const lessons = {
  grijs: {wide: 5, faces: 'aabbbaabbcccccc', grey: 'bc', cat: [6]},
  wijzers: {wide: 5, faces: 'aaaaabbbbbccccc', piece: {5: art.wijzer(2)}, cat: [8], lit: [6, 7, 8, 9]},
  spiegel: {wide: 5, high: 4, faces: 'aaabbaabbbcccddccddd', cat: [1], twin: [18], water: true},
  mist: {wide: 5, faces: '~aab~~abb~~acc~', cat: [7]},
  muizen: {wide: 5, faces: 'aabbbaaabbccccc', piece: {5: art.muis(2)}, cat: [7], lit: [2, 7, 12]},
  draden: {wide: 5, faces: 'aaabbaacbbccccc', wires: [[0, 6, 7, 13]], cat: [7]},
  leugens: {wide: 5, faces: 'aabbbaaabbccccc', piece: {0: art.muis(2), 9: art.muis(4), 14: art.muis(2)}, cat: [7], liar: 9},
  lampen: {wide: 5, faces: 'aabbbaabbbccccc', cat: [7], cross: [1, 2, 3, 5, 6, 8, 9, 11, 12, 13, 4], lamps: true},
  gaten: {wide: 5, faces: '.aab.aabbb.cc..', cat: [2]},
  dubbel: {wide: 5, faces: 'aaaaabbbbbbbccc', cat: [1, 3], piece: {13: art.schroei()}},
  beelden: {wide: 5, faces: 'aabbbaaabbccccc', signs: [[2, [5, 1, 7, 13, 9]]], cat: [5, 7]}
};
// cat(twin): gives a new picture of your cat. tiles: the colours of the beds.
export function lesson(kind, {cat, cross, tiles}) {
  const {wide, high = 3, faces, grey = '', cat: cats, twin = [], cross: crosses = [], piece = {}, lit = [], wires, signs, lamps, liar, water: wet} = lessons[kind];
  const board = el('div', 'board mini' + (lamps ? ' lamps' : '')), cells = [...faces].map(() => el('div', 'cell'));
  board.setAttribute('aria-hidden', 'true');
  board.style.setProperty('--wide', wide);
  board.style.setProperty('--high', high);
  board.append(...cells);
  dress(cells, [...faces], wide, bed => grey.includes(bed) ? greys[bed === 'b' ? 1 : 2] : tiles[bed.charCodeAt(0) - 97]);
  for (const i of [...cats, ...twin]) { const picture = cat(twin.includes(i)); cells[i].append(picture); picture.classList.add('comes'); }
  for (const i of crosses) { cells[i].dataset.mark = 2; const mark = cross(); mark.classList.add('comes', 'later'); cells[i].append(mark); cells[i].classList.add('goes-out'); }
  for (const [i, drawing] of Object.entries(piece)) { const holder = el('i', 'mini-piece'); holder.innerHTML = drawing; if (Number(i) === liar) holder.classList.add('liar'); cells[i].append(holder); }
  for (const i of lit) cells[i].append(el('i', 'lit stays'));
  drawLines(board, {draden: wires, beelden: signs}, wide, high);
  if (wet) board.append(water());
  return board;
}
export const lessonKinds = Object.keys(lessons);
