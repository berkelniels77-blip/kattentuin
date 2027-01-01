// One save for all your devices. Every page of the game loads this first (start.mjs): it fetches what you did on your other
// device before the game begins, and sends what you do here. The screens are in account-ui.mjs, the server in
// cloudflare/accounts. Without an account nothing in here runs.
//
// The save is everything the game keeps on this device, except what belongs to the device itself (sound, dark mode).
// `version` is the save that we had last. Did only the other device go on, then that one comes here. Did both go on
// without knowing of each other, then the two are put together (samen.mjs). Only when that fails you choose (clash).
import {together} from './samen.mjs';

const root = new URL('./', import.meta.url), scope = 'kattentuin.v1.' + root.pathname, own = 'kattentuin.account';
const api = location.origin === 'https://berkelniels77-blip.github.io' ? 'https://kattentuin-accounts.kattentuin-berkelniels77.workers.dev/account' : new URL('api/account', root).href;
const extraKeys = ['kattentuin.nightmare.live.v1'], ofDevice = new Set(['.dark-mode', '.haptics-enabled', '.music-level', '.sound-level', '.sound-enabled']);

let account = load(), frozen = false, touched = false, firstTouch = 0, lastTouch = 0, lastInput = 0, sending = null, clashing = null, state = 'ok', checked = 0;
const watchers = new Set();
function load() { try { return JSON.parse(localStorage.getItem(own)); } catch { return null; } }
function keep(changes) {
  account = changes && {...account, ...changes};
  try { if (account) localStorage.setItem(own, JSON.stringify(account)); else localStorage.removeItem(own); } catch {}
}
function tell(next = state) { state = next; for (const run of watchers) run(); }
export const watch = run => { watchers.add(run); run(); };
export const status = () => ({account, state, clash: clashing});

// ---------- The save as one text ----------
const nameOf = key => key.startsWith(scope) ? '@' + key.slice(scope.length) : extraKeys.includes(key) ? key : null;
const belongs = key => { const name = nameOf(key); return name !== null && !ofDevice.has(name.slice(1)); };
export function snapshot() {
  const list = [];
  for (let i = 0; i < localStorage.length; i++) { const key = localStorage.key(i); if (belongs(key)) list.push([nameOf(key), localStorage.getItem(key)]); }
  return JSON.stringify(list.sort((a, b) => a[0] < b[0] ? -1 : 1));
}
function mark(text) {
  let a = 0xdeadbeef, b = 0x41c6ce57;
  for (let i = 0; i < text.length; i++) { const code = text.charCodeAt(i); a = Math.imul(a ^ code, 2654435761); b = Math.imul(b ^ code, 1597334677); }
  return text.length + '.' + (a >>> 0).toString(36) + (b >>> 0).toString(36);
}
function restore(text) {
  const list = JSON.parse(text);
  if (!Array.isArray(list) || !list.every(item => Array.isArray(item) && typeof item[0] === 'string' && typeof item[1] === 'string')) throw Error('save');
  const next = new Map(list.map(([name, value]) => [name.startsWith('@') ? scope + name.slice(1) : name, value]).filter(([key]) => belongs(key)));
  const before = JSON.parse(snapshot()).map(([name, value]) => [name.startsWith('@') ? scope + name.slice(1) : name, value]);
  const put = (gone, come) => { for (const [key] of gone) localStorage.removeItem(key); for (const [key, value] of come) localStorage.setItem(key, value); };
  // Does it not fit, then everything goes back as it was.
  try { put(before, next); } catch (error) { put(next, before); throw error; }
}
const zip = async (bytes, stream) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer());
async function pack(text) {
  const bytes = new TextEncoder().encode(text);
  return typeof CompressionStream === 'function' ? {body: await zip(bytes, new CompressionStream('gzip')), packed: 1} : {body: bytes, packed: 0};
}

// What this device and the server last had in common, small enough to keep here.
const shared = 'kattentuin.account.base';
async function remember(text) {
  try { const {body, packed} = await pack(text); let raw = ''; for (const byte of body) raw += String.fromCharCode(byte); if (packed) localStorage.setItem(shared, btoa(raw)); else localStorage.removeItem(shared); } catch { try { localStorage.removeItem(shared); } catch {} }
}
async function common() {
  try { const text = new TextDecoder().decode(await zip(Uint8Array.from(atob(localStorage.getItem(shared)), letter => letter.charCodeAt(0)), new DecompressionStream('gzip'))); return mark(text) === account.mark ? text : null; } catch { return null; }
}

