// The poker hand of the casino week: a card for every solved puzzle, and with five of them you play. The rules are in
// casino.mjs; this is the button on the home screen, the card on the winning screen and the table itself.
import {deal, freshHand, hands, heightOf, isCasinoWeek, nextHand, play, rank, suits} from './casino.mjs';
import {createSky} from './capy-fx.mjs';
import {calm} from './cat-life.mjs';

const $ = id => document.getElementById(id);
const paths = {
  heart: 'M12 21C-1 12 2 3 7.5 3 10 3 12 5 12 6.5 12 5 14 3 16.5 3 22 3 25 12 12 21Z', diamond: 'M12 1.5 20 12l-8 10.5L4 12Z',
  spade: 'M12 2q12 9.5 10.5 14.5-2 5-8.5 1.5l2 5H8l2-5q-6.5 3.5-8.5-1.5Q0 11.5 12 2Z', club: 'M12 2a5 5 0 0 1 4.3 7.5 5 5 0 1 1-2.5 8.3L16 23H8l2.2-5.2A5 5 0 1 1 7.7 9.5 5 5 0 0 1 12 2Z'
};
const suitSvg = suit => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[suit]}"/></svg>`;
const suitNames = {heart: 'harten', spade: 'schoppen', diamond: 'ruiten', club: 'klaver'};
// Jack, queen and king are cats of the week.
const court = {11: 'croupier', 12: 'jackpot', 13: 'pokerface-koning'}, english = () => globalThis.Language?.current !== 'nl';
const letter = height => height < 11 ? String(height) : (english() ? 'JQKA' : 'BVHA')[height - 11];
export function cardArt(card, tag = 'span') {
  const node = document.createElement(tag), height = heightOf(card), suit = suits[card % 4], sign = letter(height);
  node.className = 'card ' + (card % 2 ? 'black' : 'red');
  node.translate = false;
  node.innerHTML = `<span class="card-face" aria-hidden="true"><b>${sign}</b><i>${suitSvg(suit)}</i>${court[height] ? `<img src="./assets/skin-${court[height]}.svg" alt="">` : `<em>${suitSvg(suit)}</em>`}</span><span class="card-back" aria-hidden="true"></span>`;
  node.dataset.name = (globalThis.Language?.t(suitNames[suit]) || suitNames[suit]) + ' ' + sign;
  return node;
}

