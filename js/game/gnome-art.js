import { deckGnome34, cyberSpeedboat34, cyberJetski34, tanBoat34 } from './gnome34.js';
// 🎉 Party gnome stages: drawings (gnome-themes.js has the settings, gnome-stages.js the behaviour).
//   drawGnomeCritter  giant gnomes lounging on inner tubes or tanning on little boats (seen from above)
//   drawYachts        the three party yachts (classic yacht club, golden mega-yacht, tiki luau catamaran)
//   drawGoldToss      gold flying from the yachts to your boat
//   GNOME_DECOR       bank scenery: beachbar, marina, tikibeach
const circle = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
const ell = (g, x, y, rx, ry, a = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, a, 0, 7); g.fill(); };
const rrect = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
const SKIN = ['#ffd2b0', '#f2b48a', '#c8865a', '#8a5a3a'];
const HAT = ['#e8323c', '#2f6fd4', '#1f9a4c', '#ff8a1a', '#9b3fd4', '#ff4f9b'];
const SUIT = [['#ff5a8a', '#ffffff'], ['#2f9ad8', '#ffe25a'], ['#ffd23a', '#ff5a2a'], ['#3ac87a', '#ffffff'], ['#9b5aff', '#ffd23a'], ['#ff8a2a', '#2a5ad8']];
const TUBES = [['#ff5a8a', '#ffffff'], ['#ffd23a', '#ff5a2a'], ['#3ad8c8', '#ffffff'], ['#9b5aff', '#7affc8'], ['#ff8a2a', '#ffe25a'], ['#5ab0ff', '#ffffff']];

/* ---------- a gnome lying on its back, seen from above (head up, feet down; ~48 units long) ---------- */
// o: { hat, skin, suit, glasses, drink, burn, armsUp, wave, lei, chain }
function gnome(g, o, t) {
  const sk = SKIN[o.skin % 4], [s1, s2] = SUIT[o.suit % 6];
  // legs and flip-flops
  g.fillStyle = sk; for (const s of [-1, 1]) rrect(g, s * 6 - 3, 8, 6, 15, 3);
  g.fillStyle = s1; for (const s of [-1, 1]) ell(g, s * 6, 24, 4, 3);
  // body: bare belly over swim trunks
  g.fillStyle = sk; ell(g, 0, 2, 11, 10);
  if (o.burn) { g.fillStyle = 'rgba(255,80,60,.22)'; ell(g, 0, 1, 10, 9); }
  g.fillStyle = s1; ell(g, 0, 9, 10.5, 5.5); g.fillStyle = s2; g.fillRect(-10, 7.5, 20, 2); // trunks + stripe
  if (o.lei) { const L = ['#ff4f9b', '#ffd23a', '#ff8a1a', '#ffffff']; for (let i = 0; i < 9; i++) { const a = Math.PI * (0.1 + i * 0.1); g.fillStyle = L[i % 4]; circle(g, Math.cos(a) * 9, -6 + Math.sin(a) * 6, 2.2); } }
  if (o.chain) { g.strokeStyle = '#ffd23a'; g.lineWidth = 1.6; g.beginPath(); g.arc(0, -4, 8, 0.2, Math.PI - 0.2); g.stroke(); g.fillStyle = '#ffd23a'; circle(g, 0, 4, 2.4); }
  // arms: behind the head (tanning), or one holding a drink
  g.fillStyle = sk;
  if (o.armsUp) { for (const s of [-1, 1]) { g.save(); g.translate(s * 9, -4); g.rotate(s * -2.5); rrect(g, -2.5, 0, 5, 14, 2.5); g.restore(); } }
  else {
    const wv = o.wave || 0;
    g.save(); g.translate(-10, -1); g.rotate(0.5 + wv * 0.9); rrect(g, -2.5, 0, 5, 12, 2.5); g.restore(); // free arm (waving)
    g.save(); g.translate(10, -1); g.rotate(-0.9); rrect(g, -2.5, 0, 5, 12, 2.5); g.restore();
    if (o.drink) drink(g, 17, 6, o.drink, t);
  }
  // beard (a big white fluffy bib) and face
  g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(-8, -12); g.quadraticCurveTo(-10, -1, 0, 3); g.quadraticCurveTo(10, -1, 8, -12); g.closePath(); g.fill();
  g.fillStyle = 'rgba(200,210,220,.6)'; for (let i = -1; i <= 1; i++) { g.beginPath(); g.moveTo(i * 3.5, -9); g.lineTo(i * 3, -2); g.lineWidth = 0.8; g.strokeStyle = 'rgba(180,190,200,.8)'; g.stroke(); }
  g.fillStyle = sk; ell(g, 0, -15, 7, 6);
  g.fillStyle = o.burn ? '#ff5a4a' : '#ff9a8a'; circle(g, 0, -13, 2.8); // nose (very red if they skipped the sunscreen)
  g.fillStyle = '#ffffff'; ell(g, 0, -11, 5.5, 1.6); // moustache
  if (o.glasses) { g.fillStyle = o.glasses; ell(g, -3, -16.5, 2.8, 2); ell(g, 3, -16.5, 2.8, 2); g.fillRect(-1, -17, 2, 1); g.fillStyle = 'rgba(255,255,255,.55)'; circle(g, -3.8, -17.2, 0.8); circle(g, 2.2, -17.2, 0.8); }
  else { g.fillStyle = '#2a1a10'; for (const s of [-1, 1]) { g.beginPath(); g.arc(s * 3, -17, 1.4, Math.PI, 0); g.lineWidth = 1; g.strokeStyle = '#2a1a10'; g.stroke(); } }
  // the pointy hat, flopped back over the head
  const hc = HAT[o.hat % 6];
  g.fillStyle = hc; g.beginPath(); g.moveTo(-8, -18); g.quadraticCurveTo(-5, -30, 3, -38 + Math.sin(t * 2 + o.hat) * 1); g.quadraticCurveTo(4, -28, 8, -18); g.closePath(); g.fill();
  g.fillStyle = 'rgba(255,255,255,.25)'; g.beginPath(); g.moveTo(-6, -19); g.quadraticCurveTo(-4, -28, 2, -35); g.lineTo(-1, -27); g.closePath(); g.fill();
  g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(-8, -20, 16, 2.5); // brim
}
// a drink with a tiny umbrella and a straw (3 kinds)
function drink(g, x, y, k, t) {
  g.save(); g.translate(x, y);
  const juice = ['#ff8a2a', '#5affd8', '#ff4f9b'][k % 3];
  g.fillStyle = 'rgba(255,255,255,.7)'; circle(g, 0, 0, 5); g.fillStyle = juice; circle(g, 0, 0, 4);
  g.fillStyle = '#7ad84a'; circle(g, 2.5, -2.5, 1.6); // lime
  g.strokeStyle = '#ffffff'; g.lineWidth = 1; g.beginPath(); g.moveTo(-1, 0); g.lineTo(-5, -6); g.stroke();
  const um = ['#ff3a6a', '#ffd23a', '#3a9aff'][k % 3]; g.rotate(Math.sin(t * 1.5 + k) * 0.2);
  for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#ffffff' : um; g.beginPath(); g.moveTo(3, -4); g.arc(3, -4, 5, i * Math.PI / 3, (i + 1) * Math.PI / 3); g.closePath(); g.fill(); }
  g.restore();
}

