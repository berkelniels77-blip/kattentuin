// The places where a level is played on a phone that lies on its side (kampvuur.mjs shows them): each is the background of
// the whole screen, and next to the board there is a spot for every colour. The cat of that colour comes along as soon as it
// stands on the board. The people of the place stand between 0 and 360 across and 0 and 200 down; the land around it goes on
// far enough for every screen, from W to E and from T to B.
import {bank, dice, pine, starry} from './verhaal/verf.mjs';

const ink = '#3b2630', line = `stroke="${ink}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"`;
const n1 = value => +value.toFixed(1);
const W = -140, E = 1000, T = -290, B = 430;
// The sky, from the top of the screen to the horizon.
const sky = (...stops) => `<defs><linearGradient id="h" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="-170" y2="140">${stops.map(([at, color]) => `<stop offset="${at}" stop-color="${color}"/>`).join('')}</linearGradient></defs><path d="M${W} ${T}H${E}V${B}H${W}Z" fill="url(#h)"/>`;
const stars = (count, seed, low) => `<g transform="translate(${W} -170)">${starry(count, seed, 4, low + 170, E - W)}</g>${[[40, -120, 0], [300, -150, 5], [150, -60, 9]].map(([x, y, late]) => `<g transform="translate(${x} ${y})"><path class="shooting" style="animation-delay:${late}s" d="M0 0-46-15" stroke="#fff" stroke-width="2.600" stroke-linecap="round"/></g>`).join('')}`;
// Something small that hops by, far away or close: a hare.
const hare = (y, size, color, late) => `<g transform="translate(0 ${y}) scale(${size})"><g class="passes" style="animation-delay:${late}s"><g class="hops"><path d="M-12 0q-7-1-6-7 1-7 11-7h6l1-3-5-11q0-4 3-3l5 11 1-12q2-4 4 0v13q6 2 6 7 0 5-7 5l1 7Z" fill="${color}"/><circle cx="10" cy="-13" r="1.500" fill="${ink}"/><circle cx="-17" cy="-6" r="3.500" fill="#fff"/></g></g></g>`;
const ground = (y, color, seed) => `<g transform="translate(${W} 0)">${bank(y, color, seed, B, E - W)}</g>`;
// A row of mountains, with or without snow on them.
function peaks(y, high, color, snow, seed) {
  const roll = dice(seed);
  let all = `M${W} ${B}V${y}`, tops = '', x = W;
  while (x < E) {
    const wide = 58 + roll() * 60, up = high * (.55 + roll() * .6), top = x + wide * (.42 + roll() * .16), s = .3;
    all += `L${n1(top)} ${n1(y - up)}L${n1(x + wide)} ${n1(y - roll() * high * .2)}`;
    const l = top - (top - x) * s, r = top + (x + wide - top) * s, foot = y - up * (1 - s);
    tops += `M${n1(top)} ${n1(y - up)}L${n1(r)} ${n1(foot)}l${n1((l - r) * .25)}-4 ${n1((l - r) * .25)} 6 ${n1((l - r) * .25)}-6Z`;
    x += wide;
  }
  return `<path d="${all}V${B}Z" fill="${color}"/>${snow ? `<path d="${tops}" fill="${snow}"/>` : ''}`;
}
function forest(y, size, colors, seed, gap) {
  const roll = dice(seed);
  let all = '';
  for (let x = W; x < E; x += gap * (.7 + roll() * .6)) all += pine(n1(x), n1(y + roll() * 7), +(size * (.75 + roll() * .5)).toFixed(2), colors[Math.floor(roll() * colors.length)]);
  return all;
}
const fade = (id, ...stops) => `<linearGradient id="${id}" x2="0" y2="1">${stops.map(([at, color, alpha = 1]) => `<stop offset="${at}" stop-color="${color}" stop-opacity="${alpha}"/>`).join('')}</linearGradient>`;
const light = (id, ...stops) => `<radialGradient id="${id}">${stops.map(([at, color, alpha = 1]) => `<stop offset="${at}" stop-color="${color}" stop-opacity="${alpha}"/>`).join('')}</radialGradient>`;
const many = (count, draw) => Array.from({length: count}, (_, i) => draw(i)).join('');

