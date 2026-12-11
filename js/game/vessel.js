// The player's boat as a rigid body built from grid blocks.
// When blocks break off, mass, centre of mass and inertia are recalculated.
import { Body } from '../physics/body.js';
import { PARTS, S, CORE } from '../config.js';
import { attached } from '../boat.js';

export class Vessel extends Body {
  constructor(design) {
    super(1, 1);
    // gx, gy = block centre in grid pixels (fixed); lx, ly = position relative to centre of mass
    this.blocks = design.map(b => ({
      t: b.t, c: b.c, r: b.r, gx: b.c * S + S / 2, gy: b.r * S + S / 2,
      hp: PARTS[b.t].hp, max: PARTS[b.t].hp, lx: 0, ly: 0, flash: 0,
    }));
    this.com = { x: 0, y: 0 };
    this.recalc(true);
  }

  // Floating blocks (wood, rubber) have negative mass in config.js: they make the whole boat lighter,
  // cancelling out heavy blocks. For balance and spin each block still counts as at least FLOOR,
  // and a boat can never get lighter than LIGHTEST of that, so the physics stays sane.
  recalc(initial = false) {
    const FLOOR = 0.4, LIGHTEST = 0.4;
    let M = 0, net = 0, cx = 0, cy = 0;
    for (const b of this.blocks) { const pm = PARTS[b.t].mass, m = Math.max(FLOOR, pm); net += pm; M += m; cx += b.gx * m; cy += b.gy * m; }
    if (!M) return;
    cx /= M; cy /= M;
    if (!initial) {
      // Keep the boat where it is in the world while the centre of mass moves
      const dx = cx - this.com.x, dy = cy - this.com.y;
      const c = Math.cos(this.a), s = Math.sin(this.a);
      const wx = dx * c - dy * s, wy = dx * s + dy * c;
      this.x += wx; this.y += wy;
      this.vx += -this.w * wy; this.vy += this.w * wx;
    }
    this.com = { x: cx, y: cy };
    let I = 0;
    for (const b of this.blocks) {
      b.lx = b.gx - cx; b.ly = b.gy - cy;
      const m = Math.max(FLOOR, PARTS[b.t].mass);
      I += m * (b.lx * b.lx + b.ly * b.ly + S * S / 6);
    }
    const eff = Math.max(M * LIGHTEST, net), k = eff / M; // floats lighten the boat (and its spin) evenly
    this.setMass(eff, I * k);
  }

  pos(b) { return this.toWorld(b.lx, b.ly); }

  // Blocks with at least one open side (not covered by another block)
  exposed() {
    if (this._exp && this._expN === this.blocks.length) return this._exp;
    const taken = new Set(this.blocks.map(b => b.c + ',' + b.r));
    this._exp = new Set(this.blocks.filter(b => !taken.has((b.c + 1) + ',' + b.r) || !taken.has((b.c - 1) + ',' + b.r) || !taken.has(b.c + ',' + (b.r + 1)) || !taken.has(b.c + ',' + (b.r - 1))));
    this._expN = this.blocks.length;
    return this._exp;
  }
  core() { return this.blocks.find(b => b.t === CORE); }

  // Removes a block. Returns the list of blocks that broke free with it (not including itself).
  remove(block) {
    this.blocks = this.blocks.filter(b => b !== block);
    const keep = attached(this.blocks);
    const loose = this.blocks.filter(b => !keep.has(b));
    this.blocks = this.blocks.filter(b => keep.has(b));
    if (this.blocks.length) this.recalc();
    return loose;
  }
}
