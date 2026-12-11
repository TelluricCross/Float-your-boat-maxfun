// The Candy Factory stage (theme 'candy'): a chocolate river through a candy factory, with candy-cane pipes and
// smokestacks puffing pink steam, lollipop trees and gumdrop bushes on the banks, and the Gingerbread Foreman:
// a giant gingerbread worker in a hard hat who stomps along the bank keeping pace with your boat and lobs giant
// gumdrops at it (red warning ring first). Three cannon hits send him off on his break. A foghorn makes him flinch.
import { HAZARDS } from '../config.js';
import { topBank, bottomBank, centerY, halfWidth, stageSpan } from '../world/river.js';
import { lob } from './monsters.js';
import { sfx } from '../audio/sound.js';
import { rand } from '../util.js';

export const FOREMAN = { every: 3.2, flight: 1.5, dmg: 42, rad: 54, spread: 70, speed: 520, lead: 320, range: 1300 };
const GUM = ['#ff4f8b', '#7fd3ff', '#ffd23f', '#9b6bff', '#5fe0a0'];
const circle = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };

export function spawnForeman(w, x) {
  const side = Math.random() < 0.5 ? -1 : 1;
  w.foremen.push({ x, side, y: (side < 0 ? topBank(x) : bottomBank(x)) - side * 110, state: 'wait', t: 0, cool: 1.8, arm: 0, step: rand(0, 6), shot: 0, flash: 0 });
}

export function updateForemen(run, dt, api) {
  const boat = run.boat, live = !run.over && boat.blocks.length && !boat.lift && !boat.fall;
  for (const f of run.world.foremen) {
    f.t += dt; f.arm = Math.max(0, f.arm - dt * 1.4); if (f.flash > 0) f.flash -= dt;
    const edge = x => (f.side < 0 ? topBank(x) : bottomBank(x)) - f.side * 110; // wading in the chocolate, just off the bank
    if (f.state === 'wait') {
      if (live && boat.x > f.x - FOREMAN.range) { f.state = 'walk'; sfx.robot?.(f.x, f.y); api.toast('The Gingerbread Foreman clocks in!'); }
      continue;
    }
    if (f.state === 'leave') { f.y += f.side * 160 * dt; f.step += dt * 8; if (f.t > 999 + 3 || f.left > 3) f.gone = true; f.left = (f.left || 0) + dt; continue; }
    // keep pace with the boat along his bank, inside his own stage
    const span = f.fence || stageSpan(f.x);
    if (boat.x > span.b + 150) { f.state = 'leave'; continue; }
    const tx = Math.max(span.a, Math.min(span.b, boat.x + FOREMAN.lead)), dx = tx - f.x;
    const mv = Math.sign(dx) * Math.min(Math.abs(dx), FOREMAN.speed * dt);
    f.x += mv; f.step += Math.abs(mv) * 0.04 + dt * 0.5; f.y = edge(f.x);
    if (!live || Math.abs(f.x - boat.x) > FOREMAN.range) continue;
    if ((f.cool -= dt) <= 0) {
      f.cool = FOREMAN.every * rand(0.8, 1.2); f.arm = 1;
      lob(run, 'gumdrop', f.x, f.y - 60, FOREMAN.flight, FOREMAN.dmg, FOREMAN.rad, FOREMAN.spread, { color: GUM[Math.floor(Math.random() * GUM.length)] });
      sfx.catapult?.(f.x, f.y);
    }
  }
  run.world.foremen = run.world.foremen.filter(f => !f.gone);
}

