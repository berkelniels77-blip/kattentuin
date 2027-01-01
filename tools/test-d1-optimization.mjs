import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {DatabaseSync} from 'node:sqlite';
import {runScore} from '../game.js';
import {buildBoards, createScoreStore, gamesSql, newFrom, sideGames} from '../cloudflare/score-store.js';
import {applyRankingAcknowledgement, buildRankingChanges, countedOf, sideGameCaps, totalOf} from '../ranking-sync.mjs';

const root = new URL('../', import.meta.url);
const schema = await readFile(new URL('cloudflare/schema.sql', root), 'utf8');
// The levels from before Christmas 2026: only their size and solution are left, to check old scores.
const old = JSON.parse(await readFile(new URL('cloudflare/oud.json', root), 'utf8'));
const numbered = list => list.map(([n, solution], index) => ({id:index + 1, n, solution})), byId = list => new Map(list.map(level => [level.id, level]));
const campaign = numbered(old.campaign), campaignLevels = byId(campaign), fresh = JSON.parse(await readFile(new URL('puzzels.json', root), 'utf8')).puzzles;
const lists = {classic:byId(numbered(old.classic)), '005':campaignLevels, '006':byId(fresh)};
const store = createScoreStore({levels:async name => lists[name], runScore});

class D1Statement {
  constructor(db, sql, values = []) { this.db = db; this.sql = sql; this.values = values; }
  bind(...values) { return new D1Statement(this.db, this.sql, values); }
  run() { return this.db.prepare(this.sql).run(...this.values); }
  all() { return {results:this.db.prepare(this.sql).all(...this.values)}; }
}

class LocalD1 {
  constructor() {
    this.sqlite = new DatabaseSync(':memory:');
    this.sqlite.exec('PRAGMA foreign_keys = ON;\n' + schema);
  }
  prepare(sql) { return new D1Statement(this.sqlite, sql); }
  async batch(statements) {
    this.sqlite.exec('BEGIN IMMEDIATE');
    try {
      const results = statements.map(statement => ({meta:{changes:Number(statement.run().changes)}}));
      this.sqlite.exec('COMMIT');
      return results;
    } catch (error) {
      this.sqlite.exec('ROLLBACK');
      throw error;
    }
  }
  close() { this.sqlite.close(); }
}

const tokenA = '0123456789abcdef0123456789abcdef';
const tokenB = 'fedcba9876543210fedcba9876543210';
const perfectRun = level => ({id:level.id, catalog:'005', attempts:[...level.solution]});
const imperfectRun = level => {
  const wrong = Array.from({length:level.n ** 2}, (_, index) => index).find(index => !level.solution.includes(index));
  return {id:level.id, catalog:'005', attempts:[wrong, ...level.solution]};
};
const base = (overrides = {}) => ({
  name:'Testspeler', token:tokenA, runs:[], currentLevel:2, coins:12, includeRanking:false, ...overrides
});

async function playerId(token) {
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token));
  return Buffer.from(hash).toString('hex');
}

async function legacySave(db, input) {
  const player = await playerId(input.token);
  const writes = [db.prepare(`
    INSERT INTO players (id, name) VALUES (?, ?)
    ON CONFLICT(id) DO UPDATE SET name = excluded.name
  `).bind(player, input.name), db.prepare(`
    INSERT INTO player_progress (player, current_level, coins) VALUES (?, ?, ?)
    ON CONFLICT(player) DO UPDATE SET current_level = excluded.current_level, coins = excluded.coins
  `).bind(player, input.currentLevel, input.coins)];
  const scored = input.runs.map(run => [run.id, runScore(campaignLevels.get(run.id), run.attempts)]);
  for (let offset = 0; offset < scored.length; offset += 30) {
    const chunk = scored.slice(offset, offset + 30);
    writes.push(db.prepare(`
      INSERT INTO scores (player, level, points) VALUES ${chunk.map(() => '(?, ?, ?)').join(', ')}
      ON CONFLICT(player, level) DO UPDATE SET points = MAX(scores.points, excluded.points)
    `).bind(...chunk.flatMap(([level, points]) => [player, level, points])));
  }
  return (await db.batch(writes)).reduce((sum, result) => sum + result.meta.changes, 0);
}

