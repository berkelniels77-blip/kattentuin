// The poster at the end of "Jouw 2026", as a picture you can send, and the shapes of the fireworks. Used by jaar-doen.mjs.
import {blend, clockText, players} from './jaar.mjs';

// One rocket that opens: five kinds, one of them with the ears of a cat.
export function burst({x, y, color, other, kind, count}) {
  const bits = [], ears = angle => { const up = -Math.sin(angle), side = Math.cos(angle); return up > .45 && Math.abs(side) > .3 && Math.abs(side) < .84 ? 1.55 : 1; };
  for (let i = 0; i < count; i++) {
    const angle = i / count * Math.PI * 2, wild = Math.random();
    const speed = kind === 0 ? 210 * ears(angle) : kind === 1 ? 120 + 180 * wild : kind === 2 ? (i % 2 ? 250 : 130) : kind === 3 ? 230 * (.72 + .28 * Math.cos(angle * 5)) : 90 + 230 * Math.sqrt(wild);
    bits.push({x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, g: kind === 4 ? 150 : 70, drag: kind === 4 ? 1 : 1.7, age: 0, life: (kind === 4 ? 1.9 : 1.35) * (.8 + Math.random() * .4), r: kind === 0 ? 3.4 : 2.6, color: i % 3 ? color : other, blink: kind === 1 || kind === 4});
  }
  return bits;
}

const W = 1080, H = 1920;
const pictures = new Map();
function load(file) {
  if (!pictures.has(file)) pictures.set(file, (async () => {
    // Some browsers only draw a drawing that says how big it is.
    const text = (await (await fetch(file)).text()).replace(/<svg /, '<svg width="384" height="384" '), url = URL.createObjectURL(new Blob([text], {type: 'image/svg+xml'})), image = new Image();
    image.src = url;
    await image.decode();
    return image;
  })());
  return pictures.get(file);
}

