// The comic of the week. From Monday it tells how the new Battle Pass begins, from Saturday how it ends. Everybody reads
// each of them once, to the end: there is no way to skip one. A week that is not in this list has no comic.
// The look comes from strip.css, which the story (verhaal/) uses as well.
import {sceneSvg} from './scene.mjs';
import {hop, liveCat, mood} from './cat-life.mjs';
import {dutchDay, isoDay, weekStart} from './economy.mjs';
import {hit, play} from './sound.mjs';
import {bedroom, corridor, dark, salon} from './landgoed.mjs';
import {bricks, dice, glow, lampions, post, single, sky, snowOn, starry, town, wire} from './verhaal/verf.mjs';

// ---------- The places ----------
const night = (top = '#1a2350', end = '#4a5598', seed = 5) => `<defs>${sky('n', top, end)}</defs><path d="M0 0h360v200H0Z" fill="url(#n)"/>${starry(34, seed, 4, 110)}`;
const burst = (x, y, r, color) => `<g stroke="${color}" stroke-width="3.4" stroke-linecap="round">` + Array.from({length: 12}, (_, i) => { const a = i * Math.PI / 6, c = Math.cos(a), s = Math.sin(a); return `<path d="M${(x + c * r * .35).toFixed(1)} ${(y + s * r * .35).toFixed(1)}L${(x + c * r).toFixed(1)} ${(y + s * r).toFixed(1)}"/>`; }).join('') + '</g>';
const works = burst(64, 44, 34, '#ffd34f') + burst(150, 28, 24, '#ff7fa8') + burst(334, 40, 26, '#7fe3d4') + burst(28, 104, 18, '#9ab8ff');
function clock(x, y, r, late) {
  const marks = Array.from({length: 12}, (_, i) => { const a = i * Math.PI / 6; return `<circle cx="${(x + Math.sin(a) * r * .78).toFixed(1)}" cy="${(y - Math.cos(a) * r * .78).toFixed(1)}" r="${i % 3 ? r * .045 : r * .085}"/>`; }).join('');
  return `<circle cx="${x}" cy="${y}" r="${r * 1.14}" fill="#d9a63d"/><circle cx="${x}" cy="${y}" r="${r}" fill="#fff6dc"/><g fill="#3b2630">${marks}</g><g stroke="#3b2630" stroke-linecap="round" fill="none"><path stroke-width="${r * .12}" d="M${x} ${y}v${-r * .46}"/><path stroke-width="${r * .075}" d="M${x} ${y}v${-r * .68}"${late ? '' : ` transform="rotate(-7 ${x} ${y})"`}/></g><circle cx="${x}" cy="${y}" r="${r * .1}" fill="#c8323c"/>`;
}
function gear(x, y, r, teeth, color) {
  let path = '';
  for (let i = 0; i < teeth * 4; i++) { const a = (i + .5) * Math.PI / teeth / 2, far = i % 4 < 2 ? r : r * .82; path += (i ? 'L' : 'M') + (x + Math.cos(a) * far).toFixed(1) + ' ' + (y + Math.sin(a) * far).toFixed(1); }
  const hole = (size) => `M${x - size} ${y}a${size} ${size} 0 1 0 ${size * 2} 0a${size} ${size} 0 1 0 ${-size * 2} 0Z`;
  return `<path fill-rule="evenodd" fill="${color}" d="${path}Z${hole(r * .52)}"/><path fill="${color}" d="M${x - r * .07} ${y - r * .6}h${r * .14}v${r * 1.2}h${-r * .14}ZM${x - r * .6} ${y - r * .07}h${r * 1.2}v${r * .14}h${-r * 1.2}Z"/><circle cx="${x}" cy="${y}" r="${r * .17}" fill="${color}"/>`;
}
const tower = late => `${night('#171d46', '#4b4f8e', 9)}${late ? works : '<circle cx="66" cy="46" r="19" fill="#fff2c4"/><circle cx="74" cy="41" r="17" fill="#232b5c"/>'}${town(168, 7, '#2a3164', '#ffd97a', {low: 18, high: 46})}<path d="M196 200V40l52-34 52 34v160Z" fill="#6b5a7c"/><path d="M186 44 248 0l62 44Z" fill="#3d3357"/><path d="M196 146h104v8H196Z" fill="#554766"/><path d="M218 200v-26q0-14 14-14t14 14v26Zm34 0v-26q0-14 14-14t14 14v26Z" fill="#43375a"/>${clock(248, 92, 42, late)}${snowOn(190)}`;
const gears = `<path d="M0 0h360v200H0Z" fill="#4b3340"/><path d="M0 0h360v200H0Z" fill="url(#g)"/><defs>${glow('g', '#f0a24a', .42)}</defs>${gear(48, 58, 58, 14, '#7a5142')}${gear(138, 22, 40, 10, '#8f6440')}${gear(322, 60, 66, 16, '#7a5142')}${gear(236, 28, 34, 9, '#a9793f')}${gear(210, 122, 42, 11, '#69453e')}<path d="M176 0h8v112h-8Z" fill="#c9983f"/><circle cx="180" cy="124" r="19" fill="#e6b84f"/><circle cx="174" cy="118" r="6" fill="#ffe39a"/><path d="M0 172h360v28H0Z" fill="#6f4a3a"/><path d="M0 172h360v5H0Z" fill="#8c6148"/>`;
const square = `${night('#231f52', '#6d5796', 12)}${town(158, 3, '#33305f', '#ffd97a', {low: 36, high: 86})}${wire(-10, 34, 190, 30, 26, '#1d1a3c')}${wire(190, 30, 370, 36, 26, '#1d1a3c')}${lampions('ster', [[44, 62], [102, 68], [154, 58], [232, 60], [284, 68], [330, 60]], .62)}${post(24, 176, 1, '#2a2648', '#ffe08a')}${post(336, 176, 1, '#2a2648', '#ffe08a')}<path d="M0 166h360v34H0Z" fill="#dfe4f6"/><path d="M0 166q90-9 180 0t180 0v9q-90 8-180 0T0 175Z" fill="#fff"/>`;
const roof = `${night('#16224f', '#5a71b0', 4)}<circle cx="296" cy="44" r="25" fill="#fff2c4"/>${town(196, 5, '#26305f', '#ffd97a', {low: 24, high: 60})}<path d="M-10 200 60 118h240l70 82Z" fill="#a8434a"/><path d="M-14 200 58 114q122-10 244 0l72 86h-18l-60-68q-9 12-18 0t-20 2-20-2-20 2-20-2-20 2-20-2-20 2-20-2-20 2q-10 10-18-2L4 200Z" fill="#f4f8ff"/><path d="M36 122V48h66v70Z" fill="#96504a"/><path d="M36 64h66M36 80h66M36 96h66M36 112h66M58 48v16m24-16v16M47 64v16m24-16v16m22-16v16M58 80v16m24-16v16M47 96v16m24-16v16m22-16v16" stroke="#7a3b3b" stroke-width="2"/><path d="M30 50v-9q10-10 20-4 12-9 24-1 12-7 20 2 12-2 14 6v8q-9 6-16 0-10 6-20 0-9 7-20 0-10 6-22-2Z" fill="#f4f8ff"/>`;
const room = `<defs>${glow('g', '#ffb347', .7)}</defs><path d="M0 0h360v200H0Z" fill="#8f3f48"/><path d="M0 0h360v200H0Z" fill="none"/><path d="M20 0v164M60 0v164M100 0v164M140 0v164M180 0v164M220 0v164M260 0v164M300 0v164M340 0v164" stroke="#9d4d54" stroke-width="13"/><path d="M0 162h360v38H0Z" fill="#a8703f"/><path d="M0 162h360v5H0Z" fill="#6c4030"/><g transform="translate(180 0)"><path d="M-70 164V66H70v98Z" fill="#cbb9a6"/><path d="M-82 66v-15H82v15Z" fill="#7a4a34"/><path d="M-44 164v-48q0-26 44-26t44 26v48Z" fill="#33222b"/><circle cy="142" r="56" fill="url(#g)"/><path d="M-24 162q-9-24 8-40 3 12 9 15 0-23 14-34 0 18 11 27 6 7 7 14 5-4 4-10 10 14-1 28Z" fill="#f28c38"/><path d="M-11 162q-4-14 7-24 4 13 11 14 4 5 0 10Z" fill="#ffd65c"/></g><path d="M112 52q-6 18 2 30l11-3q1-15-2-27Zm122 0q-6 18 2 30l11-3q1-15-2-27Z" fill="#c8323c"/><path d="M110 50h15v8h-15Zm122 0h15v8h-15Z" fill="#fff"/><g transform="translate(326 176)"><path d="M-6 0v-18H6V0Z" fill="#6b4636"/><path d="M-46-14 0-68l46 54ZM-37-50 0-98l37 48ZM-26-82 0-122l26 40Z" fill="#2f7a55"/><path d="m0-140 5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1Z" fill="#ffd34f"/><g fill="#ffd34f"><circle cx="-20" cy="-26" r="4.500"/><circle cx="12" cy="-64" r="4.500"/><circle cx="24" cy="-22" r="4.500"/></g><g fill="#ff7fa8"><circle cx="2" cy="-34" r="4.500"/><circle cx="-12" cy="-60" r="4.500"/><circle cx="4" cy="-94" r="4"/></g></g><ellipse cx="180" cy="190" rx="130" ry="13" fill="#d8a24c"/><ellipse cx="180" cy="190" rx="108" ry="9" fill="#c8323c"/>`;
const bulbs = (list, color) => `<g fill="${color}">` + list.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3"/>`).join('') + '</g>';
const hall = (() => {
  const roll = dice(8), fold = from => Array.from({length: 4}, (_, i) => `<path d="M${from + i * 15} 0h9v${150 + roll() * 6}h-9Z" fill="#7c1f35"/>`).join('');
  return `<defs>${glow('g', '#ffdf8a', .75)}</defs><path d="M0 0h360v200H0Z" fill="#17493c"/><path d="M60 0h240v160H60Z" fill="#1d5a49"/><circle cx="180" cy="34" r="104" fill="url(#g)"/><path d="M180 0v14" stroke="#c9983f" stroke-width="4"/><path d="M132 20q48 30 96 0l-9 17q-39 19-78 0Z" fill="#e6b84f"/>${bulbs([[136, 17], [152, 24], [170, 28], [190, 28], [208, 24], [224, 17]], '#fff6cf')}<path d="M0 0h62q4 82-22 158H0Zm360 0h-62q-4 82 22 158h40Z" fill="#a32c45"/>${fold(2)}${fold(304)}<path d="M0 0h360v11q-15 12-30 0-15 12-30 0-15 12-30 0-15 12-30 0-15 12-30 0-15 12-30 0-15 12-30 0-15 12-30 0-15 12-30 0-15 12-30 0-15 12-30 0-15 12-30 0Z" fill="#c23b54"/><path d="M0 156h360v44H0Z" fill="#6d2f3a"/><path d="M0 156h360v5H0Z" fill="#c9983f"/>`;
})();
const table = `<path d="M-10 200v-22q190-22 380 0v22Z" fill="#7a4a2c"/><path d="M-10 200v-14q190-20 380 0v14Z" fill="#13754f"/><g transform="translate(180 188)"><ellipse rx="15" ry="5" cy="4" fill="#0b4a33"/><ellipse rx="13" ry="5" fill="#c8323c"/><ellipse rx="13" ry="5" cy="-5" fill="#ffd34f"/><ellipse rx="13" ry="5" cy="-10" fill="#fff"/><ellipse rx="6" ry="2.300" cy="-10" fill="#c8323c"/></g>`;
const street = on => `${night('#120f2c', on ? '#5a2a68' : '#2c2a52', 6)}${town(150, 11, '#1f1b42', '#ffd97a', {low: 30, high: 70, on: on ? 1 : .3})}<path d="M100 200V56h180v144Z" fill="${on ? '#3b2258' : '#262045'}"/><path d="M88 58q102-62 204 0v10H88Z" fill="${on ? '#a32c45' : '#40264a'}"/>${bulbs(Array.from({length: 13}, (_, i) => [96 + i * 15.7, 63]), on ? '#ffe39a' : '#5b5273')}<g fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="5" stroke="${on ? '#ff7fc4' : '#5b5273'}"><path d="M190 86q-12-14-20 0-4 9 20 24 24-15 20-24-8-14-20 0Z"/></g><g fill="none" stroke-width="5" stroke-linejoin="round" stroke="${on ? '#7fe3d4' : '#5b5273'}"><path d="m132 82 14 17-14 17-14-17Zm116 0 14 17-14 17-14-17Z"/></g><path d="M160 200v-60q0-14 30-14t30 14v60Z" fill="${on ? '#ffd97a' : '#1a1636'}"/><path d="M0 184h360v16H0Z" fill="${on ? '#4a2d63' : '#2b2648'}"/>`;
const places = {
  tuin: 0, dak: roof, kamer: room, toren: tower(false), middernacht: tower(true), klok: gears, plein: square, zaal: hall, tafel: hall, casino: street(true), dicht: street(false),
  slaapkamer: bedroom, gang: corridor, salon, donker: dark
};
const view = inner => single(`<svg viewBox="0 0 360 200" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${inner}</svg>`);

