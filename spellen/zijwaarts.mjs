// What you only see when the phone lies on its side: every game has a world of its own around it, and it joins in with what
// you do. Block Box: a harbour, where full lines are loaded on a ship. Cat Bus: a town your full buses drive through. Cat
// Mail: a van that takes your boxes away. The farm: things in the air. The story: the cats you found come and watch.
// A game only tells what happened (add, drive, fright); nothing here changes a score or a rule. Look and moves: zijwaarts.css.
import {cat} from '../taferelen.mjs';
import {dice, starry} from '../verhaal/verf.mjs';
import {hit} from '../sound.mjs';

const ink = '#3b2630', line = `stroke="${ink}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"`;
export const wide = matchMedia('(orientation: landscape) and (max-height: 560px)');
const still = matchMedia('(prefers-reduced-motion: reduce)');
const night = () => document.documentElement.dataset.theme === 'dark';
const n1 = value => +value.toFixed(1);
const many = (count, draw) => Array.from({length: count}, (_, i) => draw(i)).join('');
const sky = (...stops) => `<defs><linearGradient id="lucht" x2="0" y2="1">${stops.map(([at, color]) => `<stop offset="${at}" stop-color="${color}"/>`).join('')}</linearGradient></defs><path d="M-60-200H960V420H-60Z" fill="url(#lucht)"/>`;
const cloud = (x, y, size, time, late) => `<g class="drift" style="animation-duration:${time}s;animation-delay:${late}s"><path transform="translate(${x} ${y}) scale(${size})" d="M0 0q2-17 20-14 9-16 26-7 16-4 17 12 12 1 10 9Z" fill="#fff" opacity="${night() ? .16 : .92}"/></g>`;
const gull = (y, time, late, size = 1) => `<g class="cross" style="animation-duration:${time}s;animation-delay:${late}s"><g transform="translate(0 ${y}) scale(${size})"><path class="flap" d="M-11-5q7-5 11 2 4-7 11-2" fill="none" stroke="${night() ? '#cdd6f3' : '#5c5570'}" stroke-width="2.800" stroke-linecap="round"/></g></g>`;
const face = 'M9 32 8 12q0-4 4-2l14 10q6-2 12 0L52 10q4-2 4 2l-1 20q5 8 2 16-4 11-25 11T7 48q-3-8 2-16Z';
const headOf = (x, y, size, color) => `<g transform="translate(${n1(x - 32 * size)} ${n1(y - 34 * size)}) scale(${size})"><path d="${face}" fill="${color}" stroke="${ink}" stroke-width="${n1(2.2 / size)}" stroke-linejoin="round"/><path d="M17 39q4-5 8 0m14 0q4-5 8 0" fill="none" stroke="${ink}" stroke-width="3.500" stroke-linecap="round"/><path d="M29.500 44h5l-2.500 3Z" fill="#e8637c"/></g>`;
const balloon = (a, b, passenger) => `<g ${line}><path d="M-9 34-13 52H13L9 34" fill="none" stroke-width="1.800"/><path d="M0-34q34 0 34 32 0 20-25 37H-9Q-34 18-34-2-34-34 0-34Z" fill="${a}"/><path d="M0-34q17 6 17 32 0 20-8 37H-9q-8-17-8-37 0-26 17-32Z" fill="${b}"/><path d="M0-34q6 8 6 32 0 20-2 37h-8q-2-17-2-37 0-24 6-32Z" fill="${a}"/></g>${headOf(0, 50, .32, passenger)}<path d="M-13 52H13l-2 14h-22Z" fill="#b67e53" ${line}/>`;

