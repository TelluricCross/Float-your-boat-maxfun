// 💥 Every sound effect, played with real recordings (samples.js), often a few layered together: an explosion is a crack,
// a deep boom and falling debris. The made-up version in sound.js plays instead while the recordings are loading.
import { sfx, A, ready, sfxOn, place, allow, materialOf } from './sound.js';
import { clip, note, loaded } from './samples.js';

const r = (a, b) => a + Math.random() * (b - a);
const N = (inst, m, at, dur, vol, o = {}) => note(inst, m, A.ctx.currentTime + at, dur, vol, { dest: A.sfx, wet: 0.25, ...o });
const HIT = { wood: ['wood', 1], metal: ['metal', 0.9], stone: ['stone', 1], rubber: ['soft', 1.1], crystal: ['glass', 0.8], wax: ['soft', 0.8], bone: ['bone', 1] };
const BREAK = { wood: ['woodbreak', 'snap'], metal: ['metalbreak', 'metal'], stone: ['stone', 'slam'], rubber: ['soft', 'pop'], crystal: ['glassbreak', 'glass'], wax: ['squish', 'pop'], bone: ['snap', 'bone'] };

// name: [how many a second at most, where the position is among its arguments, how to play it]
// p.v = loudness by distance, p.pan = left/right
const REAL = {
  hit: [14, 2, (p, [type, dmg]) => { const [c, v] = HIT[materialOf(type)] || HIT.wood, k = Math.min(1, 0.3 + dmg / 60); clip(c, { vol: v * k * p.v, pan: p.pan, rate: 1.12 - k * 0.25, vary: 0.09 }); if (k > 0.8) clip('thump', { vol: 0.5 * p.v, pan: p.pan }); }],
  crumble: [10, 1, (p, [type]) => { const [a, b] = BREAK[materialOf(type)] || BREAK.wood; clip(a, { vol: p.v, pan: p.pan, rate: r(0.85, 1.05) }); clip(b, { vol: 0.6 * p.v, pan: p.pan, at: r(0.03, 0.09), rate: r(0.8, 1.2) }); clip(b, { vol: 0.35 * p.v, pan: p.pan, at: r(0.12, 0.2), rate: r(0.9, 1.3) }); }],
  rockBreak: [6, 0, (p, [, , big]) => { clip('slam', { vol: p.v, pan: p.pan, rate: big ? 0.7 : 0.9 }); clip('stone', { vol: p.v, pan: p.pan, rate: 0.75 }); for (let i = 1; i < 4; i++) clip('stone', { vol: (0.6 - i * 0.12) * p.v, pan: p.pan, at: i * 0.07 + r(0, 0.05), rate: r(0.9, 1.4) }); clip('splash', { vol: 0.5 * p.v, pan: p.pan, at: 0.18 }); }],
  coin: [12, -1, (p, [v = 1]) => { clip('ding', { vol: 0.55, rate: 1 + Math.min(7, v) * 0.05, vary: 0.01, dur: 0.4, wet: 0.08 }); if (v >= 3) clip('coins', { vol: 0.45, rate: 1.15 }); }],
  splash: [6, 0, p => clip('splash', { vol: 0.9 * p.v, pan: p.pan, rate: r(0.85, 1.1) })],
  explosion: [6, 0, (p, [, , big]) => { clip('shot', { vol: 0.8 * p.v, pan: p.pan, rate: big ? 0.6 : 0.8, wet: 0.35 }); clip('boom', { vol: (big ? 1.1 : 0.9) * p.v, pan: p.pan, rate: big ? 0.65 : 0.85, wet: 0.3 }); clip('boomlow', { vol: (big ? 1.1 : 0.8) * p.v, pan: p.pan, rate: big ? 0.8 : 1 }); clip('stone', { vol: 0.35 * p.v, pan: p.pan, at: 0.25, rate: 1.2 }); clip('snap', { vol: 0.3 * p.v, pan: p.pan, at: 0.35 }); if (big) clip('splashbig', { vol: 0.6 * p.v, pan: p.pan, at: 0.3 }); }],
  gun: [4, 0, p => { clip('shot', { vol: 0.8 * p.v, pan: p.pan, rate: 0.85, wet: 0.3 }); clip('boomlow', { vol: 0.5 * p.v, pan: p.pan, rate: 1.2 }); }],
  cannon: [4, 0, p => { const v = Math.max(0.5, p.v); clip('shot', { vol: 0.8 * v, pan: p.pan, rate: 0.62, wet: 0.3 }); clip('slam', { vol: 0.8 * v, pan: p.pan, rate: 0.7 }); clip('boomlow', { vol: 0.7 * v, pan: p.pan, rate: 1.1 }); }],
  boom: [6, 0, p => { clip('boom', { vol: 0.8 * p.v, pan: p.pan, rate: 0.95, wet: 0.25 }); clip('slam', { vol: 0.7 * p.v, pan: p.pan, rate: 0.8 }); }],
  catapult: [4, 0, p => { clip('creak', { vol: 0.7 * p.v, pan: p.pan, dur: 0.18 }); clip('woodbreak', { vol: 0.9 * p.v, pan: p.pan, at: 0.14, rate: 0.7 }); clip('whoosh', { vol: 0.7 * p.v, pan: p.pan, at: 0.14 }); }],
  boulderLand: [6, 0, (p, [x, y, hit]) => { if (!hit) { clip('splashbig', { vol: 0.9 * p.v, pan: p.pan, dur: 1.4 }); return; } clip('slam', { vol: 1.1 * p.v, pan: p.pan, rate: 0.65 }); clip('stone', { vol: p.v, pan: p.pan, rate: 0.7 }); clip('woodbreak', { vol: 0.5 * p.v, pan: p.pan, at: 0.05 }); }],
  fireball: [6, 0, p => { clip('fire', { vol: 1.1 * p.v, pan: p.pan, dur: 0.45, rate: 1.1, release: 0.3 }); clip('whoosh', { vol: 0.6 * p.v, pan: p.pan, rate: 0.8 }); clip('sizzle', { vol: 0.35 * p.v, pan: p.pan, at: 0.15, dur: 0.5 }); }],
  chomp: [3, 0, p => { clip('growl', { vol: 0.9 * p.v, pan: p.pan, rate: 0.75 }); clip('punch', { vol: p.v, pan: p.pan, at: 0.28, rate: 0.8 }); clip('snap', { vol: 0.7 * p.v, pan: p.pan, at: 0.3 }); clip('splash', { vol: 0.5 * p.v, pan: p.pan, at: 0.32 }); }],
  roar: [2, 0, p => clip('roar', { vol: 1.2 * p.v, pan: p.pan, rate: 0.8, wet: 0.35 })],
  growl: [2, 0, p => clip('growl', { vol: 0.9 * p.v, pan: p.pan, rate: r(0.85, 1.1) })],
  yargh: [0.5, 0, p => clip('grunt', { vol: 1.2 * p.v, pan: p.pan, rate: r(1.1, 1.3), wet: 0.2 })],
  vikingCry: [2, 0, p => { clip('grunt', { vol: 1.2 * p.v, pan: p.pan, rate: r(0.95, 1.25), wet: 0.25 }); if (Math.random() < 0.15) N('horn', 45, 0, 1.2, 0.8 * p.v, { pan: p.pan, wet: 0.5 }); }],
  alien: [0.6, 0, p => clip('alien', { vol: 0.9 * p.v, pan: p.pan, rate: r(0.8, 1.4), wet: 0.45 })],
  beam: [0.8, 0, p => { clip('charge', { vol: 0.9 * p.v, pan: p.pan, rate: 0.8, wet: 0.4 }); clip('servo', { vol: 0.5 * p.v, pan: p.pan, rate: 1.3 }); }],
  hut: [1.5, 0, p => { clip('refwhistle', { vol: 0.5 * p.v, pan: p.pan, dur: 0.3 }); clip('swish', { vol: 0.8 * p.v, pan: p.pan, at: 0.15, rate: 0.8 }); }],
  footballHit: [4, 0, p => { clip('punch', { vol: 1.1 * p.v, pan: p.pan }); if (allow('crowd', 0.4)) clip('crowd', { vol: 0.6 * p.v, at: 0.1, dur: 1.4, attack: 0.25, vary: 0 }); }],
  present: [6, 0, (p, [, , hit]) => { if (hit) { clip('boom', { vol: 0.7 * p.v, pan: p.pan, rate: 1.2 }); clip('pop', { vol: p.v, pan: p.pan }); } else clip('coins', { vol: 0.8 * p.v, pan: p.pan }); clip('ding', { vol: 0.35 * p.v, pan: p.pan, at: 0.08, rate: 1.3 }); }],
  elf: [1.2, 0, p => clip('laugh', { vol: 0.7 * p.v, pan: p.pan, rate: 1.75, dur: 0.7 })],
  sleigh: [0.5, 0, p => { for (let i = 0; i < 9; i++) if (!clip('coins', { vol: 0.12 * p.v, pan: p.pan, at: i * 0.16, rate: 1.9 })) return; clip('laugh', { vol: 0.8 * p.v, pan: p.pan, at: 0.4, rate: 0.75, wet: 0.3 }); }],
  laugh: [0.25, 0, p => clip('laugh', { vol: 1.1 * p.v, pan: p.pan, rate: r(0.72, 0.85), wet: 0.4, vary: 0 })],
  missile: [3, 0, p => { clip('fire', { vol: 1.1 * p.v, pan: p.pan, rate: 1.25, dur: 0.8 }); clip('whoosh', { vol: 0.8 * p.v, pan: p.pan, rate: 1.1 }); }],
  laserCharge: [3, 0, p => clip('charge', { vol: 0.7 * p.v, pan: p.pan, rate: 1.2 })],
  laserZap: [4, 0, p => { clip('laser', { vol: 0.8 * p.v, pan: p.pan }); clip('electric', { vol: 0.4 * p.v, pan: p.pan, dur: 0.25, rate: 1.4 }); }],
  meow: [1, 0, p => clip('cat', { vol: p.v, pan: p.pan, rate: r(0.9, 1.15) })],
  waterfall: [0.5, -1, () => { clip('falls', { vol: 1.1, dur: 1.9, attack: 0.15, vary: 0 }); clip('splashbig', { vol: 0.8, at: 0.6 }); }],
  robot: [0.3, 0, p => { const v = Math.max(0.4, p.v); clip('servo', { vol: v, pan: p.pan, rate: 0.8 }); clip('metalbreak', { vol: v, pan: p.pan, at: 1.05, rate: 0.6, wet: 0.35 }); clip('slam', { vol: v, pan: p.pan, at: 1.05, rate: 0.6 }); }],
  stomp: [2, 0, p => { const v = Math.max(0.3, p.v); clip('slam', { vol: 1.1 * v, pan: p.pan, rate: 0.55 }); clip('metal', { vol: 0.5 * v, pan: p.pan, rate: 0.6 }); clip('splash', { vol: 0.6 * v, pan: p.pan, at: 0.08, rate: 0.8 }); }],
  panda: [1, 0, p => clip('eat', { vol: 0.8 * p.v, pan: p.pan })],
  zap: [2, -1, () => clip('electric', { vol: 0.9, dur: 0.8, attack: 0.2 })],
  thunder: [2, -1, () => { clip('thunder', { vol: 1.3, wet: 0.3, vary: 0.1 }); clip('electric', { vol: 0.5, dur: 0.12 }); }],
  wind: [0.2, -1, () => clip('wind', { vol: 0.9, dur: 4.2, attack: 1, vary: 0.1 })],
  squawk: [3, 0, p => clip('gull', { vol: 0.8 * p.v, pan: p.pan, rate: r(0.85, 1.1) })],
  ook: [3, 0, p => { clip('dog', { vol: 0.7 * p.v, pan: p.pan, rate: 1.7 }); clip('dog', { vol: 0.7 * p.v, pan: p.pan, at: 0.17, rate: 1.95 }); }],
  squeak: [1.5, 0, p => clip('duck', { vol: 0.8 * Math.max(0.3, p.v), pan: p.pan, rate: 1.5, dur: 0.3 })],
  honk: [1.5, 0, p => clip('honk', { vol: 0.8 * p.v, pan: p.pan })],
  hiyah: [3, 0, p => { clip('swish', { vol: 1.1 * p.v, pan: p.pan, rate: 1.2 }); clip('grunt', { vol: 0.6 * p.v, pan: p.pan, rate: 1.6, dur: 0.3 }); }],
  yeehaw: [2, 0, p => { clip('whip', { vol: p.v, pan: p.pan, wet: 0.3 }); if (Math.random() < 0.4) clip('horse', { vol: 0.7 * p.v, pan: p.pan, at: 0.2 }); }],
  whistle: [2, -1, () => clip('slide', { vol: 0.6, vary: 0.04 })],
  clang: [4, 0, p => clip('anvil', { vol: 1.1 * Math.max(0.4, p.v), pan: p.pan, wet: 0.3 })],
  splat: [4, 0, p => { clip('squish', { vol: 1.1 * Math.max(0.3, p.v), pan: p.pan, rate: 0.8 }); clip('soft', { vol: 0.5 * p.v, pan: p.pan }); }],
  firework: [4, -1, () => { const pan = r(-0.5, 0.5); clip('boom', { vol: 0.6, pan, rate: 1.35, wet: 0.4 }); clip('sizzle', { vol: 0.7, pan, at: 0.18, dur: 0.8, rate: 1.3 }); }],
  lumber: [3, -1, () => { clip('creak', { vol: 0.6, dur: 0.1 }); clip('slam', { vol: 0.9, rate: 0.8 }); for (let i = 0; i < 5; i++) clip('wood', { vol: 0.6, at: 0.08 + i * 0.07 + r(0, 0.03), rate: r(0.8, 1.2), pan: r(-0.4, 0.4) }); clip('whoosh', { vol: 0.7, at: 0.05 }); }],
  boost: [3, -1, () => { clip('fire', { vol: 1.2, dur: 0.9, rate: 0.95 }); clip('whoosh', { vol: 0.9, rate: 0.85 }); clip('slam', { vol: 0.5, rate: 0.9 }); }],
  bubble: [2, -1, () => { clip('bubbles', { vol: 1 }); clip('belltree', { vol: 0.6, rate: 1.1, wet: 0.4 }); }],
  spring: [3, -1, () => clip('boing', { vol: 1 })],
  magnet: [3, -1, () => { clip('charge', { vol: 0.7, rate: 0.7 }); clip('metal', { vol: 0.6, at: 0.12, rate: 0.8 }); }],
  horn: [1, -1, () => { N('horn', 38, 0, 1.4, 1.5, { wet: 0.6 }); N('horn', 45, 0.02, 1.4, 1.1, { wet: 0.6, pan: 0.2 }); N('cello', 26, 0, 1.4, 1, { wet: 0.4 }); clip('groan', { vol: 0.4, at: 0.2, rate: 0.8, wet: 0.6 }); }],
  repair: [2, -1, () => { for (let i = 0; i < 3; i++) clip('hammer', { vol: 0.9, at: i * 0.14 }); N('glock', 79, 0.46, 0.8, 0.5); N('glock', 84, 0.56, 1, 0.5); }],
  achievement: [20, -1, () => { [60, 64, 67, 72].forEach((m, i) => { N('glock', m + 12, i * 0.08, 1.2, 0.45); N('harp', m, i * 0.08, 1.2, 0.5); }); N('trumpet', 72, 0.32, 0.45, 0.35); }],
  stage: [20, -1, () => { [[55, 0], [60, 0.14], [64, 0.28]].forEach(([m, d]) => N('trumpet', m, d, 0.13, 0.7)); [60, 64, 67].forEach((m, i) => N('trumpet', m, 0.42, 0.8, 0.5, { pan: (i - 1) * 0.3, wet: 0.45 })); N('horn', 48, 0.42, 0.9, 0.6); clip('slam', { vol: 0.4, at: 0.42, rate: 0.7 }); }],
  shinyFanfare: [20, -1, () => { for (const d of [0, 0.15, 0.3]) N('trumpet', 67, d, 0.12, 0.7); [60, 64, 67, 72].forEach((m, i) => N('trumpet', m, 0.45, 1, 0.5, { pan: (i - 1.5) * 0.25, wet: 0.45 })); N('horn', 48, 0.45, 1.1, 0.7); clip('belltree', { vol: 0.6, at: 0.5, wet: 0.4 }); clip('gong', { vol: 0.25, at: 0.45 }); }],
};
const NEEDS_NOTES = new Set(['horn', 'achievement', 'stage', 'shinyFanfare', 'repair']);

for (const [name, [per, at, play]] of Object.entries(REAL)) {
  const made = sfx[name]; // the made-up version
  sfx[name] = (...a) => {
    if (!loaded.sfx || (NEEDS_NOTES.has(name) && !loaded.music)) return made?.(...a);
    if (!ready() || !sfxOn() || !allow('real:' + name, per)) return;
    const q = at < 0 ? { vol: 1, pan: 0 } : place(a[at], a[at + 1]); if (q.vol <= 0.02) return;
    play({ v: q.vol, pan: q.pan }, a);
  };
}
