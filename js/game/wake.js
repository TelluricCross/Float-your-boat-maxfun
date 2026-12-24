// 🌊 The wake: a boat pushes the water aside at its front, so two crests start at the front corners, roll outwards in a V
// behind it and get weaker the further out they are. Every boat makes the white wave; a wake cosmetic (hearts, fire, fish...)
// rides out on the same wave. Used in runs (maxfun.js) and by the cosmetic previews (ui/cospreview.js).
import { S } from '../config.js';
import { rand } from '../util.js';

const OUT = 165, SLOW = 0.75, FADE = 0.62; // how fast it rolls outwards (px a second), how quickly that slows, how quickly it fades
const FISHY = { schoolwake: 1, jumpwake: 1, koiwake: 1 }; // (these are bigger: fewer of them)
export const newWake = () => ({ bits: [], L: [], R: [], live: null, due: 0, line: 0, side: 1, at: {} });
// the two crests for the water shader, right up to where the boat is now
export const wakeLines = w => (w && (w.L.length > 1 || w.R.length > 1) ? [w.live ? [...w.L, w.live[0]] : w.L, w.live ? [...w.R, w.live[1]] : w.R] : null);

// the boat's front corner on one side (-1 left, 1 right), going by where it's heading, not which way the boat is turned
function corner(boat, ux, uy, side) {
  let best = null, bs = -1e9; for (const b of boat.blocks) { const p = boat.pos(b), dx = p.x - boat.x, dy = p.y - boat.y, k = (dx * ux + dy * uy) * 1.5 + (-dx * uy + dy * ux) * side; if (k > bs) { bs = k; best = p; } }
  return { x: best.x - uy * side * S * 0.45, y: best.y + ux * side * S * 0.45 };
}
// w: newWake(). kind: the wake cosmetic, or ''. wet: on water (no white wave on dry land). going: false while the boat is in the air
export function stepWake(w, boat, kind, dt, t, wet = true, going = true, narrow = 1) { // narrow: below 1 = a tighter V (small pictures)
  const sp = Math.hypot(boat.vx, boat.vy), slow = Math.exp(-SLOW * dt);
  for (const list of [w.bits, w.L, w.R]) for (const p of list) { p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= slow; p.vy *= slow; p.life -= FADE * dt; }
  w.bits = w.bits.filter(p => p.life > 0); for (const k of ['L', 'R']) while (w[k].length && w[k][0].life <= 0) w[k].shift();
  w.live = null;
  if (sp < 40 || !going || !boat.blocks.length) {
    w.at = {}; for (const k of ['L', 'R']) if (w[k].length) w[k][w[k].length - 1].cut = true; return; } // (the line breaks here)
  const ux = boat.vx / sp, uy = boat.vy / sp, push = Math.min(1.25, 0.45 + sp / 700) * narrow, roll = (side, k = 1) => ({ vx: (-uy * side * OUT * push + boat.vx * 0.06) * k, vy: (ux * side * OUT * push + boat.vy * 0.06) * k });
  const at = side => { // the corner, eased so it doesn't jump from block to block as the boat turns
    const c = corner(boat, ux, uy, side), o = w.at[side], k = 1 - Math.exp(-7 * dt), dx = c.x - boat.x, dy = c.y - boat.y; if (!o) w.at[side] = { x: dx, y: dy }; else { o.x += (dx - o.x) * k; o.y += (dy - o.y) * k; }
  };
  at(-1); at(1); const from = side => ({ x: boat.x + w.at[side].x, y: boat.y + w.at[side].y });
  if (wet) {
    const crest = side => ({ ...from(side), ...roll(side), nx: -uy * side, ny: ux * side, life: 1, s: Math.min(1, sp / 320) }), now = [crest(-1), crest(1)];
    if ((w.line -= dt) <= 0) { w.line = 0.055; w.L.push(now[0]); w.R.push(now[1]); } else w.live = now;
  }
  if (!kind) return; w.due -= dt;
  for (let n = 0; w.due <= 0 && n < 6; n++) { // the cosmetic, left and right by turns
    w.due += FISHY[kind] ? 0.085 : 0.019; w.side = -w.side; const c = from(w.side), k = rand(0.72, 1.06), back = rand(0, 26);
    w.bits.push({ x: c.x - ux * back + rand(-5, 5), y: c.y - uy * back + rand(-5, 5), ...roll(w.side, k), life: 1, k: kind, h: (t * 120) % 360, s: rand(1.2, 2), a: rand(0, 6) });
  }
}
// drawBit(g, p, t) draws one bit of the cosmetic. foam: draw the white water here too (when the water shader isn't doing it)
export function drawWake(g, w, t, drawBit, foam = true) {
  g.lineCap = 'round'; g.lineJoin = 'round';
  if (foam) for (const L of [w.L, w.R]) for (let i = 1; i < L.length; i += 2) { // older = further out, wider and fainter
    const p = L[i - 1], q = L[Math.min(L.length - 1, i + 1)]; if (p.cut || L[i].cut) continue; const a = Math.max(0, p.life) ** 1.5 * p.s, wide = 5 + (1 - p.life) * 20;
    g.strokeStyle = `rgba(235,249,255,${a * 0.4})`; g.lineWidth = wide; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(q.x, q.y); g.stroke();
    const seed = Math.sin(p.x * 12.9 + p.y * 7.3) * 43758.5; g.fillStyle = `rgba(255,255,255,${Math.min(1, a)})`; g.beginPath(); // froth: loose blobs along the crest, breaking up as it spreads
    for (let k = 0; k < 6; k++) { const u = Math.abs(seed * (k + 1.37)) % 1, v = (Math.abs(seed * (k + 2.71)) % 1) - 0.6, m = k / 6, r = (2 + u * 3) * (0.55 + p.life * 0.6), x = p.x + (q.x - p.x) * m + (p.nx || 0) * v * wide * 1.3, y = p.y + (q.y - p.y) * m + (p.ny || 0) * v * wide * 1.3; g.moveTo(x + r, y); g.arc(x, y, r, 0, 7); }
    g.fill();
  }
  for (const p of w.bits) drawBit(g, p, t);
}