/* ---------- critters ---------- */
export function drawGnomeCritter(g, c, t) {
  const s = c.size, bob = Math.sin(c.bob * 1.5) * 0.03;
  if (c.kind === 'gnometan') { tanBoat34(g, c.x, c.y, s * (1 + bob), Math.floor(c.look * 4), c.mood, t, c.a - Math.PI / 2); return; }
  if (c.kind === 'gnomecyber' && c.mood % 2) { // 3/4 cyber boats: a speedboat towing a water-skier, or a jetski
    const a = c.a + Math.sin(c.bob * 0.4) * 0.2; // a gentle weave instead of spinning
    if (c.look < 0.5) cyberSpeedboat34(g, c.x, c.y, s * 1.1, c.mood, t, a); else cyberJetski34(g, c.x, c.y, s * 1.14, c.mood, t, a);
    g.save(); g.translate(c.x, c.y); g.scale(s, s); cyberExtra(g, c, t); g.restore(); return;
  }
  g.save(); g.translate(c.x, c.y); g.rotate(c.a); g.scale(s * (1 + bob), s * (1 + bob));
  const wave = Math.max(0, Math.sin(t * 2.5 + c.bob * 2 + c.mood));
  g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(0, 2, 28 + Math.sin(c.bob * 3) * 2, 26, 0, 0, 7); g.stroke(); // ripple
  if (c.kind === 'gnomecyber') cyber(g, c, t, wave);
  else if (c.kind === 'gnometube') {
    const [t1, t2] = TUBES[c.mood % 6];
    g.fillStyle = 'rgba(0,40,60,.22)'; ell(g, 3, 5, 24, 20);
    g.lineWidth = 11; g.strokeStyle = t1; g.beginPath(); g.ellipse(0, 3, 18, 15, 0, 0, 7); g.stroke();
    g.strokeStyle = t2; g.setLineDash([6, 8]); g.beginPath(); g.ellipse(0, 3, 18, 15, 0, 0, 7); g.stroke(); g.setLineDash([]);
    g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 2.5; g.beginPath(); g.ellipse(-3, -1, 16, 12, 0, Math.PI * 1.1, Math.PI * 1.6); g.stroke();
    g.fillStyle = 'rgba(30,140,180,.35)'; ell(g, 0, 3, 12, 9.5); // water in the hole
    gnome(g, { hat: c.mood, skin: Math.floor(c.look * 7) % 4, suit: c.mood + 2, glasses: c.look < 0.75 ? ['#1a1a2a', '#ff3a8a', '#3a6aff'][c.mood % 3] : null, drink: c.mood, wave }, t);
    if (c.look > 0.5 && c.look <= 0.65) { // a boombox on a little float, playing tunes
      g.fillStyle = '#ffd23a'; ell(g, -30, -4, 11, 9); g.fillStyle = '#2a2a34'; rrect(g, -38, -9, 16, 10, 2); g.fillStyle = '#9aa0b0'; circle(g, -34, -4, 2.6); circle(g, -26, -4, 2.6);
      g.fillStyle = '#ffffff'; g.font = '900 9px Nunito, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      for (let i = 0; i < 3; i++) { const k = (t * 0.5 + i / 3 + c.bob) % 1; g.globalAlpha = 1 - k; g.fillText(i % 2 ? '♪' : '♫', -30 + Math.sin(k * 8 + i) * 5, -14 - k * 22); } g.globalAlpha = 1;
    }
    if (c.look > 0.65 && c.look <= 0.8) { // a beach ball bobbing alongside
      const bx = 26, by = -18 + Math.sin(c.bob * 2) * 2; for (let i = 0; i < 6; i++) { g.fillStyle = ['#ff3a3a', '#ffffff', '#3a8aff', '#ffffff', '#ffd23a', '#ffffff'][i]; g.beginPath(); g.moveTo(bx, by); g.arc(bx, by, 7, i * Math.PI / 3 + c.bob, (i + 1) * Math.PI / 3 + c.bob); g.closePath(); g.fill(); }
    }
    if (c.look > 0.8) { // a floating cooler on a string
      g.strokeStyle = '#ffffff'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(-14, 10); g.quadraticCurveTo(-24, 20, -30, 16); g.stroke();
      g.fillStyle = '#2f8fd4'; rrect(g, -38, 11, 14, 10, 2); g.fillStyle = '#ffffff'; g.fillRect(-38, 11, 14, 3);
    }
  } else { // tanning on a little boat
    const kind = Math.floor(c.look * 4);
    g.fillStyle = 'rgba(0,40,60,.22)'; ell(g, 4, 6, 22, 34);
    if (kind === 0) { // wooden rowboat
      g.fillStyle = '#8a5a2a'; g.beginPath(); g.moveTo(0, -38); g.quadraticCurveTo(22, -20, 18, 26); g.lineTo(-18, 26); g.quadraticCurveTo(-22, -20, 0, -38); g.fill();
      g.fillStyle = '#c8945a'; g.beginPath(); g.moveTo(0, -33); g.quadraticCurveTo(17, -18, 14, 22); g.lineTo(-14, 22); g.quadraticCurveTo(-17, -18, 0, -33); g.fill();
      g.strokeStyle = '#a87440'; g.lineWidth = 1; for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(i * 5, -26 + Math.abs(i) * 4); g.lineTo(i * 5, 22); g.stroke(); }
      g.fillStyle = '#6a4420'; g.fillRect(-22, 14, 44, 3); // oars resting
    } else if (kind === 1) { // inflatable lilo
      const [m1, m2] = TUBES[(c.mood + 1) % 6];
      g.fillStyle = m1; rrect(g, -16, -32, 32, 60, 9); g.fillStyle = m2; for (let i = 0; i < 6; i++) g.fillRect(-16, -26 + i * 10, 32, 3);
      g.fillStyle = m1; rrect(g, -15, -32, 30, 12, 6); // pillow
    } else if (kind === 2) { // pedal boat
      g.fillStyle = '#ffffff'; rrect(g, -20, -34, 40, 64, 14); g.fillStyle = '#2fb0e0'; rrect(g, -17, -30, 34, 56, 11);
      g.fillStyle = '#ffd23a'; circle(g, -12, 22, 5); circle(g, 12, 22, 5); g.fillStyle = '#e8a01a'; circle(g, -12, 22, 2); circle(g, 12, 22, 2);
      g.fillStyle = '#ffffff'; ell(g, 0, -33, 9, 5); g.fillStyle = '#ff8a2a'; circle(g, 0, -37, 2.5);
    } else { // rubber dinghy
      g.lineWidth = 9; g.strokeStyle = '#ff7a2a'; g.beginPath(); g.ellipse(0, -3, 17, 30, 0, 0, 7); g.stroke(); g.fillStyle = '#3a3a44'; ell(g, 0, -3, 12, 25);
      g.strokeStyle = '#2a2a30'; g.lineWidth = 1.5; g.setLineDash([3, 6]); g.beginPath(); g.ellipse(0, -3, 17, 30, 0, 0, 7); g.stroke(); g.setLineDash([]);
    }
    // beach towel, then the sunbather (arms behind head, shades, very red nose)
    g.fillStyle = ['#ff5a8a', '#3ad8c8', '#ffd23a', '#9b5aff'][c.mood % 4]; rrect(g, -12, -28, 24, 52, 3);
    g.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 4; i++) g.fillRect(-12, -22 + i * 13, 24, 2.5);
    g.save(); g.translate(0, -2); g.scale(0.9, 0.9);
    gnome(g, { hat: c.mood + 1, skin: Math.floor(c.look * 11) % 4, suit: c.mood, glasses: '#1a1a2a', armsUp: true, burn: c.mood % 2 === 0, lei: c.mood % 3 === 2 }, t);
    g.restore();
    if (c.mood % 3 === 1) { g.fillStyle = '#ffe25a'; rrect(g, 9, 14, 5, 10, 2); g.fillStyle = '#ff8a2a'; g.fillRect(9, 13, 5, 3); } // sunscreen (unopened)
    if (c.mood % 3 === 0) drink(g, -9, 18, c.mood, t);
  }
  g.restore();
  if (c.kind === 'gnomecyber') { g.save(); g.translate(c.x, c.y); g.scale(s, s); cyberExtra(g, c, t); g.restore(); }
  if (c.pair && c.kind === 'gnometube') { // a buddy tube tied alongside
    const s2 = s, ox = c.x + 58 * s2 * Math.cos(c.a + 1.57), oy = c.y + 58 * s2 * Math.sin(c.a + 1.57);
    drawGnomeCritter(g, { ...c, pair: false, x: ox, y: oy, mood: c.mood + 2, look: (c.look * 7.3) % 1, bob: c.bob + 1 }, t);
  }
}

