// Art for the 10 stages added in 3.0: Haunted Bayou, Magma Run, Frostbite Floes, Jungle Rapids,
// Sandstorm Gulch, Sewer Sludge, Neon Canal, Megalodon Reef, Rubber Duck Pond and Storm Surge.
// Everything is drawn from above, in world coordinates.

import { Z_ROCKS } from './new-stages-art.js';
import { POWER } from '../power.js';
import { DECOR_Z, EDGE_Z, drawTreasureOverlay, drawWinParty } from './theme-art-z.js';
import { sfx } from '../audio/sound.js';
import { THEMES } from '../config.js';
import { ROCK_Y, DECOR_Y, EDGE_Y, drawBankerY, drawBallY, drawStrikeY, drawZoneY, drawOverlayY } from './theme-art-y.js';
const circle = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
const shadow = (g, x, y, r) => { g.fillStyle = 'rgba(0,0,0,.28)'; circle(g, x + 5, y + 6, r); };
// an irregular rock outline from the rock's own shape numbers (r.pts)
function blob(g, r, ox, oy, k) {
  g.beginPath();
  r.pts.forEach((p, i) => { const a = i / r.pts.length * Math.PI * 2; g.lineTo(r.x + ox + Math.cos(a) * r.R * p * k, r.y + oy + Math.sin(a) * r.R * p * k); });
  g.closePath();
}

