// 🎪 The 3D mini games. This file is what they all share: one-thumb steering, your boat and its damage, words, stars, and the order of a run.
// The 3D sets are built in set.js, the games are in g-*.js. A game: { id, name, how, time, hint, set(G) -> builds the 3D set and the state S, step(G, dt, S), end(G, S) -> stars 0-3, hud(G, c, S) }
// Everything is in 3D units: x is right, y is up, z comes toward you.
import { S as CELL } from '../config.js';
import { save } from '../save.js';
import { attached } from '../boat.js';
import { Vessel } from '../game/vessel.js';
import { A, sfx, setListener, ready, sfxOn, out, osc } from '../audio/sound.js';

export const TAU = Math.PI * 2, rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0], clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k, ease = k => 1 - (1 - k) ** 3, back = k => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2;
export const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; }, turnTo = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;

/* ---------- drawing on the flat picture on top ---------- */
export function txt(c, s, x, y, z, fill = '#fff', o = {}) { c.save(); c.translate(x, y); if (o.rot) c.rotate(o.rot); if (o.k) c.scale(o.k, o.k); c.font = `${z}px "Lilita One", sans-serif`; c.textAlign = o.al || 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; if (o.max) { const w = c.measureText(s).width; if (w > o.max) c.scale(o.max / w, o.max / w); } if (o.lw !== 0) { c.lineWidth = o.lw || z * .22; c.strokeStyle = o.st || 'rgba(6,20,34,.9)'; c.strokeText(s, 0, z * .04); } c.fillStyle = fill; c.fillText(s, 0, 0); c.restore(); }
export const disc = (c, x, y, r, f) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, Math.max(0, r), 0, 7); c.fill(); };
export const box = (c, x, y, w, h, r, f, st, lw = 3) => { c.beginPath(); c.roundRect(x, y, w, h, r); if (f) { c.fillStyle = f; c.fill(); } if (st) { c.strokeStyle = st; c.lineWidth = lw; c.stroke(); } };
// a row of marks at the top: how the game is going. L: 1 good, 0 bad, undefined still to come
export function marks(c, G, n, L, now) { const w = n * 27; for (let i = 0; i < n; i++) { const x = G.W / 2 - w / 2 + 13 + i * 27, r = L[i]; c.save(); c.translate(x, 78); c.rotate(Math.PI / 4); box(c, -8, -8, 16, 16, 3, r === undefined ? 'rgba(8,20,34,.55)' : r ? '#ffd23a' : '#e2503a', i === now ? '#fff' : 'rgba(255,255,255,.35)', i === now ? 3 : 1.5); c.restore(); } }
export const count = (c, G, s, x = G.W / 2, col = '#ffe27a', z = 34) => txt(c, s, x, 82, z, col);

