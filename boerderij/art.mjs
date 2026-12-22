// Kattenhoeve drawings. Animals have an ink outline; crops, products and buildings are plain shapes.
// Inline SVG strings, no requests.
const ink = '#3b2630';
// Drawings are decorative: the text next to them always says what they are.
const svg = (inner, box = 48) =>
  `<svg viewBox="0 0 ${box} ${box}" aria-hidden="true" focusable="false"><g stroke="${ink}" stroke-width="${box > 48 ? 3 : 2.4}" stroke-linejoin="round" stroke-linecap="round">${inner}</g></svg>`;

// Without an outline only the parts that are a line by nature (stems, seams) still need a stroke.
const plain = (inner, box = 48) => {
  const body = inner.replace(/<(path|circle|ellipse|rect)\b([^>]*?)(\/?)>/g, (all, tag, attrs, end) =>
    /fill="(?!none)|stroke="/.test(attrs) ? all : `<${tag}${attrs} stroke="#7a5f58"${end}>`);
  return `<svg viewBox="0 0 ${box} ${box}" aria-hidden="true" focusable="false"><g stroke-width="${box > 48 ? 3 : 2.4}" stroke-linejoin="round" stroke-linecap="round">${body}</g></svg>`;
};
const sack = band => `<path d="M14 15c2-5 18-5 20 0l4 25c0 5-28 5-28 0Z" fill="#ecd7b0"/>
  <path d="M15 15c3 3 15 3 18 0" fill="none"/><path d="M11 27h26v8H11Z" fill="${band}"/>
  <path d="M19 9c2 2 8 2 10 0l-1 6c-3 1-6 1-8 0Z" fill="#ecd7b0"/>`;

