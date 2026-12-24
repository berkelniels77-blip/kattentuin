// Chapter 4 of the story: a city where the light never goes off and nobody sleeps, and a purple cat who has been there
// before. What the words mean is in story.mjs.
import {by} from './kies.mjs';

export const cast = {
  nachtwaker: {name: 'Nachtwaker', fur: '#8f97a8', voice: 52}, espresso: {name: 'Espresso', fur: '#8a5a3c', voice: 78}, stempel: {name: 'Burgemeester Stempel', fur: '#e8d9c0', voice: 50},
  warreluitvinder: {name: 'Warrel', fur: '#a88be0', voice: 55}
};

export const strips = {
  stadspoort: [[
    {cover: 'Hoofdstuk 4', title: 'De stad onder de maan', decor: 'kaart4', sky: '#d77a63', cast: [{who: 'nachtwaker', x: 13}, {who: 'maat', x: 35}, {who: 'ik', x: 61, big: true}, {who: 'warrelsjaal', x: 87}]}
  ], [
    {decor: 'stadspoort', cast: [{who: 'ik', x: 26}, {who: 'maat', x: 76}], caption: 'De stad. Drie uur ’s nachts. Klaarlichte dag.'},
    {decor: 'stadspoort', half: true, cast: [{who: 'nachtwaker', x: 50}], say: [{who: 'nachtwaker', text: 'Goedenavond. Of goedemorgen. Zoek maar uit.'}]},
    {decor: 'stadspoort', half: true, cast: [{who: 'ik', x: 50}], say: [{who: 'ik', text: 'Wie ben jij?'}]},
    {decor: 'stadspoort', cast: [{who: 'nachtwaker', x: 28}, {who: 'ik', x: 78}], say: [{who: 'nachtwaker', text: 'De nachtwaker.'}, {who: 'ik', text: 'Maar het wordt hier nooit nacht.'}]}
  ], [
    {decor: 'stadspoort', half: true, cast: [{who: 'nachtwaker', x: 50, feel: 'dozy'}], say: [{who: 'nachtwaker', text: 'Klopt. Ik heb al zeven jaar vrij. Ik ben kapot.'}]},
    {decor: 'steeg', half: true, cast: [{who: 'kaneel', x: 50}], say: [{who: 'kaneel', text: 'Is het nou dinsdag?'}]},
    {decor: 'stadspoort', cast: [{who: 'nachtwaker', x: 26}, {who: 'warrelsjaal', x: 76}], say: [{who: 'nachtwaker', text: 'Ken ik jou niet? Van vroeger?'}, {who: 'warrelsjaal', text: 'Nee.'}]}
  ]],
  slaaptips: [[
    {decor: 'steeg', cast: [{who: 'mint', x: 28}, {who: 'ik', x: 78}], caption: 'Iedereen had een tip.', say: [{who: 'mint', text: 'Warme melk. Ik zit op veertien liter.'}]},
    {decor: 'steeg', half: true, cast: [{who: 'kaneel', x: 50}], say: [{who: 'kaneel', text: 'Een saai boek. Ik heb ze nu allemaal uit.'}]},
    {decor: 'steeg', half: true, cast: [{who: 'pixel', x: 50, feel: 'dozy'}], say: [{who: 'pixel', text: 'Muizen tellen. Maar die tellen terug.'}]},
    {decor: 'stadspoort', cast: [{who: 'nachtwaker', x: 28}, {who: 'maat', x: 78}], say: [{who: 'nachtwaker', text: 'Of koffie. Om het vol te houden.'}, {who: 'maat', text: 'Is dat niet precies het probleem?'}]}
  ]],
  draden: [[
    {decor: 'koffiestraat', cast: [{who: 'ik', x: 24}, {who: 'warrelsjaal', x: 76}], caption: 'De Bonenbuurt. Zevenendertig koffietenten. Nul bedden.', say: [{who: 'ik', text: 'Waar gaan al die draden heen?'}]},
    {decor: 'torenver', half: true, cast: [{who: 'warrelsjaal', x: 50}], say: [{who: 'warrelsjaal', text: 'Omhoog. Naar de Klokkentoren.'}]},
    {decor: 'koffiestraat', half: true, cast: [{who: 'maat', x: 50}], say: [{who: 'maat', text: 'Jij weet veel van een stad waar je nooit was.'}]},
    {decor: 'koffiestraat', cast: [{who: 'warrelsjaal', x: 50}], say: [{who: 'warrelsjaal', text: 'Ik lees veel.'}]}
  ]],
  foto: [[
    {decor: 'cafe', cast: [{who: 'ik', x: 24}, {who: 'maat', x: 78}], caption: 'In het oudste koffiehuis hing een foto.'},
    {decor: 'foto', half: true, caption: '‘De uitvinders van het licht.’'},
    {decor: 'cafe', half: true, cast: [{who: 'ik', x: 50, feel: 'small'}], say: [{who: 'ik', text: 'De linker is paars.'}]},
    {decor: 'cafe', cast: [{who: 'maat', x: 26}, {who: 'warrelsjaal', x: 78}], say: [{who: 'maat', text: 'Ga je het hem vragen?'}, {who: 'warrelsjaal', text: 'Wat? Niks. Hoezo? Koffie?'}]}
  ]],
  espresso: [[
    {decor: 'cafe', half: true, cast: [{who: 'ik', x: 50}], say: [{who: 'ik', text: by('foto', {vraag: 'Warrel, ben jij dat op die foto?', wacht: 'Mooie foto hangt hier.', mee: 'Hij past precies in mijn tas.'})}]},
    {decor: 'cafe', half: true, cast: [{who: 'warrelsjaal', x: 50}], say: [{who: 'warrelsjaal', text: by('foto', {vraag: 'Oude foto. Slecht licht.', wacht: '…Hm.', mee: 'Welke foto? Ik zag geen foto.'})}]},
    {decor: 'bar', cast: [{who: 'espresso', x: 50, big: true}], shout: 'VOLGENDE!'},
    {decor: 'bar', half: true, cast: [{who: 'espresso', x: 50}], say: [{who: 'espresso', text: 'Hoi-wat-wil-je-drinken-snel-ik-heb-haast!'}]},
    {decor: 'cafe', half: true, cast: [{who: 'ik', x: 50}], say: [{who: 'ik', text: 'Heb jij ooit geslapen?'}]}
  ], [
    {decor: 'bar', cast: [{who: 'espresso', x: 30}, {who: 'ik', x: 80}], say: [{who: 'espresso', text: 'Eén keer. In 2019. Niks voor mij.'}, {who: 'ik', text: 'Wij willen het licht uitdoen.'}]},
    {decor: 'bar', cast: [{who: 'espresso', x: 50, big: true}], say: [{who: 'espresso', text: 'UIT? Wie aan mijn stekker komt, krijgt een drankje. Over zijn hoofd!'}]}
  ]],
  omgevallen: [[
    {decor: 'bar', cast: [{who: 'espresso', x: 50, feel: 'sleeps'}], caption: 'Na kop veertig viel hij om.', say: [{who: 'espresso', text: 'Ik… zie… de… bodem…'}]},
    {decor: 'cafe', half: true, cast: [{who: 'nachtwaker', x: 50}], say: [{who: 'nachtwaker', text: 'Slaapt met zijn ogen open. Vakman.'}]},
    {decor: 'koffiestraat', half: true, cast: [{who: 'ik', x: 50}], say: [{who: 'ik', text: 'Van wie is die lamp in de toren?'}]},
    {decor: 'koffiestraat', cast: [{who: 'nachtwaker', x: 26}, {who: 'warrelsjaal', x: 78}], say: [{who: 'nachtwaker', text: 'De burgemeester heeft de sleutel.'}, {who: 'warrelsjaal', text: 'Die geeft hem nooit. Jammer. Naar huis dan maar?'}]}
  ]],
  stadhuis: [[
    {decor: 'stadhuis', cast: [{who: 'ik', x: 26}, {who: 'schildwacht', x: 76, feel: 'glad'}], caption: 'Het stadhuis. Loket 4. Nummertje 8312.', say: [{who: 'schildwacht', text: 'Regels! Formulieren! Het is hier PRACHTIG!'}]},
    {decor: 'stadhuis', half: true, cast: [{who: 'ik', x: 50}], say: [{who: 'ik', text: 'Wat doe jij hier?'}]},
    {decor: 'stadhuis', half: true, cast: [{who: 'schildwacht', x: 50}], say: [{who: 'schildwacht', text: 'Vakantie.'}]},
    {decor: 'stadhuis', cast: [{who: 'nachtwaker', x: 26}, {who: 'warrelsjaal', x: 78}], say: [{who: 'nachtwaker', text: 'Pas op met de muizen hier. Eén ervan liegt altijd.'}, {who: 'warrelsjaal', text: 'In een stadhuis? Eén valt nog mee.'}]}
  ]],
  archief: [[
    {decor: 'archief', cast: [{who: 'ik', x: 24}, {who: 'maat', x: 78}], caption: 'In het archief lag een bouwtekening. Van de Grote Lamp.'},
    {decor: 'tekening', half: true, caption: '‘Ontwerp: S. en W.’'},
    {decor: 'archief', half: true, cast: [{who: 'maat', x: 50}], say: [{who: 'maat', text: 'W.'}]},
    {decor: 'archief', cast: [{who: 'warrelsjaal', x: 50}], say: [{who: 'warrelsjaal', text: 'Dat kan van alles zijn. Willem. Wouter. Wasbeer.'}]}
  ]],
  stempel: [[
    {decor: 'raadzaal', cast: [{who: 'stempel', x: 50, big: true}], say: [{who: 'stempel', text: 'U heeft geen afspraak.'}]},
    {decor: 'raadzaal', half: true, cast: [{who: 'ik', x: 50}], say: [{who: 'ik', text: 'Het licht moet uit.'}]},
    {decor: 'raadzaal', half: true, cast: [{who: 'stempel', x: 50}], say: [{who: 'stempel', text: 'Daar is een formulier voor.'}]},
    {decor: 'raadzaal', cast: [{who: 'stempel', x: 28}, {who: 'maat', x: 80}], say: [{who: 'stempel', text: 'En om dat formulier te krijgen, is er ook een formulier.'}, {who: 'maat', text: by('maat', {luna: 'Ik krijg het hier benauwd.', doemsnor: 'Dit is de wreedste heerser die ik ken.'})}]}
  ]],
  sleutel: [[
    {decor: 'raadzaal', cast: [{who: 'stempel', x: 50, feel: 'sleeps'}], say: [{who: 'stempel', text: 'Goedgekeurd. Goedgekeurd. Alles… goedgekeurd…'}]},
    {decor: 'raadzaal', half: true, cast: [{who: 'ik', x: 50}], say: [{who: 'ik', text: 'Waarom liet u het licht aan?'}]},
    {decor: 'raadzaal', half: true, cast: [{who: 'stempel', x: 50}], say: [{who: 'stempel', text: 'Als het donker wordt, gaat iedereen naar huis.'}]},
    {decor: 'raadzaal', cast: [{who: 'stempel', x: 28}, {who: 'ik', x: 78}], say: [{who: 'stempel', text: 'En dan is het zo stil hier. Neem de sleutel maar.'}]}
  ], [
    {decor: 'stadhuis', half: true, cast: [{who: 'maat', x: 50}], say: [{who: 'maat', text: 'Waar is Warrel?'}]},
    {decor: 'trapsjaal', half: true, caption: 'Op de trap lag alleen zijn sjaal.'}
  ]],
  toren: [[
    {decor: 'torentrap', cast: [{who: 'ik', x: 26}, {who: 'maat', x: 76}], caption: 'Vierhonderd treden. Achter elk raam brandt licht.'},
    {decor: 'torentrap', half: true, cast: [{who: 'ik', x: 50}], say: [{who: 'ik', text: 'Hij is naar boven.'}]},
    {decor: 'torentrap', half: true, cast: [{who: 'maat', x: 50}], say: [{who: 'maat', text: 'Of weg.'}]},
    {decor: 'torentrap', cast: [{who: 'nachtwaker', x: 28}, {who: 'ik', x: 78}], say: [{who: 'nachtwaker', text: 'Bij elke kat gaan er lampen uit. Dat voelt… hoe heet dat… fijn.'}]}
  ]],
  briefjes: [[
    {decor: 'briefje', half: true, caption: '‘Ga terug.’'},
    {decor: 'briefje', half: true, caption: '‘Ik meen het. Ga terug.’'},
    {decor: 'losseTree', cast: [{who: 'ik', x: 78}], caption: '‘Pas op, deze tree zit los.’'},
    {decor: 'torentrap', cast: [{who: 'maat', x: 26}, {who: 'ik', x: 76}], say: [{who: 'maat', text: 'Hij is wel héél slecht in niet helpen.'}, {who: 'ik', text: 'Geef me die pen eens.'}]}
  ]],
  boven: [[
    {decor: 'werkplaats', caption: 'Bovenin de toren brandde de Grote Lamp.', cast: [{who: 'ik', x: 14}, {who: 'maat', x: 88}]},
    {decor: 'werkplaats2', half: true, cast: [{who: 'warreluitvinder', x: 50}], say: [{who: 'warreluitvinder', text: by('briefje', {nee: '‘Nee.’ Was dat nou een antwoord?', sjaal: 'Heb je… heb je mijn sjaal bij je?', tekening: 'Is dit een vis? Of ben ik dat?'})}]},
    {decor: 'werkplaats2', half: true, cast: [{who: 'ik', x: 50}], say: [{who: 'ik', text: 'Jij hebt hem gebouwd.'}]},
    {decor: 'werkplaats', cast: [{who: 'warreluitvinder', x: 26}, {who: 'ik', x: 80}], say: [{who: 'warreluitvinder', text: 'Als die lamp uitgaat, zie je wat ik heb gedaan.'}, {who: 'ik', text: 'Ga opzij, Warrel.'}]}
  ], [
    {decor: 'werkplaats2', cast: [{who: 'warreluitvinder', x: 50, big: true}], say: [{who: 'warreluitvinder', text: 'Nee. Deze keer help ik je écht niet.'}]}
  ]],
  spijt: [[
    {decor: 'werkplaats', cast: [{who: 'warreluitvinder', x: 26, feel: 'small'}, {who: 'ik', x: 80}], say: [{who: 'warreluitvinder', text: 'Sindsdien help ik niemand meer.'}, {who: 'ik', text: 'Je hebt mij de hele weg geholpen.'}]},
    {decor: 'werkplaats2', half: true, cast: [{who: 'warreluitvinder', x: 50}], say: [{who: 'warreluitvinder', text: 'Per ongeluk.'}]},
    {decor: 'werkplaats2', half: true, cast: [{who: 'ik', x: 50}], say: [{who: 'ik', text: 'Honderd keer?'}]}
  ]],
  hendel: [[
    {decor: 'hendel', cast: [{who: 'warreluitvinder', x: 24}, {who: 'ik', x: 78}], caption: 'Samen trokken ze aan de hendel.', shout: 'KLIK.'},
    {decor: 'stadnacht', caption: 'Raam voor raam werd het donker.'},
    {decor: 'steegnacht', half: true, cast: [{who: 'nachtwaker', x: 50, feel: 'glad'}], say: [{who: 'nachtwaker', text: 'Nacht! Het is NACHT! Ik moet aan het werk!'}]},
    {decor: 'steegnacht', half: true, cast: [{who: 'nachtwaker', x: 50, feel: 'sleeps'}], caption: 'Hij sliep voor hij bij de deur was.'}
  ], [
    {decor: 'steegnacht', cast: [{who: 'kaneel', x: 18, feel: 'sleeps'}, {who: 'espresso', x: 40, feel: 'sleeps'}, {who: 'stempel', x: 62, feel: 'sleeps'}, {who: 'mint', x: 84, feel: 'sleeps'}], caption: 'En de hele stad met hem.'},
    {decor: 'steegnacht', cast: [{who: 'warreluitvinder', x: 30}, {who: 'ik', x: 80}], say: [{who: 'warreluitvinder', text: 'Eén klein lampje. Voor wie nog naar huis moet.'}]}
  ]],
  geensterren: [[
    {decor: 'leeglucht', cast: [{who: 'ik', x: 20}, {who: 'maat', x: 50}, {who: 'warreluitvinder', x: 80}], caption: 'Eindelijk was het donker genoeg om de sterren te zien.'},
    {decor: 'leeglucht', half: true, cast: [{who: 'ik', x: 50}], say: [{who: 'ik', text: 'Welke sterren?'}]},
    {decor: 'leeglucht', half: true, cast: [{who: 'warreluitvinder', x: 50, feel: 'small'}], say: [{who: 'warreluitvinder', text: 'Dat is het. Dát wilde ik niet laten zien.'}]},
    {decor: 'leegvol', caption: 'Er hing er niet één meer.', low: true}
  ]]
};

