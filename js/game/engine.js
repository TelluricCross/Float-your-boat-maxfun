// The run: physics steps, collisions, damage, progress and the end-of-run results.
import { frameWork } from './water.js';
import { boomFx } from './explosions.js';
import { takeForRun, CONS_BY_ID } from '../consumables.js';
import { submitRun } from '../leaderboard.js';
import { setGoal, NORMAL_GOAL, ENDLESS, endlessTaper, ACTIVES } from '../config.js';
import { PARTS, PHYSICS, WORLD, GOAL, ORDER, REWARDS, HAZARDS, STAGE_REWARDS, S, CORE, BLOCK_COLORS, BLOCK_COLOR, THEMES, PACKS, packUnlockAt } from '../config.js';
import { save, persist, packOpen, addParts, unlocked, skipReward } from '../save.js';
import { attached } from '../boat.js';
import { Vessel } from './vessel.js';
import { STATIC } from '../physics/body.js';
import { resolve, circles } from '../physics/contact.js';
import { createWorld, updateWorld, coinGroup } from '../world/spawner.js';
import { zonesAt, gravityAt, pirateControl, updateDragons, updateFireballs, heatOf, chocOf, gravOf } from './hazards.js';
import { currentAt, centerY, topBank, bottomBank, slopeOf, stageIndex, setCourse, course, pickCourse, pickEndlessCourse, courseSlots } from '../world/river.js';
import { updateMonsters, liftStep, shipOf } from './monsters.js';
import { updateNewStages } from './stages-new.js';
import { fenceMobs } from './fence.js';
import { initActives, updateActives, hideActives, allyStep } from './actives.js';
import { BUILD, buildStart, buildStep } from './buildrun.js';
import { FISHRUN, fishStart, fishStep, catchFish } from './fishrun.js';
import { fishThemes, landCatch, FISH_BY_ID, sellRiver } from '../fishing.js';
import { goalLine } from '../goal.js';
import { POWER } from '../power.js';
import { sfx, setListener } from '../audio/sound.js';
import { riverSound } from '../audio/samples.js';
import { setMusicStyle } from '../audio/music.js';
import { ABILITIES, inputsNeeded } from './abilities.js';
import { advancedSteer } from './autosteer.js';
import { noteBest as noteIdleBest } from '../idle.js';
import { BOSS, startBoss } from './bosses.js';
import { trickLook, rockYAt } from './tricks.js';
import { lbName } from '../leaderboard.js';
import { input, setControlsActive, showTouchControls } from './input.js';
import { render, resetView, screenFrac } from './render.js';
import { showScreen, openModal, closeModal, updateTopBar } from '../ui/shell.js';
import { $, fmt, rand } from '../util.js';
import { startNarrator, stopNarrator, narrate, tickNarrator, narratorWrapUp, bumpStat, onStat, peakStat as peakStatX } from './narrator.js';
import { funStart, funResume, funFrame, funStep, funEvent, funHurt, funStageChange, funSecondWind, funEnd, funSaveGhost, funDmgMul, funRamMul, funSmash, funCoinMul } from './maxfun.js';
import { meta, plusMods, plusWin, dailyThemes, dailyDone, earnSpin, dailyBest } from '../meta.js';
import { buildCourse } from '../config.js';
import { hideFrozen, showFrozen } from './pet-powers.js';
import { voyage, REGION, regionCount } from '../regions.js';
import { eventCourse, eventNow } from '../events.js';
import { coachStart, coachFrame, coachStop, coachHolds } from './coach.js';
import { start3, hold3, in3, ahead3, picture3, home3, say3, FOUND } from './run3d.js'; // 🧊 the 3D run

const BLOCK_R = S * 0.52; // collision radius of one block
let run = null, last = 0;
// Pauses the run while a phone is held upright (see main.js: the 'turn your phone sideways' screen)
export const halt = { rotate: false, user: false }; // user: the player paused the run (⏸)

// River+ (Max Fun): more of every hazard, and one more attacker allowed per stage, for each level
const HAZARD_KEYS = ['rocks', 'floaters', 'dragons', 'mosasaurs', 'catapults', 'throwers', 'elves', 'laserCats', 'pirates', 'vikings', 'battleships',
  'ghosts', 'toys', 'sticky', 'choc', 'lava', 'cute', 'planets', 'holes', 'strikes'];
const BASE_MOBS = WORLD.MOBS_PER_STAGE;
const TESTERS = new Set(['cyb3rgnome']); // leaderboard names, in lower case
// the story: a run with an end brings your neighbors home (the Endless River and Build-as-You-Go go on until you sink)
const tale = run => !!run.opts?.three && !run.endless;
export function startRun(opts = {}) {
  if (opts instanceof Event) opts = {};
  halt.user = false;
  const set = opts.build ? new Set([{ ...BUILD.core }]) : attached(save.design); // Build-as-You-Go: just the ship core
  if (!set.size) return false;
  const mods = plusMods(opts.fishing ? 0 : meta.plusSel); // (the Fishing River is always at Normal: its pay is fish)
  let C = opts.testThemes ? buildCourse(opts.testThemes) : opts.region ? voyage(opts.region, 10 + mods.L) : opts.fishing ? buildCourse(fishThemes()) : opts.endless ? pickEndlessCourse() : opts.daily ? buildCourse(dailyThemes()) : pickCourse(opts.build ? {} : stageLuckOf(save.design), mods.L); // River+N: N extra stages (not the Daily River: it's the same 10 for everyone)
  const cons = takeForRun(opts); // 🎒 the consumables picked on the Launch tab that work in this mode (used up now)
  if (cons.map && !C.some(st => THEMES[st.theme]?.treasure)) { // 🗺️ Treasure Map: one ordinary stage becomes a treasure stage
    const CS = courseSlots(mods.L), ok = C.map((st, i) => i).filter(i => i > 0 && !CS.hard.includes(i) && !CS.boss.includes(i) && !THEMES[C[i].theme]?.procedural);
    const tre = Object.keys(THEMES).filter(k => THEMES[k].treasure && !THEMES[k].fishing);
    if (ok.length && tre.length) { const th = C.map(st => st.theme); th[ok[Math.floor(Math.random() * ok.length)]] = tre[Math.floor(Math.random() * tre.length)]; C = buildCourse(th, mods.L > 0); }
  }
  // A beta tester's treat: their next run always has Thanks Beta Testers! as stage 2, until they've sailed into it once
  // (not on the Daily River, where everyone gets the same course, or the Fishing River)
  if (!opts.fishing && !opts.daily && !opts.region && !opts.testThemes && !meta.testerTreat && TESTERS.has(lbName().trim().toLowerCase())) {
    const th = C.map(st => st.theme), at = THEMES[th[1]]?.treasure ? 2 : 1, old = th.indexOf('gnomecyber'); if (old > 0) th[old] = th[at]; th[at] = 'gnomecyber'; C = buildCourse(th, mods.L > 0 && !opts.endless);
  }
  if (opts.event) C = eventCourse(C, opts.event); // 📅 the weekly event's twist
  setGoal(C[C.length - 1].start + ENDLESS.len); // the end of the last stage (the Endless River's is far, far away) // the Endless River has no treasure to reach // River Run + 9 random stages (the Daily River: the same for everyone today)
  if (mods.L) C = C.map(st => { const o = { ...st }; for (const k of HAZARD_KEYS) if (typeof o[k] === 'number') o[k] *= mods.haz; return o; });
  WORLD.MOBS_PER_STAGE = BASE_MOBS + mods.mobs;
  setCourse(C);
  const boat = new Vessel([...set]);
  boat.x = WORLD.START_X; boat.y = centerY(WORLD.START_X); boat.vx = 60;
  run = {
    cons,
    endless: !!opts.endless, pickedAt: [0], bossGoldAt: [0],
    boat, world: createWorld(), t: 0, acc: 0, dist: 0, progX: 0, progT: 0, stage: 0,
    toasts: [], fx: [], pieces: [], streaks: [], over: false, picked: 0, told: {}, shake: 0,
    prevBest: save.best, barBest: !opts.build && !opts.endless && !opts.fishing && !opts.daily && mods.L ? (save.bestPlus?.[mods.L] || save.best) : save.best, // the gold 'your best' bar: on River+N, your best on that level (its river is longer than Normal's)
    unlockedAtStart: new Set(ORDER.filter(unlocked)), newThemes: [], firstBeat: [],
    noWheel: !opts.build && !cons.autopilot && !boat.blocks.some(b => b.t === 'helm' || PARTS[b.t]?.autodrive), // no-steering bonus, decided at launch (Auto Steer counts as steering)
    hadWheel: boat.blocks.some(b => b.t === 'helm'),
    design: save.design.filter(b => set.has(b)).map(b => ({ c: b.c, r: b.r, t: b.t })),
    buildMode: !!opts.build, opts: { endless: !!opts.endless, daily: !!opts.daily, build: !!opts.build, fishing: !!opts.fishing, region: opts.region || '', event: opts.event || '', three: !opts.fishing }, // (three: drawn in 3D. Only the shelved Fishing River is flat)
  };
  if (opts.build) buildStart(run);
  if (opts.fishing) fishStart(run); // 🎣 the Fishing River
  funStart(run, opts, api, { flash: (a, b, c, size) => bigFlash(a, b, c, size === 'half' ? 'half' : false), refreshActives: () => initActives(run), damageRock: (r, n) => damageRock(r, n) });
  const loose = opts.build ? 0 : save.design.length - set.size;
  if (loose) toast(`${loose} loose block${loose > 1 ? 's' : ''} fell off at launch`);
  if (opts.region) toast(`${REGION[opts.region].icon} Set sail for ${REGION[opts.region].name}!`);
  if (opts.event) toast(`${eventNow().icon} ${eventNow().name}!`);
  if (opts.fishing && run.noWheel) toast('🎣 Tip: add a Ship\'s Wheel to steer into fish!');
  if (Object.keys(run.cons).length) toast('🎒 Boosts this run: ' + Object.keys(run.cons).map(id => CONS_BY_ID[id].icon + ' ' + CONS_BY_ID[id].name).join(', '));
  showBuffs();
  toast(`Stage 1: ${course()[0].name}`);
  toast(tale(run) ? 'Find your neighbors. Bring them home!' : opts.build ? 'Touch the floating blocks to build your boat!' : 'How far can you get?');
  showTouchControls(opts.build ? ['up', 'down'] : inputsNeeded(boat.blocks, PARTS)); // (Build-as-You-Go: you can always steer)
  initActives(run);
  setControlsActive(true);
  showScreen('play');
  resetView(run);
  coachStart(run); // 🎓 (only the tutorial's run)
  start3(run);
  startNarrator(boat);
  setMusicStyle(course()[0].theme);
  last = performance.now();
  requestAnimationFrame(loop);
  return true;
}

