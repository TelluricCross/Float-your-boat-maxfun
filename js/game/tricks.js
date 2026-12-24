// The new things to meet on the 8.3 stages (settings in more-themes.js, drawings in tricks-art.js):
//   ramp hoop portal   help you along       vent mine swing spinner gate spout roller light fence   are in your way
//   pinata fountain    pay out (treasure)
// Everything lives in world.tricks, except the solid parts (gate blocks, rolling boulders, beam posts, blade hubs), which are
// ordinary rocks with a drawing of their own, so ramming, cannonballs and steering all treat them like rocks.
import { boomFx } from './explosions.js';
import { S, WORLD, HAZARDS } from '../config.js';
import { centerY, halfWidth, topBank, bottomBank, stageAt, stageSpan, stageValue, tunnelAt } from '../world/river.js';
import { lob } from './monsters.js';
import { sfx } from '../audio/sound.js';
import { rand } from '../util.js';

export const TRICK_KINDS = ['ramp', 'hoop', 'portal', 'vent', 'mine', 'swing', 'spinner', 'gate', 'spout', 'roller', 'light', 'fence', 'pinata', 'fountain'];
// how many of each a stage gets (spawner.js reads this)
export const TRICK_COUNTS = Object.fromEntries(TRICK_KINDS.map(k => [k, k + 'Count']));

export const TRICK = {
  ramp: { wide: 95, hop: 1.15, push: 240 },
  hoop: { n: 6, gap: 215, r: 95, push: 55, prize: 8 },
  portal: { r: 78, jump: 1000, shield: 1.4 },
  vent: { quiet: 1.9, bubble: 0.8, blow: 0.75, r: 64, dmg: 10, push: 170 },
  mine: { near: 142, fuse: 0.5, r: 108, dmg: 9.5, chain: 200 },
  swing: { speed: 1, arc: 0.95, r: 46, dmg: 17, rest: 0.55 },
  spinner: { arm: 185, speed: 0.95, dmg: 6, rest: 0.5, hub: 190 },
  gate: { every: 4.6, r: 32, hp: 130, open: 300, shut: 45, squash: 9 },
  spout: { r: 72, reach: 300, pull: 250, dps: 9, spin: 1.3 },
  roller: { warn: 1, speed: 270, hp: 130, dmg: 12 },
  light: { r: 112, seen: 0.27, alarm: 4, shots: 5, dmg: 13 },
  fence: { on: 1.45, off: 1.6, warn: 0.4, dmg: 9, rest: 0.6 },
  pinata: { reach: 58 },
  fountain: { every: 1.15, coins: 3 },
};
const BOOM = { water: 'water', steam: 'dust', soda: 'candy', ice: 'ice', mud: 'dust', lava: 'fire' };
const MINE_BOOM = { iron: 'fire', rust: 'fire', puffer: 'water', candy: 'candy', bauble: 'party', cracker: 'party' };
const SHOT = { house: 'rockball', guard: 'crate', owl: 'acorn', spy: 'firework', camera: 'firework' };
const stOf = x => stageAt(x - WORLD.START_X) || {};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const inRiver = (x, y, pad) => clamp(y, topBank(x) + pad, bottomBank(x) - pad);
const say = (run, k, text, api) => { const told = run.toldTrick = run.toldTrick || {}; if (!told[k]) { told[k] = 1; api.toast(text); } }; // each tip once a run

