// The case board of the murder mystery week: photos of the suspects with red string to the Baron, their files, and the
// evidence on a line, like in a darkroom. The rules are in moord.mjs, the line-up at the end is in ontknoping.mjs.
// Also here: the pill on the home screen, and the clue that comes out from under a cat in a puzzle.
import {caseOpen, clue, clueSpot, clueWaits, cross, didIt, facts, fee, freshCase, grumbles, isMurderWeek, lines, livesLeft, mayAccuse, suspect, suspects, takeClue} from './moord.mjs';
import {createSky} from './capy-fx.mjs';
import {blink, calm, hop, liveCat, pick, shake} from './cat-life.mjs';
import {button, develop, lifeMarks, make, marker, pinned, shutter, svg} from './zaak-werk.mjs';

const $ = id => document.getElementById(id), wait = time => new Promise(done => setTimeout(done, time));

// ---------- Drawings ----------
export const markerArt = number => svg('0 0 32 27', `<path d="M6.500 2.500h17l6.500 22H2Z" fill="#ffd23e" stroke="#3b2630" stroke-width="2.600" stroke-linejoin="round"/><path d="M8 5h13" stroke="#fff3b8" stroke-width="1.800" stroke-linecap="round"/><text x="15.500" y="20.300" text-anchor="middle" font-size="16" font-weight="800" fill="#3b2630">${number}</text>`, 'marker');
export function proofArt(number, tag = 'span') {
  const node = make(tag, 'proof'), picture = make('img');
  picture.src = `./assets/bewijs-${clue(number)}.svg`;
  picture.alt = '';
  node.append(picture, markerArt(number));
  return node;
}
// What the lines of a file look like: hair, paws, head, fish, midnight.
const icons = {
  hair: '<path d="M4 20C5 9 8 4 11 3c-1 4 0 7 2 9 0-4 1-6 4-8 0 6 3 8 3 13a8 8 0 0 1-8 5c-4 0-7-1-8-2Z"/>', paws: '<ellipse cx="12" cy="16" rx="5.600" ry="4.600"/><ellipse cx="4.800" cy="10.500" rx="2.200" ry="2.900"/><ellipse cx="9.400" cy="6.200" rx="2.300" ry="3"/><ellipse cx="14.800" cy="6.200" rx="2.300" ry="3"/><ellipse cx="19.300" cy="10.500" rx="2.200" ry="2.900"/>',
  head: '<path d="M6.500 15.500 7.500 6q4.500-3 9 0l1 9.500Z"/><path d="M2 17.500q10 5 20 0-1-3-4.500-3-5.500 2-11 0Q3 14.500 2 17.500Z"/>', fish: '<path d="M2 12q5-7 12-5 2 .600 3.500 2L22 5.500q-1.500 6.500 0 13L17.500 15q-1.500 1.400-3.500 2-7 2-12-5Z"/>',
  night: '<path d="M20 14.500A9 9 0 1 1 10.500 3a7.500 7.500 0 0 0 9.500 11.500Z"/>'
};
export const icon = name => svg('0 0 24 24', icons[name]);
const arrow = side => svg('0 0 24 24', `<path d="${side < 0 ? 'm15 5-7 7 7 7' : 'm9 5 7 7-7 7'}"/>`), crossIcon = () => svg('0 0 24 24', '<path d="m6 6 12 12M18 6 6 18"/>');

// Left and right the suspects, x and y in parts of the board, and how crooked they hang.
const places = [[16.5, 17, -4], [83.5, 16.5, 3], [16, 50, 3.5], [84, 50, -3], [17, 83, -2.5], [83, 83.5, 4]];

