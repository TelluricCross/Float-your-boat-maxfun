// Stage monsters: UFOs that abduct your boat, mosasaurs that bite, catapults on the banks,
// battleship guns, and the boulders and shells they lob (with a target marker on the water).
// Viking longships and battleships themselves are enemy vessels (see pirateControl in hazards.js).
//
// The engine passes an `api` with its damage and effect helpers:
//   hit(block, dmg, at, shake), burst(x, y, color, n, big), ring(x, y), toast(text), shake(s),
//   narrate(event, data), damageRock(rock, n), coins(x, y, n), blockR
import { FILAMENT } from './print-art.js';
import { villainSay } from './villain-lines.js';
import { boomFx } from './explosions.js';
import { Z_SHOT_FX } from './new-stages-art.js';
import { PARTS, HAZARDS, S } from '../config.js';
import { currentAt, topBank, bottomBank, stageValue } from '../world/river.js';
import { rand, clamp } from '../util.js';
import { sfx } from '../audio/sound.js';

const H = HAZARDS;
const dropOf = p => p.drop ?? 1;
const biteOf = p => p.bite ?? 1;
const splashOf = p => p.splash ?? 1;
export const shipOf = p => p.ship ?? 1;

// Number of beam jammers on a boat (cached until it loses blocks)
export function jamCount(boat) {
  if (boat._jamN !== boat.blocks.length) {
    boat._jam = boat.blocks.reduce((t, b) => t + (PARTS[b.t].jam || 0), 0);
    boat._jamN = boat.blocks.length;
  }
  return boat._jam;
}

export function updateMonsters(run, dt, api) {
  updateUfos(run, dt, api);
  updateMosasaurs(run, dt, api);
  updateCatapults(run, dt);
  updateShipGuns(run, dt);
  updateLobs(run, dt, api);
  updateBoarders(run, dt, api);
}

/* ---------- viking boarders ---------- */
// An outer block of the boat close to (x, y)
function nearestExposed(boat, x, y) {
  const exp = boat.exposed();
  let best = null, bd = Infinity;
  for (const b of boat.blocks) {
    if (!exp.has(b)) continue;
    const p = boat.pos(b), d = (p.x - x) ** 2 + (p.y - y) ** 2;
    if (d < bd) { bd = d; best = b; }
  }
  return best;
}

function updateBoarders(run, dt, api) {
  const boat = run.boat, w = run.world, V = H.viking;
  const live = !run.over && boat.blocks.length && !boat.lift;
  // longships close to you send vikings over
  for (const s of w.pirates) {
    if (s.kind !== 'viking') continue;
    s.crew = s.crew ?? V.crew;
    s.jumpCd = (s.jumpCd ?? rand(0.3, 1)) - dt;
    if (!live || s.crew <= 0 || s.jumpCd > 0 || w.boarders.length >= V.maxAboard) continue;
    if (Math.hypot(boat.x - s.x, boat.y - s.y) > V.boardRange) continue;
    // jump from the plank nearest your boat to your outer block nearest that plank
    let from = s.blocks[0], fd = Infinity;
    for (const b of s.blocks) { const p = s.pos(b), d = (p.x - boat.x) ** 2 + (p.y - boat.y) ** 2; if (d < fd) { fd = d; from = b; } }
    const fp = s.pos(from), target = nearestExposed(boat, fp.x, fp.y);
    if (!target) continue;
    w.boarders.push({ state: 'jump', x0: fp.x, y0: fp.y, x: fp.x, y: fp.y, b: target, t: 0, h: 0, swing: rand(0, 6), ox: rand(-5, 5), oy: rand(-5, 5), broke: false });
    s.crew--; s.jumpCd = V.every * rand(0.8, 1.2); sfx.vikingCry(fp.x, fp.y);
    api.narrate('boarded', { aboard: w.boarders.length, shield: target.t === 'shield' });
  }
  for (const v of w.boarders) {
    v.t += dt; v.swing += dt * 9;
    if (!live) { v.gone = true; continue; }
    if (!boat.blocks.includes(v.b)) { // its block broke: hop to the next
      if (v.state === 'fight') v.broke = true;
      v.b = nearestExposed(boat, v.x, v.y) || boat.blocks[0];
    }
    const p = boat.pos(v.b);
    if (v.state === 'jump') {
      const f = Math.min(1, v.t / V.jump);
      v.x = v.x0 + (p.x + v.ox - v.x0) * f; v.y = v.y0 + (p.y + v.oy - v.y0) * f; v.h = Math.sin(f * Math.PI);
      if (f >= 1) { v.state = 'fight'; v.t = 0; v.h = 0; api.burst(p.x, p.y, '#f2e3c0', 4); }
      continue;
    }
    v.x = p.x + v.ox; v.y = p.y + v.oy;
    api.burn(v.b, V.dps * shipOf(PARTS[v.b.t]) * dt, p, '#c8342c');
    if (Math.random() < dt * 3) v.b.flash = Math.max(v.b.flash, 0.08);
    if (PARTS[v.b.t].thorns) v.t += dt * 2; // spikes: boarders can't stay long
    if (v.t >= V.stay) { v.gone = true; api.burst(v.x, v.y, '#ffffff', 8); api.burst(v.x, v.y, '#c8342c', 4); api.narrate('vikingDone', { broke: v.broke }); }
  }
  w.boarders = w.boarders.filter(v => !v.gone);
}

