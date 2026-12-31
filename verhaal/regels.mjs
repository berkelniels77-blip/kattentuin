// The special rules of the story and of the levels as plain sums: which squares a signpost points at, how far a mouse counts,
// what the fog hides. No screen in here: verhaal.mjs and level-ui.mjs play with it, tools/make-story.mjs and tools/level-maker.mjs
// make puzzles with it, tools/test-story.mjs and tools/test-levels.mjs check them.
//
// What can be in a puzzle (puzzels.mjs, levels/), besides n, regions and solution:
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
// And only in the levels of the main game:
//   cactus    [squares]            a cactus: no cat here
//   stenen    [[square, count]]    a die: this many cats around it, slanted too
//   kommen    [squares]            a fish bowl: exactly one cat right beside it, not slanted
//   paarden   [[square, count]]    a knight: this many cats one jump away, as in chess
//   zonnen    [[square, count]]    a sun: this many cats on the slanted lines through it, up to the edge
//   hekken    [[count, [squares]]] a fence: this many cats inside
//   slapers   [squares]            a cat that lies there already; not in the solution, it counts for its row, column and bed
//   ruzie     true                 cats also stay away from each other's knight's moves
//   leeg      true                 there is one bed too many, and that one stays empty
//   rondom    true                 the edges go on: left touches right, and the top touches the bottom
//   stukken   true                 a colour can lie in two places: still one cat for both together
//   molen     true                 the board turns after every cat (only to see, not to know)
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
export const beside = (i, n) => [i % n ? i - 1 : -1, i % n < n - 1 ? i + 1 : -1, i - n, i + n < n * n ? i + n : -1].filter(k => k >= 0);
export const knights = (i, n) => { const [r, c] = place(i, n); return [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]].flatMap(([y, x]) => r + y >= 0 && c + x >= 0 && r + y < n && c + x < n ? [(r + y) * n + c + x] : []); };
// The squares on the slanted lines through this one.
export const slants = (i, n) => [1, 3, 5, 7].flatMap(way => ray(i, way, n));
// The squares that a die counts.
export const eight = (i, n) => ring(i, 1, n);
// Where no other cat can be, next to a cat: the squares around it, in a quarrel the knight's moves too, and past the edge.
export function near(i, {n, ruzie, rondom}) {
  if (!rondom) return ruzie ? [...eight(i, n), ...knights(i, n)] : eight(i, n);
  const [r, c] = place(i, n);
  return [-1, 0, 1].flatMap(y => [-1, 0, 1].map(x => (r + y + n) % n * n + (c + x + n) % n)).filter(k => k !== i);
}
// Where the cat of a fish bowl can be.
export const round = (bowl, puzzle) => { const no = taken(puzzle); return beside(bowl, puzzle.n).filter(i => !no.has(i)); };
// Here something lies or nothing is, so never a cat.
export const taken = puzzle => new Set([...puzzle.roet || [], ...puzzle.gaten || [], ...puzzle.cactus || [], ...puzzle.kommen || [], ...[...puzzle.stenen || [], ...puzzle.paarden || [], ...puzzle.zonnen || []].map(([i]) => i), ...(puzzle.wijzers || []).map(([i]) => i), ...(puzzle.muizen || []).map(([i]) => i)]);
export const perLine = puzzle => puzzle.dubbel ? 2 : 1;
// Does a mouse tell the truth about these cats?
export const honest = ([mouse, far], cats, n) => Math.min(...cats.map(cat => steps(mouse, cat, n))) === far;
// Why no cat can be here, by the cats you can already see: the line, the bed or the neighbour that is full. Nothing when the
// board does not show it yet, because then a hint would give something away. hidden: the bed of this square has no colour yet.
export function clash(puzzle, cats, i, hidden = false, most = perLine(puzzle)) {
  const {n, regions} = puzzle, others = cats.filter(cat => cat !== i), all = Array.from({length: n * n}, (_, k) => k);
  const full = test => others.filter(test).length >= most && {cells: all.filter(k => regions[k] !== '.' && test(k)), cats: others.filter(test), most};
  const row = full(k => Math.floor(k / n) === Math.floor(i / n)), column = full(k => k % n === i % n);
  if (row) return {kind: 'row', ...row};
  if (column) return {kind: 'column', ...column};
  const close = new Set(near(i, puzzle)), beside = others.filter(cat => close.has(cat));
  if (beside.length) return {kind: 'near', cells: [i, beside[0]], cats: [beside[0]], most};
  const bed = !hidden && full(k => regions[k] === regions[i]);
  return bed ? {kind: 'bed', ...bed} : null;
}
