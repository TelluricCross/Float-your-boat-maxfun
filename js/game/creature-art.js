// 🦅 Creatures with more life in them: feathered flyers, the kraken, the flagship, the river robot and the crocodile, plus
// the list of which skin (scales, feathers, fur... see mobshade.js) goes on which animal. Drawings only, no game logic.
import { skin } from './mobshade.js';

const TAU = Math.PI * 2;
const circle = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
const ell = (g, x, y, rx, ry, a = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, a, 0, 7); g.fill(); };
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
const poly = (g, ...p) => { g.beginPath(); for (let i = 0; i < p.length; i += 2) i ? g.lineTo(p[i], p[i + 1]) : g.moveTo(p[i], p[i + 1]); g.closePath(); g.fill(); };

/* ---------- which skin goes where: [kind, x, y, rx, ry, tile size, strength] in the animal's own measures ---------- */
export const SKINS = {
  // chill animals
  otter: [['fur', -3, 0, 30, 13, 40]], panda: [['fur', 0, 0, 26, 17, 40]], capy: [['fur', 2, 0, 27, 14, 36]], turtle: [['hide', 0, 0, 18, 15, 34], ['scales', 0, 0, 30, 24, 30, 0.6]], swan: [['feathers', -9, 0, 23, 14, 30, 0.9]], seal: [['fur', -3, 0, 28, 14, 30, 0.7]],
  frog: [['wet', 0, 0, 26, 24, 34]], hog: [['fur', 0, 0, 17, 17, 34]], sloth: [['fur', 0, 0, 27, 24, 34]], dolphin: [['wet', -1, 0, 30, 15, 40, 0.9]], duck: [['wet', 0, 0, 28, 17, 60, 0.4]],
  // flyers
  germ: [['wet', 0, 0, 14, 12, 22]], virus: [['hide', 0, 0, 12, 12, 26]],
  // herds
  bison: [['fur', 4, 0, 44, 24, 60]], zebra: [['fur', 4, 0, 44, 20, 54, 0.8]], camel: [['fur', 4, 0, 50, 20, 54]], sheep: [['fur', 0, 0, 34, 21, 36]], muskox: [['fur', 0, 0, 46, 28, 60]],
  // bosses
  serpent: [['scales', 60, 0, 190, 130, 110]], titan: [['rock', 10, -10, 190, 170, 210]], crab: [['metal', 20, 0, 190, 180, 150]], mimic: [['wood', 12, 0, 100, 98, 150], ['wet', -110, 0, 70, 70, 110, 0.7]], admiral: [['wood', 20, 0, 190, 84, 160], ['wet', -60, 0, 60, 70, 90, 0.5]],
};
export const wear = (g, kind) => { const L = SKINS[kind]; if (L) for (const k of L) skin(g, ...k); };

/* ---------- soft shadows: darker in the middle, melting away at the edge ---------- */
export function softShadow(g, x, y, rx, ry, a = 0.34) {
  g.save(); g.translate(x, y); g.scale(rx, ry); const gr = g.createRadialGradient(0, 0, 0.25, 0, 0, 1);
  gr.addColorStop(0, `rgba(0,20,40,${a})`); gr.addColorStop(1, 'rgba(0,20,40,0)'); g.fillStyle = gr; circle(g, 0, 0, 1); g.restore();
}

/* ---------- a feathered wing, seen from above: long flight feathers, two rows of covers, the arm on top ---------- */
// s: which side (-1, 1), span: how far it reaches, beat: -1 (down) to 1 (up), [flight, tip, cover, small]: colours
function wing(g, s, span, beat, [flight, tip, cover, small], sweep = 0) {
  g.save(); g.scale(1, s); const reach = span * (0.86 + 0.14 * Math.cos(beat * 1.4)), lift = beat * 3.4;
  const arm = k => [4 - k * 3 + Math.sin(k * 3) * 5 - k * k * sweep, 3 + k * reach * 0.8];
  const feather = (k, len, w, a, c) => { const [x, y] = arm(k); g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = c; g.beginPath(); g.moveTo(1, 0); g.quadraticCurveTo(-len * 0.45, -w, -len, 0); g.quadraticCurveTo(-len * 0.45, w, 1, 0); g.fill(); g.restore(); };
  for (let i = 0; i < 9; i++) { const k = i / 8, len = span * (0.62 + 0.3 * k), a = -0.12 - k * k * 1.25 + lift * 0.03 * k; feather(k, len, span * 0.085, a, tip); feather(k, len * 0.8, span * 0.08, a, flight); }
  for (let i = 0; i < 8; i++) { const k = i / 7; feather(k * 0.95, span * (0.4 + 0.08 * k), span * 0.075, -0.1 - k * k, i % 2 ? cover : flight); }
  for (let i = 0; i < 7; i++) feather(i / 7.5, span * 0.2, span * 0.07, -0.1 - (i / 7) ** 2 * 0.8, small);
  g.strokeStyle = small; g.lineWidth = span * 0.13; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(...arm(0)); g.lineTo(...arm(0.45)); g.lineTo(...arm(0.92)); g.stroke();
  g.restore();
}
const wings = (g, t, span, cols, flap, sweep) => { const b = Math.sin(t * flap); for (const s of [-1, 1]) wing(g, s, span, b, cols, sweep); skin(g, 'feathers', -5, 0, span * 0.9, span * 1.1, span * 1.1, 0.7); return b; };
const eyePair = (g, x, y, r, c, t, slit) => { const open = (t % 3.7) < 0.12 ? 0.15 : 1; for (const s of [-1, 1]) { g.fillStyle = c; ell(g, x, y * s, r, r * open); g.fillStyle = '#140a10'; slit ? ell(g, x + r * 0.2, y * s, r * 0.75, r * 0.3 * open) : circle(g, x + r * 0.25, y * s, r * 0.5 * open); g.fillStyle = '#ffffff'; circle(g, x + r * 0.35, y * s - r * 0.35, r * 0.24 * open); } };

