// The garden on the home screen and at the top of the Battlepass: painted layers without lines, so the
// outlined cats in front of it stand out. The look follows the week (mood) and light or dark mode.
// Only drawing here; no game data.
import {storm} from './storm.mjs';

const pine = (x, y, s, dark, light, snow) => {
  const side = (top, half, base) => `C${half * .22} ${top + (base - top) * .42} ${half * .62} ${top + (base - top) * .74} ${half} ${base}Q0 ${base + 9} ${-half} ${base}C${-half * .62} ${top + (base - top) * .74} ${-half * .22} ${top + (base - top) * .42} 0 ${top}Z`;
  const cap = (top, half, base) => {
    const low = top + (base - top) * .66, bend = `${top + (base - top) * .42} ${half * .42} ${top + (base - top) * .55} ${half * .56} ${low}`;
    return `M0 ${top}C${half * .22} ${bend}q${-half * .16} 5 ${-half * .28} -1q${-half * .14} 8 ${-half * .28} 0q${-half * .14} 8 ${-half * .28} 0q${-half * .12} 6 ${-half * .28} 1C${-half * .42} ${top + (base - top) * .55} ${-half * .22} ${top + (base - top) * .42} 0 ${top}Z`;
  };
  const tiers = [[-70, 38, -8], [-98, 30, -42], [-122, 21, -74]];
  return `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-5" y="-10" width="10" height="14" rx="3" fill="#7b5a49"/>` +
    tiers.map(([top, half, base], i) => `<path d="M0 ${top}${side(top, half, base)}" fill="${i % 2 ? light : dark}"/>` +
      (snow ? `<path d="${cap(top, half, base)}" fill="${snow}"/>` : '')).join('') + '</g>';
};
const bush = (x, y, s, dark, light) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-6" y="-44" width="12" height="48" rx="5" fill="#8a6650"/><g fill="${dark}"><circle cy="-78" r="40"/><circle cx="-24" cy="-58" r="26"/><circle cx="25" cy="-60" r="25"/></g><circle cx="-9" cy="-88" r="24" fill="${light}"/></g>`;

// A palm tree with a string of lights around its trunk.
const palm = (x, y, s, dark, light, trunk = '#7a4a55') => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-6 2Q-1-50 5-92l7 1Q8-48 7 2Z" fill="${trunk}"/>${[[1, -10], [3, -28], [5, -46], [7, -64], [9, -80]].map(([a, b], i) => `<circle class="bulb" cx="${a}" cy="${b}" r="2.6" fill="${i % 2 ? '#ffe39b' : '#ff9ad0'}"/>`).join('')}<g transform="translate(9 -92)">${[[-150, dark], [-28, dark], [178, light], [2, light], [-122, light], [-60, light], [-90, dark]].map(([turn, fill]) => { const flip = Math.abs(turn) > 90 ? -1 : 1, lean = flip < 0 ? 180 - turn : turn; return `<path transform="scale(${flip} 1) rotate(${lean})" d="M0 0Q22-15 50 5q-9 1-11 5-5-6-10-3-3-4-9-1-8-4-20-6Z" fill="${fill}"/>`; }).join('')}<circle r="4.5" fill="${trunk}"/></g></g>`;

// A bare tree, for the murder mystery week. `edge` is the light that lightning throws on it.
const bare = (x, y, s, color) => `<g transform="translate(${x} ${y}) scale(${s})" fill="none" stroke="${color}" stroke-linecap="round" stroke-linejoin="round"><path d="M-3 6Q-5-26 2-60" stroke-width="10"/><path d="M-13 7q9-3 10-12M9 7q-8-3-9-12" stroke-width="5"/><path d="M0-28Q-15-42-25-68M2-46Q18-56 29-80M2-60Q-4-82-13-100M2-60Q10-84 21-104" stroke-width="5"/><path d="M-13-46Q-28-50-40-46M-21-58Q-34-68-37-84M15-56Q30-60 42-54M23-68Q38-76 42-92M-7-84Q-20-92-24-108M12-84Q26-94 28-112M-1-74Q2-94-2-116" stroke-width="2.6"/><path d="M-30-49q-7-6-9-13M-33-72q-9-2-13-8M31-58q6-6 13-7M34-78q9-1 14 4M-17-94q-10 0-14-5M20-94q10-1 15-6" stroke-width="1.5"/></g>`;

