// A tour of the Netherlands: every province has a look of its own for Delfje, the travel cat of the Netherlands (travel.mjs).
//
// A phone only knows the country by itself, so here you tap "Waar ben ik?" and allow the location. The province is worked out
// on the phone, from the borders in province-map.mjs, so it works offline. The game never saves or sends the place itself (a browser may ask its maker for help to find it);
// only the name of the province and the day are kept, in the save "provinces": {visits: {brabant: '2026-12-23'}}.
// All twelve? Then Delfje is king.
import {unlock} from './unlock.mjs';
import {rarityOf} from './rarity.mjs';
import {borders} from './province-map.mjs';
import {dutchDay, isoDay} from './economy.mjs';

// hello: how they say it there, so it is never translated. item: what flies over the map (48 by 48).
export const provinces = [
  {id: 'groningen', name: 'Groningen', label: 'Martinitoren', hello: 'Moi!', description: 'De Martinitoren als hoed, en een eierbal voor onderweg.', color: '#9fdcae',
    item: '<path d="M8 26q0-13 16-13t16 13-16 13S8 39 8 26Z" fill="#c9813a" stroke="#3b2630" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/><path d="M24 14q14 1 14 12t-14 12Z" fill="#fff6e2" stroke="#3b2630" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/><path d="M26 19q8 1 8 7t-8 7Z" fill="#ffc23d" stroke="#3b2630" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><path d="M13 22l2-2m-3 9 2 1m4-11 1 1m-2 14 2 1" fill="none" stroke="#8f5420" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>'},
  {id: 'friesland', name: 'Friesland', label: 'Elfsteden', hello: 'Goeie!', description: 'Klaar voor elf steden op de schaats.', color: '#a9cff2',
    item: '<path d="M24 41Q6 29 9 17q4-9 15-2 11-7 15 2 3 12-15 24Z" fill="#e0303c" stroke="#3b2630" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/><path d="M15 18q1-4 5-3.5" fill="none" stroke="#ff9aa0" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>'},
  {id: 'drenthe', name: 'Drenthe', label: 'Hunebed', hello: 'Moi, volk!', description: 'Een hunebed op zijn kop. Het schaap vindt het prima.', color: '#d3bdea',
    item: '<path d="M18 38v5m13-5v5" fill="none" stroke="#3b2630" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/><path d="M14 37q-6-1-5-7-3-6 4-8 1-7 9-6 6-3 10 1 7 0 8 6 5 4 1 9 0 5-6 5Z" fill="#fff" stroke="#3b2630" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round"/><ellipse cx="12" cy="25" rx="7" ry="8" fill="#5a4a4a" stroke="#3b2630" stroke-width="2.6"/><path d="M17 19q7-3 6 3-2 3-5 1" fill="none" stroke="#d9b98a" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/><circle cx="10" cy="24" r="1.5" fill="#fff"/>'},
  {id: 'overijssel', name: 'Overijssel', label: 'Schipper', hello: 'Good goan!', description: 'Hij vaart je in zijn punter door Giethoorn.', color: '#f3d79a',
    item: '<path d="M7 34q-2-15 9-17 8-6 17 0 10 2 8 17Z" fill="#c98a46" stroke="#3b2630" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/><path d="M7 34h34v4q-17 3-34 0Z" fill="#9c6228" stroke="#3b2630" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/><circle cx="14" cy="25" r="2" fill="#5b3420"/><circle cx="20" cy="30" r="2" fill="#5b3420"/><circle cx="24" cy="21" r="2" fill="#5b3420"/><circle cx="30" cy="27" r="2" fill="#5b3420"/><circle cx="35" cy="23" r="2" fill="#5b3420"/><circle cx="34" cy="31" r="2" fill="#5b3420"/><circle cx="27" cy="33" r="2" fill="#5b3420"/><path d="M17 19q4-3 9-2" fill="none" stroke="#eebd80" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>'},
  {id: 'gelderland', name: 'Gelderland', label: 'Veluwe', hello: 'Goed volk!', description: 'Een echt gewei, vers uit het bos.', color: '#b6d99a',
    item: '<path d="M19 27v11q0 4 5 4t5-4V27Z" fill="#fff3df" stroke="#3b2630" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round"/><path d="M6 28Q7 8 24 8t18 20q-18 7-36 0Z" fill="#e0303c" stroke="#3b2630" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/><circle cx="15" cy="20" r="3" fill="#fff"/><circle cx="26" cy="15" r="3.2" fill="#fff"/><circle cx="34" cy="23" r="2.6" fill="#fff"/><circle cx="23" cy="25" r="2" fill="#fff"/>'},
  {id: 'flevoland', name: 'Flevoland', label: 'Tulpenkrans', hello: 'Ahoi!', description: 'Hier was vroeger zee. Nu groeien er tulpen.', color: '#ffc3da',
    item: '<path d="M24 26v18m0-4q-9-1-10-10 9 1 10 10Z" fill="#4fa35c" stroke="#3b2630" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/><path d="M13 18Q10 9 14 4q6 2 10 8 4-6 10-8 4 5 1 14-1 10-11 10T13 18Z" fill="#ff8fc0" stroke="#3b2630" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/><path d="M24 13v11" fill="none" stroke="#cf4f8b" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>'},
  {id: 'utrecht', name: 'Utrecht', label: 'Domtoren', hello: 'Mogguh!', description: 'De hoogste kerktoren van het land, en hij past.', color: '#f7b8ae',
    item: '<circle cx="12" cy="31" r="8.5" fill="none" stroke="#3b2630" stroke-width="3"/><circle cx="36" cy="31" r="8.5" fill="none" stroke="#3b2630" stroke-width="3"/><path d="M12 31l7-13h13l4 13M19 18l6 13h-13m13 0 7-13M16 14h6m9-1h5l1 3" fill="none" stroke="#d8303a" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/><circle cx="25" cy="31" r="2.2" fill="#3b2630"/>'},
  {id: 'noordholland', name: 'Noord-Holland', label: 'Kaasdrager', hello: 'Hallo hoor!', description: 'Rechtstreeks van de kaasmarkt in Alkmaar.', color: '#ffe08f',
    item: '<path d="M5 26 33 11q9 5 10 15Z" fill="#ffe08a" stroke="#3b2630" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/><path d="M5 26h38v13H5Z" fill="#ffc93d" stroke="#3b2630" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/><circle cx="15" cy="32" r="3" fill="#e39c1e"/><circle cx="27" cy="35" r="2.2" fill="#e39c1e"/><circle cx="35" cy="31" r="3" fill="#e39c1e"/>'},
  {id: 'zuidholland', name: 'Zuid-Holland', label: 'Havenkapitein', hello: 'Dag, kapitein!', description: 'Kapitein van de grootste haven van Europa.', color: '#a7dfe6',
    item: '<circle cx="24" cy="25" r="17" fill="#d9963f" stroke="#3b2630" stroke-width="3"/><path d="M13 15l22 22M9 23l16 17M22 10l17 17M35 15 13 37M39 23 23 40M26 10 9 27" fill="none" stroke="#a9651f" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/><circle cx="24" cy="25" r="17" fill="none" stroke="#3b2630" stroke-width="3"/>'},
  {id: 'zeeland', name: 'Zeeland', label: 'Zeeuws', hello: 'Oe is ’t?', description: 'Een kanten muts, een Zeeuwse knop en een mossel.', color: '#aebfee',
    item: '<path d="M6 28Q8 9 26 9q15 1 16 14-4 14-20 15-14 0-16-10Z" fill="#2c3357" stroke="#3b2630" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/><path d="M10 27q9-9 27-4-6 11-17 11-9 0-10-7Z" fill="#ff9d4d" stroke="#3b2630" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/><path d="M15 17q6-5 13-4" fill="none" stroke="#6f7bb0" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>'},
  {id: 'brabant', name: 'Noord-Brabant', label: 'Carnaval', hello: 'Houdoe!', description: 'Boerenkiel aan, worstenbroodje in de poot. Alaaf!', color: '#f8b3b3',
    item: '<g transform="translate(23 25) rotate(-24)"><path d="M14-5h6q5 1 5 5t-5 5h-6Z" fill="#9c4a33" stroke="#3b2630" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/><path d="M-20-1q0-8 9-8h20q8 0 8 8t-8 8h-20q-9 0-9-8Z" fill="#dc9444" stroke="#3b2630" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/><path d="M-14-4q4-2.5 9-2h10" fill="none" stroke="#f8d093" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round"/><path d="M-8 3l2-3m5 3.5 2-3m5 3 2-3" fill="none" stroke="#a9642a" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></g>'},
  {id: 'limburg', name: 'Limburg', label: 'Mijnwerker', hello: 'Hallau!', description: 'Lamp aan, en een punt vlaai voor in de pauze.', color: '#f6c79b',
    item: '<path d="M4 30 38 13q7 7 6 16L6 36Z" fill="#c9303b" stroke="#3b2630" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/><path d="M4 30v6l3 5 36-5 1-7L6 36Z" fill="#e9b566" stroke="#3b2630" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/><path d="M15 31 30 18M27 31 40 19M15 26l16 5M26 20l15 5" fill="none" stroke="#f3c983" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round"/>'}
];
export const king = {id: 'koning', label: 'Koning', description: 'Alle twaalf provincies gezien. Leve de koning!'};
const styleId = id => 'delfje-' + id;
export const provinceStyles = [...provinces, king].map(({id, label, description}) => ({id: styleId(id), of: 'delfje', label, description, place: true}));
const visited = save => provinces.filter(({id}) => save?.visits?.[id]);
// The styles you have earned.
export const earnedStyles = save => { const been = visited(save); return [...been, ...(been.length === provinces.length ? [king] : [])].map(({id}) => styleId(id)); };

