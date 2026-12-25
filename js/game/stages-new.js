// Hazards for the newer stages:
//   Gridiron Rapids  quarterbacks on the banks throw footballs at you
//   Jingle Bay       reindeer fly over dropping presents; elves on the banks toss them (misses burst into coins)
//   Doom Lagoon      a supervillain hovers ahead firing homing missiles (beam jammers confuse them)
//   Cat Chaos        laser cats on the banks, cuteness overload zones (in engine.js), jetpack kitties dropping coins
//   Thunder Falls    waterfalls: go over one and the boat drops onto the rocks below (steer for the gaps!)
// spawnNew() is called by the spawner; updateNewStages() every frame by the engine with the same `api` as monsters.js.
import { boomFx } from './explosions.js';
import { PARTS, HAZARDS, S, WORLD } from '../config.js';
import { centerY, halfWidth, topBank, bottomBank, stageValue, stageAt } from '../world/river.js';
import { updateStagesX } from './stages-x.js';
import { rand } from '../util.js';
import { sfx } from '../audio/sound.js';
import { lob } from './monsters.js';
import { SUPERVILLAINS } from './villain-data.js';
import { MODELS } from './print-art.js';
import { villainSay, updateTalk } from './villain-lines.js';
import { spawnForeman, updateForemen } from './candy.js';
import { spawnMega, updateMega, MEGA_KINDS } from './mega-hazards.js';
import { spawnZ, updateZ, Z_KINDS } from './new-stages.js';
import { spawnGnome, updateGnomes, GNOME_KINDS } from './gnome-stages.js';
import { spawnTrick, updateTricks, TRICK_KINDS } from './tricks.js';
import { CHILL_KINDS, CHILL_SIZE } from './tricks-art.js';

const H = HAZARDS;
const PRESENT_COLORS = ['#c8342c', '#1f8a4c', '#2f6fd4', '#d4a52a', '#9b3fd4'];

/* ---------- spawning ---------- */
export function spawnNew(w, kind, x) {
  if (MEGA_KINDS.includes(kind)) return spawnMega(w, kind, x);
  if (Z_KINDS.includes(kind)) return spawnZ(w, kind, x);
  if (GNOME_KINDS.includes(kind)) return spawnGnome(w, kind, x);
  if (TRICK_KINDS.includes(kind)) return spawnTrick(w, kind, x);
  if (CHILL_KINDS[kind]) return spawnChill(w, kind, x);
  switch (kind) {
    case 'thrower': case 'elf': case 'lasercat': case 'penguin': case 'monkey': case 'turret': case 'ninja': case 'cowboy': {
      const side = Math.random() < 0.5 ? -1 : 1, list = kind === 'lasercat' || kind === 'turret' ? w.lasercats : w.throwers;
      if (list.some(c => c.side === side && Math.abs(c.x - x) < 450)) return;
      const edge = side < 0 ? topBank(x) : bottomBank(x), cat = kind === 'lasercat' || kind === 'turret';
      // laser cats are big and sit in the water near the bank; footballers and elves stand on the bank
      list.push({ kind, x, y: cat ? edge - side * Math.max(150, halfWidth(x) * 0.4) : edge + side * 60, side, k: kind === 'turret' ? 1.8 : cat ? 2.3 : 1, eye: kind === 'turret' ? 18 : cat ? 11 * 2.3 : undefined, cool: rand(0.4, 1.6), arm: 0, aim: -side * Math.PI / 2, state: 'idle', t: 0, phase: rand(0, 6), color: PRESENT_COLORS[Math.floor(rand(0, 5))] });
      break;
    }
    case 'reindeer': w.reindeer.push({ skin: stageAt(x).deerSkin, x, y: 0, state: 'wait', t: 0, drop: 0.4, dir: Math.random() < 0.5 ? 1 : -1, bob: rand(0, 6) }); break;
    case 'villain': w.villains.push({ x, y: centerY(x), state: 'wait', t: 0, cool: 1.2, side: Math.random() < 0.5 ? -1 : 1, bob: rand(0, 6), skin: stageAt(x - WORLD.START_X)?.villainSkin }); break;
    case 'kitty': w.kitties.push({ x, y: 0, state: 'wait', t: 0, dir: Math.random() < 0.5 ? 1 : -1, dist: 0, phase: rand(0, 6) }); break;
    case 'waterfall': waterfall(w, x); break;
    case 'foreman': spawnForeman(w, x); break;
    case 'robot': w.robots.push({ x, y: centerY(x), state: 'wait', t: 0, stomp: 1.5, laser: 2.5, beam: null, step: 0 }); break;
    case 'wall': castleWall(w, x); break;
    // chill stages: critters that just float about (they never touch the boat), and lily pads
    case 'otter': case 'panda': case 'duck': case 'goldcat': case 'crew': {
      const y = centerY(x) + rand(-0.8, 0.8) * halfWidth(x);
      w.critters.push({ kind, x, y, a: rand(0, 6), spin: rand(-0.4, 0.4), bob: rand(0, 6), size: kind === 'otter' ? 3 : kind === 'duck' ? 2.4 : kind === 'goldcat' ? 2.3 : kind === 'crew' ? 2.4 : 2.6, gold: stageAt(x).critterSkin === 'gold', mood: Math.floor(rand(0, 3)), pair: Math.random() < 0.4, hat: Math.floor(rand(0, 6)), hatColor: Math.floor(rand(0, 6)) });
      break;
    }
    case 'lily': {
      const y = centerY(x) + rand(-0.85, 0.85) * halfWidth(x);
      w.lilies.push({ skin: stageAt(x).lilySkin, x, y, r: rand(18, 34), a: rand(0, 6), flower: Math.random() < 0.6, hue: Math.floor(rand(0, 4)) });
      break;
    }
  }
}

