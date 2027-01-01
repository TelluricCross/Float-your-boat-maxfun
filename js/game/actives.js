// Active blocks: buttons you press during a run. Each active type on the boat gets one button
// (keys 1-3, Space = the first). Cooldowns start when you use it. If every block of a type breaks
// off, its button goes dark. Automatic ones (the cannon) fire by themselves and show an AUTO dial instead.
//   cannon   AUTOMATIC: every 5 s, a spread from every cannon at the nearest obstacle ahead of where you're heading
//            (rocks, walls, logs, ships, monsters, bank shooters; never otters, pandas, ducks or kitties)
//   booster  burst of speed downstream, plus sideways if you're steering; the thrust lasts 2 s and smashes rocks and logs
//   bubble   nothing can hurt the boat for a moment (see engine.js hit/burn/touch)
//   spring   the boat hops: no collisions while it's in the air, boarders fall off
//   horn     (Ghost Horn) summons a ghost pirate fleet for 15 s: phases through rocks, fires piercing ghost cannonballs (more horns = more ships, same recharge)
//   repair   each bench patches up the blocks around it
//   lumber   hurls 20 wood blocks downstream in a wide spread; they smash what they hit (see engine.js api.launch)
import { boomFx } from './explosions.js';
import { PARTS, ACTIVES, S, HAZARDS } from '../config.js';
import { Vessel } from './vessel.js';
import { centerY, halfWidth } from '../world/river.js';
import { $ } from '../util.js';
import { boatTier } from '../save.js';
import { currentAt, stageValue } from '../world/river.js';
import { sfx } from '../audio/sound.js';
import { drawBlock } from '../art.js';
import { bumpStat } from './narrator.js';
import { autoSwitchHome } from '../ui/hudlayout.js';
import { funBalls, funCannonCd, funDeckCannon, bossTargets, shootBoss, funCdMul, funLoan } from './maxfun.js';
import { megaTargets } from './mega-hazards.js';
import { zTargets } from './new-stages.js';
import { trickTargets } from './tricks.js';
let cur = null; // the run (Max Fun upgrades change the cannon)

const KEYS = { Digit1: 0, Digit2: 1, Digit3: 2, Numpad1: 0, Numpad2: 1, Numpad3: 2, Space: 0 };
let queue = [], keyHandler = null;
const hasClicker = run => !!run.cons?.autoclick || run.boat.blocks.some(b => b.t === 'autoclicker');

