// The garden on the home screen and at the top of the Battlepass: painted layers without lines, so the
// outlined cats in front of it stand out. The look follows the week (mood) and light or dark mode.
// Only drawing here; no game data.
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

const looks = {
  winter: {
    day: {sky: ['#8dbfe0', '#c6e1f0', '#fdeada'], sun: '#fff3d6', far: '#bcd6e9', mid: '#d3e6f2', near: '#e3eff6', tree: ['#4b8f7c', '#5da28d'], back: ['#83b1bb', '#95bfc8'], snow: '#ffffff', wall: '#cb6552', wall2: '#a94b40', roof: '#ffffff', window: '#ffd98a', door: '#5b3440', fence: '#ffffff', rail: '#cddde8', wire: '#5d8a85'},
    night: {sky: ['#0c1530', '#1c2e5d', '#4b6097'], moon: '#fff2cf', far: '#25376a', mid: '#304678', near: '#3b5387', tree: ['#1d4a52', '#28595f'], back: ['#213a65', '#294571'], snow: '#c4d3f0', wall: '#7f3d48', wall2: '#642d3a', roof: '#c4d3f0', window: '#ffcf70', door: '#3a1d2b', fence: '#b4c4e4', rail: '#7a8dba', wire: '#1a2747'}
  },
  // The night of the thirty-first: a blue hour in the light mode, deep night in the dark one.
  eve: {
    day: {sky: ['#3d4c92', '#7f78b8', '#f3b89b'], moon: '#fff2cf', far: '#7c7fb4', mid: '#a3a5cf', near: '#dfe4f3', tree: ['#3c6f78', '#4c8287'], back: ['#5f6f9f', '#6b7cab'], snow: '#eef2fc', wall: '#a9566a', wall2: '#8b4259', roof: '#eef2fc', window: '#ffd98a', door: '#4c2c44', fence: '#f7f5ff', rail: '#b9bcdb', wire: '#565a94', town: ['#565b98', '#4b5190', '#61659f'], lit: '#ffd98a'},
    night: {sky: ['#0a1130', '#1b2560', '#4a4487'], moon: '#fff2cf', far: '#262f67', mid: '#303c78', near: '#3b4988', tree: ['#1d4654', '#285560'], back: ['#222f66', '#2a3972'], snow: '#bfcaf0', wall: '#70374d', wall2: '#58293f', roof: '#bfcaf0', window: '#ffcf70', door: '#331a2b', fence: '#adb9e2', rail: '#7480b6', wire: '#182048', town: ['#1a2255', '#151c49', '#20295f'], lit: '#ffcf70'}
  },
  garden: {
    day: {sky: ['#9fd3ea', '#cfe9f2', '#fff1dc'], sun: '#fff0c4', far: '#b9d9a8', mid: '#a3cd90', near: '#8fc07d', tree: ['#5c9c62', '#74b274'], back: ['#8fc08d', '#a0cd9b'], wall: '#e08b6a', wall2: '#c26e55', roof: '#8a5a55', window: '#fff1c9', door: '#7a4a44', fence: '#fffaf0', rail: '#e2dccb'},
    night: {sky: ['#101a35', '#233765', '#50618f'], moon: '#fff2cf', far: '#2b4a55', mid: '#2f5550', near: '#345f50', tree: ['#1f4a45', '#2a5a50'], back: ['#25444f', '#2c4e57'], wall: '#7b4a50', wall2: '#653b46', roof: '#4a3547', window: '#ffcf70', door: '#3a2433', fence: '#a9b7c9', rail: '#74839f'}
  }
};
const bulbs = ['#e8434f', '#ffd05a', '#4fb37a', '#58b4e0'];
const starSpots = [[402, 60, 1.6], [455, 28, 1.1], [505, 86, 1.3], [540, 40, 1.8], [588, 22, 1], [640, 62, 1.4], [668, 24, 1.2], [612, 118, 1.2], [790, 44, 1.7], [330, 90, 1.4], [260, 40, 1.6], [880, 70, 1.5], [950, 30, 1.3], [180, 80, 1.2], [1040, 90, 1.5], [95, 50, 1.4], [1120, 44, 1.5]];
let count = 0;

