// The look of the week: every page (menu, puzzle, side games, farm) takes its colors from the
// Battlepass theme of this week. Same choice as the pass itself (themeFor in economy.mjs), so the
// colors always match the pass. Only reads; the last colors are kept for an instant first paint.
import {dutchDay, themeFor, weekStart} from './economy.mjs';

const cacheKey = 'kattentuin.season';
const valid = color => /^#[0-9a-f]{6}$/i.test(color || '');

function mix(first, second, share) {
  const rgb = color => [1, 3, 5].map(i => parseInt(color.slice(i, i + 2), 16));
  const a = rgb(first), b = rgb(second);
  return '#' + a.map((v, i) => Math.round(v * share + b[i] * (1 - share)).toString(16).padStart(2, '0')).join('');
}

export function paint(season, root = document.documentElement) {
  if (!season || !valid(season.accent) || !valid(season.background) || !valid(season.end)) return;
  const set = (name, value) => root.style.setProperty(name, value);
  root.dataset.season = season.name || '';
  root.dataset.seasonMood = season.mood || '';
  // A dark story week (Doemsdag) is dark everywhere: the pages take its dark look.
  if (season.mood === 'doom') root.dataset.theme = 'dark';
  // The hero of the week stands in for the mascot on the home screen.
  const mascot = root.querySelector?.('.mascot');
  if (mascot) {
    if (!mascot.dataset.home) mascot.dataset.home = mascot.getAttribute('src');
    const art = season.skin ? new URL('./assets/' + season.skin, import.meta.url).href : mascot.dataset.home;
    if (mascot.getAttribute('src') !== art) mascot.src = art;
    mascot.classList.toggle('season-hero', !!season.skin);
  }
  set('--season-accent', season.accent);
  set('--season-bg', season.background);
  set('--season-end', season.end);
  set('--season-deep', mix(season.accent, '#241a1f', .62));
  set('--season-soft', mix(season.accent, '#ffffff', .22));
  set('--season-night', mix(season.accent, '#171522', .16));
  // The old world variables now follow the season, so every older rule uses it too.
  set('--world-sky', season.background);
  set('--world-accent', season.accent);
  set('--world-art', 'none');
  set('--android-world-dark', mix(season.background, '#171522', .16));
  set('--android-world-play', mix(season.background, season.accent, .77));
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.content = root.dataset.theme === 'dark' ? mix(season.accent, '#171522', .16) : season.background;
}

export function current(config, now = Date.now()) {
  const theme = themeFor(config, weekStart(dutchDay(now)));
  return {name: theme.name, mood: theme.mood || '', skin: theme.skin?.art || '', ...theme.colors};
}

// Lays the week's color over a finished canvas frame, so the drawn games match the theme.
export function wash(ctx) {
  const root = document.documentElement, mood = root.dataset.seasonMood;
  const bg = getComputedStyle(root).getPropertyValue('--season-bg').trim();
  if (!root.dataset.season || !valid(bg)) return;
  const {width, height} = ctx.canvas;
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = 'multiply';
  ctx.fillStyle = mood === 'doom' ? '#93b89c' : bg;
  ctx.globalAlpha = mood === 'doom' ? 1 : .55;
  ctx.fillRect(0, 0, width, height);
  if (mood === 'doom') {
    ctx.globalCompositeOperation = 'source-over';
    const glow = ctx.createRadialGradient(width / 2, height * .45, Math.min(width, height) * .2, width / 2, height * .5, Math.max(width, height) * .75);
    glow.addColorStop(0, 'rgba(124,240,106,0)');
    glow.addColorStop(1, 'rgba(6,12,8,.5)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);
  }
  ctx.restore();
}

export async function applySeason(root = document.documentElement) {
  try { paint(JSON.parse(localStorage.getItem(cacheKey)), root); } catch {}
  try {
    const config = await (await fetch(new URL('./themes.json', import.meta.url))).json();
    const season = current(config);
    paint(season, root);
    try { localStorage.setItem(cacheKey, JSON.stringify(season)); } catch {}
    return season;
  } catch { return null; }
}
