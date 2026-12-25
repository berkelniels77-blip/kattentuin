// Solves the levels of the main game, with everything that can be on a board there (verhaal/regels.mjs).
// solve() finds every way to put the cats. think() does it the way a player does: first what follows at once, then a trick,
// and only when nothing else is left "suppose there is a cat here…". It tells which tricks were needed, so levels can differ
// in how you have to think and not only in how they look.
import {across, clear, eight, honest, knights, near as touching, perLine, ray, ring, round, slants, taken, within} from '../verhaal/regels.mjs';

const lists = new Map();
const squares = n => { if (!lists.has(n)) lists.set(n, Array.from({length: n * n}, (_, i) => i)); return lists.get(n); };
const around = new Map();
function nearOf(p) {
  const key = p.n + (p.ruzie ? 'r' : '') + (p.rondom ? 'o' : '');
  if (!around.has(key)) around.set(key, squares(p.n).map(i => touching(i, p)));
  return around.get(key);
}
export const bedsOf = p => { const map = [...p.regions].map(x => x === '.' ? -1 : parseInt(x, 36)); return {map, many: Math.max(...map) + 1}; };

// What lies on the board besides rows, columns, beds and touching, as a check on a whole list of cats.
export function checks(p) {
  const {n} = p, rules = [], among = (cells, low, high) => { const on = new Set(cells); rules.push(cats => { let count = 0; for (const cat of cats) if (on.has(cat)) count++; return count >= low && count <= high; }); };
  for (const [from, way] of p.wijzers || []) among(ray(from, way, n), 1, 99);
  for (const wire of p.draden || []) among(wire, 1, 1);
  for (const [count, cells] of [...p.beelden || [], ...p.hekken || []]) among(cells, count, count);
  for (const bowl of p.kommen || []) among(round(bowl, p), 1, 1);
  for (const [die, count] of p.stenen || []) among(eight(die, n), count, count);
  for (const [horse, count] of p.paarden || []) among(knights(horse, n), count, count);
  for (const [sun, count] of p.zonnen || []) among(slants(sun, n), count, count);
  if (p.spiegel) rules.push(cats => cats.every(cat => cats.includes(across(cat, n))));
  if (p.muizen) rules.push(p.leugen === undefined ? cats => p.muizen.every(mouse => honest(mouse, cats, n)) : cats => p.muizen.filter(mouse => !honest(mouse, cats, n)).length === 1);
  return rules;
}
// Row by row. limit: stop after so many. rules: false leaves out what lies on the board.
export function solve(p, limit = 2, rules = checks(p)) {
  const {n} = p, each = perLine(p), no = taken(p), {map, many} = bedsOf(p), given = new Set(p.slapers || []), found = [], path = [], bed = new Uint8Array(many), last = new Int8Array(many).fill(-1);
  map.forEach((b, i) => { if (b >= 0) last[b] = Math.floor(i / n); });
  const rows = Array.from({length: n}, (_, r) => {
    const must = squares(n).filter(c => c < n && given.has(r * n + c)), list = [];
    for (let a = 0; a < n; a++) {
      if (each === 1) { if (!no.has(r * n + a) && map[r * n + a] >= 0 && must.every(c => c === a)) list.push([1 << a, r * n + a]); }
      else for (let b = a + 2; b < n; b++) if (!no.has(r * n + a) && !no.has(r * n + b) && map[r * n + a] >= 0 && map[r * n + b] >= 0 && must.every(c => c === a || c === b)) list.push([1 << a | 1 << b, r * n + a, r * n + b]);
    }
    return list;
  });
  // Past the edge, the last row touches the first.
  const nearby = c => [c + n - 1, c, c + 1].reduce((mask, x) => mask | 1 << x % n, 0);
  (function go(r, one, two, once, twice) {
    if (r === n) { const cats = [...path]; if (p.rondom && one & nearby(path[0] % n)) return; if (!rules || rules.every(rule => rule(cats))) found.push(cats); return; }
    const near = one | one << 1 | one >> 1 | (p.rondom ? one << n - 1 | one >> n - 1 : 0) | (p.ruzie ? one << 2 | one >> 2 | two << 1 | two >> 1 : 0), full = each === 1 ? once : twice;
    for (const option of rows[r]) {
      const mask = option[0];
      if (mask & (near | full)) continue;
      let good = true;
      for (let k = 1; k < option.length; k++) if (++bed[map[option[k]]] > each) good = false;
      if (good && !p.leeg) for (let b = 0; b < many; b++) if (last[b] === r && bed[b] < each) { good = false; break; }
      if (good) {
        for (let k = 1; k < option.length; k++) path.push(option[k]);
        go(r + 1, mask, one, once | mask, twice | once & mask);
        path.length -= option.length - 1;
      }
      for (let k = 1; k < option.length; k++) bed[map[option[k]]]--;
      if (found.length >= limit) return;
    }
  }(0, 0, 0, 0, 0));
  return found;
}

