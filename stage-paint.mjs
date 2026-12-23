// What the stage of a profile is made of, painted with WebGL (profile-stage.mjs decides what happens on it):
// the light of the lamps, the pedestal with its turning table, and the curtain. All of them share the canvas and the
// light of the cups (trophy3d.mjs). Places are in pixels from the top left of the stage.
import {camera, eye, paint, turned, zoomFor} from './trophy3d.mjs';

const TAU = Math.PI * 2;
const quad = new Float32Array([0, 0, 1, 0, 0, 1, 1, 0, 1, 1, 0, 1]);
const flat = `attribute vec2 corner; uniform vec4 box; uniform vec2 size; varying vec2 p;
void main() { p = box.xy + corner * box.zw; gl_Position = vec4(p.x / size.x * 2. - 1., 1. - p.y / size.y * 2., 0., 1.); }`;

// ---------- The lamps ----------
const lampCode = `precision highp float;
varying vec2 p; uniform vec2 size; uniform vec4 lamps[3]; uniform vec3 power, warm, room; uniform vec3 spot; uniform float time;
float hash(vec2 v) { return fract(sin(dot(v, vec2(127.1, 311.7))) * 43758.5453); }
float cloud(vec2 v) { vec2 i = floor(v), f = fract(v); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1.)), f.x), f.y); }
// The light of a lamp: a cone that gets wider and weaker, with a little smoke in it.
float cone(vec4 lamp) {
  vec2 way = normalize(lamp.zw - lamp.xy), from = p - lamp.xy;
  float along = dot(from, way), off = abs(dot(from, vec2(-way.y, way.x))), wide = size.y * (.018 + .19 * along / size.y);
  float soft = clamp(1. - off / wide, 0., 1.);
  return step(0., along) * soft * soft * (3. - 2. * soft) * exp(-along / size.y * .95);
}
void main() {
  vec3 beams = vec3(cone(lamps[0]), cone(lamps[1]), cone(lamps[2])) * power;
  float light = beams.x + beams.y + beams.z, haze = .62 + .55 * cloud(p * .016 + vec2(time * .12, -time * .07)) * cloud(p * .035 - vec2(time * .09, 0.));
  float a = light * haze * .52;
  // Dust that drifts through the light.
  for (int i = 0; i < 2; i++) {
    float cell = i == 0 ? 34. : 21.;
    vec2 q = p / cell + vec2(sin(time * .21 + float(i)) * .7, -time * (.09 + float(i) * .06)), id = floor(q), at = fract(q) - .5 - (vec2(hash(id), hash(id + 7.)) - .5) * .7;
    a += light * smoothstep(.09, 0., length(at)) * max(0., .35 + .65 * sin(time * 2. + hash(id) * 40.)) * step(.45, hash(id + 3.)) * .9;
  }
  // Where the light falls on the floor.
  vec2 q = (p - spot.xy) / vec2(spot.z, spot.z * .2);
  float pool = exp(-dot(q, q) * 1.6) * (power.x + power.y + power.z) * .34, back = exp(-length((p - spot.xy + vec2(0., spot.z * 1.05)) / spot.z) * 1.9) * (power.x + power.y) * .5;
  // At the bottom the stage goes over into the rest of the page.
  float end = smoothstep(size.y, size.y - 46., p.y);
  a = clamp(a + pool, 0., 1.) * end;
  gl_FragColor = vec4(warm * a + room * back * .5 * end, a);
}`;

