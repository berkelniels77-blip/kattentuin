// Everything that flies through the capybara house and over the puzzle: hearts, crumbs, water, soap bubbles, snow, stars,
// pieces of a tile. One canvas over the scene; its owner calls tick() for every picture, as long as it is busy.
// createDark() is for the other canvas in the house: the light in the room.

const shapes = {
  heart: 'M0 9.5C-15-1-9.5-10-4.8-10-1.7-10 0-7.6 0-6 0-7.6 1.7-10 4.8-10 9.5-10 15-1 0 9.5Z', star: 'M0-10 2.9-3.8 9.7-3 4.7 1.7 6 8.5 0 5.1-6 8.5-4.7 1.7-9.7-3-2.9-3.8Z',
  leaf: 'M0-11Q9-3 1 10L0 14-1 10Q-9-3 0-11Z', petal: 'M0-9Q8-7 6 2 4 9 0 9T-6 2Q-8-7 0-9Z', drop: 'M0-11Q8 1 8 4a8 8 0 0 1-16 0Q-8 1 0-11Z', spark: 'M0-12 2.5-2.5 12 0 2.5 2.5 0 12-2.5 2.5-12 0-2.5-2.5Z',
  note: 'M3-9V5a4.5 3.6 0 1 1-2.4-3.2V-11l9-2.5V-8Z', crumb: 'M-5-3 1-6 6-1 3 5-4 5Z', confetti: 'M-6-3.5H6V3.5H-6Z', feather: 'M0-13Q6-5 2 8L0 14-2 8Q-6-5 0-13Z',
  shard: 'M-6-2Q-7-6-3-6L3-7Q7-6 6-2L5 4Q4 7 0 6L-5 5Q-7 3-6-2Z', cross: 'M-6-9 0-3 6-9 9-6 3 0 9 6 6 9 0 3-6 9-9 6-3 0-9-6Z',
  fish: 'M-9 0Q-5-7 4-6 10-4 11 0 10 4 4 6-5 7-9 0ZM-7 0-14-5Q-12 0-14 5Z', bone: 'M-6-4.5a6 5 0 1 0 0 9ZM-6-1.2H9V1.2H-6ZM-3-6h2.2V6H-3ZM1.6-5h2.2V5H1.6ZM6-4h2.2V4H6ZM8 0 14-5V5Z',
  balloon: 'M0-12C8-12 10-5 9 1 8 7 3 11 0 12-3 11-8 7-9 1-10-5-8-12 0-12ZM-2.5 15.5 0 11 2.5 15.5ZM-.6 15Q3 22-1.2 30L0 30Q4.3 22 .6 15Z',
  paw: 'M0 0C5 0 8 4 7 7 5 10 2 8 0 8S-5 10-7 7C-8 4-5 0 0 0ZM-7.5-5a2.5 3.3 0 1 0 .1 0ZM-2.7-8.5a2.5 3.3 0 1 0 .1 0ZM2.7-8.5a2.5 3.3 0 1 0 .1 0ZM7.5-5a2.5 3.3 0 1 0 .1 0Z',
  spade: 'M0-10Q10-2 9 4 6 9 1.7 5L4 10H-4L-1.7 5Q-6 9-9 4-10-2 0-10Z', club: 'M0-10a5 5 0 0 1 4.3 7.4A5 5 0 1 1 1.8 4.2L4 10H-4L-1.8 4.2A5 5 0 1 1-4.3-2.6 5 5 0 0 1 0-10Z', diamond: 'M0-10 7 0 0 10-7 0Z',
  chip: 'M0-9A9 9 0 1 0 0 9 9 9 0 1 0 0-9ZM0-5.5A5.5 5.5 0 1 1 0 5.5 5.5 5.5 0 1 1 0-5.5ZM0-3.5A3.5 3.5 0 1 0 0 3.5 3.5 3.5 0 1 0 0-3.5Z',
  bat: 'M0-3Q1-6 3-7L4-4Q9-9 15-7 12-3 13 1 9-1 7 2 4 1 0 6-4 1-7 2-9-1-13 1-12-3-15-7-9-9-4-4L-3-7Q-1-6 0-3Z',
  ghost: 'M-7 9V-2Q-8-7-7-10L-3-7.5Q0-8.5 3-7.5L7-10Q8-7 7-2V9Q4.7 6 2.3 9 0 6-2.3 9-4.7 6-7 9ZM-1.2-1.5a1.5 2.1 0 1 0-3 0 1.5 2.1 0 1 0 3 0ZM4.2-1.5a1.5 2.1 0 1 0-3 0 1.5 2.1 0 1 0 3 0Z'
};
const paths = {};
const pathOf = kind => paths[kind] ||= new Path2D(shapes[kind]);
const party = ['#ff7d92', '#ffd05a', '#7fd6a0', '#7cc6f0', '#c9a2ee'];
const between = (low, high) => low + Math.random() * (high - low);

