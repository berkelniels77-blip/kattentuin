// Makes travel-map.mjs: the part of Europe with the travel cats (travel.mjs), drawn from the free Natural Earth borders.
// The middle (Belgium, the Netherlands, Luxembourg) is pulled up, otherwise Luxembourg is a dot.
// Only needed when a country is added. Run it in an empty folder, so the packages stay out of the game:
//   npm i world-atlas@2 topojson-client && node <game>/tools/make-travel-map.mjs <game>/travel-map.mjs
import {readFileSync, writeFileSync} from 'node:fs';
import {createRequire} from 'node:module';
const {feature} = createRequire(process.cwd() + '/')('topojson-client');
const world = JSON.parse(readFileSync('node_modules/world-atlas/countries-10m.json', 'utf8'));
const mine = {'528': 'nl', '276': 'de', '056': 'be', '442': 'lu', '040': 'at', '250': 'fr', '826': 'gb'};
// The countries around them, for the shape of the coast: Ireland, Denmark, Norway, Sweden, Poland, Czechia, Slovakia, Hungary,
// Slovenia, Croatia, Bosnia, Italy, Switzerland, Liechtenstein, Spain, Andorra.
const around = ['372', '208', '578', '752', '616', '203', '703', '348', '705', '191', '070', '380', '756', '438', '724', '020'];
const W = 390, H = 394;
// How far out, how much bigger the middle gets, up to how far from the middle, and where the middle is (in degrees and in the picture).
const zoom = .98, pull = 1, reach = 300, middle = [5.2, 50.6], at = [186, 200];

const rad = Math.PI / 180, cone = Math.sin(50 * rad);
const conic = ([lon, lat]) => {
  const r = 1 / Math.tan(50 * rad) + (50 - lat) * rad, a = (lon - 8) * rad * cone;
  return [r * Math.sin(a), 1 / Math.tan(50 * rad) - r * Math.cos(a)].map((v, i) => v * 1000 * (i ? -1 : 1));
};
const [mx, my] = conic(middle);
function place(point) {
  const [px, py] = conic(point), x = (px - mx) * zoom, y = (py - my) * zoom, r = Math.hypot(x, y) || 1;
  const near = r < reach ? (pull + 1) * r / (pull * r / reach + 1) : r * 1;
  return [at[0] + x / r * near, at[1] + y / r * near];
}
// Fewer points: every bend that makes less difference than `area` square pixels goes (Visvalingam), per shared border.
function simpler(line, area) {
  const points = line.map(p => ({p}));
  const size = (a, b, c) => Math.abs((b.p[0] - a.p[0]) * (c.p[1] - a.p[1]) - (c.p[0] - a.p[0]) * (b.p[1] - a.p[1])) / 2;
  const least = line[0][0] === line.at(-1)[0] && line[0][1] === line.at(-1)[1] ? 4 : 2;
  while (points.length > least) {
    let low = Infinity, index = 0;
    for (let i = 1; i < points.length - 1; i++) { const s = size(points[i - 1], points[i], points[i + 1]); if (s < low) { low = s; index = i; } }
    if (low >= area) break;
    points.splice(index, 1);
  }
  return points.map(({p}) => p);
}
const {scale, translate} = world.transform, needed = new Set(), shapes = world.objects.countries.geometries.filter(shape => mine[shape.id] || around.includes(shape.id));
// Only the parts in Europe: no islands and lands far away.
const start = i => { const [x, y] = world.arcs[i < 0 ? ~i : i][0]; return [x * scale[0] + translate[0], y * scale[1] + translate[1]]; };
for (const shape of shapes) {
  const all = shape.type === 'Polygon' ? [shape.arcs] : shape.arcs;
  shape.type = 'MultiPolygon';
  shape.arcs = all.filter(poly => { const [lon, lat] = start(poly[0][0]); return lon > -12 && lon < 27 && lat > 36 && lat < 63; }).map(poly => poly.slice(0, 1));
  shape.arcs.flat(2).forEach(i => needed.add(i < 0 ? ~i : i));
}
world.arcs = world.arcs.map((arc, k) => {
  if (!needed.has(k)) return [[0, 0], [0, 0]];
  let x = 0, y = 0;
  return simpler(arc.map(([dx, dy]) => place([(x += dx) * scale[0] + translate[0], (y += dy) * scale[1] + translate[1]])), 2.2);
});
delete world.transform;
const edge = 14, box = [[0, -edge, 1], [0, W + edge, -1], [1, -edge, 1], [1, H + edge, -1]];
// Cut off what is far outside the picture.
function cut(ring) {
  for (const [axis, value, side] of box) {
    const next = [];
    ring.forEach((point, i) => {
      const before = ring.at(i - 1), inside = p => (p[axis] - value) * side >= 0;
      if (inside(point) !== inside(before)) { const t = (value - before[axis]) / (point[axis] - before[axis]); next.push(before.map((v, k) => v + (point[k] - v) * t)); }
      if (inside(point)) next.push(point);
    });
    ring = next;
    if (!ring.length) return ring;
  }
  return ring;
}
const areaOf = ring => Math.abs(ring.reduce((sum, p, i) => { const q = ring[(i + 1) % ring.length]; return sum + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
const draw = ring => {
  let d = '', px = 0, py = 0;
  ring.forEach(([x, y], i) => { const X = Math.round(x * 2), Y = Math.round(y * 2); if (i && X === px && Y === py) return; d += i ? 'l' + (X - px) + ' ' + (Y - py) : 'M' + X + ' ' + Y; px = X; py = Y; });
  return d.replace(/ -/g, '-') + 'z';
};
const paths = {rest: ''};
for (const shape of shapes) {
  const key = mine[shape.id] || 'rest', least = key === 'rest' ? 30 : 14;
  for (const [ring] of feature(world, shape).geometry.coordinates) {
    const part = cut(ring.slice(0, -1));
    if (part.length > 2 && areaOf(part) >= least) paths[key] = (paths[key] || '') + draw(part);
  }
}
writeFileSync(process.argv[2] || 'travel-map.mjs', '// Made by tools/make-travel-map.mjs from Natural Earth (public domain). Drawn at twice the size, so without decimals.\nexport const size = [' + W + ', ' + H + '];\nexport const land = {\n' + Object.entries(paths).map(([key, d]) => '  ' + key + ": '" + d + "'").join(',\n') + '\n};\n');
console.log(Object.keys(paths).join(' '), Object.values(paths).join('').length);