const cost = {sluit: 2, schaduw: 3, ver: 5, twee: 7, drie: 11, vier: 15, muis: 6, stel: 15};
export const tricks = Object.keys(cost);
export function think(p) {
  const {n} = p, size = n * n, each = perLine(p), all = squares(n), state = new Int8Array(size), near = nearOf(p), {map, many} = bedsOf(p);
  const lines = Array.from({length: n}, (_, k) => k).flatMap(k => [{cells: all.filter(i => Math.floor(i / n) === k), min: each, max: each, sort: 'rij', at: k}, {cells: all.filter(i => i % n === k), min: each, max: each, sort: 'kolom', at: k}]);
  const clue = (cells, min, max) => ({cells, min, max, sort: 'ding'});
  const clues = [
    ...(p.wijzers || []).map(([from, way]) => clue(ray(from, way, n), 1, 99)), ...(p.draden || []).map(cells => clue(cells, 1, 1)),
    ...[...p.beelden || [], ...p.hekken || []].map(([count, cells]) => clue(cells, count, count)), ...(p.kommen || []).map(bowl => clue(round(bowl, p), 1, 1)),
    ...(p.stenen || []).map(([die, count]) => clue(eight(die, n), count, count)), ...(p.paarden || []).map(([horse, count]) => clue(knights(horse, n), count, count)), ...(p.zonnen || []).map(([sun, count]) => clue(slants(sun, n), count, count))
  ];
  const mice = (p.muizen || []).map(([from, far]) => ({out: within(from, far, n), there: clue(ring(from, far, n), 1, 99), truth: p.leugen === undefined ? true : null}));
  let groups = [], beds = [], placed = -1;
  // In the fog you know of a colour that it has at most one cat, and only that it has one when you see its whole border.
  function look() {
    const cats = all.filter(i => state[i] === 1);
    if (cats.length === placed) return false;
    placed = cats.length;
    const sight = p.mist ? clear(p, cats) : null;
    beds = Array.from({length: many}, (_, b) => {
      const cells = all.filter(i => map[i] === b && (!sight || sight.has(i)));
      const whole = !sight || cells.length > 0 && cells.every(i => [i % n ? i - 1 : -1, i % n < n - 1 ? i + 1 : -1, i - n, i + n < size ? i + n : -1].every(k => k < 0 || sight.has(k)));
      return {cells, min: whole && !p.leeg ? each : 0, max: each, sort: 'bed', at: b};
    });
    groups = [...lines, ...beds, ...clues, ...mice.filter(mouse => mouse.truth).map(mouse => mouse.there)];
    return true;
  }
  const lies = (mouse, now) => mouse.out.some(i => now[i] === 1) || mouse.there.cells.every(i => now[i] === -1);
  // Everything that follows straight away. False: this cannot be.
  function follow(now, more = []) {
    const list = more.length ? [...groups, ...more] : groups;
    let good = true, changed = true;
    const mark = (i, value) => {
      if (now[i] === value) return;
      if (now[i]) { good = false; return; }
      now[i] = value; changed = true;
      if (p.spiegel) mark(across(i, n), value);
      if (value === 1) for (const k of near[i]) mark(k, -1);
    };
    while (changed) {
      changed = false;
      for (const {cells, min, max} of list) {
        let cats = 0, free = 0;
        for (const i of cells) if (now[i] === 1) cats++; else if (!now[i]) free++;
        if (cats > max || cats + free < min) return false;
        if (!free) continue;
        if (cats === max) for (const i of cells) { if (!now[i]) mark(i, -1); }
        else if (cats + free === min) for (const i of cells) if (!now[i]) mark(i, 1);
        if (!good) return false;
      }
      // One bed stays empty. When you know which one, the others all have a cat.
      if (p.leeg) {
        const open = beds.map(({cells}) => { let cats = 0, free = 0, only = -1; for (const i of cells) if (now[i] === 1) cats++; else if (!now[i]) { free++; only = i; } return {cats, free, only}; }), empty = open.filter(({cats, free}) => !cats && !free).length;
        if (empty > 1) return false;
        if (empty) for (const {cats, free, only} of open) if (!cats && free === 1) mark(only, 1);
      }
      if (!good) return false;
    }
    // Only one mouse lies, so two at once is impossible.
    return p.leugen === undefined || mice.filter(mouse => mouse.truth === null && lies(mouse, now)).length < 2;
  }
  const believe = mouse => { mouse.truth = true; for (const i of mouse.out) if (!state[i]) state[i] = -1; placed = -1; look(); };
  const left = () => { let count = 0; for (const value of state) if (!value) count++; return count; };
  const used = Object.fromEntries(tricks.map(name => [name, 0]));
  let score = 0, opening = '', first = null, chain = 0;
  const count = (name, group, more = 0) => { used[name]++; score += cost[name] + more; opening ||= name + (group ? ':' + group.sort : ''); };
  // How a group stands: how many cats it still needs, how many can still come in, and which squares are open.
  function stand() {
    const knownEmpty = p.leeg && beds.some(({cells}) => cells.every(i => state[i] === -1));
    return groups.map(group => { let cats = 0; const open = []; for (const i of group.cells) if (state[i] === 1) cats++; else if (!state[i]) open.push(i); return {group, open, need: Math.max(0, (p.leeg && group.sort === 'bed' ? knownEmpty ? 1 : 0 : group.min) - cats), room: group.max - cats}; }).filter(({open}) => open.length);
  }
  const out = cells => { let any = false; for (const i of cells) if (!state[i]) { state[i] = -1; if (p.spiegel) state[across(i, n)] = -1; any = true; } return any; };
  // All open squares of one group lie inside another one: then nothing else fits there.
  function locked(now) {
    for (const g of now) {
      if (!g.need) continue;
      for (const h of now) {
        if (h === g || h.room > g.need || h.open.length <= g.open.length) continue;
        const on = new Set(h.open);
        if (g.open.every(i => on.has(i))) { const own = new Set(g.open); if (out(h.open.filter(i => !own.has(i)))) { count('sluit', g.group); return true; } }
      }
    }
    return false;
  }
  // A cat here would take every square that is left from some group.
  function shadow(now, far) {
    const seen = new Uint8Array(size);
    for (const x of all) {
      if (state[x]) continue;
      seen.fill(0);
      seen[x] = 1;
      for (const k of near[x]) seen[k] = 1;
      for (const g of now) if (g.room === 1 && g.open.includes(x)) for (const k of g.open) seen[k] = 1;
      for (const g of now) {
        if (!g.need || g.open.includes(x) || g.open.length > (far ? 99 : 3)) continue;
        let free = 0;
        for (const k of g.open) if (!seen[k]) free++;
        if (free < g.need) { out([x]); count(far ? 'ver' : 'schaduw', g.group); return true; }
      }
    }
    return false;
  }
  // Two beds in two rows (or three in three): the rest of those rows is empty. And the other way round.
  function together(now, many) {
    for (const sort of ['rij', 'kolom']) {
      const bars = now.filter(g => g.group.sort === sort), plots = now.filter(g => g.group.sort === 'bed'), lineOf = i => sort === 'rij' ? Math.floor(i / n) : i % n;
      for (const [from, to, where] of [[plots, bars, lineOf], [bars, plots, i => map[i]]]) {
        if (p.mist && to === plots) continue;
        const list = from.filter(g => g.need).map(g => ({...g, on: g.open.reduce((mask, i) => mask | 1 << where(i), 0)})), room = new Map(to.map(g => [g.group.at, g]));
        const bits = mask => { let k = 0; for (; mask; mask &= mask - 1) k++; return k; };
        const pick = (start, chosen, mask, need) => {
          if (chosen.length === many) {
            let space = 0;
            for (let b = 0; b < 16; b++) if (mask >> b & 1) space += room.get(b)?.room ?? 0;
            if (space !== need) return false;
            const own = new Set(chosen.flatMap(g => g.open)), rest = to.filter(g => mask >> g.group.at & 1).flatMap(g => g.open).filter(i => !own.has(i));
            return out(rest);
          }
          for (let k = start; k < list.length; k++) { const next = mask | list[k].on; if (bits(next) <= many && pick(k + 1, [...chosen, list[k]], next, need + list[k].need)) return true; }
          return false;
        };
        if (pick(0, [], 0, 0)) { count(many === 2 ? 'twee' : many === 3 ? 'drie' : 'vier', from[0].group); return true; }
      }
    }
    return false;
  }
  // Which mouse lies?
  function gossip() {
    if (!mice.some(mouse => mouse.truth === null)) return false;
    const open = mice.filter(mouse => mouse.truth === null);
    for (const mouse of open) {
      const now = state.slice();
      let wrong = false;
      for (const i of mouse.out) if (now[i] === 1) wrong = true; else now[i] = -1;
      if (wrong || !follow(now, [mouse.there])) { mouse.truth = false; count('muis'); for (const other of open) if (other !== mouse) believe(other); return true; }
    }
    for (const mouse of open) {
      const now = state.slice(), others = open.filter(other => other !== mouse);
      let wrong = false;
      for (const other of others) for (const i of other.out) if (now[i] === 1) wrong = true; else now[i] = -1;
      if (wrong || !follow(now, others.map(other => other.there))) { count('muis'); believe(mouse); return true; }
    }
    // Two mice who both say there is no cat here: one of them is telling the truth.
    if (out(all.filter(i => !state[i] && open.filter(mouse => mouse.out.includes(i)).length > 1))) { count('muis'); return true; }
    return false;
  }
  // Suppose… The shortest way to a contradiction counts.
  function suppose() {
    let best = null;
    const before = left();
    for (const i of all) {
      if (state[i]) continue;
      for (const value of [1, -1]) {
        const now = state.slice();
        let good = true;
        now[i] = value;
        if (value === 1) for (const k of near[i]) if (now[k] === 1) good = false; else now[k] = -1;
        if (p.spiegel) { const k = across(i, n); if (now[k] === -value) good = false; now[k] = value; if (good && value === 1) for (const m of near[k]) if (now[m] === 1) good = false; else now[m] = -1; }
        if (good && follow(now)) continue;
        let rest = 0;
        for (const x of now) if (!x) rest++;
        const long = before - rest;
        if (!best || long < best.long) best = {i, value: -value, long};
      }
    }
    if (!best) return false;
    state[best.i] = best.value;
    if (p.spiegel) state[across(best.i, n)] = best.value;
    chain = Math.max(chain, best.long);
    count('stel', null, Math.min(14, best.long / 3));
    return true;
  }

  for (const i of taken(p)) state[i] = -1;
  map.forEach((b, i) => { if (b < 0) state[i] = -1; });
  for (const mouse of mice) if (mouse.truth) for (const i of mouse.out) state[i] = -1;
  for (const i of p.slapers || []) { state[i] = 1; for (const k of near[i]) state[k] = -1; }
  for (let guard = 0; guard < 400; guard++) {
    look();
    if (!follow(state)) return {remaining: 999, score: 9999, wrong: true, used, opening: 'fout'};
    if (look()) continue;
    first ??= left();
    if (!left()) break;
    const now = stand();
    if (locked(now) || shadow(now, false) || gossip() || shadow(now, true) || together(now, 2) || together(now, 3) || n > 6 && together(now, 4) || suppose()) continue;
    break;
  }
  const remaining = left(), given = new Set(p.slapers || []);
  return {remaining, first, score: Math.round(score * 10) / 10, used, opening: opening || 'meteen', chain, cats: all.filter(i => state[i] === 1 && !given.has(i)), steps: tricks.reduce((sum, name) => sum + used[name], 0)};
}
