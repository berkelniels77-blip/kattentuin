// Is everything that comes on screen in the English list (language.js)? Reads the pages, the passes and the texts in
// the code. It cannot see a sentence that is put together from pieces, so check new ones in the game itself too.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const box = {console};
box.globalThis = box;
vm.runInNewContext(read('language.js'), box);
const {find, t, words, current} = box.Language, missing = new Set();
assert.equal(current, 'en', 'Engels is de standaardtaal');
const check = (text, from) => {
  text = text.replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&amp;', '&').trim().replace(/\s+/g, ' ');
  if (/[a-z]{2}/i.test(text) && find(text) === null) missing.add(from + ': ' + text);
};

for (const page of ['index.html', 'boerderij/index.html', 'nightmare-test/index.html', 'spellen/blokken/index.html', 'spellen/bus/index.html', 'spellen/renner/index.html', 'spellen/nacht/index.html']) {
  const html = read(page).replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<!--[\s\S]*?-->/g, '').replace(/<(\w+)[^>]*translate="no"[\s\S]*?<\/div>/g, '');
  for (const [, , value] of html.matchAll(/ (aria-label|title|alt|placeholder)="([^"]+)"/g)) check(value, page);
  for (const [, value] of html.matchAll(/>([^<>]+)</g)) check(value, page);
}
for (const theme of JSON.parse(read('themes.json')).themes) {
  check(theme.name, 'themes.json');
  for (const item of [theme.skin && {label: theme.skin.name}, ...theme.passItems || [], ...theme.tiers, ...theme.quests].filter(Boolean)) check(item.label, 'themes.json');
}
const {dailyQuests, gameQuests} = await import('../battle-quests.mjs');
for (let day = 21; day < 28; day++) for (const quest of dailyQuests('2026-12-' + day)) check(quest.label, 'battle-quests.mjs');
for (const week of ['2026-12-14', '2026-12-21', '2026-12-28', '2027-01-04']) for (const quest of gameQuests(week)) check(quest.label, 'battle-quests.mjs');
for (const file of ['economy.mjs', 'pass-items.mjs', 'solver.mjs', 'worlds.mjs', 'rarity.mjs', 'boerderij/rules.mjs', 'nightmare-test/rules.mjs', 'spellen/renner/rules.mjs', 'capy.js', 'capy-items.mjs', 'capy-rooms.mjs', 'app.js', 'travel.mjs', 'extras.mjs', 'newyear.mjs', 'spellen/nacht/nacht.mjs']) {
  for (const [, value] of read(file).matchAll(/\b(?:label|one|description|name|help|explain|short|welcome): ?'((?:[^'\\]|\\.)+)'/g)) if (!/^(heg|waslijn|kar)$|^Kies $/.test(value)) check(value, file);
}
// Everything the cats say.
const {lines} = await import('../puzzle-show.mjs'), {chat} = await import('../home-show.mjs');
for (const [name, list] of [...Object.entries(lines), ...Object.entries(chat)]) for (const line of [list].flat()) check(line.replace('{n}', '3'), 'wat de katten zeggen: ' + name);
for (const [, value] of read('boerderij/rules.mjs').matchAll(/fail\('((?:[^'\\]|\\.)+)'\)/g)) check(value, 'boerderij/rules.mjs');
assert.deepEqual([...missing], [], 'Nog niet vertaald');
// An English text must never be translated a second time.
for (const text of Object.values(words)) if (!text.includes('$')) assert.equal(t(text), text, 'wordt twee keer vertaald: ' + text);
console.log('Engels compleet: ' + Object.keys(words).length + ' teksten.');
