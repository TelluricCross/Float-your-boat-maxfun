// Active blocks: buttons you press during a run. Each active type on the boat gets one button
// (keys 1-3, Space = the first). Cooldowns start when you use it. If every block of a type breaks
// off, its button goes dark. Automatic ones (the cannon) fire by themselves and show an AUTO dial instead.
//   cannon   AUTOMATIC: every 5 s, a spread from every cannon at the nearest obstacle ahead of where you're heading
//            (rocks, walls, logs, ships, monsters, bank shooters; never otters, pandas, ducks or kitties)
//   booster  burst of speed downstream, plus sideways if you're steering
//   bubble   nothing can hurt the boat for a moment (see engine.js hit/burn/touch)
//   spring   the boat hops: no collisions while it's in the air, boarders fall off
//   horn     scares off monsters and boarders nearby, pushes ships away, stuns bank shooters
//   repair   each bench patches up the blocks around it
//   lumber   hurls 20 wood blocks downstream in a wide spread; they smash what they hit (see engine.js api.launch)
import { PARTS, ACTIVES, S, HAZARDS } from '../config.js';
import { $ } from '../util.js';
import { currentAt, stageValue } from '../world/river.js';
import { sfx } from '../audio/sound.js';
import { drawBlock } from '../art.js';
import { bumpStat } from './narrator.js';
import { funBalls, funCannonCd, funDeckCannon, bossTargets, shootBoss } from './maxfun.js';
import { megaTargets } from './mega-hazards.js';
import { zTargets } from './new-stages.js';
let cur = null; // the run (Max Fun upgrades change the cannon)

const KEYS = { Digit1: 0, Digit2: 1, Digit3: 2, Numpad1: 0, Numpad2: 1, Numpad3: 2, Space: 0 };
let queue = [], keyHandler = null;

export function initActives(run) {
  cur = run;
  const have = new Set(run.boat.blocks.map(b => PARTS[b.t].active));
  if (funDeckCannon(run)) have.add('cannon'); // Max Fun upgrade: a cannon fires from the core
  // always in the same order, buttons you press first (booster, bubble, spring, horn, repair), then automatic ones (cannon)
  const types = [...Object.keys(ACTIVES).filter(t => have.has(t) && !ACTIVES[t].auto), ...Object.keys(ACTIVES).filter(t => have.has(t) && ACTIVES[t].auto)];
  run.act = { types, cd: Object.fromEntries(types.map(t => [t, 0])), shots: [], bubble: 0, used: 0 };
  for (const b of run.boat.blocks) b.mine = true;
  queue = [];
  const box = $('acts');
  const copies = t => run.boat.blocks.filter(b => PARTS[b.t].active === t).length;
  box.innerHTML = types.map((t, i) => `<button class="actb${ACTIVES[t].auto ? ' auto' : ''}" data-i="${i}" aria-label="${PARTS[t].name}${ACTIVES[t].auto ? ' (fires by itself)' : ''}">
      <canvas class="ico" width="48" height="48"></canvas><span class="cd"></span><span class="key">${ACTIVES[t].auto ? 'AUTO' : i + 1}</span>${copies(t) > 1 ? `<span class="stack">×${copies(t)}</span>` : ''}</button>`).join('');
  box.style.setProperty('--n', types.length); // the buttons shrink to fit between the HUD and End run (styles.css)
  box.querySelectorAll('.actb').forEach((b, i) => {
    const g = b.querySelector('canvas').getContext('2d'); drawBlock(g, types[i], 6, 6, 36, 1, 0);
    const fire = e => { e.preventDefault(); if (!ACTIVES[types[i]].auto) queue.push(i); };
    b.addEventListener('pointerdown', fire);
    b.addEventListener('contextmenu', e => e.preventDefault());
  });
  box.hidden = !types.length;
  if (keyHandler) removeEventListener('keydown', keyHandler);
  keyHandler = e => { if (e.code in KEYS && !e.repeat && run.act && !run.over) { queue.push(KEYS[e.code]); if (e.code === 'Space') e.preventDefault(); } };
  addEventListener('keydown', keyHandler);
}

