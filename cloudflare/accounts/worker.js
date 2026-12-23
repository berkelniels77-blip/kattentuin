// Accounts for Kattentuin: a name, a password and one save that goes along to every device. Separate from the leaderboard.
//
// The password never comes here. The phone turns it into a key (PBKDF2, account.mjs) and only that key is sent; this
// server keeps a salted hash of it. A save has a version: you can only write on top of the version you had, so two
// devices never overwrite each other by accident. Older saves stay for a while (versions).
const MB = 1024 * 1024, maxSave = 1.5 * MB, keepVersions = 8, keepSessions = 10, minute = 60000;
const hex = buffer => Array.from(new Uint8Array(buffer), byte => byte.toString(16).padStart(2, '0')).join('');
const hash = async text => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)));
const random = size => hex(crypto.getRandomValues(new Uint8Array(size)));
const same = (a, b) => { let diff = a.length ^ b.length; for (let i = 0; i < a.length && i < b.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i); return !diff; };
export const nameKey = name => name.normalize('NFKC').toLowerCase();
const goodName = name => typeof name === 'string' && /^[\p{L}\p{N}_-]{3,20}$/u.test(name);
const goodKey = key => typeof key === 'string' && /^[a-f0-9]{64}$/.test(key);
class Refused extends Error { constructor(status, code, more) { super(code); this.status = status; this.more = more; } }

async function readBody(request, limit) {
  const reader = request.body?.getReader(), parts = [];
  let size = 0;
  if (!reader) throw new Refused(400, 'empty');
  for (;;) {
    const {value, done} = await reader.read();
    if (done) break;
    if ((size += value.byteLength) > limit) { await reader.cancel(); throw new Refused(413, 'too-big'); }
    parts.push(value);
  }
  const all = new Uint8Array(size);
  let at = 0;
  for (const part of parts) { all.set(part, at); at += part.byteLength; }
  return all;
}
async function readJson(request) {
  try { return JSON.parse(new TextDecoder().decode(await readBody(request, 4000))) || {}; }
  catch (error) { throw error instanceof Refused ? error : new Refused(400, 'json'); }
}
// Counts attempts. Too many within the time: wait.
async function mayTry(db, what, most, time, now) {
  const row = await db.prepare('SELECT count, since FROM tries WHERE what = ?').bind(what).first();
  if (row && now - row.since < time && row.count >= most) throw new Refused(429, 'wait', {minutes: Math.ceil((row.since + time - now) / minute)});
}
const tried = (db, what, time, now) => db.prepare('INSERT INTO tries (what, count, since) VALUES (?1, 1, ?2) ' +
  'ON CONFLICT(what) DO UPDATE SET count = CASE WHEN ?2 - since < ?3 THEN count + 1 ELSE 1 END, since = CASE WHEN ?2 - since < ?3 THEN since ELSE ?2 END').bind(what, now, time).run();

async function newSession(db, account, now) {
  const token = random(32);
  await db.batch([
    db.prepare('INSERT INTO sessions (token, account, created) VALUES (?, ?, ?)').bind(await hash(token), account, now),
    db.prepare('DELETE FROM sessions WHERE account = ?1 AND token NOT IN (SELECT token FROM sessions WHERE account = ?1 ORDER BY created DESC LIMIT ?2)').bind(account, keepSessions)
  ]);
  return token;
}
async function whose(db, request) {
  const token = /^Bearer ([a-f0-9]{64})$/.exec(request.headers.get('Authorization') || '')?.[1];
  const row = token && await db.prepare('SELECT account FROM sessions WHERE token = ?').bind(await hash(token)).first();
  if (!row) throw new Refused(401, 'signed-out');
  return {account: row.account, token};
}
const about = row => ({version: row.version, card: JSON.parse(row.card), device: row.device, saved: row.saved});
const saveOf = (db, account) => db.prepare('SELECT version, card, device, saved FROM saves WHERE account = ?').bind(account).first();
function details(request) {
  let card = {};
  try { card = JSON.parse(decodeURIComponent(request.headers.get('X-Card') || '%7B%7D')); } catch {}
  const number = value => Number.isInteger(value) && value >= 0 && value < 1e9 ? value : 0;
  return {card: JSON.stringify({level: number(card?.level), coins: number(card?.coins)}), device: String(request.headers.get('X-Device') || '').replace(/[^\w ]/g, '').slice(0, 20),
    packed: request.headers.get('X-Packed') === '1' ? 1 : 0};
}

