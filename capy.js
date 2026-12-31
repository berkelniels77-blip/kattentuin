// The capybara: its save, the bar with rooms and things to use, and the sheets over the house (closet, decorating, shop).
// The rules are in capy-items.mjs, the house on the screen is capy-house.mjs.
import {gift} from './wacht.mjs';
import {music} from './sound.mjs';
import {icons, itemArt} from './capy-art.mjs';
import {playMandarins} from './capy-game.mjs';
import {createHouse} from './capy-house.mjs';
import {createPet} from './capy-pet.mjs';
import * as rules from './capy-items.mjs';
import {coats, patterns, papers, rooms, slots, plainId, isClothes, isThing, isBall} from './capy-items.mjs';
import {dutchDay, isoDay} from './economy.mjs';
import {paperArt} from './capy-rooms.mjs';
import {sounds} from './capy-sound.mjs';
import {chosenCat} from './season.mjs';
import {unlock} from './unlock.mjs';

const el = (tag, name, text) => { const node = document.createElement(tag); if (name) node.className = name; if (text !== undefined) node.textContent = text; return node; };
const button = (name, run, label) => { const node = el('button', name); node.type = 'button'; node.onclick = run; if (label) node.setAttribute('aria-label', label); return node; };
const picture = (name, key) => { const node = el('span', name); node.innerHTML = icons[key]; node.setAttribute('aria-hidden', 'true'); return node; };
const names = Object.keys(rooms), roomIcons = {living: 'play', kitchen: 'food', bath: 'clean', bedroom: 'sleep'};
const plus = count => '+' + count + '% hartjes';

