# Spellen in Katten Tuin

Naast de kattenpuzzel heeft Katten Tuin een rij spellen op het hoofdmenu: de **Kattenhoeve** (map `boerderij/`) en drie kleinere spellen in deze map. Het zijn eigen spellen in een bekend soort spel, met eigen namen, tekeningen en regels, in de stijl van Katten Tuin.

| Spel | Map | Wat je doet |
| --- | --- | --- |
| Blokkendoos | `blokken/` | Sleep blokken in een doos van 8 bij 8. Volle rijen en kolommen verdwijnen. |
| Tuinrenner | `renner/` | Een kat rent over een tuinpad met drie banen. Veeg om te wisselen, te springen en te bukken. |
| Kattenbus | `bus/` | Haal bussen van een vol parkeerterrein naar 5 haltes. Katten stappen in een bus van hun kleur. |

## Opslag
Elk spel bewaart alleen zijn eigen dingen onder een eigen sleutel (`blokken.001`, `renner.001`, `bus.001`). De sleutel begint met hetzelfde voorvoegsel als Katten Tuin.
- **Blokkendoos** bewaart je lopende spel en je beste score.
- **Tuinrenner** bewaart je beste score.
- **Kattenbus** bewaart je level.

De spellen raken muntjes, levels, Battlepass-XP en klassement van Katten Tuin niet aan. Ze tellen alleen mee voor de Battlepass-opdrachten: ze schrijven wat je deze week deed (rijen, vissen, katten) in `questlog.mjs`, en `weekly.mjs` leest dat. Donkere modus en trillingen volgen de instellingen van Katten Tuin.

## Bestanden
- `../basis.css`: de stijl van het hele spel (kleuren, letter, knoppen, vensters). Bovenin staan de drie regels: alleen katten hebben een lijn eromheen, één gekleurde knop per scherm, en goud betekent dat er iets op te halen is.
- `spel.css`: wat deze spellen delen (bovenbalk en kaarten).
- `kit.mjs`: gedeelde hulpjes: opslag, trillen, melding, een herhaalbare toevalsgenerator en een scherp canvas.
- Elk spel heeft:
  - `rules.mjs` met alleen de regels, zonder schermcode;
  - een `.mjs` voor het scherm;
  - `index.html` en een `.css`.

## Eerlijk spel
`tools/test-games.mjs` draait bij elke push op GitHub:
- **Blokkendoos:** 150 hele potjes. De score gaat nooit omlaag, er komt nooit een vreemd vakje, en opslaan en laden verandert niets. Een nieuw bakje heeft altijd een blok dat past, als er nog ergens plek is.
- **Kattenbus:** levels 1 tot en met 80 worden gebouwd en uitgespeeld. Elk level is te winnen, want bussen worden zo neergezet dat ze in omgekeerde volgorde altijd vrij kunnen wegrijden. De rij katten volgt die volgorde. Er zijn precies genoeg stoelen per kleur.
- **Tuinrenner:** 20.000 rijen. Er is altijd een baan waar je door kunt (nooit drie karren naast elkaar), er zit altijd genoeg ruimte tussen rijen, en een sprong is hoog en lang genoeg.
