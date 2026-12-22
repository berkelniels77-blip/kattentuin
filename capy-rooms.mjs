// The four rooms of the capybara house, its wallpapers and its floors. Everything is drawn here, as SVG text.
//
// Measures: a room is 400 wide. y = 0 is where the wall meets the floor; the wall goes up (negative), the floor comes
// towards you (positive, about 165 is the lowest part you see). A room has a back (everything behind the capybara) and
// a front (the table, the tub, the blanket), so the capybara really sits in it.
// Only the capybara and its clothes have an ink outline; the house is drawn in soft shapes, so your pet stands out.

const grad = (id, stops, x2 = 0, y2 = 1, more = '') => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}"${more}>${stops.map(([at, color, alpha]) =>
  `<stop offset="${at}" stop-color="${color}"${alpha === undefined ? '' : ` stop-opacity="${alpha}"`}/>`).join('')}</linearGradient>`;
const glow = (id, color, middle = .9) => `<radialGradient id="${id}"><stop offset="0" stop-color="${color}" stop-opacity="${middle}"/><stop offset=".5" stop-color="${color}" stop-opacity="${middle * .32}"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>`;
const seeded = seed => () => { seed = Math.imul(seed ^ seed >>> 15, 1 | seed) + 0x6D2B79F5 | 0; return ((seed ^ seed >>> 14) >>> 0) / 4294967296; };
const r1 = value => Math.round(value * 10) / 10;

// ---------- Floors, in perspective ----------
// A spot on the floor: u is left or right at the wall, s how close it is (1 at the wall, bigger is closer).
const spot = (u, s) => r1(200 + u * s) + ' ' + r1(260 * (s - 1));
const near = 2.16;
function planks(tones, line, width = 32, seed = 5) {
  const random = seeded(seed), strips = tones.map(() => ''), first = -Math.ceil(200 / width) - 1;
  let seams = '', joints = '', grain = '';
  for (let i = first; i < -first; i++) {
    const a = i * width, b = a + width;
    let from = 1;
    for (let to = 1 + random() * .3; from < near; to += .22 + random() * .5) {
      const end = Math.min(near, to);
      strips[Math.floor(random() * tones.length)] += `M${spot(a, from)}L${spot(b, from)} ${spot(b, end)} ${spot(a, end)}Z`;
      if (end < near) joints += `M${spot(a, end)}L${spot(b, end)}`;
      from = end;
    }
    seams += `M${spot(a, 1)}L${spot(a, near)}`;
    for (let k = 0; k < 2; k++) { const u = a + width * (.2 + random() * .6), s = 1 + random() * .8; grain += `M${spot(u, s)}L${spot(u + 1, s + .1 + random() * .25)}`; }
  }
  return strips.map((d, i) => `<path d="${d}" fill="${tones[i]}"/>`).join('') +
    `<path d="${grain}" stroke="${line}" stroke-width="1" opacity=".35" stroke-linecap="round"/><path d="${seams}${joints}" stroke="${line}" stroke-width="1.5" opacity=".75"/>`;
}
function tiles(tones, line, width = 50, rows = 11) {
  const cells = tones.map(() => ''), row = Array.from({length: rows + 1}, (_, i) => 1 / (1 - i * (1 - 1 / near) / rows)), first = -Math.ceil(200 / width) - 1;
  let lines = '';
  for (let j = 0; j < rows; j++) for (let i = first; i < -first; i++) {
    cells[((i + j) % tones.length + tones.length) % tones.length] += `M${spot(i * width, row[j])}L${spot((i + 1) * width, row[j])} ${spot((i + 1) * width, row[j + 1])} ${spot(i * width, row[j + 1])}Z`;
  }
  for (const s of row) lines += `M${spot(first * width, s)}L${spot(-first * width, s)}`;
  for (let i = first; i <= -first; i++) lines += `M${spot(i * width, 1)}L${spot(i * width, near)}`;
  return cells.map((d, i) => `<path d="${d}" fill="${tones[i]}"/>`).join('') + `<path d="${lines}" stroke="${line}" stroke-width="1.8" fill="none"/>`;
}
function tufts(base, light, dark, seed = 3, blade = false) {
  const random = seeded(seed);
  let a = '', b = '';
  for (let i = 0; i < 260; i++) {
    const s = 1.01 + random() * 1.1, u = (random() - .5) * 460 / s, [x, y] = spot(u, s).split(' ').map(Number), size = s * (blade ? 5 : 2.6);
    const d = blade ? `M${x} ${y}q${r1(-size * .3)} ${r1(-size)} ${r1(-size * .5)} ${r1(-size * 1.5)}M${x} ${y}q${r1(size * .2)} ${r1(-size)} ${r1(size * .6)} ${r1(-size * 1.3)}` : `M${x} ${y}q${r1(size)} ${r1(-size * .5)} ${r1(size * 2)} 0`;
    if (i % 2) a += d; else b += d;
  }
  return `<rect y="0" width="400" height="300" fill="${base}"/><path d="${a}" stroke="${light}" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="${b}" stroke="${dark}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`;
}

// `price` is what it costs, `level` the cosy level that gives it. Without either it is there from the start.
export const floors = {
  eiken: {label: 'Eiken planken', look: '#d9a273', draw: () => planks(['#dba877', '#d59d6b', '#e2b284', '#d29765'], '#b57d50')},
  dambord: {label: 'Dambord', look: '#ecd9b0', draw: () => tiles(['#f3e3bf', '#dfc391'], '#cfae78')},
  zeegroen: {label: 'Zeegroene tegels', look: '#9cc6cf', draw: () => tiles(['#a9d0d8', '#9cc6cf', '#b4d8de'], '#7fb0bb', 44)},
  lavendel: {label: 'Paarse planken', look: '#b29bcb', draw: () => planks(['#b7a1d0', '#ad95c7', '#bfabd6', '#a88fc2'], '#8a70a8', 32, 9)},
  tapijt: {label: 'Zacht tapijt', look: '#e7b9b0', price: 45, draw: () => tufts('#e9bdb3', '#f3d2ca', '#dba398')},
  steen: {label: 'Terracotta', look: '#d98f68', price: 60, draw: () => tiles(['#dd9670', '#d38961', '#e3a37e'], '#b56d49', 56)},
  donker: {label: 'Donker hout', look: '#8b5b41', price: 70, draw: () => planks(['#8f5f44', '#84553b', '#99684b', '#7d4f36'], '#5e3825', 28, 12)},
  gras: {label: 'Gras', look: '#8cc46f', price: 90, draw: () => tufts('#8fc773', '#a9d98c', '#74b058', 4, true)},
  marmer: {label: 'Marmer', look: '#eeeaf0', price: 140, draw: () => tiles(['#f5f2f6', '#dcd6e2'], '#c5bdcc', 60)},
  wolken: {label: 'Wolkenvloer', look: '#d7e9fb', level: 4, draw: () => cloudFloor()},
  goud: {label: 'Gouden tegels', look: '#f3c04c', level: 12, draw: () => tiles(['#f8d068', '#efb93f'], '#d1932a', 50)}
};
function cloudFloor() {
  const random = seeded(8);
  let far = '', close = '';
  for (let i = 0; i < 46; i++) {
    const s = 1.03 + i / 46 * 1.05, u = (random() - .5) * 430 / s, [x, y] = spot(u, s).split(' ').map(Number), size = 16 * s * s;
    const d = `<ellipse cx="${x}" cy="${y}" rx="${r1(size * 1.5)}" ry="${r1(size * .62)}"/>`;
    if (i % 3) close += d; else far += d;
  }
  return `<rect y="0" width="400" height="300" fill="#cfe4fa"/><g fill="#e4f0fd">${far}</g><g fill="#fff" opacity=".85">${close}</g>`;
}

