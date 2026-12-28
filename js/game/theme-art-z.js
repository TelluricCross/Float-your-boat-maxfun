// Art for the rare treasure stages: El Dorado (Inca gold), The Gold Treasury, Golden Otter Grotto, Golden Cat Palace
// and Diamond Mine. No obstacles on these stages: just treasure to look at and coins to grab.
import { POWER } from '../power.js';

const circle = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
const GOLD = ['#fff3b0', '#ffd23a', '#e8a81a', '#b07810'];
const sparkle = (g, x, y, s, t, ph) => { // a little four-pointed twinkle
  const k = s * (0.5 + 0.5 * Math.abs(Math.sin(t * 3 + ph)));
  g.fillStyle = 'rgba(255,255,240,.95)'; g.beginPath(); g.moveTo(x, y - k); g.lineTo(x + k * 0.25, y); g.lineTo(x, y + k); g.lineTo(x - k * 0.25, y); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(x - k, y); g.lineTo(x, y + k * 0.25); g.lineTo(x + k, y); g.lineTo(x, y - k * 0.25); g.closePath(); g.fill();
};
function goldBar(g, x, y, a, s) {
  g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s);
  g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(-14 + 3, -7 + 4, 28, 14);
  g.fillStyle = GOLD[2]; g.fillRect(-14, -7, 28, 14);
  g.fillStyle = GOLD[1]; g.fillRect(-11, -5, 22, 10);
  g.fillStyle = GOLD[0]; g.fillRect(-11, -5, 22, 2.5);
  g.restore();
}
function diamond(g, x, y, s, t, ph, hue = 195) {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = 'rgba(0,30,60,.25)'; g.beginPath(); g.ellipse(3, 5, 14, 10, 0, 0, 7); g.fill();
  const pts = [[0, -14], [12, -4], [7, 12], [-7, 12], [-12, -4]];
  g.fillStyle = `hsl(${hue},90%,82%)`; g.beginPath(); pts.forEach(([px, py]) => g.lineTo(px, py)); g.closePath(); g.fill();
  g.fillStyle = `hsl(${hue},80%,68%)`; g.beginPath(); g.moveTo(0, -14); g.lineTo(12, -4); g.lineTo(0, 2); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(-7, 12); g.lineTo(0, 2); g.lineTo(7, 12); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 1; g.beginPath(); pts.forEach(([px, py]) => { g.moveTo(0, 2); g.lineTo(px, py); }); g.stroke();
  g.restore();
  sparkle(g, x - 4 * s, y - 8 * s, 6 * s, t, ph);
}

