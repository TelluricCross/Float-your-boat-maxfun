// 🚤 The fishing boat: a little boat you build from your own blocks and fishing gear, then send out for a while.
// This file is the rules and the saved state. The screen is js/screens/fleet.js, the tug-of-war js/screens/tug.js,
// the art js/fleet-art.js.
//
// A trip is decided when she sails (trip.seed), so it plays out the same whether you watch it or not:
//   casts     nets, rods and the hold decide how many fish come up, and which
//   hits      waves, rocks and sharks come from one side and strike the first thing in that row (outside in).
//             What breaks is broken for the rest of the trip. If the cabin breaks, she's towed home with half the fish.
//   a choice  one decision when she comes back (CALLS), with odds that depend on the boat
//   a monster sometimes a named giant is on the line, and you fight it yourself
// Everything is mended when the catch is sold, for part of what it brings in.
import { save, persist, owned } from './save.js';
import { PARTS, ORDER } from './config.js';
import { CATCH, dock } from './dock.js';

export const TEST = true; // true shows a button that skips the wait (test copy only). Always false in a release.

export const SIZES = [ { name: 'Dinghy', w: 3, h: 3, cost: 0 }, { name: 'Skiff', w: 5, h: 3, cost: 1500 }, { name: 'Trawler', w: 5, h: 5, cost: 12000 } ];
export const GEAR = {
  net:   { name: 'Net',     says: 'More fish.' },
  rod:   { name: 'Rod',     says: 'Rarer fish, and a stronger line for monsters.' },
  box:   { name: 'Ice box', says: 'Room for 6 more fish.' },
  motor: { name: 'Motor',   says: 'Faster trips, and she dodges some trouble.' },
};
const GEAR_HP = 10, CABIN_HP = 40;

// from: where trouble comes from (bow is the front, stern the back, sides the top and bottom of the grid)
export const SPOTS = [
  { id: 'cove', name: 'Sunny Cove', icon: '🏝️', mins: 20, base: 5, hits: 3, dmg: [6, 13], from: { bow: 1 }, says: 'Calm water. A rock or two up front.', z: 0, homes: ['reef', 'kelp'], pay: 1.2, hook: 0.35 },
  { id: 'banks', name: 'Storm Banks', icon: '⛈️', mins: 120, base: 9, hits: 5, dmg: [30, 54], from: { side: 0.8, bow: 0.2 }, says: 'Big waves hit her sides.', z: 1, homes: ['wreck'], pay: 1.7, hook: 0.55 },
  { id: 'deep', name: 'Shark Deep', icon: '🦈', mins: 360, base: 13, hits: 7, dmg: [55, 100], from: { stern: 0.65, side: 0.25, bow: 0.1 }, says: 'Sharks bite from behind.', z: 2, homes: ['vents', 'ice'], pay: 2.6, hook: 0.8 },
];
// The monsters: look = how it's drawn (a fish from dock.js), pull/quick/long = how it fights, gold = the first time
export const MONSTERS = [
  { id: 'gus', spot: 0, name: 'Grumpy Gus', look: 'bass', cm: [70, 110], gold: 300, pull: 0.8, quick: 0.8, long: 0.85, says: 'He was here before the cove was.' },
  { id: 'pinch', spot: 0, name: 'Madam Pinch', look: 'bluecrab', cm: [60, 95], gold: 350, pull: 0.9, quick: 0.95, long: 0.9, says: 'She has cut every line but yours.' },
  { id: 'comet', spot: 0, name: 'The Comet', look: 'koi', cm: [80, 130], gold: 500, pull: 0.85, quick: 1.25, long: 0.95, says: 'You see the splash. Then you see the fish.' },
  { id: 'thunder', spot: 1, name: 'Thunderjaw', look: 'tuna', cm: [220, 340], gold: 1000, pull: 1.1, quick: 1, long: 1.05, says: 'It only rains when he\'s hungry.' },
  { id: 'wilma', spot: 1, name: 'Wailing Wilma', look: 'ghostocto', cm: [180, 300], gold: 1200, pull: 1.05, quick: 1.2, long: 1.1, says: 'Eight arms, and all of them pull.' },
  { id: 'whisk', spot: 1, name: 'Old Whiskers', look: 'whiskers', cm: [240, 400], gold: 1500, pull: 1.25, quick: 0.95, long: 1.2, says: 'Older than the lighthouse. Much crankier.' },
  { id: 'bitey', spot: 2, name: 'Sir Bites-a-Lot', look: 'shark', cm: [420, 640], gold: 2800, pull: 1.3, quick: 1.15, long: 1.2, says: 'He\'s the reason the boat has a back.' },
  { id: 'lampy', spot: 2, name: 'The Night Light', look: 'angler', cm: [260, 420], gold: 3200, pull: 1.2, quick: 1.4, long: 1.25, says: 'Do not follow the light.' },
  { id: 'gran', spot: 2, name: 'Granny Kraken', look: 'giant', cm: [900, 1500], gold: 4500, pull: 1.45, quick: 1.25, long: 1.35, says: 'She just wants a hug. A long one.' },
];
export const MON = Object.fromEntries(MONSTERS.map(m => [m.id, m]));

