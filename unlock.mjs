// Something new is yours: it fills the whole screen. First only its shadow, then it jumps into colour with a burst
// of sparks, and then its name and what you can do with it. Several at once come one after the other.
// Styling: "Unlock" in basis.css. Only a show; the thing itself is already saved when this opens.
import {enliven} from './cat-life.mjs';
import {sfx} from './spellen/sfx.mjs';

const queue = [], afterwards = [];
let dialog, showing = false;

const el = (tag, className, content) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (content) node.textContent = content;
  return node;
};

// art: a picture address or a drawn element. rarity: {key, label} or nothing. action: {label, run} or nothing.
// after: runs once this screen is gone. quiet: it already has a sound of its own.
export function unlock(prize) {
  queue.push(prize);
  if (prize.after) afterwards.push(prize.after);
  if (!showing) next();
}

const finish = () => { for (const run of afterwards.splice(0)) run(); };
function next() {
  const prize = queue.shift();
  showing = !!prize;
  if (!prize) { if (dialog?.open) dialog.close(); return finish(); }
  if (!dialog) {
    dialog = el('dialog', 'unlock');
    dialog.setAttribute('aria-labelledby', 'unlock-name');
    // A tap while it is still appearing skips straight to the end.
    dialog.addEventListener('click', event => { if (!event.target.closest('button')) dialog.classList.add('now'); });
    dialog.addEventListener('cancel', event => { event.preventDefault(); next(); });
    // Also when something else closes it, nothing stays waiting.
    dialog.addEventListener('close', () => { if (showing) { queue.length = 0; showing = false; finish(); } });
    document.body.append(dialog);
  }
  dialog.classList.remove('now');
  dialog.dataset.rarity = prize.rarity?.key || 'cadeau';
  const stage = el('div', 'unlock-stage'), art = el('div', 'unlock-art');
  if (typeof prize.art === 'string') {
    const picture = el('img');
    picture.src = prize.art;
    picture.alt = '';
    art.append(picture);
    // A cat looks around as soon as it is out of the shadow.
    enliven(picture);
  } else if (prize.art) art.append(prize.art);
  stage.setAttribute('aria-hidden', 'true');
  stage.append(el('i', 'unlock-flash'), art, ...Array.from({length: 22}, (_, i) => {
    const spark = el('i', 'unlock-spark'), turn = (i + Math.random() * .7) / 22 * Math.PI * 2, far = 130 + Math.random() * 110;
    spark.style.setProperty('--x', Math.round(Math.cos(turn) * far) + 'px');
    spark.style.setProperty('--y', Math.round(Math.sin(turn) * far) + 'px');
    spark.style.setProperty('--s', (.6 + Math.random() * .9).toFixed(2));
    return spark;
  }));
  const name = el('h2', '', prize.name), words = el('div', 'unlock-text');
  name.id = 'unlock-name';
  if (prize.rarity) words.append(el('span', 'rarity', prize.rarity.label));
  words.prepend(name);
  if (prize.detail) words.append(el('p', '', prize.detail));
  const buttons = el('div', 'unlock-buttons');
  if (prize.action) {
    const act = el('button', 'big', prize.action.label);
    act.type = 'button';
    act.onclick = () => { prize.action.run(); next(); };
    buttons.append(act);
  }
  const on = el('button', prize.action ? 'unlock-later' : 'big', queue.length ? 'Volgende' : prize.action ? 'Later' : 'Top!');
  on.type = 'button';
  on.onclick = next;
  buttons.append(on);
  const rays = el('i', 'unlock-rays');
  // New nodes, so every animation starts again.
  dialog.replaceChildren(rays, stage, words, buttons);
  if (!dialog.open) dialog.showModal();
  if (!prize.quiet) sfx.reveal();
}
