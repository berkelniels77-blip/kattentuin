// The window of the rocket (raket.mjs): the stage where it stands with everybody around it, what you can do today and with
// whom, the final, and the launch.
import {rocketArt, heightAt} from './raket-art.mjs';
import {taskOf} from './raket-thuis.mjs';
import {createFire} from './jaar-vuur.mjs';
import {fade, glow, stars, cloud} from './jaar-kit.mjs';
import {street} from './jaar-drie.mjs';
import {wholeCat} from './jaar-lijf.mjs';
import {calm, liveCat} from './cat-life.mjs';
import {catPicture} from './profile.mjs';
import {createSky} from './capy-fx.mjs';
import {unlock} from './unlock.mjs';
import {rarityOf} from './rarity.mjs';
import {hit} from './sound.mjs';
import {cornerGames, dayMost, duoQuests, launchXp, prize, rocketDays, rocketLast, seatsOf, share, sparks, stages, teamQuests} from './vuurpijl.mjs';

const el = (tag, className, content) => { const node = document.createElement(tag); if (className) node.className = className; if (content !== undefined) node.textContent = content; return node; };
const say = value => Math.round(value || 0).toLocaleString(globalThis.Language?.locale || 'nl-NL');
const places = {hoeve: './boerderij/', blokken: './spellen/blokken/', renner: './spellen/renner/', bus: './spellen/bus/', post: './spellen/post/'};
const names = {tuin: 'Puzzels', hoeve: 'Kattenhoeve', blokken: 'Blokkendoos', renner: 'Tuinrenner', bus: 'Kattenbus', post: 'Kattenpost'};
const icons = {tuin: './assets/skin-miso.svg', hoeve: './assets/spel-hoeve.svg', blokken: './assets/spel-blokken.svg', renner: './assets/spel-renner.svg', bus: './assets/spel-bus.svg', post: './assets/spel-post.svg'};
const wait = time => new Promise(done => setTimeout(done, time));
const check = '<svg class="rk-check" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.500 10 17.500 19 7"/></svg>';
const sparkIcon = '<svg class="rk-spark" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.500 14.600 9.400 22.500 12 14.600 14.600 12 22.500 9.400 14.600 1.500 12 9.400 9.400Z"/></svg>';

