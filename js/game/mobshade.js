// 🐉 Lighting for everything on the river that isn't your boat: rocks, logs, creatures, ships, villains, coins.
// They are drawn as flat shapes onto a see-through layer; the graphics chip then lights the whole layer in one go:
// rounded bodies, details that stand out, a glint on top, light bouncing up off the water, and a soft shadow below.
// The cost is the same for one mob or thirty. If it can't run, render.js draws them flat, straight onto the picture.
import { WATER, waterOn } from './water.js';

export const mobLightOn = () => !river.dead() && waterOn() && WATER.level === 0; // (the first thing to go when the phone is slow, see water.js)

const VS = `#version 300 es
in vec2 a; out vec2 uv; void main() { uv = a * .5 + .5; gl_Position = vec4(a, 0., 1.); }`;
const FS = `#version 300 es
precision highp float;
in vec2 uv; out vec4 o; uniform sampler2D t; uniform vec2 px; uniform float k; uniform float pw; uniform vec2 at; // at: where the picture is in the world, so skin texture stays put
 // px: one picture pixel, k: how big the picture is (1 = 1080 lines)
float body(vec4 c) { return smoothstep(.25, .95, c.a); } // glows and haze are not solid, so they stay flat
float h2(vec2 p) { p = fract(p * vec2(.1031, .1130)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1., 0.)), f.x), mix(h2(i + vec2(0., 1.)), h2(i + vec2(1.)), f.x), f.y); }
float lum(vec4 c) { return dot(c.rgb, vec3(.35, .5, .15)); }
void main() {
  vec4 c = texture(t, uv);
  if (c.a < .02) { // open water: just the shadow of whatever stands up and to the left
    float s = body(textureLod(t, uv + vec2(-7., 10.) * px * k, 3.)); if (s < .02) discard; o = vec4(0., 0., 0., 0.) + vec4(.0, .03, .06, 1.) * s * .3; return;
  }
  float solid = body(c);
  // big soft curve of the whole body, then its edge, then the details painted on it
  vec2 g = vec2(0.);
  vec2 d = px * 9. * k; g += .85 * vec2(body(textureLod(t, uv + vec2(d.x, 0.), 3.6)) - body(textureLod(t, uv - vec2(d.x, 0.), 3.6)), body(textureLod(t, uv - vec2(0., d.y), 3.6)) - body(textureLod(t, uv + vec2(0., d.y), 3.6)));
  d = px * 26. * k; g += .75 * vec2(body(textureLod(t, uv + vec2(d.x, 0.), 5.)) - body(textureLod(t, uv - vec2(d.x, 0.), 5.)), body(textureLod(t, uv - vec2(0., d.y), 5.)) - body(textureLod(t, uv + vec2(0., d.y), 5.)));
  d = px * 3. * k; vec4 r = textureLod(t, uv + vec2(d.x, 0.), 1.8), l = textureLod(t, uv - vec2(d.x, 0.), 1.8), dn = textureLod(t, uv - vec2(0., d.y), 1.8), up = textureLod(t, uv + vec2(0., d.y), 1.8);
  g += .55 * vec2(body(r) - body(l), body(dn) - body(up)) + .7 * vec2(lum(r) - lum(l), lum(dn) - lum(up)) * solid;
  float lit = dot(g, vec2(.6, .8)); // light from the top left
  vec3 col = c.rgb / max(c.a, .01);
  vec2 w = vec2(gl_FragCoord.x, -gl_FragCoord.y) / k + at; float grain = noise(w / 13.) * .6 + noise(w / 5.) * .4 - .5; // mottled skin, bark, stone
  vec3 s = col * (1. + clamp(lit, -.7, .62) * .8 * pw + grain * .2 * pw);
  s += vec3(1., .97, .9) * smoothstep(.42, 1.1, lit) * .3 * pw;                     // the glint
  s += vec3(.10, .24, .32) * smoothstep(.35, 1., -lit) * .42;                  // light coming back up off the water
  s = mix(vec3(dot(s, vec3(.3, .55, .15))), s, 1.08);                           // a touch richer
  col = mix(col, clamp(s, 0., 1.), solid);
  o = vec4(col * c.a, c.a);
}`;

