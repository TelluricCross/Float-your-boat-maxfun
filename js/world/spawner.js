// Fills the river ahead of the boat with each stage's obstacles, hazards, currents and coins.
import { GOAL, WORLD, PHYSICS, HAZARDS } from '../config.js';
import { Body } from '../physics/body.js';
import { Vessel } from '../game/vessel.js';
import { rand } from '../util.js';
import { stageAt, centerY, halfWidth, topBank, bottomBank, stageValue, course, tunnelAt, TUNNEL, stageSpan } from './river.js';
import { spawnNew } from '../game/stages-new.js';
import { TRICK_COUNTS } from '../game/tricks.js';
import { CHILL_KINDS } from '../game/tricks-art.js';

// Stages with an exact count of something (ufoCount, villainCount...) get that many, spread evenly
// along the stage with a little jitter (kept clear of the tunnels at each end). A pair [15, 30] means a different number each time.
const COUNTED = { ufo: 'ufoCount', villain: 'villainCount', kitty: 'kittyCount', waterfall: 'waterfallCount', reindeer: 'reindeerCount',
  robot: 'robotCount', wall: 'wallCount', otter: 'otterCount', panda: 'pandaCount', duck: 'duckCount', goldcat: 'goldcatCount', foreman: 'foremanCount', crew: 'crewCount',
  gnometube: 'gnomeTubeCount', gnometan: 'gnomeTanCount', gnomecyber: 'gnomeCyberCount', cyberboat: 'cyberBoatCount', yacht: 'yachtCount',
  starship: 'shipCount', tosser: 'tosserCount', bison: 'bisonCount', gel: 'gelCount', rust: 'rustCount', termite: 'termiteCount', pylon: 'pylonCount', wallrow: 'wallRows', ...CHILL_KINDS, ...TRICK_COUNTS };
function plans(only = -1) { // only: just this stage (its number, from 0)
  const C = course(), out = {};
  for (const [k, key] of Object.entries(COUNTED)) {
    out[k] = [];
    C.forEach((st, i) => {
      if (only >= 0 && i !== only) return;
      const v = st[key] || 0, n = Array.isArray(v) ? Math.floor(rand(v[0], v[1] + 1)) : v, from = st.start + (i ? TUNNEL.after : 0) + 150, to = (C[i + 1] ? C[i + 1].start - TUNNEL.before : GOAL) - 250;
      const jit = Math.min(150, (to - from) / (2 * (n || 1)));
      for (let j = 0; j < n; j++) out[k].push((from + (to - from) * (j + 0.5) / n + rand(-jit, jit)) * WORLD.PX + WORLD.START_X);
    });
    out[k].sort((a, b) => a - b);
  }
  return out;
}

// A stage was swapped during the run (the Chill Ahead card): forget what the old one had planned and plan the new one
export function replanStage(w, i) {
  const C = course(), a = C[i].start * WORLD.PX + WORLD.START_X, b = C[i + 1] ? C[i + 1].start * WORLD.PX + WORLD.START_X : Infinity, now = plans(i);
  for (const k in now) w.plan[k] = [...(w.plan[k] || []).filter(x => x < a || x >= b), ...now[k].filter(x => x >= w.nextX)].sort((p, q) => p - q);
}

// Things that count toward the per-stage mob limit
export const MOB_LISTS = ['pirates', 'dragons', 'mosasaurs', 'catapults', 'throwers', 'lasercats', 'ufos', 'reindeer', 'villains', 'kitties', 'robots', 'foremen'];
const PLANNED_MOBS = ['ufoCount', 'villainCount', 'kittyCount', 'reindeerCount', 'robotCount', 'foremanCount'];
const mobTotal = w => MOB_LISTS.reduce((n, k) => n + w[k].length, 0);

export function createWorld() {
  return {
    plan: plans(),
    rocks: [], logs: [], pirates: [], coins: [], features: [], zones: [], wells: [], dragons: [], fireballs: [],
    ufos: [], mosasaurs: [], catapults: [], lobs: [], boarders: [],
    throwers: [], balls: [], reindeer: [], villains: [], missiles: [], lasercats: [], kitties: [], falls: [],
    robots: [], waves: [], walls: [], critters: [], lilies: [], foremen: [], mega: [], zships: [], zbolts: [], ztossers: [], zwalkers: [], yachts: [], goldtoss: [], tricks: [],
    active: [], activeZones: [], activeWells: [], nextX: WORLD.START_X + 420,
    mobsIn: {}, // random mobs spawned so far, per stage index
  };
}