// ---------- The pedestal ----------
// One unit is as wide as the table is from the middle to the edge. The table lies at height 0.
const STONE = 0, GOLD = 1, TABLE = 2, BULBS = 3, PLATE = 4;
function pedestal() {
  const data = [], index = [];
  let count = 0;
  const norm = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); };
  const point = (p, n, mat, u, v) => { data.push(...p, ...norm(n), mat, u, v); return count++; };
  // On the lathe: [radius, height].
  function lathe(points, mat, segments = 72) {
    const first = count, w = segments + 1;
    points.forEach(([r, y], i) => {
      const [r0, y0] = points[Math.max(0, i - 1)], [r1, y1] = points[Math.min(points.length - 1, i + 1)];
      for (let s = 0; s <= segments; s++) { const turn = s / segments * TAU, sn = Math.sin(turn), cs = Math.cos(turn); point([r * sn, y, r * cs], [(y1 - y0) * sn, r0 - r1, (y1 - y0) * cs], mat, turn, y); }
    });
    for (let j = 0; j < points.length - 1; j++) for (let s = 0; s < segments; s++) { const a = first + j * w + s; index.push(a, a + 1, a + w, a + 1, a + w + 1, a + w); }
  }
  // A block with a slanted top edge: half its width, from low to high, half its depth.
  function block(wide, low, high, deep, mat, slope = 0) {
    for (const [n, a, b, c, d] of [
      [[0, 0, 1], [-wide, low, deep], [wide, low, deep], [wide, high, deep], [-wide, high, deep]], [[0, 1, .001], [-wide, high, deep], [wide, high, deep], [wide - slope, high, -deep], [-wide + slope, high, -deep]],
      [[1, 0, 0], [wide, low, deep], [wide, low, -deep], [wide, high, -deep], [wide, high, deep]], [[-1, 0, 0], [-wide, low, -deep], [-wide, low, deep], [-wide, high, deep], [-wide, high, -deep]]
    ]) { const at = [a, b, c, d].map((p, i) => point(p, n, mat, i === 1 || i === 2 ? 1 : 0, i > 1 ? 1 : 0)); index.push(at[0], at[1], at[2], at[0], at[2], at[3]); }
  }
  lathe([[.985, 0], [0, 0]], TABLE);
  lathe([[1, -.028], [1.004, -.012], [.985, 0]], GOLD);
  lathe([[1, -.028], [1, -.028], [1, -.152], [1, -.152]], BULBS);
  lathe([[.9, -.196], [.99, -.186], [1.006, -.17], [1, -.152]], GOLD);
  lathe([[.83, -.235], [.86, -.235], [.88, -.2], [.9, -.196]], STONE);
  // The foot is a block, so there is a flat side for the name.
  block(.9, -.31, -.235, .52, STONE); block(.93, -.335, -.31, .55, GOLD); block(.84, -.86, -.335, .46, STONE); block(.93, -.885, -.86, .55, GOLD); block(.98, -.985, -.885, .6, STONE);
  // The plate for the name.
  const z = .475, w = .72, low = -.78, up = -.415;
  const at = [[-w, low], [w, low], [w, up], [-w, up]].map(([x, y], i) => point([x, y, z], [0, 0, 1], PLATE, i === 1 || i === 2 ? 1 : 0, i > 1 ? 1 : 0));
  index.push(at[0], at[1], at[2], at[0], at[2], at[3]);
  return [new Float32Array(data), new Uint16Array(index)];
}
const pedestalPlace = `attribute vec3 place, normal, kind; uniform mat4 project; uniform mat3 turn; uniform vec3 shift; varying vec3 vPlace, vNormal, vObject, vKind;
void main() { vObject = place; vKind = kind; vNormal = turn * normal; vPlace = turn * place; gl_Position = project * vec4(vPlace, 1.); gl_Position.xy = gl_Position.xy * shift.z + shift.xy * gl_Position.w; }`;
const pedestalCode = `precision highp float;
varying vec3 vPlace, vNormal, vObject, vKind; uniform vec3 eye, room, trim; uniform float spin, time, lit, party;
float hash(vec2 v) { return fract(sin(dot(v, vec2(127.1, 311.7))) * 43758.5453); }
float cloud(vec2 v) { vec2 i = floor(v), f = fract(v); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1.)), f.x), f.y); }
vec3 gold(float s) { vec3 c = mix(vec3(.42, .22, .03), vec3(.86, .56, .14), smoothstep(.05, .4, s)); c = mix(c, vec3(1., .82, .36), smoothstep(.38, .72, s)); return mix(c, vec3(1., .97, .84), smoothstep(.8, 1.15, s)); }
float egg(vec2 v, vec2 at, vec2 r) { return length((v - at) / r) - 1.; }
void main() {
  vec3 n = normalize(vNormal), look = normalize(eye - vPlace), r = reflect(-look, n);
  float kind = vKind.x, soft = .5 + .5 * dot(n, normalize(vec3(-.35, .75, .55))), rim = pow(1. - max(dot(n, look), 0.), 3.), wide = length(vObject.xz);
  float s = .34 + .5 * soft + .28 * sin(atan(r.x, r.z) * 2. + 1.2) * (1. - r.y * r.y) + .5 * exp(-pow((r.y - .3) * 3.2, 2.));
  vec3 color;
  if (kind < .5) {
    // Marble.
    float vein = cloud(vObject.xy * vec2(3., 5.) + 3.) * 1.6 + vObject.x * 1.7 + vObject.y * 2.6;
    vein = smoothstep(.07, 0., abs(fract(vein) - .5) * cloud(vObject.xy * 7. + 9.));
    color = mix(mix(vec3(.6, .53, .55), room * .72, .34), vec3(1.03, .99, .93), smoothstep(.26, .8, soft)) - vein * vec3(.055, .07, .075);
    // The table throws a shadow on what is under it, and the light comes from above.
    color *= 1. - .34 * smoothstep(-.44, -.24, vObject.y) * step(.4, vObject.z);
    color *= 1. - .12 * smoothstep(-.45, -.98, vObject.y);
  } else if (kind < 1.5) color = gold(s);
  else if (kind < 2.5) {
    // The table: a ring of paw prints that turns.
    float turn = atan(vObject.x, vObject.z) + spin, step1 = TAU / 14., cell = (fract(turn / step1) - .5) * step1 * .84, line = (wide - .84) ;
    vec2 v = vec2(line, cell) / .098;
    float paw = min(egg(v, vec2(-.3, 0.), vec2(.42, .5)), min(min(egg(v, vec2(.12, -.62), vec2(.24, .18)), egg(v, vec2(.12, .62), vec2(.24, .18))), min(egg(v, vec2(.46, -.23), vec2(.26, .19)), egg(v, vec2(.46, .23), vec2(.26, .19)))));
    vec3 wood = mix(trim * .62, trim * 1.12, .5 + .5 * soft);
    color = mix(wood, vec3(1., .93, .78), smoothstep(.12, -.12, paw));
    color = mix(color, gold(.62), smoothstep(.012, .004, abs(wide - .715)) + smoothstep(.012, .004, abs(wide - .955)));
    color = mix(color, trim * .72, smoothstep(.715, .7, wide)) * mix(.55, 1., smoothstep(.5, .8, wide));
    color += vec3(1., .94, .8) * .16 * exp(-pow((vObject.x * .8 + vObject.z * .5) * 2.4, 2.));
  } else if (kind < 3.5) {
    // A row of little lamps that runs round.
    float turn = vKind.y + spin, many = 26., id = floor(turn / TAU * many), x = (fract(turn / TAU * many) - .5) * TAU / many, d = length(vec2(x, vObject.y + .09)) / .05;
    float on = mix(.55 + .45 * sin(time * 2.4 + id * 2.1), step(.5, fract(id * .3334 - time * 2.2)), party);
    color = mix(trim * .5, trim * .95, soft) + room * rim * .4;
    color += vec3(1., .72, .3) * exp(-d * d * .55) * on * .55;
    color = mix(color, mix(vec3(.95, .62, .24), vec3(1., .95, .76), on) * (1.12 - d * .22), smoothstep(1., .86, d));
  } else {
    // The plate: gold with a slanted edge.
    vec2 e = min(vKind.yz, 1. - vKind.yz) * vec2(1.44, .365);
    float edge = min(e.x, e.y);
    color = gold(edge < .022 ? (e.y < e.x ? mix(.3, 1.05, vKind.z) : mix(.95, .4, vKind.y)) : .64 + .2 * sin((vKind.y * 1.5 + vKind.z * .4) * 3. + spin * .8) + .1 * vKind.z);
  }
  color = mix(color * room * .22, color, lit);
  gl_FragColor = vec4(color, 1.);
}`.replaceAll('TAU', '6.2831853');