/* ---------- rocks ---------- */
export const ROCK_X = {
  haunted(g, r) { // a mossy tombstone
    const k = r.R * 0.8;
    g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.roundRect(r.x - k * 0.7 + 6, r.y - k + 7, k * 1.4, k * 2, [k * 0.7, k * 0.7, 4, 4]); g.fill();
    g.fillStyle = '#8a8f88'; g.beginPath(); g.roundRect(r.x - k * 0.7, r.y - k, k * 1.4, k * 2, [k * 0.7, k * 0.7, 4, 4]); g.fill();
    g.fillStyle = '#a3a8a0'; g.beginPath(); g.roundRect(r.x - k * 0.55, r.y - k * 0.85, k * 1.1, k * 1.7, [k * 0.55, k * 0.55, 3, 3]); g.fill();
    g.fillStyle = '#5a5f58'; g.fillRect(r.x - 2, r.y - k * 0.55, 4, k * 0.8); g.fillRect(r.x - k * 0.25, r.y - k * 0.35, k * 0.5, 4); // cross
    g.fillStyle = '#4f7a3a'; circle(g, r.x - k * 0.45, r.y + k * 0.75, k * 0.25); circle(g, r.x + k * 0.3, r.y + k * 0.85, k * 0.18);
  },
  volcano(g, r, t) { // black basalt with glowing cracks
    g.fillStyle = 'rgba(255,90,20,.25)'; blob(g, r, 0, 0, 1.15); g.fill();
    g.fillStyle = 'rgba(0,0,0,.35)'; blob(g, r, 5, 6, 1); g.fill();
    g.fillStyle = '#2a2224'; blob(g, r, 0, 0, 1); g.fill();
    g.fillStyle = '#3e3437'; blob(g, r, -r.R * 0.15, -r.R * 0.2, 0.55); g.fill();
    g.strokeStyle = `rgba(255,${120 + Math.sin(t * 3 + r.x) * 40},30,.9)`; g.lineWidth = 2.2;
    g.beginPath(); g.moveTo(r.x - r.R * 0.5, r.y - r.R * 0.1); g.lineTo(r.x - r.R * 0.1, r.y + r.R * 0.15); g.lineTo(r.x + r.R * 0.2, r.y - r.R * 0.3);
    g.moveTo(r.x - r.R * 0.1, r.y + r.R * 0.15); g.lineTo(r.x + r.R * 0.05, r.y + r.R * 0.55); g.stroke();
  },
  arctic(g, r) { // an iceberg: white top, blue sides showing under the water
    g.fillStyle = 'rgba(120,200,240,.45)'; blob(g, r, 0, 0, 1.25); g.fill();
    g.fillStyle = 'rgba(20,60,100,.25)'; blob(g, r, 5, 7, 1); g.fill();
    g.fillStyle = '#d8f0ff'; blob(g, r, 0, 0, 1); g.fill();
    g.fillStyle = '#ffffff'; blob(g, r, -r.R * 0.12, -r.R * 0.15, 0.7); g.fill();
    g.strokeStyle = 'rgba(140,200,235,.9)'; g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(r.x - r.R * 0.3, r.y - r.R * 0.4); g.lineTo(r.x + r.R * 0.05, r.y); g.lineTo(r.x + r.R * 0.4, r.y + r.R * 0.1); g.stroke();
  },
  jungle(g, r) { // a mossy boulder with ferns growing on it
    g.fillStyle = 'rgba(0,0,0,.3)'; blob(g, r, 5, 6, 1); g.fill();
    g.fillStyle = '#5e5a48'; blob(g, r, 0, 0, 1); g.fill();
    g.fillStyle = '#3f7a2a'; blob(g, r, -r.R * 0.1, -r.R * 0.15, 0.7); g.fill();
    g.strokeStyle = '#6fbf3a'; g.lineWidth = 3; g.lineCap = 'round';
    for (let i = 0; i < 5; i++) { const a = i * 1.25 + r.hue; g.beginPath(); g.moveTo(r.x, r.y); g.quadraticCurveTo(r.x + Math.cos(a + 0.4) * r.R * 0.5, r.y + Math.sin(a + 0.4) * r.R * 0.5, r.x + Math.cos(a) * r.R * 0.85, r.y + Math.sin(a) * r.R * 0.85); g.stroke(); }
  },
  desert(g, r) { // a layered sandstone mesa
    g.fillStyle = 'rgba(80,40,10,.3)'; blob(g, r, 6, 7, 1); g.fill();
    g.fillStyle = '#b8643a'; blob(g, r, 0, 0, 1); g.fill();
    g.fillStyle = '#d4824e'; blob(g, r, 0, 0, 0.72); g.fill();
    g.fillStyle = '#e8a06a'; blob(g, r, 0, 0, 0.42); g.fill();
    g.fillStyle = '#5a8a3a'; circle(g, r.x + r.R * 0.15, r.y - r.R * 0.1, r.R * 0.12); // a little cactus on top
  },
  sewer(g, r) { // a rusty drum stuck in the muck
    const k = r.R * 0.8;
    g.fillStyle = 'rgba(0,0,0,.35)'; circle(g, r.x + 5, r.y + 6, k);
    g.fillStyle = '#7a4a2a'; circle(g, r.x, r.y, k);
    g.strokeStyle = '#5a3218'; g.lineWidth = 3; for (const m of [0.75, 0.45]) { g.beginPath(); g.arc(r.x, r.y, k * m, 0, 7); g.stroke(); }
    g.fillStyle = '#a0623a'; circle(g, r.x - k * 0.25, r.y - k * 0.3, k * 0.18);
    g.fillStyle = 'rgba(140,255,60,.55)'; g.beginPath(); g.ellipse(r.x + k * 0.3, r.y + k * 0.2, k * 0.35, k * 0.2, 0.5, 0, 7); g.fill(); // ooze
  },
  neon(g, r, t) { // a glowing bollard
    const k = r.R * 0.75, hue = ['#ff3df0', '#3df0ff', '#ffe23d', '#7dff3d'][r.hue % 4];
    g.fillStyle = 'rgba(0,0,0,.4)'; circle(g, r.x + 5, r.y + 6, k);
    g.save(); g.shadowColor = hue; g.shadowBlur = POWER.glow() ? 18 + Math.sin(t * 4 + r.x) * 6 : 0;
    g.fillStyle = '#1a1626'; circle(g, r.x, r.y, k);
    g.strokeStyle = hue; g.lineWidth = 4; g.beginPath(); g.arc(r.x, r.y, k * 0.8, 0, 7); g.stroke();
    g.restore();
    g.fillStyle = hue; circle(g, r.x, r.y, k * 0.25);
  },
  reef(g, r) { // coral heads, and sometimes a piece of shipwreck
    if (r.hue % 3 === 0) { // broken hull timbers
      g.fillStyle = 'rgba(0,40,60,.3)'; blob(g, r, 5, 6, 1); g.fill();
      g.save(); g.translate(r.x, r.y); g.rotate(r.hue);
      g.fillStyle = '#6b4423'; g.beginPath(); g.moveTo(-r.R, -r.R * 0.4); g.quadraticCurveTo(0, -r.R * 0.9, r.R, -r.R * 0.3); g.lineTo(r.R * 0.8, r.R * 0.4); g.quadraticCurveTo(0, r.R * 0.7, -r.R * 0.9, r.R * 0.3); g.closePath(); g.fill();
      g.strokeStyle = '#3e2410'; g.lineWidth = 2; for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(i * r.R * 0.35, -r.R * 0.6); g.lineTo(i * r.R * 0.35, r.R * 0.5); g.stroke(); }
      g.restore();
      return;
    }
    const cols = ['#ff7a8a', '#ffb347', '#c58aff', '#ff6fa8'], c = cols[r.hue % 4];
    g.fillStyle = 'rgba(0,60,80,.3)'; blob(g, r, 5, 6, 1); g.fill();
    g.fillStyle = '#e8d6a8'; blob(g, r, 0, 0, 0.9); g.fill();
    g.fillStyle = c;
    for (let i = 0; i < 7; i++) { const a = i * 0.9 + r.hue, d = r.R * (0.25 + (i % 3) * 0.2); circle(g, r.x + Math.cos(a) * d, r.y + Math.sin(a) * d, r.R * 0.22); }
    g.fillStyle = 'rgba(255,255,255,.4)'; for (let i = 0; i < 4; i++) { const a = i * 1.6 + r.hue; circle(g, r.x + Math.cos(a) * r.R * 0.4, r.y + Math.sin(a) * r.R * 0.4, 2); }
  },
  storm(g, r, t) { // a jagged black rock with waves crashing on it
    g.fillStyle = `rgba(255,255,255,${0.4 + Math.sin(t * 3 + r.x) * 0.2})`; blob(g, r, 0, 0, 1.22); g.fill();
    g.fillStyle = 'rgba(0,0,0,.35)'; blob(g, r, 5, 6, 1); g.fill();
    g.fillStyle = '#2f3438'; blob(g, r, 0, 0, 1); g.fill();
    g.fillStyle = '#454c52'; blob(g, r, -r.R * 0.2, -r.R * 0.2, 0.5); g.fill();
  },
};

