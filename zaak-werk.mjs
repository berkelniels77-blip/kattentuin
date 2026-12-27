// Small things that the case board (zaak.mjs) and the line-up (ontknoping.mjs) both use.
import {noise, tone} from './sound.mjs';

export const make = (tag, className, ...inside) => { const node = document.createElement(tag); if (className) node.className = className; node.append(...inside.filter(item => item != null && item !== '')); return node; };
export const button = (className, label, run, ...inside) => { const node = make('button', className, ...inside); node.type = 'button'; if (label) node.setAttribute('aria-label', label); node.onclick = run; return node; };
export const svg = (box, inside, className = '') => { const node = make('span'); node.innerHTML = `<svg viewBox="${box}" aria-hidden="true"${className && ` class="${className}"`}>${inside}</svg>`; return node.firstChild; };

// The nine lives of the Baron. lost: the last one goes right now.
export function lifeMarks(left, lost = false) {
  const node = make('span', 'nine');
  node.setAttribute('role', 'img');
  node.setAttribute('aria-label', 'Nog ' + left + ' levens');
  for (let i = 0; i < 9; i++) node.append(svg('0 0 24 24', '<path d="M4 21V5.5L8.5 8q3.5-1.200 7 0L20 5.5V21q-8 3-16 0Z"/>', (i >= left ? 'gone' : '') + (lost && i === left ? ' now' : '')));
  return node;
}

// ---------- Sounds that only exist here ----------
export const shutter = () => { noise({dur: .035, vol: .3, freq: 3600, q: 1.4}); noise({at: .075, dur: .05, vol: .22, freq: 2300, q: 1.2}); tone(1900, {at: .02, dur: .26, vol: .035, to: 3000}); };
export const pinned = () => { noise({dur: .03, vol: .24, freq: 1500, q: 1.6}); tone(190, {dur: .07, vol: .16, to: 120}); };
export const marker = () => { noise({dur: .13, vol: .12, freq: 1700, to: 2900, q: 2}); noise({at: .19, dur: .14, vol: .13, freq: 2700, to: 1600, q: 2}); };
export const develop = () => { for (const [at, freq] of [[.1, 520], [.42, 640], [.7, 480], [1.02, 720]]) tone(freq, {at, dur: .1, vol: .05, to: freq * 1.5}); noise({dur: 1.5, vol: .05, freq: 420, to: 900, type: 'lowpass'}); };
// Two low notes that do not agree with each other.
export const uneasy = (vol = 1) => { tone(98, {type: 'triangle', dur: 2, vol: .15 * vol, attack: .5, vibrato: 4}); tone(103.8, {at: .55, type: 'triangle', dur: 1.7, vol: .13 * vol, attack: .5, vibrato: 5}); };
