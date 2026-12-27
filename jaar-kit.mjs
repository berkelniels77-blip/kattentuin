// What the scenes of "Jouw 2026" are drawn with: light, sky, clouds, lamps on a string, cats seen from behind.
// Everything gives a piece of SVG as text, in the measure of the scene (kit.view in jaar.mjs).
import {blend, el} from './jaar.mjs';
import {liveCat} from './cat-life.mjs';
import {rarityOf} from './rarity.mjs';

export const limit = (value, low = 0, high = 1) => Math.max(low, Math.min(high, value));
export const mix = (from, to, share) => from + (to - from) * share;
export const smooth = (from, to, value) => { const t = limit((value - from) / (to - from)); return t * t * (3 - 2 * t); };
export const dice = seed => () => { seed = seed * 16807 % 2147483647; return (seed - 1) / 2147483646; };
export const each = (count, run) => Array.from({length: Math.max(0, Math.round(count))}, (_, i) => run(i)).join('');
export const n = value => Number(value.toFixed(1));
export const say = value => Math.round(value).toLocaleString(globalThis.Language?.locale || 'nl-NL');
export const comma = value => Number(value.toFixed(1)).toLocaleString(globalThis.Language?.locale || 'nl-NL');
// A drawing as a picture for a canvas. An iPhone says it is ready before the pictures inside it are: so it is drawn once for nothing.
export async function pictureOf(svg) {
  const image = new Image();
  image.src = URL.createObjectURL(new Blob([svg], {type: 'image/svg+xml'}));
  await image.decode();
  if (svg.includes('href="data:')) { const trial = document.createElement('canvas'); trial.width = trial.height = 60; for (let i = 0; i < 2; i++) { trial.getContext('2d').drawImage(image, 0, 0, 60, 60); await new Promise(done => setTimeout(done, 40)); } }
  return image;
}
export const button = (name, text) => { const node = el('button', name, text); node.type = 'button'; return node; };
export const cat = (file, name = '') => liveCat(file, 'yr-cat ' + name);
// A cat of your travels is special, but a legendary one goes first.
export const rare = ({id}) => { const {key, rank} = rarityOf(id); return key === 'reis' ? 3.5 : rank; };
export const party = ['#ff7d92', '#ffd05a', '#7fd6a0', '#7cc6f0', '#c9a2ee'];

// Older phones cannot draw a box with round corners by themselves.
const pen = globalThis.CanvasRenderingContext2D?.prototype;
if (pen && !pen.roundRect) pen.roundRect = function (x, y, w, h, r = 0) { r = Math.min(r, w / 2, h / 2); this.moveTo(x + r, y); this.arcTo(x + w, y, x + w, y + h, r); this.arcTo(x + w, y + h, x, y + h, r); this.arcTo(x, y + h, x, y, r); this.arcTo(x, y, x + w, y, r); this.closePath(); };

// Follows one finger, also when it leaves the picture.
export function drag(node, {down, move, up}) {
  let held = null;
  node.style.touchAction = 'none';
  node.addEventListener('pointerdown', event => { if (held !== null || event.target.closest?.('button')) return; held = event.pointerId; try { node.setPointerCapture(held); } catch {} down?.(event); });
  node.addEventListener('pointermove', event => { if (event.pointerId === held) move?.(event); });
  for (const name of ['pointerup', 'pointercancel']) node.addEventListener(name, event => { if (event.pointerId !== held) return; held = null; up?.(event); });
}
// A white glove that shows what to do, until somebody does it. x and y in the measure of the scene.
export function hint(kit, way, x, y) {
  const hand = el('i', 'yr-hand way-' + way), {scale} = kit.view;
  hand.style.left = x * scale + 'px'; hand.style.top = y * scale + 'px';
  hand.innerHTML = `<svg viewBox="0 0 60 70" aria-hidden="true"><path d="M22 38V11a6 6 0 0 1 12 0v17l15 3.500a8.500 8.500 0 0 1 6.300 9.600L53 55a15 15 0 0 1-14.800 12.500H31A17 17 0 0 1 17.500 61L4.800 44.500a5.500 5.500 0 0 1 8-7.500Z" fill="#fff" stroke="#2b1b3d" stroke-width="3.500" stroke-linejoin="round"/><path d="M34 30v9M42 32v8" stroke="#2b1b3d" stroke-width="3" stroke-linecap="round" opacity=".35"/><path d="M19 62.500h22l-1.500 6h-19Z" fill="#ff6f88" stroke="#2b1b3d" stroke-width="3" stroke-linejoin="round"/></svg>`;
  kit.node.append(hand);
  let here = true;
  return () => { if (!here) return; here = false; hand.classList.add('gone'); setTimeout(() => hand.remove(), 300); };
}

