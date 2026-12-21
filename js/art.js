import { parseSynth, isSynth, TRAITS, legendOf } from './synth-data.js';
// Block drawings, seen from above. Each part is drawn on a 24×24 square, front facing right.

function base(g, fill, edge, light) {
  g.fillStyle = edge; g.fillRect(0, 0, 24, 24);
  g.fillStyle = fill; g.fillRect(1, 1, 22, 22);
  g.fillStyle = light; g.fillRect(1, 1, 22, 3); g.fillRect(1, 1, 3, 22);
  g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(1, 20, 22, 3); g.fillRect(20, 1, 3, 22);
}
const dot = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };

import { ghostPlankArt } from './game/theme-art-x.js';
import { toyPlankArt } from './game/theme-art-y.js';
const ART = {
  ghostplank: ghostPlankArt,
  toyplank: toyPlankArt,
  iron(g) { // riveted iron plate
    base(g, '#a3adb7', '#59626b', '#d5dde4');
    g.fillStyle = '#8b959e'; g.fillRect(4, 4, 16, 16);
    g.fillStyle = '#5b646d'; [[5, 5], [19, 5], [5, 19], [19, 19], [12, 5], [12, 19]].forEach(([x, y]) => dot(g, x, y, 1.5));
  },
  ward(g) { // purple plate with a glowing rune
    base(g, '#6d4fb3', '#33215e', '#9a80d9');
    g.strokeStyle = '#d9c8ff'; g.lineWidth = 1.6; g.beginPath(); g.arc(12, 12, 6.5, 0, 7); g.stroke();
    g.beginPath(); g.moveTo(12, 6); g.lineTo(12, 18); g.moveTo(7, 9); g.lineTo(17, 15); g.moveTo(17, 9); g.lineTo(7, 15); g.stroke();
    g.fillStyle = 'rgba(217,200,255,.35)'; dot(g, 12, 12, 3);
  },
  cannon(g) { // cannon on a deck block, barrel pointing to the front
    base(g, '#8a5a2b', '#4a2c10', '#b07a44');
    g.fillStyle = '#26282c'; g.beginPath(); g.roundRect(5, 8, 15, 8, 3); g.fill();
    g.fillRect(17, 7, 7, 10); g.fillStyle = '#000'; dot(g, 23, 12, 2.2);
    g.fillStyle = '#5a5f68'; g.fillRect(7, 9, 9, 2);
    g.fillStyle = '#3a2410'; dot(g, 7, 17.5, 2.4); dot(g, 15, 17.5, 2.4); dot(g, 7, 6.5, 2.4); dot(g, 15, 6.5, 2.4);
  },
  booster(g) { // rocket nozzle pointing back
    base(g, '#e8742a', '#8a3a0a', '#ffa45c');
    g.fillStyle = '#3a3f46'; g.beginPath(); g.moveTo(10, 6); g.lineTo(10, 18); g.lineTo(0, 21); g.lineTo(0, 3); g.closePath(); g.fill();
    g.fillStyle = '#ffd65a'; g.beginPath(); g.moveTo(1, 8); g.lineTo(-4, 12); g.lineTo(1, 16); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.moveTo(14, 8); g.lineTo(20, 12); g.lineTo(14, 16); g.fill();
  },
  bubble(g) { // shield emitter: a glowing orb
    base(g, '#2f5f7a', '#16323f', '#4f86a3');
    const gr = g.createRadialGradient(10, 10, 1, 12, 12, 9);
    gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.4, '#8fe3ff'); gr.addColorStop(1, 'rgba(95,200,240,.2)');
    g.fillStyle = gr; dot(g, 12, 12, 8.5);
    g.strokeStyle = 'rgba(220,250,255,.9)'; g.lineWidth = 1; g.beginPath(); g.arc(12, 12, 8.5, 0, 7); g.stroke();
  },
  spring(g) { // tow magnet (the old spring's slot): a blue horseshoe magnet with a tow hook
    base(g, '#2a4a6a', '#14263a', '#3f6f9a');
    g.strokeStyle = '#3fa8ff'; g.lineWidth = 4.5; g.beginPath(); g.arc(12, 11, 6.5, Math.PI, 0); g.stroke();
    g.fillStyle = '#e8eef4'; g.fillRect(3.2, 10, 4.6, 5); g.fillRect(16.2, 10, 4.6, 5);
    g.strokeStyle = '#c8ccd4'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(12, 4.5); g.lineTo(12, 2); g.stroke();
    g.strokeStyle = 'rgba(160,220,255,.8)'; g.lineWidth = 1; for (const r of [9.5, 11.5]) { g.beginPath(); g.arc(12, 19, r, -2.3, -0.84); g.stroke(); }
  },
  autosteer(g) { // Auto Drive: a ship's wheel with a small amber chip, on a lighter plank
    base(g, '#2f6a86', '#163548', '#4f94b4');
    g.strokeStyle = '#c89a5a'; g.lineWidth = 2; g.beginPath(); g.arc(12, 12, 7.5, 0, 7); g.stroke();
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.beginPath(); g.moveTo(12 + Math.cos(a) * 3, 12 + Math.sin(a) * 3); g.lineTo(12 + Math.cos(a) * 10, 12 + Math.sin(a) * 10); g.stroke(); }
    g.fillStyle = '#16323f'; g.fillRect(9.5, 9.5, 5, 5); g.fillStyle = '#ffc24a'; g.fillRect(10.5, 10.5, 3, 3);
  },
  autodrive(g) { // Advanced Auto Drive: a ship's wheel with a glowing chip in the middle
    base(g, '#1f4a6e', '#0f2538', '#2f6f9a');
    g.strokeStyle = '#c89a5a'; g.lineWidth = 2; g.beginPath(); g.arc(12, 12, 7.5, 0, 7); g.stroke();
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.beginPath(); g.moveTo(12 + Math.cos(a) * 3, 12 + Math.sin(a) * 3); g.lineTo(12 + Math.cos(a) * 10, 12 + Math.sin(a) * 10); g.stroke(); }
    g.fillStyle = '#16323f'; g.fillRect(8.5, 8.5, 7, 7); g.fillStyle = '#5affd8'; g.fillRect(10, 10, 4, 4);
  },
  autoclicker(g) { // Auto Clicker: a gold lightning bolt over a glowing chip
    base(g, '#5a4410', '#2a2006', '#8a6a1c');
    g.fillStyle = '#2a2006'; g.fillRect(6, 6, 12, 12); g.fillStyle = '#ffe27a'; g.fillRect(7.5, 7.5, 9, 9);
    g.fillStyle = '#c87a10'; g.beginPath(); g.moveTo(13.5, 3); g.lineTo(7, 13); g.lineTo(11.5, 13); g.lineTo(10, 21); g.lineTo(17, 10.5); g.lineTo(12.5, 10.5); g.lineTo(14.5, 3); g.closePath(); g.fill();
    g.strokeStyle = '#fff6c8'; g.lineWidth = 0.8; g.stroke();
  },
  horn(g) { // Ghost Horn: a pale, glowing spectral horn on a dark plank, with a wisp of ghost-fire
    base(g, '#2e2a40', '#16131f', '#4a4466');
    g.fillStyle = 'rgba(160,255,220,.25)'; g.beginPath(); g.arc(14, 12, 10, 0, 7); g.fill();
    g.fillStyle = '#bff5e6'; g.beginPath(); g.moveTo(4, 10); g.lineTo(16, 4); g.lineTo(23, 2); g.lineTo(23, 22); g.lineTo(16, 20); g.lineTo(4, 14); g.closePath(); g.fill();
    g.fillStyle = '#4fbf9a'; g.beginPath(); g.ellipse(22, 12, 2, 9, 0, 0, 7); g.fill();
    g.fillStyle = '#ffffff'; g.fillRect(6, 10, 9, 1.5);
    g.fillStyle = '#16131f'; g.beginPath(); g.arc(11, 7.5, 1.3, 0, 7); g.arc(14.5, 7, 1.3, 0, 7); g.fill(); // little ghost eyes in the glow
  },
  revive(g) { // a golden phoenix feather over a glowing plank
    base(g, '#7a5a14', '#3e2c06', '#f0d24a');
    g.fillStyle = 'rgba(255,230,120,.35)'; g.beginPath(); g.arc(12, 12, 9, 0, 7); g.fill();
    g.fillStyle = '#ff8a3a'; g.beginPath(); g.moveTo(6, 19); g.quadraticCurveTo(8, 7, 18, 4); g.quadraticCurveTo(15, 13, 6, 19); g.fill();
    g.fillStyle = '#ffd95a'; g.beginPath(); g.moveTo(7, 18); g.quadraticCurveTo(10, 9, 16, 6); g.quadraticCurveTo(13, 13, 7, 18); g.fill();
    g.strokeStyle = '#fff6c8'; g.lineWidth = 1; g.beginPath(); g.moveTo(6.5, 19); g.lineTo(16, 6.5); g.stroke();
  },
  repair(g) { // workbench with a hammer and wrench
    base(g, '#4f9a4f', '#24522a', '#7cc37c');
    g.fillStyle = '#d8d8d8'; g.save(); g.translate(12, 12); g.rotate(0.8); g.fillRect(-1.5, -9, 3, 18); g.fillRect(-4, -9, 8, 4); g.restore();
    g.fillStyle = '#8a5a2b'; g.save(); g.translate(12, 12); g.rotate(-0.8); g.fillRect(-1.3, -8, 2.6, 16); g.fillStyle = '#5a5f68'; g.fillRect(-4, -9, 8, 4.5); g.restore();
  },
  lumber(g) { // a launcher arm loaded with a stack of planks, aimed at the front
    base(g, '#5e3c1b', '#2e1a0b', '#8a5a32');
    g.fillStyle = '#3a2410'; g.fillRect(3, 10, 18, 4);                 // the arm
    g.fillStyle = '#d39a5c'; for (let i = 0; i < 3; i++) { g.fillRect(4 + i * 2, 4 + i * 1.5, 9, 3); g.fillRect(4 + i * 2, 17 - i * 1.5, 9, 3); }
    g.fillStyle = '#b9793f'; g.fillRect(14, 7, 7, 10);                  // the loaded block
    g.strokeStyle = 'rgba(90,50,18,.7)'; g.lineWidth = 1; g.strokeRect(14.5, 7.5, 6, 9);
    g.fillStyle = '#ffd65a'; g.beginPath(); g.moveTo(21, 9); g.lineTo(24, 12); g.lineTo(21, 15); g.fill();
  },
  wood(g) {
    base(g, '#b9793f', '#7a4a1f', '#d39a5c');
    g.strokeStyle = 'rgba(90,50,18,.5)'; g.lineWidth = 1;
    g.beginPath(); g.moveTo(1, 8.5); g.lineTo(23, 8.5); g.moveTo(1, 16.5); g.lineTo(23, 16.5); g.stroke();
    g.fillStyle = '#5c3814'; [[5, 5], [18, 12], [7, 20]].forEach(([x, y]) => g.fillRect(x, y, 1.5, 1.5));
  },
  stone(g) {
    base(g, '#8b9198', '#52575d', '#b3b9bf');
    g.fillStyle = '#6c7177'; [[5, 7], [15, 10], [9, 16], [18, 17]].forEach(([x, y]) => g.fillRect(x, y, 3, 2));
  },
  metal(g) {
    base(g, '#a3adb7', '#59626b', '#d5dde4');
    g.fillStyle = '#6b747d'; [[5, 5], [19, 5], [5, 19], [19, 19]].forEach(([x, y]) => dot(g, x, y, 1.6));
  },
  hardwood(g) { // darker, tighter grain
    base(g, '#7a4a22', '#4a2a10', '#9a6232');
    g.strokeStyle = 'rgba(40,20,6,.55)'; g.lineWidth = 1;
    g.beginPath(); for (const y of [6.5, 11.5, 16.5]) { g.moveTo(1, y); g.lineTo(23, y); } g.stroke();
    g.strokeStyle = 'rgba(40,20,6,.4)'; g.beginPath(); g.ellipse(14, 14, 3, 1.6, 0, 0, 7); g.stroke();
  },
  ironwood(g) { // near-black wood with iron bands
    base(g, '#4a3a2e', '#241a12', '#6a5444');
    g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 1; g.beginPath(); g.moveTo(1, 12.5); g.lineTo(23, 12.5); g.stroke();
    g.fillStyle = '#8a929a'; g.fillRect(1, 5, 22, 2.4); g.fillRect(1, 17, 22, 2.4);
    g.fillStyle = '#4a5058'; [[4, 6], [20, 6], [4, 18], [20, 18]].forEach(([x, y]) => dot(g, x, y, 1));
  },
  steel(g) { // brushed steel with a cross brace
    base(g, '#7a8590', '#3e4650', '#b8c2cc');
    g.strokeStyle = '#5a646e'; g.lineWidth = 2; g.beginPath(); g.moveTo(4, 4); g.lineTo(20, 20); g.moveTo(20, 4); g.lineTo(4, 20); g.stroke();
    g.fillStyle = '#3e4650'; [[4, 4], [20, 4], [4, 20], [20, 20], [12, 12]].forEach(([x, y]) => dot(g, x, y, 1.6));
  },
  tungsten(g) { // dark heavy plate, thick bolts
    base(g, '#4a5058', '#22262c', '#7a828c');
    g.fillStyle = '#3a3f46'; g.fillRect(4, 4, 16, 16);
    g.fillStyle = '#9aa2ac'; [[6, 6], [18, 6], [6, 18], [18, 18]].forEach(([x, y]) => dot(g, x, y, 2.2));
    g.fillStyle = 'rgba(255,240,150,.5)'; g.beginPath(); g.moveTo(13, 7); g.lineTo(10, 12.5); g.lineTo(12.5, 12.5); g.lineTo(11, 17); g.lineTo(14.5, 11); g.lineTo(12, 11); g.closePath(); g.fill(); // lightning mark
  },
  titanium(g) {
    base(g, '#8fb3cc', '#4c6e87', '#d6ecf7');
    g.fillStyle = 'rgba(255,255,255,.35)';
    g.beginPath(); g.moveTo(4, 20); g.lineTo(12, 4); g.lineTo(16, 4); g.lineTo(8, 20); g.fill();
  },
  alien(g) { // iridescent green-silver alloy with glowing circuit lines
    base(g, '#5ac8a8', '#24604e', '#c8fff0');
    g.fillStyle = 'rgba(180,120,255,.25)'; g.beginPath(); g.moveTo(0, 24); g.lineTo(24, 0); g.lineTo(24, 10); g.lineTo(10, 24); g.fill();
    g.strokeStyle = '#d8fff4'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(4, 7); g.lineTo(10, 7); g.lineTo(13, 11); g.lineTo(20, 11); g.moveTo(5, 17); g.lineTo(11, 17); g.lineTo(14, 14); g.stroke();
    g.fillStyle = '#ffffff'; [[10, 7], [20, 11], [14, 14]].forEach(([x, y]) => dot(g, x, y, 1.3));
  },
  yggdrasil(g) { // pale golden World Tree wood with green-glowing rune bands
    base(g, '#8a6a3a', '#4a3618', '#c8a46a');
    g.strokeStyle = 'rgba(60,40,10,.45)'; g.lineWidth = 1; for (const y of [4, 9, 15, 20]) { g.beginPath(); g.moveTo(1, y); g.quadraticCurveTo(12, y + 2, 23, y); g.stroke(); }
    g.fillStyle = '#6ad86a'; g.fillRect(1, 11, 22, 2.2);
    g.fillStyle = '#d8ffb0'; [[5, 12.1], [12, 12.1], [19, 12.1]].forEach(([x, y]) => dot(g, x, y, 1.1));
  },
  firebumper(g) { // dark red rubber with a flame badge
    g.fillStyle = '#2a1210'; g.beginPath(); g.roundRect(0, 0, 24, 24, 7); g.fill();
    g.fillStyle = '#4a1e18'; g.beginPath(); g.roundRect(2, 2, 20, 20, 6); g.fill();
    g.strokeStyle = '#ff7a2a'; g.lineWidth = 2; g.beginPath(); g.roundRect(5, 5, 14, 14, 4); g.stroke();
    g.fillStyle = '#ffb02a'; g.beginPath(); g.moveTo(12, 7); g.quadraticCurveTo(16, 12, 14, 16); g.quadraticCurveTo(12, 18, 10, 16); g.quadraticCurveTo(8, 12, 12, 7); g.fill();
    g.fillStyle = '#ffe28a'; g.beginPath(); g.arc(12, 14.5, 1.6, 0, 7); g.fill();
  },
  ward2(g) { // enhanced warded plate: brighter violet plate with a glowing double rune ring
    base(g, '#8a64d8', '#45288a', '#c8b0ff');
    g.strokeStyle = '#f0e6ff'; g.lineWidth = 1.6; g.beginPath(); g.arc(12, 12, 7.5, 0, 7); g.stroke();
    g.strokeStyle = '#ffe07a'; g.lineWidth = 1.2; g.beginPath(); g.arc(12, 12, 4.5, 0, 7); g.stroke();
    g.fillStyle = '#ffffff'; for (let k = 0; k < 6; k++) dot(g, 12 + Math.cos(k * 1.047) * 7.5, 12 + Math.sin(k * 1.047) * 7.5, 1.1);
  },
  bumper(g) {
    g.fillStyle = '#18181b'; g.beginPath(); g.roundRect(0, 0, 24, 24, 7); g.fill();
    g.fillStyle = '#2f2f35'; g.beginPath(); g.roundRect(2, 2, 20, 20, 6); g.fill();
    g.strokeStyle = '#f2c230'; g.lineWidth = 2; g.beginPath(); g.roundRect(5, 5, 14, 14, 4); g.stroke();
  },
  chill(g) { // map upgrade: a calm lagoon tile, a lily pad and a little sun
    base(g, '#2e8a7c', '#17463f', '#6fd3c0');
    g.fillStyle = '#ffd95a'; g.beginPath(); g.arc(17, 7, 3.5, 0, 7); g.fill();
    g.fillStyle = '#3fae5a'; g.beginPath(); g.arc(10, 15, 6, 0.5, 6.0); g.lineTo(10, 15); g.fill();
    g.fillStyle = '#ff9ac8'; g.beginPath(); g.arc(11, 14, 1.8, 0, 7); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1; g.beginPath(); g.moveTo(15, 19); g.quadraticCurveTo(18, 17.5, 21, 19); g.stroke();
  },
  treasure(g) { // map upgrade: a tiny gold-trimmed treasure chest with a map X
    base(g, '#6a4416', '#3a2208', '#b07a2a');
    g.fillStyle = '#8a5a22'; g.fillRect(5, 9, 14, 10); g.fillStyle = '#a8702c'; g.beginPath(); g.moveTo(5, 10); g.quadraticCurveTo(12, 3, 19, 10); g.fill();
    g.fillStyle = '#f2c43a'; g.fillRect(5, 11, 14, 2); g.fillRect(11, 9, 2.5, 6);
    g.fillStyle = '#fff2a0'; for (const [x, y] of [[7, 6], [17, 5.5], [20, 15]]) { g.beginPath(); g.arc(x, y, 1, 0, 7); g.fill(); }
  },
  regen(g) { // a green healing cross inside a circling arrow
    base(g, '#2f7a46', '#163d22', '#5ad87a');
    g.strokeStyle = '#c8ffd6'; g.lineWidth = 2; g.beginPath(); g.arc(12, 12, 7.5, 0.4, 5.6); g.stroke();
    g.fillStyle = '#c8ffd6'; g.beginPath(); g.moveTo(19.5, 7); g.lineTo(20.5, 12.5); g.lineTo(15.5, 10.5); g.fill();
    g.fillStyle = '#ffffff'; g.fillRect(10.5, 7.5, 3, 9); g.fillRect(7.5, 10.5, 9, 3);
  },
  magnet(g) { // a red horseshoe magnet with silver tips, coins tugging towards it
    base(g, '#9a1e24', '#5a0e12', '#d8343c');
    g.lineCap = 'butt'; g.strokeStyle = '#e8323c'; g.lineWidth = 5;
    g.beginPath(); g.arc(12, 11, 6, Math.PI, 0, true); g.stroke();
    g.fillStyle = '#e6eaee'; g.fillRect(3.5, 11, 5, 5); g.fillRect(15.5, 11, 5, 5);
    g.fillStyle = '#ffd23a'; for (const [x, y] of [[5, 20.5], [12, 21.5], [19, 20.5]]) { g.beginPath(); g.arc(x, y, 1.8, 0, 7); g.fill(); }
  },
  keel(g) {
    base(g, '#9a6a3a', '#5e3c1b', '#c08d58');
    g.fillStyle = '#2f5d7c'; g.fillRect(1, 10, 22, 4);
    g.fillStyle = '#7fb4d6'; g.fillRect(1, 10, 22, 1);
  },
  plank(g) {
    base(g, '#6b4423', '#2e1a0b', '#8a5a32');
    g.strokeStyle = 'rgba(20,10,0,.6)'; g.lineWidth = 1.2;
    g.beginPath(); g.moveTo(1, 8.5); g.lineTo(23, 8.5); g.moveTo(1, 16.5); g.lineTo(23, 16.5); g.stroke();
    g.fillStyle = '#c9a24a'; [[4, 4], [20, 4], [4, 20], [20, 20]].forEach(([x, y]) => g.fillRect(x - 1, y - 1, 2, 2));
  },
  spike(g) {
    base(g, '#8d969e', '#4f565c', '#c3cad0');
    g.fillStyle = '#e8edf1'; g.strokeStyle = '#4f565c'; g.lineWidth = 1;
    const tri = (a, b, c) => { g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.lineTo(...c); g.closePath(); g.fill(); g.stroke(); };
    tri([7, 4], [17, 4], [12, -3]); tri([7, 20], [17, 20], [12, 27]);
    tri([20, 7], [20, 17], [27, 12]); tri([4, 7], [4, 17], [-3, 12]);
    g.fillStyle = '#4f565c'; dot(g, 12, 12, 3);
  },
  wax(g) {
    base(g, '#f3e3a8', '#b49a52', '#fff6d6');
    g.fillStyle = '#e4cf86';
    g.beginPath(); g.moveTo(1, 6); g.lineTo(23, 6); g.lineTo(23, 9); g.quadraticCurveTo(18, 9, 17, 15); g.quadraticCurveTo(16, 9, 10, 9); g.quadraticCurveTo(7, 9, 6, 13); g.quadraticCurveTo(5, 9, 1, 9); g.fill();
  },
  obsidian(g) {
    base(g, '#2b1c40', '#120a1d', '#5b3d86');
    g.strokeStyle = '#a67bf0'; g.lineWidth = 1.2;
    g.beginPath(); g.moveTo(5, 17); g.lineTo(11, 9); g.lineTo(18, 13); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(4, 4, 6, 2);
  },
  anchor(g, tm) {
    base(g, '#3a3f8f', '#1e2150', '#6b72d6');
    g.strokeStyle = `rgba(170,190,255,${0.6 + Math.sin(tm * 3) * 0.3})`; g.lineWidth = 1.5;
    g.beginPath(); g.arc(12, 12, 8, 0, 7); g.stroke();
    g.strokeStyle = '#e6e9ff'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(12, 6); g.lineTo(12, 18); g.moveTo(8, 9); g.lineTo(16, 9); g.moveTo(7, 15); g.quadraticCurveTo(12, 21, 17, 15); g.stroke();
  },
  helm(g) { // ship's wheel on a wooden deck block
    base(g, '#9a6a3a', '#5e3c1b', '#c08d58');
    g.strokeStyle = '#4a2a10'; g.lineWidth = 2; g.lineCap = 'round';
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.beginPath(); g.moveTo(12 + Math.cos(a) * 3, 12 + Math.sin(a) * 3); g.lineTo(12 + Math.cos(a) * 10.5, 12 + Math.sin(a) * 10.5); g.stroke(); }
    g.strokeStyle = '#d9a35a'; g.lineWidth = 2.2; g.beginPath(); g.arc(12, 12, 7, 0, 7); g.stroke();
    g.fillStyle = '#ffc83d'; dot(g, 12, 12, 2.6);
  },
  jammer(g, tm) {
    base(g, '#55606e', '#2a3038', '#86919e');
    g.strokeStyle = '#2a3038'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(12, 12); g.lineTo(12, 3); g.stroke();
    g.fillStyle = `rgba(140,255,90,${0.55 + Math.sin(tm * 8) * 0.4})`; dot(g, 12, 4, 2.2);
    g.strokeStyle = 'rgba(140,255,90,.8)'; g.lineWidth = 1.2;
    for (const r of [5, 8]) { g.beginPath(); g.arc(12, 14, r, 3.6, 5.8); g.stroke(); }
    g.fillStyle = '#1b1f25'; g.fillRect(8, 15, 8, 5);
  },
  alloy(g, tm) {
    base(g, '#3dbf9a', '#1a6b55', '#a8ffe4');
    g.fillStyle = `rgba(200,255,240,${0.35 + Math.sin(tm * 2) * 0.2})`;
    g.beginPath(); g.moveTo(12, 4); g.lineTo(20, 12); g.lineTo(12, 20); g.lineTo(4, 12); g.closePath(); g.fill();
    g.strokeStyle = '#1a6b55'; g.lineWidth = 1; g.stroke();
  },
  shell(g) {
    base(g, '#5f8a3a', '#2f4a18', '#8ab85a');
    g.strokeStyle = '#2f4a18'; g.lineWidth = 1.5;
    g.beginPath();
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; g.lineTo(12 + Math.cos(a) * 6, 12 + Math.sin(a) * 6); }
    g.closePath(); g.stroke();
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; g.beginPath(); g.moveTo(12 + Math.cos(a) * 6, 12 + Math.sin(a) * 6); g.lineTo(12 + Math.cos(a) * 12, 12 + Math.sin(a) * 12); g.stroke(); }
    g.fillStyle = '#a8c870'; dot(g, 12, 12, 2.5);
  },
  bone(g) {
    base(g, '#d9cfb4', '#8f8466', '#f6efdc');
    g.fillStyle = '#fffaf0'; g.strokeStyle = '#8f8466'; g.lineWidth = 1;
    const fang = (x, y, dx, dy) => { g.beginPath(); g.moveTo(x - dy * 3, y - dx * 3); g.lineTo(x + dx * 8, y + dy * 8); g.lineTo(x + dy * 3, y + dx * 3); g.closePath(); g.fill(); g.stroke(); };
    fang(12, 3, 0, -1); fang(12, 21, 0, 1); fang(21, 12, 1, 0); fang(3, 12, -1, 0);
    g.fillStyle = '#b9ad8a'; g.fillRect(7, 11, 10, 2); dot(g, 7, 12, 2.2); dot(g, 17, 12, 2.2);
  },
  shield(g) {
    base(g, '#7a4a1f', '#3b2410', '#9a6a3a');
    g.fillStyle = '#c8342c'; dot(g, 12, 12, 10);
    g.fillStyle = '#f2e3c0'; g.beginPath(); g.moveTo(12, 12); g.arc(12, 12, 10, 0, Math.PI / 2); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(12, 12); g.arc(12, 12, 10, Math.PI, Math.PI * 1.5); g.closePath(); g.fill();
    g.strokeStyle = '#3b2410'; g.lineWidth = 1.5; g.beginPath(); g.arc(12, 12, 10, 0, 7); g.stroke();
    g.fillStyle = '#b9bfc6'; dot(g, 12, 12, 3);
  },
  prow(g) {
    base(g, '#7a4a1f', '#3b2410', '#a0703f');
    g.fillStyle = '#c99a3a'; g.strokeStyle = '#3b2410'; g.lineWidth = 1;
    g.beginPath(); g.moveTo(4, 7); g.lineTo(14, 7); g.lineTo(23, 3); g.lineTo(27, 12); g.lineTo(23, 21); g.lineTo(14, 17); g.lineTo(4, 17); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#2a1608'; dot(g, 20, 9, 1.5);
    g.fillStyle = '#fff'; g.beginPath(); g.moveTo(24, 13); g.lineTo(27, 12); g.lineTo(24, 15); g.fill();
  },
  roof(g) {
    base(g, '#4a5560', '#262c33', '#6d7a86');
    g.fillStyle = '#5b6774';
    for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) {
      const x = 2 + c * 7 + (r % 2 ? 3.5 : 0), y = 2 + r * 5.3;
      g.beginPath(); g.roundRect(Math.min(x, 16), y, 6, 4.5, [0, 0, 3, 3]); g.fill();
    }
    g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 0.8;
    for (let r = 1; r < 4; r++) { g.beginPath(); g.moveTo(1, 2 + r * 5.3); g.lineTo(23, 2 + r * 5.3); g.stroke(); }
  },
  plate(g) {
    base(g, '#c9ced4', '#6b7178', '#f2f5f8');
    g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.moveTo(5, 5); g.quadraticCurveTo(12, 9, 19, 5); g.lineTo(19, 8); g.quadraticCurveTo(12, 12, 5, 8); g.fill();
    g.strokeStyle = '#6b7178'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(4, 14); g.quadraticCurveTo(12, 18, 20, 14); g.stroke();
    g.fillStyle = '#d4a52a'; [[4, 4], [20, 4], [4, 20], [20, 20]].forEach(([x, y]) => dot(g, x, y, 1.6));
  },
  armor(g) {
    base(g, '#6b7a3a', '#353d1c', '#93a45a');
    g.fillStyle = '#4f5a28';
    for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) g.fillRect(3 + c * 9.5, 3 + r * 9.5, 8, 8);
    g.fillStyle = '#2a3014'; for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) dot(g, 7 + c * 9.5, 7 + r * 9.5, 1.3);
  },
  steel(g) {
    base(g, '#5c6670', '#2b3137', '#8a96a2');
    g.fillStyle = '#3d454d'; g.fillRect(1, 11, 22, 2);
    g.fillStyle = '#9aa6b2'; for (let i = 0; i < 5; i++) { dot(g, 3 + i * 4.5, 5, 1.1); dot(g, 3 + i * 4.5, 19, 1.1); }
  },
  longship(g) {
    base(g, '#8a5a2b', '#3b2410', '#b07a44');
    g.strokeStyle = 'rgba(40,20,5,.6)'; g.lineWidth = 1.2;
    for (const y of [6.5, 12.5, 18.5]) { g.beginPath(); g.moveTo(1, y); g.lineTo(23, y); g.stroke(); }
  },
  hull(g) {
    base(g, '#5d6770', '#2b3137', '#7f8a95');
    g.fillStyle = '#6a747e'; g.fillRect(4, 4, 16, 16);
    g.fillStyle = '#3d454d'; [[5, 5], [19, 5], [5, 19], [19, 19]].forEach(([x, y]) => dot(g, x, y, 1.3));
  },
  core(g, tm) {
    base(g, '#c58a4c', '#7a4a1f', '#e0ad73');
    g.fillStyle = 'rgba(255,214,90,.35)'; dot(g, 12, 12, 9 + Math.sin(tm * 4));
    g.fillStyle = '#2c5c9e'; g.beginPath(); g.ellipse(12, 12, 5, 8, 0, 0, 7); g.fill(); // shoulders
    g.fillStyle = '#d62f2f'; dot(g, 12, 12, 5);                                           // hat
    g.fillStyle = '#9e1d1d'; g.fillRect(15, 10, 4, 4);                                    // brim, facing front
    g.fillStyle = '#ffd65a'; dot(g, 12, 12, 1.6);
  },
};

