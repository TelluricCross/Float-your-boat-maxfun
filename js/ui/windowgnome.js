// 🧽 The window cleaner of the Thanks Beta Testers! view (scenes.js). Once the menus have faded and the view has been clear for 10
// seconds, a cyber gnome comes down a rope outside your screen, sprays the glass with his cyber bottle, wipes off the smudges
// (and the bugs), gives you a thumbs up and climbs back up; after that every couple of minutes. Touch the screen and he's gone in a flash.
import { gnome34 } from '../game/gnome34.js';
import { sfx } from '../audio/sound.js';
const { sin, cos, PI, abs, max, min, floor } = Math, TAU = PI * 2;
const hash = n => { const s = sin(n * 127.1) * 43758.5453; return s - floor(s); }, ease = k => { k = max(0, min(1, k)); return k * k * (3 - 2 * k); }, mix = (a, b, k) => a + (b - a) * k;
const ell = (g, c, x, y, rx, ry = rx, a = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, a, 0, TAU); g.fill(); };
const box = (g, c, x, y, w, h, r) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
const seg = (g, c, w, ...p) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); };
const FIRST = 10, AGAIN = 120, DOWN = 2.4, UP = 2.6, JOB = 3, START = 0.5, DONE = START + JOB * 3, STAY = DONE + 1.9; // seconds
// the three spots he cleans, seen from between his feet (he's about 80 tall): first one side, then the other, then right in front of his nose
const SPOT = [[-44, -42, -19], [44, -42, 19], [0, -39, 0]], R = 19; // (the third number: how far he swings over)
const B = { mode: 'away', at: 0, t: 0, clear: 0, due: 0, met: false, x: 0, y: 0, S: 1, sheet: null, dirt: 0, from: 0, wipe: null };
const go = m => { B.mode = m; B.at = 0; };

/* ---------- the dirt on the glass: a sheet of its own, so that wiping really rubs it out ---------- */
const BUG = ['.X...X.', '..X.X..', '.XXXXX.', 'X.XXX.X', 'XXX.XXX', '..XXX..', '.X...X.'];
function soil() {
  const S = B.S, c = B.sheet ||= document.createElement('canvas'), w = 140 * S, h = 84 * S; c.width = Math.ceil(w); c.height = Math.ceil(h); const g = c.getContext('2d'); g.scale(S, S); g.translate(70, 84); g.lineCap = 'round';
  SPOT.forEach(([x, y], s) => {
    for (let i = 0; i < 9; i++) { const a = hash(s * 31 + i) * TAU, r = Math.sqrt(hash(s * 17 + i * 3)) * R * 0.72, q = 5 + hash(i * 7 + s) * 5; const px = x + cos(a) * r, py = y + sin(a) * r * 0.85, m = g.createRadialGradient(px, py, 0, px, py, q); m.addColorStop(0, s === 2 ? 'rgba(150,140,110,.26)' : 'rgba(150,140,110,.5)'); m.addColorStop(0.7, s === 2 ? 'rgba(130,124,104,.16)' : 'rgba(130,124,104,.34)'); m.addColorStop(1, 'rgba(130,124,104,0)'); g.fillStyle = m; g.fillRect(px - q, py - q, q * 2, q * 2); }
    g.strokeStyle = 'rgba(190,186,170,.3)'; g.lineWidth = 0.7; for (let i = 0; i < 4; i++) { const px = x - 11 + i * 7 + hash(i + s) * 3; g.beginPath(); g.moveTo(px, y - 11 + hash(i * 3 + s) * 6); g.lineTo(px + 0.6, y + 5 + hash(i * 5 + s) * 8); g.stroke(); } // dried drips
    for (let i = 0; i < 2 + (s < 2 ? 1 : 0); i++) { const px = x + [-9, 7, 0][i] + hash(s + i) * 3, py = y + [-6, 1, 10][i] - (s === 2 ? 2 : 0), k = 0.82; g.save(); g.translate(px, py); g.rotate((hash(s * 5 + i) - 0.5) * 1.2); g.fillStyle = ['#7aff5a', '#ff3df0', '#ffe25a'][(i + s) % 3]; BUG.forEach((row, yy) => [...row].forEach((q, xx) => { if (q === 'X') g.fillRect((xx - 3.5) * k, (yy - 3.5) * k, k + 0.05, k + 0.05); })); g.restore(); } // and the bugs
  });
}
const onSheet = f => { const g = B.sheet.getContext('2d'); g.save(); f(g); g.restore(); };
const foam = (i, n) => onSheet(g => { const [x, y] = SPOT[i]; for (let k = 0; k < 16; k++) { const a = hash(n * 9.1 + k) * TAU, r = Math.sqrt(hash(n * 3.7 + k * 2)) * R * 0.86, px = x + cos(a) * r, py = y + sin(a) * r * 0.85, q = 1.6 + hash(k + n) * 2.8; ell(g, 'rgba(150,240,255,.34)', px, py, q * 1.25); ell(g, 'rgba(236,254,255,.8)', px, py, q); ell(g, '#ffffff', px - q * 0.3, py - q * 0.35, q * 0.32); if (k % 5 === 0) seg(g, 'rgba(190,246,255,.6)', 1.1, px, py, px, py + 4 + hash(k * 5 + n) * 7); } });
const rub = (a, b) => onSheet(g => { g.globalCompositeOperation = 'destination-out'; g.lineCap = 'round'; seg(g, '#000', 15, a[0], a[1], b[0], b[1]); });
// where the cloth is, u = 0 to 1 through a wipe: long sweeps from side to side, working down
const cloth = (i, u) => { const [x, y] = SPOT[i], v = u * 4, n = min(3, floor(v)), k = ease(v - n), side = (n % 2 ? 1 - k * 2 : k * 2 - 1) * (i === 1 ? -1 : 1); return [x + side * R * 0.86, y - R * 0.72 + (n + k * 0.5) * R * 0.46 - sin(k * PI) * 2.6]; };