const looks = {
  // The murder mystery week: a storm over the manor. The light mode is the hour before it gets dark.
  moord: {
    day: {sky: ['#2c4756', '#587a83', '#dcc48e'], moon: '#fbf3cf', far: '#6f8a83', mid: '#58756c', near: '#486258', tree: ['#33293f', '#3f3350'], back: ['#546e72', '#5d7879'], wall: '#6a567c', wall2: '#524164', roof: '#382b49', edge: '#8f7aa6', window: '#ffd27a', dark: '#40334f', door: '#8c2740', fence: '#2c2438', rail: '#2c2438', stone: '#8d8799', stone2: '#6f6a80', cloud: ['#3a5563', '#486671', '#5b7a82'], mist: '#e9eddc', path: '#a79f8d'},
    night: {sky: ['#070d15', '#13252f', '#3d4e49'], moon: '#fbf3cf', far: '#1c2f33', mid: '#182829', near: '#142022', tree: ['#0c0a15', '#14101f'], back: ['#17272c', '#1b2d31'], wall: '#2f2742', wall2: '#241d35', roof: '#15111f', edge: '#5b4c7c', window: '#ffca66', dark: '#1a1529', door: '#5d1a2e', fence: '#07060d', rail: '#07060d', stone: '#4d4a5e', stone2: '#3a384a', cloud: ['#0d1922', '#14242e', '#1c313a'], mist: '#9fb5b4', path: '#4f5350'}
  },
  winter: {
    day: {sky: ['#8dbfe0', '#c6e1f0', '#fdeada'], sun: '#fff3d6', far: '#bcd6e9', mid: '#d3e6f2', near: '#e3eff6', tree: ['#4b8f7c', '#5da28d'], back: ['#83b1bb', '#95bfc8'], snow: '#ffffff', wall: '#cb6552', wall2: '#a94b40', roof: '#ffffff', window: '#ffd98a', door: '#5b3440', fence: '#ffffff', rail: '#cddde8', wire: '#5d8a85'},
    night: {sky: ['#0c1530', '#1c2e5d', '#4b6097'], moon: '#fff2cf', far: '#25376a', mid: '#304678', near: '#3b5387', tree: ['#1d4a52', '#28595f'], back: ['#213a65', '#294571'], snow: '#c4d3f0', wall: '#7f3d48', wall2: '#642d3a', roof: '#c4d3f0', window: '#ffcf70', door: '#3a1d2b', fence: '#b4c4e4', rail: '#7a8dba', wire: '#1a2747'}
  },
  // The night of the thirty-first: a blue hour in the light mode, deep night in the dark one.
  eve: {
    day: {sky: ['#3d4c92', '#7f78b8', '#f3b89b'], moon: '#fff2cf', far: '#7c7fb4', mid: '#a3a5cf', near: '#dfe4f3', tree: ['#3c6f78', '#4c8287'], back: ['#5f6f9f', '#6b7cab'], snow: '#eef2fc', wall: '#a9566a', wall2: '#8b4259', roof: '#eef2fc', window: '#ffd98a', door: '#4c2c44', fence: '#f7f5ff', rail: '#b9bcdb', wire: '#565a94', town: ['#565b98', '#4b5190', '#61659f'], lit: '#ffd98a'},
    night: {sky: ['#0a1130', '#1b2560', '#4a4487'], moon: '#fff2cf', far: '#262f67', mid: '#303c78', near: '#3b4988', tree: ['#1d4654', '#285560'], back: ['#222f66', '#2a3972'], snow: '#bfcaf0', wall: '#70374d', wall2: '#58293f', roof: '#bfcaf0', window: '#ffcf70', door: '#331a2b', fence: '#adb9e2', rail: '#7480b6', wire: '#182048', town: ['#1a2255', '#151c49', '#20295f'], lit: '#ffcf70'}
  },
  // The casino street: a purple evening in the light mode, a black one full of neon in the dark one.
  casino: {
    day: {sky: ['#4a2a6e', '#b34a7f', '#f8ab63'], moon: '#fff2cf', far: '#6a3d7e', mid: '#7f4a86', near: '#3f8f69', tree: ['#2f7a63', '#3f9474'], back: ['#5b3a78', '#674484'], wall: '#fff0d2', wall2: '#e9c69a', roof: '#d8303a', window: '#ffd98a', door: '#7a2740', fence: '#ffd057', rail: '#c42a3a', wire: '#8d1f30', town: ['#55306f', '#472763', '#603a7c'], lit: '#ffd98a', trunk: '#7a4a55'},
    night: {sky: ['#12081f', '#321549', '#7a2d62'], moon: '#fff2cf', far: '#2a1540', mid: '#371c50', near: '#1b4f3c', tree: ['#164436', '#1f5a48'], back: ['#251439', '#2d1945'], wall: '#d9b8a6', wall2: '#a9808a', roof: '#a81f35', window: '#ffcf70', door: '#4a1530', fence: '#e8b440', rail: '#a02035', wire: '#6b1426', town: ['#231338', '#1b0e2d', '#2b1844'], lit: '#ffcf70', trunk: '#4a2c3c'}
  },
  garden: {
    day: {sky: ['#9fd3ea', '#cfe9f2', '#fff1dc'], sun: '#fff0c4', far: '#b9d9a8', mid: '#a3cd90', near: '#8fc07d', tree: ['#5c9c62', '#74b274'], back: ['#8fc08d', '#a0cd9b'], wall: '#e08b6a', wall2: '#c26e55', roof: '#8a5a55', window: '#fff1c9', door: '#7a4a44', fence: '#fffaf0', rail: '#e2dccb'},
    night: {sky: ['#101a35', '#233765', '#50618f'], moon: '#fff2cf', far: '#2b4a55', mid: '#2f5550', near: '#345f50', tree: ['#1f4a45', '#2a5a50'], back: ['#25444f', '#2c4e57'], wall: '#7b4a50', wall2: '#653b46', roof: '#4a3547', window: '#ffcf70', door: '#3a2433', fence: '#a9b7c9', rail: '#74839f'}
  }
};
const bulbs = ['#e8434f', '#ffd05a', '#4fb37a', '#58b4e0'];
const starSpots = [[402, 60, 1.6], [455, 28, 1.1], [505, 86, 1.3], [540, 40, 1.8], [588, 22, 1], [640, 62, 1.4], [668, 24, 1.2], [612, 118, 1.2], [790, 44, 1.7], [330, 90, 1.4], [260, 40, 1.6], [880, 70, 1.5], [950, 30, 1.3], [180, 80, 1.2], [1040, 90, 1.5], [95, 50, 1.4], [1120, 44, 1.5]];
let count = 0;