export function hideActives() {
  $('acts').hidden = true; $('acts').innerHTML = '';
  if (keyHandler) { removeEventListener('keydown', keyHandler); keyHandler = null; }
}

// blocksOf: every block of an active type, shiny versions included
const blocksOf = (boat, t) => { const l = boat.blocks.filter(b => PARTS[b.t].active === t); if (t === 'cannon' && cur && funDeckCannon(cur)) { const c = boat.core(); if (c && !l.includes(c)) l.push(c); } return l; };
// More copies of the same active block = a stronger block. Per extra copy (STACK):
//   every button block recharges 20% faster (up to twice as fast); the cannon recharges 10% faster (each cannon also fires its own volley)
//   booster +35% push, bubble +40% health and +20% time, tow magnet +30% reach, foghorn +25% range and +1 s stun,
//   repair bench +5 blocks, lumber launcher +10 wood
export const STACK = { cd: 0.2, cannonCd: 0.1, booster: 0.35, bubbleHp: 0.4, bubbleTime: 0.2, reach: 0.3, horn: 0.25, stun: 1, repair: 5, lumber: 10 };
const more = (n, per) => 1 + per * (n - 1);
const cdFor = (t, n) => ACTIVES[t].auto ? (t === 'cannon' && cur ? Math.max(1.2, funCannonCd(cur) / more(n, STACK.cannonCd)) : ACTIVES[t].cd) : ACTIVES[t].cd / Math.min(2, more(n, STACK.cd)); // more copies = a little faster (the cannon instead fires a bigger volley)

export function updateActives(run, dt, api, input) {
  const A = run.act, boat = run.boat;
  if (!A) return;
  if (A.bubble > 0) A.bubble -= dt;
  if (!(A.bubble > 0)) A.shieldHp = null; // the Bubble shield's health pool only lives as long as its bubble
  if (boat.hop) { boat.hop.t += dt; if (boat.hop.t >= boat.hop.dur) { boat.hop = null; api.burst(boat.x, boat.y, '#ffffff', 10); sfx.splash(boat.x, boat.y); } }
  for (const t of A.types) if (A.cd[t] > 0) A.cd[t] -= dt;
  const live = !run.over && boat.blocks.length;
  while (queue.length) {
    const t = A.types[queue.shift()];
    if (!t || ACTIVES[t].auto || !live || A.cd[t] > 0 || boat.lift || boat.fall) continue;
    const own = blocksOf(boat, t);
    if (!own.length) continue;
    if (USE[t](run, own, api, input) === false) continue;
    A.cd[t] = cdFor(t, own.length); A.used++;
    bumpStat('activesUsed');
  }
  // automatic actives fire as soon as they're ready and have something to shoot at
  if (live && !boat.lift && !boat.fall) for (const t of A.types) {
    if (!ACTIVES[t].auto || A.cd[t] > 0) continue;
    const own = blocksOf(boat, t);
    if (own.length && USE[t](run, own, api, input) !== false) A.cd[t] = cdFor(t, own.length);
  }
  updateShots(run, dt, api);
  // buttons: cooldown sweep, and dark when that block type has broken off
  const box = $('acts');
  if (box && !box.hidden) A.types.forEach((t, i) => {
    const b = box.children[i]; if (!b) return;
    const n = live ? blocksOf(boat, t).length : 0, f = n ? Math.max(0, A.cd[t]) / cdFor(t, n) : 1;
    b.style.setProperty('--cd', (f * 360).toFixed(0) + 'deg');
    b.classList.toggle('ready', n > 0 && f <= 0);
    b.classList.toggle('gone', !n);
  });
}

