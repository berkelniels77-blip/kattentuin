// Plays whole games of Nightmare with a robot: is every block inside the room, is every colour able to leave, do scores
// add up, is a day always the same, and does a game end? Also prints how long games last, to set the difficulty.
import assert from 'node:assert/strict';
import * as R from '../spellen/post/rules.mjs';

function check(game) {
  const seen = new Set();
  for (const block of game.blocks) for (const [r, c] of R.cellsOf(block)) {
    assert(r >= 0 && c >= 0 && r < R.SIZE && c < R.SIZE, 'Een blok ligt buiten de kamer');
    assert(!seen.has(r * R.SIZE + c), 'Twee blokken liggen op elkaar');
    seen.add(r * R.SIZE + c);
  }
  const spots = new Set(game.doors.map(door => door.side + ':' + door.from));
  assert(spots.size === game.doors.length && game.doors.every(door => [0, 4].includes(door.from)), 'Twee deuren op dezelfde plek');
  for (const block of [...game.blocks, game.next]) assert(game.doors.some(door => door.color === block.color), 'Een kleur heeft geen deur');
}
const exits = (game, block) => [...R.reach(game, block).keys()].map(key => [Math.floor(key / R.SIZE), key % R.SIZE]).find(([row, col]) => R.doorFor(game, block, row, col));
// skill: how often the robot sees the best move. Without a way out it makes room, with one look ahead.
export function play(day, skill = 1, most = 2000) {
  const game = R.newGame(day), luck = R.dice('robot ' + day + skill);
  check(game);
  while (!game.over && game.moves < most) {
    (game.full ||= []).push([R.hourOf(game.saved), game.blocks.length]);
    if (!R.coming(game).room) game.warned = (game.warned || 0) + 1;
    const free = game.blocks.map(block => [block, !block.ice && exits(game, block)]).filter(([, spot]) => spot);
    const before = game.score;
    if (free.length && luck() < .35 + skill * .65) {
      const [block, [row, col]] = free.sort((a, b) => b[0].cells.length - a[0].cells.length)[luck() < skill ? 0 : Math.floor(luck() * free.length)];
      const result = R.move(game, block.id, row, col, true);
      assert(result.ok && game.score >= before + result.points && result.points > 0, 'Redden gaf geen punten');
    } else {
      const options = game.blocks.filter(block => !block.ice).flatMap(block => [...R.reach(game, block).keys()].filter(key => key !== block.row * R.SIZE + block.col).map(key => [block, Math.floor(key / R.SIZE), key % R.SIZE]));
      if (!options.length) { const stuck = game.blocks.find(block => exits(game, block)); if (!stuck) break; const [row, col] = exits(game, stuck); R.move(game, stuck.id, row, col, true); continue; }
      let best = options[Math.floor(luck() * options.length)], most2 = -1;
      if (luck() < skill) for (const option of skill > .8 ? options : Array.from({length: 24}, () => options[Math.floor(luck() * options.length)])) {
        const [block, row, col] = option, old = [block.row, block.col];
        [block.row, block.col] = [row, col];
        const count = game.blocks.filter(other => !other.ice && exits(game, other)).length;
        [block.row, block.col] = old;
        if (count > most2) { most2 = count; best = option; }
      }
      assert(R.move(game, best[0].id, best[1], best[2]).ok, 'Een geldige zet werd geweigerd');
      assert(game.score === before || game.blocks.length === 0, 'Schuiven gaf punten');
    }
    if (!game.blocks.length) throw Error('Lege kamer bleef leeg');
    check(game);
  }
  return game;
}
const middle = list => [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)];
const days = Array.from({length: 60}, (_, i) => new Date(Date.UTC(2026, 11, 23 + i)).toISOString().slice(0, 10));
const lines = [];
for (const skill of [0, .2, .4, .7, 1]) {
  const games = days.map(day => play(day, skill));
  assert(games.every(game => game.over), 'Een nacht eindigde niet');
  const full = hour => { const all = games.flatMap(game => game.full.filter(item => item[0] === hour).map(item => item[1])); return all.length ? (all.reduce((sum, item) => sum + item, 0) / all.length).toFixed(1) : '-'; };
  if (process.argv[2]) lines.push('blokken per uur: ' + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(full).join(' ') + ', ' + (games.reduce((sum, game) => sum + (game.empties || 0), 0) / games.length).toFixed(1) + ' keer leeg, ' + middle(games.map(game => game.warned || 0)) + ' keer geen plek, rij ' + middle(games.map(game => game.best)));
  lines.push('robot ' + skill + ': ' + middle(games.map(game => game.score)) + ' punten, ' + middle(games.map(game => game.saved)) + ' katten, ' + middle(games.map(game => game.moves)) + ' zetten, doel ' + games.filter(game => game.score >= R.GOAL).length + '/' + days.length);
}
assert.deepEqual(R.newGame('2026-12-25'), R.newGame('2026-12-25'), 'Dezelfde dag geeft een andere nacht');
assert.notDeepEqual(R.newGame('2026-12-25').blocks, R.newGame('2026-12-26').blocks, 'Twee dagen zijn gelijk');
assert(new Set(days.map(day => R.tricksOf(day).join())).size > 20, 'De streken zijn te vaak gelijk');
const game = R.newGame('2026-12-25');
assert(!R.move(game, 999, 0, 0).ok && !R.move(game, game.blocks[0].id, game.blocks[0].row, game.blocks[0].col).ok, 'Een zet die niets doet telde mee');
assert.deepEqual(JSON.parse(JSON.stringify(game)), JSON.parse(JSON.stringify({...game})), 'Een nacht past niet in een bewaard spel');
console.log('Kattenpost: ' + days.length + ' dagen, alles klopt. ' + lines.join(' | '));