/* ---------- bank scenery ---------- */
export const DECOR_X = {
  haunted(g, x, y, r, c, h, t) {
    if (h > 0.75) { // a gravestone and a little glowing wisp
      g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x - 6, y - 8, 16, 20);
      g.fillStyle = '#7a7f78'; g.beginPath(); g.roundRect(x - 8, y - 10, 16, 20, [8, 8, 1, 1]); g.fill();
      g.fillStyle = `rgba(160,255,200,${0.4 + Math.sin(t * 2 + h * 30) * 0.3})`; circle(g, x + 14, y - 14 + Math.sin(t * 1.5 + h * 9) * 4, 5);
      return;
    }
    g.strokeStyle = '#3a3428'; g.lineWidth = 3; g.lineCap = 'round'; // a dead twisty tree
    for (let i = 0; i < 5; i++) { const a = i * 1.26 + h * 9; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a + 0.5) * r * 0.6, y + Math.sin(a + 0.5) * r * 0.6, x + Math.cos(a) * r, y + Math.sin(a) * r); g.stroke(); }
    g.fillStyle = c; circle(g, x, y, r * 0.25);
  },
  volcano(g, x, y, r, c, h, t) { // a smoking vent glowing orange
    g.fillStyle = 'rgba(0,0,0,.3)'; circle(g, x + 4, y + 5, r);
    g.fillStyle = '#3a2620'; circle(g, x, y, r);
    g.fillStyle = `rgba(255,${110 + Math.sin(t * 4 + h * 20) * 50},20,.95)`; circle(g, x, y, r * 0.4);
    g.fillStyle = 'rgba(120,110,110,.35)'; circle(g, x + r * 0.6, y - r * 0.9 - (t * 10 + h * 50) % 20, r * 0.5);
  },
  arctic(g, x, y, r, c, h) {
    if (h > 0.8) { // a penguin watching
      g.fillStyle = 'rgba(0,0,0,.15)'; circle(g, x + 3, y + 3, 8);
      g.fillStyle = '#1e2230'; g.beginPath(); g.ellipse(x, y, 7, 9, 0, 0, 7); g.fill();
      g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(x + 1, y + 1, 4, 6, 0, 0, 7); g.fill();
      g.fillStyle = '#ffb000'; g.beginPath(); g.moveTo(x + 5, y - 2); g.lineTo(x + 10, y); g.lineTo(x + 5, y + 2); g.fill();
      return;
    }
    g.fillStyle = 'rgba(80,120,150,.18)'; circle(g, x + 5, y + 6, r); // snowy pine
    g.fillStyle = c; for (let i = 0; i < 3; i++) circle(g, x, y, r * (1 - i * 0.28));
    g.fillStyle = '#ffffff'; for (let i = 0; i < 5; i++) { const a = i * 1.26 + h * 7; circle(g, x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, r * 0.18); }
  },
  jungle(g, x, y, r, c, h) { // huge leafy plants, with the odd bright flower
    g.fillStyle = 'rgba(0,0,0,.2)'; circle(g, x + 6, y + 7, r);
    g.save(); g.translate(x, y); g.rotate(h * 6);
    for (let i = 0; i < 7; i++) { g.rotate(Math.PI * 2 / 7); g.fillStyle = i % 2 ? c : '#2f7f2a'; g.beginPath(); g.ellipse(r * 0.6, 0, r * 0.65, r * 0.26, 0, 0, 7); g.fill(); }
    g.restore();
    if (h > 0.7) { g.fillStyle = '#ff4f6a'; circle(g, x, y, r * 0.2); g.fillStyle = '#ffd84a'; circle(g, x, y, r * 0.08); }
  },
  desert(g, x, y, r, c, h) {
    if (h > 0.6) { // a cactus from above: round body with arms and spines
      g.fillStyle = 'rgba(80,40,10,.2)'; circle(g, x + 4, y + 5, r * 0.6);
      g.fillStyle = c; circle(g, x, y, r * 0.5); circle(g, x - r * 0.5, y, r * 0.25); circle(g, x + r * 0.45, y - r * 0.1, r * 0.22);
      g.fillStyle = '#e8f0d0'; for (let i = 0; i < 6; i++) { const a = i * 1.05; circle(g, x + Math.cos(a) * r * 0.35, y + Math.sin(a) * r * 0.35, 1.2); }
      return;
    }
    g.fillStyle = 'rgba(160,110,40,.35)'; g.beginPath(); g.ellipse(x, y, r * 1.3, r * 0.55, h * 3, 0, 7); g.fill(); // dune ripple
    g.strokeStyle = 'rgba(255,240,200,.6)'; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y, r * 1.1, r * 0.4, h * 3, 3.4, 5.6); g.stroke();
  },
  sewer(g, x, y, r, c, h) {
    if (h > 0.65) { // a pipe outlet dribbling slime
      g.fillStyle = 'rgba(0,0,0,.3)'; circle(g, x + 4, y + 5, r * 0.7);
      g.fillStyle = '#6a6a62'; circle(g, x, y, r * 0.7);
      g.fillStyle = '#1a1a18'; circle(g, x, y, r * 0.45);
      g.fillStyle = c; circle(g, x, y + r * 0.2, r * 0.2);
      return;
    }
    g.fillStyle = '#4a4a44'; g.fillRect(x - r * 0.6, y - r * 0.6, r * 1.2, r * 1.2); // a drain grate
    g.strokeStyle = '#2a2a26'; g.lineWidth = 2; for (let i = -1; i <= 1; i++) { g.beginPath(); g.moveTo(x + i * r * 0.35, y - r * 0.55); g.lineTo(x + i * r * 0.35, y + r * 0.55); g.stroke(); }
  },
  neon(g, x, y, r, c, h, t) { // glowing signs and towers
    const cols = ['#ff3df0', '#3df0ff', '#ffe23d'], col = cols[Math.floor(h * 30) % 3];
    g.fillStyle = '#0c0a14'; g.fillRect(x - r * 0.8, y - r * 0.8, r * 1.6, r * 1.6);
    g.save(); g.shadowColor = col; g.shadowBlur = POWER.glow() ? 12 + Math.sin(t * 5 + h * 40) * 5 : 0;
    g.strokeStyle = col; g.lineWidth = 3; g.strokeRect(x - r * 0.6, y - r * 0.6, r * 1.2, r * 1.2);
    if (h > 0.7) { g.beginPath(); g.arc(x, y, r * 0.3, 0, 7); g.stroke(); }
    g.restore();
  },
  reef(g, x, y, r, c, h) {
    if (h > 0.7) { // a beach umbrella
      g.fillStyle = 'rgba(0,0,0,.15)'; circle(g, x + 5, y + 6, r);
      for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#ff5a5a' : '#ffffff'; g.beginPath(); g.moveTo(x, y); g.arc(x, y, r, i * Math.PI / 4, (i + 1) * Math.PI / 4); g.fill(); }
      return;
    }
    g.fillStyle = 'rgba(0,0,0,.15)'; circle(g, x + 6, y + 7, r * 0.9); // palm
    g.save(); g.translate(x, y); g.rotate(h * 6); g.fillStyle = c;
    for (let i = 0; i < 6; i++) { g.rotate(Math.PI / 3); g.beginPath(); g.ellipse(r * 0.55, 0, r * 0.6, r * 0.2, 0, 0, 7); g.fill(); }
    g.fillStyle = '#7a5a2e'; circle(g, 0, 0, r * 0.18); g.restore();
  },
  ducks(g, x, y, r, c, h, t) { // bath bubbles and little ducks on the tiles
    if (h > 0.75) { drawDuck(g, x, y, 0.6, h * 6, t); return; }
    g.fillStyle = 'rgba(255,255,255,.7)'; for (let i = 0; i < 4; i++) circle(g, x + Math.cos(i * 1.7 + h * 9) * r * 0.5, y + Math.sin(i * 1.7 + h * 9) * r * 0.5, r * (0.25 + (i % 2) * 0.15));
    g.strokeStyle = 'rgba(120,200,240,.6)'; g.lineWidth = 1; for (let i = 0; i < 2; i++) { g.beginPath(); g.arc(x + i * r * 0.4, y - i * r * 0.3, r * 0.3, 0, 7); g.stroke(); }
  },
  storm(g, x, y, r, c, h, t) { // palms bending in the wind
    g.fillStyle = 'rgba(0,0,0,.2)'; circle(g, x + 6, y + 7, r * 0.9);
    g.save(); g.translate(x, y); g.rotate(-0.4 + Math.sin(t * 3 + h * 9) * 0.15); g.fillStyle = c;
    for (let i = 0; i < 5; i++) { g.beginPath(); g.ellipse(r * 0.6, (i - 2) * r * 0.16, r * 0.7, r * 0.14, (i - 2) * 0.2, 0, 7); g.fill(); }
    g.fillStyle = '#5a4a2e'; circle(g, 0, 0, r * 0.16); g.restore();
  },
};
// bank edge lines for the new stages: [colour, width, dash]
export const EDGE_X = {
  bison: ['rgba(70,110,30,.7)', 4, [2, 8]], meadow: ['rgba(70,120,30,.7)', 4, [2, 8]], zebracross: ['rgba(140,100,40,.7)', 4, [2, 8]],
  tundra: ['rgba(140,170,200,.8)', 4, [2, 8]], dunes: ['rgba(170,120,50,.7)', 4, [2, 8]],
  haunted: ['rgba(160,255,200,.35)', 3, [4, 12]], volcano: ['rgba(255,110,30,.8)', 4, []], arctic: ['#ffffff', 6, []],
  jungle: ['#3f8a2a', 6, [14, 8]], desert: ['#c89a50', 5, [26, 10]], sewer: ['#8aff3a', 3, [20, 8]],
  neon: ['rgba(255,61,240,.9)', 3, []], reef: ['rgba(255,255,255,.8)', 5, [10, 10]], ducks: ['#ffd23a', 5, [8, 8]],
  storm: ['rgba(255,255,255,.6)', 4, [30, 12]],
};

