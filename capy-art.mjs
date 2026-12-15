// Hand-drawn art for the capybara house: one dollhouse strip with four rooms (400×300 each)
// and a small set of sticker icons. Inline SVG, so CSS can light the rooms by time of day.
const ink = 'stroke="#4a302b" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
const thin = 'stroke="#4a302b" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"';

// A window pane with the shared sky: sun by day, moon and stars at night.
function sky(id, x, y, w, h, arch) {
  const r = arch ? w / 2 : 10;
  const shape = arch
    ? `M${x} ${y + h}V${y + r}a${r} ${r} 0 0 1 ${w} 0V${y + h}Z`
    : `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 -${r} ${r}h-${w - 2 * r}a${r} ${r} 0 0 1 -${r} -${r}v-${h - 2 * r}a${r} ${r} 0 0 1 ${r} -${r}Z`;
  return `<clipPath id="ch-clip-${id}"><path d="${shape}"/></clipPath>
  <g clip-path="url(#ch-clip-${id})">
    <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#ch-sky)"/>
    <g class="ch-stars" fill="#fff6d8"><circle cx="${x + w * .22}" cy="${y + h * .3}" r="1.6"/><circle cx="${x + w * .68}" cy="${y + h * .18}" r="1.3"/><circle cx="${x + w * .8}" cy="${y + h * .45}" r="1.8"/><circle cx="${x + w * .4}" cy="${y + h * .52}" r="1.1"/></g>
    <circle class="ch-sun" cx="${x + w * .7}" cy="${y + h * .34}" r="${w * .12}" fill="#ffe6a3"/>
    <path class="ch-moon" d="M${x + w * .66} ${y + h * .2}a${w * .12} ${w * .12} 0 1 0 ${w * .14} ${w * .17}a${w * .1} ${w * .1} 0 0 1 -${w * .14} -${w * .17}Z" fill="#fff0c2"/>
    <path class="ch-hill-far" d="M${x - 5} ${y + h * .78}q${w * .3} -${h * .25} ${w * .6} -${h * .06}t${w * .5} ${h * .02}V${y + h + 5}H${x - 5}Z"/>
    <path class="ch-hill-near" d="M${x - 5} ${y + h * .9}q${w * .45} -${h * .2} ${w + 10} -${h * .02}V${y + h + 5}H${x - 5}Z"/>
  </g>
  <path d="${shape}" fill="none" ${ink}/>`;
}

