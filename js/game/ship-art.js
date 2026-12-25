// 🚀 Spaceships, seen from above, nose to the right, about 100 units long (drawn as big as the dragons): armour plates,
// cockpit glass, engines with real thrust, turrets and running lights. Drawings only; flying and shooting is in new-stages.js.
import { skin } from './mobshade.js';

const TAU = Math.PI * 2;
const circle = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
const ell = (g, x, y, rx, ry, a = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, a, 0, 7); g.fill(); };
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
const poly = (g, ...p) => { g.beginPath(); for (let i = 0; i < p.length; i += 2) i ? g.lineTo(p[i], p[i + 1]) : g.moveTo(p[i], p[i + 1]); g.closePath(); g.fill(); };
const both = f => { f(-1); f(1); };
// a shape mirrored left and right of the nose-tail line: give its upper half from the nose back
const hull = (g, c, k, ...p) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i] * k, -p[i + 1] * k); for (let i = p.length - 2; i >= 0; i -= 2) g.lineTo(p[i] * k, p[i + 1] * k); g.closePath(); g.fill(); };
const seams = (g, c, w, ...L) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); for (const l of L) { g.moveTo(l[0], l[1]); for (let i = 2; i < l.length; i += 2) g.lineTo(l[i], l[i + 1]); } g.stroke(); };
const mirror = (...L) => L.flatMap(l => [l, l.map((v, i) => i % 2 ? -v : v)]);
function glow(g, x, y, r, c, a = 1) { g.save(); g.globalAlpha *= a; g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, c); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; circle(g, x, y, r); g.restore(); }
const light = (g, x, y, r, c, on = 1) => { g.fillStyle = 'rgba(10,14,20,.7)'; circle(g, x, y, r * 1.45); g.fillStyle = c; g.globalAlpha *= 0.35 + 0.65 * on; circle(g, x, y, r); g.fillStyle = '#ffffff'; circle(g, x - r * 0.25, y - r * 0.3, r * 0.4); g.globalAlpha /= 0.35 + 0.65 * on; };
function engine(g, t, x, y, w, L, c) { // a nozzle with a flickering jet behind it
  const f = L * (0.8 + 0.2 * Math.sin(t * 38 + y)); g.save(); g.globalCompositeOperation = 'lighter';
  for (const [k, a] of [[1, 0.45], [0.66, 0.6], [0.34, 0.9]]) { const gr = g.createLinearGradient(x, 0, x - f * k, 0); gr.addColorStop(0, k < 0.4 ? '#ffffff' : c); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = a; g.fillStyle = gr; g.beginPath(); g.moveTo(x, y - w * (0.4 + k * 0.32)); g.quadraticCurveTo(x - f * k * 0.5, y - w * 0.7 * k, x - f * k, y); g.quadraticCurveTo(x - f * k * 0.5, y + w * 0.7 * k, x, y + w * (0.4 + k * 0.32)); g.fill(); } g.restore();
  g.fillStyle = '#1e242c'; rr(g, x - 3, y - w * 0.72, 9, w * 1.44, 2); g.fillStyle = '#5c6874'; rr(g, x + 1.5, y - w * 0.72, 2.2, w * 1.44, 1); g.fillStyle = c; rr(g, x - 3, y - w * 0.5, 2, w, 1); }
function glass(g, x, y, rx, ry, c, a = 0) { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = '#10161e'; ell(g, 0, 0, rx + 1.8, ry + 1.8); const gr = g.createRadialGradient(-rx * 0.2, -ry * 0.4, 0, 0, 0, rx); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.3, c); gr.addColorStop(1, '#0c2a3c'); g.fillStyle = gr; ell(g, 0, 0, rx, ry); g.fillStyle = 'rgba(255,255,255,.55)'; ell(g, -rx * 0.2, -ry * 0.5, rx * 0.5, ry * 0.2); g.restore(); }
const gun = (g, x, y, L, t) => { const k = Math.max(0, Math.sin(t * 3 + y)) ** 12 * 3; g.fillStyle = '#20262e'; rr(g, x - 6, y - 3, 10, 6, 2); g.fillStyle = '#8a96a4'; rr(g, x - k, y - 1.3, L, 2.6, 1.2); g.fillStyle = '#20262e'; rr(g, x + L - 4 - k, y - 2, 4, 4, 1); };
const greeble = (g, seed, n, x, y, w, h, c) => { g.fillStyle = c; for (let i = 0; i < n; i++) { const a = Math.abs(Math.sin(seed + i * 12.9) * 437.5) % 1, b = Math.abs(Math.sin(seed + i * 7.7) * 951.1) % 1; g.fillRect(x + a * w, y + b * h, 2 + b * 4, 1.4 + a * 1.8); } }; // bits and boxes on the hull

