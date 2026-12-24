// 🌊 Behind the Build screen: your boat, made of the blocks on the grid, sailing down an endless river, seen from the side
// and out of focus. It's painted small and stretched (that's part of the blur, and keeps it cheap), 20 times a second,
// only while the Build screen is showing. Battery saver and reduced motion get a still picture.
// The Build menus are see-through glass over it, and turn nearly solid while you touch them (body.bfocus, styles.css).
import { drawBlock } from '../art.js';
import { save } from '../save.js';
import { CORE } from '../config.js';
import { saver } from '../power.js';
const SHARP = 1.3, FPS = 20, STEADY = 1300; // blur, frames a second, how long the menus stay solid after a touch (ms)
let K = 0.3; // painted at this share of the screen's size
let cv, g, W = 0, H = 0, T = 0;
const hash = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
const tile = (x0, gap, span, f) => { for (let i = Math.floor((x0 - span) / gap); i * gap < x0 + W + span; i++) f(i * gap - x0, hash(i), hash(i + 0.37), i); };
function hills(off, base, amp, len, col) { g.fillStyle = col; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W + 12; x += 12) { const u = (x + off) / len; g.lineTo(x, base - amp * (0.5 + 0.32 * Math.sin(u) + 0.2 * Math.sin(u * 2.3 + 1) + 0.12 * Math.sin(u * 5.1))); } g.lineTo(W, H); g.fill(); }
function tree(x, y, s, k) {
  g.fillStyle = '#5e4028'; g.fillRect(x - s * 0.06, y - s * 0.4, s * 0.12, s * 0.42);
  if (k < 0.45) { for (let i = 0; i < 3; i++) { g.fillStyle = i % 2 ? '#2f7a4c' : '#27693f'; g.beginPath(); g.moveTo(x - s * (0.34 - i * 0.07), y - s * (0.25 + i * 0.25)); g.lineTo(x, y - s * (0.72 + i * 0.25)); g.lineTo(x + s * (0.34 - i * 0.07), y - s * (0.25 + i * 0.25)); g.fill(); } }
  else { for (const [dx, dy, r, c] of [[-0.2, -0.55, 0.26, '#3f8f45'], [0.2, -0.52, 0.25, '#3a8540'], [0, -0.76, 0.3, '#57a84e'], [-0.08, -0.84, 0.15, '#74bf5e']]) { g.fillStyle = c; g.beginPath(); g.arc(x + dx * s, y + dy * s, r * s, 0, 7); g.fill(); } }
}
function boat(x, y, S) {
  const D = save.design.length ? save.design : [{ c: 0, r: 0, t: CORE }], c0 = Math.min(...D.map(b => b.c)), c1 = Math.max(...D.map(b => b.c)), n = c1 - c0 + 1, mid = Math.round(D.reduce((s, b) => s + b.r, 0) / D.length);
  const bob = Math.sin(T * 1.5) * S * 0.12, a = Math.sin(T * 1.1 + 0.6) * 0.028; g.save(); g.translate(x, y + bob); g.rotate(a); const w = n * S, L = -w / 2;
  g.strokeStyle = '#6a4526'; g.lineWidth = S * 0.2; g.beginPath(); g.moveTo(-S * 0.2, -S * 1.8); g.lineTo(-S * 0.2, -S * 7.4); g.stroke(); // mast
  const puff = S * (0.55 + 0.14 * Math.sin(T * 1.9)); g.fillStyle = '#fff3dc'; g.beginPath(); g.moveTo(0, -S * 7.1); g.quadraticCurveTo(S * 2.9 + puff, -S * 4.9, 0, -S * 2.6); g.closePath(); g.fill(); g.fillStyle = '#e8483a'; g.beginPath(); g.moveTo(S * 0.05, -S * 5.6); g.quadraticCurveTo(S * 1.9 + puff * 0.8, -S * 4.9, S * 0.05, -S * 4.1); g.closePath(); g.fill();
  g.fillStyle = '#f0dcb4'; g.beginPath(); g.moveTo(-S * 0.42, -S * 6.7); g.quadraticCurveTo(-S * 1.9 + puff * 0.4, -S * 4.4, -S * 2.6, -S * 2.6); g.lineTo(-S * 0.42, -S * 2.6); g.fill();
  g.fillStyle = '#ffc83d'; g.beginPath(); g.moveTo(-S * 0.2, -S * 7.4); g.quadraticCurveTo(-S * 1.1, -S * 7.7 + Math.sin(T * 6) * S * 0.12, -S * 1.8, -S * 7.2 + Math.sin(T * 6 + 1) * S * 0.2); g.lineTo(-S * 0.2, -S * 6.9); g.fill();
  // your own blocks: the row nearest you, with your middle row behind it
  const rows = [...new Set(D.map(b => b.r))].sort((p, q) => q - p), near = rows[0], at = (r, c) => D.find(b => b.r === r && b.c === c) || D.filter(b => b.c === c).sort((p, q) => Math.abs(p.r - r) - Math.abs(q.r - r))[0];
  for (let c = 0; c < n; c++) for (const [r, lift] of [[mid, 1], [near, 0]]) { const b = at(r, c + c0); if (b) drawBlock(g, b.t, L + c * S, -S * (1 + lift) + S * 0.35, S, 1, 0.3); }
  g.fillStyle = '#5e3a1c'; g.beginPath(); g.moveTo(L + w, -S * 1.6); g.lineTo(L + w + S * 1.1, -S * 1.5); g.lineTo(L + w, S * 0.35); g.fill();
  g.restore();
}
function wave(y, amp, len, sp, col) { g.fillStyle = col; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W + 10; x += 10) { const u = (x + T * sp) / len; g.lineTo(x, y + Math.sin(u) * amp + Math.sin(u * 2.1 + T) * amp * 0.5); } g.lineTo(W, H); g.fill(); }
function paint(t) {
  T = t; W = innerWidth; H = innerHeight;
  const w = Math.ceil(W * K), h = Math.ceil(H * K); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } g.setTransform(K, 0, 0, K, 0, 0);
  const sky = g.createLinearGradient(0, 0, 0, H * 0.62); sky.addColorStop(0, '#2f7fc0'); sky.addColorStop(0.55, '#8ccbe8'); sky.addColorStop(1, '#ffe2b0'); g.fillStyle = sky; g.fillRect(0, 0, W, H);
  const sx = W * 0.83, sy = H * 0.2, sun = g.createRadialGradient(sx, sy, 0, sx, sy, H * 0.42); sun.addColorStop(0, 'rgba(255,250,215,1)'); sun.addColorStop(0.16, 'rgba(255,240,180,.95)'); sun.addColorStop(0.2, 'rgba(255,230,160,.45)'); sun.addColorStop(1, 'rgba(255,220,150,0)'); g.fillStyle = sun; g.fillRect(0, 0, W, H);
  tile(t * 9, 230, 140, (x, a, b) => { g.fillStyle = 'rgba(255,255,255,.88)'; const y = H * (0.07 + a * 0.24), s = 22 + b * 26; for (const [dx, dy, r] of [[-1.2, 0.1, 0.7], [0, -0.25, 1], [1.1, 0.05, 0.8], [2, 0.2, 0.5]]) { g.beginPath(); g.ellipse(x + a * 90 + dx * s, y + dy * s, r * s, r * s * 0.62, 0, 0, 7); g.fill(); } });
  hills(t * 7, H * 0.6, H * 0.3, 170, '#7fa8c8'); hills(t * 15 + 400, H * 0.62, H * 0.2, 130, '#6fae9a'); hills(t * 30 + 900, H * 0.65, H * 0.12, 160, '#6aa65c');
  tile(t * 46, 74, 60, (x, a, b) => tree(x + a * 46, H * 0.655 + b * 6, 52 + b * 46, a)); g.fillStyle = '#d8bf86'; g.fillRect(0, H * 0.645, W, H * 0.03);
  const wat = g.createLinearGradient(0, H * 0.665, 0, H); wat.addColorStop(0, '#5cc0dc'); wat.addColorStop(1, '#1a6fa0'); g.fillStyle = wat; g.fillRect(0, H * 0.665, W, H);
  tile(t * 70, 120, 60, (x, a, b) => { g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(x + a * 80, H * (0.685 + b * 0.07), 26 + b * 40, 3); });
  const cols = save.design.map(b => b.c), n = cols.length ? Math.max(...cols) - Math.min(...cols) + 1 : 1, S = Math.min(Math.max(17, H * 0.056), W * 0.42 / Math.max(6, n)), half = n * S / 2, bx = W * 0.6, by = H * 0.8; g.fillStyle = 'rgba(8,50,80,.3)'; g.beginPath(); g.ellipse(bx, by + S * 0.3, half + S * 1.8, S * 0.7, 0, 0, 7); g.fill(); boat(bx, by, S);
  for (let i = 0; i < 9; i++) { const k = (t * 0.55 + i / 9) % 1; g.fillStyle = `rgba(255,255,255,${0.75 * (1 - k)})`; g.beginPath(); g.ellipse(bx - half - k * S * 7, by + S * 0.12 + Math.sin(i * 3) * 4, S * (0.35 + k * 0.7), S * 0.22, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(bx + half + S * 0.9 - k * S * 2.4, by + S * 0.05 - Math.sin(k * 3.1) * S * 0.5, S * 0.3 * (1 - k * 0.5), S * 0.22, 0, 0, 7); g.fill(); }
  wave(H * 0.825, 4, 46, 95, 'rgba(50,150,196,.92)'); wave(H * 0.88, 5, 62, 150, 'rgba(34,122,172,.95)'); wave(H * 0.945, 6, 80, 220, '#175f90');
  if (canBlur) { g.setTransform(1, 0, 0, 1, 0, 0); g.filter = `blur(${SHARP}px)`; g.drawImage(cv, 0, 0); g.filter = 'none'; }
}

