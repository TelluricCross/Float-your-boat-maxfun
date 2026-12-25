// 🌊 Realistic water (WebGL): rippling waves that catch the light, sun glints, a see-through sandy edge, foam that
// washes against the banks, and white water around rocks, logs and your boat. Everything is carried by the same
// current that pushes the boat (fast mid-river, slow by the banks).
// It is painted on its own small canvas and copied under everything else, so photos and the HUD need nothing special.
// It never touches the physics. Without WebGL, in Battery saver, or on a phone that can't keep up, drawWater returns
// false and render.js paints the old flat water instead.
import { saver } from '../power.js';

export const WATER = { auto: true, level: 0, scales: [0.6, 0.6, 0.42] }; // auto: if the game runs slowly, first the mob lighting goes (mobshade.js), then the water's detail, then the water itself
const TEX = 256;
// The wave layers: size of one repeat (px), angle, and how fast its ripples travel by themselves (px/s)
const LAYERS = [[1010, 0.3, 26], [390, -0.45, 40], [176, 0.8, -30], [300, 0.15, 0]]; // the last one is foam
const T_FLOW = 1.7; // seconds before a stretch of water starts over (two copies fade in and out, so you never see it)

let cv = null, gl = null, dead = false, prog = null, foam = null, wakeP = null, stripBuf = null, quadBuf = null, tex = null;
let drift = 0, lastT = 0, lastNow = 0;
const strip = new Float32Array(400 * 2 * 6), quads = new Float32Array(260 * 6 * 8);

/* ---------- the wave picture: repeats seamlessly. red/green = slope, blue = height, alpha = foam bubbles ---------- */
function waveTexture() {
  const N = TEX, h = new Float32Array(N * N), sx = new Float32Array(N * N), sy = new Float32Array(N * N);
  let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const sin = new Float32Array(N), cos = new Float32Array(N);
  for (let i = 0; i < N; i++) { sin[i] = Math.sin(i / N * Math.PI * 2); cos[i] = Math.cos(i / N * Math.PI * 2); }
  for (let w = 0; w < 56; w++) { // many small waves in all directions, more of them along the river, the short ones lower
    const k = 2.5 + Math.pow(rnd(), 1.3) * 9, a = (rnd() + rnd() - 1) * 1.9;
    const kx = Math.round(Math.cos(a) * k), ky = Math.round(Math.sin(a) * k), len = Math.hypot(kx, ky); if (!len) continue;
    const amp = Math.pow(len, -1.75), ph = Math.floor(rnd() * N);
    for (let y = 0, i = 0; y < N; y++) for (let x = 0; x < N; x++, i++) {
      const p = (kx * x + ky * y + ph) & (N - 1), c = cos[p] * amp;
      h[i] += sin[p] * amp; sx[i] += c * kx; sy[i] += c * ky;
    }
  }
  let mh = 0, ms = 0; for (let i = 0; i < N * N; i++) { mh = Math.max(mh, Math.abs(h[i])); ms = Math.max(ms, Math.abs(sx[i]), Math.abs(sy[i])); }
  // foam: froth full of round holes, big and small (how far each spot is from the nearest hole's middle)
  const holes = G => {
    const px = [], py = [], d = new Float32Array(N * N); for (let i = 0; i < G * G; i++) { px.push(rnd()); py.push(rnd()); }
    for (let y = 0, i = 0; y < N; y++) for (let x = 0; x < N; x++, i++) {
      const u = (x + sin[(y * 3) & (N - 1)] * 3) / N * G, v = (y + sin[(x * 2 + 60) & (N - 1)] * 3) / N * G, cx = Math.floor(u), cy = Math.floor(v); let m = 9;
      for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) {
        const c = ((cy + j + G) % G) * G + (cx + k + G) % G, dx = cx + k + px[c] - u, dy = cy + j + py[c] - v; m = Math.min(m, dx * dx + dy * dy);
      }
      d[i] = Math.min(1, Math.sqrt(m));
    }
    return d;
  };
  const big = holes(11), mid = holes(23), small = holes(47);
  const out = new Uint8Array(N * N * 4), to = v => Math.max(0, Math.min(255, Math.round(v * 127.5 + 127.5)));
  for (let i = 0; i < N * N; i++) {
    out[i * 4] = to(sx[i] / ms); out[i * 4 + 1] = to(sy[i] / ms); out[i * 4 + 2] = to(h[i] / mh);
    out[i * 4 + 3] = Math.round(255 * Math.min(1, big[i] * 0.55 + mid[i] * 0.42 + small[i] * 0.28));
  }
  return out;
}