// ---------- The curtain ----------
const curtainCode = `precision highp float;
varying vec2 p; uniform vec2 size; uniform vec3 cloth, room; uniform float open, time, lit, side, beam; uniform vec3 a, b;
float ease(float x) { x = clamp(x, 0., 1.); return x * x * (3. - 2. * x); }
void main() {
  float x = side > 0. ? size.x - p.x : p.x, y = p.y / size.y, tie = .62;
  // Pulled aside at the rope first; what hangs above and below it follows.
  float k = ease(open * 1.42 - .42 * abs(y - tie) / tie), up = clamp(1. - y / tie, 0., 1.);
  float away = size.x * (.052 + .2 * pow(up, 1.7) + .05 * smoothstep(tie, 1., y)), wide = mix(size.x * .5 + 5., away, k);
  wide += sin(y * 7. + time * 1.6 + side) * 2.2 * (1. - k) * (.3 + y) + sin(open * 3.1416) * 7. * sin(y * 9. - time * 5.);
  float low = size.y * .945;
  if (x > wide + 13. || p.y > low + 6.) discard;
  float shade = smoothstep(wide + 13., wide, x) * .34 * smoothstep(low + 6., low - 8., p.y);
  if (x > wide) { gl_FragColor = vec4(0., 0., 0., shade); return; }
  float u = x / wide, phase = (u * 7. + .1 * sin(y * 4. + side * 2.) + .05 * sin(time * 1.1 + y * 5.) * (1. - .6 * k)) * 6.2831853, hang = low - 5. + 3. * cos(phase);
  if (p.y > hang) { gl_FragColor = vec4(0., 0., 0., shade * .6); return; }
  // Velvet: dark in the folds, and it shines where it turns away from you.
  float fold = .5 + .5 * cos(phase), turnaway = pow(abs(sin(phase)), 5.);
  vec3 color = mix(cloth * .2, cloth * 1.04, pow(fold, 1.35)) + (cloth * .5 + .06) * turnaway * .5 * fold + cloth * .5 * pow(fold, 9.) * (.35 + .65 * (1. - y));
  color = mix(color, color * room * 1.2, .16) * (1. - .42 * smoothstep(.3, 1., y));
  // A gold edge, and a rope that holds it.
  float line = (wide - x) / 6.5, fringe = (hang - p.y) / 11.;
  vec3 gold = mix(vec3(.55, .3, .05), vec3(1., .84, .4), .5 + .5 * cos(phase)) * (.82 + .3 * sin(p.y * 1.5) * step(line, 1.));
  if (line < 1. || fringe < 1.) color = fringe < 1. ? mix(vec3(.5, .27, .05), vec3(1., .82, .38), fold * .7 + .3 * step(.5, fract(p.x * .33))) : gold;
  float rope = smoothstep(.55, .9, k) * smoothstep(6.5, 5., abs(p.y - size.y * tie - (u - .5) * 7.));
  float twist = .5 + .5 * sin(p.x * .95 + p.y * .8);
  color = mix(color, mix(vec3(.62, .36, .07), vec3(1., .88, .48), twist), rope);
  // Two lamps that look for somebody, on the closed curtain.
  float found = smoothstep(a.z, a.z * .9, length(p - a.xy)) + smoothstep(b.z, b.z * .9, length(p - b.xy));
  color = mix(color * .3, color, lit) + (color * .85 + cloth * .1 + vec3(.03, .025, .015)) * min(found, 1.5) * beam;
  gl_FragColor = vec4(color, 1.);
}`;

