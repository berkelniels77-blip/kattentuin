// The rocket you fill together (vuurpijl.mjs has the rules): the rocket on the home screen, and keeping up with the
// server. Its own window is raket-scherm.mjs, which is only fetched when somebody opens it.
import {gift} from './wacht.mjs';
import {ask} from './account.mjs';
import {createRocketHome} from './raket-thuis.mjs';
import {countRocket, goal, rewardsOf, rocketLast, rocketOpens} from './vuurpijl.mjs';

const cacheKey = 'kattentuin.raket', until = '2027-01-10';
const longest = (a = [], b = []) => b.length > a.length ? b : a;
// What the server knows, with what you did yourself just now on top of it.
export function withMine(data, mine, cat) {
  const days = {...data.days?.[data.me]};
  for (const [day, line] of Object.entries(mine)) {
    const old = days[day] || {}, next = {...old};
    for (const [kind, value] of Object.entries(line)) next[kind] = Array.isArray(value) ? longest(old[kind], value) : Math.max(old[kind] || 0, value);
    days[day] = next;
  }
  return {...data, members: data.members.map(one => one.id === data.me && cat ? {...one, cat} : one), days: {...data.days, [data.me]: days}};
}

// me(): {token, cat}. weekly: the pass, with tally(), claims() and claim(prize) for the rocket. home(): is the home screen in view?
export function initRocket({read, write, today, me, weekly, home, play, wear, join, feedback}) {
  const button = document.getElementById('rocket-open');
  let left = Date.now(), fresh = false, data = null, screen = null, busy = false, sentAt = 0, sent = '', problem = '';
  try { data = JSON.parse(localStorage.getItem(cacheKey)); } catch {}
  if (!data?.goal || !data.rosters) data = null;
  const seen = () => read('raket.001', {}), date = () => today();
  const front = createRocketHome({button, card: document.getElementById('rocket-card'), open: () => open(), go: {quests: () => document.getElementById('pass-open').click(), puzzle: () => play(), join: () => join()}, seen, feedback, note: more => write('raket.001', {...seen(), ...more}), quiet: () => home() && !document.hidden && !document.querySelector('.unlock[open]')});
  const view = () => {
    if (!data) return null;
    const full = withMine(data, weekly.tally(), me().cat), state = countRocket(full, date()), claims = weekly.claims();
    return {data: full, state, claims, today: date(), prizes: rewardsOf(state, data.me, claims), problem, fresh};
  };
  // Without a name, or before the server ever answered: you alone, with what you did yourself.
  const alone = () => { const own = {goal, me: 'ik', members: [{id: 'ik', name: '', cat: me().cat}], rosters: {}, days: {ik: weekly.tally()}}; return {data: own, state: countRocket(own, date()), claims: {}, today: date(), prizes: [], problem, alone: me().token ? 'lijn' : 'naam'}; };
  // Until Sunday, and after that as long as something is waiting for you.
  const visible = now => date() >= rocketOpens && date() <= until && !now?.claims.eind && (date() <= rocketLast || !!now?.prizes.some(({ready}) => ready));
  function refresh() {
    const now = view();
    button.hidden = !visible(now);
    if (button.hidden) return front.clear();
    const shown = now || alone();
    button.classList.toggle('full', shown.state.open);
    front.draw(shown);
    if (home() && front.settled) front.level(shown.state.part);
    gift(button, now?.prizes.some(({ready}) => ready) ? 'Prijs' : '');
    button.setAttribute('aria-label', 'Vuurpijl');
  }
  async function sync(force = false) {
    if (date() < rocketOpens || date() > until || busy) return;
    const {token} = me(), tally = weekly.tally(), print = JSON.stringify([date(), tally]);
    if (!token) { problem = 'naam'; refresh(); return screen?.update(view(), problem); }
    if (!force && print === sent && Date.now() - sentAt < 60000) return;
    if (Date.now() - sentAt < 4000) return;
    busy = true; sentAt = Date.now();
    try {
      const answer = await ask('POST', '/rocket', {json: {token, days: tally}, time: 9000});
      data = answer; sent = print; problem = ''; fresh = true;
      try { localStorage.setItem(cacheKey, JSON.stringify(answer)); } catch {}
    } catch (error) { problem = error.code === 'no-player' ? 'naam' : 'lijn'; }
    busy = false;
    refresh();
    screen?.update(view(), problem);
  }
  async function open() {
    feedback?.('tap');
    const {createRocketScreen} = await import('./raket-scherm.mjs');
    screen ||= createRocketScreen({
      play, join, feedback, wear, seen, passed: () => date() > rocketLast,
      see(total) { write('raket.001', {...seen(), day: date(), total, opened: true}); refresh(); },
      claim: prize => weekly.claim(prize).then(done => { refresh(); return done; }), view, sync: () => sync(true)
    });
    screen.open(view(), problem);
    sync(true);
  }
  button.onclick = open;
  setInterval(() => {
    if (document.hidden) return;
    if (screen?.shown) { if (Date.now() - sentAt > 25000) sync(true); return; }
    if (!home()) return;
    sync();
    refresh();
  }, 2500);
  document.addEventListener('visibilitychange', () => { if (document.hidden) left = Date.now(); else { if (Date.now() - left > 600000) { fresh = false; sent = ''; front.again(); } sync(); } });
  refresh();
  // After a puzzle: `still` tells whether that puzzle is still on the screen.
  function won(list, still) { const now = view(); if (now && visible(now) && still()) front.won(list, now); }
  return {refresh, sync, open, won};
}