// Every hittable thing for cannonballs: { x, y, r, hit(dmg) }
export function targets(run, api) {
  const w = run.world, out = [];
  for (const r of w.rocks) if (!r.dead && !r.planet && !r.solid) out.push({ x: r.x, y: r.y, r: r.R, rock: r });
  out.push(...megaTargets(w), ...zTargets(w));
  for (const ps of w.pirates) for (const b of ps.blocks) { const p = ps.pos(b); out.push({ x: p.x, y: p.y, r: S * 0.6, ship: ps, block: b }); }
  for (const m of w.mosasaurs) if (m.state !== 'wait' && m.state !== 'dive') out.push({ x: m.x, y: m.y, r: 22 * (HAZARDS.mosasaur.size || 1), mosa: m });
  // (dragons fly high overhead: cannonballs pass under them)
  for (const [k, list] of [['robot', w.robots], ['villain', w.villains], ['ufo', w.ufos], ['deer', w.reindeer], ['foreman', w.foremen]])
    for (const m of list) if (m.state !== 'wait' && m.state !== 'leave') out.push({ x: m.x, y: m.y, r: k === 'robot' ? 90 : k === 'dragon' ? 45 * (HAZARDS.dragon.size || 1) : 60, flyer: m, k });
  for (const l of w.logs) if (!l.dead) out.push({ x: l.x, y: l.y, r: Math.max(l.rad, (l.len || 0) / 2), log: l });
  out.push(...bossTargets(run));
  for (const [k, list] of [['catapults', w.catapults], ['throwers', w.throwers], ['lasercats', w.lasercats]])
    for (const c of list) if (!c.dead) out.push({ x: c.x, y: c.y, r: 40 * (c.k || 1), bank: c, list: k });
  return out;
}

