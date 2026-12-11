// Mechanics for the stages added in 3.0:
//   strikes  Magma Run lava bombs and Storm Surge lightning: a warning ring on the water, then it lands
//            on (or near) your boat's outer blocks. Uses the boulder system in monsters.js.
//   wind     Sandstorm Gulch: calm spells and gusts. A gust shoves your boat sideways and fills the view with sand.
// Everything else in those stages reuses existing hazards with new looks (see config.js THEMES).
import { HAZARDS } from '../config.js';
import { course, stageIndex, tunnelAt } from '../world/river.js';
import { lob } from './monsters.js';
import { rand } from '../util.js';
import { sfx } from '../audio/sound.js';

export function updateStagesX(run, dt, api) {
  const boat = run.boat, X = run.x = run.x || { strikeT: 2, windT: 4, gust: false, sand: 0, dir: 1, flash: 0 };
  if (X.flash > 0) X.flash -= dt * 2.5;
  const live = !run.over && boat.blocks.length && !boat.lift && !boat.fall;
  const st = course()[stageIndex(run.dist)], open = tunnelAt(boat.x) === 0;

  // lava bombs / lightning
  if (st.strikes && open && live) {
    X.strikeT -= dt;
    if (X.strikeT <= 0) {
      const S = HAZARDS.strikes[st.strikes];
      X.strikeT = S.every * rand(0.75, 1.25);
      lob(run, st.strikes, boat.x, boat.y, S.warn, S.dmg, S.rad, 50, { drop: true });
      ({ bolt: () => sfx.zap(boat.x, boat.y), tentacle: () => sfx.splash(boat.x, boat.y), anvil: () => sfx.whistle(boat.x, boat.y) }[st.strikes] || (() => sfx.fireball(boat.x, boat.y)))();
    }
  } else X.strikeT = Math.max(X.strikeT, 1.5);

  // sandstorm gusts
  const W = HAZARDS.wind;
  if (st.wind && open) {
    X.windT -= dt;
    if (X.windT <= 0) {
      X.gust = !X.gust; X.windT = rand(...(X.gust ? W.gust : W.calm));
      if (X.gust) { X.dir = Math.random() < 0.5 ? -1 : 1; api.toast('Sandstorm!'); sfx.wind(); }
    }
    if (X.gust && live) boat.vy += X.dir * W.accel * dt;
  } else X.gust = false;
  X.sand += ((X.gust ? 1 : 0) - X.sand) * Math.min(1, dt * 1.5);
}