export function makeStage(cv, onDone) {
  const c = cv.getContext('2d'), G = { W: 1170, H: 540, t: 0, S: null, game: null, stick: { x: 0, y: 0, on: false }, px: 0, py: 0, held: false, fx: [], pops: [], state: 'idle', shakeN: 0, stopT: 0, wipe: 0 };
  let Q = 1, raf = 0, last = 0, origin = null, pid = null, keys = {}, set = null, dt3 = 0;
  function size() { const w = innerWidth, h = innerHeight, d = Math.min(devicePixelRatio || 1, save.saver ? 1.2 : 1.8); G.W = Math.max(720, 540 * w / h); cv.width = Math.round(w * d); cv.height = Math.round(h * d); Q = cv.width / G.W; G.H = cv.height / Q; }
  const at = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * cv.width / Q, (e.clientY - r.top) / r.height * cv.height / Q]; };
  cv.addEventListener('pointerdown', e => { e.preventDefault(); if (pid !== null) { G.tap2 = at(e); return; } pid = e.pointerId; try { cv.setPointerCapture(pid); } catch { /* ignore */ } [G.px, G.py] = at(e); origin = [G.px, G.py]; G.held = true; G.tap = true; if (G.state === 'intro' && G.st > .5 && !G.wait) G.st = 9; });
  cv.addEventListener('pointermove', e => { if (e.pointerId !== pid) return; [G.px, G.py] = at(e); }); const up = e => { if (e.pointerId !== pid) return; pid = null; origin = null; G.held = false; }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  const kd = e => { if (G.state === 'idle') return; const k = { ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', Space: 's' }[e.code]; if (!k) return; e.preventDefault(); e.stopPropagation(); const on = e.type === 'keydown'; if (k === 's' && on && !keys.s) { G.tap = true; if (G.state === 'intro' && !G.wait) G.st = 9; } keys[k] = on; };
  addEventListener('keydown', kd, true); addEventListener('keyup', kd, true); addEventListener('resize', () => { if (G.state !== 'idle') size(); });
  G.key = k => !!keys[k];

  /* sounds */
  G.play = (n, ...a) => { try { setListener(0, 0); sfx[n]?.(0, 0, ...a); } catch { /* ignore */ } }; G.note = (f, d = .18, v = .3, type = 'triangle') => { if (!ready() || !sfxOn()) return; const o = out(v); osc(type, f, A.ctx.currentTime, d, o, { vol: 1 }); };
  G.good = (n = 0) => { G.note(520 * 2 ** (Math.min(n, 14) / 12), .16, .34); G.note(780 * 2 ** (Math.min(n, 14) / 12), .2, .2); }; G.bad = () => { G.note(170, .28, .4, 'sawtooth'); G.note(120, .34, .4, 'square'); };

  /* words, shakes, confetti */
  G.say = (s, p, z = 40, col = '#ffe27a', l = 1) => { let x = G.W / 2, y = 250; if (p && G.D) { const q = G.D.spot(p[0], p[1] ?? 2, p[2]); x = clamp(q.x * G.W, 90 + z, G.W - 90 - z); y = clamp(q.y * G.H, 130, G.H - 60); } G.pops.push({ s, x, y, z, col, l, m: l }); if (G.pops.length > 10) G.pops.shift(); };
  G.shake = n => { G.shakeN = Math.max(G.shakeN, n); }; G.stop = s => { G.stopT = Math.max(G.stopT, s); };
  G.confetti = (x, y, n = 40) => { for (let i = 0; i < n; i++) { const a = rnd(0, TAU), v = rnd(150, 620); G.fx.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, c: pick(['#ff5a6a', '#ffd23a', '#5fd38a', '#4ab8ff', '#c88aff']), s: rnd(6, 12), l: rnd(.8, 1.5), a: rnd(0, 6), w: rnd(-9, 9) }); } };

  /* ---------- your boat: its place, its health and what a blow does to it ---------- */
  function makeBoat() {
    const ok = attached(save.design), D = save.design.filter(b => ok.has(b)), des = D.length ? D : save.design, v = new Vessel(des.map(b => ({ c: b.c, r: b.r, t: b.t }))), all = v.blocks.map(b => ({ c: b.c, r: b.r, t: b.t }));
    const B = { v, all, n0: all.length, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, a: 0, r: 1.2, k: 1, inv: 0, flash: 0, spin: 0 }, big = () => Math.max(CELL, ...v.blocks.map(b => Math.hypot(b.lx, b.ly) + CELL * .6)); B.size = big() / 24;
    B.fit = r => { B.r = r; B.k = r / B.size; return B; };
    // Damage is in health points, so better blocks take more of it. A bigger or stronger boat lasts longer, but not forever. The blocks nearest the blow crack first, the core last of all
    const hp0 = v.blocks.reduce((a, b) => a + (b.t === 'core' ? 0 : b.max), 0) || 1; B.unit = hp0 / (3.33 * hp0 ** .265); // (12 hits for the starter boat, 25 for a middling iron one, 40 for a big titanium one)
    B.health = () => clamp(v.blocks.reduce((a, b) => a + (b.t === 'core' ? 0 : b.hp), 0) / hp0, 0, 1);
    // where a block is on the set
    B.at = b => { const x = b.ly / 24 * B.k, z = -b.lx / 24 * B.k, s = Math.sin(B.a), q = Math.cos(B.a); return [B.x + x * q + z * s, B.y + .4, B.z - x * s + z * q]; };
    // sev: how hard (1 is a good knock). x, z: where the blow comes from
    B.hurt = (sev, x = B.x, z = B.z - 9, force) => {
      if (B.inv > 0 && !force) return false; B.inv = .9; B.flash = .35; G.hurtN++; G.shake(8 + 6 * sev); G.stop(.05); G.play('hit', 60); let D = B.unit * sev * (G.solo ? 1 : 1 + G.i * .09);
      const L = v.blocks.filter(b => b.t !== 'core').map(b => { const [p, , q] = B.at(b); return [b, Math.hypot(p - x, q - z) - Math.hypot(b.lx, b.ly) / 24 * B.k * .7]; }).sort((a, b) => a[1] - b[1]), gone = new Set();
      for (const [b] of L) { if (D <= 0) break; const d = Math.min(b.hp, D); b.hp -= d; D -= d; if (b.hp > .5) break; gone.add(b); G.D?.fly(b.t, B.at(b), B.k, x, z); }
      G.lost += gone.size; v.blocks = v.blocks.filter(b => !gone.has(b)); if (gone.size) { try { sfx.crumble([...gone][0].t, 0, 0); } catch { /* ignore */ } } if (v.blocks.length < 2) B.sunk = true; return true;
    };
    // repairs: cracked blocks first, then missing ones come back, the closest to the core first. f: how much of the whole boat
    B.mend = f => {
      let H = hp0 * f, n = 0; for (const b of [...v.blocks].sort((a, b) => a.hp / a.max - b.hp / b.max)) { if (H <= 0) break; const d = Math.min(b.max - b.hp, H); b.hp += d; H -= d; if (d > 1) n++; }
      const have = new Set(v.blocks.map(b => b.c + ',' + b.r)), near = b => Math.min(...v.blocks.map(q => Math.abs(q.c - b.c) + Math.abs(q.r - b.r))), miss = B.all.filter(b => !have.has(b.c + ',' + b.r)), add = [];
      while (H > 0 && miss.length) { miss.sort((a, b) => near(a) - near(b)); add.push(miss.shift()); H -= 60; n++; }
      if (add.length) { const old = new Map(v.blocks.map(b => [b.c + ',' + b.r, b.hp])), nv = new Vessel([...v.blocks.map(b => ({ c: b.c, r: b.r, t: b.t })), ...add]); for (const b of nv.blocks) { const h = old.get(b.c + ',' + b.r); if (h !== undefined) b.hp = h; } v.blocks = nv.blocks; v.com = nv.com; }
      if (n) B.sunk = false; return n;
    };
    // sailing about on a pond, inside a box
    B.sail = (dt, { acc = 46, drag = 3.1, max = 13, k = 1, lim } = {}) => { B.vx += G.stick.x * acc * k * dt; B.vz += G.stick.y * acc * k * dt; const d = Math.exp(-drag * dt); B.vx *= d; B.vz *= d; const s = Math.hypot(B.vx, B.vz); if (s > max) { B.vx *= max / s; B.vz *= max / s; } B.x += B.vx * dt; B.z += B.vz * dt; if (lim) { const [x, z0, z1] = lim; if (Math.abs(B.x) > x) { B.x = Math.sign(B.x) * x; B.vx *= -.3; } if (B.z < z0) { B.z = z0; B.vz *= -.3; } if (B.z > z1) { B.z = z1; B.vz *= -.3; } } if (s > 1) B.a = turnTo(B.a, Math.atan2(-B.vx, -B.vz), Math.min(1, dt * 7)); };
    return B;
  }
  G.newBoat = () => { G.B = makeBoat(); };

  /* ---------- the order of things ---------- */
  async function begin() {
    const g = G.game = G.list[G.i]; Object.assign(G, { state: 'intro', st: 0, t: 0, tap: false, tap2: null, hurtN: 0, lost: 0, note2: '', left: g.time || 40, wipe: 1, wait: 1, bad3: 0, shakeN: 0, stopT: 0 }); G.fx.length = G.pops.length = 0; const B = G.B; Object.assign(B, { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, a: 0, inv: 0, flash: 0, spin: 0 }); shut(); const me = (G.job = {});
    try { set = await import('./set.js'); await set.load(cv); if (G.job !== me || G.state === 'idle') return; G.S = g.set(G, g); G.D.open(); G.wait = 0; G.st = Math.min(G.st, .2); } catch (e) { console.warn('3D mini game:', e); if (G.job === me) G.bad3 = 1; }
  }
  const shut = () => { G.D?.shut(); G.D = null; };
  G.start = (list, solo) => { size(); G.list = list; G.solo = solo; G.i = 0; G.stars = []; G.newBoat(); begin(); if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); } };
  G.finish = word => {
    if (G.state !== 'play') return; G.state = 'done'; G.st = 0; const n = G.B.sunk ? 0 : clamp(Math.round(G.game.end(G, G.S)), 0, 3); G.stars.push(n); if (n === 0 && !G.B.sunk) { G.B.hurt(2.2, G.B.x, G.B.z - 9, 1); G.note2 = 'You lost this one. Your boat took a beating!'; } else if (n === 3 && !G.solo && G.B.health() < .99) { if (G.B.mend(.14)) G.note2 = 'Perfect! Your crew patched up the boat'; } else if (G.lost) G.note2 = `${G.lost} block${G.lost > 1 ? 's' : ''} lost`;
    G.word = G.B.sunk ? 'SUNK!' : word || ['SO CLOSE!', 'NICE!', 'GREAT!', 'PERFECT!'][n]; if (n === 3) G.play('achievement'); else if (n) G.play('stage'); else G.bad(); for (let i = 0; i < n; i++) setTimeout(() => G.confetti(G.W * (.3 + .2 * i), 200, 30), i * 180);
  };
  G.next = () => { if (G.B.sunk) return onDone(G, true); if (G.i + 1 >= G.list.length) return onDone(G, false); G.i++; begin(); }; G.revive = () => { G.B.mend(.6); if (G.i + 1 >= G.list.length) return onDone(G, false); G.i++; begin(); };
  G.quit = () => { G.state = 'idle'; G.job = null; shut(); cancelAnimationFrame(raf); raf = 0; }; G.idle = () => { G.state = 'rest'; };
  function stick() {
    let x = (keys.r ? 1 : 0) - (keys.l ? 1 : 0), y = (keys.d ? 1 : 0) - (keys.u ? 1 : 0); if (origin) { const dx = G.px - origin[0], dy = G.py - origin[1], d = Math.hypot(dx, dy); if (d > 6) { const q = Math.min(1, d / 62); x = dx / d * q; y = dy / d * q; } if (d > 92) { origin[0] += dx / d * (d - 92); origin[1] += dy / d * (d - 92); } } const m = Math.hypot(x, y); if (m > 1) { x /= m; y /= m; } G.stick.x = x; G.stick.y = y;
    if (G.bot) { const b = G.bot(G) || {}; G.stick.x = clamp(b.x || 0, -1, 1); G.stick.y = clamp(b.y || 0, -1, 1); if (b.tap) { G.tap = true; G.px = b.px ?? G.W / 2; } } G.stick.on = Math.hypot(G.stick.x, G.stick.y) > .05;
  }
  function step(dt) {
    G.wipe = Math.max(0, G.wipe - (G.wait ? 0 : dt * 2.4)); G.st += dt; G.shakeN *= Math.exp(-dt * 9); dt3 += dt;
    if (G.state === 'intro') { if (G.bad3) { G.state = 'rest'; return onDone(G, false, true); } if (G.wait) { G.st = Math.min(G.st, 1.2); return; } G.t += dt; G.game.wait?.(G, dt, G.S); if (G.st > 2.6) { G.state = 'play'; G.st = 0; G.t = 0; G.tap = false; G.note(660, .3, .4); G.say('GO!', null, 90, '#8dffa8', .7); } return; }
    if (G.stopT > 0) { G.stopT -= dt; return; } G.t += dt; const B = G.B; B.inv = Math.max(0, B.inv - dt); B.flash = Math.max(0, B.flash - dt); stick();
    if (G.state === 'play') { G.game.step(G, dt, G.S); if (G.state === 'play') { G.left -= dt; if (B.sunk) G.finish(); else if (G.left <= 0) { G.game.late?.(G, G.S); G.finish(); } } } else if (G.state === 'done') { G.game.idle?.(G, dt, G.S); if (G.st > 2.3) { G.state = 'out'; G.st = 0; } } else if (G.state === 'out' && G.st > .4) return G.next(); G.tap = false; G.tap2 = null;
    for (const f of G.fx) { f.l -= dt; f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 620 * dt; f.vx *= 1 - dt * 1.6; f.a += f.w * dt; } G.fx = G.fx.filter(f => f.l > 0); for (const p of G.pops) p.l -= dt; G.pops = G.pops.filter(p => p.l > 0);
  }
  function loop(now) { raf = requestAnimationFrame(loop); const raw = Math.min(.05, (now - last) / 1000 || 0); last = now; if (G.paused || G.state === 'rest' || G.state === 'idle') return; step(raw); draw(); }
  G.tick = step; G.paint = () => draw(); // (tests)
  function draw() {
    if (!G.game || G.state === 'idle' || G.state === 'rest') return; const g = G.game, S = G.S; c.setTransform(Q, 0, 0, Q, 0, 0); c.globalAlpha = 1; c.clearRect(0, 0, G.W, G.H); if (G.wait || !G.D) { c.fillStyle = '#0b2238'; c.fillRect(0, 0, G.W, G.H); } else { const d = Math.min(.05, dt3); G.D.frame(d); } dt3 = 0;
    if (!G.wait) { g.over?.(G, c, S); if (G.state === 'play') g.hud?.(G, c, S); }
    for (const f of G.fx) { c.save(); c.translate(f.x, f.y); c.rotate(f.a); c.scale(1, Math.cos(f.a * 2)); c.globalAlpha = Math.min(1, f.l * 2); c.fillStyle = f.c; c.fillRect(-f.s / 2, -f.s / 3, f.s, f.s * .66); c.restore(); }
    for (const p of G.pops) { const u = 1 - p.l / p.m; txt(c, p.s, p.x, p.y - u * 46, p.z, p.col, { k: back(Math.min(1, u * 5)) * (p.l < .2 ? p.l / .2 : 1), max: G.W * .8 }); }
    hud(); if (G.state === 'intro') intro(); if (G.state === 'done' || G.state === 'out') outro(); if (G.wipe > 0 || G.state === 'out') { const k = G.state === 'out' ? clamp(1 - G.st / .4, 0, 1) : 1 - G.wipe, R = Math.hypot(G.W, G.H) * .55 * k; c.fillStyle = '#0b2238'; c.beginPath(); c.rect(0, 0, G.W, G.H); c.arc(G.W / 2, G.H / 2, Math.max(0, R), 0, TAU, true); c.fill('evenodd'); if (G.wait && G.state === 'intro') { intro(); if (G.st >= 1.2) txt(c, 'Getting it ready...', G.W / 2, G.H - 60, 24, '#bfe4ff', { lw: 0 }); } }
  }
  function hud() {
    const B = G.B, W = G.W, h = B.health(), u = clamp(G.left / (G.game.time || 40), 0, 1); c.fillStyle = 'rgba(6,20,34,.62)'; c.fillRect(0, 0, W, 46); c.fillStyle = 'rgba(0,0,0,.5)'; c.fillRect(0, 46, W, 7); c.fillStyle = u < .25 ? '#ff6a4a' : '#ffd23a'; c.fillRect(0, 46, W * u, 7);
    txt(c, G.game.name, W / 2, 24, 25, '#fff', { lw: 0, max: W * .4 }); txt(c, 'BOAT', 18, 24, 15, '#bfe4ff', { al: 'left', lw: 0 }); box(c, 62, 14, 130, 18, 9, 'rgba(0,0,0,.5)'); box(c, 64, 16, Math.max(8, 126 * h), 14, 7, h > .5 ? '#5fd38a' : h > .25 ? '#ffc23a' : '#ff6a4a');
    if (!G.solo) { txt(c, `${G.i + 1}/${G.list.length}`, 206, 24, 17, '#bfe4ff', { al: 'left', lw: 0 }); star(W - 168, 24, 12, '#ffd23a'); txt(c, String(G.stars.reduce((a, b) => a + b, 0)), W - 148, 25, 20, '#fff', { al: 'left', lw: 0 }); }
    const o = origin; if (o && G.state === 'play' && !G.game.nostick) { c.globalAlpha = .4; c.lineWidth = 4; c.strokeStyle = '#fff'; c.beginPath(); c.arc(o[0], o[1], 62, 0, 7); c.stroke(); c.globalAlpha = .7; disc(c, o[0] + G.stick.x * 62, o[1] + G.stick.y * 62, 25, '#ffffff'); c.globalAlpha = 1; }
  }
  const star = (x, y, r, f, st) => { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .46 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); if (st) { c.lineJoin = 'round'; c.lineWidth = r * .3; c.strokeStyle = st; c.stroke(); } c.fillStyle = f; c.fill(); };
  function intro() {
    const t = G.st, W = G.W, k = back(clamp(t * 2.6, 0, 1)), q = clamp((2.6 - t) * 5, 0, 1), y = 216; c.save(); c.globalAlpha = q; c.save(); c.translate(W / 2, y); c.rotate(-.025); c.scale(lerp(2.4, 1, clamp(t * 4, 0, 1)), 1); c.fillStyle = 'rgba(226,58,78,.94)'; c.fillRect(-W, -52, W * 2, 104); c.fillStyle = '#ffd23a'; c.fillRect(-W, -59, W * 2, 7); c.fillRect(-W, 52, W * 2, 7); c.restore();
    txt(c, G.game.name, W / 2, y - 2, 74, '#ffffff', { k, rot: -.025, max: W * .86, st: '#5a0d1c' }); if (t > .3) txt(c, G.game.how, W / 2, y + 104, 33, '#ffffff', { k: back(clamp((t - .3) * 4, 0, 1)), max: W * .88 }); if (t > .5) finger(W / 2, y + 190, t); c.restore();
  }
  function finger(x, y, t) { const h = G.game.hint || 'drag', a = t * 4; let dx = 0, dy = 0, press = 1; if (h === 'drag') { dx = Math.cos(a) * 34; dy = Math.sin(a) * 22; } else if (h === 'side') dx = Math.sin(a) * 40; else press = Math.sin(a * 2) > 0 ? 1 : .6; if (h === 'box') dx = Math.sin(a * .5) * 34; c.strokeStyle = '#fff'; c.lineWidth = 4; c.beginPath(); c.arc(x, y, 42, 0, 7); c.stroke(); disc(c, x + dx, y + dy, 21 * press, '#ffd23a'); c.strokeStyle = '#7a4a08'; c.beginPath(); c.arc(x + dx, y + dy, 21 * press, 0, 7); c.stroke(); txt(c, G.game.hintText || { drag: 'Drag anywhere to steer', side: 'Drag left and right', tap: 'Tap!' }[h] || '', x, y + 64, 22, '#ffe9a8', { lw: 5, max: G.W * .9 }); }
  function outro() { const t = G.st + (G.state === 'out' ? 2.3 : 0), W = G.W, n = G.stars.at(-1); c.save(); c.fillStyle = `rgba(6,20,34,${clamp(t * 1.4, 0, .34)})`; c.fillRect(0, 54, W, G.H); txt(c, G.word, W / 2, 205, 92, n ? '#ffe27a' : '#ffb0a0', { k: back(clamp(t * 3, 0, 1)), rot: -.03, max: W * .8 }); for (let i = 0; i < 3; i++) { const k = back(clamp((t - .3 - i * .17) * 4, 0, 1)); if (k > 0) star(W / 2 + (i - 1) * 108, 335 + (i === 1 ? -10 : 0), 46 * k, i < n ? '#ffd23a' : '#33506a', '#0b2238'); } if (G.note2) txt(c, G.note2, W / 2, 424, 27, '#fff', { max: W * .8 }); c.restore(); }
  return G;
}