/* ---------- UFOs ---------- */
// The nearest rock ahead of the boat: where a UFO will drop it
function targetRock(run) {
  const boat = run.boat;
  let best = null, bd = Infinity;
  for (const r of run.world.rocks) {
    if (r.dead || r.planet || r.x < boat.x + 180 || r.x > boat.x + 1100) continue;
    const d = Math.abs(r.x - boat.x) * 0.6 + Math.abs(r.y - boat.y);
    if (d < bd) { bd = d; best = r; }
  }
  return best;
}

function updateUfos(run, dt, api) {
  const boat = run.boat, U = H.ufo;
  for (const u of run.world.ufos) {
    u.bob += dt;
    if (u.state === 'wait') {
      if (boat.x > u.x - U.seek) { u.state = 'hunt'; u.t = 0; u.x = boat.x + 700; u.y = boat.y - 480; sfx.alien(u.x, u.y, 8); }
      continue;
    }
    u.t += dt;
    if (u.state === 'carry') continue; // moved along with the boat by liftStep
    if (u.state === 'leave') {
      u.beam = false; u.x += (boat.vx + 520) * dt; u.y -= 320 * dt;
      if (u.t > U.life + 10) u.gone = true;
      continue;
    }
    if (u.t > U.life || run.over || !boat.blocks.length) { u.state = 'leave'; u.lock = 0; continue; }
    // hover around the boat, swaying, so currents and luck can carry you out of the beam
    const tx = boat.x + boat.vx * 0.25 + Math.sin(u.t * 0.9 + u.ox) * 170;
    const ty = boat.y + boat.vy * 0.25 + Math.cos(u.t * 0.7 + u.ox) * 110;
    let ax = (tx - u.x) * 2.2, ay = (ty - u.y) * 2.2;
    const n = Math.hypot(ax, ay), max = 260;
    if (n > max) { ax *= max / n; ay *= max / n; }
    u.x += (ax + boat.vx) * dt; u.y += (ay + boat.vy) * dt;
    if (u.rest > 0) { u.rest -= dt; u.lock = 0; u.beam = false; continue; }
    if (boat.lift) { u.beam = false; continue; } // another UFO already has it

    const inRange = Math.hypot(boat.x - u.x, boat.y - u.y) < U.range, jam = jamCount(boat);
    u.beam = inRange; u.fizzle = false;
    if (inRange && jam >= U.jamMax) { u.fizzle = true; u.lock = 0; api.narrate('ufoFizzle'); continue; }
    const need = U.lockTime + jam * U.jamPer;
    u.need = need;
    if (inRange) {
      if (!u.lock) sfx.alien(u.x, u.y, 5);
      u.lock = Math.min(need, u.lock + dt);
      u.peak = Math.max(u.peak, u.lock);
      if (u.lock >= need) { const r = targetRock(run); if (r) startLift(run, u, r, api); }
    } else if (u.lock > 0) {
      u.lock = Math.max(0, u.lock - dt * 1.5);
      if (!u.lock && u.peak > 0.5) { u.peak = 0; api.narrate('ufoEscape'); api.toast('Slipped out of the tractor beam!'); }
    }
  }
  run.world.ufos = run.world.ufos.filter(u => !u.gone);
}