// The 8.3 chill creatures (drawn in tricks-art.js): lanterns stay upright, swans, dolphins and turtles head down the river, the rest turn slowly
function spawnChill(w, kind, x) {
  const y = centerY(x) + rand(-0.8, 0.8) * halfWidth(x), ahead = kind === 'swan' || kind === 'dolphin' || kind === 'turtle', up = kind === 'lantern' || kind === 'pal', kinds = stageAt(x).petKinds;
  w.critters.push({ kind, x, y, a: up ? 0 : ahead ? rand(-0.35, 0.35) : rand(0, 6), spin: up || ahead ? 0 : rand(-0.22, 0.22), bob: rand(0, 6), size: CHILL_SIZE[kind], mood: Math.floor(rand(0, 60)), pet: kind === 'pal' && kinds ? kinds[Math.floor(rand(0, kinds.length))] : undefined });
}

// A castle wall across the river: tough stone blocks with a weaker wooden gate somewhere along it
function castleWall(w, x) {
  const C = H.castle, cy = centerY(x), hw = halfWidth(x);
  w.rocks = w.rocks.filter(r => Math.abs(r.x - x) > 260);
  const gateY = cy + rand(-0.45, 0.45) * hw;
  const skin = stageAt(x).wallSkin; // Digital Domain uses these walls as firewalls
  w.walls.push({ x, gateY, passed: false, skin });
  // two blocks thick: an outer face (with battlements) toward the boat, an inner face behind it
  for (const [dx, face] of [[0, 'out'], [50, 'in']]) for (let y = cy - hw + 26; y < cy + hw - 20; y += 52) {
    const gate = Math.abs(y - gateY) < C.gate / 2;
    const hp = gate ? C.gateHp : C.wallHp;
    const turret = !gate && face === 'out' && Math.abs(y - gateY) < C.gate / 2 + 52; // round turrets beside the gate
    w.rocks.push({ x: x + dx, y, R: 28, pts: Array(9).fill(1), hp, max: hp, style: skin === 'firewall' ? (gate ? 'firegate' : 'firewall') : gate ? 'gate' : 'castlewall', hue: 0, wall: true, turret: turret && !skin, face });
  }
}