// ---------- Where am I? ----------
const shapes = Object.fromEntries(Object.entries(borders).map(([id, text]) => [id, text.split('z').map(ring => {
  const steps = ring.split(' ').map(Number), points = [];
  for (let i = 0, x = 0, y = 0; i < steps.length; i += 2) points.push([(x += steps[i]) / 5000, (y += steps[i + 1]) / 5000]);
  return points;
})]));
const kmLat = 111.2, kmLon = 111.2 * Math.cos(52.2 * Math.PI / 180);
function inside(rings, lon, lat) {
  let odd = false;
  for (const ring of rings) for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [x1, y1] = ring[i], [x2, y2] = ring[j];
    if ((y1 > lat) !== (y2 > lat) && lon < (x2 - x1) * (lat - y1) / (y2 - y1) + x1) odd = !odd;
  }
  return odd;
}
function distance(rings, lon, lat) {
  let least = Infinity;
  for (const ring of rings) for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const ax = (ring[j][0] - lon) * kmLon, ay = (ring[j][1] - lat) * kmLat, dx = (ring[i][0] - lon) * kmLon - ax, dy = (ring[i][1] - lat) * kmLat - ay;
    const t = Math.max(0, Math.min(1, -(ax * dx + ay * dy) / (dx * dx + dy * dy || 1)));
    least = Math.min(least, Math.hypot(ax + t * dx, ay + t * dy));
  }
  return least;
}
// The province of a place. The borders are drawn a little coarse, so a beach or a pier within a kilometre counts too.
export function provinceAt(lat, lon) {
  const exact = provinces.find(({id}) => inside(shapes[id], lon, lat));
  if (exact) return exact;
  const [near] = provinces.map(province => ({province, km: distance(shapes[province.id], lon, lat)})).sort((a, b) => a.km - b.km);
  return near.km <= 1 ? near.province : undefined;
}
// accuracy: how far off the phone may be, in metres. If that circle touches more than one province it is a guess, so no.
export function locate({latitude, longitude, accuracy = 0}) {
  const here = provinceAt(latitude, longitude);
  if (accuracy > 1500) for (let turn = 0; turn < 12; turn++) {
    const angle = turn * Math.PI / 6, km = accuracy / 1000;
    if (provinceAt(latitude + Math.sin(angle) * km / kmLat, longitude + Math.cos(angle) * km / kmLon) !== here) return {vague: true};
  }
  return {province: here};
}

