// 🌊 Behind the Build screen: your boat (ships.js: your blocks built into a real one, with its crew at work) sailing down an endless river, seen from the side
// and out of focus. It's painted small and stretched (that's part of the blur, and keeps it cheap), 20 times a second,
// only while the Build screen is showing. Battery saver and reduced motion get a still picture.
// The boat wears what you have equipped: its paint, your flag on the mast, your wake behind it, and your pet swims ahead.
// The Build menus are see-through glass over it, and turn nearly solid while you touch them (body.bfocus, styles.css).
import { drawShip, shipFor } from './ships.js';
import { PIECES, drawPiece } from './wakeart.js';
import { SCENES, sceneOf } from './scenes.js';
import { forgetStrips } from './scenes-chill.js';
import { save, persist } from '../save.js';
import { openModal, closeModal } from './shell.js';
import { CORE } from '../config.js';
import { saver } from '../power.js';
import { meta, trophyGold } from '../meta.js';
import { paintOf } from '../game/maxfun.js';
import { drawPet, PET_BY_ID } from '../game/pets.js';
const SHARP = 1.3, FPS = 20, STEADY = 1300; // blur, frames a second, how long the menus stay solid after a touch (ms)
const IDLE = 8200; // nobody touches Build for this long: the menus fade away and the picture comes into focus (body.bidle). With the 1.8 s that takes, it is all there after 10 s
const SOFT = 0.3; let K = SOFT, foc = 0; // painted at this share of the screen's size; foc: 0 = out of focus behind the menus, 1 = sharp
let cv, g, W = 0, H = 0, T = 0, posing = false; // posing: painting a little picture for the picker, not the real view
const hash = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
const tile = (x0, gap, span, f) => { for (let i = Math.floor((x0 - span) / gap); i * gap < x0 + W + span; i++) f(i * gap - x0, hash(i), hash(i + 0.37), i); };
function hills(off, base, amp, len, col) { g.fillStyle = col; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W + 12; x += 12) { const u = (x + off) / len; g.lineTo(x, base - amp * (0.5 + 0.32 * Math.sin(u) + 0.2 * Math.sin(u * 2.3 + 1) + 0.12 * Math.sin(u * 5.1))); } g.lineTo(W, H); g.fill(); }
function tree(x, y, s, k) {
  g.fillStyle = '#5e4028'; g.fillRect(x - s * 0.06, y - s * 0.4, s * 0.12, s * 0.42);
  if (k < 0.45) { for (let i = 0; i < 3; i++) { g.fillStyle = i % 2 ? '#2f7a4c' : '#27693f'; g.beginPath(); g.moveTo(x - s * (0.34 - i * 0.07), y - s * (0.25 + i * 0.25)); g.lineTo(x, y - s * (0.72 + i * 0.25)); g.lineTo(x + s * (0.34 - i * 0.07), y - s * (0.25 + i * 0.25)); g.fill(); } }
  else { for (const [dx, dy, r, c] of [[-0.2, -0.55, 0.26, '#3f8f45'], [0.2, -0.52, 0.25, '#3a8540'], [0, -0.76, 0.3, '#57a84e'], [-0.08, -0.84, 0.15, '#74bf5e']]) { g.fillStyle = c; g.beginPath(); g.arc(x + dx * s, y + dy * s, r * s, 0, 7); g.fill(); } }
}
// how big the boat is painted: P = one sailor's height. (Sized so the whole boat fits, however big it is)
const design = () => (save.design.length ? save.design : [{ c: 0, r: 0, t: CORE }]);
function shipSize(V, k = 1) { return Math.min(H * 0.735 / (V.tall + (V.half > 6 ? 0.3 : 0.6)), W * 0.66 / (V.half * 2), H * 0.17) * (0.72 + 0.28 * k); }
// tint: the light of the scene (top and bottom colour). The boat is painted on a sheet of its own first, so only the boat takes the colour
let sheet = null;
function boat(x, y, P, V, tint) {
  const out = g; if (tint) { sheet ||= document.createElement('canvas'); if (sheet.width !== out.canvas.width || sheet.height !== out.canvas.height) { sheet.width = out.canvas.width; sheet.height = out.canvas.height; } g = sheet.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, sheet.width, sheet.height); g.setTransform(K, 0, 0, K, 0, 0); }
  g.save(); g.translate(x, y + Math.sin(T * 1.2) * P * 0.07); g.rotate(Math.sin(T * 0.9 + 0.6) * 0.016 * (V.half < 5 ? 1.7 : 1)); const full = shipSize(V) * (canBlur ? Math.min(1.5, devicePixelRatio || 1, 1500 / W) : 1);
  drawShip(g, design(), { P, px: Math.max(8, full), t: T, paint: paintOf(meta.cos.paint), flag: meta.cos.flag, trophy: meta.cos.trophy ? [meta.cos.trophy, trophyGold(meta.cos.trophy)] : null }); g.restore();
  if (tint) { const q = g.createLinearGradient(0, H * 0.1, 0, H * 0.85); tint.forEach((c, i) => q.addColorStop(i / (tint.length - 1), c)); g.globalCompositeOperation = 'source-atop'; g.fillStyle = q; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; g = out; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(sheet, 0, 0); g.restore(); }
}
// your cosmetic wake, seen from the side, and made a show of: a glowing ribbon on the water, big bits that stream along the hull
// and away off the screen, and a fountain of them off the stern that splashes back down
const GLOW = { bubbles: ['#bff4ff', '#6ad8ff'], hearts: ['#ff5a96', '#ffb0d0'], fire: ['#ff5a14', '#ffd23a'], sparkle: ['#ffe27a', '#ffffff'], rainbow: ['#ff4a4a', '#ffb03a', '#fff04a', '#4aff7a', '#4ac8ff', '#b06aff'], leaves: ['#ff8a2a', '#d84a1a'], snow: ['#ffffff', '#a8e4ff'], music: ['#ffffff', '#c8a8ff'], confetti: ['#ff3d8a', '#ffd23a', '#3ac8ff'], lightning: ['#8ad8ff', '#ffffff'], coinw: ['#ffd23a', '#fff2a0'],
  aurora: ['#3affa8', '#3ad8ff', '#b06aff'], phoenix: ['#ff4a0a', '#ff9a1a', '#ffe06a'], galaxy: ['#6a3aff', '#ff5ae0', '#3ac8ff'], schoolwake: ['#6ad8ff', '#d8f8ff'], jumpwake: ['#6ad8ff', '#ffffff'], koiwake: ['#ffb01a', '#fff0a0'], gemw: ['#ff4a7a', '#3affc8', '#6a9aff'], pawsw: ['#ff96cd', '#ffd8ee'], hatsw: ['#e8323c', '#4ad86a', '#4a9aff'] };
