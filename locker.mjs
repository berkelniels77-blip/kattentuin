// How your cats are kept: every cat has one place on one shelf, and everything it can wear is a style on that place.
// So there can be hundreds of cats and the locker still shows a few shelves with one of them open. Only what the shelves
// hold is in this file; app.js draws them.
//
// A new Battlepass? Its cats get a line in `families`. A new style? A line in `styles` and assets/skin-<cat>-<style>.svg.
// tools/test-locker.mjs tells what is missing.

import {provinceStyles} from './provinces.mjs';

// start: the first day of the Battlepass; the season follows from it. A shelf without a start is there all year.
// secret: you could get it on one day only, so it only counts on the shelf of whoever has it.
// Cats of the Battlepass, the story and New Year are called pass-<id> in the game, the others just <id>.
export const families = [
  {id: 'tuin', name: 'Tuinkatten', cats: ['miso', 'pixel', 'mochi', 'luna', 'kaneel', 'mint', 'parel', 'nova', 'aurora', 'saffier']},
  {id: 'reis', name: 'Reiskatten', cats: ['delfje', 'wafel', 'leeuw', 'pretzel', 'baguette', 'skipoot', 'berenmuts']},
  {id: 'verhaal', name: 'Verhaalkatten', cats: ['pass-mosbaard', 'pass-rimpel', 'pass-dwaallicht', 'pass-espresso', 'pass-stempel', 'pass-niemand', 'pass-sterre']},
  {id: 'pompoen', name: 'Pompoenen', start: '2026-11-02', cats: ['pass-pompoenpoot']},
  {id: 'helden', name: 'Helden', start: '2026-12-14', cats: ['pass-vonkpoot', 'pass-schildwacht', 'pass-donderstaart', 'pass-spreukpoot', 'pass-doemsnor']},
  {id: 'kerst', name: 'Kerstkatten', start: '2026-12-21', cats: ['pass-belletje', 'pass-peperkoek', 'pass-warrel', 'pass-sneeuwpop', 'pass-rinkel', 'pass-notenkraker', 'pass-kerstengel', 'pass-pegel', 'pass-roetsnor', 'pass-kerstman', 'pass-restjes'], secret: ['pass-restjes']},
  {id: 'feest', name: 'Feestkatten', start: '2026-12-28', cats: ['pass-oliebol', 'pass-appelflap', 'pass-vuurwerk', 'pass-carbid', 'pass-feestbeest', 'pass-vadertijd', 'pass-kat2027', 'pass-capibara'], secret: ['pass-capibara']},
  {id: 'casino', name: 'Casinokatten', start: '2027-01-04', cats: ['pass-croupier', 'pass-jackpot', 'pass-pokerface', 'pass-casinobaas', 'gelukskat']},
  {id: 'moord', name: 'Verdachte katten', start: '2027-01-11', cats: ['pass-distel', 'pass-kappertje', 'pass-butler', 'pass-placebo', 'pass-seance', 'pass-weduwe', 'pass-schim', 'pass-haarbal', 'pass-baron'], secret: ['pass-baron']}
];

