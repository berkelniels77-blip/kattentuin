// The games on the home screen. Each card shows how far you got in that game (read only, from the
// game's own save), and keeps its "Nieuw" ribbon until you have opened the game once.
const root = new URL('./', import.meta.url).pathname;
const read = name => {
  try { return JSON.parse(localStorage.getItem('kattentuin.v1.' + root + '.' + name)); } catch { return null; }
};
const number = value => Number(value).toLocaleString('nl-NL');
const progress = {
  'farm.001': save => Number.isInteger(save?.level) ? 'Level ' + save.level : null,
  'blokken.001': save => save?.best > 0 ? 'Record ' + number(save.best) : save ? 'Speel verder' : null,
  'renner.001': save => save?.best > 0 ? 'Record ' + number(save.best) : save ? 'Speel verder' : null,
  'bus.001': save => save?.level > 0 ? 'Level ' + save.level : null
};

function refresh() {
  for (const card of document.querySelectorAll('.hub-game[data-save]')) {
    const save = read(card.dataset.save);
    const text = progress[card.dataset.save]?.(save) || null;
    const stat = card.querySelector('.hub-stat');
    if (stat) {
      stat.textContent = text || card.dataset.first;
      stat.classList.toggle('fresh', !text);
    }
    const ribbon = card.querySelector('.hub-new');
    if (ribbon) ribbon.hidden = Boolean(save);
  }
}

refresh();
// Coming back from a game (also through the back/forward cache) shows the new record right away.
addEventListener('pageshow', refresh);
document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });

// While the hub is scrolled, the floating pass badge makes room (see design.css).
const onScroll = () => document.body.classList.toggle('hub-scrolled', scrollY > 24 && !document.getElementById('home')?.hidden);
addEventListener('scroll', onScroll, {passive: true});
onScroll();