// A place that fills the screen behind the game. draw() gives what is in it, on 900 × 400, held at the bottom left.
function world(name, draw, more = '') {
  let host = null;
  const make = () => {
    if (!wide.matches) return;
    host?.remove();
    host = document.createElement('div');
    host.className = 'side-world ' + name + more;
    host.setAttribute('aria-hidden', 'true');
    host.innerHTML = `<svg viewBox="0 0 900 400" preserveAspectRatio="xMinYMax slice">${draw()}</svg>`;
    document.body.prepend(host);
  };
  make();
  wide.addEventListener('change', make);
  return {
    get svg() { return wide.matches ? host?.firstElementChild : null; },
    pulse(what, time = 1200) { if (!host || still.matches) return; host.classList.remove(what); void host.offsetWidth; host.classList.add(what); setTimeout(() => host.classList.remove(what), time); }
  };
}
// Something that is loaded, leaves when it is full, and comes back empty.
function loader(place, slots, horn) {
  let full = 0, away = false, queue = [];
  const put = color => {
    const svg = place.svg;
    if (!svg) return;
    if (away) { queue.push(color); return; }
    const slot = svg.querySelector(`[data-slot="${full}"]`);
    if (!slot) return;
    slot.style.color = color;
    slot.classList.add('full');
    if (++full < slots) return;
    away = true;
    setTimeout(horn, 500);
    const carrier = svg.querySelector('.carrier');
    setTimeout(() => carrier.classList.add('leaves'), 700);
    setTimeout(() => {
      for (const node of svg.querySelectorAll('[data-slot]')) node.classList.remove('full');
      carrier.classList.replace('leaves', 'arrives');
      full = 0;
      setTimeout(() => { carrier.classList.remove('arrives'); away = false; const wait = queue; queue = []; wait.forEach(put); }, still.matches ? 0 : 1900);
    }, still.matches ? 800 : 3300);
  };
  wide.addEventListener('change', () => { full = 0; away = false; queue = []; });
  return {add(count, color) { for (let i = 0; i < count; i++) setTimeout(() => put(color), i * 170); }};
}