/* ---------- cybergnomes (Thanks Beta Testers!): chrome hats, laser visors, cyber inner tubes and cyber boats, beta testing gadgets ---------- */
const NEON = ['#3df0ff', '#ff3df0', '#7aff5a', '#ffe25a', '#9b7aff', '#ff7a3d'];
const BUGS = ['BUG FOUND!', 'GG', 'v0.9 BETA', 'LAG?', '10/10', 'PATCH IT', 'NO CLIP!', '+1 XP'];
function cyber(g, c, t, wave) {
  const n1 = NEON[c.mood % 6], n2 = NEON[(c.mood + 2) % 6], pulse = 0.6 + Math.sin(t * 4 + c.bob * 3) * 0.4;
  if (c.ride === false) {} // (just the gnome: riding something drawn elsewhere)
  else if (c.mood % 2) { // a cyber boat: a sleek dark hull with neon edges, light strips and a thruster glowing at the back
    g.fillStyle = 'rgba(0,10,30,.3)'; ell(g, 4, 2, 22, 38);
    const hullPath = () => { g.beginPath(); g.moveTo(0, -46); g.quadraticCurveTo(22, -26, 20, 26); g.lineTo(-20, 26); g.quadraticCurveTo(-22, -26, 0, -46); g.closePath(); };
    g.save(); g.shadowColor = n1; g.shadowBlur = 14 * pulse; g.fillStyle = '#1a1a2e'; hullPath(); g.fill(); g.restore();
    g.strokeStyle = n1; g.lineWidth = 2; hullPath(); g.stroke();
    g.fillStyle = '#2a2a44'; g.beginPath(); g.moveTo(0, -38); g.quadraticCurveTo(15, -22, 14, 21); g.lineTo(-14, 21); g.quadraticCurveTo(-15, -22, 0, -38); g.fill(); // deck
    for (let i = 0; i < 5; i++) { const on = (Math.floor(t * 8) + i) % 5 === 0; g.fillStyle = on ? '#ffffff' : n2; for (const s of [-1, 1]) g.fillRect(s * 17 - 1, -14 + i * 8, 2, 5); } // running lights
    const f = 1 + Math.sin(t * 25 + c.bob) * 0.2; // twin thrusters
    for (const s of [-1, 1]) { g.fillStyle = '#4a5468'; g.fillRect(s * 9 - 4, 25, 8, 5); g.save(); g.shadowColor = n1; g.shadowBlur = 10; g.fillStyle = n1; ell(g, s * 9, 33 + 3 * f, 3.5, 6 * f); g.fillStyle = '#ffffff'; ell(g, s * 9, 31, 1.8, 3 * f); g.restore(); }
  } else {
  // the hover-ring (a cyber inner tube): a dark ring with a glowing neon edge and blinking lights
  g.save(); g.shadowColor = n1; g.shadowBlur = 14 * pulse;
  g.lineWidth = 11; g.strokeStyle = '#1a1a2e'; g.beginPath(); g.ellipse(0, 3, 18, 15, 0, 0, 7); g.stroke();
  g.lineWidth = 2.5; g.strokeStyle = n1; g.beginPath(); g.ellipse(0, 3, 23, 20, 0, 0, 7); g.stroke(); g.beginPath(); g.ellipse(0, 3, 13, 10, 0, 0, 7); g.stroke();
  g.restore();
  for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 + t * 1.5, on = (Math.floor(t * 6) + i) % 3 === 0; g.fillStyle = on ? '#ffffff' : n2; circle(g, Math.cos(a) * 18, 3 + Math.sin(a) * 15, on ? 1.8 : 1.3); }
  g.fillStyle = 'rgba(61,240,255,.22)'; ell(g, 0, 3, 12, 9.5); // glow under the ring
  }
  // the cybergnome: silver suit with circuit lines, one robot arm holding a glowing handheld
  g.fillStyle = '#2a2f44'; for (const s of [-1, 1]) rrect(g, s * 6 - 3.6, 6, 7.2, 17, 3); // tech pants, all the way down
  g.fillStyle = '#1e2234'; rrect(g, -3, 6, 6, 4, 1.5); // (between the legs)
  for (const s of [-1, 1]) { g.fillStyle = '#4a5270'; rrect(g, s * 6 - 2.6, 13.5, 5.2, 3.4, 1.2); g.fillStyle = n2; g.fillRect(s * 6 - 2, 15, 4, 0.7); } // knee pads with a light strip
  g.fillStyle = n1; for (const s of [-1, 1]) ell(g, s * 6, 24, 4, 3); // light-up boots
  g.fillStyle = '#c8d0e0'; ell(g, 0, 2, 11, 10); // chrome suit
  g.strokeStyle = n1; g.lineWidth = 1; g.beginPath(); g.moveTo(-6, -2); g.lineTo(-2, 2); g.lineTo(-2, 8); g.moveTo(6, -1); g.lineTo(3, 3); g.lineTo(5, 9); g.stroke();
  g.fillStyle = n1; circle(g, -2, 8, 1.3); circle(g, 5, 9, 1.3);
  // a techy belt: a dark metal band with glowing seams and little lit studs
  g.fillStyle = '#3a4258'; rrect(g, -10.6, 4.6, 21.2, 3.8, 1.6);
  g.fillStyle = '#5a6684'; g.fillRect(-10.2, 5, 20.4, 0.8);
  g.strokeStyle = n1; g.lineWidth = 0.5; g.beginPath(); g.moveTo(-10, 4.9); g.lineTo(10, 4.9); g.moveTo(-10, 8.1); g.lineTo(10, 8.1); g.stroke();
  for (const x of [-8.2, -6, 6, 8.2]) { g.fillStyle = Math.floor(t * 4 + x) % 3 ? n1 : '#ffffff'; circle(g, x, 6.5, 0.6); }
  // a big bling buckle: gold frame, a glowing gem, and a sparkle that sweeps across it
  g.fillStyle = '#7a5a00'; rrect(g, -6.4, 2.4, 12.8, 8.4, 2);
  const bk = g.createLinearGradient(-6, 2.6, 6, 10.4); bk.addColorStop(0, '#fff6b8'); bk.addColorStop(0.4, '#ffd23a'); bk.addColorStop(0.7, '#e8a010'); bk.addColorStop(1, '#fff0a0');
  g.fillStyle = bk; rrect(g, -5.9, 2.9, 11.8, 7.4, 1.7);
  g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 0.4; g.strokeRect(-5, 3.7, 10, 5.8);
  for (const [x, y] of [[-4.6, 4.1], [4.6, 4.1], [-4.6, 9.1], [4.6, 9.1]]) { g.fillStyle = '#ffffff'; circle(g, x, y, 0.55); } // corner studs
  g.fillStyle = '#2a2a3e'; rrect(g, -3.2, 4.4, 6.4, 4.2, 1);
  g.fillStyle = n2; circle(g, 0, 6.5, 1.8); g.fillStyle = n1; circle(g, 0, 6.5, 1); g.fillStyle = 'rgba(255,255,255,.9)'; circle(g, -0.6, 5.9, 0.5);
  const sw = ((t * 0.8 + c.bob) % 1.6) - 0.3; if (sw > 0 && sw < 1) { g.fillStyle = `rgba(255,255,255,${Math.sin(sw * Math.PI) * 0.9})`; g.save(); g.translate(-5.5 + sw * 11, 6.5); g.rotate(0.5); g.fillRect(-0.5, -4.4, 1, 8.8); g.restore(); }
  for (let i = 0; i < 2; i++) { const k = (t * 1.3 + i * 0.5 + c.bob) % 1; g.fillStyle = `rgba(255,255,220,${Math.sin(k * Math.PI)})`; const px = i ? 6.2 : -6.2, py = i ? 2.6 : 10.2, r = 1.6 * Math.sin(k * Math.PI); g.beginPath(); for (let j = 0; j < 8; j++) { const a = j * Math.PI / 4, rr = j % 2 ? r * 0.3 : r; g.lineTo(px + Math.cos(a) * rr, py + Math.sin(a) * rr); } g.fill(); } // bling sparkles
  if (c.pose === 'wheel' || c.pose === 'bar') { // both hands forward on a steering wheel or a tow bar (just below the belt)
    g.fillStyle = '#ffd2b0'; g.save(); g.translate(-10, -1); g.rotate(-0.25); rrect(g, -2.5, 0, 5, 13, 2.5); g.restore();
    g.save(); g.translate(10, -1); g.rotate(0.25); g.fillStyle = '#6a7488'; rrect(g, -2.5, 0, 5, 7, 2); g.fillStyle = '#8a94a8'; rrect(g, -2.2, 6.5, 4.4, 6.5, 2); g.restore();
  } else {
  // arms: a real one waving, a robot one (segments + claw) holding the gadget
  g.fillStyle = '#ffd2b0'; g.save(); g.translate(-10, -1); g.rotate(0.5 + wave * 0.9); rrect(g, -2.5, 0, 5, 12, 2.5); g.restore();
  g.save(); g.translate(10, -1); g.rotate(-0.9); g.fillStyle = '#6a7488'; rrect(g, -2.5, 0, 5, 6, 2); g.fillStyle = '#8a94a8'; rrect(g, -2.2, 6, 4.4, 6, 2); g.fillStyle = n2; circle(g, 0, 6, 1.6); g.restore();
  // the gadget: a handheld game with a glowing screen (beta testing, obviously)
  g.save(); g.translate(17, 6); g.rotate(-0.3);
  g.fillStyle = '#2a2a3e'; rrect(g, -7, -4.5, 14, 9, 3); g.fillStyle = n1; g.globalAlpha = 0.5 + pulse * 0.5; g.fillRect(-3.5, -3, 7, 6); g.globalAlpha = 1;
  g.fillStyle = '#ff3a6a'; circle(g, 5, -1, 1); g.fillStyle = '#ffe25a'; circle(g, 5, 1.6, 1); g.fillStyle = '#9aa4b8'; g.fillRect(-6, -0.6, 2.4, 1.2); g.fillRect(-5.4, -1.2, 1.2, 2.4);
  g.restore();
  }
  // beard with a few lit circuit traces, face, laser visor
  g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(-8, -12); g.quadraticCurveTo(-10, -1, 0, 3); g.quadraticCurveTo(10, -1, 8, -12); g.closePath(); g.fill();
  g.strokeStyle = n2; g.globalAlpha = 0.7; g.lineWidth = 0.8; g.beginPath(); g.moveTo(-3, -9); g.lineTo(-3, -4); g.lineTo(-1, -2); g.moveTo(3, -9); g.lineTo(3, -5); g.lineTo(1, -2); g.stroke(); g.globalAlpha = 1;
  g.fillStyle = '#ffd2b0'; ell(g, 0, -15, 7, 6);
  g.fillStyle = '#ff9a8a'; circle(g, 0, -13, 2.8);
  g.fillStyle = '#ffffff'; ell(g, 0, -11, 5.5, 1.6);
  g.fillStyle = '#ffffff'; rrect(g, -8.1, -19.1, 16.2, 4.8, 2.3); g.fillStyle = n2; rrect(g, -7.7, -18.7, 15.4, 4, 2); // visor rim
  g.fillStyle = '#0c1220'; rrect(g, -7, -18.1, 14, 2.8, 1.4); // dark tinted glass
  g.fillStyle = 'rgba(255,255,255,.35)'; rrect(g, -6.4, -17.9, 5, 0.8, 0.4); // glint
  const scan = ((t * 1.6 + c.bob) % 1) * 11 - 5.5; g.fillStyle = n2; g.fillRect(scan, -17.6, 1.6, 1.8); // scanning light
  // chrome hat with LED rings and a blinking antenna tip
  const hg = g.createLinearGradient(-8, -30, 8, -20); hg.addColorStop(0, '#f2f6ff'); hg.addColorStop(0.5, '#8a94ac'); hg.addColorStop(1, '#dfe6f4');
  g.fillStyle = hg; g.beginPath(); g.moveTo(-8, -19); g.quadraticCurveTo(-5, -30, 2, -37); g.quadraticCurveTo(4, -28, 8, -19); g.closePath(); g.fill();
  g.strokeStyle = n2; g.lineWidth = 1.4; for (const k of [0.3, 0.6]) { const y = -19 - k * 16, w = 8 * (1 - k * 0.8); g.beginPath(); g.moveTo(-w, y); g.lineTo(w * 0.9, y + 1); g.stroke(); }
  g.save(); g.shadowColor = n2; g.shadowBlur = 10; g.fillStyle = Math.floor(t * 3 + c.mood) % 2 ? n2 : '#ffffff'; circle(g, 2, -38, 2.4); g.restore();
}
// floating over some of them (drawn upright, whichever way the gnome is facing): a trophy, a hologram bubble or a drone
function cyberExtra(g, c, t) {
  const n1 = NEON[c.mood % 6], n2 = NEON[(c.mood + 2) % 6];
  if (c.look < 0.35) { // the Best Beta Tester trophy, spinning slowly
    g.save(); g.translate(-24, -22 + Math.sin(t * 2 + c.bob) * 2); g.scale(Math.cos(t * 1.5 + c.mood), 1);
    g.fillStyle = '#ffd23a'; g.beginPath(); g.moveTo(-5, -6); g.lineTo(5, -6); g.quadraticCurveTo(5, 2, 0, 3); g.quadraticCurveTo(-5, 2, -5, -6); g.fill();
    g.fillRect(-1, 3, 2, 3); g.fillRect(-4, 6, 8, 2); g.strokeStyle = '#ffd23a'; g.lineWidth = 1.2; g.beginPath(); g.arc(-5, -3, 2.5, Math.PI * 0.5, Math.PI * 1.5); g.arc(5, -3, 2.5, -Math.PI * 0.5, Math.PI * 0.5); g.stroke();
    g.restore();
  } else if (c.look < 0.75) { // hologram speech bubble
    const msg = BUGS[(c.mood + Math.floor(t / 3 + c.look * 7)) % BUGS.length], fl = 0.75 + Math.sin(t * 20) * 0.08;
    g.save(); g.translate(0, -50); g.globalAlpha = fl; g.font = '900 7px Nunito, sans-serif'; const w = g.measureText(msg).width + 8;
    g.fillStyle = 'rgba(20,40,70,.7)'; rrect(g, -w / 2, -6, w, 11, 3); g.strokeStyle = n1; g.lineWidth = 0.8; g.strokeRect(-w / 2, -6, w, 11);
    g.fillStyle = n1; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(msg, 0, 0); g.globalAlpha = 1; g.restore();
  } else { // a little helper drone orbiting
    const a = t * 2 + c.bob, dx = Math.cos(a) * 30, dy = Math.sin(a) * 24 - 4;
    g.fillStyle = '#4a5468'; rrect(g, dx - 5, dy - 3, 10, 6, 2); g.fillStyle = 'rgba(200,220,255,.5)'; for (const s of [-1, 1]) circle(g, dx + s * 6, dy - 3, 3.2);
    g.fillStyle = n2; circle(g, dx, dy, 1.4);
  }
}

