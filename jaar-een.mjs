// "Jouw 2026", the first six scenes: the watch, the balloons, the canal, the tower, the little planet and the race.
// How a page works stands in jaar.mjs, what it is drawn with in jaar-kit.mjs.
import {clockText, heightOf} from './jaar.mjs';
import {hop, mood, shake} from './cat-life.mjs';
import {wholeCat} from './jaar-lijf.mjs';
import {cat, cloud, comma, dice, drag, each, el, fade, glow, grass, hint, limit, moon, n, orb, party, rays, say, smooth, sparkle, stars} from './jaar-kit.mjs';

const gear = (x, y, r, teeth, fill, ink, hole = .3) => {
  const deep = r * .17, step = Math.PI * 2 / teeth;
  let d = '';
  for (let i = 0; i < teeth; i++) for (const [a, far] of [[0, r - deep], [.22, r], [.5, r], [.72, r - deep]]) d += (d ? 'L' : 'M') + n(Math.cos((i + a) * step) * far) + ' ' + n(Math.sin((i + a) * step) * far);
  const spokes = each(5, i => { const a = i / 5 * Math.PI * 2, b = a + .92, inner = r * (hole + .1), outer = r * .7; return `M${n(Math.cos(a) * inner)} ${n(Math.sin(a) * inner)}L${n(Math.cos(a) * outer)} ${n(Math.sin(a) * outer)}A${n(outer)} ${n(outer)} 0 0 1 ${n(Math.cos(b) * outer)} ${n(Math.sin(b) * outer)}L${n(Math.cos(b) * inner)} ${n(Math.sin(b) * inner)}Z`; });
  return `<g transform="translate(${n(x)} ${n(y)})"><g class="k-gear" data-teeth="${teeth}"><path d="${d}Z${spokes}" fill-rule="evenodd" fill="${ink}" transform="translate(1.500 3)"/><path d="${d}Z${spokes}" fill-rule="evenodd" fill="${fill}"/><circle r="${n(r * hole)}" fill="${ink}" opacity=".35"/><circle r="${n(r * hole * .66)}" fill="#c0394a"/><circle cx="${n(-r * .05)}" cy="${n(-r * .06)}" r="${n(r * hole * .22)}" fill="#ffb3b0"/></g></g>`;
};

// ---------- The watch ----------
const klok = {id: 'klok', on: '#fff', veil: '24 14 60', title: 'is bijna voorbij', text: '', act: 'Draai de klok naar middernacht', leave: ['iris', '#ffd97a', '#ff9d6b'], play(kit) {
  const {W, H, wide, zone} = kit.view, r = wide ? Math.min(134, H * .34) : Math.min(144, W * .37, H * .171), cx = wide ? zone.x + zone.w * .53 : W / 2, cy = wide ? H * .54 : H * .594, low = wide ? H * .72 : H * .69;
  kit.foil('2026', {high: wide ? undefined : Math.min(104, innerHeight * .13)});
  const hill = (y, bend, seed) => { const roll = dice(seed); let d = `M-20 ${H + 20}V${n(y)}`; for (let x = -20; x < W + 20; x += W / 3) d += `C${n(x + W / 9)} ${n(y - bend * roll())} ${n(x + W / 4.500)} ${n(y + bend * roll())} ${n(x + W / 3)} ${n(y - bend * (roll() - .5))}`; return d + `V${H + 20}Z`; };
  const far = hill(low - 44, 34, 11), middle = hill(low - 6, 26, 5), front = hill(H * (wide ? .9 : .845), 22, 23), roll = dice(41);
  const house = (x, y, s, wall) => { const w = 34 * s, h = 24 * s; return `<g transform="translate(${n(x)} ${n(y)})"><path d="M${n(-w / 2)} 0V${n(-h)}L0 ${n(-h - 19 * s)}L${n(w / 2)} ${n(-h)}V0Z" fill="${wall}"/><path d="M${n(-w / 2 - 4 * s)} ${n(-h + 2 * s)}L0 ${n(-h - 22 * s)}L${n(w / 2 + 4 * s)} ${n(-h + 2 * s)}L${n(w / 2 + 1 * s)} ${n(-h + 5 * s)}L0 ${n(-h - 15 * s)}L${n(-w / 2 - 1 * s)} ${n(-h + 5 * s)}Z" fill="#fff7ef"/><path d="M${n(8 * s)} ${n(-h - 13 * s)}v${n(-9 * s)}h${n(6 * s)}v${n(14 * s)}Z" fill="${wall}"/><rect x="${n(7.500 * s)}" y="${n(-h - 25 * s)}" width="${n(7 * s)}" height="${n(3 * s)}" fill="#fff7ef"/>
    <g class="k-lit"><circle cx="0" cy="${n(-h * .45)}" r="${n(26 * s)}" fill="url(#kWarm)"/></g>${[-9, 9].map(dx => `<rect x="${n((dx - 5) * s)}" y="${n(-h * .72)}" width="${n(10 * s)}" height="${n(11 * s)}" rx="1.500" fill="#7a4a5f"/><rect class="k-lit" x="${n((dx - 5) * s)}" y="${n(-h * .72)}" width="${n(10 * s)}" height="${n(11 * s)}" rx="1.500" fill="#ffd97a"/><path d="M${n(dx * s)} ${n(-h * .72)}v${n(11 * s)}M${n((dx - 5) * s)} ${n(-h * .72 + 5 * s)}h${n(10 * s)}" stroke="#fff3df" stroke-width="${n(1.500 * s)}"/>`).join('')}</g>`; };
  const pine = (x, y, s) => `<g transform="translate(${n(x)} ${n(y)}) scale(${n(s)})"><path d="M-3 0h6v8h-6Z" fill="#6b3f45"/><path d="M0-52 15-26H8L21-6H-21L-8-26H-15Z" fill="#4c6f78"/><path d="M0-52 15-26H8q-7 5-16 0h-7ZM-8-26l-5 9q12 6 26 0L8-26Z" fill="#fff3ea"/></g>`;
  const town = `${house(W * .13, low - 38, .95, '#c96a5f')}${house(W * .25, low - 45, .75, '#a85a72')}${pine(W * .035, low - 34, .8)}${pine(W * .33, low - 42, .7)}${pine(W * .94, low - 36, .95)}${house(W * .8, low - 42, .85, '#b7626c')}${pine(W * .7, low - 44, .62)}<g transform="translate(${n(W * .89)} ${n(low - 44)})"><path d="M-9 0V-52L0-84 9-52V0Z" fill="#a8596c"/><path d="M-12-50 0-90 12-50Q0-44-12-50Z" fill="#fff7ef"/><circle cy="-36" r="5.500" fill="#fff3df"/><path d="M0-36v-4M0-36h3" stroke="#7a3b52" stroke-width="1.500"/></g>`;
  const ticks = each(60, i => `<path d="M0 ${n(-r * .8)}v${i % 5 ? n(r * .045) : n(r * .1)}" transform="rotate(${i * 6})" stroke="${i % 5 ? '#b98a4a' : '#5a3524'}" stroke-width="${i % 5 ? 1.800 : 5}" stroke-linecap="round"/>`), figures = each(12, i => { const a = (i + 1) * Math.PI / 6; return `<text x="${n(Math.sin(a) * r * .625)}" y="${n(-Math.cos(a) * r * .625 + r * .058)}">${i + 1}</text>`; });
  const link = (x, y, i) => `<g transform="translate(${n(x)} ${n(y)})">${i % 2 ? '<rect x="-3" y="-10" width="6" height="20" rx="3" fill="#b8741a"/><rect x="-1.500" y="-9" width="2" height="17" rx="1" fill="#ffe9a0"/>' : '<ellipse rx="7.500" ry="10.500" fill="none" stroke="#b8741a" stroke-width="5.500"/><ellipse cx="-.6" cy="-.8" rx="7.500" ry="10.500" fill="none" stroke="#ffd766" stroke-width="2.600"/>'}</g>`;
  // The chain comes from the ring, hangs over the shoulder of the watch and lies in the snow.
  const side = wide ? 1 : 1, chain = [[.02, -1.3], [.42, -1.3], [.98, -.98], [1.2, -.25], [1.14, .5], [1.02, .98], [.72, 1.17], [.95, 1.3], [1.4, 1.24], [1.75, 1.36]].map(([x, y]) => [cx + x * r * side, cy + y * r]), curve = t => { const at = t * (chain.length - 1), i = Math.min(chain.length - 2, Math.floor(at)), u = at - i, p = k => chain[limit(k, 0, chain.length - 1)]; return [0, 1].map(k => .5 * (2 * p(i)[k] + (p(i + 1)[k] - p(i - 1)[k]) * u + (2 * p(i - 1)[k] - 5 * p(i)[k] + 4 * p(i + 1)[k] - p(i + 2)[k]) * u * u + (3 * p(i)[k] - p(i - 1)[k] - 3 * p(i + 1)[k] + p(i + 2)[k]) * u * u * u)); };
  const count = Math.round(r * .29), linked = each(count, i => { const [x, y] = curve(i / (count - 1)), [a, b] = curve(Math.min(1, (i + .5) / (count - 1))), [c, d] = curve(Math.max(0, (i - .5) / (count - 1))); return `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(Math.atan2(b - d, a - c) * 180 / Math.PI + 90)}) scale(.92)">${link(0, 0, i)}</g>`; });
  const svg = kit.draw(`<defs>${fade('kDay', [[0, '#503a94'], [.3, '#b8559a'], [.52, '#ff8f7a'], [.7, '#ffc58a'], [.82, '#ffe9b8']])}${fade('kNight', [[0, '#090d33'], [.4, '#1b2162'], [.68, '#4a4496'], [.84, '#8a6cb4']])}${glow('kWarm', '#ffc65c', .85)}${glow('kSun', '#fff0b8', 1)}${glow('kMoon', '#dfe6ff', .75)}${glow('kHalo', '#ffdf9a', .7)}
      ${fade('kGold', [[0, '#fff3b8'], [.28, '#f7c94f'], [.55, '#d4902a'], [.78, '#a9651a'], [1, '#e8b04a']], 'x2="1" y2="1"')}${fade('kGold2', [[0, '#a9651a'], [.4, '#ffe59a'], [.7, '#d4902a'], [1, '#8f5214']], 'x2="1" y2="1"')}${orb('kFace', [[0, '#fffdf3'], [.72, '#fff3d4'], [1, '#ecd2a0']])}${orb('kWell', [[0, '#4a2f63'], [1, '#241640']])}${fade('kSteel', [[0, '#f3f6ff'], [1, '#8d97bd']], 'x2="1" y2="1"')}${fade('kSnow', [[0, '#fff1e4'], [1, '#f0a78f']])}${fade('kSnow2', [[0, '#fffaf4'], [1, '#e2909a']])}${fade('kSnow3', [[0, '#ffffff'], [.5, '#f6c4b8'], [1, '#b8688f']])}${fade('kBank', [[0, '#ffffff'], [.35, '#fde3da'], [1, '#f6c4b8', 0]])}${fade('kBank2', [[0, '#5353a8'], [.4, '#3f3f95'], [1, '#2f2f7d', 0]])}<clipPath id="kIn"><circle r="${n(r * .5)}"/></clipPath></defs>
    <path d="M0 0h${W}v${H}H0Z" fill="url(#kDay)"/><g class="k-sun"><circle r="150" fill="url(#kSun)"/><circle r="38" fill="#fff6d0"/></g>
    <g class="k-cloud" opacity=".9">${cloud(W * .16, low - 176, .62, '#ffd9c4', '#e58a92', 2)}${cloud(W * .9, low - 236, .8, '#ffcfb8', '#d97f96', 3)}</g>
    <g class="k-night"><path d="M0 0h${W}v${H}H0Z" fill="url(#kNight)"/>${stars(W * .22, W, low - 90, 17)}</g><g class="k-moon"><circle r="92" fill="url(#kMoon)"/>${moon(0, 0, 27)}</g>
    <path d="${far}" fill="url(#kSnow)"/><path class="k-dusk" d="${far}" fill="#3a3a8c"/>${town}<path d="${middle}" fill="url(#kSnow2)"/><path class="k-dusk" d="${middle}" fill="#2f2f7d"/>
    <circle class="k-lit" cx="${n(cx)}" cy="${n(cy)}" r="${n(r * 1.95)}" fill="url(#kHalo)"/>
    <g class="k-watch"><g transform="translate(${n(cx)} ${n(cy)})"><path d="M${n(-r * .15)} ${n(-r * 1.12)}a${n(r * .2)} ${n(r * .19)} 0 1 1 ${n(r * .3)} 0" fill="none" stroke="url(#kGold2)" stroke-width="${n(r * .085)}"/><rect x="${n(-r * .1)}" y="${n(-r * 1.14)}" width="${n(r * .2)}" height="${n(r * .17)}" rx="5" fill="url(#kGold2)"/><path d="${each(6, i => `M${n(-r * .075 + i * r * .03)} ${n(-r * 1.12)}v${n(r * .09)}`)}" stroke="#7a430f" stroke-width="1.600" opacity=".6"/>
      <circle r="${n(r * 1.03)}" cy="${n(r * .035)}" fill="#3a1d3c" opacity=".35"/><circle r="${n(r)}" fill="url(#kGold)"/><circle r="${n(r * .935)}" fill="none" stroke="url(#kGold2)" stroke-width="${n(r * .05)}"/><circle r="${n(r * .885)}" fill="url(#kFace)"/><circle r="${n(r * .885)}" fill="none" stroke="#7a430f" stroke-width="2" opacity=".5"/>
      ${ticks}<g font-family="Gabarito, sans-serif" font-weight="900" font-size="${n(r * .165)}" text-anchor="middle" fill="#4a2a3c">${figures}</g>
      <circle r="${n(r * .51)}" fill="url(#kGold2)"/><circle r="${n(r * .475)}" fill="url(#kWell)"/><g clip-path="url(#kIn)">${gear(-r * .2, r * .13, r * .34, 16, 'url(#kGold)', '#3a1d3c')}${gear(r * .25, r * .2, r * .24, 11, 'url(#kSteel)', '#241640')}${gear(r * .1, -r * .27, r * .27, 13, '#e08a5c', '#3a1d3c')}${gear(-r * .32, -r * .24, r * .16, 8, 'url(#kSteel)', '#241640')}</g><circle r="${n(r * .475)}" fill="none" stroke="#7a430f" stroke-width="2.500" opacity=".7"/>
      <g class="k-hour"><path d="M${n(-r * .035)} ${n(r * .1)}L${n(-r * .05)} ${n(-r * .3)}Q${n(-r * .1)} ${n(-r * .4)} 0 ${n(-r * .53)}Q${n(r * .1)} ${n(-r * .4)} ${n(r * .05)} ${n(-r * .3)}L${n(r * .035)} ${n(r * .1)}Z" fill="#33245e" stroke="#fff3d4" stroke-width="2"/></g>
      <g class="k-min"><path d="M0 ${n(r * .16)}V${n(-r * .62)}" stroke="#fff3d4" stroke-width="${n(r * .105)}" stroke-linecap="round"/><path d="M0 ${n(r * .16)}V${n(-r * .62)}" stroke="#d8344c" stroke-width="${n(r * .07)}" stroke-linecap="round"/><g transform="translate(0 ${n(-r * .69)}) scale(${n(r / 118)})"><circle r="21" cy="3" fill="#fff3d4"/><path d="M-19-9a8 8 0 1 1 10-9 8 8 0 0 1 18 0 8 8 0 1 1 10 9" fill="#fff3d4"/><path d="M0-3C8-3 14 4 12.500 11 10 17 4 14 0 14S-10 17-12.500 11C-14 4-8-3 0-3Z" fill="#d8344c"/><ellipse cx="-14" cy="-7" rx="4.200" ry="5.500" fill="#d8344c"/><ellipse cx="-5" cy="-14" rx="4.200" ry="5.500" fill="#d8344c"/><ellipse cx="5" cy="-14" rx="4.200" ry="5.500" fill="#d8344c"/><ellipse cx="14" cy="-7" rx="4.200" ry="5.500" fill="#d8344c"/></g></g>
      <circle r="${n(r * .07)}" fill="url(#kGold)" stroke="#7a430f" stroke-width="2"/><path d="M${n(-r * .62)} ${n(-r * .8)}Q${n(-r * .3)} ${n(-r * 1.1)} ${n(r * .02)} ${n(-r * 1.02)}Q${n(r * .12)} ${n(-r * 1.1)} ${n(r * .4)} ${n(-r * .95)}Q${n(r * .3)} ${n(-r * .9)} ${n(r * .18)} ${n(-r * .95)}Q${n(r * .1)} ${n(-r * .84)} ${n(-r * .02)} ${n(-r * .95)}Q${n(-r * .2)} ${n(-r * .86)} ${n(-r * .3)} ${n(-r * .88)}Q${n(-r * .42)} ${n(-r * .72)} ${n(-r * .62)} ${n(-r * .8)}Z" fill="#fff"/><path d="M${n(-r * .7)} ${n(-r * .5)}A${n(r * .86)} ${n(r * .86)} 0 0 1 ${n(r * .1)} ${n(-r * .855)}Q${n(-r * .4)} ${n(-r * .62)} ${n(-r * .7)} ${n(-r * .5)}Z" fill="#fff" opacity=".5"/><path d="M${n(r * .8)} ${n(r * .32)}A${n(r * .86)} ${n(r * .86)} 0 0 1 ${n(r * .36)} ${n(r * .78)}Q${n(r * .64)} ${n(r * .58)} ${n(r * .8)} ${n(r * .32)}Z" fill="#fff" opacity=".28"/></g>${linked}</g>
    <path d="M${n(cx - r * 1.35)} ${n(cy + r * 1.06)}Q${n(cx - r * .9)} ${n(cy + r * .8)} ${n(cx - r * .45)} ${n(cy + r * .88)}Q${n(cx)} ${n(cy + r * .78)} ${n(cx + r * .42)} ${n(cy + r * .9)}Q${n(cx + r * .85)} ${n(cy + r * .84)} ${n(cx + r * 1.2)} ${n(cy + r * 1.06)}V${n(cy + r * 1.5)}H${n(cx - r * 1.35)}Z" fill="url(#kBank)"/><path class="k-dusk" d="M${n(cx - r * 1.35)} ${n(cy + r * 1.06)}Q${n(cx - r * .9)} ${n(cy + r * .8)} ${n(cx - r * .45)} ${n(cy + r * .88)}Q${n(cx)} ${n(cy + r * .78)} ${n(cx + r * .42)} ${n(cy + r * .9)}Q${n(cx + r * .85)} ${n(cy + r * .84)} ${n(cx + r * 1.2)} ${n(cy + r * 1.06)}V${n(cy + r * 1.5)}H${n(cx - r * 1.35)}Z" fill="url(#kBank2)"/>
    <path d="${front}" fill="url(#kSnow3)"/><path class="k-dusk" d="${front}" fill="#26266f"/><ellipse cx="${n(wide ? zone.x + 30 : W * .17)}" cy="${n(H * (wide ? .978 : .886))}" rx="44" ry="8" fill="#5a3a78" opacity=".28"/><path d="${each(7, i => `M${n(W * .36 + i * W * .055)} ${n(H * (wide ? .97 : .872) + (i % 2) * 9 - i * 1.5)}a5 3.500 0 1 0 .1 0Z`)}" fill="#a7698f" opacity=".35"/>${grass(W * .07, H * (wide ? .92 : .868), .8, '#7d6a95')}${grass(W * .93, H * (wide ? .93 : .872), .9, '#7d6a95')}`);
  const mine = kit.put(wholeCat(kit.f.mine), wide ? zone.x + 26 : W * .16, H * (wide ? .985 : .888), wide ? 74 : 88), old = kit.put(wholeCat('./assets/skin-vadertijd.svg', {pose: 'cheer'}), wide ? W - 66 : W * .79, H * (wide ? 1.010 : .892), wide ? 96 : 122);
  old.classList.add('k-old');
  const gone = hint(kit, 'round', cx, cy), hour = svg.$('.k-hour'), minute = svg.$('.k-min'), gears = svg.$$('.k-gear').map((node, i) => [node, (i % 2 ? 1 : -1) * 16 / node.dataset.teeth]), sun = svg.$('.k-sun'), luna = svg.$('.k-moon');
  // From five in the afternoon to just before midnight. One and a half times round is enough.
  const full = 594; let turned = 0, last = 0, tick = 0;
  const show = () => {
    const share = turned / full, night = smooth(.3, .85, share);
    minute.setAttribute('transform', `rotate(${n(turned + 18)})`); hour.setAttribute('transform', `rotate(${n(151 + share * 200)})`);
    for (const [gear, speed] of gears) gear.setAttribute('transform', `rotate(${n(turned * speed * .7)})`);
    sun.setAttribute('transform', `translate(${n(W * (.5 - share * .42))} ${n(low - 96 + share * 190)})`); luna.setAttribute('transform', `translate(${n(W * (1.02 - share * .15))} ${n(low - 20 - smooth(.35, 1, share) * (wide ? 175 : 128))})`);
    kit.node.style.setProperty('--night', night.toFixed(3));
  };
  const angle = event => { const [x, y] = kit.spot(event); return Math.atan2(y - cy, x - cx) * 180 / Math.PI; };
  drag(kit.node, {down(event) { last = angle(event); }, move(event) {
    if (turned >= full) return;
    const now = angle(event), step = ((now - last + 540) % 360) - 180;
    last = now; turned = limit(turned + step, 0, full);
    if (turned > 24) gone();
    if (Math.floor(turned / 24) !== tick) { tick = Math.floor(turned / 24); kit.play('tick', {vol: .5, pitch: tick % 2 * -2}); }
    show();
    if (turned < full) return;
    old.classList.add('up'); hop(old.head, 8, 420); mood(mine.head, 'glad', 3000); kit.hit('bell', 50, {vol: .42});
    kit.pop([(cx) * kit.view.scale, cy * kit.view.scale], 'spark', 26, ['#ffe9a0', '#fff'], {speed: 340, up: 0, g: 40});
    kit.done({big: 'is bijna voorbij', small: 'Vader Tijd laat je nog één keer zien wat jij allemaal deed.', label: 'Laat zien', party: ['#ffd97a', '#fff6d8', '#ff9d8c']});
  }});
  kit.exit(() => [cx * kit.view.scale, cy * kit.view.scale]);
  show();
}};

