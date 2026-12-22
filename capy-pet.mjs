// The capybara, alive. The painting is cut into a body, a head and two ears; the eyes and the mouth are drawn on top,
// so it can look at your finger, open its mouth, chew, blink, hop, dance and sleep. Everything is measured on the
// 600×600 sheet of the painting, the same sheet the clothes are drawn on (capy-outfits.mjs).
//
// createPet(host) puts it in an element; the house (capy-house.mjs) calls tick() for every picture on the screen.
import {wear} from './capy-outfits.mjs';

const SHEET = 600;
const parts = {
  body: {file: './capy-body.webp', x: 0, y: 0, w: 600, h: 600},
  near: {file: './capy-ear-near.webp', x: 168, y: 28, pivot: [232, 98]},
  far: {file: './capy-ear-far.webp', x: 334, y: 10, pivot: [374, 64]},
  head: {file: './capy-head.webp', x: 0, y: 0, w: 600, h: 600}
};
// Other colours are mixed from the same painting: `mix` of the light and dark of the fur in the colour `tint`.
const dyes = {
  cocoa: {tint: [1.08, .76, .56], mix: .45, light: .7},
  cream: {tint: [1.18, 1.08, .96], mix: .62, light: 1.04},
  rose: {tint: [1.36, .93, .95], mix: .62, light: 1.02},
  snow: {tint: [1.16, 1.2, 1.29], mix: .88, light: 1.02},
  night: {tint: [.72, .7, 1.16], mix: .84, light: .72},
  gold: {tint: [1.44, 1.05, .38], mix: .85, light: 1.03},
  rainbow: {tint: [1, 1, 1], mix: .8, light: 1.04, bands: [[1.4, .88, .92], [1.34, 1.08, .7], [.9, 1.2, .88], [.8, 1.02, 1.36], [1.12, .88, 1.36]]}
};
// Lighter fur: [x, y, width, height, shape] of every patch.
const patches = {
  spots: {body: [[176, 392, 40, 32], [142, 462, 26, 24], [236, 338, 24, 19], [232, 432, 17, 15], [440, 408, 24, 28], [410, 350, 15, 13], [196, 300, 20, 14]], head: [[214, 170, 20, 17], [262, 84, 26, 13], [238, 128, 11, 9], [352, 92, 15, 9]]},
  socks: {body: [[300, 556, 46, 44], [362, 556, 42, 44], [208, 562, 58, 34], [420, 556, 44, 32]]},
  hearts: {body: [[172, 398, 34, 32, 'heart'], [134, 468, 22, 21, 'heart'], [232, 336, 22, 21, 'heart'], [236, 446, 17, 16, 'heart'], [440, 412, 24, 23, 'heart'], [188, 306, 15, 14, 'heart']], head: [[212, 168, 17, 16, 'heart'], [256, 84, 17, 16, 'heart']]},
  stars: {body: [[172, 398, 36, 36, 'star'], [134, 470, 23, 23, 'star'], [234, 336, 24, 24, 'star'], [236, 448, 18, 18, 'star'], [440, 410, 26, 26, 'star'], [190, 304, 15, 15, 'star']], head: [[212, 168, 18, 18, 'star'], [256, 84, 17, 17, 'star']]}
};
// How far inside a patch a spot is: above 0 is inside.
const depth = {
  round: (dx, dy, x, y) => 1.04 - Math.hypot(dx, dy) + wobble(x, y) * .13,
  heart(dx, dy) { const a = dx * 1.18, b = .16 - dy * 1.18, c = a * a + b * b - 1; return a * a * b * b * b - c * c * c + .02; },
  star(dx, dy) {
    const fifth = Math.PI / 5, turn = Math.abs(((Math.atan2(dx, -dy) + fifth) % (2 * fifth) + 2 * fifth) % (2 * fifth) - fifth);
    return .5 * Math.sin(fifth) / (.5 * Math.sin(fifth - turn) + Math.sin(turn)) - Math.hypot(dx, dy);
  }
};
function band(bands, x, y) {
  const at = Math.max(0, Math.min(.999, (x * .75 + y - 130) / 760)) * (bands.length - 1), i = Math.floor(at), f = at - i, k = f * f * (3 - 2 * f);
  return bands[i].map((value, c) => value + (bands[i + 1][c] - value) * k);
}

