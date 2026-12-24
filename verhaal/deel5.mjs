// Chapter 5 of the story: up the stairs of smoke, past the thunder and the empty meadow, to the one who took the stars.
// What the words mean is in story.mjs.
import {by} from './kies.mjs';

export const cast = {
  donderstaart: {name: 'Donderstaart', fur: '#a7b2c2', voice: 54}, donderstaartwolk: {name: 'Donderstaart', fur: '#8e9bd4', voice: 54}, niemand: {name: 'Niemand', fur: '#1b2146', voice: 46}, niemandgroot: {name: 'Niemand', fur: '#1b2146', voice: 36, art: 'niemand'},
  sterre: {name: 'Sterre', fur: '#f3efff', voice: 68}, iemand: {name: 'Iemand', fur: '#27306a', voice: 62}
};

export const strips = {
  leeg: [[
    {cover: 'Hoofdstuk 5', title: 'De Sterrenvanger', decor: 'kaart5', sky: '#0a0d2c', cast: [{who: 'roetsnor', x: 13}, {who: 'warreluitvinder', x: 34}, {who: 'ik', x: 61, big: true}, {who: 'maat', x: 88}]}
  ], [
    {decor: 'leeglucht', cast: [{who: 'ik', x: 24}, {who: 'warreluitvinder', x: 76}], say: [{who: 'ik', text: 'Vorige week hingen ze er nog.'}, {who: 'warreluitvinder', text: 'Ze wordt steeds sneller.'}]},
    {decor: 'leeglucht', half: true, cast: [{who: 'luna', x: 50}], say: [{who: 'luna', text: 'Alleen de maan hangt er nog.'}]},
    {decor: 'leeglucht', half: true, cast: [{who: 'warreluitvinder', x: 50}], say: [{who: 'warreluitvinder', text: 'Die krijgt ze niet los.'}]},
    {decor: 'dakstad', cast: [{who: 'ik', x: 20}, {who: 'maat', x: 48}, {who: 'roetsnor', x: 82, feel: 'glad'}], say: [{who: 'ik', text: 'Hoe komen we daar?'}, {who: 'roetsnor', text: 'Ik kan trappen niezen. In elke kleur.'}]}
  ]],
  trap: [[
    {decor: 'wolkentrap', shout: 'HATSJOE!', caption: 'Zo ontstond de Wolkentrap.'},
    {decor: 'dakstad', half: true, cast: [{who: 'ik', x: 50}], say: [{who: 'ik', text: 'En jij? Toevallig dezelfde kant op?'}]},
    {decor: 'dakstad', half: true, cast: [{who: 'warreluitvinder', x: 50}], say: [{who: 'warreluitvinder', text: 'Nee.'}]},
    {decor: 'wolkentrap', cast: [{who: 'warreluitvinder', x: 50}], say: [{who: 'warreluitvinder', text: 'Ik ga mee. Dat is iets heel anders.'}]}
  ]],
  hoogte: [[
    {decor: 'wolken', cast: [{who: 'maat', x: 28, feel: 'sleeps'}, {who: 'ik', x: 78}], say: [{who: 'maat', text: by('maat', {luna: 'Niet naar beneden kijken. Niet kijken. Niet kijken.', doemsnor: 'Een keizer heeft geen hoogtevrees.'})}, {who: 'ik', text: 'Je hebt je ogen dicht.'}]},
    {decor: 'wolken', half: true, cast: [{who: 'maat', x: 50, feel: 'sleeps'}], say: [{who: 'maat', text: 'Dat kijkt een stuk beter.'}]},
    {decor: 'wolkengat', half: true, cast: [{who: 'warreluitvinder', x: 50}], say: [{who: 'warreluitvinder', text: 'Let op de gaten.'}]},
    {decor: 'wolkengat', cast: [{who: 'warreluitvinder', x: 26}, {who: 'ik', x: 78}], say: [{who: 'warreluitvinder', text: 'Daar hing vroeger ook nog wolk. En daarboven licht.'}]}
  ]],
  gestolen: [[
    {decor: 'donderwolk', cast: [{who: 'ik', x: 26}, {who: 'maat', x: 76}], caption: 'Hoger werd het donker. En stil. Dat klopte niet.', say: [{who: 'ik', text: 'Onweer hoort lawaai te maken.'}]},
    {decor: 'donderwolk', half: true, caption: '‘…boem?’'},
    {decor: 'donderwolk', half: true, cast: [{who: 'donderstaart', x: 50}], say: [{who: 'donderstaart', text: 'Iemand heeft mijn donder gestolen.'}]},
    {decor: 'donderwolk', cast: [{who: 'donderstaart', x: 30}, {who: 'ik', x: 80}], say: [{who: 'donderstaart', text: 'Nu moet ik het zelf zeggen. Boem. Zie je? Boem.'}]}
  ], [
    {decor: 'donderwolk', cast: [{who: 'donderstaart', x: 50}], say: [{who: 'donderstaart', text: 'Donder en bliksem horen bij elkaar. Hier komt alles met z’n tweeën. Behalve ik.'}]}
  ]],
  beschuldigd: [[
    {decor: 'donderwolk', cast: [{who: 'donderstaart', x: 50, big: true}], say: [{who: 'donderstaart', text: 'Wacht eens. Die lamp. Die bril. JIJ was het!'}]},
    {decor: 'wolken', half: true, cast: [{who: 'warreluitvinder', x: 50}], say: [{who: 'warreluitvinder', text: 'Klopt.'}]},
    {decor: 'donderwolk', half: true, cast: [{who: 'donderstaart', x: 50}], say: [{who: 'donderstaart', text: 'O. Ik had op nee gerekend.'}]},
    {decor: 'donderwolk', cast: [{who: 'donderstaart', x: 28}, {who: 'ik', x: 80}], say: [{who: 'donderstaart', text: 'Dan moet ik nu dus boos worden. BOEM!'}, {who: 'ik', text: 'Moet dat?'}]}
  ]],
  keel: [[
    {decor: 'donderwolk', cast: [{who: 'donderstaart', x: 50, feel: 'small'}], say: [{who: 'donderstaart', text: 'Er zit iets in mijn keel. Ik geloof… dat hij terugkomt!'}]},
    {decor: 'wolken', half: true, cast: [{who: 'ik', x: 50}], say: [{who: 'ik', text: 'Je donder?'}]},
    {decor: 'donderwolk', half: true, cast: [{who: 'donderstaart', x: 50, feel: 'glad'}], say: [{who: 'donderstaart', text: 'Mag ik hem deze keer zelf uitkiezen?'}]}
  ]],
  donder: [[
    {decor: 'bliksem', shout: by('donder', {boem: 'KRAKABOEM!', toeter: 'TETTERETET!', kwaak: 'KWAAAK!'}), caption: 'En daar was hij weer.'},
    {decor: 'donderwolk', half: true, cast: [{who: 'donderstaart', x: 50, feel: 'small'}], say: [{who: 'donderstaart', text: 'Ik schrik er zelf van.'}]},
    {decor: 'donderwolk', half: true, cast: [{who: 'warreluitvinder', x: 50}], say: [{who: 'warreluitvinder', text: 'Sorry van je donder.'}]},
    {decor: 'donderwolk', cast: [{who: 'donderstaart', x: 28, feel: 'glad'}, {who: 'warreluitvinder', x: 80}], say: [{who: 'donderstaart', text: 'Zand erover. Roep me als je boven bent. Dan laat ik van me horen.'}]}
  ]],
  weide: [[
    {decor: 'sterrenweide', cast: [{who: 'ik', x: 22}, {who: 'maat', x: 50}, {who: 'warreluitvinder', x: 80}], caption: 'De Sterrenweide. Alleen de lijntjes hingen er nog.'},
    {decor: 'sterrenweide', half: true, cast: [{who: 'maat', x: 50}], say: [{who: 'maat', text: 'Dat was de Grote Kat.'}]},
    {decor: 'sterrenweide', half: true, cast: [{who: 'ik', x: 50}], say: [{who: 'ik', text: 'En dat daar?'}]},
    {decor: 'sterrenweide', cast: [{who: 'warreluitvinder', x: 50}], say: [{who: 'warreluitvinder', text: 'De Kleine Kat. En dat is een vlek. Sterre kende ze allemaal bij naam.'}]}
  ]],
  vroeger: [[
    {decor: 'dakvroeger', past: true, cast: [{who: 'warreluitvinder', x: 34}, {who: 'sterre', x: 66}], caption: 'Vroeger zaten ze elke nacht op het dak.'},
    {decor: 'dakvroeger', past: true, half: true, cast: [{who: 'sterre', x: 50}], say: [{who: 'sterre', text: 'Weet je wat ik erg vind? De ochtend.'}]},
    {decor: 'dakochtend', past: true, half: true, cast: [{who: 'sterre', x: 50}], say: [{who: 'sterre', text: 'Dan gaan ze allemaal weg.'}]},
    {decor: 'dakvroeger', past: true, cast: [{who: 'warreluitvinder', x: 26}, {who: 'sterre', x: 76, feel: 'glad'}], say: [{who: 'warreluitvinder', text: 'Dan maak ik toch een lamp voor je.'}, {who: 'sterre', text: 'En ik maak een net.'}]}
  ], [
    {decor: 'dakvroeger', past: true, half: true, cast: [{who: 'warreluitvinder', x: 50}], say: [{who: 'warreluitvinder', text: 'Waar is dat net voor?'}]},
    {decor: 'sterrenweide', half: true, cast: [{who: 'warreluitvinder', x: 50}], say: [{who: 'warreluitvinder', text: 'Ik had beter moeten luisteren.'}]}
  ]],
  niemand: [[
    {decor: 'gat', caption: 'Midden in de weide zat een gat. Niet donker. Gewoon: niks.', cast: [{who: 'ik', x: 14}, {who: 'warreluitvinder', x: 88}]},
    {decor: 'sterrenweide', half: true, cast: [{who: 'ik', x: 50}], say: [{who: 'ik', text: 'Is daar iemand?'}]},
    {decor: 'gat', half: true, cast: [{who: 'niemand', x: 50}], say: [{who: 'niemand', text: 'Nee. Niemand.'}]},
    {decor: 'gat', cast: [{who: 'niemand', x: 30}, {who: 'warreluitvinder', x: 82}], say: [{who: 'niemand', text: 'Niemand houdt jullie tegen.'}, {who: 'warreluitvinder', text: 'O, gelukkig.'}]}
  ], [
    {decor: 'gat', cast: [{who: 'niemand', x: 50, big: true}], say: [{who: 'niemand', text: 'IK ben Niemand.'}]},
    {decor: 'sterrenweide', half: true, cast: [{who: 'warreluitvinder', x: 50, feel: 'small'}], say: [{who: 'warreluitvinder', text: '…O.'}]},
    {decor: 'sterrenweide', half: true, cast: [{who: 'maat', x: 50}], say: [{who: 'maat', text: 'Dit gaat heel verwarrend worden.'}]}
  ]],
  verslagen: [[
    {decor: 'gat', cast: [{who: 'niemand', x: 28}, {who: 'ik', x: 78}], say: [{who: 'niemand', text: 'Niemand is verslagen.'}, {who: 'ik', text: 'Gefeliciteerd. Geloof ik.'}]},
    {decor: 'sterrenweide', half: true, cast: [{who: 'ik', x: 50}], say: [{who: 'ik', text: 'Waar kom jij vandaan?'}]},
    {decor: 'gat', half: true, cast: [{who: 'niemand', x: 50}], say: [{who: 'niemand', text: 'Waar een ster hing, hangt nu niks. Dat ben ik.'}]},
    {decor: 'gat', cast: [{who: 'niemand', x: 30}, {who: 'maat', x: 80}], say: [{who: 'niemand', text: 'En ze pakt er steeds meer. Ik groei.'}, {who: 'maat', text: 'Dat vind ik geen fijne zin.'}]}
  ]],
  zenuwen: [[
    {decor: 'observatorium', cast: [{who: 'ik', x: 22}, {who: 'warreluitvinder', x: 78}], caption: 'Het Observatorium. Hoger kan niet.', say: [{who: 'ik', text: 'Zenuwachtig?'}]},
    {decor: 'wolken', half: true, cast: [{who: 'warreluitvinder', x: 50}], say: [{who: 'warreluitvinder', text: 'Wat zeg je tegen iemand na zeven jaar?'}]},
    {decor: 'wolken', half: true, cast: [{who: 'maat', x: 50}], say: [{who: 'maat', text: by('maat', {luna: 'Iets kleins. Dan schrikt ze niet.', doemsnor: '‘Er is weer vandaag.’ Werkt altijd.'})}]},
    {decor: 'observatorium', cast: [{who: 'warreluitvinder', x: 50}], say: [{who: 'warreluitvinder', text: 'Zeg jij het maar. Wat moet mijn eerste woord zijn?'}]}
  ]],
  vrienden: [[
    {decor: 'wolkentrap', cast: [{who: 'mosbaard', x: 14}, {who: 'espresso', x: 32}, {who: 'nachtwaker', x: 50}, {who: 'stempel', x: 68}, {who: 'rimpel', x: 86, feel: 'glad'}], caption: 'Achter hen klonken voetstappen. Veel voetstappen.'},
    {decor: 'wolkentrap', half: true, cast: [{who: 'mosbaard', x: 50}], say: [{who: 'mosbaard', text: 'Ik… ben… maandag… al… vertrokken…'}]},
    {decor: 'wolkentrap', half: true, cast: [{who: 'stempel', x: 50}], say: [{who: 'stempel', text: 'Deze trap had geen vergunning. Nu wel.'}]},
    {decor: 'wolken', cast: [{who: 'espresso', x: 28}, {who: 'nachtwaker', x: 78, feel: 'glad'}], say: [{who: 'espresso', text: by('drankje', {koffie: 'Ik-heb-koffie-voor-iedereen!', milkshake: 'Ik-heb-milkshakes-voor-iedereen!', munt: 'Ik-heb-thee-voor-iedereen!'})}, {who: 'nachtwaker', text: 'Ik heb GESLAPEN. Acht uur!'}]}
  ]],
  sterre: [[
    {decor: 'koepel', caption: 'Onder de koepel hing het vol. Elke ster die er ooit was.', cast: [{who: 'ik', x: 14}, {who: 'warreluitvinder', x: 88}]},
    {decor: 'koepel', half: true, cast: [{who: 'sterre', x: 50}], say: [{who: 'sterre', text: 'Niet aanraken. Ze zijn breekbaar.'}]},
    {decor: 'koepel', half: true, cast: [{who: 'warreluitvinder', x: 50}], say: [{who: 'warreluitvinder', text: by('groet', {hoi: 'Hoi.', sorry: 'Sorry.', weer: 'Lekker weertje, hè?'})}]},
    {decor: 'koepel', cast: [{who: 'sterre', x: 28}, {who: 'warreluitvinder', x: 78}], say: [{who: 'sterre', text: by('groet', {hoi: 'Zeven jaar. En dan ‘hoi’?', sorry: 'Zeven jaar heb ik op dat woord gewacht.', weer: 'We zijn binnen, Warrel.'})}, {who: 'warreluitvinder', text: by('groet', {hoi: 'Ik heb lang gezocht naar iets beters.', sorry: 'Ik liep langzaam.', weer: 'Ik raakte in paniek.'})}]}
  ], [
    {decor: 'koepel', cast: [{who: 'ik', x: 24}, {who: 'sterre', x: 76}], say: [{who: 'ik', text: 'De hele nacht is leeg.'}, {who: 'sterre', text: 'Maar hier zijn ze veilig. Hier valt er nooit meer één.'}]},
    {decor: 'koepel', half: true, cast: [{who: 'sterre', x: 50}], say: [{who: 'sterre', text: 'Iedereen gaat weg. Jij ook. Zij blijven.'}]},
    {decor: 'koepel', half: true, cast: [{who: 'warreluitvinder', x: 50}], say: [{who: 'warreluitvinder', text: 'Een ster in een kooi blijft niet. Die zit vast.'}]}
  ]],
  barst: [[
    {decor: 'koepel', cast: [{who: 'sterre', x: 30, feel: 'small'}, {who: 'ik', x: 80}], say: [{who: 'sterre', text: 'Goed. Neem ze dan maar mee.'}]},
    {decor: 'koepelbarst', half: true, shout: 'KRRRAK!'},
    {decor: 'koepelbarst', half: true, caption: 'Maar de hemel was te lang leeg geweest.'},
    {decor: 'leegoog', cast: [{who: 'niemandgroot', x: 50, big: true}], say: [{who: 'niemandgroot', text: 'IK HEB HONGER.'}]}
  ], [
    {decor: 'koepelbarst', half: true, cast: [{who: 'sterre', x: 50, feel: 'small'}], say: [{who: 'sterre', text: 'Wie is dát?'}]},
    {decor: 'koepelbarst', half: true, cast: [{who: 'warreluitvinder', x: 50}], say: [{who: 'warreluitvinder', text: 'Niemand.'}]},
    {decor: 'koepelbarst', cast: [{who: 'sterre', x: 26}, {who: 'warreluitvinder', x: 76}], say: [{who: 'sterre', text: 'Hoezo, niemand?'}, {who: 'warreluitvinder', text: 'Leg ik later uit.'}]}
  ], [
    {decor: 'koepelbarst', half: true, cast: [{who: 'ik', x: 50}], say: [{who: 'ik', text: by('cadeau', {feestmuts: 'Hij heeft zijn feestmuts nog op.', strik: 'Hij heeft zijn strikje nog om.', bloem: 'Hij heeft zijn bloem nog.'})}]},
    {decor: 'koepelbarst', half: true, cast: [{who: 'maat', x: 50}], say: [{who: 'maat', text: 'Dan is hij niet helemaal weg.'}]},
    {decor: 'koepelbarst', cast: [{who: 'warreluitvinder', x: 32}, {who: 'sterre', x: 74}], caption: 'En toen zei hij het. Gewoon, hardop.', say: [{who: 'warreluitvinder', text: 'Ik help je.'}]}
  ]],
  iemand: [[
    {decor: 'leeglucht', cast: [{who: 'niemand', x: 50, feel: 'small'}], caption: 'Toen was hij weer klein.', say: [{who: 'niemand', text: 'Nu is er echt niks meer over.'}]},
    {decor: 'koepelbarst', half: true, cast: [{who: 'sterre', x: 50}], say: [{who: 'sterre', text: 'Deze was mijn allereerste.'}]},
    {decor: 'koepelbarst', half: true, cast: [{who: 'warreluitvinder', x: 50}], say: [{who: 'warreluitvinder', text: 'Je hoeft niet, hoor.'}]},
    {decor: 'stergeven', cast: [{who: 'sterre', x: 24}, {who: 'niemand', x: 76}], caption: 'Ze gaf hem weg.'}
  ], [
    {decor: 'leeglucht', half: true, cast: [{who: 'niemand', x: 50}], say: [{who: 'niemand', text: 'Ik voel iets.'}]},
    {decor: 'leeglucht', half: true, cast: [{who: 'ik', x: 50}], say: [{who: 'ik', text: 'Dan ben je niet Niemand meer.'}]},
    {decor: 'leeglucht', cast: [{who: 'iemand', x: 50, feel: 'glad'}], say: [{who: 'iemand', text: 'Ben ik dan… Iemand?'}]}
  ], [
    {decor: 'volsterren', caption: 'En één voor één gingen ze weer aan.', low: true}
  ]],
  feest: [[
    {decor: 'avondsterren', cast: [{who: 'peperkoek', x: 26}, {who: 'ik', x: 78}], caption: 'Zoiets moet je vieren.', say: [{who: 'peperkoek', text: 'Ik trakteer. Maar niet op mezelf.'}]}
  ]],
  slot: [[
    {decor: 'avondsterren', table: [80, 280], cast: [{who: 'mosbaard', x: 13, up: 13, feel: 'sleeps'}, {who: 'espresso', x: 31, up: 13, feel: 'sleeps'}, {who: 'mochi', x: 50, up: 13, feel: 'glad'}, {who: 'peperkoek', x: 69, up: 13, feel: 'glad'}, {who: 'dwaallicht', x: 87, up: 13, feel: 'glad'}], caption: 'Een week later is de tuin voller dan ooit.'},
    {decor: 'avondsterren', table: [112, 248], half: true, cast: [{who: 'nachtwaker', x: 50, up: 11}], say: [{who: 'nachtwaker', text: 'Ssst. Ik ben aan het werk.'}]},
    {decor: 'avondsterren', table: [112, 248], half: true, cast: [{who: 'sterre', x: 50, up: 11}], say: [{who: 'sterre', text: 'Straks wordt het ochtend.'}]},
    {decor: 'avondsterren', table: [28, 186, 342], cast: [{who: 'warreluitvinder', x: 30, up: 11}, {who: 'sterre', x: 74, up: 11}], say: [{who: 'warreluitvinder', text: 'Ze gaan niet weg. Ze komen terug. Elke avond.'}]}
  ], [
    {decor: 'avondsterren', table: [28, 184, 342], cast: [{who: 'ik', x: 28, up: 11}, {who: 'warreluitvinder', x: 74, up: 11}], say: [{who: 'ik', text: 'Je hebt dus gewoon geholpen.'}, {who: 'warreluitvinder', text: 'Vertel het aan niemand.'}]},
    {decor: 'avondsterren', table: [112, 248], half: true, cast: [{who: 'iemand', x: 50, up: 11}], say: [{who: 'iemand', text: 'Te laat. Ik heet nu Iemand.'}]},
    {decor: 'avondsterren', table: [112, 248], half: true, cast: [{who: 'warreluitvinder', x: 50, up: 11}], say: [{who: 'warreluitvinder', text: '…Schuif eens op.'}]},
    {decor: 'avondsterren', table: [58, 298], cast: [{who: 'ik', x: 38, up: 11}, {who: 'warreluitvinder', x: 60, up: 11}], caption: 'Einde. Voor nu.', low: true}
  ]]
};

