// Little pictures of the capybara house: flat icons for the buttons, and one way to show anything you can own.
import {outfitArt, outfits} from './capy-outfits.mjs';
import {thingArt, things} from './capy-things.mjs';

const icon = inner => `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${inner}</svg>`;
export const icons = {
  play: icon('<circle cx="12" cy="12" r="9" fill="#f5e6d2"/><path d="M12 3a9 9 0 0 1 0 18 5.3 9 0 0 0 0-18Z" fill="#e8705f"/><path d="M12 3a9 9 0 0 0 0 18A5.3 9 0 0 1 12 3Z" fill="#58b4e0"/>'),
  food: icon('<path d="M4.5 20.5q-2.3-2.3.2-5.5l7.6-9 5.7 5.7-9 7.6q-3 2.6-4.5 1.2Z" fill="#f08a3c"/><path d="m9.2 12.2 1.9 1.9m-4.6 1.4 1.7 1.7" stroke="#c9661f" stroke-width="1.5" stroke-linecap="round"/><path d="M15 9q-.6-4.6 2-6.5M15 9q3-3.6 6.5-2.8M15 9q1.5-3.3 5-4.6" fill="none" stroke="#4fa36b" stroke-width="2.2" stroke-linecap="round"/>'),
  clean: icon('<circle cx="9" cy="14" r="6" fill="#8fd0e6"/><circle cx="17" cy="8" r="4" fill="#b3e0ef"/><circle cx="17.5" cy="17.5" r="2.8" fill="#b3e0ef"/><path d="M6 13q.6-2.6 3.2-3" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/><circle cx="15.8" cy="6.8" r="1" fill="#fff"/>'),
  sleep: icon('<path d="M15 3.5a8.5 8.5 0 1 0 5.5 13A7 7 0 0 1 15 3.5Z" fill="#b6a3e0"/><path d="M17 5h3l-3 3h3" fill="none" stroke="#5b4250" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/>'),
  heart: icon('<path d="M12 20s-8-4.6-8-10a4.3 4.3 0 0 1 8-2.2A4.3 4.3 0 0 1 20 10c0 5.4-8 10-8 10Z" fill="#f3a2b4"/><path d="M7.5 9.5q.5-2 2.5-2" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>'),
  living: icon('<path d="M5 11.5V9.5A3.5 3.5 0 0 1 8.5 6h7A3.5 3.5 0 0 1 19 9.5v2q-1.5.5-1.5 2.5H6.5q0-2-1.5-2.5Z" fill="#e59a8b"/><path d="M4 12.5q2 0 2 2V15h12v-.5q0-2 2-2t2 2V19H2v-4.5q0-2 2-2Z" fill="#c96f60"/><path d="M5 19v1.5M19 19v1.5" stroke="#8d6955" stroke-width="2" stroke-linecap="round"/>'),
  shop: icon('<path d="M4.5 10h15v9a1.5 1.5 0 0 1-1.5 1.5H6A1.5 1.5 0 0 1 4.5 19Z" fill="#f3dcc4"/><path d="M4.5 4h15l2 5.2a3.1 3.1 0 0 1-6.3.6 3.2 3.2 0 0 1-6.4 0 3.1 3.1 0 0 1-6.3-.6Z" fill="#e2604f"/><path d="M8.9 4h6.2l.6 5.5a3.2 3.2 0 0 1-7.4 0Z" fill="#fff"/><path d="M9.8 20.5V15a1 1 0 0 1 1-1h2.4a1 1 0 0 1 1 1v5.5Z" fill="#a8614b"/>'),
  outfit: icon('<path d="M12 8V6.2a2.2 2.2 0 1 0-2.2-2.2" fill="none" stroke="#8d6955" stroke-width="1.9" stroke-linecap="round"/><path d="M10.9 8.2a1.9 1.9 0 0 1 2.2 0l7.7 6.2c1.6 1.3.7 3.6-1.2 3.6H4.4c-1.9 0-2.8-2.3-1.2-3.6Z" fill="#a68fd0"/>'),
  coin: icon('<circle cx="12" cy="12" r="9.5" fill="#e8a93a"/><circle cx="12" cy="11.3" r="9" fill="#ffd879"/><circle cx="12" cy="11.3" r="6.3" fill="none" stroke="#e9af48" stroke-width="1.4"/><path d="M10.7 9.3 12.4 8v6.8" fill="none" stroke="#b47a2c" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'),
  gift: icon('<path d="M4 11h16v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2Z" fill="#e8604f"/><rect x="3" y="7.5" width="18" height="4.5" rx="1.5" fill="#f28a7c"/><path d="M10.2 7.5h3.6V21h-3.6Z" fill="#fff3d3"/><path d="M12 7.5C8 8 6 6.5 6.6 4.7 7.3 2.8 10.5 3.2 12 7.5Zm0 0c4 .5 6-1 5.4-2.8C16.7 2.8 13.5 3.2 12 7.5Z" fill="none" stroke="#fff3d3" stroke-width="1.9" stroke-linejoin="round"/>'),
  lock: icon('<path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="#8d7f8a" stroke-width="2.2" stroke-linecap="round"/><rect x="5" y="10.5" width="14" height="10" rx="3" fill="#a99aa5"/><circle cx="12" cy="15.5" r="1.7" fill="#fff"/>'),
  shower: icon('<path d="M5 21V7a4 4 0 0 1 8 0v1" fill="none" stroke="#c98a62" stroke-width="2.2" stroke-linecap="round"/><path d="M8.5 11.5a4.7 4 0 0 1 9 0Z" fill="#d99a70"/><path d="M10 14.5v1m3.2-1v1m3.2-1v1M10 18.5v1m3.2-1v1m3.2-1v1" stroke="#58b4e0" stroke-width="2" stroke-linecap="round"/>'),
  bulb: icon('<path d="M12 2.5a6.5 6.5 0 0 1 3.9 11.7q-.9.8-.9 2.3H9q0-1.5-.9-2.3A6.5 6.5 0 0 1 12 2.5Z" fill="#ffd34f"/><path d="M9.5 19h5m-4 2.5h3" stroke="#8d7f8a" stroke-width="1.9" stroke-linecap="round"/><path d="M8.8 8.5q.4-2.6 3-3" fill="none" stroke="#fff" stroke-width="1.7" stroke-linecap="round"/>'),
  sun: icon('<circle cx="12" cy="12" r="5" fill="#ffc83d"/><path d="M12 2.5v2.2m0 14.6v2.2M2.5 12h2.2m14.6 0h2.2M5.3 5.3l1.5 1.5m10.4 10.4 1.5 1.5m0-13.4-1.5 1.5M6.8 17.2l-1.5 1.5" stroke="#f5b22b" stroke-width="2.2" stroke-linecap="round"/>')
};
export const plain = id => id.replace(/^pass-\d{4}-\d{2}-\d{2}-/, '');

// The drawing of something you can own, or its emoji when it has no drawing (yet).
export function itemArt({id, icon: emoji}, name = 'item-art') {
  const holder = document.createElement('span'), key = plain(id);
  holder.className = name;
  holder.setAttribute('aria-hidden', 'true');
  if (outfits[key]) holder.innerHTML = outfitArt(key);
  else if (things[key]) holder.innerHTML = thingArt(key);
  else holder.textContent = emoji || '✦';
  return holder;
}
