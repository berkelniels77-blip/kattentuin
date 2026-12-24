// The story: who says what, in which order, and what is special about each puzzle. No screen in here (verhaal.mjs) and
// no puzzles (puzzels.mjs, puzzels3.mjs). Chapter 1 and 2 are here, the others in deel3.mjs to deel5.mjs. Every sentence
// is in ../language.js too, or in taal.js; tools/test-story.mjs checks that nothing is missing.
import * as deel3 from './deel3.mjs';
import * as deel4 from './deel4.mjs';
import * as deel5 from './deel5.mjs';

export const CAST = {
  ik: {fur: '#f4a94a'},   // whoever you are now (rol.mjs)
  warrel: {name: 'Warrel', fur: '#a88be0', voice: 55}, warrelsjaal: {name: 'Warrel', fur: '#a88be0', voice: 55}, mochi: {name: 'Mochi', fur: '#fff6e8', voice: 74},
  peperkoek: {name: 'Peperkoekkat', fur: '#c4813f', voice: 69}, roetsnor: {name: 'Roetsnor', fur: '#45424c', voice: 48}, schildwacht: {name: 'Schildwacht', fur: '#f3b04f', voice: 58},
  vonkpoot: {name: 'Vonkpoot', fur: '#b7b1bd', voice: 67}, spreukpoot: {name: 'Spreukpoot', fur: '#4c4152', voice: 64}, doemsnor: {name: 'Keizer Doemsnor', fur: '#8f9ba3', voice: 43},
  doemsnorvrij: {name: 'Doemsnor', fur: '#c9c4cf', voice: 60}, luna: {name: 'Luna', fur: '#cbbdf2', voice: 71}, miso: {name: 'Miso', fur: '#ffdd9a', voice: 69}, pixel: {name: 'Pixel', fur: '#5b5661', voice: 66}, kaneel: {name: 'Kaneel', fur: '#e0a06a', voice: 70}, mint: {name: 'Mint', fur: '#a9dfc6', voice: 72}
};

