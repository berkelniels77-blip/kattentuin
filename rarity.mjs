// How rare a cat is: five steps, each with its own colour (basis.css), and a series of its own for the cats you only
// get in a certain country (travel.mjs). Only for show and for the order of your collection; it changes no price and
// no chance. A new cat that is not in this list is "Zeldzaam".
export const RARITIES = {
  gewoon: {label: 'Gewoon', rank: 0},
  ongewoon: {label: 'Ongewoon', rank: 1},
  zeldzaam: {label: 'Zeldzaam', rank: 2},
  episch: {label: 'Episch', rank: 3},
  legendarisch: {label: 'Legendarisch', rank: 4},
  reis: {label: 'Reisserie', rank: 5},
  // Not for sale and not in the pass: everybody had to win it together (vuurpijl.mjs).
  samen: {label: 'Samen gewonnen', rank: 6}
};
const cats = {
  gewoon: ['miso', 'pixel'],
  ongewoon: ['mochi', 'luna', 'belletje', 'peperkoek', 'vonkpoot', 'oliebol', 'sterretjes', 'fiches', 'bewijsbordjes'],
  zeldzaam: ['kaneel', 'mint', 'warrel', 'sneeuwpop', 'rinkel', 'schildwacht', 'mosbaard', 'rimpel', 'appelflap', 'vuurwerk', 'knalplof', 'zuurstokken', 'croupier', 'kaartflip', 'distel', 'kappertje', 'zaklamp'],
  episch: ['parel', 'aurora', 'saffier', 'notenkraker', 'kerstengel', 'pegel', 'roetsnor', 'donderstaart', 'spreukpoot', 'carbid', 'feestbeest', 'oudejaarstuin', 'middernachtfeest', 'warrelsjaal', 'dwaallicht', 'espresso', 'stempel', 'warreluitvinder', 'donderstaartwolk', 'jackpot', 'pokerface', 'casinostraat', 'jackpotfeest', 'cadeauknal', 'butler', 'placebo', 'seance', 'weduwe', 'schim', 'stormnacht', 'zaakgesloten'],
  legendarisch: ['nova', 'pompoenpoot', 'doemsnor', 'kerstman', 'vadertijd', 'kat2027', 'doemsnorvrij', 'casinobaas', 'gelukskat', 'niemand', 'sterre', 'iemand', 'restjes', 'haarbal', 'baron'],
  samen: ['capibara'],
  reis: ['delfje', 'wafel', 'leeuw', 'pretzel', 'baguette', 'skipoot', 'berenmuts']
};
const byCat = Object.fromEntries(Object.entries(cats).flatMap(([rarity, ids]) => ids.map(id => [id, rarity])));
export function rarityOf(id) {
  // A style (warrel-piraat) is as rare as its cat.
  const cat = String(id).replace(/^pass-/, ''), key = byCat[cat] || byCat[cat.split('-')[0]] || 'zeldzaam';
  return {key, ...RARITIES[key]};
}
