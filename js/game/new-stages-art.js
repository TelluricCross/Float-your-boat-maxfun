// Drawings for the 4.62 stages: flyers and their bolts, bank tossers and what they throw, walkers, cars,
// new rock styles, bank scenery, road/ground textures and road markings. No game logic here.
import { centerY, topBank, bottomBank } from '../world/river.js';
import { gnome34 } from './gnome34.js';

const circle = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
const ell = (g, x, y, rx, ry, a = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, a, 0, 7); g.fill(); };
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
const shadow = (g, x, y, rx, ry) => { g.fillStyle = 'rgba(0,0,0,.18)'; ell(g, x + rx * 0.2, y + ry * 0.5, rx, ry); };
const HUES = ['#e8323c', '#2f6fd4', '#ffd23a', '#2fa84a', '#9b3fd4', '#ff8a1a', '#f2f2ea', '#1a1a1e'];

/* ---------- flyers ---------- */
export function drawZShips(g, run, x0, x1) {
  const t = run.t;
  for (const m of run.world.zships) {
    if (m.state === 'wait' || m.x < x0 - 300 || m.x > x1 + 300) continue;
    const big = SPACESHIPS.has(m.skin) ? 2.8 : 1.4; // spaceships are much bigger than the flying creatures
    g.fillStyle = 'rgba(0,0,0,.2)'; ell(g, m.x + 22 * big, m.y + 42 * big, 22 * big, 7 * big);
    g.save(); g.translate(m.x, m.y); g.rotate(m.a); g.scale(big, big);
    if (m.flash > 0) g.globalAlpha = 0.6;
    (SHIP_ART[m.skin] || SHIP_ART.saucer)(g, t, m);
    g.restore(); g.globalAlpha = 1;
  }
  for (const b of run.world.zbolts) {
    if (b.feather) { g.save(); g.translate(b.x, b.y); g.rotate(Math.atan2(b.vy, b.vx)); g.fillStyle = b.c; ell(g, 0, 0, 10, 3); g.strokeStyle = '#fff8e0'; g.lineWidth = 1; g.beginPath(); g.moveTo(-10, 0); g.lineTo(10, 0); g.stroke(); g.restore(); continue; }
    const n = Math.hypot(b.vx, b.vy) || 1, lx = b.vx / n * 16, ly = b.vy / n * 16;
    g.strokeStyle = b.c; g.lineWidth = 6; g.globalAlpha = 0.35; g.beginPath(); g.moveTo(b.x - lx, b.y - ly); g.lineTo(b.x, b.y); g.stroke();
    g.globalAlpha = 1; g.strokeStyle = '#ffffff'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(b.x - lx * 0.8, b.y - ly * 0.8); g.lineTo(b.x, b.y); g.stroke();
  }
}
export const SPACESHIPS = new Set(['saucer', 'shard', 'spore', 'manta', 'arrow', 'ring', 'beetle', 'needle', 'cube', 'wasp']);
const engine = (g, t, x, c = '#ffb347') => { g.fillStyle = c; g.globalAlpha = 0.7; ell(g, x - 4 - Math.random() * 4, 0, 6 + Math.random() * 3, 3); g.globalAlpha = 1; };
const wings = (g, t, c, span = 20, flap = 9) => { const f = Math.sin(t * flap) * 0.5; g.fillStyle = c; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(-2, 0); g.quadraticCurveTo(-8, s * span * (0.8 + f * 0.4), -16, s * span * (1 + f * 0.3)); g.quadraticCurveTo(-4, s * span * 0.4, 6, s * 3); g.closePath(); g.fill(); } };
const SHIP_ART = {
  saucer(g, t) { g.fillStyle = '#8a8ea8'; ell(g, 0, 0, 20, 12); g.fillStyle = '#5affd8'; g.globalAlpha = 0.8; ell(g, 2, 0, 8, 6); g.globalAlpha = 1; g.fillStyle = '#ff5ad8'; for (let i = 0; i < 6; i++) { const a = i / 6 * 7 + t * 3; circle(g, Math.cos(a) * 15, Math.sin(a) * 9, 2); } },
  shard(g, t) { engine(g, t, -14, '#7affff'); g.fillStyle = '#5ab8d8'; g.beginPath(); g.moveTo(18, 0); g.lineTo(-6, -12); g.lineTo(-12, 0); g.lineTo(-6, 12); g.closePath(); g.fill(); g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.moveTo(16, 0); g.lineTo(-4, -8); g.lineTo(0, 0); g.closePath(); g.fill(); },
  spore(g, t) { g.fillStyle = '#ff8a5a'; circle(g, 0, 0, 13); g.fillStyle = '#ffd23a'; for (let i = 0; i < 7; i++) { const a = i / 7 * 7 + t; circle(g, Math.cos(a) * 12, Math.sin(a) * 12, 3.4); } g.fillStyle = '#2a1a30'; circle(g, 5, 0, 3); },
  manta(g, t) { engine(g, t, -12, '#5affc8'); const f = Math.sin(t * 3) * 3; g.fillStyle = '#1a6a8a'; g.beginPath(); g.moveTo(16, 0); g.quadraticCurveTo(0, -24 - f, -12, -20 - f); g.lineTo(-6, 0); g.lineTo(-12, 20 + f); g.quadraticCurveTo(0, 24 + f, 16, 0); g.fill(); g.fillStyle = '#5affc8'; circle(g, 6, -4, 2); circle(g, 6, 4, 2); },
  arrow(g, t) { engine(g, t, -12, '#ff7a1a'); engine(g, t, -12, '#ffd23a'); g.fillStyle = '#c8342c'; g.beginPath(); g.moveTo(18, 0); g.lineTo(-12, -14); g.lineTo(-6, 0); g.lineTo(-12, 14); g.closePath(); g.fill(); g.fillStyle = '#ffd23a'; ell(g, 4, 0, 5, 3); },
  ring(g, t) { g.strokeStyle = '#bfefff'; g.lineWidth = 5; g.beginPath(); g.ellipse(0, 0, 16, 16, 0, 0, 7); g.stroke(); g.save(); g.rotate(t * 3); g.fillStyle = '#5a8ac8'; for (let i = 0; i < 4; i++) { g.rotate(Math.PI / 2); g.fillRect(-2, -16, 4, 8); } g.restore(); g.fillStyle = '#ffffff'; circle(g, 0, 0, 5); },
  beetle(g, t) { const f = Math.sin(t * 30) * 4; g.fillStyle = 'rgba(200,255,200,.4)'; ell(g, -2, -12 - f, 12, 6); ell(g, -2, 12 + f, 12, 6); g.fillStyle = '#2a7a2a'; ell(g, 0, 0, 15, 11); g.strokeStyle = '#1a3a1a'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-15, 0); g.lineTo(10, 0); g.stroke(); g.fillStyle = '#1a3a1a'; circle(g, 14, 0, 5); },
  needle(g, t) { engine(g, t, -20, '#ffb8ff'); g.fillStyle = '#e8d8f0'; g.beginPath(); g.moveTo(24, 0); g.lineTo(-18, -5); g.lineTo(-18, 5); g.closePath(); g.fill(); g.fillStyle = '#9a5ac8'; g.fillRect(-14, -9, 6, 18); g.fillStyle = '#ffb8ff'; circle(g, 8, 0, 2.4); },
  cube(g, t) { g.save(); g.rotate(t * 1.5); g.fillStyle = '#3a3e46'; g.fillRect(-12, -12, 24, 24); g.strokeStyle = '#ff3a3a'; g.lineWidth = 1.5; g.strokeRect(-12, -12, 24, 24); g.restore(); g.fillStyle = '#ff3a3a'; g.shadowColor = '#ff3a3a'; g.shadowBlur = 8; circle(g, 0, 0, 5); g.shadowBlur = 0; },
  wasp(g, t) { const f = Math.sin(t * 40) * 5; g.fillStyle = 'rgba(255,255,255,.5)'; ell(g, 0, -12 - f, 10, 5); ell(g, 0, 12 + f, 10, 5); g.fillStyle = '#ffc21a'; ell(g, -4, 0, 14, 8); g.fillStyle = '#1a1a1e'; for (const x of [-10, -3, 4]) g.fillRect(x, -7, 3, 14); circle(g, 12, 0, 6); g.fillStyle = '#ffd23a'; circle(g, 14, -2, 1.5); circle(g, 14, 2, 1.5); },
  harpy(g, t) { wings(g, t, '#8a6a4a', 22); g.fillStyle = '#c8a05a'; ell(g, -2, 0, 10, 6); g.fillStyle = '#e8c6a0'; circle(g, 8, 0, 5.5); g.fillStyle = '#5a3a2a'; ell(g, 6, 0, 4, 6.5); g.fillStyle = '#e8c6a0'; circle(g, 9, 0, 4); g.fillStyle = '#c8342c'; circle(g, 11, -1.5, 1); circle(g, 11, 1.5, 1); },
  phoenix(g, t) { wings(g, t, '#ff7a1a', 24); g.fillStyle = '#ffd23a'; for (let i = 0; i < 3; i++) ell(g, -14 - i * 5, Math.sin(t * 10 + i) * 3, 6, 2.4); g.fillStyle = '#ff3a1a'; ell(g, 0, 0, 10, 6); g.fillStyle = '#ffd23a'; circle(g, 9, 0, 4.4); g.fillStyle = '#1a1a1e'; circle(g, 11, -1.5, 1); },
  griffin(g, t) { wings(g, t, '#c8a05a', 22, 7); g.fillStyle = '#b8864a'; ell(g, -4, 0, 12, 7); g.fillStyle = '#f2f2ea'; circle(g, 9, 0, 5.4); g.fillStyle = '#ffb21a'; g.beginPath(); g.moveTo(13, -2); g.lineTo(18, 0); g.lineTo(13, 2); g.fill(); g.strokeStyle = '#8a5a2a'; g.lineWidth = 2; g.beginPath(); g.moveTo(-16, 0); g.quadraticCurveTo(-22, Math.sin(t * 4) * 6, -26, 0); g.stroke(); },
  germ(g, t) { g.save(); g.rotate(t * 0.8); g.strokeStyle = '#ff8ab8'; g.lineWidth = 1.5; for (let i = 0; i < 12; i++) { const a = i / 12 * 7, w = Math.sin(t * 10 + i) * 3; g.beginPath(); g.moveTo(Math.cos(a) * 11, Math.sin(a) * 11); g.lineTo(Math.cos(a) * (17 + w), Math.sin(a) * (17 + w)); g.stroke(); } g.restore(); g.fillStyle = '#ff5a8a'; ell(g, 0, 0, 12, 10); g.fillStyle = '#ffd8e8'; circle(g, -3, -2, 4); g.fillStyle = '#1a1a1e'; circle(g, 4, -3, 2); circle(g, 4, 3, 2); },
  virus(g, t) { g.save(); g.rotate(t * 1.2); g.fillStyle = '#ff3a5a'; for (let i = 0; i < 10; i++) { const a = i / 10 * 7; g.save(); g.rotate(a); g.fillRect(10, -1.2, 7, 2.4); circle(g, 18, 0, 2.6); g.restore(); } g.restore(); g.fillStyle = '#c8243c'; circle(g, 0, 0, 11); g.fillStyle = 'rgba(255,255,255,.3)'; circle(g, -3, -3, 4); },
};

