const scope = self.registration.scope;
const prefix = 'kattentuin:' + scope + ':';
// Stamped by tools/stempel.mjs: run that after every change. The version follows from the prints of all the files.
const version = 'p-35be77aeb1f4';
const cacheName = prefix + version;
const absolute = path => new URL(path, scope).href;
const entry = absolute('./index.html');
const assets = new Set([
  // Every file here must exist: one missing file and the whole update is refused (tools/test-sw.mjs checks it).
  './index.html', './manifest.webmanifest', './basis.css', './tuin.css', './show.css', './borden.css', './capy-house.css', './profile.css', './strip.css', './zaak.css', './landscape.css', './fonts/gabarito.woff2',
  './language.js', './theme.js', './app.js', './game.js', './effects.js', './sound.mjs', './songs.mjs', './voices.mjs', './wheel.js', './hub.mjs', './scene.mjs', './season.mjs', './ranking-sync.mjs', './rarity.mjs', './locker.mjs', './provinces.mjs', './province-map.mjs', './unlock.mjs', './travel.mjs', './travel-map.mjs', './extras.mjs', './newyear.mjs', './kerst.mjs', './weekstrips.mjs', './cat-life.mjs', './puzzle-show.mjs', './visitors.mjs', './home-show.mjs', './window-show.mjs', './wheel-show.mjs', './worlds.mjs',
  './weekly.mjs', './economy.mjs', './pass-items.mjs', './pass-doom.mjs', './pass-track.mjs', './battle-quests.mjs', './questlog.mjs', './quest-art.mjs',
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
  './assets/skin-miso.svg', './assets/skin-pixel.svg', './assets/skin-mochi.svg', './assets/skin-luna.svg', './assets/skin-nova.svg', './assets/skin-parel.svg', './assets/skin-mint.svg', './assets/skin-kaneel.svg', './skin-aurora.svg', './skin-saffier.svg', './skin-gelukskat.svg', './wheel-table.mjs', './casino.mjs', './start.mjs', './island.mjs', './levendig.mjs', './samsung.mjs', './inkt.mjs', './inkt-verf.js', './kleurproef/index.html', './kleurproef/voorbeeld.html', './kleurproef/blokjes.html', './kampvuur.mjs', './taferelen.mjs', './account.mjs', './samen.mjs', './account-ui.mjs', './profile.mjs', './trophies.mjs', './profile-stage.mjs', './profile-case.mjs', './profile-duel.mjs', './stage-paint.mjs', './stage-decor.mjs', './trophy3d.mjs', './poker.mjs', './assets/fiche.svg',
  './vuurpijl.mjs', './raket.mjs', './raket-art.mjs', './raket-scherm.mjs', './raket.css', './jaar.mjs', './jaar-doen.mjs', './jaar-een.mjs', './jaar-twee.mjs', './jaar-drie.mjs', './jaar-kit.mjs', './jaar-folie.mjs', './jaar-lijf.mjs', './jaar-kaart.mjs', './jaar-vuur.mjs', './jaar-poster.mjs', './jaar.css', './moord.mjs', './zaak.mjs', './zaak-werk.mjs', './ontknoping.mjs', './landgoed.mjs', './storm.mjs', './assets/loep.svg', './assets/bewijs-vlek.svg', './assets/bewijs-haar.svg', './assets/bewijs-klink.svg', './assets/bewijs-portret.svg', './assets/bewijs-luikje.svg', './assets/bewijs-hal.svg', './assets/bewijs-modder.svg',
  './assets/skin-haarbal.svg', './assets/skin-butler.svg', './assets/skin-kappertje.svg', './assets/skin-weduwe.svg', './assets/skin-placebo.svg', './assets/skin-distel.svg', './assets/skin-seance.svg', './assets/skin-schim.svg', './assets/skin-baron.svg',
  './assets/skin-pompoenpoot.svg', './assets/skin-vonkpoot.svg', './assets/skin-schildwacht.svg', './assets/skin-donderstaart.svg', './assets/skin-spreukpoot.svg', './assets/skin-doemsnor.svg',
  './assets/skin-croupier.svg', './assets/skin-croupier-goud.svg', './assets/skin-croupier-neon.svg', './assets/skin-jackpot.svg', './assets/skin-jackpot-fruit.svg', './assets/skin-jackpot-diamant.svg', './assets/skin-pokerface.svg', './assets/skin-pokerface-joker.svg', './assets/skin-pokerface-koning.svg', './assets/skin-casinobaas.svg', './assets/skin-casinobaas-diamant.svg', './assets/skin-casinobaas-blut.svg',
  './assets/skin-warrelsjaal.svg', './assets/skin-doemsnorvrij.svg', './assets/skin-mosbaard.svg', './assets/skin-rimpel.svg', './assets/skin-dwaallicht.svg', './assets/skin-nachtwaker.svg', './assets/skin-espresso.svg', './assets/skin-stempel.svg', './assets/skin-warreluitvinder.svg', './assets/skin-donderstaartwolk.svg', './assets/skin-niemand.svg', './assets/skin-iemand.svg', './assets/skin-sterre.svg', './assets/spel-verhaal.svg', './assets/skin-belletje.svg', './assets/skin-warrel.svg', './assets/skin-peperkoek.svg', './assets/skin-sneeuwpop.svg', './assets/skin-rinkel.svg', './assets/skin-notenkraker.svg', './assets/skin-kerstengel.svg', './assets/skin-pegel.svg', './assets/skin-roetsnor.svg', './assets/skin-restjes.svg', './assets/skin-kerstman.svg', './assets/skin-oliebol.svg', './assets/skin-appelflap.svg', './assets/skin-vuurwerk.svg', './assets/skin-carbid.svg', './assets/skin-feestbeest.svg', './assets/skin-vadertijd.svg', './assets/skin-capibara.svg', './assets/skin-capibara-kop.svg', './assets/skin-kat2027.svg',
  './assets/skin-belletje-snoep.svg', './assets/skin-doemsnor-goud.svg', './assets/skin-donderstaart-storm.svg', './assets/skin-kerstengel-nacht.svg', './assets/skin-kerstman-vorst.svg', './assets/skin-notenkraker-parade.svg', './assets/skin-pegel-keizer.svg', './assets/skin-peperkoek-choco.svg', './assets/skin-pompoenpoot-spook.svg', './assets/skin-rinkel-lichtjes.svg', './assets/skin-roetsnor-bad.svg', './assets/skin-schildwacht-goud.svg', './assets/skin-sneeuwpop-strand.svg', './assets/skin-spreukpoot-ijs.svg', './assets/skin-vonkpoot-neon.svg', './assets/skin-warrel-piraat.svg',
  './assets/skin-delfje-brabant.svg', './assets/skin-delfje-drenthe.svg', './assets/skin-delfje-flevoland.svg', './assets/skin-delfje-friesland.svg', './assets/skin-delfje-gelderland.svg', './assets/skin-delfje-groningen.svg', './assets/skin-delfje-koning.svg', './assets/skin-delfje-limburg.svg', './assets/skin-delfje-noordholland.svg', './assets/skin-delfje-overijssel.svg', './assets/skin-delfje-utrecht.svg', './assets/skin-delfje-zeeland.svg', './assets/skin-delfje-zuidholland.svg',
  './assets/skin-delfje.svg', './assets/skin-wafel.svg', './assets/skin-leeuw.svg', './assets/skin-pretzel.svg', './assets/skin-baguette.svg', './assets/skin-skipoot.svg', './assets/skin-berenmuts.svg'
].map(absolute));