const pictures = {};
function picture(name) {
  return pictures[name] ||= new Promise((resolve, reject) => {
    const image = new Image();
    image.decoding = 'async';
    image.onload = () => resolve(image);
    image.onerror = () => { delete pictures[name]; reject(Error('Plaatje ontbreekt: ' + name)); };
    image.src = parts[name].file;
  });
}
const wobble = (x, y) => Math.sin(x * .23 + y * .31) * .5 + Math.sin(y * .19 - x * .29) * .4 + Math.sin(x * .5 + y * .62) * .25;
function paint(canvas, image, name, coat, pattern) {
  const w = canvas.width = image.naturalWidth, h = canvas.height = image.naturalHeight, ctx = canvas.getContext('2d', {willReadFrequently: false});
  ctx.drawImage(image, 0, 0);
  const dye = dyes[coat], spots = patches[pattern]?.[name];
  if (!dye && !spots) return;
  const data = ctx.getImageData(0, 0, w, h), px = data.data;
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) {
    if (!px[i + 3]) continue;
    let r = px[i], g = px[i + 1], b = px[i + 2];
    const tone = r * .3 + g * .59 + b * .11;
    if (dye) {
      const {mix, light, bands} = dye, tint = bands ? band(bands, x + parts[name].x, y + parts[name].y) : dye.tint;
      r = (r * (1 - mix) + tone * tint[0] * mix) * light;
      g = (g * (1 - mix) + tone * tint[1] * mix) * light;
      b = (b * (1 - mix) + tone * tint[2] * mix) * light;
    }
    if (spots && tone > 92) {
      let most = 0;
      for (const [cx, cy, rx, ry, shape = 'round'] of spots) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        if (dx > 1.4 || dx < -1.4 || dy > 1.4 || dy < -1.4) continue;
        most = Math.max(most, Math.min(1, depth[shape](dx, dy, x, y) * (shape === 'round' ? 4 : 9)));
      }
      if (most > 0) {
        const light = Math.min(1.06, .34 + tone / 270), k = most * .74;
        r += (255 * light - r) * k; g += (241 * light - g) * k; b += (217 * light - b) * k;
      }
    }
    px[i] = r; px[i + 1] = g; px[i + 2] = b;
  }
  ctx.putImageData(data, 0, 0);
}

