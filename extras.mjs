// Extras: things you win that work outside the capybara house. Another mark for your crosses, a bigger bang for a cat in
// the right place, a garden of your own and a party for every win. Each kind has one thing at a time, or nothing.
//
// A Battlepass brings them (type "Extra" in themes.json). One more? A line in `extras`, its colour in rarity.mjs, and
// what it does: puzzle-show.mjs for the crosses, the bang and the party, scene.mjs for the garden.
const root = new URL('./', import.meta.url), key = 'kattentuin.v1.' + root.pathname + '.extras';

const star = (x, y, r, fill, more = '') => `<path transform="translate(${x} ${y}) scale(${r / 10})" d="M0-10 2.9-3.8 9.7-3 4.7 1.7 6 8.5 0 5.1-6 8.5-4.7 1.7-9.7-3-2.9-3.8Z" fill="${fill}" ${more}/>`;
const rays = (x, y, r, count, color, width) => `<path d="${Array.from({length: count}, (_, i) => { const a = i * Math.PI * 2 / count, c = Math.cos(a), s = Math.sin(a); return `M${(x + c * r * .36).toFixed(1)} ${(y + s * r * .36).toFixed(1)}L${(x + c * r).toFixed(1)} ${(y + s * r).toFixed(1)}`; }).join('')}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/>`;
const ink = 'stroke="#3b2630" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';

export const extras = {
  sterretjes: {kind: 'cross', label: 'Sterretjes-kruisjes', description: 'Je kruisjes worden sterretjes die even vonken.',
    art: `<rect x="10" y="10" width="76" height="76" rx="19" fill="#7a6fd0"/><rect x="10" y="10" width="76" height="76" rx="19" fill="#fff" opacity=".12"/><g class="extra-spin">${rays(48, 48, 29, 8, '#fff6d8', 6)}</g><circle cx="48" cy="48" r="7" fill="#ffd34f"/>${star(74, 25, 8, '#ffd34f')}${star(24, 72, 6, '#ffd34f')}`},
  knalplof: {kind: 'bang', label: 'Knalplof', description: 'Elke kat verschijnt met een gouden knal en slingers.',
    art: `<g class="extra-spin"><path d="M48 5 57 25 76 13 72 35 93 38 76 52 91 68 69 69 71 91 52 78 40 93 34 72 12 78 22 58 4 46 25 40 17 19 38 27Z" fill="#ffd34f" ${ink}/></g><path d="M48 23 54 36 67 30 63 43 76 48 63 54 67 67 54 61 48 74 42 61 29 67 33 54 20 48 33 43 29 30 42 36Z" fill="#fff6d8"/><path d="M14 14q7 0 6 5t5 6M82 80q-7 0-6-5t-6-5M80 15q-2 6-7 5" fill="none" stroke="#ef5d8a" stroke-width="4.5" stroke-linecap="round"/><path d="M12 86l6-6M88 30l-5 3" stroke="#4fb3e0" stroke-width="5" stroke-linecap="round"/>`},
  oudejaarstuin: {kind: 'garden', garden: 'oudjaar', label: 'Oudejaarstuin', description: 'Een stad vol lichtjes en vuurwerk achter je tuin.',
    art: `<clipPath id="et"><rect x="7" y="9" width="82" height="78" rx="19"/></clipPath><g clip-path="url(#et)"><path d="M0 0h96v96H0Z" fill="#3d4c92"/><path d="M0 44h96v52H0Z" fill="#7f78b8" opacity=".55"/><g class="extra-boom">${rays(30, 30, 15, 10, '#ffd34f', 3)}</g><g class="extra-boom late">${rays(66, 26, 12, 10, '#ff8fb0', 3)}</g><path d="M4 70V50h5v-4h5v-4h7v4h5v4h5v20ZM70 70V34l8-14 8 14v36ZM38 70V54l9-8 9 8v16Z" fill="#4b5190"/><g fill="#ffd98a"><circle cx="78" cy="42" r="4.5"/><path d="M12 54h4v5h-4Zm9 0h4v5h-4Zm-9 9h4v5h-4Zm31-5h4v5h-4Zm7 0h4v5h-4Z"/></g><path d="M0 70q26-9 48-3t48-1v30H0Z" fill="#dfe4f3"/><path d="M14 90V74l4-5 4 5v16Zm15 0V74l4-5 4 5v16Zm15 0V74l4-5 4 5v16Zm15 0V74l4-5 4 5v16Zm15 0V74l4-5 4 5v16Z" fill="#fff"/><path d="M10 77q12 8 23 0t23 0 23 0 12 0" fill="none" stroke="#565a94" stroke-width="1.8"/><g fill="#ffc83d"><circle cx="21" cy="81" r="2.6"/><circle cx="44" cy="81" r="2.6"/><circle cx="67" cy="81" r="2.6"/></g></g>`},
  middernachtfeest: {kind: 'party', label: 'Middernachtfeest', description: 'Win je, dan telt de klok af en barst het vuurwerk los.',
    art: `<g class="extra-boom">${rays(48, 48, 46, 16, '#ff8fb0', 4)}</g><circle cx="48" cy="48" r="32" fill="#f2bf45" ${ink}/><circle cx="48" cy="48" r="24.5" fill="#fffaf0" ${ink}/><path d="M48 28v4M48 64v4M28 48h4M64 48h4" stroke="#3b2630" stroke-width="3" stroke-linecap="round"/><path d="M48 48V33M48 48V37" stroke="#3b2630" stroke-width="5" stroke-linecap="round"/><circle cx="48" cy="48" r="3.6" fill="#e8434f"/>${star(14, 20, 9, '#ffd34f', ink.replace('"3"', '"4"'))}${star(82, 78, 8, '#ffd34f', ink.replace('"3"', '"4"'))}`}
};
export const kinds = {cross: 'Kruisjes', bang: 'Kat neerzetten', garden: 'Tuin', party: 'Winfeest'};
export const plainExtra = id => String(id).replace(/^pass-\d{4}-\d{2}-\d{2}-/, '');

let saved = null, count = 0;
function load() {
  if (saved) return saved;
  try { saved = JSON.parse(localStorage.getItem(key)); } catch {}
  if (!saved || typeof saved !== 'object') saved = {};
  return saved;
}
// What is on for this kind: the name of the extra, or an empty string.
export const extraFor = kind => { const id = load()[kind]; return extras[id]?.kind === kind ? id : ''; };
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
