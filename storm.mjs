// The storm over the manor in the murder mystery week: rain, and now and then lightning with thunder a moment later.
// The rain is two sheets that slide by, so a phone hardly has to work for it. Out of sight, or with "reduce motion" on,
// nothing strikes. Everybody can hear it coming: document gets the event "lightning".
import {thunder} from './sound.mjs';

const still = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : {matches: false};
const layer = name => { const node = document.createElement('i'); node.className = name; return node; };

export function storm(host) {
  const flash = layer('storm-flash'), sheets = [layer('storm-rain far'), layer('storm-rain')];
  host.append(...sheets, flash);
  const own = host.dataset.look;
  let timer = 0;
  const seen = () => !document.hidden && host.isConnected && host.offsetParent !== null && !document.querySelector('dialog[open]');
  function strike() {
    host.classList.remove('strikes');
    void host.offsetWidth;
    host.classList.add('strikes');
    document.dispatchEvent(new CustomEvent('lightning', {detail: {host}}));
    setTimeout(() => host.classList.remove('strikes'), 1100);
    setTimeout(() => { if (seen()) thunder(); }, 700 + Math.random() * 900);
  }
  function next(first) {
    clearTimeout(timer);
    timer = setTimeout(() => {
      // The garden has got another look in the meantime: then this storm is over.
      if (!host.isConnected || host.dataset.look !== own) return;
      if (seen() && !still.matches) strike();
      next();
    }, first ? 2600 : 11000 + Math.random() * 13000);
  }
  next(true);
}
