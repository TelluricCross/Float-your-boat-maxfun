// 🎣 Bank scenery for the Fishing River's own stages (fish-stages.js). Same rules as mega-art.js:
// each drawer gets (g, x, y, r, c, h, t, c2): position, size (about 14-28), the stage's tree colour, a 0..1 random number
// (low h = small filler, high h = the bigger feature), time and the stage's second colour.
const circle = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
const ell = (g, x, y, rx, ry, a = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, a, 0, 7); g.fill(); };
const shadow = (g, x, y, rx, ry) => { g.fillStyle = 'rgba(0,0,0,.18)'; ell(g, x + 6, y + 7, rx, ry); };
const roof = (g, x, y, w, d, col) => { // a pitched roof seen from above: two halves, one lighter
  g.fillStyle = col; g.fillRect(x - w / 2, y - d / 2, w, d / 2); g.globalAlpha *= 0.75; g.fillRect(x - w / 2, y, w, d / 2); g.globalAlpha /= 0.75;
  g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x - w / 2, y - 1, w, 2);
};
const pine = (g, x, y, r, c) => { g.fillStyle = 'rgba(0,0,0,.18)'; ell(g, x + 5, y + 6, r * 0.8, r * 0.8); g.fillStyle = c; g.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * 7, q = i % 2 ? 0.68 : 1; g.lineTo(x + Math.cos(a) * r * q, y + Math.sin(a) * r * q); } g.fill(); };

