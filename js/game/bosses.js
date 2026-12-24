// Max Fun bosses: one at the start of stage 5 and one at stage 10 (never in a treasure stage).
// A boss hangs in the river just ahead of your boat for the whole stage and takes turns attacking:
//   slam    red rings appear on the water around you; a moment later each one detonates and hurts the blocks inside
//   summon  minions (tentacles, powder-keg rowboats or drones) come at your boat. Each one that touches you hurts the
//           blocks it hits but is destroyed by the crash; cannonballs destroy them from a distance.
// Every minion destroyed knocks off one chunk of the boss's health (cannonballs on the boss itself chip it too).
// The 8.3 bosses take a third turn with a move of their own (SPECIAL below): lines of lightning, a rain of rocks,
// a claw on each side, coins with bombs in them, or a ghostly broadside.
// Beat it before the stage ends for a big gold bonus; otherwise it gives up when you leave the stage (you survived).
import { boomFx } from './explosions.js';
import { BOSS_ART, MINION_ART, DROP_ART } from './bosses-art.js';
import { S, WORLD } from '../config.js';
import { centerY, halfWidth, topBank, bottomBank } from '../world/river.js';
import { sfx } from '../audio/sound.js';
import { rand } from '../util.js';

export const BOSS_KINDS = {
  kraken:   { name: 'KRAKEN QUEEN', minion: 'tentacle', col: '#7a3fb8' },
  flagship: { name: 'DREAD FLAGSHIP', minion: 'keg', col: '#6b4423' },
  robodam:  { name: 'ROBO DAM', minion: 'drone', col: '#8a929e' },
  serpent:  { name: 'STORM SERPENT', minion: 'eel', sends: 'lightning eels', col: '#4ab0c8', boom: 'bolt', burst: '#8ae0ff', special: 'lines' },
  titan:    { name: 'MAGMA TITAN', minion: 'imp', sends: 'lava imps', col: '#ff7a1a', boom: 'fire', loud: true, burst: '#ff8a2a', special: 'rain' },
  crab:     { name: 'CLOCKWORK CRAB', minion: 'gearling', sends: 'gearlings', col: '#c8963e', boom: 'dust', loud: true, burst: '#e8bc62', special: 'pincer' },
  mimic:    { name: 'MEGA MIMIC', minion: 'chestling', sends: 'baby chests', col: '#d8a83a', boom: 'gold', loud: true, burst: '#ffd84a', special: 'bait' },
  admiral:  { name: 'PHANTOM ADMIRAL', minion: 'wisp', sends: 'drowned souls', col: '#5ae8c4', boom: 'ghost', burst: '#8affd8', special: 'broadside' },
};
export const BOSS = {
  hp: [6, 9],            // minions to destroy (stage 5, stage 10), plus half a chunk per River+ level
  cd: [3.4, 2.7],        // seconds between attacks
  slamDmg: 30, slamR: 70, slamDelay: 1.4,
  minionHp: 70, minionHit: 20, minionLife: 10,
  shotChunk: 0.12,       // health chunks per cannonball that hits the boss itself
  gold: [250, 500],      // bonus gold for beating it (times River+ gold)
  lineDmg: 22, lineW: 74, lineDelay: 1.7, // the bands of lightning, claws and cannon fire
  escapeGold: 80,        // just for surviving it
};

export function startBoss(run, si, kind, plusL = 0) {
  const big = si % 10 === 9 || (!run.endless && si === 14) ? 1 : 0, b = run.boat; // (stage 15 on River+5: a big boss guards the treasure) // the big boss at stage 10 (and 20, 30... on the Endless River)
  const max = BOSS.hp[big] + Math.floor(plusL / 2);
  run.boss = { kind, si, big, x: b.x + 1300, y: centerY(b.x + 1300), hp: max, max, t: 0, cd: 2.5, n: 0, minions: [], marks: [], booms: [], flash: 0, dead: false, cdMul: Math.max(0.6, 1 - 0.08 * plusL) };
}