const randY = (x, k) => { const cy = centerY(x), hw = halfWidth(x); return rand(cy - hw * k, cy + hw * k); };

// Rocks (and their themed versions: gumdrops, basalt, asteroids)
function rock(w, x, theme) {
  const R = theme === 'car' ? rand(34, 40) : rand(28, 64), cy = centerY(x), hw = halfWidth(x); // parked cars stay car-sized
  const y = rand(cy - hw + R * 0.6, cy + hw - R * 0.6);
  // Leave a channel: skip rocks that would sit too close to another
  if (w.rocks.some(o => Math.abs(o.x - x) < 220 + (o.planet ? o.R : 0) && Math.abs(o.y - y) < 300 + (o.planet ? o.R : 0))) return;
  const pts = Array.from({ length: 9 }, () => rand(0.8, 1.12));
  const hp = Math.round(R * 3.2); // bigger rocks are tougher
  w.rocks.push({ x, y, R, pts, hp, max: hp, style: theme, hue: Math.floor(rand(0, 5)) });
}

function planet(w, x) {
  const R = rand(80, 130), y = randY(x, 0.55);
  if (w.rocks.some(o => Math.abs(o.x - x) < 500 && Math.abs(o.y - y) < 500)) return;
  const hp = Math.round(R * 4);
  const well = { x, y, pull: HAZARDS.planet.pull, min: R, range: R * 5 };
  w.wells.push(well);
  w.rocks.push({ x, y, R, pts: Array(9).fill(1), hp, max: hp, style: 'space', planet: true, well, hue: Math.floor(rand(0, 4)), ring: Math.random() < 0.5 });
}

function blackHole(w, x) {
  const y = randY(x, 0.6);
  if (w.wells.some(h => Math.abs(h.x - x) < 900)) return;
  w.wells.push({ x, y, pull: HAZARDS.hole.pull, min: 70, range: 700, hole: true });
  w.features.push({ k: 'eddy', x, y, r: 170, s: 260, dir: Math.random() < 0.5 ? 1 : -1, hole: true });
}

function zone(w, k, x) {
  const sizes = { sticky: [110, 170, 70, 120], choc: [150, 260, 90, 150], lava: [260, 420, 34, 56], cute: [170, 260, 110, 170] }[k];
  w.zones.push({ k, skin: stageAt(x).zoneSkin, x, y: randY(x, 0.8), rx: rand(sizes[0], sizes[1]), ry: rand(sizes[2], sizes[3]), a: rand(0, Math.PI), seed: Math.random() * 10 });
}

function dragon(w, x) {
  w.dragons.push({ x, y: centerY(x), state: 'wait', side: Math.random() < 0.5 ? -1 : 1, flap: Math.random() * 6, t: 0, cool: 0, vx: 0, vy: 0 });
}

// Occasional fast currents along the banks that shoot boats back toward the middle
function bankJets(w, x) {
  for (const side of [-1, 1]) {
    if (Math.random() >= PHYSICS.BANK_JET_CHANCE) continue;
    const bx = x + rand(0, 100), edge = side < 0 ? topBank(bx) : bottomBank(bx);
    const ux = 0.75, uy = -side, n = Math.hypot(ux, uy); // inward and a little downstream
    w.features.push({
      k: 'jet', bank: true, x: bx, y: edge - side * 85, ux: ux / n, uy: uy / n,
      len: 260, wid: 170, s: stageValue(bx, 'flow') * PHYSICS.BANK_JET_POWER, // wid = how much bank it covers
    });
  }
}

// A short line of 3–6 coins at a random angle
export function coinGroup(w, x, y, v, n = 3 + Math.floor(Math.random() * 4)) {
  const a = rand(0, Math.PI);
  for (let i = 0; i < n; i++) {
    const d = (i - (n - 1) / 2) * 36;
    w.coins.push({ x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, v, spin: Math.random() * 6 });
  }
}

// Floating bodies: logs and barrels share this shape (a row of circles)
function floater(kind, x, y, a) {
  const spec = {
    log:    { len: [112, 172], rad: 18, m: 14, hp: 80 },
    barrel: { len: [40, 40],   rad: 20, m: 8,  hp: 45 },
  }[kind];
  const len = rand(...spec.len), rad = spec.rad, I = spec.m * (len * len / 12 + rad * rad / 2);
  const b = new Body(spec.m, I);
  b.x = x; b.y = y; b.a = a; b.kind = kind;
  const n = Math.max(1, Math.round(len / 18) + 1);
  b.circles = n === 1 || len <= 2 * rad ? [0] : Array.from({ length: n }, (_, i) => -len / 2 + rad + (len - 2 * rad) * i / (n - 1));
  b.len = len; b.rad = rad; b.hp = spec.hp; b.max = spec.hp;
  return b;
}
export const makeLog = (x, y, a) => floater('log', x, y, a);

