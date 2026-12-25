// Drawings for the newer stages' characters and the tunnels between stages.
const circle = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
import { drawSuperVillain, drawShadowOrb } from './villain-art.js';
import { drawBankerX, drawBallX, drawTurret, drawDuckCritter, drawBubble } from './theme-art-x.js';
import { drawBee, drawServerTowers } from './theme-art-y.js';
import { drawTreasureFloat, drawGoldCat } from './theme-art-z.js';
import { drawCrewTube } from './candy.js';
import { drawGnomeCritter } from './gnome-art.js';
import { CHILL_ART } from './tricks-art.js';
import { wear } from './creature-art.js';
import { skin } from './mobshade.js';

/* ---------- Gridiron Rapids ---------- */
// Quarterback (or elf) on the bank, seen from above: helmet, shoulder pads, throwing arm
export function drawThrower(g, c, t) {
  if (['penguin', 'monkey', 'ninja', 'cowboy'].includes(c.kind)) return drawBankerX(g, c, t);
  g.save(); g.translate(c.x, c.y);
  g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(4, 5, 16, 11, 0, 0, 7); g.fill();
  g.rotate(c.aim);
  if (c.kind === 'elf') {
    const sway = Math.sin(c.phase) * 0.2;
    g.fillStyle = '#1f8a4c'; g.beginPath(); g.ellipse(0, 0, 9, 12, 0, 0, 7); g.fill();         // tunic
    g.fillStyle = '#c8342c'; g.fillRect(-2, -12, 4, 24);                                      // belt
    // arm with a present, swinging up when throwing
    g.save(); g.rotate(-0.6 + c.arm * 1.4 + sway);
    g.fillStyle = '#f2c9a0'; g.fillRect(4, -2, 12, 4);
    if (c.arm < 0.4) { g.fillStyle = c.color; g.fillRect(14, -6, 10, 10); g.fillStyle = '#ffd84a'; g.fillRect(18, -6, 2, 10); }
    g.restore();
    g.fillStyle = '#f2c9a0'; circle(g, 0, 0, 6);                                              // head
    g.fillStyle = '#1f8a4c'; g.beginPath(); g.moveTo(-6, -4); g.lineTo(-16, -1); g.lineTo(-6, 4); g.fill(); // pointy hat
    g.fillStyle = '#ffffff'; circle(g, -16, -1, 2.2);
    g.fillStyle = '#f2c9a0'; g.beginPath(); g.moveTo(0, -6); g.lineTo(3, -10); g.lineTo(2, -5); g.fill(); g.beginPath(); g.moveTo(0, 6); g.lineTo(3, 10); g.lineTo(2, 5); g.fill(); // ears
    g.restore();
    return;
  }
  const jersey = '#1d4f9e';
  g.fillStyle = jersey; g.beginPath(); g.ellipse(0, 0, 10, 16, 0, 0, 7); g.fill();            // shoulder pads
  g.fillStyle = '#ffffff'; g.font = 'bold 9px Nunito, sans-serif'; g.textAlign = 'center'; g.save(); g.rotate(Math.PI / 2); g.fillText('12', 0, 3); g.restore();
  g.save(); g.rotate(-0.9 + c.arm * 1.8);                                                      // throwing arm
  g.fillStyle = jersey; g.fillRect(4, 8, 14, 5);
  if (c.arm < 0.3) { g.fillStyle = '#8a4a1f'; g.beginPath(); g.ellipse(20, 10, 6, 3.5, 0, 0, 7); g.fill(); }
  g.restore();
  g.fillStyle = '#c0c6cc'; circle(g, 0, 0, 8);                                                 // helmet
  g.fillStyle = jersey; g.fillRect(-1.5, -8, 3, 16);                                           // stripe
  g.strokeStyle = '#5a5f66'; g.lineWidth = 2; g.beginPath(); g.arc(3, 0, 7, -1, 1); g.stroke(); // face mask
  g.restore();
  g.textAlign = 'left';
}

export function drawFootball(g, b, t) {
  if (['penguin', 'monkey', 'ninja', 'cowboy'].includes(b.skin)) return drawBallX(g, b, t);
  g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.ellipse(b.x + 6, b.y + 12, 9, 4, 0, 0, 7); g.fill();
  g.save(); g.translate(b.x, b.y - 10); g.rotate(Math.atan2(b.vy, b.vx));
  g.fillStyle = '#8a4a1f'; g.beginPath(); g.ellipse(0, 0, 12, 7, 0, 0, 7); g.fill();
  g.strokeStyle = '#ffffff'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-4, 0); g.lineTo(4, 0); g.stroke();
  for (let i = -3; i <= 3; i += 2) { g.beginPath(); g.moveTo(i, -1.8); g.lineTo(i, 1.8); g.stroke(); }
  g.strokeStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.moveTo(-18, 0); g.lineTo(-26, 0); g.moveTo(-17, 4); g.lineTo(-23, 5); g.stroke(); // speed lines
  g.restore();
}

