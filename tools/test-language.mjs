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
for (const week of ['2026-12-14', '2026-12-21', '2026-12-28', '2027-01-04', '2027-01-11']) for (const quest of gameQuests(week)) for (const words of [quest.label, quest.name, quest.secret]) if (words) check(words, 'battle-quests.mjs');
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
for (const [, value] of read('samsung.mjs').matchAll(/<(?:h2|p|li|button)[^>]*>([^<>]+)</g)) if (value.trim()) check(value, 'samsung.mjs');
// "Jouw 2026": every sentence between quotes in its pages, and the names it makes.
const {auraOf, heights, players} = await import('../jaar.mjs');
for (const {name, text} of Object.values(players)) { check(name, 'jaar.mjs'); check(text, 'jaar.mjs'); }
for (const [, like] of heights) check('Als elk bord 10 centimeter dik is. Hoger dan ' + like + '!', 'jaar.mjs');
for (let hue = 0; hue < 360; hue += 5) { const [r, g, b] = [0, 120, 240].map(at => Math.round(150 + 60 * Math.cos((hue - at) * Math.PI / 180)).toString(16)); check(auraOf(['#' + r + g + b]).name, 'jaar.mjs'); }
for (const file of ['jaar-een.mjs', 'jaar-twee.mjs', 'jaar-drie.mjs', 'jaar-poster.mjs']) {
  const text = read(file), found = new Set();
  // What stands on a page: its title, what to do, what comes out of it, and everything on a button or a sign. Pieces that begin or end with a space are part of a sentence below.
  for (const [, part] of text.matchAll(/(?:title|text|act|big|small|label): ([^{}\n]*?)(?:, (?:\w+): |[{}]|\n)/g)) for (const [, value] of part.matchAll(/'((?:[^'\\]|\\.)*)'/g)) found.add(value);
  for (const [, value] of text.matchAll(/(?:kit\.t|kit\.say|kit\.act|[^.\w]t)\('((?:[^'\\]|\\.)+)'/g)) found.add(value);
  for (const [, value] of text.matchAll(/(?:button|el)\('[\w -]+', '((?:[^'\\]|\\.)+)'\)/g)) found.add(value);
  for (const [, value] of text.matchAll(/el\('\w+', '[\w -]*', '((?:[^'\\]|\\.)+)'\)/g)) found.add(value);
  for (const value of found) if (/[a-zé]{2}|^[A-Z]+!$/.test(value) && !/^ | $|^[.,]|^[a-z]+-[\w -]+$/.test(value) && !['BRAVO!', 'Kattentuin'].includes(value)) check(value, file);
}
for (const text of ['Dat was level 12, zonder één fout.', 'Dat was level 12.', 'Level 37 was je zwaarste puzzel.', 'Level 1.037 verslagen', '15 min en 2 fouten. En toch gehaald!', '0:45 min en 1 fout. En toch gehaald!', '3 min, en geen enkele fout. Knap!', 'uur en 26 minuten', 'uur en 1 minuut', 'uurtje', 'uurtje en 5 minuten', 'uurtje en 1 minuut',
  'En 737 puzzels haalde je helemaal zonder fout.', '4 van de 13 in de lucht. Tik nog eens voor een nieuwe foto.', 'Iedereen in de lucht. Perfect! Tik nog eens voor een nieuwe foto.', 'Allemaal keurig op de grond. Tik nog eens voor een nieuwe foto.', 'Samen haalden jullie level 12.', 'Nog 90 punten en je springt weer een eiland hoger.', 'Dat is net zo lang als 28 films achter elkaar.', 'Dat is net zo lang als 9 liedjes achter elkaar.', 'Rij 3, kolom 4', 'Fout 3', 'Kraslot 2', 'Maak de foto', 'Houd vast', '2027 wordt jouw jaar', 'Het feest begint nu pas.', 'uren gepuzzeld']) check(text, 'jaar');
