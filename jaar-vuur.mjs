// The fireworks of "Jouw 2026": the shapes a rocket can draw, and the canvas where they fly. Used by the last pages
// (jaar-drie.mjs) and by the poster.
// Shapes that a rocket can draw in the sky, as paths around 0, 0. The heads of cats, of course.
const drawn = {
  kat: ['M-34-6-39-45-15-29H15L39-45 34-6Q37 32 0 35-37 32-34-6Z', 'M-22-2q7-9 14 0', 'M8-2q7-9 14 0', 'M-9 12q4.500 7 9 0 4.500 7 9 0', 'M-26 12-46 7M-26 18-45 21M26 12 46 7M26 18 45 21'],
  hart: ['M0 38C-10 24-46 6-40-20-36-40-8-40 0-20 8-40 36-40 40-20 46 6 10 24 0 38Z'],
  poot: ['M0 0C16 0 24 14 22 26 18 36 8 28 0 28S-18 36-22 26C-24 14-16 0 0 0Z', 'M-30-12a9 12 0 1 0 .1 0Z', 'M-11-28a9 12 0 1 0 .1 0Z', 'M11-28a9 12 0 1 0 .1 0Z', 'M30-12a9 12 0 1 0 .1 0Z']
};
const dots = new Map();
function dotsOf(shape, step = 4.6) {
  if (!dots.has(shape)) dots.set(shape, drawn[shape].flatMap(d => { const path = document.createElementNS('http://www.w3.org/2000/svg', 'path'); path.setAttribute('d', d); const long = path.getTotalLength(), many = Math.max(3, Math.round(long / step)); return Array.from({length: many}, (_, i) => { const {x, y} = path.getPointAtLength(long * i / many); return [x / 45, y / 45]; }); }));
  return dots.get(shape);
}
// One rocket that opens. size: how far it reaches, in pixels.
export function blossom({x, y, color, other, kind, size, few = false}) {
  const bits = [], add = (vx, vy, more) => bits.push({x, y, px: x, py: y, vx, vy, g: 46, drag: 2.3, age: 0, life: 1.5 * (.8 + Math.random() * .4), r: 2.3, color, ...more}), reach = size * 2.3, share = few ? .4 : 1;
  if (drawn[kind]) { for (const [dx, dy] of dotsOf(kind)) if (!few || Math.random() < .6) add(dx * reach * 1.04, dy * reach * 1.04, {g: 20, life: 2.1, r: 2.7, color: Math.random() < .16 ? '#ffffff' : color}); return bits; }
  const ball = (count, far, more) => { for (let i = 0; i < count * share; i++) { const z = 1 - 2 * (i + .5) / (count * share), a = i * 2.39996, flat = Math.sqrt(1 - z * z); add(Math.cos(a) * flat * far, (z * .98) * far, typeof more === 'function' ? more(i) : more); } };
  if (kind === 'pioen') { ball(110, reach, i => ({color: i % 4 ? color : other})); ball(34, reach * .48, {color: other, r: 2.6}); }
  else if (kind === 'chrysant') ball(96, reach * 1.12, i => ({trail: true, life: 1.9, drag: 2, g: 60, color: i % 5 ? color : '#ffffff'}));
  else if (kind === 'wilg') for (let i = 0; i < 74 * share; i++) { const a = Math.random() * 6.283, far = reach * .84 * Math.sqrt(.12 + Math.random() * .88); add(Math.cos(a) * far, Math.sin(a) * far - reach * .2, {color: i % 4 ? '#ffc95e' : '#fff0b8', g: 92, drag: 1.7, life: 2.7 + Math.random() * .7, trail: true, r: 2}); }
  else if (kind === 'ring') { const tilt = Math.random() * 1.4 - .7; for (const [far, flat, tint, many] of [[1.12, .34, color, 56], [.74, .34, other, 40]]) for (let i = 0; i < many * share; i++) { const a = i / (many * share) * 6.283, ex = Math.cos(a) * far * reach, ey = Math.sin(a) * far * flat * reach; add(ex * Math.cos(tilt) - ey * Math.sin(tilt), ex * Math.sin(tilt) + ey * Math.cos(tilt), {color: tint, g: 30, life: 1.7}); } ball(26, reach * .34, {color: '#ffffff', life: 1.1}); }
  else { for (let arm = 0; arm < 9; arm++) { const a = arm / 9 * 6.283 + .3; for (let i = 0; i < 9 * share; i++) { const far = reach * (.35 + i * .1); add(Math.cos(a) * far + (Math.random() - .5) * 12, Math.sin(a) * far - 20 + (Math.random() - .5) * 12, {g: 84, r: 3.1 - i * .16, trail: true, life: 1.9, color: i > 5 ? other : color}); } } }
  return bits;
}