// for snapshots: what's happening right now (or null when no run is on)
export const runState = () => run; // (the pause menu's photo button)
export function runInfo() { if (!run) return null; const st = course()[stageIndex(run.dist)]; return { stage: THEMES[st.theme]?.name || st.name || '', dist: Math.round(run.dist) }; }
/* ---------- ⏯ leave a run and finish it later ---------- */
// While a run is going, a resume point is saved every 3 seconds (and whenever the game is hidden or closed): the boat
// (every block and its health), gold, upgrades, combo, distance, the stage list, consumables and a boss fight in
// progress. Coming back puts the boat at the same spot with that stretch of river filled in fresh. The upgrade
// pick or dock screen that was open at the time is skipped. A finished run clears it.
const RUN_KEY = 'fyb-max-fun-run-v1';
const SKIP = new Set(['petFx', 'frozen', 'iced', 'gust', 'wake', 'boat', 'world', 'toasts', 'fx', 'pieces', 'streaks', 'pet', 'boss', 'act', 'fun', 'fish', 'build', 'cons', 'paused', 'acc', 'saveT', 'snapKill', 'killShot', 'killAt', 'unlockedAtStart', 'over', 'won']);
export function saveRunState() {
  if (!run || run.over || run.won || !run.boat.blocks.length) return;
  try {
    const extra = {};
    for (const [k, v] of Object.entries(run)) if (!SKIP.has(k) && typeof v !== 'function') { try { const j = JSON.stringify(v); if (j !== undefined && j.length < 20000) extra[k] = v; } catch {} }
    const b = run.boat, F = run.fun;
    const data = {
      v: 1, at: Date.now(), extra, cons: run.cons, course: course(), mobs: WORLD.MOBS_PER_STAGE, unlockedAtStart: [...run.unlockedAtStart],
      boat: { x: b.x, y: b.y, a: b.a, blocks: b.blocks.map(x => ({ c: x.c, r: x.r, t: x.t, hp: x.hp, max: x.max, dormant: !!x.dormant })) },
      fun: F ? { ...F, ghost: null, rec: [], trail: [], queue: [] } : null,
      fish: run.fish ? { ...run.fish, deco: [] } : null,
      build: run.build ? { ...run.build, flot: [] } : null,
      boss: run.boss && !run.boss.dead ? { si: run.boss.si, kind: run.boss.kind, hp: run.boss.hp } : null,
      petId: run.pet?.def?.id || '', mobsIn: run.world.mobsIn,
      info: { stage: course()[stageIndex(run.dist)]?.name || '', si: stageIndex(run.dist), dist: Math.round(run.dist), gold: run.picked || 0, fishN: run.fish?.n || 0,
        mode: run.opts?.fishing ? 'Fishing River' : run.opts?.build ? 'Build-as-You-Go' : run.opts?.endless ? 'Endless River' : run.opts?.daily ? 'Daily River' : run.opts?.region ? REGION[run.opts.region].name : run.opts?.event ? 'Weekly event' : 'River' },
    };
    localStorage.setItem(RUN_KEY, JSON.stringify(data));
  } catch {}
}
export function savedRun() { try { const d = JSON.parse(localStorage.getItem(RUN_KEY) || 'null'); if (d?.boat?.blocks) d.boat.blocks = d.boat.blocks.filter(b => PARTS[b.t]); return d && d.v === 1 && d.boat?.blocks?.length ? d : null; } catch { return null; } }
export function clearRunSave() { try { localStorage.removeItem(RUN_KEY); } catch {} }
// pick a saved run back up (endNow: end it straight away, paying out for how far it got)
export function resumeRun(d, endNow = false) {
  if (!d) return false;
  halt.user = false;
  setCourse(d.course); WORLD.MOBS_PER_STAGE = d.mobs || BASE_MOBS;
  setGoal(d.course[d.course.length - 1].start + ENDLESS.len);
  const boat = new Vessel(d.boat.blocks.map(x => ({ c: x.c, r: x.r, t: x.t })));
  for (const b of boat.blocks) { const s = d.boat.blocks.find(x => x.c === b.c && x.r === b.r); if (s) { b.hp = Math.min(s.hp, s.max || b.max); b.dormant = s.dormant; } }
  boat.x = d.boat.x; boat.y = d.boat.y; boat.a = d.boat.a || 0; boat.vx = 60;
  run = { ...d.extra, cons: d.cons || {}, boat, world: createWorld(), acc: 0, toasts: [], fx: [], pieces: [], streaks: [], over: false, unlockedAtStart: new Set(d.unlockedAtStart || []) };
  run.world.nextX = boat.x + 420; run.world.mobsIn = d.mobsIn || {};
  run.opts = { ...run.opts, three: !d.fish }; // (a run saved before every river was 3D)
  if (d.build) run.build = d.build;
  if (d.fish) run.fish = d.fish;
  funResume(run, d.fun, d.petId, api, { flash: (a, b, c, size) => bigFlash(a, b, c, size === 'half' ? 'half' : false), refreshActives: () => initActives(run), damageRock: (r, n) => damageRock(r, n) });
  if (d.boss) { startBoss(run, d.boss.si, d.boss.kind, run.fun?.mods?.L || 0); run.boss.hp = Math.min(run.boss.max, d.boss.hp); }
  const si = stageIndex(run.dist);
  toast(`⏯ Welcome back! ${course()[si]?.name || ''}, ${Math.round(run.dist).toLocaleString()} m`);
  showBuffs();
  showTouchControls(run.buildMode ? ['up', 'down'] : inputsNeeded(boat.blocks, PARTS));
  initActives(run);
  setControlsActive(true);
  showScreen('play');
  resetView(run);
  startNarrator(boat);
  setMusicStyle(course()[si].theme);
  start3(run);
  last = performance.now();
  requestAnimationFrame(loop);
  if (endNow) quitRun();
  return true;
}
// leave the run without ending it: save it and go back to the menus (it's offered again next time)
export function leaveRun() {
  if (!run || run.over) return false;
  saveRunState(); coachStop();
  run.paused = false; if ($('perks')) { $('perks').hidden = true; $('perks').innerHTML = ''; }
  setControlsActive(false); hideActives(); hideBuffs(); stopNarrator();
  run = null; halt.user = false;
  return true;
}
// save when the game is hidden or closed
addEventListener('pagehide', () => saveRunState());
document.addEventListener('visibilitychange', () => { if (document.hidden) saveRunState(); });
export const runActive = () => !!run && !run.over && !run.won && !run.paused; // a run is going and can be paused
export function runToast(text) { if (run) toast(text); }
export function quitRun() { if (run && !run.over) { if (run.won) endRun(tale(run) ? 'You brought your neighbors home!' : 'You reached the treasure!', true); else endRun('You ended the run.'); } }

// how many map-upgrade blocks (Chill, Treasure) the boat carries
const stageLuckOf = design => { const n = {}; for (const b of design) { const k = PARTS[b.t]?.stageLuck; if (k) n[k] = (n[k] || 0) + 1; } return n; };
function toast(text) { run.toasts.push({ text, life: 3 }); }

let restW = 0, restH = 0; // the screen the still picture was painted for
function loop(now) {
  if (!run) return;
  // After a run the river slows down behind the recap and comes to rest as a still picture, so the recap has the phone to itself
  const calm = run.over ? Math.max(0, Math.min(1, 1 - (now - (run.overNow ??= now) - 1000) / 1200)) : 1;
  if (!calm) { if (!run.still) { run.still = true; run.toasts.length = 0; restW = 0; } if (restW !== innerWidth || restH !== innerHeight) { restW = innerWidth; restH = innerHeight; render(run, 0); } requestAnimationFrame(loop); return; } // (painted again only if the phone is turned)
  const fps = run.paused ? 20 : POWER.fps(); // (Battery: at most this many frames a second)
  if (now - last < 1000 / fps - 2) { requestAnimationFrame(loop); return; }
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (hold3(run)) { render(run, 0); requestAnimationFrame(loop); return; } // 🧊 the 3D stage is still loading
  if (!halt.rotate && !halt.user) coachFrame(run, dt);
  if (run.paused || halt.rotate || halt.user || coachHolds()) { render(run, 0); requestAnimationFrame(loop); return; } // the upgrade / dock screen is up, the phone is upright, or the player paused
  run.acc += dt * calm; const began = performance.now();
  while (run.acc >= PHYSICS.STEP) { step(PHYSICS.STEP); run.acc -= PHYSICS.STEP; }
  frame(dt * calm);
  render(run, dt * calm); frameWork(performance.now() - began);
  takeSnapshots();
  requestAnimationFrame(loop);
}

/* ---------- forces ---------- */
// Water, stage hazards and gravity acting on a boat or a broken-off piece.
// Only the player's boat uses block abilities (steering).
function vesselForces(boat, dt, player) {
  const fwd = boat.forward(), side = { x: -fwd.y, y: fwd.x }, w = run.world;
  const exposed = boat.exposed(), zf = { sticky: false, choc: false, cute: false };
  for (const b of boat.blocks) {
    const p = PARTS[b.t], at = boat.pos(b), v = boat.velAt(at.x, at.y);
    const c = currentAt(at.x, at.y, w.active);
    let water = { x: c.x - v.x, y: c.y - v.y }, k = PHYSICS.WATER_DRAG;

    // Stage hazards that act on each block
    const z = zonesAt(w, at.x, at.y);
    if (z.sticky && !p.slick) { // sticky candy holds the block nearly still
      water = { x: c.x * HAZARDS.sticky.grip - v.x, y: c.y * HAZARDS.sticky.grip - v.y }; k *= HAZARDS.sticky.drag;
    }
    if (z.cute) { // cuteness overload: everyone slows down to look at the kittens
      water = { x: c.x * HAZARDS.cute.grip - v.x, y: c.y * HAZARDS.cute.grip - v.y }; k *= HAZARDS.cute.drag;
    }
    if (z.choc && exposed.has(b)) burn(b, HAZARDS.choc.dps * chocOf(p) * dt, at, '#5a3214'); // only outer blocks melt
    if (z.lava && exposed.has(b)) burn(b, HAZARDS.lava.dps * heatOf(p) * dt, at, '#ff7a1a'); // only outer blocks burn
    if (player) { if (z.sticky && !p.slick) zf.sticky = true; if (z.choc) zf.choc = true; if (z.cute) zf.cute = true; if (z.lava && b.t === CORE) narrate('lava', { dt }); }
    if (w.activeWells.length) {
      const gr = gravityAt(w, at.x, at.y, Math.max(0.4, p.mass) * gravOf(p));
      boat.applyForceAt(at.x, at.y, gr.fx, gr.fy);
      if (gr.core) { burn(b, HAZARDS.hole.dps * (gravOf(p) < 1 ? 0.3 : 1) * dt, at, '#b48cff'); if (player) { narrate('hole'); if (b.t === CORE) run.holeTouched = true; } }
    }

    const ra = water.x * fwd.x + water.y * fwd.y, rs = water.x * side.x + water.y * side.y;
    boat.applyForceAt(at.x, at.y,
      k * (ra * p.drag.along * fwd.x + rs * p.drag.side * side.x),
      k * (ra * p.drag.along * fwd.y + rs * p.drag.side * side.y));
    const abl = player && run.buildMode && b.t === CORE ? [coreHelm(boat)] : p.abilities; // Build-as-You-Go: the core steers like a ship's wheel (stronger as the boat gets heavier)
    if (player && !boat.lift) for (const ab of abl || []) {
      ABILITIES[ab.type]?.update({ body: boat, block: b, at, fwd, side, water, input: steerInput(boat), params: ab, dt, current: c, wheels: wheelCount(boat) });
    }
  }
  if (player) { narrate('zones', { dt, ...zf }); if (zf.cute) sfx.purr(); }
  if (player) keelTurn(boat, dt);
  // keels resist spinning: each adds its spinDamp
  const keelDamp = boat.blocks.reduce((t, b) => t + (PARTS[b.t].spinDamp || 0), 0);
  boat.applyTorque(-boat.w * boat.I * (PHYSICS.ANGULAR_DAMP + keelDamp));
}

