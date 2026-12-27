// 🚤 The fishing boat's screen. In port: pick gear or a block at the bottom, tap a square, choose a spot, set sail.
// At sea: she's out there live, with the skipper's log. Back: the trip plays out in a few seconds, then a choice, maybe a
// monster to fight, and the catch is sold. (Rules: js/fleet.js, art: js/fleet-art.js, the fight: tug.js.)
import { $, fmt } from '../util.js';
import { save } from '../save.js';
import { PARTS } from '../config.js';
import { showScreen, openModal, closeModal, updateTopBar, groupOf } from '../ui/shell.js';
import { sfx } from '../audio/sound.js';
import { saver } from '../power.js';
import { BY_ID } from '../dock.js';
import * as F from '../fleet.js';
import { drawSea, drawPier, drawBoat, drawDanger, drawThreat, drawPiece, drawCatch } from '../fleet-art.js';
import { tug } from './tug.js';

let on = false, home = 'build', V = null, t = 0, last = 0, tool = 'net', spot = 0, drift = 0, R = null, fly = [], bits = [], pops = [], shake = 0, tick = 0, busy = false;
const left = ms => { if (ms < 6e4) return Math.max(1, Math.ceil(ms / 1000)) + ' s'; const m = Math.max(1, Math.ceil(ms / 6e4)); return m >= 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m} min`; }, dur = m => (m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? ' ' + m % 60 + ' min' : ''}` : m + ' min');
const mode = () => (R ? 'replay' : !F.fleet.trip ? 'port' : F.back() ? 'back' : 'sea');

/* ---------- what the skipper says ---------- */
const SAY = {
  fish: ['Nets up! {f}.', '{f}. Lunch says hello.', 'Hauled in {f}!', '{f}! They looked surprised.', 'In they come: {f}.', '{f}. I named one Kevin.'],
  full: ['No more room! The rest are laughing at us.', 'Hold\'s full. I am sitting on a fish.'],
  dodge: ['Gunned the motor. It missed!', 'Motor\'s worth every penny. Not a scratch.'], miss: ['It sailed right through a gap. Lucky!', 'Missed us by a whisker.'],
  held: { cove: ['Bumped a rock. The {b} held!', 'Crunch! Only the rock is crying.'], banks: ['Big wave! The {b} held!', 'Wave to the side. {b}: 1, ocean: 0.'], deep: ['Shark! It bit the {b} and lost a tooth.', 'Chomp! The {b} held. Good {b}.'] },
  broke: { cove: ['A rock took out the {b}!', 'Crunch! There goes the {b}.'], banks: ['A wave ripped off the {b}!', 'The sea wanted the {b}. The sea got it.'], deep: ['Chomp! No more {b}.', 'A shark ate the {b}. The whole thing!'] },
  cab: ['Something hit MY CABIN. My tea!', 'Water in the cabin! And in my hat!'], wreck: ['We\'re sinking! Got a tow home, but half the fish got away.'], hook: ['Something HUGE is on the line! I\'ll hold it till you\'re here!'],
};
const nameOf = v => (F.GEAR[v] ? F.GEAR[v].name.toLowerCase() : (PARTS[v]?.name || 'block').replace(/ block$/i, '').toLowerCase());
const many = L => { const n = {}; for (const [id] of L) n[id] = (n[id] || 0) + 1; return Object.entries(n).map(([id, k]) => (k > 1 ? `${k} × ${BY_ID[id].name}` : BY_ID[id].name)).join(', '); };
function says(T, e, i) {
  const S = F.SPOTS[T.spot].id, L = e.kind === 'hit' ? (e.out.length ? SAY.broke[S] : e.cab ? SAY.cab : e.miss ? SAY.miss : SAY.held[S]) : SAY[e.kind], s = L[(T.seed + i) % L.length]; const b = e.kind === 'hit' && (e.out[0] || e.hurt[0]);
  return s.replace(/\{b\}/g, b ? nameOf(T.on[b]) : '').replace('{f}', e.got ? many(e.got) : '');
}
const ICON = { fish: '🐟', full: '📦', dodge: '💨', wreck: '🆘', hook: '❗' }, iconOf = e => (e.kind === 'hit' ? (e.out.length ? '💥' : e.cab ? '😱' : e.miss ? '😅' : '🛡️') : ICON[e.kind]);
// how the boat looks after these events
function looks(T, ev) { const hp = {}, full = {}; let cab = 1; for (const [k, v] of Object.entries(T.on)) { full[k] = F.GEAR[v] ? 10 : PARTS[v].hp; hp[k] = 1; } for (const e of ev) if (e.kind === 'hit') { for (const k of e.hurt) hp[k] = e.out.includes(k) ? 0 : Math.min(hp[k], 0.55); if (e.cab) cab = e.cabLeft / 40; } return { hp, cab }; }