export function initActives(run) {
  cur = run;
  const have = new Set(run.boat.blocks.map(b => PARTS[b.t].active));
  if (funDeckCannon(run)) have.add('cannon'); // Max Fun upgrade: a cannon fires from the core
  if (funLoan(run)) have.add(funLoan(run)); // ⭐ rare upgrade: a borrowed active block, working from the core
  // always in the same order, buttons you press first (booster, bubble, spring, horn, repair), then automatic ones (cannon)
  const types = [...Object.keys(ACTIVES).filter(t => have.has(t) && !ACTIVES[t].auto), ...Object.keys(ACTIVES).filter(t => have.has(t) && ACTIVES[t].auto)];
  // (rebuilt mid-run when a block kind joins or leaves, e.g. a ⭐ borrowed block: the others keep their cooldowns)
  const old = run.act, cd = Object.fromEntries(types.map(t => [t, old?.cd?.[t] ?? 0]));
  const loan = funLoan(run), hold = loan && old && !old.types.includes(loan) && !ACTIVES[loan].auto ? { [loan]: 5 } : {}; // the Auto Clicker leaves a new borrowed block for you to press for 5 s
  run.act = old ? { ...old, types, cd, hold } : { types, cd, hold, shots: [], bubble: 0, used: 0 };
  for (const b of run.boat.blocks) b.mine = true;
  queue = [];
  document.querySelectorAll('.autotog').forEach(x => x.remove()); // (rebuilt below)
  const box = $('acts');
  const copies = t => run.boat.blocks.filter(b => PARTS[b.t].active === t).length;
  box.innerHTML = types.map((t, i) => `<button class="actb${ACTIVES[t].auto ? ' auto' : ''}" data-i="${i}" aria-label="${PARTS[t].name}${ACTIVES[t].auto ? ' (fires by itself)' : ''}">
      <canvas class="ico" width="48" height="48"></canvas><span class="cd"></span><span class="key">${ACTIVES[t].auto ? 'AUTO' : i + 1}</span>${copies(t) > 1 ? `<span class="stack">×${copies(t)}</span>` : ''}</button>`).join('');
  box.style.setProperty('--n', types.length); // the buttons shrink to fit between the HUD and End run (styles.css)
  requestAnimationFrame(() => { const bar = document.getElementById('runbar'); if (bar) box.parentNode?.style.setProperty('--barw', bar.offsetWidth + 'px'); }); // (the bottom-dock caption stops where Pause / Auto / End run start)
  // 🤖 an Auto Clicker (block or consumable) gets an on/off switch under the buttons: sometimes you'd rather press them yourself
  if (hasClicker(run) && types.some(t => !ACTIVES[t].auto)) {
    const sw = document.createElement('button'); sw.className = 'autotog'; sw.type = 'button';
    const show = () => { const on = !run.autoClickOff; sw.textContent = on ? '🤖 Auto: ON' : '✋ Auto: OFF'; sw.classList.toggle('off', !on); sw.setAttribute('aria-pressed', on); };
    sw.onpointerdown = e => { e.preventDefault(); e.stopPropagation(); run.autoClickOff = !run.autoClickOff; show(); };
    show(); autoSwitchHome().appendChild(sw); if (sw.parentNode.id === 'runbar') sw.parentNode.insertBefore(sw, document.getElementById('kQuit'));
  }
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
const blocksOf = (boat, t) => { const l = boat.blocks.filter(b => PARTS[b.t].active === t); if ((t === 'cannon' && cur && funDeckCannon(cur)) || (cur && funLoan(cur) === t)) { const c = boat.core(); if (c && !l.includes(c)) l.push(c); } return l; };
// More copies of the same active block = a stronger block. Per extra copy (STACK):
//   every button block recharges 20% faster (up to twice as fast); the cannon recharges 10% faster (each cannon also fires its own volley)
//   booster +35% push, bubble +40% health and +20% time, tow magnet +30% reach, ghost horn +1 ghost ship (3 max),
//   repair bench +5 blocks, lumber launcher +10 wood
export const STACK = { cd: 0.2, cannonCd: 0.1, booster: 0.35, bubbleHp: 0.4, bubbleTime: 0.2, reach: 0.3,  repair: 5, lumber: 10 };
const more = (n, per) => 1 + per * (n - 1);
const cdFor = (t, n) => (cur ? funCdMul(cur) : 1) * cdBase(t, n); // (Overclock upgrade: 40% faster)
const cdBase = (t, n) => ACTIVES[t].auto ? (t === 'cannon' && cur ? Math.max(1.2, funCannonCd(cur) / more(n, STACK.cannonCd)) : ACTIVES[t].cd) : ACTIVES[t].noStackCd ? ACTIVES[t].cd : ACTIVES[t].cd / Math.min(2, more(n, STACK.cd)); // more copies = a little faster (the cannon instead fires a bigger volley)

export function updateActives(run, dt, api, input) {
  const A = run.act, boat = run.boat;
  if (!A) return;
  for (const s of A.allies || []) s.fade = Math.min(1, s.fade + dt * 0.8); // (rising out of the water)
  if (A.fog > 0) A.fog -= dt;
  if (A.bubble > 0) A.bubble -= dt;
  if (A.thrust > 0) {
    A.thrust -= dt;
    const d = A.thrustDir, along = boat.vx * d.x + boat.vy * d.y;
    if (along < d.keep) { boat.vx += d.x * (d.keep - along); boat.vy += d.y * (d.keep - along); }
    if (Math.random() < dt * 30) for (const b of blocksOf(boat, 'booster')) { const p = boat.pos(b); api.burst(p.x - d.x * 18, p.y - d.y * 18, '#ff9a2e', 2); }
  }
  if (!(A.bubble > 0)) A.shieldHp = null; // the Bubble shield's health pool only lives as long as its bubble
  if (boat.hop) { boat.hop.t += dt; if (boat.hop.t >= boat.hop.dur) { boat.hop = null; api.burst(boat.x, boat.y, '#ffffff', 10); sfx.splash(boat.x, boat.y); } }
  for (const t of A.types) { if (A.cd[t] > 0) A.cd[t] -= dt; if (A.hold?.[t] > 0) A.hold[t] -= dt; }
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
  // (the Auto Clicker consumable, or an Auto Clicker block on the boat, fires every active by itself)
  const clicker = hasClicker(run) && !run.autoClickOff; // (switched off with the 🤖 Auto button)
  if (live && !boat.lift && !boat.fall) for (const t of A.types) {
    if (!(ACTIVES[t].auto || clicker) || A.cd[t] > 0 || (!ACTIVES[t].auto && A.hold?.[t] > 0)) continue; // (a just-borrowed block waits for you first)
    const own = blocksOf(boat, t);
    if (own.length && USE[t](run, own, api, input) !== false) { A.cd[t] = cdFor(t, own.length); if (!ACTIVES[t].auto) { A.used++; bumpStat('activesUsed'); } } // (Auto Clicker presses count like yours)
  }
  updateShots(run, dt, api);
  if (A.bubble > 0 && live) bubbleHits(run, api, BUBBLE_BUMP, false);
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
  for (const r of w.rocks) if (!r.dead && !r.planet) out.push({ x: r.x, y: r.y, r: r.R, rock: r });
  out.push(...megaTargets(w), ...zTargets(w), ...trickTargets(w));
  for (const ps of w.pirates) for (const b of ps.blocks) { const p = ps.pos(b); out.push({ x: p.x, y: p.y, r: S * 0.6, ship: ps, block: b }); }
  for (const m of w.mosasaurs) if (m.state !== 'wait' && m.state !== 'dive') out.push({ x: m.x, y: m.y, r: 22 * (HAZARDS.mosasaur.size || 1), mosa: m });
  for (const m of w.dragons) if (m.state === 'hunt') out.push({ x: m.x, y: m.y, r: 32 * (HAZARDS.dragon.size || 1), flyer: m, k: 'dragon' });
  for (const [k, list] of [['robot', w.robots], ['villain', w.villains], ['ufo', w.ufos], ['deer', w.reindeer], ['foreman', w.foremen]])
    for (const m of list) if (m.state !== 'wait' && m.state !== 'leave') out.push({ x: m.x, y: m.y, r: k === 'robot' ? 104 : k === 'ufo' ? 130 : 69, flyer: m, k });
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
      const near = o.k === 'dragon' ? d * 0.45 : d; // (a dragon that's breathing fire at you comes first, unless a rock is really close)
      if (near < bd) { bd = near; best = o; }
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
    // the thrust keeps going for B.time seconds: speed held along the push, and rocks and logs in the way are smashed
    // without slowing the boat (engine.js collideVessel); creatures, ships and bosses still collide as normal
    const sp = Math.hypot(boat.vx, boat.vy) || 1;
    run.act.thrust = B.time; run.act.thrustDir = { x: boat.vx / sp, y: boat.vy / sp, keep: sp };
    for (const b of own) { const p = boat.pos(b); api.burst(p.x - ux * 16, p.y - uy * 16, '#ff9a2e', 10, true); }
    sfx.boost(boat.x, boat.y);
    for (const u of run.world.ufos) if (u.lock) u.lock = 0; // shoot out of a tractor beam's lock
  },
  // Revive: puts back destroyed blocks (one per Revive block, 3 max), closest to the core first and working outward,
  // as long as they can attach to the boat again
  revive(run, own, api) {
    const boat = run.boat, lost = run.lost || [], n = Math.min(3, own.length);
    const taken = new Set(boat.blocks.map(b => b.c + ',' + b.r));
    const core = boat.core() || { c: 0, r: 0 };
    const near = L => (L.c - core.c) ** 2 + (L.r - core.r) ** 2;
    const fits = L => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dc, dr]) => taken.has((L.c + dc) + ',' + (L.r + dr)));
    let back = 0;
    // a Build-as-You-Go boat gets rearranged between stages, so old spots mean nothing there: the toughest lost blocks go in the open spots nearest the core
    if (run.build) { lost.sort((a, b) => PARTS[b.t].hp - PARTS[a.t].hp); const all = new Set(taken); for (const L of lost) { let best = null; for (const k of all) { const [c, r] = k.split(',').map(Number); for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const q = { c: c + dc, r: r + dr }; if (!all.has(q.c + ',' + q.r) && (!best || near(q) < near(best))) best = q; } } L.c = best.c; L.r = best.r; all.add(best.c + ',' + best.r); } }
    while (back < n) {
      // Build-as-You-Go boats have a block limit
      if (run.build && boat.blocks.length >= boatTier().max) break;
      // forget spots something else has filled since
      for (let i = lost.length - 1; i >= 0; i--) if (taken.has(lost[i].c + ',' + lost[i].r)) lost.splice(i, 1);
      // the closest block to the core that has something to attach to
      let pick = -1;
      for (let i = 0; i < lost.length; i++) if (fits(lost[i]) && (pick < 0 || near(lost[i]) < near(lost[pick]))) pick = i;
      if (pick < 0) break;
      const L = lost[pick], hp = PARTS[L.t].hp;
      boat.blocks.push({ t: L.t, c: L.c, r: L.r, gx: L.c * S + S / 2, gy: L.r * S + S / 2, hp, max: hp, lx: 0, ly: 0, flash: 0.3 });
      boat.recalc(); taken.add(L.c + ',' + L.r); lost.splice(pick, 1); back++;
      const p = boat.pos(boat.blocks.at(-1)); api.burst(p.x, p.y, '#f0d24a', 14, true); api.ring(p.x, p.y);
    }
    if (!back) { api.toast('Nothing to revive yet'); return false; } // no recharge spent
    sfx.repair?.(boat.x, boat.y); api.toast(back > 1 ? `✨ ${back} blocks revived!` : '✨ Block revived!');
  },
  // a solid bubble: obstacles bounce off it (engine.js shieldCollide) and it soaks up damage until it pops or runs out of time
  bubble(run, own, api) {
    run.act.bubble = ACTIVES.bubble.time * more(own.length, STACK.bubbleTime); run.act.shieldHp = ACTIVES.bubble.hp * more(own.length, STACK.bubbleHp); run.act.shieldMax = run.act.shieldHp;
    bubbleHits(run, api, BUBBLE_POP, true); // it bursts out: everything inside takes a hit and clingers are thrown off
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
  // Ghost Horn: fog rolls in and a ghost fleet rises from the water: one 50-block ironwood ship per horn (up to 3),
  // beside you on each side, then one leading the way. Ghosts phase through rocks and logs (allyStep below).
  horn(run, own, api) {
    const boat = run.boat, G = ACTIVES.horn;
    for (const s of run.act.allies || []) despawnAlly(run, s, api); // a fresh fleet replaces the old one
    run.act.allies = [];
    // (in 3D the hull is plain: the ship round it gets its own bow and stern)
    const n = Math.min(GHOST.max, own.length), side = sideWithRoom(run, boat);
    for (let i = 0; i < n; i++) {
      const ship = new Vessel((run.three ? Array.from({ length: GHOST.perShip }, (_, k) => [k % 10, Math.floor(k / 10)]) : ghostLayout(GHOST.perShip)).map(([c, r]) => ({ c, r, t: 'ironwood' })));
      ship.balls = GHOST.balls; ship.size = 1; ship.flagScale = 1.5; ship.start = ship.blocks.length;
      ship.kind = 'ghost'; ship.ally = true; ship.torn = true; ship.flag = Math.random() * 6;
      ship.life = G.time; ship.lifeMax = ship.life; ship.cd = 0.8 + i * 0.3; ship.bcd = 1.5 + i; ship.fade = 0; ship.wake = 0;
      ship.slot = i === 2 ? 'ahead' : 'side'; ship.side = i === 1 ? -side : side;
      const t = allyTarget(run, ship); ship.x = t.x; ship.y = t.y; ship.a = Math.atan2(boat.vy, boat.vx || 1); ship.vx = boat.vx; ship.vy = boat.vy;
      run.act.allies.push(ship);
      api.burst(ship.x, ship.y, '#bff5e6', 34, true); api.ring(ship.x, ship.y); api.ring(ship.x, ship.y);
    }
    run.act.fog = GHOST.fog; run.shake = Math.max(run.shake || 0, 0.35);
    sfx.horn?.(boat.x, boat.y); setTimeout(() => sfx.horn?.(boat.x, boat.y), 260); // (a long, deep double blast)
    const scared = shakeOffClingers(run, api, Infinity);
    api.toast(`👻 ${n > 1 ? `A ghost fleet of ${n} ships rises` : 'A ghost ship rises'} from the deep!${scared ? ` (${scared} clinger${scared > 1 ? 's' : ''} fled in terror)` : ''}`);
  },

  // fully repairs n random damaged blocks anywhere on the boat (+more per extra bench)
  repair(run, own, api) {
    const boat = run.boat, P = ACTIVES.repair, n = P.n + STACK.repair * (own.length - 1);
    const hurt = boat.blocks.filter(b => b.hp < b.max && !b.dormant); // (a dormant Zombie block comes back by itself)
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
    if (s.life <= 0) { s.gone = true; boomFx(run, s.x, s.y, 26, 'water'); sfx.splash(s.x, s.y); continue; }
    const key = o => o.rock || o.log || o.block || o.mosa || o.flyer || o.bank || o.boss || o.minion || o;
    const o = all.find(o => (o.x - s.x) ** 2 + (o.y - s.y) ** 2 < (o.r + 6) ** 2 && !(s.hit && s.hit.has(key(o))));
    if (!o) continue;
    if (s.pierce > 1) { s.pierce--; s.hit.add(key(o)); } else s.gone = true; // (ghost cannonballs pass through a few targets)
    if (s.ghost) boomFx(run, s.x, s.y, 52, 'ghost');
    else boomFx(run, s.x, s.y, 44, 'fire');
    sfx.boom(s.x, s.y);
    hitTarget(run, o, api, s.power || 1, s.x, s.y);
    if (s.ghost) bumpStat('honked');
  }
  A.shots = A.shots.filter(s => !s.gone);
}