/* ---------- bank scenery ---------- */
export const DECOR_Z = {
  incagold(g, x, y, r, c, h, t) { // stepped golden pyramids among the jungle
    if (h > 0.45) {
      const k = r * 1.2;
      g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x - k + 6, y - k + 7, k * 2, k * 2);
      for (let i = 0; i < 4; i++) { const s = k * (1 - i * 0.24); g.fillStyle = GOLD[3 - Math.min(3, i)]; g.fillRect(x - s, y - s, s * 2, s * 2); }
      g.fillStyle = '#7a4a10'; g.fillRect(x - k * 0.12, y - k, k * 0.24, k * 0.5); // stairway
      sparkle(g, x + k * 0.4, y - k * 0.4, 7, t, h * 20);
      return;
    }
    g.fillStyle = 'rgba(0,0,0,.2)'; circle(g, x + 5, y + 6, r);
    g.save(); g.translate(x, y); g.rotate(h * 6);
    for (let i = 0; i < 6; i++) { g.rotate(Math.PI / 3); g.fillStyle = i % 2 ? '#2f7f2a' : '#3f9a3a'; g.beginPath(); g.ellipse(r * 0.55, 0, r * 0.6, r * 0.24, 0, 0, 7); g.fill(); }
    g.restore();
  },
  treasury(g, x, y, r, c, h, t) { // marble columns, stacks of gold bars and big round vault doors
    if (h > 0.7) { // vault door
      const k = r * 1.1;
      g.fillStyle = 'rgba(0,0,0,.3)'; circle(g, x + 5, y + 6, k);
      g.fillStyle = '#8a8f98'; circle(g, x, y, k); g.fillStyle = '#b8bec8'; circle(g, x, y, k * 0.8);
      g.strokeStyle = '#5a5f68'; g.lineWidth = 3; for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + t * 0.3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * k * 0.6, y + Math.sin(a) * k * 0.6); g.stroke(); }
      g.fillStyle = GOLD[1]; circle(g, x, y, k * 0.18);
      return;
    }
    if (h > 0.35) { // a pyramid of gold bars
      for (const [dx, dy] of [[-16, 8], [16, 8], [0, 8], [-8, -4], [8, -4], [0, -16]]) goldBar(g, x + dx, y + dy, 0, 0.75);
      sparkle(g, x + 10, y - 14, 7, t, h * 30);
      return;
    }
    g.fillStyle = 'rgba(0,0,0,.2)'; circle(g, x + 4, y + 5, r * 0.5); // marble column top
    g.fillStyle = '#e8e4dc'; circle(g, x, y, r * 0.5); g.strokeStyle = '#b8b2a6'; g.lineWidth = 1.5;
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.beginPath(); g.moveTo(x + Math.cos(a) * r * 0.2, y + Math.sin(a) * r * 0.2); g.lineTo(x + Math.cos(a) * r * 0.48, y + Math.sin(a) * r * 0.48); g.stroke(); }
  },
  goldotters(g, x, y, r, c, h, t) { // golden reeds and piles of shiny shells
    if (h > 0.6) {
      for (let i = 0; i < 5; i++) { const a = i * 1.26 + h * 9; g.fillStyle = GOLD[i % 3]; g.beginPath(); g.ellipse(x + Math.cos(a) * r * 0.4, y + Math.sin(a) * r * 0.4, 7, 5, a, 0, 7); g.fill(); }
      sparkle(g, x, y - 6, 6, t, h * 40);
      return;
    }
    g.strokeStyle = '#c8a03a'; g.lineWidth = 3; g.lineCap = 'round';
    for (let i = 0; i < 5; i++) { const a = i * 1.26 + h * 5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); g.stroke(); }
  },
  goldcats(g, x, y, r, c, h, t) { // red-and-gold palace roofs and paper lanterns
    if (h > 0.6) { // a little palace roof from above
      const k = r * 1.1;
      g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x - k + 5, y - k * 0.7 + 6, k * 2, k * 1.4);
      g.fillStyle = '#c8342c'; g.fillRect(x - k, y - k * 0.7, k * 2, k * 1.4);
      g.fillStyle = '#e04a3a'; g.fillRect(x - k * 0.8, y - k * 0.5, k * 1.6, k);
      g.fillStyle = GOLD[1]; g.fillRect(x - k, y - 2, k * 2, 4); circle(g, x - k, y - k * 0.7, 4); circle(g, x + k, y - k * 0.7, 4); circle(g, x - k, y + k * 0.7, 4); circle(g, x + k, y + k * 0.7, 4);
      return;
    }
    g.fillStyle = 'rgba(0,0,0,.15)'; circle(g, x + 3, y + 4, 9); // a lantern
    g.fillStyle = '#e8342c'; g.beginPath(); g.ellipse(x, y, 9, 11, 0, 0, 7); g.fill();
    g.fillStyle = GOLD[1]; g.fillRect(x - 5, y - 12, 10, 3); g.fillRect(x - 5, y + 9, 10, 3);
    g.fillStyle = 'rgba(255,220,120,.5)'; circle(g, x, y, 5);
  },
  diamonds(g, x, y, r, c, h, t) { // crystal clusters and mine carts full of gems
    if (h > 0.65) { // mine cart from above, full of gems
      g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x - 16 + 4, y - 11 + 5, 32, 22);
      g.fillStyle = '#5a4a3a'; g.fillRect(x - 16, y - 11, 32, 22);
      for (let i = 0; i < 6; i++) { g.fillStyle = `hsl(${[195, 330, 140, 50, 270, 195][i]},85%,70%)`; circle(g, x - 10 + (i % 3) * 10, y - 4 + Math.floor(i / 3) * 8, 4); }
      sparkle(g, x + 6, y - 6, 6, t, h * 50);
      return;
    }
    g.save(); g.shadowColor = c; g.shadowBlur = POWER.glow() ? 10 : 0;
    for (let i = 0; i < 4; i++) { const a = i * 1.57 + h * 7; g.fillStyle = i % 2 ? '#bfefff' : '#8fd8ff'; g.beginPath(); g.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); g.lineTo(x + Math.cos(a + 1.9) * r * 0.3, y + Math.sin(a + 1.9) * r * 0.3); g.lineTo(x + Math.cos(a - 1.9) * r * 0.3, y + Math.sin(a - 1.9) * r * 0.3); g.closePath(); g.fill(); }
    g.restore();
  },
};
export const EDGE_Z = {
  incagold: ['#ffd23a', 6, [20, 6]], treasury: ['#ffd23a', 5, []], goldotters: ['#ffe08a', 5, [10, 6]],
  goldcats: ['#ffd23a', 6, [14, 8]], diamonds: ['#bfefff', 4, [4, 8]],
};