const living = `
  <rect y="-300" width="400" height="522" fill="#f3d6bd"/>
  <path d="M14 -300v522M42 -300v522M70 -300v522M98 -300v522M126 -300v522M154 -300v522M182 -300v522M210 -300v522M238 -300v522M266 -300v522M294 -300v522M322 -300v522M350 -300v522M378 -300v522" stroke="#f8e2cd" stroke-width="9"/>
  <rect y="222" width="400" height="78" fill="#d59b6d"/>
  <path d="M0 246h400M0 272h400M60 222v24M190 222v24M320 222v24M120 246v26M260 246v26M30 272v28M170 272v28M350 272v28" ${thin} stroke="#b47a52" stroke-width="2"/>
  <g class="ch-ceiling"><path d="M318 -300v262" stroke="#4a302b" stroke-width="2.4"/><path d="M296 -14q0-26 22-26t22 26Z" fill="#9cc6a8" ${ink}/><circle class="ch-glow" cx="318" cy="-6" r="46" fill="url(#ch-glow)"/><path d="M310 -14h16" stroke="#ffe8a8" stroke-width="5" stroke-linecap="round"/>
    <circle cx="150" cy="-92" r="26" fill="#fff4e2" ${ink}/><path d="M150 -110v18l11 8" fill="none" ${ink}/></g>
  <rect y="214" width="400" height="10" fill="#fff1df" ${thin}/>
  ${sky('living', 38, 40, 104, 124, true)}
  <path d="M90 40v124M38 104h104" stroke="#fff4e2" stroke-width="6"/>
  <path d="M90 40v124M38 104h104" stroke="#4a302b" stroke-width="1.4" opacity=".25"/>
  <rect x="30" y="162" width="120" height="11" rx="4" fill="#fff4e2" ${ink}/>
  <g class="ch-lamp">
    <circle class="ch-glow" cx="214" cy="92" r="70" fill="url(#ch-glow)"/>
    <path d="M214 104v104m-17 6h34" ${ink}/>
    <path d="M196 70h36l12 36h-60Z" fill="#ffd98c" ${ink}/>
  </g>
  <rect x="282" y="58" width="72" height="56" rx="6" fill="#fff4e2" ${ink}/>
  <path d="M292 104l18-24 12 14 10-10 14 20Z" fill="#9cc48a" ${thin}/>
  <circle cx="333" cy="76" r="6" fill="#f6b26b" ${thin}/>
  <path d="M262 150q0-22 22-22h82q22 0 22 22v40H262Z" fill="#cf8172" ${ink}/>
  <path d="M276 150q0-10 12-10h28q12 0 12 10v20h-52Zm60 0q0-10 12-10h26q12 0 12 10v20h-50Z" fill="#e3a493" ${thin}/>
  <path d="M248 168q0-12 13-12t13 12v42h-26Zm128 0q0-12 13-12t13 12v42h-26Z" fill="#bd6f62" ${ink}/>
  <rect x="270" y="172" width="110" height="26" rx="9" fill="#e3a493" ${ink}/>
  <path d="M262 210v8m128-8v8" ${ink} stroke-width="5"/>
  <g data-item="rug"><ellipse cx="196" cy="268" rx="122" ry="24" fill="#f2c768" ${ink}/>
    <ellipse cx="196" cy="268" rx="104" ry="16" fill="none" stroke="#fff0c4" stroke-width="3" stroke-dasharray="2 9"/>
    <g fill="#e98973" ${thin} stroke-width="1.6"><circle cx="120" cy="266" r="5"/><circle cx="272" cy="270" r="5"/><circle cx="160" cy="278" r="4"/><circle cx="234" cy="258" r="4"/></g></g>
  <g data-item="ball"><circle cx="350" cy="262" r="17" fill="#fff6ea" ${ink}/>
    <path d="M350 245a17 17 0 0 1 0 34a10 17 0 0 0 0-34Z" fill="#e8806b"/><path d="M333 262h34" stroke="#6fb2c9" stroke-width="5"/>
    <circle cx="350" cy="262" r="17" fill="none" ${ink}/></g>`;

