// Boat helpers shared by the build screen and the river.
import { PARTS, CORE } from './config.js';

export function boatStats(list) {
  let mass = 0, phys = 0, hp = 0, grip = 0, armor = 0;
  for (const b of list) {
    const p = PARTS[b.t];
    mass += p.mass; phys += Math.max(0.4, p.mass); hp += p.hp; grip += p.drag.side;
  }
  mass = Math.max(phys * 0.4, mass); // floats (negative mass) lighten the boat, down to a minimum (same as vessel.js)
  const core = list.find(b => b.t === CORE);
  if (core) {
    // armor = health of blocks directly around the core
    for (const b of list) if (b !== core && Math.abs(b.c - core.c) <= 1 && Math.abs(b.r - core.r) <= 1) armor += PARTS[b.t].hp;
  }
  return { mass, hp, grip: list.length ? grip / list.length : 0, armor, blocks: list.length };
}

// Blocks touching the core, directly or through other blocks.
export function attached(list) {
  const core = list.find(b => b.t === CORE);
  if (!core) return new Set();
  const map = new Map(list.map(b => [b.c + ',' + b.r, b]));
  const seen = new Set([core]), queue = [core];
  while (queue.length) {
    const b = queue.pop();
    for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const n = map.get((b.c + dc) + ',' + (b.r + dr));
      if (n && !seen.has(n)) { seen.add(n); queue.push(n); }
    }
  }
  return seen;
}