/* ---------- bank tossers ---------- */
export function drawZTossers(g, run, x0, x1) {
  const t = run.t;
  for (const c of run.world.ztossers) {
    if (c.dead || c.x < x0 - 200 || c.x > x1 + 200) continue;
    g.save(); g.translate(c.x, c.y); if (c.side > 0) g.scale(1, 1);
    shadow(g, 0, 18, 22, 7);
    (TOSS_ART[c.skin] || TOSS_ART.troll)(g, t, c.arm);
    g.restore();
  }
}
const person = (g, t, arm, { body, skin = '#e8c6a0', head, s = 1, item }) => {
  g.save(); g.scale(s, s);
  g.fillStyle = body; rr(g, -10, -6, 20, 22, 6);
  g.save(); g.translate(9, -2); g.rotate(-0.4 - arm * 2.2); g.fillStyle = body; g.fillRect(-2, -2, 4, 14); if (item) item(g); g.restore();
  g.fillStyle = skin; circle(g, 0, -14, 8);
  g.fillStyle = '#1a1424'; circle(g, -3, -15, 1.3); circle(g, 3, -15, 1.3);
  head && head(g);
  g.restore();
};
const TOSS_ART = {
  gnome(g, t, a) { gnome34(g, 0, 18, 1.1, 1, t, { hat: 0, skin: 1, pose: 'stand', arms: 'wave' }); if (a < 0.4) { g.fillStyle = '#8a8478'; circle(g, 24, -34, 9); } },
  troll(g, t, a) { person(g, t, a, { body: '#5a7a3a', skin: '#7aa84a', s: 1.5, head: g => { g.fillStyle = '#4a5a2a'; g.fillRect(-9, -22, 18, 4); g.fillStyle = '#f2ecd8'; g.fillRect(-4, -9, 2, 3); g.fillRect(2, -9, 2, 3); }, item: g => { g.fillStyle = '#6a4a2a'; g.fillRect(-3, 10, 6, 10); } }); },
  giant(g, t, a) { person(g, t, a, { body: '#7a5a3a', s: 2.1, head: g => { g.fillStyle = '#8a5a2a'; g.beginPath(); g.arc(0, -9, 8, 0, Math.PI); g.fill(); g.fillStyle = '#8a5a2a'; g.fillRect(-8, -22, 16, 4); } }); },
  miner(g, t, a) { person(g, t, a, { body: '#3a5a8a', head: g => { g.fillStyle = '#ffd23a'; g.beginPath(); g.arc(0, -17, 9, Math.PI, 0); g.fill(); g.fillStyle = '#fffbe0'; circle(g, 0, -22, 2.4); g.fillStyle = '#5a3a2a'; g.beginPath(); g.arc(0, -10, 6, 0, Math.PI); g.fill(); }, item: g => { g.strokeStyle = '#9aa0a8'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(-6, 13); g.quadraticCurveTo(0, 9, 6, 13); g.stroke(); } }); },
  cyclops(g, t, a) { person(g, t, a, { body: '#8a7a5a', skin: '#c8a888', s: 2, head: g => { g.fillStyle = '#ffffff'; circle(g, 0, -15, 4.5); g.fillStyle = '#3a6ab8'; circle(g, 0, -15, 2.4); g.fillStyle = '#1a1424'; circle(g, 0, -15, 1.1); g.fillStyle = '#c8a888'; g.fillRect(-4, -18, 8, 1.5); } }); },
  launcher(g, t, a) { g.fillStyle = '#5a3a2a'; g.fillRect(-16, -2, 32, 14); for (let i = 0; i < 4; i++) { g.save(); g.translate(-12 + i * 8, 0); g.rotate(-0.3 + i * 0.2); g.fillStyle = HUES[i]; g.fillRect(-3, -18, 6, 18); g.fillStyle = '#ffd23a'; g.fillRect(-3, -20, 6, 3); g.restore(); } if (a > 0.6) { g.fillStyle = '#ffd23a'; circle(g, 0, -24, 4 * a); } },
  squirrel(g, t, a) { g.save(); g.scale(1.3, 1.3); g.fillStyle = '#a85a2a'; g.beginPath(); g.moveTo(-6, 8); g.quadraticCurveTo(-22, -8 + Math.sin(t * 3) * 2, -10, -20); g.quadraticCurveTo(-8, -6, -2, 6); g.fill(); ell(g, 2, 2, 9, 11); g.fillStyle = '#e8c8a0'; ell(g, 4, 5, 5, 7); g.fillStyle = '#a85a2a'; circle(g, 4, -10, 7); g.fillStyle = '#1a1424'; circle(g, 6, -11, 1.4); g.fillStyle = '#a85a2a'; g.beginPath(); g.moveTo(-1, -15); g.lineTo(0, -21); g.lineTo(3, -16); g.fill(); g.save(); g.translate(8, 0); g.rotate(-a * 2); g.fillStyle = '#7a4a2a'; ell(g, 3, -4, 3, 3.6); g.restore(); g.restore(); },
  golfer(g, t, a) { person(g, t, a, { body: '#ff8ac8', head: g => { g.fillStyle = '#ffffff'; g.beginPath(); g.arc(0, -17, 8, Math.PI, 0); g.fill(); g.fillRect(0, -18, 10, 3); }, item: g => { g.strokeStyle = '#c8c8d0'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(0, 10); g.lineTo(0, 26); g.stroke(); g.fillStyle = '#8a8e96'; g.fillRect(-1, 25, 6, 3); } }); },
  tennis(g, t, a) { g.fillStyle = '#2a5a8a'; rr(g, -14, -14, 28, 26, 4); g.fillStyle = '#d8ff3a'; circle(g, -6, -18, 4); circle(g, 3, -19, 4); circle(g, -1, -22, 4); g.fillStyle = '#1a1a1e'; g.save(); g.rotate(-0.3 - a * 0.4); g.fillRect(8, -8, 14, 7); g.restore(); },
  pitcher(g, t, a) { person(g, t, a, { body: '#f2f2ea', head: g => { g.fillStyle = '#2f6fd4'; g.beginPath(); g.arc(0, -17, 8, Math.PI, 0); g.fill(); g.fillRect(0, -18, 10, 3); }, item: g => { g.fillStyle = '#8a5a2a'; circle(g, 0, 12, 4); } }); },
  striker(g, t, a) { person(g, t, a, { body: '#e8323c', head: g => { g.fillStyle = '#3a2a1a'; g.beginPath(); g.arc(0, -17, 8, Math.PI, 0); g.fill(); } }); g.fillStyle = '#ffffff'; g.font = 'bold 9px sans-serif'; g.textAlign = 'center'; g.fillText('10', 0, 8); g.textAlign = 'left'; },
  crabber(g, t, a) { person(g, t, a, { body: '#ffd23a', head: g => { g.fillStyle = '#ffd23a'; g.beginPath(); g.arc(0, -16, 9.5, Math.PI * 0.9, Math.PI * 2.1); g.fill(); g.fillStyle = '#e8e0d0'; g.beginPath(); g.arc(0, -9, 6, 0, Math.PI); g.fill(); }, item: g => { g.fillStyle = '#e8503a'; circle(g, 0, 13, 4); } }); }, // yellow oilskins, sou'wester hat, white beard
  bear(g, t, a) { // a grizzly standing up, swiping a salmon out of the water
    g.save(); g.scale(1.5, 1.5); g.fillStyle = '#6a4226'; ell(g, 0, 4, 12, 13); circle(g, 0, -12, 9); circle(g, -7, -19, 3.5); circle(g, 7, -19, 3.5);
    g.fillStyle = '#8a5a36'; ell(g, 0, -9, 4.5, 3.5); g.fillStyle = '#1a1424'; circle(g, 0, -10, 1.6); circle(g, -3.5, -14, 1.2); circle(g, 3.5, -14, 1.2);
    g.save(); g.translate(10, -2); g.rotate(-0.5 - a * 2.4); g.fillStyle = '#6a4226'; g.fillRect(-3, -2, 6, 12); if (a < 0.5) { g.fillStyle = '#ff8a6a'; ell(g, 0, 14, 3, 6); } g.restore(); g.restore();
  },
  docker(g, t, a) { person(g, t, a, { body: '#3a5a8a', s: 1.2, head: g => { g.fillStyle = '#c83a3a'; g.beginPath(); g.arc(0, -17, 8.5, Math.PI, 0); g.fill(); }, item: g => { g.fillStyle = '#a8804a'; g.fillRect(-5, 9, 10, 9); } }); }, // blue overalls, red knit cap, a crate on the shoulder
  hooper(g, t, a) { person(g, t, a, { body: '#ff8a1a', s: 1.25, head: g => { g.fillStyle = '#1a1424'; g.beginPath(); g.arc(0, -17, 8, Math.PI, 0); g.fill(); g.fillStyle = '#ffffff'; g.fillRect(-8, -18, 16, 2); } }); },
};

