// 🎉 Gnomes in 3/4 view (8.2) (seen from above and a little in front). Always drawn upright on screen;
// the boat / jetski / yacht under them can turn freely. Origin = between the feet. ~80 units tall standing.
const circle = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
const ell = (g, x, y, rx, ry, a = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, a, 0, 7); g.fill(); };
const rrect = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
export const NEON = ['#3df0ff', '#ff3df0', '#7aff5a', '#ffe25a', '#9b7aff', '#ff7a3d'];
const SKIN = ['#ffd2b0', '#f2b48a', '#c8865a', '#8a5a3a'];
const HAT = ['#e8323c', '#2f6fd4', '#1f9a4c', '#ff8a1a', '#9b3fd4', '#ff4f9b'];

// o: { cyber, pose: 'stand'|'sit'|'lounge', arms: 'wave'|'hold'|'head'|'throw', shadow,
//      party look: skin, hat, shirt (null = bare belly), trunks, shades (colour), burn, lei, chain, captain, drink }
export function gnome34(g, x, y, k, mood, t, o = {}) {
  const cy = !!o.cyber, n1 = NEON[mood % 6], n2 = NEON[(mood + 2) % 6];
  const sk = cy ? '#ffd2b0' : SKIN[(o.skin || 0) % 4], pose = o.pose || 'stand', arms = o.arms || 'wave';
  g.save(); g.translate(x, y); g.scale(k, k);
  if (o.shadow !== false) { g.fillStyle = 'rgba(0,10,30,.4)'; g.beginPath(); g.moveTo(-5, 0); g.lineTo(46, 14); g.lineTo(7, 4); g.closePath(); g.fill(); ell(g, 2, 0, 15, 5); }
  // legs
  if (pose === 'lounge') { // legs stretched out toward you
    g.fillStyle = cy ? '#2a2f44' : sk; for (const s of [-1, 1]) rrect(g, s * 5.5 - 3.4, -20, 6.8, 22, 3);
    g.fillStyle = cy ? n1 : HAT[(mood + 3) % 6]; for (const s of [-1, 1]) ell(g, s * 6, 3, 4.2, 2.6);
  } else {
    const sit = pose === 'sit', legTop = sit ? -12 : -16;
    g.fillStyle = cy ? '#2a2f44' : (o.shirt ? '#3a4a7a' : sk); for (const s of [-1, 1]) rrect(g, s * 5.5 - 3.6, legTop, 7.2, sit ? 9 : 14, 3);
    if (cy) { g.fillStyle = '#4a5270'; for (const s of [-1, 1]) rrect(g, s * 5.5 - 2.8, sit ? -9 : -10, 5.6, 3, 1.2); g.fillStyle = n2; for (const s of [-1, 1]) g.fillRect(s * 5.5 - 2, sit ? -7.8 : -8.8, 4, 0.7); }
    g.fillStyle = cy ? n1 : (o.shirt ? '#4a3020' : HAT[(mood + 3) % 6]); for (const s of [-1, 1]) ell(g, s * 6, sit ? -2.5 : -1.5, 4.6, 2.6);
    if (cy) { g.fillStyle = 'rgba(255,255,255,.6)'; for (const s of [-1, 1]) ell(g, s * 6 - 1.2, sit ? -3.4 : -2.4, 1.6, 0.8); }
  }
  const by = pose === 'sit' ? -4 : pose === 'lounge' ? -8 : 0;
  // arms reaching forward (wheel / handlebars / tow bar) or behind the head go behind the body
  g.fillStyle = sk;
  if (arms === 'hold') for (const s of [-1, 1]) { g.save(); g.translate(s * 10, by - 26); g.rotate(s * -0.35); rrect(g, -2.6, 0, 5.2, 14, 2.6); g.restore(); }
  if (arms === 'head') for (const s of [-1, 1]) { g.save(); g.translate(s * 9, by - 28); g.rotate(s * -2.1); rrect(g, -2.6, 0, 5.2, 9, 2.6); g.translate(0, 8); g.rotate(s * -1.8); rrect(g, -2.4, -1, 4.8, 9, 2.4); g.restore(); } // elbows out, hands behind the head
  // body
  if (cy) { const tg = g.createLinearGradient(-11, 0, 11, 0); tg.addColorStop(0, '#9aa4b8'); tg.addColorStop(0.45, '#eef2fa'); tg.addColorStop(1, '#8a94a8'); g.fillStyle = tg; }
  else g.fillStyle = o.shirt || sk;
  ell(g, 0, by - 23, 11.5, 10);
  if (!cy && !o.shirt && o.burn) { g.fillStyle = 'rgba(255,80,60,.25)'; ell(g, 0, by - 23, 10.5, 9); }
  if (!cy && o.shirt) { g.fillStyle = 'rgba(255,255,255,.35)'; for (const s of [-1, 1]) circle(g, s * 5, by - 25, 1.6); circle(g, 3, by - 19, 1.4); }
  if (cy) { g.strokeStyle = n1; g.lineWidth = 0.8; g.beginPath(); g.moveTo(-7, by - 25); g.lineTo(-3, by - 21); g.lineTo(-3, by - 16); g.moveTo(7, by - 24); g.lineTo(3, by - 20); g.stroke(); }
  if (cy) { // techy belt with the big bling buckle
    g.fillStyle = '#3a4258'; g.beginPath(); g.ellipse(0, by - 16.5, 11.6, 4, 0, 0, Math.PI); g.ellipse(0, by - 13.3, 11.6, 4, 0, Math.PI, 0, true); g.fill();
    for (const x of [-8.5, -6.2, 6.2, 8.5]) { g.fillStyle = Math.floor(t * 4 + x) % 3 ? n1 : '#ffffff'; circle(g, x, by - 13.6 - Math.abs(x) * 0.12, 0.6); }
    g.fillStyle = '#7a5a00'; rrect(g, -5.6, by - 17.4, 11.2, 7.6, 1.8);
    const bk = g.createLinearGradient(-5, by - 17, 5, by - 10); bk.addColorStop(0, '#fff6b8'); bk.addColorStop(0.4, '#ffd23a'); bk.addColorStop(0.7, '#e8a010'); bk.addColorStop(1, '#fff0a0');
    g.fillStyle = bk; rrect(g, -5.1, by - 16.9, 10.2, 6.6, 1.5);
    g.fillStyle = '#2a2a3e'; rrect(g, -2.8, by - 15.6, 5.6, 4, 0.9); g.fillStyle = n2; circle(g, 0, by - 13.6, 1.6);
    const sw = ((t * 0.8 + mood) % 1.6) - 0.3; if (sw > 0 && sw < 1) { g.fillStyle = `rgba(255,255,255,${Math.sin(sw * Math.PI) * 0.9})`; g.save(); g.translate(-5 + sw * 10, by - 13.6); g.rotate(0.5); g.fillRect(-0.45, -4, 0.9, 8); g.restore(); }
  } else { // swim trunks, or shorts under a party shirt
    g.fillStyle = o.shirt ? '#f4f0e0' : (o.trunks || HAT[(mood + 2) % 6]);
    g.beginPath(); g.ellipse(0, by - 15, 11.4, 5, 0, 0, Math.PI); g.lineTo(-11.4, by - 17); g.ellipse(0, by - 17, 11.4, 3, 0, Math.PI, 0, true); g.fill();
    if (!o.shirt) { g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(-11, by - 15.5, 22, 1.4); }
  }
  if (o.chain) { g.strokeStyle = '#ffd23a'; g.lineWidth = 1.6; g.beginPath(); g.arc(0, by - 30, 8, 0.4, Math.PI - 0.4); g.stroke(); g.fillStyle = '#ffd23a'; circle(g, 0, by - 22, 2.4); }
  // arms in front
  if (arms === 'wave' || arms === 'throw') {
    g.fillStyle = sk; g.save(); g.translate(-10, by - 28); g.rotate(2.6 + Math.sin(t * 6 + mood) * 0.35); rrect(g, -2.6, 0, 5.2, 12, 2.6); g.restore();
    if (arms === 'throw') { g.save(); g.translate(10, by - 28); g.rotate(-2.4 + Math.sin(t * 9) * 0.3); g.fillStyle = sk; rrect(g, -2.6, 0, 5.2, 13, 2.6); g.fillStyle = '#ffd23a'; circle(g, 0, 14, 3.6); g.fillStyle = '#fff2a0'; circle(g, -1, 13, 1.2); g.restore(); }
    else if (cy) {
      g.save(); g.translate(10, by - 28); g.rotate(-0.35); g.fillStyle = '#6a7488'; rrect(g, -2.5, 0, 5, 7, 2); g.fillStyle = '#8a94a8'; rrect(g, -2.2, 6.5, 4.4, 6.5, 2); g.fillStyle = n2; circle(g, 0, 6.5, 1.5); g.restore();
      g.save(); g.translate(14, by - 15); g.rotate(-0.2); g.fillStyle = '#2a2a3e'; rrect(g, -6, -4, 12, 8, 2.5); g.fillStyle = n1; g.fillRect(-3, -2.6, 6, 5.2); g.fillStyle = '#ff3a6a'; circle(g, 4.3, -1, 0.9); g.fillStyle = '#ffe25a'; circle(g, 4.3, 1.4, 0.9); g.restore();
    } else { g.save(); g.translate(10, by - 28); g.rotate(-0.4); g.fillStyle = sk; rrect(g, -2.6, 0, 5.2, 12, 2.6); g.restore(); if (o.drink != null) drink(g, 14, by - 16, o.drink, t); }
  }
  if (o.lei) { const L = ['#ff4f9b', '#ffd23a', '#ff8a1a', '#ffffff']; for (let i = 0; i < 9; i++) { const a = Math.PI * (0.1 + i * 0.1); g.fillStyle = L[i % 4]; circle(g, Math.cos(a) * 9.5, by - 31 + Math.sin(a) * 6, 2.2); } }
  // head
  g.fillStyle = sk; ell(g, 0, by - 38, 8, 7.5);
  if (cy) { // dark visor with a neon rim
    g.fillStyle = '#ffffff'; rrect(g, -8.4, by - 42.2, 16.8, 5.2, 2.5); g.fillStyle = n2; rrect(g, -8, by - 41.8, 16, 4.4, 2.2);
    g.fillStyle = '#0c1220'; rrect(g, -7.2, by - 41.2, 14.4, 3.2, 1.6); g.fillStyle = 'rgba(255,255,255,.35)'; rrect(g, -6.6, by - 41, 5, 0.9, 0.45);
    g.fillStyle = n2; g.fillRect(((t * 1.6 + mood) % 1) * 11 - 5.5, by - 40.4, 1.6, 1.8);
  } else if (o.shades) { g.fillStyle = o.shades; ell(g, -3.3, by - 39.5, 3, 2.2); ell(g, 3.3, by - 39.5, 3, 2.2); g.fillRect(-1, by - 40, 2, 1); g.fillStyle = 'rgba(255,255,255,.55)'; circle(g, -4.2, by - 40.3, 0.8); circle(g, 2.4, by - 40.3, 0.8); }
  else { g.strokeStyle = '#2a1a10'; g.lineWidth = 1; for (const s of [-1, 1]) { g.beginPath(); g.arc(s * 3.2, by - 39.5, 1.4, Math.PI, 0); g.stroke(); } }
  // big plain white beard, droopy moustache, nose
  g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(-8, by - 35); g.quadraticCurveTo(-11, by - 22, 0, by - 17.5); g.quadraticCurveTo(11, by - 22, 8, by - 35); g.quadraticCurveTo(0, by - 31, -8, by - 35); g.fill();
  g.fillStyle = '#eef1f6'; ell(g, -3.4, by - 32.4, 3.8, 1.8, -0.3); ell(g, 3.4, by - 32.4, 3.8, 1.8, 0.3);
  g.fillStyle = o.burn ? '#ff5a4a' : '#ff9a8a'; circle(g, 0, by - 35.2, 2.7);
  // the hat: brim from above, then a tall cone leaning back a little
  const hx = by - 45.5;
  if (cy) {
    g.fillStyle = '#6a7488'; ell(g, 0, hx, 10.5, 3.6);
    const hg = g.createLinearGradient(-9, 0, 9, 0); hg.addColorStop(0, '#8a94ac'); hg.addColorStop(0.4, '#ffffff'); hg.addColorStop(0.7, '#c8d0e0'); hg.addColorStop(1, '#7a849c'); g.fillStyle = hg;
  } else g.fillStyle = HAT[(o.hat ?? mood) % 6];
  const tip = cy ? 3 : 5 + Math.sin(t * 2 + mood) * 1.2;
  g.beginPath(); g.moveTo(-9.6, hx); g.quadraticCurveTo(-5, hx - 18, tip, hx - 34); g.quadraticCurveTo(5, hx - 17, 9.6, hx); g.ellipse(0, hx, 9.6, 3.2, 0, 0, Math.PI); g.closePath(); g.fill();
  if (cy) {
    g.strokeStyle = n2; g.lineWidth = 1.5;
    for (const [f, w] of [[0.28, 7.2], [0.55, 4.6], [0.78, 2.4]]) { g.beginPath(); g.ellipse(3 * f * f, hx - 34 * f, w, w * 0.32, 0, 0.1, Math.PI - 0.1); g.stroke(); }
    g.save(); g.shadowColor = n2; g.shadowBlur = 8; g.fillStyle = Math.floor(t * 3 + mood) % 2 ? n2 : '#ffffff'; circle(g, 3, hx - 35, 2.4); g.restore();
  } else {
    g.fillStyle = 'rgba(255,255,255,.28)'; g.beginPath(); g.moveTo(-7, hx - 1); g.quadraticCurveTo(-4, hx - 18, tip - 1, hx - 31); g.lineTo(-2, hx - 14); g.closePath(); g.fill();
    g.fillStyle = 'rgba(0,0,0,.18)'; ell(g, 0, hx + 0.5, 9.8, 2.6);
    if (o.captain) { g.fillStyle = '#1a2a5a'; g.beginPath(); g.ellipse(0, hx - 2, 9, 3, 0, 0, Math.PI); g.lineTo(-8.4, hx - 6); g.ellipse(0, hx - 6, 8.4, 2.8, 0, Math.PI, 0, true); g.fill(); g.fillStyle = '#ffd23a'; circle(g, 0, hx - 2, 2); }
  }
  g.restore();
}
function drink(g, x, y, k, t) {
  g.save(); g.translate(x, y);
  g.fillStyle = 'rgba(255,255,255,.75)'; rrect(g, -3.5, -5, 7, 9, 2); g.fillStyle = ['#ff8a2a', '#5affd8', '#ff4f9b'][k % 3]; rrect(g, -3, -3, 6, 6.5, 1.5);
  g.strokeStyle = '#fff'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(0, -4); g.lineTo(-3, -10); g.stroke();
  const um = ['#ff3a6a', '#ffd23a', '#3a9aff'][k % 3]; g.rotate(Math.sin(t * 1.5 + k) * 0.2);
  for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#ffffff' : um; g.beginPath(); g.moveTo(3, -7); g.ellipse(3, -7, 5, 2.2, 0, Math.PI + i * Math.PI / 6, Math.PI + (i + 1) * Math.PI / 6); g.closePath(); g.fill(); }
  g.restore();
}

