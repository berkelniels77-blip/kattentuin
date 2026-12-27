// What you chose in the comics, drawn: what somebody wears or holds from then on (dressed), and the pictures above the
// answers (pictures). What you can choose is in story.mjs. Everything is drawn on a cat with its eyes at 36 and 60, 55 down;
// other cats have their eyes somewhere else, and then it moves along.
import {choices, order, whoIs} from './story.mjs';
import {loadCat} from '../cat-life.mjs';
import {cloud, glow, lampion, puffs, shadowCat, shine, sign, signs, single, sky} from './verf.mjs';

const ink = 'stroke="#3b2630" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"', thin = 'stroke="#3b2630" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"';
const flower = (x, y, r, color, heart = '#ffd34f') => `<g transform="translate(${x} ${y})"><g fill="${color}" ${thin}>${[0, 72, 144, 216, 288].map(turn => `<ellipse cy="${-r * .72}" rx="${r * .5}" ry="${r * .62}" transform="rotate(${turn})"/>`).join('')}</g><circle r="${r * .42}" fill="${heart}" ${thin}/></g>`;
const braid = (x, y) => `<g fill="#9dbf6c" ${thin}><path d="M${x - 6} ${y}q6-5 12 0 1 7-6 9-7-2-6-9Z"/><path d="M${x - 5.500} ${y + 8}q5.500-4 11 0 1 6-5.500 8-6.500-2-5.500-8Z"/><path d="M${x - 5} ${y + 15}q5-4 10 0 1 5-5 7-6-2-5-7Z"/></g><path d="M${x} ${y + 23}l-7-4v8Zm0 0 7-4v8Z" fill="#ff8fa8" ${thin}/>`;