// ---------- The map ----------
const el = (tag, className, content) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (content) node.textContent = content;
  return node;
};
const west = 3.2, north = 53.6, wide = 100, high = 115, scale = wide / ((7.32 - west) * kmLon);
const place = ([lon, lat]) => [(lon - west) * kmLon * scale, (north - lat) * kmLat * scale];
const path = rings => rings.map(ring => 'M' + ring.map(point => place(point).map(value => value.toFixed(2))).join('L') + 'Z').join('');
// Where the cat of a province stands on the map, in per cent of the width and the height.
export const spots = {groningen: [83, 9], friesland: [59, 13.8], drenthe: [84, 25.5], overijssel: [79.5, 40.3], flevoland: [56.5, 36.1], gelderland: [68, 54.6], utrecht: [48, 52.5], noordholland: [38.5, 30.8], zuidholland: [31, 55.2], zeeland: [12.5, 74.8], brabant: [48.5, 71.6], limburg: [67, 85.9], koning: [15, 14.9]};
const catFile = id => './assets/skin-' + styleId(id) + '.svg';
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const today = () => new Intl.DateTimeFormat('sv-SE', {timeZone: 'Europe/Amsterdam', year: 'numeric', month: '2-digit', day: '2-digit'}).format(new Date());

// What to do when the phone may not tell where you are.
export const help = {
  ios: ['Open Instellingen op je telefoon.', 'Tik op Privacy en beveiliging en dan op Locatievoorzieningen. Zet die aan.', 'Tik op Safari-websites en kies Bij gebruik van app.', 'Kom terug naar het spel en tik op de grote knop.'],
  android: ['Open het spel in Chrome.', 'Tik op het icoontje links van het webadres.', 'Tik op Rechten en zet Locatie aan.', 'Tik op de grote knop.'],
  other: ['Klik op het icoontje links van het webadres.', 'Zet Locatie aan.', 'Klik op de grote knop.']
};

