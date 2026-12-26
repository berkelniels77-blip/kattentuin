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

const pageTexts = page => {
  const html = read(page).replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<!--[\s\S]*?-->/g, '').replace(/<(\w+)[^>]*translate="no"[\s\S]*?<\/div>/g, '');
  for (const [, , value] of html.matchAll(/ (aria-label|title|alt|placeholder)="([^"]+)"/g)) check(value, page);
  for (const [, value] of html.matchAll(/>([^<>]+)</g)) check(value, page);
};
for (const page of ['index.html', 'boerderij/index.html', 'nightmare-test/index.html', 'spellen/blokken/index.html', 'spellen/bus/index.html', 'spellen/renner/index.html', 'spellen/post/index.html']) pageTexts(page);
for (const theme of JSON.parse(read('themes.json')).themes) {
  check(theme.name, 'themes.json');
  for (const item of [theme.skin && {label: theme.skin.name}, ...theme.passItems || [], ...theme.tiers, ...theme.quests].filter(Boolean)) check(item.label, 'themes.json');
}
const {dailyQuests, gameQuests} = await import('../battle-quests.mjs');
for (let day = 21; day < 28; day++) for (const quest of dailyQuests('2026-12-' + day)) check(quest.label, 'battle-quests.mjs');
for (const week of ['2026-12-14', '2026-12-21', '2026-12-28', '2027-01-04']) for (const quest of gameQuests(week)) check(quest.label, 'battle-quests.mjs');
for (const file of ['economy.mjs', 'locker.mjs', 'provinces.mjs', 'pass-items.mjs', 'rarity.mjs', 'boerderij/rules.mjs', 'nightmare-test/rules.mjs', 'spellen/renner/rules.mjs', 'capy.js', 'capy-items.mjs', 'capy-rooms.mjs', 'app.js', 'travel.mjs', 'extras.mjs', 'newyear.mjs', 'spellen/post/post.mjs']) {
  for (const [, value] of read(file).matchAll(/\b(?:label|one|description|name|help|explain|short|welcome): ?'((?:[^'\\]|\\.)+)'/g)) if (!/^(heg|waslijn|kar)$|^Kies $/.test(value)) check(value, file);
}
for (const step of Object.values((await import('../provinces.mjs')).help).flat()) check(step, 'provinces.mjs');
// The levels: the special rules, the worlds, the drawings, and what a screen reader says about a square.
for (const rule of Object.values((await import('../verhaal/uitleg.mjs')).rules)) for (const text of Object.values(rule)) check(text, 'verhaal/uitleg.mjs');
for (const {name} of (await import('../worlds.mjs')).worlds) check(name, 'worlds.mjs');
const {told, prepare} = await import('../level-ui.mjs');
for (const level of JSON.parse(read('puzzels.json')).puzzles) {
  if (level.name) check(level.name, 'puzzels.json');
  const ready = prepare(level);
  for (const i of ready.fixed) if (level.regions[i] !== '.') check('Rij 1, kolom 2, gebied 3, ' + told(ready, i), 'level-ui.mjs');
}
for (const text of ['600 nieuwe levels', 'Iedereen begint weer bij level 1. Je punten, muntjes en katten houd je.', 'Speciale regels', '1 puzzel', '12 puzzels', '601 puzzels, 40 muntjes', 'Rij 1, kolom 2, mist, leeg', 'Rij 1, kolom 2, geen kleur, kruisje']) check(text, 'app.js');
// Everything the cats say.
const {lines} = await import('../puzzle-show.mjs'), {chat} = await import('../home-show.mjs');
for (const [name, list] of [...Object.entries(lines), ...Object.entries(chat)]) for (const line of [list].flat()) check(line.replace('{n}', '3'), 'wat de katten zeggen: ' + name);
const {storyCats} = await import('../verhaal/gifts.mjs');
for (const cat of Object.values(storyCats)) { check(cat.name, 'verhaalkat'); check('Kies ' + cat.name, 'verhaalkat'); check(cat.from, 'verhaalkat'); }
for (const [, value] of read('boerderij/rules.mjs').matchAll(/fail\('((?:[^'\\]|\\.)+)'\)/g)) check(value, 'boerderij/rules.mjs');
// The comics of the week.
const {weekStrips} = await import('../weekstrips.mjs');
for (const parts of Object.values(weekStrips)) for (const {say = [], caption, shout, cover, title} of Object.values(parts).flat(2)) for (const text of [...say.map(line => line.text), caption, shout, cover, title].filter(Boolean)) check(text, 'weekstrip');
// The whole story, and every button in it. That page has a list of its own next to the big one (verhaal/taal.js).
const big = Object.keys(words).length, extra = [];
box.Language.add = (add => more => { extra.push(...Object.keys(more)); add(more); })(box.Language.add);
vm.runInNewContext(read('verhaal/taal.js'), box);
const story = await import('../verhaal/story.mjs'), {puzzels3} = await import('../verhaal/puzzels3.mjs'), used = new Set();
pageTexts('verhaal/index.html');
const texts = value => typeof value === 'string' ? [value] : typeof value === 'function' ? value.all || [] : value && typeof value === 'object' ? Object.values(value).flatMap(texts) : [];
const tell = (list, from) => { for (const text of list.filter(Boolean)) { used.add(text); check(text, from); } };
for (const name of Object.keys(story.strips)) for (const {say = [], caption, shout} of story.pagesOf(name).flat()) tell([...say.flatMap(line => texts(line.text)), ...texts(caption), ...texts(shout)], 'strip ' + name);
for (const {ask, options} of Object.values(story.choices)) tell([ask, ...options.flatMap(option => [option.label, option.help, ...texts(option.says?.text)])], 'keuze');
tell([...texts(story.talk), story.dropped, ...texts(story.rules), ...story.crowd.flatMap(({line}) => texts(line))], 'verhaal');
for (const {name} of Object.values(story.CAST)) tell([name], 'wie');
for (const chapter of story.chapters) {
  tell([chapter.name, ...(chapter.areas || []).map(({name}) => name)], 'hoofdstuk');
  for (const node of chapter.nodes) if (node.boss) {
    tell([node.name, node.go, ...node.rounds.flatMap(({line, tells = []}) => [line, ...tells])], 'baas');
    for (const text of [node.go || 'Versla ' + node.name, ...['', ', opgelost', ', nog op slot'].map(end => (node.final ? 'Eindbaas: ' : 'Tussenbaas: ') + node.name + end)]) check(text, 'baas');
  }
}
tell(['Maanlicht!', 'Met welke kat speel je?', 'Halt!', 'Betrapt!'], 'verhaal.mjs');
for (const text of ['Speel puzzel 3', 'Puzzel 3, opgelost', 'Puzzel 3, nog op slot', 'Naar hoofdstuk 2', 'Hoofdstuk 1', 'Hoofdstuk 4, nog op slot', 'Rij 1, kolom 2, kleur 3, pootafdruk', 'Rij 1, kolom 2, kleur 3, rood kruisje', 'Rij 1, kolom 2, kleur 3, wegwijzer naar rechtsboven', 'Rij 1, kolom 2, wegwijzer naar links', 'Rij 1, kolom 2, kleur 3, muis 2', 'Rij 1, kolom 2, kleur 3, schroeiplek', 'Rij 1, kolom 2, mist', 'Rij 1, kolom 2, geen kleur', 'Rij 1, kolom 2, kat',
  'Strip, bladzijde 1 van 2', 'Voor puzzel 1 tot en met 5.', 'Tip van Luna', 'Nog 5 katten tot je wint', 'Lees het slot nog een keer', 'Verslagen!', 'Vonk!', 'Spreuk!', 'Halt!', 'Een vallende ster!']) check(text, 'verhaal.mjs');
assert(Object.keys(puzzels3).length > 100);
assert.deepEqual([...missing], [], 'Nog niet vertaald');
// Nothing in that list that nobody says, and nothing twice.
const patterns = /\{[ntx]\}|^(mist|geen kleur|schroeiplek|(rechts|links)?(boven|onder)|rechts|links)$/;
assert.deepEqual(extra.filter(text => !patterns.test(text) && !used.has(text)), [], 'staat in taal.js, maar niemand zegt het');
assert.equal(Object.keys(words).length, big + extra.length, 'een tekst uit taal.js staat ook in language.js');
// An English text must never be translated a second time.
for (const text of Object.values(words)) if (!text.includes('$')) assert.equal(t(text), text, 'wordt twee keer vertaald: ' + text);
console.log('Engels compleet: ' + Object.keys(words).length + ' teksten.');