export const FLYER_ART = { // about 50 px wide, flying to the right
  harpy(g, t) {
    g.fillStyle = '#6a4a30'; for (let i = -2; i <= 2; i++) { g.save(); g.translate(-9, 0); g.rotate(i * 0.2 + Math.sin(t * 3) * 0.06); ell(g, -8, 0, 9, 2.1); g.restore(); } // tail
    g.strokeStyle = '#d8a23a'; g.lineWidth = 1.5; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(-6, s * 3); g.lineTo(-14, s * 6); g.lineTo(-18, s * 5); g.moveTo(-14, s * 6); g.lineTo(-18, s * 8); g.stroke(); } // talons
    wings(g, t, 25, ['#8a6242', '#4a3220', '#a87c52', '#c49a68'], 8);
    g.fillStyle = '#c09058'; ell(g, -2, 0, 10.5, 6); skin(g, 'feathers', -3, 0, 11, 7, 18); g.fillStyle = '#e8c6a0'; ell(g, 6, 0, 5, 4.4);
    g.fillStyle = '#4a1f2a'; for (let i = 0; i < 7; i++) { const a = 2 + i * 0.38; g.beginPath(); g.moveTo(8 + Math.cos(a) * 3, Math.sin(a) * 3); g.quadraticCurveTo(3, Math.sin(a) * 9 + Math.sin(t * 6 + i) * 1.5, -5 - (i % 3) * 2, Math.sin(a) * 8 + Math.sin(t * 5 + i) * 2); g.lineTo(4, Math.sin(a) * 5); g.fill(); } circle(g, 8, 0, 5.6); // wild hair
    g.fillStyle = '#eccba6'; ell(g, 10.5, 0, 4.2, 4.4); g.fillStyle = '#d8a23a'; poly(g, 13.6, -1.4, 17, 0, 13.6, 1.4); eyePair(g, 11.6, 2, 1.2, '#ffcf3a', t);
  },
  phoenix(g, t) {
    for (const [c, w, L] of [['#d8300a', 3.6, 30], ['#ff7a1a', 2.7, 27], ['#ffd23a', 1.6, 21]]) for (const q of [-1, 0, 1]) { // three streaming tail plumes of fire
      g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(-6, q * 2); for (let i = 1; i <= 6; i++) g.lineTo(-6 - i * L / 6, q * (2 + i * 1.5) + Math.sin(t * 9 - i * 0.9 + q) * i * 0.75); g.stroke(); }
    g.fillStyle = '#ffd23a'; for (const q of [-1, 0, 1]) circle(g, -37, q * 11 + Math.sin(t * 9 - 5.4 + q) * 4.5, 2.2);
    wings(g, t, 27, ['#ff6a14', '#ffc23a', '#e83a10', '#c82408'], 8.5, 3);
    g.fillStyle = '#e03a10'; ell(g, -1, 0, 11, 6); g.fillStyle = '#ff8a2a'; ell(g, 2, 0, 7.5, 4.2); skin(g, 'feathers', -1, 0, 12, 7, 18);
    g.fillStyle = '#ffb02a'; circle(g, 11, 0, 4.8); g.fillStyle = '#ffe27a'; for (let i = -1; i <= 1; i++) { const w = Math.sin(t * 7 + i) * 1.2; g.beginPath(); g.moveTo(9, i * 1.6); g.quadraticCurveTo(4, i * 5 + w, -1, i * 6.5 + w); g.quadraticCurveTo(5, i * 3, 11, i * 0.6); g.fill(); } // crest
    g.fillStyle = '#5a2a10'; poly(g, 14.6, -1.7, 19.5, 0, 14.6, 1.7); eyePair(g, 12.6, 2.2, 1.25, '#fff6c8', t);
  },
  griffin(g, t) {
    const sw = Math.sin(t * 4); g.strokeStyle = '#a8763e'; g.lineWidth = 2.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(-14, 0); g.quadraticCurveTo(-21, sw * 5, -27, sw * -3); g.stroke(); g.fillStyle = '#5a3618'; ell(g, -29, sw * -3.4, 4.2, 2.6, sw * -0.4); // lion's tail
    g.fillStyle = '#a8763e'; for (const s of [-1, 1]) { ell(g, -11, s * 7, 6, 3, s * 0.5); ell(g, 6, s * 6, 5, 2.2, s * -0.5); } // haunches
    g.fillStyle = '#c08c4c'; ell(g, -6, 0, 13, 7.4); skin(g, 'fur', -9, 0, 12, 10, 24);
    wings(g, t, 26, ['#a07038', '#5e3c1c', '#d8b070', '#ecd09a'], 6.5);
    g.fillStyle = '#e8dcc0'; ell(g, 4, 0, 7.6, 6.4); skin(g, 'feathers', 4, 0, 9, 8, 15); g.fillStyle = '#fbf6e8'; circle(g, 11, 0, 5.2); poly(g, 8, -4, 3, -7.6, 11, -4.8); poly(g, 8, 4, 3, 7.6, 11, 4.8);
    g.fillStyle = '#ffb21a'; g.beginPath(); g.moveTo(14.4, -2.7); g.quadraticCurveTo(20, -1.6, 21, 0.6); g.quadraticCurveTo(18, 1.8, 14.4, 2.7); g.fill(); eyePair(g, 13, 2.8, 1.3, '#ffce3a', t);
  },
};

