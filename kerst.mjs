// Three presents for Christmas 2026, outside the Battlepass: another mark, another bang, and on the last day a very odd cat.
// Whoever comes by later in these days still gets the presents of the days before. The cat is there on its own day only.
import {unlock} from './unlock.mjs';
import {rarityOf} from './rarity.mjs';
import {extraArt, extras, setExtra} from './extras.mjs';

export const presents = [
  {day: '2026-12-24', id: 'zuurstokken', paper: ['#d8404a', '#a8242f', '#fff6e4']},
  {day: '2026-12-25', id: 'cadeauknal', paper: ['#3aa866', '#20744a', '#ffd34f']},
  {day: '2026-12-26', id: 'restjes', paper: ['#7a4fd0', '#4c2a94', '#ffd34f'], odd: true,
    cat: {id: 'restjes', name: 'Restjeskat', art: 'skin-restjes.svg', from: 'Gekregen op tweede kerstdag 2026.'}}
];
const last = presents.at(-1).day, nameOf = ({id}) => 'kerst-' + id;

// today: the Dutch day, like 2026-12-24. Every present once; it stays yours.
export function givePresents(state, today) {
  let fresh = false;
  if (today > last) return fresh;
  for (const present of presents) {
    if (present.day > today || state.gifts?.[nameOf(present)]) continue;
    (state.gifts ||= {})[nameOf(present)] = true;
    if (present.cat) (state.passSkins ||= {})[present.id] ||= {...present.cat};
    else (state.passItems ||= {})[present.id] ||= {id: present.id, type: 'Extra', label: extras[present.id].label};
    fresh = true;
  }
  return fresh;
}

// gave(name): is that present yours. today(): the Dutch day. refresh(): look at the calendar again. done(): all unpacked.
export function initPresents({read, write, feedback, wear, gave, today, refresh, done}) {
  let open = false;
  const waiting = () => { const seen = read('kerst.2026', []); return presents.filter(present => gave(nameOf(present)) && !seen.includes(present.id)); };
  // As soon as you are on the home screen and nothing else is open. Every present is still in its paper.
  function visit() {
    const list = waiting();
    if (open || !list.length || document.hidden || document.getElementById('home').hidden || document.querySelector('dialog[open]')) return false;
    open = true;
    for (const present of list) {
      const {id, day, cat, paper, odd} = present, {label, description} = extras[id] || {};
      unlock({
        wrapped: {title: 'Vrolijk kerstfeest!', text: odd ? 'Dit cadeautje beweegt.' : 'Er ligt een cadeautje voor je klaar.', button: 'Pak uit', paper, odd,
          // Only what is really unpacked counts as seen.
          opened: () => write('kerst.2026', [...read('kerst.2026', []), id])},
        name: cat?.name || label, art: cat ? './assets/' + cat.art : extraArt(id), rarity: rarityOf(id),
        detail: cat ? 'Deze kat krijg je alleen op tweede kerstdag.' : description + (day === today() ? ' Morgen ligt er weer een cadeautje.' : ''),
        action: cat ? {label: 'Kies ' + cat.name, run: () => wear('pass-' + id)} : {label: 'Zet aan', run: () => { setExtra(id); feedback('speed'); }},
        after: present === list.at(-1) ? () => { open = false; done(); } : undefined
      });
    }
    return true;
  }
  if (today() <= last) {
    const look = async () => { if (!document.hidden) { await refresh(); visit(); } };
    document.addEventListener('visibilitychange', look);
    // Whoever is still here at midnight gets the next one as well.
    setInterval(look, 30000);
  }
  for (const dialog of document.querySelectorAll('dialog')) dialog.addEventListener('close', () => setTimeout(visit));
  return {visit, busy: () => open || waiting().length > 0};
}