// ---------- Light ----------
export const fade = (id, stops, more = 'x2="0" y2="1"') => `<linearGradient id="${id}" ${more}>${stops.map(([at, color, alpha]) => `<stop offset="${at}" stop-color="${color}"${alpha === undefined ? '' : ` stop-opacity="${alpha}"`}/>`).join('')}</linearGradient>`;
export const orb = (id, stops, more = '') => `<radialGradient id="${id}" ${more}>${stops.map(([at, color, alpha]) => `<stop offset="${at}" stop-color="${color}"${alpha === undefined ? '' : ` stop-opacity="${alpha}"`}/>`).join('')}</radialGradient>`;
export const glow = (id, color, strong = .9) => orb(id, [[0, color, strong], [.35, color, strong * .38], [1, color, 0]]);
export const rays = (x, y, far, count, from = 0, width = .5) => each(count, i => { const a = from + i / count * Math.PI * 2, b = a + Math.PI * 2 / count * width; return `M${n(x)} ${n(y)}L${n(x + Math.cos(a) * far)} ${n(y + Math.sin(a) * far)}L${n(x + Math.cos(b) * far)} ${n(y + Math.sin(b) * far)}Z`; });

// ---------- Sky ----------
export const sparkle = (x, y, r, fill = '#fff', extra = '') => `<path class="yr-twinkle" ${extra} d="M${n(x)} ${n(y - r)}Q${n(x + r * .14)} ${n(y - r * .14)} ${n(x + r)} ${n(y)}Q${n(x + r * .14)} ${n(y + r * .14)} ${n(x)} ${n(y + r)}Q${n(x - r * .14)} ${n(y + r * .14)} ${n(x - r)} ${n(y)}Q${n(x - r * .14)} ${n(y - r * .14)} ${n(x)} ${n(y - r)}Z" fill="${fill}"/>`;
export function stars(count, w, h, seed = 7, fill = '#fff') {
  const roll = dice(seed);
  return each(count, i => { const x = roll() * w, y = roll() * h, size = roll(); return i % 9 === 0 ? sparkle(x, y, 4 + size * 5, fill, `style="animation-delay:${(-size * 4).toFixed(1)}s"`) : `<circle cx="${n(x)}" cy="${n(y)}" r="${(.7 + size * 1.4).toFixed(2)}" fill="${fill}" opacity="${(.35 + roll() * .6).toFixed(2)}"/>`; });
}
// A cloud of soft balls with a flat bottom. fill: the light, under: the shade.
export function cloud(x, y, s, fill = '#fff', under = '#d5e4f7', seed = 1) {
  const roll = dice(seed * 97 + 11), balls = [[-46, -6, 20], [-24, -20, 26], [6, -30, 32], [36, -16, 25], [56, -4, 17]].map(([bx, by, r]) => [bx + roll() * 6 - 3, by + roll() * 6 - 3, r * (.9 + roll() * .22)]);
  const shape = (grow, dy) => balls.map(([bx, by, r]) => `<circle cx="${n(bx)}" cy="${n(by + dy)}" r="${n(r + grow)}"/>`).join('') + `<path d="M-62 ${dy - 14}h132q9 0 9 9t-9 9h-132q-9 0-9-9t9-9Z"/>`;
  return `<g transform="translate(${n(x)} ${n(y)}) scale(${s})"><g fill="${under}">${shape(0, 4)}</g><g fill="${fill}">${balls.map(([bx, by, r]) => `<circle cx="${n(bx - 1.500)}" cy="${n(by - 1)}" r="${n(r - 3.500)}"/>`).join('')}<path d="M-58-13h122v9H-58Z"/></g></g>`;
}
export const moon = (x, y, r, light = '#fff6d8', dark = '#ecdcae') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${light}"/><g fill="${dark}"><circle cx="${n(x - r * .34)}" cy="${n(y - r * .24)}" r="${n(r * .19)}"/><circle cx="${n(x + r * .3)}" cy="${n(y + r * .28)}" r="${n(r * .25)}"/><circle cx="${n(x + r * .3)}" cy="${n(y - r * .44)}" r="${n(r * .11)}"/><circle cx="${n(x - r * .28)}" cy="${n(y + r * .46)}" r="${n(r * .12)}"/></g><path d="M${n(x - r * .1)} ${n(y - r * .995)}A${r} ${r} 0 1 1 ${n(x - r * .86)} ${n(y + r * .5)}A${n(r * 1.15)} ${n(r * 1.15)} 0 0 0 ${n(x - r * .1)} ${n(y - r * .995)}Z" fill="#fff" opacity=".35"/>`;