/* ---------- creatures and hazards ---------- */
// An open mouth seen from above. x0 = where the head starts, len = snout length, w = half-width,
// open = 0 (shut) .. 1 (wide). As it opens, the upper jaw tilts up toward you (so it looks shorter) and
// you see down into the mouth: the red inside, the lower jaw's teeth beyond it, and the upper teeth on the snout's rim.
export function drawTopJaws(g, x0, len, w, open, skin, under) {
  const o = Math.max(0, Math.min(1, open));
  // lower jaw: full length, a little narrower, in the belly colour
  g.fillStyle = under; g.beginPath(); g.moveTo(x0, -w); g.quadraticCurveTo(x0 + len * 1.05, -w * 0.7, x0 + len * 1.02, 0); g.quadraticCurveTo(x0 + len * 1.05, w * 0.7, x0, w); g.closePath(); g.fill();
  if (o > 0.05) {
    const tip = x0 + len * (1 - 0.55 * o); // where the (tilted-up) upper jaw now ends
    g.fillStyle = '#7a1420'; g.beginPath(); g.ellipse((tip + x0 + len) / 2, 0, (x0 + len - tip) / 2 + 2, w * 0.68, 0, 0, 7); g.fill(); // inside of the mouth
    g.fillStyle = '#c23a4a'; g.beginPath(); g.ellipse((tip + x0 + len) / 2 - 2, 0, (x0 + len - tip) / 2.6, w * 0.32, 0, 0, 7); g.fill(); // tongue
    g.fillStyle = '#fff'; // lower teeth around the far rim, pointing up at you
    for (let i = 0; i < 7; i++) { const a = -1.2 + i * 0.4, tx = (tip + x0 + len) / 2 + Math.cos(a) * ((x0 + len - tip) / 2), ty = Math.sin(a) * w * 0.66; g.beginPath(); g.moveTo(tx - 2, ty); g.lineTo(tx, ty - (ty > 0 ? -1 : 1) * 0 - 3.5); g.lineTo(tx + 2, ty); g.fill(); }
    // upper jaw, foreshortened
    g.fillStyle = skin; g.beginPath(); g.moveTo(x0, -w); g.quadraticCurveTo(tip, -w * 0.9, tip, 0); g.quadraticCurveTo(tip, w * 0.9, x0, w); g.closePath(); g.fill();
    g.fillStyle = '#fff'; // upper teeth hanging off the snout's front edge
    for (let i = -2; i <= 2; i++) { const ty = i * w * 0.28; g.beginPath(); g.moveTo(tip - 1, ty - 2); g.lineTo(tip + 4, ty); g.lineTo(tip - 1, ty + 2); g.fill(); }
  } else {
    g.fillStyle = skin; g.beginPath(); g.moveTo(x0, -w); g.quadraticCurveTo(x0 + len, -w * 0.9, x0 + len, 0); g.quadraticCurveTo(x0 + len, w * 0.9, x0, w); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x0 + len * 0.3, -w * 0.75); g.quadraticCurveTo(x0 + len * 0.95, -w * 0.4, x0 + len, 0); g.quadraticCurveTo(x0 + len * 0.95, w * 0.4, x0 + len * 0.3, w * 0.75); g.stroke(); // closed lips
  }
}