// Keels swing the boat round so they sit at its back (the upstream end). The more keels, the faster it turns.
function keelTurn(boat, dt) {
  let n = 0, kx = 0, ky = 0;
  for (const b of boat.blocks) if (PARTS[b.t].spinDamp) { n++; kx += b.lx; ky += b.ly; }
  if (!n || boat.lift) return;
  kx /= n; ky /= n;
  if (kx * kx + ky * ky < (S * 0.6) ** 2) return; // keels in the middle: no "back" to point
  const c = currentAt(boat.x, boat.y, run.world.active), cs = Math.hypot(c.x, c.y);
  const mv = cs > 5 ? c : { x: boat.vx, y: boat.vy }; if (Math.hypot(mv.x, mv.y) < 5) return;
  const want = Math.atan2(-mv.y, -mv.x), now = boat.a + Math.atan2(ky, kx);
  let e = want - now; e = Math.atan2(Math.sin(e), Math.cos(e)); // shortest way round
  const rate = Math.min(4, 0.9 + 0.45 * n);                     // turning speed grows with every keel
  const wWant = Math.max(-rate, Math.min(rate, e * 2.2));
  boat.applyTorque((wWant - boat.w) * boat.I * (2 + 1.6 * n)); // (strong enough to beat the keels' own spin damping)
}

// Auto Steer: when you're not steering, it looks ahead and slides the boat around obstacles and away from the banks.
// The Advanced Auto Steer (and the Auto Pilot consumable) uses a smarter brain (autosteer.js) that also dodges drops and
// boss slams, protects the core and inner blocks, and goes after coins, fish and boss minions.
function steerInput(boat) {
  // either Auto Steer block (or the Auto Pilot consumable); the Advanced one (and Auto Pilot) uses the smarter brain
  if (input.up || input.down || !(run.cons?.autopilot || boat.blocks.some(b => PARTS[b.t]?.autodrive))) return input;
  const advanced = run.cons?.autopilot || boat.blocks.some(b => b.t === 'autodrive');
  if (advanced) return advancedSteer(run, boat, { S, BLOCK_R, catchR: run.fish ? FISHRUN.catchR : 16, topBank, bottomBank, slamR: BOSS.slamR, slamDelay: BOSS.slamDelay });
  const A = boat._auto || (boat._auto = { t: 0, dy: 0, out: { up: false, down: false } });
  A.t -= 1 / 120;
  if (A.t <= 0) {
    A.t = 0.12;
    const w = run.world, R = bubbleR(boat) - S * 0.9, look = [];
    for (const r of w.rocks) if (!r.dead && r.x > boat.x - 40 && r.x < boat.x + 620) look.push({ x: r.x, y: r.roll || r.gate || r.car ? rockYAt(r, Math.max(0, r.x - boat.x) / Math.max(120, boat.vx)) : r.y, r: r.R });
    for (const l of w.logs) if (!l.dead && l.x > boat.x - 40 && l.x < boat.x + 620) look.push({ x: l.x, y: l.y, r: 40 });
    for (const ps of w.pirates) if (ps.x > boat.x - 40 && ps.x < boat.x + 700) look.push({ x: ps.x, y: ps.y, r: 90 });
    for (const m of w.mega) if (m.state !== 'wait' && m.x > boat.x - 40 && m.x < boat.x + 700) look.push({ x: m.x, y: m.y, r: m.r || 60 });
    look.push(...trickLook(w, boat, Math.max(120, boat.vx))); // the 8.3 obstacles, where they'll be when the boat arrives
    let best = 0, bestCost = Infinity;
    for (let dy = -300; dy <= 300; dy += 30) {
      const y = boat.y + dy; let cost = Math.abs(dy) * 0.02 + Math.abs(dy - A.dy) * 0.01;
      for (const o of look) {
        const gap = Math.abs(o.y - y) - (o.r + R), near = 1 - Math.max(0, o.x - boat.x) / 700;
        if (gap < 0) cost += (10 - gap * 0.05) * (0.4 + near);
      }
      const xa = boat.x + 200, top = topBank(xa) + R + 30, bot = bottomBank(xa) - R - 30;
      if (y < top) cost += (top - y) * 0.2; if (y > bot) cost += (y - bot) * 0.2;
      if (cost < bestCost) { bestCost = cost; best = dy; }
    }
    A.dy = best;
    A.out = { up: best < -24, down: best > 24 };
  }
  return A.out;
}

// Steering strength on a boat, counted in ship's wheels: each wheel 1, each Auto Steer 5 (cached until it loses blocks)
// Build-as-You-Go: the core's steering push grows with the boat's weight, so it never bogs down.
// Heavier boats still slide across a bit slower (down to 80% of the normal steering speed).
const CORE_HELM = { light: 6.5, grow: 0.9, slow: 0.1, minSpeed: 0.8 };
function coreHelm(boat) {
  const h = PARTS.helm.abilities[0], r = Math.max(1, boat.m / CORE_HELM.light);
  return { ...h, force: h.force * r ** CORE_HELM.grow, speed: h.speed * Math.max(CORE_HELM.minSpeed, r ** -CORE_HELM.slow) };
}
function wheelCount(boat) {
  if (boat._wheelN !== boat.blocks.length) { boat._wheels = boat.blocks.reduce((n, b) => n + (b.t === 'helm' ? 1 : b.t === 'autodrive' ? 5 : 0), 0) || 1; boat._wheelN = boat.blocks.length; }
  return boat._wheels;
}

function logForces(log) {
  const fwd = log.forward(), side = { x: -fwd.y, y: fwd.x };
  for (const cx of log.circles) {
    const at = log.toWorld(cx, 0), v = log.velAt(at.x, at.y), c = currentAt(at.x, at.y, run.world.active);
    const wx = c.x - v.x, wy = c.y - v.y;
    const ra = wx * fwd.x + wy * fwd.y, rs = wx * side.x + wy * side.y;
    const k = PHYSICS.WATER_DRAG * 0.7;
    log.applyForceAt(at.x, at.y, k * (ra * fwd.x + rs * 2 * side.x), k * (ra * fwd.y + rs * 2 * side.y));
  }
  log.applyTorque(-log.w * log.I * 0.4);
}

/* ---------- collisions ---------- */
function bankContact(x, y, r) {
  const top = topBank(x), bot = bottomBank(x);
  if (y - r < top) {
    const s = slopeOf(topBank, x), n = Math.hypot(s, 1), nx = -s / n, ny = 1 / n;
    return { nx, ny, pen: (top + r - y) * ny, px: x - nx * r, py: y - ny * r };
  }
  if (y + r > bot) {
    const s = slopeOf(bottomBank, x), n = Math.hypot(s, 1), nx = s / n, ny = -1 / n;
    return { nx, ny, pen: (y + r - bot) * -ny, px: x - nx * r, py: y - ny * r };
  }
  return null;
}

const impactDamage = (speed, hardness, part) =>
  Math.max(0, speed - PHYSICS.DAMAGE_THRESHOLD) * PHYSICS.DAMAGE_SCALE * hardness * part.impact;

/* ---------- run snapshot: the killing blow ---------- */
// The game picture is grabbed right after the frame that shows the moment, shrunk and kept
// as a JPEG for the end-of-run recap.
function noteHit(block, dmg) {
  const where = { dist: Math.floor(run.dist), stage: course()[stageIndex(run.dist)].name };
  if (block.t === CORE && block.hp - dmg <= 0) run.killHit = { dmg, ...where };
}
let snapCanvas = null;
function grab(wx, wy) { // a zoomed-in picture (half the view) centred on the world point wx, wy
  const src = in3(run) ? picture3() : document.getElementById('gc');
  if (!src) return null;
  snapCanvas = snapCanvas || document.createElement('canvas');
  snapCanvas.width = 480; snapCanvas.height = 270;
  const f = screenFrac(wx, wy), cw = src.width * 0.5, ch = src.height * 0.5;
  const sx = Math.max(0, Math.min(src.width - cw, f.x * src.width - cw / 2)), sy = Math.max(0, Math.min(src.height - ch, f.y * src.height - ch / 2));
  snapCanvas.getContext('2d').drawImage(src, sx, sy, cw, ch, 0, 0, 480, 270);
  try { return snapCanvas.toDataURL('image/jpeg', 0.8); } catch (e) { return null; }
}
function takeSnapshots() {
  if (run.snapKill) { run.snapKill = false; run.killShot = grab(run.killAt?.x ?? run.boat.x, run.killAt?.y ?? run.boat.y); const img = document.getElementById('snapKill'); if (img && run.killShot) img.src = run.killShot; }
}
function snapsHtml() {
  const card = (id, src, title, text) => src ? `<figure class="snap"><img id="${id}" src="${src}" alt="${title}"><figcaption><b>${title}</b>${text}</figcaption></figure>` : '';
  const k = run.killHit;
  const kill = run.killShot ? card('snapKill', run.killShot, 'Killing blow',
    k ? `${Math.round(k.dmg)} damage to the core · ${k.stage}, ${fmt(k.dist)} m` : `the core broke · ${fmt(Math.floor(run.dist))} m`) : '';
  return kill ? `<h3 class="lil" style="color:var(--sand)">Run snapshot</h3><div class="snaps">${kill}</div>` : '';
}

// Rubber bumpers cushion the blocks around them (all 8 neighbours): crash damage x (1 - cushion).
// Worked out per vessel and cached until it loses blocks.
function cushionOf(v, b) {
  if (v._cushN !== v.blocks.length) {
    v._cush = new Map(); v._cushN = v.blocks.length;
    const pads = v.blocks.filter(o => PARTS[o.t].cushion);
    if (pads.length) for (const o of v.blocks) {
      let best = 0;
      for (const q of pads) if (q !== o && Math.abs(q.gx - o.gx) <= S * 1.1 && Math.abs(q.gy - o.gy) <= S * 1.1) best = Math.max(best, PARTS[q.t].cushion);
      if (best) v._cush.set(o, 1 - best);
    }
  }
  return v._cush.get(b) ?? 1;
}

// Rubber: an extra kick away from whatever it hit
function spring(v, b, p, c, sp) {
  if (!p.spring || sp < 15 || b.springCd > 0) return;
  const k = p.spring * v.m;
  v.applyImpulseAt(c.px, c.py, c.nx * k, c.ny * k);
  b.springCd = 0.2;
  ring(c.px, c.py); ring(c.px, c.py);
}

