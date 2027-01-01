// Build-as-You-Go: a run that starts with just your ship core. Loose blocks float down the river;
// touch one and it snaps onto your boat where it touched. Common blocks float by often, rare ones seldom (see pickBlock).
// At the end of every stage the crew puts all the blocks in their best spots (see tidy).
import { PARTS, S, WORLD, PACKS, SHINY, SHINY_CHANCE } from '../config.js';
import { centerY, halfWidth, stageIndex } from '../world/river.js';
import { boatTier } from '../save.js';
import { drawBlock } from '../art.js';
import { sfx } from '../audio/sound.js';

// What floats by: any block from any pack, by rarity. Its rarity is its pack's tier (Driftwood Crate = 0 ...
// Phantom Vault = 5): low-tier blocks are common, high-tier ones rare. Deeper in the river, rarer blocks get a bit
// more common the further you go (DEPTH_BOOST x tier x depth). Active blocks have a small chance per floating block:
// at stage 1, cheaper shop actives 1%, pricier ones less, the Revive block 0.1%, the Ghost Horn 0.05%; doubled by
// stage 10 and tripled by stage 19.
// Shiny versions turn up at the usual shiny chance.
const TIER_W = [40, 20, 10, 5, 3, 1.5];      // weight of each passive block, by its pack's tier
const DEPTH_BOOST = 0.4;
export const ACTIVE_CHANCE = { booster: 0.01, spring: 0.01, lumber: 0.008, cannon: 0.006, bubble: 0.004, repair: 0.0025, revive: 0.001, horn: 0.0005 };
const PASSIVE = (() => {
  const out = [];
  for (const [t, p] of Object.entries(PARTS)) {
    if (p.active || p.hidden || p.base || p.stageLuck || t === 'core' || t === 'helm' || p.autodrive || p.autoclick) continue;
    const tier = PACKS.findIndex(k => k.weights[t]);
    if (tier >= 0) out.push({ t, tier });
  }
  return out;
})();
// depth: 0 at stage 1, 1 at stage 10, up to 2 at stage 19 and beyond (the Endless river keeps going)
const depthOf = si => Math.min(2, si / 9);
function pickBlock(si) {
  const d = depthOf(si);
  let r = Math.random();
  for (const [t, c] of Object.entries(ACTIVE_CHANCE)) { const cc = c * (1 + d); if (r < cc) return t; r -= cc; } // a rare active block (x2 by stage 10, x3 by 19)
  const list = PASSIVE.map(e => ({ t: e.t, w: TIER_W[e.tier] * (1 + d * e.tier * DEPTH_BOOST) }));
  let x = Math.random() * list.reduce((a, e) => a + e.w, 0);
  for (const e of list) { x -= e.w; if (x <= 0) return SHINY[e.t] && Math.random() < SHINY_CHANCE ? SHINY[e.t] : e.t; }
  return list[0].t;
}
export const BUILD = {
  gap: [2200, 3600], // px between floating blocks (a stage is about 35,000 px: about 10-12 blocks a stage)
  gapEarly: [500, 900], // ...but plenty in stages 1 and 2, so a lone core can armour up quickly
  ahead: 2600,       // how far ahead of the boat blocks are placed
  float: 2.5,        // floating blocks are drawn (and caught) 2.5x normal size; they snap on at normal size
  reach: S * (0.5 + 2.5 / 2) * 0.95, // how close a floating block's centre must come to one of your blocks' centres to be caught
  core: { c: 0, r: 0, t: 'core' },
};


export function buildStart(run) {
  run.build = { flot: [], nextX: run.boat.x + 500, picked: 0, full: false, stage: 0 };
}

// a world point -> the build-grid cell of the boat under it
function cellAt(boat, x, y) {
  const dx = x - boat.x, dy = y - boat.y, c = Math.cos(-boat.a), s = Math.sin(-boat.a);
  const lx = dx * c - dy * s, ly = dx * s + dy * c, gx = lx + boat.com.x, gy = ly + boat.com.y;
  return { c: Math.floor(gx / S), r: Math.floor(gy / S), gx, gy };
}