/* ---------- saved state ---------- */
const KEY = 'fyb-max-fun-fleet-v1';
export const fleet = { size: 0, on: {}, trip: null, trips: 0, spot: 0, won: {}, hurt: {}, rec: {}, last: [], skip: 0, earned: 0 };
export const saveFleet = () => { try { localStorage.setItem(KEY, JSON.stringify(fleet)); } catch {} };
export const clock = () => Date.now() + (TEST ? fleet.skip : 0);
const num = (v, a, b, d) => (Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : d);
function load() {
  let d = null; try { d = JSON.parse(localStorage.getItem(KEY)); } catch {}
  if (!d || typeof d !== 'object') { fleet.on = starter(); fleet.rec = { ...(dock.rec || {}) }; return; }
  fleet.size = Math.floor(num(d.size, 0, SIZES.length - 1, 0)); fleet.trips = Math.floor(num(d.trips, 0, 1e6, 0)); fleet.spot = Math.floor(num(d.spot, 0, 2, 0)); fleet.skip = num(d.skip, 0, 1e13, 0); fleet.earned = num(d.earned, 0, 1e12, 0);
  for (const k of ['won', 'hurt', 'rec']) for (const [id, v] of Object.entries(d[k] || {})) if (Number.isFinite(v)) fleet[k][id] = v;
  for (const [k, t] of Object.entries(d.on || {})) if (/^\d,\d$/.test(k) && known(t)) fleet.on[k] = t;
  fleet.last = Array.isArray(d.last) ? d.last.filter(k => typeof k === 'string').slice(0, 25) : [];
  const T = d.trip; if (T && SPOTS[T.spot] && Number.isFinite(T.start) && Number.isFinite(T.end) && Number.isFinite(T.seed) && T.on && SIZES[T.size]) fleet.trip = T;
  tidy();
}
function starter() { return { '2,0': 'wood', '2,1': 'wood', '2,2': 'wood', '1,0': 'net', '1,2': 'rod', '0,1': 'box' }; }
function known(t) { return !!GEAR[t] || (t !== 'core' && !!PARTS[t]); }

