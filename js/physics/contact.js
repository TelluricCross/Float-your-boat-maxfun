// Impulse-based contact resolution between two bodies (either may be STATIC).
import { clamp } from '../util.js';

/*
  A, B   bodies. (nx, ny) is the unit normal pointing from B toward A.
  (px, py) contact point in world space, pen = overlap depth.
  e = bounce (restitution), mu = friction.
  Returns the impact speed along the normal (0 if they were already separating).
*/
export function resolve(A, B, px, py, nx, ny, pen, e, mu) {
  const inv = A.invM + B.invM;
  if (!inv) return 0;
  // Push apart so they stop overlapping
  const corr = Math.max(pen - 0.3, 0) * 0.85 / inv;
  A.x += nx * corr * A.invM; A.y += ny * corr * A.invM;
  if (B.invM) { B.x -= nx * corr * B.invM; B.y -= ny * corr * B.invM; }

  const va = A.velAt(px, py), vb = B.velAt(px, py);
  const rvx = va.x - vb.x, rvy = va.y - vb.y;
  const vn = rvx * nx + rvy * ny;
  if (vn >= 0) return 0;

  const rax = px - A.x, ray = py - A.y, rbx = px - B.x, rby = py - B.y;
  const ran = rax * ny - ray * nx, rbn = rbx * ny - rby * nx;
  const kn = inv + ran * ran * A.invI + rbn * rbn * B.invI;
  const j = -(1 + e) * vn / kn;
  A.applyImpulseAt(px, py, j * nx, j * ny);
  B.applyImpulseAt(px, py, -j * nx, -j * ny);

  // Friction along the surface: makes glancing hits spin the boat
  const tx = -ny, ty = nx;
  const vt = rvx * tx + rvy * ty;
  const rat = rax * ty - ray * tx, rbt = rbx * ty - rby * tx;
  const kt = inv + rat * rat * A.invI + rbt * rbt * B.invI;
  const jt = clamp(-vt / kt, -mu * j, mu * j);
  A.applyImpulseAt(px, py, jt * tx, jt * ty);
  B.applyImpulseAt(px, py, -jt * tx, -jt * ty);
  return -vn;
}

// Circle vs circle overlap. Returns { nx, ny, pen, px, py } or null. Normal points from b to a.
export function circles(ax, ay, ar, bx, by, br) {
  const dx = ax - bx, dy = ay - by, d2 = dx * dx + dy * dy, rr = ar + br;
  if (d2 >= rr * rr) return null;
  const d = Math.sqrt(d2) || 0.0001, nx = dx / d, ny = dy / d;
  return { nx, ny, pen: rr - d, px: ax - nx * ar, py: ay - ny * ar };
}
