// Drawings for what the supervillains throw, and the scenery of their lairs. (The villains themselves: villain34.js)

import { drawPrintShot, PRINT_DECOR } from './print-art.js';
const circle = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
const ell = (g, x, y, rx, ry, a = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, a, 0, 7); g.fill(); };
const tri = (g, ax, ay, bx, by, cx, cy) => { g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.lineTo(cx, cy); g.closePath(); g.fill(); };

// new lob kinds: a spinning horseshoe magnet, an ice shard, a sack of gold coins
export function drawSvShot(g, l, t) {
  if (l.kind === 'print') return drawPrintShot(g, l, t);
  const f = Math.min(1, l.t / l.dur), x = l.x0 + (l.tx - l.x0) * f, y = l.y0 + (l.ty - l.y0) * f, h = Math.sin(f * Math.PI) * 200;
  g.fillStyle = 'rgba(0,0,0,.25)'; ell(g, x, y, 12, 6);
  g.save(); g.translate(x, y - h); g.rotate(l.spin + t * 6);
  if (l.kind === 'magnet') {
    g.strokeStyle = '#c8242c'; g.lineWidth = 7; g.beginPath(); g.arc(0, -2, 9, Math.PI, 0, true); g.stroke();
    g.fillStyle = '#e8eef4'; g.fillRect(-12.5, -4, 7, 6); g.fillRect(5.5, -4, 7, 6);
  } else if (l.kind === 'ice') {
    g.fillStyle = '#bfe8ff'; g.beginPath(); g.moveTo(0, -16); g.lineTo(7, 0); g.lineTo(0, 16); g.lineTo(-7, 0); g.closePath(); g.fill();
    g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.moveTo(0, -14); g.lineTo(3, 0); g.lineTo(0, 4); g.closePath(); g.fill();
  } else { // coin sack
    g.rotate(-(l.spin + t * 6) * 0.8);
    g.fillStyle = '#b8862a'; ell(g, 0, 3, 11, 10); g.fillStyle = '#8a6420'; g.fillRect(-4, -9, 8, 5);
    g.fillStyle = '#ffd84a'; circle(g, -4, 2, 3); circle(g, 3, 5, 3); g.fillStyle = '#fff2a0'; circle(g, -1, -1, 2.4);
  }
  g.restore();
}

// The Shade's homing shadow orbs (its missiles)
export function drawShadowOrb(g, m, t) {
  for (let i = 0; i < m.trail.length; i++) { const p = m.trail[i], f = i / m.trail.length; g.fillStyle = `rgba(120,80,200,${f * 0.35})`; circle(g, p.x, p.y, 3 + (1 - f) * 8); }
  g.fillStyle = '#14101e'; circle(g, m.x, m.y, 9);
  g.fillStyle = '#b48cff'; g.shadowColor = '#b48cff'; g.shadowBlur = 10; circle(g, m.x, m.y, 4 + Math.sin(t * 12) * 1.2); g.shadowBlur = 0;
}

// Lair scenery for the stage banks (used through mega-art.js)
export const LAIR_DECOR = { ...PRINT_DECOR,
  // an evil spire with a glowing window
  lair(g, x, y, r, c, h, t, c2) {
    g.fillStyle = 'rgba(0,0,0,.2)'; ell(g, x + 6, y + 8, r * 0.7, r * 0.4);
    g.fillStyle = '#2a2430'; g.beginPath(); g.moveTo(x - r * 0.45, y + r * 0.4); g.lineTo(x - r * 0.25, y - r * 0.9); g.lineTo(x, y - r * 1.25); g.lineTo(x + r * 0.25, y - r * 0.9); g.lineTo(x + r * 0.45, y + r * 0.4); g.fill();
    const gl = 0.6 + 0.4 * Math.sin(t * 2 + h * 9);
    g.fillStyle = c; g.globalAlpha = gl; g.shadowColor = c; g.shadowBlur = 8; ell(g, x, y - r * 0.55, r * 0.14, r * 0.09); g.shadowBlur = 0; g.globalAlpha = 1;
    g.fillStyle = c2 || c; g.fillRect(x - r * 0.3, y + r * 0.1, r * 0.6, 3);
  },
  // a bubbling vat of something glowing
  vat(g, x, y, r, c, h, t) {
    g.fillStyle = 'rgba(0,0,0,.2)'; ell(g, x + 5, y + 7, r * 0.7, r * 0.35);
    g.fillStyle = '#5a6068'; ell(g, x, y + r * 0.1, r * 0.6, r * 0.42); g.fillStyle = c; ell(g, x, y, r * 0.5, r * 0.32);
    g.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 3; i++) { const p = (t * 0.8 + i * 0.33 + h) % 1; circle(g, x + Math.sin(i * 2 + h * 9) * r * 0.25, y - p * r * 0.3, 2 + p * 2); }
    g.strokeStyle = '#3a3e46'; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y + r * 0.1, r * 0.6, r * 0.42, 0, 0, 7); g.stroke();
  },
  // a bank of monitors showing the villain's logo
  screen(g, x, y, r, c, h, t, c2) {
    g.fillStyle = 'rgba(0,0,0,.2)'; ell(g, x + 6, y + 6, r * 0.9, r * 0.35);
    for (let i = 0; i < 3; i++) {
      const sx = x + (i - 1) * r * 0.55, on = Math.sin(t * 4 + h * 20 + i * 2) > -0.6;
      g.fillStyle = '#1a1820'; g.fillRect(sx - r * 0.25, y - r * 0.35, r * 0.5, r * 0.4);
      g.fillStyle = on ? (i === 1 ? c : c2 || c) : '#2a2834'; g.fillRect(sx - r * 0.2, y - r * 0.31, r * 0.4, r * 0.32);
      if (on) { g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.arc(sx, y - r * 0.15, r * 0.08, 0, 7); g.fill(); }
    }
  },
};
