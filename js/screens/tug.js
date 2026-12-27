// 🎣 Tug-of-war: about 30 seconds against a monster fish, with one thumb. Hold to reel, let go when it fights, tap when it jumps.
// tug({...}) opens it over everything and answers true (landed) or false (it got away).
import { sfx } from '../audio/sound.js';
import { saver } from '../power.js';
import { SIZES, cabin } from '../fleet.js';
import { drawPiece, drawCatch } from '../fleet-art.js';

// The fight itself, without any drawing (tests play it too). m: { pull, quick, long }, rods: a stronger line
export function newFight(m, rods = 0, hurt = 0, rnd = Math.random) { return { m, rods: Math.min(5, rods), long: m.long * (1 - 0.12 * Math.min(3, hurt)), rnd, dist: 1, ten: 0, ph: 'calm', left: 2.6, over: 0, end: '', t: 0, n: 0, held: false, fresh: false }; }
export function stepFight(F, hold, dt) { // -> what just happened: 'warn', 'run', 'leap', 'stun', 'miss', 'won', 'snap', 'away' or ''
  if (F.end) return ''; F.t += dt; F.left -= dt; const press = hold && !F.held; F.held = hold; let ev = ''; const { pull, quick } = F.m, tough = 1 + 0.13 * F.rods, q = 1 / quick;
  if (F.ph === 'leap' && press) { F.ph = 'stun'; F.left = 2.3; F.ten *= 0.35; ev = 'stun'; }
  if (F.left <= 0) {
    if (F.ph === 'calm') { F.n++; if (F.n % 3 === 0 || F.rnd() < 0.2) { F.ph = 'leap'; F.left = 0.75 + 0.45 * q; ev = 'leap'; } else { F.ph = 'warn'; F.left = 0.38 + 0.24 * q; ev = 'warn'; } }
    else if (F.ph === 'warn') { F.ph = 'run'; F.left = (1.1 + F.rnd() * 1.1) * Math.min(1.25, 0.6 + 0.45 * pull); ev = 'run'; }
    else { if (F.ph === 'leap') ev = 'miss'; F.ph = 'calm'; F.left = (1.7 + F.rnd() * 1.9) * (0.5 + 0.5 * q); }
  }
  if (F.ph === 'run') { if (hold) { F.ten += dt * 1.1 * pull / tough; F.dist -= dt * 0.012; } else { F.ten -= dt * 0.55; F.dist += dt * 0.034 * pull; } }
  else if (F.ph === 'stun') { if (hold) F.dist -= dt * 0.088 / F.long; F.ten -= dt * 0.5; }
  else if (hold) { F.ten += dt * 0.17 * pull / tough; F.dist -= dt * 0.056 / F.long; } else { F.ten -= dt * 0.8; F.dist += dt * 0.007; }
  F.ten = Math.max(0, F.ten); F.over = F.ten >= 1 ? F.over + dt : 0; F.ten = Math.min(1, F.ten);
  if (F.dist <= 0) return (F.end = 'won'); if (F.over > 0.28) return (F.end = 'snap'); if (F.dist > 1.3) return (F.end = 'away'); return ev;
}

