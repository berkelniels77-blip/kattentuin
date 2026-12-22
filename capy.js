import {initCapyPresentation} from './capy-house.mjs';
import {unlock} from './unlock.mjs';
const rooms = {
  living: {label:'Woonkamer', icon:'🛋️', actions:['pet','play']},
  kitchen: {label:'Keuken', icon:'🥕', actions:[]},
  bath: {label:'Badkamer', icon:'🫧', actions:[]},
  bedroom: {label:'Slaapkamer', icon:'🌙', actions:['sleep']}
};
const needs = {
  food:{label:'Honger', rate:3.5, icon:'🥕'},
  water:{label:'Dorst', rate:4.5, icon:'💧'},
  clean:{label:'Hygiëne', rate:2.5, icon:'🫧'},
  joy:{label:'Blijheid', rate:2.8, icon:'♡'}
};
const items = [
  {id:'berry', label:'Bessenmix', icon:'🫐', cost:8, type:'Eten', effect:'food', gain:38, room:'kitchen'},
  {id:'melon', label:'Watermeloen', icon:'🍉', cost:12, type:'Eten', effect:'food', gain:48, room:'kitchen'},
  {id:'water', label:'Water', icon:'💧', cost:4, type:'Drinken', effect:'water', gain:27, room:'kitchen'},
  {id:'soap', label:'Zeep', icon:'🧼', cost:5, type:'Verzorging', effect:'clean', gain:30, room:'bath'},
  {id:'juice', label:'Appelsap', icon:'🧃', cost:8, type:'Drinken', effect:'water', gain:36, room:'kitchen'},
  {id:'bubbles', label:'Bubbelschuim', icon:'🫧', cost:10, type:'Verzorging', effect:'clean', gain:46, room:'bath'},
  {id:'ball', label:'Strandbal', icon:'🏐', cost:35, type:'Speelgoed', room:'living'},
  {id:'duck', label:'Badeend', icon:'🐤', cost:28, type:'Speelgoed', room:'bath'},
  {id:'rug', label:'Bloemenkleed', icon:'🌼', cost:55, type:'Meubel', room:'living'},
  {id:'pillow', label:'Sterrenkussen', icon:'⭐', cost:65, type:'Meubel', room:'bedroom'},
  {id:'plant', label:'Vensterplant', icon:'🪴', cost:45, type:'Meubel', room:'kitchen'},
  {id:'bow', label:'Lavendelstrik', icon:'🎀', cost:48, type:'Accessoire'},
  {id:'crown', label:'Kroontje', icon:'👑', cost:85, type:'Accessoire'},
  {id:'orange', label:'Mandarijntje', icon:'🍊', cost:32, type:'Accessoire'},
  {id:'star-glasses', label:'Sterrenbril', icon:'🕶️', type:'Accessoire', wheel:true},
  {id:'flower-wreath', label:'Bloemenkrans', icon:'🌸', type:'Accessoire', wheel:true}
];
const actions = {
  pet:['♡','Aaien','joy',14,'Dat voelt fijn.'],
  play:['🏐','Spelen','joy',26,'Nog een keertje?'],
  sleep:['🌙','Laten slapen','joy',0,'Welterusten!']
};

const carePause = {pet:5 * 60000, play:15 * 60000};
const sleepDuration = 8 * 3600000;
const sleeping = pet => Date.now() < (pet?.sleepUntil || 0);

export function settlePet(pet, now = Date.now()) {
  now = Math.max(now, pet.updated);
  const elapsed = now - pet.updated;
  const asleep = Math.max(0, Math.min(now, pet.sleepUntil || 0) - pet.updated);
  const awakeHours = (elapsed - asleep) / 3600000;
  const next = {...pet, updated:now, needs:{...pet.needs}};
  for (const [key, need] of Object.entries(needs)) {
    next.needs[key] = Math.max(18, Math.min(100, pet.needs[key] - awakeHours * need.rate));
  }
  return next;
}