// A waterfall across the river, with a band of rocks below it and a few gaps to aim for
function waterfall(w, x) {
  const cy = centerY(x + 200), hw = halfWidth(x + 200);
  w.rocks = w.rocks.filter(r => r.x < x - 200 || r.x > x + 500); // clear the drop zone
  w.falls.push({ x, done: false, mist: rand(0, 6) });
  const slots = Math.floor((hw * 2 - 60) / 115), gapA = Math.floor(rand(0, slots)), gapB = (gapA + 2 + Math.floor(rand(0, slots - 3))) % slots;
  for (let i = 0; i < slots; i++) {
    if (i === gapA || i === gapB || Math.random() < 0.25) continue; // gaps
    const R = rand(40, 54), y = cy - hw + 60 + i * 115 + rand(-12, 12);
    w.rocks.push({ x: x + rand(150, 240), y, R, pts: Array.from({ length: 9 }, () => rand(0.82, 1.1)), hp: 420, max: 420, style: 'waterfall', hue: Math.floor(rand(0, 5)), fallRock: true });
  }
}

/* ---------- every frame ---------- */
export function updateNewStages(run, dt, api) {
  updateStagesX(run, dt, api);
  updateBankers(run, dt, api);
  updateBalls(run, dt, api);
  updateReindeer(run, dt, api);
  updateVillains(run, dt, api);
  updateMissiles(run, dt, api);
  updateLaserCats(run, dt, api);
  updateKitties(run, dt, api);
  updateFalls(run, dt, api);
  updateRobots(run, dt, api);
  updateForemen(run, dt, api);
  updateMega(run, dt, api);
  updateZ(run, dt, api);
  updateGnomes(run, dt, api);
  updateTricks(run, dt, api);
  updateWaves(run, dt, api);
  updateCritters(run, dt);
  updateWalls(run, api);
}

/* ---------- Robo Canal: the giant robot ---------- */
function updateRobots(run, dt, api) {
  const boat = run.boat, R = H.robot, w = run.world;
  for (const r of w.robots) {
    r.step += dt;
    if (r.state === 'wait') { if (boat.x > r.x - 1400 && live(run)) { r.state = 'hunt'; r.x = boat.x + 900; r.y = boat.y; sfx.robot(r.x, r.y); api.narrate('robot'); } continue; }
    r.t += dt;
    if (r.state === 'leave') { r.x += (boat.vx + 260) * dt; if (r.t > R.life + 10) r.gone = true; continue; }
    if (r.t > R.life || !live(run)) { r.state = 'leave'; r.beam = null; continue; }
    // wade along ahead of the boat, keeping its distance
    const tx = boat.x + R.keep + Math.sin(r.t * 0.5) * 60, ty = boat.y + Math.sin(r.t * 0.7) * 160;
    r.x += ((tx - r.x) * 1.2 + boat.vx) * dt; r.y += (ty - r.y) * 1.2 * dt;
    r.y = Math.max(topBank(r.x) + 80, Math.min(bottomBank(r.x) - 80, r.y));
    // stomp: a shockwave ring spreading across the water
    r.stomp -= dt;
    if (r.stomp <= 0) { r.stomp = R.stompEvery * rand(0.85, 1.15); r.stompT = 0.3; w.waves.push({ x: r.x - 30, y: r.y, r: 20, hit: new Set() }); sfx.stomp(r.x, r.y); api.shake(0.2); }
    r.stompT = Math.max(0, (r.stompT || 0) - dt);
    // eye laser: aim (dashed line), then fire
    r.laser -= dt;
    if (!r.beam && r.laser <= 0) { r.beam = { state: 'charge', t: 0, target: outerTarget(boat) }; sfx.laserCharge(r.x, r.y); }
    if (r.beam) {
      const b = r.beam; b.t += dt; b.x = r.x + 16; b.y = r.y;
      if (b.state === 'charge') {
        b.target = { x: b.target.x + boat.vx * dt, y: b.target.y + boat.vy * dt };
        const a = Math.atan2(b.target.y - b.y, b.target.x - b.x); b.ex = b.x + Math.cos(a) * 1600; b.ey = b.y + Math.sin(a) * 1600;
        if (b.t >= R.charge) { b.state = 'fire'; b.t = 0; b.hit = false; sfx.laserZap(r.x, r.y); }
      } else {
        const exp = live(run) ? boat.exposed() : null; // only outer blocks: the hull shields the inside
        if (exp) for (const k of boat.blocks) {
          if (!exp.has(k)) continue;
          const p = boat.pos(k);
          if (segDist(p.x, p.y, b.x, b.y, b.ex, b.ey) > R.width + S * 0.4) continue;
          api.burn(k, R.dps * (PARTS[k.t].heat ?? 1) * dt, p, '#3df0ff'); b.hit = true;
        }
        if (b.t >= R.fire) { api.narrate('robotLaser', { hit: b.hit }); r.beam = null; r.laser = R.laserEvery * rand(0.85, 1.2); }
      }
    }
  }
  w.robots = w.robots.filter(r => !r.gone);
}

