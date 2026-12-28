// 🎣 The Fishing River (run mode): fish swim where coins would be (glowing in their rarity's colour) and you catch them
// by sailing into them. No gold at all: the pay is fish, sold after the run (fishing.js sellRiver).
// Scenery: wooden docks and marinas reaching a third of the way out from the banks (breakable, like logs), red and green
// channel buoys, crab-trap floats and cork net lines out on the water, and a fishing net trailing behind your boat.
// The camera is pulled back a little (render.js) so more of the banks show.
import { meta } from '../meta.js';
import { rollFish, FISH_BY_ID, RARITY_F, FISH_PETS } from '../fishing.js';
import { centerY, halfWidth, topBank, bottomBank, stageIndex, course } from '../world/river.js';
import { WORLD, THEMES } from '../config.js';

export const FISHRUN = {
  keep: 0.10,           // share of coin spots that hold a fish (tuned so a full run nets about 60-80 fish)
  dockGap: [1500, 2300],// px between docks (alternating banks); every 4th is a marina
  dockReach: 0.33,      // how far out a dock reaches (share of the river's width)
  seg: 46, segR: 26,    // dock planks: one breakable section every 46 px
  decoGap: [700, 1100], // buoys, trap floats and cork lines
  zoom: 0.85, size: 1.6, catchR: 28,           // camera zoom on the Fishing River (render.js)
};

export function fishStart(run) {
  run.fish = { catch: {}, n: 0, koi: false, nextDock: run.boat.x + 1400, dockN: 0, side: 1, nextDeco: run.boat.x + 600, deco: [] };
}
const themeAt = x => { const C = course(); return C[stageIndex((x - WORLD.START_X) / WORLD.PX)]?.theme; };

// every frame: turn new coin spots into fish (or nothing), keep docks and floating bits coming, the Golden Koi pet's pull
export function fishStep(run, dt, api) {
  const F = run.fish; if (!F) return;
  const w = run.world, boat = run.boat;
  for (const c of w.coins) {
    if (c.fish !== undefined || c.taken) continue;
    if (!c.sure && Math.random() > FISHRUN.keep * (run.cons?.chum ? 1.25 : 1)) { c.taken = true; c.fish = null; continue; } // (an empty spot; the Chum Bucket consumable makes 25% more fish)
    c.fish = rollFish(themeAt(c.x), meta.fish.pet, meta.fish.koiPity);
  }
  // docks and marinas, alternating banks
  while (F.nextDock < boat.x + 2600) { addDock(w, F.nextDock, F.side, ++F.dockN % 4 === 0); F.side *= -1; F.nextDock += FISHRUN.dockGap[0] + Math.random() * (FISHRUN.dockGap[1] - FISHRUN.dockGap[0]); }
  while (F.nextDeco < boat.x + 2600) { addDeco(F, F.nextDeco); F.nextDeco += FISHRUN.decoGap[0] + Math.random() * (FISHRUN.decoGap[1] - FISHRUN.decoGap[0]); }
  F.deco = F.deco.filter(d => d.x > boat.x - 1600);
  // Golden Koi pet: fish just off to the side drift gently toward your path (a small nudge, not a magnet)
  if (run.pet && run.pet.def.id === 'fp_koi') for (const c of w.coins) {
    if (!c.fish || c.taken) continue;
    const dx = boat.x - c.x, dy = boat.y - c.y, d = Math.hypot(dx, dy);
    if (d < 260 && c.x > boat.x && Math.abs(dy) > 40) c.y += Math.sign(dy) * 70 * dt;
  }
}

