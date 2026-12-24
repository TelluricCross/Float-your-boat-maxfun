// Drawings for each stage theme: land decorations, obstacles, enemies and hazard zones.
import { drawZShot } from './new-stages-art.js';
import { Z_SHOTS } from './new-themes.js';
import { drawSvShot } from './villain-art.js';
import { SV_SHOTS } from './villain-data.js';
import { topBank, bottomBank, stageAt } from '../world/river.js';
import { HAZARDS } from '../config.js';
import { candyDecor, drawGumdrop } from './candy.js';
import { installMegaDecor } from './mega-art.js';
import { MEGA_ROCKS } from './mega-hazards.js';
import { TRICK_ROCKS } from './tricks-art.js';
import { FISH_ROCKS } from './fishrun.js';

const hash = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
const circle = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };

function healthBar(g, x, y, w, f) {
  g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(x - w / 2, y, w, 5);
  g.fillStyle = '#ff6b4a'; g.fillRect(x - w / 2, y, w * Math.max(0, f), 5);
}

/* ---------- land decorations ---------- */
import { drawCroc } from './theme-art-y.js';
import { ROCK_X, DECOR_X, drawTopJaws, drawShark, drawStrike, drawSludge, drawDuckCritter, drawBubble } from './theme-art-x.js';
const DECOR = {
  river(g, x, y, r, c) {
    g.fillStyle = 'rgba(0,0,0,.18)'; circle(g, x + 5, y + 6, r);
    g.fillStyle = c; circle(g, x, y, r);
    g.fillStyle = 'rgba(255,255,255,.12)'; circle(g, x - r * 0.3, y - r * 0.3, r * 0.5);
  },
  pirate(g, x, y, r, c, h) { // palm tree from above
    g.fillStyle = 'rgba(0,0,0,.15)'; circle(g, x + 6, y + 7, r * 0.9);
    g.save(); g.translate(x, y); g.rotate(h * 6);
    g.fillStyle = c;
    for (let i = 0; i < 6; i++) { g.rotate(Math.PI / 3); g.beginPath(); g.ellipse(r * 0.55, 0, r * 0.6, r * 0.2, 0, 0, 7); g.fill(); }
    g.fillStyle = '#7a5a2e'; circle(g, 0, 0, r * 0.18);
    g.restore();
  },
  candy(g, x, y, r, c, h) { // lollipops and gumdrops
    g.fillStyle = 'rgba(120,0,60,.15)'; circle(g, x + 5, y + 6, r);
    const cols = ['#ff4f8b', '#7fd3ff', '#ffd23f', '#9b6bff', '#5fe0a0'];
    g.fillStyle = cols[Math.floor(h * 5)]; circle(g, x, y, r);
    g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 3;
    g.beginPath(); for (let a = 0; a < 12; a += 0.3) g.lineTo(x + Math.cos(a + h * 6) * a / 12 * r, y + Math.sin(a + h * 6) * a / 12 * r); g.stroke();
  },
  dragon(g, x, y, r, c, h, t) { // volcanic rocks with glowing cracks
    g.fillStyle = 'rgba(0,0,0,.3)'; circle(g, x + 5, y + 6, r);
    g.fillStyle = '#2a2020'; circle(g, x, y, r);
    g.strokeStyle = `rgba(255,${110 + Math.sin(t * 3 + h * 9) * 40},30,.8)`; g.lineWidth = 2;
    g.beginPath(); g.moveTo(x - r * 0.6, y - r * 0.2); g.lineTo(x, y + r * 0.1); g.lineTo(x + r * 0.5, y - r * 0.4); g.stroke();
  },
  space(g, x, y, r, c, h, t) { // twinkling stars
    const tw = 0.5 + Math.sin(t * 2 + h * 30) * 0.5;
    g.fillStyle = `rgba(255,255,255,${0.35 + tw * 0.6})`; circle(g, x, y, 1.5 + h * 2.5);
    if (h > 0.85) { g.fillStyle = 'rgba(180,160,255,.25)'; circle(g, x, y, 10); }
  },
};

// More stage decorations
Object.assign(DECOR, {
  alien(g, x, y, r, c, h, t) { // glowing alien mushrooms
    g.fillStyle = 'rgba(0,0,0,.25)'; circle(g, x + 5, y + 6, r);
    const cols = ['#8cff5a', '#5ae0ff', '#d86bff'];
    g.fillStyle = cols[Math.floor(h * 3)]; g.globalAlpha = 0.25 + 0.15 * Math.sin(t * 2 + h * 20); circle(g, x, y, r * 1.5); g.globalAlpha = 1;
    circle(g, x, y, r);
    g.fillStyle = 'rgba(255,255,255,.55)';
    for (let i = 0; i < 4; i++) circle(g, x + Math.cos(i * 1.7 + h * 9) * r * 0.55, y + Math.sin(i * 1.7 + h * 9) * r * 0.55, r * 0.14);
  },
  prehistoric(g, x, y, r, c, h) { // giant ferns
    g.fillStyle = 'rgba(0,0,0,.18)'; circle(g, x + 6, y + 7, r);
    g.save(); g.translate(x, y); g.rotate(h * 6);
    g.strokeStyle = c; g.lineWidth = 3; g.lineCap = 'round';
    for (let i = 0; i < 5; i++) {
      g.rotate(Math.PI * 2 / 5); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(r * 0.6, r * 0.25, r * 1.2, 0); g.stroke();
      for (let k = 1; k < 5; k++) { const px = r * 0.25 * k; g.beginPath(); g.moveTo(px, 0); g.lineTo(px + 5, -7); g.moveTo(px, 0); g.lineTo(px + 5, 7); g.stroke(); }
    }
    g.restore();
  },
  viking(g, x, y, r, c) { // snowy pine trees
    g.fillStyle = 'rgba(40,60,80,.18)'; circle(g, x + 6, y + 7, r);
    for (let k = 0; k < 3; k++) {
      const rr = r * (1 - k * 0.28);
      g.fillStyle = c; g.beginPath();
      for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, q = i % 2 ? rr : rr * 0.62; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
      g.closePath(); g.fill();
      g.fillStyle = 'rgba(255,255,255,.7)'; circle(g, x - rr * 0.25, y - rr * 0.25, rr * 0.3);
    }
  },
  medieval(g, x, y, r, c, h) { // trees, and now and then a castle tower
    if (h > 0.88) {
      g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x - r + 6, y - r + 8, r * 2, r * 2);
      g.fillStyle = '#8f8a7e'; g.fillRect(x - r, y - r, r * 2, r * 2);
      g.fillStyle = '#6f6a5e'; for (let i = 0; i < 4; i++) { g.fillRect(x - r + i * r * 0.55, y - r - 6, r * 0.32, 8); g.fillRect(x - r + i * r * 0.55, y + r - 2, r * 0.32, 8); }
      g.fillStyle = '#b02a2a'; g.beginPath(); g.moveTo(x, y - r * 0.6); g.lineTo(x + r * 0.7, y - r * 0.35); g.lineTo(x, y - r * 0.1); g.fill();
      g.fillStyle = '#4a3a2a'; g.fillRect(x - 1.5, y - r * 0.65, 3, r * 0.9);
      return;
    }
    DECOR.river(g, x, y, r, c);
  },
  modern(g, x, y, r, c, h) { // shipping containers and cranes
    const cols = ['#c94a3a', '#2f6f94', '#3a8f5a', '#d9a23a'];
    g.save(); g.translate(x, y); g.rotate(Math.floor(h * 4) * Math.PI / 2 + 0.05);
    g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(-r + 5, -r * 0.45 + 6, r * 2, r * 0.9);
    g.fillStyle = cols[Math.floor(h * 4)]; g.fillRect(-r, -r * 0.45, r * 2, r * 0.9);
    g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 1.5;
    for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(-r + i * r / 3, -r * 0.45); g.lineTo(-r + i * r / 3, r * 0.45); g.stroke(); }
    g.restore();
  },
});