/* ---------- spawning ---------- */
export function spawnTrick(w, kind, x) {
  const st = stOf(x), hw = halfWidth(x), cy = centerY(x), side = Math.random() < 0.5 ? -1 : 1, skin = st[kind + 'Skin'];
  const add = o => { const t = { kind, skin, x, y: cy, t: rand(0, 6), ...o }; w.tricks.push(t); return t; };
  const clear = (a, b, y, r) => { w.rocks = w.rocks.filter(k => k.x < a || k.x > b || Math.abs(k.y - y) > r + k.R || k.trick); };
  const rock = (o) => { const k = { pts: Array(9).fill(1), hue: Math.floor(rand(0, 6)), max: o.hp, trick: true, ...o }; w.rocks.push(k); return k; };
  switch (kind) {
    case 'ramp': {
      const y = cy + rand(-0.5, 0.5) * hw; add({ y });
      clear(x - 160, x + 760, y, 170);
      for (const d of [-78, 0, 78]) rock({ x: x + 330 + rand(-14, 14), y: y + d, R: 34, hp: 110, style: 'hurdle' }); // what you're jumping over
      const v = stageValue(x, 'coinValue') || 1; for (let i = 0; i < 6; i++) w.coins.push({ x: x + 170 + i * 58, y: y - Math.sin(i / 5 * Math.PI) * 26, v, spin: i });
      break;
    }
    case 'hoop': {
      const H = TRICK.hoop, y0 = rand(-0.4, 0.4) * hw, k = rand(0, 6), chain = { n: 0, done: 0 };
      for (let i = 0; i < H.n; i++) { const hx = x + i * H.gap, y = inRiver(hx, centerY(hx) + y0 + Math.sin(k + i * 0.75) * 120, 130); clear(hx - 90, hx + 90, y, 110); add({ x: hx, y, i, chain, t: i * 0.4 }); w.coins.push({ x: hx, y, v: stageValue(hx, 'coinValue') || 1, spin: i }); }
      break;
    }
    case 'portal': {
      const ex = x + TRICK.portal.jump, span = stageSpan(x); if (ex > span.b - 350) return;
      const y = cy + rand(-0.55, 0.55) * hw, ey = centerY(ex) + rand(-0.35, 0.35) * halfWidth(ex); clear(x - 120, x + 120, y, 120);
      add({ y, ex, ey, hue: Math.floor(rand(0, 3)) }); break;
    }
    case 'vent': { const y = cy + rand(-0.75, 0.75) * hw; clear(x - 60, x + 60, y, 60); add({ y, t: rand(0, 3.4), hit: new Set() }); break; }
    case 'mine': {
      const n = 3 + Math.floor(rand(0, 3)), my = cy + rand(-0.55, 0.55) * hw;
      for (let i = 0; i < n; i++) { const mx = x + rand(-150, 150), y = inRiver(mx, my + rand(-170, 170), 60); if (!w.tricks.some(o => o.kind === 'mine' && Math.hypot(o.x - mx, o.y - y) < 70)) add({ x: mx, y, r: 22, need: 1 }); }
      break;
    }
    case 'swing': { const y = (side < 0 ? topBank(x) - 6 : bottomBank(x) + 6); add({ y, side, len: hw * rand(0.8, 1.05), ph: rand(0, 6), hx: x, hy: y, rest: 0 }); break; }
    case 'spinner': {
      const y = cy + rand(-0.5, 0.5) * hw, R = TRICK.spinner; clear(x - R.arm - 50, x + R.arm + 50, y, R.arm + 40);
      const hub = rock({ x, y, R: 30, hp: R.hub, style: 'hub', skin: skin || 'sail' }); add({ y, hub, a: rand(0, 6), dir: side, arms: skin === 'clock' ? 2 : skin === 'saw' ? 4 : 3, cd: new Map() }); break;
    }
    case 'gate': {
      const G = TRICK.gate, gy = cy + rand(-0.4, 0.4) * hw, t = add({ y: gy, gy, t: rand(0, G.every), blocks: [] }); w.rocks = w.rocks.filter(k => Math.abs(k.x - x) > 190 || k.trick);
      for (const s of [-1, 1]) { const end = s < 0 ? topBank(x) : bottomBank(x); for (let y = gy + s * (G.shut + G.r), n = 0; (y - end) * s < G.r && n < 24; y += s * G.r * 1.9, n++) t.blocks.push(rock({ x, y, R: G.r, hp: G.hp, style: 'gateblock', skin: skin || 'iron', wall: true, gate: t, base: y, side: s, first: n === 0 })); }
      const v = stageValue(x, 'coinValue') || 1; for (let i = 0; i < 4; i++) w.coins.push({ x: x + 120 + i * 40, y: gy, v, spin: i });
      break;
    }
    case 'spout': add({ y: cy + rand(-0.5, 0.5) * hw, ph: rand(0, 6), sp: rand(0.45, 0.65) }); break;
    case 'roller': add({ side, y: (side < 0 ? topBank(x) : bottomBank(x)) + side * 50, state: 'wait', n: Math.random() < 0.4 ? 3 : 2 }); break;
    case 'light': add({ side, y: (side < 0 ? topBank(x) : bottomBank(x)) + side * 46, lx: x, ly: cy, ph: rand(0, 6), seen: 0, state: 'look', bank: true }); break;
    case 'fence': {
      const span = hw * rand(0.95, 1.2), y1 = side < 0 ? topBank(x) + 60 : bottomBank(x) - 60 - span, F = TRICK.fence; clear(x - 70, x + 70, y1 + span / 2, span / 2 + 30);
      const a = rock({ x, y: y1, R: 21, hp: 150, style: 'post83', skin: skin || 'laser' }), b = rock({ x, y: y1 + span, R: 21, hp: 150, style: 'post83', skin: skin || 'laser' });
      add({ y: y1 + span / 2, y1, y2: y1 + span, a, b, t: rand(0, F.on + F.off), cd: new Map() }); break;
    }
    case 'pinata': add({ y: cy + rand(-0.72, 0.72) * hw, hue: Math.floor(rand(0, 5)), a: rand(-0.3, 0.3) }); break;
    case 'fountain': add({ y: cy + rand(-0.6, 0.6) * hw, cool: rand(0, 1) }); break;
  }
}