/* ---------- him ---------- */
// a tapered limb from a to b, rounded like a tube and lit from the upper left
function limb(g, ax, ay, bx, by, ra, rb, hi, mid, lo, edge) {
  const a = Math.atan2(by - ay, bx - ax), d = Math.hypot(bx - ax, by - ay), flip = cos(a) < 0 ? -1 : 1; g.save(); g.translate(ax, ay); g.rotate(a); g.scale(1, flip); const q = g.createLinearGradient(0, -ra, 0, ra); q.addColorStop(0, mid); q.addColorStop(0.28, hi); q.addColorStop(0.6, mid); q.addColorStop(1, lo); g.fillStyle = q; g.strokeStyle = edge; g.lineWidth = 0.75;
  g.beginPath(); g.moveTo(0, -ra); g.quadraticCurveTo(d * 0.45, -ra * 1.12, d, -rb); g.arc(d, 0, rb, -PI / 2, PI / 2); g.quadraticCurveTo(d * 0.45, ra * 1.12, 0, ra); g.arc(0, 0, ra, PI / 2, -PI / 2); g.closePath(); g.fill(); g.stroke(); g.restore();
}
const METAL = ['#ffffff', '#c6cfdf', '#717d98', '#39415a'], RUBBER = ['#fff2a0', '#ffd23a', '#d88f0a', '#8a5a00'];
// one arm: shoulder at s (side -1 or 1), hand at hx, hy; the elbow drops down and away from him. hand: grip, flat, thumb or trigger; turn: how the hand is turned
function arm(g, side, hx, hy, hand, turn = 0, out = side) {
  const sx = side * 10.4, sy = -28.6, d = max(0.1, Math.hypot(hx - sx, hy - sy)), L = max(13.4, d / 2 + 0.15), up = Math.sqrt(max(0, L * L - d * d / 4)), nx = -(hy - sy) / d, ny = (hx - sx) / d, pick = nx * out + ny * 0.55 > 0 ? 1 : -1, ex = (sx + hx) / 2 + nx * up * pick, ey = (sy + hy) / 2 + ny * up * pick;
  g.lineCap = 'round'; g.lineJoin = 'round'; limb(g, sx, sy, ex, ey, 3.7, 3, ...METAL); const u = (k, p) => [mix(sx, ex, k) + p * 0, mix(sy, ey, k)], [a1, b1] = u(0.3, 0), [a2, b2] = u(0.8, 0); seg(g, 'rgba(12,18,32,.55)', 1.9, a1, b1, a2, b2); seg(g, '#3df0ff', 1, a1, b1, a2, b2); // a light strip down the upper arm
  const f = k => [mix(ex, hx, k), mix(ey, hy, k)], [c1, c2] = f(0.42), [w1, w2] = f(0.86); limb(g, ex, ey, c1, c2, 2.9, 2.6, ...METAL); limb(g, c1, c2, w1, w2, 3.1, 2.5, ...RUBBER); // forearm, going into a long rubber glove
  g.save(); g.translate(c1, c2); g.rotate(Math.atan2(hy - ey, hx - ex)); g.fillStyle = '#ffe980'; g.strokeStyle = RUBBER[3]; g.lineWidth = 0.7; g.beginPath(); g.roundRect(-1.3, -4, 2.9, 8, 1.3); g.fill(); g.stroke(); g.restore(); // its rolled cuff
  ell(g, METAL[3], ex, ey, 3.5); ell(g, '#aab4c8', ex, ey, 2.8); ell(g, '#ffffff', ex - 0.8, ey - 0.9, 1); g.strokeStyle = '#7aff5a'; g.lineWidth = 0.8; g.beginPath(); g.arc(ex, ey, 1.7, 0, TAU); g.stroke(); // elbow
  g.save(); g.translate(sx, sy); g.rotate(side * 0.35); g.fillStyle = '#eef2fa'; g.strokeStyle = METAL[3]; g.lineWidth = 0.8; g.beginPath(); g.ellipse(0, -0.8, 5.2, 4.4, 0, PI, TAU); g.quadraticCurveTo(4.6, 2, 0, 2); g.quadraticCurveTo(-4.6, 2, -5.2, -0.8); g.fill(); g.stroke(); seg(g, '#3df0ff', 0.9, -3.8, 0.5, 0, 1.1, 3.8, 0.5); ell(g, 'rgba(255,255,255,.95)', -1.6, -3, 1.5, 0.8, -0.3); g.restore(); // shoulder plate
  HAND[hand](g, hx, hy, turn, side);
}
const skinOf = g => { const q = g.createLinearGradient(-4, -4, 4, 5); q.addColorStop(0, RUBBER[0]); q.addColorStop(0.4, RUBBER[1]); q.addColorStop(1, RUBBER[2]); g.fillStyle = q; g.strokeStyle = RUBBER[3]; g.lineWidth = 0.65; };
const finger = (g, x, y, a, l, w) => { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.roundRect(-w / 2, -l, w, l + 1.4, w / 2); g.fill(); g.stroke(); g.restore(); };
const HAND = {
  // wrapped round something upright: four fingers across the front, the thumb over the top
  grip(g, x, y, a, side) { g.save(); g.translate(x, y); g.rotate(a); g.scale(-side, 1); skinOf(g); g.beginPath(); g.roundRect(-4.4, -4, 5.4, 8.4, 2.4); g.fill(); g.stroke(); for (let i = 0; i < 4; i++) { g.beginPath(); g.roundRect(-2.6, -4 + i * 2.05, 6.4 - abs(i - 1.2) * 0.5, 2.3, 1.15); g.fill(); g.stroke(); } finger(g, -2.6, -3, 0.7, 3.8, 2.3); g.restore(); },
  // the same, with the first finger forward on the trigger
  trigger(g, x, y, a, side) { g.save(); g.translate(x, y); g.rotate(a); g.scale(-side, 1); skinOf(g); g.beginPath(); g.roundRect(-4.4, -3.6, 5.4, 8, 2.4); g.fill(); g.stroke(); for (let i = 0; i < 3; i++) { g.beginPath(); g.roundRect(-2.6, -1.6 + i * 2.05, 6.2 - i * 0.4, 2.3, 1.15); g.fill(); g.stroke(); } finger(g, 0.6, -2.4, PI / 2, 5, 2.2); finger(g, -3, -2.8, 0.25, 3, 2.3); g.restore(); },
  // flat on the cloth, seen from behind: the fingers spread and point away from the wrist
  flat(g, x, y, a, side) { g.save(); g.translate(x, y); g.rotate(a); g.scale(side, 1); skinOf(g); for (const [px, an, l] of [[-2.8, -0.24, 4.6], [-0.9, -0.07, 5.6], [1.1, 0.08, 5.3], [2.9, 0.26, 4.2]]) finger(g, px, -2, an, l, 2.1); finger(g, -3.2, 1.6, -1.1, 4.4, 2.3); g.beginPath(); g.roundRect(-4, -3.2, 8, 7.4, 3); g.fill(); g.stroke(); for (const px of [-1.8, 0.2, 2.1]) seg(g, 'rgba(138,90,0,.55)', 0.5, px, -2.4, px * 0.8, 0.4); g.restore(); },
  thumb(g, x, y, a, side) { g.save(); g.translate(x, y); g.rotate(a); g.scale(-side, 1); g.scale(1.25, 1.25); skinOf(g); finger(g, -1.4, -2.6, -0.1, 5.4, 2.8); g.beginPath(); g.roundRect(-4, -3.6, 6, 8.4, 2.4); g.fill(); g.stroke(); for (let i = 0; i < 4; i++) { g.beginPath(); g.roundRect(-1.4, -3.6 + i * 2.02, 5.4, 2.3, 1.15); g.fill(); g.stroke(); } g.restore(); },
};
// the cyber bottle: glowing cleaner sloshing about, a gauge, and a trigger; points left or right (dir)
function bottle(g, x, y, dir, squeeze, t, lean) {
  g.save(); g.translate(x, y); g.scale(dir, 1); g.rotate(lean); g.lineJoin = 'round'; const q = g.createLinearGradient(-5, 0, 5, 0); q.addColorStop(0, 'rgba(210,250,255,.75)'); q.addColorStop(0.5, 'rgba(120,200,230,.35)'); q.addColorStop(1, 'rgba(210,250,255,.6)');
  const shape = () => { g.beginPath(); g.moveTo(-2.4, -1); g.lineTo(2.4, -1); g.lineTo(2.8, 2); g.quadraticCurveTo(6.4, 4, 6.2, 8); g.lineTo(6.2, 17); g.quadraticCurveTo(6.2, 19, 4.2, 19); g.lineTo(-4.2, 19); g.quadraticCurveTo(-6.2, 19, -6.2, 17); g.lineTo(-6.2, 8); g.quadraticCurveTo(-6.4, 4, -2.8, 2); g.closePath(); };
  shape(); g.fillStyle = '#14203a'; g.fill(); g.save(); g.clip(); const l = 5.4 + sin(t * 5) * 0.5, liq = g.createLinearGradient(0, 5, 0, 19); liq.addColorStop(0, '#7afff0'); liq.addColorStop(1, '#1a9aff'); g.fillStyle = liq; g.beginPath(); g.moveTo(-8, l + sin(t * 7) * 0.9); g.quadraticCurveTo(0, l - sin(t * 7) * 1.4, 8, l - sin(t * 7) * 0.9); g.lineTo(8, 20); g.lineTo(-8, 20); g.fill(); for (let i = 0; i < 5; i++) { const k = (t * 0.6 + i * 0.21) % 1; ell(g, `rgba(255,255,255,${0.7 * (1 - k)})`, -4 + i * 2, 18 - k * 12, 0.7); } g.restore(); shape(); g.fillStyle = q; g.globalAlpha = 0.5; g.fill(); g.globalAlpha = 1; g.strokeStyle = '#3df0ff'; g.lineWidth = 0.9; g.stroke();
  box(g, '#0c1220', -4.3, 9.2, 8.6, 5.4, 1); for (let i = 0; i < 4; i++) box(g, i < 3 || sin(t * 9) > 0 ? '#7aff5a' : '#2a4a3a', -3.5 + i * 1.85, 10.2, 1.3, 3.4, 0.3);
  g.strokeStyle = '#1a2036'; g.lineWidth = 0.7; box(g, '#ff3df0', -3.4, -7, 11, 4.6, 1.4); g.stroke(); box(g, '#c81ab8', -2.4, -2.8, 4.8, 2.4, 0.6); box(g, '#e8ecf6', 7.2, -6.4, 2.4, 3.2, 0.7); g.stroke(); g.save(); g.translate(3.4, -2.6); g.rotate(squeeze * 0.55); box(g, '#9b7aff', -0.9, 0, 2, 5.6, 1); g.stroke(); g.restore(); g.restore();
}
function rope(g, x, y0, y1, S) { g.lineCap = 'butt'; seg(g, '#1c1440', 2.9 * S, x, y0, x, y1); seg(g, '#ffe25a', 2 * S, x, y0, x, y1); g.setLineDash([2.2 * S, 2.6 * S]); seg(g, '#ff8a2a', 2 * S, x, y0, x, y1); g.setLineDash([]); }
function star(g, x, y, r, a) { g.fillStyle = `rgba(255,255,255,${a})`; g.beginPath(); for (let i = 0; i < 8; i++) { const q = i * PI / 4, d = i % 2 ? r * 0.2 : r; g.lineTo(x + sin(q) * d, y - cos(q) * d); } g.closePath(); g.fill(); }

