// Kattenhoeve 3D: the WebGL renderer. Soft sunlight with real shadows, light from the sky, crops and trees that sway,
// windows that glow at night and a sea with waves, foam and sun glints.
// The shaders are GLSL ES 1.00, so they run on WebGL 1 and 2 (every iPhone since iOS 8).
import {STRIDE, M4} from './mesh.mjs';

const MAIN_VS = `
attribute vec3 aPos;
attribute vec3 aNor;
attribute vec3 aCol;
attribute vec2 aExt;
uniform mat4 uModel;
uniform mat4 uViewProj;
uniform mat4 uLight;
uniform float uTime;
varying vec3 vCol;
varying vec3 vNor;
varying vec3 vWorld;
varying vec4 vLight;
varying float vGlow;
void main() {
  vec4 w = uModel * vec4(aPos, 1.0);
  if (aExt.x > 0.0) {
    float ph = uTime * 1.7 + w.x * 0.45 + w.y * 0.3;
    float gust = 0.65 + 0.35 * sin(uTime * 0.37 + w.x * 0.05);
    w.x += (sin(ph) * 0.07 + sin(ph * 2.7) * 0.02) * aExt.x * gust;
    w.y += cos(ph * 0.8) * 0.045 * aExt.x * gust;
  }
  vWorld = w.xyz;
  vNor = (uModel * vec4(aNor, 0.0)).xyz;
  vCol = aCol;
  vGlow = aExt.y;
  vLight = uLight * w;
  gl_Position = uViewProj * w;
}`;

const MAIN_FS = `
precision highp float;
uniform sampler2D uShadow;
uniform float uTexel;
uniform vec3 uSun;
uniform vec3 uSunCol;
uniform vec3 uSky;
uniform vec3 uGround;
uniform vec3 uFog;
uniform vec3 uEye;
uniform vec3 uGlass;
uniform float uNight;
uniform float uTime;
uniform vec4 uMark;
uniform vec4 uFogArea;
uniform vec2 uSnow;
varying vec3 vCol;
varying vec3 vNor;
varying vec3 vWorld;
varying vec4 vLight;
varying float vGlow;
float unpack(vec4 c) { return dot(c, vec4(1.0, 1.0 / 255.0, 1.0 / 65025.0, 1.0 / 16581375.0)); }
float shadowAt(float bias) {
  vec3 p = vLight.xyz / vLight.w * 0.5 + 0.5;
  if (p.x <= 0.0 || p.x >= 1.0 || p.y <= 0.0 || p.y >= 1.0 || p.z >= 1.0) return 1.0;
  float z = p.z - bias, s = 0.0;
  for (int i = -1; i <= 1; i++) {
    for (int j = -1; j <= 1; j++) {
      s += z > unpack(texture2D(uShadow, p.xy + vec2(float(i), float(j)) * uTexel)) ? 0.0 : 1.0;
    }
  }
  return s / 9.0;
}
void main() {
  vec3 n = normalize(vNor);
  vec3 v = normalize(uEye - vWorld);
  float ndl = dot(n, uSun);
  float wrap = clamp((ndl + 0.3) / 1.3, 0.0, 1.0);
  float shade = ndl > -0.1 ? shadowAt(0.0006 + 0.0022 * (1.0 - clamp(ndl, 0.0, 1.0))) : 0.0;
  vec2 cp = vWorld.xy * 0.055 + vec2(uTime * 0.016, uTime * 0.006);
  float cloud = smoothstep(0.25, 0.85, sin(cp.x * 1.3 + sin(cp.y * 1.9) * 1.4) * sin(cp.y * 1.1 + cp.x * 0.4 + 0.7));
  float sun = wrap * shade * (1.0 - cloud * 0.3);
  vec3 sky = mix(uGround, uSky, n.z * 0.5 + 0.5);
  vec3 base = vCol;
  if (vGlow > 2.5) {
    float g = sin(vWorld.x * 2.3 + sin(vWorld.y * 1.7)) * sin(vWorld.y * 2.9 + sin(vWorld.x * 1.3));
    float g2 = sin(vWorld.x * 0.55 + 1.3) * sin(vWorld.y * 0.47 - 0.4);
    base *= 0.97 + g * 0.035 + g2 * 0.06;
  }
  // Snow lies on what faces the sky: uSnow.x is how much on green (grass, leaves), uSnow.y on everything else.
  if (uSnow.x + uSnow.y > 0.0 && (vGlow < 0.5 || vGlow > 2.5)) {
    float green = clamp((vCol.g - max(vCol.r, vCol.b)) * 9.0, 0.0, 1.0);
    // Paths, yards and floors are swept clean, so you always see where everything is.
    float cover = smoothstep(0.18, 0.62, n.z) * max(uSnow.x * green, uSnow.y * smoothstep(0.12, 0.3, vWorld.z));
    // On a tree it lies in soft bands, so the green still shows between them.
    float slope = 1.0 - smoothstep(0.7, 0.96, n.z);
    cover *= 1.0 - green * slope * (0.3 + 0.3 * sin(vWorld.z * 7.0 + sin(vWorld.x * 2.6 + vWorld.y * 2.1) * 1.6));
    float drift = sin(vWorld.x * 0.5 + 1.3) * sin(vWorld.y * 0.43 - 0.4);
    base = mix(base, vec3(0.87, 0.92, 0.98) * (0.98 + drift * 0.03), cover);
  }
  vec3 col = base * (sky + uSunCol * sun);
  float rim = pow(1.0 - max(dot(n, v), 0.0), 3.0);
  col += base * rim * 0.14 * (1.0 - uNight * 0.7);
  if (vGlow > 1.5 && vGlow < 2.5) col = vCol;
  else if (vGlow > 0.5 && vGlow < 1.5) col = mix(uGlass * (sky + uSunCol * sun), vCol * 1.1, uNight);
  col = mix(col, uMark.rgb, uMark.a);
  float d = length(vWorld.xy - uFogArea.xy);
  col = mix(col, uFog, smoothstep(uFogArea.z, uFogArea.w, d) * 0.9);
  gl_FragColor = vec4(col, 1.0);
}`;