/* ---------- drawing ---------- */
function size() { const v = $('flview'), W = v.clientWidth, H = v.clientHeight; if (W < 50 || H < 50) return; const d = Math.min(saver() ? 1.25 : 2, devicePixelRatio || 1), cv = $('flc'); V = { W, H, d }; cv.width = W * d; cv.height = H * d; }
function place(q) { const Z = F.SIZES[q], m = mode() === 'port', pier = m || mode() === 'back' ? Math.min(70, V.W * 0.12) : 0, top = V.W < 520 ? 52 : mode() === 'port' ? 46 : 26, z = Math.min((V.W - pier - 60) / (Z.w + 1.9), (V.H - top - 40) / (Z.h + 1.15), m ? 96 : V.H / (Z.h + 2.6)), w = Z.w * z, h = Z.h * z; return { Z, z, x: pier + (V.W - pier - w - z * 0.6) / 2, y: top + (V.H - top - h) / 2, pier }; }
function loop(now) {
  if (!on) return; requestAnimationFrame(loop); if (document.hidden || !V || document.querySelector('.tug') || now - last < 1000 / (saver() ? 24 : 50) - 3) return; const dt = Math.min(0.08, (now - last) / 1000); last = now; t += dt;
  if (now - tick > 1000 && !R) { tick = now; const m = mode(); if (m === 'sea' || m !== lastMode) side(); } step(dt); draw(dt);
}
let lastMode = '';
function draw(dt) {
  const g = $('flc').getContext('2d'), { W, H, d } = V, m = mode(), T = F.fleet.trip, away = m === 'sea' || m === 'replay', id = away ? F.SPOTS[T.spot].id : 'dock'; shake = Math.max(0, shake - dt); g.setTransform(d, 0, 0, d, 0, 0); if (shake) g.translate((Math.random() - 0.5) * 22 * shake, (Math.random() - 0.5) * 22 * shake);
  if (away) drift += dt * (m === 'replay' ? 95 : 42); drawSea(g, id, W, H, t, drift, d); const q = away || m === 'back' ? { size: T.size, on: T.on } : { size: F.fleet.size, on: F.fleet.on }, P = place(q.size), rock = away ? (id === 'banks' ? 7 : 3) : 2, x = P.x + Math.sin(t * 0.9) * rock, y = P.y + Math.sin(t * 1.4) * rock; if (P.pier) { drawPier(g, P.pier, H, t); g.strokeStyle = '#efe2c0'; g.lineWidth = 3; for (const s of [0.15, 0.85]) { g.beginPath(); g.moveTo(P.pier - 2, y + P.Z.h * P.z * s + (s < 0.5 ? -14 : 14)); g.quadraticCurveTo((P.pier + x) / 2, y + P.Z.h * P.z * s + 14, x - P.z * 0.1, y + P.Z.h * P.z * s); g.stroke(); } }
  let s = {}; if (R) s = { ...looks(T, R.ev.slice(0, R.i)), away: true }; else if (m === 'sea') s = { ...looks(T, seen(T)), away: true }; else if (m === 'back') s = looks(T, F.simulate(T).ev); else s = { grid: true }; drawBoat(g, q, x, y, P.z, t, s); R && (R.P = { ...P, x, y });
  if (m === 'port') { drawDanger(g, P.Z, F.SPOTS[spot].from, x, y, P.z, t); g.font = `900 ${P.z * 0.62}px Nunito,sans-serif`; g.textAlign = 'center'; for (const k of F.fleet.last) { const [c, r] = k.split(',').map(Number); g.fillStyle = 'rgba(210,40,24,.34)'; g.beginPath(); g.roundRect(x + c * P.z + 3, y + r * P.z + 3, P.z - 6, P.z - 6, 7); g.fill(); g.lineWidth = 5; g.strokeStyle = '#7a140a'; g.fillStyle = '#fff'; g.strokeText('✕', x + (c + 0.5) * P.z, y + (r + 0.72) * P.z); g.fillText('✕', x + (c + 0.5) * P.z, y + (r + 0.72) * P.z); } }
  if (R?.now?.kind === 'hit' || R?.now?.kind === 'dodge') { const e = R.now, p = Math.min(1, R.t / 0.55), [X, Y, a] = target(e, R.P); if (R.t < 1.05) drawThreat(g, id, e.from, e.kind === 'dodge' ? X : X, e.kind === 'dodge' ? Y + (e.from === 'bow' || e.from === 'stern' ? p * R.P.z * 2.4 : 0) : Y, a, R.t < 0.55 ? p * p : 1 - Math.min(1, (R.t - 0.55) * 1.4) * 0.6, R.P.z, t); }
  for (const f of fly) { f.t += dt; if (f.t < 0) continue; const p = Math.min(1, f.t / 0.75), e = p * p * (3 - 2 * p), X = f.x + (f.tx - f.x) * e, Y = f.y + (f.ty - f.y) * e - Math.sin(p * Math.PI) * 60; drawCatch(g, f.id, X, Y, 1.35 * (1 - p * 0.35), t, f.x > f.tx); if (p >= 1) { f.done = true; if (R) R.fish++; sfx.coin?.(1 + BY_ID[f.id].r * 2); } } fly = fly.filter(f => !f.done);
  for (const b of bits) { b.t += dt; b.vy += 380 * dt; b.x += b.vx * dt; b.y += b.vy * dt; g.save(); g.translate(b.x, b.y); g.rotate(b.t * b.s); g.globalAlpha = Math.max(0, 1 - b.t / 0.9); g.fillStyle = b.c; g.fillRect(-b.r, -b.r * 0.6, b.r * 2, b.r * 1.2); g.restore(); } bits = bits.filter(b => b.t < 0.9);
  g.textAlign = 'center'; for (const q2 of pops) { q2.t += dt; const p = q2.t / 1.3; if (p >= 1) continue; g.globalAlpha = Math.min(1, (1 - p) * 2.4); g.font = '400 24px "Lilita One",Nunito,sans-serif'; g.lineWidth = 6; g.lineJoin = 'round'; g.strokeStyle = 'rgba(6,24,38,.85)'; g.fillStyle = q2.c || '#ffd84a'; g.strokeText(q2.s, q2.x, q2.y - p * 40); g.fillText(q2.s, q2.x, q2.y - p * 40); g.globalAlpha = 1; } pops = pops.filter(q2 => q2.t < 1.3);
}
// where a hit lands: the first thing it touches, and the way it's heading
function target(e, P) { const Z = P.Z, z = P.z, k = e.hurt?.[0]?.split(',').map(Number), [a, b] = F.cabin(Z); if (e.from === 'bow') { const c = k ? k[0] : e.cab ? a : Z.w - 1; return [P.x + (c + 1) * z + z * 0.25, P.y + (e.lane + 0.5) * z, Math.PI]; } if (e.from === 'stern') { const c = k ? k[0] : e.cab ? a : 0; return [P.x + c * z - z * 0.35, P.y + (e.lane + 0.5) * z, 0]; } if (e.from === 'port') { const r = k ? k[1] : e.cab ? b : 0; return [P.x + (e.lane + 0.5) * z, P.y + r * z - z * 0.1, Math.PI / 2]; } const r = k ? k[1] : e.cab ? b : Z.h - 1; return [P.x + (e.lane + 0.5) * z, P.y + (r + 1) * z + z * 0.1, -Math.PI / 2]; }

