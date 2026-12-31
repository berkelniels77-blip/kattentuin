// The rocket on the home screen (raket.mjs). It stands behind your own cat and Father Time, with your window in the nose dark
// until you did your part of today. Along the edge of the hill runs the bar to the prize, and now and then Father Time says
// who is in already and what you still have to do. Everything else is in the window of the rocket (raket-scherm.mjs).
import {rocketArt} from './raket-art.mjs';
import {catPicture} from './profile.mjs';
import {prize, puzzleMost, puzzlesPer, seatsOf, share, stages, toGo} from './vuurpijl.mjs';
import {calm} from './cat-life.mjs';
import {createSky} from './capy-fx.mjs';
import {gift, hold} from './wacht.mjs';

const el = (tag, className, text) => { const node = document.createElement(tag); if (className) node.className = className; if (text !== undefined) node.textContent = text; return node; };
const say = text => globalThis.Language?.t(text) ?? text;
const spark = '<svg class="rk-spark" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.500 14.600 9.400 22.500 12 14.600 14.600 12 22.500 9.400 14.600 1.500 12 9.400 9.400Z"/></svg>';
const many = (n, one, more) => n === 1 ? one : more;
const newYear = Date.parse('2027-01-01T00:00:00+01:00');
export const places = {hoeve: './boerderij/', blokken: './spellen/blokken/', renner: './spellen/renner/', bus: './spellen/bus/', post: './spellen/post/'};
// "2 dagtaken en 6 puzzels", and every shorter form of it.
export function tasksOf({quests, puzzles}) {
  const a = quests && quests + many(quests, ' dagtaak', ' dagtaken'), b = puzzles && puzzles + many(puzzles, ' puzzel', ' puzzels');
  return [a, b].filter(Boolean).join(' en ');
}
// What Father Time says. seats: you first. names: of the others. passed: the name of who just got in before you.
export function wordsOf({state, today, alone}, seats, {names, passed = '', now = Date.now()}) {
  const [me, ...others] = seats, inside = others.filter(seat => seat.in), outside = others.filter(seat => !seat.in), minutes = Math.ceil((newYear - now) / 60000), list = some => some.map(({id}) => names[id]).join(' & ');
  if (alone === 'naam') return 'Kies een naam, dan vlieg je mee!';
  if (state.launched) return 'Iedereen is er. Steek hem aan!';
  if (state.over) return 'Er ligt nog een prijs voor je!';
  if (state.open) return me.in ? outside.length ? 'Goed gedaan! Nu nog ' + list(outside) + '.' : 'Iedereen is klaar!' : 'Hij zit vol! Doe je laatste klus.';
  if (minutes > 0 && minutes <= 60) return me.in ? 'Nog ' + minutes + ' min. tot 2027!' : 'Nog ' + minutes + ' min.! Is jouw plek al bezet?';
  if (me.in) return !others.length ? 'Jij zit erin! Tot morgen.' : outside.length ? 'Jij zit erin! Nu nog ' + list(outside) + '.' : 'Iedereen zit erin! Tot morgen.';
  if (passed) return passed + ' was je net voor!';
  if (inside.length > 1 && !outside.length) return 'Iedereen zit erin. Behalve jij!';
  if (inside.length) return list(inside.slice(0, 1)) + ' zit er al in. Jouw plek is leeg!';
  return today === '2027-01-01' ? 'Nieuw jaar, lege plekken! Wie is de eerste?' : 'Alle plekken zijn leeg. Wie is de eerste?';
}

