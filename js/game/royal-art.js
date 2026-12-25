// 🦚🐅 The two animals of Mackinac Menagerie (stage c_michigan): a peacock and a white tiger, each on its own ice floe.
// Seen from the front and a little above, like the pets (pet-art.js), about 56 units wide. They are pets you can win as well (pets.js).
const { sin, cos, PI, abs, max } = Math, TAU = PI * 2;
const ell = (g, c, x, y, rx, ry = rx, a = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, a, 0, TAU); g.fill(); };
const line = (g, c, w, ...p) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 4) g.quadraticCurveTo(p[i], p[i + 1], p[i + 2], p[i + 3]); g.stroke(); };
const grad = (g, x1, y1, x2, y2, ...stops) => { const q = g.createLinearGradient(x1, y1, x2, y2); stops.forEach((c, i) => q.addColorStop(i / (stops.length - 1), c)); return q; };

/* ---------- the ice they ride on ---------- */
const RIM = [[-28, 9], [-24, 4], [-13, 1.6], [0, 0.6], [14, 1.8], [25, 4.4], [28.4, 9], [23, 13.6], [11, 16.4], [-4, 17], [-18, 15.2], [-26, 12.4]];
const rim = (g, dy = 0) => { g.beginPath(); RIM.forEach(([x, y], i) => (i ? g.lineTo(x, y + dy) : g.moveTo(x, y + dy))); g.closePath(); };
export function iceFloe(g, t) {
  const p = (t * 0.4) % 1; g.strokeStyle = `rgba(255,255,255,${0.5 * (1 - p)})`; g.lineWidth = 1; g.beginPath(); g.ellipse(0, 12, 28 + p * 2.4, 9 + p * 2, 0, 0, TAU); g.stroke();
  g.lineJoin = 'round'; rim(g, 3.4); g.fillStyle = grad(g, 0, 10, 0, 21, '#8fd0ea', '#3f8fb8'); g.fill(); g.strokeStyle = 'rgba(20,70,110,.55)'; g.lineWidth = 0.8; g.stroke();
  rim(g); g.fillStyle = grad(g, -20, 0, 20, 18, '#ffffff', '#eef8fd', '#c4e4f2'); g.fill(); g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 0.9; g.stroke();
  line(g, 'rgba(110,180,212,.6)', 0.6, -25, 8, -20, 10.4, -21, 13); line(g, 'rgba(110,180,212,.6)', 0.6, 24, 6.4, 20, 8, 21, 12);
}

