// What the special rules look like on a board: signposts, mice, wires and constellations, fog, holes, water and lamps, and the
// little lesson the first time you meet one. What they mean is in regels.mjs, the words are in uitleg.mjs. The story
// (verhaal.mjs) and the levels of the main game (../level-ui.mjs) both play with it.
import {beside, clear, eight, knights, ray, ring, slants} from './regels.mjs';
import {calm} from '../cat-life.mjs';

const ink = '#3b2630', el = (tag, className) => { const node = document.createElement(tag); if (className) node.className = className; return node; };
// ---------- What lies on a square from the start ----------
export const art = {
  // way: 0 is up, and then with the clock.
  wijzer: way => `<svg viewBox="0 0 48 48"><g transform="rotate(${way * 45} 24 24)"><path d="M24 3 41 21h-9.5v23h-15V21H7Z" fill="#c98f5c" stroke="${ink}" stroke-width="2.8" stroke-linejoin="round"/><path d="M21 25v14m6-12v9" stroke="#8f6038" stroke-width="2.2" stroke-linecap="round"/><circle cx="24" cy="15" r="2.2" fill="#6b4630"/></g></svg>`,
  muis: far => `<svg viewBox="0 0 48 48"><g stroke="${ink}" stroke-width="2.4" stroke-linejoin="round"><circle cx="12.5" cy="12" r="8" fill="#aab1c1"/><circle cx="35.5" cy="12" r="8" fill="#aab1c1"/><path d="M24 7q15 0 15 15T24 36 9 22 24 7Z" fill="#c9cfdb"/></g><circle cx="12.5" cy="12" r="4" fill="#efb7c4"/><circle cx="35.5" cy="12" r="4" fill="#efb7c4"/><circle cx="18" cy="17" r="2.3" fill="${ink}"/><circle cx="30" cy="17" r="2.3" fill="${ink}"/><path d="M21.8 20.5h4.4L24 23Z" fill="#d9738f"/><rect x="9" y="24.5" width="30" height="21.5" rx="6.5" fill="#fff" stroke="${ink}" stroke-width="2.6"/><text x="24" y="42.5" text-anchor="middle" font-size="21" font-weight="800" fill="${ink}">${far}</text></svg>`,
  cactus: () => `<svg viewBox="0 0 48 48"><g stroke="${ink}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"><path d="M18 24h-3.500q-5 0-5-5v-3q0-2.700 2.700-2.700t2.700 2.700v2q0 .9.9.9H18Zm12-3h3.500q5 0 5-5v-2q0-2.700-2.700-2.700t-2.700 2.700v1q0 .9-.9.9H30Z" fill="#62a852"/><path d="M17 32V13q0-7 7-7t7 7v19Z" fill="#7cc067"/><path d="M12 32h24l-2.800 11.500H14.800Z" fill="#cf7650"/><path d="M10 29.500h28v5H10Z" fill="#e39168"/></g><path d="M22 13v3m4 4v3m-4 2v2" stroke="#4d8a40" stroke-width="2.200" stroke-linecap="round"/><circle cx="26" cy="6.500" r="3.700" fill="#ff8fb3" stroke="${ink}" stroke-width="2"/></svg>`,
  steen: eyes => `<svg viewBox="0 0 48 48"><path d="M13 7h24q5 0 5 5v24q0 7-7 7H13q-7 0-7-7V14q0-7 7-7Z" fill="#d9cfd8" stroke="${ink}" stroke-width="2.600"/><rect x="6" y="6" width="33" height="33" rx="7.500" fill="#fff" stroke="${ink}" stroke-width="2.600"/><g fill="#c2394c">${{1: [[22.5, 22.5]], 2: [[14.5, 30.5], [30.5, 14.5]], 3: [[13.5, 31.5], [22.5, 22.5], [31.5, 13.5]], 4: [[14.5, 14.5], [30.5, 14.5], [14.5, 30.5], [30.5, 30.5]]}[eyes].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${eyes === 1 ? 5 : 4}"/>`).join('')}</g></svg>`,
  paard: count => `<svg viewBox="0 0 48 48"><path d="M14 34Q12.500 27 19.500 20.500L13 23.500Q7 23 8.500 17L18.500 8 19 2.500 25.500 6.500Q39 10.500 36.500 34Z" fill="#f3dcb2" stroke="${ink}" stroke-width="2.600" stroke-linejoin="round"/><path d="M27.500 8.500Q35 14 33.500 24" fill="none" stroke="#b98452" stroke-width="3.200" stroke-linecap="round"/><circle cx="19.500" cy="13.500" r="2.200" fill="${ink}"/><rect x="9" y="24.500" width="30" height="21.500" rx="6.500" fill="#fff" stroke="${ink}" stroke-width="2.600"/><text x="24" y="42.500" text-anchor="middle" font-size="21" font-weight="800" fill="${ink}">${count}</text></svg>`,
  // Its rays point the four slanted ways.
  zon: count => `<svg viewBox="0 0 48 48"><path d="M3.500 3.500 21.500 11.500 11.500 21.500ZM44.500 3.500 26.500 11.500 36.500 21.500ZM44.500 44.500 26.500 36.500 36.500 26.500ZM3.500 44.500 21.500 36.500 11.500 26.500Z" fill="#f39a3d" stroke="${ink}" stroke-width="2.600" stroke-linejoin="round"/><circle cx="24" cy="24" r="13.500" fill="#ffe27a" stroke="${ink}" stroke-width="2.600"/><text x="24" y="31.500" text-anchor="middle" font-size="21" font-weight="800" fill="${ink}">${count}</text></svg>`,
  kom: () => `<svg viewBox="0 0 48 48"><path d="M13 9h22q10 7 10 18T35 44H13Q3 38 3 27T13 9Z" fill="#e6f6fd"/><path d="M4.500 21q5-3 9.700 0t9.800 0 9.800 0 9.700 0q2.500 15-8.500 23H13Q2 36 4.500 21Z" fill="#8ccff0"/><path d="M13 9h22q10 7 10 18T35 44H13Q3 38 3 27T13 9Z" fill="none" stroke="${ink}" stroke-width="2.600"/><path d="M11 9h26" stroke="${ink}" stroke-width="5" stroke-linecap="round"/><path d="M12.500 9h23" stroke="#fff" stroke-width="1.800" stroke-linecap="round"/><path d="M13 32q6-8 15-3l6.500-4.500q-1.500 7 0 13L28 34q-9 5-15-2Z" fill="#f79a3a" stroke="${ink}" stroke-width="2.200" stroke-linejoin="round"/><circle cx="18" cy="30.500" r="1.600" fill="${ink}"/><circle cx="12" cy="24" r="1.500" fill="#fff"/><circle cx="15" cy="20" r="1" fill="#fff"/></svg>`,
  slaper: () => `<svg viewBox="0 0 48 48"><g class="breath"><path d="M5 35q0-17 20-17 18 0 18 15 0 9-9 9H13q-8 0-8-7Z" fill="#f1e2cc" stroke="${ink}" stroke-width="2.600"/><path d="M30 19q-2 4-1 7m6-5q-2 4 0 7" fill="none" stroke="#d1b48d" stroke-width="2.400" stroke-linecap="round"/></g><path d="M42 33q2 9-9 9H20q-4 0-4-3t4-3h13q4 0 4-3" fill="#f1e2cc" stroke="${ink}" stroke-width="2.600" stroke-linejoin="round" stroke-linecap="round"/><path d="m5.500 29-.8-9q-.2-2.400 2-1.300l5 2.600q3.300-.9 6.600 0l5-2.600q2.200-1.100 2 1.300l-.8 9q0 10-9.500 10T5.500 29Z" fill="#fff3df" stroke="${ink}" stroke-width="2.600" stroke-linejoin="round"/><path d="M8.500 29.500q2 2 4 0m5 0q2 2 4 0" fill="none" stroke="${ink}" stroke-width="2" stroke-linecap="round"/><path d="M13.700 32.200h2.600L15 33.700Z" fill="#d9738f"/><path class="zzz" d="M33 5h7l-7 7h7" fill="none" stroke="${ink}" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  schroei: () => `<svg viewBox="0 0 48 48"><path d="m24 4 3.5 10L37 8l-3 11 11 1.5-9.5 6.5 7.5 9.5-11.5-2L30.5 45 24 36.5 17.5 45 16.5 34.5 5 36.5 12.5 27 3 20.5 14 19 11 8l9.5 6Z" fill="#241c38" opacity=".88"/><path d="m24 15 2.5 6 6-1.5-4 5 4 4.5-6-.5L24 34l-2.5-5.5-6 .5 4-4.5-4-5 6 1.5Z" fill="#ffb347"/><circle cx="24" cy="24.5" r="3" fill="#fff0b8"/></svg>`
};
// Which rules a board has, in the order in which they are told.
export const kindsOf = puzzle => [
  puzzle.gaten && 'gaten', puzzle.dubbel && 'dubbel', puzzle.grijs && 'grijs', puzzle.mist && 'mist', puzzle.spiegel && 'spiegel', puzzle.wijzers && 'wijzers',
  puzzle.muizen && (puzzle.leugen === undefined ? 'muizen' : 'leugens'), puzzle.draden && 'draden', puzzle.beelden && 'beelden',
  ...['ruzie', 'leeg', 'stukken', 'rondom', 'cactus', 'stenen', 'kommen', 'paarden', 'zonnen', 'hekken', 'slapers', 'lampen', 'molen'].filter(kind => puzzle[kind])
].filter(Boolean);
// What lies on a square, as [square, kind, drawing].
export const things = puzzle => [
  ...(puzzle.wijzers || []).map(([i, way]) => [i, 'wijzer', art.wijzer(way)]), ...(puzzle.muizen || []).map(([i, far]) => [i, 'muis', art.muis(far)]), ...(puzzle.cactus || []).map(i => [i, 'cactus', art.cactus()]),
  ...(puzzle.stenen || []).map(([i, eyes]) => [i, 'steen', art.steen(eyes)]), ...(puzzle.kommen || []).map(i => [i, 'kom', art.kom()]), ...(puzzle.paarden || []).map(([i, count]) => [i, 'paard', art.paard(count)]), ...(puzzle.zonnen || []).map(([i, count]) => [i, 'zon', art.zon(count)]), ...(puzzle.slapers || []).map(i => [i, 'slaper', art.slaper()])
];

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
  globalThis.inkBoard?.(cells); // Only on Samsung Internet (inkt.mjs).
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
  if (!puzzle.draden && !puzzle.beelden && !puzzle.hekken && !puzzle.stukken && !puzzle.rondom) return;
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
  for (const [count, cells] of puzzle.hekken || []) {
    const spots = cells.map(spot), left = Math.min(...spots.map(([x]) => x)) - .4, top = Math.min(...spots.map(([, y]) => y)) - .4, wide = Math.max(...spots.map(([x]) => x)) + .4 - left, tall = Math.max(...spots.map(([, y]) => y)) + .4 - top;
    // A rail all the way round, with an upright picket every half square.
    const pickets = (long, place) => Array.from({length: Math.round(long * 2)}, (_, i) => place((i + .5) * long / Math.round(long * 2))), rail = name => `<rect class="${name}" x="${left}" y="${top}" width="${wide}" height="${tall}" rx=".12"/>`;
    const posts = [...pickets(wide, x => [left + x, top]), ...pickets(tall, y => [left, top + y]), ...pickets(tall, y => [left + wide, top + y]), ...pickets(wide, x => [left + x, top + tall])];
    under.push(`<g class="clue fence" data-line="${under.length}">${rail('fence-dark')}${rail('fence-wood')}<path class="fence-posts" d="${posts.map(([x, y]) => `M${(x - .065).toFixed(3)} ${(y + .14).toFixed(3)}v-.23l.065-.075.065.075v.23Z`).join('')}"/></g>`);
    over.push(`<g class="clue fence" data-line="${under.length - 1}"><circle class="fence-tag" cx="${left + .04}" cy="${top + .04}" r=".235"/><text class="sign-count" x="${left + .04}" y="${top + .155}">${count}</text></g>`);
  }
  // Two pieces of one colour: a dotted line from the one to the other, along the shortest way.
  for (const [a, b] of puzzle.stukken ? pairsOf(puzzle) : []) {
    const [x, y] = spot(a), [u, v] = spot(b), far = Math.hypot(u - x, v - y), bend = far * .16, path = `M${x} ${y}Q${(x + u) / 2 + (v - y) / far * bend} ${(y + v) / 2 - (u - x) / far * bend} ${u} ${v}`;
    under.push(`<g class="clue tie"><path class="tie-dark" d="${path}"/><path class="tie-light" d="${path}"/><circle cx="${x}" cy="${y}" r=".13"/><circle cx="${u}" cy="${v}" r=".13"/></g>`);
  }
  // The edges go on: arrows on every side.
  if (puzzle.rondom) {
    const along = long => [.2, .8].map(part => long * part), sides = [...along(wide).flatMap(x => [`M${x - .16} -.1l.16-.15.16.15`, `M${x - .16} ${high + .1}l.16.15.16-.15`]), ...along(high).flatMap(y => [`M-.1 ${y - .16}l-.15.16.15.16`, `M${wide + .1} ${y - .16}l.15.16-.15.16`])];
    under.push(`<g class="edges"><path d="${sides.join('')}"/></g>`);
  }
  board.insertAdjacentHTML('beforeend', `<svg class="lines clue-lines" viewBox="0 0 ${wide} ${high}" aria-hidden="true">${under.join('')}</svg><svg class="lines clue-tags" viewBox="0 0 ${wide} ${high}" aria-hidden="true">${over.join('')}</svg>`);
}
// The two closest squares of the two pieces of every colour that lies in two places.
export function pairsOf({n, regions}) {
  const beds = [...new Set(regions)].filter(bed => bed !== '.'), list = [];
  for (const bed of beds) {
    const all = [...regions].flatMap((other, i) => other === bed ? [i] : []), piece = [all[0]];
    for (const i of piece) for (const k of beside(i, n)) if (regions[k] === bed && !piece.includes(k)) piece.push(k);
    const rest = all.filter(i => !piece.includes(i));
    if (!rest.length) continue;
    let best = null;
    for (const a of piece) for (const b of rest) { const far = Math.hypot(a % n - b % n, Math.floor(a / n) - Math.floor(b / n)); if (!best || far < best[0]) best = [far, a, b]; }
    list.push([best[1], best[2]]);
  }
  return list;
}
// A wire, a constellation or a fence that has its cats goes out.
export function dimLines(board, puzzle, marks) {
  const all = [...(puzzle.draden || []).map(cells => [1, cells]), ...puzzle.beelden || [], ...puzzle.hekken || []];
  all.forEach(([count, cells], k) => { const full = cells.filter(i => marks[i] === 1).length === count && (count > 0 || cells.every(i => marks[i])); for (const line of board.querySelectorAll(`.lines [data-line="${k}"]`)) line.classList.toggle('full', full); });
}
// The squares that something on the board is about light up one after the other.
export function pointOut(cells, puzzle, i) {
  const post = puzzle.wijzers?.find(([at]) => at === i), mouse = puzzle.muizen?.find(([at]) => at === i);
  const list = post ? ray(i, post[1], puzzle.n) : mouse ? ring(i, mouse[1], puzzle.n) : puzzle.stenen?.some(([at]) => at === i) ? eight(i, puzzle.n) : puzzle.paarden?.some(([at]) => at === i) ? knights(i, puzzle.n) : puzzle.zonnen?.some(([at]) => at === i) ? slants(i, puzzle.n) : puzzle.kommen?.includes(i) ? beside(i, puzzle.n) : [];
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
  dubbel: {wide: 5, faces: 'aaaaabbbbbbbccc', cat: [1, 3]},
  beelden: {wide: 5, faces: 'aabbbaaabbccccc', signs: [[2, [5, 1, 7, 13, 9]]], cat: [5, 13]},
  cactus: {wide: 5, faces: 'aabbbaaabbccccc', piece: {2: art.cactus(), 6: art.cactus(), 13: art.cactus()}, cat: [8]},
  stenen: {wide: 5, faces: 'aabbbaaabbccccc', piece: {6: art.steen(2)}, cat: [0, 12], lit: [1, 2, 5, 7, 10, 11]},
  kommen: {wide: 5, faces: 'aabbbaaabbccccc', piece: {7: art.kom()}, cat: [8], lit: [2, 6, 12]},
  paarden: {wide: 5, faces: 'aabbbaaabbccccc', piece: {6: art.paard(1)}, cat: [13], lit: [3, 13]},
  zonnen: {wide: 5, high: 4, faces: 'aabbbaabbbcccddccddd', piece: {7: art.zon(1)}, cat: [19], lit: [1, 3, 11, 13, 15, 19]},
  hekken: {wide: 5, faces: 'aabbbaaabbccccc', fences: [[2, [1, 2, 3, 6, 7, 8, 11, 12, 13]]], cat: [1, 13]},
  slapers: {wide: 5, faces: 'aabbbaabbbccccc', piece: {1: art.slaper()}, cross: [0, 2, 3, 4, 5, 6, 7, 11], cat: []},
  ruzie: {wide: 5, faces: 'aabbbaabbbccccc', cat: [6], cross: [3, 13]},
  leeg: {wide: 5, faces: 'aabbbaaddbccddc', cat: [1, 9, 10]},
  molen: {wide: 5, faces: 'aabbbaabbbccccc', cat: [7], turns: true},
  stukken: {wide: 5, faces: 'abbbaabbbaccccc', ties: true, cat: [4], cross: [0, 5]},
  rondom: {wide: 5, faces: 'aabbbaabbbccccc', edges: true, cat: [5], cross: [4, 9, 14]}
};
// cat(twin): gives a new picture of your cat. tiles: the colours of the beds.
export function lesson(kind, {cat, cross, tiles}) {
  const {wide, high = 3, faces, grey = '', cat: cats, twin = [], cross: crosses = [], piece = {}, lit = [], wires, signs, fences, ties, edges, lamps, liar, turns, water: wet} = lessons[kind];
  const board = el('div', 'board mini' + (lamps ? ' lamps' : '') + (turns ? ' turns' : '')), cells = [...faces].map(() => el('div', 'cell'));
  board.setAttribute('aria-hidden', 'true');
  board.style.setProperty('--wide', wide);
  board.style.setProperty('--high', high);
  board.append(...cells);
  dress(cells, [...faces], wide, bed => grey.includes(bed) ? greys[bed === 'b' ? 1 : 2] : tiles[bed.charCodeAt(0) - 97]);
  for (const i of [...cats, ...twin]) { const picture = cat(twin.includes(i)); cells[i].append(picture); picture.classList.add('comes'); }
  for (const i of crosses) { cells[i].dataset.mark = 2; const mark = cross(); mark.classList.add('comes', 'later'); cells[i].append(mark); if (lamps) cells[i].classList.add('goes-out'); }
  for (const [i, drawing] of Object.entries(piece)) { const holder = el('i', 'mini-piece'); holder.innerHTML = drawing; if (Number(i) === liar) holder.classList.add('liar'); cells[i].append(holder); }
  for (const i of lit) cells[i].append(el('i', 'lit stays'));
  drawLines(board, {draden: wires, beelden: signs, hekken: fences, rondom: edges}, wide, high);
  if (ties) board.insertAdjacentHTML('beforeend', '<svg class="lines clue-lines" viewBox="0 0 5 3"><g class="clue tie"><path class="tie-dark" d="M.5 .8Q2.500 1.700 4.500 .8"/><path class="tie-light" d="M.5 .8Q2.500 1.700 4.500 .8"/><circle cx=".5" cy=".8" r=".13"/><circle cx="4.500" cy=".8" r=".13"/></g></svg>');
  if (wet) board.append(water());
  return board;
}
export const lessonKinds = Object.keys(lessons);

