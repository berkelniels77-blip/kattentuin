// The travel cats: does every country give its own cat, is everything drawn, and is every sentence there in English?
import assert from 'node:assert/strict';
import {existsSync, readFileSync} from 'node:fs';
import vm from 'node:vm';
import {countries, countryOf, travelCats} from '../travel.mjs';
import {land, size} from '../travel-map.mjs';
import {rarityOf} from '../rarity.mjs';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const expected = {
  'Europe/Amsterdam': 'nl', 'Europe/Berlin': 'de', 'Europe/Busingen': 'de', 'Europe/Brussels': 'be', 'Europe/Luxembourg': 'lu',
  'Europe/Vienna': 'at', 'Europe/Paris': 'fr', 'Europe/London': 'gb'
};
for (const [zone, id] of Object.entries(expected)) {
  assert.equal(countryOf(zone)?.id, id, zone);
  // The name a browser gives back for this zone must be one we know (old names are links to the new ones).
  assert.equal(countryOf(new Intl.DateTimeFormat('en', {timeZone: zone}).resolvedOptions().timeZone)?.id, id, zone + ' in de browser');
}
for (const zone of ['Europe/Zurich', 'Europe/Dublin', 'Europe/Madrid', 'Europe/Copenhagen', 'Europe/Prague', 'Europe/Rome', 'Europe/Monaco', 'America/New_York', 'UTC', '', undefined])
  if (zone !== undefined) assert.equal(countryOf(zone), undefined, zone);

const unique = list => assert.equal(new Set(list).size, list.length, 'dubbel: ' + list);
unique(countries.map(country => country.id));
unique(countries.map(country => country.cat.id));
unique(countries.flatMap(country => country.zones));
assert.deepEqual(Object.keys(land).filter(key => key !== 'rest').sort(), countries.map(country => country.id).sort(), 'kaart en landen horen bij elkaar');

const box = {console};
box.globalThis = box;
vm.runInNewContext(read('language.js'), box);
const season = read('season.mjs'), app = read('app.js');
for (const {name, welcome, cat, at: [x, y]} of countries) {
  const file = 'assets/skin-' + cat.id + '.svg';
  assert.ok(existsSync(new URL('../' + file, import.meta.url)), file + ' ontbreekt');
  assert.match(read(file), /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="0 0 96 96">/, file);
  assert.equal(rarityOf(cat.id).key, 'reis', cat.id + ' hoort in de reisserie (rarity.mjs)');
  assert.ok(season.includes('\n  ' + cat.id + ': {fur:'), cat.id + ' heeft geen vachtkleur (season.mjs)');
  assert.ok(!app.includes("{id:'" + cat.id + "'"), cat.id + ' bestaat al als winkelkat');
  assert.ok(x > 30 && x < size[0] - 30 && y > 30 && y < size[1] - 45, name + ' valt van de kaart');
  for (const sentence of [name, welcome + ' Deze kat krijg je alleen hier.', 'Kies ' + cat.name, 'Gekregen in ' + name + '.', 'Open Kattentuin in ' + name + ' en deze kat is van jou.', name + ', ' + cat.name, name + ', nog niet geweest', cat.name + ', reisserie, jouw kat'])
    assert.ok(box.Language.find(sentence), 'nog niet vertaald: ' + sentence);
}
// Two cats never cover each other on the map.
for (const [i, a] of countries.entries()) for (const b of countries.slice(i + 1)) assert.ok(Math.hypot(a.at[0] - b.at[0], a.at[1] - b.at[1]) > 72, a.name + ' en ' + b.name + ' staan te dicht op elkaar');

assert.deepEqual(travelCats(null), []);
assert.deepEqual(travelCats({visits: {be: '2026-12-24', nl: '2026-12-22'}}).map(cat => cat.id), ['delfje', 'wafel']);
assert.deepEqual(travelCats({visits: {mars: '2030-01-01'}}), []);
console.log('Reiskatten: ' + countries.length + ' landen, elk met een eigen kat, alles klopt.');