// ---------- Talking to the server ----------
export async function ask(method, path, {json, body, headers = {}, time = 12000, raw = false, keepalive = false} = {}) {
  let answer;
  try {
    answer = await fetch(api + path, {method, keepalive: keepalive && (body?.byteLength || 0) < 60000, signal: AbortSignal.timeout(time), body: json ? JSON.stringify(json) : body, cache: 'no-store',
      headers: {...(account?.token ? {Authorization: 'Bearer ' + account.token} : {}), 'Content-Type': json ? 'application/json' : 'application/octet-stream', ...headers}});
  } catch { throw Object.assign(Error('offline'), {code: 'offline'}); }
  if (answer.ok) return raw ? answer : answer.json();
  const more = await answer.json().catch(() => ({}));
  if (answer.status === 401 && account) { keep({token: '', out: true}); tell('out'); }
  throw Object.assign(Error(more.error || 'server'), {code: more.error || 'server', more});
}
const device = /iPad|Macintosh.*Mobile/.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent)) ? 'iPad' : /iPhone/.test(navigator.userAgent) ? 'iPhone' : /Android/.test(navigator.userAgent) ? /Mobile/.test(navigator.userAgent) ? 'Android' : 'Tablet' : 'Computer';
const labels = packed => ({'X-Card': encodeURIComponent(JSON.stringify(account.card || {})), 'X-Device': device, 'X-Packed': String(packed)});
async function fetchSave(old) {
  const answer = await ask('GET', '/save' + (old ? '?old=' + old : ''), {raw: true, time: 20000}), bytes = new Uint8Array(await answer.arrayBuffer());
  return {text: new TextDecoder().decode(answer.headers.get('X-Packed') === '1' ? await zip(bytes, new DecompressionStream('gzip')) : bytes), version: Number(answer.headers.get('X-Version'))};
}

// ---------- To and fro ----------
const mine = text => !!account.played && mark(text) !== account.mark;
// From here on this page writes nothing any more: what it still has in mind is older than what was just put down.
function adopt({text, version}, reload) {
  restore(text);
  keep({version, mark: mark(text), played: false, sent: ''});
  remember(text);
  touched = false;
  if (!(typeof reload === 'function' ? reload() : reload)) return;
  frozen = true;
  try { sessionStorage.setItem('kattentuin.fetched', '1'); } catch {}
  location.reload();
}
async function send({over, last = false} = {}) {
  if (!account?.token || frozen || (clashing && over === undefined)) return;
  if (sending) return sending;
  const text = snapshot(), print = mark(text), began = Date.now();
  if (over === undefined && !mine(text)) { touched = false; return; }
  return sending = (async () => {
    touched = false;
    tell('busy');
    try {
      const {body, packed} = await pack(text);
      keep({sent: print});
      const {version} = await ask('PUT', '/save?base=' + (over ?? account.version) + (over === undefined ? '' : '&keep=1'), {body, headers: labels(packed), keepalive: last});
      keep({version, mark: print, played: lastInput > began, saved: Date.now()});
      remember(text);
      clashing = null;
      tell('ok');
    } catch (error) {
      touched = true;
      if (error.code === 'newer') await meet(error.more);
      else if (state !== 'out') tell('offline');
    } finally { sending = null; }
  })();
}
// The other device went on. reload: the game is already running with the old save.
async function meet(there, reload = true) {
  const text = snapshot();
  if (account.sent && account.sent !== account.mark) {
    // Perhaps it is our own save, of which the answer never arrived.
    const save = await fetchSave();
    if (mark(save.text) === account.sent) { keep({version: save.version, mark: account.sent, sent: ''}); tell('ok'); return; }
    if (!mine(text)) return adopt(save, reload);
  } else if (!mine(text)) return adopt(await fetchSave(), reload);
  try {
    const before = await common(), save = await fetchSave();
    // Both as they were stay among the older saves.
    for (const old of [save.text, text]) { const {body, packed} = await pack(old); await ask('PUT', '/save?base=0&spare=1', {body, headers: labels(packed)}); }
    await remember(save.text);
    // With what was played while we were waiting.
    restore(together(before, snapshot(), save.text));
    keep({version: save.version, mark: mark(save.text), played: true, sent: ''});
    touched = true;
    tell('ok');
    if (typeof reload === 'function' ? reload() : reload) { frozen = true; location.reload(); }
    return;
  } catch (error) { if (error.code) throw error; }
  clashing = {...there, here: account.card || {}};
  tell('clash');
}
export async function look(reload = true) {
  if (!account?.token || frozen || clashing || sending || !navigator.onLine) return;
  checked = Date.now();
  try {
    const there = await ask('GET', '/state', {time: 6000});
    if (sending) return;
    if (there.version > account.version) await meet(there, reload);
    else { if (state === 'offline') tell('ok'); if (touched || mine(snapshot())) await send(); }
  } catch (error) { if (state !== 'out') tell('offline'); }
}
// You choose which of the two goes on. The other one stays among the older saves.
export async function choose(here) {
  const there = clashing;
  if (!there) return;
  if (here) return send({over: there.version});
  const {body, packed} = await pack(snapshot());
  await ask('PUT', '/save?base=0&spare=1', {body, headers: labels(packed)});
  adopt(await fetchSave(), true);
}
// Only for the owner of the game: the other players, and setting one on pause.
export const players = token => ask('POST', '/players', {json: {token}});
export const pausePlayer = (token, player, on) => ask('POST', '/pause', {json: {token, player, on}});
// Away from the leaderboard, for good.
export const forgetPlayer = token => ask('POST', '/forget', {json: {token}});
export const older = async () => (await ask('GET', '/old')).old;
export async function bringBack(id) {
  const {text} = await fetchSave(id);
  await send();
  const {body, packed} = await pack(text), {version} = await ask('PUT', '/save?base=' + account.version + '&keep=1', {body, headers: labels(packed)});
  adopt({text, version}, true);
}