const ink = '#3d2013', line = `stroke="${ink}" stroke-linecap="round" stroke-linejoin="round" fill="none"`;
const nearEye = 'M279 150C280 137 288 123.5 301 123.5C313.5 123.5 321 134 321 148C321 152 319.5 155 317 155.6L291 162.6C284 161.5 279 156 279 150Z';
const farEye = 'M416.5 95C417.5 92.5 420 92 423 93.5C431 98 438 104 444 110.5C441 113.5 437 114.2 433 112.5C426 108.5 419.5 101.5 416.5 95Z';
const face = id => `<defs><radialGradient id="${id}iris" cx=".5" cy=".62" r=".6"><stop offset="0" stop-color="#8a5030"/><stop offset=".62" stop-color="#4a2716"/><stop offset="1" stop-color="#2e160c"/></radialGradient>
  <radialGradient id="${id}rosy"><stop offset="0" stop-color="#ff7d6b" stop-opacity=".75"/><stop offset="1" stop-color="#ff7d6b" stop-opacity="0"/></radialGradient>
  <clipPath id="${id}near"><path d="${nearEye}"/></clipPath><clipPath id="${id}mouth"><path data-cp="hole"/></clipPath></defs>
  <ellipse data-cp="rosy" cx="265" cy="191" rx="46" ry="32" fill="url(#${id}rosy)" opacity="0"/>
  <g transform="translate(300 145) scale(1.14) translate(-300 -145)">
    <g data-cp="open"><path d="${nearEye}" fill="#fff6ec"/><g clip-path="url(#${id}near)"><g data-cp="iris"><ellipse cx="303" cy="143.5" rx="17.5" ry="19.5" fill="url(#${id}iris)"/><circle cx="308.5" cy="135" r="5.2" fill="#fff"/><circle cx="297.5" cy="151.5" r="2.6" fill="#fff" opacity=".75"/></g><path data-cp="lid" d="M270 90H332V126Q300 118 270 130Z" fill="#d9954f"/></g>
      <path data-cp="lash" d="M278 151C279.5 137 288 123 301 123C314 123 321.5 134 321.5 148" ${line} stroke-width="5.4"/><path d="M279.5 143l-6-3.5M283.5 134.5l-5-5" ${line} stroke-width="3.4"/></g>
    <path data-cp="happy" d="M277 153Q299 121 322 149" ${line} stroke-width="6"/><path data-cp="calm" d="M277 143Q299 163 322 140" ${line} stroke-width="5.4"/>
  </g>
  <g data-cp="open2"><path d="${farEye}" fill="${ink}"/><circle data-cp="glint" cx="428" cy="101.8" r="2.8" fill="#fff"/></g><path data-cp="happy2" d="M414 101Q428 89 442 114" ${line} stroke-width="5"/><path data-cp="calm2" d="M414 97Q424 112 442 111" ${line} stroke-width="4.6"/>
  <path data-cp="brow" d="M286 104Q298 97 312 101" ${line} stroke-width="4" opacity="0"/>
  <g data-cp="jaws"><path data-cp="lips" fill="#7d2f2c" ${line.replace('fill="none"', '')} stroke-width="4.2"/><g clip-path="url(#${id}mouth)"><g data-cp="tongue"><ellipse cx="445" cy="270" rx="19" ry="14" fill="#f0858a"/><path d="M445 262v14" stroke="#d9656f" stroke-width="2.4" stroke-linecap="round"/></g><path data-cp="teeth" d="M433 222h23v15q-5.5 4-11.5 0-6 4-11.5 0Z" fill="#fffdf6" stroke="#e3d3bd" stroke-width="1.4"/></g></g>
  <path data-cp="smile" ${line} stroke="#5a3018" stroke-width="4"/>`;
const smiles = {
  smile: 'M421 232Q429 244.5 442 244Q457.5 242.5 467 224.5', sad: 'M425 245Q434 233 446 232.5Q456 232.5 463 238',
  chewA: 'M427 236Q444 249 463 231', chewB: 'M429 241Q444 235 461 236', calm: 'M426 236Q433 243 442 242.5Q453 241.5 460 232', oh: 'M437 238a7 6 0 1 0 14-2a7 6 0 1 0-14 2'
};

// Soap on the capybara: [x, y, size]; the first ones sit on its head.
const suds = {
  head: [[262, 60, 26], [300, 44, 30], [340, 56, 27], [236, 96, 22], [318, 78, 20], [280, 86, 18], [214, 150, 20], [372, 84, 18], [232, 200, 22], [206, 190, 15]],
  body: [[190, 262, 28], [230, 286, 24], [280, 296, 26], [336, 300, 24], [388, 288, 24], [430, 276, 22], [150, 330, 26], [210, 336, 22], [440, 330, 22], [320, 344, 20], [120, 390, 24], [260, 372, 24], [390, 356, 20]]
};
const bubble = ([x, y, r]) => `<g class="cp-sud" style="transform-origin:${x}px ${y}px"><circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x}" cy="${y}" r="${r - 1.5}" fill="none" stroke="#c5e6f2" stroke-width="3"/><path d="M${x - r * .55} ${y - r * .1}q${r * .1}-${r * .5} ${r * .55}-${r * .5}" stroke="#a9d9ea" stroke-width="3" fill="none" stroke-linecap="round"/></g>`;
const smudge = (x, y, s, turn = 0) => `<path transform="translate(${x} ${y}) rotate(${turn}) scale(${s})" d="M-20-3q-3-11 8-12 5-8 14-3 11-4 15 5 9 5 2 13 0 9-11 8-8 7-15 0-12 2-13-11Z"/>`;
const dirt = {
  head: [[[226, 158, .9, 10], [372, 118, .7, -20]], [[300, 214, .85, 0], [402, 190, .7, 30]], [[262, 112, .8, -30], [336, 160, .7, 60]]],
  body: [[[170, 380, 1.3, 0], [410, 430, 1.1, 40]], [[260, 330, 1.1, 20], [128, 470, 1.1, 80], [310, 500, 1, 0]], [[210, 470, 1.4, 50], [380, 340, 1.1, 10], [350, 440, .9, 90]]]
};
const mud = place => `<svg class="cp-layer" viewBox="0 0 600 600" aria-hidden="true" fill="#5d3f28">${dirt[place].map(group => `<g class="cp-mud" opacity="0">${group.map(spot => smudge(...spot)).join('')}</g>`).join('')}</svg>`;
const lather = place => `<svg class="cp-layer" viewBox="0 0 600 600" aria-hidden="true">${suds[place].map(bubble).join('')}</svg>`;

