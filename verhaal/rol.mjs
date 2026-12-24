// Who you are in the story. Every five puzzles (and the boss after them) you choose a cat from the story, and nobody is ever
// there twice: you can only be somebody you do not meet in those five puzzles. No screen in here.
import {CAST, chapters, choices, pagesOf, valueOf, whoIs} from './story.mjs';

// One and the same cat, whatever he is wearing.
export const samePerson = (a, b) => person(a) === person(b);
export const person = who => who === 'iemand' ? 'niemand' : who.match(/^(warrel|doemsnor|donderstaart|niemand)/)?.[0] || who;
// The pieces of the story: {nodes, first, last}. A boss belongs to the puzzles before him.
export const stretches = chapters.flatMap(({nodes}) => nodes.reduce((list, node) => {
  if (!node.boss && node.number % 5 === 1) list.push({id: node.id, first: node.number, nodes: []});
  const now = list.at(-1);
  now.nodes.push(node);
  if (!node.boss) now.last = node.number;
  return list;
}, []));
export const stretchOf = node => stretches.find(({nodes}) => nodes.includes(node));

// Everybody you see in a piece: in the comics and the questions, behind the board, as a helper or as a prize.
function present({nodes}, choice) {
  const there = [], add = who => { if (who && who !== 'ik' && who !== 'spiegel') there.push(whoIs(valueOf(who, choice), choice)); };
  for (const node of nodes) {
    for (const tale of [node.before, node.after].flat()) for (const id of typeof tale === 'function' ? ['vonkpoot', 'spreukpoot'].map(helper => tale({helper})) : tale ? [tale] : []) {
      for (const {cast = []} of pagesOf(id).flat()) cast.forEach(({who}) => add(who));
      for (const {cat, says} of choices[id]?.options || []) { add(cat); add(says?.who); }
      if (choices[id]?.key === 'maat') { add('luna'); add('doemsnorvrij'); }
    }
    [valueOf(node.mate, choice), node.boss, node.prize].forEach(add);
    if (node.helper === 'helper') { add('vonkpoot'); add('spreukpoot'); }
    // From the edge of the wood on your friend walks along.
    if (node.chapter.id > 3 || node.chapter.id === 3 && node.number > 10) add('maat');
  }
  return there;
}
// Warrel is always around somewhere, and Niemand is nobody yet: you cannot be them.
const never = new Set(['warrel', 'niemand']), later = {doemsnor: 'doemsnorvrij', donderstaart: 'donderstaartwolk'};
// Who you can be in a piece: the cats from the garden and everybody you met before it, the last one you met first.
export function rolesFor(stretch, choice) {
  const met = new Set(['mint', 'kaneel', 'pixel', 'luna', 'miso']);
  for (const before of stretches.slice(0, stretches.indexOf(stretch))) for (const who of present(before, choice)) met.add(later[person(who)] || person(who));
  const busy = new Set(present(stretch, choice).map(person));
  return [...met].reverse().filter(who => !busy.has(person(who)) && !never.has(person(who)) && CAST[who].name);
}
