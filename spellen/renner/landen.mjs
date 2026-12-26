// The lands you run through: village, canal town, coast, forest and fairground. Each has its own ground, edge along the path,
// things beside it and shapes on the horizon. Only pictures: which land is where stands in rules.mjs (zoneAt().land).
export function makeLands(h) {
  const {proj, poly, box, blob, flat, ball, dot, glowAt, shade, tint, rgba, pine, present, winter, calm, NEAR, HALF, EDGE} = h;
  const view = () => h.view(), now = () => calm() ? 0 : h.world().t;
  const snowy = sky => tint(sky, '#ffffff', '#ffeadd', '#c4d3f0');
  const pick = (rnd, list) => list[Math.floor(rnd() * list.length)];
  // Ground and path: by day, at sunset, at night. Summer first, then winter.
  const GROUND = {
    dorp: [['#9fd08a', '#b9c27a', '#35604f'], ['#e6f0f7', '#f5dfd3', '#3b5387']],
    stad: [['#c4bcb8', '#d6b198', '#454860'], ['#dbe2ec', '#ecd3c8', '#3a4a75']],
    zee: [['#f4e2b4', '#f2c592', '#5c6080'], ['#edf2f6', '#f7e0d2', '#43598c']],
    bos: [['#74a862', '#98994f', '#23473f'], ['#cfe1ec', '#e6cdc4', '#2e4676']],
    kermis: [['#b4d68c', '#cdbf78', '#3d5f57'], ['#eaeaf6', '#f6dcd6', '#46508a']]
  };
  const PATH = {
    dorp: [['#ecd3a0', '#f0bd88', '#6b6470'], ['#d9c7ae', '#e9bd9b', '#4a5474']],
    stad: [['#b7a7a4', '#cf9f88', '#58566c'], ['#b9b3bf', '#cfaca4', '#4c5272']],
    zee: [['#d8b384', '#dda36f', '#6d6474'], ['#d6b690', '#e0ac86', '#56597a']],
    bos: [['#c49a6c', '#c98c5a', '#54505a'], ['#c5ab8e', '#d6a98a', '#454f6d']],
    kermis: [['#efc9b4', '#f2b294', '#6f5f78'], ['#e3c4bb', '#ecb8a2', '#565678']]
  };
  const paint = (table, land, sky) => tint(sky, ...table[land][winter() ? 1 : 0]);
  const strip = (ctx, x0, x1, z0, z1, color, y = 0) => poly(ctx, [proj(x0, y, z0), proj(x1, y, z0), proj(x1, y, z1), proj(x0, y, z1)], color);
  const SHORE = -HALF - 2.1;

  function ground(ctx, sky, stretches) {
    for (const {land, z0, z1} of stretches) strip(ctx, -70, 70, z0, z1, paint(GROUND, land, sky));
  }
  function path(ctx, sky, stretches) {
    const W = winter();
    for (const {land, z0, z1} of stretches) {
      strip(ctx, -HALF - 0.26, HALF + 0.26, z0, z1, W ? tint(sky, '#ffffff', '#fff0e4', '#6f86b8') : shade(paint(PATH, land, sky), 0.84));
      strip(ctx, -HALF, HALF, z0, z1, paint(PATH, land, sky));
    }
  }
  // The sea lies on the left of the coast. Foam and waves are fixed to the world, so they slide by with everything else.
  function sea(ctx, sky, {z0, z1}) {
    const W = winter(), dist = h.world().dist, t = now();
    strip(ctx, SHORE, -90, z0, z1, W ? tint(sky, '#5fa3cc', '#c98f8e', '#1d3a6b') : tint(sky, '#3fb2d6', '#dd9474', '#1b3c66'));
    strip(ctx, SHORE - 9, -90, z0, z1, W ? tint(sky, '#4a8fbd', '#b57e8a', '#17305c') : tint(sky, '#2f9ac4', '#c98070', '#163156'));
    ctx.beginPath();
    const edge = [];
    for (let m = Math.floor((dist + z0) / 1.5) * 1.5; m <= dist + z1 + 1.5; m += m - dist > 40 ? 4.5 : 1.5) edge.push([Math.max(z0, Math.min(z1, m - dist)), SHORE - 0.35 - 0.35 * Math.sin(m * 1.1) - 0.3 * Math.sin(t * 1.6 + m * 0.3)]);
    for (const [z, x] of edge) { const p = proj(x, 0, z); if (p) ctx.lineTo(p[0], p[1]); }
    for (const [z, x] of edge.reverse()) { const p = proj(x + 0.65, 0, z); if (p) ctx.lineTo(p[0], p[1]); }
    ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.fill();
    ctx.fillStyle = `rgba(255,255,255,${W ? .75 : .42})`;
    for (let i = Math.floor((dist + z0) / 3); i * 3 < dist + z1; i++) {
      const x = SHORE - 2.2 - (i * 37 % 11) * 1.7 + Math.sin(t + i) * 0.3, z = i * 3 - dist, p = z > z0 && proj(x, 0, z);
      if (!p) continue;
      // In winter floes of ice, otherwise the tops of waves.
      ctx.beginPath(); ctx.ellipse(p[0], p[1], (W ? 0.9 : 1.1) * p[2], Math.max(0.6, (W ? 0.16 : 0.05) * p[2]), 0, 0, Math.PI * 2); ctx.fill();
    }
  }

  // ---------- The edge along the path: one post, and what runs to the next one ----------
  const bulbs = ['#ff5c6c', '#ffd05a', '#58d0a0', '#6cc4f0'];
  function cord(ctx, x, y, z, next, sag, color, width) {
    const a = proj(x, y, Math.max(z, NEAR)), b = proj(x, y, Math.max(z + next, NEAR)), m = proj(x, y - sag * 2, Math.max(z + next / 2, NEAR));
    if (!a || !b || !m) return;
    ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(m[0], m[1], b[0], b[1]);
    ctx.strokeStyle = color; ctx.lineWidth = Math.max(1, width * a[2]); ctx.stroke();
  }
  function edge(ctx, land, side, z, i, step, sky) {
    const x = side * EDGE, W = winter(), snow = snowy(sky), night = sky.night > 0.5;
    if (land === 'stad') {
      if (i % 2) return;
      const c = tint(sky, '#7d2f3a', '#7d2f3a', '#4a2740');
      box(ctx, x - 0.09, x + 0.09, 0, 0.78, z, z + 0.18, c, W ? snow : null);
      flat(ctx, x, 0.52, z - 0.01, [[-0.1, 0], [0.1, 0], [0.1, 0.1], [-0.1, 0.1]], '#fff');
      ball(ctx, x, 0.84, z, 0.12, W ? snow : c);
    } else if (land === 'zee') {
      cord(ctx, x, 0.82, z, step, 0.14, tint(sky, '#b98d5a', '#a8764c', '#6a6684'), 0.06);
      box(ctx, x - 0.08, x + 0.08, 0, 0.95, z, z + 0.16, tint(sky, '#fffaf0', '#ffeadd', '#a9b6d8'), W ? snow : '#4fa3c7');
    } else if (land === 'bos') {
      if (i % 2) return;
      const k = 0.8 + (i * 7 % 5) * 0.12;
      if (i % 6 === 0) { box(ctx, x - 0.28, x + 0.28, 0, 0.5 * k, z, z + 0.5, tint(sky, '#8a5d3e', '#8a5a3c', '#4a3f4c'), W ? snow : '#d9b184'); return; }
      blob(ctx, [[x - 0.25, 0.2 * k, z, 0.27 * k], [x + 0.25, 0.22 * k, z, 0.3 * k], [x, 0.42 * k, z + 0.1, 0.3 * k]], tint(sky, W ? '#4d8f84' : '#4e9457', '#7d8b4a', '#1f4a45'), W);
    } else {
      // Fairground: striped poles with a string of lights. Far away a pole and a dot say enough.
      if (z > 24) {
        if (i % 2 && z > 40) return;
        flat(ctx, x, 0, z, [[-0.07, 0], [0.07, 0], [0.07, 1.28], [-0.07, 1.28]], '#ef96a2');
        const p = proj(x, 1.34, z); if (p) dot(ctx, p[0], p[1], Math.max(1, 0.12 * p[2]), bulbs[((i % 4) + 4) % 4]);
        return;
      }
      cord(ctx, x, 1.22, z, step, 0.13, '#6b4a5a', 0.03);
      for (const u of [0.25, 0.5, 0.75]) {
        const p = proj(x, 1.22 - 0.13 * (1 - (u * 2 - 1) ** 2) - 0.06, z + step * u);
        if (!p) continue;
        const c = bulbs[(((i * 3 + Math.round(u * 4)) % 4) + 4) % 4];
        if ((night || W) && z < 13) glowAt(ctx, p[0], p[1], 0.24 * p[2], c, 0.6);
        dot(ctx, p[0], p[1], Math.max(1, 0.065 * p[2]), c);
      }
      for (let k = 0; k < 4; k++) flat(ctx, x, 0.32 * k, z, [[-0.07, 0], [0.07, 0], [0.07, 0.32], [-0.07, 0.32]], k % 2 ? '#fff' : '#e0475b');
      ball(ctx, x, 1.34, z, 0.12, '#ffd05a');
    }
  }

  // ---------- What stands beside the path ----------
  const brick = ['#b5573f', '#8f4a45', '#d08a4e', '#5e6f86', '#e3c39a', '#7a4d63', '#4f7d78'];
  const sail = ['#ff7a6b', '#fff6e6', '#ffd05a', '#7fc4e0'];
  // Puts one step of scenery at `at` (metres ahead) and says how many metres it took. n counts the steps.
  function place(land, rnd, at, n, add) {
    if (land === 'stad') {
      for (const side of [-1, 1]) add({kind: 'pand', side, x: side * 4.75, z: at, deep: 5.2, tall: 5 + rnd() * 3.2, color: brick[(n * 3 + (side > 0 ? 4 : 0) + (rnd() < 0.5 ? 1 : 0)) % 7], top: Math.floor(rnd() * 3), awning: pick(rnd, ['#e0475b', '#3f9468', '#4a86c4', '#f0a03c']), shop: rnd() < 0.55, lamp: rnd()});
      const side = n % 2 ? 1 : -1;
      if (n % 2 === 0) add({kind: 'straatlamp', side, x: side * 3.95, z: at + 0.4});
      if (rnd() < 0.7) add({kind: rnd() < 0.6 ? 'fiets' : 'terras', side: -side, x: -side * 4.15, z: at + 2.6, color: pick(rnd, ['#e0475b', '#3b7fb0', '#f0a03c', '#4a9a78'])});
      if (n % 4 === 2) add({kind: 'snoer', side: 0, x: 0, z: at + 2, wide: 4.75, y: 5});
      return 5.2;
    }
    if (land === 'zee') {
      if (rnd() < 0.6) add({kind: 'zeilboot', side: -1, x: -9 - rnd() * 17, z: at + rnd() * 4, size: 0.9 + rnd() * 0.8, color: pick(rnd, sail)});
      if (n % 9 === 4) add({kind: 'vuurtoren', side: 1, x: 8.6, z: at + 2, size: 1.15});
      else if (n % 3 !== 1) add({kind: 'strandhuis', side: 1, x: 5.9 + rnd() * 0.5, z: at, size: 1 + rnd() * 0.15, color: pick(rnd, ['#e0475b', '#3b8fc0', '#f0b03c', '#3f9a86'])});
      else add({kind: 'duin', side: 1, x: 7 + rnd() * 2, z: at, size: 0.9 + rnd() * 0.5});
      if (rnd() < 0.55) add({kind: winter() ? 'ijsblok' : 'parasol', side: -1, x: -4.35, z: at + 1.5 + rnd() * 2, color: pick(rnd, sail), size: 0.8 + rnd() * 0.4});
      if (rnd() < 0.5) add({kind: 'meeuw', side: 0, x: -7 + rnd() * 12, z: at + 2, y: 4.8 + rnd() * 2, late: rnd() * 6});
      return 5.4;
    }
    if (land === 'bos') {
      for (const side of [-1, 1]) {
        add({kind: 'reus', side, x: side * (4.5 + rnd() * 0.9), z: at + rnd() * 1.4, size: 1 + rnd() * 0.35, color: rnd()});
        add({kind: 'reus', side, x: side * (7.6 + rnd() * 3.4), z: at + 1.5 + rnd() * 2, size: 1.2 + rnd() * 0.6, color: rnd()});
        if (rnd() < 0.36) add({kind: pick(rnd, ['zwam', 'ogen', 'hert', 'zwam']), side, x: side * (4.3 + rnd() * 1.6), z: at + 2.5, size: 0.9 + rnd() * 0.5});
      }
      if (n % 5 === 3) add({kind: 'loof', side: 0, x: 0, z: at + 1});
      return 4.2;
    }
    // Fairground.
    const big = ['rad', 'circus', 'molen2'][n % 3], far = n % 2 ? 1 : -1;
    if (n % 2 === 0) add({kind: big === 'molen2' ? 'draaimolen' : big, side: far * (n % 4 ? 1 : -1), x: far * (n % 4 ? 1 : -1) * (big === 'rad' ? 11.5 : 9.6), z: at + 4, deep: 0, size: 1, color: pick(rnd, ['#e0475b', '#4a86c4', '#8f78c9'])});
    for (const side of [-1, 1]) if (rnd() < 0.82) add({kind: rnd() < 0.8 ? 'kraam' : 'ballonnen', side, x: side * 5.1, z: at + rnd(), color: pick(rnd, ['#e0475b', '#3b8fc0', '#f0a03c', '#3f9a86', '#8f78c9'])});
    if (n % 3 === 1) add({kind: 'snoer', side: 0, x: 0, z: at + 2, wide: 4.4, y: 5.2, flags: true});
    return 5.6;
  }
  // A shape on a wall that runs along the path: points are [metres along, up].
  const wall = (ctx, x, z, pts, color) => poly(ctx, pts.map(([dz, y]) => proj(x, y, Math.max(z + dz, NEAR))), color);
  const pane = (ctx, x, z, a, b, y0, y1, color) => { if (z + b > NEAR) wall(ctx, x, z, [[a, y0], [b, y0], [b, y1], [a, y1]], color); };
  const kinds = {
    // A canal house: a wall along the street with its own kind of gable, windows, and a shop or a door.
    pand(ctx, s, sky, night) {
      if (s.z + 5.16 < NEAR + 0.1) return;
      const W = winter(), {x, z, side, tall} = s, L = 5.16, color = tint(sky, s.color, shade(s.color, 1.08), shade(s.color, 0.55)), snow = snowy(sky), trim = tint(sky, '#fff8ec', '#ffe9d6', '#a9b4d6');
      poly(ctx, [proj(x, 0, Math.max(z, NEAR)), proj(x + side * 5, 0, Math.max(z, NEAR)), proj(x + side * 5, tall - 0.4, Math.max(z, NEAR)), proj(x, tall, Math.max(z, NEAR))], shade(color, 0.76));
      const c = L / 2, gable = s.top === 0 ? [[0, tall], [0.7, tall], [0.7, tall + 0.6], [1.3, tall + 0.6], [1.3, tall + 1.2], [1.95, tall + 1.2], [1.95, tall + 1.8], [L - 1.95, tall + 1.8], [L - 1.95, tall + 1.2], [L - 1.3, tall + 1.2], [L - 1.3, tall + 0.6], [L - 0.7, tall + 0.6], [L - 0.7, tall], [L, tall]]
        : s.top === 1 ? [[0, tall], [0.9, tall + 0.35], [1.3, tall + 1.3], [1.7, tall + 1.7], [c, tall + 2.1], [L - 1.7, tall + 1.7], [L - 1.3, tall + 1.3], [L - 0.9, tall + 0.35], [L, tall]] : [[0, tall], [0, tall + 0.35], [L, tall + 0.35], [L, tall]];
      wall(ctx, x, z, [[0, 0], ...gable, [L, 0]], color);
      const near = z < 24, inner = x - side * 0.02;
      if (near || W) {
        // A light rim over the gable: stone, or snow in winter.
        ctx.beginPath();
        gable.forEach(([dz, y], i) => { const p = proj(inner, y, Math.max(z + dz, NEAR)); i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); });
        const p = proj(x, tall, Math.max(z + c, NEAR));
        ctx.strokeStyle = W ? snow : trim; ctx.lineWidth = Math.max(1, (W ? 0.2 : 0.1) * p[2]); ctx.lineJoin = 'round'; ctx.stroke();
      }
      if (z > 55) return;
      const floors = Math.floor((tall - 2.5) / 1.5), lit = tint(sky, '#a9d5e6', '#ffd9a0', '#ffd27a'), dim = tint(sky, '#7fb4cc', '#d9a58a', '#3b4568');
      // All windows of one colour in one go: that saves a lot of painting.
      const frames = [], bright = [], dark = [], bars = [], caps = [], add = (list, d, a, b, y0, y1) => { if (z + b > NEAR) list.push([d, a, b, y0, y1]); };
      for (let f = 0; f < floors; f++) for (let k = 0; k < 3; k++) {
        const a = 0.55 + k * 1.5, y = 2.75 + f * 1.5, on = ((f * 3 + k) * 7 + Math.floor(s.lamp * 90)) % 5 > 1;
        add(on ? bright : dark, 0.01, a, a + 0.96, y, y + 0.96);
        if (near) { add(frames, 0, a - 0.1, a + 1.06, y - 0.12, y + 1.05); add(bars, 0.02, a + 0.45, a + 0.51, y, y + 0.96); if (W) add(caps, 0.03, a - 0.12, a + 1.08, y - 0.2, y - 0.04); }
      }
      for (const [list, fill] of [[frames, trim], [dark, dim], [bright, lit], [bars, trim], [caps, snow]]) {
        if (!list.length) continue;
        ctx.beginPath();
        for (const [d, a, b, y0, y1] of list) { const u = inner - side * d, za = Math.max(z + a, NEAR), p = proj(u, y0, za), q = proj(u, y0, z + b), r = proj(u, y1, z + b), t = proj(u, y1, za); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.lineTo(r[0], r[1]); ctx.lineTo(t[0], t[1]); ctx.closePath(); }
        ctx.fillStyle = fill; ctx.fill();
      }
      if (s.top < 2) { const p = proj(inner, tall + 0.75, Math.max(z + c, NEAR)); if (p && z + c > NEAR) dot(ctx, p[0], p[1], 0.26 * p[2], night || W ? '#ffd98a' : dim); }
      if (s.shop) {
        pane(ctx, inner, z, 0.5, 3.2, 0.35, 1.75, trim); pane(ctx, inner - side * 0.01, z, 0.62, 3.08, 0.47, 1.65, night || W ? '#ffdf9c' : '#bfe3ee');
        if (near) for (const [k, c2] of [[0.9, '#e0475b'], [1.5, '#3f9468'], [2.1, '#ffd05a'], [2.65, '#8f78c9']]) pane(ctx, inner - side * 0.02, z, k, k + 0.35, 0.47, 0.85, c2);
        const out = x - side * 0.62;
        for (let k = 0; k < 6; k++) { const a = 0.4 + k * 0.49; if (z + a + 0.49 > NEAR) poly(ctx, [proj(x, 2.25, Math.max(z + a, NEAR)), proj(x, 2.25, Math.max(z + a + 0.49, NEAR)), proj(out, 1.82, Math.max(z + a + 0.49, NEAR)), proj(out, 1.82, Math.max(z + a, NEAR))], k % 2 ? '#fffaf0' : s.awning); }
      } else { pane(ctx, inner, z, 0.7, 1.9, 0.6, 1.8, trim); pane(ctx, inner - side * 0.01, z, 0.8, 1.8, 0.7, 1.7, lit); }
      pane(ctx, inner, z, 3.6, 4.7, 0, 2.05, trim); pane(ctx, inner - side * 0.01, z, 3.7, 4.6, 0, 1.95, shade(s.awning, 0.62));
      if (W && near) { const p = z + 4.15 > NEAR && proj(inner - side * 0.03, 1.35, z + 4.15); if (p) { dot(ctx, p[0], p[1], 0.2 * p[2], '#3f9468'); dot(ctx, p[0], p[1], 0.1 * p[2], shade(s.awning, 0.62)); } }
    },
    straatlamp(ctx, {x, z, side}, sky, night) {
      const c = tint(sky, '#2f4a47', '#3a4440', '#232c3e');
      box(ctx, x - 0.06, x + 0.06, 0, 3, z, z + 0.12, c);
      const p = proj(x, 3.25, z);
      if (p) glowAt(ctx, p[0], p[1], (night ? 2.3 : winter() ? 1.2 : 0.7) * p[2], '#ffd27a', night ? 0.75 : 0.45);
      flat(ctx, x, 3, z - 0.01, [[-0.14, 0], [0.14, 0], [0.24, 0.5], [-0.24, 0.5]], '#fff0b8');
      flat(ctx, x, 3.5, z - 0.02, [[-0.3, 0], [0.3, 0], [0.06, 0.26], [-0.06, 0.26]], winter() ? snowy(sky) : c);
      if (winter()) for (const d of [-1, 1]) flat(ctx, x, 2.5, z - 0.02, [[0, 0], [d * 0.32, 0.16], [d * 0.32, -0.16]], '#d8404a');
    },
    fiets(ctx, {x, z, color}) {
      const p = proj(x, 0, z);
      if (!p) return;
      const k = p[2], at = (u, v) => [p[0] + u * k, p[1] - v * k];
      ctx.lineCap = 'round'; ctx.lineWidth = Math.max(1, 0.05 * k); ctx.strokeStyle = '#33303f';
      for (const u of [-0.42, 0.42]) { ctx.beginPath(); ctx.arc(...at(u, 0.33), 0.32 * k, 0, Math.PI * 2); ctx.stroke(); }
      ctx.strokeStyle = color; ctx.lineWidth = Math.max(1, 0.075 * k); ctx.beginPath();
      for (const line of [[[-0.42, 0.33], [-0.15, 0.78], [0.3, 0.8], [0, 0.33], [-0.42, 0.33]], [[0, 0.33], [-0.18, 0.92]], [[0.42, 0.33], [0.28, 1]]]) line.forEach((q, i) => i ? ctx.lineTo(...at(...q)) : ctx.moveTo(...at(...q)));
      ctx.stroke();
      ctx.strokeStyle = '#33303f'; ctx.beginPath(); ctx.moveTo(...at(-0.3, 0.95)); ctx.lineTo(...at(-0.06, 0.95)); ctx.moveTo(...at(0.28, 1)); ctx.lineTo(...at(0.1, 1.06)); ctx.stroke();
      flat(ctx, x, 0, z - 0.02, [[0.3, 0.68], [0.68, 0.68], [0.72, 0.98], [0.28, 0.98]], '#b98253');
      for (const [u, c] of [[0.38, '#ff8fb4'], [0.5, '#ffd05a'], [0.62, '#fff']]) ball(ctx, x + u, 1.03, z - 0.03, 0.08, c);
    },
    terras(ctx, {x, z, color}, sky) {
      box(ctx, x - 0.03, x + 0.03, 0, 2.1, z, z + 0.06, '#7a5236');
      for (let i = 0; i < 6; i++) flat(ctx, x, 1.75, z - 0.01, [[-0.9 + i * 0.3, 0], [-0.6 + i * 0.3, 0], [0, 0.6]], i % 2 ? '#fffaf0' : color);
      if (winter()) flat(ctx, x, 1.98, z - 0.02, [[-0.56, 0], [0.56, 0], [0, 0.4]], snowy(sky));
      box(ctx, x - 0.38, x + 0.38, 0.62, 0.7, z - 0.1, z + 0.4, '#fffaf0'); box(ctx, x - 0.04, x + 0.04, 0, 0.62, z, z + 0.08, '#54505f');
      for (const d of [-0.18, 0.16]) box(ctx, x + d - 0.06, x + d + 0.06, 0.7, 0.85, z, z + 0.1, color);
    },
    // Lights (and flags) over the whole path. They fade when the camera comes through.
    snoer(ctx, {z, wide, y, flags}, sky, night) {
      if (z < -2.4) return;
      ctx.globalAlpha *= Math.min(1, (z + 2.4) / 1.6);
      const n = 12, at = i => { const u = i / n * 2 - 1; return proj(u * wide, y - 0.95 * (1 - u * u), z); };
      if (flags) for (const side of [-1, 1]) box(ctx, side * wide - 0.07, side * wide + 0.07, 0, y, z, z + 0.12, '#e0475b');
      ctx.beginPath();
      for (let i = 0; i <= n; i++) { const p = at(i); if (!p) return; i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }
      ctx.strokeStyle = tint(sky, '#5a4a58', '#5a4048', '#8a86ac'); ctx.lineWidth = Math.max(1, 0.035 * at(0)[2]); ctx.stroke();
      for (let i = 1; i < n; i++) {
        const p = at(i), k = p[2], c = bulbs[i % 4];
        if (flags && i % 2) { const sway = Math.sin(now() * 4 + i) * 0.07; poly(ctx, [[p[0] - 0.22 * k, p[1]], [p[0] + 0.22 * k, p[1]], [p[0] + sway * k, p[1] + 0.5 * k]], c); continue; }
        if (z < 45) glowAt(ctx, p[0], p[1] + 0.1 * k, (night ? 0.55 : 0.32) * k, flags ? c : '#ffd98a', 0.65);
        dot(ctx, p[0], p[1] + 0.1 * k, Math.max(1, 0.1 * k), flags ? c : '#fff0b8');
      }
    },
    zeilboot(ctx, {x, z, size, color}, sky) {
      const y = Math.sin(now() * 1.7 + z * 0.02 + x) * 0.08, tilt = Math.sin(now() * 1.2 + x) * 0.1;
      flat(ctx, x, y, z, [[-1.2 * size, 0.55 * size], [1.3 * size, 0.55 * size], [0.85 * size, 0], [-0.85 * size, 0]], tint(sky, '#a8553c', '#94493a', '#4a3a50'));
      flat(ctx, x, y, z - 0.01, [[-1.2 * size, 0.55 * size], [1.3 * size, 0.55 * size], [1.2 * size, 0.42 * size], [-1.1 * size, 0.42 * size]], '#fff8ec');
      const lean = (u, v) => [(u + v * tilt) * size, v * size];
      flat(ctx, x, y, z, [lean(-0.05, 0.5), lean(0.03, 0.5), lean(0.03, 3.4), lean(-0.05, 3.4)], '#6b4147');
      flat(ctx, x, y, z - 0.02, [lean(0.1, 0.8), lean(1.2, 0.85), lean(0.55, 2.1), lean(0.08, 3.3)], tint(sky, color, shade(color, 0.96), shade(color, 0.66)));
      flat(ctx, x, y, z - 0.02, [lean(-0.12, 0.85), lean(-0.95, 0.9), lean(-0.12, 2.8)], tint(sky, '#ffffff', '#ffe6d2', '#a9b8de'));
    },
    vuurtoren(ctx, {x, z, size}, sky, night) {
      const H = 7.4 * size, r = y => (1.05 - 0.45 * y / H) * size;
      flat(ctx, x, 0, z, [[-2.6, 0], [2.6, 0], [1.7, 0.75], [-1.6, 0.8]], tint(sky, winter() ? '#ffffff' : '#a9b08a', winter() ? '#ffeadd' : '#b59d70', winter() ? '#8fa3cc' : '#48566a'));
      for (let i = 0; i < 5; i++) { const a = 0.6 + (H - 0.6) * i / 5, b = 0.6 + (H - 0.6) * (i + 1) / 5, c = i % 2 ? '#fffaf0' : '#d8404a'; flat(ctx, x, 0, z - 0.01, [[-r(a), a], [r(a), a], [r(b), b], [-r(b), b]], tint(sky, c, shade(c, 0.97), shade(c, 0.62))); flat(ctx, x, 0, z - 0.02, [[r(a) * 0.35, a], [r(a), a], [r(b), b], [r(b) * 0.35, b]], 'rgba(40,24,50,.14)'); }
      flat(ctx, x, H, z - 0.02, [[-0.85, 0], [0.85, 0], [0.85, 0.16], [-0.85, 0.16]], '#40384a');
      flat(ctx, x, H + 0.16, z - 0.02, [[-0.42, 0], [0.42, 0], [0.42, 0.85], [-0.42, 0.85]], '#fff0b8');
      flat(ctx, x, H + 1, z - 0.02, [[-0.62, 0], [0.62, 0], [0, 0.7]], '#d8404a');
      const p = proj(x, H + 0.6, z);
      if (!p) return;
      // The beam sweeps round.
      const turn = Math.cos(now() * 1.1 + z * 0.01), k = p[2];
      for (const d of [-1, 1]) { const reach = d * turn * 26 * k; poly(ctx, [[p[0], p[1] - 0.1 * k], [p[0] + reach, p[1] - 1.9 * k], [p[0] + reach, p[1] + 1.7 * k], [p[0], p[1] + 0.1 * k]], `rgba(255,240,180,${night ? .3 : .14})`); }
      glowAt(ctx, p[0], p[1], (1.6 + Math.abs(turn)) * k, '#ffe9a0', night ? 0.9 : 0.6);
    },
    strandhuis(ctx, {x, z, size, color}, sky) {
      const w = 1.02 * size, H = 1.75 * size, W = winter(), c = tint(sky, color, color, shade(color, 0.62)), wh = tint(sky, '#fffaf0', '#ffe9d6', '#a9b4d6');
      box(ctx, x - w, x + w, 0.18, H, z, z + 1.7 * size, c);
      for (let i = 0; i < 6; i += 2) flat(ctx, x, 0.18, z - 0.01, [[-w + i * w / 3, 0], [-w + (i + 1) * w / 3, 0], [-w + (i + 1) * w / 3, H - 0.18], [-w + i * w / 3, H - 0.18]], wh);
      poly(ctx, [proj(x - w, H, z), proj(x + w, H, z), proj(x, H + 0.85 * size, z)], c);
      const inner = x > view().camX ? -1 : 1;
      for (const d of [-inner, inner]) poly(ctx, [proj(x + d * (w + 0.2), H - 0.12, z - 0.15), proj(x, H + 0.98 * size, z - 0.15), proj(x, H + 0.98 * size, z + 1.8 * size), proj(x + d * (w + 0.2), H - 0.12, z + 1.8 * size)], W ? shade(snowy(sky), d === inner ? 1 : 0.88) : shade(wh, d === inner ? 1 : 0.86));
      flat(ctx, x, 0.18, z - 0.02, [[-0.36, 0], [0.36, 0], [0.36, 1.15], [-0.36, 1.15]], shade(color, 0.6)); ball(ctx, x + 0.22, 0.72, z - 0.03, 0.05, '#ffd05a');
      const p = proj(x, H + 0.32, z - 0.02); if (p) dot(ctx, p[0], p[1], 0.18 * size * p[2], sky.night > 0.5 || W ? '#ffd98a' : '#bfe3ee');
    },
    duin(ctx, {x, z, size}, sky) {
      const c = winter() ? snowy(sky) : tint(sky, '#ead39a', '#e8b985', '#565c7c');
      flat(ctx, x, 0, z, [[-3.2, 0], [-2.2, 0.8 * size], [-0.8, 1.7 * size], [0.7, 1.5 * size], [2.4, 0.9 * size], [3.6, 0]], c);
      flat(ctx, x, 0, z - 0.01, [[-0.8, 1.7 * size], [0.7, 1.5 * size], [2.4, 0.9 * size], [3.6, 0], [0.6, 0]], shade(c, 0.94));
      const g = tint(sky, winter() ? '#b9a77a' : '#7f9f52', '#94874a', '#3f5a5a'), sway = Math.sin(now() * 2 + x) * 0.12;
      for (let i = 0; i < 9; i++) { const u = -1.9 + i * 0.42, v = (1.05 + Math.sin(i * 0.5) * 0.55) * size; flat(ctx, x, 0, z - 0.02, [[u - 0.06, v - 0.2], [u + 0.06, v - 0.2], [u + sway + (i % 3 - 1) * 0.16, v + 0.6]], g); }
    },
    parasol(ctx, {x, z, color}) {
      box(ctx, x - 0.03, x + 0.03, 0, 1.9, z, z + 0.06, '#fffaf0');
      for (let i = 0; i < 6; i++) flat(ctx, x, 1.45, z - 0.01, [[-0.96 + i * 0.32, 0], [-0.64 + i * 0.32, 0], [-0.21 + i * 0.14, 0.42], [-0.35 + i * 0.14, 0.42]].concat([]), i % 2 ? '#fff' : color === '#fff6e6' ? '#ff7a6b' : color);
      flat(ctx, x, 0, z - 0.1, [[-0.8, 0], [0.5, 0], [0.5, 0.1], [-0.8, 0.1]], '#ff9db4');
    },
    ijsblok(ctx, {x, z, size}, sky) {
      const c = tint(sky, '#bfe4f4', '#eecbd0', '#5f82bd');
      flat(ctx, x, 0, z, [[-0.7 * size, 0], [-0.5 * size, 0.7 * size], [0, 1.15 * size], [0.45 * size, 0.6 * size], [0.7 * size, 0]], c);
      flat(ctx, x, 0, z - 0.01, [[-0.5 * size, 0.7 * size], [0, 1.15 * size], [0.05 * size, 0.45 * size], [-0.2 * size, 0]], tint(sky, '#ecfaff', '#ffe6dd', '#9db8e6'));
    },
    meeuw(ctx, {x, z, y, late}) {
      const t = now() + late, p = proj(x + Math.sin(t * 0.7) * 1.4, y + Math.sin(t * 1.4) * 0.3, z);
      if (!p) return;
      const k = p[2] * 0.75, beat = Math.sin(t * 8) * 0.3;
      ctx.beginPath(); ctx.moveTo(p[0] - 0.95 * k, p[1] - beat * k); ctx.quadraticCurveTo(p[0] - 0.4 * k, p[1] - 0.45 * k, p[0], p[1]); ctx.quadraticCurveTo(p[0] + 0.4 * k, p[1] - 0.45 * k, p[0] + 0.95 * k, p[1] - beat * k);
      ctx.quadraticCurveTo(p[0] + 0.4 * k, p[1] - 0.2 * k, p[0], p[1] + 0.2 * k); ctx.quadraticCurveTo(p[0] - 0.4 * k, p[1] - 0.2 * k, p[0] - 0.95 * k, p[1] - beat * k);
      ctx.fillStyle = '#fff'; ctx.fill();
    },
    // A giant tree, much taller than you can see.
    reus(ctx, {x, z, size, color}, sky) {
      if (winter() && z < 34) return pine(ctx, x, 0, z, 1.75 * size, sky);
      if (winter()) {
        // Far away a simple shape is enough.
        const k = 1.75 * size;
        flat(ctx, x, 0, z, [[-1.02 * k, 0.35 * k], [-0.42 * k, 1.3 * k], [-0.76 * k, 1.1 * k], [-0.28 * k, 2 * k], [-0.52 * k, 1.8 * k], [0, 2.85 * k], [0.52 * k, 1.8 * k], [0.28 * k, 2 * k], [0.76 * k, 1.1 * k], [0.42 * k, 1.3 * k], [1.02 * k, 0.35 * k]], tint(sky, '#549986', '#73917a', '#225057'));
        return flat(ctx, x, 0, z - 0.01, [[-0.28 * k, 2.3 * k], [0, 2.85 * k], [0.28 * k, 2.3 * k], [0.08 * k, 2.36 * k], [-0.1 * k, 2.24 * k]], snowy(sky));
      }
      const bark = tint(sky, '#7d5742', '#7a4f3c', '#332f3e'), leaf = tint(sky, color < 0.25 ? '#8fb84e' : color < 0.6 ? '#4f9a58' : '#3f8a5c', color < 0.4 ? '#c98f42' : '#a08a45', '#1c4540');
      flat(ctx, x, 0, z, [[-0.6 * size, 0], [0.6 * size, 0], [0.34 * size, 0.8], [0.26 * size, 5.4 * size], [-0.26 * size, 5.4 * size], [-0.34 * size, 0.8]], bark);
      flat(ctx, x, 0, z - 0.01, [[0.08 * size, 0.1], [0.6 * size, 0], [0.34 * size, 0.8], [0.26 * size, 5.4 * size], [0.06 * size, 5.4 * size]], shade(bark, 0.82));
      blob(ctx, [[x - 1.15 * size, 4.7 * size, z, 1.1 * size], [x + 1.15 * size, 4.9 * size, z, 1.15 * size], [x, 6 * size, z + 0.1, 1.6 * size]], leaf);
    },
    zwam(ctx, {x, z, size}, sky, night) {
      for (const [d, k] of [[-0.35, 1.2], [0.45, 0.8]]) {
        const s = k * size, p = proj(x + d, 0.62 * s, z);
        box(ctx, x + d - 0.13 * s, x + d + 0.13 * s, 0, 0.64 * s, z, z + 0.2, '#fbf1e0');
        if (!p) continue;
        const r = 0.55 * s * p[2], c = d < 0 ? '#e0505a' : '#f08a3c';
        if (night) glowAt(ctx, p[0], p[1], r * 2.4, c, 0.55);
        ctx.beginPath(); ctx.ellipse(p[0], p[1], r, r * 0.8, 0, Math.PI, 0); ctx.closePath(); ctx.fillStyle = c; ctx.fill();
        for (const [u, v, q] of [[-0.5, -0.25, 0.13], [0.05, -0.52, 0.14], [0.52, -0.22, 0.1]]) dot(ctx, p[0] + u * r, p[1] + v * r, q * r, '#fff');
        if (winter()) { ctx.beginPath(); ctx.ellipse(p[0], p[1] - r * 0.42, r * 0.72, r * 0.4, 0, Math.PI, 0); ctx.closePath(); ctx.fillStyle = snowy(sky); ctx.fill(); }
      }
    },
    ogen(ctx, {x, z}, sky) {
      blob(ctx, [[x - 0.45, 0.4, z, 0.5], [x + 0.45, 0.42, z, 0.5], [x, 0.7, z + 0.1, 0.6]], tint(sky, '#2f6a50', '#5b6438', '#173b3a'), winter());
      if (Math.sin(now() * 1.7 + x * 9) < -0.93) return;
      for (const d of [-0.16, 0.16]) { ball(ctx, x + d, 0.55, z - 0.05, 0.11, '#ffe07a'); flat(ctx, x + d, 0.55, z - 0.06, [[-0.025, -0.09], [0.025, -0.09], [0.025, 0.09], [-0.025, 0.09]], '#2b2436'); }
    },
    hert(ctx, {x, z, side, size}, sky) {
      const c = tint(sky, '#b5774a', '#ad6b42', '#5a4754'), d = -side, k = size * 1.05, q = pts => pts.map(([u, v]) => [u * d * k, v * k]), nod = Math.sin(now() * 1.3 + z * 0.01) * 0.05;
      for (const u of [-0.5, -0.34, 0.3, 0.44]) flat(ctx, x, 0, z, q([[u - 0.045, 0], [u + 0.045, 0], [u + 0.06, 0.8], [u - 0.06, 0.8]]), shade(c, 0.8));
      flat(ctx, x, 0, z - 0.01, q([[-0.62, 0.72], [0.5, 0.68], [0.6, 1.1], [0.78, 1.62 + nod], [0.56, 1.66 + nod], [0.36, 1.2], [-0.56, 1.18]]), c);
      flat(ctx, x, 0, z - 0.02, q([[0.54, 1.5 + nod], [1.02, 1.5 + nod], [1.02, 1.62 + nod], [0.74, 1.84 + nod], [0.54, 1.82 + nod]]), c);
      flat(ctx, x, 0, z - 0.02, q([[-0.72, 1.2], [-0.54, 1.18], [-0.56, 0.94]]), '#fff8ec');
      ball(ctx, x + 0.78 * d * k, (1.7 + nod) * k, z - 0.03, 0.04, '#2b2436'); ball(ctx, x + 1.02 * d * k, (1.56 + nod) * k, z - 0.03, 0.045, '#2b2436');
      for (const e of [0, 0.14]) flat(ctx, x, 0, z - 0.01 + e * 0.1, q([[0.6 + e, 1.8 + nod], [0.66 + e, 1.8 + nod], [0.62 + e, 2.1 + nod], [0.82 + e, 2.3 + nod], [0.56 + e, 2.16 + nod], [0.46 + e, 2.42 + nod]]), '#8a6248');
    },
    // Branches that meet over the path, with shafts of light.
    loof(ctx, {z}, sky, night) {
      if (z < -2.4) return;
      const a = ctx.globalAlpha * Math.min(1, (z + 2.4) / 1.8), W = winter();
      ctx.globalAlpha = a * (night ? 0.1 : 0.2);
      for (const u of [-3.6, -0.6, 2.4]) flat(ctx, u, 0, z, [[-0.2, 5.6], [0.7, 5.6], [2.4, 0], [0.5, 0]], '#fff3c0');
      ctx.globalAlpha = a;
      const c = tint(sky, W ? '#4d8f84' : '#4f9a58', '#8f8a45', '#1c4540');
      for (const side of [-1, 1]) flat(ctx, 0, 0, z, [[side * 5, 3.9], [side * 5, 4.4], [side * 0.9, 5.5], [side * 0.9, 5.35]], tint(sky, '#7d5742', '#7a4f3c', '#332f3e'));
      blob(ctx, [-4.6, -3.5, -2.4, -1.2, 0, 1.2, 2.4, 3.5, 4.6].map((u, i) => [u, 5.55 - Math.abs(u) * 0.2 + (i % 2) * 0.2, z, 0.72]), c, W);
      if (!W) for (const u of [-3, -1.6, 0.5, 2, 3.3]) ball(ctx, u, 4.95 - Math.abs(u) * 0.2, z - 0.1, 0.09, '#ffd05a');
    },
    rad(ctx, {x, z, color}, sky, night) {
      const R = 5, cy = 6.4, hub = proj(x, cy, z), W = winter();
      if (!hub) return;
      const k = hub[2], turn = now() * 0.45, frame = tint(sky, '#fff8ec', '#ffe9d6', '#b4c0e4');
      for (const d of [-1, 1]) flat(ctx, x, 0, z + 0.05, [[d * 2.5, 0], [d * 2.85, 0], [0.12, cy], [-0.12, cy]], shade(color, 0.8));
      ctx.strokeStyle = frame; ctx.lineWidth = Math.max(1, 0.07 * k); ctx.beginPath();
      for (let i = 0; i < 12; i++) { const a = turn + i * Math.PI / 6; ctx.moveTo(hub[0], hub[1]); ctx.lineTo(hub[0] + Math.cos(a) * R * k, hub[1] + Math.sin(a) * R * k); }
      ctx.stroke();
      ctx.strokeStyle = color; ctx.lineWidth = Math.max(1.5, 0.17 * k);
      for (const r of [R, R * 0.62]) { ctx.beginPath(); ctx.arc(hub[0], hub[1], r * k, 0, Math.PI * 2); ctx.stroke(); }
      if (night || W) for (let i = 0; i < 24; i++) { const a = turn + i * Math.PI / 12; dot(ctx, hub[0] + Math.cos(a) * R * k, hub[1] + Math.sin(a) * R * k, Math.max(1, 0.1 * k), (i + Math.floor(now() * 5)) % 2 ? '#ffe9a0' : '#ff9db4'); }
      for (let i = 0; i < 12; i++) {
        const a = turn + i * Math.PI / 6, u = Math.cos(a) * R * k + hub[0], v = Math.sin(a) * R * k + hub[1];
        ctx.beginPath(); ctx.arc(u, v + 0.35 * k, 0.48 * k, 0, Math.PI); ctx.closePath(); ctx.fillStyle = bulbs[i % 4]; ctx.fill();
        ctx.beginPath(); ctx.arc(u, v, 0.52 * k, Math.PI, 0); ctx.closePath(); ctx.fillStyle = W ? '#fff' : shade(bulbs[i % 4], 0.86); ctx.fill();
        if (i % 3 === 0 && k > 5) { dot(ctx, u, v + 0.22 * k, 0.2 * k, '#4a3a4a'); poly(ctx, [[u - 0.2 * k, v + 0.16 * k], [u - 0.17 * k, v - 0.1 * k], [u - 0.02 * k, v + 0.05 * k]], '#4a3a4a'); poly(ctx, [[u + 0.2 * k, v + 0.16 * k], [u + 0.17 * k, v - 0.1 * k], [u + 0.02 * k, v + 0.05 * k]], '#4a3a4a'); }
      }
      dot(ctx, hub[0], hub[1], 0.5 * k, '#ffd05a');
    },
    circus(ctx, {x, z, color}, sky, night) {
      const wh = tint(sky, '#fffaf0', '#ffe9d6', '#a9b4d6'), c = tint(sky, color, color, shade(color, 0.66)), n = 10, w = 3.9;
      for (let i = 0; i < n; i++) {
        const a = -w + i * 2 * w / n, b = a + 2 * w / n, col = i % 2 ? wh : c;
        flat(ctx, x, 0, z, [[a, 0], [b, 0], [b, 2.4], [a, 2.4]], shade(col, 0.93));
        flat(ctx, x, 0, z - 0.01, [[a * 1.12, 2.3], [b * 1.12, 2.3], [b * 0.28, 4.1], [b * 0.03, 5.6], [a * 0.03, 5.6], [a * 0.28, 4.1]], winter() && i % 2 ? '#fff' : col);
      }
      flat(ctx, x, 0, z - 0.02, [[-0.95, 0], [0.95, 0], [0.1, 2.2], [-0.1, 2.2]], night || winter() ? '#ffd98a' : '#5a3348');
      box(ctx, x - 0.05, x + 0.05, 5.5, 6.7, z, z + 0.08, '#6b4147');
      const s = Math.sin(now() * 5) * 0.12; flat(ctx, x, 6.1, z - 0.01, [[0, 0], [1.05, 0.12 + s], [1.05, 0.5 + s], [0, 0.6]], '#ffd05a');
    },
    draaimolen(ctx, {x, z, color}, sky, night) {
      const w = 2.9, t = now() * 0.9;
      flat(ctx, x, 0, z, [[-w, 0], [w, 0], [w, 0.4], [-w, 0.4]], shade(color, 0.72));
      box(ctx, x - 0.7, x + 0.7, 0.4, 3, z + 0.3, z + 0.4, tint(sky, '#fff0d0', '#ffe2c4', '#8d8fc0'));
      const p = proj(x, 1.6, z); if (p && (night || winter())) glowAt(ctx, p[0], p[1], 3 * p[2], '#ffd98a', 0.5);
      const seats = Array.from({length: 7}, (_, i) => t + i * Math.PI * 2 / 7).sort((a, b) => Math.sin(b) - Math.sin(a));
      seats.forEach(a => {
        const u = Math.cos(a) * w * 0.86, front = Math.sin(a) < 0, y = 1.1 + Math.sin(a * 3 + t * 2) * 0.22, s = front ? 1 : 0.8, c = ['#fff', '#ff9db4', '#ffd05a', '#9fdcd0'][Math.floor(((a - t) * 7 / 6.283 + 0.5)) % 4];
        flat(ctx, x + u, 0.4, z - 0.01, [[-0.03, 0], [0.03, 0], [0.03, 2.6], [-0.03, 2.6]], '#ffd05a');
        const q = proj(x + u, y, z - 0.02); if (!q) return;
        ctx.beginPath(); ctx.ellipse(q[0], q[1], 0.42 * s * q[2], 0.22 * s * q[2], 0, 0, Math.PI * 2); ctx.fillStyle = front ? c : shade(c, 0.8); ctx.fill();
        const d = front ? 1 : -1; poly(ctx, [[q[0] + d * 0.22 * s * q[2], q[1]], [q[0] + d * 0.4 * s * q[2], q[1] - 0.5 * s * q[2]], [q[0] + d * 0.68 * s * q[2], q[1] - 0.34 * s * q[2]], [q[0] + d * 0.42 * s * q[2], q[1] + 0.06 * q[2]]], front ? c : shade(c, 0.8));
      });
      for (let i = 0; i < 10; i++) { const a = -1 + i / 5, b = a + 0.2; flat(ctx, x, 3, z - 0.05, [[a * w * 1.12, 0], [b * w * 1.12, 0], [b * 0.12, 1.7], [a * 0.12, 1.7]], i % 2 ? (winter() ? '#fff' : '#fff8ec') : color); const q = proj(x + (a + 0.1) * w * 1.12, 2.92, z - 0.06); if (q) dot(ctx, q[0], q[1], 0.13 * q[2], (i + Math.floor(now() * 4)) % 2 ? '#ffe9a0' : '#ff9db4'); }
      ball(ctx, x, 4.8, z, 0.22, '#ffd05a');
    },
    kraam(ctx, {x, z, color, side}, sky, night) {
      const w = 1.25, glow = night || winter();
      if (z > 30) {
        flat(ctx, x, 0.9, z, [[-w, 0], [w, 0], [w, 1.3], [-w, 1.3]], glow ? '#ffd98a' : '#7a4f52');
        flat(ctx, x, 0, z - 0.01, [[-w, 0], [w, 0], [w, 0.92], [-w, 0.92]], color);
        poly(ctx, [proj(x - w * 1.12, 2.1, z - 0.35), proj(x + w * 1.12, 2.1, z - 0.35), proj(x + w * 1.12, 2.75, z + 1), proj(x - w * 1.12, 2.75, z + 1)], tint(sky, '#fffaf0', '#ffe9d6', '#c0b4c8'));
        for (let i = 0; i < 4; i++) { const a = -w * 1.12 + i * w * 0.56, b = a + w * 0.28; poly(ctx, [proj(x + a, 2.05, z - 0.36), proj(x + b, 2.05, z - 0.36), proj(x + b, 2.75, z + 0.99), proj(x + a, 2.75, z + 0.99)], tint(sky, color, color, shade(color, 0.72))); }
        return;
      }
      box(ctx, x - w, x + w, 0, 2.2, z + 0.7, z + 1.5, tint(sky, '#7a4f52', '#7a4a48', '#3f3450'));
      const p = proj(x, 1.5, z + 0.6); if (p) glowAt(ctx, p[0], p[1], 1.5 * p[2], '#ffd98a', glow ? 0.8 : 0.4);
      for (const d of [-1, 1]) box(ctx, x + d * w - 0.05, x + d * w + 0.05, 0, 2.25, z, z + 0.1, '#fff8ec');
      // A cat behind the counter.
      const c = shade(color, 0.6); ball(ctx, x + side * 0.3, 1.32, z + 0.4, 0.3, c); for (const d of [-1, 1]) flat(ctx, x + side * 0.3, 1.32, z + 0.39, [[d * 0.28, 0.1], [d * 0.24, 0.48], [d * 0.04, 0.27]], c); for (const d of [-0.1, 0.1]) ball(ctx, x + side * 0.3 + d, 1.36, z + 0.38, 0.045, '#ffe07a');
      box(ctx, x - w, x + w, 0, 0.9, z, z + 0.4, color, '#fff8ec');
      for (const [i, d] of [-0.95, -0.55, -0.1, 0.3, 0.8].entries()) ball(ctx, x + d, 1.02, z + 0.1, 0.15, ['#ff8fb4', '#ffd05a', '#fff', '#e8434f', '#9fdcd0'][i]);
      for (let i = 0; i < 8; i++) { const a = -w * 1.12 + i * w * 0.28, b = a + w * 0.28, col = i % 2 ? '#fffaf0' : color; poly(ctx, [proj(x + a, 2.15, z - 0.35), proj(x + b, 2.15, z - 0.35), proj(x + b, 2.75, z + 1), proj(x + a, 2.75, z + 1)], tint(sky, col, col, shade(col, 0.72))); const q = proj(x + (a + b) / 2, 2.15, z - 0.35); if (q) { ctx.beginPath(); ctx.arc(q[0], q[1], w * 0.14 * q[2], 0, Math.PI); ctx.fillStyle = tint(sky, col, col, shade(col, 0.72)); ctx.fill(); } }
    },
    ballonnen(ctx, {x, z}) {
      const f = proj(x, 0.5, z); if (!f) return;
      box(ctx, x - 0.2, x + 0.2, 0, 0.5, z, z + 0.3, '#e0475b');
      for (const [i, [u, v]] of [[-0.5, 2.5], [0.45, 2.6], [0, 3.1], [-0.25, 2], [0.3, 1.95]].entries()) {
        const p = proj(x + u + Math.sin(now() * 1.5 + i) * 0.1, v, z); if (!p) continue;
        ctx.beginPath(); ctx.moveTo(f[0], f[1]); ctx.lineTo(p[0], p[1]); ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 1; ctx.stroke();
        ctx.beginPath(); ctx.ellipse(p[0], p[1], 0.34 * p[2], 0.42 * p[2], 0, 0, Math.PI * 2); ctx.fillStyle = ['#ff7fa8', '#ffd05a', '#58c4e0', '#8fd08a', '#b79ae8'][i]; ctx.fill();
        ctx.beginPath(); ctx.ellipse(p[0] - 0.12 * p[2], p[1] - 0.16 * p[2], 0.07 * p[2], 0.12 * p[2], 0.5, 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.fill();
      }
    }
  };

  // ---------- The horizon ----------
  function horizon(ctx, land, sky, alpha, time) {
    if (land === 'dorp' || alpha <= 0) return;
    const {w, hy, camX} = view(), W = winter(), night = sky.night > 0.45, u = Math.min(w, 760) / 390 * 24, shift = -camX * 12, still = calm();
    const far = W ? tint(sky, '#a9c3dc', '#d3a7b4', '#22346a') : tint(sky, '#a5c3d2', '#dba68e', '#22355c'), near = W ? tint(sky, '#8aa9ca', '#b98ba0', '#1a2a58') : tint(sky, '#86a9bd', '#c08a7a', '#1a2b4e');
    ctx.save(); ctx.globalAlpha = alpha;
    const at = (i, n) => (i + 0.5) / n * (w + 80) - 40 + shift;
    if (land === 'stad') {
      for (const [n, color, tall, k] of [[Math.ceil(w / 34), far, 1.5, 1], [Math.ceil(w / 26), near, 0.95, 1.25]]) for (let i = 0; i < n; i++) {
        const x = at(i, n) , hgt = u * (tall + (i * 7 % 5) * 0.16) , bw = u * 0.62 * k; ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(x - bw, hy + 2); ctx.lineTo(x - bw, hy - hgt); if (i % 3) ctx.lineTo(x, hy - hgt - u * 0.6); else { ctx.lineTo(x - bw * 0.4, hy - hgt); ctx.lineTo(x - bw * 0.4, hy - hgt - u * 0.4); ctx.lineTo(x + bw * 0.4, hy - hgt - u * 0.4); ctx.lineTo(x + bw * 0.4, hy - hgt); } ctx.lineTo(x + bw, hy - hgt); ctx.lineTo(x + bw, hy + 2); ctx.fill();
        if (night || W) { ctx.fillStyle = '#ffd98a'; for (const d of [-0.3, 0.12]) if ((i * 5 + d * 10 | 0) % 3) ctx.fillRect(x + d * bw * 1.2, hy - hgt * 0.75, u * 0.13, u * 0.18); }
      }
      for (const [q, s] of [[0.22, 1], [0.7, 0.8]]) { const x = q * w + shift * 0.7, b = u * 0.5 * s, t = u * 3.3 * s; ctx.fillStyle = far; ctx.fillRect(x - b, hy - t, b * 2, t); ctx.beginPath(); ctx.moveTo(x - b * 1.2, hy - t); ctx.lineTo(x, hy - t - u * 2.1 * s); ctx.lineTo(x + b * 1.2, hy - t); ctx.fill(); dot(ctx, x, hy - t * 0.82, b * 0.6, '#ffe9b0'); }
    } else if (land === 'zee') {
      const water = W ? tint(sky, '#4a8fbd', '#b57e8a', '#17305c') : tint(sky, '#2f9ac4', '#c98070', '#163156'), end = w * 0.5 + shift;
      ctx.fillStyle = water; ctx.fillRect(0, hy - u * 0.45, Math.max(0, end), u * 0.5 + 2);
      ctx.fillStyle = far; for (const [q, s] of [[0.1, 1], [0.36, 0.7]]) { ctx.beginPath(); ctx.ellipse(q * w + shift, hy - u * 0.42, u * 1.7 * s, u * 0.7 * s, 0, Math.PI, 0); ctx.fill(); }
      const x = ((still ? 0.4 : time / 90000) % 1) * end; ctx.fillStyle = '#40384a'; ctx.beginPath(); ctx.moveTo(x - u, hy - u * 0.62); ctx.lineTo(x + u * 1.1, hy - u * 0.62); ctx.lineTo(x + u * 0.8, hy - u * 0.3); ctx.lineTo(x - u * 0.8, hy - u * 0.3); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillRect(x - u * 0.6, hy - u * 0.95, u * 0.9, u * 0.33); ctx.fillStyle = '#d8404a'; ctx.fillRect(x - u * 0.3, hy - u * 1.3, u * 0.26, u * 0.36);
      ctx.fillStyle = W ? snowy(sky) : tint(sky, '#ead39a', '#e8b985', '#4a5276'); ctx.beginPath(); ctx.moveTo(end - u * 1.5, hy + 2); for (let i = 0; i <= 16; i++) ctx.lineTo(end + (w - end + 40) * i / 16, hy - u * (0.3 + Math.min(1, i / 3) * (0.75 + 0.35 * Math.sin(i * 1.3)))); ctx.lineTo(w + 40, hy + 2); ctx.fill();
    } else if (land === 'bos') {
      for (const [n, color, tall] of [[Math.ceil(w / 17), W ? tint(sky, '#9cc0cf', '#cda6ac', '#203563') : tint(sky, '#8fbf96', '#c2a878', '#24484e'), 3], [Math.ceil(w / 13), W ? tint(sky, '#6f9fb0', '#a98692', '#182a52') : tint(sky, '#5f9f70', '#9c8a50', '#1a3a40'), 1.9]]) { ctx.fillStyle = color; for (let i = 0; i < n; i++) { const x = at(i, n), t = u * (tall + (i * 7 % 6) * 0.17); for (const [a, b, q] of [[0, 0.5, 0.95], [0.3, 0.76, 0.72], [0.58, 1, 0.5]]) { ctx.beginPath(); ctx.moveTo(x - u * q * 0.75, hy + 2 - t * a); ctx.lineTo(x, hy - t * b); ctx.lineTo(x + u * q * 0.75, hy + 2 - t * a); ctx.fill(); } } }
    } else {
      // Searchlights, tents, a roller coaster and a big wheel.
      if (night || W || sky.gold > 0.5) for (const [q, late] of [[0.25, 0], [0.6, 2]]) { const a = Math.sin((still ? 0 : time / 1900) + late) * 0.45, x = q * w + shift; ctx.fillStyle = `rgba(255,236,190,${night ? .2 : .14})`; ctx.beginPath(); ctx.moveTo(x, hy); ctx.lineTo(x + Math.sin(a - 0.07) * hy, hy - Math.cos(a) * hy); ctx.lineTo(x + Math.sin(a + 0.07) * hy, hy - Math.cos(a) * hy); ctx.fill(); }
      const track = q => hy - u * (1.6 + Math.sin(q * 0.9) * 1.1 + Math.sin(q * 2.1) * 0.35), x0 = w * 0.42 + shift, dx = u * 0.4;
      ctx.strokeStyle = far; ctx.lineWidth = Math.max(1, u * 0.07); ctx.beginPath(); for (let i = 0; i < 26; i += 2) { ctx.moveTo(x0 + i * dx, hy); ctx.lineTo(x0 + i * dx, track(i * 0.4)); } ctx.stroke();
      ctx.strokeStyle = '#e0607a'; ctx.lineWidth = Math.max(1.5, u * 0.13); ctx.beginPath(); for (let i = 0; i <= 50; i++) ctx.lineTo(x0 + i * dx / 2, track(i * 0.2)); ctx.stroke();
      const run = still ? 6 : (time / 260) % 50; for (let c = 0; c < 4; c++) { const i = run - c * 1.1; if (i > 0) dot(ctx, x0 + i * dx / 2, track(i * 0.2) - u * 0.15, u * 0.2, ['#ffd05a', '#fff', '#58d0a0', '#6cc4f0'][c]); }
      const wx = w * 0.17 + shift, wy = hy - u * 2.4, r = u * 2; ctx.strokeStyle = near; ctx.lineWidth = Math.max(1, u * 0.09); ctx.beginPath(); ctx.arc(wx, wy, r, 0, 7); const turn = still ? 0 : time / 5200; for (let i = 0; i < 6; i++) { const a = turn + i * Math.PI / 6; ctx.moveTo(wx - Math.cos(a) * r, wy - Math.sin(a) * r); ctx.lineTo(wx + Math.cos(a) * r, wy + Math.sin(a) * r); } ctx.moveTo(wx - r * 0.6, hy); ctx.lineTo(wx, wy); ctx.lineTo(wx + r * 0.6, hy); ctx.stroke();
      for (let i = 0; i < 12; i++) { const a = turn + i * Math.PI / 6; dot(ctx, wx + Math.cos(a) * r, wy + Math.sin(a) * r, u * 0.15, bulbs[i % 4]); }
      const n = Math.ceil(w / 52); for (let i = 0; i < n; i++) { const x = at(i, n), t = u * (0.9 + (i % 3) * 0.3); ctx.fillStyle = ['#e0607a', '#5f9fd0', '#f0b860', '#9a86d0'][i % 4]; ctx.globalAlpha = alpha * (night ? 0.7 : 0.85); ctx.beginPath(); ctx.moveTo(x - u * 1.1, hy + 2); ctx.lineTo(x - u * 0.9, hy - t * 0.5); ctx.lineTo(x, hy - t * 1.4); ctx.lineTo(x + u * 0.9, hy - t * 0.5); ctx.lineTo(x + u * 1.1, hy + 2); ctx.fill(); }
    }
    ctx.restore();
  }
  return {ground, path, sea, edge, place, horizon, draw: (ctx, s, sky, night) => { ctx.save(); kinds[s.kind](ctx, s, sky, night); ctx.restore(); }, has: kind => kind in kinds};
}
