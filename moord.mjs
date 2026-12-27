// The murder mystery week: who hit the Baron with a frozen mackerel? Only the rules; the screens are in zaak.mjs (the case
// board and the line-up) and app.js (the clue under a cat in a puzzle), the comics in weekstrips.mjs.
//
// Who did it is the same for everybody, and it does not stand anywhere in this file. You only spoil it for yourself.
import {dutchDay, isoDay, weekStart} from './economy.mjs';

export const murderStart = '2027-01-11';
const first = Date.parse(murderStart + 'T00:00:00Z') / 864e5;
export const isMurderWeek = (now = Date.now()) => isoDay(weekStart(dutchDay(now))) === murderStart;
// Whoever did not finish in time gets one more week for it. Every weekday a new clue; from Saturday you may accuse somebody.
const daysIn = now => dutchDay(now) - first;
export const caseOpen = (now = Date.now()) => daysIn(now) >= 0 && daysIn(now) < 14;
export const cluesOut = (now = Date.now()) => caseOpen(now) ? Math.min(5, daysIn(now) + 1) : 0;
export const mayAccuse = (now = Date.now()) => caseOpen(now) && daysIn(now) >= 5;

// ---------- The suspects ----------
// The file of a suspect has five lines. Every clue is about one of them: fish, hair, paws, head or midnight.
export const lines = [['hair', 'Vacht'], ['paws', 'Poten'], ['head', 'Hoofd'], ['fish', 'Vis'], ['night', 'Middernacht']];
export const suspects = [
  {id: 'butler', name: 'De Butler', short: 'Butler', wall: '#c7b8dd', hair: 'Kort en glad', paws: 'Witte handschoenen', head: 'Nooit een hoed', fish: 'Serveert hem elke vrijdag', night: 'Binnen, zilver poetsen',
    why: 'Heeft al negentien jaar geen dag vrij gehad.', is: ['fish', 'hair', 'gloves', 'inside'],
    tells: 'Negentien jaar. Nul vrije dagen. En de makreel lag voor het grijpen.', answer: 'Je krijgt vrij. In de cel.'},
  {id: 'kappertje', name: 'Kokkin Kappertje', short: 'Kappertje', wall: '#f6cf8b', hair: 'Kort, in drie kleuren', paws: 'Altijd blote poten', head: 'Een koksmuts', fish: 'Haar specialiteit', night: 'Binnen, in de keuken',
    why: 'De Baron doet overal ketchup op.', is: ['fish', 'hair', 'hat', 'inside'],
    tells: 'Ketchup. Over mijn vissoep. Voor de derde keer.', answer: 'Jij eet voortaan mijn restjes. Met ketchup.'},
  {id: 'weduwe', name: 'Weduwe Fluweel', short: 'Fluweel', wall: '#d59aa9', hair: 'Lang en zijdezacht', paws: 'Kanten handschoenen', head: 'Een hoed met sluier', fish: 'Het liefst gerookt', night: 'Binnen, in de bibliotheek',
    why: 'Begroef vier mannen. Samen 36 levens. De Baron zou nummer vijf worden.', is: ['fish', 'hair', 'gloves', 'hat', 'inside'],
    tells: 'Ik wilde alleen weten of een baron er ook echt negen heeft.', answer: 'De bruiloft gaat gewoon door, schat.'},
  {id: 'placebo', name: 'Dokter Placebo', short: 'Placebo', wall: '#a9d8cf', hair: 'Kort en grijs', paws: 'Rubberen handschoenen', head: 'Alleen een spiegeltje', fish: 'Krijgt er bulten van', night: 'Binnen, in bad',
    why: 'Zijn diploma zat bij een pak ontbijtgranen. De Baron wist dat.', is: ['hair', 'gloves', 'inside'],
    tells: 'Ik wilde hem alleen verdoven. Voor zijn eigen bestwil.', answer: 'Je praktijk is voortaan de kattenbak.'},
  {id: 'distel', name: 'Tuinman Distel', short: 'Distel', wall: '#b9d59a', hair: 'Kort en rood', paws: 'Werkhandschoenen', head: 'Een strohoed', fish: 'Vangt hem in de vijver', night: 'Buiten, bij zijn rozen',
    why: 'De Baron ziet zijn rozenperk als kattenbak.', is: ['fish', 'hair', 'gloves', 'hat', 'outside'],
    tells: 'Mijn rozen! Elke ochtend! En nooit eens scheppen!', answer: 'Voortaan schep jij. Elke ochtend.'},
  {id: 'seance', name: 'Madame Séance', short: 'Séance', wall: '#b7a6e6', hair: 'Geen haar te bekennen', paws: 'Blote poten vol ringen', head: 'Een band met een veer', fish: 'Leest de toekomst in de graten', night: 'Binnen, bij haar bol',
    why: 'Voorspelde zijn dood drie keer. Het werd gênant.', is: ['fish', 'inside'],
    tells: 'Ik had het voorspeld. Iemand moest het doen.', answer: 'En dit? Zag je dit ook aankomen?'}
];
export const suspect = id => suspects.find(cat => cat.id === id);