/* ---------- things floating in the water (they never touch the boat) ---------- */
export function drawTreasureFloat(g, l, t) {
  const bob = Math.sin(t * 2 + l.x * 0.01) * 2;
  l = { ...l, r: l.r * 1.6 }; // treasure is drawn bigger than lily pads
  if (l.skin === 'goldbar') { goldBar(g, l.x, l.y + bob, l.x * 0.01, l.r / 16); sparkle(g, l.x + l.r * 0.5, l.y - l.r * 0.3 + bob, 7, t, l.x); return; }
  if (l.skin === 'diamond') { diamond(g, l.x, l.y + bob, l.r / 16, t, l.x, [195, 330, 140, 270][Math.floor(l.x) % 4]); return; }
  if (l.skin === 'idol') { // a little golden Inca idol face on a floating disc
    const s = l.r / 18;
    g.save(); g.translate(l.x, l.y + bob); g.scale(s, s);
    g.fillStyle = 'rgba(0,0,0,.2)'; circle(g, 3, 4, 17);
    g.fillStyle = GOLD[2]; circle(g, 0, 0, 17); g.fillStyle = GOLD[1]; circle(g, 0, 0, 13);
    g.fillStyle = GOLD[3]; g.fillRect(-7, -5, 5, 3); g.fillRect(2, -5, 5, 3); g.fillRect(-5, 4, 10, 3); // eyes and mouth
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.fillStyle = GOLD[i % 2 ? 1 : 0]; g.beginPath(); g.moveTo(Math.cos(a) * 17, Math.sin(a) * 17); g.lineTo(Math.cos(a + 0.15) * 22, Math.sin(a + 0.15) * 22); g.lineTo(Math.cos(a - 0.15) * 22, Math.sin(a - 0.15) * 22); g.fill(); }
    g.restore();
    sparkle(g, l.x + l.r * 0.6, l.y - l.r * 0.6 + bob, 7, t, l.x);
    return;
  }
  // coin pile (default treasure float)
  for (let i = 0; i < 6; i++) { g.fillStyle = GOLD[i % 3]; circle(g, l.x + Math.cos(i * 1.1) * l.r * 0.4, l.y + Math.sin(i * 1.1) * l.r * 0.4 + bob, l.r * 0.35); }
  sparkle(g, l.x, l.y + bob, 7, t, l.x);
}

// Golden lucky cat (Golden Cat Palace's critter): sitting on a floating cushion, one paw waving
export function drawGoldCat(g, c, t) {
  const s = c.size, wave = Math.sin(t * 5 + c.bob) * 0.5;
  g.save(); g.translate(c.x, c.y + Math.sin(c.bob * 1.5) * 2); g.scale(s, s);
  g.fillStyle = 'rgba(0,40,60,.2)'; g.beginPath(); g.ellipse(3, 5, 20, 15, 0, 0, 7); g.fill();
  g.fillStyle = '#c8342c'; g.beginPath(); g.roundRect(-18, -14, 36, 28, 6); g.fill(); // cushion
  g.fillStyle = GOLD[1]; for (const [x, y] of [[-18, -14], [18, -14], [-18, 14], [18, 14]]) circle(g, x, y, 3);
  g.fillStyle = GOLD[2]; g.beginPath(); g.ellipse(0, 3, 13, 11, 0, 0, 7); g.fill();              // body
  g.fillStyle = GOLD[1]; circle(g, 0, -8, 10);                                                    // head
  g.beginPath(); g.moveTo(-9, -13); g.lineTo(-6, -22); g.lineTo(-1, -15); g.fill(); g.beginPath(); g.moveTo(9, -13); g.lineTo(6, -22); g.lineTo(1, -15); g.fill();
  g.fillStyle = '#ff8fa8'; g.beginPath(); g.moveTo(-7, -15); g.lineTo(-5.5, -19.5); g.lineTo(-3, -15.5); g.fill(); g.beginPath(); g.moveTo(7, -15); g.lineTo(5.5, -19.5); g.lineTo(3, -15.5); g.fill();
  g.strokeStyle = '#3a2410'; g.lineWidth = 1.4; g.beginPath(); g.arc(-4, -9, 2, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); g.beginPath(); g.arc(4, -9, 2, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); // happy closed eyes
  g.fillStyle = '#c8342c'; g.fillRect(-7, -1.5, 14, 2.5); g.fillStyle = GOLD[0]; circle(g, 0, 1.5, 2.5); // collar and bell
  g.save(); g.translate(9, -6); g.rotate(-0.4 + wave); g.fillStyle = GOLD[1]; g.beginPath(); g.ellipse(0, -6, 3.5, 7, 0, 0, 7); g.fill(); g.restore(); // waving paw
  g.fillStyle = GOLD[0]; g.beginPath(); g.ellipse(-4, -12, 3, 1.5, -0.5, 0, 7); g.fill(); // shine
  g.restore();
  sparkle(g, c.x + 12 * s, c.y - 18 * s, 8, t, c.bob);
}

