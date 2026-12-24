// Chapter 3 of the story: something shines over the hills, and everything it touches loses its colour. The light leads
// through the wood, over the lake and into the fog. What the words mean is in story.mjs.
import {by} from './kies.mjs';

export const cast = {
  mosbaard: {name: 'Mosbaard', fur: '#7d9a5c', voice: 40}, rimpel: {name: 'Rimpel', fur: '#9fdcec', voice: 76}, dwaallicht: {name: 'Dwaallicht', fur: '#b9fff0', voice: 80}
};

export const strips = {
  licht: [[
    {cover: 'Hoofdstuk 3', title: 'Het vreemde licht', decor: 'kaart3', sky: '#12263f', cast: [{who: 'luna', x: 15}, {who: 'ik', x: 40, big: true}, {who: 'warrelsjaal', x: 67}, {who: 'doemsnorvrij', x: 88}]}
  ], [
    {decor: 'licht', cast: [{who: 'luna', x: 24, feel: 'small'}, {who: 'ik', x: 76}], say: [{who: 'luna', text: 'Daar. Achter de heuvels. Het beweegt.'}, {who: 'ik', text: 'Misschien is het de maan.'}]},
    {decor: 'tuinnacht', half: true, cast: [{who: 'luna', x: 50}], say: [{who: 'luna', text: 'Ik ken de maan. Dat is de maan niet.'}]},
    {decor: 'straal', half: true, caption: 'Toen draaide het licht. Recht op de tuin.', shout: 'ZOEM!'},
    {decor: 'avond', grey: true, cast: [{who: 'mochi', x: 16, feel: 'small'}, {who: 'peperkoek', x: 39, feel: 'small'}, {who: 'roetsnor', x: 62}, {who: 'ik', x: 85, feel: 'small'}], caption: 'En alles waar het op viel, werd grijs.'}
  ], [
    {decor: 'avond', grey: true, half: true, cast: [{who: 'peperkoek', x: 50}], say: [{who: 'peperkoek', text: 'Zie ik er nog lekker uit?'}]},
    {decor: 'avond', grey: true, half: true, cast: [{who: 'mochi', x: 50}], say: [{who: 'mochi', text: 'Eerlijk? Je lijkt op beton.'}]},
    {decor: 'avond', grey: true, cast: [{who: 'roetsnor', x: 24}, {who: 'doemsnorvrij', x: 76}], say: [{who: 'roetsnor', text: 'Bij mij zie je geen verschil.'}, {who: 'doemsnorvrij', text: 'Ik was het niet. Ik zeg het maar vast.'}]},
    {decor: 'hek', grey: true, cast: [{who: 'ik', x: 24}, {who: 'warrelsjaal', x: 78}], say: [{who: 'ik', text: 'We gaan achter dat licht aan.'}, {who: 'warrelsjaal', text: 'Jij gaat. Ik laat gewoon mezelf even uit.'}]}
  ]],
  kleur: [
    {decor: 'avond', grey: true, half: true, cast: [{who: 'mochi', x: 50}], say: [{who: 'mochi', text: 'Wacht… ik voel iets.'}]},
    {decor: 'avond', half: true, cast: [{who: 'mochi', x: 50, feel: 'glad'}], say: [{who: 'mochi', text: 'Ik ben weer wit! Denk ik.'}]},
    {decor: 'avond', cast: [{who: 'ik', x: 26}, {who: 'luna', x: 76}], say: [{who: 'ik', text: 'Elke kat die we vinden, brengt haar kleur terug.'}, {who: 'luna', text: 'Dan hebben we een lange nacht.'}]}
  ],
  bosrand: [[
    {decor: 'bosrand', cast: [{who: 'ik', x: 26}, {who: 'warrelsjaal', x: 74}], caption: 'Achter de heg begint het Dwaalbos.'},
    {decor: 'bosrand', half: true, cast: [{who: 'mochi', x: 50, feel: 'small'}], say: [{who: 'mochi', text: 'Wie daar in gaat, verdwaalt.'}]},
    {decor: 'bosrand', half: true, cast: [{who: 'warrelsjaal', x: 50}], say: [{who: 'warrelsjaal', text: 'Mooi. Rust.'}]},
    {decor: 'bosrand', cast: [{who: 'luna', x: 25}, {who: 'doemsnorvrij', x: 75}], say: [{who: 'luna', text: 'Ik zie in het donker. Ik durf wel. Bijna.'}, {who: 'doemsnorvrij', text: 'Ik ben groot. Ik heb een cape. Neem mij.'}]}
  ]],
  verdwaald: [[
    {decor: 'bos', cast: [{who: 'warrelsjaal', x: 24}, {who: 'ik', x: 76}], caption: 'Een uur later.', say: [{who: 'warrelsjaal', text: 'Die boom hebben we al drie keer gehad.'}]},
    {decor: 'wegwijzer', half: true, caption: 'De bordjes wijzen steeds ergens anders heen.'},
    {decor: 'bos', half: true, cast: [{who: 'maat', x: 50}], say: [{who: 'maat', text: by('maat', {luna: 'Ze wijzen niet naar plekken. Ze wijzen naar katten!', doemsnor: 'In mijn kasteel wezen alle bordjes naar mij.'})}]},
    {decor: 'bos', cast: [{who: 'ik', x: 26, feel: 'small'}, {who: 'warrelsjaal', x: 74}], say: [{who: 'ik', text: 'Die heuvel bewoog.'}, {who: 'warrelsjaal', text: 'Heuvels bewegen niet. Doorlopen. Sneller.'}]}
  ]],
  koud: [[
    {decor: 'bos', cast: [{who: 'maat', x: 28, feel: 'small'}, {who: 'ik', x: 78}], caption: 'Hoe dieper het bos, hoe kouder.', say: [{who: 'maat', text: by('maat', {luna: 'Brr. Mijn oren vriezen eraf.', doemsnor: 'Een keizer rilt niet. Hij trilt. Met opzet.'})}]},
    {decor: 'bos', half: true, cast: [{who: 'warrelsjaal', x: 50}], say: [{who: 'warrelsjaal', text: 'Mijn sjaal krijg je niet.'}]},
    {decor: 'bos', half: true, cast: [{who: 'ik', x: 50}], say: [{who: 'ik', text: 'Ik heb nog iets in mijn tas.'}]}
  ]],
  mos: [[
    {decor: 'oudeboom', cast: [{who: 'mosbaard', x: 50, big: true}], caption: 'Het was geen heuvel.'},
    {decor: 'oudeboom', half: true, cast: [{who: 'mosbaard', x: 50}], say: [{who: 'mosbaard', text: 'Ik… sta… hier… al… honderd… jaar…'}]},
    {decor: 'bos', half: true, cast: [{who: 'warrelsjaal', x: 50}], say: [{who: 'warrelsjaal', text: 'Zo voelt dit gesprek ook.'}]},
    {decor: 'oudeboom', cast: [{who: 'mosbaard', x: 30}, {who: 'ik', x: 78}], say: [{who: 'mosbaard', text: 'Dat… licht… pikte… mijn… groen… Niemand… mag… er… nog… langs…'}]}
  ], [
    {decor: 'bos', half: true, cast: [{who: 'ik', x: 50}], say: [{who: 'ik', text: 'Wij halen het juist terug.'}]},
    {decor: 'oudeboom', half: true, cast: [{who: 'mosbaard', x: 50}], say: [{who: 'mosbaard', text: 'Dat… zei… de… vorige… ook… Die… was… paars…'}]},
    {decor: 'bos', cast: [{who: 'maat', x: 22}, {who: 'warrelsjaal', x: 74}], say: [{who: 'maat', text: 'Paars?'}, {who: 'warrelsjaal', text: 'Er zijn zoveel paarse katten.'}]}
  ]],
  mosbaard: [[
    {decor: 'oudeboom', cast: [{who: 'mosbaard', x: 50, feel: 'glad'}], say: [{who: 'mosbaard', text: 'Goed… Jullie… zijn… sneller… dan… mijn… klimop…'}]},
    {decor: 'bos', half: true, cast: [{who: 'ik', x: 50}], say: [{who: 'ik', text: 'Wie was die paarse kat?'}]},
    {decor: 'oudeboom', half: true, cast: [{who: 'mosbaard', x: 50, feel: 'sleeps'}], say: [{who: 'mosbaard', text: 'Hij… droeg… iets… zwaars… Een… zzz…'}]},
    {decor: 'bos', cast: [{who: 'warrelsjaal', x: 28}, {who: 'ik', x: 78}], say: [{who: 'warrelsjaal', text: 'Hij slaapt. Wat jammer nou. Kom, door.'}]}
  ]],
  meer: [[
    {decor: 'meer', cast: [{who: 'ik', x: 24}, {who: 'maat', x: 76}], caption: 'Het Spiegelmeer. Geen zuchtje wind.', say: [{who: 'ik', text: 'Kijk. Twee manen.'}, {who: 'maat', text: 'En bijna geen sterren.'}]},
    {decor: 'water', half: true, cast: [{who: 'ik', x: 50}], say: [{who: 'ik', text: 'Hoi.'}]},
    {decor: 'water', half: true, cast: [{who: 'spiegel', x: 50}], say: [{who: 'spiegel', text: 'Hoi.'}]},
    {decor: 'meer', cast: [{who: 'warrelsjaal', x: 28}, {who: 'ik', x: 78}], say: [{who: 'warrelsjaal', text: 'Niet mee praten. Straks wil hij mee.'}]}
  ]],
  weerspiegeling: [[
    {decor: 'waterschim', cast: [{who: 'warrelsjaal', x: 30}], caption: 'In het water zat Warrel niet alleen.'},
    {decor: 'meer', half: true, cast: [{who: 'ik', x: 50}], say: [{who: 'ik', text: 'Wie zit daar naast je?'}]},
    {decor: 'meer', half: true, cast: [{who: 'warrelsjaal', x: 50}], say: [{who: 'warrelsjaal', text: 'Niemand.'}]},
    {decor: 'meer', cast: [{who: 'maat', x: 24}, {who: 'warrelsjaal', x: 76}], say: [{who: 'maat', text: 'Niemand heeft anders wel oren.'}, {who: 'warrelsjaal', text: 'Rimpeling. Water doet rare dingen.'}]}
  ]],
  uithetwater: [[
    {decor: 'meer', cast: [{who: 'spiegel', x: 50, big: true}], caption: 'Halverwege stapte je spiegelbeeld het water uit.', shout: 'HOI!', aside: true},
    {decor: 'water', half: true, cast: [{who: 'spiegel', x: 50}], say: [{who: 'spiegel', text: 'Nu ben ik de echte!'}]},
    {decor: 'meer', half: true, cast: [{who: 'ik', x: 50, feel: 'small'}], say: [{who: 'ik', text: 'Wat zegt hij?'}]},
    {decor: 'meer', cast: [{who: 'maat', x: 24}, {who: 'warrelsjaal', x: 76}], say: [{who: 'maat', text: 'Dat hij nu de echte is.'}, {who: 'warrelsjaal', text: 'Geef hem de huur, dan is het zo over.'}]}
  ]],
  rimpel: [[
    {decor: 'plons', half: true, shout: 'PLONS!'},
    {decor: 'meer', half: true, cast: [{who: 'rimpel', x: 50}], caption: 'En toen was hij zichzelf.'},
    {decor: 'meer', cast: [{who: 'rimpel', x: 28}, {who: 'ik', x: 78}], say: [{who: 'rimpel', text: 'Ik had nog nooit een eigen gezicht. Hoe staat het?'}, {who: 'ik', text: 'Nat.'}]},
    {decor: 'meer', cast: [{who: 'rimpel', x: 26, feel: 'glad'}, {who: 'warrelsjaal', x: 76, feel: 'small'}], say: [{who: 'rimpel', text: 'Jou ken ik! Jij zat hier elke avond met dat meisje met die…'}, {who: 'warrelsjaal', text: 'DOOR. We gaan door.'}]}
  ]],
  mist: [[
    {decor: 'mist', cast: [{who: 'ik', x: 20}, {who: 'maat', x: 50}, {who: 'warrelsjaal', x: 80}], caption: 'Achter het meer hield de wereld op.'},
    {decor: 'mist', half: true, cast: [{who: 'maat', x: 50}], say: [{who: 'maat', text: by('maat', {luna: 'Ik zie niks. En ik zie altijd iets.', doemsnor: 'Ik zie niets. Zelfs mijn cape niet.'})}]},
    {decor: 'mistlicht', half: true, caption: '‘Deze kant op…’'},
    {decor: 'mistlicht', cast: [{who: 'warrelsjaal', x: 28}, {who: 'ik', x: 78}], say: [{who: 'warrelsjaal', text: 'Niet doen. Dat is een dwaallicht.'}, {who: 'ik', text: 'Hoe weet jij dat?'}]}
  ], [
    {decor: 'mist', cast: [{who: 'warrelsjaal', x: 50}], say: [{who: 'warrelsjaal', text: '…Gelezen.'}]}
  ]],
  stem: [[
    {decor: 'mistlicht', cast: [{who: 'ik', x: 26}, {who: 'warrelsjaal', x: 74}], caption: by('mistpad', {volg: 'Het lichtje danste vooruit. Drie rondjes om dezelfde struik.', luister: 'Warrel liep voorop. Zonder één keer te twijfelen.', wacht: 'Ze wachtten een uur. De mist wachtte ook.'})},
    {decor: 'mist', half: true, cast: [{who: 'ik', x: 50}], say: [{who: 'ik', text: by('mistpad', {volg: 'Goed. We volgen hem niet meer.', luister: 'Je bent hier eerder geweest.', wacht: 'Goed. We lopen weer.'})}]},
    {decor: 'mist', half: true, cast: [{who: 'warrelsjaal', x: 50}], say: [{who: 'warrelsjaal', text: by('mistpad', {volg: 'Ik zeg niks. Ik denk het heel hard.', luister: 'Ik gok gewoon goed.', wacht: 'Jammer. Ik stond net lekker.'})}]},
    {decor: 'mistlicht', cast: [{who: 'maat', x: 26, feel: 'small'}, {who: 'ik', x: 76}], say: [{who: 'maat', text: 'Horen jullie dat? Het zoemt.'}]}
  ]],
  lichtval: [[
    {decor: 'lantaarn', cast: [{who: 'ik', x: 14}, {who: 'maat', x: 88}], caption: 'Een lantaarn, zo hoog als een huis. Vol kleuren.'},
    {decor: 'lantaarn', half: true, cast: [{who: 'ik', x: 50}], say: [{who: 'ik', text: 'Het rood van de daken. Het groen van het bos.'}]},
    {decor: 'mistlicht', half: true, cast: [{who: 'dwaallicht', x: 50, feel: 'glad'}], say: [{who: 'dwaallicht', text: 'Mooi hè? Allemaal zelf gevangen!'}]},
    {decor: 'lantaarn', cast: [{who: 'dwaallicht', x: 28, big: true}, {who: 'warrelsjaal', x: 82}], say: [{who: 'dwaallicht', text: 'Jullie kleuren kunnen er ook nog wel bij.'}, {who: 'warrelsjaal', text: 'Kijk niet recht in het licht.'}]}
  ]],
  kleuren: [[
    {decor: 'lantaarnstuk', caption: 'De lantaarn brak. En alle kleuren vlogen naar huis.', shout: 'PLING!'},
    {decor: 'lantaarnstuk', half: true, grey: true, cast: [{who: 'dwaallicht', x: 50, feel: 'small'}], say: [{who: 'dwaallicht', text: 'Nu ben ik een lampje zonder licht.'}]},
    {decor: 'bos', half: true, cast: [{who: 'ik', x: 50}], say: [{who: 'ik', text: 'Eéntje mag je houden.'}]}
  ]],
  lampje: [[
    {decor: 'lantaarnstuk', half: true, cast: [{who: 'dwaallicht', x: 50, feel: 'glad'}], say: [{who: 'dwaallicht', text: 'Dank je! Maar dit krijg ik wel op mijn kop.'}]},
    {decor: 'bos', half: true, cast: [{who: 'ik', x: 50}], say: [{who: 'ik', text: 'Bij wie?'}]},
    {decor: 'lantaarnstuk', cast: [{who: 'dwaallicht', x: 30}, {who: 'maat', x: 78}], say: [{who: 'dwaallicht', text: 'Mag ik niet zeggen. Alles moest naar de stad. Daar is het nooit donker.'}]}
  ], [
    {decor: 'bos', half: true, cast: [{who: 'maat', x: 50}], say: [{who: 'maat', text: 'Nooit? Wanneer slapen ze dan?'}]},
    {decor: 'lantaarnstuk', half: true, cast: [{who: 'dwaallicht', x: 50}], say: [{who: 'dwaallicht', text: 'Niet.'}]},
    {decor: 'bos', half: true, cast: [{who: 'warrelsjaal', x: 50, feel: 'small'}], caption: 'Warrel zei niets. Dat was nieuw.'},
    {decor: 'stadver', half: true, caption: 'Achter de heuvel hing een gloed.'},
    {decor: 'stadver', cast: [{who: 'ik', x: 24}, {who: 'warrelsjaal', x: 76}], say: [{who: 'ik', text: 'Dan gaan we naar de stad.'}, {who: 'warrelsjaal', text: 'Je moet daar echt niet heen. Ik meen het.'}]}
  ]]
};