// targets for the cannon: the boss and its minions
export function bossTargets(run) {
  const B = run.boss, out = [];
  if (!B || B.dead) return out;
  if (!(B.fade < 0.5)) out.push({ x: B.x, y: B.y, r: 130, boss: B }); // (nothing to aim at while the Admiral is invisible)
  for (const m of B.minions) if (!m.dead) out.push({ x: m.x, y: m.y, r: 30, minion: m });
  return out;
}
// a cannonball hit: on a minion it's destroyed outright, on the boss it chips a little health
export function shootBoss(run, o, api) {
  const B = run.boss;
  if (!B || B.dead || !B.hooks) return;
  const hooks = B.hooks;
  if (o.minion) killMinion(run, o.minion, api, hooks);
  else { B.hp -= BOSS.shotChunk; B.flash = 0.15; api.burst(o.x + rand(-40, 40), o.y + rand(-40, 40), '#ffb340', 6); checkDead(run, api, hooks); }
}

function killMinion(run, m, api, hooks) {
  const B = run.boss;
  if (m.dead) return;
  m.dead = true; B.hp -= 1; B.flash = 0.25;
  api.burst(m.x, m.y, BOSS_KINDS[B.kind].burst || (m.kind === 'tentacle' ? '#b48cff' : m.kind === 'keg' ? '#8a5a2b' : '#cfd6de'), 14, true); api.ring(m.x, m.y);
  if (m.kind === 'keg') { boomFx(run, m.x, m.y, 85, 'fire'); sfx.explosion(m.x, m.y); } else if (BOSS_KINDS[B.kind].boom) { boomFx(run, m.x, m.y, 62, BOSS_KINDS[B.kind].boom); sfx.crumble('iron', m.x, m.y); if (m.kind === 'chestling') api.coins(m.x + 200, m.y, 4, 2); } else sfx.crumble(m.kind === 'drone' ? 'iron' : 'wood', m.x, m.y);
  hooks.minion(m);
  checkDead(run, api, hooks);
}

function checkDead(run, api, hooks) {
  const B = run.boss;
  if (B.dead || B.hp > 0.001) return;
  B.dead = true; B.deadT = 0; B.hp = 0;
  for (const m of B.minions) m.dead = true; B.marks = [];
  for (let i = 0; i < 6; i++) setTimeout(() => { boomFx(run, B.x + rand(-120, 120), B.y + rand(-90, 90), 95 + i * 22, i % 3 === 1 ? 'gold' : 'fire'); sfx.explosion(B.x, B.y, true); }, i * 180);
  api.shake(0.6);
  hooks.defeated(B, Math.round(BOSS.gold[B.big]));
}