// Giant rubber duck (chill stage critter). s = size, a = heading
export function drawDuck(g, x, y, s, a, t) {
  g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s);
  g.fillStyle = 'rgba(0,60,90,.18)'; g.beginPath(); g.ellipse(3, 5, 26, 18, 0, 0, 7); g.fill();
  g.fillStyle = '#ffd23a'; g.beginPath(); g.ellipse(-4, 0, 22, 16, 0, 0, 7); g.fill();              // body
  g.fillStyle = '#ffe680'; g.beginPath(); g.ellipse(-8, -6, 10, 6, -0.4, 0, 7); g.fill();            // wing
  g.fillStyle = '#ffd23a'; g.beginPath(); g.moveTo(-26, -3); g.lineTo(-34, -9); g.lineTo(-30, 2); g.fill(); // tail
  g.fillStyle = '#ffd23a'; circle(g, 12, 0, 11);                                                      // head
  g.fillStyle = '#ff8a1a'; g.beginPath(); g.ellipse(24, 0, 7, 5, 0, 0, 7); g.fill();                 // beak
  g.fillStyle = '#1a1a1a'; circle(g, 14, -5, 2); circle(g, 14, 5, 2);
  g.fillStyle = '#fff'; circle(g, 14.6, -5.6, 0.7); circle(g, 14.6, 4.4, 0.7);
  g.restore();
}
export function drawDuckCritter(g, c, t) {
  drawDuck(g, c.x, c.y + Math.sin(c.bob * 1.5) * 2, c.size * 1.1, c.a, t);
  if (c.pair) drawDuck(g, c.x - Math.cos(c.a) * 40 * c.size, c.y - Math.sin(c.a) * 40 * c.size, c.size * 0.55, c.a, t); // a duckling following
}

