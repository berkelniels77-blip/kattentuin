// "Jouw 2026", the middle six scenes: the ring, the confetti machine, the photo, the scratch cards, the paint and the theatre.
// How a page works stands in jaar.mjs, what it is drawn with in jaar-kit.mjs.
import {clockText} from './jaar.mjs';
import {hop, mood} from './cat-life.mjs';
import {prepare as setUp, tileOf} from './level-ui.mjs';
import {wholeCat} from './jaar-lijf.mjs';
import {splat, blend, button, cat, cloud, dice, drag, each, el, fade, flags, glow, grass, hint, lampions, limit, n, orb, party, rare, rays, say, sparkle, stars, watcher} from './jaar-kit.mjs';
import {rarityOf} from './rarity.mjs';

// ---------- The ring ----------
const lengthOf = ms => ms >= 60000 ? Math.round(ms / 60000) + ' min' : clockText(ms) + ' min';
const zwaar = {id: 'zwaar', on: '#fff', title: 'De revanche', text: f => 'Level ' + f.hardest.id + ' was je zwaarste puzzel.', act: 'Zet de laatste katten neer', when: f => !!f.hardest && f.puzzles >= 3, leave: ['fall'], soon: () => ['K.O.!', ['goud', 'goud', 'goud', 'goud', 'rood']], play(kit) {
  const {id, ms, wrong, misses = []} = kit.f.hardest, item = kit.levelOf(id);
  if (!item) return kit.go();
  const {W, H, wide, zone, scale} = kit.view, cx = wide ? zone.x + zone.w * .5 : W * .5, cy = wide ? H * .6 : H * .605, level = setUp(item), {n: size, regions} = level, sleepers = level.slapers || [], own = level.solution.filter(i => !sleepers.includes(i)), open = new Set(own.filter((_, i) => i >= own.length - 3));
  const roll = dice(id + 5), floor = wide ? H * .42 : H * .47, side = wide ? Math.min(250, H * .62) : Math.min(322, W * .82), steep = size > 7 ? 40 : 46;
  const people = (y, count, s, fills, rim, from = 0) => each(count, i => watcher(W * (i + .5 + (roll() - .5) * .3) / count, y + roll() * 8, s * (.92 + roll() * .16), fills[i % fills.length], rim, i % 3 === from ? party[i % 5] : '', i + from));
  const svg = kit.draw(`<defs>${fade('wRoom', [[0, '#16062a'], [.3, '#4a0f3c'], [.5, '#9c1f45'], [.62, '#5a1238'], [1, '#1a0720']])}${orb('wGlow', [[0, '#ffb36b', .75], [.5, '#ff5d6b', .28], [1, '#ff5d6b', 0]])}${fade('wCone', [[0, '#fff8dc', .62], [.75, '#fff8dc', .1], [1, '#fff8dc', 0]])}${fade('wFloor', [[0, '#3a0e33'], [1, '#12051c']])}${glow('wLamp', '#fff3c0', .95)}${fade('wPost', [[0, '#ff8a94'], [.5, '#e8304f'], [1, '#8f1030']], 'x2="1" y2="0"')}</defs>
    <path d="M0 0h${W}v${H}H0Z" fill="url(#wRoom)"/><ellipse cx="${n(cx)}" cy="${n(floor - 20)}" rx="${n(W * .7)}" ry="${n(H * .24)}" fill="url(#wGlow)"/>
    <g class="w-crowd" style="--d:0">${people(floor - 62, wide ? 15 : 8, .62, ['#6b1c48', '#7a2350'], '#c9466b')}</g><g class="w-crowd" style="--d:1">${people(floor - 30, wide ? 13 : 7, .78, ['#57173f', '#66204a'], '#b03a62', 1)}</g><g class="w-crowd" style="--d:2">${people(floor + 8, wide ? 12 : 6, .95, ['#451236', '#521a40'], '#8f2d56', 2)}</g>
    <path d="M0 ${n(floor + 30)}h${W}V${H}H0Z" fill="url(#wFloor)"/>
    ${[-1, 1].map(s => `<g class="w-beam" style="transform-origin:${n(cx + s * W * .34)}px -10px;--turn:${s}"><path d="M${n(cx + s * W * .34 - 12)}-10h24L${n(cx - s * W * .02 + 118)} ${n(cy + 74)}h-236Z" fill="url(#wCone)"/></g>`).join('')}<path d="M${n(cx - 16)}-10h32L${n(cx + 168)} ${n(cy + 60)}h-336Z" fill="url(#wCone)" opacity=".55"/>
    ${[-.34, 0, .34].map(at => `<g transform="translate(${n(cx + W * at)} ${wide ? 40 : 58})"><circle r="46" fill="url(#wLamp)"/></g>`).join('')}`);
  // The ring: only the board lies flat in space. Posts, ropes and cats are put on it afterwards, where its corners turn out to be.
  const stage = el('div', 'w-stage starts'), board = el('div', 'w-board'), behind = el('div', 'yr-art'), cats = el('div', 'w-cats'), front = el('div', 'yr-art'); stage.style.setProperty('--steep', steep + 'deg'); stage.style.setProperty('--n', size); board.append(...[...regions].map((bed, i) => {
    const cell = button('w-cell'); cell.style.setProperty('--late', (i % size + Math.floor(i / size)) * 40 + 'ms'); cell.setAttribute('aria-label', 'Rij ' + (Math.floor(i / size) + 1) + ', kolom ' + (i % size + 1));
    if (bed === '.') { cell.classList.add('hole'); cell.disabled = true; } else cell.style.setProperty('--tile', tileOf(level, bed)); cell.onclick = () => tap(i); return cell; }));
  kit.after(1300, () => stage.classList.remove('starts'));
  const cells = [...board.children], pins = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([x, y]) => { const pin = el('i', 'w-pin'); pin.style.left = x * 100 + '%'; pin.style.top = y * 100 + '%'; board.append(pin); return pin; });
  kit.node.append(behind); stage.append(board); kit.put(stage, cx, cy, side, {high: side, foot: false}); kit.node.append(cats, front);
  const base = kit.node.getBoundingClientRect(), [a, b, c, d] = pins.map(pin => { const r = pin.getBoundingClientRect(); return [(r.left - base.left) / scale, (r.top - base.top) / scale]; }), post = ([x, y], k) => `<g transform="translate(${n(x)} ${n(y)}) scale(${k})"><path d="M-8 4V-66q0-6 8-6t8 6V4Z" fill="url(#wPost)"/><rect x="-11" y="-78" width="22" height="13" rx="6.500" fill="#ffd05a"/><rect x="-11" y="-78" width="22" height="5" rx="2.500" fill="#fff3b8"/></g>`;
  const rope = ([x1, y1], [x2, y2], k1, k2) => [[58, '#fff'], [40, '#ffd05a'], [22, '#fff']].map(([up, fill]) => `<path d="M${n(x1)} ${n(y1 - up * k1)}Q${n((x1 + x2) / 2)} ${n((y1 + y2) / 2 - up * (k1 + k2) / 2 + 3)} ${n(x2)} ${n(y2 - up * k2)}" stroke="#2a0a24" stroke-width="5.500" opacity=".35" transform="translate(0 2)"/><path d="M${n(x1)} ${n(y1 - up * k1)}Q${n((x1 + x2) / 2)} ${n((y1 + y2) / 2 - up * (k1 + k2) / 2 + 3)} ${n(x2)} ${n(y2 - up * k2)}" stroke="${fill}" stroke-width="3.600"/>`).join('');
  const back = (b[0] - a[0]) / (c[0] - d[0]), paper = inner => `<svg viewBox="0 0 ${n(W)} ${n(H)}" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g fill="none">${inner}</g></svg>`, high = wide ? 22 : 30, foot = 10;
  behind.innerHTML = paper(`<path d="M${n(d[0] - foot)} ${n(d[1] + 2)}H${n(c[0] + foot)}V${n(c[1] + high + 12)}Q${n(cx)} ${n(c[1] + high + 22)} ${n(d[0] - foot)} ${n(c[1] + high + 12)}Z" fill="#12051c" opacity=".5"/><path d="M${n(d[0] - foot)} ${n(d[1] + 2)}H${n(c[0] + foot)}V${n(c[1] + high)}H${n(d[0] - foot)}Z" fill="#b8203c"/>${each(12, i => { const w = (c[0] - d[0] + foot * 2) / 12; return i % 2 ? '' : `<path d="M${n(d[0] - foot + i * w)} ${n(d[1] + 2)}h${n(w)}v${high - 2}h${n(-w)}Z" fill="#ffd05a"/>`; })}<path d="M${n(d[0] - foot)} ${n(d[1] + 2)}H${n(c[0] + foot)}v7H${n(d[0] - foot)}Z" fill="#2a0a24" opacity=".3"/>${rope(a, b, back, back)}${rope(a, d, back, 1)}${rope(b, c, back, 1)}${post(a, back)}${post(b, back)}`);
  front.innerHTML = paper(post(d, 1) + post(c, 1));
  // A place in the ring, in the measure of the page.
  const place = i => { const base = kit.node.getBoundingClientRect(), r = cells[i].getBoundingClientRect(); return {x: (r.left + r.width / 2 - base.left) / scale, y: (r.top + r.height * .8 - base.top) / scale, w: r.width / scale}; };
  // In front of everything: the first row, dark and close by.
  const near = el('div', 'yr-art w-near'); near.innerHTML = `<svg viewBox="0 0 ${n(W)} ${n(H)}" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g class="w-crowd" style="--d:3">${watcher(W * .04, H * (wide ? 1.04 : .93), 1.7, '#3a1040', '#a8406e', '', 1)}${watcher(W * .97, H * (wide ? 1.05 : .94), 1.8, '#3a1040', '#a8406e', '#ffd05a', 2)}<path d="M${n(W * .04 - 76)} ${n(H * (wide ? 1.04 : .93) + 60)}h153v140h-153ZM${n(W * .97 - 81)} ${n(H * (wide ? 1.05 : .94) + 64)}h162v140h-162Z" fill="#3a1040"/></g></svg>`; kit.node.append(near);
  const sign = el('div', 'w-sign'); sign.innerHTML = `<svg viewBox="0 0 200 74" aria-hidden="true"><path d="M34-90V6M166-90V6" stroke="#ffd97a" stroke-width="3" stroke-dasharray="7 4"/><rect x="4" y="4" width="192" height="66" rx="16" fill="#e8304f"/><rect x="13" y="13" width="174" height="48" rx="9" fill="#2a0a24"/>${each(24, i => { const t = i / 24 * 516, [x, y] = t < 176 ? [12 + t, 8.500] : t < 234 ? [191.500, 8.500 + t - 176] : t < 410 ? [188 - (t - 234), 65.500] : [8.500, 65.500 - (t - 410) * .53]; return `<circle class="yr-bulb" style="animation-delay:${(-i % 3 * .7).toFixed(1)}s" cx="${n(x)}" cy="${n(y)}" r="2.800" fill="#ffe9a0"/>`; })}</svg>`; const label = el('b', '', 'Level ' + id); sign.append(label);
  if (!wide) kit.put(sign, cx, floor - 22, 150);
  let slips = 0;
  const filled = new Map(), put = i => { const mine = wholeCat(kit.f.mine, {className: 'w-cat'}), {x, y, w} = place(i); filled.set(i, mine); cells[i].append(el('i', 'w-shadow')); mine.style.zIndex = Math.floor(i / size); cats.append(mine); kit.put(mine, x, y, w * .96); if (!kit.calm) mine.animate([{translate: '0 -130%', scale: '.8 1.1'}, {translate: '0 0', scale: '1.15 .8', offset: .6}, {scale: '.96 1.05', offset: .8}, {translate: '0 0', scale: '1 1'}], {duration: 460, easing: 'ease-in'}); return mine; };
  const cross = i => { const mark = el('i', 'w-cross'); mark.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 5 14 14M19 5 5 19" stroke="#fff" stroke-width="8.500" stroke-linecap="round"/><path d="m5 5 14 14M19 5 5 19" stroke="#d8203c" stroke-width="5" stroke-linecap="round"/></svg>'; cells[i].append(mark); };
  const set = [...sleepers, ...own.filter(i => !open.has(i))].sort((a, b) => a - b);
  set.forEach((i, k) => kit.after(900 + k * 130, () => { put(i); kit.hit('mew', 66 + k * 2, {vol: .08}); }));
  misses.filter(i => regions[i] !== '.' && !level.solution.includes(i)).slice(0, 5).forEach((i, k) => kit.after(1000 + set.length * 130 + k * 160, () => { cross(i); kit.hit('brush', 60, {vol: .1}); }));
  kit.after(500, () => kit.hit('bell', 62, {vol: .3})); kit.after(780, () => kit.hit('bell', 62, {vol: .3}));
  // Cameras flash in the dark.
  const flash = () => { if (!kit.calm) { const [x, y] = [roll() * W, floor - 90 + roll() * 80]; svg.insertAdjacentHTML('beforeend', `<g class="w-snap" transform="translate(${n(x)} ${n(y)})">${sparkle(0, 0, 15)}<circle r="4" fill="#fff"/></g>`); const last = svg.lastChild; kit.after(420, () => last.remove()); } kit.after(500 + roll() * 900, flash); }; kit.after(1200, flash);
  const show = () => { for (const i of open) cells[i].classList.toggle('glows', slips > 0); };
  function tap(i) {
    if (cells[i].firstChild || !open.size) return;
    if (!open.has(i)) { slips++; board.animate([{transform: 'none'}, {transform: 'translateX(-1.500%)'}, {transform: 'translateX(1.500%)'}, {transform: 'none'}], {duration: 240}); kit.play('miss', {vol: .6}); return show(); }
    open.delete(i); cells[i].classList.remove('glows'); const mine = put(i); kit.after(280, () => { mood(mine.head, 'glad', 2400); kit.hit('thud', 56, {vol: .3}); kit.pop(cells[i], 'star', 12, ['#ffd34f', '#fff'], {speed: 260}); }); kit.ding(8 - open.size * 2);
    if (open.size) return;
    kit.after(620, () => {
      own.forEach((at, k) => { const one = filled.get(at); if (one) { hop(one.head, 12, k * 70); mood(one.head, 'glad', 4000); } });
      kit.node.classList.add('cheers'); sign.classList.add('goes'); kit.play('confetti', {vol: .7}); [0, 240, 480].forEach(at => kit.after(at, () => kit.hit('bell', 62, {vol: .34})));
      kit.exit(() => kit.middle(board));
      kit.done({foil: 'K.O.!', tint: ['goud', 'goud', 'goud', 'goud', 'rood'], big: 'Level ' + id + ' verslagen', small: lengthOf(ms) + (wrong ? wrong === 1 ? ' en 1 fout. En toch gehaald!' : ' en ' + wrong + ' fouten. En toch gehaald!' : ', en geen enkele fout. Knap!'), party: ['#ffd34f', '#ff5d6b', '#fff']});
    });
  }
}};

