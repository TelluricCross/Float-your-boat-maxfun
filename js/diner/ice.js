// 🧊 The Frozen Fjord's ice. The sea is frozen over except around your boat. Air pockets in the cliffs and blocks of ice
// break when you dash into them; what's inside is yours. Icicles shake first, then fall. Everything freezes over again
// each time you surface. areas.js turns it on (ice: true)
export function makeIce(C) { // C: what the dive lends us (game.js)
  const { WIDE, tone, once, tell, pop, burst, sting, Art } = C, rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), MID = WIDE / 2, HOLE = 12, BLOCKS = 5, NEED = ['', 'an Ice Pick', 'a better Ice Pick', 'the best Ice Pick'];
  let on = false, blocks = [], pockets = [], shelves = [], bump = 0;
  const zoneTop = z => (z ? C.zones[z - 1].to : 5);
  function block() { // mostly in the deepest water you can reach
    const z = Math.max(0, C.reach() - Math.floor(Math.random() ** 2 * 3)), a = zoneTop(z) + 2, b = C.zones[z].to - 3, u = Math.random(), id = C.pickFish(z, u > .96); let x, y, n = 0; do { x = rnd(5, WIDE - 5); y = rnd(a, b); } while (n++ < 12 && (blocks.some(q => Math.hypot(q.x - x, q.y - y) < 4) || C.bigs().some(q => Math.hypot(q.x - x, q.y - y) < 5)));
    return { x, y, z, t: rnd(0, 9), hard: clamp(z - (Math.random() < .45 ? 1 : 0), 0, 3), hp: 2, crack: 0, has: u < .3 ? 'air' : 'fish', id };
  }
  function freeze() { if (!on) return; while (blocks.length < BLOCKS) blocks.push(block()); for (const p of pockets) { p.open = false; p.full = 1; } }
  function fill() {
    on = !!C.ice(); blocks = []; pockets = []; shelves = []; if (!on) return;
    pockets = [14.5, 29, 50, 74, 104].map((y, i) => ({ x: i % 2 ? WIDE - 1.1 : 1.1, y, dir: i % 2 ? -1 : 1, open: false, full: 1, t: i }));
    shelves = [23, 34, 44, 56, 65, 81, 93, 112].map((y, i) => ({ x: i % 2 ? 3.4 : WIDE - 3.4, y, spikes: [-1.35, -.45, .45, 1.35].map(dx => ({ dx, st: 'hang', t: 0, y: 0, v: 0 })) })); freeze();
  }
  const crash = (x, y, n) => { burst(x, y, n, '#e8faff', 6); C.shake(.35); tone(1900, 0, .12, .1, 'square', 700); tone(900, .04, .2, .1, 'triangle', 300); };
  const bounce = (me, x, y, v) => { const a = Math.atan2(me.y - y, me.x - x); me.dash = 0; me.vx = Math.cos(a) * v; me.vy = Math.sin(a) * v; };
  const breathe = (n, s) => { const me = C.me, k = Math.min(C.maxAir() - me.air, n); me.air += k; pop(me.x, me.y - 1.2, s, true); tone(420, 0, .3, .13, 'sine', 900); burst(me.x, me.y, 16, '#d8f6ff', 4); };
  function step(dt) {
    if (!on) return; const me = C.me, free = !(me.out > 0); bump -= dt;
    // the frozen sea: the only way up is the hole around your boat
    if (me.up) me.x = clamp(me.x, MID - HOLE + .5, MID + HOLE - .5); else if (Math.abs(me.x - MID) > HOLE - .4 && me.y < 2) { if (free) { me.y = 2; me.vy = Math.max(0, me.vy); if (bump <= 0) { bump = 2.5; tone(1300, 0, .1, .1, 'square', 900); tell('Solid ice! Swim up next to your boat.', 3); } } else { me.y = 2; me.x += Math.sign(MID - me.x) * 9 * dt; } }
    for (const p of pockets) { p.t += dt; if (Math.abs(p.y - me.y) > 6 || !free) continue; const d = Math.hypot(p.x - me.x, p.y - me.y); if (d < 5) once('pocket', 'Air behind the ice! Dash into it to breathe.', 5); if (!p.open && d < 2.1 && (me.dash > 0 || C.horn())) { p.open = true; crash(p.x, p.y, 24); bounce(me, p.x, p.y, 4); } if (p.open && p.full > 0 && d < 2.4) { p.full = Math.max(0, p.full - dt * 1.4); if (!p.got) { p.got = true; breathe(C.maxAir() * .6, 'Fresh air!'); } } if (!p.open) p.got = false; }
    for (const b of blocks) { b.t += dt; b.crack = Math.max(b.hp < 2 ? 1 : 0, b.crack - dt); if (Math.abs(b.y - me.y) > 6 || !free) continue; const d = Math.hypot(b.x - me.x, b.y - me.y); if (d < 5) once('iceblock', 'Something is frozen in there. Dash into it!', 5); if (d > 1.75 || !(me.dash > 0 || (C.horn() && d < 1.6))) continue;
      if (b.hard > C.pick() && !C.horn()) { bounce(me, b.x, b.y, 8); if (bump <= 0) { bump = 1.2; pop(b.x, b.y - 1.4, 'Clonk!', false); tone(1300, 0, .14, .14, 'square', 800); tell(`That ice is too hard. You need ${NEED[b.hard]}.`, 3.5); } continue; }
      b.hp -= C.horn() ? 2 : 1; bounce(me, b.x, b.y, C.horn() ? 2 : 7); if (b.hp > 0) { b.crack = 1; burst(b.x, b.y, 10, '#e8faff', 4); C.shake(.2); tone(1500, 0, .1, .12, 'square', 600); continue; }
      crash(b.x, b.y, 34); if (b.has === 'air') breathe(12, '+12 air!'); else C.thaw(b); } blocks = blocks.filter(b => b.hp > 0);
    for (const s of shelves) for (const k of s.spikes) { const x = s.x + k.dx; k.t -= dt;
      if (k.st === 'hang') { if (free && !me.up && !C.fight() && me.y > s.y + .6 && me.y < s.y + 8 && Math.abs(me.x - x) < .75) { k.st = 'shake'; k.t = .65; tone(1800, 0, .3, .07, 'square', 1500); once('icicle', 'Icicles! When one shakes, get out from under it.', 4); } }
      else if (k.st === 'shake') { if (k.t <= 0) { k.st = 'fall'; k.y = 0; k.v = 3; } }
      else if (k.st === 'fall') { k.v += 20 * dt; k.y += k.v * dt; if (free && Math.hypot(me.x - x, me.y - (s.y + .9 + k.y)) < .8) { sting(3, Math.sign(me.x - x) || 1, .3); burst(x, me.y, 12, '#e8faff', 5); k.st = 'gone'; k.t = 14; } else if (k.y > 10) { k.st = 'gone'; k.t = 14; } } else if (k.t <= 0) k.st = 'hang'; }
  }
  // behind the fish
  function draw(g, X, Y, U, T, H) {
    if (!on) return; const see = (y, m) => { const v = Y(y); return v > -U * m && v < H + U * m; };
    for (const p of pockets) if (see(p.y, 2)) Art.ICE.pocket(g, X(p.x), Y(p.y), U * 1.15, p.dir, p.open, p.full, T + p.t);
    for (const s of shelves) if (see(s.y, 11)) { for (const k of s.spikes) if (k.st !== 'gone') { const q = k.st === 'shake' ? Math.sin(T * 70) * .06 : 0; Art.ICE.spike(g, X(s.x + k.dx + q), Y(s.y + .1 + (k.st === 'fall' ? k.y : 0)), U); } Art.ICE.shelf(g, X(s.x), Y(s.y), U); }
    for (const b of blocks) if (see(b.y, 2)) { const x = X(b.x), y = Y(b.y + Math.sin(b.t * .8) * .12); if (b.has === 'air') for (let i = 0; i < 4; i++) Art.bubble(g, x + Math.sin(i * 2.1) * U * .4, y + Math.cos(i * 2.6) * U * .36, U * (.16 + i * .04)); else C.drawFish(b.id, x, y, U * .85); Art.ICE.block(g, x, y, U * 1.25, b.hard, b.t, b.crack); }
  }
  // the frozen top, over the water line
  function top(g, X, y0, U, W) { if (!on || y0 < -U * 2) return; Art.ICE.sheet(g, -40, X(MID - HOLE), y0, U, -1); Art.ICE.sheet(g, X(MID + HOLE), W + 40, y0, U, 1); }
  // what shines in the dark
  const lights = () => (on ? [...pockets.filter(p => !p.open || p.full > 0).map(p => ({ x: p.x, y: p.y, c: '#9ae8ff' })), ...blocks.map(b => ({ x: b.x, y: b.y, c: '#8ab8ff' }))] : []);
  return { fill, freeze, step, draw, top, lights, get blocks() { return blocks; }, get pockets() { return pockets; }, get shelves() { return shelves; } };
}
