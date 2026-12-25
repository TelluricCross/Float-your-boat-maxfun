// Max Fun mega-stage hazards (stage settings in mega-themes.js):
//   bison     herds wait on a bank, then stampede straight across the river; any block they run into takes a big hit
//   gel       Gelatinous Cubes: huge wobbling jelly blocks filling the river from bank to bank. You can't go round;
//             inside one, non-metal blocks dissolve (outer blocks fastest) and the boat is slowed. Metal is safe.
//   rust      Rust Monsters: swim to your metal, latch on and eat it (metal takes heavy damage, other blocks a little)
//   termite   termite swarms: fly to your boat and chew wooden blocks
//   pylon     giant magnet pylons on the banks: drag metal-heavy boats towards the bank and pull metal blocks apart
//   wallrow   a solid wall of stone right across the river: ram (or shoot) your way through
//   post      pinball bumper posts (Pinball Panic, Bumper Bash): plain obstacles, like rocks
//   acid      acid rain: green drops (warning ring first) that melt the outer blocks they land on
//   bolts     lightning that hunts metal blocks and jumps to the metal next to them
//   spiked    spiked banks: any block that scrapes a bank takes damage
//   fireRain  extra lava bombs on top of the stage's usual ones
// Bison, rust monsters, termite swarms and pylons can be driven off by cannonballs and pets (see actives.js targets).
import { boomFx } from './explosions.js';
import { skin } from './mobshade.js';
import { wear } from './creature-art.js';
import { zGroundTile } from './new-stages-art.js';
import { S, PARTS, HAZARDS, THEMES, WORLD } from '../config.js';
import { topBank, bottomBank, centerY, halfWidth, stageSpan, course, stageIndex, tunnelAt } from '../world/river.js';
import { lob } from './monsters.js';
import { sfx } from '../audio/sound.js';
import { rand } from '../util.js';

// Tuning (the hard stages are tuned to wreck about 10% of a typical boat each)
export const MEGA = {
  bison:   { herd: [2, 3], wake: 760, speed: 420, dmg: 7, shove: 300, r: 30, need: 2 },
  gel:     { width: 320, dps: 2.4, inner: 0.25, drag: 0.4 },
  rust:    { wake: 900, speed: 260, latch: 2.6, rest: 2.4, bites: 3, metalDps: 8, otherDps: 0.6, reach: 1.5, need: 3 },
  termite: { wake: 900, speed: 300, eat: 2.5, rest: 2.5, bites: 2, dps: 1.2, coreMul: 0.25, reach: 46, need: 1 },
  pylon:   { range: 620, pull: 300, dps: 6, need: 3 },
  wall:    { hp: 360, R: 30 },
  acid:    { every: 3.4, warn: 1.1, dmg: 6, rad: 40, spread: 70 },
  bolt:    { every: 3.2, warn: 0.85, dmg: 26, chain: 0.4 },
  spike:   { reach: 44, dps: 22 },
  fire:    { every: 3.5 },
  sonic:   { every: 3.4, speed: 520, band: 22, crystal: 30, other: 1.5 },
};
export const CRYSTAL = new Set(['ward', 'bubble']);
const rate = v => (v === true ? 1 : +v || 0); // a stage can say acid: 1.4 for 40% more often
export const METAL = new Set(['iron', 'steel', 'tungsten', 'titanium', 'alien', 'hull', 'spike', 'cannon', 'booster', 'horn', 'spring', 'magnet']);
for (const s of [METAL, CRYSTAL]) for (const t of [...s]) s.add('shiny_' + t); // shiny blocks count as their normal kind
export const WOODEN = new Set(['wood', 'hardwood', 'ironwood', 'yggdrasil', 'plank', 'longship', 'keel', 'core', 'helm', 'repair', 'lumber', 'toyplank', 'ghostplank']);
for (const t of [...WOODEN]) WOODEN.add('shiny_' + t);

/* ---------- spawning (called from stages-new.js spawnNew) ---------- */
export function spawnMega(w, kind, x) {
  const side = Math.random() < 0.5 ? -1 : 1, bank = s => (s < 0 ? topBank(x) : bottomBank(x));
  switch (kind) {
    case 'bison': {
      const n = Math.round(rand(...MEGA.bison.herd)), members = Array.from({ length: n }, (_, i) => ({ dx: (i - (n - 1) / 2) * 62 + rand(-10, 10), dy: rand(-24, 24) * (i % 2 ? 1 : -1), ph: rand(0, 6) }));
      const skin = THEMES[course()[stageIndex((x - WORLD.START_X) / WORLD.PX)]?.theme]?.herd || 'bison';
      w.mega.push({ kind, skin, x, y: bank(side) + side * 70, side, state: 'wait', t: 0, members, hitCd: new Map(), need: MEGA.bison.need, r: 70 });
      break;
    }
    case 'gel': w.mega.push({ kind, x, t: rand(0, 6), state: 'still' }); break;
    case 'rust': w.mega.push({ kind, x, y: centerY(x) + rand(-0.5, 0.5) * halfWidth(x), state: 'wait', t: 0, bites: 0, need: MEGA.rust.need, r: 30, ph: rand(0, 6) }); break;
    case 'termite': w.mega.push({ kind, x, y: bank(side) + side * 60, state: 'wait', t: 0, bites: 0, need: MEGA.termite.need, r: 40, dots: Array.from({ length: 26 }, () => ({ a: rand(0, 6), r: rand(4, 34), s: rand(2, 5) })) }); break;
    case 'pylon': w.mega.push({ kind, x, side, y: bank(side) + side * 46, state: 'on', t: 0, need: MEGA.pylon.need, r: 40 }); break;
    case 'wallrow': {
      const R = MEGA.wall.R, top = topBank(x) - R * 0.6, bot = bottomBank(x) + R * 0.6;
      for (let y = top; y <= bot; y += R * 2) w.rocks.push({ x, y, R, pts: Array(9).fill(1), hp: MEGA.wall.hp, max: MEGA.wall.hp, style: 'castlewall', wall: true, giant: true, hue: 0 });
      break;
    }
    case 'post': {
      const R = rand(22, 30), cy = centerY(x), hw = halfWidth(x), y = rand(cy - hw + R, cy + hw - R);
      if (w.rocks.some(o => Math.abs(o.x - x) < 130 && Math.abs(o.y - y) < 130)) return;
      // a plain obstacle like a rock (no bounce-kick: that made these stages too hard to steer)
      const hp = Math.round(R * 3.2);
      w.rocks.push({ x, y, R, pts: Array(9).fill(1), hp, max: hp, style: 'post', hue: Math.floor(rand(0, 5)) });
      break;
    }
  }
}
export const MEGA_KINDS = ['bison', 'gel', 'rust', 'termite', 'pylon', 'wallrow', 'post'];