// Steady damage while a block is pressed against an obstacle (no particles, just a flash)
// Bubble shield (active block): your boat's blocks can't be hurt while it's up
const shielded = block => block.mine && ((run.act && run.act.bubble > 0) || run.won); // (nothing can hurt the winning boat either)
// The Bubble shield block's bubble has a health pool: damage it blocks comes off it, and at 0 it pops.
// (Bubbles from sponsor boxes, the revive and the Auto Bubble upgrade have no pool: they just last their time.)
function soak(dmg) {
  const A = run.act;
  if (!A || run.won || A.shieldHp == null || !(A.bubble > 0)) return;
  A.shieldHp -= dmg;
  if (A.shieldHp <= 0) { A.bubble = 0; A.shieldHp = null; const b = run.boat; burst(b.x, b.y, '#bfefff', 24, true); ring(b.x, b.y); ring(b.x, b.y); sfx.bubble?.(b.x, b.y); toast('🫧 Bubble popped!'); }
}
// While a bubble is up it's solid: rocks, logs and cars bounce off it instead of reaching your blocks
const bubbleR = boat => { if (boat._bubN !== boat.blocks.length) { boat._bubR = boat.blocks.reduce((m, b) => Math.max(m, Math.hypot(b.lx, b.ly)), 0) + S * 1.4; boat._bubN = boat.blocks.length; } return boat._bubR; };
function shieldCollide(boat) {
  const w = run.world, R = bubbleR(boat);
  for (const r of w.rocks) {
    if (r.dead || Math.abs(r.x - boat.x) > R + 120) continue;
    const c = circles(boat.x, boat.y, R, r.x, r.y, r.R * 0.95);
    if (!c) continue;
    if (run.act.thrust > 0 && !r.planet) { damageRock(r, 99999); ring(c.px, c.py); continue; } // Booster thrust smashes through
    const sp = resolve(boat, STATIC, c.px, c.py, c.nx, c.ny, c.pen, 0.55, PHYSICS.FRICTION);
    soak(impactDamage(sp, 1, PARTS.core) * 0.35); if (sp > 40) ring(c.px, c.py); // bumps wear the bubble less than attacks
    damageRock(r, obstacleDamage(sp, PARTS.core) * funRamMul(run));
  }
  for (const log of w.logs) {
    if (log.dead || Math.abs(log.x - boat.x) > R + 200) continue;
    for (const lc of log.circles) {
      const l = log.toWorld(lc, 0), c = circles(boat.x, boat.y, R, l.x, l.y, log.rad);
      if (!c) continue;
      if (run.act.thrust > 0) { damageLog(log, 99999, true); ring(c.px, c.py); break; }
      const sp = resolve(boat, log, c.px, c.py, c.nx, c.ny, c.pen, 0.55, PHYSICS.FRICTION);
      soak(impactDamage(sp, 0.6, PARTS.core) * 0.35);
    }
  }
}

// Your core can only be damaged while it has an open side; fully covered by other blocks it takes nothing
const coreSafe = block => block.t === CORE && run.boat && !run.boat.exposed().has(block) && run.boat.blocks.includes(block);
// Build-as-You-Go: while the boat is still small (under BUILD_EARLY blocks) the core takes 15% of the damage
const BUILD_EARLY = 10, coreEarly = block => (run.buildMode && block.t === CORE && run.boat.blocks.length < BUILD_EARLY ? 0.15 : 1);

function touch(block, hardness, part) {
  if (block.hp <= 0 || shielded(block) || coreSafe(block)) return;
  block.hp -= PHYSICS.CONTACT_DAMAGE * hardness * part.impact * PHYSICS.STEP * (block.mine ? funDmgMul(run) : 1) * coreEarly(block);
  block.flash = Math.max(block.flash, 0.06);
}

// Damage over time (chocolate, lava, black holes): small flash and the odd particle
function burn(block, dmg, at, color) {
  if (dmg <= 0 || block.hp <= 0 || coreSafe(block)) return;
  dmg *= coreEarly(block);
  if (shielded(block)) { soak(dmg * funDmgMul(run)); return; }
  if (block.mine) dmg *= funDmgMul(run);
  block.hp -= dmg; block.flash = Math.max(block.flash, 0.05);
  if (Math.random() < 0.08) run.fx.push({ k: 'bit', x: at.x, y: at.y, vx: rand(-40, 40), vy: rand(-60, 0), c: color, s: rand(2, 4), life: 0.5 });
}

function hit(block, dmg, at, shake = true) {
  if (dmg <= 0 || block.hp <= 0) return;
  if (coreSafe(block)) { if (Math.random() < 0.3) burst(at.x, at.y, '#ffe9a8', 3); return; }
  dmg *= coreEarly(block);
  if (shielded(block)) { if (Math.random() < 0.3) burst(at.x, at.y, '#bfefff', 3); soak(dmg * funDmgMul(run)); return; }
  if (block.mine) { dmg *= funDmgMul(run); if (!run.over) funHurt(run, block, dmg); }
  if (block.mine && !run.over) noteHit(block, dmg);
  block.hp -= dmg; block.flash = 0.15;
  sfx.hit(block.t, dmg, at.x, at.y);
  if (shake) { run.shake = Math.max(run.shake, Math.min(0.3, dmg / 60)); if (dmg > 40) narrate('bigHit'); }
  burst(at.x, at.y, BLOCK_COLOR(block.t), Math.min(8, 2 + dmg / 6));
}

// Enemy projectiles (fireballs, catapult and thrower lobs, missiles, battleship shells, thrown balls):
// list = the exposed blocks the projectile hits, each with its full damage. Every block touching a hit block (edge to edge)
// takes 25% of that hit as splash (the biggest one if it touches several). Warded plates take no splash, and a Warded plate
// that is hit passes no splash on to the blocks behind it.
const SPLASH = 0.25, isWard = t => t === 'ward' || !!PARTS[t]?.ward || PARTS[t]?.base === 'ward'; // warded plates (and enhanced ones, and shinies) can't be splashed
function blast(list) {
  const boat = run.boat, hitSet = new Set(list.map(h => h.b)), splash = new Map();
  for (const h of list) {
    hit(h.b, h.dmg, h.at, false);
    if (isWard(h.b.t)) continue;
    for (const o of boat.blocks) {
      if (hitSet.has(o) || isWard(o.t) || Math.abs(o.c - h.b.c) + Math.abs(o.r - h.b.r) !== 1) continue;
      splash.set(o, Math.max(splash.get(o) || 0, h.dmg * SPLASH));
    }
  }
  for (const [o, d] of splash) if (boat.blocks.includes(o)) hit(o, d, boat.pos(o), false);
}

// Rocks, logs and banks against one vessel (your boat, a pirate ship or a floating piece).
// Same rules for both: blocks take damage, obstacles take damage.
function collideVessel(v, player) {
  const w = run.world, F = PHYSICS.FRICTION;
  const ram = player && run.act && run.act.thrust > 0; // Booster thrust: rocks and logs are destroyed on contact and don't slow you
  for (const b of v.blocks) {
    const p = PARTS[b.t];
    for (const r of w.rocks) {
      if (r.dead || Math.abs(r.x - v.x) > 420) continue;
      const at = v.pos(b), c = circles(at.x, at.y, BLOCK_R, r.x, r.y, r.R * 0.95);
      if (!c) continue;
      if (ram && !r.planet) { damageRock(r, 99999); ring(c.px, c.py); continue; }
      const sp = resolve(v, STATIC, c.px, c.py, c.nx, c.ny, c.pen, p.bounce, F);
      hit(b, impactDamage(sp, 1, p) * cushionOf(v, b), { x: c.px, y: c.py }, player);
      touch(b, 1, p);
      spring(v, b, p, c, sp);
      if (sp > 60) ring(c.px, c.py);
      damageRock(r, obstacleDamage(sp, p) * (player ? funRamMul(run) : 1));
    }
    for (const log of w.logs) {
      if (log.dead || Math.abs(log.x - v.x) > 420) continue;
      for (const lc of log.circles) {
        const at = v.pos(b), l = log.toWorld(lc, 0), c = circles(at.x, at.y, BLOCK_R, l.x, l.y, log.rad);
        if (!c) continue;
        if (ram) { damageLog(log, 99999, true); ring(c.px, c.py); break; }
        const sp = resolve(v, log, c.px, c.py, c.nx, c.ny, c.pen, Math.max(p.bounce, 0.2), F);
        const hard = 0.6;
        hit(b, impactDamage(sp, hard, p) * cushionOf(v, b), { x: c.px, y: c.py }, player);
        touch(b, hard, p);
        spring(v, b, p, c, sp);
        damageLog(log, player && funSmash(run) ? 9999 : obstacleDamage(sp, p) * 1.3 * (player ? funRamMul(run) : 1), player || run.pieces.includes(v)); // your loose pieces and launched lumber count too
      }
    }
    const at = v.pos(b), c = bankContact(at.x, at.y, BLOCK_R);
    if (c) {
      const sp = resolve(v, STATIC, c.px, c.py, c.nx, c.ny, c.pen, p.bounce * 0.6, F * 1.5);
      hit(b, impactDamage(sp, PHYSICS.BANK_HARDNESS, p) * cushionOf(v, b), { x: c.px, y: c.py }, player);
    }
  }
}

function collide() {
  const boat = run.boat, w = run.world, F = PHYSICS.FRICTION;
  const flying = !!boat.lift || !!boat.fall || !!boat.hop; // carried by a UFO, falling down a waterfall, or hopping (spring): nothing touches it
  if (!run.over && boat.blocks.length && !flying && run.act && run.act.bubble > 0) shieldCollide(boat);
  if (!run.over && boat.blocks.length && !flying) collideVessel(boat, true);
  for (const pc of run.pieces) collideVessel(pc, false);
  for (const ps of w.pirates) collideVessel(ps, false);
  // (the Ghost Horn's ships are ghosts: they phase through rocks and logs)
  collideShips();
  if (!run.over && !flying) collidePirates();
  if (!flying) bumpPieces();
  // Logs and barrels crash into rocks, banks and each other, and they take damage doing it,
  // so jams break up instead of piling up. Pressed against something, they slowly grind apart.
  const L = PHYSICS.LOG;
  for (const log of w.logs) {
    if (log.dead) continue;
    for (const lc of log.circles) {
      const l = log.toWorld(lc, 0);
      for (const r of w.rocks) {
        if (r.dead || Math.abs(r.x - l.x) > 120) continue;
        const c = circles(l.x, l.y, log.rad, r.x, r.y, r.R * 0.95);
        if (!c) continue;
        const sp = resolve(log, STATIC, c.px, c.py, c.nx, c.ny, c.pen, 0.2, F);
        damageLog(log, Math.max(0, sp - L.safe) * L.hit + L.grind * PHYSICS.STEP, false);
      }
      const c = bankContact(l.x, l.y, log.rad);
      if (c) {
        const sp = resolve(log, STATIC, c.px, c.py, c.nx, c.ny, c.pen, 0.1, F);
        damageLog(log, Math.max(0, sp - L.safe) * L.hit * 0.5 + L.grind * 0.5 * PHYSICS.STEP, false);
      }
    }
  }
  for (let i = 0; i < w.logs.length; i++) {
    const A = w.logs[i]; if (A.dead) continue;
    for (let j = i + 1; j < w.logs.length; j++) {
      const B = w.logs[j]; if (B.dead) continue;
      const reach = (A.len + B.len) / 2 + A.rad + B.rad;
      if ((A.x - B.x) ** 2 + (A.y - B.y) ** 2 > reach * reach) continue;
      for (const ac of A.circles) {
        const a = A.toWorld(ac, 0);
        for (const bc of B.circles) {
          const b = B.toWorld(bc, 0), c = circles(a.x, a.y, A.rad, b.x, b.y, B.rad);
          if (!c) continue;
          const sp = resolve(A, B, c.px, c.py, c.nx, c.ny, c.pen, 0.15, F);
          const dmg = Math.max(0, sp - L.safe) * L.hit + L.grind * 0.5 * PHYSICS.STEP;
          damageLog(A, dmg, false); damageLog(B, dmg, false);
        }
      }
    }
  }
  // Remove broken blocks after all contacts are done
  if (!run.over && boat.blocks.length) regenStep(PHYSICS.STEP);
  if (!run.over) for (const b of [...boat.blocks]) if (b.hp <= 0 && !b.dormant) { if (PARTS[b.t].regen && livingNeighbour(boat, b)) goDormant(b); else breakBlock(b); }
  for (const pc of [...run.pieces]) for (const b of [...pc.blocks]) if (b.hp <= 0) shatterPieceBlock(pc, b);
  run.pieces = run.pieces.filter(pc => pc.blocks.length);
  for (const ps of [...w.pirates]) for (const b of [...ps.blocks]) if (b.hp <= 0 && ps.blocks.includes(b)) breakPirateBlock(ps, b);
  w.pirates = w.pirates.filter(ps => ps.blocks.length);
}

