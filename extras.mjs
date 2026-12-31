// Extras: things you win that work outside the capybara house. Another mark for your crosses, a bigger bang for a cat in
// the right place, a garden of your own and a party for every win. Each kind has one thing at a time, or nothing.
//
// A Battlepass brings them (type "Extra" in themes.json). One more? A line in `extras`, its colour in rarity.mjs, and
// what it does: puzzle-show.mjs for the crosses, the bang and the party, scene.mjs for the garden.
const root = new URL('./', import.meta.url), key = 'kattentuin.v1.' + root.pathname + '.extras';

const star = (x, y, r, fill, more = '') => `<path transform="translate(${x} ${y}) scale(${r / 10})" d="M0-10 2.9-3.8 9.7-3 4.7 1.7 6 8.5 0 5.1-6 8.5-4.7 1.7-9.7-3-2.9-3.8Z" fill="${fill}" ${more}/>`;
const rays = (x, y, r, count, color, width) => `<path d="${Array.from({length: count}, (_, i) => { const a = i * Math.PI * 2 / count, c = Math.cos(a), s = Math.sin(a); return `M${(x + c * r * .36).toFixed(1)} ${(y + s * r * .36).toFixed(1)}L${(x + c * r).toFixed(1)} ${(y + s * r).toFixed(1)}`; }).join('')}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/>`;
const ink = 'stroke="#3b2630" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';

const chip = (x, y, r, fill, more = '') => `<g transform="translate(${x} ${y}) scale(${r / 20})"><circle r="20" fill="${fill}" ${more}/><path d="M0-20v7M0 20v-7M-20 0h7M20 0h-7M-14-14l5 5M14 14l-5-5M14-14l-5 5M-14 14l5-5" stroke="#fff" stroke-width="5.5"/><circle r="11" fill="#fff"/><circle r="8.5" fill="${fill}"/></g>`;

// A yellow marker of the police.
const marker = (x, y, s, number, turn) => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${s})"><path d="M-11-31h22L18 0h-36Z" fill="#ffd23e" ${ink}/><text y="-7" text-anchor="middle" font-family="Gabarito, sans-serif" font-weight="800" font-size="23" fill="#3b2630">${number}</text></g>`;

// A candy cane, standing up, with its hook to the left. edge: the dark line around it, or nothing.
const candy = (wide, edge) => { const shape = 'd="M0 40V6Q0-9-11-9T-22 5" fill="none" stroke-linecap="round" stroke-linejoin="round"'; return `${edge ? `<path ${shape} stroke="#3b2630" stroke-width="${wide + 6}"/>` : ''}<path ${shape} stroke="#fff" stroke-width="${wide}"/><path ${shape.replace('round"', 'butt"')} stroke="#e0353f" stroke-width="${wide}" stroke-dasharray="7 7.6" stroke-dashoffset="-5"/>`; };