/* ---------- Jingle Bay ---------- */
// A sleigh pulled by two reindeer, flying across (seen from above, with a shadow on the water)
export function drawReindeer(g, d, t) {
  if (d.skin === 'bee') return drawBee(g, d, t);
  const dir = d.dir, bob = Math.sin(d.bob) * 3, K = 2.65; // drawn 2.65x bigger around its position
  g.save(); g.translate(d.x, d.y); g.scale(K, K); g.translate(-d.x, -d.y);
  g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.ellipse(d.x + 30, d.y + 90, 60, 18, 0, 0, 7); g.fill();
  g.save(); g.translate(d.x, d.y - 40 + bob); g.rotate(dir > 0 ? Math.PI / 2 : -Math.PI / 2);
  // sleigh
  g.fillStyle = '#b02a2a'; g.beginPath(); g.roundRect(-70, -16, 34, 32, 8); g.fill();
  g.strokeStyle = '#ffd84a'; g.lineWidth = 3; g.beginPath(); g.moveTo(-72, -18); g.lineTo(-30, -18); g.moveTo(-72, 18); g.lineTo(-30, 18); g.stroke();
  skin(g, 'wood', -52, 0, 26, 24, 40);
  g.fillStyle = '#7a4a1f'; g.fillRect(-64, -10, 18, 20);                 // sack
  g.fillStyle = '#c8342c'; circle(g, -46, 0, 8); g.fillStyle = '#ffffff'; circle(g, -46, 0, 3); // driver's hat
  // harness
  g.strokeStyle = '#5a3a1a'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-36, -8); g.lineTo(0, -10); g.moveTo(-36, 8); g.lineTo(0, 10); g.stroke();
  // two reindeer
  for (const [ox, oy] of [[6, -10], [6, 10], [34, -10], [34, 10]].slice(0, 4)) {
    if (ox === 34 && oy === 10) continue;
    const leg = Math.sin(d.bob * 2 + ox) * 3;
    g.fillStyle = '#8a5a2b'; g.beginPath(); g.ellipse(ox, oy, 11, 6, 0, 0, 7); g.fill();
    g.fillStyle = '#6b4423'; g.fillRect(ox - 8, oy - 7 + leg, 3, 3); g.fillRect(ox + 5, oy + 4 - leg, 3, 3);
    g.fillStyle = '#8a5a2b'; circle(g, ox + 12, oy, 4.5);
    g.strokeStyle = '#d9c39a'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(ox + 11, oy - 3); g.lineTo(ox + 8, oy - 8); g.lineTo(ox + 5, oy - 9); g.moveTo(ox + 11, oy + 3); g.lineTo(ox + 8, oy + 8); g.lineTo(ox + 5, oy + 9); g.stroke();
    skin(g, 'fur', ox + 2, oy, 16, 8, 24);
    g.fillStyle = ox === 34 ? '#ff2a2a' : '#2a1a10'; circle(g, ox + 16, oy, ox === 34 ? 2.6 : 1.4); // a red nose up front
  }
  g.restore();
  g.restore();
}

