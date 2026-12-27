// 🚤 The fishing boat's screen. In port: pick gear or a block at the bottom, tap a square, choose a spot, set sail.
// At sea: she's out there live, with the skipper's log. Back: the trip plays out in a few seconds, then a choice, maybe a
// monster to fight, and the catch is sold. (Rules: js/fleet.js, art: js/fleet-art.js, the fight: tug.js.)
import { $, fmt } from '../util.js';
import { save } from '../save.js';
import { PARTS } from '../config.js';
import { showScreen, openModal, closeModal, updateTopBar, groupOf } from '../ui/shell.js';
import { sfx } from '../audio/sound.js';
import { saver } from '../power.js';
import { BY_ID, giftName, nextGift } from '../dock.js';
import { bumpStat, peakStat, takeEarned } from '../game/narrator.js';
import { showEarned } from './fun.js';
import * as F from '../fleet.js';
import { drawSea, drawWeather, drawPier, rope, drawBoat, drawDanger, drawThreat, drawPiece, drawCatch, drawMonster, viewOf, PAINTS } from '../fleet-art.js';
import { tug } from './tug.js';

let on = false, home = 'build', V = null, t = 0, last = 0, tool = 'net', spot = 0, drift = 0, R = null, fly = [], bits = [], pops = [], shake = 0, tick = 0, busy = false;
const left = ms => { if (ms < 6e4) return Math.max(1, Math.ceil(ms / 1000)) + ' s'; const m = Math.max(1, Math.ceil(ms / 6e4)); return m >= 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m} min`; }, dur = m => (m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? ' ' + m % 60 + ' min' : ''}` : m + ' min');
const mode = () => (R ? 'replay' : !F.fleet.trip ? 'port' : F.back() ? 'back' : 'sea');

/* ---------- what the skipper says ---------- */
const SAY = {
  fish: ['Nets up! {f}.', '{f}. Lunch says hello.', 'Hauled in {f}!', '{f}! They looked surprised.', 'In they come: {f}.', '{f}. I named one Kevin.'],
  pots: ['Pots up: {f}. Mind your fingers!', 'The crab pots are full of claws: {f}.', '{f}. They are all very cross.'],
  full: ['No more room! The rest are laughing at us.', 'Hold\'s full. I am sitting on a fish.'],
  dodge: ['Hard to port! It missed us!', 'Saw it coming. Not a scratch.'], miss: ['It sailed right through a gap. Lucky!', 'Missed us by a whisker.'],
  held: { cove: ['Bumped a rock. The {b} held!', 'Crunch! Only the rock is crying.'], kelp: ['A log! The {b} held!', 'Bonk. The {b} did not care.'], wreck: ['Ghost cannon! The {b} held!', 'BOO-m! The {b} was not scared.'], banks: ['Big wave! The {b} held!', 'Wave to the side. {b}: 1, ocean: 0.'], ice: ['We broke the ice! The {b} held!', 'Iceberg ahead! Iceberg behind. Good {b}.'], fire: ['Hot rock! The {b} held!', 'Lava bounced off the {b}. I have singed whiskers.'], deep: ['Shark! It bit the {b} and lost a tooth.', 'Chomp! The {b} held. Good {b}.'], trench: ['A tentacle! The {b} held!', 'It slapped the {b}. I slapped it back.'] },
  broke: { cove: ['A rock took out the {b}!', 'Crunch! There goes the {b}.'], kelp: ['A log went right through the {b}!', 'Timber! No more {b}.'], wreck: ['A ghost sank the {b}! Rude.', 'Cannonball! Goodbye, {b}.'], banks: ['A wave ripped off the {b}!', 'The sea wanted the {b}. The sea got it.'], ice: ['The ice won. We lost the {b}.', 'Crack! That was the {b}, not the ice.'], fire: ['Lava ate the {b}!', 'The {b} is on fire. The {b} is gone.'], deep: ['Chomp! No more {b}.', 'A shark ate the {b}. The whole thing!'], trench: ['An arm took the {b}! It waved goodbye.', 'Something borrowed the {b}. Forever.'] },
  cab: ['Something hit MY CABIN. My tea!', 'Water in the cabin! And in my hat!'], wreck: ['We\'re sinking! Got a tow home, but half the fish got away.'], hook: ['Something HUGE is on the line! I\'ll hold it till you\'re here!'],
};
const nameOf = v => (F.GEAR[v] ? F.GEAR[v].name.toLowerCase() : (PARTS[v]?.name || 'block').replace(/ block$/i, '').toLowerCase());
const many = L => { const n = {}; for (const [id] of L) n[id] = (n[id] || 0) + 1; return Object.entries(n).map(([id, k]) => (k > 1 ? `${k} × ${BY_ID[id].name}` : BY_ID[id].name)).join(', '); };
function says(T, e, i) {
  const S = F.SPOTS[T.spot].id, L = e.kind === 'hit' ? (e.out.length ? SAY.broke[S] : e.cab ? SAY.cab : e.miss ? SAY.miss : SAY.held[S]) : SAY[e.kind], s = L[(T.seed + i) % L.length]; const b = e.kind === 'hit' && (e.out[0] || e.hurt[0]);
  return s.replace(/\{b\}/g, b ? nameOf(T.on[b]) : '').replace('{f}', e.got ? many(e.got) : '');
}
const isCatch = e => e.kind === 'fish' || e.kind === 'pots', ICON = { fish: '🐟', pots: '🦀', full: '📦', dodge: '💨', wreck: '🆘', hook: '❗' }, iconOf = e => (e.kind === 'hit' ? (e.out.length ? '💥' : e.cab ? '😱' : e.miss ? '😅' : '🛡️') : ICON[e.kind]);
// how the boat looks after these events
function looks(T, ev) { const hp = {}, full = {}; let cab = 1; for (const [k, v] of Object.entries(T.on)) { full[k] = F.GEAR[v] ? 10 : PARTS[v].hp; hp[k] = 1; } for (const e of ev) if (e.kind === 'hit') { for (const k of e.hurt) hp[k] = e.out.includes(k) ? 0 : Math.min(hp[k], 0.55); if (e.cab) cab = Math.max(0.05, e.cabLeft); } return { hp, cab }; }