/* ---------- party yachts (seen from above, bow pointing downstream: +x) ---------- */
// a gnome standing on deck, seen from above: hat cone (a spiral to its tip), beard poking out the front, arms
function deckGnome(g, x, y, hat, k, t, throwing, extra) {
  return deckGnome34(g, x, y, hat, k, t, throwing, extra); // 3/4 view (8.2); the old top-down drawing below is kept for reference
  g.save(); g.translate(x, y); g.scale(k, k);
  g.fillStyle = 'rgba(0,0,0,.2)'; ell(g, 3, 3, 10, 9);
  const arm = throwing ? -1.2 + Math.sin(t * 20) * 0.3 : Math.sin(t * 3 + x) * 0.5;
  g.fillStyle = extra?.shirt || '#2f6fd4'; ell(g, 0, 0, 9, 8); // shoulders
  g.fillStyle = '#ffd2b0'; g.save(); g.translate(0, 7); g.rotate(arm); rrect(g, -2, 0, 4, 11, 2); if (throwing) { g.fillStyle = '#ffd23a'; circle(g, 0, 12, 3.5); } g.restore();
  g.save(); g.translate(0, -7); g.rotate(-arm * 0.5 + Math.PI); rrect(g, -2, 0, 4, 9, 2); g.restore();
  if (extra?.chain) { g.strokeStyle = '#ffd23a'; g.lineWidth = 1.5; g.beginPath(); g.arc(1, 0, 7, -1.2, 1.2); g.stroke(); }
  if (extra?.lei) { const L = ['#ff4f9b', '#ffd23a', '#ffffff']; for (let i = 0; i < 7; i++) { const a = -1.3 + i * 0.43; g.fillStyle = L[i % 3]; circle(g, Math.cos(a) * 7, Math.sin(a) * 7, 1.8); } }
  g.fillStyle = '#ffffff'; ell(g, 6, 0, 5, 4.5); // beard (facing the river)
  g.fillStyle = HAT[hat % 6]; circle(g, 0, 0, 6.5);
  g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 1; g.beginPath(); for (let i = 0; i < 20; i++) { const a = i * 0.6, r = 6 - i * 0.28; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.stroke();
  g.fillStyle = 'rgba(255,255,255,.45)'; circle(g, -1.5, -1.5, 1.6);
  if (extra?.shades) { g.fillStyle = '#111'; g.fillRect(4, -3.5, 2.2, 7); }
  if (extra?.captain) { g.fillStyle = '#ffffff'; circle(g, 0, 0, 3); g.fillStyle = '#1a2a5a'; ell(g, 3, 0, 1.5, 3); }
  g.restore();
}

export function drawYachts(g, run, x0, x1) {
  const Y = run.world.yachts; if (!Y || !Y.length) return;
  for (const yc of Y) {
    if (yc.state === 'wait' || yc.x < x0 - 500 || yc.x > x1 + 500) continue;
    const bob = Math.sin(yc.bob * 1.3) * 0.015, t = run.t;
    g.save(); g.translate(yc.x, yc.y); g.rotate(Math.sin(yc.bob * 0.7) * 0.03); g.scale(1 + bob, 1 + bob);
    // wake
    g.lineCap = 'round';
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { g.strokeStyle = `rgba(255,255,255,${0.55 - i * 0.15})`; g.lineWidth = 9 - i * 3; g.beginPath(); g.moveTo(-150, s * (40 + i * 6)); g.quadraticCurveTo(-280, s * (70 + i * 14 + Math.sin(t * 3 + i) * 5), -430, s * (120 + i * 26)); g.stroke(); }
    for (let i = 0; i < 9; i++) { const k = ((t * 0.8 + i / 9) % 1), x = -170 - k * 260, w = 20 + k * 70; g.fillStyle = `rgba(255,255,255,${0.35 * (1 - k)})`; ell(g, x, Math.sin(i * 2.3) * w * 0.6, 8 + k * 10, 5 + k * 6); }
    if (yc.skin === 'golden') golden(g, yc, t); else if (yc.skin === 'tiki') tiki(g, yc, t); else classic(g, yc, t);
    g.restore();
  }
}
// hull outline: a long pointed boat shape (bow at +x)
function hull(g, L, W) { g.beginPath(); g.moveTo(L, 0); g.bezierCurveTo(L * 0.6, -W, -L * 0.6, -W, -L * 0.82, -W * 0.85); g.lineTo(-L * 0.82, W * 0.85); g.bezierCurveTo(-L * 0.6, W, L * 0.6, W, L, 0); g.closePath(); }
const gnomeCrew = (yc, i) => ({ hat: Math.floor(yc.seed * 17 + i * 5), throwing: yc.throwT > 0 && yc.thrower === i });

function classic(g, yc, t) {
  g.fillStyle = 'rgba(0,30,60,.3)'; g.save(); g.translate(10, 14); hull(g, 190, 70); g.fill(); g.restore();
  g.fillStyle = '#ffffff'; hull(g, 190, 70); g.fill();
  g.strokeStyle = '#1a2a6a'; g.lineWidth = 7; hull(g, 186, 66); g.stroke();
  g.fillStyle = '#c8945a'; hull(g, 172, 56); g.fill(); // teak deck
  g.strokeStyle = 'rgba(90,50,20,.35)'; g.lineWidth = 1; for (let i = -5; i <= 5; i++) { g.beginPath(); g.moveTo(-140, i * 9); g.lineTo(150 - Math.abs(i) * 14, i * 9); g.stroke(); }
  g.fillStyle = '#f4f6fa'; rrect(g, -60, -40, 150, 80, 26); g.fillStyle = '#e2e6ee'; rrect(g, -40, -30, 110, 60, 20); // cabin + upper deck
  g.fillStyle = '#2a4a8a'; for (const s of [-1, 1]) rrect(g, -50, s * 38 - 4, 130, 8, 4); g.fillStyle = 'rgba(160,220,255,.7)'; rrect(g, 60, -22, 18, 44, 8); // windows, windscreen
  g.fillStyle = '#1a2a6a'; circle(g, 30, 0, 10); g.fillStyle = '#ffffff'; circle(g, 30, 0, 4); // radar dome
  // sun loungers at the back + a pennant
  for (const s of [-1, 1]) { g.fillStyle = '#ffffff'; rrect(g, -140, s * 22 - 8, 46, 16, 5); g.fillStyle = '#2f6fd4'; rrect(g, -136, s * 22 - 6, 38, 12, 4); }
  g.fillStyle = '#e8323c'; g.beginPath(); g.moveTo(-160, 0); g.lineTo(-195, -8 + Math.sin(t * 6) * 3); g.lineTo(-160, -14); g.fill();
  // champagne bucket
  g.fillStyle = '#c8ccd4'; circle(g, -90, 0, 9); g.fillStyle = '#2a5a2a'; circle(g, -92, -2, 3); circle(g, -87, 3, 3);
  for (let i = 0; i < 3; i++) { const c = gnomeCrew(yc, i); deckGnome(g, -80 + i * 55, -yc.side * 40, c.hat, 2.1, t, c.throwing, { captain: i === 1, shirt: ['#ffffff', '#1a2a6a', '#e8323c'][i] }); }
  deckGnome(g, 118, 0, Math.floor(yc.seed * 13), 1.9, t, false, { captain: true, shirt: '#1a2a6a' }); // the skipper
}
function golden(g, yc, t) {
  g.fillStyle = 'rgba(0,20,40,.35)'; g.save(); g.translate(12, 16); hull(g, 220, 80); g.fill(); g.restore();
  const gr = g.createLinearGradient(0, -80, 0, 80); gr.addColorStop(0, '#fff2a0'); gr.addColorStop(0.5, '#ffc21a'); gr.addColorStop(1, '#b8860b');
  g.fillStyle = gr; hull(g, 220, 80); g.fill();
  g.strokeStyle = '#7a5a00'; g.lineWidth = 3; hull(g, 214, 76); g.stroke();
  g.fillStyle = '#1a1a22'; hull(g, 196, 62); g.fill(); // black glass deck
  g.fillStyle = '#ffd23a'; rrect(g, -80, -48, 190, 96, 30); g.fillStyle = '#2a2a34'; rrect(g, -66, -38, 162, 76, 24);
  // helipad at the bow, hot tub at the back
  g.fillStyle = '#3a3a46'; circle(g, 150, 0, 30); g.strokeStyle = '#ffd23a'; g.lineWidth = 3; g.beginPath(); g.arc(150, 0, 24, 0, 7); g.stroke();
  g.fillStyle = '#ffd23a'; g.font = '900 26px Nunito, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('G', 150, 1);
  g.fillStyle = '#ffd23a'; circle(g, -150, 0, 34); g.fillStyle = '#4ae0ff'; circle(g, -150, 0, 28);
  g.fillStyle = 'rgba(255,255,255,.7)'; for (let i = 0; i < 8; i++) { const a = i * 0.8 + t * 1.5; circle(g, -150 + Math.cos(a) * (8 + (i % 3) * 6), Math.sin(a) * (8 + (i % 3) * 6), 2 + (i % 2)); }
  deckGnome(g, -150, -6, Math.floor(yc.seed * 7), 1.8, t, false, { shades: true, chain: true, shirt: '#ffd2b0', tub: '#4ae0ff' }); // in the hot tub
  for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { g.fillStyle = '#ffd23a'; rrect(g, 50 + i * 34, s * 22 - 8, 28, 16, 5); g.fillStyle = '#ffffff'; rrect(g, 53 + i * 34, s * 22 - 6, 22, 12, 4); }
  // a disco ball over the deck with sparkles
  g.fillStyle = '#d8dce8'; circle(g, 20, 0, 13); g.fillStyle = '#9aa0b0'; for (let i = 0; i < 6; i++) g.fillRect(9, -12 + i * 4.4, 22, 1);
  for (let i = 0; i < 5; i++) { const a = t * 2 + i * 1.26, r = 40 + Math.sin(t * 5 + i) * 10; g.fillStyle = ['#ff5ad8', '#5affff', '#ffe25a', '#7aff5a', '#ffffff'][i]; g.globalAlpha = 0.6 + Math.sin(t * 8 + i) * 0.3; circle(g, 20 + Math.cos(a) * r, Math.sin(a) * r * 0.8, 3.5); }
  g.globalAlpha = 1;
  for (let i = 0; i < 3; i++) { const c = gnomeCrew(yc, i); deckGnome(g, -60 + i * 58, -yc.side * 36, c.hat, 2.2, t, c.throwing, { shades: true, chain: true, shirt: ['#1a1a22', '#ffffff', '#ff5ad8'][i] }); }
  // gold sparkle glints on the hull
  for (let i = 0; i < 4; i++) { const k = (t * 0.7 + i * 0.25) % 1, x = -180 + k * 380, y = (i % 2 ? 1 : -1) * 70; g.fillStyle = `rgba(255,255,255,${Math.sin(k * Math.PI)})`; star(g, x, y, 7); }
}
function tiki(g, yc, t) {
  // a flamingo floaty towed behind on a rope
  g.strokeStyle = '#f0e0b0'; g.lineWidth = 2; g.beginPath(); g.moveTo(-170, 0); g.quadraticCurveTo(-230, 20 + Math.sin(t) * 10, -280, 10); g.stroke();
  g.save(); g.translate(-300, 10 + Math.sin(t * 1.3) * 6); g.rotate(Math.sin(t * 0.8) * 0.15);
  g.fillStyle = '#ff7ab8'; ell(g, 0, 0, 26, 18); g.fillStyle = '#ff9ac8'; ell(g, -4, -4, 18, 10); g.fillStyle = '#ff7ab8'; rrect(g, 18, -4, 22, 8, 4); circle(g, 42, 0, 8);
  g.fillStyle = '#ffffff'; circle(g, 45, -2, 2.5); g.fillStyle = '#1a1a1a'; circle(g, 45.5, -2, 1.2); g.fillStyle = '#2a2a2a'; g.beginPath(); g.moveTo(49, -2); g.lineTo(56, 4); g.lineTo(48, 4); g.fill();
  deckGnome(g, -2, 0, Math.floor(yc.seed * 11) + 2, 1.2, t, false, { lei: true, shades: true, shirt: '#ffd2b0', tub: '#ff9ac8' });
  g.restore();
  // two bamboo pontoons
  g.fillStyle = 'rgba(0,30,40,.3)'; for (const s of [-1, 1]) { rrect(g, -160, s * 58 - 18, 330, 36, 18); }
  for (const s of [-1, 1]) {
    g.fillStyle = '#b88a3a'; rrect(g, -170, s * 52 - 20, 340, 40, 20);
    g.strokeStyle = '#7a5a1a'; g.lineWidth = 2; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(-150 + i * 38, s * 52 - 19); g.lineTo(-150 + i * 38, s * 52 + 19); g.stroke(); }
    g.fillStyle = 'rgba(255,255,255,.2)'; rrect(g, -165, s * 52 - 16, 330, 8, 4);
  }
  g.fillStyle = '#d8b070'; rrect(g, -140, -46, 270, 92, 8); // plank deck
  g.strokeStyle = 'rgba(120,80,30,.4)'; g.lineWidth = 1; for (let i = 0; i < 14; i++) { g.beginPath(); g.moveTo(-140 + i * 20, -46); g.lineTo(-140 + i * 20, 46); g.stroke(); }
  // tiki torches at the corners
  for (const [x, y] of [[-130, -40], [-130, 40], [120, -40], [120, 40]]) {
    g.fillStyle = '#6a4420'; circle(g, x, y, 6);
    const f = 1 + Math.sin(t * 12 + x) * 0.2; g.fillStyle = '#ff7a1a'; ell(g, x + 3, y, 9 * f, 6); g.fillStyle = '#ffe25a'; ell(g, x + 2, y, 5 * f, 3.5);
    g.fillStyle = 'rgba(255,160,40,.15)'; circle(g, x, y, 26);
  }
  for (let i = 0; i < 3; i++) { const c = gnomeCrew(yc, i); deckGnome(g, -118 + i * 40, -yc.side * 30, c.hat, 2.1, t, c.throwing, { lei: true, shirt: ['#ff5a8a', '#3ac87a', '#ffd23a'][i] }); }
  // thatched palm-leaf roof over the bar
  g.save(); g.translate(30, 0);
  g.fillStyle = 'rgba(0,0,0,.2)'; circle(g, 8, 10, 52);
  for (let i = 0; i < 12; i++) { g.save(); g.rotate(i * Math.PI / 6 + 0.1); g.fillStyle = i % 2 ? '#5aa83a' : '#3a8a2a'; g.beginPath(); g.ellipse(26, 0, 30, 11, 0, 0, 7); g.fill(); g.restore(); }
  g.fillStyle = '#c8a04a'; circle(g, 0, 0, 10); g.fillStyle = '#8a6a2a'; circle(g, 0, 0, 5);
  g.restore();
  // a ukulele gnome strumming at the bow, with music notes
  deckGnome(g, 108, 0, Math.floor(yc.seed * 5) + 4, 1.9, t, false, { lei: true, shades: true, shirt: '#ff8a2a' });
  g.fillStyle = '#ffffff'; g.font = '900 18px Nunito, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let i = 0; i < 3; i++) { const k = (t * 0.6 + i / 3) % 1; g.globalAlpha = 1 - k; g.fillText(i % 2 ? '♪' : '♫', 160 + k * 40, -10 - k * 60 + Math.sin(k * 9) * 6); }
  g.globalAlpha = 1;
}
function star(g, x, y, r) { g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, rr = i % 2 ? r * 0.3 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); g.fill(); }