export function initPoker({read, write, transact, refreshWallet, feedback, openPuzzle}) {
  const dialog = $('poker-dialog'), chip = $('poker-open'), sky = createSky(dialog, 160);
  const saved = () => ({...freshHand(), ...read('poker', null)});
  let picked = new Set(), playing = false;

  function refresh() {
    const {hand, done} = saved(), full = hand.length === 5 && !done;
    chip.hidden = !isCasinoWeek() && !full;
    chip.classList.toggle('full', full);
    chip.lastElementChild.textContent = full ? 'Speel!' : (done ? 0 : hand.length) + '/5';
    chip.setAttribute('aria-label', 'Pokerhand, ' + (full ? 'klaar om te spelen' : (done ? 0 : hand.length) + ' van 5 kaarten'));
  }
  // A puzzle is solved: a card. On the winning screen it lies between the other things you earned.
  async function won(list, still) {
    if (!isCasinoWeek()) return;
    const next = await transact(() => { const state = deal(saved()); return write('poker', state) ? state : null; });
    if (!next) return;
    refresh();
    if (!still()) return;
    const full = next.hand.length === 5, item = document.createElement('li'), button = document.createElement('button');
    item.className = 'gain-card' + (full ? ' full' : '');
    item.style.setProperty('--i', list.children.length);
    button.type = 'button';
    button.append(cardArt(next.hand.at(-1)), full ? 'Speel je hand' : next.hand.length + ' van 5');
    button.onclick = open;
    item.append(button);
    list.append(item);
    setTimeout(() => feedback('flap'), 700);
    if (full && !next.stash) setTimeout(() => { if (still() && !document.hidden && !document.querySelector('dialog[open]')) open(); }, 3200);
  }
  function draw(fresh = []) {
    const state = saved(), {hand, done} = state, full = hand.length === 5, left = 5 - hand.length, now = full && rank(hand);
    const table = $('poker-cards');
    table.replaceChildren(...Array.from({length: 5}, (_, place) => {
      if (place >= hand.length) { const empty = document.createElement('span'); empty.className = 'card empty'; return empty; }
      const card = cardArt(hand[place], 'button');
      card.type = 'button';
      card.disabled = !full || !!done || playing;
      card.classList.toggle('picked', picked.has(place));
      card.setAttribute('aria-pressed', String(picked.has(place)));
      card.setAttribute('aria-label', card.dataset.name);
      if (fresh.includes(place)) { card.classList.add('turns'); card.style.setProperty('--i', fresh.indexOf(place)); }
      card.onclick = () => { picked.has(place) ? picked.delete(place) : picked.add(place); feedback('flap'); draw(); $('poker-cards').children[place].focus({preventScroll: true}); };
      return card;
    }));
    const prize = done && hands.find(item => item.id === done);
    $('poker-name').textContent = playing ? 'Spannend…' : now ? now.name : 'Pokerhand';
    $('poker-text').textContent = playing ? '' : prize ? 'Gewonnen: ' + prize.coins + ' muntjes!' : full ? 'Tik op de kaarten die je wilt ruilen. Dat mag één keer.'
      : left === 1 ? 'Nog 1 puzzel en je kunt spelen.' : 'Elke puzzel die je oplost geeft een kaart. Nog ' + left + ' en je kunt spelen.';
    const action = $('poker-action');
    action.disabled = playing;
    action.textContent = done ? 'Nieuwe hand' : !full ? 'Speel een puzzel' : picked.size ? picked.size === 1 ? 'Ruil 1 kaart' : 'Ruil ' + picked.size + ' kaarten' : 'Houd deze hand';
    for (const row of $('poker-prizes').children) row.classList.toggle('now', !playing && now?.id === row.dataset.id);
  }
  async function turn() {
    const state = saved();
    if (state.done) {
      const next = await transact(() => { const fresh = nextHand(saved()); return write('poker', fresh) ? fresh : null; });
      if (next) { draw(next.hand.map((_, i) => i)); refresh(); if (next.hand.length) feedback('flap'); }
      return;
    }
    if (state.hand.length < 5) { dialog.close(); openPuzzle(); return; }
    const places = [...picked].sort();
    const next = await transact(() => { const after = play(saved(), places); return after && write('poker', after) ? after : null; });
    picked = new Set();
    if (!next) return draw();
    playing = !!places.length && !calm();
    draw(places);
    if (playing) {
      feedback('flap');
      await new Promise(done => setTimeout(done, 700 + places.length * 220));
      playing = false;
      draw();
    }
    refresh();
    refreshWallet();
    const level = hands.findIndex(item => item.id === next.done);
    feedback(level > 2 ? 'win' : 'coin');
    if (!calm()) {
      const box = $('poker-cards').getBoundingClientRect(), x = box.left + box.width / 2, y = box.top + box.height / 2;
      sky.fx.burst('coin', x, y, 8 + level * 10, {speed: 300 + level * 45, up: 220, g: 620, spread: 5, drag: .8, size: 1.1, life: 1.7});
      if (level > 3) sky.fx.burst('star', x, y, 30, {color: ['#ffc23d', '#ffe08a', '#fff'], speed: 480, up: 80, g: 240, drag: 1.2, life: 1.5});
      sky.wake();
    }
  }
  function open() {
    if (dialog.open) return;
    picked = new Set();
    playing = false;
    const {hand, done} = saved();
    draw(hand.length === 5 && !done ? [0, 1, 2, 3, 4] : []);
    dialog.showModal();
    $('poker-action').focus({preventScroll: true});
  }
  $('poker-prizes').replaceChildren(...[...hands].reverse().map(hand => {
    const row = document.createElement('li'), name = document.createElement('span'), coins = document.createElement('b'), icon = document.createElement('img');
    row.dataset.id = hand.id;
    name.textContent = hand.name;
    icon.src = './assets/coin.svg';
    icon.alt = '';
    coins.append(icon, String(hand.coins));
    row.append(name, coins);
    return row;
  }));
  $('poker-action').onclick = turn;
  chip.onclick = open;
  document.addEventListener('visibilitychange', refresh);
  document.addEventListener('season', refresh);
  window.addEventListener('storage', event => { if (event.key?.endsWith('.poker')) { refresh(); if (dialog.open && !playing) draw(); } });
  setInterval(() => { if (!document.hidden) refresh(); }, 60000);
  refresh();
  return {won, open, refresh, coins: () => saved().coins};
}