const itemArt = {
  tarwe: `<path d="M24 44V20M18 44l4-19M30 44l-4-19" fill="none"/>
    <ellipse cx="24" cy="13" rx="4.5" ry="9" fill="#f2c14e"/>
    <ellipse cx="15" cy="18" rx="4" ry="8" fill="#f2c14e" transform="rotate(-20 15 18)"/>
    <ellipse cx="33" cy="18" rx="4" ry="8" fill="#f2c14e" transform="rotate(20 33 18)"/>
    <path d="M17 34h14" stroke="#b0703a" stroke-width="4"/>`,
  mais: `<path d="M24 5c6 0 9 9 9 19s-3 17-9 17-9-7-9-17 3-19 9-19Z" fill="#f6cf4a"/>
    <path d="M19 15h10M18 21h12M18 27h12M19 33h10M24 8v30" fill="none" stroke="#c9952a" stroke-width="1.6"/>
    <path d="M24 45c-11-1-15-12-13-23 5 7 9 13 13 23Zm0 0c11-1 15-12 13-23-5 7-9 13-13 23Z" fill="#7dbb5a"/>`,
  wortel: `<path d="M10 38 31 15c5-5 11 1 6 6L16 43c-3 3-9-2-6-5Z" fill="#f08a3c"/>
    <path d="M18 33l3 3M25 26l3 3M14 39l2 2" fill="none" stroke-width="1.8"/>
    <path d="M33 14c-3-5-1-10 3-11 0 4 2 6 4 7 2-3 6-3 8 0-3 1-5 3-5 6-3-2-7-2-10-2Z" fill="#6fb24d"/>`,
  aardbei: `<path d="M24 43c-11-6-16-15-14-22 2-6 9-8 14-5 5-3 12-1 14 5 2 7-3 16-14 22Z" fill="#e8495a"/>
    <path d="M15 16c3-6 7-6 9-2 3-4 6-4 9 2-4 1-6 0-9-2-3 2-5 3-9 2Z" fill="#6fb24d"/>
    <path d="M24 14V8" fill="none"/>
    <g fill="#ffe08a" stroke="none"><circle cx="19" cy="24" r="1.3"/><circle cx="28" cy="23" r="1.3"/><circle cx="23" cy="30" r="1.3"/><circle cx="31" cy="30" r="1.3"/><circle cx="17" cy="31" r="1.3"/><circle cx="24" cy="37" r="1.3"/></g>`,
  pompoen: `<ellipse cx="24" cy="30" rx="19" ry="13" fill="#f08a3c"/>
    <path d="M24 17c-5 0-7 6-7 13s2 13 7 13 7-6 7-13-2-13-7-13Z" fill="#f7a04f"/>
    <path d="M24 17c0-4 1-8 4-10" fill="none" stroke-width="3.4"/>
    <path d="M28 11c4-3 9-2 12 1-4 2-9 2-12-1Z" fill="#6fb24d"/>`,
  kattenkruid: `<path d="M24 45V14" fill="none"/>
    <path d="M24 37c-9 0-13-5-13-11 8 0 12 5 13 11Zm0-9c9 0 13-5 13-11-8 0-12 5-13 11Z" fill="#7fc27a"/>
    <circle cx="19" cy="14" r="4" fill="#c9a6e8"/><circle cx="29" cy="14" r="4" fill="#c9a6e8"/><circle cx="24" cy="9" r="5" fill="#b58ad8"/>`,
  ei: `<path d="M24 5c8 0 15 12 15 23s-7 15-15 15S9 39 9 28 16 5 24 5Z" fill="#f5dfbd"/>
    <path d="M16 20c1-4 3-7 5-8" fill="none" stroke="#fff" stroke-width="3"/>`,
  melk: `<path d="M18 5h12v7l6 8v20a3 3 0 0 1-3 3H15a3 3 0 0 1-3-3V20l6-8Z" fill="#dfe9f1"/>
    <path d="M12 25h24v9H12Z" fill="#7cc6e0"/><path d="M17 5h14" stroke-width="3.4"/>
    <circle cx="24" cy="29.5" r="2.3" fill="#fbfbff" stroke-width="1.6"/>`,
  wol: `<circle cx="24" cy="25" r="17" fill="#e6d9c6"/>
    <path d="M10 19c9-2 19 2 26 10M8 28c10-2 21 2 27 11M13 37c6-4 15-4 21-1M18 10c4 7 6 15 4 26" fill="none" stroke-width="1.8"/>
    <path d="M37 37c4 2 6 6 3 9" fill="none"/>`,
  kippenvoer: sack('#f2c14e') + `<circle cx="20" cy="31" r="1.4" fill="${ink}" stroke="none"/><circle cx="24" cy="31" r="1.4" fill="${ink}" stroke="none"/><circle cx="28" cy="31" r="1.4" fill="${ink}" stroke="none"/>`,
  koeienvoer: sack('#7cc6e0') + `<path d="M19 31h10" stroke-width="2"/>`,
  schapenvoer: sack('#c9a6e8') + `<path d="M20 31q4-3 8 0" fill="none" stroke-width="2"/>`,
  brood: `<path d="M7 31c0-11 8-17 17-17s17 6 17 17v6c0 3-2 5-5 5H12c-3 0-5-2-5-5Z" fill="#e0a25a"/>
    <path d="M16 22l3 6M24 20l1 7M32 22l-2 6" fill="none" stroke-width="2.2"/>`,
  boter: `<path d="M5 30 17 21h26L31 30Z" fill="#fff3a8"/><path d="M5 30h26v11H5Z" fill="#f7e27a"/>
    <path d="M31 30 43 21v11L31 41Z" fill="#e8cf5a"/><path d="M10 35h8" fill="none" stroke="#fffbe0" stroke-width="2"/>`,
  kaas: `<path d="M5 22 35 11l8 11Z" fill="#ffe27a"/><path d="M5 22h38v18H5Z" fill="#f6cf4a"/>
    <g fill="#e0b23a" stroke-width="1.6"><circle cx="15" cy="30" r="3.4"/><circle cx="31" cy="33" r="2.6"/><circle cx="25" cy="27" r="1.9"/></g>`,
  aardbeientaart: `<path d="M7 27h34v13a3 3 0 0 1-3 3H10a3 3 0 0 1-3-3Z" fill="#f6dcc0"/>
    <path d="M7 27c0-6 7-10 17-10s17 4 17 10c-3 3-6-2-8 1s-5-1-9 1-5-2-8 0-6-2-9-2Z" fill="#fbdce5"/>
    <path d="M7 34h34" stroke="#e8495a" stroke-width="3.4"/>
    <path d="M24 16c-4-3-5-7-2-9 1-1 3-1 4 0 3 2 2 6-2 9Z" fill="#e8495a"/>`,
  sjaal: `<path d="M9 11h30v10c-7 5-23 5-30 0Z" fill="#e8495a"/><path d="M27 19v20h9V17" fill="#e8495a"/>
    <path d="M9 15h30M27 27h9M27 33h9" stroke="#fff6f0" stroke-width="2.4"/>
    <path d="M28 40v5M31.5 40v5M35 40v5" fill="none" stroke-width="1.8"/>`,
  pompoentaart: `<path d="M5 26c0 9 9 15 19 15s19-6 19-15Z" fill="#e0a25a"/>
    <ellipse cx="24" cy="26" rx="19" ry="7.5" fill="#f08a3c"/>
    <path d="M13 25c4-2 7 2 11 0s7 2 11 0" fill="none" stroke="#fff6e0" stroke-width="2.2"/>
    <path d="M10 31l2 4M18 34l1 4M28 34l-1 4M36 31l-2 4" fill="none" stroke-width="1.8"/>`,
  speelmuis: `<path d="M37 32c7 0 9 7 4 11" fill="none"/>
    <ellipse cx="23" cy="30" rx="15" ry="11" fill="#b9b3bd"/>
    <circle cx="14" cy="20" r="6" fill="#e8b4c2"/><circle cx="24" cy="19" r="5" fill="#e8b4c2"/>
    <circle cx="12" cy="29" r="1.7" fill="${ink}" stroke="none"/><circle cx="8.5" cy="33" r="2.2" fill="#e8495a"/>
    <path d="M22 40l-2 4M29 39l1 4" fill="none" stroke-width="2"/>`
};