// Decorations for the newer stages
Object.assign(DECOR, {
  football(g, x, y, r, c, h, t) { // bleachers full of fans, and the odd goal post
    if (h > 0.9) { // goal post
      g.strokeStyle = '#f2c230'; g.lineWidth = 5; g.lineCap = 'round';
      g.beginPath(); g.moveTo(x, y + r); g.lineTo(x, y - r * 0.2); g.moveTo(x - r, y - r * 0.2); g.lineTo(x + r, y - r * 0.2);
      g.moveTo(x - r, y - r * 0.2); g.lineTo(x - r, y - r * 1.4); g.moveTo(x + r, y - r * 0.2); g.lineTo(x + r, y - r * 1.4); g.stroke();
      return;
    }
    g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x - r + 5, y - r * 0.6 + 6, r * 2, r * 1.2);
    g.fillStyle = '#8a929a'; g.fillRect(x - r, y - r * 0.6, r * 2, r * 1.2);
    const cols = [c, '#f4f4f4', '#d64a2f', '#f2c230'];
    for (let i = 0; i < 12; i++) {
      const fx = x - r + 6 + (i % 6) * (r * 2 - 12) / 5, fy = y - r * 0.35 + Math.floor(i / 6) * r * 0.6 + Math.sin(t * 6 + i + h * 30) * 1.5;
      g.fillStyle = cols[(i + Math.floor(h * 7)) % 4]; circle(g, fx, fy, 4);
    }
  },
  christmas(g, x, y, r, c, h, t) { // snowy pines with twinkling lights
    g.fillStyle = 'rgba(40,60,80,.15)'; circle(g, x + 6, y + 7, r);
    for (let k = 0; k < 3; k++) {
      const rr = r * (1 - k * 0.28);
      g.fillStyle = c; g.beginPath();
      for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, q = i % 2 ? rr : rr * 0.62; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
      g.closePath(); g.fill();
    }
    const lights = ['#ff4a4a', '#ffd84a', '#4ad2ff', '#7dff6a'];
    for (let i = 0; i < 7; i++) {
      const a = i * 0.9 + h * 9, q = r * (0.3 + (i % 3) * 0.2), on = Math.sin(t * 3 + i * 1.7 + h * 20) > -0.3;
      g.fillStyle = on ? lights[i % 4] : 'rgba(0,0,0,.3)'; circle(g, x + Math.cos(a) * q, y + Math.sin(a) * q, 2.6);
    }
    g.fillStyle = '#ffd84a'; circle(g, x, y, 3.5);
  },
  villain(g, x, y, r, c, h, t) { // evil lair towers with glowing windows, and radar dishes
    g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x - r * 0.6 + 6, y - r * 0.6 + 7, r * 1.2, r * 1.2);
    g.fillStyle = '#3a2f4a'; g.fillRect(x - r * 0.6, y - r * 0.6, r * 1.2, r * 1.2);
    g.fillStyle = '#251d31'; g.fillRect(x - r * 0.45, y - r * 0.45, r * 0.9, r * 0.9);
    for (let i = 0; i < 4; i++) { g.fillStyle = Math.sin(t * 2 + i + h * 10) > 0 ? c : '#5a2a6b'; g.fillRect(x - r * 0.3 + (i % 2) * r * 0.35, y - r * 0.3 + Math.floor(i / 2) * r * 0.35, r * 0.2, r * 0.2); }
    if (h > 0.7) {
      g.save(); g.translate(x + r * 0.6, y - r * 0.6); g.rotate(t * 0.8 + h * 6);
      g.strokeStyle = '#9aa3ab'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, r * 0.45, -1, 1); g.stroke();
      g.restore();
    }
  },
  cats(g, x, y, r, c, h, t) { // cat faces (all different moods), paw prints, scratching posts
    if (h < 0.5) {
      g.fillStyle = 'rgba(0,0,0,.12)'; circle(g, x + 4, y + 5, r * 0.8);
      const fur = ['#f2a65a', '#9a9a9a', '#3a3a3a', '#f4f4f4'][Math.floor(h * 8) % 4];
      g.fillStyle = fur; circle(g, x, y, r * 0.75);
      g.beginPath(); g.moveTo(x - r * 0.7, y - r * 0.3); g.lineTo(x - r * 0.55, y - r * 1.05); g.lineTo(x - r * 0.15, y - r * 0.7); g.fill();
      g.beginPath(); g.moveTo(x + r * 0.7, y - r * 0.3); g.lineTo(x + r * 0.55, y - r * 1.05); g.lineTo(x + r * 0.15, y - r * 0.7); g.fill();
      const mood = Math.floor(h * 16) % 4; // 0 happy, 1 sleepy, 2 shocked, 3 grumpy
      g.fillStyle = fur === '#3a3a3a' ? '#ffe75a' : '#2a2a2a'; g.strokeStyle = g.fillStyle; g.lineWidth = 2;
      if (mood === 1) { g.beginPath(); g.moveTo(x - r * 0.38, y - r * 0.1); g.lineTo(x - r * 0.12, y - r * 0.1); g.moveTo(x + r * 0.12, y - r * 0.1); g.lineTo(x + r * 0.38, y - r * 0.1); g.stroke(); }
      else { const er = mood === 2 ? r * 0.16 : r * 0.1; circle(g, x - r * 0.25, y - r * 0.12, er); circle(g, x + r * 0.25, y - r * 0.12, er); }
      if (mood === 3) { g.beginPath(); g.moveTo(x - r * 0.4, y - r * 0.32); g.lineTo(x - r * 0.12, y - r * 0.22); g.moveTo(x + r * 0.4, y - r * 0.32); g.lineTo(x + r * 0.12, y - r * 0.22); g.stroke(); }
      g.fillStyle = '#ff8fa8'; circle(g, x, y + r * 0.1, r * 0.08);
      g.beginPath(); if (mood === 3) g.arc(x, y + r * 0.42, r * 0.15, Math.PI * 1.15, Math.PI * 1.85); else g.arc(x, y + r * 0.18, r * 0.15, 0.2, Math.PI - 0.2);
      g.strokeStyle = '#2a2a2a'; g.lineWidth = 1.5; g.stroke();
    } else if (h < 0.8) { // paw print
      g.fillStyle = c; circle(g, x, y + r * 0.2, r * 0.32);
      for (let i = 0; i < 4; i++) circle(g, x - r * 0.42 + i * r * 0.28, y - r * 0.25 - (i === 1 || i === 2 ? r * 0.1 : 0), r * 0.13);
    } else { // scratching post
      g.fillStyle = 'rgba(0,0,0,.2)'; circle(g, x + 4, y + 5, r * 0.6);
      g.fillStyle = '#c9a26a'; circle(g, x, y, r * 0.6);
      g.strokeStyle = '#a07a44'; g.lineWidth = 2; for (let k = 1; k < 4; k++) { g.beginPath(); g.arc(x, y, r * 0.15 * k, 0, 7); g.stroke(); }
    }
  },
  scifi(g, x, y, r, c, h, t) { // neon towers and landing pads
    g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x - r * 0.6 + 6, y - r * 0.6 + 7, r * 1.2, r * 1.2);
    g.fillStyle = '#2a3644'; g.fillRect(x - r * 0.6, y - r * 0.6, r * 1.2, r * 1.2);
    g.strokeStyle = c; g.lineWidth = 2; g.globalAlpha = 0.6 + Math.sin(t * 2 + h * 20) * 0.3;
    g.strokeRect(x - r * 0.45, y - r * 0.45, r * 0.9, r * 0.9); g.globalAlpha = 1;
    if (h > 0.6) { g.strokeStyle = '#ffb000'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, r * 0.3, 0, 7); g.stroke(); g.fillStyle = '#ffb000'; g.font = 'bold 12px sans-serif'; g.textAlign = 'center'; g.fillText('H', x, y + 4); g.textAlign = 'left'; }
    else { g.fillStyle = c; for (let i = 0; i < 4; i++) if (Math.sin(t * 3 + i + h * 9) > 0) g.fillRect(x - r * 0.3 + (i % 2) * r * 0.4, y - r * 0.3 + Math.floor(i / 2) * r * 0.4, r * 0.18, r * 0.18); }
  },
  castle(g, x, y, r, c, h) { // castle towers and keeps along the banks, banners, and a few trees
    if (h > 0.55) { // a round tower with a red cone roof and a flag
      const R = r * 1.1;
      g.fillStyle = 'rgba(0,0,0,.3)'; circle(g, x + 6, y + 8, R);
      g.fillStyle = '#9a917e'; circle(g, x, y, R);
      g.fillStyle = '#857c6a'; for (let i = 0; i < 10; i++) { const a2 = i * Math.PI / 5; g.fillRect(x + Math.cos(a2) * R * 0.86 - 4, y + Math.sin(a2) * R * 0.86 - 4, 8, 8); }
      g.fillStyle = h > 0.8 ? '#2f4f9a' : '#b02a2a'; circle(g, x, y, R * 0.7);
      g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 1.5;
      for (let i = 0; i < 8; i++) { const a2 = i * Math.PI / 4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a2) * R * 0.7, y + Math.sin(a2) * R * 0.7); g.stroke(); }
      g.fillStyle = '#4a3a2a'; g.fillRect(x - 1.5, y - R * 0.9, 3, R * 0.9);
      g.fillStyle = h > 0.9 ? '#ffd84a' : c; g.beginPath(); g.moveTo(x + 1.5, y - R * 0.9); g.lineTo(x + R * 0.7, y - R * 0.75); g.lineTo(x + 1.5, y - R * 0.6); g.fill();
      return;
    }
    if (h > 0.35) { // a square keep with battlements
      const k = r * 0.9;
      g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x - k + 6, y - k + 8, k * 2, k * 2);
      g.fillStyle = '#a59c88'; g.fillRect(x - k, y - k, k * 2, k * 2);
      g.fillStyle = '#7f7664'; g.fillRect(x - k * 0.6, y - k * 0.6, k * 1.2, k * 1.2);
      g.fillStyle = '#b9b09a'; for (let i = 0; i < 4; i++) for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) if ((i + 1) % 2) g.fillRect(x + sx * k * (0.85 - i * 0.45) - 3, y + sy * k * 0.85 - 3, 6, 6);
      return;
    }
    DECOR.river(g, x, y, r, '#3b6f28');
  },
  otters(g, x, y, r, c, h) { // reeds, smooth stones and seashells
    if (h > 0.7) { g.fillStyle = '#c9b48a'; circle(g, x, y, r * 0.35); g.fillStyle = '#f2e6d0'; g.beginPath(); g.ellipse(x + r * 0.5, y, r * 0.22, r * 0.3, 0.4, 0, 7); g.fill(); return; }
    g.strokeStyle = c; g.lineWidth = 3; g.lineCap = 'round';
    for (let i = 0; i < 6; i++) { const a = i * 1.05 + h * 6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); g.stroke(); }
    g.fillStyle = '#8a5a30'; for (let i = 0; i < 3; i++) { const a = i * 2.1 + h * 6; g.beginPath(); g.ellipse(x + Math.cos(a) * r * 0.9, y + Math.sin(a) * r * 0.9, 3, 7, a, 0, 7); g.fill(); }
  },
  flowers(g, x, y, r, c, h, t) { // flower bushes and butterflies
    g.fillStyle = 'rgba(0,0,0,.12)'; circle(g, x + 5, y + 6, r * 0.9);
    g.fillStyle = '#5fae4a'; circle(g, x, y, r * 0.9);
    const cols = ['#ff8fc7', '#ffffff', '#ffd84a', '#c58aff', '#ff6a5a'];
    for (let i = 0; i < 7; i++) {
      const a = i * 0.9 + h * 9, q = r * (0.25 + (i % 3) * 0.22), fx = x + Math.cos(a) * q, fy = y + Math.sin(a) * q;
      g.fillStyle = cols[(i + Math.floor(h * 10)) % 5];
      for (let p = 0; p < 5; p++) { const pa = p * 1.26; circle(g, fx + Math.cos(pa) * 3.5, fy + Math.sin(pa) * 3.5, 2.8); }
      g.fillStyle = '#ffcf3a'; circle(g, fx, fy, 2);
    }
    if (h > 0.75) { // a butterfly flapping nearby
      const bx = x + Math.sin(t + h * 30) * r, by = y - r + Math.cos(t * 1.3 + h * 20) * r * 0.5, f = Math.abs(Math.sin(t * 12 + h * 40));
      g.fillStyle = cols[Math.floor(h * 50) % 5];
      g.beginPath(); g.ellipse(bx - 4 * f, by, 5 * f + 1, 4, 0, 0, 7); g.ellipse(bx + 4 * f, by, 5 * f + 1, 4, 0, 0, 7); g.fill();
      g.fillStyle = '#2a2a2a'; g.fillRect(bx - 0.8, by - 4, 1.6, 8);
    }
  },
  pandas(g, x, y, r, c, h) { // bamboo clumps
    g.fillStyle = 'rgba(0,0,0,.12)'; circle(g, x + 5, y + 6, r * 0.8);
    for (let i = 0; i < 6; i++) {
      const a = i * 1.05 + h * 5, q = r * (0.15 + (i % 3) * 0.25), bx = x + Math.cos(a) * q, by = y + Math.sin(a) * q;
      g.fillStyle = '#6faf3a'; circle(g, bx, by, 6); g.fillStyle = '#8fcf4a'; circle(g, bx - 1.5, by - 1.5, 3);
      g.strokeStyle = c; g.lineWidth = 2; g.beginPath(); g.moveTo(bx, by); g.lineTo(bx + Math.cos(a + 1) * 14, by + Math.sin(a + 1) * 14); g.stroke();
    }
  },
  waterfall(g, x, y, r, c, h) { // canyon: red rock boulders and ferns
    if (h > 0.6) { g.fillStyle = 'rgba(0,0,0,.25)'; circle(g, x + 5, y + 6, r * 0.8); g.fillStyle = '#a0603a'; circle(g, x, y, r * 0.8); g.fillStyle = '#c07a4a'; circle(g, x - r * 0.2, y - r * 0.2, r * 0.4); return; }
    DECOR.prehistoric(g, x, y, r * 0.8, c, h);
  },
});