export const extras = {
  zuurstokken: {kind: 'cross', short: 'Zuurstokken', set: 'kerst', day: 24, label: 'Zuurstok-kruisjes', description: 'Je kruisjes worden zuurstokken.',
    art: `<rect x="10" y="10" width="76" height="76" rx="19" fill="#3aa866"/><rect x="10" y="10" width="76" height="76" rx="19" fill="#fff" opacity=".12"/><g><g transform="translate(35 32) rotate(-38) scale(.98)">${candy(9.5, true)}</g><g transform="translate(61 32) scale(-1 1) rotate(-38) scale(.98)">${candy(9.5, true)}</g></g><g ${ink.replace('"3"', '"2.4"')} fill="#ffd34f"><path d="M48 51q-9-8-13-1t13 5q9 7 13-2t-13-2Z"/><circle cx="48" cy="52.500" r="4.200"/></g>`},
  cadeauknal: {kind: 'bang', set: 'kerst', day: 25, label: 'Cadeauknal', description: 'Elke kat springt uit een kerstcadeau.',
    art: `<g class="extra-boom">${rays(48, 46, 44, 14, '#ffd34f', 4)}</g><path d="M31 53 29 29l12 7q7-2 14 0l12-7-2 24Z" fill="#f4a94a" ${ink}/><path d="M41 46v4M55 46v4" stroke="#3b2630" stroke-width="4" stroke-linecap="round"/><path d="M20 53h56v29q0 4-4 4H24q-4 0-4-4Z" fill="#d8404a" ${ink}/><path d="M42 53h12v33H42Z" fill="#fff6e4" ${ink.replace('"3"', '"2.4"')}/><path d="M20 53h56" ${ink}/><g transform="translate(74 24) rotate(24)"><path d="M-17-5h34q3 0 3 3v7h-40v-7q0-3 3-3Z" fill="#d8404a" ${ink}/><path d="M-4-5h8V5h-8Z" fill="#fff6e4"/><path d="M0-6q-11 1-11-6t11 6q11 1 11-6T0-6Z" fill="#fff6e4" ${ink.replace('"3"', '"2.4"')}/></g>${star(16, 28, 7, '#3aa866')}${star(84, 58, 6, '#ffd34f')}`},
  fiches: {kind: 'cross', short: 'Pokerfiches', set: 'casino', level: 6, label: 'Fiches-kruisjes', description: 'Je kruisjes worden pokerfiches die even ronddraaien.',
    art: `<rect x="10" y="10" width="76" height="76" rx="19" fill="#2f9d6b"/><rect x="10" y="10" width="76" height="76" rx="19" fill="#fff" opacity=".1"/><g transform="translate(48 50)"><g class="extra-spin" style="transform-origin:0 0">${chip(0, 0, 25, '#3b2630')}</g></g><path d="M43 45l10 10M53 45 43 55" stroke="#fff" stroke-width="4.5" stroke-linecap="round"/>${chip(75, 26, 9, '#d8303a')}${chip(23, 74, 8, '#f0b93c')}`},
  kaartflip: {kind: 'bang', set: 'casino', level: 21, label: 'Kaartflip', description: 'Elke kat ligt eerst op een speelkaart die omdraait.',
    art: `<g transform="rotate(-13 34 50)"><rect x="13" y="17" width="44" height="64" rx="8" fill="#c42a3a" ${ink}/><rect x="19.5" y="23.5" width="31" height="51" rx="4" fill="none" stroke="#ffd9a0" stroke-width="2.5"/><path d="M35 34 45 49 35 64 25 49Z" fill="#ffd9a0"/></g><g transform="rotate(10 62 50)"><rect x="39" y="19" width="44" height="64" rx="8" fill="#fffdf6" ${ink}/><path d="M50 60q-5-7-2-14l0-7 6 4q7-2 14 0l6-4 0 7q3 7-2 14-11 7-22 0Z" fill="#f4a94a" stroke="#3b2630" stroke-width="2.6" stroke-linejoin="round"/><path d="M56 50v3M66 50v3M59 57q2 2 4 0" stroke="#3b2630" stroke-width="2.4" stroke-linecap="round" fill="none"/><path d="M47 32q-6-4-4-7 2-2 4 0 2-2 4 0 2 3-4 7Z" fill="#d8303a"/></g>`},
  casinostraat: {kind: 'garden', garden: 'casino', set: 'casino', level: 39, label: 'Casinostraat', description: 'Een avond vol neon, palmen en zoeklichten achter je tuin.',
    art: `<clipPath id="et"><rect x="7" y="9" width="82" height="78" rx="19"/></clipPath><g clip-path="url(#et)"><path d="M0 0h96v96H0Z" fill="#5a2f7c"/><path d="M0 42h96v54H0Z" fill="#d8577d" opacity=".6"/><path d="M44 46 14 0h20ZM54 46 70 0h20Z" fill="#fff" opacity=".22"/><path d="M4 70V38h15v32ZM76 70V32h16v38Z" fill="#432560"/><path d="M8 44h3v4H8Zm5 0h3v4h-3Zm-5 9h3v4H8Zm73-14h3v4h-3Zm5 0h3v4h-3Zm-5 9h3v4h-3Z" fill="#ffd98a"/><path d="M22 72V52q26-22 52 0v20Z" fill="#fff0d2"/><path d="M22 53q26-22 52 0v-5Q48 24 22 48Z" fill="#d8303a"/><rect x="26" y="43" width="44" height="14" rx="4" fill="#2a1840"/><g fill="#ffd34f"><circle cx="31" cy="50" r="2.2"/><circle cx="37.8" cy="50" r="2.2"/><circle cx="44.6" cy="50" r="2.2"/><circle cx="51.4" cy="50" r="2.2"/><circle cx="58.2" cy="50" r="2.2"/><circle cx="65" cy="50" r="2.2"/></g><path d="M42 72V62h12v10Z" fill="#7a2740"/><path d="M0 72q48-8 96 0v24H0Z" fill="#3f8f69"/><path d="M12 90V74M36 91V75M60 91V75M84 90V74" stroke="#ffd34f" stroke-width="4" stroke-linecap="round"/><path d="M12 77q12 12 24 1 12 12 24 0 12 11 24-1" fill="none" stroke="#c42a3a" stroke-width="3.6"/></g>`},
  bewijsbordjes: {kind: 'cross', set: 'moord', level: 6, label: 'Bewijsbordjes', description: 'Je kruisjes worden gele bordjes. Ze tellen vanzelf door.',
    art: `<rect x="10" y="10" width="76" height="76" rx="19" fill="#5b4a72"/><rect x="10" y="10" width="76" height="76" rx="19" fill="#fff" opacity=".1"/>${marker(31, 45, .78, 1, -5)}${marker(66, 52, .78, 2, 5)}${marker(46, 82, 1, 3, 0)}`},
  zaklamp: {kind: 'bang', set: 'moord', level: 21, label: 'Zaklamp', description: 'Het licht gaat uit en een zaklamp vindt je kat.',
    art: `<rect x="8" y="8" width="80" height="80" rx="19" fill="#241a38"/><path d="M27 66 52 6q30 4 37 34Z" fill="#fff3b8" opacity=".9"/><circle cx="66" cy="29" r="21" fill="#fff8dc"/><path d="M52 43q0-3 1-5l-1-17 9 6q5-2 10 0l9-6-1 17q1 2 1 5-6 7-14 7t-14-7Z" fill="#4a3f5c" ${ink}/><circle cx="60.5" cy="37" r="2.6" fill="#ffe36b"/><circle cx="71.5" cy="37" r="2.6" fill="#ffe36b"/><g transform="translate(25 70) rotate(-43)"><path d="M-20-7h27v14h-27q-4 0-4-4v-6q0-4 4-4Z" fill="#c4263a" ${ink}/><path d="M7-7l12-6V13L7 7Z" fill="#f3c04b" ${ink}/><path d="M-12-1h8" stroke="#fff" stroke-width="4" stroke-linecap="round"/></g>`},
  stormnacht: {kind: 'garden', garden: 'moord', set: 'moord', level: 39, label: 'Landhuis in de storm', description: 'Regen, bliksem en een schim achter het raam.',
    art: `<clipPath id="et"><rect x="7" y="9" width="82" height="78" rx="19"/></clipPath><g clip-path="url(#et)"><path d="M0 0h96v96H0Z" fill="#33506a"/><path d="M0 46h96v50H0Z" fill="#7d8f86" opacity=".55"/><circle cx="74" cy="25" r="10" fill="#fff2c4"/><path class="extra-boom" d="M38 6 26 34h8l-7 21 23-28h-9l9-21Z" fill="#fff8d6"/><path d="M10 74V38h13v36ZM8 39l8.5-17L25 39ZM25 74V50h48v24Z" fill="#6a4c80"/><path d="M21 52l12-13h32l13 13ZM40 45l10-13 10 13Z" fill="#3a2a4e"/><path d="M29 56h7v8h-7Zm33 0h7v8h-7ZM14 44h5v7h-5ZM46 41h8v10h-8Z" fill="#ffc95c"/><path d="M45 74V62q5-6 10 0v12Z" fill="#8c2740"/><path d="M0 74q48-10 96 0v22H0Z" fill="#3f5b50"/><path d="M10 14l-5 14M30 58l-5 14M84 42l-5 14M66 8l-4 11M88 66l-4 11" stroke="#cfe4f0" stroke-width="2.6" stroke-linecap="round" opacity=".8"/></g><rect x="7" y="9" width="82" height="78" rx="19" fill="none" ${ink}/>`},
  zaakgesloten: {kind: 'party', set: 'moord', level: 54, label: 'Zaak gesloten', description: 'Win je, dan spant er politielint en komt de stempel eroverheen.',
    art: `<rect x="12" y="8" width="66" height="80" rx="9" fill="#f6ead2" ${ink}/><path d="M24 24h42M24 35h42M24 46h28" stroke="#cdb994" stroke-width="5" stroke-linecap="round"/><g transform="rotate(-14 48 54)"><path d="M-10 60h120v13H-10Z" fill="#ffd23e"/><path d="M-6 73 2 60h11L5 73ZM16 73l8-13h11l-8 13ZM38 73l8-13h11l-8 13ZM60 73l8-13h11l-8 13ZM82 73l8-13h11l-8 13Z" fill="#2b2233"/></g><g class="extra-boom"><rect x="22" y="25" width="62" height="29" rx="6" fill="#fffaf0" stroke="#c4263a" stroke-width="5" transform="rotate(-10 52 40)"/><path transform="rotate(-10 52 40)" d="M36 40l8 8 17-18" fill="none" stroke="#c4263a" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></g>`},
  jackpotfeest: {kind: 'party', set: 'casino', level: 54, label: 'Jackpotfeest', description: 'Win je, dan rollen er drie zevens en regent het munten.',
    art: `<g class="extra-boom">${rays(48, 44, 46, 16, '#ffd34f', 4)}</g><rect x="10" y="25" width="76" height="44" rx="12" fill="#c42a3a" ${ink}/><rect x="17" y="32" width="62" height="30" rx="5" fill="#fffdf6" stroke="#3b2630" stroke-width="2.6"/><path d="M37.7 32v30M58.3 32v30" stroke="#3b2630" stroke-width="2.2"/><path d="M22 39h11q-6 8-7 17M42.5 39h11q-6 8-7 17M63 39h11q-6 8-7 17" fill="none" stroke="#d8303a" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>${[[22, 80, 8], [48, 84, 9], [74, 79, 8]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffd34f" ${ink.replace('"3"', '"2.6"')}/>`).join('')}`},
  sterretjes: {kind: 'cross', short: 'Vuursterretjes', set: 'oudjaar', level: 6, label: 'Sterretjes-kruisjes', description: 'Je kruisjes worden sterretjes die even vonken.',
    art: `<rect x="10" y="10" width="76" height="76" rx="19" fill="#7a6fd0"/><rect x="10" y="10" width="76" height="76" rx="19" fill="#fff" opacity=".12"/><g class="extra-spin">${rays(48, 48, 29, 8, '#fff6d8', 6)}</g><circle cx="48" cy="48" r="7" fill="#ffd34f"/>${star(74, 25, 8, '#ffd34f')}${star(24, 72, 6, '#ffd34f')}`},
  knalplof: {kind: 'bang', set: 'oudjaar', level: 14, label: 'Knalplof', description: 'Elke kat verschijnt met een gouden knal en slingers.',
    art: `<g class="extra-spin"><path d="M48 5 57 25 76 13 72 35 93 38 76 52 91 68 69 69 71 91 52 78 40 93 34 72 12 78 22 58 4 46 25 40 17 19 38 27Z" fill="#ffd34f" ${ink}/></g><path d="M48 23 54 36 67 30 63 43 76 48 63 54 67 67 54 61 48 74 42 61 29 67 33 54 20 48 33 43 29 30 42 36Z" fill="#fff6d8"/><path d="M14 14q7 0 6 5t5 6M82 80q-7 0-6-5t-6-5M80 15q-2 6-7 5" fill="none" stroke="#ef5d8a" stroke-width="4.5" stroke-linecap="round"/><path d="M12 86l6-6M88 30l-5 3" stroke="#4fb3e0" stroke-width="5" stroke-linecap="round"/>`},
  oudejaarstuin: {kind: 'garden', garden: 'oudjaar', set: 'oudjaar', level: 22, label: 'Oudejaarstuin', description: 'Een stad vol lichtjes en vuurwerk achter je tuin.',
    art: `<clipPath id="et"><rect x="7" y="9" width="82" height="78" rx="19"/></clipPath><g clip-path="url(#et)"><path d="M0 0h96v96H0Z" fill="#3d4c92"/><path d="M0 44h96v52H0Z" fill="#7f78b8" opacity=".55"/><g class="extra-boom">${rays(30, 30, 15, 10, '#ffd34f', 3)}</g><g class="extra-boom late">${rays(66, 26, 12, 10, '#ff8fb0', 3)}</g><path d="M4 70V50h5v-4h5v-4h7v4h5v4h5v20ZM70 70V34l8-14 8 14v36ZM38 70V54l9-8 9 8v16Z" fill="#4b5190"/><g fill="#ffd98a"><circle cx="78" cy="42" r="4.5"/><path d="M12 54h4v5h-4Zm9 0h4v5h-4Zm-9 9h4v5h-4Zm31-5h4v5h-4Zm7 0h4v5h-4Z"/></g><path d="M0 70q26-9 48-3t48-1v30H0Z" fill="#dfe4f3"/><path d="M14 90V74l4-5 4 5v16Zm15 0V74l4-5 4 5v16Zm15 0V74l4-5 4 5v16Zm15 0V74l4-5 4 5v16Zm15 0V74l4-5 4 5v16Z" fill="#fff"/><path d="M10 77q12 8 23 0t23 0 23 0 12 0" fill="none" stroke="#565a94" stroke-width="1.8"/><g fill="#ffc83d"><circle cx="21" cy="81" r="2.6"/><circle cx="44" cy="81" r="2.6"/><circle cx="67" cy="81" r="2.6"/></g></g>`},
  middernachtfeest: {kind: 'party', set: 'oudjaar', level: 32, label: 'Middernachtfeest', description: 'Win je, dan telt de klok af en barst het vuurwerk los.',
    art: `<g class="extra-boom">${rays(48, 48, 46, 16, '#ff8fb0', 4)}</g><circle cx="48" cy="48" r="32" fill="#f2bf45" ${ink}/><circle cx="48" cy="48" r="24.5" fill="#fffaf0" ${ink}/><path d="M48 28v4M48 64v4M28 48h4M64 48h4" stroke="#3b2630" stroke-width="3" stroke-linecap="round"/><path d="M48 48V33M48 48V37" stroke="#3b2630" stroke-width="5" stroke-linecap="round"/><circle cx="48" cy="48" r="3.6" fill="#e8434f"/>${star(14, 20, 9, '#ffd34f', ink.replace('"3"', '"4"'))}${star(82, 78, 8, '#ffd34f', ink.replace('"3"', '"4"'))}`}
};
// why: what this kind is. plain: what you see without an extra.
export const kinds = {
  cross: {label: 'Kruisjes', why: 'Kruisjes laten zien waar geen kat zit.', plain: 'Een gewoon kruisje.'},
  bang: {label: 'Kat', why: 'Zo verschijnt een kat op de goede plek.', plain: 'Je kat springt uit zijn vakje.'},
  garden: {label: 'Tuin', why: 'Dit zie je achter je katten en je puzzels.', plain: 'De tuin past bij de week.'},
  party: {label: 'Feest', why: 'Dit gebeurt er als je een puzzel oplost.', plain: 'Elke keer een ander feestje.'}
};
// What it belongs to: the name under its picture, and a picture for beside the words.
export const sets = {
  kerst: {name: 'Kerst', art: 'skin-kerstman.svg'}, oudjaar: {name: 'Oud en Nieuw', art: 'skin-feestbeest.svg'},
  casino: {name: 'Casino', art: 'fiche.svg'}, moord: {name: 'Moordmysterie', art: 'loep.svg'}
};
export function bornIn(id, stage) {
  const {set, day, level} = extras[id];
  return day ? 'Kerstcadeau van ' + day + ' december' : 'Battlepass ' + sets[set].name + ', level ' + (stage || level);
}
export const plainExtra = id => String(id).replace(/^pass-\d{4}-\d{2}-\d{2}-/, '');

let saved = null, count = 0;
function load() {
  if (saved) return saved;
  try { saved = JSON.parse(localStorage.getItem(key)); } catch {}
  if (!saved || typeof saved !== 'object') saved = {};
  return saved;
}
// What is on for this kind: the name of the extra, or an empty string.
// While you try something in the locker it only looks as if it is on.
let trying = null;
export function tryExtra(kind, id, run) { const before = trying; trying = {kind, id}; try { return run(); } finally { trying = before; } }
export const extraFor = kind => { const id = trying?.kind === kind ? trying.id : load()[kind]; return extras[id]?.kind === kind ? id : ''; };
export function setExtra(id, on = true) {
  const {kind} = extras[id];
  saved = {...load(), [kind]: on ? id : ''};
  try { localStorage.setItem(key, JSON.stringify(saved)); } catch {}
  showGarden();
}
// The garden behind the home screen and the puzzle (scene.mjs looks at this).
export function showGarden() {
  const garden = extras[extraFor('garden')]?.garden, {dataset} = document.documentElement;
  if (garden) dataset.garden = garden; else delete dataset.garden;
}
export function extraArt(id, name = 'extra-art') {
  const holder = document.createElement('span'), own = 'x' + ++count;
  holder.className = name;
  holder.setAttribute('aria-hidden', 'true');
  holder.innerHTML = `<svg viewBox="0 0 96 96">${(extras[plainExtra(id)]?.art || '').replaceAll('"et"', '"' + own + '"').replaceAll('#et)', '#' + own + ')')}</svg>`;
  return holder;
}
if (typeof window !== 'undefined') window.addEventListener('storage', event => { if (event.key === key) { saved = null; showGarden(); } });
