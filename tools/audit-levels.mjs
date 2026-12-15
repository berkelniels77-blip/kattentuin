// node tools/audit-levels.mjs — fails (exit code 1) if any level is not provably unique and well formed.
import {readFile} from 'node:fs/promises';
import {auditCatalog} from './level-audit.mjs';

const root = new URL('../', import.meta.url);
const load = async file => {
  const data = JSON.parse(await readFile(new URL(file, root), 'utf8'));
  return Array.isArray(data) ? data : data.puzzles;
};

let failed = false;
for (const file of ['campaign.json', 'levels.json', 'world-catalog.json']) {
  const started = Date.now();
  const result = auditCatalog(await load(file));
  console.log(`${file}: ${result.unique}/${result.levels} UNIQUE (${((Date.now() - started) / 1000).toFixed(1)} s)`);
  for (const {id, problems} of result.failures) console.log(`  level ${id}: ${problems.join('; ')}`);
  if (result.failures.length) failed = true;
}
process.exitCode = failed ? 1 : 0;
