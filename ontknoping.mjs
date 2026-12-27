// The end of the murder mystery week: everybody against the measuring wall, one lamp, and you point somebody out.
// Wrong: the light goes out and the Baron loses another life. Right: a cloak drops. The rules are in moord.mjs, the case
// board around it is zaak.mjs.
import {accuse, alibi, baron, fee, livesLeft, suspect, suspects} from './moord.mjs';
import {calm, hop, liveCat, look, mood, pick, shake} from './cat-life.mjs';
import {noise, play, thunder, tone} from './sound.mjs';
import {rarityOf} from './rarity.mjs';
import {salon} from './landgoed.mjs';
import {unlock} from './unlock.mjs';
import {button, lifeMarks, make, svg, uneasy} from './zaak-werk.mjs';

const wait = time => new Promise(done => setTimeout(done, time));
const beat = (vol = 1) => { tone(62, {dur: .17, vol: .5 * vol, to: 44}); tone(56, {at: .2, dur: .2, vol: .36 * vol, to: 40}); };
const flick = () => { noise({dur: .03, vol: .26, freq: 2600, q: 1.8}); tone(120, {dur: .05, vol: .12, to: 80}); };
const ouch = ['Au! Alweer!', 'Lekker bezig, hoor.', 'Kun je misschien eerst nadenken?', 'Zo hou ik er geen over.', 'Die voelde ik.'];
const back = () => svg('0 0 24 24', '<path d="m6 6 12 12M18 6 6 18"/>');

