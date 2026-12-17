// The 3D farm view: a canvas you drag, pinch and tap. It draws world3d.mjs through scene3d.mjs
// and tells farm.mjs what was tapped. It only runs while the page is visible.
import {camera, project, pan, render, pick} from './scene3d.mjs';
import {scene, bounds, camHome, POOLS} from './world3d.mjs';
import {icon} from './art.mjs';
import {isDoom, meteor, aurora} from '../season.mjs';

const ink = '#4a302b';
const images = new Map();
function image(key, src, onload) {
  let img = images.get(key);
  if (!img) {
    img = new Image();
    img.onload = onload;
    img.src = src;
    images.set(key, img);
  }
  return img.complete && img.naturalWidth ? img : null;
}
const iconSrc = id => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(icon(id).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" '));

// The evening comes at the real time of day: 0 by day, up to 1 deep in the night.
export function nightAt(date = new Date()) {
  const h = date.getHours() + date.getMinutes() / 60;
  if (h >= 19.5) return Math.min(1, (h - 19.5) / 2);
  if (h < 7) return Math.min(1, (7 - h) / 1.5);
  return 0;
}

// The golden hour: warm light around sunset and sunrise, 0 to 1.
export function duskAt(date = new Date()) {
  const h = date.getHours() + date.getMinutes() / 60;
  const peak = (a, m, b) => (h <= a || h >= b ? 0 : h < m ? (h - a) / (m - a) : (b - h) / (b - m));
  return Math.max(peak(17, 19, 20.6), peak(5.8, 7, 8.4));
}
const mix = (a, b, k) => {
  const x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16);
  return '#' + [16, 8, 0].map(s => Math.round((x >> s & 255) + ((y >> s & 255) - (x >> s & 255)) * k).toString(16).padStart(2, '0')).join('');
};
// Glints on the sea around the island, fixed in the world so they move with the camera.
const GLINTS = Array.from({length: 70}, (_, i) => {
  const a = i * 2.399, r = 1.22 + ((i * 37) % 23) / 23 * 0.9;
  return [Math.cos(a) * 18.2 * r, Math.sin(a) * 15.2 * r, i];
});

