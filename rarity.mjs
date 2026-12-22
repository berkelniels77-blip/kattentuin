// How rare a cat is: five steps, each with its own colour (tuin.css). Only for show and for the order of your
// collection; it changes no price and no chance. A new cat that is not in this list is "Zeldzaam".
export const RARITIES = {
  gewoon: {label: 'Gewoon', rank: 0},
  ongewoon: {label: 'Ongewoon', rank: 1},
  zeldzaam: {label: 'Zeldzaam', rank: 2},
  episch: {label: 'Episch', rank: 3},
  legendarisch: {label: 'Legendarisch', rank: 4}
};
const cats = {
  gewoon: ['miso', 'pixel'],
  ongewoon: ['mochi', 'luna', 'belletje', 'peperkoek', 'vonkpoot'],
  zeldzaam: ['kaneel', 'mint', 'warrel', 'sneeuwpop', 'rinkel', 'schildwacht'],
  episch: ['parel', 'aurora', 'saffier', 'notenkraker', 'kerstengel', 'pegel', 'roetsnor', 'donderstaart', 'spreukpoot'],
  legendarisch: ['nova', 'pompoenpoot', 'doemsnor', 'kerstman']
};
const byCat = Object.fromEntries(Object.entries(cats).flatMap(([rarity, ids]) => ids.map(id => [id, rarity])));
export function rarityOf(id) {
  const key = byCat[String(id).replace(/^pass-/, '')] || 'zeldzaam';
  return {key, ...RARITIES[key]};
}
