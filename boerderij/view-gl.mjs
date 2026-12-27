// The farm in real 3D (WebGL): soft sunlight with real shadows, a sea with waves and foam,
// crops and trees that sway, and windows that glow at night.
// You play it with your hands: swipe over ripe fields to harvest them all, over animals to feed them
// or collect, and your own cat walks to wherever you are working.
// Phones without WebGL keep the older canvas view (view3d.mjs). Both use the layout in world3d.mjs.
import {createRenderer, lightMatrix} from './gl3d.mjs';
import {M4, norm, sub, cross, dot, boundsOf, rayBox, rayMesh} from './mesh.mjs';
import {parts as farmParts, live, movingMeshes, seaMesh} from './world-gl.mjs';
import {bounds, camHome, plotSpot, PLOT, spots, penSize} from './world3d.mjs';
import {nightAt, duskAt} from './view3d.mjs';
import {icon} from './art.mjs';
import {isCasino, isDoom, isManor, isWinter, chosenCat} from '../season.mjs';

const ink = '#35242f';
const FOV = 32 * Math.PI / 180;
const ZOOM_MIN = 13, ZOOM_MAX = 62;
const mix3 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

// ---------- Light: day, the golden hour and night ----------
const SUN_DAY = norm([-0.3, -0.62, 0.85]), SUN_LOW = norm([-0.62, -0.62, 0.5]);
const LIGHT = {
  day: {sunCol: [0.58, 0.55, 0.48], sky: [0.5, 0.55, 0.62], ground: [0.47, 0.45, 0.36], fog: [0.74, 0.88, 0.97], glass: [0.62, 0.8, 0.92],
    deep: [0.12, 0.5, 0.75], shallow: [0.4, 0.83, 0.87], foam: [1, 1, 1], skyTint: [0.82, 0.92, 1]},
  dusk: {sunCol: [0.7, 0.47, 0.3], sky: [0.5, 0.45, 0.56], ground: [0.45, 0.38, 0.32], fog: [0.99, 0.8, 0.66], glass: [0.95, 0.75, 0.55],
    deep: [0.2, 0.42, 0.66], shallow: [0.55, 0.75, 0.8], foam: [1, 0.95, 0.88], skyTint: [1, 0.8, 0.65]},
  night: {sunCol: [0.2, 0.24, 0.38], sky: [0.26, 0.31, 0.46], ground: [0.15, 0.15, 0.2], fog: [0.1, 0.15, 0.28], glass: [0.3, 0.35, 0.5],
    deep: [0.05, 0.13, 0.27], shallow: [0.12, 0.27, 0.4], foam: [0.65, 0.72, 0.85], skyTint: [0.25, 0.32, 0.52]}
};
// Doemsdag: the sea turns green-grey; the rest is a calm evening.
const DOOM_SEA = {deep: [0.07, 0.3, 0.27], shallow: [0.24, 0.55, 0.45], skyTint: [0.4, 0.62, 0.55]};
// The Christmas week: cold, clear water and a pale sky. Snow per part of the farm: [on green, on everything else].
const WINTER_SEA = {deep: [0.2, 0.47, 0.68], shallow: [0.62, 0.86, 0.94], skyTint: [0.9, 0.95, 1], fog: [0.85, 0.92, 0.98]};
const SNOW = {island: [1, 0], decor: [1, 0.9], house: [1, 0.95], barn: [1, 0.95], board: [1, 0.95], shop: [1, 0.95], pen: [1, 0.9], buyplot: [1, 0]};
export function lightFor(night, dusk, doom, winter) {
  const out = {};
  for (const key of Object.keys(LIGHT.day)) out[key] = mix3(mix3(LIGHT.day[key], LIGHT.dusk[key], dusk), LIGHT.night[key], night);
  if (doom) for (const key of Object.keys(DOOM_SEA)) out[key] = mix3(DOOM_SEA[key], LIGHT.night[key], Math.max(0, night - 0.35));
  if (winter) for (const key of Object.keys(WINTER_SEA)) out[key] = mix3(mix3(WINTER_SEA[key], LIGHT.dusk[key], dusk * 0.7), LIGHT.night[key], night);
  out.sun = norm(mix3(SUN_DAY, SUN_LOW, dusk));
  return out;
}

