// 🐦 The cardinal of the Michigan view (scenes-chill.js, a recipe with bird: 1). It circles your boat, behind it and in front of it.
// Once the menus have faded and the view has been clear for 10 seconds it notices you, flies up to the screen as if it
// were a window, looks in, pecks at the glass and flies off again; after that every couple of minutes. Touch the screen and it takes fright.
import { sfx } from '../audio/sound.js';
const { sin, cos, PI, abs, max, min } = Math, TAU = PI * 2;
const ell = (g, c, x, y, rx, ry = rx, a = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, a, 0, TAU); g.fill(); };
const grad = (g, x1, y1, x2, y2, ...stops) => { const q = g.createLinearGradient(x1, y1, x2, y2); stops.forEach((c, i) => q.addColorStop(i / (stops.length - 1), c)); return q; };
const ease = k => { k = max(0, min(1, k)); return k * k * (3 - 2 * k); }, mix = (a, b, k) => a + (b - a) * k;
const RED = '#e0202e', LIGHT = '#ff5a48', DARK = '#8c0e20', EDGE = '#4e0814', MASK = '#17101a';

/* ---------- from the side, beak to the right, about 60 units long ---------- */
// flap: -1 = wings down, 1 = wings up
function sideView(g, flap) {
  g.lineJoin = 'round'; g.lineCap = 'round'; const wing = (near, c1, c2) => { g.save(); g.translate(near ? -1 : 3, -4); g.rotate(near ? 0 : 0.12); const h = -flap * 25; g.fillStyle = grad(g, 0, 0, -12, h, c1, c2); g.strokeStyle = EDGE; g.lineWidth = 0.9; g.beginPath(); g.moveTo(8, 1); g.quadraticCurveTo(6, h * 0.6, -4, h); g.quadraticCurveTo(-9, h * 0.93, -11, h * 0.8); g.quadraticCurveTo(-15, h * 0.78, -16, h * 0.58); g.quadraticCurveTo(-19, h * 0.5, -18, h * 0.32); g.quadraticCurveTo(-16, 3, -8, 4); g.closePath(); g.fill(); g.stroke(); g.strokeStyle = 'rgba(70,6,18,.55)'; g.lineWidth = 0.7; for (const k of [0.8, 0.58, 0.34]) { g.beginPath(); g.moveTo(3, h * 0.12); g.quadraticCurveTo(-3, h * k * 0.6, -14 + (0.8 - k) * -5, h * k); g.stroke(); } g.restore(); };
  wing(false, '#b0162a', DARK);
  g.fillStyle = grad(g, -14, 0, -38, 4, '#c81c2c', DARK); g.strokeStyle = EDGE; g.lineWidth = 0.9; g.beginPath(); g.moveTo(-12, -3); g.lineTo(-37, -1.5); g.lineTo(-39, 2); g.lineTo(-36.5, 4.6); g.lineTo(-11, 5); g.closePath(); g.fill(); g.stroke(); // tail
  g.fillStyle = grad(g, 0, -10, 0, 11, LIGHT, RED, '#a81226'); g.beginPath(); g.moveTo(-16, 1); g.bezierCurveTo(-10, -9, 4, -11, 11, -9); g.lineTo(9.6, -21); g.quadraticCurveTo(17, -17.5, 21, -11); g.quadraticCurveTo(24.4, -5, 20, 0); g.bezierCurveTo(14, 9, 0, 12, -16, 5); g.closePath(); g.fill(); g.stroke(); // body, head and crest
  g.fillStyle = MASK; g.beginPath(); g.moveTo(19.4, -9.6); g.quadraticCurveTo(24, -7.6, 23.4, -2.6); g.quadraticCurveTo(20.4, 1, 17.4, -1.6); g.quadraticCurveTo(18.8, -5, 17.6, -7.4); g.closePath(); g.fill();
  g.fillStyle = grad(g, 20, -8, 30, -2, '#ffa052', '#e8501e'); g.strokeStyle = '#8a2a0c'; g.lineWidth = 0.7; g.beginPath(); g.moveTo(21, -8.4); g.quadraticCurveTo(27.6, -8, 30, -3.6); g.quadraticCurveTo(26, -1.4, 21.6, -2); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.moveTo(21.6, -4.8); g.lineTo(29.6, -3.8); g.stroke();
  ell(g, '#120c10', 16.6, -8.8, 1.8); ell(g, '#ffffff', 17.1, -9.5, 0.6); wing(true, LIGHT, '#b0162a');
}

