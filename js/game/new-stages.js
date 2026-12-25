// Mechanics for the 4.62 stages (settings in new-themes.js, drawings in new-stages-art.js):
//   starship  flyers (spaceships, harpies, germs...) that strafe the boat and fire short laser bursts. Each bolt hits one outer
//             block and splashes 25% (the projectile rule, api.blast). 3 cannon/pet hits shoot one down.
//   tosser    a character on the bank who lobs things at your outer blocks (trolls, golfers, firework launchers...)
//   traffic   vehicles driving across the road: they're rocks that move (style 'car'), so hitting one hurts like a rock
//             and ramming can wreck it
//   walkers   pedestrians and animals crossing the road: they always get out of your way and never touch the boat
import { boomFx } from './explosions.js';
import { WORLD } from '../config.js';
import { centerY, halfWidth, topBank, bottomBank, stageAt, stageSpan, tunnelAt } from '../world/river.js';
import { rand } from '../util.js';
import { sfx } from '../audio/sound.js';
import { lob } from './monsters.js';
import { TOSSERS, SHIPS } from './new-themes.js';
import { SPACESHIPS } from './new-stages-art.js';

export const Z_KINDS = ['starship', 'tosser'];
const SHIP = { wake: 1400, life: 24, every: 2.4, burst: 3, gap: 0.13, speed: 680, dmg: 12, need: 3, hit: 15 };
const MAX_CARS = 6, MAX_WALKERS = 12;
const stOf = x => stageAt(x - WORLD.START_X) || {};

export function spawnZ(w, kind, x) {
  const st = stOf(x);
  if (kind === 'starship') w.zships.push({ skin: st.shipSkin || 'saucer', x, y: centerY(x), state: 'wait', t: 0, need: SHIP.need, r: SPACESHIPS.has(st.shipSkin || 'saucer') ? 130 : 46, side: Math.random() < 0.5 ? -1 : 1, cool: 1.5, shots: 0, a: 0 });
  if (kind === 'tosser') {
    const side = Math.random() < 0.5 ? -1 : 1, y = (side < 0 ? topBank(x) : bottomBank(x)) + side * 55;
    w.ztossers.push({ skin: st.tosser || 'troll', x, y, side, cool: rand(0.5, 2), arm: 0, t: 0, hits: 0 });
  }
}

