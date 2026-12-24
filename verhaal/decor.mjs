// The scenery of the story: the backgrounds of the comics (360 × 200) and the maps. Here the places of chapter 1 and 2,
// made of the pieces in verf.mjs; the other chapters have a file of their own. A decor can have a front: that stands
// before the cats.
import {stars, nightSky, sky, glow, paw, crumb, pickets, cushion, house, tree, bricks, snowOn, castle, bars, garden, cave, gate, single} from './verf.mjs';
import {food} from './spullen.mjs';
import {scenes3} from './decor3.mjs';
import {scenes4} from './decor4.mjs';
import {scenes5} from './decor5.mjs';

const scenes = {
  tuin: () => garden(false, cushion(66, 176, '#e79fb2', '#d88299') + cushion(176, 186, '#8fb9e2', '#76a3d1') + cushion(292, 174, '#f0cb7b', '#deb35b')),
  spoor: () => garden(false, cushion(292, 168, '#f0cb7b', '#deb35b') + cushion(52, 172, '#e79fb2', '#d88299') + [[112, 192, 28], [138, 176, 34], [166, 186, 30], [190, 168, 36], [220, 176, 34], [240, 158, 40]].map(([x, y, turn], i) => paw(x, y, turn + 30, 1.25 - i * .07)).join('')),
  hek: () => garden(false, paw(70, 186, 60, 1) + paw(300, 178, 40, .9)),
  pot: () => garden(false, tree(40, 160, .8, '#86b58c') + paw(296, 184, 40, 1.1) + paw(326, 170, 50, 1)),
  kruimels: () => garden(false, [[116, 186], [146, 176, .8], [176, 182, 1.1], [208, 170, .8], [236, 174, .9], [262, 160, .7]].map(spot => crumb(...spot)).join('')),
  splitsing: () => `<defs>${sky('s', '#6f86b8', '#f2b9a0')}</defs><path d="M0 0h360v200H0Z" fill="url(#s)"/><path d="M60 0h240v150H60Z" fill="#c9605a"/><path d="M34 0h292l-14 26H48Z" fill="#7f3f4c"/>${snowOn(24, 6)}<path d="M164 62h34v34h-34Z" fill="#ffe6a3"/><path d="M181 62v34m-17-17h34" stroke="#7f3f4c" stroke-width="4"/><path d="M84 150 112 14m16 136 28-136" stroke="#e8c48c" stroke-width="7" stroke-linecap="round"/><path d="m90 122 43 0m-37-28 43 0m-37-28 43 0m-37-28 43 0" stroke="#d2a565" stroke-width="6" stroke-linecap="round"/><path d="M0 146q180-10 360 0v54H0Z" fill="#7fa77c"/><path d="M226 154h78l14 34h-106Z" fill="#3a2d40"/><path d="M226 154h78l3 8h-84Z" fill="#8a6a4e"/><path d="M214 150l-22-24 70-12 24 34Z" fill="#a07b58"/>${[[176, 190], [150, 180, .8], [122, 170, .8], [206, 184, .9], [236, 178, .8]].map(spot => crumb(...spot)).join('')}`,
  dak: () => `<defs>${sky('s', '#1a2350', '#4d4a8c')}${glow('g', '#fbe9b4', .5)}</defs><path d="M0 0h360v200H0Z" fill="url(#s)"/>${stars(nightSky)}<circle cx="70" cy="50" r="52" fill="url(#g)"/><circle cx="70" cy="50" r="19" fill="#fbe9b4"/><path d="M244 60h54v90h-54Z" fill="#8a4a4c"/><path d="M238 50h66v16h-66Z" fill="#6d3745"/>${`<path d="M236 50q16-9 34-3t36 3v5h-70Z" fill="#f4f8ff"/>`}<g fill="#b9bfe6" opacity=".55"><circle cx="276" cy="32" r="11"/><circle cx="292" cy="16" r="14"/><circle cx="316" cy="2" r="16"/></g><path d="M0 132h360v68H0Z" fill="#7f3f4c"/><path d="M0 154q12 12 24 0t24 0 24 0 24 0 24 0 24 0 24 0 24 0 24 0 24 0 24 0 24 0 24 0 24 0 24 0m-372 24q12 12 24 0t24 0 24 0 24 0 24 0 24 0 24 0 24 0 24 0 24 0 24 0 24 0 24 0 24 0 24 0" fill="none" stroke="#66303f" stroke-width="4"/>${snowOn(130, 8)}`,
  kelder: () => cave('#373352', '#2d2945', '#262239', `<defs>${glow('g', '#ffcf7a', .75)}</defs><path d="M30 0v70h56V24h70" fill="none" stroke="#6e6890" stroke-width="12"/><circle cx="180" cy="66" r="96" fill="url(#g)"/><path d="M180 0v42" stroke="#1f1c30" stroke-width="3"/><path d="M164 58q0-17 16-17t16 17Z" fill="#e0b04a"/><circle cx="180" cy="62" r="8" fill="#fff3c8"/><path d="M286 118h52v60h-52Z" fill="#7a5538"/><path d="M282 128h60v7h-60Zm0 30h60v7h-60Z" fill="#4f3524"/>`),
  stookhok: () => cave('#4b3440', '#3e2a36', '#33222d', `<defs>${glow('g', '#ff9a3d', .8)}</defs><circle cx="180" cy="104" r="120" fill="url(#g)"/><path d="M156 0h48v34h-48Z" fill="#2f262c"/><path d="M108 176v-78q0-68 72-68t72 68v78Z" fill="#3c3238"/><path d="M100 170h160v14H100Z" fill="#2a2126"/><circle cx="180" cy="106" r="42" fill="#241b20"/><circle cx="180" cy="106" r="33" fill="#ff8a2b"/><path d="M180 78q20 20 14 38t-14 16-14-16 14-38Z" fill="#ffd45c"/><path d="M147 106h66M180 73v66" stroke="#241b20" stroke-width="5"/><g fill="#1d1a24"><circle cx="24" cy="172" r="22"/><circle cx="54" cy="182" r="19"/><circle cx="338" cy="176" r="24"/><circle cx="306" cy="186" r="16"/></g>`),
  wolk: () => `<path d="M0 0h360v200H0Z" fill="#4b3440"/><g fill="#2a232c"><circle cx="60" cy="150" r="60"/><circle cx="150" cy="170" r="70"/><circle cx="250" cy="160" r="66"/><circle cx="330" cy="140" r="56"/></g><g fill="#16131b"><circle cx="100" cy="190" r="56"/><circle cx="200" cy="196" r="62"/><circle cx="300" cy="196" r="54"/><circle cx="20" cy="196" r="44"/></g><g fill="#fff" opacity=".12"><circle cx="86" cy="128" r="15"/><circle cx="232" cy="124" r="17"/></g>`,
  kasteel: () => `<defs>${sky('s', '#14202b', '#36605a')}${glow('g', '#8df27c', .5)}</defs><path d="M0 0h360v200H0Z" fill="url(#s)"/>${stars(nightSky, '#d9f7d2')}<circle cx="180" cy="84" r="116" fill="url(#g)"/><path d="M0 160 70 92l44 38 66-72 72 74 40-34 68 62v40H0Z" fill="#223a40"/>${castle(180, 128, 1, '#16272d', '#0b1519', '#8df27c')}<path d="M0 172q90-22 180-10t180-6v44H0Z" fill="#1c2f33"/><path d="M168 200q-14-20 12-34 14-10 0-34" fill="none" stroke="#6c8580" stroke-width="7" stroke-linecap="round" stroke-dasharray="1 13"/>`,
  poort: () => gate(false), poortopen: () => gate(true),
  gang: () => cave('#46545b', '#3a464c', '#2b363c', `<defs>${glow('g', '#7cf06a', .5)}</defs>${[70, 290].map(x => `<circle cx="${x}" cy="66" r="58" fill="url(#g)"/><path d="M${x - 5} 78h10l-2 30h-6Z" fill="#232c31"/><path d="M${x} 44q12 14 7 26t-7 10-7-10 7-26Z" fill="#a6ff8f"/>`).join('')}<path d="M146 164V88q0-30 34-30t34 30v76Z" fill="#232c31"/>`),
  kerker: () => cave('#46545b', '#3a464c', '#2b363c', `<path d="M96 200V86q0-60 84-60t84 60v114Z" fill="#1c2327"/><path d="M96 200V86q0-60 84-60t84 60v114" fill="none" stroke="#66757d" stroke-width="10"/>`),
  troon: () => `<defs>${sky('s', '#1d3a30', '#0f1c1a')}${glow('g', '#8df27c', .6)}</defs><path d="M0 0h360v200H0Z" fill="url(#s)"/><circle cx="180" cy="86" r="130" fill="url(#g)"/><g fill="#2c4b42"><path d="M20 0h34v200H20Zm286 0h34v200h-34Z"/></g><g fill="#3b6156"><path d="M14 0h46v14H14Zm286 0h46v14h-46ZM14 176h46v24H14Zm286 0h46v24h-46Z"/></g><g fill="#2f7a4d"><path d="M80 0h38v96l-19-14-19 14Zm162 0h38v96l-19-14-19 14Z"/></g><g fill="#c9d3d8"><path d="M89 36q10-6 20 0v14q-10 14-20 0Zm162 0q10-6 20 0v14q-10 14-20 0Z"/></g><path d="M134 200V56l16 14 14-30 16 24 16-24 14 30 16-14v144Z" fill="#76858d"/><path d="M148 200V96h64v104Z" fill="#8a2f45"/><path d="M96 178h168l16 22H80Z" fill="#4e5f66"/>`,
  avond: () => garden(true, `<path d="M0 34q60 34 120 8t120 4 120-12" fill="none" stroke="#1c2450" stroke-width="2.5"/><g>${[[24, 45, '#ffd66b'], [58, 51, '#ff8fa8'], [92, 49, '#8fe0c0'], [126, 40, '#ffd66b'], [160, 38, '#9ec8ff'], [196, 42, '#ff8fa8'], [232, 46, '#ffd66b'], [268, 47, '#8fe0c0'], [304, 43, '#ff8fa8'], [338, 37, '#ffd66b']].map(([x, y, color]) => `<circle cx="${x}" cy="${y}" r="9" fill="${color}" opacity=".3"/><circle cx="${x}" cy="${y}" r="4.5" fill="${color}"/>`).join('')}</g>` + cushion(66, 178, '#e79fb2', '#d88299') + cushion(180, 188, '#8fb9e2', '#76a3d1') + cushion(294, 178, '#f0cb7b', '#deb35b')),
  licht: () => `<defs>${sky('s', '#141a40', '#463b78')}<linearGradient id="b" x1=".7" x2=".4" y2="1"><stop stop-color="#7ff5e6" stop-opacity=".95"/><stop offset="1" stop-color="#7ff5e6" stop-opacity="0"/></linearGradient>${glow('g', '#a9fff4', .9)}</defs><path d="M0 0h360v200H0Z" fill="url(#s)"/>${stars(nightSky)}<path d="M268 20 210 200h108L290 20Z" fill="url(#b)"/><circle cx="279" cy="24" r="56" fill="url(#g)"/><g fill="none" stroke="#d9fffa" stroke-width="3.5" stroke-linecap="round"><path d="M279 24q10-8 14 2t-12 14-22-10 14-28 34 14-16 38"/></g><path d="M0 168 60 140l74 34h226v26H0Z" fill="#2a2148"/>${snowOn(172, 5)}`
};
const fronts = {
  pot: () => `<path d="M122 108h116l-14 92h-88Z" fill="#c8744c"/><path d="M114 96h132v22H114Z" fill="#dd8a5e"/><path d="M122 118h116l-1.5 9H123.5Z" fill="#a85a38"/><path d="M150 146q30 14 60 0" fill="none" stroke="#dd8a5e" stroke-width="5" stroke-linecap="round"/>`,
  kerker: () => bars(108, 254, 30, '#8b99a0'),
  // The table at the party, with what you chose. table: where the plates are.
  tafel: ({choice: {feest} = {}, table = []}) => feest ? `<path d="M-6 172h372v34H-6Z" fill="#fff6e6"/><path d="M-6 172h372v8q-11 11-23 0-12 11-23 0-12 11-23 0-12 11-23 0-12 11-23 0-12 11-23 0-12 11-23 0-12 11-23 0-12 11-23 0-12 11-23 0-12 11-23 0-12 11-23 0-12 11-23 0-12 11-23 0-12 11-23 0-12 11-24 0Z" fill="#e0564f"/>${table.map(x => food[feest](x, 176)).join('')}` : ''
};