export function createRocketScreen({play, join, wear, claim, see, seen, view, feedback, sync}) {
  const dialog = el('dialog', 'raket');
  dialog.setAttribute('aria-label', 'Vuurpijl');
  dialog.innerHTML = `<div class="rk-stage"><svg class="rk-sky" viewBox="0 0 600 560" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs>${fade('rkSky', [[0, '#0b0a35'], [.45, '#26206f'], [.8, '#6a3f9a'], [1, '#b8609c']])}${fade('rkSnow', [[0, '#dfe4ff'], [1, '#8f97d6']])}${glow('rkGlow', '#ffe9a0', .5)}</defs><path d="M-200-300H800V560H-200Z" fill="url(#rkSky)"/>${stars(70, 600, 330, 14)}<circle cx="440" cy="250" r="190" fill="url(#rkGlow)"/><g opacity=".9">${street(-20, 620, 452, {s: .62, floors: 2, seed: 7})}</g><path d="M-200 446Q80 428 300 444T800 438V560H-200Z" fill="url(#rkSnow)"/></svg>
    <canvas class="rk-fire" aria-hidden="true"></canvas>
    <div class="rk-place"><div class="rk-drawing"></div><div class="rk-tags"></div></div>
    <div class="rk-count"><strong translate="no"></strong><span></span><small></small></div>
    <div class="rk-prize"><svg class="rk-cloud" viewBox="-90 -50 180 100" aria-hidden="true">${cloud(0, 10, 1.3, '#fff', '#c9c4f2', 3)}</svg><span class="rk-shade"></span><span class="rk-shine"></span></div>
    <p class="rk-prize-name"><b>${prize.name}</b><span>+${launchXp} XP</span></p>
    <ul class="rk-crowd"></ul><b class="rk-tel" aria-live="assertive"></b></div>
    <button class="round rk-shut" type="button" aria-label="Sluiten"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
    <div class="rk-sheet"></div>`;
  document.body.append(dialog);
  const $ = name => dialog.querySelector('.' + name), stage = $('rk-stage'), sheet = $('rk-sheet'), crowd = $('rk-crowd'), tags = $('rk-tags'), {fx, wake} = createSky(dialog, 200);
  for (const name of ['rk-shade', 'rk-shine']) $(name).append(liveCat('./assets/' + prize.art));
  let now = null, problem = '', shown = 0, cast = '', launching = false, rolled = 0, printed = '';

  $('rk-shut').onclick = () => dialog.close();
  dialog.addEventListener('close', () => { dialog.classList.remove('launching', 'flown'); launching = false; });

  const member = id => now.data.members.find(one => one.id === id), isMe = id => id === now.data.me;
  const nameOf = id => { const node = el('span', 'rk-name', isMe(id) ? 'Jij' : member(id)?.name || '?'); node.translate = isMe(id); return node; };
  const head = (id, more = '') => { const node = el('span', 'rk-head ' + more); node.append(liveCat(catPicture(member(id)?.cat))); return node; };
  const picture = src => { const node = el('img'); node.src = src; node.alt = ''; return node; };
  const plus = (amount, done) => { const node = el('span', 'rk-plus' + (done ? ' done' : '')); node.innerHTML = done ? check : sparkIcon; node.append(el('b', '', '+' + amount)); return node; };
  // A bar, or loose pieces when there are only a few.
  function bar(value, target, broken) {
    const node = el('div', 'rk-bar'), few = target <= 24;
    node.classList.toggle('pieces', few); node.classList.toggle('broken', !!broken);
    if (few) for (let i = 0; i < target; i++) node.append(el('i', i < value ? 'on' : '')); else { const fill = el('i', 'on'); fill.style.width = Math.max(2, value / target * 100) + '%'; node.append(fill); }
    return node;
  }
  function goTo(game) {
    const node = el(places[game] ? 'a' : 'button', 'rk-go', 'Spelen');
    if (places[game]) node.href = places[game]; else { node.type = 'button'; node.onclick = () => { dialog.close(); play(); }; }
    return node;
  }

  // ---------- The stage ----------
  function paintStage(total, part) {
    stage.style.setProperty('--part', part);
    $('rk-count').firstChild.textContent = say(total);
  }
  // Since last time: the sparks fly out of the cats and into the glass.
  function roll(from, to, goal) {
    if (calm() || to <= from) return paintStage(to, Math.min(1, to / goal));
    paintStage(from, Math.min(1, from / goal));
    const start = performance.now(), long = Math.min(2600, 900 + (to - from) * 22), box = $('rk-place').getBoundingClientRect(), heads = [...crowd.children];
    let last = 0; const mine = ++rolled;
    requestAnimationFrame(function step(time) {
      if (!dialog.open || mine !== rolled) return;
      const t = Math.min(1, (time - start) / long), e = t * t * (3 - 2 * t), at = from + (to - from) * e;
      paintStage(at, Math.min(1, at / goal));
      if (time - last > 90 && t < .85 && heads.length) {
        last = time;
        const cat = heads[Math.floor(Math.random() * heads.length)].getBoundingClientRect(), x = cat.left + cat.width / 2, y = cat.top + 20, tx = box.left + box.width / 2, ty = box.top + box.height * .42;
        for (let i = 0; i < 3; i++) fx.add({kind: 'spark', x, y, vx: (tx - x) * 1.7 + (Math.random() - .5) * 60, vy: (ty - y) * 1.9 - 60 * Math.random(), g: 60, drag: 1.1, size: .6 + Math.random() * .5, life: .85, color: ['#ffd34f', '#ff8a2b', '#fff3a8'][i], spin: 4});
        hit('chirp', 64 + Math.round(t * 14), {vol: .07}); wake();
      }
      if (t < 1) requestAnimationFrame(step); else feedback?.('land');
    });
  }
  function drawCrowd() {
    const ids = now.data.members.filter(({id}) => isMe(id) || now.state.own[id] || Object.values(now.data.rosters).some(list => list.includes(id))).map(({id}) => id).sort((a, b) => isMe(b) - isMe(a) || (now.state.own[b] || 0) - (now.state.own[a] || 0)).slice(0, 6), print = JSON.stringify(ids.map(id => [id, member(id).cat]));
    if (print !== cast) {
      cast = print; crowd.style.setProperty('--many', Math.max(4, ids.length));
      crowd.replaceChildren(...ids.map((id, i) => { const item = el('li'); item.style.setProperty('--i', i); item.append(wholeCat(catPicture(member(id).cat)), nameOf(id), el('small')); return item; }));
    }
    ids.forEach((id, i) => { const node = crowd.children[i].lastChild; node.innerHTML = sparkIcon; node.append(el('b', '', say(now.state.own[id]))); });
  }
  // The same windows as on the home screen: who did the part of today is in.
  let drawn = '';
  function drawRocket() {
    const [me, ...others] = seatsOf(now.state, now.today, now.data.me).map(seat => ({art: catPicture(member(seat.id)?.cat), in: seat.in})), print = JSON.stringify([me, others]);
    if (print !== drawn) { drawn = print; $('rk-drawing').innerHTML = rocketArt('rks', {marks: stages.map(({at}) => at), me, others}); }
  }
  $('rk-drawing').innerHTML = rocketArt('rks', {marks: stages.map(({at}) => at)});
  function drawTags() {
    tags.replaceChildren(...now.prizes.filter(({id}) => id !== 'eind').map(item => {
      const node = el(item.ready ? 'button' : 'span', 'rk-tag' + (item.ready ? ' ready' : item.claimed ? ' had' : ''));
      node.style.top = heightAt(item.at) + '%';
      if (item.claimed) node.innerHTML = check;
      node.append(el('b', '', '+' + item.xp + ' XP'));
      if (item.ready) { node.type = 'button'; node.onclick = () => take(item, node); }
      return node;
    }));
  }
  async function take(item, node) {
    node.disabled = true;
    const {left, top, width, height} = node.getBoundingClientRect();
    if (!await claim(item)) return update(view(), problem);
    fx.burst?.('star', left + width / 2, top + height / 2, 14, {color: '#ffd34f'}); wake(); feedback?.('coin');
    update(view(), problem);
  }

  // ---------- Below it: what you can do ----------
  function card(kind, quest, state, ids, gain) {
    const node = el('section', 'rk-card ' + kind + (state.done ? ' done' : '')), top = el('header'), title = el('div', 'rk-title');
    title.append(el('small', '', kind === 'duo' ? ids.length > 2 ? 'Met z’n drieën' : 'Jij en je maatje' : 'Met iedereen'), el('h3', '', quest.name));
    top.append(title);
    const row = el('ul', 'rk-who');
    row.append(...ids.map(id => {
      const item = el('li'), i = (state.there || ids).indexOf(id), each = state.each?.[i] ?? 0;
      item.append(head(id));
      if (state.where) { const place = state.where[i]; if (place) { const icon = picture(icons[place]); icon.className = 'rk-badge'; item.firstChild.append(icon); } }
      item.append(nameOf(id));
      if (!state.where) item.append(el('b', '', say(each)));
      return item;
    }));
    node.append(top, el('p', 'rk-text', quest.text.replace('{n}', say(state.target)) + '.'), row);
    if (state.where) { const list = el('ul', 'rk-corners'); list.append(...cornerGames.map(({id, target}) => { const item = el('li'); item.append(picture(icons[id]), el('b', '', say(target))); item.title = names[id]; return item; })); node.append(list); }
    const foot = el('div', 'rk-foot'), count = el('span', 'rk-num', state.done ? 'Gehaald' : say(state.value) + ' van ' + say(state.target));
    node.append(bar(state.value, state.target, state.broken));
    if (state.broken && !state.done) node.append(el('p', 'rk-text', 'De ketting brak. Begin samen opnieuw.'));
    if (quest.id === 'tweeling' && state.gap !== null && state.gap !== undefined && !state.done) node.append(el('p', 'rk-text', 'Het kleinste verschil is nu ' + say(state.gap) + ' punten.'));
    count.prepend(plus(gain, state.done)); foot.append(count); if (!state.done && quest.game && now.today <= rocketLast) foot.append(goTo(quest.game));
    node.append(foot);
    return node;
  }
  function explain(open) {
    const box = el('details', 'rk-how more'); box.open = open;
    box.append(el('summary', '', 'Zo werkt het'));
    const list = el('ol');
    for (const [art, words] of [[sparkIcon, 'Doe taken, los puzzels op en verdien vonken.'], [rocketArt('rkn', {me: {art: './assets/skin-miso.svg', in: true}}), 'Met ' + share + ' eigen vonken op een dag stap je in. Elke ochtend is de raket weer leeg.'], [rocketArt('rkm'), 'Alle vonken gaan in één vuurpijl, van jullie samen.'], [null, 'Vol? Dan lanceren jullie hem en wint iedereen de eindprijs.']]) {
      const item = el('li'), icon = el('span', 'rk-icon'); if (art) icon.innerHTML = art; else icon.append(picture('./assets/' + prize.art)); item.append(icon, el('p', '', words)); list.append(item);
    }
    const worth = el('ul', 'rk-worth');
    for (const [name, gain] of [['Dagtaak', sparks.day], ['3 nieuwe puzzels', sparks.puzzle], ['Weektaak', sparks.week], ['Taak met je maatje', sparks.duo], ['Taak met iedereen', sparks.team]]) { const item = el('li'); item.append(el('span', '', name), plus(gain)); worth.append(item); }
    const inside = el('div', 'rk-inside'); box.append(inside); inside.append(list, worth, el('p', 'rk-text', 'Elke dag krijg je een ander maatje en nieuwe taken. Speelt iemand een dag niet, dan telt die dag alleen voor wie er wel was.'));
    return box;
  }
  const note = (title, text, ...more) => { const node = el('section', 'rk-card'); node.append(el('h3', '', title), el('p', 'rk-text', text), ...more); return node; };
  const big = (text, run) => { const node = el('button', 'big', text); node.type = 'button'; node.onclick = run; return node; };
  function finale(line) {
    const node = el('section', 'rk-card final'), top = el('header'), title = el('div', 'rk-title');
    title.append(el('small', '', 'De finale'), el('h3', '', 'De vuurpijl zit vol!')); top.append(title);
    node.append(top, el('p', 'rk-text', 'Doe allemaal je eigen opdracht op dezelfde dag, dan gaat hij de lucht in. Lukt het vandaag niet, dan krijgt iedereen morgen een nieuwe.'));
    const list = el('ul', 'rk-jobs');
    for (const {who, job, value, done} of [...line.jobs].sort((a, b) => isMe(b.who) - isMe(a.who))) {
      const item = el('li', done ? 'done' : ''), text = el('div'); text.append(nameOf(who), el('p', '', job.text), bar(value, job.target));
      item.append(head(who), text);
      if (done) item.insertAdjacentHTML('beforeend', check); else if (isMe(who)) item.append(goTo(job.game)); else item.append(el('b', '', say(value)));
      list.append(item);
    }
    node.append(list);
    return node;
  }
  // The one thing you can do now to get in today.
  function step() {
    const [me] = seatsOf(now.state, now.today, now.data.me), task = taskOf(now, me), node = el('section', 'rk-card rk-step' + (task.done ? ' done' : '')), text = el('div', 'rk-title');
    text.append(el('h3', '', task.top), el('small', '', task.low)); node.append(text);
    if (task.done) node.insertAdjacentHTML('beforeend', check);
    else { const go = el('button', 'rk-go', task.label); go.type = 'button'; go.onclick = () => { dialog.close(); if (task.act === 'quests') document.getElementById('pass-open').click(); else play(); }; node.append(go); }
    return node;
  }
  function drawSheet() {
    const parts = [], first = !seen().opened;
    if (problem === 'naam') parts.push(note('Doe mee', 'Kies eerst een naam op het klassement. Dan tellen jouw vonken mee.', big('Naar het klassement', () => { dialog.close(); join(); })));
    else if (!now) parts.push(note(problem ? 'Geen verbinding' : 'Even kijken…', problem ? 'De vuurpijl is van jullie samen. Daarvoor heb je internet nodig.' : 'We halen op wat iedereen al deed.'));
    if (!now) { parts.push(explain(true)); return sheet.replaceChildren(...parts); }
    if (problem === 'lijn') parts.push(el('p', 'rk-offline', 'Geen verbinding. Dit is hoe het de laatste keer was.'));
    const {state, today, prizes} = now, line = state.per[today], me = now.data.me, end = prizes.find(({id}) => id === 'eind');
    if (end.ready) parts.push(note('Klaar voor de lancering', 'Jullie hebben het samen gehaald. Steek hem aan!', big('Lanceren', launch)));
    else if (end.claimed) parts.push(note('Gelanceerd!', 'De capibara is van jou. Je vindt hem bij je katten.'));
    else if (state.over) parts.push(note('Net niet', 'De week is voorbij. Jullie kwamen tot ' + say(state.total) + ' van ' + say(state.goal) + ' vonken.'));
    else {
      if (first) parts.push(explain(true));
      if (state.open && line?.jobs) parts.push(finale(line));
      else if (line) {
        parts.push(el('h2', '', 'Vandaag'));
        if (line.roster.includes(me) || !line.roster.length) parts.push(step());
        const duo = line.duos.find(({pair}) => pair.includes(me));
        if (duo) parts.push(card('duo', duoQuests[today], duo, [me, ...duo.pair.filter(id => id !== me)], sparks.duo));
        if (line.team && line.roster.includes(me)) parts.push(card('team', teamQuests[today], line.team, [me, ...line.roster.filter(id => id !== me)], Math.round(sparks.team * line.roster.length / 4)));
        if (!duo) parts.push(note(line.roster.includes(me) ? 'Je bent de eerste' : 'Morgen doe je mee', line.roster.includes(me) ? 'Er speelde nog niemand anders. Morgen krijg je een maatje.' : 'De maatjes van vandaag waren al verdeeld. Je dagtaken en weektaken tellen wel al mee.'));
      }
      const mine = now.data.days[me] || {}, tiles = el('div', 'rk-tiles');
      const small = Math.min(dayMost, mine[today]?.['s-dag'] || 0), weeks = Math.max(0, ...rocketDays.map(day => mine[day]?.['s-week'] || 0));
      if (!state.open) for (const [name, value, target, gain] of [['Dagtaken', small, dayMost, sparks.day], ['Weektaken', weeks, 13, sparks.week]]) {
        const tile = el('button', 'rk-tile'); tile.type = 'button'; tile.onclick = () => { dialog.close(); document.getElementById('pass-open').click(); };
        const top = el('span', 'rk-tile-top'); top.append(el('b', '', name), plus(gain, value >= target)); tile.append(top, bar(value, target), el('small', '', value + ' van ' + target)); tiles.append(tile);
      }
      if (tiles.children.length) parts.push(tiles);
    }
    if (!first || end.ready || end.claimed) parts.push(explain(false));
    sheet.replaceChildren(...parts);
  }

  function update(next, trouble = '') {
    now = next; problem = trouble;
    if (!dialog.open || launching) return;
    const done = !!now?.claims.eind, print = JSON.stringify([now?.state, now?.claims, now?.data.members, now?.today, problem]);
    if (print === printed) return; printed = print;
    dialog.classList.toggle('flown', done);
    const words = $('rk-count');
    words.hidden = !now;
    if (now) {
      const {state, today} = now, left = Math.round((Date.parse(rocketLast) - Date.parse(today)) / 86400000) + 1;
      words.children[1].textContent = 'van ' + say(state.goal) + ' vonken';
      words.children[2].textContent = done ? '' : left < 1 ? 'Afgelopen' : left === 1 ? 'Laatste dag' : 'Nog ' + left + ' dagen';
      drawRocket(); drawCrowd(); drawTags();
      if (state.total !== shown || !state.total) { const from = shown; shown = state.total; roll(from, shown, state.goal); }
      stage.style.setProperty('--show', done ? 1 : state.part);
    }
    drawSheet();
    if (now) see(now.state.total);
  }

  // ---------- The launch ----------
  async function launch() {
    if (launching) return;
    const end = now.prizes.find(({id}) => id === 'eind');
    // It is yours before the show begins, so nothing can go wrong halfway.
    if (!await claim(end)) return update(view(), problem);
    launching = true; dialog.scrollTo({top: 0}); sheet.scrollTo?.({top: 0}); dialog.classList.add('launching');
    const done = () => unlock({name: prize.name, art: './assets/' + prize.art, rarity: rarityOf('pass-' + prize.id), detail: 'Samen gelanceerd, en ' + launchXp + ' XP erbij.', action: {label: 'Speel met de capibara', run: () => { dialog.close(); wear('pass-' + prize.id); }}, after: () => { launching = false; dialog.classList.remove('launching'); printed = ''; update(view(), problem); }});
    if (calm()) return done();
    const fly = stage.querySelector('.rk-fly'), tel = $('rk-tel'), canvas = $('rk-fire'), fire = createFire(canvas, {loud: () => hit('drum', 52, {vol: .3})}), W = stage.clientWidth, H = stage.clientHeight;
    fire.resize(W, H);
    let last = performance.now(), on = true;
    requestAnimationFrame(function step(time) { if (!on) return; fire.tick(Math.min(.05, (time - last) / 1000)); last = time; requestAnimationFrame(step); });
    await wait(500);
    for (const number of [3, 2, 1]) { tel.textContent = number; tel.animate([{transform: 'scale(2.2)', opacity: 0}, {transform: 'scale(1)', opacity: 1, offset: .3}, {transform: 'scale(.8)', opacity: 0}], {duration: 900, easing: 'ease-out'}); hit('bell', 60 + (3 - number) * 4, {vol: .25}); await wait(900); }
    tel.textContent = '';
    hit('whoosh', 48, {vol: .4});
    const box = $('rk-place').getBoundingClientRect(), x = box.left - stage.getBoundingClientRect().left + box.width / 2;
    fly.animate([{transform: 'none'}, {transform: 'translate(3px, 4px)'}, {transform: 'translate(-3px, 6px)'}, {transform: 'translate(3px, 3px)'}, {transform: 'none'}], {duration: 170, iterations: 5});
    await wait(850);
    const up = fly.animate([{transform: 'none'}, {transform: 'translateY(-900px)'}], {duration: 1300, easing: 'cubic-bezier(.6, 0, .9, .5)', fill: 'forwards'}), began = performance.now();
    while (performance.now() - began < 1150) { const rocket = fly.getBoundingClientRect(); for (let i = 0; i < 5; i++) fx.add({kind: 'spark', x: rocket.left + rocket.width / 2 + (Math.random() - .5) * 26, y: rocket.bottom - 40, vx: (Math.random() - .5) * 170, vy: 120 + Math.random() * 220, g: 160, drag: 1.2, size: .7 + Math.random() * .8, life: .9, color: ['#fff3a8', '#ffd34f', '#ff8a2b', '#f0476a'][i % 4], spin: 5}); wake(); await wait(34); }
    dialog.classList.add('flown'); up.cancel();
    const colors = ['#ffd34f', '#ff7d92', '#7cc6f0', '#c9a2ee', '#7fd6a0'];
    const shoot = (px, py, kind, size, i) => fire.fire([x, H * .75], [W * px, H * py], {kind, size, color: colors[i % 5], other: '#ffffff', step: i});
    shoot(.5, .3, 'kat', Math.min(150, W * .34), 0); await wait(900);
    for (const [i, [px, py, kind]] of [[.2, .22, 'pioen'], [.8, .2, 'chrysant'], [.42, .4, 'wilg'], [.72, .42, 'pioen'], [.25, .5, 'ring'], [.55, .18, 'hart']].entries()) { shoot(px, py, kind, Math.min(120, W * .26), i); await wait(330); }
    await wait(1100); on = false;
    done();
  }
  return {update, get shown() { return dialog.open; }, open(next, trouble) { printed = ''; shown = Math.min(seen().total || 0, next?.state.total ?? 0); dialog.showModal(); dialog.scrollTo({top: 0}); update(next, trouble); }};
}
