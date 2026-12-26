// Writes the prints of all files and the version into sw.js. Run it after every change, before a commit:
//   node tools/stempel.mjs
// Phones compare these prints and only download the files that changed. tools/test-sw.mjs fails when it was forgotten.
import {createHash} from 'node:crypto';
import {readFileSync, writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import vm from 'node:vm';

const root = new URL('../', import.meta.url), scope = 'https://kattentuin.test/';
export const print = data => createHash('sha256').update(data).digest('hex').slice(0, 12);
export function stamp(source) {
  const sandbox = {self: {registration: {scope}, addEventListener() {}}, URL};
  vm.runInNewContext(source + '\n;this.list = [...assets];', sandbox);
  const list = sandbox.list.map(url => url.slice(scope.length)).sort();
  const prints = Object.fromEntries(list.map(path => [path, print(readFileSync(new URL(path, root)))]));
  const text = JSON.stringify(prints).slice(1, -1);
  return source.replace(/const prints = \{.*\};/, () => 'const prints = {' + text + '};').replace(/const version = '[^']*';/, "const version = 'p-" + print(text) + "';");
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const file = new URL('sw.js', root), before = readFileSync(file, 'utf8'), after = stamp(before);
  if (after !== before) writeFileSync(file, after);
  console.log((after === before ? 'Was al bijgewerkt: ' : 'Bijgewerkt: ') + after.match(/const version = '([^']*)'/)[1]);
}