const db = new LocalD1();
const first = campaignLevels.get(1);
assert.equal(await store.saveScores(db, base({runs:[imperfectRun(first)]})), 3, 'nieuwe speler + voortgang + score');
assert.equal(await store.saveScores(db, base({runs:[imperfectRun(first)]})), 0, 'identiek verzoek schrijft niets');
assert.equal(await store.saveScores(db, base({runs:[perfectRun(first)]})), 1, 'verbeterde score schrijft één rij');
assert.equal(await store.saveScores(db, base({runs:[imperfectRun(first)]})), 0, 'lagere score schrijft niets');
assert.equal(await store.saveScores(db, base({runs:[], coins:20})), 1, 'alleen gewijzigde voortgang schrijft één rij');
assert.equal(await store.saveScores(db, base({name:'Nieuwe naam', runs:[], coins:20})), 1, 'alleen gewijzigde naam schrijft één rij');
assert.equal(await store.saveScores(db, base({name:'Nieuwe naam', runs:[], coins:20})), 0, 'identieke naam en voortgang schrijven niets');

const second = campaignLevels.get(2);
assert.equal(await store.saveScores(db, base({name:'Andere speler', token:tokenB, runs:[imperfectRun(second)], currentLevel:3, coins:7})), 3);
const ranking = (await db.prepare(store.rankingSql).all()).results;
assert.deepEqual(ranking.map(({name}) => name), ['Nieuwe naam', 'Andere speler']);
assert.equal(ranking[0].score, 160);
assert.equal(ranking[0].coins, 20);
db.close();

assert.equal(await store.saveScores(new LocalD1(), base({runs:[{id:1, catalog:'005', attempts:[]}]})), null, 'ongeldige bewijsreeks geweigerd');
assert.equal(await store.saveScores(new LocalD1(), base({token:'vals', runs:[]})), null, 'ongeldig token geweigerd');

const best = new Map([[1, {score:120, attempts:imperfectRun(first).attempts, catalog:'005'}]]);
const player = {name:'Testspeler', token:tokenA};
const initialDelta = buildRankingChanges({player, best, synced:{}, currentLevel:2, coins:12, includeRanking:false});
assert.equal(initialDelta.body.runs.length, 1);
const acknowledged = applyRankingAcknowledgement({}, initialDelta.acknowledged);
assert.equal(buildRankingChanges({player, best, synced:acknowledged, currentLevel:2, coins:12, includeRanking:false}), null, 'na heropenen geen identieke sync');
best.get(1).score = 160;
best.get(1).attempts = perfectRun(first).attempts;
const improvedDelta = buildRankingChanges({player, best, synced:acknowledged, currentLevel:2, coins:12, includeRanking:false});
assert.equal(improvedDelta.body.runs.length, 1, 'alleen verbeterd level verstuurd');
const oldAckAfterConcurrentImprovement = applyRankingAcknowledgement({}, initialDelta.acknowledged);
assert.equal(buildRankingChanges({player, best, synced:oldAckAfterConcurrentImprovement, currentLevel:2, coins:12, includeRanking:false}).body.runs.length, 1, 'verbetering tijdens lopende sync blijft klaarstaan');
assert.equal(buildRankingChanges({player:{name:'Ander', token:tokenB}, best, synced:acknowledged, currentLevel:2, coins:12, includeRanking:false}).body.runs.length, 1, 'accountwissel gebruikt geen oude bevestiging');

// Side games and the tabs per game.
assert.deepEqual(sideGameCaps, sideGames, 'app en server gebruiken dezelfde maxima per spel');
const gamesDb = new LocalD1();
const third = campaignLevels.get(3);
assert.equal(await store.saveScores(gamesDb, base({runs:[perfectRun(first)], games:{blokken:1200, renner:300}})), 5,
  'speler + voortgang + score + twee spelscores');