// ---------- The manor of the murder mystery: Landgoed Negen Levens ----------
// Somebody walks past the windows with a candle. Lightning (storm.mjs) lights up everything with the class "lit".
function manorSvg(c, night) {
  const id = 's' + count++, many = (length, draw) => Array.from({length}, (_, i) => draw(i)).join('');
  const arch = (x, y, w, h, on, more = '') => `<path ${on ? 'class="window"' : ''} d="M${x - w / 2} ${y}v${-h + w / 2}q0 ${-w / 2} ${w / 2} ${-w / 2}t${w / 2} ${w / 2}V${y}Z" fill="${on ? c.window : c.dark}" ${more}/><path d="M${x} ${y}v${-h}M${x - w / 2} ${y - h * .45}h${w}" stroke="${c.wall2}" stroke-width="1.7"/>`;
  const glow = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#${id}c)"/>`;
  // Heavy clouds with a flat, darker belly.
  const gust = ([x, y, s, k]) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-78 14q-17-1-16-14 1-12 17-13 1-18 21-20 6-19 28-19 20 0 27 15 9-8 21-5 14 3 16 17 18-2 21 12 3 13-12 17 1 11-12 12H-66q-13 1-12-2Z" fill="${c.cloud[k]}"/><path d="M-94 1q10 9 26 5 14 10 34 4 20 9 38 1 22 8 53-6 2 12-12 13 1 11-12 12H-66q-13 1-12-2-17-1-16-27Z" fill="${c.cloud[Math.max(0, k - 1)]}"/></g>`;
  // The house stands on its own hill, high enough to look over the heads of the cats.
  const house = `<g transform="translate(606 292)">${glow(0, -70, 190)}
    <path d="M-66-150h13v34h-13ZM52-158h14v42H52Z" fill="${c.wall2}"/><path d="M-69-154h19v7h-19ZM49-162h20v7H49Z" fill="${c.roof}"/>
    <path d="M96 2V-66h58V2Z" fill="${c.wall2}"/><path d="M88-64l12-30h50l12 30Z" fill="${c.roof}"/>
    <path d="M-100 2V-92H100V2Z" fill="${c.wall}"/><path d="M46 2V-92h54V2Z" fill="${c.wall2}" opacity=".55"/>
    <path d="M-110-88l22-42H88l22 42Z" fill="${c.roof}"/>
    ${[-64, 64].map(x => `<path d="M${x - 17}-96v-15l17-19 17 19v15Z" fill="${c.wall}"/><path d="M${x - 22}-108l22-26 22 26-4 4-18-20-18 20Z" fill="${c.roof}"/><circle class="window" cx="${x}" cy="-108" r="6.500" fill="${c.window}"/><path d="M${x}-114.500v13M${x - 6.5}-108h13" stroke="${c.wall2}" stroke-width="1.500"/>`).join('')}
    <path d="M-40 2V-104L0-150l40 46V2Z" fill="${c.wall}"/><path d="M0-150l40 46V2H16V-122Z" fill="${c.wall2}" opacity=".5"/><path d="M-50-94 0-157l50 63-6 5L0-144l-44 55Z" fill="${c.roof}"/>
    <path d="M-150 2v-136h46V2Z" fill="${c.wall}"/><path d="M-120 2v-136h16V2Z" fill="${c.wall2}" opacity=".6"/><path d="M-160-130l33-74 33 74q-33 9-66 0Z" fill="${c.roof}"/>
    <g class="vane"><path d="M-127-202v-20" stroke="${c.roof}" stroke-width="3"/><path d="M-146-218q8-7 20-5 6 1 9 4l7-5-2 6 2 6-7-5q-5 4-13 3-10-1-16-4Z" fill="${c.roof}"/></g>
    ${arch(-127, -98, 15, 25, true)}${arch(-127, -60, 15, 27, false)}${arch(-127, -14, 15, 27, true)}
    ${arch(-78, -52, 17, 28, true)}${arch(-56, -52, 17, 28, false)}${arch(-78, -10, 17, 28, true)}${arch(-56, -10, 17, 28, true)}
    ${arch(58, -52, 17, 28, true)}${arch(80, -52, 17, 28, true)}${arch(58, -10, 17, 28, false)}${arch(80, -10, 17, 28, true)}${arch(113, -18, 15, 26, true)}${arch(137, -18, 15, 26, false)}
    <clipPath id="${id}w"><path d="M-17-62v-30q0-17 17-17t17 17v30Z"/></clipPath><path d="M-21-59v-33q0-21 21-21t21 21v33Z" fill="${c.wall2}"/><path d="M-17-62v-30q0-17 17-17t17 17v30Z" fill="${c.window}"/>
    <g clip-path="url(#${id}w)"><g class="walks"><circle cy="-76" cx="13" r="9" fill="#fff6d0" opacity=".9"/><path d="M-9-60v-15q-3-4-2-13l5 4q4-2 8 0l5-4q1 9-2 13v3l7-1v-6h2v12l-9 1v6Z" fill="#241a33"/></g></g>
    <path d="M0-109v47M-17-86h34" stroke="${c.wall2}" stroke-width="2"/>
    <path d="M-24 2v-36q0-3 3-3h42q3 0 3 3V2Z" fill="${c.wall2}"/><path d="M-15 2v-18q0-15 15-15t15 15V2Z" fill="${c.door}"/><path d="M0-31V2" stroke="${c.roof}" stroke-width="1.600"/><circle cx="-4" cy="-12" r="1.700" fill="${c.window}"/><circle cx="4" cy="-12" r="1.700" fill="${c.window}"/>
    ${[-29, 29].map(x => glow(x, -26, 17) + `<path d="M${x - 3.500}-31h7l-1.500 10h-4Z" fill="${c.window}"/>`).join('')}
    <path d="M-30 2h60l7 8h-74Z" fill="${c.stone}"/>
    <g class="lit" fill="none" stroke="#eaf6ff" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><path d="M-160-130l33-74 12 27M-110-88l22-42h38M-50-94 0-157l18 22M52-158h14M88-64l12-30h30M-150 0v-128M-100 0v-86"/></g></g>`;
  const owl = `<g class="owl" transform="translate(413 213)"><path d="M-10 12q-4-24 10-24t10 24q-10 7-20 0Z" fill="${c.wall2}"/><path d="M-9-7l2-8 6 4h2l6-4 2 8Z" fill="${c.wall2}"/><g class="owl-look"><circle cx="-4.200" cy="-3" r="4.300" fill="#ffd75e"/><circle cx="4.200" cy="-3" r="4.300" fill="#ffd75e"/><circle cx="-4.200" cy="-3" r="1.900" fill="#1d1628"/><circle cx="4.200" cy="-3" r="1.900" fill="#1d1628"/></g><path d="M-1.500 1h3L0 4Z" fill="#e8913a"/></g>`;
  // An iron fence with points, stone posts with the nine of the house, and police tape across.
  const bars = many(71, i => { const x = 5 + i * 17; return `<path d="M${x} 378v-46l3-10 3 10v46Z" fill="${c.fence}"/>`; });
  const post = x => `<path d="M${x - 15} 382v-62h30v62Z" fill="${c.stone}"/><path d="M${x + 4} 382v-62h11v62Z" fill="${c.stone2}"/><path d="M${x - 19} 322v-8h38v8Z" fill="${c.stone}"/><circle cx="${x}" cy="304" r="10" fill="${c.stone}"/><path d="M${x + 2} 294.300a10 10 0 0 1 0 19.400q5-9 0-19.400Z" fill="${c.stone2}"/><text x="${x - 1}" y="354" text-anchor="middle" font-family="Gabarito, sans-serif" font-weight="800" font-size="15" fill="${c.stone2}" translate="no">IX</text>`;
  const tape = (d, more = '') => `<g fill="none" ${more}><path d="${d}" stroke="#ffd23e" stroke-width="10"/><path d="${d}" stroke="#2b2436" stroke-width="10" stroke-dasharray="8 13"/></g>`;
  return `<svg class="scene-art manor" viewBox="0 0 1200 420" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
<defs><linearGradient id="${id}a" x2="0" y2="1"><stop stop-color="${c.sky[0]}"/><stop offset=".52" stop-color="${c.sky[1]}"/><stop offset=".86" stop-color="${c.sky[2]}"/></linearGradient>
<radialGradient id="${id}b"><stop stop-color="#fff4cf" stop-opacity="${night ? .55 : .75}"/><stop offset="1" stop-color="#fff4cf" stop-opacity="0"/></radialGradient>
<radialGradient id="${id}c"><stop stop-color="#ffcf74" stop-opacity="${night ? .5 : .42}"/><stop offset="1" stop-color="#ffcf74" stop-opacity="0"/></radialGradient>
<linearGradient id="${id}m" x2="0" y2="1"><stop stop-color="${c.mist}" stop-opacity="0"/><stop offset=".5" stop-color="${c.mist}" stop-opacity="${night ? .2 : .42}"/><stop offset="1" stop-color="${c.mist}" stop-opacity="0"/></linearGradient></defs>
<rect y="-700" width="1200" height="701" fill="${c.sky[0]}"/><rect width="1200" height="420" fill="url(#${id}a)"/>
<circle cx="735" cy="96" r="96" fill="url(#${id}b)"/><circle cx="735" cy="96" r="29" fill="${c.moon}"/><circle cx="726" cy="89" r="5.500" fill="#e6d7a4"/><circle cx="744" cy="106" r="3.600" fill="#e6d7a4"/>
<g class="cloud">${[[812, 134, .72, 2], [330, 120, .8, 2], [980, 128, .9, 2], [180, 140, .9, 2]].map(gust).join('')}</g>
<g class="bolt"><path d="M556 58 534 116l18-4-24 54 54-72-21 3 21-39Z" fill="#fff8d6"/><path d="M546 112l22 26-8 1 13 22M574 70l18 22-6 1 12 19" fill="none" stroke="#fff8d6" stroke-width="3" stroke-linejoin="round"/></g>
<g class="cloud">${[[560, 62, .98, 1], [900, 72, 1.1, 1], [400, 72, 1.05, 1], [1080, 76, 1.1, 1], [220, 70, 1.1, 1]].map(gust).join('')}</g>
<g class="cloud">${[[660, 10, 1.25, 0], [470, 4, 1.35, 0], [850, 6, 1.45, 0], [280, 8, 1.5, 0], [1050, 4, 1.5, 0], [100, 10, 1.5, 0]].map(gust).join('')}</g>
<g class="flight" fill="${c.roof}"><path d="M0 0q5-9 13-7 1-4 3-1h3q2-3 3 1 8-2 13 7-6-3-9 1-4-3-8 3-5-6-9-3-3-4-9-1Z"/><path transform="translate(46 -18) scale(.75)" d="M0 0q5-9 13-7 1-4 3-1h3q2-3 3 1 8-2 13 7-6-3-9 1-4-3-8 3-5-6-9-3-3-4-9-1Z"/><path transform="translate(38 16) scale(.6)" d="M0 0q5-9 13-7 1-4 3-1h3q2-3 3 1 8-2 13 7-6-3-9 1-4-3-8 3-5-6-9-3-3-4-9-1Z"/></g>
<path d="M0 300q120-52 270-22t250-18 240 6 220-20 220 38v170H0Z" fill="${c.far}"/>
${bare(300, 292, .62, c.back[0])}${bare(352, 296, .5, c.back[1])}${bare(845, 286, .6, c.back[0])}${bare(900, 290, .48, c.back[1])}${bare(1010, 286, .6, c.back[0])}${bare(200, 296, .5, c.back[1])}
<path d="M300 330q120-40 306-46t330 44v90H300Z" fill="${c.mid}"/><path d="M0 334q170-44 360-16t330-4 280 2 230 6v110H0Z" fill="${c.mid}"/>
${house}
<path d="M592 300h28q-6 22 22 34t60 90H500q20-60 62-86 34-18 30-38Z" fill="${c.path}" opacity=".7"/>
<rect class="mist" x="-200" y="270" width="1600" height="60" fill="url(#${id}m)"/>
${bare(424, 352, 1.4, c.tree[0])}${owl}${bare(806, 350, 1.15, c.tree[0])}${bare(905, 352, .9, c.tree[1])}${bare(300, 350, .95, c.tree[1])}
<path d="M0 356q200-30 420-12t380-6 400 8v80H0Z" fill="${c.near}"/>
<path d="M0 340h1200v4H0ZM0 366h1200v4H0Z" fill="${c.rail}"/>${bars}${post(462)}${post(748)}${post(180)}${post(1030)}
${tape('M196 350Q320 372 446 344')}${tape('M764 344Q900 374 1014 340')}
<rect class="mist late" x="-200" y="322" width="1600" height="56" fill="url(#${id}m)"/></svg>`.replace(/(\.\d*?[1-9])0+(?=[^\d])/g, '$1');
}