// ---------- The confetti machine ----------
// A mistake is a cheeky little cross. Five faces.
const faces = ['<path d="M34 45l12 5M66 45l-12 5" stroke="#5c0a1c" stroke-width="4" stroke-linecap="round"/><circle cx="41" cy="54" r="4.500" fill="#5c0a1c"/><circle cx="59" cy="54" r="4.500" fill="#5c0a1c"/><path d="M42 67q8-7 16 0" stroke="#5c0a1c" stroke-width="4" fill="none" stroke-linecap="round"/>',
  '<circle cx="40" cy="51" r="8" fill="#fff"/><circle cx="60" cy="51" r="8" fill="#fff"/><circle cx="42" cy="52" r="3.600" fill="#5c0a1c"/><circle cx="58" cy="52" r="3.600" fill="#5c0a1c"/><ellipse cx="50" cy="67" rx="4.500" ry="5.500" fill="#5c0a1c"/>',
  '<circle cx="50" cy="50" r="11" fill="#fff"/><circle cx="50" cy="51" r="5" fill="#5c0a1c"/><path d="M41 66q9 7 18 0" stroke="#5c0a1c" stroke-width="4" fill="none" stroke-linecap="round"/>',
  '<path d="M35 51q5-6 10 0M55 51q5-6 10 0" stroke="#5c0a1c" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M40 61h20q-2 12-10 12T40 61Z" fill="#5c0a1c"/><path d="M46 68q4-3 8 0v5q-4 3-8 0Z" fill="#ff9fb0"/>',
  '<circle cx="40" cy="52" r="7.500" fill="#fff"/><circle cx="61" cy="50" r="5.500" fill="#fff"/><circle cx="40" cy="54" r="3.400" fill="#5c0a1c"/><circle cx="62" cy="50" r="2.600" fill="#5c0a1c"/><path d="M42 66q5 5 9 0t8 0" stroke="#5c0a1c" stroke-width="4" fill="none" stroke-linecap="round"/>'];