// A soap bubble floating on the water (replaces lily pads in Rubber Duck Pond)
export function drawBubble(g, l, t) {
  const r = l.r * 0.9, wob = Math.sin(t * 2 + l.x) * 1.5;
  g.fillStyle = 'rgba(255,255,255,.18)'; circle(g, l.x, l.y, r + wob);
  g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 2; g.beginPath(); g.arc(l.x, l.y, r + wob, 0, 7); g.stroke();
  g.strokeStyle = `hsla(${(t * 60 + l.x) % 360},90%,70%,.6)`; g.lineWidth = 2; g.beginPath(); g.arc(l.x, l.y, r * 0.8 + wob, 3.6, 5.2); g.stroke();
  g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.ellipse(l.x - r * 0.35, l.y - r * 0.4, r * 0.2, r * 0.1, -0.7, 0, 7); g.fill();
}

// Toxic sludge pool (Sewer Sludge's version of chocolate)
export function drawSludge(g, z, t) {
  if (z.skin === 'spores' || z.skin === 'honey') return drawZoneY(g, z, t);
  g.save(); g.translate(z.x, z.y); g.rotate(z.a);
  g.fillStyle = '#4f8a1a'; g.beginPath(); g.ellipse(0, 0, z.rx, z.ry, 0, 0, 7); g.fill();
  g.fillStyle = '#7acf2a';
  for (let i = 0; i < 6; i++) { const a = z.seed + i * 1.1, k = 0.2 + (i % 3) * 0.22; circle(g, Math.cos(a) * z.rx * k, Math.sin(a) * z.ry * k, 10 + Math.sin(t * 3 + i) * 4); }
  g.fillStyle = 'rgba(200,255,120,.7)';
  for (let i = 0; i < 4; i++) { const ph = (t * 0.7 + i * 0.25 + z.seed) % 1, a = z.seed * 3 + i * 1.7; g.globalAlpha = 1 - ph; circle(g, Math.cos(a) * z.rx * 0.5, Math.sin(a) * z.ry * 0.5, 3 + ph * 8); }
  g.restore();
}

// Bank throwers: penguins (snowballs) and monkeys (coconuts)
export function drawBankerX(g, c, t) {
  if (c.kind === 'ninja' || c.kind === 'cowboy') return drawBankerY(g, c, t);
  g.save(); g.translate(c.x, c.y); g.scale(1.7, 1.7);
  g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.ellipse(4, 5, 15, 11, 0, 0, 7); g.fill();
  g.rotate(c.aim);
  const throwA = -0.6 + c.arm * 1.6;
  if (c.kind === 'penguin') {
    g.fillStyle = '#1e2230'; g.beginPath(); g.ellipse(0, 0, 11, 14, 0, 0, 7); g.fill();
    g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(2, 0, 7, 10, 0, 0, 7); g.fill();
    g.save(); g.rotate(throwA); g.fillStyle = '#1e2230'; g.beginPath(); g.ellipse(6, -11, 9, 3, 0.3, 0, 7); g.fill();
    if (c.arm < 0.4) { g.fillStyle = '#ffffff'; circle(g, 15, -12, 5); } g.restore();
    g.fillStyle = '#ffb000'; g.beginPath(); g.moveTo(9, -3); g.lineTo(17, 0); g.lineTo(9, 3); g.fill();
    g.fillStyle = '#000'; circle(g, 6, -4, 1.5); circle(g, 6, 4, 1.5);
  } else { // monkey
    g.strokeStyle = '#6b4423'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(-8, 4); g.quadraticCurveTo(-20, 14 + Math.sin(c.phase) * 4, -16, 22); g.stroke(); // tail
    g.fillStyle = '#7a4a24'; g.beginPath(); g.ellipse(0, 0, 11, 12, 0, 0, 7); g.fill();
    g.save(); g.rotate(throwA); g.fillStyle = '#7a4a24'; g.fillRect(2, -14, 12, 4);
    if (c.arm < 0.4) { g.fillStyle = '#5a3a1a'; circle(g, 16, -12, 6); g.fillStyle = '#3a2410'; circle(g, 15, -13, 1.2); } g.restore();
    g.fillStyle = '#7a4a24'; circle(g, 6, 0, 7.5);
    g.fillStyle = '#e8c8a0'; g.beginPath(); g.ellipse(9, 0, 4.5, 5.5, 0, 0, 7); g.fill();
    g.fillStyle = '#7a4a24'; circle(g, 4, -8, 3); circle(g, 4, 8, 3);
    g.fillStyle = '#000'; circle(g, 9, -2, 1.2); circle(g, 9, 2, 1.2);
  }
  g.restore();
}
export function drawBallX(g, b, t) { // snowballs and coconuts in flight
  if (b.skin === 'ninja' || b.skin === 'cowboy') return drawBallY(g, b, t);
  g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.ellipse(b.x + 6, b.y + 12, 8, 4, 0, 0, 7); g.fill();
  g.save(); g.translate(b.x, b.y - 10); g.rotate(b.spin);
  if (b.skin === 'penguin') {
    g.fillStyle = '#ffffff'; circle(g, 0, 0, 8); g.fillStyle = '#d8ecf8'; circle(g, 2, 2, 4);
    g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-12, 0); g.lineTo(-20, 0); g.stroke();
  } else {
    g.fillStyle = '#5a3a1a'; circle(g, 0, 0, 9); g.fillStyle = '#3a2410'; circle(g, -2, -2, 1.6); circle(g, 2, -2, 1.6); circle(g, 0, 2, 1.6);
  }
  g.restore();
}