let canBlur = true, on = false, last = 0, calm = 0;
const still = matchMedia('(prefers-reduced-motion:reduce)');
function loop(now) {
  if (!on) return; requestAnimationFrame(loop);
  const quiet = saver() || still.matches; if (now - last < (quiet ? 1000 : 1000 / FPS) - 4 || document.hidden) return; last = now;
  paint(quiet ? 7.3 : 7.3 + now / 1000);
}
function show(yes) {
  if (yes && !cv) {
    cv = document.createElement('canvas'); cv.id = 'riverbg'; cv.setAttribute('aria-hidden', 'true'); document.body.prepend(cv); g = cv.getContext('2d');
    canBlur = 'filter' in g; if (!canBlur) K = 0.12; // (no canvas blur here: paint it even smaller instead)
  }
  if (cv) cv.hidden = !yes; document.body.classList.toggle('onriver', yes); if (!yes) document.body.classList.remove('bfocus');
  if (yes && !on) { on = true; last = 0; requestAnimationFrame(loop); } else if (!yes) on = false;
}
export function initRiverBg() {
  addEventListener('screenshow', e => show(e.detail === 'build'));
  addEventListener('resize', () => { last = 0; });
  const box = document.getElementById('v-build'), firm = () => { clearTimeout(calm); document.body.classList.add('bfocus'); }, ease = () => { clearTimeout(calm); calm = setTimeout(() => document.body.classList.remove('bfocus'), STEADY); };
  box.addEventListener('pointerdown', firm, true); box.addEventListener('touchstart', firm, { capture: true, passive: true });
  for (const k of ['touchend', 'touchcancel']) addEventListener(k, ease, { capture: true, passive: true });
  addEventListener('pointerup', e => { if (e.pointerType !== 'touch') ease(); }, true); // (a finger that scrolls ends with touchend, not pointerup)
}