/* ---------- the third move ---------- */
// bands across the water: m = { x, y, a (angle), line: true, delay }. They run along the river, so you slide out of them.
const band = (run, dy, a, delay = BOSS.lineDelay, extra = {}) => { const b = run.boat, x = b.x + b.vx * delay; return { x, y: b.y + dy, a, line: true, t: 0, delay, ...extra }; };
const SPECIAL = {
  lines(run, B, api) { // one where you are, one to the side you'd rather go
    const s = Math.random() < 0.5 ? -1 : 1; B.marks.push(band(run, 0, rand(-0.12, 0.12)), band(run, s * rand(210, 260), rand(-0.12, 0.12), BOSS.lineDelay + 0.35)); if (B.big) B.marks.push(band(run, -s * rand(300, 360), rand(-0.1, 0.1), BOSS.lineDelay + 0.7));
    sfx.thunder?.(1); api.toast('⚡ The water is charged! Get out of the lines!');
  },
  rain(run, B, api) { // rocks walking down the river in front of you
    const b = run.boat, n = B.big ? 9 : 7; for (let i = 0; i < n; i++) { const d = 1.3 + i * 0.24, x = b.x + b.vx * d, y = b.y + rand(-190, 190); B.marks.push({ x, y: Math.max(topBank(x) + 30, Math.min(bottomBank(x) - 30, y)), t: 0, delay: d }); }
    sfx.roar?.(B.x, B.y); api.toast('🌋 It\'s raining rocks!');
  },
  pincer(run, B, api) { // a claw down each side: stay in the middle
    B.pinch = 2; for (const s of [-1, 1]) B.marks.push(band(run, s * 185, 0, BOSS.lineDelay, { claw: s })); sfx.clang?.(B.x, B.y); api.toast('🦀 Both claws! Hold your line!');
  },
  bait(run, B, api) { // piles of coins, and some of them are bombs
    const b = run.boat, n = B.big ? 6 : 5; for (let i = 0; i < n; i++) { const d = 1.5 + i * 0.3, x = b.x + b.vx * d, y = Math.max(topBank(x) + 50, Math.min(bottomBank(x) - 50, b.y + rand(-230, 230))); api.coins(x, y, 4, 2); if (i % 2) B.marks.push({ x, y, t: 0, delay: d + 0.1 }); }
    sfx.laugh?.(B.x, B.y); api.toast('💰 Free coins! Some of them tick.');
  },
  broadside(run, B, api) { // he fades away and the guns fire from nowhere
    B.hideT = 2.6; const a = (Math.random() < 0.5 ? -1 : 1) * 0.3; for (let i = 0; i < (B.big ? 4 : 3); i++) B.marks.push(band(run, (i - 1) * 270, a, BOSS.lineDelay + i * 0.35)); sfx.horn?.(B.x, B.y); api.toast('👻 The Admiral vanishes... BROADSIDE!');
  },
};
function lineHit(run, B, m, api, alive) {
  const boat = run.boat, c = Math.cos(m.a), s = Math.sin(m.a), K = BOSS_KINDS[B.kind]; B.booms.push({ x: m.x, y: m.y, a: m.a, line: true, t: 0 });
  for (const d of [-420, -140, 140, 420]) boomFx(run, m.x + c * d, m.y + s * d, 54, K.boom); (B.kind === 'serpent' ? sfx.zap : sfx.explosion)?.(m.x, m.y);
  if (!alive || boat.hop || boat.lift) return; let any = false;
  for (const b of [...boat.blocks]) { const p = boat.pos(b); if (Math.abs(-(p.x - m.x) * s + (p.y - m.y) * c) < BOSS.lineW / 2) { api.hit(b, BOSS.lineDmg, p); any = true; } }
  if (any) api.shake(0.4);
}
function drawLineMark(g, B, m) {
  const f = Math.min(1, m.t / m.delay), L = 1300, W = BOSS.lineW, c = BOSS_KINDS[B.kind].burst; g.save(); g.translate(m.x, m.y); g.rotate(m.a);
  g.fillStyle = `rgba(255,60,40,${0.1 + f * 0.2})`; g.fillRect(-L, -W / 2, L * 2, W); g.fillStyle = c; g.globalAlpha = 0.25 + 0.35 * f; g.fillRect(-L, -W / 2 * f, L * 2, W * f); g.globalAlpha = 1;
  g.strokeStyle = `rgba(255,90,70,${0.55 + 0.4 * Math.sin(m.t * 18)})`; g.lineWidth = 4; g.setLineDash([18, 12]); g.lineDashOffset = -m.t * 60; g.strokeRect(-L, -W / 2, L * 2, W); g.setLineDash([]);
  if (m.claw && f > 0.3) { const x = -500 + f * 520; g.fillStyle = '#7a3a22'; for (const q of [-1, 1]) { g.beginPath(); g.moveTo(x - 60, q * 8); g.quadraticCurveTo(x - 10, q * 46, x + 74, q * 12); g.quadraticCurveTo(x + 20, q * 14, x - 60, q * 8); g.fill(); } g.fillStyle = '#e8bc62'; g.beginPath(); g.arc(x - 62, 0, 20, 0, 7); g.fill(); }
  g.restore();
}

