// Art for the 10 stages added in 3.0 (part 2): Kraken Deep, Ninja River, Toy Box Bay, Mushroom Marsh, Crystal Caverns,
// Honey Hollow, Clockwork Canal, Gold Rush Gulch, Nile Run and Digital Domain. Drawn from above, in world coordinates.
// theme-art-x.js merges these into its tables and hands drawing over to the functions here.
import { POWER } from '../power.js';

const circle = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
function blob(g, r, ox, oy, k) {
  g.beginPath();
  r.pts.forEach((p, i) => { const a = i / r.pts.length * Math.PI * 2; g.lineTo(r.x + ox + Math.cos(a) * r.R * p * k, r.y + oy + Math.sin(a) * r.R * p * k); });
  g.closePath();
}
const glow = (g, col, blur) => { g.shadowColor = col; g.shadowBlur = POWER.glow() ? blur : 0; };

/* ---------- rocks ---------- */
export const ROCK_Y = {
  kraken(g, r) { // a barnacled sea stack
    g.fillStyle = 'rgba(255,255,255,.3)'; blob(g, r, 0, 0, 1.18); g.fill();
    g.fillStyle = 'rgba(0,0,0,.35)'; blob(g, r, 5, 6, 1); g.fill();
    g.fillStyle = '#3a4248'; blob(g, r, 0, 0, 1); g.fill();
    g.fillStyle = '#4f5a60'; blob(g, r, -r.R * 0.15, -r.R * 0.2, 0.55); g.fill();
    g.fillStyle = '#d8d0c0'; for (let i = 0; i < 6; i++) { const a = i * 1.1 + r.hue; circle(g, r.x + Math.cos(a) * r.R * 0.6, r.y + Math.sin(a) * r.R * 0.6, 3); }
  },
  ninja(g, r) { // a stone lantern on a rock
    g.fillStyle = 'rgba(0,0,0,.3)'; blob(g, r, 5, 6, 1); g.fill();
    g.fillStyle = '#8a8a80'; blob(g, r, 0, 0, 1); g.fill();
    const k = r.R * 0.5;
    g.fillStyle = '#6a6a62'; g.beginPath(); g.moveTo(r.x, r.y - k * 1.2); g.lineTo(r.x + k * 1.2, r.y); g.lineTo(r.x, r.y + k * 1.2); g.lineTo(r.x - k * 1.2, r.y); g.closePath(); g.fill(); // roof
    g.fillStyle = '#ffd27a'; g.fillRect(r.x - k * 0.35, r.y - k * 0.35, k * 0.7, k * 0.7);
    g.fillStyle = '#4a4a44'; circle(g, r.x, r.y, k * 0.18);
  },
  toybox(g, r) { // a giant toy building brick with studs
    const cols = ['#ff4a4a', '#3a8aff', '#ffd23a', '#3ac85a', '#ff8a2a'], c = cols[r.hue % 5], k = r.R * 0.85;
    g.save(); g.translate(r.x, r.y); g.rotate(r.hue * 0.7);
    g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(-k + 6, -k * 0.6 + 7, k * 2, k * 1.2);
    g.fillStyle = c; g.fillRect(-k, -k * 0.6, k * 2, k * 1.2);
    g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(-k, -k * 0.6, k * 2, k * 0.2);
    for (const sx of [-0.5, 0.5]) for (const sy of [-0.3, 0.3]) { g.fillStyle = 'rgba(0,0,0,.18)'; circle(g, sx * k + 1, sy * k + 2, k * 0.22); g.fillStyle = c; circle(g, sx * k, sy * k, k * 0.22); g.fillStyle = 'rgba(255,255,255,.35)'; circle(g, sx * k - k * 0.06, sy * k - k * 0.06, k * 0.08); }
    g.restore();
  },
  mushroom(g, r) { // a giant spotted mushroom cap
    const cols = ['#c8342c', '#b04ae8', '#e8742a'], c = cols[r.hue % 3];
    g.fillStyle = 'rgba(0,0,0,.3)'; circle(g, r.x + 6, r.y + 7, r.R * 0.95);
    g.fillStyle = c; circle(g, r.x, r.y, r.R * 0.95);
    g.fillStyle = 'rgba(255,255,255,.18)'; circle(g, r.x - r.R * 0.25, r.y - r.R * 0.25, r.R * 0.5);
    g.fillStyle = '#fff4e0'; for (let i = 0; i < 6; i++) { const a = i * 1.05 + r.hue, d = r.R * (0.3 + (i % 2) * 0.32); circle(g, r.x + Math.cos(a) * d, r.y + Math.sin(a) * d, r.R * (0.1 + (i % 3) * 0.04)); }
  },
  cave(g, r, t) { // a cluster of glowing crystals
    const cols = ['#7ae8ff', '#c87aff', '#7aff9a'], c = cols[r.hue % 3];
    g.fillStyle = 'rgba(0,0,0,.4)'; blob(g, r, 5, 6, 0.9); g.fill();
    g.fillStyle = '#2a2636'; blob(g, r, 0, 0, 0.8); g.fill();
    g.save(); glow(g, c, 14 + Math.sin(t * 2 + r.x) * 5);
    for (let i = 0; i < 5; i++) {
      const a = i * 1.26 + r.hue, d = r.R * 0.35, x = r.x + Math.cos(a) * d, y = r.y + Math.sin(a) * d, s = r.R * (0.32 + (i % 2) * 0.12);
      g.fillStyle = c; g.beginPath(); g.moveTo(x + Math.cos(a) * s, y + Math.sin(a) * s); g.lineTo(x + Math.cos(a + 1.9) * s * 0.4, y + Math.sin(a + 1.9) * s * 0.4); g.lineTo(x + Math.cos(a - 1.9) * s * 0.4, y + Math.sin(a - 1.9) * s * 0.4); g.closePath(); g.fill();
    }
    g.restore();
    g.fillStyle = 'rgba(255,255,255,.7)'; circle(g, r.x - 3, r.y - 3, 2);
  },
  honey(g, r) { // a hexagonal chunk of honeycomb
    g.fillStyle = 'rgba(0,0,0,.25)'; circle(g, r.x + 5, r.y + 6, r.R * 0.9);
    g.fillStyle = '#d89a1a'; circle(g, r.x, r.y, r.R * 0.9);
    g.strokeStyle = '#a06a10'; g.lineWidth = 2; g.fillStyle = '#ffc84a';
    const k = r.R * 0.26;
    for (const [dx, dy] of [[0, 0], [1.7, 0], [-1.7, 0], [0.85, 1.5], [-0.85, 1.5], [0.85, -1.5], [-0.85, -1.5]]) {
      g.beginPath(); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + Math.PI / 6; g.lineTo(r.x + dx * k + Math.cos(a) * k, r.y + dy * k + Math.sin(a) * k); } g.closePath(); g.fill(); g.stroke();
    }
  },
  clockwork(g, r, t) { // a spinning brass gear
    const k = r.R * 0.9, teeth = 10, rot = t * (r.hue % 2 ? 0.8 : -0.8) + r.hue;
    g.fillStyle = 'rgba(0,0,0,.3)'; circle(g, r.x + 5, r.y + 6, k);
    g.save(); g.translate(r.x, r.y); g.rotate(rot);
    g.fillStyle = '#c8962a'; g.beginPath();
    for (let i = 0; i < teeth * 2; i++) { const a = i * Math.PI / teeth, rr = i % 2 ? k * 0.82 : k; g.lineTo(Math.cos(a - 0.12) * rr, Math.sin(a - 0.12) * rr); g.lineTo(Math.cos(a + 0.12) * rr, Math.sin(a + 0.12) * rr); }
    g.closePath(); g.fill();
    g.fillStyle = '#a07418'; circle(g, 0, 0, k * 0.62);
    g.fillStyle = '#3a6a7a'; for (let i = 0; i < 4; i++) circle(g, Math.cos(i * Math.PI / 2) * k * 0.4, Math.sin(i * Math.PI / 2) * k * 0.4, k * 0.12); // holes show the water
    g.fillStyle = '#e8c06a'; circle(g, 0, 0, k * 0.16);
    g.restore();
  },
  goldrush(g, r) { // a boulder with gold veins
    g.fillStyle = 'rgba(0,0,0,.3)'; blob(g, r, 5, 6, 1); g.fill();
    g.fillStyle = '#7a6250'; blob(g, r, 0, 0, 1); g.fill();
    g.fillStyle = '#8f7660'; blob(g, r, -r.R * 0.15, -r.R * 0.2, 0.55); g.fill();
    g.strokeStyle = '#ffd23a'; g.lineWidth = 2.5;
    g.beginPath(); g.moveTo(r.x - r.R * 0.5, r.y + r.R * 0.2); g.lineTo(r.x, r.y - r.R * 0.1); g.lineTo(r.x + r.R * 0.4, r.y + r.R * 0.3); g.stroke();
    g.fillStyle = '#ffe680'; circle(g, r.x - r.R * 0.1, r.y + r.R * 0.3, 3);
  },
  nile(g, r) { // a small sandstone pyramid
    const k = r.R * 0.95;
    g.fillStyle = 'rgba(80,50,10,.3)'; g.fillRect(r.x - k + 6, r.y - k + 7, k * 2, k * 2);
    g.save(); g.translate(r.x, r.y);
    const faces = [['#e8c880', 0], ['#d4b06a', Math.PI / 2], ['#b8944e', Math.PI], ['#caa45c', Math.PI * 1.5]];
    for (const [c, a] of faces) { g.save(); g.rotate(a); g.fillStyle = c; g.beginPath(); g.moveTo(0, 0); g.lineTo(-k, -k); g.lineTo(k, -k); g.closePath(); g.fill(); g.restore(); }
    g.strokeStyle = 'rgba(120,80,30,.4)'; g.lineWidth = 1; g.beginPath(); g.moveTo(-k, -k); g.lineTo(k, k); g.moveTo(k, -k); g.lineTo(-k, k); g.stroke();
    g.fillStyle = '#ffe080'; circle(g, 0, 0, 3); // capstone
    g.restore();
  },
  digital(g, r, t) { // a floating data cube
    const k = r.R * 0.7;
    g.save(); glow(g, '#3dff9a', 12);
    g.strokeStyle = '#3dff9a'; g.lineWidth = 2; g.fillStyle = 'rgba(20,60,50,.85)';
    g.fillRect(r.x - k, r.y - k, k * 2, k * 2); g.strokeRect(r.x - k, r.y - k, k * 2, k * 2);
    g.restore();
    g.fillStyle = 'rgba(61,255,154,.8)'; g.font = `bold ${Math.round(k * 0.7)}px monospace`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(((Math.floor(t * 2 + r.hue) % 2) ? '10' : '01'), r.x, r.y);
  },
  // Digital Domain walls (Castle Breach mechanics): glowing red firewall blocks, and a weaker "gate" packet
  firewall(g, r, t) {
    const k = r.R + 1;
    g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(r.x - k + 6, r.y - k + 7, k * 2, k * 2);
    g.save(); glow(g, '#ff3a3a', 10);
    g.fillStyle = '#3a0a0a'; g.fillRect(r.x - k, r.y - k, k * 2, k * 2);
    g.strokeStyle = `rgba(255,${60 + Math.sin(t * 6 + r.y * 0.05) * 40},60,1)`; g.lineWidth = 2; g.strokeRect(r.x - k + 2, r.y - k + 2, k * 2 - 4, k * 2 - 4);
    g.restore();
    g.strokeStyle = 'rgba(255,90,90,.5)'; g.lineWidth = 1;
    for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(r.x - k, r.y - k + i * k / 2); g.lineTo(r.x + k, r.y - k + i * k / 2); g.stroke(); }
  },
  firegate(g, r, t) {
    const k = r.R + 1;
    g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(r.x - k + 6, r.y - k + 7, k * 2, k * 2);
    g.save(); glow(g, '#ffb23a', 10);
    g.fillStyle = '#3a2a0a'; g.fillRect(r.x - k, r.y - k, k * 2, k * 2);
    g.strokeStyle = '#ffb23a'; g.lineWidth = 2; g.setLineDash([5, 4]); g.lineDashOffset = -t * 20; g.strokeRect(r.x - k + 2, r.y - k + 2, k * 2 - 4, k * 2 - 4); g.setLineDash([]);
    g.restore();
    g.fillStyle = '#ffb23a'; g.font = 'bold 12px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('404', r.x, r.y);
  },
};

