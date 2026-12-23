// The profile of a player: the cat on a stage (profile-stage.mjs), how far they are, you against them (profile-duel.mjs)
// and the cabinet with all their trophies (profile-case.mjs). Yours comes from this device, that of somebody else from
// the server (cloudflare/accounts), where every player on the leaderboard puts one.
import {ask} from './account.mjs';
import {countOf, doneText, inView, review, tiers, trophies, trophyArt, trophyOf} from './trophies.mjs';
import {calm, loadCat} from './cat-life.mjs';
import {catOf, families} from './locker.mjs';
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
  const dialog = $('profile-dialog'), button = $('ranking-open'), stats = $('profile-stats'), note = $('profile-note');
  const saved = () => read('trophies', null) || {got: {}};
  let waiting = [], stale = true, sending = false, seen = new Map(), shown = null, rig = null, times = 0;
  // The stage and the cabinet are only fetched when somebody is about to look at them.
  const build = () => rig ||= Promise.all([import('./profile-stage.mjs'), import('./profile-case.mjs'), import('./profile-duel.mjs')]).then(([{createStage}, {createCase, createHand}, {createDuel}]) => {
    // As long as you hold a cup, nobody sees the stage.
    const hand = createHand({feedback, opened: () => setTimeout(() => { if ($('trophy-dialog').open) stage.pause(); }, 400), closed: () => { if (dialog.open) stage.resume(); }});
    const take = (trophy, tier, place) => hand.show({trophy, have: tier, place, facts: shown?.facts, theirs: !shown?.facts, mine: saved().got[trophy.id] || 0});
    const stage = createStage($('profile-stage'), {land, pick: (cup, place) => take(trophyOf(cup.id), cup.tier, place)});
    return {stage, duel: createDuel($('profile-duel')), cabinet: createCase($('profile-case'), {pick: ({trophy, tier}, box) => take(trophy, tier, {x: box.left + box.width / 2, y: box.top + box.height / 2, size: box.height * .9})})};
  }).catch(error => { rig = null; throw error; });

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
  async function celebrate() {
    const best = Math.max(...waiting.map(({tier}) => tier || Math.max(...Object.values(saved().got)))), list = waiting, action = {label: 'Bekijk mijn trofeeën', run: () => own()};
    waiting = [];
    write('trophies', {...saved(), news: true});
    button.classList.add('has-gift');
    const {winCup} = await import('./profile-case.mjs').catch(() => ({winCup: trophyArt}));
    if (list.length > 3 || list[0].all) {
      const count = list[0].all || list.length;
      return unlock({name: count + ' trofeeën!', quiet: true, art: winCup('foutloos', best), rarity: {key: tiers[best].id, label: tiers[best].name}, detail: 'Voor alles wat je al gedaan hebt.', action});
    }
    for (const {id, tier} of list) { const trophy = trophyOf(id); unlock({name: trophy.name, quiet: true, art: winCup(id, tier), rarity: {key: tiers[tier].id, label: tiers[tier].name}, detail: doneText(trophy, tier), action}); }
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
  const familyOf = cat => { const id = catOf(cat); return families.find(({cats}) => cats.includes(id) || cats.includes('pass-' + id))?.id; };
  // A number that rolls to its place, like the counter of a machine.
  function reel(value) {
    const box = el('b', 'reels'), text = amount(value);
    box.append(el('span', 'sr-only', text), ...[...text].map((sign, i, all) => {
      if (!/\d/.test(sign)) { const dot = el('i', '', sign); dot.setAttribute('aria-hidden', 'true'); return dot; }
      const wheel = el('i', 'reel'), strip = el('span', '', '0123456789012345678901234567890123456789'.slice(0, 11 + Number(sign) + 10 * (i % 2)).split('').join('\n'));
      wheel.setAttribute('aria-hidden', 'true');
      strip.style.setProperty('--n', 10 + Number(sign) + 10 * (i % 2)); strip.style.setProperty('--i', all.length - i);
      wheel.append(strip);
      return wheel;
    }));
    return box;
  }
  function count(numbers) {
    stats.classList.remove('rolled');
    stats.replaceChildren(...numbers.filter(([value]) => value).map(([value, label]) => { const item = el('li'); item.append(reel(value), el('span', '', label)); return item; }));
    stats.hidden = !stats.children.length;
  }
  // The cat has landed: now the rest may begin.
  function land() {
    if (!dialog.open) return;
    feedback('land');
    stats.classList.add('rolled');
    const quick = times > 1;
    setTimeout(async () => { if (!dialog.open || !shown) return; const {cabinet, duel} = await rig; cabinet.open(quick); duel.ready(); }, calm() ? 0 : quick ? 250 : 480);
  }
  const say = text => { note.textContent = text || ''; note.hidden = !text; };
  // Closed curtain, and who is behind it.
  async function announce(name, now, family) {
    const plate = $('profile-name');
    shown = now;
    plate.textContent = name || 'Jij';
    plate.translate = !name;
    // A long name gets smaller, a very long one two lines.
    const long = (name || '').length;
    plate.style.setProperty('--long', Math.max(1, Math.min(long, 15) / 12));
    plate.classList.toggle('two', long > 15);
    $('profile-wait').textContent = '';
    stats.replaceChildren(); stats.hidden = true;
    $('profile-duel').hidden = $('profile-case').hidden = true;
    say('');
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    // Only after an update that is not complete yet, without a connection.
    const parts = await build().catch(() => null);
    if (shown !== now || !dialog.open) return null;
    if (!parts) { say('Geen verbinding. Probeer het zo nog eens.'); return null; }
    parts.stage.wait(family);
    return parts;
  }
  const pause = time => new Promise(done => setTimeout(done, calm() ? 0 : time));
  // Everything gets its place at once; the curtain waits until the lamps have looked around for a moment.
  async function reveal(parts, now, open, {cat, art, got, numbers, against, shadow}) {
    const wanted = art || catPicture(cat), file = (await loadCat(wanted)).includes('<svg') ? wanted : './assets/skin-miso.svg';
    if (shown !== now || !dialog.open) return;
    // What you have first, gold before silver before bronze. Then what you nearly have.
    const family = cat ? familyOf(cat) || 'tuin' : 'wacht', near = trophy => got[trophy.id] || !now.facts || trophy.special ? 0 : Math.min(1, (Number(trophy.value(now.facts)) || 0) / trophy.steps[0]);
    const list = got ? inView(got, today()).sort((a, b) => (got[b.id] || 0) - (got[a.id] || 0) || near(b) - near(a) || trophies.indexOf(a) - trophies.indexOf(b)) : [];
    parts.stage.dress(family);
    count(numbers);
    $('profile-case').hidden = !got;
    if (got) { $('profile-cups').replaceChildren(cups(got)); parts.cabinet.fill(list, got, now.facts); }
    $('profile-duel').hidden = !against;
    if (against) parts.duel.set({file: me().art}, {name: now.name, file}, against); else parts.duel.stop();
    await open;
    if (shown !== now || !dialog.open) return;
    times++;
    parts.stage.show({file, shadow, family, got: list.filter(({id}) => got[id]).map(({id}) => ({id, tier: got[id]})), quick: times > 1 ? 1.35 : 1});
  }
  async function own() {
    check();
    waiting = [];
    const {name, cat, art, level, cats, pass} = me(), {got} = saved(), now = {facts: facts()}, open = pause(times ? 380 : 900);
    write('trophies', {...saved(), news: false});
    button.classList.remove('has-gift');
    const parts = await announce(name, now, familyOf(cat) || 'tuin');
    if (parts) reveal(parts, now, open, {cat, art, got, numbers: [[level, 'Level'], [cats, 'Katjes'], [pass, 'Battlepass']]});
  }
  async function other(board, player) {
    if (player.name === me().name) return own();
    const now = {name: player.name}, slow = setTimeout(() => { if (shown === now) $('profile-wait').textContent = 'Even kijken…'; }, 900), answer = fetchProfile(board, player).then(profile => ({profile}), () => ({failed: true})), open = pause(times ? 380 : 900);
    const parts = await announce(player.name, now), {profile, failed} = await answer;
    clearTimeout(slow);
    if (!parts || shown !== now || !dialog.open) return;
    $('profile-wait').textContent = '';
    if (!profile) {
      say(failed ? 'Geen verbinding. Probeer het zo nog eens.' : 'Deze speler heeft het spel nog niet bijgewerkt. Trofeeën komen vanzelf.');
      return reveal(parts, now, open, {shadow: true, numbers: [[player.currentLevel, 'Level']]});
    }
    const {level, cats, pass} = me(), mine = saved().got, won = got => Object.values(got || {}).filter(Boolean).length;
    reveal(parts, now, open, {cat: profile.cat, got: profile.trophies || {}, numbers: [], against: [['Level', level, profile.level || player.currentLevel], ['Katjes', cats, profile.cats], ['Battlepass', pass, profile.pass], ['Trofeeën', won(mine), won(profile.trophies)]]});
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
    // Get the stage ready while they look at the list.
    setTimeout(() => build().catch(() => {}), 700);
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
  // It first slides out of sight, and then everything stops.
  dialog.addEventListener('close', () => { shown = null; setTimeout(async () => { if (!rig || dialog.open) return; const {stage, cabinet, duel} = await rig; stage.stop(); cabinet.stop(); duel.stop(); }, 320); });
  return {decorate, podium, mine, again};
}
