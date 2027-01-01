// The account server: signing in, one save for all devices, never overwriting by accident, and the ways out.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import worker, {handle} from '../cloudflare/accounts/worker.js';
import {gameTableSql} from '../cloudflare/score-store.js';
import {localD1} from './d1-local.mjs';

const db = localD1(readFileSync(new URL('../cloudflare/accounts/schema.sql', import.meta.url), 'utf8')), day = 86400000;
const rank = localD1(readFileSync(new URL('../cloudflare/schema.sql', import.meta.url), 'utf8') + ';' + gameTableSql);
let now = Date.parse('2026-12-23T12:00:00Z');
async function call(what, {token, json, body, card = {level: 5, coins: 90}, device = 'iPad', ip = '1.2.3.4', packed = '1'} = {}) {
  const [method, path] = what.split(' ');
  const request = new Request('https://example.test/account' + path, {method, body: json ? JSON.stringify(json) : body, duplex: 'half',
    headers: {'CF-Connecting-IP': ip, 'X-Card': encodeURIComponent(JSON.stringify(card)), 'X-Device': device, 'X-Packed': packed, ...(token ? {Authorization: 'Bearer ' + token} : {})}});
  try { return await handle(request, db, now, 'https://spel.test', rank); } catch (error) { if (!error.status) throw error; return {status: error.status, error: error.message, ...error.more}; }
}
const k = letter => letter.repeat(64), text = value => new TextEncoder().encode(value);
// Signing up and in. Capitals do not matter, the password does.
const made = await call('POST /new', {json: {name: 'Muis', key: k('a'), recover: k('b')}});
assert(/^[a-f0-9]{64}$/.test(made.token) && made.version === 0);
assert.equal((await call('POST /new', {json: {name: 'MUIS', key: k('c'), recover: k('d')}})).error, 'taken');
for (const name of ['ab', 'a b c', '<b>hoi', 'x'.repeat(21), 5]) assert.equal((await call('POST /new', {json: {name, key: k('a'), recover: k('b')}})).status, 400);
assert.equal((await call('POST /login', {json: {name: 'Muis', key: k('c')}})).error, 'wrong');
const phone = await call('POST /login', {json: {name: 'muis', key: k('a')}, device: 'iPhone'});
assert.deepEqual([phone.name, phone.save], ['Muis', undefined]);
// Nothing of the password or a token can be read in the database.
const everything = JSON.stringify(db.sqlite.prepare('SELECT * FROM accounts').all()) + JSON.stringify(db.sqlite.prepare('SELECT * FROM sessions').all());
for (const secret of [k('a'), k('b'), made.token, phone.token]) assert(!everything.includes(secret));

// Taking turns: the iPad saves, the phone fetches it and goes on, the iPad notices.
assert.deepEqual(await call('PUT /save?base=0', {token: made.token, body: text('een')}), {version: 1});
assert.equal((await call('GET /state', {token: phone.token})).version, 1);
let answer = await call('GET /save', {token: phone.token});
assert.deepEqual([await answer.text(), answer.headers.get('X-Version'), answer.headers.get('X-Packed')], ['een', '1', '1']);
assert.deepEqual(await call('PUT /save?base=1', {token: phone.token, body: text('twee'), device: 'iPhone', card: {level: 9, coins: 120}}), {version: 2});
const clash = await call('PUT /save?base=1', {token: made.token, body: text('oud')});
assert.deepEqual([clash.status, clash.error, clash.version, clash.card, clash.device], [409, 'newer', 2, {level: 9, coins: 120}, 'iPhone']);
assert.equal((await call('PUT /save?base=0', {token: made.token, body: text('oud')})).status, 409);
assert.equal(await (await call('GET /save', {token: made.token})).text(), 'twee');
// On purpose: the other one stays among the older saves. And a spare never touches the save itself.
assert.deepEqual(await call('PUT /save?base=2&keep=1', {token: made.token, body: text('ipad wint')}), {version: 3});
let {old} = await call('GET /old', {token: made.token});
assert.deepEqual([old.length, old[0].device, old[0].card.level], [1, 'iPhone', 9]);
assert.equal(await (await call('GET /save?old=' + old[0].id, {token: made.token})).text(), 'twee');
await call('PUT /save?base=3&spare=1', {token: phone.token, body: text('reserve')});
assert.equal((await call('GET /state', {token: phone.token})).version, 3);
// Every new day the last save of the day before is kept, eight at most.
let version = 3;
for (let i = 0; i < 12; i++) { now += day; for (let twice = 0; twice < 2; twice++) ({version} = await call('PUT /save?base=' + version, {token: made.token, body: text('dag ' + i)})); }
({old} = await call('GET /old', {token: made.token}));
assert.deepEqual([old.length, await (await call('GET /save?old=' + old[0].id, {token: made.token})).text()], [8, 'dag 10']);

