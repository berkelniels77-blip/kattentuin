// The rules of the capybara house (capy-items.mjs): every thing has a drawing and a place, needs and sleep add up,
// hearts and levels pay once, and saves of the old house move in without losing anything.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as rules from '../capy-items.mjs';
import {outfits, outfitArt, wear} from '../capy-outfits.mjs';
import {things, thingArt} from '../capy-things.mjs';
import {drawRoom, floors, paperArt, wallpapers} from '../capy-rooms.mjs';

const hour = 3600000, noon = new Date(2026, 11, 22, 12).getTime(), find = id => rules.items.find(item => item.id === id);
const passes = JSON.parse(readFileSync(new URL('../themes.json', import.meta.url), 'utf8')).themes
  .flatMap(theme => (theme.passItems || []).filter(item => !['Skin', 'Extra'].includes(item.type)).map(item => ({...item, id: 'pass-' + theme.start + '-' + item.id})));
const older = ['eikelhoed', 'pompoenkussen', 'dennenappelspeeltje', 'paddenstoellamp', 'esdoornstrik', 'kastanjemand', 'eikenbladkleed', 'oogstkroon', 'sterrenhaarspeld', 'maankussen', 'komeetbal', 'melkweglamp', 'planeetbril', 'nachttelescoop', 'sterrenbadmat', 'noorderlichtkroon'];

// ---------- Everything is drawn, has a place and says what it does ----------
for (const item of [...rules.items, ...passes]) {
  assert(rules.drawn(item), item.id + ' heeft geen tekening');
  if (rules.isClothes(item)) assert(rules.slots[rules.slotOf(item)] && rules.sparkles[rules.plainId(item.id)], item.id + ' heeft geen plek of glitters');
  if (rules.isThing(item)) assert(rules.facts[rules.plainId(item.id)]?.short, item.id + ' heeft geen uitleg');
}
for (const id of older) assert(outfits[id] || things[id] && rules.facts[id], id + ' van een eerdere pass is niet getekend');
for (const [id, fact] of Object.entries(rules.facts)) {
  assert(things[id], id + ' staat bij de weetjes maar is niet getekend');
  if (fact.zone === 'ball') continue;
  assert(fact.at, id + ' heeft geen eerste plek');
  assert.deepEqual(rules.inside({id}, ...fact.at), fact.at, id + ' past niet op zijn eerste plek');
  if (fact.lamp) assert(things[id].light, id + ' is een lamp zonder licht');
}
for (const art of [...Object.keys(outfits).flatMap(id => [outfitArt(id), wear(id), wear(id, 'back')]), ...Object.keys(things).map(thingArt), ...Object.keys(wallpapers).map(id => paperArt('wall', id)), ...Object.keys(floors).map(id => paperArt('floor', id)),
  ...Object.keys(rules.rooms).flatMap(room => Object.values(drawRoom(room, 'streep', 'eiken')))]) assert(!/undefined|NaN/.test(art), 'Kapotte tekening: ' + art.slice(0, 120));

// ---------- Needs ----------
const pet = {...rules.newPet(noon), name: 'Test'};
rules.moveIn(pet, []);
let later = rules.settlePet(pet, noon + 5 * hour);
for (const [need, {rate}] of Object.entries(rules.needs)) assert(Math.abs(pet.needs[need] - later.needs[need] - 5 * rate) < 1e-9, need + ' zakt verkeerd');
assert(Object.values(rules.settlePet(pet, noon + 900 * hour).needs).every(value => value === 15), 'Onder de 15 mag niets zakken');
assert.deepEqual(rules.settlePet(pet, noon - hour).needs, pet.needs, 'Een klok die terugloopt verandert niets');

// Feeding: one heart for every four points, more with nice things, nothing when it is full.
const hungry = {...pet, needs: {...pet.needs, food: 20}, hearts: 0};
assert.deepEqual(rules.fill(hungry, 'food', 40), {filled: 40, hearts: 10});
assert.equal(rules.fill(hungry, 'food', 40, 50).hearts, 15);
assert.deepEqual(rules.fill({...pet, needs: {...pet.needs, food: 100}}, 'food', 40), {filled: 0, hearts: 0});

