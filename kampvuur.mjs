// What stands next to the puzzle on a phone that lies on its side (landscape.css): the background of the
// whole level is one of the places of taferelen.mjs, a new one every level. Every colour has a place in it, and as soon as a colour has its cat, one comes along. Your own cat is
// always there; at the campfire its marshmallow gets browner as the speed bonus runs out. This file only watches the page
// (the little heads, the fish, the button that says you won) and never touches the puzzle itself.
import {hop, liveCat, mood} from './cat-life.mjs';
import {chosenCat} from './season.mjs';
import {hit} from './sound.mjs';
import {paint, scenes} from './taferelen.mjs';

const $ = id => document.getElementById(id);
const wide = matchMedia('(orientation: landscape) and (max-height: 560px)'), still = matchMedia('(prefers-reduced-motion: reduce)');

export function initCampfire() {
  const strip = $('region-strip'), lives = $('lives'), next = $('next'), bonus = $('puzzle-speed-progress');
  const fire = document.createElement('div');
  fire.className = 'campfire';
  fire.setAttribute('aria-hidden', 'true');
  $('game').prepend(fire);
  let count = -1, spent = 0, won = false, own, stage, calmer = 0;

  function build() {
    const colors = [...strip.children].map(node => getComputedStyle(node).getPropertyValue('--tile').trim() || '#ccc'), fur = chosenCat().fur || '#ddd';
    count = colors.length;
    const scene = scenes[(parseInt($('level-number').textContent, 10) || 0) % scenes.length], {left, bottom, size, water} = scene.mine;
    fire.innerHTML = `<div class="campfire-stage" data-scene="${scene.name}">${paint(scene.back(colors, document.documentElement.dataset.theme === 'dark'))}<span class="campfire-cat${water ? ' in-water' : ''}" style="left:${left}%;bottom:${bottom}%;width:${size}%"></span>${paint(scene.front(fur, colors))}</div>`;
    stage = fire.firstElementChild;
    // The same picture as everywhere else, so a new outfit comes along.
    own = liveCat(document.querySelector('.mascot, [data-my-cat]')?.getAttribute('src') || './assets/skin-miso.svg');
    stage.querySelector('.campfire-cat').append(own);
  }
  const gone = () => lives.querySelectorAll('.spent').length;
  function look(fresh) {
    if (!wide.matches || $('game').hidden || !strip.children.length) return;
    if (fresh || strip.children.length !== count) { build(); spent = gone(); won = false; fire.classList.remove('won'); }
    let sat = 0;
    [...strip.children].forEach((node, i) => {
      const here = node.classList.contains('placed') && !node.classList.contains('waits'), guest = fire.querySelector(`[data-seat="${i}"]`);
      sat += here;
      if (guest && here !== guest.classList.contains('here')) {
        guest.classList.toggle('here', here);
        fire.querySelector(`[data-lamp="${i}"]`)?.classList.toggle('on', here);
        if (here && !fresh) mood(own, 'glad', 1200);
      }
    });
    stage.style.setProperty('--heat', (.62 + .38 * sat / count).toFixed(2));
    stage.style.setProperty('--full', (sat / count).toFixed(2));
    // A mistake: everybody gets a fright.
    const lost = gone();
    if (lost > spent) {
      stage.classList.remove('fright');
      void stage.offsetWidth;
      stage.classList.add('fright');
      mood(own, 'small', 1400);
      clearTimeout(calmer);
      calmer = setTimeout(() => stage.classList.remove('fright'), 1500);
    }
    spent = lost;
    const party = !next.hidden || !$('done').hidden;
    if (party !== won) { won = party; stage.classList.toggle('party', party); fire.classList.toggle('won', party); if (party) mood(own, 'glad', 6000); }
    toast();
  }
  // From white, by way of golden, to well done.
  function toast() {
    if (!stage || !wide.matches) return;
    const left = won ? .5 : $('puzzle-speed').hidden ? .55 : Math.max(0, Math.min(1, bonus.value / (bonus.max || 1)));
    const shades = [[122, 74, 44], [232, 176, 104], [255, 248, 236]], k = left * 2, low = Math.min(1, Math.floor(k)), mix = shades[low].map((v, i) => Math.round(v + (shades[low + 1][i] - v) * (k - low)));
    stage.querySelector('.marshmallow')?.setAttribute('fill', `rgb(${mix})`);
  }
  let planned = 0, renew = false;
  const plan = fresh => { renew ||= fresh; if (!planned) planned = requestAnimationFrame(() => { planned = 0; const all = renew; renew = false; look(all); }); };
  new MutationObserver(changes => plan(changes.some(change => change.type === 'childList' && change.target === strip))).observe(strip, {childList: true, subtree: true, attributes: true, attributeFilter: ['class']});
  new MutationObserver(() => plan(false)).observe(lives, {childList: true, subtree: true, attributes: true, attributeFilter: ['class']});
  for (const button of [next, $('done')]) new MutationObserver(() => plan(false)).observe(button, {attributes: true, attributeFilter: ['hidden']});
  wide.addEventListener('change', () => plan(true));
  setInterval(() => { if (!document.hidden && !$('game').hidden) toast(); }, 1000);
  // A tap: a little sound, and your cat jumps up.
  fire.addEventListener('click', () => {
    if (!stage) return;
    [0, .07, .16].forEach((at, i) => hit('wood', 74 + i * 5, {vol: .12, at}));
    if (still.matches) return;
    hop(own, 12);
    stage.querySelector('.flames')?.animate([{scale: '1'}, {scale: '1.12 1.25'}, {scale: '1'}], {duration: 420, easing: 'ease-out'});
  });
  plan(true);
}