// ---------- Three balloons ----------
const raad = {id: 'raad', on: '#fff', veil: '18 62 150', title: 'Hoeveel puzzels haalde jij?', text: '', act: 'Tik op de goede ballon', when: f => f.puzzles >= 4, leave: ['iris', '#fff3d6', '#ff8fa8'], play(kit) {
  const {W, H, wide, zone} = kit.view, land = wide ? H * .74 : H * .735, right = kit.f.puzzles, near = share => { const value = Math.max(1, Math.round(right * share)); return value === right ? right + 3 : value; };
  const options = [near(.52), right, near(1.63)].sort((a, b) => (a * 7919 % 13) - (b * 7919 % 13)), looks = [['#e8475f', '#fff1dc', '#b32743'], ['#17a398', '#ffd75e', '#0b6f6c'], ['#7d52cf', '#ff9fc4', '#51309a']];
  const riders = [...kit.f.cats].filter(({id}) => id !== kit.f.mineId).sort((a, b) => a.id.localeCompare(b.id)), rider = i => i === 1 || !riders.length ? kit.f.mine : riders[(i * 5 + 1) % riders.length].file;
  const places = wide ? [[zone.x + zone.w * .17, H * .36, 1.02], [zone.x + zone.w * .5, H * .43, 1.18], [zone.x + zone.w * .83, H * .35, .98]] : [[W * .22, H * .415, 1.06], [W * .5, H * .625, 1.3], [W * .79, H * .39, .98]];
  const skin = 'M0-66C40-66 62-38 62-6 62 26 36 48 20 66H-20C-36 48-62 26-62-6-62-38-40-66 0-66Z';
  const balloon = (i, [x, y, s]) => { const [one, two, deep] = looks[i], gore = (a, b) => `M0-68C${n(a * 48)}-68 ${n(a * 66)}-38 ${n(a * 66)}-6 ${n(a * 66)} 26 ${n(a * 36)} 48 ${n(a * 20)} 68H${n(b * 20)}C${n(b * 36)} 48 ${n(b * 66)} 26 ${n(b * 66)}-6 ${n(b * 66)}-38 ${n(b * 48)}-68 0-68Z`, words = say(options[i]);
    return `<g class="r-balloon" data-i="${i}" style="transform:translate(${n(x)}px,${n(y)}px) scale(${s})"><g class="r-bob" style="animation-delay:${-i * 1.700}s"><g class="r-chute"><path d="M-34 58Q-34 22 0 22T34 58Q26 50 17 58 8 50 0 58-8 50-17 58-26 50-34 58Z" fill="#fff"/><path d="M-17 58Q-17 26 0 22 17 26 17 58 8 50 0 58-8 50-17 58Z" fill="${one}"/><path d="M-34 58-16 96M34 58 16 96M-12 57l-1 38M12 57l1 38" stroke="#5b3a2a" stroke-width="1.500"/></g>
      <g class="r-skin"><path d="M-20 64-16 92M20 64 16 92M-8 66-7 92M8 66 7 92" stroke="#5b3a2a" stroke-width="2"/><path class="r-flame" d="M0 90Q-9 80 0 64 9 80 0 90Z" fill="#ffb12e"/><path class="r-flame" d="M0 89Q-5 82 0 74 5 82 0 89Z" fill="#fff6c8"/>
        <path d="M-55-26-59-82Q-58-91-50-86L-12-62ZM55-26 59-82Q58-91 50-86L12-62Z" fill="${one}"/><path d="M-50-38-53-74-26-58ZM50-38 53-74 26-58Z" fill="${two}"/><g clip-path="url(#rSkin)"><path d="${skin}" fill="${two}"/><path d="${gore(-1, -.66)}${gore(-.3, .3)}${gore(.66, 1)}" fill="${one}"/><path d="M-70 40H70V80H-70Z" fill="${deep}" opacity=".9"/><path d="M-70 40q8.750 11 17.500 0t17.500 0 17.500 0 17.500 0 17.500 0 17.500 0 17.500 0 17.500 0" fill="${two}"/><path d="${skin}" fill="url(#rShade)"/><path d="M-40-40Q-22-62 6-60-26-46-38-14-48-24-40-40Z" fill="#fff" opacity=".5"/></g><path d="M-13 66h26v5h-26Z" fill="${deep}"/>
        <ellipse cy="0" rx="42" ry="27" fill="#fffdf6"/><ellipse cy="0" rx="42" ry="27" fill="none" stroke="${deep}" stroke-width="3.500"/><text y="${words.length > 4 ? 10 : 13}" text-anchor="middle" font-family="Gabarito, sans-serif" font-weight="900" font-size="${words.length > 4 ? 27 : 37}" fill="${deep}">${words}</text><path d="M-26-37q5-6 10 0M16-37q5-6 10 0" stroke="#3a2236" stroke-width="3.500" fill="none" stroke-linecap="round"/><path d="M-3.500-34h7L0-30Z" fill="#3a2236"/></g>
      <g class="r-basket"><image href="${rider(i)}" x="-24" y="58" width="48" height="48"/><path d="M-21 98h42l-4 27q-1 5-6 5h-22q-5 0-6-5Z" fill="#b8763d"/><path d="M-20 105h40M-19 112h38M-18 119h36" stroke="#8a5227" stroke-width="1.800"/><path d="${each(6, k => `M${n(-15 + k * 6)} 99l${n((k - 2.5) * -.6)} 30`)}" stroke="#8a5227" stroke-width="1.300" opacity=".7"/><rect x="-24" y="95" width="48" height="7" rx="3.500" fill="#d9965a"/></g></g></g>`; };
  // The fields: strips of tulips that run to one point on the horizon.
  const vx = W * (wide ? .6 : .4), tulips = ['#e8384f', '#ffc53d', '#ff7fae', '#fff3e2', '#9a5fd6', '#ff8a3c', '#f2476a', '#ffe06b', '#c96fd8'], bottom = H + 30, strip = (a, b, fill) => `<path d="M${n(vx + a * W * .02)} ${n(land)}L${n(vx + b * W * .02)} ${n(land)}L${n(vx + b * W * .36)} ${n(bottom)}L${n(vx + a * W * .36)} ${n(bottom)}Z" fill="${fill}"/>`;
  const fields = each(26, i => { const a = i - 13; return strip(a, a + .72, tulips[(i * 5) % 9]) + strip(a + .2, a + .27, '#2b1b3d14') + strip(a + .44, a + .5, '#2b1b3d14'); });
  const mill = (x, y, s) => `<g transform="translate(${n(x)} ${n(y)}) scale(${s})"><path d="M-17 0-11-46H11L17 0Z" fill="#8c4a3c"/><path d="M0-46h11L17 0H0Z" fill="#6f3730"/><path d="M-14-46Q-11-62 0-63 11-62 14-46Z" fill="#5a4a6b"/><path d="M-21-17h42" stroke="#fff3df" stroke-width="3.500"/><path d="M-4 0v-11q4-5 8 0V0Z" fill="#3f2a3c"/><rect x="-4" y="-38" width="8" height="9" rx="1" fill="#ffd97a"/><g class="r-sails" style="transform-origin:0 -52px">${each(4, i => `<g transform="rotate(${i * 90 + 20} 0 -52)"><path d="M0-52V-106" stroke="#4a2f3c" stroke-width="3"/><path d="M2-60h11v43h-11Z" transform="translate(0 -46)" fill="#fffaf0" stroke="#4a2f3c" stroke-width="1.500"/><path d="M2-94h11M2-83h11M2-72h11M7.500-106v43" stroke="#4a2f3c" stroke-width="1"/></g>`)}<circle cy="-52" r="3.500" fill="#4a2f3c"/></g></g>`;
  const tree = (x, y, s, fill = '#3f8f5b') => `<g transform="translate(${n(x)} ${n(y)}) scale(${s})"><path d="M-2 0h4v-12h-4Z" fill="#6b4434"/><circle cy="-20" r="13" fill="${fill}"/><circle cx="-4" cy="-24" r="8" fill="#fff" opacity=".16"/></g>`;
  const svg = kit.draw(`<defs>${fade('rSky', [[0, '#2f7fdc'], [.34, '#6db8f2'], [.62, '#c6e6f5'], [.74, '#ffe9c2']])}${glow('rSun', '#fff3c4', 1)}<clipPath id="rSkin"><path d="${skin}"/></clipPath>${orb('rShade', [[0, '#fff', .28], [.42, '#fff', 0], [1, '#3a1050', .42]], 'cx=".34" cy=".26" r=".95"')}${fade('rMist', [[0, '#fff3da', 0], [.3, '#fff3da', .95], [1, '#fff3da', 0]])}${fade('rFar', [[0, '#a7c9cf'], [1, '#86b8a4']])}</defs>
    <path d="M0 0h${W}v${H}H0Z" fill="url(#rSky)"/><g class="r-rays" style="transform-origin:${n(W * .86)}px ${n(land - 60)}px"><path d="${rays(W * .86, land - 60, H, 18)}" fill="#fff6d6" opacity=".17"/></g><circle cx="${n(W * .86)}" cy="${n(land - 60)}" r="170" fill="url(#rSun)"/><circle cx="${n(W * .86)}" cy="${n(land - 60)}" r="33" fill="#fffbe4"/>
    <g class="yr-drift">${cloud(W * .1, H * (wide ? .3 : .3), .8, '#fff', '#cfe4f7', 1)}${cloud(W * .95, H * (wide ? .2 : .255), .62, '#fff', '#cfe4f7', 4)}${cloud(W * .62, land - 62, .5, '#fffaf0', '#f3dcc4', 6)}</g>
    <path d="M-10 ${n(land + 4)}Q${n(W * .15)} ${n(land - 30)} ${n(W * .32)} ${n(land - 10)}T${n(W * .7)} ${n(land - 16)}T${n(W + 10)} ${n(land - 8)}V${n(land + 12)}H-10Z" fill="url(#rFar)"/><path d="M${n(W * .18)} ${n(land - 12)}v-26l4-12 4 12v26Z" fill="#8fb6bd"/>
    <path d="M0 ${n(land)}h${W}v${n(H - land)}H0Z" fill="#6cb865"/>${fields}
    <path d="M${n(W * .72)} ${n(land)}Q${n(W * .66)} ${n(land + 34)} ${n(W * .84)} ${n(land + 62)}T${n(W * .9)} ${n(H + 20)}H${n(W * 1.3)}Q${n(W * 1.16)} ${n(land + 110)} ${n(W * .98)} ${n(land + 60)}T${n(W * .755)} ${n(land)}Z" fill="#69b9ea"/><path d="M${n(W * .735)} ${n(land + 4)}Q${n(W * .7)} ${n(land + 32)} ${n(W * .88)} ${n(land + 60)}" fill="none" stroke="#fff" stroke-width="3" opacity=".55"/>
    ${mill(W * .9, land + 30, .74)}${tree(W * .81, land + 10, .55)}${tree(W * .06, land + 12, .8)}${tree(W * .12, land + 7, .6, '#5aa56a')}${mill(W * .3, land + 6, .36)}<path d="M0 ${n(land - 34)}h${W}v92H0Z" fill="url(#rMist)"/>
    ${places.map(([x, , s]) => `<ellipse class="r-shadow" cx="${n(x + 10)}" cy="${n(H * (wide ? .93 : .885))}" rx="${n(42 * s)}" ry="${n(8 * s)}" fill="#2b1b3d" opacity=".2"/>`).join('')}
    <g fill="none" stroke="#41618a" stroke-width="2.200" stroke-linecap="round" class="yr-drift"><path d="M${n(W * .47)} ${n(H * .47)}q5-6 9 0 5-6 9 0M${n(W * .54)} ${n(H * .485)}q4-5 7 0 4-5 7 0M${n(W * .42)} ${n(H * .492)}q3-4 6 0 3-4 6 0"/></g>
    ${places.map((place, i) => balloon(i, place)).join('')}<g class="r-near">${cloud(-6, H + 8, 1.5, '#fff', '#cfe2f4', 8)}${cloud(W + 14, H + 18, 1.700, '#fff', '#cfe2f4', 9)}</g>`);
  const group = i => svg.$(`[data-i="${i}"]`), gone = hint(kit, 'tap', places[1][0] + (wide ? 40 : 52), places[1][1] + 34);
  let told = false; kit.warm(say(right), {tint: ['rood', 'groen', 'paars'][options.indexOf(right)]});
  const hits = options.map((value, i) => { const node = el('button', 'yr-touch'), [x, y, s] = places[i]; node.type = 'button'; node.setAttribute('aria-label', say(value)); node.onclick = () => choose(i); kit.put(node, x, y + 18 * s, 126 * s, {high: 216 * s, foot: false}); return node; });
  function choose(i) {
    if (told) return;
    told = true; gone(); hits.forEach(node => node.remove());
    const good = options[i] === right, best = options.indexOf(right), {scale} = kit.view;
    if (!good) { kit.play('miss'); kit.hit('flute', 78, {vol: .2}); group(i).classList.add('flies'); }
    kit.after(good ? 60 : 900, () => {
      options.forEach((_, k) => { if (k !== best && !group(k).classList.contains('flies')) group(k).classList.add('leaves'); });
      const [x, y, s] = wide ? [zone.x + zone.w * .5, H * .46, 1.75] : [W * .5, H * .555, 1.95];
      group(best).style.transform = `translate(${n(x)}px,${n(y)}px) scale(${s})`; svg.$('.r-near').before(group(best));
      kit.play('sparkle'); kit.after(420, () => kit.pop([x * scale, y * scale], 'star', 34, ['#ffd34f', '#fff', looks[best][0]], {speed: 420, up: 60, g: 160, size: 1.2}));
      kit.exit(() => [x * scale, y * scale]);
      kit.done({foil: say(right), tint: ['rood', 'groen', 'paars'][best], big: good ? 'Precies goed!' : 'puzzels!', small: good ? 'Jij kent jezelf goed.' : right > options[i] ? 'Dat zijn er meer dan je dacht.' : 'Je dacht zelfs nog meer. Lekker zelfvertrouwen.'});
    });
  }
}};

