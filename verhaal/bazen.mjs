// What the story puts over a board: snow, crumbs, paw prints, chains, soot and the swinging lamp, and the tricks of the
// two bosses. Everything lies in a layer of its own over the board (#cover); verhaal.mjs asks here what a tap may do.
import {calm, pick, shake} from '../cat-life.mjs';
import {hit, ladder} from '../sound.mjs';
import {buzz} from '../spellen/kit.mjs';

const ART = {
  roet: '<svg viewBox="0 0 48 48"><path d="M8 25q-5-9 4-14 5-9 14-5 10-4 14 5 8 6 3 14 2 11-8 13-8 8-15 2-13 1-12-15Z" fill="#17141b"/><circle cx="17" cy="19" r="5" fill="#35303c"/><circle cx="30" cy="27" r="4" fill="#2b2731"/><circle cx="6" cy="38" r="2.5" fill="#17141b"/><circle cx="43" cy="9" r="2" fill="#17141b"/></svg>',
  sneeuw: '<svg viewBox="0 0 48 48"><path d="M2 40V13q3-11 13-9 8-6 17 0 12-2 14 10v26q-2 7-11 5-10 5-20 0Q4 48 2 40Z" fill="#f4f8ff"/><path d="M4 41q3 7 11 4 10 5 20 0 8 1 10-5-4 1-8-1-9 4-17 1-8 3-16 1Z" fill="#cfdcf2"/><circle cx="16" cy="17" r="2" fill="#dbe6f7"/><circle cx="32" cy="24" r="2.4" fill="#dbe6f7"/></svg>',
  ketting: '<svg viewBox="0 0 48 48"><g fill="none" stroke="#3f4b52" stroke-width="7.5" stroke-linecap="round"><path d="M4 4 44 44M44 4 4 44"/></g><g fill="none" stroke="#b8c4cb" stroke-width="4" stroke-linecap="round" stroke-dasharray="5 5.3"><path d="M4 4 44 44M44 4 4 44"/></g><path d="M17.5 23v-4a6.5 6.5 0 0 1 13 0v4" fill="none" stroke="#3b2630" stroke-width="3.5"/><rect x="13.5" y="21" width="21" height="16" rx="4.5" fill="#e9b949" stroke="#3b2630" stroke-width="2.6"/><path d="M24 27v4" stroke="#3b2630" stroke-width="3.2" stroke-linecap="round"/></svg>',
  poot: '<svg viewBox="0 0 48 48"><g transform="translate(24 27) rotate(18) scale(1.750)" fill="#1d1a24"><path d="M0-1c4.5 0 7 3.5 6 6.6-.9 2.5-3.8 1.2-6 1.2s-5.1 1.3-6-1.2C-7 2.5-4.5-1 0-1Z"/><ellipse cx="-7.5" cy="-2.5" rx="2.2" ry="2.9"/><ellipse cx="-2.8" cy="-6.3" rx="2.3" ry="3.1"/><ellipse cx="2.8" cy="-6.3" rx="2.3" ry="3.1"/><ellipse cx="7.5" cy="-2.5" rx="2.2" ry="2.9"/></g></svg>',
  kruimel: '<svg viewBox="0 0 48 48"><g fill="#8a5426"><path d="m31 5 7-1 5 6-2 7-8 1-4-6Z"/><path d="m22 5 4 1 0 4-4 0Zm20 17 3 3-3 3-3-3Z"/></g><g fill="#d59a55"><path d="m31.5 5.5 6-1 4 5-2 5.5-6 .5-3-5Z"/></g><circle cx="35" cy="8.5" r="1.3" fill="#8a5426"/><circle cx="38.5" cy="12" r="1.2" fill="#8a5426"/></svg>'
};