/* ---------- building ---------- */
export const size = () => SIZES[fleet.size];
export const cabin = (s = size()) => [Math.floor(s.w / 2), Math.floor(s.h / 2)];
export const isHull = t => !!t && !GEAR[t];
export const used = t => Object.values(fleet.on).filter(q => q === t).length;
export const free = t => (GEAR[t] ? Infinity : owned(t) - used(t)); // (a block can be on this boat and your river boat at the same time)
// blocks that make sense as hull: no wheels or powers, toughest first
export const hulls = () => { const L = [...new Set([...ORDER, ...Object.keys(save.inv)])].filter(t => PARTS[t] && t !== 'core' && !PARTS[t].active && t !== 'helm' && !PARTS[t].autodrive && owned(t) > 0); return L.sort((a, b) => PARTS[b].hp - PARTS[a].hp); };
export function put(c, r, t) {
  const s = size(), [a, b] = cabin(); if (c < 0 || r < 0 || c >= s.w || r >= s.h || (c === a && r === b)) return false; const k = c + ',' + r, was = fleet.on[k];
  if (!t || was === t) delete fleet.on[k]; else { if (!GEAR[t] && free(t) < 1) return false; fleet.on[k] = t; } fleet.last = []; saveFleet(); return true;
}
function tidy() { const s = size(), [a, b] = cabin(), n = {}; for (const [k, t] of Object.entries(fleet.on)) { const [c, r] = k.split(',').map(Number); if (c >= s.w || r >= s.h || (c === a && r === b) || (!GEAR[t] && (n[t] = (n[t] || 0) + 1) > owned(t))) delete fleet.on[k]; } }
export const fit = () => { tidy(); saveFleet(); };
export const nextSize = () => SIZES[fleet.size + 1] || null;
export function grow() {
  const n = nextSize(); if (!n || save.coins < n.cost || fleet.trip) return false; const o = size(), dc = (n.w - o.w) / 2, dr = (n.h - o.h) / 2; save.coins -= n.cost; persist(); fleet.size++; fleet.last = [];
  fleet.on = Object.fromEntries(Object.entries(fleet.on).map(([k, t]) => { const [c, r] = k.split(',').map(Number); return [`${c + dc},${r + dr}`, t]; })); saveFleet(); return true;
}
// "Pack it for me": tough blocks where this spot hits, gear in what's left
export function autoPack(spot) {
  const s = size(), [a, b] = cabin(), sq = []; for (let c = 0; c < s.w; c++) for (let r = 0; r < s.h; r++) if (c !== a || r !== b) sq.push([c, r]); const F = SPOTS[spot].from;
  const risk = ([c, r]) => (F.bow || 0) * (c === s.w - 1 ? 1 : 0) + (F.stern || 0) * (c === 0 ? 1 : c === 1 ? 0.4 : 0) + (F.side || 0) * 0.5 * ((r === 0 ? 1 : 0) + (r === s.h - 1 ? 1 : 0)) + (c === a || r === b ? 0.12 : 0);
  sq.sort((x, y) => risk(y) - risk(x)); const nHull = Math.min(sq.length - 3, Math.round(sq.length * [0.4, 0.55, 0.6][spot])), stock = hulls().flatMap(t => Array(Math.min(25, owned(t))).fill(t)), on = {}; let i = 0;
  for (; i < nHull && i < stock.length; i++) on[sq[i].join()] = stock[i]; const plan = ['net', 'rod', 'box', 'net', 'motor', 'box', 'rod', 'net']; for (let j = 0; i < sq.length; i++, j++) on[sq[i].join()] = plan[j % plan.length]; fleet.on = on; fleet.last = []; saveFleet();
}

