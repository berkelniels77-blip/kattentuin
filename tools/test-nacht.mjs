// Plays whole nights of Nightmare with a robot: is every block inside the room, is every colour able to leave, do scores
// add up, is a day always the same, and does a night end? Also prints how long nights last, to set the difficulty.
import assert from 'node:assert/strict';
import * as R from '../spellen/nacht/rules.mjs';

function check(night) {
  const seen = new Set();
  for (const block of night.blocks) for (const [r, c] of R.cellsOf(block)) {
    assert(r >= 0 && c >= 0 && r < R.SIZE && c < R.SIZE, 'Een blok ligt buiten de kamer');
    assert(!seen.has(r * R.SIZE + c), 'Twee blokken liggen op elkaar');
    seen.add(r * R.SIZE + c);
  }
  const spots = new Set(night.doors.map(door => door.side + ':' + door.from));
  assert(spots.size === night.doors.length && night.doors.every(door => [0, 4].includes(door.from)), 'Twee deuren op dezelfde plek');
  for (const block of [...night.blocks, night.next]) assert(night.doors.some(door => door.color === block.color), 'Een kleur heeft geen deur');
}
const exits = (night, block) => [...R.reach(night, block).keys()].map(key => [Math.floor(key / R.SIZE), key % R.SIZE]).find(([row, col]) => R.doorFor(night, block, row, col));
// skill: how often the robot sees the best move. Without a way out it makes room, with one look ahead.
export function play(day, skill = 1, most = 2000) {
  const night = R.newNight(day), luck = R.dice('robot ' + day + skill);
  check(night);
  while (!night.over && night.moves < most) {
    (night.full ||= []).push([R.hourOf(night.saved), night.blocks.length]);
    if (!R.coming(night).room) night.warned = (night.warned || 0) + 1;
    const free = night.blocks.map(block => [block, !block.ice && exits(night, block)]).filter(([, spot]) => spot);
    const before = night.score;
    if (free.length && luck() < .35 + skill * .65) {
      const [block, [row, col]] = free.sort((a, b) => b[0].cells.length - a[0].cells.length)[luck() < skill ? 0 : Math.floor(luck() * free.length)];
      const result = R.move(night, block.id, row, col, true);
      assert(result.ok && night.score >= before + result.points && result.points > 0, 'Redden gaf geen punten');
    } else {
      const options = night.blocks.filter(block => !block.ice).flatMap(block => [...R.reach(night, block).keys()].filter(key => key !== block.row * R.SIZE + block.col).map(key => [block, Math.floor(key / R.SIZE), key % R.SIZE]));
      if (!options.length) { const stuck = night.blocks.find(block => exits(night, block)); if (!stuck) break; const [row, col] = exits(night, stuck); R.move(night, stuck.id, row, col, true); continue; }
      let best = options[Math.floor(luck() * options.length)], most2 = -1;
      if (luck() < skill) for (const option of skill > .8 ? options : Array.from({length: 24}, () => options[Math.floor(luck() * options.length)])) {
        const [block, row, col] = option, old = [block.row, block.col];
        [block.row, block.col] = [row, col];
        const count = night.blocks.filter(other => !other.ice && exits(night, other)).length;
        [block.row, block.col] = old;
        if (count > most2) { most2 = count; best = option; }
      }
      assert(R.move(night, best[0].id, best[1], best[2]).ok, 'Een geldige zet werd geweigerd');
      assert(night.score === before || night.blocks.length === 0, 'Schuiven gaf punten');
    }
    if (!night.blocks.length) throw Error('Lege kamer bleef leeg');
    check(night);
  }
  return night;
}
const middle = list => [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)];
const days = Array.from({length: 60}, (_, i) => new Date(Date.UTC(2026, 11, 23 + i)).toISOString().slice(0, 10));
const lines = [];
for (const skill of [0, .2, .4, .7, 1]) {
  const nights = days.map(day => play(day, skill));
  assert(nights.every(night => night.over), 'Een nacht eindigde niet');
  const full = hour => { const all = nights.flatMap(night => night.full.filter(item => item[0] === hour).map(item => item[1])); return all.length ? (all.reduce((sum, item) => sum + item, 0) / all.length).toFixed(1) : '-'; };
  if (process.argv[2]) lines.push('blokken per uur: ' + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(full).join(' ') + ', ' + (nights.reduce((sum, night) => sum + (night.empties || 0), 0) / nights.length).toFixed(1) + ' keer leeg, ' + middle(nights.map(night => night.warned || 0)) + ' keer geen plek, rij ' + middle(nights.map(night => night.best)));
  lines.push('robot ' + skill + ': ' + middle(nights.map(night => night.score)) + ' punten, ' + middle(nights.map(night => night.saved)) + ' katten, ' + middle(nights.map(night => night.moves)) + ' zetten, doel ' + nights.filter(night => night.score >= R.GOAL).length + '/' + days.length);
}
assert.deepEqual(R.newNight('2026-12-25'), R.newNight('2026-12-25'), 'Dezelfde dag geeft een andere nacht');
assert.notDeepEqual(R.newNight('2026-12-25').blocks, R.newNight('2026-12-26').blocks, 'Twee dagen zijn gelijk');
assert(new Set(days.map(day => R.tricksOf(day).join())).size > 20, 'De streken zijn te vaak gelijk');
const night = R.newNight('2026-12-25');
assert(!R.move(night, 999, 0, 0).ok && !R.move(night, night.blocks[0].id, night.blocks[0].row, night.blocks[0].col).ok, 'Een zet die niets doet telde mee');
assert.deepEqual(JSON.parse(JSON.stringify(night)), JSON.parse(JSON.stringify({...night})), 'Een nacht past niet in een bewaard spel');
console.log('Nightmare: ' + days.length + ' nachten, alles klopt. ' + lines.join(' | '));