const USE = {
  lumber(run, own, api) {
    const boat = run.boat, L = { ...ACTIVES.lumber, n: ACTIVES.lumber.n + STACK.lumber * (own.length - 1) };
    // aim down the river (the way the current flows here), from just past the front of the boat
    const c = currentAt(boat.x, boat.y, run.world.active), cs = Math.hypot(c.x, c.y) || 1, base = Math.atan2(c.y / cs, c.x / cs);
    const front = boat.blocks.reduce((m, b) => { const p = boat.pos(b), d = (p.x - boat.x) * c.x / cs + (p.y - boat.y) * c.y / cs; return Math.max(m, d); }, 0) + S * 1.6;
    for (let i = 0; i < L.n; i++) {
      const a = base + (i / (L.n - 1) - 0.5) * 2 * L.spread + (Math.random() - 0.5) * 0.06;
      const sp = L.speed * (0.8 + Math.random() * 0.4), off = front + (i % 3) * S * 0.9;
      const x = boat.x + Math.cos(a) * off, y = boat.y + Math.sin(a) * off;
      api.launch('wood', x, y, boat.vx * 0.5 + Math.cos(a) * sp, boat.vy * 0.5 + Math.sin(a) * sp, a, L.fly * (0.85 + Math.random() * 0.3));
    }
    for (const b of own) { const p = boat.pos(b); api.burst(p.x, p.y, '#d39a5c', 12, true); api.ring(p.x, p.y); }
    sfx.lumber(boat.x, boat.y);
    run.shake = Math.max(run.shake, 0.18);
    bumpStat('lumberShots');
  },
  cannon(run, own, api) {
    const boat = run.boat, C = ACTIVES.cannon, all = targets(run, api);
    // aim along the way the boat is actually moving (or the way it points, when it's barely moving)
    const sp = Math.hypot(boat.vx, boat.vy);
    const fx = sp > 40 ? boat.vx / sp : Math.cos(boat.a), fy = sp > 40 ? boat.vy / sp : Math.sin(boat.a);
    let best = null, bd = Infinity;
    for (const o of all) {
      const dx = o.x - boat.x, dy = o.y - boat.y, d = Math.hypot(dx, dy);
      if (d > C.range || d < 30 || (dx * fx + dy * fy) / d < 0.5) continue; // within about 60° of where you're heading
      if (d < bd) { bd = d; best = o; }
    }
    if (!best) return false; // nothing ahead: stay loaded
    for (const b of own) {
      const p = boat.pos(b), base = Math.atan2(best.y - p.y, best.x - p.x);
      const balls = funBalls(run);
      for (let i = 0; i < balls; i++) {
        const a = base + (i - (balls - 1) / 2) * C.spread;
        run.act.shots.push({ x: p.x, y: p.y, vx: Math.cos(a) * C.speed + boat.vx, vy: Math.sin(a) * C.speed + boat.vy, life: C.range / C.speed });
      }
      const ux = Math.cos(base), uy = Math.sin(base);
      api.burst(p.x + ux * 14, p.y + uy * 14, '#cfcfcf', 8); api.burst(p.x + ux * 14, p.y + uy * 14, '#ffb340', 6);
    }
    sfx.cannon(boat.x, boat.y);
    run.shake = Math.max(run.shake, 0.15);
    bumpStat('volleys');
  },
  booster(run, own, api, input) {
    const boat = run.boat, B = ACTIVES.booster, k = more(own.length, STACK.booster);
    const c = currentAt(boat.x, boat.y, run.world.active), cs = Math.hypot(c.x, c.y) || 1;
    const ux = c.x / cs, uy = c.y / cs, steer = (input.down ? 1 : 0) - (input.up ? 1 : 0);
    boat.vx += (ux * B.speed - uy * steer * B.side) * k; boat.vy += (uy * B.speed + ux * steer * B.side) * k;
    for (const b of own) { const p = boat.pos(b); api.burst(p.x - ux * 16, p.y - uy * 16, '#ff9a2e', 10, true); }
    sfx.boost(boat.x, boat.y);
    for (const u of run.world.ufos) if (u.lock) u.lock = 0; // shoot out of a tractor beam's lock
  },
  // a solid bubble: obstacles bounce off it (engine.js shieldCollide) and it soaks up damage until it pops or runs out of time
  bubble(run, own) {
    run.act.bubble = ACTIVES.bubble.time * more(own.length, STACK.bubbleTime); run.act.shieldHp = ACTIVES.bubble.hp * more(own.length, STACK.bubbleHp); run.act.shieldMax = run.act.shieldHp;
    sfx.bubble(run.boat.x, run.boat.y);
  },
  // Tow magnet (it took the old spring's slot): every coin and sponsor box within reach flies to the boat
  spring(run, own, api) {
    const boat = run.boat, T = ACTIVES.spring, R = T.reach * more(own.length, STACK.reach), F = run.fun;
    let n = 0;
    for (const c of run.world.coins) if (!c.taken && (c.x - boat.x) ** 2 + (c.y - boat.y) ** 2 < R * R) { c.tow = true; n++; }
    if (F) for (const bx of F.boxes) if ((bx.x - boat.x) ** 2 + (bx.y - boat.y) ** 2 < R * R) { bx.tow = true; bx.t = Math.max(bx.t, 1); n++; }
    for (let i = 0; i < 3; i++) setTimeout(() => api.ring(boat.x, boat.y), i * 110);
    run.fx.push({ k: 'honk', x: boat.x, y: boat.y, r: 30, max: 520, life: 0.6 });
    sfx.magnet ? sfx.magnet(boat.x, boat.y) : sfx.coin(4);
    api.toast(n ? `🧲 Tow magnet! ${n} coin${n === 1 ? '' : 's'} incoming` : '🧲 Nothing to pull in yet');
  },
  horn(run, own, api) {
    const boat = run.boat, H = { ...ACTIVES.horn, stun: ACTIVES.horn.stun + STACK.stun * (own.length - 1) }, R = H.range * more(own.length, STACK.horn), w = run.world;
    const near = o => (o.x - boat.x) ** 2 + (o.y - boat.y) ** 2 < R * R;
    let scared = 0;
    for (const m of w.mosasaurs) if (near(m) && m.state !== 'wait' && m.state !== 'dive') { m.state = 'retreat'; m.timer = H.stun; scared++; }
    for (const v of w.boarders) { v.gone = true; api.burst(v.x, v.y, '#f2e3c0', 6); scared++; }
    for (const ps of w.pirates) if (near(ps)) {
      const dx = ps.x - boat.x, dy = ps.y - boat.y, d = Math.hypot(dx, dy) || 1;
      ps.vx += dx / d * 220; ps.vy += dy / d * 220; scared++;
    }
    for (const c of [...w.catapults, ...w.throwers, ...w.lasercats]) if (near(c)) { c.cool = Math.max(c.cool || 0, H.stun); if (c.state === 'charge' || c.state === 'fire') c.state = 'idle'; scared++; }
    for (const f of w.foremen) if (near(f) && f.state === 'walk') { f.cool += H.stun; f.arm = 0; scared++; }
    for (const r of w.robots) if (near(r) && r.state === 'hunt') { r.stomp += H.stun; r.laser += H.stun; r.beam = null; scared++; }
    for (const v of w.villains) if (near(v) && v.state === 'hunt') { v.cool += H.stun; scared++; }
    for (const u of w.ufos) if (near(u) && u.state === 'hunt') { u.lock = 0; u.rest = H.stun; scared++; }
    for (const d of w.dragons) if (near(d) && d.state === 'hunt') { d.cool += H.stun; scared++; }
    for (const k of w.critters) if (near(k)) k.wave = 2; // the otters and pandas wave back
    for (let i = 0; i < 3; i++) setTimeout(() => api.ring(boat.x, boat.y), i * 120);
    run.fx.push({ k: 'honk', x: boat.x, y: boat.y, r: 30, max: R, life: 0.7 });
    sfx.horn(boat.x, boat.y);
    if (scared) bumpStat('honked', scared);
  },
  // fully repairs n random damaged blocks anywhere on the boat (+more per extra bench)
  repair(run, own, api) {
    const boat = run.boat, P = ACTIVES.repair, n = P.n + STACK.repair * (own.length - 1);
    const hurt = boat.blocks.filter(b => b.hp < b.max);
    for (let i = hurt.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [hurt[i], hurt[j]] = [hurt[j], hurt[i]]; }
    let healed = 0;
    for (const b of hurt.slice(0, n)) { b.hp = b.max; healed++; const p = boat.pos(b); api.burst(p.x, p.y, '#6fe36f', 5); }
    sfx.repair(boat.x, boat.y);
    if (!healed) api.toast('Nothing to repair yet');
    else bumpStat('repaired', healed);
  },
};

