// Accounts for Kattentuin: a name, a password and one save that goes along to every device. Separate from the leaderboard.
//
// The password never comes here. The phone turns it into a key (PBKDF2, account.mjs) and only that key is sent; this
// server keeps a salted hash of it. A save has a version: you can only write on top of the version you had, so two
// devices never overwrite each other by accident. Older saves stay for a while (versions).
// Face ID and Touch ID work with a passkey: the phone keeps the secret, this server only has the public half of it.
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

// Who is trying, without keeping the address: a code made with a secret that only lasts today.
async function visitorOf(db, request, now) {
  const day = new Date(now).toISOString().slice(0, 10);
  await db.prepare('INSERT INTO salts (day, salt) VALUES (?, ?) ON CONFLICT(day) DO NOTHING').bind(day, random(16)).run();
  return (await hash((await db.prepare('SELECT salt FROM salts WHERE day = ?').bind(day).first()).salt + (request.headers.get('CF-Connecting-IP') || ''))).slice(0, 32);
}
// Nothing stays longer than it is needed: attempts and secrets a day, the rocket until its week is closed.
const sweep = (db, now) => db.batch([db.prepare('DELETE FROM tries WHERE since < ?').bind(now - 1440 * minute), db.prepare('DELETE FROM salts WHERE day < ?').bind(new Date(now).toISOString().slice(0, 10)),
  ...(now >= rocket.closed ? [db.prepare('DELETE FROM together WHERE week = ?').bind(rocket.week)] : [])]);