assert.equal(await store.saveScores(gamesDb, base({runs:[], games:{blokken:1200, renner:300}})), 0, 'gelijke spelscores schrijven niets');
assert.equal(await store.saveScores(gamesDb, base({runs:[], games:{blokken:900}})), 0, 'lagere spelscore schrijft niets');
assert.equal(await store.saveScores(gamesDb, base({runs:[], games:{blokken:1500, bus:0}})), 1, 'alleen het verbeterde spel schrijft');
assert.equal(await store.saveScores(gamesDb, base({runs:[], games:{onbekend:5}})), null, 'onbekend spel geweigerd');
assert.equal(await store.saveScores(gamesDb, base({runs:[], games:{renner:-1}})), null, 'negatieve score geweigerd');
assert.equal(await store.saveScores(gamesDb, base({runs:[], games:{renner:1.5}})), null, 'kommagetal geweigerd');
assert.equal(await store.saveScores(gamesDb, base({runs:[], games:{bus:sideGames.bus + 1}})), null, 'te hoge score geweigerd');
assert.equal(await store.saveScores(gamesDb, base({runs:[], games:[1, 2]})), null, 'lijst in plaats van spellen geweigerd');
assert.equal(await store.saveScores(gamesDb, base({name:'Bo', token:tokenB, runs:[perfectRun(third)], currentLevel:4, coins:3,
  games:{blokken:3000, hoeve:40, bus:2}})), 6);
const tokenC = 'aaaaaaaaaaaaaaaabbbbbbbbbbbbbbbb';
assert.equal(await store.saveScores(gamesDb, base({name:'Alleen bus', token:tokenC, runs:[], currentLevel:1, coins:0, games:{bus:8}})), 3,
  'speler zonder puzzelscore maar met de bus');
const puzzles = (await gamesDb.prepare(store.puzzleSql).all()).results;
const sideScores = (await gamesDb.prepare(gamesSql).all()).results;
const oldList = (await gamesDb.prepare(store.rankingSql).all()).results;
assert.deepEqual(puzzles.slice(0, 50).map(({id, ...rest}) => rest), oldList.map(row => ({...row})), 'de oude lijst voor oude apps blijft gelijk');
const boards = buildBoards(puzzles, sideScores);
assert.deepEqual(Object.keys(boards).sort(), ['algemeen', 'blokken', 'bus', 'hoeve', 'post', 'puzzel', 'renner']);
assert.deepEqual(boards.blokken.map(({name, score}) => [name, score]), [['Bo', 3000], ['Testspeler', 1500]]);
assert.deepEqual(boards.bus.map(({name}) => name), ['Alleen bus', 'Bo'], 'bus: hoogste level eerst');
assert.deepEqual(boards.renner.map(({name}) => name), ['Testspeler']);
assert.ok(boards.puzzel.every(player => 'currentLevel' in player && 'coins' in player && !('id' in player)), 'puzzellijst zonder speler-id');
assert.ok(Object.values(boards).flat().every(player => !('id' in player)), 'geen speler-id in de lijsten');
const general = Object.fromEntries(boards.algemeen.map(player => [player.name, player]));
assert.equal(general.Bo.parts.blokken, 3000, 'algemeen neemt de echte blokkenscore');
assert.equal(general.Testspeler.parts.blokken, 1500);
assert.equal(general.Testspeler.parts.renner, 300);
assert.equal(general['Alleen bus'].parts.bus, 8);
assert.equal(general['Alleen bus'].score, 8, 'alleen de bus telt mee');
assert.equal(general.Bo.parts.bus, 2);
assert.equal(general.Bo.parts.hoeve, 40);
for (const player of boards.algemeen) {
  const own = game => (boards[game].find(row => row.name === player.name)?.score || 0);
  assert.equal(player.score, ['puzzel', 'hoeve', 'blokken', 'renner', 'post', 'bus'].reduce((sum, game) => sum + own(game), 0),
    'algemeen is de optelsom van alle spellen voor ' + player.name);
}
assert.ok(boards.algemeen.every((player, index, list) => index === 0 || list[index - 1].score >= player.score), 'algemeen aflopend');
gamesDb.close();
assert.deepEqual(buildBoards([], []), {puzzel:[], hoeve:[], blokken:[], renner:[], post:[], bus:[], algemeen:[]}, 'lege database');