/* ---------- bank scenery ---------- */
export const DECOR_Y = {
  kraken(g, x, y, r, c, h) { // dark kelp and sunken anchors
    if (h > 0.8) { g.strokeStyle = '#5a6268'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y - r * 0.8); g.lineTo(x, y + r * 0.6); g.moveTo(x - r * 0.6, y + r * 0.2); g.quadraticCurveTo(x, y + r, x + r * 0.6, y + r * 0.2); g.stroke(); return; }
    g.strokeStyle = c; g.lineWidth = 4; g.lineCap = 'round';
    for (let i = 0; i < 4; i++) { const a = i * 1.6 + h * 8; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a + 0.6) * r, y + Math.sin(a + 0.6) * r, x + Math.cos(a) * r * 1.2, y + Math.sin(a) * r * 1.2); g.stroke(); }
  },
  ninja(g, x, y, r, c, h) { // cherry blossom trees, and the odd red torii gate
    if (h > 0.85) { g.fillStyle = '#c8342c'; g.fillRect(x - r, y - 3, r * 2, 6); g.fillRect(x - r * 0.7, y - r * 0.6, 5, r * 1.2); g.fillRect(x + r * 0.7 - 5, y - r * 0.6, 5, r * 1.2); return; }
    g.fillStyle = 'rgba(0,0,0,.15)'; circle(g, x + 5, y + 6, r);
    g.fillStyle = c; for (let i = 0; i < 6; i++) { const a = i * 1.05 + h * 9; circle(g, x + Math.cos(a) * r * 0.45, y + Math.sin(a) * r * 0.45, r * 0.5); }
    g.fillStyle = '#fff0f6'; for (let i = 0; i < 5; i++) { const a = i * 1.26 + h * 5; circle(g, x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.6, 2.5); }
  },
  toybox(g, x, y, r, c, h) { // giant toy balls, and blocks
    if (h > 0.6) {
      g.fillStyle = 'rgba(0,0,0,.18)'; circle(g, x + 5, y + 6, r * 0.8);
      const cols = ['#ff4a4a', '#ffffff', '#3a8aff', '#ffffff'];
      for (let i = 0; i < 4; i++) { g.fillStyle = cols[i]; g.beginPath(); g.moveTo(x, y); g.arc(x, y, r * 0.8, i * Math.PI / 2 + h, (i + 1) * Math.PI / 2 + h); g.fill(); }
      return;
    }
    const cols = ['#ffd23a', '#3ac85a', '#ff8a2a'], k = r * 0.6;
    g.fillStyle = cols[Math.floor(h * 30) % 3]; g.fillRect(x - k, y - k, k * 2, k * 2);
    g.fillStyle = 'rgba(0,0,0,.35)'; g.font = `bold ${Math.round(k)}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('ABC'[Math.floor(h * 99) % 3], x, y);
  },
  mushroom(g, x, y, r, c, h) { // clumps of glowing toadstools
    g.fillStyle = 'rgba(0,0,0,.2)'; circle(g, x + 4, y + 5, r * 0.8);
    for (let i = 0; i < 3; i++) { const a = i * 2.1 + h * 7, d = r * 0.45; g.fillStyle = i === 1 ? '#e8742a' : c; circle(g, x + Math.cos(a) * d, y + Math.sin(a) * d, r * (0.35 + i * 0.08)); g.fillStyle = '#fff4e0'; circle(g, x + Math.cos(a) * d - 2, y + Math.sin(a) * d - 2, 2); }
  },
  cave(g, x, y, r, c, h, t) { // crystal clusters glowing in the dark walls
    if (h < 0.5) return;
    g.save(); glow(g, c, 10);
    g.fillStyle = h > 0.8 ? '#c87aff' : c;
    for (let i = 0; i < 3; i++) { const a = i * 2.1 + h * 9; g.beginPath(); g.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); g.lineTo(x + Math.cos(a + 1.8) * r * 0.3, y + Math.sin(a + 1.8) * r * 0.3); g.lineTo(x + Math.cos(a - 1.8) * r * 0.3, y + Math.sin(a - 1.8) * r * 0.3); g.closePath(); g.fill(); }
    g.restore();
  },
  honey(g, x, y, r, c, h) { // sunflowers and beehives
    if (h > 0.75) { // a hive
      g.fillStyle = 'rgba(0,0,0,.2)'; circle(g, x + 4, y + 5, r * 0.7);
      g.fillStyle = '#e8a82a'; circle(g, x, y, r * 0.7); g.strokeStyle = '#b07810'; g.lineWidth = 2; for (const m of [0.5, 0.3]) { g.beginPath(); g.arc(x, y, r * m, 0, 7); g.stroke(); }
      g.fillStyle = '#3a2410'; circle(g, x + r * 0.3, y, 3);
      return;
    }
    g.fillStyle = c; for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 + h; g.beginPath(); g.ellipse(x + Math.cos(a) * r * 0.45, y + Math.sin(a) * r * 0.45, r * 0.28, r * 0.12, a, 0, 7); g.fill(); }
    g.fillStyle = '#5a3a1a'; circle(g, x, y, r * 0.28);
  },
  clockwork(g, x, y, r, c, h, t) { // gears and steam pipes on the banks
    if (h > 0.5) {
      g.save(); g.translate(x, y); g.rotate(t * (h > 0.75 ? 1 : -1)); g.fillStyle = c;
      for (let i = 0; i < 8; i++) { g.rotate(Math.PI / 4); g.fillRect(-3, -r * 0.75, 6, r * 0.3); }
      circle(g, 0, 0, r * 0.55); g.fillStyle = '#4a3a2a'; circle(g, 0, 0, r * 0.2); g.restore();
      return;
    }
    g.fillStyle = '#8a8a82'; g.fillRect(x - r, y - 4, r * 2, 8); g.fillStyle = '#6a6a62'; circle(g, x - r, y, 6); circle(g, x + r, y, 6);
    g.fillStyle = 'rgba(255,255,255,.35)'; circle(g, x + r, y - 10 - (t * 15 + h * 40) % 16, 6);
  },
  goldrush(g, x, y, r, c, h) { // cacti, barrels and gold pans
    if (h > 0.8) { g.fillStyle = '#7a4a24'; circle(g, x, y, r * 0.5); g.strokeStyle = '#4a2a10'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, r * 0.35, 0, 7); g.stroke(); return; }
    if (h > 0.5) { g.fillStyle = c; circle(g, x, y, r * 0.45); circle(g, x - r * 0.45, y - r * 0.1, r * 0.22); circle(g, x + r * 0.42, y + r * 0.1, r * 0.2); return; }
    g.fillStyle = 'rgba(160,110,40,.3)'; g.beginPath(); g.ellipse(x, y, r, r * 0.5, h * 4, 0, 7); g.fill();
  },
  nile(g, x, y, r, c, h) { // palms, papyrus and the odd obelisk
    if (h > 0.85) {
      g.fillStyle = 'rgba(80,50,10,.25)'; g.fillRect(x - 5, y - 5, 18, 18);
      g.fillStyle = '#d4b06a'; g.fillRect(x - 7, y - 7, 14, 14); g.fillStyle = '#ffe080'; g.beginPath(); g.moveTo(x - 7, y - 7); g.lineTo(x, y); g.lineTo(x + 7, y - 7); g.fill();
      return;
    }
    g.fillStyle = 'rgba(0,0,0,.15)'; circle(g, x + 6, y + 7, r * 0.9);
    g.save(); g.translate(x, y); g.rotate(h * 6); g.fillStyle = c;
    for (let i = 0; i < 6; i++) { g.rotate(Math.PI / 3); g.beginPath(); g.ellipse(r * 0.55, 0, r * 0.6, r * 0.18, 0, 0, 7); g.fill(); }
    g.fillStyle = '#7a5a2e'; circle(g, 0, 0, r * 0.16); g.restore();
  },
  digital(g, x, y, r, c, h, t) { // circuit traces and blinking nodes
    g.strokeStyle = 'rgba(61,255,154,.35)'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(x - r, y); g.lineTo(x, y); g.lineTo(x, y - r * 0.8); g.lineTo(x + r * 0.6, y - r * 0.8); g.stroke();
    g.fillStyle = (Math.floor(t * 3 + h * 20) % 3) ? 'rgba(61,255,154,.5)' : '#3dff9a'; circle(g, x + r * 0.6, y - r * 0.8, 4); circle(g, x - r, y, 3);
  },
};
export const EDGE_Y = {
  kraken: ['rgba(255,255,255,.5)', 4, [24, 10]], ninja: ['#ffb7d0', 4, [6, 10]], toybox: ['#ff4a4a', 6, [16, 16]],
  mushroom: ['#c84ae8', 4, [10, 8]], cave: ['rgba(122,232,255,.6)', 3, [2, 14]], honey: ['#ffc21a', 6, []],
  clockwork: ['#c8962a', 5, [18, 6]], goldrush: ['#ffd23a', 4, [12, 12]], nile: ['#e8c880', 6, [20, 8]],
  digital: ['#3dff9a', 2, [8, 4]],
};

/* ---------- creatures and hazards ---------- */
// Bank throwers: ninjas (shuriken) and cowboys (dynamite)
export function drawBankerY(g, c, t) {
  g.save(); g.translate(c.x, c.y); g.scale(1.7, 1.7);
  g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.ellipse(4, 5, 15, 11, 0, 0, 7); g.fill();
  g.rotate(c.aim);
  const throwA = -0.6 + c.arm * 1.6;
  if (c.kind === 'ninja') {
    g.fillStyle = '#1e1e2a'; g.beginPath(); g.ellipse(0, 0, 10, 12, 0, 0, 7); g.fill();
    g.save(); g.rotate(throwA); g.fillStyle = '#1e1e2a'; g.fillRect(2, -14, 12, 4); if (c.arm < 0.4) { g.fillStyle = '#c8c8d0'; g.save(); g.translate(16, -12); g.rotate(t * 10); for (let i = 0; i < 4; i++) { g.rotate(Math.PI / 2); g.beginPath(); g.moveTo(0, 0); g.lineTo(5, -1.5); g.lineTo(0, 1.5); g.fill(); } g.restore(); } g.restore();
    g.fillStyle = '#1e1e2a'; circle(g, 5, 0, 7);
    g.fillStyle = '#e8c8a0'; g.fillRect(6, -5, 4, 10);                    // eye slit
    g.fillStyle = '#000'; circle(g, 8, -2.5, 1.1); circle(g, 8, 2.5, 1.1);
    g.strokeStyle = '#c8342c'; g.lineWidth = 2; g.beginPath(); g.moveTo(-1, -5); g.lineTo(-8, -10 + Math.sin(c.phase) * 2); g.moveTo(-1, -4); g.lineTo(-9, -6 + Math.sin(c.phase + 1) * 2); g.stroke(); // headband tails
  } else { // cowboy, seen from above: hat brim and crown
    g.fillStyle = '#8a5a2b'; g.beginPath(); g.ellipse(0, 0, 9, 11, 0, 0, 7); g.fill(); // body
    g.save(); g.rotate(throwA); g.fillStyle = '#8a5a2b'; g.fillRect(2, -14, 12, 4);
    if (c.arm < 0.4) { g.fillStyle = '#c8342c'; g.fillRect(12, -16, 9, 4); g.fillStyle = '#ffd23a'; circle(g, 22, -14, 2 + Math.random()); } g.restore();
    g.fillStyle = '#6b4423'; circle(g, 4, 0, 11);  // hat brim
    g.fillStyle = '#4a2c14'; circle(g, 4, 0, 6.5); // crown
    g.strokeStyle = '#c8342c'; g.lineWidth = 1.5; g.beginPath(); g.arc(4, 0, 6.5, 0, 7); g.stroke();
  }
  g.restore();
}
export function drawBallY(g, b, t) { // shuriken and sticks of dynamite in flight
  g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.ellipse(b.x + 6, b.y + 12, 8, 4, 0, 0, 7); g.fill();
  g.save(); g.translate(b.x, b.y - 10);
  if (b.skin === 'ninja') {
    g.rotate(t * 25); g.fillStyle = '#c8c8d0';
    for (let i = 0; i < 4; i++) { g.rotate(Math.PI / 2); g.beginPath(); g.moveTo(0, 0); g.lineTo(11, -3); g.lineTo(0, 3); g.fill(); }
    g.fillStyle = '#5a5a62'; circle(g, 0, 0, 2.5);
  } else {
    g.rotate(b.spin); g.fillStyle = '#c8342c'; g.fillRect(-9, -3.5, 18, 7); g.fillStyle = '#ff8a6a'; g.fillRect(-9, -3.5, 18, 2);
    g.strokeStyle = '#3a2a1a'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(9, 0); g.quadraticCurveTo(13, -4, 15, -2); g.stroke();
    g.fillStyle = Math.random() < 0.5 ? '#ffd23a' : '#ff6a1a'; circle(g, 15, -2, 2.5 + Math.random() * 1.5);
  }
  g.restore();
}

// Nile crocodile (Nile Run's mosasaur): long snout, knobbly back, swishing tail
export function drawCroc(g, m, t, size, drawTopJaws) {
  g.save(); g.globalAlpha = Math.max(0, m.alpha);
  g.translate(m.x, m.y); g.rotate(m.a); g.scale(size, size);
  const sw = Math.sin(m.swim), body = m.flash > 0 ? '#b8d89a' : '#4a6a2a', belly = '#a8b878';
  g.fillStyle = 'rgba(0,30,20,.25)'; g.beginPath(); g.ellipse(6, 8, 72, 16, 0, 0, 7); g.fill();
  g.strokeStyle = body; g.lineCap = 'round'; // tail
  g.lineWidth = 12; g.beginPath(); g.moveTo(-26, 0); g.quadraticCurveTo(-50, sw * 10, -66, sw * 14); g.stroke();
  g.lineWidth = 6; g.beginPath(); g.moveTo(-64, sw * 14); g.quadraticCurveTo(-78, sw * 16, -90, sw * 10); g.stroke();
  for (const [lx, s] of [[16, 1], [16, -1], [-16, 1], [-16, -1]]) { g.save(); g.translate(lx, s * 11); g.rotate(s * (0.9 + sw * 0.3 * (lx > 0 ? 1 : -1))); g.fillStyle = body; g.fillRect(-3, 0, 6, s * 13); g.restore(); } // legs
  g.fillStyle = body; g.beginPath(); g.ellipse(0, 0, 34, 13, 0, 0, 7); g.fill();
  g.fillStyle = '#3a5420'; for (let i = -3; i <= 3; i++) for (const s of [-1, 1]) circle(g, i * 8, s * 4, 2.2); // knobbly scutes
  drawTopJaws(g, 30, 34, 8, m.jaw, body, belly);
  g.fillStyle = '#e8d84a'; circle(g, 34, -6, 2.4); circle(g, 34, 6, 2.4);
  g.fillStyle = '#000'; g.fillRect(33.5, -7.5, 1, 3); g.fillRect(33.5, 4.5, 1, 3);
  g.restore();
}

// Giant bee (Honey Hollow's flyer, dropping honey bombs)
export function drawBee(g, d, t) {
  const K = 2.6, dir = d.dir;
  g.save(); g.translate(d.x, d.y); g.scale(K, K);
  g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.ellipse(8, 22, 14, 6, 0, 0, 7); g.fill();
  g.rotate(dir > 0 ? Math.PI / 2 : -Math.PI / 2);
  const flap = Math.sin(t * 40) * 0.4;
  g.fillStyle = 'rgba(220,240,255,.75)'; for (const s of [-1, 1]) { g.save(); g.rotate(s * (0.5 + flap)); g.beginPath(); g.ellipse(-2, s * 10, 9, 5, 0, 0, 7); g.fill(); g.restore(); }
  g.fillStyle = '#ffc21a'; g.beginPath(); g.ellipse(-2, 0, 12, 8, 0, 0, 7); g.fill();
  g.fillStyle = '#2a1a0a'; for (const x of [-8, -2, 4]) g.fillRect(x, -7.5, 2.6, 15);
  g.fillStyle = '#2a1a0a'; circle(g, 11, 0, 5.5); g.beginPath(); g.moveTo(-14, -1.5); g.lineTo(-19, 0); g.lineTo(-14, 1.5); g.fill(); // head and stinger
  g.fillStyle = '#fff'; circle(g, 13, -2.5, 1.4); circle(g, 13, 2.5, 1.4);
  g.restore();
}

// Strikes: kraken tentacles slamming down, falling anvils, dripping honey bombs
export function drawStrikeY(g, l, t) {
  const f = Math.min(1, l.t / l.dur);
  if (l.kind === 'tentacle') { // rises out of the water beside the target, then arcs over and slams down
    const up = Math.sin(f * Math.PI * 0.95), base = { x: l.tx - 90, y: l.ty + 60 };
    g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.ellipse(base.x, base.y, 26 + up * 10, 12 + up * 5, 0, 0, 7); g.fill();
    const tipx = base.x + (l.tx - base.x) * f, tipy = base.y - 140 * up + (l.ty - base.y) * f * f;
    g.strokeStyle = '#7a2a5a'; g.lineCap = 'round';
    for (const [w, c] of [[30, '#6a2050'], [22, '#9a3a7a']]) { g.strokeStyle = c; g.lineWidth = w * (1 - f * 0.2); g.beginPath(); g.moveTo(base.x, base.y); g.quadraticCurveTo(base.x - 30, (base.y + tipy) / 2 - 60 * up, tipx, tipy); g.stroke(); }
    g.fillStyle = '#f2c8e0'; for (let i = 1; i <= 5; i++) { const k = i / 6; const x = (1 - k) * (1 - k) * base.x + 2 * (1 - k) * k * (base.x - 30) + k * k * tipx, y = (1 - k) * (1 - k) * base.y + 2 * (1 - k) * k * ((base.y + tipy) / 2 - 60 * up) + k * k * tipy; circle(g, x + 4, y + 4, 3.5 - k * 1.5); }
  } else if (l.kind === 'anvil') {
    const h = (1 - f) * 360;
    g.fillStyle = `rgba(0,0,0,${0.15 + f * 0.25})`; g.beginPath(); g.ellipse(l.tx, l.ty, 14 + f * 10, 7 + f * 5, 0, 0, 7); g.fill();
    g.save(); g.translate(l.tx, l.ty - h); g.scale(1 + (1 - f) * 0.3, 1 + (1 - f) * 0.3);
    g.fillStyle = '#4a4e56'; g.beginPath(); g.moveTo(-18, -8); g.lineTo(18, -8); g.lineTo(26, -4); g.lineTo(18, 0); g.lineTo(10, 0); g.lineTo(12, 8); g.lineTo(-12, 8); g.lineTo(-10, 0); g.lineTo(-18, 0); g.closePath(); g.fill();
    g.fillStyle = '#6a6e76'; g.fillRect(-18, -8, 36, 3);
    g.restore();
  } else { // honey bomb, dripping as it falls from a bee
    const x = l.x0 + (l.tx - l.x0) * f, y = l.y0 + (l.ty - l.y0) * f, h = Math.sin(f * Math.PI) * 40;
    g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.ellipse(x, y + 8, 8, 4, 0, 0, 7); g.fill();
    g.fillStyle = '#ffb21a'; g.beginPath(); g.moveTo(x, y - h - 14); g.quadraticCurveTo(x + 10, y - h, x, y - h + 6); g.quadraticCurveTo(x - 10, y - h, x, y - h - 14); g.fill();
    g.fillStyle = 'rgba(255,255,255,.6)'; circle(g, x - 2, y - h - 2, 2);
  }
}

// Spore clouds (Mushroom Marsh) and honey pools (Honey Hollow): their versions of chocolate
export function drawZoneY(g, z, t) {
  g.save(); g.translate(z.x, z.y); g.rotate(z.a);
  if (z.skin === 'spores') {
    for (let i = 0; i < 7; i++) { const a = z.seed + i * 0.9, k = 0.15 + (i % 3) * 0.25; g.fillStyle = `rgba(190,110,230,${0.25 + (i % 2) * 0.15})`; circle(g, Math.cos(a + t * 0.2) * z.rx * k, Math.sin(a + t * 0.2) * z.ry * k, Math.min(z.rx, z.ry) * (0.55 + (i % 3) * 0.15)); }
    g.fillStyle = 'rgba(240,200,255,.8)'; for (let i = 0; i < 12; i++) { const ph = (t * 0.3 + i / 12 + z.seed) % 1, a = z.seed * 5 + i * 2.4; circle(g, Math.cos(a) * z.rx * 0.8 * ph, Math.sin(a) * z.ry * 0.8 * ph, 2); }
  } else { // honey
    g.fillStyle = '#d8901a'; g.beginPath(); g.ellipse(0, 0, z.rx, z.ry, 0, 0, 7); g.fill();
    g.fillStyle = '#ffb83a'; g.beginPath(); g.ellipse(-z.rx * 0.1, -z.ry * 0.1, z.rx * 0.8, z.ry * 0.75, 0, 0, 7); g.fill();
    g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.ellipse(-z.rx * 0.35, -z.ry * 0.35, z.rx * 0.22, z.ry * 0.1, -0.4, 0, 7); g.fill();
  }
  g.restore();
}

// Digital Domain: server towers at each end of a firewall (instead of castle towers)
export function drawServerTowers(g, wl, topBank, bottomBank, t) {
  for (const side of [-1, 1]) {
    const x = wl.x + 25, y = side < 0 ? topBank(wl.x) - 30 : bottomBank(wl.x) + 30, w = 110, h = 80;
    g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(x - w / 2 + 8, y - h / 2 + 10, w, h);
    g.fillStyle = '#1a2a34'; g.fillRect(x - w / 2, y - h / 2, w, h);
    for (let i = 0; i < 5; i++) {
      g.fillStyle = '#0f1a22'; g.fillRect(x - w / 2 + 8, y - h / 2 + 8 + i * 14, w - 16, 10);
      for (let j = 0; j < 6; j++) { g.fillStyle = (Math.floor(t * 4 + i * 3 + j * 7) % 4) ? '#1a5a3a' : '#3dff9a'; g.fillRect(x - w / 2 + 14 + j * 14, y - h / 2 + 11 + i * 14, 6, 4); }
    }
  }
}

/* ---------- screen overlays ---------- */
// Crystal Caverns: dark, except for a pool of light around the boat. Digital Domain: scanlines and glitches.
export function drawOverlayY(g, run, theme, W, H, at) {
  if (theme === 'cave' && at) {
    const x = at.x * W, y = at.y * H, R = Math.min(W, H) * 0.42;
    const gr = g.createRadialGradient(x, y, R * 0.35, x, y, R);
    gr.addColorStop(0, 'rgba(5,4,12,0)'); gr.addColorStop(1, 'rgba(5,4,12,.93)');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
  }
  if (theme === 'digital') {
    g.fillStyle = 'rgba(0,0,0,.12)'; for (let y = 0; y < H; y += 4) g.fillRect(0, y, W, 1.5);
    const k = Math.floor(run.t * 8);
    if (k % 23 === 0) { // a glitch: a few bands of the picture slide sideways in odd colours
      for (let i = 0; i < 4; i++) { const y = ((k * 37 + i * 91) % 100) / 100 * H; g.fillStyle = i % 2 ? 'rgba(255,40,90,.18)' : 'rgba(61,255,154,.18)'; g.fillRect(0, y, W, 6 + i * 3); }
    }
  }
}

// Toy ship plank (block art)
export function toyPlankArt(g) {
  g.fillStyle = '#b02a2a'; g.fillRect(0, 0, 24, 24);
  g.fillStyle = '#ff4a4a'; g.fillRect(1, 1, 22, 22);
  g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(1, 1, 22, 4);
  g.fillStyle = '#b02a2a'; circle(g, 7, 12, 3); circle(g, 17, 12, 3); g.fillStyle = '#ff6a6a'; circle(g, 6.5, 11.5, 2); circle(g, 16.5, 11.5, 2);
}