// a dock: a line of plank sections from the bank out into the river. A marina is longer, with boats tied up alongside.
function addDock(w, x, side, marina) {
  const top = side < 0, bank = top ? topBank(x) : bottomBank(x), width = bottomBank(x) - topBank(x);
  const reach = width * FISHRUN.dockReach * (marina ? 1.15 : 1), dir = top ? 1 : -1, n = Math.max(3, Math.round(reach / FISHRUN.seg));
  const hue = Math.floor(Math.random() * 3);
  for (let i = 0; i < n; i++) {
    const y = bank + dir * (FISHRUN.segR * 0.6 + i * FISHRUN.seg);
    w.rocks.push({ x, y, R: FISHRUN.segR, pts: Array(9).fill(1), hp: 45, max: 45, style: 'dock', end: i === n - 1, dir, hue, i });
  }
  if (marina) { // 2-4 boats moored alongside, on both sides of the dock
    const k = 2 + Math.floor(Math.random() * 3);
    for (let j = 0; j < k; j++) {
      const y = bank + dir * (FISHRUN.seg * (1.2 + j * (n - 1.5) / k)), bx = x + (j % 2 ? 1 : -1) * 64;
      w.rocks.push({ x: bx, y, R: 34, pts: Array(9).fill(1), hp: 70, max: 70, style: 'mboat', kind: j % 3, dir, bob: Math.random() * 6 });
    }
  }
}
// floating bits out on the water (scenery only: nothing collides with them)
// what floats out on the water: each fishing stage lists its own (fdeco in fish-stages.js)
function addDeco(F, x) {
  const cy = centerY(x), hw = halfWidth(x), list = THEMES[themeAt(x)]?.fdeco;
  const k = list ? list[Math.floor(Math.random() * list.length)] : ['buoy', 'trap', 'cork'][Math.random() < 0.4 ? 0 : Math.random() < 0.58 ? 1 : 2];
  const rnd = (n, spread = 0.8) => { for (let i = 0; i < n; i++) F.deco.push({ k, x: x + Math.random() * 360, y: cy + (Math.random() * 2 - 1) * hw * spread, hue: Math.floor(Math.random() * 4), t: Math.random() * 6, a: Math.random() * 6, s: 0.8 + Math.random() * 0.5 }); };
  if (k === 'lobster') return rnd(3 + Math.floor(Math.random() * 3)); // a cluster of striped lobster buoys
  if (k === 'lily') return rnd(4 + Math.floor(Math.random() * 4), 0.85); // lily pads, some with a flower
  if (k === 'lantern') return rnd(3 + Math.floor(Math.random() * 3), 0.7); // glowing paper lanterns drifting along
  if (k === 'crate') return rnd(1 + Math.floor(Math.random() * 3), 0.7); // floating crates and barrels
  if (k === 'icefloe') return rnd(2 + Math.floor(Math.random() * 3), 0.85); // flat ice floes
  const r = k === 'buoy' ? 0 : k === 'trap' ? 0.5 : 0.9;
  if (r < 0.4) { F.deco.push({ k: 'buoy', x, y: cy - hw * 0.55, red: true, t: Math.random() * 6 }, { k: 'buoy', x: x + 30, y: cy + hw * 0.55, red: false, t: Math.random() * 6 }); }
  else if (r < 0.75) { const n = 2 + Math.floor(Math.random() * 3); for (let i = 0; i < n; i++) F.deco.push({ k: 'trap', x: x + Math.random() * 300, y: cy + (Math.random() * 2 - 1) * hw * 0.8, hue: Math.floor(Math.random() * 4), t: Math.random() * 6 }); }
  else { const side = Math.random() < 0.5 ? -1 : 1, y0 = cy + side * hw * 0.9; F.deco.push({ k: 'cork', x, y0, y1: y0 - side * hw * 0.35, t: Math.random() * 6 }); }
}

// a caught fish (engine.js takeCoin)
export function catchFish(run, c, api) {
  const F = run.fish, f = FISH_BY_ID[c.fish];
  F.catch[c.fish] = (F.catch[c.fish] || 0) + 1; F.n++;
  if (c.fish === 'koi') { F.koi = true; api.toast('✨ A GOLDEN KOI! ✨'); }
  api.burst(c.x, c.y, RARITY_F[f.r].col, 8 + f.r * 4, f.r > 0);
  run.fx.push({ k: 'txt', x: c.x, y: c.y - 10, vy: -50, text: '+1 ' + f.name, life: 1.1 });
}