// ---------- The canal ----------
// A canal house: its gable, its windows, a door with steps. Gives the drawing and the places of the windows.
export const gables = {
  trap: (w, h) => { const s = w / 9; let d = `M0 0V${-h}`; for (let i = 0; i < 4; i++) d += `v${-s * 1.15}h${n(s)}`; d += `v${-s * 1.1}h${n(s)}`; for (let i = 0; i < 4; i++) d += `v${n(s * 1.15)}h${n(s)}`; return {d: d + `V0Z`, top: h + s * 5.7}; },
  klok: (w, h) => ({d: `M0 0V${-h}Q${n(w * .02)} ${n(-h - w * .22)} ${n(w * .2)} ${n(-h - w * .26)}Q${n(w * .29)} ${n(-h - w * .6)} ${n(w * .5)} ${n(-h - w * .64)}Q${n(w * .71)} ${n(-h - w * .6)} ${n(w * .8)} ${n(-h - w * .26)}Q${n(w * .98)} ${n(-h - w * .22)} ${w} ${-h}V0Z`, top: h + w * .64}),
  hals: (w, h) => ({d: `M0 0V${-h}H${n(w * .12)}Q${n(w * .25)} ${n(-h - w * .06)} ${n(w * .27)} ${n(-h - w * .24)}V${n(-h - w * .52)}H${n(w * .22)}L${n(w * .5)} ${n(-h - w * .74)}L${n(w * .78)} ${n(-h - w * .52)}H${n(w * .73)}V${n(-h - w * .24)}Q${n(w * .75)} ${n(-h - w * .06)} ${n(w * .88)} ${-h}H${w}V0Z`, top: h + w * .74}),
  punt: (w, h) => ({d: `M0 0V${-h}L${n(w * .5)} ${n(-h - w * .56)}L${w} ${-h}V0Z`, top: h + w * .56}),
  lijst: (w, h) => ({d: `M0 0V${-h - 10}H-4V${-h - 17}H${w + 4}V${-h - 10}H${w}V0Z`, top: h + 17})
};
const stad = {id: 'stad', on: '#fff', veil: '10 12 50', title: 'Elk raam is een puzzel', text: 'Die heb jij allemaal gehaald.', act: 'Veeg de lichtjes aan', when: f => f.puzzles >= 1, leave: ['window', '#ffd97a', '#ff9d5c'], soon: () => ['0123456789', 'goud', '10'], play(kit) {
  const {W, H, wide, zone} = kit.view, total = kit.f.puzzles, roll = dice(23), shore = wide ? H * .72 : H * .745, windows = [], homes = [], walls = ['#7b3b52', '#4a3d86', '#8d4a49', '#35507f', '#6a3f7e', '#94584f', '#3f4a7d', '#7a4663'], kinds = ['trap', 'klok', 'hals', 'lijst', 'punt', 'trap', 'hals', 'klok'];
  let x = -14, art = '', k = 0;
  while (x < W + 10) {
    const w = 52 + roll() * 22, columns = w > 62 ? 3 : 2, floors = wide ? 2 + Math.round(roll()) : 4 + Math.round(roll() * 1.200), first = 42, h = first + floors * 33 + 6 + roll() * 8, kind = kinds[k % 8], {d, top} = gables[kind](w, h), wall = walls[(k * 3) % 8], gap = w / columns, places = [];
    for (let f = 0; f < floors; f++) for (let c = 0; c < columns; c++) places.push([(c + .5) * gap, -first - 28 - f * 33, 13, 21]);
    if (kind !== 'lijst') places.push([w / 2, -h - w * (kind === 'punt' ? .17 : .2), 12, 16]);
    places.push([w * (k % 2 ? .3 : .7), -30, 17, 22]);
    let glass = '';
    for (const [wx, wy, ww, wh] of places) {
      if (x + wx < 7 || x + wx > W - 7) { glass += `<rect x="${n(wx - ww / 2)}" y="${n(wy)}" width="${ww}" height="${wh}" fill="#151a48"/>`; continue; }
      const index = windows.length; windows.push([x + wx, shore + wy + wh / 2, ww, wh]);
      glass += `<g class="s-pane" data-i="${index}"><circle class="s-glow" cx="${n(wx)}" cy="${n(wy + wh / 2)}" r="34" fill="url(#sGlow)"/><rect x="${n(wx - ww / 2 - 2)}" y="${n(wy - 2)}" width="${ww + 4}" height="${wh + 4}" rx="1.500" fill="#efe0d2"/><rect x="${n(wx - ww / 2)}" y="${n(wy)}" width="${ww}" height="${wh}" fill="#1a1f55"/><path d="M${n(wx - ww / 2)} ${n(wy + wh * .7)}L${n(wx + ww / 2)} ${n(wy + wh * .2)}v5L${n(wx - ww / 2)} ${n(wy + wh * .7 + 6)}Z" fill="#8f9be8" opacity=".25"/><g class="s-light"><rect x="${n(wx - ww / 2)}" y="${n(wy)}" width="${ww}" height="${wh}" fill="url(#sWarm)"/>${inside[(index * 7) % inside.length](wx, wy + wh)}</g><path d="M${n(wx)} ${n(wy)}v${wh}M${n(wx - ww / 2)} ${n(wy + wh * .38)}h${ww}" stroke="#efe0d2" stroke-width="1.500"/></g>`;
    }
    const door = w * (k % 2 ? .72 : .28);
    homes.push(`<g transform="translate(${n(x)} ${n(shore)})"><path d="${d}" fill="${wall}"/><path d="${d}" fill="url(#sWall)"/>${kind === 'lijst' ? `<path d="M-4 ${n(-h - 17)}h${n(w + 8)}v7H-4Z" fill="#efe0d2"/><path d="M-5 ${n(-h - 20)}q${n(w / 2)}-5 ${n(w + 10)} 0v4H-5Z" fill="#fff"/>` : `<path d="${d.replace(/M0 0V/, 'M0 ').replace(/V0Z$/, '')}" fill="none" stroke="#fff" stroke-width="4.500" stroke-linejoin="round" stroke-linecap="round"/><path d="M${n(w / 2)} ${n(-top + 14)}v6h7" stroke="#2a1b3d" stroke-width="2.200" fill="none"/>`}<path d="M0-38h${n(w)}" stroke="#efe0d2" stroke-width="2.500" opacity=".75"/>${glass}
      <path d="M${n(door - 8)} 0V-24a8 8 0 0 1 16 0V0Z" fill="#efe0d2"/><path d="M${n(door - 6)} 0V-23a6 6 0 0 1 12 0V0Z" fill="${['#1f7a6b', '#b32743', '#2c4a9a', '#d08a2a'][k % 4]}"/><circle cx="${n(door + 3)}" cy="-11" r="1.300" fill="#ffd97a"/><path d="M${n(door - 11)} 0v-4h22v4Z" fill="#cfc3d8"/><g transform="translate(${n(door)} -35)"><circle r="13" fill="url(#sLamp)"/><circle r="2.600" fill="#fff0b8"/></g></g>`);
    x += w + 1.500; k++;
  }
  art = homes.join('');
  const order = windows.map((_, i) => i).sort((a, b) => (a * 7919 % 1009) - (b * 7919 % 1009)), count = Math.min(total, windows.length), mine = order.slice(0, count), lamps = wide ? [zone.x + 20, W * .66, W * .9] : [W * .1, W * .47, W * .87];
  const lamp = x => `<g transform="translate(${n(x)} ${n(shore + 12)})"><circle cy="-60" r="38" fill="url(#sLamp)"/><path d="M-2.500 0V-48h5V0Z" fill="#1c1440"/><path d="M-6 0v-5h12v5Z" fill="#1c1440"/><path d="M-6-50-8-66H8L6-50Z" fill="#fff0b0"/><path d="M-9.500-65 0-75 9.500-65ZM-7-51H7v3H-7Z" fill="#1c1440"/><path d="M-10-66 0-77 10-66" fill="none" stroke="#fff" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/></g>`;
  const bare = (x, s) => `<g transform="translate(${n(x)} ${n(shore + 12)}) scale(${s})"><path d="M0 0V-46M0-30-15-56M0-38 14-64M-7-43-20-48M6-50 19-55M0-46-4-72M-15-56-18-68M14-64 12-78" stroke="#2a1b3d" stroke-width="4" stroke-linecap="round" fill="none"/>${each(15, i => { const a = i * 2.4, far = 8 + i * 2.1; return `<circle class="yr-bulb" style="animation-delay:${-i * .4}s" cx="${n(Math.cos(a) * far)}" cy="${n(-58 + Math.sin(a) * far * .8)}" r="2.300" fill="${['#ffe08a', '#ffb0c4', '#a9e8ff'][i % 3]}"/>`; })}</g>`;
  const deep = H - shore, svg = kit.draw(`<defs>${fade('sSky', [[0, '#080b2e'], [.3, '#151b5c'], [.6, '#3a3486'], [.76, '#7a4f9e']])}${fade('sWall', [[0, '#fff', .1], [.35, '#0d1038', .06], [1, '#0d1038', .55]])}${fade('sWarm', [[0, '#fff3b8'], [.6, '#ffce5a'], [1, '#ff9f3c']])}${glow('sGlow', '#ffb648', .62)}${glow('sLamp', '#ffe3a0', .8)}${orb('sStreak', [[0, '#ffcf6a', .62], [.45, '#ffac45', .3], [1, '#ffac45', 0]])}${glow('sMoon', '#cfd8ff', .7)}${fade('sWater', [[0, '#1a1f63', .3], [.35, '#141a55', .6], [1, '#0a0d33', .96]])}<clipPath id="sIn"><path d="M0 ${n(shore + 30)}h${W}v${n(deep)}H0Z"/></clipPath></defs>
    <path d="M0 0h${W}v${H}H0Z" fill="url(#sSky)"/>${stars(W * .3, W, shore * .62, 31)}<circle cx="${n(W * .84)}" cy="${n(H * (wide ? .2 : .365))}" r="88" fill="url(#sMoon)"/>${moon(n(W * .84), n(H * (wide ? .2 : .365)), 25)}
    <g opacity=".5" class="yr-drift">${cloud(W * .2, H * (wide ? .3 : .37), .9, '#5a55a8', '#443f8c', 3)}${cloud(W * .72, H * (wide ? .36 : .42), .7, '#6a5fb0', '#4d4694', 7)}</g>
    <path d="M-10 ${n(shore)}V${n(shore - (wide ? 150 : 236))}h30v-24l12-20 12 20v24h40v18h54v-30h34v30h46v-60l9-40 9 40v60h60v20h400V${n(shore)}Z" fill="#2c2a72"/>
    <g class="s-town" id="sTown">${art}</g>
    <path d="M0 ${n(shore)}h${W}v32H0Z" fill="#4a3b68"/><path d="M0 ${n(shore)}h${W}v8H0Z" fill="#f4eefc"/><path d="M0 ${n(shore + 8)}h${W}v3H0Z" fill="#c9bce4"/><path d="${each(W / 26, i => `M${n(i * 26 + 5)} ${n(shore + 17)}h17M${n(i * 26 - 8)} ${n(shore + 25)}h17`)}" stroke="#35284f" stroke-width="2"/>${bare(W * .29, .92)}${bare(W * .7, 1.05)}${lamps.map(lamp).join('')}
    <g clip-path="url(#sIn)"><path d="M0 ${n(shore + 30)}h${W}v${n(deep)}H0Z" fill="#141a55"/><g transform="matrix(1 0 0 -.8 0 ${n(shore * 1.8 + 42)})" class="s-mirror"><use href="#sTown"/>${lamps.map(x => `<circle cx="${n(x)}" cy="${n(shore - 48)}" r="40" fill="url(#sLamp)"/>`).join('')}</g><path d="M0 ${n(shore + 30)}h${W}v${n(deep)}H0Z" fill="url(#sWater)"/>${windows.map(([wx, wy, ww], i) => `<ellipse class="s-streak" cx="${n(wx)}" cy="${n(shore + 34 + (shore - wy) * .62)}" rx="${n(ww * .62)}" ry="${n(26 + (shore - wy) * .1)}" fill="url(#sStreak)"/>`).join('')}
    <g class="s-waves" stroke="#aab4ff" stroke-linecap="round" fill="none">${each(20, i => { const y = shore + 44 + i * deep * .042, long = 14 + roll() * 46, at = roll() * W; return `<path d="M${n(at)} ${n(y)}h${n(long)}" stroke-width="${n(1.5 + i * .09)}" opacity="${n(.12 + roll() * .2)}" style="animation-delay:${n(-roll() * 5)}s"/>`; })}</g></g>
    <path d="M0 ${n(shore + 29)}h${W}v4H0Z" fill="#231a42"/>`);
  // Your cat sails by.
  const boat = el('div', 's-boat'), rider = cat(kit.f.mine); boat.append(rider);
  boat.insertAdjacentHTML('beforeend', `<svg viewBox="0 0 200 110" aria-hidden="true"><path d="M22 60Q8 58 5 48L30 52H172L196 44Q192 74 172 84H40Q26 82 22 60Z" fill="#8a3b3b"/><path d="M5 48 30 52H172L196 44 194 53 172 61H30L8 57Z" fill="#fff3df"/><path d="M30 70H182" stroke="#6a2a2f" stroke-width="3"/><path d="M36 84H174Q150 96 104 96T36 84Z" fill="#0a0d33" opacity=".45"/><path d="M22 50Q60 6 100 2T186 46" fill="none" stroke="#fff" stroke-width="1.800" opacity=".8"/>${each(11, i => { const t = (i + .5) / 11, x = 22 + 164 * t, y = 50 - 190 * t * (1 - t); return `<circle class="yr-bulb" style="animation-delay:${-i * .3}s" cx="${n(x)}" cy="${n(y + 4)}" r="3.600" fill="${party[i % 5]}"/>`; })}</svg>`);
  kit.put(boat, W * (wide ? .72 : .5), H * (wide ? .995 : .893), wide ? 118 : 142);
  const panes = svg.$$('.s-pane'), streaks = svg.$$('.s-streak'), order2 = [...mine].sort((a, b) => a - b), done = new Set(), gone = hint(kit, 'side', wide ? zone.x + zone.w * .5 : W * .5, shore - (wide ? 70 : 118));
  let sound = 0, over = false, number = null, last = null;
  const light = i => { if (done.has(i)) return false; done.add(i); panes[i].classList.add('on'); streaks[i].classList.add('on'); return true; };
  const count_ = () => { const words = say(total * done.size / count); if (!number) { kit.say(''); number = kit.foil(words); } else kit.recount(number, words); };
  function wipe(event) {
    const [px, py] = kit.spot(event), from = last || [px, py]; last = [px, py]; let some = false;
    for (const i of order2) { if (done.has(i)) continue; const [wx, wy] = windows[i], dx = px - from[0], dy = py - from[1], long = dx * dx + dy * dy, t = long ? limit(((wx - from[0]) * dx + (wy - from[1]) * dy) / long) : 0; if (Math.hypot(wx - from[0] - dx * t, wy - from[1] - dy * t) < 30) some = light(i) || some; }
    if (!some) return;
    gone(); count_();
    if (performance.now() - sound > 60) { sound = performance.now(); kit.ding(done.size % 13, .13); }
    if (!over && done.size >= count * .82) finish();
  }
  function finish() {
    over = true;
    order2.filter(i => !done.has(i)).forEach((i, k) => kit.after(k * 26, () => { light(i); count_(); }));
    kit.after(620, () => {
      mood(rider, 'glad', 4000); hop(rider, 14);
      // The nearest lit window in the middle is where the next page is.
      const {scale} = kit.view, best = order2.map(i => windows[i]).sort((a, b) => Math.hypot(a[0] - W * (wide ? .69 : .5), a[1] - shore + 100) - Math.hypot(b[0] - W * (wide ? .69 : .5), b[1] - shore + 100))[0];
      kit.exit(() => ({x: (best[0] - best[2] / 2) * scale, y: (best[1] - best[3] / 2) * scale, width: best[2] * scale, height: best[3] * scale}));
      kit.done({foil: say(total), big: total === 1 ? 'puzzel' : 'puzzels', small: 'De hele gracht is wakker, en dat komt door jou.', party: ['#ffd97a', '#fff6d8', '#ffb0c4']});
    });
  }
  drag(kit.node, {down(event) { last = null; wipe(event); }, move: wipe});
  if (!kit.calm) { kit.sky.fx.pour(400, 5, () => ({kind: 'smoke', x: Math.random() * innerWidth, y: -8, vy: 26 + Math.random() * 34, sway: 22, size: .28 + Math.random() * .42, life: 26, color: '#fff', alpha: .85})); kit.sky.wake(); kit.onEnd(() => kit.sky.fx.clear()); }
}};
// What stands behind a lit window.
const inside = [
  () => '', () => '',
  (x, y) => `<path d="M${n(x - 4)} ${n(y)}q-1-5 1-6l-1-4 3 2h2l3-2-1 4q3 2 1 6Z" fill="#5b2a2e"/>`,
  (x, y) => `<path d="M${n(x)} ${n(y - 13)}l4 6h-2l3 5h-10l3-5h-2Z" fill="#2f7a4f"/><circle cx="${n(x)}" cy="${n(y - 13)}" r="1.300" fill="#e8384f"/>`,
  (x, y) => `<path d="M${n(x - 5)} ${n(y - 21)}q4 6 1 14M${n(x + 5)} ${n(y - 21)}q-4 6-1 14" stroke="#c0394a" stroke-width="2.600" fill="none" opacity=".75"/>`,
  (x, y) => `<path d="M${n(x - 2)} ${n(y)}v-4h4v4ZM${n(x)} ${n(y - 4)}q-5-3-4-7 4 1 4 6 0-6 4-8 1 6-4 9Z" fill="#7a3f2e"/>`,
  (x, y) => `<circle cx="${n(x)}" cy="${n(y - 9)}" r="2.600" fill="#fff8d8"/><path d="M${n(x)} ${n(y - 21)}v9" stroke="#7a3f2e" stroke-width="1"/>`
];

