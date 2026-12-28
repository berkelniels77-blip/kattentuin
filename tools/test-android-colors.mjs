import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
import {androidDarkTile, mixSrgb} from '../level-ui.mjs';

const root = new URL('../', import.meta.url);
const css = await readFile(new URL('basis.css', root), 'utf8');
const detector = await readFile(new URL('theme.js', root), 'utf8');
for (const page of ['index', 'boerderij/index', 'verhaal/index', 'spellen/bus/index', 'spellen/blokken/index', 'spellen/renner/index', 'spellen/post/index'])
  assert.match(await readFile(new URL(page + '.html', root), 'utf8'), /<script src="[./]+theme\.js"><\/script>/, page + ' mist theme.js');

function start(userAgent, {saved = null, night = false, look = null, search = ''} = {}) {
  const view = {content: 'width=device-width'}, document = {querySelector: () => view, documentElement: {dataset: {}}, currentScript: {src: 'https://x.nl/kattentuin/theme.js'}, write(html) { this.documentElement.dataset.meta = html; }};
  const localStorage = {getItem: key => key === 'kattentuin.kleur' ? look : key === 'kattentuin.v1./kattentuin/.dark-mode' ? saved : null};
  vm.runInNewContext(detector, {navigator: {userAgent}, document, localStorage, URL, URLSearchParams, location: {search}, matchMedia: () => ({matches: night})});
  return {...document.documentElement.dataset, view: view.content};
}
const samsung = 'Mozilla/5.0 (Linux; Android 14; SAMSUNG SM-A546B) SamsungBrowser/28.0 Chrome/130 Mobile Safari/537.36';
const pixel = 'Mozilla/5.0 (Linux; Android 14; Pixel 8 Pro) Chrome/130 Mobile', iphone = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) Safari/604.1';
assert.equal(start(samsung).platform, 'android');
assert.equal(start(samsung).theme, 'dark');
// Somebody who picked another look on this phone gets that one (kleurproef/).
assert.deepEqual([start(samsung, {look: 'licht-gewoon'}).theme, start(samsung, {look: 'licht-gewoon'}).ink], [undefined, 'no']);
assert.deepEqual([start(samsung, {look: 'donker-gewoon'}).theme, start(samsung, {look: 'donker-gewoon'}).ink], ['dark', 'no']);
assert.equal(start(samsung, {look: 'licht-gewoon', search: '?kleur=donker'}).theme, 'dark');
assert.equal(start(iphone, {look: 'donker'}).theme, undefined);
assert.equal(start(pixel).ink, 'no');
assert.equal(start(samsung).browser, 'samsung');
for (const phone of [samsung, pixel]) assert.match(start(phone).view, /maximum-scale=1,user-scalable=no/, 'met twee vingers zoomt de pagina niet in');
assert.equal(start(iphone).view, 'width=device-width');
assert.match(css, /data-platform="?android"?\][^{}]*\{[^}]*touch-action: pan-x pan-y/);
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
assert.match(await readFile(new URL('start.mjs', root), 'utf8'), /dataset\.ink !== 'no'\) await import\('\.\/inkt\.mjs'\)/);
const worker = await readFile(new URL('sw.js', root), 'utf8'), inked = worker.match(/async function inked[\s\S]*?\n}\n/)[0];
assert.match(worker, /const inks = \/SamsungBrowser\/i\.test/);
assert.match(worker, /return inks && saved\.ok && key\.endsWith\('\.svg'\)/, 'andere telefoons krijgen het bestand zoals het is');
const drawn = await vm.runInNewContext(`(${inked})`, {Response, Map})(new Response('<svg viewBox="0 0 9 9"><path fill="#ffdcbc" stroke="#3b2630"/><path fill="none"/><path fill="url(#fur)"/><circle fill="#ffdcbc"/></svg>')), picture = await drawn.text();
assert.doesNotMatch(picture.replace(/<stop[^>]*>/g, ''), /(fill|stroke)="#/, 'geen effen kleuren meer');
assert.equal(picture.match(/stop-color="#ffdcbc"/g).length, 2, 'een kleur krijgt een verloop, van die kleur naar diezelfde kleur');
assert.match(picture, /fill="none"/); assert.match(picture, /fill="url\(#fur\)"/); assert.equal(drawn.headers.get('content-type'), 'image/svg+xml');

console.log('Android-kleurisolatie geslaagd; iPhone en iPad blijven buiten de correctie.');

// And every coloured background is painted (inkt-verf.js). The painter has to be able to read what the style sheets say.
const {read, measure} = await import('../inkt-verf.js');
assert.deepEqual(measure('calc(100% - 3px)'), {n: 0, px: -3, pct: 1, turn: 0});
assert.equal(measure('calc(.25 * 1turn)').turn, .25);
assert.equal(read('var(--gold)', {unknown: true})[0].color, 'var(--gold)');
const [ring, turn] = read('radial-gradient(closest-side, var(--card) 80%, transparent 82%), conic-gradient(var(--accent) calc(var(--p) * 1turn), var(--tint) 0)', {unknown: true});
assert.equal(ring.image.kind, 'radial'); assert.equal(turn.image.stops.length, 2);
assert.equal(read('linear-gradient(red, blue) 0 / 40% 100% no-repeat #333')[0].again2, 'no-repeat');
assert.throws(() => read('radial-gradient(min(60cqw, 34cqh) at 50% 60%, red, blue)'), 'wat hij niet kent laat hij zoals het is');
const missed = [];
for (const file of ['basis.css', 'tuin.css', 'show.css', 'capy-house.css', 'jaar.css', 'raket.css', 'verhaal/verhaal.css', 'spellen/spel.css', 'spellen/blokken/blokken.css', 'spellen/bus/bus.css', 'spellen/post/post.css', 'boerderij/farm.css'])
  for (const [, value] of (await readFile(new URL(file, root), 'utf8')).replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/[;{\s]background: *([^;}]+)/g)) {
    if (/url\(|paint\(|var\(--suits|^(none|initial|inherit|unset|transparent|currentcolor)\b/i.test(value)) continue;
    try { read(value.replace(/\s*!important/, ''), {unknown: true}); } catch (error) { missed.push(file + ': ' + value.slice(0, 90) + ' (' + error.message + ')'); }
  }
assert.deepEqual(missed, [], 'deze achtergronden kan de schilder niet lezen');
assert.match(worker, /'\.\/inkt-verf\.js'/);
console.log('Samsung: alle vlakken leesbaar voor de schilder');
