// The cats you only get in the story. The story keeps in its own save (verhaal.001) which ones you earned; the main game
// reads that and puts them with your cats (weekly.mjs). What you earned stays yours, also when you start the story again.
export const storyCats = {
  warrelsjaal: {id: 'warrelsjaal', name: 'Warrel met sjaal', art: 'skin-warrelsjaal.svg', from: 'Verdiend in het verhaal.'},
  doemsnorvrij: {id: 'doemsnorvrij', name: 'Doemsnor zonder masker', art: 'skin-doemsnorvrij.svg', from: 'Verdiend in het verhaal.'}
};
// Both are a style of a cat (locker.mjs), and a style needs its cat. Whoever does not have that one yet gets it along with it.
const originals = {
  warrelsjaal: {id: 'warrel', name: 'Warrel', art: 'skin-warrel.svg', from: 'Verdiend in het verhaal.'},
  doemsnorvrij: {id: 'doemsnor', name: 'Keizer Doemsnor', art: 'skin-doemsnor.svg', from: 'Verdiend in het verhaal.'}
};
export function giveStoryCats(state, save) {
  let fresh = false;
  for (const [id, cat] of Object.entries(storyCats)) {
    if (!save?.gifts?.[id] && !state.passSkins?.[id]) continue;
    for (const item of [originals[id], cat]) if (!state.passSkins?.[item.id]) {
      (state.passSkins ||= {})[item.id] = {...item};
      fresh = true;
    }
  }
  return fresh;
}
