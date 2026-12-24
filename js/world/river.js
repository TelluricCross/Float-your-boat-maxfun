import { placeProcedural } from '../game/procedural.js';
import { limitHard } from '../game/mega-themes.js';
// The river: its shape (banks), stages, and the current (flow) at any point.
import { STAGES, WORLD, PHYSICS, RANDOM_THEMES, buildCourse, SLOTS, TREASURE_THEMES, TREASURE_CHANCE, THEMES, ENDLESS, STAGE_LUCK } from '../config.js';
import { HARD_RULES } from '../game/mega-themes.js';
import { PROC_SLOT } from '../game/procedural.js';
import { HARD_THEMES, placeLairs } from '../game/mega-themes.js';
import { rollProcedural } from '../game/procedural.js';
import { clamp } from '../util.js';

// The course for the current run: River Run, then 9 random stages
let COURSE = STAGES;
export const course = () => COURSE;
export const setCourse = c => { COURSE = c; };
// luck = { chill: n, treasure: n } map-upgrade blocks on the boat (engine.js startRun)
// extra = River+ level: that many more stages after stage 10 (stage 14 is hard, stage 15 has a big boss)
export const courseSlots = (extra = 0) => {
  const n = SLOTS.length + extra;
  return { hard: [...HARD_RULES.slots, ...(n >= 14 ? [13] : [])], boss: [4, 9, ...(n >= 15 ? [14] : [])] };
};
export function pickCourse(luck = {}, extra = 0) {
  const pool = [...RANDOM_THEMES], CS = courseSlots(extra);
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  const picks = pool.slice(0, SLOTS.length - 1 + extra);
  // rare: about 1 run in TREASURE_CHANCE gets a treasure stage in place of one random stage (never more than one)
  if (Math.random() < TREASURE_CHANCE) picks[Math.floor(Math.random() * picks.length)] = TREASURE_THEMES[Math.floor(Math.random() * TREASURE_THEMES.length)];
  let out = stageLuck(placeProcedural(limitHard(['river', ...picks], RANDOM_THEMES, Math.random, CS.hard)), luck, Math.random, CS);
  // final check: every hard slot holds a hard stage, and no treasure stage sits on a hard or boss stage
  // (the boss would skip it); a displaced treasure stage swaps onto an ordinary stage
  const ordinary = () => out.map((k, j) => j).filter(j => j > 0 && !CS.hard.includes(j) && !CS.boss.includes(j) && j !== PROC_SLOT && !THEMES[out[j]]?.treasure);
  for (const i of [...CS.hard, ...CS.boss]) if (i < out.length && THEMES[out[i]]?.treasure) { const ok = ordinary(), j = ok[Math.floor(Math.random() * ok.length)]; if (j !== undefined) [out[i], out[j]] = [out[j], out[i]]; }
  for (const i of CS.hard) if (i < out.length && !THEMES[out[i]]?.hard) { const spare = HARD_THEMES.filter(k => !out.includes(k)); if (spare.length) out[i] = spare[Math.floor(Math.random() * spare.length)]; }
  return buildCourse(placeLairs(out, CS.boss), extra > 0);
}

// Map upgrades: each ordinary random stage (not River Run, the hard stages, the boss stages 5 and 10, or the Crazy Stage)
// gets a chance to become a treasure stage, else a chill stage. Never the same one twice in a run.
export const BOSS_SLOTS = [4, 9];
export function stageLuck(themes, luck, rng = Math.random, CS = courseSlots(themes.length - SLOTS.length)) {
  const pT = Math.min(STAGE_LUCK.treasure.max, (luck.treasure || 0) * STAGE_LUCK.treasure.per);
  const pC = Math.min(STAGE_LUCK.chill.max, (luck.chill || 0) * STAGE_LUCK.chill.per);
  if (!pT && !pC) return themes;
  const out = themes.slice(), unused = list => list.filter(k => !out.includes(k));
  const chills = Object.keys(THEMES).filter(k => THEMES[k].chill && RANDOM_THEMES.includes(k));
  for (let i = 1; i < out.length; i++) {
    if (CS.hard.includes(i) || CS.boss.includes(i) || i === PROC_SLOT) continue;
    const k = out[i]; if (THEMES[k]?.treasure || THEMES[k]?.hard || THEMES[k]?.procedural) continue;
    let pool = null;
    if (rng() < pT) pool = unused(TREASURE_THEMES); else if (rng() < pC && !THEMES[k]?.chill) pool = unused(chills);
    if (pool && pool.length) out[i] = pool[Math.floor(rng() * pool.length)];
  }
  return out;
}

// The Endless River: exactly like a normal run but it never stops: every block of 10 stages has hard stages at 4 and 7,
// a Crazy Stage at 9 (a new mix each time) and normal stages (no treasure stages) in between, reshuffled when used up.
export function pickEndlessCourse() {
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const normal = RANDOM_THEMES.filter(k => !THEMES[k].hard && !THEMES[k].treasure && !THEMES[k].procedural);
  let np = [], hp = [];
  const take = (pool, src, prev) => { if (!pool.length) pool.push(...shuffle([...src])); let k = pool.pop(); if (k === prev && pool.length) { pool.unshift(k); k = pool.pop(); } return k; };
  const out = ['river'];
  for (let i = 1; i < ENDLESS.stages; i++) {
    const m = i % 10;
    const crazy = m === 8 ? (i === 8 ? 'procedural' : 'procedural' + Math.min(15, Math.floor(i / 10))) : null;
    out.push(crazy || ((m === 3 || m === 6) ? take(hp, HARD_THEMES, out[i - 1]) : take(np, normal, out[i - 1])));
  }
  for (const k of new Set(out)) if (THEMES[k]?.procedural) rollProcedural(Math.random, k); // a fresh mix for every Crazy Stage
  return buildCourse(placeLairs(out, out.map((k, i) => i).filter(i => i % 5 === 4))); // (every 5th stage has a boss)
}