// Somebody else sees nothing of it.
const other = await call('POST /new', {json: {name: 'Kater', key: k('e'), recover: k('f')}});
assert.deepEqual([(await call('GET /state', {token: other.token})).version, (await call('GET /save', {token: other.token})).status, (await call('GET /save?old=' + old[0].id, {token: other.token})).status, (await call('GET /old', {token: other.token})).old.length], [0, 404, 404, 0]);
for (const token of [undefined, k('9'), 'x']) assert.equal((await call('GET /state', {token})).status, 401);
assert.equal((await call('PUT /save?base=0', {token: other.token, body: new Uint8Array(1600000)})).status, 413);
// Strange details never do harm.
await call('PUT /save?base=0', {token: other.token, body: text('x'), card: {level: '<b>', coins: -4}, device: '<img src=x>'});
assert.deepEqual((({card, device}) => [card, device])(await call('GET /state', {token: other.token})), [{level: 0, coins: 0}, 'img srcx']);

// A new password with the rescue code: the other devices are signed out and the code is used up.
assert.equal((await call('POST /reset', {json: {name: 'Muis', key: k('1'), recover: k('0'), nextRecover: k('2')}})).error, 'wrong');
const back = await call('POST /reset', {json: {name: 'Muis', key: k('1'), recover: k('b'), nextRecover: k('2')}});
assert.deepEqual([back.save.version, (await call('GET /state', {token: made.token})).status, (await call('GET /state', {token: back.token})).version], [version, 401, version]);
assert.equal((await call('POST /reset', {json: {name: 'Muis', key: k('3'), recover: k('b'), nextRecover: k('4')}})).error, 'wrong');
// Guessing stops after ten times, for a quarter of an hour.
for (let i = 0; i < 9; i++) assert.equal((await call('POST /login', {json: {name: 'Muis', key: k('7')}})).error, 'wrong');
const wait = await call('POST /login', {json: {name: 'Muis', key: k('1')}});
assert.deepEqual([wait.status, wait.minutes], [429, 15]);
now += 16 * 60000;
assert((await call('POST /login', {json: {name: 'Muis', key: k('1')}})).token);
for (let i = 0; i < 12; i++) await call('POST /new', {json: {name: 'robot' + i, key: k('a'), recover: k('b')}, ip: '9.9.9.9'});
assert.equal(db.sqlite.prepare("SELECT count(*) AS n FROM accounts WHERE name LIKE 'robot%'").get().n, 10);

