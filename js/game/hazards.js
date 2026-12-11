// Stage hazards: sticky candy, chocolate, lava, gravity (planets + black holes),
// pirate boats that chase you, and dragons that shoot fireballs.
import { PARTS, HAZARDS, PHYSICS, S } from '../config.js';
import { currentAt } from '../world/river.js';
import { stageValue } from '../world/river.js';
import { rand } from '../util.js';

const H = HAZARDS;
export const heatOf = p => p.heat ?? 1;
export const chocOf = p => p.choc ?? 1;
export const gravOf = p => p.grav ?? 1;

/* ---------- zones (sticky, chocolate, lava) ---------- */
export function inZone(z, x, y) {
  const dx = x - z.x, dy = y - z.y, c = Math.cos(-z.a), s = Math.sin(-z.a);
  const lx = dx * c - dy * s, ly = dx * s + dy * c;
  return (lx * lx) / (z.rx * z.rx) + (ly * ly) / (z.ry * z.ry) < 1;
}
export function zonesAt(world, x, y) {
  const out = { sticky: false, choc: false, lava: false, cute: false };
  for (const z of world.activeZones) if (!out[z.k] && Math.abs(z.x - x) < z.rx + z.ry && inZone(z, x, y)) out[z.k] = true;
  return out;
}

/* ---------- gravity ---------- */
// Pull toward planets and black holes, as a force for a block of the given mass
export function gravityAt(world, x, y, mass) {
  let fx = 0, fy = 0, core = false;
  for (const h of world.activeWells) {
    const dx = h.x - x, dy = h.y - y, d = Math.hypot(dx, dy);
    if (d > h.range || d < 1) continue;
    const f = h.pull * mass / Math.max(d, h.min);
    fx += dx / d * f; fy += dy / d * f;
    if (h.hole && d < H.hole.coreRadius) core = true;
  }
  return { fx, fy, core };
}

/* ---------- pirates ---------- */
// Pirate ships can't sail faster than the river. They can only slow down and drift up/down,
// so they wait ahead of your boat and line up in its path.
// Viking longships and battleships use the same rules with their own numbers (HAZARDS.viking / .battleship).
export function pirateControl(p, boat, world) {
  if (!boat.blocks.length || !p.blocks.length || boat.lift) return;
  const P = H[p.kind || 'pirate'];
  const dx = boat.x - p.x, dy = boat.y - p.y;
  if (Math.abs(dx) > P.chaseRange) return;
  const c = currentAt(p.x, p.y, world.active), cs = Math.hypot(c.x, c.y) || 1;
  const ux = c.x / cs, uy = c.y / cs;                     // the river's direction here
  const along = p.vx * ux + p.vy * uy;                    // ship speed with the river
  const side = -p.vx * uy + p.vy * ux;                    // ship speed across the river
  if (dx > -40) {
    // Behind you: no steering, and it holds back so faster water can't carry it up to you
    const boatAlong = boat.vx * ux + boat.vy * uy, limit = boatAlong * 0.8;
    if (along > limit) p.applyForce(-ux * Math.min((along - limit) * p.m * 3, p.m * P.push), -uy * Math.min((along - limit) * p.m * 3, p.m * P.push));
    return;
  }
  // brake: slow down toward brake × the current, but never push forward
  const fAlong = Math.min(0, (cs * P.brake - along) * p.m * 3);
  // drift across the river toward your boat's line, slowly
  const wantSide = Math.max(-P.side, Math.min(P.side, (-dx * uy + dy * ux) * 0.6));
  const fSide = (wantSide - side) * p.m * 3;
  // braking and side-drifting each get their own share of the ship's strength
  const max = p.m * P.push;
  const fa = Math.max(-max, fAlong), fs = Math.max(-max * 0.7, Math.min(max * 0.7, fSide));
  p.applyForce(fa * ux - fs * uy, fa * uy + fs * ux);
  // keep the bow pointing downstream
  const a = Math.atan2(Math.sin(p.a), Math.cos(p.a));
  p.applyTorque((-a * 4 - p.w * 2.5) * p.I);
}

/* ---------- dragons & fireballs ---------- */
export function updateDragons(run, dt) {
  const boat = run.boat, w = run.world;
  for (const d of w.dragons) {
    d.flap += dt * 9;
    if (d.state === 'wait') {
      if (boat.x > d.x - 1300) { d.state = 'hunt'; d.t = 0; d.cool = 1.2; d.x = boat.x + 900; d.y = boat.y + d.side * 520; }
      continue;
    }
    d.t += dt;
    if (d.state === 'hunt') {
      const big = H.dragon.size || 1; // bigger dragons hang back a little (they fly, so they can pass over the boat)
      const tx = boat.x + 340 + 40 * big + Math.sin(d.t * 0.8) * 120, ty = boat.y + d.side * (210 + 15 * big + Math.sin(d.t * 1.3) * 50);
      d.vx = (tx - d.x) * 1.6 + boat.vx; d.vy = (ty - d.y) * 1.6 + boat.vy;
      d.cool -= dt;
      if (d.cool <= 0 && !run.over && boat.blocks.length) {
        d.cool = H.dragon.every * rand(0.8, 1.2);
        const ax = boat.x + boat.vx * 0.45 - d.x, ay = boat.y + boat.vy * 0.45 - d.y, n = Math.hypot(ax, ay) || 1;
        w.fireballs.push({ x: d.x, y: d.y, vx: ax / n * H.dragon.fireSpeed + boat.vx * 0.5, vy: ay / n * H.dragon.fireSpeed + boat.vy * 0.5, life: 3 });
      }
      if (d.t > H.dragon.life) d.state = 'leave';
    } else {
      d.vx = boat.vx + 500; d.vy = d.side * 400;
      if (d.t > H.dragon.life + 4) d.gone = true;
    }
    d.x += d.vx * dt; d.y += d.vy * dt;
  }
  w.dragons = w.dragons.filter(d => !d.gone);
}

// Moves fireballs; calls onHit(block, damage, at) when one lands
export function updateFireballs(run, dt, blockR, onHit) {
  const boat = run.boat;
  for (const f of run.world.fireballs) {
    f.x += f.vx * dt; f.y += f.vy * dt; f.life -= dt;
    if (f.life <= 0 || run.over) continue;
    for (const b of boat.blocks) {
      const p = boat.pos(b);
      const fs = H.dragon.fireSize || 1;
      if ((p.x - f.x) ** 2 + (p.y - f.y) ** 2 < (blockR + 12 * fs) ** 2) {
        onHit(b, H.dragon.fireDamage * heatOf(PARTS[b.t]), { x: f.x, y: f.y }, true);
        // splash: nearby blocks get scorched too
        for (const o of boat.blocks) {
          if (o === b) continue;
          const q = boat.pos(o);
          if ((q.x - f.x) ** 2 + (q.y - f.y) ** 2 < (S * 1.6 * fs) ** 2) onHit(o, H.dragon.fireDamage * 0.4 * heatOf(PARTS[o.t]), q, false);
        }
        f.life = 0; f.hit = true;
        break;
      }
    }
  }
  run.world.fireballs = run.world.fireballs.filter(f => f.life > 0);
}

export const flowAt = x => stageValue(x, 'flow');
