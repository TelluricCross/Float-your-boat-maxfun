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
import { CATCH, BY_ID, records, priceOf, size as sizeOf, takeGifts } from './dock.js';

export const TEST = false; // true shows a button that skips the wait (test copy only). Always false in a release.

// cab: the wheelhouse [first column, first row, columns, rows]. hp: how much it takes before she needs a tow
export const SIZES = [
  { name: 'Dinghy', w: 3, h: 3, cost: 0, cab: [1, 1, 1, 1], hp: 40 }, { name: 'Skiff', w: 5, h: 3, cost: 1500, cab: [3, 1, 1, 1], hp: 45 },
  { name: 'Cutter', w: 7, h: 3, cost: 8000, cab: [4, 1, 2, 1], hp: 60 }, { name: 'Trawler', w: 7, h: 5, cost: 30000, cab: [4, 1, 2, 3], hp: 90 },
];
// Gear. at: opens with this stage (0 = the first). good: where it works better (GOOD below). up: gold for level 2 (level 3 is 5 times that)
export const GEAR = {
  net:     { name: 'Net',       at: 0,  up: 500,  short: 'more fish',   says: 'Catches more fish.', best: 'Better at the back.' },
  rod:     { name: 'Rods',      at: 0,  up: 500,  short: 'rarer fish',  says: 'Rarer fish, and a stronger line for monsters.', best: 'Better along a side.' },
  box:     { name: 'Ice box',   at: 0,  up: 400,  short: 'more room',   says: 'Room for 6 more fish.', best: 'Better next to another ice box.' },
  motor:   { name: 'Motor',     at: 0,  up: 600,  short: 'faster',      says: 'Faster trips, and she dodges some trouble.', best: 'Much better at the back.' },
  pot:     { name: 'Crab pots', at: 1,  up: 600,  short: 'crabs',       says: 'Crabs and lobsters on top of the fish.', best: 'Better along a side.' },
  winch:   { name: 'Winch',     at: 2,  up: 800,  short: 'boosts nets', says: 'Nets and crab pots touching it catch 50% more.', best: 'Put nets around it.' },
  lantern: { name: 'Floodlight', at: 4, up: 700,  short: 'night fish',  says: 'Glowing night fish come up to look at it.', best: 'Better next to rods.' },
  radar:   { name: 'Radar',     at: 5,  up: 1000, short: 'monsters',    says: 'Finds monsters, and sees trouble coming.', best: 'Twice as good touching the wheelhouse.' },
  pump:    { name: 'Pump',      at: 3, up: 800,  short: 'safer',       says: 'Keeps the wheelhouse dry, so it takes more damage.', best: 'Better touching the wheelhouse.' },
  harpoon: { name: 'Harpoon',   at: 6,  up: 1200, short: 'easier fights', says: 'Tires a monster out before you fight it.', best: 'Better at the front.' },
};
export const MAX_LV = 3, LEVEL = [1, 1.3, 1.65];
const GEAR_HP = 10;