// ---------- Block Box: the harbour ----------
const wave = (y, color, late, time, high = 9) => `<path class="wave" style="animation-delay:${late}s;animation-duration:${time}s" d="M-120 ${y}${many(27, () => `q20-${high} 40 0`)}V420H-120Z" fill="${color}"/>`;
export function harbour() {
  const place = world('harbour', () => {
    const dark = night(), sea = dark ? ['#2c5b86', '#234c76', '#1b3d63'] : ['#6cc3dd', '#4bacd0', '#3492bd'];
    const box = i => { const x = 118 + i % 4 * 41, y = i < 4 ? 262 : 235; return `<g class="cargo" data-slot="${i}"><g class="cable"><path d="M${x + 19} ${y}V-60" stroke="${ink}" stroke-width="2.200"/><path d="M${x + 6} ${y}l13-12 13 12" fill="none" stroke="${ink}" stroke-width="2.200"/></g><rect x="${x}" y="${y}" width="39" height="26" rx="3.500" fill="currentColor" ${line}/><path d="M${x + 8} ${y + 5}v16m8-16v16m8-16v16m8-16v16" stroke="#000" stroke-opacity=".2" stroke-width="3"/><path d="M${x + 3} ${y + 4}h33" stroke="#fff" stroke-opacity=".5" stroke-width="2.500"/></g>`; };
    return `${dark ? sky([0, '#0f1740'], [.6, '#38488f'], [1, '#c07d9f']) + starry(70, 5, 6, 180, 900) : sky([0, '#5fb3e4'], [.6, '#bfe6f3'], [1, '#ffe9c9'])}
      <circle cx="196" cy="96" r="22" fill="#fff3c4"/><circle cx="196" cy="96" r="38" fill="#fff3c4" opacity=".22"/>${cloud(40, 90, 1.100, 80, -10)}${cloud(420, 60, 1.300, 110, -50)}${cloud(700, 120, .9, 95, -70)}
      <path d="M-60 306q70-44 130-14 30-34 80-6 40-24 90 20Zm600 0q60-50 130-22 40-32 90-2 60-22 200 24Z" fill="${dark ? '#3d5a86' : '#93cbb0'}"/>
      <g transform="translate(222 -12)"><g class="beacon"><path d="m38 176-160-46v92Zm8 0 210-52v104Z" fill="#fff3b8" opacity="${dark ? .3 : .0}"/></g><g ${line}><path d="m27 292 6-104h18l6 104Z" fill="#fff6ea"/><path d="m30.500 236 1.500-24h20l1.500 24Zm-3 44 1.600-24h26l1.600 24Z" fill="#e0475b"/><path d="M29 188h26v-7H29Zm4-7v-16h18v16Z" fill="#ffd96b"/><path d="m30 165 12-13 12 13Z" fill="#8f2f45"/></g></g>
      ${gull(70, 26, -4)}${gull(96, 31, -15, .8)}${gull(46, 37, -25, .7)}
      ${wave(302, sea[0], 0, 7)}<g class="dock"><g class="jumper"><path d="M0 0q-6-26 18-38 18-8 34 4 12 2 18-4 2 12-8 18-4 18-24 22-20 2-38-2Z" fill="${dark ? '#7f9bd0' : '#5d86c4'}" ${line}/><path d="M12-6q14 6 36-4-6 10-20 11Z" fill="#fff" opacity=".8"/><circle cx="24" cy="-22" r="2.600" fill="${ink}"/></g>
      <g class="carrier"><g class="rides"><g class="chimney" fill="#fff">${many(4, i => `<circle cx="96" cy="196" r="8" style="animation-delay:${-i * .8}s"/>`)}</g><g ${line}><path d="M88 206h16v30H88Z" fill="#e0475b"/><path d="M88 214h16v6H88Z" fill="#fff"/><path d="M70 236h44v54H70Z" fill="#fff6ea"/><rect x="76" y="243" width="32" height="22" rx="4" fill="#bfe6f3"/><path d="M66 236h52" stroke-width="5"/></g>
        <g class="skipper">${headOf(92, 254, .42, '#f2b76b')}<path d="M79 243q13-9 26 0v4H79Z" fill="#fff" ${line}/><path d="M81 247h22" stroke="#2f5f9c" stroke-width="3.500"/></g>
        ${many(8, box)}<g ${line}><path d="M54 288h246q-4 34-26 44H92q-28-8-38-44Z" fill="${dark ? '#b03a4c' : '#d9495a'}"/><path d="M57 298h240" stroke="#fff3d6" stroke-width="5"/><circle cx="82" cy="312" r="5" fill="#fff6ea"/><circle cx="280" cy="280" r="0"/></g><path d="M300 288V252" ${line}/><path class="flag" d="M300 252q12-5 22 1t20-1v14q-10 6-20 1t-22-1Z" fill="#ffd34f" ${line}/></g></g></g>
      ${wave(326, sea[1], -2, 5.500)}${wave(352, sea[2], -4, 4.500, 11)}<g fill="#fff" opacity=".55">${many(14, i => `<path class="glint" style="animation-delay:${-i * .6}s" d="M${20 + i * 66} ${372 + i % 3 * 9}h${14 + i % 4 * 5}v2.500h-${14 + i % 4 * 5}Z"/>`)}</g>`;
  });
  const ship = loader(place, 8, () => { hit('reed', 43, {vol: .16, long: .9}); hit('reed', 50, {vol: .1, long: .9}); });
  return {add(lines, color) { ship.add(lines, color); if (lines > 1) place.pulse('jumps', 2300); }, fright: () => place.pulse('fright', 900)};
}