// The comics. A picture: decor (decor.mjs), who is in it (x: where, in percent), what they say and what the storyteller
// says. half: two of these next to each other. feel: glad, small (a fright), dozy for a moment, or sleeps. grey: without
// colours. past: long ago. cover: the front of a chapter. A comic is a list of pictures, or a list of pages with pictures.
// who 'maat' is the friend you took along (chapter 3), 'spiegel' your own cat in the water. A text can depend on something
// you chose (kies.mjs).
export const strips = {
  begin: [
    {decor: 'tuin', cast: [{who: 'ik', x: 50, feel: 'dozy'}], say: [{who: 'ik', text: 'Goedemorgen… Hé. Waar is iedereen?'}]},
    {decor: 'spoor', half: true, caption: 'Alle kussens zijn leeg. En overal staan zwarte pootafdrukken.'},
    {decor: 'hek', half: true, cast: [{who: 'warrel', x: 54}], say: [{who: 'warrel', text: 'Ik was het niet.'}]},
    {decor: 'spoor', cast: [{who: 'ik', x: 22}, {who: 'warrel', x: 78}], say: [{who: 'ik', text: 'Help je mij zoeken?'}, {who: 'warrel', text: 'Ik help je níét. Ik loop toevallig dezelfde kant op.'}]}
  ],
  bloempot: [
    {decor: 'pot', cast: [{who: 'mochi', x: 50, up: 10, feel: 'small'}], caption: 'Die bloempot heeft oren.'},
    {decor: 'pot', half: true, cast: [{who: 'mochi', x: 50, up: 41}], say: [{who: 'mochi', text: 'Is hij weg?'}]},
    {decor: 'hek', half: true, cast: [{who: 'ik', x: 50}], say: [{who: 'ik', text: 'Mochi! Wie is weg?'}]},
    {decor: 'kruimels', cast: [{who: 'mochi', x: 24}, {who: 'warrel', x: 80}], say: [{who: 'mochi', text: 'Alles werd zwart en iedereen was weg. Volg de kruimels van Peperkoekkat!'}, {who: 'warrel', text: 'Handig, zo’n kat van koek.'}]}
  ],
  splitsing: [
    {decor: 'splitsing', cast: [{who: 'ik', x: 24}, {who: 'warrel', x: 78}], say: [{who: 'ik', text: 'Het spoor gaat twee kanten op.'}, {who: 'warrel', text: 'Kies jij maar. Dan is het jouw schuld.'}]}
  ],
  roet: [
    {decor: 'stookhok', cast: [{who: 'peperkoek', x: 30, feel: 'small'}, {who: 'ik', x: 76}], say: [{who: 'peperkoek', text: 'Eindelijk! Ik had bijna mijn eigen oor opgegeten.'}]},
    {decor: 'wolk', half: true, caption: 'Achter de deur klinkt een enorme nies.', shout: 'HATSJOE!'},
    {decor: 'stookhok', half: true, cast: [{who: 'roetsnor', x: 50, big: true}], say: [{who: 'roetsnor', text: 'Ga weg! Of ik blaas alles zwart!'}]},
    {decor: 'stookhok', cast: [{who: 'warrel', x: 22}, {who: 'roetsnor', x: 76}], say: [{who: 'warrel', text: 'Hij is van roet. Niet aaien.'}, {who: 'roetsnor', text: 'Ik blaas, hoor!'}]}
  ],
  schoorsteen: [
    {decor: 'stookhok', half: true, cast: [{who: 'roetsnor', x: 50, feel: 'dozy'}], say: [{who: 'roetsnor', text: 'Stop maar. Mijn roet is op.'}]},
    {decor: 'stookhok', half: true, cast: [{who: 'ik', x: 50}], say: [{who: 'ik', text: 'Waarom deed je dit?'}]},
    {decor: 'kasteel', cast: [{who: 'roetsnor', x: 50}], say: [{who: 'roetsnor', text: 'Het moest van Keizer Doemsnor. Hij heeft mijn schoorsteen! En jouw vrienden zitten in zijn kasteel.'}]},
    {decor: 'dak', cast: [{who: 'ik', x: 24}, {who: 'warrelsjaal', x: 76}], say: [{who: 'ik', text: 'Dan gaan we daarheen.'}, {who: 'warrelsjaal', text: 'Ik moet daar toevallig ook zijn. En het is koud, vandaar die sjaal.'}]}
  ],
  poort: [
    {decor: 'kasteel', cast: [{who: 'ik', x: 34}, {who: 'warrelsjaal', x: 66}], caption: 'Het IJzeren Kasteel.'},
    {decor: 'poort', half: true, cast: [{who: 'schildwacht', x: 50}], say: [{who: 'schildwacht', text: 'Halt! Hier komt niemand langs.'}]},
    {decor: 'poort', half: true, cast: [{who: 'ik', x: 50}], say: [{who: 'ik', text: 'Ook niet met een puzzel?'}]},
    {decor: 'poort', cast: [{who: 'schildwacht', x: 70}, {who: 'warrelsjaal', x: 22}], say: [{who: 'schildwacht', text: '…Is het een moeilijke? Goed dan. Vier puzzels, en maar twee visjes. Regels zijn regels.'}]}
  ],
  kerker: [
    {decor: 'poortopen', cast: [{who: 'schildwacht', x: 50, feel: 'glad'}], say: [{who: 'schildwacht', text: 'Dat was het leukste wat ik in jaren heb gedaan. Loop maar door.'}]},
    {decor: 'kerker', half: true, cast: [{who: 'vonkpoot', x: 50}], say: [{who: 'vonkpoot', text: 'Psst! Hier! Ik kan vuur maken!'}]},
    {decor: 'kerker', half: true, cast: [{who: 'spreukpoot', x: 50}], say: [{who: 'spreukpoot', text: 'Psst! Nee, hier! Ik kan toveren!'}]},
    {decor: 'gang', cast: [{who: 'warrelsjaal', x: 74}, {who: 'ik', x: 26}], say: [{who: 'warrelsjaal', text: 'Kunnen ze ook allebei zachtjes doen?'}]}
  ],
  vrijVonkpoot: [
    {decor: 'gang', cast: [{who: 'vonkpoot', x: 30, feel: 'glad'}, {who: 'spreukpoot', x: 76}], say: [{who: 'vonkpoot', text: 'Vrij! Straks help ik jou. Beloofd.'}, {who: 'spreukpoot', text: 'En ik dan?'}]}
  ],
  vrijSpreukpoot: [
    {decor: 'gang', cast: [{who: 'spreukpoot', x: 30, feel: 'glad'}, {who: 'vonkpoot', x: 76}], say: [{who: 'spreukpoot', text: 'Sim sala miauw! Vrij! Straks help ik jou.'}, {who: 'vonkpoot', text: 'En ik dan?'}]}
  ],
  troon: [
    {decor: 'troon', cast: [{who: 'doemsnor', x: 50, big: true}], say: [{who: 'doemsnor', text: 'Wie durft mijn kasteel binnen te komen?'}]},
    {decor: 'gang', half: true, cast: [{who: 'ik', x: 50}], say: [{who: 'ik', text: 'Ik. En ik wil mijn vrienden terug.'}]},
    {decor: 'troon', half: true, cast: [{who: 'doemsnor', x: 50}], say: [{who: 'doemsnor', text: 'Nee! Ze blijven hier. Voor altijd. Net als ik.'}]},
    {decor: 'gang', cast: [{who: 'warrelsjaal', x: 70}, {who: 'ik', x: 26}], say: [{who: 'warrelsjaal', text: 'Dat laatste klonk een beetje verdrietig.'}]}
  ],
  masker: [
    {decor: 'troon', cast: [{who: 'doemsnor', x: 50, feel: 'small', cracks: 3}], shout: 'KRAK!'},
    {decor: 'troon', half: true, cast: [{who: 'doemsnorvrij', x: 50, feel: 'small'}], say: [{who: 'doemsnorvrij', text: 'Kijk niet zo naar me.'}]},
    {decor: 'tuin', half: true, caption: '‘Elke avond hoorde ik jullie lachen. Niemand heeft mij ooit uitgenodigd.’'},
    {decor: 'troon', cast: [{who: 'warrelsjaal', x: 24}, {who: 'doemsnorvrij', x: 76}], say: [{who: 'warrelsjaal', text: 'Kom dan maar mee. Maar ik zit bij het raam.'}]}
  ],
  thuis: [
    {decor: 'avond', cast: [{who: 'mochi', x: 14, feel: 'glad'}, {who: 'peperkoek', x: 32, feel: 'glad'}, {who: 'ik', x: 50, feel: 'glad'}, {who: 'roetsnor', x: 68, feel: 'glad'}, {who: 'vonkpoot', x: 86, feel: 'glad'}], caption: 'Die avond is de tuin weer vol.'},
    {decor: 'avond', half: true, cast: [{who: 'doemsnorvrij', x: 50}], say: [{who: 'doemsnorvrij', text: 'Is dit nou gezellig?'}]},
    {decor: 'avond', half: true, cast: [{who: 'warrelsjaal', x: 50}], say: [{who: 'warrelsjaal', text: 'Wen er maar niet aan.'}]},
    {decor: 'licht', cast: [{who: 'luna', x: 26, feel: 'small'}], say: [{who: 'luna', text: 'Jongens? Zien jullie dat licht ook?'}], caption: 'Wordt vervolgd…', low: true}
  ]
};