// Obstacles take damage from hits and from being pushed against (grinding),
// so a boat pinned on something always breaks free eventually.
const obstacleDamage = (speed, part) =>
  ((speed > 12 ? speed * PHYSICS.OBSTACLE_HIT : 0) * part.ram + PHYSICS.GRIND * part.ram * PHYSICS.STEP) * (run.cons?.grease ? 1.25 : 1); // (Ram Grease consumable: +25%)

function damageRock(r, n) {
  if (r.style === 'post') r.ping = 0.35; // pinball posts flash when hit
  r.hp -= n;
  if (r.hp <= 0 && !r.dead) {
    r.dead = true; run.shake = 0.3; funEvent(run, 'rock'); narrate('rock', { planet: !!r.planet, wall: !!r.wall }); sfx.rockBreak(r.x, r.y, r.planet || r.wall);
    if (r.well) r.well.dead = true;
    const col = { candy: '#ff6fa8', dragon: '#3a302c', space: '#9a8fb8', alien: '#7dff9a', viking: '#e6f4ff', modern: '#b8b2a6' }[r.style] || '#8d959e';
    burst(r.x, r.y, col, r.planet ? 40 : 18, true); boomFx(run, r.x, r.y, Math.min(130, (r.R || 30) * 1.25), r.planet ? 'magic' : 'dust');
  }
}

function damageLog(log, n, byPlayer = true) {
  if (log.dead || n <= 0) return;
  log.hp -= n;
  if (log.hp <= 0 && !log.dead) {
    log.dead = true; if (byPlayer) { narrate('log'); funEvent(run, 'log'); } sfx.crumble('wood', log.x, log.y);
    burst(log.x, log.y, '#8a5a2b', 16, true); ring(log.x, log.y);
  }
}

// A broken block shatters. Anything that was only attached to the boat through it
// separates as its own chunk and drifts away (it isn't flung off).
/* ---------- Zombie block (id 'regen') ---------- */
// At 0 health it goes dormant instead of breaking: it stays in place (holding the boat together) and can't be hurt.
// After REGEN.wait s, if a block touching it is still there, it comes back and heals to REGEN.caps[n] of full
// (n = how many times it has come back before). If every block touching it goes first, it breaks for good.
const REGEN = { wait: 15, caps: [1, 0.5, 0.25], healRate: 0.15 }; // healRate: share of full health per second
const livingNeighbour = (boat, b) => boat.blocks.some(o => o !== b && o.hp > 0 && !o.dormant && Math.abs(o.c - b.c) + Math.abs(o.r - b.r) === 1);
function goDormant(b) {
  const at = run.boat.pos(b);
  b.dormant = true; b.hp = 0; b.wake = 0; b.healTo = 0;
  burst(at.x, at.y, '#5ad87a', 10, true); ring(at.x, at.y); sfx.crumble(b.t, at.x, at.y);
}
function regenStep(dt) {
  const boat = run.boat;
  for (const b of [...boat.blocks]) {
    if (!PARTS[b.t].regen) continue;
    if (b.dormant) {
      if (!livingNeighbour(boat, b)) { b.dormant = false; breakBlock(b); continue; } // nothing left to hold on to
      b.wake += dt;
      if (b.wake >= REGEN.wait) {
        b.dormant = false; b.cap = REGEN.caps[Math.min(b.back || 0, REGEN.caps.length - 1)]; b.back = (b.back || 0) + 1;
        b.hp = b.max * 0.05; b.healTo = b.max * b.cap;
        const at = boat.pos(b); burst(at.x, at.y, '#8dffa8', 14, true); ring(at.x, at.y);
      }
    } else if (b.healTo && b.hp < b.healTo) b.hp = Math.min(b.healTo, b.hp + b.max * REGEN.healRate * dt);
    else if (b.healTo) b.healTo = 0;
  }
}

function breakBlock(b) {
  const boat = run.boat, at = boat.pos(b);
  burst(at.x, at.y, BLOCK_COLOR(b.t), 12, true); ring(at.x, at.y); sfx.crumble(b.t, at.x, at.y);
  const snap = snapshot(boat);
  if (b.t === CORE && funSecondWind(run, b)) return; // Max Fun upgrade: the core holds on once
  if (b.t === CORE && run.cons?.ring && !run.ringUsed) { run.ringUsed = true; buffUsed('ring'); b.hp = b.max * 0.5; if (run.act) run.act.bubble = 3; toast('🛟 LIFE RING! Your core survives!'); sfx.achievement?.(); run.shake = 0.4; return; } // (Life Ring consumable)
  if (b.t === CORE) {
    // the core shatters; the rest of the boat drifts away in pieces
    burst(at.x, at.y, BLOCK_COLOR(b.t), 14, true);
    breakOff(boat.blocks.filter(x => x !== b), snap);
    boat.blocks = [];
    run.snapKill = true; run.killAt = at; // picture of the next frame: the core shattering
    endRun('Your ship core was destroyed!');
    return;
  }
  // remembered for the Revive block (only the last 80, so long runs don't pile up a huge list)
  (run.lost ||= []).push({ c: b.c, r: b.r, t: b.t });
  if (run.lost.length > 80) run.lost.shift();
  const loose = boat.remove(b);
  narrate('blockLost', { n: boat.blocks.length });
  breakOff(loose, snap); // cut-off chunks float on as separate pieces
}

// A block on a floating piece that runs out of health shatters for good
function shatterPieceBlock(pc, b) {
  const at = pc.pos(b);
  burst(at.x, at.y, BLOCK_COLOR(b.t), 10, true); ring(at.x, at.y); sfx.crumble(b.t, at.x, at.y);
  const snap = snapshot(pc);
  const rest = pc.blocks.filter(x => x !== b);
  pc.blocks = [];
  breakOff(rest, snap); // whatever is left splits into the groups that still touch
}

/* ---------- broken-off pieces ---------- */
// Pieces that fall off keep floating down the river as their own little rafts.
// (Only chunks cut off from the core; a block that breaks just shatters.)
// They smash obstacles and take damage just like the boat, until they shatter.
const MAX_PIECES = 60;

function snapshot(boat) {
  return { x: boat.x, y: boat.y, a: boat.a, vx: boat.vx, vy: boat.vy, w: boat.w, com: { ...boat.com } };
}

// Split blocks into groups that touch each other
function groups(blocks) {
  const left = new Map(blocks.map(b => [b.c + ',' + b.r, b])), out = [];
  for (const start of blocks) {
    if (!left.has(start.c + ',' + start.r)) continue;
    const g = [], q = [start]; left.delete(start.c + ',' + start.r);
    while (q.length) {
      const b = q.pop(); g.push(b);
      for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const k = (b.c + dc) + ',' + (b.r + dr);
        if (left.has(k)) { q.push(left.get(k)); left.delete(k); }
      }
    }
    out.push(g);
  }
  return out;
}

function breakOff(blocks, snap, kick = false) {
  run.pieces.push(...makeVessels(blocks, snap, kick));
  if (run.pieces.length > MAX_PIECES) run.pieces.splice(0, run.pieces.length - MAX_PIECES);
}

// Turns blocks into separate floating vessels (one per touching group), keeping their place and motion
function makeVessels(blocks, snap, kick = false) {
  const out = [];
  if (!blocks.length) return out;
  const c = Math.cos(snap.a), s = Math.sin(snap.a);
  for (const g of groups(blocks)) {
    const pc = new Vessel(g.map(b => ({ c: b.c, r: b.r, t: b.t })));
    pc.blocks.forEach((nb, i) => { nb.hp = g[i].hp; nb.max = g[i].max; });
    const dx = pc.com.x - snap.com.x, dy = pc.com.y - snap.com.y;
    pc.x = snap.x + dx * c - dy * s; pc.y = snap.y + dx * s + dy * c; pc.a = snap.a;
    pc.vx = snap.vx - snap.w * (pc.y - snap.y) + rand(-15, 15);
    pc.vy = snap.vy + snap.w * (pc.x - snap.x) + rand(-15, 15);
    pc.w = snap.w + rand(-0.6, 0.6);
    if (kick) { // nudge it away from the boat so it doesn't stay jammed against it
      const ox = pc.x - snap.x, oy = pc.y - snap.y, n = Math.hypot(ox, oy) || 1;
      pc.vx += ox / n * 60; pc.vy += oy / n * 60;
    }
    out.push(pc);
  }
  return out;
}

/* ---------- pirate ships ---------- */
// Ship against ship: both take damage. Your block's ram makes the pirate's damage bigger.
function collidePirates() {
  const boat = run.boat, F = PHYSICS.FRICTION;
  if (!boat.blocks.length) return;
  const reach = boatRadius(boat) + BLOCK_R * 2; // only ship blocks this close to the boat's centre can touch it
  for (const ps of run.world.pirates) {
    if (Math.abs(ps.x - boat.x) > 760 || Math.abs(ps.y - boat.y) > 760) continue;
    const hard = HAZARDS[ps.kind || 'pirate'].hardness;
    for (const pb of ps.blocks) {
      const a = ps.pos(pb);
      if ((a.x - boat.x) ** 2 + (a.y - boat.y) ** 2 > reach * reach) continue;
      for (const bb of boat.blocks) {
      const q = boat.pos(bb), c = circles(a.x, a.y, BLOCK_R, q.x, q.y, BLOCK_R);
      if (!c) continue;
      const P = PARTS[bb.t], PP = PARTS[pb.t];
      const sp = resolve(ps, boat, c.px, c.py, c.nx, c.ny, c.pen, Math.max(P.bounce, 0.25), F);
      hit(bb, impactDamage(sp, hard, P) * shipOf(P) * cushionOf(boat, bb), { x: c.px, y: c.py }, true);
      touch(bb, hard * shipOf(P), P);
      hit(pb, impactDamage(sp, hard, PP) * P.ram, { x: c.px, y: c.py }, false);
      touch(pb, hard * P.ram, PP);
      if (P.spring && sp > 15 && !(bb.springCd > 0)) { // rubber shoves the pirate away
        const k = P.spring * ps.m;
        ps.applyImpulseAt(c.px, c.py, c.nx * k, c.ny * k); bb.springCd = 0.2; ring(c.px, c.py);
      }
      }
    }
  }
}