// ---------- Wallpapers ----------
// `size` is the repeat of the pattern, `draw` one repeat, `base` the colour behind it.
const leafy = (x, y, turn, color, size = 1) => `<path transform="translate(${x} ${y}) rotate(${turn}) scale(${size})" d="M0 0Q-9-12 0-27 9-12 0 0Z" fill="${color}"/>`;
export const wallpapers = {
  streep: {label: 'Perzikstreep', base: '#f6dcc6', size: [40, 40], draw: '<rect width="19" height="40" fill="#fae7d6"/><path d="M19 0v40M0 0v40" stroke="#efcdb2" stroke-width="1.4"/><path d="M29.5 14q-3 5 0 9 3-4 0-9Z" fill="#eab896"/>'},
  salie: {label: 'Saliebloesem', base: '#dceadb', size: [48, 56], draw: leafy(12, 26, -28, '#bcd6b9') + leafy(14, 27, 26, '#c9dfc6') + leafy(36, 54, -28, '#bcd6b9') + leafy(38, 55, 26, '#c9dfc6') + '<g fill="#fffaf0"><circle cx="13" cy="33" r="3.6"/><circle cx="37" cy="5" r="3.6"/></g><g fill="#eec587"><circle cx="13" cy="33" r="1.5"/><circle cx="37" cy="5" r="1.5"/></g>'},
  tegel: {label: 'Badtegels', base: '#d5e9ef', size: [34, 34], draw: '<rect x="1.2" y="1.2" width="31.6" height="31.6" rx="3" fill="#deeff4"/><path d="M4 30V7q0-3 3-3h22" fill="none" stroke="#f3fbfd" stroke-width="2" stroke-linecap="round"/>'},
  sterren: {label: 'Sterrendroom', base: '#ded5ef', size: [60, 60], draw: '<g fill="#efe9f9"><path d="m15 9 2.3 5.2 5.7.6-4.2 3.8 1.2 5.6-5-2.9-5 2.9 1.2-5.6L7 14.8l5.7-.6Z"/><path d="m46 39 1.6 3.6 3.9.4-2.9 2.6.8 3.9-3.4-2-3.4 2 .8-3.9-2.9-2.6 3.9-.4Z"/><circle cx="43" cy="14" r="1.8"/><circle cx="14" cy="45" r="2.2"/></g>'},
  ruit: {label: 'Picknickruit', base: '#fbeedd', price: 40, size: [32, 32], draw: '<path d="M0 0h16v32H0Z" fill="#ee9b8f" opacity=".34"/><path d="M0 0h32v16H0Z" fill="#ee9b8f" opacity=".34"/>'},
  wolken: {label: 'Wolkenlucht', base: '#bfe0f4', price: 55, size: [120, 90], draw: '<g fill="#fff" opacity=".86"><path d="M14 38q-9 0-9-8t9-8q2-11 13-11 10 0 13 9 11-1 11 9t-11 9Z"/><path d="M74 78q-8 0-8-7t8-7q2-9 11-9 9 0 11 8 10-1 10 7.5t-10 7.5Z"/></g><g fill="#fff" opacity=".45"><path d="M78 24q-5 0-5-4.5t5-4.5q2-6 7.5-6t7 5q7 0 7 5t-7 5Z"/></g>'},
  bloemen: {label: 'Bloemenveld', base: '#fff0e2', price: 60, size: [70, 70], draw: [[18, 20, '#f2a2b2'], [53, 55, '#f6c063'], [54, 14, '#b9a3e0'], [17, 56, '#8fc7b4']].map(([x, y, c]) => `<g transform="translate(${x} ${y})"><path d="M0 7v9M0 13q-6-1-7-6M0 13q6-1 7-6" stroke="#93b98a" stroke-width="2" fill="none" stroke-linecap="round"/><g fill="${c}">${[0, 72, 144, 216, 288].map(a => `<ellipse cy="-5" rx="3.6" ry="5" transform="rotate(${a})"/>`).join('')}</g><circle r="3" fill="#fff3d1"/></g>`).join('')},
  hout: {label: 'Blokhut', base: '#d8a676', price: 75, size: [120, 60], draw: '<rect width="120" height="29" fill="#dcac7d"/><rect y="30" width="120" height="29" fill="#d39f6e"/><path d="M0 29.5h120M0 59.5h120" stroke="#ab7748" stroke-width="2"/><path d="M8 9q30-4 62 0t50 0M20 19q26 5 60 0M0 43q36 6 70 0t50 0M30 51q30-3 56 0" stroke="#bd8655" stroke-width="1.3" fill="none"/><ellipse cx="92" cy="15" rx="7" ry="4" fill="none" stroke="#b57d4c" stroke-width="1.5"/>'},
  jungle: {label: 'Jungle', base: '#2f6a55', price: 95, size: [100, 100], draw: '<g fill="#3f8468"><path d="M20 62Q-6 40 14 8q24 18 6 54Z"/><path d="M74 100q-30-10-26-46 32 6 26 46Z"/></g><g fill="#57a079"><path d="M52 44q-8-28 20-42 14 28-20 42Z"/><path d="M96 78q-24-2-30-26 26-6 30 26Z"/></g><path d="M20 62Q14 34 14 10M74 100q-6-24-24-44M52 44q6-22 19-40M96 78q-10-18-28-25" stroke="#7cc39a" stroke-width="1.6" fill="none"/><g fill="#f39a7c"><circle cx="34" cy="80" r="4"/><circle cx="40" cy="86" r="3"/></g>'},
  zee: {label: 'Onderwater', base: '#8fd0e0', price: 95, size: [100, 100], draw: '<path d="M0 20q12.5-9 25 0t25 0 25 0 25 0M0 70q12.5-9 25 0t25 0 25 0 25 0" stroke="#a9deea" stroke-width="4" fill="none"/><g fill="#f7a072"><path d="M20 45q10-10 24 0-14 10-24 0Zm0 0-9-7v14Z"/></g><g fill="#fbd277"><path d="M80 92q-10-9-22 0 12 9 22 0Zm0 0 8-6v12Z"/></g><g fill="#c7ecf4"><circle cx="66" cy="42" r="4"/><circle cx="74" cy="33" r="2.5"/><circle cx="22" cy="92" r="3"/></g>'},
  sneeuw: {label: 'Sneeuwvlokken', base: '#a9cdea', level: 2, size: [80, 80], draw: [[20, 22, 11], [60, 60, 11], [60, 18, 6], [20, 62, 6]].map(([x, y, s]) => `<path transform="translate(${x} ${y})" d="${[0, 60, 120].map(a => { const c = Math.cos(a * Math.PI / 180) * s, d = Math.sin(a * Math.PI / 180) * s; return `M${r1(-c)} ${r1(-d)}L${r1(c)} ${r1(d)}`; }).join('')}" stroke="#eaf5fd" stroke-width="2.4" stroke-linecap="round"/>`).join('')},
  heelal: {label: 'Heelal', base: '#2b2a5c', level: 6, size: [140, 140], draw: '<g fill="#fff"><circle cx="20" cy="30" r="1.6"/><circle cx="60" cy="14" r="1.2"/><circle cx="110" cy="40" r="1.8"/><circle cx="84" cy="80" r="1.3"/><circle cx="30" cy="104" r="1.8"/><circle cx="128" cy="116" r="1.3"/><circle cx="56" cy="62" r="1"/></g><circle cx="42" cy="66" r="13" fill="#f2a76f"/><path d="M22 72q20 6 41-13" stroke="#ffe0a6" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="104" cy="104" r="9" fill="#8fb7f0"/><circle cx="101" cy="101" r="2.5" fill="#b7d3fa"/><circle cx="96" cy="22" r="6" fill="#d79be4"/>'},
  paleis: {label: 'Paleis', base: '#7c2b45', level: 10, size: [80, 100], draw: '<g fill="none" stroke="#c9924a" stroke-width="2.2" stroke-linecap="round"><path d="M40 12q-17 12-11 28 5 10 11 10t11-10q6-16-11-28ZM40 50v12M40 26v14M22 60q8 8 18 2 10 6 18-2"/><path d="M0 62q-17 12-11 28M80 62q17 12 11 28M0 62q17 12 11 28-5 10-11 10M80 62q-17 12-11 28 5 10 11 10"/></g><g fill="#e8b563"><circle cx="40" cy="8" r="2.6"/><circle cy="58" r="2.6"/><circle cx="80" cy="58" r="2.6"/></g>'}
};