/* ---------- shaders ---------- */
const HEAD = `#version 300 es
precision highp float;
uniform vec2 uView; uniform float uTime; uniform vec2 uStyle; // how rough, how foamy`;
const COMMON = `${HEAD}
uniform sampler2D uTex; uniform vec4 uLay[4]; uniform vec4 uRot; uniform vec4 uRot2; uniform vec2 uPh; uniform float uW;
out vec4 frag;
vec2 lay(int i, vec2 p, vec2 cs) { return mat2(cs.x, cs.y, -cs.y, cs.x) * p / uLay[i].z + uLay[i].xy; }
// foam bubbles carried by the current: d = how far this bit of water runs ahead of the average, per second
float lace(vec2 p, vec2 d) {
  float a = texture(uTex, lay(3, p - d * uPh.x, uRot2.zw)).a, b = texture(uTex, lay(3, p - d * uPh.y, uRot2.zw) + .37).a;
  return mix(a, b, uW);
}
// how white: want 0 = none, 0.5 = shreds full of holes, 1 = solid
float froth(float want, float lc) { return smoothstep(.95 - want * .95, 1.12 - want * .72, lc) * smoothstep(.03, .3, want); }`;
const VS = `${HEAD}
layout(location=0) in vec2 aPos; layout(location=1) in vec4 aRiver; // centre line, half width, slope, flow speed
out vec2 p; out vec4 r;
void main() { p = aPos; r = aRiver; gl_Position = vec4(aPos.x / uView.x * 2. - 1., 1. - aPos.y / uView.y * 2., 0., 1.); }`;
const FS = `${COMMON}
in vec2 p; in vec4 r;
uniform vec3 uWater; uniform vec3 uDeep; uniform vec3 uBank; uniform float uMean; uniform vec2 uBed;
void main() {
  float off = clamp((p.y - r.x) / r.y, -1., 1.), edge = r.y - abs(p.y - r.x); // px in from the bank
  vec2 dir = normalize(vec2(1., r.z));
  vec2 d = dir * r.w * ((.15 + .85 * (1. - off * off)) - uMean);

  // two sizes of ripples, each two copies carried by the current, over a slow swell
  vec4 s0 = texture(uTex, lay(0, p, uRot.xy));
  vec4 s1 = mix(texture(uTex, lay(1, p - d * uPh.x, uRot.zw)), texture(uTex, lay(1, p - d * uPh.y, uRot.zw) + .5), uW);
  vec4 s2 = mix(texture(uTex, lay(2, p - d * uPh.x, uRot2.xy)), texture(uTex, lay(2, p - d * uPh.y, uRot2.xy) + .5), uW);
  vec2 n0 = s0.xy * 2. - 1., n1 = s1.xy * 2. - 1., n2 = s2.xy * 2. - 1.;
  n0 = vec2(uRot.x * n0.x + uRot.y * n0.y, -uRot.y * n0.x + uRot.x * n0.y);
  n1 = vec2(uRot.z * n1.x + uRot.w * n1.y, -uRot.w * n1.x + uRot.z * n1.y);
  n2 = vec2(uRot2.x * n2.x + uRot2.y * n2.y, -uRot2.y * n2.x + uRot2.x * n2.y);
  float calm = mix(.5, 1., smoothstep(0., 170., edge)) * uStyle.x; // flatter in the shallows
  vec2 sl = (n0 * .4 + n1 * .72 + n2 * .5) * calm;
  float h = (s0.z * .5 + s1.z * .33 + s2.z * .17) * 2. - 1.;

  // where the water meets the bank: it washes in and out
  float wash = sin((p.x + uBed.x) * .01102312 + uTime * .9) * 2.5 + (s1.z - .5) * 16.;
  float e = edge + wash;
  if (e < 0.) { float wet = smoothstep(-15., -3., e); frag = vec4(uBank * .55, 1.) * wet * .5; return; } // wet sand

  // colour: deep and dark mid-river, lighter towards the edge, with the river bed showing through the shallows
  float depth = smoothstep(0., 1., clamp(e / min(r.y * .62, 380.), 0., 1.) + h * .16);
  vec3 col = mix(uWater * 1.08, uDeep * .92, depth);
  col *= 1. + h * .2;
  float shallow = exp(-e / 46.);
  vec2 bp = p + sl * 14.; // the bed wobbles with the ripples above it
  float caus = texture(uTex, (bp + uBed) / 150. + vec2(uTime * .021, uTime * .013)).a * texture(uTex, (bp + uBed) / 190. - vec2(uTime * .017, -uTime * .02)).a;
  vec3 bed = uBank * (.74 + .5 * caus);
  col = mix(col, bed, shallow * .62);

  // light: the sky on the slopes facing it, shade on the other side, and sharp glints of sun
  vec2 L = normalize(vec2(-.55, -.8));
  float f = dot(sl, L);
  vec3 sky = mix(vec3(.86, .95, 1.), uWater * 1.5, .3);
  col = mix(col, sky, smoothstep(.0, 1., f) * .46);
  col *= 1. - smoothstep(.0, 1.1, -f) * .26;
  float sun = smoothstep(.58, .86, f + (s2.z - .5) * .35) * smoothstep(.4, .7, s0.z * .5 + s1.z * .5);
  col += vec3(1., .98, .92) * sun * .5;

  // foam: a lacy line along the banks, and loose flecks where the swell is high
  float lc = lace(p, d);
  float bankF = smoothstep(40., 0., e) * .72 + smoothstep(7., 0., e) * .5;
  float fleck = smoothstep(.6, .95, s0.z * .55 + s1.z * .45) * .5 * smoothstep(60., 220., edge);
  col = mix(col, mix(vec3(1.), uWater * 1.5, .2), froth(max(bankF, fleck) * uStyle.y, lc) * .8);
  frag = vec4(col, 1.);
}`;
// White water around things standing in (or floating on) the river
const FVS = `${HEAD}
layout(location=0) in vec2 aPos; layout(location=1) in vec2 aLoc; layout(location=2) in vec4 aObj; // place around it, in its radius; radius, strength, wake length, speed past it
out vec2 p; out vec2 q; flat out vec4 o;
void main() { p = aPos; q = aLoc; o = aObj; gl_Position = vec4(aPos.x / uView.x * 2. - 1., 1. - aPos.y / uView.y * 2., 0., 1.); }`;
const FFS = `${COMMON}
in vec2 p; in vec2 q; flat in vec4 o;
uniform vec3 uWater;
void main() {
  float l = length(q), R = o.x, px = (l - 1.) * R;
  float n = texture(uTex, p / 260. + uLay[1].xy).z - .5;
  float ring = smoothstep(17. + 9. * step(q.x, 0.) , 1., px + n * 16.); // thicker on the side the current hits
  float wake = 0.;
  if (q.x > 0. && o.z > 0.) {
    float k = q.x / o.z, half_ = .82 + q.x * .2, y = abs(q.y) + n * .35;
    float arms = smoothstep(.34, .0, abs(y - half_)), in_ = smoothstep(half_, half_ * .3, y) * .62;
    wake = max(arms * .85, in_) * (1. - smoothstep(.1, 1., k)) * smoothstep(0., .5, q.x);
  }
  float want = clamp(max(ring * .85, wake) * o.y * uStyle.y, 0., 1.);
  if (want < .02) discard;
  float lc = lace(p, vec2(o.w, 0.));
  float fo = froth(want, lc);
  float shade = ring * .16 * o.y; // the water is darker right against it
  float a = clamp(fo * .85, 0., 1.);
  vec3 c = mix(vec3(1.), uWater * 1.5, .16);
  frag = vec4(c * a, a + shade * (1. - a));
}`;