function updateWaves(run, dt, api) {
  const boat = run.boat, R = H.robot, w = run.world;
  for (const v of w.waves) {
    v.r += R.waveSpeed * dt;
    if (v.r > R.waveMax) { v.gone = true; continue; }
    if (!live(run)) continue;
    const exp = boat.exposed();
    let hitNow = false;
    for (const b of boat.blocks) {
      if (!exp.has(b) || v.hit.has(b)) continue;
      const p = boat.pos(b), d = Math.hypot(p.x - v.x, p.y - v.y);
      if (Math.abs(d - v.r) > 18) continue;
      v.hit.add(b); hitNow = true;
      api.hit(b, R.waveDamage * PARTS[b.t].impact, p, false);
    }
    if (hitNow && !v.counted) { v.counted = true; api.narrate('shockwave'); }
  }
  w.waves = w.waves.filter(v => !v.gone);
}

/* ---------- chill stages: otters and pandas just float along ---------- */
function updateCritters(run, dt) {
  const w = run.world;
  for (const c of w.critters) {
    c.bob += dt; c.a += c.spin * dt;
    c.x += stageValue(c.x, 'flow') * 0.35 * dt;
    if (!c.met && Math.abs(c.x - run.boat.x) < 300 && Math.abs(c.y - run.boat.y) < 300) { c.met = true; if (c.kind === 'otter') sfx.otter(c.x, c.y); else if (c.kind === 'duck') sfx.squeak(c.x, c.y); else if (c.kind === 'goldcat') sfx.meow(c.x, c.y); else if (c.kind === 'crew') sfx.squeak(c.x, c.y); else if (c.kind === 'gnometube' || c.kind === 'gnometan') sfx.elf(c.x, c.y); else if (c.kind === 'gnomecyber') sfx.robot(c.x, c.y); else sfx.panda(c.x, c.y); }
  }
}

/* ---------- Castle Breach: count it when you get through a wall ---------- */
function updateWalls(run, api) {
  const boat = run.boat;
  for (const wl of run.world.walls) {
    if (wl.passed || !live(run) || boat.x < wl.x + 110) continue; // past both layers of the wall
    wl.passed = true; api.toast('Breached the castle wall!'); api.narrate('breach'); sfx.stage();
  }
}

const live = run => !run.over && run.boat.blocks.length && !run.boat.lift;

// A random outer block of the boat (where shots aim)
function outerTarget(boat) {
  const exp = [...boat.exposed()];
  return exp.length ? boat.pos(exp[Math.floor(Math.random() * exp.length)]) : { x: boat.x, y: boat.y };
}

/* ---------- football throwers and elves (on the banks) ---------- */
function updateBankers(run, dt, api) {
  const boat = run.boat;
  for (const c of run.world.throwers) {
    c.arm = Math.max(0, c.arm - dt * 2.5); c.phase += dt * 6;
    if (!live(run)) continue;
    const C = c.kind === 'elf' ? H.elf : H.football;
    if (Math.abs(c.x - boat.x) > C.range || c.x < boat.x - 400) continue;
    c.aim = Math.atan2(boat.y - c.y, boat.x - c.x);
    c.cool -= dt;
    if (c.cool > 0) continue;
    c.cool = C.every * rand(0.85, 1.2); c.arm = 1;
    if (c.kind === 'elf') {
      lob(run, 'present', c.x, c.y, C.flight, C.damage, C.radius, C.spread,
        { color: PRESENT_COLORS[Math.floor(rand(0, 5))], coins: C.coins, v: Math.max(1, Math.round(stageValue(c.x, 'coinValue'))) });
      sfx.elf(c.x, c.y);
    } else {
      // throw where the boat will be when the ball gets there
      const tgt = outerTarget(boat), d = Math.hypot(tgt.x - c.x, tgt.y - c.y), tt = d / C.speed;
      const tx = tgt.x + boat.vx * tt, ty = tgt.y + boat.vy * tt, a = Math.atan2(ty - c.y, tx - c.x);
      run.world.balls.push({ x: c.x, y: c.y, vx: Math.cos(a) * C.speed, vy: Math.sin(a) * C.speed, life: C.life, spin: 0, skin: c.kind });
      if (c.kind === 'penguin') sfx.squawk(c.x, c.y); else if (c.kind === 'monkey') sfx.ook(c.x, c.y); else if (c.kind === 'ninja') sfx.hiyah(c.x, c.y); else if (c.kind === 'cowboy') sfx.yeehaw(c.x, c.y); else sfx.hut(c.x, c.y);
    }
  }
}