// of: the cat it belongs to. You need that cat before you can buy its style. story: earned in the story, not for sale.
// place: earned by being somewhere (provinces.mjs), not for sale either. pass: a prize further along the Battlepass.
export const styles = [
  {id: 'pompoenpoot-spook', of: 'pass-pompoenpoot', label: 'Spook', price: 600, description: 'Een laken met oren. Boe!'},
  {id: 'vonkpoot-neon', of: 'pass-vonkpoot', label: 'Neon', price: 250, description: 'Geeft licht in het donker.'},
  {id: 'schildwacht-goud', of: 'pass-schildwacht', label: 'Koninklijk', price: 350, description: 'Een gouden schild en een kroontje.'},
  {id: 'donderstaart-storm', of: 'pass-donderstaart', label: 'Storm', price: 450, description: 'Blauwe bliksem en een gouden hamer.'},
  {id: 'pass-donderstaartwolk', of: 'pass-donderstaart', label: 'Op zijn wolk', story: true, description: 'Met zijn eigen donder terug.'},
  {id: 'spreukpoot-ijs', of: 'pass-spreukpoot', label: 'IJsmagie', price: 450, description: 'Zijn spreuken zijn ijskoud.'},
  {id: 'doemsnor-goud', of: 'pass-doemsnor', label: 'Gouden masker', price: 800, description: 'Een keizer hoort goud te dragen.'},
  {id: 'pass-doemsnorvrij', of: 'pass-doemsnor', label: 'Zonder masker', story: true, description: 'Hij valt best mee.'},
  {id: 'belletje-snoep', of: 'pass-belletje', label: 'Zuurstok', price: 250, description: 'Zoet, roze en gestreept.'},
  {id: 'peperkoek-choco', of: 'pass-peperkoek', label: 'Chocola', price: 250, description: 'Met roze glazuur en spikkels.'},
  {id: 'warrel-piraat', of: 'pass-warrel', label: 'Piraat', price: 350, description: 'Alle visjes zijn van hem.'},
  {id: 'pass-warrelsjaal', of: 'pass-warrel', label: 'Met sjaal', story: true, description: 'Zijn warmste sjaal, voor in de sneeuw.'},
  {id: 'pass-warreluitvinder', of: 'pass-warrel', label: 'Uitvinder', story: true, description: 'Hij helpt. Hij geeft het zelfs toe.'},
  {id: 'sneeuwpop-strand', of: 'pass-sneeuwpop', label: 'Strand', price: 350, description: 'Dat gaat vast goed in de zon.'},
  {id: 'rinkel-lichtjes', of: 'pass-rinkel', label: 'Lichtjes', price: 350, description: 'Zijn gewei is de kerstboom.'},
  {id: 'notenkraker-parade', of: 'pass-notenkraker', label: 'Parade', price: 450, description: 'Zijn netste pak, met een pluim.'},
  {id: 'kerstengel-nacht', of: 'pass-kerstengel', label: 'Sterrennacht', price: 450, description: 'Met vleugels vol sterren.'},
  {id: 'pegel-keizer', of: 'pass-pegel', label: 'Keizer', price: 450, description: 'De echte keizerspinguïn.'},
  {id: 'roetsnor-bad', of: 'pass-roetsnor', label: 'In bad', price: 450, description: 'Schoon, en daar is hij boos over.'},
  {id: 'kerstman-vorst', of: 'pass-kerstman', label: 'Vorst', price: 800, description: 'Een pak van ijs en sneeuw.'},
  {id: 'pass-oliebol-aardbei', of: 'pass-oliebol', label: 'Aardbei', pass: true, description: 'Met roze glazuur en stukjes aardbei.'},
  {id: 'pass-appelflap-bosbes', of: 'pass-appelflap', label: 'Blauwe bes', pass: true, description: 'Dezelfde vouw, een andere vulling.'},
  {id: 'pass-vuurwerk-goud', of: 'pass-vuurwerk', label: 'Goudregen', pass: true, description: 'De mooiste pijl van het pakket.'},
  {id: 'pass-carbid-koper', of: 'pass-carbid', label: 'Koper', pass: true, description: 'Nog van zijn opa geweest.'},
  {id: 'pass-feestbeest-disco', of: 'pass-feestbeest', label: 'Disco', pass: true, description: 'De dansvloer is van hem.'},
  {id: 'pass-oliebol-choco', of: 'pass-oliebol', label: 'Chocola', pass: true, description: 'Twee keer in de chocola gedoopt.'},
  {id: 'pass-vuurwerk-nacht', of: 'pass-vuurwerk', label: 'Nachtshow', pass: true, description: 'Hij knalt in paars en turquoise.'},
  {id: 'pass-feestbeest-gala', of: 'pass-feestbeest', label: 'Gala', pass: true, description: 'Strik recht, toeter klaar.'},
  {id: 'pass-vadertijd-nacht', of: 'pass-vadertijd', label: 'Klokslag twaalf', pass: true, description: 'Zijn klok staat precies op twaalf.'},
  {id: 'pass-vadertijd-goud', of: 'pass-vadertijd', label: 'Goud', pass: true, description: 'Voor wie de hele weg liep.'},
  {id: 'pass-croupier-neon', of: 'pass-croupier', label: 'Neon', pass: true, description: 'De nachtploeg, in roze en blauw.'},
  {id: 'croupier-goud', of: 'pass-croupier', label: 'High Roller', price: 350, description: 'Voor de tafel met de hoogste inzet.'},
  {id: 'pass-jackpot-diamant', of: 'pass-jackpot', label: 'Diamant', pass: true, description: 'Drie op een rij, en ze zijn echt.'},
  {id: 'jackpot-fruit', of: 'pass-jackpot', label: 'Fruitkast', price: 450, description: 'Kersen, citroenen en meloen.'},
  {id: 'pass-pokerface-joker', of: 'pass-pokerface', label: 'Joker', pass: true, description: 'Een narrenmuts, en nog steeds geen lachje.'},
  {id: 'pokerface-koning', of: 'pass-pokerface', label: 'Hartenkoning', price: 450, description: 'De hoogste kaart van de tafel.'},
  {id: 'casinobaas-diamant', of: 'pass-casinobaas', label: 'Diamant', price: 800, description: 'Rijker dan rijk.'},
  {id: 'casinobaas-blut', of: 'pass-casinobaas', label: 'Blut', price: 200, description: 'Eén muntje over. Morgen wint hij alles terug.'},
  {id: 'pass-iemand', of: 'pass-niemand', label: 'Iemand', story: true, description: 'Eén ster was genoeg.'},
  ...provinceStyles
];
export const styleFile = id => './assets/skin-' + id.replace(/^pass-/, '') + '.svg';
const byId = new Map(styles.map(style => [style.id, style]));
export const styleOf = id => byId.get(id);
// The cat behind a style, or the cat itself.
export const catOf = id => byId.get(id)?.of || id;
export const stylesOf = cat => styles.filter(style => style.of === cat);