/* ---------- the big ones under the water: mosasaur, shark, crocodile ---------- */
// a mouth seen from above. open: 0 shut to 1 wide, when the top jaw tips back and you look down its throat
function maw(g, x0, len, w, open, top, dark, under, t) {
  const o = Math.max(0, Math.min(1, open)), tip = x0 + len * (1 - 0.5 * o), end = x0 + len, tooth = (x, y, dx, dy, s) => { g.beginPath(); g.moveTo(x - dy * s * 0.42, y + dx * s * 0.42); g.lineTo(x + dx * s, y + dy * s); g.lineTo(x + dy * s * 0.42, y - dx * s * 0.42); g.fill(); };
  const jaw = (L, k, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(x0 - 3, -w * k); g.bezierCurveTo(x0 + (L - x0) * 0.6, -w * k * 0.92, L, -w * k * 0.7, L, 0); g.bezierCurveTo(L, w * k * 0.7, x0 + (L - x0) * 0.6, w * k * 0.92, x0 - 3, w * k); g.closePath(); g.fill(); };
  jaw(end + 1, 1.02, dark); jaw(end, 0.95, under);
  if (o > 0.05) { jaw(end - 2.4, 0.8, '#5a0f1c'); g.fillStyle = '#260409'; ell(g, x0 + len * 0.42, 0, len * 0.24, w * 0.5); g.fillStyle = '#c8485a'; g.beginPath(); g.moveTo(x0 + len * 0.4, -w * 0.36); g.quadraticCurveTo(end - 1, -w * 0.4 + Math.sin(t * 9) * 0.8, end - 5, 0); g.quadraticCurveTo(end - 1, w * 0.4, x0 + len * 0.4, w * 0.36); g.fill(); g.strokeStyle = '#8a2436'; g.lineWidth = 0.7; g.beginPath(); g.moveTo(x0 + len * 0.45, 0); g.lineTo(end - 7, 0); g.stroke(); }
  g.fillStyle = '#fff6dc'; if (o > 0.05) for (let i = 0; i < 11; i++) { const a = -1.36 + i * 0.272, x = x0 + len * 0.55 + Math.cos(a) * len * 0.44, y = Math.sin(a) * w * 0.86; tooth(x, y, -Math.cos(a), -Math.sin(a), 3 + (i % 2) * 1.2); }
  else for (let i = 0; i < 6; i++) for (const s of [-1, 1]) tooth(x0 + len * (0.3 + i * 0.11), s * w * (0.86 - i * 0.085), 0.25, s, 2.5); // (shut: a few still stick out)
  jaw(tip + 0.8, 1, dark); jaw(tip, 0.93, top); if (o > 0.05) { g.fillStyle = '#fffaf0'; for (let i = -3; i <= 3; i++) tooth(tip - Math.abs(i) * 1.1 - 0.5, i * w * 0.24, 1, 0, 3.6 + (i % 2 ? 1 : 0)); }
  g.fillStyle = dark; for (const s of [-1, 1]) ell(g, tip - 4.4, s * w * 0.24, 1.5, 0.8, s * 0.5); g.strokeStyle = 'rgba(255,255,255,.14)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, 0); g.lineTo(tip - 6, 0); g.stroke();
}
// a long body that swims in one wave from neck to tail. W(k): half its width at k (0 neck .. 1 tail tip)
const spine = (x0, x1, n, swim, amp) => Array.from({ length: n + 1 }, (_, i) => { const k = i / n; return [x0 + (x1 - x0) * k, Math.sin(swim * 0.8 - k * 3.6) * amp * k * k]; });
function trunk(g, P, W, c, shift = 0) { const n = P.length - 1, L = [], R = []; P.forEach(([x, y], i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(n, i + 1)], dx = a[0] - b[0], dy = a[1] - b[1], d = Math.hypot(dx, dy) || 1, w = W(i / n); L.push([x + dy / d * w, y - dx / d * w + shift]); R.push([x - dy / d * w, y + dx / d * w + shift]); }); g.fillStyle = c; g.beginPath(); L.forEach(p => g.lineTo(...p)); R.reverse().forEach(p => g.lineTo(...p)); g.closePath(); g.fill(); }
const beadyEye = (g, x, y, r, c, a) => { for (const s of [-1, 1]) { g.fillStyle = '#0c1410'; ell(g, x, s * y, r * 1.4, r * 1.15, s * a); const gr = g.createRadialGradient(x, s * y, 0, x, s * y, r); gr.addColorStop(0, '#fff8c0'); gr.addColorStop(1, c); g.fillStyle = gr; ell(g, x, s * y, r, r * 0.92); g.fillStyle = '#0a0806'; ell(g, x + r * 0.15, s * y, r * 0.26, r * 0.84); g.fillStyle = '#ffffff'; circle(g, x + r * 0.35, s * y - r * 0.4, r * 0.22); } };
export function mosasaur(g, m, t, size) {
  g.save(); g.globalAlpha = Math.max(0, m.alpha); g.translate(m.x, m.y); g.rotate(m.a); g.scale(size, size);
  const f = m.flash > 0, back = f ? '#9ed6b8' : '#2f6656', dark = f ? '#6aa88c' : '#17392f', mid = f ? '#b8e8cc' : '#4a8f76', belly = f ? '#e0f8e8' : '#a8cbb0', sw = Math.sin(m.swim), P = spine(38, -96, 18, m.swim, 26), at = k => P[Math.min(18, Math.max(0, Math.round(k * 18)))];
  softShadow(g, -8, 9, 92, 28, 0.32); const W = k => k < 0.36 ? 9.6 + Math.sin(k / 0.36 * Math.PI * 0.62) * 7.4 : 16.4 * (1 - (k - 0.36) / 0.64) ** 1.05 + 1.2;
  { const [x, y] = P[18], [xb, yb] = P[16], a = Math.atan2(y - yb, x - xb); g.save(); g.translate(x, y); g.rotate(a); for (const [c, k] of [[dark, 1], [back, 0.84]]) { g.fillStyle = c; g.beginPath(); g.moveTo(-9, 0); g.quadraticCurveTo(-1 * k, -4 * k, 12 * k, -21 * k); g.quadraticCurveTo(7 * k, -6 * k, 9 * k, 0); g.quadraticCurveTo(6 * k, 7 * k, 6 * k, 14 * k); g.quadraticCurveTo(-1, 5 * k, -9, 0); g.fill(); } g.strokeStyle = 'rgba(160,215,190,.35)'; g.lineWidth = 0.7; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(-3, 0); g.lineTo(9 - i * 0.7, -15 + i * 6); g.stroke(); } g.restore(); } // fluke
  for (const [k, L, s] of [[0.14, 33, 1], [0.14, 33, -1], [0.52, 23, 1], [0.52, 23, -1]]) { const [x, y] = at(k); g.save(); g.translate(x, y + s * W(k) * 0.66); g.scale(1, s); g.rotate(0.62 + Math.sin(m.swim * 0.8 + k * 6 + (s > 0 ? 0 : 0.5)) * 0.24); for (const [c, q] of [[dark, 1], [back, 0.86]]) { g.fillStyle = c; g.beginPath(); g.moveTo(7 * q, -2); g.bezierCurveTo(9 * q, L * 0.4, 2 * q, L * 0.8, -5 * q, L * q); g.bezierCurveTo(-11 * q, L * 0.86, -10 * q, L * 0.4, -7 * q, -2); g.fill(); } g.strokeStyle = 'rgba(170,225,200,.42)'; g.lineWidth = 1; for (const q of [-4.4, -1.6, 1.2, 4]) { g.beginPath(); g.moveTo(q, 2); g.quadraticCurveTo(q - 0.4, L * 0.5, q * 0.6 - 4.4, L * 0.86); g.stroke(); } g.restore(); } // flippers, finger bones showing
  trunk(g, P, k => W(k) + 1.1, dark); trunk(g, P, W, belly); trunk(g, P, k => W(k) * 0.82, mid); trunk(g, P, k => W(k) * 0.62, back);
  g.fillStyle = dark; for (let i = 1; i < 16; i++) { const [x, y] = P[i], w = W(i / 18) * 0.86; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(x + 2.6, y + s * w * 0.12); g.quadraticCurveTo(x + 1.6, y + s * w * 0.7, x - 2.4, y + s * w); g.quadraticCurveTo(x - 2.6, y + s * w * 0.5, x - 2.4, y + s * w * 0.12); g.fill(); } } // stripes
  g.fillStyle = f ? '#ffffff' : '#c8ecd2'; for (let i = 0; i < 17; i++) { const [x, y] = P[i], h = 3 - i * 0.12; poly(g, x + h, y, x - h * 0.6, y - h * 0.8, x - h * 1.3, y, x - h * 0.6, y + h * 0.8); } // ridge
  g.strokeStyle = 'rgba(214,240,224,.5)'; g.lineWidth = 1; for (const [x, y, a] of [[4, -9, 0.5], [7, -8, 0.5], [-14, 8, -0.4]]) { g.beginPath(); g.moveTo(x - 4, y - 3 * a); g.lineTo(x + 4, y + 3 * a); g.stroke(); } // old scars
  skin(g, 'scales', -26, 0, 74, 48, 27, 0.95); for (const [c, w] of [[dark, 12.8], [back, 11.4]]) { g.fillStyle = c; ell(g, 35, 0, 12, w); } maw(g, 38, 32, 10.6, m.jaw, back, dark, belly, t);
  for (const s of [-1, 1]) { g.fillStyle = mid; ell(g, 40, s * 8.4, 7, 3, s * 0.12); } beadyEye(g, 42, 7.8, 2.8, '#ffb41a', 0.1); g.fillStyle = dark; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(35, s * 11.4); g.quadraticCurveTo(42, s * 11.6, 47.6, s * 7.2); g.quadraticCurveTo(42, s * 9.4, 35, s * 11.4); g.fill(); } // brows
  skin(g, 'scales', 45, 0, 28, 14, 18, 0.7); g.restore();
}
export function shark(g, m, t, size) {
  g.save(); g.globalAlpha = Math.max(0, m.alpha); g.translate(m.x, m.y); g.rotate(m.a); g.scale(size, size);
  const f = m.flash > 0, back = f ? '#c8dce8' : '#4c6678', dark = f ? '#98b4c4' : '#26394a', mid = f ? '#dcebf4' : '#6d8a9c', belly = '#e6eef2', sw = Math.sin(m.swim), P = spine(36, -72, 16, m.swim, 20), W = k => k < 0.42 ? 10.4 + Math.sin(k / 0.42 * Math.PI * 0.6) * 7 : 17 * (1 - (k - 0.42) / 0.58) ** 1.15 + 1.6;
  softShadow(g, -2, 9, 82, 26, 0.32);
  { const [x, y] = P[16], [xb, yb] = P[14], a = Math.atan2(y - yb, x - xb) + Math.sin(m.swim * 0.8 - 3.9) * 0.3; g.save(); g.translate(x, y); g.rotate(a); for (const [c, k] of [[dark, 1], [back, 0.86]]) { g.fillStyle = c; g.beginPath(); g.moveTo(-8, 0); g.quadraticCurveTo(0, -4 * k, 15 * k, -24 * k); g.quadraticCurveTo(7 * k, -8 * k, 6 * k, 0); g.quadraticCurveTo(6 * k, 8 * k, 11 * k, 18 * k); g.quadraticCurveTo(0, 5 * k, -8, 0); g.fill(); } g.restore(); }
  for (const s of [-1, 1]) { g.save(); g.translate(13, s * 11); g.scale(1, s); g.rotate(Math.sin(m.swim * 0.8 + (s > 0 ? 0 : 0.6)) * 0.12); for (const [c, k] of [[dark, 1], [back, 0.87]]) { g.fillStyle = c; g.beginPath(); g.moveTo(9 * k, 0); g.quadraticCurveTo(4 * k, 16 * k, -20 * k, 34 * k); g.quadraticCurveTo(-13 * k, 16 * k, -12 * k, 0); g.fill(); } g.fillStyle = dark; g.beginPath(); g.moveTo(-20 * 0.87, 34 * 0.87); g.lineTo(-10, 21); g.lineTo(-13.4, 18); g.fill(); g.restore(); const [x, y] = P[10]; g.fillStyle = dark; g.beginPath(); g.moveTo(x + 5, y + s * 6); g.quadraticCurveTo(x, y + s * 13, x - 9, y + s * 17); g.quadraticCurveTo(x - 5, y + s * 9, x - 5, y + s * 5); g.fill(); }
  trunk(g, P, k => W(k) + 1.1, dark); trunk(g, P, W, belly); trunk(g, P, k => W(k) * 0.88, mid); trunk(g, P, k => W(k) * 0.66, back); trunk(g, P, k => W(k) * 0.24, dark);
  skin(g, 'wet', -14, 0, 74, 42, 40, 1); { const [x, y] = P[7], tip = Math.sin(m.swim * 0.8) * 3; g.fillStyle = 'rgba(10,24,36,.4)'; g.beginPath(); g.moveTo(x + 12, y + 3); g.quadraticCurveTo(x - 4, y + 10 + tip, x - 14, y + 11 + tip); g.lineTo(x - 9, y + 3); g.fill(); g.fillStyle = dark; g.beginPath(); g.moveTo(x + 13, y); g.quadraticCurveTo(x - 1, y - 4.6 + tip * 0.6, x - 15, y - 1 + tip); g.quadraticCurveTo(x - 3, y + 4 + tip * 0.4, x + 13, y); g.fill(); g.fillStyle = mid; g.beginPath(); g.moveTo(x + 11, y - 0.4); g.quadraticCurveTo(x, y - 3 + tip * 0.6, x - 12, y - 1 + tip); g.lineTo(x + 2, y + 0.4); g.fill(); } // back fin
  for (const [c, w] of [[dark, 13], [back, 11.6]]) { g.fillStyle = c; ell(g, 34, 0, 13, w); } g.strokeStyle = 'rgba(12,24,36,.75)'; g.lineWidth = 1.2; for (let i = 0; i < 5; i++) for (const s of [-1, 1]) { g.beginPath(); g.moveTo(28 - i * 3, s * 13.6); g.quadraticCurveTo(25.6 - i * 3, s * 9.4, 27 - i * 3, s * 6); g.stroke(); } // gills
  maw(g, 38, 27, 11.6, m.jaw, back, dark, belly, t); g.strokeStyle = 'rgba(230,240,246,.55)'; g.lineWidth = 0.9; for (const [x, y] of [[20, -5], [23, -4], [26, -3]]) { g.beginPath(); g.moveTo(x - 2, y - 3); g.lineTo(x + 1.6, y + 3); g.stroke(); } // a scar
  for (const s of [-1, 1]) { g.fillStyle = '#0a1016'; circle(g, 41, s * 9, 2.6); g.fillStyle = '#8fb4c8'; circle(g, 41.8, s * 9 - 0.9, 0.8); } skin(g, 'wet', 45, 0, 26, 14, 26, 0.7); g.restore();
}