// ---------- The tower of boards ----------
const woods = [['#f2c48a', '#d9965a', '#b87441'], ['#ffe0ae', '#e8b373', '#c98d4f']], tiles = ['#ff7a6b', '#ffd05a', '#6fc6f0', '#c79bf0', '#7fd38f', '#ff9fc0'];
// A pile of three boards, seen a little from above. 0, 0 is the middle of the front, on top.
const boards = (i, w = 128, h = 34) => { const [light, side, dark] = woods[i % 2], seven = w / 7; return `<path d="M${-w / 2} 0 ${-w / 2 + 13}-17H${w / 2 - 13}L${w / 2} 0Z" fill="${light}"/>${each(14, k => { const c = k % 7, row = Math.floor(k / 7), y1 = -15.5 + row * 7.6, y2 = y1 + 6.6, at = y => (w / 2 - 5) * (1 - (-y / 17) * .16) * 2 / 7; return `<path d="M${n((c - 3.5) * at(y1) + .8)} ${n(y1)}h${n(at(y1) - 1.6)}L${n((c - 2.5) * at(y2) - .8)} ${n(y2)}h${n(-at(y2) + 1.6)}Z" fill="${tiles[(k * 5 + i * 2 + row) % 6]}"/>`; })}
  ${each(3, k => `<rect x="${n(-w / 2 + (k % 2) * 1.500)}" y="${n(k * h / 3)}" width="${n(w - (k % 2) * 3)}" height="${n(h / 3 - .6)}" rx="2.500" fill="${side}"/><path d="M${n(-w / 2 + 3)} ${n(k * h / 3 + 2)}h${n(w - 6)}" stroke="${light}" stroke-width="2" stroke-linecap="round"/><path d="M${n(-w / 2 + 2)} ${n(k * h / 3 + h / 3 - 1.500)}h${n(w - 4)}" stroke="${dark}" stroke-width="1.800"/>`)}${each(7, k => `<rect x="${n(-w / 2 + k * seven + 4.500)}" y="${n(h / 3 + 3)}" width="${n(seven - 9)}" height="${n(h / 3 - 6)}" rx="1.500" fill="${tiles[(k * 5 + i) % 6]}"/>`)}
  <path d="M${n(-w * .3)}-17v3L${n(-w * .33)} 0V${h}h11V0L${n(-w * .3 + 9)}-17Z" fill="#e8384f"/><path d="M${n(-w * .33)} 0h11v${h}h-11Z" fill="#b8203c" opacity=".35"/><path d="M${n(-w * .33 + 5.500)}-14q-14-12-15-2 1 6 15 2 14-12 15-2-1 6-15 2Z" fill="#ff5d70"/>`; };