// A season is three months, by the calendar: a new one starts in March, June, September and December.
const names = ['Winter', 'Lente', 'Zomer', 'Herfst'];
export function seasonOf(day) {
  const [year, month] = day.split('-').map(Number), quarter = Math.floor(month % 12 / 3), first = month < 3 ? year - 1 : year;
  const from = first + '-' + String(quarter * 3 || 12).padStart(2, '0') + '-01', next = quarter ? [first, quarter * 3 + 3] : [first + 1, 3];
  return {id: names[quarter].toLowerCase() + first, name: names[quarter] + ' ' + first, from, until: next[0] + '-' + String(next[1]).padStart(2, '0') + '-01'};
}
// The shelves for today, in three groups: this season, always, and every season before as one shelf.
// owned: the ids of what you have. An old Battlepass you have nothing of is left out; you cannot get it any more.
export function shelves(owned, day) {
  const has = new Set(owned), known = new Set(families.flatMap(family => family.cats)), now = seasonOf(day);
  const secret = new Set(families.flatMap(family => family.secret || []));
  const shelf = (id, name, cats) => ({id, name, cats: cats.filter(cat => has.has(cat)), total: cats.filter(cat => has.has(cat) || !secret.has(cat)).length});
  // A cat that is not on any shelf yet still has a place.
  const stray = [...has].filter(id => !byId.has(id) && !known.has(id));
  const always = families.filter(family => !family.start).map(family => shelf(family.id, family.name, family.id === 'tuin' ? [...family.cats, ...stray] : family.cats));
  const passes = families.filter(family => family.start).sort((a, b) => a.start < b.start ? 1 : -1), season = [], before = new Map();
  for (const family of passes) {
    const {id, name} = seasonOf(family.start);
    if (id !== now.id && family.start < now.from) before.set(id, {name, cats: [...before.get(id)?.cats || [], ...family.cats]});
    else {
      const week = Date.parse(day) - Date.parse(family.start) < 7 * 86400000, item = shelf(family.id, family.name, family.cats);
      if (item.cats.length || (family.start <= day && week)) season.push(item);
    }
  }
  return {now, weeks: Math.ceil((Date.parse(now.until) - Date.parse(day)) / (7 * 86400000)), season, always,
    before: [...before].map(([id, {name, cats}]) => shelf(id, name, cats)).filter(item => item.cats.length)};
}