/* ---------- drawing ---------- */
function size() { const v = $('flview'), W = v.clientWidth, H = v.clientHeight; if (W < 50 || H < 50) return; const d = Math.min(saver() ? 1.25 : 2, devicePixelRatio || 1), cv = $('flc'); V = { W, H, d }; cv.width = W * d; cv.height = H * d; }
function place(q) {
  const Z = F.SIZES[q], m = mode(), port = m === 'port', left = port || m === 'back' ? Math.min(66, V.W * 0.125) : 0, arrows = port ? F.SPOTS[spot].from : {}, ax = (arrows.stern ? 26 : 0) + (arrows.bow ? 36 : 0) + 14, ay = (arrows.side ? 52 : 0) + 26, bottom = port || m === 'back' ? 0 : 44;
  const z = Math.min((V.W - left - ax) / (Z.w + 2.5), (V.H - ay - bottom) / (Z.h + 0.95), port ? 104 : m === 'back' ? 96 : Math.min(74, V.H / (Z.h + 3.4))), w = Z.w * z, h = Z.h * z; return { Z, z, x: left + (arrows.stern ? 26 : 0) + z * 0.7 + (V.W - left - ax - (Z.w + 2.5) * z) / 2 + 7, y: (V.H - bottom - h) / 2, pier: left };
}
function loop(now) {
  if (!on) return; requestAnimationFrame(loop); if (document.hidden || !V || document.querySelector('.tug') || now - last < 1000 / (saver() ? 24 : 50) - 3) return; const dt = Math.min(0.08, (now - last) / 1000); last = now; t += dt;
  if (now - tick > 1000 && !R) { tick = now; const m = mode(); if (m === 'sea' || m !== lastMode) side(); } step(dt); if (V.W > 50) draw(dt);
}
let lastMode = '';
function draw(dt) {
  const g = $('flc').getContext('2d'), { W, H, d } = V, m = mode(), T = F.fleet.trip, away = m === 'sea' || m === 'replay', id = away ? F.SPOTS[T.spot].id : 'dock'; shake = Math.max(0, shake - dt); g.setTransform(d, 0, 0, d, 0, 0); if (shake) g.translate((Math.random() - 0.5) * 22 * shake, (Math.random() - 0.5) * 22 * shake);
  if (away) drift += dt * (m === 'replay' ? 95 : 42); drawSea(g, id, W, H, t, drift, d); const q = away || m === 'back' ? { size: T.size, on: T.on, paint: F.fleet.paint } : { size: F.fleet.size, on: F.fleet.on, paint: F.fleet.paint }, P = place(q.size), rough = ['banks', 'wreck', 'trench'].includes(id), rock = away ? (rough ? 7 : 3) : 1.5, x = P.x + Math.sin(t * 0.9) * rock, y = P.y + Math.sin(t * 1.4) * rock; if (P.pier) { drawPier(g, P.pier, H, t, d); for (const S of [0, 1]) rope(g, P.pier - 5, y + (S ? P.Z.h * P.z + 10 : -10), x - P.z * 0.2, y + P.Z.h * P.z * S + (S ? 1 : -1) * P.z * 0.13, 12); }
  let s = {}; if (R) s = { ...looks(T, R.ev.slice(0, R.i)), away: true }; else if (m === 'sea') s = { ...looks(T, seen(T)), away: true }; else if (m === 'back') s = looks(T, F.simulate(T).ev); else s = { grid: true, good: spots().good }; g.save(); if (away && rough) { g.translate(x + P.Z.w * P.z / 2, y + P.Z.h * P.z / 2); g.rotate(Math.sin(t * 1.1) * 0.022); g.translate(-x - P.Z.w * P.z / 2, -y - P.Z.h * P.z / 2); } drawBoat(g, q, x, y, P.z, t, s); g.restore(); R && (R.P = { ...P, x, y });
  if (m === 'port') { for (const [c, r] of spots().best) { g.strokeStyle = `rgba(122,255,170,${0.55 + Math.sin(t * 4) * 0.35})`; g.lineWidth = 3; g.beginPath(); g.roundRect(x + c * P.z + 2, y + r * P.z + 2, P.z - 4, P.z - 4, 8); g.stroke(); } drawDanger(g, P.Z, F.SPOTS[spot].from, x, y, P.z, t); g.font = `900 ${P.z * 0.62}px Nunito,sans-serif`; g.textAlign = 'center'; for (const k of F.fleet.last) { const [c, r] = k.split(',').map(Number); g.fillStyle = 'rgba(210,40,24,.34)'; g.beginPath(); g.roundRect(x + c * P.z + 3, y + r * P.z + 3, P.z - 6, P.z - 6, 7); g.fill(); g.lineWidth = 5; g.strokeStyle = '#7a140a'; g.fillStyle = '#fff'; g.strokeText('✕', x + (c + 0.5) * P.z, y + (r + 0.72) * P.z); g.fillText('✕', x + (c + 0.5) * P.z, y + (r + 0.72) * P.z); } }
  if (R?.now?.kind === 'hit' || R?.now?.kind === 'dodge') { const e = R.now, p = Math.min(1, R.t / 0.55), [X, Y, a] = target(e, R.P); if (R.t < 1.05) drawThreat(g, id, e.from, e.kind === 'dodge' ? X : X, e.kind === 'dodge' ? Y + (e.from === 'bow' || e.from === 'stern' ? p * R.P.z * 2.4 : 0) : Y, a, R.t < 0.55 ? p * p : 1 - Math.min(1, (R.t - 0.55) * 1.4) * 0.6, R.P.z, t); }
  if (away) drawWeather(g, id, W, H, t);
  for (const f of fly) { f.t += dt; if (f.t < 0) continue; const p = Math.min(1, f.t / 0.75), e = p * p * (3 - 2 * p), X = f.x + (f.tx - f.x) * e, Y = f.y + (f.ty - f.y) * e - Math.sin(p * Math.PI) * 60; drawCatch(g, f.id, X, Y, 1.35 * (1 - p * 0.35), t, f.x > f.tx); if (p >= 1) { f.done = true; if (R) R.fish++; sfx.coin?.(1 + BY_ID[f.id].r * 2); } } fly = fly.filter(f => !f.done);
  for (const b of bits) { b.t += dt; b.vy += 380 * dt; b.x += b.vx * dt; b.y += b.vy * dt; g.save(); g.translate(b.x, b.y); g.rotate(b.t * b.s); g.globalAlpha = Math.max(0, 1 - b.t / 0.9); g.fillStyle = b.c; g.fillRect(-b.r, -b.r * 0.6, b.r * 2, b.r * 1.2); g.restore(); } bits = bits.filter(b => b.t < 0.9);
  g.textAlign = 'center'; for (const q2 of pops) { q2.t += dt; const p = q2.t / 1.3; if (p >= 1) continue; g.globalAlpha = Math.min(1, (1 - p) * 2.4); g.font = '400 24px "Lilita One",Nunito,sans-serif'; g.lineWidth = 6; g.lineJoin = 'round'; g.strokeStyle = 'rgba(6,24,38,.85)'; g.fillStyle = q2.c || '#ffd84a'; g.strokeText(q2.s, q2.x, q2.y - p * 40); g.fillText(q2.s, q2.x, q2.y - p * 40); g.globalAlpha = 1; } pops = pops.filter(q2 => q2.t < 1.3);
}
// which gear is in a good spot now, and where the piece you're holding would be (worked out again when something changes)
let spotKey = '', spotIs = { good: {}, best: [] };
function spots() {
  const f = F.fleet, key = JSON.stringify([f.on, f.size, tool]); if (key === spotKey) return spotIs; spotKey = key; const Z = F.size(), good = {}, best = []; for (const k in f.on) if (F.GEAR[f.on[k]] && F.power(Z, f.on, k).good) good[k] = true;
  if (F.GEAR[tool]) for (let c = 0; c < Z.w; c++) for (let r = 0; r < Z.h; r++) { const k = c + ',' + r; if (!F.inCab(Z, c, r) && f.on[k] !== tool && !F.isHull(f.on[k]) && F.power(Z, { ...f.on, [k]: tool }, k).good) best.push([c, r]); } return (spotIs = { good, best });
}
// where a hit lands: the first thing it touches, and the way it's heading
function target(e, P) { const Z = P.Z, z = P.z, k = e.hurt?.[0]?.split(',').map(Number), [a, b, cw, ch] = Z.cab; if (e.from === 'bow') { const c = k ? k[0] : e.cab ? a + cw - 1 : Z.w - 1; return [P.x + (c + 1) * z + z * 0.25, P.y + (e.lane + 0.5) * z, Math.PI]; } if (e.from === 'stern') { const c = k ? k[0] : e.cab ? a : 0; return [P.x + c * z - z * 0.35, P.y + (e.lane + 0.5) * z, 0]; } if (e.from === 'port') { const r = k ? k[1] : e.cab ? b : 0; return [P.x + (e.lane + 0.5) * z, P.y + r * z - z * 0.1, Math.PI / 2]; } const r = k ? k[1] : e.cab ? b + ch - 1 : Z.h - 1; return [P.x + (e.lane + 0.5) * z, P.y + (r + 1) * z + z * 0.1, -Math.PI / 2]; }