export function initCapybara({read, write, coins, refreshWallet, transact, feedback, rewards}) {
  const $ = id => document.getElementById(id);
  const dialog = $('capy-dialog');
  const setup = $('capy-setup');
  const store = $('capy-store');
  const sleepScreen = $('capy-sleep-screen');
  let wakeTimer;
  let view = 'room';
  let reaction = '';
  let reactionTimer;
  dialog.addEventListener('close', () => {
    clearTimeout(reactionTimer);
    reaction = '';
  });
  const get = () => {
    const pet=read('capybara',null);
    return rewards.withStock(pet);
  };
  const allItems = () => [...items,...rewards.items()];
  const house=initCapyPresentation($,allItems);
  const availableAccessories = pet => allItems().filter(item => item.type === 'Accessoire' &&
    (item.wheel ? (read('wheel', {}).accessories?.includes(item.id) || rewards.hasItem(item.id)) : item.passExclusive || pet?.stock[item.id]));
  // A gold dot on the house while the capybara needs something.
  function nudge() {
    const pet = get(), now = pet && !sleeping(pet) ? Object.values(settlePet(pet).needs) : [];
    $('capy-open').classList.toggle('has-gift', now.some(value => value < 35));
  }
  function updateSleep() {
    nudge();
    clearTimeout(wakeTimer);
    const pet = get();
    if (!sleeping(pet)) {
      if (sleepScreen.open) sleepScreen.close();
      return;
    }
    $('capy-sleep-title').textContent = pet.name + ' slaapt';
    const remaining = pet.sleepUntil - Date.now();
    const minutes = Math.max(1, Math.ceil(remaining / 60000));
    $('capy-sleep-time').textContent = minutes >= 60
      ? Math.floor(minutes / 60) + ' uur en ' + (minutes % 60) + ' min'
      : minutes + ' min';
    if (!sleepScreen.open) sleepScreen.showModal();
    wakeTimer = setTimeout(() => {
      updateSleep();
      if (dialog.open) render();
    }, Math.min(remaining + 30, 60000));
  }
  sleepScreen.addEventListener('cancel', event => event.preventDefault());
  $('capy-wake').onclick = () => transact(() => {
    const saved = get();
    if (!saved) return;
    const pet = settlePet(saved);
    pet.sleepUntil = 0;
    if (save(pet)) react('Goedemorgen, slaapkop!', 'care', 'wake');
  });
  function save(pet) {
    if (write('capybara', pet) === false) return false;
    refreshWallet();
    updateSleep();
    return true;
  }
  function react(message, sound = 'care', kind) {
    reaction = message;
    feedback(sound);
    if (sound === 'care') rewards.care();
    render();
    $('capy-message').textContent = message;
    house.react(kind);
    clearTimeout(reactionTimer);
    reactionTimer = setTimeout(() => { reaction = ''; render(); }, 2300);
  }
  function portrait(pet) {
    const portrait = $('capy-pet');
    portrait.dataset.coat = pet.color;
    portrait.dataset.pattern = pet.pattern;
    house.portrait(pet);
    $('capy-sleep-model').hidden = !(Date.now() < pet.sleepUntil);
  }
  function render() {
    const saved = get();
    const pet = saved && settlePet(saved);
    $('capy-wallet').textContent = coins();
    $('capy-room').hidden = !pet || view !== 'room';
    setup.hidden = !!pet && view !== 'setup';
    store.hidden = !pet || view !== 'shop';
    $('capy-options').hidden = !pet;
    $('capy-shop').disabled = view === 'shop';
    dialog.dataset.view = view;
    $('capy-title').translate = !pet || view !== 'room';
    $('capy-title').textContent = !pet ? 'Je capibara' : view === 'shop' ? 'Huiswinkel' : view === 'setup' ? 'Uiterlijk' : pet.name;
    $('capy-mood').textContent = '';
    if (!pet) return;
    if (view === 'shop') {
      house.shop(items.filter(item=>!item.wheel),pet.stock,coins(),buy);
      return;
    }
    if (view !== 'room') return;
    const room = rooms[pet.room];
    $('capy-scene').dataset.room = pet.room;
    $('capy-room-name').textContent = room.label;
    house.room(pet.room,allItems().filter(item => item.room === pet.room && !item.effect && pet.stock[item.id]));
    portrait(pet);
    $('capy-message').textContent = reaction || (Date.now() < pet.sleepUntil ? 'Even lekker slapen…' :
      pet.needs.food < 35 ? 'Tijd voor een hapje.' : pet.needs.water < 35 ? 'Een slokje zou fijn zijn.' :
      pet.needs.clean < 35 ? 'Zullen we in bad?' : pet.needs.joy < 35 ? 'Zullen we samen spelen?' : 'Gezellig dat je er bent!');
    const [lowKey, lowValue] = house.stats(pet,needs);
    $('capy-mood').textContent = Date.now() < pet.sleepUntil ? 'Slaapt' : lowValue >= 70 ? 'Stralend blij' :
      lowValue >= 35 ? 'Tevreden' : ({food:'Heeft honger', water:'Heeft dorst', clean:'Wil in bad', joy:'Verveelt zich'})[lowKey];
    $('capy-rooms').replaceChildren(...Object.entries(rooms).map(([id, info]) =>
      house.roomTab(id, info.label, pet.room === id, () => mutate(pet => { pet.room = id; }))));
    const stocked = items.filter(item => item.room === pet.room && item.effect && pet.stock[item.id]);
    const controls = room.actions.map(id => {
      const readyAt = (pet.lastCare?.[id] || 0) + (carePause[id] || 0);
      const waiting = readyAt > Date.now();
      const minutes = Math.ceil((readyAt - Date.now()) / 60000);
      return house.tile({icon:id, fallback:actions[id][0], label:actions[id][1], kind:'action',
        detail:waiting ? 'over ' + minutes + ' min' : id === 'sleep' ? '8 uur lang' : '',
        disabled:waiting, onClick:() => care(id)});
    });
    const shortcut = (label, category) => house.tile({icon:'basket', label, detail:'naar de winkel', kind:'buy', onClick:() => openShop(category)});
    if (pet.room === 'kitchen' && !stocked.some(item => item.type === 'Eten')) controls.unshift(shortcut('Eten kopen', 'food'));
    const has = type => stocked.some(item => item.type === type);
    if (pet.room === 'kitchen' && !has('Drinken')) controls.push(shortcut('Drinken kopen', 'drinks'));
    if (pet.room === 'bath' && !has('Verzorging')) controls.push(shortcut('Zeep kopen', 'care'));
    $('capy-actions').replaceChildren(...controls, ...stocked.map(item =>
      house.tile({icon:item.id, fallback:item.icon, label:item.label, count:pet.stock[item.id],
        onClick:control => use(item, control)})));
  }
  function mutate(change, message, kind) {
    return transact(() => {
      const saved = get();
      if (!saved || sleeping(saved)) return;
      const pet = settlePet(saved);
      if (change(pet) === false) return;
      if (!save(pet)) return;
      if (message) react(typeof message === 'function' ? message() : message, 'care', kind);
      else render();
    });
  }
  function care(id) {
    return mutate(pet => {
      const now = Date.now();
      if (id === 'sleep') {
        pet.sleepUntil = now + sleepDuration;
        return;
      }
      pet.lastCare ||= {};
      if (now < (pet.lastCare[id] || 0) + carePause[id]) {
        react('Straks weer, geef me even tijd.');
        return false;
      }
      pet.lastCare[id] = now;
      const [, , need, gain] = actions[id];
      pet.needs[need] = Math.min(100, pet.needs[need] + gain + (id === 'play' && allItems().some(item => item.type === 'Speelgoed' && item.room === 'living' && pet.stock[item.id]) ? 8 : 0));
    }, actions[id][4], id);
  }
  function use(item, control) {
    return mutate(pet => {
      if (!pet.stock[item.id]) return false;
      house.toss(control, item);
      pet.stock[item.id]--;
      pet.sleepUntil = 0;
      pet.needs[item.effect] = Math.min(100, pet.needs[item.effect] + item.gain);
    }, item.label + ' gebruikt!', item.effect);
  }
  function buy(item) {
    return transact(() => {
      const saved = get();
      if (!saved || sleeping(saved)) return;
      const pet = settlePet(saved);
      if (coins() < item.cost || (!item.effect && pet.stock[item.id])) return;
      pet.spent += item.cost;
      pet.stock[item.id] = (pet.stock[item.id] || 0) + 1;
      if (item.type === 'Accessoire') pet.accessory = item.id;
      pet.needs.joy = Math.min(100, pet.needs.joy + 5);
      if (save(pet)) {
        feedback('coin');
        $('capy-shop-status').textContent = pet.name + ' is blij met ' + item.label + '!';
        house.purchase(item);
        render();
        // Food and soap are everyday shopping; everything that stays gets the big moment.
        if (!item.effect) unlock({name:item.label, art:house.picture(item), detail:item.type === 'Accessoire' ? pet.name + ' draagt het meteen.' : 'Het staat in de ' + rooms[item.room].label.toLowerCase() + '.'});
      }
    });
  }
  function edit() {
    const pet = get();
    view = 'setup';
    $('capy-name').value = pet?.name || '';
    $('capy-color').value = pet?.color || 'honey';
    $('capy-pattern').value = pet?.pattern || 'plain';
    const accessory = $('capy-accessory');
    accessory.replaceChildren(new Option('Geen', ''), ...availableAccessories(pet)
      .map(item => new Option(item.label, item.id)));
    accessory.value = pet?.accessory || '';
    house.updatePreview();
    render();
  }
  setup.onsubmit = event => {
    event.preventDefault();
    const name = $('capy-name').value.trim();
    if (!name) { $('capy-name').focus(); return; }
    transact(() => {
      const old = get();
      if (sleeping(old)) return;
      const pet = old ? settlePet(old) : {needs:{food:80, water:80, clean:85, joy:85}, stock:{}, spent:0,
        room:'living', updated:Date.now(), sleepUntil:0};
      Object.assign(pet, {name, color:$('capy-color').value, pattern:$('capy-pattern').value, accessory:availableAccessories(pet).some(item => item.id === $('capy-accessory').value) ? $('capy-accessory').value : ''});
      if (!save(pet)) return;
      view = 'room';
      react(old ? 'Een frisse nieuwe look!' : 'Welkom thuis, ' + name + '!', 'care', 'outfit');
    });
  };
  function openCapy(firstView) {
    view = firstView;
    if (view==='shop') house.shopCategory();
    if (!get()) edit();
    dialog.showModal();
    render();
  }
  $('capy-open').onclick = () => openCapy('room');
  $('shop-capy').onclick = () => {
    // From your own cats to the wardrobe, from the shop to the shop of the house.
    const wardrobe = $('shop-dialog').dataset.view === 'mine';
    $('shop-dialog').close();
    openCapy(wardrobe ? 'room' : 'shop');
    if (wardrobe) edit();
  };
  $('capy-edit').onclick = edit;
  function openShop(category) {
    house.shopCategory(category);
    view = 'shop';
    $('capy-shop-status').textContent = '';
    render();
  }
  $('capy-shop').onclick = openShop;
  // From the shop or the wardrobe the arrow goes back to the room first.
  $('capy-back').onclick = event => {
    if (view === 'room' || !get()) return;
    event.preventDefault();
    view = 'room';
    render();
  };
  $('capy-pet').onclick = () => care('pet');
  window.addEventListener('storage', () => {
    updateSleep();
    if (dialog.open) render();
  });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) updateSleep(); });
  // Needs drift and the light changes with the time of day, so refresh an open room every minute.
  setInterval(() => { if (dialog.open && view === 'room' && !document.hidden) render(); }, 60000);
  return updateSleep;
}
