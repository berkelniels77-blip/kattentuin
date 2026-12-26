// The provinces: does the phone name the right one, is every look drawn, and does the crown come only with all twelve?
import assert from 'node:assert/strict';
import {existsSync, readFileSync} from 'node:fs';
import {borders} from '../province-map.mjs';
import {earnedStyles, king, locate, provinceAt, provinces, provinceStyles, spots} from '../provinces.mjs';
import {styles} from '../locker.mjs';
import {rarityOf} from '../rarity.mjs';
const places = {
  groningen: [[53.219, 6.567], [53.327, 6.92], [52.99, 7.05]], friesland: [[53.201, 5.799], [53.361, 5.215], [53.479, 6.163], [52.885, 5.36]], drenthe: [[52.993, 6.562], [52.779, 6.906], [52.695, 6.19]],
  overijssel: [[52.516, 6.083], [52.221, 6.893], [52.74, 6.077]], gelderland: [[51.985, 5.899], [51.842, 5.853], [52.211, 5.97], [51.89, 5.43]], flevoland: [[52.518, 5.471], [52.662, 5.601], [52.351, 5.265]], utrecht: [[52.091, 5.122], [52.156, 5.387], [51.96, 5.57]],
  noordholland: [[52.373, 4.893], [52.953, 4.76], [53.055, 4.797], [52.292, 5.16]], zuidholland: [[52.078, 4.312], [51.924, 4.478], [51.813, 4.69], [52.118, 4.279]], zeeland: [[51.498, 3.611], [51.335, 3.828], [51.65, 3.92]], brabant: [[51.69, 5.304], [51.586, 4.776], [51.447, 4.929], [51.441, 5.478]], limburg: [[50.851, 5.691], [51.37, 6.172], [50.774, 6.018]]
};
assert.deepEqual(Object.keys(places).sort(), provinces.map(({id}) => id).sort());
assert.deepEqual(Object.keys(borders).sort(), provinces.map(({id}) => id).sort());
for (const [id, list] of Object.entries(places)) for (const [lat, lon] of list) assert.equal(provinceAt(lat, lon)?.id, id, lat + ', ' + lon);
// Just across the border, out at sea, and far away.
for (const [lat, lon] of [[51.219, 4.402], [50.776, 6.084], [51.836, 6.246], [51.788, 6.138], [51.23, 5.313], [52.434, 7.07], [52.5, 4], [48.857, 2.352], [40.7, -74], [0, 0]]) assert.equal(provinceAt(lat, lon), undefined, lat + ', ' + lon);
assert.equal(locate({latitude: 52.091, longitude: 5.122, accuracy: 4000}).province.id, 'utrecht');
assert.deepEqual(locate({latitude: 52.091, longitude: 5.122, accuracy: 30000}), {vague: true});
for (const {id, hello, item, color} of provinces) assert(hello && item.includes('<path') && /^#[0-9a-f]{6}$/.test(color) && spots[id], id);
for (const {id} of provinceStyles) {
  const file = new URL('../assets/skin-' + id + '.svg', import.meta.url);
  assert(existsSync(file) && readFileSync(file, 'utf8').includes('class="eyes"'), id + ' is niet getekend');
  assert(styles.some(style => style.id === id) && rarityOf(id).key === 'reis', id);
}
assert.deepEqual(earnedStyles(null), []);
assert.deepEqual(earnedStyles({visits: {brabant: '2026-12-23', mars: 'x'}}), ['delfje-brabant']);
const all = Object.fromEntries(provinces.map(({id}) => [id, '2026-12-23']));
assert.equal(earnedStyles(all && {visits: all}).at(-1), 'delfje-' + king.id);
assert.equal(earnedStyles({visits: all}).length, 13);
console.log('Provincies kloppen: ' + Object.values(places).flat().length + ' plaatsen, ' + provinceStyles.length + ' looks.');

// The button on the home screen: only in the holidays, by the Dutch calendar.
{
  const {isHoliday, holidays} = await import('../provinces.mjs'), at = text => isHoliday(Date.parse(text));
  if (!at('2026-12-26T12:00:00+01:00') || !at('2027-01-10T23:59:00+01:00') || at('2027-01-11T00:00:00+01:00') || at('2027-01-17T23:59:00+01:00') || !at('2027-01-18T00:00:00+01:00') || !at('2027-01-31T23:59:00+01:00') || at('2027-02-01T00:00:00+01:00') || at('2027-02-12T23:59:00+01:00') || !at('2027-02-13T00:00:00+01:00') || !at('2027-07-10T00:00:00+02:00') || at('2027-09-06T00:00:00+02:00')) throw Error('De vakanties kloppen niet.');
  if (holidays.flat().some((day, i, all) => i && day <= all[i - 1])) throw Error('De vakanties staan niet op volgorde.');
}