const kitchen = `
  <rect y="-300" width="400" height="522" fill="#dbe9d2"/>
  <rect y="112" width="400" height="110" fill="#cfe1c4"/>
  <path d="M0 136h400M0 160h400M0 184h400M0 208h400M24 112v110M48 112v110M72 112v110M96 112v110M120 112v110M144 112v110M168 112v110M192 112v110M216 112v110M240 112v110M264 112v110M288 112v110M312 112v110M336 112v110M360 112v110M384 112v110" stroke="#b9d2ac" stroke-width="1.6"/>
  <rect y="222" width="400" height="78" fill="#ecd7aa"/>
  <path d="M0 248h400M0 274h400" stroke="#d8bd86" stroke-width="2"/>
  <path d="M0 222h40v26H0Zm80 0h40v26H80Zm80 0h40v26h-40Zm80 0h40v26h-40Zm80 0h40v26h-40ZM40 248h40v26H40Zm80 0h40v26h-40Zm80 0h40v26h-40Zm80 0h40v26h-40Zm80 0h40v26h-40ZM0 274h40v26H0Zm80 0h40v26H80Zm80 0h40v26h-40Zm80 0h40v26h-40Zm80 0h40v26h-40Z" fill="#dfc591"/>
  <g class="ch-ceiling"><path d="M240 -300v250m120 -250v250" stroke="#4a302b" stroke-width="2.4"/><rect x="226" y="-52" width="148" height="10" rx="4" fill="#c98f63" ${ink}/>
    <path d="M250 -42v18m30 -18v24m34 -24v16m34 -24v26" stroke="#4a302b" stroke-width="2"/>
    <path d="M240 -24q10-6 20 0l-4 14h-12Zm28 -2q12 0 12 12-12 2-12-12Zm38 -6q8 8 0 18-8-10 0-18Zm32 6h20l-3 16h-14Z" fill="#8cc07a" ${thin}/></g>
  <rect y="214" width="400" height="10" fill="#fff3dc" ${thin}/>
  ${sky('kitchen', 40, 30, 110, 78)}
  <path d="M95 30v78" stroke="#fff3dc" stroke-width="6"/>
  <rect x="32" y="106" width="126" height="10" rx="4" fill="#fff3dc" ${ink}/>
  <g data-item="plant"><path d="M82 72q-4-18 6-26M88 74q10-14 24-12M86 76q-16-6-22-20" fill="none" ${thin} stroke="#4f7b4c" stroke-width="3"/>
    <path d="M88 46q12 2 10 14-12-1-10-14Zm24 16q-2 12-14 12 1-11 14-12ZM64 56q12-2 16 10-12 2-16-10Z" fill="#8cc07a" ${thin}/>
    <path d="M70 80h34l-5 26H75Z" fill="#e08f68" ${ink}/><rect x="66" y="76" width="42" height="8" rx="3" fill="#f0aa83" ${thin}/></g>
  <rect x="12" y="150" width="170" height="64" rx="6" fill="#86ab92" ${ink}/>
  <rect x="6" y="140" width="182" height="14" rx="5" fill="#fff3dc" ${ink}/>
  <path d="M97 154v60" ${thin}/><path d="M80 174h8m18 0h8" ${ink} stroke-width="4"/>
  <path d="M30 140q2-16 18-16h20q14 0 16 16Z" fill="#f2c27e" ${ink}/>
  <path d="M44 124q4-8 8 0m8 0q4-8 8 0" fill="none" ${thin}/>
  <rect x="236" y="62" width="150" height="9" rx="3" fill="#c98f63" ${ink}/>
  <rect x="248" y="36" width="22" height="26" rx="6" fill="#fff6ea" ${thin}/><rect x="248" y="36" width="22" height="9" rx="4" fill="#e28d77" ${thin}/>
  <rect x="280" y="42" width="18" height="20" rx="5" fill="#fff6ea" ${thin}/><rect x="280" y="42" width="18" height="7" rx="3" fill="#f2c768" ${thin}/>
  <path d="M310 62q0-26 20-26t20 26Z" fill="#9cc6d8" ${thin}/><rect x="356" y="40" width="20" height="22" rx="10" fill="#f6b26b" ${thin}/>
  <rect x="250" y="132" width="120" height="82" rx="10" fill="#f7efe4" ${ink}/>
  <rect x="264" y="160" width="92" height="44" rx="8" fill="#5b4a52" ${thin}/>
  <path d="M272 168h76" stroke="#ffffff" stroke-width="3" opacity=".25"/>
  <g fill="#c8b9a8" ${thin}><circle cx="272" cy="146" r="5"/><circle cx="292" cy="146" r="5"/><circle cx="348" cy="146" r="5"/></g>
  <path d="M276 132q0-22 26-22h20q26 0 26 22Z" fill="#df7a62" ${ink}/>
  <path d="M268 118h88" ${ink} stroke-width="4"/>
  <g class="ch-steam" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round" opacity=".85"><path d="M296 102q-8-10 0-20t0-20"/><path d="M322 100q-8-10 0-20t0-20"/></g>
  <path d="M254 214v6m112-6v6" ${ink} stroke-width="5"/>`;

