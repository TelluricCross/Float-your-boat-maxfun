// Draws the river, obstacles, currents, boat and HUD. Reads game state, never changes physics.
import { drawFish, drawFishDeco, drawNet, FISHRUN } from './fishrun.js';
import { drawBuild } from './buildrun.js';
import { drawZShips, drawZTossers, drawZWalkers, drawRoadMarks } from './new-stages-art.js';
import { drawActives } from './actives.js';
import { drawYachts, drawGoldToss } from './gnome-art.js';
import { drawBoss } from './bosses.js';
import { drawTricksUnder, drawTricksTop, drawTricksGlow, tricksUp } from './tricks-art.js';
import { drawForeman, drawChocSwirls } from './candy.js';
import { bridgeOver } from './michigan-art.js';
import { drawMega, drawSpikedBanks, drawGround } from './mega-hazards.js';
import { funDrawUnder, funDrawOver, funHud, funPaint, ghostAt } from './maxfun.js';
import { POWER } from '../power.js';
import { plate } from '../ui/plate.js';
import { draw3, place3, in3, picture3, name3 } from './run3d.js';
import { drawWater, waterNewRun } from './water.js';
import { wakeLines } from './wake.js';
import { mobLayer, mobLight } from './mobshade.js';
import { drawBoom } from './explosions.js';
import { EDGE_X, drawOverlayX } from './theme-art-x.js';
import { PARTS, WORLD, GOAL, S, COIN_TIERS, THEMES, HAZARDS } from '../config.js';
import { drawBlock } from '../art.js';
import { $, fmt, rand, clamp, mixColor } from '../util.js';
import { currentAt, centerY, halfWidth, topBank, bottomBank, stageIndex, course, tunnelsIn, stageValue, slopeOf } from '../world/river.js';
import { drawDecor, drawRock, drawFloater, drawZone, drawHole, drawDragon, drawFireball, drawPirateFlag,
  drawShipTop, drawViking, drawUfo, drawBeam, drawMosasaur, drawCatapult, drawLobMarker, drawLob } from './theme-art.js';
import { drawThrower, drawFootball, drawReindeer, drawVillain, drawVillainBubble, drawMissile, drawLaserCat, drawLaser, drawKitty, drawFall, drawTunnel,
  drawLily, drawCritter, drawRobot, drawWave, drawWallTowers } from './theme-art-new.js';

const { H, PX, ZOOM } = WORLD;
// The view is always 540 tall; its width follows the shape of the screen during a run (16:9 up to 3.2:1), so on wide
// phones the river fills the screen edge to edge and you see more of it ahead and behind, instead of black bars.
let W = WORLD.W, Z = ZOOM, VW = W / ZOOM;
let VH = H / ZOOM; // how much of the world the camera shows (Z: the Fishing River pulls the camera back a little)
const ASPECT = { min: 16 / 9, max: 3.2 }; // up to very wide (phones in landscape with the browser's bar showing)
let sizedFor = '';
// Phones with a notch or rounded corners: the game draws right to the screen edges, but the score panels keep clear
// of the notch. SAFE = the notch-safe margins in game pixels (measured from the browser's safe-area insets).
const SAFE = { l: 0, r: 0 };
let probe = null;
function measureSafe(cssW) {
  if (!probe) { probe = document.createElement('div'); probe.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;padding-left:env(safe-area-inset-left,0px);padding-right:env(safe-area-inset-right,0px)'; document.body.appendChild(probe); }
  const cs = getComputedStyle(probe), k = cssW ? W / cssW : 1;
  SAFE.l = (parseFloat(cs.paddingLeft) || 0) * k; SAFE.r = (parseFloat(cs.paddingRight) || 0) * k;
}
function fitView() {
  const playing = document.body.classList.contains('playing');
  // the part of the screen you can actually see (on phones the browser's bars can make other measurements too tall)
  const vv = window.visualViewport, vw = Math.floor(vv ? vv.width : innerWidth), vh = Math.floor(vv ? vv.height : innerHeight);
  const key = playing + ':' + vw + 'x' + vh;
  if (key === sizedFor) return;
  sizedFor = key;
  const a = playing ? Math.min(ASPECT.max, Math.max(ASPECT.min, vw / vh)) : ASPECT.min;
  // during a run the game area is sized in exact pixels to fit that visible area (no part of it hangs off the bottom)
  const box = document.getElementById('v-play'), play = box?.querySelector('.play');
  if (box && play) {
    if (playing) {
      const w = Math.min(vw, Math.floor(vh * a)), h = Math.min(vh, Math.floor(w / a));
      box.style.height = vh + 'px'; play.style.width = w + 'px'; play.style.height = h + 'px';
    } else { box.style.height = ''; play.style.width = ''; play.style.height = ''; }
  }
  W = Math.round(H * a); VW = W / Z; WORLD.W = W; // (the spawner reads WORLD.W to fill the river far enough ahead)
  document.documentElement.style.setProperty('--ar', (W / H).toFixed(4));
  measureSafe(playing ? Math.min(vw, vh * W / H) : 0);
}
const view = { x: 0, y: 0 };
let lastRun = null, live = false; // live: really playing (see watchSpeed in water.js)
let canvas, g;

// Where a world point is on screen, as fractions of the game picture (0..1)
export const screenFrac = (x, y) => (lastRun && in3(lastRun) && lastRun.three.st === 'on' ? place3(x, y, 0.6) : { x: (x - view.x) * Z / W, y: (y - view.y) * Z / H });
// 🧊 the 3D river: the picture is on its own canvas behind this one, which keeps the words and the score panels
function flatOver3(run, dpr, m) {
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, canvas.width, canvas.height); g.setTransform(dpr, 0, 0, dpr, 0, 0); resetLines(); g.globalAlpha = 1;
  if (run.three.st === 'load') { g.fillStyle = '#0b2238'; g.fillRect(0, 0, W, H); g.textAlign = 'center'; g.fillStyle = '#ffe27a'; g.font = '44px "Lilita One", sans-serif'; const first = run.three.si < 0 && run.dist < 60, dots = '.'.repeat(1 + Math.floor(performance.now() / 350) % 3); g.fillText(first ? (run.buildMode ? 'Build-as-You-Go' : run.endless ? 'The Endless River' : 'Bring them home') : name3(run), W / 2, H / 2 - 22); g.fillStyle = '#cfe6f4'; g.font = '800 19px Nunito, sans-serif'; if (first) { g.fillText(run.buildMode ? 'All you have is a ship core.' : run.endless ? 'This river has no end.' : 'A great flood washed your town down the river.', W / 2, H / 2 + 14); g.fillText(run.buildMode ? 'Touch the floating blocks and they snap onto your boat.' : run.endless ? 'See how far your boat can go.' : 'Your neighbors are out there. Sail out and find them.', W / 2, H / 2 + 40); } g.fillStyle = '#8fb4cc'; g.fillText((first ? 'Casting off' : 'Sailing on') + dots, W / 2, H / 2 + (first ? 82 : 18)); g.textAlign = 'left'; return; }
  if (run.cleanShot) { g.drawImage(picture3(), 0, 0, W, H); photoLabel(run); return; }
  if (run.three.st === 'home') return;
  for (const f of run.fx) if (f.k === 'txt') { const p = place3(f.x, f.y, 1.6); if (!p.on) continue; g.globalAlpha = Math.min(1, f.life * 2); g.font = '26px "Lilita One", sans-serif'; g.textAlign = 'center'; g.lineWidth = 5; g.lineJoin = 'round'; g.strokeStyle = 'rgba(10,31,46,.85)'; g.strokeText(f.text, p.x * W, p.y * H); g.fillStyle = '#ffe27a'; g.fillText(f.text, p.x * W, p.y * H); g.globalAlpha = 1; }
  const R = run.fun?.ghost?.rival, gp = R && run.three.st === 'on' && ghostAt(run), q = gp && gp.x > run.boat.x - 200 && gp.x < run.boat.x + 2400 && place3(gp.x, gp.y, 5.5); if (q && q.on) { g.font = '20px "Lilita One", sans-serif'; g.textAlign = 'center'; g.lineWidth = 5; g.lineJoin = 'round'; g.strokeStyle = 'rgba(10,31,46,.85)'; g.strokeText('👻 ' + R.name, q.x * W, q.y * H); g.fillStyle = '#d8f4ff'; g.fillText('👻 ' + R.name, q.x * W, q.y * H); }
  g.textAlign = 'left'; g.lineJoin = 'miter'; hud(run, m); g.save(); g.translate(SAFE.l, 0); funHud(g, run, W - SAFE.l - SAFE.r, H); g.restore();
}