/* ---------- the trip, played back ---------- */
const LEN = { fish: 1.5, hit: 1.75, dodge: 1.5, full: 1.4, wreck: 2.4, hook: 1.9 };
function replay() { const T = F.fleet.trip, ev = F.simulate(T).ev; R = { ev, i: 0, t: 0, now: null, fish: 0, landed: false, wait: 0.7 }; fly = []; bits = []; side(); }
function step(dt) {
  if (!R || busy) return; const T = F.fleet.trip; if (R.wait > 0) { R.wait -= dt; return; }
  if (!R.now) { if (R.i >= R.ev.length) { if (!R.over) { R.over = 0.01; cap(''); } if ((R.over += dt) > 0.6) endReplay(); return; } R.now = R.ev[R.i]; R.t = 0; R.landed = false; cap(`${iconOf(R.now)} ${says(T, R.now, R.i)}`); const e = R.now, P = R.P || place(T.size), cx = P.x + P.Z.w * P.z / 2, cy = P.y + P.Z.h * P.z / 2;
    if (e.kind === 'fish') e.got.slice(0, 7).forEach(([id], i) => fly.push({ id, x: cx + (i % 2 ? 1 : -1) * (P.Z.w * P.z * 0.5 + 60 + Math.random() * 60), y: cy + (Math.random() - 0.5) * P.Z.h * P.z * 1.5, tx: cx, ty: cy, t: -i * 0.09 })); if (e.kind === 'hook') { sfx.roar?.(); shake = 0.5; } if (e.kind === 'wreck') { sfx.crumble?.('wood'); shake = 0.6; } R.i0 = R.i; if (e.kind !== 'hit') R.i++; }
  R.t += dt; const e = R.now; if (e.kind === 'hit' && !R.landed && R.t > 0.55) { R.landed = true; R.i++; const [X, Y] = target(e, R.P); shake = e.miss ? 0.1 : 0.4; if (!e.miss) { e.out.length ? sfx.crumble?.(blockSound(T.on[e.out[0]])) : sfx.hit?.(blockSound(T.on[e.hurt[0]]), 45); for (let i = 0; i < (e.out.length ? 26 : 8); i++) bits.push({ x: X, y: Y, vx: (Math.random() - 0.5) * 380, vy: -Math.random() * 260, r: 3 + Math.random() * 5, s: (Math.random() - 0.5) * 16, t: 0, c: e.out.length ? ['#a8703c', '#7a4a20', '#e8d0a0', '#8a98a4'][i % 4] : '#eafaff' }); pops.push({ s: e.out.length ? 'SMASH!' : e.cab ? 'OUCH!' : 'CLANG!', x: X, y: Y, t: 0, c: e.out.length || e.cab ? '#ff8a6a' : '#9affc8' }); } else sfx.splash?.(); side(); }
  if (R.t > LEN[e.kind]) { R.now = null; if (e.kind === 'fish') side(); }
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
  const M = F.MON[h.id], T = F.fleet.trip, rods = s.left.rod, hurt = F.fleet.hurt[M.id] || 0, again = F.fleet.won[M.id];
  openModal(`<h2>❗ ${M.name} is on the line!</h2><canvas class="flmon" width="560" height="220"></canvas><p class="flsay">"${M.says}"</p><p class="info">${again ? `You've landed one of <b>${fmt(again)} cm</b>. Beat it?` : `Worth <b>${fmt(M.gold)} gold</b> the first time.`}${hurt ? ' <b>It\'s still tired from last time.</b>' : ''} ${rods ? `Your ${rods > 1 ? rods + ' rods make' : 'rod makes'} the line stronger.` : 'No rod left, so the line is weak.'}</p><button class="big flst" id="mFight">Fight!</button><button data-close id="mLater"></button>`);
  const cv = $('mc').querySelector('.flmon'), g = cv.getContext('2d'); g.scale(2, 2); const G = g.createLinearGradient(0, 0, 0, 110); G.addColorStop(0, ['#34b3c4', '#3d6780', '#14406a'][T.spot]); G.addColorStop(1, ['#0d5f7e', '#1a3444', '#050f22'][T.spot]); g.fillStyle = G; g.fillRect(0, 0, 280, 110); drawCatch(g, M.look, 140, 58, 3, 0.6); $('mLater').onclick = closeModal;
  $('mFight').onclick = async () => { closeModal(); busy = true; const ok = await tug({ mon: M, cm: h.cm, rods, hurt, boat: { size: T.size, on: T.on, hp: looks(T, s.ev).hp }, spot: T.spot }); busy = false; last = performance.now(); F.fought(ok); if (!on) return; if (ok) return next(); openModal(`<h2>${M.name} got away</h2><p class="flsay">"It'll remember us. And it's tired now, so next time will be easier."</p><button class="big" id="mOk">OK</button>`); $('mOk').onclick = () => { closeModal(); next(); }; };
}
function bill() {
  const q = F.tally(), T = F.fleet.trip, n = {}; for (const [id, cm] of q.got) { const e = n[id] || (n[id] = { n: 0, cm: 0 }); e.n++; e.cm = Math.max(e.cm, cm); } const L = Object.entries(n).sort((a, b) => BY_ID[b[0]].r - BY_ID[a[0]].r || BY_ID[b[0]].v - BY_ID[a[0]].v), row = (a, b, c = '') => `<div class="flrow ${c}"><span>${a}</span><b>${b}</b></div>`;
  openModal(`<h2>${F.SPOTS[T.spot].icon} The catch</h2>${q.M ? `<div class="fltro">🏆 <span><b>${q.M.name}</b>, ${fmt(q.hook.cm)} cm${q.isNew ? '. New on your wall!' : q.hook.cm > F.fleet.won[q.M.id] ? '. Your biggest yet!' : ''}</span></div>` : ''}<div class="flfish">${L.map(([id, e]) => `<div class="r${BY_ID[id].r}"><canvas width="120" height="84" data-f="${id}"></canvas><b>${BY_ID[id].name}${e.n > 1 ? ` ×${e.n}` : ''}</b><small>${!F.fleet.rec[id] ? '✨ New!' : e.cm > F.fleet.rec[id] ? '📏 Record!' : ''} ${e.cm} cm</small></div>`).join('') || '<p>No fish this time.</p>'}</div>
    ${row(`${q.got.length} fish`, '+' + fmt(q.fish))}${q.bonus ? row('Bonus on the way home', '+' + fmt(q.bonus)) : ''}${q.monster ? row(q.M.name, '+' + fmt(q.monster)) : ''}${q.mend ? row(`Repairs (${q.s.broken.length} broken)`, '−' + fmt(q.mend), 'neg') : ''}<button class="big flst" id="mOk">Sell: +${fmt(q.total)} gold</button>`);
  for (const cv of $('mc').querySelectorAll('[data-f]')) { const g = cv.getContext('2d'); g.scale(2, 2); drawCatch(g, cv.dataset.f, 30, 21, 1.12, 0.4); }
  $('mOk').onclick = () => { const w = F.wins(), open = [1, 2].filter(i => !F.spotOpen(i)), r = F.land(); closeModal(); if (!r) return; sfx.coin?.(8); updateTopBar(); pops.push({ s: `+${fmt(r.total)} gold`, x: V.W / 2, y: V.H / 2, t: 0 }); const now = open.find(F.spotOpen); if (now) spot = now; all(); fishDot(); if (now) { openModal(`<h2>${F.SPOTS[now].icon} New spot!</h2><p><b>${F.SPOTS[now].name}</b> is open. ${F.SPOTS[now].says} Better fish, bigger monsters, and it takes about ${dur(F.SPOTS[now].mins)}.</p><button class="big" id="mOk">OK</button>`); $('mOk').onclick = closeModal; } else if (r.s.broken.length) hint(`She's mended. The ✕ squares broke on that trip: tougher blocks there?`); };
}