/* ---------- the trip, played back ---------- */
const LEN = { fish: 1.5, pots: 1.6, hit: 1.75, dodge: 1.5, full: 1.4, wreck: 2.4, hook: 1.9 };
function replay() { const T = F.fleet.trip, ev = F.simulate(T).ev; R = { ev, i: 0, t: 0, now: null, fish: 0, landed: false, wait: 0.7 }; fly = []; bits = []; side(); }
function step(dt) {
  if (!R || busy) return; const T = F.fleet.trip; if (R.wait > 0) { R.wait -= dt; return; }
  if (!R.now) { if (R.i >= R.ev.length) { if (!R.over) { R.over = 0.01; cap(''); } if ((R.over += dt) > 0.6) endReplay(); return; } R.now = R.ev[R.i]; R.t = 0; R.landed = false; cap(`${iconOf(R.now)} ${says(T, R.now, R.i)}`); const e = R.now, P = R.P || place(T.size), cx = P.x + P.Z.w * P.z / 2, cy = P.y + P.Z.h * P.z / 2;
    if (isCatch(e)) e.got.slice(0, 9).forEach(([id], i) => fly.push({ id, x: cx + (i % 2 ? 1 : -1) * (P.Z.w * P.z * 0.5 + 60 + Math.random() * 60), y: cy + (Math.random() - 0.5) * P.Z.h * P.z * 1.5, tx: cx, ty: cy, t: -i * 0.09 })); if (e.kind === 'hook') { sfx.roar?.(); shake = 0.5; } if (e.kind === 'wreck') { sfx.crumble?.('wood'); shake = 0.6; } R.i0 = R.i; if (e.kind !== 'hit') R.i++; }
  R.t += dt; const e = R.now; if (e.kind === 'hit' && !R.landed && R.t > 0.55) { R.landed = true; R.i++; const [X, Y] = target(e, R.P); shake = e.miss ? 0.1 : 0.4; if (!e.miss) { e.out.length ? sfx.crumble?.(blockSound(T.on[e.out[0]])) : sfx.hit?.(blockSound(T.on[e.hurt[0]]), 45); for (let i = 0; i < (e.out.length ? 26 : 8); i++) bits.push({ x: X, y: Y, vx: (Math.random() - 0.5) * 380, vy: -Math.random() * 260, r: 3 + Math.random() * 5, s: (Math.random() - 0.5) * 16, t: 0, c: e.out.length ? ['#a8703c', '#7a4a20', '#e8d0a0', '#8a98a4'][i % 4] : '#eafaff' }); pops.push({ s: e.out.length ? 'SMASH!' : e.cab ? 'OUCH!' : 'CLANG!', x: X, y: Y, t: 0, c: e.out.length || e.cab ? '#ff8a6a' : '#9affc8' }); } else sfx.splash?.(); side(); }
  if (R.t > LEN[e.kind]) { R.now = null; if (isCatch(e)) side(); }
}
const blockSound = v => (!v || F.GEAR[v] ? 'wood' : v);
function cap(s) { const el = $('flcap'); el.innerHTML = s; el.hidden = !s; }
function endReplay() { const T = F.fleet.trip; R = null; cap(''); fly = []; if (T) { T.step = 1; F.saveFleet(); } side(); next(); }
// what's left to do before the catch can be sold: watch the trip, the choice, the monster
export function next() {
  const T = F.fleet.trip; if (!T || !F.back() || busy || !on) return; if (!T.step) return replay(); const s = F.simulate(T), c = !T.call && F.callOf(T, s), h = s.ev.find(e => e.kind === 'hook');
  if (c) return choice(c); if (h && !T.fight) return monster(h, s); bill();
}
function choice(c) {
  openModal(`<h2>${c.icon} On the way home...</h2><p class="flsay">"${c.ask}"</p><div class="flodds"><i><i style="width:${Math.round(c.chance * 100)}%"></i></i><span><b>${Math.round(c.chance * 100)}%</b> chance it works. ${c.why}.</span></div><div class="fl2b"><button class="big" id="cYes">${c.yes}</button><button class="tb" id="cNo">${c.no}</button></div><button data-close id="cX"></button>`);
  const go = yes => { const a = F.answer(yes), e = a.r === 'win' ? c.won : a.r === 'lose' ? c.lost : c.passed; if (!e) { closeModal(); return next(); } if (a.r === 'win') sfx.achievement?.(); else if (a.r === 'lose') sfx.crumble?.('wood'); openModal(`<h2>${a.r === 'win' ? '🎉 It worked!' : a.r === 'lose' ? '😬 It didn\'t.' : c.icon + ' Off we go'}</h2><p class="flsay">"${e}"</p><button class="big" id="mOk">OK</button>`); $('mOk').onclick = () => { closeModal(); next(); }; };
  $('cYes').onclick = () => go(true); $('cNo').onclick = () => go(false); $('cX').onclick = closeModal; // ✕: decide later (the boat waits)
}
function monster(h, s) {
  const M = F.MON[h.id], T = F.fleet.trip, rods = s.left.rod, spear = s.left.harpoon, hurt = (F.fleet.hurt[M.id] || 0) + spear, again = F.fleet.won[M.id];
  openModal(`<h2>❗ ${M.name} is on the line!</h2><canvas class="flmon" width="560" height="220"></canvas><p class="flsay">"${M.says}"</p><p class="info">${again ? `You've landed one of <b>${fmt(again)} cm</b>. Beat it?` : `Worth <b>${fmt(M.gold)} gold</b> the first time.`}${F.fleet.hurt[M.id] ? ' <b>It\'s still tired from last time.</b>' : ''}${spear ? ' Your harpoon tired it out.' : ''} ${rods ? 'Your rods make the line stronger.' : 'No rods left, so the line is weak.'}</p><button class="big flst" id="mFight">Fight!</button><button data-close id="mLater"></button>`);
  const cv = $('mc').querySelector('.flmon'), g = cv.getContext('2d'), A = viewOf(T.spot); g.scale(2, 2); const G = g.createLinearGradient(0, 0, 0, 110); A.sea.forEach((c, i) => G.addColorStop(i / 2, c)); g.fillStyle = G; g.fillRect(0, 0, 280, 110); drawMonster(g, M, 140, 60, 2.5, 0.6); $('mLater').onclick = closeModal;
  $('mFight').onclick = async () => { closeModal(); busy = true; const ok = await tug({ mon: M, cm: h.cm, rods, hurt, boat: { size: T.size, on: T.on, paint: F.fleet.paint, hp: looks(T, s.ev).hp }, spot: T.spot }); busy = false; last = performance.now(); F.fought(ok); if (!on) return; if (ok) return next(); openModal(`<h2>${M.name} got away</h2><p class="flsay">"It'll remember us. And it's tired now, so next time will be easier."</p><button class="big" id="mOk">OK</button>`); $('mOk').onclick = () => { closeModal(); next(); }; };
}
function bill() {
  const q = F.tally(), T = F.fleet.trip, n = {}; for (const [id, cm] of q.got) { const e = n[id] || (n[id] = { n: 0, cm: 0 }); e.n++; e.cm = Math.max(e.cm, cm); } const L = Object.entries(n).sort((a, b) => BY_ID[b[0]].r - BY_ID[a[0]].r || BY_ID[b[0]].v - BY_ID[a[0]].v), row = (a, b, c = '') => `<div class="flrow ${c}"><span>${a}</span><b>${b}</b></div>`;
  openModal(`<h2>${F.SPOTS[T.spot].icon} The catch</h2>${q.M ? `<div class="fltro">🏆 <span><b>${q.M.name}</b>, ${fmt(q.hook.cm)} cm${q.isNew ? '. New on your wall!' : q.hook.cm > F.fleet.won[q.M.id] ? '. Your biggest yet!' : ''}</span></div>` : ''}${stageBar(T.spot, q.got.length + (q.M ? F.MONSTER_IS : 0))}<div class="flfish">${L.map(([id, e]) => `<div class="r${BY_ID[id].r}"><canvas width="120" height="84" data-f="${id}"></canvas><b>${BY_ID[id].name}${e.n > 1 ? ` ×${e.n}` : ''}</b><small>${!F.fleet.rec[id] ? '✨ New!' : e.cm > F.fleet.rec[id] ? '📏 Record!' : ''} ${e.cm} cm</small></div>`).join('') || '<p>No fish this time.</p>'}</div>
    ${row(`${q.got.length} fish`, '+' + fmt(q.fish))}${q.bonus ? row('Bonus on the way home', '+' + fmt(q.bonus)) : ''}${q.monster ? row(q.M.name, '+' + fmt(q.monster)) : ''}${q.mend ? row(`Repairs (${q.s.broken.length} broken)`, '−' + fmt(q.mend), 'neg') : ''}<button class="big flst" id="mOk">Sell: +${fmt(q.total)} gold</button>`);
  for (const cv of $('mc').querySelectorAll('[data-f]')) { const g = cv.getContext('2d'); g.scale(2, 2); drawCatch(g, cv.dataset.f, 30, 21, 1.12, 0.4); }
  $('mOk').onclick = () => {
    const r = F.land(); closeModal(); if (!r) return; bumpStat('boatTrips'); peakStat('tripPeak', r.got.length); peakStat('monstersLanded', F.wins()); sfx.coin?.(8); updateTopBar(); pops.push({ s: `+${fmt(r.total)} gold`, x: V.W / 2, y: V.H / 2, t: 0 }); if (r.open) spot = r.open; tip = ''; spotKey = ''; side(); fishDot(); if (r.s.broken.length) hint('She\'s mended. The ✕ squares broke on that trip: tougher blocks there?'); if (r.clear) return cleared(T.spot, r); if (r.gifts.length) return gifts(r); prizes();
  };
}
// how far along a stage is. more: what the trip in front of you adds
const stageBar = (i, more = 0) => { const S = F.SPOTS[i], n = F.fleet.done[S.id] || 0; if (!S.goal) return `<div class="flbar"><i><i style="width:${F.cleared(i) ? 100 : 0}%"></i></i><span>${F.cleared(i) ? '✓ Granny Kraken landed!' : 'Land <b>Granny Kraken</b>'}</span></div>`; const now = Math.min(S.goal, n + more); return `<div class="flbar"><i><i style="width:${now / S.goal * 100}%"></i></i><span>${n >= S.goal ? '✓ Stage cleared' : `<b>${now}/${S.goal}</b> fish to clear stage ${i + 1}${more && now >= S.goal ? ' ✓' : ''}`}</span></div>`; };
function cleared(i, r) {
  const S = F.SPOTS[i], N = r.open ? F.SPOTS[r.open] : null; sfx.achievement?.(); openModal(`<h2>🎉 Stage ${i + 1} cleared!</h2>${N ? `<div class="flnew"><i>${N.icon}</i><span><b>Stage ${r.open + 1}: ${N.name}</b>${N.says} Two new monsters live there.</span></div>` : '<p>You\'ve fished every stage there is. Skipper Mo is crying, but he says it\'s the sea spray.</p>'}${r.gifts.map(giftRow).join('')}${r.gear.map(k => `<div class="flnew"><canvas width="112" height="112" data-g="${k}"></canvas><span><b>New gear: ${F.GEAR[k].name}</b>${F.GEAR[k].says} ${F.GEAR[k].best}</span></div>`).join('')}<div class="flnew"><canvas width="168" height="112" data-pt="${S.paint}"></canvas><span><b>New paint job</b>Put it on with the 🎨 button.</span></div><button class="big flst" id="mOk">Let's go!</button>`);
  for (const cv of $('mc').querySelectorAll('[data-g]')) drawPiece(cv.getContext('2d'), cv.dataset.g, 6, 6, 100, 1, 0.5); paintPics(); $('mOk').onclick = () => { closeModal(); prizes(); };
}
// gifts for the monsters on your wall, and achievements
const giftRow = id => `<div class="flnew"><i>🎁</i><span><b>A gift: ${giftName(id)}</b>${id.startsWith('fp_') ? 'It joins you on the Fishing River.' : 'Put it on in ★ Daily, under Boat style.'}</span></div>`;
function gifts(r) { sfx.achievement?.(); openModal(`<h2>🏆 ${F.wins()} monster${F.wins() === 1 ? '' : 's'} on your wall!</h2>${r.gifts.map(giftRow).join('')}<button class="big flst" id="mOk">Thanks!</button>`); $('mOk').onclick = () => { closeModal(); prizes(); }; }
function prizes() { const e = takeEarned(); if (e.length) { updateTopBar(); showEarned(e); } }
function paintPics() { for (const cv of $('mc').querySelectorAll('[data-pt]')) { const g = cv.getContext('2d'), z = Math.min(cv.width / 5.7, cv.height / 4.2); g.clearRect(0, 0, cv.width, cv.height); drawBoat(g, { size: 0, on: {}, paint: cv.dataset.pt }, (cv.width - 5.4 * z) / 2 + z * 0.75, (cv.height - 3 * z) / 2, z, 1); } }

