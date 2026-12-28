// The list in sw.js is loaded as one package: a single missing file and nobody gets the update.
// This walks from the pages to everything they use (styles, code, drawings, the font) and checks both ways:
// everything in the list exists, and everything the game uses is in the list, so it also works offline.
import assert from 'node:assert/strict';
import {existsSync, readdirSync, readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import vm from 'node:vm';
import {stamp} from './stempel.mjs';

const root = new URL('../', import.meta.url);
const scope = 'https://kattentuin.test/';
const read = path => readFileSync(new URL(path, root), 'utf8');
const exists = path => existsSync(fileURLToPath(new URL(path, root)));

const sandbox = {self: {registration: {scope}, addEventListener() {}}, URL};
vm.runInNewContext(read('sw.js') + '\n;this.list = [...assets]; this.name = cacheName;', sandbox);
const list = new Set(sandbox.list.map(url => url.slice(scope.length)));
for (const path of list) assert.ok(exists(path), 'staat in sw.js maar bestaat niet: ' + path);
assert.equal(list.size, sandbox.list.length, 'dubbele regel in sw.js');

const pages = ['index.html', 'kleurproef/index.html', 'kleurproef/voorbeeld.html', 'kleurproef/blokjes.html', 'boerderij/index.html', 'nightmare-test/index.html', 'spellen/blokken/index.html', 'spellen/bus/index.html', 'spellen/renner/index.html', 'spellen/post/index.html', 'verhaal/index.html'];
const used = new Map();
const add = (path, from) => {
  if (!path || used.has(path)) return;
  used.set(path, from);
  if (!exists(path)) return assert.fail(from + ' gebruikt ' + path + ', maar dat bestand is er niet');
  if (/\.(html|css|m?js|json|webmanifest)$/.test(path)) follow(path);
};
const resolve = (reference, from) => {
  const url = new URL(reference, scope + from);
  return url.href.startsWith(scope) ? decodeURIComponent(url.pathname.slice(1)) : '';
};
function follow(from) {
  const text = read(from), found = regex => [...text.matchAll(regex)].map(match => match[1]);
  if (from.endsWith('.html')) {
    // Links to another page count as that page's index.html.
    for (const reference of found(/(?:src|href)="([^"#?]+)[^"]*"/g)) {
      const path = resolve(reference, from);
      add(!path || path.endsWith('/') ? path + 'index.html' : path, from);
    }
    // The modules that start.mjs opens.
    for (const mains of found(/data-main="([^"]+)"/g)) for (const reference of mains.split(' ')) add(resolve(reference, from), from);
  } else if (from.endsWith('.css')) {
    for (const reference of found(/url\(["']?(?!data:)([^"')]+)["']?\)/g)) add(resolve(reference, from), from);
  } else {
    if (!from.endsWith('.json')) for (const reference of found(/(?:from|import)\s*\(?\s*'(\.{1,2}\/[^']+)'/g)) add(resolve(reference, from), from);
    // Names in the code, the theme list and the manifest: ./assets/x.svg, ../puzzels.json, ./borden.json beside the page, and
    // bare names such as 'coin.svg'.
    for (const reference of found(/['"`/]((?:assets|fonts)\/[\w-]+\.\w+)/g)) add(reference, from);
    for (const name of found(/['"`/]([\w-]+\.(?:json|svg|webp|png))/g)) for (const path of ['assets/' + name, name, resolve('./' + name, from)]) if (exists(path)) add(path, from);
  }
}
for (const page of pages) add(page, 'de paginalijst');
// The code builds the names of the cats and of the evidence itself, so every such drawing counts as used.
for (const folder of ['assets/', '']) for (const name of readdirSync(fileURLToPath(new URL(folder || '.', root)))) if (/^(skin|bewijs)-[\w-]+\.svg$/.test(name)) add(folder + name, 'de katten en het bewijs');

assert.equal(read('sw.js'), stamp(read('sw.js')), 'er is iets veranderd: draai eerst node tools/stempel.mjs');
const missing = [...used].filter(([path]) => !list.has(path));
assert.deepEqual(missing, [], 'gebruikt, maar niet in sw.js');
assert.deepEqual([...list].filter(path => !used.has(path)), [], 'staat in sw.js, maar niets gebruikt het');
console.log('Updatelijst klopt: ' + list.size + ' bestanden, ' + pages.length + ' pagina\'s, alles is er (' + sandbox.name.split(':').at(-1) + ').');