// ---------- Cat Bus: the town ----------
const busSide = (color, cats) => `<g ${line}><path d="M4-44q0-9 9-9h108q13 0 17 13l5 17v17H4Z" fill="${color}"/><path d="M118-46h3q9 0 12 10l3 11h-18Z" fill="#dff3f7"/>${many(4, i => `<rect x="${12 + i * 26}" y="-46" width="22" height="19" rx="4" fill="#fff3c9"/>`)}</g>${many(4, i => `<g class="waves" style="animation-delay:${-i * .17}s">${headOf(23 + i * 26, -33, .34, cats)}</g>`)}<path d="M4-22h138" stroke="#fff" stroke-width="4" opacity=".7"/>${[30, 112].map(x => `<g class="rolls" style="transform-origin:${x}px -6px"><circle cx="${x}" cy="-6" r="10" fill="#3b3548" ${line}/><path d="M${x - 5}-6h10m-5-5v10" stroke="#cfd3de" stroke-width="2.600"/></g>`).join('')}`;
export function town() {
  const place = world('town', () => {
    const dark = night(), roll = dice(17), glass = dark ? '#ffd97a' : '#fff6d8';
    const houses = (y, low, high, color, seed) => { const r = dice(seed); let all = ''; for (let x = -40; x < 920;) { const w = 34 + r() * 34, h = low + r() * (high - low), top = y - h; all += `<path d="M${n1(x)} 360V${n1(top)}${r() < .3 ? `l${n1(w / 2)}-${n1(10 + r() * 12)} ${n1(w / 2)} ${n1(10)}` : `h${n1(w)}`}V360Z" fill="${color}"/>`; for (let wy = top + 14; wy < 330; wy += 17) for (let wx = x + 7; wx < x + w - 9; wx += 12) if (r() < (dark ? .5 : .75)) all += `<rect ${r() < .1 ? `class="blinks" style="animation-delay:${-n1(r() * 9)}s"` : ''} x="${n1(wx)}" y="${n1(wy)}" width="6" height="8" rx="1.500" fill="${glass}" opacity="${dark ? .8 : .55}"/>`; x += w + 3; } return all; };
    const car = (color, y, time, late, back) => `<g class="cross${back ? ' back' : ''}" style="animation-duration:${time}s;animation-delay:${late}s"><g transform="translate(0 ${y})${back ? ' scale(-1 1)' : ''}"><g ${line}><path d="M-32-6v-11q0-5 6-5h7l9-12h20l12 12q12 1 12 9v7Z" fill="${color}"/><path d="M-14-22-7-31H1v9Zm20 0v-9h4l9 9Z" fill="#dff3f7"/></g>${headOf(-2, -24, .22, '#f7d9b0')}<circle cx="-18" cy="-6" r="7" fill="#3b3548" ${line}/><circle cx="20" cy="-6" r="7" fill="#3b3548" ${line}/></g></g>`;
    return `${dark ? sky([0, '#10143a'], [.6, '#3b3f86'], [1, '#d77f93']) + starry(80, 9, 6, 170, 900) : sky([0, '#69b7e8'], [.6, '#cdeaf4'], [1, '#ffe6c4'])}<circle cx="330" cy="84" r="22" fill="#fff3c4"/><circle cx="330" cy="84" r="40" fill="#fff3c4" opacity=".22"/>
      ${cloud(80, 96, 1.200, 90, -20)}${cloud(500, 70, 1, 120, -66)}${gull(110, 33, -9, .8)}${gull(78, 28, -21)}
      <g class="floats" style="--x:0"><g transform="translate(700 120) scale(.9)">${balloon('#ff8fb4', '#fff6ea', '#b9c4ff')}</g></g><g class="floats late"><g transform="translate(120 190) scale(.62)">${balloon('#7fd8c4', '#fff6ea', '#ffc98a')}</g></g>
      ${houses(348, 90, 210, dark ? '#343a78' : '#b7cbe6', 5)}${houses(352, 46, 120, dark ? '#262c60' : '#8fa9d3', 12)}
      ${many(12, i => { const x = 30 + i * 78 + roll() * 20; return `<path d="M${n1(x - 2)} 352v-20h5v20Z" fill="#6b4a42"/><circle cx="${n1(x)}" cy="322" r="15" fill="${dark ? '#2f6a62' : '#6fb67c'}"/><circle cx="${n1(x + 9)}" cy="329" r="10" fill="${dark ? '#2f6a62' : '#6fb67c'}"/>`; })}
      <path d="M-60 350H960v8H-60Z" fill="${dark ? '#7a7596' : '#e9e2d6'}"/><path d="M-60 358H960v62H-60Z" fill="${dark ? '#2b2a48' : '#7d8296'}"/><path d="M-60 383H960" stroke="#fff" stroke-width="3" stroke-dasharray="20 16" opacity=".6"/>
      <g class="pigeons">${many(6, i => `<g style="--i:${i};animation-delay:${i * .05}s"><path transform="translate(${150 + i * 34 + i % 2 * 9} 351)" d="M-7 0q-2-9 5-9 2-5 6-3l4 2-4 2q1 8-6 8Z" fill="#a9a6c4" stroke="${ink}" stroke-width="1.600"/></g>`)}</g>
      ${car('#ffd34f', 379, 19, -3, true)}${car('#7fd8c4', 379, 27, -17, true)}<g class="drives"></g>`;
  });
  function drive(color, late = 0, y = 397) {
    const lane = place.svg?.querySelector('.drives');
    if (!lane || still.matches) return;
    const bus = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    bus.setAttribute('class', 'drive');
    bus.style.animationDelay = late + 's';
    bus.innerHTML = `<g transform="translate(0 ${y})">${busSide(color, color)}</g>`;
    lane.append(bus);
    bus.addEventListener('animationend', event => { if (event.target === bus) bus.remove(); });
  }
  return {drive, fright: () => place.pulse('fright', 1800), parade: colors => colors.forEach((color, i) => drive(color, i * .75))};
}