/* ---------- every frame ---------- */
const tough = x => (stOf(x).hard ? 1.6 : 1); // hard stages hit harder
const flying = b => !!(b.hop || b.lift || b.fall);
export function updateTricks(run, dt, api) {
  const w = run.world, boat = run.boat; if (!w.tricks?.length) return;
  const live = !run.over && !run.won && boat.blocks.length > 0, wet = live && !flying(boat), safe = run.act && run.act.bubble > 0, R = live ? reach(boat) : 0;
  const each = f => { for (const b of [...boat.blocks]) { const p = boat.pos(b); f(b, p); } };
  for (const m of w.tricks) {
    m.t += dt; if (m.flash > 0) m.flash -= dt;
    const dx = m.x - boat.x, near = Math.abs(dx) < 1700; if (!near) continue;
    switch (m.kind) {
      case 'ramp':
        if (wet && !m.used && Math.abs(dx) < 46 && Math.abs(m.y - boat.y) < TRICK.ramp.wide) {
          m.used = true; m.flash = 0.4; boat.hop = { t: 0, dur: TRICK.ramp.hop }; boat.vx = Math.max(boat.vx, stageValue(boat.x, 'flow') * 0.75) + TRICK.ramp.push; boat.vy *= 0.3; boat.w *= 0.3;
          sfx.spring?.(boat.x, boat.y); api.burst(boat.x, boat.y, '#ffffff', 16); say(run, 'ramp', '🛹 BIG AIR! Nothing can touch you up here.', api);
        }
        break;
      case 'hoop': hoop(m, run, api, live); break;
      case 'portal': portal(m, run, dt, api, wet); break;
      case 'vent': vent(m, run, api, wet, safe, each); break;
      case 'mine': mine(m, run, dt, api, wet, safe, each); break;
      case 'swing': swing(m, run, dt, api, wet, safe, each); break;
      case 'spinner': spinner(m, run, dt, api, wet, safe, R, each); break;
      case 'gate': gate(m, run, api, wet, safe, each); break;
      case 'spout': spout(m, run, dt, api, wet, safe, each); break;
      case 'roller': roller(m, run, dt, api, live); break;
      case 'light': light(m, run, dt, api, wet); break;
      case 'fence': fence(m, run, dt, api, wet, safe, each); break;
      case 'pinata': if (live) pinata(m, run, api); break;
      case 'fountain': fountain(m, run, dt); break;
    }
  }
  w.tricks = w.tricks.filter(m => !m.gone && !m.dead && m.x > boat.x - 1500);
  for (const r of w.rocks) if (r.roll && !r.dead) { // boulders on the move
    r.y += r.roll.vy * dt; r.x += r.roll.vx * dt; r.roll.a += r.roll.vy * dt / r.R; if (r.roll.grow && r.R < 60) r.R += r.roll.grow * dt;
    if (wet && !safe && !(r.roll.bite > run.t) && Math.abs(r.x - boat.x) < 330 && Math.abs(r.y - boat.y) < 330) { let any = null; each((b, p) => { if ((p.x - r.x) ** 2 + (p.y - r.y) ** 2 < (r.R + S * 0.62) ** 2) { any = p; api.hit(b, TRICK.roller.dmg * tough(r.x), p, false); } }); if (any) { r.roll.bite = run.t + 0.7; boat.vy += Math.sign(r.roll.vy) * 60; api.shake(0.35); } }
    if (r.roll.vy > 0 ? r.y > bottomBank(r.x) + 130 : r.y < topBank(r.x) - 130) r.dead = true;
  }
}

function hoop(m, run, api, live) {
  const boat = run.boat, H = TRICK.hoop, C = m.chain;
  if (m.done || !live || boat.x < m.x) return;
  m.done = true; C.done++;
  if (boat.x - m.x < 160 && Math.abs(boat.y - m.y) < H.r) {
    C.n++; m.flash = 0.6; boat.vx += H.push; sfx.coin?.(1 + C.n); api.burst(m.x, m.y, '#ffe27a', 8);
    run.fx.push({ k: 'txt', x: m.x, y: m.y - 60, vy: -40, text: C.n + '/' + H.n, life: 0.8 });
    if (C.n === H.n) { api.coins(boat.x + 330, boat.y, H.prize, stageValue(boat.x, 'coinValue') || 1); api.toast('⭕ PERFECT CHAIN! All ' + H.n + ' hoops!'); boomFx(run, m.x, m.y, 60, 'gold'); sfx.achievement?.(); }
  }
}