const uiArt = {
  coin: `<circle cx="24" cy="24" r="19" fill="#f6c34f"/><circle cx="24" cy="24" r="13.5" fill="none" stroke="#c98a2a" stroke-width="1.8"/>
    <path d="M24 35V15M24 21l-4-4M24 21l4-4M24 27l-4-4M24 27l4-4" fill="none" stroke="#8a5a1a" stroke-width="2.2"/>`,
  xp: `<path d="M24 4l6 12.5 13.6 1.6-10 9.3 2.8 13.4L24 34l-12.4 6.8 2.8-13.4-10-9.3L18 16.5Z" fill="#8cc07a"/>`,
  pass: `<path d="M24 16c-2-6-9-7-9-2 0 3 5 3 9 2Zm0 0c2-6 9-7 9-2 0 3-5 3-9 2Z" fill="#fff2c4"/>
    <rect x="9" y="23" width="30" height="17" rx="2.6" fill="#f3a2b4"/><rect x="7" y="16" width="34" height="8" rx="2.6" fill="#f6b9c6"/>
    <path d="M21 16h6v24h-6Z" fill="#fff2c4"/>`,
  sprout: `<path d="M24 42V30" fill="none"/>
    <path d="M24 33c-7 0-10-4-10-9 6 0 9 4 10 9Zm0-2c7 0 10-4 10-9-6 0-9 4-10 9Z" fill="#8fd17e"/>`,
  field: `<path d="M24 44V22" fill="none"/>
    <path d="M24 34c-8 0-12-5-12-10 7 0 11 4 12 10Zm0-8c8 0 12-5 12-10-7 0-11 4-12 10Z" fill="#7fc27a"/>`,
  farm: `<path d="M3 37c5-6 13-8 21-8s16 2 21 8c-5 5-13 7-21 7S8 42 3 37Z" fill="#8fcf5f"/>
    <path d="M10 35V21l8-6 8 6v14Z" fill="#e0533f"/><path d="M15 35v-7h6v7" fill="#fff6e8"/>
    <path d="M35 34v-7" fill="none"/><circle cx="35" cy="20" r="7.5" fill="#5fae4a"/>`,
  barn: `<path d="M7 44V20L24 8l17 12v24Z" fill="#d0604c"/><path d="M17 44V30h14v14" fill="#fbe7cf"/>
    <path d="M17 30l14 14M31 30 17 44" fill="none" stroke-width="2"/><path d="M21 16h6v6h-6Z" fill="#fbe7cf"/>`,
  orders: `<rect x="9" y="8" width="30" height="36" rx="3.5" fill="#e9d9c3"/><rect x="16" y="4" width="16" height="8" rx="2.4" fill="#d98a6a"/>
    <path d="M15 20h18M15 27h18M15 34h11" fill="none" stroke-width="2.2"/>`,
  make: `<path d="M8 44V22h32v22Z" fill="#f6e3c6"/><path d="M4 24 24 8l20 16Z" fill="#d98a6a"/>
    <path d="M20 44V33h8v11" fill="#a07050"/><path d="M33 13V6h5v11" fill="#b9b3bd"/>`,
  animals: `<ellipse cx="22" cy="31" rx="15" ry="11" fill="#fffaf0"/><circle cx="34" cy="17" r="8" fill="#fffaf0"/>
    <path d="M30 10c0-4 3-5 4-2 1-3 4-2 4 1 2-1 4 1 2 3" fill="#e8495a"/><path d="M41 17l5 2-5 2.5Z" fill="#f6c34f"/>
    <circle cx="36" cy="15.5" r="1.5" fill="${ink}" stroke="none"/><path d="M18 42v4M26 42v4" fill="none" stroke="#e0a040" stroke-width="2.6"/>`,
  trash: `<path d="M12 15h24l-2 27H14Z" fill="#e6d6c4"/><path d="M8 15h32M19 15v-5h10v5M20 22v14M28 22v14" fill="none"/>`,
  lock: `<rect x="11" y="21" width="26" height="21" rx="4" fill="#e6d6c4"/><path d="M16 21v-5a8 8 0 0 1 16 0v5" fill="none"/>`,
  clock: `<circle cx="24" cy="24" r="17" fill="#e3ebf2"/><path d="M24 14v10l7 5" fill="none"/>`
};