/* ---------- face to face, about 100 units tall ---------- */
// flap as above; tilt: how far the head leans; look: which way it peers (-1 to 1); peck: 0 to 1, the beak against the glass; shut: a blink
function frontView(g, flap, { tilt = 0, look = 0, peck = 0, shut = false, feet = 0 }) {
  g.lineJoin = 'round'; g.lineCap = 'round'; g.save(); g.translate(0, 26); g.rotate(-look * 0.06); // tail
  for (const [a, c] of [[-0.24, DARK], [0.24, DARK], [-0.12, '#a81428'], [0.12, '#a81428'], [0, '#c41c30']]) { g.save(); g.rotate(a); g.fillStyle = c; g.strokeStyle = EDGE; g.lineWidth = 1.1; g.beginPath(); g.moveTo(-5, 0); g.lineTo(-6, 41); g.quadraticCurveTo(0, 47, 6, 41); g.lineTo(5, 0); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.moveTo(0, 6); g.lineTo(0, 42); g.stroke(); g.restore(); } g.restore();
  for (const s of [-1, 1]) { // wings: long flight feathers under two rows of short ones
    g.save(); g.translate(s * 15, -9); g.scale(s, 1); g.rotate(-flap * 0.62 - 0.08);
    for (let i = 0; i < 8; i++) { const a = 1.08 - i * 0.165, l = 45 + i * 3.4 - (i > 5 ? (i - 5) * 3 : 0); g.save(); g.rotate(a); g.fillStyle = grad(g, 0, 0, l, 0, '#d02234', '#9a1226', '#5a1822'); g.strokeStyle = EDGE; g.lineWidth = 1; g.beginPath(); g.moveTo(4, -4); g.quadraticCurveTo(l * 0.7, -8, l, -1.4); g.quadraticCurveTo(l * 0.7, 6.4, 4, 4); g.closePath(); g.fill(); g.stroke(); g.strokeStyle = 'rgba(255,150,140,.35)'; g.lineWidth = 0.7; g.beginPath(); g.moveTo(10, 0); g.lineTo(l - 5, -1); g.stroke(); g.restore(); }
    for (const [n, l, c] of [[7, 30, '#dc2836'], [6, 18, '#f23c3c']]) for (let i = 0; i < n; i++) { g.save(); g.rotate(1.02 - i * (1.1 / (n - 1))); g.fillStyle = c; g.strokeStyle = 'rgba(90,8,22,.8)'; g.lineWidth = 0.8; g.beginPath(); g.ellipse(l * 0.6, 0, l * 0.5, 4.6, 0, 0, TAU); g.fill(); g.stroke(); g.restore(); } g.restore();
  }
  const body = () => { g.beginPath(); g.moveTo(0, -30); g.bezierCurveTo(19, -28, 26, -6, 23, 10); g.bezierCurveTo(20, 29, 9, 36, 0, 36); g.bezierCurveTo(-9, 36, -20, 29, -23, 10); g.bezierCurveTo(-26, -6, -19, -28, 0, -30); g.closePath(); };
  body(); g.fillStyle = grad(g, -14, -30, 14, 36, LIGHT, RED, '#9c1024'); g.fill(); g.strokeStyle = EDGE; g.lineWidth = 1.3; g.stroke(); g.save(); g.clip(); ell(g, 'rgba(255,140,110,.34)', -2, 8, 14, 20); for (let r = 0; r < 8; r++) for (let i = -4; i <= 4; i++) { const x = (i + (r % 2) * 0.5) * 6.2, y = -8 + r * 5.6; g.strokeStyle = r % 2 ? 'rgba(120,8,26,.5)' : 'rgba(255,150,130,.45)'; g.lineWidth = 0.9; g.beginPath(); g.moveTo(x - 2.4, y); g.quadraticCurveTo(x, y + 3.8, x + 2.4, y); g.stroke(); } g.restore();
  if (feet > 0) for (const s of [-1, 1]) { g.save(); g.globalAlpha *= feet; g.translate(s * 13, 35); g.strokeStyle = '#7a4438'; g.lineWidth = 3; g.beginPath(); g.moveTo(-s * 2, -7); g.lineTo(0, 0); g.stroke(); for (const a of [-2.3, -1.57, -0.84, 1.57]) { const l = a > 1 ? 6 : 9.6; g.strokeStyle = '#7a4438'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 0); g.lineTo(cos(a) * l, sin(a) * l); g.stroke(); g.strokeStyle = '#c88a78'; g.lineWidth = 1.5; g.stroke(); ell(g, '#d89a88', cos(a) * l, sin(a) * l, 1.9); } g.restore(); } // toes flat on the glass
  // the head: it leans, peers and strikes
  g.save(); g.translate(look * 3, -31 + peck * 7); g.rotate(tilt); const k = 1 + peck * 0.17; g.scale(k, k);
  const head = () => { g.beginPath(); g.moveTo(-3 + look * 2, -47); g.quadraticCurveTo(5, -36, 10, -23); g.bezierCurveTo(22, -18, 25.4, -5, 22, 5); g.bezierCurveTo(18, 16, 9, 19, 0, 19); g.bezierCurveTo(-9, 19, -18, 16, -22, 5); g.bezierCurveTo(-25.4, -5, -22, -18, -11, -23); g.quadraticCurveTo(-8, -36, -3 + look * 2, -47); g.closePath(); };
  head(); g.fillStyle = grad(g, -12, -40, 12, 20, '#ff6a50', RED, '#b41428'); g.fill(); g.strokeStyle = EDGE; g.lineWidth = 1.3; g.stroke(); g.strokeStyle = 'rgba(120,8,26,.6)'; g.lineWidth = 1; for (const x of [-4, 0, 4]) { g.beginPath(); g.moveTo(x, -20); g.quadraticCurveTo(x * 0.8, -30, look * 2 - 2 + x * 0.25, -39); g.stroke(); }
  const fx = look * 5; g.fillStyle = MASK; g.beginPath(); g.moveTo(fx - 11.6, -4); g.quadraticCurveTo(fx - 6, -9.6, fx, -8.4); g.quadraticCurveTo(fx + 6, -9.6, fx + 11.6, -4); g.quadraticCurveTo(fx + 12.4, 9, fx, 16.6); g.quadraticCurveTo(fx - 12.4, 9, fx - 11.6, -4); g.fill();
  for (const s of [-1, 1]) { const x = s * 14 + look * 4.4, y = -6, w = 4.5 * (1 - 0.3 * max(0, look * s)); if (shut) { g.strokeStyle = '#2a0a12'; g.lineWidth = 1.8; g.beginPath(); g.moveTo(x - w, y); g.quadraticCurveTo(x, y + 2.6, x + w, y); g.stroke(); } else { ell(g, '#5a0a18', x, y, w + 1.1, 5.7); ell(g, grad(g, x, y - 5, x, y + 5, '#1a0e10', '#5a2c1c'), x, y, w, 4.7); ell(g, '#0a0608', x + look, y, w * 0.66, 3.2); ell(g, '#ffffff', x - 1.4, y - 1.9, 1.5, 1.6); ell(g, 'rgba(255,255,255,.6)', x + 1.5, y + 1.8, 0.7); } }
  g.save(); g.translate(fx * 1.25, 2.6 + peck * 1.6); g.scale(1 + peck * 0.34, 1 + peck * 0.22); g.strokeStyle = '#8a2a0c'; g.lineWidth = 1.1; g.fillStyle = grad(g, 0, -8, 0, 9, '#ffb066', '#ff7a32', '#d84818'); g.beginPath(); g.moveTo(-7.4, -1.4); g.quadraticCurveTo(-5, -7.6, 0, -8); g.quadraticCurveTo(5, -7.6, 7.4, -1.4); g.quadraticCurveTo(5, 6.6, 0, 8.6); g.quadraticCurveTo(-5, 6.6, -7.4, -1.4); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-7, -0.6); g.quadraticCurveTo(0, 5.4, 7, -0.6); g.stroke(); ell(g, 'rgba(255,240,214,.85)', -1.4, -4, 2, 1.4, -0.3); for (const s of [-1, 1]) ell(g, '#7a2a10', s * 2.8, -4.6, 0.7, 0.5); g.restore(); g.restore();
}