function updateBalls(run, dt, api) {
  const boat = run.boat, F = H.football, w = run.world;
  for (const b of w.balls) {
    b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt; b.spin += dt * 20;
    if (b.life <= 0) { b.gone = true; boomFx(run, b.x, b.y, b.skin === 'cowboy' ? 55 : 22, b.skin === 'cowboy' ? 'fire' : 'water'); (b.skin === 'cowboy' ? sfx.explosion : sfx.splash)(b.x, b.y); continue; }
    for (const r of w.rocks) if (!r.dead && (r.x - b.x) ** 2 + (r.y - b.y) ** 2 < (r.R + F.radius) ** 2) { b.gone = true; api.burst(b.x, b.y, '#8a4a1f', 6); break; }
    if (b.gone || !live(run)) continue;
    for (const k of boat.exposed()) { // thrown balls hit one outer block (plus 25% splash, see blast in engine.js)
      const p = boat.pos(k);
      if ((p.x - b.x) ** 2 + (p.y - b.y) ** 2 > (api.blockR + F.radius) ** 2) continue;
      const P = PARTS[k.t];
      api.blast([{ b: k, at: p, dmg: F.damage * P.impact * 1.6 }]);
      const n = Math.hypot(b.vx, b.vy) || 1;
      boat.applyImpulseAt(p.x, p.y, b.vx / n * F.push * boat.m * 0.5, b.vy / n * F.push * boat.m * 0.5);
      if (b.skin === 'cowboy') { boomFx(run, p.x, p.y, 62, 'fire'); sfx.explosion(p.x, p.y); } // dynamite
      else { api.burst(p.x, p.y, '#8a4a1f', 8); api.ring(p.x, p.y); sfx.footballHit(p.x, p.y); }
      api.narrate('football');
      b.gone = true; break;
    }
  }
  w.balls = w.balls.filter(b => !b.gone);
}

/* ---------- reindeer ---------- */
function updateReindeer(run, dt, api) {
  const boat = run.boat, R = H.reindeer, w = run.world;
  for (const d of w.reindeer) {
    d.bob += dt * 8;
    if (d.state === 'wait') {
      if (boat.x > d.x - 1300 && live(run)) {
        d.state = 'fly'; d.x = boat.x + rand(250, 550);
        d.y = (d.dir > 0 ? topBank(d.x) - 260 : bottomBank(d.x) + 260);
        if (d.skin === 'bee') sfx.buzz(d.x, d.y); else sfx.sleigh(d.x, d.y);
      }
      continue;
    }
    d.t += dt;
    d.x += boat.vx * dt * 0.95; d.y += d.dir * R.speed * dt;
    const over = d.y > topBank(d.x) && d.y < bottomBank(d.x);
    d.drop -= dt;
    if (over && d.drop <= 0 && live(run)) {
      d.drop = R.dropEvery;
      const v = Math.max(1, Math.round(stageValue(d.x, 'coinValue')));
      w.lobs.push({ kind: d.skin === 'bee' ? 'honey' : 'present', x0: d.x - 40, y0: d.y, tx: d.x - 40 + boat.vx * R.flight * 0.9, ty: d.y + rand(-20, 20), t: 0, dur: R.flight,
        dmg: R.damage, rad: R.radius, spin: rand(0, 6), color: PRESENT_COLORS[Math.floor(rand(0, 5))], coins: d.skin === 'bee' ? 0 : R.coins, v, drop: true });
    }
    if ((d.dir > 0 && d.y > bottomBank(d.x) + 400) || (d.dir < 0 && d.y < topBank(d.x) - 400) || d.t > 12) d.gone = true;
  }
  w.reindeer = w.reindeer.filter(d => !d.gone);
}