// most: the number of pieces that may fly at the same time.
export function createFx(canvas, most = 260) {
  const ctx = canvas.getContext('2d');
  let bits = [], sources = [], height = 0, ratio = 1, dirty = false;
  function resize(w, h, sharp = 2) {
    ratio = Math.min(sharp, devicePixelRatio || 1);
    height = h;
    canvas.width = Math.round(w * ratio); canvas.height = Math.round(h * ratio);
  }
  // One piece: kind, place, speed (vx, vy), how it falls (g), slows down (drag), swings (sway) and turns (spin).
  // Or fly: a way of its own, a function that gives the place for every part of its life (0 to 1); trail: it leaves sparks.
  function add(bit) {
    if (bits.length < most) bits.push({vx: 0, vy: 0, g: 0, drag: 0, sway: 0, spin: 0, turn: 0, size: 1, life: 1, age: 0, color: '#fff', grow: 0, phase: Math.random() * 6.28, ...bit});
  }
  // A handful at once, from one place.
  function burst(kind, x, y, count = 8, {color, speed = 150, up = 90, g = 260, size = 1, life = .95, spread = 6.28, from = 0, drag = 1.2, sway = 0} = {}) {
    for (let i = 0; i < count; i++) {
      const angle = from + (Math.random() - .5) * spread, fast = speed * between(.45, 1);
      add({kind, x, y, vx: Math.sin(angle) * fast, vy: -Math.cos(angle) * fast - up * Math.random(), g, drag, sway, size: size * between(.7, 1.25), life: life * between(.75, 1.25), turn: between(-.5, .5), spin: between(-3, 3),
        color: Array.isArray(color) ? color[i % color.length] : color || (kind === 'confetti' ? party[i % party.length] : '#fff')});
    }
  }
  // Keeps making pieces for a while. Returns a way to stop it.
  function pour(seconds, perSecond, make) {
    const source = {left: seconds, perSecond, make, owed: 0};
    sources.push(source);
    return () => { source.left = 0; };
  }
  function tick(dt) {
    for (const source of sources) {
      source.left -= dt; source.owed += dt * source.perSecond;
      for (; source.owed >= 1; source.owed--) add(source.make());
    }
    sources = sources.filter(source => source.left > 0);
    if (!bits.length) { if (dirty) { ctx.clearRect(0, 0, canvas.width, canvas.height); dirty = false; } return; }
    dirty = true;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    let kept = 0;
    for (const bit of bits) {
      bit.age += dt;
      if (bit.age >= bit.life || (!bit.fly && bit.y > height + 30)) { bit.end?.(); continue; }
      if (bit.age < 0) { bits[kept++] = bit; continue; }
      if (bit.floor !== undefined && bit.y > bit.floor && bit.vy > 0) {
        if (bit.splash) { burst('drop', bit.x, bit.floor, 2, {color: bit.color, speed: 40, up: 60, g: 420, size: .22, life: .3}); continue; }
        bit.vy *= -.3; bit.vx *= .6; bit.spin *= .5; bit.y = bit.floor;
      }
      const slow = Math.max(0, 1 - bit.drag * dt);
      if (bit.fly) {
        [bit.x, bit.y] = bit.fly(bit.age / bit.life);
        if (bit.trail) add({kind: 'spark', x: bit.x + between(-4, 4), y: bit.y + between(-4, 4), g: 60, size: between(.3, .65), life: between(.25, .5), spin: 3, color: bit.trail});
      } else {
        bit.vx *= slow; bit.vy = bit.vy * slow + bit.g * dt;
        bit.x += (bit.vx + Math.sin(bit.age * 3 + bit.phase) * bit.sway) * dt; bit.y += bit.vy * dt;
      }
      bit.turn += bit.spin * dt;
      bits[kept++] = bit;
      const life = bit.age / bit.life, size = bit.size * (1 + bit.grow * life) * (bit.kind === 'block' ? 1 : Math.min(1, bit.age * 12 + .3)), alpha = life > .7 && !bit.fly ? (1 - life) / .3 : 1;
      ctx.globalAlpha = Math.max(0, alpha) * (bit.alpha ?? 1);
      const c = Math.cos(bit.turn) * size * ratio, s = Math.sin(bit.turn) * size * ratio;
      // Confetti turns over while it falls.
      const flat = bit.kind === 'confetti' ? Math.cos(bit.age * 9 + bit.phase) : 1;
      ctx.setTransform(c, s, -s * flat, c * flat, bit.x * ratio, bit.y * ratio);
      ctx.fillStyle = bit.color;
      if (shapes[bit.kind]) ctx.fill(pathOf(bit.kind));
      else if (bit.kind === 'bubble') {
        ctx.beginPath(); ctx.arc(0, 0, 9, 0, 6.29); ctx.globalAlpha *= .35; ctx.fill(); ctx.globalAlpha /= .35; ctx.lineWidth = 1.6; ctx.strokeStyle = '#fff'; ctx.stroke();
        ctx.beginPath(); ctx.arc(-1, -1, 5.5, 3.3, 4.6); ctx.stroke();
      } else if (bit.kind === 'flake') {
        ctx.beginPath(); for (let i = 0; i < 3; i++) { const a = i * 1.047; ctx.moveTo(-Math.cos(a) * 8, -Math.sin(a) * 8); ctx.lineTo(Math.cos(a) * 8, Math.sin(a) * 8); } ctx.lineWidth = 2.6; ctx.lineCap = 'round'; ctx.strokeStyle = bit.color; ctx.stroke();
      } else if (bit.kind === 'ring') {
        // A ring that grows and gets thinner.
        ctx.setTransform(ratio, 0, 0, ratio, bit.x * ratio, bit.y * ratio); ctx.globalAlpha = (1 - life) * (bit.alpha ?? .8);
        ctx.beginPath(); ctx.arc(0, 0, bit.reach * (1 - (1 - life) ** 3), 0, 6.29); ctx.lineWidth = bit.wide * (1 - life) + .5; ctx.strokeStyle = bit.color; ctx.stroke();
      } else if (bit.kind === 'beam') {
        // A band of light that runs over a row or a column: from x, y to toX, toY, over a strip of the given width.
        const dx = bit.toX - bit.x, dy = bit.toY - bit.y, long = Math.hypot(dx, dy) || 1, at = life * 1.5 - .25, half = bit.wide / 2, band = ctx.createLinearGradient(0, 0, long, 0);
        for (const [stop, light] of [[at - .22, 0], [at, .75], [at + .08, .9], [at + .16, 0]]) band.addColorStop(Math.max(0, Math.min(1, stop)), 'rgba(255,255,255,' + (stop < 0 || stop > 1 ? 0 : light) + ')');
        ctx.setTransform(dx / long * ratio, dy / long * ratio, -dy / long * ratio, dx / long * ratio, bit.x * ratio, bit.y * ratio); ctx.globalAlpha = 1; ctx.fillStyle = band; ctx.fillRect(0, -half, long, bit.wide);
      } else if (bit.kind === 'coin') {
        ctx.beginPath(); ctx.arc(0, 0, 9, 0, 6.29); ctx.fillStyle = '#eda93a'; ctx.fill(); ctx.beginPath(); ctx.arc(0, -1, 7.4, 0, 6.29); ctx.fillStyle = '#ffd866'; ctx.fill();
      } else if (bit.kind === 'block') {
        // A block of the box of blocks, wide pixels wide.
        const half = bit.wide / 2, round = bit.wide * .24;
        for (const [paint, top, high] of [[bit.color, -half, bit.wide], ['rgba(255,255,255,.4)', -half, bit.wide * .3], [bit.color, -half + bit.wide * .08, bit.wide * .5], ['rgba(53,36,47,.16)', half - bit.wide * .12, bit.wide * .12]]) {
          ctx.fillStyle = paint; ctx.beginPath(); ctx.roundRect?.(-half, top, bit.wide, high, high < half ? [round, round, round, round].map(value => Math.min(value, high / 2)) : round); ctx.fill();
        }
      } else if (bit.kind === 'gift') {
        ctx.beginPath(); ctx.roundRect?.(-9, -7, 18, 16, 2.5); ctx.fill(); ctx.fillStyle = bit.ribbon || '#fff'; ctx.fillRect(-2, -7, 4, 16); ctx.fillRect(-9, -.5, 18, 3.4);
        ctx.beginPath(); ctx.ellipse(-4, -9.5, 4.4, 2.8, .5, 0, 6.29); ctx.ellipse(4, -9.5, 4.4, 2.8, -.5, 0, 6.29); ctx.fill();
      } else if (bit.kind === 'words') {
        ctx.font = '800 17px Gabarito, sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 5 / Math.max(1, bit.size / 2); ctx.lineJoin = 'round'; ctx.strokeStyle = bit.edge || '#fff'; ctx.strokeText(bit.text, 0, 0); ctx.fillText(bit.text, 0, 0);
      } else { ctx.beginPath(); ctx.arc(0, 0, 5, 0, 6.29); ctx.fill(); } // smoke
    }
    bits.length = kept;
    ctx.globalAlpha = 1;
  }
  return {
    resize, add, burst, pour, tick,
    // A few words that float up, like "+12".
    say(text, x, y, color = '#d9466c') { add({kind: 'words', text, x, y, vy: -58, drag: 1, life: 1.5, color}); },
    // Everything, or only one kind (the snow, when you go inside).
    clear(kind) { if (kind) bits = bits.filter(bit => bit.kind !== kind); else { bits = []; sources = []; } },
    get busy() { return bits.length > 0 || sources.length > 0; }
  };
}