// One drawing for every answer that you can wear or hold.
const things = {
  // The lamp against the dark.
  lantaarn: `<circle cx="85" cy="79" r="21" fill="#ffc85a" opacity=".36"/><path d="M79 64q6-9 12 0" fill="none" ${ink}/><path d="M77 64h16l3 6H74Z" fill="#d8505a" ${ink}/><path d="M75.500 70h19l-2 18h-15Z" fill="#ffeeb4" ${ink}/><path d="M85 73.500q5 6 0 11.500-5-5.500 0-11.500Z" fill="#f59a3c"/><path d="M75 88h20v5H75Z" fill="#d8505a" ${ink}/>`,
  potje: `<circle cx="85" cy="79" r="21" fill="#c9ff8a" opacity=".36"/><path d="M77 67h16q4 3 4 8v13q0 5-5 5H78q-5 0-5-5V75q0-5 4-8Z" fill="#e9f8f2" fill-opacity=".86" ${ink}/><path d="M76 61h18v6H76Z" fill="#c98a5e" ${ink}/><g fill="#c6ef3c" stroke="#7d9a1c" stroke-width="1"><circle cx="80" cy="77" r="2.900"/><circle cx="90" cy="74" r="2.500"/><circle cx="88" cy="85" r="3.100"/><circle cx="79" cy="87" r="2.300"/></g>`,
  maansteen: `<circle cx="85" cy="79" r="21" fill="#bfe3ff" opacity=".42"/><path d="M85 63 96 71 94 86 85 94 76 86 74 71Z" fill="#cfe9ff" ${ink}/><path d="M74 71l11 4 11-4M85 75v19" fill="none" stroke="#8fbfe6" stroke-width="1.600"/><path d="M88.500 72.500a8 8 0 1 0 0 13 8.500 8.500 0 0 1 0-13Z" fill="#fffbe6" stroke="#6f9cc8" stroke-width="1.400" stroke-linejoin="round"/>`,
  // Against the cold.
  muts: `<path d="M20 45Q18 17 48 16q30 1 28 29-28-10-56 0Z" fill="#e0564f" ${ink}/><path d="M34 19q-6 9-6 21m20-24v22m14-19q6 9 6 21" fill="none" stroke="#b8393f" stroke-width="2.200" stroke-linecap="round"/><path d="M17 45q31-13 62 0l-1.500 8q-29.500-12-59 0Z" fill="#fff3df" ${ink}/><circle cx="48" cy="13" r="8" fill="#fff3df" ${ink}/>`,
  oorwarmers: `<path d="M18 53Q14 15 48 14t30 39" fill="none" stroke="#3b2630" stroke-width="8" stroke-linecap="round"/><path d="M18 53Q14 15 48 14t30 39" fill="none" stroke="#ffd05a" stroke-width="3.600" stroke-linecap="round"/><g fill="#7cc6f2" ${ink}><path d="M9 45q5-7 11-3 7-1 7 6 4 5 0 10-1 7-8 6-6 4-10-2-6-3-3-9-1-5 3-8Z"/><path d="M87 45q-5-7-11-3-7-1-7 6-4 5 0 10 1 7 8 6 6 4 10-2 6-3 3-9 1-5-3-8Z"/></g><path d="M14 51q3-4 6-1m62 1q-3-4-6-1" fill="none" stroke="#d6f0ff" stroke-width="2.200" stroke-linecap="round"/>`,
  das: `<path d="M57 84l14-4 5 18-15 3Z" fill="#ffb84a" ${ink}/><path d="M17 74q31 15 62 0 6 6 2 12-33 17-66 0-4-6 2-12Z" fill="#ffb84a" ${ink}/><path d="M29 80l-2 11m13-7-1 12m17-12 1 12m10-16 3 11" stroke="#3f8f9a" stroke-width="4.600"/>`,
  // In the beard of Mosbaard.
  vlechtjes: braid(33, 68) + braid(48, 72) + braid(63, 68),
  bloemen: flower(28, 72, 8, '#ff9fc0') + flower(41, 83, 7.500, '#fff6e6', '#f59a3c') + flower(48, 71, 6.500, '#ffd05a', '#e0564f') + flower(57, 84, 8, '#9ec8ff') + flower(69, 73, 7.500, '#c9a2ff'),
  vogelhuis: `<g transform="translate(44 80)"><path d="M-11-6h22v18h-22Z" fill="#f0c27b" ${ink}/><path d="M-16-5 0-18 16-5" fill="#e0564f" ${ink}/><circle cy="1.500" r="4.800" fill="#3b2630"/><path d="M0 8.500v5" stroke="#8a5a3c" stroke-width="2.600" stroke-linecap="round"/></g><path d="M61 79q0-7 7-7t7 7l4 1.500-4 1.500q-2 5-7 5-7-1-7-8Z" fill="#2c2733" ${thin}/><path d="m75 78.500 5.500 2-5.500 2Z" fill="#f2a63c" stroke="#3b2630" stroke-width="1.400" stroke-linejoin="round"/><circle cx="70.500" cy="77.500" r="1.500" fill="#fff"/>`,
  // The face of Rimpel.
  sproeten: `<g fill="#2f7fb4"><circle cx="24" cy="60" r="1.700"/><circle cx="29.500" cy="58.500" r="1.700"/><circle cx="33" cy="63" r="1.700"/><circle cx="27" cy="65" r="1.700"/><circle cx="72" cy="60" r="1.700"/><circle cx="66.500" cy="58.500" r="1.700"/><circle cx="63" cy="63" r="1.700"/><circle cx="69" cy="65" r="1.700"/><circle cx="45" cy="49" r="1.500"/><circle cx="51" cy="47.500" r="1.500"/><circle cx="48" cy="52" r="1.500"/></g>`,
  krulsnor: `<path d="M48 66q-7-5-14 0-6 4-10 1-4-4-1-8-8 2-5 10 4 8 14 5 10-2 16-8 6 6 16 8 10 3 14-5 3-8-5-10 3 4-1 8-4 3-10-1-7-5-14 0Z" fill="#24507c" stroke="#16324f" stroke-width="1.800" stroke-linejoin="round"/>`,
  wimpers: `<path d="M30 49l-7-4M32 46.500l-5-7M36 45.500V37M40 46.500l3-6M66 49l7-4M64 46.500l5-7M60 45.500V37M56 46.500l-3-6" fill="none" stroke="#16324f" stroke-width="2.600" stroke-linecap="round"/>`,
  // For whoever cannot sleep.
  slaapmuts: `<path d="M19 40Q21 10 50 6q34-4 41 26 2 8-1 15-3-14-14-17 2 6 1 11-29-11-58-1Z" fill="#7fb2ea" ${ink}/><path d="M29 17q8 8 9 19M44 8q9 12 9 26M62 6q7 10 8 28M79 13q4 7 4 17" fill="none" stroke="#e8f3ff" stroke-width="3.600" stroke-linecap="round"/><path d="M15 42q33-15 66 0l-2 8q-31-12-62 0Z" fill="#fffaf0" ${ink}/><circle cx="90" cy="50" r="7" fill="#fffaf0" ${ink}/>`,
  knuffel: `<g transform="translate(15 80) rotate(-10)"><path d="M12 14q8 2 9 10" fill="none" stroke="#b0a0a8" stroke-width="3" stroke-linecap="round"/><circle cx="-8" cy="-11" r="6" fill="#cdbdc4" ${ink}/><circle cx="8" cy="-11" r="6" fill="#cdbdc4" ${ink}/><path d="M-12 14Q-14-9 0-11 14-9 12 14Z" fill="#cdbdc4" ${ink}/><circle cx="-4.500" cy="-1" r="3.600" fill="#fff" ${thin}/><circle cx="4.500" cy="-1" r="3.600" fill="#fff" ${thin}/><circle cx="-4.500" cy="-1" r="1.300" fill="#3b2630"/><circle cx="4.500" cy="-1" r="1.300" fill="#3b2630"/><circle cy="5" r="2.200" fill="#ff8fa8"/><path d="M-5 12h10" stroke="#8f7f87" stroke-width="2" stroke-dasharray="2 2"/></g>`,
  kussen: `<path d="M14 70q8-3 10 5 24 11 46 1 3-7 9-5-1 27-31 27T14 70Z" fill="#ffb3c7" ${ink}/><path d="M22 84q8 8 20 9m12 0q11-2 17-9" fill="none" stroke="#fff0f4" stroke-width="3" stroke-linecap="round"/>`,
  // To look important.
  snor: `<path d="M48 63.500q-6-5.500-13-2.500-9 3-15-3-1 13 13 14 10 0 15-5.500 5 5.500 15 5.500 14-1 13-14-6 6-15 3-7-3-13 2.500Z" fill="#2b1d24" stroke="#fff6e4" stroke-width="1.300" stroke-linejoin="round"/>`,
  zonnebril: `<path d="M20 49.500h56" stroke="#1b1826" stroke-width="4" stroke-linecap="round"/><path d="M23.500 49h22q1 16-10.500 16T23.500 49Zm27 0h22q0 16-11.500 16T50.500 49Z" fill="#1b1826" stroke="#1b1826" stroke-width="2.500" stroke-linejoin="round"/><path d="m29 53 5 5m22-5 5 5" stroke="#8f9bd0" stroke-width="2.600" stroke-linecap="round"/>`,
  bolhoed: `<path d="M25 31Q25 4 48 4t23 27Z" fill="#3f3850" ${ink}/><path d="M25.500 25q22.500-6 45 0v6q-22.500-6-45 0Z" fill="#d8505a" ${thin}/><path d="M13 31q35-11 70 0-1 8-9 7-26-8-52 0-8 1-9-7Z" fill="#332d42" ${ink}/>`,
  // The first present Niemand ever got.
  feestmuts: `<g transform="translate(48 27) rotate(9) scale(.84) translate(-48 -27)"><path d="M48-10 65 28q-17-6-34 0Z" fill="#ff8fa8" ${ink}/><path d="M41 6l12 4M37 15l20 6" stroke="#fff3b0" stroke-width="4" stroke-linecap="round"/><path d="M48-10l-7-5m7 5V-19m0 9 7-5" stroke="#ffd34f" stroke-width="3.400" stroke-linecap="round"/><circle cx="48" cy="-10" r="4.500" fill="#ffd34f" ${thin}/></g>`,
  strik: `<path d="M48 76 30 66q-3 10 0 20Zm0 0 18-10q3 10 0 20Z" fill="#e0564f" ${ink}/><path d="M34 71l6 4m22-4-6 4" stroke="#ff9a94" stroke-width="2.400" stroke-linecap="round"/><path d="M43.500 71h9v10h-9Z" fill="#b8393f" ${ink}/>`,
  bloem: flower(71, 25, 13, '#ffd9e8', '#ffc04a')
};
// The Dwaallicht may keep one colour. Which of his own colours becomes which.
const paints = {
  roze: {'#8ff8e6': '#ffc4dd', '#49d8c4': '#f578a8', '#1d5c5a': '#7a2349', '#a5fbe6': '#ffc9df', '#f4fff9': '#fff6fa', '#14403f': '#5a1836', '#2a8f84': '#c94b7f'},
  goud: {'#8ff8e6': '#ffe28a', '#49d8c4': '#f7b32e', '#1d5c5a': '#7a4a12', '#a5fbe6': '#ffe48f', '#f4fff9': '#fffbe8', '#14403f': '#5a3408', '#2a8f84': '#c9821f'},
  paars: {'#8ff8e6': '#d9bcff', '#49d8c4': '#9a6cf0', '#1d5c5a': '#43257e', '#a5fbe6': '#dcc6ff', '#f4fff9': '#faf5ff', '#14403f': '#32185f', '#2a8f84': '#7a4fd0'}
};
export const tones = {
  // The lamp: how it lights up the map around you.
  lamp: {lantaarn: '#ffcf6b', potje: '#d4ff8a', maansteen: '#cfe9ff'},
  kleurtje: {roze: '#ff8fbf', goud: '#ffcf4a', paars: '#b48cff'},
  // What Espresso spills: dark, light and in between.
  drankje: {koffie: ['#6b3d22', '#b9804f', '#8a5432'], milkshake: ['#ef86ae', '#ffd9e8', '#f9b3cd'], munt: ['#57b88a', '#d3f7e2', '#8fdcb6']}
};