/* ---------- Doom Lagoon ---------- */
// The supervillain: masked, monocled, caped, on a hovering doom-chair
export function drawVillain(g, v, t) {
  if (v.skin) return drawSuperVillain(g, v, t);
  const bob = Math.sin(v.bob * 2) * 4, x = v.x, y = v.y - 80 + bob;
  g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(v.x + 16, v.y + 24, 44, 15, 0, 0, 7); g.fill();
  // hover chair
  g.fillStyle = '#4a4f5a'; g.beginPath(); g.ellipse(x, y + 10, 44, 16, 0, 0, 7); g.fill();
  g.fillStyle = '#6a707c'; g.beginPath(); g.ellipse(x, y + 6, 38, 12, 0, 0, 7); g.fill();
  skin(g, 'metal', x, y + 10, 44, 17, 50);
  g.fillStyle = `rgba(255,61,240,${0.5 + Math.sin(t * 8) * 0.3})`; for (const ox of [-28, 0, 28]) circle(g, x + ox, y + 16, 4);
  // cape
  g.fillStyle = '#6b1a8f'; g.beginPath(); g.moveTo(x - 14, y - 18); g.quadraticCurveTo(x - 32 + Math.sin(t * 3) * 4, y + 6, x - 22, y + 10); g.lineTo(x + 22, y + 10); g.quadraticCurveTo(x + 32 + Math.sin(t * 3 + 1) * 4, y + 6, x + 14, y - 18); g.closePath(); g.fill();
  g.fillStyle = '#c8342c'; g.beginPath(); g.moveTo(x - 10, y - 14); g.lineTo(x + 10, y - 14); g.lineTo(x + 16, y + 4); g.lineTo(x - 16, y + 4); g.fill();
  // head: dark mask with a monocle, and a pointed collar
  g.fillStyle = '#6b1a8f'; g.beginPath(); g.moveTo(x - 14, y - 16); g.lineTo(x - 20, y - 30); g.lineTo(x - 6, y - 20); g.moveTo(x + 14, y - 16); g.lineTo(x + 20, y - 30); g.lineTo(x + 6, y - 20); g.fill();
  g.fillStyle = '#e8c6a0'; circle(g, x, y - 24, 10);
  g.fillStyle = '#2a2238'; g.fillRect(x - 10, y - 28, 20, 6);
  g.fillStyle = '#ffffff'; circle(g, x - 4, y - 25, 2); g.strokeStyle = '#d4a52a'; g.lineWidth = 1.5; g.beginPath(); g.arc(x + 4, y - 25, 3.2, 0, 7); g.stroke();
  g.strokeStyle = '#2a2238'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x - 4, y - 18); g.quadraticCurveTo(x, y - 15, x + 4, y - 18); g.stroke(); // evil grin
  if (v.cool < 0.4 && v.state === 'hunt') { g.fillStyle = '#ffd84a'; g.font = '14px "Lilita One", sans-serif'; g.textAlign = 'center'; g.fillText('MWAHAHA!', x, y - 44); g.textAlign = 'left'; }
}

export function drawMissile(g, m, t) {
  if (m.skin === 'shade') return drawShadowOrb(g, m, t);
  for (let i = 0; i < m.trail.length; i++) {
    const p = m.trail[i], f = i / m.trail.length;
    g.fillStyle = `rgba(200,200,210,${f * 0.45})`; circle(g, p.x, p.y, 3 + (1 - f) * 7);
  }
  g.save(); g.translate(m.x, m.y); g.rotate(m.a);
  g.fillStyle = '#ffb347'; g.beginPath(); g.moveTo(-10, -3); g.lineTo(-18 - Math.random() * 6, 0); g.lineTo(-10, 3); g.fill();
  g.fillStyle = '#d8dde3'; g.beginPath(); g.roundRect(-10, -4, 18, 8, 3); g.fill();
  g.fillStyle = '#c8342c'; g.beginPath(); g.moveTo(8, -4); g.lineTo(14, 0); g.lineTo(8, 4); g.fill();
  g.fillStyle = '#6b1a8f'; g.beginPath(); g.moveTo(-8, -4); g.lineTo(-12, -9); g.lineTo(-4, -4); g.moveTo(-8, 4); g.lineTo(-12, 9); g.lineTo(-4, 4); g.fill();
  g.restore();
}

/* ---------- Cat Chaos ---------- */
// A cat sitting on the bank; its eyes glow red while charging a laser
export function drawLaserCat(g, c, t) {
  if (c.kind === 'turret') return drawTurret(g, c, t);
  // a big cat paddling in the river: ripples around it, lower half under the water
  const k = c.k || 1, bob = Math.sin(c.phase * 2.2) * 1.5;
  g.save(); g.translate(c.x, c.y + bob);
  for (let i = 0; i < 2; i++) { // ripples
    const f = (c.phase * 0.6 + i * 0.5) % 1;
    g.strokeStyle = `rgba(255,255,255,${0.45 * (1 - f)})`; g.lineWidth = 2;
    g.beginPath(); g.ellipse(0, 6 * k, (16 + f * 18) * k, (8 + f * 9) * k, 0, 0, 7); g.stroke();
  }
  g.scale(k, k);
  const fur = c.side < 0 ? '#9a9a9a' : '#3a3a3a';
  g.fillStyle = fur; g.beginPath(); g.ellipse(0, 4, 15, 13, 0, 0, 7); g.fill();               // body
  g.strokeStyle = fur; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(10, 10); g.quadraticCurveTo(24, 14 + Math.sin(c.phase * 3) * 4, 22, 2); g.stroke(); // tail
  g.fillStyle = 'rgba(40,140,190,.55)'; g.beginPath(); g.ellipse(0, 11, 27, 9, 0, 0, 7); g.fill(); // water line over the body
  g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(-15, 6.5, 30, 1.5);
  g.fillStyle = fur; circle(g, 0, -10, 11);                                                     // head
  g.beginPath(); g.moveTo(-10, -14); g.lineTo(-8, -26); g.lineTo(-2, -18); g.fill(); g.beginPath(); g.moveTo(10, -14); g.lineTo(8, -26); g.lineTo(2, -18); g.fill();
  const glow = c.state === 'charge' ? Math.min(1, c.t / 1.1) : c.state === 'fire' ? 1 : 0;
  g.fillStyle = glow ? `rgb(255,${Math.round(220 - glow * 200)},${Math.round(80 - glow * 60)})` : '#ffe75a';
  circle(g, -4, -11, 2.6 + glow * 1.5); circle(g, 4, -11, 2.6 + glow * 1.5);
  if (glow) { g.fillStyle = `rgba(255,40,90,${glow * 0.35})`; circle(g, 0, -11, 14 * glow); }
  g.fillStyle = '#ff8fa8'; circle(g, 0, -6, 1.6);
  g.restore();
}