const SHADOW_VS = `
attribute vec3 aPos;
uniform mat4 uModel;
uniform mat4 uLight;
void main() { gl_Position = uLight * (uModel * vec4(aPos, 1.0)); }`;

const SHADOW_FS = `
precision highp float;
vec4 pack(float d) {
  vec4 e = fract(d * vec4(1.0, 255.0, 65025.0, 16581375.0));
  return e - e.yzww * vec4(1.0 / 255.0, 1.0 / 255.0, 1.0 / 255.0, 0.0);
}
void main() { gl_FragColor = pack(min(gl_FragCoord.z, 0.99999)); }`;

const WATER_VS = `
attribute vec3 aPos;
attribute vec2 aExt;
uniform mat4 uViewProj;
uniform float uTime;
varying vec3 vWorld;
varying float vShore;
void main() {
  vec3 p = aPos;
  p.z += (sin(uTime * 1.1 + p.x * 0.35 + p.y * 0.2) + sin(uTime * 0.8 - p.y * 0.3)) * 0.025;
  vWorld = p;
  vShore = aExt.x;
  gl_Position = uViewProj * vec4(p, 1.0);
}`;

const WATER_FS = `
precision highp float;
uniform vec3 uDeep;
uniform vec3 uShallow;
uniform vec3 uFoam;
uniform vec3 uFog;
uniform vec3 uSun;
uniform vec3 uSunCol;
uniform vec3 uEye;
uniform vec3 uSkyTint;
uniform float uTime;
uniform vec4 uFogArea;
varying vec3 vWorld;
varying float vShore;
void main() {
  vec2 p = vWorld.xy;
  float t = uTime;
  vec3 n = normalize(vec3(
    0.07 * cos(p.x * 0.9 + t * 1.1) + 0.05 * cos((p.x + p.y) * 1.6 - t * 1.5) + 0.03 * cos(p.y * 3.3 + t * 2.4),
    0.07 * cos(p.y * 0.8 - t * 0.9) + 0.05 * cos((p.x - p.y) * 1.4 + t * 1.2) + 0.03 * cos(p.x * 3.1 - t * 2.2),
    1.0));
  float s = vShore;
  vec3 col = mix(uShallow, uDeep, smoothstep(0.3, 7.5, s));
  vec3 v = normalize(uEye - vWorld);
  float fres = pow(1.0 - max(dot(n, v), 0.0), 3.0);
  col = mix(col, uSkyTint, fres * 0.4);
  vec3 h = normalize(uSun + v);
  col += uSunCol * pow(max(dot(n, h), 0.0), 220.0) * 1.6;
  float band = sin(s * 3.2 - t * 1.4 + sin(p.x * 0.6 + p.y * 0.4) * 0.9);
  float foam = smoothstep(0.84, 0.98, band) * (1.0 - smoothstep(0.4, 2.8, s));
  foam = max(foam, 1.0 - smoothstep(0.08, 0.5, s + 0.12 * sin(p.x * 2.0 + t * 1.8) * sin(p.y * 1.7 - t)));
  col = mix(col, uFoam, clamp(foam, 0.0, 1.0) * 0.9);
  float d = length(vWorld.xy - uFogArea.xy);
  col = mix(col, uFog, smoothstep(uFogArea.z, uFogArea.w, d));
  gl_FragColor = vec4(col, 1.0);
}`;

