// The 3D farm view: a canvas you drag, pinch and tap. It draws world3d.mjs through scene3d.mjs
// and tells farm.mjs what was tapped. It only runs while the Hoeve tab is open and the page is visible.
import {camera, project, pan, render, pick} from './scene3d.mjs';
import {scene, bounds, camHome} from './world3d.mjs';
import {icon} from './art.mjs';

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

export function createView({canvas, getState, now, onTap, calm}) {
  const ctx = canvas.getContext('2d');
  const cam = camera();
  const saved = JSON.parse(sessionStorage.getItem('farm-cam') || 'null');
  Object.assign(cam, {x: camHome.x, y: camHome.y}, saved && typeof saved.x === 'number' ? saved : {});
  let active = false, frame = 0, last = 0, hits = [], dirty = true, lit = null, litUntil = 0, cost = 0, frames = 0;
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
    cam.night = nightAt() * 0.8;
    const state = getState(), t = now();
    const world = scene(state, t, calm() ? 0 : time, cam.night);
    world.lit = time < litUntil ? lit : null;
    ctx.fillStyle = cam.night > 0.3 ? '#2c4f78' : '#59bde0';
    ctx.fillRect(0, 0, cam.width, cam.height);
    hits = render(ctx, cam, world, drawSprite);
    if (cam.night > 0.05) {
      ctx.fillStyle = `rgba(20,24,60,${cam.night * 0.22})`;
      ctx.fillRect(0, 0, cam.width, cam.height);
    }
    dirty = false;
    // An average of how long a frame takes, for the performance test.
    cost = cost * 0.9 + (performance.now() - time) * 0.1;
  }
  function loop(stamp) {
    frame = 0;
    if (!active) return;
    // Every frame while you touch it, 20 a second when it only breathes, and once a second when motion is reduced
    // (still often enough to show a crop that has ripened).
    const wait = pointers.size ? 0 : calm() ? 1000 : 48;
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
      if (tag) {
        lit = tag;
        litUntil = performance.now() + 260;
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
    home() { Object.assign(cam, {x: camHome.x, y: camHome.y, yaw: -0.7, zoom: fitZoom(canvas.clientWidth || 375)}); remember(); dirty = true; },
    turn(step) { cam.yaw += step; remember(); dirty = true; },
    // For tests: where a world point lands on the screen, and what is under a screen point.
    at: p => project(cam, p),
    tagAt: (x, y) => pick(hits, x, y),
    camera: cam
  };
  canvas.farmView = api;
  return api;
}