/* ---------- the panels ---------- */
const dots = n => { const k = Math.min(4, Math.round(n)); return '●'.repeat(k) + '○'.repeat(4 - k); };
const seen = T => { const p = F.progress() * (T.cut ?? 1); return F.simulate(T).ev.filter(e => e.at <= (T.cut != null ? T.cut : p)); };
let tip = ''; const START = '<b>Pick a piece, then tap a square.</b> Tough blocks go by the red arrows. Gear works better on the green squares.', hint = s => { tip = s; side(); }; // (in port, hints are in the side panel, never over the boat)
let shown = ''; function fill(h) { const el = $('flside'); if (shown === h) return; const a = el.querySelector('.fllog')?.scrollTop || 0; el.innerHTML = shown = h; const l = el.querySelector('.fllog'); if (l) l.scrollTop = a; }
function side() {
  const m = mode(), T = F.fleet.trip; lastMode = m; document.querySelector('#v-fleet').dataset.m = m; $('flshelf').hidden = m !== 'port'; chips(); const gold = `<span class="flgold"><i class="coin"></i>${fmt(save.coins)}</span>`;
  if (m === 'port') {
    const g = F.guess(spot), S = F.SPOTS[spot], pc = Math.round(g.safe * 100), open = F.spotOpen(spot);
    fill(`<div class="flhead"><b>Your ${F.size().name}</b>${gold}</div><div class="flstage"><button class="tb" data-go="-1" ${spot ? '' : 'disabled'} aria-label="Stage before">◀</button><button class="tb flname" id="flmap"><i>${open ? S.icon : '🔒'}</i><span><small>Stage ${spot + 1} of ${F.SPOTS.length}</small>${S.name}</span></button><button class="tb" data-go="1" ${spot < F.SPOTS.length - 1 ? '' : 'disabled'} aria-label="Next stage">▶</button></div>${open ? stageBar(spot) : ''}<p class="flnote">${open ? S.says : `Clear stage ${spot} first.`}</p>
      <div class="flstats"><span>🐟 Fish<b>${Math.round(g.fish)}<small> / room ${g.room}</small></b></span><span>⏱ Trip<b>${dur(F.fleet.trips ? g.mins : 1)}</b></span><span>🛟 Safe<b class="${pc >= 85 ? 'fl3' : pc >= 55 ? 'fl2' : 'fl1'}">${pc}%</b></span><span>❗ Monster<b>${Math.round(g.hook * 100)}%</b></span><span>🎣 Line<b>${dots(g.line)}</b></span><span>🪙 About<b>${fmt(g.gold)}</b></span></div>${tip || !F.fleet.trips ? `<p class="fltip">${tip || START}</p>` : ''}<button class="big" id="flgo" ${open ? '' : 'disabled'}>${open ? 'Set sail!' : 'Not open yet'}</button>`); return shelf();
  }
  if (m === 'sea') {
    const ev = seen(T), n = ev.filter(isCatch).at(-1)?.n || 0, room = F.roomOf(F.totals(F.SIZES[T.size], T.on, T.lv)), w = F.fleet.trip.end - F.clock(); fill(`<div class="flhead"><b>${F.SPOTS[T.spot].icon} ${F.SPOTS[T.spot].name}</b></div><div class="fltime"><b>${left(w)}</b><small>${T.cut != null ? 'Heading home' : 'until she\'s back'}</small><i><i style="width:${(1 - w / Math.max(1, T.end - T.start)) * 100}%"></i></i></div><p class="flhold">🐟 <b>${n}</b> in the hold <small>(room for ${room})</small></p><div class="fllog">${ev.map((e, i) => `<p>${iconOf(e)} ${says(T, e, i)}</p>`).reverse().join('') || '<p>⚓ Off we go! I packed sandwiches.</p>'}</div>${T.cut == null && n ? '<button class="tb" id="flhome">Come home now</button>' : ''}${F.TEST ? '<button class="tb fltest" id="flskip">⏩ Skip the wait (test copy only)</button>' : ''}`); return;
  }
  if (m === 'replay') { const n = R.ev.slice(0, R.now?.kind === 'hit' && !R.landed ? R.i0 : R.i); fill(`<div class="flhead"><b>${F.SPOTS[T.spot].icon} How it went</b></div><p class="flhold">🐟 <b>${n.filter(isCatch).at(-1)?.n || 0}</b> in the hold</p><div class="fllog">${n.map((e, i) => `<p>${iconOf(e)} ${says(T, e, i)}</p>`).reverse().join('')}</div><button class="tb" id="flend">Skip ⏭</button>`); return; }
  fill(`<div class="flhead"><b>She's back!</b>${gold}</div><p class="flnote">Skipper Mo has a story for you${F.simulate(T).ev.some(e => e.kind === 'hook') && !T.fight ? ', and something is pulling on the line' : ''}.</p><button class="big" id="flsee">${T.step ? 'Finish the trip' : 'See how it went'}</button>`);
}
function shelf() {
  const el = $('flshelf'), H = F.hulls().slice(0, 16), x = el.scrollLeft, bt = (k, name, sub) => `<button class="flp${tool === k ? ' on' : ''}" data-p="${k}"><canvas width="96" height="96" data-t="${k}"></canvas><span>${name}</span><small>${sub}</small></button>`;
  el.innerHTML = `<button class="flp flauto" data-p="auto"><i>✨</i><span>Pack it<br>for me</span></button>${Object.entries(F.GEAR).map(([k, G]) => (F.gearOpen(k) ? bt(k, G.name + (F.fleet.lv[k] > 1 ? ' ' + '★'.repeat(F.fleet.lv[k] - 1) : ''), G.short) : `<button class="flp lock" data-p="lock" data-at="${G.at}"><i>🔒</i><span>${G.name}</span><small>stage ${G.at + 1}</small></button>`)).join('')}<i class="flsep"></i>${H.map(k => bt(k, PARTS[k].name.replace(/ block$/i, ''), `🛡️${PARTS[k].hp} · ${Math.max(0, F.free(k))} left`)).join('')}<button class="flp flauto" data-p="clear"><i>🧹</i><span>Clear</span></button>`;
  for (const cv of el.querySelectorAll('[data-t]')) { const g = cv.getContext('2d'); drawPiece(g, cv.dataset.t, 8, 8, 80, 1, 0.4); } el.scrollLeft = x;
}
function chips() { const m = mode(), n = F.nextSize(), h = `<button data-c="wall" aria-label="Monster wall">🏆<small>${F.wins()}/${F.MONSTERS.length}</small></button>${m === 'port' ? `${n ? '<button data-c="grow" aria-label="Bigger boat">⬆️<small>Bigger</small></button>' : ''}<button data-c="paint" aria-label="Paint">🎨<small>Paint</small></button>` : ''}<button data-c="river" aria-label="The Fishing River">🎣<small>River</small></button>`, el = $('flchips'); if (el.dataset.h !== h) { el.innerHTML = h; el.dataset.h = h; } }
function wall() {
  openModal(`<h2>🏆 Monster wall</h2><p class="info">Two monsters live in each stage. Land all ${F.MONSTERS.length}!${nextGift() ? ` <b>🎁 Next gift at ${nextGift().n}:</b> ${giftName(nextGift().id)}.` : ''}</p><div class="flwall">${F.MONSTERS.map(M => { const w = F.fleet.won[M.id]; return `<div class="${w ? 'won' : ''}"><canvas width="200" height="130" data-m="${M.id}"></canvas><b>${w ? M.name : '???'}</b><small>${w ? fmt(w) + ' cm' : `${F.SPOTS[M.spot].icon} Stage ${M.spot + 1}`}</small></div>`; }).join('')}</div>${F.TEST ? '<button class="tb fltest" id="flreset" style="width:100%;margin-top:10px">↺ Start fishing over (test copy only)</button>' : ''}<button data-close id="mOk"></button>`);
  for (const cv of $('mc').querySelectorAll('[data-m]')) { const g = cv.getContext('2d'), M = F.MON[cv.dataset.m]; g.scale(2, 2); if (!F.fleet.won[M.id]) g.filter = 'brightness(0) invert(.5)'; drawMonster(g, M, 50, 34, 1.45, 0.5); } $('mOk').onclick = closeModal; if ($('flreset')) $('flreset').onclick = () => { F.startOver(); closeModal(); spot = 0; tool = 'net'; tip = ''; spotKey = ''; chips(); side(); };
}
function chart() {
  const T = F.top(); openModal(`<h2>🗺️ Fishing stages</h2><div class="flchart">${F.SPOTS.map((S, i) => { const o = i <= T, gear = Object.keys(F.GEAR).filter(k => F.GEAR[k].at === i && i); return `<button class="${o ? '' : 'lock'}${i === spot ? ' on' : ''}" data-st="${i}"><i>${o ? S.icon : '🔒'}</i><span><b>${i + 1}. ${S.name}${F.cleared(i) ? ' ✓' : ''}</b><small>${o ? `${F.cleared(i) ? 'Cleared' : S.goal ? `${F.fleet.done[S.id] || 0}/${S.goal} fish` : 'Land Granny Kraken'} · about ${dur(S.mins)}` : `Opens${gear.length ? ` with new gear: ${gear.map(k => F.GEAR[k].name).join(', ')}` : ' after stage ' + i}`}</small></span></button>`; }).join('')}</div><button data-close id="mOk"></button>`);
  $('mOk').onclick = closeModal; for (const b of $('mc').querySelectorAll('[data-st]')) b.onclick = () => { spot = +b.dataset.st; tip = ''; closeModal(); side(); };
}
function paints() {
  const L = ['', ...Object.keys(PAINTS)]; openModal(`<h2>🎨 Paint</h2><p class="info">Each stage you clear wins a new paint job.</p><div class="flpaint">${L.map(p => { const i = F.SPOTS.findIndex(S => S.paint === p), o = F.paintOpen(p); return `<button class="${o ? '' : 'lock'}${F.fleet.paint === p ? ' on' : ''}" data-paint="${p}" ${o ? '' : 'disabled'}><canvas width="200" height="140" data-pt="${p}"></canvas><b>${p ? p[0].toUpperCase() + p.slice(1) : 'Plain'}</b><small>${F.fleet.paint === p ? '✓ On now' : o ? 'Tap to paint' : `Clear stage ${i + 1}`}</small></button>`; }).join('')}</div><button data-close id="mOk"></button>`);
  paintPics(); $('mOk').onclick = closeModal; for (const b of $('mc').querySelectorAll('[data-paint]')) b.onclick = () => { F.setPaint(b.dataset.paint); sfx.spray?.(); paints(); };
}
function grow() { const n = F.nextSize(), o = F.size(), ok = save.coins >= n.cost; openModal(`<h2>⬆️ ${n.name}</h2><canvas class="flbig" width="640" height="300"></canvas><p><b>${F.squares(n)} squares</b> to fill instead of ${F.squares(o)}, and a tougher wheelhouse.</p><button class="big" id="gYes" ${ok ? '' : 'disabled'}>${ok ? `Buy it: ${fmt(n.cost)} gold` : `${fmt(n.cost)} gold (you have ${fmt(save.coins)})`}</button><button data-close id="gNo"></button>`); { const cv = $('mc').querySelector('.flbig'), g = cv.getContext('2d'), z = Math.min(640 / (n.w + 2.7), 300 / (n.h + 1)); drawBoat(g, { size: F.fleet.size + 1, on: {}, paint: F.fleet.paint }, (640 - (n.w + 2.5) * z) / 2 + z * 0.75, (300 - n.h * z) / 2, z, 1); } $('gNo').onclick = closeModal; $('gYes').onclick = () => { if (F.grow()) { sfx.achievement?.(); updateTopBar(); closeModal(); spotKey = ''; side(); hint('More room! Fill the empty squares.'); } }; }

