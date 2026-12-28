// Light or dark, on every page, before the first paint. A choice in the settings counts, except on Samsung Internet.
//
// Some Android browsers paint a light page dark themselves, with ugly colours. "only light" (basis.css) stops Chrome from
// doing that, but Samsung Internet does not listen: it makes a light page black and leaves the drawings (inkt.mjs) as they
// are. So on that browser the game always wears the dark theme we drew ourselves.
(() => {
  const root = document.documentElement, agent = navigator.userAgent, android = /\bAndroid\b/i.test(agent), samsung = android && /SamsungBrowser/i.test(agent);
  let saved = null;
  try { saved = JSON.parse(localStorage.getItem('kattentuin.v1.' + new URL('.', document.currentScript.src).pathname + '.dark-mode')); } catch {}
  // On Android somebody can pick what looks right on that phone (kleurproef/): light, dark, or dark and painted (inkt.mjs).
  const looks = ['licht-gewoon', 'donker', 'donker-gewoon'];
  let look = null;
  try { look = new URLSearchParams(location.search).get('kleur') || localStorage.getItem('kattentuin.kleur'); } catch {}
  if (!android || !looks.includes(look)) look = null;
  globalThis.startDark = look ? look.startsWith('donker') : samsung || (typeof saved === 'boolean' ? saved : android && matchMedia('(prefers-color-scheme: dark)').matches);
  if (startDark) root.dataset.theme = 'dark';
  if (!android) return;
  root.dataset.platform = 'android';
  if (samsung) root.dataset.browser = 'samsung';
  if (look ? look.endsWith('gewoon') : !samsung) root.dataset.ink = 'no';
  // Two fingers on a board zoomed the whole page in, and then every window hung half off the screen. This also puts a page
  // that is zoomed in already back to its own size. (basis.css: touch-action, for browsers that zoom regardless.)
  const view = document.querySelector('meta[name="viewport"]');
  if (view) view.content += ',maximum-scale=1,user-scalable=no';
  // Written into the page itself, not added later: Samsung Internet decides early whether it recolours a page.
  document.write('<meta name="color-scheme" content="light dark">');
})();