// A question at the end of a comic. What you choose stays with your save.
export const choices = {
  splitsing: {key: 'route', ask: 'Welke kant ga je op?', options: [
    {id: 'dak', label: 'Over het dak', help: 'Koud en vol sneeuw.', decor: 'dak'}, {id: 'kelder', label: 'Door de kelder', help: 'Donker, met een lamp die zwaait.', decor: 'kelder'}]},
  kerker: {key: 'helper', ask: 'Wie bevrijd je eerst? Die helpt je straks bij de keizer.', options: [
    {id: 'vonkpoot', label: 'Vonkpoot', help: 'Brandt foute vakjes weg.', cat: 'vonkpoot'}, {id: 'spreukpoot', label: 'Spreukpoot', help: 'Tovert een kat op zijn plek.', cat: 'spreukpoot'}]}
};

// The first two chapters. nodes: where each puzzle is on the map, in percent, and the boss at the end. before: the comic
// that comes first. rule: what is special on the board. mate: who looks over the edge. prize: the cat you get (gifts.mjs).
// line: what a boss says when a round begins. helper: which choice says who helps you once in every round.
const route = choice => 'kelder' === choice.route ? 'kelder' : 'dak';
export const chapters = [
  {
    id: 1, name: 'De stille tuin', map: 'kaart1',
    nodes: [
      {id: '1-1', at: [15, 91], before: 'begin', mate: 'warrel', rule: 'roet'}, {id: '1-2', at: [39, 94], mate: 'warrel', rule: 'roet'}, {id: '1-3', at: [63, 90], mate: 'warrel', rule: 'roet'}, {id: '1-4', at: [85, 81], mate: 'warrel', rule: 'roet', after: 'bloempot'},
      {id: '1-5', at: [66, 71], before: 'splitsing', mate: 'warrel', rule: route, board: choice => '1-5-' + route(choice)}, {id: '1-6', at: [41, 72], mate: 'warrel', rule: route, board: choice => '1-6-' + route(choice)}, {id: '1-7', at: [16, 65], mate: 'warrel', rule: route, board: choice => '1-7-' + route(choice)},
      {id: '1-8', at: [24, 49], mate: 'warrel', rule: route, board: choice => '1-8-' + route(choice)}, {id: '1-9', at: [52, 47], mate: 'warrel', rule: route, board: choice => '1-9-' + route(choice)},
      {id: '1-baas', at: [66, 21], before: 'roet', after: 'schoorsteen', boss: 'roetsnor', name: 'Roetsnor', prize: 'warrelsjaal', final: true, rounds: [{board: '1-baas', trick: 'roet'}]}
    ]
  },
  {
    id: 2, name: 'Het IJzeren Kasteel', map: 'kaart2',
    nodes: [
      {id: '2-1', at: [16, 92], before: 'poort', mate: 'schildwacht', rule: 'streng', lives: 2}, {id: '2-2', at: [41, 95], mate: 'schildwacht', rule: 'streng', lives: 2}, {id: '2-3', at: [66, 92], mate: 'schildwacht', rule: 'streng', lives: 2}, {id: '2-4', at: [86, 82], mate: 'schildwacht', rule: 'streng', lives: 2, after: 'kerker'},
      {id: '2-5', at: [66, 71], needs: 'kerker', mate: choice => choice.helper || 'vonkpoot', rule: 'ketting'}, {id: '2-6', at: [40, 71], mate: choice => choice.helper || 'vonkpoot', rule: 'ketting', after: choice => choice.helper === 'spreukpoot' ? 'vrijSpreukpoot' : 'vrijVonkpoot'},
      {id: '2-7', at: [15, 63], mate: choice => choice.helper === 'spreukpoot' ? 'vonkpoot' : 'spreukpoot', rule: 'ketting'}, {id: '2-8', at: [27, 48], mate: choice => choice.helper === 'spreukpoot' ? 'vonkpoot' : 'spreukpoot', rule: 'ketting'}, {id: '2-9', at: [58, 46], mate: choice => choice.helper === 'spreukpoot' ? 'vonkpoot' : 'spreukpoot', rule: 'ketting'},
      {id: '2-baas', at: [50, 21], before: 'troon', after: ['masker', 'thuis'], boss: 'doemsnor', name: 'Keizer Doemsnor', prize: 'doemsnorvrij', final: true, helper: 'helper',
        rounds: [{board: '2-baas-1', trick: 'ketting', line: 'Kniel voor mijn kettingen!'}, {board: '2-baas-2', trick: 'draai', line: 'Mijn kettingen! Dan draai ik alles om!'}, {board: '2-baas-3', trick: 'kleur', line: 'Genoeg! Kleuren, gehoorzaam mij!'}]}
    ]
  }
];

