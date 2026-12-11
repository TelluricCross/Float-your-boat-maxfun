// Mobs stay in the stage they came from. Each one remembers its stage's open water (m.fence,
// set when it spawns) and can't cross into a tunnel. Hunters give up and leave once your boat
// heads into the tunnel, bank shooters hold their fire, and boarders jump ship.
import { tunnelAt } from '../world/river.js';

// list name -> the state that makes it fly or swim away (null: just held at the edge)
const MOBS = { ufos: 'leave', mosasaurs: 'dive', dragons: 'leave', robots: 'leave', foremen: 'leave', villains: 'leave', reindeer: null, kitties: null, pirates: null };
const SHOOTERS = ['catapults', 'throwers', 'lasercats'];

export function fenceMobs(run) {
  const w = run.world, boat = run.boat;
  for (const key in MOBS) {
    const exit = MOBS[key];
    for (const m of w[key]) {
      if (!m.fence || m.state === 'wait' || m.state === 'carry') continue;
      const { a, b } = m.fence, out = boat.x > b + 150 || boat.x < a - 150;
      if (exit && out && m.state !== exit) { m.state = exit; m.beam = key === 'ufos' ? false : null; m.lock = 0; }
      if (m.x > b) { m.x = b; if (m.vx > 0) m.vx = 0; }
      else if (m.x < a) { m.x = a; if (m.vx < 0) m.vx = 0; }
    }
  }
  for (const key of SHOOTERS) for (const c of w[key]) {
    if (!c.fence || (boat.x <= c.fence.b + 150 && boat.x >= c.fence.a - 150)) continue;
    c.cool = Math.max(c.cool || 0, 1);
    if (c.state === 'charge' || c.state === 'fire') { c.state = 'idle'; c.t = 0; }
  }
  if (w.boarders.length && tunnelAt(boat.x) > 0) for (const v of w.boarders) v.gone = true;
}