// Snap a block onto the boat: the empty cell under the touch point if it's next to a block, else the nearest such cell
function attach(run, t, x, y, api) {
  const boat = run.boat, B = run.build;
  const at = cellAt(boat, x, y);
  if (boat.blocks.length >= boatTier().max) return upgrade(run, t, at, api); // full: a better block swaps in for the weakest one nearby
  const taken = new Set(boat.blocks.map(b => b.c + ',' + b.r));
  const nextTo = (c, r) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dc, dr]) => taken.has((c + dc) + ',' + (r + dr)));
  let best = null, bd = Infinity;
  for (let dc = -2; dc <= 2; dc++) for (let dr = -2; dr <= 2; dr++) {
    const c = at.c + dc, r = at.r + dr;
    if (taken.has(c + ',' + r) || !nextTo(c, r)) continue;
    const d = (c * S + S / 2 - at.gx) ** 2 + (r * S + S / 2 - at.gy) ** 2;
    if (d < bd) { bd = d; best = { c, r }; }
  }
  if (!best) return false;
  const hp = PARTS[t].hp;
  boat.blocks.push({ t, c: best.c, r: best.r, gx: best.c * S + S / 2, gy: best.r * S + S / 2, hp, max: hp, lx: 0, ly: 0, flash: 0.35 });
  boat.recalc();
  B.picked++;
  const p = boat.pos(boat.blocks.at(-1)); api.burst(p.x, p.y, '#bfffd0', 10, true); api.ring(p.x, p.y); sfx.coin?.(p.x, p.y);
  if (PARTS[t].active) { api.refreshActives(); api.toast(`${PARTS[t].name} picked up! Its button is ready`); }
  return true;
}

// Boat full: the new block replaces the weakest block within 2 squares of where it touched (never the core),
// if it's tougher than that block. Otherwise it's left floating.
function upgrade(run, t, at, api) {
  const boat = run.boat, B = run.build, hp = PARTS[t].hp;
  let worst = null;
  for (const b of boat.blocks) {
    if (b.t === 'core' || Math.abs(b.c - at.c) > 2 || Math.abs(b.r - at.r) > 2) continue;
    if (!worst || PARTS[b.t].hp < PARTS[worst.t].hp) worst = b;
  }
  if (!worst || PARTS[worst.t].hp >= hp * 0.95) { if (!B.full) { B.full = true; api.toast(`Your boat is full (${boatTier().max} blocks): better blocks will swap in for weaker ones`); } return false; }
  const wasActive = PARTS[worst.t].active;
  worst.t = t; worst.hp = hp; worst.max = hp; worst.flash = 0.35; boat.recalc();
  B.picked++; B.swapped = (B.swapped || 0) + 1;
  const p = boat.pos(worst); api.burst(p.x, p.y, '#ffd23a', 12, true); api.ring(p.x, p.y); sfx.coin?.(p.x, p.y);
  if (PARTS[t].active || wasActive) api.refreshActives();
  return true;
}

// The crew tidies the boat at the end of every stage: a smooth hull, a bit longer than it is wide, the core shut in the middle,
// the toughest blocks around the outside (the front first), spikes on the nose, keels at the back, and active, magnet and
// Zombie blocks safe inside. "Toughest" counts the health a block has left, so battered ones get a rest further in.
const base = t => PARTS[t].base || t;
const tough = b => (b.dormant ? 0 : b.hp) / Math.max(0.1, PARTS[b.t].impact || 1) + (PARTS[b.t].thorns || 0);
const inner = b => { const p = PARTS[b.t]; return b.dormant || p.active || p.regen || p.autodrive || p.autoclick || p.stageLuck || base(b.t) === 'magnet' || b.t === 'helm'; };
export function tidyPlan(blocks) { // -> [[block, c, r]], the core at 0,0 and the nose toward +c
  const core = blocks.find(b => b.t === 'core'), N = blocks.length, R = Math.ceil(Math.sqrt(N)) + 2, cells = []; if (!core) return [];
  for (let c = -R; c <= R; c++) for (let r = -R; r <= R; r++) cells.push({ c, r, d: (c / 1.45) ** 2 + r * r - (c > 0 ? 0.01 : 0) + (r > 0 ? 0.001 : 0) });
  const S0 = cells.sort((p, q) => p.d - q.d).slice(0, N), has = new Set(S0.map(q => q.c + ',' + q.r)), out = [[core, 0, 0]];
  for (const q of S0) { q.out = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([x, y]) => !has.has((q.c + x) + ',' + (q.r + y))).length; q.near = Math.abs(q.c) + Math.abs(q.r); }
  let free = S0.filter(q => q.near), left = blocks.filter(b => b !== core).sort((p, q) => tough(q) - tough(p));
  const put = (list, by) => { for (const b of list) { const q = free.reduce((m, x) => (by(x) > by(m) ? x : m)); out.push([b, q.c, q.r]); free = free.filter(x => x !== q); } left = left.filter(b => !list.includes(b)); };
  put(left.filter(b => base(b.t) === 'spike' && !inner(b)).slice(0, N >= 24 ? 3 : 1), q => q.c * 10 - Math.abs(q.r));
  put(left.filter(b => PARTS[b.t].spinDamp && !inner(b)).slice(0, N >= 24 ? 2 : N >= 10 ? 1 : 0), q => -q.c * 10 - Math.abs(q.r));
  put(left.filter(inner), q => -q.out * 100 - (q.near === 1 ? 10 : 0) - q.near - q.c * 0.01); // deep inside, but not right against the core if there's a choice
  put([...left], q => (q.out ? 10 + q.out * 2 + q.c * 0.6 : q.near === 1 ? 9 : 5 - q.near * 0.1) - Math.abs(q.r) * 0.001); // (left and right get the same, so it sits level)
  return out;
}
export function tidy(run, api) {
  const boat = run.boat, B = run.build; if (boat.blocks.length < 3 || !boat.core()) return;
  let moved = 0; const was = new Map(boat.blocks.map(b => [b, b.c + ',' + b.r])), o = boat.core(), c0 = o.c, r0 = o.r;
  for (const [b, c, r] of tidyPlan(boat.blocks)) { b.c = c + c0; b.r = r + r0; b.gx = b.c * S + S / 2; b.gy = b.r * S + S / 2; if (was.get(b) !== b.c + ',' + b.r) { moved++; b.flash = 0.35; } }
  if (!moved) return;
  boat._exp = null; boat.recalc(true); B.shape = (B.shape || 0) + 1; // (true: the middle of the boat stays where it is on the river)
  boat.a -= Math.round(boat.a / (Math.PI / 2)) * Math.PI / 2; // the new nose points down the river
  const p = boat.pos(boat.core()); api.burst(p.x, p.y, '#ffd23a', 18, true); api.ring(p.x, p.y); sfx.repair?.(p.x, p.y);
  api.toast('🔨 Your crew put every block in its best spot!');
}