Object.assign(DECOR, DECOR_X);
installMegaDecor(DECOR); Object.assign(ROCK_X, MEGA_ROCKS, FISH_ROCKS, TRICK_ROCKS);
DECOR.candy = candyDecor; // Candy Factory: lollipop trees, gumdrop bushes, candy-cane smokestacks, the Gingerbread Crew
export function drawDecor(g, x0, x1, tree, t) {
  for (let i = Math.floor(x0 / 70); i <= x1 / 70; i++) {
    for (const side of [-1, 1]) {
      const h = hash(i * 2 + (side > 0 ? 1 : 0));
      const x = i * 70 + hash(i + 9.1) * 40, theme = stageAt(x).theme;
      if (h < (theme === 'space' ? 0 : 0.35)) continue;
      const edge = side < 0 ? topBank(x) : bottomBank(x);
      const y = edge + side * (40 + hash(i * 3.3 + side) * 140), r = 14 + h * 14;
      DECOR[theme](g, x, y, r, tree, h, t);
      if (theme === 'space') { // extra stars further out
        const y2 = edge + side * (200 + hash(i * 7.7) * 300);
        DECOR.space(g, x + 30, y2, r, tree, hash(i * 5.1), t);
      }
    }
  }
}

/* ---------- rocks and their themed versions ---------- */
function blob(g, r, ox, oy, k) {
  g.beginPath();
  r.pts.forEach((s, i) => { const a = i / r.pts.length * Math.PI * 2; g.lineTo(r.x + ox + Math.cos(a) * r.R * s * k, r.y + oy + Math.sin(a) * r.R * s * k); });
  g.closePath();
}

function cracks(g, r, f, color) {
  g.strokeStyle = color; g.lineWidth = 2; g.beginPath();
  g.moveTo(r.x - r.R * 0.5, r.y - r.R * 0.3); g.lineTo(r.x, r.y + r.R * 0.1); g.lineTo(r.x + r.R * 0.2, r.y + r.R * 0.6);
  if (f < 0.6) { g.moveTo(r.x + r.R * 0.5, r.y - r.R * 0.5); g.lineTo(r.x + r.R * 0.05, r.y - r.R * 0.05); }
  if (f < 0.3) { g.moveTo(r.x - r.R * 0.6, r.y + r.R * 0.4); g.lineTo(r.x - r.R * 0.1, r.y + r.R * 0.15); }
  g.stroke();
}

const PLANETS = [['#e0a96d', '#b06b3a'], ['#6fb7e8', '#2f6fa8'], ['#b98ae6', '#6d43a8'], ['#9fdc8a', '#4f9a45']];
const GUMDROPS = ['#ff4f8b', '#7fd3ff', '#ffd23f', '#9b6bff', '#5fe0a0'];