const animalArt = {
  kip: `<path d="M13 37c-5-2-7-7-4-12 3 2 5 5 6 8" fill="#fffaf0"/>
    <ellipse cx="30" cy="40" rx="18" ry="14" fill="#fffaf0"/>
    <circle cx="44" cy="22" r="10" fill="#fffaf0"/>
    <path d="M38 13c0-5 4-6 5-2 1-4 5-3 5 1 3-1 5 2 2 4" fill="#e8495a"/>
    <path d="M53 22l7 2.5-7 3.5Z" fill="#f6c34f"/><path d="M50 28c1 3 0 5-2 6" fill="#e8495a"/>
    <circle cx="47" cy="20" r="1.9" fill="${ink}" stroke="none"/>
    <path d="M23 42c5 4 12 4 15-1" fill="none" stroke-width="2.4"/>
    <path d="M25 54v6M35 54v6M22 60h6M32 60h6" fill="none" stroke="#e0a040" stroke-width="3"/>`,
  koe: `<path d="M18 48v11M27 48v11M41 48v11M49 48v11" fill="none" stroke-width="4"/>
    <path d="M14 27c0-6 4-9 10-9h22c6 0 11 3 11 9v14c0 5-4 8-9 8H23c-5 0-9-3-9-8Z" fill="#fffaf2"/>
    <path d="M27 21c5 0 7 5 5 9s-9 3-9-1 1-8 4-8Z" fill="${ink}"/><ellipse cx="44" cy="37" rx="5.5" ry="4.5" fill="${ink}"/>
    <path d="M57 28c4 2 5 9 3 13" fill="none"/>
    <path d="M5 16c-3-3-2-7 1-8M23 16c3-3 2-7-1-8" fill="none" stroke="#c9b28a" stroke-width="3.4"/>
    <path d="M3 24c0-7 5-10 11-10s11 3 11 10v9c0 5-4 8-11 8S3 38 3 33Z" fill="#fffaf2"/>
    <ellipse cx="14" cy="34" rx="8.5" ry="5.5" fill="#f3b4bf"/>
    <circle cx="11" cy="34" r="1.3" fill="${ink}" stroke="none"/><circle cx="17" cy="34" r="1.3" fill="${ink}" stroke="none"/>
    <circle cx="9" cy="24" r="1.8" fill="${ink}" stroke="none"/><circle cx="19" cy="24" r="1.8" fill="${ink}" stroke="none"/>`,
  schaap: `<path d="M24 46v12M32 46v12M42 46v12M48 46v12" fill="none" stroke="#5a4650" stroke-width="4"/>
    <path d="M18 36c-4-7 2-13 8-11 2-7 11-8 15-3 5-3 13 0 13 7 6 2 6 11 1 13 1 7-6 10-11 7-4 4-12 4-15 0-6 2-13-4-11-13Z" fill="#fbf6ee"/>
    <path d="M7 25l-6 2 5 4M23 25l5-1-3 5" fill="#5a4650"/>
    <ellipse cx="15" cy="31" rx="8" ry="10" fill="#5a4650"/>
    <path d="M9 22c3-4 9-4 12 0" fill="#fbf6ee"/>
    <circle cx="12" cy="30" r="1.6" fill="#fff" stroke="none"/><circle cx="18" cy="30" r="1.6" fill="#fff" stroke="none"/>
    <path d="M13 36q2 2 4 0" fill="none" stroke="#fff" stroke-width="1.6"/>`
};

