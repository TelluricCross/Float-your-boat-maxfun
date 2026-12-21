// Max Fun bosses: one at the start of stage 5 and one at stage 10 (never in a treasure stage).
// A boss hangs in the river just ahead of your boat for the whole stage and takes turns attacking:
//   slam    red rings appear on the water around you; a moment later each one detonates and hurts the blocks inside
//   summon  minions (tentacles, powder-keg rowboats or drones) come at your boat. Each one that touches you hurts the
//           blocks it hits but is destroyed by the crash; cannonballs destroy them from a distance.
// Every minion destroyed knocks off one chunk of the boss's health (cannonballs on the boss itself chip it too).
// Beat it before the stage ends for a big gold bonus; otherwise it gives up when you leave the stage (you survived).
import { S, WORLD } from '../config.js';
import { centerY, halfWidth, topBank, bottomBank } from '../world/river.js';
import { sfx } from '../audio/sound.js';
import { rand } from '../util.js';

export const BOSS_KINDS = {
  kraken:   { name: 'KRAKEN QUEEN', minion: 'tentacle', col: '#7a3fb8' },
  flagship: { name: 'DREAD FLAGSHIP', minion: 'keg', col: '#6b4423' },
  robodam:  { name: 'ROBO DAM', minion: 'drone', col: '#8a929e' },
};
export const BOSS = {
  hp: [6, 9],            // minions to destroy (stage 5, stage 10), plus half a chunk per River+ level
  cd: [3.4, 2.7],        // seconds between attacks
  slamDmg: 30, slamR: 70, slamDelay: 1.4,
  minionHp: 70, minionHit: 20, minionLife: 10,
  shotChunk: 0.12,       // health chunks per cannonball that hits the boss itself
  gold: [250, 500],      // bonus gold for beating it (times River+ gold)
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
  out.push({ x: B.x, y: B.y, r: 130, boss: B });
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
  api.burst(m.x, m.y, m.kind === 'tentacle' ? '#b48cff' : m.kind === 'keg' ? '#8a5a2b' : '#cfd6de', 14, true); api.ring(m.x, m.y);
  if (m.kind === 'keg') { api.burst(m.x, m.y, '#ff9a2e', 12, true); sfx.boom(m.x, m.y); } else sfx.crumble(m.kind === 'drone' ? 'iron' : 'wood', m.x, m.y);
  hooks.minion(m);
  checkDead(run, api, hooks);
}

function checkDead(run, api, hooks) {
  const B = run.boss;
  if (B.dead || B.hp > 0.001) return;
  B.dead = true; B.deadT = 0; B.hp = 0;
  for (const m of B.minions) m.dead = true; B.marks = [];
  for (let i = 0; i < 6; i++) setTimeout(() => { api.burst(B.x + rand(-120, 120), B.y + rand(-90, 90), i % 2 ? '#ff9a2e' : '#ffe27a', 22, true); api.ring(B.x, B.y); sfx.explosion(B.x, B.y, true); }, i * 180);
  api.shake(0.6);
  hooks.defeated(B, Math.round(BOSS.gold[B.big]));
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
    if (B.n++ % 2 === 0) { // slam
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
      api.toast(`${BOSS_KINDS[B.kind].name} sends ${B.kind === 'kraken' ? 'tentacles' : B.kind === 'flagship' ? 'powder kegs' : 'drones'}!`);
    }
  }

  // slam marks: grow, then detonate
  for (const m of B.marks) {
    m.t += dt;
    if (m.t >= BOSS.slamDelay && !m.done) {
      m.done = true;
      B.booms.push({ x: m.x, y: m.y, t: 0 });
      api.burst(m.x, m.y, B.kind === 'robodam' ? '#7ff0ff' : '#bfe6ff', 14, true); api.ring(m.x, m.y);
      if (B.kind === 'flagship') sfx.boom(m.x, m.y); else sfx.splash(m.x, m.y);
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
    const f = m.t / BOSS.slamDelay, pulse = 0.5 + 0.5 * Math.sin(m.t * 18);
    g.fillStyle = `rgba(255,60,40,${0.1 + f * 0.2})`; g.beginPath(); g.arc(m.x, m.y, BOSS.slamR, 0, 7); g.fill();
    g.strokeStyle = `rgba(255,80,60,${0.5 + pulse * 0.4})`; g.lineWidth = 4; g.setLineDash([12, 8]);
    g.beginPath(); g.arc(m.x, m.y, BOSS.slamR, 0, 7); g.stroke(); g.setLineDash([]);
    g.strokeStyle = 'rgba(255,240,200,.8)'; g.lineWidth = 3; g.beginPath(); g.arc(m.x, m.y, BOSS.slamR * f, 0, 7); g.stroke();
    // what's coming down
    if (f > 0.55) {
      const k = (f - 0.55) / 0.45, h = (1 - k) * 260;
      g.save(); g.translate(m.x, m.y - h);
      if (B.kind === 'kraken') { g.fillStyle = '#7a3fb8'; g.beginPath(); g.ellipse(0, 0, 26, 40 + k * 20, 0, 0, 7); g.fill(); g.fillStyle = '#e0b8ff'; for (let i = -2; i <= 2; i++) { g.beginPath(); g.arc(0, i * 12, 5, 0, 7); g.fill(); } }
      else if (B.kind === 'flagship') { g.fillStyle = '#1e1f22'; g.beginPath(); g.arc(0, 0, 14 + k * 8, 0, 7); g.fill(); g.fillStyle = '#ff9a2e'; g.beginPath(); g.arc(-4, -4, 4, 0, 7); g.fill(); }
      else { g.globalAlpha = 0.85; g.fillStyle = '#7ff0ff'; g.fillRect(-8 - k * 8, -400, 16 + k * 16, 400 + h * 0); g.globalAlpha = 1; }
      g.restore();
    }
  }
  for (const bm of B.booms) {
    const k = bm.t / 0.6;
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
  if (m.kind === 'tentacle') {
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
  g.fillStyle = 'rgba(0,20,40,.3)'; g.beginPath(); g.ellipse(14, 24, 190, 120, 0, 0, 7); g.fill();
  if (B.kind === 'kraken') drawKraken(g, t, B);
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