export const choices = {
  leeg: {key: 'nies', ask: 'Welke trap wordt het?', options: [
    {id: 'suikerspin', label: 'Suikerspin', says: {who: 'roetsnor', text: 'Moet ik daar wel eerst wat van eten.'}},
    {id: 'slagroom', label: 'Slagroom', says: {who: 'roetsnor', text: 'Zo schoon. Zo ken ik mezelf niet.'}},
    {id: 'bosbes', label: 'Bosbes', says: {who: 'roetsnor', text: 'Dat gaat nooit meer uit de was.'}}]},
  keel: {key: 'donder', ask: 'Hoe klinkt zijn nieuwe donder?', options: [
    {id: 'boem', label: 'Klassiek', says: {who: 'donderstaart', text: 'Aan een klassieker verander je niks.'}},
    {id: 'toeter', label: 'Trompet', says: {who: 'donderstaart', text: 'Eindelijk. Muziek.'}},
    {id: 'kwaak', label: 'Eend', says: {who: 'donderstaart', text: 'Deze steelt niemand.'}}]},
  weide: {key: 'beeld', ask: 'Er is nog plek voor een sterrenbeeld. Wat teken je?', options: [
    {id: 'vis', label: 'De Vis', says: {who: 'maat', text: 'Daar krijg ik honger van.'}},
    {id: 'kroon', label: 'De Kroon', says: {who: 'maat', text: by('maat', {luna: 'Die past precies op de Grote Kat.', doemsnor: 'Eindelijk. Erkenning.'})}},
    {id: 'hart', label: 'Het Hart', says: {who: 'warreluitvinder', text: 'Dat is een scheve appel. …Mooi, hoor.'}}]},
  verslagen: {key: 'cadeau', ask: 'Niemand kreeg ooit een cadeautje. Wat geef je hem?', options: [
    {id: 'feestmuts', label: 'Een feestmuts', cat: 'niemand', says: {who: 'niemand', text: 'Niemand ziet er nu feestelijk uit.'}},
    {id: 'strik', label: 'Een strikje', cat: 'niemand', says: {who: 'niemand', text: 'Niemand is zo netjes als ik.'}},
    {id: 'bloem', label: 'Een bloem', cat: 'niemand', says: {who: 'niemand', text: 'Niemand houdt van bloemen. Echt waar.'}}]},
  zenuwen: {key: 'groet', ask: 'Wat zegt Warrel als eerste?', options: [
    {id: 'hoi', label: '‘Hoi.’', help: 'Begin klein.', cat: 'warreluitvinder'}, {id: 'sorry', label: '‘Sorry.’', help: 'Begin bij het begin.', cat: 'sterre'},
    {id: 'weer', label: '‘Lekker weertje, hè?’', help: 'Doemsnor zweert erbij.', cat: 'doemsnorvrij'}]},
  feest: {key: 'feest', ask: 'Wat komt er op tafel?', options: [
    {id: 'taart', label: 'Taart', says: {who: 'espresso', text: 'Zeven-lagen-ik-had-even-tijd!'}},
    {id: 'vis', label: 'Visjes', says: {who: 'mochi', text: 'Er zijn er genoeg. Ik heb ze geteld. Twee keer.'}},
    {id: 'pannenkoeken', label: 'Pannenkoeken', says: {who: 'stempel', text: 'Goedgekeurd. In drievoud.'}}]}
};