// ---------- The maps ----------
const ledge = (y, color, line) => `<path d="M0 ${y}h360v8H0Z" fill="${color}"/><path d="M0 ${y + 8}h360v4H0Z" fill="${line}"/>`;
scenes.kaart1 = () => `<defs>${sky('s', '#27305f', '#c78f9f')}${glow('g', '#ffd98a', .75)}${glow('w', '#fbe9b4', .5)}</defs><path d="M0 0h360v520H0Z" fill="url(#s)"/>${stars([[30, 30], [84, 62, 1.1], [132, 24, 1.8], [310, 84, 1.2], [334, 32], [20, 104, 1.1], [282, 26, 1.1], [60, 134, 1]])}
<circle cx="58" cy="62" r="58" fill="url(#w)"/><circle cx="58" cy="62" r="20" fill="#fbe9b4"/>
<path d="M206 40h64v190h-64Z" fill="#8a4a4c"/><path d="M198 26h80v20h-80Z" fill="#6d3745"/><path d="M196 27q20-11 42-4t42 3v7h-84Z" fill="#f4f8ff"/><g fill="#2a232c" opacity=".78"><circle cx="238" cy="12" r="13"/><circle cx="256" cy="-2" r="16"/><circle cx="222" cy="-4" r="13"/></g>
<path d="M34 236 180 118l146 118Z" fill="#7f3f4c"/><path d="M22 240 180 112l158 128-10 11L180 131 32 251Z" fill="#f4f8ff"/>
<path d="M50 232h260v172H50Z" fill="#c9605a"/><path d="M50 316h260v8H50Z" fill="#a84a4a"/>
<path d="M152 172h56v44h-56Z" fill="#ffe6a3"/><path d="M180 172v44m-28-22h56" stroke="#7f3f4c" stroke-width="5"/><circle cx="180" cy="194" r="52" fill="url(#g)"/>
<path d="M82 340h52v40H82Zm142 0h52v40h-52Z" fill="#ffe6a3"/><path d="M108 340v40m-26-20h52m116-20v40m-26-20h52" stroke="#7f3f4c" stroke-width="5"/><path d="M160 404v-46q0-18 20-18t20 18v46Z" fill="#4a3245"/><circle cx="192" cy="376" r="3" fill="#f0cb7b"/>
<path d="M298 404 330 232m-8 172 32-172" stroke="#e8c48c" stroke-width="6" stroke-linecap="round"/><path d="m301 384 24 0m-19-28 24 0m-19-28 24 0m-19-28 24 0m-19-28 24 0" stroke="#d2a565" stroke-width="5" stroke-linecap="round"/>
<path d="M0 396q90-14 180-6t180-4v134H0Z" fill="#79a67c"/><path d="M0 430q120-16 220-2t140-6v98H0Z" fill="#8dbb82"/>${pickets(388, '#fdfaf4', -6, 46)}${tree(20, 402, .9, '#5f8f78')}
<g transform="translate(312 442) scale(.52)"><path d="M-58-92H58L44 0h-88Z" fill="#c8744c"/><path d="M-66-104H66v22H-66Z" fill="#dd8a5e"/></g>${cushion(112, 446, '#e79fb2', '#d88299')}${cushion(210, 452, '#8fb9e2', '#76a3d1')}
${[[36, 506, 70], [84, 510, 84], [186, 508, 78], [262, 496, 66]].map(([x, y, turn]) => paw(x, y, turn, .8)).join('')}`;
scenes.kaart2 = () => `<defs>${sky('s', '#101b24', '#41706a')}${glow('g', '#8df27c', .6)}</defs><path d="M0 0h360v520H0Z" fill="url(#s)"/>${stars([[30, 34], [76, 70, 1.1], [328, 48, 1.7], [300, 110, 1.1], [22, 128, 1.2], [340, 150, 1.1], [58, 18, 1.1]], '#d9f7d2')}
<circle cx="180" cy="110" r="150" fill="url(#g)"/><path d="M0 330 60 262l50 40 70-80 80 84 44-40 56 50v204H0Z" fill="#1d3338"/>
<path d="M116 200V44h-12V22h14v10h16V22h16v10h20V22h16v10h20V22h16v10h16V22h14v22h-12v156Z" fill="#34474f"/><path d="M174 22V-6l30 10-24 10v8Z" fill="#2f7a4d"/><path d="M150 72h60v62h-60Z" fill="#8df27c" opacity=".35"/>
<path d="M44 300V150H34v-20h12v9h12v-9h14v9h12v-9h12v20H86v150Zm230 0V150h-10v-20h12v9h12v-9h14v9h12v-9h12v20h-10v150Z" fill="#2c3d44"/><path d="M70 196h220v210H70Z" fill="#3d525b"/>${ledge(196, '#4f6671', '#2c3d44')}${ledge(290, '#4f6671', '#2c3d44')}
<g fill="#1a2529"><path d="M92 288v-46q0-16 17-16t17 16v46Zm142 0v-46q0-16 17-16t17 16v46Z"/><path d="M138 404v-62q0-30 42-30t42 30v62Z"/></g><g stroke="#8b99a0" stroke-width="4"><path d="M100 230v58m9-60v60m9-58v58m124-58v58m9-60v60m9-58v58"/></g><path d="M146 404v-60q0-24 34-24t34 24v60Z" fill="#76858d"/><path d="M180 320v84m-34-52h68" stroke="#56646b" stroke-width="4"/>
<g fill="#8df27c"><path d="M54 178h12v18H54Zm240 0h12v18h-12ZM54 226h12v18H54Zm240 0h12v18h-12Z"/></g>
<path d="M0 392q90-12 180-2t180-4v134H0Z" fill="#223b3e"/><path d="M0 430q120-14 220-2t140-6v98H0Z" fill="#2b4a4a"/><path d="M160 520q-14-46 12-66 14-12 8-50" fill="none" stroke="#54706c" stroke-width="26" stroke-linecap="round" opacity=".55"/>
${[30, 330].map(x => `<circle cx="${x}" cy="392" r="42" fill="url(#g)"/><path d="M${x - 5} 404h10l-2 34h-6Z" fill="#131f22"/><path d="M${x} 372q12 14 7 26t-7 10-7-10 7-26Z" fill="#a6ff8f"/>`).join('')}`;

Object.assign(scenes, scenes3, scenes4, scenes5);
// Every map has its own height.
const heights = {kaart1: 520, kaart2: 520, kaart3: 2124, kaart4: 2124, kaart5: 2124};

const picture = (inside, high) => `<svg viewBox="0 0 360 ${high}" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${inside}</svg>`;
// state: {choice: what you chose, so you see it back}, and for the long maps {done: the chapter is finished, count: how many
// of its first ten puzzles are solved}.
export const decor = (name, state = {}) => single(picture(scenes[name](state), heights[name] || 200));
export const front = (name, state = {}) => fronts[name] ? single(picture(fronts[name](state), 200)) : '';
export const decors = Object.keys(scenes);