// ---------- What is outside ----------
// Sky, hills and weather follow the time of day and the season through CSS (capy-house.css).
function view(p, x, y, w, h) {
  const cx = x + w * .68, cy = y + h * .3, r = Math.min(w, h) * .12;
  const tree = (tx, ty, s) => `<path d="M${tx} ${ty - 20 * s}l${8 * s} ${11 * s}h-${4 * s}l${6 * s} ${9 * s}h-${20 * s}l${6 * s}-${9 * s}h-${4 * s}Z"/>`;
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${p}sky)"/>
  <g class="ch-stars" fill="#fff6d8">${[[.12, .16, 1.5], [.3, .32, 1.1], [.46, .1, 1.7], [.86, .52, 1.2], [.9, .12, 1.4], [.2, .5, 1.2], [.56, .42, 1]].map(([a, b, c]) => `<circle cx="${r1(x + w * a)}" cy="${r1(y + h * b)}" r="${c}"/>`).join('')}</g>
  <g class="ch-sun"><circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(r * 2.6)}" fill="url(#${p}sunny)"/><circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(r)}" fill="#fff0b8"/></g>
  <g class="ch-moon"><circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(r * 2.4)}" fill="url(#${p}moony)"/><path d="M${r1(cx + r * .3)} ${r1(cy - r)}a${r1(r)} ${r1(r)} 0 1 0 ${r1(r * .72)} ${r1(r * 1.56)}a${r1(r * .84)} ${r1(r * .84)} 0 0 1 ${r1(-r * .72)} ${r1(-r * 1.56)}Z" fill="#fff3c9"/></g>
  <g class="ch-cloud" fill="#fff"><path d="M${r1(x + w * .1)} ${r1(y + h * .42)}q-7 0-7-6t7-6q2-9 10-9 8 0 10 7 9-1 9 7t-9 7Z"/></g>
  <path class="ch-hill-far" d="M${x - 5} ${r1(y + h * .74)}q${r1(w * .3)} ${r1(-h * .2)} ${r1(w * .62)} ${r1(-h * .04)}t${r1(w * .5)} ${r1(-h * .02)}V${y + h + 5}H${x - 5}Z"/>
  <g class="ch-trees">${tree(x + w * .16, y + h * .82, h / 170)}${tree(x + w * .3, y + h * .8, h / 210)}${tree(x + w * .84, y + h * .84, h / 150)}</g>
  <path class="ch-hill-near" d="M${x - 5} ${r1(y + h * .88)}q${r1(w * .42)} ${r1(-h * .16)} ${w + 10} ${r1(-h * .01)}V${y + h + 5}H${x - 5}Z"/>`;
}
const arch = (x, y, w, h) => `M${x} ${y + h}V${y + w / 2}a${w / 2} ${w / 2} 0 0 1 ${w} 0V${y + h}Z`;

// ---------- Shared by every room ----------
const materials = p => grad(p + 'cream', [[0, '#fffaf1'], [1, '#f1dfc8']]) + grad(p + 'wood', [[0, '#d9a273'], [.5, '#c98c5c'], [1, '#b3754a']]) +
  grad(p + 'oak', [[0, '#e6b98a'], [1, '#cb9462']]) + grad(p + 'brass', [[0, '#ffe7a4'], [.5, '#eab548'], [1, '#c2872c']], 1, 1) + grad(p + 'white', [[0, '#ffffff'], [1, '#dfe8ee']]) +
  `<linearGradient id="${p}sky" x1="0" y1="0" x2="0" y2="1"><stop class="ch-sky-a" offset="0"/><stop class="ch-sky-b" offset="1"/></linearGradient>` +
  glow(p + 'sunny', '#fff1b0', .8) + glow(p + 'moony', '#fff3c9', .5) + glow(p + 'lamp', '#ffdf9a', .95) + glow(p + 'shade', '#3a2226', .42) +
  grad(p + 'corner', [[0, '#5b3524', .16], [.13, '#5b3524', 0], [.87, '#5b3524', 0], [1, '#5b3524', .16]], 1, 0) +
  grad(p + 'high', [[0, '#5b3524', .2], [.55, '#5b3524', 0], [.86, '#5b3524', 0], [1, '#5b3524', .13]]) +
  grad(p + 'low', [[0, '#4b2a20', .34], [.12, '#4b2a20', .1], [.45, '#4b2a20', 0], [1, '#4b2a20', .16]]);
const shade = (p, x, y, w, h = w * .2) => `<ellipse cx="${x}" cy="${y}" rx="${w / 2}" ry="${h / 2}" fill="url(#${p}shade)"/>`;
// A curtain with folds, tied back with a cord.
const folds = (id, dark, light, width = 15) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" x2="${width}" y1="0" y2="1.5" spreadMethod="repeat"><stop offset="0" stop-color="${dark}"/><stop offset=".5" stop-color="${light}"/><stop offset="1" stop-color="${dark}"/></linearGradient>`;

function living(p) {
  return {
    defs: grad(p + 'rose', [[0, '#e9a495'], [1, '#cf7d6e']]) + grad(p + 'rose2', [[0, '#f0b5a7'], [1, '#da8c7c']]) + grad(p + 'rose3', [[0, '#d18273'], [1, '#b56657']]) +
      folds(p + 'curtain', '#dd9384', '#f4beb0') + `<clipPath id="${p}pane"><path d="${arch(46, -286, 116, 168)}"/></clipPath>`,
    back: `
  <!-- panelling -->
  <rect y="-84" width="400" height="84" fill="url(#${p}cream)"/>
  <path d="${[8, 88, 168, 248, 328].map(x => `M${x} -70h64v48h-64Z`).join('')}" fill="#f7e9d6" stroke="#dfc6a7" stroke-width="1.6"/><path d="${[8, 88, 168, 248, 328].map(x => `M${x + 1.5} -23.5v-45h61`).join('')}" stroke="#fffdf8" stroke-width="1.6" fill="none"/>
  <rect y="-80" width="400" height="5" fill="#5b3524" opacity=".1"/><rect y="-90" width="400" height="11" rx="3" fill="#fffaf1"/><path d="M0 -80h400" stroke="#d9bd9b" stroke-width="1.4"/>
  <rect y="-15" width="400" height="15" fill="#fffaf1"/><path d="M0 -15h400" stroke="#dcc3a3" stroke-width="1.6"/>
  <!-- window -->
  <circle class="ch-beam" cx="104" cy="-200" r="150" fill="url(#${p}sunny)"/>
  <path d="${arch(34, -298, 140, 186)}" fill="url(#${p}cream)"/><path d="${arch(34, -298, 140, 186)}" fill="none" stroke="#d9bd9b" stroke-width="1.6"/>
  <g clip-path="url(#${p}pane)">${view(p, 46, -286, 116, 168)}<path d="M46 -118 104 -286h22L70 -118Zm42 0 58-168h10L98 -118Z" fill="#fff" opacity=".13"/><path d="${arch(46, -286, 116, 168)}" fill="none" stroke="#5b3a44" stroke-opacity=".28" stroke-width="7"/></g>
  <path d="M104 -286v168M46 -178h116M46 -228h116" stroke="#fffaf1" stroke-width="6"/><path d="M107.5 -284v166M46 -174.5h116M46 -224.5h116" stroke="#d9bd9b" stroke-width="1.3"/>
  <path d="${arch(46, -286, 116, 168)}" fill="none" stroke="#e5cfb2" stroke-width="1.6"/>
  <rect x="24" y="-118" width="160" height="12" rx="4" fill="#fffaf1"/><rect x="28" y="-107" width="152" height="5" rx="2" fill="#5b3524" opacity=".16"/>
  <!-- curtains -->
  <rect x="6" y="-311" width="196" height="6" rx="3" fill="url(#${p}brass)"/><g fill="#eab548"><circle cx="6" cy="-308" r="6"/><circle cx="202" cy="-308" r="6"/></g>
  <path d="M14 -306H78Q74 -226 40 -186q-8 40 4 82-16 5-30 0Z" fill="url(#${p}curtain)"/><path d="M130 -306h64v202q-14 5-30 0 12-42 4-82-34-40-38-120Z" fill="url(#${p}curtain)"/>
  <path d="M14 -306H78v7H14Zm116 0h64v7h-64Z" fill="#c97a6b" opacity=".45"/><path d="M13 -190q14 8 30 3m152-3q-14 8-30 3" stroke="#f5c45c" stroke-width="6" fill="none" stroke-linecap="round"/><g fill="#f5c45c"><path d="m40 -186 5 16h-9Zm128 0-5 16h9Z"/></g>
  <!-- sideboard under the window -->
  ${shade(p, 98, 8, 160, 18)}
  <path d="M42 0v9m112-9v9" stroke="#8f5a38" stroke-width="7" stroke-linecap="round"/><rect x="32" y="-56" width="132" height="58" rx="5" fill="url(#${p}wood)"/><rect x="28" y="-62" width="140" height="9" rx="4" fill="#e3b384"/>
  <path d="M38 -46h57v40H38Zm63 0h57v40h-57Z" fill="#c4865a" stroke="#a56c43" stroke-width="1.5"/><g fill="#f3cd76"><circle cx="89" cy="-26" r="3"/><circle cx="107" cy="-26" r="3"/></g>
  <g><rect x="42" y="-74" width="38" height="6" rx="2" fill="#7fa98f"/><rect x="45" y="-80" width="33" height="6" rx="2" fill="#e8b04b"/><rect x="43" y="-68" width="40" height="6" rx="2" fill="#d6776a"/></g>
  <path d="M128 -62q-10-22 3-36 14 14 5 36Z" fill="#fff4e2"/><path d="M126 -80q8 5 13 0" stroke="#d6776a" stroke-width="3" fill="none"/><path d="M131 -98q-6-14-14-18m14 18q0-16 6-24m-6 24q8-9 16-11" stroke="#84a878" stroke-width="2.4" fill="none" stroke-linecap="round"/><g fill="#f4b8ab"><circle cx="117" cy="-117" r="5"/><circle cx="138" cy="-123" r="5"/><circle cx="148" cy="-110" r="4.5"/></g>
  <!-- pictures -->
  <g><rect x="268" y="-262" width="74" height="84" rx="4" fill="#5b3524" opacity=".16"/><rect x="264" y="-268" width="74" height="84" rx="5" fill="url(#${p}wood)"/><rect x="271" y="-261" width="60" height="70" rx="2" fill="#fdf1dc"/><circle cx="301" cy="-224" r="27" fill="#cfe3d2"/><image class="ch-cat" x="275" y="-253" width="52" height="52" href=""/></g>
  <g><rect x="354" y="-226" width="42" height="36" rx="3" fill="#5b3524" opacity=".16"/><rect x="351" y="-231" width="42" height="36" rx="4" fill="#fffaf1"/><rect x="356" y="-226" width="32" height="26" fill="#bfe0ea"/><path d="M356 -200l10-14 8 9 6-6 8 11Z" fill="#84b384"/><circle cx="380" cy="-218" r="4" fill="#fbd277"/></g>
  <g><rect x="356" y="-280" width="30" height="34" rx="3" fill="#5b3524" opacity=".14"/><rect x="353" y="-284" width="30" height="34" rx="4" fill="#e8b04b"/><rect x="357" y="-280" width="22" height="26" fill="#fff6e6"/><path d="M368 -259q-8-6-8-11a4.3 4.3 0 0 1 8-2 4.3 4.3 0 0 1 8 2q0 5-8 11Z" fill="#dd7a6d"/></g>
  <!-- lamp on the ceiling -->
  <path d="M236 -720v362" stroke="#8d6955" stroke-width="2.4"/><circle class="ch-glow" cx="236" cy="-326" r="104" fill="url(#${p}lamp)"/><path d="M188 -326q2-36 48-36t48 36q-48 10-96 0Z" fill="#e8b67c"/><path d="M188 -326q48 10 96 0-1-7-3-12-45 8-90 0-2 5-3 12Z" fill="#cf9659"/><path d="M204 -350q-9 9-10 26m26-34q-8 12-8 36m24-38v40m20-37q8 12 8 35m8-29q9 9 10 26" stroke="#cf9659" stroke-width="1.5" fill="none"/><ellipse cx="236" cy="-325" rx="26" ry="4" fill="#fff0c4"/>
  <!-- sofa -->
  ${shade(p, 330, 22, 220, 30)}
  <path d="M236 -30v-54q0-32 30-32h170v86Z" fill="url(#${p}rose3)"/><rect x="250" y="-104" width="78" height="72" rx="16" fill="url(#${p}rose)"/><rect x="331" y="-104" width="84" height="72" rx="16" fill="url(#${p}rose)"/><path d="M262 -96q24-6 54 0m28 0q24-6 54 0" stroke="#f7c9bd" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"/>
  <rect x="244" y="-10" width="170" height="30" rx="8" fill="url(#${p}rose3)"/><rect x="246" y="-42" width="92" height="38" rx="13" fill="url(#${p}rose2)"/><rect x="335" y="-42" width="90" height="38" rx="13" fill="url(#${p}rose2)"/><path d="M258 -36h66m22 0h50" stroke="#fbd6cc" stroke-width="3" stroke-linecap="round" opacity=".8"/>
  <path d="M222 14v-66q0-20 19-20t19 20v66q0 6-6 6h-26q-6 0-6-6Z" fill="url(#${p}rose)"/><path d="M229 -46q0-18 12-18t12 18" stroke="#f7c9bd" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/>
  <path d="M230 20v9m22-9v9" stroke="#8f5a38" stroke-width="6" stroke-linecap="round"/>
  <g transform="rotate(-10 288 -58)"><rect x="266" y="-82" width="46" height="44" rx="11" fill="#f0bd58"/><path d="M272 -76q17 6 34 0m-34 32q17-6 34 0" stroke="#d99c36" stroke-width="2" fill="none"/></g><g transform="rotate(12 366 -56)"><rect x="342" y="-80" width="46" height="42" rx="12" fill="#9cc0a0"/><path d="M365 -72v26m-13-13h26" stroke="#c4ddc4" stroke-width="3" stroke-linecap="round"/></g>
  <!-- woven rug -->
  <ellipse cx="200" cy="98" rx="150" ry="41" fill="#4b2a20" opacity=".14"/><ellipse cx="200" cy="94" rx="150" ry="41" fill="#f0dcbd"/><ellipse cx="200" cy="94" rx="132" ry="34.5" fill="none" stroke="#a9c3a2" stroke-width="7"/><ellipse cx="200" cy="94" rx="110" ry="27.5" fill="none" stroke="#e2c89f" stroke-width="4" stroke-dasharray="7 5"/><ellipse cx="200" cy="94" rx="88" ry="21" fill="#f6e7cf"/>`,
    front: ''
  };
}

function kitchen(p) {
  const door = (x, w, knob) => `<rect x="${x}" y="-76" width="${w}" height="64" rx="4" fill="url(#${p}sage)"/><rect x="${x + 6}" y="-70" width="${w - 12}" height="52" rx="3" fill="none" stroke="#6d9a7c" stroke-width="1.6"/><path d="M${x + 7} -19v-50h${w - 14}" stroke="#b7d4bb" stroke-width="1.5" fill="none"/><circle cx="${knob}" cy="-48" r="3.6" fill="url(#${p}brass)"/>`;
  const jar = (x, y, w, h, fill, lid) => `<rect x="${x}" y="${y - h}" width="${w}" height="${h}" rx="5" fill="#eef6f6"/><path d="M${x + 1.5} ${y - h * .72}h${w - 3}V${y - 4}q0 3-3 3h-${w - 9}q-3 0-3-3Z" fill="${fill}"/><rect x="${x - 1}" y="${y - h - 5}" width="${w + 2}" height="8" rx="3" fill="${lid}"/><path d="M${x + 4} ${y - h + 6}v${h - 14}" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".8"/>`;
  return {
    defs: grad(p + 'sage', [[0, '#a4c7aa'], [1, '#83ab8d']]) + grad(p + 'mint', [[0, '#a8dccb'], [1, '#7bbfa9']]) + grad(p + 'mintside', [[0, '#8fcfbb'], [.12, '#b9e6d8'], [.3, '#a3d9c7'], [1, '#82c3ae']], 1, 0) + grad(p + 'copper', [[0, '#c97b55'], [.3, '#f0b48d'], [.6, '#d98f66'], [1, '#b46a46']], 1, 0) +
      grad(p + 'stove', [[0, '#fffaf1'], [1, '#e9dcca']]) + grad(p + 'red', [[0, '#c74f45'], [.3, '#ee8374'], [.7, '#dc6a5c'], [1, '#b8463d']], 1, 0) + grad(p + 'yellow', [[0, '#f8d274'], [1, '#e5a836']]) + folds(p + 'cloth', '#f3b7a6', '#fbd9cc', 11) +
      `<pattern id="${p}splash" width="30" height="20" patternUnits="userSpaceOnUse" y="-152"><rect width="30" height="20" fill="#e2d6c4"/><rect x=".8" y=".8" width="28.4" height="8.4" rx="1.6" fill="#fffdf8"/><path d="M0 10.8h14.2v8.4H0Zm15.8 0H30v8.4H15.8Z" fill="#fbf5ea"/></pattern><clipPath id="${p}pane"><rect x="34" y="-262" width="112" height="106" rx="4"/></clipPath>
      <pattern id="${p}check" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="#fffaf2"/><path d="M0 0h8v16H0ZM0 0h16v8H0Z" fill="#ef9c8c" opacity=".42"/></pattern>`,
    back: `
  <rect y="-152" width="400" height="66" fill="url(#${p}splash)"/><rect y="-156" width="400" height="6" rx="2" fill="#fffaf1"/>
  <!-- window -->
  <circle class="ch-beam" cx="90" cy="-200" r="140" fill="url(#${p}sunny)"/>
  <rect x="24" y="-272" width="132" height="124" rx="7" fill="url(#${p}cream)"/><rect x="24" y="-272" width="132" height="124" rx="7" fill="none" stroke="#d9bd9b" stroke-width="1.5"/>
  <g clip-path="url(#${p}pane)">${view(p, 34, -262, 112, 106)}<path d="M50 -156 92 -262h18L68 -156Z" fill="#fff" opacity=".14"/><rect x="34" y="-262" width="112" height="106" fill="none" stroke="#5b3a44" stroke-opacity=".26" stroke-width="7"/></g>
  <path d="M90 -262v106" stroke="#fffaf1" stroke-width="6"/><path d="M93.5 -260v104" stroke="#d9bd9b" stroke-width="1.3"/>
  <path d="M20 -280h140v18q-7 13-14 0-7 13-14 0-7 13-14 0-7 13-14 0-7 13-14 0-7 13-14 0-7 13-14 0-7 13-14 0-7 13-14 0-7 13-14 0Z" fill="url(#${p}cloth)"/><rect x="16" y="-284" width="148" height="7" rx="3.5" fill="url(#${p}brass)"/>
  <rect x="16" y="-150" width="148" height="10" rx="4" fill="#fffaf1"/><rect x="20" y="-141" width="140" height="4" rx="2" fill="#5b3524" opacity=".15"/>
  ${[[40, '#7fb27c'], [66, '#94c07e'], [116, '#6da576']].map(([x, c], i) => `<g><path d="M${x} -165q-9-9-8-19m9 18q-1-14 3-22m0 22q4-13 11-16m-11 17q9-6 14-5" stroke="${c}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M${x - 9} -167h22l-3.5 18h-15Z" fill="${['#e08f68', '#fff4e2', '#e8b04b'][i]}"/><path d="M${x - 10} -168h24v5h-24Z" fill="${['#efaa85', '#ffffff', '#f6cd7c'][i]}"/></g>`).join('')}
  <!-- shelf with jars and mugs -->
  <rect x="166" y="-216" width="64" height="8" rx="3" fill="url(#${p}wood)"/><path d="M172 -208v10m52-10v10" stroke="#a56c43" stroke-width="3" stroke-linecap="round"/>
  ${jar(169, -216, 17, 24, '#d6776a', '#b3754a')}${jar(190, -216, 17, 30, '#f1cf8c', '#b3754a')}${jar(211, -216, 16, 21, '#9ec39f', '#b3754a')}
  <path d="M182 -208v7m18-7v7m18-7v7" stroke="#8d6955" stroke-width="2"/>${[[182, '#8fc3d8'], [200, '#f2b7a6'], [218, '#f3cd76']].map(([x, c]) => `<path d="M${x - 7} -201h13v11q0 4-4 4h-5q-4 0-4-4Z" fill="${c}"/><path d="M${x + 6} -198q6 1 5 5t-6 4" stroke="${c}" stroke-width="2.6" fill="none"/>`).join('')}
  <!-- worktop, cupboards and sink -->
  <rect y="-82" width="400" height="80" fill="#7da587"/><rect y="-10" width="400" height="12" fill="#5d5148"/>
  ${door(-6, 54, 41)}${door(126, 50, 133)}${door(180, 48, 221)}
  <rect y="-94" width="400" height="13" rx="3" fill="#fff6e8"/><rect y="-83" width="400" height="4" fill="#5b3524" opacity=".2"/><path d="M0 -93h400" stroke="#fff" stroke-width="2"/>
  <path d="M50 -90h74v38q0 7-7 7H57q-7 0-7-7Z" fill="url(#${p}white)"/><path d="M50 -90h74v6H50Z" fill="#c9d6dd"/><path d="M57 -78v24" stroke="#fff" stroke-width="3" stroke-linecap="round"/>${door(52, 34, 82).replace(/y="-76" width="34" height="64"/, 'y="-43" width="34" height="31"').replace(/y="-70" width="22" height="52"/, 'y="-38" width="22" height="21"').replace(/<path d="M59[^>]*>/, '').replace('cy="-48"', 'cy="-28"')}${door(88, 34, 92).replace(/y="-76" width="34" height="64"/, 'y="-43" width="34" height="31"').replace(/y="-70" width="22" height="52"/, 'y="-38" width="22" height="21"').replace(/<path d="M95[^>]*>/, '').replace('cy="-48"', 'cy="-28"')}
  <path d="M87 -94v-24q0-15 13-15t13 13v5" stroke="#d99f3c" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M85.5 -94v-24q0-16 14-16" stroke="#ffe7a4" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="M76 -96h22" stroke="#d99f3c" stroke-width="5" stroke-linecap="round"/>
  <!-- bread -->
  <rect x="134" y="-99" width="58" height="6" rx="3" fill="url(#${p}wood)"/><path d="M140 -99q-4-24 13-25h20q17 1 13 25Z" fill="#e5a763"/><path d="M140 -99q-4-24 13-25h20q17 1 13 25-23-5-46 0Z" fill="#efbd80"/><path d="M152 -121l-5 11m15-12-5 11m15-11-5 11m14-8-4 9" stroke="#fbe0b6" stroke-width="3" stroke-linecap="round"/>
  <path d="M200 -94v-20h17v20Z" fill="#8fc3d8"/><path d="M204 -114l-4-19m9 19v-25m5 25 5-17" stroke="#c98c5c" stroke-width="3" stroke-linecap="round"/><ellipse cx="199" cy="-136" rx="4" ry="6" fill="#d9a273"/><circle cx="209" cy="-141" r="4.5" fill="#b9c3c9"/><rect x="215" y="-143" width="8" height="12" rx="2" fill="#dc6a5c"/>
  <!-- stove with a hood -->
  <path d="M252 -300h48l4 58h-56Z" fill="url(#${p}copper)"/><path d="M248 -242h56l20 38h-96Z" fill="url(#${p}copper)"/><rect x="224" y="-207" width="104" height="11" rx="3" fill="#b46a46"/><path d="M228 -206h96" stroke="#f6c9a6" stroke-width="2"/><path d="M248 -242h56" stroke="#a35d3a" stroke-width="2"/><rect x="252" y="-720" width="48" height="422" fill="url(#${p}copper)"/>
  <path d="M236 -196v9m16-9v13m44-13v9m16-9v13" stroke="#8d6955" stroke-width="2"/><circle cx="236" cy="-179" r="8" fill="#a9b7be"/><path d="M249 -183h6v18h-6Z" fill="#c98c5c"/><path d="M293 -187h6v12h-6Zm-1 11h8l1 12h-10Z" fill="#a9b7be"/><path d="M312 -183v20" stroke="#c98c5c" stroke-width="4" stroke-linecap="round"/><ellipse cx="312" cy="-160" rx="6" ry="4" fill="#a9b7be"/>
  <rect x="230" y="-98" width="94" height="98" rx="8" fill="url(#${p}stove)"/><rect x="226" y="-101" width="102" height="10" rx="4" fill="#5d5148"/><rect x="230" y="-91" width="94" height="4" fill="#5b3524" opacity=".16"/>
  ${[242, 258, 296, 312].map(x => `<circle cx="${x}" cy="-79" r="5.5" fill="#dc6a5c"/><path d="M${x} -83.5v4" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`).join('')}<rect x="268" y="-84" width="18" height="10" rx="3" fill="#4d5b4f"/><path d="M272 -79h4m3 0h4" stroke="#9fe08c" stroke-width="2.4"/>
  <rect x="240" y="-66" width="74" height="46" rx="8" fill="#5c4a48"/><rect x="246" y="-60" width="62" height="34" rx="5" fill="#8a5038"/><circle cx="277" cy="-40" r="26" fill="url(#${p}lamp)" opacity=".75"/><path d="M252 -30h50" stroke="#c9a184" stroke-width="2"/><path d="M252 -56l12-1-13 20Z" fill="#fff" opacity=".22"/><path d="M244 -13h66" stroke="#b9a48d" stroke-width="5" stroke-linecap="round"/>
  <path d="M240 -103q0-28 28-28h12q28 0 28 28Z" fill="url(#${p}red)" transform="translate(-12 0)"/><path d="M222 -120h8m64 0h8" stroke="#b8463d" stroke-width="6" stroke-linecap="round"/><path d="M230 -131h64" stroke="#f4a294" stroke-width="5" stroke-linecap="round"/><circle cx="262" cy="-138" r="5" fill="#f3cd76"/>
  <!-- fridge -->
  ${shade(p, 372, 8, 100, 20)}
  <g class="ch-fridge"><rect x="334" y="-198" width="82" height="206" rx="18" fill="url(#${p}mintside)"/><path d="M334 -130h82" stroke="#6fae99" stroke-width="3"/><path d="M334 -127.5h82" stroke="#d3f2e8" stroke-width="1.5"/><path d="M345 -152v-22m0 60v34" stroke="#f5fbf9" stroke-width="6" stroke-linecap="round"/><path d="M347 -152v-22m0 60v34" stroke="#a9b7be" stroke-width="2" stroke-linecap="round"/><path d="M341 -180q2-12 12-13" stroke="#e2f8f1" stroke-width="4" fill="none" stroke-linecap="round"/>
  <path d="M372 -169q-7-5-7-10a4 4 0 0 1 7-2 4 4 0 0 1 7 2q0 5-7 10Z" fill="#ee7f78"/><rect x="362" y="-112" width="30" height="36" rx="2" fill="#fffaf1" transform="rotate(4 377 -94)"/><path d="M369 -90q0-14 9-14t9 14Zm2-12-1-7 6 4m9 3 1-7-6 4" fill="#f4a94a"/><circle cx="378" cy="-111" r="3.5" fill="#dc6a5c"/><path d="M343 8v5m64-5v5" stroke="#5d5148" stroke-width="8" stroke-linecap="round"/></g>
  <!-- lamp over the table -->
  <path d="M200 -720v388" stroke="#5d5148" stroke-width="2.6"/><circle class="ch-glow" cx="200" cy="-280" r="112" fill="url(#${p}lamp)"/><rect x="194" y="-336" width="12" height="10" rx="3" fill="#5d5148"/><path d="M160 -292q2-36 40-36t40 36Z" fill="url(#${p}yellow)"/><path d="M172 -298q3-20 18-24" stroke="#fdeab3" stroke-width="4" fill="none" stroke-linecap="round"/><ellipse cx="200" cy="-292" rx="40" ry="5" fill="#d9982c"/><ellipse cx="200" cy="-292" rx="22" ry="3.5" fill="#fff6cf"/>`,
    front: `<defs>${grad(p + 'skirt', [[0, '#5b3524', .0], [.25, '#5b3524', .12], [1, '#5b3524', .3]])}${glow(p + 'under', '#3a2226', .42)}</defs>
  <ellipse cx="200" cy="156" rx="150" ry="20" fill="url(#${p}under)"/>
  <path d="M70 76v66q8 13 16 2 8 14 17 3 9 14 19 3 10 13 20 2 10 13 20 2 9 13 19 2 9 12 19 0 10 13 20 0 10 13 20-1 10 12 20-1 10 12 19-2 9 11 17-3 8 10 14-3V76Z" fill="url(#${p}check)"/><path d="M70 76v66q8 13 16 2 8 14 17 3 9 14 19 3 10 13 20 2 10 13 20 2 9 13 19 2 9 12 19 0 10 13 20 0 10 13 20-1 10 12 20-1 10 12 19-2 9 11 17-3 8 10 14-3V76Z" fill="url(#${p}skirt)"/><path d="M96 98q-6 24-8 44m34-36q-3 22-3 40m40-36q0 22 1 38m40-37q0 20 0 37m40-39q2 22 2 38m38-46q5 24 8 44" stroke="#5b3524" stroke-width="2.2" opacity=".13" fill="none"/>
  <ellipse cx="200" cy="77" rx="130" ry="27" fill="url(#${p}check)"/><ellipse cx="200" cy="77" rx="130" ry="27" fill="none" stroke="#f3b7a6" stroke-width="2.5"/><path d="M76 85q40 20 124 20t124-20" stroke="#fff" stroke-width="3" fill="none" opacity=".7"/>
  <ellipse cx="200" cy="82" rx="50" ry="12" fill="#5b3524" opacity=".16"/><ellipse cx="200" cy="79" rx="48" ry="12" fill="#fff"/><ellipse cx="200" cy="78" rx="48" ry="12" fill="none" stroke="#cfe0e6" stroke-width="1.5"/><ellipse cx="200" cy="79.5" rx="33" ry="7.5" fill="#edf4f6"/><ellipse cx="200" cy="78" rx="40" ry="9.5" fill="none" stroke="#8fc3d8" stroke-width="2.4"/>
  <g><ellipse cx="108" cy="82" rx="17" ry="4" fill="#5b3524" opacity=".16"/><path d="M103 47q-4 14-9 22-3 12 14 12t14-12q-5-8-9-22Z" fill="#8fc3d8"/><path d="M99 66q-2 6 1 10" stroke="#d3ebf3" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M107 48q-2-16-10-24m11 24q0-20 5-31m-4 31q6-14 14-18" stroke="#7fae78" stroke-width="2.6" fill="none"/><g fill="#fff"><circle cx="96" cy="19" r="4.5"/><circle cx="101" cy="24" r="4.5"/><circle cx="96" cy="28" r="4.5"/><circle cx="91" cy="24" r="4.5"/></g><circle cx="96" cy="23.5" r="3.6" fill="#f3cd76"/><g fill="#f2a2b2"><circle cx="114" cy="11" r="5"/><circle cx="119" cy="17" r="5"/><circle cx="113" cy="21" r="5"/><circle cx="108" cy="16" r="5"/></g><circle cx="113.5" cy="16" r="3.8" fill="#fff3d1"/><circle cx="125" cy="28" r="5" fill="#f3cd76"/></g>
  <g><ellipse cx="290" cy="87" rx="20" ry="5" fill="#5b3524" opacity=".16"/><path d="M275 60h28v16q0 9-9 9h-10q-9 0-9-9Z" fill="#fff6e8"/><path d="M303 64q11 0 10 8t-12 8" stroke="#fff6e8" stroke-width="4.5" fill="none"/><path d="M275 67h28v5h-28Z" fill="#ee9b8f"/><ellipse cx="289" cy="60" rx="14" ry="3.6" fill="#c98c5c"/><ellipse cx="289" cy="60" rx="14" ry="3.6" fill="none" stroke="#fff" stroke-width="1.8"/></g>`
  };
}

function bath(p) {
  const towel = (y, c, d) => `<path d="M332 ${y}h56v34q-28 5-56 0Z" fill="${c}"/><path d="M332 ${y + 26}q28 5 56 0" stroke="${d}" stroke-width="3" fill="none"/><path d="M332 ${y}h56v5h-56Z" fill="#fff" opacity=".4"/>`;
  const foam = [[72, 6, 11], [88, -2, 14], [108, 3, 12], [66, 16, 9], [92, 14, 13], [122, 12, 9], [330, 6, 11], [314, -3, 14], [296, 3, 11], [336, 17, 8], [308, 13, 13], [284, 12, 8]];
  return {
    defs: grad(p + 'copper', [[0, '#b46a46'], [.35, '#f3bd98'], [.7, '#d98f66'], [1, '#a85f3c']], 1, 0) + grad(p + 'vanity', [[0, '#e6b98a'], [1, '#c98f5e']]) + grad(p + 'mirror', [[0, '#eef8fb'], [1, '#c5dfe8']], 1, 1) + grad(p + 'tubback', [[0, '#c9d8e0'], [1, '#eef4f7']]) +
      `<pattern id="${p}wall" width="30" height="30" patternUnits="userSpaceOnUse" y="-126"><rect width="30" height="30" fill="#cfe3ea"/><rect x="1" y="1" width="28" height="28" rx="2.5" fill="#fbfeff"/><path d="M4 26V6q0-2 2-2h18" stroke="#fff" stroke-width="2" fill="none"/><path d="M27 6v19q0 2-2 2H7" stroke="#e4f0f4" stroke-width="1.6" fill="none"/></pattern><clipPath id="${p}pane"><circle cx="318" cy="-250" r="44"/></clipPath>`,
    back: `
  <rect y="-126" width="400" height="126" fill="url(#${p}wall)"/><rect y="-126" width="400" height="126" fill="url(#${p}corner)"/><rect y="-140" width="400" height="15" fill="#7fb6c8"/><path d="M0 -132.5q10-9 20 0t20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0" stroke="#cbe7ef" stroke-width="2.5" fill="none"/><path d="M0 -140h400M0 -125h400" stroke="#fff" stroke-width="2.4"/>
  <rect y="-12" width="400" height="12" fill="#fbfeff"/><path d="M0 -12h400" stroke="#b9d3dc" stroke-width="1.5"/>
  <!-- porthole -->
  <circle class="ch-beam" cx="318" cy="-240" r="120" fill="url(#${p}sunny)"/>
  <circle cx="320" cy="-246" r="56" fill="#2f5866" opacity=".14"/><circle cx="318" cy="-250" r="56" fill="url(#${p}brass)"/><circle cx="318" cy="-250" r="56" fill="none" stroke="#b77f2c" stroke-width="1.5"/><circle cx="318" cy="-250" r="47" fill="#c2872c"/>
  <g clip-path="url(#${p}pane)">${view(p, 274, -294, 88, 88)}<path d="M286 -206 324 -294h14L300 -206Z" fill="#fff" opacity=".17"/><circle cx="318" cy="-250" r="44" fill="none" stroke="#5b3a44" stroke-opacity=".3" stroke-width="7"/></g>
  <g fill="#fff0bd">${[0, 45, 90, 135, 180, 225, 270, 315].map(a => `<circle cx="${r1(318 + Math.cos(a * Math.PI / 180) * 51.5)}" cy="${r1(-250 + Math.sin(a * Math.PI / 180) * 51.5)}" r="2.6"/>`).join('')}</g>
  <!-- wash stand with mirror -->
  <ellipse cx="62" cy="-196" rx="45" ry="58" fill="#2f5866" opacity=".14"/><ellipse cx="59" cy="-201" rx="45" ry="58" fill="url(#${p}wood)"/><ellipse cx="59" cy="-201" rx="37" ry="50" fill="url(#${p}mirror)"/><path d="M34 -196 66 -244m-24 70 44-66" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".75"/>
  ${shade(p, 56, 8, 124, 18)}
  <path d="M14 0v8m84-8v8" stroke="#8f5a38" stroke-width="7" stroke-linecap="round"/><rect x="4" y="-84" width="104" height="86" rx="6" fill="url(#${p}vanity)"/><rect x="0" y="-92" width="112" height="11" rx="4" fill="#fffaf1"/><path d="M10 -74h44v68H10Zm48 0h44v68H58Z" fill="#d6a06e" stroke="#b47d4c" stroke-width="1.5"/><g fill="url(#${p}brass)"><circle cx="48" cy="-40" r="3.5"/><circle cx="64" cy="-40" r="3.5"/></g>
  <path d="M20 -114h72q-2 22-22 22H42q-20 0-22-22Z" fill="url(#${p}white)"/><ellipse cx="56" cy="-114" rx="36" ry="5" fill="#d3e4ea"/><ellipse cx="56" cy="-113" rx="30" ry="3" fill="#a9d3df"/>
  <path d="M56 -118v-14q0-8 9-8 8 0 8 7" stroke="#d99f3c" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M90 -92v-15h13v15Z" fill="#f2b7a6"/><path d="M94 -107l-3-16m8 16 4-18" stroke-width="3" stroke-linecap="round" stroke="#fff"/><path d="M90 -128l2 7m10-9-1.5 7" stroke="#7fb6c8" stroke-width="5" stroke-linecap="round"/><path d="M5 -92q-2-9 5-9t6 9Z" fill="#f39ab5"/>
  <!-- towels -->
  <path d="M328 -178V4M392 -178V4" stroke="#c98c5c" stroke-width="6" stroke-linecap="round"/><path d="M328 -168h64M328 -118h64M328 -68h64" stroke="#d9a273" stroke-width="5"/>${towel(-168, '#f7c3c6', '#ee9fa6')}${towel(-118, '#fbe3a8', '#f1c96a')}${towel(-68, '#bfe0d2', '#93c8b3')}
  ${shade(p, 362, 10, 90, 16)}<path d="M336 -24h52l-6 32h-40Z" fill="#d9a86c"/><path d="M334 -28h56v8h-56Z" fill="#e8bf88"/><path d="M344 -18l4 24m12-24v24m16-24-4 24M338 -8h48M340 0h44" stroke="#b98448" stroke-width="1.6"/>
  <!-- rain shower -->
  <path d="M200 -720v414" stroke="url(#${p}copperline)" stroke-width="8"/><rect x="196" y="-720" width="8" height="416" fill="url(#${p}copper)"/><path d="M186 -306h28l5 10h-38Z" fill="url(#${p}copper)"/><rect x="148" y="-297" width="104" height="11" rx="5.5" fill="url(#${p}copper)"/><path d="M152 -295h96" stroke="#fbdcc4" stroke-width="2" stroke-linecap="round" opacity=".8"/><g fill="#8a4a2e">${Array.from({length: 13}, (_, i) => `<circle cx="${154 + i * 7.7}" cy="-284.5" r="1.7"/>`).join('')}</g>
  <!-- the tub behind the capybara -->
  <ellipse cx="200" cy="4" rx="144" ry="25" fill="#fff"/><ellipse cx="200" cy="5" rx="133" ry="20" fill="url(#${p}tubback)"/>`,
    front: `<defs>${grad(p + 'tub', [[0, '#ffffff'], [.55, '#f3f8fa'], [1, '#cfdfe6']])}${grad(p + 'tubside', [[0, '#6b93a3', .34], [.16, '#6b93a3', 0], [.8, '#6b93a3', 0], [1, '#6b93a3', .3]], 1, 0)}${grad(p + 'water', [[0, '#a9dcea', .85], [1, '#7cc4d8', .92]])}${glow(p + 'under', '#2b4b57', .45)}${grad(p + 'foot', [[0, '#ffe7a4'], [1, '#c2872c']])}</defs>
  <ellipse cx="200" cy="142" rx="160" ry="17" fill="url(#${p}under)"/>
  <ellipse cx="200" cy="11" rx="132" ry="18" fill="url(#${p}water)"/><path d="M96 10q18-6 34 0m140 4q18-6 32 0m-150 9q22-6 40 0t36 0" stroke="#e6f7fb" stroke-width="3" fill="none" stroke-linecap="round" opacity=".9"/>
  <g class="ch-tubfoam">${foam.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/>`).join('')}${foam.map(([x, y, r]) => `<path d="M${r1(x - r * .55)} ${r1(y - r * .1)}q${r1(r * .1)} ${r1(-r * .5)} ${r1(r * .6)} ${r1(-r * .5)}" stroke="#cfeaf3" stroke-width="2" fill="none" stroke-linecap="round"/>`).join('')}</g>
  <path d="M92 124q-8 18-20 20 14 5 28-4 6-6 8-14Zm216 0q8 18 20 20-14 5-28-4-6-6-8-14Z" fill="url(#${p}foot)"/>
  <path d="M56 16q0 17 144 17T344 16q2 74-38 104-10 8-24 8H118q-14 0-24-8Q54 90 56 16Z" fill="url(#${p}tub)"/><path d="M56 16q0 17 144 17T344 16q2 74-38 104-10 8-24 8H118q-14 0-24-8Q54 90 56 16Z" fill="url(#${p}tubside)"/>
  <path d="M54 6q-4 0-4 7 2 26 150 26T350 13q0-7-4-7-6 20-146 20T54 6Z" fill="#fff"/><path d="M52 16q6 22 148 22t148-22" stroke="#c3d6de" stroke-width="2" fill="none"/>
  <path d="M84 52q4 34 24 54" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" opacity=".95"/><path d="M200 74q-13-9-13-18a7 7 0 0 1 13-4 7 7 0 0 1 13 4q0 9-13 18Z" fill="#bfe0ea"/>`
  };
}

