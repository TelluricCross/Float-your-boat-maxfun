// 🏮 The Ghost Ship Graveyard's rules. Your lantern burns down as you dive: ghosts only show, and can only be caught, in its
// light. Skull lamps on the cliffs fill it up again, once each a dive. A key floats somewhere: it opens one captain's cabin,
// and what's inside is yours. areas.js turns it on (lantern: true)
export function makeLantern(C) { // C: what the dive lends us (game.js)
  const { WIDE, tone, once, tell, pop, burst, Art } = C, rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  let on = false, fuel = 1, lamps = [], cabins = [], key = null, have = false, warned = false, glowUp = 0;
  const zoneTop = z => (z ? C.zones[z - 1].to : 4), lit = () => fuel > 0 || C.riding();
  function hide() { const R = C.reach(), z = Math.max(0, R - Math.floor(Math.random() ** 2 * 3)); key = { x: rnd(5, WIDE - 5), y: rnd(zoneTop(z) + 3, C.zones[z].to - 3), t: rnd(0, 9) }; }
  function fresh() { if (!on) return; fuel = 1; warned = false; for (const l of lamps) l.lit = true; for (const c of cabins) { c.open = 0; c.done = false; } if (!key && !have) hide(); }
  function fill() {
    on = !!C.on(); lamps = []; cabins = []; key = null; have = false; if (!on) return;
    lamps = [14.5, 27, 35, 46, 56, 68, 80, 95, 108].map((y, i) => ({ x: i % 2 ? WIDE - 1.3 : 1.3, y, lit: true, t: i })); cabins = [15.5, 31.5, 51, 73, 102].map((y, i) => ({ x: i % 2 ? 2.1 : WIDE - 2.1, y, z: i, dir: i % 2 ? 1 : -1, open: 0, done: false })); fresh();
  }
  function step(dt) {
    if (!on) return; const me = C.me, free = !me.up && !(me.out > 0); glowUp = Math.max(0, glowUp - dt); if (me.up) { fuel = 1; warned = false; return; }
    if (!C.riding() && free) { const was = fuel; fuel = Math.max(0, fuel - dt / C.burn()); if (fuel < .25 && !warned) { warned = true; tone(520, 0, .2, .1, 'triangle', 300); once('lamplow', 'Your lantern is burning down! Find a green skull lamp.', 5); } if (was > 0 && fuel <= 0) { tone(220, 0, .6, .16, 'sine', 70); tell('Lights out! The ghosts are gone until you find a skull lamp.', 4); } }
    if (!free) return;
    for (const l of lamps) { if (Math.abs(l.y - me.y) > 5) continue; const d = Math.hypot(l.x - me.x, l.y - me.y); if (d < 5 && l.lit) once('skullamp', 'A skull lamp! Touch it to fill your lantern.', 4); if (l.lit && d < 1.7 && fuel < .97) { l.lit = false; fuel = 1; warned = false; glowUp = .6; pop(l.x, l.y - 1.6, 'Whoosh!', true); burst(l.x, l.y - .6, 26, '#7affb0', 5); [330, 494, 659].forEach((f, i) => tone(f, i * .07, .25, .12, 'triangle')); } }
    if (key) { key.t += dt; const d = Math.hypot(key.x - me.x, key.y - me.y); if (d < 6) once('ghostkey', 'A key! It opens a captain\'s cabin.', 4); if (d < 1.2) { have = true; key = null; pop(me.x, me.y - 1.2, 'Got a key!', true); burst(me.x, me.y, 18, '#ffe27a', 4); [784, 1046, 1318].forEach((f, i) => tone(f, i * .06, .18, .11, 'square')); } }
    for (const c of cabins) { if (c.done) c.open = Math.min(1, c.open + dt * 4); if (c.done || Math.abs(c.y - me.y) > 5) continue; const d = Math.hypot(c.x - me.x, c.y - me.y); if (d < 4.5 && !have) once('cabin', 'A captain\'s cabin, locked. Find the key!', 4); if (d < 1.9) { if (have) { have = false; c.done = true; C.shake(.3); burst(c.x, c.y, 30, '#ffe27a', 6); [196, 262, 392, 523].forEach((f, i) => tone(f, i * .07, .22, .14, 'square')); C.loot(c); hide(); } else if (!(c.nag > 0)) { c.nag = 4; tone(150, 0, .15, .16, 'square', 90); tell('Locked. The key is floating around down here somewhere.', 3); } } c.nag = (c.nag || 0) - dt; }
  }
  // how well you can see a ghost at x, y: 0 not at all, 1 plain as day
  const radius = () => (lit() ? C.light() * (C.riding() ? 1.3 : 1) * (fuel < .25 && !C.riding() ? .72 + fuel * 1.1 : 1) + glowUp * 4 : 1.7);
  const see = f => (!on ? 1 : !lit() ? 0 : clamp((radius() - Math.hypot(f.x - C.me.x, f.y - C.me.y)) / 1.4, 0, 1));
  function draw(g, X, Y, U, T, H) { // behind the fish
    if (!on) return; const seen = (y, m) => { const v = Y(y); return v > -U * m && v < H + U * m; };
    for (const c of cabins) if (seen(c.y, 3)) Art.THINGS.cabin(g, X(c.x), Y(c.y), U * 1.25, c.dir, c.open, T); for (const l of lamps) if (seen(l.y, 3)) Art.THINGS.lamp(g, X(l.x), Y(l.y), U * .95, l.lit, T + l.t); if (key && seen(key.y, 2)) Art.THINGS.key(g, X(key.x), Y(key.y + Math.sin(key.t * 1.4) * .15), U * .8, key.t);
  }
  const lights = () => (on ? [...lamps.filter(l => l.lit).map(l => ({ x: l.x, y: l.y - .5, c: '#7affb0' })), ...cabins.map(c => ({ x: c.x + c.dir * (c.done ? .5 : -1.1), y: c.y - (c.done ? 0 : .35), c: '#ffd86a' })), ...(key ? [{ x: key.x, y: key.y, c: '#ffe27a' }] : [])] : []);
  // the lantern in the corner: how much is left, and the key if you have it
  function hud(g, x, y, T, txt) {
    if (!on || C.me.up) return; const f = C.riding() ? 1 : fuel, low = f < .25 && Math.sin(T * 12) > 0; g.fillStyle = '#031826a8'; g.beginPath(); g.roundRect(x, y, 112, 28, 14); g.fill(); g.fillStyle = '#5a6478'; g.fillRect(x + 11, y + 5, 14, 3); g.fillRect(x + 11, y + 20, 14, 3); g.fillStyle = lit() ? '#8affc0' : '#33465a'; g.beginPath(); g.roundRect(x + 12, y + 8, 12, 12, 3); g.fill(); if (lit()) { g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(x + 18, y + 14, 2.4, 4, 0, 0, 7); g.fill(); }
    g.fillStyle = '#0c2a34'; g.beginPath(); g.roundRect(x + 32, y + 9, 70, 10, 5); g.fill(); if (f > .02) { g.fillStyle = low ? '#ff7a5a' : '#7affb0'; g.beginPath(); g.roundRect(x + 32, y + 9, Math.max(9, 70 * f), 10, 5); g.fill(); } if (have) { Art.THINGS.key(g, x + 132, y + 14, 14, 0); }
  }
  return { fill, fresh, step, draw, see, radius, lights, hud, get on() { return on; }, get fuel() { return fuel; }, set fuel(v) { fuel = v; }, get key() { return key; }, get have() { return have; }, get lamps() { return lamps; }, get cabins() { return cabins; } };
}