/* ---------- cyber boats, pointing downstream (+x) ---------- */
export function cyberSpeedboat34(g, x, y, s, mood, t, a = 0) {
  const n1 = NEON[mood % 6], n2 = NEON[(mood + 2) % 6], pulse = 0.6 + Math.sin(t * 4 + mood) * 0.4;
  const ca = Math.cos(a), sa = Math.sin(a), P = (px, py) => [px * ca - py * sa, px * sa + py * ca]; // boat frame -> screen (the gnomes stay upright)
  g.save(); g.translate(x, y); g.scale(s, s);
  const sx = -112, sy = Math.sin(t * 0.9 + mood) * 18; // the water-skier weaves behind the boat
  g.save(); g.rotate(a);
  for (const k of [-1, 1]) { g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(sx - 16, sy + k * 5); g.quadraticCurveTo(sx - 36, sy + k * 9, sx - 56, sy + k * 16); g.stroke(); }
  for (const k of [-1, 1]) { g.fillStyle = n1; rrect(g, sx - 17, sy + k * 6 - 2, 32, 4, 2); g.fillStyle = '#1a1a2e'; rrect(g, sx - 15, sy + k * 6 - 1, 28, 2, 1); g.fillStyle = '#fff'; g.fillRect(sx + 13, sy + k * 6 - 1, 1.4, 2); } // neon skis
  for (const k of [-1, 1]) { g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 3; g.beginPath(); g.moveTo(-34, k * 16); g.quadraticCurveTo(-60, k * 26, -84, k * 42); g.stroke(); } // wake
  const hull = () => { g.beginPath(); g.moveTo(56, 0); g.quadraticCurveTo(32, -24, -36, -21); g.lineTo(-36, 21); g.quadraticCurveTo(32, 24, 56, 0); g.closePath(); };
  g.fillStyle = 'rgba(0,10,30,.35)'; g.save(); g.translate(4, 5); hull(); g.fill(); g.restore();
  g.save(); g.shadowColor = n1; g.shadowBlur = 12 * pulse; g.fillStyle = '#1a1a2e'; hull(); g.fill(); g.restore();
  g.strokeStyle = n1; g.lineWidth = 2; hull(); g.stroke();
  g.fillStyle = '#2a2a44'; g.beginPath(); g.moveTo(48, 0); g.quadraticCurveTo(28, -17, -31, -15); g.lineTo(-31, 15); g.quadraticCurveTo(28, 17, 48, 0); g.fill(); // deck
  g.fillStyle = 'rgba(160,230,255,.35)'; g.beginPath(); g.moveTo(16, -13); g.quadraticCurveTo(26, 0, 16, 13); g.lineTo(12, 11); g.quadraticCurveTo(20, 0, 12, -11); g.fill(); // windscreen
  for (let i = 0; i < 6; i++) { const on = (Math.floor(t * 8) + i) % 6 === 0; g.fillStyle = on ? '#ffffff' : n2; for (const k of [-1, 1]) g.fillRect(-26 + i * 8, k * 18.5 - 1, 4, 2); } // running lights
  const f = 1 + Math.sin(t * 25 + mood) * 0.2;
  for (const k of [-1, 1]) { g.fillStyle = '#4a5468'; g.fillRect(-41, k * 9 - 4, 5, 8); g.save(); g.shadowColor = n1; g.shadowBlur = 10; g.fillStyle = n1; ell(g, -45 - 3 * f, k * 9, 6 * f, 3.5); g.fillStyle = '#fff'; ell(g, -43, k * 9, 3 * f, 1.8); g.restore(); } // twin thrusters
  g.restore();
  // upright gnomes: the skier (tow rope to his tow bar), the driver at the wheel, a buddy waving up front
  const [kx, ky] = P(sx, sy), [rx, ry] = P(-46, 0), [qx, qy] = P(-80, sy * 0.4);
  g.strokeStyle = '#e8f0ff'; g.lineWidth = 0.9; g.beginPath(); g.moveTo(rx, ry); g.quadraticCurveTo(qx, qy, kx, ky - 14); g.stroke();
  gnome34(g, kx, ky, 0.5, mood + 1, t, { cyber: true, arms: 'hold', shadow: false });
  g.fillStyle = '#4a5468'; rrect(g, kx - 7, ky - 15, 14, 2.2, 1.1); // tow bar
  const [dx, dy] = P(-6, 0), [bx, by] = P(30, 0), crew = [[dx, dy + 6, 0], [bx, by + 2, 1]].sort((p, q) => p[1] - q[1]); // the one further down the screen is in front
  for (const [cx, cy, b] of crew) {
    if (b) gnome34(g, cx, cy, 0.44, mood + 3, t, { cyber: true, pose: 'sit', shadow: false });
    else { gnome34(g, cx, cy, 0.5, mood, t, { cyber: true, pose: 'sit', arms: 'hold', shadow: false }); g.strokeStyle = '#c8d0e0'; g.lineWidth = 1.8; g.beginPath(); g.arc(cx, cy - 7, 4.4, 0, 7); g.stroke(); g.fillStyle = n2; circle(g, cx, cy - 7, 1.3); }
  }
  g.restore();
}
export function cyberJetski34(g, x, y, s, mood, t, a = 0) {
  const n1 = NEON[mood % 6], n2 = NEON[(mood + 3) % 6];
  g.save(); g.translate(x, y); g.scale(s, s);
  g.save(); g.rotate(a);
  for (let i = 0; i < 7; i++) { const q = (t * 1.4 + i / 7) % 1; g.fillStyle = `rgba(255,255,255,${0.5 * (1 - q)})`; ell(g, -26 - q * 40, Math.sin(i * 2.1 + t * 3) * (3 + q * 9), 4 + q * 6, 3 + q * 4); }
  const hull = () => { g.beginPath(); g.moveTo(36, 0); g.quadraticCurveTo(22, -13, -18, -12); g.quadraticCurveTo(-26, 0, -18, 12); g.quadraticCurveTo(22, 13, 36, 0); g.closePath(); };
  g.fillStyle = 'rgba(0,10,30,.35)'; g.save(); g.translate(3, 4); hull(); g.fill(); g.restore();
  const hg = g.createLinearGradient(0, -12, 0, 12); hg.addColorStop(0, '#1a1a2e'); hg.addColorStop(0.5, '#3a3a5a'); hg.addColorStop(1, '#1a1a2e'); g.fillStyle = hg; hull(); g.fill();
  g.strokeStyle = n1; g.lineWidth = 1.6; hull(); g.stroke();
  g.fillStyle = n1; g.beginPath(); g.moveTo(33, 0); g.lineTo(20, -4); g.lineTo(20, 4); g.fill();
  g.fillStyle = '#fff'; for (const k of [-1, 1]) circle(g, 26, k * 4, 1.3);
  g.fillStyle = '#0c1220'; rrect(g, -16, -6, 18, 12, 5); g.fillStyle = n2; g.fillRect(-8, -6, 1, 12);
  g.restore();
  gnome34(g, -4, 4, 0.46, mood, t, { cyber: true, pose: 'sit', arms: 'hold', shadow: false });
  g.fillStyle = '#9aa4b8'; rrect(g, -9, -9, 18, 2, 1); g.fillStyle = n2; for (const k of [-1, 1]) circle(g, k * 9, -8, 1.5); // handlebars
  g.restore();
}