// Such a canvas over the whole screen. It only works while something flies: call wake() after adding something.
export function createSky(host, most) {
  const canvas = document.createElement('canvas');
  canvas.className = 'show-sky';
  canvas.setAttribute('aria-hidden', 'true');
  host.append(canvas);
  const fx = createFx(canvas, most);
  let frame = 0, last = 0, size = '', slow = 0, sharp = 2;
  function step(now) {
    const busy = fx.busy;
    // A phone that cannot keep up gets a coarser canvas: smooth is worth more than sharp.
    slow = now - last > 27 ? slow + 1 : Math.max(0, slow - .5);
    if (slow > 7 && sharp > 1) { sharp = sharp > 1.5 ? 1.4 : 1; slow = 0; fx.resize(innerWidth, innerHeight, sharp); }
    fx.tick(Math.min(.04, (now - last) / 1000));
    last = now;
    frame = busy ? requestAnimationFrame(step) : 0;
    // An empty canvas over the whole screen costs a phone work too.
    if (!frame) canvas.style.display = 'none';
  }
  canvas.style.display = 'none';
  return {fx, wake() {
    const next = innerWidth + 'x' + innerHeight;
    if (size !== next) { size = next; fx.resize(innerWidth, innerHeight, sharp); }
    if (!frame) { canvas.style.display = ''; last = performance.now(); frame = requestAnimationFrame(step); }
  }};
}

