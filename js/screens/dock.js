// ⚓ The harbor's screen: a map you can swipe and pinch. Look mode: tap gear to empty it, tap buildings, tap things floating
// by, or haul everything in. Build mode: pick something from the row at the bottom, tap a bright square. (Rules: js/dock.js.)
import { $, fmt } from '../util.js';
import { save, persist } from '../save.js';
import { showScreen, openModal, closeModal, updateTopBar, groupOf } from '../ui/shell.js';
import { sfx } from '../audio/sound.js';
import { drawBlock } from '../art.js';
import { S as BLOCK } from '../config.js';
import { saver } from '../power.js';
import { bumpStat, peakStat, takeEarned } from '../game/narrator.js';
import { showEarned } from './fun.js';
import * as D from '../dock.js';
import { U, LAND, MW, MH, TOWN, paintPlace, drawPlace, drawLight, drawSurf, drawHouse, drawSign, drawDrift, drawX, drawSchool, drawFolk, drawCat, drawRope, drawPlank, drawKit, drawCatch, drawSky } from '../dock-art.js';

const TEST = false; // true shows a 🧪 test menu (skip time, extra gold and levels). Always false in a release.
const KITS = ['plank', 'net', 'pot', 'rod', 'lantern', 'trawler'], MAXK = 1.5;
let on = false, back = 'build', mode = 'look', tool = 'net', sel = null, moving = false, V = null, cam = null, place = null, boat = null, last = 0, t = 0, busy = false, lastTick = 0, N = {}, glideId = 0;
let fly = [], pops = [], rings = [], cards = [];

/* ---------- the camera ---------- */
const minK = () => Math.max(V.W / (LAND + MW + U), V.H / (MH + 2 * U));
function clampCam(c) { c.k = Math.max(minK(), Math.min(MAXK, c.k)); c.x = Math.max(-LAND, Math.min(MW + U - V.W / c.k, c.x)); c.y = Math.max(-U, Math.min(MH + U - V.H / c.k, c.y)); return c; }
function size() {
  const v = $('dkview'), W = v.clientWidth, H = v.clientHeight; if (W < 50 || H < 50) return; const d = Math.min(2, devicePixelRatio || 1), cv = $('dkc'), mid = cam && V ? [cam.x + V.W / cam.k / 2, cam.y + V.H / cam.k / 2] : null;
  V = { W, H, d }; cv.width = Math.round(W * d); cv.height = Math.round(H * d); cv.style.width = W + 'px'; cv.style.height = H + 'px';
  if (!cam) { const k = Math.max(minK(), Math.min(W < 620 ? 0.95 : 1.15, W / (LAND + 13 * U))); cam = { k, x: Math.max(-LAND * 0.72, 3 * U - W / k / 2), y: 8 * U - H / k / 2 }; } else if (mid) { cam.x = mid[0] - W / cam.k / 2; cam.y = mid[1] - H / cam.k / 2; } clampCam(cam);
}
function glide(c, r, k = Math.max(cam.k, 0.95)) {
  cancelAnimationFrame(glideId); k = Math.max(minK(), Math.min(MAXK, k)); const a = { ...cam }, b = clampCam({ k, x: (c + 0.5) * U - V.W / k / 2, y: (r + 0.5) * U - V.H / k / 2 }), t0 = performance.now();
  const go = now => { if (!on) return; const p = Math.min(1, (now - t0) / 420), e = p * p * (3 - 2 * p); for (const q of ['x', 'y', 'k']) cam[q] = a[q] + (b[q] - a[q]) * e; if (p < 1) glideId = requestAnimationFrame(go); }; glideId = requestAnimationFrame(go);
}
const mid = (c, r) => [(c + 0.5) * U, (r + 0.5) * U], toMap = (px, py) => [cam.x + px / cam.k, cam.y + py / cam.k];
const plankAt = (c, r) => D.at(c, r)?.k === 'plank', toDock = (c, r) => [[-1, 0], [0, -1], [0, 1], [1, 0]].find(([a, b]) => plankAt(c + a, r + b)) || [-1, 0];
function paintBoat() { // your own boat, waiting at the slip (or away on a voyage)
  const L = save.design; if (!L.length) return null; const c0 = Math.min(...L.map(b => b.c)), r0 = Math.min(...L.map(b => b.r)), cw = Math.max(...L.map(b => b.c)) - c0 + 1, rh = Math.max(...L.map(b => b.r)) - r0 + 1, z = Math.min(118 / cw, 74 / rh, 20), cv = document.createElement('canvas');
  cv.width = Math.ceil(cw * z * 2.5); cv.height = Math.ceil(rh * z * 2.5); const g = cv.getContext('2d'); g.scale(z / BLOCK * 2.5, z / BLOCK * 2.5); for (const b of L) drawBlock(g, b.t, (b.c - c0) * BLOCK, (b.r - r0) * BLOCK, BLOCK, 1, 0.3); return { cv, w: cw * z, h: rh * z };
}