let count = 0;
const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
const between = (low, high) => low + Math.random() * (high - low);

export function createPet(host, {calm = false} = {}) {
  host.innerHTML = `<span class="cp-shadow"></span><span class="cp-all"><span class="cp-layer cp-back"></span><canvas class="cp-layer cp-body"></canvas>${mud('body')}
    <span class="cp-layer cp-head"><canvas class="cp-ear cp-near"></canvas><canvas class="cp-ear cp-far"></canvas><canvas class="cp-layer cp-face"></canvas>${mud('head')}<svg class="cp-layer" viewBox="0 0 600 600" aria-hidden="true">${face('cp' + ++count + '-')}</svg>
    <span class="cp-layer cp-glasses"></span><span class="cp-layer cp-clip"></span><span class="cp-layer cp-hat"></span>${lather('head')}</span>
    <span class="cp-layer cp-neck"></span>${lather('body')}</span>`;
  const $ = name => host.querySelector('.' + name), at = Object.fromEntries([...host.querySelectorAll('[data-cp]')].map(node => [node.dataset.cp, node]));
  const layers = {shadow: $('cp-shadow'), all: $('cp-all'), back: $('cp-back'), body: $('cp-body'), head: $('cp-head'), near: $('cp-near'), far: $('cp-far'), neck: $('cp-neck')};
  const places = {hat: $('cp-hat'), clip: $('cp-clip'), glasses: $('cp-glasses'), neck: $('cp-neck')};
  const muddy = [...host.querySelectorAll('svg')].filter(svg => svg.querySelector('.cp-mud')).map(svg => [...svg.children]);
  const foamy = [...host.querySelectorAll('.cp-sud')];
  const bodyExtras = [host.querySelectorAll('.cp-all > svg')].flatMap(list => [...list]);
  for (const name of ['near', 'far']) {
    const {x, y, pivot} = parts[name], node = layers[name];
    picture(name).then(image => {
      const w = image.naturalWidth, h = image.naturalHeight;
      Object.assign(node.style, {left: x / 6 + '%', top: y / 6 + '%', width: w / 6 + '%', height: h / 6 + '%', transformOrigin: (pivot[0] - x) / w * 100 + '% ' + (pivot[1] - y) / h * 100 + '%'});
    }).catch(() => {});
  }

  let look = '', worn = {}, gaze = null, glance = null, mood = 'gewoon', moment = null, chewUntil = 0, asleep = false, dancing = false, stroke = 0, wide = 0, still = calm, clock = 0;
  let nextBlink = 1.6, blink = 0, nextEar = 3, nextGlance = 4, hops = [], shiver = 0, tilt = 0;
  // Every moving value is a small spring: where it is, how fast it goes.
  const v = {};
  for (const name of ['y', 'x', 'lean', 'squash', 'turn', 'hx', 'hy', 'near', 'far', 'gx', 'gy', 'mouth', 'lid']) v[name] = {at: 0, speed: 0};
  const spring = (name, target, stiff, damp, dt) => {
    const s = v[name];
    if (still) { s.at = target; s.speed = 0; return; }
    s.speed += ((target - s.at) * stiff - s.speed * damp) * dt;
    s.at += s.speed * dt;
  };
  const set = (node, name, value) => {
    const before = node.cpNow ||= {};
    if (before[name] === value) return;
    before[name] = value;
    if (name === 'transform' && node instanceof HTMLElement) node.style.transform = value; else node.setAttribute(name, value);
  };
  const show = (name, on) => set(at[name], 'visibility', on ? 'visible' : 'hidden');

  async function dress({color = 'honey', pattern = 'plain'}) {
    const wanted = color + pattern;
    if (look === wanted) return;
    look = wanted;
    try {
      const images = await Promise.all(Object.keys(parts).map(async name => [name, await picture(name)]));
      if (look !== wanted) return;
      for (const [name, image] of images) paint(name === 'body' ? layers.body : name === 'head' ? $('cp-face') : layers[name], image, name, color, pattern);
      const lid = {cocoa: '#9b663c', cream: '#e6bd8c', rose: '#dc9484', snow: '#e2dfdd', night: '#6b5f86', gold: '#eebb4e', rainbow: '#efc49a'}[color] || '#dd9b55';
      at.lid.setAttribute('fill', lid);
      host.classList.add('cp-ready');
    } catch { look = ''; }
  }
  // outfit: {hat, clip, glasses, neck} with the plain name of each piece.
  function outfit(next) {
    for (const slot of Object.keys(places)) {
      if (worn[slot] === next[slot]) continue;
      places[slot].innerHTML = next[slot] ? wear(next[slot]) : '';
      if (slot === 'neck') layers.back.innerHTML = next.neck ? wear(next.neck, 'back') : '';
    }
    worn = {...next};
  }

  const express = (kind, seconds = 1.4) => { moment = {kind, until: clock + seconds}; };
  function hop(power = 1, turns = 0) {
    if (still) return;
    if (v.y.at > 2) return;
    v.squash.speed -= 2.2 * power;
    hops.push({at: clock + .11, power, turns});
  }
  // Where something of the capybara is on the screen.
  function point(name = 'mouth') {
    const box = host.getBoundingClientRect(), [x, y] = {mouth: [445, 240], eyes: [340, 130], head: [310, 170], top: [310, 40], body: [290, 400], belly: [320, 360]}[name];
    return [box.left + (x + v.hx.at) / SHEET * box.width, box.top + (y + v.hy.at - v.y.at) / SHEET * box.height];
  }

  function tick(dt) {
    dt = Math.min(dt, .05);
    clock += dt;
    const n = value => value.toFixed(1), breath = still ? 0 : Math.sin(clock * (asleep ? 1.5 : 2.1)) * (asleep ? 1.7 : 1), chewing = clock < chewUntil;
    if (moment && clock > moment.until) moment = null;

    // Looking around: your finger first, then whatever crosses its mind.
    if (!still && clock > nextGlance) {
      glance = Math.random() < .55 ? [between(-1, 1), between(-.7, .7)] : null;
      nextGlance = clock + between(1.6, 4.5);
    }
    let gx = 0, gy = 0;
    if (gaze) {
      const box = host.getBoundingClientRect(), dx = (gaze[0] - box.left) / box.width - .58, dy = (gaze[1] - box.top) / box.height - .24;
      gx = clamp(dx * 1.9, -1.25, 1); gy = clamp(dy * 1.9, -1, 1);
    } else if (glance && !asleep) [gx, gy] = glance;
    if (asleep) { gx = 0; gy = 0; }
    spring('gx', gx, 170, 20, dt); spring('gy', gy, 170, 20, dt);

    // The body: hopping, leaning, dancing.
    const beat = clock * Math.PI * 2 * 1.75;
    for (const jump of hops) if (!jump.done && clock >= jump.at) { jump.done = true; v.y.speed = 640 * Math.sqrt(jump.power); }
    hops = hops.filter(jump => !jump.done);
    if (v.y.at > 0 || v.y.speed > 0) {
      v.y.speed -= 2700 * dt;
      v.y.at += v.y.speed * dt;
      if (v.y.at <= 0) { v.squash.speed -= Math.min(4.2, -v.y.speed / 210); v.y.at = 0; v.y.speed = 0; }
    }
    let lean = tilt, bounce = 0;
    if (dancing && !still) { lean = Math.sin(beat / 2) * 5.5; bounce = Math.abs(Math.sin(beat / 2)) * 15; }
    if (shiver > clock && !still) lean += Math.sin(clock * 46) * 3.4;
    spring('lean', lean, 150, 15, dt);
    spring('squash', 0, 420, 15, dt);
    spring('x', 0, 120, 14, dt);

    // The head follows the eyes a little, and leans into your hand.
    let turn = gx * 2.6 + gy * 2.2, hx = gx * 5, hy = gy * 5;
    if (asleep) { turn = 5; hy = 15; hx = 4; }
    else if (mood === 'sip' && !moment) { turn += 3; hy += 8; }
    if (stroke) { turn += stroke * 6; hy -= 4; }
    if (chewing && !still) { hy += Math.sin(clock * 21) * 3.2; turn += Math.sin(clock * 10.5) * 1.5; }
    if (dancing && !still) turn += Math.sin(beat / 2 + .6) * 4;
    if (wide > .3) { turn -= 3; hy -= 4; }
    spring('turn', turn, 130, 15, dt); spring('hx', hx, 130, 17, dt); spring('hy', hy, 150, 17, dt);

    // Ears: a flick now and then, and they hang when it is sad or asleep.
    if (!still && clock > nextEar) { const ear = Math.random() < .5 ? 'near' : 'far'; v[ear].speed += between(150, 230) * (Math.random() < .5 ? -1 : 1); nextEar = clock + between(2.5, 7); }
    const droop = asleep ? 6 : mood === 'sip' ? 8 : 0;
    spring('near', -droop, 260, 13, dt); spring('far', droop, 260, 13, dt);

    // Blinking.
    if (!still && clock > nextBlink) { blink = clock; nextBlink = clock + (Math.random() < .2 ? .32 : between(2.2, 6)); }
    const since = clock - blink, lids = since < .15 && blink ? 1 : 0;
    const kind = asleep ? 'calm' : moment?.kind || (stroke ? 'happy' : chewing ? 'chew' : dancing ? 'dance' : '');
    const happy = kind === 'happy' || kind === 'dance' && Math.sin(beat / 8) > 0, shut = kind === 'calm' || kind === 'yawn' || (!happy && lids);
    show('open', !happy && !shut); show('open2', !happy && !shut); show('happy', happy); show('happy2', happy); show('calm', shut); show('calm2', shut);
    const heavy = mood === 'moe' ? 15 : mood === 'sip' ? 11 : wide > .3 || kind === 'wow' ? -8 : 0;
    spring('lid', heavy, 200, 24, dt);
    set(at.lid, 'transform', `translate(0 ${v.lid.at.toFixed(1)}) rotate(${mood === 'sip' ? -9 : 0} 300 130)`);
    set(at.iris, 'transform', `translate(${(v.gx.at * 5.4).toFixed(1)} ${(v.gy.at * 4.6).toFixed(1)})`);
    set(at.glint, 'transform', `translate(${(v.gx.at * 2.4).toFixed(1)} ${(v.gy.at * 1.8).toFixed(1)})`);
    set(at.brow, 'opacity', mood === 'sip' && !asleep && !happy ? '.75' : '0');
    set(at.rosy, 'opacity', stroke || happy ? '1' : mood === 'blij' ? '.35' : '0');

    // The mouth: a line, or open when there is something to eat, to laugh or to yawn about.
    const gap = kind === 'yawn' ? .95 : kind === 'laugh' || kind === 'dance' && happy ? .5 : kind === 'wow' ? .3 : wide;
    spring('mouth', chewing ? 0 : gap, 330, 26, dt);
    const o = v.mouth.at;
    show('jaws', o > .08); show('smile', o <= .08);
    show('teeth', o > .08); show('tongue', o > .08);
    if (o > .08) {
      const d = `M${n(419 - o * 2)} ${n(231 - o * 4)}Q${n(443)} ${n(241 - o * 9)} ${n(468 + o)} ${n(222 - o * 3)}C${n(474 + o * 3)} ${n(236 + o * 26)} ${n(462 + o * 2)} ${n(244 + o * 30)} ${n(445)} ${n(244 + o * 30)}C${n(428 - o * 4)} ${n(244 + o * 30)} ${n(418 - o * 5)} ${n(238 + o * 22)} ${n(419 - o * 2)} ${n(231 - o * 4)}Z`;
      set(at.lips, 'd', d); set(at.hole, 'd', d);
      set(at.tongue, 'transform', `translate(0 ${(-16 + o * 17).toFixed(1)})`);
    } else set(at.smile, 'd', smiles[chewing ? Math.sin(clock * 21) > 0 ? 'chewA' : 'chewB' : asleep ? 'calm' : mood === 'sip' && !moment && !stroke ? 'sad' : 'smile']);

    const s = v.squash.at, lift = v.y.at + bounce, puff = breath * .0125;
    set(layers.all, 'transform', `translate(${(v.x.at / 6).toFixed(2)}%,${(-lift / 6).toFixed(2)}%) rotate(${v.lean.at.toFixed(2)}deg) scale(${(1 - s * .55).toFixed(4)},${(1 + s).toFixed(4)})`);
    const chest = `scale(${(1 + puff * .45).toFixed(4)},${(1 + puff).toFixed(4)})`;
    for (const node of [layers.body, layers.back, layers.neck, ...bodyExtras]) set(node, 'transform', chest);
    set(layers.head, 'transform', `translate(${(v.hx.at / 6).toFixed(2)}%,${((v.hy.at - puff * 330) / 6).toFixed(2)}%) rotate(${v.turn.at.toFixed(2)}deg)`);
    set(layers.near, 'transform', `rotate(${clamp(v.near.at, -10, 10).toFixed(1)}deg)`); set(layers.far, 'transform', `rotate(${clamp(v.far.at, -10, 10).toFixed(1)}deg)`);
    set(layers.shadow, 'transform', `scale(${(1 - Math.min(.45, lift / 420)).toFixed(3)})`);
  }

  return {
    host, dress, outfit, tick, point, hop, express,
    // Your finger, or something that flies by: a place on the screen, or nothing.
    look(place) { gaze = place; if (place) nextGlance = clock + 1; },
    mood(next) { mood = next; },
    sleep(on) { asleep = on; if (on) moment = null; },
    get asleep() { return asleep; },
    // Doing more than breathing and looking around? Then every picture counts.
    get lively() { return Boolean(gaze || stroke || wide || moment || dancing || tilt || hops.length || v.y.at > 0 || clock < chewUntil || clock < shiver || Math.abs(v.squash.speed) > .03 || Math.abs(v.lean.speed) > 1); },
    dance(on) { dancing = on; },
    // Being stroked: -1 to 1, the side your hand is moving to; 0 when it stops.
    stroke(side) { stroke = side; },
    wide(amount) { wide = amount; },
    chew(seconds) { chewUntil = clock + seconds; },
    shiver(seconds = .7) { shiver = clock + seconds; },
    // Pushed or hit: it leans away and springs back.
    bump(side, power = 1) { v.lean.speed += side * 95 * power; v.squash.speed -= 1.3 * power; v.x.speed += side * 120 * power; v.turn.speed += side * 60 * power; },
    // How dirty it is, from 0 to 1.
    dirty(amount) { for (const groups of muddy) groups.forEach((group, i) => group.setAttribute('opacity', clamp(amount * 3 - i, 0, 1) * .5)); },
    // Soap: how much of it is on, from 0 to 1.
    foam(amount) { foamy.forEach((node, i) => node.classList.toggle('on', (i * 7 % foamy.length) / foamy.length < amount)); },
    // Leaning while it runs, in degrees; and a short nod when something lands on its head.
    tilt(degrees) { tilt = degrees; },
    nod() { v.hy.speed += 130; v.squash.speed -= .9; },
    calm(on) { still = on; }
  };
}
