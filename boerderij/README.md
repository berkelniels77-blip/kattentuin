# Kattenhoeve

Een eigen boerderijspel met de katten van Katten Tuin. Je zaait en oogst, verzorgt dieren, maakt producten in werkplaatsen en levert bestellingen aan klant-katten.

De hoofdgame laadt deze map niet. Je opent het spel via de rij spellen op het hoofdmenu.

## De hoeve in 3D
De hele Kattenhoeve is één 3D-eiland. Het tekent zelf op een canvas, zonder bibliotheek of WebGL, zodat het offline en op elke iPhone werkt.
- **Slepen** verschuift het beeld, **knijpen** zoomt en draait. ⌂ gaat terug naar het midden, ⟳ draait een kwartslag.
- **Tikken** doet het werk:
  - een lege akker opent de zaden, een rijpe akker (met glinstering) oogst je;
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
- `scene3d.mjs`: een kleine 3D-tekenmotor (camera, vormen, licht, wat waar ligt voor een tik).
- `world3d.mjs`: het eiland zelf: gebouwen, akkers en gewassen, dieren en wat ze nodig hebben.
- `view3d.mjs`: het canvas, slepen, knijpen, tikken en de wolkjes boven dingen.
- `art.mjs`: de tekeningen, in dezelfde stickerstijl als het capibarahuis.
- `index.html`, `farm.css`: de pagina en de opmaak. De lichte en donkere modus volgen de instelling van Katten Tuin.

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
