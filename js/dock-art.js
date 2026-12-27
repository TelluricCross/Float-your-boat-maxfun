// 🐟 How every catch looks (LOOK), and the cat on the pier.
import { BY_ID } from './dock.js';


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

// 🐈 the dock cat: sits at the end of the dock and watches the water
export function drawCat(g, x, y, z, t, flip) {
  const k = z / 60; g.save(); g.translate(x, y); g.scale(flip ? -k : k, k); g.fillStyle = 'rgba(40,20,0,.3)'; ell(g, 0, 13, 13, 4); g.fill(); const w = Math.sin(t * 2) * 6;
  g.strokeStyle = '#e8883a'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(-8, 10); g.quadraticCurveTo(-20, 10, -17 + w * 0.4, -2 + w * 0.3); g.stroke(); g.fillStyle = '#f09a48'; g.beginPath(); g.moveTo(-10, 13); g.quadraticCurveTo(-11, -4, 1, -5); g.quadraticCurveTo(10, -3, 9, 13); g.fill(); g.fillStyle = '#fff2e0'; ell(g, 3, 7, 4, 6); g.fill(); line(g, [[-6, 1], [-2, 2]], 1.8, '#c8641e'); line(g, [[-7, 5], [-3, 6]], 1.8, '#c8641e');
  g.fillStyle = '#f09a48'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(3 + s * 8, -10); g.lineTo(3 + s * 8.5, -20); g.lineTo(3 + s * 1.5, -15); g.fill(); } ell(g, 3, -9, 9, 7.6); g.fill(); g.fillStyle = '#fff2e0'; ell(g, 5, -6, 4.6, 3.2); g.fill(); const blink = t % 4.3 < 0.13; g.fillStyle = '#2a3a1a'; for (const s of [0, 1]) { ell(g, 1 + s * 6, -10, 1.5, blink ? 0.3 : 2); g.fill(); } g.fillStyle = '#e86a6a'; ell(g, 5, -7.4, 1.1, 0.8); g.fill(); g.restore();
}