const bug = (i, tint = ['#ff5468', '#f0394f', '#ff6d5e', '#e8407a', '#ff5468'][i % 5]) => `<svg viewBox="0 0 100 100" aria-hidden="true"><g class="f-legs"><path d="M22 20 78 80M78 20 22 80" stroke="#8f0f2a" stroke-width="34" stroke-linecap="round"/><path d="M22 20 78 80M78 20 22 80" stroke="${tint}" stroke-width="26" stroke-linecap="round"/><path d="M17 17 34 35M83 17 66 35" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".4"/></g><circle cx="50" cy="54" r="24" fill="${tint}"/>${faces[i % 5]}</svg>`;
const fouten = {id: 'fouten', on: '#fff', title: 'Van je fouten maken we confetti', text: '', act: 'Tik ze in de machine', when: f => f.wrong >= 1, leave: ['iris', '#ff5d6b', '#ffd05a', '#5fd3c0'], soon: f => [say(f.wrong), 'rood'], play(kit) {
  const {wrong, flawless} = kit.f, {W, H, wide, zone, scale} = kit.view, many = Math.min(12, wrong), cx = wide ? zone.x + zone.w * .5 : W * .5, floor = wide ? H * .93 : H * .835, k = wide ? .74 : 1.02, roll = dice(wrong + 3), field = wide ? {x: zone.x + 10, y: 50, w: zone.w - 20, h: H * .34} : {x: 14, y: H * .27, w: W - 28, h: H * .2};
  const jar = (x, y, fill, s = 1) => `<g transform="translate(${n(x)} ${n(y)}) scale(${s})"><rect x="-13" y="-34" width="26" height="34" rx="6" fill="#eafff9" opacity=".75"/><path d="M-11-20h22v13q0 5-5 5h-12q-5 0-5-5Z" fill="${fill}"/><rect x="-11" y="-40" width="22" height="8" rx="3" fill="#8a5a3c"/><path d="M-8-29v18" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/></g>`;
  const shelf = (x, y, w, list) => `<path d="M${n(x)} ${n(y)}h${n(w)}v8H${n(x)}Z" fill="#a8693f"/><path d="M${n(x)} ${n(y + 8)}h${n(w)}v4H${n(x)}Z" fill="#7d4a2c"/>${list.map((fill, i) => jar(x + (i + .5) * w / list.length, y, fill, .9)).join('')}`;
  const horn = side => `<g transform="translate(${side * 92} -196)"><g class="f-horn"><path d="M${side * -14} 62Q${side * -10} 20 ${side * 12} 2L${side * 30} 20Q${side * 8} 34 ${side * 6} 62Z" fill="url(#fBrass)"/><path d="M${side * 8} 8Q${side * 18}-26 ${side * 6}-46L${side * 74} 6Q${side * 50} 0 ${side * 26} 22Z" fill="url(#fBrass)"/><ellipse cx="${side * 40}" cy="-20" rx="43" ry="13" transform="rotate(${side * 37} ${side * 40} -20)" fill="#7a430f"/><ellipse cx="${side * 40}" cy="-20" rx="35" ry="8.500" transform="rotate(${side * 37} ${side * 40} -20)" fill="#3a1d1a"/></g></g>`;
  const cog = (x, y, r, teeth, fill) => { let d = ''; for (let i = 0; i < teeth * 2; i++) { const a = i * Math.PI / teeth, b = a + Math.PI / teeth * .62, far = i % 2 ? r * .8 : r; d += `${d ? 'L' : 'M'}${n(Math.cos(a) * far)} ${n(Math.sin(a) * far)}L${n(Math.cos(b) * far)} ${n(Math.sin(b) * far)}`; } return `<g transform="translate(${x} ${y})"><g class="f-cog"><path d="${d}Z" fill="${fill}"/><circle r="${n(r * .45)}" fill="#fff3df"/><circle r="${n(r * .2)}" fill="#7a430f"/></g></g>`; };
  const svg = kit.draw(`<defs>${fade('fWall', [[0, '#118a86'], [.4, '#3fb8a8'], [.75, '#8fe0c6']])}${fade('fBrass', [[0, '#fff0b0'], [.35, '#f2b53a'], [.7, '#c47a1e'], [1, '#8a4c10']], 'x2="1" y2=".6"')}${fade('fRed', [[0, '#ff7d86'], [.5, '#e8384f'], [1, '#a81b3a']])}${fade('fGlass', [[0, '#fff', .55], [.4, '#dffcf4', .18], [1, '#fff', .42]], 'x2="1" y2="0"')}${glow('fLight', '#fff6d0', .7)}${fade('fFloor', [[0, '#c98352'], [1, '#8a4c30']])}<clipPath id="fTank"><path d="M-62-300H62V-196H-62Z"/></clipPath><pattern id="fTile" width="44" height="44" patternUnits="userSpaceOnUse"><path d="M0 0h44v44H0Z" fill="#fff" opacity="0"/><path d="M0 .8h44M.8 0v44" stroke="#fff" stroke-width="1.600" opacity=".22"/></pattern></defs>
    <path d="M0 0h${W}v${H}H0Z" fill="url(#fWall)"/><path d="M0 0h${W}v${n(floor - 20)}H0Z" fill="url(#fTile)"/>
    ${[.07, .93].map(at => { const low = wide ? 74 : H * .37; return `<g transform="translate(${n(wide ? zone.x + zone.w * at : W * at)} 0)"><path d="M0-10V${n(low - 20)}" stroke="#0c5c5e" stroke-width="3"/><circle cy="${n(low)}" r="130" fill="url(#fLight)"/><path d="M-21 ${n(low)}q0-21 21-21t21 21Z" fill="#e8384f"/><path d="M-21 ${n(low)}q4-17 21-19-10 6-12 19Z" fill="#fff" opacity=".3"/><circle cy="${n(low + 1)}" r="8" fill="#fff6d0"/></g>`; }).join('')}
    ${wide ? '' : shelf(-6, H * .56, 74, ['#ff5d6b', '#ffd05a']) + shelf(W - 68, H * .56, 74, ['#7cc6f0', '#c9a2ee']) + shelf(-6, H * .67, 60, ['#7fd6a0']) + shelf(W - 54, H * .67, 60, ['#ff9fc0'])}
    <path d="M0 ${n(floor - 22)}h${W}v10H0Z" fill="#0f6f6d"/><path d="M0 ${n(floor - 12)}h${W}V${H}H0Z" fill="url(#fFloor)"/><path d="${each(9, i => `M${n(cx + (i - 4) * 34)} ${n(floor - 12)}L${n(cx + (i - 4) * 78)} ${H}`)}" stroke="#7a4028" stroke-width="2" opacity=".55"/><ellipse cx="${n(cx)}" cy="${n(floor + 8)}" rx="${n(166 * k)}" ry="15" fill="#4a2018" opacity=".4"/><g class="f-floor"></g>
    <g transform="translate(${n(cx)} ${n(floor + 6)}) scale(${k})"><g class="f-machine">${horn(-1)}${horn(1)}<path d="M-92-150q-30 6-30 40v44h16v-40q0-24 14-28ZM92-150q30 6 30 40v44h-16v-40q0-24-14-28Z" fill="url(#fBrass)"/>
      <path d="M-66-302H66V-190H-66Z" fill="#0e5553" opacity=".5"/><g class="f-bits" clip-path="url(#fTank)"></g><path d="M-66-302H66V-190H-66Z" fill="url(#fGlass)"/><path d="M-54-292v84" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".7"/><path d="M-72-306H72v13H-72ZM-72-200H72v15H-72Z" fill="url(#fBrass)"/><path d="M-72-294h144M-72-186h144" stroke="#7a430f" stroke-width="2" opacity=".5"/>
      <path d="M-84-372H84Q70-330 34-318V-304H-34V-318Q-70-330-84-372Z" fill="url(#fBrass)"/><ellipse cy="-372" rx="84" ry="17" fill="#8a4c10"/><ellipse cy="-372" rx="74" ry="12.500" fill="#3a1d1a"/><path d="M-84-372a84 17 0 0 0 168 0" fill="none" stroke="#fff0b0" stroke-width="4"/>
      <path d="M-106-186H106q12 0 12 12V-14q0 14-14 14H-104q-14 0-14-14V-174q0-12 12-12Z" fill="url(#fRed)"/><path d="M-106-186H106q12 0 12 12v6H-118v-6q0-12 12-12Z" fill="#fff" opacity=".28"/><path d="M-118-30H118v16q0 14-14 14H-104q-14 0-14-14Z" fill="#7a1230" opacity=".45"/>${[[-108, -176], [108, -176], [-108, -40], [108, -40]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.500" fill="#ffd97a"/>`).join('')}
      <rect x="-96" y="-172" width="192" height="31" rx="9" fill="#fff3df"/><text x="0" y="-149" text-anchor="middle" font-family="Gabarito, sans-serif" font-weight="900" font-size="23" fill="#a81b3a" letter-spacing="1">${kit.t('Confettimachine')}</text>
      <circle cx="0" cy="-86" r="47" fill="url(#fBrass)"/><circle cx="0" cy="-86" r="38" fill="#0e3d4a"/>
      <g transform="translate(-78 -88)"><circle r="25" fill="url(#fBrass)"/><circle r="19.500" fill="#fffdf4"/><path d="M-14 7A15.600 15.600 0 0 1 0-15.600" stroke="#5fd3a0" stroke-width="5" fill="none"/><path d="M0-15.600A15.600 15.600 0 0 1 14 7" stroke="#ff5d6b" stroke-width="5" fill="none"/><g class="f-needle" style="transform:rotate(-115deg)"><path d="M-2.500 4 0-15 2.500 4Z" fill="#35242f"/></g><circle r="3.500" fill="#35242f"/></g>
      ${cog(80, -94, 21, 9, '#ffd05a')}${cog(66, -64, 13, 7, '#8fe0ea')}${each(5, i => `<circle class="f-lamp" cx="${-40 + i * 20}" cy="-20" r="6.500"/>`)}<path d="M-96-34h20M-96-26h20M-96-18h20M76-34h20M76-26h20M76-18h20" stroke="#7a1230" stroke-width="3.500" stroke-linecap="round"/></g></g>`);
  const machine = svg.$('.f-machine'), bits = svg.$('.f-bits'), litter = svg.$('.f-floor'), lamps = svg.$$('.f-lamp'), needle = svg.$('.f-needle'), top = floor + 6 - 376 * k;
  // Your cat runs it, behind the round window.
  const port = el('div', 'f-port'), mine = cat(kit.f.mine); port.append(mine); kit.put(port, cx, floor + 6 - 86 * k, 76 * k, {high: 76 * k, foot: false});
  const base = wide ? 58 : many > 8 ? 70 : 80; let left = many, killed = 0;
  const bugs = Array.from({length: many}, (_, i) => {
    const node = button('f-bug'), size = base * (.88 + roll() * .26), across = wide ? 6 : 4, rows = Math.ceil(many / across); node.setAttribute('aria-label', 'Fout ' + (i + 1)); node.innerHTML = bug(i);
    node.style.width = node.style.height = size * scale + 'px';
    const one = {node, size, x: field.x + field.w * ((i % across) + .5 + (roll() - .5) * .3) / Math.min(across, many), y: field.y + field.h * (Math.floor(i / across) + .5) / rows, vx: (roll() - .5) * 60, vy: (roll() - .5) * 40, turn: roll() * 6};
    node.onpointerdown = () => grab(one); node.onclick = () => grab(one); kit.node.append(node); return one;
  });
  function grab(one) {
    if (one.dead) return;
    one.dead = true; left--; const {node, x, y, size} = one, d = size / 2, from = `translate(${n((x - d) * scale)}px, ${n((y - d) * scale)}px)`, up = `translate(${n(((x + cx) / 2 - d) * scale)}px, ${n((Math.min(y, top) - d - 70) * scale)}px) rotate(${x < cx ? 200 : -200}deg) scale(.95)`, inTo = `translate(${n((cx - d) * scale)}px, ${n((top - d) * scale)}px) rotate(${x < cx ? 420 : -420}deg) scale(.34)`;
    kit.play('pop', {pitch: (many - left) % 12}); kit.pop(node, 'ring', 1, '#fff', {}); kit.pop(node, 'star', 5, ['#fff', '#ffd05a'], {speed: 170, size: .8});
    node.animate([{transform: from}, {transform: from + ' scale(1.25)', offset: .14}, {transform: up, offset: .55, easing: 'ease-in'}, {transform: inTo}], {duration: kit.calm ? 1 : 780, fill: 'forwards', easing: 'ease-out'}).finished.then(() => { node.remove(); if (kit.alive) eat(); });
    for (const other of bugs) if (!other.dead) { const dx = other.x - x, dy = other.y - y, far = Math.hypot(dx, dy) || 1; if (far < 150) { other.vx += dx / far * 130; other.vy += dy / far * 90; } }
  }
  const tints = ['#ff5d6b', '#ffd05a', '#5fd3c0', '#7cc6f0', '#c9a2ee', '#ff9fc0', '#fff'];
  function eat() {
    killed++; machine.classList.remove('chugs'); void machine.getBoundingClientRect(); machine.classList.add('chugs'); kit.hit('thud', 54, {vol: .3}); kit.hit('bubble', 60 + killed * 2, {vol: .2}); hop(mine, 8);
    // The glass fills with confetti, layer by layer.
    const level = killed / many, before = (killed - 1) / many; bits.insertAdjacentHTML('beforeend', each(150 / many + 6, i => { const y = -198 - (before + (level - before) * roll()) * 88 * (.55 + .45 * roll() ** .3), x = (roll() - .5) * 122; return `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(roll() * 180)})"><rect class="f-bit" style="animation-delay:${n(roll() * 300)}ms" x="-6.500" y="-4" width="13" height="8" rx="1.500" fill="${tints[Math.floor(roll() * 7)]}"/></g>`; }));
    needle.style.transform = `rotate(${n(-115 + level * 230)}deg)`; lamps.forEach((lamp, i) => lamp.classList.toggle('on', level * 5 >= i + 1 - .01));
    if (killed < many) return;
    kit.after(420, () => { machine.classList.remove('chugs'); machine.classList.add('booms'); kit.hit('snare', 60, {vol: .3}); mood(mine, 'small', 700); });
    kit.after(1150, () => {
      bits.replaceChildren(); kit.play('boom', {vol: .5}); kit.play('confetti'); mood(mine, 'glad', 5000);
      if (!kit.calm) {
        const {fx} = kit.sky, shoot = (i, x, y, a, fast, late) => fx.add({kind: i % 11 ? 'confetti' : 'star', x: x * scale, y: y * scale, vx: Math.cos(a) * fast * scale, vy: Math.sin(a) * fast * scale, g: 560, drag: 1.05, sway: 70, spin: 8 * (Math.random() - .5), size: (.9 + Math.random() * .9) * Math.min(1.4, scale), life: 2.8 + Math.random() * 1.8, age: -late, color: tints[i % 7]});
        // Both horns blow a fan over the screen, the bowl on top is a fountain, and then it goes on snowing confetti.
        for (const side of [-1, 1]) for (let i = 0; i < 125; i++) shoot(i, cx + side * 132 * k, floor - 214 * k, -Math.PI / 2 + side * (wide ? .2 + Math.random() * .85 : .3 - Math.random() * .8), wide ? 300 + Math.random() * 700 : 460 + Math.random() * 1000, Math.random() * .45);
        for (let i = 0; i < 150; i++) shoot(i, cx + (Math.random() - .5) * 90 * k, top, -Math.PI / 2 + (Math.random() - .5) * (wide ? 1.9 : .95), wide ? 200 + Math.random() * 520 : 380 + Math.random() * 820, Math.random() * .8);
        kit.after(700, () => { fx.pour(1.9, 70, () => ({kind: 'confetti', x: Math.random() * innerWidth, y: -10, vx: (Math.random() - .5) * 60, vy: 130 + Math.random() * 130, g: 50, drag: .2, sway: 55, spin: 5 * (Math.random() - .5), size: .9 + Math.random() * .7, life: 5, color: tints[Math.floor(Math.random() * 7)]})); kit.sky.wake(); });
      }
      // Some of it stays on the floor.
      litter.innerHTML = each(wide ? 60 : 84, i => { const deep = roll() ** .8, x = wide ? zone.x + roll() * zone.w : roll() * W, y = floor + 2 + deep * (H - floor - 8), size = .75 + deep * .6; return `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(roll() * 180)}) scale(${size.toFixed(2)} ${(size * .72).toFixed(2)})"><rect class="f-litter" style="animation-delay:${n(900 + roll() * 1900)}ms" x="-6" y="-3.500" width="12" height="7" rx="1.400" fill="${tints[Math.floor(roll() * 7)]}"/></g>`; });
      kit.sky.wake();
      kit.done({foil: say(wrong), tint: 'rood', big: wrong === 1 ? 'fout, nu confetti' : 'fouten, nu confetti', small: flawless > 1 ? 'En ' + say(flawless) + ' puzzels haalde je helemaal zonder fout.' : 'Van fouten word je beter. Echt.', party: false});
    });
    kit.after(2300, () => machine.classList.remove('booms'));
  }
  kit.exit(() => [cx * scale, (floor - 86 * k) * scale]);
  const gone = hint(kit, 'tap', bugs[Math.min(1, many - 1)].x + 8, bugs[Math.min(1, many - 1)].y + 22);
  kit.loop((dt, time) => {
    if (killed || left < many) gone();
    for (const one of bugs) {
      if (one.dead) continue;
      one.vx += Math.sin(time * 1.1 + one.turn) * 26 * dt; one.vy += Math.cos(time * 1.4 + one.turn) * 26 * dt; one.vx *= 1 - dt * .5; one.vy *= 1 - dt * .5;
      if (!kit.calm) { one.x += one.vx * dt; one.y += one.vy * dt; }
      const d = one.size / 2; if (one.x < field.x + d || one.x > field.x + field.w - d) { one.vx *= -.9; one.x = limit(one.x, field.x + d, field.x + field.w - d); } if (one.y < field.y + d * .7 || one.y > field.y + field.h - d * .4) { one.vy *= -.9; one.y = limit(one.y, field.y + d * .7, field.y + field.h - d * .4); }
      one.node.style.transform = `translate(${n((one.x - d) * scale)}px, ${n((one.y - d + Math.sin(time * 3 + one.turn) * 3) * scale)}px) rotate(${n(Math.sin(time * 2 + one.turn) * 12)}deg)`;
    }
  });
}};

