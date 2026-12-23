import {dutchDay} from './economy.mjs';
import {drawPrize, tableFor, waitTime} from './wheel-table.mjs';
export {wheelCats} from './wheel-table.mjs';
import {rarityOf} from './rarity.mjs';
import {unlock} from './unlock.mjs';
import {itemArt} from './capy-art.mjs';
import {createSky} from './capy-fx.mjs';
import {calm, hop, mood, shake} from './cat-life.mjs';
import {rattle, sparkle} from './wheel-show.mjs';

export function dailyVisit(state, day = dutchDay(Date.now())) {
  if (day <= (state.visitDay ?? -Infinity)) return state;
  const streak = day === state.visitDay + 1 ? (state.streak || 0) + 1 : 1;
  return {...state, visitDay:day, streak};
}
// busy(): something else wants to show itself first, so the wheel waits.
export function initWheel({read, write, transact, refreshWallet, feedback, onSpin, wear, useItem, busy}) {
  const $ = id => document.getElementById(id);
  const dialog = $('wheel-dialog');
  const disk = $('wheel-disk');
  const saved = () => read('wheel', {});
  // Your cat sits in the middle and gets dizzy; the pointer ticks; stars at the end.
  const sky = createSky(dialog, 120), hub = () => dialog.querySelector('.wheel-hub.cat-live');
  let spinning = false, table = null, angle = 0;
  // Its slices and the list below it. In a special week it is another wheel.
  function fill() {
    const now = tableFor();
    if (table === now) return;
    table = now;
    const last = saved().last;
    // Where it stood still, unless that was on another wheel.
    angle = last && last.week === table.start ? 360 - last.angle : 0;
    disk.style.transform = 'rotate(' + angle + 'deg)';
    let end = 0;
    disk.replaceChildren();
    const stops = table.prizes.map(prize => {
      const start = end, label = document.createElement('span');
      end += prize.weight;
      label.style.setProperty('--at', (start + prize.weight / 2) * 3.6 + 'deg');
      if (prize.jackpot) label.className = 'jackpot';
      for (const file of prize.jackpot ? [] : prize.cats ? ['./skin-' + prize.cats.at(-1) + '.svg'] : prize.coins ? ['./assets/coin.svg'] : prize.xp ? ['./assets/bliksem.svg'] : []) {
        const icon = document.createElement('img');
        icon.src = file;
        icon.alt = '';
        label.append(icon);
      }
      if (prize.icon) label.append(prize.icon);
      disk.append(label);
      // A thin line between the parts.
      return `${prize.color} ${start}% ${end - .35}%,${table.line} ${end - .35}% ${end}%`;
    });
    disk.style.background = 'conic-gradient(' + stops.join(',') + ')';
    $('wheel-odds').replaceChildren(...table.prizes.map(prize => {
      const row = document.createElement('li');
      row.textContent = prize.weight + '% ' + prize.label;
      return row;
    }));
    $('wheel-again').textContent = 'Win je een katje of accessoire opnieuw, dan krijg je ' + table.again + ' muntjes.';
    $('wheel-note').hidden = !table.hours;
    $('wheel-note').textContent = table.hours ? 'Deze week: grotere prijzen, en elke ' + table.hours + ' uur een gratis draai.' : '';
  }
  fill();

  function update() {
    if (!spinning) fill();
    const state = saved();
    const days = state.streak || 0;
    $('wheel-streak').textContent = days + (days === 1 ? ' dag' : ' dagen') + ' op rij gespeeld';
    const remaining = waitTime(state);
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
    fill();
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
      rattle(disk, dialog.querySelector('.wheel-pointer'), table.prizes.map(prize => (end += prize.weight) * 3.6), 2650, () => feedback('tick'));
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
    // A lot of coins: they jump off the wheel.
    if (next.last.coins >= 250 && !calm()) {
      const r = disk.getBoundingClientRect();
      sky.fx.burst('coin', r.left + r.width / 2, r.top + r.height / 2, next.last.jackpot ? 70 : 28, {speed: 620, up: 320, g: 620, spread: 5, drag: .7, size: 1.2, life: 2});
      sky.wake();
    }
    if (!calm()) await new Promise(done => setTimeout(done, 620));
    if (dialog.open) showPrize(next.last);
  };
  function showPrize({label, coins, xp, cat, accessory, icon, again}) {
    if (cat) return unlock({name:label, art:'./skin-' + cat + '.svg', rarity:rarityOf(cat), detail:'Een nieuwe kat voor je verzameling.',
      action:{label:'Kies ' + label, run:() => wear?.(cat)}});
    if (accessory) {
      const item = {id:accessory, icon};
      return unlock({name:label, art:itemArt(item), detail:'Je capibara kan het dragen.', action:{label:'Trek aan', run:() => useItem?.(item)}});
    }
    if (xp) return unlock({name:label, art:'./assets/bliksem.svg', detail:'Gewonnen met het prijzenrad.'});
    unlock({name:coins + ' muntjes', art:'./assets/coin.svg', detail:again ? 'Deze prijs had je al, dus krijg je muntjes.' : 'Gewonnen met het prijzenrad.'});
  }
  setInterval(() => {
    if (dialog.open) {
      // Keep focus on the same control while the countdown updates.
      const minutes = Math.ceil(waitTime(saved()) / 60000);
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
