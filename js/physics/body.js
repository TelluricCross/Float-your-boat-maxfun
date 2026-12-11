// A 2D rigid body: position, angle, linear and angular velocity.
// Forces are gathered during a step, then integrate() applies them.

export class Body {
  constructor(mass = 1, inertia = 1) {
    this.x = 0; this.y = 0; this.a = 0;   // centre of mass position, angle (radians)
    this.vx = 0; this.vy = 0; this.w = 0; // velocity, angular velocity
    this.fx = 0; this.fy = 0; this.tq = 0; // accumulated force and torque
    this.setMass(mass, inertia);
  }
  setMass(m, I) {
    this.m = m; this.I = I;
    this.invM = m > 0 && isFinite(m) ? 1 / m : 0;
    this.invI = I > 0 && isFinite(I) ? 1 / I : 0;
  }
  // Local point (relative to centre of mass, unrotated) -> world point
  toWorld(lx, ly) {
    const c = Math.cos(this.a), s = Math.sin(this.a);
    return { x: this.x + lx * c - ly * s, y: this.y + lx * s + ly * c };
  }
  forward() { return { x: Math.cos(this.a), y: Math.sin(this.a) }; }
  velAt(px, py) { return { x: this.vx - this.w * (py - this.y), y: this.vy + this.w * (px - this.x) }; }

  applyForce(fx, fy) { this.fx += fx; this.fy += fy; }
  applyForceAt(px, py, fx, fy) {
    this.fx += fx; this.fy += fy;
    this.tq += (px - this.x) * fy - (py - this.y) * fx;
  }
  applyTorque(t) { this.tq += t; }
  applyImpulseAt(px, py, jx, jy) {
    this.vx += jx * this.invM; this.vy += jy * this.invM;
    this.w += ((px - this.x) * jy - (py - this.y) * jx) * this.invI;
  }
  integrate(dt, maxSpeed = Infinity) {
    this.vx += this.fx * this.invM * dt; this.vy += this.fy * this.invM * dt;
    this.w += this.tq * this.invI * dt;
    const sp = Math.hypot(this.vx, this.vy);
    if (sp > maxSpeed) { this.vx *= maxSpeed / sp; this.vy *= maxSpeed / sp; }
    this.x += this.vx * dt; this.y += this.vy * dt; this.a += this.w * dt;
    this.fx = this.fy = this.tq = 0;
  }
}

// Something that never moves (rocks, river banks).
export const STATIC = {
  x: 0, y: 0, invM: 0, invI: 0,
  velAt: () => ({ x: 0, y: 0 }),
  applyImpulseAt() {},
};
