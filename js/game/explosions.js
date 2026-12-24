// 💥 Explosions: a flash, a boiling fireball, a shockwave across the water, sparks, flying bits and smoke that drifts off.
// Each kind has its own colours: fire, candy, acid, ice, electric, ghost, magic (villains), gold, party, dust and water.
// The puffs are soft pictures made once, so even a big one is only a few dozen small copies.
import { POWER } from '../power.js';

const KINDS = { // hot centre, flame, outer flame, smoke, sparks
  fire:  ['#fff6d0', '#ffb02e', '#ff5a14', '#3a3432', '#ffd27a'], candy: ['#ffffff', '#ff9ad0', '#ff4f9b', '#ffd6ea', '#fff2a0'], acid: ['#fbffd0', '#c8ff4a', '#6ac81a', '#3a4a22', '#e8ff9a'],
  ice:   ['#ffffff', '#c8f2ff', '#6ac8f0', '#d8ecf6', '#ffffff'], bolt: ['#ffffff', '#c8e8ff', '#6a9aff', '#3a4260', '#fffbd0'], ghost: ['#f0fff8', '#8fffd8', '#2abf94', '#2a4a44', '#c8ffec'],
  magic: ['#fff0ff', '#ff8af0', '#9a3af0', '#2e2440', '#ffc8ff'], gold: ['#ffffff', '#ffe27a', '#ffb01a', '#6a4a1a', '#fff2a0'], party: ['#ffffff', '#ffe27a', '#ff4f9b', '#6a6a8a', '#7affea'],
  dust:  null, water: null,
};
const pics = {};
const rnd = (a, b) => a + Math.random() * (b - a);
function puff(color, seed) { // a soft lumpy cloud
  const key = color + seed; if (pics[key]) return pics[key];
  const c = document.createElement('canvas'), q = c.getContext('2d'), n = 96; c.width = c.height = n;
  const [r, g, b] = [1, 3, 5].map(i => parseInt(color.slice(i, i + 2), 16)), rgba = (k, a) => `rgba(${Math.min(255, r * k) | 0},${Math.min(255, g * k) | 0},${Math.min(255, b * k) | 0},${a})`;
  for (let i = 0; i < 15; i++) {
    const a = i * 2.4 + seed * 1.7, d = (i / 15) * 27, x = n / 2 + Math.cos(a) * d, y = n / 2 + Math.sin(a) * d, R = 21 - (i % 5) * 2.4;
    const gr = q.createRadialGradient(x - R * 0.25, y - R * 0.3, 0, x, y, R), k = 1 - (i % 4) * 0.09; gr.addColorStop(0, rgba(k * 1.05, 0.85)); gr.addColorStop(0.6, rgba(k * 0.82, 0.5)); gr.addColorStop(1, rgba(k * 0.75, 0));
    q.fillStyle = gr; q.fillRect(x - R, y - R, R * 2, R * 2);
  }
  return (pics[key] = c);
}
function glow(color) {
  const key = 'g' + color; if (pics[key]) return pics[key];
  const c = document.createElement('canvas'), q = c.getContext('2d'); c.width = c.height = 128;
  const gr = q.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.18, color); gr.addColorStop(0.5, color + '55'); gr.addColorStop(1, color + '00'); q.fillStyle = gr; q.fillRect(0, 0, 128, 128);
  return (pics[key] = c);
}

// size: how far the fireball reaches, in px (30 = a cannonball, 80 = a missile, 200 = a sinking battleship)
export function boomFx(run, x, y, size = 60, kind = 'fire') {
  const busy = run.fx.reduce((n, f) => n + (f.k === 'boom' ? 1 : 0), 0); if (busy > 14) return; // (plenty going on already)
  const q = POWER.particles() * (busy > 6 ? 0.5 : 1), n = k => Math.max(2, Math.round(k * q * Math.min(1.5, 0.6 + size / 130)));
  const spread = (count, f) => Array.from({ length: count }, (_, i) => f(i, i / count * Math.PI * 2 + rnd(-0.5, 0.5)));
  const wet = kind === 'water', dust = kind === 'dust', life = (wet ? 0.8 : dust ? 0.9 : 1.15) * (0.75 + size / 240);
  run.fx.push({ k: 'boom', x, y, size, kind, life, max: life,
    fire: wet || dust ? [] : spread(n(9), (i, a) => ({ a, d: rnd(0.1, 0.62), r: rnd(0.55, 0.95), s: i % 3, w: rnd(-1.5, 1.5), at: rnd(0, 0.1) })),
    smoke: spread(n(wet ? 10 : 8), (i, a) => ({ a, d: rnd(0.35, 0.95), r: rnd(0.6, 1.05), s: i % 3, w: rnd(-0.8, 0.8) })),
    spark: spread(n(wet ? 22 : dust ? 11 : 15), (i, a) => ({ a, v: rnd(0.9, 2.3), l: rnd(0.45, 0.95), s: rnd(1.4, 3.4) })) });
}