export const choices = {
  licht: {key: 'lamp', ask: 'Wat neem je mee tegen het donker?', options: [
    {id: 'lantaarn', label: 'Lantaarn', cat: 'ik', says: {who: 'warrelsjaal', text: 'Handig. Dan zien ze ons ook eerder.'}},
    {id: 'potje', label: 'Vuurvliegjes', cat: 'ik', says: {who: 'luna', text: 'Ze zijn met z’n zevenen. Ik heb ze namen gegeven.'}},
    {id: 'maansteen', label: 'Maansteen', cat: 'ik', says: {who: 'luna', text: 'Die is van mij. Niet laten vallen. Echt niet.'}}]},
  bosrand: {key: 'maat', ask: 'Wie neem je mee?', options: [
    {id: 'luna', label: 'Luna', help: 'Wijst je bij een baas een kat aan.', cat: 'luna', says: {who: 'luna', text: 'Goed. Dicht bij elkaar blijven. Heel dicht.'}},
    {id: 'doemsnor', label: 'Doemsnor', help: 'Houdt een baas een tijdje tegen.', cat: 'doemsnorvrij', says: {who: 'doemsnorvrij', text: 'Ik word… meegenomen? Uit vrije wil?'}}]},
  koud: {key: 'warm', ask: 'Wat krijgt je maatje aan?', options: [
    {id: 'muts', label: 'Muts', cat: 'maat', says: {who: 'maat', text: by('maat', {luna: 'Hij zakt over mijn ogen. Nu durf ik alles.', doemsnor: 'Een kroon. Van wol. Vooruit dan.'})}},
    {id: 'oorwarmers', label: 'Oorwarmers', cat: 'maat', says: {who: 'maat', text: by('maat', {luna: 'Wat zeg je? O. Lekker stil hier.', doemsnor: 'WAT ZEG JE? ZE ZITTEN GOED.'})}},
    {id: 'das', label: 'Sjaal', cat: 'maat', says: {who: 'maat', text: by('maat', {luna: 'Hij ruikt naar thuis.', doemsnor: 'Mijn cape heeft eindelijk gezelschap.'})}}]},
  mosbaard: {key: 'baard', ask: 'Hij slaapt diep. Wat doe je met zijn baard?', options: [
    {id: 'vlechtjes', label: 'Vlechtjes', cat: 'mosbaard', feel: 'sleeps', says: {who: 'warrelsjaal', text: 'Honderd jaar stoer gestaan. En dan dit.'}},
    {id: 'bloemen', label: 'Bloemen', cat: 'mosbaard', feel: 'sleeps', says: {who: 'maat', text: 'Nu ruikt hij ook lekker.'}},
    {id: 'vogelhuis', label: 'Vogelhuisje', cat: 'mosbaard', feel: 'sleeps', says: {who: 'mosbaard', text: 'Zzz… welkom… thuis… zzz…'}}]},
  rimpel: {key: 'gezicht', ask: 'Rimpel wil iets wat echt van hem is. Wat teken je erbij?', options: [
    {id: 'sproeten', label: 'Sproetjes', cat: 'rimpel', says: {who: 'rimpel', text: 'Stipjes! Net kleine belletjes!'}},
    {id: 'krulsnor', label: 'Krulsnor', cat: 'rimpel', says: {who: 'rimpel', text: 'Ik voel me meteen een stuk wijzer.'}},
    {id: 'wimpers', label: 'Lange wimpers', cat: 'rimpel', says: {who: 'rimpel', text: 'Ik knipper en het gaat waaien!'}}]},
  mist: {key: 'mistpad', ask: 'Wat doe je?', options: [
    {id: 'volg', label: 'Het lichtje volgen', help: 'Het ziet er best gezellig uit.', decor: 'mistlicht'}, {id: 'luister', label: 'Naar Warrel luisteren', help: 'Hij kijkt voor het eerst bang.', cat: 'warrelsjaal'},
    {id: 'wacht', label: 'Blijven staan', help: 'Mist gaat vanzelf weg. Toch?', decor: 'mist'}]},
  kleuren: {key: 'kleurtje', ask: 'Welke kleur mag hij houden?', options: [
    {id: 'roze', label: 'Roze', cat: 'dwaallicht', says: {who: 'dwaallicht', text: 'Ik ben een zonsondergang!'}},
    {id: 'goud', label: 'Goud', cat: 'dwaallicht', says: {who: 'dwaallicht', text: 'Ik glim! Kijk dan! Ik GLIM!'}},
    {id: 'paars', label: 'Paars', cat: 'dwaallicht', says: {who: 'warrelsjaal', text: 'Goede smaak heb jij.'}}]}
};