// 🗺️ The 8 stages, in order. from: where trouble comes from (bow = front, stern = back, side = top and bottom of the grid)
// goal: fish to bring home from here to open the next stage (a monster landed here counts as MONSTER_IS). base/pay: how
// many fish and what they're worth. z, homes: which fish live here (dock.js CATCH). call: gold for a bonus on the way home
export const MONSTER_IS = 15;
export const SPOTS = [
  { id: 'cove',   name: 'Sunny Cove',     icon: '🏝️', mins: 20,  goal: 30,  base: 5,  hits: 3, dmg: [6, 13],   from: { bow: 1 },                             z: 0, homes: ['reef'],         pay: 1.2, hook: 0.35, call: 130,  fix: 1,   paint: 'red',    says: 'Calm water. A rock or two up front.' },
  { id: 'kelp',   name: 'Kelp Forest',    icon: '🌿', mins: 40,  goal: 40,  base: 6,  hits: 3, dmg: [12, 24],  from: { side: 0.75, bow: 0.25 },              z: 0, homes: ['kelp', 'reef'], pay: 1.35, hook: 0.4,  call: 220,  fix: 1,   paint: 'green',  says: 'Logs drift in from the sides.' },
  { id: 'wreck',  name: 'Ghost Wreck',    icon: '👻', mins: 75,  goal: 55,  base: 7,  hits: 4, dmg: [20, 38],  from: { bow: 0.5, stern: 0.5 },               z: 1, homes: ['wreck'],        pay: 1.3, hook: 0.45, call: 340,  fix: 1.1, paint: 'ghost',  says: 'Ghost ships fire at the front and back.' },
  { id: 'banks',  name: 'Storm Banks',    icon: '⛈️', mins: 120, goal: 70,  base: 9,  hits: 5, dmg: [30, 54],  from: { side: 0.8, bow: 0.2 },                z: 1, homes: ['wreck'],        pay: 1.7, hook: 0.55, call: 480,  fix: 1.2, paint: 'navy',   says: 'Big waves hit her sides.' },
  { id: 'ice',    name: 'Frozen Strait',  icon: '🧊', mins: 180, goal: 85,  base: 10, hits: 5, dmg: [42, 72],  from: { bow: 0.75, side: 0.25 },              z: 2, homes: ['ice'],          pay: 1.6, hook: 0.6,  call: 700,  fix: 1.4, paint: 'ice',    says: 'She has to break the ice with her bow.' },
  { id: 'fire',   name: 'Volcano Reef',   icon: '🌋', mins: 240, goal: 100, base: 11, hits: 6, dmg: [48, 84],  from: { side: 0.5, bow: 0.25, stern: 0.25 },  z: 2, homes: ['vents'],        pay: 2,   hook: 0.65, call: 900,  fix: 1.5, paint: 'lava',   says: 'Lava rocks land on every side.' },
  { id: 'deep',   name: 'Shark Deep',     icon: '🦈', mins: 360, goal: 120, base: 13, hits: 7, dmg: [55, 100], from: { stern: 0.65, side: 0.25, bow: 0.1 },  z: 2, homes: ['vents', 'ice'], pay: 2.5, hook: 0.8,  call: 1300, fix: 1.6, paint: 'shark',  says: 'Sharks bite from behind.' },
  { id: 'trench', name: 'Kraken Trench',  icon: '🐙', mins: 480, goal: 0,   base: 15, hits: 8, dmg: [66, 118], from: { side: 0.5, stern: 0.3, bow: 0.2 },    z: 2, homes: ['vents', 'ice'], pay: 3,   hook: 0.9,  call: 1700, fix: 1.8, paint: 'gold',   says: 'Something down there has very long arms.' },
];
// The monsters, two for each stage. look = how it's drawn (a fish from dock.js), pull/quick/long = how it fights, gold = the first time
export const MONSTERS = [
  { id: 'gus', spot: 0, name: 'Grumpy Gus', look: 'bass', cm: [70, 110], gold: 300, pull: 0.8, quick: 0.8, long: 0.85, says: 'He was here before the cove was.' },
  { id: 'pinch', spot: 0, name: 'Madam Pinch', look: 'bluecrab', cm: [60, 95], gold: 350, pull: 0.88, quick: 0.92, long: 0.88, says: 'She has cut every line but yours.' },
  { id: 'comet', spot: 1, name: 'The Comet', look: 'koi', cm: [80, 130], gold: 500, pull: 0.88, quick: 1.2, long: 0.92, says: 'You see the splash. Then you see the fish.' },
  { id: 'reggie', spot: 1, name: 'Sir Reginald', look: 'horse', cm: [90, 150], gold: 600, pull: 0.95, quick: 1.05, long: 0.95, says: 'A seahorse. He insists on being addressed properly.' },
  { id: 'wilma', spot: 2, name: 'Wailing Wilma', look: 'ghostocto', cm: [180, 300], gold: 800, pull: 1, quick: 1.15, long: 1, says: 'Eight arms, and all of them pull.' },
  { id: 'loot', spot: 2, name: 'Captain Loot', look: 'chest', cm: [110, 190], gold: 1000, pull: 1.08, quick: 0.95, long: 1.02, says: 'He guards the treasure. He is the treasure.' },
  { id: 'thunder', spot: 3, name: 'Thunderjaw', look: 'tuna', cm: [220, 340], gold: 1200, pull: 1.1, quick: 1.05, long: 1.05, says: 'It only rains when he\'s hungry.' },
  { id: 'whisk', spot: 3, name: 'Old Whiskers', look: 'whiskers', cm: [240, 400], gold: 1500, pull: 1.2, quick: 0.95, long: 1.15, says: 'Older than the lighthouse. Much crankier.' },
  { id: 'frost', spot: 4, name: 'Duke Frostbite', look: 'narwhal', cm: [380, 560], gold: 1800, pull: 1.2, quick: 1.08, long: 1.12, says: 'Mind the pointy end. He doesn\'t.' },
  { id: 'brr', spot: 4, name: 'Big Brrrtha', look: 'snowcrab', cm: [180, 290], gold: 2000, pull: 1.25, quick: 1, long: 1.15, says: 'Cold hands. All ten of them.' },
  { id: 'chili', spot: 5, name: 'Señor Sizzle', look: 'fireeel', cm: [260, 420], gold: 2300, pull: 1.2, quick: 1.3, long: 1.12, says: 'The water is boiling. That\'s him blushing.' },
  { id: 'ember', spot: 5, name: 'Inky Inferno', look: 'lavasquid', cm: [320, 520], gold: 2600, pull: 1.28, quick: 1.15, long: 1.2, says: 'Squirts lava. Please duck.' },
  { id: 'bitey', spot: 6, name: 'Sir Bites-a-Lot', look: 'shark', cm: [420, 640], gold: 3000, pull: 1.3, quick: 1.15, long: 1.2, says: 'He\'s the reason the boat has a back.' },
  { id: 'lampy', spot: 6, name: 'The Night Light', look: 'angler', cm: [260, 420], gold: 3400, pull: 1.22, quick: 1.35, long: 1.22, says: 'Do not follow the light.' },
  { id: 'lou', spot: 7, name: 'Long Long Lou', look: 'oarfish', cm: [900, 1400], gold: 4000, pull: 1.35, quick: 1.25, long: 1.3, says: 'We\'ve been reeling since Tuesday.' },
  { id: 'gran', spot: 7, name: 'Granny Kraken', look: 'giant', cm: [1000, 1800], gold: 6000, pull: 1.45, quick: 1.25, long: 1.4, says: 'She just wants a hug. A long one.' },
];
export const MON = Object.fromEntries(MONSTERS.map(m => [m.id, m]));