// A tunnel covers every stage change: from `before` metres before the new stage to `after` metres into it.
// tunnelAt(x) = how deep in a tunnel x is (0 = outside, 1 = fully inside; it fades in and out at the ends).
export const TUNNEL = { before: 240, after: 60, fade: 200 };
export function tunnelAt(x) {
  for (let i = 1; i < COURSE.length; i++) {
    const s = COURSE[i].start * WORLD.PX + WORLD.START_X, a = s - TUNNEL.before * WORLD.PX, b = s + TUNNEL.after * WORLD.PX;
    if (x > a && x < b) return Math.min(1, (x - a) / TUNNEL.fade, (b - x) / TUNNEL.fade);
  }
  return 0;
}
// Tunnel spans [start, end] in px that overlap x0..x1 (for drawing)
export function tunnelsIn(x0, x1) {
  const out = [];
  for (let i = 1; i < COURSE.length; i++) {
    const s = COURSE[i].start * WORLD.PX + WORLD.START_X, a = s - TUNNEL.before * WORLD.PX, b = s + TUNNEL.after * WORLD.PX;
    if (b > x0 && a < x1) out.push([a, b]);
  }
  return out;
}

export const stageIndex = m => { let i = 0; COURSE.forEach((s, k) => { if (m >= s.start) i = k; }); return i; };
export const stageAt = x => COURSE[stageIndex(x / WORLD.PX)];

// The open water of the stage containing x, in px: from the end of the tunnel before it
// to the start of the tunnel after it (monsters from a stage stay inside this)
export function stageSpan(x) {
  const m = (x - WORLD.START_X) / WORLD.PX, i = stageIndex(m), P = WORLD.PX, X = WORLD.START_X;
  const a = i ? (COURSE[i].start + TUNNEL.after) * P + X : -Infinity;
  const b = i < COURSE.length - 1 ? (COURSE[i + 1].start - TUNNEL.before) * P + X : Infinity;
  return { i, a, b };
}

// Numeric stage value, blended smoothly across the start of each stage
export function stageValue(x, key) {
  const m = x / WORLD.PX, i = stageIndex(m), v = COURSE[i][key] ?? 0;
  if (!i) return v;
  const f = clamp((m - COURSE[i].start) / 50, 0, 1);
  return (COURSE[i - 1][key] ?? 0) + (v - (COURSE[i - 1][key] ?? 0)) * f;
}

// Centre line: a slow, gentle wind
export function centerY(x) {
  const b = stageValue(x, 'bend');
  return WORLD.MID_Y + Math.sin(x * 0.0008) * 240 * b + Math.sin(x * 0.0021 + 2) * 70 * b;
}
export const halfWidth = x => stageValue(x, 'half') + Math.sin(x * 0.0013 + 1) * 40;
export const topBank = x => centerY(x) - halfWidth(x);
export const bottomBank = x => centerY(x) + halfWidth(x);
export const slopeOf = (fn, x) => (fn(x + 2) - fn(x - 2)) / 4;

/*
  Current at (x, y).
  1. The main flow follows the river's direction. It is fastest mid-river and slowest by the banks,
     with gentle faster/slower bands, so one side of a boat gets pushed harder and it spins.
  2. Jets: streaks of faster water pushing a set direction.
  3. Eddies: swirls that spin and pull the boat.
  `features` = currently active jets and eddies (see spawner.js).
*/
export function currentAt(x, y, features) {
  const cy = centerY(x), hw = halfWidth(x), sl = slopeOf(centerY, x);
  const n = Math.hypot(1, sl), off = clamp((y - cy) / hw, -1, 1);
  const bands = Math.sin(y * 0.016 + x * 0.0015) * 0.6 + Math.sin(y * 0.037 - x * 0.004) * 0.4;
  const mag = stageValue(x, 'flow') * (0.15 + 0.85 * (1 - off * off)) * (1 + PHYSICS.SHEAR_BANDS * bands);
  let vx = mag / n, vy = mag * sl / n;
  for (const f of features) {
    const dx = x - f.x, dy = y - f.y;
    if (f.k === 'jet') {
      const along = dx * f.ux + dy * f.uy, side = -dx * f.uy + dy * f.ux;
      const k = f.s * Math.exp(-(along * along) / (f.len * f.len) - (side * side) / (f.wid * f.wid));
      vx += f.ux * k; vy += f.uy * k;
    } else {
      const d2 = dx * dx + dy * dy;
      if (d2 > f.r * f.r * 9) continue;
      const k = f.s * Math.exp(-d2 / (f.r * f.r)) / f.r;
      vx += (-dy * f.dir - dx * 0.18) * k;
      vy += (dx * f.dir - dy * 0.18) * k;
    }
  }
  return { x: vx, y: vy };
}