const BLOB_VS = `
attribute vec2 aCorner;
uniform mat4 uViewProj;
uniform vec4 uBlob;
uniform float uZ;
uniform float uAngle;
varying vec2 vUv;
void main() {
  vUv = aCorner;
  vec2 c = vec2(aCorner.x * uBlob.z, aCorner.y * uBlob.w);
  float cs = cos(uAngle), sn = sin(uAngle);
  gl_Position = uViewProj * vec4(uBlob.x + c.x * cs - c.y * sn, uBlob.y + c.x * sn + c.y * cs, uZ, 1.0);
}`;

const BLOB_FS = `
precision mediump float;
uniform float uAlpha;
uniform vec3 uColor;
varying vec2 vUv;
void main() {
  float d = length(vUv);
  gl_FragColor = vec4(uColor, (1.0 - smoothstep(0.3, 1.0, d)) * uAlpha);
}`;

const CARD_VS = `
attribute vec2 aCorner;
uniform mat4 uViewProj;
uniform vec3 uAt;
uniform vec2 uSize;
uniform vec3 uRight;
uniform vec3 uUp;
uniform float uFlip;
varying vec2 vUv;
void main() {
  vec2 c = vec2(aCorner.x * 0.5, aCorner.y * 0.5 + 0.5);
  vUv = vec2(c.x * uFlip + 0.5, 1.0 - c.y);
  vec4 p = uViewProj * vec4(uAt + uRight * (c.x * uSize.x) + uUp * (c.y * uSize.y), 1.0);
  // The whole picture gets the depth of a point just above its feet, so a cat is hidden only by things
  // in front of it, never by the ground or a fence behind it.
  vec4 a = uViewProj * vec4(uAt + vec3(0.0, 0.0, uSize.y * 0.2), 1.0);
  p.z = (a.z / a.w - 0.0005) * p.w;
  gl_Position = p;
}`;

const CARD_FS = `
precision mediump float;
uniform sampler2D uTex;
uniform vec3 uTint;
varying vec2 vUv;
void main() {
  vec4 c = texture2D(uTex, vUv);
  if (c.a < 0.04) discard;
  gl_FragColor = vec4(c.rgb / c.a * uTint, c.a);
}`;

export const SHADOW_SIZE = 2048;

// The sun's view: an orthographic box around the island that looks along the sunlight.
export function lightMatrix(sun, centre = [0, 0, 0], radius = 30) {
  const eye = [centre[0] + sun[0] * 60, centre[1] + sun[1] * 60, centre[2] + sun[2] * 60];
  const view = M4.lookAt(eye, centre, Math.abs(sun[2]) > 0.95 ? [0, 1, 0] : [0, 0, 1]);
  return M4.mul(M4.ortho(-radius, radius, -radius, radius, 20, 110), view);
}