// Who wears what. Only from the comic after the one where you chose it: at is the place of a comic in the story.
const wearers = {ik: ['lamp'], spiegel: ['lamp'], mosbaard: ['baard'], rimpel: ['gezicht'], nachtwaker: ['slaap'], niemand: ['cadeau'], niemandgroot: ['cadeau'], iemand: ['cadeau']};
export const known = (choice, at = Infinity) => Object.fromEntries(Object.entries(choice).filter(([key]) => (order.get(asked.get(key)) ?? -1) < at));
const asked = new Map(Object.entries(choices).map(([strip, {key}]) => [key, strip]));
export function dressed(who, choice, hall = false) {
  const keys = [...wearers[who] || []];
  if (who === whoIs('maat', choice) && choice.maat) keys.push('warm');
  if (hall && (who === 'ik' || who === 'spiegel')) keys.push('vermomming');
  return keys.map(key => choice[key]).filter(id => things[id]);
}
const held = new Set(Object.keys(tones.lamp));
// Gives a living cat (cat-life.mjs) what it wears, as soon as its drawing is there.
export function putOn(cat, wears, paint) {
  if (!wears.length && !paint) return cat;
  const add = () => {
    const svg = cat.querySelector('svg');
    if (!svg || svg.querySelector('.worn')) return;
    const eye = svg.querySelector('.eyes ellipse'), small = svg.getAttribute('viewBox') === '0 0 80 80', high = Number(eye?.getAttribute('cy')) || 55;
    // A cat that is only a head holds its lamp a bit closer.
    for (const [list, place] of [[wears.filter(id => !held.has(id)), small ? `translate(-11.8 ${(high - 59.4).toFixed(1)}) scale(1.08)` : `translate(0 ${high - 55})`], [wears.filter(id => held.has(id)), small ? 'translate(3.4 -5.1) scale(.84)' : `translate(0 ${high - 55})`]]) if (list.length) svg.insertAdjacentHTML('beforeend', `<g class="worn" transform="${place}">${list.map(id => things[id]).join('')}</g>`);
    if (paint) for (const shape of svg.querySelectorAll('[fill], [stroke], [stop-color]')) for (const name of ['fill', 'stroke', 'stop-color']) { const now = shape.getAttribute(name), color = paints[paint][globalThis.inkWas?.(now) ?? now]; if (color) shape.setAttribute(name, color); }
  };
  if (cat.querySelector('svg')) add(); else loadCat(cat.dataset.cat).then(() => setTimeout(add));
  return cat;
}