export const choices = {
  slaaptips: {key: 'slaap', ask: 'Wat geef jij de nachtwaker?', options: [
    {id: 'slaapmuts', label: 'Slaapmuts', cat: 'nachtwaker', says: {who: 'nachtwaker', text: 'Past over mijn pet. Nu ben ik dubbel moe.'}},
    {id: 'knuffel', label: 'Knuffelmuis', cat: 'nachtwaker', says: {who: 'nachtwaker', text: 'Hij kijkt me aan. Hij slaapt ook niet.'}},
    {id: 'kussen', label: 'Nekkussen', cat: 'nachtwaker', says: {who: 'nachtwaker', text: 'Zacht. Zeven jaar te laat, maar zacht.'}}]},
  foto: {key: 'foto', ask: 'Vraag je Warrel naar de foto?', options: [
    {id: 'vraag', label: 'Gewoon vragen', help: 'Vrienden hebben geen geheimen.', cat: 'warrelsjaal'}, {id: 'wacht', label: 'Nog even wachten', help: 'Vrienden hebben geduld.', cat: 'ik'},
    {id: 'mee', label: 'De foto meenemen', help: 'Even lenen. Voor later.', decor: 'foto'}]},
  espresso: {key: 'drankje', ask: 'Wat bestel je?', options: [
    {id: 'koffie', label: 'Koffie', says: {who: 'espresso', text: 'Klassieker-goede-keus-komt-eraan!'}},
    {id: 'milkshake', label: 'Milkshake', says: {who: 'espresso', text: 'Roze-plakkerig-prachtig!'}},
    {id: 'munt', label: 'Muntthee', says: {who: 'espresso', text: 'Gezond!-Maakt-ook-vlekken!'}}]},
  stadhuis: {key: 'vermomming', ask: 'Je mag alleen naar binnen als je er belangrijk uitziet.', options: [
    {id: 'snor', label: 'Nepsnor', cat: 'ik', says: {who: 'schildwacht', text: 'Welkom terug, meneer de directeur.'}},
    {id: 'zonnebril', label: 'Zonnebril', cat: 'ik', says: {who: 'schildwacht', text: 'U bent vast heel geheim. Loop maar door.'}},
    {id: 'bolhoed', label: 'Bolhoed', cat: 'ik', says: {who: 'schildwacht', text: 'Hoe netter de hoed, hoe minder vragen. Regel 12.'}}]},
  briefjes: {key: 'briefje', ask: 'Wat schrijf je terug?', options: [
    {id: 'nee', label: '‘Nee.’', help: 'Kort. Daar houdt hij van.', decor: 'briefje'}, {id: 'sjaal', label: '‘Je bent je sjaal vergeten.’', help: 'Het is koud boven.', decor: 'trapsjaal'},
    {id: 'tekening', label: 'Een tekening van een vis', help: 'Daar wordt iedereen blij van.'}]},
  spijt: {key: 'warrelgroet', ask: 'Wat krijgt Warrel van je?', options: [
    {id: 'knuffel', label: 'Een knuffel', says: {who: 'warreluitvinder', text: 'Oké. Zo is het wel genoeg. …Nog heel even.'}},
    {id: 'pootje', label: 'Een boks', says: {who: 'warreluitvinder', text: 'Au. Stevige poot heb jij.'}},
    {id: 'knikje', label: 'Een knikje', says: {who: 'warreluitvinder', text: 'Dat was precies genoeg.'}}]},
  hendel: {key: 'lampje', ask: 'Welk lampje hangen jullie op?', options: [
    {id: 'maan', label: 'Maantje', says: {who: 'warreluitvinder', text: 'Voor als de echte een avondje vrij heeft.'}},
    {id: 'ster', label: 'Sterretje', says: {who: 'warreluitvinder', text: 'Een ster. Ja. Daar hangen er… genoeg van. Toch?'}},
    {id: 'vis', label: 'Visje', says: {who: 'warreluitvinder', text: 'Een vis. Logisch. Niemand verdwaalt met een vis.'}}]}
};