// What the tower is compared with: every drawing is 100 high and stands on 0.
const things = {
  'een springende kat': k => `<path d="M-26-4q26 9 52 0" stroke="#fff" stroke-width="4" fill="none" opacity=".7" stroke-linecap="round"/><image href="${k}" x="-36" y="-100" width="72" height="72"/><path d="M-14-22v10M0-20v14M14-22v10" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8"/>`,
  'een deur': () => '<path d="M-27 0V-100H27V0Z" fill="#fff3df"/><path d="M-21 0V-94H21V0Z" fill="#1f8a7a"/><path d="M-15-86h12v28h-12ZM3-86h12v28H3ZM-15-50h12v14h-12ZM3-50h12v14H3Z" fill="#17695e"/><circle cx="15" cy="-44" r="3" fill="#ffd05a"/><path d="M-10 0V-18q0-9 10-9t10 9V0Z" fill="#fff3df"/><path d="M-7-1V-17q0-7 7-7t7 7V-1Z" fill="#35242f"/><circle cx="-3" cy="-11" r="1.500" fill="#fff"/><circle cx="3" cy="-11" r="1.500" fill="#fff"/>',
  'een giraf': () => '<path d="M-20 0V-38M-10 0V-34M8 0V-34M18 0V-38" stroke="#e8a23c" stroke-width="5.500" stroke-linecap="round"/><path d="M-24-34Q-26-50-8-50H8L16-86 26-87 22-46Q24-30 10-30H-14Q-23-30-24-34Z" fill="#ffc75a"/><path d="M14-84Q14-98 24-98 36-97 40-88 40-83 32-83L22-82Z" fill="#ffc75a"/><path d="M19-97V-104M26-98V-104" stroke="#a5602e" stroke-width="2.600" stroke-linecap="round"/><circle cx="26" cy="-92" r="1.800" fill="#35242f"/><g fill="#c97a33"><ellipse cx="-14" cy="-42" rx="4.500" ry="3.600"/><ellipse cx="-2" cy="-37" rx="4" ry="3"/><ellipse cx="7" cy="-45" rx="4" ry="3.500"/><ellipse cx="14" cy="-36" rx="3" ry="2.600"/><ellipse cx="16" cy="-58" rx="2.800" ry="3.600"/><ellipse cx="21" cy="-69" rx="2.600" ry="3.400"/><ellipse cx="19" cy="-79" rx="2.300" ry="2.800"/></g><path d="M-24-38q-8 6-6 16" stroke="#e8a23c" stroke-width="2.600" fill="none"/>',
  'een huis': () => '<path d="M-46 0V-52H46V0Z" fill="#fff3df"/><path d="M-54-50 0-100 54-50Z" fill="#e0564a"/><path d="M24-78V-98H36V-67Z" fill="#b8433b"/><path d="M-9 0V-28H9V0Z" fill="#2f6fae"/><path d="M-38-42h20v20h-20ZM18-42h20v20H18Z" fill="#8fd3f5"/><path d="M-28-42v20M-38-32h20M28-42v20M18-32h20" stroke="#fff" stroke-width="2.500"/><circle cy="-68" r="8" fill="#8fd3f5" stroke="#fff" stroke-width="2.500"/>',
  'een vuurtoren': () => '<path d="M-90-92 0-86 90-104V-68L0-82-90-74Z" fill="#fff6c8" opacity=".55"/><path d="M-17 0-10-78H10L17 0Z" fill="#fff"/><path d="M-15.500-16-14-32H14L15.500-16ZM-12.500-48-11-64H11L12.500-48Z" fill="#e8384f"/><path d="M-14-78h28v-4h-28Z" fill="#35424f"/><path d="M-8-82V-93H8V-82Z" fill="#ffe08a"/><path d="M-11-93 0-101 11-93Z" fill="#e8384f"/><path d="M-4 0V-10q4-5 8 0V0Z" fill="#35424f"/>',
  'een kerktoren': () => '<path d="M-17 0V-60H17V0Z" fill="#c98d6b"/><path d="M0-60H17V0H0Z" fill="#b57857"/><path d="M-20-60 0-100 20-60Z" fill="#4d6a8a"/><path d="M0-100V-108M-3-105h6" stroke="#ffd05a" stroke-width="2"/><circle cy="-48" r="7.500" fill="#fff8ea"/><path d="M0-48v-5M0-48h4" stroke="#35242f" stroke-width="1.600"/><path d="M-9-14V-32q4-6 8 0v18ZM2-14V-32q4-6 8 0v18Z" fill="#5a3b45"/><path d="M-6 0V-9q6-6 12 0V0Z" fill="#5a3b45"/>',
  'een reuzenrad': () => `<path d="M0-54-26 0M0-54 26 0M-34 0H34" stroke="#fff" stroke-width="4" stroke-linecap="round"/><g class="t-wheel" style="transform-origin:0 -54px"><circle cy="-54" r="42" fill="none" stroke="#fff" stroke-width="3.500"/><circle cy="-54" r="34" fill="none" stroke="#fff" stroke-width="1.600"/>${each(8, i => { const a = i * Math.PI / 4; return `<path d="M0-54L${n(Math.cos(a) * 42)} ${n(-54 + Math.sin(a) * 42)}" stroke="#fff" stroke-width="1.600"/><circle cx="${n(Math.cos(a) * 42)}" cy="${n(-54 + Math.sin(a) * 42)}" r="6.500" fill="${tiles[i % 6]}"/>`; })}</g><circle cy="-54" r="5" fill="#ffd05a"/>`,
  'het Vrijheidsbeeld': () => '<path d="M-20 0V-22H20V0ZM-15-22V-34H15V-22Z" fill="#d9b48a"/><path d="M-13-34Q-14-58-8-68H8Q15-56 13-34Z" fill="#7cc4a6"/><path d="M-4-66-3-34M4-66 5-34" stroke="#57a487" stroke-width="2"/><circle cy="-74" r="7" fill="#8fd6b8"/><path d="M-7-77-11-84M-3-80-5-88M3-80 5-88M7-77 11-84" stroke="#8fd6b8" stroke-width="2.200" stroke-linecap="round"/><path d="M8-66Q18-72 17-88" stroke="#7cc4a6" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M13-88h8l-2 5h-4Z" fill="#ffd05a"/><path d="M17-100q6 6 0 12-6-6 0-12Z" fill="#ffb12e"/><path d="M-13-56h7v11h-7Z" fill="#57a487"/>',
  'de Domtoren': () => '<path d="M-17 0V-34H17V0ZM-14-36V-64H14V-36Z" fill="#d6b48c"/><path d="M0 0V-34H17V0ZM0-36V-64H14V-36Z" fill="#c29d74"/><path d="M-19-34h38v-3h-38ZM-16-64h32v-3h-32Z" fill="#8f6f52"/><path d="M-9-67V-86L0-100 9-86V-67Z" fill="#d6b48c"/><path d="M-6-68V-82q3-4 5 0v14ZM1-68V-82q3-4 5 0v14ZM-10-40V-56q4-5 8 0v16ZM2-40V-56q4-5 8 0v16ZM-12-5V-24q5-6 10 0V-5ZM2-5V-24q5-6 10 0V-5Z" fill="#6b4f45"/>'
};
const stapel = {id: 'stapel', on: '#fff', veil: '6 84 104', title: 'Al je puzzels op elkaar', text: '', act: 'Tik om te laten vallen', when: f => f.puzzles >= 8, leave: ['rise'], soon: f => [comma(heightOf(f.puzzles).metres), 'goud'], play(kit) {
  const {W, H, wide, zone} = kit.view, land = wide ? H * .86 : H * .8, cx = wide ? zone.x + zone.w * .48 : W * .5, hook = wide ? 66 : H * .345, many = 8, high = 34, wideOne = 128, {metres, like} = heightOf(kit.f.puzzles), {scale} = kit.view, reach = wide ? zone.w * .33 : W * .3, mast = W - 24;
  const flower = (x, y, c) => `<g transform="translate(${n(x)} ${n(y)})"><path d="M0 0v-11" stroke="#2f8a5a" stroke-width="2"/><g fill="${c}"><circle cy="-15" r="3"/><circle cx="3.500" cy="-12" r="3"/><circle cx="-3.500" cy="-12" r="3"/></g><circle cy="-12.500" r="1.900" fill="#ffe27a"/></g>`, roll = dice(77);
  const lattice = (x, y1, y2, w) => `<path d="M${n(x - w / 2)} ${n(y1)}V${n(y2)}M${n(x + w / 2)} ${n(y1)}V${n(y2)}${each((y2 - y1) / w, i => `M${n(x - w / 2)} ${n(y1 + i * w)}L${n(x + w / 2)} ${n(y1 + i * w + w)}M${n(x + w / 2)} ${n(y1 + i * w)}L${n(x - w / 2)} ${n(y1 + i * w + w)}M${n(x - w / 2)} ${n(y1 + i * w)}h${w}`)}" stroke="#f29a1f" stroke-width="3" fill="none"/>`;
  const meadow = `<path d="M-900 ${n(land - 14)}Q${n(W * .2)} ${n(land - 34)} ${n(W * .55)} ${n(land - 8)}T${n(W + 900)} ${n(land - 20)}V${n(H + 900)}H-900Z" fill="#58b87a"/><path d="M-900 ${n(land + 16)}Q${n(W * .3)} ${n(land - 4)} ${n(W * .7)} ${n(land + 14)}T${n(W + 900)} ${n(land + 6)}V${n(H + 900)}H-900Z" fill="#3f9f68"/>${each(16, i => flower(roll() * W, land + 34 + roll() * (H - land - 30), ['#ff8fb0', '#fff', '#ffd05a', '#b79bff'][i % 4]))}${each(9, i => grass(roll() * W, land + 24 + roll() * (H - land), .6 + roll() * .4, '#2f8a5a'))}`;
  const svg = kit.draw(`<defs>${fade('tSky', [[0, '#1592b8'], [.35, '#5fc9cf'], [.62, '#c5efd6'], [.8, '#fff1c4']])}${fade('tHigh', [[0, '#0b1444'], [.5, '#27479c'], [1, '#5f9ad8']])}${glow('tSun', '#fffbe0', 1)}${fade('tCrane', [[0, '#ffd766'], [1, '#f29a1f']])}</defs>
    <path d="M0 0h${W}v${H}H0Z" fill="url(#tSky)"/><g class="t-high"><path d="M0 0h${W}v${H}H0Z" fill="url(#tHigh)"/>${stars(W * .16, W, H * .5, 13)}</g><circle cx="${n(W * .1)}" cy="${n(H * (wide ? .3 : .46))}" r="130" fill="url(#tSun)"/><circle cx="${n(W * .1)}" cy="${n(H * (wide ? .3 : .46))}" r="30" fill="#fff9d6"/>
    <g class="t-air"><g class="yr-drift">${cloud(W * .82, H * .44, .74, '#fff', '#c9eee6', 2)}${cloud(W * .1, H * .56, .92, '#fff', '#c9eee6', 5)}${cloud(W * .3, H * -.05, .9, '#fff', '#a9dfe0', 9)}</g></g>
    <g class="t-far"><path d="M-300 ${n(land)}V${n(land - 58)}l40-20 40 26v-46h22v34l44-24v-40l10-22 10 22v44l50-20 36 22v-60h26v50l44-26 48 30v-30h30v40l46-24 50 22v-54h20v50l50-10 60-30 60 20 80-10V${n(land)}Z" fill="#8fd3c4"/><path d="M-300 ${n(land + 8)}V${n(land - 24)}q60-40 130-14t130-10 140 8 150-6 140 6 200-10V${n(land + 8)}Z" fill="#74c5a4"/></g>
    <g class="t-world">${meadow}<ellipse cx="${n(cx)}" cy="${n(land + 6)}" rx="86" ry="11" fill="#1f6b4c" opacity=".45"/><g class="t-pile"></g></g>
    <g class="t-final"></g>
    <g class="t-crane">${lattice(mast, hook - 52, H + 20, 17)}<path d="M${n(mast - 13)} ${n(hook - 54)}h26v-22h-26Z" fill="#e8384f"/><path d="M${n(mast - 9)} ${n(hook - 72)}h13v12h-13Z" fill="#bfeaff"/><path d="M${n(mast)} ${n(hook - 108)}L${n(cx - reach - 56)} ${n(hook - 60)}M${n(mast)} ${n(hook - 108)}L${n(mast + 50)} ${n(hook - 60)}" stroke="#35242f" stroke-width="2"/><path d="M${n(mast)} ${n(hook - 110)}v52" stroke="#f29a1f" stroke-width="6"/><path d="M${n(cx - reach - 66)} ${n(hook - 62)}H${n(W + 30)}v12H${n(cx - reach - 66)}Z" fill="url(#tCrane)"/><path d="${each((mast - cx + reach + 60) / 14, i => `M${n(cx - reach - 62 + i * 14)} ${n(hook - 51)}l7-10 7 10`)}" stroke="#c9780f" stroke-width="1.800" fill="none"/></g>
    <g class="t-hang"><g class="t-trolley"><rect x="-17" y="${n(hook - 53)}" width="34" height="10" rx="3" fill="#35242f"/><circle cx="-10" cy="${n(hook - 42)}" r="4" fill="#5a4553"/><circle cx="10" cy="${n(hook - 42)}" r="4" fill="#5a4553"/></g></g><g class="t-new"><g class="t-ropes"><path class="t-rope" d="" stroke="#35242f" stroke-width="2.600"/><path d="M-9-37q-1 9 9 9t9-9M0-28v-14" stroke="#35242f" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M0-32-52-6M0-32 52-6" stroke="#35242f" stroke-width="2.200"/></g><g class="t-block"></g></g>`);
  const world = svg.$('.t-world'), pile = svg.$('.t-pile'), fresh = svg.$('.t-new'), block = svg.$('.t-block'), ropes = svg.$('.t-ropes'), rope = svg.$('.t-rope'), hang = svg.$('.t-hang'), far = svg.$('.t-far'), air = svg.$('.t-air'), final = svg.$('.t-final');
  const other = kit.f.cats.find(({id}) => id !== kit.f.mineId), mine = kit.put(wholeCat(kit.f.mine), wide ? zone.x + 34 : W * .15, land + (wide ? 34 : 46), wide ? 62 : 80), friend = other && kit.put(wholeCat(other.file, {pose: 'cheer'}), wide ? W - 84 : W * .8, land + (wide ? 38 : 52), wide ? 56 : 70), crowd = [mine, friend].filter(Boolean), gone = hint(kit, 'tap', cx + 8, land - 74);
  let count = 0, top = cx, x = cx, y = 0, fall = 0, wait = .3, over = false, camera = 0, lean = 0, speed = 0;
  const start = hook + 26, ground = () => land - 2 - (count + 1) * high, next = () => { block.innerHTML = boards(count); fall = 0; wait = .22; y = start; ropes.style.opacity = 1; };
  function drop() { if (over || fall || wait > 0) return; gone(); fall = 1; ropes.style.opacity = 0; kit.hit('whoosh', 62, {vol: .1}); }
  kit.loop((dt, time) => {
    const lift = Math.max(0, count * high - (land - start - 92 - high));
    camera += (lift - camera) * Math.min(1, dt * 5);
    // After a landing the tower leans a little and comes back.
    speed += (-lean * 90 - speed * 5) * dt; lean += speed * dt;
    if (over) return;
    world.setAttribute('transform', `translate(0 ${n(camera)})`); pile.setAttribute('transform', `rotate(${lean.toFixed(2)} ${n(cx)} ${n(land)})`);
    far.setAttribute('transform', `translate(0 ${n(camera * .4)})`); air.setAttribute('transform', `translate(0 ${n(camera * .7)})`);
    for (const one of crowd) one.style.marginTop = camera * scale + 'px';
    wait -= dt;
    if (!fall) { x = cx + Math.sin(time * (1.75 + count * .13)) * reach; y = start; }
    else {
      fall += dt * 1500; y += fall * dt;
      const goal = ground() + camera;
      if (y >= goal) {
        if (count && Math.abs(x - top) > wideOne * .7) {
          kit.play('miss'); const side = x > top ? 1 : -1; block.animate([{transform: 'none'}, {transform: `translate(${side * 70}px, 320px) rotate(${side * 130}deg)`}], {duration: 620, fill: 'forwards', easing: 'ease-in'}).finished.then(move => { move.cancel(); if (!over) next(); });
          kit.say('Oeps!', 'Die lag ernaast. Nog een keer.'); fall = 0; wait = 9; y = goal; fresh.setAttribute('transform', `translate(${n(x)} ${n(y)})`); shake(mine.head); return;
        }
        pile.insertAdjacentHTML('beforeend', `<g transform="translate(${n(x)} ${n(ground())})"><g class="t-lands">${boards(count)}</g></g>`);
        speed += count ? (x - top) * .5 : 0; top = x; count++;
        kit.hit('thud', 58, {vol: .32}); kit.ding(count, .2); kit.pop([x * scale, (y + high) * scale], 'puff', 9, ['#fff', '#f2dcc0'], {speed: 130, up: 20, g: 60, size: .8});
        for (const one of crowd) hop(one.head, 7);
        if (count === many) return finish();
        next();
      }
    }
    if (wait > 3) return;
    fresh.setAttribute('transform', `translate(${n(x)} ${n(y)})`); hang.setAttribute('transform', `translate(${n(x)} 0)`); rope.setAttribute('d', `M0-42V${n(hook - 40 - y)}`);
  });
  function finish() {
    over = true; fresh.remove(); hang.remove();
    // Step back: what you stacked is only the top. Next to it stands what it is higher than, and what is still higher.
    const room = land - (wide ? 70 : H * .37), at = Object.keys(things), low = at.indexOf(like), table = [1, 2, 5.5, 9, 18, 30, 50, 93, 112], up = low + 1 < at.length ? low + 1 : -1, tallest = Math.max(metres, up >= 0 ? Math.min(table[up], metres * 1.5) : 0), k = room / tallest, wideT = Math.max(20, Math.min(46, .42 * k)), slab = Math.max(3.2, .1 * k), slabs = Math.round(metres * k / slab), base = wide ? cx : W * .46, tall = slabs * slab;
    const tower = each(slabs, i => { const dx = Math.sin(i * 1.7) * wideT * .05 + Math.sin(i * .23) * wideT * .07, y = land - (i + 1) * slab; return `<rect x="${n(base - wideT / 2 + dx)}" y="${n(y)}" width="${n(wideT)}" height="${n(slab + .3)}" rx="${n(Math.min(2, slab * .3))}" fill="${tiles[i * 5 % 6]}"/><path d="M${n(base + wideT * .22 + dx)} ${n(y)}h${n(wideT * .28)}v${n(slab)}h${n(-wideT * .28)}Z" fill="#35242f" opacity=".14"/>`; });
    const thing = (i, x) => i < 0 ? '' : `<g transform="translate(${n(x)} ${n(land + 2)}) scale(${at[i] === 'een giraf' && x > base ? -1 : 1} 1) scale(${(table[i] * k / 100).toFixed(3)})">${things[at[i]](kit.f.mine)}</g>`, step = metres > 40 ? 20 : metres > 15 ? 5 : 1;
    final.innerHTML = `${thing(up, base + (at[up] === 'een giraf' ? 26 * table[up] * k / 100 + 62 : wide ? 118 : W * .36))}${thing(low, base - (wide ? 112 : W * .28))}<ellipse cx="${n(base)}" cy="${n(land + 3)}" rx="${n(wideT * .9)}" ry="6" fill="#1f6b4c" opacity=".45"/>${tower}<g stroke="#fff" stroke-width="2.400" stroke-linecap="round"><path d="M${n(base + wideT * .5 + 13)} ${n(land)}V${n(land - tall)}"/>${each(metres / step + 1, i => `<path d="M${n(base + wideT * .5 + 13)} ${n(land - i * step * k)}h${i % 5 ? 6 : 11}"/>`)}<path d="M${n(base + wideT * .5 + 6)} ${n(land - tall)}h14"/></g><image class="t-king" href="${kit.f.mine}" x="${n(base - 25)}" y="${n(land - tall - 44)}" width="50" height="50"/>`;
    pile.innerHTML = ''; svg.$('.t-crane').classList.add('goes'); mine.classList.add('t-out'); if (friend) friend.style.zIndex = 1;
    const from = wideOne / wideT; final.style.transformOrigin = `${base}px ${land}px`; world.setAttribute('transform', ''); far.setAttribute('transform', ''); air.setAttribute('transform', '');
    for (const one of crowd) { one.style.marginTop = 0; if (!kit.calm) one.animate([{opacity: 0}, {opacity: 0, offset: .6}, {opacity: 1}], {duration: 1200}); }
    final.animate([{transform: `translateY(${n(camera)}px) scale(${n(from)})`}, {transform: 'none'}], {duration: kit.calm ? 1 : 1300, easing: 'cubic-bezier(.6,0,.2,1)', fill: 'backwards'});
    kit.node.style.setProperty('--high', smooth(12, 90, metres)); kit.hit('harp', 60, {vol: .3}); [0, 2, 4, 7, 9].forEach((step, i) => kit.after(180 + i * 190, () => kit.ding(step, .2)));
    kit.after(kit.calm ? 0 : 1250, () => { kit.pop([base * scale, (land - tall - 24) * scale], 'star', 26, ['#ffd34f', '#fff', '#ff9fc0'], {speed: 300}); kit.done({foil: comma(metres), big: 'meter hoog', small: 'Als elk bord 10 centimeter dik is.' + (like ? ' Hoger dan ' + like + '!' : '')}); });
  }
  kit.node.addEventListener('pointerdown', drop); next();
}};