/* ---------- drawing ---------- */
function loop(now) {
  if (!on) return; requestAnimationFrame(loop); if (document.hidden || !V || now - last < 1000 / (saver() ? 20 : 45) - 3) return; const dt = Math.min(0.08, (now - last) / 1000); last = now; t += dt;
  if (now - lastTick > 1000) { lastTick = now; const n = D.waiting(); N = D.news(); if (D.waiting() !== n && mode === 'look') bar(); chips(); }
  draw(dt);
}
function draw(dt) {
  const g = $('dkc').getContext('2d'), { W, H, d } = V, k = cam.k, world = () => g.setTransform(k * d, 0, 0, k * d, -cam.x * k * d, -cam.y * k * d), screen = () => g.setTransform(d, 0, 0, d, 0, 0), sky = D.weather(), lv = D.level();
  const x0 = cam.x - U, y0 = cam.y - U, x1 = cam.x + W / k + U, y1 = cam.y + H / k + U, seen = (x, y) => x > x0 && x < x1 && y > y0 && y < y1; world(); drawPlace(g, place); if (!saver()) drawLight(g, t);
  for (let i = 0; i < 26; i++) { const sp = 12 + (i * 7) % 17, x = U + ((t * sp + i * 173) % (MW - U)), y = (i * 197 + 40) % MH + Math.sin(t * 0.5 + i) * 14; if (!seen(x, y)) continue; const s = 0.5 + D.zoneOf(Math.floor(x / U)) * 0.45; g.globalAlpha = 0.2; g.fillStyle = '#02203c'; g.beginPath(); g.ellipse(x, y, 13 * s, 4.4 * s, 0, 0, 7); g.moveTo(x - 11 * s, y); g.lineTo(x - 19 * s, y - 5 * s + Math.sin(t * 6 + i) * 2); g.lineTo(x - 19 * s, y + 5 * s + Math.sin(t * 6 + i) * 2); g.fill(); g.globalAlpha = 1; } // wild fish, as shadows
  if (seen(20 * U, 12 * U)) for (let i = 0; i < 14; i++) { const p = (t * 0.3 + i / 14) % 1, a = i * 2.4; g.fillStyle = `rgba(255,210,160,${0.4 * (1 - p)})`; g.beginPath(); g.arc(20.5 * U + Math.cos(a) * 95, 12.5 * U + Math.sin(a) * 80 - p * 46, 2 + p * 4, 0, 7); g.fill(); } // bubbles over the vents
  const sc = D.school(); if (sc && seen((sc.c + 0.5) * U, (sc.r + 0.5) * U) || sc && k < 0.7) drawSchool(g, sc, t);
  drawSurf(g, t); drawFolk(g, Math.min(12, 1 + lv), t);
  // buildings
  const info = { store: { fish: D.stored() }, orders: { done: D.dock.orders.list.filter(o => o.done).length }, smoke: { busy: D.dock.smoke.length > 0 }, wall: { kinds: Object.keys(D.dock.count) } };
  for (const b of TOWN) if (seen(b.x * U, b.y * U)) { if (b.id === 'voyage') slip(g, b, lv >= b.lv); else drawHouse(g, b, t, lv >= b.lv, info[b.id]); }
  // docks, then gear
  const E = Object.entries(D.dock.on).map(([q, o]) => { const [c, r] = q.split(',').map(Number); return { c, r, q: o }; }).filter(o => seen(...mid(o.c, o.r)) || o.c < 1);
  for (const o of E) if (o.q.k === 'plank') { const [x, y] = mid(o.c, o.r), side = plankAt(o.c - 1, o.r) || plankAt(o.c + 1, o.r) || o.c === 0; if (o.c === 0) drawPlank(g, x - U * 0.62, y, U, true, o.r + 40); drawPlank(g, x, y, U, side, o.c * 7 + o.r); }
  for (const o of E) if (o.q.k === 'lantern') light(g, ...mid(o.c, o.r), U * 1.6, 0.2 + Math.sin(t * 3 + o.c) * 0.03);
  for (const o of E) if (o.q.k !== 'plank') drawKit(g, o.q.k, ...mid(o.c, o.r), U, t, o.q, toDock(o.c, o.r));
  const tip = E.filter(o => o.q.k === 'plank').sort((a, b) => b.c - a.c || a.r - b.r)[0]; if (tip) { const [x, y] = mid(tip.c, tip.r); drawCat(g, x, y - 4, U * 0.95, t); }
  const T = D.dock.treasure; if (T) { const left = D.digLeft(); drawX(g, ...mid(T.c, T.r), t, Number.isFinite(left) ? 1 - left / (D.DIG * D.H) : -1); }
  for (const q of D.dock.drift) drawDrift(g, q.k, q.c * U, q.r * U, t);
  for (let i = 1; i < 3; i++) if (!D.zoneOpen(i) && D.zoneOpen(i - 1)) { const x = D.ZONES[i].from * U; g.fillStyle = 'rgba(2,14,34,.44)'; g.fillRect(x, -U, MW + U - x, MH + 2 * U); drawRope(g, x, t); }
  screen(); drawSky(g, sky.id, W, H, t); dusk(g, W, H, world, screen, E); world();
  if (mode === 'build') marks(g, E);
  // names and numbers stay readable however far out you are
  const s = Math.max(1, 0.82 / k);
  for (const b of TOWN) if (seen(b.x * U, b.y * U)) drawSign(g, b.x * U, b.y * U + 52, lv >= b.lv ? b.name : `Level ${b.lv}`, lv >= b.lv && { orders: N.orders, smoke: N.smoke, voyage: N.trip, wall: N.tank }[b.id], s);
  for (const p of D.PLACES) if (D.zoneOpen(D.zoneOf(p.c))) drawSign(g, (p.c + 0.5) * U, (p.r + p.R + 0.86) * U, p.name, false, s);
  for (let i = 1; i < 3; i++) if (!D.zoneOpen(i) && D.zoneOpen(i - 1)) label(g, `🔒 ${D.ZONES[i].name}`, `Opens at level ${D.ZONES[i].lv}`, (D.ZONES[i].from + 2.6) * U, Math.max(U, Math.min(MH - U, cam.y + H / k / 2)), s);
  for (const o of E) if (D.isGear(o.q) && o.q.got.length && !(sel && sel[0] === o.c && sel[1] === o.r)) badge(g, o, s);
  for (const q of rings) { q.t += dt; const p = q.t / 0.6; if (p < 1) { g.strokeStyle = `rgba(255,255,255,${1 - p})`; g.lineWidth = 3 * (1 - p) + 1; g.beginPath(); g.ellipse(q.x, q.y, U * (0.15 + p * 0.5), U * (0.12 + p * 0.42), 0, 0, 7); g.stroke(); for (let i = 0; i < 7; i++) { const a = i * 0.9, u = p * U * 0.5; g.fillStyle = `rgba(230,250,255,${1 - p})`; g.beginPath(); g.arc(q.x + Math.cos(a) * u, q.y + Math.sin(a) * u * 0.6 - Math.sin(p * 3.14) * U * 0.3, 3.2 * (1 - p) + 0.5, 0, 7); g.fill(); } } } rings = rings.filter(q => q.t < 0.6);
  for (const f of fly) { f.t += dt; const p = Math.min(1, Math.max(0, f.t / 0.7)); if (f.t < 0) continue; const e = p * p * (3 - 2 * p), x = f.x + (f.tx - f.x) * e, y = f.y + (f.ty - f.y) * e - Math.sin(p * Math.PI) * U * 1.5; drawCatch(g, f.id, x, y, (1 - p * 0.4) * (D.BY_ID[f.id].big ? 1.35 : 1), t, true); if (p >= 1) { f.done = true; sfx.coin?.(1 + D.BY_ID[f.id].r * 2); } } fly = fly.filter(f => !f.done);
  g.textAlign = 'center'; for (const q of pops) { q.t += dt; const p = q.t / 1.5; if (p >= 1) continue; g.globalAlpha = Math.min(1, (1 - p) * 2.4); g.font = `400 ${22 * s}px "Lilita One",Nunito,sans-serif`; g.lineWidth = 5 * s; g.lineJoin = 'round'; g.strokeStyle = 'rgba(6,24,38,.85)'; g.fillStyle = q.col || '#ffd84a'; const y = q.y - p * U * 0.8; g.strokeText(q.s, q.x, y); g.fillText(q.s, q.x, y); g.globalAlpha = 1; } pops = pops.filter(q => q.t < 1.5); screen();
}
// the slip: posts, and your boat floating between them unless it's away
function slip(g, b, open) {
  if (!open) return drawHouse(g, b, t, false); const x = 0.75 * U, y = b.y * U; for (const s of [-1, 1]) drawPlank(g, -0.05 * U, y + s * 52, U * 0.62, true, 70 + s); g.fillStyle = 'rgba(60,40,10,.32)'; g.fillRect(b.x * U - 34, y - 22, 78, 56); g.fillStyle = '#3a6a9a'; g.fillRect(b.x * U - 39, y - 28, 78, 56); g.fillStyle = '#4a82b8'; g.fillRect(b.x * U - 39, y - 28, 78, 28); g.fillStyle = '#ffe9c8'; g.fillRect(b.x * U - 41, y - 2, 82, 4);
  if (boat && !D.dock.trip || boat && D.tripBack()) { g.save(); g.translate(x, y + Math.sin(t * 1.4) * 2); g.rotate(Math.sin(t * 0.8) * 0.02); g.fillStyle = 'rgba(0,30,50,.35)'; g.beginPath(); g.ellipse(3, 8, boat.w * 0.56, boat.h * 0.6, 0, 0, 7); g.fill(); g.drawImage(boat.cv, -boat.w / 2, -boat.h / 2, boat.w, boat.h); g.restore(); if (D.tripBack()) { g.fillStyle = '#ffd23a'; g.font = '26px sans-serif'; g.textAlign = 'center'; g.fillText('🎁', x, y - 34 + Math.sin(t * 4) * 4); } }
  else if (D.dock.trip) { g.strokeStyle = 'rgba(255,255,255,.5)'; g.setLineDash([6, 6]); g.lineWidth = 2; g.beginPath(); g.ellipse(x, y, 46, 26, 0, 0, 7); g.stroke(); g.setLineDash([]); }
}
function light(g, x, y, r, a) { const q = g.createRadialGradient(x, y, 2, x, y, r); q.addColorStop(0, `rgba(255,220,130,${a * 1.7})`); q.addColorStop(0.5, `rgba(255,200,90,${a * 0.7})`); q.addColorStop(1, 'rgba(255,190,80,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); }
// it's evening there when it's evening here, and the lanterns light it up
function dusk(g, W, H, world, screen, E) {
  const now = new Date(D.clock()), h = now.getHours() + now.getMinutes() / 60, n = h >= 20.5 || h < 5.5 ? 1 : h >= 18 ? (h - 18) / 2.5 : h < 7 ? (7 - h) / 1.5 : 0; if (n <= 0) return;
  g.fillStyle = `rgba(255,120,60,${0.16 * Math.sin(Math.min(1, n) * Math.PI)})`; g.fillRect(0, 0, W, H); g.fillStyle = `rgba(8,14,58,${0.4 * n})`; g.fillRect(0, 0, W, H); g.save(); world(); g.globalCompositeOperation = 'lighter'; for (const o of E) if (o.q.k === 'lantern' || o.q.k === 'trawler') light(g, ...mid(o.c, o.r), U * (o.q.k === 'lantern' ? 1.9 : 0.9), 0.3 * n); for (const b of TOWN) if (D.level() >= b.lv) light(g, b.x * U, b.y * U, U * 1.5, 0.24 * n); if (D.zoneOpen(2)) light(g, 20.5 * U, 12.5 * U, U * 3, 0.24 * n); g.restore(); screen();
}
function label(g, a, b, x, y, s) { g.textAlign = 'center'; g.lineJoin = 'round'; for (const [w, f, c, o] of [[a, `400 ${21 * s}px "Lilita One",Nunito,sans-serif`, '#ffe9b0', 0], [b, `800 ${14 * s}px Nunito,sans-serif`, '#d8ecff', 22 * s]]) { g.font = f; g.lineWidth = 4 * s; g.strokeStyle = 'rgba(4,18,34,.8)'; g.strokeText(w, x, y + o); g.fillStyle = c; g.fillText(w, x, y + o); } }
function badge(g, o, s) {
  const [x, y] = mid(o.c, o.r), n = o.q.got.length, full = D.isFull(o.c, o.r), rare = o.q.got.some(f => D.BY_ID[f[0]].r >= 2), w0 = full ? 'Full' : String(n);
  if (rare) { g.save(); g.translate(x + U * 0.33, y - U * 0.2); g.rotate(t * 0.8); g.fillStyle = '#fff6b0'; const k = 1 + Math.sin(t * 5) * 0.2; g.beginPath(); for (let i = 0; i < 8; i++) { const r = (i % 2 ? 2.4 : 9) * k; g.lineTo(Math.cos(i * 0.785) * r, Math.sin(i * 0.785) * r); } g.fill(); g.restore(); }
  g.save(); g.translate(x, y + U * 0.36 + (full ? Math.sin(t * 4) * 1.5 : 0)); g.scale(s, s); g.font = '800 13px Nunito,sans-serif'; g.textAlign = 'center'; const w = Math.max(22, g.measureText(w0).width + 12); g.fillStyle = full ? '#ffd23a' : 'rgba(6,26,42,.86)'; g.beginPath(); g.roundRect(-w / 2, -9.5, w, 19, 9.5); g.fill(); g.strokeStyle = full ? '#fff6d0' : 'rgba(255,233,176,.6)'; g.lineWidth = 1.5; g.stroke(); g.fillStyle = full ? '#4a2a00' : '#ffe9b0'; g.fillText(w0, 0, 4.6); g.restore();
}
// 🗑️ Remove: everything that can go gets a red square (not a plank that something still hangs on)
let loose = new Set(); const findLoose = () => { loose = tool === 'remove' && mode === 'build' ? new Set(Object.keys(D.dock.on).filter(k => D.canLift(...k.split(',').map(Number)))) : new Set(); };
function redMarks(g) { const p = 0.5 + 0.5 * Math.sin(t * 4); for (const k of loose) { const [x, y] = mid(...k.split(',').map(Number)), a = U * 0.4, z = U * 0.1; g.fillStyle = `rgba(230,60,40,${0.2 + p * 0.14})`; g.strokeStyle = `rgba(255,120,96,${0.75 + p * 0.25})`; g.lineWidth = 2.5; g.beginPath(); g.roundRect(x - U * 0.44, y - U * 0.44, U * 0.88, U * 0.88, 9); g.fill(); g.stroke(); g.fillStyle = '#c8321e'; g.beginPath(); g.arc(x + a - 5, y - a + 5, U * 0.17, 0, 7); g.fill(); g.strokeStyle = '#fff8e6'; g.lineWidth = 3; g.beginPath(); for (const s of [-1, 1]) { g.moveTo(x + a - 5 - z * 0.7, y - a + 5 - z * 0.7 * s); g.lineTo(x + a - 5 + z * 0.7, y - a + 5 + z * 0.7 * s); } g.stroke(); } }
function takeOut(c, r, sure) {
  const q = D.at(c, r), name = D.KIT[q.k].name, up = D.isGear(q) && q.lv > 1; if (!D.canLift(c, r)) return hint('Something is still attached to that plank. Remove that first.', 3);
  if (up && !sure) return ask(`<b>Remove this level ${q.lv} ${name}?</b> Its upgrades go with it.`, [[`Remove: +${fmt(D.refundOf(c, r))} gold`, () => takeOut(c, r, true)]]);
  if (q.got?.length) { pull(c, r); after(); } const was = { ...q }, g = D.remove(c, r), [x, y] = mid(c, r); pops.push({ s: '+' + fmt(g), x, y, t: 0 }); sfx.hit?.('wood', 30); sel = null; bar(); buildHint();
  ask(`${name} removed: <b>+${fmt(g)} gold</b>`, [['↶ Undo', () => { if (D.putBack(c, r, was, g)) { rings.push({ x, y, t: 0 }); sfx.splash?.(); } else hint(`It can't go back there now.`, 3); bar(); }]], 6);
}
function marks(g, E) {
  const pul = 0.5 + 0.5 * Math.sin(t * 4), ok = (c, r) => (moving ? D.canMove(...sel, c, r) : tool !== 'remove' && !sel && D.canPlace(tool, c, r) && !D.maxed(tool)), big = (moving ? D.at(...sel)?.k : tool) === 'trawler'; g.lineWidth = 1;
  const c0 = Math.max(0, Math.floor(cam.x / U)), c1 = Math.min(D.COLS - 1, Math.floor((cam.x + V.W / cam.k) / U)), r0 = Math.max(0, Math.floor(cam.y / U)), r1 = Math.min(D.ROWS - 1, Math.floor((cam.y + V.H / cam.k) / U));
  for (let c = c0; c <= c1; c++) for (let r = r0; r <= r1; r++) { if (!D.zoneOpen(D.zoneOf(c))) continue; const [x, y] = mid(c, r); g.strokeStyle = 'rgba(255,255,255,.1)'; g.strokeRect(x - U / 2, y - U / 2, U, U); if (!ok(c, r)) continue; g.fillStyle = `rgba(255,226,120,${big ? 0.07 : 0.2 + pul * 0.16})`; g.strokeStyle = `rgba(255,226,120,${big ? 0.3 : 0.65 + pul * 0.35})`; g.lineWidth = big ? 1.5 : 2.5; g.beginPath(); g.roundRect(x - U * 0.44, y - U * 0.44, U * 0.88, U * 0.88, 9); g.fill(); g.stroke(); g.lineWidth = 1; if (!moving && D.KIT[tool].every && !big && D.lit(c, r)) { g.font = '16px sans-serif'; g.textAlign = 'center'; g.fillText('🏮', x, y + 5); } }
  if (!sel) redMarks(g);
  const ring = (c, r, R, col) => { g.strokeStyle = col; g.lineWidth = 3; g.setLineDash([9, 7]); g.beginPath(); g.roundRect((c - R) * U, (r - R) * U, (2 * R + 1) * U, (2 * R + 1) * U, 22); g.stroke(); g.setLineDash([]); };
  for (const p of D.PLACES) if (D.zoneOpen(D.zoneOf(p.c))) ring(p.c, p.r, p.R, 'rgba(255,190,220,.75)'); const s = D.school(); if (s) ring(s.c, s.r, D.SCHOOL_R, 'rgba(150,255,235,.9)');
  if (sel && !moving && D.at(...sel)?.k === 'lantern') ring(sel[0], sel[1], 1, '#ffcf5a'); if (sel) { const [x, y] = mid(...sel); g.strokeStyle = '#fff'; g.lineWidth = 3.5; g.beginPath(); g.roundRect(x - U * 0.48, y - U * 0.48, U * 0.96, U * 0.96, 10); g.stroke(); }
}

/* ---------- the bars ---------- */
const mins = m => (m >= 60 ? (Math.round(m / 6) / 10) + ' h' : Math.round(m) + ' min'), left = ms => { const m = Math.max(1, Math.ceil(ms / 6e4)); return m >= 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m} min`; };
const nextUp = lv => { for (let l = lv + 1; l < 15; l++) if (D.OPENS[l]) return [l, D.OPENS[l][0].split(':')[0]]; return null; };
function chips() {
  const w = D.weather(), s = D.school(), T = D.dock.treasure, el = $('dkchips'), h = `<button data-chip="sky">${w.icon} ${w.name}</button>${s ? `<button data-chip="school">🐟 ${D.BY_ID[s.id].name} school <small>${left(D.slotEnds() - D.clock())}</small></button>` : ''}${T ? `<button data-chip="x" class="${N.dig ? 'hot' : ''}">🗺️ ${N.dig ? 'Treasure found!' : 'Treasure'}</button>` : ''}<button data-chip="river" class="river">🎣 Fishing River</button>${TEST ? '<button data-chip="test">🧪 Test</button>' : ''}`;
  if (el.dataset.h !== h) { el.innerHTML = h; el.dataset.h = h; }
}
function bar() {
  const el = $('dkbar'), n = D.waiting(), gold = `<span class="dkgold"><i class="coin"></i>${fmt(save.coins)}</span>`; updateTopBar(); N = D.news(); findLoose();
  if (mode === 'look') {
    const lv = D.level(), a = D.needFor(lv), b = D.needFor(lv + 1), nx = nextUp(lv), any = N.orders || N.smoke || N.trip || N.tank;
    el.className = 'dkbar'; el.innerHTML = `${gold}<span class="dkgoal"><span><b>Level ${lv}</b>${nx ? ` · level ${nx[0]}: ${nx[1]}` : ''}</span><i class="dklv"><i style="width:${(D.dock.xp - a) / (b - a) * 100}%"></i></i></span><button class="tb dktown" data-a="town">🏘️ Harbor${any ? '<i class="dot"></i>' : ''}</button><button class="tb" data-a="build">🔨 Build</button><button class="tb dkhaul" data-a="haul" ${n && !busy ? '' : 'disabled'}>${n ? `🪝 Haul in <b>${n}</b>` : 'Nothing yet'}</button>`; return;
  }
  if (sel) {
    const [c, r] = sel, q = D.at(c, r), K = D.KIT[q.k], gear = D.isGear(q), top = q.lv >= D.MAX_LV, up = gear && !top ? D.upCost(c, q) : 0, pl = D.placeAt(c, r), why = [D.lit(c, r) && '🏮', D.inSchool(c, r) && '🐟', D.weather().kit[q.k] > 1 && D.weather().icon, pl && pl.icon].filter(Boolean).join('');
    const info = moving ? 'Tap a square to move it there. Moving is free.' : gear ? `One every <b>${mins(D.minutes(c, r))}</b>, holds <b>${D.holds(c, r)}</b> ${why}` : K.says;
    el.className = 'dkbar picked'; el.innerHTML = `<button class="tb" data-a="unsel">&larr;</button><span class="dkinfo"><b>${K.name}${gear ? ` <em>Level ${q.lv}</em>` : ''}</b>${info}</span>${moving ? '' : `${gear ? `<button class="tb dkup" data-a="up" ${top || save.coins < up ? 'disabled' : ''}>${top ? 'Top level' : `Upgrade<small>🪙 ${fmt(up)}</small>`}</button>` : ''}${q.k === 'plank' ? '' : '<button class="tb" data-a="move">Move</button>'}<button class="tb" data-a="remove">Remove<small>+${fmt(D.refundOf(c, r))}</small></button>`}`; return;
  }
  el.className = 'dkbar kit'; const from = k => D.costOf(k, 0);
  el.innerHTML = `${gold}${KITS.map(k => { const ok = D.known(k), full = D.maxed(k); return `<button class="tb dkk${tool === k ? ' on' : ''}${ok && save.coins < from(k) ? ' poor' : ''}" data-k="${k}" ${ok ? '' : 'disabled'}><canvas width="104" height="104" data-kit="${k}"></canvas><span>${D.KIT[k].name}<small>${!ok ? `Level ${D.KIT[k].lv}` : full ? (k === 'trawler' ? `Have ${D.count(k)}` : 'No spots') : `🪙 ${fmt(from(k))}${k !== 'trawler' && D.zoneOpen(1) ? '+' : ''}`}</small></span></button>`; }).join('')}<button class="tb dkk dkrm${tool === 'remove' ? ' on' : ''}" data-k="remove"><i>🗑️</i><span>Remove</span></button>`;
  for (const cv of el.querySelectorAll('[data-kit]')) drawKit(cv.getContext('2d'), cv.dataset.kit, 52, 54, 92, 1.2, { lv: 1, got: [] }, [-1, 0]);
}
let hintT = 0;
function hint(s, secs = 0) { const h = $('dkhint'); clearTimeout(hintT); h.innerHTML = s; h.hidden = !s; if (secs) hintT = setTimeout(() => (mode === 'build' ? buildHint() : (h.hidden = true)), secs * 1000); }
const buildHint = () => hint(sel ? '' : tool === 'remove' ? 'Tap anything with a red ✕ to remove it. You get part of its price back.' : D.maxed(tool) ? (tool === 'trawler' ? `You have ${D.count('trawler')} trawler${D.count('trawler') > 1 ? 's' : ''}, the most for level ${D.level()}. Tap it to move it.` : `You're using all ${D.gearMax()} gear spots. ${D.level() < 13 ? 'Each harbor level adds 1. ' : ''}Tap your gear to move or upgrade it.`) : `${D.KIT[tool].says} Tap a bright square to add it.`);
// a small panel with a choice or two
let askT = 0;
function ask(html, acts = [], secs = 0) { const el = $('dkask'); clearTimeout(askT); el.classList.toggle('slim', !!secs); if (secs) askT = setTimeout(() => { el.hidden = true; }, secs * 1000); el.innerHTML = `<p>${html}</p><div>${acts.map(([s], i) => `<button class="tb${i ? '' : ' go'}" data-i="${i}">${s}</button>`).join('')}</div><button class="mx" data-i="x" aria-label="Close">&#10005;</button>`; el.hidden = false; for (const b of el.querySelectorAll('button')) b.onclick = () => { el.hidden = true; acts[+b.dataset.i]?.[1](); }; }

/* ---------- tapping, swiping, pinching ---------- */
function gestures(cv) {
  const F = new Map(); let start = null, pinch = null, moved = false; const box = () => cv.getBoundingClientRect(), two = () => { const [a, b] = [...F.values()], q = box(); return { d: Math.max(20, Math.hypot(a.x - b.x, a.y - b.y)), x: (a.x + b.x) / 2 - q.left, y: (a.y + b.y) / 2 - q.top }; };
  cv.addEventListener('pointerdown', e => { e.preventDefault(); if (!cam) return; try { cv.setPointerCapture(e.pointerId); } catch {} cancelAnimationFrame(glideId); F.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (F.size === 1) { start = { x: e.clientX, y: e.clientY, cx: cam.x, cy: cam.y }; moved = false; } else { const p = two(); pinch = { ...p, k: cam.k, m: toMap(p.x, p.y) }; start = null; moved = true; } });
  cv.addEventListener('pointermove', e => { if (!F.has(e.pointerId)) return; F.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (pinch && F.size === 2) { const p = two(), k = Math.max(minK(), Math.min(MAXK, pinch.k * p.d / pinch.d)); clampCam(Object.assign(cam, { k, x: pinch.m[0] - p.x / k, y: pinch.m[1] - p.y / k })); return; } if (!start) return; const dx = e.clientX - start.x, dy = e.clientY - start.y; if (!moved && Math.hypot(dx, dy) < 9) return; moved = true; clampCam(Object.assign(cam, { x: start.cx - dx / cam.k, y: start.cy - dy / cam.k })); });
  const up = e => { if (!F.delete(e.pointerId)) return; pinch = null; if (e.type === 'pointerup' && start && !moved && !F.size) { const q = box(); tap(...toMap(e.clientX - q.left, e.clientY - q.top)); } start = null; if (F.size === 1) { const p = [...F.values()][0]; start = { x: p.x, y: p.y, cx: cam.x, cy: cam.y }; moved = true; } };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('wheel', e => { e.preventDefault(); const q = box(), px = e.clientX - q.left, py = e.clientY - q.top, m = toMap(px, py), k = Math.max(minK(), Math.min(MAXK, cam.k * Math.exp(-e.deltaY * 0.0015))); clampCam(Object.assign(cam, { k, x: m[0] - px / k, y: m[1] - py / k })); }, { passive: false });
}
function tap(x, y) {
  if (busy) return; $('dkask').hidden = true; const c = Math.floor(x / U), r = Math.floor(y / U), o = D.at(c, r), near = Math.max(28, 22 / cam.k);
  if (mode === 'look') {
    const i = D.dock.drift.findIndex(q => Math.hypot(q.c * U - x, q.r * U - y) < near); if (i >= 0) { const q = D.dock.drift[i], g = D.grab(i); rings.push({ x, y, t: 0 }); sfx.splash?.(); if (g.map) { sfx.achievement?.(); chips(); ask('<b>A treasure map was inside!</b> An X marks the spot. Send a trawler there for 2 hours to dig it up.', D.dock.treasure ? [['Show me', () => glide(D.dock.treasure.c, D.dock.treasure.r)], ...(D.count('trawler') ? [['Send a trawler', () => send(D.dock.treasure)]] : [])] : []); } else { pops.push({ s: '+' + fmt(g.gold), x: q.c * U, y: q.r * U, t: 0 }); sfx.coin?.(4); } bar(); return levelUp(); }
    const T = D.dock.treasure; if (T && c === T.c && r === T.r) return treasure();
    for (const b of TOWN) if (Math.abs(x - b.x * U) < 62 && Math.abs(y - b.y * U) < 66 || (b.id === 'voyage' && c >= -1 && c <= 1 && Math.abs(y - b.y * U) < 44 && !o)) { if (D.level() < b.lv) return hint(`${b.name}: opens at harbor level ${b.lv}.`, 3); return town(b.id); }
    if (o && D.isGear(o)) { if (o.got.length) { pull(c, r); after(); } else if (o.k === 'trawler') { mode = 'build'; tool = 'net'; sel = [c, r]; moving = true; bar(); } else { rings.push({ x, y, t: 0 }); hint(`${D.KIT[o.k].name}: still empty. One every ${mins(D.minutes(c, r))}.`, 3); } return; }
    if (c >= 0 && !D.zoneOpen(D.zoneOf(c))) return hint(`${D.ZONES[D.zoneOf(c)].name} opens at harbor level ${D.ZONES[D.zoneOf(c)].lv}.`, 3); if (D.inSchool(c, r)) return askSchool(); const p = c >= 0 && D.placeAt(c, r); if (p && !o) return hint(`<b>${p.icon} ${p.name}:</b> gear here also finds ${D.CATCH.filter(f => f.home === p.id).map(f => (D.dock.count[f.id] ? f.name : '???')).join(', ')}.`, 5);
    if (x > 0) { rings.push({ x, y, t: 0 }); sfx.splash?.(); } return;
  }
  if (moving) { if (D.move(...sel, c, r)) { sel = [c, r]; moving = false; rings.push({ x: mid(c, r)[0], y: mid(c, r)[1], t: 0 }); sfx.splash?.(); } else if (c >= 0 && D.zoneOf(c) > D.zoneOf(sel[0]) && D.zoneOpen(D.zoneOf(c))) hint('It can\'t go deeper: buy one there instead.', 3); bar(); return; }
  if (tool === 'remove' && !sel) { if (o) takeOut(c, r); return; }
  if (o) { sel = sel && sel[0] === c && sel[1] === r ? null : [c, r]; bar(); buildHint(); return; } if (sel) { sel = null; bar(); buildHint(); return; } if (c < 0 || c >= D.COLS || r < 0 || r >= D.ROWS) return;
  if (!D.zoneOpen(D.zoneOf(c))) return hint(`${D.ZONES[D.zoneOf(c)].name} opens at harbor level ${D.ZONES[D.zoneOf(c)].lv}.`, 3); if (D.maxed(tool)) return buildHint(); if (!D.canPlace(tool, c, r)) return hint(tool === 'plank' ? 'Planks have to join onto the dock or the beach.' : 'That has to touch a plank. Build the dock out to here first.', 3);
  const p = D.costOf(tool, c); if (save.coins < p) return hint(`That costs ${fmt(p)} gold here, and you have ${fmt(save.coins)}.`, 3);
  D.buy(tool, c, r); const [mx, my] = mid(c, r); rings.push({ x: mx, y: my, t: 0 }); pops.push({ s: '−' + fmt(p), x: mx, y: my, t: 0, col: '#ffb3a0' }); sfx.hit?.('wood', 30); sfx.splash?.(); bar(); buildHint(); did('place');
}
// send a trawler to a spot: one that isn't already useful, to the nearest free square
function send(q) {
  const L = Object.entries(D.dock.on).filter(([, o]) => o.k === 'trawler').map(([k]) => k.split(',').map(Number)), s = D.school(), T = D.dock.treasure, use = ([c, r]) => (s && Math.max(Math.abs(c - s.c), Math.abs(r - s.r)) <= 2 ? 1 : 0) + (T && Math.max(Math.abs(c - T.c), Math.abs(r - T.r)) <= 1 ? 1 : 0); if (!L.length) return hint('You need a trawler: 🔨 Build.', 3); const [a, b] = L.sort((m, n) => use(m) - use(n))[0];
  for (let d = 0; d < 3; d++) for (let i = -d; i <= d; i++) for (let j = -d; j <= d; j++) if (Math.max(Math.abs(i), Math.abs(j)) === d && D.move(a, b, q.c + i, q.r + j)) { glide(q.c, q.r); rings.push({ x: mid(q.c + i, q.r + j)[0], y: mid(q.c + i, q.r + j)[1], t: 0 }); sfx.splash?.(); hint('On its way!', 2); bar(); return; }
  hint('There\'s no room for it there.', 3);
}
function askSchool() { const s = D.school(); if (!s) return; const f = D.BY_ID[s.id]; glide(s.c, s.r); ask(`<b>${f.name} school.</b> Gear and trawlers near it catch twice as fast, and catch ${f.name}. It moves on in ${left(D.slotEnds() - D.clock())}.`, D.count('trawler') ? [['Send a trawler', () => send(s)]] : []); }
function treasure() { const T = D.dock.treasure; if (!T) return; glide(T.c, T.r); const l = D.digLeft(); if (l <= 0) { const q = D.dig(); sfx.achievement?.(); bar(); chips(); prize('🗺️ Treasure!', q); return; } ask(Number.isFinite(l) ? `<b>Digging!</b> The trawler needs ${left(l)} more.` : '<b>Buried treasure.</b> Keep a trawler here for 2 hours to dig it up.', Number.isFinite(l) ? [] : D.count('trawler') ? [['Send a trawler', () => send(T)]] : []); }

/* ---------- hauling ---------- */
let sum = null; const crate = () => [TOWN[0].x * U + 76, TOWN[0].y * U + 14];
function pull(c, r) {
  const out = D.haul(c, r); if (!out.fish.length) return; const [x, y] = mid(c, r), [tx, ty] = crate(); rings.push({ x, y, t: 0 }); sfx.splash?.();
  [...out.fish].sort((a, b) => b.f.r - a.f.r).slice(0, 5).forEach((q, i) => fly.push({ id: q.f.id, x, y, tx, ty, t: -i * 0.07 })); pops.push({ s: `${out.fish.length} fish`, x, y: y - 12, t: 0 });
  for (const id of out.fresh) cards.push({ id, kind: 'New catch!', cm: D.dock.rec[id] }); for (const q of out.record) cards.push({ id: q.id, kind: 'New record!', cm: q.cm });
  if (sum) { sum.fish.push(...out.fish); sum.fresh.push(...out.fresh); sum.record.push(...out.record.map(q => q.id)); sum.over += out.over; sum.week += out.week; } else if (out.week) pops.push({ s: `Big fish prize +${fmt(out.week)}`, x, y: y - 40, t: 0, col: '#7affc8' });
}
function after() { D.dock.hauls++; peakStat('holdPeak', D.stored()); D.saveDock(); bar(); dockDot(); if (!sum) { showCards(); if (!cards.length) levelUp(); } }
function levelUp() { // one box for every level gained since last time
  const lv = D.level(); if (lv <= D.dock.seen || busy) return false; const L = [], G = D.takeGifts(); for (let l = D.dock.seen + 1; l <= lv; l++) L.push(...(D.OPENS[l] || [])); D.dock.seen = lv; D.saveDock(); sfx.achievement?.(); bar(); chips();
  openModal(`<div class="dksum"><h2>⚓ Harbor level ${lv}!</h2>${L.length ? `<p class="dkw">Now open:</p><ul class="dkopen">${L.map(s => `<li>${s}</li>`).join('')}<li>${D.gearMax()} gear spots</li></ul>${gifts(G)}` : `<p class="dkw">${D.gearMax()} gear spots, more room in the store, and better pay for treasure.</p>${gifts(G)}`}<button class="big" id="mOk">Great!</button></div>`); $('mOk').onclick = closeModal; return true;
}
const gifts = G => (G.length ? `<p class="dkw good">🎁 A gift: ${G.map(D.giftName).join(', ')}</p>` : '');
const cm = v => (v >= 100 ? (v / 100).toFixed(2) + ' m' : v + ' cm'), pic = id => `<canvas class="dkpic" data-fish="${id}" width="150" height="90"></canvas>`;
function paintPics(root, dark = () => false) { for (const cv of root.querySelectorAll('canvas[data-fish]')) { const g = cv.getContext('2d'), id = cv.dataset.fish; g.clearRect(0, 0, cv.width, cv.height); drawCatch(g, id, cv.width * 0.5, cv.height * 0.54, Math.min(cv.width / 60, cv.height / 42), 1); if (dark(id)) { g.globalCompositeOperation = 'source-in'; g.fillStyle = '#0a2030'; g.fillRect(0, 0, cv.width, cv.height); g.globalCompositeOperation = 'source-over'; } } }
let cardT = 0;
function showCards() {
  clearTimeout(cardT); const el = $('dknews'), q = cards.shift(); if (!q) { el.hidden = true; levelUp(); return; } const f = D.BY_ID[q.id]; el.hidden = false; el.style.borderColor = D.RARITY[f.r].col; el.innerHTML = `${pic(q.id)}<span><em>${q.kind}</em><b>${f.name}</b><small>${cm(q.cm)} · ${D.RARITY[f.r].name}</small></span>`; el.classList.remove('go'); void el.offsetWidth; el.classList.add('go'); paintPics(el); cardT = setTimeout(showCards, cards.length > 3 ? 900 : 1700);
}
async function haulAll() {
  D.tick(); const L = Object.entries(D.dock.on).filter(([, q]) => q.got?.length).map(([k]) => k.split(',').map(Number)).sort((a, b) => a[0] - b[0]); if (!L.length || busy) return;
  busy = true; cards = []; sum = { fish: [], fresh: [], record: [], over: 0, week: 0 }; bar(); hint(''); const gap = Math.max(60, Math.min(240, 2400 / L.length)); for (const [c, r] of L) { pull(c, r); await new Promise(k => setTimeout(k, gap)); }
  await new Promise(k => setTimeout(k, 900)); const s = sum; cards = []; busy = false; after(); sum = null; if (on) summary(s);
}
function summary(s) {
  const by = {}; for (const q of s.fish) { const o = by[q.f.id] || (by[q.f.id] = { f: q.f, n: 0, best: 0 }); o.n++; o.best = Math.max(o.best, q.cm); } const list = Object.values(by).sort((a, b) => b.f.r - a.f.r || b.f.v - a.f.v), tag = id => (s.fresh.includes(id) ? '<em>New!</em>' : s.record.includes(id) ? '<em class="rec">Record</em>' : ''), q = D.quote();
  openModal(`<div class="dksum"><h2>You hauled in ${s.fish.length}!</h2>${s.week ? `<p class="dkw good">🏅 Big fish of the week: +${fmt(s.week)} gold</p>` : ''}${s.over ? `<p class="dkw">The store is full, so some were sold right away for ${fmt(s.over)}.</p>` : ''}<div class="dkgrid">${list.map(o => `<div class="dkf" style="border-color:${D.RARITY[o.f.r].col}">${tag(o.f.id)}${pic(o.f.id)}<b>${o.f.name}${o.n > 1 ? ` ×${o.n}` : ''}</b><small>biggest ${cm(o.best)}</small></div>`).join('')}</div><button class="big" id="mSell" ${q.n ? '' : 'disabled'}>Sell for ${fmt(q.gold)} gold</button><button class="tb" id="mKeep" data-x>Keep them in the store</button>${D.level() >= 2 ? '<p class="small dkw">Selling holds back what your orders need.</p>' : ''}</div>`);
  const done = () => { closeModal(); bar(); levelUp(); }; $('mKeep').onclick = done; $('mSell').onclick = () => { D.sellAll(); sfx.coin?.(7); done(); }; paintPics($('mc')); $('mc').scrollTop = 0; if (s.fresh.length) sfx.achievement?.();
}
function prize(title, q) { openModal(`<div class="dksum"><h2>${title}</h2><p class="dkbig">+${fmt(q.gold)} gold</p>${q.got ? `<p class="dkw">And blocks for your boat: <b>${D.blockNames(q.got)}</b></p>` : ''}<button class="big" id="mOk">Nice!</button></div>`); $('mOk').onclick = () => { closeModal(); bar(); levelUp(); }; sfx.achievement?.(); }

/* ---------- the town: everything on one sheet with tabs ---------- */
let tab = 'orders'; const TABS = [['orders', '📋 Orders', 2], ['store', '🧊 Store', 1], ['smoke', '💨 Smoke', 4], ['voyage', '⛵ Voyages', 5], ['wall', '🐠 Collection', 1]];
function town(id = tab) {
  const lv = D.level(); if ((TABS.find(q => q[0] === id)?.[2] || 1) > lv) id = 'store'; tab = id; D.tick(); N = D.news(); const dots = { orders: N.orders, smoke: N.smoke, voyage: N.trip, wall: N.tank };
  openModal(`<div class="dksum dktownbox"><div class="dktabs">${TABS.map(([k, s, l]) => `<button data-t="${k}" class="${k === id ? 'on' : ''}" ${l > lv ? 'disabled' : ''}>${l > lv ? `🔒 Level ${l}` : s}${dots[k] ? '<i class="dot"></i>' : ''}</button>`).join('')}</div><div class="dkpane">${{ orders, store, smoke, voyage, wall }[id]()}</div><button data-close id="mOk"></button></div>`);
  $('mOk').onclick = () => { closeModal(); bar(); levelUp(); }; for (const b of $('mc').querySelectorAll('[data-t]')) b.onclick = () => town(b.dataset.t); paintPics($('mc'), q => !D.dock.count[q]); $('mc').scrollTop = 0; for (const b of $('mc').querySelectorAll('[data-do]')) b.onclick = () => act(b.dataset.do, b.dataset.v);
}
const chipFish = (id, n, have) => `<span class="dkneed${have >= n ? ' ok' : ''}">${pic(id)}<b>${D.BY_ID[id].name}</b><small>${Math.min(have, n)} / ${n}</small></span>`;
function orders() {
  const O = D.dock.orders, w = D.weekFish(), best = D.dock.week.best;
  return `<p class="small dkw">Three new orders every day. Fill all three for a bonus chest.</p>${O.list.map((o, i) => `<div class="dkorder${o.done ? ' done' : ''}"><div class="dkoh"><b>${o.who}</b><span>🪙 ${fmt(o.pay)} · ⭐ ${o.xp}</span></div>${o.done ? '<p>Delivered. Thank you!</p>' : `<div class="dkneeds">${Object.entries(o.need).map(([id, n]) => chipFish(id, n, D.dock.store[id]?.n || 0)).join('')}</div><div class="dkbtns"><button class="tb go" data-do="fill" data-v="${i}" ${D.canFill(o) ? '' : 'disabled'}>Deliver</button>${O.swap ? `<button class="tb" data-do="swap" data-v="${i}">Swap</button>` : ''}</div>`}</div>`).join('')}
    <button class="big" data-do="chest" ${D.chestReady() ? '' : 'disabled'}>${O.chest ? 'Chest opened. More tomorrow!' : `🎁 Bonus chest (${O.list.filter(o => o.done).length} of 3)`}</button>
    <div class="dkorder"><div class="dkoh"><b>🏅 Big fish of the week: ${w.name}</b><span>until Sunday night</span></div><div class="dkneeds"><span class="dkneed ok">${pic(w.id)}<small>${best ? 'Your best: ' + cm(best) : 'None yet this week'}</small></span>${D.PRIZES.map((p, i) => `<span class="dkprize${D.dock.week.won > i ? ' won' : ''}"><b>${p.name}</b>${cm(D.sizeFor(w, p.at))}<small>🪙 ${fmt(D.contestPay(i))}</small></span>`).join('')}</div></div>`;
}
function store() {
  const P = D.prices(), L = Object.entries(D.dock.store).map(([id, q]) => ({ f: D.BY_ID[id], ...q, m: P[id] || 1 })).sort((a, b) => b.v * b.m - a.v * a.m), q = D.quote();
  return `<p class="dkw">${D.stored()} of ${D.room()} fish. <b>Paying more today:</b> ${Object.entries(P).map(([id, m]) => `${D.BY_ID[id].name} ×${m}`).join(', ')}.</p><button class="big" data-do="sell" ${q.n ? '' : 'disabled'}>${q.n ? `Sell ${q.n} for ${fmt(q.gold)} gold` : 'Nothing to sell'}</button>${D.level() >= 2 ? '<p class="small dkw">Holds back what your orders need. Tap a kind to sell all of it.</p>' : ''}<div class="dkgrid">${L.map(o => `<button class="dkf" data-do="sell1" data-v="${o.f.id}" style="border-color:${D.RARITY[o.f.r].col}">${o.m > 1 ? `<em>×${o.m}</em>` : ''}${pic(o.f.id)}<b>${o.f.name} ×${o.n}</b><small>🪙 ${fmt(Math.round(o.v * o.m))}</small></button>`).join('')}</div>`;
}
function smoke() {
  const L = Object.entries(D.dock.store).map(([id, q]) => ({ f: D.BY_ID[id], n: Math.min(D.SMOKE.n, q.n), v: q.v / q.n * Math.min(D.SMOKE.n, q.n) })).sort((a, b) => b.v - a.v).slice(0, 12), g = Math.round(D.smoked().reduce((s, q) => s + q.v * D.SMOKE.x, 0)), free = D.smokers() - D.dock.smoke.length;
  return `<p class="dkw">Smoke up to ${D.SMOKE.n} of one kind for ${D.SMOKE.hours} hours and they're worth <b>half as much again</b>.</p>${D.dock.smoke.map(q => `<div class="dkorder"><div class="dkoh"><b>${D.BY_ID[q.id].name} ×${q.n}</b><span>${q.at <= D.clock() ? 'Ready!' : left(q.at - D.clock())}</span></div></div>`).join('')}${g ? `<button class="big" data-do="smoked">Take them out: +${fmt(g)} gold</button>` : ''}${free > 0 ? (L.length ? `<p class="dkw"><b>What goes in?</b></p><div class="dkgrid">${L.map(o => `<button class="dkf" data-do="smoke" data-v="${o.f.id}" style="border-color:${D.RARITY[o.f.r].col}">${pic(o.f.id)}<b>${o.f.name} ×${o.n}</b><small>${fmt(Math.round(o.v))} &rarr; ${fmt(Math.round(o.v * D.SMOKE.x))}</small></button>`).join('')}</div>` : '<p class="dkw">The store is empty. Haul in some fish first.</p>') : ''}`;
}
function voyage() {
  const T = D.dock.trip, p = D.power(); if (T && T.at > D.clock()) return `<p class="dkw">Your boat is out: <b>${D.TRIPS[T.k].name}</b>.</p><p class="dkbig">Back in ${left(T.at - D.clock())}</p><p class="small dkw">You can still sail it on the river in the meantime.</p>`; if (T) return '<p class="dkbig">Your boat is back!</p><button class="big" data-do="welcome">Unload it</button>';
  return `<p class="dkw">Send the boat you built. <b>Better runs on the river mean better pay here</b>, and a tougher boat finds better blocks.</p><p class="dkw">${D.blocksToday() ? '🧱 Today\'s first voyage also brings blocks. Longer trips bring more.' : '🧱 Today\'s blocks are done. More trips bring gold, and blocks again tomorrow.'}</p><p class="dkw">Your boat: <b>${fmt(p)} health</b>${D.grade(p) < 3 ? ` · better blocks at ${fmt([900, 4000, 12000][D.grade(p)])}` : ''}</p><div class="dktrips">${D.TRIPS.map((q, i) => `<button class="tb" data-do="sail" data-v="${i}" ${p ? '' : 'disabled'}><b>${q.name}</b><span>${q.hours} hour${q.hours > 1 ? 's' : ''}</span><small>🪙 ${fmt(D.tripPay(i))}${D.blocksToday() ? `<br>🧱 ${q.n} from ${D.packName(i)}` : ''}</small></button>`).join('')}</div>`;
}
function wall() {
  const got = id => D.dock.count[id] > 0, g = D.tankGold(), open = D.level() >= 6, where = f => (f.home ? D.PLACES.find(p => p.id === f.home).name : { net: 'In a net', pot: 'In a crab pot', rod: 'On a rod', night: 'Lantern or fog', legend: 'A legend', school: 'Travelling school' }[f.kit]);
  return `<p class="dkw"><b>${Object.keys(D.dock.count).length} of ${D.CATCH.length} kinds.</b> ${open ? `Visitors pay ${fmt(Math.round(D.tankRate()))} gold an hour to see them.` : 'At level 6 they move into the aquarium and visitors pay to see them.'}</p>${open ? `<button class="big" data-do="tank" ${g ? '' : 'disabled'}>Collect ${fmt(g)} gold</button>` : ''}${D.ZONES.map((z, i) => `<h3>${z.name}</h3><div class="dkgrid">${D.CATCH.filter(f => f.z === i).map(f => `<div class="dkf${got(f.id) ? '' : ' no'}" style="border-color:${got(f.id) ? D.RARITY[f.r].col : '#24506c'}">${pic(f.id)}<b>${got(f.id) ? f.name : '???'}</b><small>${got(f.id) ? cm(D.dock.rec[f.id]) : where(f)}</small></div>`).join('')}</div>`).join('')}`;
}
function act(a, v) {
  if (a === 'fill') { if (D.fill(+v)) { sfx.coin?.(7); bumpStat('ordersFilled'); const e = takeEarned(); if (e.length) return showEarned(e); } } else if (a === 'swap') D.swap(+v); else if (a === 'sell') { D.sellAll(); sfx.coin?.(7); } else if (a === 'sell1') { D.sell(v); sfx.coin?.(5); } else if (a === 'smoke') { D.smoke(v); sfx.hit?.('wood', 20); } else if (a === 'smoked') { D.takeSmoked(); sfx.coin?.(7); } else if (a === 'tank') { D.takeTank(); sfx.coin?.(7); }
  else if (a === 'sail') { D.sail(+v); sfx.splash?.(); } else if (a === 'chest') return prize('🎁 Bonus chest', D.openChest()); else if (a === 'welcome') { const q = D.welcome(); return prize(`⛵ ${q.name}`, q); } bar(); town(tab);
}

/* ---------- for the tutorial (ui/tutorial.js) ---------- */
const did = a => dispatchEvent(new CustomEvent('harboract', { detail: a })); // tells it what you just did
export const harborWaiting = () => D.waiting();
export const harborReady = () => on && !busy && $('modal').hidden && $('dknews').hidden;
export function lookMode() { mode = 'look'; sel = null; moving = false; bar(); hint(''); }
// something you can afford, and a free square for it that's on screen
export function easyBuy() {
  if (!V || !cam) return null; for (const k of ['net', 'pot', 'plank']) { if (D.maxed(k)) continue; let best = null;
    for (let c = 0; c < D.COLS; c++) for (let r = 0; r < D.ROWS; r++) { if (!D.canPlace(k, c, r) || D.costOf(k, c) > save.coins) continue; const x = (c * U - cam.x) * cam.k, y = (r * U - cam.y) * cam.k, z = U * cam.k; if (x < 4 || y < 50 || x + z > V.W - 4 || y + z > V.H - 4) continue; const d = Math.hypot(c - 1, r - 7); if (!best || d < best.d) best = { k, c, r, d }; }
    if (best) return best; } return null;
}
export function pickKit(k) { tool = k; sel = null; moving = false; mode = 'build'; bar(); hint(''); }
export function harborRect(c, r) { const q = $('dkc').getBoundingClientRect(), z = U * cam.k; return new DOMRect(q.left + (c * U - cam.x) * cam.k, q.top + (r * U - cam.y) * cam.k, z, z); }

/* ---------- opening and closing ---------- */
export function renderDock() {
  document.body.classList.add('dockopen'); on = true; mode = 'look'; sel = null; moving = false; busy = false; fly = []; pops = []; rings = []; cards = []; sum = null; place = place || paintPlace(); boat = paintBoat(); D.tick(); size(); N = D.news(); bar(); chips(); $('dknews').hidden = $('dkask').hidden = true;
  hint(''); last = 0; requestAnimationFrame(loop); if (D.level() <= D.dock.seen) { const G = D.takeGifts(); if (G.length) { openModal(`<div class="dksum"><h2>🎁 Harbor gifts</h2><p class="dkw">For reaching level ${D.level()}:</p><ul class="dkopen">${G.map(q => `<li>${D.giftName(q)}</li>`).join('')}</ul><p class="small dkw">Looks go to Boat style on the Daily tab.</p><button class="big" id="mOk">Nice!</button></div>`); $('mOk').onclick = closeModal; } }
}
function shut() { on = false; place = null; document.body.classList.remove('dockopen'); clearTimeout(cardT); }
export function dockDot() { const d = $('fishDot'); if (d) d.hidden = !D.anyNews(); }
const jump = h => { if (busy) return; D.dock.skip += h * D.H; D.tick(); D.saveDock(); bar(); chips(); hint(`It's now ${new Date(D.clock()).toLocaleString([], { weekday: 'long', hour: 'numeric', minute: '2-digit' })}.`, 2.5); };
export function initDock() {
  addEventListener('screenshow', e => { if (e.detail !== 'dock' && on) shut(); if (e.detail !== 'dock' && e.detail !== 'play' && groupOf(e.detail) !== 'fishing') back = e.detail; });
  addEventListener('resize', () => on && size()); gestures($('dkc')); dockDot(); setInterval(() => { if (!on && !document.hidden) dockDot(); }, 60000);
  $('dkchips').addEventListener('click', e => { const a = e.target.closest('button')?.dataset.chip; if (!a || busy) return; if (a === 'sky') { const w = D.weather(); ask(`<b>${w.icon} ${w.name} today.</b> ${w.says} Tomorrow brings something else.`); } else if (a === 'school') askSchool(); else if (a === 'x') treasure(); else if (a === 'river') showScreen('fishing');
    else if (TEST) ask('<b>Test menu</b> (not in the real game)', [['+1 hour', () => jump(1)], ['+6 hours', () => jump(6)], ['Tomorrow 8 am', () => { const d = new Date(D.clock()); d.setDate(d.getDate() + 1); d.setHours(8, 0, 0, 0); jump((d.getTime() - D.clock()) / D.H); }], ['+5,000 gold', () => { save.coins += 5000; persist(); bar(); }], ['+1 level', () => { D.xp(D.needFor(D.level() + 1) - D.dock.xp); D.saveDock(); levelUp(); }]]); });
  $('dkx').onclick = () => { if (busy) return; $('dkask').hidden = true; if (mode === 'build') lookMode(); else showScreen(back); }; // ✕: first out of building, then out of the harbor
  $('dkbar').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || b.disabled || busy) return; const a = b.dataset.a; $('dkask').hidden = true; if (b.dataset.k) { tool = b.dataset.k; sel = null; bar(); return buildHint(); }
    if (a === 'town') town(); else if (a === 'haul') { haulAll(); did('haul'); } else if (a === 'build') { mode = 'build'; if (tool === 'remove') tool = 'net'; sel = null; bar(); buildHint(); did('build'); }
    else if (a === 'unsel') { if (moving) moving = false; else sel = null; bar(); buildHint(); } else if (a === 'up') { if (D.upgrade(...sel)) { const [x, y] = mid(...sel); pops.push({ s: 'Faster!', x, y, t: 0, col: '#9affc8' }); sfx.achievement?.(); } bar(); } else if (a === 'move') { moving = true; bar(); hint(''); }
    else if (a === 'remove') takeOut(...sel);
  });
}
