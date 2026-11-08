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

De test gebruikt een tijdelijke lokale SQLite-database en verandert geen echte spelersgegevens. Getest worden onder meer: nieuwe, gelijke, verbeterde en lagere scores, voortgang, naamswijziging, rangschikking, heropenen/accountwissel en een toekomstige catalogus met 750 levels.

De meting met 600 levels geeft:

| Situatie | Oude Worker | Nieuwe Worker |
|---|---:|---:|
| Eerste volledige synchronisatie | 602 geschreven rijen | 602 geschreven rijen |
| Ongewijzigde volledige herhaling | 602 geschreven rijen | 0 geschreven rijen |
| Eén verbeterde score na eerdere synchronisatie | tot 602 geschreven rijen | 1 geschreven rij |

De eerste synchronisatie van een echt nieuwe speler moet vanzelfsprekend de speler, voortgang en scores bewaren. Daarna zijn identieke verzoeken idempotent.