function portal(m, run, dt, api, wet) {
  const boat = run.boat, P = TRICK.portal, w = run.world;
  if (m.clearT > 0) { m.clearT -= dt; clearAround(w, m.ex, m.ey, 300); }
  if (!wet || m.used || Math.hypot(m.x - boat.x, m.y - boat.y) > P.r + 26) return;
  m.used = true; m.flash = 0.7; m.clearT = 0.6;
  api.burst(boat.x, boat.y, '#c88aff', 26, true); sfx.zap?.(boat.x, boat.y);
  boat.x = m.ex; boat.y = m.ey; clearAround(w, m.ex, m.ey, 300); run.snapView = true; run.warpT = 0.45; if (run.act) run.act.bubble = Math.max(run.act.bubble || 0, P.shield);
  const v = stageValue(boat.x, 'coinValue') || 1; api.coins(boat.x + 300, boat.y, 5, v); api.burst(boat.x, boat.y, '#7affff', 26, true); sfx.boost?.(boat.x, boat.y);
  say(run, 'portal', '🌀 SHORTCUT! That door goes further down the river.', api);
}
function clearAround(w, x, y, r) { w.rocks = w.rocks.filter(k => Math.hypot(k.x - x, k.y - y) > r + k.R || k.wall); w.logs = w.logs.filter(k => Math.hypot(k.x - x, k.y - y) > r); w.tricks = w.tricks.filter(k => k.kind !== 'mine' || Math.hypot(k.x - x, k.y - y) > r); }

export function ventState(m, T = 0) { const V = TRICK.vent, p = (m.t + T) % (V.quiet + V.bubble + V.blow); return p < V.quiet ? ['quiet', p / V.quiet] : p < V.quiet + V.bubble ? ['bubble', (p - V.quiet) / V.bubble] : ['blow', (p - V.quiet - V.bubble) / V.blow]; }
function vent(m, run, api, wet, safe, each) {
  const V = TRICK.vent, [s] = ventState(m), boat = run.boat;
  if (s !== m.was) { m.was = s; m.hit.clear(); m.shoved = false; if (s === 'blow' && Math.abs(m.x - boat.x) < 900) { sfx.splash(m.x, m.y); boomFx(run, m.x, m.y, 62, BOOM[m.skin] || 'water'); } }
  if (s !== 'blow' || !wet) return;
  if (Math.abs(m.x - boat.x) > 420 || Math.abs(m.y - boat.y) > 420) return;
  let any = false;
  each((b, p) => { if (m.hit.has(b) || (p.x - m.x) ** 2 + (p.y - m.y) ** 2 > V.r ** 2) return; m.hit.add(b); any = true; if (!safe) api.hit(b, V.dmg * (m.skin === 'lava' ? 1.4 : 1) * tough(m.x), p, false); });
  if (any && !m.shoved) { m.shoved = true; boat.vx += V.push; boat.vy += Math.sign(boat.y - m.y || 1) * 130; boat.w += Math.sign(boat.y - m.y || 1) * 0.5; api.shake(0.35); }
}

function mine(m, run, dt, api, wet, safe, each) {
  const M = TRICK.mine, boat = run.boat, w = run.world;
  if (m.shot >= 1) return blowMine(m, run, api, wet, safe, each); // hit by a cannonball
  if (m.fuse == null) {
    if (!wet || Math.abs(m.x - boat.x) > 460 || Math.abs(m.y - boat.y) > 460) return;
    let d = 1e9; for (const b of boat.blocks) { const p = boat.pos(b); d = Math.min(d, Math.hypot(p.x - m.x, p.y - m.y)); }
    if (d < M.near) { m.fuse = d < 54 ? 0.02 : M.fuse; sfx.whistle?.(m.x, m.y); say(run, 'mine', '💣 MINES! They go off when you get close, and set each other off.', api); }
    return;
  }
  m.fuse -= dt; if (m.fuse <= 0) blowMine(m, run, api, wet, safe, each);
}
function blowMine(m, run, api, wet, safe, each) {
  const M = TRICK.mine, w = run.world, boat = run.boat; if (m.gone) return; m.gone = true;
  boomFx(run, m.x, m.y, M.r, MINE_BOOM[m.skin] || 'fire'); sfx.explosion(m.x, m.y);
  for (const o of w.tricks) if (o !== m && o.kind === 'mine' && !o.gone && o.fuse == null && Math.hypot(o.x - m.x, o.y - m.y) < M.chain) o.fuse = rand(0.1, 0.22);
  for (const r of w.rocks) if (!r.dead && !r.planet && Math.hypot(r.x - m.x, r.y - m.y) < M.r + r.R) api.damageRock(r, 90);
  if (!wet) return; let any = false;
  each((b, p) => { const d = Math.hypot(p.x - m.x, p.y - m.y); if (d > M.r) return; any = true; if (!safe) api.hit(b, M.dmg * (1 - 0.5 * d / M.r), p, false); });
  if (any) { const dx = boat.x - m.x, dy = boat.y - m.y, n = Math.hypot(dx, dy) || 1; boat.vx += dx / n * 90; boat.vy += dy / n * 130; api.shake(0.45); }
}

