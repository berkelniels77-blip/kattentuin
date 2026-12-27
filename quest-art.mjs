// A small drawing for each of the original weekly quests (battle-quests.mjs). They stand in the ring that fills up.
const line = 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
const shapes = {
  // Something that shines, a flash, a moon with a star.
  schoon: '<path d="M10.5 3 12.7 9.3 19 11.5 12.7 13.7 10.5 20 8.3 13.7 2 11.5 8.3 9.3Z" fill="currentColor"/><path d="m18.5 2.5 1 2.7 2.7 1-2.7 1-1 2.7-1-2.7-2.7-1 2.7-1ZM18 15l.9 2.4 2.4.9-2.4.9L18 21.6l-.9-2.4-2.4-.9 2.4-.9Z" fill="currentColor"/>',
  flits: '<path d="M13.5 2.5 5 13.5h5.5L9.5 21.5 19 9.5h-5.8Z" fill="currentColor"/>',
  nacht: '<path d="M19.5 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10 10.5Z" fill="currentColor"/><path d="m17 3 .9 2.3 2.3.9-2.3.9L17 9.4l-.9-2.3-2.3-.9 2.3-.9Z" fill="currentColor"/>',
  // A basket, a broom, three lines that go at once.
  topdag: `<g ${line}><path d="M4 10.5h16l-1.8 8.5H5.8ZM8 10l3-5.5M16 10l-3-5.5M9.5 13.5v3M14.5 13.5v3"/></g>`,
  leeg: `<g ${line}><path d="M18.5 3.5 12 11.5M9.5 9.8l5 4-2 6.2-8-4.5ZM8.2 17.6l1.5-2.8M11 19l1.2-2.4"/></g>`,
  drie: '<g fill="currentColor"><rect x="3.5" y="4.5" width="17" height="3.8" rx="1.6"/><rect x="3.5" y="10.1" width="17" height="3.8" rx="1.6"/><rect x="3.5" y="15.7" width="17" height="3.8" rx="1.6"/></g>',
  // A fish with a line through it, a bus without a scratch.
  dieet: `<path d="M3.5 12q4.5-5.5 10-5 3.5.4 4.5 3l3-2.5v9l-3-2.5q-1 2.6-4.5 3-5.5.5-10-5Z" fill="currentColor"/><path d="M5 20 19.5 4" fill="none" stroke="var(--quest-paper, #fff)" stroke-width="4.5"/><path d="M5 20 19.5 4" ${line}/>`,
  gaaf: `<g ${line}><path d="M4.5 16.5v-9q0-2 2-2h11q2 0 2 2v9ZM4.5 11.5h15"/></g><circle cx="8" cy="17.5" r="2" fill="currentColor"/><circle cx="16" cy="17.5" r="2" fill="currentColor"/>`,
  // Boxes in a row, one box that leaves, five dots, a cup, a question mark.
  rij: `<g ${line}><path d="M3.5 14h6v6h-6zM14.5 14h6v6h-6zM9 4.5h6v6H9z"/></g>`,
  vloer: `<g ${line}><path d="M5 9.5h9v9H5zM5 13h9M17 6.5l3.5-3.5M16.5 3H20.5V7"/></g>`,
  vijfkamp: '<g fill="currentColor"><circle cx="12" cy="5" r="2.7"/><circle cx="19" cy="10.3" r="2.7"/><circle cx="16.3" cy="18.5" r="2.7"/><circle cx="7.7" cy="18.5" r="2.7"/><circle cx="5" cy="10.3" r="2.7"/></g>',
  record: `<g ${line}><path d="M7.5 4h9v5.5q0 4.5-4.5 4.5t-4.5-4.5ZM7.5 5.5H4.5q0 4.5 3.5 5M16.5 5.5h3q0 4.5-3.5 5M12 14v4M8.5 20h7"/></g>`,
  raadsel: `<g ${line} stroke-width="2.6"><path d="M8 8.5q0-4 4-4t4 3.7q0 2.3-2.2 3.5-1.8 1-1.8 2.8"/></g><circle cx="12" cy="19" r="1.7" fill="currentColor"/>`,
  tik: `<path d="m6 12.5 4 4 8-9" ${line} stroke-width="3"/>`
};
export const questArt = key => shapes[key] ? `<svg viewBox="0 0 24 24" aria-hidden="true">${shapes[key]}</svg>` : '';
