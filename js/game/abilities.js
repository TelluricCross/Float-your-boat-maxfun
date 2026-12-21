/*
  Block abilities: extra behaviour some parts have during a run.

  A part lists its abilities in config.js, e.g.
    abilities: [{ type: 'rudder', power: 1.5 }]

  Each frame, for every block on the boat, every ability handler below is called with:
    body    the boat (Body): use applyForceAt / applyTorque
    block   the block (its local position is block.lx, block.ly)
    at      world position of the block {x, y}
    fwd     boat's forward direction {x, y}; side = 90° to the right {x, y}
    water   water velocity relative to the block {x, y}
    input   current controls: { up, down, left, right, action } (true/false)
    params  the ability entry from config.js
    dt      time step

  Handlers also list the controls they use in `inputs`, so the game can show
  touch buttons only for boats that need them (see input.js).
  current   the river current at the block {x, y}
  'helm' is the ship's wheel. 'rudder' and 'thruster' are ready for future parts.
*/

export const ABILITIES = {
  // Ship's wheel: hold up/down to slide across the river at up to `speed` px/s, pushing up to `force`
  // (full strength for ~50 wood blocks of weight; heavier boats steer slower). It reacts quickly, and for
  // `brake` seconds after you let go it stops the sideways slide, so the boat goes where you point it.
  // Pushes on the boat's centre, so steering doesn't spin it.
  helm: {
    inputs: () => ['up', 'down'],
    update({ body, current, input, params, wheels, dt }) {
      const steer = (input.down ? 1 : 0) - (input.up ? 1 : 0);
      const cs = Math.hypot(current.x, current.y) || 1;
      const sx = -current.y / cs, sy = current.x / cs;          // across the river (positive = screen down)
      const across = body.vx * sx + body.vy * sy;
      let want;
      if (steer) { want = steer * params.speed; body._helmBrake = params.brake; }
      else if (body._helmBrake > 0) { body._helmBrake -= dt; want = 0; } // just let go: settle
      else return;
      // each steering block takes its share of the push (a wheel = 1; the Auto Steer = 5, like 5 wheels)
      const f = Math.max(-params.force, Math.min(params.force, (want - across) * body.m * 10 * (params.share || 1) / wheels));
      body.applyForce(sx * f, sy * f);
    },
  },

  // Push forward (or any direction) while a control is held
  thruster: {
    inputs: p => [p.input || 'up'],
    update({ body, at, fwd, input, params }) {
      if (!input[params.input || 'up']) return;
      const f = params.force || 120;
      body.applyForceAt(at.x, at.y, fwd.x * f, fwd.y * f);
    },
  },

  // Turns water flowing past the block into a sideways push. Needs the boat to be moving
  // relative to the water, like a real rudder. Put it at the back for the best leverage.
  rudder: {
    inputs: () => ['left', 'right'],
    update({ body, at, fwd, side, water, input, params }) {
      const steer = (input.right ? 1 : 0) - (input.left ? 1 : 0);
      if (!steer) return;
      // Speed of water past the rudder (front to back). A drifting boat barely moves through the
      // water, so a small baseline (params.drift) still lets it turn slowly.
      const flow = Math.max(0, -(water.x * fwd.x + water.y * fwd.y)) + (params.drift ?? 35);
      const f = flow * steer * (params.power || 1) * -0.9;
      body.applyForceAt(at.x, at.y, side.x * f, side.y * f);
    },
  },
};

// Which controls a set of blocks needs (for showing touch buttons)
export function inputsNeeded(blocks, parts) {
  const need = new Set();
  for (const b of blocks) for (const ab of parts[b.t].abilities || []) {
    const h = ABILITIES[ab.type];
    if (h?.inputs) h.inputs(ab).forEach(i => need.add(i));
  }
  return [...need];
}
