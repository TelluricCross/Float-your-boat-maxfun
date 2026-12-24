// 🎉 Party gnome stages: what the gnomes do (settings in gnome-themes.js, drawings in gnome-art.js).
//   gnometube / gnometan   critters (stages-new.js floats them along with the current; they never touch the boat)
//   yacht                  a party yacht that cruises alongside you near a bank while its gnomes throw gold at your boat.
//                          Each throw arcs through the air and lands just ahead of you as coins (or a burst of them).
//                          Yachts never hit the boat: they're scenery that pays.
import { WORLD } from '../config.js';
import { centerY, halfWidth, topBank, bottomBank, stageAt, stageSpan, stageValue } from '../world/river.js';
import { rand } from '../util.js';
import { sfx } from '../audio/sound.js';

export const GNOME_KINDS = ['gnometube', 'gnometan', 'gnomecyber', 'cyberboat', 'yacht'];
const Y = { beside: 60, wake: 1500, life: 26, inset: 175, lead: 380, every: [0.45, 0.85], fly: 0.85, bagChance: 0.22 };
const NAMES = { classic: 'The yacht club', golden: 'A golden mega-yacht', tiki: 'A tiki party barge' };
const stOf = x => stageAt(x - WORLD.START_X) || {};

export function spawnGnome(w, kind, x) {
  const st = stOf(x);
  if (kind === 'yacht') {
    const n = w.yachts.length;
    w.yachts.push({ skin: st.yachtSkin || 'classic', x, y: centerY(x), side: n % 2 ? 1 : -1, state: 'wait', t: 0, cool: 1.2, bob: rand(0, 6), lead: rand(-120, 160), seed: Math.random() });
    return;
  }
  // giant gnomes floating about (critters)
  const y = centerY(x) + rand(-0.75, 0.75) * halfWidth(x);
  const cyberBoat = kind === 'cyberboat', cyber = cyberBoat || kind === 'gnomecyber', m0 = Math.floor(rand(0, 6)), mood = cyber ? m0 - m0 % 2 + (cyberBoat ? 1 : 0) : m0; // (an odd mood is drawn as a boat)
  if (cyberBoat) kind = 'gnomecyber';
  // cyber boats (3/4 view) cruise along the river and barely turn
  w.critters.push({ kind, x, y, a: cyberBoat ? rand(-0.25, 0.25) : rand(-0.5, 0.5) + (Math.random() < 0.5 ? 0 : Math.PI), spin: cyberBoat ? 0 : rand(-0.25, 0.25), bob: rand(0, 6), size: kind === 'gnometan' ? 2.8 : 3,
    mood, look: Math.random(), pair: kind === 'gnometube' && !st.yachtCount && Math.random() < 0.25 && (w.gnomePairs = (w.gnomePairs || 0) + 1) <= 6 });
}

export function updateGnomes(run, dt, api) {
  const w = run.world, boat = run.boat; if (!w.yachts) return;
  const live = !run.over && !run.won && boat.blocks.length && !boat.lift && !boat.fall;
  for (const yc of w.yachts) {
    yc.t += dt; yc.bob += dt;
    if (yc.state === 'wait') {
      if (live && boat.x > yc.x - Y.wake) {
        yc.state = 'cruise'; yc.t = 0; yc.x = boat.x + 1100 + yc.lead; yc.y = laneY(yc, yc.x, boat); yc.vx = boat.vx;
        if (!run.toldYacht) { run.toldYacht = 1; api.toast(`🛥️ ${NAMES[yc.skin] || 'A party yacht'}! The gnomes are making it rain!`); }
        sfx.horn?.(yc.x, yc.y);
      }
      continue;
    }
    const span = yc.fence || (yc.fence = stageSpan(yc.x));
    if (yc.state === 'cruise' && (yc.t > Y.life || !live || boat.x > span.b - 150)) { yc.state = 'leave'; yc.t = 0; api.toast?.('🥂 The gnomes wave goodbye!'); }
    if (yc.state === 'leave') { yc.vx = (yc.vx || 0) + 300 * dt; yc.x += yc.vx * dt; yc.y += yc.side * 60 * dt; if (yc.t > 8 || yc.x > boat.x + 3000) yc.gone = true; continue; }
    // cruise: keep just ahead of the boat, hugging its bank
    const tx = boat.x + Y.lead + reach(boat) + yc.lead, want = (tx - yc.x) * 1.6 + boat.vx;
    yc.vx = (yc.vx || 0) + (want - (yc.vx || 0)) * Math.min(1, dt * 3);
    yc.x += yc.vx * dt; yc.y += (laneY(yc, yc.x, boat) - yc.y) * Math.min(1, dt * 1.2);
    // the gnomes throw gold at the boat
    yc.cool -= dt;
    if (yc.cool <= 0 && live && Math.abs(yc.x - boat.x) < 900) {
      yc.cool = rand(...Y.every);
      const bag = Math.random() < Y.bagChance, tt = Y.fly * rand(0.9, 1.15);
      const ax = boat.x + boat.vx * tt + rand(-40, 140), ay = boat.y + boat.vy * tt + rand(-90, 90);
      const from = deckSpot(yc);
      w.goldtoss.push({ x0: from.x, y0: from.y, x1: ax, y1: ay, t: 0, dur: tt, bag, skin: yc.skin, spin: rand(4, 9) * (Math.random() < 0.5 ? -1 : 1) });
      yc.throwT = 0.35; yc.thrower = Math.floor(Math.random() * 3);
    }
    if (yc.throwT > 0) yc.throwT -= dt;
  }
  w.yachts = w.yachts.filter(yc => !yc.gone);
  // gold in the air: lands as coins just ahead of the boat
  for (const p of w.goldtoss) {
    p.t += dt;
    if (p.t >= p.dur && !p.done) {
      p.done = true;
      const v = stageValue(p.x1, 'coinValue') || 1;
      if (p.bag) { api.coins(p.x1, p.y1, 6, v); api.burst?.(p.x1, p.y1, '#ffd23a', 14); }
      else { api.coins(p.x1, p.y1, 2, v); api.burst?.(p.x1, p.y1, '#ffe98a', 6); }
      sfx.splash?.(p.x1, p.y1);
    }
  }
  w.goldtoss = w.goldtoss.filter(p => !p.done);
}

// where a yacht sails: beside the boat on its side, but always in the water (never over the land)
function laneY(yc, x, boat) {
  const hw = halfWidth(x), inset = Math.min(Y.inset, hw * 0.55), lo = topBank(x) + inset, hi = bottomBank(x) - inset;
  const want = (boat ? boat.y : centerY(x)) + yc.side * (Y.beside + reach(boat) * 0.25); // alongside the boat, a safe gap away (so it stays on screen)
  return Math.max(lo, Math.min(hi, want));
}
// where the throwing gnome stands (near the side facing the river)
export function deckSpot(yc) { return { x: yc.x + (yc.thrower ?? 1) * 40 - 40, y: yc.y - yc.side * 30 }; }
// how far the boat's blocks reach from its centre (so a big boat gets more room), worked out now and then
let reachAt = -1, reachV = 0;
function reach(boat) {
  if (!boat) return 150;
  const now = Math.floor(performance.now() / 500);
  if (now !== reachAt) { reachAt = now; reachV = 0; for (const b of boat.blocks) { const d = Math.hypot(b.lx, b.ly); if (d > reachV) reachV = d; } reachV += 20; }
  return reachV;
}