// worn(): the cat you have now. wear(id): put a cat on. changed(): a style was earned.
// The button is on the home screen only in the school holidays, when people travel. The rest of the year the tour is in the
// Locker, with Delfje. First and last day, all three regions together (rijksoverheid.nl); add the next years at the end.
// The last two weeks of January 2027 are an extra.
export const holidays = [
  ['2026-12-19', '2027-01-10'], ['2027-01-18', '2027-01-31'], ['2027-02-13', '2027-02-28'], ['2027-04-24', '2027-05-09'], ['2027-07-10', '2027-09-05'], ['2027-10-16', '2027-10-31'],
  ['2027-12-25', '2028-01-09'], ['2028-02-19', '2028-03-05'], ['2028-04-22', '2028-05-07'], ['2028-07-08', '2028-09-03']
];
export const isHoliday = (now = Date.now()) => { const day = isoDay(dutchDay(now)); return holidays.some(([from, until]) => day >= from && day <= until); };

export function initProvinces({read, write, feedback, worn, wear, changed}) {
  const $ = id => document.getElementById(id), dialog = $('province-dialog'), map = $('province-map'), action = $('province-action'), words = $('province-text');
  const saved = () => ({visits: {...read('provinces', {})?.visits}});
  let picked = null, looking = false, message = '', steps = null;
  const phone = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Mac/.test(navigator.userAgent)) ? 'ios' : /Android/.test(navigator.userAgent) ? 'android' : 'other';

  function draw(fresh) {
    const save = saved(), been = visited(save), all = been.length === provinces.length;
    const board = el('div', 'province-board');
    board.innerHTML = '<svg viewBox="0 0 ' + wide + ' ' + high + '" aria-hidden="true">' + provinces.map(({id, color}) =>
      '<path data-province="' + id + '" class="land' + (save.visits[id] ? ' been' : '') + (fresh === id ? ' fresh' : '') + '" style="--color:' + color + '" d="' + path(shapes[id]) + '"/>').join('') + '</svg><i class="radar"></i>';
    board.append(...[...provinces, king].map(place => {
      const {id} = place, own = place === king ? all : !!save.visits[id];
      const pin = el('button', 'pin' + (own ? ' been' : '') + (fresh === id ? ' fresh' : '') + (place === king ? ' king' : '')), face = el('span', 'pin-cat'), picture = el('img');
      pin.type = 'button';
      pin.dataset.place = id;
      pin.style.left = spots[id][0] + '%';
      pin.style.top = spots[id][1] + '%';
      pin.setAttribute('aria-label', (place === king ? king.label : place.name) + ', ' + (own ? place.label : place === king ? 'nog ' + (provinces.length - been.length) + ' te gaan' : 'nog niet geweest'));
      picture.src = catFile(id);
      picture.alt = '';
      face.append(picture);
      pin.append(face);
      if (place === king && !all) pin.append(el('span', 'pin-name', been.length + ' van ' + provinces.length));
      pin.onclick = () => pick(picked === place ? null : place);
      return pin;
    }));
    // A province is easier to hit than a small face.
    board.querySelector('svg').onclick = event => { const id = event.target.dataset?.province; if (id) pick(provinces.find(place => place.id === id)); };
    map.replaceChildren(board);
  }
  function pick(place) {
    picked = place;
    message = '';
    steps = null;
    tell();
    if (place && place !== king && saved().visits[place.id]) { shower(place); feedback('tap'); }
  }
  // Under the map: what this is, the province you tapped, or what the phone said.
  function tell() {
    const save = saved(), been = visited(save), own = picked && (picked === king ? been.length === provinces.length : !!save.visits[picked.id]);
    for (const pin of map.querySelectorAll('.pin')) pin.setAttribute('aria-pressed', pin.dataset.place === picked?.id);
    map.classList.toggle('looking', looking);
    // The steps need the room of the map.
    map.hidden = !!steps;
    $('province-steps').hidden = !steps;
    words.hidden = !!steps;
    $('province-steps').replaceChildren(...(steps || []).map(step => el('li', '', step)));
    const title = $('province-name');
    title.replaceChildren();
    if (message) { title.textContent = message[0]; words.textContent = message[1]; }
    else if (!picked) {
      title.textContent = been.length === provinces.length ? 'Je hebt heel Nederland gehad!' : 'In welke provincie ben je nu?';
      words.textContent = been.length === provinces.length ? 'Tik op een kat om te kijken wat je hebt.' : been.length ? 'Tik op de grote knop en verdien de look van daar. Tik op een kat om te kijken wat je hebt.' : 'Tik op de grote knop en kies Sta toe. Delfje krijgt dan een look van daar.';
    } else if (picked === king) {
      title.textContent = own ? 'Leve de koning!' : 'De kroon van Nederland';
      words.textContent = own ? 'Je bent in alle twaalf provincies geweest.' : 'Bezoek alle twaalf provincies en Delfje wordt koning.';
    } else {
      if (own) { const hello = el('span', '', picked.hello); hello.translate = false; title.append(hello, ' ' + picked.name); }
      else title.textContent = picked.name;
      words.textContent = own ? picked.description : 'Hier ben je nog niet geweest. Wat zou Delfje daar dragen?';
    }
    const ready = own && worn() !== styleId(picked.id) && !looking;
    action.textContent = looking ? 'Even kijken…' : ready ? 'Dragen' : steps ? 'Probeer opnieuw' : 'Waar ben ik?';
    action.classList.toggle('find', !ready && !looking && !steps);
    action.disabled = looking;
    action.onclick = async () => {
      if (!ready) return look();
      await wear(styleId(picked.id));
      feedback('speed');
      tell();
    };
  }
  // What they are known for flies over the map.
  function shower({item, id}) {
    if (calm()) return;
    const [x, y] = spots[id], board = map.firstElementChild;
    for (let i = 0; i < 12; i++) {
      const thing = el('span', 'province-item'), angle = Math.PI * (1.1 + .8 * i / 11), far = 70 + Math.random() * 80, turn = (Math.random() - .5) * 500, dx = Math.cos(angle) * far;
      thing.innerHTML = '<svg viewBox="0 0 48 48" fill="none" aria-hidden="true">' + item + '</svg>';
      thing.style.left = x + '%';
      thing.style.top = y + '%';
      board.append(thing);
      thing.animate([{transform: 'translate(-50%, -50%) scale(.2)', opacity: 1}, {transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${Math.sin(angle) * far}px)) scale(1) rotate(${turn / 2}deg)`, opacity: 1, offset: .4, easing: 'ease-in'},
        {transform: `translate(calc(-50% + ${dx * 1.5}px), calc(-50% + 190px)) scale(.9) rotate(${turn}deg)`, opacity: 0}], {duration: 1300 + Math.random() * 500, delay: i * 18, easing: 'cubic-bezier(.2,.8,.4,1)', fill: 'backwards'}).onfinish = () => thing.remove();
    }
  }
  function look() {
    if (looking) return;
    if (!navigator.geolocation) { message = ['Dat lukt hier niet', 'Dit toestel kan niet zeggen waar je bent.']; return tell(); }
    looking = true;
    picked = steps = null;
    message = ['Even kijken…', 'Vraagt je telefoon om je locatie? Kies Sta toe.'];
    tell();
    navigator.geolocation.getCurrentPosition(({coords}) => { looking = false; found(locate(coords)); }, ({code}) => {
      looking = false;
      steps = code === 1 ? help[phone] : null;
      message = steps ? ['Zo zet je je locatie aan', ''] : ['Je telefoon weet het nu niet', 'Probeer het buiten of bij een raam nog een keer.'];
      tell();
    }, {enableHighAccuracy: false, timeout: 15000, maximumAge: 0});
  }
  function found({province, vague}) {
    message = '';
    if (vague) message = ['Je telefoon weet het niet precies', 'Zet Precieze locatie aan, of probeer het buiten nog een keer.'];
    else if (!province) message = ['Je bent nu niet in een provincie', 'Ben je weer in Nederland? Tik dan nog een keer.'];
    if (message) return tell();
    const save = saved(), again = !!save.visits[province.id];
    picked = province;
    if (again) { message = ['Je bent in ' + province.name, 'Deze look heb je al.']; tell(); return shower(province); }
    save.visits[province.id] = today();
    if (!write('provinces', save)) { message = ['Opslaan lukte niet', 'Maak wat ruimte vrij op je telefoon en probeer het nog eens.']; picked = null; return tell(); }
    changed(province);
    refresh();
    draw(province.id);
    tell();
    shower(province);
    const show = (place, detail, after) => unlock({name: place.label, art: catFile(place.id), rarity: rarityOf('delfje'), detail, action: {label: 'Dragen', run: async () => { await wear(styleId(place.id)); tell(); }}, after});
    setTimeout(() => {
      feedback('win');
      show(province, province.description);
      if (visited(save).length === provinces.length) show(king, king.description, () => { picked = king; tell(); });
    }, calm() ? 0 : 1300);
  }
  // The way in from the home screen, for everybody who has the cat of the Netherlands.
  // First the whole button; once you have had a few seconds to read it, it slides away and leaves a small ball at the edge.
  const chip = $('tour-open');
  let shownFor = 0, last = '';
  setInterval(() => {
    if (chip.hidden || chip.classList.contains('tucked') || document.hidden || $('home').hidden || document.querySelector('dialog[open]')) return;
    if ((shownFor += 250) < 3500) return;
    const tuck = () => chip.classList.add('tucked');
    if (calm()) return tuck();
    chip.classList.add('leaving');
    shownFor = -Infinity;
    chip.addEventListener('animationend', () => { chip.classList.remove('leaving'); tuck(); }, {once: true});
  }, 250);
  function refresh() {
    const been = visited(saved()).length;
    chip.hidden = !isHoliday() || !been && !read('travel', {})?.visits?.nl;
    chip.lastElementChild.textContent = been + '/' + provinces.length;
    chip.setAttribute('aria-label', 'Provincies, ' + been + ' van ' + provinces.length);
    // A new province: show the whole button once more.
    if (last !== '' && last !== been) { chip.classList.remove('tucked', 'leaving'); shownFor = 0; }
    last = been;
    chip.classList.toggle('is-new', Date.now() < Date.parse('2026-12-28T00:00:00+01:00'));
  }
  chip.onclick = open;
  document.addEventListener('close', refresh, true);
  document.addEventListener('visibilitychange', refresh);
  setTimeout(refresh);
  function open() {
    picked = steps = null;
    message = '';
    draw();
    tell();
    dialog.showModal();
  }
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientY < box.top || event.clientY > box.bottom || event.clientX < box.left || event.clientX > box.right) dialog.close();
  });
  return {open, count: () => visited(saved()).length + ' van ' + provinces.length};
}