/* ---------- drawing ---------- */
// The Foreman, seen from the front (like the other giants): a big gingerbread cookie with icing trim, gumdrop
// buttons, a yellow hard hat and a candy-cane wrench. He waves the wrench when he throws.
export function drawForeman(g, f, t) {
  if (f.state === 'wait') return;
  const bob = Math.abs(Math.sin(f.step * 2)) * 6, k = 1.5, swing = Math.sin(f.step * 2);
  g.save(); g.translate(f.x, f.y);
  g.fillStyle = 'rgba(40,15,5,.35)'; g.beginPath(); g.ellipse(10, 30, 70, 20, 0, 0, 7); g.fill();
  g.strokeStyle = 'rgba(255,225,190,.35)'; g.lineWidth = 3; for (const k of [0, 1]) { const q = (t * 0.8 + k * 0.5) % 1; g.globalAlpha = 1 - q; g.beginPath(); g.ellipse(0, 50, 40 + q * 40, 10 + q * 8, 0, 0, 7); g.stroke(); } g.globalAlpha = 1; // chocolate ripples round his boots
  g.translate(0, -bob); g.scale(k, k);
  const body = f.flash > 0 ? '#e9a46a' : '#b8682e', dark = '#8a4a1c', icing = '#fff8ee';
  g.lineCap = 'round'; g.lineJoin = 'round';
  // legs
  g.strokeStyle = body; g.lineWidth = 20;
  g.beginPath(); g.moveTo(-14, 0); g.lineTo(-20 - swing * 6, 34); g.moveTo(14, 0); g.lineTo(20 + swing * 6, 34); g.stroke();
  // arms: the right one holds the wrench up high when throwing
  const up = f.arm;
  g.beginPath(); g.moveTo(-26, -34); g.lineTo(-48, -14 + swing * 4);
  g.moveTo(26, -34); g.lineTo(46, -34 - up * 30); g.stroke();
  // body
  g.fillStyle = body; g.beginPath(); g.roundRect(-30, -50, 60, 58, 22); g.fill();
  // head
  circle(g, 0, -72, 26);
  // icing trim
  g.strokeStyle = icing; g.lineWidth = 3;
  const zig = (x0, y0, x1, y1) => { g.beginPath(); for (let i = 0; i <= 6; i++) { const q = i / 6; g.lineTo(x0 + (x1 - x0) * q + (i % 2 ? 3 : -3) * (y1 !== y0 ? 1 : 0), y0 + (y1 - y0) * q + (i % 2 ? 3 : -3) * (y1 === y0 ? 1 : 0)); } g.stroke(); };
  zig(-46, -18, -34, -30); zig(32, -38, 42, -30 - up * 26); zig(-22, 28, -16, 20); zig(22, 28, 16, 20);
  // gumdrop buttons
  [['#ff4f8b', -34], ['#5fe0a0', -20], ['#ffd23f', -6]].forEach(([c, y]) => { g.fillStyle = c; g.beginPath(); g.arc(0, y, 6, Math.PI, 0); g.lineTo(6, y + 3); g.lineTo(-6, y + 3); g.fill(); });
  // face
  g.fillStyle = '#2a1408'; circle(g, -9, -75, 3.5); circle(g, 9, -75, 3.5);
  g.strokeStyle = icing; g.lineWidth = 3; g.beginPath(); g.arc(0, -68, 10, 0.2, Math.PI - 0.2); g.stroke();
  g.fillStyle = '#ff8aa8'; circle(g, -16, -66, 3.5); circle(g, 16, -66, 3.5);
  // hard hat
  g.fillStyle = '#ffc61a'; g.beginPath(); g.arc(0, -86, 24, Math.PI, 0); g.fill();
  g.fillRect(-32, -88, 64, 6);
  g.fillStyle = '#e0a400'; g.fillRect(-3, -110, 6, 22);
  // candy-cane wrench in the raised hand
  g.save(); g.translate(46, -34 - up * 30); g.rotate(-0.5 - up * 0.9);
  for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#ffffff' : '#e8323c'; g.fillRect(-4, -i * 7 - 7, 8, 7); }
  g.fillStyle = '#c9ced6'; g.beginPath(); g.arc(0, -48, 10, 0, 7); g.fill();
  g.fillStyle = '#8a929e'; g.fillRect(-3, -58, 6, 8); // the wrench's jaw
  g.restore();
  g.restore();
  if (f.shot) { // a little health bar once he's been hit
    g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(f.x - 30, f.y - 190, 60, 6);
    g.fillStyle = '#ff6b4a'; g.fillRect(f.x - 30, f.y - 190, 60 * (1 - f.shot / 3), 6);
  }
}

// A giant gumdrop flying in an arc (from drawLob)
export function drawGumdrop(g, x, y, h, l, t) {
  g.save(); g.translate(x, y - h); g.rotate(Math.sin(t * 5 + l.spin) * 0.3);
  const c = l.color || '#ff4f8b';
  g.fillStyle = c; g.beginPath(); g.arc(0, 4, 17, Math.PI, 0); g.quadraticCurveTo(17, 12, 0, 12); g.quadraticCurveTo(-17, 12, -17, 4); g.fill();
  g.fillStyle = 'rgba(255,255,255,.55)'; for (const [a, b] of [[-7, -4], [4, -8], [8, 2], [-2, 4], [-10, 6]]) { g.beginPath(); g.arc(a, b, 1.6, 0, 7); g.fill(); }
  g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(-6, -4, 5, 3, -0.6, 0, 7); g.fill();
  g.restore();
}

