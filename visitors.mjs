// While you think, something happens now and then: a butterfly lands on the board, a mouse runs past, two cats become
// friends, your own cat pops up somewhere else. Small, at the edge, and never while you are busy or in the way of a
// square. In the Christmas week there is a robin, a gingerbread man and a snowball; at night there are bats and a ghost.
import {blink, duck, hop, liveCat, look, lookAt, mood, pick, shake, stretch, tilt} from './cat-life.mjs';

const ink = 'stroke="#3b2630" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"';
const drawings = {
  butterfly: ['0 0 48 42', `<g class="wing left"><path d="M22 20C15 1 2 3 3 14c1 8 10 10 19 8Z" fill="#ff9db0" ${ink}/><path d="M22 22C11 22 5 28 9 35c4 5 11 0 13-10Z" fill="#ffd05a" ${ink}/></g><g class="wing right"><path d="M26 20C33 1 46 3 45 14c-1 8-10 10-19 8Z" fill="#ff9db0" ${ink}/><path d="M26 22c11 0 17 6 13 13-4 5-11 0-13-10Z" fill="#ffd05a" ${ink}/></g><path d="M24 14v19" stroke="#3b2630" stroke-width="4.6" stroke-linecap="round"/><path d="M23.5 13Q21 6 17 5m7.5 8Q27 6 31 5" fill="none" ${ink}/>`],
  robin: ['0 0 48 46', `<path d="M13 27 2 33l12 3Z" fill="#8a7564" ${ink}/><path d="M22 38v5m8-5v5" fill="none" ${ink}/><path d="M10 25q0-15 16-15t15 13q0 15-15 15-14 0-16-13Z" fill="#a18a78" ${ink}/><path d="M28 14.5q11.5 1 11.5 9.5 0 11.5-11.5 12.5-6-10 0-22Z" fill="#f0804c"/><path class="wing" d="M13 22q11-3 15 8-10 7-15-8Z" fill="#84705f" ${ink}/><path d="m40.5 20 6 2.3-6 2.7Z" fill="#f6c34f" ${ink}/><circle cx="33" cy="19" r="2.2" fill="#2f1d2b"/><circle cx="32.4" cy="18.3" r=".7" fill="#fff"/><path d="M17 12Q20 3 28 4q5 1 5 7Z" fill="#d8404a" ${ink}/><path d="M15 13q9-5 19-1" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/><circle cx="34" cy="5" r="2.8" fill="#fff" ${ink}/>`],
  mouse: ['0 0 62 38', `<path d="M12 28Q-2 27 4 12" fill="none" stroke="#f3a9b5" stroke-width="3.6" stroke-linecap="round"/><path class="legs" d="M20 31v4m9-4v4m14-4v4" fill="none" ${ink}/><path d="M9 30q-1-17 22-18 11 0 18 7l9 7q2 5-5 5H14q-5 0-5-1Z" fill="#bdb7c6" ${ink}/><circle cx="33" cy="12" r="8" fill="#cdc8d5" ${ink}/><circle cx="33" cy="12.5" r="4.2" fill="#f3a9b5"/><circle cx="47" cy="22" r="2.3" fill="#2f1d2b"/><circle cx="46.3" cy="21.3" r=".8" fill="#fff"/><circle cx="58" cy="27" r="2.6" fill="#e8798c"/>`],
  gingerbread: ['0 0 46 58', `<g class="legs"><path d="M23 4a10 10 0 0 1 8 16q10-1 11 3.5t-10 5.5l-2 6 6 14q1 6-4.5 5.5T23 43q-3 12-8.5 11.5T10 49l6-14-2-6q-11-1-10-5.5T15 20A10 10 0 0 1 23 4Z" fill="#c98246" ${ink}/></g><path d="M7 25q1.5-2 3 0t3 0m20 0q1.5-2 3 0t3 0M12.5 48q1.5-2 3 0t3 0m9 0q1.5-2 3 0t3 0" fill="none" stroke="#fff3e0" stroke-width="2" stroke-linecap="round"/><circle cx="19.5" cy="12" r="1.6" fill="#2f1d2b"/><circle cx="26.5" cy="12" r="1.6" fill="#2f1d2b"/><path d="M19 16q4 3.5 8 0" fill="none" stroke="#fff3e0" stroke-width="1.8" stroke-linecap="round"/><circle cx="23" cy="26" r="2" fill="#d8404a"/><circle cx="23" cy="33" r="2" fill="#3aa866"/>`],
  ladybug: ['0 0 40 32', `<path class="legs" d="M12 26l-3 4m10-4v4m9-4 3 4" fill="none" ${ink}/><path d="M27 12q9 0 9 8 0 7-9 7Z" fill="#3b2630" ${ink}/><path d="M4 26Q4 7 18 7q13 0 13 19Z" fill="#e8434f" ${ink}/><path d="M18 7v19" ${ink}/><circle cx="11.5" cy="18" r="2.6" fill="#3b2630"/><circle cx="24" cy="15" r="2.4" fill="#3b2630"/><circle cx="25" cy="22" r="2" fill="#3b2630"/><circle cx="32.5" cy="18.5" r="1.7" fill="#fff"/>`],
  yarn: ['0 0 40 40', `<circle cx="20" cy="20" r="17" fill="#ff9db0" ${ink}/><path d="M6 14q14-6 28 4M4 22q16-8 31 3M9 31q8-20 22-22M17 36q4-20 17-20" fill="none" stroke="#e0607c" stroke-width="2.2" stroke-linecap="round"/>`],
  snowball: ['0 0 40 40', `<circle cx="20" cy="20" r="17" fill="#fff" ${ink}/><path d="M9 24q3 9 13 9M27 9q5 3 6 9M14 14q3-3 6-3" fill="none" stroke="#b9dcec" stroke-width="3" stroke-linecap="round"/>`],
  fish: ['0 0 54 34', `<path d="M14 17 3 6q-2 11 0 22Z" fill="#d97f22" ${ink}/><path d="M12 17Q20 3 36 5q12 2 15 12-3 10-15 12-16 2-24-12Z" fill="#f3a63c" ${ink}/><path d="M26 8q6 9 0 18m7-18q5 9 0 18" fill="none" stroke="#d97f22" stroke-width="2.4" stroke-linecap="round"/><circle cx="42" cy="14" r="2.5" fill="#2f1d2b"/><circle cx="41.2" cy="13.2" r=".8" fill="#fff"/>`],
  // At night
  bat: ['0 0 64 38', `<g class="wing left"><path d="M27 17Q17 2 3 6q-1 8 3 17 4-5 9-2 1 5 6 6 1-5 6-4Z" fill="#7d6bd6" ${ink}/></g><g class="wing right"><path d="M37 17Q47 2 61 6q1 8-3 17-4-5-9-2-1 5-6 6-1-5-6-4Z" fill="#7d6bd6" ${ink}/></g><path d="m25 12 1-8 5 5h2l5-5 1 8q3 4 3 9 0 9-10 9t-10-9q0-5 3-9Z" fill="#a797f5" ${ink}/><circle cx="28.5" cy="17.5" r="2.4" fill="#2f1d2b"/><circle cx="35.5" cy="17.5" r="2.4" fill="#2f1d2b"/><circle cx="27.8" cy="16.7" r=".8" fill="#fff"/><circle cx="34.8" cy="16.7" r=".8" fill="#fff"/><path d="M28.5 23q3.5 3 7 0" fill="none" ${ink}/>`],
  spider: ['0 0 46 32', `<path class="legs" d="M14 18Q7 9 3 16m11 6Q6 16 3 24m12 2q-6-3-8 4m25-12q7-9 11-2m-11 6q8-6 11 2m-12 2q6-3 8 4" fill="none" stroke="#a797f5" stroke-width="2.6" stroke-linecap="round"/><ellipse cx="23" cy="19" rx="11.5" ry="10" fill="#a797f5" ${ink}/><circle cx="18.5" cy="17" r="4.2" fill="#fff"/><circle cx="27.5" cy="17" r="4.2" fill="#fff"/><circle cx="19.3" cy="17.6" r="1.9" fill="#2f1d2b"/><circle cx="26.7" cy="17.6" r="1.9" fill="#2f1d2b"/><path d="M20 24.5q3 2 6 0" fill="none" ${ink}/>`],
  pumpkin: ['0 0 42 40', `<path d="M19 8q-1-6 4-7" fill="none" stroke="#6fae5a" stroke-width="4.6" stroke-linecap="round"/><path d="M21 8q8-4 14 3 5 6 4 13-1 10-9 13-5 2-9 0-4 2-9 0-8-3-9-13Q2 17 7 11q6-7 14-3Z" fill="#f59a3e" ${ink}/><path d="M15 10q-5 12 0 26m12-26q5 12 0 26" fill="none" stroke="#d97a22" stroke-width="2.2" stroke-linecap="round"/><path d="m11 19 5 0-2.5-4.5Zm15 0h5l-2.5-4.5Z" fill="#2f1d2b"/><path d="M13 25q8 8 16 0-1.5 7-8 7t-8-7Z" fill="#2f1d2b"/>`],
  spook: ['0 0 48 56', `<path d="M7 48V23Q6 17 8 8q.8-3.5 4-1.5l6 5q6-2 12 0l6-5q3.2-2 4 1.5 2 9 1 15v25q-4 5-8.5 0-4.3 5-8.5 0-4.3 5-8.5 0-4.5 5-8.5 0Z" fill="#fff" stroke="#b9aef2" stroke-width="2.4" stroke-linejoin="round"/><circle cx="17.5" cy="25" r="2.9" fill="#2f1d2b"/><circle cx="30.5" cy="25" r="2.9" fill="#2f1d2b"/><circle cx="16.6" cy="24" r="1" fill="#fff"/><circle cx="29.6" cy="24" r="1" fill="#fff"/><ellipse cx="24" cy="32.5" rx="2.4" ry="3" fill="#2f1d2b"/><ellipse cx="12.5" cy="31" rx="3" ry="2" fill="#ffb7c8"/><ellipse cx="35.5" cy="31" rx="3" ry="2" fill="#ffb7c8"/>`]
};