/* ---------- the crocodile ---------- */
export function croc(g, m, t, size, jaws) {
  g.save(); g.globalAlpha = Math.max(0, m.alpha); g.translate(m.x, m.y); g.rotate(m.a); g.scale(size, size);
  const sw = Math.sin(m.swim), fl = m.flash > 0, body = fl ? '#b8d89a' : '#56742e', dark = fl ? '#98b87a' : '#3a5420', belly = '#a8b878';
  softShadow(g, 2, 8, 84, 24, 0.3);
  // tail: tapering links with a saw-tooth ridge, swishing
  const tail = Array.from({ length: 13 }, (_, i) => [-20 - i * 5.8, Math.sin(m.swim - i * 0.32) * i * 1.35]);
  trunk(g, tail, k => 10 - k * 8.4, dark); trunk(g, tail, k => 8 - k * 7, body);
  g.fillStyle = dark; tail.forEach(([x, y], i) => { const h = 3.6 - i * 0.17; poly(g, x + 2.6, y, x - 2, y - h, x - 1, y, x - 2, y + h); });
  for (const [lx, s] of [[17, 1], [17, -1], [-17, 1], [-17, -1]]) { // legs with clawed, webbed feet
    g.save(); g.translate(lx, s * 10); g.rotate(s * (0.95 + sw * 0.32 * (lx > 0 ? 1 : -1) * s)); g.fillStyle = dark; ell(g, 0, s * 6, 4.4, 8); g.fillStyle = body; ell(g, 0, s * 5, 3.2, 6.6); g.fillStyle = dark; for (const q of [-0.5, 0, 0.5]) { g.save(); g.translate(0, s * 12); g.rotate(q); ell(g, 0, s * 3, 1.5, 3.6); g.fillStyle = '#e8e0c0'; circle(g, 0, s * 6.4, 0.9); g.fillStyle = dark; g.restore(); } g.restore(); }
  g.fillStyle = dark; ell(g, 0, 0, 36, 14.6); g.fillStyle = body; ell(g, 1, -0.6, 34, 12); g.fillStyle = body; ell(g, 28, 0, 13, 9.4);
  for (let i = 0; i < 9; i++) { const x = 22 - i * 6, k = Math.sqrt(Math.max(0, 1 - (x / 37) ** 2)); for (const q of [-7.6, -2.8, 2.8, 7.6]) { g.fillStyle = dark; const y = q * k; poly(g, x + 2.6, y, x, y - 2, x - 3, y, x, y + 2); g.fillStyle = 'rgba(200,225,140,.5)'; circle(g, x + 0.4, y - 0.7, 0.7); } } // bony plates
  jaws(g, 30, 34, 8, m.jaw, body, belly);
  for (const s of [-1, 1]) { g.fillStyle = dark; ell(g, 34, s * 6, 4.6, 3.4); } eyePair(g, 34.6, 6, 2.4, '#f0d83a', t, false); g.fillStyle = '#1a1408'; for (const s of [-1, 1]) g.fillRect(34.4, s * 6 - 2, 1.1, 4);
  skin(g, 'hide', -8, 0, 96, 34, 44); g.restore();
}

