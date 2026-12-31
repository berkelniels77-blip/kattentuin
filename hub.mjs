// The games on the home screen. The label says how far you got in each game (read only, from the game's
// own save); Cat Mail gets a gold dot until you reached the goal of today.
import {gift} from './wacht.mjs';
const root = new URL('./', import.meta.url).pathname;
const read = key => {
  try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
};
const number = value => Number(value).toLocaleString(globalThis.Language?.locale || 'nl-NL');
const progress = {
  'farm.001': save => Number.isInteger(save?.level) ? 'level ' + save.level : '',
  'blokken.001': save => save?.best > 0 ? 'record ' + number(save.best) : '',
  'renner.001': save => save?.best > 0 ? 'record ' + number(save.best) : '',
  'bus.001': save => save?.level > 0 ? 'level ' + save.level : '',
  'verhaal.001': save => { const count = Object.keys(save?.done || {}).length; return count ? count + ' van 150' : ''; },
  'nacht.001': save => save?.best > 0 ? 'record ' + number(save.best) : ''
};

function refresh() {
  for (const link of document.querySelectorAll('.games a, .story-open')) {
    const {save, name} = link.dataset;
    const text = save ? progress[save]?.(read('kattentuin.v1.' + root + '.' + save)) : '';
    link.setAttribute('aria-label', name + (text ? ', ' + text : ''));
  }
  const day = new Intl.DateTimeFormat('sv-SE', {timeZone: 'Europe/Amsterdam', year: 'numeric', month: '2-digit', day: '2-digit'}).format(new Date());
  // Before Cat Mail the prize of the day was kept somewhere else.
  const done = Boolean(read('kattentuin.v1.' + root + '.nacht.001')?.paid?.[day] || read('kattentuin.nightmare.live.v1')?.rewarded?.[day]);
  const mail = document.getElementById('post-open'), story = document.getElementById('story-open');
  gift(mail, done ? '' : '+2 levels');
  // Something is ripe or done on the farm, or an order can go out.
  const farm = read('kattentuin.v1.' + root + '.farm.001'), now = Date.now() + (farm?.clockShift || 0), list = value => Object.values(value || {}).flat();
  const ready = list(farm?.plots).some(plot => plot?.crop && plot.ready <= now) || list(farm?.pens).some(animal => animal?.fed && animal.ready <= now) || list(farm?.shops).some(job => job?.done <= now) ||
    list(farm?.orders).some(order => order?.lines && Object.entries(order.lines).every(([item, n]) => (farm.items?.[item] || 0) >= n));
  gift(document.querySelector('.games a[data-save="farm.001"]'), ready ? 'Ophalen' : '');
  // A red NEW over what came this week, until Monday.
  const fresh = Date.now() < Date.parse('2026-12-28T00:00:00+01:00');
  for (const link of [story, mail]) link?.classList.toggle('is-new', fresh);
}

refresh();
// Coming back from a game (also through the back/forward cache) shows the new state right away.
addEventListener('pageshow', refresh);
document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
setInterval(() => { if (!document.hidden) refresh(); }, 30000);