/* ---------- drawing ---------- */
// a fish: body, tail and fin in its own colours, wiggling, with a glow in its rarity's colour (brighter for rarer fish)
export function drawFish(g, c, t) {
  const f = FISH_BY_ID[c.fish]; if (!f) return;
  const R = RARITY_F[f.r], wig = Math.sin(t * 8 + c.spin * 3), k = FISHRUN.size * (f.r === 3 ? 1.35 : f.r === 2 ? 1.15 : 1), pul = 0.5 + 0.5 * Math.sin(t * 4 + c.spin);
  g.save(); g.translate(c.x, c.y);
  const gr = g.createRadialGradient(0, 0, 4, 0, 0, 34 * k); gr.addColorStop(0, hexA(R.col, 0.35 + 0.25 * pul + f.r * 0.08)); gr.addColorStop(1, hexA(R.col, 0));
  g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 34 * k, 0, 7); g.fill();
  g.rotate(Math.sin(t * 1.3 + c.spin) * 0.5); g.scale(k, k);
  g.fillStyle = f.fin; g.beginPath(); g.moveTo(-10, 0); g.lineTo(-20, -8 + wig * 3); g.lineTo(-20, 8 + wig * 3); g.closePath(); g.fill(); // tail
  if (f.id === 'swordfish') { g.strokeStyle = f.fin; g.lineWidth = 2; g.beginPath(); g.moveTo(12, -1); g.lineTo(26, -2); g.stroke(); }
  g.fillStyle = f.body; g.beginPath(); g.ellipse(0, 0, 14, f.id === 'catfish' ? 6 : 7.5, 0, 0, 7); g.fill();
  g.fillStyle = f.fin; g.beginPath(); g.moveTo(-3, -6); g.quadraticCurveTo(2, -12, 6, -6); g.fill(); // top fin
  if (f.id === 'catfish') { g.strokeStyle = f.fin; g.lineWidth = 1; g.beginPath(); g.moveTo(12, 2); g.lineTo(18, 5); g.moveTo(12, 1); g.lineTo(18, -2); g.stroke(); }
  if (f.id === 'koi') { g.fillStyle = '#ffffff'; g.beginPath(); g.arc(-2, -1, 3, 0, 7); g.fill(); g.fillStyle = '#ff5a1a'; g.beginPath(); g.arc(4, 2, 2.5, 0, 7); g.fill(); }
  g.fillStyle = '#ffffff'; g.beginPath(); g.arc(8, -2, 2.2, 0, 7); g.fill(); g.fillStyle = '#1a1a2a'; g.beginPath(); g.arc(8.6, -2, 1.1, 0, 7); g.fill();
  g.restore();
}
const hexA = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a.toFixed(3)})`; };

// floating scenery (drawn on the water, under the boats)
export function drawFishDeco(g, run, x0, x1) {
  const F = run.fish; if (!F) return;
  for (const d of F.deco) {
    if (d.x < x0 - 400 || d.x > x1 + 400) continue;
    const bob = Math.sin(run.t * 2 + d.t) * 2;
    if (d.k === 'buoy') { // a channel marker: red can or green cone with a light on top
      g.fillStyle = 'rgba(0,20,40,.25)'; g.beginPath(); g.ellipse(d.x + 3, d.y + 6, 14, 6, 0, 0, 7); g.fill();
      g.fillStyle = d.red ? '#e8323c' : '#2aa84a'; g.beginPath();
      if (d.red) g.roundRect(d.x - 10, d.y - 16 + bob, 20, 22, 4); else { g.moveTo(d.x - 11, d.y + 6 + bob); g.lineTo(d.x, d.y - 18 + bob); g.lineTo(d.x + 11, d.y + 6 + bob); g.closePath(); }
      g.fill(); g.fillStyle = '#ffffff'; g.fillRect(d.x - 10, d.y - 2 + bob, 20, 3);
      const on = Math.sin(run.t * 3 + d.t) > 0.3; g.fillStyle = on ? '#fff6a0' : '#8a8a6a'; g.beginPath(); g.arc(d.x, d.y - 19 + bob, 3, 0, 7); g.fill();
    } else if (d.k === 'trap') { // a crab-trap float on a short rope
      const cols = ['#ff8a1a', '#ffd23a', '#ff5ab8', '#ffffff'];
      g.strokeStyle = 'rgba(60,40,20,.6)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(d.x, d.y + bob); g.lineTo(d.x + 10, d.y + 12); g.stroke();
      g.fillStyle = cols[d.hue]; g.beginPath(); g.ellipse(d.x, d.y + bob, 8, 6, 0, 0, 7); g.fill();
      g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(d.x - 8, d.y - 1 + bob, 16, 2);
    } else if (d.k === 'lobster') { // a lobster-pot buoy: each harbor family paints its own stripes
      const S = [['#e8323c', '#ffffff'], ['#ffd23a', '#2a5aa8'], ['#2aa84a', '#ffd23a'], ['#ff8a1a', '#1a1a2a']][d.hue];
      g.fillStyle = 'rgba(0,20,40,.25)'; g.beginPath(); g.ellipse(d.x + 3, d.y + 5, 9, 5, 0, 0, 7); g.fill();
      g.save(); g.translate(d.x, d.y + bob); g.rotate(Math.sin(run.t * 1.5 + d.t) * 0.3); g.scale(1.6, 1.6);
      g.fillStyle = S[0]; g.beginPath(); g.ellipse(0, 0, 6, 11, 0, 0, 7); g.fill(); g.fillStyle = S[1]; g.fillRect(-6, -2, 12, 4);
      g.fillStyle = '#e8e0d0'; g.fillRect(-1, -16, 2, 6); g.restore();
    } else if (d.k === 'lily') { // a lily pad (with a notch), some with a pink flower
      g.save(); g.translate(d.x, d.y); g.rotate(d.a); g.scale(d.s, d.s);
      g.fillStyle = '#3a8a3a'; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 14, 0.35, Math.PI * 2 - 0.05); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(20,60,20,.35)'; g.lineWidth = 1; for (let i = 0; i < 5; i++) { const a = 0.8 + i * 1.1; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * 12, Math.sin(a) * 12); g.stroke(); }
      if (d.hue < 2) { g.fillStyle = '#ffb7d0'; for (let i = 0; i < 6; i++) { g.beginPath(); g.ellipse(Math.cos(i) * 4, Math.sin(i) * 4, 4, 2, i, 0, 7); g.fill(); } g.fillStyle = '#ffe27a'; g.beginPath(); g.arc(0, 0, 2, 0, 7); g.fill(); }
      g.restore();
    } else if (d.k === 'lantern') { // a floating paper lantern, glowing
      const fl = 0.8 + Math.sin(run.t * 5 + d.t) * 0.2, col = ['#ff5a3a', '#ffb83a', '#ff7ac8', '#ffe27a'][d.hue];
      const gr = g.createRadialGradient(d.x, d.y + bob, 2, d.x, d.y + bob, 34); gr.addColorStop(0, `rgba(255,220,140,${0.45 * fl})`); gr.addColorStop(1, 'rgba(255,220,140,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(d.x, d.y + bob, 34, 0, 7); g.fill();
      g.fillStyle = col; g.beginPath(); g.roundRect(d.x - 8, d.y - 9 + bob, 16, 18, 5); g.fill();
      g.fillStyle = `rgba(255,250,210,${0.6 * fl})`; g.beginPath(); g.roundRect(d.x - 4, d.y - 5 + bob, 8, 10, 3); g.fill();
      g.fillStyle = '#3a2a1a'; g.fillRect(d.x - 6, d.y - 10 + bob, 12, 2); g.fillRect(d.x - 6, d.y + 8 + bob, 12, 2);
    } else if (d.k === 'crate') { // a crate or barrel bobbing along
      g.save(); g.translate(d.x, d.y + bob); g.rotate(d.a + Math.sin(run.t + d.t) * 0.15); g.scale(1.6, 1.6);
      g.fillStyle = 'rgba(0,20,40,.25)'; g.fillRect(-11, -7, 24, 20);
      if (d.hue < 2) { g.fillStyle = '#a8804a'; g.fillRect(-12, -12, 24, 24); g.strokeStyle = '#6a4a2a'; g.lineWidth = 2; g.strokeRect(-12, -12, 24, 24); g.beginPath(); g.moveTo(-12, -12); g.lineTo(12, 12); g.stroke(); }
      else { g.fillStyle = '#7a4a2a'; g.beginPath(); g.ellipse(0, 0, 14, 10, 0, 0, 7); g.fill(); g.fillStyle = '#4a4a4a'; g.fillRect(-6, -10, 3, 20); g.fillRect(4, -10, 3, 20); }
      g.restore();
    } else if (d.k === 'icefloe') { // a flat, cracked ice floe
      g.save(); g.translate(d.x, d.y); g.rotate(d.a); g.scale(d.s * 1.4, d.s);
      g.fillStyle = 'rgba(0,40,80,.2)'; g.beginPath(); g.ellipse(4, 5, 30, 18, 0, 0, 7); g.fill();
      g.fillStyle = '#eaf6ff'; g.beginPath(); for (let i = 0; i < 9; i++) { const a = i / 9 * 7, q = 0.8 + ((i * 37 + d.hue * 11) % 7) / 20; g.lineTo(Math.cos(a) * 28 * q, Math.sin(a) * 17 * q); } g.closePath(); g.fill();
      g.strokeStyle = 'rgba(120,170,210,.6)'; g.lineWidth = 1; g.beginPath(); g.moveTo(-14, -6); g.lineTo(0, 1); g.lineTo(12, -3); g.moveTo(0, 1); g.lineTo(4, 10); g.stroke();
      g.restore();
    } else { // a line of cork floats holding up a net
      const n = 9;
      g.strokeStyle = 'rgba(240,230,200,.55)'; g.lineWidth = 1.5; g.beginPath();
      for (let i = 0; i <= n; i++) { const y = d.y0 + (d.y1 - d.y0) * i / n, x = d.x + Math.sin(i + run.t + d.t) * 4; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
      g.fillStyle = '#e8b45a';
      for (let i = 0; i <= n; i++) { const y = d.y0 + (d.y1 - d.y0) * i / n, x = d.x + Math.sin(i + run.t + d.t) * 4; g.beginPath(); g.ellipse(x, y + Math.sin(run.t * 2 + i) * 1.5, 5, 3.5, 0, 0, 7); g.fill(); }
    }
  }
}

// the fishing net behind your boat: two lines to a net bag that bulges as you catch more fish
export function drawNet(g, run) {
  const F = run.fish, b = run.boat; if (!F || !b.blocks.length) return;
  const sp = Math.hypot(b.vx, b.vy), fx = sp > 30 ? b.vx / sp : Math.cos(b.a), fy = sp > 30 ? b.vy / sp : Math.sin(b.a);
  const back = b.blocks.reduce((m, k) => { const p = b.pos(k), d = (p.x - b.x) * fx + (p.y - b.y) * fy; return d < m ? d : m; }, 0);
  const sx = b.x + fx * back, sy = b.y + fy * back, wob = Math.sin(run.t * 3) * 8;
  const bag = Math.min(46, 16 + F.n * 0.35), L = 110 + bag, nx = sx - fx * L - fy * wob, ny = sy - fy * L + fx * wob;
  g.strokeStyle = 'rgba(230,220,190,.8)'; g.lineWidth = 2;
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(sx - fy * s * 22, sy + fx * s * 22); g.quadraticCurveTo(sx - fx * L * 0.5 - fy * s * 30, sy - fy * L * 0.5 + fx * s * 30, nx - fy * s * bag * 0.7, ny + fx * s * bag * 0.7); g.stroke(); }
  g.save(); g.translate(nx, ny); g.rotate(Math.atan2(fy, fx));
  g.fillStyle = 'rgba(40,60,70,.35)'; g.beginPath(); g.ellipse(-bag * 0.4, 0, bag * 1.1, bag * 0.75, 0, 0, 7); g.fill(); // the catch inside
  if (F.n) { const cols = ['#c8d4e0', '#a8c85a', '#5a8ad0', '#ff8a6a']; for (let i = 0; i < Math.min(10, Math.ceil(F.n / 6)); i++) { g.fillStyle = cols[i % 4]; g.beginPath(); g.ellipse(-bag * 0.4 + Math.cos(i * 2.3) * bag * 0.6, Math.sin(i * 1.7) * bag * 0.4, 5, 2.5, i, 0, 7); g.fill(); } }
  g.strokeStyle = 'rgba(230,220,190,.75)'; g.lineWidth = 1;
  g.beginPath(); g.ellipse(-bag * 0.4, 0, bag * 1.1, bag * 0.75, 0, 0, 7); g.stroke();
  for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(-bag * 0.4 + i * bag * 0.3, -bag * 0.7); g.lineTo(-bag * 0.4 + i * bag * 0.3, bag * 0.7); g.stroke(); }
  for (let j = -2; j <= 2; j++) { g.beginPath(); g.moveTo(-bag * 1.4, j * bag * 0.28); g.lineTo(bag * 0.65, j * bag * 0.28); g.stroke(); }
  g.fillStyle = '#e8b45a'; for (const s of [-1, 1]) { g.beginPath(); g.arc(bag * 0.65, s * bag * 0.6, 4, 0, 7); g.fill(); }
  g.restore();
}

// rock drawers for the dock planks and moored boats (merged into the rock styles in theme-art.js)
export const FISH_ROCKS = {
  dock(g, r) { // one section of a wooden dock: planks across, a post at each corner; the end section has a bollard
    const woods = [['#a8784a', '#7a5230'], ['#9a8a6a', '#6a5a40'], ['#b88a5a', '#8a5a32']][r.hue], s = 46;
    g.fillStyle = 'rgba(0,20,40,.28)'; g.fillRect(r.x - 28 + 5, r.y - s / 2 + 7, 56, s);
    g.fillStyle = woods[0]; g.fillRect(r.x - 28, r.y - s / 2, 56, s + 1);
    g.strokeStyle = woods[1]; g.lineWidth = 2; for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(r.x - 28, r.y - s / 2 + i * s / 4); g.lineTo(r.x + 28, r.y - s / 2 + i * s / 4); g.stroke(); }
    g.fillStyle = woods[1]; for (const dx of [-28, 22]) g.fillRect(r.x + dx, r.y - s / 2 - 3, 6, 6);
    if (r.end) { g.fillStyle = '#3a3a42'; g.beginPath(); g.arc(r.x, r.y + r.dir * 10, 6, 0, 7); g.fill(); g.fillStyle = '#ffd23a'; g.fillRect(r.x - 28, r.y + r.dir * (s / 2) - (r.dir > 0 ? 3 : 0), 56, 3); }
  },
  mboat(g, r, t) { // a little boat tied up at a marina: rowboat, trawler or sailboat, bobbing
    const bob = Math.sin(t * 1.6 + r.bob) * 0.06;
    g.save(); g.translate(r.x, r.y); g.rotate(Math.PI / 2 * r.dir + bob);
    g.fillStyle = 'rgba(0,20,40,.28)'; g.beginPath(); g.ellipse(5, 7, 34, 15, 0, 0, 7); g.fill();
    const hulls = ['#c84a3a', '#f2f2ee', '#3a6ab8'];
    g.fillStyle = hulls[r.kind]; g.beginPath(); g.moveTo(-32, -12); g.lineTo(18, -12); g.quadraticCurveTo(36, 0, 18, 12); g.lineTo(-32, 12); g.closePath(); g.fill();
    g.fillStyle = r.kind === 1 ? '#8aa0b0' : '#d8b880'; g.beginPath(); g.moveTo(-26, -7); g.lineTo(14, -7); g.quadraticCurveTo(26, 0, 14, 7); g.lineTo(-26, 7); g.closePath(); g.fill();
    if (r.kind === 1) { g.fillStyle = '#ffffff'; g.fillRect(-14, -8, 16, 16); g.fillStyle = '#4a6a8a'; g.fillRect(-11, -5, 10, 10); g.strokeStyle = '#3a3a3a'; g.lineWidth = 2; g.beginPath(); g.moveTo(-24, 0); g.lineTo(-40, -14); g.stroke(); } // trawler cabin + boom
    if (r.kind === 2) { g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(-6, 0); g.lineTo(10, -2); g.lineTo(-6, -30); g.closePath(); g.fill(); g.fillStyle = '#6a4a2a'; g.fillRect(-7, -2, 3, 4); } // sail
    if (r.kind === 0) { g.strokeStyle = '#8a5a2a'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(-8, -16); g.lineTo(-2, 16); g.stroke(); } // oar
    g.restore();
  },
};