// The app only sends a side-game score when it is a new best, and caps it.
const games = {blokken:800, renner:0, bus:3, hoeve:sideGames.hoeve + 50};
const withGames = buildRankingChanges({player, best:new Map(), synced:{}, currentLevel:2, coins:12, includeRanking:false, games});
assert.deepEqual(withGames.body.games, {blokken:800, bus:3, hoeve:sideGames.hoeve});
const gamesAck = applyRankingAcknowledgement({}, withGames.acknowledged);
assert.equal(buildRankingChanges({player, best:new Map(), synced:gamesAck, currentLevel:2, coins:12, includeRanking:false, games}), null,
  'geen nieuwe beste score: niets te versturen');
const better = buildRankingChanges({player, best:new Map(), synced:gamesAck, currentLevel:2, coins:12, includeRanking:false,
  games:{...games, blokken:950}});
assert.deepEqual(better.body.games, {blokken:950}, 'alleen het verbeterde spel');
assert.equal(better.body.runs.length, 0);
assert.equal(applyRankingAcknowledgement(gamesAck, better.acknowledged).games.blokken, 950);
assert.equal(applyRankingAcknowledgement(gamesAck, {...better.acknowledged, token:tokenB}).games.bus, undefined, 'accountwissel begint opnieuw');

// Every round counts. Whoever has no total yet starts with the best score; in Cat Mail with the best of every day.
assert.deepEqual([totalOf(null), totalOf({}), totalOf({best:300}), totalOf({best:300, total:800}), totalOf({total:0, best:5}), totalOf({best:90, days:{a:90, b:40}}), totalOf({best:500, days:{a:90}})], [0, 0, 300, 800, 0, 130, 500]);
// A round that is still going: in the total already when it is the best one, otherwise not yet.
assert.deepEqual([countedOf({best:120}, 120), countedOf({best:300}, 120), countedOf({best:300, counted:80}, 120), countedOf({}, 0), countedOf({best:9, counted:50}, 20)], [120, 0, 80, 0, 20]);
{
  // Block Box after the update: best 300, a round of 120 going on, that ends at 200, and then a new one of 50.
  const save = {best:300, game:{score:120}};
  let total = totalOf(save), counted = countedOf(save, 120);
  for (const score of [150, 200]) { total += score - counted; counted = score; }
  counted = 0;
  total += 50 - counted;
  assert.equal(total, 550);
}

const allRuns = campaign.map(perfectRun);
const initialFullRuns = [imperfectRun(campaign[0]), ...allRuns.slice(1)];
const legacyDb = new LocalD1();
const legacyFirst = await legacySave(legacyDb, base({runs:initialFullRuns, currentLevel:600}));
const legacyImproved = await legacySave(legacyDb, base({runs:allRuns, currentLevel:600}));
const legacyRepeat = await legacySave(legacyDb, base({runs:allRuns, currentLevel:600}));
legacyDb.close();
const optimizedDb = new LocalD1();
const optimizedFirst = await store.saveScores(optimizedDb, base({runs:initialFullRuns, currentLevel:600}));
const optimizedImproved = await store.saveScores(optimizedDb, base({runs:allRuns, currentLevel:600}));
const optimizedRepeat = await store.saveScores(optimizedDb, base({runs:allRuns, currentLevel:600}));
optimizedDb.close();
assert.equal(legacyFirst, campaign.length + 2);
assert.equal(legacyImproved, campaign.length + 2);
assert.equal(legacyRepeat, campaign.length + 2);
assert.equal(optimizedFirst, campaign.length + 2);
assert.equal(optimizedImproved, 1);
assert.equal(optimizedRepeat, 0);