export function updateBoss(run, dt, api, hooks) {
  const B = run.boss, boat = run.boat;
  if (!B) return;
  B.hooks = hooks;
  B.t += dt; if (B.flash > 0) B.flash -= dt;
  // follow the boat: hang just ahead of it, swaying across the river
  const tx = boat.x + 620, ty = (centerY(tx) + boat.y) / 2 + Math.sin(B.t * 0.55) * halfWidth(tx) * 0.25;
  if (B.dead) { B.deadT += dt; B.y += 60 * dt; if (B.deadT > 3) run.boss = null; return; }
  if (B.leaving) { B.x += 700 * dt; if (B.x > boat.x + 2200) run.boss = null; return; }
  B.x += (tx - B.x) * Math.min(1, dt * 1.6); B.y += (ty - B.y) * Math.min(1, dt * 1.2);
  const alive = !run.over && !run.won && boat.blocks.length;

  // attacks, taking turns
  if (alive && (B.cd -= dt) <= 0) {
    B.cd = BOSS.cd[B.big] * B.cdMul;
    const K = BOSS_KINDS[B.kind], turn = B.n++ % (K.special ? 3 : 2);
    if (turn === 2) SPECIAL[K.special](run, B, api);
    else if (turn === 0) { // slam
      const lead = 1.2, px = boat.x + boat.vx * lead, py = boat.y + boat.vy * lead;
      const spots = [[px, py], [boat.x + rand(-160, 200), boat.y + rand(-160, 160)], [boat.x + rand(-160, 200), boat.y + rand(-160, 160)]];
      if (B.big) spots.push([px + rand(-120, 120), py + rand(-120, 120)]);
      for (const [x, y] of spots) B.marks.push({ x, y: Math.max(topBank(x) + 30, Math.min(bottomBank(x) - 30, y)), t: 0 });
      sfx.horn?.(B.x, B.y);
    } else { // summon minions: they come out from behind the boss (further downriver than it), so you have time to hit them
      const n = 2 + B.big, nose = boat.blocks.reduce((m, b) => Math.max(m, boat.pos(b).x), boat.x); // the front of the boat (big boats reach far)
      for (let i = 0; i < n; i++) {
        const x = Math.max(B.x, nose + 450) + rand(80, 320), hw = halfWidth(x);
        B.minions.push({ kind: BOSS_KINDS[B.kind].minion, x, y: centerY(x) + rand(-0.7, 0.7) * hw, hp: BOSS.minionHp, t: 0, cd: 0, ph: rand(0, 6), dead: false });
      }
      api.toast(`${BOSS_KINDS[B.kind].name} sends ${K.sends ? K.sends : B.kind === 'kraken' ? 'tentacles' : B.kind === 'flagship' ? 'powder kegs' : 'drones'}!`);
    }
  }

  if (B.pinch > 0) B.pinch -= dt;
  if (B.hideT > 0) B.hideT -= dt; if (B.kind === 'admiral') B.fade = (B.fade ?? 1) + ((B.hideT > 0 ? 0.08 : 1) - (B.fade ?? 1)) * Math.min(1, dt * 4);
  // slam marks: grow, then detonate
  for (const m of B.marks) {
    m.t += dt;
    if (m.t >= (m.delay || BOSS.slamDelay) && !m.done) {
      m.done = true;
      if (m.line) { lineHit(run, B, m, api, alive); continue; }
      B.booms.push({ x: m.x, y: m.y, t: 0 });
      boomFx(run, m.x, m.y, BOSS.slamR * 0.95, BOSS_KINDS[B.kind].boom || (B.kind === 'flagship' ? 'fire' : B.kind === 'robodam' ? 'bolt' : 'water'));
      if (B.kind === 'flagship' || BOSS_KINDS[B.kind].loud) sfx.explosion(m.x, m.y); else sfx.splash(m.x, m.y);
      if (alive && !boat.hop && !boat.lift) {
        let any = false; // (api.hit applies the boat damage multiplier; it used to be applied twice)
        for (const b of [...boat.blocks]) { const p = boat.pos(b); if ((p.x - m.x) ** 2 + (p.y - m.y) ** 2 < BOSS.slamR ** 2) { api.hit(b, BOSS.slamDmg, p); any = true; } }
        if (any) api.shake(0.35);
      }
    }
  }
  B.marks = B.marks.filter(m => !m.done);
  for (const bm of B.booms) bm.t += dt;
  B.booms = B.booms.filter(bm => bm.t < 0.6);

  // minions: drift downstream a bit slower than the boat (so it catches them) and steer toward its line
  for (const m of B.minions) {
    if (m.dead) continue;
    m.t += dt; if (m.cd > 0) m.cd -= dt;
    if (m.t > BOSS.minionLife) { m.dead = true; m.sank = true; api.burst(m.x, m.y, '#bfe6ff', 6); continue; }
    m.x += boat.vx * 0.55 * dt;
    const dy = boat.y - m.y; m.y += Math.sign(dy) * Math.min(Math.abs(dy), 95 * dt);
    if (!alive || boat.hop || boat.lift) continue;
    for (const b of boat.blocks) {
      const p = boat.pos(b);
      if ((p.x - m.x) ** 2 + (p.y - m.y) ** 2 > (30 + S * 0.55) ** 2) continue;
      if (m.cd <= 0) {
        m.cd = 0.35;
        api.hit(b, BOSS.minionHit, p); // (api.hit applies the damage multiplier)
        m.hp -= 40 * hooks.ramMul();
        if (m.hp <= 0) killMinion(run, m, api, hooks);
      }
      break;
    }
  }
  B.minions = B.minions.filter(m => !m.dead || m.t < 0); // (dead ones go straight away)
}