/* ---------- bosses (drawn round 0,0, about 340 px wide, facing your boat on the left) ---------- */
// a tapering limb along points [x, y]
function limb(g, P, w0, w1, c) {
  g.fillStyle = c; const L = [], R = [], n = P.length - 1;
  P.forEach(([x, y], i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(n, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, w = (w0 + (w1 - w0) * (i / n) ** 0.85) / 2; L.push([x - dy / d * w, y + dx / d * w]); R.push([x + dy / d * w, y - dx / d * w]); });
  g.beginPath(); L.forEach(p => g.lineTo(...p)); R.reverse().forEach(p => g.lineTo(...p)); g.closePath(); g.fill(); circle(g, ...P[n], w1 / 2);
}
export function kraken(g, t) {
  for (let i = 0; i < 9; i++) { // arms: they curl, uncurl and slap the water
    const a = Math.PI * (0.2 + i * 0.2) + Math.sin(t * 0.9 + i * 1.7) * 0.1, len = 205 + (i % 2) * 40, curl = Math.sin(t * 1.3 + i * 1.3), P = []; let x = Math.cos(a) * 70, y = Math.sin(a) * 60, d = a;
    for (let k = 0; k <= 13; k++) { P.push([x, y]); d += curl * 0.05 * (1 + k * 0.32) + Math.sin(t * 2.4 - k * 0.5 + i) * 0.07; x += Math.cos(d) * len / 15; y += Math.sin(d) * len / 15 * 0.88; }
    limb(g, P, 46, 7, '#46207a'); limb(g, P.map(([X, Y]) => [X - 2, Y - 3]), 34, 4, '#7c42c0');
    for (let k = 2; k < 13; k++) { const [X, Y] = P[k], [Xb, Yb] = P[k - 1], q = Math.hypot(X - Xb, Y - Yb) || 1, s = i < 5 ? 1 : -1, r = 6.6 - k * 0.42, w = (15 - k) * 0.85, sx = X - (Y - Yb) / q * w * s, sy = Y + (X - Xb) / q * w * s; g.fillStyle = '#e6bdf4'; circle(g, sx, sy, r); g.fillStyle = '#9a62c8'; circle(g, sx, sy, r * 0.5); }
  }
  const br = 1 + Math.sin(t * 1.6) * 0.022; g.save(); g.scale(br, 2 - br);
  g.fillStyle = '#46207a'; ell(g, 6, 0, 152, 114); const gr = g.createRadialGradient(-30, -40, 20, 10, 0, 150); gr.addColorStop(0, '#b06ff0'); gr.addColorStop(0.6, '#7a3fc0'); gr.addColorStop(1, '#54279a'); g.fillStyle = gr; ell(g, 2, -3, 145, 106);
  const pulse = 0.5 + 0.5 * Math.sin(t * 2.2); for (const [x, y, r] of [[60, -58, 17], [95, -10, 22], [62, 48, 19], [16, 72, 13], [20, -80, 11], [112, 36, 11], [28, 8, 13]]) { g.fillStyle = 'rgba(60,20,110,.55)'; circle(g, x, y, r * 1.25); g.fillStyle = `rgba(${150 + 60 * pulse | 0},${120 + 70 * pulse | 0},255,.7)`; circle(g, x, y, r * 0.72); } // spots that glow slowly
  g.strokeStyle = 'rgba(50,16,96,.5)'; g.lineWidth = 6; g.lineCap = 'round'; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(-66, s * 34, 44 + i * 11, s > 0 ? -0.5 : -0.6, s > 0 ? 0.7 : 0.5); g.stroke(); } // folds behind the eyes
  // crown, tipped over one side, with gems
  g.save(); g.translate(28, -92); g.rotate(0.12 + Math.sin(t * 1.6) * 0.03); g.fillStyle = '#a86e0a'; poly(g, -62, 12, -66, -40, -34, -14, -20, -54, 4, -18, 26, -54, 38, -14, 68, -36, 62, 12); g.fillStyle = '#ffd23a'; poly(g, -56, 6, -58, -30, -32, -8, -18, -42, 4, -10, 22, -42, 36, -8, 58, -28, 54, 6); g.fillStyle = '#ffe98a'; rr(g, -57, -2, 112, 10, 4); g.fillStyle = '#ff3a6a'; circle(g, 0, 3, 7); g.fillStyle = '#3ac8ff'; circle(g, -30, 3, 5); circle(g, 30, 3, 5); g.restore();
  const blink = (t % 4) < 0.13 ? 0.12 : 1, lx = Math.sin(t * 0.7) * 5, ly = Math.sin(t * 1.1) * 7; // eyes that look around
  for (const s of [-1, 1]) { const y = s * 36; g.fillStyle = '#46207a'; ell(g, -72, y, 40, 35, s * 0.2); g.fillStyle = '#f0c42a'; ell(g, -76, y, 31, 27 * blink); g.fillStyle = '#ff8a1a'; ell(g, -80 + lx, y + ly * 0.4, 20, 20 * blink); g.fillStyle = '#160622'; g.beginPath(); g.roundRect(-93 + lx, y + ly * 0.4 - 6 * blink, 26, 12 * blink, 6 * blink); g.fill(); g.fillStyle = '#ffffff'; ell(g, -87 + lx, y - 11 * blink, 7, 5 * blink); g.fillStyle = '#5a2a96'; g.beginPath(); g.moveTo(-112, y - 10 * s); g.quadraticCurveTo(-76, y - 40 * s, -36, y - 34 * s); g.quadraticCurveTo(-72, y - 16 * s, -112, y - 10 * s); g.fill(); } // angry lids
  const o = 0.5 + 0.5 * Math.sin(t * 2.7); g.fillStyle = '#2a0a44'; ell(g, -127, 0, 15, 17); g.fillStyle = '#1a1216'; poly(g, -122, -15, -148, -3 - o * 6, -124, -1); poly(g, -122, 15, -148, 3 + o * 6, -124, 1); // beak
  g.restore(); skin(g, 'wet', 0, 0, 290, 260, 150);
}