/* ---------- Gnome Tanning Cove: little boats (top-down, can turn) with a lounging gnome sitting up in 3/4 ---------- */
const TUBES = [['#ff5a8a', '#ffffff'], ['#ffd23a', '#ff5a2a'], ['#3ad8c8', '#ffffff'], ['#9b5aff', '#7affc8'], ['#ff8a2a', '#ffe25a'], ['#5ab0ff', '#ffffff']];
export function tanBoat34(g, x, y, s, kind, mood, t, a = 0) {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(0, 0, 44, 30, a, 0, 7); g.stroke();
  g.save(); g.rotate(a + Math.PI / 2); // boat drawn bow-up in its own frame, turned to point downstream
  g.fillStyle = 'rgba(0,40,60,.22)'; ell(g, 4, 6, 22, 34);
  if (kind === 0) {
    g.fillStyle = '#8a5a2a'; g.beginPath(); g.moveTo(0, -38); g.quadraticCurveTo(22, -20, 18, 26); g.lineTo(-18, 26); g.quadraticCurveTo(-22, -20, 0, -38); g.fill();
    g.fillStyle = '#c8945a'; g.beginPath(); g.moveTo(0, -33); g.quadraticCurveTo(17, -18, 14, 22); g.lineTo(-14, 22); g.quadraticCurveTo(-17, -18, 0, -33); g.fill();
    g.fillStyle = '#6a4420'; g.fillRect(-24, 2, 48, 3);
  } else if (kind === 1) { const [m1, m2] = TUBES[(mood + 1) % 6]; g.fillStyle = m1; rrect(g, -16, -32, 32, 60, 9); g.fillStyle = m2; for (let i = 0; i < 6; i++) g.fillRect(-16, -26 + i * 10, 32, 3); }
  else if (kind === 2) { g.fillStyle = '#ffffff'; rrect(g, -20, -34, 40, 64, 14); g.fillStyle = '#2fb0e0'; rrect(g, -17, -30, 34, 56, 11); g.fillStyle = '#ffd23a'; circle(g, -12, 22, 5); circle(g, 12, 22, 5); }
  else { g.lineWidth = 9; g.strokeStyle = '#ff7a2a'; g.beginPath(); g.ellipse(0, -3, 17, 30, 0, 0, 7); g.stroke(); g.fillStyle = '#3a3a44'; ell(g, 0, -3, 12, 25); }
  g.fillStyle = ['#ff5a8a', '#3ad8c8', '#ffd23a', '#9b5aff'][mood % 4]; rrect(g, -11, -22, 22, 40, 3);
  g.restore();
  gnome34(g, 0, 10, 0.55, mood, t, { pose: 'lounge', arms: mood % 2 ? 'head' : 'wave', skin: mood, hat: mood + 1, shades: '#1a1a2a', burn: mood % 2 === 0, lei: mood % 3 === 2, drink: mood, shadow: false });
  g.restore();
}