export async function handle(request, db, now = Date.now()) {
  const url = new URL(request.url), what = request.method + ' ' + url.pathname.replace(/^.*\/account(?=\/)/, ''), quarter = 15 * minute;
  if (what === 'POST /new') {
    const {name, key, recover} = await readJson(request), visitor = 'new:' + await hash('kattentuin' + (request.headers.get('CF-Connecting-IP') || ''));
    if (!goodName(name) || !goodKey(key) || !goodKey(recover)) throw new Refused(400, 'name');
    await mayTry(db, visitor, 10, 1440 * minute, now);
    const id = random(16), salt = random(16);
    const {meta} = await db.prepare('INSERT INTO accounts (id, name, name_key, salt, pass, recover, created) VALUES (?, ?, ?, ?, ?, ?, ?) ON CONFLICT(name_key) DO NOTHING')
      .bind(id, name, nameKey(name), salt, await hash(salt + key), await hash(salt + recover), now).run();
    if (!meta.changes) throw new Refused(409, 'taken');
    await tried(db, visitor, 1440 * minute, now);
    return {name, token: await newSession(db, id, now), version: 0};
  }
  if (what === 'POST /login' || what === 'POST /reset') {
    const {name, key, recover, nextRecover} = await readJson(request), reset = what === 'POST /reset';
    if (!goodName(name) || !goodKey(key) || (reset && (!goodKey(recover) || !goodKey(nextRecover)))) throw new Refused(403, 'wrong');
    const door = 'login:' + nameKey(name);
    await mayTry(db, door, 10, quarter, now);
    const row = await db.prepare('SELECT * FROM accounts WHERE name_key = ?').bind(nameKey(name)).first();
    const salt = row?.salt || 'nobody', ok = same(await hash(salt + (reset ? recover : key)), (reset ? row?.recover : row?.pass) || '-');
    if (!row || !ok) { await tried(db, door, quarter, now); throw new Refused(403, 'wrong'); }
    // A new password with the rescue code: every device has to sign in again, and the code is used up.
    if (reset) await db.batch([db.prepare('UPDATE accounts SET pass = ?, recover = ? WHERE id = ?').bind(await hash(salt + key), await hash(salt + nextRecover), row.id),
      db.prepare('DELETE FROM sessions WHERE account = ?').bind(row.id)]);
    await db.prepare('DELETE FROM tries WHERE what = ?').bind(door).run();
    const save = await saveOf(db, row.id);
    return {name: row.name, token: await newSession(db, row.id, now), version: 0, ...(save ? {save: about(save)} : {})};
  }

  const {account, token} = await whose(db, request);
  if (what === 'GET /state') { const save = await saveOf(db, account); return save ? about(save) : {version: 0}; }
  if (what === 'GET /save') {
    const id = Number(url.searchParams.get('old')) || 0;
    const row = await (id ? db.prepare('SELECT 0 AS version, body, packed FROM versions WHERE account = ? AND id = ?').bind(account, id) : db.prepare('SELECT version, body, packed FROM saves WHERE account = ?').bind(account)).first();
    if (!row) throw new Refused(404, 'nothing');
    return new Response(new Uint8Array(row.body), {headers: {'Content-Type': 'application/octet-stream', 'X-Version': String(row.version), 'X-Packed': String(row.packed)}});
  }
  if (what === 'PUT /save') {
    const base = Number(url.searchParams.get('base')), spare = url.searchParams.has('spare'), {card, device, packed} = details(request);
    if (!Number.isInteger(base) || base < 0) throw new Refused(400, 'base');
    const body = await readBody(request, maxSave);
    if (!body.byteLength) throw new Refused(400, 'empty');
    const tidy = () => db.prepare('DELETE FROM versions WHERE account = ?1 AND id NOT IN (SELECT id FROM versions WHERE account = ?1 ORDER BY id DESC LIMIT ?2)').bind(account, keepVersions).run();
    // Not the save itself, only something to fall back on: the progress of a device that chose the other one.
    if (spare) {
      await db.prepare('INSERT INTO versions (account, body, packed, card, device, saved) VALUES (?, ?, ?, ?, ?, ?)').bind(account, body, packed, card, device, now).run();
      await tidy();
      return {};
    }
    if (!base) {
      const {meta} = await db.prepare('INSERT INTO saves (account, version, body, packed, card, device, saved) VALUES (?, 1, ?, ?, ?, ?, ?) ON CONFLICT(account) DO NOTHING').bind(account, body, packed, card, device, now).run();
      if (meta.changes) return {version: 1};
    } else {
      // The last save of an earlier day stays, and so does one that is replaced on purpose (keep).
      const day = Math.floor(now / 86400000) * 86400000, keep = url.searchParams.has('keep') ? 1 : 0;
      const [copy, put] = await db.batch([
        db.prepare('INSERT INTO versions (account, body, packed, card, device, saved) SELECT account, body, packed, card, device, saved FROM saves WHERE account = ? AND version = ? AND (saved < ? OR ? = 1)').bind(account, base, day, keep),
        db.prepare('UPDATE saves SET version = version + 1, body = ?, packed = ?, card = ?, device = ?, saved = ? WHERE account = ? AND version = ?').bind(body, packed, card, device, now, account, base)
      ]);
      if (copy.meta.changes) await tidy();
      if (put.meta.changes) return {version: base + 1};
    }
    const save = await saveOf(db, account);
    throw new Refused(409, 'newer', save ? about(save) : {version: 0});
  }
  if (what === 'GET /old') {
    const {results} = await db.prepare('SELECT id, card, device, saved FROM versions WHERE account = ? ORDER BY id DESC').bind(account).all();
    return {old: results.map(row => ({id: row.id, card: JSON.parse(row.card), device: row.device, saved: row.saved}))};
  }
  if (what === 'POST /logout') { await db.prepare('DELETE FROM sessions WHERE token = ?').bind(await hash(token)).run(); return {}; }
  if (what === 'POST /delete') {
    const {key} = await readJson(request), row = await db.prepare('SELECT salt, pass, name_key FROM accounts WHERE id = ?').bind(account).first(), door = 'login:' + row.name_key;
    await mayTry(db, door, 10, quarter, now);
    if (!goodKey(key) || !same(await hash(row.salt + key), row.pass)) { await tried(db, door, quarter, now); throw new Refused(403, 'wrong'); }
    await db.batch([...['saves', 'versions', 'sessions'].map(table => db.prepare('DELETE FROM ' + table + ' WHERE account = ?').bind(account)), db.prepare('DELETE FROM accounts WHERE id = ?').bind(account)]);
    return {};
  }
  throw new Refused(404, 'route');
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin'), headers = {'Cache-Control': 'no-store', Vary: 'Origin', 'X-Content-Type-Options': 'nosniff'};
    if (origin && origin !== env.GAME_ORIGIN) return Response.json({error: 'origin'}, {status: 403, headers});
    if (origin) Object.assign(headers, {'Access-Control-Allow-Origin': origin, 'Access-Control-Expose-Headers': 'X-Version, X-Packed'});
    if (request.method === 'OPTIONS') return new Response(null, {status: 204, headers: {...headers, 'Access-Control-Allow-Methods': 'GET, POST, PUT', 'Access-Control-Allow-Headers': 'Authorization, Content-Type, X-Card, X-Device, X-Packed', 'Access-Control-Max-Age': '7200'}});
    try {
      const answer = await handle(request, env.DB);
      if (!(answer instanceof Response)) return Response.json(answer, {headers});
      for (const [name, value] of Object.entries(headers)) answer.headers.set(name, value);
      return answer;
    } catch (error) {
      if (error instanceof Refused) return Response.json({error: error.message, ...error.more}, {status: error.status, headers});
      console.error(JSON.stringify({message: 'account', error: String(error?.stack || error)}));
      return Response.json({error: 'server'}, {status: 500, headers});
    }
  }
};
