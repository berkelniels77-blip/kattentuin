// The special rules of the story as plain sums: which squares a signpost points at, how far a mouse counts, what the fog
// hides. No screen in here: verhaal.mjs plays with it, tools/make-story.mjs makes puzzles with it and
// tools/test-story.mjs checks them.
//
// What can be in a puzzle (puzzels.mjs), besides n, regions and solution:
//   roet      [squares]            a paw print: no cat here
//   gaten     [squares]            holes: this square is not there at all
//   wijzers   [[square, way]]      a signpost: somewhere that way is a cat (ways: 0 is up, and then with the clock)
//   muizen    [[square, steps]]    a mouse: this many steps to the nearest cat, slanted counts too
//   leugen    number               one of the mice lies, and this is the one
//   draden    [[squares]]          a wire: exactly one cat on it
//   beelden   [[count, [squares]]] a constellation: this many cats on its stars
//   spiegel   true                 every cat has a cat right across, seen from the middle
//   mist      [squares]            fog everywhere but here; it lifts around every cat you find
//   grijs     true                 no colours until you find the cat of that colour (only to see, not to know)
//   lampen    true                 every cat turns off the lights around it (that saves you the crosses)
//   dubbel    true                 two cats in every row, column and colour
export const ways = [[-1, 0], [-1, 1], [0, 1], [1, 1], [1, 0], [1, -1], [0, -1], [-1, -1]];
const place = (i, n) => [Math.floor(i / n), i % n];
// All squares from here to the edge.
export function ray(from, way, n) {
  const [down, right] = ways[way], list = [];
  let [r, c] = place(from, n);
  for (r += down, c += right; r >= 0 && c >= 0 && r < n && c < n; r += down, c += right) list.push(r * n + c);
  return list;
}
export const steps = (a, b, n) => { const [r, c] = place(a, n), [y, x] = place(b, n); return Math.max(Math.abs(r - y), Math.abs(c - x)); };
export const within = (from, far, n) => Array.from({length: n * n}, (_, i) => i).filter(i => i !== from && steps(from, i, n) < far);
export const ring = (from, far, n) => Array.from({length: n * n}, (_, i) => i).filter(i => steps(from, i, n) === far);
export const across = (i, n) => n * n - 1 - i;
// The fog lifts around a cat: two squares each way, but not in the corners.
export const lifted = (cat, n) => Array.from({length: n * n}, (_, i) => i).filter(i => { const [r, c] = place(cat, n), [y, x] = place(i, n), a = Math.abs(r - y), b = Math.abs(c - x); return a <= 2 && b <= 2 && a + b < 4; });
// Where you can see: what was clear from the start, and around every cat that was found.
export const clear = (puzzle, cats) => new Set([...puzzle.mist, ...cats.flatMap(cat => lifted(cat, puzzle.n))]);
// Here something lies or nothing is, so never a cat.
export const taken = puzzle => new Set([...puzzle.roet || [], ...puzzle.gaten || [], ...(puzzle.wijzers || []).map(([i]) => i), ...(puzzle.muizen || []).map(([i]) => i)]);
export const perLine = puzzle => puzzle.dubbel ? 2 : 1;
// Does a mouse tell the truth about these cats?
export const honest = ([mouse, far], cats, n) => Math.min(...cats.map(cat => steps(mouse, cat, n))) === far;