// Bank decorations: lollipop trees, gumdrop bushes and candy-cane smokestacks puffing pink steam
export function candyDecor(g, x, y, r, c, h, t) {
  if (h >= 0.62 && h < 0.8) return crewOnBank(g, x, y, r, h, t); // the Gingerbread Crew at work
  if (h < 0.5) { // lollipop tree
    g.fillStyle = 'rgba(120,0,60,.18)'; g.beginPath(); g.ellipse(x + 10, y + 12, r * 1.1, r * 0.6, 0, 0, 7); g.fill();
    g.strokeStyle = '#fff6f0'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y + r * 1.2); g.lineTo(x, y); g.stroke();
    g.fillStyle = GUM[Math.floor(h * 9) % 5]; circle(g, x, y - r * 0.2, r * 1.05);
    g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 3;
    g.beginPath(); for (let a = 0; a < 12; a += 0.3) g.lineTo(x + Math.cos(a + h * 6) * a / 12 * r, y - r * 0.2 + Math.sin(a + h * 6) * a / 12 * r); g.stroke();
  } else if (h < 0.62) { // gumdrop bush
    for (let i = 0; i < 3; i++) {
      const gx = x + (i - 1) * r * 0.75, gy = y + (i === 1 ? -r * 0.3 : 0), rr = r * (i === 1 ? 0.75 : 0.6);
      g.fillStyle = 'rgba(120,0,60,.15)'; g.beginPath(); g.ellipse(gx + 4, gy + rr * 0.5, rr, rr * 0.4, 0, 0, 7); g.fill();
      g.fillStyle = GUM[(Math.floor(h * 13) + i) % 5]; g.beginPath(); g.arc(gx, gy, rr, Math.PI, 0); g.quadraticCurveTo(gx + rr, gy + rr * 0.45, gx, gy + rr * 0.45); g.quadraticCurveTo(gx - rr, gy + rr * 0.45, gx - rr, gy); g.fill();
      g.fillStyle = 'rgba(255,255,255,.5)'; circle(g, gx - rr * 0.35, gy - rr * 0.35, rr * 0.15);
    }
  } else { // candy-cane smokestack with a pipe, puffing pink steam
    const W = r * 0.9, Hh = r * 2.2;
    g.fillStyle = 'rgba(80,0,40,.2)'; g.fillRect(x - W / 2 + 8, y - Hh + 10, W, Hh);
    for (let i = 0; i < 7; i++) { g.fillStyle = i % 2 ? '#ffffff' : '#e8323c'; g.fillRect(x - W / 2, y - Hh + i * Hh / 7, W, Hh / 7 + 0.5); }
    g.fillStyle = '#c82a34'; g.fillRect(x - W / 2 - 4, y - Hh - 6, W + 8, 8);
    // a striped pipe running off to the side
    for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#ffffff' : '#e8323c'; g.fillRect(x + W / 2 + i * 9, y - r * 0.6, 9, 10); }
    for (let i = 0; i < 4; i++) { // steam puffs
      const k = ((t * 0.5 + h * 7 + i * 0.25) % 1), px = x + Math.sin(k * 5 + i) * 8 + k * 22, py = y - Hh - 12 - k * 60;
      g.fillStyle = `rgba(255,170,215,${0.55 * (1 - k)})`; circle(g, px, py, 7 + k * 16);
    }
  }
}

// Swirls on the chocolate river (drawn on the water, clipped to the river)
export function drawChocSwirls(g, x0, x1, y0, y1, t, a, b) {
  const lo = Math.max(x0, a), hi = Math.min(x1, b);
  if (hi <= lo) return;
  const hash = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
  g.lineCap = 'round';
  for (let i = Math.floor(lo / 150); i <= hi / 150; i++) for (let j = Math.floor(y0 / 140); j <= y1 / 140; j++) {
    const h = hash(i * 17.3 + j * 5.1); if (h < 0.45) continue;
    const x = i * 150 + h * 90, y = j * 140 + hash(i * 3.7 + j * 9.9) * 100, r = 18 + h * 26, rot = t * (h > 0.7 ? 0.6 : -0.5) + h * 9;
    g.strokeStyle = 'rgba(60,25,8,.35)'; g.lineWidth = 5;
    g.beginPath(); for (let k = 0; k < 9; k += 0.35) g.lineTo(x + Math.cos(k + rot) * k / 9 * r, y + Math.sin(k + rot) * k / 9 * r * 0.7); g.stroke();
    g.strokeStyle = 'rgba(255,225,190,.14)'; g.lineWidth = 2; g.stroke();
  }
}