// The laser: a thin wobbly aiming line while charging, a thick bright beam when firing
export function drawLaser(g, c, t, rgb = '255,40,90') {
  if (!c.ex) return;
  const sx = c.x, sy = c.y - (c.eye ?? (rgb === '255,40,90' ? 11 : 0)); // from the cat's eyes
  if (c.state === 'charge') {
    g.strokeStyle = `rgba(${rgb},${0.25 + 0.3 * Math.sin(t * 30)})`; g.lineWidth = 2; g.setLineDash([10, 8]);
    g.beginPath(); g.moveTo(sx, sy); g.lineTo(c.ex, c.ey); g.stroke(); g.setLineDash([]);
    return;
  }
  for (const [w, col] of [[26, `rgba(${rgb},.25)`], [11, `rgba(${rgb},.8)`], [4, '#ffffff']]) {
    g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(sx, sy); g.lineTo(c.ex, c.ey); g.stroke();
  }
}

// Jetpack kitty: an orange tabby with a little silver jetpack, leaving a trail of sparkly stars
export function drawKitty(g, k, t) {
  const dir = k.dir;
  for (let i = 1; i <= 6; i++) { // sparkle trail
    const tx = k.x - i * 16 * 0.35, ty = k.y - dir * i * 16, s = 5 - i * 0.6;
    g.fillStyle = i % 2 ? '#fff6a0' : '#ffffff'; g.globalAlpha = 1 - i / 7;
    g.beginPath(); for (let j = 0; j < 10; j++) { const a = j * Math.PI / 5 + t * 4, r = j % 2 ? s * 0.45 : s; g.lineTo(tx + Math.cos(a) * r, ty + Math.sin(a) * r); } g.fill();
  }
  g.globalAlpha = 1;
  g.fillStyle = 'rgba(0,0,0,.15)'; g.beginPath(); g.ellipse(k.x + 20, k.y + 60, 18, 7, 0, 0, 7); g.fill();
  g.save(); g.translate(k.x, k.y - 30); g.rotate(dir > 0 ? Math.PI / 2 : -Math.PI / 2);
  g.fillStyle = '#ffb347'; g.beginPath(); g.moveTo(-22, -4); g.lineTo(-30 - Math.random() * 8, 0); g.lineTo(-22, 4); g.fill(); // jet flame
  g.fillStyle = '#b8c0c8'; g.beginPath(); g.roundRect(-22, -7, 12, 14, 3); g.fill();          // jetpack
  g.fillStyle = '#f29a3a'; g.beginPath(); g.ellipse(-2, 0, 14, 9, 0, 0, 7); g.fill();          // body
  g.strokeStyle = '#c8701a'; g.lineWidth = 2; for (const ox of [-6, -1, 4]) { g.beginPath(); g.moveTo(ox, -8); g.lineTo(ox, 8); g.stroke(); }
  g.fillStyle = '#f29a3a'; circle(g, 14, 0, 8);                                                // head
  g.beginPath(); g.moveTo(14, -7); g.lineTo(20, -12); g.lineTo(19, -4); g.fill(); g.beginPath(); g.moveTo(14, 7); g.lineTo(20, 12); g.lineTo(19, 4); g.fill();
  g.fillStyle = '#2a2a2a'; circle(g, 17, -3, 1.6); circle(g, 17, 3, 1.6);
  g.fillStyle = '#ffffff'; g.fillRect(9, -1.5, 3, 3);
  g.strokeStyle = '#f29a3a'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(-14, 0); g.quadraticCurveTo(-20, 10 + Math.sin(k.phase) * 4, -26, 8); g.stroke(); // tail
  skin(g, 'fur', 4, 0, 20, 14, 30);
  g.restore();
}