// what the piece you're holding does, and its upgrade
const gearTip = k => { const G = F.GEAR[k], lv = F.fleet.lv[k], p = F.upCost(k); return `<b>${G.name}${lv > 1 ? ` (level ${lv})` : ''}:</b> ${G.says} <em>${G.best}</em>${p ? `<button class="tb" data-up="${k}" ${save.coins < p ? 'disabled' : ''}>Upgrade: ${fmt(p)} gold</button>` : ' Top level!'}`; };

const did = a => dispatchEvent(new CustomEvent('fleetact', { detail: a })); // tells the tutorial what you just did

/* ---------- tapping ---------- */
function tapMap(e) {
  if (mode() === 'back') return next(); if (mode() !== 'port') return; const q = $('flc').getBoundingClientRect(), P = place(F.fleet.size), c = Math.floor((e.clientX - q.left - P.x) / P.z), r = Math.floor((e.clientY - q.top - P.y) / P.z), Z = F.size(); if (c < 0 || r < 0 || c >= P.Z.w || r >= P.Z.h) return; if (F.inCab(Z, c, r)) return hint('That\'s Skipper Mo\'s wheelhouse. If it breaks, she loses half the fish.');
  if (!F.put(c, r, tool)) return hint(`You don't have any more ${nameOf(tool)} blocks.`); F.fleet.on[c + ',' + r] ? sfx.hit?.(blockSound(tool), 24) : sfx.splash?.(); tip = F.GEAR[tool] ? gearTip(tool) : ''; side();
}
export function fishDot() { const d = $('fishDot'); if (d) d.hidden = !F.news(); }
export function renderFleet() {
  document.body.classList.add('fleetopen'); on = true; R = null; busy = false; fly = []; bits = []; pops = []; F.fit(); spotKey = ''; spot = F.spotOpen(F.fleet.spot) ? F.fleet.spot : F.top(); if (!F.gearOpen(tool) && F.GEAR[tool]) tool = 'net'; tip = ''; shown = ''; cap(''); side(); size(); last = performance.now(); requestAnimationFrame(loop);
}
function shut() { on = false; R = null; document.body.classList.remove('fleetopen'); fishDot(); }
export function initFleet() {
  addEventListener('screenshow', e => { if (e.detail !== 'fleet' && on) shut(); if (groupOf(e.detail) && groupOf(e.detail) !== 'fishing') home = e.detail; }); addEventListener('resize', () => on && size()); new ResizeObserver(() => on && size()).observe($('flview')); // (a hint in the side panel can change how tall the sea is) fishDot(); setInterval(() => { if (!document.hidden) fishDot(); }, 30000);
  $('flc').addEventListener('click', tapMap); $('flx').onclick = () => { if (busy) return; if (R) return endReplay(); showScreen(home); };
  $('flchips').addEventListener('click', e => { const c = e.target.closest('button')?.dataset.c; if (!c || busy || R) return; if (c === 'wall') wall(); else if (c === 'grow') grow(); else if (c === 'paint') paints(); else showScreen('fishing'); });
  $('flshelf').addEventListener('click', e => { const b = e.target.closest('button'), p = b?.dataset.p; if (!p) return; if (p === 'lock') return hint(`${b.querySelector('span').textContent} opens with stage ${+b.dataset.at + 1}.`); if (p === 'auto') { F.autoPack(spot); did('pack'); sfx.hit?.('wood', 30); tip = ''; } else if (p === 'clear') { F.fleet.on = {}; F.fleet.last = []; F.saveFleet(); sfx.splash?.(); tip = ''; } else { tool = p; tip = (F.GEAR[p] ? gearTip(p) : `<b>${PARTS[p].name}:</b> takes ${PARTS[p].hp} damage before it breaks. Put it where the arrows point.`); } side(); });
  $('flside').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || b.disabled) return; if (b.dataset.go) { spot = Math.max(0, Math.min(F.SPOTS.length - 1, spot + +b.dataset.go)); tip = ''; return side(); } if (b.id === 'flmap') return chart(); if (b.dataset.up) { if (F.upgrade(b.dataset.up)) { sfx.achievement?.(); updateTopBar(); tip = gearTip(b.dataset.up); side(); } return; }
    if (b.id === 'flgo') { if (F.sail(spot)) { did('sail'); drift = 0; sfx.splash?.(); sfx.achievement?.(); cap(''); side(); } } else if (b.id === 'flsee') next(); else if (b.id === 'flend') endReplay(); else if (b.id === 'flskip') { F.jumpEnd(); side(); }
    else if (b.id === 'flhome') { const n = seen(F.fleet.trip).filter(isCatch).at(-1)?.n || 0; openModal(`<h2>Come home now?</h2><p>She'll bring back the <b>${n} fish</b> she has, and miss whatever comes next.</p><button class="big" id="hYes">Come home</button><button data-close id="hNo"></button>`); $('hNo').onclick = closeModal; $('hYes').onclick = () => { F.callHome(); closeModal(); side(); }; }
  });
}