/* ---------- saved state ---------- */
const KEY = 'fyb-max-fun-fleet-v1';
export const fleet = { v: 3, lv: {}, done: {}, paint: '', size: 0, on: {}, trip: null, trips: 0, spot: 0, won: {}, hurt: {}, rec: {}, last: [], skip: 0, earned: 0 };
export const saveFleet = () => { try { localStorage.setItem(KEY, JSON.stringify(fleet)); } catch {} };
export const clock = () => Date.now() + (TEST ? fleet.skip : 0);
const num = (v, a, b, d) => (Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : d);
function load() {
  let d = null; try { d = JSON.parse(localStorage.getItem(KEY)); } catch {}
  if (!d || typeof d !== 'object') { fleet.on = starter(); for (const k in GEAR) fleet.lv[k] = 1; fleet.rec = records(); return; }
  fleet.size = Math.floor(num(d.size, 0, SIZES.length - 1, 0)); if (!(d.v >= 2) && fleet.size === 2) fleet.size = 3; // (the first test version's biggest boat was the third)
  for (const k in GEAR) fleet.lv[k] = Math.floor(num(d.lv?.[k], 1, MAX_LV, 1)); fleet.trips = Math.floor(num(d.trips, 0, 1e6, 0)); fleet.spot = Math.floor(num(d.spot, 0, SPOTS.length - 1, 0)); fleet.paint = typeof d.paint === 'string' ? d.paint : ''; for (const S of SPOTS) fleet.done[S.id] = Math.floor(num(d.done?.[S.id], 0, 1e6, 0)); fleet.skip = num(d.skip, 0, 1e13, 0); fleet.earned = num(d.earned, 0, 1e12, 0);
  for (const k of ['won', 'hurt', 'rec']) for (const [id, v] of Object.entries(d[k] || {})) if (Number.isFinite(v)) fleet[k][id] = v;
  for (const [k, t] of Object.entries(d.on || {})) if (/^\d,\d$/.test(k) && known(t)) fleet.on[k] = t;
  if (d.v !== 3) for (const M of MONSTERS) if (fleet.won[M.id]) fleet.done[SPOTS[M.spot].id] += MONSTER_IS; // (from before there were stages: your monsters count)
  fleet.last = Array.isArray(d.last) ? d.last.filter(k => typeof k === 'string').slice(0, 25) : [];
  const T = d.trip; if (T && d.v === 3 && SPOTS[T.spot] && Number.isFinite(T.start) && Number.isFinite(T.end) && Number.isFinite(T.seed) && T.on && SIZES[T.size]) fleet.trip = T;
  if (!TEST && fleet.skip) { if (fleet.trip) { fleet.trip.start -= fleet.skip; fleet.trip.end -= fleet.skip; } fleet.skip = 0; } // (a save from the test copy, where waits could be skipped)
  tidy();
}
function starter() { return { '2,0': 'wood', '2,1': 'wood', '2,2': 'wood', '0,0': 'net', '1,2': 'rod', '0,1': 'motor', '1,0': 'box' }; }
function known(t) { return !!GEAR[t] || (t !== 'core' && !!PARTS[t]); }

/* ---------- building ---------- */
export const size = () => SIZES[fleet.size];
export const inCab = (Z, c, r) => { const [a, b, w, h] = Z.cab; return c >= a && c < a + w && r >= b && r < b + h; };
export const squares = Z => Z.w * Z.h - Z.cab[2] * Z.cab[3];
export const gearOpen = k => top() >= GEAR[k].at;
export const isHull = t => !!t && !GEAR[t];
export const used = t => Object.values(fleet.on).filter(q => q === t).length;
export const free = t => (GEAR[t] ? Infinity : owned(t) - used(t)); // (a block can be on this boat and your river boat at the same time)
// blocks that make sense as hull: no wheels or powers, toughest first
export const hulls = () => { const L = [...new Set([...ORDER, ...Object.keys(save.inv)])].filter(t => PARTS[t] && t !== 'core' && !PARTS[t].active && t !== 'helm' && !PARTS[t].autodrive && owned(t) > 0); return L.sort((a, b) => PARTS[b].hp - PARTS[a].hp); };
export function put(c, r, t) {
  const s = size(); if (c < 0 || r < 0 || c >= s.w || r >= s.h || inCab(s, c, r)) return false; const k = c + ',' + r, was = fleet.on[k];
  if (!t || was === t) delete fleet.on[k]; else { if (!GEAR[t] && free(t) < 1) return false; fleet.on[k] = t; } fleet.last = []; saveFleet(); return true;
}
function tidy() { const s = size(), n = {}; for (const [k, t] of Object.entries(fleet.on)) { const [c, r] = k.split(',').map(Number); if (c >= s.w || r >= s.h || inCab(s, c, r) || (!GEAR[t] && (n[t] = (n[t] || 0) + 1) > owned(t))) delete fleet.on[k]; } }
export const fit = () => { tidy(); saveFleet(); };
export const nextSize = () => SIZES[fleet.size + 1] || null;
export function grow() {
  const n = nextSize(); if (!n || save.coins < n.cost || fleet.trip) return false; const o = size(), dc = n.cab[0] - o.cab[0], dr = (n.h - o.h) / 2; save.coins -= n.cost; persist(); fleet.size++; fleet.last = [];
  fleet.on = Object.fromEntries(Object.entries(fleet.on).map(([k, t]) => { const [c, r] = k.split(',').map(Number); return [`${c + dc},${r + dr}`, t]; })); tidy(); saveFleet(); return true;
}
export const upCost = k => (fleet.lv[k] >= MAX_LV ? 0 : GEAR[k].up * (fleet.lv[k] === 1 ? 1 : 5));
export function upgrade(k) { const p = upCost(k); if (!p || save.coins < p || fleet.trip) return false; save.coins -= p; persist(); fleet.lv[k]++; memo = null; saveFleet(); return true; }