// leaving the boss's stage (or finishing the river) before beating it: it gives up
export function bossEscape(run, api) {
  const B = run.boss;
  if (!B || B.dead || B.leaving) return 0;
  B.leaving = true; B.marks = []; for (const m of B.minions) m.dead = true;
  api.toast(`${BOSS_KINDS[B.kind].name} retreats. You survived!`);
  return BOSS.escapeGold;
}

/* ---------- drawing ---------- */
export function drawBossUnder(g, run) {
  const B = run.boss;
  if (!B) return;
  // slam warnings
  for (const m of B.marks) {
    if (m.line) { drawLineMark(g, B, m); continue; }
    const f = Math.min(1, Math.max(0, m.t / (m.delay || BOSS.slamDelay))), pulse = 0.5 + 0.5 * Math.sin(m.t * 18);
    g.fillStyle = `rgba(255,60,40,${0.1 + f * 0.2})`; g.beginPath(); g.arc(m.x, m.y, BOSS.slamR, 0, 7); g.fill();
    g.strokeStyle = `rgba(255,80,60,${0.5 + pulse * 0.4})`; g.lineWidth = 4; g.setLineDash([12, 8]);
    g.beginPath(); g.arc(m.x, m.y, BOSS.slamR, 0, 7); g.stroke(); g.setLineDash([]);
    g.strokeStyle = 'rgba(255,240,200,.8)'; g.lineWidth = 3; g.beginPath(); g.arc(m.x, m.y, BOSS.slamR * f, 0, 7); g.stroke();
    // what's coming down
    if (f > 0.55) {
      const k = (f - 0.55) / 0.45, h = (1 - k) * 260;
      g.save(); g.translate(m.x, m.y - h);
      if (DROP_ART[B.kind]) DROP_ART[B.kind](g, k);
      else if (B.kind === 'kraken') { g.fillStyle = '#7a3fb8'; g.beginPath(); g.ellipse(0, 0, 26, 40 + k * 20, 0, 0, 7); g.fill(); g.fillStyle = '#e0b8ff'; for (let i = -2; i <= 2; i++) { g.beginPath(); g.arc(0, i * 12, 5, 0, 7); g.fill(); } }
      else if (B.kind === 'flagship') { g.fillStyle = '#1e1f22'; g.beginPath(); g.arc(0, 0, 14 + k * 8, 0, 7); g.fill(); g.fillStyle = '#ff9a2e'; g.beginPath(); g.arc(-4, -4, 4, 0, 7); g.fill(); }
      else { g.globalAlpha = 0.85; g.fillStyle = '#7ff0ff'; g.fillRect(-8 - k * 8, -400, 16 + k * 16, 400 + h * 0); g.globalAlpha = 1; }
      g.restore();
    }
  }
  for (const bm of B.booms) {
    const k = bm.t / 0.6;
    if (bm.line) { const L = 1300, c = BOSS_KINDS[B.kind].burst; g.save(); g.translate(bm.x, bm.y); g.rotate(bm.a); g.globalAlpha = 1 - k; g.fillStyle = c; g.fillRect(-L, -BOSS.lineW / 2 * (1 - k * 0.5), L * 2, BOSS.lineW * (1 - k * 0.5)); g.fillStyle = '#ffffff'; g.fillRect(-L, -BOSS.lineW / 5 * (1 - k), L * 2, BOSS.lineW / 2.5 * (1 - k)); g.restore(); continue; }
    g.strokeStyle = `rgba(255,255,255,${1 - k})`; g.lineWidth = 6; g.beginPath(); g.arc(bm.x, bm.y, BOSS.slamR * (0.6 + k), 0, 7); g.stroke();
  }
  // minions
  for (const m of B.minions) if (!m.dead) drawMinion(g, m, run.t);
}