const pad = list => new Float32Array(list.flat());
export function backPainters(gl) {
  const lamps = paint(gl, flat, lampCode, quad, null, [['corner', 2]]), three = gl.getUniformLocation(lamps.program, 'lamps[0]'), [data, index] = pedestal(), stand = paint(gl, pedestalPlace, pedestalCode, data, index, [['place', 3], ['normal', 3], ['kind', 3]]);
  return {
    // lamps: three times [from x, from y, to x, to y], power: three times 0 to 1. spot: [x, y, how wide] on the floor.
    light({w, h, beams, power, spot, warm, room, time}) {
      const at = lamps.use();
      gl.disable(gl.DEPTH_TEST);
      gl.uniform2f(at.size, w, h);
      gl.uniform4f(at.box, 0, 0, w, h);
      gl.uniform4fv(three, pad(beams));
      gl.uniform3fv(at.power, power); gl.uniform3fv(at.spot, spot); gl.uniform3fv(at.warm, warm); gl.uniform3fv(at.room, room);
      gl.uniform1f(at.time, time);
      lamps.go();
    },
    // unit: how many pixels the table is wide from the middle; x, y: where the middle of the table is.
    stand({w, h, x, y, unit, tip, spin, time, trim, room, lit, party}) {
      const at = stand.use(), zoom = zoomFor(unit, h);
      gl.enable(gl.DEPTH_TEST);
      gl.uniformMatrix4fv(at.project, false, camera(w, h));
      gl.uniformMatrix3fv(at.turn, false, turned(0, tip));
      gl.uniform3f(at.shift, (x / w) * 2 - 1, 1 - y / h * 2 + zoom * .06 * (1 / Math.tan(.158)) / 7.4, zoom);
      gl.uniform3fv(at.eye, eye); gl.uniform3fv(at.room, room); gl.uniform3fv(at.trim, trim);
      for (const [name, value] of [['spin', spin], ['time', time], ['lit', lit], ['party', party]]) gl.uniform1f(at[name], value);
      stand.go();
      gl.clear(gl.DEPTH_BUFFER_BIT);
    }
  };
}
export function frontPainters(gl) {
  const cloth = paint(gl, flat, curtainCode, quad, null, [['corner', 2]]);
  return {
    // open: 0 is closed, 1 is drawn aside.
    curtain({w, h, open, time, color, room, lit, a, b, beam}) {
      const at = cloth.use(), part = w * (open > .98 ? .32 : .56);
      gl.disable(gl.DEPTH_TEST);
      gl.uniform2f(at.size, w, h);
      gl.uniform3fv(at.cloth, color); gl.uniform3fv(at.room, room);
      gl.uniform1f(at.open, open); gl.uniform1f(at.time, time); gl.uniform1f(at.lit, lit); gl.uniform1f(at.beam, beam); gl.uniform3fv(at.a, a); gl.uniform3fv(at.b, b);
      for (const side of [-1, 1]) { gl.uniform1f(at.side, side); gl.uniform4f(at.box, side < 0 ? 0 : w - part, 0, part, h); cloth.go(); }
    }
  };
}