// ---------- The little planet ----------
const timeOf = minutes => {
  if (minutes < 60) return {foil: String(minutes), big: minutes === 1 ? 'minuut' : 'minuten'};
  const hours = Math.floor(minutes / 60), rest = minutes % 60, name = hours === 1 ? 'uurtje' : 'uur';
  return {foil: say(hours), big: rest ? name + ' en ' + rest + (rest === 1 ? ' minuut' : ' minuten') : name};
};
const tijd = {id: 'tijd', on: '#fff', veil: '20 74 160', title: 'Zo lang was jij aan het puzzelen', text: '', act: 'Houd je vinger op de planeet', when: f => f.minutes >= 2, leave: ['iris', '#fff3b8', '#ffb347'], soon: () => ['0123456789', 'goud', '10'], play(kit) {
  const {W, H, wide, zone, scale} = kit.view, cx = wide ? zone.x + zone.w * .5 : W * .5, r = wide ? H * .4 : Math.min(W * .5, 210), cy = wide ? H * 1.02 : H * .85, orbit = r + (wide ? 74 : 128), roll = dice(57);
  // Everything on the planet stands on its edge: a turn, and then up.
  const on = (turn, inner) => `<g transform="translate(${n(cx)} ${n(cy)}) rotate(${turn}) translate(0 ${n(-r + 3)})">${inner}</g>`;
  const pine = (s, snow) => `<g transform="scale(${s})"><path d="M-3 4V-8h6V4Z" fill="#6b4434"/><path d="M0-62 17-32H9L24-8H-24L-9-32H-17Z" fill="#2f8a6b"/><path d="M0-62 17-32H9L24-8H4Z" fill="#23705a"/>${snow ? '<path d="M0-62 9-46q-9 6-18 0Z" fill="#fff"/>' : ''}</g>`;
  const ball = (s, fill = '#f49ab5') => `<g transform="scale(${s})"><path d="M-3 4V-22h6V4Z" fill="#6b4434"/><circle cy="-38" r="21" fill="${fill}"/><circle cx="-6" cy="-44" r="12" fill="#fff" opacity=".25"/></g>`;
  const cottage = `<path d="M-26 4V-28H26V4Z" fill="#fff3df"/><path d="M-32-26 0-54 32-26Z" fill="#e0564a"/><path d="M12-42V-60h9v26Z" fill="#b8433b"/><path d="M-6 4V-14q6-7 12 0V4Z" fill="#7a4a35"/><path d="M-21-20h11v11h-11ZM10-20h11v11H10Z" fill="#6f8fd0"/><path class="z-lamp" d="M-21-20h11v11h-11ZM10-20h11v11H10Z" fill="#ffd97a"/><circle class="z-lamp" cy="-14" r="44" fill="url(#zLamp)"/>`;
  const mill = `<path d="M-13 4-8-40H8L13 4Z" fill="#fff3df"/><path d="M-11-40Q-8-54 0-55 8-54 11-40Z" fill="#c0394a"/><path d="M-3 4V-7q3-4 6 0V4Z" fill="#7a4a35"/><rect class="z-lamp" x="-3" y="-30" width="6" height="7" fill="#ffd97a"/><g class="r-sails" style="transform-origin:0 -44px">${each(4, i => `<g transform="rotate(${i * 90 + 30} 0 -44)"><path d="M0-44V-84" stroke="#5a3b45" stroke-width="2.600"/><path d="M2-80h9v32H2Z" fill="#fff" stroke="#5a3b45" stroke-width="1.200"/></g>`)}<circle cy="-44" r="3" fill="#5a3b45"/></g>`;
  const post = `<path d="M-2 4V-40h4V4Z" fill="#35242f"/><circle class="z-lamp" cy="-46" r="34" fill="url(#zLamp)"/><path d="M-6-40-7-52H7L6-40Z" fill="#ffe9a8"/><path d="M-9-51 0-59 9-51Z" fill="#35242f"/>`;
  // Stars that stand still become trails while the time runs: long bows around the same middle.
  const trails = each(wide ? 58 : 74, i => { const far = orbit * .72 + roll() * (H * .95), from = roll() * 360, at = Math.PI * 2 * far; return `<circle class="z-trail" cx="${n(cx)}" cy="${n(cy)}" r="${n(far)}" style="--long:${n(at)};transform:rotate(${n(from)}deg);transform-origin:${n(cx)}px ${n(cy)}px" stroke="${['#fff', '#ffe9b0', '#b9c8ff', '#ffc4dc'][i % 4]}" stroke-width="${n(1 + roll() * 1.7)}" opacity="${n(.45 + roll() * .5)}"/>`; });
  const svg = kit.draw(`<defs>${fade('zDay', [[0, '#2b8ee0'], [.5, '#8fd3f5'], [.85, '#fdf0c8']])}${fade('zDusk', [[0, '#5b3a9c'], [.4, '#e0668f'], [.72, '#ffb56b'], [1, '#ffe39a']])}${fade('zDark', [[0, '#070a2b'], [.5, '#1b2163'], [1, '#4b4298']])}${glow('zSunny', '#fff4c0', 1)}${glow('zMoony', '#cfd8ff', .8)}${glow('zLamp', '#ffcf6a', .75)}${orb('zEarth', [[0, '#8fdc8a'], [.7, '#58b87a'], [1, '#358a6b']], 'cx=".38" cy=".18" r=".9"')}${orb('zAir', [[.86, '#fff', 0], [.9, '#d8f3ff', .55], [1, '#d8f3ff', 0]])}<clipPath id="zIn"><circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}"/></clipPath></defs>
    <path d="M0 0h${W}v${H}H0Z" fill="url(#zDay)"/><path class="z-dusk" d="M0 0h${W}v${H}H0Z" fill="url(#zDusk)"/><g class="z-dark"><path d="M0 0h${W}v${H}H0Z" fill="url(#zDark)"/><g class="z-sky" fill="none" stroke-linecap="round">${trails}</g></g>
    <g class="z-sun"><circle r="150" fill="url(#zSunny)"/><path class="z-beams" d="${rays(0, 0, 76, 12, 0, .46)}" fill="#ffd75e"/><circle r="47" fill="#fff3c4"/><circle r="41" fill="#ffcf3f"/><path d="M-13-3q5-6 10 0M4-3q5-6 10 0M-7 9q7 8 15 0" stroke="#c9780f" stroke-width="3.500" stroke-linecap="round" fill="none"/><circle cx="-19" cy="7" r="5" fill="#ff9d5c" opacity=".7"/><circle cx="20" cy="7" r="5" fill="#ff9d5c" opacity=".7"/></g>
    <g class="z-moon"><circle r="112" fill="url(#zMoony)"/>${moon(0, 0, 38)}<path d="M-15-2q5 5 10 0M5-2q5 5 10 0M-4 11q5 4 9 0" stroke="#b09a5c" stroke-width="3" stroke-linecap="round" fill="none"/></g>
    <g class="z-clouds">${[-52, 18, 66, 130, 205, 262].map((turn, i) => on(turn, `<g transform="translate(0 ${-orbit * (.14 + (i % 3) * .11)})">${cloud(0, 0, .42 + (i % 3) * .12, '#fff', '#d5e4f7', i + 2)}</g>`)).join('')}</g>
    <circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r * 1.12)}" fill="url(#zAir)"/>
    ${on(-64, pine(.9, true))}${on(-57, pine(.7))}${on(-45, cottage)}${on(-30, pine(.62, true))}${on(-23.5, post)}${on(25, ball(.7))}${on(32, ball(.9, '#ffb36b'))}${on(44, mill)}${on(57, pine(.9))}${on(65, ball(.8, '#f2788f'))}
    <circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" fill="url(#zEarth)"/><g clip-path="url(#zIn)"><path d="M${n(cx - r * .7)} ${n(cy - r * .74)}q${n(r * .3)} ${n(r * .1)} ${n(r * .34)} ${n(r * .32)}t${n(r * .42)} ${n(r * .2)} ${n(r * .1)} ${n(r * .5)}l${n(r * .24)}-${n(r * .02)}q${n(r * .1)}-${n(r * .4)}-${n(r * .1)}-${n(r * .56)}t-${n(r * .44)}-${n(r * .24)}-${n(r * .34)}-${n(r * .34)}Z" fill="#6cc4ee"/><path d="M${n(cx - r * .56)} ${n(cy - r * .66)}q${n(r * .2)} ${n(r * .1)} ${n(r * .24)} ${n(r * .24)}" stroke="#fff" stroke-width="4" opacity=".6" fill="none" stroke-linecap="round"/>
      ${each(26, i => { const a = -Math.PI / 2 + (roll() - .5) * 2.3, far = r * (.35 + roll() * .55); return i % 3 ? grass(cx + Math.cos(a) * far, cy + Math.sin(a) * far, .55, '#3d9a6a') : `<circle cx="${n(cx + Math.cos(a) * far)}" cy="${n(cy + Math.sin(a) * far)}" r="3.200" fill="${['#fff', '#ffd05a', '#ff9fc0'][i % 9 / 3]}"/>`; })}<circle class="z-shade" cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" fill="#141a55"/></g>`);
  // The bed stands on top, with your cat under a warm blanket.
  const bed = el('div', 'z-bed'), sleeper = cat(kit.f.mine), high = wide ? 122 : 158;
  bed.innerHTML = `<svg viewBox="0 0 200 150" aria-hidden="true"><path d="M22 60q0-46 78-46t78 46v64H22Z" fill="#a8623a"/><path d="M33 62q0-36 67-36t67 36v52H33Z" fill="#c67c4c"/><path d="M48 40v70M74 31v78M126 31v78M152 40v70" stroke="#a8623a" stroke-width="4"/><path d="M40 66q8-20 60-20t60 20q8 24-8 32H48Q32 90 40 66Z" fill="#fff"/><path d="M46 72q6-16 54-16t54 16" stroke="#d9dff2" stroke-width="4" fill="none" stroke-linecap="round"/></svg>`;
  bed.append(sleeper);
  bed.insertAdjacentHTML('beforeend', `<svg viewBox="0 0 200 150" aria-hidden="true"><g class="z-quilt"><path d="M18 104q4-16 30-14 24 8 52 8t52-8q26-2 30 14v24H18Z" fill="#fff"/><path d="M14 112q86 16 172 0v24q0 6-7 6H21q-7 0-7-6Z" fill="#e8506e"/><path d="M14 112q86 16 172 0v9q-86 16-172 0Z" fill="#ff8aa0"/>${each(7, i => `<path d="M${28 + i * 24} 135l3.500-7 3.500 7 7 1-5 5 1 5h-13l1-5-5-5Z" fill="#ffd97a"/>`)}</g><path d="M10 84h13v64H10Zm167 0h13v64h-13Z" fill="#8a4c2b"/><circle cx="16.500" cy="80" r="9" fill="#c67c4c"/><circle cx="183.500" cy="80" r="9" fill="#c67c4c"/><path d="M14 142h172v7H14Z" fill="#8a4c2b"/></svg>`);
  kit.put(bed, cx, cy - r + 9, high);
  const gone = hint(kit, 'press', cx + 6, cy - r * .62), sun = svg.$('.z-sun'), luna = svg.$('.z-moon'), beams = svg.$('.z-beams'), sky = svg.$('.z-sky'), clouds = svg.$('.z-clouds'), days = 2.5;
  kit.node.tabIndex = 0; kit.node.setAttribute('role', 'button'); kit.node.setAttribute('aria-label', 'Houd vast');
  let held = false, share = 0, pace = 0, beat = 0, over = false, number = null, trail = 0, rest = 0;
  const hold = on => { held = on && !over; if (on) gone(); };
  drag(kit.node, {down: () => hold(true), up: () => hold(false)});
  kit.node.onkeydown = event => { if (event.key === ' ' || event.key === 'Enter') { event.preventDefault(); hold(true); } }; kit.node.onkeyup = () => hold(false);
  kit.after(700, () => mood(sleeper, 'dozy', 0));
  kit.loop((dt, time) => {
    pace += ((held && !over ? 1 : 0) - pace) * Math.min(1, dt * 5);
    if (!over) share = Math.min(1, share + dt / 4.4 * pace);
    const angle = share * days * Math.PI * 2 - .3, put = (node, a, turn = 0) => node.setAttribute('transform', `translate(${n(cx + Math.sin(a) * orbit)} ${n(cy - Math.cos(a) * orbit)}) scale(${n((1 + pace * .12) * 100) / 100})`);
    put(sun, angle); put(luna, angle + Math.PI); beams.setAttribute('transform', `rotate(${n(time * 16)})`);
    const day = Math.cos(angle), dark = smooth(.35, -.45, day), dusk = Math.max(0, 1 - Math.abs(day - .05) * 1.7);
    kit.node.style.setProperty('--dark', dark.toFixed(3)); kit.node.style.setProperty('--dusk', dusk.toFixed(3));
    trail += ((held ? 1 : .02) - trail) * Math.min(1, dt * (held ? 1.6 : 1.1)); kit.node.style.setProperty('--trail', trail.toFixed(3));
    rest += dt * (2 + pace * 46); sky.style.transform = `rotate(${n(rest * .6)}deg)`; sky.style.transformOrigin = clouds.style.transformOrigin = `${n(cx)}px ${n(cy)}px`; clouds.style.transform = `rotate(${n(rest * .9)}deg)`;
    if (pace > .02 && !over) {
      const now = Math.max(1, Math.round(kit.f.minutes * share * share * (3 - 2 * share))), {foil, big} = timeOf(now);
      if (!number) { kit.say(''); number = kit.foil(foil); } else kit.recount(number, foil);
      kit.say(big, '', {quick: true});
    }
    if (held && !over && Math.floor(share * 26) !== beat) { beat = Math.floor(share * 26); kit.ding(beat % 14, .12); }
    if (share < 1 || over) return;
    over = true; held = false;
    const films = Math.round(kit.f.minutes / 120), songs = Math.max(1, Math.round(kit.f.minutes / 3)), {foil, big} = timeOf(kit.f.minutes);
    kit.exit(() => { const r = sun.getBoundingClientRect(); return [r.left + r.width / 2, Math.min(innerHeight, r.top + r.height / 2)]; });
    kit.done({foil, big, small: films > 1 ? 'Dat is net zo lang als ' + films + ' films achter elkaar.' : 'Dat is net zo lang als ' + songs + ' liedjes achter elkaar.', party: ['#ffe9b0', '#b9c8ff', '#fff', '#ffc4dc']});
  });
}};