function swing(m, run, dt, api, wet, safe, each) {
  const W = TRICK.swing, boat = run.boat, a = W.arc * Math.sin(m.t * W.speed * (m.quick || 1) + m.ph), ox = m.hx, oy = m.hy; m.a = a;
  m.hx = m.x + m.len * Math.sin(a); m.hy = m.y - m.side * m.len * Math.cos(a); if (m.rest > 0) m.rest -= dt;
  if (!wet || m.rest > 0 || Math.abs(m.hx - boat.x) > 420 || Math.abs(m.hy - boat.y) > 420) return;
  let any = null; each((b, p) => { if ((p.x - m.hx) ** 2 + (p.y - m.hy) ** 2 > (W.r + S * 0.5) ** 2) return; any = p; if (!safe) api.hit(b, W.dmg * tough(m.x), p); });
  if (any) { m.rest = W.rest; const vx = (m.hx - ox) / Math.max(dt, 0.004), vy = (m.hy - oy) / Math.max(dt, 0.004); boat.vx += clamp(vx * 0.22, -120, 160); boat.vy += clamp(vy * 0.35, -160, 160); boat.w += rand(-0.7, 0.7); api.shake(0.4); sfx.clang?.(any.x, any.y); boomFx(run, any.x, any.y, 34, 'dust'); }
}

function spinner(m, run, dt, api, wet, safe, R, each) {
  const P = TRICK.spinner, boat = run.boat; if (m.hub.dead || !run.world.rocks.includes(m.hub)) { m.gone = true; return; }
  m.a += m.dir * P.speed * dt; const d = Math.hypot(m.x - boat.x, m.y - boat.y); if (!wet || d > P.arm + R + 30) return;
  let any = false;
  each((b, p) => {
    if ((m.cd.get(b) || 0) > run.t) return; const dx = p.x - m.x, dy = p.y - m.y;
    for (let i = 0; i < m.arms; i++) {
      const a = m.a + i / m.arms * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), along = dx * c + dy * s, off = Math.abs(-dx * s + dy * c); if (along < 24 || along > P.arm + 10 || off > 9 + S * 0.42) continue;
      m.cd.set(b, run.t + P.rest); any = true; if (!safe) api.hit(b, P.dmg * tough(m.x), p, false); break;
    }
  });
  if (any && !(m.rest > run.t)) { m.rest = run.t + 0.3; const dx = boat.x - m.x, dy = boat.y - m.y, n = Math.hypot(dx, dy) || 1; boat.vx += -dy / n * m.dir * 55 + 20; boat.vy += dx / n * m.dir * 55 + dy / n * 45; boat.w += m.dir * 0.3; api.shake(0.2); sfx.clang?.(m.x, m.y); }
}

// how far open: 0 shut, 1 wide open
export function gateOpen(m, T = 0) { const p = ((m.t + T) % TRICK.gate.every) / TRICK.gate.every; const k = p < 0.42 ? 1 : p < 0.6 ? 1 - (p - 0.42) / 0.18 : p < 0.76 ? 0 : (p - 0.76) / 0.24; return k * k * (3 - 2 * k); }
function gate(m, run, api, wet, safe, each) {
  const G = TRICK.gate, k = gateOpen(m), closing = k < (m.k ?? 1); m.k = k; for (const r of m.blocks) r.y = r.base + r.side * k * (G.open - G.shut);
  if (k < 0.02 && !m.clunk) { m.clunk = true; if (Math.abs(m.x - run.boat.x) < 900) sfx.clang?.(m.x, m.gy); } else if (k > 0.5) m.clunk = false;
  if (!closing || !wet || safe || Math.abs(m.x - run.boat.x) > 330 || (m.bite || 0) > run.t) return; let any = null; // caught in the closing doors
  each((b, p) => { if (Math.abs(p.x - m.x) > G.r + S * 0.6) return; if (m.blocks.some(r => !r.dead && Math.abs(r.y - p.y) < G.r + S * 0.6)) { any = p; api.hit(b, G.squash * tough(m.x), p, false); } });
  if (any) { m.bite = run.t + 0.5; api.shake(0.35); sfx.clang?.(any.x, any.y); }
}