// The boat's wake (wake.js): a crest peeling off each front corner, and churned water between them. The same foam as round
// the rocks, but it starts at the front of the boat and streams back, spreading and breaking up as it goes.
const WVS = `${HEAD}
layout(location=0) in vec2 aPos; layout(location=1) in vec4 aW; // across (-1 inside, 1 outside), strength, age 0 to 1, 1 = the water in between
out vec2 p; out vec4 w;
void main() { p = aPos; w = aW; gl_Position = vec4(aPos.x / uView.x * 2. - 1., 1. - aPos.y / uView.y * 2., 0., 1.); }`;
const WFS = `${COMMON}
in vec2 p; in vec4 w;
uniform vec3 uWater; uniform vec2 uRun; // how fast the water texture is travelling: the wake stays where the boat left it
void main() {
  float n = texture(uTex, p / 230. + uLay[1].xy).z - .5, m = texture(uTex, p / 90. + uLay[2].xy).z - .5;
  float want, dark = 0.;
  if (w.w > .5) want = smoothstep(1.05, .45, abs(w.x) + n * .5) * .5 * w.y;
  else {
    float x = w.x + (n * .75 + m * .4) * (.35 + w.z * .9);
    float lip = smoothstep(1., .45, x) * smoothstep(-.12, .3, x), churn = smoothstep(.35, -.05, x) * smoothstep(-1., -.05, x) * .66;
    want = max(lip * mix(1.06, .8, w.z), churn) * w.y;
    dark = smoothstep(.35, .7, x) * smoothstep(1.05, .75, x) * .22 * w.y; // the front of the wave, in its own shadow
  }
  want = clamp(want * uStyle.y, 0., 1.); if (want < .02 && dark < .01) discard;
  float fo = froth(want, lace(p, -uRun)), a = clamp(fo * .92, 0., 1.);
  vec3 c = mix(vec3(1.), uWater * 1.5, .1 + w.z * .14);
  frag = vec4(c * a, a + dark * (1. - a));
}`;
const wq = new Float32Array(120 * 6 * 6);