const bath = `
  <rect y="-300" width="400" height="522" fill="#d3e6ec"/>
  <path d="M0 -286h400M0 -260h400M0 -234h400M0 -208h400M0 -182h400M0 -156h400M0 -130h400M0 -104h400M0 -78h400M0 -52h400M0 -26h400M0 0h400M0 26h400M0 52h400M0 78h400M0 104h400M0 130h400M0 156h400M0 182h400M0 208h400M26 -300v522M52 -300v522M78 -300v522M104 -300v522M130 -300v522M156 -300v522M182 -300v522M208 -300v522M234 -300v522M260 -300v522M286 -300v522M312 -300v522M338 -300v522M364 -300v522M390 -300v522" stroke="#bfd8e0" stroke-width="1.6"/>
  <rect y="222" width="400" height="78" fill="#a8cbd5"/>
  <path d="M0 248h400M0 274h400M50 222v78M100 222v78M150 222v78M200 222v78M250 222v78M300 222v78M350 222v78" stroke="#8fb7c3" stroke-width="2"/>
  <g class="ch-ceiling"><path d="M186 -300v240m28 -240v240" stroke="#4a302b" stroke-width="2"/><path d="M180 -60h40l-6 24h-28Z" fill="#e08f68" ${ink}/>
    <path d="M186 -36q-10 20-6 44m14-44q0 26 6 40m12-40q10 16 4 34" fill="none" stroke="#5f9a52" stroke-width="3" stroke-linecap="round"/>
    <g fill="#8cc07a" ${thin} stroke-width="1.4"><ellipse cx="181" cy="-14" rx="5" ry="3"/><ellipse cx="197" cy="-2" rx="5" ry="3"/><ellipse cx="215" cy="-12" rx="5" ry="3"/><ellipse cx="183" cy="4" rx="5" ry="3"/></g></g>
  <rect y="214" width="400" height="10" fill="#f6fbfb" ${thin}/>
  <circle cx="330" cy="66" r="34" fill="#f4ead8" ${ink}/>
  ${sky('bath', 304, 40, 52, 52, true).replace(/M304 92V66a26 26 0 0 1 52 0V92Z/g, 'M304 66a26 26 0 1 0 52 0a26 26 0 1 0 -52 0Z')}
  <circle cx="86" cy="78" r="40" fill="#f4ead8" ${ink}/>
  <circle cx="86" cy="78" r="30" fill="#e7f6f8" ${thin}/>
  <path d="M68 80l20-22m-12 34 24-26" stroke="#ffffff" stroke-width="4" stroke-linecap="round"/>
  <path d="M60 214l6-48h40l6 48Z" fill="#fffaf2" ${ink}/>
  <path d="M40 150q0 22 46 22t46-22Z" fill="#fffaf2" ${ink}/>
  <rect x="36" y="142" width="100" height="12" rx="6" fill="#fffaf2" ${ink}/>
  <path d="M86 142v-12h12" fill="none" ${ink}/>
  <path d="M186 64h56" ${ink} stroke-width="4"/>
  <path d="M192 64h44v62l-8 6-7-6-7 6-7-6-7 6-8-6Z" fill="#f0b3b8" ${ink}/>
  <path d="M192 104h44m-44 10h44" stroke="#fbdadd" stroke-width="3"/>
  <path d="M376 150v-34q0-14-12-14-10 0-12 10" fill="none" ${ink} stroke-width="4"/>
  <path d="M206 150h184l-10 38q-5 18-24 18H240q-19 0-24-18Z" fill="#fffaf2" ${ink}/>
  <rect x="200" y="142" width="196" height="12" rx="6" fill="#f6fbfb" ${ink}/>
  <path d="M232 204l-6 12m144-12 6 12" ${ink} stroke-width="5"/>
  <g fill="#ffffff" ${thin} stroke-width="1.6"><circle cx="226" cy="138" r="9"/><circle cx="242" cy="130" r="12"/><circle cx="260" cy="139" r="8"/><circle cx="372" cy="138" r="7"/></g>
  <g data-item="duck"><path d="M300 140q-2-14 12-16 10 0 10 10l8 1-7 5q2 8-6 10h-14q-6 0-3-10Z" fill="#ffd45c" ${thin}/>
    <circle cx="314" cy="130" r="1.8" fill="#4a302b"/></g>`;