// The print (start of the SHA-256) of every file above. A phone only fetches the files whose print it does not have yet.
const prints = {"account-ui.mjs":"6bde3fca039c","account.mjs":"9ce8eb356ba6","app.js":"3984fb996893","assets/bewijs-haar.svg":"60abcd4891fa","assets/bewijs-hal.svg":"068d2a2f4228","assets/bewijs-klink.svg":"da76841ec80c","assets/bewijs-luikje.svg":"e37441ad10a3","assets/bewijs-modder.svg":"bfa6708d961b","assets/bewijs-portret.svg":"ee7e29dd3ebe","assets/bewijs-vlek.svg":"26acdcbfab86","assets/bliksem.svg":"a74cab867834","assets/cat.svg":"590a59f3db14","assets/coin.svg":"44b4d5832b38","assets/fiche.svg":"1beba23be51e","assets/fish.png":"337415a5b063","assets/geluid.bin":"dba08a597f76","assets/icon-180.png":"6e5fa82fbedf","assets/icon-192.png":"26883302650c","assets/icon-512.png":"d0a2569c5809","assets/icon-maskable.png":"ecbff8528001","assets/loep.svg":"0ac747c0493a","assets/mascot.webp":"32bb33112bf5","assets/muziek.bin":"8b9c4b0504fc","assets/skin-appelflap.svg":"1dc30d10e314","assets/skin-baguette.svg":"c6b0c568c0d9","assets/skin-baron.svg":"107234b3e3ac","assets/skin-belletje-snoep.svg":"175857e8ef95","assets/skin-belletje.svg":"35a2eaa69846","assets/skin-berenmuts.svg":"0b4025c512c9","assets/skin-butler.svg":"49e7263b9126","assets/skin-capibara-kop.svg":"d92665baf97f","assets/skin-capibara.svg":"81ac7a8fb8da","assets/skin-carbid.svg":"a2179813f93b","assets/skin-casinobaas-blut.svg":"ddf0db75c509","assets/skin-casinobaas-diamant.svg":"f825e27554db","assets/skin-casinobaas.svg":"9e03d2a3b4d8","assets/skin-croupier-goud.svg":"2fb25f5d1e6d","assets/skin-croupier-neon.svg":"9179479d4430","assets/skin-croupier.svg":"0d8b85d444c9","assets/skin-delfje-brabant.svg":"5bb6aa6fb7db","assets/skin-delfje-drenthe.svg":"ffbea93e047e","assets/skin-delfje-flevoland.svg":"5810632280b2","assets/skin-delfje-friesland.svg":"5fceeffb4e30","assets/skin-delfje-gelderland.svg":"ce29202455f9","assets/skin-delfje-groningen.svg":"4422c84be45f","assets/skin-delfje-koning.svg":"b4d9266ab21b","assets/skin-delfje-limburg.svg":"5e504bd2e330","assets/skin-delfje-noordholland.svg":"8967fabde0e2","assets/skin-delfje-overijssel.svg":"5fced4d3f644","assets/skin-delfje-utrecht.svg":"c259f881baf0","assets/skin-delfje-zeeland.svg":"eea8c65b8d99","assets/skin-delfje-zuidholland.svg":"b18528131cc4","assets/skin-delfje.svg":"1d0fa02be80c","assets/skin-distel.svg":"2b6d8f924297","assets/skin-doemsnor-goud.svg":"748e7eb7e7fe","assets/skin-doemsnor.svg":"2214690416d4","assets/skin-doemsnorvrij.svg":"180cdf694134","assets/skin-donderstaart-storm.svg":"b200242ccd7a","assets/skin-donderstaart.svg":"76ae00a3ed5d","assets/skin-donderstaartwolk.svg":"017aab43673a","assets/skin-dwaallicht.svg":"849205aa968c","assets/skin-espresso.svg":"1f85f05813f9","assets/skin-feestbeest.svg":"495ecca652a9","assets/skin-haarbal.svg":"76f78cdc4185","assets/skin-iemand.svg":"ea74f7b9d1ed","assets/skin-jackpot-diamant.svg":"4044dab038d0","assets/skin-jackpot-fruit.svg":"8c4f2bc8ed59","assets/skin-jackpot.svg":"0c29b120f62e","assets/skin-kaneel.svg":"5cff3cfdce0c","assets/skin-kappertje.svg":"2f653c0d4dfb","assets/skin-kat2027.svg":"7800be52499d","assets/skin-kerstengel-nacht.svg":"d5c79c6ce958","assets/skin-kerstengel.svg":"9c64ea1b5c5e","assets/skin-kerstman-vorst.svg":"25dab24f06e2","assets/skin-kerstman.svg":"151948cc3029","assets/skin-leeuw.svg":"fe906710fe18","assets/skin-luna.svg":"f763021a35cd","assets/skin-mint.svg":"6784744be73c","assets/skin-miso.svg":"1d8bca3ea416","assets/skin-mochi.svg":"02c7bfb7a933","assets/skin-mosbaard.svg":"735962576b5f","assets/skin-nachtwaker.svg":"18d22b984c22","assets/skin-niemand.svg":"cc90286320f0","assets/skin-notenkraker-parade.svg":"8a8b7fc4ab87","assets/skin-notenkraker.svg":"17b78a125d96","assets/skin-nova.svg":"97730009e49c","assets/skin-oliebol.svg":"0e1dae09613a","assets/skin-parel.svg":"832fcbdf0a0f","assets/skin-pegel-keizer.svg":"c3e5806dcb2d","assets/skin-pegel.svg":"23aa7be6bdd7","assets/skin-peperkoek-choco.svg":"141b62d7aa82","assets/skin-peperkoek.svg":"2f33811ea736","assets/skin-pixel.svg":"bdce85af556e","assets/skin-placebo.svg":"aa6aa980022d","assets/skin-pokerface-joker.svg":"c8db9d6cac9b","assets/skin-pokerface-koning.svg":"f5ab09a73638","assets/skin-pokerface.svg":"9eedefa488dc","assets/skin-pompoenpoot-spook.svg":"8ac2ef489023","assets/skin-pompoenpoot.svg":"bb5ca66ed8b7","assets/skin-pretzel.svg":"0b1d97de6728","assets/skin-restjes.svg":"b6c42ca68dbb","assets/skin-rimpel.svg":"4d2aa91babfc","assets/skin-rinkel-lichtjes.svg":"6dd58ae20e8c","assets/skin-rinkel.svg":"df5f3efd2d9f","assets/skin-roetsnor-bad.svg":"2fe521658df8","assets/skin-roetsnor.svg":"eb9b1b8e0348","assets/skin-schildwacht-goud.svg":"58d3c4d9fdb4","assets/skin-schildwacht.svg":"9b37e85d885e","assets/skin-schim.svg":"dda6d03cc6b9","assets/skin-seance.svg":"6e78ac9bb3d5","assets/skin-skipoot.svg":"55c2dcf7fa50","assets/skin-sneeuwpop-strand.svg":"36a5d9249c25","assets/skin-sneeuwpop.svg":"70b58909d40c","assets/skin-spreukpoot-ijs.svg":"a1c4fe663608","assets/skin-spreukpoot.svg":"5e2530a6d04b","assets/skin-stempel.svg":"110bf8829921","assets/skin-sterre.svg":"cc70b4a9fd38","assets/skin-vadertijd.svg":"dfda4aa1922b","assets/skin-vonkpoot-neon.svg":"6efbe0efdfe4","assets/skin-vonkpoot.svg":"7001f49db5f6","assets/skin-vuurwerk.svg":"eb178db5bb2a","assets/skin-wafel.svg":"dc5e8fbb8814","assets/skin-warrel-piraat.svg":"f5c14f1ee98b","assets/skin-warrel.svg":"dfe43b13f8f4","assets/skin-warrelsjaal.svg":"1d4dcc39f681","assets/skin-warreluitvinder.svg":"c17e4c9f58bd","assets/skin-weduwe.svg":"23b4abc25e4d","assets/spel-blokken.svg":"55f08399ab17","assets/spel-bus.svg":"da5b2bd85f37","assets/spel-hoeve.svg":"2886f712901a","assets/spel-post.svg":"c237251d61db","assets/spel-renner.svg":"3eb75bc65652","assets/spel-tuin.svg":"194958bc6759","assets/spel-verhaal.svg":"2ea4017e3eac","assets/ster.svg":"1a0841c85464","basis.css":"03bf2fe5fc00","battle-quests.mjs":"8529442eae15","boerderij/art.mjs":"0914fad1848a","boerderij/farm.css":"b7beb6e3095f","boerderij/farm.mjs":"b0c2ac67bde9","boerderij/gl3d.mjs":"aca943d1ecb4","boerderij/index.html":"58928bc833d4","boerderij/mesh.mjs":"812b66ace3c1","boerderij/rules.mjs":"b73231ea2ff2","boerderij/scene3d.mjs":"a344229f3a6b","boerderij/view-gl.mjs":"2fa210b8034a","boerderij/view3d.mjs":"d8803ccf1b83","boerderij/winkels.mjs":"eb9590ad1968","boerderij/world-gl.mjs":"954f693f65fa","boerderij/world3d.mjs":"feae8a386654","borden.css":"2654079a7a08","capy-art.mjs":"f29d98682d6f","capy-body.webp":"be9ed42fb5ba","capy-ear-far.webp":"08d26e5d72d8","capy-ear-near.webp":"7e14c8d23679","capy-fx.mjs":"a5c8e4c2e77f","capy-game.mjs":"fcacd5a8bb75","capy-head.webp":"79a74a5d6332","capy-house.css":"bf814bf84a3c","capy-house.mjs":"7198ad2b9acb","capy-items.mjs":"8e8ee7ab228a","capy-outfits.mjs":"cd22b8cb512f","capy-pet.mjs":"4427c884eed2","capy-portrait.webp":"c92739982444","capy-rooms.mjs":"cd728b5493ca","capy-sound.mjs":"3f286798648a","capy-things.mjs":"175ccea5521d","capy.js":"356c550856d5","casino.mjs":"69bbd7ec1256","cat-life.mjs":"76f94a54ea2c","economy.mjs":"fb8092a49fb5","effects.js":"db7d5a8bf372","extras.mjs":"162d0b83d92e","fonts/gabarito.woff2":"780dd129f538","game.js":"337b22767c11","home-show.mjs":"4b6db10888df","hub.mjs":"c76c70740118","index.html":"ca7f673d3d53","inkt-verf.js":"a4b1e53df3b1","inkt.mjs":"4fb92cf991e6","island.mjs":"8adb03f7587d","jaar-doen.mjs":"7071c330f048","jaar-drie.mjs":"80248d617fb0","jaar-een.mjs":"2f01b942658a","jaar-folie.mjs":"cde8192833c4","jaar-kaart.mjs":"dafe9ea45cbd","jaar-kit.mjs":"10d10577ff5f","jaar-lijf.mjs":"4735821b20bd","jaar-poster.mjs":"61d9bdce86be","jaar-twee.mjs":"4c2ec7b38025","jaar-vuur.mjs":"494a5a2c0a2a","jaar.css":"96955d8405b8","jaar.mjs":"b2cf6b767d0d","kampvuur.mjs":"c73b507b4916","kerst.mjs":"6e790783f004","kleurproef/blokjes.html":"35aef65eab02","kleurproef/index.html":"764f1ab6e9e8","kleurproef/voorbeeld.html":"a041b22858d1","landgoed.mjs":"2da81e5eb786","landscape.css":"1d6c36a6f7cc","language.js":"8ec3882830ab","level-ui.mjs":"3507b4dc1f1d","levendig.mjs":"14cbdaddcdd9","locker.mjs":"9e43128a3f94","manifest.webmanifest":"71539419a069","moord.mjs":"74656303df97","newyear.mjs":"e2a8f5fe8ac6","nightmare-test/app.mjs":"fd8de5925c18","nightmare-test/borden.json":"46a8acc2a49d","nightmare-test/index.html":"3a5bc612b0de","nightmare-test/rules.mjs":"5dc298a8f97f","nightmare-test/show.mjs":"e927480832e0","nightmare-test/style.css":"c50cf47572e5","ontknoping.mjs":"2c9c0ae7b1af","oud.mjs":"ddd1eb46f8f5","palettes.mjs":"bbd301919f3d","pass-doom.mjs":"f1da2afb975d","pass-items.mjs":"8d6da3eacb5b","pass-track.mjs":"7386fe8d9c26","poker.mjs":"6f6d69b695ee","profile-case.mjs":"a0ea840e831e","profile-duel.mjs":"2728e815d37f","profile-stage.mjs":"d693ed3c45a4","profile.css":"e610b6dcc5fa","profile.mjs":"8f730ea2e7cc","province-map.mjs":"9612f6e648c0","provinces.mjs":"c3f477a6d2e0","puzzels.json":"ffae5e5e61d0","puzzle-show.mjs":"c82bd17369e8","quest-art.mjs":"ab6cfe73e9cf","questlog.mjs":"395da6390d9b","raket-art.mjs":"fd19f9db6d76","raket-scherm.mjs":"409d7f83d1d3","raket.css":"33781a1961b5","raket.mjs":"d016ed73c3fa","ranking-sync.mjs":"e92225a8d496","rarity.mjs":"e522c7b15910","samen.mjs":"be03507a21d0","samsung.mjs":"f5447ecf7585","scene.mjs":"808174935625","season.mjs":"e5e72114d67e","show.css":"235e07490666","skin-aurora.svg":"49c35967a8d7","skin-gelukskat.svg":"dee918067691","skin-saffier.svg":"4654cca0ed10","solver.mjs":"5b9cea3c3682","songs.mjs":"d2e72d09d439","sound.mjs":"9b4a5f7d5514","spellen/blokken/blokken.css":"de6b746a18cb","spellen/blokken/blokken.mjs":"9051d9d2bcc7","spellen/blokken/index.html":"d99cfe04ba82","spellen/blokken/rules.mjs":"03938e1dcef1","spellen/bus/bus.css":"dd23788e4dc3","spellen/bus/bus.mjs":"47acbe038bc1","spellen/bus/index.html":"07199512c4b4","spellen/bus/rules.mjs":"9e66dc17dcb9","spellen/kit.mjs":"a7db6c8f051a","spellen/post/index.html":"f1e2efea6148","spellen/post/post.css":"c420ef8c2aad","spellen/post/post.mjs":"b643ce1c5a3c","spellen/post/rules.mjs":"8c0f31612969","spellen/renner/index.html":"7e0038be2099","spellen/renner/landen.mjs":"8e3b31422d76","spellen/renner/renner.css":"72b2aece609c","spellen/renner/renner.mjs":"d19f88fdf326","spellen/renner/rules.mjs":"1defa15ec88a","spellen/sfx.mjs":"871cc144ddd4","spellen/spel.css":"7396141fd1c6","spellen/zijwaarts.css":"81a0d0c304e3","spellen/zijwaarts.mjs":"815451307e07","stage-decor.mjs":"9973239dadad","stage-paint.mjs":"05509148b81e","start.mjs":"4548ac71bc40","storm.mjs":"967248cd2914","strip.css":"d53cecd3ba96","taferelen.mjs":"8ae6104feb0e","theme.js":"19922ffb4eae","themes.json":"b09fefe9ec8c","travel-map.mjs":"d2280d24be51","travel.mjs":"21d108cacf7c","trophies.mjs":"7b42bca7fbd7","trophy3d.mjs":"d2700036c887","tuin.css":"7fca06019d67","unlock.mjs":"0160f9afbe34","verhaal/bazen.mjs":"18979eddb9fa","verhaal/borden.mjs":"c8fb55ea9d1a","verhaal/decor.mjs":"e2df7297e115","verhaal/decor3.mjs":"aca60735dbc4","verhaal/decor4.mjs":"6f43fca5207e","verhaal/decor5.mjs":"4d866fc54b9f","verhaal/deel3.mjs":"282e5d10b00d","verhaal/deel4.mjs":"5638b7fcf9a3","verhaal/deel5.mjs":"4db300132e1e","verhaal/gifts.mjs":"1f185e2e7ba5","verhaal/index.html":"b7f970236e6a","verhaal/kies.mjs":"cad83aac6fc5","verhaal/puzzels.mjs":"95ee97822531","verhaal/puzzels3.mjs":"318e47cffc96","verhaal/regels.mjs":"28b9a9f833a9","verhaal/rol.mjs":"32cd79053b25","verhaal/spullen.mjs":"dc6634e44fa8","verhaal/story.mjs":"7b08dbd59160","verhaal/strips.mjs":"48f6088bd159","verhaal/taal.js":"f472461b0cc9","verhaal/uitleg.mjs":"a49284e225c7","verhaal/verf.mjs":"cc94c18c894c","verhaal/verhaal.css":"efedad8878d0","verhaal/verhaal.mjs":"3a27a6ba6551","visitors.mjs":"3481ea3c7546","voices.mjs":"dc75af6473d7","vuurpijl.mjs":"e7b8544b3ab7","weekly.mjs":"a86834c7aa03","weekstrips.mjs":"04b90e2c3554","wheel-show.mjs":"492e220a6e28","wheel-table.mjs":"77f66a1647a6","wheel.js":"22dc6180da90","window-show.mjs":"1728d70bb8b6","worlds.mjs":"d38af1ada152","zaak-werk.mjs":"06c3c9e414b5","zaak.css":"13bb1a5a825c","zaak.mjs":"d5e609ad29b5"};
const wanted = url => prints[url.slice(scope.length)];
async function printOf(response) {
  const sum = new Uint8Array(await crypto.subtle.digest('SHA-256', await response.arrayBuffer()));
  return [...sum.slice(0, 6)].map(byte => byte.toString(16).padStart(2, '0')).join('');
}