// cracks and a health bar on a damaged rock (for the rock styles drawn in theme-art-x.js)
function finishRock(g, r) { const f = Math.max(0, r.hp) / r.max; if (f < 1) { cracks(g, r, f, 'rgba(30,30,35,.8)'); healthBar(g, r.x, r.y - r.R - 14, 40, f); } }
export function drawRock(g, r, t) {
  const f = Math.max(0, r.hp) / r.max;
  if (r.planet) {
    const [a, b] = PLANETS[r.hue % 4];
    g.fillStyle = 'rgba(150,120,255,.12)'; circle(g, r.x, r.y, r.R * 1.5);
    const gr = g.createRadialGradient(r.x - r.R * 0.4, r.y - r.R * 0.4, r.R * 0.1, r.x, r.y, r.R);
    gr.addColorStop(0, a); gr.addColorStop(1, b);
    g.fillStyle = gr; circle(g, r.x, r.y, r.R);
    g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = r.R * 0.12;
    for (const k of [-0.35, 0.1, 0.45]) { g.beginPath(); g.ellipse(r.x, r.y + r.R * k, r.R * Math.sqrt(1 - k * k) * 0.95, r.R * 0.06, 0, 0, 7); g.stroke(); }
    if (r.ring) { g.strokeStyle = 'rgba(255,240,200,.55)'; g.lineWidth = 6; g.beginPath(); g.ellipse(r.x, r.y, r.R * 1.6, r.R * 0.4, -0.4, 0, 7); g.stroke(); }
    if (f < 1) { cracks(g, r, f, 'rgba(20,10,40,.8)'); healthBar(g, r.x, r.y - r.R - 16, 60, f); }
    return;
  }
  const st = r.style;
  if (ROCK_X[st]) { ROCK_X[st](g, r, t); return finishRock(g, r); }
  if (st === 'candy') { // gumdrop with sugar sparkles
    g.fillStyle = 'rgba(120,0,60,.2)'; blob(g, r, 5, 6, 1); g.fill();
    g.fillStyle = GUMDROPS[r.hue % 5]; circle(g, r.x, r.y, r.R);
    g.fillStyle = 'rgba(255,255,255,.35)'; circle(g, r.x - r.R * 0.3, r.y - r.R * 0.3, r.R * 0.35);
    g.fillStyle = 'rgba(255,255,255,.8)';
    for (let i = 0; i < 7; i++) g.fillRect(r.x + Math.cos(i * 2.4) * r.R * 0.6, r.y + Math.sin(i * 2.4) * r.R * 0.6, 2.5, 2.5);
  } else if (st === 'dragon') { // dark basalt with glowing cracks
    g.fillStyle = 'rgba(255,120,30,.25)'; blob(g, r, 0, 0, 1.18); g.fill();
    g.fillStyle = 'rgba(0,0,0,.35)'; blob(g, r, 5, 6, 1); g.fill();
    g.fillStyle = '#2d2626'; blob(g, r, 0, 0, 1); g.fill();
    g.strokeStyle = `rgba(255,${120 + Math.sin(t * 3 + r.x) * 40},40,.9)`; g.lineWidth = 2.5;
    g.beginPath(); g.moveTo(r.x - r.R * 0.6, r.y); g.lineTo(r.x - r.R * 0.1, r.y - r.R * 0.2); g.lineTo(r.x + r.R * 0.5, r.y + r.R * 0.3); g.stroke();
  } else if (st === 'space') { // asteroid with craters
    g.fillStyle = 'rgba(0,0,0,.35)'; blob(g, r, 5, 6, 1); g.fill();
    g.fillStyle = '#7a7488'; blob(g, r, 0, 0, 1); g.fill();
    g.fillStyle = '#5c566b';
    for (const [cx, cy, k] of [[-0.3, -0.2, 0.25], [0.3, 0.25, 0.18], [0.1, -0.45, 0.12]]) circle(g, r.x + cx * r.R, r.y + cy * r.R, k * r.R);
  } else if (st === 'alien') { // glowing crystal cluster
    g.fillStyle = `rgba(140,255,90,${0.18 + Math.sin(t * 2 + r.x) * 0.08})`; circle(g, r.x, r.y, r.R * 1.3);
    g.fillStyle = 'rgba(0,0,0,.35)'; blob(g, r, 5, 6, 1); g.fill();
    g.fillStyle = '#3c2a5c'; blob(g, r, 0, 0, 1); g.fill();
    for (let i = 0; i < 5; i++) {
      const a = i * 1.26 + r.hue, cx = r.x + Math.cos(a) * r.R * 0.35, cy = r.y + Math.sin(a) * r.R * 0.35, k = r.R * (0.32 + (i % 2) * 0.12);
      g.fillStyle = i % 2 ? '#8cff5a' : '#5ae0ff';
      g.beginPath(); g.moveTo(cx, cy - k); g.lineTo(cx + k * 0.45, cy); g.lineTo(cx, cy + k); g.lineTo(cx - k * 0.45, cy); g.closePath(); g.fill();
    }
  } else if (st === 'prehistoric') { // mossy boulder
    g.fillStyle = 'rgba(0,0,0,.28)'; blob(g, r, 5, 6, 1); g.fill();
    g.fillStyle = '#6e6250'; blob(g, r, 0, 0, 1); g.fill();
    g.fillStyle = '#5f8a3a'; blob(g, r, -r.R * 0.15, -r.R * 0.2, 0.62); g.fill();
    g.fillStyle = '#7fae4f'; circle(g, r.x - r.R * 0.3, r.y - r.R * 0.35, r.R * 0.18);
  } else if (st === 'viking') { // ice floe
    g.fillStyle = 'rgba(200,240,255,.35)'; blob(g, r, 0, 0, 1.2); g.fill();
    g.fillStyle = 'rgba(20,40,70,.25)'; blob(g, r, 5, 6, 1); g.fill();
    g.fillStyle = '#e8f6ff'; blob(g, r, 0, 0, 1); g.fill();
    g.fillStyle = '#bfe2f5'; blob(g, r, r.R * 0.15, r.R * 0.18, 0.6); g.fill();
    g.strokeStyle = 'rgba(120,180,220,.8)'; g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(r.x - r.R * 0.5, r.y - r.R * 0.1); g.lineTo(r.x + r.R * 0.1, r.y + r.R * 0.05); g.lineTo(r.x + r.R * 0.4, r.y - r.R * 0.4); g.stroke();
  } else if (st === 'modern') { // concrete pier block with hazard stripes
    const k = r.R * 0.85;
    g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.roundRect(r.x - k + 5, r.y - k + 6, k * 2, k * 2, 8); g.fill();
    g.fillStyle = '#a8a294'; g.beginPath(); g.roundRect(r.x - k, r.y - k, k * 2, k * 2, 8); g.fill();
    g.save(); g.beginPath(); g.roundRect(r.x - k, r.y - k, k * 2, k * 0.4, [8, 8, 0, 0]); g.clip();
    for (let i = -4; i < 8; i++) { g.fillStyle = i % 2 ? '#222' : '#f2c230'; g.beginPath(); g.moveTo(r.x - k + i * 12, r.y - k); g.lineTo(r.x - k + i * 12 + 12, r.y - k); g.lineTo(r.x - k + i * 12, r.y - k + k * 0.4); g.lineTo(r.x - k + i * 12 - 12, r.y - k + k * 0.4); g.fill(); }
    g.restore();
    g.fillStyle = '#8a8476'; circle(g, r.x - k * 0.4, r.y + k * 0.3, 3); circle(g, r.x + k * 0.45, r.y + k * 0.1, 2.5);
  } else if (st === 'scifi') { // metal cargo pod with a glowing stripe
    const k = r.R * 0.85;
    g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.roundRect(r.x - k + 5, r.y - k + 6, k * 2, k * 2, 10); g.fill();
    g.fillStyle = '#5a6672'; g.beginPath(); g.roundRect(r.x - k, r.y - k, k * 2, k * 2, 10); g.fill();
    g.fillStyle = '#3a444e'; g.fillRect(r.x - k * 0.7, r.y - k * 0.7, k * 1.4, k * 1.4);
    g.fillStyle = `rgba(61,240,255,${0.6 + Math.sin(t * 3 + r.x) * 0.3})`; g.fillRect(r.x - k, r.y - 3, k * 2, 6);
    g.fillStyle = '#ffb000'; for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) circle(g, r.x + dx * k * 0.72, r.y + dy * k * 0.72, 3);
  } else if (st === 'castlewall' || st === 'gate') { // castle wall seen from above: battlements on both faces, or the gate
    const k = r.R + 1, gate = st === 'gate', x0 = r.x - k, y0 = r.y - k, w = k * 2;
    g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x0 + 7, y0 + 8, w, w);
    if (gate) {
      g.fillStyle = '#2a2420'; g.fillRect(x0, y0, w, w);                          // dark archway
      g.fillStyle = '#7a4a1f'; g.fillRect(x0 + 6, y0 + 1, w - 12, w - 2);          // wooden doors
      g.strokeStyle = '#4a2a10'; g.lineWidth = 2; g.beginPath(); g.moveTo(r.x, y0); g.lineTo(r.x, y0 + w); g.stroke();
      g.strokeStyle = 'rgba(40,40,46,.95)'; g.lineWidth = 2.5;                      // iron portcullis over it
      for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(x0 + 6 + i * (w - 12) / 4, y0); g.lineTo(x0 + 6 + i * (w - 12) / 4, y0 + w); g.stroke(); }
      for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(x0 + 6, y0 + i * w / 4); g.lineTo(x0 + w - 6, y0 + i * w / 4); g.stroke(); }
      g.fillStyle = '#3a3a3a'; for (const dy of [0.25, 0.75]) { circle(g, x0 + 9, y0 + w * dy, 2.5); circle(g, x0 + w - 9, y0 + w * dy, 2.5); }
    } else {
      const out = r.face !== 'in';                                                  // battlements on the wall's outer edge
      g.fillStyle = '#8f8674'; g.fillRect(x0 - 2, y0 - 1, w + 4, w + 2);          // wall top (the walkway), overlapping its neighbours
      g.fillStyle = '#a59c88'; g.fillRect(x0 + (out ? 14 : 0), y0 - 1, w - 14, w + 2);
      g.strokeStyle = 'rgba(80,72,58,.5)'; g.lineWidth = 1;
      for (let i = 0; i <= 2; i++) { const yy = y0 + i * w / 2 + (r.face === 'in' ? w / 4 : 0); g.beginPath(); g.moveTo(x0 + (out ? 14 : 0), yy); g.lineTo(x0 + w, yy); g.stroke(); }
      const ex = out ? x0 - 4 : x0 + w - 12;                                         // crenellations: merlons with gaps between
      g.fillStyle = '#7a7160'; g.fillRect(ex, y0 - 1, 16, w + 2);
      g.fillStyle = '#c4bba4'; g.strokeStyle = '#5e5646'; g.lineWidth = 1.5;
      for (const my of [y0 + 2, y0 + w / 2 + 2]) { g.fillRect(ex, my, 16, w / 2 - 8); g.strokeRect(ex, my, 16, w / 2 - 8); }
      g.fillStyle = 'rgba(255,255,255,.25)'; for (const my of [y0 + 2, y0 + w / 2 + 2]) g.fillRect(ex, my, 16, 3);
      if (r.turret) { // round turret beside the gate
        g.fillStyle = 'rgba(0,0,0,.3)'; circle(g, r.x + 6, r.y + 7, k * 1.05);
        g.fillStyle = '#a59c88'; circle(g, r.x, r.y, k * 1.05);
        g.fillStyle = '#b02a2a'; circle(g, r.x, r.y, k * 0.8);
        g.strokeStyle = 'rgba(60,10,10,.55)'; g.lineWidth = 1.5;
        for (let i = 0; i < 8; i++) { const an = i * Math.PI / 4; g.beginPath(); g.moveTo(r.x, r.y); g.lineTo(r.x + Math.cos(an) * k * 0.8, r.y + Math.sin(an) * k * 0.8); g.stroke(); }
        g.fillStyle = '#ffd84a'; circle(g, r.x, r.y, 3);
      }
    }
  } else if (st === 'football') { // orange practice cones
    g.fillStyle = 'rgba(0,0,0,.3)'; circle(g, r.x + 5, r.y + 6, r.R * 0.9);
    g.fillStyle = '#ff7a1a'; circle(g, r.x, r.y, r.R * 0.9);
    g.strokeStyle = '#ffffff'; g.lineWidth = r.R * 0.14;
    for (const k of [0.62, 0.32]) { g.beginPath(); g.arc(r.x, r.y, r.R * k, 0, 7); g.stroke(); }
    g.fillStyle = '#ff9a4a'; circle(g, r.x, r.y, r.R * 0.16);
  } else if (st === 'christmas') { // a giant glass Christmas ornament bobbing in the water
    const cols = [['#e8303a', '#8a0f18'], ['#f2c230', '#9a6a08'], ['#2fae5a', '#0f5a2a'], ['#3a7af0', '#123a8a'], ['#b04ae8', '#5a1a8a']];
    const [c1, c2] = cols[r.hue % 5], R = r.R * 0.92;
    g.fillStyle = 'rgba(20,40,70,.3)'; circle(g, r.x + 6, r.y + 7, R);
    g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 2; g.beginPath(); g.arc(r.x, r.y, R + 5 + Math.sin(t * 2 + r.x) * 2, 0, 7); g.stroke(); // ripple
    const gr = g.createRadialGradient(r.x - R * 0.35, r.y - R * 0.35, R * 0.1, r.x, r.y, R);
    gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.25, c1); gr.addColorStop(1, c2);
    g.fillStyle = gr; circle(g, r.x, r.y, R);
    g.save(); g.beginPath(); g.arc(r.x, r.y, R, 0, 7); g.clip();                    // decorative bands
    g.strokeStyle = 'rgba(255,240,180,.85)'; g.lineWidth = R * 0.12;
    g.beginPath(); g.ellipse(r.x, r.y, R * 0.42, R * 1.1, 0, 0, 7); g.stroke();
    g.fillStyle = 'rgba(255,240,180,.9)';
    for (let i = 0; i < 6; i++) { const an = i * Math.PI / 3 + r.hue; circle(g, r.x + Math.cos(an) * R * 0.72, r.y + Math.sin(an) * R * 0.72, R * 0.07); }
    g.restore();
    const cx = r.x + R * 0.98, cap = R * 0.32;                                      // gold cap and hanging loop
    g.fillStyle = '#c99a2a'; g.fillRect(cx - cap * 0.5, r.y - cap * 0.6, cap * 0.9, cap * 1.2);
    g.fillStyle = '#ffe07a'; g.fillRect(cx - cap * 0.5, r.y - cap * 0.6, cap * 0.9, cap * 0.25);
    g.strokeStyle = '#c99a2a'; g.lineWidth = 2; g.beginPath(); g.arc(cx + cap * 0.6, r.y, cap * 0.35, 0, 7); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.ellipse(r.x - R * 0.38, r.y - R * 0.4, R * 0.18, R * 0.1, -0.7, 0, 7); g.fill(); // shine
  } else if (st === 'villain') { // spiky sea mine
    g.fillStyle = 'rgba(0,0,0,.35)'; circle(g, r.x + 5, r.y + 6, r.R * 0.85);
    g.strokeStyle = '#2a2a33'; g.lineWidth = r.R * 0.14; g.lineCap = 'round';
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + r.hue; g.beginPath(); g.moveTo(r.x, r.y); g.lineTo(r.x + Math.cos(a) * r.R, r.y + Math.sin(a) * r.R); g.stroke(); }
    g.fillStyle = '#3a3a46'; circle(g, r.x, r.y, r.R * 0.72);
    g.fillStyle = 'rgba(255,255,255,.15)'; circle(g, r.x - r.R * 0.2, r.y - r.R * 0.25, r.R * 0.25);
    g.fillStyle = Math.sin(t * 5 + r.x) > 0 ? '#ff3a3a' : '#7a1a1a'; circle(g, r.x, r.y, r.R * 0.12);
  } else if (st === 'cats') { // giant ball of yarn
    const cols = ['#ff6fa8', '#6fb8ff', '#ffd84a', '#8ae06a', '#c58aff'], col = cols[r.hue % 5];
    g.fillStyle = 'rgba(0,0,0,.2)'; circle(g, r.x + 5, r.y + 6, r.R * 0.9);
    g.fillStyle = col; circle(g, r.x, r.y, r.R * 0.9);
    g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 2;
    for (let i = 0; i < 5; i++) { g.beginPath(); g.ellipse(r.x, r.y, r.R * 0.85, r.R * (0.2 + i * 0.15), i * 0.6 + r.hue, 0, 7); g.stroke(); }
    g.strokeStyle = col; g.lineWidth = 3; g.beginPath(); g.moveTo(r.x + r.R * 0.8, r.y + r.R * 0.3);
    g.quadraticCurveTo(r.x + r.R * 1.3, r.y + r.R * 0.9, r.x + r.R * 1.1, r.y + r.R * 1.3); g.stroke();
  } else if (st === 'waterfall') { // wet dark boulder with foam around it
    g.fillStyle = 'rgba(255,255,255,.55)'; blob(g, r, 0, 0, 1.18); g.fill();
    g.fillStyle = '#4a3f38'; blob(g, r, 0, 0, 1); g.fill();
    g.fillStyle = '#6a5a4e'; blob(g, r, -r.R * 0.15, -r.R * 0.2, 0.55); g.fill();
    g.fillStyle = 'rgba(255,255,255,.3)'; circle(g, r.x - r.R * 0.3, r.y - r.R * 0.35, r.R * 0.12);
  } else if (st === 'castle') { // fallen castle masonry: a tumble of cut stone blocks with moss
    g.fillStyle = 'rgba(0,0,0,.3)'; blob(g, r, 6, 7, 0.95); g.fill();
    const k = r.R * 0.48, rot = r.hue * 0.7;
    for (const [dx, dy, a2, sh] of [[-0.35, -0.2, 0.2, '#9a917e'], [0.35, -0.15, -0.35, '#a89f8a'], [0, 0.35, 0.55, '#8c8370'], [0.05, -0.05, 0.1, '#b4ab96']]) {
      g.save(); g.translate(r.x + Math.cos(rot) * dx * r.R - Math.sin(rot) * dy * r.R, r.y + Math.sin(rot) * dx * r.R + Math.cos(rot) * dy * r.R); g.rotate(a2 + rot);
      g.fillStyle = sh; g.fillRect(-k, -k * 0.7, k * 2, k * 1.4);
      g.strokeStyle = '#6b6252'; g.lineWidth = 1.5; g.strokeRect(-k, -k * 0.7, k * 2, k * 1.4);
      g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(-k, -k * 0.7, k * 2, k * 0.25);
      g.restore();
    }
    g.fillStyle = '#5f8a3a'; circle(g, r.x - r.R * 0.4, r.y + r.R * 0.35, r.R * 0.16); circle(g, r.x + r.R * 0.45, r.y - r.R * 0.4, r.R * 0.12);
  } else if (st === 'medieval') { // grey castle stone (and boulders from catapults)
    g.fillStyle = 'rgba(0,0,0,.28)'; blob(g, r, 5, 6, 1); g.fill();
    g.fillStyle = r.boulder ? '#9a9286' : '#857f74'; blob(g, r, 0, 0, 1); g.fill();
    g.fillStyle = '#aaa396'; blob(g, r, -r.R * 0.18, -r.R * 0.2, 0.55); g.fill();
    if (!r.boulder) { g.fillStyle = '#5f8a3a'; circle(g, r.x + r.R * 0.35, r.y + r.R * 0.3, r.R * 0.2); }
  } else { // river rock (pirate rocks are a little browner)
    g.fillStyle = 'rgba(255,255,255,.35)'; blob(g, r, 0, 0, 1.18); g.fill();
    g.fillStyle = 'rgba(0,0,0,.25)'; blob(g, r, 5, 6, 1); g.fill();
    g.fillStyle = st === 'pirate' ? '#8a7f72' : '#7d858f'; blob(g, r, 0, 0, 1); g.fill();
    g.fillStyle = st === 'pirate' ? '#b1a593' : '#a5adb6'; blob(g, r, -r.R * 0.18, -r.R * 0.2, 0.6); g.fill();
  }
  if (f < 1) { cracks(g, r, f, 'rgba(30,30,35,.8)'); healthBar(g, r.x, r.y - r.R - 14, 40, f); }
}