const house = (roof, sign) => `<path d="M10 60V30h44v30Z" fill="#f6e3c6"/>
  <path d="M5 32 32 10l27 22Z" fill="${roof}"/>
  <path d="M27 60V46h10v14" fill="#a07050"/>
  <rect x="14" y="38" width="9" height="8" rx="1.6" fill="#bfe3ee"/><rect x="41" y="38" width="9" height="8" rx="1.6" fill="#bfe3ee"/>
  <circle cx="32" cy="23" r="7" fill="#fff6ea"/><g transform="translate(25.5 16.5) scale(.27)">${sign}</g>`;

const buildingArt = {
  voermolen: house('#d98a6a', itemArt.kippenvoer)
    + `<g transform="translate(50 13) rotate(15)"><path d="M0 0 3-14H-3ZM0 0 14 3V-3ZM0 0-3 14H3ZM0 0-14-3V3Z" fill="#fff6ea" stroke-width="2"/><circle r="2.6" fill="#d98a6a" stroke-width="2"/></g>`,
  bakkerij: `<path d="M44 20V8h7v18" fill="#b9b3bd"/><path d="M47 5c-2-3 1-5 3-4" fill="none" stroke="#c9c2cc" stroke-width="2.4"/>` + house('#f2a65a', itemArt.brood),
  zuivel: house('#7cc6e0', itemArt.melk),
  weverij: house('#b58ad8', itemArt.wol)
};

export const icon = id => {
  const inner = itemArt[id] || uiArt[id];
  return inner ? id === 'animals' ? svg(inner) : plain(inner) : '';
};
export const animal = id => svg(animalArt[id] || '', 64);
export const building = id => plain(buildingArt[id] || '', 64);
export const has = id => Boolean(itemArt[id] || uiArt[id]);