// cover: the layer. board(): {n, cells, marks, solution}. fx, wake: what flies. boss(): the cat behind the board.
export function createCover({cover, board, fx, wake, boss, say}) {
  const lying = new Map(), timers = new Set();
  let lamp = 0;
  const spot = i => { const box = board().cells[i].getBoundingClientRect(); return {x: box.left + box.width / 2, y: box.top + box.height / 2, size: box.width}; };
  const later = (work, time) => { const id = setTimeout(() => { timers.delete(id); work(); }, time); timers.add(id); return id; };

  function put(kind, i, wait = 0) {
    if (lying.has(i)) return;
    const {n} = board(), node = document.createElement('i');
    node.className = 'on-' + kind;
    node.style.gridArea = Math.floor(i / n) + 1 + ' / ' + (i % n + 1);
    node.innerHTML = ART[kind];
    // Never twice the same smudge.
    if (kind === 'roet' || kind === 'sneeuw') node.firstChild.style.transform = `rotate(${Math.floor(Math.random() * 4) * 90 + Math.random() * 20 - 10}deg) scale(${(kind === 'roet' ? 1.16 : 1.02) + Math.random() * .1})`;
    cover.append(node);
    lying.set(i, {kind, node});
    if (!calm() && kind !== 'poot' && kind !== 'kruimel') node.animate([{opacity: 0, transform: 'scale(.2)'}, {opacity: 1, transform: 'scale(1.18)', offset: .6}, {transform: 'none'}], {duration: 260, delay: wait, fill: 'backwards', easing: 'ease-out'});
    return node;
  }
  function take(i, how) {
    const thing = lying.get(i);
    if (!thing) return false;
    lying.delete(i);
    const {node, kind} = thing, {x, y, size} = spot(i), scale = size / 44;
    if (calm()) { node.remove(); return true; }
    if (kind === 'ketting') {
      hit('box', ladder(6), {vol: .16}); hit('block', 60, {vol: .2});
      fx.burst('shard', x, y, 10, {color: ['#b8c4cb', '#6d7a82', '#e9b949'], speed: 190 * scale, up: 130 * scale, g: 780, size: .75 * scale, life: .8});
      node.animate([{transform: 'none', opacity: 1}, {transform: 'scale(1.250)', offset: .25}, {transform: 'translateY(60%) rotate(24deg) scale(.7)', opacity: 0}], {duration: 330, easing: 'ease-in'}).onfinish = () => node.remove();
    } else {
      if (how === 'wipe') { hit(kind === 'roet' ? 'brush' : 'shaker', 60, {vol: .2}); fx.burst(kind === 'roet' ? 'smoke' : 'flake', x, y, 6, {color: kind === 'roet' ? ['#2b2731', '#45404e'] : ['#ffffff'], speed: 90 * scale, up: 40, g: kind === 'roet' ? -50 : 90, size: .8 * scale, life: .6, drag: 2}); }
      node.animate([{transform: 'none', opacity: 1}, {transform: 'scale(1.150) translateX(14%)', opacity: 0}], {duration: how === 'wipe' ? 180 : 900, easing: 'ease-out'}).onfinish = () => node.remove();
    }
    wake();
    return true;
  }

  // ---------- The lamp in the cellar ----------
  // A cone of light swings over the board; around every cat you found it stays light.
  function dark() {
    const {n} = board(), id = 'lamp';
    cover.insertAdjacentHTML('afterbegin', `<svg class="dark" viewBox="0 0 ${n} ${n}"><defs><radialGradient id="${id}g"><stop offset=".45"/><stop offset="1" stop-opacity="0"/></radialGradient><mask id="${id}m" maskUnits="userSpaceOnUse" x="-1" y="-1" width="${n + 2}" height="${n + 2}"><rect x="-1" y="-1" width="${n + 2}" height="${n + 2}" fill="#fff"/><g class="lights" fill="url(#${id}g)"></g><circle class="swing" r="${(n * .36).toFixed(2)}" fill="url(#${id}g)"/></mask></defs><rect width="${n}" height="${n}" rx=".25" fill="#12101f" mask="url(#${id}m)"/></svg>`);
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
  document.addEventListener('visibilitychange', () => { if (!document.hidden && cover.querySelector('.swing') && !calm()) { cover.querySelector('.dark').remove(); dark(); light(); } });

  // ---------- The tricks of the bosses ----------
  const free = () => { const {marks, solution} = board(); return {open: marks.flatMap((mark, i) => mark === 1 || lying.has(i) ? [] : [i]), cats: solution.filter(i => marks[i] !== 1 && !lying.has(i))}; };
  function pump(big = 1.24) {
    const cat = boss();
    if (!cat || calm()) return;
    cat.firstElementChild?.animate([{transform: 'none'}, {transform: `scale(${big},${big * .96})`, offset: .55}, {transform: 'scale(.9,1.06)', offset: .72}, {transform: 'none'}], {duration: 620, easing: 'ease-in-out', transformOrigin: '50% 90%'});
  }
  // He takes a deep breath and blows soot over the board. After a while it is gone again.
  function blowSoot(count) {
    pump();
    hit('whoosh', 60, {vol: .3, speed: .7, at: .2});
    later(() => {
      const {open} = free(), around = pick(open) ?? 0, {n} = board();
      const near = open.map(i => [Math.hypot(i % n - around % n, Math.floor(i / n) - Math.floor(around / n)) + Math.random() * 1.6, i]).sort((a, b) => a[0] - b[0]).slice(0, count).map(item => item[1]);
      const mouth = boss()?.getBoundingClientRect();
      hit('brush', 60, {vol: .34}); buzz(20);
      near.forEach((i, k) => {
        const to = spot(i);
        if (mouth && !calm()) { const x = mouth.left + mouth.width / 2, y = mouth.top + mouth.height * .72; for (let s = 0; s < 2; s++) fx.add({kind: 'smoke', x, y, age: -k * .03, life: .4, size: .8 + Math.random() * .7, color: pick(['#17141b', '#35303c', '#2b2731']), fly: part => [x + (to.x - x) * part + Math.sin(part * 3.140) * (s ? 18 : -18), y + (to.y - y) * part]}); }
        later(() => { put('roet', i); later(() => take(i, 'fade'), 8500 + Math.random() * 3000); }, calm() ? 0 : 300 + k * 30);
      });
      wake();
    }, calm() ? 0 : 420);
  }
  // Chains over a few squares. One cat always stays within reach.
  function throwChains(count) {
    pump(1.14);
    later(() => {
      const {open, cats} = free(), stays = pick(cats), list = open.filter(i => i !== stays).sort(() => Math.random() - .5).slice(0, count);
      hit('block', 60, {vol: .3}); hit('bell', 50, {vol: .12}); buzz(24);
      list.forEach((i, k) => { put('ketting', i, k * 60); later(() => take(i), 9000 + k * 260); });
    }, calm() ? 0 : 420);
  }
  function rattle(i) {
    hit('block', 60, {vol: .24}); hit('box', ladder(2), {vol: .08}); buzz(12);
    if (!calm()) lying.get(i)?.node.animate([0, -9, 9, -6, 4, 0].map(turn => ({transform: `rotate(${turn}deg)`})), {duration: 300});
  }

  return {
    put, take, rattle, dark, light, blowSoot, throwChains, pump, later,
    kind: i => lying.get(i)?.kind,
    list: kind => [...lying].flatMap(([i, thing]) => thing.kind === kind ? [i] : []),
    clear() { for (const id of timers) clearTimeout(id); timers.clear(); cancelAnimationFrame(lamp); lying.clear(); cover.replaceChildren(); },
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
