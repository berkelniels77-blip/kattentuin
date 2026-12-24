// Checks the story: does every puzzle have one solution without guessing, does what lies on the board tell the truth, and
// is everything there that the comics, the map and the bosses ask for?
import assert from 'node:assert/strict';
import {existsSync, readFileSync} from 'node:fs';
import {logicProfile, solvePuzzle} from '../solver.mjs';
import {CAST, boardOf, chapters, choices, crowd, nodes, order, pagesOf, rules, strips, talk, valueOf, whoIs} from '../verhaal/story.mjs';
import {person, rolesFor, stretches} from '../verhaal/rol.mjs';
import {puzzels as first} from '../verhaal/puzzels.mjs';
import {puzzels3} from '../verhaal/puzzels3.mjs';
import {across, honest, perLine, ray, taken} from '../verhaal/regels.mjs';
import {answers, think} from './story-solver.mjs';
import {decor, decors, front} from '../verhaal/decor.mjs';
import {dressed, food, known, pictures, tones} from '../verhaal/spullen.mjs';
import {puffs, signs} from '../verhaal/verf.mjs';
import {giveStoryCats, storyCats} from '../verhaal/gifts.mjs';
import {styleOf, families} from '../locker.mjs';

const puzzels = {...first, ...puzzels3}, used = new Set(), seen = new Set(), art = who => existsSync(new URL('../assets/skin-' + (CAST[who]?.art || who) + '.svg', import.meta.url));
const own = who => who === 'ik' || who === 'spiegel', source = readFileSync(new URL('../verhaal/verhaal.mjs', import.meta.url), 'utf8');
// Every choice there is, on its own and with the others at their first answer.
const keys = Object.values(choices).map(({key, options}) => [key, options.map(({id}) => id)]), base = Object.fromEntries(keys.map(([key, [one]]) => [key, one]));
const ways = [{}, base, ...keys.flatMap(([key, [, ...others]]) => others.map(other => ({...base, [key]: other}))), ...[1, -1].map(at => Object.fromEntries(keys.map(([key, ids]) => [key, ids.at(at)])))];
for (const choice of ways) for (const node of nodes) {
  for (let round = 0; round < (node.rounds?.length || 1); round++) {
    const id = boardOf(node, choice, round);
    assert(puzzels[id], 'Puzzel ' + id + ' ontbreekt');
    used.add(id);
    const rule = node.rounds ? 'baas-' + node.rounds[round].trick : valueOf(node.rule, choice);
    assert(rules[rule], 'Regel ' + rule + ' ontbreekt');
    if (node.rounds) assert(new RegExp("\\b" + node.rounds[round].trick + "\\b").test(source), 'De truc ' + node.rounds[round].trick + ' doet niets');
  }
  for (const tale of [node.before, valueOf(node.after, choice), node.needs].flat().filter(Boolean)) { assert(strips[tale], 'Strip ' + tale + ' ontbreekt'); seen.add(tale); }
  if (node.needs) assert(choices[node.needs], node.id + ' wacht op een vraag die er niet is');
  const mate = whoIs(valueOf(node.boss || node.mate, choice), choice), says = talk[node.talk || mate];
  for (const part of ['start', 'hit', 'miss', 'think', 'last', 'won']) assert(says?.[part]?.length, (node.talk || mate) + ' zegt niks bij ' + part);
  assert(own(mate) || CAST[mate].fur && art(mate), mate + ' heeft geen vacht of tekening');
  if (node.place) assert(decors.includes(node.place), node.id + ': decor ' + node.place + ' ontbreekt');
}
assert.deepEqual([...used].sort(), Object.keys(puzzels).sort(), 'Een puzzel wordt niet gebruikt');
assert.deepEqual([...seen].sort(), Object.keys(strips).sort(), 'Een strip wordt niet gebruikt');
assert.deepEqual([...order.keys()].sort(), Object.keys(strips).sort(), 'Een strip heeft geen plek in de volgorde');
for (const [id, puzzle] of Object.entries(first)) {
  const {n, regions, solution} = puzzle, full = {n, regions, solution, quota: 1, clues: []}, found = solvePuzzle(full, 2);
  assert(regions.length === n * n && new Set(regions).size === n, id + ' heeft niet ' + n + ' kleuren');
  assert.equal(found.count, 1, id + ' heeft niet precies één oplossing');
  assert.deepEqual([...found.solutions[0]].sort((a, b) => a - b), [...solution].sort((a, b) => a - b), id + ' heeft een andere oplossing');
  assert.equal(logicProfile(full).remaining, 0, id + ' kan niet zonder gokken');
  for (const cell of puzzle.roet || []) assert(!solution.includes(cell), id + ': een kat op een pootafdruk');
  for (const trail of puzzle.kruimels || []) assert(trail.length === 3 && trail.filter(cell => solution.includes(cell)).length === 1, id + ': de kruimels liegen');
  // Every cat breaks two chains: there has to be a cat you can reach every time.
  if (puzzle.ketting) assert(solution.filter(cell => !puzzle.ketting.includes(cell)).length >= Math.ceil(puzzle.ketting.length / 2), id + ': je kunt vast komen te zitten');
}
// From chapter 3 on a board has rules of its own; the solver of the story knows them all.
for (const [id, puzzle] of Object.entries(puzzels3)) {
  const {n, regions, solution} = puzzle, each = perLine(puzzle), same = list => [...list].sort((a, b) => a - b).join(), beds = [...new Set(regions)].filter(bed => bed !== '.');
  assert(regions.length === n * n && beds.length === n && beds.every(bed => parseInt(bed, 36) < n), id + ' heeft niet ' + n + ' kleuren');
  assert.equal(solution.length, n * each, id + ': niet genoeg katten');
  const found = answers(puzzle, 2);
  assert.equal(found.length, 1, id + ' heeft niet precies één oplossing');
  assert.equal(same(found[0]), same(solution), id + ' heeft een andere oplossing');
  assert.equal(think(puzzle).remaining, 0, id + ' kan niet zonder gokken');
  for (const cell of taken(puzzle)) assert(!solution.includes(cell), id + ': een kat waar iets anders ligt');
  for (const cell of puzzle.gaten || []) assert.equal(regions[cell], '.', id + ': een gat met een kleur');
  for (const [post, way] of puzzle.wijzers || []) assert(ray(post, way, n).some(cell => solution.includes(cell)), id + ': een wegwijzer wijst nergens heen');
  (puzzle.muizen || []).forEach((mouse, k) => assert.equal(honest(mouse, solution, n), k !== puzzle.leugen, id + ': muis ' + k));
  for (const wire of puzzle.draden || []) assert.equal(wire.filter(cell => solution.includes(cell)).length, 1, id + ': een draad zonder precies één kat');
  for (const [count, stars] of puzzle.beelden || []) assert.equal(stars.filter(cell => solution.includes(cell)).length, count, id + ': een sterrenbeeld telt verkeerd');
  if (puzzle.spiegel) assert(solution.every(cell => solution.includes(across(cell, n))), id + ' is niet gespiegeld');
}
// A text that depends on a choice has a version for every answer, and comes after the question.
const stripOf = new Map(Object.entries(choices).map(([id, choice]) => [choice.key, {id, ...choice}]));
function depends(text, id) {
  if (typeof text !== 'function') return;
  const [key, versions] = text.about, question = stripOf.get(key);
  assert(question && text.all.every(Boolean), id + ': een tekst hangt af van ' + key + ', maar dat wordt niet gevraagd');
  assert.deepEqual([...versions].sort(), question.options.map(option => option.id).sort(), id + ': een tekst die van ' + key + ' afhangt, mist een kant');
  if (order.has(id)) assert(order.get(question.id) < order.get(id), id + ': een tekst hangt af van ' + key + ', maar dat wordt pas later gevraagd');
}
for (const id of Object.keys(strips)) for (const {decor, cast = [], say = [], caption, shout, half} of pagesOf(id).flat()) {
  assert(decors.includes(decor), id + ': decor ' + decor + ' ontbreekt');
  for (const {who, feel} of cast) { assert(own(who) || who === 'maat' || art(who), id + ': ' + who + ' heeft geen tekening'); assert(!feel || ['glad', 'small', 'dozy', 'sleeps'].includes(feel), id + ': ' + who + ' voelt iets dat niet bestaat'); }
  for (const {who} of say) assert(cast.some(item => item.who === who), id + ': ' + who + ' praat maar staat er niet');
  assert(say.length < 3 && !(half && say.length > 1), id + ': te veel tekst in één plaatje');
  for (const text of [caption, shout, ...say.map(item => item.text)]) depends(text, id);
}
// Every question: two or three answers, each with a picture, and somebody there to say something about it.
const things = {lamp: 'ik', warm: 'luna', baard: 'mosbaard', gezicht: 'rimpel', slaap: 'nachtwaker', cadeau: 'niemand', vermomming: 'ik'};
for (const [id, {key, ask, options}] of Object.entries(choices)) {
  assert(strips[id] && order.has(id) && ask && options.length > 1 && options.length < 4, id + ': de vraag klopt niet');
  for (const {id: answer, label, cat, decor: place, says} of options) {
    const drawn = cat ? own(cat) || cat === 'maat' || art(cat) : place ? decors.includes(place) : /<svg/.test(pictures[key]?.[answer]?.());
    assert(answer && label && drawn, id + ': ' + answer + ' heeft geen plaatje');
    if (says) { assert(says.who === 'maat' || art(says.who), id + ': ' + says.who + ' heeft geen tekening'); depends(says.text, id); }
    if (things[key]) assert(dressed(things[key], {maat: 'luna', [key]: answer}, true).includes(answer), answer + ' is niet getekend');
  }
}
for (const [key, drawn] of Object.entries({...tones, nies: puffs, beeld: signs, feest: food})) assert.deepEqual(Object.keys(drawn).sort(), [...stripOf.get(key).options.map(({id}) => id)].sort(), 'Bij de keuze ' + key + ' mist een tekening');
// You see back what you chose, but never before you chose it.
assert.deepEqual(known({lamp: 'potje', feest: 'taart'}, order.get('licht')), {});
assert.deepEqual(known({lamp: 'potje', feest: 'taart'}, order.get('licht') + 1), {lamp: 'potje'});
for (const name of decors) { const plain = decor(name), other = decor(name, {choice: ways.at(-1), done: true, count: 10}); assert(!/undefined|NaN/.test(plain + other), name + ' is niet goed getekend'); }
assert(ways.every(choice => !/undefined|NaN/.test(front('tafel', {choice, table: [20, 180]}))));
for (const {who, line, gives} of crowd) { assert(art(who) && ['kruis', 'licht', 'vis'].includes(gives), who + ' helpt niet'); depends(line, 'wat ' + who + ' zegt'); }
for (const [who, says] of Object.entries(talk)) for (const [when, list] of Object.entries(says)) for (const line of [list].flat()) { depends(line, 'wat ' + who + ' zegt'); assert(when === 'hit' || typeof line === 'string', who + ': alleen wat hij zegt bij een kat mag van een keuze afhangen'); }
for (const chapter of chapters) {
  const bosses = chapter.nodes.filter(node => node.boss), count = chapter.nodes.length - bosses.length;
  assert(decors.includes(chapter.map) && chapter.nodes.at(-1).final && bosses.every(({prize}) => storyCats[prize]), 'Hoofdstuk ' + chapter.id + ' klopt niet');
  if (chapter.id > 2) assert(count >= 40 && bosses.length >= 3 && chapter.areas.length === 4, 'Hoofdstuk ' + chapter.id + ' is te kort');
  // On the map nothing lies over something else.
  const high = chapter.high || 520, spots = chapter.nodes.map(({at: [x, y], boss}) => [x * 3.6, y / 100 * high, boss ? 40 : 23]);
  spots.forEach(([x, y, r], i) => { assert(x > r - 8 && x < 368 - r && y > r - 4 && y < high, chapter.nodes[i].id + ' ligt naast de kaart'); spots.slice(0, i).forEach(([a, b, s], k) => assert(Math.hypot(x - a, y - b) > r + s - 6, chapter.nodes[i].id + ' ligt over ' + chapter.nodes[k].id)); });
}
// Nobody is there twice: not in a comic, not behind the board and beside it, and not as the cat you wear.
for (const maat of ['luna', 'doemsnor']) for (const id of order.keys()) for (const {cast = []} of pagesOf(id).flat()) {
  const there = cast.map(({who}) => person(whoIs(valueOf(who, {maat}), {maat})));
  assert.equal(new Set(there).size, there.length, id + ': iemand staat er twee keer in');
}
assert.equal(new Set(crowd.map(({who}) => person(who))).size, crowd.length);
for (const maat of [undefined, 'luna', 'doemsnor']) for (const stretch of stretches) {
  const roles = rolesFor(stretch, {maat}), there = stretch.nodes.flatMap(({before, after, mate, boss}) => [valueOf(mate, {maat}), boss, ...[before, after].flat().flatMap(id => typeof id === 'string' ? pagesOf(id).flat().flatMap(({cast = []}) => cast.map(({who}) => who)) : [])]).filter(Boolean).map(who => person(whoIs(who, {maat})));
  assert(roles.length >= 4 && new Set(roles).size === roles.length, stretch.id + ' heeft te weinig katten om uit te kiezen');
  for (const who of roles) assert(art(who) && CAST[who].name && !there.includes(person(who)), who + ' staat dubbel in ' + stretch.id);
}
assert(stretches.every(({first, last}) => last - first <= 4) && stretches.flatMap(({nodes}) => nodes).length === nodes.length);
// Every cat you earn has a place in the locker, and comes exactly once.
for (const {id} of Object.values(storyCats)) assert(art(id) && (styleOf('pass-' + id)?.story || families.some(({cats}) => cats.includes('pass-' + id))), id + ' heeft geen plek bij je katten');
assert.deepEqual(Object.keys(storyCats).sort(), nodes.filter(node => node.prize).map(node => node.prize).sort());
const state = {};
assert(!giveStoryCats(state, null) && !giveStoryCats(state, {gifts: {}}) && giveStoryCats(state, {gifts: {warrelsjaal: true}}) && !giveStoryCats(state, {gifts: {warrelsjaal: true}}), 'De kat van het verhaal komt niet precies één keer');
assert.deepEqual(Object.keys(state.passSkins), ['warrel', 'warrelsjaal']);
assert(giveStoryCats(state, {gifts: {iemand: true, mosbaard: true}}) && ['niemand', 'iemand', 'mosbaard'].every(id => state.passSkins[id]));
console.log('Verhaal klopt: ' + chapters.length + ' hoofdstukken, ' + nodes.length + ' plekken, ' + Object.keys(puzzels).length + ' puzzels, ' + Object.keys(strips).flatMap(id => pagesOf(id).flat()).length + ' stripplaatjes.');