export function resetView(run) {
  fitView();
  view.x = run.boat.x - VW * 0.33; view.y = run.boat.y - VH / 2;
  run.streaks = [];
}

function color(m, key) {
  const C = course(), i = stageIndex(m), v = C[i][key];
  if (!i) return v;
  return mixColor(C[i - 1][key], v, clamp((m - C[i].start) / 50, 0, 1));
}
const hash = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };

export function render(run, dt) {
  if (!canvas) { canvas = $('gc'); g = canvas.getContext('2d'); }
  const dpr = run.won ? Math.min(1.5, POWER.dpr()) : POWER.dpr(); // capped (lower in battery saver, and on the victory lap to make room for the party)
  fitView();
  { const z = run.fish ? ZOOM * FISHRUN.zoom : ZOOM; if (z !== Z) { Z = z; VW = W / Z; VH = H / Z; } } // the Fishing River's wider view
  if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) { canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); }
  const boat = run.boat;

  if (run.snapView) { run.snapView = false; resetView(run); } // just came out of a doorway
  // follow the boat; after a run ends, follow its biggest drifting piece
  const target = boat.blocks.length ? boat : run.pieces.reduce((a, p) => (!a || p.blocks.length > a.blocks.length ? p : a), null);
  if (target) {
    const tx = target.x - VW * 0.33 + target.vx * 0.5, ty = target.y - VH / 2;
    view.x += (tx - view.x) * Math.min(1, dt * 3); view.y += (ty - view.y) * Math.min(1, dt * 3);
  }
  const m = (view.x + VW / 2) / PX;
  if (draw3(run, dt)) { lastRun = run; waterNewRun(); flatOver3(run, dpr, m); return; }
  const sh = run.shake > 0 ? rand(-4, 4) : 0;
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.fillStyle = color(m, 'land'); g.fillRect(0, 0, W, H);
  g.save(); g.scale(Z, Z); g.translate(-view.x + sh, -view.y + sh * 0.6);

  if (run !== lastRun) { lastRun = run; waterNewRun(); }
  live = dt > 0 && !run.paused && !run.over;
  const x0 = view.x - 60, x1 = view.x + VW + 60;
  const real = drawBanks(x0, x1, m, run, sh); run.realWater = real;
  { // swirls on the Candy Factory's chocolate river
    const C = course(), ci = C.findIndex(st => st.theme === 'candy');
    C.forEach((st, i) => { const gk = THEMES[st.theme]?.ground; if (!gk) return; g.save(); riverPath(x0, x1, topBank, bottomBank, 0); g.clip(); drawGround(g, gk, x0, x1, view.y - 60, view.y + VH + 60, run.t, st.start * PX + WORLD.START_X, (C[i + 1]?.start ?? GOAL) * PX + WORLD.START_X); g.restore(); });
    C.forEach((st, i) => { if (st.lanes) drawRoadMarks(g, x0, x1, st.start * PX + WORLD.START_X, (C[i + 1]?.start ?? GOAL) * PX + WORLD.START_X, st.dark); });
    C.forEach((st, i) => { if (st.spikedBanks) drawSpikedBanks(g, x0, x1, st.start * PX + WORLD.START_X, (C[i + 1]?.start ?? GOAL) * PX + WORLD.START_X); });
    if (ci >= 0) { g.save(); riverPath(x0, x1, topBank, bottomBank, 0); g.clip(); drawChocSwirls(g, x0, x1, view.y - 60, view.y + VH + 60, run.t, C[ci].start * PX + WORLD.START_X, (C[ci + 1]?.start ?? GOAL) * PX + WORLD.START_X); g.restore(); }
  }
  drawDecor(g, x0, x1, color(m, 'tree'), run.t);
  // stage art can leave line styles behind, which makes every block drawn after it much slower: reset them
  resetLines();
  const C = course();
  if (C[stageIndex(m)].theme === 'space' || C[stageIndex((view.x + VW) / PX)].theme === 'space') drawSpaceStars(x0, x1, run.t);
  for (const c of run.world.catapults) if (c.x > x0 - 100 && c.x < x1 + 100) drawCatapult(g, c, run.t);
  for (const c of run.world.throwers) if (c.x > x0 - 100 && c.x < x1 + 100) drawThrower(g, c, run.t);
  for (const c of run.world.lasercats) if (c.x > x0 - 100 && c.x < x1 + 100) drawLaserCat(g, c, run.t);
  // keep zones inside the river
  g.save(); riverPath(x0, x1, topBank, bottomBank, 0); g.clip();
  for (const z of run.world.zones) if (z.x + z.rx > x0 && z.x - z.rx < x1) drawZone(g, z, run.t);
  for (const f of run.world.falls) if (f.x > x0 - 600 && f.x < x1 + 300) drawFall(g, f, run.t, topBank, bottomBank);
  for (const l of run.world.lilies) if (l.x > x0 - 60 && l.x < x1 + 60) drawLily(g, l, run.t);
  for (const v of run.world.waves) drawWave(g, v);
  g.restore();
  for (const h of run.world.wells) if (h.hole && h.x > x0 - 250 && h.x < x1 + 250) drawHole(g, h, run.t);
  drawStreaks(run, dt, x0, x1, real);
  drawGoal(run);
  for (const j of run.world.active) if (j.bank) {
    // foamy streak marking a bank current
    g.save(); g.translate(j.x, j.y); g.rotate(Math.atan2(j.uy, j.ux));
    const gr = g.createRadialGradient(0, 0, 10, 0, 0, j.len);
    gr.addColorStop(0, 'rgba(255,255,255,.28)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.beginPath(); g.ellipse(0, 0, j.len, j.wid * 0.6, 0, 0, 7); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 3;
    for (let i = -1; i <= 1; i++) {
      const o = ((run.t * 160 + i * 70) % 210) - 105;
      g.beginPath(); g.moveTo(o - 18, -22); g.lineTo(o + 6, 0); g.lineTo(o - 18, 22); g.stroke();
    }
    g.restore();
  }
  for (const e of run.world.active) if (e.k === 'eddy' && !e.hole) {
    const gr = g.createRadialGradient(e.x, e.y, 0, e.x, e.y, e.r);
    gr.addColorStop(0, 'rgba(0,30,60,.28)'); gr.addColorStop(1, 'rgba(0,30,60,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(e.x, e.y, e.r, 0, 7); g.fill();
  }
  // everything on the river goes on its own layer, which mobshade.js then lights (main: the real picture)
  const main = g; let lit = mobLayer(main); if (lit) { g = lit; resetLines(); }
  drawTricksUnder(g, run, x0, x1); resetLines();
  for (const r of run.world.rocks) if (!r.dead && r.x + r.R * 1.7 > x0 && r.x - r.R * 1.7 < x1) drawRock(g, r, run.t);
  for (const wl of run.world.walls) if (wl.x > x0 - 200 && wl.x < x1 + 200) drawWallTowers(g, wl, topBank, bottomBank, run.t);
  for (const c of run.world.critters) if (c.x > x0 - 250 && c.x < x1 + 250) drawCritter(g, c, run.t);
  drawZWalkers(g, run, x0, x1); drawZTossers(g, run, x0, x1); drawYachts(g, run, x0, x1);
  for (const c of run.world.coins) if (!c.taken && c.x > x0 - 20 && c.x < x1 + 20) { if (c.fish) drawFish(g, c, run.t); else if (c.fish !== null) drawCoin(c, run.t); }
  for (const l of run.world.logs) if (l.x > x0 - 100 && l.x < x1 + 100) drawFloater(g, l, run.t);
  for (const l of run.world.lobs) drawLobMarker(g, l, run.t);
  for (const ms of run.world.mosasaurs) if (ms.state !== 'wait' && ms.x > x0 - 200 && ms.x < x1 + 200) drawMosasaur(g, ms, run.t);
  drawBuild(g, run, x0, x1); // Build-as-You-Go: floating blocks
  drawFishDeco(g, run, x0, x1); // Fishing River: buoys, trap floats, cork lines
  for (const pc of run.pieces) if (pc.x > x0 - 200 && pc.x < x1 + 200) drawBoat(pc, run.t, pc.fly > 0 ? Math.sin((1 - pc.fly / pc.flyMax) * Math.PI) * 0.8 : 0); // launched lumber arcs through the air
  for (const ps of run.world.pirates) if (ps.x > x0 - 450 && ps.x < x1 + 450) {
    if (ps.kind === 'ghost') g.globalAlpha = 0.72 + Math.sin(run.t * 2 + ps.flag) * 0.12; // ghost ships shimmer
    drawBoat(ps, run.t); g.globalAlpha = 1;
  }
  for (const ps of run.world.pirates) if (ps.x > x0 - 450 && ps.x < x1 + 450) {
    if (!ps.kind || ps.kind === 'pirate' || ps.kind === 'ghost' || ps.kind === 'toy') drawPirateFlag(g, ps, run.t); else drawShipTop(g, ps, run.t);
  }
  if (lit) { g = main; mobLight(g); }
  for (const ally of run.act?.allies || []) { // the Ghost Horn's fleet: see-through, pale green glow, torn flags (fading in as they rise)
    g.globalAlpha = (0.74 + Math.sin(run.t * 2.2 + ally.flag) * 0.1) * Math.min(1, ally.fade, ally.life * 1.5);
    drawBoat(ally, run.t, 0, GHOST_TINT); drawPirateFlag(g, ally, run.t); g.globalAlpha = 1;
  }
  for (const u of run.world.ufos) if (u.beam && u.state !== 'wait') drawBeam(g, u, boat, run.t);
  funDrawUnder(g, run, drawBlock);
  drawNet(g, run); // Fishing River: the net trailing behind your boat
  drawBoat(boat, run.t, boat.lift ? boat.lift.h : boat.hop ? Math.sin(Math.min(1, boat.hop.t / boat.hop.dur) * Math.PI) * 0.7 : boat.fall ? -Math.sin(Math.min(1, boat.fall.t / 0.7) * Math.PI) : 0, funPaint());
  drawActives(g, run);
  funDrawOver(g, run);
  for (const c of run.world.lasercats) if (c.state !== 'idle') drawLaser(g, c, run.t, c.kind === 'turret' ? '61,240,255' : undefined);
  drawBridges(run, x0, x1);
  // the ones that fly or stand over the boat: a second layer, only when there are any
  lit = overhead(run) ? mobLayer(main) : null; if (lit) { g = lit; resetLines(); }
  for (const r of run.world.robots) if (r.state !== 'wait' && r.x > x0 - 400 && r.x < x1 + 400) drawRobot(g, r, run.t);
  for (const f of run.world.foremen) if (f.x > x0 - 300 && f.x < x1 + 300) grown(f, () => drawForeman(g, f, run.t));
  drawBoss(g, run); resetLines();
  drawTricksTop(g, run, x0, x1); resetLines();
  drawMega(g, run, x0, x1);
  drawZShips(g, run, x0, x1); drawGoldToss(g, run);
  for (const r of run.world.robots) if (r.beam) drawLaser(g, r.beam, run.t, '61,240,255');
  for (const v of run.world.boarders) drawViking(g, v, run.t);
  for (const f of run.world.fireballs) drawFireball(g, f);
  for (const d of run.world.dragons) drawDragon(g, d, run.t);
  for (const l of run.world.lobs) drawLob(g, l, run.t);
  for (const u of run.world.ufos) if (u.state !== 'wait') drawUfo(g, u, run.t);
  for (const b of run.world.balls) drawFootball(g, b, run.t);
  for (const m of run.world.missiles) drawMissile(g, m, run.t);
  for (const k of run.world.kitties) if (k.state !== 'wait') drawKitty(g, k, run.t);
  for (const d of run.world.reindeer) if (d.state !== 'wait') drawReindeer(g, d, run.t);
  for (const v of run.world.villains) if (v.state !== 'wait') grown(v, () => drawVillain(g, v, run.t));
  if (lit) { g = main; mobLight(g); }
  drawTricksGlow(g, run, x0, x1); // searchlights, beams
  for (const v of run.world.villains) if (v.say) drawVillainBubble(g, v, { x0: view.x + (SAFE.l + 12) / Z, x1: view.x + VW - (SAFE.r + 12) / Z, y0: view.y + 30 / Z, y1: view.y + VH });
  // tunnels over everything in the world, with a pool of light around the boat
  for (const [a, b] of tunnelsIn(x0, x1)) drawTunnel(g, a, b, view, VW, VH, boat, run.t, topBank, bottomBank);
  for (const f of run.fx) {
    if (f.k === 'txt') {
      g.globalAlpha = Math.min(1, f.life * 2); g.font = '22px "Lilita One", sans-serif'; g.textAlign = 'center';
      g.lineWidth = 4; g.strokeStyle = 'rgba(10,31,46,.8)'; g.strokeText(f.text, f.x, f.y); g.fillStyle = '#ffe27a'; g.fillText(f.text, f.x, f.y);
      g.textAlign = 'left'; g.globalAlpha = 1; continue;
    }
    if (f.k === 'honk') continue; // drawn by drawActives
    if (f.k === 'boom') { drawBoom(g, f); continue; } // 💥 explosions.js
    if (f.k === 'bit') { g.fillStyle = f.c; g.globalAlpha = Math.min(1, f.life * 2); g.fillRect(f.x, f.y, f.s, f.s); }
    else { g.strokeStyle = 'rgba(255,255,255,' + f.life + ')'; g.lineWidth = 2; g.beginPath(); g.arc(f.x, f.y, f.r, 0, 7); g.stroke(); }
    g.globalAlpha = 1;
  }
  g.restore();
  drawOverlayX(g, run, course()[stageIndex((boat.x - WORLD.START_X) / PX)]?.theme, W, H, screenFrac(boat.x, boat.y));
  if (run.cleanShot) { photoLabel(run); return; } // 📷 a photo from the pause menu: just the stage name and distance
  hud(run, m);
  g.save(); g.translate(SAFE.l, 0); funHud(g, run, W - SAFE.l - SAFE.r, H); g.restore();
  if (run.fade3 > 0) { g.setTransform(dpr, 0, 0, dpr, 0, 0); g.fillStyle = `rgba(0,0,0,${Math.min(1, run.fade3 * 1.8)})`; g.fillRect(0, 0, W, H); run.fade3 -= dt; } // (coming out of the 3D stage)
}
function photoLabel(run) {
  const st = course()[stageIndex(run.dist)], name = THEMES[st.theme]?.name || st.name || '';
  g.save(); g.translate(SAFE.l, 0); g.textAlign = 'left';
  g.font = '26px "Lilita One", sans-serif'; const w1 = g.measureText(fmt(run.dist) + ' m').width;
  g.font = '800 14px Nunito, sans-serif'; const w = Math.max(w1, g.measureText(name).width) + 28;
  panel(12, 12, w, 62);
  g.fillStyle = '#ffc83d'; g.font = '26px "Lilita One", sans-serif'; g.fillText(fmt(run.dist) + ' m', 26, 42);
  g.fillStyle = '#f6e3b8'; g.font = '800 14px Nunito, sans-serif'; g.fillText(name, 26, 62);
  g.restore();
}

function riverPath(x0, x1, top, bot, pad) {
  g.beginPath();
  for (let x = x0; x <= x1; x += 12) g.lineTo(x, top(x) - pad);
  for (let x = x1; x >= x0; x -= 12) g.lineTo(x, bot(x) + pad);
  g.closePath();
}

// the Mackinac Bridge, once in the middle of its stage; it goes faint while you are under it
function drawBridges(run, x0, x1) {
  const C = course(); for (let i = 0; i < C.length; i++) { if (!THEMES[C[i].theme]?.bridge) continue; const x = (C[i].start + ((C[i + 1]?.start ?? GOAL) - C[i].start) * 0.5) * PX + WORLD.START_X; if (x < x0 - 260 || x > x1 + 260) continue;
    const near = Math.abs(run.boat.x - x), a = clamp((near - 170) / 260, 0, 1); bridgeOver(g, x, topBank(x), bottomBank(x), run.t, 0.34 + 0.66 * a); resetLines(); }
}
const overhead = run => { const w = run.world, up = o => o.state !== 'wait'; return w.robots.some(up) || w.foremen.length || w.boarders.length || w.fireballs.length || w.dragons.length || w.lobs.length || w.ufos.some(up) || w.balls.length || w.missiles.length || w.kitties.some(up) || w.reindeer.some(up) || w.villains.some(up) || w.mega?.length || w.zships?.length || tricksUp(w) || run.boss; };
// What the realistic water foams around: x, y, radius, how strongly, wake length (5 numbers each)
const dry = x => !!THEMES[course()[stageIndex((x - WORLD.START_X) / PX)]?.theme]?.ground;
function waterThings(run, x0, x1) {
  const L = [], near = (o, r) => o.x + r > x0 && o.x - r * 5 < x1 && !dry(o.x);
  for (const r of run.world.rocks) if (!r.dead && !r.planet && r.R && near(r, r.R)) L.push(r.x, r.y, r.R * 0.96, 1, 4.5);
  for (const l of run.world.logs) if (l.R && near(l, l.R)) L.push(l.x, l.y, l.R * 0.9, 0.45, 0);
  for (const m of run.world.mosasaurs) if (m.state !== 'wait' && m.alpha > 0.4 && near(m, 200)) for (const [d, r] of [[-26, 12], [0, 16], [26, 14], [48, 10]]) { const k = HAZARDS.mosasaur.size; L.push(m.x + Math.cos(m.a) * d * k, m.y + Math.sin(m.a) * d * k, r * k, 0.55 * m.alpha, d < 0 ? 1.4 : 0); } // monsters and animals push the water about too
  for (const c of run.world.critters) if (L.length < 900 && near(c, 40)) L.push(c.x, c.y + (c.kind === 'pal' ? 16 : 0), 13 * (c.size || 2), 0.4, 0);
  if (run.boss && !run.boss.dead) for (const [dx, dy, r] of [[-90, 0, 95], [20, 0, 125], [110, 0, 85]]) L.push(run.boss.x + dx, run.boss.y + dy, r, 0.6 * (run.boss.fade ?? 1), 0.6);
  const b = run.boat;
  if (b.blocks.length && !b.lift && !b.fall && !b.hop && !dry(b.x)) for (const k of b.blocks) { if (L.length >= 1250) break; const q = b.pos(k); L.push(q.x, q.y, S * 0.6, 0.6, 0); }
  return L;
}
// Rivers that aren't quite water: how rough the surface is and how much foam it makes (1 = normal)
const SYRUP = { rough: 0.55, foam: 0.4 }, SPACE = { rough: 0.55, foam: 0.25 };
const WATER_STYLE = { candy: SYRUP, icecream: SYRUP, bakery: SYRUP, teaparty: SYRUP, gingerbread: SYRUP, sweetlair: SYRUP, honey: SYRUP,
  space: SPACE, moon: SPACE, comet: SPACE, meteor: SPACE, nebulon: SPACE, digital: SPACE, glitchgrid: SPACE };
const RIVER = { centerY, halfWidth, slope: x => slopeOf(centerY, x), flow: x => stageValue(x, 'flow') };

function drawBanks(x0, x1, m, run, sh) {
  g.fillStyle = color(m, 'bank'); riverPath(x0, x1, topBank, bottomBank, 14); g.fill();
  // realistic water (water.js), or the flat colours when it can't run (Battery saver, slow phones) or on dry land
  const real = !(dry(x0) && dry(x1)) && drawWater(g, { x: view.x - sh, y: view.y - sh * 0.6, w: VW, h: VH }, { w: canvas.width, h: canvas.height }, run.t, RIVER,
    { water: color(m, 'water'), deep: color(m, 'deep'), bank: color(m, 'bank'), ...WATER_STYLE[course()[stageIndex(m)].theme] }, waterThings(run, x0, x1), wakeLines(run.wake), live);
  if (!real) {
    g.fillStyle = color(m, 'water'); riverPath(x0, x1, topBank, bottomBank, 0); g.fill();
    g.fillStyle = color(m, 'deep'); g.globalAlpha = 0.5;
    riverPath(x0, x1, x => centerY(x) - halfWidth(x) * 0.45, x => centerY(x) + halfWidth(x) * 0.45, 0); g.fill();
    g.globalAlpha = 1;
  }
  const theme = course()[stageIndex(m)].theme;
  const edge = { candy: ['#ff3b6b', 6, [18, 18]], space: ['rgba(180,150,255,.8)', 4, []], dragon: ['rgba(255,120,40,.45)', 3, []],
    alien: ['rgba(140,255,90,.7)', 3, [6, 10]], viking: ['rgba(255,255,255,.8)', 4, []], medieval: ['#6b6252', 6, [26, 6]],
    modern: ['#f2c230', 5, [30, 20]], football: ['#ffffff', 6, []], christmas: ['#c8342c', 6, [16, 16]],
    villain: ['rgba(255,61,240,.8)', 3, [10, 8]], cats: ['#ff8fc7', 6, [4, 10]], waterfall: ['#6b5a44', 6, []],
    scifi: ['rgba(61,240,255,.8)', 3, [20, 6]], castle: ['#7a705c', 6, [22, 6]], otters: ['rgba(255,255,255,.6)', 3, []],
    flowers: ['#ff8fc7', 5, [3, 9]], pandas: ['#5a9f3a', 5, [12, 6]], ...EDGE_X }[theme] || (real ? null : ['rgba(255,255,255,.35)', 2, []]);
  if (!edge) return real; // (the foam already marks the bank)
  g.strokeStyle = edge[0]; g.lineWidth = edge[1]; g.setLineDash(edge[2]);
  for (const fn of [topBank, bottomBank]) { g.beginPath(); for (let x = x0; x <= x1; x += 12) g.lineTo(x, fn(x)); g.stroke(); }
  g.setLineDash([]);
  return real;
}


// Little streaks carried by the current, so you can see where the water flows
// Star field over the space river (fixed in the world, so it scrolls past)
function drawSpaceStars(x0, x1, t) {
  const C = course(), si = C.findIndex(st => st.theme === 'space');
  if (si < 0) return;
  const spaceStart = C[si].start * PX, spaceEnd = (C[si + 1]?.start ?? 99999) * PX;
  for (let i = Math.floor(Math.max(x0, spaceStart) / 60); i <= Math.min(x1, spaceEnd) / 60; i++) {
    for (let j = Math.floor((view.y - 40) / 70); j <= (view.y + VH + 40) / 70; j++) {
      const h = hash(i * 13.7 + j * 31.1); if (h < 0.45) continue;
      const x = i * 60 + h * 60, y = j * 70 + hash(i * 7.3 + j * 11.9) * 70;
      const tw = 0.4 + 0.6 * Math.abs(Math.sin(t * 1.5 + h * 20));
      g.fillStyle = `rgba(255,255,255,${0.25 + tw * 0.5})`;
      g.fillRect(x, y, 1.5 + h * 2, 1.5 + h * 2);
    }
  }
}

function drawStreaks(run, dt, x0, x1, real) {
  const list = run.streaks, want = Math.round(POWER.streaks() * (real ? 0.4 : 1)); // (the realistic water shows the current by itself)
  while (list.length < want) list.push({ life: 0 });
  if (list.length > want) list.length = want;
  // Batched for battery: streaks are sorted into 4 brightness groups and each group is one stroke
  const groups = [[], [], [], []];
  for (const p of list) {
    if (p.life <= 0 || p.x < x0 || p.x > x1) {
      p.x = rand(x0, x1);
      p.y = rand(Math.max(topBank(p.x) + 4, view.y - 40), Math.min(bottomBank(p.x) - 4, view.y + VH + 40)); p.life = rand(1, 2.6); p.max = p.life;
    }
    const c = currentAt(p.x, p.y, run.world.active);
    p.x += c.x * dt; p.y += c.y * dt; p.life -= dt;
    const sp = Math.hypot(c.x, c.y), a = Math.min(1, p.life / p.max * 2, (p.max - p.life) * 3);
    const alpha = (0.1 + Math.min(sp, 160) / 160 * 0.4) * a;
    if (alpha <= 0.02) continue; // fading out: skip
    if (THEMES[course()[stageIndex((p.x - WORLD.START_X) / PX)]?.theme]?.ground) continue; // no water streaks on dry land
    groups[Math.min(3, Math.floor(alpha / 0.125))].push(p.x, p.y, p.x - c.x * 0.22, p.y - c.y * 0.22);
  }
  g.lineCap = 'round'; g.lineWidth = 1.6;
  groups.forEach((L, k) => {
    if (!L.length) return;
    g.strokeStyle = `rgba(255,255,255,${0.0625 + k * 0.125})`;
    g.beginPath();
    for (let i = 0; i < L.length; i += 4) { g.moveTo(L[i], L[i + 1]); g.lineTo(L[i + 2], L[i + 3]); }
    g.stroke();
  });
}


let glowImg = null;
function coinGlow() {
  if (glowImg) return glowImg;
  glowImg = document.createElement('canvas'); glowImg.width = glowImg.height = 64;
  const q = glowImg.getContext('2d'), gr = q.createRadialGradient(32, 32, 4, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,240,170,.55)'); gr.addColorStop(1, 'rgba(255,240,170,0)');
  q.fillStyle = gr; q.fillRect(0, 0, 64, 64);
  return glowImg;
}
function drawCoin(c, t) {
  const tier = COIN_TIERS[Math.min(7, c.v)] || COIN_TIERS[1], sx = Math.abs(Math.cos(t * 3 + c.spin));
  const gr = 28 + Math.sin(t * 4 + c.spin) * 3; // the glow is drawn once and reused (cheaper than a gradient per coin per frame)
  g.drawImage(coinGlow(), c.x - gr, c.y - gr, gr * 2, gr * 2);
  g.save(); g.translate(c.x, c.y); g.scale(Math.max(0.2, sx), 1);
  g.fillStyle = tier.edge; g.beginPath(); g.arc(0, 2, 15, 0, 7); g.fill();
  g.fillStyle = tier.fill; g.beginPath(); g.arc(0, 0, 15, 0, 7); g.fill();
  g.strokeStyle = tier.edge; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, 9.5, 0, 7); g.stroke();
  g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.arc(-5, -6, 3, 0, 7); g.fill();
  g.restore();
}


