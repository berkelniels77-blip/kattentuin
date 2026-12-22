// Hand-drawn art for the capybara house: one dollhouse strip with four rooms (400×300 each)
// and a small set of sticker icons. Inline SVG, so CSS can light the rooms by time of day.
// Only the capybara has an ink outline; furniture is drawn in plain shapes, so your pet stands out.
const ink = 'stroke="#8d6955" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
const thin = 'stroke="#8d6955" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"';
const soft = 'stroke="#4a302b" stroke-opacity=".1" stroke-width="2" stroke-linejoin="round"';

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
  <path d="${shape}" fill="none" stroke="#fff4e2" stroke-width="5"/>`;
}

const living = `
  <rect y="-900" width="400" height="1122" fill="#f3d6bd"/>
  <path d="M14 -900v1122M42 -900v1122M70 -900v1122M98 -900v1122M126 -900v1122M154 -900v1122M182 -900v1122M210 -900v1122M238 -900v1122M266 -900v1122M294 -900v1122M322 -900v1122M350 -900v1122M378 -900v1122" stroke="#f8e2cd" stroke-width="9"/>
  <rect y="222" width="400" height="140" fill="#d59b6d"/>
  <path d="M0 246h400M0 272h400M60 222v24M190 222v24M320 222v24M120 246v26M260 246v26M30 272v28M170 272v28M350 272v28" stroke="#c58a5e" stroke-width="2"/>
  <g class="ch-ceiling"><path d="M318 -900v862" stroke="#8d6955" stroke-width="2.4"/><path d="M296 -14q0-26 22-26t22 26Z" fill="#9cc6a8" ${soft}/><circle class="ch-glow" cx="318" cy="-6" r="46" fill="url(#ch-glow)"/><path d="M310 -14h16" stroke="#ffe8a8" stroke-width="5" stroke-linecap="round"/>
    <circle cx="150" cy="-92" r="26" fill="#fff4e2" ${soft}/><path d="M150 -110v18l11 8" fill="none" ${ink}/></g>
  <rect y="214" width="400" height="10" fill="#fff1df" ${soft}/>
  ${sky('living', 38, 40, 104, 124, true)}
  <path d="M90 40v124M38 104h104" stroke="#fff4e2" stroke-width="6"/>
  <path d="M90 40v124M38 104h104" stroke="#4a302b" stroke-width="1.4" opacity=".25"/>
  <rect x="30" y="162" width="120" height="11" rx="4" fill="#fff4e2" ${soft}/>
  <g class="ch-lamp">
    <circle class="ch-glow" cx="214" cy="92" r="70" fill="url(#ch-glow)"/>
    <path d="M214 104v104m-17 6h34" ${ink}/>
    <path d="M196 70h36l12 36h-60Z" fill="#ffd98c" ${soft}/>
  </g>
  <rect x="282" y="58" width="72" height="56" rx="6" fill="#fff4e2" ${soft}/>
  <path d="M292 104l18-24 12 14 10-10 14 20Z" fill="#9cc48a" ${soft}/>
  <circle cx="333" cy="76" r="6" fill="#f6b26b" ${soft}/>
  <path d="M262 150q0-22 22-22h82q22 0 22 22v40H262Z" fill="#cf8172" ${soft}/>
  <path d="M276 150q0-10 12-10h28q12 0 12 10v20h-52Zm60 0q0-10 12-10h26q12 0 12 10v20h-50Z" fill="#e3a493" ${soft}/>
  <path d="M248 168q0-12 13-12t13 12v42h-26Zm128 0q0-12 13-12t13 12v42h-26Z" fill="#bd6f62" ${soft}/>
  <rect x="270" y="172" width="110" height="26" rx="9" fill="#e3a493" ${soft}/>
  <path d="M262 210v8m128-8v8" ${ink} stroke-width="5"/>
  <g data-item="open-haard"><rect x="26" y="168" width="128" height="58" rx="4" fill="#b9604c"/><path d="M26 183h128M26 198h128M26 212h128M48 168v15m34-15v15m34-15v15M36 183v15m108-15v15M48 198v14m84-14v14" stroke="#a04f3e" stroke-width="2"/>
    <rect x="18" y="158" width="144" height="13" rx="5" fill="#fff4e2"/><path d="M52 226v-22q0-16 38-16t38 16v22Z" fill="#3b2630"/>
    <circle class="ch-glow" cx="90" cy="208" r="60" fill="url(#ch-glow)" style="opacity:.5"/><g class="ch-fire"><path d="M90 192q17 13 14 26-3 8-14 8t-14-8q-2-10 6-15 2 5 5 5 5-6 3-16Z" fill="#f9893c"/><path d="M91 206q8 7 6 14-2 5-7 5t-7-5q-1-5 4-9 1 3 2 3 3-3 2-8Z" fill="#ffd873"/></g>
    <path d="M66 224h48M70 219l40 6" stroke="#8a5a44" stroke-width="6" stroke-linecap="round"/>
    <path d="M40 171h15v17l7 6q2 6-5 7h-9q-8 0-8-8Zm86 0h15v17l7 6q2 6-5 7h-9q-8 0-8-8Z" fill="#d8404a"/><rect x="38" y="168" width="19" height="8" rx="3" fill="#fff"/><rect x="124" y="168" width="19" height="8" rx="3" fill="#fff"/></g>
  <g data-item="rug"><ellipse cx="196" cy="268" rx="122" ry="24" fill="#f2c768" ${soft}/>
    <ellipse cx="196" cy="268" rx="104" ry="16" fill="none" stroke="#fff0c4" stroke-width="3" stroke-dasharray="2 9"/>
    <g fill="#e98973" ${soft}><circle cx="120" cy="266" r="5"/><circle cx="272" cy="270" r="5"/><circle cx="160" cy="278" r="4"/><circle cx="234" cy="258" r="4"/></g></g>
  <g data-item="kerstboom"><rect x="336" y="246" width="16" height="22" rx="3" fill="#8a5a44"/><path d="M320 262h48l-6 20h-36Z" fill="#d8404a"/><path d="M344 98q8 24 32 36-8 4-14 4 10 20 32 30-8 5-18 5 10 22 30 34-28 20-62 20t-62-20q20-12 30-34-10 0-18-5 22-10 32-30-6 0-14-4 24-12 32-36Z" transform="translate(0 24)" fill="#3f9468"/>
    <path d="M344 122q-8 24-32 36 8 4 14 4-10 20-32 30 8 5 18 5-10 22-30 34 28 20 62 20Z" fill="#35805a"/>
    <g fill="none" stroke="#ffe9b0" stroke-width="3" stroke-linecap="round"><path d="M322 160q24 10 42 0M308 198q38 14 72 0M296 236q48 16 96-2"/></g>
    <g class="ch-fairy"><circle cx="330" cy="172" r="5" fill="#ffd05a"/><circle cx="356" cy="180" r="5" fill="#e8434f"/><circle cx="318" cy="212" r="5" fill="#e8434f"/><circle cx="346" cy="214" r="5" fill="#7cc6e0"/><circle cx="374" cy="208" r="5" fill="#ffd05a"/><circle cx="306" cy="246" r="5" fill="#7cc6e0"/><circle cx="338" cy="252" r="5" fill="#ffd05a"/><circle cx="372" cy="246" r="5" fill="#e8434f"/></g>
    <path d="m344 104 6 12.5 13.5 1.8-9.9 9.4 2.5 13.5-12.1-6.6-12.1 6.6 2.5-13.5-9.9-9.4 13.5-1.8Z" fill="#ffd05a"/></g>
  <g data-item="ball" transform="translate(-62 16)"><circle cx="350" cy="262" r="17" fill="#fff6ea" ${soft}/>
    <path d="M350 245a17 17 0 0 1 0 34a10 17 0 0 0 0-34Z" fill="#e8806b"/><path d="M333 262h34" stroke="#6fb2c9" stroke-width="5"/></g>
  <g data-item="treintje" transform="translate(12 250)"><path d="M0 38h112" stroke="#8d6955" stroke-width="4" stroke-linecap="round"/><rect x="4" y="14" width="38" height="17" rx="4" fill="#58a5c9"/><path d="M8 14h30v-3q0-4-4-4H12q-4 0-4 4Z" fill="#f9c04a"/><path d="M42 26h12" stroke="#8d6955" stroke-width="3"/><path d="M54 31V6q0-3 3-3h18q3 0 3 3v8h20q8 0 8 9v8Z" fill="#d8404a"/><rect x="60" y="8" width="12" height="9" rx="2" fill="#fff0cf"/><path d="M88 14V3h11v11Z" fill="#3b2630"/><path d="M85 1h17v5H85Z" fill="#f9c04a"/><g fill="#3b2630"><circle cx="14" cy="33" r="6.5"/><circle cx="33" cy="33" r="6.5"/><circle cx="65" cy="32" r="8"/><circle cx="86" cy="33" r="6.5"/><circle cx="101" cy="33" r="6.5"/></g><g fill="#f9c04a"><circle cx="14" cy="33" r="2"/><circle cx="33" cy="33" r="2"/><circle cx="65" cy="32" r="2.6"/><circle cx="86" cy="33" r="2"/><circle cx="101" cy="33" r="2"/></g></g>`;

const kitchen = `
  <rect y="-900" width="400" height="1122" fill="#dbe9d2"/>
  <rect y="112" width="400" height="110" fill="#cfe1c4"/>
  <path d="M0 136h400M0 160h400M0 184h400M0 208h400M24 112v110M48 112v110M72 112v110M96 112v110M120 112v110M144 112v110M168 112v110M192 112v110M216 112v110M240 112v110M264 112v110M288 112v110M312 112v110M336 112v110M360 112v110M384 112v110" stroke="#b9d2ac" stroke-width="1.6"/>
  <rect y="222" width="400" height="140" fill="#ecd7aa"/>
  <path d="M0 248h400M0 274h400" stroke="#d8bd86" stroke-width="2"/>
  <path d="M0 222h40v26H0Zm80 0h40v26H80Zm80 0h40v26h-40Zm80 0h40v26h-40Zm80 0h40v26h-40ZM40 248h40v26H40Zm80 0h40v26h-40Zm80 0h40v26h-40Zm80 0h40v26h-40Zm80 0h40v26h-40ZM0 274h40v26H0Zm80 0h40v26H80Zm80 0h40v26h-40Zm80 0h40v26h-40Zm80 0h40v26h-40Z" fill="#dfc591"/>
  <g class="ch-ceiling"><path d="M240 -900v850m120 -850v850" stroke="#8d6955" stroke-width="2.4"/><rect x="226" y="-52" width="148" height="10" rx="4" fill="#c98f63" ${soft}/>
    <path d="M250 -42v18m30 -18v24m34 -24v16m34 -24v26" stroke="#8d6955" stroke-width="2"/>
    <path d="M240 -24q10-6 20 0l-4 14h-12Zm28 -2q12 0 12 12-12 2-12-12Zm38 -6q8 8 0 18-8-10 0-18Zm32 6h20l-3 16h-14Z" fill="#8cc07a" ${soft}/></g>
  <rect y="214" width="400" height="10" fill="#fff3dc" ${soft}/>
  ${sky('kitchen', 40, 30, 110, 78)}
  <path d="M95 30v78" stroke="#fff3dc" stroke-width="6"/>
  <rect x="32" y="106" width="126" height="10" rx="4" fill="#fff3dc" ${soft}/>
  <g data-item="plant"><path d="M82 72q-4-18 6-26M88 74q10-14 24-12M86 76q-16-6-22-20" fill="none" ${thin} stroke="#4f7b4c" stroke-width="3"/>
    <path d="M88 46q12 2 10 14-12-1-10-14Zm24 16q-2 12-14 12 1-11 14-12ZM64 56q12-2 16 10-12 2-16-10Z" fill="#8cc07a" ${soft}/>
    <path d="M70 80h34l-5 26H75Z" fill="#e08f68" ${soft}/><rect x="66" y="76" width="42" height="8" rx="3" fill="#f0aa83" ${soft}/></g>
  <rect x="12" y="150" width="170" height="64" rx="6" fill="#86ab92" ${soft}/>
  <rect x="6" y="140" width="182" height="14" rx="5" fill="#fff3dc" ${soft}/>
  <path d="M97 154v60" ${thin}/><path d="M80 174h8m18 0h8" ${ink} stroke-width="4"/>
  <path d="M30 140q2-16 18-16h20q14 0 16 16Z" fill="#f2c27e" ${soft}/>
  <path d="M44 124q4-8 8 0m8 0q4-8 8 0" fill="none" ${thin}/>
  <rect x="236" y="62" width="150" height="9" rx="3" fill="#c98f63" ${soft}/>
  <rect x="248" y="36" width="22" height="26" rx="6" fill="#fff6ea" ${soft}/><rect x="248" y="36" width="22" height="9" rx="4" fill="#e28d77" ${soft}/>
  <rect x="280" y="42" width="18" height="20" rx="5" fill="#fff6ea" ${soft}/><rect x="280" y="42" width="18" height="7" rx="3" fill="#f2c768" ${soft}/>
  <path d="M310 62q0-26 20-26t20 26Z" fill="#9cc6d8" ${soft}/><rect x="356" y="40" width="20" height="22" rx="10" fill="#f6b26b" ${soft}/>
  <rect x="250" y="132" width="120" height="82" rx="10" fill="#f7efe4" ${soft}/>
  <rect x="264" y="160" width="92" height="44" rx="8" fill="#5b4a52" ${soft}/>
  <path d="M272 168h76" stroke="#ffffff" stroke-width="3" opacity=".25"/>
  <g fill="#c8b9a8" ${soft}><circle cx="272" cy="146" r="5"/><circle cx="292" cy="146" r="5"/><circle cx="348" cy="146" r="5"/></g>
  <path d="M276 132q0-22 26-22h20q26 0 26 22Z" fill="#df7a62" ${soft}/>
  <path d="M268 118h88" ${ink} stroke-width="4"/>
  <g class="ch-steam" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round" opacity=".85"><path d="M296 102q-8-10 0-20t0-20"/><path d="M322 100q-8-10 0-20t0-20"/></g>
  <path d="M254 214v6m112-6v6" ${ink} stroke-width="5"/>
  <g data-item="kerstkrans" transform="translate(196 -6)"><circle r="27" fill="none" stroke="#3f9468" stroke-width="17"/><circle r="27" fill="none" stroke="#5fb083" stroke-width="7" stroke-dasharray="7 8" stroke-linecap="round"/><g fill="#e8434f"><circle cx="-19" cy="-19" r="4"/><circle cx="19" cy="-19" r="4"/><circle cx="27" cy="4" r="4"/><circle cx="-27" cy="4" r="4"/><circle cy="-27" r="4"/></g><path d="M0 26q-20-13-25-3-2 12 8 14 9 1 17-8 8 9 17 8 10-2 8-14-5-10-25 3Zm-4 6-10 21 9-3 5 8 5-8 9 3-10-21Z" fill="#d8404a"/><circle cy="29" r="5.5" fill="#b52f39"/></g>
  <g data-item="cadeauberg"><rect x="296" y="246" width="50" height="42" rx="5" fill="#58a5c9"/><path d="M317 246h9v42h-9Z" fill="#fff"/><rect x="342" y="236" width="54" height="52" rx="5" fill="#d8404a"/><path d="M364 236h10v52h-10ZM342 256h54v9h-54Z" fill="#f9c04a"/><rect x="308" y="212" width="40" height="35" rx="5" fill="#3f9468"/><path d="M324 212h8v35h-8ZM308 225h40v7h-40Z" fill="#ffe9b0"/><path d="M369 236q-19-3-19-13 1-8 10-5 7 4 9 18 2-14 9-18 9-3 10 5 0 10-19 13Z" fill="#e0a12f"/><path d="M328 212q-14-2-14-10 1-6 7-4 5 3 7 14 2-11 7-14 6-2 7 4 0 8-14 10Z" fill="#fff4d6"/></g>`;

const bath = `
  <rect y="-900" width="400" height="1122" fill="#d3e6ec"/>
  <path d="M0 -884h400M0 -858h400M0 -832h400M0 -806h400M0 -780h400M0 -754h400M0 -728h400M0 -702h400M0 -676h400M0 -650h400M0 -624h400M0 -598h400M0 -572h400M0 -546h400M0 -520h400M0 -494h400M0 -468h400M0 -442h400M0 -416h400M0 -390h400M0 -364h400M0 -338h400M0 -312h400M0 -286h400M0 -260h400M0 -234h400M0 -208h400M0 -182h400M0 -156h400M0 -130h400M0 -104h400M0 -78h400M0 -52h400M0 -26h400M0 0h400M0 26h400M0 52h400M0 78h400M0 104h400M0 130h400M0 156h400M0 182h400M0 208h400M26 -900v1122M52 -900v1122M78 -900v1122M104 -900v1122M130 -900v1122M156 -900v1122M182 -900v1122M208 -900v1122M234 -900v1122M260 -900v1122M286 -900v1122M312 -900v1122M338 -900v1122M364 -900v1122M390 -900v1122" stroke="#bfd8e0" stroke-width="1.6"/>
  <rect y="222" width="400" height="140" fill="#a8cbd5"/>
  <path d="M0 248h400M0 274h400M50 222v78M100 222v78M150 222v78M200 222v78M250 222v78M300 222v78M350 222v78" stroke="#8fb7c3" stroke-width="2"/>
  <g class="ch-ceiling"><path d="M186 -900v840m28 -840v840" stroke="#8d6955" stroke-width="2"/><path d="M180 -60h40l-6 24h-28Z" fill="#e08f68" ${soft}/>
    <path d="M186 -36q-10 20-6 44m14-44q0 26 6 40m12-40q10 16 4 34" fill="none" stroke="#5f9a52" stroke-width="3" stroke-linecap="round"/>
    <g fill="#8cc07a" ${soft}><ellipse cx="181" cy="-14" rx="5" ry="3"/><ellipse cx="197" cy="-2" rx="5" ry="3"/><ellipse cx="215" cy="-12" rx="5" ry="3"/><ellipse cx="183" cy="4" rx="5" ry="3"/></g></g>
  <rect y="214" width="400" height="10" fill="#f6fbfb" ${soft}/>
  <circle cx="330" cy="66" r="34" fill="#f4ead8" ${soft}/>
  ${sky('bath', 304, 40, 52, 52, true).replace(/M304 92V66a26 26 0 0 1 52 0V92Z/g, 'M304 66a26 26 0 1 0 52 0a26 26 0 1 0 -52 0Z')}
  <circle cx="86" cy="78" r="40" fill="#f4ead8" ${soft}/>
  <circle cx="86" cy="78" r="30" fill="#e7f6f8" ${soft}/>
  <path d="M68 80l20-22m-12 34 24-26" stroke="#ffffff" stroke-width="4" stroke-linecap="round"/>
  <path d="M60 214l6-48h40l6 48Z" fill="#fffaf2" ${soft}/>
  <path d="M40 150q0 22 46 22t46-22Z" fill="#fffaf2" ${soft}/>
  <rect x="36" y="142" width="100" height="12" rx="6" fill="#fffaf2" ${soft}/>
  <path d="M86 142v-12h12" fill="none" ${ink}/>
  <path d="M186 64h56" ${ink} stroke-width="4"/>
  <path d="M192 64h44v62l-8 6-7-6-7 6-7-6-7 6-8-6Z" fill="#f0b3b8" ${soft}/>
  <path d="M192 104h44m-44 10h44" stroke="#fbdadd" stroke-width="3"/>
  <path d="M376 150v-34q0-14-12-14-10 0-12 10" fill="none" ${ink} stroke-width="4"/>
  <path d="M206 150h184l-10 38q-5 18-24 18H240q-19 0-24-18Z" fill="#fffaf2" ${soft}/>
  <rect x="200" y="142" width="196" height="12" rx="6" fill="#f6fbfb" ${soft}/>
  <path d="M232 204l-6 12m144-12 6 12" ${ink} stroke-width="5"/>
  <g fill="#ffffff" ${soft}><circle cx="226" cy="138" r="9"/><circle cx="242" cy="130" r="12"/><circle cx="260" cy="139" r="8"/><circle cx="372" cy="138" r="7"/></g>
  <g data-item="duck"><path d="M300 140q-2-14 12-16 10 0 10 10l8 1-7 5q2 8-6 10h-14q-6 0-3-10Z" fill="#ffd45c" ${soft}/>
    <circle cx="314" cy="130" r="1.8" fill="#4a302b"/></g>
  <g data-item="kerstbal"><path d="M262 -900V-28" stroke="#8d6955" stroke-width="2"/><rect x="255" y="-32" width="14" height="10" rx="3" fill="#e0a12f"/><circle cx="262" cy="0" r="25" fill="#d8404a"/><path d="M237.5-6q24.5 13 49 0v11q-24.5 13-49 0Z" fill="#f9c04a"/><path d="M247-11q3-7 10-9" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".7"/></g>
  <g data-item="sneeuwbol" transform="translate(118 142)"><circle cy="-19" r="19" fill="#d9eef8"/><path d="M-17.5-11q8-5 17.5-2t17.5 1Q14 1 0 1t-17.5-12Z" fill="#fff"/><path d="m0-34 8 11h-4l6 9h-20l6-9h-4Z" fill="#3f9468"/><g fill="#fff"><circle cx="-10" cy="-26" r="1.7"/><circle cx="10" cy="-29" r="1.7"/><circle cx="12" cy="-19" r="1.4"/><circle cx="-12" cy="-17" r="1.4"/></g><path d="M-16-2h32l3 10q-19 5-38 0Z" fill="#b9604c"/></g>`;

const bedroom = `
  <rect y="-900" width="400" height="1122" fill="#ddd3ee"/>
  <g fill="#ebe4f7"><path d="M30 20l2 5 5 1-4 3 1 5-4-3-5 3 1-5-4-3 5-1Z"/><path d="M190 30l2 5 5 1-4 3 1 5-4-3-5 3 1-5-4-3 5-1Z"/><path d="M360 26l2 5 5 1-4 3 1 5-4-3-5 3 1-5-4-3 5-1Z"/><path d="M170 150l2 5 5 1-4 3 1 5-4-3-5 3 1-5-4-3 5-1Z"/><path d="M240 100l2 5 5 1-4 3 1 5-4-3-5 3 1-5-4-3 5-1Z"/></g>
  <rect y="222" width="400" height="140" fill="#b49fcb"/>
  <path d="M0 246h400M0 272h400M80 222v24M220 222v24M350 222v24M140 246v26M290 246v26M40 272v28M190 272v28M330 272v28" stroke="#9883b3" stroke-width="2"/>
  <g class="ch-ceiling ch-mobile"><path d="M300 -900v836" stroke="#8d6955" stroke-width="2"/><path d="M260 -64h80" ${ink}/>
    <path d="M262 -64v26m76 -26v34m-38 0v14" stroke="#8d6955" stroke-width="1.6"/>
    <path d="M262 -38l4 8 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1Z" fill="#ffe08a" ${soft}/>
    <path d="M338 -30a10 10 0 1 0 8 15 8 8 0 0 1-8-15Z" fill="#fff0c2" ${soft}/><circle cx="300" cy="-44" r="7" fill="#f6a9c0" ${soft}/></g>
  <rect y="214" width="400" height="10" fill="#f6effc" ${soft}/>
  <path class="ch-garland" d="M0 18q100 34 200 6t200 8" fill="none" ${thin}/>
  <g class="ch-fairy"><circle cx="40" cy="28" r="5" fill="#ffe08a" ${soft}/><circle cx="100" cy="36" r="5" fill="#f6a9c0" ${soft}/><circle cx="160" cy="30" r="5" fill="#a9d8e8" ${soft}/><circle cx="240" cy="20" r="5" fill="#ffe08a" ${soft}/><circle cx="300" cy="22" r="5" fill="#f6a9c0" ${soft}/><circle cx="360" cy="28" r="5" fill="#a9d8e8" ${soft}/></g>
  ${sky('bed', 44, 56, 96, 112, true)}
  <path d="M92 56v112M44 116h96" stroke="#fbf3ff" stroke-width="6"/>
  <path d="M34 52q-8 60 6 124h18q-12-62 0-124Zm116 0q8 60-6 124h-18q12-62 0-124Z" fill="#f1c4d3" ${soft}/>
  <rect x="30" y="168" width="124" height="10" rx="4" fill="#fbf3ff" ${soft}/>
  <g class="ch-lamp"><circle class="ch-glow" cx="186" cy="150" r="60" fill="url(#ch-glow)"/>
    <rect x="164" y="176" width="44" height="40" rx="6" fill="#c69a74" ${soft}/><path d="M168 194h36" ${thin}/>
    <path d="M186 176v-14" ${ink}/><path d="M172 162h28l-5-20h-18Z" fill="#ffd98c" ${soft}/></g>
  <path d="M230 214V124q0-22 22-22h118q22 0 22 22v90" fill="#8b6fae" ${soft}/>
  <path d="M244 126q0-12 12-12h110q12 0 12 12v24H244Z" fill="#a387c4" ${soft}/>
  <rect x="236" y="164" width="164" height="42" rx="10" fill="#f3d38b" ${soft}/>
  <path d="M262 164v42m28-42v42m28-42v42m28-42v42m28-42v42" stroke="#e6bd6c" stroke-width="2"/>
  <path d="M250 150q0-12 14-12h40q12 0 12 12v14h-66Z" fill="#fffaf2" ${soft}/>
  <path d="M236 206v10m160-10v10" ${ink} stroke-width="5"/>
  <g data-item="pillow"><path d="M346 126l6 13 14 1-11 9 4 14-13-8-12 8 4-14-11-9 14-1Z" fill="#ffd45c" ${soft}/></g>
  <g data-item="sterrenlamp"><path d="M206 -900V-84" stroke="#8d6955" stroke-width="2"/><circle cx="206" cy="-52" r="74" fill="url(#ch-glow)"/><path d="m206-90 11 23.5 25.7 3.3-18.9 17.7 4.9 25.5L206-32.5l-22.7 12.5 4.9-25.5-18.9-17.7 25.7-3.3Z" fill="#ffd873"/><path d="m206-90 11 23.5 25.7 3.3-18.9 17.7 4.9 25.5L206-32.5Z" fill="#f9c04a"/></g>
  <g data-item="arrenslee" transform="translate(296 232)"><path d="M10 54h74q14 0 14-12" fill="none" stroke="#e0a12f" stroke-width="5" stroke-linecap="round"/><path d="M26 42v12m44-12v12" stroke="#e0a12f" stroke-width="5"/><path d="M2 2q12-4 16 8l5 12q3 7 11 7h26q10 0 13-10l3-9q4-9 14-7 9 3 6 13l-5 14q-5 14-20 14H28q-14 0-18-14Z" fill="#d8404a"/><path d="M12 30h73q-5 14-14 14H28q-11 0-16-14Z" fill="#b52f39"/><path d="M24 20q14-9 32 1 6 4 2 8H34q-7 0-10-9Z" fill="#fff4e2"/></g>`;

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

// 24×24 icons: plain coloured shapes, no outlines. `s` is only for details that are a line by nature.
const s = 'stroke="#5b4250" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"';
const icon = body => `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${body}</svg>`;
export const icons = {
  berry: icon(`<circle cx="8" cy="14" r="4.5" fill="#6f7fd0"/><circle cx="16" cy="14" r="4.5" fill="#8a77c9"/><circle cx="12" cy="18.5" r="4" fill="#5f6fc2"/><path d="M12 9q1-4 5-5-1 4-5 5Z" fill="#8cc07a"/>`),
  melon: icon(`<path d="M2.5 9h19a9.5 9.5 0 0 1-19 0Z" fill="#4fa36b"/><path d="M4.6 9h14.8a7.4 7.4 0 0 1-14.8 0Z" fill="#fff3e0"/><path d="M5.9 9h12.2a6.1 6.1 0 0 1-12.2 0Z" fill="#ef6a63"/><path d="M9.3 11v.6m2.7 1v.6m2.7-2.2v.6" stroke="#5b2a34" stroke-width="1.5" stroke-linecap="round"/>`),
  water: icon(`<path d="M5.5 4h13l-1.5 15.2a2 2 0 0 1-2 1.8H9a2 2 0 0 1-2-1.8Z" fill="#dbeaf3"/><path d="M6.6 9.5q2.7-1.6 5.4 0t5.4 0l-.9 9.2a1.2 1.2 0 0 1-1.2 1.1H8.7a1.2 1.2 0 0 1-1.2-1.1Z" fill="#58b4e0"/>`),
  juice: icon(`<path d="M7 8h10v13H7Z" fill="#f6c34f"/><path d="M7 8l2-3h6l2 3" fill="#fff2c4"/><path d="M14 5l2-3h3" fill="none" ${s}/><circle cx="12" cy="14.5" r="2.6" fill="#e86a5a"/>`),
  soap: icon(`<rect x="3" y="10.5" width="18" height="10" rx="4.5" fill="#f39ab5"/><path d="M7.5 14h5" stroke="#fff" stroke-width="2" stroke-linecap="round"/><circle cx="16.5" cy="6" r="3" fill="#b3e0ef"/><circle cx="10.3" cy="5" r="1.9" fill="#b3e0ef"/>`),
  bubbles: icon(`<circle cx="9" cy="14" r="6" fill="#8fd0e6"/><circle cx="17" cy="8" r="4" fill="#b3e0ef"/><circle cx="17.5" cy="17.5" r="2.8" fill="#b3e0ef"/><path d="M6 13q.6-2.6 3.2-3" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/><circle cx="15.8" cy="6.8" r="1" fill="#fff"/>`),
  ball: icon(`<circle cx="12" cy="12" r="9" fill="#f5e6d2"/><path d="M12 3a9 9 0 0 1 0 18 5.3 9 0 0 0 0-18Z" fill="#e8705f"/><path d="M12 3a9 9 0 0 0 0 18A5.3 9 0 0 1 12 3Z" fill="#58b4e0"/>`),
  duck: icon(`<path d="M4.5 14.5Q3 6.5 11 6q6.5 0 6.5 5.5L22 13l-4.5 2.5q.5 5-5.5 5H9.5q-4.5 0-5-6Z" fill="#ffcf4d"/><path d="M17.2 11.2 22 13l-4.7 2.5Z" fill="#f0913c"/><circle cx="13" cy="10.5" r="1.2" fill="#35242f"/><path d="M7.5 15.5q3.5 2.5 6.5 0" fill="none" stroke="#e0a12f" stroke-width="1.8" stroke-linecap="round"/>`),
  rug: icon(`<ellipse cx="12" cy="13" rx="10" ry="6" fill="#f2c768"/><ellipse cx="12" cy="13" rx="6.5" ry="3.4" fill="none" stroke="#fff0c4" stroke-width="1.6" stroke-dasharray="1 2.4"/><circle cx="12" cy="13" r="1.8" fill="#e98973"/>`),
  pillow: icon(`<path d="M12 3l2.7 5.6 6.1.7-4.5 4.2 1.2 6.1L12 16.6l-5.5 3 1.2-6.1-4.5-4.2 6.1-.7Z" fill="#ffd45c"/>`),
  plant: icon(`<path d="M12 13V8.5" stroke="#4fa36b" stroke-width="2" stroke-linecap="round"/><path d="M12 9.5C7.5 9.5 5.5 7 5.5 3.5c4.5 0 6.5 2.5 6.5 6Zm0 0c0-4 2.3-6.5 7-6.5 0 4.3-2.5 6.5-7 6.5Z" fill="#5fb083"/><path d="M6.5 13h11l-1.3 7a1.5 1.5 0 0 1-1.5 1.2H9.3A1.5 1.5 0 0 1 7.8 20Z" fill="#df7d57"/><rect x="5.5" y="12" width="13" height="3" rx="1.3" fill="#f0a27f"/>`),
  pet: icon(`<path d="M12 20s-8-4.6-8-10a4.3 4.3 0 0 1 8-2.2A4.3 4.3 0 0 1 20 10c0 5.4-8 10-8 10Z" fill="#f3a2b4"/><path d="M7.5 9.5q.5-2 2.5-2" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>`),
  play: null,
  sleep: icon(`<path d="M15 3.5a8.5 8.5 0 1 0 5.5 13A7 7 0 0 1 15 3.5Z" fill="#b6a3e0"/><path d="M17 5h3l-3 3h3" fill="none" ${s}/>`),
  basket: icon(`<path d="M3 10h18l-2 10H5Z" fill="#e6b57a"/><path d="M7 10l3-6m7 6-3-6" fill="none" ${s}/><path d="M8 13v4m4-4v4m4-4v4" ${s}/>`),
  food: icon(`<path d="M4.5 20.5q-2.3-2.3.2-5.5l7.6-9 5.7 5.7-9 7.6q-3 2.6-4.5 1.2Z" fill="#f08a3c"/><path d="m9.2 12.2 1.9 1.9m-4.6 1.4 1.7 1.7" stroke="#c9661f" stroke-width="1.5" stroke-linecap="round"/><path d="M15 9q-.6-4.6 2-6.5M15 9q3-3.6 6.5-2.8M15 9q1.5-3.3 5-4.6" fill="none" stroke="#4fa36b" stroke-width="2.2" stroke-linecap="round"/>`),
  drink: icon(`<path d="M12 2.5q7 7.7 7 12a7 7 0 0 1-14 0q0-4.3 7-12Z" fill="#58b4e0"/><path d="M8.5 14.5q.2 3 3 3.8" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round"/>`),
  clean: null,
  joy: null,
  living: icon(`<path d="M5 11.5V9.5A3.5 3.5 0 0 1 8.5 6h7A3.5 3.5 0 0 1 19 9.5v2q-1.5.5-1.5 2.5H6.5q0-2-1.5-2.5Z" fill="#e59a8b"/><path d="M4 12.5q2 0 2 2V15h12v-.5q0-2 2-2t2 2V19H2v-4.5q0-2 2-2Z" fill="#c96f60"/><path d="M5 19v1.5M19 19v1.5" stroke="#8d6955" stroke-width="2" stroke-linecap="round"/>`),
  kitchen: icon(`<path d="M4 11h16v3.5a6.5 6.5 0 0 1-6.5 6.5h-3A6.5 6.5 0 0 1 4 14.5Z" fill="#e0705a"/><rect x="2" y="9.2" width="20" height="2.8" rx="1.4" fill="#b8503f"/><path d="M9.5 6.7q-1.3-1.7 0-3.4m5 3.4q-1.3-1.7 0-3.4" fill="none" stroke="#b9a7b4" stroke-width="1.9" stroke-linecap="round"/>`),
  bath: icon(`<path d="M4.5 11V6a2.4 2.4 0 0 1 4.8 0" fill="none" stroke="#9fb3bf" stroke-width="2" stroke-linecap="round"/><path d="M2.5 11h19l-1.3 5a4 4 0 0 1-3.9 3H7.7a4 4 0 0 1-3.9-3Z" fill="#8cc3d8"/><path d="M6.5 19.2 5.8 21m11.7-1.8.7 1.8" stroke="#8d6955" stroke-width="2" stroke-linecap="round"/><circle cx="12.5" cy="9" r="2" fill="#cfe9f3"/><circle cx="16.5" cy="8.3" r="2.7" fill="#cfe9f3"/>`),
  bedroom: icon(`<path d="M3 5v15M21 13v7" stroke="#8d6955" stroke-width="2.2" stroke-linecap="round"/><rect x="3" y="12" width="18" height="5.5" rx="1.8" fill="#f3b94f"/><rect x="4.5" y="8.2" width="7" height="4.3" rx="2" fill="#a68fd0"/>`),
  shop: icon(`<path d="M4.5 10h15v9a1.5 1.5 0 0 1-1.5 1.5H6A1.5 1.5 0 0 1 4.5 19Z" fill="#f3dcc4"/><path d="M4.5 4h15l2 5.2a3.1 3.1 0 0 1-6.3.6 3.2 3.2 0 0 1-6.4 0 3.1 3.1 0 0 1-6.3-.6Z" fill="#e2604f"/><path d="M8.9 4h6.2l.6 5.5a3.2 3.2 0 0 1-7.4 0Z" fill="#fff"/><path d="M9.8 20.5V15a1 1 0 0 1 1-1h2.4a1 1 0 0 1 1 1v5.5Z" fill="#a8614b"/>`),
  outfit: icon(`<path d="M12 8V6.2a2.2 2.2 0 1 0-2.2-2.2" fill="none" stroke="#8d6955" stroke-width="1.9" stroke-linecap="round"/><path d="M10.9 8.2a1.9 1.9 0 0 1 2.2 0l7.7 6.2c1.6 1.3.7 3.6-1.2 3.6H4.4c-1.9 0-2.8-2.3-1.2-3.6Z" fill="#a68fd0"/>`),
  coin: icon(`<circle cx="12" cy="12" r="9.5" fill="#e8a93a"/><circle cx="12" cy="11.3" r="9" fill="#ffd879"/><circle cx="12" cy="11.3" r="6.3" fill="none" stroke="#e9af48" stroke-width="1.4"/><path d="M10.7 9.3 12.4 8v6.8" fill="none" stroke="#b47a2c" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`),
  // The Christmas pass
  'kerstmuts': icon(`<path d="M4.5 16.5C4.2 9 8 3.5 13.5 3.5c3.5 0 6 2.5 7.3 6.8l-3.3 1.2q1 2.5 1 5Z" fill="#d8404a"/><path d="M17.5 11.5q1 2.5 1 5h-3q-.3-4.5-2-7.5Z" fill="#b52f39"/><rect x="2.5" y="15.5" width="17.5" height="5.5" rx="2.75" fill="#e3ebf4"/><circle cx="20" cy="12.2" r="2.7" fill="#e3ebf4"/>`),
  'kerstboom': icon(`<rect x="10.5" y="19" width="3" height="3" rx=".5" fill="#8a5a44"/><path d="M12 4.5q1.3 3.5 5 5.3-1 .8-2.3.8 1.5 2.9 4.6 4.3-1.2.9-2.7.8 1.3 2 3.4 3.1-3.5 1.7-8 1.7t-8-1.7q2.1-1.1 3.4-3.1-1.5.1-2.7-.8 3.1-1.4 4.6-4.3-1.3 0-2.3-.8 3.7-1.8 5-5.3Z" fill="#3f9468"/><circle cx="10" cy="11.5" r="1.1" fill="#ffd05a"/><circle cx="14" cy="14" r="1.1" fill="#e8434f"/><circle cx="9" cy="16.7" r="1.1" fill="#7cc6e0"/><circle cx="14.5" cy="18" r="1.1" fill="#ffd05a"/><path d="m12 1.5 1.2 2.5 2.7.4-2 1.9.5 2.7-2.4-1.3L9.6 9l.5-2.7-2-1.9 2.7-.4Z" fill="#ffd05a"/>`),
  'kerstbal': icon(`<path d="M12 5.5V3" stroke="#b9a7b4" stroke-width="1.7" stroke-linecap="round"/><rect x="9.8" y="4" width="4.4" height="3.4" rx="1" fill="#e0a12f"/><circle cx="12" cy="14" r="8" fill="#d8404a"/><path d="M4.2 12.2q7.8 4.3 15.6 0a8 8 0 0 1 0 3.6q-7.8 4.3-15.6 0a8 8 0 0 1 0-3.6Z" fill="#ffd05a"/><path d="M7.5 10.3q1.2-1.9 3.2-2.3" fill="none" stroke="#fff" stroke-width="1.7" stroke-linecap="round" opacity=".8"/>`),
  'kerstkrans': icon(`<circle cx="12" cy="11" r="6.7" fill="none" stroke="#3f9468" stroke-width="5"/><circle cx="12" cy="11" r="6.7" fill="none" stroke="#6bbd90" stroke-width="2" stroke-dasharray="2 2.2" stroke-linecap="round"/><g fill="#e8434f"><circle cx="12" cy="4.3" r="1.2"/><circle cx="5.6" cy="9" r="1.2"/><circle cx="18.4" cy="9" r="1.2"/></g><path d="M12 17.2q-5-3.3-6.3-.8-.4 3 2.2 3.5 2.2.2 4.1-2 1.9 2.2 4.1 2 2.6-.5 2.2-3.5-1.3-2.5-6.3.8Zm-1 1.3L8.5 23l2.2-.7 1.3 1.5 1.3-1.5 2.2.7-2.5-4.5Z" fill="#d8404a"/>`),
  'warme-sjaal': icon(`<ellipse cx="12" cy="8" rx="7" ry="3.7" fill="none" stroke="#b52f39" stroke-width="4.6"/><path d="M13 11h5.8l.9 8.6h-5.8Z" fill="#b52f39"/><path d="m13.3 13.6 5.8 0 .2 2.2h-5.8Z" fill="#fff"/><path d="M14.4 19.6v2m1.8-2v2m1.8-2v2m1.4-2v2" stroke="#b52f39" stroke-width="1.1" stroke-linecap="round"/><path d="M5 8c0 2 3.1 3.7 7 3.7S19 10 19 8" fill="none" stroke="#d8404a" stroke-width="4.6" stroke-linecap="round"/><path d="m8 9.2-.7 4m4.7-3.6v4.2m4-4.6.7 4" stroke="#fff" stroke-width="1.7"/>`),
  'open-haard': icon(`<path d="M4 7.5h16V21H4Z" fill="#c0654f"/><path d="M4 11h16M4 14.5h3m10 0h3M4 18h3m10 0h3M9 7.5V11m6-3.5V11" stroke="#a04f3e" stroke-width="1"/><rect x="2.5" y="4.5" width="19" height="3.6" rx="1.3" fill="#e6d3bf"/><path d="M7 21v-5q0-4 5-4t5 4v5Z" fill="#3b2630"/><path d="M12.2 13.5q3 2.5 2.5 5-.7 2-2.7 2t-2.7-2q-.3-2 1.2-3 .4 1 1 1 1-1.2.7-3Z" fill="#f9893c"/><path d="M12.2 16.8q1.5 1.3 1.2 2.5-.4 1.2-1.4 1.2t-1.4-1.2q-.1-1 .8-1.6.8-.2.8-.9Z" fill="#ffd873"/>`),
  'treintje': icon(`<rect x="1.5" y="19.5" width="21" height="1.7" rx=".85" fill="#b9a7b4"/><path d="M3 17V7.5A1.5 1.5 0 0 1 4.5 6h5A1.5 1.5 0 0 1 11 7.5V11h7.5A3.5 3.5 0 0 1 22 14.5V17Z" fill="#d8404a"/><rect x="5" y="8" width="4" height="3.3" rx=".8" fill="#ffe9b0"/><path d="M15 11V6h3.5v5Z" fill="#35242f"/><rect x="14" y="4.5" width="5.5" height="2.2" rx="1" fill="#f9c04a"/><g fill="#35242f"><circle cx="7" cy="17" r="3"/><circle cx="14" cy="17.5" r="2.5"/><circle cx="19.3" cy="17.5" r="2.5"/></g><g fill="#f9c04a"><circle cx="7" cy="17" r="1"/><circle cx="14" cy="17.5" r=".9"/><circle cx="19.3" cy="17.5" r=".9"/></g>`),
  'sneeuwbol': icon(`<circle cx="12" cy="10.5" r="8.5" fill="#bfe2f2"/><path d="M4 13.5q3.7-2.3 8-1.2t8 1.2a8.5 8.5 0 0 1-16 0Z" fill="#fff"/><path d="m12 4 3.6 5h-1.8l2.7 4.2H7.5L10.2 9H8.4Z" fill="#3f9468"/><g fill="#fff"><circle cx="7" cy="8" r=".9"/><circle cx="17" cy="7" r=".9"/><circle cx="16" cy="11" r=".7"/><circle cx="6.8" cy="11.3" r=".7"/></g><path d="M5.5 17.5h13l1.3 3.2q.4 1.3-1 1.3H5.2q-1.4 0-1-1.3Z" fill="#c0654f"/>`),
  'sterrenlamp': icon(`<path d="M12 4.5V1.5" stroke="#b9a7b4" stroke-width="1.7" stroke-linecap="round"/><path d="m12 4 2.9 6 6.6.9-4.8 4.6 1.2 6.5-5.9-3.2L6.1 22l1.2-6.5L2.5 10.9l6.6-.9Z" fill="#ffd873"/><path d="m12 4 2.9 6 6.6.9-4.8 4.6 1.2 6.5-5.9-3.2Z" fill="#f9b93a"/>`),
  'rendiergewei': icon(`<path d="M8.5 16Q8.3 11 5.5 9.5 3 8 3.2 4M6.3 10.2Q3 11 1.8 9.5M7.5 12Q9.5 9 8.3 6M15.5 16q.2-5 3-6.5Q21 8 20.8 4m-3.1 6.2q3.3.8 4.5-.7M16.5 12q-2-3-.8-6" fill="none" stroke="#b98350" stroke-width="2.3" stroke-linecap="round"/><path d="M4 20q0-5 8-5t8 5" fill="none" stroke="#d8404a" stroke-width="3" stroke-linecap="round"/>`),
  'cadeauberg': icon(`<rect x="2.5" y="12.5" width="10" height="9" rx="1.2" fill="#58a5c9"/><path d="M6.7 12.5h1.8v9H6.7Z" fill="#fff"/><rect x="11.5" y="10" width="10.5" height="11.5" rx="1.2" fill="#d8404a"/><path d="M15.8 10h2v11.5h-2ZM11.5 14.5H22v1.9H11.5Z" fill="#ffd05a"/><rect x="4.5" y="5.5" width="8.5" height="7.2" rx="1.2" fill="#3f9468"/><path d="M8 5.5h1.6v7.2H8Z" fill="#ffe9b0"/><path d="M16.8 10q-4-.6-4-2.8.2-1.7 2.1-1 1.5.8 1.9 3.8.4-3 1.9-3.8 1.9-.7 2.1 1 0 2.2-4 2.8Z" fill="#e0a12f"/><path d="M8.8 5.5q-3-.4-3-2.2.2-1.3 1.5-.8 1.2.6 1.5 3 .3-2.4 1.5-3 1.3-.5 1.5.8 0 1.8-3 2.2Z" fill="#fff"/>`),
  'arrenslee': icon(`<path d="M4 20.5h14.5q3 0 3-2.7" fill="none" stroke="#e0a12f" stroke-width="1.7" stroke-linecap="round"/><path d="M7.5 16.5v4m8-4v4" stroke="#e0a12f" stroke-width="1.7"/><path d="M2 6.5q2.9-1 3.9 2l1 2.7q.6 1.6 2.3 1.6h5.2q2.1 0 2.7-2.2l.5-1.7q.9-2.1 3-1.5 2 .8 1.3 2.9l-1.2 3.7q-1 3.2-4.3 3.2H8q-3 0-4-3.2Z" fill="#d8404a"/><path d="M4.3 14.3h15.9q-1.1 2.9-3.8 2.9H8q-2.7 0-3.7-2.9Z" fill="#b52f39"/>`)
};
icons.play = icons.ball;
icons.clean = icons.bubbles;
icons.joy = icons.pet;
