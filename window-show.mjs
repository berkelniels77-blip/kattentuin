// Windows, on every page: what is in them comes in one thing after the other, and your own cat looks over the edge.
// Only a show: a window works the same without it.
import {calm, hop, liveCat, mood, shake} from './cat-life.mjs';

// What comes in one by one when a window opens. It starts no lower than the edge of the window, or that would scroll.
const pieces = '.skin, .row-button, .settings > *, .news-gift, .news-list > li, .quest, .stop, #daily-calendar li, .rank-tabs button, .more > summary, .pass-level > *, .shop-stage > :not(.podium-light), .travel-words, '
  + '.card-dialog > :not(.actions, .how, form, .peeker), .how > li, .card-dialog .actions > *, .sheet-list > *';
export function comeIn(list, first = 90) {
  if (calm()) return;
  const seen = [...list].filter(node => { const r = node.getBoundingClientRect(); return r.width && r.top < innerHeight + 40 && r.right > 0 && r.left < innerWidth + 40; }).slice(0, 26);
  seen.forEach((node, i) => node.animate([{opacity: 0, transform: 'translateY(20px) scale(.9)'}, {opacity: 1, transform: 'translateY(-4px) scale(1.02)', offset: .65}, {transform: 'none'}], {duration: 380, delay: first + i * 24, fill: 'backwards', easing: 'cubic-bezier(.3,.7,.3,1)'}));
}

// catFile, fur: which cat you wear, and the colour of its paws. skip: windows that take care of themselves.
// data-mood on a window says how your cat looks at it: glad (when it is not there), small (a fright) or dozy.
export function initWindowShow({catFile, fur, skip = ''}) {
  // Your cat climbs up behind a window and looks over its edge, when there is room above it.
  const canPeek = 'popover' in HTMLElement.prototype;
  let peeker = null, watcher = null;
  function peek(dialog) {
    // Some windows have your own cat in them already.
    if (!canPeek || calm() || !dialog.open || dialog.querySelector('[data-my-cat]')) return;
    const {top, right, width} = dialog.getBoundingClientRect();
    if (top < 76) return;
    leave();
    peeker = document.createElement('div');
    peeker.className = 'peeker';
    peeker.popover = 'manual';
    peeker.setAttribute('aria-hidden', 'true');
    const cat = liveCat(catFile()), feels = dialog.dataset.mood || 'glad';
    peeker.append(cat);
    peeker.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 90 22"><path d="M4 20V13a9 9 0 0 1 18 0v7Zm64 0v-7a9 9 0 0 1 18 0v7Z"/><path class="toes" d="M10 13v4m6-4v4m58-4v4m6-4v4"/></svg>');
    const place = () => peeker?.style.setProperty('top', dialog.getBoundingClientRect().top - 66 + 'px');
    peeker.style.setProperty('--fur', fur());
    peeker.style.left = right - Math.min(160, width * .42) + 'px';
    place();
    dialog.append(peeker);
    try { peeker.showPopover(); } catch { return leave(); }
    watcher = new ResizeObserver(place);
    watcher.observe(dialog);
    setTimeout(() => { mood(cat, feels, feels === 'glad' ? 1300 : 2600); if (feels === 'small') shake(cat); }, 620);
    cat.addEventListener('pointerdown', () => { hop(cat, 16); mood(cat, 'glad', 1100); });
  }
  function leave() {
    watcher?.disconnect();
    watcher = null;
    peeker?.remove();
    peeker = null;
  }
  // Every window, also one that is made later on.
  const seen = new WeakSet();
  function check(dialog) {
    if (!dialog.matches?.('dialog') || (skip && dialog.matches(skip)) || dialog.open === seen.has(dialog)) return;
    if (!dialog.open) { seen.delete(dialog); return leave(); }
    seen.add(dialog);
    comeIn(dialog.querySelectorAll(pieces));
    // First the window has to stand still.
    Promise.race([Promise.allSettled(dialog.getAnimations().map(move => move.finished)), new Promise(done => setTimeout(done, 900))]).then(() => setTimeout(() => peek(dialog), 40));
  }
  document.querySelectorAll('dialog[open]').forEach(check);
  new MutationObserver(changes => { for (const {target} of changes) check(target); }).observe(document.body, {subtree: true, attributes: true, attributeFilter: ['open']});
}