// An enemy ship built like your boat: a pirate ship (16 planks, flag), a viking longship
// (21 oak blocks, striped sail) or a battleship (200 steel blocks, gun turrets)
function enemyShip(w, x, kind = 'pirate') {
  const y = randY(x, kind === 'battleship' ? 0.45 : 0.75), gap = kind === 'battleship' ? 1000 : 320;
  if (w.pirates.some(p => Math.abs(p.x - x) < gap && Math.abs(p.y - y) < gap)) return;
  const spec = HAZARDS[kind];
  const ship = new Vessel(spec.layout.map(([c, r]) => ({ c, r, t: spec.part || 'plank' })));
  ship.x = x; ship.y = y; ship.a = 0; ship.vx = stageValue(x, 'flow') * 0.7;
  ship.pirate = true; ship.kind = kind; ship.flag = Math.random() * 6;
  w.pirates.push(ship);
}

/* ---------- stage monsters ---------- */
function ufo(w, x) {
  w.ufos.push({ x, y: centerY(x), state: 'wait', t: 0, bob: Math.random() * 6, ox: rand(0, 6), lock: 0, peak: 0, rest: 0 });
}
function mosasaur(w, x) {
  if (w.mosasaurs.some(m => Math.abs(m.x - x) < 900)) return;
  const hp = HAZARDS.mosasaur.hp;
  w.mosasaurs.push({ skin: stageAt(x).monsterSkin, x, y: centerY(x), vx: 0, vy: 0, a: 0, state: 'wait', t: 0, side: Math.random() < 0.5 ? -1 : 1, hp, max: hp, swim: 0, jaw: 0, alpha: 1, flash: 0 });
}
function catapult(w, x) {
  const side = Math.random() < 0.5 ? -1 : 1;
  if (w.catapults.some(c => c.side === side && Math.abs(c.x - x) < 500)) return;
  const edge = side < 0 ? topBank(x) : bottomBank(x);
  w.catapults.push({ x, y: edge + side * 70, side, cool: rand(0.3, 1.5), arm: 0, aim: -side * Math.PI / 2 });
}

