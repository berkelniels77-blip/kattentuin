// The rocket as the main thing on the home screen (raket.mjs). Three things tell what it is about: the bar with the prize at
// its end (what for), Father Time next to it (how it stands), and the card below with one button (what you can do now).
import {mine as big, rocketArt, spotOf} from './raket-art.mjs';
import {catPicture} from './profile.mjs';
import {prize, puzzleMost, puzzlesPer, seatsOf, share, stages, toGo} from './vuurpijl.mjs';
import {calm, liveCat} from './cat-life.mjs';
import {createSky} from './capy-fx.mjs';
import {hold} from './wacht.mjs';

const el = (tag, className, text) => { const node = document.createElement(tag); if (className) node.className = className; if (text !== undefined) node.textContent = text; return node; };
const say = text => globalThis.Language?.t(text) ?? text;
const spark = '<svg class="rk-spark" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.500 14.600 9.400 22.500 12 14.600 14.600 12 22.500 9.400 14.600 1.500 12 9.400 9.400Z"/></svg>';
const many = (n, one, more) => n === 1 ? one : more;
const newYear = Date.parse('2027-01-01T00:00:00+01:00'), chief = './assets/skin-vadertijd.svg';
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
  if (inside.length > 1 && !outside.length) return 'Alleen jouw plek is nog leeg!';
  if (inside.length) return list(inside.slice(0, 1)) + ' zit er al in. Jouw plek is leeg!';
  return today === '2027-01-01' ? 'Nieuw jaar, lege plekken! Wie is de eerste?' : 'Alle plekken zijn leeg. Wie is de eerste?';
}

