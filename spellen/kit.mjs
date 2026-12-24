// Small helpers shared by the side games: their own storage, dark mode, toast, haptics and a seeded random.
// Each game keeps its own key; nothing here touches the coins, levels or Battlepass of Katten Tuin.
// The games only add to the Battlepass quest tally in ../questlog.mjs.
import {applySeason, isCasino, isDoom, isWinter, meteor, aurora, chosenCat, wearCat} from '../season.mjs';
import {initWindowShow} from '../window-show.mjs';
export {isCasino, isDoom, isWinter, meteor, aurora, chosenCat, wearCat};
// Who you are on this page. In the story you are somebody else than the cat you wear.
let me = chosenCat;
export const playAs = who => { me = who; };

const root = new URL('../', import.meta.url);
// Every side game wears this week's Battlepass colors (not in the Node tests).
if (typeof document !== 'undefined') {
  applySeason();
  initWindowShow({catFile: () => me().art, fur: () => me().fur});
}
const prefix = 'kattentuin.v1.' + root.pathname;

export function store(name) {
  const key = prefix + '.' + name;
  return {
    key,
    load(fallback) {
      try {
        const raw = JSON.parse(localStorage.getItem(key));
        return raw && typeof raw === 'object' ? raw : fallback;
      } catch { return fallback; }
    },
    save(value) {
      try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
    }
  };
}

// The same dark-mode setting as Katten Tuin.
export function applyTheme() {
  try { if (JSON.parse(localStorage.getItem(prefix + '.dark-mode'))) document.documentElement.dataset.theme = 'dark'; } catch {}
}

// This week's Battlepass colors for drawing on a canvas (null until the theme is known).
let seasonCache = null;
if (typeof MutationObserver !== 'undefined') new MutationObserver(() => { seasonCache = null; }).observe(document.documentElement, {attributes: true, attributeFilter: ['style', 'data-season']});
export function season() {
  if (seasonCache !== null) return seasonCache || null;
  const css = getComputedStyle(document.documentElement), get = name => css.getPropertyValue(name).trim();
  const accent = get('--season-accent');
  seasonCache = /^#[0-9a-f]{6}$/i.test(accent) ? {accent, bg: get('--season-bg'), end: get('--season-end'), deep: get('--season-deep'), soft: get('--season-soft')} : false;
  return seasonCache || null;
}

export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const dark = () => document.documentElement.dataset.theme === 'dark';

// Same switch as the main game's haptics setting. On iPhone there is no vibrate(), but WebKit gives a light
// tick when a native switch is flipped during a tap, just as in Katten Tuin itself.
let tick = null;
export function buzz(ms = 12) {
  try {
    if (JSON.parse(localStorage.getItem(prefix + '.haptics-enabled')) === false) return;
    if (typeof navigator.vibrate === 'function') {
      if (navigator.userActivation?.hasBeenActive) navigator.vibrate(ms);
      return;
    }
    if (!navigator.userActivation?.isActive) return;
    if (!tick) {
      tick = document.createElement('input');
      tick.type = 'checkbox';
      tick.setAttribute('switch', '');
      tick.className = 'haptic-switch';
      tick.tabIndex = -1;
      tick.setAttribute('aria-hidden', 'true');
      document.body.append(tick);
    }
    tick.click();
  } catch {}
}

let toastTimer;
export function toast(text, ms = 2400) {
  const node = document.getElementById('toast');
  if (!node) return;
  node.textContent = text;
  node.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { node.hidden = true; }, ms);
}

// The points at the end of a game count up.
export function countUp(node, value) {
  const write = number => { node.textContent = number.toLocaleString(globalThis.Language?.locale || 'nl-NL'); };
  if (calm() || !value) return write(value);
  const start = performance.now() + 260, time = Math.min(1100, 350 + value);
  (function step(now) {
    const k = Math.min(1, Math.max(0, (now - start) / time));
    write(Math.round(value * (1 - (1 - k) ** 3)));
    if (k < 1) requestAnimationFrame(step);
    else node.animate([{transform: 'none'}, {transform: 'scale(1.2)', offset: .4}, {transform: 'none'}], {duration: 320, easing: 'ease-out'});
  }(performance.now()));
}

// A small seeded random generator (mulberry32), so levels can be replayed and tested.
export function rand(seed) {
  let a = seed >>> 0;
  return () => {
    a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

// A canvas that fills its box and draws in CSS pixels at up to 2x sharpness.
export function fitCanvas(canvas) {
  const ratio = Math.min(2, devicePixelRatio || 1);
  const w = canvas.clientWidth, h = canvas.clientHeight;
  if (canvas.width !== Math.round(w * ratio) || canvas.height !== Math.round(h * ratio)) {
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
  }
  const ctx = canvas.getContext('2d');
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  return {ctx, w, h};
}

// A short shower of confetti in the Katten Tuin colours (skipped with reduced motion).
export function confetti(count = 36) {
  if (calm()) return;
  const colors = ['#f4a94a', '#8cc07a', '#7cc6e0', '#f3a2b4', '#a387c4', '#f6d65a'];
  for (let i = 0; i < count; i++) {
    const bit = document.createElement('i');
    bit.className = 'confetti';
    bit.style.left = Math.random() * 100 + 'vw';
    bit.style.background = colors[i % colors.length];
    bit.style.setProperty('--dx', (Math.random() - 0.5) * 160 + 'px');
    bit.style.setProperty('--r', (Math.random() - 0.5) * 1440 + 'deg');
    bit.style.setProperty('--t', 1.3 + Math.random() * 1.2 + 's');
    bit.style.animationDelay = Math.random() * 0.4 + 's';
    document.body.append(bit);
    setTimeout(() => bit.remove(), 3200);
  }
}