// The other chapters are written down shorter: rows of ten puzzles with a rule and a place of their own, and bosses in
// between. Here they become places on a long map, from the bottom to the top. more: what is different about the first,
// second… puzzle of a row. friends: for every puzzle somebody else behind the board.
const row = {boss: [[15, 478], [39, 492], [63, 474], [85, 428], [66, 380], [41, 384], [17, 350], [22, 276], [47, 252], [73, 230]], plain: [[15, 478], [39, 492], [63, 470], [84, 420], [66, 362], [40, 350], [17, 300], [24, 232], [48, 180], [74, 118]]};
function unfold({id, name, map, high, areas, nodes: list}) {
  const chapter = {id, name, map, high, nodes: [], areas: []}, top = area => high - 44 - (area + 1) * 520;
  let area = 0, number = 0;
  list.forEach((item, k) => {
    const at = (x, y, side = area % 2) => [side ? 100 - x : x, (top(area) + y) / high * 100];
    if (item.boss) {
      const own = id + '-' + (item.id || item.boss), two = list.slice(k - 1, k + 2).filter(other => other.boss).length > 1;
      // Two bosses right after each other stand beside each other.
      return chapter.nodes.push({mate: item.boss, helper: 'maat', ...item, id: own, at: two ? at(item.final ? 70 : 29, item.final ? 74 : 142, 0) : at(50, 118), rounds: item.rounds.map((round, i) => ({...round, board: own + '-' + (i + 1)}))});
    }
    area = item.area;
    chapter.areas.push({name: areas[area], from: number + 1, to: number + item.count, at: (top(area) + 520 + 24) / high * 100});
    const mates = item.mate ? [item.mate].flat() : null, seats = list[k + 1]?.boss ? row.boss : row.plain;
    for (let i = 0; i < item.count; i++) {
      const friend = item.friends?.[i % item.friends.length];
      chapter.nodes.push({id: id + '-' + ++number, at: at(...seats[i]), rule: item.rule, place: item.place, first: !i, needs: item.needs, mate: friend || mates[i % mates.length], ...(friend && talk[friend + 'vriend'] ? {talk: friend + 'vriend'} : {}), ...item.more?.[i + 1]});
    }
  });
  return chapter;
}