/* ---------- supervillain and homing missiles ---------- */
function jamCount(boat) {
  if (boat._jamN2 !== boat.blocks.length) { boat._jam2 = boat.blocks.reduce((t, b) => t + (PARTS[b.t].jam || 0), 0); boat._jamN2 = boat.blocks.length; }
  return boat._jam2;
}

// Maestro Filament throws whatever he has just printed. Every third one is a big one, aimed at the water ahead of you: it stays there (monsters.js)
function fling(run, v, l) {
  const boat = run.boat; v.made = v.made || 0; l.model = (v.made * 5 + v.tag) % MODELS.length; l.ci = (v.made + v.tag) % 6; l.big = v.made % 3 === 2; l.y0 = v.y - 50; l.x0 = v.x - 50; v.made++;
  if (l.big) { l.dur = 1.3; l.tx = boat.x + boat.vx * 1.3 + rand(330, 460); l.ty = Math.max(topBank(l.tx) + 90, Math.min(bottomBank(l.tx) - 90, boat.y + boat.vy * 1.3 + rand(-150, 150))); }
}
function updateVillains(run, dt, api) {
  const boat = run.boat, V = H.villain, w = run.world;
  for (const v of w.villains) {
    v.bob += dt;
    v.tag ??= Math.floor(rand(0, 60)); if (v.state === 'wait') { if (boat.x > v.x - 1300 && live(run)) { v.state = 'hunt'; if (w.villains.some(o => o !== v && o.state === 'hunt' && o.side === v.side)) v.side = -v.side; v.x = boat.x + 900; v.y = boat.y - 400; sfx.laugh(v.x, v.y); api.toast(`🦹 ${v.skin ? SUPERVILLAINS[v.skin].name : 'Lord Mwahaha'} appears!`); villainSay(v, 'intro'); } continue; }
    v.t += dt; v.fired = (v.fired ?? 9) + dt; updateTalk(v, dt);
    if ((v.shot || 0) > (v.shotSeen || 0)) { v.shotSeen = v.shot; if (v.state === 'hunt' || !v.byed) villainSay(v, 'ouch'); if (v.state !== 'hunt') v.byed = true; } // (cannonballs and pets)
    if (v.state === 'leave') { v.x += (boat.vx + 400) * dt; v.y -= 250 * dt; if (v.t > V.life + 8) v.gone = true; continue; }
    if (v.t > V.life || !live(run)) { v.state = 'leave'; sfx.laugh(v.x, v.y); if (!v.byed) villainSay(v, 'leave'); v.byed = true; continue; }
    // hover ahead and off to one side, swaying
    const tx = boat.x + 430 + Math.sin(v.t * 0.6) * 80, ty = boat.y + (v.side < 0 ? -128 + Math.cos(v.t * 0.9) * 46 : 230 + Math.cos(v.t * 0.9) * 86); // (nearer when it's on the upper side, so all of them stays in the picture)
    v.x += ((tx - v.x) * 1.8 + boat.vx) * dt; v.y += ((ty - v.y) * 1.8 + boat.vy) * dt;
    v.lean = Math.cos(v.t * 0.6) * 0.07; // tips a little into each swing
    if (!v.say && v.quiet <= 0) villainSay(v, 'taunt');
    v.cool -= dt;
    if (v.cool <= 0) {
      const SV = v.skin && SUPERVILLAINS[v.skin];
      v.cool = (SV ? SV.every : V.every) * rand(0.85, 1.15);
      if (SV && SV.shot !== 'missile') { // a lair villain's signature attack: arcs onto your outer blocks
        lob(run, SV.shot, v.x - 60, v.y - 70, 1.1, SV.dmg, SV.rad, 30); w.lobs[w.lobs.length - 1].by = v; if (SV.shot === 'print') fling(run, v, w.lobs[w.lobs.length - 1]);
        ({ ice: () => sfx.whistle?.(v.x, v.y), bolt: () => sfx.zap(v.x, v.y), tentacle: () => sfx.splash(v.x, v.y) }[SV.shot] || (() => sfx.whistle?.(v.x, v.y)))();
      } else {
        const a = Math.atan2(boat.y - v.y, boat.x - v.x) + rand(-0.8, 0.8);
        w.missiles.push({ x: v.x - 50, y: v.y - 60, a, life: V.missileLife, trail: [], skin: v.skin, by: v });
        sfx.missile(v.x, v.y);
      }
      v.fired = 0; if (Math.random() < 0.6) villainSay(v, 'fire');
      if (Math.random() < 0.3) sfx.laugh(v.x, v.y);
    }
  }
  w.villains = w.villains.filter(v => !v.gone);
}

