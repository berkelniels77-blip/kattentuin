// The little shops of the regular customers, on the order board: every cat has one of its own. A drawing of 360 × 132.
const ink = '#3b2630';
// The sign above the door: what is for sale. Drawn around 0,0, about 30 wide.
const signs = {
  taart: '<path d="M-14 5h28l-3 9h-22Z" fill="#e0905a"/><path d="M-16 5q3-13 16-13T16 5Z" fill="#ffd9a0"/><circle cy="-10" r="4" fill="#d9415a"/>',
  spel: '<rect x="-16" y="-9" width="32" height="20" rx="9" fill="#5d6fc4"/><path d="M-11 1h8M-7-3v8" stroke="#fff" stroke-width="3"/><circle cx="6" cy="-1" r="2.600" fill="#ffd34f"/><circle cx="11" cy="4" r="2.600" fill="#ff7fa8"/>',
  thee: '<path d="M-12-6h20v11q0 8-10 8t-10-8Z" fill="#c86f8e"/><path d="M8-3q8 0 7 5t-8 4" fill="none" stroke="#c86f8e" stroke-width="3"/><path d="M-6-10q-3-3 0-6m7 6q-3-3 0-6" fill="none" stroke="#8a6aa8" stroke-width="2.400"/><path d="M-12-1h20v4h-20Z" fill="#8fce9e"/>',
  boek: '<path d="M0-8q-7-5-16-3v20q9-2 16 3 7-5 16-3v-20q-9-2-16 3Z" fill="#d9caf2"/><path d="M0-8v20M-11-5l6 1m-6 5 6 1m10-6 6-1m-6 7 6-1" fill="none" stroke="#8a6aa8" stroke-width="2.200"/>',
  koffie: '<ellipse cx="-5" cy="1" rx="8" ry="11" transform="rotate(-24 -5 1)" fill="#7a4a34"/><path d="M-9-7q7 7 7 17" fill="none" stroke="#c98f66" stroke-width="2.600"/><ellipse cx="9" cy="3" rx="6" ry="8.500" transform="rotate(20 9 3)" fill="#92593f"/><path d="M11-4q-5 6-4 14" fill="none" stroke="#d6a27b" stroke-width="2.200"/>',
  bloem: '<path d="M0 4v11" stroke="#4c9a62" stroke-width="3.400"/><g fill="#ff8fb4"><circle cy="-9" r="6"/><circle cx="8" cy="-3" r="6"/><circle cx="5" cy="6" r="6"/><circle cx="-5" cy="6" r="6"/><circle cx="-8" cy="-3" r="6"/></g><circle r="5" fill="#ffd34f"/>',
  steen: '<path d="M-9-10H9l7 8L0 14-16-2Z" fill="#7fd6e6"/><path d="M-16-2h32M-6-2 0 14 6-2l-3-8M-6-2l3-8" fill="none" stroke="#fff" stroke-width="2"/>',
  ster: '<path d="m0-14 4.500 9.500 10.500 1.300-7.700 7.200 2 10.300L0 9.300l-9.300 5 2-10.300-7.700-7.200 10.500-1.300Z" fill="#ffd34f"/>'
};
export const shopsOf = {
  miso: {name: 'Taartenbakker Miso', sign: 'taart', wall: '#f7d9b0', trim: '#d9674f', roof: 'luifel', sky: ['#bfe3f2', '#eaf4e2']},
  pixel: {name: 'Speelhal Pixel', sign: 'spel', wall: '#6a6f9c', trim: '#ff8fb4', roof: 'plat', sky: ['#39406f', '#8f7fb8']},
  mochi: {name: 'Theehuis Mochi', sign: 'thee', wall: '#f8e6ea', trim: '#c86f8e', roof: 'pagode', sky: ['#ffd9dc', '#fff0dc']},
  luna: {name: 'Boekwinkel Luna', sign: 'boek', wall: '#cbb8e8', trim: '#6f57a8', roof: 'punt', sky: ['#5a5fa6', '#d9a8c4']},
  kaneel: {name: 'Koffiebar Kaneel', sign: 'koffie', wall: '#f0c08a', trim: '#8a4f38', roof: 'luifel', sky: ['#ffd7a3', '#fff0d2']},
  mint: {name: 'Bloemist Mint', sign: 'bloem', wall: '#d4f0dc', trim: '#3f9470', roof: 'kas', sky: ['#c4ebf0', '#eef7dc']},
  parel: {name: 'Juwelier Parel', sign: 'steen', wall: '#eef0f7', trim: '#5f7fae', roof: 'plat', sky: ['#cfdcf2', '#f5eef4']},
  nova: {name: 'Sterrenwacht Nova', sign: 'ster', wall: '#8e97c9', trim: '#f0a24a', roof: 'koepel', sky: ['#1f2656', '#6a5a9e']}
};
const dots = list => '<g fill="#fff" opacity=".85">' + list.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('') + '</g>';
const roofs = {
  luifel: c => `<path d="M112 34h176v13H112Z" fill="${c.trim}"/><g stroke="${ink}" stroke-width="2">` + Array.from({length: 8}, (_, i) => `<path d="M${112 + i * 22} 62h22v13a11 8 0 0 1-22 0Z" fill="${i % 2 ? '#fff' : c.trim}"/>`).join('') + '</g>',
  plat: c => `<path d="M108 30h184v15H108Z" fill="${c.trim}"/><g fill="#ffe08a">` + Array.from({length: 11}, (_, i) => `<circle cx="${117 + i * 16.6}" cy="37.500" r="3"/>`).join('') + '</g>',
  pagode: c => `<path d="M88 48q34-5 50-30h124q16 25 50 30l-8 8H96Z" fill="${c.trim}"/><path d="M128 32h144" stroke="#fff" stroke-width="2.500" opacity=".5"/><g fill="#ffb84d" stroke="${ink}" stroke-width="2"><ellipse cx="104" cy="70" rx="8" ry="10"/><ellipse cx="296" cy="70" rx="8" ry="10"/></g>`,
  punt: c => `<path d="M100 48 200 6l100 42v6H100Z" fill="${c.trim}"/><path d="M246 24V8h15v23Z" fill="${c.wall}"/>`,
  kas: c => `<path d="M112 46q8-36 88-36t88 36Z" fill="#e4f8f4" /><path d="M156 46q0-26 14-34m30 34V10m44 36q0-26-14-34M118 32h164" fill="none" stroke="${c.trim}" stroke-width="3"/><path d="M108 44h184v8H108Z" fill="${c.trim}"/>`,
  koepel: c => `<path d="M146 48q0-42 54-42t54 42Z" fill="#dfe3f5"/><path d="M192 46q2-26 16-39l13 3q-13 13-13 36Z" fill="${ink}"/><path d="m204 26 30-20 8 11-32 18Z" fill="${c.trim}"/><path d="M108 46h184v9H108Z" fill="${c.trim}"/>`
};
let serial = 0;
export function shopSvg(who) {
  const c = shopsOf[who] || shopsOf.miso, id = 'winkel' + serial++, late = ['pixel', 'luna', 'nova'].includes(who), glass = late ? '#ffe29a' : '#dff3f7', ground = late ? '#5b6a7c' : '#a9cf93', path = late ? '#7b8798' : '#e6d5b4';
  const pot = x => `<path d="M${x - 9} 112h18l-3 14h-12Z" fill="#c9704f"/><circle cx="${x}" cy="101" r="13" fill="#5fa870"/><g fill="${who === 'mint' ? '#ff8fb4' : '#7fbf8a'}"><circle cx="${x - 5}" cy="97" r="4"/><circle cx="${x + 5}" cy="102" r="4"/><circle cx="${x}" cy="92" r="3.500"/></g>`;
  return `<svg viewBox="0 0 360 132" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="${id}" x2="0" y2="1"><stop stop-color="${c.sky[0]}"/><stop offset="1" stop-color="${c.sky[1]}"/></linearGradient></defs><path d="M0 0h360v132H0Z" fill="url(#${id})"/>`
    + (late ? dots([[30, 20, 1.6], [62, 44, 1.2], [84, 14, 1.8], [318, 18, 1.8], [340, 46, 1.2], [306, 52, 1.4], [14, 58, 1.2]]) : '<g fill="#fff" opacity=".75"><path d="M22 38q2-13 15-11 7-12 18-4 13-2 13 15Z"/><path d="M304 28q2-10 12-9 6-9 15-3 10-1 10 12Z"/></g>')
    + `<path d="M0 98q60-22 120-8t130-3 110 7v38H0Z" fill="${ground}"/><path d="M0 120h360v12H0Z" fill="${path}"/>`
    + `<g stroke="${ink}" stroke-width="2.600" stroke-linejoin="round" stroke-linecap="round"><path d="M116 44h168v78H116Z" fill="${c.wall}"/>${roofs[c.roof](c)}<path d="M130 74h52v34h-52Z" fill="${glass}"/><path d="M156 74v34M126 108h60" fill="none"/><path d="M234 122V84q0-12 18-12t18 12v38Z" fill="${c.trim}"/><path d="M241 98v-10q0-8 11-8t11 8v10Z" fill="${glass}"/>${pot(100)}${pot(300)}</g><circle cx="265" cy="108" r="2.500" fill="#ffd34f"/>`
    + `<g transform="translate(208 72)"><circle r="21" fill="#fff8ea" stroke="${ink}" stroke-width="2.600"/><g transform="scale(.82)">${signs[c.sign]}</g></g></svg>`;
}