// ---------- Cat Mail: the van that waits for your boxes ----------
export function mailVan() {
  const place = world('mail', () => {
    const parcel = i => { const x = 158 + i % 4 * 33, y = i < 4 ? 298 : 270; return `<g class="cargo" data-slot="${i}"><rect x="${x}" y="${y}" width="31" height="26" rx="4" fill="currentColor" ${line}/><path d="M${x + 15.500} ${y + 1}v24M${x + 1} ${y + 11}h29" stroke="#fff" stroke-width="3.500" opacity=".75"/></g>`; };
    return `${gull(60, 29, -8, .9)}${gull(92, 36, -22, .7)}<g class="cross plane" style="animation-duration:31s;animation-delay:-6s"><g transform="translate(0 84)"><path d="M-150-8q14-6 28 0t28 0 28 0v18q-14 6-28 0t-28 0-28 0Z" fill="#fff6ea" ${line}/><path d="M-66 1h20" ${line}/><path d="M-138 1h60" stroke="#e0475b" stroke-width="4" stroke-dasharray="10 6"/><g ${line}><path d="M-46-2-58-18h10l10 11h42q16 0 16 11 0 9-16 9h-30q-18 0-20-15Z" fill="#e0475b"/><path d="M-26-14h34v5h-34Zm0 26h34v5h-34Z" fill="#ffd34f"/></g>${headOf(-4, -10, .24, '#c9a2ee')}<g class="prop"><path d="M22-12q5 8 0 16-5-8 0-16Zm0 16q5 8 0 16-5-8 0-16Z" fill="#6b4a42"/></g></g></g>
      <path d="M-60 336H960v84H-60Z" fill="#6cb074"/><path d="M-60 342H960v34H-60Z" fill="#7d8296"/><path d="M-60 359H960" stroke="#fff" stroke-width="3" stroke-dasharray="20 16" opacity=".6"/>
      <g class="carrier"><g class="rides"><g ${line}><path d="M150 262h146v76H150Z" fill="#fff6ea"/><path d="M143 254h160v11H143Z" fill="#b83246"/><path d="M150 262v76H76v-30l16-38h58Z" fill="#e0475b"/><path d="M97 277h34v27H86Z" fill="#dff3f7"/><path d="M76 326h224v13H76Z" fill="#b83246"/></g>${headOf(112, 292, .42, '#f7d9b0')}<path d="M99 281q13-10 27 0v4H99Z" fill="#2f5f9c" ${line}/><path d="M80 316h8" stroke="#ffe08a" stroke-width="7" stroke-linecap="round"/>${many(8, parcel)}
        ${[112, 262].map(x => `<g class="rolls" style="transform-origin:${x}px 342px"><circle cx="${x}" cy="342" r="16" fill="#3b3548" ${line}/><path d="M${x - 8} 342h16m-8-8v16" stroke="#cfd3de" stroke-width="3.500"/></g>`).join('')}</g></g>`;
  });
  const van = loader(place, 8, () => { hit('reed', 62, {vol: .14, long: .16}); hit('reed', 62, {vol: .14, at: .22, long: .3}); });
  return {add(color) { van.add(1, color); }};
}

