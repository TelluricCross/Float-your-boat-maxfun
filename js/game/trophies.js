// 🏆 Boss trophies: beat a boss and a little figurehead of it can be bolted to the front of your boat. It's the boss's own
// picture, painted small once (lit like the pets) and kept, so it costs next to nothing to draw. Beat a boss 10 times and
// its trophy's mount turns to gold.
import { drawBossArt } from './bosses.js';
import { litPet } from './pet-art.js';
import { S } from '../config.js';

const PIC = 176, pics = {}; // picture size (drawn at a third of that or less)
export function trophyPic(kind) {
  if (pics[kind]) return pics[kind]; const c = document.createElement('canvas'); c.width = c.height = PIC; const g = c.getContext('2d'); g.translate(PIC / 2, PIC / 2); g.scale(PIC / 76, PIC / 76); // (litPet draws inside a square 76 units wide)
  try { litPet(g, q => { q.save(); q.scale(0.172, 0.172); drawBossArt(q, kind, 0.9); q.restore(); }); } catch (e) { console.warn('trophy', kind, e); } // (the bosses face left, towards your boat: turned round when it's drawn)
  return pics[kind] = c;
}
// (x, y): where it's bolted on. a: the way the boat points. size: about how wide, in river pixels
export function drawTrophy(g, id, x, y, a, t, size = 62, gold = false) {
  const kind = id.slice(2); g.save(); g.translate(x, y); g.rotate(a);
  g.fillStyle = 'rgba(0,16,32,.3)'; g.beginPath(); g.ellipse(4, 6, size * 0.36, size * 0.3, 0, 0, 7); g.fill();
  if (gold) { const gl = 0.3 + 0.14 * Math.sin(t * 3), gr = g.createRadialGradient(0, 0, size * 0.2, 0, 0, size * 0.78); gr.addColorStop(0, `rgba(255,222,90,${gl})`); gr.addColorStop(1, 'rgba(255,190,40,0)'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, size * 0.78, 0, 7); g.fill(); }
  for (const [c, r] of [['#2e1c0c', 0.33], [gold ? '#ffd23a' : '#8a97a4', 0.3], [gold ? '#a86f0c' : '#4c5864', 0.24]]) { g.fillStyle = c; g.beginPath(); g.arc(0, 0, size * r, 0, 7); g.fill(); } // the ring it's mounted on
  g.fillStyle = gold ? '#fff2b0' : '#c8d2dc'; for (let i = 0; i < 6; i++) { const q = i * 1.047; g.beginPath(); g.arc(Math.cos(q) * size * 0.27, Math.sin(q) * size * 0.27, size * 0.026, 0, 7); g.fill(); }
  g.scale(-1, 1); const n = size * (1 + 0.015 * Math.sin(t * 2.4)); g.drawImage(trophyPic(kind), -n / 2, -n / 2, n, n); g.restore();
}
// the spot on a boat's bow: just ahead of its front-most block, the one nearest the middle
export function bowOf(boat) { let best = null, bs = -1e9; for (const b of boat.blocks) { if (b.dormant) continue; const s = b.lx - Math.abs(b.ly) * 0.35; if (s > bs) { bs = s; best = b; } } if (!best) return null; const p = boat.pos(best); return { x: p.x + Math.cos(boat.a) * S * 0.62, y: p.y + Math.sin(boat.a) * S * 0.62 }; }
