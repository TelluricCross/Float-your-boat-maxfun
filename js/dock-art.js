// ⚓ Everything drawn in the harbor: the shore, the water and its special places, buildings, gear, and every catch.
// The map is measured in units: one square is U (60) of them, and 0,0 is the top left square of water.
import { BY_ID, COLS, ROWS, PLACES } from './dock.js';

export const U = 60, LAND = 5 * U, MW = COLS * U, MH = ROWS * U; // LAND: how far the beach goes left of the water

const TAU = Math.PI * 2, hash = n => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
const mix = (a, b, k) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * k))})`; };
export const rgba = (h, a) => { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };
const ell = (g, x, y, a, b, rot = 0) => { g.beginPath(); g.ellipse(x, y, a, b, rot, 0, TAU); };
const line = (g, pts, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };
const eye = (g, x, y, r = 2.3) => { g.fillStyle = '#fff'; ell(g, x, y, r, r); g.fill(); g.fillStyle = '#14202c'; ell(g, x + r * 0.25, y, r * 0.55, r * 0.6); g.fill(); };

/* ---------- the catch: drawn facing right, about 44 across, centred on 0,0 ---------- */
const LOOK = {
  fish(g, f, t, w) {
    const L = 16, H = f.tall ? 11 : f.slim ? 5.6 : 8;
    g.fillStyle = f.fin; g.beginPath(); g.moveTo(-L + 3, 0); g.quadraticCurveTo(-L - 4, -2 + w, -L - 8, -H * 0.95 + w * 2); g.quadraticCurveTo(-L - 5, w, -L - 8, H * 0.95 + w * 2); g.quadraticCurveTo(-L - 4, 2 + w, -L + 3, 0); g.fill();
    g.beginPath(); g.moveTo(-8, -H * 0.7); g.quadraticCurveTo(-3, -H - 6, 6, -H * 0.8); g.fill(); g.beginPath(); g.moveTo(-6, H * 0.7); g.quadraticCurveTo(-4, H + 5, 2, H * 0.85); g.fill();
    const G = g.createLinearGradient(0, -H, 0, H); G.addColorStop(0, mix(f.body, '#0a2030', 0.25)); G.addColorStop(0.45, f.body); G.addColorStop(1, mix(f.body, '#ffffff', 0.65));
    const shape = () => { g.beginPath(); g.moveTo(L + 2, 0.5); g.quadraticCurveTo(8, -H * 1.12, -4, -H * 0.85); g.quadraticCurveTo(-12, -H * 0.5, -L, 0); g.quadraticCurveTo(-12, H * 0.6, -4, H * 0.9); g.quadraticCurveTo(9, H * 1.05, L + 2, 0.5); };
    shape(); g.fillStyle = G; g.fill();
    if (f.stripes || f.spots) { g.save(); shape(); g.clip(); if (f.stripes) for (let i = 0; i < 5; i++) line(g, [[-9 + i * 4.4, -H], [-10.5 + i * 4.4, H * 0.15]], 1.7, rgba(f.stripes, 0.75)); else { g.fillStyle = rgba(f.spots, 0.85); for (let i = 0; i < 9; i++) { ell(g, -11 + hash(i) * 19, -H * 0.7 + hash(i + 9) * H, 1 + hash(i + 3), 1 + hash(i + 3)); g.fill(); } } g.restore(); }
    line(g, [[8, -H * 0.45], [6.6, 0.5], [8, H * 0.45]], 1, rgba('#0a2030', 0.35)); g.fillStyle = rgba(f.fin[0] === '#' ? f.fin : '#888888', 0.9); g.beginPath(); g.moveTo(4, 1.5); g.lineTo(-3, 4.5 + w); g.lineTo(-1, 0.5); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-8, -H * 0.42); g.quadraticCurveTo(0, -H * 0.72, 7, -H * 0.5); g.stroke();
    if (f.wings) { g.fillStyle = rgba('#e8f4ff', 0.85); g.beginPath(); g.moveTo(5, -3); g.lineTo(-10, -17 + w * 2); g.lineTo(-4, -2); g.fill(); g.strokeStyle = f.body; g.lineWidth = 0.8; g.stroke(); }
    if (f.bill) line(g, [[L, 0], [L + 14, -1]], 2, f.fin); if (f.whiskers) { line(g, [[L, 2], [L + 6, 5 + w]], 1, f.fin); line(g, [[L, 1], [L + 7, 1 - w]], 1, f.fin); }
    eye(g, 11, -H * 0.2);
  },
  eel(g, f, t) {
    const P = Array.from({ length: 13 }, (_, i) => [-22 + i * 3.6, Math.sin(i * 0.75 - t * 5) * 5 * (1 - i / 22)]);
    line(g, P, 8, mix(f.fin, '#0a2030', 0.2)); if (f.mane) line(g, P.map(([x, y]) => [x, y - 4.5]), 3, f.mane); line(g, P, 6, f.body); line(g, P.slice(2).map(([x, y]) => [x, y - 1.2]), 1.4, 'rgba(255,255,255,.5)'); eye(g, P[12][0], P[12][1] - 1, 1.8);
  },
  crab(g, f, t) {
    const L = f.legs || 1, w = Math.sin(t * 4) * 1.2;
    for (const s of [-1, 1]) { for (let i = 0; i < 3; i++) line(g, [[s * 9, 1 + i * 3], [s * (14 + 3 * L), -3 * L + i * 5 + w * (i - 1)], [s * (15 + 6 * L), 5 + i * 5 * L]], 2.2, f.fin); line(g, [[s * 9, -4], [s * 14, -9], [s * 11, -13]], 3, f.fin); g.fillStyle = f.body; g.save(); g.translate(s * 10.5, -15); g.rotate(s * 0.5); g.beginPath(); g.arc(0, 0, 5, -1.1, 4.2); g.lineTo(0, 0); g.fill(); g.restore(); }
    const G = g.createLinearGradient(0, -9, 0, 9); G.addColorStop(0, mix(f.body, '#ffffff', 0.35)); G.addColorStop(1, mix(f.body, '#200800', 0.25)); g.fillStyle = G; ell(g, 0, 1, 12, 8.6); g.fill();
    g.fillStyle = 'rgba(255,255,255,.35)'; ell(g, -3, -3, 5, 2); g.fill(); line(g, [[-4, -6], [-4.5, -10]], 1.4, f.fin); line(g, [[4, -6], [4.5, -10]], 1.4, f.fin); eye(g, -4.5, -10.5, 2); eye(g, 4.5, -10.5, 2);
  },
  hermit(g, f, t) {
    for (const s of [0, 1, 2]) line(g, [[4, 4], [10 + s * 2, 8 - s * 2], [13 + s * 2, 11 - s]], 2, f.fin); g.fillStyle = f.body; ell(g, 9, 3, 6, 5); g.fill(); g.beginPath(); g.arc(16, 0, 4.4, -0.9, 4); g.lineTo(16, 0); g.fill();
    const G = g.createRadialGradient(-7, -6, 1, -4, -1, 16); G.addColorStop(0, '#fff2dc'); G.addColorStop(0.6, '#e8b88a'); G.addColorStop(1, '#a8683a'); g.fillStyle = G; ell(g, -3, -2, 12.5, 11); g.fill(); g.strokeStyle = 'rgba(120,60,30,.6)'; g.lineWidth = 1.5; g.beginPath(); for (let a = 0; a < 11; a += 0.3) { const r = 11 - a; g.lineTo(-3 + Math.cos(a) * r, -2 + Math.sin(a) * r * 0.88); } g.stroke(); eye(g, 11, -3, 1.8); eye(g, 14.5, -4, 1.8);
  },
  lobster(g, f, t) {
    const w = Math.sin(t * 4); g.fillStyle = f.fin; for (const a of [-0.6, 0, 0.6]) { g.save(); g.translate(-18, 0); g.rotate(a); ell(g, -4, 0, 5, 2.6); g.fill(); g.restore(); }
    for (let i = 0; i < 5; i++) { g.fillStyle = i % 2 ? f.body : mix(f.body, '#ffffff', 0.18); ell(g, -16 + i * 3.8, 0, 3.6, 4 + i * 0.55); g.fill(); }
    for (const s of [-1, 1]) { for (let i = 0; i < 3; i++) line(g, [[2 + i * 3, s * 5], [i * 3.4, s * (10 + w)]], 1.4, f.fin); line(g, [[9, s * 4], [14, s * 9], [18, s * 8]], 2.4, f.fin); g.fillStyle = f.body; g.save(); g.translate(20, s * 7.5); g.rotate(-s * 0.2); g.beginPath(); g.ellipse(0, 0, 6.4, 3.8, 0, 0.35, TAU - 0.35); g.lineTo(0, 0); g.fill(); g.restore(); line(g, [[12, s * 1.5], [24, s * (2.5 + w * 0.6)]], 0.9, f.fin); }
    g.fillStyle = f.body; ell(g, 6, 0, 8.5, 6); g.fill(); g.fillStyle = 'rgba(255,255,255,.3)'; ell(g, 5, -2.4, 5, 1.5); g.fill(); eye(g, 12, -2.6, 1.6); eye(g, 12, 2.6, 1.6);
  },
  squid(g, f, t) {
    for (let i = 0; i < 6; i++) { const y = -5 + i * 2; line(g, [[4, y * 0.7], [11, y * 1.3 + Math.sin(t * 5 + i) * 2], [20 + (i % 2) * 4, y * 1.6 + Math.sin(t * 5 + i + 1) * 3.4]], 2, i % 2 ? f.body : f.fin); }
    g.fillStyle = f.fin; g.beginPath(); g.moveTo(-23, 0); g.lineTo(-12, -10); g.lineTo(-9, 0); g.lineTo(-12, 10); g.fill(); const G = g.createLinearGradient(0, -8, 0, 8); G.addColorStop(0, mix(f.body, '#ffffff', 0.4)); G.addColorStop(1, mix(f.body, '#200010', 0.2)); g.fillStyle = G; g.beginPath(); g.moveTo(-22, 0); g.quadraticCurveTo(-8, -10, 5, -6); g.quadraticCurveTo(9, 0, 5, 6); g.quadraticCurveTo(-8, 10, -22, 0); g.fill(); eye(g, 3, -3, 2.4); eye(g, 3, 3, 2.4);
  },
  ray(g, f, t) {
    const w = Math.sin(t * 3) * 4; line(g, [[-12, 0], [-24, w * 0.6], [-33, w]], 1.8, f.fin); const G = g.createLinearGradient(0, -20, 0, 20); G.addColorStop(0, f.fin); G.addColorStop(0.5, mix(f.body, '#ffffff', 0.22)); G.addColorStop(1, f.fin); g.fillStyle = G;
    g.beginPath(); g.moveTo(15, -4); g.quadraticCurveTo(6, -9, -3, -21 - w); g.quadraticCurveTo(-7, -9, -14, 0); g.quadraticCurveTo(-7, 9, -3, 21 + w); g.quadraticCurveTo(6, 9, 15, 4); g.closePath(); g.fill(); line(g, [[14, -4], [20, -5]], 2.6, f.fin); line(g, [[14, 4], [20, 5]], 2.6, f.fin); g.fillStyle = 'rgba(255,255,255,.35)'; for (const s of [-1, 1]) { ell(g, 1, s * 5, 4, 1.8, s * 0.5); g.fill(); } eye(g, 12, -5.4, 1.7); eye(g, 12, 5.4, 1.7);
  },
  star(g, f, t) {
    g.rotate(Math.sin(t) * 0.12); for (const [k, c] of [[1, f.fin], [0.86, f.body]]) { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * TAU / 10 - Math.PI / 2, r = (i % 2 ? 7.5 : 17) * k; if (i) g.quadraticCurveTo(Math.cos(a - 0.31) * r * (i % 2 ? 1.35 : 0.98), Math.sin(a - 0.31) * r * (i % 2 ? 1.35 : 0.98), Math.cos(a) * r, Math.sin(a) * r); else g.moveTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); } g.fillStyle = 'rgba(255,240,200,.8)'; for (let i = 0; i < 5; i++) for (const r of [4, 8, 11.5]) { const a = i * TAU / 5 - Math.PI / 2; ell(g, Math.cos(a) * r, Math.sin(a) * r, 1.1, 1.1); g.fill(); } eye(g, -2.6, -1.5, 1.8); eye(g, 2.8, -1.5, 1.8);
  },
  octo(g, f, t) {
    for (let i = 0; i < 6; i++) { const x = -11 + i * 4.4, w = Math.sin(t * 3 + i) * 3; line(g, [[x * 0.7, 3], [x, 9], [x * 1.25 + w, 15], [x * 1.3 + w + (i < 3 ? -4 : 4), 17]], 3.6, i % 2 ? f.body : f.fin); } const G = g.createRadialGradient(-3, -9, 1, 0, -4, 15); G.addColorStop(0, mix(f.body, '#ffffff', 0.5)); G.addColorStop(1, f.body); g.fillStyle = G; ell(g, 0, -5, 12, 12.5); g.fill(); g.fillStyle = rgba(f.fin[0] === '#' ? f.fin : '#884455', 0.5); for (let i = 0; i < 4; i++) { ell(g, -6 + hash(i) * 12, -14 + hash(i + 4) * 6, 1.4, 1.1); g.fill(); } eye(g, -4, -2, 2.8); eye(g, 4, -2, 2.8);
  },
  horse(g, f, t) {
    const w = Math.sin(t * 2) * 1.5; g.translate(-2, w); line(g, [[2, -8], [-2, -1], [-1, 6], [3, 11], [1, 16], [-3, 15], [-3, 12]], 6, f.fin); line(g, [[2, -8], [-2, -1], [-1, 6], [3, 11], [1, 16], [-3, 15], [-3, 12.5]], 3.8, f.body); g.fillStyle = f.fin; g.beginPath(); g.moveTo(-4, -5); g.lineTo(-10, -1 + w); g.lineTo(-4, 4); g.fill(); for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(-1 + i * 2.6, -14); g.lineTo(i * 2.6, -19); g.lineTo(2 + i * 2.6, -14); g.fill(); } g.fillStyle = f.body; ell(g, 3, -11, 5.4, 4.8); g.fill(); line(g, [[7, -10], [14, -8.5]], 3, f.body); eye(g, 4, -12, 2); g.strokeStyle = rgba('#8a4a00', 0.4); g.lineWidth = 0.8; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-4, -3 + i * 3); g.lineTo(1, -2.4 + i * 3); g.stroke(); }
  },
  puffer(g, f, t, w) {
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; line(g, [[Math.cos(a) * 11, Math.sin(a) * 11], [Math.cos(a) * 15.5, Math.sin(a) * 15.5]], 1.5, f.fin); } g.fillStyle = f.fin; g.beginPath(); g.moveTo(-11, 0); g.lineTo(-20, -5 + w); g.lineTo(-20, 5 + w); g.fill();
    const G = g.createRadialGradient(-2, -5, 1, 0, 0, 13); G.addColorStop(0, '#fff6d0'); G.addColorStop(0.6, f.body); G.addColorStop(1, f.fin); g.fillStyle = G; ell(g, 0, 0, 12.5, 12); g.fill(); eye(g, 6, -3, 3); line(g, [[11, 3], [12.5, 3]], 2, '#7a4a1a');
  },
  moon(g, f, t, w) {
    g.fillStyle = f.fin; g.beginPath(); g.moveTo(-4, -8); g.lineTo(-10, -22 + w); g.lineTo(5, -11); g.fill(); g.beginPath(); g.moveTo(-4, 8); g.lineTo(-10, 22 - w); g.lineTo(5, 11); g.fill(); g.beginPath(); g.moveTo(-13, 0); g.lineTo(-22, -7 + w); g.lineTo(-22, 7 + w); g.fill();
    const G = g.createLinearGradient(0, -13, 0, 13); G.addColorStop(0, f.fin); G.addColorStop(0.5, f.body); G.addColorStop(1, '#ffe8d0'); g.fillStyle = G; ell(g, 0, 0, 15, 13); g.fill(); g.fillStyle = 'rgba(255,255,255,.7)'; for (let i = 0; i < 9; i++) { ell(g, -9 + hash(i) * 16, -8 + hash(i + 5) * 16, 1.1, 1.1); g.fill(); } eye(g, 9, -3, 2.8);
  },
  shark(g, f, t, w) {
    g.fillStyle = f.fin; g.beginPath(); g.moveTo(-16, 0); g.lineTo(-25, -12 + w * 2); g.lineTo(-21, w); g.lineTo(-24, 7 + w * 2); g.fill(); g.beginPath(); g.moveTo(-5, -5); g.lineTo(-3, -17); g.lineTo(6, -6); g.fill(); g.beginPath(); g.moveTo(2, 4); g.lineTo(-5, 13); g.lineTo(8, 5); g.fill();
    const G = g.createLinearGradient(0, -8, 0, 8); G.addColorStop(0, f.fin); G.addColorStop(0.5, f.body); G.addColorStop(0.56, '#e8eef2'); G.addColorStop(1, '#ffffff'); g.fillStyle = G; g.beginPath(); g.moveTo(23, -1); g.quadraticCurveTo(10, -10, -6, -6); g.lineTo(-19, 0); g.quadraticCurveTo(-4, 8, 9, 6); g.quadraticCurveTo(20, 4, 23, -1); g.fill();
    for (let i = 0; i < 3; i++) line(g, [[8 - i * 2.6, -3], [7.4 - i * 2.6, 1.5]], 1, rgba('#1a2a3a', 0.6)); line(g, [[20, 2.4], [15, 3]], 1.2, '#7a2a3a'); if (f.tusk) line(g, [[21, -2], [33, -6]], 2, '#fff4d8'); eye(g, 14.5, -2.6, 1.8);
  },
  angler(g, f, t, w) {
    g.fillStyle = f.fin; g.beginPath(); g.moveTo(-11, 0); g.lineTo(-21, -7 + w); g.lineTo(-21, 7 + w); g.fill(); g.fillStyle = f.body; g.beginPath(); g.moveTo(14, -5); g.quadraticCurveTo(4, -15, -9, -8); g.quadraticCurveTo(-16, 0, -9, 9); g.quadraticCurveTo(4, 14, 15, 8); g.lineTo(6, 2); g.closePath(); g.fill();
    g.fillStyle = '#f0ffe8'; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(8 + i * 1.9, -1.6 - i * 0.9); g.lineTo(9.4 + i * 1.9, 2.4 - i); g.lineTo(10.6 + i * 1.9, -2.4 - i * 0.7); g.fill(); g.beginPath(); g.moveTo(8 + i * 1.9, 4.2 + i); g.lineTo(9.3 + i * 1.7, 0.8 + i); g.lineTo(10.6 + i * 1.8, 5.2 + i); g.fill(); }
    g.strokeStyle = f.fin; g.lineWidth = 1.5; g.beginPath(); g.moveTo(1, -11); g.quadraticCurveTo(10, -24, 18, -13 + w); g.stroke(); const G = g.createRadialGradient(18, -12 + w, 0, 18, -12 + w, 9); G.addColorStop(0, '#fffbd0'); G.addColorStop(1, 'rgba(255,240,140,0)'); g.fillStyle = G; g.fillRect(8, -22 + w, 20, 20); eye(g, 4, -6, 2.6);
  },
};
// one catch at x,y. shade: a dark shape under the water
export function drawCatch(g, id, x, y, k, t = 0, flip = false, shade = 0) {
  const f = BY_ID[id]; if (!f) return; g.save(); g.translate(x, y); g.scale(flip ? -k : k, k);
  if (f.glow && !shade) { const G = g.createRadialGradient(0, 0, 3, 0, 0, 27); G.addColorStop(0, rgba(f.glow, 0.55)); G.addColorStop(1, rgba(f.glow, 0)); g.fillStyle = G; g.fillRect(-27, -27, 54, 54); }
  if (shade) g.globalAlpha *= shade; LOOK[f.look](g, f, t, Math.sin(t * 7) * 1.4); g.restore();
}

/* ---------- dock pieces: x,y is the middle of the square, z its size ---------- */
const shadow = (g, z, a = 0.28) => { g.shadowColor = `rgba(0,20,40,${a})`; g.shadowBlur = z * 0.09; g.shadowOffsetY = z * 0.07; g.shadowOffsetX = z * 0.03; };
export function drawPlank(g, x, y, z, flat, n) { // flat: boards run up and down (the dock goes sideways here)
  g.save(); g.translate(x, y); if (!flat) g.rotate(Math.PI / 2); const h = z / 2, d = Math.min(2.5, Math.abs(g.getTransform().a + g.getTransform().b) || 1);
  g.save(); g.shadowColor = 'rgba(0,18,36,.5)'; g.shadowBlur = z * 0.16 * d; g.shadowOffsetY = z * 0.12 * d; g.fillStyle = '#5a3a1c'; g.fillRect(-h, -h + 1, z, z - 2); g.restore();
  for (let i = 0; i < 4; i++) { const w = z / 4, a = -h + i * w, v = hash(n * 7 + i), G = g.createLinearGradient(a, 0, a + w, 0); G.addColorStop(0, mix('#c48a4c', '#8a5a2c', v * 0.8)); G.addColorStop(0.5, mix('#dba565', '#a8703a', v * 0.8)); G.addColorStop(1, mix('#a87038', '#744a22', v * 0.8)); g.fillStyle = G; g.fillRect(a + 0.8, -h - 1 + v * 2.5, w - 1.6, z - 1 + hash(n + i * 3) * 2);
    g.strokeStyle = 'rgba(80,44,16,.35)'; g.lineWidth = 1; g.beginPath(); for (let j = 0; j < 2; j++) { const q = a + w * (0.3 + j * 0.35); g.moveTo(q, -h + 3); g.quadraticCurveTo(q + (v - 0.5) * 5, 0, q, h - 3); } g.stroke();
    g.fillStyle = '#4a3018'; for (const s of [-1, 1]) { ell(g, a + w / 2, s * h * 0.74, 1.3, 1.3); g.fill(); } }
  for (const s of [-1, 1]) { g.fillStyle = 'rgba(70,40,16,.35)'; g.fillRect(-h, s * h * 0.74 - 1, z, 2); }
  g.restore();
}
const swim = (q, i, t, R) => { const a = t * (0.5 + hash(i) * 0.5) * (i % 2 ? 1 : -1) + hash(i + 4) * TAU, r = R * (0.35 + hash(i + 8) * 0.5); return [Math.cos(a) * r, Math.sin(a) * r * 0.8, i % 2 ? Math.cos(a + Math.PI / 2) < 0 : Math.cos(a - Math.PI / 2) < 0]; };
const best = q => [...q.got].sort((a, b) => BY_ID[b[0]].r - BY_ID[a[0]].r);
function stars(g, z, lv) { for (let i = 0; i < lv - 1; i++) { g.save(); g.translate(-z * 0.36 + i * z * 0.2, -z * 0.36); g.fillStyle = '#ffd84a'; g.strokeStyle = '#6a4208'; g.lineWidth = 2; g.beginPath(); for (let j = 0; j < 10; j++) { const a = j * TAU / 10 - Math.PI / 2, r = z * (j % 2 ? 0.045 : 0.1); g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.stroke(); g.fill(); g.restore(); } }
export function drawKit(g, k, x, y, z, t = 0, q = { lv: 1, got: [] }, toDock = [-1, 0]) {
  if (k === 'plank') return drawPlank(g, x, y, z * 0.92, true, 3);
  const b = Math.sin(t * 1.7 + x * 0.05 + y) * z * 0.012; g.save(); g.translate(x, y); const show = best(q), R = z * 0.4;
  if (k === 'net') {
    g.fillStyle = 'rgba(4,40,70,.28)'; ell(g, 0, 0, R, R * 0.94); g.fill();
    g.save(); ell(g, 0, 0, R, R * 0.94); g.clip(); show.slice(0, 7).forEach((f, i) => { const [a, c, fl] = swim(q, i, t, R); drawCatch(g, f[0], a, c, z / 105, t + i, fl); });
    g.strokeStyle = 'rgba(255,255,255,.42)'; g.lineWidth = 1; g.beginPath(); for (let i = -6; i <= 6; i++) { const s = i * z * 0.105 + b; g.moveTo(s - R, -R); g.lineTo(s + R, R); g.moveTo(s + R, -R); g.lineTo(s - R, R); } g.stroke(); g.restore();
    g.strokeStyle = '#e8dcc0'; g.lineWidth = z * 0.03; ell(g, 0, 0, R, R * 0.94); g.stroke();
    for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, w = Math.sin(t * 2.2 + i) * z * 0.012; g.fillStyle = 'rgba(0,30,50,.3)'; ell(g, Math.cos(a) * R + 1, Math.sin(a) * R * 0.94 + 3, z * 0.045, z * 0.03); g.fill(); g.fillStyle = i % 2 ? '#ff8a3a' : '#fff4e0'; ell(g, Math.cos(a) * R, Math.sin(a) * R * 0.94 + w, z * 0.046, z * 0.042); g.fill(); g.fillStyle = 'rgba(255,255,255,.5)'; ell(g, Math.cos(a) * R - 1, Math.sin(a) * R * 0.94 + w - 1.5, z * 0.016, z * 0.012); g.fill(); }
  } else if (k === 'pot') {
    const s = z * 0.34; g.fillStyle = 'rgba(2,26,48,.45)'; g.beginPath(); g.roundRect(-s - 2, -s + 4, s * 2 + 4, s * 2, 8); g.fill(); show.slice(0, 4).forEach((f, i) => drawCatch(g, f[0], ((i % 2) - 0.5) * s * 0.9 + Math.sin(t * 1.3 + i) * 2, (i > 1 ? 0.45 : -0.4) * s * (show.length > 2 ? 1 : 0.2), z / 95, t + i));
    g.strokeStyle = 'rgba(220,190,130,.55)'; g.lineWidth = 1.3; g.beginPath(); for (let i = -2; i <= 2; i++) { g.moveTo(i * s * 0.4, -s); g.lineTo(i * s * 0.4, s); g.moveTo(-s, i * s * 0.4); g.lineTo(s, i * s * 0.4); } g.stroke();
    g.strokeStyle = '#7a4e26'; g.lineWidth = z * 0.07; g.beginPath(); g.roundRect(-s, -s, s * 2, s * 2, 7); g.stroke(); g.strokeStyle = '#c8925a'; g.lineWidth = z * 0.03; g.beginPath(); g.roundRect(-s, -s - 1, s * 2, s * 2, 7); g.stroke(); g.fillStyle = '#5a3818'; for (const [a, c] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { ell(g, a * s * 0.93, c * s * 0.93, z * 0.045, z * 0.045); g.fill(); }
    line(g, [[s * 0.7, -s * 0.7], [s * 0.95, -s * 1.02 + b * 2]], 1.6, '#e8dcc0'); g.save(); g.translate(s * 0.98, -s * 1.08 + b * 2); g.rotate(0.35 + b * 0.05); g.fillStyle = '#e8323c'; ell(g, 0, 0, z * 0.075, z * 0.11); g.fill(); g.fillStyle = '#fff'; g.fillRect(-z * 0.075, -z * 0.025, z * 0.15, z * 0.05); g.restore();
  } else if (k === 'rod') {
    const [dx, dy] = toDock, a = Math.atan2(-dy, -dx), n = q.got.length; show.slice(0, 3).forEach((f, i) => { const [u, v, fl] = swim(q, i + 2, t, R * 1.05); drawCatch(g, f[0], u, v, z / (BY_ID[f[0]].big ? 62 : 78), t + i, fl, 0.8); });
    const dip = n ? Math.max(0, Math.sin(t * 5)) * z * 0.04 : 0, bx = -dx * z * 0.16, by = -dy * z * 0.16 + b * 2 + dip, tipx = dx * z * 0.02 - dy * z * 0.12, tipy = dy * z * 0.02 - z * 0.3;
    g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 1.2; for (let i = 0; i < 2; i++) { const p = (t * 0.5 + i / 2) % 1; g.globalAlpha = 1 - p; ell(g, bx, by + 3, z * (0.06 + p * 0.2), z * (0.04 + p * 0.13)); g.stroke(); } g.globalAlpha = 1;
    g.save(); shadow(g, z); line(g, [[dx * z * 0.56, dy * z * 0.56], [dx * z * 0.3 + tipx * 0.4, dy * z * 0.3 + tipy * 0.45], [tipx, tipy + (n ? dip : 0)]], z * 0.055, '#7a4420'); g.restore(); line(g, [[dx * z * 0.56, dy * z * 0.56], [dx * z * 0.44, dy * z * 0.44 - z * 0.06]], z * 0.085, '#d8a45a'); g.fillStyle = '#c8d4dc'; ell(g, dx * z * 0.42, dy * z * 0.42 - z * 0.03, z * 0.055, z * 0.055); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 1; g.beginPath(); g.moveTo(tipx, tipy + (n ? dip : 0)); g.quadraticCurveTo(bx + z * 0.05, by - z * 0.16, bx, by - z * 0.05); g.stroke();
    g.fillStyle = '#fff'; ell(g, bx, by, z * 0.065, z * 0.065); g.fill(); g.fillStyle = '#e8323c'; g.beginPath(); g.arc(bx, by, z * 0.065, Math.PI, TAU); g.fill();
  } else if (k === 'trawler') {
    g.translate(0, b * 2); g.rotate(Math.sin(t * 0.9 + x) * 0.04); const h = z * 0.46; g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 1.4; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(h * 0.9, s * 3); g.quadraticCurveTo(0, s * z * 0.34, -h * 1.15, s * z * 0.38); g.stroke(); }
    g.fillStyle = 'rgba(4,34,60,.35)'; ell(g, -h * 0.95, 0, z * 0.22, z * 0.19); g.fill(); show.slice(0, 4).forEach((f, i) => drawCatch(g, f[0], -h * 0.95 + (i % 2) * 7 - 3, (i - 1.5) * 4, z / 170, t + i)); g.strokeStyle = 'rgba(255,240,210,.7)'; g.lineWidth = 1; for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(-h * 0.6, i * 3); g.lineTo(-h * 1.3, i * z * 0.075); g.stroke(); } ell(g, -h * 0.95, 0, z * 0.22, z * 0.19); g.stroke();
    g.save(); shadow(g, z, 0.45); g.fillStyle = '#b8322a'; g.beginPath(); g.moveTo(h, 0); g.quadraticCurveTo(h * 0.6, -z * 0.2, -h * 0.55, -z * 0.18); g.lineTo(-h * 0.62, z * 0.18); g.quadraticCurveTo(h * 0.6, z * 0.2, h, 0); g.fill(); g.restore(); g.fillStyle = '#e8c894'; g.beginPath(); g.moveTo(h * 0.84, 0); g.quadraticCurveTo(h * 0.5, -z * 0.14, -h * 0.5, -z * 0.13); g.lineTo(-h * 0.54, z * 0.13); g.quadraticCurveTo(h * 0.5, z * 0.14, h * 0.84, 0); g.fill();
    g.fillStyle = '#f8f4ea'; g.beginPath(); g.roundRect(-z * 0.03, -z * 0.1, z * 0.22, z * 0.2, 4); g.fill(); g.fillStyle = '#2a7ab8'; g.beginPath(); g.roundRect(0, -z * 0.08, z * 0.13, z * 0.16, 3); g.fill(); g.fillStyle = '#3a4a5a'; ell(g, -z * 0.09, 0, z * 0.045, z * 0.045); g.fill(); line(g, [[-h * 0.5, -z * 0.12], [-h * 0.62, 0], [-h * 0.5, z * 0.12]], 2.4, '#6a4420');
    for (let i = 0; i < 3; i++) { const p = (t * 0.35 + i / 3) % 1; g.fillStyle = `rgba(240,240,245,${0.4 * (1 - p)})`; ell(g, -z * 0.09 - p * z * 0.34, -p * z * 0.22, z * (0.04 + p * 0.07), z * (0.04 + p * 0.07)); g.fill(); }
  } else if (k === 'lantern') {
    g.fillStyle = 'rgba(0,26,48,.35)'; ell(g, 2, z * 0.24, z * 0.24, z * 0.1); g.fill(); g.fillStyle = '#8a5a2c'; ell(g, 0, z * 0.18 + b, z * 0.24, z * 0.12); g.fill(); g.fillStyle = '#c48a4c'; ell(g, 0, z * 0.15 + b, z * 0.24, z * 0.12); g.fill(); g.translate(0, b);
    line(g, [[-z * 0.17, z * 0.14], [-z * 0.17, -z * 0.36], [0, -z * 0.36], [0, -z * 0.28]], z * 0.045, '#5a3818'); const G = g.createRadialGradient(0, -z * 0.1, 1, 0, -z * 0.1, z * 0.2); G.addColorStop(0, '#fffbe0'); G.addColorStop(0.5, '#ffd86a'); G.addColorStop(1, '#ff8a2a'); g.fillStyle = G; g.beginPath(); g.roundRect(-z * 0.13, -z * 0.26, z * 0.26, z * 0.31, z * 0.09); g.fill(); g.strokeStyle = 'rgba(150,60,10,.55)'; g.lineWidth = 1.2; g.beginPath(); for (const v of [-0.17, -0.1, -0.03]) { g.moveTo(-z * 0.13, z * v); g.lineTo(z * 0.13, z * v); } g.stroke(); g.fillStyle = '#5a2a12'; g.fillRect(-z * 0.08, -z * 0.29, z * 0.16, z * 0.045); g.fillRect(-z * 0.08, z * 0.035, z * 0.16, z * 0.04);
  }
  if (q.lv > 1) stars(g, z, q.lv); g.restore();
}

/* ---------- the place itself: painted once ---------- */
const PS = 1.25; // pixels per unit
export function paintPlace() {
  const W = LAND + MW + U, HH = MH + 2 * U, cv = document.createElement('canvas'); cv.width = W * PS; cv.height = HH * PS; const g = cv.getContext('2d'); g.scale(PS, PS); g.translate(LAND, U); const T = -U, B = MH + U, R = MW + U;
  const G = g.createLinearGradient(-U * 0.5, 0, R, 0); for (const [k, c] of [[0, '#8fe6d8'], [0.03, '#5fd0d2'], [0.12, '#3ab4cb'], [0.27, '#2a9cc0'], [0.34, '#1c78a8'], [0.55, '#166296'], [0.64, '#0f4a7c'], [1, '#082a52']]) G.addColorStop(k, c); g.fillStyle = G; g.fillRect(-U, T, R + U, B - T);
  const edge = (x, y, s) => x + Math.sin(y * 0.017 + s) * U * 0.34 + Math.sin(y * 0.047 + s * 2) * U * 0.12;
  for (const [c, col, al] of [[8, '8,60,110', 0.3], [17, '4,22,60', 0.4]]) for (let i = 0; i < 4; i++) { g.fillStyle = `rgba(${col},${al / 4})`; g.beginPath(); g.moveTo(R, T); for (let y = T; y <= B; y += 8) g.lineTo(edge((c + (i - 1.5) * 0.16) * U, y, c), y); g.lineTo(R, B); g.fill(); }
  const rnd = i => hash(i * 1.37 + 5);
  for (let i = 0; i < 260; i++) { const x = rnd(i) * U * 8, y = T + rnd(i + 900) * (B - T), a = 0.3 * (1 - x / (U * 9)); g.fillStyle = `rgba(255,240,200,${a})`; ell(g, x, y, 6 + rnd(i + 9) * 16, 1.6); g.fill(); if (i % 3 === 0) { g.fillStyle = `rgba(30,90,90,${a + 0.12})`; ell(g, x + 9, y + 7, 3 + rnd(i + 2) * 5, 2 + rnd(i + 3) * 3); g.fill(); } }
  const weed = (x, y, n, h, col, w = 2.6) => { for (let j = 0; j < n; j++) { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x + j * 4, y); g.quadraticCurveTo(x + j * 4 + 5, y - h * 0.5, x + j * 4 + (hash(x + j) - 0.5) * 12, y - h * (0.8 + hash(j + y) * 0.4)); g.stroke(); } };
  for (let i = 0; i < 46; i++) { const x = U * (1 + rnd(i + 200) * 12), y = T + rnd(i + 250) * (B - T); weed(x, y, 5, 18, `rgba(20,96,72,${0.32 - x / (U * 60)})`); }
  for (let i = 0; i < 44; i++) { const x = U * (8.5 + rnd(i + 300) * 17), y = T + rnd(i + 330) * (B - T), r = U * (0.2 + rnd(i + 340) * 0.5); g.fillStyle = 'rgba(2,18,42,.2)'; ell(g, x, y, r * 1.3, r * 0.8, rnd(i) * 3); g.fill(); }
  // the special places
  for (const p of PLACES) {
    const cx = (p.c + 0.5) * U, cy = (p.r + 0.5) * U, S = (p.R + 0.55) * U, spot = (i, k = 1) => { const a = hash(i * 3.1 + p.c) * TAU, r = Math.sqrt(hash(i * 5.3 + p.r)) * S * k; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.95]; };
    const blob = (r, c0, c1) => { const q = g.createRadialGradient(cx, cy, r * 0.2, cx, cy, r); q.addColorStop(0, c0); q.addColorStop(1, c1); g.fillStyle = q; g.fillRect(cx - r, cy - r, r * 2, r * 2); };
    if (p.id === 'reef') { blob(S * 1.15, 'rgba(255,230,170,.5)', 'rgba(255,230,170,0)'); const C = ['#ff7a9a', '#ffb04a', '#c86aff', '#ff5a4a', '#ffe06a', '#6ae0b8']; for (let i = 0; i < 74; i++) { const [x, y] = spot(i), c = C[i % 6], r = 5 + hash(i) * 9; g.globalAlpha = 0.86; g.fillStyle = 'rgba(0,50,70,.3)'; ell(g, x + 2, y + 5, r * 1.1, r * 0.7); g.fill(); if (i % 3 === 0) { for (let j = 0; j < 7; j++) line(g, [[x, y + 4], [x + Math.cos(j * 0.45 + 3.5) * r * 0.6, y - 3], [x + Math.cos(j * 0.45 + 3.5) * r * 1.3, y - r * 0.6 - Math.sin(j * 0.45 + 0.3) * r * 0.9]], 3, c); } else if (i % 3 === 1) { g.fillStyle = c; ell(g, x, y, r, r * 0.85); g.fill(); g.strokeStyle = mix(c, '#ffffff', 0.45); g.lineWidth = 1.3; for (let j = 0; j < 3; j++) { ell(g, x, y, r * (0.25 + j * 0.24), r * (0.2 + j * 0.2)); g.stroke(); } } else { g.fillStyle = c; for (let j = 0; j < 6; j++) { ell(g, x + Math.cos(j) * r * 0.6, y + Math.sin(j) * r * 0.5, r * 0.42, r * 0.38); g.fill(); } g.fillStyle = mix(c, '#ffffff', 0.5); for (let j = 0; j < 6; j++) { ell(g, x + Math.cos(j) * r * 0.6 - 1, y + Math.sin(j) * r * 0.5 - 1.5, r * 0.15, r * 0.13); g.fill(); } } } g.globalAlpha = 1; }
    if (p.id === 'kelp') { blob(S * 1.2, 'rgba(10,80,50,.62)', 'rgba(10,80,50,0)'); for (let i = 0; i < 62; i++) { const [x, y] = spot(i), h = 26 + hash(i) * 26, c = ['#3a7a2a', '#5a9a32', '#2a6a3a', '#7aa83a'][i % 4]; line(g, [[x, y + 8], [x + 4, y - h * 0.4], [x - 2 + hash(i + 2) * 8, y - h]], 3, c); for (let j = 0; j < 5; j++) { g.fillStyle = c; g.save(); g.translate(x + 2, y - h * (0.1 + j * 0.2)); g.rotate(j % 2 ? 0.6 : 2.6); ell(g, 7, 0, 7.5, 2.6); g.fill(); g.restore(); } } }
    if (p.id === 'wreck') { blob(S * 1.2, 'rgba(2,18,40,.6)', 'rgba(2,18,40,0)'); g.save(); g.translate(cx, cy); g.rotate(-0.45); g.fillStyle = 'rgba(0,10,26,.5)'; ell(g, 8, 14, 118, 46); g.fill(); g.fillStyle = '#4a3a2c'; g.beginPath(); g.moveTo(126, 0); g.quadraticCurveTo(70, -48, -84, -40); g.lineTo(-98, -8); g.lineTo(-88, 14); g.lineTo(-96, 38); g.quadraticCurveTo(70, 46, 126, 0); g.fill(); g.fillStyle = '#2a2018'; g.beginPath(); g.moveTo(104, 0); g.quadraticCurveTo(58, -34, -72, -30); g.lineTo(-76, 28); g.quadraticCurveTo(58, 34, 104, 0); g.fill(); for (let i = 0; i < 11; i++) { const x = -66 + i * 15, hh = 31 - Math.max(0, i - 6) * 5; line(g, [[x, -hh], [x + 3, 0], [x, hh]], 4, i % 3 ? '#6a543e' : '#5a4632'); } line(g, [[-70, 0], [106, 0]], 5, '#6a543e'); for (const [a, b2] of [[-52, 8], [-4, 26], [-18, -28]]) { g.fillStyle = '#5a4632'; g.save(); g.translate(a, b2); g.rotate(a); g.fillRect(-24, -4, 48, 8); g.restore(); } line(g, [[-14, 0], [-58, -86]], 7, '#5a4632'); g.fillStyle = 'rgba(210,205,190,.5)'; g.beginPath(); g.moveTo(-26, -28); g.lineTo(-56, -78); g.lineTo(-86, -40); g.lineTo(-62, -34); g.fill(); g.restore(); for (let i = 0; i < 16; i++) { const [x, y] = spot(i); weed(x, y, 3, 20, 'rgba(50,130,90,.6)'); } g.fillStyle = '#ffd23a'; for (let i = 0; i < 9; i++) { const [x, y] = spot(i + 40, 0.6); ell(g, x, y, 2.6, 2); g.fill(); } }
    if (p.id === 'vents') { blob(S * 1.25, 'rgba(40,10,10,.72)', 'rgba(30,8,14,0)'); for (let i = 0; i < 26; i++) { const [x, y] = spot(i), r = 9 + hash(i) * 13; g.fillStyle = '#241820'; ell(g, x, y, r, r * 0.8); g.fill(); g.fillStyle = '#3a2830'; ell(g, x - 2, y - 3, r * 0.75, r * 0.5); g.fill(); if (i % 2) { const q = g.createRadialGradient(x, y - 3, 0, x, y - 3, r * 0.7); q.addColorStop(0, '#ffe08a'); q.addColorStop(0.5, '#ff6a1a'); q.addColorStop(1, 'rgba(160,20,0,0)'); g.fillStyle = q; ell(g, x, y - 3, r * 0.6, r * 0.42); g.fill(); } } for (let i = 0; i < 9; i++) { const [x, y] = spot(i + 60), [a, b2] = [x + (hash(i) - 0.5) * 60, y + (hash(i + 5) - 0.5) * 50]; line(g, [[x, y], [(x + a) / 2 + 8, (y + b2) / 2 - 6], [a, b2]], 5, 'rgba(255,90,20,.35)'); line(g, [[x, y], [(x + a) / 2 + 8, (y + b2) / 2 - 6], [a, b2]], 1.8, '#ffb04a'); } }
    if (p.id === 'ice') { blob(S * 1.25, 'rgba(190,235,255,.42)', 'rgba(190,235,255,0)'); for (let i = 0; i < 30; i++) { const [x, y] = spot(i), r = 9 + hash(i) * 20, n = 6 + i % 3, sh = (k, dx, dy) => { g.beginPath(); for (let j = 0; j < n; j++) { const a = j / n * TAU, q = r * k * (0.75 + hash(i * 7 + j) * 0.4); g.lineTo(x + dx + Math.cos(a) * q, y + dy + Math.sin(a) * q * 0.8); } g.closePath(); g.fill(); }; g.fillStyle = 'rgba(0,30,70,.35)'; sh(1.05, 3, 6); g.fillStyle = '#8ac8e8'; sh(1, 0, 3); g.fillStyle = '#e8f8ff'; sh(0.94, 0, 0); g.fillStyle = 'rgba(255,255,255,.9)'; sh(0.5, -2, -2); } }
  }
  // beach
  const shore = off => { g.beginPath(); g.moveTo(-LAND, T); for (let y = T; y <= B + 6; y += 6) g.lineTo(beachX(y) + off, y); g.lineTo(-LAND, B + 6); g.closePath(); };
  g.fillStyle = 'rgba(214,196,140,.55)'; shore(U * 0.2); g.fill(); g.fillStyle = '#cfb27a'; shore(U * 0.05); g.fill(); const Q = g.createLinearGradient(-LAND, 0, 0, 0); Q.addColorStop(0, '#ecd49a'); Q.addColorStop(1, '#f4e2b4'); g.fillStyle = Q; shore(-U * 0.08); g.fill();
  g.save(); shore(-U * 0.08); g.clip(); for (let i = 0; i < 1500; i++) { g.fillStyle = i % 2 ? 'rgba(160,120,60,.2)' : 'rgba(255,255,255,.35)'; g.fillRect(-hash(i) * LAND, T + hash(i + 700) * (B - T), 1.6, 1.6); }
  for (let i = 0; i < 14; i++) { const x = -U * (0.35 + hash(i + 70) * 1.2), y = T + hash(i + 90) * (B - T); g.fillStyle = ['#ffb8a0', '#ffffff', '#ffd8c0'][i % 3]; g.beginPath(); g.arc(x, y, 4, Math.PI, 0); g.fill(); g.strokeStyle = 'rgba(160,80,60,.5)'; g.lineWidth = 0.8; for (const a of [-2, 0, 2]) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + a, y - 3.6); g.stroke(); } }
  // a path along the buildings, then grass and trees
  g.strokeStyle = 'rgba(190,150,90,.55)'; g.lineWidth = 34; g.lineCap = 'round'; g.beginPath(); for (let y = T; y <= B; y += 20) g.lineTo(-U * 1.05 + Math.sin(y * 0.012) * 8, y); g.stroke(); const gx = y => -LAND + U * 1.55 + Math.sin(y * 0.022) * 16; for (const [c, o] of [['#5a9a48', 0], ['#74b85c', -8]]) { g.fillStyle = c; g.beginPath(); g.moveTo(-LAND, T); for (let y = T; y <= B + 5; y += 5) g.lineTo(gx(y) + o + hash(Math.floor(y)) * 5, y); g.lineTo(-LAND, B + 5); g.fill(); } g.restore();
  for (let i = 0; i < 40; i++) { const x = -LAND + 4 + hash(i + 20) * U * 1.15, y = T + (i / 40) * (B - T) + hash(i) * 16, r = 20 + hash(i + 30) * 13; g.fillStyle = 'rgba(20,50,20,.35)'; ell(g, x + 6, y + 9, r, r * 0.9); g.fill(); for (const [k, c] of [[1, '#2e6a34'], [0.8, '#3c8440'], [0.52, '#57a650']]) { g.fillStyle = c; g.beginPath(); for (let a = 0; a < TAU; a += 0.5) { const q = r * k * (0.9 + hash(i * 9 + a * 7) * 0.2); g.lineTo(x - (1 - k) * 8 + Math.cos(a) * q, y - (1 - k) * 10 + Math.sin(a) * q); } g.closePath(); g.fill(); } }
  return cv;
}
const beachX = y => -U * 0.16 + Math.sin(y * 0.024 + 1) * U * 0.12 + Math.sin(y * 0.06) * U * 0.05;
export const drawPlace = (g, cv) => g.drawImage(cv, -LAND, -U, cv.width / PS, cv.height / PS);
// moving light on the water: one little tile, laid down twice and slid about
let tile = null;
function caustics() {
  tile = document.createElement('canvas'); tile.width = tile.height = 256; const g = tile.getContext('2d'); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1.4;
  for (let i = 0; i < 26; i++) for (const ox of [-256, 0, 256]) for (const oy of [-256, 0, 256]) { const x = hash(i) * 256 + ox, y = hash(i + 40) * 256 + oy, w = 14 + hash(i + 80) * 26; g.globalAlpha = 0.35 + hash(i + 3) * 0.6; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w * 0.5, y - 6 - hash(i) * 5, x + w, y); g.quadraticCurveTo(x + w * 1.4, y + 5, x + w * 1.8, y + 1); g.stroke(); }
  return tile;
}
export function drawLight(g, t) {
  const p = g.createPattern(tile || caustics(), 'repeat'); g.save(); g.beginPath(); g.rect(-U * 0.1, -U, MW + U * 1.1, MH + 2 * U); g.clip(); g.fillStyle = p;
  for (const [vx, vy, a, s] of [[9, 4, 0.34, 1], [-6, 3, 0.2, 1.6]]) { g.save(); g.globalAlpha = a; g.scale(s, s); const ox = (t * vx) % 256, oy = (t * vy + Math.sin(t * 0.4) * 6) % 256; g.translate(ox, oy); g.fillRect(-300, -400, MW / s + 700, MH / s + 900); g.restore(); } g.restore();
}
export function drawSurf(g, t) { for (let i = 0; i < 2; i++) { const p = (t * 0.14 + i / 2) % 1, off = U * (0.42 - p * 0.42); g.strokeStyle = `rgba(255,255,255,${Math.sin(p * Math.PI) * 0.75})`; g.lineWidth = 2.5 + p * 2; g.beginPath(); for (let y = -U; y <= MH + U; y += 8) g.lineTo(beachX(y) + off + Math.sin(y * 0.05 + t * 0.6) * 3, y); g.stroke(); } }
/* ---------- buildings on the beach ---------- */
export const TOWN = [
  { id: 'store', name: 'Store', x: -2.05, y: 8.5, lv: 1 }, { id: 'orders', name: 'Orders', x: -2.05, y: 6.2, lv: 2 }, { id: 'smoke', name: 'Smokehouse', x: -2.05, y: 3.9, lv: 4 },
  { id: 'voyage', name: 'Voyages', x: -1.75, y: 11.2, lv: 5 }, { id: 'wall', name: 'Aquarium', x: -2.05, y: 1.5, lv: 6 },
];
const roof = (g, w, h, a, b, trim = '#ffe9c8') => { g.fillStyle = 'rgba(60,40,10,.32)'; g.beginPath(); g.roundRect(-w / 2 + 5, -h / 2 + 8, w, h, 6); g.fill(); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { g.fillStyle = mix(s < 0 ? a : b, '#200c08', (i % 2) * 0.16); g.fillRect(-w / 2, s < 0 ? -h / 2 + i * h / 8 : i * h / 8, w, h / 8 + 0.5); } g.fillStyle = trim; g.fillRect(-w / 2 - 2, -2.5, w + 4, 5); };
export function drawHouse(g, b, t, open, o = {}) {
  g.save(); g.translate(b.x * U, b.y * U); if (!open) { g.fillStyle = 'rgba(120,84,40,.35)'; g.beginPath(); g.roundRect(-46, -30, 92, 60, 8); g.fill(); g.setLineDash([7, 6]); g.strokeStyle = 'rgba(90,56,20,.7)'; g.lineWidth = 2.5; g.stroke(); g.setLineDash([]); for (const [x, y, a] of [[-14, 4, 0.3], [10, -5, -0.25], [6, 12, 0.1]]) { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = '#b88448'; g.fillRect(-20, -4, 40, 8); g.restore(); } g.restore(); return; }
  if (b.id === 'store') { roof(g, 104, 72, '#e8644a', '#b83c30'); g.fillStyle = '#6a6a72'; g.fillRect(24, -28, 14, 14); g.save(); g.translate(76, 14); drawCrate(g, 0, 0, U * 0.8, o.fish || 0); g.restore(); }
  else if (b.id === 'orders') { g.fillStyle = 'rgba(60,40,10,.32)'; g.fillRect(-40, -22, 92, 58); for (let i = 0; i < 9; i++) { g.fillStyle = i % 2 ? '#fff4e0' : '#2a9ac8'; g.beginPath(); g.moveTo(-46 + i * 10.2, -30); g.lineTo(-35.8 + i * 10.2, -30); g.lineTo(-35.8 + i * 10.2, 22); g.arc(-40.9 + i * 10.2, 22, 5.1, 0, Math.PI); g.fill(); } g.fillStyle = '#8a5a2c'; g.fillRect(-50, -34, 100, 7); g.fillStyle = '#c8925a'; g.fillRect(52, -20, 5, 42); g.fillStyle = '#7a4e26'; g.fillRect(44, -24, 30, 30); for (let i = 0; i < 3; i++) { g.fillStyle = (o.done || 0) > i ? '#7affa8' : '#fff8e0'; g.fillRect(47 + (i % 2) * 13, -21 + Math.floor(i / 2) * 13, 11, 11); } }
  else if (b.id === 'smoke') { roof(g, 96, 66, '#6a5a52', '#4a3c38', '#c89a6a'); g.fillStyle = '#9a4a32'; g.fillRect(-30, -20, 24, 24); g.fillStyle = '#2a1a18'; g.fillRect(-25, -15, 14, 14); if (o.busy) for (let i = 0; i < 6; i++) { const p = (t * 0.22 + i / 6) % 1; g.fillStyle = `rgba(230,226,220,${0.55 * (1 - p)})`; ell(g, -18 + p * 34 + Math.sin(t + i) * 4, -10 - p * 66, 7 + p * 17, 7 + p * 15); g.fill(); } }
  else if (b.id === 'wall') { g.fillStyle = 'rgba(60,40,10,.32)'; ell(g, 5, 9, 54, 45); g.fill(); g.fillStyle = '#d8c8a8'; ell(g, 0, 0, 54, 45); g.fill(); g.fillStyle = '#a88a5a'; ell(g, 0, 0, 48, 39); g.fill(); const q = g.createRadialGradient(-10, -14, 4, 0, 0, 46); q.addColorStop(0, '#8af0ff'); q.addColorStop(1, '#1a78b0'); g.fillStyle = q; ell(g, 0, 0, 43, 35); g.fill(); g.save(); ell(g, 0, 0, 43, 35); g.clip(); (o.kinds || []).slice(-7).forEach((id, i) => { const a = t * (0.25 + i * 0.05) + i * 1.7, r = 10 + (i % 3) * 9; drawCatch(g, id, Math.cos(a) * r * 1.25, Math.sin(a) * r * 0.85, 0.42, t + i, Math.sin(a) > 0); }); g.restore(); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 3; g.beginPath(); g.ellipse(-4, -4, 34, 26, 0, 3.5, 4.6); g.stroke(); }
  g.restore();
}
// a wooden name board under a building; ! when it needs you
export function drawSign(g, x, y, s, on, k = 1) { g.save(); g.translate(x, y); g.scale(k, k); g.font = '800 13px Nunito,sans-serif'; g.textAlign = 'center'; const w = g.measureText(s).width + 18; g.fillStyle = 'rgba(40,20,0,.35)'; g.beginPath(); g.roundRect(-w / 2 + 2, -8, w, 20, 5); g.fill(); g.fillStyle = '#8a5a2c'; g.beginPath(); g.roundRect(-w / 2, -11, w, 20, 5); g.fill(); g.strokeStyle = '#e8b878'; g.lineWidth = 1.5; g.stroke(); g.fillStyle = '#fff2d8'; g.fillText(s, 0, 3.6); if (on) { g.fillStyle = '#ffd23a'; g.strokeStyle = '#6a3a00'; g.lineWidth = 2; ell(g, w / 2, -11, 9, 9); g.fill(); g.stroke(); g.fillStyle = '#4a2600'; g.font = '900 14px Nunito,sans-serif'; g.fillText('!', w / 2, -6); } g.restore(); }
export function drawCrate(g, x, y, z, n) {
  g.save(); g.translate(x, y); g.fillStyle = 'rgba(60,40,10,.3)'; g.fillRect(-z * 0.27, -z * 0.18, z * 0.6, z * 0.46); g.fillStyle = '#6a4420'; g.fillRect(-z * 0.3, -z * 0.22, z * 0.6, z * 0.44); g.fillStyle = '#dff4ff'; g.fillRect(-z * 0.25, -z * 0.17, z * 0.5, z * 0.34);
  for (let i = 0; i < Math.min(6, n); i++) drawCatch(g, ['perch', 'bluegill', 'trout', 'herring'][i % 4], -z * 0.14 + (i % 3) * z * 0.14, -z * 0.07 + Math.floor(i / 3) * z * 0.13, z / 190, i, i % 2 > 0); g.strokeStyle = '#c8925a'; g.lineWidth = z * 0.05; g.strokeRect(-z * 0.28, -z * 0.2, z * 0.56, z * 0.4); g.restore();
}
// things that float in, the X on a treasure map, the school's shimmer, and townsfolk
export function drawDrift(g, k, x, y, t) {
  const b = Math.sin(t * 1.8 + x) * 2.5; g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1.5; const p = (t * 0.6 + x) % 1; g.globalAlpha = 1 - p; ell(g, x, y + 6, 14 + p * 16, 7 + p * 8); g.stroke(); g.globalAlpha = 1; g.save(); g.translate(x, y + b); g.rotate(Math.sin(t * 1.2 + y) * 0.2);
  if (k === 'crate') { g.fillStyle = 'rgba(0,30,50,.35)'; g.fillRect(-13, -8, 30, 27); g.fillStyle = '#b87a3a'; g.fillRect(-15, -14, 30, 27); g.strokeStyle = '#7a4a1c'; g.lineWidth = 3.4; g.strokeRect(-13.5, -12.5, 27, 24); line(g, [[-12, -11], [12, 10]], 3, '#8a5626'); line(g, [[12, -11], [-12, 10]], 3, '#8a5626'); g.fillStyle = '#ffd23a'; ell(g, 0, -0.5, 4.5, 4.5); g.fill(); }
  else { g.rotate(0.7); g.fillStyle = 'rgba(120,230,180,.75)'; g.beginPath(); g.roundRect(-9, -8, 18, 28, 7); g.fill(); g.fillRect(-4, -18, 8, 12); g.fillStyle = '#c8925a'; g.fillRect(-4, -23, 8, 7); g.fillStyle = '#fff2c8'; g.fillRect(-5, -3, 10, 17); g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-6, -2); g.lineTo(-6, 13); g.stroke(); }
  g.restore();
}
export function drawX(g, x, y, t, k) { const s = 1 + Math.sin(t * 3) * 0.08; g.save(); g.translate(x, y); g.scale(s, s); g.setLineDash([6, 6]); g.lineDashOffset = -t * 12; g.strokeStyle = 'rgba(255,240,200,.9)'; g.lineWidth = 2.5; ell(g, 0, 0, 27, 24); g.stroke(); g.setLineDash([]); for (const [w, c] of [[10, 'rgba(80,0,0,.6)'], [6.5, '#ff3a2a']]) { line(g, [[-13, -12], [13, 12]], w, c); line(g, [[13, -12], [-13, 12]], w, c); } if (k >= 0 && k <= 1) { g.strokeStyle = '#ffd23a'; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 34, -Math.PI / 2, -Math.PI / 2 + TAU * k); g.stroke(); } g.restore(); }
export function drawSchool(g, s, t) {
  const x = (s.c + 0.5) * U, y = (s.r + 0.5) * U, R = 2.5 * U, q = g.createRadialGradient(x, y, 10, x, y, R * 1.1); q.addColorStop(0, `rgba(180,255,240,${0.3 + Math.sin(t * 2) * 0.05})`); q.addColorStop(1, 'rgba(180,255,240,0)'); g.fillStyle = q; g.fillRect(x - R * 1.2, y - R * 1.2, R * 2.4, R * 2.4);
  for (let i = 0; i < 26; i++) { const a = t * (0.3 + (i % 5) * 0.035) + i * 0.61, r = R * (0.2 + hash(i) * 0.75), fx = x + Math.cos(a) * r, fy = y + Math.sin(a) * r * 0.86; g.save(); g.translate(fx, fy); g.rotate(a + Math.PI / 2); drawCatch(g, s.id, 0, 0, BY_ID[s.id].big ? 0.62 : 0.42, t + i); g.restore(); }
}
export function drawFolk(g, n, t) { for (let i = 0; i < n; i++) { const y = ((t * (9 + (i % 4) * 3) * (i % 2 ? 1 : -1) + i * 211) % MH + MH) % MH, x = -U * 1.05 + Math.sin(y * 0.012) * 8 + (i % 3 - 1) * 9, b = Math.abs(Math.sin(t * 6 + i)) * 1.6; g.fillStyle = 'rgba(60,40,10,.3)'; ell(g, x + 1, y + 5, 7, 4); g.fill(); g.fillStyle = ['#e8523a', '#3a8ad8', '#ffc83a', '#6ab84a', '#b86ad8', '#f08ab0'][i % 6]; ell(g, x, y - b, 6.5, 5.4); g.fill(); g.fillStyle = ['#f0c8a0', '#a87048', '#ffe0c0', '#7a4a2c'][i % 4]; ell(g, x, y - 3 - b, 4.2, 4.2); g.fill(); g.fillStyle = ['#4a2a12', '#e8d06a', '#2a2a2a', '#f4f0e8'][(i + 1) % 4]; g.beginPath(); g.arc(x, y - 3.6 - b, 4.3, Math.PI, TAU); g.fill(); } }
// 🐈 the dock cat: sits at the end of the dock and watches the water
export function drawCat(g, x, y, z, t, flip) {
  const k = z / 60; g.save(); g.translate(x, y); g.scale(flip ? -k : k, k); g.fillStyle = 'rgba(40,20,0,.3)'; ell(g, 0, 13, 13, 4); g.fill(); const w = Math.sin(t * 2) * 6;
  g.strokeStyle = '#e8883a'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(-8, 10); g.quadraticCurveTo(-20, 10, -17 + w * 0.4, -2 + w * 0.3); g.stroke(); g.fillStyle = '#f09a48'; g.beginPath(); g.moveTo(-10, 13); g.quadraticCurveTo(-11, -4, 1, -5); g.quadraticCurveTo(10, -3, 9, 13); g.fill(); g.fillStyle = '#fff2e0'; ell(g, 3, 7, 4, 6); g.fill(); line(g, [[-6, 1], [-2, 2]], 1.8, '#c8641e'); line(g, [[-7, 5], [-3, 6]], 1.8, '#c8641e');
  g.fillStyle = '#f09a48'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(3 + s * 8, -10); g.lineTo(3 + s * 8.5, -20); g.lineTo(3 + s * 1.5, -15); g.fill(); } ell(g, 3, -9, 9, 7.6); g.fill(); g.fillStyle = '#fff2e0'; ell(g, 5, -6, 4.6, 3.2); g.fill(); const blink = t % 4.3 < 0.13; g.fillStyle = '#2a3a1a'; for (const s of [0, 1]) { ell(g, 1 + s * 6, -10, 1.5, blink ? 0.3 : 2); g.fill(); } g.fillStyle = '#e86a6a'; ell(g, 5, -7.4, 1.1, 0.8); g.fill(); g.restore();
}
// a rope of floats across water that isn't open yet
export function drawRope(g, x, t) {
  const f = y => x + Math.sin(y * 0.03 + t * 0.8) * 3; g.strokeStyle = '#f0e0b8'; g.lineWidth = 2.5; g.beginPath(); for (let y = -U; y < MH + U; y += 10) g.lineTo(f(y), y); g.stroke(); for (let y = -U + 8, i = 0; y < MH + U; y += 20, i++) { g.fillStyle = 'rgba(0,20,40,.35)'; ell(g, f(y) + 2, y + 4, 5.4, 3.6); g.fill(); g.fillStyle = i % 2 ? '#fff' : '#e8323c'; ell(g, f(y), y, 5.4, 4.8); g.fill(); }
}
// rain, fog, wind and storm over the whole screen (W x H in screen pixels)
export function drawSky(g, id, W, HH, t) {
  if (id === 'rain' || id === 'storm') { g.strokeStyle = 'rgba(210,235,255,.42)'; g.lineWidth = 1.2; g.beginPath(); for (let i = 0; i < (id === 'storm' ? 110 : 70); i++) { const x = (hash(i) * W * 1.3 - t * 90 * (id === 'storm' ? 2 : 1) % W + W * 2) % (W * 1.2), y = (hash(i + 99) * HH + t * (620 + hash(i) * 260)) % HH; g.moveTo(x, y); g.lineTo(x - (id === 'storm' ? 9 : 4), y + 15); } g.stroke(); g.fillStyle = id === 'storm' ? 'rgba(20,30,60,.26)' : 'rgba(40,70,100,.14)'; g.fillRect(0, 0, W, HH); if (id === 'storm' && (t % 9 < 0.1 || (t % 9 > 0.2 && t % 9 < 0.28))) { g.fillStyle = 'rgba(240,248,255,.35)'; g.fillRect(0, 0, W, HH); } }
  if (id === 'fog') for (let i = 0; i < 7; i++) { const x = ((t * (7 + i * 2) + i * 230) % (W * 1.6)) - W * 0.3, y = HH * (0.1 + hash(i) * 0.85), r = W * 0.3, q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(230,240,246,.3)'); q.addColorStop(1, 'rgba(230,240,246,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); }
  if (id === 'wind') { g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 2; g.lineCap = 'round'; for (let i = 0; i < 8; i++) { const p = (t * 0.45 + hash(i)) % 1, x = p * W * 1.4 - W * 0.2, y = hash(i + Math.floor(t * 0.45 + hash(i)) * 7) * HH; g.globalAlpha = Math.sin(p * Math.PI); g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + 40, y - 8, x + 60, y + 8, x + 105, y); g.stroke(); g.globalAlpha = 1; } }
}