// f: the numbers. photo: how the cats jumped, [[file, x, y, size, up, turn], …].
export async function print(f, photo) {
  const canvas = document.createElement('canvas'), ctx = canvas.getContext('2d'), t = text => globalThis.Language?.t(text) ?? text, locale = globalThis.Language?.locale || 'nl-NL';
  canvas.width = W; canvas.height = H;
  try { await document.fonts.load('900 80px Gabarito'); } catch {}
  const {color} = f.aura, who = f.puzzles >= 5 ? players[f.player] : {name: '2027 wordt jouw jaar', text: 'Het feest begint nu pas.', color: '#7a5fd6'}, dark = blend(color, '#1a1458', .86);
  const text = (words, x, y, size, {fill = '#fff', weight = 900, align = 'center', most = W - 120} = {}) => { ctx.font = `${weight} ${size}px Gabarito, sans-serif`; const wide = ctx.measureText(words).width; if (wide > most) ctx.font = `${weight} ${Math.floor(size * most / wide)}px Gabarito, sans-serif`; ctx.fillStyle = fill; ctx.textAlign = align; ctx.textBaseline = 'alphabetic'; ctx.fillText(words, x, y); };
  const box = (x, y, w, h, r, fill) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fillStyle = fill; ctx.fill(); };
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, dark); sky.addColorStop(.5, blend(color, '#5b2f8f', .62)); sky.addColorStop(1, color);
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
  // Fireworks behind the title.
  const works = (x, y, r, tint) => { ctx.strokeStyle = tint; ctx.lineWidth = 9; ctx.lineCap = 'round'; for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, far = i % 2 ? .7 : 1; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r * .34, y + Math.sin(a) * r * .34); ctx.lineTo(x + Math.cos(a) * r * far, y + Math.sin(a) * r * far); ctx.stroke(); } };
  works(120, 190, 120, '#ffd34f'); works(968, 130, 92, '#ff8fb0'); works(980, 420, 66, '#8fe0d0');
  for (let i = 0; i < 40; i++) { ctx.fillStyle = 'rgb(255 255 255 / .7)'; ctx.beginPath(); ctx.arc(i * 397 % W, i * 211 % 560, 2 + i % 3, 0, 7); ctx.fill(); }
  text(t('Mijn'), W / 2, 176, 92, {fill: '#ffe9a8'});
  text('2026', W / 2, 372, 250);

  // The photo, a little tilted, stuck on with two strips of tape.
  const actors = photo?.length ? photo : [[f.mine, .5, .97, .42, .2, 0]];
  const list = await Promise.all(actors.map(([file]) => load(file).catch(() => null)));
  ctx.save(); ctx.translate(W / 2, 770); ctx.rotate(-.028);
  ctx.shadowColor = 'rgb(15 8 40 / .45)'; ctx.shadowBlur = 50; ctx.shadowOffsetY = 22; box(-450, -325, 900, 690, 14, '#fffdf6'); ctx.shadowColor = 'transparent';
  ctx.beginPath(); ctx.rect(-415, -290, 830, 560); ctx.clip();
  const air = ctx.createLinearGradient(0, -290, 0, 270); air.addColorStop(0, '#7cc3ea'); air.addColorStop(1, '#cdeaf0'); ctx.fillStyle = air; ctx.fillRect(-415, -290, 830, 560);
  const hill = (y, fill, bend) => { ctx.fillStyle = fill; ctx.beginPath(); ctx.moveTo(-430, y); ctx.bezierCurveTo(-200, y - bend, 140, y + bend * .7, 430, y - bend * .4); ctx.lineTo(430, 300); ctx.lineTo(-430, 300); ctx.fill(); };
  hill(60, '#7cc58a', 90); hill(160, '#5fae72', 60);
  actors.forEach(([, x, y, big, up, turn], i) => { if (!list[i]) return; const size = big * 830 * .98; ctx.save(); ctx.translate(-415 + x * 830, -290 + y * 560 - up * size * .46); ctx.rotate(turn * Math.PI / 180); ctx.drawImage(list[i], -size / 2, -size, size, size); ctx.restore(); });
  ctx.restore();
  ctx.save(); ctx.translate(W / 2, 770); ctx.rotate(-.028); ctx.fillStyle = 'rgb(255 236 170 / .85)'; for (const side of [-1, 1]) { ctx.save(); ctx.translate(side * 420, -312); ctx.rotate(side * .7); ctx.fillRect(-85, -24, 170, 48); ctx.restore(); }
  text(t(f.aura.name), 0, 338, 50, {fill: '#4a3550', weight: 800, most: 780}); ctx.restore();

  // Four numbers that say something.
  const number = value => Number(value).toLocaleString(locale), all = [f.puzzles > 0 && [number(f.puzzles), f.puzzles === 1 ? 'puzzel' : 'puzzels'], [number(f.cats.length), f.cats.length === 1 ? 'kat' : 'katten'], f.fastest && [clockText(f.fastest.ms), 'snelste'], f.flawless > 0 && [number(f.flawless), 'zonder fout'], f.minutes >= 60 && [number(Math.floor(f.minutes / 60)), Math.floor(f.minutes / 60) === 1 ? 'uur gepuzzeld' : 'uren gepuzzeld']].filter(Boolean).slice(0, 4);
  const wide = (W - 120 - (all.length - 1) * 24) / all.length;
  all.forEach(([value, name], i) => { const x = 60 + i * (wide + 24); box(x, 1200, wide, 200, 36, 'rgb(255 255 255 / .16)'); text(value, x + wide / 2, 1302, 84, {most: wide - 30}); text(t(name), x + wide / 2, 1360, 34, {weight: 700, fill: '#fff4d6', most: wide - 24}); });

  // Who you are, with your own cat.
  box(60, 1446, W - 120, 300, 48, who.color); ctx.fillStyle = 'rgb(255 255 255 / .16)'; ctx.beginPath(); ctx.arc(230, 1596, 128, 0, 7); ctx.fill();
  const mine = await load(f.mine).catch(() => null); if (mine) ctx.drawImage(mine, 112, 1476, 236, 236);
  text(t('Dit ben jij in 2026') === 'Dit ben jij in 2026' ? 'Dit ben ik' : 'This is me', 390, 1546, 38, {align: 'left', weight: 700, fill: '#fff4d6', most: 580}); text(t(who.name), 390, 1628, 78, {align: 'left', most: 580}); text(t(who.text), 390, 1688, 34, {align: 'left', weight: 700, most: 590});
  text('Kattentuin', W / 2, 1852, 62, {fill: '#fff'});
  return new Promise((yes, no) => canvas.toBlob(blob => blob ? yes(blob) : no(Error('poster')), 'image/png'));
}

// Gives back what to say, or nothing when the phone itself shows that it worked.
export async function share(blob) {
  const file = new File([blob], 'kattentuin-2026.png', {type: 'image/png'});
  if (navigator.canShare?.({files: [file]})) { try { await navigator.share({files: [file]}); } catch {} return ''; }
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob); link.download = file.name; link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 5000);
  return 'De poster is opgeslagen.';
}