// The dark in a room, painted small and soft, with a hole of light around every lamp that is on.
// lights: [{x, y, reach, color, power}] in parts of the scene (0 to 1); power 1 takes all the dark away.
export function createDark(canvas) {
  const ctx = canvas.getContext('2d');
  let before = '';
  return (aspect, dark, lights) => {
    const key = JSON.stringify([Math.round(aspect * 50), dark, lights]);
    if (key === before) return;
    before = key;
    const w = canvas.width = 96, h = canvas.height = Math.max(24, Math.round(96 * aspect));
    if (!dark) return;
    ctx.fillStyle = `rgba(18,16,58,${dark})`;
    ctx.fillRect(0, 0, w, h);
    for (const [mode, strength] of [['destination-out', 1], ['source-over', dark * .34]]) {
      ctx.globalCompositeOperation = mode;
      for (const {x, y, reach, color, power = 1} of lights) {
        const rgb = [1, 3, 5].map(i => parseInt(color.slice(i, i + 2), 16)).join(), light = ctx.createRadialGradient(x * w, y * h, 0, x * w, y * h, reach * w);
        for (const [stop, part] of [[0, 1], [.35, .68], [.7, .2], [1, 0]]) light.addColorStop(stop, `rgba(${rgb},${strength * part * power})`);
        ctx.fillStyle = light;
        ctx.fillRect(0, 0, w, h);
      }
    }
    ctx.globalCompositeOperation = 'source-over';
  };
}