function bedroom(p) {
  const quilt = ['#f6c6cf', '#fbe3b0', '#c8dcf2', '#d9cbef', '#cfe8d2'];
  const patches = Array.from({length: 5}, (_, j) => Array.from({length: 9}, (_, i) => {
    const y0 = 26 + j * 23, y1 = y0 + 23, spread = y => 1 + (y - 26) / 900, x = (k, y) => r1(200 + (k - 4.5) * 31.6 * spread(y));
    return `<path d="M${x(i, y0)} ${y0}L${x(i + 1, y0)} ${y0} ${x(i + 1, y1)} ${y1} ${x(i, y1)} ${y1}Z" fill="${quilt[(i * 2 + j * 3) % 5]}"/>` + ((i + j) % 3 ? '' : `<path d="M${x(i + .5, y0)} ${y0 + 18}q-8-6-8-10a4.2 4.2 0 0 1 8-1.5 4.2 4.2 0 0 1 8 1.5q0 4-8 10Z" fill="#fff" opacity=".55"/>`);
  }).join('')).join('');
  return {
    defs: grad(p + 'velvet', [[0, '#a58ad0'], [1, '#7f63ae']]) + grad(p + 'velvet2', [[0, '#b79ddd'], [1, '#9a7ec8']]) + grad(p + 'pillow', [[0, '#ffffff'], [1, '#e2dbf0']]) + grad(p + 'shade2', [[0, '#ffe9b4'], [1, '#f4bf6a']]) + folds(p + 'curtain', '#cdb6e6', '#e9dcf6') + `<clipPath id="${p}pane"><path d="${arch(122, -364, 156, 168)}"/></clipPath>`,
    back: `
  <rect y="-14" width="400" height="14" fill="#f8f2fd"/><path d="M0 -14h400" stroke="#c9b8df" stroke-width="1.5"/>
  <!-- window -->
  <circle class="ch-beam" cx="200" cy="-270" r="160" fill="url(#${p}sunny)"/>
  <path d="${arch(110, -376, 180, 186)}" fill="#fbf6ff"/><path d="${arch(110, -376, 180, 186)}" fill="none" stroke="#c9b8df" stroke-width="1.6"/>
  <g clip-path="url(#${p}pane)">${view(p, 122, -364, 156, 168)}<path d="M132 -196 200 -364h24L156 -196Z" fill="#fff" opacity=".11"/><path d="${arch(122, -364, 156, 168)}" fill="none" stroke="#5b3a6a" stroke-opacity=".28" stroke-width="8"/></g>
  <path d="M200 -364v168M122 -262h156" stroke="#fbf6ff" stroke-width="6"/><path d="M203.5 -362v166M122 -258.5h156" stroke="#c9b8df" stroke-width="1.3"/><rect x="100" y="-198" width="200" height="11" rx="4" fill="#fbf6ff"/>
  <rect x="78" y="-389" width="244" height="6" rx="3" fill="url(#${p}brass)"/><g fill="#eab548"><circle cx="78" cy="-386" r="6"/><circle cx="322" cy="-386" r="6"/></g>
  <path d="M86 -384h66q-4 84-38 124-8 38 2 80-18 5-32 0Z" fill="url(#${p}curtain)"/><path d="M248 -384h66v204q-14 5-32 0 10-42 2-80-34-40-36-124Z" fill="url(#${p}curtain)"/><path d="M84 -264q14 8 30 3m202-3q-14 8-30 3" stroke="#f5c45c" stroke-width="6" fill="none" stroke-linecap="round"/>
  <!-- string of lights -->
  <path d="M-4 -222q52 34 104 8 100 60 200 0 52 26 104-8" stroke="#8d74b3" stroke-width="2" fill="none"/>
  <!-- bedside tables -->
  ${shade(p, 28, 12, 90, 18)}${shade(p, 372, 12, 90, 18)}
  ${[[-12, 1], [340, 0]].map(([x]) => `<path d="M${x + 10} 2v9m52-9v9" stroke="#8f5a38" stroke-width="6" stroke-linecap="round"/><rect x="${x}" y="-60" width="72" height="64" rx="6" fill="url(#${p}wood)"/><rect x="${x - 4}" y="-67" width="80" height="10" rx="4" fill="#e3b384"/><path d="M${x + 7} -51h58v24h-58Zm0 28h58v22h-58Z" fill="#c4865a" stroke="#a56c43" stroke-width="1.5"/><g fill="#f3cd76"><circle cx="${x + 36}" cy="-39" r="3"/><circle cx="${x + 36}" cy="-12" r="3"/></g>`).join('')}
  <g class="ch-lampje"><circle class="ch-glow" cx="26" cy="-116" r="86" fill="url(#${p}lamp)"/><ellipse cx="26" cy="-68" rx="15" ry="4" fill="#8f5a38"/><path d="M26 -70q-13-6-9-18 3-8 9-8t9 8q4 12-9 18Z" fill="#f2b7c4"/><path d="M8 -98h36l-9-34H17Z" fill="url(#${p}shade2)"/><path d="M8 -98h36l-1-5H9Z" fill="#e5a53e" opacity=".5"/></g>
  <g><rect x="352" y="-74" width="42" height="7" rx="2" fill="#7fa9c9"/><rect x="355" y="-81" width="36" height="7" rx="2" fill="#f0bd58"/><path d="M366 -84l-3 4m17-4 3 4" stroke="#5b3a6a" stroke-width="3" stroke-linecap="round"/><circle cx="373" cy="-95" r="13" fill="#ee9fa6"/><circle cx="373" cy="-95" r="9" fill="#fffaf1"/><path d="M373 -100v5l4 3" stroke="#5b3a6a" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M363 -107a5 5 0 0 1 7-3m13 3a5 5 0 0 0-7-3" stroke="#eab548" stroke-width="4" fill="none" stroke-linecap="round"/></g>
  <!-- bed: headboard and pillow -->
  ${shade(p, 200, 20, 330, 40)}
  <path d="M58 60v-160q0-20 22-24 58-14 60-14 28-20 60-20t60 20q2 0 60 14 22 4 22 24V60Z" fill="url(#${p}velvet)"/><path d="M70 40v-134q0-14 16-17 56-13 60-14 24-18 54-18t54 18q4 1 60 14 16 3 16 17V40Z" fill="url(#${p}velvet2)"/>
  <g fill="#8a6dbb">${[[104, -84], [152, -98], [200, -112], [248, -98], [296, -84], [128, -52], [176, -62], [224, -62], [272, -52]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4"/>`).join('')}</g><path d="M104 -84l24 32 24-46 24 36 24-50 24 50 24-36 24 46 24-32" stroke="#a88dd2" stroke-width="2" fill="none" opacity=".8"/>
  <path d="M96 8q-10-58 22-62 82-9 164 0 32 4 22 62Z" fill="url(#${p}pillow)"/><path d="M112 -44q88-12 176 0" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M108 -8q4 12 14 14m170-14q-4 12-14 14" stroke="#cfc3e4" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    front: `<defs>${grad(p + 'dim', [[0, '#5b3a6a', 0], [.7, '#5b3a6a', .05], [1, '#5b3a6a', .3]])}${grad(p + 'round', [[0, '#5b3a6a', .32], [.12, '#5b3a6a', 0], [.88, '#5b3a6a', 0], [1, '#5b3a6a', .32]], 1, 0)}${grad(p + 'sheet', [[0, '#ffffff'], [1, '#e6def3']])}${glow(p + 'under', '#2b1c38', .5)}<clipPath id="${p}bed"><path d="M58 26q0-12 12-12h260q12 0 12 12l6 96q0 16-16 16H68q-16 0-16-16Z"/></clipPath></defs>
  <ellipse cx="200" cy="142" rx="178" ry="17" fill="url(#${p}under)"/>
  <path d="M66 128v16m268-16v16" stroke="#7f63ae" stroke-width="12" stroke-linecap="round"/>
  <g clip-path="url(#${p}bed)"><rect x="40" y="10" width="320" height="140" fill="#f6c6cf"/>${patches}<path d="${[0, 1, 2, 3, 4].map(j => `M40 ${26 + j * 23}h320`).join('')}" stroke="#fff" stroke-width="1.6" stroke-dasharray="5 4" opacity=".8"/><rect x="40" y="10" width="320" height="140" fill="url(#${p}dim)"/><rect x="50" y="10" width="300" height="140" fill="url(#${p}round)"/><path d="M96 40q-10 40-4 92m62-88q-6 40 2 88m92-88q8 40 0 88m58-92q10 40 6 92" stroke="#5b3a6a" stroke-width="3" fill="none" opacity=".1" stroke-linecap="round"/></g>
  <path d="M56 6q-4 14 2 26 20 6 40 1 22-6 44 1 26 7 58 1 30-6 58-1 22 5 44-1 20-5 40-1 6-12 2-26-14-5-34-1-24 5-48 0-30-5-62 0-32 5-60 0-24-5-46 0-20 4-38 1Z" fill="url(#${p}sheet)"/><path d="M58 30q20 6 40 1 22-6 44 1 26 7 58 1 30-6 58-1 22 5 44-1 20-5 40-1" stroke="#c9b8df" stroke-width="2" fill="none"/>`
  };
}

const drawings = {living, kitchen, bath, bedroom};

// The wall and the floor under a room. `wall` and `floor` are ids from the lists above.
function shell(p, wall, floor) {
  const paper = wallpapers[wall] || wallpapers.streep, ground = floors[floor] || floors.eiken;
  return {
    defs: `<pattern id="${p}paper" width="${paper.size[0]}" height="${paper.size[1]}" patternUnits="userSpaceOnUse">${paper.draw}</pattern>`,
    svg: `<rect y="-720" width="400" height="722" fill="${paper.base}"/><rect y="-720" width="400" height="722" fill="url(#${p}paper)"/><rect y="-720" width="400" height="722" fill="url(#${p}high)"/><g>${ground.draw()}</g>`,
    light: `<rect y="-720" width="400" height="722" fill="url(#${p}corner)"/><rect y="0" width="400" height="300" fill="url(#${p}low)"/>`
  };
}
// ---------- Small things that never stop moving ----------
// Snow behind the glass, steam and fairy lights. Each has its own little layer over the room, so the big drawing does
// not have to be painted again for every picture. `glass` is the piece of the window you can see between the curtains.
const glass = {
  living: {box: [46, -288, 116, 168], clip: [[82, -288], [128, -288], [136, -244], [152, -206], [162, -188], [162, -122], [46, -122], [46, -188], [60, -208], [74, -244]]},
  kitchen: {box: [38, -250, 104, 68], clip: [[38, -250], [142, -250], [142, -182], [38, -182]]},
  bath: {box: [276, -292, 84, 84], round: true},
  bedroom: {box: [124, -362, 152, 164], clip: [[152, -362], [248, -362], [254, -322], [270, -284], [276, -270], [276, -198], [124, -198], [124, -270], [130, -284], [146, -322]]}
};
const layer = ([x, y, w, h], name, inner, style = '') => `<svg class="ch-live ${name}" viewBox="${x} ${y} ${w} ${h}" style="--x:${x};--y:${y};--w:${w};--h:${h};${style}" aria-hidden="true" focusable="false">${inner}</svg>`;
function moving(id, p) {
  const {box, clip, round} = glass[id], [x, y, w, h] = box, part = (value, from, size) => r1((value - from) / size * 100) + '%';
  const shape = round ? 'circle(50%)' : `polygon(${clip.map(([a, b]) => part(a, x, w) + ' ' + part(b, y, h)).join(',')})`;
  const snow = layer(box, 'ch-snow', Array.from({length: 13}, (_, i) => `<circle cx="${r1(x + (i * 37 % 100) / 100 * w)}" cy="${y - 4}" r="${1.4 + i % 3 * .7}" fill="#fff" style="--fall:${h + 10}px;animation-duration:${5 + i % 5}s;animation-delay:${r1(-i * 1.1)}s"/>`).join(''), 'clip-path:' + shape);
  const extra = {
    kitchen: () => layer([238, -196, 48, 60], 'ch-steam', '<g fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"><path d="M250 -142q-9-10 0-20t0-20"/><path d="M272 -144q-9-10 0-20t0-20"/></g>'),
    bedroom: () => layer([0, -226, 400, 72], 'ch-fairy', [[20, -209, 0], [50, -199, 1], [80, -204, 2], [120, -204, 1], [150, -192, 2], [182, -185, 0], [216, -185, 1], [250, -192, 2], [280, -204, 0], [320, -204, 2], [350, -199, 0], [380, -209, 1]].map(([a, b, c]) =>
      `<g><circle class="ch-glow" cx="${a}" cy="${b + 7}" r="17" fill="url(#${p}lamp)"/><path d="M${a} ${b}v3" stroke="#8d74b3" stroke-width="3"/><circle cx="${a}" cy="${b + 7}" r="5" fill="${['#ffe08a', '#f9b3c6', '#b5e0f0'][c]}"/></g>`).join(''))
  };
  return snow + (extra[id]?.() || '');
}

export function drawRoom(id, wall, floor) {
  const p = 'ch-' + id + '-', art = drawings[id](p), base = shell(p, wall, floor);
  const svg = (inner, name) => `<svg class="${name}" viewBox="0 -720 400 1020" aria-hidden="true" focusable="false">${inner}</svg>`;
  return {
    back: svg(`<defs>${materials(p)}${base.defs}${art.defs}</defs>${base.svg}${base.light}${art.back}`, 'ch-back'),
    front: art.front ? svg(art.front, 'ch-front') : '',
    live: moving(id, p)
  };
}

// A piece of wallpaper or floor, for the tiles.
export function paperArt(kind, id, name = '') {
  const p = 'cs-' + kind + id + '-';
  if (kind === 'floor') return `<svg class="${name}" viewBox="110 12 180 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">${floors[id].draw(p)}</svg>`;
  const {base, size: [w, h], draw} = wallpapers[id];
  return `<svg class="${name}" viewBox="0 0 110 110" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><defs><pattern id="${p}w" width="${w}" height="${h}" patternUnits="userSpaceOnUse">${draw}</pattern></defs><rect width="110" height="110" fill="${base}"/><rect width="110" height="110" fill="url(#${p}w)"/></svg>`;
}