// ---------- The camera ----------
// cam.zoom is pixels per metre at the point you look at, so a saved camera of the old view still fits.
// Zoomed out you look down steeply; zoomed in you see more from the side.
export function cameraView(cam) {
  const w = cam.width, h = cam.height;
  const k = Math.max(0, Math.min(1, Math.log(cam.zoom / ZOOM_MIN) / Math.log(ZOOM_MAX / ZOOM_MIN)));
  const el = (60 - 22 * k) * Math.PI / 180;
  const dist = (h / 2) / (cam.zoom * Math.tan(FOV / 2));
  const fx = Math.sin(cam.yaw), fy = Math.cos(cam.yaw);
  const target = [cam.x, cam.y, 0];
  const eye = [cam.x - fx * Math.cos(el) * dist, cam.y - fy * Math.cos(el) * dist, Math.sin(el) * dist];
  // The point you look at sits a little below the middle, like in the old view.
  const proj = M4.mul(M4.T(0, -0.04, 0), M4.perspective(FOV, w / Math.max(1, h), dist * 0.2, dist * 5));
  const vp = M4.mul(proj, M4.lookAt(eye, target, [0, 0, 1]));
  const right = [fy, -fx, 0], forward = norm(sub(target, eye));
  return {vp, inv: M4.invert(vp), eye, right, up: cross(right, forward), forward, el, focal: (h / 2) / Math.tan(FOV / 2), width: w, height: h};
}
// Where a world point lands on the screen: [x, y, depth]; depth <= 0 is behind you.
export function toScreen(F, p) {
  const q = M4.point(F.vp, p);
  return [(q[0] * 0.5 + 0.5) * F.width, (0.5 - q[1] * 0.5) * F.height, q[3]];
}
// The line from your eye through a screen point.
export function rayAt(F, x, y) {
  const nx = x / F.width * 2 - 1, ny = 1 - y / F.height * 2;
  const a = M4.point(F.inv, [nx, ny, -1]), b = M4.point(F.inv, [nx, ny, 1]);
  const o = [a[0], a[1], a[2]];
  return {o, d: norm(sub([b[0], b[1], b[2]], o))};
}
export function groundAt(ray, z = 0) {
  if (Math.abs(ray.d[2]) < 1e-6) return null;
  const t = (z - ray.o[2]) / ray.d[2];
  return t > 0 ? [ray.o[0] + ray.d[0] * t, ray.o[1] + ray.d[1] * t, z] : null;
}
export function raySphere(o, d, c, r) {
  const L = sub(c, o), tc = dot(L, d), d2 = dot(L, L) - tc * tc;
  if (d2 > r * r) return Infinity;
  const t = tc - Math.sqrt(r * r - d2);
  return t > 0 ? t : Infinity;
}
// The nearest thing a ray hits: animals and the boat by their pick spheres, the rest by their triangles.
// parts: [{tag, data, box}]; instances: [{tag, pick: {at, r}}].
export function pick3d(ray, parts, instances = []) {
  let best = Infinity, tag = null;
  for (const inst of instances) {
    if (!inst.pick) continue;
    const d = raySphere(ray.o, ray.d, inst.pick.at, inst.pick.r);
    if (d < best) { best = d; tag = inst.tag; }
  }
  for (const part of parts) {
    if (rayBox(ray.o, ray.d, part.box) >= best) continue;
    const d = rayMesh(ray.o, ray.d, part.data, part.box);
    if (d < best) { best = d; tag = part.tag; }
  }
  return {tag, distance: best};
}

// ---------- Pictures for the floating signs ----------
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