export function buildStep(run, dt, api) {
  const B = run.build, boat = run.boat;
  if (!B || run.over || !boat.blocks.length) return;
  // the end of a stage (the tunnel into the next one): time to tidy the boat
  if (run.stage !== B.stage) { B.stage = run.stage; tidy(run, api); }
  // keep blocks floating in ahead of you
  while (B.nextX < boat.x + (run.three ? 4600 : BUILD.ahead)) { // (you can see further in 3D)
    const x = B.nextX, si = stageIndex((x - WORLD.START_X) / WORLD.PX);
    const hw = halfWidth(x) * 0.75;
    B.flot.push({ x, y: centerY(x) + (Math.random() * 2 - 1) * hw, t: pickBlock(si), a: Math.random() * 6, bob: Math.random() * 6 });
    const G = si <= 1 ? BUILD.gapEarly : BUILD.gap;
    B.nextX += G[0] + Math.random() * (G[1] - G[0]);
  }
  // drift with the current a little, and get picked up when one of your blocks touches it
  const R2 = BUILD.reach * BUILD.reach;
  for (const f of B.flot) {
    f.bob += dt * 2; f.a += dt * 0.4;
    if (Math.abs(f.x - boat.x) > 900) continue;
    for (const b of boat.blocks) {
      const p = boat.pos(b);
      if ((p.x - f.x) ** 2 + (p.y - f.y) ** 2 < R2) { if (attach(run, f.t, f.x, f.y, api)) f.gone = true; break; }
    }
  }
  B.flot = B.flot.filter(f => !f.gone && f.x > boat.x - 1500);
}

// floating blocks: bobbing, slowly turning, with a soft green glow so they read as "grab me"
export function drawBuild(g, run, x0, x1) {
  const B = run.build; if (!B) return;
  for (const f of B.flot) {
    if (f.x < x0 - 120 || f.x > x1 + 120) continue;
    const bob = Math.sin(f.bob) * 4, pul = 0.5 + 0.5 * Math.sin(run.t * 4 + f.bob), Z = S * BUILD.float;
    g.save(); g.translate(f.x, f.y + bob);
    const gr = g.createRadialGradient(0, 0, Z * 0.3, 0, 0, Z * 1.1); gr.addColorStop(0, `rgba(180,255,200,${0.35 + pul * 0.25})`); gr.addColorStop(1, 'rgba(180,255,200,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(0, 0, Z * 1.1, 0, 7); g.fill();
    g.rotate(f.a); g.fillStyle = 'rgba(0,20,40,.28)'; g.fillRect(-Z / 2 + 5, -Z / 2 + 8, Z, Z);
    drawBlock(g, f.t, -Z / 2, -Z / 2, Z, 1, run.t);
    g.restore();
  }
}