function startLift(run, u, r, api) {
  const boat = run.boat;
  // land so the FRONT of the boat hits the rock (not the core in the middle)
  const ext = boat.blocks.reduce((m, b) => Math.max(m, Math.hypot(b.lx, b.ly)), 0);
  const dx = r.x - boat.x, dy = r.y - boat.y, n = Math.hypot(dx, dy) || 1;
  const back = ext * 0.7 + r.R * 0.4;
  boat.lift = { u, r, fx: boat.x, fy: boat.y, tx: r.x - dx / n * back, ty: r.y - dy / n * back, t: 0, dur: H.ufo.carry, h: 0 };
  u.state = 'carry'; u.beam = true; u.peak = 0;
  boat.w = 0;
  u.id = u.id || Math.random();
  api.toast('Abducted!'); api.narrate('abduct', { id: u.id });
  sfx.beam(boat.x, boat.y); setTimeout(() => sfx.alien(u.x, u.y, 7), 500);
}

// Physics step while the boat is in a tractor beam: no water, no collisions, it flies to the rock
export function liftStep(run, dt, api) {
  const boat = run.boat, L = boat.lift;
  L.t += dt;
  const f = Math.min(1, L.t / L.dur), e = f * f * (3 - 2 * f);
  boat.x = L.fx + (L.tx - L.fx) * e; boat.y = L.fy + (L.ty - L.fy) * e;
  boat.vx = (L.tx - L.fx) / L.dur; boat.vy = (L.ty - L.fy) / L.dur;
  boat.a += Math.sin(L.t * 2.4) * 0.35 * dt;
  L.h = f < 0.25 ? f / 0.25 : f > 0.85 ? (1 - f) / 0.15 : 1;
  L.u.x = boat.x; L.u.y = boat.y - 40 * L.h;
  if (f >= 1) drop(run, api);
}

function drop(run, api) {
  const boat = run.boat, L = boat.lift, r = L.r, U = H.ufo;
  boat.lift = null;
  L.u.state = 'hunt'; L.u.rest = U.rest; L.u.lock = 0; L.u.beam = false;
  const c = currentAt(boat.x, boat.y, run.world.active);
  boat.vx = c.x * 0.5; boat.vy = c.y * 0.5; boat.w = rand(-1.2, 1.2);
  // only the outer (exposed) blocks take damage: the ones inside are shielded by the rest of the hull
  let broke = 0;
  const exposed = boat.exposed();
  for (const b of boat.blocks) {
    if (!exposed.has(b)) continue;
    const p = PARTS[b.t], at = boat.pos(b);
    const onRock = !r.dead && Math.hypot(at.x - r.x, at.y - r.y) < r.R + S * 0.5;
    const dmg = U.dropDamage * dropOf(p) * p.impact * (onRock ? 1 : 0.25);
    if (b.hp > 0 && b.hp - dmg <= 0) broke++;
    api.hit(b, dmg, at, false);
  }
  if (!r.dead) api.damageRock(r, 70);
  api.burst(boat.x, boat.y, '#cfe8ff', 18, true); api.ring(boat.x, boat.y); api.ring(r.x, r.y);
  sfx.boulderLand(r.x, r.y, true);
  api.shake(0.45);
  api.narrate('drop', { broke });
}

/* ---------- mosasaurs ---------- */
function nearestBlock(boat, x, y) {
  let best = null, bd = Infinity;
  for (const b of boat.blocks) { const p = boat.pos(b), d = (p.x - x) ** 2 + (p.y - y) ** 2; if (d < bd) { bd = d; best = b; } }
  return best;
}

const turn = (a, to, k) => { let d = Math.atan2(Math.sin(to - a), Math.cos(to - a)); return a + clamp(d, -k, k); };

