import {dutchDay,nextMidnight} from './economy.mjs';
import {rarityOf} from './rarity.mjs';
import {unlock} from './unlock.mjs';
import {itemArt} from './capy-art.mjs';
import {createSky} from './capy-fx.mjs';
import {calm, hop, mood, shake} from './cat-life.mjs';
import {rattle, sparkle} from './wheel-show.mjs';

export const wheelCats = [
  {id:'aurora', name:'Aurora'},
  {id:'saffier', name:'Saffier'}
];
const prizes = [
  {label:'10 muntjes', icon:'10', coins:10, weight:12, color:'#f6cfa4', table:'#c42a3a'},
  {label:'25 muntjes', icon:'25', coins:25, weight:18, color:'#edacc6', table:'#2f2733'},
  {label:'45 muntjes', icon:'45', coins:45, weight:25, color:'#c1acd9', table:'#c42a3a'},
  {label:'65 muntjes', icon:'65', coins:65, weight:31, color:'#a6d6c1', table:'#2f2733'},
  {label:'Sterrenbril', icon:'🕶️', accessory:'star-glasses', weight:4, color:'#f9d983', table:'#c42a3a'},
  {label:'Bloemenkrans', icon:'🌸', accessory:'flower-wreath', weight:4, color:'#f591ad', table:'#1f8a5a'},
  {label:'Aurora', icon:'✦', cat:'aurora', weight:3, color:'#8ccfda', table:'#c42a3a'},
  {label:'Saffier', icon:'◆', cat:'saffier', weight:3, color:'#9c9ae7', table:'#2f2733'}
];
export const spinDelay = 4 * 3600000;

function remainingTime(state,now=Date.now()) {
  const day=dutchDay(now);
  const previous=state.spinDay ?? (state.nextSpin ? dutchDay(state.nextSpin-spinDelay) : -Infinity);
  return previous>=day ? nextMidnight(now)-now : 0;
}
export function dailyVisit(state, day = dutchDay(Date.now())) {
  if (day <= (state.visitDay ?? -Infinity)) return state;
  const streak = day === state.visitDay + 1 ? (state.streak || 0) + 1 : 1;
  return {...state, visitDay:day, streak};
}
export function drawPrize(state, now = Date.now(), random = crypto) {
  if (remainingTime(state,now)) return null;
  const sample = new Uint32Array(1);
  const ceiling = Math.floor(2 ** 32 / 100) * 100;
  do { random.getRandomValues(sample); } while (sample[0] >= ceiling);
  const roll = sample[0] % 100;
  let start = 0;
  for (const prize of prizes) {
    if (roll < start + prize.weight) {
      const cats = [...(state.cats || [])];
      const accessories = [...(state.accessories || [])];
      const duplicate = cats.includes(prize.cat) || accessories.includes(prize.accessory);
      if (prize.cat && !duplicate) cats.push(prize.cat);
      if (prize.accessory && !duplicate) accessories.push(prize.accessory);
      const coins = duplicate ? 65 : prize.coins || 0;
      return {...state, spinDay:dutchDay(now),nextSpin:nextMidnight(now), coins:(state.coins || 0) + coins, cats, accessories,
        last:{label:duplicate ? 'Dubbel gewonnen · 65 muntjes' : prize.label, angle:(start + prize.weight / 2) * 3.6}};
    }
    start += prize.weight;
  }
}

