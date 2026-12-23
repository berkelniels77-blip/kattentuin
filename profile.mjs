// The profile of a player: the cat, how far they are and all their trophies. Yours comes from this device, that of
// somebody else from the server (cloudflare/accounts), where every player on the leaderboard puts one.
import {ask} from './account.mjs';
import {aim, countOf, doneText, inView, review, tiers, trophies, trophyArt, trophyOf} from './trophies.mjs';
import {enliven, loadCat} from './cat-life.mjs';
import {unlock} from './unlock.mjs';

const $ = id => document.getElementById(id);
const el = (tag, className, content) => { const node = document.createElement(tag); if (className) node.className = className; if (content !== undefined) node.textContent = content; return node; };
const amount = value => (value || 0).toLocaleString(globalThis.Language?.locale || 'nl-NL');
// The drawing of somebody else's cat: only the name of the cat comes from the server.
export const catPicture = cat => (/^(aurora|saffier|gelukskat)$/.test(cat) ? './skin-' : './assets/skin-') + String(cat || 'miso').replace(/^pass-/, '').replace(/[^a-z0-9-]/g, '') + '.svg';
export function cups(got) {
  const row = el('span', 'cups'), counts = countOf(got);
  counts.forEach((count, i) => { const one = el('span', 'cup'); one.append(trophyArt('', 3 - i), el('b', '', String(count))); one.setAttribute('aria-label', count + ' ' + tiers[3 - i].name.toLowerCase()); one.setAttribute('role', 'img'); row.append(one); });
  return row;
}