// ---------- Things that hang ----------
const sag = (x1, y1, x2, y2, deep, t) => [mix(x1, x2, t), mix(y1, y2, t) + deep * 4 * t * (1 - t)];
export function lampions(x1, y1, x2, y2, deep, count, colors = ['#ffe08a'], {size = 5, wire = '#2b1b3d', glowId = ''} = {}) {
  const [mx, my] = [(x1 + x2) / 2, (y1 + y2) / 2 + deep * 2];
  return `<path d="M${n(x1)} ${n(y1)}Q${n(mx)} ${n(my)} ${n(x2)} ${n(y2)}" fill="none" stroke="${wire}" stroke-width="1.800"/>` + each(count, i => { const [x, y] = sag(x1, y1, x2, y2, deep, (i + .5) / count), color = colors[i % colors.length]; return `${glowId ? `<circle cx="${n(x)}" cy="${n(y + size)}" r="${n(size * 4.400)}" fill="url(#${glowId})"/>` : ''}<rect x="${n(x - size * .38)}" y="${n(y - 1)}" width="${n(size * .76)}" height="${n(size * .7)}" rx="1" fill="${wire}"/><path class="yr-bulb" style="animation-delay:${(-i * .37).toFixed(2)}s" d="M${n(x)} ${n(y + size * .4)}q${n(size)} ${n(size * .5)} ${n(size * .8)} ${n(size * 1.500)}-${n(size * .3)} ${n(size)}-${n(size * .8)} ${n(size)}t-${n(size * .8)}-${n(size)}q-${n(size * .2)}-${n(size)} ${n(size * .8)}-${n(size * 1.500)}Z" fill="${color}"/>`; });
}
export function flags(x1, y1, x2, y2, deep, count, colors = party, size = 15) {
  const [mx, my] = [(x1 + x2) / 2, (y1 + y2) / 2 + deep * 2];
  return each(count, i => { const t = (i + .5) / count, [x, y] = sag(x1, y1, x2, y2, deep, t), turn = Math.atan2(y2 - y1 + deep * 4 * (1 - 2 * t), x2 - x1) * 180 / Math.PI, color = colors[i % colors.length]; return `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(turn)})"><g class="yr-flag" style="animation-delay:${(-i * .31).toFixed(2)}s"><path d="M${-size * .55} -1h${size * 1.1}L0 ${n(size * 1.250)}Z" fill="${color}"/><path d="M0 -1h${n(size * .55)}L0 ${n(size * 1.250)}Z" fill="#2b1b3d" opacity=".1"/></g></g>`; }) + `<path d="M${n(x1)} ${n(y1)}Q${n(mx)} ${n(my)} ${n(x2)} ${n(y2)}" fill="none" stroke="#fff" stroke-width="2.400"/>`;
}
// A cat from behind: ears, head, shoulders. For everybody who watches along.
export function watcher(x, y, s, fill, rim = '', hat = '', seed = 1) {
  const kind = seed % 3, ears = ['M-24-34-27-66-8-52H8L27-66 24-34', 'M-24-34-32-60-9-51H9L32-60 24-34', 'M-24-32-22-68-6-52H6L22-68 24-32'][kind];
  return `<g transform="translate(${n(x)} ${n(y)}) scale(${s})"><path d="${ears}Q31-6 20 2 42 8 45 40H-45Q-42 8-20 2-31-6-24-34Z" fill="${fill}"/>${rim ? `<path d="${ears}" fill="none" stroke="${rim}" stroke-width="2.600" stroke-linejoin="round" stroke-linecap="round"/>` : ''}${hat ? `<path d="M-13-52 1-88 14-51Q0-46-13-52Z" fill="${hat}"/><path d="M-9-62Q0-57 10-61M-5-73Q1-70 7-73" stroke="#fff" stroke-width="3" fill="none" opacity=".75"/><circle cx="1" cy="-89" r="5" fill="#fff"/>` : ''}</g>`;
}
export const grass = (x, y, s, fill) => `<path transform="translate(${n(x)} ${n(y)}) scale(${s})" d="M-13 0Q-14-12-21-19-9-15-7-3-7-19-3-29 2-17 1-3 5-15 14-21 7-11 8 0Z" fill="${fill}"/>`;
// Paint that was thrown at a wall: a wet blot with arms that end in drops, and a few drops that flew on.
export function splat(x, y, s, fill, seed = 1) {
  const roll = dice(seed * 131 + 7), arms = 9 + Math.floor(roll() * 4); let blot = '', drops = '';
  for (let i = 0; i < arms; i++) {
    const a = (i + roll() * .7) / arms * Math.PI * 2, long = 23 + roll() ** 1.6 * 30, end = 2.2 + roll() * 3.4, open = .2 + roll() * .16, at = (angle, far) => n(Math.cos(angle) * far) + ' ' + n(Math.sin(angle) * far), tip = end / long;
    blot += `M${at(a - open, 17)}Q${at(a - tip * .6, 23)} ${at(a - tip, long)}A${n(end)} ${n(end)} 0 1 1 ${at(a + tip, long)}Q${at(a + tip * .6, 23)} ${at(a + open, 17)}Z`;
    if (roll() > .45) drops += `<circle cx="${n(Math.cos(a) * (long + 9 + roll() * 12))}" cy="${n(Math.sin(a) * (long + 9 + roll() * 12))}" r="${n(1.2 + roll() * 2.4)}"/>`;
  }
  return `<g transform="translate(${n(x)} ${n(y)}) scale(${s})"><g fill="${fill}"><circle r="19.500"/><path d="${blot}"/>${drops}</g><path d="M-12-6Q-9-13-2-14" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".5"/></g>`;
}
// A tree with snow on it, and a mandarin.
export const pine = (x, y, s, leaf = '#2f6570', under = '#1f4a5a') => `<g transform="translate(${n(x)} ${n(y)}) scale(${s})"><path d="M-5 0V-16H5V0Z" fill="#4a3350"/>${[[0, 34, 40], [-27, 28, 36], [-51, 21, 34]].map(([low, half, high]) => `<path d="M${-half} ${low - 10}Q0 ${low - 2} ${half} ${low - 10}L0 ${low - 10 - high}Z" fill="${leaf}"/><path d="M${half} ${low - 10}L0 ${low - 10 - high}Q2 ${low - 20} ${half * .2} ${low - 6}Q${half * .7} ${low - 7} ${half} ${low - 10}Z" fill="${under}"/><path d="M0 ${low - 10 - high}L${n(half * .62)} ${n(low - 10 - high * .38)}q-5 5-10 0t-9 1-9-2-9 3-8-1L0 ${low - 10 - high}Z" fill="#fff"/>`).join('')}</g>`;
export const orange = '<ellipse cx="0" cy="1" rx="17" ry="15.500" fill="#ff9a2e"/><path d="M-17 1Q-16 16 0 16.500 16 16 17 1 10 11 0 11T-17 1Z" fill="#e8741a"/><ellipse cx="-6" cy="-5" rx="5" ry="3" fill="#ffd08a" transform="rotate(-24 -6 -5)"/><path d="M0-14V-18" stroke="#6b4a1c" stroke-width="2.600" stroke-linecap="round"/><path d="M0-15Q4-25 15-22 11-12 0-15Z" fill="#4fa85c"/>';
export {blend, el};