// ---------- The farm: what goes through the air ----------
export function farmAir() {
  world('farm-air', () => `<g class="shadows" fill="#1d2a4a">${many(3, i => `<ellipse class="cross" style="animation-duration:${46 + i * 9}s;animation-delay:${-i * 17}s" cx="0" cy="${150 + i * 90}" rx="120" ry="34"/>`)}</g>
    <g class="cross" style="animation-duration:74s;animation-delay:-20s"><g class="bobs"><g transform="translate(0 150)">${balloon('#ffb13d', '#fff6ea', '#9ab8ff')}</g></g></g>
    <g class="cross back" style="animation-duration:105s;animation-delay:-70s"><g class="bobs"><g transform="translate(0 210) scale(.72)">${balloon('#8a7bd8', '#ffd6e4', '#f2b76b')}</g></g></g>
    <g class="cross" style="animation-duration:24s;animation-delay:-9s">${[[0, 0], [-26, -13], [-26, 13], [-52, -26], [-52, 26]].map(([x, y], i) => `<g transform="translate(${x} ${120 + y})"><path class="flap" style="animation-delay:${-i * .13}s" d="M-11-5q7-5 11 2 4-7 11-2" fill="none" stroke="${ink}" stroke-width="3" stroke-linecap="round"/></g>`).join('')}</g>`, ' in-front');
}

// ---------- The story: whoever you found comes and watches ----------
// strip: the little heads under the board. A head gets the class placed as soon as its colour has its cat.
export function watchers(strip, off) {
  const row = document.createElement('div');
  row.className = 'watchers';
  row.setAttribute('aria-hidden', 'true');
  document.getElementById('game').append(row);
  let planned = 0;
  function look() {
    planned = 0;
    row.hidden = !wide.matches || off();
    if (row.hidden) return;
    const heads = [...strip.children], colors = heads.map(head => getComputedStyle(head).getPropertyValue('--tile').trim() || getComputedStyle(head).getPropertyValue('--fill').trim() || '#ccc'), key = colors.join();
    if (row.dataset.key !== key) {
      row.dataset.key = key;
      row.innerHTML = colors.map((color, i) => `<svg viewBox="-34 -82 68 84" style="--i:${i}">${cat(color, i, i < colors.length / 2 ? 1 : -1)}</svg>`).join('');
      void row.offsetWidth;
    }
    heads.forEach((head, i) => row.children[i].classList.toggle('here', head.classList.contains('placed')));
    row.classList.toggle('party', heads.length > 0 && heads.every(head => head.classList.contains('placed')));
  }
  const plan = () => { planned ||= requestAnimationFrame(look); };
  new MutationObserver(plan).observe(strip, {childList: true, subtree: true, attributes: true, attributeFilter: ['class']});
  wide.addEventListener('change', plan);
  plan();
}