function spout(m, run, dt, api, wet, safe, each) {
  const P = TRICK.spout, boat = run.boat; m.x += stageValue(m.x, 'flow') * 0.3 * dt; m.y = centerY(m.x) + Math.sin(m.t * m.sp + m.ph) * halfWidth(m.x) * 0.68;
  for (const c of run.world.coins) { const dx = m.x - c.x, dy = m.y - c.y, d = Math.hypot(dx, dy); if (d > 200 || d < 26 || c.taken) continue; c.x += (dx * 0.25 - dy * 1.6) * dt; c.y += (dy * 0.25 + dx * 1.6) * dt; } // coins whirl round it
  if (!wet) return; const dx = m.x - boat.x, dy = m.y - boat.y, d = Math.hypot(dx, dy) || 1; if (d > P.reach) return;
  const k = 1 - d / P.reach; boat.vx += dx / d * P.pull * k * dt; boat.vy += dy / d * P.pull * k * dt; boat.w += P.spin * k * dt * (m.ph > 3 ? 1 : -1);
  if (d < 60 && !m.flung) { m.flung = true; boat.vx += 210; boat.w += rand(-1.4, 1.4); sfx.wind?.(1); api.shake(0.4); say(run, 'spout', '🌪️ TWISTER! They drag you in and spit you out.', api); }
  if (!safe) each((b, p) => { if ((p.x - m.x) ** 2 + (p.y - m.y) ** 2 < P.r ** 2) api.hit(b, P.dps * dt * (m.skin === 'fire' ? 1.5 : 1), p, false); });
}

function roller(m, run, dt, api, live) {
  const boat = run.boat, L = TRICK.roller, w = run.world;
  if (m.state === 'wait') { if (live && m.x - boat.x < Math.max(boat.vx, 200) * 2.5 + 60) { m.state = 'warn'; m.wt = 0; if (Math.abs(m.x - boat.x) < 1500) sfx.boulderLand?.(m.x, m.y); say(run, 'roller', '⚠️ Look at the banks! Something is about to roll down.', api); } return; }
  m.wt += dt; if (m.wt < L.warn) return;
  m.gone = true;
  for (let i = 0; i < m.n; i++) {
    const x = m.x + (i - (m.n - 1) / 2) * 230 + rand(-40, 40), R = m.skin === 'barrel' ? 32 : rand(36, 48), y = (m.side < 0 ? topBank(x) - 70 : bottomBank(x) + 70) + m.side * i * 60;
    w.rocks.push({ x, y, R, pts: Array(9).fill(1), hp: L.hp, max: L.hp, hue: Math.floor(rand(0, 6)), style: 'rolling', skin: m.skin || 'stone', trick: true, roll: { vy: -m.side * L.speed * rand(0.85, 1.15), vx: 0, a: rand(0, 6), grow: m.skin === 'snow' ? 6 : 0 } });
  }
}

function light(m, run, dt, api, wet) {
  const L = TRICK.light, boat = run.boat, cy = centerY(m.x), hw = halfWidth(m.x);
  if (m.hits >= 2) { m.gone = true; return; }
  if (m.state === 'alarm') { // red light: it follows you and they throw things
    m.at -= dt; m.lx += (boat.x - m.lx) * Math.min(1, dt * 3); m.ly += (boat.y - m.ly) * Math.min(1, dt * 3);
    if ((m.cool -= dt) <= 0 && m.left > 0 && wet && tunnelAt(boat.x) === 0) { m.cool = 0.5; m.left--; lob(run, SHOT[m.skin] || 'rockball', m.x, m.y - 40, 1.05, L.dmg, 44, 60, {}); sfx.whistle?.(m.x, m.y); }
    if (m.at <= 0) { m.state = 'look'; m.seen = -1.5; } return;
  }
  const tx = m.x + Math.sin(m.t * 0.75 + m.ph) * 340, ty = cy + Math.sin(m.t * 0.5 + m.ph * 1.7) * hw * 0.68; m.lx += (tx - m.lx) * Math.min(1, dt * 4); m.ly += (ty - m.ly) * Math.min(1, dt * 4);
  const seen = wet && Math.hypot(m.lx - boat.x, m.ly - boat.y) < L.r; m.seen = seen ? m.seen + dt : Math.max(Math.min(m.seen, 0), m.seen - dt * 0.6);
  if (seen) m.spotted = true;
  if (m.seen > L.seen) { m.state = 'alarm'; m.at = L.alarm; m.cool = 0.25; m.left = L.shots; m.caught = true; sfx.horn?.(m.x, m.y); say(run, 'light', '🚨 SPOTTED! Stay out of the light.', api); return; }
  if (wet && !m.paid && !m.caught && boat.x > m.x + 380) { m.paid = true; api.coins(boat.x + 320, boat.y, 4, stageValue(boat.x, 'coinValue') || 1); run.fx.push({ k: 'txt', x: boat.x, y: boat.y - 90, vy: -40, text: m.spotted ? 'CLOSE ONE!' : 'UNSEEN!', life: 1 }); }
}