function updateMosasaurs(run, dt, api) {
  const boat = run.boat, M = H.mosasaur, w = run.world;
  for (const m of w.mosasaurs) {
    if (m.state === 'wait') {
      if (boat.x > m.x - 1300 && boat.blocks.length) {
        m.state = 'stalk'; m.t = 0; m.timer = rand(...M.stalk);
        m.x = boat.x + rand(100, 600); m.y = boat.y + m.side * (300 + 90 * M.size); m.vx = boat.vx; m.vy = boat.vy;
      }
      continue;
    }
    m.ramCd = (m.ramCd || 0) - dt;
    m.t += dt; m.swim += dt * (m.state === 'lunge' ? 14 : 6);
    m.jaw += ((m.state === 'lunge' ? 1 : 0) - m.jaw) * Math.min(1, dt * 8);
    if (m.state === 'dive') { m.alpha -= dt * 0.8; m.x += m.vx * dt; m.y += m.vy * dt; if (m.alpha <= 0) m.gone = true; continue; }
    if (m.t > M.life || run.over || !boat.blocks.length) { m.state = 'dive'; continue; }
    if (boat.lift && m.state === 'lunge') { m.state = 'retreat'; m.timer = 1.2; }
    let dvx, dvy;
    if (m.state === 'stalk') {
      const tx = boat.x + 60, ty = boat.y + m.side * (160 + 60 * M.size);
      dvx = (tx - m.x) * 1.6 + boat.vx; dvy = (ty - m.y) * 1.6 + boat.vy;
      const rx = dvx - boat.vx, ry = dvy - boat.vy, n = Math.hypot(rx, ry);
      if (n > 330) { dvx = boat.vx + rx / n * 330; dvy = boat.vy + ry / n * 330; }
      m.timer -= dt;
      if (m.timer <= 0 && !boat.lift) { m.state = 'lunge'; m.lt = 0; m.tb = nearestBlock(boat, m.x, m.y); }
    } else if (m.state === 'lunge') {
      if (!m.tb || !boat.blocks.includes(m.tb)) m.tb = nearestBlock(boat, m.x, m.y);
      const tp = boat.pos(m.tb), dx = tp.x - m.x, dy = tp.y - m.y, n = Math.hypot(dx, dy) || 1;
      dvx = boat.vx + dx / n * M.lunge; dvy = boat.vy + dy / n * M.lunge;
      m.lt += dt;
      const hx = m.x + Math.cos(m.a) * 52 * M.size, hy = m.y + Math.sin(m.a) * 52 * M.size;
      for (const b of boat.blocks) {
        const p = boat.pos(b);
        if ((p.x - hx) ** 2 + (p.y - hy) ** 2 < (api.blockR + 14 * M.size) ** 2) { bite(run, m, b, api); break; }
      }
      if (m.state === 'lunge' && m.lt > 1.3) { m.state = 'retreat'; m.timer = 1.2; }
    } else { // retreat
      const dx = m.x - boat.x, dy = m.y - boat.y, n = Math.hypot(dx, dy) || 1;
      dvx = boat.vx + dx / n * 280; dvy = boat.vy + dy / n * 280;
      m.timer -= dt;
      if (m.timer <= 0) { m.state = 'stalk'; m.timer = rand(...M.stalk); if (Math.random() < 0.4) m.side *= -1; }
    }
    const k = Math.min(1, dt * (m.state === 'lunge' ? 5 : 2.5));
    m.vx += (dvx - m.vx) * k; m.vy += (dvy - m.vy) * k;
    m.x += m.vx * dt; m.y += m.vy * dt;
    // stay in the river
    const top = topBank(m.x) + 40, bot = bottomBank(m.x) - 40;
    if (m.y < top) { m.y = top; m.vy = Math.max(m.vy, 0); } else if (m.y > bot) { m.y = bot; m.vy = Math.min(m.vy, 0); }
    // face where it swims (relative to the boat when close, so lunges look like lunges)
    const rx = m.vx - boat.vx * 0.85, ry = m.vy - boat.vy * 0.85;
    m.a = turn(m.a, Math.hypot(rx, ry) > 40 ? Math.atan2(ry, rx) : 0, dt * 5);
    // bump off the boat (a hard ram hurts it)
    // its body is three circles along its spine (they grow with its size)
    if (!boat.lift) for (const off of [-24, 0, 24]) for (const b of boat.blocks) {
      const ca = Math.cos(m.a), sa = Math.sin(m.a), cx = m.x + ca * off * M.size, cy = m.y + sa * off * M.size;
      const p = boat.pos(b), dx = cx - p.x, dy = cy - p.y, d = Math.hypot(dx, dy), rr = api.blockR + 12 * M.size;
      if (d >= rr || d < 0.01) continue;
      const nx = dx / d, ny = dy / d, v = boat.velAt(p.x, p.y), rel = (m.vx - v.x) * nx + (m.vy - v.y) * ny;
      m.x += nx * (rr - d); m.y += ny * (rr - d);
      if (rel < 0) { m.vx -= rel * nx * 1.2; m.vy -= rel * ny * 1.2; if (-rel > 160 && !(m.ramCd > 0)) { hurt(run, m, (-rel - 160) * 0.12 * PARTS[b.t].ram, api); m.ramCd = 0.6; } }
    }
    if (m.hp <= 0) kill(run, m, api);
  }
  w.mosasaurs = w.mosasaurs.filter(m => !m.gone);
}