/* ---------- where gear works best ---------- */
const NEAR = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const touches = (on, c, r, ok) => NEAR.filter(([a, b]) => ok(on[(c + a) + ',' + (r + b)])).length, atCab = (Z, c, r) => NEAR.some(([a, b]) => inCab(Z, c + a, r + b));
// how strong the gear on this square is (1 = plain), and whether that's a good spot for it. on: only what still works
export function power(Z, on, k, lv = fleet.lv) {
  const t = on[k]; if (!GEAR[t]) return null; const [c, r] = k.split(',').map(Number), side = r === 0 || r === Z.h - 1, back = c === 0; let p = 1, good = false; const yes = (q, m) => { if (q) { p *= m; good = true; } };
  if (t === 'net') { yes(back, 1.4); const w = touches(on, c, r, q => q === 'winch'); if (w) yes(true, 1 + 0.5 * LEVEL[(lv.winch || 1) - 1]); } if (t === 'rod') yes(side, 1.4); if (t === 'pot') { yes(side, 1.4); if (touches(on, c, r, q => q === 'winch')) yes(true, 1 + 0.5 * LEVEL[(lv.winch || 1) - 1]); }
  if (t === 'box') yes(touches(on, c, r, q => q === 'box'), 1.35); if (t === 'motor') { yes(back, 1); if (!back) p = 0.35; } if (t === 'lantern') yes(touches(on, c, r, q => q === 'rod'), 1.4); if (t === 'radar') yes(atCab(Z, c, r), 2); if (t === 'pump') yes(atCab(Z, c, r), 1.5); if (t === 'harpoon') yes(c === Z.w - 1, 1.5); if (t === 'winch') good = touches(on, c, r, q => q === 'net' || q === 'pot') > 0;
  return { p: p * LEVEL[(lv[t] || 1) - 1], good };
}
export function totals(Z, on, lv = fleet.lv) { const s = Object.fromEntries(Object.keys(GEAR).map(k => [k, 0])); for (const k in on) { const q = power(Z, on, k, lv); if (q) s[on[k]] += q.p; } return s; }
export const roomOf = s => Math.round(8 + 6 * s.box), castOf = (spot, s) => SPOTS[spot].base + 5.2 * s.net ** 0.8, dodgeOf = s => Math.min(0.5, 0.09 * s.motor + 0.06 * s.radar), hookOf = (spot, s) => Math.min(0.95, SPOTS[spot].hook + 0.05 * s.rod + 0.12 * s.radar);

