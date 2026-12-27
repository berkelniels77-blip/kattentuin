// Everything there is for the capybara and how looking after it works. Only rules and numbers, nothing on the screen;
// tools/test-capy.mjs checks them.
//
// The idea in short. There are four rooms, and each room looks after one need: playing, eating, washing, sleeping.
// Filling a need gives hearts, hearts give levels, and levels give coins and new wallpapers, floors and fur. Everything
// your capybara wears and everything that stands in the house gives extra hearts, and every thing does something when
// you tap it.
//
// The drawings are in capy-outfits.mjs (clothes), capy-things.mjs (furniture and toys) and capy-rooms.mjs (rooms).
// A new prize of a Battlepass works without a line here; with a line in `facts` it also gets its own spot and trick.
import {outfits} from './capy-outfits.mjs';
import {things} from './capy-things.mjs';
import {floors, wallpapers} from './capy-rooms.mjs';

// The rooms and what you do there. `rate` is how much of the 100 points goes away in an hour.
export const rooms = {
  living: {label: 'Spelen', need: 'joy', rate: 3.2, ask: 'Zullen we spelen?'},
  kitchen: {label: 'Eten', need: 'food', rate: 4, ask: 'Ik heb zo’n honger!'},
  bath: {label: 'Wassen', need: 'clean', rate: 2.2, ask: 'Ik plak helemaal…'},
  bedroom: {label: 'Slapen', need: 'sleep', rate: 4, ask: 'Ik ben zo moe…'}
};
export const needs = Object.fromEntries(Object.entries(rooms).map(([room, {need, rate}]) => [need, {room, rate}]));
export const slots = {hat: {label: 'Hoed'}, clip: {label: 'Strikje'}, glasses: {label: 'Bril'}, neck: {label: 'Om de nek'}};
// With `level` it comes with that level, otherwise everybody has it.
export const coats = {
  honey: {label: 'Honing', look: '#e8a45c'}, cocoa: {label: 'Cacao', look: '#8a5a3a'}, cream: {label: 'Vanille', look: '#ecc997'}, rose: {label: 'Roze', look: '#efa193'},
  snow: {label: 'Sneeuw', look: '#e4e4ee', level: 3}, night: {label: 'Middernacht', look: '#64588c', level: 8},
  gold: {label: 'Goud', look: 'linear-gradient(140deg, #ffe88a, #e8a21d)', level: 15}, rainbow: {label: 'Regenboog', look: 'linear-gradient(140deg, #ff9aa8, #ffd97a, #9be3a5, #8fc4ff, #c9a2ff)', level: 20}
};
export const patterns = {plain: {label: 'Effen'}, spots: {label: 'Vlekjes'}, socks: {label: 'Sokjes'}, hearts: {label: 'Hartjes', level: 5}, stars: {label: 'Sterretjes', level: 9}};