// ---------- The pictures above the answers ----------
const tile = (inside, top, low) => () => single(`<svg viewBox="0 0 120 80" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>${sky('t', top, low)}${glow('g', '#fff3c4', .8)}</defs><path d="M0 0h120v80H0Z" fill="url(#t)"/>${inside}</svg>`);
const mug = ([dark, light]) => `<path d="M78 34q18-3 17 11t-20 11" fill="none" stroke="#3b2630" stroke-width="10"/><path d="M78 34q18-3 17 11t-20 11" fill="none" stroke="#fff" stroke-width="5"/><path d="M34 24h48q2 44-15 46H49Q32 68 34 24Z" fill="#fff" ${ink}/><ellipse cx="58" cy="25" rx="24" ry="7" fill="${dark}" ${ink}/><path d="M42 24q8-4 18-3" fill="none" stroke="${light}" stroke-width="3" stroke-linecap="round"/>`;
const smoke = '<path d="M50 14q-5-6 0-11m13 11q-5-6 0-11" fill="none" stroke="#fff" stroke-width="3.400" stroke-linecap="round" opacity=".8"/>';
const flight = ([color, edge]) => [[26, 66, .5], [56, 48, .46], [84, 30, .42]].map(([x, y, size]) => cloud(x, y + 3, size, edge) + cloud(x, y, size, color)).join('');
export const pictures = {
  drankje: Object.fromEntries(Object.entries(tones.drankje).map(([id, paint]) => [id, tile(mug(paint) + (id === 'milkshake' ? '<circle cx="66" cy="17" r="6.500" fill="#e0564f" stroke="#3b2630" stroke-width="2.500"/><path d="M48 24 40 4" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M48 24 40 4" stroke="#e0564f" stroke-width="5" stroke-dasharray="4 5"/>' : smoke), '#9c5a4a', '#c98a5e')])),
  warrelgroet: {
    knuffel: tile(`${shadowCat(47, 58, .72, '#f4a94a')}${shadowCat(73, 58, .72, '#a88be0')}<path d="M60 26q-10-14-17-5-5 9 17 21 22-12 17-21-7-9-17 5Z" fill="#ff6f91" ${ink}/>`, '#ffd9e2', '#ffeef2'),
    pootje: tile(`<path d="M-6 34h38q18 0 18 12t-18 12H-6Z" fill="#f4a94a" ${ink}/><path d="M126 34H88q-18 0-18 12t18 12h38Z" fill="#a88be0" ${ink}/><path d="M38 41h9m-9 9h9m35-9h-9m9 9h-9" stroke="#3b2630" stroke-width="2.500" stroke-linecap="round"/>${shine(60, 45, 17, '#ffd34f', 8)}<path d="M60 14v9M44 20l5 7m27-7-5 7" stroke="#e0564f" stroke-width="3.400" stroke-linecap="round"/>`, '#ffe9b0', '#fff6dd'),
    knikje: tile(`${shadowCat(60, 54, .92, '#a88be0', '<path d="M-16-2q5 5 10 0m12 0q5 5 10 0" fill="none" stroke="#3b2630" stroke-width="3" stroke-linecap="round"/>')}<path d="M98 26v24m-7-7 7 8 7-8M22 26v24m-7-7 7 8 7-8" fill="none" stroke="#3b2630" stroke-width="3.400" stroke-linecap="round" stroke-linejoin="round"/>`, '#d9ecff', '#f0f8ff')
  },
  lampje: Object.fromEntries(['maan', 'ster', 'vis'].map(id => [id, tile(`<circle cx="60" cy="44" r="46" fill="url(#g)"/><path d="M-4 6q64 18 128 0" fill="none" stroke="#0d1230" stroke-width="3"/>${lampion(id, 60, 43, 2.5)}`, '#0d1230', '#2a3364')])),
  nies: Object.fromEntries(Object.entries(puffs).map(([id, paint]) => [id, tile(flight(paint), '#0a0f2e', '#4b4a8c')])),
  donder: {
    boem: tile('<path d="M66 4 34 46h22L44 78l42-46H62Z" fill="#ffd34f" stroke="#3b2630" stroke-width="3" stroke-linejoin="round"/>', '#232350', '#4a4982'),
    toeter: tile(`<path d="M22 44h44l30-20v44L66 52H22Z" fill="#ffc84a" ${ink}/><path d="M96 20v52" stroke="#3b2630" stroke-width="8" stroke-linecap="round"/><path d="M96 20v52" stroke="#ffe08a" stroke-width="3.600" stroke-linecap="round"/><path d="M34 44V32m12 12V32m12 12V32" ${ink}/><path d="M34 31h.1M46 31h.1M58 31h.1" stroke="#e0564f" stroke-width="7" stroke-linecap="round"/><path d="M14 42v12" stroke="#3b2630" stroke-width="7" stroke-linecap="round"/>`, '#232350', '#4a4982'),
    kwaak: tile(`<path d="M22 50q10 4 18-3 2-6-1-12-2-17 14-18 15 0 15 15 0 9-6 14 20 6 36-10 6 34-22 36H50Q24 72 22 50Z" fill="#ffe27a" ${ink}/><path d="M40 30q-14-2-20 4 8 8 21 5Z" fill="#f58a3c" ${ink}/><circle cx="54" cy="29" r="3.400" fill="#3b2630"/><path d="M58 56q12 8 24-2" fill="none" stroke="#d9a93a" stroke-width="3.400" stroke-linecap="round"/>`, '#232350', '#4a4982')
  },
  beeld: Object.fromEntries(Object.keys(signs).map(id => [id, tile(sign(id, 19, 7, .82, '#ffe9a8', '#ffd34f'), '#0d1238', '#3b3f8a')])),
  briefje: {tekening: tile(`<g transform="rotate(-4 60 40)"><path d="M18 8h84v64H18Z" fill="#fffdf0" ${ink}/><path d="M36 28 50 40 36 54M50 40q14-18 32-8 8 5 8 8 0 4-8 8-18 9-32-8" fill="none" stroke="#5a4f78" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="77" cy="37" r="2.600" fill="#5a4f78"/></g>`, '#6d5a6b', '#8f7a88')},
  feest: {}
};
// What is on the table at the party.
export const food = {
  taart: (x, y) => `<g transform="translate(${x} ${y})"><path d="M-25-20h50V0h-50Z" fill="#fff1e2" ${ink}/><path d="M-25-20h50v7q-4 5-8 0-4 5-8 0-5 5-9 0-4 5-8 0-4 5-9 0-4 5-8 0Z" fill="#ff9fc0" ${ink}/><path d="M-15-34h30v14h-30Z" fill="#fff1e2" ${ink}/><path d="M-15-34h30v5q-4 5-7 0-4 5-8 0-4 5-8 0-3 5-7 0Z" fill="#ff9fc0" ${ink}/><path d="M0-34v-9" stroke="#7cc6f2" stroke-width="4"/><path d="M0-44q4-5 0-10-4 5 0 10Z" fill="#ffb84a" stroke="#3b2630" stroke-width="1.600"/><g fill="#e0564f"><circle cx="-16" cy="-5" r="2.400"/><circle cx="0" cy="-5" r="2.400"/><circle cx="16" cy="-5" r="2.400"/></g></g>`,
  vis: (x, y) => `<g transform="translate(${x} ${y})"><ellipse cy="-3" rx="37" ry="7" fill="#dfe9f2" ${ink}/>${[[-12, -9, -8, '#f59a4a'], [13, -10, 6, '#f7b55a'], [0, -20, -3, '#f28a4a']].map(([a, b, turn, color]) => `<g transform="translate(${a} ${b}) rotate(${turn})"><path d="M-18-6-9 0l-9 6Z" fill="${color}" ${ink}/><ellipse cx="3" rx="14" ry="7.500" fill="${color}" ${ink}/><circle cx="10" cy="-1.500" r="1.700" fill="#3b2630"/><path d="M0-4q4 4 0 8" fill="none" stroke="#3b2630" stroke-width="1.600"/></g>`).join('')}</g>`,
  pannenkoeken: (x, y) => `<g transform="translate(${x} ${y})"><ellipse cy="-2" rx="35" ry="6.500" fill="#dfe9f2" ${ink}/>${[-7, -14, -21, -28].map((up, i) => `<ellipse cx="${i % 2 ? 2 : -1}" cy="${up}" rx="${26 - i}" ry="7" fill="#e8b25e" ${ink}/>`).join('')}<path d="M-14-31q14-5 27-1 3 4-1 7 0 7-4 7t-4-6q-4 2-7 1 0 6-3 6t-4-7q-7-2-4-7Z" fill="#a8542a" ${thin}/><path d="M-5-39h11l1 7H-6Z" fill="#fff0a8" ${thin}/></g>`
};
pictures.feest = Object.fromEntries(Object.entries(food).map(([id, draw]) => [id, tile(`<g transform="translate(60 74) scale(1.180)">${draw(0, 0)}</g>`, '#ffe3c4', '#fff4e4')]));