// "Pack it for me": tough blocks where this spot hits, then it shuffles the gear around until it likes it
export function autoPack(spot) {
  const Z = size(), sq = []; for (let c = 0; c < Z.w; c++) for (let r = 0; r < Z.h; r++) if (!inCab(Z, c, r)) sq.push([c, r]); const F = SPOTS[spot].from, n = sq.length;
  const risk = ([c, r]) => (F.bow || 0) * (c === Z.w - 1 ? 1 : 0) + (F.stern || 0) * (c === 0 ? 1 : c === 1 ? 0.4 : 0) + (F.side || 0) * 0.5 * ((r === 0 ? 1 : 0) + (r === Z.h - 1 ? 1 : 0)) + (r >= Z.cab[1] && r < Z.cab[1] + Z.cab[3] ? 0.02 + 0.2 * ((F.bow || 0) * (c === Z.w - 1) + (F.stern || 0) * (c === 0)) : 0) + (c >= Z.cab[0] && c < Z.cab[0] + Z.cab[2] ? 0.3 * (F.side || 0) : 0); // (what stands between trouble and the wheelhouse counts most)
  sq.sort((x, y) => risk(y) - risk(x)); const stock = hulls().flatMap(t => Array(Math.min(35, owned(t))).fill(t)), nHull = Math.min(n - 4, stock.length, Math.round(n * (0.32 + Math.min(4, spot) * 0.06))), on = {}; sq.slice(0, nHull).forEach((q, i) => { on[q.join()] = stock[i]; });
  const rest = sq.slice(nHull).map(q => q.join()), kinds = Object.keys(GEAR).filter(gearOpen), start = ['net', 'box', 'rod', 'motor', 'net', 'box', 'pot', 'winch', 'net', 'radar', 'box', 'rod', 'net', 'lantern', 'pump', 'harpoon'].filter(k => kinds.includes(k)); rest.forEach((k, i) => { on[k] = start[i % start.length]; });
  const score = () => { const s = totals(Z, on), room = roomOf(s), f = castOf(spot, s) + 3 * s.pot ** 0.8; return Math.min(room, f * 1.02) * (1 + 0.16 * Math.min(4, s.rod) + 0.1 * Math.min(3, s.lantern)) - Math.max(0, room - f) * 0.15 + Math.min(s.pot, 3) * 1.4 + 6 * dodgeOf(s) * (1 + spot * 0.4) + Math.min(1.5, s.motor) * 3 + hookOf(spot, s) * 8 + Math.min(3, s.pump) * Math.min(spot, 3) * 1.1 + Math.min(1.5, s.harpoon) * 5; };
  const R = rng(spot * 31 + n + fleet.trips); let best = score(); for (let i = 0; i < 700; i++) { const k = rest[Math.floor(R() * rest.length)], was = on[k]; if (R() < 0.5) { const j = rest[Math.floor(R() * rest.length)], w2 = on[j]; on[k] = w2; on[j] = was; const v = score(); if (v >= best) best = v; else { on[k] = was; on[j] = w2; } } else { on[k] = kinds[Math.floor(R() * kinds.length)]; const v = score(); if (v >= best) best = v; else on[k] = was; } }
  fleet.on = on; fleet.last = []; saveFleet();
}

/* ---------- a trip ---------- */
const rng = s => () => { s = (s + 0x6D2B79F5) | 0; let q = Math.imul(s ^ (s >>> 15), 1 | s); q = (q + Math.imul(q ^ (q >>> 7), 61 | q)) ^ q; return ((q ^ (q >>> 14)) >>> 0) / 4294967296; };
const count = (on, t) => Object.values(on).filter(q => q === t).length;
export function minutes(spot, on, Z = size(), lv = fleet.lv) { const load = Object.values(on).reduce((n, t) => n + (GEAR[t] ? 0 : Math.max(0, PARTS[t].mass)), 0); return Math.max(5, Math.round(SPOTS[spot].mins * (1 + Math.min(0.4, load * 0.004)) * 0.88 ** Math.min(5, totals(Z, on, lv).motor))); }
export const cleared = i => (SPOTS[i].goal ? (fleet.done[SPOTS[i].id] || 0) >= SPOTS[i].goal : !!fleet.won.gran);
export const top = () => { let i = 0; while (i < SPOTS.length - 1 && cleared(i)) i++; return i; }; // the newest stage that's open
export const spotOpen = i => i <= top();
export const paintOpen = p => !p || SPOTS.some((S, i) => S.paint === p && cleared(i));
export const setPaint = p => { if (paintOpen(p)) { fleet.paint = p; saveFleet(); } };
export const wins = () => Object.keys(fleet.won).filter(k => MON[k]).length;
const POOL = SPOTS.map(s => CATCH.filter(f => f.r < 3 && f.z === s.z && (f.kit !== 'home' || s.homes.includes(f.home))));
const CRABS = SPOTS.map(s => CATCH.filter(f => f.r < 3 && f.z === s.z && (f.look === 'crab' || f.look === 'lobster' || f.look === 'hermit'))), NIGHT = SPOTS.map(s => CATCH.find(f => f.z === s.z && f.kit === 'night'));
const BY = Object.fromEntries(CATCH.map(f => [f.id, f]));