export const talk = {
  warreluitvinder: {start: ['Ik help. Zo. Dat is eruit.', 'Kom, we doen dit samen.', 'Zeg het als je iets nodig hebt. Echt.'], hit: ['Goed zo! Raar om dat te zeggen.', 'Precies. Zo bouw je iets.', 'Ha! Wij!', 'Netjes. Zonder ‘maar’.'], miss: ['Geeft niks. Ik heb erger gedaan.', 'Kom op. Nog een keer.'], think: ['Ze nam altijd twee koppen thee mee. Eén voor mij.', 'Zonder sterren is de nacht wel erg groot.', 'Ik kijk mee. Hardop.'], last: 'Nog één visje. Rustig. Ik ben er.', won: 'Gelukt! We zijn hier goed in, hè?'},
  donderstaart: {start: ['Boem. Met een hoofdletter.'], hit: ['Krak! Zeg ik dan maar.', 'Flits! Dat was ik ook.', 'Zonder donder is het maar een lamp.'], miss: ['Ha! Boem!', 'Ingeslagen. Op de verkeerde plek.'], think: ['Tel de seconden na de flits. Een… twee… niks.', 'Ik oefen mijn galm. Boem, boem, boem…'], last: 'Nog één visje. Tromgeroffel! …Ach, laat maar.', won: 'Oké, oké! Jij bent het onweer!'},
  niemand: {start: ['Niemand kan jou verslaan.'], hit: ['Niemand zag dat aankomen.', 'Hier was iets. Nu niet meer.', 'Weg is weg.'], miss: ['Niemand lacht je uit.', 'Leeg, hè?'], think: ['Niemand begrijpt mij.', 'Ik denk nergens aan. Dat kan ik goed.'], last: 'Nog één visje. Niemand maakt zich zorgen.', won: 'Niemand geeft zich over.'},
  sterre: {start: ['Afblijven. Ze zijn breekbaar.'], hit: ['Voorzichtig met die!', 'Die heet Mira. Zet haar terug!', 'Ik heb ze allemaal zelf gevangen.', 'Jij werkt net zoals hij.'], miss: ['Zie je? Breekbaar.', 'Zo vallen ze dus.'], think: ['Weet je hoeveel er vallen, elk jaar? Ik wel.', 'Een ster zwaait niet terug. Dacht ik.'], last: 'Nog één visje. Ga nu maar.', won: 'Laat ze niet vallen. Alsjeblieft.'},
  niemandgroot: {start: ['IK WIL ALLES.'], hit: ['Wie doet dat steeds?', 'Ga weg. Allemaal.', 'Het wordt hier veel te vol.', 'Au. Dat was licht.'], miss: ['Weg. Weg. Weg.', 'Mmm. Een visje.'], think: ['Hoe voelt dat? Met z’n allen?', 'Ik was ooit een plekje voor een ster.'], last: 'Nog één visje. Dan is het donker.', won: 'Ik ben… zo… klein…'},
  mosbaardvriend: {start: ['Ik… sta… achter… je…'], hit: ['Goed… gegroeid…', 'Prachtig…'], miss: ['Geeft… niks…'], think: ['Geen… haast…'], last: 'Eén… visje…', won: 'Ik… juich… vanbinnen…'},
  rimpelvriend: {start: ['Ik doe je na! Maar dan vrolijk.'], hit: ['Spetter!', 'Nog een!'], miss: ['Ik keek net even weg.'], think: ['Mijn nieuwe gezicht denkt mee.'], last: 'Eén visje! Die mag bij mij zwemmen.', won: 'Dubbel zo leuk!'},
  espressovriend: {start: ['Ik-slaap-nu-en-ik-ben-NOG-sneller!'], hit: ['Perfect-gezet!', 'Dubbele-shot!'], miss: ['Volgende-keer-beter-en-dat-is-NU!'], think: ['Adem-in. Adem-uit. Nieuw-voor-mij.'], last: 'Eén-visje-geen-stress!', won: 'Rondje-van-de-zaak!'},
  stempelvriend: {start: ['U heeft mijn toestemming.'], hit: ['Akkoord. Stempel erop.', 'Alles netjes volgens plan.'], miss: ['Dat vakje hoort bij een andere balie.'], think: ['Ik heb de wachtrij afgeschaft. Wat een rust.'], last: 'Eén visje. Ik vraag er met spoed een aan.', won: 'Met vriendelijke groet: hoera.'},
  nachtwakervriend: {start: ['Ik ben UITGESLAPEN.'], hit: ['Welterusten!', 'Slaap zacht.'], miss: ['Zelfs dat vind ik niet erg. Ik heb geslapen!'], think: ['Ik heb gedroomd. Over slapen.'], last: 'Eén visje. Ik houd de wacht.', won: 'Hier ga ik nóg beter van slapen.'},
  dwaallichtvriend: {start: ['Volg mij! Nu echt de goede kant op.'], hit: ['Straal!', 'Daar wordt het licht!'], miss: ['Verdwaald? Kan gebeuren.'], think: ['Ik schijn je even bij.'], last: 'Eén visje. Ik brand extra hard.', won: 'Glansrijk!'},
  donderstaartvriend: {start: ['Ik donder je eroverheen!'], hit: [by('donder', {boem: 'BOEM!', toeter: 'TETTERETET!', kwaak: 'KWAAAK!'}), by('donder', {boem: 'KNAL!', toeter: 'TOET!', kwaak: 'KWAK!'})], miss: ['Die sloeg mis. Mag ook eens.'], think: ['Hoor je dat? Nee? Wacht maar.'], last: 'Eén visje. Tromgeroffel!', won: 'Dat was een klapper!'},
  roetsnorvriend: {start: ['Ik blaas. Maar nu van trots.'], hit: ['Een pluim! Een zwarte.', 'Schoon werk.'], miss: ['Roetvlekje. Veeg ik wel weg.'], think: ['Die trap is van mij, hè. Zelf geniesd.'], last: 'Eén visje. Ik zal hem niet roken.', won: 'Ik heb een brok in mijn keel. O nee, roet.'},
  schildwachtvriend: {start: ['Regel één: niet opgeven.'], hit: ['Voorbeeldig.', 'Dat staat in geen enkel boek. Mooi.'], miss: ['Ik heb het niet opgeschreven.'], think: ['Ik geef normaal geen hints. Nu ook niet.'], last: 'Eén visje. Een regel mag best eens buigen.', won: 'Met lof. En een stempel van Stempel.'}
};