// ---------- The clues ----------
// about: the line in the files. fits: what somebody has to be. not: why somebody else cannot have done it.
export const facts = {
  vlek: {name: 'Een natte plek', text: 'Op het tapijt, in de vorm van een makreel. Het wapen was bevroren en is gesmolten.', so: 'Wie sloeg, kan dus tegen vis.', about: 'fish', fits: 'fish', not: 'Krijgt bulten van vis. Zo iemand slaat niet met een makreel.'},
  haar: {name: 'Eén losse haar', text: 'Hij dreef in het smeltwater. Te nat om de kleur te zien.', so: 'Wie sloeg, heeft dus haar.', about: 'hair', fits: 'hair', not: 'Er lag een haar bij de Baron. Hier zit er niet één.'},
  klink: {name: 'De deurknop', text: 'Overal poeder, en geen enkele pootafdruk.', so: 'Wie sloeg, droeg dus handschoenen.', about: 'paws', fits: 'gloves', not: 'Blote poten laten afdrukken achter. Op de deurknop stond er geen.'},
  portret: {name: 'Het scheve portret', text: 'Opa Baron hangt scheef. Iemand stootte ertegenaan, precies op hoedhoogte.', so: 'Wie sloeg, droeg dus een hoed.', about: 'head', fits: 'hat', not: 'Het portret hing scheef op hoedhoogte. Hier is geen hoed te zien.'},
  luikje: {name: 'De deur van de koelcel', text: 'Hier lag de makreel. Met een hoed op kom je niet onder die deur door.', so: 'Wie sloeg, droeg dus geen hoed.', about: 'head', fits: 'bare', not: 'Met die hoed kom je nooit door de deur van de koelcel.'},
  hal: {name: 'De droge hal', text: 'Het stormde, maar bij de voordeur ligt geen druppel.', so: 'Wie sloeg, was dus al binnen.', about: 'night', fits: 'inside', not: 'Stond de hele avond in de regen. En de hal was kurkdroog.'},
  modder: {name: 'Modder op de trap', text: 'Van de voordeur tot aan de slaapkamer. En weer terug.', so: 'Wie sloeg, kwam dus van buiten.', about: 'night', fits: 'outside', not: 'Was de hele avond binnen. En de trap zat vol modder.'}
};
const passes = (cat, id) => facts[id].fits === 'bare' ? !cat.is.includes('hat') : cat.is.includes(facts[id].fits);
// Every clue rules out one more, so after the last one there is always exactly one left.
export const trails = [['hal', 'luikje'], ['portret', 'hal'], ['portret', 'modder']].map(end => ['vlek', 'haar', 'klink', ...end]);
export const leftAfter = (trail, count = trail.length) => suspects.filter(cat => trail.slice(0, count).every(id => passes(cat, id)));
const mixed = text => { let h = 2166136261; for (const letter of text) h = Math.imul(h ^ letter.charCodeAt(0), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); return (h ^ h >>> 13) >>> 0; };
const trail = trails[mixed('Landgoed Negen Levens') % trails.length];
export const clue = number => trail[number - 1];
export const didIt = id => leftAfter(trail)[0].id === id;
// Which clue somebody trips over: that is what the inspector says when you were wrong.
export const alibi = id => facts[trail.find(item => !passes(suspect(id), item))]?.not;

// ---------- Your own investigation ----------
// found: clues you have; seen: clues you have looked at; crossed: who you ruled out yourself; wrong: who you accused for nothing.
export const freshCase = () => ({found: 0, seen: 0, crossed: [], wrong: [], solvedAt: 0});
export const livesLeft = state => 8 - state.wrong.length;
// In every puzzle at most one clue, so whoever missed a few days finds them one after the other. open: the cats still to find.
// The week after is only for whoever was already on the case.
export const clueWaits = (state, now = Date.now()) => !state.solvedAt && state.found < cluesOut(now) && (isMurderWeek(now) || state.found > 0);
export const clueSpot = ({state, open, id}, now = Date.now()) => open.length && clueWaits(state, now) ? open[mixed(state.found + '-' + id) % open.length] : -1;
export const takeClue = (state, now = Date.now()) => clueWaits(state, now) ? {...state, found: state.found + 1} : null;
export const cross = (state, id) => state.solvedAt || state.wrong.includes(id) ? state : {...state, crossed: state.crossed.includes(id) ? state.crossed.filter(other => other !== id) : [...state.crossed, id]};
export function accuse(state, id, now = Date.now()) {
  if (!mayAccuse(now) || state.solvedAt || state.wrong.includes(id) || !suspect(id)) return null;
  return didIt(id) ? {...state, solvedAt: now} : {...state, wrong: [...state.wrong, id], crossed: [...new Set([...state.crossed, id])]};
}

// ---------- The Baron ----------
export const baron = {id: 'baron', name: 'De Baron', art: 'skin-baron.svg', from: 'Voor wie de moord op de Baron oploste.'};
export const fee = state => state.wrong.length ? 50 : 200;
export const grumbles = ['Ik heb er nog acht. Maar het gaat om het principe.', 'Met een makreel. Niet eens een zalm.', 'Dood zijn is saai. Schiet eens op.', 'Ik verdenk ze allemaal. Al jaren.', 'Wie zingt er op mijn begrafenis? Niet de kokkin.', 'Ik lag net zo lekker.'];
