// The account server: signing in, one save for all devices, never overwriting by accident, and the ways out.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import worker, {handle} from '../cloudflare/accounts/worker.js';
import {localD1} from './d1-local.mjs';

const db = localD1(readFileSync(new URL('../cloudflare/accounts/schema.sql', import.meta.url), 'utf8')), day = 86400000;
let now = Date.parse('2026-12-23T12:00:00Z');
async function call(what, {token, json, body, card = {level: 5, coins: 90}, device = 'iPad', ip = '1.2.3.4', packed = '1'} = {}) {
  const [method, path] = what.split(' ');
  const request = new Request('https://example.test/account' + path, {method, body: json ? JSON.stringify(json) : body, duplex: 'half',
    headers: {'CF-Connecting-IP': ip, 'X-Card': encodeURIComponent(JSON.stringify(card)), 'X-Device': device, 'X-Packed': packed, ...(token ? {Authorization: 'Bearer ' + token} : {})}});
  try { return await handle(request, db, now); } catch (error) { if (!error.status) throw error; return {status: error.status, error: error.message, ...error.more}; }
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
console.log('Accounts kloppen: inloggen, om de beurt spelen, botsing, oude versies, reddingscode, uitloggen en verwijderen.');