// ---------- The shop ----------
export const items = [
  {id: 'water', label: 'Water', icon: '💧', cost: 4, type: 'Eten', effect: 'food', gain: 16, drink: true},
  {id: 'mandarijn', label: 'Mandarijn', icon: '🍊', cost: 5, type: 'Eten', effect: 'food', gain: 20},
  {id: 'wortel', label: 'Wortel', icon: '🥕', cost: 6, type: 'Eten', effect: 'food', gain: 25},
  {id: 'berry', label: 'Bessenmix', icon: '🫐', cost: 8, type: 'Eten', effect: 'food', gain: 34},
  {id: 'juice', label: 'Appelsap', icon: '🧃', cost: 8, type: 'Eten', effect: 'food', gain: 34, drink: true},
  {id: 'melon', label: 'Watermeloen', icon: '🍉', cost: 12, type: 'Eten', effect: 'food', gain: 52},
  {id: 'mais', label: 'Maïskolf', icon: '🌽', cost: 16, type: 'Eten', effect: 'food', gain: 72},
  {id: 'taartje', label: 'Taartje', icon: '🍰', cost: 20, type: 'Eten', effect: 'food', gain: 60, joy: 25},
  {id: 'soap', label: 'Zeep', icon: '🧼', cost: 5, type: 'Verzorging', effect: 'clean', gain: 45},
  {id: 'bubbles', label: 'Bubbelschuim', icon: '🫧', cost: 10, type: 'Verzorging', effect: 'clean', gain: 85},
  {id: 'wol', label: 'Bolletje wol', icon: '🧶', type: 'Speelgoed', room: 'living', free: true},
  {id: 'ball', label: 'Strandbal', icon: '🏐', cost: 35, type: 'Speelgoed', room: 'living'},
  {id: 'duck', label: 'Badeend', icon: '🐤', cost: 28, type: 'Speelgoed', room: 'bath'},
  {id: 'rug', label: 'Bloemenkleed', icon: '🌼', cost: 55, type: 'Meubel', room: 'living'},
  {id: 'plant', label: 'Vensterplant', icon: '🪴', cost: 45, type: 'Meubel', room: 'kitchen'},
  {id: 'pillow', label: 'Sterrenkussen', icon: '⭐', cost: 65, type: 'Meubel', room: 'bedroom'},
  {id: 'lavalamp', label: 'Lavalamp', icon: '🫙', cost: 70, type: 'Meubel', room: 'bedroom'},
  {id: 'boekenkast', label: 'Boekenkast', icon: '📚', cost: 110, type: 'Meubel', room: 'living'},
  {id: 'platenspeler', label: 'Platenspeler', icon: '🎶', cost: 130, type: 'Meubel', room: 'living'},
  {id: 'aquarium', label: 'Aquarium', icon: '🐠', cost: 160, type: 'Meubel', room: 'living'},
  {id: 'discobal', label: 'Discobal', icon: '🪩', cost: 190, type: 'Meubel', room: 'living'},
  {id: 'orange', label: 'Mandarijntje', icon: '🍊', cost: 32, type: 'Accessoire'},
  {id: 'feesthoed', label: 'Feesthoed', icon: '🥳', cost: 40, type: 'Accessoire'},
  {id: 'vlinderdas', label: 'Vlinderdas', icon: '🎀', cost: 40, type: 'Accessoire'},
  {id: 'ronde-bril', label: 'Rond brilletje', icon: '👓', cost: 45, type: 'Accessoire'},
  {id: 'bow', label: 'Lavendelstrik', icon: '🎀', cost: 48, type: 'Accessoire'},
  {id: 'strohoed', label: 'Strohoed', icon: '👒', cost: 55, type: 'Accessoire'},
  {id: 'bloemenslinger', label: 'Bloemenslinger', icon: '🌺', cost: 65, type: 'Accessoire'},
  {id: 'koksmuts', label: 'Koksmuts', icon: '🧑‍🍳', cost: 70, type: 'Accessoire'},
  {id: 'zonnebril', label: 'Zonnebril', icon: '🕶️', cost: 80, type: 'Accessoire'},
  {id: 'crown', label: 'Kroontje', icon: '👑', cost: 85, type: 'Accessoire'},
  {id: 'hartjesbril', label: 'Hartjesbril', icon: '💗', cost: 95, type: 'Accessoire'},
  {id: 'poncho', label: 'Regenboogponcho', icon: '🌈', cost: 110, type: 'Accessoire'},
  {id: 'tovenaarshoed', label: 'Tovenaarshoed', icon: '🧙', cost: 150, type: 'Accessoire'},
  {id: 'star-glasses', label: 'Sterrenbril', icon: '🕶️', type: 'Accessoire', wheel: true},
  {id: 'flower-wreath', label: 'Bloemenkrans', icon: '🌸', type: 'Accessoire', wheel: true}
];