function updateShots(run, dt, api) {
  const A = run.act, C = ACTIVES.cannon;
  if (!A.shots.length) return;
  const all = targets(run, api);
  for (const s of A.shots) {
    s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt;
    if (s.life <= 0) { s.gone = true; api.burst(s.x, s.y, '#bfe6ff', 6); sfx.splash(s.x, s.y); continue; }
    const o = all.find(o => (o.x - s.x) ** 2 + (o.y - s.y) ** 2 < (o.r + 6) ** 2);
    if (!o) continue;
    s.gone = true;
    api.burst(s.x, s.y, '#ff9a2e', 10, true); api.burst(s.x, s.y, '#4a4a4a', 6); api.ring(s.x, s.y);
    sfx.boom(s.x, s.y);
    hitTarget(run, o, api, 1, s.x, s.y);
  }
  A.shots = A.shots.filter(s => !s.gone);
}


// One hit on a target (a cannonball, or a pet's bonk). power scales the damage (1 = a cannonball).
// Monsters and flyers need a few hits; power below 1 counts as part of a hit.
export function hitTarget(run, o, api, power, x, y) {
  const C = ACTIVES.cannon, coinV = Math.max(1, Math.round(stageValue(x, 'coinValue')));
  if (o.boss || o.minion) { if (o.minion || Math.random() < power) shootBoss(run, o, api); }
  else if (o.rock) api.damageRock(o.rock, C.rock * power);
  else if (o.log) { o.log.hp -= C.log * power; if (o.log.hp <= 0 && !o.log.dead) { o.log.dead = true; api.burst(o.x, o.y, '#8a5a2b', 14, true); sfx.crumble('wood', o.x, o.y); } }
  else if (o.ship) { for (const b of o.ship.blocks) { const p = o.ship.pos(b); if ((p.x - x) ** 2 + (p.y - y) ** 2 < (S * 1.6) ** 2) api.hit(b, C.dmg * power, p, false); } }
  else if (o.mosa) { o.mosa.hp -= C.monster * power; o.mosa.flash = 0.2; }
  else if (o.flyer) {
    const m = o.flyer; m.shot = (m.shot || 0) + power; m.flash = 0.2;
    const need = o.k === 'deer' ? 1 : o.k === 'robot' ? 6 : (m.need || 3);
    if (m.shot >= need && m.state !== 'leave' && !m.gone) {
      if (o.k === 'deer') m.gone = true; else { m.state = 'leave'; m.beam = o.k === 'ufo' ? false : null; m.t = Math.max(m.t || 0, 999); }
      api.burst(m.x, m.y, '#ffd65a', 18, true); api.coins(m.x, m.y, o.k === 'robot' ? 12 : 5, coinV);
      api.toast(o.k === 'starship' ? 'Shot down!' : o.k === 'robot' ? 'Robot knocked out!' : o.k === 'deer' ? 'Sleigh down!' : o.k === 'foreman' ? 'The Foreman storms off on his break!' : 'Sent packing!');
      bumpStat('shotDown');
    }
  } else if (o.bank) {
    if (o.bank.dead) return;
    o.bank.hits = (o.bank.hits || 0) + power;
    if (o.bank.hits < 1) return;
    o.bank.dead = true; run.world[o.list] = run.world[o.list].filter(c => !c.dead);
    api.burst(o.x, o.y, '#8a5a2b', 14, true); api.coins(o.x, o.y, 3, coinV); bumpStat('shotDown');
  }
}