// ---------- Who ----------
// The sound of a voice, and "ik" is your own cat.
const voices = {roetsnor: 58, kerstman: 55, belletje: 76, rinkel: 66, vadertijd: 54, oliebol: 64, appelflap: 72, carbid: 57, feestbeest: 74, croupier: 67, casinobaas: 53, jackpot: 78, pokerface: 60, butler: 57, kappertje: 73, weduwe: 63, placebo: 71, distel: 59, seance: 67, haarbal: 52, baron: 55, ik: 69};
const one = (place, who, text, more = {}) => ({place, cast: [{who, x: 50}], say: text ? [{who, text}] : [], ...more});
const two = (place, [a, first], [b, second], more = {}) => ({place, cast: [{who: a, x: 25}, {who: b, x: 75}], say: [{who: a, text: first}, {who: b, text: second}].filter(({text}) => text), ...more});
// Everybody who could have done it.
const suspects = ['butler', 'kappertje', 'weduwe', 'seance', 'placebo', 'distel'].map((who, i) => ({who, x: i < 4 ? 12.5 + i * 25 : i === 4 ? 25 : 75, up: i < 4 ? 25 : 0}));
const cover = (mood, hero, small, title) => [{mood, cast: [{who: hero, x: 50, big: true}], cover: small, title}];