// Everything that happens on a trip. ev: { at (0..1), kind: 'fish'|'full'|'hit'|'dodge'|'wreck'|'hook', ... }
export function simulate(T) {
  const S = SPOTS[T.spot], Z = SIZES[T.size], R = rng(T.seed), lv = T.lv || fleet.lv, hp = {}, ev = [], broken = [], work = { ...T.on }; let sum = totals(Z, work, lv), wreck = 0; const cabMax = Math.round(Z.hp + 18 * sum.pump); let cab = cabMax;
  for (const [k, t] of Object.entries(T.on)) hp[k] = GEAR[t] ? GEAR_HP : PARTS[t].hp;
  const plan = []; for (let i = 0; i < 8; i++) plan.push([0.14 + i * 0.1 + R() * 0.05, 'cast']); const hits = S.hits + Math.round((Z.w * Z.h - 9) / 13); for (let i = 0; i < hits; i++) plan.push([0.16 + (i + R() * 0.8) / hits * 0.72, 'hit']); if (sum.pot) plan.push([0.52 + R() * 0.05, 'pots'], [0.86, 'pots']); const hook = T.first || R() < hookOf(T.spot, sum); if (hook) plan.push([0.9, 'hook']);
  plan.sort((x, y) => x[0] - y[0]); const got = []; let part = 0, crabs = 0, full = false; const add = (L, f, at) => { if (got.length >= roomOf(sum)) { if (!full) { full = true; ev.push({ at, kind: 'full' }); } R(); return; } const q = [f.id, Math.round((f.cm[0] + (f.cm[1] - f.cm[0]) * (R() + R()) / 2) * 10) / 10]; got.push(q); L.push(q); };
  for (const [at, kind] of plan) {
    if (at > (T.cut ?? 1)) break;
    if (kind === 'cast') { part += castOf(T.spot, sum) / 8 * (0.7 + R() * 0.6); const L = []; while (part >= 1) { part--; add(L, R() < Math.min(0.35, 0.1 * sum.lantern) ? NIGHT[T.spot] : pick(T.spot, sum.rod, R), at); } if (L.length) ev.push({ at, kind: 'fish', got: L, n: got.length, room: roomOf(sum) }); }
    else if (kind === 'pots') { crabs += 1.5 * sum.pot ** 0.8; const L = []; while (crabs >= 1) { crabs--; const x = R(), r = x < 0.08 ? 2 : x < 0.38 ? 1 : 0, C = CRABS[T.spot].filter(f => f.r === r); add(L, C[Math.floor(R() * C.length)], at); } if (L.length) ev.push({ at, kind: 'pots', got: L, n: got.length, room: roomOf(sum) }); }
    else if (kind === 'hook') { const L = MONSTERS.filter(m => m.spot === T.spot), W = L.map(m => (T.won.includes(m.id) ? 0.35 : 1)); let x = R() * W.reduce((p, q) => p + q, 0), i = 0; while (i < L.length - 1 && (x -= W[i]) > 0) i++; ev.push({ at, kind, id: L[i].id, cm: Math.round(L[i].cm[0] + (L[i].cm[1] - L[i].cm[0]) * R()) }); }
    else {
      let x = R(), from = 'bow'; for (const [k, w] of Object.entries(S.from)) { from = k; if ((x -= w) <= 0) break; } if (from === 'side') from = R() < 0.5 ? 'port' : 'star';
      const dmg = Math.round(S.dmg[0] + (S.dmg[1] - S.dmg[0]) * R()), lane = Math.floor(R() * (from === 'bow' || from === 'stern' ? Z.h : Z.w)); if (R() < dodgeOf(sum)) { ev.push({ at, kind: 'dodge', from, lane }); continue; }
      // along the lane, outside in. What's left after breaking something carries on to the next
      const run = from === 'bow' ? Array.from({ length: Z.w }, (_, i) => [Z.w - 1 - i, lane]) : from === 'stern' ? Array.from({ length: Z.w }, (_, i) => [i, lane]) : from === 'port' ? Array.from({ length: Z.h }, (_, i) => [lane, i]) : Array.from({ length: Z.h }, (_, i) => [lane, Z.h - 1 - i]);
      let left = dmg; const hurt = [], out = []; let cabHit = false; for (const [c, r] of run) { if (left <= 0) break; const k = c + ',' + r; if (inCab(Z, c, r)) { cab -= left; cabHit = true; left = 0; break; } if (!(hp[k] > 0)) continue; const was = hp[k]; hp[k] -= left; left = Math.max(0, left - was); hurt.push(k); if (hp[k] <= 0) { out.push(k); broken.push(k); delete work[k]; } } if (out.length) sum = totals(Z, work, lv);
      ev.push({ at, kind: 'hit', from, lane, dmg, hurt, out, cab: cabHit, cabLeft: Math.max(0, cab) / cabMax, miss: !hurt.length && !cabHit }); if (cab <= 0) { wreck = at; got.splice(Math.ceil(got.length / 2)); ev.push({ at: at + 0.001, kind: 'wreck', n: got.length }); break; }
    }
  }
  const N = Object.keys(T.on).length, whole = N ? 1 - broken.length / N : 1; return { ev, got, broken, wreck, whole, cabin: Math.max(0, cab) / cabMax, hp, left: sum };
}
function pick(spot, rods, R) { const p2 = Math.min(0.2, 0.03 + rods * 0.022), p1 = Math.min(0.5, 0.2 + rods * 0.05), x = R(), r = x < p2 ? 2 : x < p2 + p1 ? 1 : 0, L = POOL[spot].filter(f => f.r === r); return L[Math.floor(R() * L.length)]; }
export const fishGold = (spot, L) => L.reduce((n, [id, cm]) => { const f = BY[id], avg = (f.cm[0] + f.cm[1]) / 2; return n + f.v * (0.5 + 0.5 * cm / avg) * SPOTS[spot].pay; }, 0);