// insets() says how much of the top and bottom of the screen is covered by buttons and the tip.
export function createView({canvas, getState, now, onTap, calm, insets = () => ({top: 150, bottom: 130})}) {
  const ctx = canvas.getContext('2d');
  const cam = camera();
  const saved = JSON.parse(sessionStorage.getItem('farm-cam') || 'null');
  Object.assign(cam, {x: camHome.x, y: camHome.y}, saved && typeof saved.x === 'number' ? saved : {});
  let active = false, frame = 0, last = 0, hits = [], dirty = true, lit = null, litUntil = 0, cost = 0, frames = 0;
  // The coach's target ({tag, at}), a tap that still rings, and a camera glide that is under way.
  let coach = null, ring = null, glide = null;
  const pointers = new Map();
  let gesture = null;
  const redraw = () => { dirty = true; };
  const clampCam = () => {
    cam.zoom = Math.min(62, Math.max(13, cam.zoom));
    cam.x = Math.min(bounds.x1, Math.max(bounds.x0, cam.x));
    cam.y = Math.min(bounds.y1, Math.max(bounds.y0, cam.y));
  };
  // Phones see about 17 metres across at the start.
  const fitZoom = w => Math.max(18, Math.min(34, w / 17.5));
  const remember = () => sessionStorage.setItem('farm-cam', JSON.stringify({x: cam.x, y: cam.y, zoom: cam.zoom, yaw: cam.yaw}));

  function size() {
    const ratio = Math.min(2, devicePixelRatio || 1);
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (canvas.width !== Math.round(w * ratio) || canvas.height !== Math.round(h * ratio)) {
      canvas.width = Math.round(w * ratio);
      canvas.height = Math.round(h * ratio);
    }
    // The first time, fit the zoom to the screen: phones see about 16 metres across.
    if (!saved && !cam.fitted) { cam.zoom = fitZoom(w); cam.fitted = true; }
    cam.width = w;
    cam.height = h;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  // ---------- Sprites ----------
  function bubble(x, y, item, tone, count) {
    const r = 17, cy = y - r - 4;
    ctx.beginPath();
    ctx.moveTo(x - 6, cy + r - 2);
    ctx.lineTo(x, y);
    ctx.lineTo(x + 6, cy + r - 2);
    ctx.fillStyle = tone;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2;
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    const img = image(item, iconSrc(item), redraw);
    if (img) ctx.drawImage(img, x - 13, cy - 13, 26, 26);
    if (count > 1) badge(x + 14, cy - 13, count);
    return r + 4;
  }
  function badge(x, y, count) {
    ctx.beginPath();
    ctx.arc(x, y, 9, 0, Math.PI * 2);
    ctx.fillStyle = '#e8495a';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#fffbf4';
    ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.font = '900 11px ui-rounded, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(count), x, y + 0.5);
  }
  function pill(x, y, text, img, fill = '#fffbf4') {
    ctx.font = '900 12px ui-rounded, system-ui, sans-serif';
    const w = ctx.measureText(text).width + (img ? 26 : 16), h = 24, x0 = x - w / 2, y0 = y - h;
    ctx.beginPath();
    ctx.roundRect(x0, y0, w, h, 12);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = ink;
    ctx.stroke();
    if (img) ctx.drawImage(img, x0 + 4, y0 + 3, 18, 18);
    ctx.fillStyle = ink;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x0 + (img ? 23 : 8), y0 + h / 2 + 0.5);
    return h / 2 + 2;
  }
  const catSize = () => Math.max(30, Math.min(54, cam.zoom * 1.35));
  function drawSprite(c, s, x, y) {
    const time = performance.now();
    switch (s.kind) {
      case 'bubble': {
        const lift = calm() ? 0 : Math.sin(time / 380 + x) * 2.5;
        return bubble(x, y + lift, s.item, s.hungry ? '#ffe1df' : '#fff3b8', s.count);
      }
      case 'progress': {
        const r = 13, cy = y - r - 4;
        ctx.beginPath();
        ctx.arc(x, cy, r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,251,244,.92)';
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = ink;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(x, cy, r - 4, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - Math.max(0, Math.min(1, s.left))));
        ctx.lineWidth = 4;
        ctx.strokeStyle = '#8cc07a';
        ctx.stroke();
        const img = image(s.item, iconSrc(s.item), redraw);
        if (img) ctx.drawImage(img, x - 8, cy - 8, 16, 16);
        return r + 4;
      }
      case 'sparkle': {
        if (calm()) return 0;
        const k = (time / 900 + s.phase * 0.37) % 1;
        const a = Math.sin(k * Math.PI);
        ctx.save();
        ctx.globalAlpha = a;
        ctx.fillStyle = '#fff6c8';
        ctx.translate(x + Math.sin(s.phase) * 14, y - k * 14);
        ctx.rotate(k * 2);
        const r = 5 * a + 2;
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const rr = i % 2 ? r * 0.35 : r;
          ctx.lineTo(Math.cos(i / 8 * Math.PI * 2) * rr, Math.sin(i / 8 * Math.PI * 2) * rr);
        }
        ctx.fill();
        ctx.restore();
        return 0;
      }
      case 'price': return pill(x, y, String(s.amount), image('coin', iconSrc('coin'), redraw));
      case 'lock': return pill(x, y, 'Level ' + s.level, image('lock', iconSrc('lock'), redraw), '#f3e8da');
      case 'full': return pill(x, y, 'Schuur vol!', null, '#ffe1df');
      case 'badge': {
        const lift = calm() ? 0 : Math.abs(Math.sin(time / 300)) * 4;
        ctx.beginPath();
        ctx.arc(x, y - 16 - lift, 14, 0, Math.PI * 2);
        ctx.fillStyle = '#8cc07a';
        ctx.fill();
        ctx.lineWidth = 2.4;
        ctx.strokeStyle = ink;
        ctx.stroke();
        ctx.fillStyle = '#10200f';
        ctx.font = '900 15px ui-rounded, system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('✓', x, y - 15.5 - lift);
        if (s.count > 1) badge(x + 12, y - 28 - lift, s.count);
        return 18;
      }
      case 'wave': {
        if (calm()) return 0;
        const k = (time / 2600 + s.phase) % 1, a = Math.sin(k * Math.PI);
        const r = cam.zoom * (0.35 + k * 0.35);
        ctx.beginPath();
        ctx.ellipse(x, y, r, r * 0.32, 0, Math.PI * 1.1, Math.PI * 1.9);
        ctx.strokeStyle = `rgba(255,255,255,${0.75 * a})`;
        ctx.lineWidth = 2;
        ctx.stroke();
        return 0;
      }
      case 'smoke': {
        if (calm()) return 0;
        for (let i = 0; i < 3; i++) {
          const k = (time / 2200 + i / 3) % 1;
          ctx.beginPath();
          ctx.arc(x + Math.sin(k * 5 + i) * 6, y - k * 40, 4 + k * 8, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(240,236,230,${0.7 * (1 - k)})`;
          ctx.fill();
        }
        return 0;
      }
      case 'butterfly': {
        if (calm()) return 0;
        const flap = 0.25 + 0.75 * Math.abs(Math.sin(time / 85 + s.phase * 3)), r = Math.max(4, Math.min(9, cam.zoom * 0.2));
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(Math.sin(time / 700 + s.phase) * 0.3);
        ctx.fillStyle = s.color;
        ctx.strokeStyle = ink;
        ctx.lineWidth = 1.2;
        for (const side of [-1, 1]) {
          ctx.beginPath(); ctx.ellipse(side * r * 0.55 * flap, -r * 0.25, r * 0.6 * flap + 0.6, r * 0.72, side * 0.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.ellipse(side * r * 0.42 * flap, r * 0.42, r * 0.42 * flap + 0.6, r * 0.45, -side * 0.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
        ctx.fillStyle = ink;
        ctx.beginPath(); ctx.roundRect(-1.2, -r * 0.65, 2.4, r * 1.35, 1.2); ctx.fill();
        ctx.restore();
        return 0;
      }
      case 'firefly': {
        if (calm()) return 0;
        const k = 0.5 + 0.5 * Math.sin(time / 280 + s.phase * 2.1);
        ctx.beginPath(); ctx.arc(x, y, 10 * (0.6 + k * 0.4), 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,240,150,${0.28 * k})`; ctx.fill();
        ctx.beginPath(); ctx.arc(x, y, 2.6, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,246,160,${0.5 + k * 0.5})`; ctx.fill();
        return 0;
      }
      case 'cat': {
        const img = image('skin-' + s.skin, new URL('../assets/skin-' + s.skin + '.svg', import.meta.url).href, redraw);
        const w = catSize();
        ctx.beginPath();
        ctx.ellipse(x, y - 2, w * 0.32, w * 0.1, 0, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(45,74,28,.22)';
        ctx.fill();
        if (img) ctx.drawImage(img, x - w / 2, y - w, w, w);
        return w / 2;
      }
    }
    return 0;
  }

  // ---------- Drawing ----------
  function draw() {
    size();
    const time = performance.now();
    frames++;
    // Doemsdag: always a magic night, so the windows glow and the fireflies come out.
    cam.night = isDoom() ? Math.max(0.6, nightAt() * 0.8) : nightAt() * 0.8;
    const state = getState(), t = now();
    if (glide) {
      const k = Math.min(1, (time - glide.start) / glide.ms), e = 1 - Math.pow(1 - k, 3);
      for (const key of ['x', 'y', 'zoom', 'yaw']) cam[key] = glide.from[key] + (glide.to[key] - glide.from[key]) * e;
      if (k >= 1) { glide = null; remember(); }
    }
    const world = scene(state, t, calm() ? 0 : time, cam.night);
    // A tapped thing glows for a moment; otherwise the coach's target glows softly, on and off.
    world.lit = time < litUntil ? lit : coach && Math.floor(time / 700) % 2 === 0 ? coach.tag : null;
    if (time < litUntil && !calm()) {
      const k = 1 - (litUntil - time) / 320;
      world.pop = {tag: lit, k: 1 + Math.sin(k * Math.PI) * 0.09};
    }
    // The sea: lighter far away, deeper close by; warm at sunset, dark blue at night.
    const dusk = duskAt(), dark = Math.min(1, cam.night / 0.8);
    const sea = ctx.createLinearGradient(0, 0, 0, cam.height);
    if (isDoom()) {
      sea.addColorStop(0, '#2a6b58'); sea.addColorStop(.5, '#174438'); sea.addColorStop(1, '#0b231d');
    } else {
      sea.addColorStop(0, mix(mix('#7fd3ee', '#f2b893', dusk * 0.7), '#2f5580', dark));
      sea.addColorStop(1, mix(mix('#3fa2d4', '#5a8cc4', dusk * 0.5), '#1b3456', dark));
    }
    ctx.fillStyle = sea;
    ctx.fillRect(0, 0, cam.width, cam.height);
    if (!calm()) glints(time, dark);
    if (!calm()) clouds(time);
    hits = render(ctx, cam, world, drawSprite);
    if (!calm()) birds(time);
    if (dusk > 0.02 && !isDoom()) {
      ctx.fillStyle = `rgba(255,150,80,${dusk * 0.11})`;
      ctx.fillRect(0, 0, cam.width, cam.height);
    }
    if (cam.night > 0.05) {
      ctx.fillStyle = isDoom() ? `rgba(4,22,14,${cam.night * 0.2})` : `rgba(20,24,60,${cam.night * 0.22})`;
      ctx.fillRect(0, 0, cam.width, cam.height);
    }
    if (isDoom()) {
      // Northern lights over the island and a meteor now and then.
      aurora(ctx, cam.width, 0, cam.height * 0.3, calm() ? 0 : time);
      doomSpray(time);
      doomStorm(time);
      const k = (time % 6100) / 6100;
      if (!calm() && k < 0.35) meteor(ctx, cam.width * (1.05 - k * 1.9), cam.height * (0.04 + k * 0.3), Math.min(cam.width, cam.height) * 0.012, Math.PI * 0.82, Math.min(1, (0.35 - k) * 6));
    }
    if (ring) drawRing(time);
    if (coach) arrow(time);
    dirty = false;
    // An average of how long a frame takes, for the performance test.
    cost = cost * 0.9 + (performance.now() - time) * 0.1;
  }
  // Soft cloud shadows that drift over the island, under everything that stands on it.
  // ---------- Doemsdag ----------
  // Storm clouds hang along the top, and now and then green lightning strikes one of the whirlpools
  // in the sea (world3d.mjs draws those).
  const noise = n => { const v = Math.sin(n * 12.9898) * 43758.5453; return v - Math.floor(v); };
  const STRIKE_EVERY = 4300;
  // The strike goes to one of the whirlpools you can see (between the buttons at the top and the bottom).
  const strikeAt = time => {
    const n = Math.floor(time / STRIKE_EVERY), {top, bottom} = insets();
    const seen = POOLS.map(([gx, gy]) => project(cam, [gx, gy, -1.1]))
      .filter(([x, y]) => x > 10 && x < cam.width - 10 && y > top * 0.6 && y < cam.height - bottom * 0.7);
    return [n, (time % STRIKE_EVERY) / STRIKE_EVERY, seen.length ? seen[n % seen.length] : [0, -1]];
  };
  // Where the lightning hits: a ring of green spray spreading over the water.
  function doomSpray(time) {
    if (calm()) return;
    const [, k, [sx, sy]] = strikeAt(time);
    if (k > 0.3 || sy < 0) return;
    const a = 1 - k / 0.3;
    ctx.strokeStyle = `rgba(196,251,132,${a * 0.85})`; ctx.lineWidth = 2 + a * 3;
    ctx.beginPath(); ctx.ellipse(sx, sy, cam.zoom * (0.8 + (1 - a) * 4), cam.zoom * (0.45 + (1 - a) * 2.3), 0, 0, Math.PI * 2); ctx.stroke();
  }
  function doomStorm(time) {
    const w = cam.width, h = cam.height, u = Math.min(w, h), still = calm();
    const [n, k, [tx, ty]] = strikeAt(time), flash = still || k > 0.14 ? 0 : 1 - k / 0.14;
    // The bolt, jagged and forked, from the clouds to the whirlpool.
    if (flash > 0 && ty > 0) {
      ctx.fillStyle = `rgba(190,255,170,${flash * 0.14})`;
      ctx.fillRect(0, 0, w, h);
      const top = [tx + (noise(n) - 0.5) * u * 0.25, 0], points = [top];
      for (let i = 1; i < 7; i++) {
        const f = i / 7;
        points.push([top[0] + (tx - top[0]) * f + (noise(n * 7 + i) - 0.5) * u * 0.09, ty * f]);
      }
      points.push([tx, ty]);
      const [fx, fy] = points[3], fork = [fx + u * 0.08 * (noise(n + 3) > 0.5 ? 1 : -1), fy + ty * 0.2];
      for (const [width, color] of [[u * 0.03, `rgba(124,240,106,${flash * 0.3})`], [u * 0.012, `rgba(196,251,132,${flash * 0.8})`], [Math.max(1.5, u * 0.004), `rgba(255,255,240,${flash})`]]) {
        ctx.beginPath();
        points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
        ctx.moveTo(fx, fy); ctx.lineTo(fork[0], fork[1]);
        ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        ctx.stroke();
      }
    }
    // Storm clouds along the top, lit green from below when the lightning strikes.
    const drift = still ? 0 : time / 90;
    for (let layer = 0; layer < 2; layer++) {
      const r = u * (0.13 - layer * 0.035), y = -r * 0.3 + layer * r * 0.6, step = r * 1.1;
      const shift = (drift * (layer ? 1.6 : 1)) % step;
      for (let i = -1; i * step - shift < w + step; i++) {
        const x = i * step - shift, wob = noise(i + Math.floor(drift * (layer ? 1.6 : 1) / step) + layer * 50) * r * 0.3;
        const cloud = ctx.createRadialGradient(x, y + wob, r * 0.2, x, y + wob, r);
        cloud.addColorStop(0, layer ? '#26352d' : '#18221d');
        cloud.addColorStop(0.82, flash ? `rgba(110,220,120,${0.45 + flash * 0.5})` : layer ? '#2f4a3a' : '#1f2b25');
        cloud.addColorStop(1, 'rgba(32,44,38,0)');
        ctx.fillStyle = cloud;
        ctx.beginPath(); ctx.arc(x, y + wob, r, 0, Math.PI * 2); ctx.fill();
      }
    }
  }
  function clouds(time) {
    for (let i = 0; i < 3; i++) {
      const x = ((time / 900 + i * 13) % 50) - 25, y = -12 + i * 10;
      const [sx, sy] = project(cam, [x, y, 0]);
      ctx.beginPath();
      ctx.ellipse(sx, sy, cam.zoom * (3.2 + i * 0.6), cam.zoom * 1.4, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(30,60,40,.07)';
      ctx.fill();
    }
  }
  // Sunlight (or moonlight) twinkling on the waves.
  function glints(time, dark) {
    ctx.fillStyle = isDoom() ? 'rgba(160,255,140,.75)' : dark > 0.5 ? 'rgba(220,230,255,.8)' : 'rgba(255,255,255,.9)';
    for (const [gx, gy, i] of GLINTS) {
      const k = Math.sin(time / 520 + i * 1.7);
      if (k < 0.55) continue;
      const [x, y] = project(cam, [gx, gy, -1.1]);
      if (x < -10 || y < -10 || x > cam.width + 10 || y > cam.height + 10) continue;
      const r = (k - 0.55) / 0.45 * Math.max(3, cam.zoom * 0.14);
      ctx.beginPath();
      ctx.moveTo(x - r * 1.6, y); ctx.lineTo(x, y - r * 0.5); ctx.lineTo(x + r * 1.6, y); ctx.lineTo(x, y + r * 0.5);
      ctx.closePath();
      ctx.fill();
    }
  }
  // A pair of seagulls high over the water.
  function birds(time) {
    for (let i = 0; i < 2; i++) {
      const a = time / 9000 + i * 2.6;
      const [x, y] = project(cam, [Math.cos(a) * 21, Math.sin(a) * 17, 9 + i]);
      const flap = Math.sin(time / 160 + i) * 4;
      ctx.beginPath();
      ctx.moveTo(x - 9, y - flap);
      ctx.quadraticCurveTo(x - 4, y - 5, x, y);
      ctx.quadraticCurveTo(x + 4, y - 5, x + 9, y - flap);
      ctx.strokeStyle = 'rgba(255,255,255,.9)';
      ctx.lineWidth = 2.2;
      ctx.stroke();
    }
  }
  // A ring where the finger landed, so every tap answers.
  function drawRing(time) {
    const k = (time - ring.start) / 380;
    if (k >= 1) { ring = null; return; }
    ctx.beginPath();
    ctx.arc(ring.x, ring.y, 10 + k * 26, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(255,250,230,${0.9 * (1 - k)})`;
    ctx.lineWidth = 4 * (1 - k) + 1;
    ctx.stroke();
  }
  // The coach's arrow: it bounces above its target, or waits at the edge of the screen and points the way.
  function arrow(time) {
    const [x, y] = project(cam, coach.at), m = 34, {top, bottom} = insets();
    const bounce = calm() ? 0 : Math.abs(Math.sin(time / 260)) * 8;
    const onScreen = x > m && x < cam.width - m && y > top + m + 12 && y < cam.height - bottom;
    let ax = x, ay = y - 8 - bounce, angle = Math.PI / 2;
    if (!onScreen) {
      ax = Math.min(cam.width - m, Math.max(m, x));
      ay = Math.min(cam.height - bottom, Math.max(top + m + 6, y));
      angle = Math.atan2(y - ay, x - ax);
      ax -= Math.cos(angle) * bounce;
      ay -= Math.sin(angle) * bounce;
    }
    ctx.save();
    ctx.translate(ax, ay);
    ctx.rotate(angle - Math.PI / 2);
    ctx.beginPath();
    // An arrow pointing down (+y) with its tip at 0,0.
    ctx.moveTo(0, 0);
    ctx.lineTo(-15, -17);
    ctx.lineTo(-6, -17);
    ctx.lineTo(-6, -36);
    ctx.lineTo(6, -36);
    ctx.lineTo(6, -17);
    ctx.lineTo(15, -17);
    ctx.closePath();
    ctx.fillStyle = '#ffcf3a';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 3;
    ctx.lineJoin = 'round';
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  function loop(stamp) {
    frame = 0;
    if (!active) return;
    // Every frame while you touch it, 20 a second when it only breathes, and once a second when motion is reduced
    // (still often enough to show a crop that has ripened).
    const wait = pointers.size || glide || ring ? 0 : calm() ? 1000 : 48;
    if (dirty || stamp - last >= wait) {
      last = stamp;
      draw();
    }
    frame = requestAnimationFrame(loop);
  }
  function start() {
    if (active) return;
    active = true;
    dirty = true;
    frame = requestAnimationFrame(loop);
  }
  function stop() {
    active = false;
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
  }

  // ---------- Touch: drag to move, pinch to zoom and turn, tap to act ----------
  const point = event => {
    const box = canvas.getBoundingClientRect();
    return [event.clientX - box.left, event.clientY - box.top];
  };
  canvas.addEventListener('pointerdown', event => {
    // Capture keeps the drag going outside the canvas; it can fail for a pointer that is already gone.
    try { canvas.setPointerCapture(event.pointerId); } catch {}
    pointers.set(event.pointerId, point(event));
    glide = null;
    if (pointers.size === 1) gesture = {start: point(event), moved: 0, time: performance.now()};
    else gesture = {pinch: true, moved: 99};
    dirty = true;
  });
  canvas.addEventListener('pointermove', event => {
    if (!pointers.has(event.pointerId)) return;
    const before = [...pointers.values()];
    const prev = pointers.get(event.pointerId), next = point(event);
    pointers.set(event.pointerId, next);
    if (pointers.size === 1) {
      gesture.moved += Math.hypot(next[0] - prev[0], next[1] - prev[1]);
      if (gesture.moved > 8) pan(cam, next[0] - prev[0], next[1] - prev[1]);
    } else if (pointers.size === 2) {
      const after = [...pointers.values()];
      const span = p => Math.hypot(p[1][0] - p[0][0], p[1][1] - p[0][1]);
      const angle = p => Math.atan2(p[1][1] - p[0][1], p[1][0] - p[0][0]);
      cam.zoom *= span(after) / (span(before) || 1);
      cam.yaw += angle(after) - angle(before);
      const mid = p => [(p[0][0] + p[1][0]) / 2, (p[0][1] + p[1][1]) / 2];
      const a = mid(before), b = mid(after);
      pan(cam, b[0] - a[0], b[1] - a[1]);
    }
    clampCam();
    dirty = true;
  });
  const lift = event => {
    if (!pointers.has(event.pointerId)) return;
    const at = pointers.get(event.pointerId);
    pointers.delete(event.pointerId);
    if (gesture && !gesture.pinch && event.type === 'pointerup' && gesture.moved <= 8) {
      const tag = pick(hits, at[0], at[1]);
      ring = {x: at[0], y: at[1], start: performance.now()};
      if (tag) {
        lit = tag;
        litUntil = performance.now() + 320;
        const box = canvas.getBoundingClientRect();
        onTap(tag, {left: box.left + at[0] - 20, top: box.top + at[1] - 20, width: 40, height: 40});
      }
    }
    if (!pointers.size) { gesture = null; remember(); }
    dirty = true;
  };
  canvas.addEventListener('pointerup', lift);
  canvas.addEventListener('pointercancel', lift);
  canvas.addEventListener('wheel', event => {
    event.preventDefault();
    cam.zoom *= Math.exp(-event.deltaY * 0.0015);
    clampCam();
    remember();
    dirty = true;
  }, {passive: false});
  addEventListener('resize', redraw);

  const api = {
    start, stop, redraw,
    stats: () => ({frameMs: cost, frames}),
    home() { glideTo({x: camHome.x, y: camHome.y, yaw: -0.7, zoom: fitZoom(canvas.clientWidth || 375)}); },
    turn(step) { glideTo({yaw: cam.yaw + step}); },
    // Glides the camera so a world point sits in the middle of the screen.
    focus(at) { glideTo({x: at[0], y: at[1] + 1.5, zoom: Math.max(cam.zoom, 26)}); },
    setCoach(next) {
      const changed = JSON.stringify(next) !== JSON.stringify(coach);
      coach = next;
      if (changed) dirty = true;
    },
    // For tests: where a world point lands on the screen, and what is under a screen point.
    at: p => project(cam, p),
    tagAt: (x, y) => pick(hits, x, y),
    camera: cam
  };
  function glideTo(to) {
    const from = {x: cam.x, y: cam.y, zoom: cam.zoom, yaw: cam.yaw};
    to = {...from, ...to};
    to.x = Math.min(bounds.x1, Math.max(bounds.x0, to.x));
    to.y = Math.min(bounds.y1, Math.max(bounds.y0, to.y));
    if (calm()) { Object.assign(cam, to); remember(); dirty = true; return; }
    glide = {from, to, start: performance.now(), ms: 550};
    dirty = true;
  }
  canvas.farmView = api;
  return api;
}