const bedroom = `
  <rect y="-300" width="400" height="522" fill="#ddd3ee"/>
  <g fill="#ebe4f7"><path d="M30 20l2 5 5 1-4 3 1 5-4-3-5 3 1-5-4-3 5-1Z"/><path d="M190 30l2 5 5 1-4 3 1 5-4-3-5 3 1-5-4-3 5-1Z"/><path d="M360 26l2 5 5 1-4 3 1 5-4-3-5 3 1-5-4-3 5-1Z"/><path d="M170 150l2 5 5 1-4 3 1 5-4-3-5 3 1-5-4-3 5-1Z"/><path d="M240 100l2 5 5 1-4 3 1 5-4-3-5 3 1-5-4-3 5-1Z"/></g>
  <rect y="222" width="400" height="78" fill="#b49fcb"/>
  <path d="M0 246h400M0 272h400M80 222v24M220 222v24M350 222v24M140 246v26M290 246v26M40 272v28M190 272v28M330 272v28" stroke="#9883b3" stroke-width="2"/>
  <g class="ch-ceiling ch-mobile"><path d="M300 -300v236" stroke="#4a302b" stroke-width="2"/><path d="M260 -64h80" ${ink}/>
    <path d="M262 -64v26m76 -26v34m-38 0v14" stroke="#4a302b" stroke-width="1.6"/>
    <path d="M262 -38l4 8 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1Z" fill="#ffe08a" ${thin}/>
    <path d="M338 -30a10 10 0 1 0 8 15 8 8 0 0 1-8-15Z" fill="#fff0c2" ${thin}/><circle cx="300" cy="-44" r="7" fill="#f6a9c0" ${thin}/></g>
  <rect y="214" width="400" height="10" fill="#f6effc" ${thin}/>
  <path class="ch-garland" d="M0 18q100 34 200 6t200 8" fill="none" ${thin}/>
  <g class="ch-fairy"><circle cx="40" cy="28" r="5" fill="#ffe08a" ${thin}/><circle cx="100" cy="36" r="5" fill="#f6a9c0" ${thin}/><circle cx="160" cy="30" r="5" fill="#a9d8e8" ${thin}/><circle cx="240" cy="20" r="5" fill="#ffe08a" ${thin}/><circle cx="300" cy="22" r="5" fill="#f6a9c0" ${thin}/><circle cx="360" cy="28" r="5" fill="#a9d8e8" ${thin}/></g>
  ${sky('bed', 44, 56, 96, 112, true)}
  <path d="M92 56v112M44 116h96" stroke="#fbf3ff" stroke-width="6"/>
  <path d="M34 52q-8 60 6 124h18q-12-62 0-124Zm116 0q8 60-6 124h-18q12-62 0-124Z" fill="#f1c4d3" ${ink}/>
  <rect x="30" y="168" width="124" height="10" rx="4" fill="#fbf3ff" ${ink}/>
  <g class="ch-lamp"><circle class="ch-glow" cx="186" cy="150" r="60" fill="url(#ch-glow)"/>
    <rect x="164" y="176" width="44" height="40" rx="6" fill="#c69a74" ${ink}/><path d="M168 194h36" ${thin}/>
    <path d="M186 176v-14" ${ink}/><path d="M172 162h28l-5-20h-18Z" fill="#ffd98c" ${ink}/></g>
  <path d="M230 214V124q0-22 22-22h118q22 0 22 22v90" fill="#8b6fae" ${ink}/>
  <path d="M244 126q0-12 12-12h110q12 0 12 12v24H244Z" fill="#a387c4" ${thin}/>
  <rect x="236" y="164" width="164" height="42" rx="10" fill="#f3d38b" ${ink}/>
  <path d="M262 164v42m28-42v42m28-42v42m28-42v42m28-42v42" stroke="#e6bd6c" stroke-width="2"/>
  <path d="M250 150q0-12 14-12h40q12 0 12 12v14h-66Z" fill="#fffaf2" ${ink}/>
  <path d="M236 206v10m160-10v10" ${ink} stroke-width="5"/>
  <g data-item="pillow"><path d="M346 126l6 13 14 1-11 9 4 14-13-8-12 8 4-14-11-9 14-1Z" fill="#ffd45c" ${ink} stroke-width="2.4"/></g>`;

export const houseSvg = `<svg class="ch-house-art" viewBox="0 0 1600 300" preserveAspectRatio="xMidYMax meet" aria-hidden="true" focusable="false">
  <defs>
    <linearGradient id="ch-sky" x1="0" y1="0" x2="0" y2="1"><stop class="ch-sky-a" offset="0"/><stop class="ch-sky-b" offset="1"/></linearGradient>
    <radialGradient id="ch-glow"><stop offset="0" stop-color="#ffe2a0" stop-opacity=".9"/><stop offset="1" stop-color="#ffe2a0" stop-opacity="0"/></radialGradient>
  </defs>
  <g data-room="living">${living}</g>
  <g data-room="kitchen" transform="translate(400 0)">${kitchen}</g>
  <g data-room="bath" transform="translate(800 0)">${bath}</g>
  <g data-room="bedroom" transform="translate(1200 0)">${bedroom}</g>
</svg>`;