// One hit on a target (a cannonball, or a pet's bonk). power scales the damage (1 = a cannonball).
// Monsters and flyers need a few hits; power below 1 counts as part of a hit.
export function hitTarget(run, o, api, power, x, y) {
  const C = ACTIVES.cannon, coinV = Math.max(1, Math.round(stageValue(x, 'coinValue')));
  if (o.boss || o.minion) { if (o.minion || Math.random() < power) shootBoss(run, o, api); }
  else if (o.rock) api.damageRock(o.rock, C.rock * power);
  else if (o.log) api.damageLog(o.log, C.log * power); // counts toward the logs-and-barrels mission and achievements
  else if (o.ship) { for (const b of o.ship.blocks) { const p = o.ship.pos(b); if ((p.x - x) ** 2 + (p.y - y) ** 2 < (S * 1.6) ** 2) api.hit(b, C.dmg * power, p, false); } }
  else if (o.mosa) { o.mosa.hp -= C.monster * power; o.mosa.flash = 0.2; }
  else if (o.k === 'mine') { o.flyer.shot = 1; bumpStat('shotDown'); } // it goes off where it is (tricks.js)
  else if (o.flyer) {
    const m = o.flyer; m.shot = (m.shot || 0) + power; m.flash = 0.2;
    const need = o.k === 'deer' ? 1 : o.k === 'robot' ? 6 : o.k === 'dragon' ? 4 : (m.need || 3);
    if (m.shot >= need && m.state !== 'leave' && !m.gone) {
      if (o.k === 'deer') m.gone = true; else if (o.k === 'dragon') { m.state = 'leave'; m.beaten = true; m.t = HAZARDS.dragon.life; sfx.roar?.(m.x, m.y); } else { m.state = 'leave'; m.beam = o.k === 'ufo' ? false : null; m.t = Math.max(m.t || 0, 999); }
      api.burst(m.x, m.y, '#ffd65a', 18, true); api.coins(m.x, m.y, o.k === 'robot' ? 12 : 5, coinV);
      api.toast(o.k === 'starship' ? 'Shot down!' : o.k === 'dragon' ? 'The dragon flies home to sulk!' : o.k === 'robot' ? 'Robot knocked out!' : o.k === 'deer' ? 'Sleigh down!' : o.k === 'foreman' ? 'The Foreman storms off on his break!' : 'Sent packing!');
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

// The Bubble shield hurts what it touches. When it appears, everything inside it takes BUBBLE_POP hits (1 = a cannonball);
// while it's up, anything it runs into takes BUBBLE_BUMP hits, each thing at most every BUBBLE_EVERY seconds.
// Anything clinging to the boat is knocked off: rust monsters and termites are flung away and leave for good (they can't be hurt), boarding vikings are thrown overboard.
const BUBBLE_POP = 2, BUBBLE_BUMP = 1, BUBBLE_EVERY = 0.5;
function bubbleHits(run, api, power, pop) {
  const boat = run.boat, w = run.world, A = run.act;
  if (!boat.blocks.length) return;
  const R = boat.blocks.reduce((m, b) => Math.max(m, Math.hypot(b.lx, b.ly)), 0) + S * 1.4;
  const near = (x, y, r) => (x - boat.x) ** 2 + (y - boat.y) ** 2 < (R + r) ** 2;
  A.bubHit = A.bubHit || new WeakMap();
  for (const o of targets(run, api)) {
    const key = o.rock || o.log || o.block || o.mosa || o.flyer || o.bank || o.boss || o.minion;
    if (!key || !near(o.x, o.y, o.r)) continue;
    if (!pop && run.t - (A.bubHit.get(key) ?? -9) < BUBBLE_EVERY) continue;
    A.bubHit.set(key, run.t);
    hitTarget(run, o, api, power, o.x, o.y);
    api.burst(o.x, o.y, '#bfefff', pop ? 8 : 4);
  }
  shakeOffClingers(run, api, R);
  if (pop) { api.ring(boat.x, boat.y); run.shake = Math.max(run.shake, 0.15); }
}

// Rust monsters and termites clinging to (or hunting) your boat are flung off and swim away for good; boarding vikings go overboard.
// reach: how far from the boat's centre (the bubble's size, or Infinity for the Ghost Horn's terror). Returns how many fled.
function shakeOffClingers(run, api, reach) {
  const boat = run.boat, w = run.world;
  const R = boat.blocks.reduce((m, b) => Math.max(m, Math.hypot(b.lx, b.ly)), 0) + S * 1.4;
  let n = 0;
  for (const m of w.mega || []) {
    if ((m.kind !== 'rust' && m.kind !== 'termite') || (m.state !== 'latch' && m.state !== 'hunt')) continue;
    if (reach !== Infinity && (m.x - boat.x) ** 2 + (m.y - boat.y) ** 2 >= (reach + 20) ** 2) continue;
    const dx = m.x - boat.x, dy = m.y - boat.y, d = Math.hypot(dx, dy) || 1;
    m.x = boat.x + dx / d * (R + 60); m.y = boat.y + dy / d * (R + 60);
    m.state = 'leave'; m.target = null; // thrown off: it gives up and swims away for good
    api.burst(m.x, m.y, '#bfefff', 10); n++;
  }
  for (const v of w.boarders || []) {
    if (v.gone) continue;
    v.gone = true; api.burst(v.x, v.y, '#ffffff', 10); sfx.splash?.(v.x, v.y); n++;
  }
  return n;
}

/* ---------- the Ghost Horn's fleet ---------- */
// 50 ironwood blocks: a pointed bow (right, the way it sails), a square stern
// 50 blocks per Ghost Horn on your boat (up to 3: 50, 100 or 150 blocks). Wider and longer as it grows.
function ghostLayout(n) {
  const rows = n <= 50 ? 5 : n <= 100 ? 7 : 9, mid = (rows - 1) / 2;
  for (let L = 6; L < 60; L++) {
    const out = [];
    for (let r = 0; r < rows; r++) { const m = Math.abs(r - mid), c0 = m === 0 ? 0 : m === mid ? m + 1 : m; for (let c = c0; c < L - Math.ceil(m * 1.2); c++) out.push([c, r]); }
    if (out.length >= n) { // trim the extra from the stern corners, outer rows first
      out.sort((a, b) => Math.abs(b[1] - mid) - Math.abs(a[1] - mid) || a[0] - b[0]);
      return out.slice(out.length - n > 0 ? out.length - n : 0);
    }
  }
}
// perShip: blocks per ship (one ship per horn, max ships). Cannonballs: balls per volley every `every` s, `power` x a cannonball,
// passing through up to `pierce` targets. A broadside (`broad` balls) every `broadEvery` s when a boss or enemy ship is in range.
const GHOST = { gap: 15, follow: 4.5, lead: 0.3, maxRel: 700, range: 1200, every: 1.0, balls: 3, power: 1.5, pierce: 3, broad: 7, broadEvery: 4,
  sinkFrac: 0.25, perShip: 50, max: 3, fog: 2.6, grab: 1.15 };

// Which side of your boat (left or right of the way you're going) has more river
function sideWithRoom(run, boat) {
  const sp = Math.hypot(boat.vx, boat.vy), ux = sp > 30 ? boat.vx / sp : 1, uy = sp > 30 ? boat.vy / sp : 0;
  const room = sgn => { const x = boat.x - uy * sgn * 260, y = boat.y + ux * sgn * 260; return halfWidth(x) - Math.abs(y - centerY(x)); };
  return room(1) >= room(-1) ? 1 : -1;
}
// Where the ship wants to be: alongside you, just clear of your hull, a little ahead
function allyTarget(run, ship) {
  const boat = run.boat, sp = Math.hypot(boat.vx, boat.vy), ux = sp > 30 ? boat.vx / sp : 1, uy = sp > 30 ? boat.vy / sp : 0;
  // side-to-side half-widths only (your boat's length doesn't push the ship further out)
  const rB = boat.blocks.reduce((m, b) => Math.max(m, Math.abs(b.ly)), 0) + S / 2, rS = (ship._r ??= ship.blocks.reduce((m, b) => Math.max(m, Math.abs(b.ly)), 0) + S);
  const d = rB + rS + GHOST.gap;
  const ax = boat.vx * GHOST.lead, ay = boat.vy * GHOST.lead; // aim where you're about to be, so it doesn't trail behind
  if (ship.slot === 'ahead') { // the third ship leads the way, clear of your bow
    const bow = boat.blocks.reduce((m, b) => Math.max(m, b.lx), 0) + S / 2, len = (ship._len ??= ship.blocks.reduce((m, b) => Math.max(m, Math.abs(b.lx)), 0) + S);
    let x = boat.x + ux * (bow + len + GHOST.gap * 4) + ax, y = boat.y + uy * (bow + len + GHOST.gap * 4) + ay;
    const hw = halfWidth(x) - rS, cy = centerY(x); y = Math.max(cy - hw, Math.min(cy + hw, y));
    return { x, y };
  }
  let x = boat.x - uy * ship.side * d + ax, y = boat.y + ux * ship.side * d + ay;
  const hw = halfWidth(x) - rS * 0.6, cy = centerY(x);
  if (Math.abs(y - cy) > hw) {
    const fleet = (run.act.allies || []).some(o => o !== ship && o.slot === 'side');
    if (!fleet) { ship.side *= -1; x = boat.x - uy * ship.side * d + ax; y = boat.y + ux * ship.side * d + ay; } // no room: swap sides
    else y = Math.max(cy - hw, Math.min(cy + hw, y)); // (both sides taken: squeeze in)
  }
  return { x, y };
}
function despawnAlly(run, s, api) {
  for (const b of s.blocks) if (Math.random() < 0.3) { const p = s.pos(b); api.burst(p.x, p.y, '#bff5e6', 3); }
  api.burst(s.x, s.y, '#dffff4', 24, true);
  run.act.allies = (run.act.allies || []).filter(o => o !== s);
}
// Physics step (engine.js step): glide beside the boat, face the way it's going, shed broken planks, fire cannons
export function allyStep(run, dt, api) {
  for (const s of [...(run.act?.allies || [])]) shipStep(run, s, dt, api);
}
function shipStep(run, s, dt, api) {
  const boat = run.boat;
  s.life -= dt;
  for (const b of [...s.blocks]) if (b.hp <= 0) { const p = s.pos(b); api.burst(p.x, p.y, '#bff5e6', 8, true); s.blocks = s.blocks.filter(x => x !== b); if (s.blocks.length) s.recalc(); }
  if (s.life <= 0 || s.blocks.length <= s.start * GHOST.sinkFrac || run.over || !boat.blocks.length) { if (s.blocks.length <= s.start * GHOST.sinkFrac && s.life > 0) api.toast('👻 The ghost ship sank'); despawnAlly(run, s, api); return; }
  const t = allyTarget(run, s);
  let dvx = boat.vx + (t.x - s.x) * GHOST.follow, dvy = boat.vy + (t.y - s.y) * GHOST.follow;
  const rx = dvx - boat.vx, ry = dvy - boat.vy, n = Math.hypot(rx, ry);
  if (n > GHOST.maxRel) { dvx = boat.vx + rx / n * GHOST.maxRel; dvy = boat.vy + ry / n * GHOST.maxRel; }
  const k = Math.min(1, dt * 6); s.vx += (dvx - s.vx) * k; s.vy += (dvy - s.vy) * k;
  const want = Math.hypot(boat.vx, boat.vy) > 30 ? Math.atan2(boat.vy, boat.vx) : s.a;
  let da = want - s.a; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
  s.w += (da * 5 - s.w) * k; // swings back straight quickly after a knock
  s.integrate(dt, 2000);
  // a glowing wake, and the ghost crew grabs any coins (or fish) the ship sails through
  s.wake -= dt;
  if (s.wake <= 0) { s.wake = 0.07; const p = s.toWorld(-(s._len ?? 120), (Math.random() - 0.5) * 40); api.burst(p.x, p.y, '#8fffd8', 2, true); }
  const gr = ((s._r ?? 60) * GHOST.grab) ** 2;
  for (const c of run.world.coins) if (!c.taken && (c.x - s.x) ** 2 + (c.y - s.y) ** 2 < gr) { api.takeCoin?.(c); api.burst(c.x, c.y, '#bff5e6', 4, true); }
  // broadside: every few seconds, a wall of cannonballs at a boss or an enemy ship in range
  s.bcd -= dt;
  if (s.bcd <= 0) {
    const big = targets(run, api).filter(o => (o.boss || o.minion || o.ship) && (o.x - s.x) ** 2 + (o.y - s.y) ** 2 < GHOST.range ** 2 && o.x > s.x - 300)
      .sort((a, b) => ((a.x - s.x) ** 2 + (a.y - s.y) ** 2) - ((b.x - s.x) ** 2 + (b.y - s.y) ** 2))[0];
    if (big) { fireGhost(run, s, big, GHOST.broad, 0.05, api); api.toast('👻 BROADSIDE!'); run.shake = Math.max(run.shake || 0, 0.2); s.bcd = GHOST.broadEvery; }
    else s.bcd = 0.4;
  }
  // cannons: a volley every GHOST.every s at the nearest obstacle or monster in range (not the river banks' scenery)
  s.cd -= dt;
  if (s.cd <= 0) {
    const all = targets(run, api);
    let best = null, bd = GHOST.range * GHOST.range;
    for (const o of all) { const d = (o.x - s.x) ** 2 + (o.y - s.y) ** 2; if (d < bd && o.x > s.x - 300) { bd = d; best = o; } }
    if (best) { fireGhost(run, s, best, s.balls, 0.08, api); s.cd = GHOST.every; } else s.cd = 0.25;
  }
}
// ghost cannonballs: glowing green, hit harder, and pass through several targets
function fireGhost(run, s, o, balls, spread, api) {
  const C = ACTIVES.cannon, a0 = Math.atan2(o.y - s.y, o.x - s.x);
  for (let i = 0; i < balls; i++) {
    const a = a0 + (i - (balls - 1) / 2) * spread, off = s.toWorld((i - (balls - 1) / 2) * 2.2 * S, 0);
    run.act.shots.push({ x: off.x, y: off.y, vx: s.vx + Math.cos(a) * C.speed, vy: s.vy + Math.sin(a) * C.speed, life: C.range * 1.2 / C.speed, ghost: true, power: GHOST.power, pierce: GHOST.pierce, hit: new Set() });
    api.burst(off.x, off.y, '#8fffd8', 6, true);
  }
  sfx.boom?.(s.x, s.y);
}

// The Ghost Horn's fog: pale green clouds rolling around your boat for a couple of seconds
function drawGhostFog(g, run, A) {
  const boat = run.boat, k = Math.min(1, A.fog / 0.8) * Math.min(1, (GHOST.fog - A.fog) / 0.4);
  g.save();
  for (let i = 0; i < 14; i++) {
    const a = i * 2.4 + run.t * 0.25, d = 260 + (i % 4) * 140, x = boat.x + Math.cos(a) * d + (GHOST.fog - A.fog) * 90, y = boat.y + Math.sin(a) * d * 0.7, r = 150 + (i % 3) * 60;
    const gr = g.createRadialGradient(x, y, 10, x, y, r); gr.addColorStop(0, `rgba(200,255,235,${0.28 * k})`); gr.addColorStop(1, 'rgba(200,255,235,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  }
  g.restore();
}
// see-through ghost sailors on deck, bobbing about
function drawGhostCrew(g, run, s) {
  const n = s.crew ??= [[-2, -1], [1, 1], [3, -1], [-4, 1]];
  g.save(); g.globalAlpha = 0.55 * Math.min(1, s.fade, s.life * 1.5);
  for (let i = 0; i < n.length; i++) {
    const p = s.toWorld(n[i][0] * S, n[i][1] * S), bob = Math.sin(run.t * 3 + i * 1.7) * 3;
    g.fillStyle = '#d8fff0'; g.beginPath(); g.arc(p.x, p.y - 10 + bob, 6, 0, 7); g.fill(); // head
    g.beginPath(); g.moveTo(p.x - 7, p.y + 8 + bob); g.quadraticCurveTo(p.x, p.y - 8 + bob, p.x + 7, p.y + 8 + bob); g.closePath(); g.fill(); // wispy body
    g.fillStyle = '#0e3a30'; g.fillRect(p.x - 3, p.y - 12 + bob, 2, 2); g.fillRect(p.x + 1, p.y - 12 + bob, 2, 2); // eyes
  }
  g.restore();
}
// Drawn on top of the boat: cannonballs, the bubble, the horn's rings
export function drawActives(g, run) {
  const A = run.act, boat = run.boat;
  if (!A) return;
  if (A.fog > 0) drawGhostFog(g, run, A);
  for (const sh of A.allies || []) drawGhostCrew(g, run, sh);
  for (const s of A.shots) {
    if (s.ghost) { // glowing green ghost cannonball
      const gr = g.createRadialGradient(s.x, s.y, 1, s.x, s.y, 16); gr.addColorStop(0, 'rgba(200,255,235,.95)'); gr.addColorStop(0.4, 'rgba(90,255,190,.6)'); gr.addColorStop(1, 'rgba(90,255,190,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(s.x, s.y, 16, 0, 7); g.fill(); continue;
    }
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
