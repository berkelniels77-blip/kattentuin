// The rocket of New Year, drawn: in the garden on the home screen and on the stage of its own window (raket.mjs).
// The glass in the middle fills with fire: --part (0 to 1) on the drawing or around it. .rk-fly is what takes off.
const ink = '#3b2630', line = `stroke="${ink}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const fade = (id, stops, more = 'x2="1"') => `<linearGradient id="${id}" ${more}>${stops.map(([at, color, alpha]) => `<stop offset="${at}" stop-color="${color}"${alpha === undefined ? '' : ` stop-opacity="${alpha}"`}/>`).join('')}</linearGradient>`;
export const tube = {top: 10, low: 150}, box = {x: -100, y: -190, w: 200, h: 374};
// The big window in the nose is yours; the small ones in the body are for the others. In hundredths of the drawing.
export const mine = {x: 0, y: -52, r: 45};
export const spotOf = ({x, y, r}) => ({left: (x - box.x) / box.w * 100, top: (y - box.y) / box.h * 100, wide: r * 2 / box.w * 100});
export const smallOnes = many => { const r = Math.min(25, 62 / Math.max(1, many) - 5), step = Math.min(60, 124 / Math.max(1, many)); return Array.from({length: many}, (_, i) => ({x: (i - (many - 1) / 2) * step, y: 47, r})); };
// Where a part of the tank is, in hundredths of the height of the drawing.
export const heightAt = part => (tube.low - part * (tube.low - tube.top) - box.y) / box.h * 100;
const esc = text => String(text).replace(/[&"<>]/g, '');
// others: the cats of the others, {art, in, name}. me: {art, in} puts your own cat in the big window; art empty: only the light goes on.
export const rocketArt = (id, {marks = [], others = [], me = null} = {}) => {
  const pane = ({x, y, r}, cat, name, rim) => `<g class="rk-pane${cat?.in ? ' in' : ''}"><circle cx="${x}" cy="${y}" r="${r + rim}" fill="url(#${id}g)" ${line}/><circle cx="${x}" cy="${y}" r="${r}" fill="url(#${id}${cat?.in ? 'l' : 'n'})"/>${cat?.in && cat.art ? `<clipPath id="${id}${name}"><circle cx="${x}" cy="${y}" r="${r}"/></clipPath><g clip-path="url(#${id}${name})"><image class="rk-pilot" href="${esc(cat.art)}" x="${x - r * .98}" y="${y - r * .82}" width="${r * 1.96}" height="${r * 1.96}"/></g>` : ''}
    <circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${ink}" stroke-width="3"/><path d="M${x - r * .62} ${y - r * .3}Q${x - r * .5} ${y - r * .66} ${x - r * .12} ${y - r * .74}" fill="none" stroke="#fff" stroke-width="${Math.max(2, r * .1)}" stroke-linecap="round" opacity="${cat?.in ? .75 : .3}"/></g>`;
  const face = `<g class="rk-face"><g class="rk-eyes"><ellipse cx="-27" cy="-58" rx="9" ry="12" fill="${ink}"/><ellipse cx="27" cy="-58" rx="9" ry="12" fill="${ink}"/><circle cx="-24" cy="-63" r="3.500" fill="#fff"/><circle cx="30" cy="-63" r="3.500" fill="#fff"/></g><path d="M-7-42H7L0-34Z" fill="#f0476a" stroke="${ink}" stroke-width="2" stroke-linejoin="round"/><path d="M0-34Q-5-23-14-28M0-34Q5-23 14-28" fill="none" stroke="${ink}" stroke-width="3" stroke-linecap="round"/><ellipse cx="-45" cy="-38" rx="8" ry="5" fill="#ff9a9a" opacity=".6"/><ellipse cx="45" cy="-38" rx="8" ry="5" fill="#ff9a9a" opacity=".6"/></g>`;
  const level = part => tube.low - part * (tube.low - tube.top);
  return `<svg class="rk-rocket" viewBox="${box.x} ${box.y} ${box.w} ${box.h}" aria-hidden="true"><defs>
  ${fade(id + 'r', [[0, '#ff7a6b'], [.3, '#f0476a'], [1, '#a81f4f']])}${fade(id + 'g', [[0, '#fff0b0'], [.35, '#ffcf4a'], [1, '#c98212']])}${fade(id + 'c', [[0, '#ffffff'], [.5, '#fff3e4'], [1, '#e2c6c4']])}
  ${fade(id + 'n', [[0, '#0d0828'], [.5, '#221a55'], [1, '#0d0828']])}${fade(id + 'l', [[0, '#fff3b8'], [1, '#ffc45c']], 'x2="0" y2="1"')}${fade(id + 'f', [[0, '#fffbd0'], [.06, '#ffe45c'], [.45, '#ff8a2b'], [1, '#e5267a']], 'x2="0" y2="1"')}
  <radialGradient id="${id}h"><stop stop-color="#ffd76a" stop-opacity=".85"/><stop offset=".45" stop-color="#ff8a2b" stop-opacity=".3"/><stop offset="1" stop-color="#ff5a5a" stop-opacity="0"/></radialGradient>
  <clipPath id="${id}t"><rect x="-60" y="${tube.top}" width="120" height="${tube.low - tube.top}" rx="24"/></clipPath></defs>
  <g class="rk-base"><ellipse cx="0" cy="176" rx="92" ry="8" fill="#0c0a2c" opacity=".28"/><g class="rk-smoke">${[[-58, 168, 17], [-30, 172, 13], [34, 171, 15], [62, 168, 18], [0, 174, 12]].map(([x, y, r], i) => `<circle style="--i:${i}" cx="${x}" cy="${y}" r="${r}" fill="#eceafc"/>`).join('')}</g></g>
  <g class="rk-fly"><circle class="rk-halo" cx="0" cy="60" r="128" fill="url(#${id}h)"/>
    <path class="rk-fuse" d="M0 158Q2 176 22 174T46 180" fill="none" stroke="${ink}" stroke-width="8" stroke-linecap="round"/><path class="rk-fuse" d="M0 158Q2 176 22 174T46 180" fill="none" stroke="#f3e2c0" stroke-width="4" stroke-dasharray="5 4"/>
    <path d="M-62 74Q-96 92-94 172 Q-94 178-88 176 L-56 156Z" fill="url(#${id}g)" ${line}/><path d="M62 74Q96 92 94 172 Q94 178 88 176 L56 156Z" fill="url(#${id}g)" ${line}/>
    <path d="M-26 156H26L20 168H-20Z" fill="url(#${id}g)" ${line}/>
    <path d="M-70-6H70V132Q70 160 42 160H-42Q-70 160-70 132Z" fill="url(#${id}r)" ${line}/>
    <rect x="-62" y="${tube.top - 2}" width="124" height="${tube.low - tube.top + 4}" rx="26" fill="url(#${id}n)" ${line}/>
    <g clip-path="url(#${id}t)"><g class="rk-fuel"><path class="rk-wave" d="M-120 ${tube.top + 4}q15-8 30 0t30 0 30 0 30 0 30 0 30 0 30 0 30 0V${tube.low + 6}H-120Z" fill="url(#${id}f)"/>${[[-42, 34, 4], [30, 24, 3], [8, 62, 5], [-26, 88, 3.4], [44, 98, 4.4], [-6, 112, 3]].map(([x, y, r], i) => `<circle class="rk-bubble" style="--i:${i}" cx="${x}" cy="${tube.top + y}" r="${r}" fill="#fff8c8"/>`).join('')}</g>
      <path d="M-51 ${tube.top + 26}V${tube.low - 30}" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".4"/></g>
    ${marks.map(part => `<path d="M42 ${level(part)}h20" stroke="${ink}" stroke-width="7" stroke-linecap="round"/><path d="M42 ${level(part)}h20" stroke="#fff4c4" stroke-width="3.500" stroke-linecap="round"/>`).join('')}
    ${others.map((cat, i) => { const spot = smallOnes(others.length)[i], wide = others.length > 2 ? 6 : 8, name = esc(cat.name || ''); return pane(spot, cat, 'o' + i, 4) + (name ? `<text class="rk-who-is" translate="no" x="${spot.x}" y="${spot.y + spot.r + 20}" font-size="${others.length > 2 ? 12 : 14}">${name.length > wide ? name.slice(0, wide - 1) + '…' : name}</text>` : ''); }).join('')}
    <path d="M-62-62-84-134-28-104Z" fill="url(#${id}c)" ${line}/><path d="M-60-76-73-118-41-100Z" fill="#f59a9a"/><path d="M62-62 84-134 28-104Z" fill="url(#${id}c)" ${line}/><path d="M60-76 73-118 41-100Z" fill="#f59a9a"/>
    <path d="M-70-4C-72-92-36-140 0-184 36-140 72-92 70-4Q0 14-70-4Z" fill="url(#${id}c)" ${line}/>
    <path d="M-25-150Q-10-168 0-184 10-168 25-150 13-134 0-140-13-134-25-150Z" fill="url(#${id}r)" ${line}/>
    ${me ? pane(mine, me, 'm', 6) + (!me.in && me.name ? `<text class="rk-empty" translate="no" x="0" y="${mine.y + 11}">${esc(me.name)}</text>` : '') : face}
    <path d="M-72-9Q0 10 72-9V5Q0 24-72 5Z" fill="url(#${id}g)" ${line}/>
    <g class="rk-lamps">${[[-66, 24], [-66, 54], [-66, 84], [-64, 114], [66, 24], [66, 54], [66, 84], [64, 114]].map(([x, y], i) => `<circle style="--i:${i}" cx="${x}" cy="${y}" r="5" fill="${['#ffe45c', '#7fe0ff', '#9ff0b4'][i % 3]}" stroke="${ink}" stroke-width="2"/>`).join('')}</g>
  </g>
</svg>`;
};