function bite(run, m, b, api) {
  const boat = run.boat, M = H.mosasaur, P = PARTS[b.t], at = boat.pos(b);
  let thorns = P.thorns || 0;
  const hurtList = [b];
  api.hit(b, M.bite * biteOf(P), at);
  for (const o of boat.blocks) {
    if (o === b || Math.abs(o.c - b.c) + Math.abs(o.r - b.r) !== 1) continue;
    thorns = Math.max(thorns, PARTS[o.t].thorns || 0); hurtList.push(o);
    api.hit(o, M.bite * 0.35 * biteOf(PARTS[o.t]), boat.pos(o), false);
  }
  const dx = at.x - m.x, dy = at.y - m.y, n = Math.hypot(dx, dy) || 1;
  boat.applyImpulseAt(at.x, at.y, dx / n * boat.m * 70, dy / n * boat.m * 70);
  api.burst(at.x, at.y, '#ffffff', 6); api.ring(at.x, at.y);
  sfx.chomp(at.x, at.y);
  hurt(run, m, 10 * P.ram + thorns, api);
  if (thorns) { api.burst(m.x + Math.cos(m.a) * 50 * M.size, m.y + Math.sin(m.a) * 50 * M.size, '#b0122a', 10, true); }
  m.bites = (m.bites || 0) + 1;
  api.narrate('bite', { bone: thorns > 0, blocks: boat.blocks.length, broke: hurtList.filter(x => x.hp <= 0).length });
  m.state = 'retreat'; m.timer = 1.4;
}

function hurt(run, m, n, api) {
  m.hp -= n; m.flash = 0.15;
}

function kill(run, m, api) {
  if (m.gone) return;
  m.gone = true;
  api.burst(m.x, m.y, '#3f6f5a', 40, true); api.burst(m.x, m.y, '#b0122a', 10, true); api.ring(m.x, m.y);
  const worth = Math.max(1, Math.round(H.mosasaur.coins * stageValue(m.x, 'coinValue') * 0.3));
  api.coins(m.x, m.y, worth);
  sfx.roar(m.x, m.y);
  api.toast('Mosasaur defeated!'); api.narrate('mosasaur', { clean: !m.bites });
}

/* ---------- catapults & battleship guns ---------- */
// Aims at a random OUTER block of the boat (where it will be when the shot lands), not the middle,
// so armor around the core actually protects it.
export function lob(run, kind, x0, y0, dur, dmg, rad, spread, extra = {}) {
  const boat = run.boat, exp = [...boat.exposed()];
  const aim = exp.length ? boat.pos(exp[Math.floor(Math.random() * exp.length)]) : { x: boat.x, y: boat.y };
  run.world.lobs.push({
    kind, x0, y0, t: 0, dur, dmg, rad, spin: rand(0, 6), ...extra,
    tx: aim.x + boat.vx * dur + rand(-spread, spread), ty: aim.y + boat.vy * dur + rand(-spread, spread),
  });
}