export function sceneSvg({mood = '', night = false} = {}) {
  if (mood === 'moord') return manorSvg(looks.moord[night ? 'night' : 'day'], night);
  const casino = mood === 'casino', eve = mood === 'oudjaar', christmas = mood === 'kerst', winter = christmas || eve, c = looks[casino ? 'casino' : eve ? 'eve' : winter ? 'winter' : 'garden'][night ? 'night' : 'day'], dark = night || eve || casino;
  const tree = winter ? pine : casino ? (x, y, s, a, b) => palm(x, y, s, a, b, c.trunk) : bush, snow = winter ? c.snow : '', id = 's' + count++;
  const range = (length, draw) => Array.from({length}, (_, i) => draw(i)).join('');
  const pickets = range(46, i => {
    const x = 18 + i * 26;
    return `<path d="M${x} 372v-44l7-9 7 9v44Z" fill="${c.fence}"/>` + (winter ? `<path d="m${x - 1.5} 330 8.5-11.5 8.5 11.5q-4 3-8.5 1t-8.5-1Z" fill="${snow}"/>` : '');
  });
  // In the Christmas week a string of lights hangs along the fence; at New Year they are all gold.
  const lights = winter ? range(23, i => {
    const x = 25 + i * 52;
    return `<path d="M${x} 336q26 17 52 0" fill="none" stroke="${c.wire}" stroke-width="1.6"/>` + [13, 26, 39].map((d, k) => {
      const y = k === 1 ? 347.5 : 345.4, fill = eve ? '#ffd97a' : bulbs[(i * 3 + k) % 4];
      return (dark ? `<circle cx="${x + d}" cy="${y}" r="10" fill="${fill}" opacity=".24"/>` : '') + `<circle class="bulb" cx="${x + d}" cy="${y}" r="3.3" fill="${fill}"/>`;
    }).join('');
  }) : '';
  const trim = christmas ? [[-14, -22, 0], [10, -17, 1], [26, -14, 2], [-28, -13, 3], [-9, -52, 2], [12, -56, 3], [-19, -48, 1], [4, -84, 0], [-8, -92, 1]].map(([x, y, k]) =>
    (night ? `<circle cx="${x}" cy="${y}" r="8" fill="${bulbs[k]}" opacity=".25"/>` : '') + `<circle class="bulb" cx="${x}" cy="${y}" r="3.1" fill="${bulbs[k]}"/>`).join('') +
    '<path d="m0-134 3.4 7.2 7.9 1-5.8 5.5 1.5 7.8-7-3.9-7 3.9 1.5-7.8-5.8-5.5 7.9-1Z" fill="#ffd05a"/>' : '';
  const cloud = (x, y, s) => `<g class="cloud"><g transform="translate(${x} ${y}) scale(${s})" fill="#fff" opacity="${eve || casino ? .16 : night ? .1 : .72}"><circle cx="-26" cy="0" r="14"/><circle cx="-6" cy="-9" r="20"/><circle cx="19" cy="-3" r="16"/><rect x="-42" y="-4" width="80" height="18" rx="9"/></g></g>`;
  const clouds = cloud(560, 92, .9) + cloud(676, 60, .62) + cloud(330, 70, .8) + cloud(930, 88, .95);
  // Two reindeer and a sleigh with a sack; birds by day; a falling star by night.
  const deer = x => `<g transform="translate(${x} 0)"><path d="M0 0q9-4 19-1l7-8q5-3 7 1l3 3-7 3-5 7-3 3 5 8-2 1-7-8H8l-6 7-2-1 3-8q-5-2-3-7Z"/><path d="m28-9-3-8m0 4-4-2m9 6 2-8m0 4 4-2" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></g>`;
  // The town behind the hills, with stepped gables and a church that shows midnight.
  const house = (x, w, h, step, color) => `<path d="M${x} 300V${300 - h}` + (step ? `h${w * .18}v-7h${w * .16}v-7h${w * .32}v7h${w * .16}v7h${w * .18}` : `l${w / 2}-${w * .5} ${w / 2} ${w * .5}`) + `V300Z" fill="${color}"/>` +
    [0, 1, 2].flatMap(row => [0, 1].map(col => row * 15 + 12 < h && (x * 7 + row * 5 + col * 3) % 4 ? `<rect x="${x + w * (.22 + col * .34)}" y="${300 - h + 8 + row * 15}" width="${w * .2}" height="8" rx="1" fill="${c.lit}" opacity=".85"/>` : '')).join('');
  const town = eve ? `<g class="town">` + [[318, 26, 58, 1], [346, 22, 46, 0], [370, 28, 66, 1], [400, 22, 52, 1], [424, 26, 44, 0], [452, 24, 60, 1], [478, 28, 48, 1], [508, 22, 40, 0], [626, 26, 42, 1], [654, 22, 54, 0], [742, 26, 50, 1], [770, 24, 62, 1], [796, 28, 46, 0], [826, 24, 58, 1], [852, 26, 44, 1], [250, 30, 50, 1], [282, 32, 42, 0], [882, 28, 52, 1], [914, 24, 40, 0]].map(([x, w, h, step], i) => house(x, w, h, step, c.town[i % 3])).join('') +
    `<path d="M694 300v-88l17-40 17 40v88Z" fill="${c.town[1]}"/><path d="M711 172v-14m-5 5h10" stroke="${c.lit}" stroke-width="2"/><circle cx="711" cy="224" r="10" fill="${c.lit}"/><path d="M711 224v-7.5M711 224v-5.5" stroke="#3b2630" stroke-width="1.8" stroke-linecap="round"/></g>` : '';
  const firework = ([x, y, r, color, wait]) => `<g class="boom" style="--w:${wait}s"><path d="${range(12, i => { const a = i * Math.PI / 6, far = i % 2 ? .78 : 1; return `M${(x + Math.cos(a) * r * .3).toFixed(1)} ${(y + Math.sin(a) * r * .3).toFixed(1)}L${(x + Math.cos(a) * r * far).toFixed(1)} ${(y + Math.sin(a) * r * far).toFixed(1)}`; })}" stroke="${color}" stroke-width="3" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="3" fill="#fff"/></g>`;
  const sparkling = eve ? [[430, 96, 38, '#ffd34f', 0], [566, 52, 30, '#ff8fb0', 1.7], [668, 104, 34, '#8fe6d6', 3.1], [782, 66, 40, '#ffd34f', 4.4], [500, 150, 24, '#c9b2ff', 5.5], [340, 60, 32, '#8fc4ff', 2.4], [880, 130, 30, '#ff8fb0', .9], [210, 100, 36, '#ffd34f', 3.8], [1010, 80, 36, '#8fe6d6', 5]].map(firework).join('') : '';
  const flight = eve || casino ? '' : winter ? `<g class="flight" fill="currentColor" color="${night ? '#e9d9b0' : '#5b4a63'}">${deer(84)}${deer(46)}<path d="M112 3 24 6" stroke="currentColor" stroke-width="1"/><path d="M-26-9q-2 14 10 15h30q9-1 10-12l-7 2q-2 5-9 4-9-1-11-7Z"/><path d="M-28 12h48q7 0 8-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M-22-9q-4-15 9-15 11 1 9 15Z"/><path d="M5-4q0-11 6-11t6 10Z"/><circle cx="11" cy="-18" r="4"/><path d="m7-20 5-7 5 6 3 4-5-2Z"/></g>`
    : night ? '' : '<g class="flight" fill="none" stroke="#5b4a63" stroke-width="2.4" stroke-linecap="round"><path d="M0 0q7-8 12 0 6-8 13 0M34 14q6-7 10 0 5-7 11 0M30-16q5-6 9 0 5-6 9 0"/></g>';
  const star = dark ? '<path class="falling" d="m500 40-44-20" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>' : '';
  // The casino week: towers full of windows, a big wheel, neon signs and searchlights. A velvet rope instead of the fence.
  const tower = (x, w, h, color) => `<path d="M${x} 300V${300 - h}q0-6 6-6h${w - 12}q6 0 6 6V300Z" fill="${color}"/>` + range(Math.floor((h - 16) / 13), row => range(Math.floor((w - 8) / 10), col => (x * 3 + row * 7 + col * 5) % 5 > 1 ? `<rect x="${x + 6 + col * 10}" y="${306 - h + row * 13}" width="5.5" height="6.5" rx="1" fill="${c.lit}" opacity=".8"/>` : ''));
  const neon = (d, color, more = '') => `<g fill="none" stroke-linecap="round" stroke-linejoin="round" ${more}><path d="${d}" stroke="${color}" stroke-width="9" opacity=".28"/><path d="${d}" stroke="${color}" stroke-width="3.6"/><path d="${d}" stroke="#fff" stroke-width="1.2" opacity=".85"/></g>`;
  const beam = (x, turn, wait) => `<g transform="translate(${x} 250) rotate(${turn})"><path class="beam" style="--w:${wait}s" d="M-4 0-46-330H46L4 0Z" fill="url(#${id}d)"/></g>`;
  const big = casino ? `<g transform="translate(742 226)"><path d="M0 0-22 74M0 0 22 74" stroke="${c.town[2]}" stroke-width="5"/><g class="big-wheel"><circle r="42" fill="none" stroke="#ff7fc4" stroke-width="3"/><circle r="33" fill="none" stroke="#7fe3f5" stroke-width="1.6"/><path d="${range(8, i => { const a = i * Math.PI / 4; return `M0 0L${(Math.cos(a) * 42).toFixed(1)} ${(Math.sin(a) * 42).toFixed(1)}`; })}" stroke="#ff9ad0" stroke-width="1.6"/>${range(8, i => { const a = i * Math.PI / 4; return `<circle cx="${(Math.cos(a) * 42).toFixed(1)}" cy="${(Math.sin(a) * 42).toFixed(1)}" r="5" fill="${['#ffd34f', '#ff6b74', '#7fe3f5', '#8fe0a8'][i % 4]}"/>`; })}</g><circle r="5" fill="#ffd34f"/></g>` : '';
  const street = casino ? `<g class="town">` + [[196, 34, 78], [236, 26, 110], [268, 36, 62], [310, 28, 96], [344, 34, 126], [384, 30, 74], [420, 34, 104], [462, 40, 142], [508, 26, 70], [628, 28, 88], [662, 36, 118], [784, 34, 92], [822, 30, 132], [858, 38, 78], [902, 28, 108], [936, 34, 66]].map(([x, w, h], i) => tower(x, w, h, c.town[i % 3])).join('') + '</g>' +
    neon('M463 130h9q-5 7-6 14M477 130h9q-5 7-6 14M491 130h9q-5 7-6 14', '#ff6b9f', 'class="window"') + neon('M680 169q-13-10-9-17 5-5 9 1 4-6 9-1 4 7-9 17Z', '#ff5d74') + neon('M837 152q9 7 8 13-3 5-7 1l3 6h-8l3-6q-4 4-7-1-1-6 8-13Z', '#7fe3f5', 'class="window"') + neon('M361 158l9 13-9 13-9-13Z', '#ffd34f') + big : '';
  const palace = casino ? `<g transform="translate(556 314)"><ellipse cy="-30" rx="150" ry="110" fill="url(#${id}c)"/><path d="M-78 0v-52h156V0Z" fill="${c.wall}"/><path d="M78-52V0H30v-52Z" fill="${c.wall2}" opacity=".55"/><path d="M-34-62q0-44 34-46 34 2 34 46Z" fill="${c.roof}"/><path d="M-12-106Q-26-92-26-62M12-106Q26-92 26-62M0-108v46" stroke="#fff" stroke-width="2" opacity=".3" fill="none"/><path d="M0-108v-13" stroke="${c.fence}" stroke-width="3" stroke-linecap="round"/><path d="M0-138q9 7 8 13-3 5-7 1l3 5h-8l3-5q-4 4-7-1-1-6 8-13Z" fill="${c.fence}"/>
    <path d="M-86-52h172l-6-12H-80Z" fill="${c.roof}"/><rect x="-62" y="-76" width="124" height="27" rx="8" fill="#2a1540"/><rect x="-58.5" y="-72.5" width="117" height="20" rx="5.5" fill="none" stroke="#ff7fc4" stroke-width="1.8"/><text y="-56" text-anchor="middle" font-family="Gabarito, sans-serif" font-weight="800" font-size="19" letter-spacing="2.5" fill="#ffe08a" translate="no">CASINO</text>
    ${range(15, i => `<circle class="bulb" cx="${-77 + i * 11}" cy="-46" r="2.3" fill="#fff0b0"/>`)}${[-60, -38, 38, 60].map(x => `<path class="window" d="M${x - 7}-10v-18q0-8 7-8t7 8v18Z" fill="${c.window}"/>`).join('')}<path d="M-19 0v-28q0-10 19-10t19 10V0Z" fill="${c.door}"/><path d="M0-37V0" stroke="${c.fence}" stroke-width="1.6"/><circle cx="-4" cy="-15" r="1.8" fill="${c.fence}"/><circle cx="4" cy="-15" r="1.8" fill="${c.fence}"/><path d="M-19 0h38l16 26h-70Z" fill="${c.rail}"/><path d="M-19 0h5l-14 26h-7ZM19 0h-5l14 26h7Z" fill="${c.fence}" opacity=".8"/></g>` : '';
  const rope = casino ? range(23, i => { const x = 25 + i * 52; return `<path d="M${x} 341q26 32 52 0" fill="none" stroke="${c.wire}" stroke-width="7" stroke-linecap="round"/><path d="M${x} 339.5q26 32 52 0" fill="none" stroke="${c.rail}" stroke-width="5" stroke-linecap="round"/>`; }) + range(24, i => { const x = 25 + i * 52; return `<path d="M${x - 9} 374q0-5 9-5t9 5Z" fill="${c.fence}"/><path d="M${x} 371V335" stroke="${c.fence}" stroke-width="4.5"/><circle cx="${x}" cy="331" r="5.5" fill="${c.fence}"/><circle cx="${x - 1.5}" cy="329.5" r="1.6" fill="#fff" opacity=".8"/>`; }) : '';
  const back = [[300, 282, .5], [336, 290, .62], [516, 270, .44], [646, 264, .42], [672, 268, .52], [820, 270, .5], [852, 276, .62], [1010, 268, .5]];
  return `<svg class="scene-art" viewBox="0 0 1200 420" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
<defs><linearGradient id="${id}a" x2="0" y2="1"><stop stop-color="${c.sky[0]}"/><stop offset=".55" stop-color="${c.sky[1]}"/><stop offset="1" stop-color="${c.sky[2]}"/></linearGradient>
<radialGradient id="${id}b"><stop stop-color="#fff4da" stop-opacity="${dark ? .45 : .9}"/><stop offset="1" stop-color="#fff4da" stop-opacity="0"/></radialGradient>
<radialGradient id="${id}c"><stop stop-color="#ffd27a" stop-opacity="${night ? .8 : .4}"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></radialGradient>${casino ? `<linearGradient id="${id}d" x2="0" y1="1" y2="0"><stop stop-color="#fff6d8" stop-opacity=".5"/><stop offset="1" stop-color="#fff6d8" stop-opacity="0"/></linearGradient>` : ''}</defs>
<rect y="-700" width="1200" height="701" fill="${c.sky[0]}"/><rect width="1200" height="420" fill="url(#${id}a)"/>` +
  (dark ? `<g fill="#fff" opacity=".85">${starSpots.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g><circle cx="722" cy="112" r="80" fill="url(#${id}b)"/><circle cx="722" cy="112" r="24" fill="${c.moon}"/><circle cx="714" cy="106" r="4.5" fill="#efdcae"/><circle cx="729" cy="120" r="3" fill="#efdcae"/>`
    : `<circle cx="716" cy="176" r="125" fill="url(#${id}b)"/><circle cx="716" cy="176" r="26" fill="${c.sun}"/>`) +
clouds + star + flight + sparkling + (casino ? beam(476, -14, 0) + beam(640, 12, -4) : '') +
`<path d="M0 292q120-60 270-28t250-20 240 6 220-22 220 40v170H0Z" fill="${c.far}"/>` +
  town + street + (casino ? '' : back.map(([x, y, s]) => tree(x, y, s, c.back[0], c.back[1], winter ? c.mid : '')).join('')) +
`<path d="M0 330q170-54 360-26t330-10 280 4 230 6v116H0Z" fill="${c.mid}"/>
` + (casino ? palace : `<g transform="translate(578 312) scale(.78)"><circle cx="-15" cy="-31" r="92" fill="url(#${id}c)"/><g class="smoke" fill="#fff" opacity="${night ? .16 : .55}"><circle cx="38" cy="-100" r="6"/><circle cx="44" cy="-114" r="8"/><circle cx="53" cy="-131" r="10"/></g><path d="M30-86h15v30H30Z" fill="${c.wall2}"/>` + (winter ? `<path d="M27-90h21v7q-10 3-21 0Z" fill="${snow}"/>` : '') +
`<path d="M-46 2v-54L0-88l46 36V2Z" fill="${c.wall}"/><path d="M0-88 46-52V2H8Z" fill="${c.wall2}" opacity=".5"/><path d="M-60-46 0-96l60 50q-6 9-13 4L0-80l-47 38q-7 5-13-4Z" fill="${c.roof}"/><rect class="window" x="-27" y="-43" width="24" height="24" rx="4" fill="${c.window}"/><path d="M-15-43v24M-27-31h24" stroke="${c.wall2}" stroke-width="2.6"/><path d="M8 2v-32q0-9 9-9t9 9V2Z" fill="${c.door}"/><circle cx="22" cy="-14" r="1.9" fill="${c.window}"/></g>`) +
  tree(352, 346, .9, c.tree[1], c.tree[0], snow) + tree(440, 346, 1.55, c.tree[0], c.tree[1], snow) + `<g transform="translate(440 346) scale(1.55)">${trim}</g>` + tree(812, 344, 1.1, c.tree[0], c.tree[1], snow) + tree(884, 348, .8, c.tree[1], c.tree[0], snow) +
`<path d="M0 352q200-34 420-14t380-6 400 8v80H0Z" fill="${c.near}"/>${casino ? rope : `<path d="M0 340h1200v6H0ZM0 358h1200v6H0Z" fill="${c.rail}"/>${pickets}${lights}`}</svg>`.replace(/(\.\d*?[1-9])0+(?=[^\d])/g, '$1');
}