/* ---------- gold flying through the air ---------- */
export function drawGoldToss(g, run) {
  const L = run.world.goldtoss; if (!L || !L.length) return;
  for (const p of L) {
    const f = Math.min(1, p.t / p.dur), x = p.x0 + (p.x1 - p.x0) * f, y = p.y0 + (p.y1 - p.y0) * f, h = Math.sin(f * Math.PI) * 150;
    g.fillStyle = 'rgba(0,30,40,.25)'; ell(g, x, y, 10 * (0.6 + f * 0.4), 6 * (0.6 + f * 0.4)); // shadow on the water
    g.save(); g.translate(x, y - h); g.rotate(p.t * p.spin); g.scale(1.7, 1.7);
    if (p.bag && p.skin === 'golden') { g.fillStyle = '#b8860b'; rrect(g, -13, -7, 26, 14, 2); g.fillStyle = '#ffd23a'; rrect(g, -11, -5, 22, 10, 2); g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(-9, -4, 10, 2); } // gold bar
    else if (p.bag) { g.fillStyle = '#a87a3a'; circle(g, 0, 2, 12); g.fillStyle = '#8a5a2a'; ell(g, 0, -10, 6, 3); g.fillStyle = '#ffd23a'; g.font = '900 13px Nunito, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('$', 0, 3); } // money bag
    else { g.fillStyle = '#c8960a'; circle(g, 0, 0, 8); g.fillStyle = '#ffd23a'; ell(g, 0, 0, 8 * Math.abs(Math.cos(p.t * 8)) + 1, 8); }
    g.restore();
    if (f > 0.15 && f < 0.85) { g.fillStyle = 'rgba(255,240,150,.7)'; star(g, x - (p.x1 - p.x0) * 0.04, y - h + 6, 4); }
  }
}

/* ---------- bank scenery ---------- */
const umbrella = (g, x, y, r, c1, c2, t, h) => {
  g.fillStyle = 'rgba(0,0,0,.15)'; ell(g, x + 6, y + 7, r, r * 0.9);
  for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? c2 : c1; g.beginPath(); g.moveTo(x, y); g.arc(x, y, r, i * Math.PI / 4 + h, (i + 1) * Math.PI / 4 + h); g.closePath(); g.fill(); }
  g.fillStyle = '#ffffff'; circle(g, x, y, r * 0.12);
};
const palm = (g, x, y, r, c, t, h) => {
  g.fillStyle = 'rgba(0,0,0,.15)'; ell(g, x + 8, y + 8, r * 1.1, r * 0.9);
  for (let i = 0; i < 7; i++) { const a = i * 0.9 + h * 6 + Math.sin(t * 1.2 + i) * 0.06; g.fillStyle = i % 2 ? c : '#2f7a2a'; g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.ellipse(r * 0.55, 0, r * 0.6, r * 0.18, 0, 0, 7); g.fill(); g.restore(); }
  g.fillStyle = '#8a6a3a'; circle(g, x, y, r * 0.16); g.fillStyle = '#6a4a20'; circle(g, x - 3, y + 2, r * 0.07); circle(g, x + 3, y - 1, r * 0.07);
};
const torch = (g, x, y, t) => { g.fillStyle = '#6a4420'; circle(g, x, y, 5); const f = 1 + Math.sin(t * 11 + x) * 0.25; g.fillStyle = 'rgba(255,150,40,.2)'; circle(g, x, y - 2, 18); g.fillStyle = '#ff7a1a'; ell(g, x, y - 4, 6 * f, 8 * f); g.fillStyle = '#ffe25a'; ell(g, x, y - 3, 3 * f, 4.5 * f); };
export const GNOME_DECOR = {
  beachbar(g, x, y, r, c, h, t, c2) { // umbrellas, palms, loungers and the odd beach ball
    if (h < 0.35) umbrella(g, x, y, r * 0.9, c2 || '#ff5a8a', '#ffffff', t, h);
    else if (h < 0.7) palm(g, x, y, r * 1.2, c, t, h);
    else if (h < 0.88) { g.fillStyle = 'rgba(0,0,0,.15)'; rrect(g, x - r * 0.3 + 5, y - r * 0.7 + 5, r * 0.6, r * 1.4, 4); g.fillStyle = '#ffffff'; rrect(g, x - r * 0.3, y - r * 0.7, r * 0.6, r * 1.4, 4); g.fillStyle = c2 || '#3ad8c8'; for (let i = 0; i < 4; i++) g.fillRect(x - r * 0.25, y - r * 0.6 + i * r * 0.33, r * 0.5, r * 0.15); }
    else { const k = r * 0.35; g.fillStyle = 'rgba(0,0,0,.15)'; circle(g, x + 4, y + 4, k); for (let i = 0; i < 6; i++) { g.fillStyle = ['#ff3a3a', '#ffffff', '#3a8aff', '#ffffff', '#ffd23a', '#ffffff'][i]; g.beginPath(); g.moveTo(x, y); g.arc(x, y, k, i * Math.PI / 3 + t, (i + 1) * Math.PI / 3 + t); g.closePath(); g.fill(); } }
  },
  marina(g, x, y, r, c, h, t, c2) { // palms, dock posts with rope, and party string lights
    if (h < 0.45) palm(g, x, y, r * 1.2, c, t, h);
    else if (h < 0.8) {
      g.fillStyle = 'rgba(0,0,0,.15)'; g.fillRect(x - r + 5, y - 8 + 5, r * 2, 16);
      g.fillStyle = '#b88a5a'; g.fillRect(x - r, y - 8, r * 2, 16); g.strokeStyle = '#8a6a3a'; g.lineWidth = 1; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(x - r + i * r / 3, y - 8); g.lineTo(x - r + i * r / 3, y + 8); g.stroke(); }
      g.fillStyle = '#6a4a2a'; circle(g, x - r, y, 5); circle(g, x + r, y, 5);
    } else {
      g.strokeStyle = '#3a3a3a'; g.lineWidth = 1; g.beginPath(); g.moveTo(x - r, y); g.quadraticCurveTo(x, y + r * 0.5, x + r, y); g.stroke();
      for (let i = 0; i <= 6; i++) { const k = i / 6, bx = x - r + k * 2 * r, by = y + Math.sin(k * Math.PI) * r * 0.25; g.fillStyle = ['#ff5ad8', '#ffe25a', '#5affff', '#7aff5a'][i % 4]; g.globalAlpha = 0.6 + Math.sin(t * 4 + i) * 0.4; circle(g, bx, by, 3.5); }
      g.globalAlpha = 1;
    }
  },
  tikibeach(g, x, y, r, c, h, t) { // palms, tiki torches and tiki statues
    if (h < 0.45) palm(g, x, y, r * 1.2, c, t, h);
    else if (h < 0.75) { torch(g, x - r * 0.4, y, t); torch(g, x + r * 0.4, y + 4, t); }
    else {
      g.fillStyle = 'rgba(0,0,0,.18)'; ell(g, x + 6, y + 6, r * 0.45, r * 0.35);
      g.fillStyle = '#8a5a2a'; rrect(g, x - r * 0.4, y - r * 0.35, r * 0.8, r * 0.7, 6);
      g.fillStyle = '#5a3a1a'; g.fillRect(x - r * 0.28, y - r * 0.15, r * 0.18, r * 0.1); g.fillRect(x + r * 0.1, y - r * 0.15, r * 0.18, r * 0.1); g.fillRect(x - r * 0.22, y + r * 0.1, r * 0.44, r * 0.1);
      torch(g, x + r * 0.6, y, t);
    }
  },
};

