// Travel cats: every country has a cat of its own. Open the game in Belgium and the cat of Belgium is yours, for good.
//
// The country comes from the time zone of the device. A phone changes that by itself when it crosses a border, also
// without internet. So nobody has to share a location, and nothing about where someone is ever leaves the device.
//
// One more country? A line in `countries`, its cat in assets/skin-<cat>.svg, the colours of its fur in season.mjs, its
// name in rarity.mjs, and the map once more (tools/make-travel-map.mjs). tools/test-travel.mjs tells what is missing.
import {unlock} from './unlock.mjs';
import {rarityOf} from './rarity.mjs';
import {land, size} from './travel-map.mjs';

// at: where the cat stands on the map (travel-map.mjs, the size of the picture).
// A phone cannot tell England from Scotland or Wales: the whole United Kingdom counts.
export const countries = [
  {id: 'nl', name: 'Nederland', zones: ['Europe/Amsterdam'], at: [203, 104], welcome: 'Welkom in Nederland!',
    cat: {id: 'delfje', name: 'Delfje', description: 'Delfts blauw, met een tulp achter het oor.'}},
  {id: 'be', name: 'België', zones: ['Europe/Brussels'], at: [147, 190], welcome: 'Welkom in België!',
    cat: {id: 'wafel', name: 'Wafel', description: 'Met slagroom, chocola en een aardbei.'}},
  {id: 'lu', name: 'Luxemburg', zones: ['Europe/Luxembourg'], at: [221, 236], welcome: 'Welkom in Luxemburg!',
    cat: {id: 'leeuw', name: 'Rode Leeuw', description: 'De leeuw uit het wapen van Luxemburg.'}},
  {id: 'de', name: 'Duitsland', zones: ['Europe/Berlin', 'Europe/Busingen'], at: [291, 162], welcome: 'Welkom in Duitsland!',
    cat: {id: 'pretzel', name: 'Pretzel', description: 'Met hoedje, veer en een verse pretzel.'}},
  {id: 'fr', name: 'Frankrijk', zones: ['Europe/Paris'], at: [126, 298], welcome: 'Welkom in Frankrijk!',
    cat: {id: 'baguette', name: 'Baguette', description: 'Alpinopet op, stokbrood onder de arm.'}},
  {id: 'at', name: 'Oostenrijk', zones: ['Europe/Vienna'], at: [331, 268], welcome: 'Welkom in Oostenrijk!',
    cat: {id: 'skipoot', name: 'Skipoot', description: 'Klaar voor de piste in rood-wit-rood.'}},
  {id: 'gb', name: 'Engeland', zones: ['Europe/London'], at: [80, 128], welcome: 'Welkom in Engeland!',
    cat: {id: 'berenmuts', name: 'Berenmuts', description: 'Staat altijd doodstil op wacht.'}}
];
const zoneNow = () => { try { return new Intl.DateTimeFormat().resolvedOptions().timeZone; } catch { return ''; } };
export const countryOf = (zone = zoneNow()) => countries.find(country => country.zones.includes(zone));
export const catFile = cat => './assets/skin-' + cat.id + '.svg';
// The save: {visits: {nl: '2026-12-22'}, shown: ['nl'], told: true}. The visits stay in the order of the journey.
export const travelCats = save => countries.filter(country => save?.visits?.[country.id]).map(country => country.cat);

const el = (tag, className, content) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (content) node.textContent = content;
  return node;
};
const localDay = (date = new Date()) => [date.getFullYear(), date.getMonth() + 1, date.getDate()].map(part => String(part).padStart(2, '0')).join('-');

