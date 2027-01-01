// The screens of your account: signing up and in, the rescue code, and choosing when two devices both went on.
// The work itself is in account.mjs.
import {addPasskey, addPassword, bringBack, canPasskey, choose, forgetPlayer, look, note, older, passkeyName, passkeySignIn, passkeySignUp, pausePlayer, players, readyPasskey, removeAccount, reset, signIn, signOut, signUp, status, watch} from './account.mjs';

const $ = id => document.getElementById(id);
const el = (tag, className, content) => { const node = document.createElement(tag); if (className) node.className = className; if (content !== undefined) node.textContent = content; return node; };
const problems = {
  taken: 'Deze naam is al bezet. Kies een andere.', wrong: 'De naam of het wachtwoord klopt niet.', name: 'Gebruik 3 tot 20 letters of cijfers, zonder spaties.', offline: 'Geen verbinding. Probeer het zo nog eens.',
  short: 'Kies een wachtwoord van minstens 8 tekens.', code: 'De naam of de reddingscode klopt niet.', 'signed-out': 'Je bent uitgelogd. Log opnieuw in.',
  stopped: 'Dat is gestopt. Tik nog een keer om het opnieuw te proberen.', 'no-passkey': 'Hier hoort geen account meer bij. Maak een nieuw account.', 'has-passkey': 'Dat staat hier al aan.', late: 'Dat duurde te lang. Probeer het nog eens.'
};
const say = error => error.code === 'wait' ? 'Te vaak geprobeerd. Wacht ' + error.more.minutes + ' minuten.' : problems[error.code] || 'Dat lukte niet. Probeer het nog eens.';
const when = time => new Intl.DateTimeFormat(globalThis.Language?.locale || 'nl-NL', {weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'}).format(time);
const amount = value => (value || 0).toLocaleString(globalThis.Language?.locale || 'nl-NL');

// card(): how far this device is. home(): is the home screen in view, with nothing on top of it?
// nickname(): the name on the leaderboard, to begin with.
export function initAccount({card, home, nickname, forgotten}) {
  const dialog = $('account-dialog'), body = $('account-body'), title = $('account-title');
  let view = '', rescue = '', after = null, face = false;
  const fresh = () => card().level <= 1 && card().coins < 60;
  function show(name, ...nodes) { view = name; body.replaceChildren(...nodes); }
  const button = (label, run, className = 'big') => { const node = el('button', className, label); node.type = 'button'; node.onclick = run; return node; };
  const error = text => { const node = body.querySelector('.account-error'); if (node) node.textContent = text; };
  // Runs something that takes a moment. The button waits along.
  async function busy(node, run, fail = say) {
    const label = node.textContent;
    node.disabled = true; node.textContent = 'Even wachten…'; error('');
    try { await run(); } catch (problem) { error(fail(problem)); } finally { if (node.isConnected) { node.disabled = false; node.textContent = label; } }
  }
  function field(label, name, type, complete, more = {}) {
    const row = el('label', 'account-field'), input = Object.assign(el('input'), {name, type, autocomplete: complete, required: true, ...more});
    input.setAttribute('autocapitalize', 'none');
    input.spellcheck = false;
    row.append(el('span', '', label), input);
    return row;
  }
  function form(label, fields, run) {
    const node = el('form', 'account-form'), go = el('button', 'big', label), values = () => Object.fromEntries(new FormData(node));
    node.append(...fields, Object.assign(el('p', 'account-error'), {role: 'alert'}), go);
    node.onsubmit = event => { event.preventDefault(); busy(go, () => run(values()), node.fail || say); };
    return node;
  }
  const tabs = now => { const row = el('div', 'tabs'); row.append(...[['new', 'Nieuw account'], ['in', 'Inloggen']].map(([id, label]) => { const tab = button(label, () => id === 'new' ? start() : signInView(), ''); tab.setAttribute('aria-pressed', String(id === now)); return tab; })); return row; };
  const strong = password => { if (password.length < 8) throw {code: 'short'}; };

  // With Face ID or Touch ID there is nothing to type. A name and a password stay possible.
  const letters = () => (nickname() || '').normalize('NFKC').replace(/[^\p{L}\p{N}_-]/gu, '').slice(0, 20), ownName = () => letters().length > 2 ? letters() : 'Speler';
  const quick = (label, run) => { const node = button(label, () => busy(node, async () => { await run(); draw(); })); return node; };
  function faceView() {
    title.textContent = 'Account';
    readyPasskey().catch(() => {});
    const inside = quick('Log in met ' + passkeyName(), () => passkeySignIn(card(), fresh()));
    inside.className = 'quiet';
    show('face', el('p', 'account-lead', 'Speel om de beurt op je telefoon en je iPad. Je katten, muntjes en levels gaan mee, en je raakt niets kwijt.'),
      quick('Maak account met ' + passkeyName(), () => passkeySignUp(ownName(), card())), inside, el('p', 'account-error'),
      button('Liever met naam en wachtwoord', signInView, 'link'));
  }
  const toFace = () => face ? [button('Liever met ' + passkeyName(), faceView, 'link')] : [];
  function start() {
    title.textContent = 'Account';
    show('new', tabs('new'), el('p', 'account-lead', 'Speel om de beurt op je telefoon en je iPad. Je katten, muntjes en levels gaan mee, en je raakt niets kwijt.'),
      form('Maak account', [field('Naam', 'name', 'text', 'username', {maxLength: 20}), field('Wachtwoord', 'password', 'password', 'new-password', {minLength: 8})], async ({name, password}) => {
        name = name.trim();
        if (!/^[\p{L}\p{N}_-]{3,20}$/u.test(name)) throw {code: 'name'};
        strong(password);
        rescue = await signUp(name, password, card());
        codeView();
      }), ...toFace());
  }
  function signInView() {
    title.textContent = 'Account';
    show('in', tabs('in'), form('Log in', [field('Naam', 'name', 'text', 'username', {maxLength: 20}), field('Wachtwoord', 'password', 'password', 'current-password')], async ({name, password}) => { await signIn(name.trim(), password, card(), fresh()); draw(); }),
      button('Wachtwoord vergeten?', resetView, 'link'), ...toFace());
  }
  function resetView() {
    title.textContent = 'Nieuw wachtwoord';
    const node = form('Bewaar wachtwoord', [field('Naam', 'name', 'text', 'username', {maxLength: 20}), field('Reddingscode', 'code', 'text', 'off', {placeholder: 'ABCD-EFGH-JKLM'}), field('Nieuw wachtwoord', 'password', 'password', 'new-password', {minLength: 8})], async ({name, code, password}) => {
      strong(password);
      const done = await reset(name.trim(), code, password, card(), fresh());
      rescue = done.code;
      codeView(done.go);
    });
    node.fail = problem => problem.code === 'wrong' ? problems.code : say(problem);
    show('reset', el('p', 'account-lead', 'Vul de reddingscode in die je kreeg toen je het account maakte.'), node, button('Terug', signInView, 'link'));
  }
  // The only way back in without the password, so it is shown on its own.
  function codeView(go) {
    after = go || after;
    title.textContent = 'Je reddingscode';
    const code = el('p', 'account-code', rescue);
    code.translate = false;
    const done = button('Ik heb hem bewaard', () => busy(done, async () => { const go = after; after = null; rescue = ''; await go?.(); draw(); }));
    show('code', el('p', 'account-lead', 'Maak hier een schermafbeelding van. Vergeet je je wachtwoord, dan kom je alleen met deze code weer binnen.'), code, el('p', 'account-error'), done);
  }
  function side(name, info, time) {
    const box = el('div', 'account-side');
    box.append(el('strong', '', name), el('span', '', amount(info.level) + ' puzzels'), el('span', '', amount(info.coins) + ' muntjes'), ...(time ? [el('small', '', when(time))] : []));
    return box;
  }
  function clashView() {
    const {clash} = status(), sides = el('div', 'account-sides'), pick = here => event => busy(event.currentTarget, async () => { await choose(here); draw(); });
    title.textContent = 'Welke gaat verder?';
    const here = side('Dit apparaat', card()), there = side(clash.device || 'Je account', clash.card || {}, clash.saved);
    here.append(button('Kies deze', pick(true), 'big')); there.append(button('Kies deze', pick(false), 'big'));
    sides.append(here, there);
    show('clash', el('p', 'account-lead', 'Er is op twee apparaten gespeeld. De andere bewaren we bij Eerdere versies.'), sides, el('p', 'account-error'));
  }
  // For an account that was made with Face ID, and a device that does not have it.
  function passwordView() {
    title.textContent = 'Wachtwoord maken';
    const name = el('strong', '', status().account.name), lead = el('p', 'account-lead', 'Hiermee log je in op een apparaat zonder Face ID of Touch ID. Je naam is dan:'), box = el('div', 'account-me');
    name.translate = false;
    box.append(name);
    show('password', lead, box, form('Bewaar wachtwoord', [field('Wachtwoord', 'password', 'password', 'new-password', {minLength: 8})], async ({password}) => { strong(password); rescue = await addPassword(password); codeView(); }), button('Terug', accountView, 'link'));
  }
  function accountView() {
    const {account, state} = status(), box = el('div', 'account-me'), name = el('strong', '', account.name);
    name.translate = false;
    title.textContent = 'Account';
    box.append(name, Object.assign(el('span', 'account-state'), {role: 'status'}));
    const old = el('details', 'more'), list = el('ul', 'account-old');
    old.append(el('summary', '', 'Eerdere versies'), list);
    old.ontoggle = async () => {
      if (!old.open) return;
      list.replaceChildren(el('li', '', 'Even wachten…'));
      try {
        const items = await older();
        list.replaceChildren(...(items.length ? items.map(item => {
          const row = el('li'), info = el('div'), back = button('Zet terug', () => {
            if (back.dataset.sure) return busy(back, () => bringBack(item.id));
            back.dataset.sure = '1'; back.textContent = 'Zeker weten?';
          }, 'claim');
          info.append(el('strong', '', when(item.saved)), el('small', '', amount(item.card.level) + ' puzzels, ' + amount(item.card.coins) + ' muntjes'));
          row.append(info, back);
          return row;
        }) : [el('li', '', 'Nog geen. Elke dag bewaren we er één.')]));
      } catch (problem) { list.replaceChildren(el('li', '', say(problem))); }
    };
    // The other players with a switch: only the owner of the game gets this list from the server.
    const crew = el('section', 'account-crew'), mine = card().token;
    crew.hidden = true;
    const fill = found => {
      crew.hidden = !found.length;
      crew.replaceChildren(el('h3', '', 'Spelers'), ...found.map(({id, name, since}) => {
        const row = el('button', 'crew-row'), info = el('span', 'crew-text'), who = el('strong', '', name);
        row.type = 'button'; row.setAttribute('role', 'switch'); row.setAttribute('aria-checked', String(!!since));
        who.translate = false;
        info.append(who, el('small', '', since ? 'Op pauze sinds ' + (Date.now() - since > 43200000 ? when(since) : new Intl.DateTimeFormat('nl-NL', {hour: '2-digit', minute: '2-digit'}).format(since)) : 'Kan spelen'));
        row.append(info, el('span', 'crew-switch'));
        row.onclick = async () => {
          row.disabled = true; error('');
          try { fill((await pausePlayer(mine, id, !since)).players); } catch (problem) { row.disabled = false; error(say(problem)); }
        };
        return row;
      }));
    };
    players(mine).then(answer => fill(answer.players)).catch(() => {});
    const gone = el('details', 'more'), goneForm = account.password === false ? quick('Verwijder account', async () => { await removeAccount(); await offBoard(); })
      : form('Verwijder account', [field('Wachtwoord', 'password', 'password', 'current-password')], async ({password}) => { await removeAccount(password); await offBoard(); draw(); });
    const ways = [];
    if (face || account.passkey) readyPasskey().catch(() => {});
    if (face && !account.passkey) { const add = quick('Zet ' + passkeyName() + ' aan', addPasskey); add.className = 'quiet'; ways.push(add); }
    if (account.password === false) ways.push(button('Wachtwoord maken', passwordView, 'quiet'));
    gone.append(el('summary', '', 'Account verwijderen'), el('p', '', 'Dit wist je account met alle versies, en je naam, scores en profiel op het klassement. Wat op dit apparaat staat blijft staan.'), goneForm);
    show('me', box, el('p', 'account-lead', account.passkey ? 'Open het spel op je andere apparaat, ga naar Account en log daar ook in. Daarna ga je daar gewoon verder.' : 'Log op je andere apparaat in met dezelfde naam en hetzelfde wachtwoord. Daarna ga je daar gewoon verder.'), el('p', 'account-error'), crew, old, gone, ...ways,
      button('Uitloggen', event => busy(event.currentTarget, async () => { await signOut(); draw(); }), 'quiet'));
    paint();
  }
  const words = {ok: 'Alles is bewaard', busy: 'Bewaren…', offline: 'Wacht op internet', clash: 'Kies een versie', out: 'Log opnieuw in'};
  function paint() {
    const {account, state} = status(), short = $('account-state'), long = body.querySelector('.account-state');
    short.textContent = !account ? 'Speel op al je apparaten' : words[state] || words.ok;
    short.dataset.state = account ? state : '';
    if (long) { long.textContent = words[state] || words.ok; long.dataset.state = state; }
  }
  function draw() {
    const {account, clash} = status();
    if (rescue) return codeView();
    if (clash) clashView(); else if (account?.token) accountView(); else if (face && account?.passkey !== false) faceView(); else if (account) signInView(); else start();
  }
  // Privacy: what is kept, and a button that takes you off the leaderboard.
  const offBoard = async () => { const {token} = card(); if (token) { await forgetPlayer(token); forgotten(); } };
  const wipe = $('privacy-wipe'), wipeText = $('privacy-state');
  $('privacy-open').onclick = () => { $('help-dialog').close(); wipe.hidden = !card().token; wipe.disabled = false; delete wipe.dataset.sure; wipe.textContent = 'Wis mij van het klassement'; wipeText.textContent = ''; $('privacy-dialog').showModal(); };
  wipe.onclick = async () => {
    if (!wipe.dataset.sure) { wipe.dataset.sure = '1'; wipe.textContent = 'Zeker weten? Dit kan niet terug'; return; }
    wipe.disabled = true;
    try { await offBoard(); wipe.hidden = true; wipeText.textContent = 'Je bent van het klassement gewist.'; } catch (problem) { wipe.disabled = false; wipeText.textContent = say(problem); }
  };
  canPasskey().then(can => { face = can; });
  function open() { if (!dialog.open) { draw(); dialog.showModal(); } }
  $('account-open').onclick = () => { $('help-dialog').close(); open(); };
  watch(() => {
    paint();
    // Two devices went on: ask it as soon as you are at the home screen.
    if (status().clash) { if (dialog.open) { if (view !== 'clash' && !rescue) clashView(); } else if (home()) open(); }
    else if (dialog.open && view === 'clash') draw();
  });
  setInterval(() => { if (status().clash && !dialog.open && !document.hidden && home()) open(); }, 1500);
  // The page came back with the save of the other device.
  try {
    if (sessionStorage.getItem('kattentuin.fetched')) {
      sessionStorage.removeItem('kattentuin.fetched');
      const toast = el('div', 'sync-veil brief');
      toast.setAttribute('role', 'status');
      toast.append(el('span', '', 'Verder waar je gebleven was'));
      document.body.append(toast);
      setTimeout(() => toast.remove(), 2600);
    }
  } catch {}
  return {note: () => note(card()), look};
}