/* ---------- every frame ---------- */
export function updateMega(run, dt, api) {
  const boat = run.boat, w = run.world, live = !run.over && !run.won && boat.blocks.length && !boat.lift && !boat.fall;
  const shielded = () => run.act && run.act.bubble > 0;
  const st = course()[stageIndex(run.dist)], open = tunnelAt(boat.x) === 0;
  const M = run.mega = run.mega || { acidT: 1.5, boltT: 2, fireT: 1.5, bolt: null };

  for (const m of w.mega) {
    m.t += dt; if (m.flash > 0) m.flash -= dt;
    if (m.state === 'leave') { leave(m, dt); continue; }
    const span = m.fence || (m.fence = stageSpan(m.x));
    if (boat.x > span.b + 300 && m.kind !== 'gel') { m.state = 'leave'; continue; }
    if (m.kind === 'bison') bison(m, run, dt, api, live);
    else if (m.kind === 'gel') gel(m, run, dt, api, live);
    else if (m.kind === 'rust') chaser(m, run, dt, api, live, MEGA.rust, b => METAL.has(b.t), (b, k) => (METAL.has(b.t) ? MEGA.rust.metalDps : MEGA.rust.otherDps) * k, '#c8642a');
    else if (m.kind === 'termite') chaser(m, run, dt, api, live, MEGA.termite, b => WOODEN.has(b.t) && b.t !== 'core', (b, k) => WOODEN.has(b.t) ? MEGA.termite.dps * k * (b.t === 'core' ? MEGA.termite.coreMul : 1) : 0, '#a8783a');
    else if (m.kind === 'pylon') pylon(m, run, dt, api, live);
  }
  w.mega = w.mega.filter(m => !m.gone);

  if (!live || !open) { M.bolt = null; return; }
  // acid rain
  if (st.acid) {
    if ((M.acidT -= dt) <= 0) { const A = MEGA.acid; M.acidT = A.every / rate(st.acid) * rand(0.7, 1.3); lob(run, 'acid', boat.x, boat.y, A.warn, A.dmg, A.rad, A.spread, { drop: true }); }
  }
  // extra fire rain
  if (st.fireRain) {
    if ((M.fireT -= dt) <= 0) { M.fireT = MEGA.fire.every / rate(st.fireRain) * rand(0.7, 1.3); const L = HAZARDS.strikes.lava; lob(run, 'lava', boat.x, boat.y, L.warn, L.dmg, L.rad, 70, { drop: true }); sfx.fireball?.(boat.x, boat.y); }
  }
  // lightning that hunts metal
  if (st.bolts) {
    const B = MEGA.bolt;
    if (M.bolt) {
      M.bolt.t += dt;
      if (!boat.blocks.includes(M.bolt.b)) M.bolt = null;
      else if (M.bolt.t >= B.warn) {
        const b = M.bolt.b, p = boat.pos(b), metal = METAL.has(b.t);
        if (!shielded()) {
          api.hit(b, B.dmg * (metal ? 1 : 0.6) * (PARTS[b.t].zap || 1), p);
          if (metal) for (const o of boat.blocks) if (o !== b && METAL.has(o.t) && Math.abs(o.c - b.c) + Math.abs(o.r - b.r) === 1) api.hit(o, B.dmg * B.chain, boat.pos(o), false);
        }
        M.flashAt = { x: p.x, y: p.y, t: 0 }; sfx.zap?.(p.x, p.y); boomFx(run, p.x, p.y, 48, 'bolt'); api.shake(0.3);
        M.bolt = null; M.boltT = B.every / rate(st.bolts) * rand(0.75, 1.25);
      }
    } else if ((M.boltT -= dt) <= 0) {
      const metal = boat.blocks.filter(b => METAL.has(b.t)), pool = metal.length ? metal : [...boat.exposed()];
      if (pool.length) M.bolt = { b: pool[Math.floor(Math.random() * pool.length)], t: 0 };
      else M.boltT = 1;
    }
    if (M.flashAt) { M.flashAt.t += dt; if (M.flashAt.t > 0.35) M.flashAt = null; }
  } else M.bolt = null;
  // sonic shockwaves: a ring rolls out from a bank across the river and shatters crystal blocks (ward, bubble)
  if (st.sonic) {
    const K = MEGA.sonic; M.rings = M.rings || []; M.sonicT = (M.sonicT ?? 2) - dt;
    if (M.sonicT <= 0) { M.sonicT = K.every / rate(st.sonic) * rand(0.8, 1.2); const side = Math.random() < 0.5 ? -1 : 1, x = boat.x + rand(-150, 250); M.rings.push({ x, y: side < 0 ? topBank(x) : bottomBank(x), r: 0, hit: new Set() }); sfx.zap?.(x, boat.y); }
    for (const R of M.rings) {
      R.r += K.speed * dt;
      for (const b of boat.blocks) {
        if (R.hit.has(b)) continue; const p = boat.pos(b), d = Math.hypot(p.x - R.x, p.y - R.y);
        if (Math.abs(d - R.r) < K.band) { R.hit.add(b); if (!shielded()) api.hit(b, CRYSTAL.has(b.t) ? K.crystal : K.other, p, false); if (CRYSTAL.has(b.t)) api.burst(p.x, p.y, '#c8f0ff', 10, true); }
      }
    }
    M.rings = M.rings.filter(R => R.r < 1400);
  }
  // spiked banks
  if (st.spikedBanks && !shielded()) {
    const K = MEGA.spike;
    for (const b of boat.blocks) { const p = boat.pos(b); if (p.y - topBank(p.x) < K.reach || bottomBank(p.x) - p.y < K.reach) { api.burn(b, K.dps * dt, p, '#c8c8d0'); if (Math.random() < dt * 4) api.burst(p.x, p.y, '#ffffff', 2); } }
  }
}

