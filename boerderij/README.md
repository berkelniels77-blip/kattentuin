# Kattenhoeve (testversie)

Een eigen boerderijspel met de katten van Katten Tuin. Je zaait en oogst, verzorgt dieren, maakt producten in werkplaatsen en levert bestellingen aan klant-katten.

De hoofdgame laadt deze map niet. Je opent het spel via **Instellingen → Kattenhoeve**.

## De hoeve in 3D
Het eerste tabblad, **Hoeve**, toont je boerderij als een 3D-eiland. Het tekent zelf op een canvas, zonder bibliotheek of WebGL, zodat het offline en op elke iPhone werkt.
- **Slepen** verschuift het beeld, **knijpen** zoomt en draait, en **tikken** doet hetzelfde als de knoppen in de andere tabbladen:
  - een rijpe akker oogst je, op een lege akker zaai je;
  - een dier met een voerwolkje voer je, een dier met een product haal je leeg;
  - tik je op de wei zelf, dan verzorg je alle dieren tegelijk;
  - een werkplaats opent de wachtrij;
  - het bestelbord opent Klanten en de schuur opent Schuur.
- 's Avonds en 's nachts (volgens de klok van je telefoon) wordt het donker en gaan de ramen branden.
- Met "minder beweging" aan staat alles stil en tekent het scherm één keer per seconde.
- De andere tabbladen blijven bestaan. Die werken ook met een schermlezer.

## Bestanden
- `rules.mjs`: alle spelregels. Er zit geen schermcode in, zodat `tools/test-farm.mjs` alles kan controleren.
- `farm.mjs`: het scherm, met tabbladen, vellen, timers en meldingen.
- `scene3d.mjs`: een kleine 3D-tekenmotor (camera, vormen, licht, wat waar ligt voor een tik).
- `world3d.mjs`: het eiland zelf: gebouwen, akkers en gewassen, dieren en wat ze nodig hebben.
- `view3d.mjs`: het canvas, slepen, knijpen, tikken en de wolkjes boven dingen.
- `art.mjs`: de tekeningen, in dezelfde stickerstijl als het capibarahuis.
- `index.html`, `farm.css`: de pagina en de opmaak. De lichte en donkere modus volgen de instelling van Katten Tuin.

## Opslag
- Eigen sleutel `farm.001`, met hetzelfde voorvoegsel als de hoofdgame.
- Een kapotte of onbekende opslag wordt veilig hersteld (`load` in `rules.mjs`).
- Hoevemunten zijn een eigen munt. De boerderij raakt de muntjes, aankopen en scores van Katten Tuin nooit aan.

## Game Pass
- Elke geleverde bestelling geeft 2 pass-XP, met een maximum van 20 per dag.
- De boerderij telt dat alleen in zijn eigen opslag (`pass.total`).
- `weekly.mjs` leest dat getal en zet alleen het nieuwe deel over met `takeBonusXp` in `economy.mjs`. Ook daar geldt het maximum van 20 per dag, ook als iemand een nieuwe boerderij begint.
- De hoofdgame schrijft nooit in de opslag van de boerderij.

## Testmodus
De knop **+5 min** zet alleen de boerderijklok vooruit. De pass-dag volgt altijd de echte datum.