// 24×24 sticker icons: colored fill with a cacao outline.
const s = 'stroke="#4a302b" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"';
const icon = body => `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${body}</svg>`;
export const icons = {
  berry: icon(`<circle cx="8" cy="14" r="4.5" fill="#6f7fd0" ${s}/><circle cx="16" cy="14" r="4.5" fill="#8a77c9" ${s}/><circle cx="12" cy="18.5" r="4" fill="#5f6fc2" ${s}/><path d="M12 9q1-4 5-5-1 4-5 5Z" fill="#8cc07a" ${s}/>`),
  melon: icon(`<path d="M3 9h18a9 9 0 0 1-18 0Z" fill="#8cc07a" ${s}/><path d="M5.5 9h13a6.5 6.5 0 0 1-13 0Z" fill="#f07a72"/><path d="M9 12v.5m3 1.5v.5m3-2v.5" ${s}/><path d="M3 9h18a9 9 0 0 1-18 0Z" fill="none" ${s}/>`),
  water: icon(`<path d="M6 5h12l-1.5 15h-9Z" fill="#fff" ${s}/><path d="M7.2 10h9.6l-1 9.4H8.2Z" fill="#8fd0e6"/><path d="M6 5h12l-1.5 15h-9Z" fill="none" ${s}/>`),
  juice: icon(`<path d="M7 8h10v13H7Z" fill="#f6c34f" ${s}/><path d="M7 8l2-3h6l2 3" fill="#fff2c4" ${s}/><path d="M14 5l2-3h3" fill="none" ${s}/><circle cx="12" cy="14.5" r="2.6" fill="#e86a5a" ${s}/>`),
  soap: icon(`<rect x="4" y="10" width="16" height="9" rx="4" fill="#f5b5c8" ${s}/><path d="M8 13h5" stroke="#fff" stroke-width="2" stroke-linecap="round"/><circle cx="16" cy="6" r="2.6" fill="#e3f4f8" ${s}/><circle cx="10.5" cy="5" r="1.6" fill="#e3f4f8" ${s}/>`),
  bubbles: icon(`<circle cx="9" cy="14" r="5.5" fill="#d7eef6" ${s}/><circle cx="16.5" cy="9" r="3.8" fill="#e8f6fb" ${s}/><circle cx="17" cy="17.5" r="2.5" fill="#e8f6fb" ${s}/><path d="M6.5 12.5q1-2 3-2" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>`),
  ball: icon(`<circle cx="12" cy="12" r="8.5" fill="#fff6ea" ${s}/><path d="M12 3.5a8.5 8.5 0 0 1 0 17a5 8.5 0 0 0 0-17Z" fill="#e8806b"/><path d="M3.5 12h17" stroke="#6fb2c9" stroke-width="2.6"/><circle cx="12" cy="12" r="8.5" fill="none" ${s}/>`),
  duck: icon(`<path d="M5 14q-1-7 6-8 6 0 6 5l4 1-4 2.5q1 5-5 5H9q-5 0-4-5.5Z" fill="#ffd45c" ${s}/><circle cx="12.5" cy="10" r="1" fill="#4a302b"/><path d="M8 15q3 2 6 0" fill="none" ${s}/>`),
  rug: icon(`<ellipse cx="12" cy="13" rx="10" ry="6" fill="#f2c768" ${s}/><ellipse cx="12" cy="13" rx="6.5" ry="3.4" fill="none" stroke="#fff0c4" stroke-width="1.6" stroke-dasharray="1 2.4"/><circle cx="12" cy="13" r="1.8" fill="#e98973"/>`),
  pillow: icon(`<path d="M12 3l2.7 5.6 6.1.7-4.5 4.2 1.2 6.1L12 16.6l-5.5 3 1.2-6.1-4.5-4.2 6.1-.7Z" fill="#ffd45c" ${s}/>`),
  plant: icon(`<path d="M12 12q-1-5 2-8M12 12q3-3 7-3M12 12q-4-1-6-5" fill="none" ${s} stroke="#4f7b4c"/><path d="M14 4q3 1 2 4-3-1-2-4Zm5 5q-1 3-4 3 1-3 4-3ZM6 7q3-1 4 3-3 0-4-3Z" fill="#8cc07a" ${s}/><path d="M7 13h10l-1.5 8h-7Z" fill="#e08f68" ${s}/>`),
  pet: icon(`<path d="M12 20s-8-4.6-8-10a4.3 4.3 0 0 1 8-2.2A4.3 4.3 0 0 1 20 10c0 5.4-8 10-8 10Z" fill="#f3a2b4" ${s}/><path d="M7.5 9.5q.5-2 2.5-2" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>`),
  play: null,
  sleep: icon(`<path d="M15 3.5a8.5 8.5 0 1 0 5.5 13A7 7 0 0 1 15 3.5Z" fill="#b6a3e0" ${s}/><path d="M17 5h3l-3 3h3" fill="none" ${s}/>`),
  basket: icon(`<path d="M3 10h18l-2 10H5Z" fill="#e6b57a" ${s}/><path d="M7 10l3-6m7 6-3-6" fill="none" ${s}/><path d="M8 13v4m4-4v4m4-4v4" ${s}/>`),
  food: icon(`<path d="M5 20q-2-2 0-5l8-9 5 5-9 8q-2 2-4 1Z" fill="#f29a4e" ${s}/><path d="M14 6q0-4 3-4m-1 5q3-2 5 0m-6-1q1-3 4-3" fill="none" stroke="#5f9a52" stroke-width="1.8" stroke-linecap="round"/><path d="M8 13l2 2m1-5 2 2" ${s}/>`),
  drink: icon(`<path d="M12 3q6 7 6 11a6 6 0 0 1-12 0q0-4 6-11Z" fill="#7cc6e0" ${s}/><path d="M9.5 14q0 2 2 3" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>`),
  clean: null,
  joy: null,
  living: icon(`<path d="M4 12q0-4 4-4h8q4 0 4 4v3H4Z" fill="#e3a493" ${s}/><path d="M2.5 13q0-2 2-2t2 2v5h-4Zm15 0q0-2 2-2t2 2v5h-4Z" fill="#cf8172" ${s}/><rect x="5" y="14" width="14" height="4" rx="1.5" fill="#e3a493" ${s}/><path d="M4 18v2m16-2v2" ${s}/>`),
  kitchen: icon(`<path d="M4 11h16v3a7 7 0 0 1-7 7h-2a7 7 0 0 1-7-7Z" fill="#df7a62" ${s}/><path d="M2 11h20" ${s}/><path d="M9 8q-1-2 0-4m4 4q-1-2 0-4" fill="none" ${s}/>`),
  bath: icon(`<path d="M3 11h18l-1.5 5q-1 3-4 3h-7q-3 0-4-3Z" fill="#fffaf2" ${s}/><path d="M5 11V6a2 2 0 0 1 4 0" fill="none" ${s}/><path d="M6 19l-1 2m13-2 1 2" ${s}/><circle cx="12" cy="9" r="1.6" fill="#d7eef6" ${s}/><circle cx="15.5" cy="8.2" r="2.1" fill="#d7eef6" ${s}/>`),
  bedroom: icon(`<path d="M3 19V8m18 11v-6H3" fill="none" ${s}/><rect x="3" y="12" width="18" height="5" rx="1.5" fill="#f3d38b" ${s}/><rect x="4.5" y="9" width="6" height="3.4" rx="1.5" fill="#fffaf2" ${s}/>`),
  shop: icon(`<path d="M4 9h16v11H4Z" fill="#fff6ea" ${s}/><path d="M3 9l2-5h14l2 5q0 2.5-3 2.5T15 9q0 2.5-3 2.5T9 9q0 2.5-3 2.5T3 9Z" fill="#f2a28f" ${s}/><path d="M10 20v-5h4v5" fill="#c9e3ea" ${s}/>`),
  outfit: icon(`<path d="M12 7V5.5a2 2 0 1 1 2 2" fill="none" ${s}/><path d="M12 7 3 15q-1 2 1 2h16q2 0 1-2Z" fill="#c9b5ea" ${s}/>`),
  coin: icon(`<circle cx="12" cy="12" r="8.5" fill="#f8c95a" ${s}/><circle cx="12" cy="12" r="5.5" fill="none" stroke="#e5a83a" stroke-width="1.6"/><path d="M10.5 9.5 12 8.5v7" fill="none" ${s}/>`)
};
icons.play = icons.ball;
icons.clean = icons.bubbles;
icons.joy = icons.pet;