// What a thing does and where it goes first. zone: floor (default), wall, hang (from the ceiling), mat, bed, tub or
// ball. gift: what it has for you once a day. lamp: you can switch it on and off, and it gives light in the dark.
// fun: how much more playing with this ball gives; bath: extra clean; soft: sleeps faster.
export const facts = {
  wol: {zone: 'ball', short: 'Gooi hem weg en speel samen.'},
  ball: {zone: 'ball', fun: 3, short: 'Stuitert heel hoog.'},
  dennenappelspeeltje: {zone: 'ball', fun: 3, short: 'Rolt alle kanten op.'},
  komeetbal: {zone: 'ball', fun: 5, short: 'Zweeft door de kamer.'},
  meteorietbal: {zone: 'ball', fun: 5, short: 'Zwaar, gloeiend en keihard.'},
  duck: {zone: 'tub', at: [126, 16], bath: 8, short: 'Kwaakt en wast mee in bad.'},
  rug: {zone: 'mat', at: [200, 94], short: 'Kietelt aan zijn buik.'},
  plant: {at: [40, 98], gift: {item: 'berry'}, short: 'Elke dag groeit er een portie bessen aan.'},
  pillow: {zone: 'bed', at: [96, 16], soft: 1, short: 'Slaapt zachter, dus sneller uitgerust.'},
  lavalamp: {at: [26, 104], lamp: true, short: 'Geeft roze licht in het donker.'},
  boekenkast: {at: [62, 22], short: 'Vertelt elke keer iets nieuws over capibara’s.'},
  platenspeler: {at: [334, 58], short: 'Zet muziek op en hij danst.'},
  aquarium: {at: [72, 40], short: 'Voer de vissen.'},
  discobal: {zone: 'hang', at: [322, -312], lamp: true, short: 'Licht uit, disco aan!'},
  'open-haard': {at: [92, 16], lamp: true, short: 'Pook het vuur op en word lekker warm.'},
  kerstboom: {at: [334, 66], lamp: true, gift: {coins: 6}, short: 'Elke dag liggen er 6 muntjes onder.'},
  kerstkrans: {zone: 'wall', at: [366, -150], short: 'Rinkelt en strooit sneeuw.'},
  kerstbal: {zone: 'hang', at: [128, -318], short: 'Geef hem een tik en hij schittert.'},
  treintje: {at: [92, 162], drives: true, short: 'Rijdt een rondje door de kamer.'},
  sneeuwbol: {at: [354, 150], short: 'Schud hem, en het sneeuwt binnen.'},
  sterrenlamp: {zone: 'hang', at: [56, -322], lamp: true, short: 'Zet sterren op de muur in het donker.'},
  cadeauberg: {at: [338, 160], gift: {surprise: true}, short: 'Elke dag mag je een pakje openmaken.'},
  arrenslee: {at: [96, 172], drives: true, short: 'Maakt een ritje en strooit sterren.'},
  oliebollenkraam: {at: [92, 44], lamp: true, gift: {food: 30}, short: 'Elke dag een warme oliebol.'},
  dansvloer: {zone: 'mat', at: [200, 104], lamp: true, short: 'Zet de lichtjes aan en hij danst.'},
  'staande-klok': {at: [44, 30], short: 'Loopt gelijk en telt af naar het nieuwe jaar.'},
  slingers: {zone: 'wall', at: [200, -324], short: 'Geef ze een zwiep.'},
  vuurwerkraam: {zone: 'wall', at: [70, -190], lamp: true, short: 'Buiten is het altijd oudejaarsavond.'},
  kaarsentafel: {at: [334, 104], lamp: true, short: 'Geeft zacht kaarslicht in het donker.'},
  roltoeter: {at: [300, 160], short: 'Toetert zo hard als hij kan.'},
  ballonnen: {at: [362, 90], short: 'Laat ze dansen in de lucht.'},
  confettikanon: {at: [60, 160], short: 'Boem! Overal confetti.'},
  dobbelstenen: {at: [330, 150], short: 'Gooi ze en kijk wat je krijgt.'},
  krijtkleed: {zone: 'mat', at: [200, 100], short: 'Hij past er precies in.'},
  'zingende-makreel': {zone: 'wall', at: [204, -226], short: 'Zingt, of je het wilt of niet.'},
  'geheime-gang': {at: [308, 26], short: 'Trek aan het juiste boek.'},
  'meekijkend-portret': {zone: 'wall', at: [318, -190], short: 'Zijn ogen volgen je. Echt.'},
  'verdachte-thee': {at: [330, 110], gift: {item: 'juice'}, short: 'Elke dag een kopje. Ruikt naar amandelen.'},
  'kristallen-bol': {at: [332, 152], lamp: true, short: 'Voorspelt van alles. Klopt nooit.'},
  harnas: {at: [58, 56], short: 'Er zit niemand in. Denk je.'},
  pokertafel: {at: [200, 70], short: 'Zijn gezicht verraadt niks.'},
  neonbord: {zone: 'wall', at: [82, -206], lamp: true, short: 'Zijn huis is altijd open.'},
  'fluwelen-gordijn': {zone: 'wall', at: [200, -196], short: 'Trek eraan en de show begint.'},
  roulettewiel: {at: [66, 128], short: 'Draai maar. Je kunt niks verliezen.'},
  cocktailbar: {at: [96, 44], lamp: true, gift: {item: 'juice'}, short: 'Elke dag één sapje van het huis.'},
  kroonluchter: {zone: 'hang', at: [200, -318], lamp: true, short: 'Geeft gouden licht in het donker.'},
  gokkast: {at: [346, 60], lamp: true, short: 'Trek aan de hendel. Gratis!'},
  doemsdagklok: {zone: 'wall', at: [348, -306], lamp: true, short: 'Loopt echt gelijk.'},
  noodvoorraad: {at: [346, 104], gift: {item: 'juice'}, short: 'Elke dag zit er een pakje appelsap in.'},
  portaalspiegel: {at: [348, 40], lamp: true, short: 'Stap erin en kijk waar je uitkomt.'},
  pompoenkussen: {zone: 'bed', at: [306, 16], soft: 1, short: 'Slaapt zachter, dus sneller uitgerust.'},
  paddenstoellamp: {at: [40, 90], lamp: true, short: 'Geeft warm licht in het donker.'},
  kastanjemand: {at: [350, 164], gift: {food: 30}, short: 'Elke dag een gratis hapje.'},
  eikenbladkleed: {zone: 'mat', at: [200, 166], bath: 8, short: 'Droogt goed af, dus extra schoon.'},
  maankussen: {zone: 'bed', at: [100, 16], soft: 1, short: 'Slaapt zachter, dus sneller uitgerust.'},
  melkweglamp: {at: [364, 112], lamp: true, short: 'Zet de melkweg op de muur in het donker.'},
  nachttelescoop: {at: [54, 40], short: 'Zoekt een vallende ster.'},
  sterrenbadmat: {zone: 'mat', at: [200, 166], bath: 8, short: 'Droogt goed af, dus extra schoon.'}
};
// What flies around when you stroke a capybara that wears this.
export const sparkles = {
  crown: ['star', '#ffd34f'], orange: ['leaf', '#8cc152'], 'flower-wreath': ['petal', '#f7a8c0'], eikelhoed: ['leaf', '#d98a45'], oogstkroon: ['leaf', '#eebb4a'], noorderlichtkroon: ['star', '#7fe3d4'],
  sterrendiadeem: ['star', '#ffd34f'], 'bril-2027': ['confetti', ''], 'gouden-strik': ['star', '#ffe39b'],
  speurderspet: ['paw', '#b58452'], nepsnor: ['note', '#7a4a30'], regenjas: ['drop', '#9fd8f2'],
  croupierspet: ['spade', '#13754f'], pokerbril: ['heart', '#d8303a'], 'gouden-ketting': ['chip', '#f7c544'],
  'ijzeren-kroon': ['spark', '#8dff7a'], kerstmuts: ['flake', '#ffffff'], rendiergewei: ['note', '#ffd05a'], strohoed: ['petal', '#fff6e0'], feesthoed: ['confetti', ''], koksmuts: ['heart', '#ff9a7a'], tovenaarshoed: ['star', '#b79bff'],
  bow: ['heart', '#c0a2ee'], esdoornstrik: ['leaf', '#e0632f'], sterrenhaarspeld: ['star', '#ff9ec4'], 'star-glasses': ['star', '#c9a2ee'], planeetbril: ['star', '#8fb7f0'], 'ronde-bril': ['heart', '#f0a35c'], zonnebril: ['note', '#4f6fae'], hartjesbril: ['heart', '#ff5f86'],
  'warme-sjaal': ['flake', '#ffffff'], smaragdcape: ['spark', '#4fe08a'], vlinderdas: ['heart', '#e8434f'], bloemenslinger: ['petal', '#c9a2ee'], poncho: ['confetti', '']
};