function cracks(g, frac) {
  g.strokeStyle = 'rgba(20,10,0,.7)'; g.lineWidth = 1.4; g.beginPath();
  g.moveTo(4, 3); g.lineTo(9, 10); g.lineTo(7, 15);
  if (frac < 0.6) { g.moveTo(20, 4); g.lineTo(14, 11); g.lineTo(18, 19); }
  if (frac < 0.3) { g.moveTo(3, 20); g.lineTo(11, 17); g.lineTo(13, 22); }
  g.stroke();
}

// Blocks that don't animate are drawn once into a small picture and reused (much faster with big boats).
// The picture has 6 units of room around the block for parts that stick out (spikes, prows).
const ANIMATED = new Set(['core', 'jammer', 'alloy', 'anchor']);
const sprites = {};
// ✨ shiny blocks: the normal drawing plus a gold rim, a sheen and three sparkles
function star(g, x, y, r) { g.beginPath(); g.moveTo(x, y - r); g.lineTo(x + r * 0.28, y - r * 0.28); g.lineTo(x + r, y); g.lineTo(x + r * 0.28, y + r * 0.28); g.lineTo(x, y + r); g.lineTo(x - r * 0.28, y + r * 0.28); g.lineTo(x - r, y); g.lineTo(x - r * 0.28, y - r * 0.28); g.closePath(); g.fill(); }
function shinyArt(baseType) {
  return (g, t) => {
    (ART[baseType] || ART.wood)(g, t);
    const gr = g.createLinearGradient(0, 0, 24, 24); gr.addColorStop(0, 'rgba(255,240,150,.38)'); gr.addColorStop(0.45, 'rgba(255,255,255,.05)'); gr.addColorStop(1, 'rgba(255,200,60,.3)');
    g.fillStyle = gr; g.fillRect(0, 0, 24, 24);
    g.strokeStyle = '#ffd84a'; g.lineWidth = 1.6; g.strokeRect(0.8, 0.8, 22.4, 22.4);
    g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 0.6; g.strokeRect(2, 2, 20, 20);
    g.fillStyle = '#fffbe0'; star(g, 5.5, 5.5, 3.2); star(g, 18.5, 15, 2.4); star(g, 9, 19, 1.8);
  };
}
// ⚗️ synthesized blocks: the base block's drawing, a little emblem for each trait, and a teal "synth" corner
// (rare ones with 3 traits get a gold-teal border; shiny ones get the shiny rim and sparkles)
const EMBLEM = {
  grain(g, c) { g.strokeStyle = c; g.lineWidth = 1.1; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(-3, -2 + i * 2); g.quadraticCurveTo(0, -3 + i * 2, 3, -2 + i * 2); g.stroke(); } },
  leaf(g, c) { g.fillStyle = c; g.beginPath(); g.ellipse(0, 0, 3.4, 2, -0.6, 0, 7); g.fill(); g.strokeStyle = '#2a4a1a'; g.lineWidth = 0.5; g.beginPath(); g.moveTo(-2.4, 1.6); g.lineTo(2.4, -1.6); g.stroke(); },
  rivet(g, c) { g.fillStyle = c; for (const [x, y] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) { g.beginPath(); g.arc(x, y, 1.1, 0, 7); g.fill(); } },
  shield(g, c) { g.fillStyle = c; g.beginPath(); g.moveTo(-3, -3); g.lineTo(3, -3); g.lineTo(3, 0); g.quadraticCurveTo(0, 4, 0, 4); g.quadraticCurveTo(-3, 1, -3, 0); g.closePath(); g.fill(); },
  star(g, c) { g.fillStyle = c; star(g, 0, 0, 3.4); },
  pad(g, c) { g.fillStyle = c; g.beginPath(); g.roundRect(-3.2, -3.2, 6.4, 6.4, 2.4); g.fill(); g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(-2, -2, 2, 2); },
  flame(g, c) { g.fillStyle = c; g.beginPath(); g.moveTo(0, -3.6); g.quadraticCurveTo(3.2, 0, 1.6, 3.2); g.lineTo(-1.6, 3.2); g.quadraticCurveTo(-3.2, 0, 0, -3.6); g.fill(); g.fillStyle = '#ffe27a'; g.beginPath(); g.arc(0, 1.6, 1.1, 0, 7); g.fill(); },
  spike(g, c) { g.fillStyle = c; g.beginPath(); g.moveTo(-3.4, 3); g.lineTo(-1.7, -3.4); g.lineTo(0, 3); g.lineTo(1.7, -3.4); g.lineTo(3.4, 3); g.closePath(); g.fill(); },
  fin(g, c) { g.fillStyle = c; g.beginPath(); g.moveTo(-3.4, 2.6); g.lineTo(3.4, 2.6); g.lineTo(-1, -3.4); g.closePath(); g.fill(); },
  rune(g, c) { g.strokeStyle = c; g.lineWidth = 1; g.beginPath(); g.arc(0, 0, 3, 0, 7); g.stroke(); g.beginPath(); g.moveTo(0, -2.4); g.lineTo(0, 2.4); g.moveTo(-1.6, -0.6); g.lineTo(1.6, 0.8); g.stroke(); },
  snow(g, c) { g.strokeStyle = c; g.lineWidth = 0.9; for (let i = 0; i < 3; i++) { g.beginPath(); const a = i * Math.PI / 3; g.moveTo(Math.cos(a) * -3.4, Math.sin(a) * -3.4); g.lineTo(Math.cos(a) * 3.4, Math.sin(a) * 3.4); g.stroke(); } },
  coin(g, c) { g.fillStyle = c; g.beginPath(); g.arc(0, 0, 3.2, 0, 7); g.fill(); g.fillStyle = '#fff2a0'; g.beginPath(); g.arc(-0.8, -0.8, 1.2, 0, 7); g.fill(); },
  stitch(g, c) { g.strokeStyle = c; g.lineWidth = 0.9; g.beginPath(); g.moveTo(-3.4, -1); g.lineTo(3.4, 1); g.stroke(); for (let i = -2; i <= 2; i += 2) { g.beginPath(); g.moveTo(i - 0.6, -2.4 + i * 0.3); g.lineTo(i + 0.6, 2 + i * 0.3); g.stroke(); } },
  magnet(g, c) { g.strokeStyle = c; g.lineWidth = 1.8; g.beginPath(); g.arc(0, -0.4, 2.4, Math.PI, 0); g.stroke(); g.beginPath(); g.moveTo(-2.4, -0.4); g.lineTo(-2.4, 2.6); g.moveTo(2.4, -0.4); g.lineTo(2.4, 2.6); g.stroke(); g.fillStyle = '#e8e8e8'; g.fillRect(-3.3, 2.2, 1.8, 1.2); g.fillRect(1.5, 2.2, 1.8, 1.2); },
};
const SLOTS = [[5.5, 5.5], [18.5, 5.5], [18.5, 18.5]];
function synthArt(type) {
  const R = parseSynth(type); if (!R) return ART.wood;
  const baseArt = R.shiny ? shinyArt(R.base) : (ART[R.base] || ART.wood);
  return (g, t) => {
    baseArt(g, t);
    if (R.reinforced) { g.strokeStyle = '#c8d0d8'; g.lineWidth = 1.4; g.strokeRect(2.5, 2.5, 19, 19); g.fillStyle = '#e8eef4'; for (const [x, y] of [[4, 4], [20, 4], [4, 20], [20, 20]]) { g.beginPath(); g.arc(x, y, 1.3, 0, 7); g.fill(); } }
    R.traits.forEach((tr, i) => {
      const T = TRAITS[tr], [x, y] = SLOTS[i];
      g.save(); g.translate(x, y);
      g.fillStyle = 'rgba(10,20,30,.55)'; g.beginPath(); g.arc(0, 0, 4.8, 0, 7); g.fill(); // a dark disc so every emblem reads on any block
      (EMBLEM[T.icon] || EMBLEM.star)(g, T.col === '#2b2b2f' ? '#9aa0a8' : T.col);
      g.restore();
    });
    g.fillStyle = '#3affd0'; g.beginPath(); g.moveTo(0, 24); g.lineTo(0, 17); g.lineTo(7, 24); g.closePath(); g.fill(); // the teal synth corner
    if (legendOf(R)) { // 👑 legendary: a gold-and-rainbow border and a little crown
      const gr = g.createLinearGradient(0, 0, 24, 24); ['#ffd23a', '#ff5ad8', '#5affff', '#7aff5a', '#ffd23a'].forEach((c, i) => gr.addColorStop(i / 4, c));
      g.strokeStyle = gr; g.lineWidth = 2; g.strokeRect(1, 1, 22, 22);
      g.fillStyle = '#ffd23a'; g.beginPath(); g.moveTo(8, 3.6); g.lineTo(9.5, 0.6); g.lineTo(11, 2.6); g.lineTo(12, 0); g.lineTo(13, 2.6); g.lineTo(14.5, 0.6); g.lineTo(16, 3.6); g.closePath(); g.fill();
      return;
    }
    if (R.traits.length === 3 || (R.gen === 1 && R.traits.length === 2)) { g.strokeStyle = '#3affd0'; g.lineWidth = 1.2; g.strokeRect(0.6, 0.6, 22.8, 22.8); g.strokeStyle = '#ffd84a'; g.lineWidth = 0.6; g.strokeRect(1.8, 1.8, 20.4, 20.4); }
  };
}
const artFor = type => ART[type] || (/^shiny_/.test(type) ? (ART[type] = shinyArt(type.slice(6))) : isSynth(type) ? (ART[type] = synthArt(type)) : ART.wood);
function sprite(type) {
  if (!sprites[type] && typeof document !== 'undefined') {
    const c = document.createElement('canvas'); c.width = c.height = 108;
    const g = c.getContext('2d'); g.scale(3, 3); g.translate(6, 6);
    artFor(type)(g, 0);
    sprites[type] = c;
  }
  return sprites[type];
}