export const FISH_DECOR = {
  // Trout Creek: log cabins with a red canoe pulled up, fish drying on racks, pines
  fishcamp(g, x, y, r, c, h, t, c2) {
    if (h < 0.62) return pine(g, x, y, r, c);
    if (h < 0.8) { // a drying rack with fish hanging
      shadow(g, x, y, r * 0.7, r * 0.3); g.fillStyle = '#6a4a2a'; g.fillRect(x - r * 0.7, y - 2, r * 1.4, 4);
      for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? '#c8d4e0' : '#e8a87a'; ell(g, x - r * 0.5 + i * r * 0.33, y + 5 + Math.sin(t * 2 + i) * 1, 3, 6); }
      return;
    }
    shadow(g, x, y, r * 0.9, r * 0.6);
    g.fillStyle = '#8a5a2a'; g.fillRect(x - r * 0.75, y - r * 0.5, r * 1.5, r); // cabin
    roof(g, x, y, r * 1.7, r * 1.15, '#5a3a22');
    g.fillStyle = 'rgba(200,200,200,.5)'; circle(g, x + r * 0.5, y - r * 0.55 - (t * 8 % 10), 3 + (t * 8 % 10) * 0.3); // chimney smoke
    g.save(); g.translate(x - r * 1.2, y + r * 0.9); g.rotate(0.3); g.fillStyle = c2 || '#c8603a'; ell(g, 0, 0, r * 0.8, r * 0.2); g.fillStyle = 'rgba(0,0,0,.25)'; ell(g, 0, 0, r * 0.6, r * 0.1); g.restore(); // canoe
  },
  // Salmon Run: soft pines and mossy boulders along the rapids
  salmonbank(g, x, y, r, c, h) {
    if (h < 0.7) return pine(g, x, y, r * 0.85, c);
    g.fillStyle = 'rgba(0,0,0,.18)'; ell(g, x + 5, y + 6, r * 0.7, r * 0.5); g.fillStyle = '#7a7a72'; ell(g, x, y, r * 0.65, r * 0.48);
    g.fillStyle = '#5a8a4a'; ell(g, x - r * 0.15, y - r * 0.15, r * 0.35, r * 0.22); g.fillStyle = 'rgba(255,255,255,.18)'; ell(g, x - r * 0.25, y - r * 0.2, r * 0.18, r * 0.1);
  },
  // Mangrove Bay: tangled stilt roots holding up round leafy crowns
  mangrove(g, x, y, r, c, h) {
    g.fillStyle = 'rgba(0,0,0,.18)'; ell(g, x + 6, y + 8, r, r * 0.75);
    g.strokeStyle = '#6a4a2a'; g.lineWidth = 2;
    for (let i = 0; i < 7; i++) { const a = i / 7 * 7 + h * 3; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.2 - r * 0.4, x + Math.cos(a) * r * 1.1, y + Math.sin(a) * r * 0.9); g.stroke(); }
    if (h < 0.5) return;
    g.fillStyle = c; circle(g, x, y - r * 0.15, r * 0.8); g.fillStyle = 'rgba(255,255,255,.12)'; circle(g, x - r * 0.25, y - r * 0.4, r * 0.4);
    g.fillStyle = 'rgba(0,0,0,.15)'; circle(g, x + r * 0.3, y + r * 0.1, r * 0.35);
  },
  // Lobster Harbor: shingled shacks with stacks of lobster pots and a coil of rope
  lobstershack(g, x, y, r, c, h, t, c2) {
    if (h < 0.6) { // a stack of lobster pots
      shadow(g, x, y, r * 0.7, r * 0.45); const n = 2 + Math.floor(h * 4);
      for (let i = 0; i < n; i++) { const px = x + (i % 2) * r * 0.55 - r * 0.25, py = y - Math.floor(i / 2) * r * 0.32; g.fillStyle = '#a8784a'; g.fillRect(px - r * 0.3, py - r * 0.2, r * 0.6, r * 0.4); g.strokeStyle = 'rgba(40,30,20,.5)'; g.lineWidth = 1; g.strokeRect(px - r * 0.3, py - r * 0.2, r * 0.6, r * 0.4); g.beginPath(); g.moveTo(px, py - r * 0.2); g.lineTo(px, py + r * 0.2); g.stroke(); }
      g.fillStyle = c2 || '#e8323c'; ell(g, x + r * 0.6, y + r * 0.35, 4, 6); // a striped buoy hung on the stack
      return;
    }
    shadow(g, x, y, r, r * 0.7);
    g.fillStyle = h > 0.8 ? '#c8c0b0' : '#7a8a9a'; g.fillRect(x - r * 0.8, y - r * 0.55, r * 1.6, r * 1.1);
    roof(g, x, y, r * 1.8, r * 1.3, h > 0.8 ? '#5a6a7a' : '#8a4a3a');
    g.strokeStyle = '#d8c89a'; g.lineWidth = 2; g.beginPath(); g.arc(x + r * 1.05, y + r * 0.6, 5, 0, 7); g.stroke(); g.beginPath(); g.arc(x + r * 1.05, y + r * 0.6, 2.5, 0, 7); g.stroke(); // coil of rope
  },
  // Stormy Trawler Banks: lighthouses sweeping their beams, sea-beaten rocks with foam
  lighthouse(g, x, y, r, c, h, t, c2) {
    if (h < 0.78) { // a wet black rock with foam around it
      g.fillStyle = 'rgba(255,255,255,.3)'; ell(g, x, y + 2, r * 0.75 + Math.sin(t * 3 + h * 9) * 2, r * 0.5);
      g.fillStyle = '#2a3236'; ell(g, x, y, r * 0.55, r * 0.38); g.fillStyle = '#3e484c'; ell(g, x - 3, y - 3, r * 0.3, r * 0.2); return;
    }
    const beam = t * 1.1 + h * 6;
    g.save(); g.globalAlpha = 0.22; g.fillStyle = c2 || '#ffe27a'; g.beginPath(); g.moveTo(x, y); g.arc(x, y, r * 9, beam - 0.12, beam + 0.12); g.closePath(); g.fill(); g.restore(); // the sweeping beam
    shadow(g, x, y, r * 0.6, r * 0.6);
    g.fillStyle = '#ffffff'; circle(g, x, y, r * 0.55); g.fillStyle = '#e8323c'; circle(g, x, y, r * 0.42); g.fillStyle = '#ffffff'; circle(g, x, y, r * 0.28);
    g.fillStyle = c2 || '#ffe27a'; circle(g, x, y, r * 0.16 + Math.sin(t * 6) * 1);
  },
  // Old Wharf: long warehouse roofs, crates and barrels, rows of old pilings in the shallows
  wharf(g, x, y, r, c, h) {
    if (h < 0.55) { // old pilings
      for (let i = 0; i < 3; i++) { const px = x + (i - 1) * r * 0.6, py = y + Math.sin(i * 2 + h * 9) * 4; g.fillStyle = 'rgba(0,0,0,.18)'; circle(g, px + 3, py + 4, 4.5); g.fillStyle = '#5a4632'; circle(g, px, py, 4.5); g.fillStyle = '#7a634a'; circle(g, px, py, 2.6); }
      return;
    }
    if (h < 0.75) { // crates and a barrel
      shadow(g, x, y, r * 0.7, r * 0.4); g.fillStyle = c; g.fillRect(x - r * 0.6, y - r * 0.3, r * 0.6, r * 0.6); g.fillStyle = '#9a7a52'; g.fillRect(x - r * 0.1, y - r * 0.15, r * 0.45, r * 0.45);
      g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 1.5; g.strokeRect(x - r * 0.6, y - r * 0.3, r * 0.6, r * 0.6); g.fillStyle = '#6a4a2a'; circle(g, x + r * 0.6, y + r * 0.1, r * 0.25); g.fillStyle = '#4a3a2a'; circle(g, x + r * 0.6, y + r * 0.1, r * 0.12);
      return;
    }
    shadow(g, x, y, r * 1.5, r * 0.7); // a long warehouse with a corrugated roof
    g.fillStyle = h > 0.88 ? '#7a3a2a' : '#5a6a72'; g.fillRect(x - r * 1.4, y - r * 0.6, r * 2.8, r * 1.2);
    g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 1; for (let i = 1; i < 10; i++) { g.beginPath(); g.moveTo(x - r * 1.4 + i * r * 0.28, y - r * 0.6); g.lineTo(x - r * 1.4 + i * r * 0.28, y + r * 0.6); g.stroke(); }
    g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x - r * 1.4, y - 1, r * 2.8, 2);
  },
  // Frozen Fjord: little ice-fishing huts on the ice with a fishing hole, snowy pines
  icehut(g, x, y, r, c, h, t, c2) {
    if (h < 0.6) { // a snowy pine
      g.fillStyle = 'rgba(0,40,80,.15)'; ell(g, x + 5, y + 6, r * 0.75, r * 0.75); g.fillStyle = '#3a6a4a'; g.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * 7, q = i % 2 ? 0.68 : 1; g.lineTo(x + Math.cos(a) * r * 0.8 * q, y + Math.sin(a) * r * 0.8 * q); } g.fill();
      g.fillStyle = '#ffffff'; circle(g, x - r * 0.15, y - r * 0.15, r * 0.3); return;
    }
    if (h < 0.75) { // a fishing hole with a little flag (it twitches when something bites)
      g.fillStyle = '#1f4670'; ell(g, x, y, r * 0.35, r * 0.25); g.fillStyle = 'rgba(255,255,255,.6)'; ell(g, x, y, r * 0.42, r * 0.3); g.fillStyle = '#1f4670'; ell(g, x, y, r * 0.32, r * 0.22);
      g.strokeStyle = '#6a4a2a'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x + r * 0.4, y); g.lineTo(x + r * 0.4, y - r * 0.6); g.stroke();
      g.fillStyle = c2 || '#e8323c'; const up = Math.sin(t * 2 + h * 20) > 0.92 ? -4 : 0; g.fillRect(x + r * 0.4, y - r * 0.6 + up, 8, 5); return;
    }
    shadow(g, x, y, r * 0.75, r * 0.6);
    g.fillStyle = h > 0.88 ? '#3a6ab8' : (c2 || '#e8323c'); g.fillRect(x - r * 0.6, y - r * 0.5, r * 1.2, r);
    roof(g, x, y, r * 1.35, r * 1.15, '#f6fafc');
    g.fillStyle = 'rgba(200,200,200,.5)'; circle(g, x + r * 0.35, y - r * 0.45 - (t * 6 % 9), 2.5 + (t * 6 % 9) * 0.3);
  },
};