/* ---------- the panels ---------- */
const seen = T => { const p = F.progress() * (T.cut ?? 1); return F.simulate(T).ev.filter(e => e.at <= (T.cut != null ? T.cut : p)); };
let tip = ''; const START = '<b>Pick a piece, then tap a square.</b> Trouble comes from the red arrows, so put tough blocks there.', hint = s => { tip = s; side(); }; // (in port, hints are in the side panel, never over the boat)
let shown = ''; function fill(h) { const el = $('flside'); if (shown === h) return; const a = el.querySelector('.fllog')?.scrollTop || 0; el.innerHTML = shown = h; const l = el.querySelector('.fllog'); if (l) l.scrollTop = a; }
function side() {
  const m = mode(), T = F.fleet.trip; lastMode = m; document.querySelector('#v-fleet').dataset.m = m; $('flshelf').hidden = m !== 'port'; chips(); const gold = `<span class="flgold"><i class="coin"></i>${fmt(save.coins)}</span>`;
  if (m === 'port') {
    const g = F.guess(spot), S = F.SPOTS[spot], pc = Math.round(g.safe * 100), open = F.spotOpen(spot);
    fill(`<div class="flhead"><b>Your ${F.size().name}</b>${gold}</div><div class="flspots">${F.SPOTS.map((q, i) => `<button class="tb${i === spot ? ' on' : ''}${F.spotOpen(i) ? '' : ' lock'}" data-spot="${i}"><i>${F.spotOpen(i) ? q.icon : '🔒'}</i>${q.name}</button>`).join('')}</div><p class="flnote">${open ? S.says : F.spotNeeds(spot) + '.'}</p>
      <div class="flstats"><span>🐟 Fish<b>${Math.round(g.fish)}<small> / room ${g.room}</small></b></span><span>⏱ Trip<b>${dur(F.fleet.trips ? g.mins : 1)}</b></span><span>🛟 Home safe<b class="${pc >= 85 ? 'fl3' : pc >= 55 ? 'fl2' : 'fl1'}">${pc}%</b></span><span>🎣 Line<b>${g.line ? '●'.repeat(Math.min(4, g.line)) + '○'.repeat(Math.max(0, 4 - g.line)) : 'weak'}</b></span></div>${tip || !F.fleet.trips ? `<p class="fltip">${tip || START}</p>` : ''}<button class="big" id="flgo" ${open ? '' : 'disabled'}>${open ? 'Set sail!' : 'Not open yet'}</button>`); return shelf();
  }
  if (m === 'sea') {
    const ev = seen(T), n = ev.filter(e => e.kind === 'fish').at(-1)?.n || 0, room = 8 + 6 * Object.values(T.on).filter(v => v === 'box').length, w = F.fleet.trip.end - F.clock(); fill(`<div class="flhead"><b>${F.SPOTS[T.spot].icon} ${F.SPOTS[T.spot].name}</b></div><div class="fltime"><b>${left(w)}</b><small>${T.cut != null ? 'Heading home' : 'until she\'s back'}</small><i><i style="width:${(1 - w / Math.max(1, T.end - T.start)) * 100}%"></i></i></div><p class="flhold">🐟 <b>${n}</b> in the hold <small>(room for ${room})</small></p><div class="fllog">${ev.map((e, i) => `<p>${iconOf(e)} ${says(T, e, i)}</p>`).reverse().join('') || '<p>⚓ Off we go! I packed sandwiches.</p>'}</div>${T.cut == null && n ? '<button class="tb" id="flhome">Come home now</button>' : ''}${F.TEST ? '<button class="tb fltest" id="flskip">⏩ Skip the wait (test copy only)</button>' : ''}`); return;
  }
  if (m === 'replay') { const n = R.ev.slice(0, R.now?.kind === 'hit' && !R.landed ? R.i0 : R.i); fill(`<div class="flhead"><b>${F.SPOTS[T.spot].icon} How it went</b></div><p class="flhold">🐟 <b>${n.filter(e => e.kind === 'fish').at(-1)?.n || 0}</b> in the hold</p><div class="fllog">${n.map((e, i) => `<p>${iconOf(e)} ${says(T, e, i)}</p>`).reverse().join('')}</div><button class="tb" id="flend">Skip ⏭</button>`); return; }
  fill(`<div class="flhead"><b>She's back!</b>${gold}</div><p class="flnote">Skipper Mo has a story for you${F.simulate(T).ev.some(e => e.kind === 'hook') && !T.fight ? ', and something is pulling on the line' : ''}.</p><button class="big" id="flsee">${T.step ? 'Finish the trip' : 'See how it went'}</button>`);
}
function shelf() {
  const el = $('flshelf'), H = F.hulls().slice(0, 14), x = el.scrollLeft, bt = (k, name, sub) => `<button class="flp${tool === k ? ' on' : ''}" data-p="${k}"><canvas width="96" height="96" data-t="${k}"></canvas><span>${name}</span><small>${sub}</small></button>`;
  el.innerHTML = `<button class="flp flauto" data-p="auto"><i>✨</i><span>Pack it<br>for me</span></button>${Object.entries(F.GEAR).map(([k, G]) => bt(k, G.name, { net: 'more fish', rod: 'rarer fish', box: 'more room', motor: 'faster' }[k])).join('')}<i class="flsep"></i>${H.map(k => bt(k, PARTS[k].name.replace(/ block$/i, ''), `🛡️${PARTS[k].hp} · ${Math.max(0, F.free(k))} left`)).join('')}<button class="flp flauto" data-p="clear"><i>🧹</i><span>Clear</span></button>`;
  for (const cv of el.querySelectorAll('[data-t]')) { const g = cv.getContext('2d'); drawPiece(g, cv.dataset.t, 8, 8, 80, 1, 0.4); } el.scrollLeft = x;
}
function chips() { const m = mode(), n = F.nextSize(), h = `<button data-c="wall">🏆 Monsters <b>${F.wins()}/${F.MONSTERS.length}</b></button>${n && m === 'port' ? `<button data-c="grow">⬆️ Bigger</button>` : ''}<button data-c="dock">⚓ Old harbor</button>`, el = $('flchips'); if (el.dataset.h !== h) { el.innerHTML = h; el.dataset.h = h; } }
const all = () => { side(); };
function wall() {
  openModal(`<h2>🏆 Monster wall</h2><p class="info">Nine giants live out there. Land them all!</p><div class="flwall">${F.MONSTERS.map(M => { const w = F.fleet.won[M.id]; return `<div class="${w ? 'won' : ''}"><canvas width="200" height="120" data-m="${M.id}"></canvas><b>${w ? M.name : '???'}</b><small>${w ? fmt(w) + ' cm' : F.SPOTS[M.spot].icon + ' ' + F.SPOTS[M.spot].name}</small></div>`; }).join('')}</div><button data-close id="mOk"></button>`);
  for (const cv of $('mc').querySelectorAll('[data-m]')) { const g = cv.getContext('2d'), M = F.MON[cv.dataset.m]; g.scale(2, 2); if (!F.fleet.won[M.id]) g.filter = 'brightness(0) invert(.5)'; drawCatch(g, M.look, 50, 30, 1.55, 0.5); } $('mOk').onclick = closeModal;
}
function grow() { const n = F.nextSize(), o = F.size(), ok = save.coins >= n.cost; openModal(`<h2>⬆️ ${n.name}</h2><p>${n.w * n.h - 1} squares to fill instead of ${o.w * o.h - 1}.</p><button class="big" id="gYes" ${ok ? '' : 'disabled'}>${ok ? `Buy it: ${fmt(n.cost)} gold` : `${fmt(n.cost)} gold (you have ${fmt(save.coins)})`}</button><button data-close id="gNo"></button>`); $('gNo').onclick = closeModal; $('gYes').onclick = () => { if (F.grow()) { sfx.achievement?.(); updateTopBar(); closeModal(); all(); hint('More room! Fill the empty squares.'); } }; }

