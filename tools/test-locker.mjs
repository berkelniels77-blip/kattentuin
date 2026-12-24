// The locker: every cat stands on one shelf, every style has its cat and its drawing, and the seasons follow the calendar.
import assert from 'node:assert/strict';
import {existsSync, readFileSync} from 'node:fs';
import {catOf, families, seasonOf, shelves, styleFile, styles, stylesOf} from '../locker.mjs';
import {countries} from '../travel.mjs';
import {itemForStage} from '../pass-items.mjs';
import {rarityOf} from '../rarity.mjs';
const root = new URL('../', import.meta.url), cats = families.flatMap(family => family.cats);
assert.equal(new Set(cats).size, cats.length, 'Een kat staat op twee planken');
// Every cat of every Battlepass, every travel cat.
for (const theme of JSON.parse(readFileSync(new URL('themes.json', root))).themes) {
  const ids = [theme.skin?.id, ...(theme.passItems || []).filter(item => item.type === 'Skin').map(item => item.id)].filter(Boolean);
  // A style that is a prize stands with its cat.
  for (const id of ids) assert(families.find(family => family.start === theme.start)?.cats.includes(catOf('pass-' + id)), id + ' staat niet op de plank van ' + theme.start);
}
assert.deepEqual(families.find(family => family.id === 'reis').cats, countries.map(country => country.cat.id));
assert.equal(new Set(styles.map(style => style.id)).size, styles.length);
for (const style of styles) {
  assert(cats.includes(style.of), style.id + ' heeft geen kat');
  assert(existsSync(new URL(styleFile(style.id), root)) && readFileSync(new URL(styleFile(style.id), root), 'utf8').includes('class="eyes"'), style.id + ' heeft geen tekening');
  assert(style.story || style.place || style.pass ? !style.price : style.price > 0, style.id + ' heeft geen prijs');
  assert(style.label && style.description && catOf(style.id) === style.of && stylesOf(style.of).includes(style));
  if (!style.story) assert.equal(rarityOf(style.id).key, rarityOf(style.of).key);
}
for (const [day, id, from, until] of [['2026-12-01', 'winter2026', '2026-12-01', '2027-03-01'], ['2027-01-05', 'winter2026', '2026-12-01', '2027-03-01'], ['2027-02-28', 'winter2026', '2026-12-01', '2027-03-01'], ['2027-03-01', 'lente2027', '2027-03-01', '2027-06-01'], ['2027-08-31', 'zomer2027', '2027-06-01', '2027-09-01'], ['2026-11-30', 'herfst2026', '2026-09-01', '2026-12-01']]) {
  const season = seasonOf(day);
  assert.deepEqual([season.id, season.from, season.until], [id, from, until], day);
}
const names = list => list.map(shelf => shelf.id);
let now = shelves(['miso', 'pass-doemsnor', 'pass-pompoenpoot', 'doemsnor-goud'], '2026-12-23');
assert.deepEqual([names(now.season), names(now.always), names(now.before), now.weeks], [['kerst', 'helden'], ['tuin', 'reis', 'verhaal'], ['herfst2026'], 10]);
assert.deepEqual([now.season[1].cats, now.season[1].total], [['pass-doemsnor'], 5]);
now = shelves(['miso', 'pass-doemsnor'], '2026-12-28');
assert.deepEqual([names(now.season), names(now.before)], [['feest', 'helden'], []], 'Een oude pass zonder katten hoort weg te blijven');
now = shelves(['miso', 'pass-doemsnor', 'pass-kerstman', 'pass-onbekend'], '2027-03-02');
assert.deepEqual([names(now.season), names(now.before), now.before[0].cats.length, now.before[0].total], [[], ['winter2026'], 2, 27]);
// A cat you could get on one day only counts for whoever has it.
assert.deepEqual([[], ['pass-restjes']].map(own => { const {cats, total} = shelves(['miso', 'pass-kerstman', ...own], '2026-12-27').season.find(shelf => shelf.id === 'kerst'); return [cats.length, total]; }), [[1, 10], [2, 11]]);
assert(now.always[0].cats.includes('pass-onbekend'), 'Een kat zonder plank is kwijt');
console.log('Locker klopt: ' + cats.length + ' katten op ' + families.length + ' planken, ' + styles.length + ' stijlen.');
