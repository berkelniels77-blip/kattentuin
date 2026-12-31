// Something new is yours: it fills the whole screen. First only its shadow, then it jumps into colour with a burst
// of sparks, and then its name and what you can do with it. Several at once come one after the other.
// Styling: "Unlock" in basis.css. Only a show; the thing itself is already saved when this opens.
import {enliven} from './cat-life.mjs';
import {hold} from './wacht.mjs';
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
// wrapped: first it lies there as a present, and only a tap unpacks it: {title, text, button, paper: [box, shade, ribbon],
// odd (somebody is in there), opened()}.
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
    dialog.addEventListener('cancel', event => { event.preventDefault(); const unpack = dialog.querySelector('.unlock-unpack'); if (unpack) unpack.click(); else next(); });
    // Also when something else closes it, nothing stays waiting.
    dialog.addEventListener('close', () => { if (showing) { queue.length = 0; showing = false; finish(); } });
    document.body.append(dialog);
  }
  dialog.classList.remove('now');
  if (prize.wrapped) return wrap(prize);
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
  // The button comes in after 1.15 s. A row of prizes goes on faster than a single one.
  hold(dialog, queue.length || dialog.more ? 450 : 1100, 1150);
  dialog.more = queue.length > 0;
  if (!prize.quiet) sfx.reveal();
}

// ---------- Still in its paper ----------
const parcel = ([box, shade, ribbon], odd) => `<svg viewBox="0 0 200 200" aria-hidden="true"><ellipse cx="100" cy="180" rx="78" ry="10" fill="#1b0d18" opacity=".28"/>
  <g stroke="#3b2630" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><g class="gift-box"><path d="M34 88h132v82q0 9-9 9H43q-9 0-9-9Z" fill="${box}"/><path d="M130 90h34v80q0 7-7 7h-27Z" fill="${shade}" stroke="none"/><path d="M34 88h132v82q0 9-9 9H43q-9 0-9-9Z" fill="none"/><path d="M86 88h28v91H86Z" fill="${ribbon}"/>
  ${odd ? '<path d="M36 66h128v24H36Z" fill="#1b0d18"/><g class="gift-eyes" stroke="none"><circle cx="70" cy="79" r="9" fill="#fffdf6"/><circle cx="128" cy="80" r="6.5" fill="#fffdf6"/><circle cx="73" cy="80" r="4" fill="#2f1d2b"/><circle cx="126" cy="79" r="3" fill="#2f1d2b"/></g>' : ''}</g>
  <g class="gift-lid"><path d="M26 58h148q6 0 6 6v20q0 6-6 6H26q-6 0-6-6V64q0-6 6-6Z" fill="${box}"/><path d="M136 60h38q4 0 4 4v20q0 4-4 4h-38Z" fill="${shade}" stroke="none"/><path d="M26 58h148q6 0 6 6v20q0 6-6 6H26q-6 0-6-6V64q0-6 6-6Z" fill="none"/><path d="M84 58h32v32H84Z" fill="${ribbon}"/><path d="M98 56Q60 58 54 38t18-22q20 2 26 40Zm4 0q38 2 44-18t-18-22q-20 2-26 40Z" fill="${ribbon}"/><path d="M92 50Q72 48 70 37m38 13q20-2 22-13" fill="none" stroke-width="4"/><path d="M88 44h24v18H88Z" fill="${ribbon}"/></g></g></svg>`;
function wrap(prize) {
  const {title, text, button, paper, odd, opened} = prize.wrapped, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  dialog.dataset.rarity = 'kerst';
  const stage = el('div', 'unlock-stage'), gift = el('div', 'unlock-gift' + (odd ? ' odd' : '')), words = el('div', 'unlock-text'), name = el('h2', '', title), buttons = el('div', 'unlock-buttons'), open = el('button', 'big unlock-unpack', button);
  gift.innerHTML = parcel(paper, odd);
  stage.append(gift);
  stage.setAttribute('aria-hidden', 'true');
  name.id = 'unlock-name';
  words.append(name, el('p', '', text));
  open.type = 'button';
  buttons.append(open);
  let busy = false;
  const unpack = () => {
    if (busy) return;
    busy = true;
    opened?.();
    delete prize.wrapped;
    queue.unshift(prize);
    if (still) return next();
    sfx.flap();
    sfx.pop();
    gift.classList.add('opens');
    setTimeout(next, 520);
  };
  open.onclick = gift.onclick = unpack;
  dialog.replaceChildren(el('i', 'unlock-rays'), stage, words, buttons);
  if (!dialog.open) dialog.showModal();
  open.focus({preventScroll: true});
}