function program(vs, fs) {
  const p = gl.createProgram();
  for (const [t, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
    const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error('water shader: ' + gl.getShaderInfoLog(s));
    gl.attachShader(p, s);
  }
  gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('water: ' + gl.getProgramInfoLog(p));
  const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const k = gl.getActiveUniform(p, i).name; u[k.replace('[0]', '')] = gl.getUniformLocation(p, k); }
  return { p, u };
}
function init() {
  try {
    if (!cv) {
      cv = document.createElement('canvas');
      cv.addEventListener('webglcontextlost', e => { e.preventDefault(); gl = null; dead = true; });
      cv.addEventListener('webglcontextrestored', () => { dead = false; });
    }
    gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'default' });
    if (!gl) { dead = true; return; }
    prog = program(VS, FS); foam = program(FVS, FFS); wakeP = program(WVS, WFS);
    tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, TEX, TEX, 0, gl.RGBA, gl.UNSIGNED_BYTE, waveTexture());
    gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    stripBuf = gl.createBuffer(); quadBuf = gl.createBuffer();
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(0, 0, 0, 0);
  } catch (err) { console.warn(err); gl = null; dead = true; }
}

const fr = v => v - Math.floor(v);
const rgb = c => { // '#rrggbb' or 'rgb(r, g, b)' -> 0..1
  if (c[0] === '#') { const n = parseInt(c.slice(1), 16); return [(n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; }
  const m = c.match(/[\d.]+/g) || [60, 150, 200]; return [m[0] / 255, m[1] / 255, m[2] / 255];
};

export const waterOn = () => !saver() && !dead && WATER.level < WATER.scales.length;

// Slow phone? If the game stays under about 42 frames a second for 4 seconds (or under 18 for 2), drop the detail, and if
// that isn't enough go back to the flat water. Only real play counts: pauses, upgrade picks and the end-of-run screen run
// at 8 to 20 frames a second on purpose. The way back: every new run, and every stretch of smooth play, tries one step
// better (waiting twice as long each time that didn't work out). Remembered for a week on this phone (not in the save).
const KEEP = 'fyb-water-level-2';
try { localStorage.removeItem('fyb-water-level'); const k = JSON.parse(localStorage.getItem(KEEP) || 'null'); if (k && Date.now() - k.at < 7 * 864e5) WATER.level = Math.max(0, Math.min(WATER.scales.length, k.level | 0)); } catch {}
let busySum = 0, busyN = 0; // how long the game itself (physics and drawing calls) takes per frame: a huge boat can fill a frame on its own
export function frameWork(ms) { busySum += ms; busyN++; }
let winMs = 0, winN = 0, bad = 0, smooth = 0, wait = 45;
function setLevel(l) { WATER.level = Math.max(0, Math.min(WATER.scales.length, l)); bad = smooth = 0; try { localStorage.setItem(KEEP, JSON.stringify({ level: WATER.level, at: Date.now() })); } catch {} }
export function waterNewRun() { wait = 45; if (WATER.auto && WATER.level > 0) setLevel(WATER.level - 1); }
function watchSpeed(live) {
  const now = performance.now(), ms = now - lastNow; lastNow = now;
  if (!WATER.auto || !live || ms > 1000) { winMs = winN = busySum = busyN = 0; return; } // (a pause or a switched tab, not a slow phone)
  winMs += ms; winN++;
  if (winMs < 2000) return;
  const fps = winN * 1000 / winMs, own = busyN ? busySum / busyN : 0; winMs = winN = busySum = busyN = 0;
  bad = fps < 18 ? 2 : fps < 42 ? bad + 1 : 0; smooth = fps > 54 ? smooth + 2 : 0;
  if (bad >= 2 && own > 13 && WATER.level > 0) { bad = 0; return; } // slow, but not because of the water: taking it away wouldn't help
  if (bad >= 2 && WATER.level < WATER.scales.length) { setLevel(WATER.level + 1); wait *= 2; } else if (WATER.level > 0 && smooth >= wait) setLevel(WATER.level - 1);
}

/*
  v: { x, y, w, h } the part of the world on screen; size: { w, h } the game picture in real pixels
  river: { centerY, halfWidth, slope(x), flow(x) }; cols: { water, deep, bank }
  things: [x, y, radius, strength, wake length (in radii), ...] what the water foams around
*/
// wake: [left crest, right crest], each a list of { x, y, vx, vy, life, s, cut } from oldest to newest, or null
export function drawWater(g, v, size, t, river, cols, things, wake = null, live = true) { // live: the game is really being played (not paused, not over)
  if (dead || saver()) return false;
  watchSpeed(live); if (!waterOn()) return false;
  if (!gl) { init(); if (!gl) return false; }
  const sc = WATER.scales[WATER.level], cw = Math.max(2, Math.round(size.w * sc)), ch = Math.max(2, Math.round(size.h * sc));
  if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; }
  const dt = t - lastT; lastT = t;
  const MEAN = 0.62, flowMid = river.flow(v.x + v.w / 2);
  if (dt > 0 && dt < 0.5) drift = (drift + dt * flowMid * MEAN) % 1e7;

  // the river as a strip of slices, one every 16 px, a little wider than the water for the wet sand
  let n = 0;
  for (let x = Math.floor(v.x / 16) * 16 - 16; x <= v.x + v.w + 32 && n < 798; x += 16) {
    const cy = river.centerY(x) - v.y, hw = river.halfWidth(x), sl = river.slope(x), fl = river.flow(x);
    for (const s of [-1, 1]) { strip.set([x - v.x, cy + s * (hw + 14), cy, hw, sl, fl], n * 6); n++; }
  }
  gl.viewport(0, 0, cw, ch); gl.clear(gl.COLOR_BUFFER_BIT);
  gl.bindTexture(gl.TEXTURE_2D, tex);
  const lay = new Float32Array(16), cs = LAYERS.map(([, a]) => [Math.cos(a), Math.sin(a)]);
  LAYERS.forEach(([P, , own], i) => { // where each layer starts, worked out here in full precision
    const X = v.x - drift - own * t, Y = v.y - own * 0.3 * t, [c, s] = cs[i];
    lay.set([fr((c * X - s * Y) / P), fr((s * X + c * Y) / P), P, 0], i * 4);
  });
  const p0 = fr(t / T_FLOW), p1 = fr(t / T_FLOW + 0.5);
  const setup = P => {
    gl.useProgram(P.p); const u = P.u;
    gl.uniform2f(u.uView, v.w, v.h); gl.uniform1f(u.uTime, t % 6283.185); gl.uniform4fv(u.uLay, lay);
    gl.uniform4f(u.uRot, cs[0][0], cs[0][1], cs[1][0], cs[1][1]); gl.uniform4f(u.uRot2, cs[2][0], cs[2][1], cs[3][0], cs[3][1]);
    gl.uniform2f(u.uPh, (p0 - 0.5) * T_FLOW, (p1 - 0.5) * T_FLOW); gl.uniform1f(u.uW, Math.abs(2 * p0 - 1));
    gl.uniform3fv(u.uWater, rgb(cols.water)); if (u.uStyle) gl.uniform2f(u.uStyle, cols.rough ?? 1, cols.foam ?? 1);
    if (u.uDeep) gl.uniform3fv(u.uDeep, rgb(cols.deep));
    if (u.uBank) gl.uniform3fv(u.uBank, rgb(cols.bank));
    if (u.uMean) { gl.uniform1f(u.uMean, MEAN); gl.uniform2f(u.uBed, v.x % 2850, v.y % 2850); }
  };
  setup(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, stripBuf); gl.bufferData(gl.ARRAY_BUFFER, strip.subarray(0, n * 6), gl.DYNAMIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 24, 0);
  gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 24, 8);
  gl.disableVertexAttribArray(2);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, n);

  if (wake) {
    let k = 0; const put = (P, across, st, age, mid) => { wq.set([P[0] - v.x, P[1] - v.y, across, st, age, mid], k); k += 6; };
    const quad = (a, b, c, d, sa, sb, ga, gb, x0, x1, mid) => { put(a, x0, sa, ga, mid); put(b, x1, sa, ga, mid); put(c, x0, sb, gb, mid); put(c, x0, sb, gb, mid); put(b, x1, sa, ga, mid); put(d, x1, sb, gb, mid); };
    const power = p => Math.max(0, p.life) ** 1.25 * p.s * Math.max(0, Math.min(1, (river.halfWidth(p.x) - Math.abs(p.y - river.centerY(p.x)) - 4) / 34)), // (it dies out on the bank)
       age = p => 1 - Math.max(0, p.life), edge = (p, w) => { const n = Math.hypot(p.vx, p.vy) || 1; return [p.x + p.nx * w, p.y + p.ny * w, n]; };
    const [L, R] = wake, N = Math.min(L.length, R.length), oL = L.length - N, oR = R.length - N;
    for (let i = 1; i < N && k < wq.length - 36; i++) { const a = L[i - 1 + oL], b = R[i - 1 + oR], c = L[i + oL], d = R[i + oR]; if (a.cut || b.cut) continue; quad([a.x, a.y], [b.x, b.y], [c.x, c.y], [d.x, d.y], power(a) * Math.min(1, age(a) * 6), power(c) * Math.min(1, age(c) * 6), age(a), age(c), -1, 1, 1); }
    for (const S of wake) for (let i = 1; i < S.length && k < wq.length - 36; i++) {
      const a = S[i - 1], b = S[i]; if (a.cut) continue; const wide = p => 16 + age(p) * 32, inn = p => -(30 + age(p) * 88);
      quad(edge(a, inn(a)), edge(a, wide(a)), edge(b, inn(b)), edge(b, wide(b)), power(a), power(b), age(a), age(b), -1, 1, 0);
    }
    if (k) {
      setup(wakeP); gl.uniform2f(wakeP.u.uRun, flowMid * MEAN, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf); gl.bufferData(gl.ARRAY_BUFFER, wq.subarray(0, k), gl.DYNAMIC_DRAW);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 24, 0); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 24, 8); gl.disableVertexAttribArray(2); gl.drawArrays(gl.TRIANGLES, 0, k / 6);
    }
  }
  let q = 0;
  for (let i = 0; i + 4 < things.length && q < 260; i += 5) {
    const [x, y, R, k, wl] = [things[i], things[i + 1], things[i + 2], things[i + 3], things[i + 4]];
    const m = 1 + 30 / R, l = -m, r = Math.max(m, wl), top = -Math.max(m, wl ? 1.2 + wl * 0.22 : 0), sl = river.slope(x);
    const off = Math.max(-1, Math.min(1, (y - river.centerY(x)) / river.halfWidth(x)));
    const dv = river.flow(x) * (0.15 + 0.85 * (1 - off * off) - MEAN), len = Math.hypot(1, sl), ux = 1 / len, uy = sl / len;
    [[l, top], [r, top], [l, -top], [l, -top], [r, top], [r, -top]].forEach(([a, b], j) =>
      quads.set([x - v.x + (a * ux - b * uy) * R, y - v.y + (a * uy + b * ux) * R, a, b, R, k, wl, dv], (q * 6 + j) * 8));
    q++;
  }
  if (q) {
    setup(foam);
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf); gl.bufferData(gl.ARRAY_BUFFER, quads.subarray(0, q * 48), gl.DYNAMIC_DRAW);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 32, 0); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 32, 8);
    gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 32, 16);
    gl.drawArrays(gl.TRIANGLES, 0, q * 6);
  }
  if (gl.isContextLost()) return false;
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = true;
  g.drawImage(cv, 0, 0, size.w, size.h); g.restore();
  return true;
}