// ---------- The cats ----------
const face = 'M9 32 8 12q0-4 4-2l14 10q6-2 12 0L52 10q4-2 4 2l-1 20q5 8 2 16-4 11-25 11T7 48q-3-8 2-16Z';
const marks = [
  '<path d="M28 21v9m4-10v12m4-11v9" fill="none" stroke="#000" stroke-opacity=".28" stroke-width="3" stroke-linecap="round"/>',
  '<path d="M37 22q12-1 16 8 2 12-7 14-10-2-11-11Z" fill="#fff" opacity=".6"/>',
  '<path d="M32 27q5 12 14 15 3 9-14 13-17-4-14-13 9-3 14-15Z" fill="#fff" opacity=".72"/>',
  '<path d="m9 31-.700-15q8 1 11 7-7 3-10.300 8Zm46 0 .700-15q-8 1-11 7 7 3 10.300 8Z" fill="#000" opacity=".22"/>'
];
// Its feet are on 0,0 and it is about 62 high. side: 1 looks to the right. held: what it has in its paws.
export const cat = (color, k, side = 1, held = '') => `<g ${line}><path d="M${-side * 11}-5q${-side * 19} 3 ${-side * 17}-13-1-6 ${side * 3}-8" fill="none" stroke-width="9"/><path d="M${-side * 11}-5q${-side * 19} 3 ${-side * 17}-13-1-6 ${side * 3}-8" fill="none" stroke="${color}" stroke-width="5"/>
  <path d="M-14 0Q-19-22-8-32H8q11 10 6 32-14 4-28 0Z" fill="${color}"/><path d="M-7-1q-3-15 7-22 10 7 7 22-7 2-14 0Z" fill="#fff" opacity=".55" stroke="none"/><path d="M-13 0q-3-9 3-9 5 1 4 9Zm19 0q-1-8 4-9 6 0 3 9Z" fill="${color}"/>
  <g transform="translate(-22 -74) scale(.6875)"><path d="${face}" stroke-width="3.200" fill="${color}"/><g stroke="none"><path d="m13 24-.5-9 7 5q-4 1-6.500 4Zm38 0 .5-9-7 5q4 1 6.500 4Z" fill="#ffb7c4"/>${marks[k % 4]}<g transform="translate(${side * 1.500} 0)"><ellipse cx="13.500" cy="47" rx="4.800" ry="3" fill="#ff7f95" opacity=".5"/><ellipse cx="50.500" cy="47" rx="4.800" ry="3" fill="#ff7f95" opacity=".5"/>
  <g class="eyes-open" fill="${ink}"><ellipse cx="21" cy="39" rx="4" ry="5"/><ellipse cx="43" cy="39" rx="4" ry="5"/><circle cx="22.500" cy="37" r="1.500" fill="#fff"/><circle cx="44.500" cy="37" r="1.500" fill="#fff"/></g><path class="eyes-shut" d="M16 41q5-6 10 0m12 0q5-6 10 0" fill="none" ${line} stroke-width="3"/><path d="M29.500 44.500h5l-2.500 3Z" fill="#e8637c"/><path d="M27 49q2.500 3 5 0 2.500 3 5 0" fill="none" ${line} stroke-width="2.200"/></g></g></g>${held}</g>`;

// A place: where it is, what marks it while it is still empty, and the cat. low: it comes up from below, behind that edge.
const guest = ({i, x, y, size, cat: drawing, low}) => {
  const move = `<g class="guest${low === undefined ? '' : ' from-below'}" data-seat="${i}" style="--i:${i}"><g class="guest-in">${drawing}</g></g>`;
  return `<g transform="translate(${n1(x)} ${n1(y)}) scale(${size.toFixed(2)})">${low === undefined ? move : `<g clip-path="url(#rand)">${move}</g>`}</g>`;
};
// A half circle of places, and with many colours the odd ones a step forward.
const ring = (colors, {x, y, wide, high, size}) => colors.map((color, i) => {
  const n = colors.length, turn = Math.PI * (1.04 + .92 * (n < 2 ? .5 : i / (n - 1))), ahead = n > 6 && i % 2 ? 1 : 0, sx = x + Math.cos(turn) * wide * (ahead ? .82 : 1), sy = y + Math.sin(turn) * high + ahead * 13;
  return {i, color, x: sx, y: sy, side: sx < x ? 1 : -1, size: size * (n > 8 ? .78 : n > 6 ? .86 : n > 5 ? .94 : 1) * (.88 + .12 * (sy - y + high) / high)};
}).sort((a, b) => a.y - b.y);

