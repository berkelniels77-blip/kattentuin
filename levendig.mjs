// More life on every page: sparks under your finger, coins that fly to your purse, a garden with depth, and a cat that
// walks along on the trail of the Battle Pass. Only a show: every page works the same without it. The looks are in basis.css.
import {liveCat} from './cat-life.mjs';
import {chosenCat} from './season.mjs';

const calm = matchMedia('(prefers-reduced-motion: reduce)');
const $ = id => document.getElementById(id);
const shapes = {
  star: '<path d="m8 0 2.300 5 5.500.700-4 3.800 1 5.500L8 12.300 3.200 15l1-5.500-4-3.800L5.700 5Z"/>',
  heart: '<path d="M8 15Q0 9.500 0 5q0-4 4-4 3 0 4 2.500Q9 1 12 1q4 0 4 4 0 4.500-8 10Z"/>',
  paw: '<path d="M8 7c3 0 5 3 5 5s-2 3-5 3-5-1-5-3 2-5 5-5Z"/><circle cx="2" cy="6.500" r="1.900"/><circle cx="6" cy="2.500" r="2"/><circle cx="10.500" cy="2.500" r="2"/><circle cx="14" cy="6.500" r="1.900"/>'
};
const colors = ['#ffd34f', '#ff8fb4', '#8fe0d2', '#9ab8ff', '#fff'];

// ---------- A button gives off sparks where you touch it ----------
// Inside an open window the sparks belong in that window, or they would be behind it.
const layer = near => near?.closest('dialog[open]') || document.body;
function sparks(x, y, near, count = 7) {
  const host = layer(near), kinds = Object.keys(shapes);
  for (let i = 0; i < count; i++) {
    const node = document.createElement('span'), turn = Math.PI * 2 * i / count + Math.random() * .7, far = 34 + Math.random() * 34, size = .7 + Math.random() * .7, spin = (Math.random() - .5) * 260;
    node.className = 'tap-spark';
    node.innerHTML = `<svg viewBox="0 0 16 16" width="100%" height="100%" fill="${colors[i % colors.length]}" stroke="#3b2630" stroke-width=".9">${shapes[kinds[i % 3]]}</svg>`;
    Object.assign(node.style, {left: x + 'px', top: y + 'px'});
    host.append(node);
    node.animate([{transform: 'scale(.2)', opacity: 1}, {transform: `translate(${Math.cos(turn) * far}px, ${Math.sin(turn) * far - 12}px) rotate(${spin}deg) scale(${size})`, opacity: 1, offset: .55}, {transform: `translate(${Math.cos(turn) * far * 1.15}px, ${Math.sin(turn) * far + 20}px) rotate(${spin * 1.4}deg) scale(.3)`, opacity: 0}], {duration: 620, easing: 'cubic-bezier(.2, .8, .4, 1)'}).onfinish = () => node.remove();
  }
}
const lively = '.big, .primary, .claim, .games a, .story-open, .dock button, .pass-row, .stop button, .skin, .tabs button, .rank-tabs button';
document.addEventListener('click', event => {
  if (event.target.closest?.('.waits')) return;
  if (calm.matches || !event.isTrusted) return;
  const button = event.target.closest?.(lively);
  if (!button || button.disabled) return;
  // A window that moves itself with a transform would put a fixed spark somewhere else: not at the very moment it opens.
  sparks(event.clientX, event.clientY, button, button.matches('.tabs button, .rank-tabs button, .skin') ? 4 : 7);
  button.animate([{scale: '1'}, {scale: '.94 .9', offset: .25}, {scale: '1.05 1.07', offset: .6}, {scale: '1'}], {duration: 340, easing: 'ease-out'});
}, true); // Before the button itself: tabs draw themselves again and would be gone.