// ---------- Sleep ----------
const tired = {...pet, needs: {...pet.needs, sleep: 40}, hearts: 0};
rules.fallAsleep(tired, noon);
assert.equal(tired.sleepUntil, noon + 2 * hour, 'Een dutje duurt tot hij uitgerust is');
later = rules.settlePet(tired, noon + hour);
assert.equal(later.needs.sleep, 70);
assert.equal(later.needs.food, tired.needs.food, 'Tijdens het slapen zakt er niets');
later = rules.settlePet(tired, noon + 4 * hour);
assert.equal(later.needs.sleep, 92, 'Na het dutje wordt hij weer moe');
assert.equal(rules.wakeUp(rules.settlePet(tired, noon + 2 * hour)).hearts, 15);
assert.equal(rules.wakeUp({...pet, sleepUntil: 0}), null);
for (const [start, morning] of [[new Date(2026, 11, 22, 21, 30), new Date(2026, 11, 23, 7)], [new Date(2026, 11, 23, 1), new Date(2026, 11, 23, 7)]]) {
  const night = {...tired, sleepUntil: 0};
  rules.fallAsleep(night, start.getTime());
  assert.equal(night.sleepUntil, morning.getTime(), 's Avonds slaapt hij tot zeven uur');
}

// ---------- Levels ----------
for (let level = 1; level < 40; level++) {
  assert.equal(rules.levelOf(rules.heartsFor(level)), level);
  assert.equal(rules.levelOf(rules.heartsFor(level + 1) - 1), level);
}
const grown = {hearts: rules.heartsFor(4) + 3, level: 1, earned: 5}, steps = rules.levelUp(grown);
assert.deepEqual(steps.map(step => step.level), [2, 3, 4]);
assert.equal(grown.earned, 5 + rules.levelCoins(2) + rules.levelCoins(3) + rules.levelCoins(4));
assert.deepEqual(rules.levelUp(grown), [], 'Een level betaalt maar één keer');
const every = [...Object.values(wallpapers), ...Object.values(floors), ...Object.values(rules.coats), ...Object.values(rules.patterns)].filter(thing => thing.level);
assert.equal(Array.from({length: 30}, (_, i) => rules.rewardsAt(i + 1).length).reduce((a, b) => a + b), every.length, 'Elke beloning hoort bij een level');
assert.equal(rules.nextReward(1).level, 2);
assert(rules.hasPaper('wall', 'streep', {level: 1}) && !rules.hasPaper('wall', 'ruit', {level: 30, home: {papers: []}}) && rules.hasPaper('wall', 'ruit', {level: 1, home: {papers: ['wall:ruit']}}) && !rules.hasPaper('floor', 'ruit', {level: 9}));

