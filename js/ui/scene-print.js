// 🖨️ Filament Foundry as a view behind the Build screen (scenes.js), just for show. Maestro Filament hovers on the right, prints a boat or
// an obstacle and throws it in the river; it floats down to your boat and blows up against the bow. Your boat sits further left and
// smaller here to make room (ship). Everything follows from the time alone, so nothing has to be remembered between pictures.
import { drawVillain34 } from '../game/villain34.js';
import { drawPrint, drawBit, FILAMENT, PRINT_DECOR } from '../game/print-art.js';
import { linesOf } from '../game/villain-lines.js';
const { sin, cos, PI, abs, max, min, floor, exp } = Math, TAU = PI * 2;
const hash = n => { const s = sin(n * 127.1) * 43758.5453; return s - floor(s); }, ease = k => { k = max(0, min(1, k)); return k * k * (3 - 2 * k); };
const dot = (g, c, x, y, rx, ry = rx) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.fill(); };
const glow = (g, c, x, y, r, a) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${c},${a})`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); };
const row = (E, gap, speed, pad, f) => { const o = E.T * speed; for (let i = floor((o - pad) / gap); i * gap < o + E.W + pad; i++) f(i * gap - o, i); };
const EVERY = 3.5, FLY = 0.85, BLAST = 1.2; // seconds: from one print to the next, in the air, and blowing up
const thing = n => ({ m: ((n * 5) % 6 + 6) % 6, c: ((n * 7 + (n >> 2)) % 6 + 6) % 6 });
const boss = ({ W, H, T }) => ({ x: W * 0.86 + sin(T * 0.6) * W * 0.008, y: H * 0.4 + sin(T * 1.4) * H * 0.014, s: H * 0.00292 });
const landX = E => E.W * 0.725, speed = E => E.W * 0.082, hitAt = E => FLY + max(0.3, (landX(E) - E.bow - E.H * 0.05) / speed(E)); // when it reaches you, counted from the throw
// f(n, age): everything he has thrown that's still about
const thrown = (E, f) => { const now = floor(E.T / EVERY); for (let n = now - 1 - Math.ceil((hitAt(E) + BLAST) / EVERY); n < now; n++) { const age = E.T - (n + 1) * EVERY; if (age >= 0 && age < hitAt(E) + BLAST) f(n, age); } };

/* ---------- the foundry behind ---------- */
const kept = {}, sharp = () => max(1, min(1.5, devicePixelRatio || 1));
function strip(id, w, h, draw) { const q = sharp(), key = `${floor(h)}|${q}`; if (kept[id]?.key !== key) { const c = document.createElement('canvas'); c.width = Math.ceil(w * q); c.height = Math.ceil(h * q); const g = c.getContext('2d'); g.scale(q, q); draw(g); kept[id] = { key, c }; } return kept[id].c; }
function halls(E) { // sheds with saw-tooth roofs, lit windows and chimneys
  const h = E.H * 0.3; return strip('halls', 1200, h, g => { for (let i = 0; i < 10; i++) { const x = i * 120, w = 112, t = h * (0.34 + hash(i * 3) * 0.24), c = i % 2 ? '#2c4a5e' : '#345468'; g.fillStyle = c; g.fillRect(x, h - t, w, t); for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(x + k * w / 3, h - t + 1); g.lineTo(x + k * w / 3, h - t - 20); g.lineTo(x + (k + 1) * w / 3, h - t + 1); g.fill(); } g.fillStyle = 'rgba(255,200,110,.85)'; for (let k = 0; k < 5; k++) if (hash(i * 9 + k) > 0.25) g.fillRect(x + 10 + k * 20, h - t + 14, 11, 9); if (hash(i * 5) > 0.45) { g.fillStyle = '#28404f'; g.fillRect(x + 78, h - t - 62, 13, 64); g.fillStyle = '#ff8a2a'; g.fillRect(x + 78, h - t - 56, 13, 5); } } });
}
function quay(E) { // the near bank: little printers, spools and a few signs
  const h = E.H * 0.34; return strip('quay', 1500, h, g => { const b = h * 0.9; g.fillStyle = '#3b4d5b'; g.fillRect(0, b, 1500, h - b); g.fillStyle = '#ff8a2a'; g.fillRect(0, b, 1500, 3.4); g.fillStyle = '#22303c'; for (let x = 0; x < 1500; x += 25) { g.beginPath(); g.moveTo(x, b + 3.4); g.lineTo(x + 11, b + 3.4); g.lineTo(x + 6, b + 10); g.lineTo(x - 5, b + 10); g.fill(); }
    for (let i = 0; i < 17; i++) { const s = E.H * (0.05 + hash(i * 7) * 0.026), k = [0, 3, 1, 4, 2][i % 5]; g.save(); g.translate(56 + i * 86, b - s * 1.2); PRINT_DECOR.printer(g, 0, 0, s, '', (k + 5 * (i % 6) + 0.5) / 97 + 0.0001, 2 + i * 1.9); g.restore(); }
    [['FILAMENT FOUNDRY', 330, '#ffb04a'], ['NO SUPPORTS. NO MERCY.', 830, '#5ae8e0'], ['DAYS SINCE LAST JAM: 0', 1290, '#ff7ac0']].forEach(([s, x, c]) => { const y = b - E.H * 0.2; g.font = '15px "Lilita One", sans-serif'; const w = g.measureText(s).width + 26; g.fillStyle = '#26343f'; g.fillRect(x - w * 0.32, y, 5, b - y); g.fillRect(x + w * 0.32 - 5, y, 5, b - y); g.fillStyle = '#14202a'; g.strokeStyle = c; g.lineWidth = 2.6; g.beginPath(); g.roundRect(x - w / 2, y - 15, w, 30, 6); g.fill(); g.stroke(); g.fillStyle = c; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y + 1); }); });
}
// a printer the size of a cathedral, working on a ship
function giant(E, x, n) {
  const { g, H, T } = E, h = H * (0.4 + hash(n * 3) * 0.1), w = h * 0.82, y = H * 0.645, k = (T * 0.035 + hash(n)) % 1.12, col = ((n * 5) % 6 + 6) % 6; g.fillStyle = '#4d6f80'; for (const s of [-1, 1]) g.fillRect(x + s * w / 2 - w * 0.03, y - h, w * 0.06, h); g.fillRect(x - w * 0.56, y - h, w * 1.12, h * 0.06); g.fillStyle = '#6d92a2'; for (const s of [-1, 1]) g.fillRect(x + s * w / 2 - w * 0.03, y - h, w * 0.018, h);
  const s = w * 0.0145; g.save(); g.globalAlpha = 0.72; g.translate(x, y - h * 0.04); g.scale(s, s); drawPrint(g, [0, 1, 5, 2][((n % 4) + 4) % 4], col, min(1, k)); g.restore(); const by = y - h * 0.04 - min(1, k) * 50 * s, hx = x + (k < 1 ? sin(T * 1.6 + n) * w * 0.3 : w * 0.36); g.fillStyle = '#3e5c6c'; g.fillRect(x - w / 2, by - h * 0.1, w, h * 0.024); g.fillStyle = '#33505f'; g.fillRect(hx - w * 0.045, by - h * 0.13, w * 0.09, h * 0.09); g.fillStyle = '#ffb45a'; g.beginPath(); g.moveTo(hx - w * 0.02, by - h * 0.04); g.lineTo(hx + w * 0.02, by - h * 0.04); g.lineTo(hx, by); g.fill(); if (k < 1) glow(g, '255,190,90', hx, by, w * 0.12, 0.9); dot(g, sin(T * 3 + n) > 0 ? '#ff5a4a' : '#7a3a3a', x + w * 0.5, y - h - 4, 2.6);
}

/* ---------- him, and what he throws ---------- */
function maestro(E) {
  const { g, W, H, T } = E, B = boss(E), n = floor(T / EVERY), u = (T / EVERY - n) * EVERY, p = thing(n), k = (u - 0.45) / (EVERY - 0.95), chat = u > 0.7 && u < 3 && ((n % 2) + 2) % 2 === 1; dot(g, 'rgba(6,40,56,.3)', B.x, H * 0.79, H * 0.24, H * 0.022);
  g.save(); g.translate(B.x, B.y); g.scale(B.s, B.s); drawVillain34(g, 'filament', 0, 0, T, { cool: EVERY - u, fired: n > 0 ? u : 9, talk: chat ? 0.25 + 0.6 * abs(sin(T * 9) * sin(T * 5.3 + 1)) : u < 0.5 ? 0.8 : 0, lean: sin(T * 0.6) * 0.04, print: { k: max(0, k), m: p.m, c: p.c } }); g.restore();
  if (u < 0.75 || chat) { const L = linesOf('filament'), list = chat ? L.taunt : L.fire, s = list[(floor(n / (chat ? 2 : 1)) * 5 + 3) % list.length]; if (chat || n % 3 === 0) say(E, s, chat ? min((u - 0.7) * 6, (3 - u) * 6, 1) : min((0.75 - u) * 6, 1)); }
}
function say(E, s, k) {
  if (k <= 0) return; const { g, W, H } = E, F = H * 0.042, x = W * 0.655, y = H * 0.115; g.save(); g.font = `${F}px "Lilita One", sans-serif`; const rows = ['']; for (const w of s.split(' ')) { const r = rows[rows.length - 1], q = r ? r + ' ' + w : w; if (r && g.measureText(q).width > W * 0.17) rows.push(w); else rows[rows.length - 1] = q; } const w = max(...rows.map(r => g.measureText(r).width)) + F * 1.5, h = rows.length * F * 1.14 + F * 0.9;
  g.translate(x, y); g.scale(0.7 + 0.3 * k, 0.7 + 0.3 * k); g.globalAlpha = k; g.lineJoin = 'round'; g.fillStyle = '#fffaf0'; for (const [c, q] of [['#1a1024', F * 0.4], ['#ff7a1a', F * 0.2]]) { g.strokeStyle = c; g.lineWidth = q; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, F * 0.6); g.moveTo(w / 2 - F * 0.2, -F * 0.3); g.lineTo(w / 2 + F * 1.1, h * 0.3); g.lineTo(w / 2 - F * 0.2, F * 0.6); g.stroke(); } g.beginPath(); g.moveTo(w / 2 - F * 0.4, -F * 0.3); g.lineTo(w / 2 + F * 1.1, h * 0.3); g.lineTo(w / 2 - F * 0.4, F * 0.6); g.fill(); g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, F * 0.6); g.fill(); g.fillStyle = '#24142e'; g.textAlign = 'center'; g.textBaseline = 'middle'; rows.forEach((r, i) => g.fillText(r, 0, (i - (rows.length - 1) / 2) * F * 1.14)); g.restore();
}
const line = E => E.H * 0.835; // where they float
function flotsam(E, n, age) {
  const { g, W, H, T } = E, p = thing(n), s = H * 0.0031, hit = hitAt(E), X = landX(E), Y = line(E), v = speed(E); g.save();
  if (age < FLY) { const B = boss({ ...E, T: T - age }), f = age / FLY, x0 = B.x - 49 * B.s, y0 = B.y - 4 * B.s, k = B.s * 0.92 + (s - B.s * 0.92) * f; g.translate(x0 + (X - x0) * f, y0 + (Y - y0) * f - sin(f * PI) * H * 0.2); g.scale(k, k); g.translate(0, -20); g.rotate(-TAU * ease(f)); g.translate(0, 20); drawPrint(g, p.m, p.c); g.restore(); return; }
  if (age < hit) { const a = age - FLY, x = X - a * v, dip = exp(-a * 3.4) * sin(a * 13) * H * 0.03; for (let i = 0; i < 6; i++) { const q = (T * 0.9 + i / 6) % 1; dot(g, `rgba(255,255,255,${0.6 * (1 - q)})`, x + H * 0.05 + q * H * 0.12, Y + H * 0.004 + sin(i * 2) * 2, H * 0.012 * (0.5 + q), H * 0.006); } if (a < 0.55) splash(E, X, Y, a / 0.55, n); g.translate(x, Y + dip + sin(T * 2.6 + n) * H * 0.006); g.rotate(sin(T * 2.1 + n * 2) * 0.08); g.scale(s, s); drawPrint(g, p.m, p.c); g.restore(); return; }
  boom(E, E.bow + H * 0.015, Y - H * 0.055, (age - hit) / BLAST, n, p.c); g.restore();
}
function splash({ g, H }, x, y, k, n) { for (let i = 0; i < 12; i++) { const a = (i / 11 - 0.5) * 2, h = H * (0.1 + hash(i + n) * 0.1); dot(g, `rgba(235,252,255,${0.95 * (1 - k)})`, x + a * H * 0.12 * k, y - sin(min(1, k * 1.05) * PI) * h * (1 - abs(a) * 0.5), H * 0.009 * (1.2 - k * 0.5)); } g.strokeStyle = `rgba(255,255,255,${0.8 * (1 - k)})`; g.lineWidth = 2.4; g.beginPath(); g.ellipse(x, y, H * 0.15 * k, H * 0.03 * k, 0, 0, TAU); g.stroke(); }
function boom(E, x, y, k, n, c) {
  const { g, H } = E, R = H * 0.205, o = 1 - (1 - k) ** 3; for (let i = 0; i < 9; i++) { const a = i * 2.4 + n, d = R * 0.62 * o * (0.5 + hash(i + n) * 0.6), r = R * (0.24 + hash(i * 3 + n) * 0.2) * (0.6 + o * 0.9); glow(g, '58,50,70', x + cos(a) * d, y + sin(a) * d * 0.8 - k * H * 0.08, r * 1.5, 0.75 * max(0, 1 - k)); } // smoke
  if (k < 0.62) { const f = 1 - k / 0.62; for (const [q, z] of [['255,90,30', 1], ['255,170,50', 0.72], ['255,240,170', 0.42]]) for (let i = 0; i < 7; i++) { const a = i * 0.9 + n * 1.3, d = R * 0.5 * o * z; glow(g, q, x + cos(a) * d, y + sin(a) * d * 0.85, R * 0.62 * z * (0.5 + o * 0.6), f); } } if (k < 0.3) glow(g, '255,250,220', x, y, R * 2.2, 0.95 * (1 - k / 0.3));
  g.strokeStyle = `rgba(255,255,255,${0.75 * max(0, 1 - k * 1.8)})`; g.lineWidth = H * 0.009; g.beginPath(); g.ellipse(x, y, R * 1.5 * o, R * 1.2 * o, 0, 0, TAU); g.stroke();
  for (let i = 0; i < 15; i++) { const a = -PI * (0.08 + hash(i * 2.3 + n) * 0.84), v = H * (0.34 + hash(i * 3.1 + n) * 0.36), t = k * BLAST; g.save(); g.globalAlpha = min(1, (1 - k) * 3); g.translate(x + cos(a) * v * t, y + sin(a) * v * t + H * 0.62 * t * t); g.rotate(t * (4 + i) * (i % 2 ? 1 : -1)); drawBit(g, i % 4 ? c : c + 1, H * (0.011 + hash(i) * 0.014), i + n); g.restore(); } // the bits of it
}

export const PRINT_VIEW = {
  name: 'Filament Foundry', icon: '🖨️', tint: ['rgba(255,150,70,.1)', 'rgba(255,170,90,.1)', 'rgba(20,120,140,.12)'], ship: { at: 0.31, size: 0.7 },
  // the kick your boat gets from each explosion
  jolt(E) { let k = 0; thrown(E, (n, age) => { const a = age - hitAt(E); if (a > 0) k += exp(-a * 5) * cos(a * 17) * E.H * 0.016; }); return k; },
  back(E) {
    const { g, W, H, T } = E, sky = g.createLinearGradient(0, 0, 0, H * 0.67); sky.addColorStop(0, '#173a5a'); sky.addColorStop(0.45, '#3a7f93'); sky.addColorStop(0.8, '#ffb878'); sky.addColorStop(1, '#ffe2a8'); g.fillStyle = sky; g.fillRect(0, 0, W, H); glow(g, '255,236,180', W * 0.2, H * 0.44, H * 0.5, 0.7); dot(g, '#fff2c8', W * 0.2, H * 0.44, H * 0.065);
    row(E, 250, 8, 140, (x, i) => { const y = H * (0.08 + hash(i) * 0.2), s = 20 + hash(i + 0.4) * 22; g.fillStyle = 'rgba(255,214,180,.42)'; for (const [dx, dy, r] of [[-1.2, 0.1, 0.7], [0, -0.25, 1], [1.1, 0.05, 0.8], [2, 0.2, 0.5]]) { g.beginPath(); g.ellipse(x + dx * s, y + dy * s, r * s, r * s * 0.55, 0, 0, TAU); g.fill(); } });
    const h = H * 0.3; for (let x = -((T * 9) % 1200); x < W; x += 1200) g.drawImage(halls(E), x, H * 0.65 - h, 1200.6, h); row(E, 390, 17, 220, (x, n) => giant(E, x, n)); const q = H * 0.34; for (let x = -((T * 44) % 1500); x < W; x += 1500) g.drawImage(quay(E), x, H * 0.682 - q, 1500.6, q);
    const wat = g.createLinearGradient(0, H * 0.675, 0, H); wat.addColorStop(0, '#4fb8c0'); wat.addColorStop(0.3, '#1f98a6'); wat.addColorStop(1, '#0f5a6c'); g.fillStyle = wat; g.fillRect(0, H * 0.68, W, H); row(E, 104, 66, 60, (x, i) => { g.fillStyle = i % 3 ? 'rgba(255,255,255,.34)' : 'rgba(255,200,130,.5)'; g.fillRect(x + hash(i) * 70, H * (0.692 + hash(i + 0.4) * 0.08), 24 + hash(i * 3) * 40, 2.6); });
  },
  mid() {},
  front(E) {
    const { g, W, H, T } = E, wave = (y, amp, len, sp, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W + 10; x += 10) { const u = (x + T * sp) / len; g.lineTo(x, y + sin(u) * amp + sin(u * 2.1 + T) * amp * 0.5); } g.lineTo(W, H); g.fill(); };
    wave(H * 0.825, 4, 46, 95, 'rgba(26,138,154,.92)'); maestro(E); thrown(E, (n, age) => flotsam(E, n, age)); wave(H * 0.872, 5, 62, 150, 'rgba(20,116,134,.94)');
    row(E, 310, 118, 60, (x, n) => { const y = H * 0.915 + sin(T * 2 + n) * 3; g.save(); g.translate(x, y); g.rotate(sin(T * 1.6 + n) * 0.3); drawBit(g, n, H * 0.02, n); g.restore(); }); wave(H * 0.935, 6, 80, 220, '#0f5a6c'); // (bits of the last ones, drifting by)
  },
};
