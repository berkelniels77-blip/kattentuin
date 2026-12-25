// Light or dark, on every page, before the first paint. A choice in the settings always counts.
//
// Some Android browsers paint a light page dark themselves, with ugly colours. "only light" (basis.css) stops Chrome from
// doing that, but Samsung Internet does not listen. So without a choice such a phone gets the dark theme we drew ourselves.
(() => {
  const root = document.documentElement, agent = navigator.userAgent, android = /\bAndroid\b/i.test(agent);
  let saved = null;
  try { saved = JSON.parse(localStorage.getItem('kattentuin.v1.' + new URL('.', document.currentScript.src).pathname + '.dark-mode')); } catch {}
  globalThis.startDark = typeof saved === 'boolean' ? saved : android && (/SamsungBrowser/i.test(agent) || matchMedia('(prefers-color-scheme: dark)').matches);
  if (startDark) root.dataset.theme = 'dark';
  if (!android) return;
  root.dataset.platform = 'android';
  const meta = document.createElement('meta');
  meta.name = 'color-scheme';
  meta.content = 'light dark';
  document.head.append(meta);
})();
