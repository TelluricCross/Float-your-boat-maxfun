// 🐾 Pet tricks: every kind of pet has one of its own, on top of bonking things. A trick goes off by itself whenever it's
// charged and there's something to use it on. Pets earn XP from every run you take them on, up to level 10: each level
// makes the trick stronger and quicker to recharge. (The fish pets have their own jobs on the Fishing River instead.)
import { targets, hitTarget } from './actives.js';
import { stageValue } from '../world/river.js';
import { CORE } from '../config.js';
import { boomFx } from './explosions.js';
import { sfx } from '../audio/sound.js';

export const MAX_LV = 10;
const NEED = [40, 80, 140, 220, 320, 450, 600, 800, 1000]; // XP from each level to the next (100 m sailed = 1 XP, a boss beaten = 25)
export function levelOf(xp) { let lv = 1, left = Math.max(0, xp || 0); while (lv < MAX_LV && left >= NEED[lv - 1]) { left -= NEED[lv - 1]; lv++; } return { lv, have: Math.floor(left), need: lv < MAX_LV ? NEED[lv - 1] : 0 }; }
const RARE_K = [1, 1.1, 1.25, 1.5], RARE_CD = [1, 0.95, 0.88, 0.8]; // rarer pets do their trick harder and more often

/* ---------- helpers ---------- */
const attacker = o => o.ship || o.flyer || o.mosa || o.bank || o.minion || o.boss;
const idOf = o => o.rock || o.log || o.ship || o.mosa || o.flyer || o.bank || o.minion || o.boss || o;
// what's near a spot, nearest first, each thing once (a ship is many blocks, but one thing)
function near(run, api, x, y, R, ok = () => true) {
  const best = new Map(); for (const o of targets(run, api)) { const d = Math.hypot(o.x - x, o.y - y) - (o.r || 0) * 0.5; if (d > R || !ok(o)) continue; const k = idOf(o), b = best.get(k); if (!b || d < b.d) best.set(k, { o, d }); }
  return [...best.values()].sort((a, b) => a.d - b.d).map(v => v.o);
}
// rocks and logs break; everything else takes `power` cannonballs' worth
function smash(run, api, o, power) { if (o.rock && !o.rock.giant) api.damageRock(o.rock, o.rock.hp + 1); else if (o.log) hitTarget(run, o, api, (o.log.hp + 1) / 200, o.x, o.y); else hitTarget(run, o, api, power, o.x, o.y); }
const heading = boat => { const sp = Math.hypot(boat.vx, boat.vy); return sp > 30 ? [boat.vx / sp, boat.vy / sp] : [1, 0]; };
const fx = (run, k, o) => { (run.petFx ||= []).push({ k, t: 0, dur: 0.7, ...o }); if (run.petFx.length > 24) run.petFx.shift(); };

// ❄️ Frozen attackers are taken off the river's lists while it moves (so they can't move or shoot), and put back to be drawn and hit
const LISTS = ['pirates', 'mosasaurs', 'robots', 'villains', 'ufos', 'reindeer', 'foremen', 'catapults', 'throwers', 'lasercats'];
export function hideFrozen(run) {
  if (!run.frozen?.length) return; const w = run.world, keep = [];
  for (const f of run.frozen) { if (run.t >= f.until || !w[f.list]?.includes(f.o)) continue; w[f.list] = w[f.list].filter(o => o !== f.o); keep.push(f); } run.frozen = keep; run.iced = true;
}
export function showFrozen(run) { if (!run.iced) return; run.iced = false; for (const f of run.frozen) run.world[f.list].push(f.o); }

