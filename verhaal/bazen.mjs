// What the story puts over a board: snow, crumbs, paw prints, chains, soot and the swinging lamp, and the tricks of the
// bosses. Everything lies in a layer of its own over the board (#cover); verhaal.mjs asks here what a tap may do.
import {calm, pick, shake} from '../cat-life.mjs';
import {hit, ladder, play} from '../sound.mjs';
import {buzz} from '../spellen/kit.mjs';

const ART = {
  roet: '<svg viewBox="0 0 48 48"><path d="M8 25q-5-9 4-14 5-9 14-5 10-4 14 5 8 6 3 14 2 11-8 13-8 8-15 2-13 1-12-15Z" fill="#17141b"/><circle cx="17" cy="19" r="5" fill="#35303c"/><circle cx="30" cy="27" r="4" fill="#2b2731"/><circle cx="6" cy="38" r="2.5" fill="#17141b"/><circle cx="43" cy="9" r="2" fill="#17141b"/></svg>',
  sneeuw: '<svg viewBox="0 0 48 48"><path d="M2 40V13q3-11 13-9 8-6 17 0 12-2 14 10v26q-2 7-11 5-10 5-20 0Q4 48 2 40Z" fill="#f4f8ff"/><path d="M4 41q3 7 11 4 10 5 20 0 8 1 10-5-4 1-8-1-9 4-17 1-8 3-16 1Z" fill="#cfdcf2"/><circle cx="16" cy="17" r="2" fill="#dbe6f7"/><circle cx="32" cy="24" r="2.4" fill="#dbe6f7"/></svg>',
  ketting: '<svg viewBox="0 0 48 48"><g fill="none" stroke="#3f4b52" stroke-width="7.5" stroke-linecap="round"><path d="M4 4 44 44M44 4 4 44"/></g><g fill="none" stroke="#b8c4cb" stroke-width="4" stroke-linecap="round" stroke-dasharray="5 5.3"><path d="M4 4 44 44M44 4 4 44"/></g><path d="M17.5 23v-4a6.5 6.5 0 0 1 13 0v4" fill="none" stroke="#3b2630" stroke-width="3.5"/><rect x="13.5" y="21" width="21" height="16" rx="4.5" fill="#e9b949" stroke="#3b2630" stroke-width="2.6"/><path d="M24 27v4" stroke="#3b2630" stroke-width="3.2" stroke-linecap="round"/></svg>',
  poot: '<svg viewBox="0 0 48 48"><g transform="translate(24 27) rotate(18) scale(1.75)" fill="#1d1a24"><path d="M0-1c4.5 0 7 3.5 6 6.6-.9 2.5-3.8 1.2-6 1.2s-5.1 1.3-6-1.2C-7 2.5-4.5-1 0-1Z"/><ellipse cx="-7.5" cy="-2.5" rx="2.2" ry="2.9"/><ellipse cx="-2.8" cy="-6.3" rx="2.3" ry="3.1"/><ellipse cx="2.8" cy="-6.3" rx="2.3" ry="3.1"/><ellipse cx="7.5" cy="-2.5" rx="2.2" ry="2.9"/></g></svg>',
  kruimel: '<svg viewBox="0 0 48 48"><g fill="#8a5426"><path d="m31 5 7-1 5 6-2 7-8 1-4-6Z"/><path d="m22 5 4 1 0 4-4 0Zm20 17 3 3-3 3-3-3Z"/></g><g fill="#d59a55"><path d="m31.5 5.5 6-1 4 5-2 5.5-6 .5-3-5Z"/></g><circle cx="35" cy="8.5" r="1.3" fill="#8a5426"/><circle cx="38.5" cy="12" r="1.2" fill="#8a5426"/></svg>',
  klimop: '<svg viewBox="0 0 48 48"><path d="M3 45Q16 38 20 27T43 5" fill="none" stroke="#4d6b35" stroke-width="4" stroke-linecap="round"/><g fill="#6f9a47" stroke="#33472a" stroke-width="2" stroke-linejoin="round"><path d="M20 28q-13 2-17-9 5 1 7-3 5 2 7-2 5 6 3 14Z"/><path d="M26 22q2-13 14-14-2 5 2 7-4 3-2 7-7 4-14 0Z"/><path d="M17 33q9-3 16 5-5 0-6 5-5-2-9 0-3-5-1-10Z"/></g><g fill="none" stroke="#a9cf72" stroke-width="1.6" stroke-linecap="round"><path d="M18 26q-6-1-10-5m20 0q4-5 9-7M19 35q5 0 9 4"/></g></svg>',
  koffie: '<svg viewBox="0 0 48 48"><path d="M7 17q0-11 13-11 5-4 12 0 10 0 10 11 3 9-5 14v7q0 5-4 5t-4-5v-3q-3 2-6 1v3q0 4-3.5 4T16 39v-5Q5 30 7 17Z" fill="var(--drink0)"/><path d="M12 17q2-7 11-7" fill="none" stroke="var(--drink1)" stroke-width="3" stroke-linecap="round"/><circle cx="33" cy="20" r="2.6" fill="var(--drink2)"/><circle cx="26" cy="27" r="2" fill="var(--drink2)"/></svg>',
  papier: '<svg viewBox="0 0 48 48"><path d="M7 4h26l8 8v32H7Z" fill="#fffdf4" stroke="#3b2630" stroke-width="2.2" stroke-linejoin="round"/><path d="M33 4v8h8" fill="#e8dfc8" stroke="#3b2630" stroke-width="2.2" stroke-linejoin="round"/><path d="M13 17h19M13 23h21M13 29h14" stroke="#a99c82" stroke-width="2.6" stroke-linecap="round"/><path d="M13 37h9" stroke="#3b2630" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="1 4"/><g class="seal"><circle cx="31" cy="34" r="8.5" fill="none" stroke="#d13b48" stroke-width="3"/><path d="m31 28.5 1.6 3.5 3.8.4-2.8 2.6.8 3.8-3.4-1.9-3.4 1.9.8-3.8-2.8-2.6 3.8-.4Z" fill="#d13b48"/></g></svg>',
  lint: '<svg viewBox="0 0 48 48" preserveAspectRatio="none"><path d="M-1 13h50v22H-1Z" fill="#fff" stroke="#3b2630" stroke-width="1.5"/><path d="M-1 13h11L-1 24Zm27 0h13L17 35H4Zm23 6v13l-3 3H33Z" fill="#d8404a"/></svg>',
  gat: '<svg viewBox="0 0 48 48"><path d="M24 1q13-1 19 9 7 12 1 24-7 13-20 13-14 0-20-12Q-1 22 6 11 12 1 24 1Z" fill="#05071c"/><path d="M24 4q11-1 17 8 6 11 0 21-6 11-17 11-12 0-17-10Q2 23 8 13 13 4 24 4Z" fill="none" stroke="#7f8bf0" stroke-width="2" stroke-dasharray="3 6" stroke-linecap="round"/><path d="M24 15q7 0 9 6t-4 10-11 1-3-11" fill="none" stroke="#2c3480" stroke-width="2.6" stroke-linecap="round"/></svg>',
  lichtje: '<svg viewBox="0 0 48 48"><circle cx="24" cy="26" r="20" fill="#8ff8e6" opacity=".35"/><path d="M24 43Q10 42 11 30q0-6 5-11 5-6 7-14 9 6 12 15 4 5 3 11-1 12-14 12Z" fill="#49d8c4"/><path d="M24 40q-8-1-8-9 1-6 8-13 7 7 8 13 0 8-8 9Z" fill="#f4fff9"/><circle cx="20.5" cy="30" r="1.9" fill="#14403f"/><circle cx="27.5" cy="30" r="1.9" fill="#14403f"/></svg>',
  net: '<svg viewBox="0 0 144 144"><path d="M8 20Q20 6 42 12 72 2 102 12q24-6 34 10 8 26-2 50 10 28-4 52-28 18-58 8-34 10-58-4-14-24-6-54-8-28 0-54Z" fill="#cfd6ff" opacity=".16"/><g fill="none" stroke="#eef0ff" stroke-width="3.4" stroke-linecap="round"><path d="M8 20Q20 6 42 12 72 2 102 12q24-6 34 10 8 26-2 50 10 28-4 52-28 18-58 8-34 10-58-4-14-24-6-54-8-28 0-54Z" stroke-width="5"/><path d="M42 12q-8 60 0 120M72 7q-6 62 2 126M102 12q8 60-2 122M8 44q62-10 130 2M6 74q66 8 128-2M8 102q60 10 126 0"/></g><g fill="#c98f5a" stroke="#3b2630" stroke-width="2"><circle cx="10" cy="20" r="5"/><circle cx="134" cy="22" r="5"/><circle cx="14" cy="126" r="5"/><circle cx="130" cy="124" r="5"/></g></svg>'
};
// Dirt you wipe away with your finger, things that lie in the way until they go by themselves, and things that take two taps.
const dirt = new Set(['roet', 'sneeuw', 'klimop', 'koffie']), walls = new Set(['ketting', 'lint', 'gat']), stubborn = new Set(['papier', 'net']);