// ---------- The race ----------
// The camera drives backwards in front of the car: the road runs away behind it.
const crowdShape = new Path2D('M-24-34-27-66-8-52H8L27-66 24-34Q31-6 20 2 42 8 45 60H-45Q-42 8-20 2-31-6-24-34Z'), hatShape = new Path2D('M-13-52 1-88 14-51Q0-46-13-52Z');
const racer = `<svg class="n-back" viewBox="0 0 260 190" aria-hidden="true"><g class="n-fire"><path d="M60 128Q34 96 40 60 58 92 74 104Z" fill="#ff7a2e"/><path d="M200 128Q226 96 220 60 202 92 186 104Z" fill="#ff7a2e"/><path d="M62 124Q46 102 48 82 60 100 72 108ZM198 124Q214 102 212 82 200 100 188 108Z" fill="#ffe27a"/></g><path d="M62 84Q130 34 198 84L190 108H70Z" fill="#7a1230"/><path d="M76 76Q130 34 184 76" fill="none" stroke="#dff6ff" stroke-width="7" stroke-linecap="round" opacity=".85"/></svg>`,
  hood = `<svg class="n-front" viewBox="0 0 260 190" aria-hidden="true"><defs>${fade('nBody', [[0, '#ff6b7d'], [.35, '#e8304f'], [1, '#9c1238']])}${fade('nChrome', [[0, '#ffffff'], [.5, '#b9c3dc'], [.55, '#6f7aa0'], [1, '#e6ecfa']])}${orb('nEye', [[0, '#fffdf0'], [.6, '#ffe27a'], [1, '#ffb12e']])}<clipPath id="nW1"><rect x="6" y="84" width="46" height="96" rx="17"/></clipPath><clipPath id="nW2"><rect x="208" y="84" width="46" height="96" rx="17"/></clipPath></defs>
  <ellipse cx="130" cy="180" rx="124" ry="11" fill="#140a2c" opacity=".55"/><path d="M40 118H220v18H40Z" fill="#3a1d3c"/>${[1, 2].map(side => `<g clip-path="url(#nW${side})"><rect x="${side === 1 ? 6 : 208}" y="84" width="46" height="96" fill="#241634"/><path class="n-tread" d="M${side === 1 ? 8 : 210} 60V210M${side === 1 ? 21 : 223} 66V210M${side === 1 ? 35 : 237} 60V210M${side === 1 ? 49 : 251} 66V210" stroke="#4d3a66" stroke-width="9" stroke-dasharray="11 7"/><rect x="${side === 1 ? 6 : 208}" y="84" width="9" height="96" fill="#fff" opacity=".12"/></g>`).join('')}
  <path d="M46 156Q34 112 68 92 128 66 192 92 226 112 214 156 208 168 196 168H64Q52 168 46 156Z" fill="url(#nBody)"/><path d="M68 92Q128 66 192 92 200 98 204 106 130 82 56 106 60 98 68 92Z" fill="#ff9aa6" opacity=".75"/><path d="M112 78Q130 75 148 78L156 168H104Z" fill="#fff3df"/><path d="M121 77H139L143 168H117Z" fill="#e8304f"/>
  <path d="M66 92 60 60 90 82ZM194 92 200 60 170 82Z" fill="#e8304f"/><path d="M69 86 66 69 82 81ZM191 86 194 69 178 81Z" fill="#ffb3c0"/><g class="n-lamps"><circle cx="82" cy="118" r="30" fill="#fff0b0" opacity=".35"/><circle cx="178" cy="118" r="30" fill="#fff0b0" opacity=".35"/></g><circle cx="82" cy="118" r="21" fill="url(#nChrome)"/><circle cx="178" cy="118" r="21" fill="url(#nChrome)"/><circle cx="82" cy="118" r="16" fill="url(#nEye)"/><circle cx="178" cy="118" r="16" fill="url(#nEye)"/><ellipse cx="82" cy="118" rx="4.500" ry="12" fill="#35242f"/><ellipse cx="178" cy="118" rx="4.500" ry="12" fill="#35242f"/><circle cx="76" cy="111" r="4" fill="#fff"/><circle cx="172" cy="111" r="4" fill="#fff"/>
  <path d="M123 120h14l-7 8Z" fill="#35242f"/><path d="M130 128v5q-8 9-16 1M130 133q8 9 16 1" stroke="#35242f" stroke-width="3.500" fill="none" stroke-linecap="round"/><path d="M46 150Q130 166 214 150L210 170Q130 184 50 170Z" fill="url(#nChrome)"/><rect x="101" y="146" width="58" height="27" rx="6" fill="#fff"/><rect x="101" y="146" width="58" height="27" rx="6" fill="none" stroke="#35242f" stroke-width="3"/><text x="130" y="167" font-family="Gabarito, sans-serif" font-weight="900" font-size="22" text-anchor="middle" fill="#35242f">2026</text><path d="M36 128l-26-6M38 138l-28 4M224 128l26-6M222 138l28 4" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".85"/></svg>`;