function updateCatapults(run, dt) {
  const boat = run.boat, C = H.catapult;
  for (const c of run.world.catapults) {
    c.arm = Math.max(0, c.arm - dt * 1.5);
    if (run.over || !boat.blocks.length || boat.lift) continue;
    if (Math.abs(c.x - boat.x) > C.range || c.x < boat.x - 500) continue;
    c.cool -= dt;
    c.aim = Math.atan2(boat.y - c.y, boat.x - c.x);
    if (c.cool <= 0) {
      c.cool = C.every * rand(0.85, 1.15); c.arm = 1; sfx.catapult(c.x, c.y);
      lob(run, 'boulder', c.x, c.y, C.flight, C.damage, C.radius, C.spread);
    }
  }
}

function updateShipGuns(run, dt) {
  const boat = run.boat, B = H.battleship;
  for (const s of run.world.pirates) {
    if (s.kind !== 'battleship') continue;
    s.aim = Math.atan2(boat.y - s.y, boat.x - s.x);
    if (run.over || !boat.blocks.length || boat.lift) continue;
    if (Math.hypot(boat.x - s.x, boat.y - s.y) > B.gunRange) { s.recoil = (s.recoil || B.turrets.map(() => 0)).map(r => Math.max(0, r - dt * 2)); continue; }
    s.gun = (s.gun ?? rand(0.5, B.every)) - dt;
    s.recoil = s.recoil || B.turrets.map(() => 0);
    if (s.gun <= 0) { // turrets take turns firing
      s.gun = B.every * rand(0.85, 1.15);
      const i = s.next = ((s.next ?? -1) + 1) % B.turrets.length, p = s.toWorld(B.turrets[i], 0);
      s.recoil[i] = 1; sfx.gun(p.x, p.y);
      lob(run, 'shell', p.x + Math.cos(s.aim) * 30, p.y + Math.sin(s.aim) * 30, B.shellTime, B.shellDamage, B.shellRadius, 40);
    }
    s.recoil = s.recoil.map(r => Math.max(0, r - dt * 2));
  }
}