// cover: the layer. board(): {n, cells, marks, solution, regions}. fx, wake: what flies. boss(): the cat behind the board.
// drink(): the colours of what Espresso spills. paint(): the colours of the board again (a trick took one). burn(squares):
// lightning took these crosses away.
export function createCover({cover, board, fx, wake, boss, drink, paint, burn}) {
  const lying = new Map(), timers = new Set(), grey = new Set();
  let lamp = 0, haze = false, quiet = false;
  const spot = i => { const box = board().cells[i].getBoundingClientRect(); return {x: box.left + box.width / 2, y: box.top + box.height / 2, size: box.width}; };
  const later = (work, time) => { const id = setTimeout(() => { timers.delete(id); work(); }, time); timers.add(id); return id; };
  // Not while you read something, or while the phone is in your pocket.
  const awake = () => !document.hidden && !document.querySelector('dialog[open]');
  const area = (i, n) => Math.floor(i / n) + 1 + ' / ' + (i % n + 1);

  function put(kind, i, wait = 0) {
    if (lying.has(i)) return;
    const {n} = board(), node = document.createElement('i');
    node.className = 'on-' + kind;
    node.style.gridArea = area(i, n);
    node.innerHTML = ART[kind];
    // Never twice the same smudge.
    if (dirt.has(kind)) node.firstChild.style.transform = kind === 'koffie' ? `rotate(${Math.random() * 24 - 12}deg) scale(${1 + Math.random() * .16}, 1.04)` : `rotate(${Math.floor(Math.random() * 4) * 90 + Math.random() * 20 - 10}deg) scale(${(kind === 'sneeuw' ? 1.02 : 1.16) + Math.random() * .1})`;
    if (kind === 'papier') node.firstChild.style.transform = `rotate(${Math.random() * 16 - 8}deg)`;
    cover.append(node);
    lying.set(i, {kind, node});
    if (!calm() && kind !== 'poot' && kind !== 'kruimel') node.animate([{opacity: 0, transform: 'scale(.2)'}, {opacity: 1, transform: 'scale(1.18)', offset: .6}, {transform: 'none'}], {duration: 260, delay: wait, fill: 'backwards', easing: 'ease-out'});
    return node;
  }
  // Something the board itself has: a signpost, a mouse. It has a drawing of its own and stays.
  function fix(kind, i, drawing, wait = 0) {
    const {n} = board(), node = document.createElement('i');
    node.className = 'piece on-' + kind;
    node.style.gridArea = area(i, n);
    node.innerHTML = drawing;
    cover.append(node);
    if (!calm()) node.animate([{opacity: 0, transform: 'translateY(-70%) scale(.4)'}, {opacity: 1, transform: 'translateY(5%) scale(1.1,.92)', offset: .7}, {transform: 'none'}], {duration: 380, delay: wait, fill: 'backwards', easing: 'ease-out'});
    return node;
  }
  function take(i, how) {
    const thing = lying.get(i);
    if (!thing) return false;
    for (const at of thing.group || [i]) lying.delete(at);
    const {node, kind} = thing, {x, y, size} = spot(i), scale = size / 44;
    if (calm()) { node.remove(); return true; }
    if (kind === 'ketting') {
      hit('box', ladder(6), {vol: .16}); hit('block', 60, {vol: .2});
      fx.burst('shard', x, y, 10, {color: ['#b8c4cb', '#6d7a82', '#e9b949'], speed: 190 * scale, up: 130 * scale, g: 780, size: .75 * scale, life: .8});
      node.animate([{transform: 'none', opacity: 1}, {transform: 'scale(1.25)', offset: .25}, {transform: 'translateY(60%) rotate(24deg) scale(.7)', opacity: 0}], {duration: 330, easing: 'ease-in'}).onfinish = () => node.remove();
    } else if (kind === 'papier') {
      // Torn in two.
      const other = node.cloneNode(true);
      cover.append(other);
      play('page', {vol: .6, pitch: 4}) || hit('shaker', 60, {vol: .24});
      for (const [half, side] of [[node, -1], [other, 1]]) half.animate([{clipPath: side < 0 ? 'inset(-20% 50% -20% -20%)' : 'inset(-20% -20% -20% 50%)', transform: 'none', opacity: 1}, {clipPath: side < 0 ? 'inset(-20% 50% -20% -20%)' : 'inset(-20% -20% -20% 50%)', transform: `translate(${side * 46}%, 74%) rotate(${side * 38}deg)`, opacity: 0}], {duration: 430, easing: 'ease-in', fill: 'forwards'}).onfinish = () => half.remove();
    } else if (kind === 'net') {
      play('rope', {vol: .7, pitch: 3}) || hit('pizz', ladder(2), {vol: .2});
      node.animate([{transform: 'none', opacity: 1}, {transform: 'translateY(34%) scaleX(.5) rotate(11deg)', opacity: 0}], {duration: 420, easing: 'ease-in', fill: 'forwards'}).onfinish = () => node.remove();
    } else if (kind === 'gat' || kind === 'lichtje') {
      if (kind === 'lichtje') fx.burst('spark', x, y, 5, {color: ['#a5fbe6', '#f4fff9'], speed: 90 * scale, up: 30, g: 40, size: .7 * scale, life: .5});
      node.animate([{transform: 'none', opacity: 1}, {transform: 'rotate(80deg) scale(.1)', opacity: 0}], {duration: 380, easing: 'ease-in', fill: 'forwards'}).onfinish = () => node.remove();
    } else {
      const drop = {roet: ['smoke', ['#2b2731', '#45404e'], 'brush'], sneeuw: ['flake', ['#ffffff'], 'shaker'], klimop: ['leaf', ['#6f9a47', '#a9cf72', '#4d6b35'], 'brush'], koffie: ['drop', drink().slice(0, 2), 'shaker']}[kind];
      if (how === 'wipe' && drop) { if (kind !== 'koffie' || !play('scrub', {vol: .4, long: .16, pitch: Math.random() * 4})) hit(drop[2], 60, {vol: .2}); fx.burst(drop[0], x, y, 6, {color: drop[1], speed: 90 * scale, up: 40, g: kind === 'roet' ? -50 : kind === 'sneeuw' ? 90 : 340, size: .8 * scale, life: .6, drag: 2}); }
      node.animate([{transform: 'none', opacity: 1}, {transform: kind === 'lint' ? 'scaleY(.1)' : 'scale(1.15) translateX(14%)', opacity: 0}], {duration: how === 'wipe' ? 180 : kind === 'lint' ? 260 : 900, easing: 'ease-out', fill: 'forwards'}).onfinish = () => node.remove();
    }
    wake();
    return true;
  }
  // A tap on something that takes two. True when it is gone.
  function work(i) {
    const thing = lying.get(i);
    if (!thing) return true;
    buzz(12);
    if (thing.half) { take(i); return true; }
    thing.half = true;
    thing.node.classList.add('half');
    if (thing.kind === 'papier') play('thud', {vol: .7, pitch: 5}) || hit('block', 60, {vol: .3}); else play('rope', {vol: .5}) || hit('pizz', ladder(5), {vol: .2});
    if (!calm()) thing.node.animate([{transform: 'none'}, {transform: 'scale(.88) rotate(-3deg)', offset: .3}, {transform: 'scale(1.05)', offset: .7}, {transform: 'none'}], {duration: 240});
    return false;
  }

  // ---------- The lamp in the cellar ----------
  // A cone of light swings over the board; around every cat you found it stays light. storm: no lamp, only lightning.
  function dark(storm) {
    const {n} = board(), id = 'lamp';
    cover.insertAdjacentHTML('afterbegin', `<svg class="dark${storm ? ' storm' : ''}" viewBox="0 0 ${n} ${n}"><defs><radialGradient id="${id}g"><stop offset=".45"/><stop offset="1" stop-opacity="0"/></radialGradient><mask id="${id}m" maskUnits="userSpaceOnUse" x="-1" y="-1" width="${n + 2}" height="${n + 2}"><rect x="-1" y="-1" width="${n + 2}" height="${n + 2}" fill="#fff"/><g class="lights" fill="url(#${id}g)"></g>${storm ? '' : `<circle class="swing" r="${(n * .36).toFixed(2)}" fill="url(#${id}g)"/>`}</mask></defs><rect width="${n}" height="${n}" rx=".25" fill="#12101f" mask="url(#${id}m)"/></svg>`);
    if (storm) return flash(700);
    const swing = cover.querySelector('.swing'), start = performance.now();
    let last = 0;
    const move = now => {
      if (!swing.isConnected) return;
      if (!calm() && !document.hidden) lamp = requestAnimationFrame(move);
      // Thirty times a second is enough for a lamp, and saves the battery.
      if (now - last < 30) return;
      last = now;
      const time = (now - start) / 1000, x = n / 2 + Math.sin(time * .9) * n * .42, y = n / 2 + Math.sin(time * .57 + 1) * n * .4;
      swing.setAttribute('cx', x.toFixed(2));
      swing.setAttribute('cy', y.toFixed(2));
    };
    // Without movement the lamp hangs still in the middle, and gives more light.
    if (calm()) swing.setAttribute('r', n * .75);
    move(start);
  }
  function light() {
    const {n, marks} = board(), lights = cover.querySelector('.lights');
    if (lights) lights.innerHTML = marks.map((mark, i) => mark === 1 ? `<circle cx="${i % n + .5}" cy="${Math.floor(i / n) + .5}" r="1.7"/>` : '').join('');
  }
  // The sky lights up softly and goes dark again; never fast, so it does not hurt anybody's eyes.
  function flash(wait) {
    later(() => {
      const night = cover.querySelector('.storm');
      if (!night) return;
      if (awake()) {
        if (!calm()) night.animate([{opacity: .94}, {opacity: .08, offset: .1}, {opacity: .16, offset: .42}, {opacity: .94}], {duration: 3000, easing: 'ease-in-out'});
        if (!quiet) hit('frame', 48, {vol: .2, at: .5});
      }
      flash(4300 + Math.random() * 900);
    }, wait);
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden && cover.querySelector('.swing') && !calm()) { cover.querySelector('.dark').remove(); dark(); light(); } });

  // ---------- The tricks of the bosses ----------
  const free = () => { const {marks, solution} = board(); return {open: marks.flatMap((mark, i) => mark === 1 || lying.has(i) ? [] : [i]), cats: solution.filter(i => marks[i] !== 1 && !lying.has(i))}; };
  const mix = list => list.map(item => [Math.random(), item]).sort((a, b) => a[0] - b[0]).map(item => item[1]);
  const wait = (time = 420) => calm() ? 0 : time;
  function pump(big = 1.24) {
    const cat = boss();
    if (!cat || calm()) return;
    cat.firstElementChild?.animate([{transform: 'none'}, {transform: `scale(${big},${big * .96})`, offset: .55}, {transform: 'scale(.9,1.06)', offset: .72}, {transform: 'none'}], {duration: 620, easing: 'ease-in-out', transformOrigin: '50% 90%'});
  }
  // Things fly from the boss to a few squares and land there.
  function throwAt(list, kind, {color, shape = 'smoke', step = 30, stay = 0, size = .8}) {
    const mouth = boss()?.getBoundingClientRect();
    list.forEach((i, k) => {
      const to = spot(i);
      if (mouth && !calm()) { const x = mouth.left + mouth.width / 2, y = mouth.top + mouth.height * .72; for (let s = 0; s < 2; s++) fx.add({kind: shape, x, y, age: -k * step / 1000, life: .4, size: size + Math.random() * .7, spin: 6, color: pick(color), fly: part => [x + (to.x - x) * part + Math.sin(part * 3.14) * (s ? 18 : -18), y + (to.y - y) * part - Math.sin(part * 3.14) * 26 * s]}); }
      later(() => { put(kind, i); if (stay) later(() => take(i, 'fade'), stay + Math.random() * 3000); }, calm() ? 0 : 300 + k * step);
    });
    wake();
  }
  const around = (count, open, middle = pick(open) ?? 0, {n} = board()) => open.map(i => [Math.hypot(i % n - middle % n, Math.floor(i / n) - Math.floor(middle / n)) + Math.random() * 1.6, i]).sort((a, b) => a[0] - b[0]).slice(0, count).map(item => item[1]);
  // He takes a deep breath and blows soot over the board. After a while it is gone again.
  function blowSoot(count) {
    pump();
    hit('whoosh', 60, {vol: .3, speed: .7, at: .2});
    later(() => {
      hit('brush', 60, {vol: .34}); buzz(20);
      throwAt(around(count, free().open), 'roet', {color: ['#17141b', '#35303c', '#2b2731'], stay: 8500});
    }, wait());
  }
  // Chains over a few squares. One cat always stays within reach.
  function throwChains(count) {
    pump(1.14);
    later(() => {
      const {open, cats} = free(), stays = pick(cats), list = mix(open.filter(i => i !== stays)).slice(0, count);
      hit('block', 60, {vol: .3}); hit('bell', 50, {vol: .12}); buzz(24);
      list.forEach((i, k) => { put('ketting', i, k * 60); later(() => take(i), 9000 + k * 260); });
    }, wait());
  }
  // Ivy comes up in a few places and grows on to the squares beside it, until you wipe it away.
  function ivy(count, every) {
    pump(1.1);
    later(() => {
      play('flap', {vol: .5}) || hit('brush', 60, {vol: .3});
      // Never more than a good quarter of the board, also when you wipe nothing off.
      const room = Math.round(board().n * 2.3) - [...lying.values()].filter(thing => thing.kind === 'klimop').length;
      mix(free().open).slice(0, Math.max(0, Math.min(count, room))).forEach((i, k) => put('klimop', i, k * 90));
      if (calm() || cover.dataset.ivy) return;
      cover.dataset.ivy = 1;
      const grow = () => later(() => {
        const list = [...lying].filter(([, thing]) => thing.kind === 'klimop').map(([i]) => i), {n, marks} = board();
        if (awake() && !quiet && list.length && list.length < n * 1.6) for (const i of mix(list)) {
          const next = mix([i % n ? i - 1 : -1, i % n < n - 1 ? i + 1 : -1, i - n, i + n]).find(at => at >= 0 && at < n * n && marks[at] !== 1 && !lying.has(at));
          if (next !== undefined) { put('klimop', next); hit('brush', 60, {vol: .08}); break; }
        }
        grow();
      }, every);
      grow();
    }, wait());
  }
  // Two beds lose their colour for a while.
  function drain(count, time) {
    pump(1.12);
    later(() => {
      const {regions, marks, solution} = board(), beds = mix([...new Set(solution.filter(i => marks[i] !== 1).map(i => regions[i]))].filter(bed => !grey.has(bed))).slice(0, count);
      if (!beds.length) return;
      play('power', {vol: .4, pitch: -7}) || hit('whoosh', 60, {vol: .3});
      const mouth = boss()?.getBoundingClientRect();
      for (const bed of beds) {
        grey.add(bed);
        if (mouth && !calm()) regions.forEach((other, i) => { if (other !== bed || Math.random() < .35) return; const from = spot(i), color = getComputedStyle(board().cells[i]).getPropertyValue('--tile').trim(); fx.add({kind: 'drop', x: from.x, y: from.y, age: -Math.random() * .25, life: .55, size: .8, color: /^#/.test(color) ? color : '#fff', fly: part => [from.x + (mouth.left + mouth.width / 2 - from.x) * part * part, from.y + (mouth.top + mouth.height * .6 - from.y) * part * part]}); });
        later(() => { grey.delete(bed); paint(); }, time + Math.random() * 1500);
      }
      paint();
      wake();
    }, wait());
  }
  // Little lights dance on squares where never a cat is. They let a tap through.
  function lure(count) {
    pump(1.1);
    for (const i of [...lying].filter(([, thing]) => thing.kind === 'lichtje').map(([i]) => i)) take(i);
    later(() => {
      const {marks, solution} = board(), wrong = mix(marks.flatMap((mark, i) => !mark && !solution.includes(i) && !lying.has(i) ? [i] : [])).slice(0, count);
      play('sparkle', {vol: .45, pitch: 2}) || hit('box', ladder(9), {vol: .12});
      wrong.forEach((i, k) => put('lichtje', i, k * 110));
    }, wait());
  }
  function fog(time) {
    pump(1.14);
    later(() => { haze = true; paint(true); hit('whoosh', 60, {vol: .24, speed: .55}); later(() => { haze = false; paint(true); }, time); }, wait(300));
  }
  // Coffee runs down over the board, one square at a time.
  function spill(count) {
    pump(1.16);
    later(() => {
      const {n} = board(), {open} = free();
      play('pour', {vol: .55, long: .7}) || hit('shaker', 60, {vol: .3});
      buzz(18);
      throwAt(mix(open.filter(i => i < n * (n - 2))).slice(0, count), 'koffie', {color: drink(), shape: 'drop'});
      if (calm() || cover.dataset.drip) return;
      cover.dataset.drip = 1;
      const drip = () => later(() => {
        if (awake() && !quiet) for (const [i, thing] of [...lying].filter(item => item[1].kind === 'koffie').sort((a, b) => b[0] - a[0])) {
          const {n: wide, marks} = board();
          if (i + wide >= wide * wide) { take(i, 'fade'); continue; }
          if (lying.has(i + wide) || marks[i + wide] === 1) continue;
          lying.delete(i);
          lying.set(i + wide, thing);
          thing.node.style.gridArea = area(i + wide, wide);
          thing.node.animate([{transform: 'translateY(-100%)'}, {transform: 'translateY(-82%) scale(.94,1.12)', offset: .5}, {transform: 'none'}], {duration: 620, easing: 'cubic-bezier(.6,0,.6,1)'});
        }
        drip();
      }, 1900);
      drip();
    }, wait());
  }
  // Forms on a few squares: they want a stamp first.
  function paperwork(count) {
    pump(1.08);
    later(() => { play('page', {vol: .8}) || hit('shaker', 60, {vol: .3}); throwAt(mix(free().open).slice(0, Math.max(0, Math.min(count, 9 - [...lying.values()].filter(thing => thing.kind === 'papier').length))), 'papier', {color: ['#fffdf4', '#f3ead2'], shape: 'shard', step: 80, size: .9}); }, wait());
  }
  // A red ribbon closes a whole row or column. There is always a cat left somewhere else.
  function ribbon(time) {
    pump(1.08);
    later(() => {
      const {n, marks} = board(), {cats} = free(), down = Math.random() < .5, line = i => down ? i % n : Math.floor(i / n);
      const lines = [...new Set(cats.map(line))], at = lines.length > 1 ? pick(lines) : pick([...Array(n).keys()].filter(k => k !== lines[0]));
      play('rope', {vol: .7}) || hit('pizz', ladder(3), {vol: .24});
      for (let k = 0; k < n; k++) {
        const i = down ? k * n + at : at * n + k;
        if (marks[i] === 1 || lying.has(i)) continue;
        put('lint', i, k * 34)?.classList.toggle('down', down);
        later(() => take(i, 'fade'), time + k * 40);
      }
    }, wait());
  }
  // Holes. whole: a whole bed at once. One cat always stays within reach.
  function gone(list, time) {
    play('portal', {vol: .5, pitch: -4}) || hit('whoosh', 60, {vol: .3, speed: .6});
    buzz(20);
    list.forEach((i, k) => { put('gat', i, k * 45); later(() => { if (lying.get(i)?.kind === 'gat') take(i, 'fade'); }, time + k * 70); });
  }
  function holes(count, time) {
    pump(1.16);
    later(() => { const {open, cats} = free(), stays = pick(cats); gone(mix(open.filter(i => i !== stays)).slice(0, count), time); }, wait());
  }
  function emptyBed(time) {
    pump(1.2);
    later(() => {
      const {regions} = board(), {open, cats} = free(), stays = pick(cats), beds = [...new Set(cats.filter(i => i !== stays).map(i => regions[i]))].filter(bed => bed !== regions[stays]);
      if (!beds.length) return gone(mix(open.filter(i => i !== stays)).slice(0, 4), time);
      const bed = pick(beds);
      gone(open.filter(i => regions[i] === bed), time);
    }, wait());
  }
  // A net over nine squares: cut it with two taps, or wait until it slips off.
  function castNet(count, time) {
    pump(1.14);
    later(() => {
      const {n, marks} = board();
      play('whoosh', {vol: .6}) || hit('whoosh', 60, {vol: .3});
      for (let k = 0; k < count; k++) {
        const places = mix(Array.from({length: (n - 2) * (n - 2)}, (_, at) => Math.floor(at / (n - 2)) * n + at % (n - 2))), corner = places.find(i => { const group = [0, 1, 2].flatMap(r => [0, 1, 2].map(c => i + r * n + c)); return !group.some(at => lying.has(at)) && group.some(at => !marks[at]) && free().cats.some(cat => !group.includes(cat)); });
        if (corner === undefined) return;
        const group = [0, 1, 2].flatMap(r => [0, 1, 2].map(c => corner + r * n + c)), node = document.createElement('i'), thing = {kind: 'net', node, group};
        node.className = 'on-net';
        node.style.gridArea = `${Math.floor(corner / n) + 1} / ${corner % n + 1} / span 3 / span 3`;
        node.innerHTML = ART.net;
        cover.append(node);
        for (const at of group) lying.set(at, thing);
        if (!calm()) node.animate([{opacity: 0, transform: 'translateY(-90%) scale(1.7) rotate(-16deg)'}, {opacity: 1, transform: 'scale(1.08) rotate(2deg)', offset: .65}, {transform: 'none'}], {duration: 460, delay: k * 200, fill: 'backwards', easing: 'cubic-bezier(.3,.7,.3,1)'});
        later(() => { if (lying.get(corner) === thing) take(corner); }, time + k * 900);
      }
    }, wait());
  }
  // Lightning strikes a row or a column: the crosses in it burn away.
  function strike() {
    pump(1.2);
    later(() => {
      const {n, cells, marks} = board(), lines = [];
      for (let k = 0; k < n; k++) for (const down of [false, true]) { const list = Array.from({length: n}, (_, j) => down ? j * n + k : k * n + j), burnt = list.filter(i => marks[i] === 2); if (burnt.length && burnt.length < 6) lines.push({list, burnt, down}); }
      const line = pick(lines);
      play('crash', {vol: .5, pitch: -3}) || hit('drum', 40, {vol: .5});
      buzz(30);
      if (!line) return;
      const from = spot(line.list[0]), to = spot(line.list.at(-1)), size = from.size;
      if (!calm()) {
        fx.add({kind: 'beam', x: line.down ? from.x : from.x - size / 2, y: line.down ? from.y - size / 2 : from.y, toX: line.down ? to.x : to.x + size / 2, toY: line.down ? to.y + size / 2 : to.y, wide: size, life: .7, color: '#ffe27a'});
        line.list.forEach((i, k) => { const at = spot(i); later(() => { fx.burst('spark', at.x, at.y, 6, {color: ['#ffe27a', '#fff', '#ffb347'], speed: 150, up: 50, g: 260, size: .8, life: .6}); wake(); }, k * 28); cells[i].animate([{filter: 'none'}, {filter: 'brightness(1.5)', offset: .25}, {filter: 'none'}], {duration: 520, delay: k * 28}); });
        wake();
      }
      burn(line.burnt);
    }, wait());
  }
  function rattle(i) {
    const thing = lying.get(i);
    if (thing?.kind === 'gat') { hit('bubble', 50, {vol: .16}); } else { hit('block', 60, {vol: .24}); hit('box', ladder(2), {vol: .08}); }
    buzz(12);
    if (!calm()) thing?.node.animate([0, -9, 9, -6, 4, 0].map(turn => ({transform: `rotate(${turn}deg)`})), {duration: 300});
  }
  // Everything a boss put there is gone at once. The lights that lie may stay: they help you.
  function clean() {
    for (const [i, thing] of [...lying]) if (lying.has(i) && !['poot', 'kruimel', 'lichtje'].includes(thing.kind)) take(i, 'fade');
    if (haze || grey.size) { haze = false; grey.clear(); paint(true); }
  }

  return {
    put, fix, take, work, rattle, dark, light, blowSoot, throwChains, ivy, drain, lure, fog, spill, paperwork, ribbon, holes, emptyBed, castNet, strike, pump, later, clean, mix,
    kind: i => lying.get(i)?.kind,
    wipes: i => dirt.has(lying.get(i)?.kind),
    blocks: i => walls.has(lying.get(i)?.kind),
    twice: i => stubborn.has(lying.get(i)?.kind),
    list: kind => [...lying].flatMap(([i, thing]) => thing.kind === kind ? [i] : []),
    // What a trick did to the colours: {haze: true or false, grey: the beds without one}.
    get spell() { return {haze, grey}; },
    // The boss has to stop for a while.
    hush(on) { quiet = on; if (on) clean(); },
    clear() { for (const id of timers) clearTimeout(id); timers.clear(); cancelAnimationFrame(lamp); lying.clear(); grey.clear(); haze = quiet = false; delete cover.dataset.ivy; delete cover.dataset.drip; cover.replaceChildren(); },
    // The boss is hit: he shakes, and stars fly off him.
    ouch(hard) {
      const cat = boss();
      if (!cat || calm()) return;
      const box = cat.getBoundingClientRect(), x = box.left + box.width / 2, y = box.top + box.height * .5;
      shake(cat);
      fx.burst('star', x, y, hard ? 26 : 9, {color: ['#ffd34f', '#fff', '#ff9f5a'], speed: hard ? 340 : 210, up: 80, g: 420, size: hard ? 1.1 : .8, life: hard ? 1.2 : .8});
      wake();
    }
  };
}
