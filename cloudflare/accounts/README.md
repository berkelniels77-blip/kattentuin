# Accounts

Een eigen Worker (`kattentuin-accounts`) met een eigen D1-database (`kattentuin-accounts`, in de EU). Het klassement staat hier helemaal los van.

- **Wat staat er:** een naam, een gehashte sleutel van het wachtwoord, een gehashte sleutel van de reddingscode en de voortgang van het spel. Geen e-mailadres. Het wachtwoord zelf komt nooit op de server.
- **Eén stand per account.** Elke stand heeft een nummer. Een apparaat mag alleen verder schrijven op het nummer dat het had, dus twee apparaten overschrijven elkaar nooit per ongeluk.
- **Eerdere versies:** de laatste stand van elke vorige dag en elke stand die bewust is vervangen, hoogstens 8.
- **Vergeten wachtwoord:** alleen met de reddingscode. Daarna moet elk apparaat opnieuw inloggen.
- **Face ID en Touch ID:** met een passkey. De telefoon bewaart het geheim, hier staat alleen de openbare helft. Zo'n account heeft pas een wachtwoord als de speler er een maakt.
- **Profielen:** de kat, een paar cijfers en de trofeeën van spelers die op het klassement staan. De database van het klassement (`RANK`) wordt hiervoor alleen gelezen.
- **Raden:** na 10 foute pogingen moet je een kwartier wachten.

Testen: `node tools/test-accounts.mjs`. De tabellen staan in `schema.sql`. De kant van het spel staat in `start.mjs`, `account.mjs` en `account-ui.mjs`.
