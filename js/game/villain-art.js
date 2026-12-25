// Drawings for the supervillains of the lair stages (villain-data.js) and their new projectiles.
// Each villain rides a hover platform, front view, like Doom Lagoon's villain.
import { SUPERVILLAINS } from './villain-data.js';
import { skin as texture } from './mobshade.js';

const circle = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
const ell = (g, x, y, rx, ry, a = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, a, 0, 7); g.fill(); };
const tri = (g, ax, ay, bx, by, cx, cy) => { g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.lineTo(cx, cy); g.closePath(); g.fill(); };

export function drawSuperVillain(g, v, t) {
  const V = SUPERVILLAINS[v.skin], bob = Math.sin(v.bob * 2) * 4, x = v.x, y = v.y - 80 + bob, sk = v.skin;
  g.fillStyle = 'rgba(0,0,0,.25)'; ell(g, v.x + 16, v.y + 24, 44, 15);
  if (sk === 'shade') g.globalAlpha = 0.85 + Math.sin(t * 3) * 0.1;
  // hover platform (Octavia rides a giant shell; tentacles dangle below)
  if (sk === 'octavia') {
    g.strokeStyle = V.c2; g.lineCap = 'round';
    for (let i = 0; i < 6; i++) { const ox = -30 + i * 12, w = Math.sin(t * 3 + i) * 6; g.lineWidth = 6 - Math.abs(i - 2.5); g.beginPath(); g.moveTo(x + ox, y + 8); g.quadraticCurveTo(x + ox + w, y + 26, x + ox - w, y + 40); g.stroke(); }
    g.fillStyle = '#f2c8d8'; g.beginPath(); g.ellipse(x, y + 8, 44, 14, 0, 0, Math.PI); g.fill();
    g.fillStyle = '#ffe0ea'; ell(g, x, y + 6, 40, 10);
  } else {
    const plate = { magnet: '#5a6068', frost: '#8ac8e8', venom: '#3a5a2a', cinder: '#2a1a18', gearbolt: '#4a5a6a', confetti: '#ff3d8a', bullion: '#d4a52a', shade: '#1a1424', sweet: '#ffb8d8' }[sk] || '#4a4f5a';
    g.fillStyle = plate; ell(g, x, y + 10, 44, 16);
    texture(g, sk === 'cinder' || sk === 'frost' ? 'rock' : sk === 'sweet' ? 'wet' : 'metal', x, y + 10, 46, 18, 50);
    g.fillStyle = 'rgba(255,255,255,.18)'; ell(g, x, y + 6, 38, 12);
    g.fillStyle = V.c3; g.globalAlpha *= 0.5 + Math.sin(t * 8) * 0.3; for (const ox of [-28, 0, 28]) circle(g, x + ox, y + 16, 4); g.globalAlpha = sk === 'shade' ? 0.85 : 1;
    if (sk === 'bullion') { g.fillStyle = '#ffd84a'; for (const [ox, oy] of [[-30, 2], [-22, 2], [-26, -3]]) { g.fillRect(x + ox - 4, y + oy, 8, 4); } }
    if (sk === 'confetti') for (let i = 0; i < 8; i++) { g.fillStyle = ['#ffd23a', '#3ac8ff', '#ffffff', '#7aff5a'][i % 4]; const a = t * 2 + i; g.fillRect(x + Math.cos(a) * 40, y + 10 + Math.sin(a) * 12, 4, 4); }
    if (sk === 'cinder') { g.fillStyle = `rgba(255,${120 + Math.sin(t * 9) * 60},30,.7)`; for (const ox of [-20, 0, 20]) tri(g, x + ox - 5, y + 22, x + ox + 5, y + 22, x + ox, y + 34 + Math.sin(t * 12 + ox) * 4); }
  }
  // cape and body
  const sway = Math.sin(t * 3) * 4;
  g.fillStyle = V.c1; g.beginPath(); g.moveTo(x - 14, y - 18); g.quadraticCurveTo(x - 32 + sway, y + 6, x - 22, y + 10); g.lineTo(x + 22, y + 10); g.quadraticCurveTo(x + 32 + sway, y + 6, x + 14, y - 18); g.closePath(); g.fill();
  if (sk === 'sweet') { g.fillStyle = '#ffffff'; for (let i = 0; i < 4; i++) { g.save(); g.beginPath(); g.moveTo(x - 14, y - 18); g.lineTo(x + 14, y - 18); g.lineTo(x + 22, y + 10); g.lineTo(x - 22, y + 10); g.clip(); g.fillRect(x - 30 + i * 14, y - 20, 6, 34); g.restore(); } }
  if (sk === 'octavia') { g.fillStyle = V.c2; ell(g, x, y - 6, 18, 16); } // octopus body
  else { g.fillStyle = V.c2; g.beginPath(); g.moveTo(x - 10, y - 14); g.lineTo(x + 10, y - 14); g.lineTo(x + 16, y + 4); g.lineTo(x - 16, y + 4); g.fill(); }
  if (sk === 'gearbolt') { g.fillStyle = '#ffffff'; g.fillRect(x - 13, y - 14, 5, 18); g.fillRect(x + 8, y - 14, 5, 18); // lab coat + tesla pack
    g.fillStyle = '#6a707c'; g.fillRect(x + 16, y - 30, 6, 26); g.fillStyle = '#c87a3a'; for (let k = 0; k < 4; k++) g.fillRect(x + 15, y - 28 + k * 6, 8, 2);
    g.strokeStyle = V.c3; g.lineWidth = 1.5; if (Math.sin(t * 20) > 0) { g.beginPath(); g.moveTo(x + 19, y - 32); g.lineTo(x + 24, y - 38); g.lineTo(x + 20, y - 40); g.lineTo(x + 26, y - 46); g.stroke(); } }
  // head
  const skin = { venom: '#9ad87a', frost: '#d8f0ff', shade: '#000000', octavia: V.c2, cinder: '#e0a880' }[sk] || '#e8c6a0';
  g.fillStyle = skin; circle(g, x, y - 24, 10);
  // faces and hats
  if (sk === 'shade') { // hood with two glowing eyes
    g.fillStyle = V.c1; g.beginPath(); g.moveTo(x - 14, y - 12); g.quadraticCurveTo(x - 16, y - 40, x, y - 42); g.quadraticCurveTo(x + 16, y - 40, x + 14, y - 12); g.closePath(); g.fill();
    g.fillStyle = '#000'; ell(g, x, y - 24, 9, 9);
    g.fillStyle = V.c3; g.shadowColor = V.c3; g.shadowBlur = 8; ell(g, x - 4, y - 25, 2.6, 1.6); ell(g, x + 4, y - 25, 2.6, 1.6); g.shadowBlur = 0;
    for (let i = 0; i < 3; i++) { g.fillStyle = `rgba(80,60,120,${0.3 - i * 0.08})`; circle(g, x + Math.sin(t * 2 + i * 2) * 20, y + 18 + i * 8, 10 - i * 2); }
  } else {
    // eyes and grin
    g.fillStyle = '#ffffff'; circle(g, x - 4, y - 25, 2.6); circle(g, x + 4, y - 25, 2.6);
    g.fillStyle = sk === 'octavia' ? '#ffd23a' : '#1a1424'; circle(g, x - 4, y - 25, 1.3); circle(g, x + 4, y - 25, 1.3);
    g.strokeStyle = '#2a1a24'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x - 4, y - 18); g.quadraticCurveTo(x, y - 15, x + 4, y - 18); g.stroke();
  }
  if (sk === 'magnet') { // a horseshoe-magnet helmet
    g.strokeStyle = V.c1; g.lineWidth = 6; g.beginPath(); g.arc(x, y - 28, 12, Math.PI * 1.05, Math.PI * 1.95); g.stroke();
    g.fillStyle = V.c3; g.fillRect(x - 15, y - 30, 6, 6); g.fillRect(x + 9, y - 30, 6, 6);
    g.strokeStyle = 'rgba(200,220,255,.6)'; g.lineWidth = 1; for (const s of [-1, 1]) { g.beginPath(); g.arc(x + s * 12, y - 24, 6 + Math.sin(t * 6) * 2, s > 0 ? -0.8 : Math.PI - 0.8, s > 0 ? 0.8 : Math.PI + 0.8); g.stroke(); }
  } else if (sk === 'frost') { // ice crown and goggles
    g.fillStyle = '#e6f8ff'; for (let i = -2; i <= 2; i++) tri(g, x + i * 5 - 3, y - 32, x + i * 5 + 3, y - 32, x + i * 5, y - 42 - (i === 0 ? 5 : 0));
    g.fillStyle = 'rgba(120,220,255,.75)'; g.fillRect(x - 10, y - 28, 20, 6); g.strokeStyle = '#2a6ab8'; g.lineWidth = 1.5; g.strokeRect(x - 10, y - 28, 20, 6);
  } else if (sk === 'venom') { // purple hood with leaves
    g.fillStyle = V.c1; g.beginPath(); g.arc(x, y - 26, 12, Math.PI, 0); g.fill();
    g.fillStyle = '#3a8a2a'; ell(g, x - 12, y - 30, 6, 3, -0.6); ell(g, x + 12, y - 30, 6, 3, 0.6); ell(g, x, y - 38, 6, 3);
  } else if (sk === 'cinder') { // flame hair and an eye patch
    for (let i = 0; i < 5; i++) { const fx = x - 10 + i * 5, h = 12 + Math.sin(t * 10 + i * 1.7) * 4; g.fillStyle = i % 2 ? '#ffd23a' : '#ff7a1a'; tri(g, fx - 4, y - 30, fx + 4, y - 30, fx, y - 30 - h); }
    g.fillStyle = '#1a1414'; ell(g, x + 4, y - 25, 3.4, 3); g.fillRect(x - 10, y - 28, 20, 1.5);
  } else if (sk === 'gearbolt') { // wild white hair and goggles
    g.fillStyle = '#f2f2f2'; for (const [ox, oy, r] of [[-11, -30, 6], [11, -30, 6], [-6, -35, 5], [6, -35, 5], [0, -36, 5]]) circle(g, x + ox, y + oy, r);
    g.fillStyle = 'rgba(90,255,255,.6)'; circle(g, x - 4, y - 25, 3.6); circle(g, x + 4, y - 25, 3.6);
  } else if (sk === 'confetti') { // tall striped top hat and a curly moustache
    g.fillStyle = '#1a1424'; g.fillRect(x - 13, y - 34, 26, 3); g.fillRect(x - 8, y - 52, 16, 18);
    g.fillStyle = V.c1; g.fillRect(x - 8, y - 40, 16, 3); g.fillStyle = V.c2; g.fillRect(x - 8, y - 46, 16, 3);
    g.strokeStyle = '#1a1424'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y - 20); g.quadraticCurveTo(x - 8, y - 23, x - 10, y - 18); g.moveTo(x, y - 20); g.quadraticCurveTo(x + 8, y - 23, x + 10, y - 18); g.stroke();
  } else if (sk === 'octavia') { // a golden crown
    g.fillStyle = V.c3; g.beginPath(); g.moveTo(x - 10, y - 32); for (let i = 0; i <= 4; i++) { g.lineTo(x - 10 + i * 5, i % 2 ? y - 34 : y - 42); } g.lineTo(x + 10, y - 32); g.fill();
    g.fillStyle = '#ff3d8a'; circle(g, x, y - 37, 1.8);
  } else if (sk === 'bullion') { // gold top hat and a monocle
    g.fillStyle = V.c2; g.fillRect(x - 13, y - 34, 26, 3); g.fillRect(x - 8, y - 48, 16, 14); g.fillStyle = '#1a1424'; g.fillRect(x - 8, y - 38, 16, 2);
    g.strokeStyle = '#ffd84a'; g.lineWidth = 1.5; g.beginPath(); g.arc(x + 4, y - 25, 3.6, 0, 7); g.stroke(); g.beginPath(); g.moveTo(x + 7, y - 23); g.lineTo(x + 10, y - 14); g.stroke();
  } else if (sk === 'sweet') { // pink swirl hair and a lollipop staff
    g.fillStyle = '#ff9ac8'; circle(g, x, y - 34, 8); g.strokeStyle = '#ffffff'; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y - 34, 4, 0, 5); g.stroke();
    g.strokeStyle = '#f2f2f2'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x + 18, y + 4); g.lineTo(x + 24, y - 34); g.stroke();
    g.fillStyle = '#e8323c'; circle(g, x + 24, y - 40, 8); g.strokeStyle = '#ffffff'; g.lineWidth = 2; g.beginPath(); g.arc(x + 24, y - 40, 4.5, t * 3, t * 3 + 4.5); g.stroke();
  }
  g.globalAlpha = 1;
  // catchphrase as they fire
  if (v.cool < 0.45 && v.state === 'hunt') {
    g.font = '15px "Lilita One", sans-serif'; g.textAlign = 'center';
    const w = g.measureText(V.line).width + 14;
    g.fillStyle = 'rgba(20,14,30,.85)'; g.beginPath(); g.roundRect(x - w / 2, y - 76, w, 22, 8); g.fill();
    g.fillStyle = V.c3 === '#ffffff' ? '#ffd84a' : V.c3; g.fillText(V.line, x, y - 60); g.textAlign = 'left';
  }
}

// new lob kinds: a spinning horseshoe magnet, an ice shard, a sack of gold coins
export function drawSvShot(g, l, t) {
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
export const LAIR_DECOR = {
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