/* ---------- Thunder Falls ---------- */
// The drop: white water pouring over the edge, darker lower water and mist below
export function drawFall(g, f, t, topBank, bottomBank) {
  const x = f.x;
  g.fillStyle = 'rgba(0,30,60,.22)'; g.fillRect(x, topBank(x) - 200, 700, bottomBank(x) - topBank(x) + 400); // lower river is in shadow
  const gr = g.createLinearGradient(x - 40, 0, x + 70, 0);
  gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.35, 'rgba(255,255,255,.95)'); gr.addColorStop(0.7, 'rgba(220,240,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(x - 40, topBank(x) - 30, 110, bottomBank(x) - topBank(x) + 60);
  g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 3; // pouring streaks
  for (let y = topBank(x); y < bottomBank(x); y += 22) {
    const o = ((t * 220 + y * 3) % 60);
    g.beginPath(); g.moveTo(x + o * 0.5, y); g.lineTo(x + 10 + o, y + 4); g.stroke();
  }
  for (let i = 0; i < 14; i++) { // mist
    const my = topBank(x) + (bottomBank(x) - topBank(x)) * ((i * 0.13 + f.mist) % 1), mx = x + 80 + Math.sin(t * 1.5 + i) * 30 + (i % 3) * 40;
    g.fillStyle = 'rgba(255,255,255,.18)'; circle(g, mx, my, 22 + (i % 4) * 8);
  }
}

/* ---------- tunnels between stages ---------- */
// Dark rock overhead from a to b (px), fading in and out at the ends, with lanterns along the walls,
// stone archways at each end, and a pool of light around the boat.
export function drawTunnel(g, a, b, view, VW, VH, boat, t, topBank, bottomBank) {
  const F = 280, y0 = view.y - 60, h = VH + 120, dark = 'rgba(14,10,8,';
  // fade in
  let gr = g.createLinearGradient(a, 0, a + F, 0); gr.addColorStop(0, dark + '0)'); gr.addColorStop(1, dark + '.88)');
  g.fillStyle = gr; g.fillRect(a, y0, F, h);
  // fade out
  gr = g.createLinearGradient(b - F, 0, b, 0); gr.addColorStop(0, dark + '.88)'); gr.addColorStop(1, dark + '0)');
  g.fillStyle = gr; g.fillRect(b - F, y0, F, h);
  // the middle, with light around the boat
  const bx = boat.blocks.length ? boat.x : view.x + VW / 2, by = boat.blocks.length ? boat.y : view.y + VH / 2;
  gr = g.createRadialGradient(bx, by, 60, bx, by, 380);
  gr.addColorStop(0, dark + '.15)'); gr.addColorStop(0.5, dark + '.6)'); gr.addColorStop(1, dark + '.9)');
  g.fillStyle = gr; g.fillRect(a + F, y0, b - a - 2 * F, h);
  // lanterns on both walls
  for (let x = Math.ceil((a + F) / 300) * 300; x < b - F; x += 300) for (const side of [-1, 1]) {
    const y = side < 0 ? topBank(x) - 18 : bottomBank(x) + 18, fl = 0.8 + Math.sin(t * 9 + x) * 0.1;
    const lg = g.createRadialGradient(x, y, 2, x, y, 90);
    lg.addColorStop(0, `rgba(255,190,90,${0.55 * fl})`); lg.addColorStop(1, 'rgba(255,190,90,0)');
    g.fillStyle = lg; circle(g, x, y, 90);
    g.fillStyle = '#ffd27a'; circle(g, x, y, 5);
  }
  // stone archways
  for (const ax of [a + F * 0.55, b - F * 0.55]) {
    g.fillStyle = 'rgba(70,60,52,.9)';
    g.fillRect(ax - 22, y0, 44, topBank(ax) - y0 - 6); g.fillRect(ax - 22, bottomBank(ax) + 6, 44, y0 + h - bottomBank(ax));
    g.strokeStyle = 'rgba(40,32,26,.9)'; g.lineWidth = 2;
    for (let y = y0; y < y0 + h; y += 26) { g.beginPath(); g.moveTo(ax - 22, y); g.lineTo(ax + 22, y); g.stroke(); }
    g.fillStyle = 'rgba(70,60,52,.45)'; g.fillRect(ax - 22, topBank(ax) - 6, 44, bottomBank(ax) - topBank(ax) + 12); // the arch overhead
  }
  // a sign at the entrance
  const sx = a + F * 0.55, sy = topBank(sx) - 70;
  g.fillStyle = '#6b4423'; g.fillRect(sx - 4, sy, 8, 50);
  g.fillStyle = '#c99a5a'; g.beginPath(); g.roundRect(sx - 70, sy - 30, 140, 34, 6); g.fill();
  g.fillStyle = '#3b2412'; g.font = '16px "Lilita One", sans-serif'; g.textAlign = 'center'; g.fillText('NEXT STAGE: ???', sx, sy - 7); g.textAlign = 'left';
}