function leave(m, dt) {
  m.left = (m.left || 0) + dt;
  if (m.kind === 'bison' || m.kind === 'termite') m.y += (m.side || 1) * 300 * dt;
  else if (m.kind === 'rust') m.y += (m.y < centerY(m.x) ? -1 : 1) * 200 * dt;
  if (m.left > 3 || m.kind === 'pylon' || m.kind === 'gel') m.gone = m.left > 3;
}

function bison(m, run, dt, api, live) {
  const boat = run.boat, B = MEGA.bison;
  if (m.state === 'wait') {
    m.y = (m.side < 0 ? topBank(m.x) : bottomBank(m.x)) + m.side * 70;
    if (live && m.x - boat.x < B.wake && m.x - boat.x > -150) { m.state = 'charge'; m.dir = -m.side; sfx.stomp?.(m.x, m.y); api.toast('STAMPEDE!'); api.shake(0.25); }
    return;
  }
  m.y += m.dir * B.speed * dt; m.x += boat.vx * 0.15 * dt;
  const far = m.dir > 0 ? bottomBank(m.x) + 120 : topBank(m.x) - 120;
  if ((m.dir > 0 && m.y > far) || (m.dir < 0 && m.y < far)) { m.state = 'leave'; m.side = m.dir; return; }
  if (!live) return;
  for (const mb of m.members) {
    const bx = m.x + mb.dx, by = m.y + mb.dy;
    if (Math.abs(by - boat.y) > 260 || Math.abs(bx - boat.x) > 300) continue;
    for (const b of boat.blocks) {
      const p = boat.pos(b);
      if ((p.x - bx) ** 2 + (p.y - by) ** 2 > (B.r + S * 0.55) ** 2) continue;
      const key = mb, last = m.hitCd.get(key) || -9;
      if (run.t - last < 0.6) continue;
      m.hitCd.set(key, run.t);
      if (!(run.act && run.act.bubble > 0)) api.hit(b, B.dmg, p);
      boat.vy += m.dir * B.shove * 0.5; api.burst(p.x, p.y, '#8a5a34', 8); api.shake(0.3);
      break;
    }
  }
}

function gel(m, run, dt, api, live) {
  const boat = run.boat, G = MEGA.gel, half = G.width / 2;
  if (!live || Math.abs(boat.x - m.x) > half + 200) return;
  const exp = boat.exposed();
  let inside = false;
  for (const b of boat.blocks) {
    const p = boat.pos(b);
    if (Math.abs(p.x - m.x) > half) continue;
    inside = true;
    if (METAL.has(b.t) || (run.act && run.act.bubble > 0)) continue;
    api.burn(b, G.dps * (exp.has(b) ? 1 : G.inner) * (PARTS[b.t].acid || 1) * dt, p, '#7aff8a');
  }
  if (inside) { const k = Math.max(0, 1 - G.drag * dt); boat.vx *= k; boat.vy *= k; if (Math.random() < dt * 6) api.burst(boat.x + rand(-40, 40), boat.y + rand(-40, 40), '#9affa8', 3); }
}

// Rust monsters and termite swarms: swim/fly to a favourite block, latch on and chew, rest, come back (a few times).
// It eats the block it latched onto; blocks of the same material touching it (edge to edge) lose 50% of their health.
// Once latched onto a block it likes (metal for rust, wood for termites) it stays until that block is destroyed, then leaves.
// (A block it doesn't like, picked only when nothing it likes is in reach, gets a short timed bite instead, then it leaves.)
function chaser(m, run, dt, api, live, C, likes, dps, col) {
  const boat = run.boat;
  if (m.state === 'wait') {
    if (live && Math.abs(m.x - boat.x) < C.wake) { m.state = 'hunt'; if (m.kind === 'rust') sfx.growl?.(m.x, m.y); else sfx.buzz?.(m.x, m.y); }
    return;
  }
  if (!live) return;
  if (m.state === 'rest') { m.cool -= dt; m.x += boat.vx * 0.85 * dt; m.y += Math.sign(m.y - boat.y || 1) * 60 * dt; if (m.cool <= 0) m.state = m.bites >= C.bites ? 'leave' : 'hunt'; return; }
  // pick a target block: a favourite exposed one if there is one, else any exposed block
  const exp = [...boat.exposed()], fav = exp.filter(likes);
  if (m.state === 'hunt') {
    if (!m.target || !boat.blocks.includes(m.target)) m.target = (fav.length ? fav : exp)[Math.floor(Math.random() * Math.max(1, (fav.length ? fav : exp).length))];
    if (!m.target) return;
    const p = boat.pos(m.target), dx = p.x - m.x, dy = p.y - m.y, d = Math.hypot(dx, dy);
    const v = C.speed * dt; m.x += boat.vx * dt + dx / d * Math.min(v, d); m.y += boat.vy * dt + dy / d * Math.min(v, d);
    if (d < 30) { m.state = 'latch'; m.lt = 0; m.ox = m.x - p.x; m.oy = m.y - p.y; }
    return;
  }
  if (m.state === 'latch') {
    if (!m.target || !boat.blocks.includes(m.target)) { m.state = 'leave'; m.bites++; m.target = null; return; } // ate its block: full, off it goes
    const p = boat.pos(m.target); m.x = p.x + m.ox * 0.6; m.y = p.y + m.oy * 0.6;
    m.lt += dt;
    const shield = run.act && run.act.bubble > 0;
    if (!shield) {
      // the block it's on gets eaten; touching blocks of the same material (metal for rust, wood for termites) take
      // damage in step, so they've lost exactly 50% of their health when the block it's on is destroyed
      const T = m.target, mat = m.kind === 'rust' ? METAL : WOODEN, liked = likes(T);
      const before = T.hp;
      api.burn(T, liked ? (m.kind === 'rust' ? C.metalDps : C.dps) * dt : dps(T, dt), p, col);
      const lost = Math.max(0, before - T.hp) / T.max;
      if (liked && lost > 0) for (const b of boat.blocks) {
        if (b === T || b.t === 'core' || !mat.has(b.t) || Math.abs(b.c - T.c) + Math.abs(b.r - T.r) !== 1) continue;
        b.hp -= 0.5 * lost * b.max; b.flash = Math.max(b.flash || 0, 0.05);
      }
    }
    if (Math.random() < dt * 8) api.burst(m.x, m.y, col, 2);
    if (!likes(m.target) && m.lt > (C.latch || C.eat)) { m.state = 'leave'; m.bites++; m.target = null; }
  }
}