export function flagship(g, t) {
  g.rotate(Math.PI + Math.sin(t * 1.1) * 0.018); // bow towards your boat, rolling a little
  const hull = (k, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(-190, -62 * k); g.quadraticCurveTo(-60, -84 * k, 90, -72 * k); g.quadraticCurveTo(200, -48 * k, 190 + 34 * k, 0); g.quadraticCurveTo(200, 48 * k, 90, 72 * k); g.quadraticCurveTo(-60, 84 * k, -190, 62 * k); g.closePath(); g.fill(); };
  g.fillStyle = '#8a5a2a'; rr(g, 190, -5, 78, 10, 5); hull(1.04, '#2a1a0c'); hull(0.96, '#5a3516'); hull(0.84, '#8a5a2c'); // bowsprit, hull, rail, deck
  g.strokeStyle = 'rgba(50,26,8,.55)'; g.lineWidth = 1.6; g.beginPath(); for (let y = -52; y <= 52; y += 8.7) { g.moveTo(-186, y); g.lineTo(168 - Math.abs(y) * 0.9, y); } g.stroke(); g.beginPath(); for (let i = 0; i < 40; i++) { const x = -176 + (i * 73 % 330), y = -52 + (i % 12) * 8.7; g.moveTo(x, y); g.lineTo(x, y + 8.7); } g.stroke();
  g.fillStyle = '#6a3f1a'; rr(g, -188, -58, 66, 116, 8); g.fillStyle = '#a06c36'; rr(g, -182, -52, 54, 104, 6); g.fillStyle = '#ffd86a'; for (const y of [-34, 0, 34]) { g.globalAlpha = 0.75 + 0.25 * Math.sin(t * 5 + y); rr(g, -186, y - 7, 6, 14, 2); } g.globalAlpha = 1; // the captain's cabin, lamps lit
  g.fillStyle = '#4a2c12'; rr(g, 40, -20, 38, 40, 4); g.strokeStyle = '#1e1208'; g.lineWidth = 2.4; g.beginPath(); for (let i = 1; i < 5; i++) { g.moveTo(40 + i * 7.6, -20); g.lineTo(40 + i * 7.6, 20); g.moveTo(40, -20 + i * 8); g.lineTo(78, -20 + i * 8); } g.stroke(); // hatch
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { const x = -112 + i * 42, y = s * (70 - Math.abs(i - 2) * 1.2), rec = Math.max(0, Math.sin(t * 2 + i * 1.9 + s)) ** 14 * 6; g.fillStyle = '#4a2c12'; rr(g, x - 8, y - s * 15 - 7, 16, 14, 3); g.fillStyle = '#17181c'; rr(g, x - 5.5, Math.min(y - s * 14, y + s * (20 - rec)), 11, 34 - rec, 4); g.fillStyle = '#4e525c'; rr(g, x - 3.5, Math.min(y - s * 10, y + s * (15 - rec)), 3, 25 - rec, 1.5); } // guns
  skin(g, 'wood', 0, 0, 240, 90, 130);
  g.strokeStyle = 'rgba(30,18,8,.7)'; g.lineWidth = 1.6; g.beginPath(); for (const x of [-96, 6, 104]) for (const s of [-1, 1]) for (const q of [-14, 0, 14]) { g.moveTo(x, 0); g.lineTo(x + q, s * 70); } g.stroke(); // rigging
  for (const [x, w] of [[-96, 132], [6, 168], [104, 122]]) { // sails: they fill and flutter, patched and striped
    const b = 30 + Math.sin(t * 1.7 + x) * 7; g.fillStyle = 'rgba(10,8,4,.25)'; g.beginPath(); g.moveTo(x - 6, -w / 2 + 8); g.quadraticCurveTo(x + b + 22, 8, x - 6, w / 2 + 8); g.lineTo(x - 14, w / 2 + 8); g.lineTo(x - 14, -w / 2 + 8); g.fill();
    g.save(); g.beginPath(); g.moveTo(x - 4, -w / 2); g.quadraticCurveTo(x + b * 2, 0, x - 4, w / 2); g.quadraticCurveTo(x + b * 0.5, 0, x - 4, -w / 2); g.fillStyle = '#efe4c8'; g.fill(); g.clip(); g.fillStyle = '#b4242a'; for (let i = 0; i < 4; i++) g.fillRect(x - 10, -w / 2 + w * (i * 2 + 0.5) / 8, 90, w / 8); g.strokeStyle = 'rgba(80,60,30,.35)'; g.lineWidth = 1.4; for (let i = 1; i < 8; i++) { g.beginPath(); g.moveTo(x - 6, -w / 2 + w * i / 8); g.lineTo(x + 70, -w / 2 + w * i / 8); g.stroke(); } g.restore();
    g.fillStyle = '#4a2c12'; rr(g, x - 9, -w / 2 - 8, 8, w + 16, 4); g.fillStyle = '#2a1808'; circle(g, x - 4, 0, 11); g.fillStyle = '#8a5a2a'; circle(g, x - 5, -1, 7);
  }
  g.save(); g.translate(-4, 0); g.fillStyle = '#121216'; g.beginPath(); for (let i = 0; i <= 8; i++) g.lineTo(-i * 7.5, -20 + Math.sin(t * 6 - i * 0.8) * i * 0.7); for (let i = 8; i >= 0; i--) g.lineTo(-i * 7.5, 20 + Math.sin(t * 6 - i * 0.8) * i * 0.7); g.fill(); g.translate(-31, Math.sin(t * 6 - 3.2) * 2.6); g.fillStyle = '#f2eee2'; circle(g, 0, -3, 9.5); rr(g, -5.5, 3, 11, 7, 2); g.fillStyle = '#121216'; circle(g, -3.6, -3, 2.6); circle(g, 3.6, -3, 2.6); g.strokeStyle = '#f2eee2'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(-15, 14); g.lineTo(15, 8); g.moveTo(-15, 8); g.lineTo(15, 14); g.stroke(); g.restore(); // skull flag
}