export const SHIPS_BIG = {
  saucer(g, t) {
    both(s => engine(g, t, -40, s * 13, 9, 22, '#ff5ad8')); g.fillStyle = '#343a4c'; ell(g, 0, 0, 50, 44); g.fillStyle = '#7e869c'; ell(g, 0, 0, 47.5, 41.5); g.fillStyle = '#aab2c8'; ell(g, 0, 0, 39, 33.5); g.fillStyle = '#5a627a'; ell(g, 0, 0, 29, 25);
    g.save(); g.scale(1, 0.88); g.rotate(t * 0.35); g.strokeStyle = 'rgba(30,36,54,.8)'; g.lineWidth = 1.3; for (let i = 0; i < 16; i++) { g.beginPath(); g.moveTo(Math.cos(i * TAU / 16) * 29, Math.sin(i * TAU / 16) * 29); g.lineTo(Math.cos(i * TAU / 16) * 47, Math.sin(i * TAU / 16) * 47); g.stroke(); } for (let i = 0; i < 8; i++) { g.save(); g.rotate(i * TAU / 8 + 0.2); g.fillStyle = i % 2 ? '#3e465c' : '#8d4aa8'; rr(g, 31, -4, 7, 8, 2); g.restore(); } g.restore();
    skin(g, 'metal', 0, 0, 50, 44, 40, 0.8); for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + t * 0.35; light(g, Math.cos(a) * 43, Math.sin(a) * 37.6, 2.3, i % 2 ? '#ff5ad8' : '#5affe0', (Math.floor(t * 7) + i) % 3 === 0 ? 1 : 0.35); }
    glow(g, 0, 0, 34, 'rgba(90,255,220,.5)', 0.6 + 0.3 * Math.sin(t * 4)); g.fillStyle = '#1e2434'; circle(g, 0, 0, 19); glass(g, 0, 0, 16.5, 15.5, '#5affd8'); g.fillStyle = 'rgba(40,120,70,.85)'; ell(g, 1, 1, 5.6, 7); g.fillStyle = '#0a1a14'; both(s => ell(g, 3.4, 1 + s * 3, 2, 1.3, s * 0.5)); both(s => gun(g, 40, s * 14, 14, t));
  },
  shard(g, t) {
    engine(g, t, -34, 0, 11, 30, '#7affff'); both(s => engine(g, t, -30, s * 20, 7, 20, '#7affff'));
    hull(g, '#263846', 1, 34, 0, 20, 9, -10, 14, -20, 30, -36, 33, -32, 15, -38, 7, -38, 0); hull(g, '#4e7288', 0.93, 34, 0, 20, 9, -10, 14, -20, 30, -36, 33, -32, 15, -38, 7, -38, 0); skin(g, 'metal', -8, 0, 44, 34, 36, 0.85);
    const shard = (x, y, a, L, w, c1, c2, c3) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = c1; poly(g, L, 0, L * 0.25, -w, -L * 0.4, -w * 0.6, -L * 0.5, 0, -L * 0.4, w * 0.6, L * 0.25, w); g.fillStyle = c2; poly(g, L, 0, L * 0.25, -w, -L * 0.4, -w * 0.6, -L * 0.1, 0); g.fillStyle = c3; poly(g, L, 0, L * 0.25, -w * 0.4, -L * 0.1, 0); g.restore(); };
    both(s => shard(-8, s * 22, s * 0.16, 34, 7, '#1c84ac', '#5ad0ee', '#d8fbff')); shard(8, 0, 0, 44, 12, '#1c84ac', '#6adcf6', '#f2ffff'); glow(g, 14, 0, 30, 'rgba(120,255,255,.55)', 0.5 + 0.3 * Math.sin(t * 5)); glass(g, -12, 0, 9, 5.4, '#8af4ff'); both(s => { gun(g, 10, s * 14, 20, t); light(g, -33, s * 30, 2, '#ff5a7a', Math.floor(t * 3) % 2); });
  },
  spore(g, t) {
    engine(g, t, -36, 0, 13, 26, '#a8ff5a'); g.fillStyle = '#3a4234'; for (let i = 0; i < 6; i++) { g.save(); g.rotate(i * TAU / 6 + Math.PI / 6); rr(g, 18, -5, 28, 10, 4); g.fillStyle = '#8a967a'; rr(g, 20, -3.4, 23, 6.8, 3); g.fillStyle = '#2a3026'; poly(g, 40, -6, 52, 0, 40, 6); g.fillStyle = '#3a4234'; g.restore(); } // six claws holding the pod
    const b = 1 + Math.sin(t * 3) * 0.03; g.fillStyle = '#7a2e1c'; circle(g, 0, 0, 31 * b); g.fillStyle = '#e8703a'; circle(g, 0, 0, 29 * b); skin(g, 'hide', 0, 0, 30, 30, 44, 0.9);
    for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + t * 0.25, p = 0.6 + 0.4 * Math.sin(t * 4 + i * 1.7), x = Math.cos(a) * 19, y = Math.sin(a) * 19; g.fillStyle = '#6a4a08'; circle(g, x, y, 6.8); g.fillStyle = `rgb(${220 + 35 * p | 0},${180 + 70 * p | 0},40)`; circle(g, x, y, 5.4 * (0.85 + p * 0.15)); glow(g, x, y, 11, 'rgba(255,220,60,.5)', p); }
    g.strokeStyle = '#4a544a'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 11.5, 0, 7); g.stroke(); glass(g, 0, 0, 9, 9, '#c8ff5a'); seams(g, '#aab69a', 1.2, ...mirror([-31, 8, -14, 6], [31, 8, 14, 6])); both(s => gun(g, 34, s * 8, 15, t));
  },
  manta(g, t) {
    const f = Math.sin(t * 2.4) * 2.5; both(s => engine(g, t, -30, s * 9, 8, 26, '#5affc8'));
    const P = [42, 0, 36, 8, 22, 13, 4, 30 + f, -18, 46 + f, -30, 47 + f, -22, 30, -26, 15, -34, 7]; hull(g, '#0c3046', 1.03, ...P); hull(g, '#1c6686', 0.98, ...P); hull(g, '#2f8fb0', 0.72, ...P); skin(g, 'metal', 0, 0, 46, 50, 40, 0.9); hull(g, '#123c54', 1, 34, 0, 20, 7, -20, 9, -28, 0);
    for (let i = 0; i < 6; i++) both(s => { const p = 0.5 + 0.5 * Math.sin(t * 6 - i * 0.9); g.fillStyle = `rgba(110,255,220,${0.35 + 0.65 * p})`; g.save(); g.translate(20 - i * 7.4, s * (15 + i * 5.4 + f * i * 0.17)); g.rotate(s * 0.9); rr(g, -4, -1.2, 8, 2.4, 1.2); g.restore(); }); seams(g, 'rgba(140,220,240,.55)', 1, ...mirror([14, 12, -20, 20], [2, 28, -20, 34]));
    glass(g, 17, 0, 12, 5.6, '#7affe0'); both(s => { gun(g, 26, s * 11, 18, t); light(g, -27, s * (44 + f), 2.2, '#ff5a7a', Math.floor(t * 3) % 2); }); greeble(g, 3, 9, -18, -6, 22, 12, '#6ac8e0');
  },
  arrow(g, t) {
    engine(g, t, -38, 0, 13, 36, '#ff8a2a'); both(s => engine(g, t, -34, s * 15, 9, 26, '#ff8a2a'));
    const P = [52, 0, 34, 5, 12, 9, -14, 34, -40, 42, -38, 28, -30, 20, -40, 18, -40, 0]; hull(g, '#4a0e0c', 1.02, ...P); hull(g, '#c0281e', 0.965, ...P); both(s => { g.fillStyle = '#e8e4dc'; poly(g, 2, s * 17, -16, s * 33, -28, s * 37, -12, s * 18); g.fillStyle = '#2a2a30'; poly(g, -24, s * 34, -40, s * 40, -37, s * 28); }); skin(g, 'metal', -4, 0, 58, 44, 38, 0.9);
    both(s => { g.fillStyle = '#1a1c22'; poly(g, 16, s * 8, -8, s * 9, -12, s * 16, 6, s * 15); g.fillStyle = '#ff7a2a'; poly(g, 13, s * 9.5, 8, s * 9.7, 5, s * 13.6, 8, s * 13.4); g.fillStyle = '#d8dce2'; rr(g, -14, s * 24 - 2.4, 26, 4.8, 2.4); g.fillStyle = '#ffcf3a'; poly(g, 12, s * 24 - 2.4, 19, s * 24, 12, s * 24 + 2.4); }); // intakes and missiles
    g.fillStyle = '#8a1a14'; rr(g, -36, -4.5, 44, 9, 4); greeble(g, 5, 10, -34, -4, 34, 7, '#3a0a08'); glass(g, 21, 0, 12.5, 4.8, '#ffc05a'); both(s => { gun(g, 4, s * 19, 26, t); light(g, -37, s * 39, 2.1, s < 0 ? '#ff4a3a' : '#4aff7a', Math.floor(t * 3) % 2); }); seams(g, 'rgba(60,6,4,.7)', 1.1, ...mirror([34, 4, 6, 9, -34, 13], [-4, 10, -20, 26]));
  },
  ring(g, t) {
    g.save(); g.rotate(t * 0.5); for (let i = 0; i < 4; i++) { g.rotate(TAU / 4); g.fillStyle = '#2c4460'; rr(g, 8, -4.5, 34, 9, 3); g.fillStyle = '#84a8cc'; rr(g, 10, -2.6, 30, 5.2, 2); g.fillStyle = '#1e2e42'; g.fillRect(20, -4.5, 3, 9); g.fillRect(28, -4.5, 3, 9); } g.restore(); // spokes
    g.save(); g.rotate(-t * 0.9); g.lineWidth = 15; g.strokeStyle = '#22364c'; g.beginPath(); g.arc(0, 0, 41, 0, 7); g.stroke(); g.lineWidth = 11.5; for (let i = 0; i < 12; i++) { g.strokeStyle = i % 3 ? '#a8c8e6' : '#e8f6ff'; g.beginPath(); g.arc(0, 0, 41, i * TAU / 12 + 0.03, (i + 1) * TAU / 12 - 0.03); g.stroke(); } g.lineWidth = 2.2; for (let i = 0; i < 12; i++) { g.strokeStyle = `rgba(120,235,255,${0.35 + 0.65 * Math.max(0, Math.sin(t * 5 + i * 1.05))})`; g.beginPath(); g.arc(0, 0, 41, i * TAU / 12 + 0.1, (i + 1) * TAU / 12 - 0.1); g.stroke(); } for (let i = 0; i < 4; i++) { g.save(); g.rotate(i * TAU / 4); g.fillStyle = '#22364c'; rr(g, 34, -7, 16, 14, 3); g.fillStyle = '#5affff'; poly(g, 49, -4, 58, 0, 49, 4); g.restore(); } g.restore();
    skin(g, 'metal', 0, 0, 52, 52, 42, 0.85); glow(g, 0, 0, 28, 'rgba(130,240,255,.6)', 0.6 + 0.3 * Math.sin(t * 4)); g.fillStyle = '#22364c'; circle(g, 0, 0, 15.5); g.fillStyle = '#a8c8e6'; circle(g, 0, 0, 13); glass(g, 0, 0, 9.4, 9.4, '#9af6ff');
  },
  beetle(g, t) {
    both(s => engine(g, t, -34, s * 14, 9, 24, '#9aff4a')); both(s => { for (let i = 0; i < 3; i++) { const x = 16 - i * 17; g.strokeStyle = '#16301a'; g.lineWidth = 4.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, s * 24); g.lineTo(x + 5, s * 37); g.lineTo(x + 15, s * 43); g.stroke(); g.strokeStyle = '#6a8a6a'; g.lineWidth = 2; g.stroke(); light(g, x + 15, s * 43, 2, '#aaff5a', 0.5 + 0.5 * Math.sin(t * 7 + i * 2)); } }); // landing legs with lamps
    g.fillStyle = '#10261a'; ell(g, -4, 0, 39, 31); both(s => { g.save(); g.translate(16, 0); g.rotate(s * (0.03 + 0.03 * Math.sin(t * 2))); g.fillStyle = '#1e7038'; g.beginPath(); g.moveTo(0, s * 1.4); g.quadraticCurveTo(2, s * 26, -26, s * 28.5); g.quadraticCurveTo(-52, s * 24, -56, s * 1.4); g.closePath(); g.fill(); g.fillStyle = '#38a854'; g.beginPath(); g.moveTo(-3, s * 4); g.quadraticCurveTo(-2, s * 20, -25, s * 23); g.quadraticCurveTo(-44, s * 20, -49, s * 4); g.closePath(); g.fill(); g.fillStyle = '#14542a'; for (const x of [-12, -26, -39]) rr(g, x - 1.2, s > 0 ? 5 : -21 + Math.abs(x + 25) * 0.2, 2.4, 16, 1); g.restore(); }); // armoured wing cases
    skin(g, 'metal', -4, 0, 40, 32, 36, 0.95); g.fillStyle = `rgba(190,255,90,${0.5 + 0.4 * Math.sin(t * 6)})`; rr(g, -36, -1.2, 48, 2.4, 1.2); g.fillStyle = '#16301a'; ell(g, 27, 0, 15, 17); g.fillStyle = '#3e5a44'; ell(g, 27, 0, 12.6, 14.4); both(s => glass(g, 33, s * 7.6, 6.2, 4.6, '#c8ff6a', s * 0.6)); g.fillStyle = '#10261a'; rr(g, 34, -2.4, 18, 4.8, 2); g.fillStyle = '#c8ff6a'; circle(g, 52, 0, 2.6); both(s => gun(g, 26, s * 16, 18, t));
  },
  needle(g, t) {
    engine(g, t, -42, 0, 9, 34, '#ff8aff'); both(s => engine(g, t, -34, s * 21, 6, 22, '#ff8aff')); both(s => { g.fillStyle = '#3e2450'; poly(g, 0, s * 4, -20, s * 25, -40, s * 27, -30, s * 5); g.fillStyle = '#9458bc'; poly(g, -4, s * 5, -21, s * 22, -36, s * 24, -28, s * 6); g.fillStyle = '#e8d8f4'; rr(g, -38, s * 21 - 3.4, 28, 6.8, 3); });
    hull(g, '#4a3a58', 1, 56, 0, 30, 3, 6, 7.5, -30, 9, -42, 6, -42, 0); hull(g, '#ece4f4', 0.95, 56, 0, 30, 3, 6, 7.5, -30, 9, -42, 6, -42, 0); skin(g, 'metal', 0, 0, 58, 28, 34, 0.9);
    for (const x of [-26, -10, 6]) { g.fillStyle = '#4a2a62'; rr(g, x, -10.5, 6, 21, 2.6); g.fillStyle = `rgba(255,130,255,${0.4 + 0.6 * Math.max(0, Math.sin(t * 8 - x * 0.16))})`; rr(g, x + 1.8, -9, 2.4, 18, 1.2); } // charging coils
    glass(g, 21, 0, 9, 3.4, '#ffb8ff'); glow(g, 56, 0, 12, 'rgba(255,150,255,.8)', 0.4 + 0.5 * Math.max(0, Math.sin(t * 4))); both(s => light(g, -39, s * 25, 2, '#ff5a7a', Math.floor(t * 3) % 2));
  },
  cube(g, t) {
    g.save(); g.rotate(t * 0.4); const face = (r, c, k = 7) => { g.fillStyle = c; rr(g, -r, -r, r * 2, r * 2, k); }; face(37, '#15181e'); face(34.5, '#4a525e'); for (let i = 0; i < 4; i++) { g.rotate(TAU / 4); g.fillStyle = '#6c7684'; rr(g, 8, 8, 24, 24, 4); g.fillStyle = '#343a44'; rr(g, 12, 12, 16, 16, 3); greeble(g, i * 3 + 1, 6, 13, 13, 11, 12, '#8d98a6'); g.fillStyle = '#20242c'; rr(g, 29, -9, 13, 18, 3); g.fillStyle = '#8d98a6'; rr(g, 40, -3, 11, 6, 2); g.fillStyle = '#ff4a3a'; circle(g, 51, 0, 2); }
    skin(g, 'metal', 0, 0, 52, 52, 38, 0.95); const p = 0.5 + 0.5 * Math.sin(t * 5); g.strokeStyle = `rgba(255,70,50,${0.45 + 0.55 * p})`; g.lineWidth = 2.6; g.strokeRect(-6, -34, 12, 68); g.strokeRect(-34, -6, 68, 12); for (const [x, y] of [[-29, -29], [29, -29], [29, 29], [-29, 29]]) light(g, x, y, 2.4, '#ff5a3a', (Math.floor(t * 6) + x + y) % 2 ? 1 : 0.3); g.restore();
    glow(g, 0, 0, 34, 'rgba(255,80,50,.7)', 0.4 + 0.4 * p); g.fillStyle = '#15181e'; circle(g, 0, 0, 14.5); g.save(); g.rotate(-t * 1.6); g.strokeStyle = '#a8b2be'; g.lineWidth = 3; g.setLineDash([9, 6]); g.beginPath(); g.arc(0, 0, 12, 0, 7); g.stroke(); g.setLineDash([]); g.restore(); glass(g, Math.sin(t * 1.3) * 1.5, 0, 8, 8, '#ff5a3a');
  },
  wasp(g, t) {
    const w = 0.12 * Math.sin(t * 9); both(s => { for (const [a, L, W] of [[0.95 + w, 44, 9], [1.4 - w, 34, 7]]) { g.save(); g.translate(8, s * 8); g.scale(1, s); g.rotate(a + 0.6); const gr = g.createLinearGradient(0, 0, L, 0); gr.addColorStop(0, 'rgba(255,220,90,.85)'); gr.addColorStop(1, 'rgba(120,220,255,.25)'); g.fillStyle = gr; ell(g, L * 0.52, 0, L * 0.5, W); seams(g, 'rgba(255,255,255,.75)', 0.9, [0, 0, L, 0], [L * 0.2, 0, L * 0.6, -W * 0.8], [L * 0.2, 0, L * 0.6, W * 0.8], [L * 0.45, 0, L * 0.85, -W * 0.5], [L * 0.45, 0, L * 0.85, W * 0.5]); g.restore(); } }); // hard-light wings
    engine(g, t, -34, 0, 10, 20, '#ffc83a'); const P = [6, 4, 0, 11, -16, 15, -32, 11, -44, 3, -44, 0]; hull(g, '#1c1a20', 1.05, ...P); hull(g, '#f0ae1a', 0.97, ...P); g.fillStyle = '#1e1c24'; for (const [x, h] of [[-8, 13], [-19, 14], [-30, 11]]) rr(g, x, -h, 5.4, h * 2, 2); g.fillStyle = '#c8d0da'; poly(g, -42, -3, -58, 0, -42, 3); g.fillStyle = '#ff4a3a'; circle(g, -57, 0, 1.8);
    g.fillStyle = '#1c1a20'; ell(g, 14, 0, 15, 13.4); g.fillStyle = '#d8940e'; ell(g, 14, 0, 12.6, 11); skin(g, 'metal', -12, 0, 46, 18, 32, 0.95); g.fillStyle = '#1c1a20'; ell(g, 34, 0, 11.5, 12); g.fillStyle = '#3e3c48'; ell(g, 34, 0, 9.4, 9.8); both(s => { glass(g, 37, s * 6.6, 5.6, 4.4, '#ff7a3a', s * 0.5); seams(g, '#8a90a0', 1.6, [42, s * 3, 52, s * 9, 56, s * 7]); light(g, 56, s * 7, 1.7, '#ffcf3a', Math.floor(t * 4) % 2); gun(g, 18, s * 12, 20, t); }); g.fillStyle = `rgba(255,220,90,${0.5 + 0.4 * Math.sin(t * 7)})`; rr(g, 4, -1.4, 18, 2.8, 1.4);
  },
};