function drawMinion(g, m, t) {
  g.save(); g.translate(m.x, m.y);
  const rise = Math.min(1, m.t * 3);
  g.fillStyle = 'rgba(0,20,40,.3)'; g.beginPath(); g.ellipse(4, 8, 30, 14, 0, 0, 7); g.fill();
  g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 3; g.beginPath(); g.ellipse(0, 4, 32 + Math.sin(t * 6 + m.ph) * 3, 14, 0, 0, 7); g.stroke();
  if (MINION_ART[m.kind]) MINION_ART[m.kind](g, t, m);
  else if (m.kind === 'tentacle') {
    const sway = Math.sin(t * 4 + m.ph) * 10;
    g.strokeStyle = '#6a2fa8'; g.lineCap = 'round'; g.lineWidth = 22 * rise;
    g.beginPath(); g.moveTo(0, 4); g.quadraticCurveTo(sway, -30 * rise, sway * 1.6, -56 * rise); g.stroke();
    g.strokeStyle = '#9a5fd8'; g.lineWidth = 12 * rise; g.stroke();
    g.fillStyle = '#e0b8ff'; for (let i = 1; i <= 3; i++) { g.beginPath(); g.arc(sway * i / 3 * 1.3 + 7, 4 - i * 16 * rise, 3.5, 0, 7); g.fill(); }
  } else if (m.kind === 'keg') {
    g.fillStyle = '#6b4423'; g.beginPath(); g.ellipse(0, 0, 30, 16, 0, 0, 7); g.fill(); // rowboat
    g.fillStyle = '#8a5a2b'; g.beginPath(); g.ellipse(0, -2, 24, 11, 0, 0, 7); g.fill();
    g.fillStyle = '#3a2614'; g.beginPath(); g.arc(0, -8, 12, 0, 7); g.fill(); // keg
    g.strokeStyle = '#c8a050'; g.lineWidth = 2; g.beginPath(); g.arc(0, -8, 12, 0, 7); g.stroke();
    const spark = 0.5 + 0.5 * Math.sin(t * 30 + m.ph);
    g.strokeStyle = '#222'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, -20); g.lineTo(5, -28); g.stroke();
    g.fillStyle = `rgba(255,${180 + spark * 60},60,1)`; g.beginPath(); g.arc(5, -29, 3 + spark * 2, 0, 7); g.fill();
  } else { // drone
    const hov = Math.sin(t * 5 + m.ph) * 4;
    g.translate(0, -20 + hov);
    g.fillStyle = '#5a626e'; g.fillRect(-26, -4, 52, 8);
    for (const sx of [-26, 26]) { g.fillStyle = 'rgba(220,230,240,.5)'; g.beginPath(); g.ellipse(sx, -6, 14, 4, 0, 0, 7); g.fill(); }
    g.fillStyle = '#9aa3ae'; g.beginPath(); g.arc(0, 0, 14, 0, 7); g.fill();
    g.fillStyle = '#ff3a3a'; g.beginPath(); g.arc(0, 0, 6, 0, 7); g.fill();
  }
  g.restore();
}