/* ---------- a trip ---------- */
const rng = s => () => { s = (s + 0x6D2B79F5) | 0; let q = Math.imul(s ^ (s >>> 15), 1 | s); q = (q + Math.imul(q ^ (q >>> 7), 61 | q)) ^ q; return ((q ^ (q >>> 14)) >>> 0) / 4294967296; };
const count = (on, t) => Object.values(on).filter(q => q === t).length;
export const line = on => count(on, 'rod');
export function minutes(spot, on) { const load = Object.values(on).reduce((n, t) => n + (GEAR[t] ? 0 : Math.max(0, PARTS[t].mass)), 0); return Math.max(5, Math.round(SPOTS[spot].mins * (1 + Math.min(0.4, load * 0.008)) * 0.88 ** Math.min(6, count(on, 'motor')))); }
export const spotOpen = i => i === 0 || (i === 1 && (fleet.trips >= 2 || wins() >= 1)) || (i === 2 && (fleet.trips >= 8 || wins() >= 3));
export const spotNeeds = i => (i === 1 ? 'Take 2 trips, or land a monster' : 'Take 8 trips, or land 3 monsters');
export const wins = () => Object.keys(fleet.won).filter(k => MON[k]).length;
const POOL = SPOTS.map(s => CATCH.filter(f => f.r < 3 && f.z === s.z && (f.kit !== 'home' || s.homes.includes(f.home))));
const BY = Object.fromEntries(CATCH.map(f => [f.id, f]));

// Everything that happens on a trip. ev: { at (0..1), kind: 'fish'|'full'|'hit'|'dodge'|'wreck'|'hook', ... }
export function simulate(T) {
  const S = SPOTS[T.spot], Z = SIZES[T.size], R = rng(T.seed), [a, b] = cabin(Z), hp = {}, ev = [], broken = []; let cab = CABIN_HP, cabMax = CABIN_HP, wreck = 0;
  for (const [k, t] of Object.entries(T.on)) hp[k] = GEAR[t] ? GEAR_HP : PARTS[t].hp; const has = t => Object.entries(T.on).filter(([k, q]) => q === t && hp[k] > 0).length, room = () => 8 + 6 * has('box');
  const plan = []; for (let i = 0; i < 8; i++) plan.push([0.14 + i * 0.1 + R() * 0.05, 'cast']); for (let i = 0; i < S.hits; i++) plan.push([0.16 + (i + R() * 0.8) / S.hits * 0.72, 'hit']); const hook = T.first || R() < Math.min(0.95, S.hook + 0.07 * count(T.on, 'rod')); if (hook) plan.push([0.9, 'hook']);
  plan.sort((x, y) => x[0] - y[0]); const got = []; let part = 0, full = false;
  for (const [at, kind] of plan) {
    if (at > (T.cut ?? 1)) break;
    if (kind === 'cast') {
      part += (S.base + 4 * has('net')) / 8 * (0.7 + R() * 0.6); const L = []; while (part >= 1) { part--; if (got.length >= room()) { if (!full) { full = true; ev.push({ at, kind: 'full' }); } R(); R(); R(); continue; } const f = pick(T.spot, has('rod'), R), cm = Math.round((f.cm[0] + (f.cm[1] - f.cm[0]) * (R() + R()) / 2) * 10) / 10, q = [f.id, cm]; got.push(q); L.push(q); } if (L.length) ev.push({ at, kind: 'fish', got: L, n: got.length, room: room() });
    } else if (kind === 'hook') { const L = MONSTERS.filter(m => m.spot === T.spot), W = L.map(m => (T.won.includes(m.id) ? 0.35 : 1)); let x = R() * W.reduce((p, q) => p + q, 0), i = 0; while (i < L.length - 1 && (x -= W[i]) > 0) i++; ev.push({ at, kind, id: L[i].id, cm: Math.round(L[i].cm[0] + (L[i].cm[1] - L[i].cm[0]) * R()) }); } else {
      let x = R(), from = 'bow'; for (const [k, w] of Object.entries(S.from)) { from = k; if ((x -= w) <= 0) break; } if (from === 'side') from = R() < 0.5 ? 'port' : 'star';
      const dmg = Math.round(S.dmg[0] + (S.dmg[1] - S.dmg[0]) * R()), lane = Math.floor(R() * (from === 'bow' || from === 'stern' ? Z.h : Z.w)); if (R() < Math.min(0.45, 0.09 * has('motor'))) { ev.push({ at, kind: 'dodge', from, lane }); continue; }
      // along the lane, outside in. What's left after breaking something carries on to the next
      const run = from === 'bow' ? Array.from({ length: Z.w }, (_, i) => [Z.w - 1 - i, lane]) : from === 'stern' ? Array.from({ length: Z.w }, (_, i) => [i, lane]) : from === 'port' ? Array.from({ length: Z.h }, (_, i) => [lane, i]) : Array.from({ length: Z.h }, (_, i) => [lane, Z.h - 1 - i]);
      let left = dmg; const hurt = [], out = []; let cabHit = false; for (const [c, r] of run) { if (left <= 0) break; const k = c + ',' + r; if (c === a && r === b) { cab -= left; cabHit = true; left = 0; break; } if (!(hp[k] > 0)) continue; const was = hp[k]; hp[k] -= left; left = Math.max(0, left - was); hurt.push(k); if (hp[k] <= 0) { out.push(k); broken.push(k); } }
      ev.push({ at, kind: 'hit', from, lane, dmg, hurt, out, cab: cabHit, cabLeft: Math.max(0, cab), miss: !hurt.length && !cabHit }); if (cab <= 0) { wreck = at; got.splice(Math.ceil(got.length / 2)); ev.push({ at: at + 0.001, kind: 'wreck', n: got.length }); break; }
    }
  }
  const whole = Object.values(T.on).length ? 1 - broken.length / Object.values(T.on).length : 1; return { ev, got, broken, wreck, whole, cabin: Math.max(0, cab) / cabMax, hp, left: { net: has('net'), rod: has('rod'), box: has('box'), motor: has('motor') } };
}
function pick(spot, rods, R) { const p2 = Math.min(0.2, 0.03 + rods * 0.03), p1 = Math.min(0.5, 0.2 + rods * 0.07), x = R(), r = x < p2 ? 2 : x < p2 + p1 ? 1 : 0, L = POOL[spot].filter(f => f.r === r); return L[Math.floor(R() * L.length)]; }
export const fishGold = (spot, L) => L.reduce((n, [id, cm]) => { const f = BY[id], avg = (f.cm[0] + f.cm[1]) / 2; return n + f.v * (0.5 + 0.5 * cm / avg) * SPOTS[spot].pay; }, 0);