// Battlepass prizes carry their week in the id; the drawings only know the thing itself.
export const plainId = id => id.replace(/^pass-\d{4}-\d{2}-\d{2}-/, '');
export const factsOf = item => facts[plainId(item.id ?? item)] || {};
export const isClothes = item => item.type === 'Accessoire';
export const isThing = item => item.type === 'Meubel' || item.type === 'Speelgoed';
export const slotOf = item => outfits[plainId(item.id)]?.slot || 'clip';
export const zoneOf = item => factsOf(item).zone || 'floor';
export const isBall = item => isThing(item) && zoneOf(item) === 'ball';
export const drawn = item => Boolean(isClothes(item) ? outfits[plainId(item.id)] : things[plainId(item.id)]);
export const whatItDoes = item => isClothes(item) || item.effect ? '' : factsOf(item).short || 'Staat gezellig in huis.';

// ---------- Hearts and levels ----------
// How special something is, from 1 to 5: by its price, or by the level of the Battlepass it came from.
function worth(item) {
  if (item.free || item.effect) return 0;
  if (item.wheel) return 4;
  if (item.cost) return item.cost < 50 ? 1 : item.cost < 120 ? 2 : 3;
  const stage = item.stage || 16;
  return stage <= 10 ? 2 : stage <= 20 ? 3 : stage <= 30 ? 4 : 5;
}
// Extra hearts, in percent: clothes while they are worn, things while they stand somewhere in the house.
export const extraOf = item => worth(item) * (isClothes(item) ? 2 : 1);
export const mostExtra = 100;
export function extraHearts(pet, owned) {
  const worn = new Set(Object.values(pet.outfit || {}));
  return Math.min(mostExtra, owned.reduce((sum, item) => sum + (worn.has(item.id) || pet.home?.placed?.[item.id] ? extraOf(item) : 0), 0));
}
export const heartsFor = level => 20 * (level - 1) + 15 * (level - 1) * (level - 2) / 2;
export function levelOf(hearts) {
  let level = 1;
  while (hearts >= heartsFor(level + 1)) level++;
  return level;
}
export const levelCoins = level => 10 + 5 * level;
// Wallpapers, floors, fur and patterns that come with a level.
export function rewardsAt(level) {
  const list = (kind, all) => Object.entries(all).filter(([, thing]) => thing.level === level).map(([id, {label}]) => ({kind, id, label}));
  return [...list('wall', wallpapers), ...list('floor', floors), ...list('coat', coats), ...list('pattern', patterns)];
}
export function nextReward(level) {
  for (let next = level + 1; next <= level + 12; next++) if (rewardsAt(next).length) return {level: next, ...rewardsAt(next)[0]};
  return null;
}
// Pays every level that was reached since the last time. Returns one line per level.
export function levelUp(pet) {
  const steps = [];
  while (pet.level < levelOf(pet.hearts)) {
    pet.level++;
    const coins = levelCoins(pet.level);
    pet.earned = (pet.earned || 0) + coins;
    steps.push({level: pet.level, coins, rewards: rewardsAt(pet.level)});
  }
  return steps;
}
export const papers = {wall: wallpapers, floor: floors};
export const hasPaper = (kind, id, pet) => {
  const paper = papers[kind][id];
  return Boolean(paper) && (paper.level ? pet.level >= paper.level : !paper.price || Boolean(pet.home?.papers?.includes(kind + ':' + id)));
};
export const hasLook = (all, id, pet) => Boolean(all[id]) && !(all[id].level > (pet?.level || 1));

