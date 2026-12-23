// The cats you only get in the story. The story keeps in its own save (verhaal.001) which ones you earned; the main game
// reads that and puts them with your cats (weekly.mjs). What you earned stays yours, also when you start the story again.
const cat = (id, name) => ({id, name, art: 'skin-' + id + '.svg', from: 'Verdiend in het verhaal.'});
export const storyCats = Object.fromEntries([
  cat('warrelsjaal', 'Warrel met sjaal'), cat('doemsnorvrij', 'Doemsnor zonder masker'),
  cat('mosbaard', 'Mosbaard'), cat('rimpel', 'Rimpel'), cat('dwaallicht', 'Dwaallicht'),
  cat('espresso', 'Espresso'), cat('stempel', 'Burgemeester Stempel'), cat('warreluitvinder', 'Warrel de uitvinder'),
  cat('donderstaartwolk', 'Donderstaart op zijn wolk'), cat('niemand', 'Niemand'), cat('sterre', 'Sterre'), cat('iemand', 'Iemand')
].map(item => [item.id, item]));
// Some are a style of another cat (locker.mjs), and a style needs its cat. Whoever does not have that one yet gets it along
// with it.
const originals = {warrelsjaal: cat('warrel', 'Warrel'), warreluitvinder: cat('warrel', 'Warrel'), doemsnorvrij: cat('doemsnor', 'Keizer Doemsnor'), donderstaartwolk: cat('donderstaart', 'Donderstaart'), iemand: cat('niemand', 'Niemand')};
export function giveStoryCats(state, save) {
  let fresh = false;
  for (const [id, cat] of Object.entries(storyCats)) {
    if (!save?.gifts?.[id] && !state.passSkins?.[id]) continue;
    for (const item of [originals[id], cat]) if (item && !state.passSkins?.[item.id]) {
      (state.passSkins ||= {})[item.id] = {...item};
      fresh = true;
    }
  }
  return fresh;
}