// In the last fight everybody helps, one after the other. gives: crosses out wrong squares, light closes every hole, or a fish.
export const crowd = [
  {who: 'mosbaard', line: 'Ik… houd… je… vast…', gives: 'kruis'}, {who: 'rimpel', line: 'Plons! Pak aan!', gives: 'licht'}, {who: 'espresso', line: by('drankje', {koffie: 'Koffie-voor-het-gat!', milkshake: 'Milkshake-voor-het-gat!', munt: 'Thee-voor-het-gat!'}), gives: 'licht'},
  {who: 'roetsnor', line: 'Ik blaas TERUG!', gives: 'kruis'}, {who: 'stempel', line: 'Afgewezen! Met stempel!', gives: 'kruis'}, {who: 'dwaallicht', line: 'Hier is licht. Echt licht!', gives: 'licht'},
  {who: 'mochi', line: 'Ik durf óók!', gives: 'vis'}, {who: 'nachtwaker', line: 'Niet tijdens MIJN dienst!', gives: 'kruis'}, {who: 'donderstaartwolk', line: by('donder', {boem: 'BOEM! Eén keer, maar hard!', toeter: 'TOET! Eén keer, maar hard!', kwaak: 'KWAK! Eén keer, maar hard!'}), gives: 'licht'},
  {who: 'peperkoek', line: 'Neem een hap van mij!', gives: 'vis'}, {who: 'schildwacht', line: 'Halt! Regels zijn regels!', gives: 'kruis'}, {who: 'vonkpoot', line: 'Vonk erin!', gives: 'licht'},
  {who: 'spreukpoot', line: 'Sim sala samen!', gives: 'kruis'}, {who: 'luna', line: 'Ik ben niet bang. Echt niet!', gives: 'licht'}, {who: 'doemsnorvrij', line: 'VANDAAG KNIELT ER NIEMAND!', gives: 'kruis'},
  {who: 'warreluitvinder', line: 'Ik help! Hoor je dat? Ik help!', gives: 'licht'}, {who: 'sterre', line: 'Vang! Deze is van ons allemaal.', gives: 'licht'}
];

