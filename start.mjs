// The door of every page: first the save of your account (account.mjs), then the game itself. data-main on the script
// tag tells which modules that are.
const mains = document.querySelector('script[data-main]').dataset.main.split(' ').map(path => new URL(path, document.baseURI).href);
try { await (await import('./account.mjs')).boot(); } catch (error) { console.warn('Account', error); }
// On pause? Then the game waits here (pauze.mjs).
const pause = await import('./pauze.mjs').catch(() => null);
try { await pause?.door(); } catch (error) { console.warn('Pauze', error); }
// Before the game draws anything: colours that the dark filter of Samsung Internet leaves alone.
if (document.documentElement.dataset.platform === 'android' && document.documentElement.dataset.ink !== 'no') await import('./inkt.mjs').catch(error => console.warn('Inkt', error));
for (const main of mains) await import(main);
pause?.guard();
import('./island.mjs').catch(() => {});
import('./levendig.mjs').catch(() => {});
if (document.documentElement.dataset.platform === 'android') import('./samsung.mjs').catch(() => {});
// Somebody who plays on for a long time gets a new version too: every ten minutes, on every page, a look for one.
setInterval(() => {
  if (!document.hidden && navigator.onLine) navigator.serviceWorker?.getRegistration().then(found => found?.update()).catch(() => {});
}, 600000);