// ---------- Looking after it ----------
export const feedAmount = item => item.gain;
export const strokeAmount = 3;
export const trickAmount = 4;
const placed = (pet, key) => Object.keys(pet.home?.placed || {}).reduce((sum, id) => sum + (factsOf(id)[key] || 0), 0);
export const throwAmount = pet => 9 + (factsOf(pet.home?.toy || 'wol').fun || 0);
export const washAmount = (pet, item) => item.gain + Math.min(24, placed(pet, 'bath'));
// Fills a need and counts the hearts for it: one for every four points, and the extra hearts on top.
export function fill(pet, need, amount, extra = 0) {
  const before = pet.needs[need], after = Math.min(100, before + amount), filled = after - before;
  pet.needs[need] = after;
  const hearts = filled < .5 ? 0 : Math.max(1, Math.round(filled / 4 * (1 + extra / 100)));
  pet.hearts = (pet.hearts || 0) + hearts;
  return {filled, hearts};
}

// Sleep: a nap until it is rested, or in the evening until the next morning. Nothing else goes down in the meantime.
const hour = 3600000, perHour = 30;
export const isAsleep = (pet, now = Date.now()) => now < (pet?.sleepUntil || 0);
export const isBedtime = date => date.getHours() >= 20 || date.getHours() < 5;
const restPerHour = pet => perHour * (1 + .3 * Math.min(3, placed(pet, 'soft')));
export function fallAsleep(pet, now = Date.now()) {
  const date = new Date(now);
  pet.sleptFrom = pet.needs.sleep;
  delete pet.home?.dark?.bedroom;
  if (isBedtime(date)) {
    const morning = new Date(now);
    if (date.getHours() >= 20) morning.setDate(morning.getDate() + 1);
    morning.setHours(7, 0, 0, 0);
    pet.sleepUntil = morning.getTime();
  } else pet.sleepUntil = now + Math.max(.2, (100 - pet.needs.sleep) / restPerHour(pet)) * hour;
}
export function settlePet(pet, now = Date.now()) {
  now = Math.max(now, pet.updated);
  const asleep = Math.max(0, Math.min(now, pet.sleepUntil || 0) - pet.updated), awake = (now - pet.updated - asleep) / hour;
  const next = {...pet, updated: now, needs: {...pet.needs}};
  if (asleep) next.needs.sleep = Math.min(100, next.needs.sleep + asleep / hour * restPerHour(pet));
  for (const [key, {rate}] of Object.entries(needs)) next.needs[key] = Math.max(15, next.needs[key] - awake * rate);
  return next;
}
// Waking up, by itself or because you did it. The hearts are for the rest it had.
export function wakeUp(pet, extra = 0) {
  if (!pet.sleepUntil) return null;
  const rest = Math.max(0, pet.needs.sleep - (pet.sleptFrom ?? pet.needs.sleep)), hearts = rest < 4 ? 0 : Math.round(rest / 4 * (1 + extra / 100));
  pet.sleepUntil = 0;
  delete pet.sleptFrom;
  pet.hearts += hearts;
  return {rest, hearts};
}
export const lowestNeed = pet => Object.keys(needs).reduce((low, key) => pet.needs[key] < pet.needs[low] ? key : low);
export function moodOf(pet, hours) {
  const low = pet.needs[lowestNeed(pet)];
  return pet.needs.sleep < 28 || hours >= 22 || hours < 5 ? 'moe' : low < 28 ? 'sip' : pet.needs.joy >= 70 && low >= 40 ? 'blij' : 'gewoon';
}
// For the challenges of the Battlepass: stroking and playing count once in five minutes, the rest every time.
export function countsAsCare(pet, kind, now = Date.now()) {
  if (kind === 'food' || kind === 'wash') return true;
  const last = (pet.lastCare ||= {})[kind] || 0;
  if (now < last + 5 * 60000) return false;
  pet.lastCare[kind] = now;
  return true;
}
// The present it has for you every day.
export const dailyPresent = level => 5 + 2 * level;

