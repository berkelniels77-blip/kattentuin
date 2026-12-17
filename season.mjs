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

export const isDoom = () => typeof document !== 'undefined' && document.documentElement.dataset.seasonMood === 'doom';

// Drawn pieces of a Doemsdag sky, shared by the games that paint on a canvas.
// A meteor: a glowing rock with a green-gold tail. k runs 0..1 over its flight.
export function meteor(ctx, x, y, size, angle, alpha = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.globalAlpha *= alpha;
  const tail = ctx.createLinearGradient(0, 0, -size * 9, 0);
  tail.addColorStop(0, 'rgba(255,226,140,.95)');
  tail.addColorStop(.35, 'rgba(124,240,106,.55)');
  tail.addColorStop(1, 'rgba(124,240,106,0)');
  ctx.fillStyle = tail;
  ctx.beginPath();
  ctx.moveTo(0, -size * .8); ctx.lineTo(-size * 9, 0); ctx.lineTo(0, size * .8); ctx.closePath();
  ctx.fill();
  const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, size * 2.6);
  glow.addColorStop(0, 'rgba(196,251,132,.6)'); glow.addColorStop(1, 'rgba(196,251,132,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(0, 0, size * 2.6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f6c34f'; ctx.strokeStyle = '#2a1d17'; ctx.lineWidth = Math.max(1.5, size * .28);
  ctx.beginPath(); ctx.arc(0, 0, size, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#d98a3a';
  ctx.beginPath(); ctx.arc(size * .25, -size * .2, size * .32, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// Northern lights in the week's green: soft ribbons that wave slowly across the top of the screen.
export function aurora(ctx, w, top, height, time) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.lineCap = 'round';
  for (let k = 0; k < 3; k++) {
    ctx.strokeStyle = `rgba(${k === 1 ? '90,220,180' : '124,240,106'},${.16 - k * .035})`;
    ctx.lineWidth = height * (.34 - k * .07);
    ctx.beginPath();
    for (let x = -20; x <= w + 20; x += 14) {
      const y = top + height * (.35 + k * .22) + Math.sin(x / w * Math.PI * 2.2 + time / (2600 + k * 700) + k * 1.7) * height * .22;
      x === -20 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.restore();
}

// An incursion: two worlds crashing into each other high in the sky, with cracks of green light
// where they meet, rocks flying off and a shock ring now and then. `time` 0 keeps it still.
function world(ctx, x, y, r, spin, sea, land, shade) {
  ctx.save();
  const air = ctx.createRadialGradient(x, y, r * .9, x, y, r * 1.35);
  air.addColorStop(0, 'rgba(160,255,200,.35)'); air.addColorStop(1, 'rgba(160,255,200,0)');
  ctx.fillStyle = air;
  ctx.beginPath(); ctx.arc(x, y, r * 1.35, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.save();
  ctx.clip();
  const water = ctx.createRadialGradient(x - r * .35, y - r * .35, r * .1, x, y, r);
  water.addColorStop(0, sea[0]); water.addColorStop(1, sea[1]);
  ctx.fillStyle = water;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.fillStyle = land;
  for (const [a, b, s] of [[.1, -.3, .42], [-.45, .25, .34], [.5, .35, .28], [-.1, .55, .22], [.35, -.65, .2]]) {
    const cx = x + (((a + spin) % 2 + 3) % 2 - 1) * r * 1.3, cy = y + b * r;
    ctx.beginPath(); ctx.ellipse(cx, cy, s * r * 1.2, s * r * .8, a * 2, 0, Math.PI * 2); ctx.fill();
  }
  const dark = ctx.createLinearGradient(x - r, y - r, x + r, y + r);
  dark.addColorStop(0, 'rgba(0,0,0,0)'); dark.addColorStop(1, shade);
  ctx.fillStyle = dark;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.restore();
  ctx.lineWidth = Math.max(2, r * .035); ctx.strokeStyle = '#0c120f';
  ctx.stroke();
  ctx.restore();
}
export function incursion(ctx, w, h, time, at = .23) {
  const r = Math.min(w * .16, h * .09), y = h * at, gap = r * 1.62;
  const ax = w / 2 - gap / 2, bx = w / 2 + gap / 2, cx = w / 2, still = !time;
  const pulse = still ? .5 : .5 + .5 * Math.sin(time / 420);
  // Shock ring, every three seconds.
  if (!still) {
    const k = (time % 3000) / 3000;
    ctx.save();
    ctx.strokeStyle = `rgba(196,251,132,${.55 * (1 - k)})`; ctx.lineWidth = 3 + 6 * (1 - k);
    ctx.beginPath(); ctx.ellipse(cx, y, r * (.4 + k * 2.6), r * (.15 + k * .9), -.2, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }
  world(ctx, ax, y + r * .08, r, (still ? 0 : time / 26000), ['#6fc3e8', '#1f5a8a'], '#6fae5c', 'rgba(4,10,20,.55)');
  world(ctx, bx, y - r * .08, r * .96, (still ? 0 : -time / 21000) + .7, ['#8fd8b0', '#1b4a3a'], '#5c4a6a', 'rgba(6,20,12,.6)');
  // Where they touch: a blinding green-white seam.
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const seam = ctx.createRadialGradient(cx, y, 0, cx, y, r * (.9 + pulse * .25));
  seam.addColorStop(0, 'rgba(255,255,230,.95)'); seam.addColorStop(.25, 'rgba(196,251,132,.75)'); seam.addColorStop(1, 'rgba(124,240,106,0)');
  ctx.fillStyle = seam;
  ctx.beginPath(); ctx.arc(cx, y, r * (.9 + pulse * .25), 0, Math.PI * 2); ctx.fill();
  // Cracks running into both worlds.
  ctx.strokeStyle = `rgba(214,255,170,${.7 + pulse * .3})`; ctx.lineWidth = Math.max(1.5, r * .03); ctx.lineJoin = 'round';
  for (const [dir, tilt] of [[-1, -.5], [-1, .4], [-1, .05], [1, -.35], [1, .45], [1, -.02]]) {
    ctx.beginPath(); ctx.moveTo(cx, y);
    let px = cx, py = y;
    for (let i = 1; i <= 4; i++) { px += dir * r * .17; py += tilt * r * .12 + (i % 2 ? 1 : -1) * r * .05; ctx.lineTo(px, py); }
    ctx.stroke();
  }
  ctx.restore();
  // Rocks flung out from the seam.
  ctx.fillStyle = '#6b5a4a'; ctx.strokeStyle = '#0c120f'; ctx.lineWidth = 1.4;
  for (let i = 0; i < 12; i++) {
    const k = still ? (i / 12) : ((time / 2600 + i / 12) % 1);
    const angle = -Math.PI / 2 + (i % 2 ? 1 : -1) * (.25 + (i * .37) % 1.2) + (i > 6 ? Math.PI : 0);
    const dist = r * (.2 + k * 1.9), size = r * (.035 + (i % 3) * .018) * (1 - k * .5);
    ctx.globalAlpha = Math.min(1, (1 - k) * 2);
    ctx.beginPath(); ctx.arc(cx + Math.cos(angle) * dist, y + Math.sin(angle) * dist * .7, size, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  ctx.globalAlpha = 1;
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