/* ---------- Robo Canal ---------- */
// The giant robot, seen from above as it wades: two legs in the water, a boxy body, arms, a head with a glowing visor
export function drawRobot(g, r, t) {
  const k = 3, walk = Math.sin(r.step * 3) * 8, stomp = r.stompT ? r.stompT / 0.3 : 0;
  g.save(); g.translate(r.x, r.y);
  g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(26, 30, 70 * k * 0.6, 40 * k * 0.6, 0, 0, 7); g.fill();
  g.scale(k, k);
  // legs (with ripples where they meet the water)
  for (const [ly, ph] of [[-16, 1], [16, -1]]) {
    const lx = walk * ph;
    g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(lx, ly, 14 + (stomp && ph > 0 ? 8 : 0), 9, 0, 0, 7); g.stroke();
    g.fillStyle = '#5a6672'; g.fillRect(lx - 8, ly - 7, 16, 14);
    g.fillStyle = '#ffb000'; g.fillRect(lx - 8, ly - 2, 16, 3);
  }
  // body
  g.fillStyle = '#7d8a96'; g.beginPath(); g.roundRect(-22, -24, 40, 48, 6); g.fill();
  g.fillStyle = '#5a6672'; g.fillRect(-16, -18, 28, 36);
  g.fillStyle = `rgba(61,240,255,${0.5 + Math.sin(t * 4) * 0.3})`; g.beginPath(); g.arc(-2, 0, 6, 0, 7); g.fill(); // reactor
  // arms
  for (const ay of [-30, 30]) {
    g.fillStyle = '#6a7682'; g.beginPath(); g.roundRect(-14, ay - 6, 30, 12, 4); g.fill();
    g.fillStyle = '#3a444e'; g.beginPath(); g.arc(18, ay, 7, 0, 7); g.fill();
  }
  // head
  g.fillStyle = '#9aa6b2'; g.beginPath(); g.roundRect(-6, -9, 16, 18, 4); g.fill();
  const glow = r.beam ? (r.beam.state === 'fire' ? 1 : r.beam.t) : 0.3;
  g.fillStyle = `rgba(61,240,255,${0.5 + glow * 0.5})`; g.fillRect(4, -6, 4, 12);
  g.strokeStyle = '#3a444e'; g.lineWidth = 2; g.beginPath(); g.moveTo(-4, -9); g.lineTo(-8, -15); g.stroke();
  g.fillStyle = '#ff3a3a'; g.beginPath(); g.arc(-8, -15, 2, 0, 7); g.fill();
  skin(g, 'metal', 0, 0, 34, 42, 40);
  g.restore();
}

// Shockwave from a stomp: a ring spreading across the water
export function drawWave(g, v) {
  const f = v.r / 440;
  g.strokeStyle = `rgba(200,250,255,${0.8 * (1 - f)})`; g.lineWidth = 10 * (1 - f) + 3;
  g.beginPath(); g.arc(v.x, v.y, v.r, 0, 7); g.stroke();
  g.strokeStyle = `rgba(61,240,255,${0.5 * (1 - f)})`; g.lineWidth = 2;
  g.beginPath(); g.arc(v.x, v.y, Math.max(1, v.r - 16), 0, 7); g.stroke();
}

/* ---------- Castle Breach ---------- */
// Towers on both banks at the ends of a castle wall, with flags
export function drawWallTowers(g, wl, topBank, bottomBank, t = 0) {
  if (wl.skin === 'firewall') return drawServerTowers(g, wl, topBank, bottomBank, t);
  for (const side of [-1, 1]) {
    const x = wl.x + 25, y = side < 0 ? topBank(wl.x) - 30 : bottomBank(wl.x) + 30, R = 82; // centred on the 2-block-thick wall
    g.fillStyle = 'rgba(0,0,0,.32)'; circle(g, x + 10, y + 14, R + 2);
    g.fillStyle = '#9a917e'; circle(g, x, y, R);
    g.fillStyle = '#b9b09a';                                                       // battlements
    for (let i = 0; i < 14; i++) { const a = i * Math.PI / 7; g.fillRect(x + Math.cos(a) * (R - 8) - 7, y + Math.sin(a) * (R - 8) - 7, 14, 14); }
    g.fillStyle = '#b02a2a'; circle(g, x, y, R * 0.68);                             // cone roof
    g.strokeStyle = 'rgba(60,10,10,.5)'; g.lineWidth = 2;
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * R * 0.68, y + Math.sin(a) * R * 0.68); g.stroke(); }
    g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.moveTo(x, y); g.arc(x, y, R * 0.68, Math.PI * 1.05, Math.PI * 1.5); g.fill();
    g.fillStyle = '#4a3a2a'; g.fillRect(x - 2.5, y - 70, 5, 70);                     // flagpole and banner
    g.fillStyle = '#c8342c'; g.beginPath(); g.moveTo(x + 2.5, y - 70); g.lineTo(x + 50, y - 60); g.lineTo(x + 2.5, y - 48); g.fill();
    g.fillStyle = '#ffd84a'; circle(g, x + 16, y - 59, 4);
  }
}