/* ---------- thrown things (lob kinds) ---------- */
export function drawZShot(g, l, t) {
  const f = Math.min(1, l.t / l.dur), x = l.x0 + (l.tx - l.x0) * f, y = l.y0 + (l.ty - l.y0) * f, h = Math.sin(f * Math.PI) * (l.kind === 'tennisball' ? 120 : 210), k = l.big || 1;
  g.fillStyle = 'rgba(0,0,0,.25)'; ell(g, x, y, 12 * k, 6 * k);
  g.save(); g.translate(x, y - h); g.rotate(l.spin + t * 6);
  switch (l.kind) {
    case 'rockball': g.fillStyle = '#8a8478'; circle(g, 0, 0, 13 * k); g.fillStyle = '#6a645a'; circle(g, -4 * k, 3 * k, 4 * k); circle(g, 5 * k, -3 * k, 3 * k); break;
    case 'gem': g.fillStyle = '#ff5ad8'; g.beginPath(); g.moveTo(0, -10); g.lineTo(8, -2); g.lineTo(0, 10); g.lineTo(-8, -2); g.closePath(); g.fill(); g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.moveTo(0, -10); g.lineTo(3, -2); g.lineTo(-3, -2); g.closePath(); g.fill(); break;
    case 'firework': g.rotate(-(l.spin + t * 6)); g.rotate(Math.atan2(l.ty - l.y0, l.tx - l.x0)); g.fillStyle = '#ffd23a'; ell(g, -12, 0, 8, 3); g.fillStyle = HUES[(l.spin * 10 | 0) % 6]; g.fillRect(-8, -3.5, 14, 7); g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(6, -3.5); g.lineTo(11, 0); g.lineTo(6, 3.5); g.fill(); break;
    case 'acorn': g.fillStyle = '#a8742a'; ell(g, 0, 2, 6, 7.5); g.fillStyle = '#6a4a2a'; ell(g, 0, -4, 7, 4); g.fillRect(-1, -10, 2, 4); break;
    case 'golfball': g.fillStyle = '#ffffff'; circle(g, 0, 0, 6); g.fillStyle = 'rgba(0,0,0,.12)'; circle(g, -2, -1, 1); circle(g, 2, 1, 1); circle(g, 0, 3, 1); break;
    case 'tennisball': g.fillStyle = '#d8ff3a'; circle(g, 0, 0, 7); g.strokeStyle = '#ffffff'; g.lineWidth = 1.4; g.beginPath(); g.arc(-7, 0, 6, -1, 1); g.stroke(); g.beginPath(); g.arc(7, 0, 6, Math.PI - 1, Math.PI + 1); g.stroke(); break;
    case 'baseball': g.fillStyle = '#f6f2e6'; circle(g, 0, 0, 7); g.strokeStyle = '#e8323c'; g.lineWidth = 1.2; g.beginPath(); g.arc(-8, 0, 6, -0.9, 0.9); g.stroke(); g.beginPath(); g.arc(8, 0, 6, Math.PI - 0.9, Math.PI + 0.9); g.stroke(); break;
    case 'soccerball': g.fillStyle = '#ffffff'; circle(g, 0, 0, 10); g.fillStyle = '#1a1a1e'; circle(g, 0, 0, 3.6); for (let i = 0; i < 5; i++) { const a = i / 5 * 7; circle(g, Math.cos(a) * 7.5, Math.sin(a) * 7.5, 2.2); } break;
    case 'crab': g.fillStyle = '#e8503a'; ell(g, 0, 0, 8, 6); circle(g, -9, -4, 3); circle(g, 9, -4, 3); g.strokeStyle = '#c83a2a'; g.lineWidth = 1.5; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(s * 6, i * 2.5 - 1); g.lineTo(s * 11, i * 3 + 2); g.stroke(); } g.fillStyle = '#1a1424'; circle(g, -2, -4, 1); circle(g, 2, -4, 1); break;
    case 'salmonfish': g.fillStyle = '#c84a3a'; g.beginPath(); g.moveTo(-10, 0); g.lineTo(-17, -6); g.lineTo(-17, 6); g.closePath(); g.fill(); g.fillStyle = '#ff8a6a'; ell(g, 0, 0, 12, 5.5); g.fillStyle = '#ffffff'; circle(g, 7, -1.5, 1.6); break;
    case 'crate': g.fillStyle = '#a8804a'; g.fillRect(-10, -10, 20, 20); g.strokeStyle = '#6a4a2a'; g.lineWidth = 2; g.strokeRect(-10, -10, 20, 20); g.beginPath(); g.moveTo(-10, -10); g.lineTo(10, 10); g.moveTo(10, -10); g.lineTo(-10, 10); g.stroke(); break;
    case 'basketball': g.fillStyle = '#ff8a1a'; circle(g, 0, 0, 10); g.strokeStyle = '#3a1a0a'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-10, 0); g.lineTo(10, 0); g.moveTo(0, -10); g.lineTo(0, 10); g.stroke(); g.beginPath(); g.arc(-12, 0, 8, -0.9, 0.9); g.stroke(); g.beginPath(); g.arc(12, 0, 8, Math.PI - 0.9, Math.PI + 0.9); g.stroke(); break;
  }
  g.restore();
}
export const Z_SHOT_FX = { rockball: ['#8a8478', '#dff3ff'], gem: ['#ff5ad8', '#ffffff'], firework: ['#ffd23a', '#ff5ad8', '#5affff', '#7aff5a'], acorn: ['#a8742a', '#6a4a2a'],
  golfball: ['#ffffff', '#dff3ff'], crab: ['#e8503a', '#ffffff'], salmonfish: ['#ff8a6a', '#bfefff'], crate: ['#a8804a', '#6a4a2a'], tennisball: ['#d8ff3a', '#ffffff'], baseball: ['#f6f2e6', '#e8323c'], soccerball: ['#ffffff', '#1a1a1e'], basketball: ['#ff8a1a', '#3a1a0a'] };

