// Independent level check, deliberately NOT built on solver.mjs, so a bug there cannot hide here.
// Rules as the game applies them: exactly `quota` cats (default 1) per row, column and colored area;
// cats never touch, not even diagonally; every clue is a group of cells holding exactly `count` cats.
// Runs in Node (tools/audit-levels.mjs) and in a browser.

export const knownKinds = new Set(['forbidden', 'hidden', 'diagonal', 'zone', 'number', 'link']);

function neighbors(index, n) {
  const row = Math.floor(index / n), col = index % n, result = [];
  for (let r = Math.max(0, row - 1); r <= Math.min(n - 1, row + 1); r++)
    for (let c = Math.max(0, col - 1); c <= Math.min(n - 1, col + 1); c++)
      if (r !== row || c !== col) result.push(r * n + c);
  return result;
}

function groups(puzzle) {
  const {n, regions} = puzzle, quota = puzzle.quota || 1;
  const list = Array.from({length: 3 * n}, () => ({cells: [], count: quota}));
  for (let i = 0; i < n * n; i++) {
    list[Math.floor(i / n)].cells.push(i);
    list[n + i % n].cells.push(i);
    list[2 * n + parseInt(regions[i], 36)].cells.push(i);
  }
  for (const clue of puzzle.clues || []) list.push({cells: clue.cells, count: clue.count});
  return list;
}

// Counts solutions, stopping at `limit`. Row by row, with an upper bound per group on what later rows can add.
export function countSolutions(puzzle, limit = 2) {
  const {n} = puzzle, quota = puzzle.quota || 1, all = groups(puzzle);
  const member = Array.from({length: n * n}, () => []);
  all.forEach((group, g) => group.cells.forEach(cell => member[cell].push(g)));
  const need = all.map(group => group.count);
  const rows = [];
  for (let row = 0; row < n; row++) {
    const options = [];
    for (let mask = 0; mask < 1 << n; mask++) {
      let bits = 0;
      for (let m = mask; m; m &= m - 1) bits++;
      if (bits !== quota || (mask & (mask << 1))) continue;
      const cells = [];
      for (let col = 0; col < n; col++) if (mask >> col & 1) cells.push(row * n + col);
      const hits = new Map();
      for (const cell of cells) for (const g of member[cell]) hits.set(g, (hits.get(g) || 0) + 1);
      if ([...hits].some(([g, v]) => v > need[g])) continue;
      options.push({mask, cells, hits: [...hits]});
    }
    rows.push(options);
  }
  const cap = Array.from({length: n + 1}, () => new Int32Array(all.length));
  for (let row = n - 1; row >= 0; row--) {
    const most = new Int32Array(all.length);
    for (const {hits} of rows[row]) for (const [g, v] of hits) most[g] = Math.max(most[g], v);
    for (let g = 0; g < all.length; g++) cap[row][g] = cap[row + 1][g] + most[g];
  }
  const counts = new Int32Array(all.length), path = [], solutions = [];
  (function search(row, previous) {
    if (solutions.length >= limit) return;
    if (row === n) {
      if (need.every((v, g) => counts[g] === v)) solutions.push(path.flat().sort((a, b) => a - b));
      return;
    }
    const blocked = previous | previous << 1 | previous >> 1;
    for (const {mask, cells, hits} of rows[row]) {
      if (mask & blocked || hits.some(([g, v]) => counts[g] + v > need[g])) continue;
      for (const [g, v] of hits) counts[g] += v;
      if (need.every((v, g) => counts[g] + cap[row + 1][g] >= v)) {
        path.push(cells);
        search(row + 1, mask);
        path.pop();
      }
      for (const [g, v] of hits) counts[g] -= v;
      if (solutions.length >= limit) return;
    }
  })(0, 0);
  return solutions;
}

function connected(puzzle, id) {
  const {n, regions} = puzzle, cells = [];
  for (let i = 0; i < n * n; i++) if (regions[i] === id) cells.push(i);
  const seen = new Set([cells[0]]), stack = [cells[0]];
  while (stack.length) {
    const i = stack.pop(), row = Math.floor(i / n), col = i % n;
    for (const [r, c] of [[row - 1, col], [row + 1, col], [row, col - 1], [row, col + 1]]) {
      const j = r * n + c;
      if (r >= 0 && r < n && c >= 0 && c < n && !seen.has(j) && regions[j] === id) { seen.add(j); stack.push(j); }
    }
  }
  return seen.size === cells.length;
}

// Returns a list of problems for one puzzle; an empty list means UNIQUE and well formed.
export function auditPuzzle(puzzle) {
  const problems = [], {n, regions} = puzzle, quota = puzzle.quota || 1;
  if (!Number.isInteger(n) || typeof regions !== 'string' || regions.length !== n * n) return ['ongeldige bordgrootte of regions'];
  const ids = [...new Set(regions)].map(id => parseInt(id, 36)).sort((a, b) => a - b);
  if (ids.length !== n || ids.some((id, i) => id !== i)) problems.push('regio-ids zijn niet 0..n-1');
  for (const id of new Set(regions)) if (!connected(puzzle, id)) problems.push('regio ' + id + ' is niet aaneengesloten');
  for (const clue of puzzle.clues || []) {
    if (!knownKinds.has(clue.kind)) problems.push('UNSUPPORTED clue: ' + clue.kind);
    if (!Array.isArray(clue.cells) || !clue.cells.every(c => Number.isInteger(c) && c >= 0 && c < n * n)) problems.push('clue met ongeldige cellen');
    if (clue.kind === 'forbidden' && clue.count !== 0) problems.push('forbidden met count ≠ 0');
    if (clue.kind === 'link' && (clue.cells.length !== 2 || clue.count !== 1)) problems.push('link is geen paar met count 1');
    if (clue.kind === 'number' && [...clue.cells].sort((a, b) => a - b).join() !== neighbors(clue.center, n).join()) problems.push('number-cellen zijn niet de buren van center');
  }
  const solution = new Set(puzzle.solution);
  if (solution.size !== n * quota || solution.size !== puzzle.solution.length) problems.push('opgeslagen oplossing heeft niet n×quota katten');
  else if ([...solution].some(c => neighbors(c, n).some(d => solution.has(d)))) problems.push('katten in de oplossing raken elkaar');
  else if (!groups(puzzle).every(g => g.cells.filter(c => solution.has(c)).length === g.count)) problems.push('opgeslagen oplossing schendt een regel of clue');
  if (problems.length) return problems;
  const found = countSolutions(puzzle, 2);
  if (found.length === 0) return ['UNSAT: geen enkele oplossing'];
  if (found.length > 1) return ['MULTIPLE: minstens twee oplossingen'];
  if (found[0].join() !== [...solution].sort((a, b) => a - b).join()) return ['unieke oplossing wijkt af van de opgeslagen oplossing'];
  return [];
}

export function auditCatalog(puzzles) {
  const failures = [];
  puzzles.forEach((puzzle, index) => {
    if (puzzle.id !== index + 1) failures.push({id: puzzle.id, problems: ['id is niet ' + (index + 1)]});
    const problems = auditPuzzle(puzzle);
    if (problems.length) failures.push({id: puzzle.id, problems});
  });
  return {levels: puzzles.length, unique: puzzles.length - new Set(failures.map(f => f.id)).size, failures};
}