/* ---------- boulders and shells in the air ---------- */
function updateLobs(run, dt, api) {
  const w = run.world, boat = run.boat;
  for (const l of w.lobs) {
    l.t += dt;
    if (l.t < l.dur) continue;
    l.done = true;
    let hits = 0, roof = false, broke = 0;
    if (!run.over && boat.blocks.length && !boat.lift) {
      // full damage to every exposed block in the blast, then 25% splash to the blocks touching them (see blast in engine.js)
      const list = [], hp0 = new Map(boat.blocks.map(b => [b, b.hp]));
      for (const b of boat.exposed()) {
        const p = PARTS[b.t], at = boat.pos(b), d = Math.hypot(at.x - l.tx, at.y - l.ty), reach = l.rad + S * 0.4;
        if (d > reach) continue;
        list.push({ b, at, dmg: l.dmg * splashOf(p) * (l.kind === 'acid' ? p.acid || 1 : l.kind === 'bolt' ? p.zap || 1 : 1) }); // hardwood hates acid, tungsten draws lightning
        hits++; if (splashOf(p) < 1) roof = true;
      }
      if (list.length) { api.blast(list); if (l.by && Math.random() < 0.5) villainSay(l.by, 'hit'); }
      for (const [b, was] of hp0) if (was > 0 && b.hp <= 0) broke++;
    }
    if (l.kind === 'tentacle') { boomFx(run, l.tx, l.ty, l.rad * 1.1, 'water'); api.burst(l.tx, l.ty, '#9a3a7a', 8, true); sfx.splash(l.tx, l.ty); api.shake && api.shake(0.25); }
    else if (l.kind === 'anvil') { boomFx(run, l.tx, l.ty, l.rad, hits ? 'dust' : 'water'); sfx.clang(l.tx, l.ty); }
    else if (l.kind === 'acid') { boomFx(run, l.tx, l.ty, l.rad * 1.1, 'acid'); sfx.splat?.(l.tx, l.ty); }
    else if (l.kind === 'gumdrop') { api.burst(l.tx, l.ty, l.color || '#ff4f8b', 8, true); boomFx(run, l.tx, l.ty, l.rad * 1.1, 'candy'); sfx.boom(l.tx, l.ty); sfx.splat(l.tx, l.ty); }
    else if (Z_SHOT_FX[l.kind]) { for (const c of Z_SHOT_FX[l.kind]) api.burst(l.tx, l.ty, c, l.kind === 'firework' ? 10 : 9, true); boomFx(run, l.tx, l.ty, l.rad * 1.1, l.kind === 'firework' ? 'party' : hits ? 'dust' : 'water'); (l.kind === 'firework' ? sfx.explosion : sfx.boulderLand)(l.tx, l.ty, hits > 0); }
    else if (l.kind === 'magnet') { api.burst(l.tx, l.ty, '#c8242c', 12, true); api.burst(l.tx, l.ty, '#e8eef4', 10, true); sfx.clang(l.tx, l.ty); }
    else if (l.kind === 'print') { for (let i = -1; i < 2; i++) api.burst(l.tx, l.ty, FILAMENT[(l.ci + i + 6) % 6], i ? 5 : 12, true); boomFx(run, l.tx, l.ty, l.rad * 1.15, hits ? 'fire' : 'water'); (hits ? sfx.explosion : sfx.splash)(l.tx, l.ty); }
    else if (l.kind === 'ice') { api.burst(l.tx, l.ty, '#bfe8ff', 12, true); boomFx(run, l.tx, l.ty, l.rad * 1.1, 'ice'); sfx.clang(l.tx, l.ty); }
    else if (l.kind === 'coin') { api.burst(l.tx, l.ty, '#ffd84a', 12, true); boomFx(run, l.tx, l.ty, l.rad, 'gold'); sfx.coin?.(3); }
    else if (l.kind === 'honey') { api.burst(l.tx, l.ty, '#ffb21a', 14, true); sfx.splat(l.tx, l.ty); }
    else if (l.kind === 'lava') { boomFx(run, l.tx, l.ty, l.rad * 1.2, 'fire'); api.burst(l.tx, l.ty, '#3a2420', 6, true); sfx.explosion(l.tx, l.ty); }
    else if (l.kind === 'bolt') { boomFx(run, l.tx, l.ty, l.rad * 1.2, 'bolt'); sfx.thunder(l.tx, l.ty); if (run.x) run.x.flash = 1; }
    else if (l.kind === 'shell') { boomFx(run, l.tx, l.ty, l.rad * 1.2, 'fire'); sfx.explosion(l.tx, l.ty); }
    else if (l.kind === 'present') {
      // a present that hits your boat explodes; one that misses bursts open into coins
      api.burst(l.tx, l.ty, l.color || '#c8342c', 12, true); if (hits) boomFx(run, l.tx, l.ty, l.rad * 1.15, 'fire'); else boomFx(run, l.tx, l.ty, l.rad * 0.7, 'gold');
      sfx.present(l.tx, l.ty, hits > 0);
      if (!hits && l.ty > topBank(l.tx) + 30 && l.ty < bottomBank(l.tx) - 30) api.coins(l.tx, l.ty, l.coins || 2, l.v || 1);
    } else { boomFx(run, l.tx, l.ty, l.rad * 1.1, hits ? 'dust' : 'water'); sfx.boulderLand(l.tx, l.ty, hits > 0); }
    if (hits) api.shake(0.3);
    api.narrate(l.kind, { hit: hits > 0, roof, broke });
    // one of Maestro Filament's big prints that misses floats on as an obstacle
    if (l.kind === 'print' && l.big && !hits && l.ty > topBank(l.tx) + 40 && l.ty < bottomBank(l.tx) - 40 && !w.rocks.some(r => Math.abs(r.x - l.tx) < 100 && Math.abs(r.y - l.ty) < 100)) w.rocks.push({ x: l.tx, y: l.ty, R: 34, pts: Array(9).fill(1), hp: 80, max: 80, style: 'printed', hue: l.ci, model: l.model, ci: l.ci });
    // a boulder that misses lands in the river and stays there as a rock
    if (l.kind === 'boulder' && !hits && l.ty > topBank(l.tx) + 40 && l.ty < bottomBank(l.tx) - 40 &&
        !w.rocks.some(r => Math.abs(r.x - l.tx) < 90 && Math.abs(r.y - l.ty) < 90)) {
      w.rocks.push({ x: l.tx, y: l.ty, R: 24, pts: Array.from({ length: 9 }, () => rand(0.85, 1.1)), hp: 70, max: 70, style: 'medieval', hue: 0, boulder: true });
    }
  }
  w.lobs = w.lobs.filter(l => !l.done);
}