/* ---------- walkers ---------- */
export function drawZWalkers(g, run, x0, x1) {
  const t = run.t;
  for (const k of run.world.zwalkers) {
    if (k.x < x0 - 60 || k.x > x1 + 60) continue;
    const lift = k.hop * 10, step = Math.sin(k.t * 10 + (k.flee > 0 ? k.t * 8 : 0));
    g.fillStyle = 'rgba(0,0,0,.18)'; ell(g, k.x, k.y + 6, 15, 7);
    g.save(); g.translate(k.x, k.y - lift); g.scale(1.9, 1.9); g.rotate(k.flee > 0 ? Math.atan2(k.fy, k.fx) : (k.dir > 0 ? Math.PI / 2 : -Math.PI / 2));
    (WALK_ART[k.skin] || WALK_ART.person)(g, t, step, k);
    g.restore();
  }
}
const bird = (g, t, k, body, head, beak = '#ffb21a', s = 1) => { g.scale(s, s); const fly = k.flee > 0; if (fly) { const f = Math.sin(t * 30) * 0.6; g.fillStyle = body; for (const sd of [-1, 1]) ell(g, -1, sd * (6 + f * 3), 6, 3, sd * 0.4); } g.fillStyle = body; ell(g, 0, 0, 7, 4.5); g.fillStyle = head; circle(g, 6, 0, 3.4); g.fillStyle = beak; g.beginPath(); g.moveTo(8.5, -1); g.lineTo(12, 0); g.lineTo(8.5, 1); g.fill(); };
const quad = (g, step, body, head, len = 9, tail = true) => { g.fillStyle = body; for (const [x, y] of [[5, -4], [5, 4], [-5, -4], [-5, 4]]) ell(g, x + step * (y > 0 ? 1.5 : -1.5), y, 2, 1.6); ell(g, 0, 0, len, 4.5); g.fillStyle = head; circle(g, len + 2, 0, 4); if (tail) { g.strokeStyle = body; g.lineWidth = 2; g.beginPath(); g.moveTo(-len, 0); g.lineTo(-len - 6, step * 3); g.stroke(); } };
const WALK_ART = {
  person(g, t, step, k) { const c = HUES[k.hue % 7]; g.fillStyle = '#3a3a4a'; ell(g, step * 4, -3, 3, 2); ell(g, -step * 4, 3, 3, 2); g.fillStyle = c; ell(g, 0, 0, 5, 8); g.fillStyle = c; ell(g, -step * 3, -8, 2.4, 2); ell(g, step * 3, 8, 2.4, 2); g.fillStyle = ['#3a2a1a', '#e8c070', '#1a1414', '#a85a2a'][k.hue % 4]; circle(g, 1, 0, 4.4); },
  dog(g, t, step, k) { const c = ['#a8742a', '#f2f2ea', '#3a2a1a', '#d8a860'][k.hue % 4]; quad(g, step, c, c); g.fillStyle = '#1a1414'; circle(g, 14.5, 0, 1.2); },
  cat(g, t, step, k) { const c = ['#ff9a3a', '#3a3a3e', '#f2f2ea', '#8a8e96'][k.hue % 4]; quad(g, step, c, c, 8); g.fillStyle = c; g.beginPath(); g.moveTo(10, -3); g.lineTo(13, -6); g.lineTo(13, -2); g.fill(); g.beginPath(); g.moveTo(10, 3); g.lineTo(13, 6); g.lineTo(13, 2); g.fill(); },
  pigeon(g, t, step, k) { bird(g, t, k, '#8a8ea8', '#5a7a8a'); },
  gull(g, t, step, k) { bird(g, t, k, '#f2f2ea', '#ffffff'); },
  duck(g, t, step, k) { bird(g, t, k, '#f2f2ea', '#2a8a4a', '#ffb21a', 1.2); },
  chicken(g, t, step, k) { bird(g, t, k, '#f6f2e6', '#f6f2e6', '#ffb21a', 1.2); g.fillStyle = '#e8323c'; circle(g, 6, -3, 1.6); },
  roadrunner(g, t, step, k) { bird(g, t, k, '#5a4a6a', '#3a2a4a', '#ffb21a', 1.1); g.fillStyle = '#3a2a4a'; g.beginPath(); g.moveTo(-6, 0); g.lineTo(-16, -3); g.lineTo(-16, 3); g.fill(); },
  penguin(g, t, step, k) { g.fillStyle = '#1a1a1e'; ell(g, 0, 0, 6, 5); g.fillStyle = '#ffffff'; ell(g, 1, 0, 4, 3.4); g.fillStyle = '#1a1a1e'; circle(g, 5, 0, 3.4); g.fillStyle = '#ffb21a'; ell(g, -1 + step * 2, -5, 2, 1.4); ell(g, -1 - step * 2, 5, 2, 1.4); },
  lizard(g, t, step, k) { g.fillStyle = '#5a8a3a'; ell(g, 0, 0, 8, 3); circle(g, 9, 0, 3); g.strokeStyle = '#5a8a3a'; g.lineWidth = 2; g.beginPath(); g.moveTo(-8, 0); g.quadraticCurveTo(-14, step * 4, -18, 0); g.stroke(); for (const [x, y] of [[4, -3], [4, 3], [-4, -3], [-4, 3]]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + step * 2, y * 1.8); g.stroke(); } },
  ant(g, t, step, k) { g.scale(1.6, 1.6); g.strokeStyle = '#1a1414'; g.lineWidth = 0.9; for (const x of [-2, 0, 2]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + step * 1.5, -5); g.moveTo(x, 0); g.lineTo(x - step * 1.5, 5); g.stroke(); } g.fillStyle = '#2a1a14'; ell(g, -5, 0, 3, 2.2); ell(g, 0, 0, 2, 1.6); circle(g, 4, 0, 2); },
  beetle(g, t, step, k) { g.scale(1.5, 1.5); g.strokeStyle = '#1a1414'; g.lineWidth = 1; for (const x of [-3, 0, 3]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + step * 1.5, -6); g.moveTo(x, 0); g.lineTo(x - step * 1.5, 6); g.stroke(); } g.fillStyle = '#2a6a3a'; ell(g, 0, 0, 6, 4.4); g.fillStyle = '#1a1414'; circle(g, 6, 0, 2.2); },
};

