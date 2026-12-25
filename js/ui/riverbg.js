// 🌊 Behind the Build screen: your boat, made of the blocks on the grid, sailing down an endless river, seen from the side
// and out of focus. It's painted small and stretched (that's part of the blur, and keeps it cheap), 20 times a second,
// only while the Build screen is showing. Battery saver and reduced motion get a still picture.
// The boat wears what you have equipped: its paint, your flag on the mast, your wake behind it, and your pet swims ahead.
// The Build menus are see-through glass over it, and turn nearly solid while you touch them (body.bfocus, styles.css).
import { drawBlock } from '../art.js';
import { save } from '../save.js';
import { CORE } from '../config.js';
import { saver } from '../power.js';
import { meta, trophyGold } from '../meta.js';
import { drawTrophy } from '../game/trophies.js';
import { drawWakeBit, drawFlagAt, paintOf } from '../game/maxfun.js';
import { paintBlockOn } from '../game/render.js';
import { drawPet, PET_BY_ID } from '../game/pets.js';
const SHARP = 1.3, FPS = 20, STEADY = 1300; // blur, frames a second, how long the menus stay solid after a touch (ms)
const IDLE = 15000; // nobody touches Build for this long: the menus fade away and the picture comes into focus (body.bidle)
const SOFT = 0.3; let K = SOFT, foc = 0; // painted at this share of the screen's size; foc: 0 = out of focus behind the menus, 1 = sharp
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
  if (meta.cos.flag) { g.save(); g.translate(-S * 0.24, -S * 6.75); const k = S * 3.3 / 92; g.scale(k, k); drawFlagAt(g, meta.cos.flag, 0, 4, Math.PI, T, false); g.restore(); g.fillStyle = '#ffd23a'; g.beginPath(); g.arc(-S * 0.2, -S * 7.5, S * 0.2, 0, 7); g.fill(); } // your flag, or a plain pennant
  else { g.fillStyle = '#ffc83d'; g.beginPath(); g.moveTo(-S * 0.2, -S * 7.4); g.quadraticCurveTo(-S * 1.1, -S * 7.7 + Math.sin(T * 6) * S * 0.12, -S * 1.8, -S * 7.2 + Math.sin(T * 6 + 1) * S * 0.2); g.lineTo(-S * 0.2, -S * 6.9); g.fill(); }
  // your own blocks: the row nearest you, with your middle row behind it
  const rows = [...new Set(D.map(b => b.r))].sort((p, q) => q - p), near = rows[0], at = (r, c) => D.find(b => b.r === r && b.c === c) || D.filter(b => b.c === c).sort((p, q) => Math.abs(p.r - r) - Math.abs(q.r - r))[0];
  const paint = paintOf(meta.cos.paint); if (paint?.anim === 'neon') for (let c = 0; c < n; c++) for (const [r, lift] of [[mid, 1], [near, 0]]) { const b = at(r, c + c0); if (b) paintBlockOn(g, paint, b, T, L + (c + 0.5) * S, -S * (0.5 + lift) + S * 0.35, S, true); } // (its glow on the water)
  for (let c = 0; c < n; c++) for (const [r, lift] of [[mid, 1], [near, 0]]) { const b = at(r, c + c0); if (!b) continue; const bx = L + c * S, y0 = -S * (1 + lift) + S * 0.35; drawBlock(g, b.t, bx, y0, S, 1, 0.3); paintBlockOn(g, paint, b, T, bx + S / 2, y0 + S / 2, S); }
  g.fillStyle = '#5e3a1c'; g.beginPath(); g.moveTo(L + w, -S * 1.6); g.lineTo(L + w + S * 1.1, -S * 1.5); g.lineTo(L + w, S * 0.35); g.fill(); if (meta.cos.trophy) drawTrophy(g, meta.cos.trophy, L + w + S * 0.95, -S * 1.5, 0, T, S * 2.7, trophyGold(meta.cos.trophy));
  g.restore();
}
// your wake, seen from the side: it streams away behind the boat, a far wave and a near one, each bit hopping a little
const FISHY = { schoolwake: 1, jumpwake: 1, koiwake: 1 };
function wake(x, y, S, t) {
  const k = meta.cos.trail; if (!k) return; const N = FISHY[k] ? 10 : k === 'phoenix' || k === 'galaxy' ? 24 : 34, z = S / (FISHY[k] ? 19 : 25), len = Math.min(S * 13, x + S); g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  for (let i = 0; i < N; i++) { const u = (t * 0.34 + i / N) % 1, a = hash(i * 1.7), b = hash(i * 2.9 + 1), near = i % 2; g.save(); g.translate(x - u * len + (a - 0.5) * S * 0.6, y + (near ? S * 0.32 + u * S * 0.5 : -S * 0.1 - u * S * 0.55) - Math.abs(Math.sin(u * 9 + b * 6)) * S * 0.5 * (1 - u) * b); g.scale(z, z);
    drawWakeBit(g, { x: 0, y: 0, life: (1 - u) * Math.min(1, u * 14), k, h: (t * 120 - u * 260 + 3600) % 360, s: 1 + b * 0.7, a: FISHY[k] && k !== 'jumpwake' ? (a - 0.5) * 0.7 : a * 6 }, t); g.restore(); }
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
  const cols = save.design.map(b => b.c), n = cols.length ? Math.max(...cols) - Math.min(...cols) + 1 : 1, S = Math.min(Math.max(17, H * 0.056), W * 0.42 / Math.max(6, n)) * (1 + 0.42 * ease(foc)), half = n * S / 2, bx = W * 0.5, by = H * 0.8; g.fillStyle = 'rgba(8,50,80,.3)'; g.beginPath(); g.ellipse(bx, by + S * 0.3, half + S * 1.8, S * 0.7, 0, 0, 7); g.fill(); boat(bx, by, S);
  for (let i = 0; i < 9; i++) { const k = (t * 0.55 + i / 9) % 1; g.fillStyle = `rgba(255,255,255,${0.75 * (1 - k)})`; g.beginPath(); g.ellipse(bx - half - k * S * 7, by + S * 0.12 + Math.sin(i * 3) * 4, S * (0.35 + k * 0.7), S * 0.22, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(bx + half + S * 0.9 - k * S * 2.4, by + S * 0.05 - Math.sin(k * 3.1) * S * 0.5, S * 0.3 * (1 - k * 0.5), S * 0.22, 0, 0, 7); g.fill(); }
  wake(bx - half, by, S, t); const pet = PET_BY_ID[meta.pets.sel]; if (pet) drawPet(g, pet, Math.min(bx + half + S * 4.8, W - S * 2.2), by - S * (pet.ride === 'swim' ? 0.55 : pet.ride === 'back' ? 0.3 : 1.05), S * 3.1 / 40, t); // (and your pet, out in front)
  wave(H * 0.825, 4, 46, 95, 'rgba(50,150,196,.92)'); wave(H * 0.88, 5, 62, 150, 'rgba(34,122,172,.95)'); wave(H * 0.945, 6, 80, 220, '#175f90');
  if (canBlur && foc < 0.98) { g.setTransform(1, 0, 0, 1, 0, 0); g.filter = `blur(${SHARP / SOFT * K * (1 - ease(foc))}px)`; g.drawImage(cv, 0, 0); g.filter = 'none'; }
}

let canBlur = true, on = false, last = 0, calm = 0, alone = 0, fade = 0;
const ease = k => k * k * (3 - 2 * k), busy = () => !document.getElementById('modal').hidden || !!document.querySelector('.tut,.sndpanel:not([hidden])');
const still = matchMedia('(prefers-reduced-motion:reduce)');
function loop(now) {
  if (!on) return; requestAnimationFrame(loop);
  const quiet = saver() || still.matches; if (now - last < (quiet && !fade ? 1000 : 1000 / (foc > 0 && !quiet ? 30 : FPS)) - 4 || document.hidden) return; const dt = Math.min(0.1, (now - last) / 1000); last = now;
  if (!awake && now - alone > IDLE) { if (busy()) alone = now; else sleep(true); }
  const to = document.body.classList.contains('bidle') ? 1 : 0; fade = to !== foc; foc = quiet ? to : Math.max(0, Math.min(1, foc + Math.sign(to - foc) * dt / (to ? 1.8 : 0.45)));
  K = foc > 0 ? (canBlur ? Math.min(1.5, devicePixelRatio || 1, 1500 / innerWidth) : 1) : canBlur ? SOFT : 0.12;
  paint(quiet ? 7.3 : 7.3 + now / 1000);
}
let awake = 0, glass = null; // awake: a finger is down; glass: catches the tap that brings the menus back, so it doesn't also place a block
function sleep(yes) {
  if (document.body.classList.contains('bidle') === yes) return; document.body.classList.toggle('bidle', yes); last = 0;
  if (yes) { document.activeElement?.blur?.(); glass = document.createElement('div'); glass.id = 'wakeglass'; document.body.append(glass); }
  else if (glass) { const q = glass; glass = null; setTimeout(() => q.remove(), 450); }
}
const touch = down => { alone = performance.now(); awake = down ? 1 : 0; sleep(false); };
function show(yes) {
  if (yes && !cv) {
    cv = document.createElement('canvas'); cv.id = 'riverbg'; cv.setAttribute('aria-hidden', 'true'); document.body.prepend(cv); g = cv.getContext('2d');
    canBlur = 'filter' in g; // (no canvas blur here: paint it even smaller instead)
  }
  if (cv) cv.hidden = !yes; document.body.classList.toggle('onriver', yes); if (!yes) document.body.classList.remove('bfocus');
  alone = performance.now(); awake = 0; if (!yes) { sleep(false); foc = 0; } if (yes && !on) { on = true; last = 0; requestAnimationFrame(loop); } else if (!yes) on = false;
}
export function initRiverBg() {
  addEventListener('screenshow', e => show(e.detail === 'build'));
  addEventListener('resize', () => { last = 0; });
  for (const k of ['pointerdown', 'touchstart', 'keydown', 'wheel', 'scroll']) addEventListener(k, () => { if (on) touch(k === 'touchstart' || k === 'pointerdown'); }, { capture: true, passive: true });
  for (const k of ['pointerup', 'pointercancel', 'touchend', 'touchcancel']) addEventListener(k, () => { if (on) touch(false); }, { capture: true, passive: true });
  addEventListener('pointermove', e => { if (on && e.pointerType === 'mouse' && (Math.abs(e.movementX) + Math.abs(e.movementY) > 1)) touch(awake); }, { passive: true });
  document.addEventListener('visibilitychange', () => { alone = performance.now(); });
  const box = document.getElementById('v-build'), firm = () => { clearTimeout(calm); document.body.classList.add('bfocus'); }, ease = () => { clearTimeout(calm); calm = setTimeout(() => document.body.classList.remove('bfocus'), STEADY); };
  box.addEventListener('pointerdown', firm, true); box.addEventListener('touchstart', firm, { capture: true, passive: true });
  for (const k of ['touchend', 'touchcancel']) addEventListener(k, ease, { capture: true, passive: true });
  addEventListener('pointerup', e => { if (e.pointerType !== 'touch') ease(); }, true); // (a finger that scrolls ends with touchend, not pointerup)
}
