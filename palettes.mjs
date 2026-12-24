// Which colour every bed of a level gets: the colours of its world, divided so that neighbours differ as much as possible.
// Presentation only: never used by the solver, the scores or a save.
import {worldOf} from './worlds.mjs';

const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
export function colorDistance(a, b) { const x = rgb(a), y = rgb(b); return Math.sqrt(x.reduce((sum, value, i) => sum + (value - y[i]) ** 2, 0)); }
export function levelPalette({id, n, regions}) {
  const {colors} = worldOf(id), beds = new Set(regions.replaceAll('.', '')).size, near = Array.from({length: beds}, () => new Set());
  for (let i = 0; i < n * n; i++) for (const k of [i % n < n - 1 ? i + 1 : -1, i + n < n * n ? i + n : -1]) {
    if (k < 0 || regions[i] === '.' || regions[k] === '.' || regions[i] === regions[k]) continue;
    const a = parseInt(regions[i], 36), b = parseInt(regions[k], 36);
    near[a].add(b);
    near[b].add(a);
  }
  const order = near.map((_, bed) => bed).sort((a, b) => near[b].size - near[a].size);
  let best, quality = -1;
  // Some ways to divide them, always the same for the same level. Every bed has a colour of its own.
  for (let turn = 0; turn < 24; turn++) {
    const left = colors.map((_, i) => (i + id * 7 + turn) % colors.length), given = [];
    for (const bed of order) {
      let choice = left[0], far = -1;
      for (const color of left) {
        const others = [...near[bed]].filter(other => given[other]), distance = others.length ? Math.min(...others.map(other => colorDistance(colors[color], given[other]))) : 200;
        if (distance > far) { far = distance; choice = color; }
      }
      given[bed] = colors[choice];
      left.splice(left.indexOf(choice), 1);
    }
    const least = Math.min(...near.flatMap((others, bed) => [...others].map(other => colorDistance(given[bed], given[other]))));
    if (least > quality) { quality = least; best = given; }
  }
  return {colors: best, minimumDistance: quality};
}