export function drawBoss(g, run) {
  const B = run.boss;
  if (!B) return;
  const t = run.t;
  g.save(); g.translate(B.x, B.y);
  if (B.dead) { g.globalAlpha = Math.max(0, 1 - B.deadT / 3); g.rotate(B.deadT * 0.3); }
  g.fillStyle = `rgba(0,20,40,${0.3 * (B.fade ?? 1)})`; g.beginPath(); g.ellipse(14, 24, 190, 120, 0, 0, 7); g.fill();
  if (BOSS_ART[B.kind]) { g.save(); BOSS_ART[B.kind](g, t, B); g.restore(); }
  else if (B.kind === 'kraken') drawKraken(g, t, B);
  else if (B.kind === 'flagship') drawFlagship(g, t, B);
  else drawRobo(g, t, B);
  if (B.flash > 0) { g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(255,255,255,${B.flash * 1.6})`; g.beginPath(); g.ellipse(0, 0, 170, 120, 0, 0, 7); g.fill(); g.globalCompositeOperation = 'source-over'; }
  g.restore();
}

function drawKraken(g, t, B) {
  g.lineCap = 'round';
  for (let i = 0; i < 8; i++) { // tentacles fanning out behind the head
    const a = Math.PI * (0.25 + i * 0.21) + Math.sin(t * 1.4 + i) * 0.12;
    const L = 200 + (i % 2) * 40;
    const ex = Math.cos(a) * L, ey = Math.sin(a) * L * 0.8, cx = Math.cos(a + 0.4 * Math.sin(t + i)) * L * 0.55, cy = Math.sin(a + 0.4 * Math.sin(t + i)) * L * 0.5;
    g.strokeStyle = '#5a2a8a'; g.lineWidth = 30; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(cx, cy, ex, ey); g.stroke();
    g.strokeStyle = '#8a4fc8'; g.lineWidth = 18; g.stroke();
  }
  const gr = g.createRadialGradient(-30, -30, 20, 0, 0, 150);
  gr.addColorStop(0, '#b47ff0'); gr.addColorStop(1, '#5a2a8a');
  g.fillStyle = gr; g.beginPath(); g.ellipse(0, 0, 150, 112, 0, 0, 7); g.fill();
  g.fillStyle = 'rgba(255,255,255,.12)'; for (const [x, y, r] of [[-60, -50, 14], [40, -70, 10], [70, 30, 16], [-80, 40, 9], [10, 60, 12]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  // crown
  g.fillStyle = '#ffd23a'; g.beginPath(); g.moveTo(-60, -98); g.lineTo(-40, -140); g.lineTo(-18, -108); g.lineTo(0, -150); g.lineTo(18, -108); g.lineTo(40, -140); g.lineTo(60, -98); g.closePath(); g.fill();
  g.fillStyle = '#ff3a6a'; g.beginPath(); g.arc(0, -120, 7, 0, 7); g.fill();
  // eyes, looking back at the boat (left)
  const blink = (t % 4) < 0.12 ? 0.15 : 1;
  for (const ey of [-34, 34]) {
    g.fillStyle = '#fff6c8'; g.beginPath(); g.ellipse(-70, ey, 30, 26 * blink, 0, 0, 7); g.fill();
    g.fillStyle = '#1a0a24'; g.beginPath(); g.ellipse(-80, ey, 12, 18 * blink, 0, 0, 7); g.fill();
  }
  g.strokeStyle = '#2a0a3a'; g.lineWidth = 6; g.beginPath(); g.arc(-118, 0, 24, -0.9, 0.9); g.stroke(); // grumpy mouth
}

function drawFlagship(g, t, B) {
  g.rotate(Math.PI); // bow toward the boat
  g.fillStyle = '#3a2614'; g.beginPath(); g.moveTo(-190, -70); g.lineTo(140, -70); g.quadraticCurveTo(230, 0, 140, 70); g.lineTo(-190, 70); g.closePath(); g.fill();
  g.fillStyle = '#6b4423'; g.beginPath(); g.moveTo(-178, -58); g.lineTo(136, -58); g.quadraticCurveTo(210, 0, 136, 58); g.lineTo(-178, 58); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 2; for (let y = -45; y <= 45; y += 15) { g.beginPath(); g.moveTo(-178, y); g.lineTo(150, y); g.stroke(); }
  for (let x = -150; x <= 110; x += 52) for (const s of [-1, 1]) { g.fillStyle = '#1e1f22'; g.fillRect(x, s * 70 - (s > 0 ? 4 : 10), 18, 14); }
  for (const [x, w] of [[-110, 120], [0, 150], [100, 110]]) {
    const billow = Math.sin(t * 2 + x) * 6;
    g.fillStyle = '#efe6d2'; g.beginPath(); g.moveTo(x - 10, -w / 2); g.quadraticCurveTo(x - 40 - billow, 0, x - 10, w / 2); g.lineTo(x + 6, w / 2); g.lineTo(x + 6, -w / 2); g.closePath(); g.fill();
    g.fillStyle = '#3a2614'; g.beginPath(); g.arc(x, 0, 9, 0, 7); g.fill();
  }
  // skull flag on the main mast
  g.fillStyle = '#111'; g.fillRect(-20, -14, 40, 28);
  g.fillStyle = '#eee'; g.beginPath(); g.arc(0, -2, 7, 0, 7); g.fill(); g.fillRect(-4, 4, 8, 4);
}

function drawRobo(g, t, B) {
  // a huge robot head rising out of a dam wall
  g.fillStyle = '#5a626e'; g.fillRect(-60, -190, 120, 380);
  g.fillStyle = '#6e7783'; for (let y = -180; y < 180; y += 40) g.fillRect(-56, y, 112, 34);
  g.fillStyle = '#8a929e'; g.beginPath(); g.roundRect(-150, -110, 260, 220, 40); g.fill();
  g.fillStyle = '#a9b1bc'; g.beginPath(); g.roundRect(-140, -100, 240, 200, 34); g.fill();
  const glow = 0.6 + 0.4 * Math.sin(t * 6);
  g.fillStyle = '#2a2f36'; g.beginPath(); g.roundRect(-135, -60, 60, 120, 18); g.fill(); // visor faces the boat
  g.fillStyle = `rgba(255,${40 + glow * 40},40,${glow})`; g.beginPath(); g.roundRect(-128, -50, 46, 100, 14); g.fill();
  g.fillStyle = '#5a626e'; for (let i = -2; i <= 2; i++) g.fillRect(-60, i * 26 - 6, 50, 12); // vents
  g.strokeStyle = '#5a626e'; g.lineWidth = 6; g.beginPath(); g.moveTo(40, -100); g.lineTo(70, -160); g.stroke();
  g.fillStyle = `rgba(255,60,60,${glow})`; g.beginPath(); g.arc(70, -166, 9, 0, 7); g.fill();
  for (const y of [-80, 80]) { g.fillStyle = '#6e7783'; g.beginPath(); g.arc(60, y, 18, 0, 7); g.fill(); g.fillStyle = '#4a515b'; g.beginPath(); g.arc(60, y, 8, 0, 7); g.fill(); }
}

// health bar across the top of the screen
export function drawBossBar(g, run, W) {
  const B = run.boss;
  if (!B || B.leaving) return;
  const w = Math.min(520, W - 300), x = (W - w) / 2, y = 52;
  g.fillStyle = 'rgba(10,31,46,.82)'; g.beginPath(); g.roundRect(x - 10, y - 4, w + 20, 34, 10); g.fill();
  g.fillStyle = 'rgba(255,255,255,.15)'; g.fillRect(x, y + 16, w, 9);
  const f = Math.max(0, B.hp / B.max);
  g.fillStyle = B.flash > 0 ? '#fff' : '#ff4a5a'; g.fillRect(x, y + 16, w * f, 9);
  g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 1; for (let i = 1; i < B.max; i++) { g.beginPath(); g.moveTo(x + w * i / B.max, y + 16); g.lineTo(x + w * i / B.max, y + 25); g.stroke(); }
  g.fillStyle = '#ffd23a'; g.font = '15px "Lilita One", sans-serif'; g.textAlign = 'center';
  g.fillText(B.dead ? BOSS_KINDS[B.kind].name + ' DEFEATED!' : 'BOSS: ' + BOSS_KINDS[B.kind].name, W / 2, y + 12); g.textAlign = 'left';
}