// lift = 0..1 while a UFO carries the boat: it gets bigger and its shadow falls further away
// lift > 0: carried up by a UFO. lift < 0: falling down a waterfall (shrinks a little, as it drops away)
const GHOST_TINT = { tint: { c: '#bff5e6', a: 0.28 } };
// ✨ Reward Wheel paints, animated per block: holographic colours rolling across the hull, a pearl sheen sweeping over it, or glowing neon edges
const neonHue = (b, t) => (t * 40 + b.c * 6) % 360;
// Neon glow paint: a soft coloured glow spilling out around the whole boat onto the water (drawn under the hull)
function neonHalo(b, t) {
  const h = neonHue(b, t), op = g.globalCompositeOperation; g.globalCompositeOperation = 'lighter';
  g.fillStyle = `hsla(${h},100%,55%,.07)`; g.fillRect(-S * 1.2, -S * 1.2, S * 2.4, S * 2.4);
  g.fillStyle = `hsla(${h},100%,60%,.10)`; g.fillRect(-S * 0.85, -S * 0.85, S * 1.7, S * 1.7);
  g.globalCompositeOperation = op;
}
function animPaint(kind, b, t) {
  const H = S / 2, base = g.globalAlpha;
  if (kind === 'scales' || kind === 'shimmer') { // 🎣 fish scales: blue-green with rows of scale arcs (the shimmering one has a sheen sweeping over)
    g.globalAlpha = base * 0.42; g.fillStyle = kind === 'shimmer' ? `hsl(${170 + 30 * Math.sin(t * 1.5 + (b.c + b.r) * 0.5)},80%,60%)` : '#3a9aa8'; g.fillRect(-H, -H, S, S);
    g.globalAlpha = base * 0.55; g.strokeStyle = '#d8fff8'; g.lineWidth = 1.2;
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { g.beginPath(); g.arc(-H + (c + (r % 2) * 0.5) * S / 3 + S / 6, -H + r * S / 3 + S / 4, S / 6, 0, Math.PI); g.stroke(); }
    if (kind === 'shimmer') { const sw = Math.sin(t * 2.4 - (b.c + b.r) * 0.5); if (sw > 0.55) { g.globalAlpha = base * (sw - 0.55) * 1.8; g.fillStyle = '#ffffff'; g.fillRect(-H, -H, S, S); } }
    g.globalAlpha = base; return;
  }
  if (kind === 'disco') { // 📅 Combo Fever's prize: squares of light that flick from colour to colour
    const beat = Math.floor(t * 3), q = S / 2; for (let i = 0; i < 4; i++) { const n = b.c * 2 + (i & 1), m = b.r * 2 + (i >> 1); g.globalAlpha = base * 0.6; g.fillStyle = `hsl(${((n * 73 + m * 131 + beat * 57) % 12) * 30},95%,58%)`; g.fillRect(-H + (i & 1) * q, -H + (i >> 1) * q, q - 0.6, q - 0.6); }
    const sh = Math.sin(t * 5 + (b.c - b.r) * 1.1); if (sh > 0.6) { g.globalAlpha = base * (sh - 0.6) * 1.5; g.fillStyle = '#ffffff'; g.fillRect(-H, -H, S, S); } g.globalAlpha = base; return;
  }
  if (kind === 'holo') { g.globalAlpha = base * 0.45; g.fillStyle = `hsl(${(t * 70 + (b.c + b.r) * 22) % 360},95%,62%)`; g.fillRect(-H, -H, S, S); }
  else if (kind === 'pearl') {
    g.globalAlpha = base * 0.5; g.fillStyle = '#f6eefa'; g.fillRect(-H, -H, S, S);
    const sw = Math.sin(t * 2.2 - (b.c + b.r) * 0.45); if (sw > 0.6) { g.globalAlpha = base * (sw - 0.6) * 1.6; g.fillStyle = '#ffd8f0'; g.fillRect(-H, -H, S, S); }
  } else { // neon: a dark hull with glowing light-tube edges, pulsing, all slowly cycling colour together
    const h = neonHue(b, t), pulse = 0.8 + 0.2 * Math.sin(t * 4 + b.c * 0.6);
    g.globalAlpha = base * 0.55; g.fillStyle = '#0a0618'; g.fillRect(-H, -H, S, S); // dark hull so the tubes pop
    g.globalAlpha = base * 0.35 * pulse; g.fillStyle = `hsl(${h},100%,50%)`; g.fillRect(-H, -H, S, S);
    g.globalAlpha = base * 0.45 * pulse; g.strokeStyle = `hsl(${h},100%,60%)`; g.lineWidth = 7; g.strokeRect(-H + 3.5, -H + 3.5, S - 7, S - 7); // tube glow
    g.globalAlpha = base * pulse; g.strokeStyle = `hsl(${h},100%,68%)`; g.lineWidth = 3; g.strokeRect(-H + 3.5, -H + 3.5, S - 7, S - 7); // the tube
    g.globalAlpha = base; g.strokeStyle = `hsl(${h},100%,92%)`; g.lineWidth = 1.2; g.strokeRect(-H + 3.5, -H + 3.5, S - 7, S - 7); // hot white core
  }
  g.globalAlpha = base;
}
// puts back the canvas line settings that stage and enemy art change (round caps, dashes, glows)
function resetLines() {
  g.lineCap = 'butt'; g.lineJoin = 'miter'; g.setLineDash([]); g.shadowBlur = 0; g.filter = 'none'; g.globalCompositeOperation = 'source-over';
}
let shadowPic = null;
function hullShadow() { // one block's blurred shadow (made once)
  if (shadowPic) return shadowPic;
  const c = shadowPic = document.createElement('canvas'), q = c.getContext('2d'); c.width = c.height = 64;
  for (let i = 0; i < 9; i++) { q.fillStyle = 'rgba(0,18,34,.055)'; const m = 6 + i * 1.7; q.beginPath(); q.roundRect(m, m, 64 - m * 2, 64 - m * 2, 14 - i); q.fill(); }
  return c;
}
// one block's paint job on any canvas, for a block of this size with its middle at (x, y) (the side-view boat behind Build)
export function paintBlockOn(ctx, paint, b, t, x, y, size, halo = false) {
  if (!paint || !PARTS[b.t]) return; const keep = g; g = ctx; g.save(); g.translate(x, y); g.scale(size / S, size / S);
  try {
    const c = paint.pix ? paint.pix[b.c + ',' + b.r] : typeof paint === 'string' ? paint : '', plainBlock = !PARTS[b.t].active && b.t !== 'core';
    if (halo) { if (paint.anim === 'neon') neonHalo(b, t); }
    else if (paint.pix ? c : c && plainBlock) { g.globalAlpha = paint.pix ? 0.72 : 0.38; g.fillStyle = c; g.fillRect(-S / 2, -S / 2, S, S); }
    else if (paint.anim && plainBlock) animPaint(paint.anim, b, t);
  } finally { g.restore(); g = keep; }
}
// a boat drawn on any canvas (the cosmetic previews)
export function drawBoatOn(ctx, boat, t, paint) { const keep = g; g = ctx; try { drawBoat(boat, t, 0, paint); } finally { g = keep; } }
function drawBoat(boat, t, lift = 0, paint = null) {
  if (!boat.blocks.length) return;
  resetLines();
  const k = 1 + lift * 0.3, sx = 4 + Math.max(0, lift) * 40, sy = 6 + Math.max(0, lift) * 60;
  if (paint && paint.anim === 'neon' && !lift) for (const b of boat.blocks) { const p = boat.pos(b); g.save(); g.translate(p.x, p.y); g.rotate(boat.a); neonHalo(b, t); g.restore(); } // glow on the water under the boat
  if (!lift) { // a soft shadow on the water, and the side of the hull just showing below the deck
    const sh = hullShadow(), R = S * 0.95;
    for (const b of boat.blocks) { const p = boat.pos(b); g.save(); g.translate(p.x + 5, p.y + 8); g.rotate(boat.a); g.drawImage(sh, -R, -R, R * 2, R * 2); g.restore(); }
    g.fillStyle = '#2a1c12';
    for (const b of boat.blocks) { if (b.dormant) continue; const p = boat.pos(b); g.save(); g.translate(p.x + 1, p.y + 3.2); g.rotate(boat.a); g.fillRect(-S / 2, -S / 2, S, S); g.restore(); }
  }
  for (const pass of lift ? [0, 1] : [1]) {
    for (const b of boat.blocks) {
      const p = boat.pos(b);
      const px = boat.x + (p.x - boat.x) * k, py = boat.y + (p.y - boat.y) * k - Math.max(0, lift) * 30;
      g.save(); g.translate(px + (pass ? 0 : sx), py + (pass ? 0 : sy)); g.rotate(boat.a); if (lift) g.scale(k, k);
      if (!pass && lift > 0) g.globalAlpha = 1 - lift * 0.5;
      if (!pass) { g.fillStyle = 'rgba(0,20,40,.28)'; g.fillRect(-S / 2, -S / 2, S, S); }
      else {
        if (b.dormant) { // a dormant Zombie block: faint, with a ring filling up until it comes back
          g.globalAlpha *= 0.35; drawBlock(g, b.t, -S / 2, -S / 2, S, 0.05, t); g.globalAlpha /= 0.35;
          g.strokeStyle = '#8dffa8'; g.lineWidth = 2.5; g.beginPath(); g.arc(0, 0, S * 0.32, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, (b.wake || 0) / 15)); g.stroke();
        } else drawBlock(g, b.t, -S / 2, -S / 2, S, b.hp / b.max, t);
        if (paint && paint.tint) { g.globalAlpha *= paint.tint.a; g.fillStyle = paint.tint.c; g.fillRect(-S / 2, -S / 2, S, S); g.globalAlpha /= paint.tint.a; }
        if (paint && paint.pix) { const c = paint.pix[b.c + ',' + b.r]; if (c) { g.globalAlpha = 0.72; g.fillStyle = c; g.fillRect(-S / 2, -S / 2, S, S); g.globalAlpha = 1; } } // custom paint (pixel editor)
        else if (paint && paint.anim && !PARTS[b.t].active && b.t !== 'core') animPaint(paint.anim, b, t); // ✨ wheel-only paints
        else if (paint && typeof paint === 'string' && !PARTS[b.t].active && b.t !== 'core') { g.globalAlpha = 0.38; g.fillStyle = paint; g.fillRect(-S / 2, -S / 2, S, S); g.globalAlpha = 1; } // Max Fun paint job
        if (b.flash > 0) { g.fillStyle = 'rgba(255,255,255,.65)'; g.fillRect(-S / 2, -S / 2, S, S); }
      }
      g.restore();
    }
  }
}