// ---------- 1. The campfire in the woods ----------
const flame = (d, color, late) => `<path class="flame" style="animation-delay:${late}s" d="${d}" fill="${color}"/>`;
const campfire = {
  name: 'vuur', mine: {left: 5.5, bottom: 3, size: 25},
  back(colors) {
    const seats = ring(colors, {x: 218, y: 166, wide: 104, high: 42, size: .88});
    return `<defs>${light('g', [0, '#ffc562', .85], [.4, '#ff9a3d', .3], [1, '#ff8a3d', 0])}${light('m', [0, '#fff3cf', .5], [1, '#fff3cf', 0])}</defs>
      ${sky([0, '#0c1535'], [.6, '#27356f'], [1, '#6b5a94'])}${stars(110, 21, 66)}<circle cx="52" cy="-18" r="64" fill="url(#m)"/><circle cx="52" cy="-18" r="21" fill="#fff3cf"/><circle cx="45" cy="-23" r="4" fill="#e9d9ae"/><circle cx="59" cy="-12" r="5" fill="#e9d9ae"/>
      ${peaks(122, 92, '#333f78', '#b9c5ea', 9)}${forest(136, .56, ['#22385b', '#273f62'], 4, 21)}${forest(152, .84, ['#1a3148', '#1d3650'], 13, 38)}
      ${ground(146, '#274544', 6)}${ground(196, '#1d3638', 11)}${[[-42, 196, 1.350], [-92, 210, 1.600], [398, 176, 1], [446, 196, 1.400], [880, 190, 1.300], [826, 182, 1.050]].map(([x, y, z]) => pine(x, y, z, '#142b38')).join('')}${hare(150, .8, '#7d7f9c', -4)}<g transform="translate(-34 96)"><path d="M-9 8q-3-17 9-17t9 17q-9 6-18 0Z" fill="#5b4a5e"/><g class="owl-eyes"><circle cx="-4" r="4" fill="#ffe08a"/><circle cx="4" r="4" fill="#ffe08a"/><circle cx="-4" r="1.700" fill="${ink}"/><circle cx="4" r="1.700" fill="${ink}"/></g></g><g class="glow"><circle cx="216" cy="146" r="190" fill="url(#g)"/></g>
      <g class="flies" fill="#ffe98a">${[[96, 82], [150, 60], [292, 72], [326, 118], [22, 120], [-30, 90], [370, 90], [250, 40]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="1.900" style="animation-delay:${-i * 1.300}s"/>`).join('')}</g>
      ${seats.map(({x, y, size, color}) => `<g transform="translate(${n1(x)} ${n1(y)}) scale(${size.toFixed(2)})"><ellipse cy="4" rx="22" ry="7.500" fill="${ink}"/><ellipse cy="2" rx="20" ry="6" fill="${color}"/><ellipse cy="1" rx="12" ry="2.800" fill="#fff" opacity=".25"/></g>`).join('')}
      ${seats.map(seat => guest({...seat, cat: cat(seat.color, seat.i, seat.side)})).join('')}`;
  },
  front: fur => `<g ${line}>${[[184, 178, 9], [246, 179, 9], [198, 184, 8], [232, 185, 8], [215, 187, 9]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * .68}" fill="#8d8a9c"/>`).join('')}<path d="m188 171 48-13 4 9-48 13Z" fill="#8a5a3c"/><path d="m242 171-48-13-4 9 48 13Z" fill="#a9714c"/></g>
      <g class="flames">${flame('M215 170q-27-3-24-28 2-14 13-22 0 10 7 12-1-21 12-33 0 17 9 26 10 10 8 24-3 18-25 21Z', '#ef6a2f', 0)}${flame('M215 170q-18-2-16-20 1-10 9-15 1 9 6 10 0-14 7-20 1 11 7 17 6 6 4 14-2 12-17 14Z', '#ffa934', -.400)}${flame('M215 169q-10-1-8-11 1-7 7-10 1 5 3 6 2-5 4-7 4 6 3 12-1 9-9 10Z', '#fff2b0', -.800)}</g>
      <g class="sparks" fill="#ffd36b">${many(7, i => `<circle cx="${198 + i * 6 % 34}" cy="122" r="${i % 2 ? 1.500 : 2.200}" style="animation-delay:${i * .45}s"/>`)}</g><g class="smoke" fill="#c5bfca"><circle cx="206" cy="116" r="9"/><circle cx="222" cy="106" r="12"/><circle cx="212" cy="90" r="9"/></g>
      <g class="stick"><path d="M96 179 180 148" stroke="${ink}" stroke-width="5.500" stroke-linecap="round"/><path d="M96 179 180 148" stroke="#b67e53" stroke-width="2.400" stroke-linecap="round"/><rect class="marshmallow" x="170" y="136" width="19" height="22" rx="6.500" transform="rotate(70 179.500 147)" ${line}/></g><circle cx="97" cy="179" r="8.500" fill="${fur}" ${line}/>`
};

// ---------- 2. The hot spring in the snow ----------
const rock = (x, y, r, color, snow = true) => `<path d="M${x - r} ${y + r * .5}q-${r * .2}-${r * .9} ${r * .6}-${r * 1.100} ${r * .7}-${r * .35} ${r * 1.100} ${r * .2} ${r * .6} ${r * .3} ${r * .3} ${r * .9}Z" fill="${color}" ${line}/>${snow ? `<path d="M${x - r * .8} ${y - r * .25}q${r * .1}-${r * .5} ${r * .7}-${r * .45} ${r * .6}-${r * .1} ${r * .85} ${r * .4}-${r * .4} ${r * .25}-${r * .75} 0-${r * .5} ${r * .35}-${r * .8} ${r * .05}Z" fill="#fff"/>` : ''}`;
const towel = (color, k) => k % 3 === 2 ? '<g transform="translate(0 -66)"><circle r="7" fill="#ffa42e"/><path d="M0-7q5-6 9-2-3 4-9 2Z" fill="#5fa35f"/></g>' : `<g transform="translate(0 -65)"><rect x="-12" y="-6" width="24" height="9" rx="4" fill="#fff"/><path d="M-5-6v9m10-9v9" fill="none" stroke="${color}" stroke-width="2.600"/></g>`;
const spring = {
  name: 'bron', mine: {left: 14, bottom: 6, size: 24, water: true},
  back(colors, night) {
    const seats = ring(colors, {x: 238, y: 158, wide: 88, high: 34, size: .84}), snow = night ? '#c6d2f0' : '#fff', field = night ? '#8fa0d2' : '#eaf1ff', near = night ? '#a9b8e2' : '#fafcff';
    return `<defs>${fade('b', [0, night ? '#58b7c9' : '#7fd8dc'], [1, night ? '#2b7f9c' : '#3a9fb5'])}${light('z', [0, '#fff6d8', night ? .5 : .95], [.3, '#ffe9b8', night ? .2 : .5], [1, '#ffe2b0', 0])}<clipPath id="rand"><path d="M-60-140H60V-14H-60Z"/></clipPath></defs>
      ${night ? sky([0, '#0f1740'], [.55, '#36458c'], [1, '#a584b4']) + stars(100, 17, 40) : sky([0, '#5d9bd6'], [.55, '#a9cdea'], [.8, '#f7cdd2'], [1, '#ffe7cf'])}<circle cx="296" cy="-6" r="100" fill="url(#z)"/><circle cx="296" cy="-6" r="19" fill="#fff8e2"/>
      ${peaks(126, 118, night ? '#4c5b9c' : '#93a8d8', snow, 6)}${peaks(134, 66, night ? '#5f6fb0' : '#b3c2e6', snow, 15)}
      <g>${(() => { const roll = dice(31); let all = ''; for (let x = W; x < E; x += 34 + roll() * 26) { const z = (.42 + roll() * .3).toFixed(2), y = n1(130 + roll() * 6); all += pine(n1(x), y, z, night ? '#35597a' : '#5d8f94') + `<path transform="translate(${n1(x)} ${y}) scale(${z})" d="M0-100 13-78q-7-3-13 1-6-4-13-1ZM-14-46q7 5 14 0t15 1l-8-14H-7Zm-9 26q12 6 23 0 11 6 24 1l-9-14h-30Z" fill="${snow}" opacity=".92"/>`; } return all; })()}</g>
      ${ground(118, field, 5)}${hare(120, .7, night ? '#dfe6fa' : '#c9b8a6', -9)}${ground(176, near, 8)}<g ${line}><path d="M316 128v-20h-9v-6l14-9 14 9v6h-9v20Z" fill="#8d8a9c"/><rect x="315" y="103" width="12" height="7" fill="#ffd96b" stroke-width="1.500"/></g><path d="M304 101q8-10 17-10t17 10q-9-4-17-2-9-2-17 2Z" fill="#fff"/>
      ${[[70, 128, 15], [100, 119, 13], [130, 113, 13], [162, 110, 14], [196, 108, 13], [230, 109, 14], [264, 113, 13], [296, 120, 14], [324, 131, 16]].map(([x, y, r], i) => rock(x, y, r, i % 2 ? '#8f8ea6' : '#a3a1b6')).join('')}
      <ellipse cx="198" cy="162" rx="156" ry="42" fill="url(#b)" ${line}/><ellipse cx="190" cy="150" rx="120" ry="20" fill="#fff" opacity=".16"/>
      ${seats.map(({x, y, size, color}) => `<g transform="translate(${n1(x)} ${n1(y)}) scale(${size.toFixed(2)})"><g class="float"><ellipse cy="-12" rx="25" ry="8.500" fill="${ink}"/><ellipse cy="-13" rx="23" ry="7" fill="${color}"/><path d="M-22-14q4-5 11-6m22 0q7 1 11 6" fill="none" stroke="#fff" stroke-width="3.500" opacity=".75"/><ellipse cy="-13" rx="14" ry="3.500" fill="#4fb3c4"/></g></g>`).join('')}
      ${seats.map(seat => guest({...seat, low: 0, cat: cat(seat.color, seat.i, seat.side, towel(seat.color, seat.i))}) + `<g transform="translate(${n1(seat.x)} ${n1(seat.y)}) scale(${seat.size.toFixed(2)})"><path class="ripple" d="M-19-13q19 9 38 0" fill="none" stroke="#fff" stroke-width="2.600" stroke-linecap="round" opacity=".8"/></g>`).join('')}`;
  },
  front: () => `<g class="duck"><g transform="translate(178 182)" ${line}><path d="M-13-1q-5-9-9-7 1 14 14 15H6q12-1 11-12 0-7-8-7 1-10-8-10T-7-13q0 5 3 8Z" fill="#ffd23f"/><path d="M10-15q8-1 9 3-4 4-9 2Z" fill="#f28a2e"/><circle cx="3" cy="-15" r="1.800" fill="${ink}" stroke="none"/></g><path d="M154 190q24 6 48 0" fill="none" stroke="#fff" stroke-width="2.600" stroke-linecap="round" opacity=".8"/></g>
      <path d="M50 172q43 13 88 0l3 9q-46 12-94 0Z" fill="#55b4c5"/><path d="M46 173q46 14 96 0" fill="none" stroke="#fff" stroke-width="3.500" stroke-linecap="round" opacity=".85"/>
      <g class="steam" fill="#fff">${[[112, 128, 15], [168, 112, 19], [226, 110, 18], [280, 124, 16], [196, 134, 14]].map(([x, y, r], i) => `<g style="animation-delay:${-i * 1.100}s"><circle cx="${x}" cy="${y}" r="${r}"/><circle cx="${x + r}" cy="${y - r * .7}" r="${r * .75}"/></g>`).join('')}</g>
      ${rock(20, 192, 21, '#a3a1b6')}${rock(344, 190, 23, '#8f8ea6')}${rock(306, 201, 15, '#a3a1b6')}<g class="drops" fill="#c9f3f7" stroke="#4fb3c4" stroke-width="1.500">${many(9, i => `<path style="--x:${(i - 4) * 17}px;animation-delay:${i % 3 * .06}s" d="M${198 + (i - 4) * 26} 146q-5 7 0 10 5-3 0-10Z"/>`)}</g>
      <g class="flakes" fill="#fff">${many(34, i => `<circle cx="${W + i * 33}" cy="-180" r="${1.500 + i % 3 * .6}" style="animation-delay:${-i * 2.300}s"/>`)}</g>`
};

// ---------- 3. The orchestra in the park ----------
const instruments = [
  `<g transform="translate(0 -10)"><path d="M-13-6h26v13h-26Z" fill="#e0475b"/><path d="m-13-6 6.500 13L0-6 6.500 7 13-6" fill="none" stroke="#fff" stroke-width="1.800"/><ellipse cy="-6" rx="13" ry="4" fill="#fff6e4"/></g>`,
  `<g transform="translate(2 -18) rotate(-10)"><path d="M-8-2H12L22-9V9L12 2H-8Z" fill="#ffc83d"/><path d="M-2 2v6h10V2" fill="none"/></g>`,
  `<g transform="translate(2 -16) rotate(28)"><path d="M-3-22h5V-6h-5Z" fill="#6b4636"/><path d="M0-8q8-1 7 5-3 3 1 6 3 9-8 10Q-11 12-8 3q4-3 1-6-1-6 7-5Z" fill="#c9743c"/><path d="M-1-6V9" fill="none" stroke="#fff" stroke-width="1.200"/></g>`,
  `<g transform="translate(0 -14)"><path d="M-19-7q6-4 9 0V9q-4 4-9 0Zm38 0q-6-4-9 0V9q4 4 9 0Z" fill="#5d6fc4"/><path d="M-10-8 0-5l10-3V10L0 7l-10 3Z" fill="#fff6e4"/><path d="M-5-7v16M0-5V7M5-7v16" fill="none" stroke-width="1.400"/></g>`,
  `<g transform="translate(9 -20)"><path d="M0-10 9 5H-9Z" fill="none" stroke="#c9ced9" stroke-width="3.200"/><path d="m-14 6 10-7"/></g>`
];
const note = (x, y, color, k) => `<g transform="translate(${x} ${y})"><g class="note" style="animation-delay:${-k * .7}s" fill="${color}"><ellipse cx="0" cy="0" rx="5" ry="3.800" transform="rotate(-18)"/><path d="M3.500-1v-17l${k % 2 ? '10-3v17' : '7 5'}" fill="none" stroke="${color}" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/>${k % 2 ? '<ellipse cx="10" cy="-4" rx="5" ry="3.800" transform="rotate(-18 10 -4)"/>' : ''}</g></g>`;
const orchestra = {
  name: 'orkest', mine: {left: 4, bottom: 1, size: 26},
  back(colors, night) {
    const n = colors.length, behind = Math.ceil(n / 2), size = n > 8 ? .72 : n > 6 ? .78 : .88;
    const seats = colors.map((color, i) => { const rear = i < behind, k = rear ? i : i - behind, all = rear ? behind : n - behind, x = all < 2 ? 222 : 222 + (k / (all - 1) - .5) * (rear ? 168 : 178) * (all < 4 ? .72 : 1); return {i, color, x, y: rear ? 142 : 178, size: size * (rear ? .92 : 1), side: x < 222 ? 1 : -1}; });
    const park = night ? ['#3b3a6c', '#33566a', '#2a4a58'] : ['#8a7fae', '#7fa57e', '#6d9a72'];
    return `<defs>${fade('v', [0, '#fff1d6'], [1, '#f3cfa8'])}${light('g', [0, '#fff0b8', .9], [1, '#ffd977', 0])}${fade('s', [0, '#fff4c4', .6], [1, '#fff4c4', 0])}</defs>
      ${night ? sky([0, '#151540'], [.5, '#4a3d86'], [1, '#c8708f']) + stars(90, 8, 60) : sky([0, '#6a5bb0'], [.5, '#e08fa6'], [1, '#ffd6a6'])}${peaks(140, 60, park[0], '', 12)}
      ${(() => { const roll = dice(23); let all = ''; for (let x = W; x < E; x += 40 + roll() * 34) { const y = n1(142 + roll() * 8), r = n1(18 + roll() * 11); all += `<path d="M${n1(x - 3)} ${y}v-20h6v20Z" fill="#5d4256"/><circle cx="${n1(x)}" cy="${n1(y - 18 - r * .7)}" r="${r}" fill="${park[1]}"/><circle cx="${n1(x + r * .7)}" cy="${n1(y - 14 - r * .4)}" r="${n1(r * .7)}" fill="${park[1]}"/>`; } return all; })()}${ground(140, park[1], 9)}${ground(178, park[2], 4)}
      <g><path d="M${W} 26q62 34 118 6t120 0 130 0 130 2 130-2 130 2 130-2 130 2 130-2" fill="none" stroke="${ink}" stroke-width="1.800"/>${many(48, i => `<circle cx="${W + 8 + i * 24}" cy="${n1(38 + Math.sin(i * 1.200) * 5)}" r="4" fill="${['#ffd97a', '#ff9db4', '#9fe0d2', '#b9c4ff'][i % 4]}" stroke="${ink}" stroke-width="1.300"/>`)}</g>
      <g ${line}><path d="M118 158V74q0-62 104-62t104 62v84Z" fill="url(#v)"/><path d="M222 12v146M170 19q-26 24-26 139M274 19q26 24 26 139M196 14q-10 34-12 144M248 14q10 34 12 144" fill="none" stroke="#d9a877" stroke-width="2"/><path d="M110 78q0-72 112-72t112 72l-13 4q0-60-99-60t-99 60Z" fill="#c8455c"/></g>
      <g class="bulbs">${many(13, i => { const a = Math.PI * (1.03 + .94 * i / 12); return `<circle cx="${n1(222 + Math.cos(a) * 105)}" cy="${n1(78 + Math.sin(a) * 64)}" r="3.400" fill="#fff3b8" stroke="${ink}" stroke-width="1.300" style="animation-delay:${i % 2 * -.6}s"/>`; })}</g>
      <g class="glow"><circle cx="222" cy="110" r="112" fill="url(#g)"/></g><g class="beams"><path d="m132 8 64 170h-82Z" fill="url(#s)"/><path d="m312 8-64 170h82Z" fill="url(#s)"/></g>
      <g ${line}><path d="M124 142h196v24H124Z" fill="#a8623f"/><path d="M124 142h196v5H124Z" fill="#cf8a5a"/><path d="M104 178h236v24H104Z" fill="#8d4c35"/><path d="M104 178h236v5H104Z" fill="#c67d50"/></g>
      ${seats.map(({x, y, size, color}) => `<g transform="translate(${n1(x)} ${n1(y)}) scale(${size.toFixed(2)})" ${line}><path d="M-12 0-14 9M12 0l2 9" fill="none"/><rect x="-17" y="-5" width="34" height="8" rx="4" fill="${color}"/></g>`).join('')}
      ${seats.map(seat => guest({...seat, y: seat.y - 3, cat: cat(seat.color, seat.i, seat.side, instruments[seat.i % 5])})).join('')}
      <g class="notes">${[[146, 66, '#5d6fc4'], [186, 44, '#c8455c'], [228, 36, '#3f9470'], [270, 46, '#d98a1f'], [304, 68, '#8a5bb5'], [208, 72, '#c8455c']].map(([x, y, color], k) => note(x, y, color, k)).join('')}</g>`;
  },
  front: fur => `<g class="baton"><path d="M99 173 134 134" stroke="${ink}" stroke-width="5" stroke-linecap="round"/><path d="M99 173 134 134" stroke="#fff" stroke-width="2.200" stroke-linecap="round"/></g><circle cx="98" cy="174" r="8.500" fill="${fur}" ${line}/><g ${line}><path d="M22 200v-7h88v7Z" fill="#c8455c"/><path d="M55 186q11-7 11 0 0-7 11 0v9q-11-6-11 0 0-6-11 0Z" fill="#2b2436"/></g>
      <g class="crowd-row" fill="#2a2440">${many(26, i => `<g style="animation-delay:${i % 5 * -.300}s"><path transform="translate(${W + i * 45 + i % 3 * 6} ${212 + i % 2 * 11}) scale(.72)" d="${face}"/></g>`)}</g><path d="M${W} 246H${E}V${B}H${W}Z" fill="#2a2440"/><g class="crackers">${[[120, -60, '#ffd34f'], [220, -96, '#ff7fa8'], [320, -50, '#7fe3d4'], [40, -90, '#9ab8ff']].map(([x, y, color], i) => `<g transform="translate(${x} ${y})"><g class="cracker" style="animation-delay:${i * .32}s" stroke="${color}" stroke-width="4" stroke-linecap="round">${many(12, k => { const a = k * Math.PI / 6; return `<path d="M${n1(Math.cos(a) * 16)} ${n1(Math.sin(a) * 16)}L${n1(Math.cos(a) * 44)} ${n1(Math.sin(a) * 44)}"/>`; })}</g></g>`).join('')}</g>`
};

// ---------- 4. The little train ----------
const wheel = (x, y, r) => `<g class="wheel" style="transform-origin:${x}px ${y}px"><circle cx="${x}" cy="${y}" r="${r}" fill="#5c5570" ${line}/><path d="M${x - r + 2} ${y}h${2 * r - 4}M${x} ${y - r + 2}v${2 * r - 4}" stroke="#c9c4d6" stroke-width="2.200"/><circle cx="${x}" cy="${y}" r="${r * .3}" fill="#ffd34f"/></g>`;
const hillside = (y, color, seed) => { const roll = dice(seed); return `<path d="M0 200V${y}${many(6, () => `q30-${n1(10 + roll() * 16)} 60 0t60 0`)}V200Z" fill="${color}"/>`; };
const train = {
  name: 'trein', mine: {left: 14.7, bottom: 28.5, size: 17.5},
  back(colors, night) {
    const n = colors.length, decks = n > 6 ? 2 : 1, per = Math.ceil(n / decks), step = Math.min(40, 212 / per), wide = step * per, start = 126 + (212 - wide) / 2, size = Math.min(.8, step / 46) * (decks > 1 ? .86 : 1), glass = decks > 1 ? 35 : 46, base = decks > 1 ? [112, 154] : [148];
    const seats = colors.map((color, i) => ({i, color, x: start + step * (i % per + .5), y: base[Math.floor(i / per)], size, side: 1}));
    const top = base[0] - glass - 10;
    const tones = night ? {far: '#4a588f', near: '#2f5a5c', front: '#274b50', low: '#1f3d45', tree: '#234c4e', snow: '#c3cdf0', cloud: '#5a69a8'} : {far: '#9cc3d9', near: '#8cc48a', front: '#74b27a', low: '#62a06c', tree: '#5ea56d', snow: '#fff', cloud: '#fff'}, copies = [-360, 0, 360, 720, 1080];
    return `<defs>${fade('r', [0, '#ffe39a'], [1, '#ffc766'])}${light('k', [0, '#fff3b8', .8], [1, '#fff3b8', 0])}<clipPath id="rand"><path d="M${n1(-step / 2 / size + 5)}-${n1(glass / size - 2)}H${n1(step / 2 / size - 5)}V0H${n1(-step / 2 / size + 5)}Z"/></clipPath></defs>
      ${night ? sky([0, '#10183f'], [.6, '#34478c'], [1, '#8a78b4']) + stars(100, 27, 50) : sky([0, '#4fa3df'], [.7, '#a9dcf0'], [1, '#e4f5ee'])}<circle cx="320" cy="-22" r="70" fill="url(#k)" opacity=".7"/><circle cx="320" cy="-22" r="19" fill="#fff3b8"/>
      <g class="far">${copies.map(x => `<g transform="translate(${x} 0)"><path d="M0 118 60 42l44 48 52-72 70 80 48-46 86 66v80H0Z" fill="${tones.far}"/><path d="m156 18 25 29-14-3-10 9-10-9-13 3Zm-96 24 19 21-11-1-8 7-8-8-9 2Z" fill="${tones.snow}"/><g fill="${tones.cloud}" opacity=".9"><path d="M30-26q2-15 18-13 9-14 22-5 15-3 15 18Z"/><path d="M232-52q3-13 15-10 8-12 19-4 13-1 13 14Z"/></g></g>`).join('')}</g>
      <g class="near">${copies.map(x => `<g transform="translate(${x} 0)">${hillside(134, tones.near, 7)}${[[26, 134], [148, 130], [206, 136], [330, 132]].map(([tx, ty]) => `<path d="M${tx - 2} ${ty}v-14h5v14Z" fill="#6b4a42"/><circle cx="${tx}" cy="${ty - 22}" r="13" fill="${tones.tree}"/><circle cx="${tx - 4}" cy="${ty - 26}" r="5" fill="#fff" opacity=".14"/>`).join('')}${hillside(158, tones.front, 3)}</g>`).join('')}</g>
      <path d="M${W} 184H${E}V${B}H${W}Z" fill="${tones.low}"/><path d="M${W} 184H${E}v13H${W}Z" fill="${night ? '#6d5f6b' : '#b99a78'}"/><g class="ties">${many(49, i => `<path d="M${W + i * 24} 186h13v7h-13Z" fill="#5f4238"/>`)}</g><path d="M${W} 184H${E}" stroke="#5c5570" stroke-width="3.500"/>
      <g class="near">${copies.map(x => `<g transform="translate(${x} 0)">${[[20, 214, '#ffd34f'], [74, 226, '#ff8fb4'], [128, 212, '#fff'], [190, 230, '#ffd34f'], [246, 216, '#c9a2ee'], [306, 224, '#ff8fb4'], [344, 210, '#fff']].map(([fx, fy, c]) => `<path d="M${fx} ${fy}v12" stroke="${tones.tree}" stroke-width="2.500"/><circle cx="${fx}" cy="${fy}" r="4.500" fill="${c}"/><circle cx="${fx}" cy="${fy}" r="1.700" fill="#e08a1f"/>`).join('')}</g>`).join('')}</g>${night ? `<path d="M14 118-140 84v92L14 132Z" fill="#fff3b8" opacity=".22"/>` : ''}
      <g class="smoke-train" fill="#fff">${many(5, i => `<circle cx="40" cy="70" r="11" style="animation-delay:${-i * .7}s"/>`)}</g>
      <g class="ride"><g ${line}><path d="M112 168h12" stroke-width="5"/><rect x="${n1(start - 9)}" y="${top}" width="${n1(wide + 18)}" height="${166 - top}" rx="11" fill="#d9495a"/><path d="M${n1(start - 9)} 156h${n1(wide + 18)}" stroke="#fff3d6" stroke-width="4"/><path d="M${n1(start - 14)} ${top + 3}q${n1(wide / 2 + 14)}-15 ${n1(wide + 28)} 0Z" fill="#8f2f45"/>
      ${seats.map(({x, y, color}) => `<rect x="${n1(x - step / 2 + 2.500)}" y="${y - glass}" width="${n1(step - 5)}" height="${glass}" rx="7" fill="#4b5a78"/><rect class="lamp" data-lamp="${seats.findIndex(seat => seat.x === x && seat.y === y)}" x="${n1(x - step / 2 + 2.500)}" y="${y - glass}" width="${n1(step - 5)}" height="${glass}" rx="7" fill="url(#r)"/><path d="M${n1(x - step / 2 + 3.500)} ${y - glass + 9}v-3q0-5 5-5h${n1(step - 17)}q5 0 5 5v3q-${n1((step - 7) / 4)} 5-${n1((step - 7) / 2)} 0-${n1((step - 7) / 4)} 5-${n1((step - 7) / 2)} 0Z" fill="${color}" stroke-width="1.600"/>`).join('')}</g>
      ${seats.map(seat => guest({...seat, low: 0, cat: `<g transform="translate(0 ${n1(Math.max(0, 76 - glass / size))})">${cat(seat.color, seat.i, seat.side)}</g>`})).join('')}
      ${seats.map(({x, y, color}) => `<rect x="${n1(x - step / 2 + 2.500)}" y="${y - 5}" width="${n1(step - 5)}" height="6" rx="3" fill="${color}" stroke="${ink}" stroke-width="1.800"/>`).join('')}
      <g ${line}><path d="M30 86h20v24H30Z" fill="#5c5570"/><path d="M25 78h30v10H25Z" fill="#ffd34f"/><path d="M20 108h44v52H20q-9-26 0-52Z" fill="#3f8fc4"/><rect x="56" y="86" width="56" height="76" rx="7" fill="#3f8fc4"/><path d="M50 88q34-16 68 0v6H50Z" fill="#8f2f45"/><rect x="63" y="99" width="42" height="42" rx="8" fill="#ffe39a"/><path d="M8 164h108v6H8Z" fill="#8f2f45"/><circle cx="17" cy="124" r="7" fill="#fff3b8"/></g></g>`;
  },
  front: (fur, colors) => { const per = Math.ceil(colors.length / (colors.length > 6 ? 2 : 1)), wide = Math.min(40, 212 / per) * per, start = 126 + (212 - wide) / 2; return `<g class="ride"><rect x="60" y="138" width="48" height="8" rx="4" fill="#ffd34f" ${line}/><path d="M56 146h56v18H56Z" fill="#3f8fc4"/><path d="M57 146v17h54v-17" fill="none" ${line}/><circle cx="72" cy="139" r="6" fill="${fur}" ${line}/><circle cx="97" cy="139" r="6" fill="${fur}" ${line}/></g>${wheel(34, 174, 11)}${wheel(64, 174, 11)}${wheel(95, 174, 11)}${wheel(n1(start + 14), 174, 10)}${wheel(n1(start + wide - 14), 174, 10)}`; }
};
export const scenes = [campfire, spring, orchestra, train];
export const paint = inner => `<svg viewBox="0 0 360 200" aria-hidden="true">${inner}</svg>`;
