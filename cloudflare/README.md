# Klassement: D1-optimalisatie

Deze map bevat de bestaande klassement-Worker, aangepast om alleen echte wijzigingen naar D1 te schrijven. De databasebinding en tabellen blijven hetzelfde; er is geen destructieve migratie nodig.

## Veilige volgorde voor een latere productie-uitrol

1. Maak opnieuw een D1-export als de bestaande back-up niet meer actueel is.
2. Publiceer eerst alleen deze Worker. Oude gameversies die nog volledige scorelijsten sturen zijn dan al veilig: gelijke en lagere scores wijzigen geen rijen meer.
3. Controleer in Cloudflare één nieuwe en één identieke synchronisatie.
4. Publiceer daarna de frontend. Die stuurt voortaan alleen nieuwe of verbeterde resultaten en gewijzigde voortgang.
5. Controleer het klassement en de D1-metriek `Rows written` gedurende een dag.

Voer geen schema-import uit op de productiedatabase. `schema.sql` is alleen bedoeld voor een nieuwe lokale testdatabase.

## Lokale tests

Voer vanuit de projectmap uit:

```text
node tools/test-d1-optimization.mjs
```

De test gebruikt een tijdelijke lokale SQLite-database en verandert geen echte spelersgegevens. Getest worden onder meer: nieuwe, gelijke, verbeterde en lagere scores, voortgang, naamswijziging, rangschikking, heropenen/accountwissel, en oude en nieuwe levels naast elkaar.

De meting met 600 levels geeft:

| Situatie | Oude Worker | Nieuwe Worker |
|---|---:|---:|
| Eerste volledige synchronisatie | 602 geschreven rijen | 602 geschreven rijen |
| Ongewijzigde volledige herhaling | 602 geschreven rijen | 0 geschreven rijen |
| Eén verbeterde score na eerdere synchronisatie | tot 602 geschreven rijen | 1 geschreven rij |

De eerste synchronisatie van een echt nieuwe speler moet vanzelfsprekend de speler, voortgang en scores bewaren. Daarna zijn identieke verzoeken idempotent.

## Klassement per spel (december 2026)

De Worker houdt nu ook de beste score van de bijspellen bij, in de nieuwe tabel `game_scores`:

- Kattenhoeve: verdiende hoeve-XP;
- Blokkendoos en Tuinrenner: de hoogste score;
- Kattenbus: het aantal uitgespeelde levels.

De Worker maakt die tabel zelf aan met `CREATE TABLE IF NOT EXISTS`. Bestaande tabellen en rijen blijven ongewijzigd.

Een GET geeft nog steeds `players` in de oude vorm, voor app-versies die nog op telefoons in de cache staan. Daarnaast geeft hij `boards` met een lijst per spel en `algemeen`. In `algemeen` staan alle punten van een speler uit de 5 spellen gewoon bij elkaar opgeteld (sinds 16 december 2026; daarvoor kreeg de beste van elk spel 1000 punten).

Bijspelscores worden op de telefoon bijgehouden en kunnen dus niet worden nagerekend zoals puzzelscores. De server controleert alleen dat het hele getallen onder een maximum zijn.

Sinds 24 december 2026 sturen Blokkendoos en Tuinrenner de som van alle potjes in plaats van de hoogste score, en doet Kattenpost (`post`) mee. De telefoon telt op (`total` in de opslag van elk spel, zie `ranking-sync.mjs`); de server bewaart nog steeds het hoogste getal dat hij krijgt, en dat is nu het nieuwste totaal.

## Nieuwe levels (24 december 2026)

Alle levels van het hoofdspel zijn vervangen. De oude punten blijven staan en de nieuwe tellen erbij op:

- `levels.json` (`classic`) en `campaign.json` (`005`) zijn weg. Van die levels staan alleen de maat en de oplossing nog in `oud.json`, zodat een telefoon die nog niet was bijgewerkt haar oude scores alsnog kan insturen. Level 601 tot en met 650 telt nu ook mee.
- De nieuwe levels (`006`, `../puzzels.json`) krijgen in de tabel `scores` hun eigen nummers: 10000 plus het nummer van het level.
- De Worker heeft zelf geen levels meer aan boord. Hij haalt `puzzels.json` en `cloudflare/oud.json` van GitHub Pages en onthoudt ze tien minuten. Lukt dat niet, dan antwoordt hij met 503 en stuurt de telefoon het later nog een keer.
- `current_level` is het aantal opgeloste puzzels plus één, van vroeger en nu samen.

**Volgorde bij uitrol:** eerst de twee levelbestanden online, dan de Worker, dan de app.

## Volgorde bij een gewone uitrol

1. Maak een D1-export als back-up.
2. Publiceer deze Worker.
3. Publiceer daarna de app.

Een app zonder bijgewerkte server laat alleen het Meowdoku-tabblad zien en stuurt de spelscores later opnieuw.