/* ---------- a party yacht deck gnome in 3/4 ---------- */
export function deckGnome34(g, x, y, hat, k, t, throwing, extra = {}) {
  if (extra.tub) { // sitting in a hot tub / on a floaty: only the top half shows above the water
    g.save(); g.beginPath(); g.rect(x - 40 * k, y - 60 * k, 80 * k, 60 * k + 2 * k); g.clip();
    gnome34(g, x, y + 2 * k, k * 0.32, hat, t, { hat, skin: hat, shades: extra.shades ? '#111' : null, chain: extra.chain, lei: extra.lei, pose: 'sit', shadow: false });
    g.restore(); g.fillStyle = extra.tub; g.beginPath(); g.ellipse(x, y + 1 * k, 7 * k, 2.4 * k, 0, 0, Math.PI); g.fill(); return;
  }
  gnome34(g, x, y + 3 * k, k * 0.32, hat, t, { hat, skin: hat, shirt: extra.shirt && extra.shirt !== '#ffd2b0' ? extra.shirt : null, trunks: '#2f6fd4',
    shades: extra.shades ? '#111' : null, chain: extra.chain, lei: extra.lei, captain: extra.captain, arms: throwing ? 'throw' : 'wave', shadow: true });
}
/* ---------- 🐾 the Cyber Gnome pet: riding a hoverboard, facing you (about 46 units tall, the board at y = 15) ---------- */
export function hoverGnome(g, t) {
  const tilt = Math.sin(t * 2.5) * 0.07, up = Math.sin(t * 5) * 0.8; g.save(); g.lineCap = 'round'; for (let i = 0; i < 2; i++) { const p = (t * 0.8 + i * 0.5) % 1; g.strokeStyle = `rgba(61,240,255,${0.6 * (1 - p)})`; g.lineWidth = 1.2; g.beginPath(); g.ellipse(0, 19, 13 + p * 13, 3.6 + p * 4, 0, 0, 7); g.stroke(); }
  const q = g.createRadialGradient(0, 18, 0, 0, 18, 22); q.addColorStop(0, 'rgba(122,255,240,.75)'); q.addColorStop(1, 'rgba(61,240,255,0)'); g.save(); g.translate(0, 18); g.scale(1, 0.34); g.translate(0, -18); g.fillStyle = q; circle(g, 0, 18, 22); g.restore(); g.translate(0, up); g.rotate(tilt);
  for (const s of [-1, 1]) { const f = 4.4 + Math.sin(t * 25 + s) * 0.8; g.fillStyle = 'rgba(61,240,255,.6)'; ell(g, s * 12.5, 16.6, 3.4, f); g.fillStyle = '#ffffff'; ell(g, s * 12.5, 15.6, 1.7, f * 0.6); }
  const b = g.createLinearGradient(0, 8, 0, 15); b.addColorStop(0, '#4a4a78'); b.addColorStop(1, '#14142a'); g.fillStyle = b; g.strokeStyle = '#ff3df0'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(-22, 10.4); g.quadraticCurveTo(-24.6, 7.4, -21, 8.2); g.lineTo(21, 8.2); g.quadraticCurveTo(24.6, 7.4, 22, 10.4); g.quadraticCurveTo(15, 15.8, 0, 15.8); g.quadraticCurveTo(-15, 15.8, -22, 10.4); g.closePath(); g.fill(); g.stroke();
  for (let i = -3; i <= 3; i++) { g.fillStyle = (Math.floor(t * 6) + i + 9) % 4 ? '#7aff5a' : '#ffffff'; ell(g, i * 4.6, 13 - Math.abs(i) * 0.36, 1.1, 0.8); } gnome34(g, 0, 11, 0.5, 0, t, { cyber: true, shadow: false }); g.restore();
}