// One line above the board.
export const rules = {
  roet: {text: 'Bij een zwarte pootafdruk ligt nooit een kat.'}, dak: {text: 'Bij één van de drie kruimels ligt een kat.', help: 'Tik op de sneeuw om hem weg te vegen. Bij één van de drie kruimels ligt een kat.'},
  kelder: {text: 'Bij één van de drie kruimels ligt een kat.', help: 'De lamp zwaait, dus onthoud de kleuren. Bij een gevonden kat blijft het licht. Bij één van de drie kruimels ligt een kat.'},
  streng: {text: 'De Schildwacht is streng: je hebt maar twee visjes.'}, ketting: {text: 'Elke kat die je vindt breekt twee kettingen.'},
  // From chapter 3 on; a board can have two of them at the same time. title: above the little lesson the first time.
  grijs: {title: 'Zonder kleur', text: 'Elke kat brengt haar kleur terug.', help: 'De kleuren zijn weg, maar de vakken zijn er nog: kijk naar de randen.'},
  wijzers: {title: 'Wegwijzers', text: 'Een wegwijzer wijst altijd naar een kat.', help: 'Die kan dichtbij liggen, maar ook ver weg. Tik op een bordje om te zien waar het heen wijst.'},
  spiegel: {title: 'Spiegelwater', text: 'Elke kat heeft een spiegelbeeld aan de overkant.', help: 'Wat jij aan de ene kant zet, komt vanzelf ook aan de overkant.'},
  mist: {title: 'Mist', text: 'Rond elke kat die je vindt, trekt de mist op.', help: 'In de mist zie je geen kleuren. Begin waar het helder is.'},
  muizen: {title: 'Muizen', text: 'Een muis telt de stappen tot de eerste kat.', help: 'Dichterbij zit er dus geen. Schuin telt ook als één stap. Tik op een muis om te zien hoe ver zij kijkt.'},
  draden: {title: 'Draden', text: 'Op elke draad zit precies één kat.', help: 'Zit er een kat op een draad, dan gaan de lampjes uit.'},
  leugens: {title: 'Een leugenaar', text: 'Eén muis liegt. De rest spreekt de waarheid.', help: 'Zoek uit wie er liegt: haar getal klopt niet.'},
  lampen: {title: 'Lampen uit', text: 'Elke kat doet de lampen om zich heen uit.', help: 'Dat scheelt jou de kruisjes. Kijk goed waar nog licht brandt.'},
  gaten: {title: 'Gaten', text: 'Waar geen wolk hangt, ligt geen kat.', help: 'Het bord heeft een andere vorm, maar in elke rij en kolom ligt nog steeds één kat.'},
  dubbel: {title: 'Alles dubbel', text: 'Twee katten in elke rij, kolom en kleur.', help: 'Raken doen ze elkaar nog steeds niet. Op een schroeiplek ligt nooit een kat.'},
  beelden: {title: 'Sterrenbeelden', text: 'Het getal telt de katten op het sterrenbeeld.', help: 'Volg de lijn van ster naar ster.'},
  alles: {title: 'Alles door elkaar', text: 'Alles wat je onderweg hebt geleerd, twee tegelijk. En af en toe valt er een ster: vang hem!'},
  'baas-klimop': {text: 'Klimop groeit over het bord. Veeg het weg!'}, 'baas-omgekeerd': {text: 'Na elke kat klapt het bord in spiegelbeeld.'},
  'baas-grauw': {text: 'Hij vangt steeds de kleur van twee vakken.'}, 'baas-dwaal': {text: 'Zijn lichtjes liegen: daar zit nooit een kat.'}, 'baas-nevel': {text: 'Na elke kat trekt de mist dicht. Even wachten helpt.'},
  'baas-koffie': {text: 'Zijn drankjes druipen over het bord. Veeg maar op.'}, 'baas-haast': {text: 'Vind snel een kat, anders gaat er een kop overheen.'},
  'baas-formulier': {text: 'Papierwerk! Eén tik stempelt, nog een tik scheurt.'}, 'baas-lint': {text: 'Steeds gaat er een rij of kolom even dicht.'}, 'baas-stil': {text: 'Geen trucs meer. Hij vertelt.'},
  'baas-onweer': {text: 'Het is donker. Kijk goed bij elke flits.'}, 'baas-inslag': {text: 'De bliksem brandt kruisjes weg, maar nooit een kat.'},
  'baas-gaatjes': {text: 'Er vallen gaten in het bord. Ze gaan vanzelf weer dicht.'}, 'baas-leegte': {text: 'Steeds verdwijnt er een hele kleur. Even geduld.'}, 'baas-verslind': {text: 'Alles verdwijnt. Maar je bent niet alleen.'},
  'baas-net': {text: 'Ze gooit netten. Tik ze door, of wacht even.'}, 'baas-sterrenstof': {text: 'Sterrenstof geeft alles een andere kleur.'}, 'baas-koepel': {text: 'Na elke kat draait de koepel, en het bord draait mee.'},
  'baas-roet': {text: 'Hij blaast roet over het bord. Tik het weg!'}, 'baas-ketting': {text: 'Hij gooit kettingen. Na een tijdje breken ze.'}, 'baas-draai': {text: 'Na elke kat draait hij het bord.'}, 'baas-kleur': {text: 'Na elke kat verandert hij de kleuren.'}
};
// What the one behind the board says: at the start, at a cat, at a mistake and while you think.
export const talk = {
  warrel: {start: ['Ik kijk alleen maar.', 'Schiet op, ik heb het druk.', 'Doe maar alsof ik er niet ben.'], hit: ['Toeval.', 'Niet slecht. Voor jou.', 'Hm. Oké.', 'Dat had ik ook gezien.'], miss: ['Ik zei niks.', 'Dat ging lekker.', 'Zullen we ruilen?'], think: ['Ik weet het al, hoor.', 'Neem je tijd. Of niet.', 'Hmpf.'], last: 'Nog één visje. Ik zeg het maar.', won: 'Oké, dat was best goed.'},
  schildwacht: {start: ['Regels zijn regels.', 'Ik let goed op.', 'Begin maar.'], hit: ['Correct.', 'Volgens de regels.', 'Goedgekeurd!'], miss: ['Fout! Genoteerd.', 'Dat mag niet.'], think: ['Neem de tijd. Ik sta hier toch.', 'Spannend!', 'Mag ik een hint geven? Nee.'], last: 'Nog één fout en je begint opnieuw!', won: 'Er gaat een grendel open.'},
  vonkpoot: {start: ['Haal me hieruit!', 'Ik sta al te springen!'], hit: ['Vonk!', 'Daar gaat een ketting!', 'Yes!'], miss: ['Au, heet!', 'Oeps!'], think: ['Kan ik niet gewoon iets opblazen?', 'Tik, tik, tik…'], last: 'Voorzichtig nu!', won: 'De sloten smelten!'},
  spreukpoot: {start: ['Ik voelde al dat je kwam.', 'De sterren staan goed.'], hit: ['Magisch!', 'Zoals voorspeld.', 'Sim sala miauw!'], miss: ['Dat stond niet in mijn boek.', 'Verkeerde spreuk.'], think: ['Ik zie iets… Nee, toch niet.', 'Sst, ik lees de sterren.'], last: 'Mijn bol wordt donker…', won: 'De deur zweeft open!'},
  roetsnor: {start: ['Zwart is ook een kleur!', 'Kom maar op!'], hit: ['Hatsjoe!', 'Pffffff!', 'Zie je nu nog iets?', 'Alles zwart!', 'Mijn longen…'], miss: ['Ha! Mis!', 'Kuch kuch, haha!'], think: ['Ik heb nog genoeg roet.', 'Kriebelt het al?'], last: 'Nog één visje, en je bent roet!', won: 'Oké, oké! Ik geef op!'},
  doemsnor: {start: ['Kniel voor mijn kettingen!'], hit: ['Vast zit je!', 'IJzer wint altijd!', 'Mijn kasteel, mijn regels!'], miss: ['Zwak!', 'Zo wordt het nooit wat.'], think: ['Geef het op.', 'Ik heb alle tijd. Niemand wacht op mij.'], last: 'Dit is het einde!', won: 'Nee… mijn masker!'}
};
// Warrel never helps. But when you have one fish left at the first boss, he happens to drop one.
export const dropped = 'Die liet ik vallen. Per ongeluk.';
// In the last fight everybody helps.
export const {crowd} = deel5;