export function initAccusing({wear}) {
  let ctx, stage = null, chosen = '', busy = false;
  const alive = () => stage?.isConnected && ctx.dialog.open;

  // ---------- The line-up ----------
  function open() {
    clear();
    chosen = '';
    busy = false;
    const state = ctx.saved(), wall = make('div', 'measure'), foot = make('div', 'case-foot');
    stage = make('section', 'lineup');
    stage.setAttribute('aria-labelledby', 'lineup-name');
    const title = make('h2', 'case-title', make('span', '', 'Wie was het?'));
    title.id = 'lineup-name';
    // How tall is a cat? In mackerels, of course.
    wall.append(...Array.from({length: 9}, (_, i) => { const row = make('i', 'mark', String(9 - i)); row.style.setProperty('--row', i); return row; }));
    const bench = list => make('div', 'bench', ...list.map(cat => {
      const free = state.wrong.includes(cat.id), out = state.crossed.includes(cat.id) && !free, number = suspects.indexOf(cat) + 1;
      const node = button('sus' + (free ? ' free' : '') + (out ? ' doubt' : ''), cat.name, () => choose(cat.id), make('span', 'sus-cat', liveCat(`./assets/skin-${cat.id}.svg`)), make('span', 'plate', make('i', '', String(number)), make('b', '', free ? 'Naar huis' : cat.short)));
      node.dataset.id = cat.id;
      node.disabled = free;
      node.style.setProperty('--n', number);
      return node;
    }));
    const rows = make('div', 'benches', bench(suspects.slice(0, 3)), bench(suspects.slice(3)));
    wall.append(rows, make('i', 'lamp-beam'), make('i', 'gloom'));
    const text = make('p', '', 'Kies goed. Een fout kost de Baron een leven.'), action = button('big', '', point, 'Kies een verdachte');
    text.setAttribute('role', 'status');
    action.disabled = true;
    foot.append(make('span', 'foot-cat', liveCat('./assets/skin-haarbal.svg')), text, lifeMarks(livesLeft(state)), action);
    stage.append(make('div', 'case-close', button('round close', 'Terug', () => { if (!busy) leave(); }, back())), title, wall, foot);
    ctx.dialog.append(stage);
    ctx.dialog.classList.add('accusing');
    uneasy();
    if (!calm()) stage.querySelectorAll('.sus:not(.free) .cat-live').forEach((cat, i) => hop(cat, 5, 300 + i * 90));
    stage.querySelector('.sus:not(:disabled)')?.focus({preventScroll: true});
  }
  const say = (text, node = stage?.querySelector('.case-foot p')) => { if (node) node.textContent = text; };
  function choose(id) {
    if (busy) return;
    chosen = id;
    const node = stage.querySelector(`.sus[data-id="${id}"]`), wall = stage.querySelector('.measure'), box = node.querySelector('.sus-cat').getBoundingClientRect(), own = wall.getBoundingClientRect(), x = box.left - own.left + box.width / 2, y = box.top - own.top + box.height * .54;
    for (const other of stage.querySelectorAll('.sus')) { other.classList.toggle('picked', other === node); other.setAttribute('aria-pressed', String(other === node)); }
    wall.style.cssText = `--sx:${x.toFixed(0)}px;--sy:${y.toFixed(0)}px;--sr:${(box.width * .66).toFixed(0)}px`;
    wall.classList.add('spots');
    flick();
    const cat = node.querySelector('.cat-live');
    if (!calm()) { hop(cat, 8); setTimeout(() => mood(cat, 'small', 1100), 260); for (const other of stage.querySelectorAll('.sus:not(.picked) .cat-live')) { const seat = other.getBoundingClientRect(); look(other, Math.sign(box.left - seat.left), Math.sign(box.top - seat.top) * .6); } }
    const action = stage.querySelector('.case-foot .big');
    action.disabled = false;
    action.textContent = 'Beschuldig ' + suspect(id).name;
    say('Zeker weten?');
  }
  function sweat(cat) {
    const sky = ctx.sky(), box = cat.getBoundingClientRect();
    for (const side of [-1, 1]) sky.fx.burst('drop', box.left + box.width / 2 + side * box.width * .34, box.top + box.height * .3, 3, {color: ['#9fd8f2', '#d5f0fb'], speed: 70, up: 100, g: 460, size: .8, life: .8});
    sky.wake();
  }
  async function point() {
    if (busy || !chosen) return;
    busy = true;
    const id = chosen, next = await ctx.save(state => accuse(state, id));
    if (!next) { busy = false; return; }
    const solved = !!next.solvedAt, wall = stage.querySelector('.measure'), cat = stage.querySelector('.picked .cat-live'), action = stage.querySelector('.case-foot .big');
    // The cat and the coins are yours right away, whatever happens to this window.
    if (solved) ctx.reward(fee(next)).then(() => ctx.refreshWallet());
    action.disabled = true;
    say('…');
    stage.classList.add('tense');
    for (let i = 0; i < 3 && alive(); i++) { beat(.7 + i * .15); if (!calm()) { sweat(cat); wall.animate([{transform: 'none'}, {transform: 'scale(1.012)', offset: .2}, {transform: 'none'}], {duration: 420}); } await wait(calm() ? 200 : 760 - i * 90); }
    if (!alive()) return;
    flick();
    stage.classList.add('off');
    await wait(calm() ? 200 : 950);
    if (!alive()) return;
    if (solved) unmask(id, next); else miss(id, next);
  }

  // ---------- Not this one ----------
  async function miss(id, state) {
    const smack = make('strong', 'smack', 'KLETS!');
    stage.append(smack);
    play('boom', {vol: .6});
    thunder(1.1);
    stage.classList.add('zap');
    await wait(calm() ? 500 : 1100);
    if (!alive()) return;
    smack.remove();
    stage.classList.remove('zap', 'off', 'tense');
    const cat = suspect(id), left = livesLeft(state), victim = liveCat('./assets/skin-baron.svg'), card = make('div', 'verdict', make('div', 'verdict-photo', make('span', 'photo-view', liveCat(`./assets/skin-${id}.svg`)), make('b', 'stamp', 'Onschuldig')),
      make('h3', '', cat.name + ' was het niet'), make('p', '', alibi(id)), make('div', 'verdict-baron', victim, make('p', 'bubble-left', pick(ouch))), lifeMarks(left, true), button('big', '', () => { feedback('flap'); open(); }, 'Kies opnieuw'));
    card.querySelector('.photo-view').style.setProperty('--wall', cat.wall);
    stage.append(make('div', 'case-shade deep'), card);
    card.querySelector('.big').focus({preventScroll: true});
    setTimeout(() => { if (alive()) { tone(150, {dur: .1, vol: .2, to: 90}); if (!calm()) shake(victim); } }, 700);
    ctx.refresh();
    busy = false;
  }
  const feedback = name => ctx.feedback(name);

  // ---------- This one ----------
  async function unmask(id, state) {
    const cat = suspect(id), room = make('div', 'unmask'), cloak = make('span', 'cloak', liveCat('./assets/skin-schim.svg')), who = make('span', 'culprit', liveCat(`./assets/skin-${id}.svg`)), scene = make('div', 'finale-room');
    scene.innerHTML = `<svg viewBox="0 0 360 200" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${salon.replace(/ id="/g, ' id="fin').replace(/url\(#/g, 'url(#fin')}</svg>`;
    const words = make('p', 'finale-says'), name = make('h3', 'finale-name', cat.name), action = button('big', '', null, 'Volgende'), victim = make('span', 'finale-baron', liveCat('./assets/skin-baron.svg'));
    words.setAttribute('role', 'status');
    action.hidden = true;
    room.append(scene, make('i', 'finale-dark'), make('i', 'finale-cone'), make('div', 'finale-cast', who, cloak, victim), make('i', 'finale-dock'), words, name, action);
    stage.append(room);
    uneasy(1.2);
    await wait(calm() ? 200 : 1500);
    if (!alive()) return;
    beat();
    if (!calm()) hop(cloak.firstChild, 4);
    await wait(calm() ? 100 : 900);
    if (!alive()) return;
    // The cloak drops.
    room.classList.add('bare');
    noise({dur: .7, vol: .16, freq: 900, to: 260, type: 'lowpass'});
    const sky = ctx.sky(), box = who.getBoundingClientRect(), x = box.left + box.width / 2;
    if (!calm()) { sky.fx.burst('smoke', x, box.bottom - 30, 26, {color: ['#4b3a63', '#6a567f', '#2d2140'], speed: 210, up: 60, g: -20, size: 1.7, life: 1.2}); sky.wake(); }
    await wait(calm() ? 100 : 620);
    if (!alive()) return;
    room.classList.add('named');
    play('boom', {vol: .7});
    ctx.feedback('win');
    mood(who.firstChild, 'small', 2600);
    await wait(calm() ? 100 : 1300);
    if (!alive()) return;
    const tell = (text, from) => { words.textContent = text; words.classList.toggle('left', from === 'baron'); words.classList.remove('pops'); void words.offsetWidth; words.classList.add('pops'); tone(from === 'baron' ? 210 : 330, {dur: .16, vol: .12, to: from === 'baron' ? 160 : 260}); };
    tell(cat.tells, 'who');
    if (!calm()) shake(who.firstChild);
    action.hidden = false;
    action.focus({preventScroll: true});
    action.onclick = () => {
      room.classList.add('visited');
      tell(cat.answer, 'baron');
      mood(victim.firstChild, 'glad', 2600);
      action.textContent = 'Sluit de zaak';
      action.onclick = () => close(state);
    };
  }
  // Back to the board, with a stamp on it, and the Baron comes along with you.
  function close(state) {
    clear();
    ctx.paint();
    const seal = make('b', 'case-seal', 'Zaak gesloten');
    ctx.dialog.querySelector('.cork').append(seal);
    ctx.paint();
    setTimeout(() => { play('thud', {vol: .9}) || tone(90, {dur: .2, vol: .4, to: 50}); }, calm() ? 0 : 170);
    setTimeout(() => { if (ctx.dialog.open) unlock({name: baron.name, art: './assets/' + baron.art, rarity: rarityOf(baron.id), detail: state.wrong.length ? 'Zaak gesloten! Je krijgt 50 muntjes.' : 'In één keer goed! Je krijgt 200 muntjes.',
      action: {label: 'Kies ' + baron.name, run: () => wear('pass-' + baron.id)}, after: () => ctx.refresh()}); }, calm() ? 300 : 1700);
  }

  function clear() { stage?.remove(); stage = null; ctx?.dialog.classList.remove('accusing'); }
  function leave() { clear(); ctx.paint(); feedback('flap'); }
  return {
    start: given => { ctx = given; }, open, clear,
    // The back button: first from the line-up to the board. While the light is off nobody leaves.
    back() { if (!stage) return false; if (!busy) leave(); return true; }
  };
}
