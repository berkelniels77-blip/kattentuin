import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
import {androidDarkTile, mixSrgb} from '../level-ui.mjs';

const root = new URL('../', import.meta.url);
const css = await readFile(new URL('basis.css', root), 'utf8');
const detector = await readFile(new URL('theme.js', root), 'utf8');
for (const page of ['index', 'boerderij/index', 'verhaal/index', 'spellen/bus/index', 'spellen/blokken/index', 'spellen/renner/index', 'spellen/post/index'])
  assert.match(await readFile(new URL(page + '.html', root), 'utf8'), /<script src="[./]+theme\.js"><\/script>/, page + ' mist theme.js');

function start(userAgent, {saved = null, night = false} = {}) {
  const document = {documentElement: {dataset: {}}, currentScript: {src: 'https://x.nl/kattentuin/theme.js'}, write(html) { this.documentElement.dataset.meta = html; }};
  const localStorage = {getItem: key => key === 'kattentuin.v1./kattentuin/.dark-mode' ? saved : null};
  vm.runInNewContext(detector, {navigator: {userAgent}, document, localStorage, URL, matchMedia: () => ({matches: night})});
  return document.documentElement.dataset;
}
const samsung = 'Mozilla/5.0 (Linux; Android 14; SAMSUNG SM-A546B) SamsungBrowser/28.0 Chrome/130 Mobile Safari/537.36';
const pixel = 'Mozilla/5.0 (Linux; Android 14; Pixel 8 Pro) Chrome/130 Mobile', iphone = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) Safari/604.1';
assert.equal(start(samsung).platform, 'android');
assert.equal(start(samsung).theme, 'dark');
assert.equal(start(samsung).browser, 'samsung');
assert.match(start(samsung).meta, /color-scheme" content="light dark"/);
assert.equal(start(pixel).browser, undefined);
assert.equal(start(iphone).meta, undefined, 'iPhone en iPad blijven zoals ze waren');
assert.match(css, /data-browser=samsung\] \{ color-scheme: light dark; \}/);
assert.equal(start(samsung, {saved: 'false', night: true}).theme, 'dark', 'licht kleurt Samsung Internet zelf zwart, dus daar is het spel altijd donker');
assert.equal(start(pixel, {saved: 'false', night: true}).theme, undefined, 'op andere telefoons telt een eigen keuze voor licht altijd');
assert.equal(start(pixel).theme, undefined);
assert.equal(start(pixel, {night: true}).theme, 'dark');
assert.equal(start(iphone, {night: true}).theme, undefined);
assert.equal(start(iphone, {saved: 'true'}).theme, 'dark');
assert.equal(start(iphone).platform, undefined);
assert.match(css, /:root\[data-platform=android\] \{ color-scheme:only light; \}/);
assert.doesNotMatch(css, /data-platform=(apple|ios|iphone|ipad)/i);

assert.equal(mixSrgb('#dbeccc', '#426d49', .16), '#5a815e');
assert.equal(mixSrgb('#dbeccc', '#426d49', .77), '#b8cfae');
assert.equal(androidDarkTile('#8fbe6c'), '#7a9e60');

// On Samsung Internet alone every plain colour in a drawing becomes a gradient (inkt.mjs, and sw.js for the files).
assert.match(await readFile(new URL('start.mjs', root), 'utf8'), /dataset\.browser === 'samsung'\) await import\('\.\/inkt\.mjs'\)/);
const worker = await readFile(new URL('sw.js', root), 'utf8'), inked = worker.match(/async function inked[\s\S]*?\n}\n/)[0];
assert.match(worker, /const inks = \/SamsungBrowser\/i\.test/);
assert.match(worker, /return inks && saved\.ok && key\.endsWith\('\.svg'\)/, 'andere telefoons krijgen het bestand zoals het is');
const drawn = await vm.runInNewContext(`(${inked})`, {Response, Map})(new Response('<svg viewBox="0 0 9 9"><path fill="#ffdcbc" stroke="#3b2630"/><path fill="none"/><path fill="url(#fur)"/><circle fill="#ffdcbc"/></svg>')), picture = await drawn.text();
assert.doesNotMatch(picture.replace(/<stop[^>]*>/g, ''), /(fill|stroke)="#/, 'geen effen kleuren meer');
assert.equal(picture.match(/stop-color="#ffdcbc"/g).length, 2, 'een kleur krijgt een verloop, van die kleur naar diezelfde kleur');
assert.match(picture, /fill="none"/); assert.match(picture, /fill="url\(#fur\)"/); assert.equal(drawn.headers.get('content-type'), 'image/svg+xml');

console.log('Android-kleurisolatie geslaagd; iPhone en iPad blijven buiten de correctie.');