// what to expect from this boat at this spot, before she sails
let memo = null; export function guess(spot) {
  const key = spot + '|' + fleet.size + JSON.stringify(fleet.on); if (memo?.key === key) return memo; let safe = 0, fish = 0, gold = 0, lost = 0; const N = 160;
  for (let i = 0; i < N; i++) { const q = simulate({ spot, size: fleet.size, on: fleet.on, seed: i * 7919 + 13, won: [] }); if (!q.wreck) safe++; fish += q.got.length; gold += fishGold(spot, q.got); lost += q.broken.length; }
  return (memo = { key, safe: safe / N, fish: fish / N, gold: gold / N, lost: lost / N, room: 8 + 6 * count(fleet.on, 'box'), mins: minutes(spot, fleet.on), line: count(fleet.on, 'rod') });
}
export function sail(spot) {
  if (fleet.trip || !spotOpen(spot)) return false; const t = clock(), first = !fleet.trips; fleet.spot = spot; fleet.last = [];
  fleet.trip = { spot, size: fleet.size, on: { ...fleet.on }, start: t, end: t + (first ? 1 : minutes(spot, fleet.on)) * 6e4, seed: Math.floor(Math.random() * 2 ** 31), won: Object.keys(fleet.won), first, call: null, fight: null, step: 0 }; saveFleet(); return true;
}
export const back = () => !!fleet.trip && clock() >= fleet.trip.end;
export const progress = () => { const T = fleet.trip; if (!T) return 0; return Math.min(1, Math.max(0, (clock() - T.start) / (T.full || T.end - T.start))); };
// come home now, with what she has so far
export function callHome() { const T = fleet.trip; if (!T || back() || T.cut != null) return; const full = T.end - T.start; T.cut = progress(); T.full = full; T.end = clock() + Math.min(T.end - clock(), full * 0.08, 10 * 6e4); saveFleet(); }