/* ---------- the tricks ---------- */
// cd: seconds to recharge at level 1. desc(k): what it does, k = its strength now. use() returns false if there's nothing to do yet.
export const TRICKS = {
  fire: { icon: '🔥', name: 'Fire Breath', cd: 20, desc: () => 'Breathes a cone of flame that burns up everything ahead.',
    use(run, P, api, k) { const [x, y] = heading(run.boat), R = 300 + 50 * k, L = near(run, api, P.x, P.y, R, o => { const dx = o.x - P.x, dy = o.y - P.y, d = Math.hypot(dx, dy) || 1; return (dx * x + dy * y) / d > 0.72; }); if (!L.length) return false;
      for (const o of L.slice(0, 5 + Math.round(3 * k))) { smash(run, api, o, 0.8 * k); boomFx(run, o.x, o.y, 46, 'fire'); } fx(run, 'fire', { x: P.x, y: P.y, a: Math.atan2(y, x), R, dur: 0.8 }); sfx.explosion?.(P.x, P.y); } },
  frost: { icon: '❄️', name: 'Deep Freeze', cd: 26, desc: k => `Freezes attackers solid for ${(2.2 + 0.6 * k).toFixed(1)} seconds and shatters the rocks around it. (Bosses only shiver.)`,
    use(run, P, api, k) { const w = run.world, L = near(run, api, P.x, P.y, 520, attacker); let n = !L.length && near(run, api, P.x, P.y, 170, q => q.rock).length > 1 ? 1 : 0; run.frozen ||= [];
      for (const o of L) { const t = o.ship || o.mosa || o.flyer || o.bank, list = LISTS.find(l => w[l]?.includes(t)); if (!list || (list === 'ufos' && run.boat.lift)) { if (o.minion || o.boss) { hitTarget(run, o, api, 0.6 * k, o.x, o.y); n++; } continue; } if (!run.frozen.some(f => f.o === t)) run.frozen.push({ o: t, list, until: run.t + 2.2 + 0.6 * k }); n++; }
      if (!n) return false; for (const o of near(run, api, P.x, P.y, 170, q => q.rock).slice(0, 4)) smash(run, api, o, 1); fx(run, 'frost', { x: P.x, y: P.y, R: 520, dur: 1 }); sfx.bubble?.(P.x, P.y); } },
  coins: { icon: '🪙', name: 'Treasure Fetch', cd: 18, desc: k => `Fetches up to ${Math.round(10 + 6 * k)} coins floating nearby.`,
    use(run, P, api, k) { const b = run.boat, L = run.world.coins.filter(c => !c.taken && !c.fetch && Math.hypot(c.x - b.x, c.y - b.y) < 640 && Math.hypot(c.x - b.x, c.y - b.y) > 90); if (L.length < 4) return false; for (const c of L.slice(0, Math.round(10 + 6 * k))) c.fetch = true; fx(run, 'spark', { x: P.x, y: P.y, c: '255,214,70' }); sfx.coin(4); } },
  shield: { icon: '🛡️', name: 'Shell Shield', cd: 34, desc: k => `Wraps your boat in a bubble shield for ${(1.6 + 0.8 * k).toFixed(1)} seconds when attackers get close.`,
    use(run, P, api, k) { const b = run.boat; if (!run.act || run.act.bubble > 0.5 || !near(run, api, b.x, b.y, 300, attacker).length && !near(run, api, b.x + 120, b.y, 190, o => o.rock).length) return false; run.act.bubble = 1.6 + 0.8 * k; fx(run, 'ring', { x: b.x, y: b.y, R: 190, c: '150,235,255' }); sfx.bubble?.(b.x, b.y); } },
  heal: { icon: '💚', name: 'Helping Paws', cd: 24, desc: k => `Patches up your ${Math.round(3 + 2 * k)} most damaged blocks.`,
    use(run, P, api, k) { const L = run.boat.blocks.filter(b => !b.dormant && b.hp < b.max * 0.85).sort((a, b) => (a.t === CORE ? -1 : a.hp / a.max) - (b.t === CORE ? -1 : b.hp / b.max)); if (!L.length) return false; for (const b of L.slice(0, Math.round(3 + 2 * k))) { b.hp = Math.min(b.max, b.hp + b.max * (0.2 + 0.12 * k)); const q = run.boat.pos(b); fx(run, 'heart', { x: q.x, y: q.y, dur: 1.1 }); } sfx.repair?.(P.x, P.y); } },
  ram: { icon: '💨', name: 'Big Charge', cd: 18, desc: () => 'Charges straight up the river and knocks everything in its path aside.',
    use(run, P, api, k) { const [x, y] = heading(run.boat); if (!near(run, api, P.x + x * 280, P.y + y * 280, 260).length) return false; P.charge = { t: 0.3 + 0.12 * k, x, y, k, hit: new Set() }; sfx.boom?.(P.x, P.y); } },
  zap: { icon: '⚡', name: 'Chain Zap', cd: 18, desc: k => `Lightning that jumps between ${Math.round(2 + 1.6 * k)} targets.`,
    use(run, P, api, k) { let x = P.x, y = P.y; const pts = [[x, y]], hit = new Set(), n = Math.round(2 + 1.6 * k); for (let i = 0; i < n; i++) { const o = near(run, api, x, y, i ? 330 : 460, q => !hit.has(idOf(q)))[0]; if (!o) break; hit.add(idOf(o)); x = o.x; y = o.y; pts.push([x, y]); smash(run, api, o, 0.9 * k); } if (pts.length < 2) return false; fx(run, 'zap', { pts, dur: 0.45 }); sfx.explosion?.(P.x, P.y); } },
  grab: { icon: '🐙', name: 'Tentacle Grab', cd: 18, desc: k => `Drags ${Math.round(1.6 + 1.2 * k)} attackers or rocks under the water.`,
    use(run, P, api, k) { const L = near(run, api, P.x, P.y, 430).sort((a, b) => !!attacker(b) - !!attacker(a)).slice(0, Math.round(1.6 + 1.2 * k)); if (!L.length) return false; for (const o of L) { smash(run, api, o, 1.4 * k); fx(run, 'grab', { x: o.x, y: o.y, x0: P.x, y0: P.y, dur: 0.8 }); } sfx.boom?.(P.x, P.y); } },
  gust: { icon: '🌬️', name: 'Tailwind', cd: 24, desc: k => `Fills your sails: a push of speed for ${(2 + 0.8 * k).toFixed(1)} seconds.`,
    use(run, P, api, k) { if (run.boat.lift || run.boat.fall) return false; run.gust = run.t + 2 + 0.8 * k; fx(run, 'gust', { dur: 2 + 0.8 * k }); sfx.stage?.(); } },
  lucky: { icon: '🍀', name: 'Lucky Find', cd: 26, desc: k => `Turns up ${Math.round(5 + 4 * k)} coins just ahead.`,
    use(run, P, api, k) { const [x, y] = heading(run.boat); api.coins(P.x + x * 130, P.y + y * 130, Math.round(5 + 4 * k), Math.max(1, Math.round(stageValue(P.x, 'coinValue')))); fx(run, 'spark', { x: P.x + x * 130, y: P.y + y * 130, c: '120,255,140' }); sfx.coin(5); } },
  roar: { icon: '🦁', name: 'Mighty Roar', cd: 22, desc: () => 'A roar that rattles every attacker around and breaks the closest rocks.',
    use(run, P, api, k) { const R = 260 + 50 * k, L = near(run, api, P.x, P.y, R); if (!L.length) return false; let r = 3 + Math.round(2 * k); for (const o of L.slice(0, 14)) if (attacker(o)) hitTarget(run, o, api, 0.7 * k, o.x, o.y); else if (r-- > 0) smash(run, api, o, 1); fx(run, 'roar', { x: P.x, y: P.y, R, dur: 0.8 }); api.shake(0.15); sfx.explosion?.(P.x, P.y); } },
  cheer: { icon: '🎉', name: 'Cheer Squad', cd: 22, desc: k => `Cheers you on: +${Math.round(4 + 3 * k)} combo, and the next hit can't break it.`,
    use(run, P, api, k, H) { if (!H.combo) return false; H.combo(Math.round(4 + 3 * k)); fx(run, 'spark', { x: P.x, y: P.y, c: '255,120,200' }); sfx.squeak?.(P.x, P.y); } },
  quick: { icon: '⏱️', name: 'Quick Paws', cd: 26, desc: k => `Takes ${Math.round(5 + 4 * k)} seconds off the recharge of your active blocks.`,
    use(run, P, api, k) { const A = run.act, L = (A?.types || []).filter(t => A.cd[t] > 2); if (!L.length) return false; for (const t of L) A.cd[t] = Math.max(0, A.cd[t] - Math.round(5 + 4 * k)); fx(run, 'ring', { x: run.boat.x, y: run.boat.y, R: 170, c: '255,226,122' }); sfx.achievement?.(); } },
  drain: { icon: '🦇', name: 'Soul Sip', cd: 20, desc: k => `Drains something nearby and gives your ship core ${Math.round(10 + 8 * k)}% health.`,
    use(run, P, api, k) { const o = near(run, api, P.x, P.y, 460).sort((a, b) => !!attacker(b) - !!attacker(a))[0], c = run.boat.core(); if (!o || !c) return false; smash(run, api, o, 1.1 * k); c.hp = Math.min(c.max, c.hp + c.max * (0.1 + 0.08 * k)); const q = run.boat.pos(c); fx(run, 'drain', { x: o.x, y: o.y, x0: q.x, y0: q.y, dur: 0.9 }); sfx.bubble?.(P.x, P.y); } },
  stars: { icon: '🌠', name: 'Starfall', cd: 20, desc: k => `Calls down ${Math.round(2 + 2 * k)} shooting stars on whatever's ahead.`,
    use(run, P, api, k) { const L = near(run, api, P.x + 120, P.y, 560).slice(0, Math.round(2 + 2 * k)); if (!L.length) return false; L.forEach((o, i) => fx(run, 'star', { o, x: o.x, y: o.y, dur: 0.45 + i * 0.09, pow: k })); sfx.achievement?.(); } },
};
const WHO = {
  fire: 'dragon rainbowdragon phoenix devilpup lavaslime sunlion', frost: 'icedragon penguin polarbear arcticfox snowleopard husky walrus puffin seal', coins: 'otter goldotter seaotter raccoon tanuki squirrel chipmunk hamster goldfish clownfish',
  shield: 'turtle crystalturtle pangolin snail hedgehog crab ladybug puffer diamonddragon', heal: 'beaver koala unicorn angelcat axolotl bunny lamb candybear manatee capybara fawn', ram: 'moose goat zebra donkey hippo elephant narwhal shark calf',
  zap: 'cybergnome robopup jelly pixelcat stingray bee', grab: 'octopus kraken', gust: 'owl swan flamingo pelican toucan cloudpuff chick', lucky: 'duck goldenduck frog frogprince koi piglet kitty', roar: 'whitetiger lion tiger wolf bearcub panda fox',
  cheer: 'peacock puppy corgi shiba dalmatian parrot mouse platypus llama', quick: 'meerkat lemur redpanda seahorse giraffe sloth', drain: 'vampbat ghost gothsloth', stars: 'galaxycat moonbunny starwhale',
};
const OF = {}; for (const [k, l] of Object.entries(WHO)) for (const id of l.split(' ')) OF[id] = k;
export const trickOf = def => def && OF[def.id] ? TRICKS[OF[def.id]] : null;
export const strength = (def, lv) => (1 + 0.08 * (lv - 1)) * RARE_K[def.r];
export const recharge = (def, lv) => trickOf(def).cd * (1 - 0.035 * (lv - 1)) * RARE_CD[def.r];