// facts(): everything the trophies look at. me(): {name, token, cat, art, level, cats, pass}, without a name when you are not on the leaderboard.
export function initProfile({read, write, facts, me, today, home, feedback}) {
  const dialog = $('profile-dialog'), picture = $('profile-cat'), button = $('ranking-open');
  const saved = () => read('trophies', null) || {got: {}};
  let waiting = [], stale = true, sending = false, seen = new Map(), shown = null;
  enliven(picture);

  // ---------- Winning ----------
  function check() {
    stale = false;
    const before = read('trophies', null), {got, fresh} = review(before?.got || {}, facts());
    if (fresh.length || !before) write('trophies', {...before, got, news: before ? before.news : fresh.length > 0});
    // The first time everything you did before counts at once: one screen for all of it.
    if (before) waiting.push(...fresh); else if (fresh.length > 1) waiting = [{all: fresh.length}]; else waiting.push(...fresh);
    button.classList.toggle('has-gift', !!saved().news);
    publish();
  }
  function celebrate() {
    const best = Math.max(...waiting.map(({tier}) => tier || Math.max(...Object.values(saved().got)))), list = waiting, action = {label: 'Bekijk mijn trofeeën', run: () => own()};
    waiting = [];
    write('trophies', {...saved(), news: true});
    button.classList.add('has-gift');
    if (list.length > 3 || list[0].all) {
      const count = list[0].all || list.length;
      return unlock({name: count + ' trofeeën!', art: trophyArt('foutloos', best), rarity: {key: tiers[best].id, label: tiers[best].name}, detail: 'Voor alles wat je al gedaan hebt.', action});
    }
    for (const {id, tier} of list) { const trophy = trophyOf(id); unlock({name: trophy.name, art: trophyArt(id, tier), rarity: {key: tiers[tier].id, label: tiers[tier].name}, detail: doneText(trophy, tier), action}); }
  }
  setInterval(() => {
    if (document.hidden || !home()) return;
    if (waiting.length) celebrate(); else if (stale) check();
  }, 1200);
  // Something may have changed: look again as soon as the home screen is in view.
  const again = () => { stale = true; };
  document.addEventListener('close', again, true);
  document.addEventListener('visibilitychange', again);

  // ---------- Yours, for the others ----------
  const card = () => { const {name, token, cat, level, cats, pass} = me(); return {name, token, body: {cat, level, cats, pass, trophies: saved().got}}; };
  async function publish() {
    const {name, token, body} = card(), print = JSON.stringify([token, body]);
    if (!name || sending || print === read('profile-sent', '') || !navigator.onLine) return;
    sending = true;
    // Not on the leaderboard yet, or no connection: the next time then.
    try { await ask('POST', '/profile', {json: {token, profile: body}}); write('profile-sent', print); } catch {}
    setTimeout(() => { sending = false; }, 20000);
  }
  async function fetchProfile(board, player) {
    const key = [player.name, board, player.score].join('|');
    if (!seen.has(key)) {
      const wait = ask('POST', '/profile/see', {json: {name: player.name, board, score: player.score}, time: 7000}).then(answer => answer.profile);
      seen.set(key, wait);
      wait.catch(() => seen.delete(key));
    }
    return seen.get(key);
  }

  // ---------- The screen ----------
  function draw({name, cat, art, facts: own, level, cats, pass, got, note}) {
    const names = $('profile-name'), stats = $('profile-stats'), info = $('profile-info'), grid = $('profile-trophies');
    names.textContent = name || 'Jij';
    names.translate = !name;
    picture.onerror = () => { picture.onerror = null; picture.src = './assets/skin-miso.svg'; };
    const file = art || catPicture(cat);
    loadCat(file).then(text => { picture.src = text.includes('<svg') ? file : './assets/skin-miso.svg'; });
    stats.replaceChildren(...[[level, 'Level'], [cats, 'Katjes'], [pass, 'Battlepass']].filter(([value]) => value).map(([value, label]) => { const item = el('li'); item.append(el('b', '', amount(value)), el('span', '', label)); return item; }));
    $('profile-cups').replaceChildren(...(got ? [cups(got)] : []));
    info.textContent = note || 'Tik op een trofee om te zien wat hij betekent.';
    const list = got ? inView(got, today()) : [];
    // What you have first, gold before silver before bronze.
    list.sort((a, b) => (got[b.id] || 0) - (got[a.id] || 0) || trophies.indexOf(a) - trophies.indexOf(b));
    grid.replaceChildren(...list.map(trophy => {
      const tier = got[trophy.id] || 0, next = aim(trophy, tier, own), item = el('li'), tile = el('button', 'trophy' + (tier ? '' : ' locked'));
      tile.type = 'button';
      tile.setAttribute('aria-pressed', 'false');
      tile.append(trophyArt(trophy.id, tier), el('strong', '', trophy.name), el('small', '', tier ? tiers[tier].name : own && next?.step ? amount(next.value) + '/' + amount(next.step) : 'Nog niet'));
      tile.onclick = () => {
        feedback('head', tier * 3);
        for (const other of grid.querySelectorAll('.trophy')) other.setAttribute('aria-pressed', String(other === tile));
        const low = text => text.charAt(0).toLowerCase() + text.slice(1);
        const parts = trophy.special ? [trophy.help] : [...(tier ? [tiers[tier].name + ': ' + low(doneText(trophy, tier))] : []), ...(next ? [tier ? 'Voor ' + tiers[tier + 1].name.toLowerCase() + ': ' + low(next.text) : next.text] : [])];
        info.replaceChildren(...parts.map(text => el('span', '', text)), ...(own && next?.step ? [bar(next)] : []));
      };
      item.append(tile);
      return item;
    }));
    dialog.scrollTop = 0;
  }
  function bar({value, step}) {
    const row = el('span', 'trophy-bar'), track = el('i');
    track.style.setProperty('--p', Math.max(.02, value / step));
    row.append(track, el('b', '', amount(value) + ' van ' + amount(step)));
    return row;
  }
  function show() { if (!dialog.open) dialog.showModal(); }
  function own() {
    check();
    waiting = [];
    shown = null;
    const {name, cat, art, level, cats, pass} = me(), {got} = saved();
    write('trophies', {...saved(), news: false});
    button.classList.remove('has-gift');
    draw({name, cat, art, level, cats, pass, got, facts: facts()});
    show();
  }
  async function other(board, player) {
    if (player.name === me().name) return own();
    const now = shown = {};
    draw({name: player.name, level: player.currentLevel, note: 'Even kijken…'});
    show();
    let profile = null, note = 'Deze speler heeft het spel nog niet bijgewerkt. Trofeeën komen vanzelf.';
    try { profile = await fetchProfile(board, player); } catch { note = 'Geen verbinding. Probeer het zo nog eens.'; }
    if (shown !== now || !dialog.open) return;
    if (profile) draw({name: player.name, ...profile, level: profile.level || player.currentLevel, got: profile.trophies}); else draw({name: player.name, level: player.currentLevel, note});
  }
  // On the leaderboard: a button over every line, and on the podium everybody's own cat.
  function decorate(line, board, player) {
    const open = el('button', 'rank-open');
    open.type = 'button';
    open.setAttribute('aria-label', 'Profiel van ' + player.name);
    open.onclick = () => other(board, player);
    line.append(open);
  }
  function podium(list, board, players) {
    if (players.length < 3) return;
    players.slice(0, 3).forEach(async (player, i) => {
      const spot = list.children[i]?.querySelector('.rank-cat');
      if (!spot || spot.querySelector('img')) return;
      try {
        const profile = await fetchProfile(board, player);
        if (!profile?.cat || !spot.isConnected || !(await loadCat(catPicture(profile.cat))).includes('<svg')) return;
        const image = el('img');
        image.src = catPicture(profile.cat);
        image.alt = '';
        spot.append(image);
      } catch {}
    });
  }
  function mine() {
    const row = $('profile-open'), {got} = saved();
    row.querySelector('.cups')?.remove();
    row.querySelector('.profile-row-text').append(cups(got));
    row.querySelector('img').src = me().art;
  }
  $('profile-open').onclick = own;
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientY < box.top || event.clientY > box.bottom || event.clientX < box.left || event.clientX > box.right) dialog.close();
  });
  dialog.addEventListener('close', () => { shown = null; });
  return {decorate, podium, mine, again};
}