function pylon(m, run, dt, api, live) {
  const boat = run.boat, P = MEGA.pylon;
  if (m.state !== 'on' || !live || Math.abs(boat.x - m.x) > P.range) { m.pulling = 0; return; }
  const metal = boat.blocks.filter(b => METAL.has(b.t));
  m.pulling = metal.length / Math.max(1, boat.blocks.length);
  if (!metal.length) return;
  const k = 1 - Math.abs(boat.x - m.x) / P.range;
  boat.vy += Math.sign(m.y - boat.y) * P.pull * m.pulling * k * dt * 2;
  if (run.act && run.act.bubble > 0) return;
  for (const b of metal) { const p = boat.pos(b); api.burn(b, P.dps * k * dt * (Math.sign(p.y - boat.y) === Math.sign(m.y - boat.y) ? 1.4 : 0.6), p, '#ff5a5a'); }
}

// cannonball / pet targets among these (actives.js)
export function megaTargets(w) {
  const out = [];
  for (const m of w.mega) {
    if (m.state === 'leave' || m.state === 'off' || m.gone || !m.need) continue;
    if (m.kind === 'bison' && m.state === 'wait') continue;
    if (m.kind === 'rust' || m.kind === 'termite') continue; // rust monsters and termites can't be hurt or driven off
    out.push({ x: m.x, y: m.y, r: m.r, flyer: m, k: m.kind });
  }
  return out;
}