// Golden sparkles drifting over the water on every treasure stage (screen space)
export function drawTreasureOverlay(g, run, W, H) {
  const n = POWER.particles() < 1 ? 12 : 30;
  for (let i = 0; i < n; i++) {
    const x = ((i * 137.5 + run.t * 20) % (W + 40)) - 20, y = ((i * 89.3 + Math.sin(run.t * 0.7 + i) * 30) % H + H) % H;
    sparkle(g, x, y, 4 + (i % 3) * 2, run.t, i);
  }
}

/* ---------- WINNER! celebration (screen space): confetti, trophies, diamonds and fireworks ---------- */
function trophy(g, x, y, s, a) {
  g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s);
  g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(3, 26, 16, 5, 0, 0, 7); g.fill();
  g.fillStyle = GOLD[2]; g.fillRect(-12, 16, 24, 7); g.fillRect(-4, 6, 8, 11);                 // base and stem
  g.fillStyle = GOLD[1]; g.beginPath(); g.moveTo(-16, -18); g.lineTo(16, -18); g.quadraticCurveTo(15, 6, 0, 8); g.quadraticCurveTo(-15, 6, -16, -18); g.fill(); // cup
  g.strokeStyle = GOLD[2]; g.lineWidth = 4; g.beginPath(); g.arc(-17, -9, 7, Math.PI * 0.5, Math.PI * 1.5); g.stroke(); g.beginPath(); g.arc(17, -9, 7, -Math.PI * 0.5, Math.PI * 0.5); g.stroke(); // handles
  g.fillStyle = GOLD[0]; g.fillRect(-11, -16, 5, 18);                                             // shine
  g.fillStyle = '#c8342c'; g.beginPath(); for (let i = 0; i < 10; i++) { const r2 = i % 2 ? 2.5 : 6, an = i * Math.PI / 5 - Math.PI / 2; g.lineTo(Math.cos(an) * r2, -6 + Math.sin(an) * r2); } g.fill(); // star
  g.restore();
}
const CONFETTI = ['#ff4a6a', '#ffd23a', '#3ac8ff', '#7aff6a', '#c87aff', '#ff8a2a', '#ffffff'];
const FIRE = [[255, 80, 90], [255, 210, 60], [80, 200, 255], [140, 255, 120], [200, 120, 255], [255, 255, 255]];
// Sparks, flashes and trophies are painted once, then stamped: a finish can have hundreds of them in the air
const stamps = {}, stamp = (id, w, h, paint) => stamps[id] || (stamps[id] = (() => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.translate(w / 2, h / 2); paint(g); return c; })());
const spark = col => stamp('s' + col, 16, 16, g => { g.fillStyle = `rgb(${col})`; g.beginPath(); g.arc(0, 0, 7.8, 0, 7); g.fill(); }), flash = col => stamp('f' + col, 180, 180, g => { const q = g.createRadialGradient(0, 0, 0, 0, 0, 90); q.addColorStop(0, `rgba(${col},1)`); q.addColorStop(1, `rgba(${col},0)`); g.fillStyle = q; g.fillRect(-90, -90, 180, 180); }), cup = () => stamp('cup', 192, 192, g => { g.scale(3, 3); trophy(g, 0, 0, 1, 0); });
// opts.fireworksOnly: just rockets (the CRAZY STAGE! banner), opts.spawn = false lets the last sparks finish
export function drawWinParty(g, run, W, H, onPop, opts = {}) {
  const P = run.party || (run.party = []);
  const dt = Math.min(0.05, Math.max(0, run.t - (run.partyT ?? run.t))); run.partyT = run.t;
  const busy = POWER.particles();
  // spawn
  const fw = !!opts.fireworksOnly, spawn = opts.spawn !== false;
  if (spawn && fw && Math.random() < dt * 3.2) P.push({ k: 'r', x: W * (0.12 + Math.random() * 0.76), y: H + 10, vy: -(H * 1.1 + Math.random() * H * 0.4), fuse: 0.6 + Math.random() * 0.35, col: FIRE[Math.floor(Math.random() * FIRE.length)].join(',') });
  if (spawn && !fw && Math.random() < dt * 60 * busy) P.push({ k: 'c', x: Math.random() * W, y: -10, vx: (Math.random() - 0.5) * 80, vy: 120 + Math.random() * 120, a: Math.random() * 6, va: (Math.random() - 0.5) * 12, c: CONFETTI[Math.floor(Math.random() * CONFETTI.length)], w: 6 + Math.random() * 6 });
  if (spawn && !fw && Math.random() < dt * 1.6) { const left = Math.random() < 0.5; P.push({ k: Math.random() < 0.5 ? 't' : 'd', x: left ? -40 : W + 40, y: H * (0.3 + Math.random() * 0.5), vx: (left ? 1 : -1) * (220 + Math.random() * 160), vy: -260 - Math.random() * 160, a: 0, va: (Math.random() - 0.5) * 4, s: 0.9 + Math.random() * 0.8, hue: [195, 330, 140, 270][Math.floor(Math.random() * 4)] }); }
  if (spawn && !fw && Math.random() < dt * 1.3) P.push({ k: 'r', x: W * (0.1 + Math.random() * 0.8), y: H + 10, vy: -(H * 1.1 + Math.random() * H * 0.4), fuse: 0.75 + Math.random() * 0.35, col: FIRE[Math.floor(Math.random() * FIRE.length)] });
  // move and draw
  for (const p of P) {
    p.t = (p.t || 0) + dt;
    if (p.k === 'c') { p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.va * dt; { const c = Math.cos(p.a) * p.w / 2, s = Math.sin(p.a) * p.w / 2; g.fillStyle = p.c; g.beginPath(); g.moveTo(p.x - c + s / 2, p.y - s - c / 2); g.lineTo(p.x + c + s / 2, p.y + s - c / 2); g.lineTo(p.x + c - s / 2, p.y + s + c / 2); g.lineTo(p.x - c - s / 2, p.y - s + c / 2); g.fill(); } if (p.y > H + 20) p.gone = true; }
    else if (p.k === 't' || p.k === 'd') { p.vy += 380 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.va * dt; if (p.k === 't') { g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.drawImage(cup(), -32 * p.s, -32 * p.s, 64 * p.s, 64 * p.s); g.restore(); } else diamond(g, p.x, p.y, p.s * 1.4, run.t, p.x, p.hue); if (p.x < -80 || p.x > W + 80 || p.y > H + 80) p.gone = true; }
    else if (p.k === 'r') { // rocket climbing, then it bursts
      p.y += p.vy * dt; p.vy *= 1 - dt * 1.2;
      g.fillStyle = `rgba(${p.col},1)`; g.beginPath(); g.arc(p.x, p.y, 3, 0, 7); g.fill();
      g.fillStyle = 'rgba(255,220,150,.5)'; for (let i = 1; i < 5; i++) { g.beginPath(); g.arc(p.x + (Math.random() - 0.5) * 3, p.y + i * 8, 2.5 - i * 0.4, 0, 7); g.fill(); }
      if (p.t >= p.fuse) {
        p.gone = true; onPop && onPop();
        const n = Math.round(46 * busy);
        for (let i = 0; i < n; i++) { const an = i / n * Math.PI * 2, sp = 140 + Math.random() * 120; P.push({ k: 's', x: p.x, y: p.y, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp, life: 1.3 + Math.random() * 0.5, col: p.col }); }
        P.push({ k: 'f', x: p.x, y: p.y, life: 0.25, col: p.col }); // flash
      }
    } else if (p.k === 's') { // a spark from a burst: slows, falls and fades
      p.vx *= 1 - dt * 1.6; p.vy = p.vy * (1 - dt * 1.6) + 90 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt;
      g.globalAlpha = Math.max(0, Math.min(1, p.life)); g.drawImage(spark(p.col), p.x - 2.7, p.y - 2.7, 5.4, 5.4); g.globalAlpha = 1;
      if (p.life <= 0) p.gone = true;
    } else if (p.k === 'f') {
      p.life -= dt; g.globalAlpha = Math.max(0, Math.min(1, p.life * 2.4)); g.drawImage(flash(p.col), p.x - 90, p.y - 90); g.globalAlpha = 1; if (p.life <= 0) p.gone = true;
    }
  }
  run.party = P.filter(p => !p.gone);
}