export function initCapybara({read, write, coins, refreshWallet, transact, feedback, rewards}) {
  const $ = id => document.getElementById('capy-' + id), dialog = $('dialog'), sheet = $('sheet'), body = $('sheet-body'), foot = $('sheet-foot');
  let house = null, open = null, trying = null, playing = false, stopGame = null, dropped = null, wakeTimer, waiting = [];

  // ---------- The save ----------
  const day = () => isoDay(dutchDay(Date.now()));
  const wheelHas = id => read('wheel', {}).accessories?.includes(id) || rewards.hasItem(id);
  const everything = () => [...rules.items, ...rewards.items()];
  const ownedOf = pet => everything().filter(item => !item.effect && (item.free || (item.wheel ? wheelHas(item.id) : pet.stock[item.id])));
  const saved = () => rewards.withStock(read('capybara', null));
  // How it is right now, complete and up to date; only for looking at.
  function current() {
    const pet = saved();
    if (!pet) return null;
    const owned = ownedOf(pet);
    rules.moveIn(pet, owned);
    const now = rules.settlePet(pet);
    rules.todayOf(now.home, day());
    return {pet: now, owned, extra: rules.extraHearts(now, owned)};
  }
  // Every change goes through here: it brings the capybara up to date, saves it, pays new levels and shows it.
  async function change(action) {
    let result = null, steps = [];
    const done = await transact(() => {
      const now = current();
      if (!now) return false;
      result = action(now.pet, now);
      if (result === false) return false;
      steps = rules.levelUp(now.pet);
      return save(now.pet);
    });
    if (!done) return null;
    render();
    // New levels wait until the game is over.
    if (steps.length) { waiting.push(...steps); setTimeout(celebrate, 700); }
    return result ?? {};
  }
  function save(pet) {
    if (write('capybara', pet) === false) return false;
    refreshWallet();
    nudge();
    return true;
  }
  const count = (pet, kind) => { if (rules.countsAsCare(pet, kind)) queueMicrotask(() => rewards.care()); };
  const pay = (pet, amount) => { pet.spent = (pet.spent || 0) + amount; };

  // A gold dot on the house on the home screen while there is a present, or when it needs you.
  function nudge() {
    const now = current();
    gift($('open'), !now || rules.isAsleep(now.pet) ? '' : !now.pet.home.today.present ? 'Cadeau' : Object.values(now.pet.needs).some(value => value < 30) ? 'Help!' : '');
  }

  // ---------- What the house asks for ----------
  const act = {
    room: (room, step) => { turning = step; return change(pet => { pet.room = room; }); },
    stroke: () => change((pet, {extra}) => { const got = rules.fill(pet, 'joy', rules.strokeAmount, extra); if (got.filled) count(pet, 'pet'); return got; }),
    play: () => change((pet, {extra}) => { const got = rules.fill(pet, 'joy', rules.throwAmount(pet), extra); count(pet, 'play'); return got; }),
    canEat(id) {
      const {pet} = current();
      if (!pet.stock[id]) return false;
      if (pet.needs.food < 97) return true;
      house.animal.shiver(.5); house.say('Ik zit helemaal vol!'); sounds.oops();
      return false;
    },
    eat: id => change((pet, {extra}) => {
      const item = rules.items.find(food => food.id === id);
      if (!pet.stock[id]) return false;
      pet.stock[id]--;
      const got = rules.fill(pet, 'food', item.gain, extra);
      if (item.joy) got.hearts += rules.fill(pet, 'joy', item.joy, extra).hearts;
      count(pet, 'food');
      return got;
    }),
    wash: id => change((pet, {extra}) => {
      if (!pet.stock[id]) return false;
      pet.stock[id]--;
      const got = rules.fill(pet, 'clean', rules.washAmount(pet, rules.items.find(item => item.id === id)), extra);
      count(pet, 'wash');
      return got;
    }),
    soaped: () => renderTray(),
    // The first tap of the day on a thing makes it happy; some things also have something for you.
    trick: id => change((pet, {extra}) => {
      const today = rules.todayOf(pet.home, day());
      if (today.used[id]) return false;
      today.used[id] = true;
      const got = rules.fill(pet, 'joy', rules.trickAmount, extra), gift = rules.factsOf(id).gift;
      const inside = gift?.surprise ? rules.surprises[Math.floor(Math.random() * rules.surprises.length)] : gift;
      if (inside?.item) { pet.stock[inside.item] = (pet.stock[inside.item] || 0) + 1; got.item = inside.item; }
      if (inside?.coins) { pet.earned += inside.coins; got.coins = inside.coins; }
      if (inside?.food) { got.food = true; got.hearts += rules.fill(pet, 'food', inside.food, extra).hearts; }
      return got;
    }),
    toggle: id => change(pet => { if (pet.home.off[id]) delete pet.home.off[id]; else pet.home.off[id] = true; }),
    lamp: room => change(pet => { const out = pet.home.dark ||= {}; if (out[room]) delete out[room]; else out[room] = true; }),
    move: (id, where) => change(pet => { pet.home.placed[id] = where; }),
    choose: id => { if (open?.name === 'decor') { open.chosen = id; renderFoot(); } },
    sleep: on => on ? goToBed() : wake(),
    shop: tab => openSheet('shop', tab),
    closet: () => openSheet('closet'),
    meow: () => feedback('cat'),
    hearts: () => { const heart = $('me'); heart.classList.remove('up'); void heart.offsetWidth; heart.classList.add('up'); }
  };
  let turning;
  for (const node of dialog.querySelectorAll('[data-capy-icon]')) node.insertAdjacentHTML('afterbegin', icons[node.dataset.capyIcon]);

  async function goToBed() {
    const now = current();
    if (now.pet.needs.sleep > 96 && !rules.isBedtime(new Date())) { house.say('Ik ben helemaal niet moe!'); house.animal.hop(.6); sounds.squeak(1.1); return; }
    sounds.yawn(); house.animal.express('yawn', 1.1); house.say('Welterusten…');
    await new Promise(done => setTimeout(done, 900));
    sounds.click();
    await change(pet => { rules.fallAsleep(pet); pet.room = 'bedroom'; count(pet, 'sleep'); });
  }
  async function wake() {
    sounds.click();
    const got = await change((pet, {extra}) => rules.wakeUp(pet, extra) || false);
    if (got) goodMorning(got);
  }
  function goodMorning({hearts}) {
    sounds.morning();
    house.animal.express('yawn', .9);
    setTimeout(() => { house.animal.express('happy', 1.4); house.animal.hop(.8); house.hearts(hearts); }, 950);
    house.say(new Date().getHours() < 12 ? 'Goedemorgen!' : 'Zo, ik ben weer uitgerust!');
  }
  // It wakes up by itself when it is rested, also while you are looking.
  function checkSleep() {
    clearTimeout(wakeTimer);
    const pet = saved();
    if (!pet?.sleepUntil) return;
    const left = pet.sleepUntil - Date.now();
    if (left <= 0) wakeByItself();
    else if (dialog.open) wakeTimer = setTimeout(() => { checkSleep(); renderTray(); }, Math.min(left + 50, 30000));
  }
  async function wakeByItself() {
    const got = await change((pet, {extra}) => pet.sleepUntil && !rules.isAsleep(pet) ? rules.wakeUp(pet, extra) || false : false);
    if (got && dialog.open) goodMorning(got);
  }

  // ---------- The house on the screen ----------
  function render() {
    if (!dialog.open) return;
    const now = current();
    $('wallet').textContent = coins();
    if (!now) return;
    const {pet, owned} = now, home = pet.home, asleep = rules.isAsleep(pet), today = home.today;
    const items = new Map(owned.map(item => [item.id, item])), look = {color: pet.color, pattern: pet.pattern, wall: {...home.wall}, floor: {...home.floor}}, outfit = {...pet.outfit}, placed = {...home.placed};
    if (trying?.item && isClothes(trying.item)) outfit[rules.slotOf(trying.item)] = trying.item.id;
    if (playing) delete outfit.hat;
    if (trying?.item && isThing(trying.item) && !isBall(trying.item)) { items.set(trying.item.id, trying.item); placed[trying.item.id] = trying.spot; }
    if (trying?.wall) look.wall[pet.room] = trying.wall;
    if (trying?.floor) look.floor[pet.room] = trying.floor;
    if (trying?.color) look.color = trying.color;
    if (trying?.pattern) look.pattern = trying.pattern;
    $('title').textContent = pet.name;
    $('level').textContent = pet.level;
    const from = rules.heartsFor(pet.level), to = rules.heartsFor(pet.level + 1);
    $('bar').style.setProperty('--p', Math.max(0, Math.min(1, (pet.hearts - from) / (to - from))));
    $('me').setAttribute('aria-label', pet.name + ', level ' + pet.level);
    $('present').hidden = today.present || asleep || playing;
    house.show({
      pet, items, look, outfit, placed, off: home.off, dark: home.dark || {}, asleep, mood: rules.moodOf(pet, new Date().getHours()), dirty: Math.max(0, Math.min(1, (62 - pet.needs.clean) / 42)),
      cat: chosenCat().art, room: pet.room, toy: trying?.item && isBall(trying.item) ? trying.item.id : home.toy, trying: trying?.item?.id, dropped,
      ready: new Set(asleep ? [] : Object.keys(placed).filter(id => rules.factsOf(id).gift && !today.used[id]))
    }, turning);
    turning = undefined;
    dropped = null;
    renderTabs(pet);
    renderTray(now);
    // Not while you are typing its name.
    if (open && document.activeElement?.id !== 'capy-name') renderSheet(now);
  }
  function renderTabs(pet) {
    const nav = $('rooms');
    if (!nav.children.length) for (const room of names) {
      const tab = button('ch-tab', () => { if (open) closeSheet(); if (current().pet.room !== room) act.room(room); else hint(); });
      tab.dataset.room = room;
      const ring = el('span', 'ch-ring');
      ring.append(picture('ch-tab-icon', roomIcons[room]));
      tab.append(ring, el('span', 'ch-tab-name', rooms[room].label));
      nav.append(tab);
    }
    for (const tab of nav.children) {
      const {need, label} = rooms[tab.dataset.room], value = Math.round(pet.needs[need]);
      tab.style.setProperty('--p', value / 100);
      tab.classList.toggle('low', value < 30);
      tab.setAttribute('aria-pressed', String(tab.dataset.room === pet.room));
      tab.setAttribute('aria-label', label + ', ' + value + '%');
    }
  }
  // What you can do in a room, said by the capybara itself.
  function hint() {
    const {pet} = current();
    if (rules.isAsleep(pet)) return;
    house.say({living: 'Gooi de bal omhoog, dan kop ik hem terug!', kitchen: 'Sleep het eten naar mijn mond.', bath: 'Wrijf me in met zeep. Daarna de douche!', bedroom: 'Doe het lampje uit als ik mag slapen.'}[pet.room], 3.6);
    house.animal.hop(.5);
  }

  // ---------- The tray: what you can use in this room ----------
  function token({art, label, detail, count: amount, run, use, on, wide, kind = ''}) {
    const node = button('ch-token ' + kind, () => { if (node.carried) { node.carried = false; return; } run ? run(node) : house.useFrom(node, use); });
    if (wide) node.classList.add('wide');
    if (on !== undefined) node.setAttribute('aria-pressed', String(on));
    const text = el('span', 'ch-token-text');
    text.append(el('span', 'ch-token-name', label));
    if (detail) text.append(el('small', '', detail));
    node.append(art, text);
    if (amount) node.append(el('b', 'ch-count', String(amount)));
    // Pulling it up out of the tray takes it in your hand; sideways the tray itself moves.
    if (use) node.addEventListener('pointerdown', event => {
      if (event.button) return;
      const x = event.clientX, y = event.clientY;
      node.carried = false;
      const move = step => {
        if (y - step.clientY < 9 || y - step.clientY < Math.abs(step.clientX - x) * .6) return;
        stop();
        node.carried = true;
        setTimeout(() => addEventListener('pointerup', () => setTimeout(() => { node.carried = false; }), {once: true}));
        house.carry(step, use);
      };
      const stop = () => { node.removeEventListener('pointermove', move); node.removeEventListener('pointerup', stop); node.removeEventListener('pointercancel', stop); };
      node.addEventListener('pointermove', move); node.addEventListener('pointerup', stop); node.addEventListener('pointercancel', stop);
    });
    return node;
  }
  let trayKey = '';
  function renderTray(now = current()) {
    if (!now) return;
    const {pet, owned} = now, asleep = rules.isAsleep(pet), stock = kind => rules.items.filter(item => item.effect === kind && pet.stock[item.id]);
    const left = asleep ? Math.max(1, Math.ceil((pet.sleepUntil - Date.now()) / 60000)) : 0;
    const key = JSON.stringify([pet.room, asleep, left, pet.home.toy, pet.stock, house.soaping, owned.length]);
    if (key === trayKey) return;
    trayKey = key;
    const store = (label, tab) => token({art: picture('ch-token-art flat', 'shop'), label, run: () => openSheet('shop', tab), kind: 'quiet'});
    const list = [];
    if (asleep && pet.room !== 'bedroom') list.push(token({art: picture('ch-token-art flat', 'sleep'), label: pet.name + ' slaapt', detail: 'Ga kijken', wide: true, run: () => act.room('bedroom')}));
    else if (pet.room === 'living') {
      list.push(token({art: itemArt({id: 'mandarijn'}, 'ch-token-art'), label: 'Stapelen', run: startGame, kind: 'pile'}));
      for (const toy of owned.filter(isBall)) list.push(token({art: itemArt(toy, 'ch-token-art'), label: toy.label, on: toy.id === pet.home.toy, run: async () => { if (current().pet.home.toy !== toy.id) await change(pet => { pet.home.toy = toy.id; }); house.throwBall(); }}));
    } else if (pet.room === 'kitchen') {
      for (const food of stock('food')) list.push(token({art: itemArt(food, 'ch-token-art'), label: food.label, count: pet.stock[food.id], use: {id: food.id, kind: 'eat', drink: food.drink}}));
      list.push(store('Eten kopen', 'food'));
    } else if (pet.room === 'bath') {
      list.push(token({art: picture('ch-token-art flat', 'shower'), label: 'Douche', run: () => house.rinse(), kind: house.soaping ? 'now' : ''}));
      for (const soap of stock('clean')) list.push(token({art: itemArt(soap, 'ch-token-art'), label: soap.label, count: pet.stock[soap.id], use: {id: soap.id, kind: 'wash'}}));
      list.push(store('Zeep kopen', 'food'));
    } else if (asleep) list.push(token({art: picture('ch-token-art flat', 'sun'), label: 'Maak wakker', detail: 'Wordt vanzelf wakker over ' + (left >= 60 ? Math.floor(left / 60) + ' uur en ' + left % 60 + ' min' : left + ' min'), wide: true, run: wake}));
    else list.push(token({art: picture('ch-token-art flat', 'bulb'), label: 'Licht uit', detail: rules.isBedtime(new Date()) ? 'Slaapt tot morgenochtend 7 uur' : 'Een dutje, tot hij uitgerust is', wide: true, run: goToBed}));
    const tray = $('tray'), scroll = tray.dataset.room === pet.room ? tray.scrollLeft : 0;
    tray.dataset.room = pet.room;
    tray.replaceChildren(...list);
    tray.scrollLeft = scroll;
  }

  // ---------- Presents and levels ----------
  $('present').onclick = async () => {
    const got = await change(pet => {
      const today = rules.todayOf(pet.home, day());
      if (today.present) return false;
      today.present = true;
      const amount = rules.dailyPresent(pet.level);
      pet.earned += amount;
      return {coins: amount};
    });
    if (!got) return;
    const [x, y] = house.animal.point('top'), box = house.scene.getBoundingClientRect();
    house.coinRain(x - box.left, y - box.top, got.coins);
    house.animal.express('laugh', 1.6); house.animal.hop(1);
    house.say('Voor jou! Morgen heb ik weer iets.');
  };
  // The capybara itself, on the big unlock screen: in its new fur or with its new hat on.
  function portrait({color, pattern, outfit}) {
    const holder = el('span', 'ch-portrait'), animal = createPet(holder), start = performance.now();
    let last = start;
    animal.dress({color, pattern});
    animal.outfit(Object.fromEntries(Object.entries(outfit).map(([slot, id]) => [slot, id && plainId(id)])));
    animal.express('happy', 2.2);
    const step = now => {
      animal.tick((now - last) / 1000);
      last = now;
      if (holder.isConnected || now - start < 1000) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
    return holder;
  }
  function celebrate() {
    if (playing) return;
    for (const {level, coins: amount, rewards: list} of waiting.splice(0)) {
      const badge = el('span', 'level-badge');
      badge.innerHTML = icons.heart;
      badge.append(el('b', '', String(level)));
      sounds.level();
      unlock({name: 'Level ' + level + '!', quiet: true, art: badge, detail: current().pet.name + ' houdt nog meer van je. Je krijgt ' + amount + ' muntjes.'});
      for (const {kind, id, label} of list) {
        const {pet} = current(), art = el('span', 'paper-art');
        if (kind === 'wall' || kind === 'floor') art.innerHTML = paperArt(kind, id);
        else art.append(portrait({color: pet.color, pattern: pet.pattern, outfit: pet.outfit, [kind === 'coat' ? 'color' : 'pattern']: id}));
        const words = {wall: ['Nieuw behang voor elke kamer.', 'Plak het op'], floor: ['Een nieuwe vloer voor elke kamer.', 'Leg hem neer'], coat: ['Een nieuwe vacht.', 'Doe hem aan'], pattern: ['Een nieuw patroon voor zijn vacht.', 'Doe het aan']}[kind];
        unlock({name: label, art, detail: words[0], action: {label: words[1], run: () => change(pet => { if (kind === 'coat') pet.color = id; else if (kind === 'pattern') pet.pattern = id; else pet.home[kind][pet.room] = id; })}});
      }
    }
  }

  // ---------- Sheets ----------
  const swatch = (kind, id) => {
    const node = el('span', 'ch-swatch');
    if (kind === 'coat') node.style.background = coats[id].look;
    else { node.dataset.pattern = id; node.innerHTML = {plain: '', spots: '<svg viewBox="0 0 40 40"><g fill="#fff3dc"><circle cx="13" cy="15" r="6"/><circle cx="27" cy="25" r="7"/><circle cx="28" cy="10" r="3.5"/><circle cx="11" cy="29" r="3.5"/></g></svg>', socks: '<svg viewBox="0 0 40 40"><path d="M0 27q20-6 40 0v13H0Z" fill="#fff3dc"/></svg>', hearts: '<svg viewBox="0 0 40 40"><path d="M20 31Q7 23 9 15a6 6 0 0 1 11-2 6 6 0 0 1 11 2q2 8-11 16Z" fill="#fff3dc"/></svg>', stars: '<svg viewBox="0 0 40 40"><path d="m20 7 4 9 10 1-7.5 6.5 2.3 9.5L20 28l-8.8 5 2.3-9.5L6 17l10-1Z" fill="#fff3dc"/></svg>'}[id]; }
    return node;
  };
  function tile({art, label, note, on, locked, count: amount, run}) {
    const node = button('ch-item', run);
    if (on !== undefined) node.setAttribute('aria-pressed', String(on));
    if (locked) node.classList.add('locked');
    const frame = el('span', 'ch-item-art');
    frame.append(art);
    if (locked) frame.append(picture('ch-lock', 'lock'));
    if (amount) frame.append(el('b', 'ch-count', String(amount)));
    node.append(frame, el('span', 'ch-item-name', label));
    if (note) node.append(typeof note === 'string' ? el('small', '', note) : note);
    return node;
  }
  const price = amount => { const node = el('small', 'ch-price'); node.append(picture('ch-coin', 'coin'), String(amount)); return node; };
  const paperTile = (kind, id) => { const node = el('span', 'ch-paper'); node.innerHTML = paperArt(kind, id); return node; };

  const titles = {closet: 'Kleding', decor: 'Inrichten', shop: 'Winkel', me: '', hello: 'Je capibara'};
  const tabsOf = {decor: [['things', 'Spullen'], ['wall', 'Behang'], ['floor', 'Vloer']], shop: [['food', 'Eten'], ['clothes', 'Kleding'], ['things', 'Spullen'], ['paper', 'Behang']]};
  function openSheet(name, tab) {
    if (playing || (current() && rules.isAsleep(current().pet) && name === 'closet')) { house.say(''); if (!playing) sounds.snore(); return; }
    open = {name, tab: tab || tabsOf[name]?.[0][0], pick: null, chosen: null};
    trying = null;
    sheet.hidden = false;
    dialog.dataset.sheet = name;
    body.scrollTop = 0;
    house.edit(name === 'decor' && open.tab === 'things');
    house.say('');
    sounds.tap();
    render();
    if (name === 'hello') renderSheet(null);
  }
  function closeSheet() {
    if (!open) return;
    open = null; trying = null;
    sheet.hidden = true;
    delete dialog.dataset.sheet;
    house.edit(false);
    render();
  }
  function renderSheet(now) {
    const {name, tab} = open, focused = body.contains(document.activeElement) ? [...body.querySelectorAll('button, input')].indexOf(document.activeElement) : -1;
    $('sheet-title').textContent = titles[name] || now?.pet.name || '';
    $('sheet-title').translate = name !== 'me';
    $('sheet-note').textContent = now && ['closet', 'decor'].includes(name) ? plus(now.extra) : '';
    $('sheet-close').hidden = name === 'hello';
    $('sheet-tabs').hidden = !tabsOf[name];
    $('sheet-tabs').replaceChildren(...(tabsOf[name] || []).map(([id, label]) => {
      const node = button('', () => { open.tab = id; open.pick = open.chosen = null; trying = null; body.scrollTop = 0; house.edit(name === 'decor' && id === 'things'); sounds.tap(); render(); });
      node.textContent = label;
      node.setAttribute('aria-pressed', String(id === tab));
      return node;
    }));
    const scroll = body.scrollTop;
    body.replaceChildren(...({closet, decor, shop, me, hello}[name])(now));
    body.scrollTop = scroll;
    if (focused >= 0) body.querySelectorAll('button, input')[focused]?.focus({preventScroll: true});
    renderFoot(now);
  }
  // The line at the bottom: what you picked, what it does, and the one button that fits.
  function renderFoot(now = current()) {
    const {name, pick, chosen} = open, parts = [];
    const line = (title, text, action) => { const words = el('div', 'ch-foot-text'); if (title) words.append(el('strong', '', title)); if (text) words.append(el('span', '', text)); parts.push(words); if (action) parts.push(action); };
    if (name === 'decor' && chosen && now.pet.home.placed[chosen]) {
      const item = now.owned.find(thing => thing.id === chosen), away = button('ghost', () => putAway(item));
      away.textContent = 'Opbergen';
      line(item.label, rules.whatItDoes(item), away);
    } else if (name === 'decor') {
      // Always the same height, so the room stays put while you are moving something.
      const some = now.owned.some(item => isThing(item) && !isBall(item));
      line('', open.tab === 'wall' ? 'Elke kamer mag zijn eigen behang.' : open.tab === 'floor' ? 'Elke kamer mag zijn eigen vloer.' : some ? 'Tik om iets neer te zetten. Sleep het in de kamer naar een mooie plek.' : 'Je hebt nog geen meubels. In de winkel, de Battlepass en het prijzenrad vind je ze.');
    } else if (pick) line(pick.label, pick.text, pick.price ? buyButton(pick) : null);
    foot.hidden = !parts.length;
    foot.replaceChildren(...parts);
  }
  function buyButton({price: amount, buy}) {
    const node = button('big ch-buy', buy), short = amount - coins();
    if (short > 0) { node.disabled = true; node.textContent = 'Nog ' + short + ' muntjes'; }
    else node.append('Koop', picture('ch-coin', 'coin'), String(amount));
    return node;
  }

  // Clothes and fur: only what you have.
  function closet({pet, owned}) {
    const part = (label, tiles) => { const node = el('section', 'ch-part'), row = el('div', 'ch-row'); row.append(...tiles); node.append(el('h4', '', label), row); return node; };
    const more = tab => tile({art: picture('ch-plus', 'shop'), label: 'Winkel', run: () => openSheet('shop', tab)});
    return [
      ...Object.entries(slots).map(([slot, {label}]) => part(label, [...owned.filter(item => isClothes(item) && rules.slotOf(item) === slot).map(item => tile({
        art: itemArt(item), label: item.label, note: '+' + rules.extraOf(item) + '%', on: pet.outfit[slot] === item.id, run: () => dress(slot, item)})), more('clothes')])),
      part('Vacht', Object.entries(coats).map(([id, coat]) => look('coat', id, coat, pet))),
      part('Patroon', Object.entries(patterns).map(([id, pattern]) => look('pattern', id, pattern, pet)))
    ];
  }
  function look(kind, id, {label, level}, pet) {
    const key = kind === 'coat' ? 'color' : 'pattern', locked = level > pet.level;
    return tile({art: swatch(kind, id), label, note: locked ? 'Level ' + level : '', locked, on: (trying?.[key] || pet[key]) === id, run: async () => {
      sounds.tap();
      if (locked) { trying = {[key]: id}; house.say('Staat me goed! Vanaf level ' + level + '.', 3.4); render(); return; }
      trying = null;
      await change(pet => { pet[key] = id; });
      house.animal.hop(.6); house.animal.express('happy', 1);
    }});
  }
  async function dress(slot, item) {
    const got = await change(pet => { const off = pet.outfit[slot] === item.id; if (off) delete pet.outfit[slot]; else pet.outfit[slot] = item.id; return {on: !off}; });
    if (!got) return;
    sounds[got.on ? 'pop' : 'tap']();
    if (got.on) { house.animal.hop(.7); house.animal.express('happy', 1.2); sparkle(item); }
  }
  function sparkle(item) {
    const [kind, color] = rules.sparkles[plainId(item.id)] || ['star', '#ffd34f'], [x, y] = house.animal.point('head'), box = house.scene.getBoundingClientRect();
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) house.fx.burst(kind, x - box.left, y - box.top, 14, {color: color || undefined, speed: 210, up: 120});
  }

  // Furniture, wallpaper and floors: put it down, move it with your finger, put it away.
  function decor({pet, owned}) {
    const home = pet.home, grid = el('div', 'ch-row');
    if (open.tab === 'things') {
      const list = owned.filter(item => isThing(item) && !isBall(item));
      grid.append(...list.map(item => {
        const where = home.placed[item.id], here = where?.room === pet.room;
        return tile({art: itemArt(item), label: item.label, on: here, note: where ? here ? 'Staat hier' : roomName(where.room) : 'In de doos', run: () => here ? putAway(item) : putHere(item)});
      }), tile({art: picture('ch-plus', 'shop'), label: 'Winkel', run: () => openSheet('shop', 'things')}));
      return [grid];
    }
    const kind = open.tab;
    grid.append(...Object.entries(papers[kind]).filter(([id]) => rules.hasPaper(kind, id, pet)).map(([id, {label}]) => tile({art: paperTile(kind, id), label, on: home[kind][pet.room] === id, run: () => change(pet => { pet.home[kind][pet.room] = id; }).then(() => sounds.page())})),
      tile({art: picture('ch-plus', 'shop'), label: 'Winkel', run: () => openSheet('shop', 'paper')}));
    return [grid];
  }
  const roomName = room => ({living: 'In de woonkamer', kitchen: 'In de keuken', bath: 'In de badkamer', bedroom: 'In de slaapkamer'})[room];
  async function putHere(item) {
    dropped = item.id;
    await change(pet => { const room = rules.putDown(pet.home, item, pet.room); pet.room = room; delete pet.home.off[item.id]; });
    if (open) { open.chosen = item.id; house.choose(item.id); renderFoot(); }
    setTimeout(sounds.thud, 240);
  }
  async function putAway(item) {
    if (open) open.chosen = null;
    house.choose(null);
    sounds.whoosh();
    await change(pet => { delete pet.home.placed[item.id]; });
  }

  // The shop: only what you do not have yet. Tapping shows it on the capybara or in the room.
  function shop({pet, owned}) {
    const has = new Set(owned.map(item => item.id)), grid = el('div', 'ch-grid'), coming = rewards.coming();
    const product = item => tile({art: itemArt(item), label: item.label, count: item.effect && pet.stock[item.id], on: open.pick?.id === item.id, locked: !item.cost, note: item.cost ? price(item.cost) : item.wheel ? 'Prijzenrad' : 'Pass level ' + item.stage, run: () => pickItem(item, pet)});
    if (open.tab === 'food') grid.append(...rules.items.filter(item => item.effect).map(product));
    else if (open.tab === 'paper') {
      const all = kind => Object.entries(papers[kind]).filter(([id]) => !rules.hasPaper(kind, id, pet)).map(([id, paper]) => tile({art: paperTile(kind, id), label: paper.label, locked: Boolean(paper.level), on: open.pick?.id === kind + id, note: paper.price ? price(paper.price) : 'Level ' + paper.level, run: () => pickPaper(kind, id, paper)}));
      grid.append(...all('wall'), ...all('floor'));
    } else {
      const fits = open.tab === 'clothes' ? isClothes : isThing;
      grid.append(...[...rules.items.filter(item => item.cost), ...rules.items.filter(item => item.wheel), ...coming].filter(item => fits(item) && !item.effect && !has.has(item.id)).map(product));
    }
    return grid.children.length ? [grid] : [el('p', 'ch-help', 'Je hebt hier alles al!')];
  }
  function pickItem(item, pet) {
    sounds.tap();
    const text = item.effect ? (item.effect === 'food' ? 'Vult ' + item.gain + '%' : 'Wast ' + item.gain + '% schoon') + (item.joy ? ', en hij wordt er heel blij van.' : '.') : (isClothes(item) ? '' : rules.whatItDoes(item) + ' ') + '+' + rules.extraOf(item) + '% hartjes.';
    open.pick = {id: item.id, label: item.label, text: item.cost ? text : text + ' ' + (item.wheel ? 'Te winnen met het prijzenrad.' : 'Te verdienen op level ' + item.stage + ' van de Battlepass.'), price: item.cost, buy: () => buy(item)};
    trying = null;
    if (!item.effect) {
      trying = {item};
      if (isBall(item)) { if (pet.room !== 'living') change(pet => { pet.room = 'living'; }); }
      else if (isThing(item)) {
        const room = rules.fixedRoom(rules.zoneOf(item)) || item.room || pet.room;
        trying.spot = rules.findSpot(item, room, pet.home).spot;
        if (pet.room !== room) change(pet => { pet.room = room; });
      } else { house.animal.hop(.5); house.animal.express('happy', .9); }
    }
    render();
  }
  function pickPaper(kind, id, paper) {
    sounds.page();
    open.pick = {id: kind + id, label: paper.label, text: paper.price ? kind === 'wall' ? 'Behang voor elke kamer.' : 'Een vloer voor elke kamer.' : 'Krijg je bij level ' + paper.level + '.', price: paper.price, buy: () => buyPaper(kind, id, paper)};
    trying = {[kind]: id};
    render();
  }
  async function buy(item) {
    const got = await change(pet => {
      if (coins() < item.cost || (!item.effect && pet.stock[item.id])) return false;
      pay(pet, item.cost);
      pet.stock[item.id] = (pet.stock[item.id] || 0) + 1;
      if (item.effect) return {};
      pet.home.known.push(item.id);
      if (isClothes(item)) pet.outfit[rules.slotOf(item)] = item.id;
      else if (isBall(item)) pet.home.toy = item.id;
      else { const spot = trying?.spot || rules.findSpot(item, item.room, pet.home).spot; pet.home.placed[item.id] = spot; pet.room = spot.room; }
      return {};
    });
    if (!got) return;
    feedback('coin');
    if (item.effect) { house.animal.hop(.4); renderFoot(); return; }
    trying = null;
    if (open) open.pick = null;
    render();
    // Food and soap are everyday shopping; everything that stays gets the big moment.
    const {pet} = current();
    unlock({name: item.label, art: isClothes(item) ? portrait({...pet, outfit: pet.outfit}) : itemArt(item), detail: (isClothes(item) ? 'Hij heeft het meteen aan. ' : isBall(item) ? 'De bal ligt in de woonkamer. ' : 'Het staat er al. Tik er straks maar eens op. ') + '+' + rules.extraOf(item) + '% hartjes.'});
  }
  async function buyPaper(kind, id, paper) {
    const got = await change(pet => {
      if (coins() < paper.price || rules.hasPaper(kind, id, pet)) return false;
      pay(pet, paper.price);
      pet.home.papers.push(kind + ':' + id);
      pet.home[kind][pet.room] = id;
      return {};
    });
    if (!got) return;
    feedback('coin');
    sounds.page();
    trying = null;
    if (open) open.pick = null;
    house.animal.hop(.8); house.animal.express('wow', 1.4); house.say(kind === 'wall' ? 'Wat een mooi behang!' : 'Wat een mooie vloer!');
    render();
  }

  // Your capybara: its name, its level and what is next.
  function me({pet, extra}) {
    const from = rules.heartsFor(pet.level), to = rules.heartsFor(pet.level + 1), next = rules.nextReward(pet.level);
    const top = el('div', 'ch-level'), badge = el('span', 'level-badge small'), info = el('div', 'ch-level-text'), bar = el('i', 'ch-bar');
    badge.innerHTML = icons.heart;
    badge.append(el('b', '', String(pet.level)));
    bar.style.setProperty('--p', (pet.hearts - from) / (to - from));
    info.append(el('strong', '', 'Level ' + pet.level), bar, el('span', '', 'Nog ' + (to - pet.hearts) + ' hartjes tot level ' + (pet.level + 1)));
    top.append(badge, info);
    const list = el('ul', 'ch-facts'), fact = (key, text) => { const row = el('li'); row.append(picture('ch-fact-icon', key), el('span', '', text)); list.append(row); };
    fact('heart', 'Goed verzorgen geeft hartjes. Hoe leger het rondje, hoe meer je krijgt.');
    fact('outfit', 'Kleding en spullen geven nu ' + extra + '% extra hartjes.');
    if (next) fact('gift', 'Bij level ' + next.level + ' krijg je: ' + next.label + '.');
    if (pet.home.best) fact('play', 'Je record met stapelen is ' + pet.home.best + ' mandarijnen.');
    return [top, nameField(pet.name, name => change(pet => { pet.name = name; })), list];
  }
  function nameField(value, keep) {
    const label = el('label', 'ch-field'), input = el('input');
    Object.assign(input, {value, maxLength: 20, autocomplete: 'off', placeholder: 'Bijvoorbeeld Nootje', required: true});
    input.id = 'capy-name';
    input.onkeydown = event => { if (event.key === 'Enter' && keep) input.blur(); };
    if (keep) input.onchange = () => { const name = input.value.trim(); if (name) keep(name); else input.value = value; };
    label.append(el('span', '', 'Naam'), input);
    return label;
  }

  // The first time: a name and a colour.
  let fresh = null;
  function hello() {
    fresh ||= rules.newPet();
    const row = el('div', 'ch-row'), done = button('big', async () => {
      const name = $('name').value.trim();
      if (!name) { $('name').focus(); return; }
      if (read('capybara', null)) return;
      const pet = {...JSON.parse(JSON.stringify(fresh)), name, updated: Date.now()};
      await transact(() => { const owned = ownedOf(rewards.withStock(pet)); rules.moveIn(pet, owned); return save(pet); });
      fresh = null;
      closeSheet();
      sounds.level(); house.animal.hop(1); house.animal.express('laugh', 1.6); house.say('Hoi! Ik ben ' + name + '.', 3.5);
      rewards.care();
    });
    done.textContent = 'Klaar';
    row.append(...Object.entries(coats).filter(([, coat]) => !coat.level).map(([id, {label}]) => tile({art: swatch('coat', id), label, on: fresh.color === id, run: () => { fresh.color = id; const typed = $('name').value; showFresh(); renderSheet(null); $('name').value = typed; house.animal.hop(.6); }})));
    return [el('p', 'ch-help', 'Dit is je nieuwe huisgenoot. Hoe heet hij?'), nameField(''), row, done];
  }
  function showFresh() {
    fresh ||= rules.newPet();
    const pet = {...JSON.parse(JSON.stringify(fresh)), home: undefined, stock: {}};
    rules.moveIn(pet, []);
    house.show({pet, items: new Map(), look: {color: fresh.color, pattern: fresh.pattern, wall: pet.home.wall, floor: pet.home.floor}, outfit: {}, placed: {}, off: {}, dark: {}, asleep: false, mood: 'blij', dirty: 0, cat: chosenCat().art, room: 'living', toy: 'wol'});
  }

  // ---------- The game in the living room ----------
  async function startGame() {
    if (playing || !dialog.open) return;
    playing = true;
    dialog.classList.add('playing');
    render();
    const {pet} = current(), result = await playMandarins(house, $('game'), {best: pet.home.best || 0, earn: piles => rules.mandarinCoins(piles, pet.home.today.coins), onStart: stop => { stopGame = stop; }});
    playing = false;
    stopGame = null;
    dialog.classList.remove('playing');
    const got = await change((pet, {extra}) => {
      const today = rules.todayOf(pet.home, day()), earned = rules.mandarinCoins(result.piles, today.coins);
      today.coins += earned;
      pet.earned += earned;
      pet.home.best = Math.max(pet.home.best || 0, result.score);
      if (result.score) count(pet, 'play');
      return {coins: earned, ...rules.fill(pet, 'joy', Math.min(60, result.score * 2.5), extra)};
    });
    celebrateGame(result, got);
  }
  function celebrateGame(result, got) {
    if (waiting.length && !result.again) setTimeout(celebrate, 1200);
    if (result.again) setTimeout(startGame, 500);
    if (!got || !result.score || !dialog.open) return;
    house.hearts(got.hearts);
    if (got.coins) { const [x, y] = house.animal.point('top'), box = house.scene.getBoundingClientRect(); house.coinRain(x - box.left, y - box.top - 30, got.coins); }
  }

  // ---------- Opening and closing ----------
  async function enter(first, tab) {
    house ||= createHouse($('scene'), act);
    if (!dialog.open) dialog.showModal();
    music.start('capi');
    document.documentElement.classList.add('in-house');
    trayKey = '';
    house.start();
    if (!read('capybara', null)) { showFresh(); $('rooms').replaceChildren(); openSheet('hello'); return; }
    let news = [], moved = false;
    await change((pet, {owned}) => {
      // The first visit to the new house keeps its place in the save; after that this also puts new prizes down.
      const before = saved();
      moved = !before.home;
      news = before.home ? owned.filter(item => !item.free && !before.home.known.includes(item.id)) : [];
    });
    checkSleep();
    if (first) openSheet(first, tab);
    else if (!rules.isAsleep(current().pet)) greet(news, moved);
  }
  function greet(news, moved) {
    const {pet} = current(), low = rules.lowestNeed(pet);
    house.animal.hop(.7);
    if (moved) house.say('Welkom in ons nieuwe huis! Tik maar eens ergens op.', 5);
    else if (news.length) house.say('Kijk, nieuw: ' + news.at(-1).label + '!', 3.6);
    else if (pet.needs[low] < 30) house.say(rooms[rules.needs[low].room].ask, 3.4);
    else house.say('Gezellig dat je er bent!');
    sounds.squeak();
  }
  // The keyboard of a phone covers the bottom of the screen; the sheet with the name goes and stands on top of it.
  globalThis.visualViewport?.addEventListener('resize', () => {
    const gap = innerHeight - visualViewport.height;
    dialog.style.setProperty('--keyboard', dialog.open && gap > 90 && document.activeElement?.id === 'capy-name' ? gap + 'px' : '0px');
  });
  $('open').onclick = () => enter();
  document.getElementById('shop-capy').onclick = () => {
    // From your own cats to the closet, from the shop to the shop of the house.
    const mine = document.getElementById('shop-dialog').dataset.view === 'mine';
    document.getElementById('shop-dialog').close();
    enter(mine ? 'closet' : 'shop', mine ? undefined : 'clothes');
  };
  $('closet').onclick = () => openSheet('closet');
  $('decor').onclick = () => openSheet('decor');
  $('shop').onclick = () => openSheet('shop', current()?.pet.room === 'kitchen' || current()?.pet.room === 'bath' ? 'food' : 'clothes');
  // While you decorate or shop you can walk on to the next room; what you are looking at comes along.
  async function turn(step) {
    const {pet} = current(), item = trying?.item;
    if (open) open.chosen = null;
    await act.room(names[(names.indexOf(pet.room) + step + names.length) % names.length], step);
    if (item && trying?.item === item && isThing(item) && !isBall(item) && !rules.fixedRoom(rules.zoneOf(item))) {
      const {pet} = current();
      trying.spot = rules.findSpot(item, pet.room, pet.home).spot;
      render();
    }
  }
  $('previous').onclick = () => turn(-1);
  $('next').onclick = () => turn(1);
  $('me').onclick = () => openSheet('me');
  $('sheet-close').onclick = closeSheet;
  // The arrow closes a sheet first, then the house.
  $('back').onclick = event => { if (open && open.name !== 'hello') { event.preventDefault(); closeSheet(); } };
  dialog.addEventListener('cancel', event => { if (playing) event.preventDefault(); else if (open && open.name !== 'hello') { event.preventDefault(); closeSheet(); } });
  dialog.addEventListener('close', () => { stopGame?.(); clearTimeout(wakeTimer); open = trying = null; sheet.hidden = true; delete dialog.dataset.sheet; house.edit(false); house.stop(); music.start('tuin'); document.documentElement.classList.remove('in-house'); nudge(); });
  addEventListener('storage', () => { nudge(); render(); });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) house?.stop();
    else { nudge(); if (dialog.open) { house.start(); render(); checkSleep(); } }
  });
  // Needs go down and the light changes with the time of day.
  setInterval(() => { if (!document.hidden) { if (dialog.open) render(); else nudge(); } }, 60000);

  return {
    nudge,
    // From the big unlock screen: put it on or put it down at once.
    async use(item) {
      if (!read('capybara', null)) { enter(); return; }
      for (const other of document.querySelectorAll('dialog[open]')) if (other !== dialog && !other.classList.contains('unlock')) other.close();
      await enter();
      const mine = current().owned.find(thing => thing.id === item.id);
      if (!mine) return;
      if (isClothes(mine)) { await change(pet => { pet.outfit[rules.slotOf(mine)] = mine.id; }); sounds.pop(); house.animal.hop(1); house.animal.express('laugh', 1.5); sparkle(mine); house.say('Dank je wel! Staat me goed, hè?'); }
      else if (isBall(mine)) await change(pet => { pet.home.toy = mine.id; pet.room = 'living'; });
      else { dropped = mine.id; await change(pet => { const target = pet.home.placed[mine.id]?.room || rules.putDown(pet.home, mine, rules.fixedRoom(rules.zoneOf(mine)) || mine.room); pet.room = target; }); setTimeout(sounds.thud, 240); house.say('Tik er maar eens op!'); }
    }
  };
}