export const talk = {
  luna: {start: ['Ik zie in het donker. Zeg maar waar.', 'Niet bang zijn. Dat doe ik al.', 'De maan kijkt mee.'], hit: ['Daar zat ze!', 'Zacht geland. Mooi.', 'Ik durfde niet te kijken. Goed?', 'Dat geeft licht.'], miss: ['Iek!', 'O. Dat was een schaduw.'], think: ['Hoor jij dat ook? O. Mijn eigen adem.', 'Kijk eens naar de randen.', 'Stil is ook een geluid.'], last: 'Nog één visje. Ik houd mijn adem in.', won: 'Het is gelukt. Samen!'},
  doemsnorvrij: {start: ['Begin. Alsjeblieft. Zo hoort dat toch?', 'Ik zal niet schreeuwen. Ik probeer het.', 'Toon mij je plan, vriend.'], hit: ['KNIEL! Sorry. Goed gedaan.', 'Een waardige zet.', 'Ik voel… trots? Klopt dat?', 'Voortreffelijk.'], miss: ['Vroeger stond daar straf op.', 'Iedereen maakt fouten. Zelfs ik. Eén keer.'], think: ['Ik oefen op smalltalk. Er is weer vandaag.', 'Het tocht wel, zo zonder masker.', 'Denk als een keizer. Of nee, liever niet.'], last: 'Nog één visje. Geen paniek. DIT IS PANIEK.', won: 'Gewonnen! Is dit het moment voor een knuffel?'},
  warrelsjaal: {start: ['Ik loop hier toevallig.', 'Ik kijk de andere kant op. Ongeveer.', 'Rustig aan. Ik heb geen haast. Nou ja.'], hit: ['Toeval. Alweer.', 'Je leert het nog.', 'Ik zag niks. Goed zo.', 'Hm. Netjes.'], miss: ['Dat had ik je kunnen vertellen.', 'Au. Voor jou dan.'], think: ['Ik heb wel een idee. Nee hoor.', 'Ik denk aan niks. Vooral niet aan de stad.', 'Is het nog ver? Vraag ik voor een ander.'], last: 'Nog één visje. Dat van jou, hè.', won: 'Goed. Door.'},
  mosbaard: {start: ['Rustig… aan…'], hit: ['Er… groeit… alweer… iets…', 'Dat… kriebelt…', 'Honderd… jaar… en… dan… dit…'], miss: ['Haast… is… voor… muggen…', 'Probeer… dat… nog… eens…'], think: ['Neem… de… tijd… Doe… ik… ook…', 'Er… woont… een… merel… in… mijn… oor…'], last: 'Nog… één… visje… Zonde…', won: 'Goed… Ik… ga… zitten… O… Ik… zat… al…'},
  spiegel: {start: ['Ik eerst!'], hit: ['Dat deed ik ook!', 'Jij bent de spiegel!', 'Au, mijn linkerkant!'], miss: ['Haha, mis!'], think: ['Ik denk wat jij denkt.', 'Zit mijn haar goed?'], last: 'Nog één visje!', won: 'Plons.'},
  dwaallicht: {start: ['Volg mij maar!'], hit: ['Hé! Die kleur was van mij!', 'Kom maar hier… nee, dáár!', 'Zie je dat? Vast een kat. Vast!'], miss: ['Hihi! Verdwaald!', 'Zo’n lichtje is toch ook mooi?'], think: ['Deze kant op… deze kant op…', 'Je bent warm! Of koud. Ik weet het niet.'], last: 'Nog één visje, en dan blijf je hier!', won: 'O nee. O nee, o nee. Alles loopt leeg!'}
};