export function createRenderer(canvas, {antialias = true} = {}) {
  const attrs = {antialias, alpha: false, depth: true, stencil: false, preserveDrawingBuffer: false, powerPreference: 'default'};
  let gl = null;
  try { gl = canvas.getContext('webgl2', attrs) || canvas.getContext('webgl', attrs) || canvas.getContext('experimental-webgl', attrs); } catch {}
  if (!gl) return null;
  const I = M4.I();
  let gen = 0, programs = null, quad = null, shadow = null, shadowStale = true, lost = false;

  function compile(type, source) {
    const s = gl.createShader(type);
    gl.shaderSource(s, source);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error('shader: ' + gl.getShaderInfoLog(s));
    return s;
  }
  function program(vs, fs, attributes) {
    const p = gl.createProgram();
    gl.attachShader(p, compile(gl.VERTEX_SHADER, vs));
    gl.attachShader(p, compile(gl.FRAGMENT_SHADER, fs));
    attributes.forEach((name, i) => gl.bindAttribLocation(p, i, name));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error('program: ' + gl.getProgramInfoLog(p));
    const u = {}, count = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0;
    for (let i = 0; i < count; i++) {
      const info = gl.getActiveUniform(p, i);
      u[info.name.replace(/\[0\]$/, '')] = gl.getUniformLocation(p, info.name);
    }
    return {p, u};
  }
  const MESH = ['aPos', 'aNor', 'aCol', 'aExt'];
  function setup() {
    gen++;
    programs = {
      main: program(MAIN_VS, MAIN_FS, MESH),
      shadow: program(SHADOW_VS, SHADOW_FS, MESH),
      water: program(WATER_VS, WATER_FS, MESH),
      blob: program(BLOB_VS, BLOB_FS, ['aCorner']),
      card: program(CARD_VS, CARD_FS, ['aCorner'])
    };
    quad = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, 1, 1, -1, -1, 1, 1, -1, 1]), gl.STATIC_DRAW);
    // The shadow map: depth packed into an RGBA texture, which every WebGL can render into.
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, SHADOW_SIZE, SHADOW_SIZE, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const depth = gl.createRenderbuffer();
    gl.bindRenderbuffer(gl.RENDERBUFFER, depth);
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, SHADOW_SIZE, SHADOW_SIZE);
    const fb = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depth);
    const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.bindTexture(gl.TEXTURE_2D, null);
    shadow = {tex, fb, ok};
    shadowStale = true;
  }
  setup();

  // A phone may take the GPU away (for example in the background); everything is rebuilt when it comes back.
  canvas.addEventListener('webglcontextlost', event => { event.preventDefault(); lost = true; });
  canvas.addEventListener('webglcontextrestored', () => { lost = false; setup(); });

  function mesh(data) {
    const array = data instanceof Float32Array ? data : new Float32Array(data);
    return {data: array, count: array.length / STRIDE, buf: null, gen: -1};
  }
  function free(m) {
    if (m?.buf && m.gen === gen) gl.deleteBuffer(m.buf);
    if (m) { m.buf = null; m.gen = -1; }
  }
  function bindMesh(m) {
    if (m.gen !== gen) {
      m.buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, m.buf);
      gl.bufferData(gl.ARRAY_BUFFER, m.data, gl.STATIC_DRAW);
      m.gen = gen;
    } else gl.bindBuffer(gl.ARRAY_BUFFER, m.buf);
    const bytes = STRIDE * 4;
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, bytes, 0);
    gl.vertexAttribPointer(1, 3, gl.FLOAT, false, bytes, 12);
    gl.vertexAttribPointer(2, 3, gl.FLOAT, false, bytes, 24);
    gl.vertexAttribPointer(3, 2, gl.FLOAT, false, bytes, 36);
  }
  function arrays(n) { for (let i = 0; i < 4; i++) (i < n ? gl.enableVertexAttribArray(i) : gl.disableVertexAttribArray(i)); }
  // A picture for a card (a cat). `source` is a canvas or image with power-of-two sides.
  function texture(source) { return {source, tex: null, gen: -1}; }
  function bindTexture(t) {
    if (t.gen !== gen) {
      t.tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, t.tex);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, t.source);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      t.gen = gen;
    } else gl.bindTexture(gl.TEXTURE_2D, t.tex);
  }
  const v3 = (u, v) => gl.uniform3f(u, v[0], v[1], v[2]);

  // One picture. f = {view, eye, right, up, time, light: {matrix, sun, sunCol, sky, ground, glass, night},
  // fog, fogArea, casters, shadowDirty, opaque: [{mesh, model, mark, snow}], water: {mesh, deep, shallow, foam, skyTint},
  // blobs: [{x, y, z, rx, ry, angle, alpha}], cards: [{texture, at, w, h, flip, tint}]}.
  function frame(f) {
    if (lost || gl.isContextLost()) return false;
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.disable(gl.CULL_FACE);
    gl.disable(gl.BLEND);
    gl.depthMask(true);
    arrays(4);
    const L = f.light;
    if ((f.shadowDirty || shadowStale) && shadow.ok) {
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, shadow.fb);
      gl.viewport(0, 0, SHADOW_SIZE, SHADOW_SIZE);
      gl.clearColor(1, 1, 1, 1);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      const P = programs.shadow;
      gl.useProgram(P.p);
      gl.uniformMatrix4fv(P.u.uLight, false, L.matrix);
      for (const d of f.casters) {
        gl.uniformMatrix4fv(P.u.uModel, false, d.model || I);
        bindMesh(d.mesh);
        gl.drawArrays(gl.TRIANGLES, 0, d.mesh.count);
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      shadowStale = false;
    }
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(f.fog[0], f.fog[1], f.fog[2], 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    // Everything solid, lit by the sun and the sky.
    let P = programs.main;
    gl.useProgram(P.p);
    gl.uniformMatrix4fv(P.u.uViewProj, false, f.view);
    gl.uniformMatrix4fv(P.u.uLight, false, L.matrix);
    gl.uniform1f(P.u.uTime, f.time);
    gl.uniform1f(P.u.uTexel, shadow.ok ? 1.25 / SHADOW_SIZE : 0);
    v3(P.u.uSun, L.sun); v3(P.u.uSunCol, shadow.ok ? L.sunCol : L.sunCol.map(c => c * 0.8));
    v3(P.u.uSky, L.sky); v3(P.u.uGround, L.ground); v3(P.u.uFog, f.fog); v3(P.u.uEye, f.eye); v3(P.u.uGlass, L.glass);
    gl.uniform1f(P.u.uNight, L.night);
    gl.uniform4f(P.u.uFogArea, f.fogArea[0], f.fogArea[1], f.fogArea[2], f.fogArea[3]);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, shadow.ok ? shadow.tex : null);
    gl.uniform1i(P.u.uShadow, 0);
    for (const d of f.opaque) {
      gl.uniformMatrix4fv(P.u.uModel, false, d.model || I);
      const m = d.mark || [0, 0, 0, 0];
      gl.uniform4f(P.u.uMark, m[0], m[1], m[2], m[3]);
      const s = d.snow || [0, 0];
      gl.uniform2f(P.u.uSnow, s[0], s[1]);
      bindMesh(d.mesh);
      gl.drawArrays(gl.TRIANGLES, 0, d.mesh.count);
    }

    // The sea.
    if (f.water) {
      P = programs.water;
      gl.useProgram(P.p);
      gl.uniformMatrix4fv(P.u.uViewProj, false, f.view);
      gl.uniform1f(P.u.uTime, f.time);
      const W = f.water;
      v3(P.u.uDeep, W.deep); v3(P.u.uShallow, W.shallow); v3(P.u.uFoam, W.foam); v3(P.u.uSkyTint, W.skyTint);
      v3(P.u.uFog, f.fog); v3(P.u.uSun, L.sun); v3(P.u.uSunCol, L.sunCol); v3(P.u.uEye, f.eye);
      gl.uniform4f(P.u.uFogArea, f.fogArea[0], f.fogArea[1], f.fogArea[2], f.fogArea[3]);
      bindMesh(W.mesh);
      gl.drawArrays(gl.TRIANGLES, 0, W.mesh.count);
    }

    // Soft round shadows under things that move.
    arrays(1);
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 8, 0);
    if (f.blobs?.length) {
      P = programs.blob;
      gl.useProgram(P.p);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.depthMask(false);
      gl.enable(gl.POLYGON_OFFSET_FILL);
      gl.polygonOffset(-2, -4);
      gl.uniformMatrix4fv(P.u.uViewProj, false, f.view);
      gl.uniform3f(P.u.uColor, 0.12, 0.2, 0.08);
      for (const s of f.blobs) {
        gl.uniform4f(P.u.uBlob, s.x, s.y, s.rx, s.ry);
        gl.uniform1f(P.u.uZ, s.z ?? 0.03);
        gl.uniform1f(P.u.uAngle, s.angle || 0);
        gl.uniform1f(P.u.uAlpha, s.alpha ?? 0.28);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
      }
      gl.disable(gl.POLYGON_OFFSET_FILL);
      gl.depthMask(true);
      gl.disable(gl.BLEND);
    }

    // Cards: flat pictures that face you (the cats), with soft edges.
    if (f.cards?.length) {
      P = programs.card;
      gl.useProgram(P.p);
      gl.uniformMatrix4fv(P.u.uViewProj, false, f.view);
      v3(P.u.uRight, f.right); v3(P.u.uUp, f.up);
      gl.uniform1i(P.u.uTex, 1);
      gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);
      gl.activeTexture(gl.TEXTURE1);
      for (const c of f.cards) {
        bindTexture(c.texture);
        v3(P.u.uAt, c.at);
        gl.uniform2f(P.u.uSize, c.w, c.h);
        gl.uniform1f(P.u.uFlip, c.flip ? -1 : 1);
        v3(P.u.uTint, c.tint || [1, 1, 1]);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
      }
      gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
      gl.activeTexture(gl.TEXTURE0);
    }
    return true;
  }

  return {
    gl, mesh, free, texture, frame,
    get lost() { return lost || gl.isContextLost(); },
    staleShadow() { shadowStale = true; },
    info: () => ({webgl2: typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext, shadows: shadow.ok, antialias: !!gl.getContextAttributes()?.antialias})
  };
}