/* ---------- drawing ---------- */
export function drawMega(g, run, x0, x1) {
  const t = run.t, w = run.world;
  for (const m of w.mega) {
    if (m.x < x0 - 700 || m.x > x1 + 700) continue;
    if (m.kind === 'gel') drawGel(g, m, t);
    else if (m.kind === 'bison') drawHerd(g, m, t);
    else if (m.kind === 'rust') drawRust(g, m, t);
    else if (m.kind === 'termite') drawTermites(g, m, t);
    else if (m.kind === 'pylon') drawPylon(g, m, t, run);
  }
  const M = run.mega;
  if (M?.bolt && run.boat.blocks.includes(M.bolt.b)) { // a block about to be struck: crackling ring
    const p = run.boat.pos(M.bolt.b), f = M.bolt.t / MEGA.bolt.warn;
    g.strokeStyle = `rgba(255,240,120,${0.4 + 0.5 * Math.abs(Math.sin(t * 30))})`; g.lineWidth = 3;
    g.beginPath(); g.arc(p.x, p.y, 34 - f * 16, 0, 7); g.stroke();
  }
  if (M?.rings) for (const R of M.rings) { // sonic rings
    const a = Math.max(0, 1 - R.r / 1400); g.lineWidth = 6; g.strokeStyle = `rgba(200,150,255,${0.7 * a})`; g.beginPath(); g.arc(R.x, R.y, R.r, 0, 7); g.stroke();
    g.lineWidth = 2; g.strokeStyle = `rgba(255,255,255,${0.8 * a})`; g.beginPath(); g.arc(R.x, R.y, R.r - 8, 0, 7); g.stroke();
  }
  if (M?.flashAt) { // the bolt itself, from the sky
    const { x, y } = M.flashAt; g.strokeStyle = 'rgba(255,255,220,.95)'; g.lineWidth = 4; g.beginPath(); g.moveTo(x - 40, y - 500);
    for (let i = 1; i <= 8; i++) g.lineTo(x + rand(-22, 22) * (1 - i / 8), y - 500 + i * 62.5); g.stroke();
  }
}
// Land stages (Bison Plains, Zebra Crossing, Musk Ox Tundra, Camel Dunes, Sheep Meadow): the "river" is dry ground.
// Texture is fixed to the world, so it scrolls past.
const hsh = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
const GROUND = {
  grass:   { step: 34, flowers: 0.08, blades: ['#8ad85a', '#4a9a2a'], tall: 6, flowerCols: ['#ffffff', '#ffd84a', '#c88aff'] },
  meadow:  { step: 30, flowers: 0.3, blades: ['#9ae86a', '#58ac38'], tall: 5, flowerCols: ['#ff8fc7', '#ffffff', '#ffd84a', '#8ab8ff', '#ff6a5a'] },
  savanna: { step: 30, flowers: 0, blades: ['#f0d27a', '#b8923a'], tall: 14, flowerCols: [] },
};
// Drawing ~900 grass tufts every frame was far too slow on phones, so each ground is drawn ONCE into a 320 px tile
// and the river is filled with that tile as a repeating pattern (one fill per frame, fixed to the world).
const TILE = 320, tiles = {};
function groundTile(kind) {
  if (tiles[kind]) return tiles[kind];
  const c = document.createElement('canvas'); c.width = c.height = TILE;
  const g = c.getContext('2d'); g.lineCap = 'round';
  const wrap = (x, y, fn) => { for (const dx of [-TILE, 0, TILE]) for (const dy of [-TILE, 0, TILE]) fn(x + dx, y + dy); }; // seamless edges
  if (zGroundTile(kind, g, TILE, hsh, wrap)) return (tiles[kind] = c); // roads, cobbles, lanes, turf, dirt (new-stages-art.js)
  if (kind === 'snow') {
    for (let i = 0; i < 12; i++) {
      const h = hsh(i * 13.7 + 1), x = hsh(i * 3.1 + 7) * TILE, y = hsh(i * 5.7 + 3) * TILE;
      wrap(x, y, (x, y) => {
        g.fillStyle = 'rgba(160,190,215,.35)'; g.beginPath(); g.ellipse(x, y + 6, 34 + h * 20, 7, 0, 0, 7); g.fill();
        g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(x, y, 30 + h * 20, 8, 0, 0, 7); g.fill();
        if (h > 0.5) { g.fillStyle = 'rgba(150,220,255,.8)'; g.fillRect(x + 20, y - 18, 3, 3); }
        if (h < 0.25) { g.fillStyle = 'rgba(120,140,160,.35)'; for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(x - 40 + k * 14, y + 26 + (k % 2) * 6, 2.4, 0, 7); g.fill(); } }
      });
    }
  } else if (kind === 'sand') {
    g.strokeStyle = 'rgba(176,130,60,.45)'; g.lineWidth = 2.5;
    for (let i = 0; i < 30; i++) {
      const h = hsh(i * 13.7 + 2), x = hsh(i * 3.1 + 9) * TILE, y = hsh(i * 5.7 + 4) * TILE;
      wrap(x, y, (x, y) => { g.beginPath(); g.moveTo(x - 30, y); g.quadraticCurveTo(x, y - 9, x + 30, y); g.stroke(); if (h > 0.8) { g.fillStyle = '#a07a48'; g.beginPath(); g.arc(x + 12, y + 16, 3, 0, 7); g.fill(); } });
    }
  } else {
    const G = GROUND[kind] || GROUND.grass, n = Math.round(TILE * TILE / (G.step * G.step));
    for (let i = 0; i < n; i++) {
      const h = hsh(i * 13.7 + 5), x = hsh(i * 3.1 + 11) * TILE, y = hsh(i * 5.7 + 6) * TILE;
      wrap(x, y, (x, y) => {
        if (x < -20 || x > TILE + 20 || y < -20 || y > TILE + 20) return;
        if (h < G.flowers) { g.fillStyle = G.flowerCols[Math.floor(h * 97) % G.flowerCols.length]; g.beginPath(); g.arc(x, y, 3.2, 0, 7); g.fill(); g.fillStyle = '#ffe25a'; g.beginPath(); g.arc(x, y, 1.2, 0, 7); g.fill(); return; }
        const tilt = (hsh(i * 9.1) - 0.5) * 6, k3 = 3 + Math.floor(h * 3);
        g.strokeStyle = h > 0.6 ? G.blades[1] : G.blades[0]; g.lineWidth = 2.2; g.beginPath();
        for (let k = 0; k < k3; k++) { const dx = (k - (k3 - 1) / 2) * 3.5; g.moveTo(x + dx, y + 6); g.quadraticCurveTo(x + dx + tilt * 0.5, y - 2, x + dx * 1.6 + tilt, y - 8 - h * G.tall); }
        g.stroke();
      });
    }
  }
  return (tiles[kind] = c);
}
const patterns = new WeakMap(); // per drawing context
export function drawGround(g, kind, x0, x1, y0, y1, t, a, b) {
  const lo = Math.max(x0, a), hi = Math.min(x1, b);
  if (hi <= lo) return;
  let P = patterns.get(g); if (!P) patterns.set(g, P = {});
  const pat = P[kind] || (P[kind] = g.createPattern(groundTile(kind), 'repeat'));
  g.fillStyle = pat; g.fillRect(lo, y0, hi - lo, y1 - y0); // the pattern follows the world transform, so it scrolls with the river
}

export function drawSpikedBanks(g, x0, x1, a, b) {
  const lo = Math.max(x0, a), hi = Math.min(x1, b);
  if (hi <= lo) return;
  g.fillStyle = '#c8c8d0'; g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 1;
  for (let x = Math.floor(lo / 26) * 26; x < hi; x += 26) for (const s of [-1, 1]) {
    const y = s < 0 ? topBank(x) : bottomBank(x);
    g.beginPath(); g.moveTo(x - 9, y - s * 2); g.lineTo(x, y + s * 20); g.lineTo(x + 9, y - s * 2); g.closePath(); g.fill(); g.stroke();
  }
}

function drawGel(g, m, t) {
  const half = MEGA.gel.width / 2, top = topBank(m.x) - 30, bot = bottomBank(m.x) + 30, wob = Math.sin(t * 2 + m.t) * 6;
  g.save();
  g.fillStyle = 'rgba(0,40,10,.18)'; g.fillRect(m.x - half + 14, top + 16, half * 2, bot - top);
  const gr = g.createLinearGradient(m.x - half, 0, m.x + half, 0);
  gr.addColorStop(0, 'rgba(120,255,140,.45)'); gr.addColorStop(0.5, 'rgba(150,255,170,.3)'); gr.addColorStop(1, 'rgba(90,220,110,.5)');
  g.fillStyle = gr; g.beginPath();
  g.moveTo(m.x - half - wob, top); g.quadraticCurveTo(m.x, top - 14 + wob, m.x + half + wob, top);
  g.lineTo(m.x + half - wob, bot); g.quadraticCurveTo(m.x, bot + 14 - wob, m.x - half + wob, bot); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(200,255,210,.7)'; g.lineWidth = 3; g.stroke();
  // things stuck inside: bones, a coin, bubbles
  g.globalAlpha = 0.55;
  for (let i = 0; i < 10; i++) {
    const y = top + (bot - top) * ((i * 0.37 + 0.1) % 1), x = m.x + Math.sin(i * 2.3) * half * 0.6;
    if (i % 3 === 0) { g.strokeStyle = '#f2ecd8'; g.lineWidth = 4; g.beginPath(); g.moveTo(x - 10, y - 4); g.lineTo(x + 10, y + 4); g.stroke(); }
    else if (i % 3 === 1) { g.fillStyle = '#ffd23a'; g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); }
    else { g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.arc(x, y - ((t * 30 + i * 40) % 60), 4, 0, 7); g.fill(); }
  }
  g.globalAlpha = 1;
  g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(m.x - half + 12, top + 10, 10, (bot - top) * 0.5);
  g.restore();
}