// Face ID: the phone signs a question with a key that never leaves it.
const b64 = value => Buffer.from(value).toString('base64url'), {subtle} = crypto;
const der = raw => { const part = half => { let n = [...half]; while (n.length > 1 && !n[0]) n.shift(); if (n[0] & 128) n.unshift(0); return [2, n.length, ...n]; }, all = [...part(raw.slice(0, 32)), ...part(raw.slice(32))]; return new Uint8Array([48, all.length, ...all]); };
async function face(id) {
  const pair = await subtle.generateKey({name: 'ECDSA', namedCurve: 'P-256'}, true, ['sign', 'verify']), publicKey = b64(await subtle.exportKey('spki', pair.publicKey));
  const client = async (type, origin = 'https://spel.test', challenge) => text(JSON.stringify({type, origin, challenge: challenge || (await call('POST /passkey/ask')).challenge}));
  return {
    make: async (more = {}) => ({name: 'Poes', id, publicKey, alg: -7, clientData: b64(await client('webauthn.create')), ...more}),
    async sign({origin, flags = 5, host = 'spel.test', challenge} = {}) {
      const clientData = await client('webauthn.get', origin, challenge), auth = Buffer.concat([Buffer.from(await subtle.digest('SHA-256', text(host))), Buffer.from([flags, 0, 0, 0, 0])]);
      const raw = new Uint8Array(await subtle.sign({name: 'ECDSA', hash: 'SHA-256'}, pair.privateKey, Buffer.concat([auth, Buffer.from(await subtle.digest('SHA-256', clientData))])));
      return {id, clientData: b64(clientData), authData: b64(auth), signature: b64(der(raw))};
    }
  };
}
const mine = await face('sleutel-van-de-iphone'), hers = await face('sleutel-van-een-ander');
const poes = await call('POST /passkey/new', {json: await mine.make()});
assert.deepEqual([poes.name, poes.password, poes.passkey], ['Poes', false, true]);
await call('PUT /save?base=0', {token: poes.token, body: text('poes')});
for (let i = 0; i < 40; i++) assert.equal((await call('POST /passkey/login', {json: await mine.sign()})).save.version, 1);
// The same name gets a number, the same key is refused, and a strange one gets nowhere.
assert(/^Poes-\d{4}$/.test((await call('POST /passkey/new', {json: await hers.make()})).name));
assert.equal((await call('POST /passkey/new', {json: await mine.make({name: 'Dief'})})).error, 'taken');
assert.equal((await call('POST /login', {json: {name: 'Dief', key: k('1')}})).error, 'wrong');
const stolen = await hers.sign();
assert.equal((await call('POST /passkey/login', {json: {...stolen, id: 'sleutel-van-de-iphone'}})).error, 'passkey');
assert.equal((await call('POST /passkey/login', {json: {...await mine.sign(), id: 'sleutel-die-niet-bestaat'}})).error, 'no-passkey');
for (const wrong of [{origin: 'https://nep.test'}, {host: 'nep.test'}, {flags: 1}, {flags: 4}]) assert.equal((await call('POST /passkey/login', {json: await mine.sign(wrong)})).error, 'passkey', JSON.stringify(wrong));
const once = await mine.sign();
assert((await call('POST /passkey/login', {json: once})).token);
assert.equal((await call('POST /passkey/login', {json: once})).error, 'late');
const slow = await mine.sign();
now += 11 * 60000;
assert.equal((await call('POST /passkey/login', {json: slow})).error, 'late');
assert.equal((await call('POST /passkey/login', {json: await mine.sign({challenge: 'zelfbedacht'})})).error, 'late');
// Without a password nobody gets in with one; it can be added once, and Face ID can be added to an account with one.
for (const key of [k('0'), k('-')]) assert.equal((await call('POST /login', {json: {name: 'Poes', key}})).error, 'wrong');
assert.deepEqual(await call('POST /password', {token: poes.token, json: {key: k('5'), recover: k('6')}}), {});
assert.equal((await call('POST /password', {token: poes.token, json: {key: k('7'), recover: k('8')}})).error, 'taken');
assert.deepEqual((({password, passkey}) => [password, passkey])(await call('POST /login', {json: {name: 'poes', key: k('5')}})), [true, true]);
const extra = await face('tweede-sleutel-van-muis');
assert.deepEqual(await call('POST /passkey/new', {token: back.token, json: await extra.make()}), {});
assert.equal((await call('POST /passkey/login', {json: await extra.sign()})).name, 'Muis');
// Deleting with a look: only your own account.
assert.equal((await call('POST /delete', {token: poes.token, json: await extra.sign()})).error, 'wrong');
assert.deepEqual(await call('POST /delete', {token: poes.token, json: await mine.sign()}), {});
assert.equal((await call('POST /passkey/login', {json: await mine.sign()})).error, 'no-passkey');

// Profiles: only for who is on the leaderboard, and found by name and score. Two players with one name are kept apart.
const {createHash} = await import('node:crypto'), id = token => createHash('sha256').update(token).digest('hex'), [t1, t2, t3] = ['1', '2', '3'].map(letter => letter.repeat(32));
rank.sqlite.exec(`INSERT INTO players VALUES ('${id(t1)}', 'Sanne'), ('${id(t2)}', 'Sanne'), ('${id(t3)}', 'Bram');
  INSERT INTO scores VALUES ('${id(t1)}', 1, 160), ('${id(t1)}', 2, 140), ('${id(t2)}', 1, 160); INSERT INTO game_scores VALUES ('${id(t1)}', 'bus', 4), ('${id(t2)}', 'bus', 9)`);
const put = (token, profile) => call('POST /profile', {json: {token, profile}}), see = (name, board, score) => call('POST /profile/see', {json: {name, board, score}});
assert.equal((await put('4'.repeat(32), {})).error, 'no-player');
assert.deepEqual(await put(t1, {cat: 'pass-croupier', level: 64, cats: 31, pass: 22, trophies: {puzzels: 2, bus: 1}, email: 'weg@ermee.nl'}), {});
await put(t2, {cat: '../../x', level: -4, trophies: {'<b>': 3, katten: 9, trouw: 1}});
assert.deepEqual((await see('Sanne', 'puzzel', 300)).profile, {cat: 'pass-croupier', level: 64, cats: 31, pass: 22, trophies: {puzzels: 2, bus: 1}});
assert.deepEqual((await see('Sanne', 'bus', 9)).profile, {cat: 'miso', level: 0, cats: 0, pass: 0, trophies: {trouw: 1}});
assert.deepEqual([(await see('Sanne', 'algemeen', 304)).profile.level, (await see('Sanne', 'algemeen', 5)).profile, (await see('Bram', 'bus', 1)).profile, (await see('Niemand', 'bus', 1)).profile], [64, null, null, null]);