// Spawn content in one 100px slice of river starting at x.
// Wider river = more tries, so obstacles stay as common per patch of water.
function slice(w, x) {
  const st = stageAt(x), hw = halfWidth(x), th = st.theme;
  const at = () => x + rand(0, 100), chance = p => Math.random() < (p || 0);
  // planned things (exact counts per stage)
  for (const k in w.plan) while (w.plan[k].length && w.plan[k][0] < x + 100) {
    const px = w.plan[k].shift();
    if (px < x - 2000) continue;
    if (k === 'ufo') ufo(w, Math.max(x, px)); else spawnNew(w, k, Math.max(x, px));
  }
  if (tunnelAt(x) > 0 || tunnelAt(x + 100) > 0) return; // nothing grows inside a tunnel
  // Random mobs: at most MOBS_PER_STAGE per stage including the planned ones, and the
  // allowance opens up gradually through the stage so they don't all bunch up at the start
  const span = stageSpan(x), room = Math.max(0, WORLD.MOBS_PER_STAGE - PLANNED_MOBS.reduce((n, k) => n + (st[k] || 0), 0));
  const frac = span.b === Infinity ? Math.min(1, (x - span.a) / ((GOAL * WORLD.PX + WORLD.START_X) - span.a)) : (x - span.a) / (span.b - span.a);
  const allow = Math.min(room, Math.ceil(room * Math.max(0.01, frac)));
  const mob = (p, fn) => {
    if ((w.mobsIn[span.i] || 0) >= allow || !chance(p)) return;
    const before = mobTotal(w); fn();
    if (mobTotal(w) > before) w.mobsIn[span.i] = (w.mobsIn[span.i] || 0) + 1;
  };
  bankJets(w, x);
  mob(st.dragons, () => dragon(w, at()));
  mob(st.mosasaurs, () => mosasaur(w, at()));
  mob(st.catapults, () => catapult(w, at()));
  mob(st.throwers, () => spawnNew(w, st.throwerKind || 'thrower', at()));
  mob(st.elves, () => spawnNew(w, 'elf', at()));
  mob(st.laserCats, () => spawnNew(w, st.laserKind || 'lasercat', at()));
  const tries = Math.max(1, Math.round(hw * 2 / 300));
  for (let i = 0; i < tries; i++) {
    if (chance(st.rocks)) rock(w, at(), st.rockStyle || th);
    if (st.posts && chance(0.05)) spawnNew(w, 'post', at());
    if (chance(st.floaters)) { const fx = at(); w.logs.push(floater(th === 'pirate' || st.barrels ? 'barrel' : 'log', fx, randY(fx, 0.85), rand(-1.2, 1.2))); }
    mob(st.pirates, () => enemyShip(w, at(), 'pirate'));
    mob(st.vikings, () => enemyShip(w, at(), 'viking'));
    mob(st.battleships, () => enemyShip(w, at(), 'battleship'));
    mob(st.ghosts, () => enemyShip(w, at(), 'ghost'));
    mob(st.toys, () => enemyShip(w, at(), 'toy'));
    if (chance(st.sticky)) zone(w, 'sticky', at());
    if (chance(st.choc)) zone(w, 'choc', at());
    if (chance(st.lava)) zone(w, 'lava', at());
    if (chance(st.cute)) zone(w, 'cute', at());
    if (chance(st.lilies)) spawnNew(w, 'lily', at());
    if (chance(st.planets)) planet(w, at());
    if (chance(st.holes)) blackHole(w, at());
    if (chance(st.jets)) {
      const a = rand(-0.9, 0.9);
      w.features.push({ k: 'jet', x: at(), y: randY(x, 0.8), ux: Math.cos(a), uy: Math.sin(a), len: rand(110, 220), wid: rand(35, 70), s: st.jet * rand(0.6, 1.1) });
    }
    if (chance(st.coins)) { const cx = at(); coinGroup(w, cx, randY(cx, 0.8), st.coinValue); }
    if (chance(st.eddies)) {
      w.features.push({ k: 'eddy', x: at(), y: randY(x, 0.75), r: rand(60, 110), s: st.eddy * rand(0.7, 1.2), dir: Math.random() < 0.5 ? 1 : -1 });
    }
  }
}

// Called every frame: spawn ahead of `front`, forget things far behind `back`
export function updateWorld(w, back, front) {
  const goalX = GOAL * WORLD.PX + WORLD.START_X;
  while (w.nextX < front && w.nextX < goalX - 300) { slice(w, w.nextX); w.nextX += 100; }
  // every new mob remembers the stretch of river it belongs to (see fence.js)
  for (const k of MOB_LISTS) for (const m of w[k]) if (!m.fence) m.fence = stageSpan(m.x);
  w.rocks = w.rocks.filter(r => r.x + r.R > back && !r.dead);
  w.logs = w.logs.filter(l => l.x > back && !l.dead);
  w.pirates = w.pirates.filter(p => p.x > back - 700 && p.blocks.length);
  w.coins = w.coins.filter(c => c.x > back && !c.taken);
  w.catapults = w.catapults.filter(c => c.x > back - 400);
  w.throwers = w.throwers.filter(c => c.x > back - 400);
  w.lasercats = w.lasercats.filter(c => c.x > back - 400);
  w.ztossers = w.ztossers.filter(c => c.x > back - 400);
  w.yachts = w.yachts.filter(y => y.state !== 'wait' || y.x > back - 400);
  w.falls = w.falls.filter(f => f.x > back - 600);
  w.walls = w.walls.filter(f => f.x > back - 600);
  w.lilies = w.lilies.filter(l => l.x > back - 200);
  w.critters = w.critters.filter(c => c.x > back - 400);
  w.foremen = w.foremen.filter(f => f.x > back - 600 && !f.gone);
  w.mega = w.mega.filter(m => !m.gone && m.x > back - 900);
  w.mosasaurs = w.mosasaurs.filter(m => m.state === 'wait' ? m.x > back : !m.gone);
  w.zones = w.zones.filter(z => z.x + z.rx > back);
  w.wells = w.wells.filter(h => h.x + h.range > back && !h.dead);
  w.features = w.features.filter(f => f.x > back - 200 && !f.dead);
  w.active = w.features.filter(f => f.x < front + 200);
  w.activeZones = w.zones.filter(z => z.x - z.rx < front);
  w.activeWells = w.wells.filter(h => h.x - h.range < front);
}