/* ---------- chill stages ---------- */
// Lily pad, sometimes with a flower on it
export function drawLily(g, l, t) {
  if (l.skin === 'bubble') return drawBubble(g, l, t);
  if (['goldbar', 'diamond', 'idol', 'coins'].includes(l.skin)) return drawTreasureFloat(g, l, t);
  g.save(); g.translate(l.x, l.y); g.rotate(l.a + Math.sin(t * 0.5 + l.x) * 0.05);
  g.fillStyle = '#4f9f4a'; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, l.r, 0.35, Math.PI * 2 - 0.05); g.closePath(); g.fill();
  g.strokeStyle = '#3f8a3a'; g.lineWidth = 1.5;
  for (let i = 0; i < 6; i++) { const a = 0.6 + i * 0.95; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * l.r * 0.9, Math.sin(a) * l.r * 0.9); g.stroke(); }
  if (l.flower) {
    const cols = ['#ff8fc7', '#ffffff', '#ffd84a', '#c58aff'][l.hue];
    g.fillStyle = cols;
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + t * 0.2; g.beginPath(); g.ellipse(Math.cos(a) * 7, Math.sin(a) * 7, 7, 3.5, a, 0, 7); g.fill(); }
    g.fillStyle = '#ffcf3a'; circle(g, 0, 0, 4);
  }
  g.restore();
}

// Otters and pandas floating on their backs. They never touch the boat: they just look adorable.
export function drawCritter(g, c, t) {
  if (c.kind === 'duck') return drawDuckCritter(g, c, t);
  if (c.kind === 'goldcat') return drawGoldCat(g, c, t);
  if (c.kind === 'crew') return drawCrewTube(g, c, t);
  if (c.kind === 'gnometube' || c.kind === 'gnometan' || c.kind === 'gnomecyber') return drawGnomeCritter(g, c, t);
  if (c.gold) { // golden otters: the same otter, turned to gold
    g.save(); g.filter = 'sepia(1) saturate(3.5) hue-rotate(-12deg) brightness(1.2)'; drawCritter(g, { ...c, gold: false }, t); g.restore();
    return;
  }
  if (CHILL_ART[c.kind]) { g.save(); g.translate(c.x, c.y); g.rotate(c.a); g.scale(c.size, c.size); if (c.kind !== 'lantern' && c.kind !== 'dolphin') { g.fillStyle = 'rgba(0,40,60,.18)'; g.beginPath(); g.ellipse(3, 4, 22, 14, 0, 0, 7); g.fill(); } CHILL_ART[c.kind](g, t, c); wear(g, c.kind); g.restore(); return; }
  const bob = Math.sin(c.bob * 1.5) * 0.04;
  g.save(); g.translate(c.x, c.y); g.rotate(c.a); g.scale(c.size * (1 + bob), c.size * (1 + bob));
  g.fillStyle = 'rgba(0,40,60,.18)'; g.beginPath(); g.ellipse(3, 4, 22, 14, 0, 0, 7); g.fill();
  if (c.kind === 'otter') drawOtter(g, t, c);
  else drawPanda(g, t, c);
  wear(g, c.kind);
  g.restore();
  if (c.pair) { // a buddy floating alongside, holding paws
    g.save(); g.translate(c.x, c.y); g.rotate(c.a); g.translate(0, 34 * c.size); g.scale(c.size * 0.92, c.size * 0.92);
    g.fillStyle = 'rgba(0,40,60,.18)'; g.beginPath(); g.ellipse(3, 4, 22, 14, 0, 0, 7); g.fill();
    if (c.kind === 'otter') drawOtter(g, t, { ...c, mood: (c.mood + 1) % 3 }); else drawPanda(g, t, { ...c, mood: (c.mood + 1) % 3 });
    wear(g, c.kind);
    g.restore();
    g.strokeStyle = c.kind === 'otter' ? '#7a4a24' : '#222'; g.lineWidth = 3 * c.size / 3; // the held paws
  }
}

function happyEyes(g, x, y, mood, dark) {
  g.strokeStyle = dark ? '#ffffff' : '#2a1a10'; g.fillStyle = g.strokeStyle; g.lineWidth = 1.3; g.lineCap = 'round';
  if (mood === 0) { for (const s of [-1, 1]) { g.beginPath(); g.arc(x, y + s * 4, 2, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); } } // ^ ^
  else { for (const s of [-1, 1]) { circle(g, x, y + s * 4, 1.6); g.fillStyle = '#fff'; circle(g, x + 0.5, y + s * 4 - 0.5, 0.6); g.fillStyle = g.strokeStyle; } }
}