// Slow, sparse snow in front of the garden. Rests when the page or the garden is out of sight.
function snowfall(canvas) {
  const ctx = canvas.getContext('2d'), still = matchMedia('(prefers-reduced-motion: reduce)');
  const flakes = Array.from({length: 44}, () => ({x: Math.random(), y: Math.random(), r: .9 + Math.random() ** 2 * 2.3, sway: Math.random() * 6.3}));
  let last = 0, timer = 0, w = 0, h = 0, ratio = 1;
  function draw(now) {
    timer = 0;
    if (!w || !h || !canvas.isConnected) return;
    // It falls so slowly that half of the pictures is enough. That leaves the phone time for the cats.
    if (now - last < 30) { timer = requestAnimationFrame(draw); return; }
    const step = Math.min(60, now - last) / 1000;
    last = now;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#fff';
    for (const flake of flakes) {
      flake.y += (9 + flake.r * 9) * step / h;
      if (flake.y > 1.03) { flake.y = -.03; flake.x = Math.random(); }
      ctx.globalAlpha = .45 + flake.r * .16;
      ctx.beginPath();
      ctx.arc((flake.x * w + Math.sin(now / 1700 + flake.sway) * flake.r * 4 + w) % w, flake.y * h, flake.r, 0, 6.3);
      ctx.fill();
    }
    if (!still.matches) timer = requestAnimationFrame(draw);
  }
  // Out of sight it has no size: then the snow stops by itself, and it starts again when the garden is back.
  new ResizeObserver(([{contentRect}]) => {
    w = contentRect.width;
    h = contentRect.height;
    if (!w || !h) return;
    ratio = Math.min(2, devicePixelRatio || 1);
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
    last = 0;
    timer ||= requestAnimationFrame(draw);
  }).observe(canvas);
}

export function mountScene(host, {mood, night, falling = true} = {}) {
  if (!host) return;
  const look = [mood, night, falling].join();
  if (host.dataset.look === look) return;
  host.dataset.look = look;
  host.innerHTML = sceneSvg({mood, night});
  if (mood === 'moord' && falling) storm(host, night);
  if (mood === 'kerst' && falling) {
    const canvas = document.createElement('canvas');
    canvas.className = 'scene-snow';
    host.append(canvas);
    snowfall(canvas);
  }
}
// Keeps the garden in step with this week's mood and with light or dark mode.
export function followScene(host, options) {
  const root = document.documentElement;
  // A garden you chose yourself (extras.mjs) goes before the one of this week.
  const paint = () => mountScene(host, {mood: root.dataset.garden || root.dataset.seasonMood || '', night: root.dataset.theme === 'dark', ...options});
  paint();
  new MutationObserver(paint).observe(root, {attributes: true, attributeFilter: ['data-theme', 'data-season-mood', 'data-garden']});
}