for (const part of [deel3, deel4, deel5]) {
  Object.assign(CAST, part.cast); Object.assign(strips, part.strips); Object.assign(choices, part.choices); Object.assign(talk, part.talk);
  chapters.push(unfold(part.chapter));
}
for (const chapter of chapters) {
  let number = 0;
  for (const node of chapter.nodes) { node.chapter = chapter; if (!node.boss) node.number = ++number; }
}
export const nodes = chapters.flatMap(chapter => chapter.nodes);
// The comics in the order in which you read them. Where it depends on whom you set free, both have a place.
export const order = new Map([...new Set(nodes.flatMap(({before, after}) => [before, after].flat()).flatMap(id => typeof id === 'function' ? ['vonkpoot', 'spreukpoot'].map(helper => id({helper})) : id || []))].map((id, i) => [id, i]));
export const pagesOf = id => Array.isArray(strips[id][0]) ? strips[id] : [strips[id]];
export const boardOf = (node, choice, round = 0) => node.rounds ? node.rounds[round].board : typeof node.board === 'function' ? node.board(choice) : node.id;
export const valueOf = (value, choice) => typeof value === 'function' ? value(choice) : value;
// Who a name stands for: the friend you took along in chapter 3 has another name for everybody.
export const whoIs = (who, choice) => who === 'maat' ? choice.maat === 'doemsnor' ? 'doemsnorvrij' : 'luna' : who;