/* ---------- what he's up to ---------- */
function live(E) {
  const { W, H, T } = E, gap = T - B.t; B.t = T; if (gap < 0 || gap > 3) { go('away'); B.clear = 0; B.met = false; B.dirt = 0; } const dt = gap < 0 ? 0 : min(0.1, gap), was = B.at; B.at += dt; B.clear = E.clear ? B.clear + dt : 0;
  if (B.mode === 'away' && (B.met ? T > B.due && B.clear > 3 : B.clear > FIRST - DOWN)) { go('down'); B.S = H * 0.0083; B.x = W * (Math.random() < 0.5 ? 0.3 : 0.7); B.y = H * 0.87; B.fast = false; soil(); }
  else if (B.mode === 'down' && B.at > DOWN) go('work'); else if (B.mode === 'work' && B.at > STAY) go('up'); else if (B.mode === 'up' && B.at > (B.fast ? 0.7 : UP)) { go('away'); B.met = true; B.due = T + AGAIN * (0.9 + Math.random() * 0.25); }
  if (!E.clear && (B.mode === 'down' || B.mode === 'work')) { B.from = B.mode === 'down' ? drop(B.at) : 1; go('up'); B.fast = true; } else if (B.mode === 'work') B.from = 1;
  B.dirt = B.mode === 'down' || (B.mode === 'work' && B.at < DONE) ? min(1, B.dirt + dt * 0.8) : max(0, B.dirt - dt * 2);
  if (B.mode !== 'work') return; const hit = p => was < p && B.at >= p;
  for (let i = 0; i < 3; i++) { const t0 = START + i * JOB; [0.45, 0.72, 0.99].forEach((p, n) => { if (hit(t0 + p)) { foam(i, i * 3 + n); sfx.spray?.(); } }); for (let n = 0; n < 4; n++) if (hit(t0 + 1.35 + n * 0.33)) sfx.wipe?.(n);
    const u0 = (was - t0 - 1.35) / 1.32, u1 = (B.at - t0 - 1.35) / 1.32; if (u1 > 0 && u0 < 1) for (let k = 0; k < 4; k++) rub(cloth(i, max(0, mix(u0, min(1, u1), k / 4))), cloth(i, max(0, mix(u0, min(1, u1), (k + 1) / 4)))); }
  if (hit(DONE + 0.15)) sfx.shine?.();
}
const drop = at => { const k = min(1, at / DOWN), n = 3, i = min(n - 1, floor(k * n)), f = k * n - i; return (i + ease(f / 0.72)) / n; }; // down in three hops
export function windowGnome(E) {
  if (!E.live) return; live(E); const { g, W, H, T } = E, { mode, at, S } = B; if (mode === 'away') return; g.save();
  const job = mode === 'work' ? floor((at - START) / JOB) : -1, t = mode === 'work' ? (at - START) - job * JOB : 0, busy = job >= 0 && job < 3 && at > START; let dx = 0, dy = 0, tilt = 0;
  if (busy) { const a = job ? SPOT[job - 1][2] : 0; dx = mix(a, SPOT[job][2], ease(t / 0.4)); tilt = sin(min(1, t / 0.4) * PI) * (dx > a ? -0.12 : 0.12) + sin(T * 2) * 0.012; }
  const LEN = B.y + 12 * S, f = mode === 'down' ? drop(at) : mode === 'up' ? B.from * (1 - (B.fast ? ease(at / 0.7) : climb(at))) : 1; dy = (f - 1) * LEN; if (mode === 'down') tilt = sin(at * 6) * 0.05 * (1 - at / DOWN * 0.6);
  const px = B.x + dx * S, py = B.y + dy, line = 15 * S, tail = mode === 'up' && !B.fast ? py + 26 * S : mode === 'down' ? mix(0, H * 1.05, ease(at / 0.6)) : H * 1.05;
  g.save(); g.translate(px + line, 0); g.rotate(tilt); g.translate(-px - line, 0); rope(g, px + line, -20, min(H * 1.05, max(py - 20 * S, tail)), S); // (he swings from the top of the rope)
  g.translate(px, py); g.scale(S, S); body(g, T, job, t, busy, at); g.restore();
  if (B.dirt > 0.01 && B.sheet) { g.globalAlpha = B.dirt; g.drawImage(B.sheet, B.x - 70 * S, B.y - 84 * S); g.globalAlpha = 1; } // (the dirt and the foam are on the glass, so in front of him)
  if (busy && t > 0.42 && t < 1.25) mist(g, T, job, t);
  for (let i = 0; i < 3; i++) { const k = (at - (START + i * JOB + 2.55)) / 0.7; if (mode === 'work' && k > 0 && k < 1) for (const [x, y, r] of [[-9, -7, 8], [8, -1, 6], [-1, 9, 5]]) star(g, B.x + (SPOT[i][0] + x) * S, B.y + (SPOT[i][1] + y) * S, r * S * sin(k * PI), 0.95); }
  if (mode === 'work' && at > DONE) { const k = (at - DONE) / 1; if (k < 1) { const x = mix(-W * 0.3, W * 1.2, k), q = g.createLinearGradient(x, 0, x + H * 0.4, 0); q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(0.5, 'rgba(230,250,255,.42)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.beginPath(); g.moveTo(x + H * 0.2, 0); g.lineTo(x + H * 0.6, 0); g.lineTo(x + H * 0.4, H); g.lineTo(x, H); g.fill(); } bubble(g, B.x, B.y, S, at - DONE); }
  g.restore();
}
const climb = at => { const k = at / UP * 5, i = min(4, floor(k)); return (i + ease((k - i) / 0.75)) / 5; };
function body(g, T, job, t, busy, at) {
  gnome34(g, 0, 0, 1, 0, T, { cyber: true, arms: 'none', shadow: false }); g.lineCap = 'round'; g.lineJoin = 'round';
  // up close he needs more than the little ones get: strands in the beard, a shine on the hat and visor, boot soles, and his climbing harness
  for (const [x, c, l] of [[-6, -8, 25], [-3.4, -4.6, 21], [0, 0, 19.5], [3.4, 4.6, 21], [6, 8, 25]]) { g.strokeStyle = 'rgba(150,164,196,.65)'; g.lineWidth = 0.6; g.beginPath(); g.moveTo(x, -31); g.quadraticCurveTo(c, -27, x * 0.66, -l); g.stroke(); }
  g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(-6, -49); g.quadraticCurveTo(-3, -62, 0.8, -74); g.stroke(); seg(g, 'rgba(60,72,104,.5)', 0.7, 5.6, -49, 4.4, -58); for (let i = 0; i < 3; i++) ell(g, '#5a6684', -5 + i * 5, -46.6 + abs(i - 1) * -0.5, 0.8);
  const seen = busy && t < 1.35 ? (job === 0 ? -1 : job === 1 ? 1 : 0) : busy ? sin(t * 9) * 0.7 : 0; box(g, '#0c1220', -7.2, -41.2, 14.4, 3.2, 1.6); for (const s of [-1, 1]) { const x = s * 3 + seen * 1.8; if (at > DONE && B.mode === 'work') { g.strokeStyle = '#7aff5a'; g.lineWidth = 0.9; g.beginPath(); g.arc(x, -39, 1.4, PI, TAU); g.stroke(); } else box(g, '#7aff5a', x - 1.1, -40.8, 2.2, sin(T * 1.3) > 0.985 ? 0.5 : 2.4, 0.6); } seg(g, 'rgba(255,255,255,.5)', 0.5, -6.2, -40.7, -3.4, -40.7); // eyes in the visor that look where he's working
  for (const s of [-1, 1]) { seg(g, '#1c1440', 2.6, s * 8.4, -29, s * 5.4, -15); seg(g, '#ff8a2a', 1.7, s * 8.4, -29, s * 5.4, -15); } g.strokeStyle = '#1c1440'; g.lineWidth = 2.4; g.beginPath(); g.ellipse(14, -18, 2.1, 3.1, 0, 0, TAU); g.stroke(); g.strokeStyle = '#dfe6f2'; g.lineWidth = 1.4; g.stroke(); seg(g, '#ff8a2a', 1.8, 9.6, -15.6, 12.6, -16.6);
  if (B.mode !== 'work') { // hand over hand on the rope: the far hand high, the near one under his beard
    const k = B.mode === 'down' ? 0 : B.fast ? at * 6 : at / UP * 5, i = floor(k) % 2, e = ease((k % 1) / 0.75), slide = B.mode === 'down' ? sin(at * 7.8) * 1.4 : 0, a = B.mode === 'down' ? -29 + slide : i ? mix(-24, -33, e) : mix(-33, -24, e), b = B.mode === 'down' ? -45 - slide : i ? mix(-51, -41, e) : mix(-41, -51, e);
    hung(g, T); arm(g, -1, 14, a, 'grip', PI / 2 - 1.5, -0.2); arm(g, 1, 15.4, b, 'grip', 0.06); return; }
  // he wipes with the hand that's nearest the spot and sprays with the other; between spots he tosses the two across
  const near = n => (n === 1 ? 1 : -1), j = max(0, min(2, busy ? job : at > DONE ? 2 : 0)), m = near(j), m0 = near(max(0, j - 1)), sw = busy && j && m !== m0 ? min(1, t / 0.42) : 1, restC = q => [q * 18, -13], restB = q => [-q * 17, -15];
  if (at > DONE) { const k = ease((at - DONE) / 0.3), y = mix(-13, -37, k) + sin(T * 9) * 0.7 * k; rag(g, -5, -8, T, 0, 0.62); bottle(g, 17, -15, 1, 0, T, 0); arm(g, 1, 17, -13.5, 'trigger'); arm(g, -1, mix(-18, -25, k), y, 'thumb', -0.06); return; }
  if (sw < 1) { const e = ease(sw), hop = sin(sw * PI), p = restB(m0), q = restB(m), c = restC(m0), d = restC(m); arm(g, -1, -17.5, -20 - hop * 5, 'flat', -0.5); arm(g, 1, 17.5, -20 - hop * 5, 'flat', 0.5); g.save(); g.translate(mix(c[0], d[0], e), mix(c[1], d[1], e) - hop * 13); g.rotate(sw * TAU * 0.5 * m); rag(g, 0, 0, T, 0.4, 0.9); g.restore(); g.save(); g.translate(mix(p[0], q[0], e), mix(p[1], q[1], e) - hop * 27); g.rotate(sw * TAU * -m); g.translate(0, -8); bottle(g, 0, 0, m, 0, T, 0); g.restore(); return; }
  const sq = busy ? max(0, ...[0.45, 0.72, 0.99].map(p => 1 - abs(t - p - 0.04) / 0.11)) : 0, k = busy ? ease((t - (j && m !== m0 ? 0.36 : 0)) / 0.12) * (1 - ease((t - 1.2) / 0.25)) : 0, aim = j === 2 ? [13, -37] : [-m * 5, -33], rb = restB(m), hx = mix(rb[0], aim[0], k), hy = mix(rb[1], aim[1], k) + sq * 0.9, dir = k > 0.4 ? m : -m, lean = k > 0.4 && j === 2 ? 0.2 : 0;
  const u = busy ? (t - 1.35) / 1.32 : 0, c = cloth(j, u), w = busy ? ease((t - 1.12) / 0.24) * (1 - ease((t - 2.72) / 0.26)) : 0, rc = restC(m), cx = mix(rc[0], c[0] - SPOT[j][2], w), cy = mix(rc[1], c[1], w), wrist = mix(m * 0.25, Math.atan2(cx - m * 10, -(cy + 20)) * 0.55, w);
  const wipeArm = () => { rag(g, cx, cy, T, w); arm(g, m, cx, cy + 0.6, w > 0.3 ? 'flat' : 'grip', w > 0.3 ? wrist : 0); }, sprayArm = () => { bottle(g, hx, hy, dir, sq, T, lean); arm(g, -m, hx, hy + 1.5, 'trigger', 0); };
  if (t > 1.2) { sprayArm(); wipeArm(); } else { wipeArm(); sprayArm(); }
}
// on the rope: his bottle and cloth hang from the belt
function hung(g, t) { g.save(); g.translate(-13.4, -14); g.rotate(sin(t * 5) * 0.16); g.scale(0.72, 0.72); bottle(g, 0, 3, -1, 0, t, 0); g.restore(); g.save(); g.translate(0, 0); rag(g, -4.6, -9, t, 0, 0.6); g.restore(); }
// the cloth: flat against the glass while he wipes (w = 1), hanging from his hand when he isn't
function rag(g, x, y, t, w, k = 1) { g.save(); g.translate(x, y); g.scale(k, k); const s = sin(t * 7) * 1.2, q = g.createLinearGradient(-9, -8, 9, 10); q.addColorStop(0, '#ff8af4'); q.addColorStop(0.5, '#d83ad0'); q.addColorStop(1, '#7a1a9a'); g.fillStyle = q; g.strokeStyle = '#3a0a4a'; g.lineWidth = 0.8; const a = mix(5, 9.6, w), top = mix(-2, -8, w), low = mix(15, 8.4, w); g.beginPath(); g.moveTo(-a, top); g.quadraticCurveTo(0, top - 1.6 + s * 0.3, a, top + 0.6); g.quadraticCurveTo(a + 1 + s * 0.4, 2, a - 0.4 + s * (1 - w), low); g.quadraticCurveTo(s, low - 2.2, -a + 0.6 + s * (1 - w), low + 0.6); g.quadraticCurveTo(-a - 1.2, 2, -a, top); g.fill(); g.stroke(); g.strokeStyle = 'rgba(255,220,255,.7)'; g.lineWidth = 0.5; g.strokeRect(-a + 1.8, top + 1.8, a * 2 - 3.6, low - top - 4.4); seg(g, 'rgba(120,255,240,.9)', 0.5, -a + 3, top + 5, -a + 6, top + 5, -a + 7.4, top + 7.4); g.restore(); }
// what comes out of the bottle
function mist(g, T, job, t) {
  const S = B.S, [x, y, off] = SPOT[job], dir = job === 1 ? 1 : -1, nx = job === 2 ? 5 : off + dir * 14.4, ny = job === 2 ? -43 : -37.8; g.save(); g.translate(B.x, B.y); g.scale(S, S);
  for (const p of [0.45, 0.72, 0.99]) { const k = (t - p) / 0.26; if (k < 0 || k > 1) continue; const q = g.createRadialGradient(nx, ny, 0, nx, ny, 32); q.addColorStop(0, `rgba(170,250,255,${0.75 * (1 - k)})`); q.addColorStop(1, 'rgba(120,240,255,0)'); g.fillStyle = q; const a = Math.atan2(y - ny, x - nx + (job === 2 ? 0.01 : 0)); g.beginPath(); g.moveTo(nx, ny); g.arc(nx, ny, 32, a - 0.5, a + 0.5); g.fill(); for (let i = 0; i < 16; i++) { const b = a + (hash(i * 3 + p * 7) - 0.5) * 1.3, d = (6 + hash(i * 5) * 32) * ease(k * 1.6), r = 0.5 + hash(i) * 0.8; ell(g, `rgba(${i % 3 ? '220,255,255' : '61,240,255'},${1 - k})`, nx + cos(b) * d, ny + sin(b) * d, r); } } g.restore();
}
function bubble(g, x, y, S, at) { // what he says when it's done
  const k = min(1, at * 5) * min(1, (STAY - DONE - at) * 6); if (k <= 0) return; const left = x > g.canvas.width / 2 / (g.getTransform().a || 1), bx = x + (left ? -1 : 1) * 50 * S, by = y - 66 * S; g.save(); g.translate(bx, by); g.scale(S * k, S * k); g.rotate(left ? 0.03 : -0.03); g.lineJoin = 'round'; g.fillStyle = '#120c30'; g.strokeStyle = '#7aff5a'; g.lineWidth = 1.3; const d = left ? 1 : -1; g.beginPath(); g.roundRect(-27, -11, 54, 22, 6); g.fill(); g.stroke(); g.beginPath(); g.moveTo(d * 20, 10.2); g.lineTo(d * 31, 17); g.lineTo(d * 26, 6.4); g.fill(); seg(g, '#7aff5a', 1.3, d * 20, 11, d * 31, 17, d * 27, 7);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffffff'; g.font = '8px "Lilita One", sans-serif'; g.fillText('SPOTLESS!', 0, -3.6); g.fillStyle = '#7aff5a'; g.font = '6.4px "Lilita One", sans-serif'; g.fillText('100% BUG FREE', 0, 5); g.restore();
}
export const gnomeTest = B; // (for the test scripts)