// Neon laser turret floating in the canal (Neon Canal's laser cats)
export function drawTurret(g, c, t) {
  const k = c.k || 1, glow = c.state === 'charge' ? Math.min(1, c.t / 1.1) : c.state === 'fire' ? 1 : 0;
  g.save(); g.translate(c.x, c.y); g.scale(k, k);
  g.strokeStyle = 'rgba(61,240,255,.3)'; g.lineWidth = 2; g.beginPath(); g.arc(0, 6, 22 + Math.sin(c.phase * 2) * 2, 0, 7); g.stroke();
  g.fillStyle = '#1a1626'; g.beginPath(); g.ellipse(0, 4, 18, 14, 0, 0, 7); g.fill();                       // floating base
  g.strokeStyle = '#3df0ff'; g.lineWidth = 2; g.beginPath(); g.ellipse(0, 4, 18, 14, 0, 0, 7); g.stroke();
  g.fillStyle = '#2a2440'; circle(g, 0, -10, 10);                                                          // turret head
  const a = Math.atan2((c.ey || c.y) - c.y, (c.ex || c.x + 1) - c.x);
  g.save(); g.translate(0, -10); g.rotate(a); g.fillStyle = '#3a3456'; g.fillRect(4, -3, 14, 6); g.restore(); // barrel
  g.save(); g.shadowColor = '#3df0ff'; g.shadowBlur = POWER.glow() ? 8 + glow * 16 : 0;
  g.fillStyle = glow ? `rgba(61,240,255,${0.6 + glow * 0.4})` : '#3df0ff'; circle(g, 0, -10, 3 + glow * 3); g.restore();
  g.restore();
}

// Megalodon: a giant shark (Megalodon Reef's mosasaur)
export function drawShark(g, m, t, size) {
  g.save(); g.globalAlpha = Math.max(0, m.alpha);
  g.translate(m.x, m.y); g.rotate(m.a); g.scale(size, size);
  const sw = Math.sin(m.swim), body = m.flash > 0 ? '#c8dce8' : '#5f7a8a', belly = '#d8e4ea';
  g.fillStyle = 'rgba(0,30,40,.25)'; g.beginPath(); g.ellipse(6, 8, 70, 18, 0, 0, 7); g.fill();
  g.fillStyle = body; // tail fin
  g.beginPath(); g.moveTo(-40, sw * 6); g.lineTo(-78, sw * 14 - 22); g.lineTo(-66, sw * 12); g.lineTo(-78, sw * 14 + 18); g.closePath(); g.fill();
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(10, s * 10); g.lineTo(-8, s * 34); g.lineTo(-14, s * 12); g.closePath(); g.fill(); } // pectoral fins
  g.beginPath(); g.ellipse(0, 0, 46, 15, 0, 0, 7); g.fill();                                            // body
  g.fillStyle = belly; g.beginPath(); g.ellipse(4, 0, 34, 7, 0, 0, 7); g.fill();
  g.fillStyle = body; g.beginPath(); g.moveTo(-4, 0); g.lineTo(-22, -3); g.lineTo(-20, 3); g.closePath(); g.fill(); // dorsal fin (from above)
  g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 1.2; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(26 - i * 4, -10); g.lineTo(24 - i * 4, -4); g.moveTo(26 - i * 4, 10); g.lineTo(24 - i * 4, 4); g.stroke(); } // gills
  drawTopJaws(g, 36, 26, 12, m.jaw, body, belly); // the mouth opens toward you when it lunges
  g.fillStyle = '#111'; circle(g, 38, -8, 2); circle(g, 38, 8, 2);
  g.restore();
}