// ---------- The group photo ----------
// The garden behind the photo. Also drawn on the poster (jaar-poster.mjs). feet: where the three steps are.
export function garden(W, H, {feet, left = 0, right = W, t = text => text}) {
  const [one, two, three] = feet, roll = dice(61), mid = (left + right) / 2, side = right - left, tree = (x, y, s, flip) => `<g transform="translate(${n(x)} ${n(y)}) scale(${flip ? -s : s} ${s})"><path d="M-12 0Q-6-70-18-130L-4-128Q0-100 4-132L18-128Q8-70 14 0Z" fill="#5a3350"/><g fill="#3d6b5c"><circle cx="-38" cy="-150" r="44"/><circle cx="20" cy="-178" r="52"/><circle cx="58" cy="-138" r="38"/><circle cx="-6" cy="-120" r="36"/></g><g fill="#568a6f"><circle cx="-46" cy="-160" r="28"/><circle cx="10" cy="-192" r="33"/><circle cx="52" cy="-150" r="22"/></g></g>`;
  const step = (y, w, h) => `<path d="M${n(mid - w / 2)} ${n(y - 7)}h${n(w)}v${n(h)}h${n(-w)}Z" fill="#c98a5a"/><path d="M${n(mid - w / 2)} ${n(y - 7)}h${n(w)}v9h${n(-w)}Z" fill="#f0c08a"/><path d="M${n(mid - w / 2)} ${n(y + 2)}h${n(w)}v4h${n(-w)}Z" fill="#8a5436" opacity=".6"/><path d="${each(w / 38, i => `M${n(mid - w / 2 + i * 38 + 19)} ${n(y + 6)}v${n(h - 13)}`)}" stroke="#a86a42" stroke-width="2"/>`;
  return `<defs>${fade('pSky', [[0, '#3a2a86'], [.25, '#8a4fb0'], [.42, '#f07fa0'], [.56, '#ffc48a']])}${glow('pLamp', '#ffe3a0', .8)}${glow('pSun', '#fff0c0', .9)}${fade('pLawn', [[0, '#6fb872'], [1, '#2f7a5c']])}${fade('pHedge', [[0, '#4f9a72'], [1, '#2b6652']])}</defs>
    <path d="M0 0h${n(W)}v${n(H)}H0Z" fill="url(#pSky)"/>${stars(W * .12, W, H * .3, 27)}<circle cx="${n(mid + side * .28)}" cy="${n(one - 100)}" r="150" fill="url(#pSun)"/>${cloud(left + side * .2, one - 150, .6, '#ffb8c4', '#d982a8', 3)}${cloud(left + side * .82, one - 190, .5, '#ffc9b4', '#e08fa0', 5)}
    <path d="M${n(-20)} ${n(one - 52)}q${n(W * .12)}-26 ${n(W * .25)}-6t${n(W * .25)}-8 ${n(W * .3)} 4 ${n(W * .32)}-6V${n(one + 30)}H-20Z" fill="#7a5a9c" opacity=".75"/>
    ${tree(left + side * .02, one + 26, 1, false)}${tree(right - side * .01, one + 30, 1.060, true)}
    <path d="M-20 ${n(one - 26)}Q${n(W * .05)} ${n(one - 50)} ${n(W * .13)} ${n(one - 34)}T${n(W * .3)} ${n(one - 34)}T${n(W * .5)} ${n(one - 34)}T${n(W * .7)} ${n(one - 34)}T${n(W * .9)} ${n(one - 34)}T${n(W + 20)} ${n(one - 34)}V${n(two + 40)}H-20Z" fill="url(#pHedge)"/>${each(W / 15, i => `<circle cx="${n(roll() * W)}" cy="${n(one - 22 + roll() * 60)}" r="${n(2 + roll() * 2.4)}" fill="${['#ff9fc0', '#fff', '#ffd05a'][i % 3]}"/>`)}
    ${lampions(left - 10, one - 158, mid, one - 128, 13, 7, ['#ffe08a', '#ff9fb0', '#8fe3ff', '#b8f0b0'], {glowId: 'pLamp'})}${lampions(mid, one - 128, right + 10, one - 162, 13, 7, ['#ffe08a', '#c9b0ff', '#ff9fb0', '#8fe3ff'], {glowId: 'pLamp'})}${flags(left - 10, one - 104, right + 10, one - 108, 15, 13, party, 15)}
    <path d="M0 ${n(two + 6)}h${n(W)}V${n(H)}H0Z" fill="url(#pLawn)"/>${step(one, side * .98, two - one + 8)}${step(two, side * 1.020, three - two + 8)}<path d="M${n(mid - side * .56)} ${n(three + 4)}Q${n(mid)} ${n(three + 44)} ${n(mid + side * .56)} ${n(three + 4)}V${n(three - 6)}H${n(mid - side * .56)}Z" fill="#000" opacity=".12"/><ellipse cx="${n(mid)}" cy="${n(three - 5)}" rx="${n(side * .56)}" ry="24" fill="#d8405e"/><ellipse cx="${n(mid)}" cy="${n(three - 5)}" rx="${n(side * .5)}" ry="19" fill="none" stroke="#ffd97a" stroke-width="3"/>${each(16, i => grass(roll() * W, three + 44 + roll() * (H - three - 40), .6 + roll() * .5, '#256a50'))}${each(18, i => `<circle cx="${n(roll() * W)}" cy="${n(three + 40 + roll() * (H - three - 30))}" r="2.600" fill="${['#fff', '#ffd05a', '#ff9fc0'][i % 3]}"/>`)}`;
}
// Where everybody stands on the photo, in a box of w by h: the rarest cats in front, with your own. Also for the poster.
export function lineUp(f, {w, h, size = 1}) {
  const group = [...f.cats].sort((a, b) => (b.id === f.mineId) - (a.id === f.mineId) || rare(b) - rare(a) || a.id.localeCompare(b.id)).slice(0, 12), feet = [.5, .665, .9].map(at => h * at), widths = [66, 73, 86], rows = group.length > 8 ? [group.slice(8), group.slice(3, 8), group.slice(0, 3)] : group.length > 3 ? [[], group.slice(3), group.slice(0, 3)] : [[], [], group];
  return {feet, cats: rows.flatMap((row, r) => row.map(({file}, i) => { const big = widths[r] * size * (row.length > 4 ? .98 : 1.06); return {file, pose: (i + r) % 2 ? 'cheer' : 'sit', x: w / 2 + (i - (row.length - 1) / 2) * Math.min(w / (row.length + .1), big * (r === 2 ? 1.22 : 1.06)), y: feet[r], w: big, r, i}; }))};
}
const foto = {id: 'foto', on: '#fff', title: 'Allemaal lachen!', text: '', act: 'Klik als ze springen', when: f => f.cats.length >= 1, leave: ['window'], soon: f => [say(f.cats.length), 'roze'], play(kit) {
  const {W, H, wide, zone, scale} = kit.view, all = kit.f.cats;
  const box = wide ? {x: zone.x + 4, y: 50, w: zone.w - 92, h: H - 66} : {x: 20, y: H * .275, w: W - 40, h: H * .485}, crew = lineUp(kit.f, {w: box.w, h: box.h, size: wide ? .82 : 1}), feet = crew.feet.map(value => box.y + value), mid = box.x + box.w / 2;
  const room = el('div', 'p-room'), frame = el('div', 'p-frame'), view = el('div', 'p-view'), snap = button('p-snap'); snap.setAttribute('aria-label', 'Maak de foto'); snap.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12a7 7 0 1 1-2-4.900M17.500 3v4.500H13" fill="none" stroke="#6b3f00" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  view.innerHTML = `<div class="yr-art"><svg viewBox="0 0 ${n(W)} ${n(H)}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${garden(W, H, {feet, left: box.x, right: box.x + box.w})}</svg></div>`;
  const px = value => n(value * scale) + 'px'; for (const [name, value] of Object.entries({t: box.y, r: W - box.x - box.w, b: H - box.y - box.h, l: box.x, cx: mid, cy: box.y + box.h / 2})) room.style.setProperty('--' + name, px(value));
  frame.append(el('b', '', 'De hele bende')); room.append(frame, view); kit.node.append(room);
  const actors = crew.cats.map(({file, pose, x, y, w, r, i}) => {
    const node = wholeCat(file, {pose, className: 'p-cat'}); view.append(node); kit.put(node, box.x + x, box.y + y, w); node.style.zIndex = r + 1;
    return {node, file, pose, x: box.x + x, y: box.y + y, w, r, phase: (i * 2.4 + r * 1.7) % 6.28, pace: 2.5 + (i * 7 + r * 3) % 5 * .2, up: 0, turn: 0};
  });
  // What you see through the camera.
  const lens = el('div', 'yr-art p-lens'), corner = (x, y, sx, sy) => `<path d="M${n(x)} ${n(y + sy * 26)}V${n(y)}H${n(x + sx * 26)}"/>`, {x, y, w, h} = box;
  lens.innerHTML = `<svg viewBox="0 0 ${n(W)} ${n(H)}" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d="M0 0h${n(W)}v${n(H)}H0ZM${n(x)} ${n(y)}v${n(h)}h${n(w)}v${n(-h)}Z" fill="#140a30" opacity=".32"/><g class="p-edge" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">${corner(x, y, 1, 1)}${corner(x + w, y, -1, 1)}${corner(x, y + h, 1, -1)}${corner(x + w, y + h, -1, -1)}</g><g stroke="#fff" stroke-width="1" opacity=".32"><path d="M${n(x + w / 3)} ${n(y)}v${n(h)}M${n(x + w * 2 / 3)} ${n(y)}v${n(h)}M${n(x)} ${n(y + h / 3)}h${n(w)}M${n(x)} ${n(y + h * 2 / 3)}h${n(w)}"/></g><g class="p-focus" fill="none" stroke="#ffe27a" stroke-width="3" stroke-linecap="round"><path d="M-30-18V-30H-18M18-30H30V-18M30 18V30H18M-18 30H-30V18"/></g><circle class="p-rec" cx="${n(x + 18)}" cy="${n(y + 18)}" r="5.500" fill="#ff4f5e"/></svg>`;
  kit.node.append(lens, snap); const focus = lens.querySelector('.p-focus');
  if (wide) kit.put(snap, W - 44, H * .52, 70, {high: 70, foot: false}); else kit.put(snap, W / 2, H * .823, 76, {high: 76, foot: false});
  kit.node.classList.toggle('p-low', !wide);
  let frozen = false, aim = 0, next = 0;
  kit.loop((dt, time) => {
    if (frozen) return;
    // Now and then they all jump together: first everybody ducks, then they fly. That is the moment.
    const beat = time * 1.7 % (Math.PI * 2), together = Math.max(0, Math.sin(beat)) ** 5, duck = kit.calm ? 0 : Math.max(0, 1 - Math.abs(beat - .42) / .4), solo = beat < 2.4 ? .15 : 1;
    for (const one of actors) {
      const alone = Math.max(0, Math.sin(time * one.pace + one.phase)) ** 2 * .34 * solo; one.up = kit.calm ? .4 : Math.max(alone, together * (1.12 + Math.sin(one.phase) * .24)); one.turn = Math.sin(time * 1.9 + one.phase) * 8 * Math.min(1, one.up); const flat = kit.calm ? 1 : (one.up < .06 ? 1 - (.06 - one.up) * .9 : 1 + Math.min(.05, one.up * .06)) - duck * .15;
      one.node.style.transform = `translateY(${n(-one.up * one.w * .56 * scale)}px) rotate(${n(one.turn)}deg) scale(${(2 - flat).toFixed(3)}, ${flat.toFixed(3)})`;
    }
    lens.classList.toggle('now', actors.every(({up}) => up > .36));
    if (time > next) { next = time + 1.1; aim = (aim + 5) % actors.length; } const {x, y, w, up} = actors[aim]; focus.setAttribute('transform', `translate(${n(x)} ${n(y - w * .95 - up * w * .56)}) scale(${n(w / 64 * 10) / 10})`);
  });
  snap.onclick = () => {
    if (frozen) { frozen = false; room.classList.remove('shot'); kit.node.classList.remove('shot'); return; }
    frozen = true;
    const high = actors.filter(({up}) => up > .36).length, light = el('i', 'n-photo'); kit.play('cabinet'); kit.node.append(light); kit.after(900, () => light.remove());
    for (const {node, r} of actors) if (r < 3) mood(node.head, 'glad', 60000);
    // In parts of the photo, so the poster can draw it again.
    kit.write({photo: {w: n(box.w), h: n(box.h), cats: actors.map(({file, pose, x, y, w, up, turn, r}) => [file, pose, n(x - box.x), n(y - box.y), n(w), +up.toFixed(2), n(turn), r]), feet: feet.map(value => n(value - box.y))}});
    room.classList.add('shot'); kit.node.classList.add('shot'); kit.exit(() => ({x: innerWidth * (wide ? .5 : .2), y: innerHeight * (wide ? .24 : .44), width: innerWidth * (wide ? .3 : .6), height: innerHeight * (wide ? .5 : .24)}));
    const words = high === actors.length ? 'Iedereen in de lucht. Perfect!' : high === 0 ? 'Allemaal keurig op de grond.' : high + ' van de ' + actors.length + ' in de lucht.', more = words + ' Tik nog eens voor een nieuwe foto.';
    if (kit.node.classList.contains('ready')) kit.say(all.length === 1 ? 'kat' : 'katten', more);
    else kit.after(380, () => kit.done({foil: say(all.length), tint: 'roze', big: all.length === 1 ? 'kat' : 'katten', small: more, party: ['#ffd05a', '#ff9fc0', '#fff', '#c9b0ff']}));
  };
}};