function explode(run, x, y, api, hitBoat) {
  const boat = run.boat, V = H.villain;
  let hits = 0;
  if (hitBoat && live(run)) { // full damage to every exposed block in the blast, then 25% splash (blast in engine.js)
    const list = [];
    for (const b of boat.exposed()) {
      const p = boat.pos(b), d = Math.hypot(p.x - x, p.y - y);
      if (d > V.radius + S * 0.4) continue;
      list.push({ b, at: p, dmg: V.damage * (PARTS[b.t].splash ?? 1) }); hits++;
    }
    if (list.length) api.blast(list);
  }
  boomFx(run, x, y, V.radius * 1.15, 'fire');
  if (hits) api.shake(0.35);
  sfx.explosion(x, y);
  return hits;
}

function updateMissiles(run, dt, api) {
  const boat = run.boat, V = H.villain, w = run.world;
  const jam = live(run) ? jamCount(boat) : 0, turn = V.turn * Math.max(0, 1 - jam * V.jamPer);
  for (const m of w.missiles) {
    m.life -= dt;
    if (live(run)) { // steer toward the boat, limited by the turn rate (jammers make it weaker)
      const want = Math.atan2(boat.y - m.y, boat.x - m.x);
      let d = Math.atan2(Math.sin(want - m.a), Math.cos(want - m.a));
      m.a += Math.max(-turn * dt, Math.min(turn * dt, d));
    }
    m.x += (Math.cos(m.a) * V.missileSpeed + boat.vx * 0.6) * dt; m.y += (Math.sin(m.a) * V.missileSpeed + boat.vy * 0.3) * dt;
    m.trail.push({ x: m.x, y: m.y }); if (m.trail.length > 14) m.trail.shift();
    if (m.life <= 0) { m.gone = true; api.burst(m.x, m.y, '#cccccc', 6); api.narrate('missile', { hit: false, jammed: jam > 0 }); continue; }
    const rock = w.rocks.find(r => !r.dead && (r.x - m.x) ** 2 + (r.y - m.y) ** 2 < (r.R + 8) ** 2);
    if (rock) { m.gone = true; explode(run, m.x, m.y, api, false); api.damageRock(rock, 60); api.narrate('missile', { hit: false, rock: true }); continue; }
    if (!live(run)) continue;
    for (const b of boat.blocks) {
      const p = boat.pos(b);
      if ((p.x - m.x) ** 2 + (p.y - m.y) ** 2 < (api.blockR + 8) ** 2) { m.gone = true; explode(run, m.x, m.y, api, true); if (m.by && Math.random() < 0.5) villainSay(m.by, 'hit'); api.narrate('missile', { hit: true }); break; }
    }
  }
  w.missiles = w.missiles.filter(m => !m.gone);
}

/* ---------- laser cats ---------- */
// distance from point p to segment a-b
function segDist(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l));
  return Math.hypot(px - ax - dx * t, py - ay - dy * t);
}