// ---------- Mandarins: the game in the living room ----------
export const mandarins = {pile: 8, perPile: 2, most: 24};
export const mandarinCoins = (piles, already) => Math.max(0, Math.min(mandarins.most - already, piles * mandarins.perPile));

// ---------- Where everything stands ----------
// Measures as in capy-rooms.mjs: 400 wide, y = 0 where the wall meets the floor. Other good places, for a full room:
const spots = {
  floor: [[52, 62], [350, 70], [48, 162], [352, 162], [104, 24], [296, 24], [120, 168], [284, 168]], wall: [[62, -330], [344, -306], [200, -392], [130, -340]], hang: [[322, -312], [74, -312], [128, -318], [280, -330]],
  mat: [[200, 166], [92, 160], [308, 160]], bed: [[96, 16], [306, 16], [128, 12], [274, 12]], tub: [[126, 16], [292, 14]]
};
const limits = {floor: [8, 172], wall: [-400, -60], hang: [-380, -130], mat: [40, 172], bed: [8, 18], tub: [10, 18]};
const boxOf = item => things[plainId(item.id)]?.box || [-30, -58, 60, 62];
// The nearest place where it still stands (almost) completely in the room.
export function inside(item, x, y) {
  const zone = zoneOf(item), [top, bottom] = limits[zone] || limits.floor, [left, , width] = boxOf(item), edge = zone === 'mat' ? 40 : zone === 'tub' ? -78 : zone === 'bed' ? -26 : 4 + width * .12;
  return [Math.round(Math.max(-left - edge, Math.min(400 - left - width + edge, x))), Math.round(Math.max(top, Math.min(bottom, y)))];
}
// Pillows only lie on the bed and the duck only swims in the tub.
export const fixedRoom = zone => zone === 'bed' ? 'bedroom' : zone === 'tub' ? 'bath' : null;
// What hangs from the ceiling also gets in the way of what is on the wall.
const high = ['wall', 'hang'], near = (one, other) => one === other || high.includes(one) && high.includes(other);
export function findSpot(item, room, home) {
  const zone = zoneOf(item), fact = factsOf(item), own = item.room === room || !item.room;
  const taken = Object.entries(home.placed).filter(([id, spot]) => id !== item.id && spot.room === room && near(zoneOf({id}), zone)).map(([id, spot]) => ({...spot, wide: boxOf({id})[2]}));
  const wide = boxOf(item)[2], free = ([x, y]) => taken.every(spot => Math.abs(spot.x - x) > (wide + spot.wide) * .33 || Math.abs(spot.y - y) > 44);
  const options = [...(own && fact.at ? [fact.at] : []), ...(spots[zone] || spots.floor)].map(([x, y]) => inside(item, x, y));
  const best = options.find(free);
  return {spot: {room, x: (best || options[0])[0], y: (best || options[0])[1]}, free: Boolean(best)};
}
export function putDown(home, item, room) {
  const target = fixedRoom(zoneOf(item)) || room || item.room || 'living';
  home.placed[item.id] = findSpot(item, target, home).spot;
  return target;
}