// Enemy ships bump into each other like they bump into rocks (a light knock, no big damage)
function collideShips() {
  const S2 = run.world.pirates, F = PHYSICS.FRICTION;
  for (let i = 0; i < S2.length; i++) for (let j = i + 1; j < S2.length; j++) {
    const A = S2[i], B = S2[j], ra = boatRadius(A) + BLOCK_R, rb = boatRadius(B) + BLOCK_R;
    if ((A.x - B.x) ** 2 + (A.y - B.y) ** 2 > (ra + rb) ** 2) continue;
    for (const ab of A.blocks) {
      const p = A.pos(ab);
      if ((p.x - B.x) ** 2 + (p.y - B.y) ** 2 > (rb + BLOCK_R) ** 2) continue;
      for (const bb of B.blocks) {
        const q = B.pos(bb), c = circles(p.x, p.y, BLOCK_R, q.x, q.y, BLOCK_R);
        if (!c) continue;
        const sp = resolve(A, B, c.px, c.py, c.nx, c.ny, c.pen, 0.2, F);
        const hard = 0.5;
        hit(ab, impactDamage(sp, hard, PARTS[ab.t]), { x: c.px, y: c.py }, false);
        hit(bb, impactDamage(sp, hard, PARTS[bb.t]), { x: c.px, y: c.py }, false);
      }
    }
  }
}

// Distance from the boat's centre to its farthest block (cached until it loses blocks)
function boatRadius(boat) {
  if (boat._radN !== boat.blocks.length) {
    boat._rad = boat.blocks.reduce((m, b) => Math.max(m, Math.hypot(b.lx, b.ly)), 0);
    boat._radN = boat.blocks.length;
  }
  return boat._rad;
}

// A pirate plank breaks: it shatters, the ship keeps its biggest piece, other bits float off.
// Down to HAZARDS.pirate.sinkAt planks or fewer and the ship sinks, dropping coins.
function breakPirateBlock(ps, b) {
  const at = ps.pos(b), kind = ps.kind || 'pirate', P = HAZARDS[kind];
  if (kind === 'battleship') narrate('hullBroken');
  burst(at.x, at.y, BLOCK_COLOR(b.t), 10, true); ring(at.x, at.y); sfx.crumble(b.t, at.x, at.y);
  const snap = snapshot(ps), rest = ps.blocks.filter(x => x !== b);
  ps.blocks = [];
  const parts = makeVessels(rest, snap).sort((m, n) => n.blocks.length - m.blocks.length);
  if (parts[0] && parts[0].blocks.length > P.sinkAt) {
    const main = parts.shift();
    main.pirate = true; main.yelled = true; main.flag = ps.flag; main.kind = kind; main.gun = ps.gun; main.crew = ps.crew; main.jumpCd = ps.jumpCd;
    run.world.pirates.push(main);
  } else {
    burst(snap.x, snap.y, '#222', 12, true); ring(snap.x, snap.y);
    if (kind === 'battleship') { boomFx(run, snap.x, snap.y, 190, 'fire'); boomFx(run, snap.x - 70, snap.y + 25, 90, 'fire'); boomFx(run, snap.x + 80, snap.y - 20, 100, 'fire'); run.shake = 0.4; sfx.explosion(snap.x, snap.y, true); }
    else if (kind === 'pirate') sfx.yargh(snap.x, snap.y);
    else sfx.vikingCry(snap.x, snap.y);
    const worth = Math.max(1, Math.round(P.coins * course()[stageIndex(snap.x / WORLD.PX)].coinValue * P.loot));
    coinGroup(run.world, snap.x, snap.y, 1, worth);
    funEvent(run, 'ship', { kind });
    toast({ pirate: 'Pirate ship sunk!', viking: 'Longship sunk!', battleship: 'Battleship sunk!', ghost: 'Ghost ship sent back to the grave!', toy: 'Toy ship broken! Batteries not included.' }[kind]); narrate('pirate', { kind, blocks: run.boat.blocks.length });
  }
  run.pieces.push(...parts);
  if (run.pieces.length > MAX_PIECES) run.pieces.splice(0, run.pieces.length - MAX_PIECES);
}

// Pieces bump the boat without hurting it (or getting hurt)
function bumpPieces() {
  const boat = run.boat, F = PHYSICS.FRICTION;
  if (!boat.blocks.length) return;
  const reach = boatRadius(boat) + BLOCK_R * 2;
  for (const pc of run.pieces) {
    if (Math.abs(pc.x - boat.x) > 700 || Math.abs(pc.y - boat.y) > 700) continue;
    for (const b of pc.blocks) {
      const a = pc.pos(b);
      if ((a.x - boat.x) ** 2 + (a.y - boat.y) ** 2 > reach * reach) continue;
      for (const bb of boat.blocks) {
        const q = boat.pos(bb), c = circles(a.x, a.y, BLOCK_R, q.x, q.y, BLOCK_R);
        if (c) resolve(pc, boat, c.px, c.py, c.nx, c.ny, c.pen, 0.2, F);
      }
    }
  }
}

/* ---------- hooks for stage hazards ---------- */
// Helpers monsters.js and stages-new.js use to hurt blocks and make effects
const api = {
  takeCoin: c => takeCoin(c), // (the Ghost Horn's crew grabs coins and fish for you)
  blockR: BLOCK_R,
  hit: (b, dmg, at, shake = true) => hit(b, dmg, at, shake),
  burn: (b, dmg, at, c) => burn(b, dmg, at, c),
  blast: list => blast(list),
  burst: (x, y, c, n, big) => burst(x, y, c, n, big),
  ring: (x, y) => ring(x, y),
  refreshActives: () => initActives(run), // a new kind of active block joined the boat (Build-as-You-Go)
  toast: t => toast(t),
  shake: s => { run.shake = Math.max(run.shake, s); },
  narrate: (e, d) => narrate(e, d),
  damageRock: (r, n) => damageRock(r, n),
  damageLog: (log, n) => damageLog(log, n, true), // cannonballs, pets, the bubble: count for missions like your own hits
  coins: (x, y, n, v = 1) => coinGroup(run.world, x, y, v, n),
  // a single block thrown into the river as its own piece (lumber launcher): it smashes obstacles like any loose piece
  launch: (t, x, y, vx, vy, a, fly) => {
    const pc = new Vessel([{ c: 0, r: 0, t }]);
    pc.x = x; pc.y = y; pc.a = a; pc.vx = vx; pc.vy = vy; pc.w = rand(-6, 6); pc.fly = fly; pc.flyMax = fly; pc.thrown = true;
    run.pieces.push(pc);
    if (run.pieces.length > MAX_PIECES) run.pieces.splice(0, run.pieces.length - MAX_PIECES);
  },
};

/* ---------- effects ---------- */
function burst(x, y, c, n, big) {
  n = Math.max(1, Math.round(n * POWER.particles()));
  for (let i = 0; i < n; i++) run.fx.push({ k: 'bit', x, y, vx: rand(-90, 90), vy: rand(-90, 90), c, s: big ? rand(3, 6) : rand(2, 4), life: rand(0.4, 0.9) });
}
function ring(x, y) { run.fx.push({ k: 'ring', x, y, r: 6, life: 0.5 }); }

/* ---------- boost icons ---------- */
// Tiny icons for this run's consumables (top left, under the score panel). Tap one to see what it does.
// One-time boosts (Life Ring, Pit Stop) fade once they've been used.
function showBuffs() {
  const box = $('buffs'); if (!box) return;
  const ids = Object.keys(run.cons || {});
  box.hidden = !ids.length;
  box.innerHTML = '<span class="bufflbl">🎒 This run</span>' + ids.map(id => `<button class="buff" data-c="${id}" aria-label="${CONS_BY_ID[id].name}">${CONS_BY_ID[id].icon}</button>`).join('') + '<div class="bufftip" hidden></div>';
  // pulse for the first few seconds so you notice your boosts kicked in
  box.classList.remove('fresh'); void box.offsetWidth; box.classList.add('fresh');
  const tip = box.querySelector('.bufftip');
  box.onclick = e => {
    const b = e.target.closest('.buff'); if (!b) return;
    const c = CONS_BY_ID[b.dataset.c], used = b.classList.contains('used');
    tip.innerHTML = `<b>${c.icon} ${c.name}</b>${c.desc}${used ? ' <i>(used)</i>' : ''}`;
    tip.hidden = false; clearTimeout(box._tt); box._tt = setTimeout(() => { tip.hidden = true; }, 3000);
  };
}
function hideBuffs() { const box = $('buffs'); if (box) { box.hidden = true; box.innerHTML = ''; } }
// fade a one-time boost's icon once it's been used
function buffUsed(id) { const b = document.querySelector(`#buffs .buff[data-c="${id}"]`); if (b) b.classList.add('used'); }

/* ---------- river coins ---------- */
function pickUpCoins() {
  const boat = run.boat, T = ACTIVES.spring;
  for (const c of run.world.coins) { // the Tow magnet pulls marked coins straight in
    if (!c.tow || c.taken) continue;
    // (plus the boat's own speed, so coins behind a fast boat still catch up)
    const dx = boat.x - c.x, dy = boat.y - c.y, d = Math.hypot(dx, dy), sp = (T.speed + Math.hypot(boat.vx, boat.vy)) * (1 / 60);
    if (d > 1) { c.x += dx / d * Math.min(sp, d); c.y += dy / d * Math.min(sp, d); }
  }
  // broken-off pieces of your boat still collect coins they float into
  for (const pc of run.pieces) for (const c of run.world.coins) {
    if (c.taken || Math.abs(c.x - pc.x) > 200 || Math.abs(c.y - pc.y) > 200) continue;
    for (const b of pc.blocks) { const p = pc.pos(b); if ((p.x - c.x) ** 2 + (p.y - c.y) ** 2 < (BLOCK_R + (run.fish ? FISHRUN.catchR : 16)) ** 2) { takeCoin(c); break; } }
  }
  for (const c of run.world.coins) {
    if (c.taken || Math.abs(c.x - boat.x) > 260) continue;
    for (const b of boat.blocks) {
      const p = boat.pos(b);
      if ((p.x - c.x) ** 2 + (p.y - c.y) ** 2 < (BLOCK_R + (run.fish ? FISHRUN.catchR : 16)) ** 2) { takeCoin(c); break; }
    }
  }
}
function takeCoin(c) {
  if (run.fish) { c.taken = true; if (c.fish) { catchFish(run, c, api); sfx.coin(1 + FISH_BY_ID[c.fish].r); } return; } // Fishing River: a fish, never gold
  const v = Math.max(1, Math.round(c.v * funCoinMul(run) * (run.cons?.coin ? 2 : 1))); // combo and Golden Touch make coins worth more (the Lucky Doubloon doubles them)
  c.taken = true; run.picked += v; narrate('coin', { n: run.picked, v: c.v }); sfx.coin(c.v); funEvent(run, 'coin', { v: c.v, got: v });
  burst(c.x, c.y, '#ffe27a', 6);
  run.fx.push({ k: 'txt', x: c.x, y: c.y - 10, vy: -50, text: '+' + v, life: 0.9 });
}