/* ---------- peacock ---------- */
// one tail feather, painted once: a thin quill with loose green barbs and the gold, bronze, turquoise and navy eye at the tip
let quill = null; const QL = 32, QS = 9;
function feather() {
  if (quill) return quill; quill = document.createElement('canvas'); quill.width = 12 * QS; quill.height = QL * QS; const g = quill.getContext('2d'); g.scale(QS, QS); g.translate(6, QL); g.lineCap = 'round';
  for (let i = 0; i < 46; i++) { const u = i / 45, y = -4 - u * 23, l = 1.5 + u * 3.2; for (const s of [-1, 1]) line(g, ['#0f6b4a', '#1f8f55', '#4fae4a', '#157a68'][(i + (s > 0 ? 1 : 0)) % 4], 0.42, 0, y + 1.4, s * l * 0.6, y - 0.2, s * l, y - 2.4); }
  line(g, '#e6d9a0', 0.45, 0, 0, 0.2, -12, 0, -25);
  ell(g, '#2f8a3c', 0, -26.4, 4.7, 5.2); ell(g, '#b6c83a', 0, -26.4, 4, 4.5); ell(g, '#c8812a', 0, -26.2, 3.3, 3.7); ell(g, '#22b8c4', 0, -25.8, 2.5, 2.8); g.fillStyle = '#14206e';
  g.beginPath(); g.moveTo(0, -23.6); g.bezierCurveTo(-2.6, -24.6, -2, -27.8, -0.7, -27.4); g.quadraticCurveTo(0, -26.6, 0.7, -27.4); g.bezierCurveTo(2, -27.8, 2.6, -24.6, 0, -23.6); g.fill(); ell(g, 'rgba(190,255,255,.8)', -1.2, -27.6, 0.7, 0.4, -0.5);
  return quill;
}
// fan: 1 = tail wide open, 0 = folded behind it
export function drawPeacock(g, t, fan = 1) {
  iceFloe(g, t); g.save(); g.translate(0, 9.6); g.scale(0.86, 0.86); g.translate(0, -9.6); g.lineCap = 'round'; ell(g, 'rgba(60,110,150,.28)', 1, 9.6, 13 + fan * 6, 3); const q = feather(), beat = t * 2.5, F = 0.1 + 0.9 * fan;
  g.save(); g.translate(0, 4.4); // the fan: three rows, longest at the back, all shivering a little
  for (const [n, spread, len, off] of [[17, 1.62, 1.2, 0], [14, 1.5, 0.95, 0.5], [11, 1.36, 0.71, 0.25]]) for (let i = 0; i < n; i++) {
    const u = (i / (n - 1) - 0.5) * 2, a = u * spread * F + sin(beat * 2 + i * 1.7 + off * 5) * 0.012 * (1 + fan), k = len * (1 - 0.1 * abs(u) * fan) * (0.86 + 0.14 * fan);
    g.save(); g.rotate(a); g.scale(k, k); g.drawImage(q, -6, -QL, 12, QL); g.restore();
  }
  for (let i = 0; i < 9; i++) { const a = (i / 8 - 0.5) * 2.3 * F; g.save(); g.rotate(a); ell(g, i % 2 ? '#1f9a7a' : '#2fb48a', 0, -9, 2.3, 5.4); g.restore(); } g.restore(); // short scales where the tail begins
  for (const s of [-1, 1]) { line(g, '#8a7a68', 1.1, s * 2.4, 6, s * 2.6, 8, s * 2.8, 10.4); for (const d of [-1.8, 0, 1.8]) line(g, '#8a7a68', 0.8, s * 2.8, 10.2, s * 2.8 + d * 0.6, 11, s * 2.8 + d, 11.5); }
  const sway = sin(beat) * 0.7; g.fillStyle = grad(g, -7, -4, 7, 8, '#2f7af0', '#1440b8', '#0c2470'); g.strokeStyle = '#081a50'; g.lineWidth = 0.7; // body and neck in one sweep
  g.beginPath(); g.moveTo(-1.9 + sway, -17); g.bezierCurveTo(-3.4 + sway, -11, -2.6, -8, -5.4, -4); g.bezierCurveTo(-8.8, 0.6, -7.4, 7.6, 0, 8.2); g.bezierCurveTo(7.4, 7.6, 8.8, 0.6, 5.4, -4); g.bezierCurveTo(2.6, -8, 3.4 + sway, -11, 1.9 + sway, -17); g.closePath(); g.fill(); g.stroke();
  for (const s of [-1, 1]) { g.fillStyle = grad(g, s * 4, -2, s * 8, 7, '#c89a62', '#7a4e2a'); g.beginPath(); g.moveTo(s * 5.2, -2.6); g.bezierCurveTo(s * 9.8, 0, s * 9, 6, s * 4.8, 7.4); g.quadraticCurveTo(s * 6.4, 2.6, s * 5.2, -2.6); g.fill(); g.strokeStyle = 'rgba(60,30,10,.7)'; g.lineWidth = 0.5; g.stroke(); for (let i = 0; i < 3; i++) line(g, 'rgba(50,26,10,.6)', 0.4, s * (6 + i * 0.3), 0.6 + i * 2, s * 7.4, 1 + i * 2, s * 8, 2 + i * 1.7); }
  for (let r = 0; r < 5; r++) for (let i = 0; i <= r % 2 + 2; i++) { const n = r % 2 + 2, x = (i - n / 2) * 2.5, y = -3.6 + r * 2.1; g.strokeStyle = `rgba(110,220,255,${0.55 - r * 0.06})`; g.lineWidth = 0.55; g.beginPath(); g.arc(x, y, 1.25, 0.3, PI - 0.3); g.stroke(); } // glossy breast scales
  line(g, 'rgba(120,230,255,.75)', 0.9, -1.4 + sway, -14, -2.4 + sway * 0.6, -9, -3.6, -4.4);
  const hx = sway * 1.2, hy = -18.6; for (let i = -2; i <= 2; i++) { const x = hx + i * 2.1 + sway * 0.5, y = hy - 8 + abs(i) * 0.7; line(g, '#123a8a', 0.42, hx + i * 0.4, hy - 2.4, hx + i * 1.2, hy - 5, x, y); ell(g, '#1fb0c8', x, y, 0.95, 1.2, i * 0.25); ell(g, '#0c2a80', x, y + 0.1, 0.45, 0.6); }
  ell(g, grad(g, hx - 3, hy - 3, hx + 3, hy + 3, '#3a8af8', '#1846c0'), hx, hy, 3.5, 3.4); g.strokeStyle = '#081a50'; g.lineWidth = 0.6; g.stroke(); const shut = sin(t * 1.25 + 1) > 0.985;
  for (const s of [-1, 1]) { ell(g, '#ffffff', hx + s * 1.9, hy - 0.8, 1.35, 1.2, s * 0.3); ell(g, '#ffffff', hx + s * 2, hy + 1.2, 1.1, 0.6, s * 0.4); if (shut) line(g, '#10131e', 0.5, hx + s * 1.1, hy - 0.4, hx + s * 1.8, hy + 0.2, hx + s * 2.5, hy - 0.4); else { ell(g, '#10131e', hx + s * 1.75, hy - 0.45, 0.85, 0.95); ell(g, '#ffffff', hx + s * 1.75 - 0.25, hy - 0.8, 0.3); } }
  g.fillStyle = '#d8ccb4'; g.strokeStyle = '#6a5a44'; g.lineWidth = 0.45; g.beginPath(); g.moveTo(hx - 1.05, hy + 0.5); g.quadraticCurveTo(hx, hy - 0.4, hx + 1.05, hy + 0.5); g.quadraticCurveTo(hx + 0.6, hy + 2.6, hx, hy + 3.4); g.quadraticCurveTo(hx - 0.6, hy + 2.6, hx - 1.05, hy + 0.5); g.fill(); g.stroke();
  g.restore();
}