// After a mistake: the cat that was in the way hops, and these are the words with it. The board itself stays as it is.
export function showWhy(board, cells, why) {
  hideWhy(board);
  if (!why) return '';
  for (const cat of why.cats) cells[cat].classList.add('hops');
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) for (const cat of why.cats) cells[cat].querySelector('.piece, .cat-live, svg')?.animate(
    [{transform: 'none'}, {transform: 'translateY(8%) scale(1.12, .86)', offset: .18}, {transform: 'translateY(-34%) scale(.94, 1.1)', offset: .45}, {transform: 'translateY(4%) scale(1.1, .9)', offset: .72}, {transform: 'none'}],
    {duration: 560, delay: 350, iterations: 2, easing: 'ease-in-out'});
  if (why.kind === 'near') return 'Er zit al een kat te dichtbij.';
  // A board can be turned (draaibord), so what you see decides whether it is a row or a column.
  const seen = [...board.querySelectorAll('.cell')], n = Math.round(Math.sqrt(seen.length)), two = why.most > 1;
  if (why.kind === 'bed') return two ? 'In deze kleur zitten al twee katten.' : 'In deze kleur zit al een kat.';
  const flat = new Set(why.cells.map(i => Math.floor(seen.indexOf(cells[i]) / n))).size === 1;
  return flat ? two ? 'In deze rij zitten al twee katten.' : 'In deze rij zit al een kat.' : two ? 'In deze kolom zitten al twee katten.' : 'In deze kolom zit al een kat.';
}
export function hideWhy(board) { for (const cell of board.querySelectorAll('.hops')) cell.classList.remove('hops'); }