/* ---------- step & frame ---------- */
function step(dt) { hideFrozen(run); stepAll(dt); if (run) showFrozen(run); } // (❄️ things a pet froze sit this out: pet-powers.js)
function stepAll(dt) {
  run.t += dt;
  const boat = run.boat;
  if (!run.over && boat.blocks.length) {
    if (boat.lift) liftStep(run, dt, api);
    else { vesselForces(boat, dt, true); funStep(run, dt); boat.integrate(dt, PHYSICS.MAX_SPEED); }
  }
  for (const log of run.world.logs) { logForces(log); log.integrate(dt, PHYSICS.MAX_SPEED); }
  for (const pc of run.pieces) { if (pc.fly > 0) pc.fly -= dt; else vesselForces(pc, dt, false); pc.integrate(dt, PHYSICS.MAX_SPEED); } // launched lumber flies over the water at first
  for (const ps of run.world.pirates) {
    vesselForces(ps, dt, false);
    if (!run.over) pirateControl(ps, boat, run.world);
    ps.integrate(dt, PHYSICS.MAX_SPEED);
  }
  allyStep(run, dt, api); // the Ghost Horn's ship (actives.js)
  buildStep(run, dt, api); // Build-as-You-Go: floating blocks to pick up (buildrun.js)
  if (run.fish) fishStep(run, dt, api); // Fishing River: fish, docks, floating scenery (fishrun.js)
  updateFireballs(run, dt, BLOCK_R, (list, at) => {
    blast(list); run.shake = Math.max(run.shake, 0.2);
    boomFx(run, at.x, at.y, 58, 'fire'); narrate('fireball'); sfx.fireball(at.x, at.y);
  });
  collide();
}

function frame(dt) {
  const boat = run.boat, w = run.world;
  run.saveT = (run.saveT || 0) + dt; if (run.saveT > 3) { run.saveT = 0; saveRunState(); } // ⏯ resume point
  for (const v of [boat, ...run.pieces, ...w.pirates, ...(run.act?.allies || [])]) for (const b of v.blocks) { if (b.flash > 0) b.flash -= dt; if (b.springCd > 0) b.springCd -= dt; }
  run.toasts.forEach(t => (t.life -= dt)); run.toasts = run.toasts.filter(t => t.life > 0);
  for (const f of run.fx) { f.life -= dt; f.x += (f.vx || 0) * dt; f.y += (f.vy || 0) * dt; if (f.k === 'ring') f.r += 70 * dt; }
  run.fx = run.fx.filter(f => f.life > 0);
  run.pieces = run.pieces.filter(pc => pc.x > boat.x - 1600);
  if (run.shake > 0) run.shake -= dt;
  tickNarrator(dt, run);
  if (boat.blocks.length) setListener(boat.x, boat.y);
  riverSound(run.over || THEMES[course()[stageIndex(boat.x / WORLD.PX)]?.theme]?.ground ? 0 : 0.55 + Math.min(0.45, Math.hypot(boat.vx, boat.vy) / 1200)); // running water, a little louder when you're fast
  // pirates shout when they spot you, vikings when their longship closes in
  if (!run.over) for (const ps of w.pirates) {
    if (ps.yelled || Math.abs(ps.x - boat.x) > 700 || Math.abs(ps.y - boat.y) > 600) continue;
    ps.yelled = true;
    if (!ps.kind || ps.kind === 'pirate') sfx.yargh(ps.x, ps.y); else if (ps.kind === 'viking') sfx.vikingCry(ps.x, ps.y);
  }
  if (!run.over) {
    const core = boat.core();
    if (core && core.hp / core.max < 0.4 && !run.coreWarned) { run.coreWarned = true; narrate('coreLow'); }
    if (run.holeTouched && core && !run.holeDone) { run.holeDone = true; narrate('hole', { survived: true }); }
  }
  updateDragons(run, dt);
  updateMonsters(run, dt, api);
  updateNewStages(run, dt, api);
  fenceMobs(run);
  updateActives(run, dt, api, input);
  funFrame(run, dt);
  // the ship's wheel broke off: no more steering, so its Up/Down buttons go away
  if (!run.over && run.hadWheel && !boat.blocks.some(b => b.t === 'helm')) {
    run.hadWheel = false; input.up = input.down = false;
    showTouchControls(inputsNeeded(boat.blocks, PARTS));
    toast("Ship's wheel destroyed! No more steering.");
  }
  if (!run.over) pickUpCoins();
  updateWorld(w, boat.x - 900, boat.x + WORLD.W / (WORLD.ZOOM * (run.fish ? FISHRUN.zoom : 1)) + 500 + ahead3(run));
  if (run.over) return;

  run.dist = Math.max(run.dist, (boat.x - WORLD.START_X) / WORLD.PX);
  const si = stageIndex(run.dist), C = course();
  if (si > run.stage) {
    const prev = C[run.stage].theme;
    toast(tale(run) && FOUND[run.stage] ? `🏠 You found ${FOUND[run.stage]}!` : `${C[run.stage].name} cleared!`); narrate('cleared'); firstBeat(prev); run.stage = si;
    if (run.endless) { run.pickedAt[si] = run.picked; run.bossGoldAt[si] = run.fun?.bossGold || 0; } // for the Endless River gold taper toast(`Stage ${si + 1}: ${C[si].name}`);
    const th = C[si].theme, first = !save.seen[th];
    if (first) { save.seen[th] = true; run.newThemes.push(th); persist(); }
    narrate('stage', { theme: th, index: si, prev, first, blocks: boat.blocks.length });
    setMusicStyle(th); sfx.stage();
    if (THEMES[th]?.treasure) treasureStage(th);
    funStageChange(run, si, si - 1);
  }
  for (const p of PACKS) { // reaching a pack's stage for the first time opens it in the Shop
    const u = packUnlockAt(p); if (p.plus || packOpen(p)) continue; // (the best ones open with a River+ win: endRun says so)
    if (u > run.prevBest && run.dist >= u && !run.told[p.name]) { run.told[p.name] = 1; toast(`New block pack in the Shop: ${p.name}!`); }
  }
  if (run.dist >= GOAL && !run.won) startVictory();
  if (run.won) { // victory lap: the boat sails on for WIN_LAP seconds while the celebration plays, then the run ends
    if (run.t - run.wonAt >= (run.three?.st === 'home' ? 14 : WIN_LAP)) endRun(tale(run) ? 'You brought your neighbors home!' : 'You reached the treasure!', true);
    return;
  }
  if (run.dist > run.progX + 3) { run.progX = run.dist; run.progT = run.t; }
  if (run.t - run.progT > 12 && !boat.lift && !boat.fall) endRun('Your boat got stuck.');
}

/* ---------- run rewards ---------- */
// (No longer called: runs don't give blocks, packs are the only source.) Every run gives free blocks for the stage it ENDS in and every stage before it:
// STAGE_REWARDS.count random picks from each of those stages' theme lists.
// End in stage 1 (River Run) -> 3 blocks. End in stage 2 -> 3 + 3 = 6. End in stage 3 -> 9. And so on.
function runRewards(lastStage, mult = 1) {
  const out = [];
  for (let i = 0; i <= lastStage; i++) {
    const got = {}, pool = STAGE_REWARDS.bySlot[i] || STAGE_REWARDS.bySlot[0];
    for (let n = 0; n < STAGE_REWARDS.count * mult; n++) { const t = pool[Math.floor(Math.random() * pool.length)]; got[t] = (got[t] || 0) + 1; }
    out.push({ stage: i, got });
  }
  return out;
}

/* ---------- rare treasure stages: instant gold, with a big flash ---------- */
// The big golden banner across the screen (treasure stages, and WINNER! at the end of the river)
function bigFlash(a, b, c, winner = false) { // winner === 'half': same as the boss banner at half size (Crazy Stage, hard stages)
  const el = $('tflash');
  if (el) {
    const gold = (k, t) => `<div class="${k}"><i class="sh" aria-hidden="true">${t}</i><i class="gl" aria-hidden="true">${t}</i><b>${t}</b></div>`;
    el.innerHTML = `${gold('tf1', a)}${b ? `<div class="tf2">${b}</div>` : ''}${c ? gold('tf3', c) : ''}`;
    el.hidden = false; el.classList.remove('go', 'winner', 'half'); void el.offsetWidth; el.classList.add('go'); el.classList.toggle('home', winner === 'home'); el.classList.toggle('winner', winner === true); el.classList.toggle('half', winner === 'half');
    clearTimeout(el._t); el._t = setTimeout(() => { el.hidden = true; el.classList.remove('go', 'winner', 'half'); }, winner === true ? WIN_LAP * 1000 : winner === 'home' ? 6500 : 3600);
  }
  sfx.achievement();
  for (let i = 0; i < 10; i++) setTimeout(() => sfx.coin(5), 150 + i * 90);
}
// The first time you ever beat a stage type: a flat REWARDS.firstBeat gold, paid on the spot and never boosted
function firstBeat(th) {
  save.beaten = save.beaten || {};
  th = THEMES[th]?.crazyOf || th; // every Crazy Stage counts as the same stage
  if (!th || save.beaten[th] || run.fish) return; // (no gold on the Fishing River)
  save.beaten[th] = true; save.coins += REWARDS.firstBeat; run.firstBeat.push(th);
  persist(); updateTopBar(); toast(`First time beating ${THEMES[th]?.name || 'this stage'}! +${REWARDS.firstBeat} gold`);
}
// Reaching the end of stage 10: WINNER! fills the screen and the boat takes a victory lap while trophies,
// diamonds and confetti fly past. The gold (REWARDS.finish) is paid when the run wraps up.
const WIN_LAP = 10;
function startVictory() {
  firstBeat(course()[course().length - 1].theme);
  run.won = true; run.wonAt = run.t; run.party = [];
  run.dist = GOAL;
  if (tale(run)) { bumpStat('town'); home3(run, save.stats.town); bigFlash('HOME AT LAST!', `${Math.min(FOUND.length, course().length)} neighbors came back with you. In town: ${say3(save.stats.town).got}`, '+' + fmt(REWARDS.finish) + ' GOLD', 'home'); } else bigFlash('WINNER!', `You conquered all ${course().length} stages`, run.fish ? `🎣 ${run.fish.n} fish caught` : '+' + fmt(REWARDS.finish) + ' GOLD', true);
  setControlsActive(false); hideActives(); hideBuffs();
  for (let i = 0; i < 4; i++) setTimeout(() => { if (run && run.won) sfx.achievement(); }, 1200 + i * 2000);
}

function treasureStage(th) {
  if (run.fish) { bigFlash('TREASURE WATERS!', THEMES[th].name, '🎣 Fish galore!'); return; } // the Fishing River pays in fish only
  const gold = REWARDS.treasureStage;
  save.coins += gold; run.treasureGold = (run.treasureGold || 0) + gold; persist(); updateTopBar();
  bumpStat('treasureStages');
  bigFlash('TREASURE STAGE!', THEMES[th].name, '+' + fmt(gold) + ' GOLD');
  const b = run.boat; for (let i = 0; i < 4; i++) setTimeout(() => burst(b.x, b.y, i % 2 ? '#ffd23a' : '#fff3b0', 24, true), i * 160);
  run.shake = Math.max(run.shake, 0.3);
}