export const talk = {
  nachtwaker: {start: ['Ik kijk mee. Wakker ben ik toch.', 'Zeven jaar. Geen dutje.', 'Begin maar. Of was je al klaar?'], hit: ['Die slaapt. Bofkont.', 'Mooi zacht neergelegd.', 'Lamp uit. Hè, heerlijk.', 'Netjes. Gaap. Netjes.'], miss: ['Nu is iedereen wakker. O. Dat was al zo.', 'Sssst!'], think: ['Ik doe alleen even mijn ogen… nee. Lukt niet.', 'Soms knipper ik langzaam. Dat telt als vakantie.', 'Tel jij ook muizen?'], last: 'Nog één visje. Daar lig ik wakker van.', won: 'Mooi. Mag ik nu naar bed?'},
  espresso: {start: ['Sneller-sneller-sneller!'], hit: ['Oeps-gemorst-nog-eentje!', 'Met-melk-of-zonder?', 'Mijn-hart-doet-raar!', 'VOLGENDE!'], miss: ['Fout-maar-lekker-snel!', 'Dat-had-ik-sneller-fout!'], think: ['Waar-wacht-je-op-waar-wacht-je-op?', 'Ik-hoor-kleuren!'], last: 'Nog-één-visje-en-we-gaan-sluiten!', won: 'Ik… ga… even… zitten…'},
  stempel: {start: ['Vult u dit eerst maar in.'], hit: ['Dat had in drievoud gemoeten.', 'Hiervoor heeft u een vergunning nodig.', 'Ogenblik. Ik moet dit even stempelen.', 'Bezwaar!'], miss: ['Afgewezen.', 'Dat vakje is alleen op afspraak.'], think: ['Er zijn nog negenhonderd wachtenden voor u.', 'Kantooruren zijn van nul tot vierentwintig.'], last: 'Nog één visje. Daarna sluit het loket.', won: 'Dit… is… geheel volgens de regels.'},
  warrelbaas: {start: ['Ga nou gewoon naar huis.'], hit: ['Niet slecht. Ik bedoel: stop.', 'Waarom ben je hier nou zo goed in?', 'Dat heb je van mij. Niet dat ik het leuk vind.', 'Au. Goed zo. Au.'], miss: ['Zie je wel. Ga terug.', 'Gaat het? Ik bedoel: ha.'], think: ['Je mag gewoon omkeren, hoor. Niemand die het ziet.', 'Kijk uit voor die losse draad. Daar. Links.'], last: 'Nog één visje. …Kom op nou.', won: 'En toen ben ik gewoon weggelopen.'}
};