export function sceneSvg({mood = '', night = false} = {}) {
  const eve = mood === 'oudjaar', christmas = mood === 'kerst', winter = christmas || eve, c = looks[eve ? 'eve' : winter ? 'winter' : 'garden'][night ? 'night' : 'day'], dark = night || eve;
  const tree = winter ? pine : bush, snow = winter ? c.snow : '', id = 's' + count++;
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
  const cloud = (x, y, s) => `<g class="cloud"><g transform="translate(${x} ${y}) scale(${s})" fill="#fff" opacity="${eve ? .16 : night ? .1 : .72}"><circle cx="-26" cy="0" r="14"/><circle cx="-6" cy="-9" r="20"/><circle cx="19" cy="-3" r="16"/><rect x="-42" y="-4" width="80" height="18" rx="9"/></g></g>`;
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
  const flight = eve ? '' : winter ? `<g class="flight" fill="currentColor" color="${night ? '#e9d9b0' : '#5b4a63'}">${deer(84)}${deer(46)}<path d="M112 3 24 6" stroke="currentColor" stroke-width="1"/><path d="M-26-9q-2 14 10 15h30q9-1 10-12l-7 2q-2 5-9 4-9-1-11-7Z"/><path d="M-28 12h48q7 0 8-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M-22-9q-4-15 9-15 11 1 9 15Z"/><path d="M5-4q0-11 6-11t6 10Z"/><circle cx="11" cy="-18" r="4"/><path d="m7-20 5-7 5 6 3 4-5-2Z"/></g>`
    : night ? '' : '<g class="flight" fill="none" stroke="#5b4a63" stroke-width="2.4" stroke-linecap="round"><path d="M0 0q7-8 12 0 6-8 13 0M34 14q6-7 10 0 5-7 11 0M30-16q5-6 9 0 5-6 9 0"/></g>';
  const star = dark ? '<path class="falling" d="m500 40-44-20" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>' : '';
  const back = [[300, 282, .5], [336, 290, .62], [516, 270, .44], [646, 264, .42], [672, 268, .52], [820, 270, .5], [852, 276, .62], [1010, 268, .5]];
  return `<svg class="scene-art" viewBox="0 0 1200 420" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
<defs><linearGradient id="${id}a" x2="0" y2="1"><stop stop-color="${c.sky[0]}"/><stop offset=".55" stop-color="${c.sky[1]}"/><stop offset="1" stop-color="${c.sky[2]}"/></linearGradient>
<radialGradient id="${id}b"><stop stop-color="#fff4da" stop-opacity="${dark ? .45 : .9}"/><stop offset="1" stop-color="#fff4da" stop-opacity="0"/></radialGradient>
<radialGradient id="${id}c"><stop stop-color="#ffd27a" stop-opacity="${night ? .8 : .4}"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></radialGradient></defs>
<rect y="-700" width="1200" height="701" fill="${c.sky[0]}"/><rect width="1200" height="420" fill="url(#${id}a)"/>` +
  (dark ? `<g fill="#fff" opacity=".85">${starSpots.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g><circle cx="722" cy="112" r="80" fill="url(#${id}b)"/><circle cx="722" cy="112" r="24" fill="${c.moon}"/><circle cx="714" cy="106" r="4.5" fill="#efdcae"/><circle cx="729" cy="120" r="3" fill="#efdcae"/>`
    : `<circle cx="716" cy="176" r="125" fill="url(#${id}b)"/><circle cx="716" cy="176" r="26" fill="${c.sun}"/>`) +
clouds + star + flight + sparkling +
`<path d="M0 292q120-60 270-28t250-20 240 6 220-22 220 40v170H0Z" fill="${c.far}"/>` +
  town + back.map(([x, y, s]) => tree(x, y, s, c.back[0], c.back[1], winter ? c.mid : '')).join('') +
`<path d="M0 330q170-54 360-26t330-10 280 4 230 6v116H0Z" fill="${c.mid}"/>
<g transform="translate(578 312) scale(.78)"><circle cx="-15" cy="-31" r="92" fill="url(#${id}c)"/><g class="smoke" fill="#fff" opacity="${night ? .16 : .55}"><circle cx="38" cy="-100" r="6"/><circle cx="44" cy="-114" r="8"/><circle cx="53" cy="-131" r="10"/></g><path d="M30-86h15v30H30Z" fill="${c.wall2}"/>` + (winter ? `<path d="M27-90h21v7q-10 3-21 0Z" fill="${snow}"/>` : '') +
`<path d="M-46 2v-54L0-88l46 36V2Z" fill="${c.wall}"/><path d="M0-88 46-52V2H8Z" fill="${c.wall2}" opacity=".5"/><path d="M-60-46 0-96l60 50q-6 9-13 4L0-80l-47 38q-7 5-13-4Z" fill="${c.roof}"/><rect class="window" x="-27" y="-43" width="24" height="24" rx="4" fill="${c.window}"/><path d="M-15-43v24M-27-31h24" stroke="${c.wall2}" stroke-width="2.6"/><path d="M8 2v-32q0-9 9-9t9 9V2Z" fill="${c.door}"/><circle cx="22" cy="-14" r="1.9" fill="${c.window}"/></g>` +
  tree(352, 346, .9, c.tree[1], c.tree[0], snow) + tree(440, 346, 1.55, c.tree[0], c.tree[1], snow) + `<g transform="translate(440 346) scale(1.55)">${trim}</g>` + tree(812, 344, 1.1, c.tree[0], c.tree[1], snow) + tree(884, 348, .8, c.tree[1], c.tree[0], snow) +
`<path d="M0 352q200-34 420-14t380-6 400 8v80H0Z" fill="${c.near}"/><path d="M0 340h1200v6H0ZM0 358h1200v6H0Z" fill="${c.rail}"/>${pickets}${lights}</svg>`.replace(/(\.\d*?[1-9])0+(?=[^\d])/g, '$1');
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
