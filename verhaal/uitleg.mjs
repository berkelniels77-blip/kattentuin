// The special rules in words, for the story and for the levels of the main game. title: above the little lesson the first
// time, text: the rule itself, help: a line more, short: beside its picture under the board.
export const rules = {
  cactus: {title: 'Cactussen', text: 'Op een cactus ligt nooit een kat.', short: 'geen kat'},
  stenen: {title: 'Dobbelstenen', text: 'De ogen tellen de katten eromheen.', help: 'Schuin telt ook mee.', short: 'zoveel katten eromheen'},
  kommen: {title: 'Vissenkommen', text: 'Naast elke kom ligt precies één kat.', help: 'Boven, onder, links of rechts. Schuin telt niet.', short: 'één kat ernaast'},
  paarden: {title: 'Paarden', text: 'Een paard telt de katten op één paardensprong.', help: 'Dat is twee vakken vooruit en één opzij. Tik op een paard om te zien waar het heen kan.', short: 'zoveel katten op één sprong'},
  zonnen: {title: 'Zonnen', text: 'Een zon telt de katten op haar schuine stralen.', help: 'De stralen lopen door tot de rand van het bord. Tik op een zon om ze te zien.', short: 'zoveel katten op de stralen'},
  hekken: {title: 'Hekken', text: 'Het getal telt de katten binnen het hek.', short: 'zoveel katten erin'},
  slapers: {title: 'Slaapkop', text: 'Een slapende kat ligt er al, en telt gewoon mee.', help: 'In haar rij, kolom en kleur komt dus geen andere kat.', short: 'telt al mee'},
  ruzie: {title: 'Ruzie', text: 'Katten blijven ook een paardensprong uit elkaar.', help: 'Dat is twee vakken vooruit en één opzij, zoals het paard bij schaken.', short: 'geen paardensprong'},
  leeg: {title: 'Eén kleur te veel', text: 'Eén kleur blijft leeg.', help: 'Zoek uit welke. Alle andere kleuren hebben gewoon één kat.', short: 'één kleur blijft leeg'},
  molen: {title: 'Draaibord', text: 'Na elke kat draait het bord een kwartslag.', help: 'Verder verandert er niets: alles draait mee.', short: 'het bord draait'},
  stukken: {title: 'In stukken', text: 'Een stippellijn verbindt twee stukken van één kleur.', help: 'Samen hebben ze één kat.', short: 'samen één kat'},
  rondom: {title: 'Zonder randen', text: 'Links raakt rechts, en boven raakt onder.', help: 'Een kat aan de rand raakt dus ook de overkant.', short: 'de randen raken elkaar'},
  grijs: {title: 'Zonder kleur', text: 'Elke kat brengt haar kleur terug.', help: 'De kleuren zijn weg, maar de vakken zijn er nog: kijk naar de randen.', short: 'een kat brengt kleur'},
  wijzers: {title: 'Wegwijzers', text: 'Een wegwijzer wijst altijd naar een kat.', help: 'Die kan dichtbij liggen, maar ook ver weg. Tik op een bordje om te zien waar het heen wijst.', short: 'wijst naar een kat'},
  spiegel: {title: 'Spiegelwater', text: 'Elke kat heeft een spiegelbeeld schuin aan de overkant.', help: 'Wat jij aan de ene kant zet, komt vanzelf ook aan de overkant.', short: 'alles in spiegelbeeld'},
  mist: {title: 'Mist', text: 'Rond elke kat die je vindt, trekt de mist op.', help: 'In de mist zie je geen kleuren. Begin waar het helder is.', short: 'een kat verjaagt de mist'},
  muizen: {title: 'Muizen', text: 'Een muis telt de stappen tot de eerste kat.', help: 'Dichterbij zit er dus geen. Schuin telt ook als één stap. Tik op een muis om te zien hoe ver zij kijkt.', short: 'stappen tot een kat'},
  leugens: {title: 'Een leugenaar', text: 'Eén muis liegt. De rest spreekt de waarheid.', help: 'Zoek uit wie er liegt: haar getal klopt niet.', short: 'één muis liegt'},
  draden: {title: 'Draden', text: 'Op elke draad zit precies één kat.', help: 'Zit er een kat op een draad, dan gaan de lampjes uit.', short: 'één kat op elke draad'},
  beelden: {title: 'Sterrenbeelden', text: 'Het getal telt de katten op het sterrenbeeld.', help: 'Volg de lijn van ster naar ster.', short: 'zoveel katten op de sterren'},
  lampen: {title: 'Lampen uit', text: 'Elke kat doet de lampen om zich heen uit.', help: 'Dat scheelt jou de kruisjes. Kijk goed waar nog licht brandt.', short: 'een kat doet lampen uit'},
  dubbel: {title: 'Alles dubbel', text: 'Twee katten in elke rij, kolom en kleur.', help: 'Raken doen ze elkaar nog steeds niet.', short: 'twee per rij, kolom en kleur'},
  gaten: {title: 'Een andere vorm', text: 'Een bord hoeft niet vierkant te zijn.', help: 'In elke rij en kolom ligt nog steeds één kat.'}
};