// Drawn on top of the boat: cannonballs, the bubble, the horn's rings
export function drawActives(g, run) {
  const A = run.act, boat = run.boat;
  if (!A) return;
  for (const s of A.shots) {
    g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.arc(s.x + 4, s.y + 6, 6, 0, 7); g.fill();
    g.fillStyle = '#26282c'; g.beginPath(); g.arc(s.x, s.y, 6.5, 0, 7); g.fill();
    g.fillStyle = '#7a7f88'; g.beginPath(); g.arc(s.x - 2, s.y - 2, 2, 0, 7); g.fill();
  }
  if (A.bubble > 0 && boat.blocks.length) {
    const r = boat.blocks.reduce((m, b) => Math.max(m, Math.hypot(b.lx, b.ly)), 0) + S * 1.4;
    const a = Math.min(1, A.bubble * 3) * (0.85 + 0.15 * Math.sin(run.t * 20));
    g.save(); g.globalAlpha = a;
    const gr = g.createRadialGradient(boat.x, boat.y, r * 0.6, boat.x, boat.y, r);
    gr.addColorStop(0, 'rgba(120,220,255,0)'); gr.addColorStop(0.85, 'rgba(120,220,255,.25)'); gr.addColorStop(1, 'rgba(200,245,255,.8)');
    g.fillStyle = gr; g.beginPath(); g.arc(boat.x, boat.y, r, 0, 7); g.fill();
    g.strokeStyle = 'rgba(230,250,255,.9)'; g.lineWidth = 3; g.beginPath(); g.arc(boat.x, boat.y, r, 0, 7); g.stroke();
    if (A.shieldHp != null && A.shieldMax) { const f = Math.max(0, A.shieldHp / A.shieldMax); g.strokeStyle = f > 0.35 ? '#7ff0ff' : '#ff8a8a'; g.lineWidth = 6; g.beginPath(); g.arc(boat.x, boat.y, r + 6, -Math.PI / 2, -Math.PI / 2 + f * Math.PI * 2); g.stroke(); } // health left
    g.restore();
  }
  for (const f of run.fx) if (f.k === 'honk') {
    const k = 1 - f.life / 0.7;
    g.strokeStyle = `rgba(255,236,170,${(1 - k) * 0.7})`; g.lineWidth = 6;
    for (const m of [1, 0.7, 0.4]) { g.beginPath(); g.arc(f.x, f.y, f.max * k * m, 0, 7); g.stroke(); }
  }
}