// ---------- Coins you get fly to your purse ----------
const purse = $('home-coins');
if (purse) new MutationObserver(changes => {
  const old = Number(changes[0].oldValue), now = Number(purse.dataset.amount), more = now - old;
  if (calm.matches || changes[0].oldValue === null || !(more > 0) || !purse.offsetParent || document.hidden) return;
  const box = purse.parentElement.getBoundingClientRect(), to = [box.left + 24, box.top + box.height / 2], open = document.querySelector('dialog[open]'), start = [innerWidth / 2, innerHeight * .62];
  if (open) return;
  const many = Math.min(12, 3 + Math.round(Math.sqrt(more)));
  for (let i = 0; i < many; i++) {
    const coin = document.createElement('img');
    coin.src = new URL('./assets/coin.svg', import.meta.url).href;
    coin.alt = '';
    coin.className = 'flying-coin';
    Object.assign(coin.style, {left: '0', top: '0'});
    document.body.append(coin);
    const x = start[0] + (Math.random() - .5) * 170, y = start[1] + (Math.random() - .5) * 90, bow = x + (Math.random() - .5) * 160;
    coin.animate([
      {transform: `translate(${start[0]}px, ${start[1]}px) scale(0)`, easing: 'cubic-bezier(.2, .8, .3, 1.3)'},
      {transform: `translate(${x}px, ${y}px) scale(1.15) rotateY(180deg)`, offset: .3, easing: 'cubic-bezier(.5, 0, .8, .5)'},
      {transform: `translate(${(bow + to[0]) / 2}px, ${(y + to[1]) / 2}px) rotateY(540deg)`, offset: .66},
      {transform: `translate(${to[0]}px, ${to[1]}px) scale(.7) rotateY(900deg)`}
    ], {duration: 900, delay: i * 55, fill: 'backwards'}).onfinish = () => { coin.remove(); purse.parentElement.animate([{scale: '1'}, {scale: '1.09'}, {scale: '1'}], {duration: 160}); };
  }
}).observe(purse, {attributes: true, attributeFilter: ['data-amount'], attributeOldValue: true});

// ---------- The garden of the home screen has depth ----------
const home = $('home');
if (home && !calm.matches) {
  let from = null;
  const lean = value => home.style.setProperty('--lean', Math.max(-1, Math.min(1, value)).toFixed(2));
  home.addEventListener('pointerdown', event => { from = event.clientX; });
  home.addEventListener('pointermove', event => {
    if (event.pointerType === 'mouse') lean((event.clientX / innerWidth - .5) * 2);
    else if (from !== null) lean((event.clientX - from) / 120);
  });
  for (const end of ['pointerup', 'pointercancel', 'pointerleave']) home.addEventListener(end, () => { from = null; lean(0); });
  // Phones that tell how they are held without asking (Android).
  if (typeof DeviceOrientationEvent !== 'undefined' && !DeviceOrientationEvent.requestPermission) {
    let rest = null;
    addEventListener('deviceorientation', event => {
      const side = innerWidth > innerHeight ? event.beta : event.gamma;
      if (side === null || home.hidden || from !== null) return;
      rest = rest === null ? side : rest + (side - rest) * .02;
      lean((side - rest) / 16);
    });
  }
}

// ---------- Your cat walks along on the trail of the Battle Pass ----------
const tiers = $('tiers');
if (tiers) {
  let planned = 0, last = null;
  const place = () => {
    planned = 0;
    const reached = [...tiers.querySelectorAll('.stop.reached')].at(-1), path = reached?.querySelector('.stop-path');
    if (!path || path.querySelector('.pass-walker')) return;
    const file = document.querySelector('.mascot, [data-my-cat]')?.getAttribute('src') || chosenCat().art, walker = document.createElement('span'), stage = [...tiers.children].indexOf(reached);
    walker.className = 'pass-walker';
    walker.setAttribute('aria-hidden', 'true');
    walker.append(liveCat(file));
    path.append(walker);
    if (last !== null && stage > last && !calm.matches) walker.animate([{translate: -Math.min(3, stage - last) * 104 + 'px'}, {translate: '0'}], {duration: 1100, easing: 'cubic-bezier(.4, 0, .3, 1)'});
    last = stage;
  };
  new MutationObserver(() => { planned ||= requestAnimationFrame(place); }).observe(tiers, {childList: true});
  place();
}