const TAU = Math.PI * 2, WORLD = [['#8fdcf5', '#e8fbff', '#2aa7bd', '#0d5f7e'], ['#4b6072', '#8aa0ae', '#2f5a72', '#10293a'], ['#0d1a3a', '#2a3d6e', '#123a5e', '#040d1e']];
let live = null;
export function tug({ mon, cm, rods = 0, hurt = 0, boat, spot = 0 }) {
  return new Promise(done => {
    live?.(); const el = document.createElement('div'); el.className = 'tug'; el.innerHTML = `<canvas aria-label="Hold to reel"></canvas><div class="tugtop"><b>${mon.name}</b><span class="tugbar"><i></i></span></div><button class="mx" id="tugX" aria-label="Stop fighting">&#10005;</button><div class="tugsay" id="tugsay"></div><div class="tugten"><i></i><b>LINE</b></div><div class="tugq" hidden><p>Cut the line? ${mon.name} will get away.</p><button class="tb go" data-q="stay">Keep fighting</button><button class="tb" data-q="cut">Cut the line</button></div>`; document.body.append(el);
    const cv = el.querySelector('canvas'), g = cv.getContext('2d'), say = el.querySelector('#tugsay'), bar = el.querySelector('.tugbar i'), ten = el.querySelector('.tugten'), tenI = ten.querySelector('i'), ask = el.querySelector('.tugq'); let W, H, d, hold = false, on = true, started = false, pause = false, last = performance.now(), t = 0, shake = 0, fin = 0, drops = [], leapT = 0, fx = 0, fy = 0, turn = 0, reelS = 0; const F = newFight(mon, rods, hurt);
    const size = () => { d = Math.min(saver() ? 1.25 : 2, devicePixelRatio || 1); W = el.clientWidth; H = el.clientHeight; cv.width = W * d; cv.height = H * d; fx = 0; }; size(); addEventListener('resize', size);
    const close = ok => { if (!on) return; on = false; live = null; removeEventListener('resize', size); removeEventListener('keydown', key, true); removeEventListener('keyup', key, true); el.remove(); done(ok); }; live = () => close(false);
    const tell = (s, c = '') => { if (say.dataset.s === s) return; say.dataset.s = s; say.innerHTML = s; say.className = 'tugsay ' + c; }, buzz = n => { try { navigator.vibrate?.(n); } catch {} };
    const press = v => { if (pause) return; hold = v; if (v && !started) { started = true; last = performance.now(); } };
    cv.addEventListener('pointerdown', e => { e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch {} press(true); }); for (const q of ['pointerup', 'pointercancel']) cv.addEventListener(q, () => press(false)); cv.addEventListener('contextmenu', e => e.preventDefault());
    const stop = v => { if (F.end) return; pause = v; hold = false; ask.hidden = !v; }; const key = e => { if (e.key === 'Escape') { e.stopImmediatePropagation(); if (e.type === 'keydown') stop(!pause); } else if (e.key === ' ') { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) press(e.type === 'keydown'); } }; addEventListener('keydown', key, true); addEventListener('keyup', key, true);
    el.querySelector('#tugX').onclick = () => stop(true); ask.onclick = e => { const q = e.target.dataset.q; if (q === 'stay') stop(false); if (q === 'cut') close(false); };
    const splash = (x, y, n = 16, k = 1) => { for (let i = 0; i < n; i++) { const a = -Math.PI * (0.15 + Math.random() * 0.7), v = (90 + Math.random() * 190) * k; drops.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, r: 2 + Math.random() * 4 }); } };
    tell('<b>Hold</b> to reel it in. <b>Let go</b> when it fights. <b>Tap</b> when it jumps!', 'how');
    const [s0, s1, w0, w1] = WORLD[spot], Z = SIZES[boat.size], cab = cabin(Z);
    function frame(now) {
      if (!on) return; requestAnimationFrame(frame); if (now - last < (saver() ? 30 : 14)) return; const dt = Math.min(0.05, (now - last) / 1000); last = now; if (document.hidden || pause) return; t += dt;
      if (started && !F.end) {
        const ev = stepFight(F, hold, dt); if (ev === 'warn') { tell('LET GO!', 'bad'); buzz(40); } if (ev === 'run') { shake = 0.4; sfx.splash?.(); buzz([60, 40, 60]); } if (ev === 'leap') { tell('TAP!', 'tap'); leapT = 0; sfx.splash?.(); } if (ev === 'stun') { tell('Got it! REEL!', 'good'); sfx.coin?.(6); buzz(30); splash(fx, H * 0.34, 24); }
        if (ev === 'miss') splash(fx, H * 0.34, 20); if (F.ph === 'calm') tell(F.ten > 0.72 ? 'Easy... let go a moment' : 'Hold to reel', F.ten > 0.72 ? 'bad' : ''); if (hold && F.ph !== 'run' && (reelS -= dt) < 0) { reelS = 0.13; sfx.hit?.('wood', 3); }
        if (F.end) { fin = 0; hold = false; if (F.end === 'won') { tell(`${mon.name}!<small>${cm} cm</small>`, 'win'); sfx.achievement?.(); buzz([40, 40, 120]); splash(W * 0.42, H * 0.34, 50, 1.6); } else { tell(F.end === 'snap' ? 'SNAP!<small>Too tight for too long</small>' : 'It got away!<small>It ran out all the line</small>', 'bad'); sfx.crumble?.('wood'); shake = 0.6; } }
      }
      if (F.end && (fin += dt) > (F.end === 'won' ? 2.6 : 2)) return close(F.end === 'won'); draw(dt);
    }
    function draw(dt) {
      const up = W < H, y0 = H * 0.34, k = (up ? W / 430 : Math.min(H / 390, W / 560)) * (2.6 + spot * 0.55); shake = Math.max(0, shake - dt); g.setTransform(d, 0, 0, d, 0, 0); if (shake) g.translate((Math.random() - 0.5) * 14 * shake, (Math.random() - 0.5) * 14 * shake);
      let G = g.createLinearGradient(0, 0, 0, y0); G.addColorStop(0, s0); G.addColorStop(1, s1); g.fillStyle = G; g.fillRect(-20, -20, W + 40, y0 + 30); if (spot === 0) { g.fillStyle = '#fff3b0'; g.beginPath(); g.arc(W * 0.8, y0 * 0.42, 24, 0, TAU); g.fill(); } if (spot === 2) { g.fillStyle = '#e8f0ff'; g.beginPath(); g.arc(W * 0.78, y0 * 0.4, 18, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.7)'; for (let i = 0; i < 30; i++) g.fillRect((i * 97) % W, (i * 53) % (y0 * 0.8), 1.6, 1.6); }
      g.fillStyle = spot === 1 ? 'rgba(40,52,64,.75)' : 'rgba(255,255,255,.7)'; if (spot < 2) for (let i = 0; i < 5; i++) { const x = ((i * 230 + t * 9) % (W + 200)) - 100, y = y0 * (0.2 + (i % 3) * 0.17); for (const [a, b, r] of [[0, 0, 20], [20, -8, 24], [44, 0, 18]]) { g.beginPath(); g.arc(x + a, y + b, r * (spot ? 1.3 : 0.8), 0, TAU); g.fill(); } }
      const wave = x => y0 + Math.sin(x * 0.022 + t * 2) * (spot === 1 ? 9 : 4) + Math.sin(x * 0.05 - t * 1.4) * 2; G = g.createLinearGradient(0, y0, 0, H); G.addColorStop(0, w0); G.addColorStop(1, w1); g.fillStyle = G; g.beginPath(); g.moveTo(-20, H + 20); for (let x = -20; x <= W + 20; x += 14) g.lineTo(x, wave(x)); g.lineTo(W + 20, H + 20); g.fill();
      g.save(); g.globalAlpha = 0.1; g.fillStyle = '#ffffff'; for (let i = 0; i < 6; i++) { const x = W * (i / 5) + Math.sin(t * 0.3 + i) * 30; g.beginPath(); g.moveTo(x, y0); g.lineTo(x + 34, y0); g.lineTo(x - 60, H); g.lineTo(x - 140, H); g.fill(); } g.restore(); g.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 22; i++) { const p = (t * 0.09 + i * 0.137) % 1; g.beginPath(); g.arc((i * 131) % W, H - p * (H - y0), 1 + (i % 4), 0, TAU); g.fill(); }
      // the boat, from the side
      const z = Math.min(H * 0.085, W * 0.055), bw = Z.w * z, bx = up ? W * 0.05 : W * 0.1, by = wave(bx + bw / 2) - z * 0.1, tilt = Math.sin(t * 1.9) * 0.03 + (hold ? F.ten * 0.09 : 0); g.save(); g.translate(bx + bw / 2, by); g.rotate(tilt); for (const [q, v] of Object.entries(boat.on)) { const [c, r] = q.split(',').map(Number); if ((boat.hp?.[q] ?? 1) > 0) drawPiece(g, v, -bw / 2 + c * z, (r - Z.h) * z, z, 1, t); }
      const cx = -bw / 2 + cab[0] * z; g.fillStyle = '#e8533f'; g.fillRect(cx + z * 0.05, (cab[1] - Z.h) * z - z * 0.35, z * 0.9, z * 1.35); g.fillStyle = '#fff2dc'; g.fillRect(cx - z * 0.05, (cab[1] - Z.h) * z - z * 0.5, z * 1.1, z * 0.2); g.fillStyle = '#8fdcf4'; g.fillRect(cx + z * 0.2, (cab[1] - Z.h) * z - z * 0.12, z * 0.6, z * 0.6); g.fillStyle = '#6a452a'; g.beginPath(); g.arc(cx + z * 0.52, (cab[1] - Z.h) * z + z * 0.26, z * 0.2, 0, TAU); g.fill(); g.fillStyle = '#ffd23a'; g.fillRect(cx + z * 0.28, (cab[1] - Z.h) * z + z * 0.02, z * 0.48, z * 0.13);
      g.fillStyle = '#7a4420'; g.beginPath(); g.moveTo(-bw / 2 - z * 0.35, 0); g.lineTo(bw / 2 + z * 0.95, -z * 0.12); g.quadraticCurveTo(bw / 2 + z * 0.5, z * 0.85, bw / 2 - z * 0.2, z * 0.9); g.lineTo(-bw / 2, z * 0.9); g.closePath(); g.fill(); g.fillStyle = '#efe0bf'; g.fillRect(-bw / 2 - z * 0.35, -z * 0.02, bw + z * 0.95, z * 0.16); const rx = bw / 2 + z * 0.5, bend = F.ten * z * 1.6 + (F.ph === 'run' ? Math.sin(t * 50) * 3 : 0), tx = rx + z * 1.9, ty = -z * 1.9 + bend; g.strokeStyle = '#5a3416'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(rx - z * 0.4, -z * 0.1); g.quadraticCurveTo(rx + z * 0.7, -z * 1.7 + bend * 0.2, tx, ty); g.stroke(); g.restore();
      const co = Math.cos(tilt), si = Math.sin(tilt), RX = bx + bw / 2 + tx * co - ty * si, RY = by + tx * si + ty * co;
      // the fish
      const D = Math.max(0, Math.min(1.25, F.dist)), nx = RX + 24 * k * 0.6 + (W * (up ? 0.72 : 0.84) - RX - 24 * k * 0.6) * Math.min(1, D) ** 0.85, ny = y0 + 34 + (H * (up ? 0.74 : 0.8) - y0 - 34) * Math.min(1, D); let X = nx + Math.sin(t * 1.3) * 12, Y = ny + Math.sin(t * 1.9) * 9, a = Math.atan2(RY - ny, RX - nx) + Math.PI; let flip = true;
      if (F.ph === 'run') { X += Math.sin(t * 17) * 13 + 22; Y += Math.cos(t * 13) * 15 + 12; a += Math.sin(t * 21) * 0.28; } if (F.ph === 'warn') { X += Math.sin(t * 60) * 3; } if (F.ph === 'leap') { leapT += dt; const p = Math.min(1, leapT / (0.75 + 0.45 / mon.quick)); Y = Math.max(46 + 12 * k, y0 + 30 - Math.sin(p * Math.PI) * (y0 * 0.62 + 40)); a = (p - 0.5) * -1.6; } if (F.ph === 'stun') { a = Math.sin(t * 3) * 0.12 + 0.2; }
      if (F.end === 'won') { const p = Math.min(1, fin / 0.9); X = RX + (bx + bw / 2 - RX) * p; Y = y0 - Math.sin(p * Math.PI) * y0 * 0.45 - (p >= 1 ? z * Z.h : z * Z.h * p); a = p < 1 ? -p * 6 : Math.sin(t * 9) * 0.1; } else if (F.end) { X = fx + dt * W * 0.7; Y = fy + dt * H * 0.12; flip = false; a = 0.1; }
      if (!fx) { fx = X; fy = Y; } const e = F.end || F.ph === 'leap' ? 1 : Math.min(1, dt * 9); fx += (X - fx) * e; fy += (Y - fy) * e;
      if (!F.end || F.end === 'won' && fin < 0.9) { const hot = Math.max(0, F.ten - 0.45) / 0.55; g.strokeStyle = `rgb(255,${Math.round(255 - hot * 190)},${Math.round(255 - hot * 210)})`; g.lineWidth = 2 + hot * 1.4; g.beginPath(); g.moveTo(RX, RY); const mx = (RX + fx) / 2, my = (RY + fy) / 2 + (1 - F.ten) * 34 + (F.ten > 0.7 ? Math.sin(t * 70) * 3 : 0), hx = fx - Math.cos(a) * 17 * k, hy = fy - Math.sin(a) * 17 * k; g.quadraticCurveTo(mx, my, hx, hy); g.stroke(); }
      if (F.ph === 'run' || F.ph === 'warn') { const R = 34 * k, q = g.createRadialGradient(fx, fy, R * 0.2, fx, fy, R); q.addColorStop(0, `rgba(255,70,40,${0.42 + Math.sin(t * 14) * 0.12})`); q.addColorStop(1, 'rgba(255,70,40,0)'); g.fillStyle = q; g.fillRect(fx - R, fy - R, R * 2, R * 2); }
      if (F.ph === 'leap') { const R = 30 * k + Math.sin(t * 12) * 6; g.strokeStyle = '#ffe14a'; g.lineWidth = 6; g.beginPath(); g.arc(fx, fy, R, 0, TAU); g.stroke(); } g.save(); g.translate(fx, fy); g.rotate(a); drawCatch(g, mon.look, 0, 0, k, F.ph === 'run' ? t * 3 : t, flip); g.restore(); if (F.ph === 'stun') { g.font = `${16 * k * 0.6}px sans-serif`; g.textAlign = 'center'; for (let i = 0; i < 3; i++) { const A = t * 4 + i * 2.1; g.fillText('⭐', fx - 10 * k + Math.cos(A) * 13 * k, fy - 11 * k + Math.sin(A) * 4 * k); } }
      g.fillStyle = 'rgba(230,250,255,.9)'; for (const q of drops) { q.t += dt; q.vy += 520 * dt; q.x += q.vx * dt; q.y += q.vy * dt; g.beginPath(); g.arc(q.x, q.y, q.r, 0, TAU); g.fill(); } drops = drops.filter(q => q.t < 1.4 && q.y < y0 + 60);
      bar.style.width = Math.max(0, Math.min(100, (1 - F.dist) * 100)) + '%'; tenI.style.height = F.ten * 100 + '%'; ten.classList.toggle('hot', F.ten > 0.72);
    }
    requestAnimationFrame(frame); el.fight = F; // (tests watch it)
  });
}
