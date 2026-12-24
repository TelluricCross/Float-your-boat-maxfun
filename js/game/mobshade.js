// 🐉 Lighting for everything on the river that isn't your boat: rocks, logs, creatures, ships, villains, coins.
// They are drawn as flat shapes onto a see-through layer; the graphics chip then lights the whole layer in one go:
// rounded bodies, details that stand out, a glint on top, light bouncing up off the water, and a soft shadow below.
// The cost is the same for one mob or thirty. If it can't run, render.js draws them flat, straight onto the picture.
import { WATER, waterOn } from './water.js';

let layer = null, lg = null, cv = null, gl = null, prog = null, U = null, tex = null, dead = false;
export const mobLightOn = () => !dead && waterOn() && WATER.level === 0; // (the first thing to go when the phone is slow, see water.js)

const VS = `#version 300 es
in vec2 a; out vec2 uv; void main() { uv = a * .5 + .5; gl_Position = vec4(a, 0., 1.); }`;
const FS = `#version 300 es
precision highp float;
in vec2 uv; out vec4 o; uniform sampler2D t; uniform vec2 px; uniform float k; uniform vec2 at; // at: where the picture is in the world, so skin texture stays put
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
  vec3 s = col * (1. + clamp(lit, -.7, .62) * .8 + grain * .2);
  s += vec3(1., .97, .9) * smoothstep(.42, 1.1, lit) * .3;                     // the glint
  s += vec3(.10, .24, .32) * smoothstep(.35, 1., -lit) * .42;                  // light coming back up off the water
  s = mix(vec3(dot(s, vec3(.3, .55, .15))), s, 1.08);                           // a touch richer
  col = mix(col, clamp(s, 0., 1.), solid);
  o = vec4(col * c.a, c.a);
}`;

function init() {
  try {
    cv = document.createElement('canvas'); cv.addEventListener('webglcontextlost', e => { e.preventDefault(); gl = null; dead = true; });
    gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false }); if (!gl) { dead = true; return; }
    prog = gl.createProgram();
    for (const [ty, src] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const s = gl.createShader(ty); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error('mob light: ' + gl.getShaderInfoLog(s)); gl.attachShader(prog, s); }
    gl.bindAttribLocation(prog, 0, 'a'); gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
    gl.useProgram(prog); U = { px: gl.getUniformLocation(prog, 'px'), k: gl.getUniformLocation(prog, 'k'), at: gl.getUniformLocation(prog, 'at') };
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.clearColor(0, 0, 0, 0); gl.disable(gl.BLEND);
  } catch (e) { console.warn(e); gl = null; dead = true; }
}

// Start a layer the size of the picture, lined up with it. Returns its drawing context, or null to draw flat.
export function mobLayer(g) {
  if (!mobLightOn()) return null; if (!gl) { init(); if (!gl) return null; }
  const { width: w, height: h } = g.canvas;
  if (!layer) { layer = document.createElement('canvas'); lg = layer.getContext('2d'); }
  if (layer.width !== w || layer.height !== h) { layer.width = w; layer.height = h; }
  lg.save(); lg.setTransform(1, 0, 0, 1, 0, 0); lg.globalAlpha = 1; lg.globalCompositeOperation = 'source-over'; lg.clearRect(0, 0, w, h); lg.setTransform(g.getTransform()); return lg;
}
// Light the layer and lay it over the picture
export function mobLight(g) {
  const T = g.getTransform(), hk = 1080 / layer.height, ox = (-T.e * hk) % 4000, oy = (-T.f * hk + 1080) % 4000;
  lg.restore(); const w = layer.width, h = layer.height;
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  let src = cv;
  if (gl && !gl.isContextLost()) {
    gl.viewport(0, 0, w, h); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, layer); gl.generateMipmap(gl.TEXTURE_2D);
    gl.uniform2f(U.px, 1 / w, 1 / h); gl.uniform1f(U.k, h / 1080); gl.uniform2f(U.at, ox, oy); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3);
  } else src = layer;
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.drawImage(src, 0, 0); g.restore();
}