// A new capybara.
export const newPet = (now = Date.now()) => ({name: '', color: 'honey', pattern: 'plain', room: 'living', needs: {joy: 70, food: 60, clean: 80, sleep: 85}, hearts: 0, level: 1, stock: {berry: 3, soap: 1}, spent: 0, earned: 0, updated: now, sleepUntil: 0});

// Makes every save complete, also those of the old house (with thirst, one accessory and no levels). New things that
// still find a free place are put down at once; the rest waits in the box. Returns what is new since the last time.
export function moveIn(pet, owned) {
  const first = !pet.home, home = pet.home ||= {};
  home.placed ||= {}; home.known ||= []; home.papers ||= []; home.off ||= {}; home.today ||= {}; home.toy ||= 'wol';
  home.wall = {living: 'streep', kitchen: 'salie', bath: 'tegel', bedroom: 'sterren', ...home.wall};
  home.floor = {living: 'eiken', kitchen: 'dambord', bath: 'zeegroen', bedroom: 'lavendel', ...home.floor};
  if ('water' in pet.needs) {
    pet.needs.food = (pet.needs.food + pet.needs.water) / 2;
    delete pet.needs.water;
  }
  pet.needs.sleep ??= 80;
  pet.earned ||= 0;
  if (!pet.outfit) {
    pet.outfit = {};
    const worn = owned.find(item => item.id === pet.accessory && isClothes(item));
    if (worn) pet.outfit[slotOf(worn)] = worn.id;
    delete pet.accessory;
  }
  // Whoever already had a house full of things does not start at the bottom.
  if (pet.hearts === undefined) {
    pet.hearts = Math.min(heartsFor(5), owned.reduce((sum, item) => sum + worth(item) * 4, 0));
    pet.level = levelOf(pet.hearts);
  }
  pet.level ||= levelOf(pet.hearts);
  const fresh = [], has = new Set(owned.map(item => item.id));
  for (const item of owned) {
    if (home.known.includes(item.id) || item.effect || item.free) continue;
    home.known.push(item.id);
    fresh.push(item.id);
    if (!isThing(item)) continue;
    if (isBall(item)) { home.toy = item.id; continue; }
    const {spot, free} = findSpot(item, fixedRoom(zoneOf(item)) || item.room || 'living', home);
    if (free) home.placed[item.id] = spot;
  }
  // Nothing stays behind that is no longer yours.
  for (const id of Object.keys(home.placed)) if (!has.has(id)) delete home.placed[id];
  for (const slot of Object.keys(slots)) if (pet.outfit[slot] && !has.has(pet.outfit[slot])) delete pet.outfit[slot];
  if (home.toy !== 'wol' && !has.has(home.toy)) home.toy = 'wol';
  if (!hasLook(coats, pet.color, pet)) pet.color = 'honey';
  if (!hasLook(patterns, pet.pattern, pet)) pet.pattern = 'plain';
  return first ? [] : fresh;
}
// What you did today with your things; empty again the next day.
export function todayOf(home, day) {
  if (home.today.day !== day) home.today = {day, used: {}, present: false, coins: 0};
  return home.today;
}
export const surprises = [{item: 'berry'}, {item: 'melon'}, {item: 'juice'}, {item: 'soap'}, {item: 'bubbles'}, {coins: 10}];

// ---------- Day and night outside, by the clock and the month ----------
export function lightAt(date = new Date()) {
  const start = Date.UTC(date.getFullYear(), 0, 0), day = Math.floor((Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) - start) / 86400000);
  const turn = Math.cos(2 * Math.PI * (day + 10) / 365), hour = date.getHours() + date.getMinutes() / 60;
  const rise = 7.05 + 1.75 * turn, set = 19.3 - 2.8 * turn;
  return hour < rise - .7 || hour > set + .8 ? 'night' : hour < rise + 1 ? 'morning' : hour > set - 1 ? 'evening' : 'day';
}
export const isWinter = date => [11, 0, 1].includes(date.getMonth());