// what to expect from this boat at this spot, before she sails
let memo = null; export function guess(spot) {
  const key = spot + '|' + fleet.size + JSON.stringify([fleet.on, fleet.lv]); if (memo?.key === key) return memo; let safe = 0, fish = 0, gold = 0, lost = 0; const N = 120, s = totals(size(), fleet.on);
  for (let i = 0; i < N; i++) { const q = simulate({ spot, size: fleet.size, on: fleet.on, lv: fleet.lv, seed: i * 7919 + 13, won: [] }); if (!q.wreck) safe++; fish += q.got.length; gold += fishGold(spot, q.got); lost += q.broken.length; }
  return (memo = { key, safe: safe / N, fish: fish / N, gold: gold / N, lost: lost / N, room: roomOf(s), mins: minutes(spot, fleet.on), line: s.rod, hook: hookOf(spot, s) });
}
export function sail(spot) {
  if (fleet.trip || !spotOpen(spot)) return false; const t = clock(), first = !fleet.trips; fleet.spot = spot; fleet.last = [];
  fleet.trip = { spot, size: fleet.size, on: { ...fleet.on }, lv: { ...fleet.lv }, start: t, end: t + (first ? 1 : minutes(spot, fleet.on)) * 6e4, seed: Math.floor(Math.random() * 2 ** 31), won: Object.keys(fleet.won), first, call: null, fight: null, step: 0 }; saveFleet(); return true;
}
export const back = () => !!fleet.trip && clock() >= fleet.trip.end;
export const progress = () => { const T = fleet.trip; if (!T) return 0; return Math.min(1, Math.max(0, (clock() - T.start) / (T.full || T.end - T.start))); };
// come home now, with what she has so far
export function callHome() { const T = fleet.trip; if (!T || back() || T.cut != null) return; const full = T.end - T.start; T.cut = progress(); T.full = full; T.end = clock() + Math.min(T.end - clock(), full * 0.08, 10 * 6e4); saveFleet(); }

/* ---------- the choice on the way home ---------- */
// odds: from how the boat looks now (s: simulate()). win/lose: { fish: % of the hold (+/-), gold: x the spot's pay }
export const CALLS = [
  { id: 'crate', icon: '📦', ask: 'A crate is floating by the rocks. It looks heavy. It also looks like a trap for boats.', yes: 'Grab it', no: 'Sail past', odds: s => 0.35 + 0.5 * s.whole, why: 'A boat in one piece does this better', win: { gold: 1 }, won: 'Got it! Full of gold and one very old sandwich.', lose: { fish: -0.25 }, lost: 'Crunch. Some of the catch swam off through the hole.' },
  { id: 'gulls', icon: '🐦', ask: 'Two hundred seagulls are looking at our fish. One of them has a tiny crown.', yes: 'Chase them off', no: 'Give them a few fish', odds: s => 0.4 + 0.12 * s.left.motor, why: 'Motors scare gulls', win: { gold: 0.35 }, won: 'They fled! The king dropped his crown. It\'s real gold.', lose: { fish: -0.35 }, lost: 'They took that personally. And they took the fish.', pass: { fish: -0.1 }, passed: 'The king nodded politely. We paid our tax and went home.' },
  { id: 'sos', icon: '🆘', ask: 'A tourist in a rubber flamingo is drifting out to sea. He is waving a wallet.', yes: 'Tow him in', no: 'Radio the coast guard', odds: s => 0.5 + 0.13 * s.left.motor, why: 'Motors make it easy', win: { gold: 0.7 }, won: 'Safe on the beach! He tipped us and hugged the net.', lose: { fish: -0.2 }, lost: 'The flamingo popped. We threw fish overboard to make room for him.' },
  { id: 'glow', icon: '✨', ask: 'Something is glowing right under the boat. It is humming our song.', yes: 'Drop a line', no: 'Do not hum back', odds: s => 0.35 + 0.12 * s.left.rod, why: 'More rods, better odds', win: { rare: 2 }, won: 'It was a whole party down there. Two of them came home with us!', lose: { fish: -0.2 }, lost: 'It ate the bait, the hook, and part of the catch.' },
  { id: 'dice', icon: '🎲', ask: 'A pirate rows up. "Flip you for it. Heads, I pay double for half your fish. Tails, I keep them."', yes: 'Flip', no: 'No thanks', odds: () => 0.55, why: 'It\'s a coin', win: { half: 1 }, won: 'Heads! He paid up, cried a little, and rowed away.', lose: { fish: -0.5 }, lost: 'Tails. He bowed. The fish did not.' },
  { id: 'shoal', icon: '🐟', ask: 'The water is boiling with fish, but the nets are old and the sun is going down.', yes: 'One more cast', no: 'Head home', odds: s => 0.35 + 0.07 * s.left.net, why: 'More nets, better odds', win: { fish: 0.4 }, won: 'The best cast of the day! We had to sit on the hold to close it.', lose: { fish: -0.2 }, lost: 'The net tore, and it let out more than it brought in.' },
  { id: 'whirl', icon: '🌀', ask: 'There\'s a whirlpool on the short way home. The shiny kind, with treasure going round in it.', yes: 'Ride it', no: 'Go around', odds: s => 0.25 + 0.4 * s.whole + 0.08 * s.left.motor, why: 'Needs a boat in one piece', win: { gold: 1.3 }, won: 'WHEEE! Three times around and a chest in the lap.', lose: { fish: -0.4 }, lost: 'Round and round it went. So did the fish, on their way out.' },
];
export function callOf(T, s) { if (s.wreck || T.cut != null || s.got.length < 4) return null; const c = CALLS[Math.floor(rng(T.seed + 77)() * CALLS.length)]; return { ...c, chance: Math.min(0.95, c.odds(s)) }; }
export function answer(yes) { const T = fleet.trip; if (!T || T.call) return null; const s = simulate(T), c = callOf(T, s); if (!c) return null; T.call = { id: c.id, r: !yes ? 'pass' : rng(T.seed + 991)() < c.chance ? 'win' : 'lose' }; saveFleet(); return T.call; }
export function fought(ok) { const T = fleet.trip; if (!T || T.fight) return; const h = simulate(T).ev.find(e => e.kind === 'hook'); if (!h) return; T.fight = ok ? 'won' : 'lost'; if (!ok) fleet.hurt[h.id] = Math.min(3, (fleet.hurt[h.id] || 0) + 1); saveFleet(); }