/* ---------- end of run ---------- */
function endRun(why, win = false) {
  if (run.over) return;
  clearRunSave();
  run.over = true; run.overAt = run.t; coachStop();
  run.paused = false; if ($('perks')) { $('perks').hidden = true; $('perks').innerHTML = ''; }
  setControlsActive(false);
  hideActives(); hideBuffs();
  // whatever is left of the boat keeps drifting down the river
  if (run.boat.blocks.length) { breakOff(run.boat.blocks, snapshot(run.boat)); run.boat.blocks = []; }

  const C = course();
  const dist = win ? GOAL : Math.floor(run.dist), si = stageIndex(dist);
  const firstTreasure = !save.treasures;
  const fishing = !!run.fish; // 🎣 the Fishing River pays in fish only: every gold amount below is zero
  const treasure = !win || fishing ? 0 : firstTreasure ? REWARDS.treasureFirst : REWARDS.treasureRepeat;
  if (win && !fishing) save.treasures = (save.treasures || 0) + 1;
  const F = run.fun, mods = F ? F.mods : plusMods(0);
  const finish = win && !fishing ? REWARDS.finish : 0; // reaching the end of all 10 stages pays out automatically
  const fe = funEnd(run, win, dist);
  if (fishing) { run.picked = 0; fe.gold = 0; fe.lines = []; fe.lootMul = 1; }
  const caught = fishing ? landCatch(run.fish.catch, run.fish.koi) : 0, fishPay = fishing ? sellRiver(run.fish.catch) : 0; // sold right away
  if (fishing) { bumpStat('fishCaught', caught); if (run.fish.koi) bumpStat('koiCaught'); }
  // Endless River: gold earned past stage 10 is tapered (ENDLESS.taper) so long runs can't farm gold
  let taperCut = 0;
  if (run.endless) {
    const part = (arr, total) => { let sum = 0; for (let k = 0; k <= si; k++) { const a = arr[k] ?? arr[k - 1] ?? 0, b = k < si ? (arr[k + 1] ?? total) : total; sum += Math.max(0, b - a) * endlessTaper(k); } return Math.round(sum); };
    const picked = part(run.pickedAt, run.picked), boss = part(run.bossGoldAt, fe.gold);
    taperCut = (run.picked - picked) + (fe.gold - boss);
    run.picked = picked; fe.gold = boss;
  }
  const wheelBonus = run.noWheel && !fishing ? Math.round(run.picked * REWARDS.noWheelCoins) : 0; // (after the Endless taper)
  // River+ and Treasure Nose boost only the coins you picked up (they add together); the finish, treasure and boss bonuses are flat
  const pickedBoost = (mods.gold - 1) + (fe.lootMul - 1), boosted = Math.round(run.picked * (1 + pickedBoost));
  const total = boosted + wheelBonus + treasure + finish + fe.gold;
  const side = !!(run.opts?.region || run.opts?.event); // (a voyage or an event: its river isn't like everyone else's, so no leaderboards, ghosts or River+ stars)
  const ghostNew = run.buildMode || fishing || side ? false : funSaveGhost(run, dist, run.design); // (no ghost for Build-as-You-Go: the boat changes all run)
  const daily = F?.daily ? { better: dailyDone(dist), best: dailyBest(), spin: win && earnSpin('finish') } : null; // 🎡 a wheel spin for reaching the end (once a day)
  const hadOpen = PACKS.filter(packOpen), plusOpened = win && F && !side ? plusWin(mods.L) : false;
  if (plusOpened) peakStatX('plusLevel', meta.plus);
  const prevBest = run.buildMode ? (save.bestBuild || 0) : run.endless ? (save.bestEndless || 0) : save.best;
  save.best = Math.max(save.best, Math.min(dist, NORMAL_GOAL)); // (opens packs; the Endless River counts up to the treasure line)
  if (run.endless && !run.buildMode) save.bestEndless = Math.max(save.bestEndless || 0, dist);
  if (run.buildMode) save.bestBuild = Math.max(save.bestBuild || 0, dist); // Build-as-You-Go best
  if (!run.buildMode && !run.endless && !fishing && !F?.daily && mods.L) (save.bestPlus || (save.bestPlus = {}))[mods.L] = Math.max(save.bestPlus?.[mods.L] || 0, Math.round(dist)); // River+N best (for the progress bar)
  // parts unlocked this run: by distance, or by reaching a stage theme for the first time
  // runs don't give blocks any more (packs are the only source); they can open new packs in the Shop
  const unlocks = [], free = [], blockMult = 1;
  const newPacks = PACKS.filter(p => packOpen(p) && !hadOpen.includes(p));
  save.coins += total;
  if (!run.endless && !run.buildMode && !fishing) noteIdleBest(total); // ⛵ the idle boat pays a share of your best Regular/Daily River payout
  persist(); updateTopBar();
  if (!side) submitRun({ dist, stage: run.endless ? `Stage ${si + 1}: ${C[si]?.name}` : C[si]?.name, won: win, gold: total, daily: !!F?.daily, endless: !!run.endless, build: !!run.buildMode, fish: fishing ? caught : null, plus: mods.L || 0, boosted: Object.keys(run.cons || {}).length > 0 }); // online leaderboards (queued if offline)

  const kind = win ? 'win' : why.includes('core') ? 'core' : why.includes('stuck') ? 'stuck' : 'quit';
  const wrap = narratorWrapUp(kind, dist > prevBest, dist, { unlocks });
  const line = (a, b) => `<div class="line"><span>${a}</span><b${String(b).replace(/&\w+;/g, '-').length <= 24 ? ' class="s"' : ''}>${b}</b></div>`; // (s: a short amount, always kept on one line)
  setTimeout(() => {
    stopNarrator();
    openModal(`<h2>${win ? tale(run) ? '🏠 Home at last!' : 'Treasure found!' : run.endless ? `Endless River: stage ${si + 1}` : 'Run over'}</h2><p class="why">${why}</p>
      ${run.newThemes.length ? `<div class="hardopen"><b>New stage${run.newThemes.length > 1 ? 's' : ''} found:</b> ${run.newThemes.map(t => THEMES[t].name).join(', ')}. The System AI has added ${run.newThemes.length > 1 ? 'them' : 'it'} to its list of ways to sink you.</div>` : ''}
      <div class="sys"><b>System AI:</b> ${win && tale(run) ? 'You brought every one of them home. I\'m genuinely surprised. I had money on the rocks.' : wrap.line}</div>
      ${wrap.earned.length ? `<div class="achl">${wrap.earned.map(a => `<div><b>Achievement: ${a.title}</b> <span>${a.desc} +${a.gold || 0} gold</span></div>`).join('')}</div>` : ''}
      ${snapsHtml()}
      ${line('Distance', fmt(dist) + ' m' + (dist > prevBest ? ' (new best!)' : ''))}
      ${line('Course', C.slice(0, si + 1).map(s => s.name).join(' &rarr; '))}
      ${fishing ? `<div class="hardopen catchrow"><b>🎣 Today's catch: ${caught} fish</b> <span>${Object.entries(run.fish.catch).sort((a, b) => FISH_BY_ID[b[0]].r - FISH_BY_ID[a[0]].r).map(([id, n]) => `${FISH_BY_ID[id].name} ×${n}`).join(' · ') || 'nothing this time'}</span><br><small>Sold for <b>${fmt(fishPay)} gold</b>.</small></div>` : line('Coins picked up', '+' + fmt(run.picked))}
      ${taperCut > 0 ? line('Endless River: gold past stage 10 pays less (70% / 50% / 35%)', '&minus;' + fmt(taperCut) + ' (already taken off)') : ''}
      ${run.treasureGold ? line('Treasure stage', '+' + fmt(run.treasureGold) + ' gold') : ''}
      ${wheelBonus ? line('No-steering bonus (+' + Math.round(REWARDS.noWheelCoins * 100) + '%)', '+' + fmt(wheelBonus)) : ''}
      ${treasure ? line(tale(run) ? (firstTreasure ? 'A thank-you from the town (first time!)' : 'A thank-you from the town') : firstTreasure ? 'Treasure (first time!)' : 'Treasure', '+' + fmt(treasure)) : ''}
      ${finish ? line(`Finished all ${course().length} stages`, '+' + fmt(finish)) : ''}
      ${fishing ? '' : fe.lines.map(([a, b]) => line(a, b)).join('')}
      ${pickedBoost > 0 ? line([mods.L ? 'River+' + mods.L : '', fe.lootMul > 1 ? 'Treasure Nose' : ''].filter(Boolean).join(' + ') + ' (+' + Math.round(pickedBoost * 100) + '% on coins picked up)', '+' + fmt(boosted - run.picked)) : ''}
      ${!fishing && total !== run.picked ? line('Total', '+' + fmt(total) + ' coins') : ''}
      ${run.firstBeat.length ? line(`First time beating ${run.firstBeat.map(t => THEMES[t]?.name || t).join(', ')} (never boosted)`, '+' + fmt(run.firstBeat.length * REWARDS.firstBeat) + ' gold') : ''}
      ${daily ? `<div class="hardopen"><b>Daily River:</b> ${fmt(dist)} m${daily.better ? ' (your best today!)' : ''} &middot; today's best ${fmt(daily.best)} m</div>` : ''}
      ${daily && (daily.spin || F.bossKills) && meta.wheel.spins ? `<div class="hardopen"><b>🎡 Reward Wheel:</b> you have ${meta.wheel.spins} spin${meta.wheel.spins > 1 ? 's' : ''} waiting in the Daily tab!</div>` : ''}
      ${ghostNew ? `<div class="hardopen"><b>New ghost!</b> Next time you'll race this run${F?.daily ? ' on today\'s Daily River' : ''}.</div>` : ''}
      ${run.opts?.region ? `<div class="hardopen"><b>${REGION[run.opts.region].icon} ${REGION[run.opts.region].name}:</b> ${regionCount(run.opts.region).have} of ${regionCount(run.opts.region).total} stages beaten. See the 🗺️ World map on the Launch tab.</div>` : ''}
      ${run.opts?.event ? `<div class="hardopen"><b>📅 ${eventNow().name}:</b> ${meta.event.stages} stage${meta.event.stages === 1 ? '' : 's'} cleared this week.</div>` : ''}
      ${plusOpened ? `<div class="hardopen"><b>River+${mods.L + 1} unlocked!</b> Harder hazards, bigger rewards. Pick it in the Launch tab.</div>` : ''}
      ${free.length ? `<h3 class="lil" style="color:var(--sand)">Run rewards: ${STAGE_REWARDS.count * blockMult} free block${STAGE_REWARDS.count * blockMult === 1 ? '' : 's'} for each stage you reached${blockMult > 1 ? ' (doubled: no steering!)' : ''}</h3>
        ${free.map((r, k) => `<div class="rw"><span class="rwn">${C[r.stage].name}</span><div class="rwi">${Object.entries(r.got).map(([t, n]) =>
          `<span class="rwb" style="animation-delay:${k * 0.2}s"><canvas class="ico" data-t="${t}"></canvas>+${n} ${PARTS[t].name.toLowerCase()}</span>`).join('')}</div></div>`).join('')}` : ''}
      ${newPacks.length ? `<div class="hardopen"><b>New block pack${newPacks.length > 1 ? 's' : ''} in the Shop:</b> ${newPacks.map(p => p.name).join(', ')}</div>` : ''}
      ${goalLine()}
      <button class="big" id="mOk">Back to the dock</button>`);
    $('mOk').onclick = () => { const fishOver = !!run?.fish; const toMap = !!run?.opts?.region; closeModal(); run = null; showScreen(fishOver ? 'fishing' : toMap ? 'map' : 'build'); };
  }, 1100);
}