// ---------- Signing in ----------
const nameKey = name => name.normalize('NFKC').toLowerCase();
async function derive(secret, salt) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret.normalize('NFKC')), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({name: 'PBKDF2', hash: 'SHA-256', iterations: 600000, salt: new TextEncoder().encode(salt)}, base, 256);
  return Array.from(new Uint8Array(bits), byte => byte.toString(16).padStart(2, '0')).join('');
}
const keyOf = (name, password) => derive(password, 'kattentuin:' + nameKey(name)), rescueOf = (name, code) => derive(code.toUpperCase().replace(/[^A-Z0-9]/g, ''), 'kattentuin-redding:' + nameKey(name));
const newCode = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), byte => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[byte % 32]).join('').replace(/(.{4})(?=.)/g, '$1-');
// Back in the same account: then we still know which save this device had, and there is nothing to choose.
function enter({name, token, password = true, passkey = false}, card) {
  let before = account;
  try { before ||= JSON.parse(localStorage.getItem(own + '.last')); } catch {}
  const same = before?.name === name;
  account = null; clashing = null;
  keep({name, token, password, passkey, version: same ? before.version : 0, mark: same ? before.mark : '', sent: same ? before.sent : '', played: !same || before.played || mark(snapshot()) !== before.mark, card: card || {}});
}
function leave() {
  try { const {name, version, mark, sent, played} = account; localStorage.setItem(own + '.last', JSON.stringify({name, version, mark, sent, played})); } catch {}
  keep(null); clashing = null; tell('ok');
}
export async function signUp(name, password, card) {
  const code = newCode(), made = await ask('POST', '/new', {json: {name, key: await keyOf(name, password), recover: await rescueOf(name, code)}});
  enter(made, card);
  await send();
  return code;
}
// fresh: there is nothing on this device yet, so nothing to choose.
async function arrive(found, card, fresh) {
  enter(found, card);
  if (!found.save) return send();
  if (fresh) return adopt(await fetchSave(), true);
  if (found.save.version > account.version) return meet(found.save);
  await send();
  tell('ok');
}
export async function signIn(name, password, card, fresh) { await arrive(await ask('POST', '/login', {json: {name, key: await keyOf(name, password)}}), card, fresh); }
// ---------- Face ID and Touch ID ----------
// A passkey: the phone makes a secret that only opens with your face or finger. Apple and Google bring it along to your
// other devices by themselves. The server gets the public half, so there is nothing on it to steal.
const inText = buffer => btoa(String.fromCharCode(...new Uint8Array(buffer))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
const fromText = text => Uint8Array.from(atob(text.replace(/-/g, '+').replace(/_/g, '/')), letter => letter.charCodeAt(0));
let question = null;
export const canPasskey = async () => { try { return isSecureContext && !!navigator.credentials?.create && await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable(); } catch { return false; } };
export const passkeyName = () => device === 'iPhone' ? 'Face ID' : device === 'iPad' ? 'Face ID of Touch ID' : /^(Android|Tablet)$/.test(device) ? 'je vingerafdruk' : 'een toegangssleutel';
// The question of the server is fetched beforehand: Safari only shows Face ID right after a tap.
export function readyPasskey() {
  if (question && Date.now() - question.at < 8 * 60000) return question.wait;
  const wait = ask('POST', '/passkey/ask').then(answer => answer.challenge);
  question = {at: Date.now(), wait};
  wait.catch(() => { question = null; });
  return wait;
}
async function withPasskey(run) {
  const challenge = fromText(await readyPasskey());
  question = null;
  try { return await run(challenge); } catch (error) {
    if (error.code && typeof error.code === 'string') throw error;
    throw Object.assign(Error('passkey'), {code: error.name === 'InvalidStateError' ? 'has-passkey' : 'stopped'});
  }
}
const newPasskey = name => withPasskey(async challenge => {
  const {id, response} = await navigator.credentials.create({publicKey: {challenge, rp: {name: 'Kattentuin'}, user: {id: crypto.getRandomValues(new Uint8Array(16)), name, displayName: name}, pubKeyCredParams: [{type: 'public-key', alg: -7}, {type: 'public-key', alg: -257}],
    authenticatorSelection: {residentKey: 'required', userVerification: 'required'}, timeout: 120000}});
  return {name, id, publicKey: inText(response.getPublicKey()), alg: response.getPublicKeyAlgorithm(), clientData: inText(response.clientDataJSON)};
});
const usePasskey = () => withPasskey(async challenge => {
  const {id, response} = await navigator.credentials.get({publicKey: {challenge, userVerification: 'required', timeout: 120000}});
  return {id, clientData: inText(response.clientDataJSON), authData: inText(response.authenticatorData), signature: inText(response.signature)};
});
export async function passkeySignUp(name, card) { enter(await ask('POST', '/passkey/new', {json: await newPasskey(name)}), card); await send(); }
export async function passkeySignIn(card, fresh) { await arrive(await ask('POST', '/passkey/login', {json: await usePasskey()}), card, fresh); }
export async function addPasskey() { await ask('POST', '/passkey/new', {json: await newPasskey(account.name)}); keep({passkey: true}); tell(); }
export async function addPassword(password) {
  const code = newCode();
  await ask('POST', '/password', {json: {key: await keyOf(account.name, password), recover: await rescueOf(account.name, code)}});
  keep({password: true});
  return code;
}
export async function reset(name, code, password, card, fresh) {
  const next = newCode(), found = await ask('POST', '/reset', {json: {name, key: await keyOf(name, password), recover: await rescueOf(name, code), nextRecover: await rescueOf(name, next)}});
  return {code: next, go: () => arrive(found, card, fresh)};
}
export async function signOut() {
  await send();
  await ask('POST', '/logout').catch(() => {});
  leave();
}
export async function removeAccount(password) {
  await ask('POST', '/delete', {json: password ? {key: await keyOf(account.name, password)} : await usePasskey()});
  localStorage.removeItem(own + '.last');
  keep(null); clashing = null; tell('ok');
}
// How far you are, for the question which save goes on.
export function note(card) { if (account && JSON.stringify(card) !== JSON.stringify(account.card)) keep({card}); }

// ---------- Keeping watch ----------
let veil;
function cover(text) {
  veil?.remove();
  veil = null;
  if (!text) return;
  veil = document.createElement('div');
  veil.className = 'sync-veil';
  veil.setAttribute('role', 'status');
  veil.append(Object.assign(document.createElement('span'), {textContent: text}));
  document.body?.append(veil);
}
const within = (work, time) => Promise.race([work, new Promise(done => setTimeout(done, time))]);
export async function boot() {
  // Every write of the game passes here, so we know when there is something to send.
  const {setItem, removeItem} = Storage.prototype, spot = key => { if (account && belongs(String(key))) { touched = true; lastTouch = Date.now(); firstTouch ||= lastTouch; } };
  Storage.prototype.setItem = function (key, value) { if (this === localStorage) { if (frozen) return; spot(key); } return setItem.call(this, key, value); };
  Storage.prototype.removeItem = function (key) { if (this === localStorage) { if (frozen) return; spot(key); } return removeItem.call(this, key); };
  const input = () => { lastInput = Date.now(); if (account && !account.played) keep({played: true}); };
  addEventListener('pointerdown', input, {capture: true, passive: true});
  addEventListener('keydown', input, {capture: true});
  addEventListener('storage', event => { if (event.key === own) { account = load(); tell(account ? state : 'ok'); } });
  document.addEventListener('visibilitychange', async () => {
    if (!account?.token) return;
    if (document.hidden) return send({last: true});
    // Back again: first see what happened on the other device, before you tap anything.
    const late = setTimeout(() => cover('Even kijken…'), 250);
    await within(look(), 3000);
    clearTimeout(late);
    if (!frozen) cover('');
  });
  addEventListener('pagehide', () => { if (account?.token) send({last: true}); });
  addEventListener('online', () => look());
  setInterval(() => {
    if (!account?.token || document.hidden || clashing) return;
    const now = Date.now();
    if (touched && (now - lastTouch > 4000 || now - firstTouch > 20000)) { firstTouch = 0; send(); }
    else if (now - checked > 40000) look();
  }, 2000);
  if (!account?.token) return;
  let begun = false;
  const first = (async () => {
    if (!navigator.onLine) return;
    checked = Date.now();
    try {
      const there = await ask('GET', '/state', {time: 6000});
      if (there.version > account.version) await meet(there, () => begun);
      else if (mine(snapshot())) send();
      // Not in time: the game already began, then it starts again with the right save.
    } catch { if (state !== 'out') tell('offline'); }
  })();
  await within(first, 2600);
  begun = true;
}