function updateLaserCats(run, dt, api) {
  const boat = run.boat, L = H.laserCat;
  for (const c of run.world.lasercats) {
    c.phase += dt;
    if (c.state === 'idle') {
      if (!live(run) || Math.abs(c.x - boat.x) > L.range || c.x < boat.x - 400) continue;
      c.cool -= dt;
      if (c.cool <= 0) { c.state = 'charge'; c.t = 0; c.target = outerTarget(boat); sfx.laserCharge(c.x, c.y); }
      continue;
    }
    c.t += dt;
    if (c.state === 'charge') {
      // the aim follows the boat while charging, then locks
      const tg = { x: c.target.x + boat.vx * dt, y: c.target.y + boat.vy * dt }; c.target = tg;
      const ey = c.y - (c.eye || 0), a = Math.atan2(tg.y - ey, tg.x - c.x);
      c.ex = c.x + Math.cos(a) * 1500; c.ey = ey + Math.sin(a) * 1500;
      if (c.t >= L.charge) { c.state = 'fire'; c.t = 0; c.hitAny = false; sfx.laserZap(c.x, c.y); }
      continue;
    }
    // firing: outer blocks on the beam take damage (the hull shields the inside; heat-proof blocks shrug it off)
    const exp = live(run) ? boat.exposed() : null;
    if (exp) for (const b of boat.blocks) {
      if (!exp.has(b)) continue;
      const p = boat.pos(b);
      if (segDist(p.x, p.y, c.x, c.y - (c.eye || 0), c.ex, c.ey) > L.width + S * 0.4) continue;
      api.burn(b, L.dps * (PARTS[b.t].heat ?? 1) * dt, p, '#ff2a6a'); c.hitAny = true;
    }
    if (c.t >= L.fire) { c.state = 'idle'; c.cool = L.every * rand(0.85, 1.2); api.narrate('laser', { hit: c.hitAny }); }
  }
}

/* ---------- jetpack kitties (a bonus: they leave coins) ---------- */
function updateKitties(run, dt, api) {
  const boat = run.boat, K = H.kitty, w = run.world;
  for (const k of w.kitties) {
    k.phase += dt * 10;
    if (k.state === 'wait') {
      if (boat.x > k.x - 1200 && live(run)) {
        k.state = 'fly'; k.x = boat.x + rand(300, 600); k.y = k.dir > 0 ? topBank(k.x) - 200 : bottomBank(k.x) + 200;
        sfx.meow(k.x, k.y); api.narrate('kitty');
      }
      continue;
    }
    const step = K.speed * dt;
    k.x += boat.vx * dt * 0.9 + step * 0.35; k.y += k.dir * step; k.dist += step; k.t += dt;
    if (k.dist > K.coinEvery && k.y > topBank(k.x) + 30 && k.y < bottomBank(k.x) - 30) {
      k.dist = 0; api.coins(k.x, k.y, 1, Math.max(1, Math.round(stageValue(k.x, 'coinValue'))));
    }
    if (k.t > 8) k.gone = true;
  }
  w.kitties = w.kitties.filter(k => !k.gone);
}

/* ---------- waterfalls ---------- */
function updateFalls(run, dt, api) {
  const boat = run.boat, Wf = H.waterfall;
  if (boat.fall) {
    const f = boat.fall; f.t += dt;
    if (f.t >= Wf.fall) land(run, api);
  }
  if (!live(run) || boat.fall) return;
  for (const f of run.world.falls) {
    if (f.done || boat.x < f.x) continue;
    f.done = true;
    boat.fall = { t: 0, f };
    boat.vx += 140; // the falling water throws the boat forward
    sfx.waterfall(f.x, boat.y);
    api.narrate('fallStart');
  }
}

function land(run, api) {
  const boat = run.boat, Wf = H.waterfall;
  boat.fall = null;
  let broke = 0, onRock = 0;
  for (const b of boat.blocks) {
    const p = boat.pos(b), P = PARTS[b.t];
    const r = run.world.rocks.find(r => !r.dead && (r.x - p.x) ** 2 + (r.y - p.y) ** 2 < (r.R + S * 0.45) ** 2);
    if (!r) continue;
    onRock++;
    const dmg = Wf.damage * P.impact * (P.drop ?? 1);
    if (b.hp > 0 && b.hp - dmg <= 0) broke++;
    api.hit(b, dmg, p, false);
  }
  api.burst(boat.x, boat.y, '#dff3ff', 24, true); api.ring(boat.x, boat.y);
  api.shake(onRock ? 0.5 : 0.2);
  sfx.splash(boat.x, boat.y); if (onRock) sfx.boulderLand(boat.x, boat.y, true);
  api.narrate('waterfall', { broke, onRock });
  if (onRock) api.toast(broke ? `Crashed onto the rocks! ${broke} block${broke > 1 ? 's' : ''} smashed` : 'Bounced off the rocks!');
  else api.toast('Clean landing!');
}
