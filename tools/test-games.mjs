// Checks the rules of the three side games: Blokkendoos, Kattenbus and Tuinrenner.
// Runs in Node (CI) and in the browser (import it; the default export is the list of failures).
import * as B from '../spellen/blokken/rules.mjs';
import * as K from '../spellen/bus/rules.mjs';
import * as T from '../spellen/renner/rules.mjs';
import {rand} from '../spellen/kit.mjs';

const failures = [];
const check = (ok, message) => { if (!ok) failures.push(message); };

// ---------- 1. Blokkendoos ----------
{
  const game = B.newGame(42);
  check(game.hand.length === 3 && game.hand.every(p => p && B.SHAPES[p.shape]), 'blokken: een nieuw spel heeft geen drie blokken.');
  // A full row disappears and gives points.
  const g = B.newGame(1);
  for (let c = 0; c < 7; c++) g.board[c] = 1;
  g.board[20] = 3; // one block stays, so this is not the "box empty" bonus
  const one = B.SHAPES.findIndex(cells => cells.length === 1);
  g.hand[0] = {shape: one, color: 2};
  const result = B.place(g, 0, 0, 7);
  check(result.ok && result.lines === 1 && g.board.slice(0, 8).every(c => c === 0), 'blokken: een volle rij verdwijnt niet.');
  check(result.points === 1 + 10, 'blokken: een rij geeft niet 1 + 10 punten (' + result.points + ').');
  check(!B.place(g, 1, -1, 0).ok, 'blokken: een blok buiten de doos wordt toch geplaatst.');
  // Emptying the whole box gives 300 extra.
  const e = B.newGame(2);
  for (let c = 0; c < 7; c++) e.board[c] = 1;
  e.hand[0] = {shape: one, color: 0};
  const empty = B.place(e, 0, 0, 7);
  check(empty.empty && empty.points === 311, 'blokken: een lege doos geeft geen 300 extra.');
  // Bad saves start a new game instead of breaking.
  for (const bad of [null, {v: 1}, {v: 1, board: Array(64).fill(99), hand: [null, null, null]}, {v: 1, board: Array(64).fill(0), hand: [{shape: 999, color: 0}, null, null]}]) {
    const loaded = B.load(bad);
    check(loaded.board.length === 64 && loaded.hand.length === 3 && loaded.hand.some(Boolean), 'blokken: kapotte opslag geeft geen nieuw spel.');
  }
  // Many games, playing the first move that fits: nothing ever goes out of bounds and the score only rises.
  for (let seed = 0; seed < 150; seed++) {
    const play = B.newGame(seed);
    let last = 0, moves = 0;
    while (!play.over && moves < 400) {
      let moved = false;
      for (let slot = 0; slot < 3 && !moved; slot++) {
        const piece = play.hand[slot];
        if (!piece) continue;
        for (let i = 0; i < 64 && !moved; i++) if (B.fits(play.board, piece.shape, Math.floor(i / 8), i % 8)) moved = B.place(play, slot, Math.floor(i / 8), i % 8).ok;
      }
      if (!moved) break;
      moves++;
      check(play.score >= last, 'blokken: de score ging omlaag.');
      last = play.score;
      check(play.board.every(c => Number.isInteger(c) && c >= 0 && c <= B.COLORS.length), 'blokken: een vakje heeft een vreemde waarde.');
      check(play.hand.some(Boolean), 'blokken: na een zet is het bakje leeg.');
    }
    check(play.over || moves === 400, 'blokken: het spel stopt zonder game over (seed ' + seed + ').');
    const copy = B.load(JSON.parse(JSON.stringify(play)));
    check(JSON.stringify(copy) === JSON.stringify(play), 'blokken: opslaan en laden verandert het spel (seed ' + seed + ').');
  }
}