export function critter(kind, width) {
  const [frame, art] = drawings[kind], node = document.createElement('span');
  node.className = 'visitor ' + kind;
  node.setAttribute('aria-hidden', 'true');
  node.style.width = width + 'px';
  node.innerHTML = '<svg viewBox="' + frame + '">' + art + '</svg>';
  return node;
}

// Who does what, by day, in the Christmas week and at night.
const cast = {
  flutter: {day: ['butterfly', 38], winter: ['robin', 40], night: ['bat', 50]},
  scurry: {day: ['mouse', 52], winter: ['gingerbread', 34], night: ['mouse', 52]},
  crawl: {day: ['ladybug', 25], winter: ['ladybug', 25], night: ['spider', 30]},
  roll: {day: ['yarn', 32], winter: ['snowball', 34], night: ['pumpkin', 34]}
};

export function createVisitors({game, board, fx, wake, box, feedback, mumble, boardCats, myCat, thinking, asleep, playing, night = false, acts}) {
  const time = () => night ? 'night' : ['kerst', 'oudjaar'].includes(document.documentElement.dataset.seasonMood) ? 'winter' : 'day';
  let timer = 0, guest = null, watching = 0, touch = 0, previous = '', run = 0;
  const wait = time => new Promise(done => setTimeout(done, time));
  const between = (low, high) => low + Math.random() * (high - low);

  // Someone comes in. The cats keep an eye on it.
  function enter(kind, width, scared) {
    const node = critter(kind, width);
    game.append(node);
    guest = node;
    node.addEventListener('pointerdown', event => { event.stopPropagation(); scared?.(); });
    clearInterval(watching);
    watching = setInterval(() => {
      if (!node.isConnected) return clearInterval(watching);
      if (performance.now() - touch > 900) { const at = box(node); lookAt(at.x, at.y, 700); }
    }, 170);
    return node;
  }
  function gone(node) { node.remove(); if (guest === node) guest = null; }
  // Along a line of places (in the window), with the picture turned the way it goes. Stops when it is chased away.
  function go(node, places, time, {easing = 'ease-in-out', turn = 0, face = true} = {}) {
    const mirrored = face && places.at(-1)[0] < places[0][0];
    node.dataset.at = places.at(-1).join();
    return node.animate(places.map(([x, y, angle = turn]) => ({transform: `translate(${x}px,${y}px) translate(-50%,-100%) scaleX(${mirrored ? -1 : 1}) rotate(${angle}deg)`})), {duration: time, easing, fill: 'forwards'}).finished.catch(() => {});
  }
  const flight = (from, to, waves, high) => Array.from({length: 17}, (_, i) => {
    const k = i / 16, bow = Math.sin(k * Math.PI);
    return [from[0] + (to[0] - from[0]) * k, from[1] + (to[1] - from[1]) * k + Math.sin(k * Math.PI * waves) * high * bow, Math.cos(k * Math.PI * waves) * 12 * bow];
  });

  const events = {
    // Lands on the edge of the board, looks around and leaves again.
    async flutter(mine) {
      const [kind, wide] = cast.flutter[time()], bird = kind === 'robin', r = board.getBoundingClientRect(), side = pick([-1, 1]), start = [side < 0 ? -40 : innerWidth + 40, r.top - between(20, 150)];
      let away = false;
      const node = enter(kind, wide, () => { if (away) return; away = true; const at = box(node); fx.burst('spark', at.x, at.y, 7, {color: ['#ffe08a', '#fff'], speed: 110, size: .6, g: 60}); wake(); feedback('flap'); leave(); });
      const spot = [r.left + r.width * (side < 0 ? between(.08, .22) : between(.78, .92)), r.top + 3];
      let left = false;
      async function leave() {
        if (left) return;
        left = true;
        node.classList.remove('sits');
        const now = box(node);
        await go(node, flight([now.x, now.bottom], [side < 0 ? innerWidth + 50 : -50, r.top - between(120, 240)], 4, 26), 1500);
        gone(node);
      }
      feedback('flap');
      await go(node, flight(start, spot, bird ? 3 : night ? 5 : 7, bird ? 16 : 30), bird ? 1300 : night ? 1700 : 2500);
      node.classList.add('sits');
      if (bird) for (let i = 0; i < 3 && !left && mine(); i++) {
        await wait(between(400, 800));
        if (left) break;
        spot[0] += side * between(9, 16);
        await go(node, [[spot[0] - side * 12, spot[1]], [spot[0] - side * 5, spot[1] - 9], spot], 260, {face: false});
      } else await wait(between(1900, 3200));
      if (Math.random() < .5 && myCat() && mine() && !left) hop(myCat(), 14);
      await wait(700);
      leave();
    },
    // Runs along the bottom, stops, sniffs and is off.
    async scurry(mine) {
      const way = pick([1, -1]), y = innerHeight - 14 - parseFloat(getComputedStyle(game).paddingBottom || 14) * .5, middle = innerWidth * between(.3, .7);
      const node = enter(...cast.scurry[time()], () => { feedback('squeak'); node.classList.add('hurries'); });
      node.classList.add('runs');
      feedback('squeak');
      const start = way > 0 ? -50 : innerWidth + 50;
      await go(node, [[start, y], [middle, y]], 1100, {easing: 'ease-out'});
      node.classList.remove('runs');
      if (myCat() && mine()) { mood(myCat(), 'small', 900); shake(myCat()); }
      await wait(between(700, 1400));
      node.classList.add('runs');
      await go(node, [[middle, y], [way > 0 ? innerWidth + 60 : -60, y]], node.classList.contains('hurries') ? 420 : 900, {easing: 'ease-in'});
      gone(node);
    },
    // Walks over the edge of the board, past the paws of your cat: that tickles.
    async crawl(mine) {
      const r = board.getBoundingClientRect(), way = pick([1, -1]), x = part => way > 0 ? r.left + r.width * part : r.right - r.width * part, y = r.top + 3;
      let off = false;
      const node = enter(...cast.crawl[time()], () => { if (off) return; off = true; feedback('flap'); const at = box(node); go(node, [[at.x, at.bottom], [at.x + 40 * way, at.bottom - 60], [at.x + 170 * way, -40]], 700, {easing: 'ease-in'}).then(() => gone(node)); });
      node.classList.add('runs');
      // Chased away it flies off by itself; when something else has started it just goes.
      const stop = () => { if (!off && !mine()) gone(node); return off || !mine(); };
      await go(node, [[x(-.12), y], [x(.4), y]], 3600, {easing: 'linear'});
      if (stop()) return;
      if (myCat() && myCat().offsetParent) { shake(myCat()); mumble('Kriebel!', 1200); await wait(500); }
      if (stop()) return;
      await go(node, [[x(.4), y], [x(.97), y]], 3400, {easing: 'linear'});
      if (stop()) return;
      await go(node, [[x(.97), y], [x(1.1), y + 34, 70 ], [x(1.16), innerHeight + 40, 90]], 1300, {easing: 'ease-in'});
      gone(node);
    },
    async roll() {
      const way = pick([1, -1]), y = innerHeight - 14;
      const node = enter(...cast.roll[time()], () => { feedback('flap'); node.animate([{marginTop: '0px'}, {marginTop: '-60px'}, {marginTop: '0px'}], {duration: 480, easing: 'ease-out'}); });
      node.firstChild.animate([{transform: 'rotate(0)'}, {transform: `rotate(${way * 1080}deg)`}], {duration: 3200, easing: 'cubic-bezier(.2,.6,.6,1)'});
      await go(node, [[way > 0 ? -30 : innerWidth + 30, y], [way > 0 ? innerWidth + 50 : -50, y]], 3200, {easing: 'cubic-bezier(.2,.6,.6,1)', face: false});
      gone(node);
    },
    // One of the cats on the board dozes off for a moment.
    async nap(mine) {
      const cat = pick(boardCats());
      if (!cat) return events.stretch(mine);
      mood(cat, 'dozy', 0);
      asleep();
      const started = performance.now();
      while (mine() && performance.now() - started < 6500 && touch < started) await wait(300);
      mood(cat, null);
      stretch(cat);
      blink(cat, 2);
    },
    async wave(mine) {
      const cats = boardCats().map(cat => [box(cat).x, cat]).sort((a, b) => a[0] - b[0]);
      if (cats.length < 3) return events.stretch(mine);
      cats.forEach(([, cat], i) => { hop(cat, 20, i * 110); mood(cat, 'glad', 900 + i * 110); });
      if (myCat()) hop(myCat(), 13, cats.length * 110);
      await wait(cats.length * 110 + 700);
    },
    // Two cats close together look at each other.
    async friends(mine) {
      const cats = boardCats(), one = pick(cats), at = one && box(one);
      const other = cats.filter(cat => cat !== one).sort((a, b) => Math.hypot(box(a).x - at.x, box(a).y - at.y) - Math.hypot(box(b).x - at.x, box(b).y - at.y))[0];
      if (!other) return events.stretch(mine);
      const to = box(other), far = Math.hypot(to.x - at.x, to.y - at.y) || 1, dx = (to.x - at.x) / far, dy = (to.y - at.y) / far;
      look(one, dx, dy); look(other, -dx, -dy);
      await wait(700);
      if (!mine()) return;
      tilt(one, dx > 0 ? 1 : -1); tilt(other, dx > 0 ? -1 : 1);
      mood(one, 'glad', 1500); mood(other, 'glad', 1500);
      fx.burst('heart', (at.x + to.x) / 2, (at.y + to.y) / 2 - 8, 5, {color: ['#ff7d92', '#ffb0bf'], speed: 60, up: 80, g: -40, size: .55, life: 1.3});
      wake();
      await wait(1500);
      look(one); look(other);
    },
    async stretch() {
      const cat = myCat();
      if (!cat) return;
      if (Math.random() < .5) { stretch(cat); blink(cat, 2); } else tilt(cat);
      mumble(thinking());
      await wait(1500);
    },
    // Your cat ducks and comes up somewhere else along the board.
    async elsewhere(mine) {
      const cat = myCat(), home = cat?.closest('.board-cat');
      if (!home || cat.offsetParent === null) return;
      const reach = board.clientWidth * .3, spots = [-reach, 0, reach].filter(spot => Math.abs(spot - (parseFloat(home.style.getPropertyValue('--spot')) || 0)) > 5);
      home.classList.add('dives');
      await wait(420);
      const spot = Math.round(pick(spots));
      home.style.setProperty('--spot', spot + 'px');
      home.classList.toggle('right', spot > 0);
      await wait(260);
      home.classList.remove('dives');
      if (mine()) { await wait(380); mood(cat, 'glad', 900); feedback('pop'); }
    },
    async hide() { if (myCat()) duck(myCat(), 2100); await wait(2200); },
    // A fish jumps out of the bottom of the screen and dives in again. Everybody would like to have it.
    async leap() {
      const way = pick([1, -1]), from = innerWidth * (way > 0 ? between(.04, .2) : between(.8, .96)), far = innerWidth * between(.5, .72) * way, floor = innerHeight + 14, high = Math.min(innerHeight * .3, 230);
      const splash = x => { fx.burst('drop', x, innerHeight - 4, 12, {color: ['#8fd0f0', '#c4e8f8', '#5fb0dd'], speed: 150, up: 210, g: 620, size: .62, life: .8, spread: 2.4}); wake(); feedback('flap'); };
      const node = enter('fish', 46, () => { const at = box(node); fx.burst('star', at.x, at.y, 8, {color: ['#ffc23d', '#ffe08a'], speed: 140, size: .6, g: 120}); wake(); feedback('coin'); });
      splash(from);
      await go(node, Array.from({length: 13}, (_, i) => { const k = i / 12; return [from + far * k, floor - Math.sin(k * Math.PI) * high, -62 + k * 124]; }), 1250, {easing: 'linear'});
      splash(from + far);
      gone(node);
      for (const cat of [...boardCats(), myCat()].filter(Boolean)) mood(cat, 'glad', 900);
      await wait(700);
    },
    // Soap bubbles float up past the board.
    async bubbles(mine) {
      fx.pour(2.6, 5, () => ({kind: 'bubble', x: Math.random() * innerWidth, y: innerHeight + 14, vy: -between(80, 150), sway: 30, size: between(.8, 1.9), life: between(4.5, 7), color: pick(['#bfe6fa', '#f6cfe4', '#d9ccff'])}));
      wake();
      for (let i = 0; i < 8 && mine(); i++) { if (performance.now() - touch > 900) lookAt(innerWidth * between(.2, .8), innerHeight * (.8 - i * .1), 800); await wait(650); }
    },
    // Someone runs past, and a moment later a cat hops after it.
    async chase() {
      const cat = boardCats()[0]?.dataset.cat || myCat()?.dataset.cat, way = pick([1, -1]), y = innerHeight - 12, line = [[way > 0 ? -50 : innerWidth + 50, y], [way > 0 ? innerWidth + 70 : -70, y]];
      const node = enter(...cast.scurry[time()], () => feedback('squeak'));
      node.classList.add('runs');
      feedback('squeak');
      const away = go(node, line, 1900, {easing: 'linear'}).then(() => gone(node));
      if (cat) {
        await wait(420);
        const hunter = document.createElement('span');
        hunter.className = 'visitor hunter';
        hunter.append(liveCat(cat));
        game.append(hunter);
        go(hunter, line, 2100, {easing: 'linear', face: false}).then(() => hunter.remove());
      }
      await away;
    },
    // ---------- Only at night ----------
    // A little ghost comes up from behind the board, looks around and floats away. Boo!
    async haunt(mine) {
      const r = board.getBoundingClientRect(), x = r.left + r.width * between(.14, .86);
      let shy = false;
      const node = enter('spook', 46, () => { if (shy) return; shy = true; feedback('pop'); const at = box(node); fx.burst('smoke', at.x, at.y, 10, {color: ['#ffffff', '#d9d0ff'], speed: 90, up: 30, g: -40, size: 1.2, life: .7}); wake(); gone(node); });
      feedback('pop');
      await go(node, [[x, r.top + 62], [x, r.top - 2], [x, r.top + 7]], 620, {easing: 'ease-out', face: false});
      if (mine() && !shy) for (const cat of boardCats()) mood(cat, 'small', 1200);
      await wait(1300);
      if (!shy && mine()) {
        node.animate([{opacity: 1}, {opacity: 1, offset: .5}, {opacity: 0}], {duration: 2200, fill: 'forwards'});
        await go(node, Array.from({length: 13}, (_, i) => { const k = i / 12; return [x + Math.sin(k * 8) * 20, r.top + 7 - 130 * k, Math.sin(k * 8) * 9]; }), 2200, {easing: 'linear', face: false});
      }
      if (!shy) gone(node);
    },
    // A shooting star. Make a wish!
    async wish() {
      const way = pick([1, -1]), y = innerHeight * between(.05, .16), from = way > 0 ? -20 : innerWidth + 20, reach = innerWidth * 1.15 * way, fall = innerHeight * between(.16, .3);
      fx.add({kind: 'star', x: from, y, life: 1.1, size: 1.3, spin: 7, color: '#ffe9a8', trail: '#fff6d8', fly: k => [from + reach * k, y + fall * k * k]});
      wake();
      feedback('head', 7);
      for (let i = 0; i < 6; i++) { lookAt(from + reach * i / 5, y + fall * i / 5, 500); await wait(170); }
      for (const cat of boardCats()) mood(cat, 'glad', 1100);
    }
  };
  // Some things need cats on the board, some a cat behind it.
  const often = acts || (night ? ['flutter', 'flutter', 'scurry', 'crawl', 'roll', 'nap', 'wave', 'friends', 'chase', 'haunt', 'haunt', 'wish', 'wish']
    : ['flutter', 'flutter', 'scurry', 'crawl', 'roll', 'nap', 'wave', 'friends', 'stretch', 'elsewhere', 'elsewhere', 'hide', 'leap', 'leap', 'bubbles', 'chase', 'chase']);
  function plan(soon) {
    clearTimeout(timer);
    timer = setTimeout(async () => {
      if (!playing()) return plan();
      const name = pick(often.filter(other => other !== previous)), ticket = ++run;
      previous = name;
      try { await events[name](() => ticket === run && playing()); } catch { /* Only a show: a visitor that cannot come stays away. */ }
      if (ticket === run) plan();
    }, soon || between(6500, 13500));
  }
  return {
    touched() { touch = performance.now(); },
    // Everybody out. The next one comes when there is something to play again.
    rest() {
      run++;
      if (guest) gone(guest);
      clearInterval(watching);
      plan(between(7000, 11000));
    },
    // For trying things out: one visitor, right now.
    call(name) { clearTimeout(timer); const ticket = ++run; previous = name; return events[name](() => ticket === run).then(() => plan()); }
  };
}