// The abduction saucer, seen a little from the side, round (0, 0), about 320 px wide
export function motherShip(g, t, u) {
  g.save(); g.scale(2.95, 2.95); const hum = 0.6 + 0.4 * Math.sin(t * 6);
  glow(g, 0, 12, 34, 'rgba(150,255,170,.6)', u.beam ? 0.9 : 0.35 + 0.2 * hum); g.fillStyle = '#2a323e'; ell(g, 0, 7, 30, 10); g.fillStyle = `rgba(190,255,150,${0.55 + 0.4 * hum})`; ell(g, 0, 10, 17, 4.6); // the beam's lens
  g.fillStyle = '#39424f'; ell(g, 0, 2, 54, 18.5); g.fillStyle = '#8995a4'; ell(g, 0, 0, 53, 17); g.fillStyle = '#b8c3d0'; ell(g, 0, -1.6, 46, 13.4); g.fillStyle = '#66717f'; ell(g, 0, -3, 33, 9.4);
  g.strokeStyle = 'rgba(40,50,64,.75)'; g.lineWidth = 0.9; for (let i = 0; i < 18; i++) { const a = i * TAU / 18 + t * 0.25; g.beginPath(); g.moveTo(Math.cos(a) * 33, -3 + Math.sin(a) * 9.4); g.lineTo(Math.cos(a) * 52.6, Math.sin(a) * 16.8); g.stroke(); } skin(g, 'metal', 0, 0, 55, 19, 34, 0.8);
  for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + t * 0.9, x = Math.cos(a) * 45, y = 0.6 + Math.sin(a) * 13.6; light(g, x, y, 1.9, i % 2 ? '#ffe75a' : '#ff5ad1', (i + Math.floor(t * 8)) % 3 ? 0.35 : 1); }
  g.fillStyle = '#39424f'; ell(g, 0, -6, 24, 7.4); g.fillStyle = '#3a7a4a'; ell(g, -6, -11, 4.6, 5.6); ell(g, 7, -10.6, 4.2, 5); g.fillStyle = '#0a1a10'; for (const [x, y] of [[-8, -11.6], [-4.4, -11.6], [5.2, -11], [8.6, -11]]) ell(g, x, y, 1.2, 1.8, x > 0 ? 0.2 : -0.2); // two pilots
  const gr = g.createLinearGradient(-20, -26, 16, -4); gr.addColorStop(0, 'rgba(225,255,240,.75)'); gr.addColorStop(0.4, 'rgba(120,240,190,.35)'); gr.addColorStop(1, 'rgba(60,160,130,.5)'); g.fillStyle = gr; g.beginPath(); g.ellipse(0, -6, 22, 18, 0, Math.PI, 0); g.ellipse(0, -6, 22, 6, 0, 0, Math.PI); g.fill(); g.fillStyle = 'rgba(255,255,255,.75)'; ell(g, -9, -16.6, 5.4, 2.2, -0.5);
  g.strokeStyle = '#8995a4'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, -24); g.lineTo(0, -31); g.stroke(); light(g, 0, -32, 1.7, '#ff4a4a', Math.floor(t * 4) % 2); g.restore();
}