// ---------- An old save moves in ----------
const owned = [find('wol'), ...['ball', 'rug', 'plant', 'bow', 'crown'].map(find), ...passes.filter(item => item.id.startsWith('pass-2026-12-21'))];
const old = {name: 'Nootje', color: 'cocoa', pattern: 'spots', accessory: 'crown', room: 'bath', spent: 240, updated: noon, sleepUntil: noon + hour, needs: {food: 60, water: 40, clean: 81, joy: 90}, stock: {berry: 3, ball: 1, rug: 1, plant: 1, bow: 1, crown: 1}, lastCare: {pet: 1}, weeklyGrants: {berry: 2}};
const moved = structuredClone(old);
assert.deepEqual(rules.moveIn(moved, owned), [], 'De eerste keer is niets nieuw');
assert.deepEqual(moved.needs, {food: 50, clean: 81, joy: 90, sleep: 80});
assert.deepEqual(moved.outfit, {hat: 'crown'});
assert(!('accessory' in moved) && moved.level > 1 && moved.level <= 5 && moved.level === rules.levelOf(moved.hearts), 'Een vol huis begint niet onderaan');
for (const key of ['name', 'color', 'pattern', 'room', 'spent', 'stock', 'sleepUntil', 'weeklyGrants']) assert.deepEqual(moved[key], old[key], key + ' is veranderd');
assert(moved.home.placed.rug && moved.home.placed.plant.room === 'kitchen' && !moved.home.placed.crown && !moved.home.placed.wol);
const again = structuredClone(moved);
rules.moveIn(again, owned);
assert.deepEqual(again, moved, 'Een tweede keer verandert er niets');
assert.deepEqual(rules.moveIn(again, [...owned, find('aquarium'), {...find('ball'), id: 'pass-2026-11-09-komeetbal'}]), ['aquarium', 'pass-2026-11-09-komeetbal']);
assert(again.home.placed.aquarium && again.home.toy === 'pass-2026-11-09-komeetbal');
rules.moveIn(again, owned.filter(item => item.id !== 'crown'));
assert(!again.home.placed.aquarium && !again.outfit.hat && again.home.toy === 'wol', 'Wat niet meer van jou is, verdwijnt');
// Even with everything there is, nothing stands on top of something else or outside the room.
const full = {...rules.newPet(noon)}, all = [...rules.items.filter(item => !item.effect), ...passes, ...older.filter(id => things[id]).map(id => ({id: 'pass-2026-11-02-' + id, type: 'Meubel', room: 'living'}))];
rules.moveIn(full, all);
const places = Object.values(full.home.placed).map(spot => [spot.room, spot.x, spot.y].join());
assert.equal(new Set(places).size, places.length, 'Twee dingen op dezelfde plek');
for (const item of all) {
  if (!rules.isThing(item) || rules.isBall(item)) continue;
  const room = rules.putDown(full.home, item, 'kitchen'), fixed = rules.fixedRoom(rules.zoneOf(item));
  assert.equal(room, fixed || 'kitchen');
  assert.deepEqual(rules.inside(item, full.home.placed[item.id].x, full.home.placed[item.id].y), [full.home.placed[item.id].x, full.home.placed[item.id].y], item.id + ' staat buiten de kamer');
}
// Something without a drawing (a later pass) still works.
const unknown = {id: 'pass-2027-02-01-hartjeslamp', label: 'Hartjeslamp', icon: '💡', type: 'Meubel', room: 'living', stage: 20};
assert(!rules.drawn(unknown) && rules.whatItDoes(unknown) && rules.findSpot(unknown, 'living', {placed: {}}).free);

// ---------- Extra hearts, presents and mandarins ----------
assert.equal(rules.extraHearts({outfit: {}, home: {placed: {}}}, owned), 0);
assert.equal(rules.extraHearts({outfit: {hat: 'crown'}, home: {placed: {rug: {}}}}, owned), rules.extraOf(find('crown')) + rules.extraOf(find('rug')));
assert(rules.extraHearts(full, all) <= rules.mostExtra);
assert.equal(rules.mandarinCoins(3, 0), 6);
assert.equal(rules.mandarinCoins(30, 0), rules.mandarins.most);
assert.equal(rules.mandarinCoins(5, rules.mandarins.most), 0, 'Per dag is er een grens');
const today = rules.todayOf(full.home, '2026-12-22');
today.present = true;
assert(rules.todayOf(full.home, '2026-12-22').present && !rules.todayOf(full.home, '2026-12-23').present, 'Morgen is er een nieuw cadeautje');
const care = {};
assert(rules.countsAsCare(care, 'pet', noon) && !rules.countsAsCare(care, 'pet', noon + 60000) && rules.countsAsCare(care, 'pet', noon + 6 * 60000) && rules.countsAsCare(care, 'food', noon) && rules.countsAsCare(care, 'food', noon));

// ---------- Light ----------
assert.deepEqual([3, 9, 12, 16, 19].map(h => rules.lightAt(new Date(2026, 11, 22, h, 15))), ['night', 'morning', 'day', 'evening', 'night']);
assert.deepEqual([3, 5, 12, 21, 23].map(h => rules.lightAt(new Date(2026, 5, 22, h, 30))), ['night', 'morning', 'day', 'evening', 'night']);
console.log('Capibarahuis: ' + rules.items.length + ' dingen in de winkel, ' + Object.keys(outfits).length + ' kledingstukken, ' + Object.keys(rules.facts).length + ' spullen, alles klopt.');