// how each herd animal looks (top-down, facing +x)
const HERD = {
  bison:  { body: '#6a4024', hump: '#4a2a14', fur: '#5a3418', head: '#2a180a', legs: '#3a2412', horns: '#efe6d0' },
  zebra:  { body: '#f6f4ee', hump: '#f6f4ee', fur: null, head: '#f0eee6', legs: '#2a2a2a', horns: null, stripes: '#1a1a1a', mane: '#1a1a1a' },
  muskox: { body: '#4a3626', hump: '#3a281a', fur: '#5e4632', head: '#2a1e14', legs: '#2a1e14', horns: '#d8ccb0', shaggy: true },
  camel:  { body: '#b87e42', hump: '#9a6630', fur: null, head: '#b07a40', legs: '#7a5226', horns: null, humps: 2, neck: true },
  sheep:  { body: '#f4f2ea', hump: '#ffffff', fur: '#ffffff', head: '#2a2a2a', legs: '#2a2a2a', horns: null, fluffy: true },
};
// musk ox (design D, picked by the player): built like the bison, darker, with a brown cape of hair, white socks and wide horns
function muskOx(g, t, ph, moving) {
  g.lineCap = 'round';
  for (const [lx, ly, p] of [[14, -1, 0], [14, 1, 2], [-16, -1, 1], [-16, 1, 3]]) {
    const x = lx + Math.sin(t * 16 + ph + p) * (moving ? 7 : 1);
    g.strokeStyle = '#3a2a1c'; g.lineWidth = 5; g.beginPath(); g.moveTo(lx, ly * 8); g.lineTo(x, ly * 15); g.stroke();
    g.strokeStyle = '#f0ebe0'; g.beginPath(); g.moveTo(x, ly * 15); g.lineTo(x, ly * 19); g.stroke();
  }
  g.fillStyle = '#3e2c1e'; g.beginPath(); g.ellipse(-6, 0, 30, 15, 0, 0, 7); g.fill();
  const gr = g.createLinearGradient(-30, 0, 20, 0); gr.addColorStop(0, '#5c4634'); gr.addColorStop(1, '#8a7258');
  g.fillStyle = gr; g.beginPath(); g.ellipse(0, 0, 22, 17, 0, 0, 7); g.fill();
  g.fillStyle = '#2a1e14'; g.beginPath(); g.ellipse(28, 0, 11, 8, 0, 0, 7); g.fill();
  g.fillStyle = '#e6dac0'; g.beginPath(); g.ellipse(23, 0, 5, 10, 0, 0, 7); g.fill();
  g.strokeStyle = '#e6dac0'; g.lineWidth = 4; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(23, s * 9); g.quadraticCurveTo(20, s * 17, 29, s * 17); g.stroke(); }
  g.fillStyle = '#ffffff'; g.beginPath(); g.arc(33, -3.5, 1.6, 0, 7); g.arc(33, 3.5, 1.6, 0, 7); g.fill();
  g.strokeStyle = '#3a2a1c'; g.lineWidth = 2; g.beginPath(); g.moveTo(-34, 0); g.lineTo(-40, Math.sin(t * 6 + ph) * 3); g.stroke();
}
function drawHerd(g, m, t) {
  const moving = m.state === 'charge', dir = m.dir || -m.side, A = HERD[m.skin] || HERD.bison;
  for (const mb of m.members) {
    const x = m.x + mb.dx, y = m.y + mb.dy, gallop = moving ? Math.sin(t * 16 + mb.ph) : Math.sin(t * 2 + mb.ph) * 0.2;
    g.save(); g.translate(x, y); g.scale(1.15, 1.15); g.rotate(dir > 0 ? Math.PI / 2 : -Math.PI / 2);
    if (moving) { g.fillStyle = m.skin === 'muskox' ? 'rgba(255,255,255,.55)' : 'rgba(200,170,120,.35)'; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(-34 - i * 12, (i - 1) * 10, 10 + i * 3, 0, 7); g.fill(); } }
    g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.ellipse(6, 6, 36, 20, 0, 0, 7); g.fill();
    wear(g, m.skin || 'bison');
    if (m.skin === 'muskox') { muskOx(g, t, mb.ph, moving); if (moving) { g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 2; g.beginPath(); g.ellipse(0, 0, 40, 24, 0, 0, 7); g.stroke(); } g.restore(); continue; }
    g.strokeStyle = A.legs; g.lineWidth = 5; g.lineCap = 'round';
    for (const [lx, ly, ph] of [[14, -14, 0], [14, 14, 2], [-16, -13, 1], [-16, 13, 3]]) { g.beginPath(); g.moveTo(lx, ly * 0.6); g.lineTo(lx + Math.sin(t * 16 + mb.ph + ph) * (moving ? 7 : 1), ly); g.stroke(); }
    if (A.fluffy) { // a sheep: a cloud of wool with a black face
      g.fillStyle = '#e6e2d6'; g.beginPath(); g.ellipse(0, 0, 30, 19, 0, 0, 7); g.fill();
      g.fillStyle = A.body; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(-20 + (i % 5) * 10, (i < 5 ? -7 : 7) + Math.sin(i) * 2, 9 + gallop, 0, 7); g.fill(); }
      g.fillStyle = A.head; g.beginPath(); g.ellipse(28, 0, 10, 8, 0, 0, 7); g.fill();
      g.beginPath(); g.ellipse(24, -10, 6, 3, -0.5, 0, 7); g.ellipse(24, 10, 6, 3, 0.5, 0, 7); g.fill();
      g.fillStyle = '#ffffff'; g.beginPath(); g.arc(32, -3.5, 1.6, 0, 7); g.arc(32, 3.5, 1.6, 0, 7); g.fill();
    } else {
      if (A.shaggy) { // a big fluffy coat: a ring of soft tufts around the body, no strands (they looked like legs)
        g.fillStyle = A.hump; for (let i = 0; i < 16; i++) { const an = i / 16 * Math.PI * 2; g.beginPath(); g.arc(-4 + Math.cos(an) * 30, Math.sin(an) * 20, 8, 0, 7); g.fill(); }
      }
      g.fillStyle = A.body; g.beginPath(); g.ellipse(-6, 0, 30, 15 + (A.shaggy ? 4 : 0), 0, 0, 7); g.fill();
      if (A.stripes) { g.strokeStyle = A.stripes; g.lineWidth = 3.4; for (let i = -4; i <= 4; i++) { g.beginPath(); g.moveTo(-6 + i * 6.5, -14); g.quadraticCurveTo(-6 + i * 6.5 + 3, 0, -6 + i * 6.5, 14); g.stroke(); } }
      if (A.humps) { g.fillStyle = A.hump; g.beginPath(); g.ellipse(4, 0, 9, 11 + gallop, 0, 0, 7); g.ellipse(-16, 0, 9, 11 + gallop, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.arc(2, -3, 4, 0, 7); g.arc(-18, -3, 4, 0, 7); g.fill(); }
      else if (!A.stripes) { g.fillStyle = A.hump; g.beginPath(); g.ellipse(12, 0, 20, 19 + gallop, 0, 0, 7); g.fill(); }
      if (A.fur) { g.fillStyle = A.fur; for (let i = 0; i < (A.shaggy ? 10 : 6); i++) { g.beginPath(); g.arc((A.shaggy ? -24 + i * 4.5 : 8 + Math.cos(i) * 12), Math.sin(i * 1.7) * (A.shaggy ? 10 : 14), 5, 0, 7); g.fill(); } }
      if (A.mane) { g.strokeStyle = A.mane; g.lineWidth = 4; g.beginPath(); g.moveTo(-10, 0); g.lineTo(30, 0); g.stroke(); }
      const hx = A.neck ? 38 : 30;
      if (A.neck) { g.strokeStyle = A.body; g.lineWidth = 9; g.beginPath(); g.moveTo(18, 0); g.lineTo(hx - 4, 0); g.stroke(); }
      g.fillStyle = A.head; g.beginPath(); g.ellipse(hx, 0, A.stripes || A.neck ? 13 : 11, A.stripes || A.neck ? 7 : 9, 0, 0, 7); g.fill();
      if (A.stripes) { g.fillStyle = '#1a1a1a'; g.beginPath(); g.ellipse(hx + 10, 0, 4, 5, 0, 0, 7); g.fill(); g.strokeStyle = '#1a1a1a'; g.lineWidth = 2; for (let i = -1; i <= 1; i++) { g.beginPath(); g.moveTo(hx - 6 + i * 4, -6); g.lineTo(hx - 6 + i * 4, 6); g.stroke(); } g.fillStyle = A.body; g.beginPath(); g.ellipse(hx - 9, -7, 5, 3, -0.6, 0, 7); g.ellipse(hx - 9, 7, 5, 3, 0.6, 0, 7); g.fill(); }
      if (A.horns) {
        g.strokeStyle = A.horns; g.lineWidth = A.shaggy ? 5 : 3;
        for (const s of [-1, 1]) { g.beginPath(); if (A.shaggy) { g.moveTo(hx - 4, 0); g.quadraticCurveTo(hx - 6, s * 12, hx + 4, s * 14); } else { g.moveTo(hx, s * 7); g.quadraticCurveTo(hx + 4, s * 15, hx + 10, s * 11); } g.stroke(); }
      }
      g.fillStyle = '#ffffff'; g.beginPath(); g.arc(hx + 5, -4, 1.6, 0, 7); g.arc(hx + 5, 4, 1.6, 0, 7); g.fill();
    }
    g.strokeStyle = A.legs; g.lineWidth = 2; g.beginPath(); g.moveTo(-34, 0); g.lineTo(-42, Math.sin(t * 6 + mb.ph) * 4); g.stroke();
    if (moving) { g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 2; g.beginPath(); g.ellipse(0, 0, 40, 24, 0, 0, 7); g.stroke(); }
    g.restore();
  }
}