export function drawBoom(g, f) {
  const p = 1 - f.life / f.max, S = f.size, { x, y } = f, op = g.globalCompositeOperation, out = 1 - Math.pow(1 - p, 3); // out: fast at first, then slowing
  const at = (img, cx, cy, r, rot) => { if (rot) { g.save(); g.translate(cx, cy); g.rotate(rot); g.drawImage(img, -r, -r, r * 2, r * 2); g.restore(); } else g.drawImage(img, cx - r, cy - r, r * 2, r * 2); };
  // the shockwave, flattened a little like a ring on the water
  if (p < 0.55) { const k = p / 0.55; g.globalAlpha = (1 - k) * 0.7; g.strokeStyle = '#ffffff'; g.lineWidth = 1 + (1 - k) * S * 0.09; g.beginPath(); g.ellipse(x, y, S * (0.5 + k * 1.5), S * (0.45 + k * 1.35), 0, 0, 7); g.stroke(); }
  if (f.kind === 'water' || f.kind === 'dust') {
    const col = f.kind === 'water' ? '#eef9ff' : '#b8ada0';
    for (const s of f.smoke) { const d = s.d * S * out; g.globalAlpha = Math.max(0, 1 - p * 1.1) * 0.95; at(puff(col, s.s), x + Math.cos(s.a) * d, y + Math.sin(s.a) * d, S * s.r * (0.35 + out * 0.5), s.w * p); }
    g.fillStyle = f.kind === 'water' ? '#ffffff' : '#7a7068';
    for (const s of f.spark) { if (p > s.l) continue; const d = S * s.v * out * 0.7, hop = Math.sin(p / s.l * Math.PI) * S * 0.5; g.globalAlpha = 1 - p / s.l; g.beginPath(); g.arc(x + Math.cos(s.a) * d, y + Math.sin(s.a) * d - hop, s.s * (S / 60 * 0.5 + 0.7), 0, 7); g.fill(); }
    g.globalAlpha = 1; return;
  }
  const C = KINDS[f.kind] || KINDS.fire;
  // smoke first (it ends up behind the flames), rising and spreading as the fire dies
  for (const s of f.smoke) { const d = s.d * S * (0.35 + out * 0.75), k = Math.min(1, p * 5) * Math.max(0, 1 - Math.pow(p, 1.6)); g.globalAlpha = k * 0.72; at(puff(C[3], s.s), x + Math.cos(s.a) * d, y + Math.sin(s.a) * d - p * S * 0.35, S * s.r * (0.45 + out * 0.55), s.w * p); }
  for (const s of f.fire) {
    const k = Math.max(0, Math.min(1, (p - s.at) / 0.62)); if (k >= 1 || p < s.at) continue;
    const d = s.d * S * (0.3 + out * 0.8), cx = x + Math.cos(s.a) * d, cy = y + Math.sin(s.a) * d - k * S * 0.12, r = S * s.r * (0.35 + k * 0.4);
    g.globalAlpha = Math.min(1, (1 - k) * 1.5); at(puff(C[2], s.s), cx, cy, r, s.w * p); g.globalAlpha = Math.max(0, 1 - k * 1.35); at(puff(C[1], s.s + 1), cx, cy, r * 0.7, -s.w * p); if (k < 0.5) { g.globalAlpha = 1 - k / 0.5; at(puff(C[0], s.s), cx, cy, r * 0.42); }
  }
  g.globalCompositeOperation = 'lighter';
  if (p < 0.45) { g.globalAlpha = Math.pow(1 - p / 0.45, 1.6) * 0.9; at(glow(C[2]), x, y, S * (1.35 + p * 2.6)); } // the flash lights up everything around it
  g.lineCap = 'round';
  for (const s of f.spark) { // sparks: streaks that shoot out and burn down
    if (p > s.l) continue; const e = 1 - p / s.l, d = S * s.v * out, t = S * 0.22 * e; g.globalAlpha = e; g.strokeStyle = f.kind === 'party' ? ['#ff5a8a', '#7affea', '#ffe27a', '#9a7aff'][Math.floor(s.v * 7) % 4] : C[4]; g.lineWidth = s.s * (0.5 + e * 0.5);
    const cx = Math.cos(s.a), sy = Math.sin(s.a), fall = p * p * S * 0.35; g.beginPath(); g.moveTo(x + cx * d, y + sy * d + fall); g.lineTo(x + cx * (d - t), y + sy * (d - t) + fall * 0.8); g.stroke();
  }
  g.globalCompositeOperation = op; g.globalAlpha = 1; g.lineCap = 'butt';
}