// 🐟 Skins: scales, feathers, fur... laid over a creature's body, moving and turning with it (see skin() below).
// The pictures are painted once by the graphics chip itself (red/green = slope, blue = light and dark), so nothing is downloaded.
export const SKIN = { scales: 0, feathers: 1, fur: 2, hide: 3, metal: 4, rock: 5, wood: 6, wet: 7 };
const KINDS = 8, SKPX = 256, MAXSK = 160;
const PAINT = `#version 300 es
precision highp float;
in vec2 uv; out vec4 o; uniform int K;
float h1(vec2 p, vec2 per) { p = mod(p, per); p = fract(p * vec2(.1031, .1130) + .17); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float vn(vec2 u, vec2 per) { u *= per; vec2 i = floor(u), f = fract(u); f = f * f * (3. - 2. * f); return mix(mix(h1(i, per), h1(i + vec2(1., 0.), per), f.x), mix(h1(i + vec2(0., 1.), per), h1(i + vec2(1.), per), f.x), f.y); }
vec3 cell(vec2 u, vec2 per) { u *= per; vec2 i = floor(u), f = fract(u); float a = 9., b = 9., id = 0.; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 c = vec2(x, y), q = c + .15 + .7 * vec2(h1(i + c, per), h1(i + c + 7.3, per)) - f; float d = length(q); if (d < a) { b = a; a = d; id = h1(i + c + 3.1, per); } else if (d < b) b = d; } return vec3(a, b, id); }
float shingle(vec2 u, vec2 n, float tipy, out float id, out vec2 at) { // rows of overlapping rounded tiles, pointing towards -x (the tail)
  float best = 0.; id = 0.; at = vec2(0.); float col = floor(u.x * n.x);
  for (float k = 0.; k < 3.; k++) { float c = col + k, off = mod(c, 2.) * .5, y = u.y * n.y + off, r = floor(y); vec2 q = vec2(c + 1. - u.x * n.x, fract(y) - .5); // q.x: 0 at the root .. 2+ at the tip
    float edge = 1.9 - pow(abs(q.y) * 2., 2.2) * tipy; if (q.x < edge && q.x >= 0.) { best = .35 + .65 * smoothstep(0., .5, edge - q.x) - q.x * .12; id = h1(vec2(mod(c, n.x), mod(r, n.y)), n); at = q; } }
  return best; }
float H(vec2 u, out float tone) {
  float id; vec2 q; tone = .5; float n = vn(u, vec2(8.)) * .5 + vn(u, vec2(16.)) * .3 + vn(u, vec2(40.)) * .2;
  if (K == 0) { float s = shingle(u, vec2(10., 8.), 1.5, id, q); tone = .28 + s * .34 + (id - .5) * .22; return s * 1.1; }
  if (K == 1) { float s = shingle(u, vec2(4., 8.), 1.1, id, q); float barb = sin((q.x * 2.4 + abs(q.y) * 5.) * 9.) * .5 + .5; float quill = 1. - smoothstep(.02, .07, abs(q.y)); tone = .3 + s * .3 + (id - .5) * .16 + barb * .1 + quill * .14; return s * .9 + barb * .12 + quill * .2; }
  if (K == 2) { float w = vn(u, vec2(5., 7.)) * .05 + vn(u + .3, vec2(3., 4.)) * .05; vec2 v = vec2(u.x, u.y + w); float a = vn(v, vec2(9., 64.)), b = vn(v + .37, vec2(16., 110.)), c = vn(v, vec2(5., 22.)); float f = a * .5 + b * .28 + c * .5; tone = .1 + f * .64; return f * .9; }
  if (K == 3) { vec3 c = cell(u + vn(u, vec2(6.)) * .03, vec2(11.)), e = cell(u, vec2(26.)); float gap = smoothstep(.02, .26, c.y - c.x); tone = .2 + gap * .3 + (c.z - .5) * .2 + (e.y - e.x) * .16; return gap * .9 + (1. - c.x) * .35 + (e.y - e.x) * .2; }
  if (K == 4) { vec2 g = u * vec2(2., 2.); g.x += floor(g.y) * .5; vec2 f = fract(g), d = min(f, 1. - f); float seam = smoothstep(.0, .035, min(d.x, d.y)); vec2 r = abs(f - .5) - .4; float riv = 1. - smoothstep(.028, .045, length(r)); float br = vn(u, vec2(3., 128.)) * .5 + vn(u, vec2(6., 60.)) * .5, dirt = vn(u, vec2(7.)) * vn(u, vec2(13.)); float scr = smoothstep(.965, 1., vn(u + .2, vec2(5., 90.))); tone = .22 + seam * .2 + br * .22 - dirt * .16 + riv * .2 + scr * .3 + (h1(floor(g), vec2(2.)) - .5) * .12; return seam * .7 + riv * .8 + br * .06; }
  if (K == 5) { vec3 c = cell(u + n * .05, vec2(6.)), e = cell(u + n * .03, vec2(15.)); float gap = smoothstep(.0, .12, c.y - c.x); tone = .16 + gap * .16 + n * .42 + (c.z - .5) * .16; return gap * .5 + n * 1.3 + (e.y - e.x) * .35; }
  if (K == 6) { float w = vn(u, vec2(3., 5.)) * .12; float gr = sin((u.y + w) * 6.283 * 14.) * .5 + .5, fi = vn(u + vec2(0., w), vec2(7., 90.)); float pl = abs(fract(u.y * 4.) - .5) * 2.; float seam = smoothstep(1., .9, pl); tone = .2 + gr * .13 + fi * .3 + seam * .12; return seam * .7 + fi * .35 + gr * .12; }
  vec3 c = cell(u + n * .06, vec2(7.)), e = cell(u, vec2(19.)); float sp = 1. - smoothstep(.2, .34, c.x), sm = 1. - smoothstep(.16, .3, e.x); // wet skin: blotches and speckles
  tone = .5 + (n - .5) * .5 - sp * .13 * step(.4, c.z) + sm * .1 * step(.6, e.z); return n * .5 + sm * .16;
}
void main() { float a, b, c, e = 1. / 256.; float h = H(uv, a), x = H(uv + vec2(e, 0.), b), y = H(uv + vec2(0., e), c); o = vec4(clamp(vec2(x - h, y - h) * 3.2, -1., 1.) * .5 + .5, clamp(a, 0., 1.), 1.); }`;
const SVS = `#version 300 es
in vec4 a; in vec4 b; in vec4 c; out vec2 p; out vec2 ed; flat out vec4 m; flat out vec2 rot; void main() { p = a.zw; ed = b.xy; rot = b.zw; m = c; gl_Position = vec4(a.xy, 0., 1.); }`;
const SFS = `#version 300 es
precision highp float; precision highp sampler2DArray;
in vec2 p; in vec2 ed; flat in vec4 m; flat in vec2 rot; out vec4 o; uniform sampler2D t; uniform sampler2DArray sk; uniform vec2 px; uniform float T; // m: kind, strength, size of one tile, mirror
void main() {
  vec4 c = textureLod(t, gl_FragCoord.xy * px, 0.); float solid = smoothstep(.55, .97, c.a) * (1. - smoothstep(.8, 1., length(ed))); if (solid < .02) discard;
  vec3 col = c.rgb / c.a; float hi = max(col.r, max(col.g, col.b)), lo = min(col.r, min(col.g, col.b));
  float keep = smoothstep(.07, .2, hi) * (1. - .75 * smoothstep(.9, .98, lo)); // eyes, teeth and pupils stay clean
  int K = int(m.x + .5); float wet = K == 7 || K == 0 ? 1. : K == 4 ? .8 : K == 3 ? .45 : 0.;
  vec2 q = p / m.z; if (K != 4 && K != 5 && K != 6) q += vec2(sin(q.y * 5. + T * 1.7), sin(q.x * 6. - T * 2.6)) * (K == 2 || K == 1 ? .014 : .009); // it breathes, and the wind ruffles it
  vec3 s = texture(sk, vec3(q, m.x)).rgb; vec2 n = s.rg * 2. - 1.; n.y *= m.w; n = mat2(rot.x, rot.y, -rot.y, rot.x) * n; // slope on screen (y down)
  float lit = dot(n, vec2(.62, .78)), v = lit * .75 + (s.b - .47) * .9;
  float sweep = pow(.5 + .5 * sin(q.x * 3.1 + q.y * 1.3 - T * 1.5), 10.), glint = wet * (smoothstep(.12, .6, lit) * .35 + sweep * (.1 + max(lit, 0.) * .5));
  float a = solid * keep * m.y, up = clamp(v, 0., .7) * a, dn = clamp(-v, 0., .62) * a;
  o = vec4((col * 1.1 + .1) * up + vec3(.86, .97, 1.) * glint * a * (.25 + .5 * hi), 0.) * c.a + vec4(0., 0., 0., dn * c.a);
}`;
// One light: its own see-through layer and its own corner of the graphics chip. The river has one the size of the picture,
// pets have a small one, which also lights them in the menus.
function makeLight() {
let layer = null, lg = null, cv = null, gl = null, prog = null, U = null, tex = null, dead = false;
let skins = [], skArr = null, skProg = null, SU = null, skVao = null, skBuf = null, vao = null; const skD = new Float32Array(MAXSK * 6 * 12);
const build = (vs, fs, names) => { const pr = gl.createProgram(); for (const [ty, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const s = gl.createShader(ty); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error('skins: ' + gl.getShaderInfoLog(s)); gl.attachShader(pr, s); } names.forEach((n, i) => gl.bindAttribLocation(pr, i, n)); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr)); return pr; };
function initSkins() {
  const pr = build(VS, PAINT, ['a']); skArr = gl.createTexture(); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D_ARRAY, skArr); gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 9, gl.RGBA8, SKPX, SKPX, KINDS);
  const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.useProgram(pr); gl.viewport(0, 0, SKPX, SKPX); const k = gl.getUniformLocation(pr, 'K');
  for (let i = 0; i < KINDS; i++) { gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, skArr, 0, i); gl.uniform1i(k, i); gl.drawArrays(gl.TRIANGLES, 0, 3); }
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(fb); gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); for (const w of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D_ARRAY, w, gl.REPEAT); gl.activeTexture(gl.TEXTURE0);
  skProg = build(SVS, SFS, ['a', 'b', 'c']); gl.useProgram(skProg); SU = { px: gl.getUniformLocation(skProg, 'px'), T: gl.getUniformLocation(skProg, 'T') }; gl.uniform1i(gl.getUniformLocation(skProg, 't'), 0); gl.uniform1i(gl.getUniformLocation(skProg, 'sk'), 1);
  skVao = gl.createVertexArray(); gl.bindVertexArray(skVao); skBuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, skBuf); gl.bufferData(gl.ARRAY_BUFFER, skD.byteLength, gl.DYNAMIC_DRAW); for (let i = 0; i < 3; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 48, i * 16); } gl.bindVertexArray(vao); gl.useProgram(prog);
}
// Give what is being drawn a skin. Call it while the creature's own position, turn and size are set: x, y, rx, ry is the
// part of its body to cover (an ellipse), size is how big one tile of the pattern is (about 8 scales), all in the creature's
// own measures. It only shows on what's really drawn there. Without the graphics chip it does nothing.
function addSkin(g, kind, x, y, rx, ry, size = 60, strength = 1) {
  if (g !== lg || !skProg || skins.length >= MAXSK) return; const T = g.getTransform(), a = g.globalAlpha;
  skins.push([SKIN[kind], x, y, rx * 1.12, ry * 1.12, size, strength * a, T.a, T.b, T.c, T.d, T.e, T.f]);
}
function paintSkins(w, h) {
  let n = 0;
  for (const [k, x, y, rx, ry, size, st, a, b, c, d, e, f] of skins) { const L = Math.hypot(a, b) || 1, mir = a * d - b * c < 0 ? -1 : 1, co = a / L, si = b / L;
    if (rx * L < 3) continue;
    for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [-1, 1], [1, -1], [1, 1]]) { const X = x + u * rx, Y = y + v * ry, sx = a * X + c * Y + e, sy = b * X + d * Y + f; skD.set([sx / w * 2 - 1, 1 - sy / h * 2, X, Y, u, v, co, si, k, st, size, mir], n); n += 12; } }
  skins.length = 0; if (!n) return;
  gl.useProgram(skProg); gl.bindVertexArray(skVao); gl.bindBuffer(gl.ARRAY_BUFFER, skBuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, skD.subarray(0, n)); gl.uniform2f(SU.px, 1 / w, 1 / h); gl.uniform1f(SU.T, performance.now() / 1000 % 3600);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.drawArrays(gl.TRIANGLES, 0, n / 12); gl.disable(gl.BLEND); gl.bindVertexArray(vao); gl.useProgram(prog);
}