// the bill: what the whole trip brought in
export function tally() {
  const T = fleet.trip; if (!T) return null; const s = simulate(T), S = SPOTS[T.spot], base = S.call, c = T.call && CALLS.find(q => q.id === T.call.id), R = rng(T.seed + 5); let got = [...s.got], bonus = 0, note = '';
  if (c) { const e = T.call.r === 'win' ? c.win : T.call.r === 'lose' ? c.lose : c.pass || {}; note = T.call.r === 'win' ? c.won : T.call.r === 'lose' ? c.lost : c.passed || ''; if (e.gold) bonus = Math.round(base * e.gold);
    if (e.half) { const n = Math.floor(got.length / 2); bonus = Math.round(fishGold(T.spot, got.slice(0, n)) * 2); got = got.slice(n); } if (e.fish < 0) got.splice(0, Math.round(got.length * -e.fish)); if (e.fish > 0) for (let i = Math.round(got.length * e.fish); i > 0; i--) { const f = pick(T.spot, s.left.rod, R); got.push([f.id, Math.round(f.cm[0] + (f.cm[1] - f.cm[0]) * R())]); }
    if (e.rare) { const L = POOL[T.spot].filter(f => f.r === 2); for (let i = 0; i < e.rare; i++) { const f = L[Math.floor(R() * L.length)]; got.push([f.id, Math.round(f.cm[0] + (f.cm[1] - f.cm[0]) * R())]); } } }
  const hook = s.ev.find(e => e.kind === 'hook'), M = hook && T.fight === 'won' ? MON[hook.id] : null, isNew = M && !fleet.won[M.id], monster = M ? Math.round(M.gold * (isNew ? 1 : 0.3)) : 0, fish = Math.round(fishGold(T.spot, got));
  const mend = Math.min(Math.round((fish + bonus) * 0.35), Math.round(s.broken.reduce((n, k) => n + (GEAR[T.on[k]] ? 8 : 4 + PARTS[T.on[k]].hp * 0.4), 0) * S.fix)); return { s, got, bonus, note, fish, monster, M, hook, isNew, mend, total: fish + bonus + monster - mend };
}
export function land() {
  const T = fleet.trip; if (!T || !back()) return null; const q = tally(), was = top(), done = cleared(T.spot), id = SPOTS[T.spot].id; save.coins += q.total; persist(); fleet.earned += q.total; fleet.trips++; fleet.last = q.s.broken; q.fresh = [];
  for (const [id, cm] of q.got) { if (!fleet.rec[id]) q.fresh.push(id); if (cm > (fleet.rec[id] || 0)) fleet.rec[id] = cm; } q.fresh = [...new Set(q.fresh)]; if (q.M) { fleet.won[q.M.id] = Math.max(fleet.won[q.M.id] || 0, q.hook.cm); delete fleet.hurt[q.M.id]; } fleet.done[id] = (fleet.done[id] || 0) + q.got.length + (q.M ? MONSTER_IS : 0); q.clear = !done && cleared(T.spot); q.open = top() > was ? top() : 0; q.gear = q.open ? Object.keys(GEAR).filter(k => GEAR[k].at > was && GEAR[k].at <= q.open) : []; fleet.trip = null; q.gifts = q.M ? takeGifts(wins()) : []; saveFleet(); return q;
}
// what you catch by hand on the Fishing River is sold right after the run, for 3 times as much
export const RIVER = 3;
export function sellRiver(caught) {
  let gold = 0; for (const [k, n] of Object.entries(caught)) { const f = BY_ID[k === 'swordfish' ? 'sword' : k]; if (f) for (let i = 0; i < Math.min(n || 0, 2000); i++) { const cm = sizeOf(f); gold += priceOf(f, cm) * RIVER; fleet.rec[f.id] = Math.max(fleet.rec[f.id] || 0, cm); } }
  if (gold) { save.coins += gold; persist(); fleet.earned += gold; saveFleet(); } return gold;
}
export const jumpEnd = () => { if (TEST && fleet.trip) { fleet.skip += Math.max(0, fleet.trip.end - clock()); saveFleet(); } };
export const startOver = () => { if (!TEST) return; Object.assign(fleet, { size: 0, on: starter(), trip: null, trips: 0, spot: 0, won: {}, hurt: {}, done: {}, last: [], paint: '' }); for (const k in GEAR) fleet.lv[k] = 1; saveFleet(); };
export const jump = m => { if (TEST) { fleet.skip += m * 6e4; saveFleet(); } };
export const news = () => back();
load(); // (last, so everything above exists)