const rgba = (c, a) => { const n = parseInt(c.slice(1), 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})`; };
function wake(stern, bow, y, t) {
  const k = meta.cos.trail; if (!PIECES[k]) return; const C = GLOW[k] || ['#ffffff', '#bff4ff'], Q = PIECES[k], big = 1 + 0.35 * ease(foc), U = H * 0.062 * big, R = U * 0.45, far = stern + U * 1.2, top = H * 0.27 * big, bend = k === 'jumpwake' ? 0.62 : 1; g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  // the ribbon: bands of light that ripple away from the stern, wider as they go
  C.forEach((c, i) => { const w = U * 0.42, o = (i - (C.length - 1) / 2) * w * 0.7, gr = g.createLinearGradient(stern + U, 0, -20, 0); gr.addColorStop(0, rgba(c, 0)); gr.addColorStop(0.12, rgba(c, 0.54)); gr.addColorStop(1, rgba(c, 0.23)); g.strokeStyle = gr; g.lineWidth = w * (1 + 0.2 * Math.sin(t * 3 + i)); g.beginPath(); for (let x = stern + U; x > -30; x -= 16) { const q = (stern + U - x) / far; g.lineTo(x, y + U * 0.1 + o * (0.45 + q * 0.75) + Math.sin(x * 0.03 + t * 5 + i * 0.7) * U * 0.2 * (0.4 + q)); } g.stroke(); });
  const hx = stern - far * 0.3, hr = U * 3.5, halo = g.createRadialGradient(hx, y - U, 0, hx, y - U, hr); halo.addColorStop(0, rgba(C[1], (Q.glow ? 0.5 : 0.27) + 0.05 * Math.sin(t * 6))); halo.addColorStop(0.45, rgba(C[0], (Q.glow ? 0.3 : 0.13) + 0.03 * Math.sin(t * 4))); halo.addColorStop(1, rgba(C[0], 0)); g.fillStyle = halo; g.fillRect(hx - hr, y - U - hr, hr * 2, hr * 2);
  // along the hull from the bow, then away off the screen
  const run = bow + U, N = 20; for (let i = 0; i < N; i++) { const v = t * 0.2 + i / N, u = v % 1, n = i + Math.floor(v) * 3, b = hash(i * 2.9 + 1), x = bow - u * run, past = Math.max(0, stern - x) / far, hop = Math.abs(Math.sin(u * 16 + b * 6)) * U * (0.15 + past * 0.5); drawPiece(g, k, x, y + (i % 2 ? U * 0.28 : U * 0.02) - hop, R * (0.62 + b * 0.3 + past * 0.25), n, t, Math.min(1, u * 9) * Math.min(1, (1 - u) * 6), Q.spin === 'swim' ? Math.cos(u * 16 + b * 6) * 0.25 : -0.5); }
  // the fountain off the stern: up, over, and down with a splash
  const M = 20, x0 = stern - U * 0.1; for (let i = 0; i < M; i++) { const v = t * 0.5 + i / M, u = v % 1, n = i + Math.floor(v) * 7, a = hash(n * 3.1 + 2), b = hash(n * 1.3 + 5), reach = far * (0.3 + a * 0.68), hi = top * (0.4 + b * 0.6) * bend, x = x0 - u * reach, yy = y - Math.sin(u * Math.PI) * hi, dir = Math.atan2(-Math.cos(u * Math.PI) * Math.PI * hi, -reach); drawPiece(g, k, x, yy, R * (0.8 + b * 0.45) * Math.min(1, 0.45 + u * 3), n, t, Math.min(1, u * 9) * (u > 0.92 ? (1 - u) * 12 : 1), dir);
    if (u > 0.86) { const q = (u - 0.86) / 0.14; g.strokeStyle = `rgba(255,255,255,${0.8 * (1 - q)})`; g.lineWidth = 2; g.beginPath(); g.ellipse(x0 - reach * 0.94, y + U * 0.12, U * (0.12 + q * 0.6), U * (0.05 + q * 0.17), 0, 0, 7); g.stroke(); } }
  g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 12; i++) { const v = t * 1.1 + hash(i * 4.7), w = v % 1, r = Math.sin(w * Math.PI) * U * (0.12 + hash(i * 2.2) * 0.2), n = i + Math.floor(v) * 5, x = stern - hash(n * 1.9) * far, yy = y - hash(n * 2.7) * top * 0.95; g.strokeStyle = rgba(C[n % C.length], 0.95); g.lineWidth = 1.6; g.beginPath(); g.moveTo(x - r, yy); g.lineTo(x + r, yy); g.moveTo(x, yy - r * 1.5); g.lineTo(x, yy + r * 1.5); g.stroke(); } // glints
  g.restore();
}
function wave(y, amp, len, sp, col) { g.fillStyle = col; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W + 10; x += 10) { const u = (x + T * sp) / len; g.lineTo(x, y + Math.sin(u) * amp + Math.sin(u * 2.1 + T) * amp * 0.5); } g.lineTo(W, H); g.fill(); }
function day(t) {
  const sky = g.createLinearGradient(0, 0, 0, H * 0.62); sky.addColorStop(0, '#2f7fc0'); sky.addColorStop(0.55, '#8ccbe8'); sky.addColorStop(1, '#ffe2b0'); g.fillStyle = sky; g.fillRect(0, 0, W, H);
  const sx = W * 0.83, sy = H * 0.2, sun = g.createRadialGradient(sx, sy, 0, sx, sy, H * 0.42); sun.addColorStop(0, 'rgba(255,250,215,1)'); sun.addColorStop(0.16, 'rgba(255,240,180,.95)'); sun.addColorStop(0.2, 'rgba(255,230,160,.45)'); sun.addColorStop(1, 'rgba(255,220,150,0)'); g.fillStyle = sun; g.fillRect(0, 0, W, H);
  tile(t * 9, 230, 140, (x, a, b) => { g.fillStyle = 'rgba(255,255,255,.88)'; const y = H * (0.07 + a * 0.24), s = 22 + b * 26; for (const [dx, dy, r] of [[-1.2, 0.1, 0.7], [0, -0.25, 1], [1.1, 0.05, 0.8], [2, 0.2, 0.5]]) { g.beginPath(); g.ellipse(x + a * 90 + dx * s, y + dy * s, r * s, r * s * 0.62, 0, 0, 7); g.fill(); } });
  hills(t * 7, H * 0.6, H * 0.3, 170, '#7fa8c8'); hills(t * 15 + 400, H * 0.62, H * 0.2, 130, '#6fae9a'); hills(t * 30 + 900, H * 0.65, H * 0.12, 160, '#6aa65c');
  tile(t * 46, 74, 60, (x, a, b) => tree(x + a * 46, H * 0.655 + b * 6, 52 + b * 46, a)); g.fillStyle = '#d8bf86'; g.fillRect(0, H * 0.645, W, H * 0.03);
  const wat = g.createLinearGradient(0, H * 0.665, 0, H); wat.addColorStop(0, '#5cc0dc'); wat.addColorStop(1, '#1a6fa0'); g.fillStyle = wat; g.fillRect(0, H * 0.665, W, H);
  tile(t * 70, 120, 60, (x, a, b) => { g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(x + a * 80, H * (0.685 + b * 0.07), 26 + b * 40, 3); });
}
// everything, in order: the scene's far side, your boat with its wake and pet, the scene's near side
function all(t, id) {
  T = t; const here = sceneOf(id), E = { g, W, H, T, live: !posing, clear: foc >= 1 }, V = shipFor(design().length), Y = here.ship || { at: 0.5, size: 1 }, P = shipSize(V, ease(foc)) * Y.size, half = V.half * P, by = H * 0.8; E.bow = W * Y.at + half * 0.92; const bx = W * Y.at - (here.jolt ? here.jolt(E) : 0); g.save(); if (here.back) { here.back(E); here.mid(E); } else day(t); g.restore();
  const S = Math.min(P * 0.8, H * 0.08); g.fillStyle = 'rgba(8,50,80,.3)'; g.beginPath(); g.ellipse(bx, by + P * 0.24, half * 1.04, P * 0.42, 0, 0, 7); g.fill(); boat(bx, by, P, V, here.tint);
  for (let i = 0; i < 9; i++) { const k = (t * 0.55 + i / 9) % 1; g.fillStyle = `rgba(255,255,255,${0.75 * (1 - k)})`; g.beginPath(); g.ellipse(bx - half - k * S * 7, by + S * 0.12 + Math.sin(i * 3) * 4, S * (0.35 + k * 0.7), S * 0.22, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(bx + half * (V.half < 5 ? 1 : 0.87) + S * 0.9 - k * S * 2.4, by + S * 0.05 - Math.sin(k * 3.1) * S * 0.5, S * 0.3 * (1 - k * 0.5), S * 0.22, 0, 0, 7); g.fill(); }
  wake(bx - half * 0.98, bx + half * 0.8, by, t); const pet = PET_BY_ID[meta.pets.sel], Z = H * 0.055 * (1 + 0.42 * ease(foc)); if (pet) drawPet(g, pet, here.ship ? bx - half * 0.15 : Math.min(bx + half + P * (V.half < 5 ? 1.6 : 0.4) + Z * 2.4, W - Z * 1.7), by + (here.ship ? Z * 0.62 : 0) - Z * (pet.ride === 'swim' ? 0.55 : pet.ride === 'back' ? 0.3 : 1.05), Z * 3 / 40, t); // (and your pet, out in front; alongside where something's coming at the bow)
  if (here.front) { g.save(); here.front(E); g.restore(); return; }
  wave(H * 0.825, 4, 46, 95, 'rgba(50,150,196,.92)'); wave(H * 0.88, 5, 62, 150, 'rgba(34,122,172,.95)'); wave(H * 0.945, 6, 80, 220, '#175f90');
}
function paint(t) {
  W = innerWidth; H = innerHeight;
  const w = Math.ceil(W * K), h = Math.ceil(H * K); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } g.setTransform(K, 0, 0, K, 0, 0);
  all(t, save.bgScene);
  if (canBlur && foc < 0.98) { g.setTransform(1, 0, 0, 1, 0, 0); g.filter = `blur(${SHARP / SOFT * K * (1 - ease(foc))}px)`; g.drawImage(cv, 0, 0); g.filter = 'none'; }
}

// 🌅 the picker (the View button under the boat grid): a picture of your boat in each place. Choosing one shows it straight away
function snap(c, id) { const was = [g, K, foc]; g = c.getContext('2d'); W = innerWidth; H = innerHeight; K = c.width / W; c.height = Math.round(H * K); foc = 1; posing = true; g.setTransform(K, 0, 0, K, 0, 0); try { all(7.3 + performance.now() / 1000, id); } finally { [g, K, foc] = was; posing = false; } }
export function pickScene() {
  const now = sceneOf(save.bgScene), n = Object.keys(SCENES).length; openModal(`<h2>🌅 Pick a view</h2><p class="info">Your boat sails here behind the Build screen. Leave the menus alone for 10 seconds to watch. There are ${n} places to choose from.</p><button class="tb" id="anyScene">🎲 Surprise me</button><div class="scenes">${Object.entries(SCENES).map(([id, S]) => `<button class="scene${S === now ? ' on' : ''}" data-scene="${id}"><canvas width="480" height="222"></canvas><b>${S.icon} ${S.name}</b><span>${S === now ? '✓ Here now' : ''}</span></button>`).join('')}</div><button class="big" data-close>Close</button>`);
  const go = id => { eyes.disconnect(); forgetStrips(); save.bgScene = id; persist(); closeModal(); last = 0; if (on) setTimeout(() => sleep(true), 60); }, cards = [...document.querySelectorAll('#mc .scene')];
  // the little pictures are painted as they scroll into view, one at a time, so the list opens at once
  const todo = []; let busyNow = false; const next = () => { const c = todo.shift(); if (!c || !c.isConnected || document.getElementById('modal').hidden) { busyNow = false; todo.length = 0; return; } snap(c.querySelector('canvas'), c.dataset.scene); setTimeout(next, 30); };
  const eyes = new IntersectionObserver(L => { for (const e of L) if (e.isIntersecting) { eyes.unobserve(e.target); todo.push(e.target); } if (todo.length && !busyNow) { busyNow = true; setTimeout(next, 0); } }, { rootMargin: '160px' });
  for (const b of cards) { eyes.observe(b); b.onclick = () => go(b.dataset.scene); }
  document.getElementById('anyScene').onclick = () => { const L = Object.keys(SCENES).filter(id => SCENES[id] !== now); go(L[Math.floor(Math.random() * L.length)]); };
  document.querySelector('#mc [data-close]').onclick = () => { eyes.disconnect(); forgetStrips(); closeModal(); };
}

let canBlur = true, on = false, last = 0, calm = 0, alone = 0, fade = 0;
const ease = k => k * k * (3 - 2 * k), busy = () => !document.getElementById('modal').hidden || !!document.querySelector('.tut,.sndpanel:not([hidden])');
const still = matchMedia('(prefers-reduced-motion:reduce)');
function loop(now) {
  if (!on) return; requestAnimationFrame(loop);
  if (document.body.classList.contains('bfull')) { alone = now; return; } // (the full-screen builder covers it: nothing to paint, and the menus don't fade)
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
