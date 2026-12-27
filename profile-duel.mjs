// You against the one whose profile you look at: both cats pull a rope, once for every number, and it moves towards
// whoever has more. Whoever loses in the end is pulled over the line. Only for fun; tap to see it again.
import {calm, hop, liveCat, loadCat, look, mood} from './cat-life.mjs';
import {createFx} from './capy-fx.mjs';
import {hit, ladder, play} from './sound.mjs';

const el = (tag, className, content) => { const node = document.createElement(tag); if (className) node.className = className; if (content !== undefined) node.textContent = content; return node; };
const amount = value => (value || 0).toLocaleString(globalThis.Language?.locale || 'nl-NL'), smooth = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
const ROUND = 1.2, FAR = .265;
// The colour of the sleeves: what the drawing of a cat stands on, or else the first thing that is painted.
const sleeve = text => {
  if (text.includes('data-heel')) return '#d9954f';
  const shapes = [...text.replace(/<defs>.*?<\/defs>/s, '').matchAll(/<path[^>]* d="M([\d.-]+)[ ,]?([\d.-]+)[^>]*>|<path d="M([\d.-]+)[ ,]?([\d.-]+)[^>]*>/g)].map(match => ({fill: / fill="([^"]+)"/.exec(match[0])?.[1], low: Number(match[2] ?? match[4]) > 92})).filter(({fill}) => fill && fill !== 'none');
  const fill = (shapes.find(shape => shape.low) || shapes[0])?.fill;
  if (fill?.startsWith('#')) return fill; const name = /url\(#([\w-]+)/.exec(fill || '')?.[1]; return new RegExp(`id="${name}"[^>]*>\\s*<stop[^>]*stop-color="(#\\w+)"`).exec(text)?.[1] || '#f4a94a';
};
const paws = '<svg class="grip" viewBox="0 0 44 26" aria-hidden="true"><ellipse cx="12" cy="13" rx="10" ry="9.5"/><ellipse cx="31" cy="14" rx="10" ry="9.5"/><path d="M8 17v4M12.5 17.5v4M27 18v4M31.5 18.5v4"/></svg>';

export function createDuel(root) {
  const field = el('button', 'duel-field'), canvas = el('canvas'), fx = createFx(canvas, 60), table = el('div', 'duel-rows');
  field.type = 'button';
  field.setAttribute('aria-label', 'Nog een keer');
  field.innerHTML = '<svg class="duel-rope" aria-hidden="true"><path class="cord"/><path class="twist"/></svg><i class="duel-line"></i><i class="duel-knot"></i>';
  canvas.setAttribute('aria-hidden', 'true');
  const pullers = ['left', 'right'].map(side => { const node = el('span', 'puller ' + side); field.append(node); return node; }), [cord, twist] = field.querySelectorAll('path'), knot = field.querySelector('.duel-knot');
  field.append(canvas);
  root.append(field, table);
  let cats = [], rounds = [], lines = [], began = null, frame = 0, last = 0, clock = 0, w = 0, h = 0, done = -1, seen = false, wanted = false;

  const size = () => Math.min(92, w * .25);
  // Is it a draw, then the last pull decides.
  const total = () => rounds.reduce((sum, round) => sum + round, 0) || rounds.at(-1) || 0;
  function fit() { if (!field.clientWidth) return false; if (field.clientWidth !== w) { w = field.clientWidth; h = field.clientHeight; fx.resize(w, h, 2); } return true; }
  // Where the middle of the rope is, from the middle of the field.
  function pull(t) {
    // Never so far that somebody leaves the picture.
    const reach = Math.max(6, (w * (.5 - FAR) - size() * .5) / (rounds.length + 1));
    let at = 0;
    rounds.forEach((round, i) => { at += round * reach * smooth((t - i * ROUND - ROUND * .62) / .28); });
    const end = t - rounds.length * ROUND, win = Math.sign(total());
    const strain = end < .1 && t > .1 ? Math.sin(t * 17) * 2.4 + Math.sin(t * 6.3) * 4.5 : 0;
    return {at: at + strain + win * reach * smooth((end - .25) / .3), end, win};
  }
  function paint(t) {
    if (!fit()) return;
    const {at, end, win} = pull(t), wide = size(), floor = h - 16, over = win ? smooth((end - .3) / .32) : 0;
    const spots = pullers.map((node, i) => {
      const side = i ? 1 : -1, loses = win === -side, wins = win === side, fall = loses ? over : 0;
      const x = w / 2 + side * (w * FAR) + at + (loses ? -side * 24 * fall : 0), lean = side * (9 + (end < 0 ? Math.sin(t * 8.5 + i * 2) * 3.5 : 0)) * (1 - (win ? over : smooth(end * 2))) - side * 74 * fall;
      const y = floor - Math.abs(Math.sin(t * 8.5 + i)) * (end < 0 ? 2.5 : 0) - (wins ? Math.max(0, Math.sin((end - .6) * 7)) * 16 * (end > .6 && end < 2.4 ? 1 : 0) : 0) + fall * 3;
      node.style.width = node.style.height = wide + 'px';
      node.style.transform = `translate(${(x - wide / 2).toFixed(1)}px,${(y - wide).toFixed(1)}px) rotate(${lean.toFixed(1)}deg)`;
      return {x: x - side * wide * .3 + (fall ? -side * 14 * fall : 0), y: floor - wide * .2 + fall * 8};
    });
    const slack = win ? over * 16 : smooth(end * 2) * 8, hum = end < 0 ? Math.sin(t * 40) * 1.3 : 0, line = `M${spots[0].x.toFixed(1)} ${spots[0].y.toFixed(1)}Q${(w / 2 + at).toFixed(1)} ${((spots[0].y + spots[1].y) / 2 + slack * 2 + hum).toFixed(1)} ${spots[1].x.toFixed(1)} ${spots[1].y.toFixed(1)}`;
    cord.setAttribute('d', line); twist.setAttribute('d', line);
    knot.style.transform = `translate(${(w / 2 + at).toFixed(1)}px,${((spots[0].y + spots[1].y) / 2 + slack + hum).toFixed(1)}px)`;
  }
  // The lines light up one by one, with the numbers running up.
  function count(t) {
    lines.forEach(({mine, theirs, values, row}, i) => {
      const p = smooth((t - i * ROUND) / (ROUND * .66));
      mine.textContent = amount(Math.round(values[0] * p)); theirs.textContent = amount(Math.round(values[1] * p));
      row.classList.toggle('on', t >= i * ROUND);
      row.dataset.win = t >= i * ROUND + ROUND * .7 ? ['left', '', 'right'][rounds[i] + 1] || 'none' : '';
    });
  }
  function tick(time) {
    frame = 0;
    if (!root.isConnected || root.hidden || !seen || document.hidden) return;
    const step = Math.min(.05, (time - last) / 1000 || .016);
    last = time; clock += step;
    const t = clock - began, finished = t > rounds.length * ROUND + 2.6;
    paint(t); count(t);
    // Dust from under their feet.
    if (t < rounds.length * ROUND && Math.random() < step * 13) { const side = Math.random() < .5 ? -1 : 1; fx.burst('bubble', w / 2 + side * w * .35, h - 14, 1, {from: side * 1.2, spread: .8, speed: 60, up: 24, g: 20, size: .5, life: .55, color: '#ffffff'}); }
    const round = Math.floor((t - ROUND * .62) / ROUND);
    if (round > done && round < rounds.length) {
      done = round;
      const win = rounds[round];
      play('rope', {vol: .5, long: .3, pan: win * .4, pitch: win ? 0 : 3}) || hit('pizz', win ? 45 : 50, {vol: .24, pan: win * .4}); if (win) { hit('box', ladder(round * 2 + 2), {vol: .12, pan: win * .4}); mood(cats[win < 0 ? 0 : 1], 'glad', 700); mood(cats[win < 0 ? 1 : 0], 'small', 500); }
    }
    if (done < rounds.length && t > rounds.length * ROUND + .42) {
      done = rounds.length;
      const win = Math.sign(total());
      if (!win) { for (const cat of cats) { hop(cat, 12); mood(cat, 'glad', 1600); } hit('chirp', 67, {vol: .2}); }
      else {
        const winner = cats[win < 0 ? 0 : 1], loser = cats[win < 0 ? 1 : 0];
        hit('thud', 60, {vol: .3, pan: -win * .3}); play('meow', {vol: .6, at: .3, pan: win * .4}); play('sad', {vol: .35, at: .8, pan: -win * .4});
        mood(winner, 'glad', 2200); mood(loser, 'small', 2200);
        fx.burst('bubble', w / 2 - win * w * .12, h - 16, 9, {speed: 95, up: 40, g: 60, size: .7, life: .8, color: '#ffffff'});
        fx.burst('confetti', w / 2 + win * w * .33, h * .4, 14, {speed: 150, up: 130, g: 260, size: .6, life: 1.3});
      }
    }
    fx.tick(step);
    if (!finished || fx.busy) frame = requestAnimationFrame(tick);
  }
  function start() {
    if (!rounds.length) return;
    wanted = false; done = -1; began = clock;
    if (calm()) { paint(99); return count(99); }
    hit('chirp', 62, {vol: .12, pan: -.5}); hit('chirp', 66, {vol: .12, at: .14, pan: .5});
    last = performance.now();
    frame ||= requestAnimationFrame(tick);
  }
  new IntersectionObserver(([entry]) => {
    seen = entry.isIntersecting;
    if (!seen) return;
    if (wanted && entry.intersectionRatio > .5) start(); else if (began !== null && !frame && !calm()) { last = performance.now(); frame = requestAnimationFrame(tick); }
  }, {threshold: [0, .55]}).observe(field);
  new ResizeObserver(() => { if (!frame && rounds.length) paint(began === null ? -1 : calm() ? 99 : clock - began); }).observe(field);
  field.onclick = () => { if (began !== null && clock - began > rounds.length * ROUND + 1.5 || calm()) start(); };

  return {
    // one, two: {name, file}. rows: [[label, mine, theirs]].
    set(one, two, rows) {
      cancelAnimationFrame(frame); frame = 0; began = null; wanted = false;
      cats = [one, two].map(({file}, i) => {
        const cat = liveCat(file);
        pullers[i].replaceChildren(cat);
        pullers[i].insertAdjacentHTML('beforeend', paws);
        loadCat(file).then(text => { if (cat.isConnected) { pullers[i].style.setProperty('--fur', sleeve(text)); cat.classList.toggle('head-only', text.includes('viewBox="0 0 80 80"')); look(cat, i ? -1 : 1); } });
        return cat;
      });
      rounds = rows.map(([, mine, theirs]) => Math.sign((theirs || 0) - (mine || 0)));
      const names = el('div', 'duel-names');
      names.append(el('b', '', 'Jij'), el('b', '', two.name));
      names.lastChild.translate = false;
      lines = rows.map(([label, mine, theirs]) => { const row = el('div', 'duel-row'), a = el('b', 'mine', '0'), b = el('b', 'theirs', '0'); row.append(a, el('span', '', label), b); return {row, mine: a, theirs: b, values: [mine || 0, theirs || 0]}; });
      table.replaceChildren(names, ...lines.map(line => line.row));
      paint(-1);
    },
    // Begins as soon as it is in view.
    ready() { if (!rounds.length) return; if (seen || calm()) start(); else wanted = true; },
    stop() { cancelAnimationFrame(frame); frame = 0; rounds = []; }
  };
}