const hier = choice => choice.maat === 'doemsnor' ? 'doemsnorvrij' : 'luna';
export const chapter = {
  id: 3, name: 'Het vreemde licht', map: 'kaart3', high: 2124,
  areas: ['De grijze tuin', 'Het Dwaalbos', 'Het Spiegelmeer', 'De mist'],
  nodes: [
    {area: 0, count: 10, rule: 'grijs', place: 'avond', mate: 'luna', more: {1: {before: 'licht', after: 'kleur'}, 10: {after: 'bosrand'}}},
    {area: 1, count: 10, rule: 'wijzers', place: 'bos', needs: 'bosrand', mate: [hier, 'warrelsjaal'], more: {4: {before: 'verdwaald'}, 7: {before: 'koud'}}},
    {boss: 'mosbaard', name: 'Mosbaard', prize: 'mosbaard', place: 'oudeboom', before: 'mos', after: 'mosbaard', rounds: [{trick: 'klimop'}, {trick: 'klimop', line: 'Dan… groeit… het… harder…'}]},
    {area: 2, count: 10, rule: 'spiegel', place: 'meer', mate: ['warrelsjaal', hier], more: {1: {before: 'meer'}, 6: {before: 'weerspiegeling'}}},
    {boss: 'spiegel', id: 'rimpel', go: 'Versla je spiegelbeeld', name: 'Je spiegelbeeld', prize: 'rimpel', place: 'meer', before: 'uithetwater', after: 'rimpel', rounds: [{trick: 'omgekeerd'}, {trick: 'omgekeerd', line: 'Nu doen we het samen!'}]},
    {area: 3, count: 10, rule: 'mist', place: 'mist', mate: [hier, 'warrelsjaal'], more: {1: {before: 'mist'}, 6: {needs: 'mist', before: 'stem'}}},
    {boss: 'dwaallicht', name: 'Dwaallicht', prize: 'dwaallicht', place: 'lantaarn', final: true, before: 'lichtval', after: ['kleuren', 'lampje'], rounds: [{trick: 'grauw'}, {trick: 'dwaal', line: 'Kom maar kijken! Hier is iets. Echt!'}, {trick: 'nevel', line: 'Dan doe ik alles in de mist!'}]}
  ]
};
