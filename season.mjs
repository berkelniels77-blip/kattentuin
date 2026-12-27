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
  // The hero of the week stands in the garden on the home screen, next to your own cat (app.js).
  const hero = document.getElementById('home-hero');
  if (hero) {
    hero.dataset.art = season.skin || '';
    if (season.skin) hero.src = new URL('./assets/' + season.skin, import.meta.url).href;
    document.dispatchEvent(new Event('season'));
  }
  set('--season-accent', season.accent);
  set('--season-bg', season.background);
  set('--season-end', season.end);
  set('--season-deep', mix(season.accent, '#241a1f', .62));
  set('--season-soft', mix(season.accent, '#ffffff', .22));
  set('--season-night', mix(season.accent, '#171522', .16));
  tintBar();
}

// The bar of the browser around the game: the sky of the garden on the home screen, otherwise the page.
export function tintBar() {
  const root = document.documentElement, meta = document.querySelector('meta[name="theme-color"]');
  if (!meta) return;
  const night = root.dataset.theme === 'dark', look = root.dataset.garden || root.dataset.seasonMood, winter = look === 'kerst', eve = look === 'oudjaar', casino = look === 'casino', manor = look === 'moord';
  const home = document.getElementById('home'), bg = root.style.getPropertyValue('--season-bg') || '#dcebcf';
  meta.content = home && !home.hidden ? (manor ? night ? '#070d15' : '#2c4756' : casino ? night ? '#12081f' : '#4a2a6e' : eve ? night ? '#0a1130' : '#3d4c92' : winter ? night ? '#0c1530' : '#8dbfe0' : night ? '#101a35' : '#9fd3ea')
    : night ? mix(bg, '#131a2d', .07) : mix(bg, '#ffffff', .36);
}

export function current(config, now = Date.now()) {
  const theme = themeFor(config, weekStart(dutchDay(now)));
  return {name: theme.name, mood: theme.mood || '', skin: theme.skin?.art || '', ...theme.colors};
}

export const isDoom = () => typeof document !== 'undefined' && document.documentElement.dataset.seasonMood === 'doom';
// The casino week: neon and searchlights.
export const isCasino = () => typeof document !== 'undefined' && document.documentElement.dataset.seasonMood === 'casino';
// The murder mystery week: a storm over the manor.
export const isManor = () => typeof document !== 'undefined' && document.documentElement.dataset.seasonMood === 'moord';
// Christmas and New Year: then there is snow, in the runner and on the farm.
export const isWinter = () => typeof document !== 'undefined' && ['kerst', 'oudjaar'].includes(document.documentElement.dataset.seasonMood);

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