/* ---------- floating things: logs and barrels ---------- */
export function drawFloater(g, l, t) {
  g.save(); g.translate(l.x, l.y); g.rotate(l.a);
  if (l.kind === 'barrel') {
    g.fillStyle = 'rgba(0,0,0,.22)'; circle(g, 4, 5, l.rad);
    g.fillStyle = '#9a6234'; circle(g, 0, 0, l.rad);
    g.strokeStyle = '#3b3b40'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, l.rad - 2, 0, 7); g.stroke(); g.beginPath(); g.arc(0, 0, l.rad * 0.55, 0, 7); g.stroke();
    g.fillStyle = '#5a3a1c'; circle(g, 0, 0, 3);
  } else {
    g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.roundRect(-l.len / 2 + 4, -l.rad + 5, l.len, l.rad * 2, l.rad); g.fill();
    g.fillStyle = '#8a5a2b'; g.beginPath(); g.roundRect(-l.len / 2, -l.rad, l.len, l.rad * 2, l.rad); g.fill();
    g.strokeStyle = 'rgba(60,35,10,.5)'; g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(-l.len / 2 + 10, -3); g.lineTo(l.len / 2 - 14, -3); g.moveTo(-l.len / 2 + 18, 4); g.lineTo(l.len / 2 - 8, 4); g.stroke();
    g.fillStyle = '#d4a06a'; g.beginPath(); g.ellipse(l.len / 2 - 3, 0, 3, l.rad - 1, 0, 0, 7); g.fill();
  }
  g.restore();
  if (l.hp < l.max) healthBar(g, l.x, l.y - l.rad - 16, 44, l.hp / l.max);
}


/* ---------- pirate flag (just for looks: nothing collides with it) ---------- */
export function drawPirateFlag(g, ship, t) {
  const m = ship.toWorld(0, 0), wave = t * 6 + ship.flag;
  g.save(); g.translate(m.x, m.y); if (ship.flagScale) g.scale(ship.flagScale, ship.flagScale);
  g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(14, 18, 26, 9, 0, 0, 7); g.fill(); // shadow
  g.fillStyle = '#3b2412'; g.beginPath(); g.arc(0, 0, 5, 0, 7); g.fill();                    // mast
  // flag streams back from the mast, rippling
  const L = 46, H = 30;
  g.beginPath(); g.moveTo(0, -H / 2);
  for (let i = 0; i <= 8; i++) g.lineTo(-L * i / 8, -H / 2 + Math.sin(wave - i * 0.8) * 3.5 * i / 8);
  for (let i = 8; i >= 0; i--) g.lineTo(-L * i / 8, H / 2 + Math.sin(wave - i * 0.8) * 3.5 * i / 8);
  const ghost = ship.kind === 'ghost'; // ghost ships fly a tattered, glowing pale flag
  if (ship.torn) { // ragged: the end is ripped into tatters
    g.closePath(); g.save(); g.clip(); g.fillStyle = 'rgba(190,255,225,.6)'; g.fill();
    g.globalCompositeOperation = 'destination-out';
    for (const [x, y, r] of [[-L, -9, 9], [-L, 6, 10], [-L + 6, -H / 2, 7], [-L + 4, H / 2, 8], [-16, H / 2 - 2, 5], [-8, -H / 2 + 1, 4], [-38, 1, 3.5]]) { g.beginPath(); g.moveTo(x + r, y); for (let k = 1; k <= 6; k++) g.lineTo(x + Math.cos(k * 1.05) * r * (k % 2 ? 0.55 : 1), y + Math.sin(k * 1.05) * r * (k % 2 ? 0.55 : 1)); g.fill(); }
    g.restore();
    g.beginPath(); g.moveTo(0, -H / 2);
    for (let i = 0; i <= 8; i++) g.lineTo(-L * i / 8, -H / 2 + Math.sin(wave - i * 0.8) * 3.5 * i / 8);
    for (let i = 8; i >= 0; i--) g.lineTo(-L * i / 8, H / 2 + Math.sin(wave - i * 0.8) * 3.5 * i / 8);
  }
  g.closePath(); if (!ship.torn) { g.fillStyle = ghost ? 'rgba(190,255,225,.6)' : '#111114'; g.fill(); }
  g.strokeStyle = ghost ? 'rgba(220,255,240,.8)' : '#2a2a30'; g.lineWidth = 1.5; g.stroke();
  // skull and crossbones
  const sy = Math.sin(wave - 3.2) * 1.5;
  g.strokeStyle = ghost ? '#2a5a48' : '#f2f2f2'; g.lineWidth = 3; g.lineCap = 'round';
  g.beginPath(); g.moveTo(-33, -8 + sy); g.lineTo(-13, 8 + sy); g.moveTo(-33, 8 + sy); g.lineTo(-13, -8 + sy); g.stroke();
  g.fillStyle = ghost ? '#2a5a48' : '#f2f2f2'; g.beginPath(); g.arc(-23, -2 + sy, 7, 0, 7); g.fill(); g.fillRect(-27, 3 + sy, 8, 5);
  g.fillStyle = '#111114'; g.beginPath(); g.arc(-26, -3 + sy, 2, 0, 7); g.arc(-20, -3 + sy, 2, 0, 7); g.fill();
  g.restore();
}

