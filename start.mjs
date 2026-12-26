// The door of every page: first the save of your account (account.mjs), then the game itself. data-main on the script
// tag tells which modules that are.
const mains = document.querySelector('script[data-main]').dataset.main.split(' ').map(path => new URL(path, document.baseURI).href);
try { await (await import('./account.mjs')).boot(); } catch (error) { console.warn('Account', error); }
for (const main of mains) await import(main);
import('./island.mjs').catch(() => {});
import('./levendig.mjs').catch(() => {});
if (document.documentElement.dataset.browser === 'samsung') import('./samsung.mjs').catch(() => {});