// Lava bombs and lightning bolts falling at the boat (they use the boulder warning ring)
export function drawStrike(g, l, t) {
  if (l.kind === 'tentacle' || l.kind === 'anvil' || l.kind === 'honey') return drawStrikeY(g, l, t);
  const f = Math.min(1, l.t / l.dur);
  if (l.kind === 'lava') {
    const h = (1 - f) * 320, x = l.tx + (1 - f) * 60, y = l.ty;
    g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(l.tx, l.ty, 10 + f * 6, 5 + f * 3, 0, 0, 7); g.fill();
    g.save(); g.translate(x, y - h);
    g.fillStyle = 'rgba(255,140,30,.35)'; circle(g, 0, 0, 22);
    g.fillStyle = '#3a2420'; circle(g, 0, 0, 13);
    g.fillStyle = `rgba(255,${130 + Math.sin(t * 20) * 40},30,1)`; circle(g, -3, -3, 6); circle(g, 4, 3, 4);
    g.restore();
    g.fillStyle = 'rgba(255,120,30,.5)'; for (let i = 1; i <= 4; i++) circle(g, x + i * 12, y - h - i * 18, 6 - i);
  } else if (f > 0.92) { // the bolt itself, for the last moment
    g.save(); g.strokeStyle = '#fffbe0'; g.lineWidth = 6; g.shadowColor = '#bfe0ff'; g.shadowBlur = POWER.glow() ? 24 : 0;
    g.beginPath(); let x = l.tx + 30, y = l.ty - 700; g.moveTo(x, y);
    while (y < l.ty) { x += (Math.random() - 0.5) * 60; y += 60 + Math.random() * 40; g.lineTo(Math.min(y, l.ty) === l.ty ? l.tx : x, Math.min(y, l.ty)); }
    g.stroke(); g.restore();
  } else { // crackling over the target while it charges
    g.strokeStyle = `rgba(200,230,255,${0.3 + f * 0.6})`; g.lineWidth = 2;
    for (let i = 0; i < 3; i++) { const a = Math.random() * 7, d = l.rad * (0.5 + Math.random() * 0.6); g.beginPath(); g.moveTo(l.tx, l.ty); g.lineTo(l.tx + Math.cos(a) * d, l.ty + Math.sin(a) * d); g.stroke(); }
  }
}

// Ghost ship plank (block art; drawn semi-transparent and pale green)
export function ghostPlankArt(g) {
  g.fillStyle = 'rgba(40,80,70,.6)'; g.fillRect(0, 0, 24, 24);
  g.fillStyle = 'rgba(191,232,216,.85)'; g.fillRect(1, 1, 22, 22);
  g.strokeStyle = 'rgba(60,120,100,.6)'; g.lineWidth = 1.2;
  g.beginPath(); g.moveTo(1, 8.5); g.lineTo(23, 8.5); g.moveTo(1, 16.5); g.lineTo(23, 16.5); g.stroke();
  g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(1, 1, 22, 3);
}

/* ---------- screen overlays: sandstorm and thunderstorm ---------- */
export function drawOverlayX(g, run, theme, W, H, at) {
  drawOverlayY(g, run, theme, W, H, at);
  if (THEMES[theme]?.treasure) drawTreasureOverlay(g, run, W, H);
  if (run.won) drawWinParty(g, run, W, H, () => sfx.firework());
  else if (run.fireworksUntil > run.t || run.party?.length) drawWinParty(g, run, W, H, () => sfx.firework(), { fireworksOnly: true, spawn: run.fireworksUntil > run.t }); // CRAZY STAGE!
  const X = run.x || {};
  if (theme === 'desert' && X.sand > 0.01) {
    g.fillStyle = `rgba(214,170,100,${X.sand * 0.55})`; g.fillRect(0, 0, W, H);
    g.strokeStyle = `rgba(255,235,190,${X.sand * 0.5})`; g.lineWidth = 2;
    for (let i = 0; i < 40; i++) { const y = (i * 53 + run.t * 30) % H, x = ((i * 97 + run.t * 900 * (X.dir || 1)) % (W + 200)) - 100; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 60 * (X.dir || 1), y + 6); g.stroke(); }
  }
  if (theme === 'storm') {
    g.fillStyle = 'rgba(10,20,40,.28)'; g.fillRect(0, 0, W, H);
    g.strokeStyle = 'rgba(200,220,255,.35)'; g.lineWidth = 1.2;
    for (let i = 0; i < 70; i++) { const x = (i * 71 + run.t * 120) % W, y = (i * 37 + run.t * 900) % H; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 6, y + 18); g.stroke(); }
    if (X.flash > 0) { g.fillStyle = `rgba(255,255,255,${X.flash * 0.6})`; g.fillRect(0, 0, W, H); }
  }
}

Object.assign(ROCK_X, ROCK_Y, Z_ROCKS); Object.assign(DECOR_X, DECOR_Y); Object.assign(EDGE_X, EDGE_Y);
Object.assign(DECOR_X, DECOR_Z); Object.assign(EDGE_X, EDGE_Z);