/* ---------- in the run ---------- */
// called every frame while the pet is out. H: { combo(n), fast } from maxfun.js
export function updateTrick(run, P, dt, api, H) {
  for (const f of run.petFx || []) { f.t += dt; if (f.k === 'star' && f.t >= f.dur && !f.done) { f.done = true; if (!idOf(f.o).dead) { smash(run, api, f.o, f.pow); boomFx(run, f.x, f.y, 60, 'gold'); } } } if (run.petFx?.length) run.petFx = run.petFx.filter(f => f.t < f.dur);
  const boat = run.boat, chase = Math.hypot(boat.vx, boat.vy); // fetched coins fly to the boat
  for (const c of run.world.coins) if (c.fetch && !c.taken) { const dx = boat.x - c.x, dy = boat.y - c.y, d = Math.hypot(dx, dy) || 1, s = Math.min(d, (1000 + chase) * dt); c.x += dx / d * s; c.y += dy / d * s; c.pulled = true; }
  const T = P.trick; if (!T || run.over || run.won || !boat.blocks.length) return;
  if (P.pop > 0) P.pop -= dt;
  P.pw -= dt * (H.fast || 1); if (P.pw > 0 || P.dash || P.charge) return;
  if (T.use(run, P, api, P.k, H) === false) { P.pw = 0.4; return; }
  P.pw = P.pwMax; P.pop = 1.5; P.tricks = (P.tricks || 0) + 1; if (P.tricks === 1) api.toast(`${T.icon} ${P.def.name}: ${T.name}!`);
}
// a charging pet races ahead and smashes what it meets; true while it's at it
export function chargeStep(run, P, dt, api) {
  const C = P.charge; if (!C) return false; C.t -= dt; P.x += C.x * 1700 * dt; P.y += C.y * 1700 * dt; P.face = C.x < 0 ? -1 : 1;
  for (const o of near(run, api, P.x, P.y, 62)) { const id = idOf(o); if (C.hit.has(id)) continue; C.hit.add(id); smash(run, api, o, 1.1 * C.k); api.burst(o.x, o.y, '#ffffff', 8, true); P.hits++; }
  if (C.t <= 0) P.charge = null; return true;
}
export function drawTricks(g, run) {
  const L = run.petFx, t = run.t; if (run.frozen?.length) for (const f of run.frozen) { const o = f.o, R = f.list === 'robots' || f.list === 'ufos' ? 110 : f.list === 'pirates' ? 120 : 64; g.fillStyle = 'rgba(170,232,255,.42)'; g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 3; g.beginPath(); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + 0.3, r = R * (i % 2 ? 0.82 : 1.06); g.lineTo(o.x + Math.cos(a) * r, o.y + Math.sin(a) * r * 0.82); } g.closePath(); g.fill(); g.stroke(); }
  if (!L?.length) return; g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  for (const f of L) { const u = f.t / f.dur, a = 1 - u; if (f.k === 'ring') { f.x = run.boat.x; f.y = run.boat.y; } else if ((f.k === 'fire' || f.k === 'roar' || f.k === 'frost') && run.pet) { f.x = run.pet.x; f.y = run.pet.y; } // (these move along with whoever made them)
    if (f.k === 'fire') { g.save(); g.translate(f.x, f.y); g.rotate(f.a); for (const [c, w] of [['255,70,10', 1], ['255,150,20', 0.7], ['255,236,120', 0.38]]) { g.fillStyle = `rgba(${c},${a * 0.72})`; for (let i = 0; i < 9; i++) { const q = (i + 1) / 9, d = f.R * q * Math.min(1, u * 3.4), r = (12 + q * 62) * w * (0.8 + 0.3 * Math.sin(t * 30 + i * 2)); g.beginPath(); g.arc(d, Math.sin(i * 2.4 + t * 9) * q * 46 * w, r, 0, 7); g.fill(); } } g.restore(); }
    else if (f.k === 'frost' || f.k === 'roar' || f.k === 'ring') { const c = f.k === 'frost' ? '190,238,255' : f.k === 'roar' ? '255,214,120' : f.c; for (let i = 0; i < 3; i++) { const q = Math.min(1, u * 1.5 - i * 0.16); if (q <= 0) continue; g.strokeStyle = `rgba(${c},${a * 0.8})`; g.lineWidth = 12 - i * 3; g.beginPath(); g.arc(f.x, f.y, f.R * q, 0, 7); g.stroke(); } if (f.k === 'frost') { g.fillStyle = `rgba(255,255,255,${a})`; for (let i = 0; i < 18; i++) { const an = i * 2.4, d = f.R * u * (0.3 + (i % 5) * 0.16); g.fillRect(f.x + Math.cos(an) * d - 3, f.y + Math.sin(an) * d - 3, 6, 6); } } }
    else if (f.k === 'zap') { for (const [c, w] of [[`rgba(90,170,255,${a * 0.6})`, 14], [`rgba(230,250,255,${a})`, 5]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); f.pts.forEach(([x, y], i) => { if (!i) { g.moveTo(x, y); return; } const [px, py] = f.pts[i - 1]; for (let q = 1; q <= 5; q++) { const m = q / 5, j = q < 5 ? 1 : 0; g.lineTo(px + (x - px) * m + Math.sin(q * 7 + i * 3 + t * 60) * 16 * j, py + (y - py) * m + Math.cos(q * 5 + i + t * 60) * 16 * j); } }); g.stroke(); } }
    else if (f.k === 'heart') { const y = f.y - u * 46, r = 11; g.fillStyle = `rgba(90,235,130,${a})`; g.beginPath(); g.moveTo(f.x, y + r * 0.8); g.bezierCurveTo(f.x - r * 1.4, y - r * 0.2, f.x - r * 0.6, y - r * 1.2, f.x, y - r * 0.4); g.bezierCurveTo(f.x + r * 0.6, y - r * 1.2, f.x + r * 1.4, y - r * 0.2, f.x, y + r * 0.8); g.fill(); }
    else if (f.k === 'spark') { g.fillStyle = `rgba(${f.c},${a})`; for (let i = 0; i < 12; i++) { const an = i / 12 * 6.283, d = 20 + u * 92; g.beginPath(); g.arc(f.x + Math.cos(an) * d, f.y + Math.sin(an) * d, 7 * a + 1, 0, 7); g.fill(); } }
    else if (f.k === 'grab') { const q = Math.min(1, u * 2.4); for (const [c, w] of [['#4a1a70', 18], ['#9a4fd0', 12]]) { g.globalAlpha = Math.min(1, a * 2); g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(f.x0, f.y0); g.quadraticCurveTo((f.x0 + f.x) / 2 + Math.sin(t * 12) * 34, (f.y0 + f.y) / 2 - 60, f.x0 + (f.x - f.x0) * q, f.y0 + (f.y - f.y0) * q); g.stroke(); } g.globalAlpha = 1; }
    else if (f.k === 'gust') { const b = run.boat, [x, y] = heading(b), fade = Math.min(1, a * 4); g.strokeStyle = `rgba(255,255,255,${0.6 * fade})`; g.lineWidth = 4; for (let i = 0; i < 7; i++) { const k = (t * 1.7 + i * 0.37) % 1, off = (i - 3) * 38, sx = b.x + x * (-260 + k * 520) - y * off, sy = b.y + y * (-260 + k * 520) + x * off; g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx - x * 74, sy - y * 74); g.stroke(); } }
    else if (f.k === 'drain') { g.fillStyle = `rgba(200,70,140,${Math.min(1, a * 2)})`; for (let i = 0; i < 8; i++) { const q = Math.max(0, Math.min(1, u * 1.5 - i * 0.06)); g.beginPath(); g.arc(f.x + (f.x0 - f.x) * q, f.y + (f.y0 - f.y) * q - Math.sin(q * 3.14) * 50, 8 - i * 0.6, 0, 7); g.fill(); } }
    else if (f.k === 'star') { const x = f.x - (1 - u) * 240, y = f.y - (1 - u) * 420; g.strokeStyle = 'rgba(255,240,170,.75)'; g.lineWidth = 7; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 50, y - 88); g.stroke(); g.fillStyle = '#fffbe0'; g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 7 : 17, an = i * 0.628 + t * 8; g.lineTo(x + Math.cos(an) * r, y + Math.sin(an) * r); } g.fill(); } }
  g.restore();
}