/* ---------- rock styles ---------- */
const CAR_COLS = ['#e8323c', '#2f6fd4', '#ffd23a', '#2fa84a', '#f2f2ea', '#3a3a3e'];
export const Z_ROCKS = {
  car(g, r, t) { // a vehicle seen from above, nose pointing the way it drives
    const c = r.car || { vy: 1, kind: 'car' }, k = c.kind, L = r.R * (k === 'bus' ? 2.6 : k === 'van' ? 2.1 : 1.9), W = r.R * (k === 'bus' ? 1.15 : 1.05);
    g.save(); g.translate(r.x, r.y); g.rotate(c.vy >= 0 ? Math.PI / 2 : -Math.PI / 2);
    g.fillStyle = 'rgba(0,0,0,.25)'; rr(g, -L / 2 + 4, -W / 2 + 6, L, W, 8);
    if (k === 'mower') { g.fillStyle = '#e8323c'; rr(g, -r.R, -r.R * 0.8, r.R * 1.7, r.R * 1.6, 6); g.fillStyle = '#3a3a3e'; circle(g, -r.R * 0.1, 0, r.R * 0.5); g.strokeStyle = '#9aa0a8'; g.lineWidth = 3; g.beginPath(); g.moveTo(-r.R, -r.R * 0.5); g.lineTo(-r.R * 1.9, -r.R * 0.3); g.moveTo(-r.R, r.R * 0.5); g.lineTo(-r.R * 1.9, r.R * 0.3); g.lineTo(-r.R * 1.9, -r.R * 0.3); g.stroke(); g.save(); g.rotate(t * 30); g.fillStyle = '#c8c8d0'; g.fillRect(-r.R * 0.45, -2, r.R * 0.9, 4); g.restore(); g.restore(); return; }
    g.fillStyle = '#1a1a1e'; for (const sx of [-0.32, 0.32]) for (const sy of [-1, 1]) rr(g, L * sx - 5, sy * W / 2 - (sy > 0 ? 3 : 1), 10, 4, 2);
    g.fillStyle = k === 'taxi' ? '#ffd23a' : k === 'bus' ? '#ff8a1a' : CAR_COLS[r.hue % 6]; rr(g, -L / 2, -W / 2, L, W, k === 'bus' ? 6 : 10);
    g.fillStyle = 'rgba(160,210,240,.85)'; if (k === 'bus') { for (let i = 0; i < 5; i++) g.fillRect(-L / 2 + 8 + i * (L - 16) / 5, -W / 2 + 3, (L - 16) / 5 - 3, 4), g.fillRect(-L / 2 + 8 + i * (L - 16) / 5, W / 2 - 7, (L - 16) / 5 - 3, 4); g.fillRect(L / 2 - 8, -W / 2 + 4, 5, W - 8); }
    else { rr(g, L * 0.12, -W / 2 + 4, L * 0.18, W - 8, 3); rr(g, -L * 0.36, -W / 2 + 5, L * 0.12, W - 10, 3); }
    if (k === 'taxi') { g.fillStyle = '#1a1a1e'; g.fillRect(-4, -5, 8, 10); }
    g.fillStyle = '#fff8c0'; circle(g, L / 2 - 2, -W / 2 + 5, 2.4); circle(g, L / 2 - 2, W / 2 - 5, 2.4);
    g.restore();
  },
  pebble(g, r) { g.fillStyle = 'rgba(0,0,0,.2)'; ell(g, r.x + 5, r.y + 7, r.R, r.R * 0.75); g.fillStyle = ['#9a948a', '#b8aa98', '#8a8e96', '#c8b8a0', '#a89070'][r.hue % 5]; ell(g, r.x, r.y, r.R, r.R * 0.78, r.hue); g.fillStyle = 'rgba(255,255,255,.25)'; ell(g, r.x - r.R * 0.3, r.y - r.R * 0.3, r.R * 0.4, r.R * 0.22, r.hue); },
  chess(g, r) { const w = r.hue % 2, c1 = w ? '#f2f2ea' : '#2a2a2e', c2 = w ? '#c8c8c0' : '#4a4a52'; g.fillStyle = 'rgba(0,0,0,.25)'; circle(g, r.x + 6, r.y + 8, r.R); g.fillStyle = c2; circle(g, r.x, r.y, r.R); g.fillStyle = c1; circle(g, r.x, r.y, r.R * 0.72); g.fillStyle = c2; circle(g, r.x, r.y, r.R * 0.42); g.fillStyle = c1; if (r.hue % 3 === 0) { for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; g.fillRect(r.x + Math.cos(a) * r.R * 0.3 - 4, r.y + Math.sin(a) * r.R * 0.3 - 4, 8, 8); } } else circle(g, r.x, r.y, r.R * 0.25); },
  dice(g, r) { const s = r.R * 1.45; g.save(); g.translate(r.x, r.y); g.rotate(r.hue * 0.7); g.fillStyle = 'rgba(0,0,0,.25)'; rr(g, -s / 2 + 5, -s / 2 + 7, s, s, s * 0.18); g.fillStyle = r.hue % 2 ? '#f2f2ea' : '#e8323c'; rr(g, -s / 2, -s / 2, s, s, s * 0.18); g.fillStyle = r.hue % 2 ? '#1a1a1e' : '#ffffff'; const n = r.hue % 6 + 1, p = s * 0.26, P = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] }[n]; for (const [a, b] of P) circle(g, a * p, b * p, s * 0.08); g.restore(); },
  domino(g, r) { const L = r.R * 2, W = r.R; g.save(); g.translate(r.x, r.y); g.rotate(r.hue * 0.6); g.fillStyle = 'rgba(0,0,0,.25)'; rr(g, -L / 2 + 5, -W / 2 + 7, L, W, 6); g.fillStyle = '#f6f2e6'; rr(g, -L / 2, -W / 2, L, W, 6); g.fillStyle = '#1a1a1e'; g.fillRect(-1, -W / 2 + 4, 2, W - 8); for (const sx of [-1, 1]) { const n = (r.hue * (sx > 0 ? 3 : 1)) % 4 + 1; for (let i = 0; i < n; i++) circle(g, sx * L / 4 + (i % 2 - 0.5) * W * 0.3 * (n > 1), (Math.floor(i / 2) - 0.5) * W * 0.3 * (n > 2), W * 0.08); } g.restore(); },
  checker(g, r) { const c = r.hue % 2 ? '#e8323c' : '#1a1a1e'; g.fillStyle = 'rgba(0,0,0,.25)'; circle(g, r.x + 5, r.y + 7, r.R); g.fillStyle = c; circle(g, r.x, r.y, r.R); g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = 2; for (const k of [0.75, 0.5]) { g.beginPath(); g.arc(r.x, r.y, r.R * k, 0, 7); g.stroke(); } if (r.hue % 4 === 0) { g.fillStyle = '#ffd23a'; g.beginPath(); for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * 2 * Math.PI / 5; g.lineTo(r.x + Math.cos(a) * r.R * 0.3, r.y + Math.sin(a) * r.R * 0.3); } g.fill(); } },
  card(g, r) { const W = r.R * 1.3, H = r.R * 1.8; g.save(); g.translate(r.x, r.y); g.rotate((r.hue - 2) * 0.3); g.fillStyle = 'rgba(0,0,0,.25)'; rr(g, -W / 2 + 5, -H / 2 + 7, W, H, 6); g.fillStyle = '#ffffff'; rr(g, -W / 2, -H / 2, W, H, 6); const red = r.hue % 2 === 0; g.fillStyle = red ? '#e8323c' : '#1a1a1e'; const s = r.R * 0.35; if (r.hue % 4 === 0) { circle(g, -s * 0.5, -s * 0.2, s * 0.55); circle(g, s * 0.5, -s * 0.2, s * 0.55); g.beginPath(); g.moveTo(-s, 0); g.lineTo(0, s * 1.1); g.lineTo(s, 0); g.fill(); } else if (r.hue % 4 === 2) { g.beginPath(); g.moveTo(0, -s); g.lineTo(s * 0.8, 0); g.lineTo(0, s); g.lineTo(-s * 0.8, 0); g.fill(); } else { circle(g, 0, -s * 0.4, s * 0.45); circle(g, -s * 0.45, s * 0.15, s * 0.45); circle(g, s * 0.45, s * 0.15, s * 0.45); g.fillRect(-2, 0, 4, s); } g.restore(); },
  marble(g, r) { g.fillStyle = 'rgba(0,0,0,.25)'; circle(g, r.x + 6, r.y + 8, r.R); const c = ['#5ac8ff', '#ff5a8a', '#7aff5a', '#ffd23a', '#c88aff'][r.hue % 5]; const gr = g.createRadialGradient(r.x - r.R * 0.3, r.y - r.R * 0.3, r.R * 0.1, r.x, r.y, r.R); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.35, c); gr.addColorStop(1, 'rgba(20,30,60,.9)'); g.fillStyle = gr; circle(g, r.x, r.y, r.R); g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = r.R * 0.12; g.beginPath(); g.arc(r.x, r.y, r.R * 0.55, r.hue, r.hue + 2.4); g.stroke(); },
  puzzle(g, r) { const s = r.R * 0.75; g.save(); g.translate(r.x, r.y); g.rotate(r.hue * 0.5); const c = ['#5a8aff', '#ff8a5a', '#7ac85a', '#ffd23a', '#c88aff'][r.hue % 5]; for (const [col, dx, dy] of [['rgba(0,0,0,.25)', 5, 7], [c, 0, 0]]) { g.fillStyle = col; g.fillRect(-s + dx, -s + dy, s * 2, s * 2); circle(g, dx, -s + dy, s * 0.42); circle(g, s + dx, dy, s * 0.42); } g.fillStyle = 'rgba(0,0,0,.18)'; circle(g, -s, 0, s * 0.42); circle(g, 0, s, s * 0.42); g.restore(); },
  tile(g, r) { const s = r.R * 1.4; g.save(); g.translate(r.x, r.y); g.rotate((r.hue - 2) * 0.25); g.fillStyle = 'rgba(0,0,0,.25)'; rr(g, -s / 2 + 5, -s / 2 + 7, s, s, 5); g.fillStyle = '#f2dca0'; rr(g, -s / 2, -s / 2, s, s, 5); g.fillStyle = '#3a2a1a'; g.font = `bold ${Math.round(s * 0.6)}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('BOATRCK'[r.hue % 7], 0, 0); g.font = `${Math.round(s * 0.2)}px sans-serif`; g.fillText(String(r.hue % 5 + 1), s * 0.32, s * 0.32); g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.restore(); },
  statue(g, r) { g.fillStyle = 'rgba(0,0,0,.25)'; circle(g, r.x + 6, r.y + 8, r.R); g.fillStyle = '#9a9a92'; circle(g, r.x, r.y, r.R); g.fillStyle = '#b8b8b0'; ell(g, r.x, r.y + r.R * 0.15, r.R * 0.7, r.R * 0.45); circle(g, r.x, r.y - r.R * 0.3, r.R * 0.32); g.fillStyle = 'rgba(80,80,74,.6)'; circle(g, r.x - r.R * 0.1, r.y - r.R * 0.32, r.R * 0.06); circle(g, r.x + r.R * 0.1, r.y - r.R * 0.32, r.R * 0.06); g.strokeStyle = 'rgba(90,120,80,.5)'; g.lineWidth = 2; g.beginPath(); g.arc(r.x, r.y, r.R * 0.9, r.hue, r.hue + 1.4); g.stroke(); },
  cell(g, r, t) { const w = 1 + Math.sin(t * 2 + r.hue) * 0.06; g.fillStyle = ['rgba(120,255,140,.45)', 'rgba(255,140,200,.45)', 'rgba(140,200,255,.45)', 'rgba(255,220,120,.45)'][r.hue % 4]; ell(g, r.x, r.y, r.R * w, r.R / w, r.hue); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 3; g.beginPath(); g.ellipse(r.x, r.y, r.R * w, r.R / w, r.hue, 0, 7); g.stroke(); g.fillStyle = 'rgba(80,40,120,.55)'; circle(g, r.x + r.R * 0.2, r.y - r.R * 0.1, r.R * 0.3); g.fillStyle = 'rgba(255,255,255,.5)'; circle(g, r.x - r.R * 0.4, r.y + r.R * 0.3, r.R * 0.1); circle(g, r.x - r.R * 0.2, r.y + r.R * 0.45, r.R * 0.07); },
  diatom(g, r, t) { g.fillStyle = 'rgba(0,0,0,.18)'; circle(g, r.x + 5, r.y + 6, r.R); g.fillStyle = 'rgba(200,240,255,.7)'; g.save(); g.translate(r.x, r.y); g.rotate(r.hue + t * 0.1); const n = 6 + r.hue % 4; g.beginPath(); for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; g.lineTo(Math.cos(a) * r.R, Math.sin(a) * r.R); } g.closePath(); g.fill(); g.strokeStyle = 'rgba(60,120,160,.6)'; g.lineWidth = 1.5; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * r.R, Math.sin(a) * r.R); g.stroke(); } g.beginPath(); g.arc(0, 0, r.R * 0.4, 0, 7); g.stroke(); g.restore(); },
  pin(g, r) { g.fillStyle = 'rgba(0,0,0,.25)'; circle(g, r.x + 6, r.y + 8, r.R * 0.8); g.fillStyle = '#f6f2e6'; circle(g, r.x, r.y, r.R * 0.75); g.strokeStyle = '#e8323c'; g.lineWidth = r.R * 0.14; g.beginPath(); g.arc(r.x, r.y, r.R * 0.5, 0, 7); g.stroke(); g.fillStyle = '#ffffff'; circle(g, r.x, r.y, r.R * 0.3); },
  puck(g, r) { g.fillStyle = 'rgba(0,0,0,.25)'; circle(g, r.x + 5, r.y + 7, r.R); g.fillStyle = '#1a1a1e'; circle(g, r.x, r.y, r.R); g.strokeStyle = '#3a3a42'; g.lineWidth = 3; g.beginPath(); g.arc(r.x, r.y, r.R * 0.75, 0, 7); g.stroke(); g.fillStyle = 'rgba(255,255,255,.15)'; ell(g, r.x - r.R * 0.3, r.y - r.R * 0.3, r.R * 0.4, r.R * 0.2); },
};

/* ---------- bank scenery ---------- */
export const Z_DECOR = {
  building(g, x, y, r, c, h) { const W = r * (1.2 + h * 0.6), H = r * (1 + (h * 7 % 1) * 0.6); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x - W / 2 + 8, y - H / 2 + 10, W, H); g.fillStyle = ['#8a8e96', '#a89880', '#6a7a8a', '#b8a090', '#7a6a6a'][Math.floor(h * 5)]; g.fillRect(x - W / 2, y - H / 2, W, H); g.fillStyle = 'rgba(0,0,0,.15)'; g.fillRect(x - W / 2, y - H / 2, W, 4); g.fillStyle = '#c8ccd4'; g.fillRect(x - W * 0.3, y - H * 0.25, W * 0.18, H * 0.18); g.fillRect(x + W * 0.05, y + H * 0.05, W * 0.22, H * 0.15); g.fillStyle = c; circle(g, x + W * 0.3, y - H * 0.3, 3); },
  house(g, x, y, r, c, h) { const W = r * 1.4, H = r * 1.1; g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(x - W / 2 + 6, y - H / 2 + 8, W, H); const roof = ['#c84a3a', '#5a5e66', '#8a5a3a', '#3a5a8a'][Math.floor(h * 4)]; g.fillStyle = roof; g.beginPath(); g.moveTo(x - W / 2, y - H / 2); g.lineTo(x + W / 2, y - H / 2); g.lineTo(x + W / 2, y); g.lineTo(x - W / 2, y); g.fill(); g.fillStyle = shadeHex(roof); g.beginPath(); g.moveTo(x - W / 2, y); g.lineTo(x + W / 2, y); g.lineTo(x + W / 2, y + H / 2); g.lineTo(x - W / 2, y + H / 2); g.fill(); g.fillStyle = '#6a4a3a'; g.fillRect(x + W * 0.25, y - H * 0.4, 6, 8); if (h > 0.5) { g.fillStyle = c; circle(g, x - W * 0.7, y + H * 0.4, r * 0.25); } },
  lantern(g, x, y, r, c, h, t) { const sw = Math.sin(t * 1.5 + h * 9) * 2; g.fillStyle = 'rgba(255,190,80,.18)'; circle(g, x + sw, y, r * 0.9); g.fillStyle = c; ell(g, x + sw, y, r * 0.38, r * 0.48); g.fillStyle = 'rgba(255,240,180,.7)'; ell(g, x + sw, y, r * 0.2, r * 0.3); g.fillStyle = '#3a1a1a'; g.fillRect(x + sw - r * 0.22, y - r * 0.52, r * 0.44, 3); g.fillRect(x + sw - r * 0.22, y + r * 0.46, r * 0.44, 3); g.strokeStyle = '#ffd23a'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x + sw, y + r * 0.5); g.lineTo(x + sw, y + r * 0.8); g.stroke(); },
  stall(g, x, y, r, c, h, t, c2) { g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(x - r * 0.7 + 6, y - r * 0.5 + 8, r * 1.4, r); for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#ffffff' : (h > 0.5 ? c : c2 || c); g.fillRect(x - r * 0.7 + i * r * 1.4 / 6, y - r * 0.5, r * 1.4 / 6 + 0.5, r * 0.6); } g.fillStyle = '#8a5a2a'; g.fillRect(x - r * 0.7, y + r * 0.1, r * 1.4, r * 0.35); for (let i = 0; i < 4; i++) { g.fillStyle = ['#e8323c', '#ffd23a', '#7ac85a', '#ff8a1a'][(i + Math.floor(h * 4)) % 4]; circle(g, x - r * 0.5 + i * r * 0.32, y + r * 0.27, r * 0.11); } },
  toadstool(g, x, y, r, c, h) { shadow(g, x, y, r * 0.7, r * 0.4); g.fillStyle = '#f2ecd8'; g.fillRect(x - r * 0.15, y - r * 0.1, r * 0.3, r * 0.55); g.fillStyle = c; g.beginPath(); g.arc(x, y - r * 0.1, r * 0.6, Math.PI, 0); g.fill(); g.fillStyle = '#ffffff'; for (const [dx, dy] of [[-0.3, -0.3], [0.15, -0.45], [0.35, -0.2]]) circle(g, x + dx * r, y + dy * r, r * 0.09); if (h > 0.5) { g.fillStyle = '#6a4a2a'; g.beginPath(); g.arc(x, y + r * 0.42, r * 0.09, Math.PI, 0); g.fill(); } },
  beanstalk(g, x, y, r, c, h, t) { g.strokeStyle = '#3a8a2a'; g.lineWidth = r * 0.16; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y + r * 0.6); for (let i = 1; i <= 6; i++) g.lineTo(x + Math.sin(i * 1.3 + h * 6 + t * 0.5) * r * 0.25, y + r * 0.6 - i * r * 0.3); g.stroke(); g.fillStyle = c; for (let i = 1; i < 6; i++) { const yy = y + r * 0.6 - i * r * 0.3, s = i % 2 ? 1 : -1; ell(g, x + s * r * 0.3, yy, r * 0.28, r * 0.12, s * 0.5); } },
  gingerhouse(g, x, y, r, c, h) { const W = r * 1.3, H = r; g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(x - W / 2 + 6, y - H / 2 + 8, W, H); g.fillStyle = '#b87a4a'; g.fillRect(x - W / 2, y - H / 2, W, H); g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(x - W / 2 - 3, y - H / 2); g.lineTo(x, y - H); g.lineTo(x + W / 2 + 3, y - H / 2); g.fill(); g.fillStyle = c; for (let i = 0; i < 4; i++) circle(g, x - W * 0.35 + i * W * 0.23, y - H * 0.45, 3); g.fillStyle = ['#e8323c', '#7ac85a', '#ffd23a'][Math.floor(h * 3)]; g.fillRect(x - 5, y + H * 0.1, 10, H * 0.4); },
  fairycastle(g, x, y, r, c, h) { shadow(g, x, y, r, r * 0.5); g.fillStyle = '#f2e6f2'; g.fillRect(x - r * 0.6, y - r * 0.2, r * 1.2, r * 0.6); for (const dx of [-0.6, 0, 0.6]) { const H = dx === 0 ? 0.9 : 0.6; g.fillStyle = '#f6eef6'; g.fillRect(x + dx * r - r * 0.16, y - r * H, r * 0.32, r * H + r * 0.3); g.fillStyle = c; g.beginPath(); g.moveTo(x + dx * r - r * 0.22, y - r * H); g.lineTo(x + dx * r, y - r * H - r * 0.4); g.lineTo(x + dx * r + r * 0.22, y - r * H); g.fill(); } g.fillStyle = '#8a6ab8'; g.beginPath(); g.arc(x, y + r * 0.4, r * 0.12, Math.PI, 0); g.fill(); },
  boardpiece(g, x, y, r, c, h) { shadow(g, x, y, r * 0.6, r * 0.35); if (h < 0.5) { const w = h < 0.25; g.fillStyle = w ? '#f2f2ea' : '#2a2a2e'; ell(g, x, y + r * 0.3, r * 0.5, r * 0.2); g.fillRect(x - r * 0.2, y - r * 0.4, r * 0.4, r * 0.7); circle(g, x, y - r * 0.5, r * 0.28); } else { const s = r * 0.8; g.fillStyle = c; rr(g, x - s / 2, y - s / 2, s, s, s * 0.18); g.fillStyle = '#ffffff'; for (const [a, b] of [[-1, -1], [1, 1], [0, 0]]) circle(g, x + a * s * 0.26, y + b * s * 0.26, s * 0.08); } },
  giantgrass(g, x, y, r, c, h, t) { g.strokeStyle = c; g.lineCap = 'round'; for (let i = 0; i < 4; i++) { const bx = x + (i - 1.5) * r * 0.3, sw = Math.sin(t * 0.8 + h * 6 + i) * r * 0.1; g.lineWidth = r * 0.18; g.beginPath(); g.moveTo(bx, y + r * 0.5); g.quadraticCurveTo(bx + sw, y - r * 0.2, bx + sw * 2 + (i - 1.5) * r * 0.15, y - r * (0.9 + (i % 2) * 0.4)); g.stroke(); } },
  giantflower(g, x, y, r, c, h, t) { g.strokeStyle = '#3a8a2a'; g.lineWidth = r * 0.12; g.beginPath(); g.moveTo(x, y + r * 0.6); g.lineTo(x, y); g.stroke(); const cs = [c, '#ffffff', '#ffd23a', '#c88aff']; g.fillStyle = cs[Math.floor(h * 4)]; for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + t * 0.1; ell(g, x + Math.cos(a) * r * 0.35, y + Math.sin(a) * r * 0.35, r * 0.25, r * 0.12, a); } g.fillStyle = '#ffb21a'; circle(g, x, y, r * 0.2); },
  hedge(g, x, y, r, c) { g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x - r * 0.7 + 6, y - r * 0.5 + 8, r * 1.4, r); g.fillStyle = c; g.fillRect(x - r * 0.7, y - r * 0.5, r * 1.4, r); g.fillStyle = shadeHex(c); for (let i = 0; i < 6; i++) circle(g, x - r * 0.55 + (i % 3) * r * 0.55, y - r * 0.25 + Math.floor(i / 3) * r * 0.5, r * 0.18); },
  balloon(g, x, y, r, c, h, t) { const b = Math.sin(t + h * 9) * 3; g.fillStyle = 'rgba(0,0,0,.12)'; ell(g, x + r * 0.5, y + r * 0.6, r * 0.5, r * 0.25); const cs = [c, '#ffd23a', '#5ab8ff', '#7ac85a', '#ff8a1a']; for (let i = 0; i < 6; i++) { g.fillStyle = cs[(i + Math.floor(h * 5)) % 5]; g.beginPath(); g.moveTo(x, y + b); g.arc(x, y + b, r * 0.6, i / 6 * Math.PI * 2, (i + 1) / 6 * Math.PI * 2); g.fill(); } g.fillStyle = '#8a5a2a'; g.fillRect(x - 4, y + b - 4, 8, 8); },
  microbe(g, x, y, r, c, h, t) { for (let i = 0; i < 3; i++) { const bx = x + Math.cos(i * 2.1 + h * 6) * r * 0.5 + Math.sin(t + i) * 3, by = y + Math.sin(i * 2.1 + h * 6) * r * 0.4, s = r * (0.22 + (i === 0) * 0.15); g.fillStyle = 'rgba(255,255,255,.18)'; circle(g, bx, by, s * 1.25); g.fillStyle = c; g.globalAlpha = 0.6; circle(g, bx, by, s); g.globalAlpha = 1; g.fillStyle = 'rgba(40,20,60,.4)'; circle(g, bx + s * 0.2, by - s * 0.1, s * 0.35); } },
  flag(g, x, y, r, c, h, t) { shadow(g, x, y, r * 0.4, r * 0.2); if (h > 0.6) { g.fillStyle = '#e8e0c0'; ell(g, x, y, r * 0.7, r * 0.45); } g.fillStyle = '#1a1a1e'; circle(g, x, y, 3); g.strokeStyle = '#f2f2ea'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - r * 1.1); g.stroke(); const w = Math.sin(t * 4 + h * 9) * 3; g.fillStyle = c; g.beginPath(); g.moveTo(x, y - r * 1.1); g.lineTo(x + r * 0.6, y - r * 0.95 + w); g.lineTo(x, y - r * 0.8); g.fill(); },
};
function shadeHex(c) { const n = parseInt(c.slice(1), 16), f = 0.78; return `rgb(${(n >> 16) * f | 0},${((n >> 8) & 255) * f | 0},${(n & 255) * f | 0})`; }

/* ---------- ground textures (drawn once into a repeating tile) ---------- */
export function zGroundTile(kind, g, TILE, hsh, wrap) {
  const base = { road: '#4a4e56', wetroad: '#3a4048', snowroad: '#5a626a', sandroad: '#4a4a4e', cobble: '#7a7068', lane: '#c8945a', turf: '#4aa83a', dirt: '#8a6a44' }[kind];
  if (!base) return false;
  g.fillStyle = base; g.fillRect(0, 0, TILE, TILE);
  if (kind === 'cobble') {
    for (let row = 0; row < TILE / 20; row++) for (let col = 0; col < TILE / 26 + 1; col++) {
      const x = col * 26 + (row % 2) * 13, y = row * 20, h = hsh(row * 31 + col);
      g.fillStyle = `rgb(${110 + h * 40 | 0},${100 + h * 36 | 0},${92 + h * 30 | 0})`; g.beginPath(); g.roundRect(x - 12, y + 1, 23, 17, 6); g.fill();
    }
    return true;
  }
  if (kind === 'lane') { for (let i = 0; i < TILE / 16; i++) { g.fillStyle = i % 2 ? '#c08a50' : '#d09a60'; g.fillRect(0, i * 16, TILE, 15); } for (let i = 0; i < 4; i++) { g.fillStyle = 'rgba(80,40,10,.25)'; g.fillRect(hsh(i * 7) * TILE, 0, 2, TILE); } return true; }
  if (kind === 'turf') { for (let i = 0; i < TILE / 40; i++) { g.fillStyle = i % 2 ? '#52b042' : '#44a034'; g.fillRect(i * 40, 0, 40, TILE); } return true; }
  if (kind === 'dirt') { for (let i = 0; i < 40; i++) { const x = hsh(i * 3.1) * TILE, y = hsh(i * 5.7) * TILE, h = hsh(i * 13.7); wrap(x, y, (x, y) => { g.fillStyle = h > 0.5 ? '#6a5034' : '#a08458'; g.beginPath(); g.arc(x, y, 2 + h * 4, 0, 7); g.fill(); }); } return true; }
  // asphalt: speckles, cracks and the odd manhole cover
  for (let i = 0; i < 260; i++) { const x = hsh(i * 3.1 + 1) * TILE, y = hsh(i * 5.7 + 2) * TILE; g.fillStyle = hsh(i * 9.3) > 0.5 ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.12)'; g.fillRect(x, y, 2, 2); }
  g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 1.2;
  for (let i = 0; i < 3; i++) { const x = hsh(i * 11.3) * TILE, y = hsh(i * 17.9) * TILE; wrap(x, y, (x, y) => { g.beginPath(); g.moveTo(x, y); g.lineTo(x + 14, y + 6); g.lineTo(x + 20, y + 18); g.moveTo(x + 14, y + 6); g.lineTo(x + 26, y + 2); g.stroke(); }); }
  wrap(TILE * 0.7, TILE * 0.3, (x, y) => { g.fillStyle = '#3a3e46'; g.beginPath(); g.arc(x, y, 14, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 1; for (let k = -8; k <= 8; k += 4) { g.beginPath(); g.moveTo(x - 10, y + k); g.lineTo(x + 10, y + k); g.stroke(); } });
  if (kind === 'wetroad') for (let i = 0; i < 6; i++) { const x = hsh(i * 7.7 + 3) * TILE, y = hsh(i * 2.3 + 5) * TILE; wrap(x, y, (x, y) => { g.fillStyle = 'rgba(140,180,220,.25)'; g.beginPath(); g.ellipse(x, y, 30, 12, 0.2, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.ellipse(x - 8, y - 3, 10, 3, 0.2, 0, 7); g.fill(); }); }
  if (kind === 'snowroad') for (let i = 0; i < 10; i++) { const x = hsh(i * 7.7 + 4) * TILE, y = hsh(i * 2.3 + 6) * TILE; wrap(x, y, (x, y) => { g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.ellipse(x, y, 24 + hsh(i) * 20, 8, 0, 0, 7); g.fill(); }); }
  if (kind === 'sandroad') for (let i = 0; i < 8; i++) { const x = hsh(i * 7.7 + 5) * TILE, y = hsh(i * 2.3 + 7) * TILE; wrap(x, y, (x, y) => { g.fillStyle = 'rgba(230,200,130,.5)'; g.beginPath(); g.ellipse(x, y, 34, 9, 0.1, 0, 7); g.fill(); }); }
  return true;
}

// Road markings for city stages: a dashed centre line, edge lines and the odd zebra crossing
export function drawRoadMarks(g, x0, x1, a, b, dark) {
  const lo = Math.max(x0, a), hi = Math.min(x1, b);
  if (hi <= lo) return;
  g.lineCap = 'butt';
  g.strokeStyle = 'rgba(245,245,235,.75)'; g.lineWidth = 4;
  for (const off of [34, -34]) { g.beginPath(); for (let x = lo; x <= hi + 40; x += 40) { const y = off > 0 ? topBank(x) + off : bottomBank(x) + off; x === lo ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke(); }
  g.strokeStyle = dark ? 'rgba(255,220,80,.85)' : '#ffd23a'; g.lineWidth = 5;
  for (let x = Math.floor(lo / 90) * 90; x < hi; x += 90) { g.beginPath(); g.moveTo(x, centerY(x)); g.lineTo(x + 46, centerY(x + 46)); g.stroke(); }
  g.fillStyle = 'rgba(245,245,235,.8)';
  for (let x = Math.ceil(lo / 1500) * 1500; x < hi; x += 1500) { const top = topBank(x) + 44, bot = bottomBank(x) - 44; for (let y = top; y < bot; y += 34) g.fillRect(x - 32, y, 64, 17); }
}
