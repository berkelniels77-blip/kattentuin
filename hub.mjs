// The games on the home screen. The label says how far you got in each game (read only, from the game's
// own save); Nightmare gets a gold dot until you reached the goal of today.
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
  'verhaal.001': save => { const count = Object.keys(save?.done || {}).length; return count ? count + ' van 20' : ''; },
  'nacht.001': save => save?.best > 0 ? 'record ' + number(save.best) : ''
};

function refresh() {
  for (const link of document.querySelectorAll('.games a, .story-open')) {
    const {save, name} = link.dataset;
    const text = save ? progress[save]?.(read('kattentuin.v1.' + root + '.' + save)) : '';
    link.setAttribute('aria-label', name + (text ? ', ' + text : ''));
  }
  const day = new Intl.DateTimeFormat('sv-SE', {timeZone: 'Europe/Amsterdam', year: 'numeric', month: '2-digit', day: '2-digit'}).format(new Date());
  // Before the new Nightmare the prize of the day was kept somewhere else.
  const done = Boolean(read('kattentuin.v1.' + root + '.nacht.001')?.paid?.[day] || read('kattentuin.nightmare.live.v1')?.rewarded?.[day]);
  document.getElementById('nightmare-open')?.classList.toggle('has-gift', !done);
}

// The story is still being tested. Seven quick taps on the name of the game open it, and from then on its button is
// there on this device. When it is ready for everybody: take this away, and the check in verhaal/index.html.
const secret = 'kattentuin.v1.' + root + '.story-test', story = document.getElementById('story-open');
if (story) {
  story.hidden = !read(secret);
  let taps = [];
  document.getElementById('brand').addEventListener('click', () => {
    taps = [...taps, Date.now()].filter(time => Date.now() - time < 4000);
    if (taps.length < 7) return;
    taps = [];
    try { localStorage.setItem(secret, 'true'); } catch {}
    story.hidden = false;
    location.href = story.href;
  });
}

refresh();
// Coming back from a game (also through the back/forward cache) shows the new state right away.
addEventListener('pageshow', refresh);
document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