function init() {
  try {
    cv = document.createElement('canvas'); cv.addEventListener('webglcontextlost', e => { e.preventDefault(); gl = null; dead = true; });
    gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false }); if (!gl) { dead = true; return; }
    prog = gl.createProgram();
    for (const [ty, src] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const s = gl.createShader(ty); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error('mob light: ' + gl.getShaderInfoLog(s)); gl.attachShader(prog, s); }
    gl.bindAttribLocation(prog, 0, 'a'); gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
    gl.useProgram(prog); U = { px: gl.getUniformLocation(prog, 'px'), k: gl.getUniformLocation(prog, 'k'), at: gl.getUniformLocation(prog, 'at'), pw: gl.getUniformLocation(prog, 'pw') }; gl.uniform1f(U.pw, 1);
    vao = gl.createVertexArray(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.clearColor(0, 0, 0, 0); gl.disable(gl.BLEND);
    try { initSkins(); } catch (e) { console.warn(e); skProg = null; gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.activeTexture(gl.TEXTURE0); gl.bindVertexArray(vao); gl.useProgram(prog); }
  } catch (e) { console.warn(e); gl = null; dead = true; }
}

// Start a layer the size of the picture, lined up with it. Returns its drawing context, or null to draw flat.
function start(g) {
  if (dead) return null; if (!gl) { init(); if (!gl) return null; }
  const { width: w, height: h } = g.canvas;
  if (!layer) { layer = document.createElement('canvas'); lg = layer.getContext('2d'); }
  if (layer.width !== w || layer.height !== h) { layer.width = w; layer.height = h; }
  skins.length = 0; lg.save(); lg.setTransform(1, 0, 0, 1, 0, 0); lg.globalAlpha = 1; lg.globalCompositeOperation = 'source-over'; lg.clearRect(0, 0, w, h); lg.setTransform(g.getTransform()); return lg;
}
// Light the layer and lay it over the picture
function finish(g) {
  const T = g.getTransform(), hk = 1080 / layer.height, ox = (-T.e * hk) % 4000, oy = (-T.f * hk + 1080) % 4000;
  lg.restore(); const w = layer.width, h = layer.height;
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  let src = cv;
  if (gl && !gl.isContextLost()) {
    gl.viewport(0, 0, w, h); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, layer); gl.generateMipmap(gl.TEXTURE_2D);
    gl.uniform2f(U.px, 1 / w, 1 / h); gl.uniform1f(U.k, h / 1080); gl.uniform2f(U.at, ox, oy); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3); paintSkins(w, h);
  } else src = layer;
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.drawImage(src, 0, 0); g.restore();
}
// A small picture (a pet) lit on its own: draw(q) draws it round (0, 0), reaching about r units each way; it lands on g at (0, 0).
function sprite(g, r, draw) {
  if (dead) return false; if (!gl) { init(); if (!gl) return false; }
  const T = g.getTransform(), u = Math.hypot(T.a, T.b) || 1, flip = T.a * T.d - T.b * T.c < 0 ? -1 : 1, z = Math.min(1, 640 / (r * 2 * u)), n = Math.ceil(r * 2 * u * z / 64) * 64;
  if (!layer) { layer = document.createElement('canvas'); lg = layer.getContext('2d'); }
  if (layer.width < n || layer.height !== layer.width) layer.width = layer.height = cv.width = cv.height = Math.max(n, layer.height === layer.width ? layer.width : 0);
  const N = layer.width, k = u * z * 0.3; skins.length = 0; lg.setTransform(1, 0, 0, 1, 0, 0); lg.globalAlpha = 1; lg.globalCompositeOperation = 'source-over'; lg.clearRect(0, 0, N, N); lg.save(); lg.setTransform(u * z, 0, 0, u * z, N / 2, N / 2); draw(lg); lg.restore();
  if (gl.isContextLost()) { dead = true; return false; }
  gl.viewport(0, 0, N, N); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, layer); gl.generateMipmap(gl.TEXTURE_2D); gl.uniform2f(U.px, 1 / N, 1 / N); gl.uniform1f(U.k, k); gl.uniform1f(U.pw, 0.55); gl.uniform2f(U.at, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3); paintSkins(N, N);
  g.drawImage(cv, -N / 2 / (u * z), -N / 2 / (u * z), N / (u * z), N / (u * z)); return true;
}
return { start, finish, sprite, addSkin, dead: () => dead, on: g => g === lg };
}
const river = makeLight(); let small = null;
export const mobLayer = g => mobLightOn() ? river.start(g) : null, mobLight = g => river.finish(g);
export const lightSprite = (g, r, draw) => (small ||= makeLight()).sprite(g, r, draw);
export function skin(g, ...a) { if (river.on(g)) river.addSkin(g, ...a); else if (small?.on(g)) small.addSkin(g, ...a); }