// ---------- What happens ----------
export const weekStrips = {
  '2026-12-21': {
    slot: [
      cover('kerst', 'kerstman', 'Het slot van', 'Kerstnacht'),
      [one('dak', 'roetsnor', 'Deze schoorsteen is van mij. Zoek een ander dak.', {caption: 'Kerstnacht, boven op het dak.', x: 62}),
        two('dak', ['belletje', 'Negen katten en één touw.'], ['rinkel', 'Trekken op drie!']),
        one('dak', 'roetsnor', '', {shout: 'PLOP!', up: 26})],
      [one('kamer', 'kerstman', 'Eindelijk! Ik zat al sinds dinsdag in die pijp.', {feel: 'glad'}),
        two('kamer', ['kerstman', 'Voor jou heb ik ook iets.'], ['roetsnor', 'Een borstel? Ik ben ontroerd. Denk ik.']),
        one('toren', 'ik', 'Hij staat al een uur op één voor twaalf...', {caption: 'Alleen de torenklok doet raar.', x: 27})]
    ]
  },
  '2026-12-28': {
    begin: [
      cover('oudjaar', 'feestbeest', 'Nieuwe Battlepass', 'Oud en Nieuw'),
      [one('toren', 'ik', 'Die klok staat nog steeds stil.', {caption: 'Eén voor twaalf.', x: 27}),
        one('klok', 'vadertijd', 'Zzz... nog vijf minuutjes...', {caption: 'Binnen in de klok.', feel: 'sleeps'}),
        two('klok', ['oliebol', 'Wakker worden! Het vet is heet!'], ['appelflap', 'Hij hoort ons niet.'])],
      [one('plein', 'feestbeest', 'Dan maken we gewoon veel te veel lawaai.', {feel: 'glad'}),
        two('plein', ['ik', 'Hoeveel is te veel?'], ['carbid', 'Heb je iets voor je oren?']),
        {mood: 'oudjaar', caption: 'Maak Vader Tijd wakker vóór maandag!', cast: [{who: 'oliebol', x: 20}, {who: 'ik', x: 50}, {who: 'feestbeest', x: 80}], say: []}]
    ],
    slot: [
      cover('oudjaar', 'vadertijd', 'Het slot van', 'Oud en Nieuw'),
      [two('plein', ['carbid', 'Iedereen oren dicht?'], ['ik', 'Wat zeg je?']),
        one('klok', 'vadertijd', '', {shout: 'BOEM!'}),
        two('klok', ['vadertijd', 'O jee. Hoe laat is het?'], ['ik', 'Eén voor twaalf. Al dagen.'])],
      [one('middernacht', 'vadertijd', 'Zo. Nu loopt hij weer.', {x: 27, feel: 'glad'}),
        two('plein', ['vadertijd', 'Zal ik die verloren tijd inhalen?'], ['feestbeest', 'Niks verloren. Het was een topfeest.']),
        one('casino', 'croupier', 'Goedenavond. Uw plaatsen zijn klaar.', {caption: 'Aan de overkant gaat het neon aan.'})]
    ]
  },
  '2027-01-04': {
    begin: [
      cover('casino', 'croupier', 'Nieuwe Battlepass', 'Casino'),
      [one('casino', 'croupier', 'Welkom. Pootjes boven tafel, graag.', {caption: 'Er staat ineens een casino in de straat.'}),
        one('zaal', 'casinobaas', 'Het huis wint altijd. En het huis, dat ben ik.', {big: true}),
        two('zaal', ['jackpot', 'Ik geef al jaren niks weg.'], ['pokerface', 'Ik voel hier niks bij.'])],
      [two('zaal', ['ik', 'En als wij winnen?'], ['casinobaas', 'Dan krijg je mijn hoed. Dat is nog nooit gebeurd.']),
        one('tafel', 'croupier', 'De kaarten zijn geschud.', {table: true}),
        {mood: 'casino', caption: 'Versla het huis vóór maandag!', cast: [{who: 'jackpot', x: 20}, {who: 'ik', x: 50}, {who: 'pokerface', x: 80}], say: []}]
    ],
    slot: [
      cover('casino', 'casinobaas', 'Het slot van', 'Casino'),
      [two('tafel', ['pokerface', 'Ik zet alles in.'], ['casinobaas', 'Ik zie zweet.'], {caption: 'De laatste ronde.', table: true}),
        one('tafel', 'croupier', 'Kaarten op tafel.', {table: true}),
        one('zaal', 'jackpot', '', {shout: 'JACKPOT!', feel: 'glad'})],
      [two('zaal', ['casinobaas', 'Maar... het huis wint altijd.'], ['ik', 'Behalve deze week.']),
        one('zaal', 'casinobaas', 'Hier, mijn hoed. Hij brengt geluk en ruikt naar vis.'),
        one('dicht', 'croupier', 'Het was mij een genoegen.', {caption: 'Het neon gaat uit.'})]
    ]
  },
  // Who did it does not stand here either: everybody finds that out for himself (moord.mjs, ontknoping.mjs).
  '2027-01-11': {
    begin: [
      cover('moord', 'haarbal', 'Nieuwe Battlepass', 'Moordmysterie'),
      [{mood: 'moord', caption: 'Landgoed Negen Levens, vlak voor middernacht.', cast: [], strikes: true},
        one('gang', 'schim', '', {shout: 'KLETS!', big: true}),
        two('slaapkamer', ['butler', 'De Baron is dood.'], ['baron', 'Een beetje. Ik heb er nog acht.'])],
      [two('slaapkamer', ['haarbal', 'Wat heeft u gezien?'], ['baron', 'Niets. Het was donker en het rook naar vis.']),
        {place: 'salon', caption: 'Zes verdachten. Niemand heeft iets gezien.', cast: suspects, many: true},
        {mood: 'moord', caption: 'Elke dag ligt er een aanwijzing in een puzzel!', cast: [{who: 'haarbal', x: 25}, {who: 'ik', x: 75}], say: [{who: 'haarbal', text: 'Jij kunt puzzelen. Kom mee.'}]}]
    ],
    slot: [
      cover('moord', 'schim', 'Het slot van', 'Moordmysterie'),
      [{place: 'salon', caption: 'Iedereen moet in de salon komen.', cast: suspects, many: true},
        two('salon', ['weduwe', 'Kan dit vlug? Ik heb een begrafenis.'], ['baron', 'Ja. De mijne.']),
        one('salon', 'haarbal', 'Een van jullie ruikt naar vis. Allemaal, eigenlijk.')],
      [{place: 'donker', caption: 'Dan valt het licht uit.', cast: [], shout: 'KLETS!'},
        one('salon', 'baron', 'Mis! Haha! Dat was de lamp.', {feel: 'glad'}),
        two('salon', ['haarbal', 'Nu is het klaar. Wie was het?'], ['ik', 'Ik heb zo mijn vermoeden.'])]
    ]
  }
};

