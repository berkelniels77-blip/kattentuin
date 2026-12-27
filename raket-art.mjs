// The rocket of New Year, drawn: in the garden on the home screen and on the stage of its own window (raket.mjs).
// The glass in the middle fills with fire: --part (0 to 1) on the drawing or around it. .rk-fly is what takes off.
const ink = '#3b2630', line = `stroke="${ink}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const fade = (id, stops, more = 'x2="1"') => `<linearGradient id="${id}" ${more}>${stops.map(([at, color, alpha]) => `<stop offset="${at}" stop-color="${color}"${alpha === undefined ? '' : ` stop-opacity="${alpha}"`}/>`).join('')}</linearGradient>`;
export const tube = {top: -136, low: -14}, box = {x: -66, y: -252, w: 132, h: 444};
// Where a part of the tube is, in hundredths of the height of the drawing.
export const heightAt = part => (tube.low - part * (tube.low - tube.top) - box.y) / box.h * 100;
export const rocketArt = (id, {marks = []} = {}) => `<svg class="rk-rocket" viewBox="${box.x} ${box.y} ${box.w} ${box.h}" aria-hidden="true"><defs>
  ${fade(id + 'r', [[0, '#ff7a6b'], [.3, '#f0476a'], [1, '#a81f4f']])}${fade(id + 'g', [[0, '#fff0b0'], [.35, '#ffcf4a'], [1, '#c98212']])}${fade(id + 'c', [[0, '#ffffff'], [.5, '#fff3e4'], [1, '#e2c6c4']])}
  ${fade(id + 'n', [[0, '#120c33'], [.5, '#2b2264'], [1, '#120c33']])}${fade(id + 'f', [[0, '#fffbd0'], [.1, '#ffe45c'], [.45, '#ff8a2b'], [1, '#e5267a']], 'x2="0" y2="1"')}
  ${fade(id + 'b', [[0, '#8fd6a0', .95], [.22, '#3f9a63', .92], [.7, '#1f6a49', .94], [1, '#12442f', .96]])}${fade(id + 'w', [[0, '#e8b57a'], [1, '#9a6234']])}
  <radialGradient id="${id}h"><stop stop-color="#ffd76a" stop-opacity=".85"/><stop offset=".45" stop-color="#ff8a2b" stop-opacity=".3"/><stop offset="1" stop-color="#ff5a5a" stop-opacity="0"/></radialGradient>
  <clipPath id="${id}t"><rect x="-21" y="${tube.top}" width="42" height="${tube.low - tube.top}" rx="18"/></clipPath></defs>
  <g class="rk-base-back"><ellipse cx="4" cy="187" rx="52" ry="7" fill="#0c0a2c" opacity=".35"/></g>
  <g class="rk-fly"><circle class="rk-halo" cx="0" cy="-74" r="118" fill="url(#${id}h)"/>
    <path d="M-5-10V172H5V-10Z" fill="url(#${id}w)" ${line}/>
    <path class="rk-fuse" d="M0 2C-2 20-22 14-26 30S-14 46-24 58" fill="none" stroke="${ink}" stroke-width="7" stroke-linecap="round"/><path class="rk-fuse" d="M0 2C-2 20-22 14-26 30S-14 46-24 58" fill="none" stroke="#f3e2c0" stroke-width="3" stroke-dasharray="4 3"/>
    <path d="M-33-62Q-60-44-60 10Q-48-6-33-8Z" fill="url(#${id}g)" ${line}/><path d="M33-62Q60-44 60 10Q48-6 33-8Z" fill="url(#${id}g)" ${line}/>
    <path d="M-36-150H36V-8Q36 2 26 2H-26Q-36 2-36-8Z" fill="url(#${id}r)" ${line}/>
    <path d="M-34-126L34-146V-150H-34ZM-34-86L34-106V-122L-34-102ZM-34-46L34-66V-82L-34-62ZM-34-6L34-26V-42L-34-22Z" fill="#fff" opacity=".2"/>
    <rect x="-24" y="${tube.top - 3}" width="48" height="${tube.low - tube.top + 6}" rx="21" fill="url(#${id}g)" ${line}/>
    <rect x="-20" y="${tube.top + 1}" width="40" height="${tube.low - tube.top - 2}" rx="17.500" fill="url(#${id}n)"/>
    <g clip-path="url(#${id}t)"><g class="rk-fuel"><path class="rk-wave" d="M-62 ${tube.top + 3}q7.500-6 15 0t15 0 15 0 15 0 15 0 15 0 15 0 15 0V${tube.low + 4}H-62Z" fill="url(#${id}f)"/>${[[-9, 34, 2.6], [7, 20, 2], [2, 62, 3], [-12, 84, 2.2], [11, 98, 2.8], [-3, 110, 1.8]].map(([x, y, r], i) => `<circle class="rk-bubble" style="--i:${i}" cx="${x}" cy="${tube.top + y}" r="${r}" fill="#fff8c8"/>`).join('')}</g>
      <path d="M-15 ${tube.top + 22}V${tube.low - 22}" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".5"/><path d="M14 ${tube.top + 20}V${tube.top + 40}" stroke="#fff" stroke-width="2.500" stroke-linecap="round" opacity=".35"/></g>
    ${marks.map(part => { const y = tube.low - part * (tube.low - tube.top); return `<path d="M11 ${y}h11" stroke="${ink}" stroke-width="5" stroke-linecap="round"/><path d="M11 ${y}h11" stroke="#fff4c4" stroke-width="2.500" stroke-linecap="round"/>`; }).join('')}
    <path d="M-37-182-50-222-18-206Z" fill="url(#${id}c)" ${line}/><path d="M-35-189-43-212-25-203Z" fill="#f59a9a"/><path d="M37-182 50-222 18-206Z" fill="url(#${id}c)" ${line}/><path d="M35-189 43-212 25-203Z" fill="#f59a9a"/>
    <path d="M-41-150C-41-196-20-222 0-248 20-222 41-196 41-150Q0-140-41-150Z" fill="url(#${id}c)" ${line}/>
    <path d="M-14-228Q-6-238 0-248 6-238 14-228 7-218 0-222-7-218-14-228Z" fill="url(#${id}r)" ${line}/>
    <g class="rk-face"><g class="rk-eyes"><ellipse cx="-16" cy="-183" rx="5.500" ry="7" fill="${ink}"/><ellipse cx="16" cy="-183" rx="5.500" ry="7" fill="${ink}"/><circle cx="-14" cy="-186" r="2" fill="#fff"/><circle cx="18" cy="-186" r="2" fill="#fff"/></g>
      <path d="M-4-173H4L0-168.500Z" fill="#f0476a" stroke="${ink}" stroke-width="1.500" stroke-linejoin="round"/><path d="M0-168.500Q-3-162-8-165M0-168.500Q3-162 8-165M-24-173-36-176M-24-168-36-167M24-173 36-176M24-168 36-167" fill="none" stroke="${ink}" stroke-width="2" stroke-linecap="round"/><ellipse cx="-26" cy="-171" rx="5" ry="3.500" fill="#ff9a9a" opacity=".6"/><ellipse cx="26" cy="-171" rx="5" ry="3.500" fill="#ff9a9a" opacity=".6"/></g>
    <path d="M-42-152Q0-141 42-152V-143Q0-132-42-143Z" fill="url(#${id}g)" ${line}/>
  </g>
  <g class="rk-base"><path d="M-13 66V96Q-13 110-27 119-40 127-40 143V180Q-40 188-32 188H32Q40 188 40 180V143Q40 127 27 119 13 110 13 96V66Z" fill="url(#${id}b)" ${line}/><path d="M-31 146V174" stroke="#d6ffd9" stroke-width="5" stroke-linecap="round" opacity=".6"/>
    <path d="M-16 62H16V88L10 96 5 89 0 97-5 89-10 96-16 88Z" fill="url(#${id}g)" ${line}/><path d="M-20 142Q0 138 40 143V174Q0 178-20 173Z" fill="#fff6e0" ${line}/><path d="M-14 147Q0 144 34 148V169Q0 172-14 168Z" fill="none" stroke="#d99a2b" stroke-width="1.500"/><path d="M4 163Q4 153 13 153T22 163Q17 168 13 164 9 168 4 163ZM1 153a3 4 0 1 0 .1 0ZM9 147.500a3 4 0 1 0 .1 0ZM18 147.500a3 4 0 1 0 .1 0ZM25 153a3 4 0 1 0 .1 0Z" fill="#a81f4f" transform="translate(-1.500 2) scale(.95)"/></g>
</svg>`;