// ---------- Your chosen cat ----------
// The main app writes the chosen cat's picture to localStorage (publishCat in app.js). The side games
// show that cat: as a picture, or drawn in its fur colours. Miso keeps the orange of the drawings.
const CATS = {
  miso: {fur: '#f4a94a', stripe: '#d9813c'},
  pixel: {fur: '#5b5664', stripe: '#eee7de'},
  mochi: {fur: '#fff8ec', stripe: '#d7b8a6'},
  luna: {fur: '#c9bef0', stripe: '#8c78bd'},
  kaneel: {fur: '#f1a067', stripe: '#a65e3f'},
  mint: {fur: '#bde4c9', stripe: '#65aa92'},
  parel: {fur: '#fff0dd', stripe: '#d4aca1'},
  nova: {fur: '#998bc8', stripe: '#68609b'},
  aurora: {fur: '#d1d1fa', stripe: '#7f78bf'},
  saffier: {fur: '#80bfd6', stripe: '#295686'},
  doemsnor: {fur: '#8c969e', stripe: '#55626b'},
  donderstaart: {fur: '#a7b2c2', stripe: '#6f7f92'},
  pompoenpoot: {fur: '#ffc26a', stripe: '#e8783c'},
  schildwacht: {fur: '#f2b465', stripe: '#c97a33'},
  spreukpoot: {fur: '#4a4253', stripe: '#2a1a24'},
  belletje: {fur: '#ffd9b0', stripe: '#3aa866'},
  warrel: {fur: '#a88be0', stripe: '#7f62bd'},
  peperkoek: {fur: '#c98246', stripe: '#fff3e0'},
  sneeuwpop: {fur: '#fbfeff', stripe: '#b9dcec'},
  rinkel: {fur: '#a87148', stripe: '#ecd0a8'},
  notenkraker: {fur: '#f7d3ae', stripe: '#27427a'},
  kerstengel: {fur: '#fff4e4', stripe: '#f3cf72'},
  pegel: {fur: '#3c4a6c', stripe: '#7fd0e6'},
  roetsnor: {fur: '#45404e', stripe: '#6f5238'},
  kerstman: {fur: '#ffdcbc', stripe: '#d8404a'},
  oliebol: {fur: '#c98440', stripe: '#fff6e8'},
  appelflap: {fur: '#eab565', stripe: '#a5602e'},
  vuurwerk: {fur: '#ee9440', stripe: '#fffaf2'},
  carbid: {fur: '#eda352', stripe: '#a69a94'},
  feestbeest: {fur: '#b08a62', stripe: '#6f5038'},
  vadertijd: {fur: '#fbd9b8', stripe: '#2f3a78'},
  capibara: {fur: '#c98f58', stripe: '#a86f42'},
  croupier: {fur: '#45404e', stripe: '#fffaf2'},
  jackpot: {fur: '#f2ad55', stripe: '#cf7f2f'},
  pokerface: {fur: '#a3a9ba', stripe: '#727a90'},
  gelukskat: {fur: '#fffaf0', stripe: '#e8a24a'},
  casinobaas: {fur: '#fffdf8', stripe: '#dfe3ee'},
  butler: {fur: '#f6e8d3', stripe: '#6f4c47'},
  kappertje: {fur: '#fffdf8', stripe: '#ee9a4a'},
  weduwe: {fur: '#6d5b8a', stripe: '#927db0'},
  placebo: {fur: '#c0b4aa', stripe: '#94867c'},
  distel: {fur: '#ef9d4c', stripe: '#c96f2c'},
  seance: {fur: '#eec3b1', stripe: '#d59a88'},
  haarbal: {fur: '#b7937a', stripe: '#9a745d'},
  baron: {fur: '#cfd3e0', stripe: '#9aa1b8'},
  schim: {fur: '#3a3157', stripe: '#5a4e80'},
  restjes: {fur: '#d98634', stripe: '#6b3512'},
  kat2027: {fur: '#fffdf8', stripe: '#f2bf45'},
  warrelsjaal: {fur: '#a88be0', stripe: '#d8404a'},
  doemsnorvrij: {fur: '#c9c4cf', stripe: '#3f8a60'},
  mosbaard: {fur: '#a3a884', stripe: '#6d8c4c'},
  rimpel: {fur: '#9fdcf0', stripe: '#5fb3dd'},
  dwaallicht: {fur: '#a5fbe6', stripe: '#49d8c4'},
  espresso: {fur: '#8f5d3e', stripe: '#fff3de'},
  stempel: {fur: '#efe0c4', stripe: '#c0394a'},
  warreluitvinder: {fur: '#a88be0', stripe: '#a9693c'},
  donderstaartwolk: {fur: '#8e9bd4', stripe: '#6f7db8'},
  niemand: {fur: '#1b2146', stripe: '#8f9bf0'},
  sterre: {fur: '#fbf8ff', stripe: '#cfc3ee'},
  iemand: {fur: '#4a3f9e', stripe: '#ffe9a8'},
  vonkpoot: {fur: '#b9b3bd', stripe: '#c86f3c'},
  delfje: {fur: '#fbfdff', stripe: '#2f62b5'},
  wafel: {fur: '#f6c469', stripe: '#dd9a42'},
  leeuw: {fur: '#f27b66', stripe: '#d8323f'},
  pretzel: {fur: '#4a4450', stripe: '#f6ecdf'},
  baguette: {fur: '#94a7c4', stripe: '#6d7f9d'},
  skipoot: {fur: '#f1ecef', stripe: '#d8323f'},
  berenmuts: {fur: '#f3b577', stripe: '#38313f'}
};
const catKey = () => 'kattentuin.v1.' + new URL('./', import.meta.url).pathname + '.cat';
// The fur of any cat, by its drawing.
export const furOf = file => { const name = file.replace(/^.*skin-|\.svg$/g, ''); return (CATS[name] || CATS[name.split('-')[0]] || CATS.miso).fur; };
export function chosenCat() {
  let saved = null;
  try { saved = JSON.parse(localStorage.getItem(catKey())); } catch {}
  const art = typeof saved?.art === 'string' && /^(assets\/)?skin-[\w-]+\.svg$/.test(saved.art) ? saved.art : 'assets/skin-miso.svg';
  const name = art.replace(/^.*skin-|\.svg$/g, '');
  return {id: saved?.id || 'miso', name, art: new URL(art, import.meta.url).href, ...(CATS[name] || CATS[name.split('-')[0]] || CATS.miso)};
}
// Recolours the orange drawn cats inside `root` (inline SVG) to the chosen cat's fur.
export function wearCat(root) {
  if (!root?.querySelectorAll) return;
  const cat = chosenCat();
  if (cat.name === 'miso') return;
  for (const [attr, from, to] of [['fill', '#f4a94a', cat.fur], ['stroke', '#f4a94a', cat.fur], ['fill', '#d9813c', cat.stripe], ['stroke', '#d9813c', cat.stripe]]) {
    for (const el of root.querySelectorAll(`[${attr}="${from}"]`)) el.setAttribute(attr, to);
  }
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

// Marks the page while someone plays with a keyboard, so only then a focus ring is drawn (basis.css).
if (typeof document !== 'undefined') {
  addEventListener('keydown', event => { if (/^(Tab|Arrow|Enter$| $)/.test(event.key)) document.documentElement.dataset.keys = ''; }, true);
  addEventListener('pointerdown', () => { delete document.documentElement.dataset.keys; }, true);
}