function drawGoal(run) {
  const x = GOAL * PX + WORLD.START_X;
  if (x > view.x + VW + 300) return;
  const cy = centerY(x), hw = halfWidth(x);
  g.fillStyle = '#e8cf8f'; g.beginPath(); g.ellipse(x + 110, cy, 120, hw + 20, 0, 0, 7); g.fill();
  g.fillStyle = 'rgba(255,230,120,.35)'; g.beginPath(); g.arc(x + 110, cy, 46 + Math.sin(run.t * 4) * 5, 0, 7); g.fill();
  g.fillStyle = '#8a5a2b'; g.fillRect(x + 90, cy - 16, 40, 32);
  g.fillStyle = '#ffc83d'; g.fillRect(x + 90, cy - 3, 40, 5); g.fillRect(x + 106, cy - 8, 8, 14);
}

const grown = (o, f) => { g.save(); g.translate(o.x, o.y); g.scale(1.15, 1.15); g.translate(-o.x, -o.y); f(); g.restore(); }; // (monsters 15% bigger than they were drawn)
const panel = (x, y, w, h) => plate(g, x, y, w, h, Math.min(12, h / 2));

// 🧭 run screen layouts a/b/c (ui/hudlayout.js): nothing on the right side. One top-left card (distance, gold, core),
// a progress bar that stops at 60% of the width, and slim toasts under it.
function hud2(run, m) {
  const boat = run.boat, L = SAFE.l, lay = document.body.dataset.hud;
  g.textAlign = 'left';
  g.save(); g.translate(L, 0);
  panel(12, 10, 236, 82);
  g.fillStyle = '#ffc83d'; g.font = '28px "Lilita One", sans-serif'; g.fillText(fmt(run.dist) + ' m', 22, 38);
  if (run.fish) { g.font = '16px sans-serif'; g.fillText('🐟', 172, 34); g.fillStyle = '#9ff5ff'; g.font = '800 15px Nunito, sans-serif'; g.fillText(String(run.fish.n), 194, 34); }
  else { g.fillStyle = '#ffc83d'; g.beginPath(); g.arc(182, 29, 7, 0, 7); g.fill(); g.fillStyle = '#ffe27a'; g.font = '800 15px Nunito, sans-serif'; g.fillText('+' + run.picked, 193, 34); }
  g.fillStyle = '#f6e3b8'; g.font = '800 12px Nunito, sans-serif'; g.fillText(course()[stageIndex(run.dist)].name, 22, 56);
  const core = boat.core(), f = core ? Math.max(0, core.hp) / core.max : 0;
  g.fillText('Core', 22, 80);
  g.fillStyle = 'rgba(255,255,255,.2)'; g.fillRect(56, 71, 70, 9);
  g.fillStyle = f < 0.35 ? '#ff6b4a' : '#5fd38a'; g.fillRect(56, 71, 70 * f, 9);
  g.fillStyle = '#bfe6ff'; g.font = '800 11px Nunito, sans-serif'; g.fillText(`${boat.blocks.length} blocks · ${Math.round(Math.hypot(boat.vx, boat.vy) / PX)} m/s`, 134, 80);
  g.restore();
  // progress bar
  const px = 260 + L, pw = Math.max(160, W * 0.6 - px);
  panel(px, 14, pw, 20);
  const CC = course(), blk = run.endless ? Math.floor(stageIndex(run.dist) / 10) * 10 : 0;
  const a0 = CC[blk].start, a1 = run.endless ? (CC[blk + 10] ? CC[blk + 10].start : GOAL) : GOAL, fr = v => Math.max(0, Math.min(1, (v - a0) / (a1 - a0)));
  CC.forEach(st => { if (st.start >= a0 && st.start < a1) { g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(px + 8 + (pw - 16) * fr(st.start), 18, 2, 12); } });
  g.fillStyle = 'rgba(255,200,61,.45)'; g.fillRect(px + 8, 21, (pw - 16) * fr(run.barBest ?? run.prevBest), 6);
  g.fillStyle = '#ffc83d'; g.fillRect(px + pw - 13, 18, 10, 10);
  g.fillStyle = '#fff'; g.beginPath(); g.arc(px + 8 + (pw - 16) * fr(run.dist), 24, 6, 0, 7); g.fill();
  if (run.endless) { g.fillStyle = '#ffe9b0'; g.font = '800 11px Nunito, sans-serif'; g.fillText(`♾ Endless · stage ${stageIndex(run.dist) + 1}`, px + 8, 48); }
  // slim toasts under the progress bar (in layout c the active buttons sit there, so they go lower)
  const ty = lay === 'c' ? 150 : 82; // (under the achievement banner, styles.css .ach)
  run.toasts.forEach((t, i) => {
    g.globalAlpha = Math.min(1, t.life * 2); g.font = '16px "Lilita One", sans-serif'; g.textAlign = 'center';
    const w = g.measureText(t.text).width + 26, cx = px + pw / 2;
    panel(cx - w / 2, ty + i * 30, w, 26);
    g.fillStyle = '#ffc83d'; g.fillText(t.text, cx, ty + 18 + i * 30); g.globalAlpha = 1;
  });
  g.textAlign = 'left';
  run.hudTop = 98; // the combo card (maxfun.js) goes under the top-left card
}
function hud(run, m) {
  if (document.body.dataset.hud && document.body.dataset.hud !== 'classic') return hud2(run, m);
  const boat = run.boat, L = SAFE.l, R = SAFE.r;
  run.hudTop = 80;
  g.textAlign = 'left';
  g.save(); g.translate(L, 0); // left panel, clear of a notch
  panel(12, 12, 220, 62);
  g.fillStyle = '#ffc83d'; g.font = '30px "Lilita One", sans-serif'; g.fillText(fmt(run.dist) + ' m', 24, 44);
  g.fillStyle = '#f6e3b8'; g.font = '800 14px Nunito, sans-serif';
  g.fillText(course()[stageIndex(run.dist)].name, 24, 64);
  if (run.fish) { g.font = '18px sans-serif'; g.fillText('🐟', 172, 43); g.fillStyle = '#9ff5ff'; g.font = '800 16px Nunito, sans-serif'; g.fillText(String(run.fish.n), 196, 42); } // fish caught (no gold here)
  else { g.fillStyle = '#ffc83d'; g.beginPath(); g.arc(186, 36, 8, 0, 7); g.fill();
  g.fillStyle = '#ffe27a'; g.font = '800 16px Nunito, sans-serif'; g.fillText('+' + run.picked, 198, 42); }
  g.restore();

  const px = 248 + L, pw = W - px - 214 - R;
  panel(px, 20, pw, 22);
  // progress bar: the whole river, or on the Endless River the block of 10 stages you're in (stages 1-10, 11-20...)
  const CC = course(), blk = run.endless ? Math.floor(stageIndex(run.dist) / 10) * 10 : 0;
  const a0 = CC[blk].start, a1 = run.endless ? (CC[blk + 10] ? CC[blk + 10].start : GOAL) : GOAL, fr = m => Math.max(0, Math.min(1, (m - a0) / (a1 - a0)));
  CC.forEach(s => { if (s.start >= a0 && s.start < a1) { g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(px + 8 + (pw - 16) * fr(s.start), 24, 2, 14); } });
  g.fillStyle = 'rgba(255,200,61,.45)'; g.fillRect(px + 8, 28, (pw - 16) * fr(run.barBest ?? run.prevBest), 6);
  g.fillStyle = '#ffc83d'; g.fillRect(px + pw - 14, 25, 12, 12);
  g.fillStyle = '#fff'; g.beginPath(); g.arc(px + 8 + (pw - 16) * fr(run.dist), 31, 7, 0, 7); g.fill();
  if (run.endless) { g.fillStyle = '#ffe9b0'; g.font = '800 12px Nunito, sans-serif'; g.textAlign = 'right'; g.fillText(`♾ Endless · stage ${stageIndex(run.dist) + 1}`, px + pw - 18, 54); g.textAlign = 'left'; }

  const core = boat.core();
  g.save(); g.translate(-R, 0); // right panel, clear of a notch
  panel(W - 200, 12, 188, 62);
  g.fillStyle = '#f6e3b8'; g.font = '800 13px Nunito, sans-serif';
  g.fillText('Core', W - 188, 33);
  g.fillText(`${boat.blocks.length} blocks · ${Math.round(Math.hypot(boat.vx, boat.vy) / PX)} m/s`, W - 188, 62);
  g.fillStyle = 'rgba(255,255,255,.2)'; g.fillRect(W - 140, 24, 116, 10);
  const f = core ? Math.max(0, core.hp) / core.max : 0;
  g.fillStyle = f < 0.35 ? '#ff6b4a' : '#5fd38a'; g.fillRect(W - 140, 24, 116 * f, 10);
  g.restore();

  run.toasts.forEach((t, i) => {
    g.globalAlpha = Math.min(1, t.life * 2); g.font = '22px "Lilita One", sans-serif'; g.textAlign = 'center';
    const w = g.measureText(t.text).width + 36;
    panel(W / 2 - w / 2, 90 + i * 42, w, 34);
    g.fillStyle = '#ffc83d'; g.fillText(t.text, W / 2, 114 + i * 42); g.globalAlpha = 1;
  });
  g.textAlign = 'left';
}