// Draws a block with its top-left at (x, y). frac = health left (adds cracks), tm = time.
export function drawBlock(g, type, x, y, size, frac = 1, tm = 0) {
  g.save(); g.translate(x, y); g.scale(size / 24, size / 24);
  const sp = !ANIMATED.has(type) && sprite(type);
  if (sp) g.drawImage(sp, -6, -6, 36, 36);
  else artFor(type)(g, tm);
  if (type.charCodeAt(0) === 115 && (type.startsWith('shiny_') || /^syn\ds/.test(type))) { // a glint that sweeps across every few seconds
    const k = ((tm || 0) * 0.5 + x * 0.003 + y * 0.002) % 2.2;
    if (k < 1) { g.save(); g.beginPath(); g.rect(0, 0, 24, 24); g.clip(); g.fillStyle = 'rgba(255,255,255,.5)'; const p = -10 + k * 44; g.beginPath(); g.moveTo(p, 0); g.lineTo(p + 5, 0); g.lineTo(p - 7, 24); g.lineTo(p - 12, 24); g.fill(); g.restore(); }
  }
  if (frac < 0.99) cracks(g, frac);
  g.restore();
}

// Fills every <canvas class="ico" data-t="part"> inside root.
export function paintIcons(root) {
  root.querySelectorAll('canvas.ico').forEach(c => {
    c.width = 48; c.height = 48;
    drawBlock(c.getContext('2d'), c.dataset.t, 6, 6, 36, 1, 0.3);
  });
}