export function initCase({read, write, transact, refreshWallet, feedback, openPuzzle, reward, accusing, ready}) {
  const dialog = $('case-dialog'), chip = $('case-open'), extra = $('case-extra'), saved = () => ({...freshCase(), ...read('moord.2027', null)});
  const save = change => transact(() => { const next = change(saved()); return next && write('moord.2027', next) ? next : null; });
  let board, line, foot, sky, shown = null, nudge = false, layer = null;

  // ready(): somebody who plays for the very first time gets a puzzle first, and the murder later.
  // ---------- The pill ----------
  function refresh() {
    const state = saved(), solved = !!state.solvedAt, now = Date.now();
    chip.hidden = !ready() || !caseOpen(now) || !isMurderWeek(now) && (solved || !state.found);
    chip.classList.toggle('full', !solved && (clueWaits(state, now) || state.seen < state.found || mayAccuse(now)));
    chip.classList.toggle('done', solved);
    chip.lastElementChild.textContent = solved ? 'Opgelost' : mayAccuse(now) && state.found === 5 ? 'Wie was het?' : state.found + '/5';
    chip.setAttribute('aria-label', solved ? 'De zaak is opgelost' : 'Prikbord, ' + state.found + ' van 5 aanwijzingen');
    extra.hidden = chip.hidden;
    extra.querySelector('small').textContent = solved ? 'De zaak is opgelost' : mayAccuse(now) ? 'Wijs de dader aan' : state.found + ' van 5 aanwijzingen';
    if (dialog.open && !layer) paint();
  }

  // ---------- The board ----------
  function build() {
    const close = make('form', 'case-close', button('round close', 'Sluiten', () => dialog.close(), crossIcon()));
    board = make('div', 'cork');
    line = make('ol', 'darkroom');
    line.setAttribute('aria-label', 'Bewijs');
    const title = make('h2', 'case-title', make('span', '', 'Wie sloeg de Baron?'));
    title.id = 'case-title';
    foot = make('div', 'case-foot');
    const inspector = make('span', 'foot-cat', liveCat('./assets/skin-haarbal.svg')), text = make('p'), action = button('big', '', act);
    text.id = 'case-text';
    text.setAttribute('role', 'status');
    action.id = 'case-action';
    foot.append(inspector, text, action, button('quiet', '', () => accusing.open(), 'Wijs de dader aan'));
    dialog.append(close, title, board, line, foot);

    const victim = button('photo victim', 'De Baron', grumble, make('span', 'photo-view', liveCat('./assets/skin-baron.svg')), make('b', '', 'De Baron'), svg('0 0 40 40', '<path d="M0 26 26 0h14L0 40Z" fill="#2b2233"/>', 'ribbon'));
    victim.style.cssText = '--x:50;--y:28;--r:-2;--wall:#8f93b8';
    board.append(victim, ...suspects.map((cat, i) => {
      const [x, y, r] = places[i], node = button('photo', cat.name, () => file(cat.id), make('span', 'photo-view', liveCat(`./assets/skin-${cat.id}.svg`)), make('b', '', cat.short), svg('0 0 100 100', '<path pathLength="1" d="M13 17Q46 45 88 86"/><path pathLength="1" d="M87 13Q55 46 12 89"/>', 'crossing'));
      node.dataset.id = cat.id;
      node.style.cssText = `--x:${x};--y:${y};--r:${r};--wall:${cat.wall};--i:${i}`;
      return node;
    }));
    const lives = make('div', 'sticky');
    lives.append(make('b'), lifeMarks(8));
    const paper = make('div', 'clipping', make('b', '', 'Baron geveld door vis'), make('i'), make('i'));
    const strings = svg('0 0 10 10', '', 'strings');
    board.append(lives, paper, strings);
    sky = createSky(dialog, 160);
    new ResizeObserver(() => { if (dialog.open) { tie(); hang(); } }).observe(board);
  }
  // Once the case is closed only one of them is left.
  const ruledOut = state => state.solvedAt ? suspects.map(cat => cat.id).filter(id => !didIt(id)) : [...new Set([...state.crossed, ...state.wrong])];
  // The red string, from pin to pin. A little slack, or it looks like a drawing.
  const pinAt = node => { const turn = parseFloat(node.style.getPropertyValue('--r')) * Math.PI / 180, up = node.offsetHeight / 2 - 8; return [node.offsetLeft + Math.sin(turn) * up, node.offsetTop - Math.cos(turn) * up]; };
  function tie() {
    const strings = board.querySelector('.strings'), W = board.clientWidth, H = board.clientHeight;
    if (!W) return;
    strings.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const [bx, by] = pinAt(board.querySelector('.victim')), out = ruledOut(saved());
    const pin = (x, y, color = '#e0394b') => `<ellipse cx="${x + 2}" cy="${y + 5}" rx="5.500" ry="3" fill="#28100a" opacity=".35"/><circle cx="${x}" cy="${y}" r="6" fill="${color}" stroke="#7d1526" stroke-width="1.600"/><circle cx="${x - 1.8}" cy="${y - 2}" r="1.900" fill="#ffc3c9"/>`;
    const n = value => value.toFixed(1);
    strings.innerHTML = suspects.map((cat, i) => {
      const [x, y] = pinAt(board.querySelector(`[data-id="${cat.id}"]`)), far = Math.hypot(x - bx, y - by), d = `M${n(bx)} ${n(by)}Q${n((x + bx) / 2)} ${n((y + by) / 2 + 9 + far * .07)} ${n(x)} ${n(y)}`, side = x < bx ? 1 : -1;
      return `<g class="string${out.includes(cat.id) ? ' cut' : ''}" data-id="${cat.id}" style="--i:${i}"><path class="string-shade" pathLength="1" d="${d}"/><path class="wool" pathLength="1" d="${d}"/><path class="string-twist" pathLength="1" d="${d}"/><path class="loose" d="M${n(x)} ${n(y)}q${side * 3} 9 ${side * 1} 17t${side * 3} 12"/></g>`;
    }).join('') + suspects.map(cat => pin(...pinAt(board.querySelector(`[data-id="${cat.id}"]`)))).join('') + pin(bx, by, '#f3c04b');
  }
  // The evidence on its line, one a day. Nothing yet: the day it comes.
  function hang(fresh = 0) {
    const state = saved(), W = line.clientWidth, days = new Intl.DateTimeFormat(globalThis.Language?.locale || 'nl-NL', {weekday: 'short', timeZone: 'UTC'});
    if (!W) return;
    const at = i => .108 + i * .196, low = part => 8 + Math.sin(part * Math.PI) * 13;
    const rope = svg(`0 0 ${W} 40`, `<path class="string-shade" d="M-6 9Q${W / 2} 39 ${W + 6} 9"/><path class="wool" d="M-6 6Q${W / 2} 36 ${W + 6} 6"/>`, 'rope');
    line.replaceChildren(rope, ...Array.from({length: 5}, (_, i) => {
      const number = i + 1, item = make('li'), have = number <= state.seen, ready = !have && clueWaits({...state, found: i}) || number <= state.found && !have;
      item.style.cssText = `--at:${at(i)};--low:${low(at(i)).toFixed(1)}px;--turn:${[-3, 2, -1.5, 3, -2.5][i]}deg;--i:${i}`;
      if (have) {
        const art = proofArt(number), name = facts[clue(number)].name;
        const node = button('hung' + (number === fresh ? ' lands' : ''), name, () => proof(number), make('i', 'peg'), art);
        item.append(node);
      } else item.append(make('span', 'hung empty' + (ready ? ' ready' : ''), make('i', 'peg'), make('span', 'proof', ready ? '?' : days.format(Date.UTC(2027, 0, 11 + i)))));
      return item;
    }));
  }
  function paint() {
    const state = saved(), out = new Set(ruledOut(state)), left = livesLeft(state), solved = !!state.solvedAt, now = Date.now();
    dialog.classList.toggle('solved', solved);
    for (const node of board.querySelectorAll('.photo[data-id]')) {
      const is = out.has(node.dataset.id);
      node.classList.toggle('crossed', is);
      node.classList.toggle('guilty', solved && !is);
      node.setAttribute('aria-label', is ? suspect(node.dataset.id).name + ', valt af' : suspect(node.dataset.id).name);
      board.querySelector(`.string[data-id="${node.dataset.id}"]`)?.classList.toggle('cut', is);
    }
    board.querySelector('.sticky b').textContent = 'Nog ' + left + ' levens';
    board.querySelector('.nine').replaceWith(lifeMarks(left));
    const missing = 5 - state.found, action = $('case-action'), second = foot.querySelector('.quiet'), waits = clueWaits(state, now), end = mayAccuse(now) && !solved;
    $('case-text').textContent = solved ? 'Zaak gesloten. Goed werk. Hggk… sorry, haarbal.' : nudge ? 'Tik op de foto’s. Wie past er niet bij het bewijs?'
      : end ? missing ? missing === 1 ? 'Iedereen zit in de salon. Maar je mist nog 1 aanwijzing.' : 'Iedereen zit in de salon. Maar je mist nog ' + missing + ' aanwijzingen.' : 'Iedereen zit in de salon. Kies goed: een fout kost de Baron een leven.'
        : waits ? 'In je volgende puzzel ligt aanwijzing ' + (state.found + 1) + ' onder een kat.' : missing ? 'Voor vandaag is alles gevonden. Morgen verder.' : 'Alles is binnen. Zaterdag roep ik iedereen bij elkaar.';
    action.textContent = end && !missing ? 'Wijs de dader aan' : waits ? 'Zoek aanwijzing ' + (state.found + 1) : solved ? 'Terug naar de tuin' : 'Speel een puzzel';
    second.hidden = !(end && missing);
    if (solved && !board.querySelector('.case-seal')) board.append(make('b', 'case-seal still', 'Zaak gesloten'));
  }
  function act() {
    const state = saved();
    if (state.solvedAt) return dialog.close();
    if (mayAccuse() && state.found === 5) return accusing.open();
    dialog.close();
    openPuzzle();
  }
  // The victim has an opinion too.
  function grumble() {
    const node = board.querySelector('.victim'), cat = node.querySelector('.cat-live');
    board.querySelector('.grumble')?.remove();
    const note = make('span', 'grumble', pick(grumbles));
    board.append(note);
    feedback('flap');
    if (!calm()) { shake(cat); node.classList.remove('spooks'); void node.offsetWidth; node.classList.add('spooks'); }
    setTimeout(() => note.remove(), 2800);
  }

  // ---------- Something on top of the board: a file or a piece of evidence ----------
  function lay(node, focus, shade = '') {
    peel(true);
    layer = node;
    dialog.classList.add('covered');
    dialog.append(make('div', 'case-shade ' + shade), node);
    dialog.querySelector('.case-shade').onclick = () => peel();
    focus?.focus({preventScroll: true});
  }
  function peel(now) {
    if (!layer) return;
    const old = layer, shade = dialog.querySelector('.case-shade');
    layer = null;
    dialog.classList.remove('covered');
    const gone = () => { old.remove(); shade?.remove(); };
    if (now || calm()) gone(); else { old.classList.add('goes'); shade?.classList.add('goes'); setTimeout(gone, 240); }
    paint();
  }
  function file(id, side = 0) {
    const cat = suspect(id), number = suspects.indexOf(cat) + 1, state = saved(), gone = state.wrong.includes(id), known = Array.from({length: state.seen}, (_, i) => i + 1);
    const sheet = make('section', 'folder' + (side ? side > 0 ? ' from-right' : ' from-left' : '')), name = make('h3', '', cat.name), stamp = make('b', 'stamp', 'Valt af');
    name.id = 'folder-name';
    sheet.setAttribute('aria-labelledby', 'folder-name');
    const mug = make('div', 'mugshot', liveCat(`./assets/skin-${id}.svg`), make('b', '', String(number).padStart(2, '0')));
    mug.style.setProperty('--wall', cat.wall);
    const rows = make('dl', 'facts', ...lines.map(([key, label]) => {
      const row = make('div', '', make('dt', '', icon(key), make('span', '', label)), make('dd', '', cat[key]));
      for (const found of known) if (facts[clue(found)].about === key) { row.classList.add('counts'); row.append(markerArt(found)); }
      return row;
    }));
    const strike = button('big', '', async () => {
      const next = await save(old => cross(old, id));
      if (!next) return;
      nudge = false;
      show(next.crossed.includes(id), true);
      if (next.crossed.includes(id)) marker(); else feedback('flap');
    });
    function show(out, live) { sheet.classList.toggle('out', out); sheet.classList.toggle('live', !!live); strike.textContent = out ? 'Toch verdacht' : 'Streep door'; strike.classList.toggle('soft', out); }
    show(state.crossed.includes(id) || gone);
    strike.disabled = gone || !!state.solvedAt;
    const turn = step => () => { feedback('flap'); file(suspects[(number - 1 + step + suspects.length) % suspects.length].id, step); };
    sheet.append(make('span', 'folder-tab', 'Verdachte ' + number), make('div', 'folder-paper', button('round close', 'Terug', () => peel(), crossIcon()), make('div', 'folder-top', mug, make('div', '', name, make('p', 'why', cat.why))), rows, stamp),
      make('div', 'folder-foot', button('round', 'Vorige verdachte', turn(-1), arrow(-1)), strike, button('round', 'Volgende verdachte', turn(1), arrow(1))));
    // Swipe to the next file.
    let from = null;
    sheet.addEventListener('pointerdown', event => { from = [event.clientX, event.clientY]; });
    sheet.addEventListener('pointerup', event => { if (!from) return; const x = event.clientX - from[0], y = event.clientY - from[1]; from = null; if (Math.abs(x) > 56 && Math.abs(x) > Math.abs(y) * 1.6) turn(x < 0 ? 1 : -1)(); });
    lay(sheet, strike.disabled ? sheet.querySelector('.close') : strike);
    if (!side) feedback('flap');
  }
  // A clue. The first time it lies in the developer, under the red lamp, and slowly gets its picture.
  function proof(number, fresh = false) {
    const fact = facts[clue(number)], tray = make('div', 'tray', make('i'), make('i'), proofArt(number)), slow = fresh && !calm(), sheet = make('section', 'exposure' + (slow ? ' develops' : '')), name = make('h3', '', fact.name);
    name.id = 'proof-name';
    sheet.setAttribute('aria-labelledby', 'proof-name');
    const done = button('big', '', () => fresh ? pinUp(number, sheet) : peel(), fresh ? 'Hang op' : 'Terug');
    sheet.append(tray, make('div', 'exposure-text', name, make('p', '', fact.text), make('p', 'so', fact.so), done));
    lay(sheet, done, slow ? 'red' : 'deep');
    if (fresh) dialog.querySelector('.case-shade').onclick = null;
    if (slow) develop(); else feedback('flap');
  }
  async function pinUp(number, sheet) {
    const from = sheet.querySelector('.proof').getBoundingClientRect(), next = await save(old => old.seen < number ? {...old, seen: number} : old);
    if (!next) return;
    nudge = true;
    peel(calm());
    hang(number);
    refresh();
    const to = line.querySelector('.lands .proof');
    if (to && !calm()) {
      const box = to.getBoundingClientRect(), fly = proofArt(number);
      fly.classList.add('soars');
      fly.style.setProperty('--w', box.width + 'px');
      dialog.append(fly);
      to.style.visibility = 'hidden';
      const spot = (x, y, scale, turn) => `translate(${x}px,${y}px) translate(-50%,-50%) scale(${scale}) rotate(${turn}deg)`, big = sheet.querySelector('.proof').offsetWidth / to.offsetWidth, tx = box.left + box.width / 2, ty = box.top + box.height / 2, x = from.left + from.width / 2, y = from.top + from.height / 2;
      await fly.animate([{transform: spot(x, y, big, 0)}, {transform: spot((x + tx) / 2, Math.min(y, ty) - 30, big * .75, -8), offset: .45}, {transform: spot(tx, ty, 1, 0)}], {duration: 640, easing: 'cubic-bezier(.5,.1,.3,1)'}).finished.catch(() => {});
      fly.remove();
      to.style.visibility = '';
    }
    pinned();
    line.querySelector('.lands')?.classList.add('sways');
    await wait(420);
    // Now everybody looks innocent.
    if (dialog.open && !layer && !calm()) for (const node of board.querySelectorAll('.photo[data-id]:not(.crossed) .cat-live')) { hop(node, 5, Math.random() * 320); blink(node, 2); }
    // Were there more? Then they go into the developer one after the other.
    await wait(520);
    const {seen, found: all} = saved();
    if (dialog.open && !layer && seen < all) proof(seen + 1, true);
  }
  // then: what goes on when this window closes again.
  let after = null;
  function open(then) {
    if (dialog.open) return;
    after = typeof then === 'function' ? then : null;
    if (!board) build();
    const state = saved();
    nudge = false;
    dialog.classList.remove('opened');
    dialog.showModal();
    tie();
    hang();
    paint();
    void dialog.offsetWidth;
    dialog.classList.add('opened');
    setTimeout(() => dialog.classList.remove('opened'), 1500);
    if (!calm()) for (let i = 0; i < 3; i++) setTimeout(() => dialog.open && pinned(), 260 + i * 130);
    $('case-action').focus({preventScroll: true});
    if (state.seen < state.found) setTimeout(() => dialog.open && !layer && proof(saved().seen + 1, true), calm() ? 0 : 900);
  }
  dialog.addEventListener('cancel', event => { if (accusing.back()) event.preventDefault(); else if (layer) { event.preventDefault(); if (!layer.classList.contains('develops')) peel(); } });
  dialog.addEventListener('close', () => { accusing.clear(); peel(true); refresh(); after?.(); after = null; });
  dialog.addEventListener('click', event => { if (event.target !== dialog) return; const box = dialog.getBoundingClientRect(); if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close(); });

  // ---------- In a puzzle ----------
  // The cat was sitting on it. A flash, a photo, and off to the police.
  async function found(cell, mark) {
    const next = await save(old => takeClue(old));
    mark.hidden = true;
    if (!next) return;
    refresh();
    const number = next.found, from = cell.getBoundingClientRect(), to = mark.getBoundingClientRect(), note = make('p', 'chip-note', markerArt(number), 'Aanwijzing ' + number + ' gevonden!');
    note.setAttribute('role', 'status');
    document.body.append(note);
    setTimeout(() => note.remove(), 3600);
    setTimeout(shutter, 200);
    if (calm()) return;
    const flash = make('i', 'case-flash'), art = proofArt(number);
    flash.style.cssText = `--fx:${from.left + from.width / 2}px;--fy:${from.top + from.height / 2}px`;
    art.classList.add('soars', 'snap');
    document.body.append(flash, art);
    setTimeout(() => flash.remove(), 900);
    const x = from.left + from.width / 2, y = from.top + from.height / 2, spot = (px, py, scale, turn) => `translate(${px}px,${py}px) translate(-50%,-50%) scale(${scale}) rotate(${turn}deg)`, cx = innerWidth / 2 + (x - innerWidth / 2) * .35, cy = Math.max(150, y - 40);
    await art.animate([{transform: spot(x, y, .1, -30), opacity: 0}, {transform: spot(x, y, .2, -20), opacity: 1, offset: .1}, {transform: spot(cx, cy, 1, -5), offset: .3}, {transform: spot(cx, cy, 1, -3), offset: .74}, {transform: spot(to.left + 15, to.top + 15, .16, 14), opacity: 1, offset: .97}, {transform: spot(to.left + 15, to.top + 15, .1, 14), opacity: 0}], {duration: 2500, easing: 'cubic-bezier(.4,.1,.3,1)'}).finished.catch(() => {});
    art.remove();
  }
  // On the winning screen the photo lies between the other things you earned.
  function won(list, still) {
    const state = saved();
    if (state.seen >= state.found || state.solvedAt || !still()) return;
    const item = make('li', 'gain-card gain-proof full', button('', '', () => open(), proofArt(state.found), 'Bekijk de aanwijzing'));
    item.style.setProperty('--i', list.children.length);
    list.append(item);
    setTimeout(() => feedback('flap'), 700);
  }

  accusing.start({dialog, saved, save, paint: () => { if (board) { paint(); tie(); } }, refresh, sky: () => sky, reward, refreshWallet, feedback});
  chip.onclick = extra.onclick = () => open();
  // Closed the game before the present was unpacked? It is still yours.
  if (saved().solvedAt) setTimeout(() => reward(fee(saved())), 4000);
  document.addEventListener('visibilitychange', refresh);
  document.addEventListener('season', refresh);
  window.addEventListener('storage', event => { if (event.key?.endsWith('.moord.2027')) refresh(); });
  setInterval(() => { if (!document.hidden) refresh(); }, 60000);
  refresh();
  return {open, refresh, won, found, spot: ({open: cats, id}) => ready() ? clueSpot({state: saved(), open: cats, id}) : -1, solved: () => !!saved().solvedAt};
}