// What you can do now: {top, low, label, act: quests, puzzle, join or game, done}. For the window of the rocket.
export function taskOf(now, me) {
  if (now.alone === 'naam') return {top: 'Doe mee met de raket', low: 'Kies een naam op het klassement', label: 'Kies', act: 'join'};
  if (me.in) return {top: now.state.open ? 'Jouw laatste klus is gedaan' : 'Klaar voor vandaag', low: now.state.open ? 'Is iedereen klaar? Dan gaat hij omhoog' : 'Verder spelen vult de raket sneller', done: true};
  if (now.state.open) return {top: me.job?.text || '', low: 'Jouw laatste klus voor de lancering', label: 'Spelen', act: 'game', game: me.job?.game};
  const left = toGo(now.data.days[now.data.me]?.[now.today], me.own);
  return {top: tasksOf(left), low: 'Dan zit jij vandaag in de raket', label: 'Stap in', act: left.quests ? 'quests' : 'puzzle'};
}

export function createRocketHome({button, bar, open, seen, note, quiet, feedback}) {
  const cast = button.parentElement, home = cast.parentElement, says = el('span', 'boss-says');
  says.setAttribute('role', 'status');
  let explaining = false, rests = 0, printed = '', said = '', flown = false, sky = null, passer = '', now = null, queue = [], talking = 0, part = 0;
  const member = (now, id) => now.data.members.find(one => one.id === id), catOf = (now, id) => catPicture(member(now, id)?.cat);

  // ---------- The bar along the hill ----------
  bar.onclick = open;
  bar.innerHTML = '<svg aria-hidden="true"><defs><linearGradient id="rbFill"><stop stop-color="#f0476a"/><stop offset=".6" stop-color="#ff8a2b"/><stop offset="1" stop-color="#ffcf4a"/></linearGradient></defs><path class="rb-track"/><path class="rb-glow"/><path class="rb-fill"/><path class="rb-shine"/></svg><img src="./assets/' + prize.art + '" alt="">';
  const svg = bar.firstChild, prizeCat = bar.lastChild, [track, ...fills] = svg.querySelectorAll('path');
  // The same line as the hill (index.html), a little lower: so it bends along with it at every width.
  function bend() {
    const wide = bar.clientWidth, high = bar.clientHeight;
    if (!wide) return;
    const hill = home.querySelector('.hill').clientHeight, x = n => n * wide / 390, y = n => (high - hill + n * hill / 48 + 17).toFixed(2), from = Math.max(26, wide / 2 - 250), to = Math.min(wide - 64, wide / 2 + 210), points = [];
    svg.setAttribute('viewBox', `0 0 ${wide} ${high}`);
    track.setAttribute('d', `M0 ${y(24)}Q${x(62)} ${y(8)} ${x(128)} ${y(7)}T${x(258)} ${y(6)} ${wide} ${y(21)}`);
    const all = track.getTotalLength();
    for (let i = 0; i <= 160; i++) { const at = track.getPointAtLength(all * i / 160); if (at.x >= from && at.x <= to) points.push(at); }
    const line = 'M' + points.map(at => at.x.toFixed(2) + ' ' + at.y.toFixed(2)).join('L'), last = points.at(-1), fill = svg.querySelector('#rbFill');
    for (const path of [track, ...fills]) path.setAttribute('d', line);
    fill.setAttribute('gradientUnits', 'userSpaceOnUse'); fill.setAttribute('x1', from); fill.setAttribute('x2', to);
    bar.style.setProperty('--long', track.getTotalLength().toFixed(1));
    prizeCat.style.left = last.x + 4 + 'px'; prizeCat.style.top = last.y - 38 + 'px';
    const label = bar.querySelector('.gift-word');
    if (label) { const at = track.getPointAtLength(track.getTotalLength() * (Number(label.dataset.at) || .5)); label.style.left = at.x + 'px'; label.style.top = at.y - 12 + 'px'; }
  }
  new ResizeObserver(bend).observe(bar);
  const level = value => { part = value; button.style.setProperty('--part', value); bar.style.setProperty('--part', Math.max(.03, value)); };

  // ---------- What Father Time says ----------
  // One thing after the other, and then he is quiet again. What cannot wait stays: the last job and the launch.
  function speak() {
    clearTimeout(talking);
    if (!queue.length || !says.isConnected) return says.classList.remove('on');
    const [text, stay] = queue.shift();
    says.textContent = say(text).replace(/([.!?]) (?=\S)/g, '$1\n').replace('min.\n', 'min. ').replace(/ (and|en) (?=\d)/, '\n$1 ').replace(/(\d) /g, '$1\u00a0').replace('daily quest', 'daily\u00a0quest').replace(' to go!', '\nto go!');
    home.querySelector('.says.aloud')?.remove();
    says.classList.add('on');
    if (!calm()) says.animate([{opacity: 0, transform: 'scale(.4)'}, {opacity: 1, transform: 'scale(1.05)', offset: .7}, {transform: 'none'}], {duration: 380, easing: 'ease-out'});
    if (!stay) talking = setTimeout(speak, 5200);
  }
  function talk(now, seats, again) {
    const names = Object.fromEntries(now.data.members.map(({id, name}) => [id, name])), text = wordsOf(now, seats, {names, passed: names[passer]}), [me] = seats, stay = now.state.open || now.state.launched || now.state.over || now.alone === 'naam';
    if (text === said && !again) return;
    said = text; queue = [[text, stay]];
    if (!me.in && !stay) { const left = toGo(now.data.days[now.data.me]?.[now.today], me.own); queue.push(['Doe nog ' + say(tasksOf(left)) + '!', false]); }
    speak();
  }
  // Now and then he says it once more.
  setInterval(() => { if (now && quiet() && !says.classList.contains('on')) talk(now, seatsOf(now.state, now.today, now.data.me), true); }, 45000);

  function draw(next) {
    now = next;
    const seats = seatsOf(now.state, now.today, now.data.me), [me, ...others] = seats, reached = stages.filter(({at}) => now.state.part >= at).length;
    const print = JSON.stringify([seats, seats.map(({id}) => catOf(now, id)), now.today, now.state.open, now.state.launched, now.alone, globalThis.Language?.locale]);
    cast.classList.add('with-rocket');
    button.classList.toggle('l3', reached >= 3);
    if (print !== printed) {
      printed = print;
      button.querySelector('.rk-rocket')?.remove();
      button.insertAdjacentHTML('afterbegin', rocketArt('rkh', {others: others.map(seat => ({art: catOf(now, seat.id), in: seat.in, name: member(now, seat.id)?.name})), me: {art: catOf(now, now.data.me), in: me.in, name: say('Jij?')}}));
      if (!says.isConnected) cast.append(says);
    }
    if (bar.hidden) { bar.hidden = false; bend(); }
    // A prize of the way there waits on the bar, where you got it.
    const ready = now.prizes.find(({ready, id}) => ready && id !== 'eind');
    gift(bar, ready ? 'Prijs' : ''); if (ready) { bar.querySelector('.gift-word').dataset.at = ready.at; bend(); }
    bar.classList.toggle('full', !!now.state.launched);
    arrive(now, seats);
    talk(now, seats);
    // The first time, as soon as nothing else asks for attention.
    if (flown && !explaining && !seen().explained && quiet()) { explaining = true; setTimeout(explain, 600); }
  }

  // Once every time you open the game: the sparks of the others since last time fly in, and you see who got in before you.
  function arrive(now, seats) {
    if (now.alone) return level(now.state.part);
    if (flown) return;
    const old = seen(), total = now.state.total, was = old.homeTotal ?? old.total ?? total, more = total - was;
    // First what is new has to come in from the server; until then you see how it was.
    if (!quiet() || !now.fresh) return level(Math.min(1, (more > 0 ? was : total) / now.state.goal));
    flown = true; rests = performance.now() + 3200;
    const [me, ...others] = seats;
    const past = !me.in && old.homeDay === now.today && others.filter(seat => seat.in && (old.homeOwn?.[seat.id] ?? 0) <= me.own && seat.own > (old.homeOwn?.[seat.id] ?? 0)).sort((a, b) => b.own - a.own)[0];
    if (past) passer = past.id;
    note({homeTotal: total, homeDay: now.today, homeOwn: Object.fromEntries(seats.map(({id, own}) => [id, own]))});
    const full = Math.min(1, total / now.state.goal);
    if (!(more > 0) || calm()) return level(full);
    level(Math.min(1, was / now.state.goal));
    sky ||= createSky(home, 90);
    setTimeout(() => {
      const box = button.getBoundingClientRect(), x = box.left + box.width / 2, y = box.top + box.height * .7, count = Math.min(16, 4 + more);
      for (let i = 0; i < count; i++) setTimeout(() => {
        const side = i % 2 ? -1 : 1, from = [x + side * (innerWidth * .5), box.top - 40 + Math.random() * 120];
        sky.fx.add({kind: 'spark', x: from[0], y: from[1], vx: (x - from[0]) * 1.25, vy: (y - from[1]) * 1.25 - 40, g: 60, drag: .35, size: .9 + Math.random() * .5, life: .95, color: ['#ffd34f', '#ff8a2b', '#fff3a8'][i % 3], spin: 4}); sky.wake();
      }, i * 75);
      setTimeout(() => level(full), 700);
      const plus = el('b', 'rocket-plus', '+' + more); plus.translate = false; button.append(plus); setTimeout(() => plus.remove(), 2600);
      feedback?.('coin');
    }, 900);
  }
  function clear() { cast.classList.remove('with-rocket'); bar.hidden = true; says.remove(); clearTimeout(talking); printed = said = ''; now = null; }

  // One time: three pictures, and nothing else.
  function explain() {
    explaining = false;
    if (!quiet()) return;
    note({explained: true, opened: true});
    const dialog = el('dialog', 'rocket-how'), list = el('ol'), close = el('button', 'big', 'Begrepen');
    const me = catPicture(document.querySelector('#home-cat img')?.src.match(/skin-([a-z0-9-]+)\.svg/)?.[1]);
    for (const [art, text] of [
      ['<img src="' + me + '" alt="">', 'Doe elke dag je taken.'],
      [rocketArt('rhA', {me: {art: me, in: true}, others: [{in: false}, {in: false}]}), 'Dan stapt je kat in de raket.'],
      ['<img src="./assets/' + prize.art + '" alt="">', 'Zit hij zondag vol? Dan wint iedereen de capibara!']
    ]) { const item = el('li'), icon = el('span', 'rk-icon'); icon.innerHTML = art; item.append(icon, el('p', '', text)); list.append(item); }
    close.type = 'button'; close.onclick = () => dialog.close();
    dialog.addEventListener('close', () => dialog.remove());
    dialog.append(el('h2', '', 'Samen naar de sterren'), list, close); document.body.append(dialog); dialog.showModal(); hold(dialog, 2500);
  }

  // On the screen after a puzzle: three of them are one spark, and that brings you closer to your seat.
  function won(list, now) {
    const puzzles = now.data.days[now.data.me]?.[now.today]?.puzzle || 0;
    if (!puzzles || puzzles > puzzleMost * puzzlesPer || now.state.open || now.state.over) return;
    const [me] = seatsOf(now.state, now.today, now.data.me), full = puzzles % puzzlesPer === 0, before = me.own - (full ? 1 : 0), item = el('li', 'rocket-gain' + (full ? ' full' : '')), dots = el('span', 'rg-dots');
    item.style.setProperty('--i', list.children.length);
    for (let i = 0; i < puzzlesPer; i++) dots.append(el('i', i < (full ? puzzlesPer : puzzles % puzzlesPer) ? 'on' : ''));
    item.innerHTML = spark; item.append(dots);
    if (full && me.in && before < share) item.append(el('b', '', 'Je zit in de raket!'));
    else if (!me.in) item.append(el('b', '', 'Nog ' + (share - me.own) + many(share - me.own, ' vonk', ' vonken')));
    else if (full) { const plus = el('b', '', '+1'); plus.translate = false; item.append(plus); }
    list.append(item);
  }
  return {draw, clear, won, level, get settled() { return flown && performance.now() > rests; }, again() { flown = false; passer = ''; }};
}