/* ---------- the choice on the way home ---------- */
// odds: from how the boat looks now (s: simulate()). win/lose: { fish: % of the hold (+/-), gold: x the spot's pay }
export const CALLS = [
  { id: 'crate', icon: '📦', ask: 'A crate is floating by the rocks. It looks heavy. It also looks like a trap for boats.', yes: 'Grab it', no: 'Sail past', odds: s => 0.35 + 0.5 * s.whole, why: 'A boat in one piece does this better', win: { gold: 1 }, won: 'Got it! Full of gold and one very old sandwich.', lose: { fish: -0.25 }, lost: 'Crunch. Some of the catch swam off through the hole.' },
  { id: 'gulls', icon: '🐦', ask: 'Two hundred seagulls are looking at our fish. One of them has a tiny crown.', yes: 'Chase them off', no: 'Give them a few fish', odds: s => 0.4 + 0.15 * s.left.motor, why: 'Motors scare gulls', win: { gold: 0.35 }, won: 'They fled! The king dropped his crown. It\'s real gold.', lose: { fish: -0.35 }, lost: 'They took that personally. And they took the fish.', pass: { fish: -0.1 }, passed: 'The king nodded politely. We paid our tax and went home.' },
  { id: 'sos', icon: '🆘', ask: 'A tourist in a rubber flamingo is drifting out to sea. He is waving a wallet.', yes: 'Tow him in', no: 'Radio the coast guard', odds: s => 0.5 + 0.16 * s.left.motor, why: 'Motors make it easy', win: { gold: 0.7 }, won: 'Safe on the beach! He tipped us and hugged the net.', lose: { fish: -0.2 }, lost: 'The flamingo popped. We threw fish overboard to make room for him.' },
  { id: 'glow', icon: '✨', ask: 'Something is glowing right under the boat. It is humming our song.', yes: 'Drop a line', no: 'Do not hum back', odds: s => 0.35 + 0.15 * s.left.rod, why: 'More rods, better odds', win: { rare: 2 }, won: 'It was a whole party down there. Two of them came home with us!', lose: { fish: -0.2 }, lost: 'It ate the bait, the hook, and part of the catch.' },
  { id: 'dice', icon: '🎲', ask: 'A pirate rows up. "Flip you for it. Heads, I pay double for half your fish. Tails, I keep them."', yes: 'Flip', no: 'No thanks', odds: () => 0.55, why: 'It\'s a coin', win: { half: 1 }, won: 'Heads! He paid up, cried a little, and rowed away.', lose: { fish: -0.5 }, lost: 'Tails. He bowed. The fish did not.' },
  { id: 'shoal', icon: '🐟', ask: 'The water is boiling with fish, but the nets are old and the sun is going down.', yes: 'One more cast', no: 'Head home', odds: s => 0.35 + 0.13 * s.left.net, why: 'More nets, better odds', win: { fish: 0.4 }, won: 'The best cast of the day! We had to sit on the hold to close it.', lose: { fish: -0.2 }, lost: 'The net tore, and it let out more than it brought in.' },
  { id: 'whirl', icon: '🌀', ask: 'There\'s a whirlpool on the short way home. The shiny kind, with treasure going round in it.', yes: 'Ride it', no: 'Go around', odds: s => 0.25 + 0.4 * s.whole + 0.08 * s.left.motor, why: 'Needs a boat in one piece', win: { gold: 1.3 }, won: 'WHEEE! Three times around and a chest in the lap.', lose: { fish: -0.4 }, lost: 'Round and round it went. So did the fish, on their way out.' },
];
export function callOf(T, s) { if (s.wreck || T.cut != null || s.got.length < 4) return null; const c = CALLS[Math.floor(rng(T.seed + 77)() * CALLS.length)]; return { ...c, chance: Math.min(0.95, c.odds(s)) }; }
export function answer(yes) { const T = fleet.trip; if (!T || T.call) return null; const s = simulate(T), c = callOf(T, s); if (!c) return null; T.call = { id: c.id, r: !yes ? 'pass' : rng(T.seed + 991)() < c.chance ? 'win' : 'lose' }; saveFleet(); return T.call; }
export function fought(ok) { const T = fleet.trip; if (!T || T.fight) return; const h = simulate(T).ev.find(e => e.kind === 'hook'); if (!h) return; T.fight = ok ? 'won' : 'lost'; if (!ok) fleet.hurt[h.id] = Math.min(3, (fleet.hurt[h.id] || 0) + 1); saveFleet(); }

