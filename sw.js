const scope = self.registration.scope;
const prefix = 'kattentuin:' + scope + ':';
const cacheName = prefix + 'v51-kerstpass';
const absolute = path => new URL(path, scope).href;
const entry = absolute('./index.html');
const assets = new Set([
  './index.html', './style.css', './expansion.css', './capy.js', './wheel.js', './skin-aurora.svg', './skin-saffier.svg', './capy-portrait.webp', './effects.js', './app.js', './hub.mjs', './battle-quests.mjs', './questlog.mjs', './ranking-sync.mjs', './game.js', './levels.json', './manifest.webmanifest',
  './assets/cat.svg', './assets/cross.svg', './assets/coin.svg', './assets/skin-miso.svg', './assets/skin-pixel.svg', './assets/skin-mochi.svg', './assets/skin-luna.svg', './assets/skin-nova.svg', './assets/skin-parel.svg', './assets/skin-mint.svg', './assets/skin-kaneel.svg', './assets/mascot.webp', './assets/fish.png', './assets/trophy-fill.svg', './assets/star-fill.svg', './assets/gear-fill.svg', './assets/arrow-left.svg', './assets/palette-fill.svg', './assets/grid-3x3-gap-fill.svg', './assets/arrows-angle-expand.svg', './assets/x-lg.svg', './assets/icon-180.png',
  './assets/icon-192.png', './assets/icon-512.png', './assets/icon-maskable.png',
  './release.css','./capy-house.css','./design.css','./weekly.mjs','./capy-house.mjs','./capy-art.mjs','./economy.mjs','./pass-items.mjs','./pass-doom.mjs',
  './pass-track.mjs','./worlds.mjs','./world-ui.mjs','./palettes.mjs','./solver.mjs','./world-catalog.json','./campaign.json','./themes.json',
  './nightmare-test/index.html','./nightmare-test/style.css','./nightmare-test/app.mjs','./nightmare-test/rules.mjs',
  './boerderij/index.html','./boerderij/farm.css','./boerderij/farm.mjs','./boerderij/rules.mjs','./boerderij/art.mjs','./boerderij/scene3d.mjs','./boerderij/world3d.mjs','./boerderij/view3d.mjs','./boerderij/mesh.mjs','./boerderij/gl3d.mjs','./boerderij/world-gl.mjs','./boerderij/view-gl.mjs',
  './spellen/spel.css','./spellen/kit.mjs','./spellen/blokken/index.html','./spellen/blokken/blokken.css','./spellen/blokken/blokken.mjs','./spellen/blokken/rules.mjs',
  './spellen/bus/index.html','./spellen/bus/bus.css','./spellen/bus/bus.mjs','./spellen/bus/rules.mjs','./spellen/renner/index.html','./spellen/renner/renner.css','./spellen/renner/renner.mjs','./spellen/renner/rules.mjs','./spellen/sfx.mjs','./season.mjs','./season.css',
  './assets/world-01.svg', './assets/world-02.svg', './assets/world-03.svg', './assets/world-04.svg', './assets/world-05.svg', './assets/world-06.svg', './assets/world-07.svg', './assets/world-08.svg', './assets/world-09.svg', './assets/world-10.svg', './assets/world-11.svg', './assets/world-12.svg', './assets/world-13.svg',
  './assets/mascot-home.webp','./assets/capy-accessories.svg','./assets/skin-pompoenpoot.svg',
  './assets/skin-vonkpoot.svg','./assets/skin-schildwacht.svg','./assets/skin-donderstaart.svg','./assets/skin-spreukpoot.svg','./assets/skin-doemsnor.svg',
  './assets/skin-belletje.svg','./assets/skin-peperkoek.svg','./assets/skin-sneeuwpop.svg','./assets/skin-rinkel.svg','./assets/skin-notenkraker.svg','./assets/skin-kerstengel.svg','./assets/skin-pegel.svg','./assets/skin-roetsnor.svg','./assets/skin-kerstman.svg'
].map(absolute));

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache =>
    cache.addAll([...assets].map(url => new Request(url, {cache: 'reload'})))
  ));
});
self.addEventListener('message', event => {
  if (event.data === 'activate') event.waitUntil(self.skipWaiting());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name => name.startsWith(prefix) && name !== cacheName).map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  const path = url.origin + url.pathname;
  const home = event.request.mode === 'navigate' && (path === scope || path === entry);
  // A folder such as ./spellen/bus/ is served from its index.html, so the games also open offline.
  const key = home ? entry : !assets.has(path) && path.endsWith('/') && assets.has(path + 'index.html') ? path + 'index.html' : path;
  if (!assets.has(key)) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    return await cache.match(key) ?? fetch(event.request);
  })());
});