export function fenceState(m, T = 0) { const F = TRICK.fence, p = (m.t + T) % (F.on + F.off); return p < F.off - F.warn ? 0 : p < F.off ? 0.5 : 1; } // 0 off, 0.5 about to, 1 on
function fence(m, run, dt, api, wet, safe, each) {
  if (m.a.dead || m.b.dead) { m.gone = true; boomFx(run, m.x, m.y, 40, 'bolt'); return; }
  const F = TRICK.fence, boat = run.boat; if (fenceState(m) !== 1 || !wet || Math.abs(m.x - boat.x) > 330) return; let hit = null;
  each((b, p) => { if (Math.abs(p.x - m.x) > 5 + S * 0.45 || p.y < m.y1 || p.y > m.y2 || (m.cd.get(b) || 0) > run.t) return; m.cd.set(b, run.t + F.rest); hit = p; if (!safe) api.hit(b, F.dmg, p, false); });
  if (hit && !(m.rest > run.t)) { m.rest = run.t + 0.25; sfx.zap?.(hit.x, hit.y); boomFx(run, m.x, hit.y, 30, 'bolt'); api.shake(0.25); }
}

function pinata(m, run, api) {
  const boat = run.boat; if (Math.abs(m.x - boat.x) > 340 || Math.abs(m.y - boat.y) > 340) return;
  for (const b of boat.blocks) {
    const p = boat.pos(b); if ((p.x - m.x) ** 2 + (p.y - m.y) ** 2 > (TRICK.pinata.reach + S * 0.5) ** 2) continue;
    m.gone = true; const v = stageValue(m.x, 'coinValue') || 1; api.coins(m.x + 210, m.y, 4, v); api.coins(m.x + 330, m.y + rand(-60, 60), 4, v); boomFx(run, m.x, m.y, 62, m.skin === 'pinata' || m.skin === 'gift' ? 'party' : 'gold');
    for (const c of ['#ff5a8a', '#5ad8ff', '#ffe25a', '#7aff8a']) api.burst(m.x, m.y, c, 7, true); (m.skin === 'pinata' ? sfx.present : sfx.crumble)?.(m.skin === 'pinata' ? m.x : 'wood', m.skin === 'pinata' ? m.y : m.x, m.y); return;
  }
}

function fountain(m, run, dt) {
  const boat = run.boat; if ((m.cool -= dt) > 0 || Math.abs(m.x - boat.x) > 1100) return; m.cool = TRICK.fountain.every * rand(0.8, 1.2); m.flash = 0.35;
  for (let i = 0; i < TRICK.fountain.coins; i++) { const a = rand(0, 7), d = rand(80, 230); run.world.goldtoss.push({ x0: m.x, y0: m.y - 30, x1: m.x + Math.cos(a) * d, y1: inRiver(m.x, m.y + Math.sin(a) * d, 40), t: 0, dur: rand(0.7, 1), bag: false, skin: 'classic', spin: rand(4, 9) }); }
}

// how far the boat's blocks reach from its middle, worked out twice a second
let reachAt = -1, reachV = 0;
function reach(boat) { const now = Math.floor(performance.now() / 500); if (now !== reachAt) { reachAt = now; reachV = 0; for (const b of boat.blocks) reachV = Math.max(reachV, Math.hypot(b.lx, b.ly)); reachV += 20; } return reachV; }