// The new levels count on top of the old ones: level 1 of now is another level than level 1 of then.
{
  const both = new LocalD1(), now = level => ({...perfectRun(level), id:newFrom + level.id, catalog:'006'});
  assert.equal(await store.saveScores(both, base({runs:[perfectRun(first)], currentLevel:2})), 3);
  assert.equal(await store.saveScores(both, base({runs:[now(fresh[0])], currentLevel:3})), 2, 'nieuw level 1 naast oud level 1');
  const [row] = (await both.prepare(store.rankingSql).all()).results;
  assert.deepEqual([row.score, row.levels, row.currentLevel], [320, 2, 3], 'punten van toen en nu bij elkaar');
  assert.equal(await store.saveScores(both, base({runs:[{...now(fresh[0]), id:1}]})), null, 'een nieuw level onder een oud nummer geweigerd');
  assert.equal(await store.saveScores(both, base({runs:[{...now(fresh[0]), attempts:[]}]})), null, 'een nieuw level zonder oplossing geweigerd');
  assert.equal(await store.saveScores(both, base({runs:[{...now(fresh[0]), catalog:'007'}]})), null, 'onbekende lijst geweigerd');
  assert.equal(await store.saveScores(new LocalD1(), base({runs:[...allRuns, ...fresh.map(now)], currentLevel:campaign.length + fresh.length + 1})), campaign.length + fresh.length + 2, 'alles van toen en nu in één keer');
  const broken = createScoreStore({levels:async () => { throw Error('weg'); }, runScore});
  await assert.rejects(() => broken.saveScores(both, base({runs:[now(fresh[1])]})), 'zonder lijst wordt er niets opgeslagen');
  assert.equal(await broken.saveScores(both, base({runs:[], currentLevel:9})), 1, 'maar zonder nieuwe rondes maakt dat niets uit');
  both.close();
}

// Before saving (guard.js): every name once, not too many new players, and no points out of nowhere.
{
  const {guard, mostPerDay, newPerDay} = await import('../cloudflare/guard.js'), guarded = new LocalD1(), noon = Date.parse('2027-01-01T12:00:00Z');
  const send = async (input, now = noon) => { const no = await guard(guarded, input, now); return no.error || (await store.saveScores(guarded, input), 'ok'); }, token = n => String(n).padStart(32, '0');
  const points = (await guarded.prepare('SELECT 1').all(), name => guarded.prepare('SELECT g.points FROM game_scores g JOIN players p ON p.id = g.player WHERE p.name = ?').bind(name).all().results[0]?.points);
  assert.equal(await send({name:'Poes', token:token(1), runs:[], games:{bus:12}}), 'ok');
  for (const name of ['Poes', 'POES', 'ｐｏｅｓ']) assert.equal(await send({name, token:token(2), runs:[]}), 'taken');
  assert.equal(await send({name:'Poes', token:token(1), runs:[], games:{bus:99999}}), 'ok'); assert.equal(points('Poes'), mostPerDay.bus);
  assert.equal(await send({name:'Poes', token:token(1), runs:[], games:{bus:99999}}), 'ok'); assert.equal(points('Poes'), mostPerDay.bus, 'dezelfde dag komt er niets bij');
  await send({name:'Poes', token:token(1), runs:[], games:{bus:99999}}, noon + 86400000); assert.equal(points('Poes'), 2 * mostPerDay.bus);
  assert.equal(await send({name:'Kater', token:token(1), runs:[]}), 'ok'); assert.equal(await send({name:'Poes', token:token(2), runs:[]}), 'ok');
  let many = 0; for (let n = 10; n < 60; n++) many += await send({name:'Nieuw' + n, token:token(n), runs:[]}) === 'ok'; assert(many <= newPerDay && many > 20);
  assert.equal(await send({name:'Morgen', token:token(99), runs:[]}, noon + 86400000), 'ok'); assert.deepEqual(await guard(guarded, null), {});
}
console.log(JSON.stringify({
  tests:'geslaagd', levelsMeasured:campaign.length,
  legacy:{firstSync:legacyFirst, oneImprovedScore:legacyImproved, identicalSync:legacyRepeat},
  optimized:{firstSync:optimizedFirst, oneImprovedScore:optimizedImproved, identicalSync:optimizedRepeat},
  savedRowsPerIdenticalFullSync:legacyRepeat - optimizedRepeat,
  reductionPercent:100
}, null, 2));
