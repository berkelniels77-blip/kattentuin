# Kattenhoeve

Een eigen boerderijspel met de katten van Katten Tuin. Je zaait en oogst, verzorgt dieren, maakt producten in werkplaatsen en levert bestellingen aan klant-katten.

De hoofdgame laadt deze map niet. Je opent het spel via de rij spellen op het hoofdmenu.

## De hoeve in 3D
De hele Kattenhoeve is één 3D-eiland, getekend met WebGL: zacht licht en echte schaduwen, wuivende gewassen, een zee met golfjes en ronde modellen. Er is geen bibliotheek nodig, dus het werkt offline.
Heeft een toestel geen WebGL, of gaat er iets mis tijdens het tekenen, dan schakelt de hoeve vanzelf over op de eenvoudige tekening van vroeger (`view3d.mjs`). Het spel blijft dan hetzelfde.
- **Slepen** verschuift het beeld, **knijpen** zoomt en draait. ⌂ gaat terug naar het midden, ⟳ draait een kwartslag.
- **Vegen** gaat snel: begin op een rijpe akker en veeg over de andere rijpe akkers om ze allemaal te oogsten. Begin je op een dier, dan voer je of haal je leeg wat je onderweg raakt.
- **Zaaien**: tik op een lege akker. Er verschijnt een bakje met zaadjes. Sleep een zaadje over lege akkers, of tik erop om alleen deze akker te zaaien.
- **Bordjes**: tik op een groeiende akker of een bezig dier en er verschijnt kort een bordje met de resttijd.
- **Je eigen kat** (die je in Katten Tuin kiest) loopt mee naar waar je werkt. Tik erop en hij spint.
- **Tikken** doet de rest:
  - een rijpe akker (met glinstering) oogst je ook met één tik;
  - een dier met een rood wolkje voer je, een dier met een geel wolkje haal je leeg;
  - de wei zelf opent een vel om alle dieren te verzorgen of een dier bij te kopen;
  - een werkplaats opent de wachtrij, het bestelbord opent de bestellingen en de schuur de voorraad.
- **De tipbalk** bovenin zegt steeds wat je nu het best kunt doen, en een gele pijl wijst het aan op het eiland. Staat het doel buiten beeld, dan wacht de pijl aan de rand van het scherm. Tik op de tip en de camera gaat erheen. Met ✕ of in het ?-vel zet je de tips uit.
- **?** opent de uitleg van alles.
- 's Avonds en 's nachts (volgens de klok van je telefoon) wordt het donker en gaan de ramen branden.
- Met "minder beweging" aan staat alles stil (geen golfjes, wolken, meeuwen of stuiterende pijl) en tekent het scherm één keer per seconde.

## Bestanden
- `rules.mjs`: alle spelregels. Er zit geen schermcode in, zodat `tools/test-farm.mjs` alles kan controleren.
- `farm.mjs`: het scherm: tipbalk, knoppen onderin, vellen, timers en meldingen.
- `mesh.mjs`: bouwt 3D-vormen (blokken, bollen, cilinders, draaivormen), rekent met matrices en vindt wat een tik raakt.
- `gl3d.mjs`: de WebGL-tekenaar: licht, schaduwkaart, zee, wind, nevel en de plaatjes van katten.
- `world-gl.mjs`: alle 3D-modellen van het eiland: gebouwen, akkers en gewassen, dieren, bomen, het pad en de zee.
- `view-gl.mjs`: het WebGL-scherm: camera, slepen, knijpen, vegen, tikken, je eigen kat en de wolkjes en bordjes boven dingen.
- `scene3d.mjs`, `world3d.mjs`, `view3d.mjs`: de eenvoudige tekening voor toestellen zonder WebGL. `world3d.mjs` bepaalt ook waar alles op het eiland ligt.
- `art.mjs`: de tekeningen. Dieren hebben een lijn eromheen; gewassen, spullen en gebouwen zijn vlak.
- `index.html`, `farm.css`: de pagina en de opmaak. Kleuren, knoppen en vensters komen uit `../basis.css`; de lichte en donkere modus volgen de instelling van Katten Tuin.
- In de kerstweek ligt er sneeuw. Die zit in de tekencode (`uSnow` in `gl3d.mjs`): alles wat naar boven wijst wordt wit, behalve paden, akkers en dieren.

## Opslag
- Eigen sleutel `farm.001`, met hetzelfde voorvoegsel als de hoofdgame.
- Een kapotte of onbekende opslag wordt veilig hersteld (`load` in `rules.mjs`).
- Hoevemunten zijn een eigen munt. De boerderij raakt de muntjes, aankopen en scores van Katten Tuin nooit aan.

## Battlepass
- Elke geleverde bestelling geeft 2 pass-XP, met een maximum van 20 per dag.
- De boerderij telt dat alleen in zijn eigen opslag (`pass.total`).
- `weekly.mjs` leest dat getal en zet alleen het nieuwe deel over met `takeBonusXp` in `economy.mjs`. Ook daar geldt het maximum van 20 per dag, ook als iemand een nieuwe boerderij begint.
- Oogsten, dieren, werkplaatsen en leveringen tellen ook mee voor de Battlepass-opdrachten van de Kattenhoeve (via `questlog.mjs`, alleen aantallen).
- De hoofdgame schrijft nooit in de opslag van de boerderij.

## Klok
De boerderij volgt de echte tijd. Oude opslag van de testversie kan nog een `clockShift` hebben (van de vroegere knop +5 min); die blijft gelden, zodat niemand groeitijd verliest. De pass-dag volgt altijd de echte datum.