// ---------- Scratch ----------
const gems = {gewoon: ['#c4d3e4', '#8ba3bd'], ongewoon: ['#8fe0ab', '#3f9f68'], zeldzaam: ['#8cc6ff', '#2f74d0'], episch: ['#cda4ff', '#7a3fd0'], legendarisch: ['#ffe08a', '#ef9a1a'], reis: ['#86e6d6', '#17998c']};
const metals = [['#fff6cf', '#f5bd36', '#ffe795', '#c98416'], ['#ffffff', '#b4bfd6', '#eef2fb', '#7f8cab'], ['#ffe3cc', '#d48a56', '#f8c8a0', '#94532a']];
const top = {id: 'top', on: '#fff', title: 'Jouw drie zeldzaamste katten', text: '', act: 'Kras ze open', when: f => f.cats.length >= 3, leave: ['iris', '#ffe08a', '#f5bd36'], soon: () => ['TOP 3', 'goud'], play(kit) {
  const {W, H, wide, zone, scale} = kit.view, best = [...kit.f.cats].sort((a, b) => rare(b) - rare(a) || b.id.localeCompare(a.id)).slice(0, 3), cx = wide ? zone.x + zone.w * .5 : W * .5, floor = wide ? H * .96 : H * .85, k = wide ? .78 : Math.min(1.08, W / 390);
  const blocks = [[0, 146, 132, 244], [128, 114, 106, 196], [-128, 114, 84, 196]].map(([dx, w, h, card]) => ({x: cx + dx * k * (wide ? 1.1 : 1), w: w * k * (wide ? 1.1 : 1), h: h * k * (wide ? .84 : 1), card: card * k * (wide ? .8 : 1)})), sun = floor - blocks[0].h - blocks[0].card * .5;
  const box = ({x, w, h}, i) => { const [light, side, , dark] = metals[i], y = floor - h; return `<path d="M${n(x - w / 2)} ${n(y)}l9-12h${n(w - 18)}l9 12Z" fill="${light}"/><path d="M${n(x - w / 2)} ${n(y)}h${n(w)}V${n(floor)}h${n(-w)}Z" fill="${side}"/><path d="M${n(x + w * .2)} ${n(y)}h${n(w * .3)}V${n(floor)}h${n(-w * .3)}Z" fill="${dark}" opacity=".28"/><path d="M${n(x - w / 2)} ${n(y)}h${n(w)}v5h${n(-w)}Z" fill="#fff" opacity=".6"/>`; };
  const arch = (r, count) => each(count, i => { const a = Math.PI + (i + .5) / count * Math.PI; return `<circle class="yr-bulb" style="animation-delay:${(-(i % 3) * .73).toFixed(2)}s" cx="${n(cx + Math.cos(a) * r)}" cy="${n(sun + Math.sin(a) * r)}" r="5" fill="#fff3b8"/>`; }), ring = blocks[0].w * .5 + 26;
  const svg = kit.draw(`<defs>${orb('xSky', [[0, '#ff6fa8'], [.38, '#d12f7e'], [.75, '#7a1660'], [1, '#3f0c46']], `gradientUnits="userSpaceOnUse" cx="${n(cx)}" cy="${n(sun)}" r="${n(Math.max(W, H) * .66)}"`)}${glow('xGlow', '#fff0b8', .9)}${fade('xFloor', [[0, '#a81f6c'], [1, '#4a0f4e']])}${fade('xArch', [[0, '#ffe795'], [.5, '#f5bd36'], [1, '#a8660f']], 'x2="1" y2="1"')}</defs>
    <path d="M0 0h${W}v${H}H0Z" fill="url(#xSky)"/><g class="r-rays" style="transform-origin:${n(cx)}px ${n(sun)}px"><path d="${rays(cx, sun, H, 20)}" fill="#ffb3cf" opacity=".2"/></g><circle cx="${n(cx)}" cy="${n(sun)}" r="${n(ring * 2.500)}" fill="url(#xGlow)" opacity=".8"/>
    ${each(22, i => sparkle((i * 97 + 31) % W, (i * 61 + 17) % (floor - 90), 4 + i % 4 * 2, '#ffe7b0', `style="animation-delay:${(-i * .37).toFixed(2)}s" opacity=".8"`))}
    <path d="M${n(cx - ring - 11)} ${n(floor)}V${n(sun)}a${n(ring + 11)} ${n(ring + 11)} 0 0 1 ${n(ring * 2 + 22)} 0V${n(floor)}h-22V${n(sun)}a${n(ring - 11)} ${n(ring - 11)} 0 0 0 ${n(-ring * 2 + 22)} 0V${n(floor)}Z" fill="url(#xArch)"/>${arch(ring, wide ? 13 : 15)}${each((floor - sun) / 22, i => [-1, 1].map(side => `<circle class="yr-bulb" style="animation-delay:${(-(i % 3) * .73).toFixed(2)}s" cx="${n(cx + side * ring)}" cy="${n(sun + 14 + i * 22)}" r="5" fill="#fff3b8"/>`).join(''))}
    <path d="M0 ${n(floor - 8)}h${W}V${H}H0Z" fill="url(#xFloor)"/><ellipse cx="${n(cx)}" cy="${n(floor)}" rx="${n(W * .52)}" ry="15" fill="#2a0630" opacity=".4"/>${[2, 1, 0].map(i => box(blocks[i], i)).join('')}`);
  let left = 3;
  const gone = hint(kit, 'side', blocks[1].x - 10, floor - blocks[1].h - blocks[1].card * .5);
  [2, 1, 0].forEach(place => {
    const one = best[place], {x, w, h, card: tall} = blocks[place], {key, label} = rarityOf(one.id), [light, deep] = gems[key] || gems.zeldzaam, card = el('div', 'x-card x-' + (place + 1)), foil = el('canvas', 'x-foil'), actor = wholeCat(one.file, {pose: place ? 'sit' : 'cheer'}), y = floor - h - 5;
    card.innerHTML = `<svg viewBox="0 0 100 ${n(tall / w * 100)}" preserveAspectRatio="none" aria-hidden="true"><defs>${orb('xIn' + place, [[0, '#fff'], [.34, light], [1, deep]], 'cx=".5" cy=".55" r=".75"')}</defs><path d="M0 0h100v${n(tall / w * 100)}H0Z" fill="url(#xIn${place})"/><path d="${rays(50, tall / w * 62, 190, 14)}" fill="#fff" opacity=".28"/></svg>`;
    card.append(actor, foil); kit.put(card, x, y, w - 10, {high: tall}); card.querySelector('svg').style.borderRadius = '14px';
    const sign = el('div', 'x-sign'), number = kit.balloons(String(place + 1), {high: (place ? 27 : 44) * k * scale, tint: ['goud', 'zilver', 'koper'][place]}), name = el('b', '', one.name), pill = el('em', '', label); pill.style.background = blend(deep, '#2a0a3a', .3); card.append(pill); sign.append(number, name); kit.put(sign, x, floor - 2, w - 6, {high: h - 6});
    const seen = new Set(); let ctx, cw = 0, ch = 0, last = null, open = false, sound = 0;
    kit.after(30, () => {
      cw = foil.clientWidth; ch = foil.clientHeight; const sharp = Math.min(2, devicePixelRatio || 1), [a, b, c, d] = metals[place]; foil.width = cw * sharp; foil.height = ch * sharp; ctx = foil.getContext('2d'); ctx.scale(sharp, sharp);
      const shine = ctx.createLinearGradient(0, 0, cw, ch); [a, b, c, b, a].forEach((color, i) => shine.addColorStop(i / 4, color)); ctx.fillStyle = shine; ctx.beginPath(); ctx.roundRect(0, 0, cw, ch, 14); ctx.fill();
      // The fine lines of a real ticket.
      ctx.save(); ctx.beginPath(); ctx.roundRect(0, 0, cw, ch, 14); ctx.clip(); ctx.lineWidth = 1; for (let i = 0; i < 26; i++) { ctx.strokeStyle = i % 2 ? 'rgba(255,255,255,.55)' : 'rgba(120,70,10,.2)'; ctx.beginPath(); for (let t = 0; t <= 64; t++) { const angle = t / 64 * Math.PI * 2, far = cw * (.12 + i * .034) * (1 + .1 * Math.sin(angle * 8 + i * .5)); ctx.lineTo(cw / 2 + Math.cos(angle) * far, ch * .47 + Math.sin(angle) * far); } ctx.closePath(); ctx.stroke(); } ctx.restore();
      ctx.strokeStyle = d; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(6, 6, cw - 12, ch - 12, 9); ctx.stroke(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.roundRect(10.500, 10.500, cw - 21, ch - 21, 6); ctx.stroke(); ctx.setLineDash([]);
      // A paw, and a question mark in it.
      ctx.save(); ctx.translate(cw / 2, ch * .47); const s = cw / 100; ctx.scale(s, s); ctx.fillStyle = d; ctx.beginPath(); ctx.ellipse(0, 10, 25, 21, 0, 0, 7); for (const [px, py, r] of [[-27, -11, 9], [-10, -23, 10], [10, -23, 10], [27, -11, 9]]) { ctx.moveTo(px + r, py); ctx.ellipse(px, py, r, r * 1.250, 0, 0, 7); } ctx.fill(); ctx.fillStyle = a; ctx.font = '900 33px Gabarito, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('?', 0, 12); ctx.restore();
      ctx.fillStyle = d; for (const [px, py] of [[.17, .1], [.83, .1], [.17, .9], [.83, .9]]) { ctx.save(); ctx.translate(cw * px, ch * py); ctx.beginPath(); for (let i = 0; i < 10; i++) { const angle = i * Math.PI / 5 - Math.PI / 2, far = i % 2 ? 3 : 7; ctx.lineTo(Math.cos(angle) * far, Math.sin(angle) * far); } ctx.fill(); ctx.restore(); }
      ctx.globalCompositeOperation = 'destination-out'; ctx.lineCap = ctx.lineJoin = 'round'; ctx.lineWidth = Math.max(30, cw * .3);
    });
    const scratch = event => {
      if (open || !ctx) return; gone();
      const r = foil.getBoundingClientRect(), px = (event.clientX - r.left) / r.width * cw, py = (event.clientY - r.top) / r.height * ch; ctx.beginPath(); ctx.moveTo(...(last || [px - .1, py])); ctx.lineTo(px, py); ctx.stroke();
      const steps = last ? Math.ceil(Math.hypot(px - last[0], py - last[1]) / 8) : 1; for (let i = 1; i <= steps; i++) { const ax = last ? last[0] + (px - last[0]) * i / steps : px, ay = last ? last[1] + (py - last[1]) * i / steps : py; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const gx = Math.floor(ax / cw * 7 + a * .8), gy = Math.floor(ay / ch * 10 + b * .8); if (gx >= 0 && gx < 7 && gy >= 0 && gy < 10) seen.add(gx + ',' + gy); } }
      last = [px, py]; if (performance.now() - sound > 80) { sound = performance.now(); kit.play('scrub', {vol: .34, long: .13, pitch: Math.random() * 5}); kit.burst('crumb', event.clientX, event.clientY, 3, {color: metals[place].slice(0, 3), speed: 110, up: 40, g: 520, size: .55, life: .8}); }
      if (seen.size < 42) return;
      open = true; foil.classList.add('gone'); card.classList.add('open'); sign.classList.add('open'); left--; kit.pop(card, 'star', place ? 16 : 34, ['#ffe08a', '#fff', light], {speed: 330}); kit.ding(5 + (2 - place) * 3, .3); kit.hit('harp', 60 + (2 - place) * 5, {vol: .22}); mood(actor.head, 'glad', 6000); hop(actor.head, 14);
      if (!left) kit.after(520, () => { kit.exit(() => kit.middle(cards[0])); kit.done({foil: 'TOP 3', big: best[0].name, small: 'Dat is je zeldzaamste kat.', party: ['#ffe08a', '#fff', '#ff9fc4']}); });
    };
    drag(card, {down(event) { last = null; scratch(event); }, move: scratch}); cards[place] = card;
    // Without a finger: a key scratches it all at once.
    card.tabIndex = 0; card.setAttribute('role', 'button'); card.setAttribute('aria-label', 'Kraslot ' + (place + 1)); card.onkeydown = event => { if (event.key !== 'Enter' && event.key !== ' ') return; event.preventDefault(); for (let i = 0; i < 70; i++) seen.add(i % 7 + ',' + Math.floor(i / 7)); const r = foil.getBoundingClientRect(); scratch({clientX: r.left + 5, clientY: r.top + 5}); };
  });
}};
const cards = [];

