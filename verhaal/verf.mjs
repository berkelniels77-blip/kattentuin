// What the scenery of the story is made of: little pieces to draw a place with. Plain shapes without an outline, so the
// cats are what you see first. decor.mjs has the places of chapter 1 and 2, decor3.mjs to decor5.mjs the others.
export const stars = (list, color = '#fff') => `<g fill="${color}">` + list.map(([x, y, r = 1.5]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('') + '</g>';
export const nightSky = [[24, 22], [61, 48, 1.1], [98, 18, 1.8], [142, 40, 1.1], [188, 20], [226, 52, 1.2], [262, 16, 1.7], [334, 58, 1.2], [310, 24, 1.1], [352, 14], [12, 74, 1.1], [118, 70, 1]];
export const sky = (id, top, end) => `<linearGradient id="${id}" x2="0" y2="1"><stop stop-color="${top}"/><stop offset="1" stop-color="${end}"/></linearGradient>`;
export const glow = (id, color, strong = .8) => `<radialGradient id="${id}"><stop stop-color="${color}" stop-opacity="${strong}"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>`;
export const paw = (x, y, turn = 0, size = 1, color = '#1d1a24') => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${size})" fill="${color}"><path d="M0-1c4.5 0 7 3.5 6 6.6-.9 2.5-3.8 1.2-6 1.2s-5.1 1.3-6-1.2C-7 2.5-4.5-1 0-1Z"/><ellipse cx="-7.5" cy="-2.5" rx="2.2" ry="2.9"/><ellipse cx="-2.8" cy="-6.3" rx="2.3" ry="3.1"/><ellipse cx="2.8" cy="-6.3" rx="2.3" ry="3.1"/><ellipse cx="7.5" cy="-2.5" rx="2.2" ry="2.9"/></g>`;
export const crumb = (x, y, size = 1) => `<path transform="translate(${x} ${y}) scale(${size})" d="M-6-2-1-6 5-4 7 2 2 6-5 4Z" fill="#c4813f"/><circle cx="${x + size}" cy="${y - size}" r="${1.3 * size}" fill="#8a5426"/>`;
export const pickets = (y, color, from = -6, to = 372) => { let all = ''; for (let x = from; x < to; x += 24) all += `M${x} ${y + 34}V${y + 7}l7-7 7 7v27Z`; return `<path d="M${from} ${y + 12}H${to}v5H${from}ZM${from} ${y + 24}H${to}v5H${from}Z" fill="${color}"/><path d="${all}" fill="${color}"/>`; };
export const cushion = (x, y, color, dent) => `<ellipse cx="${x}" cy="${y + 7}" rx="37" ry="12" fill="#000" opacity=".13"/><path d="M${x - 36} ${y}q0-14 36-14t36 14-36 15-36-15Z" fill="${color}"/><ellipse cx="${x}" cy="${y - 3}" rx="21" ry="6.5" fill="${dent}"/>`;
export const house = (x, y, wall, roof, light, size = 1) => `<g transform="translate(${x} ${y}) scale(${size})"><path d="M-34 0v-36L0-60l34 24V0Z" fill="${wall}"/><path d="M18-58h12v24H18Z" fill="${wall}"/><path d="M-42-32 0-64l42 32-5 6L0-54l-37 28Z" fill="${roof}"/><path d="M-20-24h15v14h-15Z" fill="${light}"/><path d="M8 0v-20q0-7 7-7t7 7V0Z" fill="#4a3245"/></g>`;
export const tree = (x, y, size, leaf, trunk = '#6b5145') => `<g transform="translate(${x} ${y}) scale(${size})"><path d="M-4 0v-26h8V0Z" fill="${trunk}"/><path d="M0-78q26 4 26 28 0 24-26 24t-26-24q0-24 26-28Z" fill="${leaf}"/></g>`;
export const bricks = (color, rows = 9, step = 24) => { let all = ''; for (let r = 0; r < rows; r++) { all += `M0 ${r * step + .5}H360`; for (let c = 0; c < 9; c++) all += `M${c * 48 + (r % 2 ? 24 : 0)} ${r * step}v${step}`; } return `<path d="${all}" stroke="${color}" stroke-width="2" fill="none"/>`; };
export const snowOn = (y, amp = 7) => `<path d="M-5 ${y}q22-${amp} 46 0t48 0 48 0 48 0 48 0 48 0 48 0 46 0v12H-5Z" fill="#f4f8ff"/>`;
export const castle = (x, y, size, wall, dark, light) => `<g transform="translate(${x} ${y}) scale(${size})"><path d="M-70 0v-58h16v-34h-6v-9h6v5h6v-5h6v5h6v-5h6v9h-6v34h18v-62h-7v-10h7v5h8v-5h8v5h8v-5h8v10h-7v62h18v-34h-6v-9h6v5h6v-5h6v5h6v-5h6v9h-6v34h16V0Z" fill="${wall}"/><path d="M-9-120v-26l20 7-16 7v12Z" fill="${dark}"/><path d="M-13 0v-24q0-14 13-14t13 14V0Z" fill="${dark}"/><g fill="${light}"><path d="M-46-76h7v11h-7Zm86 0h7v11h-7ZM-9-96h7v12h-7Zm12 0h7v12H3ZM-36-36h7v10h-7Zm66 0h7v10h-7Z"/></g></g>`;
export const bars = (from, to, top, color) => { let all = ''; for (let x = from; x <= to; x += 19) all += `M${x} ${top}V200`; return `<path d="${all}" stroke="${color}" stroke-width="6"/><path d="M${from - 6} ${top + 38}H${to + 6}" stroke="${color}" stroke-width="7"/>`; };

export const garden = (night, more = '') => night
  ? `<defs>${sky('s', '#1c2450', '#5a4a86')}${glow('g', '#ffd98a', .7)}</defs><path d="M0 0h360v200H0Z" fill="url(#s)"/>${stars(nightSky)}<circle cx="302" cy="40" r="19" fill="#fbe9b4"/><path d="M0 118q70-34 160-14t200-10v106H0Z" fill="#35436f"/>${house(60, 128, '#8a4a4c', '#5c2f45', '#ffd66b', 1.05)}<circle cx="47" cy="110" r="38" fill="url(#g)"/>${tree(322, 142, 1, '#2d4a5e', '#3a2d40')}${pickets(112, '#8e93bd')}<path d="M0 142q90-12 180-4t180-2v64H0Z" fill="#3f6656"/>${more}`
  : `<defs>${sky('s', '#a4c7df', '#f6e2cd')}${glow('g', '#fff4cf', .9)}</defs><path d="M0 0h360v200H0Z" fill="url(#s)"/><circle cx="292" cy="70" r="64" fill="url(#g)"/><circle cx="292" cy="70" r="20" fill="#fff0bd"/><path d="M0 116q70-34 160-14t200-10v108H0Z" fill="#a7c4b3"/>${house(60, 128, '#c9605a', '#7f3f4c', '#ffe6a3', 1.05)}${tree(318, 142, 1.05, '#7fae86')}${pickets(112, '#fdfaf4')}<path d="M0 142q90-12 180-4t180-2v64H0Z" fill="#8dbb82"/>${more}`;
export const cave = (wall, line, floor, more = '') => `<path d="M0 0h360v200H0Z" fill="${wall}"/>${bricks(line)}<path d="M0 164q180-10 360 0v36H0Z" fill="${floor}"/>${more}`;
export const gate = (open) => `<defs>${sky('s', '#16242b', '#2c4a4a')}${glow('g', '#7cf06a', .55)}</defs><path d="M0 0h360v200H0Z" fill="#4a5960"/>${bricks('#3d4a51')}<path d="M96 200V72q0-54 84-54t84 54v128Z" fill="#2b363c"/>` + (open
  ? `<path d="M108 200V76q0-46 72-46t72 46v124Z" fill="url(#s)"/>${castle(180, 160, .72, '#20323a', '#101b20', '#7cf06a')}<path d="M108 200V76q0-22 16-34v158Zm144 0V76q0-22-16-34v158Z" fill="#7a868d"/>`
  : `<path d="M108 200V76q0-46 72-46t72 46v124Z" fill="#7a868d"/><path d="M180 30v170M108 92h144M108 146h144" stroke="#5a666d" stroke-width="6"/><g fill="#e0b04a"><path d="M150 82h60v20h-60Zm0 54h60v20h-60Z"/></g><g fill="#c8d0d5"><circle cx="122" cy="80" r="3"/><circle cx="238" cy="80" r="3"/><circle cx="122" cy="120" r="3"/><circle cx="238" cy="120" r="3"/><circle cx="122" cy="176" r="3"/><circle cx="238" cy="176" r="3"/></g>`)
  + [48, 312].map(x => `<circle cx="${x}" cy="66" r="44" fill="url(#g)"/><path d="M${x - 5} 82h10l-2 34h-6Z" fill="#2b363c"/><path d="M${x} 48q12 14 7 26t-7 10-7-10 7-26Z" fill="#a6ff8f"/>`).join('');
// Always the same dice, so a drawing never changes.
export const dice = seed => () => { seed = seed * 16807 % 2147483647; return (seed - 1) / 2147483646; };
export const cloud = (x, y, size, color, opacity = 1) => `<g transform="translate(${x} ${y}) scale(${size})" fill="${color}"${opacity < 1 ? ` opacity="${opacity}"` : ''}><path d="M-46 14q-14 0-14-13t15-13q1-17 20-17 10 0 16 8 7-9 18-7 13 2 14 15 16-2 19 10 2 17-16 17Z"/></g>`;
// A bank of clouds from edge to edge. y: how high the tops are. A wide puff is higher than a narrow one.
export const bank = (y, color, seed = 3, low = 220, wide = 360) => { const roll = dice(seed); let all = `M-20 ${low}V${y + 14}`; for (let x = -20; x < wide + 20;) { const step = 32 + roll() * 36, up = step * (.36 + roll() * .12); all += `q${(step * .1).toFixed(1)}-${up.toFixed(1)} ${(step * .5).toFixed(1)}-${up.toFixed(1)}t${(step * .5).toFixed(1)} ${(up + (roll() - .5) * 8).toFixed(1)}`; x += step; } return `<path d="${all}V${low}Z" fill="${color}"/>`; };
// The underside of such a bank: y is how low it hangs, and it is high up to the top.
export const under = (y, color, seed = 3, high = 60) => `<g transform="matrix(1 0 0-1 0 ${2 * y})">${bank(y, color, seed, y + high)}</g>`;
export const pine = (x, y, size, color) => `<path transform="translate(${x} ${y}) scale(${size})" d="M-5 0v-14h-23L-9-42h-10L-3-68h-7L4-100 18-68h-7l16 26H17l19 28H13V0Z" fill="${color}"/>`;
// A row of grass, so the foot of a hill is not a straight line.
export const tufts = (from, to, y, color, seed = 4) => { const roll = dice(seed); let all = ''; for (let x = from; x < to; x += 7 + roll() * 5) { const up = 7 + roll() * 7; all += `M${x.toFixed(1)} ${y}q0-${(up * .6).toFixed(1)}-3-${up.toFixed(1)} 5 3 6 ${(up * .7).toFixed(1)} 0-6 5-${(up * .9).toFixed(1)}-1 6 0 ${(up * 1.2).toFixed(1)}Z`; } return `<path d="${all}" fill="${color}"/>`; };
export const bare = (x, y, size, color) => `<path transform="translate(${x} ${y}) scale(${size})" d="M-6 0q3-34-1-58-12-8-22-28 14 12 21 14Q-9-92-3-116q2 22 5 36 12-10 18-30 2 24-16 44-1 16 1 26 14-6 26-20-4 22-25 32-1 14 3 28Z" fill="${color}"/>`;
export const reeds = (x, y, size, color, tip = '#6d4b3a') => `<g transform="translate(${x} ${y}) scale(${size})"><path d="M-14 0q-2-30-10-44m10 44q2-34 0-60M0 0q0-40 4-54M0 0q6-30 16-42" fill="none" stroke="${color}" stroke-width="3.4" stroke-linecap="round"/><path d="M-24-42v-10M-4-58v-13M4-52v-12M16-40v-10" stroke="${tip}" stroke-width="6" stroke-linecap="round"/></g>`;
export const shine = (x, y, r, color, points = 4) => { let all = ''; for (let i = 0; i < points * 2; i++) { const turn = Math.PI * i / points - Math.PI / 2, far = i % 2 ? r * .3 : r; all += (i ? 'L' : 'M') + (x + Math.cos(turn) * far).toFixed(1) + ' ' + (y + Math.sin(turn) * far).toFixed(1); } return `<path d="${all}Z" fill="${color}"/>`; };
// Many small stars, thicker in the band of the Milky Way. top, low: between which heights.
export const starry = (count, seed, top, low, wide = 360) => { const roll = dice(seed); let dots = '', big = ''; for (let i = 0; i < count; i++) { const x = roll() * wide, y = top + roll() * (low - top), r = .6 + roll() * 1.3; dots += `M${(x - r).toFixed(1)} ${y.toFixed(1)}a${r.toFixed(1)} ${r.toFixed(1)} 0 1 0 ${(2 * r).toFixed(1)} 0a${r.toFixed(1)} ${r.toFixed(1)} 0 1 0-${(2 * r).toFixed(1)} 0`; if (i % 9 === 0) big += shine(x, y, 4 + roll() * 4, '#fff8dc'); } return `<path d="${dots}" fill="#fff"/>${big}`; };
// A row of houses with windows. light: the colour of a window that is on; on: how many of them are.
export const town = (y, seed, wall, light, {on = 1, low = 30, high = 90, base = 220, wide = 360, dark = '#1b2247'} = {}) => {
  const roll = dice(seed); let all = '', lit = '', off = '';
  for (let x = -14; x < wide + 10;) {
    const w = 26 + roll() * 26, h = low + roll() * (high - low), top = y - h, kind = roll();
    all += kind < .4 ? `M${x} ${base}V${top}l${w / 2}-${(w * .42).toFixed(1)} ${w / 2} ${(w * .42).toFixed(1)}V${base}Z` : kind < .7 ? `M${x} ${base}V${top}h${w * .3}v-9h${w * .2}v9h${w * .5}V${base}Z` : `M${x} ${base}V${top}h${w}V${base}Z`;
    for (let r = top + 9; r < y - 10; r += 15) for (let c = x + 6; c < x + w - 9; c += 11) { const spot = `M${c.toFixed(1)} ${r.toFixed(1)}h6v8h-6Z`; if (roll() < on) lit += spot; else off += spot; }
    x += w + 1;
  }
  return `<path d="${all.replace(/(\.\d)\d+/g, '$1')}" fill="${wall}"/><path d="${off}" fill="${dark}"/><path d="${lit}" fill="${light}"/>`;
};
export const post = (x, y, size, color, light) => `<g transform="translate(${x} ${y}) scale(${size})"><path d="M-3 0v-78h6V0ZM-8 0v-6H8v6Z" fill="${color}"/><path d="M-11-80h22l-4-22H-7Z" fill="${light}"/><path d="M-13-82h26v5h-26Zm3-26h20l3 8h-26Z" fill="${color}"/></g>`;
export const wire = (x1, y1, x2, y2, hang, color, wide = 2.4) => `<path d="M${x1} ${y1}Q${(x1 + x2) / 2} ${(y1 + y2) / 2 + hang} ${x2} ${y2}" fill="none" stroke="${color}" stroke-width="${wide}"/>`;
// The shape of a cat that is only a shadow, or a reflection.
export const shadowCat = (x, y, size, color, more = '') => `<g transform="translate(${x} ${y}) scale(${size})"><path d="M-30 40q0-18 12-24-13-9-13-27L-30-40l19 14q11-4 22 0l19-14 1 29q0 18-13 27 12 6 12 24Z" fill="${color}"/>${more}</g>`;
// Points with a line in between: a constellation. dot: the colour of the stars.
export const beads = (points, color, dot, r = 3) => `<path d="M${points.map(([x, y]) => x + ' ' + y).join('L')}" fill="none" stroke="${color}" stroke-width="${(r * .75).toFixed(1)}" stroke-linejoin="round"/>` + points.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${dot}"/>`).join('');
// The little lamp that may stay on: a moon, a star or a fish on a string.
const shades = {
  maan: '<path d="M4-11a11.5 11.5 0 1 0 7.500 14.500A9.500 9.500 0 0 1 4-11Z"/>', ster: '<path d="M0-12 3.500-4 12-3.200 5.600 2.600 7.500 11 0 6.600-7.500 11-5.600 2.600-12-3.200-3.500-4Z"/>',
  vis: '<path d="M-7 0-14-6v12Z"/><path d="M-9 0Q-3-9 5-8q7 1 9 8-2 7-9 8-8 1-14-8Z"/>'
};
export const lampion = (kind, x, y, size = 1) => `<g transform="translate(${x} ${y}) scale(${size})"><path d="M0-17v8" stroke="#3b2630" stroke-width="1.600"/><circle r="17" fill="#ffe08a" opacity=".32"/><g fill="#ffe08a" stroke="#8a5a1c" stroke-width="1.500" stroke-linejoin="round">${shades[kind]}</g>${kind === 'vis' ? '<circle cx="7" cy="-2" r="1.500" fill="#8a5a1c"/>' : ''}</g>`;
// Many of them on a string from edge to edge. points: where they hang.
export const lampions = (kind, points, size) => points.map(([x, y]) => lampion(kind, x, y, size)).join('');
// The colours of the stairs that Roetsnor sneezes: the clouds and their shadow, and three banks of clouds further away.
export const puffs = {suikerspin: ['#ffb7d5', '#e58bb4', '#a85a92', '#cc7fb0', '#f3aacb'], slagroom: ['#fff6e8', '#d9cde4', '#a497c4', '#cbbedd', '#f3e8e0'], bosbes: ['#8fa5f2', '#5f74c8', '#4357ae', '#6076cf', '#8ea2ee']};
// The new constellation: the points of a fish, a crown or a heart, in a box of 100 by 80.
export const signs = {
  vis: [[4, 20], [22, 40], [4, 62], [22, 40], [46, 16], [76, 20], [96, 40], [76, 60], [46, 64], [22, 40]],
  kroon: [[8, 68], [4, 20], [28, 42], [50, 10], [72, 42], [96, 20], [92, 68], [8, 68]],
  hart: [[50, 74], [14, 42], [10, 18], [32, 8], [50, 24], [68, 8], [90, 18], [86, 42], [50, 74]]
};
export const sign = (kind, x, y, size, color, dot) => `<g transform="translate(${x} ${y}) scale(${size})">${beads(signs[kind], color, dot, 3.4 / size ** .5)}</g>`;
// A ribbon of the colour that the Dwaallicht was allowed to keep.
export const ribbon = (color, y, wide = 360) => `<g fill="none" stroke="${color}" stroke-linecap="round"><path d="M-20 ${y + 40}Q${wide * .24} ${y - 34} ${wide * .5} ${y + 8}T${wide + 20} ${y - 16}" stroke-width="22" opacity=".3"/><path d="M-20 ${y + 62}Q${wide * .3} ${y - 8} ${wide * .56} ${y + 30}T${wide + 20} ${y + 4}" stroke-width="9" opacity=".42"/></g>`;
// Gradients have a name; every drawing gets names of its own, so two on one page never share one.
let serial = 0;
export const single = text => { const tag = 'dec' + serial++; return text.replace(/ id="(\w+)"/g, ` id="${tag}$1"`).replace(/url\(#(\w+)\)/g, `url(#${tag}$1)`); };