// ---------- Passkeys ----------
const bytes = text => Uint8Array.from(atob(String(text).replace(/-/g, '+').replace(/_/g, '/')), letter => letter.charCodeAt(0));
const goodId = id => typeof id === 'string' && /^[\w-]{16,700}$/.test(id);
// What the phone signed has to be about this game and about a question that was asked just now, and only once.
async function question(db, clientData, type, origin, now) {
  let data;
  try { data = JSON.parse(new TextDecoder().decode(bytes(clientData))); } catch { throw new Refused(400, 'passkey'); }
  if (data.type !== type || data.origin !== origin || typeof data.challenge !== 'string') throw new Refused(403, 'passkey');
  const {meta} = await db.prepare('DELETE FROM challenges WHERE id = ? AND since > ?').bind(data.challenge, now - 10 * minute).run();
  if (!meta.changes) throw new Refused(403, 'late');
}
const kinds = {'-7': [{name: 'ECDSA', namedCurve: 'P-256'}, {name: 'ECDSA', hash: 'SHA-256'}], '-257': [{name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256'}, {name: 'RSASSA-PKCS1-v1_5'}]};
// ECDSA comes as two numbers in a DER wrapping; Web Crypto wants them plain, 32 bytes each.
function plain(der) {
  const out = new Uint8Array(64);
  let at = der[1] & 128 ? 3 : 2;
  for (const end of [32, 64]) {
    const size = der[at + 1], number = der.slice(at + 2, at + 2 + size).slice(-32);
    if (der[at] !== 2 || !number.length) throw new Refused(403, 'passkey');
    out.set(number, end - number.length);
    at += 2 + size;
  }
  return out;
}
async function passkeyOwner(db, {id, clientData, authData, signature}, origin, now) {
  if (!goodId(id)) throw new Refused(400, 'passkey');
  await question(db, clientData, 'webauthn.get', origin, now);
  const row = await db.prepare('SELECT account, public, alg FROM passkeys WHERE id = ?').bind(id).first();
  if (!row) throw new Refused(404, 'no-passkey');
  let good = false;
  try {
    const auth = bytes(authData), signed = new Uint8Array(auth.length + 32), [type, check] = kinds[row.alg];
    signed.set(auth);
    signed.set(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes(clientData))), auth.length);
    // Made for this address, with somebody there (1) who was recognised (4).
    const here = hex(auth.slice(0, 32)) === await hash(new URL(origin).hostname) && (auth[32] & 5) === 5;
    const key = await crypto.subtle.importKey('spki', bytes(row.public), type, false, ['verify']);
    good = here && await crypto.subtle.verify(check, key, row.alg === -7 ? plain(bytes(signature)) : bytes(signature), signed);
  } catch {}
  if (!good) throw new Refused(403, 'passkey');
  return row.account;
}

// ---------- Profiles ----------
// What a player shows to the others: the cat, a few numbers and the trophies. It belongs to a player of the leaderboard;
// that database is only read here. Nobody sees the id of a player, so you ask for the name with the score beside it.
function tidyProfile(raw) {
  const number = value => Number.isInteger(value) && value >= 0 && value < 1e6 ? value : 0;
  const trophies = Object.fromEntries(Object.entries(raw?.trophies || {}).filter(([id, tier]) => /^[a-z0-9-]{2,24}$/.test(id) && [1, 2, 3].includes(tier)).slice(0, 60));
  return {cat: /^[a-z0-9-]{1,40}$/.test(raw?.cat) ? raw.cat : 'miso', level: number(raw?.level), cats: number(raw?.cats), pass: number(raw?.pass), trophies};
}
async function playerOf(rank, {name, board, score}) {
  if (typeof name !== 'string' || !name || name.length > 24 || typeof score !== 'number') return '';
  const {results} = await rank.prepare('SELECT p.id, (SELECT COALESCE(SUM(points), 0) FROM scores WHERE player = p.id) AS puzzel FROM players p WHERE p.name = ? LIMIT 20').bind(name).all();
  if (results.length < 2) return results[0]?.id || '';
  for (const row of results) {
    const games = (await rank.prepare('SELECT game, points FROM game_scores WHERE player = ?').bind(row.id).all()).results, points = game => games.find(item => item.game === game)?.points || 0;
    const now = board === 'puzzel' ? row.puzzel : board === 'algemeen' ? row.puzzel + games.reduce((sum, item) => sum + item.points, 0) : points(board);
    if (now === score) return row.id;
  }
  return '';
}

// ---------- The rocket everybody fills together (vuurpijl.mjs in the game has the rules) ----------
// Only what everybody did per day is kept here, and it only goes up. Two devices of one player never undo each other.
const rocket = {week: '2026-12-28', opens: '2026-12-28', last: '2027-01-03', goal: 275, closed: Date.parse('2027-01-11T00:00:00+01:00')};
const rocketKinds = {'s-dag': 3, 's-week': 13, puzzle: 400, 'tuin-gaaf': 400, 'hoeve-lever': 400, 'hoeve-oogst': 5000, 'hoeve-dier': 5000, 'hoeve-maak': 5000, 'blokken-punten': 1e6, 'blokken-rijen': 5000,
  'renner-run': 1e5, 'renner-vis': 2e4, 'bus-levels': 400, 'bus-gaafst': 400, 'post-punten': 1e6, 'post-rij': 2000};
const dutchDay = now => new Intl.DateTimeFormat('en-CA', {timeZone: 'Europe/Amsterdam', year: 'numeric', month: '2-digit', day: '2-digit'}).format(new Date(now));
function mergeDay(old, raw, day, now) {
  const next = {...old};
  for (const [kind, most] of Object.entries(rocketKinds)) { const n = Math.floor(Number(raw?.[kind])); if (n > 0 && n > (next[kind] || 0)) next[kind] = Math.min(most, n); }
  // The puzzles one by one, with their moment: together they are one chain of the whole group.
  const links = new Map((old.keten || []).map(link => [link[0], link]));
  for (const link of Array.isArray(raw?.keten) ? raw.keten.slice(-150) : []) {
    const at = Math.floor(Number(link?.[0]));
    if (at > 0 && at * 1000 <= now + 10 * minute && dutchDay(at * 1000) === day && !links.has(at)) links.set(at, [at, link[1] ? 1 : 0]);
  }
  // And the scores of the rounds of the Blokkendoos: two players look for two that are close together.
  const rounds = new Set([...(old.rondes || []), ...(Array.isArray(raw?.rondes) ? raw.rondes.slice(-60) : []).map(score => Math.floor(Number(score))).filter(score => score > 0 && score < 1e6)]);
  if (rounds.size) next.rondes = [...rounds].sort((a, b) => a - b).slice(-60);
  if (links.size) next.keten = [...links.values()].sort((a, b) => a[0] - b[0]).slice(-150);
  return next;
}
async function rocketTurn(db, rank, input, now) {
  const {token, days} = input, player = typeof token === 'string' && /^[a-f0-9]{32}$/.test(token) ? await hash(token) : '', today = dutchDay(now);
  if (!player || !await rank.prepare('SELECT 1 AS yes FROM players WHERE id = ?').bind(player).first()) throw new Refused(404, 'no-player');
  if (today < rocket.week || now >= rocket.closed) throw new Refused(410, 'closed');
  const rows = async () => (await db.prepare('SELECT player, day, body, saved FROM together WHERE week = ?').bind(rocket.week).all()).results;
  let all = await rows();
  const put = db.prepare('INSERT INTO together (week, player, day, body, saved) VALUES (?1, ?2, ?3, ?4, ?5) ON CONFLICT(week, player, day) DO UPDATE SET body = ?4, saved = ?5'), writes = [];
  for (const [day, raw] of Object.entries(days || {}).slice(0, 7)) {
    if (!/^\d{4}-\d\d-\d\d$/.test(day) || day < rocket.week || day > rocket.last || day > today) continue;
    const old = JSON.parse(all.find(row => row.player === player && row.day === day)?.body || '{}'), next = mergeDay(old, raw, day, now);
    if (JSON.stringify(next) !== JSON.stringify(old)) writes.push(put.bind(rocket.week, player, day, JSON.stringify(next), now));
  }
  if (writes.length) await db.batch(writes);
  // Who takes part today is settled with the first visit of the day: everybody who was there in the last two days.
  if (today >= rocket.opens && today <= rocket.last && !all.some(row => row.player === '*' && row.day === today)) {
    // On the first day everybody on the leaderboard is in.
    const since = now - 2 * 1440 * minute, players = (await rank.prepare('SELECT id FROM players').all()).results.map(row => row.id), seen = today === rocket.opens ? players : (await db.prepare('SELECT player FROM profiles WHERE saved > ?1 UNION SELECT player FROM together WHERE week = ?2 AND saved > ?1 AND player <> ?3').bind(since, rocket.week, '*').all()).results.map(row => row.player);
    const known = new Set(players), roster = [...new Set([player, ...seen])].filter(id => known.has(id)).sort().slice(0, 60);
    await db.prepare('INSERT INTO together (week, player, day, body, saved) VALUES (?, ?, ?, ?, ?) ON CONFLICT DO NOTHING').bind(rocket.week, '*', today, JSON.stringify(roster), now).run();
    all = [];
  }
  if (writes.length || !all.length) all = await rows();
  // Nobody gets to see the id of a player: each one has a short name for this week only.
  const rosters = all.filter(row => row.player === '*').sort((a, b) => a.day < b.day ? -1 : 1), ids = [...new Set([...all.filter(row => row.player !== '*').map(row => row.player), ...rosters.flatMap(row => JSON.parse(row.body)), player])];
  const short = new Map(await Promise.all(ids.map(async id => [id, (await hash(rocket.week + id)).slice(0, 8)]))), marks = ids.map(() => '?').join();
  const names = new Map((await rank.prepare('SELECT id, name FROM players WHERE id IN (' + marks + ')').bind(...ids).all()).results.map(row => [row.id, row.name]));
  const cats = new Map((await db.prepare('SELECT player, body FROM profiles WHERE player IN (' + marks + ')').bind(...ids).all()).results.map(row => [row.player, JSON.parse(row.body).cat]));
  const tallies = {};
  for (const row of all) if (row.player !== '*') (tallies[short.get(row.player)] ||= {})[row.day] = JSON.parse(row.body);
  // Nobody gets to see when somebody played. For the chain only the order counts, so a moment becomes its place in the row.
  for (const day of new Set(all.map(row => row.day))) {
    const lines = Object.values(tallies).map(days => days[day]).filter(line => line?.keten), order = [...new Set(lines.flatMap(line => line.keten.map(([at]) => at)))].sort((a, b) => a - b);
    for (const line of lines) line.keten = line.keten.map(([at, good]) => [order.indexOf(at) + 1, good]);
  }
  return {today, me: short.get(player), goal: rocket.goal, members: ids.filter(id => names.has(id)).map(id => ({id: short.get(id), name: names.get(id), cat: cats.get(id) || 'miso'})),
    rosters: Object.fromEntries(rosters.map(row => [row.day, JSON.parse(row.body).map(id => short.get(id)).filter(Boolean)])), days: tallies};
}

async function newSession(db, account, now) {
  const token = random(32);
  await db.batch([
    db.prepare('INSERT INTO sessions (token, account, created) VALUES (?, ?, ?)').bind(await hash(token), account, now),
    db.prepare('DELETE FROM sessions WHERE account = ?1 AND token NOT IN (SELECT token FROM sessions WHERE account = ?1 ORDER BY created DESC LIMIT ?2)').bind(account, keepSessions)
  ]);
  return token;
}
async function whose(db, request, now) {
  const token = /^Bearer ([a-f0-9]{64})$/.exec(request.headers.get('Authorization') || '')?.[1];
  const row = token && await db.prepare('SELECT account, created FROM sessions WHERE token = ?').bind(await hash(token)).first();
  // Half a year not used: signed out. Used again after a week: the half year starts again.
  if (row && now - row.created > 180 * 1440 * minute) { await db.prepare('DELETE FROM sessions WHERE token = ?').bind(await hash(token)).run(); throw new Refused(401, 'signed-out'); }
  if (!row) throw new Refused(401, 'signed-out');
  if (now - row.created > 7 * 1440 * minute) await db.prepare('UPDATE sessions SET created = ? WHERE token = ?').bind(now, await hash(token)).run();
  return {account: row.account, token};
}
async function welcome(db, row, now) {
  const save = await saveOf(db, row.id), key = await db.prepare('SELECT 1 AS yes FROM passkeys WHERE account = ? LIMIT 1').bind(row.id).first();
  return {name: row.name, token: await newSession(db, row.id, now), version: 0, password: row.pass !== '-', passkey: !!key, ...(save ? {save: about(save)} : {})};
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

export async function handle(request, db, now = Date.now(), origin = '', rank = null) {
  const url = new URL(request.url), what = request.method + ' ' + url.pathname.replace(/^.*\/account(?=\/)/, ''), quarter = 15 * minute;
  if (what === 'POST /new') {
    const {name, key, recover} = await readJson(request), visitor = 'new:' + await visitorOf(db, request, now);
    if (!goodName(name) || !goodKey(key) || !goodKey(recover)) throw new Refused(400, 'name');
    await mayTry(db, visitor, 10, 1440 * minute, now);
    const id = random(16), salt = random(16);
    const {meta} = await db.prepare('INSERT INTO accounts (id, name, name_key, salt, pass, recover, created) VALUES (?, ?, ?, ?, ?, ?, ?) ON CONFLICT(name_key) DO NOTHING')
      .bind(id, name, nameKey(name), salt, await hash(salt + key), await hash(salt + recover), now).run();
    if (!meta.changes) throw new Refused(409, 'taken');
    await tried(db, visitor, 1440 * minute, now);
    return {name, token: await newSession(db, id, now), version: 0, password: true};
  }
  if (what === 'POST /login' || what === 'POST /reset') {
    const {name, key, recover, nextRecover} = await readJson(request), reset = what === 'POST /reset';
    if (!goodName(name) || !goodKey(key) || (reset && (!goodKey(recover) || !goodKey(nextRecover)))) throw new Refused(403, 'wrong');
    // Ten times for one visitor, so nobody can shut somebody else out. And a wide limit for all visitors together.
    const wide = 'login:' + nameKey(name), door = wide + ':' + await visitorOf(db, request, now);
    await mayTry(db, door, 10, quarter, now);
    await mayTry(db, wide, 200, quarter, now);
    const row = await db.prepare('SELECT * FROM accounts WHERE name_key = ?').bind(nameKey(name)).first();
    const salt = row?.salt || 'nobody', ok = same(await hash(salt + (reset ? recover : key)), (reset ? row?.recover : row?.pass) || '-');
    if (!row || !ok) { await tried(db, door, quarter, now); await tried(db, wide, quarter, now); throw new Refused(403, 'wrong'); }
    // A new password with the rescue code: every device has to sign in again, and the code is used up.
    if (reset) await db.batch([db.prepare('UPDATE accounts SET pass = ?, recover = ? WHERE id = ?').bind(await hash(salt + key), await hash(salt + nextRecover), row.id),
      db.prepare('DELETE FROM sessions WHERE account = ?').bind(row.id)]);
    await db.prepare('DELETE FROM tries WHERE what = ?').bind(door).run();
    return welcome(db, row, now);
  }
  if (what === 'POST /passkey/ask') {
    const challenge = btoa(random(16)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
    await db.batch([db.prepare('DELETE FROM challenges WHERE since < ?').bind(now - 10 * minute), db.prepare('INSERT INTO challenges (id, since) VALUES (?, ?)').bind(challenge, now)]);
    return {challenge};
  }
  if (what === 'POST /passkey/login') {
    const account = await passkeyOwner(db, await readJson(request), origin, now);
    return welcome(db, await db.prepare('SELECT * FROM accounts WHERE id = ?').bind(account).first(), now);
  }
  // A passkey for a new account, or (signed in) one more for the account you have.
  if (what === 'POST /passkey/new') {
    const {name, id, publicKey, alg, clientData} = await readJson(request), mine = request.headers.has('Authorization') ? (await whose(db, request, now)).account : '';
    const visitor = 'new:' + await visitorOf(db, request, now);
    if (!goodId(id) || !kinds[alg] || typeof publicKey !== 'string' || (!mine && !goodName(name))) throw new Refused(400, 'passkey');
    await mayTry(db, visitor, 10, 1440 * minute, now);
    await question(db, clientData, 'webauthn.create', origin, now);
    try { await crypto.subtle.importKey('spki', bytes(publicKey), kinds[alg][0], false, ['verify']); } catch { throw new Refused(400, 'passkey'); }
    let account = mine, called = name;
    // Is the name taken, then it gets a number: nobody has to type it, so it only has to be unique.
    for (let tries = 0; !account && tries < 6; tries++) {
      const next = random(16);
      called = tries ? name.slice(0, 15) + '-' + (1000 + parseInt(random(2), 16) % 9000) : name;
      const {meta} = await db.prepare("INSERT INTO accounts (id, name, name_key, salt, pass, recover, created) VALUES (?, ?, ?, ?, '-', '-', ?) ON CONFLICT(name_key) DO NOTHING").bind(next, called, nameKey(called), random(16), now).run();
      if (meta.changes) account = next;
    }
    const added = account && await db.prepare('INSERT INTO passkeys (id, account, public, alg, created) VALUES (?, ?, ?, ?, ?) ON CONFLICT(id) DO NOTHING').bind(id, account, publicKey, alg, now).run();
    if (!added?.meta.changes) { if (!mine && account) await db.prepare('DELETE FROM accounts WHERE id = ?').bind(account).run(); throw new Refused(409, 'taken'); }
    await tried(db, visitor, 1440 * minute, now);
    return mine ? {} : {name: called, token: await newSession(db, account, now), version: 0, password: false, passkey: true};
  }

  if (what === 'POST /profile') {
    const {token, profile} = await readJson(request), player = typeof token === 'string' && /^[a-f0-9]{32}$/.test(token) ? await hash(token) : '';
    if (!player || !await rank.prepare('SELECT 1 AS yes FROM players WHERE id = ?').bind(player).first()) throw new Refused(404, 'no-player');
    await db.prepare('INSERT INTO profiles (player, body, saved) VALUES (?1, ?2, ?3) ON CONFLICT(player) DO UPDATE SET body = ?2, saved = ?3 WHERE body IS NOT ?2').bind(player, JSON.stringify(tidyProfile(profile)), now).run();
    return {};
  }
  if (what === 'POST /profile/see') {
    const player = await playerOf(rank, await readJson(request)), row = player && await db.prepare('SELECT body FROM profiles WHERE player = ?').bind(player).first();
    return {profile: row ? JSON.parse(row.body) : null};
  }

  if (what === 'POST /rocket') {
    let input;
    try { input = JSON.parse(new TextDecoder().decode(await readBody(request, 60000))) || {}; } catch (error) { throw error instanceof Refused ? error : new Refused(400, 'json'); }
    return rocketTurn(db, rank, input, now);
  }

  // Is this player on pause? Only who has the token of that player can ask it.
  if (what === 'POST /paused') {
    const {token} = await readJson(request), row = typeof token === 'string' && /^[a-f0-9]{32}$/.test(token) && await db.prepare('SELECT 1 AS yes FROM pauses WHERE player = ?').bind(await hash(token)).first();
    await sweep(db, now);
    return {paused: !!row};
  }

  // Away from the leaderboard: the name, the scores, the profile and the part in the rocket.
  if (what === 'POST /forget') {
    const {token} = await readJson(request), player = typeof token === 'string' && /^[a-f0-9]{32}$/.test(token) ? await hash(token) : '';
    if (!player) throw new Refused(400, 'player');
    await rank.batch([...['scores', 'game_scores', 'player_progress', 'game_days'].map(table => rank.prepare('DELETE FROM ' + table + ' WHERE player = ?').bind(player)), rank.prepare('DELETE FROM players WHERE id = ?').bind(player)]);
    const rosters = (await db.prepare("SELECT week, day, body FROM together WHERE player = '*'").all()).results.filter(row => row.body.includes(player));
    await db.batch([...['profiles', 'together', 'pauses'].map(table => db.prepare('DELETE FROM ' + table + ' WHERE player = ?').bind(player)),
      ...rosters.map(row => db.prepare("UPDATE together SET body = ? WHERE week = ? AND day = ? AND player = '*'").bind(JSON.stringify(JSON.parse(row.body).filter(id => id !== player)), row.week, row.day))]);
    return {};
  }

  const {account, token} = await whose(db, request, now);
  // Setting a player on pause: only for the owner of the game (table bosses), and never for himself.
  if (what === 'POST /players' || what === 'POST /pause') {
    if (!await db.prepare('SELECT 1 AS yes FROM bosses WHERE account = ?').bind(account).first()) throw new Refused(403, 'not-you');
    const input = await readJson(request), self = typeof input.token === 'string' ? await hash(input.token) : '';
    if (what === 'POST /pause') {
      if (typeof input.player !== 'string' || input.player === self || typeof input.on !== 'boolean' || !await rank.prepare('SELECT 1 AS yes FROM players WHERE id = ?').bind(input.player).first()) throw new Refused(400, 'player');
      await (input.on ? db.prepare('INSERT INTO pauses (player, since) VALUES (?, ?) ON CONFLICT(player) DO NOTHING').bind(input.player, now) : db.prepare('DELETE FROM pauses WHERE player = ?').bind(input.player)).run();
    }
    const since = new Map((await db.prepare('SELECT player, since FROM pauses').all()).results.map(row => [row.player, row.since]));
    const {results} = await rank.prepare('SELECT id, name FROM players ORDER BY name COLLATE NOCASE LIMIT 200').all();
    return {players: results.filter(row => row.id !== self).map(row => ({id: row.id, name: row.name, since: since.get(row.id) || 0}))};
  }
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
  // An account made with Face ID has no password yet. This adds one, for a device without.
  if (what === 'POST /password') {
    const {key, recover} = await readJson(request), row = await db.prepare('SELECT salt FROM accounts WHERE id = ?').bind(account).first();
    if (!goodKey(key) || !goodKey(recover)) throw new Refused(400, 'wrong');
    const {meta} = await db.prepare("UPDATE accounts SET pass = ?, recover = ? WHERE id = ? AND pass = '-'").bind(await hash(row.salt + key), await hash(row.salt + recover), account).run();
    if (!meta.changes) throw new Refused(409, 'taken');
    return {};
  }
  if (what === 'POST /delete') {
    const input = await readJson(request), {key} = input, row = await db.prepare('SELECT salt, pass, name_key FROM accounts WHERE id = ?').bind(account).first(), door = 'delete:' + row.name_key;
    await mayTry(db, door, 10, quarter, now);
    const sure = input.signature ? await passkeyOwner(db, input, origin, now) === account : goodKey(key) && same(await hash(row.salt + key), row.pass);
    if (!sure) { await tried(db, door, quarter, now); throw new Refused(403, 'wrong'); }
    await db.batch([...['saves', 'versions', 'sessions', 'passkeys'].map(table => db.prepare('DELETE FROM ' + table + ' WHERE account = ?').bind(account)), db.prepare('DELETE FROM accounts WHERE id = ?').bind(account)]);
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
      const answer = await handle(request, env.DB, Date.now(), env.GAME_ORIGIN, env.RANK);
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
