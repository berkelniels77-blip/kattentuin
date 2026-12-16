# Daily Nightmare · afzonderlijke test

Start vanuit de projectmap met `node nightmare-test/server.mjs` en open daarna `http://127.0.0.1:8788/nightmare-test/` op dezelfde computer.

Dit is een ontwikkeltest met eigen `nightmare-test.sqlite` en eigen browseropslag. De hoofdgame, live Worker, D1, scores, muntjes en Battlepass worden niet aangeraakt. De testserver luistert alleen op `127.0.0.1`; deze pagina wordt niet door de bestaande PWA geladen.

De tien modi gebruiken borden uit de bestaande catalogus. Bij het starten controleert de solver dat een bord precies één oplossing heeft. Double Board gebruikt twee compatibele borden; Shifting Colors gebruikt twee verschillende gebiedsindelingen met dezelfde oplossing; Maze Meowdoku genereert een schuifreeks vanaf de eindstand en controleert de omgekeerde weg. Oefenen heeft drie moeilijkheden en geen dagelijkse limiet.

Het testrad bewaart zijn uitkomst en de kansgewichten op de lokale server. De datum van de telefoon bepaalt de draai niet. Het testmenu kan de serverdag en testweek vooruitzetten. De server accepteert een dagvoltooiing maar één keer en vergelijkt de eindstand met de gekozen puzzel. De Game Pass-beloning is uitsluitend een lokale simulatie, klaar om na beoordeling op het echte passysteem aan te sluiten.

Voor een latere openbare uitrol zijn nog productieauthenticatie, servercontrole van de volledige zetgeschiedenis, druktests en een echte iPhone-PWA-test nodig. De ontwikkelserver is niet bedoeld om publiek toegankelijk te maken.