/* ---------- hazard zones ---------- */
export function drawZone(g, z, t) {
  if (z.skin === 'sludge' || z.skin === 'spores' || z.skin === 'honey') return drawSludge(g, z, t);
  g.save(); g.translate(z.x, z.y); g.rotate(z.a);
  if (z.k === 'sticky') {
    g.fillStyle = 'rgba(255,90,170,.85)'; g.beginPath(); g.ellipse(0, 0, z.rx, z.ry, 0, 0, 7); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 5;
    g.beginPath(); for (let a = 0; a < 16; a += 0.25) g.lineTo(Math.cos(a + z.seed) * a / 16 * z.rx * 0.85, Math.sin(a + z.seed) * a / 16 * z.ry * 0.85); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(-z.rx * 0.35, -z.ry * 0.35, z.rx * 0.25, z.ry * 0.15, 0, 0, 7); g.fill();
  } else if (z.k === 'choc') {
    g.fillStyle = '#5a3214'; g.beginPath(); g.ellipse(0, 0, z.rx, z.ry, 0, 0, 7); g.fill();
    g.fillStyle = '#7a4520';
    for (let i = 0; i < 5; i++) { const a = z.seed + i * 1.3, k = 0.3 + (i % 3) * 0.2; g.beginPath(); g.ellipse(Math.cos(a) * z.rx * k, Math.sin(a) * z.ry * k, 18 + Math.sin(t * 2 + i) * 4, 8, a, 0, 7); g.fill(); }
    g.strokeStyle = 'rgba(255,220,180,.25)'; g.lineWidth = 3; g.beginPath(); g.ellipse(0, 0, z.rx * 0.97, z.ry * 0.95, 0, 3.6, 5.4); g.stroke();
  } else if (z.k === 'cute') { // cuteness overload: a pink cloud of floating hearts
    const gr = g.createRadialGradient(0, 0, 0, 0, 0, z.rx);
    gr.addColorStop(0, 'rgba(255,170,215,.75)'); gr.addColorStop(1, 'rgba(255,170,215,.15)');
    g.fillStyle = gr; g.beginPath(); g.ellipse(0, 0, z.rx, z.ry, 0, 0, 7); g.fill();
    for (let i = 0; i < 9; i++) {
      const a = z.seed + i * 0.7, k = 0.2 + (i % 4) * 0.18, hx = Math.cos(a) * z.rx * k, hy = Math.sin(a) * z.ry * k + Math.sin(t * 2 + i) * 8;
      const s = 6 + (i % 3) * 3 + Math.sin(t * 4 + i) * 1.5;
      g.fillStyle = i % 2 ? '#ff4f8b' : '#ffffff';
      g.beginPath(); g.moveTo(hx, hy + s * 0.9);
      g.bezierCurveTo(hx - s * 1.6, hy - s * 0.2, hx - s * 0.6, hy - s * 1.4, hx, hy - s * 0.4);
      g.bezierCurveTo(hx + s * 0.6, hy - s * 1.4, hx + s * 1.6, hy - s * 0.2, hx, hy + s * 0.9); g.fill();
    }
  } else { // lava flow
    const gr = g.createLinearGradient(0, -z.ry, 0, z.ry);
    gr.addColorStop(0, '#ff5a1a'); gr.addColorStop(0.5, '#ffb23a'); gr.addColorStop(1, '#ff5a1a');
    g.fillStyle = 'rgba(255,120,40,.3)'; g.beginPath(); g.ellipse(0, 0, z.rx * 1.08, z.ry * 1.6, 0, 0, 7); g.fill();
    g.fillStyle = gr; g.beginPath(); g.ellipse(0, 0, z.rx, z.ry, 0, 0, 7); g.fill();
    g.fillStyle = 'rgba(255,240,150,.8)';
    for (let i = 0; i < 6; i++) { const o = ((t * 60 + i * z.rx / 3) % (z.rx * 1.6)) - z.rx * 0.8; circle(g, o, Math.sin(i * 2.1 + z.seed) * z.ry * 0.4, 4); }
    g.fillStyle = 'rgba(60,20,10,.5)';
    for (let i = 0; i < 4; i++) { const o = ((t * 35 + i * z.rx / 2) % (z.rx * 1.6)) - z.rx * 0.8; g.beginPath(); g.ellipse(o, Math.cos(i * 1.7 + z.seed) * z.ry * 0.3, 14, 5, 0, 0, 7); g.fill(); }
  }
  g.restore();
}

/* ---------- black holes ---------- */
export function drawHole(g, h, t) {
  const gr = g.createRadialGradient(h.x, h.y, 10, h.x, h.y, 230);
  gr.addColorStop(0, 'rgba(0,0,0,.9)'); gr.addColorStop(0.3, 'rgba(70,20,120,.5)'); gr.addColorStop(1, 'rgba(70,20,120,0)');
  g.fillStyle = gr; circle(g, h.x, h.y, 230);
  g.save(); g.translate(h.x, h.y); g.rotate(t * 1.5);
  for (let i = 0; i < 3; i++) {
    g.strokeStyle = `rgba(${200 - i * 30},${140 + i * 30},255,${0.7 - i * 0.18})`; g.lineWidth = 6 - i * 1.5;
    g.beginPath(); g.ellipse(0, 0, 80 + i * 22, 30 + i * 10, i * 0.9, 0, 5); g.stroke();
  }
  g.restore();
  g.fillStyle = '#000'; circle(g, h.x, h.y, HAZARDS.hole.coreRadius * 0.8);
  g.strokeStyle = 'rgba(255,200,255,.8)'; g.lineWidth = 2; g.beginPath(); g.arc(h.x, h.y, HAZARDS.hole.coreRadius * 0.8, 0, 7); g.stroke();
}

/* ---------- dragons & fireballs ---------- */
export function drawDragon(g, d, t) {
  if (d.state === 'wait') return;
  const ang = Math.atan2(d.vy, d.vx || 1), flap = Math.sin(d.flap), K = HAZARDS.dragon.size || 1;
  g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.ellipse(d.x + 60 * K, d.y + 90 * K, 50 * K, 22 * K, ang, 0, 7); g.fill(); // shadow on the water
  g.save(); g.translate(d.x, d.y); g.rotate(ang); g.scale(K, K);
  // wings: a bony arm, three long fingers and skin stretched between them, folding as they beat
  for (const s of [-1, 1]) {
    const f = 46 + flap * 16, tip = [[14, f * 0.62], [-4, f * 1.18], [-24, f * 1.02], [-34, f * 0.62]], P = tip.map(([x, y]) => [x, y * s]), sh = [10, s * 5], bk = [-20, s * 5];
    const gr = g.createLinearGradient(0, s * 6, -8, s * f); gr.addColorStop(0, '#6a1210'); gr.addColorStop(0.6, '#a8281a'); gr.addColorStop(1, '#d8542a');
    g.fillStyle = gr; g.beginPath(); g.moveTo(...sh); g.lineTo(...P[0]); g.quadraticCurveTo(8, s * f * 0.95, ...P[1]);
    g.quadraticCurveTo(-12, s * f * 0.86, ...P[2]); g.quadraticCurveTo(-24, s * f * 0.7, ...P[3]); g.quadraticCurveTo(-22, s * f * 0.32, ...bk); g.closePath(); g.fill();
    g.strokeStyle = '#4a0a0a'; g.lineCap = 'round'; g.lineWidth = 1.5; for (const q of [P[1], P[2], P[3]]) { g.beginPath(); g.moveTo(...P[0]); g.quadraticCurveTo((P[0][0] + q[0]) / 2 - 3, (P[0][1] + q[1]) / 2 - s * 4, ...q); g.stroke(); }
    g.strokeStyle = '#c8382a'; g.lineWidth = 4.2; g.beginPath(); g.moveTo(...sh); g.lineTo(...P[0]); g.stroke();
    g.strokeStyle = '#d8b88a'; g.lineWidth = 1.8; g.beginPath(); g.moveTo(...P[0]); g.lineTo(P[0][0] + 5, P[0][1] + s * 4); g.stroke(); // wing claw
  }
  // tail: tapering links that sway, ending in a spade
  const tail = Array.from({ length: 9 }, (_, i) => [-22 - i * 5.4, Math.sin(t * 4 - i * 0.55) * i * 1.25]);
  tail.forEach(([x, y], i) => { g.fillStyle = i % 2 ? '#a82218' : '#c42a1e'; circle(g, x, y, 7 - i * 0.62); });
  const [tx, ty] = tail[8]; g.fillStyle = '#7a1414'; g.beginPath(); g.moveTo(tx + 2, ty); g.lineTo(tx - 5, ty - 7); g.lineTo(tx - 14, ty); g.lineTo(tx - 5, ty + 7); g.closePath(); g.fill();
  // legs tucked back
  g.fillStyle = '#9a1e16'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(-14, s * 10, 8, 4, s * 0.5, 0, 7); g.fill(); g.fillStyle = '#d8b88a'; circle(g, -21, s * 12.5, 1.3); circle(g, -20, s * 14.5, 1.3); g.fillStyle = '#9a1e16'; }
  // body, neck, scales and a row of spines down the back
  g.fillStyle = '#c42a1e'; g.beginPath(); g.ellipse(-2, 0, 25, 11, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(14, -8); g.quadraticCurveTo(26, -6, 32, -5); g.lineTo(32, 5); g.quadraticCurveTo(26, 6, 14, 8); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(90,8,8,.55)'; g.lineWidth = 0.9; for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const x = -20 + i * 5; g.beginPath(); g.arc(x, s * 4.6, 2.6, -1.2, 1.2); g.stroke(); if (i > 1 && i < 7) { g.beginPath(); g.arc(x - 2, s * 8, 2.2, -1.2, 1.2); g.stroke(); } }
  g.fillStyle = '#ffb04a'; for (let i = 0; i < 9; i++) { const x = 24 - i * 6, w = 2.6 - Math.abs(i - 4) * 0.25; g.beginPath(); g.moveTo(x + 3, 0); g.lineTo(x - 2, -w); g.lineTo(x - 5, 0); g.lineTo(x - 2, w); g.closePath(); g.fill(); }
  // head: snout, nostrils with a wisp of smoke, brow ridges, slit eyes, swept horns
  g.fillStyle = '#e8d8b0'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(33, s * 5); g.quadraticCurveTo(24, s * 9, 15, s * 15); g.quadraticCurveTo(27, s * 13, 37, s * 6.5); g.closePath(); g.fill(); }
  g.fillStyle = '#d83a26'; g.beginPath(); g.moveTo(28, -6); g.quadraticCurveTo(36, -9.5, 42, -6); g.quadraticCurveTo(50, -5, 53, -2.6); g.lineTo(53, 2.6); g.quadraticCurveTo(50, 5, 42, 6); g.quadraticCurveTo(36, 9.5, 28, 6); g.closePath(); g.fill();
  g.fillStyle = '#8a1812'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(39, s * 6.4, 5, 1.6, s * 0.25, 0, 7); g.fill(); circle(g, 51, s * 1.6, 0.9); }
  g.fillStyle = '#ffd23f'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(40, s * 4.4, 2.6, 1.7, s * 0.25, 0, 7); g.fill(); } g.fillStyle = '#1a0a08'; g.fillRect(38.6, -4.9, 3, 0.9); g.fillRect(38.6, 4, 3, 0.9);
  g.restore();
}

export function drawFireball(g, f) { // a white-hot core in rolling flame, with a ragged burning tail
  const n = Math.hypot(f.vx, f.vy) || 1, K = HAZARDS.dragon.fireSize || 1, ux = f.vx / n, uy = f.vy / n, now = performance.now() / 1000, op = g.globalCompositeOperation;
  g.globalCompositeOperation = 'lighter';
  for (let i = 9; i >= 0; i--) {
    const w = Math.sin(now * 22 + i * 1.9) * i * 0.9 * K, x = f.x - ux * i * 6.5 * K - uy * w, y = f.y - uy * i * 6.5 * K + ux * w, r = (15 - i * 1.15) * K, gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, `rgba(255,${200 - i * 14},${90 - i * 9},${0.62 - i * 0.045})`); gr.addColorStop(1, 'rgba(255,60,10,0)'); g.fillStyle = gr; circle(g, x, y, r);
  }
  const c = g.createRadialGradient(f.x, f.y, 0, f.x, f.y, 9 * K); c.addColorStop(0, '#ffffff'); c.addColorStop(0.5, '#ffe89a'); c.addColorStop(1, 'rgba(255,150,40,0)'); g.fillStyle = c; circle(g, f.x, f.y, 9 * K);
  g.globalCompositeOperation = op;
}


