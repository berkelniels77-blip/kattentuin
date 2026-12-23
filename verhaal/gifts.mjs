// The cats you only get in the story. The story keeps in its own save (verhaal.001) which ones you earned; the main game
// reads that and puts them with your cats (weekly.mjs). What you earned stays yours, also when you start the story again.
export const storyCats = {
  warrelsjaal: {id: 'warrelsjaal', name: 'Warrel met sjaal', art: 'skin-warrelsjaal.svg', from: 'Verdiend in het verhaal.'},
  doemsnorvrij: {id: 'doemsnorvrij', name: 'Doemsnor zonder masker', art: 'skin-doemsnorvrij.svg', from: 'Verdiend in het verhaal.'}
};
export function giveStoryCats(state, save) {
  let fresh = false;
  for (const [id, cat] of Object.entries(storyCats)) {
    if (!save?.gifts?.[id] || state.passSkins?.[id]) continue;
    (state.passSkins ||= {})[id] = {...cat};
    fresh = true;
  }
  return fresh;
}