// busy(): something else wants to show itself first, so the wheel waits.
export function initWheel({read, write, transact, refreshWallet, feedback, onSpin, wear, useItem, busy}) {
  const $ = id => document.getElementById(id);
  const dialog = $('wheel-dialog');
  const disk = $('wheel-disk');
  const saved = () => read('wheel', {});
  // Your cat sits in the middle and gets dizzy; the pointer ticks; stars at the end.
  const sky = createSky(dialog, 120), hub = () => dialog.querySelector('.wheel-hub.cat-live');
  let spinning = false;
  let angle = saved().last ? 360 - saved().last.angle : 0;
  disk.style.transform = 'rotate(' + angle + 'deg)';
  let stop = 0;
  for (const prize of prizes) {
    const start = stop;
    stop += prize.weight;
    const label = document.createElement('span');
    label.style.setProperty('--at', (start + prize.weight / 2) * 3.6 + 'deg');
    if (prize.coins || prize.cat) {
      const icon = document.createElement('img');
      icon.src = prize.cat ? './skin-' + prize.cat + '.svg' : './assets/coin.svg';
      icon.alt = '';
      label.append(icon);
    }
    if (!prize.cat) label.append(prize.icon);
    disk.append(label);
  }
  // Its colours, with a thin line between the parts. In the casino week it is a roulette wheel.
  const root = document.documentElement;
  function dye() {
    const casino = root.dataset.seasonMood === 'casino', line = casino ? '#f0c763 ' : '#fff ';
    let end = 0;
    disk.style.background = 'conic-gradient(' + prizes.map(prize => {
      const start = end;
      end += prize.weight;
      return (casino ? prize.table : prize.color) + ' ' + start + '% ' + (end - .35) + '%,' + line + (end - .35) + '% ' + end + '%';
    }).join(',') + ')';
  }
  dye();
  new MutationObserver(dye).observe(root, {attributes: true, attributeFilter: ['data-season-mood']});
  $('wheel-odds').replaceChildren(...prizes.map(prize => {
    const row = document.createElement('li');
    row.textContent = prize.weight + '% ' + prize.label;
    return row;
  }));

  function update() {
    const state = saved();
    const days = state.streak || 0;
    $('wheel-streak').textContent = days + (days === 1 ? ' dag' : ' dagen') + ' op rij gespeeld';
    const remaining = remainingTime(state);
    const minutes = Math.ceil(remaining / 60000);
    dialog.classList.toggle('spinning', spinning);
    $('wheel-spin').disabled = spinning || !!remaining;
    $('wheel-spin').textContent = spinning ? 'Het rad draait…' : remaining
      ? 'Volgende draai over ' + (minutes >= 60 ? Math.floor(minutes / 60) + 'u ' : '') + (minutes % 60) + 'm'
      : 'Draai aan het rad';
    if (!spinning) $('wheel-result').textContent = state.last ? 'Laatste prijs: ' + state.last.label.replace(' · ', ', ') : 'Je eerste draai staat klaar.';
  }
  function visit(manual = false) {
    if (document.hidden || (!manual && ($('home').hidden || document.querySelector('dialog[open]') || busy?.()))) return;
    transact(() => {
      if (!manual && ($('home').hidden || document.querySelector('dialog[open]'))) return;
      const state = saved();
      const next = dailyVisit(state);
      if (next !== state && !write('wheel', next)) return;
      if (!manual && next === state) return;
      update();
      if (!dialog.open) dialog.showModal();
    });
  }
  $('wheel-open').onclick = () => visit(true);
  $('wheel-spin').onclick = async () => {
    if (spinning) return;
    const next = await transact(() => {
      const result = drawPrize(saved());
      return result && write('wheel', result) ? result : null;
    });
    if (!next) { update(); return; }
    onSpin?.();
    spinning = true;
    update();
    $('wheel-result').textContent = 'Spannend…';
    const target = (360 - next.last.angle) % 360;
    const travel = 360 * 5 + (target - angle % 360 + 360) % 360;
    const finish = angle + travel;
    if (!calm()) {
      const animation = disk.animate([{transform:'rotate('+angle+'deg)'},{transform:'rotate('+finish+'deg)'}],
        {duration:2700, easing:'cubic-bezier(.13,.73,.14,1)', fill:'forwards'});
      let end = 0;
      rattle(disk, dialog.querySelector('.wheel-pointer'), prizes.map(prize => (end += prize.weight) * 3.6), 2650, () => feedback('tick'));
      if (hub()) { mood(hub(), 'small', 2600); shake(hub()); }
      try { await animation.finished; } catch {}
      disk.style.transform = 'rotate(' + finish + 'deg)';
      animation.cancel();
    } else disk.style.transform = 'rotate(' + finish + 'deg)';
    angle = finish;
    spinning = false;
    refreshWallet();
    feedback('coin');
    update();
    $('wheel-result').textContent = 'Gewonnen: ' + next.last.label.replace(' · ', ', ') + '!';
    if (hub()) { mood(hub(), 'glad', 1600); hop(hub(), 12); }
    sparkle(sky, disk);
    if (!calm()) await new Promise(done => setTimeout(done, 620));
    if (dialog.open) showPrize(next.last.label);
  };
  function showPrize(label) {
    const prize = prizes.find(item => item.label === label);
    if (prize?.cat) return unlock({name:label, art:'./skin-' + prize.cat + '.svg', rarity:rarityOf(prize.cat), detail:'Een nieuwe kat voor je verzameling.',
      action:{label:'Kies ' + label, run:() => wear?.(prize.cat)}});
    if (prize?.accessory) {
      const item = {id:prize.accessory, icon:prize.icon};
      return unlock({name:label, art:itemArt(item), detail:'Je capibara kan het dragen.', action:{label:'Trek aan', run:() => useItem?.(item)}});
    }
    unlock({name:prize ? label : '65 muntjes', art:'./assets/coin.svg', detail:prize ? 'Gewonnen met het prijzenrad.' : 'Deze prijs had je al, dus krijg je muntjes.'});
  }
  setInterval(() => {
    if (dialog.open) {
      // Keep focus on the same control while the countdown updates.
      const minutes = Math.ceil(remainingTime(saved()) / 60000);
      if (!spinning) {
        $('wheel-spin').disabled = !!minutes;
        $('wheel-spin').textContent = minutes ? 'Volgende draai over ' + Math.floor(minutes / 60) + 'u ' + (minutes % 60) + 'm' : 'Draai aan het rad';
      }
    } else visit();
  }, 15000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) visit(); });
  for (const other of document.querySelectorAll('dialog')) {
    if (other !== dialog) other.addEventListener('close', () => visit());
  }
  window.addEventListener('storage', event => { if (dialog.open && event.key?.endsWith('.wheel')) update(); });
  return visit;
}