// go: {quests, puzzle, join} opens what you have to do.
export function createRocketHome({button, card, open, go, seen, note, quiet, feedback}) {
  const cast = button.parentElement, home = cast.parentElement, ropes = el('span', 'rocket-ropes'), boss = el('span', 'rocket-boss'), says = el('span', 'boss-says');
  ropes.setAttribute('aria-hidden', 'true'); boss.setAttribute('aria-hidden', 'true'); says.setAttribute('role', 'status');
  let explaining = false, rests = 0, printed = '', said = '', flown = false, sky = null, passer = '', boarded = null;
  const member = (now, id) => now.data.members.find(one => one.id === id), catOf = (now, id) => catPicture(member(now, id)?.cat);

  // ---------- The card: what for, and what now ----------
  const goal = el('button', 'rc-goal'), bar = el('span', 'rc-bar'), task = el('div', 'rc-task');
  goal.type = 'button'; goal.onclick = open;
  bar.append(el('i'));
  goal.append(el('span', 'rc-why', 'Vol op zondag? Dan win je de capibara!'), bar, Object.assign(el('img'), {src: './assets/' + prize.art, alt: ''}));
  function drawCard(now, me) {
    const {state} = now, text = el('span', 'rc-text'), act = (label, run, href) => { const node = el(href ? 'a' : 'button', 'rc-go', label); if (href) node.href = href; else { node.type = 'button'; node.onclick = run; } return node; };
    const line = (top, low) => text.append(el('strong', '', top), el('small', '', low));
    let more = null;
    if (now.alone === 'naam') { line('Doe mee met de raket', 'Kies een naam op het klassement'); more = act('Kies', go.join); }
    else if (state.launched) { line('Klaar voor de lancering!', 'Jullie hebben het samen gehaald'); more = act('Lanceren', open); }
    else if (state.over) { line('De week is voorbij', 'Er ligt nog een prijs voor je klaar'); more = act('Kijken', open); }
    else if (me.in) { line(state.open ? 'Jouw laatste klus is gedaan' : 'Klaar voor vandaag', state.open ? 'Is iedereen klaar? Dan gaat hij omhoog' : 'Verder spelen vult de raket sneller'); more = el('span', 'rc-done'); more.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.500 10 17.500 19 7"/></svg>'; }
    else if (state.open) { line(me.job?.text || '', 'Jouw laatste klus voor de lancering'); more = act('Spelen', go.puzzle, places[me.job?.game]); }
    else { const left = toGo(now.data.days[now.data.me]?.[now.today], me.own); line(tasksOf(left), 'Dan zit jij vandaag in de raket'); more = act('Stap in', left.quests ? go.quests : go.puzzle); }
    task.replaceChildren(text, more);
    card.classList.toggle('ready', !!state.launched);
    if (!goal.isConnected) card.replaceChildren(goal, task);
  }
  function talk(now, seats) {
    const names = Object.fromEntries(now.data.members.map(({id, name}) => [id, name])), text = wordsOf(now, seats, {names, passed: names[passer]});
    if (text === said) return;
    said = text; says.textContent = text;
    if (!calm()) says.animate([{opacity: 0, transform: 'scale(.4)'}, {opacity: 1, transform: 'scale(1.06)', offset: .7}, {transform: 'none'}], {duration: 380, easing: 'ease-out'});
  }

  function draw(now) {
    const seats = seatsOf(now.state, now.today, now.data.me), [me, ...others] = seats, reached = stages.filter(({at}) => now.state.part >= at).length;
    const print = JSON.stringify([seats, others.map(({id}) => catOf(now, id)), now.today, now.state.open, now.state.launched, now.alone, globalThis.Language?.locale]);
    cast.classList.add('with-rocket');
    for (const at of [1, 2, 3]) button.classList.toggle('l' + at, reached >= at);
    if (print !== printed) {
      printed = print;
      button.querySelector('.rk-rocket')?.remove();
      button.insertAdjacentHTML('afterbegin', rocketArt('rkh', {others: others.map(seat => ({art: catOf(now, seat.id), in: seat.in, name: member(now, seat.id)?.name})), me: {art: '', in: me.in, name: say('Jij?')}}));
      const spot = spotOf(big); for (const [name, value] of Object.entries(spot)) cast.style.setProperty('--spot-' + name, value / 100);
      cast.style.setProperty('--climb', Math.min(1, me.part));
      // The first time after opening the game it is simply there; later you see your cat get in.
      if (boarded === false && me.in && !calm()) { cast.classList.add('boards'); setTimeout(() => cast.classList.remove('boards'), 1400); feedback?.('star'); }
      boarded = me.in; cast.classList.toggle('aboard', me.in);
      if (!boss.firstChild) boss.append(liveCat(chief));
      if (!ropes.isConnected) { cast.prepend(ropes); cast.append(boss, says); }
      drawCard(now, me);
    }
    card.hidden = false;
    arrive(now, seats);
    talk(now, seats);
    // The first time, as soon as nothing else asks for attention.
    if (flown && !explaining && !seen().explained && quiet()) { explaining = true; setTimeout(explain, 600); }
  }
  const level = part => { button.style.setProperty('--part', part); card.style.setProperty('--part', part); };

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
    const part = Math.min(1, total / now.state.goal);
    if (!(more > 0) || calm()) return level(part);
    level(Math.min(1, was / now.state.goal));
    sky ||= createSky(home, 90);
    setTimeout(() => {
      const box = button.getBoundingClientRect(), x = box.left + box.width / 2, y = box.top + box.height * .7, count = Math.min(16, 4 + more);
      for (let i = 0; i < count; i++) setTimeout(() => {
        const side = i % 2 ? -1 : 1, from = [x + side * (innerWidth * .5), box.top - 40 + Math.random() * 120];
        sky.fx.add({kind: 'spark', x: from[0], y: from[1], vx: (x - from[0]) * 1.25, vy: (y - from[1]) * 1.25 - 40, g: 60, drag: .35, size: .9 + Math.random() * .5, life: .95, color: ['#ffd34f', '#ff8a2b', '#fff3a8'][i % 3], spin: 4}); sky.wake();
      }, i * 75);
      setTimeout(() => level(part), 700);
      const plus = el('b', 'rocket-plus', '+' + more); plus.translate = false; button.append(plus); setTimeout(() => plus.remove(), 2600);
      feedback?.('coin');
    }, 900);
  }
  function clear() { cast.classList.remove('with-rocket', 'aboard'); card.hidden = true; for (const node of [ropes, boss, says]) node.remove(); printed = said = ''; boarded = null; }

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