function drawOtter(g, t, c) {
  const pad = Math.sin(t * 3 + c.bob) * 1.5;
  g.fillStyle = '#8a5a30'; // tail
  g.beginPath(); g.ellipse(-22, 0, 9, 4, 0, 0, 7); g.fill();
  g.beginPath(); g.ellipse(-4, 0, 18, 10, 0, 0, 7); g.fill();   // body
  g.fillStyle = '#d9b48a'; g.beginPath(); g.ellipse(-2, 0, 12, 6.5, 0, 0, 7); g.fill(); // belly
  g.fillStyle = '#7a4a24'; // feet and paws
  for (const s of [-1, 1]) { g.beginPath(); g.ellipse(-16, s * 7, 3, 2.2, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(4, s * (4 + pad * 0.3), 2.5, 2, 0, 0, 7); g.fill(); }
  g.fillStyle = '#f2f2f2'; g.beginPath(); g.ellipse(4, 0, 3.4, 4.6, 0, 0, 7); g.fill();  // a shell on its tummy
  g.strokeStyle = '#c9c9c9'; g.lineWidth = 0.8; for (const o of [-2, 0, 2]) { g.beginPath(); g.moveTo(2, o); g.lineTo(6.5, o * 1.4); g.stroke(); }
  g.fillStyle = '#8a5a30'; g.beginPath(); g.arc(15, 0, 8, 0, 7); g.fill();              // head
  // the face looks down at its own tummy (chin tucked, like a real floating otter): draw it mirrored
  g.save(); g.translate(30, 0); g.scale(-1, 1);
  g.fillStyle = '#e8cfae'; g.beginPath(); g.ellipse(17, 0, 5.5, 6, 0, 0, 7); g.fill();  // face
  g.fillStyle = '#7a4a24'; circle(g, 12, -7, 2.2); circle(g, 12, 7, 2.2);              // ears
  happyEyes(g, 16, 0, c.mood, false);
  g.fillStyle = '#3a2210'; circle(g, 21, 0, 1.4);                                        // nose
  g.strokeStyle = 'rgba(60,40,20,.6)'; g.lineWidth = 0.6;
  for (const s of [-1, 1]) for (const o of [-1, 1]) { g.beginPath(); g.moveTo(20, s * 2); g.lineTo(23, s * (4 + o)); g.stroke(); }
  g.fillStyle = 'rgba(255,140,160,.5)'; circle(g, 17, -4.5, 1.3); circle(g, 17, 4.5, 1.3); // blush
  g.restore();
}

function drawPanda(g, t, c) {
  const chew = Math.sin(t * 6 + c.bob) * 0.8;
  g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(-4, 0, 17, 13, 0, 0, 7); g.fill();  // body
  g.fillStyle = '#1e1e22'; // arms and legs
  for (const s of [-1, 1]) { g.beginPath(); g.ellipse(-15, s * 9, 5, 4, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(3, s * 7, 5, 3.5, 0.3 * s, 0, 7); g.fill(); }
  g.fillStyle = '#7fbf3a'; g.save(); g.rotate(0.15); g.fillRect(-6, -1.6, 22, 3.2); g.restore(); // bamboo
  g.fillStyle = '#5a9f2a'; g.fillRect(1, -2, 1.2, 4); g.fillRect(9, -1, 1.2, 4);
  g.fillStyle = '#7fbf3a'; g.beginPath(); g.ellipse(17, 3, 4, 1.6, 0.6, 0, 7); g.fill();
  g.fillStyle = '#ffffff'; g.beginPath(); g.arc(14, 0, 9, 0, 7); g.fill();               // head
  // the face looks down at its tummy and bamboo (like the otters): draw it mirrored
  g.save(); g.translate(28, 0); g.scale(-1, 1);
  g.fillStyle = '#1e1e22'; circle(g, 9, -8, 3.2); circle(g, 9, 8, 3.2);                  // ears
  g.beginPath(); g.ellipse(15, -3.6, 3, 2.4, 0.5, 0, 7); g.fill(); g.beginPath(); g.ellipse(15, 3.6, 3, 2.4, -0.5, 0, 7); g.fill(); // eye patches
  happyEyes(g, 15, 0, c.mood, true);
  g.fillStyle = '#1e1e22'; circle(g, 20.5, 0, 1.3);                                      // nose
  g.strokeStyle = '#1e1e22'; g.lineWidth = 0.8; g.beginPath(); g.arc(19.5, 0, 1.6 + chew * 0.3, -1, 1); g.stroke();
  g.fillStyle = 'rgba(255,140,160,.55)'; circle(g, 17, -6, 1.4); circle(g, 17, 6, 1.4);
  g.restore();
}