// Everything the cats say.
const {lines} = await import('../puzzle-show.mjs'), {chat} = await import('../home-show.mjs');
for (const [name, list] of [...Object.entries(lines), ...Object.entries(chat)]) for (const line of [list].flat()) check(line.replace('{n}', '3'), 'wat de katten zeggen: ' + name);
const {storyCats} = await import('../verhaal/gifts.mjs');
for (const cat of Object.values(storyCats)) { check(cat.name, 'verhaalkat'); check('Kies ' + cat.name, 'verhaalkat'); check(cat.from, 'verhaalkat'); }
for (const [, value] of read('boerderij/rules.mjs').matchAll(/fail\('((?:[^'\\]|\\.)+)'\)/g)) check(value, 'boerderij/rules.mjs');
// Messages that are put together from pieces, the way the games do it: with a full stop, a list, a reason behind it.
{
const R=await import('../boerderij/rules.mjs');
const c=(t,w)=>check(t,'melding ('+w+')');
const lab=i=>(R.items?.[i]||R.crops[i]||{label:i}).label, low=s=>s.toLowerCase();
const items=Object.keys(R.items||R.crops), animals=Object.values(R.animals), shops=Object.values(R.workshops);
const reasons=['','Je schuur is vol. Verkoop iets of maak de schuur groter.'];
for(const n of [1,3]) for(const r of reasons){ const e=r?' '+r:'';
 for(const a of animals){ c(n+' gevoerd.'+e,'voeren'); c(n+'× '+low(lab(a.product))+' opgehaald.'+e,'hok'); c(n+'× '+low(lab(a.product))+' opgehaald, '+n+' gevoerd.'+e,'hok2'); }
 for(const i of items){ c('+'+n+' '+low(lab(i)),'plus'); c(n+'× '+low(lab(i))+' opgehaald.'+e,'werkplaats'); }
 for(const i of Object.keys(R.crops)){ c(n+'× '+low(lab(i))+' gezaaid.'+e,'zaai'); c(n+'× '+low(lab(i))+' gezaaid (zaad: 12 hoevemunten).'+e,'zaai2'); c((n===1?'1 akker':'3 akkers')+' geoogst: +'+n+' '+low(lab(i))+'.'+e,'oogst');}
 c('3 akkers geoogst, 2× opgehaald, 1 gevoerd: +3 '+low(lab(items[0]))+', +2 '+low(lab(items[1]))+'.'+e,'veeg'); c('2× opgehaald, '+n+' gevoerd: +2 '+low(lab(items[2]))+'.'+e,'veeg'); c('1 akker geoogst.'+e,'veeg');}
for(const a of animals){ c(a.one+' gevoerd.','dier'); c('Nieuwe '+low(a.one)+' voor 40 hoevemunten!','dier'); for(const t of ['0:45','12:05','2u 05m'])c(a.one+' is nog '+t+' bezig.','bezig'); c(a.label+' komt vrij op level 4.','vrij'); c(a.one+' is al gevoerd.','fout');c('Haal eerst het '+low(lab(a.product))+' op.','fout');}
for(const s of shops) c(s.label+' komt vrij op level 6.','vrij');
for(const i of Object.keys(R.crops)) c(lab(i)+' groeit nog 12:05.','groeit');
for(const t of ['Ophalen (2)','Nog niets klaar','Nog 12 XP tot level 4.','Je hoeve is op het hoogste level!','Elke bestelling geeft ook Battlepass-XP. Vandaag nog 3.','Level 3!',
 'Je beste van vandaag is 2.340.','Nog 1 doos bezorgen, dan smelt het ijs.','Nog 3 dozen bezorgen, dan smelt het ijs.','Alles bezorgd! +500','Vandaag: 2.340 punten','Haal 3.000 voor 2 Battlepass-levels.','Beste vandaag: 1.200','Doel: 3.000',
 'Level 6 gehaald, zonder één keer te botsen!','Level 6 gehaald. Je botste één keer.','Level 6 gehaald. Je botste 3 keer.','Level 6 opnieuw.',
 'Staat me goed! Vanaf level 3.','Hoi! Ik ben Nootje.','Nog 12 muntjes','Het is 10:05.','Het is 21:05. Bijna bedtijd!','Nog 5 nachtjes tot het nieuwe jaar!','Dubbel 3!','Je gooit 7.','Ruil 1 kaart','Ruil 3 kaarten','Gewonnen: 45 muntjes!','Laatste prijs: 45 muntjes','4 dagen op rij gespeeld','1 dag op rij gespeeld','Te vaak geprobeerd. Wacht 5 minuten.','Win je een katje of accessoire opnieuw, dan krijg je 30 muntjes.','Deze week: grotere prijzen, en elke 4 uur een gratis draai.','Haal 90 XP op','Vorige week: nog 3 klaar','Kerstnacht, nog 8 XP','+20 XP','Battlepass 12','tot level 13'])c(t,'los');
}
for (const {name} of Object.values((await import('../boerderij/winkels.mjs')).shopsOf)) check(name, 'winkels.mjs');
// The comics of the week.
const {weekStrips} = await import('../weekstrips.mjs');
for (const parts of Object.values(weekStrips)) for (const {say = [], caption, shout, cover, title} of Object.values(parts).flat(2)) for (const text of [...say.map(line => line.text), caption, shout, cover, title].filter(Boolean)) check(text, 'weekstrip');
// The murder mystery week: the files, the clues, and what the screens around them say.
const murder = await import('../moord.mjs');
for (const cat of murder.suspects) for (const text of [cat.name, cat.short, cat.why, cat.tells, cat.answer, ...murder.lines.map(([key]) => cat[key]), 'Beschuldig ' + cat.name, cat.name + ' was het niet', cat.name + ', valt af']) check(text, 'moord.mjs');
for (const fact of Object.values(murder.facts)) for (const text of [fact.name, fact.text, fact.so, fact.not]) check(text, 'moord.mjs');
for (const text of [...murder.lines.map(([, label]) => label), ...murder.grumbles, murder.baron.name, murder.baron.from, 'Kies ' + murder.baron.name]) check(text, 'moord.mjs');
for (const text of ['Zoek aanwijzing 3', 'In je volgende puzzel ligt aanwijzing 3 onder een kat.', 'Iedereen zit in de salon. Maar je mist nog 1 aanwijzing.', 'Iedereen zit in de salon. Maar je mist nog 3 aanwijzingen.', 'Nog 8 levens', 'Aanwijzing 2 gevonden!', 'Prikbord, 2 van 5 aanwijzingen', '2 van 5 aanwijzingen', 'Verdachte 4']) check(text, 'zaak.mjs');
// Every text between quotes that starts with a capital and has a small letter in it.
for (const file of ['zaak.mjs', 'ontknoping.mjs']) for (const [, value] of read(file).matchAll(/'((?:[A-ZÉ][^'\\\n]*[a-z][^'\\\n]*))'/g)) if (!/ $|^(Escape|Enter)$/.test(value) && !/^M[\d-]/.test(value)) check(value, file);
for (const [, list] of read('capy-house.mjs').matchAll(/say\((?:oneOf\()?\[([^\]]+)\]/g)) for (const [, value] of list.matchAll(/'([^']+)'/g)) check(value, 'capy-house.mjs');
for (const [, list] of read('home-show.mjs').matchAll(/pick\(\[('[^\]]+)\]\)/g)) for (const [, value] of list.matchAll(/'([A-Z][^']+)'/g)) check(value, 'home-show.mjs');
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