/* ================= stage enemies ================= */

// Viking sail (striped, square, with shields along the sides) or battleship deck (bridge + gun turrets)
export function drawShipTop(g, ship, t) {
  const kind = ship.kind;
  if (kind === 'viking') {
    // shields along both rails
    for (const b of ship.blocks) {
      if (b.r !== 0 && b.r !== 2) continue;
      const p = ship.pos(b), side = b.r === 0 ? -1 : 1, nx = -Math.sin(ship.a) * side * 10, ny = Math.cos(ship.a) * side * 10;
      g.fillStyle = (b.c % 2) ? '#c8342c' : '#f2e3c0'; circle(g, p.x + nx, p.y + ny, 7);
      g.strokeStyle = '#3b2410'; g.lineWidth = 1.5; g.beginPath(); g.arc(p.x + nx, p.y + ny, 7, 0, 7); g.stroke();
    }
    // dragon head at the bow
    const bow = ship.blocks.reduce((a, b) => (b.c > a.c ? b : a), ship.blocks[0]);
    const bp = ship.pos(bow);
    g.save(); g.translate(bp.x, bp.y); g.rotate(ship.a);
    g.fillStyle = '#c99a3a'; g.beginPath(); g.moveTo(8, -6); g.lineTo(24, -4); g.lineTo(28, 0); g.lineTo(24, 4); g.lineTo(8, 6); g.fill();
    g.fillStyle = '#2a1608'; circle(g, 21, -2, 1.6);
    g.restore();
    // the sail (billows with the wind)
    const m = ship.toWorld(0, 0);
    g.save(); g.translate(m.x, m.y); g.rotate(ship.a);
    g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(-6, -40, 18, 84);
    const bil = Math.sin(t * 2 + ship.flag) * 3;
    g.beginPath(); g.moveTo(-4, -42); g.quadraticCurveTo(10 + bil, 0, -4, 42); g.lineTo(-12, 42); g.quadraticCurveTo(2 + bil, 0, -12, -42); g.closePath();
    g.save(); g.clip();
    for (let i = 0; i < 7; i++) { g.fillStyle = i % 2 ? '#f2e3c0' : '#b02a2a'; g.fillRect(-20, -42 + i * 12, 40, 12); }
    g.restore();
    g.fillStyle = '#3b2412'; g.fillRect(-10, -44, 4, 88);
    g.restore();
    return;
  }
  // battleship: grey bridge and two turrets that track your boat
  const m = ship.toWorld(0, 0);
  g.save(); g.translate(m.x, m.y); g.rotate(ship.a);
  // superstructure: deck stripe, bridge tower, funnels
  g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(-36, -40, 80, 84);
  g.fillStyle = '#4f5861'; g.fillRect(-230, -6, 460, 12);
  g.fillStyle = '#8a949e'; g.fillRect(-42, -44, 76, 84);
  g.fillStyle = '#3d454d'; g.fillRect(-30, -32, 50, 12);
  g.fillStyle = '#c9d4de'; g.fillRect(-34, -10, 56, 26);
  g.fillStyle = '#2b3137'; circle(g, -10, 28, 9); circle(g, 14, 28, 9);
  g.fillStyle = '#3d454d'; g.fillRect(-4, -60, 6, 22);
  g.restore();
  const T = HAZARDS.battleship.turrets;
  T.forEach((off, i) => {
    const p = ship.toWorld(off, 0), rec = (ship.recoil?.[i] || 0) * 9;
    g.fillStyle = 'rgba(0,0,0,.3)'; circle(g, p.x + 4, p.y + 5, 25);
    g.fillStyle = '#6b757f'; circle(g, p.x, p.y, 24);
    g.save(); g.translate(p.x, p.y); g.rotate(ship.aim ?? ship.a);
    g.fillStyle = '#3d454d'; g.fillRect(10 - rec, -9, 44, 6); g.fillRect(10 - rec, 3, 44, 6);
    g.restore();
    g.fillStyle = '#9aa6b2'; circle(g, p.x - 5, p.y - 5, 8);
  });
  // flag
  const f = ship.toWorld(-250, 0), wv = t * 6 + ship.flag;
  g.fillStyle = '#3d454d'; circle(g, f.x, f.y, 3);
  g.save(); g.translate(f.x, f.y);
  g.beginPath(); g.moveTo(0, -8); for (let i = 0; i <= 6; i++) g.lineTo(-24 * i / 6, -8 + Math.sin(wv - i) * 2 * i / 6);
  for (let i = 6; i >= 0; i--) g.lineTo(-24 * i / 6, 8 + Math.sin(wv - i) * 2 * i / 6); g.closePath();
  g.fillStyle = '#2b2f36'; g.fill(); g.fillStyle = '#ff5a3d'; g.fillRect(-16, -3, 8, 6);
  g.restore();
}

// UFO: shadow on the water, a spinning saucer with lights, and a lock-on ring while it charges
export function drawUfo(g, u, t) {
  const bob = Math.sin(u.bob * 2.5) * 5, x = u.x, y = u.y - 90 + bob;
  g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.ellipse(u.x + 20, u.y + 30, 50, 18, 0, 0, 7); g.fill();
  g.fillStyle = '#7b8794'; g.beginPath(); g.ellipse(x, y, 54, 20, 0, 0, 7); g.fill();
  g.fillStyle = '#aab6c2'; g.beginPath(); g.ellipse(x, y - 3, 50, 15, 0, 0, 7); g.fill();
  g.fillStyle = 'rgba(140,255,200,.75)'; g.beginPath(); g.ellipse(x, y - 10, 22, 14, 0, Math.PI, 0); g.fill();
  g.fillStyle = '#5aff7a'; circle(g, x - 5, y - 13, 3); circle(g, x + 6, y - 14, 3); // little alien eyes
  for (let i = 0; i < 8; i++) {
    const a = t * 3 + i * Math.PI / 4, lx = x + Math.cos(a) * 42, ly = y + Math.sin(a) * 12;
    g.fillStyle = (i + Math.floor(t * 6)) % 2 ? '#ffe75a' : '#ff5ad1'; circle(g, lx, ly, 3);
  }
  if (u.need && u.lock > 0 && u.state === 'hunt') { // lock-on progress ring
    g.strokeStyle = '#ff4a4a'; g.lineWidth = 4;
    g.beginPath(); g.arc(x, y + 34, 18, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (u.lock / u.need)); g.stroke();
  }
  if (u.fizzle) { g.fillStyle = '#ffe75a'; g.font = '16px "Lilita One", sans-serif'; g.textAlign = 'center'; g.fillText('JAMMED!', x, y - 30); g.textAlign = 'left'; }
}

// Tractor beam from the UFO down to the boat
export function drawBeam(g, u, boat, t) {
  const bob = Math.sin(u.bob * 2.5) * 5, x = u.x, y = u.y - 80 + bob;
  const tx = u.state === 'carry' ? boat.x : u.x, ty = u.state === 'carry' ? boat.y : u.y + 40;
  const col = u.fizzle ? '255,230,90' : '235,255,140';
  const flick = u.fizzle ? 0.5 + Math.random() * 0.5 : 1;
  const gr = g.createLinearGradient(x, y, tx, ty);
  gr.addColorStop(0, `rgba(${col},${0.75 * flick})`); gr.addColorStop(1, `rgba(${col},${0.3 * flick})`);
  g.fillStyle = gr;
  g.beginPath(); g.moveTo(x - 16, y); g.lineTo(x + 16, y); g.lineTo(tx + 120, ty); g.lineTo(tx - 120, ty); g.closePath(); g.fill();
  g.strokeStyle = `rgba(255,255,255,${0.6 * flick})`; g.lineWidth = 2; g.stroke();
  g.strokeStyle = `rgba(${col},.8)`; g.lineWidth = 2.5;
  for (let i = 0; i < 3; i++) { const f = ((t * 1.5 + i / 3) % 1); g.beginPath(); g.ellipse(x + (tx - x) * f, y + (ty - y) * f, 16 + 104 * f, 5 + 20 * f, 0, 0, 7); g.stroke(); }
}

