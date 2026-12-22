// Everything that flies through the capybara house: hearts, crumbs, water, soap bubbles, snow, stars. One canvas over
// the scene; the house calls tick() for every picture. createDark() is for the other canvas: the light in the room.

const shapes = {
  heart: 'M0 9.5C-15-1-9.5-10-4.8-10-1.7-10 0-7.6 0-6 0-7.6 1.7-10 4.8-10 9.5-10 15-1 0 9.5Z', star: 'M0-10 2.9-3.8 9.7-3 4.7 1.7 6 8.5 0 5.1-6 8.5-4.7 1.7-9.7-3-2.9-3.8Z',
  leaf: 'M0-11Q9-3 1 10L0 14-1 10Q-9-3 0-11Z', petal: 'M0-9Q8-7 6 2 4 9 0 9T-6 2Q-8-7 0-9Z', drop: 'M0-11Q8 1 8 4a8 8 0 0 1-16 0Q-8 1 0-11Z', spark: 'M0-12 2.5-2.5 12 0 2.5 2.5 0 12-2.5 2.5-12 0-2.5-2.5Z',
  note: 'M3-9V5a4.5 3.6 0 1 1-2.4-3.2V-11l9-2.5V-8Z', crumb: 'M-5-3 1-6 6-1 3 5-4 5Z', confetti: 'M-6-3.5H6V3.5H-6Z', feather: 'M0-13Q6-5 2 8L0 14-2 8Q-6-5 0-13Z'
};
const paths = {};
const pathOf = kind => paths[kind] ||= new Path2D(shapes[kind]);
const party = ['#ff7d92', '#ffd05a', '#7fd6a0', '#7cc6f0', '#c9a2ee'];
const between = (low, high) => low + Math.random() * (high - low);

export function createFx(canvas) {
  const ctx = canvas.getContext('2d');
  let bits = [], sources = [], height = 0, ratio = 1, dirty = false;
  function resize(w, h) {
    ratio = Math.min(2, devicePixelRatio || 1);
    height = h;
    canvas.width = Math.round(w * ratio); canvas.height = Math.round(h * ratio);
  }
  // One piece: kind, place, speed (vx, vy), how it falls (g), slows down (drag), swings (sway) and turns (spin).
  function add(bit) {
    if (bits.length < 260) bits.push({vx: 0, vy: 0, g: 0, drag: 0, sway: 0, spin: 0, turn: 0, size: 1, life: 1, age: 0, color: '#fff', grow: 0, phase: Math.random() * 6.28, ...bit});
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
      if (bit.age >= bit.life || bit.y > height + 30) { bit.end?.(); continue; }
      if (bit.floor !== undefined && bit.y > bit.floor && bit.vy > 0) {
        if (bit.splash) { burst('drop', bit.x, bit.floor, 2, {color: bit.color, speed: 40, up: 60, g: 420, size: .22, life: .3}); continue; }
        bit.vy *= -.3; bit.vx *= .6; bit.spin *= .5; bit.y = bit.floor;
      }
      const slow = Math.max(0, 1 - bit.drag * dt);
      bit.vx *= slow; bit.vy = bit.vy * slow + bit.g * dt;
      bit.x += (bit.vx + Math.sin(bit.age * 3 + bit.phase) * bit.sway) * dt; bit.y += bit.vy * dt; bit.turn += bit.spin * dt;
      bits[kept++] = bit;
      const life = bit.age / bit.life, size = bit.size * (1 + bit.grow * life) * Math.min(1, bit.age * 12 + .3), alpha = life > .7 ? (1 - life) / .3 : 1;
      ctx.globalAlpha = Math.max(0, alpha) * (bit.alpha ?? 1);
      const c = Math.cos(bit.turn) * size * ratio, s = Math.sin(bit.turn) * size * ratio;
      ctx.setTransform(c, s, -s, c, bit.x * ratio, bit.y * ratio);
      ctx.fillStyle = bit.color;
      if (shapes[bit.kind]) ctx.fill(pathOf(bit.kind));
      else if (bit.kind === 'bubble') {
        ctx.beginPath(); ctx.arc(0, 0, 9, 0, 6.29); ctx.globalAlpha *= .35; ctx.fill(); ctx.globalAlpha /= .35; ctx.lineWidth = 1.6; ctx.strokeStyle = '#fff'; ctx.stroke();
        ctx.beginPath(); ctx.arc(-1, -1, 5.5, 3.3, 4.6); ctx.stroke();
      } else if (bit.kind === 'flake') {
        ctx.beginPath(); for (let i = 0; i < 3; i++) { const a = i * 1.047; ctx.moveTo(-Math.cos(a) * 8, -Math.sin(a) * 8); ctx.lineTo(Math.cos(a) * 8, Math.sin(a) * 8); } ctx.lineWidth = 2.6; ctx.lineCap = 'round'; ctx.strokeStyle = bit.color; ctx.stroke();
      } else if (bit.kind === 'coin') {
        ctx.beginPath(); ctx.arc(0, 0, 9, 0, 6.29); ctx.fillStyle = '#eda93a'; ctx.fill(); ctx.beginPath(); ctx.arc(0, -1, 7.4, 0, 6.29); ctx.fillStyle = '#ffd866'; ctx.fill();
      } else if (bit.kind === 'words') {
        ctx.font = '800 17px Gabarito, sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 5; ctx.lineJoin = 'round'; ctx.strokeStyle = '#fff'; ctx.strokeText(bit.text, 0, 0); ctx.fillText(bit.text, 0, 0);
      } else { ctx.beginPath(); ctx.arc(0, 0, 5, 0, 6.29); ctx.fill(); } // smoke
    }
    bits.length = kept;
    ctx.globalAlpha = 1;
  }
  return {
    resize, add, burst, pour, tick,
    // A few words that float up, like "+12".
    say(text, x, y, color = '#d9466c') { add({kind: 'words', text, x, y, vy: -58, drag: 1, life: 1.5, color}); },
    clear() { bits = []; sources = []; },
    get busy() { return bits.length > 0 || sources.length > 0; }
  };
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