/* ---------- the Gingerbread Crew: little factory workers ---------- */
// One worker, standing (seen from the front), about 30 px tall at k = 1. wave = 0..1 raises the right arm.
// Crew hats (style 0-5): hard hat, chef hat, propeller beanie, party hat, candy-striped top hat, baseball cap
const HATS = 6;
function crewHat(g, style, color, t) {
  if (style === 0) { // hard hat
    g.fillStyle = color; g.beginPath(); g.arc(0, -18, 7, Math.PI, 0); g.fill(); g.fillRect(-9.5, -19, 19, 2.5);
    g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(-1, -25, 2, 6);
  } else if (style === 1) { // chef hat
    g.fillStyle = '#ffffff'; g.fillRect(-6, -24, 12, 5);
    for (const [x, y, r] of [[-5, -27, 4.5], [0, -30, 5], [5, -27, 4.5]]) circle(g, x, y, r);
    g.strokeStyle = 'rgba(0,0,0,.12)'; g.lineWidth = 0.8; g.strokeRect(-6, -24, 12, 5);
  } else if (style === 2) { // propeller beanie, spinning
    const cols = ['#ff4f8b', '#ffd23f', '#7fd3ff', '#9b6bff'];
    for (let q = 0; q < 4; q++) { g.fillStyle = cols[q]; g.beginPath(); g.moveTo(0, -19); g.arc(0, -19, 7.5, Math.PI + q * Math.PI / 4, Math.PI + (q + 1) * Math.PI / 4); g.closePath(); g.fill(); }
    g.fillStyle = '#555'; g.fillRect(-0.6, -30, 1.2, 4);
    const sp = Math.cos(t * 18) * 7;
    g.fillStyle = '#e8323c'; g.beginPath(); g.ellipse(0, -30, Math.abs(sp) + 0.8, 1.6, 0, 0, 7); g.fill();
  } else if (style === 3) { // party hat with a pom-pom
    g.fillStyle = color; g.beginPath(); g.moveTo(-6, -19); g.lineTo(6, -19); g.lineTo(0, -34); g.closePath(); g.fill();
    g.fillStyle = '#ffffff'; for (let k = 0; k < 3; k++) circle(g, -2 + k * 2, -22 - k * 4, 1.1);
    g.fillStyle = '#ffd23f'; circle(g, 0, -35, 2.3);
  } else if (style === 4) { // candy-striped top hat
    g.fillStyle = '#2a1408'; g.fillRect(-9, -20, 18, 2.5);
    for (let k = 0; k < 4; k++) { g.fillStyle = k % 2 ? '#ffffff' : '#e8323c'; g.fillRect(-5.5, -32 + k * 3, 11, 3); }
    g.fillStyle = '#ffd23f'; g.fillRect(-5.5, -22, 11, 2);
  } else { // baseball cap, peak to the side
    g.fillStyle = color; g.beginPath(); g.arc(0, -18, 7, Math.PI, 0); g.fill();
    g.fillRect(4, -20, 8, 2.5);
    g.fillStyle = '#ffffff'; circle(g, 0, -22, 1.6);
  }
}
const HAT_COLORS = ['#ffc61a', '#ff6fae', '#7fd3ff', '#9b6bff', '#5fe0a0', '#ff8a2a'];
function crewWorker(g, k, wave, hat = '#ffc61a', style = 0, t = 0) { // style = which hat
  g.save(); g.scale(k, k); g.lineCap = 'round';
  g.strokeStyle = '#b8682e'; g.lineWidth = 6;
  g.beginPath(); g.moveTo(-4, 6); g.lineTo(-6, 15); g.moveTo(4, 6); g.lineTo(6, 15); // legs
  g.moveTo(-6, -4); g.lineTo(-12, 3); g.moveTo(6, -4); g.lineTo(12 + wave * 2, -4 - wave * 9); g.stroke(); // arms
  g.fillStyle = '#b8682e'; g.beginPath(); g.roundRect(-8, -8, 16, 16, 6); g.fill(); circle(g, 0, -14, 7.5);
  g.strokeStyle = '#fff8ee'; g.lineWidth = 1.4; g.beginPath(); g.arc(0, -12.5, 3.5, 0.3, Math.PI - 0.3); g.stroke();
  g.fillStyle = '#2a1408'; circle(g, -2.6, -15, 1.1); circle(g, 2.6, -15, 1.1);
  g.fillStyle = '#ff4f8b'; circle(g, 0, -3, 1.8); g.fillStyle = '#5fe0a0'; circle(g, 0, 2, 1.8);
  crewHat(g, style, hat, t);
  g.restore();
}
// A crew member on the bank: some wave at you, some carry a candy cane, some push a cart of gumdrops
export function crewOnBank(g, x, y, r, h, t) {
  const k = r / 14, wave = h > 0.73 ? Math.max(0, Math.sin(t * 4 + h * 30)) : 0;
  g.fillStyle = 'rgba(120,0,60,.18)'; g.beginPath(); g.ellipse(x + 3, y + 15 * k, 10 * k, 3.5 * k, 0, 0, 7); g.fill();
  if (h < 0.69) { // pushing a cart of gumdrops
    g.fillStyle = '#e8323c'; g.fillRect(x + 8 * k, y - 2 * k, 22 * k, 12 * k);
    g.fillStyle = '#ffffff'; g.fillRect(x + 8 * k, y + 2 * k, 22 * k, 3 * k);
    for (let i = 0; i < 3; i++) { g.fillStyle = GUM[(Math.floor(h * 20) + i) % 5]; circle(g, x + (12 + i * 7) * k, y - 4 * k, 3.5 * k); }
    g.fillStyle = '#3a2410'; circle(g, x + 12 * k, y + 11 * k, 2.6 * k); circle(g, x + 26 * k, y + 11 * k, 2.6 * k);
  }
  g.save(); g.translate(x, y); crewWorker(g, k, wave, HAT_COLORS[Math.floor(h * 331) % 6], Math.floor(h * 997) % HATS, t); g.restore();
  if (h >= 0.69 && h < 0.73) { // carrying a candy cane over the shoulder
    g.save(); g.translate(x - 4 * k, y - 6 * k); g.rotate(-0.9);
    for (let i = 0; i < 5; i++) { g.fillStyle = i % 2 ? '#ffffff' : '#e8323c'; g.fillRect(-2 * k, -i * 5 * k, 4 * k, 5 * k); }
    g.restore();
  }
}
// A crew member floating down the chocolate river on a candy inner tube (a critter: drifts with the current, harmless)
const TUBES = [['#ff6fae', '#ffffff'], ['#5fe0a0', '#ffffff'], ['#7fd3ff', '#ffffff'], ['#ffd23f', '#ff4f8b']];
export function drawCrewTube(g, c, t) {
  const s = c.size, [c1, c2] = TUBES[c.mood % 4];
  g.save(); g.translate(c.x, c.y); g.scale(s, s);
  g.fillStyle = 'rgba(30,10,0,.3)'; g.beginPath(); g.ellipse(2, 4, 19, 11, 0, 0, 7); g.fill();
  g.strokeStyle = 'rgba(255,230,200,.35)'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(0, 3, 21 + Math.sin(c.bob * 3) * 1.5, 12, 0, 0, 7); g.stroke(); // ripple
  // the tube: a candy ring with stripes
  g.save(); g.rotate(c.a);
  g.lineWidth = 8; g.strokeStyle = c1; g.beginPath(); g.ellipse(0, 0, 15, 10, 0, 0, 7); g.stroke();
  g.strokeStyle = c2; g.lineWidth = 8; g.setLineDash([4, 7]); g.beginPath(); g.ellipse(0, 0, 15, 10, 0, 0, 7); g.stroke(); g.setLineDash([]);
  g.restore();
  // the rider sits in the middle, waving
  const wave = Math.max(0, Math.sin(t * 3 + c.bob * 2 + c.mood));
  g.translate(0, -2); crewWorker(g, 0.6, wave, HAT_COLORS[(c.hatColor ?? 0) % 6], (c.hat ?? c.mood) % HATS, t);
  g.restore();
  if (c.pair) { // a buddy on a second tube
    drawCrewTube(g, { ...c, pair: false, hat: (c.hat ?? 0) + 3, hatColor: (c.hatColor ?? 0) + 2, x: c.x + 30 * s * Math.cos(c.a + 1.6), y: c.y + 30 * s * Math.sin(c.a + 1.6), mood: c.mood + 1 }, t);
  }
}