// ---------- 2. Kattenbus ----------
for (let level = 1; level <= 80; level++) {
  const game = K.makeLevel(level);
  const where = ' (level ' + level + ')';
  const seen = new Set();
  for (const bus of game.buses) {
    for (const [x, y] of K.cellsOf(bus)) {
      check(x >= 0 && y >= 0 && x < game.w && y < game.h, 'bus: een bus staat buiten het terrein' + where + '.');
      check(!seen.has(x + ',' + y), 'bus: twee bussen staan op hetzelfde vak' + where + '.');
      seen.add(x + ',' + y);
    }
    check(bus.cap === K.CAP[bus.len], 'bus: een bus heeft een verkeerd aantal plaatsen' + where + '.');
  }
  // Exactly enough seats for every colour.
  const seats = {}, cats = {};
  for (const bus of game.buses) seats[bus.color] = (seats[bus.color] || 0) + bus.cap;
  for (const color of game.queue) cats[color] = (cats[color] || 0) + 1;
  check(JSON.stringify(Object.entries(seats).sort()) === JSON.stringify(Object.entries(cats).sort()), 'bus: stoelen en katten per kleur kloppen niet' + where + '.');
  check(game.buses.some(bus => K.blocker(game, bus) !== null), 'bus: geen enkele bus staat klem, te makkelijk' + where + '.');
  check(game.buses.some(bus => K.blocker(game, bus) === null), 'bus: alle bussen staan klem, het level begint vast' + where + '.');
  check(JSON.stringify(K.makeLevel(level)) === JSON.stringify(game), 'bus: hetzelfde level komt er twee keer anders uit' + where + '.');
  // It can be won: take buses in reverse order of building, and let cats get on after each tap.
  const play = JSON.parse(JSON.stringify(game));
  for (const bus of [...play.buses].sort((a, b) => b.id - a.id)) {
    while (K.board(play));
    const result = K.tap(play, bus.id);
    check(result.ok, 'bus: de bus die volgens de bouwvolgorde vrij moet zijn, kan niet weg' + where + (result.blocked !== undefined ? ' (klem)' : ' (haltes vol)') + '.');
    if (!result.ok) break;
    check(!K.lost(play), 'bus: de winnende volgorde loopt vast' + where + '.');
  }
  while (K.board(play));
  check(K.won(play) && play.buses.length === 0 && play.slots.every(s => s === null), 'bus: level is niet te winnen' + where + '.');
}
{
  // Losing is noticed: fill all stops with buses that do not match the front cat.
  const game = K.makeLevel(12);
  const front = game.queue[0];
  game.slots = Array(K.SLOTS).fill(null).map(() => ({bus: {color: (front + 1) % 6, cap: 4, len: 2}, filled: 0}));
  check(K.lost(game), 'bus: volle haltes zonder passende kleur tellen niet als verloren.');
}