// ---------- Stir ----------
const channels = hex => [1, 3, 5].map(at => parseInt(hex.slice(at, at + 2), 16));
const kleur = {id: 'kleur', on: '#fff', title: 'De kleur van jouw jaar', text: 'Alle vachten van je katten in één pan.', act: 'Roer er flink doorheen', when: f => f.cats.length >= 2, leave: ['paint', 'aura'], soon: f => ['2026', f.aura.color], play(kit) {
  const {W, H, wide, zone, scale} = kit.view, {color, name} = kit.f.aura, cx = wide ? zone.x + zone.w * .5 : W * .5, r = wide ? Math.min(140, zone.w * .31) : Math.min(152, W * .39), cy = wide ? H * .56 : H * .6, flat = .56, deep = r * .74, table = wide ? H * .8 : H * .775, roll = dice(88);
  const tints = []; for (const one of [...kit.f.cats].sort((a, b) => a.id.localeCompare(b.id))) if (!tints.some(({fur}) => fur === one.fur) && tints.length < 9) tints.push(one);
  const tube = (x, y, fill, turn) => `<g transform="translate(${n(x)} ${n(y)}) rotate(${turn})"><path d="M-13-34H13L10 22H-10Z" fill="#f4f1fb"/><path d="M-12.500-18H12.500L11 8H-11Z" fill="${fill}"/><path d="M-14-38h28v6h-28Z" fill="#c9c3dc"/><path d="M-6 22H6v10H-6Z" fill="#6b5a86"/></g>`, brush = (x, y, fill, turn, s = 1) => `<g transform="translate(${n(x)} ${n(y)}) rotate(${turn}) scale(${s})"><path d="M-4 0-3-86H3L4 0Z" fill="#d9965a"/><path d="M-5 0H5V16H-5Z" fill="#c9c3dc"/><path d="M-6 16H6Q9 34 0 46-9 34-6 16Z" fill="${fill}"/></g>`;
  const svg = kit.draw(`<defs>${fade('mWall', [[0, '#2a2470'], [.45, '#5a45a8'], [.8, '#8f6bd0']])}${glow('mLamp', '#ffe9c0', .55)}${fade('mTable', [[0, '#e8a96e'], [1, '#a8643a']])}${fade('mPan', [[0, '#ffffff'], [.4, '#e9e4fa'], [1, '#9a8fc8']], 'x2="1" y2="0"')}${fade('mRim', [[0, '#5f7fe8'], [.5, '#3f58c0'], [1, '#2c3d92']], 'x2="1" y2="0"')}</defs>
    <path d="M0 0h${W}v${H}H0Z" fill="url(#mWall)"/><circle cx="${n(cx)}" cy="${n(cy - r * .4)}" r="${n(r * 2)}" fill="url(#mLamp)"/>${tints.map(({fur}, i) => splat((wide ? zone.x : 0) + ((i * 113 + 40) % (wide ? zone.w : W)), (wide ? 60 : H * .355) + (i * 67 % (wide ? 120 : 130)), .55 + (i * 5 % 4) * .17, fur, i + 3)).join('')}
    <g class="m-hang" style="transform-origin:${n(wide ? W - 60 : W * .9)}px 0">${brush(wide ? W - 60 : W * .92, wide ? 86 : H * .4, tints[1 % tints.length].fur, 4)}</g>
    <path d="M0 ${n(table)}h${W}V${H}H0Z" fill="url(#mTable)"/><path d="M0 ${n(table)}h${W}v7H0Z" fill="#ffcf9a"/><path d="M0 ${n(table + 44)}h${W}M0 ${n(table + 96)}h${W}" stroke="#8a4c2b" stroke-width="2" opacity=".35"/>${splat(cx - r * 1.02, table + (wide ? 40 : 58), .62, tints[2 % tints.length].fur, 5)}${splat(cx + r * .98, table + (wide ? 38 : 50), .5, tints[1 % tints.length].fur, 8)}${tube(cx - r * (wide ? 1.36 : .98), table + (wide ? 34 : 56), tints[2 % tints.length].fur, -62)}${tube(cx + r * (wide ? 1.4 : 1), table + (wide ? 34 : 60), tints[1 % tints.length].fur, 66)}
    <ellipse cx="${n(cx)}" cy="${n(cy + deep + r * .3)}" rx="${n(r * .96)}" ry="${n(r * .2)}" fill="#4a2018" opacity=".38"/>`);
  // Your cats look over the edge.
  const heads = [...kit.f.cats].sort((a, b) => (b.id === kit.f.mineId) - (a.id === kit.f.mineId) || rare(b) - rare(a)).slice(0, 5), spots = [0, -1, 1, -2, 2], fans = heads.map((one, i) => { const at = spots[i], node = cat(one.file, 'm-fan'); kit.put(node, cx + at * r * .43, cy - r * flat * (at === 0 ? 1.02 : Math.abs(at) === 1 ? .9 : .56) + 20, r * (at === 0 ? .56 : .5)); node.style.zIndex = 3 - Math.abs(at); return node; });
  const pan = el('div', 'yr-art m-pan'), grip = side => `<path d="M${n(cx + side * r * .96)} ${n(cy + deep * .34)}q${n(side * r * .3)} ${n(-r * .06)} ${n(side * r * .3)} ${n(r * .16)}t${n(-side * r * .33)} ${n(r * .14)}" fill="none" stroke="#2c3d92" stroke-width="${n(r * .1)}" stroke-linecap="round"/><path d="M${n(cx + side * r * .96)} ${n(cy + deep * .34)}q${n(side * r * .3)} ${n(-r * .06)} ${n(side * r * .3)} ${n(r * .16)}t${n(-side * r * .33)} ${n(r * .14)}" fill="none" stroke="#6f8df0" stroke-width="${n(r * .045)}" stroke-linecap="round"/>`;
  pan.innerHTML = `<svg viewBox="0 0 ${n(W)} ${n(H)}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${grip(-1)}${grip(1)}<path d="M${n(cx - r * 1.03)} ${n(cy)}C${n(cx - r * 1.03)} ${n(cy + deep * .9)} ${n(cx - r * .86)} ${n(cy + deep + r * .32)} ${n(cx)} ${n(cy + deep + r * .32)}S${n(cx + r * 1.03)} ${n(cy + deep * .9)} ${n(cx + r * 1.03)} ${n(cy)}Z" fill="url(#mPan)"/><path d="M${n(cx - r * .985)} ${n(cy + deep * .42)}Q${n(cx)} ${n(cy + deep * .42 + r * flat * 1.12)} ${n(cx + r * .985)} ${n(cy + deep * .42)}L${n(cx + r * .97)} ${n(cy + deep * .56)}Q${n(cx)} ${n(cy + deep * .56 + r * flat * 1.12)} ${n(cx - r * .97)} ${n(cy + deep * .56)}Z" fill="#5f7fe8" opacity=".75"/><path d="M${n(cx - r * .8)} ${n(cy + deep * .62)}Q${n(cx - r * .78)} ${n(cy + deep * .95)} ${n(cx - r * .54)} ${n(cy + deep + r * .1)}" stroke="#fff" stroke-width="${n(r * .06)}" stroke-linecap="round" fill="none" opacity=".85"/><path class="m-lip" d="M${n(cx - r * 1.03)} ${n(cy + 3)}A${n(r * 1.03)} ${n(r * flat * 1.05)} 0 0 0 ${n(cx + r * 1.03)} ${n(cy + 3)}" fill="none" stroke="${color}" stroke-width="${n(r * .15)}" stroke-linecap="round"/><g class="m-drips" fill="${color}">${each(9, i => { const a = Math.PI * (.12 + i * .095), x = cx + Math.cos(a) * r * 1.01, y = cy + Math.sin(a) * r * flat * 1.01, long = r * (.24 + (i * 7 % 5) * .11), w = r * (.055 + (i % 3) * .014); return `<path class="m-drip" style="transition-delay:${i * 60}ms" d="M${n(x - w)} ${n(y - 4)}V${n(y + long)}a${n(w)} ${n(w)} 0 0 0 ${n(w * 2)} 0V${n(y - 4)}Z"/><path class="m-drip" style="transition-delay:${i * 60}ms" d="M${n(x - w * .35)} ${n(y + 8)}V${n(y + long - 2)}" stroke="#fff" stroke-width="${n(w * .42)}" stroke-linecap="round" opacity=".45"/>`; })}</g><ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(r * 1.05)}" ry="${n(r * flat * 1.07)}" fill="url(#mRim)"/><path d="M${n(cx - r * 1.02)} ${n(cy - 4)}A${n(r * 1.03)} ${n(r * flat * 1.05)} 0 0 1 ${n(cx + r * .3)} ${n(cy - r * flat)}" fill="none" stroke="#c3d0ff" stroke-width="4" stroke-linecap="round" opacity=".8"/></svg>`; kit.node.append(pan);
  const N = 112, small = el('canvas'), paint = el('canvas', 'm-paint'); small.width = small.height = N; paint.width = paint.height = 420; const sctx = small.getContext('2d'), pctx = paint.getContext('2d'), image = sctx.createImageData(N, N); let now = new Float32Array(N * N * 3), then = new Float32Array(N * N * 3); const goal = channels(color), mid = (N - 1) / 2; for (let i = 0; i < N * N; i++) { now[i * 3] = 250; now[i * 3 + 1] = 246; now[i * 3 + 2] = 238; }
  kit.put(paint, cx, cy + 2, r * 1.93, {high: r * 1.93 * flat, foot: false});
  const spoon = el('div', 'm-spoon'); spoon.innerHTML = '<svg viewBox="0 0 60 210" aria-hidden="true"><path d="M25 190 40 12q2-9 11-7t6 11L37 192Z" fill="#a86434"/><path d="M27 188 41 14q2-6 7-5L34 190Z" fill="#e0a066"/><ellipse cx="31" cy="192" rx="17" ry="7" fill="#6a3a1c" opacity=".45"/></svg>'; kit.put(spoon, cx + r * .4, cy + 8, wide ? 50 : 62);
  // A splash of every cat's colour.
  const drops = [], pour = (one, i) => { const a = i * 2.4, far = i ? N * .3 * Math.sqrt((i + .3) / tints.length) * 1.2 : 0; drops.push({x: mid + Math.cos(a) * far, y: mid + Math.sin(a) * far, r: 0, most: N * (tints.length > 5 ? .2 : .27), color: channels(one.fur)}); kit.hit('bubble', 56 + i * 2, {vol: .2}); if (fans[i]) hop(fans[i], 9); };
  tints.forEach((one, i) => kit.after(500 + i * 170, () => pour(one, i))); kit.after(480, () => kit.play('pour', {vol: .5}));
  let swirl = 0, mixed = 0, last = null, over = false, sound = 0, sx = cx + r * .4, sy = cy + 8, push = [0, 0];
  const gone = hint(kit, 'round', cx, cy + r * .1);
  const place = event => { let [x, y] = kit.spot(event); let dx = (x - cx) / r, dy = (y - cy) / (r * flat); const far = Math.hypot(dx, dy); if (far > .78) { dx *= .78 / far; dy *= .78 / far; } return [dx, dy]; };
  drag(kit.node, {down(event) { last = place(event); }, move(event) {
    const [x, y] = place(event); if (!last) { last = [x, y]; return; }
    const dx = x - last[0], dy = y - last[1], turn = last[0] * dy - last[1] * dx; push = [push[0] * .5 + dx * .5, push[1] * .5 + dy * .5]; swirl = limit(swirl + turn * .5, -.17, .17); const way = Math.hypot(dx, dy); last = [x, y]; sx = cx + x * r; sy = cy + y * r * flat + 8;
    if (!over) { mixed = Math.min(1, mixed + way / 23); if (mixed > .05) gone(); }
    if (performance.now() - sound > 230 && way > .02) { sound = performance.now(); kit.hit('bubble', 52 + mixed * 24 + Math.random() * 4, {vol: .15}); }
  }});
  // The paint really flows: every spot looks where it comes from, a moment ago.
  function flow(dt) {
    const speed = dt * 60, bx = mid + (sx - cx) / r * mid, by = mid + (sy - 8 - cy) / (r * flat) * mid, pull = mixed > .5 ? (mixed - .5) * .05 * Math.min(1, Math.abs(swirl) * 14) : 0, px = push[0] * mid * 1.6, py = push[1] * mid * 1.6; swirl *= 1 - dt * .55; push = [push[0] * .8, push[1] * .8];
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const i = (y * N + x) * 3, dx = x - mid, dy = y - mid, far = (dx * dx + dy * dy) / (mid * mid); if (far > 1.060) continue;
      const w = swirl * (1.150 - far) * (.55 + far) * speed, near = Math.exp(-((x - bx) ** 2 + (y - by) ** 2) / 95); let ox = x + dy * w - px * near, oy = y - dx * w - py * near; ox = ox < 0 ? 0 : ox > N - 1.01 ? N - 1.01 : ox; oy = oy < 0 ? 0 : oy > N - 1.01 ? N - 1.01 : oy;
      const ix = ox | 0, iy = oy | 0, u = ox - ix, v = oy - iy, j = (iy * N + ix) * 3, a = (1 - u) * (1 - v), b = u * (1 - v), c = (1 - u) * v, d = u * v;
      for (let k = 0; k < 3; k++) { const value = now[j + k] * a + now[j + 3 + k] * b + now[j + N * 3 + k] * c + now[j + N * 3 + 3 + k] * d; then[i + k] = value + (goal[k] - value) * pull; }
    }
    [now, then] = [then, now];
    for (const drop of drops) if (drop.r < drop.most) { drop.r += dt * 60 * .9; const R = Math.min(drop.r, drop.most); for (let y = Math.max(0, Math.floor(drop.y - R)); y < Math.min(N, drop.y + R + 1); y++) for (let x = Math.max(0, Math.floor(drop.x - R)); x < Math.min(N, drop.x + R + 1); x++) { const far = Math.hypot(x - drop.x, y - drop.y), wave = R * (1 + .09 * Math.sin(Math.atan2(y - drop.y, x - drop.x) * 5 + drop.x)); if (far < wave) { const i = (y * N + x) * 3, soft = limit(wave - far); for (let k = 0; k < 3; k++) now[i + k] += (drop.color[k] - now[i + k]) * soft; } } }
    const data = image.data; for (let i = 0, j = 0; i < now.length; i += 3, j += 4) { data[j] = now[i]; data[j + 1] = now[i + 1]; data[j + 2] = now[i + 2]; data[j + 3] = 255; } sctx.putImageData(image, 0, 0);
    pctx.save(); pctx.beginPath(); pctx.arc(210, 210, 208, 0, 7); pctx.clip(); pctx.imageSmoothingEnabled = true; pctx.imageSmoothingQuality = 'high'; pctx.drawImage(small, 0, 0, 420, 420);
    const shade = pctx.createRadialGradient(210, 250, 120, 210, 210, 214); shade.addColorStop(0, 'rgba(40,10,60,0)'); shade.addColorStop(1, 'rgba(40,10,60,.36)'); pctx.fillStyle = shade; pctx.fillRect(0, 0, 420, 420);
    pctx.lineCap = 'round'; pctx.strokeStyle = 'rgba(255,255,255,.5)'; pctx.lineWidth = 13; pctx.beginPath(); pctx.arc(210, 210, 176, Math.PI * 1.08, Math.PI * 1.42); pctx.stroke(); pctx.lineWidth = 9; pctx.beginPath(); pctx.arc(210, 210, 176, Math.PI * 1.5, Math.PI * 1.545); pctx.stroke(); pctx.restore();
  }
  kit.loop((dt, time) => {
    flow(Math.max(.012, dt)); const {scale} = kit.view; spoon.style.left = sx * scale + 'px'; spoon.style.top = sy * scale + 'px'; spoon.style.rotate = n(limit((sx - cx) / r, -1, 1) * 9) + 'deg';
    if (Math.abs(swirl) > .03) fans.forEach((fan, i) => { fan.style.transform = `translateY(${n(Math.sin(time * 9 + i) * 3)}px) rotate(${n(Math.sin(time * 6 + i) * 3)}deg)`; });
    if (mixed < 1 || over) return;
    over = true; kit.node.classList.add('mixed'); kit.node.style.setProperty('--paint', color); kit.hit('harp', 60, {vol: .3}); [0, 2, 4, 7].forEach((step, i) => kit.after(i * 90, () => kit.ding(step + 3, .22)));
    for (const fan of fans) { mood(fan, 'glad', 6000); hop(fan, 16, Math.random() * 200); }
    svg.insertAdjacentHTML('beforeend', each(7, i => `<g class="m-splash" style="animation-delay:${i * 70}ms;transform-origin:${n(cx)}px ${n(cy)}px">${splat(cx + Math.cos(i * 2.4) * r * 1.2, cy - r * .98 + Math.sin(i * 2.4) * r * .3, .7 + (i % 3) * .34, color, i + 11)}</g>`));
    kit.burst('drop', cx * scale, (cy - r * .2) * scale, 26, {color: [color, blend(color, '#ffffff', .4)], speed: 420, up: 260, g: 760, size: 1.1});
    // A card with the colour on it, like in a paint shop.
    const card = el('div', 'm-card'), paper = el('i'); paper.style.background = color; card.append(paper, el('b', '', name), el('small', '', '2026')); kit.put(card, wide ? W - 74 : W * .81, wide ? H * .97 : H * .86, wide ? 92 : 104);
    kit.done({foil: '2026', tint: color, big: name, small: 'Dat is de kleur van jouw jaar.', party: [color, '#fff', blend(color, '#ffffff', .45)]});
  });
}};

export const pages = [zwaar, fouten, foto, top, kleur];
