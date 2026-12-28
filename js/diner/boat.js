// ⛵ Your own boat, blocks and looks, for the Deep Sea Diner: the ship from the River view (ui/ships.js) with whatever you have on.
import { drawBlock } from '../art.js';
import { PARTS } from '../config.js';
import { save } from '../save.js';
import { meta, saveMeta, trophyGold } from '../meta.js';
import { drawFlagAt, paintOf } from '../game/maxfun.js';
import { paintBlockOn } from '../game/render.js';
import { drawShip, shipFor } from '../ui/ships.js';

export const Boat = {
  boat: { get trail() { return meta.cos.trail; }, get flag() { return meta.cos.flag; }, get paint() { return meta.cos.paint; } },
  ship: () => shipFor(save.design.length),
  // how high the deck's edge is at x, in the ship's own units
  rail(x) { const R = Boat.ship().rail; for (let i = 0; i < R.length - 1; i++) if (x <= R[i + 1][0]) return R[i][1] + (R[i + 1][1] - R[i][1]) * Math.max(0, (x - R[i][0]) / (R[i + 1][0] - R[i][0])); return R[R.length - 1][1]; },
  draw: (g, P, px, t) => drawShip(g, save.design, { P, px, t, paint: paintOf(meta.cos.paint), flag: meta.cos.flag, trophy: meta.cos.trophy ? [meta.cos.trophy, trophyGold(meta.cos.trophy)] : null }),
  block: (g, t, x, y, size) => drawBlock(g, t, x - size / 2, y - size / 2, size, 1, 0.3),
  name: t => PARTS[t].name,
  wear(kind, id) { if (id && !meta.cos.owned.includes(id)) return; meta.cos[kind] = id; saveMeta(); },
  // a picture of a flag, or of a paint on four planks, 128 x 128
  look(g, kind, id, t) {
    if (kind === 'flag') { g.fillStyle = '#5a3a1e'; g.fillRect(8, 14, 6, 100); g.save(); g.translate(13, 48); g.scale(1.08, 1.08); drawFlagAt(g, id, 0, 0, 0, t, false); g.restore(); return; }
    for (let c = 0; c < 2; c++) for (let r = 0; r < 2; r++) { const x = 39 + c * 50, y = 39 + r * 50; Boat.block(g, 'wood', x, y, 50); paintBlockOn(g, paintOf(id), { t: 'wood', c, r }, t, x, y, 50); }
  },
};