// for the cannon and pets: mines can be set off from a distance, watchtowers knocked out
export function trickTargets(w) {
  const out = []; for (const m of w.tricks || []) { if (m.kind === 'mine' && !m.gone) out.push({ x: m.x, y: m.y, r: 26, flyer: m, k: 'mine' }); else if (m.kind === 'light') out.push({ x: m.x, y: m.y, r: 40, bank: m, list: 'tricks' }); } return out;
}
/* ---------- for both Auto Steers ---------- */
// Most of these move, or switch on and off, so what matters is where they'll be when the boat gets there: T seconds from now.
export const rockYAt = (r, T) => (r.roll ? r.y + r.roll.vy * T : r.car ? r.y + r.car.vy * T : r.gate ? r.base : r.y); // (gates: as if they were shut, so it heads for the middle of the gap, which never moves)
const swingAt = (m, T) => { const a = TRICK.swing.arc * Math.sin((m.t + T) * TRICK.swing.speed + m.ph); return [m.x + m.len * Math.sin(a), m.y - m.side * m.len * Math.cos(a)]; };
const spoutAt = (m, T) => { const x = m.x + stageValue(m.x, 'flow') * 0.3 * T; return [x, centerY(x) + Math.sin((m.t + T) * m.sp + m.ph) * halfWidth(x) * 0.68]; };
const lightAt = (m, T) => [m.x + Math.sin((m.t + T) * 0.75 + m.ph) * 340, centerY(m.x) + Math.sin((m.t + T) * 0.5 + m.ph * 1.7) * halfWidth(m.x) * 0.68];
// The plain Auto Steer: one circle for each thing, where it'll be when the front of the boat arrives
export function trickLook(w, boat, vx) {
  const out = [];
  for (const m of w.tricks || []) {
    const gap = m.x - boat.x; if (gap < -120 || gap > 760) continue; const T = Math.max(0, gap) / vx;
    if (m.kind === 'mine') out.push({ x: m.x, y: m.y, r: 95 }); else if (m.kind === 'spinner') out.push({ x: m.x, y: m.y, r: 165 });
    else if (m.kind === 'swing') { const [x, y] = swingAt(m, T); out.push({ x, y, r: 60 }); } else if (m.kind === 'spout') { const [x, y] = spoutAt(m, T); out.push({ x, y, r: 100 }); }
    else if (m.kind === 'vent' && ventState(m, T)[0] !== 'quiet') out.push({ x: m.x, y: m.y, r: 62 }); else if (m.kind === 'fence' && fenceState(m, T)) out.push({ x: m.x, y: m.y, r: (m.y2 - m.y1) / 2 });
  } return out;
}
// The Advanced one: solid things to go round (obs), things that are somewhere at a certain moment (timed), things worth
// heading for (treats) and ramps, which carry the boat over whatever is behind them
const STEPS = Array.from({ length: 14 }, (_, i) => 0.1 + i * 0.18); // the moments it checks, up to 2.4 s ahead
export function trickPlan(w, boat, vx, front, back) {
  const obs = [], timed = [], treats = [], ramps = [];
  const during = (x0, pad, f) => { for (const T of STEPS) { const bx = boat.x + vx * T; if (x0 + pad > bx + back && x0 - pad < bx + front) f(T); } };
  for (const m of w.tricks || []) {
    const gap = m.x - boat.x; if (gap < -500 || gap > front + 1300) continue;
    switch (m.kind) {
      case 'mine': if (m.fuse != null) timed.push({ x: m.x, y: m.y, r: TRICK.mine.r + 10, T: Math.max(0, m.fuse), s: 0.9 }); else if (gap > back - 60) obs.push({ x: m.x, y: m.y, r: 118, s: 0.9 }); break;
      case 'spinner': if (gap > back - 60) obs.push({ x: m.x, y: m.y, r: TRICK.spinner.arm + 12, s: 0.75 }); break;
      case 'swing': for (const T of STEPS) { const [x, y] = swingAt(m, T), bx = boat.x + vx * T; if (x > bx + back - 80 && x < bx + front + 80) timed.push({ x, y, r: TRICK.swing.r + 22, T, s: 0.8 }); } break;
      case 'spout': for (const T of STEPS) { const [x, y] = spoutAt(m, T), bx = boat.x + vx * T; if (x > bx + back - 100 && x < bx + front + 100) timed.push({ x, y, r: TRICK.spout.r + 45, T, s: 0.6 }); } break;
      case 'vent': during(m.x, TRICK.vent.r, T => { if (ventState(m, T)[0] === 'blow') timed.push({ x: m.x, y: m.y, r: TRICK.vent.r + 14, T, s: 0.7 }); }); break;
      case 'fence': during(m.x, 24, T => { if (fenceState(m, T) === 1) timed.push({ x: m.x, wall: [m.y1, m.y2], T, s: 0.6 }); }); break;
      case 'light': if (m.state === 'look') for (const T of STEPS) { const [x, y] = lightAt(m, T); if (Math.abs(x - boat.x - vx * T) < TRICK.light.r + 20) timed.push({ x, y, r: TRICK.light.r + 22, T, s: 0.7, middle: true }); } break;
      case 'ramp': if (!m.used && gap > 20) { ramps.push(m); treats.push({ x: m.x, y: m.y, r: 60, v: 1.6, middle: true }); } break;
      case 'hoop': if (!m.done && gap > 10) treats.push({ x: m.x, y: m.y, r: 72, v: m.chain.n === m.chain.done ? 2.2 : 0.9, middle: true }); break; // (a chain that's still perfect is worth more)
      case 'portal': if (!m.used && gap > 20) treats.push({ x: m.x, y: m.y, r: 60, v: 2.6, middle: true }); break;
      case 'gate': if (gap > back) treats.push({ x: m.x, y: m.gy, r: 40, v: 2.6, middle: true }); break;
      case 'pinata': if (gap > back) treats.push({ x: m.x, y: m.y, r: TRICK.pinata.reach, v: 2.6 }); break;
    }
  } return { obs, timed, treats, ramps };
}