// Which comic belongs to this moment: Monday to Friday the beginning, Saturday and Sunday the end.
export function stripNow(now = Date.now()) {
  const day = dutchDay(now), monday = weekStart(day), week = isoDay(monday), part = day - monday >= 5 ? 'slot' : 'begin';
  const pages = weekStrips[week]?.[part];
  return pages ? {id: week + '.' + part, pages} : null;
}

// ---------- Telling it ----------
const make = (tag, className, content) => { const node = document.createElement(tag); if (className) node.className = className; if (content) node.textContent = content; return node; };
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const onlyHead = file => /skin-(miso|pixel|mochi|luna|kaneel|mint|parel|nova|aurora|saffier)\.svg/.test(file);
const words = text => globalThis.Language?.t(text) ?? text;
const pop = 'cubic-bezier(.3,.7,.3,1)';

// myCat(): the picture of your own cat. ready(): has this player played before. done(which): the rest of the home screen may go on.
export function initWeekStrip({read, write, myCat, ready, done}) {
  const dialog = document.getElementById('week-strip'), sheet = dialog.querySelector('.pages'), leaf = dialog.querySelector('.leaf'), turn = dialog.querySelector('.big');
  let telling = null, told = '', pages = [], panels = [], page = 0, at = -1, wait = 0;
  const waiting = () => { const strip = stripNow(); return strip && ready() && !read('weekstrips', {})[strip.id] ? strip : null; };

  function draw({place, mood: garden, cast, say = [], caption, shout, cover: small, title, table: front, x, up = 0, big, feel, many, strikes}) {
    const node = make('figure', 'panel' + (small ? ' cover-page' : '') + (say.length > 1 ? ' two' : '') + (caption && say.length ? ' told' : '') + (many ? ' many' : '') + (strikes ? ' strikes' : '')), back = make('div', 'panel-back'), stage = make('div', 'panel-cast'), before = make('div', 'panel-front');
    back.innerHTML = garden ? sceneSvg({mood: garden, night: true}) : view(places[place]);
    if (front) before.innerHTML = view(table);
    const actors = cast.map(person => {
      const file = person.who === 'ik' ? myCat() : './assets/skin-' + person.who + '.svg', actor = make('span', 'actor' + (person.big || big ? ' giant' : '') + (onlyHead(file) ? ' head' : ''));
      actor.style.setProperty('--x', x ?? person.x);
      actor.style.setProperty('--up', person.up ?? up);
      actor.append(liveCat(file));
      stage.append(actor);
      return actor;
    });
    const bubbles = say.map(({who, text}) => { const bubble = make('p', 'bubble', words(text)); bubble.dataset.who = cast.findIndex(person => person.who === who); return bubble; });
    node.append(back, stage, before);
    if (caption) node.append(make('figcaption', '', words(caption)));
    if (small) { const name = make('h2', 'cover-title', words(title)); name.prepend(make('small', '', words(small))); node.append(name); }
    node.append(...bubbles);
    if (shout) node.append(make('strong', 'shout', words(shout)));
    // Every cloud hangs above the one who speaks, inside the picture. offset… does not see the animations, so it is exact.
    function place_() {
      const width = node.clientWidth, told = node.querySelector('figcaption');
      let top = told ? told.offsetHeight + 12 : 8;
      bubbles.forEach((bubble, i) => {
        const actor = actors[bubble.dataset.who], middle = actor.offsetLeft + actor.offsetWidth / 2, wide = bubble.offsetWidth, left = Math.max(8, Math.min(width - wide - 8, middle - wide / 2));
        Object.assign(bubble.style, {left: left + 'px', top: top + 'px'});
        bubble.style.setProperty('--tail', Math.max(18, Math.min(wide - 18, middle - left)) + 'px');
        const other = bubbles[i + 1];
        if (other) { const from = Math.max(8, width - other.offsetWidth - 8); top += from > left + wide + 4 ? 14 : bubble.offsetHeight + 7; }
      });
    }
    function show() {
      node.classList.add('shown');
      place_();
      if (feel) mood(actors[0].firstChild, feel === 'sleeps' ? 'dozy' : feel, feel === 'sleeps' ? 0 : 3200);
      node.scrollIntoView({block: 'nearest', behavior: calm() ? 'auto' : 'smooth'});
      if (calm()) return;
      hit('brush', 60, {vol: .1});
      node.animate([{opacity: 0, transform: 'translateY(34px) rotate(-1.5deg) scale(.86)'}, {opacity: 1, transform: 'translateY(-4px) scale(1.015)', offset: .7}, {transform: 'none'}], {duration: 380, easing: pop});
      actors.forEach((actor, i) => actor.animate([{transform: 'translateY(105%)'}, {transform: 'translateY(-7%)', offset: .7}, {transform: 'none'}], {duration: 420, delay: 160 + i * 90, fill: 'backwards', easing: pop}));
      bubbles.forEach((bubble, i) => {
        const late = 430 + i * 520;
        bubble.animate([{opacity: 0, transform: 'scale(.2)'}, {opacity: 1, transform: 'scale(1.07)', offset: .65}, {transform: 'none'}], {duration: 260, delay: late, fill: 'backwards', easing: 'ease-out'});
        setTimeout(() => { if (!telling || !node.isConnected) return; hit('mew', voices[say[i].who] || 69, {vol: .15}); hop(actors[bubble.dataset.who].firstChild, 9); }, late);
      });
      const loud = node.querySelector('.shout, .cover-title'), lean = shout ? 'rotate(-8deg) ' : '';
      if (loud) loud.animate([{opacity: 0, transform: lean + 'scale(2.4)'}, {opacity: 1, transform: lean + 'scale(.94)', offset: .6}, {transform: lean + 'scale(1)'}], {duration: 420, delay: 260, fill: 'backwards', easing: 'ease-in'});
      if (shout) setTimeout(() => { if (telling) play('boom', {vol: .7}) || hit('drum', 60, {vol: .5}); }, 460);
    }
    return {node, show, place: () => { if (node.classList.contains('shown')) place_(); }, time: small ? 900 : 700 + say.length * 450};
  }
  function openPage(next) {
    page = next;
    at = -1;
    panels = pages[page].map(draw);
    sheet.replaceChildren(...panels.map(({node}) => node));
    sheet.dataset.count = panels.length;
    sheet.classList.toggle('front', !!pages[page][0].cover);
    sheet.style.setProperty('--rows', panels.length);
    sheet.scrollTop = 0;
    leaf.replaceChildren(...pages.map((_, i) => make('i', i === page ? 'on' : '')));
    leaf.setAttribute('aria-label', 'Strip, bladzijde ' + (page + 1) + ' van ' + pages.length);
    if (page) play('page', {vol: .7}) || hit('brush', 60, {vol: .2});
  }
  const last = () => page === pages.length - 1 && at === panels.length - 1;
  // One tap, one picture, and only when the one before has been told. So nobody can rush through it.
  function next() {
    if (!telling || Date.now() < wait) return;
    if (last()) {
      write('weekstrips', {...read('weekstrips', {}), [telling]: true});
      told = telling;
      telling = null;
      dialog.close();
      return;
    }
    if (at === panels.length - 1) openPage(page + 1);
    const panel = panels[++at];
    panel.show();
    wait = Date.now() + panel.time;
    turn.textContent = last() ? 'Klaar' : 'Volgende';
  }
  turn.onclick = next;
  sheet.onclick = next;
  // Escape and the back button of Android do not close it. Some browsers close it anyway the second time: then it comes back.
  dialog.addEventListener('cancel', event => event.preventDefault());
  dialog.addEventListener('close', () => { if (telling) dialog.showModal(); else setTimeout(done, 0, told); });
  addEventListener('resize', () => { if (telling) for (const panel of panels) panel.place(); });

  // As soon as you are on the home screen and nothing else is open.
  function visit() {
    const strip = telling || document.hidden || document.getElementById('home').hidden || document.querySelector('dialog[open]') ? null : waiting();
    if (!strip) return !!telling;
    telling = strip.id;
    pages = strip.pages;
    wait = 0;
    openPage(0);
    dialog.showModal();
    next();
    turn.focus();
    return true;
  }
  for (const other of document.querySelectorAll('dialog')) if (other !== dialog) other.addEventListener('close', () => setTimeout(visit));
  document.addEventListener('visibilitychange', () => setTimeout(visit, 300));
  setInterval(visit, 15000);
  return {visit, busy: () => !!telling || !!waiting()};
}