const hier = choice => choice.maat === 'doemsnor' ? 'doemsnorvrij' : 'luna';
export const chapter = {
  id: 4, name: 'De stad onder de maan', map: 'kaart4', high: 2124,
  areas: ['De Muizensteeg', 'De Bonenbuurt', 'Het stadhuis', 'De Klokkentoren'],
  nodes: [
    {area: 0, count: 10, rule: 'muizen', place: 'steeg', mate: ['nachtwaker', hier, 'warrelsjaal'], more: {1: {before: 'stadspoort'}, 6: {before: 'slaaptips'}}},
    {area: 1, count: 10, rule: 'draden', place: 'koffiestraat', mate: ['warrelsjaal', hier], more: {1: {before: 'draden'}, 6: {before: 'foto'}}},
    {boss: 'espresso', name: 'Espresso', prize: 'espresso', place: 'bar', needs: 'foto', before: 'espresso', after: 'omgevallen', rounds: [{trick: 'koffie'}, {trick: 'haast', line: 'Te-langzaam-te-langzaam-te-langzaam!'}]},
    {area: 2, count: 10, rule: 'leugens', place: 'stadhuis', mate: ['nachtwaker', 'warrelsjaal', hier], more: {1: {before: 'stadhuis'}, 6: {before: 'archief'}}},
    {boss: 'stempel', name: 'Burgemeester Stempel', prize: 'stempel', place: 'raadzaal', before: 'stempel', after: 'sleutel', rounds: [{trick: 'formulier'}, {trick: 'lint', line: 'Nieuwe regel! Deze rij is gesloten!'}]},
    {area: 3, count: 10, rule: 'lampen', place: 'torentrap', mate: ['nachtwaker', hier], more: {1: {before: 'toren'}, 6: {before: 'briefjes'}}},
    {boss: 'warreluitvinder', id: 'warrel', talk: 'warrelbaas', name: 'Warrel', prize: 'warreluitvinder', place: 'werkplaats2', final: true, needs: 'briefjes', before: 'boven', after: ['spijt', 'hendel', 'geensterren'], rounds: [
      {trick: 'roet', line: 'Dit heb ik van Roetsnor. Ik let op, weet je.'}, {trick: 'ketting', line: 'En dit is van Doemsnor.'}, {trick: 'draai', line: 'Keer nou gewoon om!'},
      {trick: 'stil', line: '…Ik heb niks meer.', tells: ['Ze heet Sterre.', 'We wilden één lampje maken.', 'Voor als je in het donker naar huis moet.', 'Maar zij wilde er nog een. En nog een.', 'Toen was het licht op.', 'Dus ging ze het ergens anders halen.', 'Ik had nee moeten zeggen.']}]}
  ]
};
