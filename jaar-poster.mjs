// The poster at the end of "Jouw 2026": one picture with everything you made on the way (the photo, the colour, your card)
// and the numbers of your year as balloons. 1080 by 1920, so it fills the screen of a phone.
import {blend, clockText, players} from './jaar.mjs';
import {letter, widthOf} from './jaar-folie.mjs';
import {cardArt, cheers} from './jaar-kaart.mjs';
import {dice, pictureOf, rays, splat} from './jaar-kit.mjs';
import {printCat} from './jaar-lijf.mjs';
import {garden, lineUp} from './jaar-twee.mjs';
import {blossom} from './jaar-vuur.mjs';

const W = 1080, H = 1920;
// A drawing as a picture. Pictures inside it (the cats on the shelves, the games) go along with it.
async function picture(svg) {
  for (const file of new Set([...svg.matchAll(/href="(\.\/[^"]+)"/g)].map(([, name]) => name))) svg = svg.replaceAll(`href="${file}"`, `href="data:image/svg+xml;charset=utf-8,${encodeURIComponent(await (await fetch(file)).text())}"`);
  return pictureOf(svg);
}

// f: the numbers. photo: how the cats jumped ({w, h, feet, cats: [[file, pose, x, y, width, up, turn, row], …]}).
export async function print(f, photo) {
  const canvas = document.createElement('canvas'), ctx = canvas.getContext('2d'), t = text => globalThis.Language?.t(text) ?? text, locale = globalThis.Language?.locale || 'nl-NL', roll = dice(2026);
  canvas.width = W; canvas.height = H;
  try { await Promise.all([document.fonts.load('900 80px Gabarito'), document.fonts.load('800 80px Gabarito'), document.fonts.load('700 40px Gabarito')]); } catch {}
  const {color, name: tone} = f.aura, known = f.puzzles >= 5, type = players[f.player], who = known ? type : {...type, name: '2027 wordt jouw jaar', text: 'Het feest begint nu pas.'}, night = blend(color, '#120b3e', .84);
  const at = (x, y, turn, run) => { ctx.save(); ctx.translate(x, y); ctx.rotate(turn * Math.PI / 180); run(); ctx.restore(); };
  const text = (words, x, y, size, {fill = '#fff', weight = 900, align = 'center', most = W - 120, shade = false} = {}) => { ctx.save(); ctx.font = `${weight} ${size}px Gabarito, sans-serif`; const wide = ctx.measureText(words).width; if (wide > most) ctx.font = `${weight} ${Math.floor(size * most / wide)}px Gabarito, sans-serif`; if (shade) { ctx.shadowColor = 'rgb(15 5 50 / .55)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 4; } ctx.fillStyle = fill; ctx.textAlign = align; ctx.textBaseline = 'alphabetic'; ctx.fillText(words, x, y); ctx.restore(); };
  // Words that are too long for one line go on two.
  const lines = (words, x, y, size, most, more) => {
    ctx.font = `${more.weight || 700} ${size}px Gabarito, sans-serif`; const long = part => ctx.measureText(part).width, list = words.split(' '); let all = [words];
    if (long(words) > most) all = list.slice(1).map((_, i) => [list.slice(0, i + 1).join(' '), list.slice(i + 1).join(' ')]).reduce((best, pair) => Math.max(...pair.map(long)) < Math.max(...best.map(long)) ? pair : best, [words, '']);
    all.forEach((one, i) => text(one, x, y + (i - (all.length - 1) / 2) * size * 1.16, size, {...more, most}));
  };
  const paper = (x, y, w, h, r, fill, deep = 46) => { ctx.save(); ctx.shadowColor = 'rgb(12 4 40 / .5)'; ctx.shadowBlur = deep; ctx.shadowOffsetY = deep * .42; ctx.fillStyle = fill; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill(); ctx.restore(); };
  const foil = (words, x, base, high, tint, most = W) => {
    const list = Array.isArray(tint) ? tint : [tint], fits = widthOf(words, 1); high = Math.round(Math.min(high, most / fits));
    const bodies = [...words].map((char, i) => letter(char, high, list[i % list.length])); let left = x - bodies.reduce((sum, {advance}) => sum + advance, 0) * high / 2;
    bodies.forEach((body, i) => { const mid = left + body.advance * high / 2; at(mid, base - high * .5, ((i * 7919) % 11 - 5) * .6, () => { ctx.shadowColor = 'rgb(12 4 40 / .45)'; ctx.shadowBlur = high * .12; ctx.shadowOffsetY = high * .06; ctx.drawImage(body.canvas, left - body.pad * high - mid, high * .5 - body.base * high, body.width * high, body.height * high); }); left += body.advance * high; });
  };

  // The sky: the colour of your year, with light behind the photo.
  const sky = ctx.createRadialGradient(W / 2, 860, 60, W / 2, 900, 1240); sky.addColorStop(0, blend(color, '#ffffff', .42)); sky.addColorStop(.28, color); sky.addColorStop(.62, blend(color, '#3a1f8f', .62)); sky.addColorStop(1, night); ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgb(255 255 255 / .09)'; ctx.fill(new Path2D(rays(W / 2, 860, 1500, 22, .07)));
  const low = ctx.createLinearGradient(0, 1380, 0, H); low.addColorStop(0, night + '00'); low.addColorStop(.6, night + 'cc'); low.addColorStop(1, night); ctx.fillStyle = low; ctx.fillRect(0, 1380, W, H - 1380);
  const high = ctx.createLinearGradient(0, 0, 0, 620); high.addColorStop(0, night); high.addColorStop(1, night + '00'); ctx.fillStyle = high; ctx.fillRect(0, 0, W, 620);
  // Fireworks, stopped at their best moment.
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
  for (const [x, y, size, kind, tint, other] of [[128, 190, 124, 'pioen', '#ff9a5c', '#ffd34f'], [945, 172, 134, 'chrysant', '#ff6fa8', '#ffb3cf'], [968, 700, 128, 'kat', '#ffd34f', '#fff'], [104, 762, 96, 'hart', '#ff7fa8', '#fff'], [1010, 1010, 74, 'pioen', '#7fd8ff', '#c9b0ff'], [62, 520, 70, 'pioen', '#8ff0b8', '#7fd8ff']]) {
    const shape = kind === 'kat' || kind === 'hart', start = shape ? .5 : .12, light = ctx.createRadialGradient(x, y, 0, x, y, size * 1.5); light.addColorStop(0, tint + '66'); light.addColorStop(1, tint + '00'); ctx.globalAlpha = 1; ctx.fillStyle = light; ctx.fillRect(x - size * 1.5, y - size * 1.5, size * 3, size * 3);
    blossom({x, y, color: tint, other, kind, size}).forEach(({vx, vy, drag, g, color: bit}, i) => {
      if (!shape && i % 2) return;
      const place = time => { const far = (1 - Math.exp(-drag * time)) / drag; return [x + vx * far, y + vy * far + g * time * time * .3]; }, [ax, ay] = place(start), [bx, by] = place(.64), line = ctx.createLinearGradient(ax, ay, bx, by); line.addColorStop(0, bit.slice(0, 7) + '00'); line.addColorStop(1, bit);
      ctx.strokeStyle = line; ctx.lineWidth = shape ? 7 : 4.4; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke(); ctx.fillStyle = blend(bit, '#ffffff', .55); ctx.beginPath(); ctx.arc(bx, by, shape ? 4.6 : 3.2, 0, 7); ctx.fill();
    });
  }
  ctx.restore();
  for (let i = 0; i < 150; i++) { const x = roll() * W, y = roll() * H, size = 7 + roll() * 11; at(x, y, roll() * 360, () => { ctx.globalAlpha = .55 + roll() * .4; ctx.fillStyle = ['#ffd34f', '#ff8fb0', '#8fe3ff', '#9af0c0', '#fff', '#c9b0ff'][i % 6]; if (i % 5) ctx.fillRect(-size, -size * .5, size * 2, size); else { ctx.beginPath(); for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5, far = k % 2 ? size * .55 : size * 1.25; ctx.lineTo(Math.cos(a) * far, Math.sin(a) * far); } ctx.fill(); } }); }

  text(t('Mijn'), W / 2, 146, 84, {fill: '#ffeeb5', shade: true});
  foil('2026', W / 2, 432, 262, ['goud', 'roze', 'blauw', 'goud'], 900);

  // The photo, with everybody on it as they jumped.
  let shot = photo;
  if (!shot?.cats?.length) { const crew = lineUp(f, {w: 350, h: 408}); shot = {w: 350, h: 408, feet: crew.feet, cats: crew.cats.map(({file, pose, x, y, w, r}, i) => [file, pose, x, y, w, i % 2 ? .5 : .1, (i % 3 - 1) * 5, r])}; }
  const k = Math.min(790 / shot.w, 706 / shot.h), pw = shot.w * k, ph = shot.h * k, [back, ...cats] = await Promise.all([picture(`<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(pw)}" height="${Math.round(ph)}" viewBox="0 0 ${shot.w} ${shot.h}">${garden(shot.w, shot.h, {feet: shot.feet, left: 0, right: shot.w})}</svg>`), ...shot.cats.map(([file, pose]) => printCat(file, pose).catch(() => null))]);
  at(W / 2, 480 + (ph + 150) / 2, -2.6, () => {
    paper(-pw / 2 - 34, -ph / 2 - 75, pw + 68, ph + 150, 10, '#fffdf6', 60);
    ctx.save(); ctx.beginPath(); ctx.rect(-pw / 2, -ph / 2 - 41, pw, ph); ctx.clip(); ctx.translate(-pw / 2, -ph / 2 - 41); ctx.drawImage(back, 0, 0, pw, ph);
    shot.cats.forEach(([, , x, y, w, up, turn], i) => { if (!cats[i]) return; const {image, foot} = cats[i], s = w * k / 100; ctx.save(); ctx.translate(x * k, y * k - up * w * .56 * k - 70 * s); ctx.rotate(turn * Math.PI / 180); ctx.drawImage(image, -80 * s, (-foot - 14 + 70) * s, 170 * s, 170 * s); ctx.restore(); });
    const gloss = ctx.createLinearGradient(0, 0, pw, ph); gloss.addColorStop(.28, 'rgb(255 255 255 / 0)'); gloss.addColorStop(.36, 'rgb(255 255 255 / .16)'); gloss.addColorStop(.44, 'rgb(255 255 255 / 0)'); ctx.fillStyle = gloss; ctx.fillRect(0, 0, pw, ph); ctx.restore();
    text(t('De hele bende'), 0, ph / 2 + 41, 56, {fill: '#4a3550', most: pw - 40});
    ctx.fillStyle = 'rgb(255 236 170 / .88)'; for (const side of [-1, 1]) at(side * (pw / 2 + 12), -ph / 2 - 62, side * 42, () => ctx.fillRect(-88, -24, 176, 48));
  });

  // Your card on the left, the colour of your year on the right.
  const under = 480 + ph + 150, art = await picture(cardArt(f).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="732" height="1068" ')), me = await printCat(f.mine, cheers.includes(f.player) ? 'cheer' : 'sit').catch(() => null);
  at(198, under + 48, -8, () => {
    const s = 1.24; ctx.scale(s, s); ctx.translate(-122, -178); paper(0, 0, 244, 356, 22, type.color, 44); ctx.drawImage(art, 0, 0, 244, 356);
    if (me) { ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 244, 246); ctx.clip(); const c = 1.04, down = 251; ctx.drawImage(me.image, 122 - 80 * c, down - (me.foot + 14) * c, 170 * c, 170 * c); ctx.restore(); }
    ctx.fillStyle = '#fff3d4'; ctx.beginPath(); for (const [x, y] of [[6, 238], [238, 238], [228, 261], [238, 284], [6, 284], [16, 261]]) ctx.lineTo(x, y); ctx.fill(); text(t(who.name), 122, 269, 22, {fill: '#3a1838', most: 196}); lines(t(who.text), 122, 320, 16, 200, {weight: 700});
  });
  const mark = await picture(`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="-70 -70 140 140">${splat(0, 0, 1.15, blend(color, '#ffffff', .3), 6)}</svg>`);
  at(888, under + 60, 7, () => { ctx.drawImage(mark, -20, -330, 300, 300); paper(-132, -168, 264, 336, 14, '#fff', 40); ctx.fillStyle = color; ctx.beginPath(); ctx.roundRect(-114, -150, 228, 208, 8); ctx.fill(); lines(t(tone), 0, 104, 34, 230, {fill: '#2b1b3d', weight: 900}); text('2026', 0, 150, 26, {fill: '#7a6a8a', weight: 700}); });

  // The numbers: one large, three small.
  const number = value => Number(value).toLocaleString(locale), hours = Math.floor(f.minutes / 60);
  const herd = [number(f.cats.length), f.cats.length === 1 ? 'kat' : 'katten', 'roze'], [large, what] = f.puzzles ? [number(f.puzzles), f.puzzles === 1 ? 'puzzel' : 'puzzels'] : herd;
  foil(large, 548, under + 178, 158, 'goud', 330); text(t(what), 548, under + 252, 62, {shade: true});
  const small = [f.puzzles > 0 && herd, f.fastest && [clockText(f.fastest.ms), 'snelste puzzel', 'blauw'], f.flawless > 0 && [number(f.flawless), 'zonder fout', 'groen'], hours > 0 && [number(hours), hours === 1 ? 'uur gepuzzeld' : 'uren gepuzzeld', 'paars']].filter(Boolean).slice(0, 3);
  small.forEach(([value, name, tint], i) => { const x = W / 2 + (i - (small.length - 1) / 2) * 330; foil(value, x, 1728, 102, tint, 270); text(t(name), x, 1786, 40, {weight: 800, most: 300, shade: true}); });
  text('Kattentuin', W / 2, 1880, 56, {fill: '#ffeeb5', shade: true});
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