// On pause: only the owner sets it, never on himself, and only the player can see it.
const [boss, guest] = [back.token, other.token], isPaused = async token => (await call('POST /paused', {json: {token}})).paused;
assert.equal((await call('POST /players', {token: boss, json: {token: t3}})).error, 'not-you');
db.sqlite.exec("INSERT INTO bosses SELECT id FROM accounts WHERE name = 'Muis'");
assert.deepEqual((await call('POST /players', {token: boss, json: {token: t3}})).players.map(({name, since}) => [name, since]), [['Sanne', 0], ['Sanne', 0]]);
for (const token of [guest, undefined]) assert([401, 403].includes((await call('POST /pause', {token, json: {token: t3, player: id(t1), on: true}})).status));
for (const json of [{token: t3, player: id(t3), on: true}, {player: 'x', on: true}, {player: id(t1), on: 1}]) assert.equal((await call('POST /pause', {token: boss, json})).status, 400);
assert.equal((await call('POST /pause', {token: boss, json: {token: t3, player: id(t1), on: true}})).players.find(row => row.id === id(t1)).since, now);
assert.deepEqual([await isPaused(t1), await isPaused(t2), await isPaused('x'), await isPaused()], [true, false, false, false]);
await call('POST /pause', {token: boss, json: {token: t3, player: id(t1), on: false}});
assert.equal(await isPaused(t1), false);

// Somebody else cannot shut you out, a session ends after half a year, and no address stays.
for (let i = 0; i < 12; i++) await call('POST /login', {json: {name: 'Muis', key: k('7')}, ip: '6.6.6.6'});
assert((await call('POST /login', {json: {name: 'Muis', key: k('1')}, ip: '1.1.1.1'})).token);
const sleeper = (await call('POST /new', {json: {name: 'Slaper', key: k('a'), recover: k('b')}, ip: '7.7.7.7'})).token, real = now;
now += 100 * day; assert.equal((await call('GET /state', {token: sleeper})).version, 0); now += 170 * day; assert.equal((await call('GET /state', {token: sleeper})).version, 0); now += 181 * day; assert.equal((await call('GET /state', {token: sleeper})).status, 401);
await isPaused(t1); assert.deepEqual(['tries', 'salts'].map(table => db.sqlite.prepare('SELECT count(*) AS n FROM ' + table).get().n), [0, 0]); now = real;
// Away from the leaderboard: everything of that player, and nothing of the others.
db.sqlite.prepare("INSERT INTO together VALUES ('w', '*', 'd', ?, 1), ('w', ?, 'd', '{}', 1)").run(JSON.stringify([id(t1), id(t2)]), id(t1));
assert.deepEqual(await call('POST /forget', {json: {token: t1}}), {}); assert.equal((await call('POST /forget', {json: {token: 'x'}})).status, 400);
for (const [base, table] of [[rank, 'players'], [rank, 'scores'], [rank, 'game_scores'], [db, 'profiles'], [db, 'together']]) { const rows = JSON.stringify(base.sqlite.prepare('SELECT * FROM ' + table).all()); assert(!rows.includes(id(t1)) && rows.includes(id(t2)), table); }

// Signing out and deleting everything.
await call('POST /logout', {token: phone.token});
assert.equal((await call('POST /delete', {token: back.token, json: {key: k('7')}})).error, 'wrong');
await call('POST /delete', {token: back.token, json: {key: k('1')}});
assert.deepEqual([(await call('GET /state', {token: back.token})).status, db.sqlite.prepare('SELECT count(*) AS n FROM versions').get().n, (await call('POST /login', {json: {name: 'Muis', key: k('1')}})).error], [401, 0, 'wrong']);
// Only the game itself may ask, and an error never tells anything.
const env = {DB: db, GAME_ORIGIN: 'https://spel.test'}, ask = (origin, method = 'GET') => worker.fetch(new Request('https://x.test/account/state', {method, headers: {Origin: origin}}), env);
assert.equal((await ask('https://ander.test')).status, 403);
const options = await ask('https://spel.test', 'OPTIONS');
assert.deepEqual([options.status, options.headers.get('Access-Control-Allow-Origin')], [204, 'https://spel.test']);
assert.equal((await ask('https://spel.test')).status, 401);
console.log('Accounts kloppen: inloggen, om de beurt spelen, botsing, oude versies, reddingscode, Face ID, profielen, uitloggen en verwijderen.');