// insets() says how much of the top and bottom of the screen is covered by buttons and the tip.
// canSwipe(tag) says whether a swipe over this thing does something now; onSwipe(tag, rect) does it; onSwipeEnd() ends the swipe.
export function createGLView({canvas, getState, now, onTap, calm, insets = () => ({top: 150, bottom: 130}),
  canSwipe = () => false, onSwipe = () => {}, onSwipeEnd = () => {}, onFail = () => {}}) {
  let renderer = null;
  try { renderer = createRenderer(canvas); } catch (error) { console.warn('Kattenhoeve 3D:', error); }
  if (!renderer) return null;
  // Signs, bubbles and the arrow are drawn on a flat canvas on top, so they stay sharp.
  const overlay = document.createElement('canvas');
  overlay.className = 'world world-overlay';
  overlay.setAttribute('aria-hidden', 'true');
  canvas.after(overlay);
  const ctx = overlay.getContext('2d');
  const me = chosenCat();

  // A little west of the flat view's home, so the next field for sale is on screen at the start.
  const HOME = {x: camHome.x - 0.8, y: camHome.y - 0.6};
  const cam = {x: HOME.x, y: HOME.y, zoom: 22, yaw: -0.7, width: 375, height: 700, night: 0};
  let saved = null;
  try { saved = JSON.parse(sessionStorage.getItem('farm-cam') || 'null'); } catch {}
  if (saved && typeof saved.x === 'number') Object.assign(cam, saved);
  let F = null, active = false, frame = 0, last = 0, dirty = true, cost = 0, frames = 0, broken = false;
  let coach = null, ring = null, glide = null, instances = [], hits = [], cardHits = [], lastSun = null, shadowDirty = true;
  const pops = new Map(), flashes = [], trail = [];
  const pointers = new Map();
  let gesture = null;
  const redraw = () => { dirty = true; };
  const clampCam = () => {
    cam.zoom = Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, cam.zoom));
    cam.x = Math.min(bounds.x1, Math.max(bounds.x0, cam.x));
    cam.y = Math.min(bounds.y1, Math.max(bounds.y0, cam.y));
  };
  // Phones see about 17 metres across at the start.
  const fitZoom = w => Math.max(18, Math.min(34, w / 17.5));
  const remember = () => { try { sessionStorage.setItem('farm-cam', JSON.stringify({x: cam.x, y: cam.y, zoom: cam.zoom, yaw: cam.yaw})); } catch {} };

  function size() {
    const ratio = Math.min(2, devicePixelRatio || 1);
    const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight;
    for (const c of [canvas, overlay]) {
      if (c.width !== Math.round(w * ratio) || c.height !== Math.round(h * ratio)) {
        c.width = Math.round(w * ratio);
        c.height = Math.round(h * ratio);
      }
    }
    if (!saved && !cam.fitted) { cam.zoom = fitZoom(w); cam.fitted = true; }
    cam.width = w;
    cam.height = h;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  // ---------- The farm's meshes: built once, and again only when that part changes ----------
  const sea = renderer.mesh(seaMesh());
  const moving = Object.fromEntries(Object.entries(movingMeshes()).map(([id, data]) => [id, renderer.mesh(data)]));
  const built = new Map();
  // Builds what changed; a big first build is spread over a few frames so the page never freezes.
  function syncParts(state, t, budget) {
    const list = farmParts(state, t), ids = new Set(list.map(p => p.id));
    for (const [id, old] of built) if (!ids.has(id)) { renderer.free(old.mesh); built.delete(id); shadowDirty = true; }
    const start = performance.now();
    list.sort((a, b) => (a.id === 'decor') - (b.id === 'decor'));
    for (const part of list) {
      const old = built.get(part.id);
      if (old && old.key === part.key) continue;
      if (built.size && performance.now() - start > budget) { dirty = true; break; }
      const data = new Float32Array(part.build());
      if (old) renderer.free(old.mesh);
      built.set(part.id, {id: part.id, key: part.key, tag: part.tag, anchor: part.anchor, mesh: renderer.mesh(data), box: boundsOf(data),
        born: old && !calm() ? performance.now() : 0});
      shadowDirty = true;
    }
  }
  // Something you just tapped (or that just changed) bounces for a moment.
  function bounce(anchor, k) {
    const [x, y] = anchor;
    return M4.mul(M4.mul(M4.T(x, y, 0), M4.S(1 + k * 0.5, 1 + k * 0.5, 1 + k)), M4.T(-x, -y, 0));
  }
  function popOf(tag, time) {
    const until = tag && pops.get(tag);
    if (!until) return 0;
    if (time >= until) { pops.delete(tag); return 0; }
    return Math.sin((1 - (until - time) / 320) * Math.PI) * 0.09;
  }
  // Tapped things light up; the coach's target glows softly on and off.
  function markOf(tag, time) {
    if (!tag) return null;
    if (pops.has(tag)) return [1, 0.97, 0.8, 0.28];
    if (coach && coach.tag === tag) return [1, 0.92, 0.5, 0.1 + (calm() ? 0.05 : 0.1 * Math.sin(time / 260))];
    return null;
  }

  // ---------- Your own cat ----------
  const cat = {x: 0.1, y: -0.7, tx: 0.1, ty: -0.7, flip: false, walking: false};
  const goalFor = tag => {
    const [kind, a] = tag.split(':');
    const near = (p, d) => {
      const dx = cat.x - p[0], dy = cat.y - p[1], l = Math.hypot(dx, dy) || 1;
      return l < d ? [cat.x, cat.y] : [p[0] + dx / l * d, p[1] + dy / l * d];
    };
    if (kind === 'plot' || kind === 'buyplot') {
      const [x0, y0] = plotSpot(kind === 'plot' ? Number(a) : getState().plots.length);
      return near([x0 + PLOT / 2, y0 + PLOT / 2], 1.75);
    }
    if (kind === 'animal') { const inst = instances.find(n => n.tag === tag); return inst ? near(inst.pick.at, 1.2) : null; }
    if (kind === 'pen') return [spots[a][0], spots[a][1] + penSize[a][1] + 0.6];
    if (kind === 'shop') return [spots[a][0] + 0.9, spots[a][1] - 2.4];
    if (kind === 'barn') return [spots.barn[0] + 1.3, spots.barn[1] - 3.7];
    if (kind === 'house') return [spots.house[0] + 1.3, spots.house[1] - 2.7];
    if (kind === 'board') return [spots.board[0] + 2.2, spots.board[1] - 1.6];
    return null;
  };
  function walkTo(tag) {
    const goal = tag && goalFor(tag);
    if (!goal) return;
    [cat.tx, cat.ty] = goal;
    if (calm()) [cat.x, cat.y] = goal;
  }
  function stepCat(dt) {
    const dx = cat.tx - cat.x, dy = cat.ty - cat.y, l = Math.hypot(dx, dy);
    cat.walking = l > 0.03;
    if (!cat.walking) return;
    const step = Math.min(l, dt * 3.8);
    cat.x += dx / l * step;
    cat.y += dy / l * step;
    // Turn to the way it walks, as seen on the screen.
    const side = dx * F.right[0] + dy * F.right[1];
    if (Math.abs(side) > 0.02) cat.flip = side < 0;
  }
  // Cats are pictures that always face you.
  const skins = new Map();
  function skin(key, src) {
    let entry = skins.get(key);
    if (!entry) {
      entry = {texture: null};
      skins.set(key, entry);
      const img = new Image();
      img.onload = () => {
        const c = document.createElement('canvas');
        c.width = c.height = 256;
        c.getContext('2d').drawImage(img, 0, 0, 256, 256);
        entry.texture = renderer.texture(c);
        dirty = true;
      };
      img.src = src;
    }
    return entry.texture;
  }
  const skinUrl = id => new URL('../assets/skin-' + id + '.svg', import.meta.url).href;

  // ---------- Drawing ----------
  let lastTime = performance.now();
  function draw() {
    size();
    const time = performance.now(), anim = calm() ? 0 : time, dt = Math.min(0.1, (time - lastTime) / 1000);
    lastTime = time;
    frames++;
    const doom = isDoom();
    // The casino week is a long evening: just dark enough for the lights.
    const casino = isCasino(), night = doom ? Math.max(0.35, nightAt() * 0.8) : Math.max(casino ? 0.3 : isManor() ? 0.42 : 0, nightAt() * 0.8), dusk = doom || isManor() ? 0 : casino ? Math.max(0.75, duskAt()) : duskAt();
    cam.night = night;
    const state = getState(), t = now();
    if (glide) {
      const k = Math.min(1, (time - glide.start) / glide.ms), e = 1 - Math.pow(1 - k, 3);
      for (const key of ['x', 'y', 'zoom', 'yaw']) cam[key] = glide.from[key] + (glide.to[key] - glide.from[key]) * e;
      if (k >= 1) { glide = null; remember(); }
    }
    syncParts(state, t, 24);
    F = cameraView(cam);
    stepCat(dt);
    const winter = isWinter(), L = lightFor(night, dusk, doom, winter);
    if (!lastSun || dot(lastSun, L.sun) < 0.99995) { lastSun = L.sun; shadowDirty = true; }
    const world = live(state, t, anim, night);
    instances = world.instances;
    const opaque = [], casters = [];
    for (const part of built.values()) {
      let k = popOf(part.tag, time);
      if (part.born) {
        const u = (time - part.born) / 380;
        if (u >= 1) part.born = 0;
        else k = Math.max(k, Math.sin(u * Math.PI) * 0.12 * (1 - u * 0.4));
      }
      opaque.push({mesh: part.mesh, model: k && part.anchor ? bounce(part.anchor, k) : null, mark: markOf(part.tag, time), snow: winter ? SNOW[part.id.split(':')[0]] : null});
      if (part.id !== 'island') casters.push({mesh: part.mesh});
    }
    for (const inst of instances) {
      const k = popOf(inst.tag, time);
      const model = k && inst.pick ? M4.mul(bounce(inst.pick.at, k), inst.model) : inst.model;
      opaque.push({mesh: moving[inst.mesh], model, mark: markOf(inst.tag, time)});
    }
    // The cats: customers at the board and your own cat.
    const tint = mix3([1, 1, 1], [0.55, 0.6, 0.8], night);
    const cards = [], blobs = world.blobs.slice();
    cardHits = [];
    for (const c of world.cards) {
      const texture = skin('skin-' + c.skin, skinUrl(c.skin));
      if (texture) cards.push({texture, at: c.at, w: c.size, h: c.size, flip: c.flip, tint});
      cardHits.push({at: c.at, size: c.size, tag: c.tag});
    }
    const hop = cat.walking && !calm() ? Math.abs(Math.sin(time / 105)) * 0.13 : 0;
    const mine = skin('me', me.art);
    if (mine) cards.push({texture: mine, at: [cat.x, cat.y, hop], w: 1.4, h: 1.4, flip: cat.flip, tint});
    cardHits.push({at: [cat.x, cat.y, hop], size: 1.4, tag: 'me'});
    blobs.push({x: cat.x, y: cat.y, rx: 0.42, ry: 0.3, alpha: 0.32 - hop});
    const ok = renderer.frame({
      view: F.vp, eye: F.eye, right: F.right, up: F.up, time: anim / 1000, fog: L.fog, fogArea: [0, 0, 34, 95],
      light: {matrix: lightMatrix(L.sun), sun: L.sun, sunCol: L.sunCol, sky: L.sky, ground: L.ground, glass: L.glass, night},
      casters, shadowDirty, opaque, blobs, cards,
      water: {mesh: sea, deep: L.deep, shallow: L.shallow, foam: L.foam, skyTint: L.skyTint}
    });
    if (ok) shadowDirty = false;
    drawOverlay(world.sprites, time, night, dusk);
    dirty = false;
    cost = cost * 0.9 + (performance.now() - time) * 0.1;
  }

  // ---------- The flat layer on top: bubbles, signs, the arrow ----------
  function bubble(x, y, item, tone, count) {
    const r = 19, cy = y - r - 4;
    ctx.beginPath();
    ctx.moveTo(x - 6, cy + r - 2);
    ctx.lineTo(x, y);
    ctx.lineTo(x + 6, cy + r - 2);
    ctx.fillStyle = tone;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x, cy, r, 0, Math.PI * 2);
    ctx.fill();
    const img = image(item, iconSrc(item), redraw);
    if (img) ctx.drawImage(img, x - 13, cy - 13, 26, 26);
    if (count > 1) badge(x + 14, cy - 13, count);
    return {x, y: cy, r: r + 6};
  }
  function badge(x, y, count) {
    ctx.beginPath();
    ctx.arc(x, y, 10, 0, Math.PI * 2);
    ctx.fillStyle = ink;
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = '800 13px Gabarito, ui-rounded, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(count), x, y + 0.5);
  }
  function pill(x, y, text, img, fill = '#fff') {
    text = globalThis.Language?.t(text) ?? text;
    ctx.font = '800 14px Gabarito, ui-rounded, system-ui, sans-serif';
    const w = ctx.measureText(text).width + (img ? 33 : 22), h = 30;
    // A sign whose point is on screen stays readable: it slides in from the edge.
    // At the bottom right it stops before the two camera buttons.
    const edge = y > cam.height - 212 && y < cam.height - 56 ? 70 : 6;
    if (x > 0 && x < cam.width) x = Math.min(cam.width - edge - w / 2, Math.max(6 + w / 2, x));
    const x0 = x - w / 2, y0 = y - h;
    ctx.beginPath();
    ctx.roundRect(x0, y0, w, h, 15);
    ctx.fillStyle = fill;
    ctx.fill();
    if (img) ctx.drawImage(img, x0 + 6, y0 + 5, 20, 20);
    ctx.fillStyle = ink;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x0 + (img ? 28 : 11), y0 + h / 2 + 0.5);
    return {x, y: y0 + h / 2, r: Math.max(w / 2, 16)};
  }
  function sprite(s, x, y, ppu, time) {
    switch (s.kind) {
      case 'bubble': {
        const lift = calm() ? 0 : Math.sin(time / 380 + x) * 2.5;
        return bubble(x, y + lift, s.item, s.hungry ? '#ffd9d5' : '#f9c04a', s.count);
      }
      case 'progress': {
        const r = 13, cy = y - r - 4;
        ctx.beginPath();
        ctx.arc(x, cy, r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,.94)';
        ctx.fill();
        ctx.beginPath();
        ctx.arc(x, cy, r - 4, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - Math.max(0, Math.min(1, s.left))));
        ctx.lineWidth = 4;
        ctx.strokeStyle = '#2c7d55';
        ctx.stroke();
        const img = image(s.item, iconSrc(s.item), redraw);
        if (img) ctx.drawImage(img, x - 8, cy - 8, 16, 16);
        return {x, y: cy, r: r + 6};
      }
      case 'sparkle': {
        if (calm()) return null;
        for (let i = 0; i < 2; i++) {
          const k = (time / 900 + s.phase * 0.37 + i * 0.5) % 1, a = Math.sin(k * Math.PI);
          ctx.save();
          ctx.globalAlpha = a;
          ctx.fillStyle = '#fff6c8';
          ctx.translate(x + Math.sin(s.phase + i * 2.4) * ppu * 0.7, y - k * 16);
          ctx.rotate(k * 2);
          const r = 5 * a + 2;
          ctx.beginPath();
          for (let j = 0; j < 8; j++) {
            const rr = j % 2 ? r * 0.35 : r;
            ctx.lineTo(Math.cos(j / 8 * Math.PI * 2) * rr, Math.sin(j / 8 * Math.PI * 2) * rr);
          }
          ctx.fill();
          ctx.restore();
        }
        return null;
      }
      case 'price': return pill(x, y, String(s.amount), image('coin', iconSrc('coin'), redraw));
      case 'lock': return pill(x, y, 'Level ' + s.level, image('lock', iconSrc('lock'), redraw), 'rgba(255,255,255,.82)');
      case 'full': return pill(x, y, 'Schuur vol!', null, '#ffd9d5');
      case 'label': return pill(x, y, s.text, image('clock', iconSrc('clock'), redraw));
      case 'badge': {
        const lift = calm() ? 0 : Math.abs(Math.sin(time / 300)) * 4;
        ctx.beginPath();
        ctx.arc(x, y - 16 - lift, 14, 0, Math.PI * 2);
        ctx.fillStyle = '#2c7d55';
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(x - 6, y - 16 - lift); ctx.lineTo(x - 1.5, y - 11.5 - lift); ctx.lineTo(x + 6.5, y - 21 - lift);
        ctx.lineWidth = 3.6; ctx.strokeStyle = '#fff'; ctx.lineCap = ctx.lineJoin = 'round'; ctx.stroke();
        if (s.count > 1) badge(x + 12, y - 28 - lift, s.count);
        return {x, y: y - 16, r: 20};
      }
      case 'greenfire': {
        // Green flames that flicker, with a soft glow around them.
        const size = (s.big ? 1.4 : 1) * Math.max(9, ppu * 0.5), k = calm() ? 0 : time / 140 + s.phase * 3;
        const glow = ctx.createRadialGradient(x, y - size * 0.4, 0, x, y - size * 0.4, size * 1.8);
        glow.addColorStop(0, 'rgba(124,240,106,.45)');
        glow.addColorStop(1, 'rgba(124,240,106,0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(x, y - size * 0.4, size * 1.8, 0, Math.PI * 2);
        ctx.fill();
        for (const [f, color] of [[1, '#2f8a52'], [0.72, '#7cf06a'], [0.4, '#e6ffd0']]) {
          const h = size * 1.5 * f * (0.9 + Math.sin(k + f * 4) * 0.12), wv = size * 0.55 * f, lean = Math.sin(k * 0.7 + f) * size * 0.12;
          ctx.beginPath();
          ctx.moveTo(x - wv, y);
          ctx.quadraticCurveTo(x - wv * 1.05, y - h * 0.55, x + lean, y - h);
          ctx.quadraticCurveTo(x + wv * 1.05, y - h * 0.55, x + wv, y);
          ctx.closePath();
          ctx.fillStyle = color;
          ctx.fill();
        }
        return null;
      }
      case 'smoke': {
        if (calm()) return null;
        for (let i = 0; i < 3; i++) {
          const k = (time / 2200 + i / 3) % 1;
          ctx.beginPath();
          ctx.arc(x + Math.sin(k * 5 + i) * 6, y - k * ppu * 1.6, (4 + k * 8) * Math.min(1.4, ppu / 26), 0, Math.PI * 2);
          ctx.fillStyle = `rgba(240,236,230,${(s.soft ? 0.5 : 0.7) * (1 - k)})`;
          ctx.fill();
        }
        return null;
      }
      case 'butterfly': {
        if (calm()) return null;
        const flap = 0.25 + 0.75 * Math.abs(Math.sin(time / 85 + s.phase * 3)), r = Math.max(4, Math.min(9, ppu * 0.2));
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(Math.sin(time / 700 + s.phase) * 0.3);
        ctx.fillStyle = s.color;
        ctx.strokeStyle = ink;
        ctx.lineWidth = 1.2;
        for (const side of [-1, 1]) {
          ctx.beginPath(); ctx.ellipse(side * r * 0.55 * flap, -r * 0.25, r * 0.6 * flap + 0.6, r * 0.72, side * 0.5, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.ellipse(side * r * 0.42 * flap, r * 0.42, r * 0.42 * flap + 0.6, r * 0.45, -side * 0.4, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = ink;
        ctx.beginPath(); ctx.roundRect(-1.2, -r * 0.65, 2.4, r * 1.35, 1.2); ctx.fill();
        ctx.restore();
        return null;
      }
      case 'firefly': {
        if (calm()) return null;
        const k = 0.5 + 0.5 * Math.sin(time / 280 + s.phase * 2.1);
        ctx.beginPath(); ctx.arc(x, y, 10 * (0.6 + k * 0.4), 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,240,150,${0.28 * k})`; ctx.fill();
        ctx.beginPath(); ctx.arc(x, y, 2.6, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,246,160,${0.5 + k * 0.5})`; ctx.fill();
        return null;
      }
    }
    return null;
  }
  function drawOverlay(sprites, time, night, dusk) {
    ctx.clearRect(0, 0, cam.width, cam.height);
    // A soft warm glow at sunset and a deep blue at night, over the whole picture.
    if (dusk > 0.02 && !isDoom()) { ctx.fillStyle = `rgba(255,150,80,${dusk * 0.06})`; ctx.fillRect(0, 0, cam.width, cam.height); }
    for (const f of flashes) if (f.until > time) sprites.push({kind: 'label', text: f.text, at: f.at});
    for (let i = flashes.length - 1; i >= 0; i--) if (flashes[i].until <= time) flashes.splice(i, 1);
    const placed = [];
    for (const s of sprites) {
      const [x, y, w] = toScreen(F, s.at);
      if (w <= 0 || x < -60 || y < -60 || x > cam.width + 60 || y > cam.height + 80) continue;
      placed.push({s, x, y, w});
    }
    // Far signs first, so near ones lie on top.
    placed.sort((a, b) => b.w - a.w);
    hits = [];
    for (const {s, x, y, w} of placed) {
      const hit = sprite(s, x, y, F.focal / w, time);
      if (hit && s.tag) hits.push({...hit, tag: s.tag});
    }
    if (isWinter()) snowfall(time);
    if (!calm()) birds(time);
    drawTrail(time);
    if (ring) drawRing(time);
    if (coach) arrow(time);
  }
  // Snow in front of the farm, thin enough to keep every field and sign readable.
  const flakes = Array.from({length: 42}, (_, i) => [((i * 61) % 97) / 97, ((i * 37) % 89) / 89, 1 + (i % 4) * 0.6]);
  function snowfall(time) {
    const t = calm() ? 0 : time / 1000;
    ctx.fillStyle = '#fff';
    for (const [fx, fy, r] of flakes) {
      ctx.globalAlpha = 0.4 + r * 0.17;
      ctx.beginPath();
      ctx.arc(((fx + Math.sin(t * 0.5 + fy * 9) * 0.02 + 1) % 1) * cam.width, ((fy + t * (0.02 + r * 0.018)) % 1) * cam.height, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  // A pair of seagulls high over the water.
  function birds(time) {
    for (let i = 0; i < 2; i++) {
      const a = time / 9000 + i * 2.6;
      const [x, y, w] = toScreen(F, [Math.cos(a) * 21, Math.sin(a) * 17, 9 + i]);
      if (w <= 0) continue;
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
  // The trail of a swipe, like the swing of a sickle.
  function drawTrail(time) {
    while (trail.length && time - trail[0].time > 260) trail.shift();
    if (trail.length < 2) return;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (let i = 1; i < trail.length; i++) {
      const a = trail[i - 1], b = trail[i], k = 1 - (time - b.time) / 260;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.strokeStyle = `rgba(255,250,225,${0.85 * k})`;
      ctx.lineWidth = 3 + 9 * k;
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
    let [x, y, w] = toScreen(F, coach.at);
    if (w <= 0) { x = cam.width / 2; y = cam.height * 2; }
    const m = 34, {top, bottom} = insets();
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
    ctx.moveTo(0, 0);
    ctx.lineTo(-15, -17);
    ctx.lineTo(-6, -17);
    ctx.lineTo(-6, -36);
    ctx.lineTo(6, -36);
    ctx.lineTo(6, -17);
    ctx.lineTo(15, -17);
    ctx.closePath();
    ctx.fillStyle = ctx.strokeStyle = '#f9c04a';
    ctx.lineWidth = 5;
    ctx.lineJoin = 'round';
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function loop(stamp) {
    frame = 0;
    if (!active) return;
    // Every frame while you touch it or something moves on its own; 30 a second when it only breathes;
    // once a second when motion is reduced (still often enough to show a crop that has ripened).
    const busy = pointers.size || glide || ring || trail.length || cat.walking || pops.size;
    const wait = busy ? 0 : calm() ? 1000 : 33;
    if (dirty || stamp - last >= wait) {
      last = stamp;
      try { draw(); } catch (error) {
        // If this phone's WebGL fails halfway, farm.mjs switches to the flat view.
        console.warn('Kattenhoeve 3D:', error);
        if (!broken) { broken = true; stop(); overlay.remove(); onFail(); }
        return;
      }
    }
    frame = requestAnimationFrame(loop);
  }
  function start() {
    if (active || broken) return;
    active = true;
    dirty = true;
    lastTime = performance.now();
    frame = requestAnimationFrame(loop);
  }
  function stop() {
    active = false;
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
  }

  // ---------- What is under a finger ----------
  const view = () => F || (size(), F = cameraView(cam));
  function tagAt(x, y) {
    view();
    for (let i = hits.length - 1; i >= 0; i--) if (Math.hypot(x - hits[i].x, y - hits[i].y) <= hits[i].r) return hits[i].tag;
    for (let i = cardHits.length - 1; i >= 0; i--) {
      const c = cardHits[i], [cx, cy, w] = toScreen(F, c.at);
      if (w <= 0) continue;
      const s = c.size * F.focal / w;
      if (Math.abs(x - cx) < s * 0.36 && y < cy + 4 && y > cy - s * 0.85) return c.tag;
    }
    return pick3d(rayAt(F, x, y), [...built.values()].map(part => ({tag: part.tag, data: part.mesh.data, box: part.box})), instances).tag;
  }
  // A quick look for swipes: only animals and fields count.
  function groundTag(x, y) {
    view();
    const ray = rayAt(F, x, y);
    let best = Infinity, tag = null;
    for (const inst of instances) {
      if (!inst.pick || !inst.tag.startsWith('animal:')) continue;
      const d = raySphere(ray.o, ray.d, inst.pick.at, inst.pick.r * 1.1);
      if (d < best) { best = d; tag = inst.tag; }
    }
    if (tag) return tag;
    const g = groundAt(ray, 0.25);
    if (!g) return null;
    const plots = getState().plots;
    for (let i = 0; i < plots.length; i++) {
      const [x0, y0] = plotSpot(i);
      if (g[0] >= x0 - 0.1 && g[0] <= x0 + PLOT + 0.1 && g[1] >= y0 - 0.1 && g[1] <= y0 + PLOT + 0.1) return 'plot:' + i;
    }
    return null;
  }
  const groundPoint = p => groundAt(rayAt(cameraView(cam), p[0], p[1]));
  const rectAt = (x, y) => {
    const box = canvas.getBoundingClientRect();
    return {left: box.left + x - 20, top: box.top + y - 20, width: 40, height: 40};
  };
  const family = tag => (tag.startsWith('animal:') ? tag.split(':').slice(0, 2).join(':') : tag.split(':')[0]);

  // ---------- Touch: drag to move, pinch to zoom and turn, tap to act, swipe to harvest and tend ----------
  const point = event => {
    const box = canvas.getBoundingClientRect();
    return [event.clientX - box.left, event.clientY - box.top];
  };
  function moveCamera(prev, next) {
    const a = groundPoint(prev), b = groundPoint(next);
    if (a && b) {
      const dx = a[0] - b[0], dy = a[1] - b[1], l = Math.hypot(dx, dy), k = l > 6 ? 6 / l : 1;
      cam.x += dx * k;
      cam.y += dy * k;
    }
  }
  function pinch(before, after) {
    const span = p => Math.hypot(p[1][0] - p[0][0], p[1][1] - p[0][1]);
    const angle = p => Math.atan2(p[1][1] - p[0][1], p[1][0] - p[0][0]);
    const mid = p => [(p[0][0] + p[1][0]) / 2, (p[0][1] + p[1][1]) / 2];
    const held = groundPoint(mid(before));
    cam.zoom = Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, cam.zoom * span(after) / (span(before) || 1)));
    // The farm turns along with your fingers.
    cam.yaw -= angle(after) - angle(before);
    const under = held && groundPoint(mid(after));
    if (under) { cam.x += held[0] - under[0]; cam.y += held[1] - under[1]; }
  }
  function swipeAlong(a, b) {
    const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 10));
    trail.push({x: b[0], y: b[1], time: performance.now()});
    const try_ = (tag, x, y) => {
      if (!tag || gesture.done.has(tag) || family(tag) !== gesture.family || !canSwipe(tag)) return;
      gesture.done.add(tag);
      pops.set(tag, performance.now() + 320);
      walkTo(tag);
      onSwipe(tag, rectAt(x, y));
    };
    if (!gesture.started) { gesture.started = true; trail.unshift({x: a[0], y: a[1], time: performance.now()}); try_(gesture.tag, ...a); }
    for (let i = 1; i <= n; i++) {
      const x = a[0] + (b[0] - a[0]) * i / n, y = a[1] + (b[1] - a[1]) * i / n;
      try_(groundTag(x, y), x, y);
    }
  }
  function tap(at, tag) {
    ring = {x: at[0], y: at[1], start: performance.now()};
    if (!tag) return;
    pops.set(tag, performance.now() + 320);
    if (tag !== 'me') walkTo(tag);
    onTap(tag, rectAt(at[0], at[1]));
  }
  canvas.addEventListener('pointerdown', event => {
    try { canvas.setPointerCapture(event.pointerId); } catch {}
    const p = point(event);
    pointers.set(event.pointerId, p);
    glide = null;
    if (pointers.size === 1) {
      const tag = tagAt(p[0], p[1]);
      gesture = {start: p, moved: 0, tag, swipe: !!tag && canSwipe(tag), family: tag && family(tag), done: new Set()};
    } else {
      if (gesture?.started) onSwipeEnd();
      gesture = {pinch: true, moved: 99};
    }
    dirty = true;
  });
  canvas.addEventListener('pointermove', event => {
    if (!pointers.has(event.pointerId)) return;
    const before = [...pointers.values()];
    const prev = pointers.get(event.pointerId), next = point(event);
    pointers.set(event.pointerId, next);
    if (pointers.size === 1 && gesture && !gesture.pinch) {
      gesture.moved += Math.hypot(next[0] - prev[0], next[1] - prev[1]);
      if (gesture.moved > 8) (gesture.swipe ? swipeAlong : moveCamera)(prev, next);
    } else if (pointers.size === 2) pinch(before, [...pointers.values()]);
    clampCam();
    dirty = true;
  });
  const lift = event => {
    if (!pointers.has(event.pointerId)) return;
    const at = pointers.get(event.pointerId);
    pointers.delete(event.pointerId);
    if (gesture && !gesture.pinch) {
      if (gesture.started) onSwipeEnd();
      else if (event.type === 'pointerup' && gesture.moved <= 8) tap(at, gesture.tag);
    }
    if (!pointers.size) { gesture = null; remember(); }
    dirty = true;
  };
  canvas.addEventListener('pointerup', lift);
  canvas.addEventListener('pointercancel', lift);
  canvas.addEventListener('wheel', event => {
    event.preventDefault();
    const p = point(event), held = groundPoint(p);
    cam.zoom = Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, cam.zoom * Math.exp(-event.deltaY * 0.0015)));
    const under = held && groundPoint(p);
    if (under) { cam.x += held[0] - under[0]; cam.y += held[1] - under[1]; }
    clampCam();
    remember();
    dirty = true;
  }, {passive: false});
  addEventListener('resize', redraw);

  const api = {
    start, stop, redraw, webgl: true,
    stats: () => ({frameMs: cost, frames, ...renderer.info()}),
    home() { glideTo({x: HOME.x, y: HOME.y, yaw: -0.7, zoom: fitZoom(canvas.clientWidth || 375)}); },
    // ⟳ turns the farm a quarter clockwise.
    turn(step) { glideTo({yaw: cam.yaw - step}); },
    // Glides the camera so a world point sits in the middle of the screen.
    focus(at) { glideTo({x: at[0], y: at[1], zoom: Math.max(cam.zoom, 26)}); },
    setCoach(next) {
      const changed = JSON.stringify(next) !== JSON.stringify(coach);
      coach = next;
      if (changed) dirty = true;
    },
    // A short sign above something, like the time a crop still needs.
    flash(tag, text) {
      const inst = instances.find(n => n.tag === tag), part = [...built.values()].find(p => p.tag === tag);
      const at = inst ? [inst.pick.at[0], inst.pick.at[1], inst.pick.at[2] + inst.pick.r + 0.6] : part?.anchor ? [part.anchor[0], part.anchor[1], part.anchor[2] + 1.1] : null;
      if (!at) return false;
      for (let i = flashes.length - 1; i >= 0; i--) if (flashes[i].tag === tag) flashes.splice(i, 1);
      flashes.push({tag, text, at, until: performance.now() + 2200});
      dirty = true;
      return true;
    },
    // For the seed tray: the field (or animal) under a screen point.
    groundTag,
    // For tests: where a world point lands on the screen, and what is under a screen point.
    at: p => toScreen(cameraView(cam), p),
    tagAt,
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