// A colour as it is at night, when it burns: as bright and as clear as it can be.
export function vivid(hex) {
  const list = [1, 3, 5].map(at => parseInt(hex.slice(at, at + 2), 16)), high = Math.max(...list), low = Math.min(...list), reach = Math.max(1, high - low);
  return '#' + list.map(value => Math.round(72 + (value - low) / reach * 183).toString(16).padStart(2, '0')).join('');
}
// A sky full of it, on a canvas of w by h pixels. loud(rocket): called when one opens.
export function createFire(canvas, {scale = 1, calm = false, loud = () => {}} = {}) {
  let sharp = Math.min(1.5, globalThis.devicePixelRatio || 1); const ctx = canvas.getContext('2d'); let w = 0, h = 0, bits = [], rockets = [], flashes = [], slow = 0, lean = calm;
  return {
    get sharp() { return sharp; }, get busy() { return bits.length + rockets.length + flashes.length > 0; },
    resize(wide, high) { w = wide; h = high; canvas.width = w * sharp; canvas.height = h * sharp; },
    // From a place below to where it opens. big: 1 is an ordinary one.
    fire(from, to, {kind = 'pioen', color = '#ffd34f', other = '#fff', size = 90, step = 0} = {}) { rockets.push({x: from[0], y: from[1], tx: to[0], ty: to[1], age: 0, kind, color, other, size, step}); },
    tick(dt) {
      // A phone that cannot keep up gets fewer sparks on a coarser canvas.
      if (!lean && w) { slow = dt > .03 ? slow + 1 : Math.max(0, slow - .4); if (slow > 14) { lean = true; sharp = 1; canvas.width = w; canvas.height = h; } }
      ctx.setTransform(sharp, 0, 0, sharp, 0, 0); ctx.globalCompositeOperation = 'destination-out'; ctx.globalAlpha = 1; ctx.fillStyle = `rgb(0 0 0 / ${Math.min(.5, dt * 4.8).toFixed(3)})`; ctx.fillRect(0, 0, w, h); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
      for (const rocket of rockets) {
        rocket.age += dt / .62; const t = Math.min(1, rocket.age), e = 1 - (1 - t) ** 2, x = rocket.x + (rocket.tx - rocket.x) * e + Math.sin(t * 20 + rocket.step) * 2, y = rocket.y + (rocket.ty - rocket.y) * e;
        ctx.fillStyle = '#fff3c8'; ctx.beginPath(); ctx.arc(x, y, 2.6 * scale, 0, 7); ctx.fill();
        if (!calm) bits.push({x, y, px: x, py: y, vx: (Math.random() - .5) * 26, vy: 30 + Math.random() * 40, g: 60, drag: 1, age: 0, life: .5, r: 1.5, color: '#ffb35a'});
        if (t < 1) continue;
        rocket.dead = true; const {tx, ty, color, other, kind, size} = rocket; bits.push(...blossom({x: tx, y: ty, color, other, kind, size, few: lean || bits.length > 700})); flashes.push({x: tx, y: ty, color, age: 0, size: size * 2.05}); loud(rocket);
      }
      rockets = rockets.filter(({dead}) => !dead);
      for (const one of flashes) { one.age += dt; const left = 1 - one.age / .32; if (left <= 0) continue; const light = ctx.createRadialGradient(one.x, one.y, 0, one.x, one.y, one.size); light.addColorStop(0, '#fff'); light.addColorStop(.07, one.color); light.addColorStop(.45, one.color + '55'); light.addColorStop(1, one.color + '00'); ctx.globalAlpha = left * left * .34; ctx.fillStyle = light; ctx.beginPath(); ctx.arc(one.x, one.y, one.size, 0, 7); ctx.fill(); }
      flashes = flashes.filter(({age}) => age < .32);
      // The sparks keep their own colour: light on light would make them all white.
      ctx.globalCompositeOperation = 'source-over';
      for (const bit of bits) {
        bit.age += dt; const slow = Math.exp(-bit.drag * dt); bit.vx *= slow; bit.vy = bit.vy * slow + bit.g * dt; bit.px = bit.x; bit.py = bit.y; bit.x += bit.vx * dt; bit.y += bit.vy * dt; const rest = 1 - bit.age / bit.life; if (rest <= 0) continue;
        const thick = bit.r * scale * (.45 + rest * .55); ctx.globalAlpha = Math.min(1, rest * 2) * (bit.trail && rest < .45 && Math.random() < .45 ? .15 : 1); ctx.beginPath(); ctx.moveTo(bit.px, bit.py); ctx.lineTo(bit.x + .1, bit.y); ctx.strokeStyle = bit.color; ctx.lineWidth = thick * 1.7; ctx.stroke();
        if (bit.r > 2 && rest > .55) { ctx.beginPath(); ctx.arc(bit.x, bit.y, thick * .5, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); }
      }
      bits = bits.filter(bit => bit.age < bit.life && bit.y < h); ctx.globalAlpha = 1;
    }
  };
}
