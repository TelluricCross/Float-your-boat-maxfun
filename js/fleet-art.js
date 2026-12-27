// 🚤 Drawing for the fishing boat: the water at each spot, the boat and her gear from above, what hits her, and the
// underwater view for the tug-of-war. (Fish come from js/dock-art.js.)
import { drawBlock } from './art.js';
import { drawCatch, drawCat, rgba } from './dock-art.js';
import { GEAR, SIZES, cabin } from './fleet.js';

const TAU = Math.PI * 2, hash = n => { const s = Math.sin(n * 91.7 + 4.3) * 43758.5453; return s - Math.floor(s); };
const ell = (g, x, y, a, b, r = 0) => { g.beginPath(); g.ellipse(x, y, a, b, r, 0, TAU); };
const line = (g, P, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); P.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };

/* ---------- the water, from above ---------- */
const SEA = { dock: ['#2a93b8', '#1b6f98', '#7fd6e6'], cove: ['#34b3c4', '#1f86a8', '#a6f0ee'], banks: ['#3d6780', '#254559', '#b8d4de'], deep: ['#123a5e', '#071a34', '#5aa0d8'] };
let back = null; // the still part, drawn once per size and place
function paintSea(id, W, H, d) {
  if (back && back.id === id && back.W === W && back.H === H) return back.cv; const cv = document.createElement('canvas'); cv.width = W * d; cv.height = H * d; const g = cv.getContext('2d'); g.scale(d, d); const [a, b] = SEA[id], G = g.createRadialGradient(W * 0.42, H * 0.45, 20, W * 0.45, H * 0.5, Math.max(W, H) * 0.75); G.addColorStop(0, a); G.addColorStop(1, b); g.fillStyle = G; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(${i % 2 ? '255,255,255' : '0,20,50'},.035)`; ell(g, hash(i) * W, hash(i + 70) * H, 40 + hash(i + 9) * 90, 14 + hash(i + 20) * 30, hash(i) * 0.6 - 0.3); g.fill(); } back = { id, W, H, cv }; return cv;
}
// drift: how far the water has run past (px)
export function drawSea(g, id, W, H, t, drift, d) {
  g.drawImage(paintSea(id, W, H, d), 0, 0, W, H); const col = SEA[id][2], X = (x, sp, w) => { const m = W + w * 2; return ((x - drift * sp) % m + m) % m - w; };
  if (id === 'cove') for (let i = 0; i < 9; i++) { const x = X(hash(i) * (W + 200), 0.55, 100), y = hash(i + 31) * H, s = 0.7 + hash(i + 4) * 0.8; g.globalAlpha = 0.5; if (i % 3) for (let j = 0; j < 7; j++) { const a = j / 7 * TAU + i; g.fillStyle = ['#ff8fa8', '#ffb45a', '#c78bff'][(i + j) % 3]; ell(g, x + Math.cos(a) * 15 * s, y + Math.sin(a) * 11 * s, 8 * s, 7 * s); g.fill(); } else { g.fillStyle = '#e9d8a0'; ell(g, x, y, 62 * s, 24 * s, 0.2); g.fill(); } g.globalAlpha = 1; }
  if (id === 'deep') { for (let i = 0; i < 26; i++) { const x = X(hash(i) * (W + 60), 0.4, 30), y = hash(i + 12) * H, p = 0.5 + 0.5 * Math.sin(t * 1.6 + i * 2); g.fillStyle = `rgba(110,240,255,${0.12 + p * 0.3})`; ell(g, x, y, 1.5 + p * 1.6, 1.5 + p * 1.6); g.fill(); } g.globalAlpha = 0.34; for (let i = 0; i < 3; i++) drawCatch(g, 'shark', W + 80 - ((t * (22 + i * 9) + i * 340) % (W + 200)), H * (0.16 + i * 0.33) + Math.sin(t * 0.6 + i) * 18, 2 + i * 0.5, t, true); g.globalAlpha = 1; }
  if (id === 'dock' || id === 'cove') for (let i = 0; i < 7; i++) { const x = W + 40 - ((t * (11 + i * 4) + i * 190) % (W + 100)), y = H * hash(i + 3) + Math.sin(t * 0.7 + i) * 12; g.globalAlpha = 0.17; g.fillStyle = '#02203c'; ell(g, x, y, 13, 4.4); g.fill(); g.beginPath(); g.moveTo(x + 10, y); g.lineTo(x + 19, y - 5); g.lineTo(x + 19, y + 5); g.fill(); g.globalAlpha = 1; }
  g.lineCap = 'round'; const big = id === 'banks'; for (let i = 0; i < (big ? 20 : 24); i++) { const w = (big ? 80 : 26) + hash(i + 5) * (big ? 90 : 44), x = X(hash(i + 40) * (W + 300) + t * 5, 0.8 + hash(i) * 0.5, 150), y = hash(i + 80) * H + Math.sin(t * (big ? 1.5 : 0.8) + i) * (big ? 11 : 3); g.strokeStyle = rgba(col, big ? 0.32 : 0.26); g.lineWidth = big ? 4 : 2; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w / 2, y - (big ? 16 : 5), x + w, y); g.stroke(); }
  if (big) { const f = Math.max(0, Math.sin(t * 0.9) * Math.sin(t * 2.3) - 0.93) * 9; if (f > 0) { g.fillStyle = `rgba(230,240,255,${f * 0.6})`; g.fillRect(0, 0, W, H); } g.strokeStyle = 'rgba(215,235,250,.34)'; g.lineWidth = 1.2; g.beginPath(); for (let i = 0; i < 90; i++) { const y = (hash(i + 9) * H + t * 700 * (0.7 + hash(i) * 0.5)) % (H + 30) - 20, x = (hash(i + 50) * W * 1.2 - y * 0.25 + W) % (W * 1.1); g.moveTo(x, y); g.lineTo(x - 5, y + 17); } g.stroke(); }
}
// where she ties up
export function drawPier(g, x, H, t) {
  g.fillStyle = 'rgba(0,20,40,.3)'; g.fillRect(0, 0, x + 8, H); for (let y = -4, i = 0; y < H; y += 24, i++) { g.fillStyle = ['#a8703c', '#9a6434', '#b27a44'][i % 3]; g.fillRect(0, y, x, 22); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(0, y, x, 3); g.fillStyle = 'rgba(50,25,8,.5)'; for (const q of [8, x - 9]) { ell(g, q, y + 11, 1.8, 1.8); g.fill(); } }
  for (let y = 46; y < H; y += 120) { g.fillStyle = '#5c3818'; ell(g, x - 2, y, 9, 9); g.fill(); g.fillStyle = '#c8955a'; ell(g, x - 2, y - 2, 7, 7); g.fill(); line(g, [[x - 9, y + 1], [x + 5, y + 1]], 3, '#efe2c0'); } if (x > 34) drawCat(g, x * 0.5, H * 0.3, 44, t);
}

/* ---------- gear, one square each: x,y top left, z its size ---------- */
export function drawGear(g, k, x, y, z, t = 0) {
  g.save(); g.translate(x + z / 2, y + z / 2); g.scale(z / 60, z / 60); g.fillStyle = '#c99a62'; g.beginPath(); g.roundRect(-28, -28, 56, 56, 7); g.fill(); g.strokeStyle = 'rgba(80,45,15,.4)'; g.lineWidth = 2; for (const q of [-14, 0, 14]) { g.beginPath(); g.moveTo(-28, q); g.lineTo(28, q); g.stroke(); }
  if (k === 'net') { g.fillStyle = 'rgba(20,70,80,.55)'; ell(g, 0, 0, 23, 22); g.fill(); g.save(); ell(g, 0, 0, 23, 22); g.clip(); g.strokeStyle = 'rgba(240,250,240,.75)'; g.lineWidth = 1.6; g.beginPath(); for (let i = -5; i <= 5; i++) { g.moveTo(i * 9 - 24, -24); g.lineTo(i * 9 + 24, 24); g.moveTo(i * 9 + 24, -24); g.lineTo(i * 9 - 24, 24); } g.stroke(); g.restore(); g.strokeStyle = '#7a4a20'; g.lineWidth = 5; ell(g, 0, 0, 23, 22); g.stroke(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; g.fillStyle = i % 2 ? '#ff7a3a' : '#fff4e0'; ell(g, Math.cos(a) * 23, Math.sin(a) * 22, 4.2, 4.2); g.fill(); } }
  if (k === 'rod') { const s = Math.sin(t * 2) * 1.5; for (const q of [-1, 1]) { g.save(); g.translate(0, q * 9); line(g, [[-22, 6 * q], [2, 0], [27, -7 * q + s]], 4, '#5a3416'); line(g, [[2, 0], [27, -7 * q + s]], 2.4, '#e8b05a'); g.fillStyle = '#dfe8ee'; ell(g, -9, 3 * q, 6, 6); g.fill(); g.fillStyle = '#5a6a78'; ell(g, -9, 3 * q, 2.6, 2.6); g.fill(); g.restore(); } g.fillStyle = '#ff4a4a'; ell(g, 22, 0, 4.4, 4.4); g.fill(); g.fillStyle = '#fff'; ell(g, 22, -1.6, 4, 2.2); g.fill(); }
  if (k === 'box') { g.fillStyle = '#2f7fb8'; g.beginPath(); g.roundRect(-23, -18, 46, 36, 6); g.fill(); g.fillStyle = '#eafaff'; g.beginPath(); g.roundRect(-19, -14, 38, 28, 4); g.fill(); g.save(); g.beginPath(); g.rect(-19, -14, 38, 28); g.clip(); for (let i = 0; i < 9; i++) { g.fillStyle = i % 2 ? '#bfe8f8' : '#d8f4ff'; g.save(); g.translate(-15 + (i % 5) * 8, i > 4 ? 7 : -7); g.rotate(i); g.fillRect(-5, -5, 10, 10); g.restore(); } drawCatch(g, 'salmon', -2, 0, 0.85, t); g.restore(); g.fillStyle = '#ffd23a'; g.fillRect(-4, 14, 8, 6); }
  if (k === 'motor') { g.fillStyle = '#39434e'; g.beginPath(); g.roundRect(-15, -17, 37, 34, 7); g.fill(); g.fillStyle = '#e0483a'; g.beginPath(); g.roundRect(-9, -13, 27, 26, 5); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(-6, -10, 21, 5); g.fillStyle = '#ffd23a'; g.font = '900 15px Nunito,sans-serif'; g.textAlign = 'center'; g.fillText('⚡', 5, 9); g.save(); g.translate(-21, 0); for (let i = 0; i < 3; i++) { const p = Math.sin(t * 22 + i * 2.1); g.fillStyle = '#c8d4dc'; ell(g, 0, p * 11, 3.4, 5.5); g.fill(); } g.fillStyle = '#8a98a4'; ell(g, 0, 0, 4, 4); g.fill(); g.restore(); }
  g.restore();
}
const drawPiece = (g, k, x, y, z, frac, t) => (GEAR[k] ? drawGear(g, k, x, y, z, t) : drawBlock(g, k, x, y, z, frac, t));
export { drawPiece };
function drawCabin(g, x, y, z, frac, t) { // the cabin, with Skipper Mo (an otter in a yellow hat) at the wheel
  g.save(); g.translate(x + z / 2, y + z / 2); g.scale(z / 60, z / 60); g.fillStyle = '#7a4a20'; g.beginPath(); g.roundRect(-29, -29, 58, 58, 9); g.fill(); g.fillStyle = '#e8533f'; g.beginPath(); g.roundRect(-26, -26, 34, 52, 6); g.fill(); g.fillStyle = '#fff2dc'; for (const q of [-20, -4, 12]) g.fillRect(-26, q, 34, 6); g.fillStyle = '#8fdcf4'; g.beginPath(); g.roundRect(9, -24, 8, 48, 4); g.fill();
  const b = Math.sin(t * 2.4) * 1; g.fillStyle = '#6a452a'; ell(g, 2, b, 14, 14); g.fill(); g.fillStyle = '#ffd23a'; ell(g, -2, b, 15.5, 15); g.fill(); g.fillStyle = '#e8b01e'; ell(g, -4, b, 9.5, 9.5); g.fill(); g.fillStyle = '#d8b48a'; ell(g, 13, b, 5.6, 7); g.fill(); g.fillStyle = '#2a1a10'; ell(g, 17.4, b, 2.4, 2.8); g.fill(); for (const q of [-1, 1]) { ell(g, 11.5, b + q * 5.4, 1.7, 1.7); g.fill(); }
  if (frac < 0.99) { g.strokeStyle = 'rgba(30,10,0,.75)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(-26, -12); g.lineTo(-14, -4); g.lineTo(-18, 8); g.lineTo(-6, 20); if (frac < 0.5) { g.moveTo(8, -24); g.lineTo(2, -14); g.lineTo(10, -8); } g.stroke(); } g.restore();
}
// The boat from above, bow to the right. q: { size, on }, x,y: top left square's corner, z: a square's size
// s: { hp: {'c,r': 0..1}, cab: 0..1, grid: true (building), away: moving }
export function drawBoat(g, q, x, y, z, t, s = {}) {
  const Z = SIZES[q.size], W = Z.w * z, H = Z.h * z, [a, b] = cabin(Z), p = z * 0.16; g.save();
  if (s.away) { g.fillStyle = 'rgba(255,255,255,.22)'; for (let i = 0; i < 16; i++) { const k = (t * 0.9 + i / 16) % 1, S = i % 2 ? 1 : -1; g.globalAlpha = (1 - k) * 0.6; ell(g, x - p - k * W * 0.75, y + H / 2 + S * (H * 0.3 + k * H * 0.34), 5 + k * 17, 3 + k * 9); g.fill(); } g.globalAlpha = 1; line(g, [[x + W + z * 0.75, y + H / 2], [x + W * 0.55, y - p - 6 + Math.sin(t * 5) * 2]], 4, 'rgba(255,255,255,.4)'); line(g, [[x + W + z * 0.75, y + H / 2], [x + W * 0.55, y + H + p + 6 - Math.sin(t * 5) * 2]], 4, 'rgba(255,255,255,.4)'); }
  const hull = (o, dy = 0) => { g.beginPath(); g.moveTo(x - p - o + z * 0.18, y - p - o + dy); g.lineTo(x + W + o, y - p - o + dy); g.quadraticCurveTo(x + W + z * 0.55 + o, y + H * 0.22 + dy, x + W + z * 0.78 + o, y + H / 2 + dy); g.quadraticCurveTo(x + W + z * 0.55 + o, y + H * 0.78 + dy, x + W + o, y + H + p + o + dy); g.lineTo(x - p - o + z * 0.18, y + H + p + o + dy); g.quadraticCurveTo(x - p - o - z * 0.06, y + H / 2 + dy, x - p - o + z * 0.18, y - p - o + dy); g.closePath(); };
  g.fillStyle = 'rgba(0,15,35,.32)'; hull(3, z * 0.13); g.fill(); g.fillStyle = '#5e3514'; hull(4); g.fill(); g.fillStyle = '#efe0bf'; hull(1); g.fill(); g.fillStyle = '#c08a50'; hull(-z * 0.05); g.fill(); g.save(); hull(-z * 0.05); g.clip(); g.strokeStyle = 'rgba(90,50,15,.32)'; g.lineWidth = 1.5; g.beginPath(); for (let i = 1; i < Z.h * 3; i++) { g.moveTo(x - z, y + i * z / 3); g.lineTo(x + W + z, y + i * z / 3); } g.stroke(); g.restore();
  g.fillStyle = '#d8452f'; ell(g, x + W + z * 0.36, y + H / 2, z * 0.13, z * 0.13); g.fill(); g.fillStyle = '#fff'; ell(g, x + W + z * 0.36, y + H / 2, z * 0.06, z * 0.06); g.fill();
  for (let c = 0; c < Z.w; c++) for (let r = 0; r < Z.h; r++) {
    const X = x + c * z, Y = y + r * z, k = c + ',' + r, v = q.on[k], m = z * 0.03; if (c === a && r === b) { drawCabin(g, X, Y, z, s.cab ?? 1, t); continue; } const f = s.hp ? s.hp[k] ?? 1 : 1;
    if (v && f > 0) drawPiece(g, v, X + m, Y + m, z - m * 2, f, t); else if (v) { g.fillStyle = 'rgba(20,50,80,.8)'; g.beginPath(); for (let i = 0; i < 9; i++) { const A = i / 9 * TAU, R = z * (i % 2 ? 0.3 : 0.44); g.lineTo(X + z / 2 + Math.cos(A) * R, Y + z / 2 + Math.sin(A) * R); } g.fill(); } else if (s.grid) { g.strokeStyle = 'rgba(255,246,214,.75)'; g.lineWidth = 2; g.setLineDash([5, 5]); g.beginPath(); g.roundRect(X + 4, Y + 4, z - 8, z - 8, 6); g.stroke(); g.setLineDash([]); g.fillStyle = 'rgba(255,246,214,.75)'; g.fillRect(X + z / 2 - z * 0.12, Y + z / 2 - 1.5, z * 0.24, 3); g.fillRect(X + z / 2 - 1.5, Y + z / 2 - z * 0.12, 3, z * 0.24); }
  }
  g.restore();
}
// red arrows on the sides that this spot hits. from: SPOTS[i].from
export function drawDanger(g, Z, from, x, y, z, t) {
  const W = Z.w * z, H = Z.h * z, w = Math.sin(t * 4) * 4, arrow = (X, Y, a, k) => { g.save(); g.translate(X, Y); g.rotate(a); g.translate(w, 0); g.globalAlpha = 0.35 + 0.65 * Math.min(1, k * 1.6); const s = 0.75 + 0.45 * Math.min(1, k * 1.4); g.scale(s, s); g.fillStyle = '#ff5a42'; g.strokeStyle = '#fff4e0'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(14, 0); g.lineTo(-2, -13); g.lineTo(-2, -5); g.lineTo(-15, -5); g.lineTo(-15, 5); g.lineTo(-2, 5); g.lineTo(-2, 13); g.closePath(); g.fill(); g.stroke(); g.restore(); };
  if (from.bow) for (let r = 0; r < Z.h; r += 1) arrow(x + W + z * 0.95 + 16, y + (r + 0.5) * z, Math.PI, from.bow); if (from.stern) for (let r = 0; r < Z.h; r++) arrow(x - z * 0.3 - 18, y + (r + 0.5) * z, 0, from.stern); if (from.side) for (let c = 0; c < Z.w; c++) { arrow(x + (c + 0.5) * z, y - z * 0.22 - 16, Math.PI / 2, from.side * 0.6); arrow(x + (c + 0.5) * z, y + H + z * 0.22 + 16, -Math.PI / 2, from.side * 0.6); }
}
// what hits her. p: 0 (far) .. 1 (there), X,Y where it lands, a: the way it's heading
export function drawThreat(g, spot, from, X, Y, a, p, z, t) {
  const far = z * 4.2 * (1 - p); g.save(); g.translate(X - Math.cos(a) * far, Y - Math.sin(a) * far); g.globalAlpha = Math.min(1, p * 3);
  if (spot === 'cove') { const s = z / 60; g.scale(s, s); g.fillStyle = 'rgba(0,20,40,.35)'; ell(g, 3, 6, 30, 25); g.fill(); g.fillStyle = '#6e7c86'; g.beginPath(); for (let i = 0; i < 9; i++) { const A = i / 9 * TAU, R = 24 + hash(i + 2) * 8; g.lineTo(Math.cos(A) * R, Math.sin(A) * R * 0.86); } g.fill(); g.fillStyle = '#9fb0ba'; ell(g, -6, -8, 13, 8, -0.4); g.fill(); g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 3; ell(g, 0, 3, 33 + Math.sin(t * 6) * 2, 27); g.stroke(); }
  else if (spot === 'deep') { g.rotate(from === 'stern' ? 0 : from === 'bow' ? 0 : a); drawCatch(g, 'shark', -z * 0.4, 0, z / 60 * 3.2, t * 1.6, from === 'bow'); }
  else { g.rotate(a); const w = z * 1.7; for (let i = 0; i < 3; i++) { g.strokeStyle = ['#e8f8ff', 'rgba(150,205,225,.9)', 'rgba(80,140,170,.8)'][i]; g.lineWidth = z * [0.13, 0.2, 0.26][i]; g.lineCap = 'round'; g.beginPath(); g.moveTo(-z * 0.5 - i * z * 0.17, -w); g.quadraticCurveTo(z * 0.35 - i * z * 0.17, 0, -z * 0.5 - i * z * 0.17, w); g.stroke(); } g.fillStyle = '#fff'; for (let i = 0; i < 9; i++) { ell(g, -z * 0.1 + Math.sin(i * 3 + t * 9) * z * 0.1, (i - 4) * w * 0.2, z * 0.07, z * 0.07); g.fill(); } }
  g.restore();
}
export { drawCatch };