// Mosasaur seen from above, half under water: long body, four flippers, tail fluke, snapping jaws
export function drawMosasaur(g, m, t) {
  if (m.skin === 'croc') { drawCroc(g, m, t, (HAZARDS.mosasaur.size || 1) * 0.85, drawTopJaws); if (m.hp < m.max && m.alpha > 0.5) healthBar(g, m.x, m.y - 40 * (HAZARDS.mosasaur.size || 1), 90, m.hp / m.max); return; }
  if (m.skin === 'shark') { drawShark(g, m, t, HAZARDS.mosasaur.size || 1); if (m.hp < m.max && m.alpha > 0.5) healthBar(g, m.x, m.y - 40 * (HAZARDS.mosasaur.size || 1), 90, m.hp / m.max); return; }
  g.save(); g.globalAlpha = Math.max(0, m.alpha);
  const k = HAZARDS.mosasaur.size || 1;
  g.translate(m.x, m.y); g.rotate(m.a); g.scale(k, k);
  const sw = Math.sin(m.swim), body = m.flash > 0 ? '#9ed6b8' : '#3f6f5a', belly = '#6f9a80';
  g.fillStyle = 'rgba(0,30,40,.25)'; g.beginPath(); g.ellipse(6, 8, 70, 18, 0, 0, 7); g.fill();
  const dark = m.flash > 0 ? '#7ab898' : '#2a5044', stripe = m.flash > 0 ? '#c8f0d8' : '#1e3c36';
  // tail: tapering, swaying, with a forked fluke
  g.lineCap = 'round'; for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? dark : body; const x = -34 - i * 5.6, y = sw * (i * i) * 0.32; circle(g, x, y, 10 - i * 0.95); }
  const ex = -78, ey = sw * 17; g.fillStyle = dark; g.beginPath(); g.moveTo(ex + 6, ey); g.quadraticCurveTo(ex - 6, ey - 5, ex - 19, ey - 17); g.quadraticCurveTo(ex - 9, ey - 3, ex - 9, ey); g.quadraticCurveTo(ex - 9, ey + 3, ex - 17, ey + 14); g.quadraticCurveTo(ex - 6, ey + 5, ex + 6, ey); g.fill();
  // flippers: broad paddles with finger bones showing through
  for (const [fx, s] of [[18, 1], [18, -1], [-18, 1], [-18, -1]]) {
    g.save(); g.translate(fx, s * 11); g.rotate(s * (0.7 + sw * 0.25 * (fx > 0 ? 1 : -1))); const L = fx > 0 ? 27 : 20;
    g.fillStyle = dark; g.beginPath(); g.moveTo(-6, 0); g.quadraticCurveTo(-10, s * L * 0.6, -1, s * L); g.quadraticCurveTo(8, s * L * 0.7, 7, 0); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(150,200,175,.45)'; g.lineWidth = 1; for (const q of [-3.5, 0, 3.5]) { g.beginPath(); g.moveTo(q, s * 3); g.lineTo(q * 0.8 - 1, s * L * 0.8); g.stroke(); } g.restore();
  }
  // body: striped back, pale sides, scales and a bony ridge
  g.fillStyle = belly; g.beginPath(); g.ellipse(0, 0, 44, 16, 0, 0, 7); g.fill();
  g.fillStyle = body; g.beginPath(); g.ellipse(-1, 0, 43, 12.5, 0, 0, 7); g.fill();
  g.fillStyle = stripe; for (let i = 0; i < 7; i++) { const x = -30 + i * 10, w = 11 * Math.sqrt(Math.max(0, 1 - (x / 44) ** 2)); g.beginPath(); g.moveTo(x - 2.4, -w); g.quadraticCurveTo(x + 2.5, 0, x - 2.4, w); g.lineTo(x + 1.6, w); g.quadraticCurveTo(x + 5.5, 0, x + 1.6, -w); g.closePath(); g.globalAlpha = Math.max(0, m.alpha) * 0.6; g.fill(); } g.globalAlpha = Math.max(0, m.alpha);
  g.strokeStyle = 'rgba(15,40,34,.4)'; g.lineWidth = 0.8; for (let i = 0; i < 13; i++) for (const s of [-1, 1]) { g.beginPath(); g.arc(-32 + i * 5.2, s * (4.5 + (i % 2) * 3), 2.4, 1.9, 4.4); g.stroke(); }
  g.fillStyle = '#9ac8ae'; for (let i = 0; i < 11; i++) { const x = 30 - i * 6.4; g.beginPath(); g.moveTo(x + 2.8, 0); g.lineTo(x - 1.6, -2); g.lineTo(x - 3.8, 0); g.lineTo(x - 1.6, 2); g.closePath(); g.fill(); }
  g.fillStyle = body; g.beginPath(); g.moveTo(24, -11); g.quadraticCurveTo(34, -11.5, 40, -10); g.lineTo(40, 10); g.quadraticCurveTo(34, 11.5, 24, 11); g.closePath(); g.fill(); // neck
  // head: the mouth opens toward you (seen from above) when it lunges
  drawTopJaws(g, 34, 32, 10, m.jaw, body, belly);
  for (const s of [-1, 1]) { g.fillStyle = dark; g.beginPath(); g.ellipse(41, s * 7.6, 5, 2.6, 0, 0, 7); g.fill(); g.fillStyle = '#ffdd55'; circle(g, 42, s * 7, 2.3); g.fillStyle = '#141008'; g.fillRect(40.6, s * 7 - 0.5, 3, 1); }
  g.restore();
  if (m.hp < m.max && m.alpha > 0.5) healthBar(g, m.x, m.y - 40 * (HAZARDS.mosasaur.size || 1), 90, m.hp / m.max);
}

// Catapult on the bank: wooden frame, throwing arm that swings when it fires
export function drawCatapult(g, c, t) {
  g.save(); g.translate(c.x, c.y); g.rotate(c.aim);
  g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(-26, -20, 52, 44);
  g.fillStyle = '#7a4a1f'; g.fillRect(-28, -22, 52, 8); g.fillRect(-28, 14, 52, 8);
  g.fillStyle = '#5c3814'; g.fillRect(-28, -22, 8, 44); g.fillRect(16, -22, 8, 44);
  g.fillStyle = '#3b2a1a'; for (const [x, y] of [[-24, -26], [20, -26], [-24, 26], [20, 26]]) circle(g, x, y, 6);
  const swing = c.arm > 0 ? c.arm : 0, len = 18 + 26 * (1 - swing);
  g.strokeStyle = '#a0703f'; g.lineWidth = 7; g.lineCap = 'round';
  g.beginPath(); g.moveTo(-6, 0); g.lineTo(-6 + (swing > 0.5 ? len : -len), 0); g.stroke();
  if (swing < 0.3) { g.fillStyle = '#8d8a82'; circle(g, -6 - len, 0, 8); }
  g.restore();
}

// Where a boulder or shell will land: a shrinking red ring on the water
export function drawLobMarker(g, l, t) {
  const f = l.t / l.dur;
  g.strokeStyle = `rgba(255,60,40,${0.35 + f * 0.5})`; g.lineWidth = 3;
  g.beginPath(); g.arc(l.tx, l.ty, l.rad * (1.6 - f * 0.6), 0, 7); g.stroke();
  g.fillStyle = `rgba(255,60,40,${0.08 + f * 0.15})`; circle(g, l.tx, l.ty, l.rad);
  g.strokeStyle = `rgba(255,60,40,${0.4 + f * 0.4})`; g.lineWidth = 2;
  g.beginPath(); g.moveTo(l.tx - 10, l.ty); g.lineTo(l.tx + 10, l.ty); g.moveTo(l.tx, l.ty - 10); g.lineTo(l.tx, l.ty + 10); g.stroke();
}

// The boulder or shell itself, flying in an arc (shadow on the water below it)
export function drawLob(g, l, t) {
  if (SV_SHOTS.has(l.kind)) return drawSvShot(g, l, t);
  if (Z_SHOTS.has(l.kind)) return drawZShot(g, l, t);
  if (['lava', 'bolt', 'tentacle', 'anvil', 'honey'].includes(l.kind)) return drawStrike(g, l, t);
  const f = Math.min(1, l.t / l.dur), x = l.x0 + (l.tx - l.x0) * f, y = l.y0 + (l.ty - l.y0) * f;
  const h = l.drop ? (1 - f) * 220 : Math.sin(f * Math.PI) * (l.kind === 'shell' ? 140 : l.kind === 'present' ? 180 : 240);
  g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(x, y, 12, 6, 0, 0, 7); g.fill();
  if (l.kind === 'gumdrop') return drawGumdrop(g, x, y, h, l, t);
  if (l.kind === 'acid') { // a falling drop of green acid
    g.fillStyle = 'rgba(120,255,60,.25)'; g.beginPath(); g.ellipse(x, y, l.rad * (0.4 + Math.min(1, l.t / l.dur) * 0.6), l.rad * 0.5, 0, 0, 7); g.fill();
    g.fillStyle = '#aaff3a'; g.beginPath(); g.moveTo(x, y - h - 14); g.quadraticCurveTo(x + 8, y - h, x, y - h + 6); g.quadraticCurveTo(x - 8, y - h, x, y - h - 14); g.fill();
    g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.arc(x - 2, y - h - 2, 1.6, 0, 7); g.fill(); return;
  }
  if (l.kind === 'present') { // wrapped present with a ribbon and bow
    g.save(); g.translate(x, y - h); g.rotate(l.spin + t * 3);
    g.fillStyle = l.color || '#c8342c'; g.fillRect(-11, -11, 22, 22);
    g.fillStyle = '#ffd84a'; g.fillRect(-2.5, -11, 5, 22); g.fillRect(-11, -2.5, 22, 5);
    g.beginPath(); g.ellipse(-4, -12, 4, 3, -0.5, 0, 7); g.ellipse(4, -12, 4, 3, 0.5, 0, 7); g.fill();
    g.restore();
  } else if (l.kind === 'shell') {
    g.save(); g.translate(x, y - h); g.rotate(Math.atan2(l.ty - l.y0, l.tx - l.x0));
    g.fillStyle = '#ffb347'; g.globalAlpha = 0.5; g.beginPath(); g.ellipse(-12, 0, 12, 4, 0, 0, 7); g.fill(); g.globalAlpha = 1;
    g.fillStyle = '#3d454d'; g.beginPath(); g.ellipse(0, 0, 9, 4.5, 0, 0, 7); g.fill();
    g.restore();
  } else {
    g.save(); g.translate(x, y - h); g.rotate(l.spin + t * 6);
    g.fillStyle = '#8d8a82'; circle(g, 0, 0, 13 + h * 0.02);
    g.fillStyle = '#6d6a62'; circle(g, -4, 3, 4); circle(g, 5, -3, 3);
    g.restore();
  }
}

// A little viking (seen from above): round body, horned helmet, swinging axe. Leaps in an arc when boarding.
export function drawViking(g, v, t) {
  const h = v.h * 70, s = 1.5 * (1 + v.h * 0.5);
  g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(v.x + 2, v.y + 3, 7, 4, 0, 0, 7); g.fill();
  g.save(); g.translate(v.x, v.y - h); g.scale(s, s);
  // axe swings while chopping
  const sw = v.state === 'fight' ? Math.sin(v.swing) * 1.2 : 0.6;
  g.save(); g.rotate(sw);
  g.strokeStyle = '#6b4423'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 0); g.lineTo(11, -2); g.stroke();
  g.fillStyle = '#c9ced4'; g.beginPath(); g.moveTo(9, -6); g.quadraticCurveTo(15, -3, 13, 3); g.lineTo(9, 1); g.closePath(); g.fill();
  g.restore();
  g.fillStyle = '#8a3a1e'; g.beginPath(); g.arc(0, 0, 6, 0, 7); g.fill();          // tunic
  g.fillStyle = '#e8a33a'; g.beginPath(); g.arc(1.5, 0, 3.5, -1, 1); g.fill();      // beard
  g.fillStyle = '#9aa3ab'; g.beginPath(); g.arc(-1, 0, 4.2, 0, 7); g.fill();        // helmet
  g.fillStyle = '#f2e3c0';                                                          // horns
  g.beginPath(); g.moveTo(-1, -3.5); g.lineTo(-5, -9); g.lineTo(0.5, -4.5); g.fill();
  g.beginPath(); g.moveTo(-1, 3.5); g.lineTo(-5, 9); g.lineTo(0.5, 4.5); g.fill();
  g.restore();
}