export function robo(g, t, B) { // a huge robot head and two fists, rising out of the dam it grew from
  const glow = 0.6 + 0.4 * Math.sin(t * 6), hum = Math.sin(t * 9) * 1.2, look = Math.sin(t * 0.9) * 26;
  g.fillStyle = '#4c545e'; rr(g, -40, -200, 130, 400, 10); g.fillStyle = '#757f8c'; for (let i = 0; i < 9; i++) rr(g, -34, -194 + i * 43.5, 118, 37, 5); g.fillStyle = '#e8b01a'; for (const s of [-1, 1]) for (let i = 0; i < 6; i++) poly(g, -34 + i * 20, s * 172, -24 + i * 20, s * 172, -34 + i * 20, s * 188, -44 + i * 20, s * 188); // dam, hazard stripes
  for (const s of [-1, 1]) { const p = Math.sin(t * 1.8 + s) * 9; g.save(); g.translate(-46 + p, s * 146); g.fillStyle = '#3a4048'; rr(g, 6, -20, 90, 40, 10); g.fillStyle = '#8b95a2'; for (let i = 0; i < 4; i++) rr(g, 14 + i * 19, -24, 13, 48, 5); g.fillStyle = '#5a636f'; rr(g, -54, -36, 66, 72, 14); g.fillStyle = '#a6b0bc'; rr(g, -50, -32, 56, 64, 12); g.fillStyle = '#5a636f'; for (let i = 0; i < 4; i++) rr(g, -66, -30 + i * 16, 34, 12, 5); g.restore(); } // pistons and fists
  g.save(); g.translate(hum * 0.5, hum * 0.3); g.fillStyle = '#4c545e'; rr(g, -156, -112, 262, 224, 44); g.fillStyle = '#98a2af'; rr(g, -146, -102, 242, 204, 36); g.fillStyle = '#b6bfca'; rr(g, -92, -92, 176, 184, 28);
  g.strokeStyle = '#6a7480'; g.lineWidth = 3; g.beginPath(); g.moveTo(-14, -92); g.lineTo(-14, 92); g.moveTo(-92, 0); g.lineTo(84, 0); g.stroke();
  g.fillStyle = '#20242a'; rr(g, -146, -76, 74, 152, 24); g.fillStyle = `rgba(120,10,10,1)`; rr(g, -138, -66, 56, 132, 18); g.fillStyle = `rgba(255,${50 + glow * 50},30,${0.55 + glow * 0.35})`; rr(g, -134, -26 + look, 48, 52, 18); g.fillStyle = '#ffe2b0'; rr(g, -124, -12 + look, 26, 24, 11); g.fillStyle = 'rgba(255,255,255,.22)'; rr(g, -132, -60, 12, 116, 6); // a visor with one eye that searches
  g.fillStyle = '#3a4048'; for (let i = -2; i <= 2; i++) rr(g, -56, i * 26 - 7, 58, 14, 6); g.fillStyle = `rgba(255,150,40,${0.35 + 0.35 * glow})`; for (let i = -2; i <= 2; i++) rr(g, -52, i * 26 - 3, 50, 6, 3); // hot vents
  for (const [y, d] of [[-56, 1], [56, -1]]) { g.save(); g.translate(48, y); g.rotate(t * 1.6 * d); g.fillStyle = '#4c545e'; for (let i = 0; i < 9; i++) { g.rotate(TAU / 9); g.fillRect(17, -5, 11, 10); } circle(g, 0, 0, 21); g.fillStyle = '#d89a3a'; circle(g, 0, 0, 14); g.fillStyle = '#4c545e'; circle(g, 0, 0, 5); g.restore(); } // gears
  g.strokeStyle = '#4c545e'; g.lineWidth = 7; g.lineCap = 'round'; for (const s of [-1, 1]) { const w = Math.sin(t * 5 + s) * 4; g.beginPath(); g.moveTo(66, s * 96); g.lineTo(92 + w, s * 142); g.stroke(); g.fillStyle = `rgba(255,60,60,${0.3 * glow})`; circle(g, 94 + w, s * 146, 20); g.fillStyle = '#ff4a4a'; circle(g, 94 + w, s * 146, 9); } g.restore(); // aerials
  skin(g, 'metal', 0, 0, 190, 215, 170);
  for (let i = 0; i < 5; i++) { const k = (t * 0.5 + i * 0.2) % 1; g.fillStyle = `rgba(235,240,245,${0.3 * (1 - k)})`; circle(g, 100 + k * 60, Math.sin(i * 9) * 60 - k * 40, 10 + k * 22); } // steam
}
