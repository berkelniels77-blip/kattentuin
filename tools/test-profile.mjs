// The stage and the cabinet of a profile: every family of cats has its own set, every trophy has a sign that fits on a
// cup, the names fit on their plate, and the cup itself is a good model.
import assert from 'node:assert/strict';
import {existsSync, readFileSync} from 'node:fs';
import {families, styleFile} from '../locker.mjs';
import {sets} from '../stage-decor.mjs';
import {aim, doneText, metal, signs, tiers, trophies, tierFor} from '../trophies.mjs';
import {cupModel} from '../trophy3d.mjs';

const color = /^#[0-9a-f]{6}$/;
for (const {id, name} of families) assert.ok(sets[id], `De familie "${name}" heeft nog geen decor: geef ${id} een regel in stage-decor.mjs.`);
for (const [id, set] of Object.entries(sets)) {
  for (const key of ['top', 'low', 'cloth', 'room']) assert.match(set[key], color, id + ': ' + key);
  assert.equal(set.air.length, 4, id + ': wat er rondvliegt');
  const art = set.art();
  assert.ok(!/NaN|undefined/.test(art), id + ': fout in de tekening');
  assert.equal((art.match(/<g/g) || []).length, (art.match(/<\/g>/g) || []).length, id + ': een groep is niet dicht');
}
for (const trophy of trophies) {
  assert.match(signs[trophy.id] || '', /^<path [^>]*d="M[^"]+"/, trophy.name + ' heeft geen teken');
  // Only the first path is pressed into the cup.
  assert.equal(signs[trophy.id].split('<path').length, 2, trophy.name + ': het teken moet één vorm zijn');
  if (!trophy.special) { assert.deepEqual([...trophy.steps].sort((a, b) => a - b), trophy.steps); assert.equal(trophy.steps.length, 3); for (const tier of [1, 2, 3]) assert.ok(!doneText(trophy, tier).includes('{')); assert.equal(aim(trophy, 3, {}), null); }
  assert.equal(tierFor(trophy, {}), 0, trophy.name + ' krijg je zonder iets te doen');
}
assert.equal(tiers.length, 4);
for (const list of Object.values(metal)) for (const one of list) assert.match(one, color);
for (const family of families) for (const cat of family.cats) { const file = new URL('../' + (/^(aurora|saffier|gelukskat)$/.test(cat) ? 'skin-' + cat + '.svg' : styleFile(cat).slice(2)), import.meta.url); assert.ok(existsSync(file), 'geen tekening voor ' + cat); assert.match(readFileSync(file, 'utf8'), /viewBox="0 0 (80 80|96 96)"/, cat + ' past niet op het kussen'); }

const {data, index, walls} = cupModel(), points = data.length / 8;
assert.ok(points < 65536 && index.length % 3 === 0 && Math.max(...index) < points, 'het model klopt niet');
assert.ok(data.every(Number.isFinite), 'een punt van de beker is geen getal');
for (let i = 0; i < points; i++) { const n = Math.hypot(data[i * 8 + 3], data[i * 8 + 4], data[i * 8 + 5]); assert.ok(Math.abs(n - 1) < .001, 'scheve richting bij punt ' + i); }
assert.ok(walls.every((wall, i) => !i || wall >= walls[i - 1]), 'de kelk wordt naar boven toe wijder');
console.log(`Profielen kloppen: ${Object.keys(sets).length - 1} decors, ${trophies.length} trofeeën, een beker van ${index.length / 3} driehoekjes.`);