// On a weak connection a file gets a few tries. A file that is not the one we want (a server that still gives the old
// one) counts as a failed try, so two versions are never mixed. After the first try the address asks past such a server.
async function store(cache, url, tries) {
  for (let turn = 0; ; turn++) {
    try {
      const response = await fetch(new Request(turn ? url + '?p=' + wanted(url) + turn : url, {cache: 'reload'}));
      if (!response.ok) throw Error(response.status + ' ' + url);
      if (await printOf(response.clone()) !== wanted(url)) throw Error('old ' + url);
      return await cache.put(url, response);
    } catch (error) {
      if (turn + 1 >= tries) throw error;
      await new Promise(done => setTimeout(done, 1200 * (turn + 1)));
    }
  }
}
const missing = async cache => {
  const saved = new Set((await cache.keys()).map(request => request.url));
  return [...assets].filter(url => !saved.has(url));
};
// What an earlier version, or a download that broke off, left on this device is used again when it is still the same.
async function reuse(cache) {
  const older = [];
  for (const name of await caches.keys()) if (name.startsWith(prefix) && name !== cacheName) older.push(await caches.open(name));
  for (const url of await missing(cache)) for (const old of older) {
    const response = await old.match(url);
    if (response && await printOf(response.clone()) === wanted(url)) { await cache.put(url, response); break; }
  }
}
// Six at a time. One that fails does not stop the others: they stay, and the next attempt goes on from there.
async function download(cache, tries) {
  const list = await missing(cache);
  let failed = 0;
  await Promise.all(Array.from({length: 6}, async () => {
    for (let url; (url = list.shift());) await store(cache, url, tries).catch(() => { failed++; });
  }));
  if (failed) throw Error(failed + ' files are missing');
}
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await reuse(cache).catch(() => {}); // Without the old files everything simply comes from the internet.
    await download(cache, 4);
  })());
});
self.addEventListener('message', event => {
  // The tap on Update makes Chrome ask for the page's icon once more. If that wakes the old version just when it has to
  // stop, the new one waits half a minute. So the icon goes first.
  if (event.data === 'activate') event.waitUntil(new Promise(done => setTimeout(done, 800)).then(() => self.skipWaiting()));
  // The game asks whether everything is on the device. Files the phone cleaned up are fetched again.
  if (event.data === 'offline') event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await download(cache, 1).catch(() => {});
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
// Samsung Internet recolours the plain colours in a drawing, but not a gradient (inkt.mjs). So there every picture gets gradients.
const inks = /SamsungBrowser/i.test(self.navigator?.userAgent || '');
async function inked(response) {
  const names = new Map(), text = (await response.text()).replace(/\b(fill|stroke)="(#[0-9a-fA-F]{3,8})"/g, (_, name, color) => { if (!names.has(color)) names.set(color, 'ink' + names.size); return `${name}="url(#${names.get(color)})"`; });
  const pots = [...names].map(([color, id]) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" x2="1" y1="0" y2="0"><stop stop-color="${color}"/><stop offset="1" stop-color="${color}"/></linearGradient>`).join('');
  return new Response(text.replace(/<svg[^>]*>/, tag => (tag.includes(' fill=') ? tag : tag.replace('<svg', '<svg fill="url(#ink)"')) + '<defs><linearGradient id="ink" gradientUnits="userSpaceOnUse" x1="0" x2="1" y1="0" y2="0"><stop/><stop offset="1"/></linearGradient>' + pots + '</defs>'), {headers: {'Content-Type': 'image/svg+xml'}});
}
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
    const saved = await cache.match(key) ?? await fetch(event.request);
    return inks && saved.ok && key.endsWith('.svg') && event.request.destination === 'image' ? inked(saved) : saved;
  })());
});
