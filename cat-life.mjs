// Living cats: the same drawings (assets/skin-*.svg), but as a part of the page. So they blink, look at your finger,
// laugh, doze off and duck when something goes wrong. Every drawing has its eyes in a group of its own (class "eyes").
//
//   liveCat(file)   a new living cat, for example on the board
//   enliven(img)    gives an ordinary picture of a cat a living version that follows its src
//
// Now and then one cat in sight does something small. Without a cat in sight, or with "reduce motion" on, nothing runs.
const SVG = 'http://www.w3.org/2000/svg';
const drawings = new Map(), texts = new Map(), cats = new Set(), parts = new WeakMap();
let serial = 0;

const still = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : {matches: false};
export const calm = () => still.matches;
export const pick = list => list[Math.floor(Math.random() * list.length)];
const isCat = file => /(^|\/)skin-[\w-]+\.svg$/.test(file || '');
const group = (name, ...children) => {
  const node = document.createElementNS(SVG, 'g');
  node.setAttribute('class', name);
  node.append(...children);
  return node;
};

// The drawing of a cat as text. Asked for once, then it is there at once.
export function loadCat(file) {
  if (!drawings.has(file)) {
    drawings.set(file, fetch(file).then(answer => answer.ok ? answer.text() : '').then(text => { texts.set(file, text); return text; })
      .catch(() => { drawings.delete(file); return ''; }));
  }
  return drawings.get(file);
}