// the bill: what the whole trip brought in
export function tally() {
  const T = fleet.trip; if (!T) return null; const s = simulate(T), S = SPOTS[T.spot], base = [130, 480, 1300][T.spot], c = T.call && CALLS.find(q => q.id === T.call.id), R = rng(T.seed + 5); let got = [...s.got], bonus = 0, note = '';
  if (c) { const e = T.call.r === 'win' ? c.win : T.call.r === 'lose' ? c.lose : c.pass || {}; note = T.call.r === 'win' ? c.won : T.call.r === 'lose' ? c.lost : c.passed || ''; if (e.gold) bonus = Math.round(base * e.gold);
    if (e.half) { const n = Math.floor(got.length / 2); bonus = Math.round(fishGold(T.spot, got.slice(0, n)) * 2); got = got.slice(n); } if (e.fish < 0) got.splice(0, Math.round(got.length * -e.fish)); if (e.fish > 0) for (let i = Math.round(got.length * e.fish); i > 0; i--) { const f = pick(T.spot, s.left.rod, R); got.push([f.id, Math.round(f.cm[0] + (f.cm[1] - f.cm[0]) * R())]); }
    if (e.rare) { const L = POOL[T.spot].filter(f => f.r === 2); for (let i = 0; i < e.rare; i++) { const f = L[Math.floor(R() * L.length)]; got.push([f.id, Math.round(f.cm[0] + (f.cm[1] - f.cm[0]) * R())]); } } }
  const hook = s.ev.find(e => e.kind === 'hook'), M = hook && T.fight === 'won' ? MON[hook.id] : null, isNew = M && !fleet.won[M.id], monster = M ? Math.round(M.gold * (isNew ? 1 : 0.3)) : 0, fish = Math.round(fishGold(T.spot, got));
  const mend = Math.min(Math.round((fish + bonus) * 0.35), Math.round(s.broken.reduce((n, k) => n + (GEAR[T.on[k]] ? 8 : 4 + PARTS[T.on[k]].hp * 0.4), 0) * [1, 1.2, 1.6][T.spot])); return { s, got, bonus, note, fish, monster, M, hook, isNew, mend, total: fish + bonus + monster - mend };
}
export function land() {
  const T = fleet.trip; if (!T || !back()) return null; const q = tally(); save.coins += q.total; persist(); fleet.earned += q.total; fleet.trips++; fleet.last = q.s.broken; q.fresh = [];
  for (const [id, cm] of q.got) { if (!fleet.rec[id]) q.fresh.push(id); if (cm > (fleet.rec[id] || 0)) fleet.rec[id] = cm; } q.fresh = [...new Set(q.fresh)]; if (q.M) { fleet.won[q.M.id] = Math.max(fleet.won[q.M.id] || 0, q.hook.cm); delete fleet.hurt[q.M.id]; } fleet.trip = null; saveFleet(); return q;
}
export const jumpEnd = () => { if (TEST && fleet.trip) { fleet.skip += Math.max(0, fleet.trip.end - clock()); saveFleet(); } };
export const jump = m => { if (TEST) { fleet.skip += m * 6e4; saveFleet(); } };
export const news = () => back();
load(); // (last, so everything above exists)