// worn(): the cat you have now. wear(id): put a cat on. done(): the news about a country is over.
export function initTravel({read, write, feedback, worn, wear, done}) {
  const $ = id => document.getElementById(id), dialog = $('travel-dialog'), map = $('travel-map'), action = $('travel-action');
  const saved = () => { const save = read('travel', {}); return {visits: save.visits || {}, shown: save.shown || [], told: !!save.told}; };
  // What was shown since the start, so a phone that cannot save does not show it again and again.
  const seen = new Set();
  // report: the map was opened by a new cat, so say when it closes.
  let picked = null, report = false;

  // Writes down where you are. The cat is yours from that moment, also in the middle of a puzzle.
  function arrive() {
    const here = countryOf(), save = saved();
    if (!here || save.visits[here.id]) return;
    save.visits[here.id] = localDay();
    write('travel', save);
  }
  const waiting = () => {
    const save = saved();
    return countries.find(country => save.visits[country.id] && !save.shown.includes(country.id) && !seen.has(country.id));
  };
  // Shows a new cat, as soon as you are on the home screen and nothing else is open. The first one comes with the map.
  function visit() {
    arrive();
    const country = waiting();
    if (!country || document.hidden || $('home').hidden || document.querySelector('dialog[open]')) return false;
    const {cat} = country, save = saved(), tell = !save.told;
    seen.add(country.id);
    write('travel', {...save, shown: [...save.shown, country.id]});
    // Right after opening the game a browser allows no sound yet.
    if (navigator.userActivation?.hasBeenActive !== false) feedback('win');
    unlock({
      name: cat.name, art: catFile(cat), rarity: rarityOf(cat.id), detail: country.welcome + ' Deze kat krijg je alleen hier.',
      action: {label: 'Kies ' + cat.name, run: () => wear(cat.id)},
      after: () => { if (tell) open(country); else done(); }
    });
    return true;
  }

  // ---------- The map ----------
  const [width, height] = size;
  function draw(fresh) {
    const {visits} = saved(), here = countryOf();
    const route = Object.keys(visits).map(id => countries.find(country => country.id === id)).filter(Boolean).map(country => country.at);
    // A dotted line from country to country, in the order you were there.
    const line = route.slice(1).map(([x, y], i) => {
      const [fromX, fromY] = route[i], bend = .16;
      return 'M' + [fromX * 2, fromY * 2] + 'Q' + [fromX + x + (y - fromY) * bend * 2, fromY + y - (x - fromX) * bend * 2].map(Math.round) + ' ' + [x * 2, y * 2];
    }).join('');
    const board = el('div', 'travel-board');
    board.innerHTML = '<svg viewBox="0 0 ' + width * 2 + ' ' + height * 2 + '" aria-hidden="true"><path class="rest" d="' + land.rest + '"/>' +
      countries.map(({id}) => '<path class="land' + (visits[id] ? ' been' : '') + (fresh?.id === id ? ' fresh' : '') + '" d="' + land[id] + '"/>').join('') +
      '<path class="route" d="' + line + '"/></svg>';
    board.append(...countries.map(country => {
      const {id, cat, at: [x, y]} = country, been = !!visits[id];
      const pin = el('button', 'pin' + (been ? ' been' : '') + (here === country ? ' here' : '') + (fresh === country ? ' fresh' : ''));
      const face = el('span', 'pin-cat'), picture = el('img');
      pin.type = 'button';
      pin.style.left = x / width * 100 + '%';
      pin.style.top = y / height * 100 + '%';
      pin.dataset.country = id;
      pin.setAttribute('aria-label', country.name + ', ' + (been ? cat.name : 'nog niet geweest'));
      picture.src = catFile(cat);
      picture.alt = '';
      face.append(picture);
      pin.append(face, el('span', 'pin-name', country.name));
      pin.onclick = () => { picked = picked === country ? null : country; tell(); };
      return pin;
    }));
    map.replaceChildren(board);
  }
  // Under the map: what this is about, or the country you tapped. Both take the same room, so the map never jumps.
  function tell() {
    const {visits} = saved(), been = picked && visits[picked.id];
    for (const pin of map.querySelectorAll('.pin')) pin.setAttribute('aria-pressed', pin.dataset.country === picked?.id);
    $('travel-about').classList.toggle('away', !!picked);
    $('travel-country').classList.toggle('away', !picked);
    if (picked) {
      $('travel-name').textContent = been ? picked.cat.name : picked.name;
      $('travel-text').textContent = been ? 'Gekregen in ' + picked.name + '.' : 'Open Kattentuin in ' + picked.name + ' en deze kat is van jou.';
      if (been) {
        const day = el('time', '', new Date(been + 'T12:00').toLocaleDateString(globalThis.Language?.locale || 'nl-NL', {day: 'numeric', month: 'long', year: 'numeric'}));
        day.translate = false;
        $('travel-text').append(day);
      }
    } else if (countries.every(country => visits[country.id])) {
      $('travel-about-name').textContent = 'Je hebt alle reiskatten!';
      $('travel-about-text').textContent = 'Zeven landen, zeven katten.';
    }
    const mine = been && worn() === picked.cat.id;
    action.disabled = !!picked && (!been || mine);
    action.textContent = !picked ? 'Top!' : mine ? 'Dit is je kat' : been ? 'Kies ' + picked.cat.name : 'Nog niet geweest';
    action.onclick = async () => {
      if (!picked) return dialog.close();
      await wear(picked.cat.id);
      tell();
    };
  }
  function open(fresh) {
    report = !!fresh;
    picked = null;
    draw(fresh);
    tell();
    dialog.showModal();
    if (!fresh) return;
    setTimeout(() => feedback('speed'), 650);
    const save = saved();
    write('travel', {...save, told: true});
  }
  // The line in "Mijn katten" and the shop that opens the map.
  const refresh = () => { $('travel-count').textContent = Object.keys(saved().visits).length + ' van ' + countries.length; };
  dialog.addEventListener('close', () => { if (report) { report = false; done(); } });
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientY < box.top || event.clientY > box.bottom || event.clientX < box.left || event.clientX > box.right) dialog.close();
  });
  for (const other of document.querySelectorAll('dialog')) if (other !== dialog) other.addEventListener('close', () => setTimeout(visit));
  document.addEventListener('visibilitychange', () => { if (!document.hidden) visit(); });
  setInterval(() => { if (!document.hidden) visit(); }, 20000);
  // busy(): a cat is waiting to be shown, so the prize wheel does not open by itself yet.
  return {visit, open: () => open(), refresh, busy: () => { arrive(); return !!waiting(); }};
}