export function updateZ(run, dt, api) {
  const w = run.world, boat = run.boat, live = !run.over && !run.won && boat.blocks.length && !boat.lift && !boat.fall;
  const st = stOf(boat.x), open = tunnelAt(boat.x) === 0, Z = run.z = run.z || { carT: 1, walkT: 0.5 };

  // ---- flyers ----
  for (const m of w.zships) {
    m.t += dt; if (m.flash > 0) m.flash -= dt;
    if (m.state === 'wait') { if (live && boat.x > m.x - SHIP.wake) { m.state = 'fly'; m.t = 0; m.x = boat.x + 1000; m.y = boat.y + m.side * 520; api.toast(`🚀 ${cap(SHIPS[m.skin]?.name || 'ship')} incoming!`); } continue; }
    if (m.shot >= m.need && m.state !== 'down') { m.state = 'down'; m.t = 0; boomFx(run, m.x, m.y, 70, 'fire'); sfx.explosion(m.x, m.y); } // shot down
    if (m.state === 'down') { m.a += dt * 8; m.vy = (m.vy || 0) + 500 * dt; m.y += m.vy * dt; m.x += boat.vx * 0.7 * dt; if (m.t > 0.9) { m.gone = true; boomFx(run, m.x, m.y, 130, 'fire'); sfx.explosion(m.x, m.y, true); } continue; }
    const span = m.fence || (m.fence = stageSpan(m.x));
    if (m.state === 'fly' && (m.t > SHIP.life || !live || boat.x > span.b + 200)) m.state = 'leave';
    if (m.state === 'leave') { m.x += (boat.vx + 520) * dt; m.y += m.side * 260 * dt; if (m.t > SHIP.life + 8 || Math.abs(m.y - boat.y) > 1400) m.gone = true; m.a = Math.atan2(m.side * 260, 520); continue; }
    // strafing: swing from one side of the boat to the other, staying a little ahead
    const swing = Math.sin(m.t * 0.55), tx = boat.x + (m.r > 100 ? 350 : 260) + Math.cos(m.t * 0.9) * 160, ty = boat.y + m.side * 240 * swing + Math.sin(m.t * 1.7) * 40;
    const vx = (tx - m.x) * 2.2 + boat.vx, vy = (ty - m.y) * 2.2 + boat.vy;
    m.x += vx * dt; m.y += vy * dt; m.a = Math.atan2(vy, vx - boat.vx * 0.6);
    m.cool -= dt;
    if (m.cool <= 0 && live && open) {
      const exp = [...boat.exposed()]; if (!exp.length) continue;
      const aim = boat.pos(exp[Math.floor(Math.random() * exp.length)]);
      m.shots++; m.cool = m.shots % SHIP.burst ? SHIP.gap : SHIP.every * rand(0.85, 1.15);
      const tt = Math.hypot(aim.x - m.x, aim.y - m.y) / SHIP.speed, ax = aim.x + boat.vx * tt, ay = aim.y + boat.vy * tt, d = Math.hypot(ax - m.x, ay - m.y) || 1;
      w.zbolts.push({ x: m.x, y: m.y, vx: (ax - m.x) / d * SHIP.speed, vy: (ay - m.y) / d * SHIP.speed, life: 1.6, c: SHIPS[m.skin]?.bolt || '#ff5a5a', feather: SHIPS[m.skin]?.feather });
      sfx.zap?.(m.x, m.y);
    }
  }
  w.zships = w.zships.filter(m => !m.gone);

  // ---- laser bolts (each hits one outer block, then 25% splash) ----
  if (w.zbolts.length) {
    const exp = live ? boat.exposed() : null;
    for (const b of w.zbolts) {
      b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
      if (b.life <= 0) { b.gone = true; continue; }
      if (!exp || Math.abs(b.x - boat.x) > 400 || Math.abs(b.y - boat.y) > 400) continue;
      for (const k of exp) {
        const p = boat.pos(k);
        if ((p.x - b.x) ** 2 + (p.y - b.y) ** 2 < SHIP.hit ** 2) { api.blast([{ b: k, at: p, dmg: SHIP.dmg }]); api.burst(b.x, b.y, b.c, 6); b.gone = true; break; }
      }
    }
    w.zbolts = w.zbolts.filter(b => !b.gone);
  }

  // ---- bank tossers ----
  for (const c of w.ztossers) {
    c.t += dt; c.arm = Math.max(0, c.arm - dt * 2);
    if (c.dead || !live || Math.abs(c.x - boat.x) > 1100 || boat.x > c.x + 500) continue;
    c.cool -= dt;
    if (c.cool <= 0) {
      const T = TOSSERS[c.skin] || TOSSERS.troll;
      c.cool = T.every * rand(0.85, 1.15); c.arm = 1;
      lob(run, T.shot, c.x, c.y - 30, 1.15, T.dmg, T.rad, 26, { big: T.big || 1 });
      sfx.whistle?.(c.x, c.y);
    }
  }

  // ---- traffic: cars cross the road (moving rocks) ----
  if (st.traffic && open && live) {
    Z.carT -= dt;
    if (Z.carT <= 0 && w.rocks.filter(r => r.car).length < MAX_CARS) {
      Z.carT = st.traffic * rand(0.7, 1.3);
      const x = boat.x + rand(350, 1000), dir = Math.random() < 0.5 ? 1 : -1, y = dir > 0 ? topBank(x) - 60 : bottomBank(x) + 60;
      const mower = st.carSkin === 'mower', R = mower ? 38 : 36, hp = mower ? 100 : 80;
      w.rocks.push({ x, y, R, pts: Array(9).fill(1), hp, max: hp, style: 'car', hue: Math.floor(rand(0, 6)), car: { vy: dir * rand(170, 260), kind: mower ? 'mower' : ['car', 'car', 'car', 'van', 'taxi', 'bus'][Math.floor(rand(0, 6))] } });
      sfx.honk?.(x, y);
    }
  } else Z.carT = Math.max(Z.carT, 1);
  for (const r of w.rocks) if (r.car && !r.dead) {
    r.y += r.car.vy * dt;
    if ((r.car.vy > 0 && r.y > bottomBank(r.x) + 120) || (r.car.vy < 0 && r.y < topBank(r.x) - 120) || r.x < boat.x - 1600) r.dead = true; // drove off
  }

  // ---- walkers: people and animals crossing; they get out of the way ----
  if (st.walkers && open) {
    Z.walkT -= dt;
    if (Z.walkT <= 0 && w.zwalkers.length < MAX_WALKERS) {
      Z.walkT = 1 / st.walkers * rand(0.6, 1.4);
      const x = boat.x + rand(300, 1100), dir = Math.random() < 0.5 ? 1 : -1, skins = st.walkerSkins || ['person'];
      w.zwalkers.push({ skin: skins[Math.floor(Math.random() * skins.length)], x, y: dir > 0 ? topBank(x) + 10 : bottomBank(x) - 10, dir, sp: rand(40, 75), t: rand(0, 6), flee: 0, hop: 0, hue: Math.floor(rand(0, 8)) });
    }
  }
  for (const k of w.zwalkers) {
    k.t += dt;
    const dx = k.x - boat.x, dy = k.y - boat.y, d = Math.hypot(dx, dy), near = 190 + (boat.R || 120);
    if (d < near && live) { k.flee = 0.6; const n = d || 1; k.fx = dx / n; k.fy = dy / n; }
    if (k.flee > 0) { k.flee -= dt; k.hop = Math.min(1, k.hop + dt * 6); k.x += (k.fx * 260 + boat.vx * 0.9) * dt; k.y += k.fy * 260 * dt; }
    else { k.hop = Math.max(0, k.hop - dt * 4); k.y += k.dir * k.sp * dt; }
    if (k.y < topBank(k.x) - 140 || k.y > bottomBank(k.x) + 140 || k.x < boat.x - 1400) k.gone = true;
  }
  if (w.zwalkers.length) w.zwalkers = w.zwalkers.filter(k => !k.gone);
}
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

// cannonball / pet targets: flyers (3 hits) and bank tossers (2 hits knocks them over)
export function zTargets(w) {
  const out = [];
  for (const m of w.zships) if (m.state === 'fly') out.push({ x: m.x, y: m.y, r: m.r, flyer: m, k: 'starship' });
  for (const c of w.ztossers) if (!c.dead) out.push({ x: c.x, y: c.y, r: 40, bank: c, list: 'ztossers' });
  return out;
}
