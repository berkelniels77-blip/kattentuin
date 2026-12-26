const scope = self.registration.scope;
const prefix = 'kattentuin:' + scope + ':';
const cacheName = prefix + 'v94-samsung';
const absolute = path => new URL(path, scope).href;
const entry = absolute('./index.html');
const assets = new Set([
  // Every file here must exist: one missing file and the whole update is refused (tools/test-sw.mjs checks it).
  './index.html', './manifest.webmanifest', './basis.css', './tuin.css', './show.css', './borden.css', './capy-house.css', './profile.css', './strip.css', './landscape.css', './fonts/gabarito.woff2',
  './language.js', './theme.js', './app.js', './game.js', './effects.js', './sound.mjs', './songs.mjs', './voices.mjs', './wheel.js', './hub.mjs', './scene.mjs', './season.mjs', './ranking-sync.mjs', './rarity.mjs', './locker.mjs', './provinces.mjs', './province-map.mjs', './unlock.mjs', './travel.mjs', './travel-map.mjs', './extras.mjs', './newyear.mjs', './kerst.mjs', './weekstrips.mjs', './cat-life.mjs', './puzzle-show.mjs', './visitors.mjs', './home-show.mjs', './window-show.mjs', './wheel-show.mjs', './worlds.mjs',
  './weekly.mjs', './economy.mjs', './pass-items.mjs', './pass-doom.mjs', './pass-track.mjs', './battle-quests.mjs', './questlog.mjs',
  './capy.js', './capy-house.mjs', './capy-items.mjs', './capy-rooms.mjs', './capy-things.mjs', './capy-outfits.mjs', './capy-pet.mjs', './capy-fx.mjs', './capy-sound.mjs', './capy-game.mjs', './capy-art.mjs',
  './capy-body.webp', './capy-head.webp', './capy-ear-near.webp', './capy-ear-far.webp', './level-ui.mjs', './oud.mjs', './worlds.mjs', './palettes.mjs', './solver.mjs',
  './puzzels.json', './themes.json',
  // The side games
  './spellen/spel.css', './spellen/kit.mjs', './spellen/zijwaarts.mjs', './spellen/zijwaarts.css', './spellen/sfx.mjs',
  './spellen/blokken/index.html', './spellen/blokken/blokken.css', './spellen/blokken/blokken.mjs', './spellen/blokken/rules.mjs',
  './spellen/bus/index.html', './spellen/bus/bus.css', './spellen/bus/bus.mjs', './spellen/bus/rules.mjs',
  './spellen/renner/index.html', './spellen/renner/renner.css', './spellen/renner/renner.mjs', './spellen/renner/rules.mjs', './spellen/renner/landen.mjs',
  './boerderij/index.html', './boerderij/farm.css', './boerderij/farm.mjs', './boerderij/rules.mjs', './boerderij/art.mjs', './boerderij/winkels.mjs', './boerderij/scene3d.mjs',
  './boerderij/world3d.mjs', './boerderij/view3d.mjs', './boerderij/mesh.mjs', './boerderij/gl3d.mjs', './boerderij/world-gl.mjs', './boerderij/view-gl.mjs',
  './spellen/post/index.html', './spellen/post/post.css', './spellen/post/post.mjs', './spellen/post/rules.mjs',
  './verhaal/index.html', './verhaal/verhaal.css', './verhaal/verhaal.mjs', './verhaal/story.mjs', './verhaal/puzzels.mjs', './verhaal/decor.mjs', './verhaal/bazen.mjs', './verhaal/gifts.mjs',
  './verhaal/taal.js', './verhaal/strips.mjs', './verhaal/borden.mjs', './verhaal/regels.mjs', './verhaal/uitleg.mjs', './verhaal/kies.mjs', './verhaal/spullen.mjs', './verhaal/rol.mjs', './verhaal/puzzels3.mjs', './verhaal/deel3.mjs', './verhaal/deel4.mjs', './verhaal/deel5.mjs', './verhaal/verf.mjs', './verhaal/decor3.mjs', './verhaal/decor4.mjs', './verhaal/decor5.mjs',
  './nightmare-test/index.html', './nightmare-test/style.css', './nightmare-test/app.mjs', './nightmare-test/rules.mjs', './nightmare-test/show.mjs', './nightmare-test/borden.json',
  // Drawings: signs, app icons and every cat
  './assets/geluid.bin', './assets/muziek.bin', './assets/cat.svg', './assets/coin.svg', './assets/ster.svg', './assets/bliksem.svg', './assets/fish.png', './assets/mascot.webp', './capy-portrait.webp',
  './assets/spel-tuin.svg', './assets/spel-hoeve.svg', './assets/spel-blokken.svg', './assets/spel-renner.svg', './assets/spel-bus.svg', './assets/spel-post.svg',
  './assets/icon-180.png', './assets/icon-192.png', './assets/icon-512.png', './assets/icon-maskable.png',
  './assets/skin-miso.svg', './assets/skin-pixel.svg', './assets/skin-mochi.svg', './assets/skin-luna.svg', './assets/skin-nova.svg', './assets/skin-parel.svg', './assets/skin-mint.svg', './assets/skin-kaneel.svg', './skin-aurora.svg', './skin-saffier.svg', './skin-gelukskat.svg', './wheel-table.mjs', './casino.mjs', './start.mjs', './island.mjs', './levendig.mjs', './samsung.mjs', './kampvuur.mjs', './taferelen.mjs', './account.mjs', './samen.mjs', './account-ui.mjs', './profile.mjs', './trophies.mjs', './profile-stage.mjs', './profile-case.mjs', './profile-duel.mjs', './stage-paint.mjs', './stage-decor.mjs', './trophy3d.mjs', './poker.mjs', './assets/fiche.svg',
  './assets/skin-pompoenpoot.svg', './assets/skin-vonkpoot.svg', './assets/skin-schildwacht.svg', './assets/skin-donderstaart.svg', './assets/skin-spreukpoot.svg', './assets/skin-doemsnor.svg',
  './assets/skin-croupier.svg', './assets/skin-croupier-goud.svg', './assets/skin-croupier-neon.svg', './assets/skin-jackpot.svg', './assets/skin-jackpot-fruit.svg', './assets/skin-jackpot-diamant.svg', './assets/skin-pokerface.svg', './assets/skin-pokerface-joker.svg', './assets/skin-pokerface-koning.svg', './assets/skin-casinobaas.svg', './assets/skin-casinobaas-diamant.svg', './assets/skin-casinobaas-blut.svg',
  './assets/skin-warrelsjaal.svg', './assets/skin-doemsnorvrij.svg', './assets/skin-mosbaard.svg', './assets/skin-rimpel.svg', './assets/skin-dwaallicht.svg', './assets/skin-nachtwaker.svg', './assets/skin-espresso.svg', './assets/skin-stempel.svg', './assets/skin-warreluitvinder.svg', './assets/skin-donderstaartwolk.svg', './assets/skin-niemand.svg', './assets/skin-iemand.svg', './assets/skin-sterre.svg', './assets/spel-verhaal.svg', './assets/skin-belletje.svg', './assets/skin-warrel.svg', './assets/skin-peperkoek.svg', './assets/skin-sneeuwpop.svg', './assets/skin-rinkel.svg', './assets/skin-notenkraker.svg', './assets/skin-kerstengel.svg', './assets/skin-pegel.svg', './assets/skin-roetsnor.svg', './assets/skin-restjes.svg', './assets/skin-kerstman.svg', './assets/skin-oliebol.svg', './assets/skin-appelflap.svg', './assets/skin-vuurwerk.svg', './assets/skin-carbid.svg', './assets/skin-feestbeest.svg', './assets/skin-vadertijd.svg', './assets/skin-kat2027.svg',
  './assets/skin-belletje-snoep.svg', './assets/skin-doemsnor-goud.svg', './assets/skin-donderstaart-storm.svg', './assets/skin-kerstengel-nacht.svg', './assets/skin-kerstman-vorst.svg', './assets/skin-notenkraker-parade.svg', './assets/skin-pegel-keizer.svg', './assets/skin-peperkoek-choco.svg', './assets/skin-pompoenpoot-spook.svg', './assets/skin-rinkel-lichtjes.svg', './assets/skin-roetsnor-bad.svg', './assets/skin-schildwacht-goud.svg', './assets/skin-sneeuwpop-strand.svg', './assets/skin-spreukpoot-ijs.svg', './assets/skin-vonkpoot-neon.svg', './assets/skin-warrel-piraat.svg',
  './assets/skin-delfje-brabant.svg', './assets/skin-delfje-drenthe.svg', './assets/skin-delfje-flevoland.svg', './assets/skin-delfje-friesland.svg', './assets/skin-delfje-gelderland.svg', './assets/skin-delfje-groningen.svg', './assets/skin-delfje-koning.svg', './assets/skin-delfje-limburg.svg', './assets/skin-delfje-noordholland.svg', './assets/skin-delfje-overijssel.svg', './assets/skin-delfje-utrecht.svg', './assets/skin-delfje-zeeland.svg', './assets/skin-delfje-zuidholland.svg',
  './assets/skin-delfje.svg', './assets/skin-wafel.svg', './assets/skin-leeuw.svg', './assets/skin-pretzel.svg', './assets/skin-baguette.svg', './assets/skin-skipoot.svg', './assets/skin-berenmuts.svg'
].map(absolute));

// On a weak connection a file gets a few tries before the whole download is given up.
async function store(cache, url, tries) {
  for (;;) {
    try {
      const response = await fetch(new Request(url, {cache: 'reload'}));
      if (!response.ok) throw Error(response.status + ' ' + url);
      return await cache.put(url, response);
    } catch (error) {
      if (!--tries) throw error;
      await new Promise(done => setTimeout(done, 1200));
    }
  }
}
const missing = async cache => {
  const saved = new Set((await cache.keys()).map(request => request.url));
  return [...assets].filter(url => !saved.has(url));
};
self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => Promise.all([...assets].map(url => store(cache, url, 4)))));
});
self.addEventListener('message', event => {
  // The tap on Update makes Chrome ask for the page's icon once more. If that wakes the old version just when it has to
  // stop, the new one waits half a minute. So the icon goes first.
  if (event.data === 'activate') event.waitUntil(new Promise(done => setTimeout(done, 800)).then(() => self.skipWaiting()));
  // The game asks whether everything is on the device. Files the phone cleaned up are fetched again.
  if (event.data === 'offline') event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await Promise.allSettled((await missing(cache)).map(url => store(cache, url, 1)));
    event.ports[0]?.postMessage((await missing(cache)).length);
  })());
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