function draw(host, text) {
  if (!text.includes('<svg')) return;
  // Gradients and masks have a name. Each cat gets names of its own, so two cats never share one.
  const own = 'cat' + serial++ + '-', holder = document.createElement('div');
  holder.innerHTML = text.replace(/ id="/g, ' id="' + own).replace(/url\(#/g, 'url(#' + own).replace(/href="#/g, 'href="#' + own);
  const svg = holder.querySelector('svg'), eyes = svg.querySelector('.eyes');
  svg.setAttribute('aria-hidden', 'true');
  if (eyes) {
    const look = group('cat-look'), shapes = [...eyes.querySelectorAll('ellipse')], value = (shape, name) => Number(shape.getAttribute(name));
    const left = shapes[0], right = shapes.find(shape => value(shape, 'cx') > value(left, 'cx') + 15) || left, fill = left.getAttribute('fill') || '#2f1d2b';
    // The closed eyes: two bows. Laughing they go up, asleep they hang down.
    const bows = up => {
      const path = document.createElementNS(SVG, 'path');
      path.setAttribute('d', eyes.dataset[up ? 'glad' : 'dozy'] || [left, right].map(shape => `M${value(shape, 'cx') - 4.6} ${value(shape, 'cy') + (up ? 1.8 : -.6)}q4.6 ${up ? -6 : 5} 9.2 0`).join(''));
      path.setAttribute('class', up ? 'cat-glad' : 'cat-dozy');
      path.setAttribute('stroke', fill.startsWith('url') ? '#7cf06a' : fill);
      return path;
    };
    eyes.replaceWith(look);
    look.append(eyes, bows(true), bows(false));
    parts.set(host, {svg, look, eyes});
  } else parts.set(host, {svg});
  host.replaceChildren(svg);
}

export function liveCat(file, className = '') {
  const host = document.createElement('span');
  host.className = ('cat-live ' + className).trim();
  host.dataset.cat = file;
  cats.add(host);
  const text = texts.get(file);
  if (text) draw(host, text);
  else {
    // Until the drawing is in, the ordinary picture stands there.
    const picture = document.createElement('img');
    picture.src = file;
    picture.alt = '';
    host.append(picture);
    loadCat(file).then(late => { if (late && host.dataset.cat === file) draw(host, late); });
  }
  start();
  return host;
}

export function enliven(img) {
  if (!img || parts.has(img)) return;
  parts.set(img, {});
  const host = document.createElement('span');
  host.className = ('cat-live ' + img.className).trim();
  img.after(host);
  cats.add(host);
  const follow = () => {
    const file = img.getAttribute('src');
    if (!isCat(file)) { img.classList.remove('cat-still'); host.replaceChildren(); delete host.dataset.cat; return; }
    if (host.dataset.cat === file) return;
    host.dataset.cat = file;
    loadCat(file).then(text => {
      if (!text || host.dataset.cat !== file) return;
      draw(host, text);
      img.classList.add('cat-still');
    });
  };
  follow();
  new MutationObserver(follow).observe(img, {attributes: true, attributeFilter: ['src']});
  start();
  return host;
}

// ---------- What a cat can do ----------
const svgOf = host => parts.get(host)?.svg;
const inSight = host => host.isConnected && !!host.dataset.cat && host.offsetParent !== null;
const play = (host, frames, options) => svgOf(host)?.animate(frames, {easing: 'cubic-bezier(.3,.7,.3,1)', ...options});

export function blink(host, times = 1) {
  parts.get(host)?.eyes?.animate([{transform: 'scaleY(1)'}, {transform: 'scaleY(.08)', offset: .45}, {transform: 'scaleY(1)'}], {duration: 170, iterations: times, easing: 'ease-in-out'});
}
// x and y run from -1 to 1.
export function look(host, x = 0, y = 0) {
  const at = parts.get(host)?.look;
  if (at) at.style.transform = x || y ? `translate(${(x * 2.5).toFixed(2)}px,${(y * 1.9).toFixed(2)}px)` : '';
}
const moods = new WeakMap();
// glad: laughing eyes, dozy: asleep, small: a fright. Goes away by itself.
// De Casinobaas wears a roulette wheel: when he laughs, the ball runs round it.
function roll(host) {
  // The Gelukskat waves.
  const paw = host.querySelector('.cat-wave');
  if (paw && !still.matches && !paw.getAnimations().length) paw.animate([0, -9, 5, -9, 5, 0].map(turn => ({transform: `rotate(${turn}deg)`, transformOrigin: '85px 96px'})), {duration: 1300, easing: 'ease-in-out'});
  const ball = host.querySelector('.hat-ball');
  if (!ball || still.matches || ball.getAnimations().length) return;
  const start = Math.atan2(.5, .85), spot = turn => `translate(${(48 + Math.cos(turn) * 23.5 - 68).toFixed(2)}px,${(17 + Math.sin(turn) * 9 - 21.5).toFixed(2)}px)`;
  ball.animate(Array.from({length: 73}, (_, i) => ({transform: i % 72 ? spot(start - i / 72 * Math.PI * 6) : 'none'})), {duration: 2200, easing: 'cubic-bezier(.2,.6,.3,1)'});
}
// The Restjeskat has eyes that go their own way, and a fork that wobbles along.
function reel(host) {
  const pupils = [...host.querySelectorAll('.cat-pupil')];
  if (!pupils.length || still.matches || pupils[0].getAnimations().length) return;
  pupils.forEach((pupil, i) => {
    const [cx, cy, far] = pupil.dataset.orbit.split(' ').map(Number), own = pupil.querySelector('ellipse'), x = Number(own.getAttribute('cx')), y = Number(own.getAttribute('cy')), from = Math.atan2(y - cy, x - cx);
    pupil.animate(Array.from({length: 37}, (_, step) => { const turn = from + (i ? -1 : 1) * step / 36 * Math.PI * 4; return {transform: step % 36 ? `translate(${(cx + Math.cos(turn) * far - x).toFixed(2)}px,${(cy + Math.sin(turn) * far - y).toFixed(2)}px)` : 'none'}; }), {duration: 1300, easing: 'cubic-bezier(.3,.1,.3,1)'});
  });
  host.querySelector('.cat-fork')?.animate([0, 9, -8, 6, -4, 2, 0].map(turn => ({transform: `rotate(${turn}deg)`, transformOrigin: '52px 33px'})), {duration: 1100, easing: 'ease-out'});
}
export function mood(host, name, time = 900) {
  if (name === 'glad') { roll(host); reel(host); }
  clearTimeout(moods.get(host));
  host.classList.remove('is-glad', 'is-dozy', 'is-small');
  if (!name) return;
  host.classList.add('is-' + name);
  if (time) moods.set(host, setTimeout(() => host.classList.remove('is-' + name), time));
}
export function hop(host, high = 14, delay = 0) {
  return play(host, [{transform: 'none'}, {transform: 'scale(1.1,.86)', offset: .22}, {transform: `translateY(-${high}%) scale(.95,1.07)`, offset: .5}, {transform: 'scale(1.06,.93)', offset: .78}, {transform: 'none'}], {duration: 520, delay});
}
export function tilt(host, side = Math.random() < .5 ? -1 : 1) {
  return play(host, [{transform: 'none'}, {transform: `rotate(${side * 9}deg)`, offset: .25}, {transform: `rotate(${side * 9}deg)`, offset: .75}, {transform: 'none'}], {duration: 1300, easing: 'ease-in-out'});
}
export function shake(host) {
  return play(host, [0, -7, 7, -6, 5, 0].map(angle => ({transform: `rotate(${angle}deg)`})), {duration: 420});
}
export function stretch(host) {
  return play(host, [{transform: 'none'}, {transform: 'scale(1.1,.88)', offset: .3}, {transform: 'scale(.93,1.12)', offset: .62}, {transform: 'none'}], {duration: 1000, easing: 'ease-in-out'});
}
// Down behind the edge, and after a while carefully up again: first only the eyes.
export function duck(host, time = 1500) {
  if (calm() || !svgOf(host)) return;
  host.classList.add('ducks');
  const deep = 'translateY(94%)', peeking = 'translateY(38%)', part = 170 / time;
  const move = play(host, [{transform: 'none'}, {transform: deep, offset: part}, {transform: deep, offset: .5}, {transform: peeking, offset: .6}, {transform: peeking, offset: .84}, {transform: 'none'}], {duration: time, easing: 'ease-in-out'});
  move.onfinish = move.oncancel = () => { host.classList.remove('ducks'); look(host); };
  setTimeout(() => look(host, -1), time * .62);
  setTimeout(() => look(host, 1), time * .73);
}

// ---------- Everyone looks at one spot ----------
let spot = null, frame = 0, rest = 0;
function turn() {
  frame = 0;
  if (!spot || calm()) return;
  const [x, y] = spot, seen = [...cats].filter(inSight).map(host => [host, host.getBoundingClientRect()]);
  const part = far => Math.max(-1, Math.min(1, far));
  for (const [host, box] of seen) look(host, part((x - box.left - box.width / 2) / (box.width * .9 + 40)), part((y - box.top - box.height / 2) / (box.height * .9 + 40)));
}
export function lookAt(x, y, time = 1700) {
  spot = [x, y];
  frame ||= requestAnimationFrame(turn);
  clearTimeout(rest);
  rest = setTimeout(() => { spot = null; for (const host of cats) look(host); }, time);
}
if (typeof document !== 'undefined') {
  for (const name of ['pointerdown', 'pointermove']) addEventListener(name, event => { if (event.isPrimary) lookAt(event.clientX, event.clientY); }, {passive: true, capture: true});
  // Every cat likes to be stroked. The ones on the home screen, behind the board and on a window's edge do that in their own way.
  addEventListener('pointerdown', event => {
    const cat = event.target.closest?.('.cat-live');
    if (cat && !calm() && !cat.closest('button, .board-cat, .peeker')) { hop(cat, 7); mood(cat, 'glad', 1200); }
  }, {passive: true});
}

// ---------- By itself ----------
let timer = 0;
const small = [blink, blink, blink, host => blink(host, 2), host => { look(host, pick([-1, 1]), pick([-.4, 0, .4])); setTimeout(() => { if (!spot) look(host); }, 900); }, host => tilt(host), host => hop(host, 4), host => mood(host, 'glad', 1100)];
function live() {
  timer = 0;
  for (const host of cats) if (!host.isConnected) cats.delete(host);
  const seen = document.hidden || calm() ? [] : [...cats].filter(host => inSight(host) && svgOf(host) && !host.classList.contains('is-dozy') && !host.classList.contains('ducks'));
  if (seen.length) { const host = pick(seen); if (Math.random() < .5 && host.querySelector('.cat-pupil')) reel(host); else pick(small)(host); }
  if (cats.size) timer = setTimeout(live, seen.length ? 420 + Math.random() * 2600 / Math.min(4, seen.length) : 2500);
}
function start() { if (!timer) timer = setTimeout(live, 900); }
export const catsIn = root => [...cats].filter(host => root.contains(host) && inSight(host));