/* ---------- what it's up to ---------- */
const FIRST = 10, AGAIN = 120, COME = 1.5, STAY = 6.9, GO = 1.3, PECKS = [1.75, 2.0, 2.25, 3.65, 3.9, 5.25, 5.45, 5.65, 5.85]; // seconds
const B = { mode: 'fly', at: 0, a: 2.2, t: 0, clear: 0, due: 0, met: false, x: 0, y: 0, marks: [], fog: 0, gx: 0, gy: 0, fluff: null };
const orbit = (W, H, a) => ({ x: W * (0.5 + 0.43 * cos(a) + 0.03 * sin(a * 2.7)), y: H * (0.27 + 0.1 * sin(a * 1.7) + 0.035 * sin(a * 4.3)), z: sin(a), s: H * 0.0021 * (1 + 0.34 * sin(a)) });
const go = mode => { B.mode = mode; B.at = 0; };
function live(E) {
  const { W, H, T } = E, gap = T - B.t; B.t = T; if (gap < 0 || gap > 3) { go('fly'); B.clear = 0; B.met = false; B.marks = []; B.fog = 0; B.fluff = null; } const dt = gap < 0 ? 0 : min(0.1, gap), was = B.at; B.at += dt; B.clear = E.clear ? B.clear + dt : 0; // (a long gap: you've just come to this view)
  if (B.mode !== 'glass') B.a += dt * 0.5;
  if (B.mode === 'fly' && (B.met ? T > B.due && B.clear > 3 : B.clear > FIRST - COME)) { go('come'); B.gx = W * (Math.random() < 0.5 ? 0.3 : 0.7); B.gy = H * 0.5; B.from = orbit(W, H, B.a); }
  else if (B.mode === 'come' && B.at > COME) go('glass'); else if (B.mode === 'glass' && B.at > STAY) leave(T, H); else if (B.mode === 'go' && B.at > GO) go('fly');
  if (!E.clear && (B.mode === 'come' || B.mode === 'glass')) leave(T, H);
  if (B.mode === 'glass') { B.fog = min(1, B.fog + dt * 0.4); PECKS.forEach((p, i) => { if (was < p && B.at >= p) { B.marks.push({ x: (i * 37 % 11 - 5) * 0.8, y: (i * 53 % 7 - 3) * 0.8, t: T }); sfx.glass?.(); } }); } else B.fog = max(0, B.fog - dt * 0.3);
}
function leave(T, H) { go('go'); B.met = true; B.due = T + AGAIN * (0.9 + Math.random() * 0.25); B.fluff = { t: T, s: H * 0.0048 }; sfx.cardinal?.(); }
// call it twice a picture: back = true before your boat is painted, false after everything else
export function cardinal(E, back) {
  const { g, W, H, T } = E; if (back && E.live) live(E); const mode = E.live ? B.mode : 'fly', o = orbit(W, H, E.live ? B.a : 1.1), beat = sin(T * 17);
  g.save(); if (mode === 'fly') { if ((o.z < 0) === back) flying(g, o, E.live ? B.a : 1.1, T); g.restore(); if (!back && E.live) onGlass(E); return; } if (back) { g.restore(); return; }
  const S = H * 0.0053, hover = sin(T * 5) * H * 0.006;
  if (mode === 'glass') { const t = B.at; let peck = 0; for (const p of PECKS) peck = max(peck, 1 - abs(t - p) / 0.1); peck = ease(peck); const look = t < 0.85 ? -0.8 * ease(t / 0.3) : t < 1.55 ? mix(-0.8, 0.8, ease((t - 0.85) / 0.25)) : t < 2.45 ? 0 : t < 3.4 ? 0.7 * ease((t - 2.45) / 0.25) : t < 4.1 ? 0 : t < 5 ? -0.75 * ease((t - 4.1) / 0.25) : t > 6.1 ? 0.5 * ease((t - 6.1) / 0.3) : 0; g.translate(B.gx, B.gy + hover); g.scale(S, S); frontView(g, beat * 0.8, { look, tilt: look * 0.36, peck, feet: 1, shut: (t > 0.62 && t < 0.72) || (t > 4.55 && t < 4.66) }); }
  else { // on the way in it turns to face you; on the way out it wheels round and shrinks away
    const inward = mode === 'come', k = inward ? ease(B.at / COME) : 1 - ease(B.at / GO), p = inward ? B.from : o, near = k * k, x = mix(p.x, B.gx, k), y = mix(p.y, B.gy, k) - sin(k * PI) * H * 0.07, turn = inward ? k / 0.4 : k > 0.72 ? 1 + (k - 0.72) : k / 0.72;
    g.translate(x, y + hover * k); const s = mix(p.s * 0.62, S, near); if (turn >= 1) { g.scale(s * min(1, 0.4 + (turn - 1) * 2.4), s); g.rotate((B.gx - p.x) / W * (1 - k) * 0.8); frontView(g, beat, { feet: max(0, k * 5 - 4), look: inward ? 0 : 0.6 }); } else { const f = mix(p.s, S * 1.5, near); g.scale((inward ? (B.gx > p.x ? 1 : -1) : p.x > B.gx ? 1 : -1) * f * max(0.25, inward ? 1 - turn * 0.6 : 1), f); g.rotate(-0.12); sideView(g, beat); }
  }
  g.restore(); onGlass(E);
}
function flying(g, o, a, T) { const q = orbit(1000, 1000, a + 0.04), p = orbit(1000, 1000, a), dir = q.x > p.x ? 1 : -1, rest = sin(T * 1.9) > 0.55; g.translate(o.x, o.y + (rest ? 0 : sin(T * 1.9) * o.s * 5)); g.scale(dir * o.s * max(0.45, min(1, abs(q.x - p.x) / 9)), o.s); g.rotate(max(-0.5, min(0.5, (q.y - p.y) / 24))); sideView(g, rest ? 0.12 : sin(T * 19)); }
// what it does to the glass: a shine, its breath, the marks of its beak, and a feather it leaves behind
function onGlass({ g, H, T }) {
  const S = H * 0.0053, bx = B.gx, by = B.gy - 27 * S; g.save(); if (B.fog > 0.01) { g.fillStyle = `rgba(255,255,255,${0.1 * B.fog})`; for (const [x, w] of [[-0.42, 0.1], [-0.25, 0.035]]) { g.beginPath(); g.moveTo(bx + H * (x + 0.3), by - H * 0.42); g.lineTo(bx + H * (x + 0.3 + w), by - H * 0.42); g.lineTo(bx + H * (x - 0.1 + w), by + H * 0.6); g.lineTo(bx + H * (x - 0.1), by + H * 0.6); g.fill(); }
    const r = 34 * S * (0.6 + 0.4 * B.fog), q = g.createRadialGradient(bx, by + 16 * S, 0, bx, by + 16 * S, r); q.addColorStop(0, `rgba(240,250,255,${0.4 * B.fog})`); q.addColorStop(0.6, `rgba(236,248,255,${0.26 * B.fog})`); q.addColorStop(1, 'rgba(236,248,255,0)'); g.fillStyle = q; g.fillRect(bx - r, by + 16 * S - r, r * 2, r * 2); }
  B.marks = B.marks.filter(m => T - m.t < 9); for (const m of B.marks) { const age = T - m.t, x = bx + m.x * S, y = by + (m.y + 4) * S; if (age < 0.4) { g.strokeStyle = `rgba(255,255,255,${0.95 * (1 - age / 0.4)})`; g.lineWidth = 0.7 * S; for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + m.x, r1 = (12 + age * 34) * S, r2 = r1 + 6 * S * (1 - age / 0.4); g.beginPath(); g.moveTo(x + cos(a) * r1, y + sin(a) * r1); g.lineTo(x + cos(a) * r2, y + sin(a) * r2); g.stroke(); } }
    g.strokeStyle = `rgba(255,255,255,${0.9 * min(1, (9 - age) / 3)})`; g.lineWidth = 0.42 * S; g.beginPath(); for (let i = 0; i < 4; i++) { const a = i * PI / 2 + m.y; g.moveTo(x + cos(a) * 0.5 * S, y + sin(a) * 0.5 * S); g.lineTo(x + cos(a) * 1.9 * S, y + sin(a) * 1.9 * S); } g.stroke(); }
  if (B.fluff) { const age = T - B.fluff.t; if (age > 6 || age < 0) B.fluff = null; else { g.translate(bx + (sin(age * 2.1) * 16 + age * -5) * S, B.gy + (4 + age * 17) * S); g.rotate(sin(age * 2.1 + 1) * 0.8); g.scale(B.fluff.s, B.fluff.s); g.globalAlpha = min(1, (6 - age) / 1.4); g.fillStyle = grad(g, -9, 0, 9, 0, '#ffb0a0', RED, '#a01226'); g.strokeStyle = EDGE; g.lineWidth = 0.7; g.beginPath(); g.moveTo(-10, 0); g.quadraticCurveTo(-1, -6.4, 11, -0.6); g.quadraticCurveTo(0, 5.4, -10, 0); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-14, 0.8); g.quadraticCurveTo(0, -0.6, 10, -0.6); g.stroke(); } } g.restore();
}
export const birdTest = B; // (for the test scripts)