function drawRust(g, m, t) {
  if (m.state === 'wait') { g.fillStyle = 'rgba(120,60,20,.35)'; g.beginPath(); g.ellipse(m.x, m.y, 26, 12, 0, 0, 7); g.fill(); return; } // just a rusty slick on the water
  g.save(); g.translate(m.x, m.y); g.scale(1.15, 1.15);
  const chew = m.state === 'latch' ? Math.abs(Math.sin(t * 14)) : 0.2;
  g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(5, 7, 30, 22, 0, 0, 7); g.fill();
  g.strokeStyle = '#7a3a14'; g.lineWidth = 3; g.lineCap = 'round'; // little crab legs
  for (let i = 0; i < 3; i++) for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 18, -8 + i * 8); g.lineTo(s * (30 + Math.sin(t * 10 + i) * 3), -12 + i * 10); g.stroke(); }
  g.strokeStyle = '#d8783a'; g.lineWidth = 2; // two long feelers that sniff for metal
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 6, -18); g.quadraticCurveTo(s * 20, -40 + Math.sin(t * 5 + s) * 6, s * 30, -44); g.stroke(); g.fillStyle = '#ffb060'; g.beginPath(); g.arc(s * 30, -44, 3, 0, 7); g.fill(); }
  const gr = g.createRadialGradient(-6, -8, 4, 0, 0, 26); gr.addColorStop(0, '#e8904a'); gr.addColorStop(1, '#8a3a14');
  g.fillStyle = gr; g.beginPath(); g.ellipse(0, 0, 24, 20, 0, 0, 7); g.fill();       // rusty shell
  skin(g, 'rock', 0, 0, 26, 22, 44);
  g.fillStyle = '#5a2a10'; for (const [x, y] of [[-12, -6], [10, -8], [-4, 8], [13, 7], [0, -13]]) { g.beginPath(); g.arc(x, y, 2.4, 0, 7); g.fill(); } // rivets
  g.fillStyle = '#2a0a04'; g.beginPath(); g.ellipse(0, 6, 9, 4 + chew * 5, 0, 0, 7); g.fill(); // mouth
  g.fillStyle = '#e6dcc8'; for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(i * 3.4 - 1.4, 3); g.lineTo(i * 3.4 + 1.4, 3); g.lineTo(i * 3.4, 6); g.fill(); }
  g.fillStyle = '#ffe25a'; g.beginPath(); g.arc(-8, -6, 3.4, 0, 7); g.arc(8, -6, 3.4, 0, 7); g.fill();
  g.fillStyle = '#1a0a04'; g.beginPath(); g.arc(-8, -6, 1.6, 0, 7); g.arc(8, -6, 1.6, 0, 7); g.fill();
  if (m.flash > 0) { g.fillStyle = `rgba(255,255,255,${m.flash * 3})`; g.beginPath(); g.ellipse(0, 0, 26, 22, 0, 0, 7); g.fill(); }
  g.restore();
}

