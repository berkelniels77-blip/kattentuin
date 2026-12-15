# Kattenhoeve (testversie)

Een eigen boerderijspel met de katten van Katten Tuin. Je zaait en oogst, verzorgt dieren, maakt producten in werkplaatsen en levert bestellingen aan klant-katten.

De hoofdgame laadt deze map niet. Je opent het spel via **Instellingen → Kattenhoeve**.

## Bestanden
- `rules.mjs`: alle spelregels. Er zit geen schermcode in, zodat `tools/test-farm.mjs` alles kan controleren.
- `farm.mjs`: het scherm, met tabbladen, vellen, timers en meldingen.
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