// ---------- 3. Tuinrenner ----------
{
  const rnd = rand(7);
  for (let i = 0; i < 20000; i++) {
    const hard = (i % 100) / 99;
    const row = T.makeRow(rnd, hard);
    check(T.passable(row), 'renner: een rij kan nergens door.');
    check(row.obstacles.length >= 1 && row.obstacles.length <= 3, 'renner: een rij heeft een vreemd aantal dingen.');
    check(new Set(row.obstacles.map(o => o.lane)).size === row.obstacles.length, 'renner: twee dingen staan in dezelfde baan.');
    for (const f of row.fish) check(T.LANES.includes(f.lane) && f.y >= 0, 'renner: een visje hangt op een rare plek.');
    const speed = T.speedAt(i / 50);
    check(T.gapAt(speed, hard, rnd) >= speed * 0.6, 'renner: twee rijen staan te dicht op elkaar.');
  }
  // What crosses the path is alone in its row, never leaves the path, and comes only after the warm-up.
  let crossing = 0;
  for (let i = 0; i < 4000; i++) {
    const row = T.makeRow(rnd, 1), one = row.obstacles.find(o => o.cross !== undefined);
    if (one) { crossing++; check(row.obstacles.length === 1 && ['eend', 'gans'].includes(one.kind), 'renner: iets dat oversteekt is niet alleen.'); }
    check(T.makeRow(rnd, 0.2).obstacles.every(o => o.cross === undefined), 'renner: er steekt al iets over aan het begin.');
  }
  check(crossing > 400 && crossing < 1100, 'renner: er steekt te vaak of te weinig iets over (' + crossing + ' van 4000).');
  for (let t = 0; t < 30; t += 0.05) { const at = T.crossAt(t, 0.7); check(Math.abs(at) <= 1 && Math.abs(T.crossAt(t + 0.05, 0.7) - at) < 0.05, 'renner: wat oversteekt springt.'); }
  check(T.hits('eend', 0, false) && !T.hits('eend', 0.8, false) && T.hits('gans', 0, false) && !T.hits('gans', 0, true), 'renner: over eendjes springen of onder een gans bukken werkt niet.');
  check(T.hits('heg', 0, false) && !T.hits('heg', 0.8, false), 'renner: over een heg springen werkt niet.');
  check(T.hits('lijn', 0, false) && !T.hits('lijn', 0, true), 'renner: onder een waslijn bukken werkt niet.');
  check(T.hits('kar', 1, false) && T.hits('kar', 0, true), 'renner: door een kar heen kan, dat mag niet.');
  // A jump is high and long enough for a hedge at top speed: in the air at least 0.6 s.
  const air = 2 * T.JUMP / T.GRAVITY, peak = T.JUMP * T.JUMP / (2 * T.GRAVITY);
  check(air >= 0.6 && peak > T.KINDS.heg.height + 0.3, 'renner: een sprong is te kort of te laag.');
  check(T.speedAt(0) > 0 && T.speedAt(10000) <= T.TOP_SPEED && T.TOP_SPEED <= 36, 'renner: de snelheid loopt uit de hand.');
  // Fair at top speed: a lane switch over two lanes (13 m/s sideways) fits in the smallest gap.
  check(2 * T.LANE_W / 13 < 0.62 * 0.6, 'renner: bij topsnelheid kun je niet op tijd van baan wisselen.');
  // Harder than before: after a minute most rows block two or three lanes.
  const hrnd = rand(5);
  let busy = 0;
  for (let i = 0; i < 2000; i++) if (T.makeRow(hrnd, 1).obstacles.length >= 2) busy++;
  check(busy > 1400, 'renner: het spel wordt niet moeilijk genoeg (' + busy + ' van 2000 drukke rijen).');
  // Stretches: every kind comes by in one lap, they follow on without gaps, and the start is plain garden.
  check(T.zoneAt(0).kind === 'tuin' && T.zoneAt(T.ZONE_START - 1).kind === 'tuin', 'renner: de start is geen gewone tuin.');
  const kindsSeen = new Set();
  for (let m = T.ZONE_START; m < T.ZONE_START + 3000; m += 0.5) {
    const zone = T.zoneAt(m);
    kindsSeen.add(zone.kind);
    check(zone.from <= m && m < zone.to && zone.to - zone.from >= 40, 'renner: een stuk pad klopt niet bij ' + m + ' m.');
    check(T.zoneAt(zone.to).from === zone.to, 'renner: tussen twee stukken pad zit een gat.');
  }
  check(['tuin', 'tunnel', 'brug', 'kas'].every(kind => kindsSeen.has(kind)), 'renner: niet elk stuk pad komt voor.');
  // Rolling carts: only carts roll, never in the first stretch, and later on often enough.
  let carts = 0, rolling = 0;
  for (let i = 0; i < 3000; i++) {
    for (const o of T.makeRow(hrnd, 1).obstacles) { if (o.kind === 'kar') carts++; if (o.rolling) { rolling++; check(o.kind === 'kar', 'renner: iets anders dan een kar rijdt.'); } }
    check(T.makeRow(hrnd, 0.2).obstacles.every(o => !o.rolling), 'renner: een kar rijdt al aan het begin.');
  }
  check(rolling > carts * 0.3 && rolling < carts * 0.6, 'renner: rijdende karren komen te vaak of te weinig (' + rolling + ' van ' + carts + ').');
  // A rolling cart reaches the cat exactly where a parked one would stand.
  for (const [ahead, speed] of [[90, 18], [60, 34], [30, 25]]) {
    let cart = T.rollFrom(ahead, speed), cat = 0;
    while (cat + 1e-9 < cart) { cat += speed * 0.001; cart -= T.DRIVE * 0.001; }
    check(Math.abs(cat - ahead) < 0.1, 'renner: een rijdende kar komt op de verkeerde plek aan.');
  }
  // Power-ups: only with powers on, always in a free lane, and every kind turns up.
  const prnd = rand(11), kinds = new Set();
  let powers = 0;
  for (let i = 0; i < 4000; i++) {
    const row = T.makeRow(prnd, (i % 100) / 100, true);
    if (!row.power) continue;
    powers++;
    kinds.add(row.power.kind);
    check(!row.obstacles.some(o => o.lane === row.power.lane), 'renner: een power-up staat in een baan met een obstakel.');
    check(T.POWERS[row.power.kind] && T.POWERS[row.power.kind].seconds > 0, 'renner: onbekende power-up.');
  }
  check(powers > 150 && powers < 600, 'renner: power-ups komen te vaak of te weinig (' + powers + ' op 4000 rijen).');
  check(kinds.size === T.POWER_KINDS.length, 'renner: niet elke power-up komt voor.');
  const norand = rand(11);
  check([...Array(500)].every(() => !T.makeRow(norand, 0.5).power), 'renner: power-up zonder dat het aan staat.');
  // The sky: day at the start, a sunset, a real night, and day again after a full round.
  check(T.skyAt(0).night === 0 && T.skyAt(0).gold === 0, 'renner: de lucht begint niet overdag.');
  check(T.skyAt(470).gold === 1, 'renner: er komt geen zonsondergang.');
  check(T.skyAt(900).night === 1, 'renner: het wordt geen nacht.');
  check(T.skyAt(T.CYCLE).night === 0, 'renner: na een rondje wordt het geen dag meer.');
  for (let m = 0; m < T.CYCLE * 2; m += 7) {
    const sky = T.skyAt(m);
    check(sky.night >= 0 && sky.night <= 1 && sky.gold >= 0 && sky.gold <= 1, 'renner: de lucht gaat buiten 0 tot 1.');
  }
}

if (typeof process !== 'undefined' && process.argv?.[1]?.endsWith('test-games.mjs')) {
  if (failures.length) { console.error(failures.join('\n')); process.exit(1); }
  console.log('Blokkendoos, Kattenbus en Tuinrenner: alle controles geslaagd.');
}
export default failures;
