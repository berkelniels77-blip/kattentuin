// Piling up mandarins: they fall from the ceiling of the living room, you move the capybara and catch them on its head.
// The pile sways when you move fast. Eight on top of each other is a full pile and gives coins; three on the floor and
// it is over. The house lends its room, its capybara and its pictures (house.borrow).
import {mandarins} from './capy-items.mjs';
import {sounds} from './capy-sound.mjs';
import {thingArt} from './capy-things.mjs';

const el = (tag, name, text) => { const node = document.createElement(tag); if (name) node.className = name; if (text !== undefined) node.textContent = text; return node; };
const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
const middle = 206, reach = 142, thick = 21, wide = 32;

// Ends with {score, piles, again}. `earn` tells how many coins a number of piles is still worth today; `onStart` gets a
// way to stop at once, for when the house closes in the middle of it.
export function playMandarins(house, panel, {best = 0, earn, onStart}) {
  return new Promise(finish => {
    const {animal, fx, scene} = house, falling = [], pile = [];
    let score = 0, piles = 0, lives = 3, x = 0, speed = 0, target = 0, sway = 0, swaying = 0, next = 1.1, column = 200, over = false, hold = 0;
    const room = house.borrow(tick);
    house.say('');

    const bar = el('div', 'cg-bar'), left = el('span', 'cg-lives'), number = el('strong', 'cg-score', '0'), stop = el('button', 'round'), help = el('p', 'cg-help', 'Schuif met je vinger en vang ze op zijn hoofd!');
    stop.type = 'button';
    stop.setAttribute('aria-label', 'Stoppen');
    stop.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>';
    stop.onclick = () => end();
    left.innerHTML = [1, 2, 3].map(() => thingArt('mandarijn')).join('');
    left.setAttribute('role', 'img');
    number.setAttribute('role', 'status');
    bar.append(left, number, stop);
    panel.replaceChildren(bar, help);
    panel.hidden = false;
    lifeLabel();
    function lifeLabel() { left.setAttribute('aria-label', 'Nog ' + lives + ' kansen'); }

    const steer = event => { if (!over && (event.buttons || event.pointerType === 'mouse' || event.type === 'pointerdown')) target = clamp((event.clientX - scene.getBoundingClientRect().left) / room.unit - middle, -reach, reach); };
    const keys = event => { const step = {ArrowLeft: -46, ArrowRight: 46}[event.key]; if (step && !over) { event.preventDefault(); target = clamp(target + step, -reach, reach); } };
    for (const name of ['pointerdown', 'pointermove']) scene.addEventListener(name, steer);
    addEventListener('keydown', keys);

    function drop() {
      const node = el('span', 'cg-fruit');
      node.innerHTML = thingArt('mandarijn');
      room.air.append(node);
      // Never further away than you can walk in time.
      const far = Math.min(230, 120 + score * 4);
      column = clamp(column + (Math.random() * 2 - 1) * far, 62, 350);
      falling.push({node, x: column * room.unit, y: -30, turn: Math.random() * 60 - 30, spin: (Math.random() - .5) * 160});
    }
    const place = (fruit, px, py, turn) => { const size = wide * room.unit; fruit.node.style.transform = `translate(${(px - size / 2).toFixed(1)}px,${(py - size).toFixed(1)}px) rotate(${turn.toFixed(0)}deg)`; };

    function tick(dt) {
      const unit = room.unit;
      speed += ((target - x) * 150 - speed * 21) * dt;
      x += speed * dt;
      room.petTo(x);
      animal.tilt(clamp(speed * .022, -8, 8));
      swaying += ((-speed * .05 - sway) * 70 - swaying * 6.5) * dt;
      sway += swaying * dt;
      const [hx, hy] = room.part('top'), lean = (sway + Math.sin(performance.now() / 420) * .4) * unit, at = i => [hx + lean * (i + 1) ** 1.35 * .32, hy + 9 * unit - i * thick * unit];
      pile.forEach((fruit, i) => { const [px, py] = at(i); fruit.off *= 1 - Math.min(1, dt * 1.5); place(fruit, px + fruit.off, py, fruit.turn * .5 + lean * .6); });
      if (over) return;
      if (hold > 0) { hold -= dt; return; }

      next -= dt;
      if (next <= 0) { drop(); next = Math.max(.52, 1.35 - score * .021); }
      const fast = Math.min(345, 150 + score * 4.6) * unit, ground = room.at(0, 116)[1];
      for (const fruit of [...falling]) {
        const before = fruit.y;
        fruit.y += fast * dt; fruit.turn += fruit.spin * dt;
        const [px, py] = at(pile.length);
        if (before <= py + 2 && fruit.y >= py && Math.abs(fruit.x - px) < 31 * unit) catchIt(fruit, fruit.x - px);
        else if (fruit.y >= ground) miss(fruit, ground);
        else place(fruit, fruit.x, fruit.y, fruit.turn);
      }
      const low = falling.reduce((low, fruit) => !low || fruit.y > low.y ? fruit : low, null), box = scene.getBoundingClientRect();
      animal.look(low ? [box.left + low.x, box.top + low.y] : null);
    }
    function catchIt(fruit, off) {
      falling.splice(falling.indexOf(fruit), 1);
      pile.push(Object.assign(fruit, {off, turn: off * .4}));
      fruit.node.classList.add('piled');
      score++;
      number.textContent = score;
      help.hidden = true;
      swaying += off * .16;
      sounds.pop(.8 + pile.length * .09);
      animal.nod();
      const [px, py] = [fruit.x, fruit.y];
      if (!room.calm()) fx.burst('leaf', px, py, 3, {color: '#7cb84f', speed: 70, size: .6});
      if (pile.length === mandarins.pile) full();
    }
    function full() {
      piles++;
      hold = .75;
      sounds.level();
      animal.express('laugh', 1.2);
      const coins = earn(piles) - earn(piles - 1), done = pile.splice(0);
      done.forEach((fruit, i) => setTimeout(() => {
        const box = fruit.node.getBoundingClientRect(), frame = scene.getBoundingClientRect();
        if (!room.calm()) fx.burst(i % 2 ? 'confetti' : 'star', box.left - frame.left + box.width / 2, box.top - frame.top + box.height / 2, 5, {color: i % 2 ? undefined : ['#ffb347', '#ffd34f'], speed: 170});
        fruit.node.remove();
      }, (done.length - i) * 45));
      const [hx, hy] = room.part('top');
      fx.say(coins ? '+' + coins : (globalThis.Language?.t('Volle toren!') ?? 'Volle toren!'), hx, hy - mandarins.pile * thick * room.unit - 14, coins ? '#a8660a' : '#d9466c');
      if (coins) sounds.coin();
    }
    function miss(fruit, ground) {
      falling.splice(falling.indexOf(fruit), 1);
      lives--;
      left.children[lives]?.classList.add('gone');
      lifeLabel();
      sounds.splash(); sounds.oops();
      animal.shiver(.35);
      if (!room.calm()) fx.burst('drop', fruit.x, ground - 8, 9, {color: '#f7953c', up: 130, g: 640, speed: 120, size: .6, life: .6});
      place(fruit, fruit.x, ground, fruit.turn);
      fruit.node.classList.add('gone');
      setTimeout(() => fruit.node.remove(), 400);
      if (lives <= 0) end();
    }
    let gone = false;
    function leave(more) {
      if (gone) return;
      gone = true;
      for (const fruit of pile.splice(0)) fruit.node.remove();
      panel.hidden = true;
      panel.replaceChildren();
      animal.tilt(0);
      room.give();
      finish({score, piles, again: more});
    }
    onStart?.(() => { end(); leave(false); });
    function end() {
      if (over) return;
      over = true;
      target = 0;
      animal.look(null);
      for (const fruit of falling.splice(0)) fruit.node.remove();
      for (const name of ['pointerdown', 'pointermove']) scene.removeEventListener(name, steer);
      removeEventListener('keydown', keys);
      const record = score > best, coins = earn(piles), card = el('div', 'cg-card'), again = el('button', 'big', 'Nog een keer'), done = el('button', 'ghost', 'Klaar');
      again.type = done.type = 'button';
      card.append(el('strong', 'cg-total', score === 1 ? '1 mandarijn' : score + ' mandarijnen'), el('span', '', !score ? 'Bijna! Probeer het nog eens.' : record && (best || score > 15) ? 'Nieuw record!' : record ? 'Een mooi begin!' : 'Je record is ' + best + '.'));
      card.append(el('span', '', coins ? 'Je krijgt ' + coins + ' muntjes.' : piles ? 'Je hebt alle muntjes van vandaag al.' : 'Bij ' + mandarins.pile + ' op elkaar krijg je muntjes.'), again, done);
      if (record && score) { sounds.level(); animal.express('laugh', 2); }
      panel.replaceChildren(card);
      again.onclick = () => leave(true);
      done.onclick = () => leave(false);
      again.focus({preventScroll: true});
    }
  });
}