const hier = choice => choice.maat === 'doemsnor' ? 'doemsnorvrij' : 'luna';
export const chapter = {
  id: 5, name: 'De Sterrenvanger', map: 'kaart5', high: 2124,
  areas: ['De Wolkentrap', 'De donderwolken', 'De Sterrenweide', 'Het Observatorium'],
  nodes: [
    {area: 0, count: 10, rule: 'gaten', place: 'wolken', mate: ['warreluitvinder', hier], more: {1: {before: ['leeg', 'trap']}, 6: {before: 'hoogte'}}},
    {area: 1, count: 10, rule: 'dubbel', place: 'donderwolk', mate: [hier, 'warreluitvinder'], more: {1: {before: 'gestolen'}}},
    {boss: 'donderstaart', name: 'Donderstaart', prize: 'donderstaartwolk', place: 'donderwolk', before: 'beschuldigd', after: ['keel', 'donder'], rounds: [{trick: 'onweer'}, {trick: 'inslag', line: 'Nu wordt het menens. Boem!'}]},
    {area: 2, count: 10, rule: 'beelden', place: 'sterrenweide', mate: ['warreluitvinder', hier], more: {1: {before: 'weide'}, 6: {before: 'vroeger'}}},
    {boss: 'niemand', name: 'Niemand', prize: 'niemand', place: 'gat', before: 'niemand', after: 'verslagen', rounds: [{trick: 'gaatjes'}, {trick: 'leegte', line: 'Een hele kleur minder. Mist niemand.'}]},
    {area: 3, count: 10, rule: 'alles', place: 'observatorium', friends: ['mosbaard', 'rimpel', 'dwaallicht', 'espresso', 'donderstaart', 'stempel', 'nachtwaker', 'roetsnor', 'schildwacht', 'warreluitvinder'], more: {1: {before: 'zenuwen'}, 6: {before: 'vrienden'}}},
    {boss: 'sterre', name: 'Sterre', prize: 'sterre', place: 'koepel', needs: 'zenuwen', before: 'sterre', after: 'barst', rounds: [{trick: 'net'}, {trick: 'sterrenstof', line: 'Kijk dan hoe mooi ze zijn!'}, {trick: 'koepel', line: 'Dan draai ik de hele hemel om!'}]},
    {boss: 'niemandgroot', id: 'slot', name: 'Niemand', prize: 'iemand', place: 'leegoog', final: true, after: ['iemand', 'feest', 'slot'], help: true, rounds: [{trick: 'gaatjes', big: true}, {trick: 'leegte', big: true, line: 'MEER.'}, {trick: 'verslind', big: true, line: 'WAAROM ZIJN JULLIE MET ZO VEEL?'}]}
  ]
};