function drawTermites(g, m, t) {
  if (m.state === 'wait') return;
  const busy = m.state === 'latch' ? 0.6 : 1;
  g.fillStyle = 'rgba(90,60,20,.22)'; g.beginPath(); g.arc(m.x, m.y, 44 * busy, 0, 7); g.fill(); // the buzzing cloud
  for (const d of m.dots) {
    const a = d.a + t * d.s, x = m.x + Math.cos(a) * d.r * busy * 1.2, y = m.y + Math.sin(a * 1.3) * d.r * busy;
    g.save(); g.translate(x, y); g.scale(1.15, 1.15); g.rotate(a + Math.PI / 2);
    g.fillStyle = 'rgba(255,255,255,.6)'; const fl = Math.sin(t * 50 + d.a) * 0.5;
    g.beginPath(); g.ellipse(-4, -1, 5, 2.2, -0.6 + fl, 0, 7); g.ellipse(4, -1, 5, 2.2, 0.6 - fl, 0, 7); g.fill();
    g.fillStyle = '#c8904a'; g.beginPath(); g.ellipse(0, 3, 3, 5, 0, 0, 7); g.fill();
    g.fillStyle = '#6a4418'; g.beginPath(); g.arc(0, -3, 3, 0, 7); g.fill();
    g.strokeStyle = '#3a2208'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-1, -5); g.lineTo(-3, -9); g.moveTo(1, -5); g.lineTo(3, -9); g.stroke();
    g.restore();
  }
}

function drawPylon(g, m, t, run) {
  const on = m.state === 'on', s = m.side;
  g.save(); g.translate(m.x, m.y);
  g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(8, 10, 34, 18, 0, 0, 7); g.fill();
  g.fillStyle = '#4a4e56'; g.fillRect(-16, -10, 32, 24);
  g.lineWidth = 16; g.lineCap = 'butt'; g.strokeStyle = on ? '#e8323c' : '#7a5a5a';
  g.beginPath(); g.arc(0, 0, 26, s < 0 ? 0 : Math.PI, s < 0 ? Math.PI : Math.PI * 2); g.stroke(); // horseshoe, open towards the river
  g.fillStyle = '#dfe4ea'; g.fillRect(-34, s < 0 ? 0 : -14, 16, 14); g.fillRect(18, s < 0 ? 0 : -14, 16, 14);
  g.restore();
  if (on && m.pulling > 0) { // crackling arcs towards your boat
    const b = run.boat; g.strokeStyle = `rgba(255,90,90,${0.3 + 0.5 * Math.abs(Math.sin(t * 20))})`; g.lineWidth = 2;
    for (let k = 0; k < 2; k++) { g.beginPath(); g.moveTo(m.x, m.y); for (let i = 1; i <= 6; i++) g.lineTo(m.x + (b.x - m.x) * i / 6 + rand(-14, 14), m.y + (b.y - m.y) * i / 6 + rand(-14, 14)); g.stroke(); }
  }
}

// Rock drawers for the mega stages (merged into the rock styles in theme-art.js)
export const MEGA_ROCKS = {
  post(g, r, t) { // a pinball bumper post: flashes when something hits it
    const cols = ['#ff5ad8', '#5affff', '#ffe25a', '#7aff6a', '#ff8a3a'], c = cols[r.hue % 5];
    g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.arc(r.x + 6, r.y + 7, r.R, 0, 7); g.fill();
    g.fillStyle = '#ffffff'; g.beginPath(); g.arc(r.x, r.y, r.R, 0, 7); g.fill();
    g.fillStyle = c; g.beginPath(); g.arc(r.x, r.y, r.R * 0.8, 0, 7); g.fill();
    g.fillStyle = `rgba(255,255,255,${0.3 + 0.3 * Math.sin(t * 6 + r.hue)})`; g.beginPath(); g.arc(r.x, r.y, r.R * 0.45, 0, 7); g.fill();
    // cracks show as it takes damage
    const cracks = Math.min(3, Math.ceil((1 - r.hp / r.max) * 3));
    if (cracks > 0) { g.strokeStyle = 'rgba(30,20,40,.75)'; g.lineWidth = 2.5; g.beginPath(); for (let k = 0; k < cracks * 2; k++) { const a = r.hue + k * 2.4; g.moveTo(r.x + Math.cos(a) * r.R * 0.15, r.y + Math.sin(a) * r.R * 0.15); g.lineTo(r.x + Math.cos(a + 0.3) * r.R * 0.6, r.y + Math.sin(a + 0.3) * r.R * 0.6); g.lineTo(r.x + Math.cos(a - 0.1) * r.R * 0.95, r.y + Math.sin(a - 0.1) * r.R * 0.95); } g.stroke(); } // cracks from your bumps
    if (r.ping > 0) { g.strokeStyle = `rgba(255,255,255,${r.ping * 3})`; g.lineWidth = 4; g.beginPath(); g.arc(r.x, r.y, r.R + (0.35 - r.ping) * 60, 0, 7); g.stroke(); r.ping -= 1 / 60; }
  },
};