/* ---------- white tiger ---------- */
const COAT = '#fbfcff', SHADE = '#b8c6da', MARK = '#2c2f3c', EDGE = '#6e7c94';
// a stripe that starts wide and ends in a point: from x, y, bending, to x2, y2
const stripe = (g, x, y, bx, by, x2, y2, w) => { const a = Math.atan2(y2 - y, x2 - x) + PI / 2, dx = cos(a) * w / 2, dy = sin(a) * w / 2; g.beginPath(); g.moveTo(x - dx, y - dy); g.quadraticCurveTo(bx - dx, by - dy, x2, y2); g.quadraticCurveTo(bx + dx, by + dy, x + dx, y + dy); g.closePath(); g.fill(); };
export function drawWhiteTiger(g, t) {
  iceFloe(g, t); g.lineCap = 'round'; g.lineJoin = 'round'; const b = t * 2.5, breathe = sin(b) * 0.25; ell(g, 'rgba(60,110,150,.3)', 1, 10.4, 24, 4);
  const tip = sin(b) * 2.4; // the tail curls up behind it, ringed in black
  for (const [c, w] of [[EDGE, 5], [COAT, 3.9]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(17, 5); g.bezierCurveTo(27, 5, 27, -6, 23.5 + tip * 0.4, -11); g.quadraticCurveTo(21.6 + tip, -15, 25 + tip, -17); g.stroke(); }
  g.strokeStyle = MARK; g.lineWidth = 3.9; g.setLineDash([1.5, 3.1]); g.lineCap = 'butt'; g.beginPath(); g.moveTo(17, 5); g.bezierCurveTo(27, 5, 27, -6, 23.5 + tip * 0.4, -11); g.stroke(); g.setLineDash([]); g.lineCap = 'round'; line(g, MARK, 3.9, 22.9 + tip * 0.8, -14.4, 23 + tip, -16.4, 25 + tip, -17);
  // body lying down: the back, then the haunch
  const body = () => { g.beginPath(); g.moveTo(-14, 8.6); g.bezierCurveTo(-18, 0, -12, -9 - breathe, -1, -8.6 - breathe); g.bezierCurveTo(9, -8.6 - breathe, 21, -7, 22, 3); g.bezierCurveTo(22.4, 9, 18, 10.8, 10, 10.8); g.lineTo(-10, 10.8); g.closePath(); };
  body(); g.fillStyle = grad(g, 0, -9, 0, 11, COAT, '#eef2f9', SHADE); g.fill(); g.save(); g.clip(); g.fillStyle = MARK;
  for (const [x, y, bx, by, x2, y2, w] of [[1, -10, 0, -5, 2.6, -0.4, 2], [5, -10, 5, -5, 7.4, 1, 2.1], [9.4, -10, 9.6, -5, 11, -1.4, 2], [13.6, -9.4, 14.4, -5, 14, -2.2, 1.9], [18, -7, 18, -4, 16.6, -1.6, 1.8], [3, 12, 3.6, 7, 5.6, 3.8, 1.5], [7.6, 12, 8, 8, 8.4, 5, 1.3]]) stripe(g, x, y, bx, by, x2, y2, w); g.restore();
  body(); g.strokeStyle = EDGE; g.lineWidth = 0.8; g.stroke();
  ell(g, grad(g, 10, -3, 20, 11, COAT, '#e4eaf4', SHADE), 15.6, 4.4, 7, 6.6); g.strokeStyle = EDGE; g.lineWidth = 0.7; g.beginPath(); g.arc(15.6, 4.4, 6.8, 2.6, 5.6); g.stroke(); g.fillStyle = MARK; stripe(g, 21.8, 1, 18, 0, 15.4, 1.4, 1.8); stripe(g, 22.4, 4.6, 19, 3.6, 16, 5, 1.8); stripe(g, 21, 8, 18, 7, 15.6, 8.2, 1.5);
  const paw = (x, y, w) => { g.fillStyle = grad(g, 0, y - 3, 0, y + 3, COAT, '#d4deec'); g.strokeStyle = EDGE; g.lineWidth = 0.7; g.beginPath(); g.ellipse(x, y, w, 2.9, 0, 0, TAU); g.fill(); g.stroke(); for (const d of [-0.36, 0.1, 0.5]) line(g, EDGE, 0.5, x + w * d, y + 0.6, x + w * d, y + 1.6, x + w * d, y + 2.4); };
  paw(12.6, 10.6, 5.2); // hind paw, then the two front legs stretched out in front
  for (const [x, dx] of [[-15, -1.6], [-4, 1.4]]) { g.fillStyle = grad(g, x - 4, 0, x + 4, 0, COAT, '#dce4f0'); g.strokeStyle = EDGE; g.lineWidth = 0.8; g.beginPath(); g.moveTo(x - 3.4, 2); g.quadraticCurveTo(x - 4.4, 8, x - 4 + dx, 12); g.lineTo(x + 4 + dx, 12); g.quadraticCurveTo(x + 4.4, 8, x + 3.4, 2); g.fill(); g.stroke(); g.fillStyle = MARK; stripe(g, x - 4, 6.4, x - 1, 5.8, x + 1, 7, 1.3); stripe(g, x + 4, 8.4, x + 1.4, 7.8, x - 0.4, 9, 1.2); paw(x + dx, 12.4, 4.9); }
  // the head
  g.save(); g.translate(-9.4, -9); g.rotate(sin(b) * 0.035); const E = '#f3b0b8';
  for (const s of [-1, 1]) { ell(g, MARK, s * 8.6, -9.4, 4.4, 4.2); ell(g, '#ffffff', s * 8.9, -10.6, 1.9, 1.5, s * 0.4); ell(g, COAT, s * 8, -8.2, 3.3, 3); ell(g, E, s * 8.2, -8.4, 2, 2); }
  const face = () => { g.beginPath(); g.moveTo(0, -11.6); g.bezierCurveTo(6.6, -11.8, 10.6, -7.6, 10.8, -2.6); g.lineTo(13.6, 0.4); g.lineTo(11.4, 1.2); g.lineTo(13, 4); g.lineTo(10, 4); g.lineTo(10.4, 7); g.quadraticCurveTo(6, 10.6, 0, 10.8); g.quadraticCurveTo(-6, 10.6, -10.4, 7); g.lineTo(-10, 4); g.lineTo(-13, 4); g.lineTo(-11.4, 1.2); g.lineTo(-13.6, 0.4); g.lineTo(-10.8, -2.6); g.bezierCurveTo(-10.6, -7.6, -6.6, -11.8, 0, -11.6); g.closePath(); };
  face(); g.fillStyle = grad(g, 0, -12, 0, 11, '#ffffff', COAT, '#d6e0ee'); g.fill(); g.save(); g.clip(); g.fillStyle = MARK;
  stripe(g, 0, -12.4, 0, -9, 0, -5.6, 1.7); for (const s of [-1, 1]) for (const [x, y, bx, by, x2, y2, w] of [[2.2, -12, 2.6, -9, 1.6, -7.4, 1.5], [5.2, -11.6, 5, -9, 2.8, -7, 1.6], [8.2, -9.4, 6.6, -8.2, 5, -7.8, 1.5], [14, -2.4, 10.6, -3, 8.4, -1.6, 1.8], [14.4, 1.6, 10.8, 0.6, 8.6, 2, 1.7], [13, 5.4, 10, 4, 7.8, 5.2, 1.6], [9, 10, 7.6, 8, 6, 7.6, 1.3]]) stripe(g, s * x, y, s * bx, by, s * x2, y2, w); g.restore();
  face(); g.strokeStyle = EDGE; g.lineWidth = 0.8; g.stroke(); const shut = sin(t * 1.25 + 2.2) > 0.975;
  for (const s of [-1, 1]) { const x = s * 4.7, y = -1.4; g.fillStyle = MARK; if (shut) line(g, MARK, 1, x - 2.4, y + 0.2, x, y + 1.7, x + 2.4, y + 0.2); else { ell(g, MARK, x, y, 3.1, 2.7, s * -0.2); ell(g, grad(g, x, y - 2.4, x, y + 2.4, '#3f9ae8', '#a8ecff'), x, y + 0.1, 2.45, 2.25); ell(g, '#0c1424', x, y, 1.05, 1.35); ell(g, '#ffffff', x - 0.9, y - 1, 0.75); ell(g, 'rgba(255,255,255,.8)', x + 0.9, y + 1, 0.35); line(g, MARK, 0.9, x - s * 3, y + 1.6, x - s * 1.2, y - 3.2, x + s * 3.2, y - 1.6); } stripe(g, s * 2.6, -5.6, s * 4.6, -6.6, s * 7, -5, 1.1); }
  for (const s of [-1, 1]) ell(g, grad(g, 0, 2.6, 0, 8.6, '#ffffff', '#e6edf6'), s * 2.6, 5.6, 3.5, 2.8); ell(g, '#eef3fa', 0, 8.6, 2.8, 1.7);
  g.fillStyle = '#f08a9a'; g.strokeStyle = '#a8485c'; g.lineWidth = 0.5; g.beginPath(); g.moveTo(-2.2, 2.3); g.quadraticCurveTo(0, 1.5, 2.2, 2.3); g.quadraticCurveTo(1.6, 4.2, 0, 4.7); g.quadraticCurveTo(-1.6, 4.2, -2.2, 2.3); g.fill(); g.stroke(); line(g, '#5a5468', 0.7, 0, 4.7, 0, 5.4, 0, 6.2); for (const s of [-1, 1]) { line(g, '#5a5468', 0.7, 0, 6.2, s * 1.5, 7.9, s * 3.4, 6.8); for (const [x, y] of [[2.6, 5], [3.8, 5.8], [2.7, 6.4]]) ell(g, '#7a8498', s * x, y, 0.3); for (const [y, e] of [[4.8, 2.6], [5.8, 6], [6.6, 9]]) line(g, 'rgba(255,255,255,.95)', 0.45, s * 4.4, y, s * 9, y - 0.4, s * 14.6, e); }
  g.restore();
}
// in a stage the peacocks open and fold their tails; c.mood makes each one keep its own time
export const ROYAL = { peacock: (g, t, c) => { const s = sin(t * 0.22 + c.mood * 1.7); drawPeacock(g, t, 0.28 + 0.72 * max(0, Math.min(1, 0.72 + s * 1.3))); }, whitetiger: drawWhiteTiger };