/* ---------- tapping ---------- */
function tapMap(e) {
  if (mode() === 'back') return next(); if (mode() !== 'port') return; const q = $('flc').getBoundingClientRect(), P = place(F.fleet.size), c = Math.floor((e.clientX - q.left - P.x) / P.z), r = Math.floor((e.clientY - q.top - P.y) / P.z), [a, b] = F.cabin(); if (c < 0 || r < 0 || c >= P.Z.w || r >= P.Z.h) return; if (c === a && r === b) return hint('That\'s Skipper Mo\'s cabin. If it breaks, she loses half the fish.');
  if (!F.put(c, r, tool)) return hint(`You don't have any more ${nameOf(tool)} blocks.`); F.fleet.on[c + ',' + r] ? sfx.hit?.(blockSound(tool), 24) : sfx.splash?.(); tip = ''; side();
}
export function fishDot() { const d = $('fishDot'); if (d) d.hidden = !F.news(); }
export function renderFleet() {
  document.body.classList.add('fleetopen'); on = true; R = null; busy = false; fly = []; bits = []; pops = []; F.fit(); spot = F.spotOpen(F.fleet.spot) ? F.fleet.spot : 0; tip = ''; shown = ''; cap(''); side(); size(); last = performance.now(); requestAnimationFrame(loop);
}
function shut() { on = false; R = null; document.body.classList.remove('fleetopen'); fishDot(); }
export function initFleet() {
  addEventListener('screenshow', e => { if (e.detail !== 'fleet' && on) shut(); if (groupOf(e.detail) && groupOf(e.detail) !== 'fishing') home = e.detail; }); addEventListener('resize', () => on && size()); fishDot(); setInterval(() => { if (!document.hidden) fishDot(); }, 30000);
  $('flc').addEventListener('click', tapMap); $('flx').onclick = () => { if (busy) return; if (R) return endReplay(); showScreen(home); };
  $('flchips').addEventListener('click', e => { const c = e.target.closest('button')?.dataset.c; if (!c || busy || R) return; if (c === 'wall') wall(); else if (c === 'grow') grow(); else showScreen('dock'); });
  $('flshelf').addEventListener('click', e => { const p = e.target.closest('button')?.dataset.p; if (!p) return; if (p === 'auto') { F.autoPack(spot); sfx.hit?.('wood', 30); tip = ''; } else if (p === 'clear') { F.fleet.on = {}; F.fleet.last = []; F.saveFleet(); sfx.splash?.(); tip = ''; } else { tool = p; tip = (F.GEAR[p] ? `<b>${F.GEAR[p].name}:</b> ${F.GEAR[p].says}` : `<b>${PARTS[p].name}:</b> takes ${PARTS[p].hp} damage before it breaks. Put it where the arrows point.`); } side(); });
  $('flside').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || b.disabled) return; if (b.dataset.spot) { spot = +b.dataset.spot; tip = ''; return side(); }
    if (b.id === 'flgo') { if (F.sail(spot)) { drift = 0; sfx.splash?.(); sfx.achievement?.(); cap(''); side(); } } else if (b.id === 'flsee') next(); else if (b.id === 'flend') endReplay(); else if (b.id === 'flskip') { F.jumpEnd(); side(); }
    else if (b.id === 'flhome') { const n = seen(F.fleet.trip).filter(q => q.kind === 'fish').at(-1)?.n || 0; openModal(`<h2>Come home now?</h2><p>She'll bring back the <b>${n} fish</b> she has, and miss whatever comes next.</p><button class="big" id="hYes">Come home</button><button data-close id="hNo"></button>`); $('hNo').onclick = closeModal; $('hYes').onclick = () => { F.callHome(); closeModal(); side(); }; }
  });
}