const snel = {id: 'snel', on: '#fff', veil: '50 14 90', title: 'Op naar je snelste puzzel', text: '', act: 'Tik zo snel je kunt!', when: f => !!f.fastest, leave: ['flash', '#fff'], soon: f => [clockText(f.fastest.ms), 'goud'], play(kit) {
  const {W, H, wide, zone, scale} = kit.view, cx = wide ? zone.x + zone.w * .5 : W * .5, hy = wide ? H * .46 : H * .5, by = H + 40, road = wide ? W * .5 : W * .74, base = wide ? H * .97 : H * .855, roll = dice(12);
  const skyline = each(26, i => { const x = i * W / 24 - 12, h = 22 + roll() * (wide ? 58 : 84), w = W / 24 + 2; return `<path d="M${n(x)} ${n(hy + 4)}v${n(-h)}${i % 5 === 2 ? `l${n(w / 2)}-16 ${n(w / 2)} 16` : `h${n(w)}`}V${n(hy + 4)}Z" fill="#6b2a7e"/>${each(h / 11, k => roll() > .45 ? `<rect x="${n(x + 3 + roll() * (w - 8))}" y="${n(hy - 6 - k * 10)}" width="3" height="4" fill="#ffd97a" opacity=".85"/>` : '')}`; });
  kit.draw(`<defs>${fade('nSky', [[0, '#3b1a78'], [.2, '#7d2f9e'], [.36, '#e2508c'], [.47, '#ff9a5c'], [.52, '#ffd98a']])}${glow('nSun', '#ffe9a0', .95)}${fade('nBeam', [[0, '#fff', 0], [1, '#fff', .32]])}</defs><path d="M0 0h${W}v${H}H0Z" fill="url(#nSky)"/>${stars(W * .1, W, hy * .5, 19)}<circle cx="${n(cx)}" cy="${n(hy - 8)}" r="${n(W * .42)}" fill="url(#nSun)"/><circle cx="${n(cx)}" cy="${n(hy - 6)}" r="${wide ? 50 : 64}" fill="#fff1b8"/>
    ${[-1, 1].map(side => `<g class="n-search" style="transform-origin:${n(cx + side * W * .36)}px ${n(hy)}px;--turn:${side}"><path d="M${n(cx + side * W * .36)} ${n(hy)}l-34-${n(hy * .92)}h68Z" fill="url(#nBeam)"/></g>`).join('')}<g opacity=".8" class="yr-drift">${cloud(W * .08, hy - 176, .7, '#ff9fb0', '#c94f92', 2)}${cloud(W * .95, hy - 128, .55, '#ffb59b', '#d95f86', 6)}</g>${skyline}`);
  const canvas = el('canvas', 'yr-full'), ctx = canvas.getContext('2d'), sharp = Math.min(2, devicePixelRatio || 1);
  canvas.width = W * scale * sharp; canvas.height = H * scale * sharp; kit.node.append(canvas);
  const car = el('div', 'n-car'), rider = cat(kit.f.mine); car.innerHTML = racer; car.append(rider); car.insertAdjacentHTML('beforeend', hood); kit.put(car, cx, base, wide ? 190 : 248);
  const depth = d => 1 / (1 + d * .42), at = 1 / ((base - 8 - hy) / (by - hy)), mineD = (at - 1) / .42, finish = 62, tread = car.querySelectorAll('.n-tread'), gone = hint(kit, 'tap', cx + (wide ? 60 : 78), base - (wide ? 40 : 60));
  let speed = 0, place = 0, taps = 0, over = false, shown = false;
  const color = ['#ff7d92', '#ffd05a', '#7fd6a0', '#7cc6f0', '#c9a2ee'];
  function paint(time) {
    const k = scale * sharp; ctx.setTransform(k, 0, 0, k, 0, 0); ctx.clearRect(0, 0, W, H);
    const y = s => hy + (by - hy) * s, band = (d1, d2, left, right, fill) => { const a = depth(d1), b = depth(d2); ctx.fillStyle = fill; ctx.beginPath(); ctx.moveTo(cx + left * road * a, y(a)); ctx.lineTo(cx + right * road * a, y(a)); ctx.lineTo(cx + right * road * b, y(b) + .8); ctx.lineTo(cx + left * road * b, y(b) + .8); ctx.fill(); };
    ctx.fillStyle = '#4b1f6e'; ctx.fillRect(0, hy, W, H - hy);
    for (let i = 46; i >= 0; i--) {
      const step = 1.1, d2 = i * step + ((place % (step * 2)) + step * 2) % (step * 2) - step * 2, d1 = d2 + step, dark = i % 2 === 0; if (d1 <= 0) continue;
      const near = Math.max(0, d2);
      band(d1, near, -9, 9, dark ? '#4b1f6e' : '#572780'); band(d1, near, -1.12, 1.12, dark ? '#ff4f6d' : '#fff6ea'); band(d1, near, -1, 1, dark ? '#3a2863' : '#40306d');
      if (dark) { band(d1, near, -.36, -.32, '#ffe9c2'); band(d1, near, .32, .36, '#ffe9c2'); }
    }
    const shine = ctx.createLinearGradient(0, hy, 0, hy + (by - hy) * .5); shine.addColorStop(0, 'rgba(255,140,170,.8)'); shine.addColorStop(1, 'rgba(255,120,190,0)'); ctx.fillStyle = shine; ctx.fillRect(0, hy, W, (by - hy) * .5);
    // Along the road: boards, two rows of cats, lamps. From far to near.
    const from = Math.ceil((place - 44) / 1.5), to = Math.floor(place / 1.5);
    for (let j = from; j <= to; j++) {
      const d = place - j * 1.5; if (d < .02) continue;
      const s = depth(d), h = ((j * 7919) % 97 + 97) % 97, ground = y(s);
      if (Math.abs(finish - j * 1.5) < .76) gate(s, ground);
      for (const side of [-1, 1]) {
        for (let row = 1; row >= 0; row--) for (let c = 0; c < 3; c++) {
          const seat = (h + row * 5 + c * 11 + (side > 0 ? 3 : 0)) % 23, x = cx + side * road * s * (1.62 + row * .3 + c * .36 + (seat % 3) * .05), size = road * s * .0042, jump = Math.abs(Math.sin(time * (5 + seat % 4) + seat)) * (over ? .42 : .16) * road * s * .3;
          if (x < -60 || x > W + 60) continue;
          ctx.save(); ctx.translate(x, ground - road * s * (.17 + row * .17) - jump); ctx.scale(size, size);
          ctx.fillStyle = ['#7a3a9c', '#8d459f', '#6a3192', '#9c4f9a'][seat % 4]; ctx.fill(crowdShape); if (seat % 2) { ctx.fillStyle = color[seat % 5]; ctx.fill(hatShape); }
          ctx.restore();
        }
        // The boards in front of them.
        const s2 = depth(d + 1.5), a = side * road * 1.3; ctx.fillStyle = ['#ffcf4a', '#ff7f9f', '#5fd3c0', '#8fb4ff'][((j % 4) + 4) % 4]; ctx.beginPath(); ctx.moveTo(cx + a * s, ground); ctx.lineTo(cx + a * s2, y(s2)); ctx.lineTo(cx + a * s2, y(s2) - road * s2 * .15); ctx.lineTo(cx + a * s, ground - road * s * .15); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.beginPath(); ctx.moveTo(cx + a * s, ground - road * s * .15); ctx.lineTo(cx + a * s2, y(s2) - road * s2 * .15); ctx.lineTo(cx + a * s2, y(s2) - road * s2 * .128); ctx.lineTo(cx + a * s, ground - road * s * .128); ctx.fill();
        if (((j % 5) + 5) % 5 === 0) {
          const x = cx + side * road * 1.42 * s, top = ground - road * s * 1.25; ctx.strokeStyle = '#2a1440'; ctx.lineWidth = Math.max(1, road * s * .03); ctx.beginPath(); ctx.moveTo(x, ground); ctx.lineTo(x, top); ctx.lineTo(x - side * road * s * .2, top); ctx.stroke();
          const lx = x - side * road * s * .22, light = ctx.createRadialGradient(lx, top, 0, lx, top, road * s * .32); light.addColorStop(0, 'rgba(255,246,200,.95)'); light.addColorStop(.25, 'rgba(255,226,140,.4)'); light.addColorStop(1, 'rgba(255,226,140,0)'); ctx.fillStyle = light; ctx.fillRect(lx - road * s * .32, top - road * s * .32, road * s * .64, road * s * .64);
        }
      }
    }
    // The faster, the more lines.
    const fast = limit(speed / 24 - .3, 0, 1);
    if (fast > 0 && !kit.calm) { ctx.lineCap = 'round'; for (let i = 0; i < 26; i++) { const a = i * 2.4 + Math.floor(time * 14) * 1.7, r1 = W * (.34 + (i * 37 % 19) / 26), r2 = r1 + W * (.12 + fast * .3); ctx.strokeStyle = `rgba(255,255,255,${(fast * .55).toFixed(2)})`; ctx.lineWidth = 1.5 + i % 3; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r1, hy + 50 + Math.sin(a) * r1); ctx.lineTo(cx + Math.cos(a) * r2, hy + 50 + Math.sin(a) * r2); ctx.stroke(); } }
  }
  function gate(s, ground) {
    const w = road * s, top = ground - w * 1.5, high = w * .34, cell = w * 2.4 / 16; ctx.fillStyle = '#fff'; for (const side of [-1, 1]) { ctx.fillStyle = '#fff'; ctx.fillRect(cx + side * w * 1.2 - w * .05, top, w * .1, ground - top); ctx.fillStyle = '#ff4f6d'; for (let i = 0; i < 6; i += 2) ctx.fillRect(cx + side * w * 1.2 - w * .05, top + (ground - top) * i / 6, w * .1, (ground - top) / 6); }
    ctx.fillStyle = '#fff'; ctx.fillRect(cx - w * 1.25, top, w * 2.5, high); ctx.fillStyle = '#2a1440'; for (let r = 0; r < 2; r++) for (let c = 0; c < 17; c++) if ((r + c) % 2) for (const edge of [top, top + high - cell]) ctx.fillRect(Math.max(cx - w * 1.25, cx - w * 1.25 + c * cell - cell * .3), edge + r * cell / 2, cell, cell / 2);
    ctx.font = `900 ${(high * .5).toFixed(1)}px Gabarito, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('FINISH', cx, top + high * .52);
  }
  const push = () => { if (over) return; gone(); speed = Math.min(26, speed + 4.4); taps++; if (taps % 6 === 1) kit.play('vroom', {vol: .34, pitch: Math.min(9, taps / 3)}); kit.hit('bass', 30 + Math.floor(speed * .9), {vol: .2}); kit.hit('wood', 62 + taps % 2 * 5, {vol: .12}); if (!kit.calm) { const box = car.getBoundingClientRect(); for (const side of [.14, .86]) kit.burst('smoke', box.left + box.width * side, box.bottom - 8, 2, {color: ['#ffd9c2', '#c98ad0'], speed: 90, up: 30, g: -30, size: 1.1, life: .6}); } };
  kit.node.addEventListener('pointerdown', push); kit.node.tabIndex = 0; kit.node.onkeydown = event => { if ((event.key === ' ' || event.key === 'Enter') && event.target === kit.node) { event.preventDefault(); push(); } };
  kit.loop((dt, time) => {
    speed = Math.max(0, speed - dt * (over ? 16 : 10)); place += speed * dt; const fast = speed / 26, bump = Math.sin(time * 38) * fast * 1.6;
    car.style.transform = `translateY(${n(bump * scale)}px) rotate(${n(Math.sin(time * 9) * fast * 1.4)}deg) scale(${(1 + fast * .06).toFixed(3)})`; car.style.setProperty('--fast', fast.toFixed(2));
    for (const line of tread) line.setAttribute('stroke-dashoffset', n(place * 34 % 18)); paint(time);
    if (place < finish + mineD || over) return;
    over = true; shown = true; const box = car.getBoundingClientRect(), {id, ms, wrong} = kit.f.fastest;
    const flash = el('i', 'n-photo'); kit.node.append(flash); kit.play('cabinet'); mood(rider, 'glad', 5000); hop(rider, 14, 200);
    for (const side of [-1, 1]) for (let i = 0; i < 22; i++) kit.sky.fx.add({kind: 'confetti', x: box.left + box.width / 2 + side * i * 7, y: box.top + box.height * .55, vx: side * (60 + i * 22), vy: -120 - Math.random() * 260, g: 420, drag: 1, spin: 6, size: 1.2, life: 1.8, color: i % 2 ? '#ff4f6d' : '#fff'}); kit.sky.wake();
    kit.done({foil: clockText(ms), tint: 'goud', big: 'Je snelste puzzel ooit', small: 'Dat was level ' + id + (wrong ? '.' : ', zonder één fout.')});
  });
}};

export const pages = [klok, raad, stad, stapel, tijd, snel];
