// ⛵ Your own boat, blocks and looks, for the Deep Sea Diner: the ship from the River view (ui/ships.js) with whatever you have on.
import { drawBlock } from '../art.js';
import { PARTS } from '../config.js';
import { save } from '../save.js';
import { meta, saveMeta, trophyGold } from '../meta.js';
import { drawFlagAt, paintOf } from '../game/maxfun.js';
import { paintBlockOn } from '../game/render.js';
import { drawShip, shipFor } from '../ui/ships.js';
import { SKIN_ART } from './looks.js';

export const Boat = {
  boat: { get trail() { return meta.cos.trail; }, get flag() { return meta.cos.flag; }, get paint() { return meta.cos.paint; } },
  ship: () => shipFor(save.design.length),
  // how high the deck's edge is at x, in the ship's own units
  rail(x) { const R = Boat.ship().rail; for (let i = 0; i < R.length - 1; i++) if (x <= R[i + 1][0]) return R[i][1] + (R[i + 1][1] - R[i][1]) * Math.max(0, (x - R[i][0]) / (R[i + 1][0] - R[i][0])); return R[R.length - 1][1]; },
  skin: '', // the diner's own boat skin (looks.js), worn only here
  draw: (g, P, px, t, skin = SKIN_ART[Boat.skin] || null) => drawShip(g, save.design, { P, px, t, skin, paint: skin ? null : paintOf(meta.cos.paint), flag: meta.cos.flag, trophy: meta.cos.trophy ? [meta.cos.trophy, trophyGold(meta.cos.trophy)] : null }),
  // a picture of your boat in a skin, for the shop
  pic(id) { const c = document.createElement('canvas'); c.width = 300; c.height = 190; const g = c.getContext('2d'), V = Boat.ship(), q = g.createLinearGradient(0, 0, 0, 160), k = Math.min(280 / (V.half * 2 + 3.4), 150 / (V.tall + 1)); q.addColorStop(0, '#7fb8e4'); q.addColorStop(1, '#ffe0b4'); g.fillStyle = q; g.fillRect(0, 0, 300, 190); g.save(); g.translate(150 - (V.sprit || 0) * k * .3, 160); Boat.draw(g, k, k, 1.2, SKIN_ART[id] || null); g.restore(); g.fillStyle = 'rgba(38,140,180,.85)'; g.fillRect(0, 160, 300, 30); g.fillStyle = '#fff'; g.fillRect(0, 159, 300, 3); return c; },
  block: (g, t, x, y, size) => drawBlock(g, t, x - size / 2, y - size / 2, size, 1, 0.3),
  name: t => PARTS[t].name,
  wear(kind, id) { if (id && !meta.cos.owned.includes(id)) return; meta.cos[kind] = id; saveMeta(); },
  // a picture of a flag, or of a paint on four planks, 128 x 128
  look(g, kind, id, t) {
    if (kind === 'flag') { g.fillStyle = '#5a3a1e'; g.fillRect(8, 14, 6, 100); g.save(); g.translate(13, 48); g.scale(1.08, 1.08); drawFlagAt(g, id, 0, 0, 0, t, false); g.restore(); return; }
    for (let c = 0; c < 2; c++) for (let r = 0; r < 2; r++) { const x = 39 + c * 50, y = 39 + r * 50; Boat.block(g, 'wood', x, y, 50); paintBlockOn(g, paintOf(id), { t: 'wood', c, r }, t, x, y, 50); }
  },
};
