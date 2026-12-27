// ⚓ The harbor: an idle fishing harbor you build. Gear, trawlers and your own boat work while you're away; you look
// in a few times a day. This file is the rules and the saved state; drawing is js/dock-art.js, the screen js/screens/dock.js.
//
// What changes, so there's a reason to come back:
//  every 90 min  a crate or a bottle drifts in (a bottle marks buried treasure for a trawler to dig up)
//  every 6 h     the fish school moves (gear and trawlers near it catch twice as fast, and catch it)
//  every day     new weather (each kind helps different gear), new market prices, three new orders, one bonus chest
//  every week    a new fish for the big-fish contest
// What it builds toward: harbor levels (each opens something), the map's five special places, and the collection.
import { save, persist, addParts, packOpen } from './save.js';
import { PACKS, PARTS, SHINY, SHINY_CHANCE } from './config.js';
import { rate as riverRate } from './idle.js';
import { boatStats, attached } from './boat.js';
import { seeded, meta, saveMeta, COSMETICS } from './meta.js';

export const COLS = 26, ROWS = 16, HOURS = 6, H = 36e5;
export const ZONES = [ // x: how much more things cost here
  { name: 'Shallows', from: 0, lv: 1, x: 1 },
  { name: 'Deep water', from: 8, lv: 4, x: 3 },
  { name: 'The Drop-off', from: 17, lv: 7, x: 8 },
];
export const zoneOf = c => (c >= 17 ? 2 : c >= 8 ? 1 : 0);
// special places: gear within r squares also catches what lives there
export const PLACES = [
  { id: 'reef', name: 'Coral Reef', icon: '🪸', c: 5, r: 3, R: 2 }, { id: 'kelp', name: 'Kelp Forest', icon: '🌿', c: 4, r: 13, R: 2 },
  { id: 'wreck', name: 'Old Wreck', icon: '☠️', c: 12, r: 5, R: 2 }, { id: 'vents', name: 'Fire Vents', icon: '🌋', c: 20, r: 12, R: 2 }, { id: 'ice', name: 'Ice Field', icon: '🧊', c: 22, r: 3, R: 2 },
];
export const placeAt = (c, r) => PLACES.find(p => Math.max(Math.abs(c - p.c), Math.abs(r - p.r)) <= p.R);

// total points to reach each level (level 1 = 0); past the end, 2,200 more each
const NEED = [0, 20, 90, 260, 520, 900, 1450, 2150, 3100, 4300, 5800, 7600];
export const needFor = lv => (lv <= NEED.length ? NEED[lv - 1] : NEED[NEED.length - 1] + (lv - NEED.length) * 2200);
export const level = () => { let lv = 1; while (dock.xp >= needFor(lv + 1)) lv++; return lv; };
export const OPENS = {
  2: ['Fishing rods', 'Lanterns', 'Daily orders'], 3: ['A trawler: sails anywhere, no dock needed', 'Fish schools on the map'], 4: ['Deep water', 'The smokehouse'], 5: ['Voyages for your own boat'],
  6: ['The aquarium'], 7: ['The Drop-off'], 8: ['A second smoker'], 10: ['A second trawler'], 14: ['A third trawler'],
};
export const trawlersAllowed = lv => (lv >= 14 ? 3 : lv >= 10 ? 2 : lv >= 3 ? 1 : 0);

// every: minutes between catches at level 1
export const KIT = {
  plank:   { name: 'Plank', cost: 25, lv: 1, says: 'Makes the dock longer.' },
  net:     { name: 'Net', cost: 100, every: 30, lv: 1, says: 'Lots of small fish.' },
  pot:     { name: 'Crab pot', cost: 140, every: 60, lv: 1, says: 'Crabs and lobsters.' },
  rod:     { name: 'Rod', cost: 200, every: 80, lv: 2, says: 'A few big fish.' },
  lantern: { name: 'Lantern', cost: 220, lv: 2, says: 'Gear around it is faster and finds night fish.' },
  trawler: { name: 'Trawler', cost: 600, every: 36, lv: 3, says: 'Put it on any open water. Send it to the school!' },
};
export const MAX_LV = 4, LV_SPEED = [1, 1.2, 1.4, 1.6], GLOW = 1.25, SCHOOL = 2, SCHOOL_R = 2;

// ☁️ one kind of weather a day: which gear it helps
export const WEATHER = [
  { id: 'sun', icon: '☀️', name: 'Sunny', says: 'Crab pots catch 50% faster.', kit: { pot: 1.5 } },
  { id: 'rain', icon: '🌧️', name: 'Rain', says: 'Nets catch 50% faster.', kit: { net: 1.5 } },
  { id: 'calm', icon: '🪞', name: 'Flat calm', says: 'Rods catch 60% faster.', kit: { rod: 1.6 } },
  { id: 'wind', icon: '💨', name: 'Windy', says: 'Trawlers catch 60% faster.', kit: { trawler: 1.6 } },
  { id: 'fog', icon: '🌫️', name: 'Fog', says: 'Night fish come out everywhere.', kit: {}, night: true },
  { id: 'storm', icon: '⛈️', name: 'Storm', says: 'Fishing is slower, but twice as much drifts in.', kit: { net: 0.8, pot: 0.8, rod: 0.8, trawler: 0.8 }, drift: 2 },
];

// r: 0 common, 1 uncommon, 2 rare, 3 legend. cm: smallest and biggest. v: gold for an average one. look: dock-art.js
const F = (id, name, z, kit, r, v, cm, look, body, fin, more) => ({ id, name, z, kit, r, v, cm, look, body, fin, ...more });
export const CATCH = [
  F('minnow', 'Minnow', 0, 'net', 0, 3, [4, 11], 'fish', '#c8d4e0', '#8a9aac', { slim: 1 }),
  F('perch', 'Perch', 0, 'net', 0, 4, [14, 38], 'fish', '#a8c85a', '#e8823a', { stripes: '#5a7a2a' }),
  F('bluegill', 'Bluegill', 0, 'net', 0, 4, [10, 30], 'fish', '#5a8ad0', '#2a4a8a', { tall: 1 }),
  F('trout', 'Trout', 0, 'net', 1, 10, [25, 75], 'fish', '#c8a088', '#e86a6a', { spots: '#8a4a3a' }),
  F('puffer', 'Pufferfish', 0, 'net', 2, 38, [15, 60], 'puffer', '#f0d06a', '#b8862a'),
  F('shorecrab', 'Shore Crab', 0, 'pot', 0, 8, [4, 10], 'crab', '#6a8a4a', '#4a6a32'),
  F('crayfish', 'Crayfish', 0, 'pot', 0, 10, [6, 18], 'lobster', '#a85a3a', '#7a3a22'),
  F('bluecrab', 'Blue Crab', 0, 'pot', 1, 25, [10, 24], 'crab', '#4a8ad8', '#e86a3a'),
  F('hermit', 'Hermit Crab', 0, 'pot', 2, 80, [3, 14], 'hermit', '#f0a878', '#c8643a'),
  F('carp', 'Carp', 0, 'rod', 0, 14, [30, 95], 'fish', '#c89a4a', '#8a6428', { tall: 1 }),
  F('bass', 'Bass', 0, 'rod', 0, 16, [25, 70], 'fish', '#7a9a5a', '#4a6a3a', { stripes: '#3a5228' }),
  F('catfish', 'Catfish', 0, 'rod', 1, 40, [40, 150], 'fish', '#8a7a5a', '#5a4a32', { slim: 1, whiskers: 1 }),
  F('pike', 'Pike', 0, 'rod', 2, 120, [50, 140], 'fish', '#6a8a52', '#c8a23a', { slim: 1, spots: '#e0d89a' }),
  F('gloweel', 'Glow Eel', 0, 'night', 1, 25, [30, 90], 'eel', '#7affc8', '#2aa88a', { glow: '#7affc8' }),

  F('herring', 'Herring', 1, 'net', 0, 5, [18, 42], 'fish', '#a8c0d8', '#5a7a9a', { slim: 1 }),
  F('mackerel', 'Mackerel', 1, 'net', 0, 6, [25, 60], 'fish', '#4a9aa8', '#2a5a78', { slim: 1, stripes: '#1a3a52' }),
  F('salmon', 'Salmon', 1, 'net', 1, 16, [45, 130], 'fish', '#ff8a6a', '#c84a3a'),
  F('bream', 'Sea Bream', 1, 'net', 2, 60, [25, 70], 'fish', '#ff9ab0', '#e85a7a', { tall: 1 }),
  F('redcrab', 'Red Crab', 1, 'pot', 0, 13, [12, 28], 'crab', '#e8523a', '#a82a1a'),
  F('lobster', 'Lobster', 1, 'pot', 1, 38, [20, 64], 'lobster', '#d83a2a', '#8a1a12'),
  F('bluelobster', 'Blue Lobster', 1, 'pot', 2, 130, [22, 60], 'lobster', '#3a7af0', '#1a3a9a'),
  F('cod', 'Cod', 1, 'rod', 0, 22, [40, 130], 'fish', '#b8a878', '#7a6a42', { spots: '#7a6a42' }),
  F('snapper', 'Red Snapper', 1, 'rod', 1, 60, [35, 100], 'fish', '#f0504a', '#a82a32', { tall: 1 }),
  F('tuna', 'Bluefin Tuna', 1, 'rod', 2, 190, [100, 300], 'fish', '#3a5a9a', '#ffd23a', { big: 1 }),
  F('firefly', 'Firefly Squid', 1, 'night', 1, 38, [4, 9], 'squid', '#6a7aff', '#aef0ff', { glow: '#8ab8ff' }),

  F('silver', 'Silver Eel', 2, 'net', 0, 6, [40, 110], 'eel', '#c8d8e8', '#7a92aa'),
  F('squid', 'Squid', 2, 'net', 1, 17, [20, 90], 'squid', '#ffb0a0', '#d86a6a'),
  F('moonfish', 'Moonfish', 2, 'net', 2, 65, [60, 200], 'moon', '#ff9a5a', '#d83a4a'),
  F('spider', 'Spider Crab', 2, 'pot', 0, 15, [30, 120], 'crab', '#e89a5a', '#b8643a', { legs: 1.5 }),
  F('king', 'King Crab', 2, 'pot', 1, 45, [50, 180], 'crab', '#c83a4a', '#7a1a2a', { legs: 1.35 }),
  F('gold', 'Golden Crab', 2, 'pot', 2, 150, [15, 40], 'crab', '#ffd23a', '#d8901a', { glow: '#ffd23a' }),
  F('grouper', 'Grouper', 2, 'rod', 0, 25, [60, 220], 'fish', '#9a7a6a', '#5a4238', { tall: 1, spots: '#d8b8a0' }),
  F('sword', 'Swordfish', 2, 'rod', 1, 65, [140, 430], 'fish', '#4a6ad8', '#2a3a8a', { slim: 1, bill: 1, big: 1 }),
  F('shark', 'Night Shark', 2, 'rod', 2, 215, [180, 520], 'shark', '#6a7a92', '#4a5870', { big: 1 }),
  F('angler', 'Anglerfish', 2, 'night', 1, 50, [20, 100], 'angler', '#6a4a7a', '#3a2a4a', { glow: '#fff0a0' }),

  // places on the map (home: which one)
  F('clown', 'Clownfish', 0, 'home', 0, 9, [5, 14], 'fish', '#ff8a2a', '#ffffff', { home: 'reef', stripes: '#ffffff' }),
  F('star', 'Starfish', 0, 'home', 0, 11, [8, 30], 'star', '#ff7a5a', '#c8402a', { home: 'reef' }),
  F('parrot', 'Parrotfish', 0, 'home', 1, 34, [25, 70], 'fish', '#2ac8b8', '#ff6ab0', { home: 'reef', tall: 1 }),
  F('horse', 'Seahorse', 0, 'home', 2, 110, [6, 28], 'horse', '#ffc83a', '#d87a1a', { home: 'reef' }),
  F('kelpfish', 'Kelpfish', 0, 'home', 0, 12, [15, 45], 'fish', '#8aa83a', '#5a6a1a', { home: 'kelp', slim: 1, spots: '#4a5a1a' }),
  F('octo', 'Octopus', 0, 'home', 1, 40, [30, 110], 'octo', '#c85a7a', '#8a2a4a', { home: 'kelp' }),
  F('leopard', 'Leopard Shark', 0, 'home', 2, 145, [80, 190], 'shark', '#c8b48a', '#8a744a', { home: 'kelp', big: 1 }),
  F('moray', 'Moray Eel', 1, 'home', 0, 21, [50, 180], 'eel', '#a8a83a', '#5a5a1a', { home: 'wreck' }),
  F('ghostocto', 'Ghost Octopus', 1, 'home', 1, 60, [20, 90], 'octo', '#d8e8ff', '#9ab0d8', { home: 'wreck', glow: '#c8dcff' }),
  F('chest', 'Treasure Crab', 1, 'home', 2, 225, [20, 50], 'crab', '#e8b83a', '#8a5a1a', { home: 'wreck', glow: '#ffd23a' }),
  F('ventcrab', 'Vent Crab', 2, 'home', 0, 21, [6, 20], 'crab', '#f0f0e0', '#c8b8a0', { home: 'vents' }),
  F('fireeel', 'Fire Eel', 2, 'home', 1, 50, [40, 120], 'eel', '#ff6a2a', '#a81a0a', { home: 'vents', glow: '#ff8a3a' }),
  F('lavasquid', 'Lava Squid', 2, 'home', 2, 170, [50, 160], 'squid', '#ff4a2a', '#5a0a0a', { home: 'vents', glow: '#ff7a2a' }),
  F('icecod', 'Ice Cod', 2, 'home', 0, 22, [30, 90], 'fish', '#c8e8f8', '#7ab0d0', { home: 'ice' }),
  F('snowcrab', 'Snow Crab', 2, 'home', 1, 50, [30, 100], 'crab', '#f0f8ff', '#a8c8e0', { home: 'ice', legs: 1.4 }),
  F('narwhal', 'Narwhal', 2, 'home', 2, 210, [300, 520], 'shark', '#a8b8d0', '#7a8aa8', { home: 'ice', big: 1, tusk: 1 }),
  // the travelling schools
  F('flying', 'Flying Fish', 0, 'school', 1, 14, [15, 45], 'fish', '#5a9af0', '#c8e0ff', { slim: 1, wings: 1 }),
  F('sardine', 'Rainbow Sardine', 0, 'school', 1, 16, [10, 26], 'fish', '#ff9ad8', '#8a6aff', { slim: 1, stripes: '#6affd8' }),
  F('ray', 'Manta Ray', 1, 'school', 1, 38, [150, 550], 'ray', '#3a4a6a', '#1a2a42', { big: 1 }),
  F('barracuda', 'Barracuda', 1, 'school', 1, 35, [60, 180], 'fish', '#b8c8d0', '#5a7080', { slim: 1, stripes: '#4a5a6a' }),
  F('marlin', 'Blue Marlin', 2, 'school', 1, 45, [200, 480], 'fish', '#2a6ae8', '#1a2a7a', { slim: 1, bill: 1, big: 1 }),
  F('oarfish', 'Oarfish', 2, 'school', 1, 50, [300, 900], 'eel', '#e8eef8', '#e83a4a', { mane: '#e83a4a' }),

  F('koi', 'Golden Koi', 0, 'legend', 3, 1500, [40, 90], 'fish', '#ffd23a', '#ff8a1a', { spots: '#ff5a1a', glow: '#ffd23a' }),
  F('whiskers', 'Old Whiskers', 1, 'legend', 3, 2500, [220, 400], 'fish', '#5a6a5a', '#2a3a32', { whiskers: 1, big: 1, glow: '#9affc8' }),
  F('giant', 'Giant Squid', 2, 'legend', 3, 4000, [600, 1300], 'squid', '#d84a5a', '#8a1a3a', { big: 1, glow: '#ff7a8a' }),
];
export const BY_ID = Object.fromEntries(CATCH.map(f => [f.id, f]));
export const RARITY = [{ name: 'Common', col: '#d8e6f2' }, { name: 'Uncommon', col: '#7aff8a' }, { name: 'Rare', col: '#6ab8ff' }, { name: 'Legend', col: '#ffd23a' }];
const ODDS = [100, 22, 4], LEGEND = 1 / 400, NIGHT = 0.2, HOME = 0.4;

/* ---------- the saved harbor ---------- */
const KEY = 'fyb-max-fun-harbor-v1';
const plain = v => v !== null && typeof v === 'object' && !Array.isArray(v), has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const n0 = (v, hi) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(hi, Math.max(0, v)) : 0), i0 = (v, hi) => Math.floor(n0(v, hi));
export const dock = { on: {}, xp: 0, caught: 0, rec: {}, count: {}, earned: 0, hauls: 0, skip: 0, store: {}, orders: { day: '', list: [], swap: 1, chest: false }, smoke: [], trip: null, cargo: '', tank: 0, hot: {}, drift: [], driftAt: 0, treasure: null, week: { id: '', best: 0, won: 0 }, seen: 1 };
function load() {
  let s = null; try { s = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch {}
  if (!plain(s) || !plain(s.on)) return false; const D = dock, okId = id => has(BY_ID, id);
  D.xp = n0(s.xp, 1e8); D.caught = i0(s.caught, 1e9); D.earned = i0(s.earned, 1e12); D.hauls = i0(s.hauls, 1e9); D.skip = n0(s.skip, 1e12); D.tank = n0(s.tank, 1e14); D.driftAt = n0(s.driftAt, 1e14); D.seen = Math.max(1, i0(s.seen, 999));
  for (const id in BY_ID) { if (plain(s.rec) && n0(s.rec[id], 1e4)) D.rec[id] = n0(s.rec[id], 1e4); if (plain(s.count) && n0(s.count[id], 1e9)) D.count[id] = i0(s.count[id], 1e9); if (plain(s.store) && plain(s.store[id]) && n0(s.store[id].n, 1e5)) D.store[id] = { n: i0(s.store[id].n, 1e5), v: n0(s.store[id].v, 1e9) }; }
  for (let c = 0; c < COLS; c++) for (let r = 0; r < ROWS; r++) { const q = s.on[c + ',' + r]; if (plain(q) && has(KIT, q.k)) D.on[c + ',' + r] = { k: q.k, lv: Math.max(1, Math.min(MAX_LV, i0(q.lv, 9) || 1)), last: n0(q.last, 1e14), since: n0(q.since, 1e14), got: Array.isArray(q.got) ? q.got.filter(x => Array.isArray(x) && okId(x[0])).slice(0, 80).map(x => [x[0], n0(x[1], 1e4)]) : [] }; }
  const o = s.orders; if (plain(o) && Array.isArray(o.list)) D.orders = { day: String(o.day).slice(0, 12), swap: i0(o.swap, 1), chest: o.chest === true, list: o.list.filter(q => plain(q) && plain(q.need) && Object.keys(q.need).every(okId)).slice(0, 3).map(q => ({ who: WHO.includes(q.who) ? q.who : WHO[0], need: Object.fromEntries(Object.entries(q.need).map(([k, v]) => [k, Math.max(1, i0(v, 99))])), pay: i0(q.pay, 1e6), xp: i0(q.xp, 500), done: q.done === true })) };
  if (plain(s.hot)) for (const id in s.hot) if (okId(id)) D.hot[id] = Math.max(1, n0(s.hot[id], 3));
  if (Array.isArray(s.smoke)) D.smoke = s.smoke.filter(q => plain(q) && okId(q.id)).slice(0, 2).map(q => ({ id: q.id, n: i0(q.n, 20), v: n0(q.v, 1e7), at: n0(q.at, 1e14) }));
  if (plain(s.trip) && TRIPS[i0(s.trip.k, 9)]) D.trip = { k: i0(s.trip.k, 2), at: n0(s.trip.at, 1e14), pow: n0(s.trip.pow, 1e7), blocks: s.trip.blocks === true };
  D.cargo = String(s.cargo || '').slice(0, 12);
  if (Array.isArray(s.drift)) D.drift = s.drift.filter(plain).slice(0, 6).map(q => ({ c: n0(q.c, COLS - 1), r: n0(q.r, ROWS - 1), k: q.k === 'bottle' ? 'bottle' : 'crate' }));
  if (plain(s.treasure)) D.treasure = { c: i0(s.treasure.c, COLS - 1), r: i0(s.treasure.r, ROWS - 1), at: n0(s.treasure.at, 1e14) };
  if (plain(s.week)) D.week = { id: String(s.week.id).slice(0, 12), best: n0(s.week.best, 1e4), won: i0(s.week.won, 3) };
  return true;
}
export function saveDock() { try { localStorage.setItem(KEY, JSON.stringify(dock)); } catch {} }
export const clock = () => Date.now() + dock.skip; // (skip: the test menu's 'skip ahead' buttons)
const dayOf = t => { const d = new Date(t); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
const weekOf = t => { const d = new Date(t); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return dayOf(d.getTime()); };
export const at = (c, r) => dock.on[c + ',' + r];
const beside = (c, r) => [[c + 1, r], [c - 1, r], [c, r + 1], [c, r - 1]], pos = k => k.split(',').map(Number);
export const zoneOpen = z => level() >= ZONES[z].lv;
const lastCol = () => (zoneOpen(2) ? COLS : zoneOpen(1) ? 17 : 8);

/* ---------- what's going on: weather, the school, prices ---------- */
export const weather = (t = clock()) => { const d = new Date(t), y = new Date(t); y.setDate(y.getDate() - 1); const p = x => Math.floor(seeded('sky ' + dayOf(x.getTime()))() * WEATHER.length); let k = p(d); if (k === p(y)) k = (k + 1) % WEATHER.length; return WEATHER[k]; }; // (never the same two days running)
const slotOf = t => { const d = new Date(t); return dayOf(t) + ' ' + Math.floor(d.getHours() / 6); };
export const slotEnds = (t = clock()) => { const d = new Date(t); d.setHours(Math.floor(d.getHours() / 6) * 6 + 6, 0, 0, 0); return d.getTime(); };
let schoolKept = { key: '', v: null };
export function school(t = clock()) { // where the travelling fish are: a new spot every 6 hours
  if (level() < 3) return null; const key = slotOf(t) + '|' + lastCol(); if (schoolKept.key === key) return schoolKept.v;
  const R = seeded('school ' + slotOf(t)), max = lastCol(), z = Math.floor(R() * (max > 17 ? 3 : max > 8 ? 2 : 1)), lo = Math.max(3, ZONES[z].from + 1), hi = (ZONES[z + 1]?.from || COLS) - 2, L = CATCH.filter(f => f.kit === 'school' && f.z === z);
  const v = { c: lo + Math.floor(R() * (hi - lo + 1)), r: 2 + Math.floor(R() * (ROWS - 4)), id: L[Math.floor(R() * L.length)].id }; schoolKept = { key, v }; return v;
}
export const inSchool = (c, r, t = clock()) => { const s = school(t); return !!s && Math.max(Math.abs(c - s.c), Math.abs(r - s.r)) <= SCHOOL_R; };
export const prices = () => dock.hot; // three kinds sell for more today
function newPrices(now) { const L = [...new Set(['minnow', 'perch', 'bluegill', 'shorecrab', 'crayfish', ...Object.keys(dock.count)])].sort(), R = seeded('market ' + dayOf(now)); dock.hot = {}; for (const m of [2, 1.6, 1.3]) { const left = L.filter(id => !dock.hot[id] && BY_ID[id].r < 3); dock.hot[left[Math.floor(R() * left.length)]] = m; } }

/* ---------- catching ---------- */
export const isGear = q => !!KIT[q?.k]?.every;
export function lit(c, r) { for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if ((a || b) && at(c + a, r + b)?.k === 'lantern') return true; return false; }
export const minutes = (c, r, q = at(c, r), t = clock()) => KIT[q.k].every / LV_SPEED[q.lv - 1] / (lit(c, r) ? GLOW : 1) / (weather(t).kit[q.k] || 1) / (inSchool(c, r, t) ? SCHOOL : 1);
export const holds = (c, r, q = at(c, r)) => Math.min(70, Math.round(HOURS * 60 / (KIT[q.k].every / LV_SPEED[q.lv - 1])));
export const isFull = (c, r) => at(c, r).got.length >= holds(c, r);
const pick = L => { let t = Math.random() * L.reduce((s, x) => s + ODDS[x.r], 0); return L.find(x => (t -= ODDS[x.r]) <= 0) || L[0]; };
function roll(q, c, r, t) {
  const z = zoneOf(c), pl = placeAt(c, r); let f;
  if (Math.random() < LEGEND * (q.k === 'rod' ? 3 : 0.6)) f = CATCH.find(x => x.kit === 'legend' && x.z === z);
  else if (inSchool(c, r, t) && Math.random() < 0.5) f = BY_ID[school(t).id];
  else if (pl && Math.random() < HOME) f = pick(CATCH.filter(x => x.home === pl.id));
  else if ((lit(c, r) || weather(t).night) && Math.random() < NIGHT) f = CATCH.find(x => x.kit === 'night' && x.z === z);
  else { const k = q.k === 'trawler' ? (Math.random() < 0.75 ? 'net' : 'rod') : q.k; f = pick(CATCH.filter(x => x.kit === k && x.z === z)); }
  return [f.id, size(f)];
}
function size(f) { const u = (Math.random() + Math.random() + Math.random()) / 3, big = Math.random() < 0.06 ? 1 - Math.random() * 0.15 : u; return Math.round((f.cm[0] + (f.cm[1] - f.cm[0]) * big) * 10) / 10; } // (mostly middling, now and then a whopper)
// bring everything up to date. Cheap: call it any time.
export function tick() {
  const now = clock(); let more = false;
  for (const [k, q] of Object.entries(dock.on)) {
    if (!isGear(q)) continue; const [c, r] = pos(k), cap = holds(c, r, q);
    if (!q.last || q.last > now) { q.last = now; more = true; continue; } // (new, or the clock went backwards)
    while (q.got.length < cap) { const ms = minutes(c, r, q, q.last) * 6e4; if (now - q.last < ms) break; q.last += ms; q.got.push(roll(q, c, r, q.last)); more = true; }
    if (q.got.length >= cap) q.last = now; // (full: no time is saved up)
  }
  // things drifting in
  if (!dock.driftAt || dock.driftAt > now) { dock.driftAt = now; more = true; }
  while (now - dock.driftAt >= 1.5 * H / (weather(dock.driftAt).drift || 1)) { dock.driftAt += 1.5 * H / (weather(dock.driftAt).drift || 1); if (dock.drift.length < 5) dock.drift.push({ c: 1.5 + Math.random() * (lastCol() - 3), r: 1 + Math.random() * (ROWS - 3), k: level() >= 3 && !dock.treasure && !dock.drift.some(q => q.k === 'bottle') && Math.random() < 0.4 ? 'bottle' : 'crate' }); more = true; }
  if (dock.orders.day !== dayOf(now)) { newOrders(now); newPrices(now); more = true; }
  if (dock.week.id !== weekOf(now)) { dock.week = { id: weekOf(now), best: 0, won: 0 }; more = true; }
  if (more) saveDock();
}
export const waiting = () => Object.values(dock.on).reduce((n, q) => n + (q.got?.length || 0), 0);
export const priceOf = (f, cm) => Math.max(1, Math.round(f.v * (0.7 + 0.6 * (cm - f.cm[0]) / (f.cm[1] - f.cm[0]))));

/* ---------- the store, selling ---------- */
export const room = () => 100 + 50 * level();
export const stored = () => Object.values(dock.store).reduce((n, q) => n + q.n, 0);
function gold(n) { save.coins += n; persist(); dock.earned += n; }
export function xp(n) { const a = level(); dock.xp += n; return level() > a; }
// empty one net, pot, rod or trawler into the store
export function haul(c, r) {
  const q = at(c, r); if (!q?.got?.length) return stow([]); if (isFull(c, r)) q.last = clock();
  const L = q.got; q.got = []; return stow(L);
}
// what you catch by hand on the Fishing River sells for 3 times as much
export const RIVER = 3;
export function receive(catchMap) { const L = []; for (const [k, n] of Object.entries(catchMap)) { const f = BY_ID[k === 'swordfish' ? 'sword' : k]; if (f) for (let i = 0; i < Math.min(n || 0, 2000); i++) L.push([f.id, size(f)]); } return stow(L, RIVER); }
// put fish in the store (what doesn't fit is sold on the spot), and note new kinds, records and the weekly contest
function stow(L, times = 1) {
  const out = { fish: [], over: 0, fresh: [], record: [], week: 0, xp: 0 }; if (!L.length) return out; const wk = weekFish(); let space = room() - stored();
  for (const [id, cm] of L) {
    const f = BY_ID[id], p = priceOf(f, cm) * times; out.fish.push({ f, cm, p }); out.xp += [0.2, 0.5, 2, 15][f.r]; if (space-- > 0) { const s = dock.store[id] || (dock.store[id] = { n: 0, v: 0 }); s.n++; s.v += p; } else out.over += p;
    if (!dock.count[id]) { out.fresh.push(id); out.xp += 8; } else if (cm > dock.rec[id]) { const o = out.record.find(x => x.id === id); if (o) o.cm = cm; else out.record.push({ id, cm }); }
    dock.count[id] = (dock.count[id] || 0) + 1; dock.rec[id] = Math.max(dock.rec[id] || 0, cm);
    if (wk && id === wk.id && cm > dock.week.best) dock.week.best = cm;
  }
  if (wk) { const done = PRIZES.filter(p => dock.week.best >= sizeFor(wk, p.at)).length; while (dock.week.won < done) out.week += contestPay(dock.week.won++); }
  dock.caught += L.length; if (out.over + out.week) gold(out.over + out.week); xp(out.xp); saveDock(); return out;
}
const wanted = () => { const w = {}; for (const o of dock.orders.list) if (!o.done) for (const [id, n] of Object.entries(o.need)) w[id] = (w[id] || 0) + n; return w; };
// what selling would pay (keep: leave enough for the open orders)
export function quote(keep = true) { const P = prices(), W = keep && level() >= 2 ? wanted() : {}; let g = 0, n = 0; for (const [id, s] of Object.entries(dock.store)) { const k = Math.max(0, s.n - (W[id] || 0)); g += s.v / s.n * k * (P[id] || 1); n += k; } return { gold: Math.round(g), n }; }
const take = (id, n) => { const s = dock.store[id], v = s.v / s.n * n; s.n -= n; s.v -= v; if (s.n <= 0) delete dock.store[id]; return v; };
export function sellAll() { const q = quote(), W = level() >= 2 ? wanted() : {}; for (const id of Object.keys(dock.store)) { const k = Math.max(0, dock.store[id].n - (W[id] || 0)); if (k) take(id, k); } gold(q.gold); saveDock(); return q; }
export function sell(id) { const s = dock.store[id]; if (!s) return 0; const g = Math.round(s.v * (prices()[id] || 1)); take(id, s.n); gold(g); saveDock(); return g; }

/* ---------- orders ---------- */
export const WHO = ['Mrs. Pickle', 'The soup kitchen', 'Captain Crumb', 'The fancy restaurant', 'A very hungry cat', 'The mayor', 'Two suspicious penguins', 'Grandpa Gus', 'The school cook', 'A lost pirate', 'The sushi chef', 'The lighthouse keeper'];
function newOrder(R, used) {
  const zmax = zoneOpen(2) ? 2 : zoneOpen(1) ? 1 : 0, L = CATCH.filter(f => f.r < 3 && f.z <= zmax && (f.kit === 'net' || f.kit === 'pot' || dock.count[f.id]) && f.kit !== 'school' && (f.r < 2 || dock.count[f.id]) && (f.r < 1 || level() >= 2) && (f.z === 0 || dock.count[f.id]));
  const need = {}, kinds = R() < 0.55 ? 2 : 1; let pay = 0, pts = 6; for (let i = 0; i < kinds; i++) { const f = pick2(L.filter(x => !need[x.id]), R), n = f.r === 2 ? 1 : f.r === 1 ? 2 + Math.floor(R() * 2) : 4 + Math.floor(R() * (3 + Math.min(6, level()))); need[f.id] = n; pay += f.v * n * 3; pts += 5 + f.r * 6 + f.z * 3; }
  const who = WHO.filter(w => !used.includes(w)); return { who: who[Math.floor(R() * who.length)], need, pay: Math.round(pay / 10) * 10 + 60, xp: pts, done: false };
}
const pick2 = (L, R) => { const W = [10, 6, 2]; let t = R() * L.reduce((s, x) => s + W[x.r], 0); return L.find(x => (t -= W[x.r]) <= 0) || L[0]; };
function newOrders(now) { const R = seeded('orders ' + dayOf(now) + dock.hauls), list = []; for (let i = 0; i < 3; i++) list.push(newOrder(R, list.map(o => o.who))); dock.orders = { day: dayOf(now), list, swap: 1, chest: false }; }
export const canFill = o => !o.done && Object.entries(o.need).every(([id, n]) => (dock.store[id]?.n || 0) >= n);
export function fill(i) { const o = dock.orders.list[i]; if (!o || !canFill(o)) return null; for (const [id, n] of Object.entries(o.need)) take(id, n); o.done = true; gold(o.pay); xp(o.xp); saveDock(); return o; }
export function swap(i) { if (!dock.orders.swap || dock.orders.list[i]?.done) return false; dock.orders.swap--; dock.orders.list[i] = newOrder(Math.random, dock.orders.list.map(o => o.who)); saveDock(); return true; }
// blocks you find: a handful, and only from packs you've opened up by sailing the river (tier: the best pack they can come from)
const packAt = tier => { const L = PACKS.filter(p => !p.plus && packOpen(p)); return L[Math.max(0, Math.min(L.length - 1, tier))]; };
function giveBlocks(n, tier) {
  const W = Object.entries(packAt(tier).weights), sum = W.reduce((a, [, w]) => a + w, 0), got = {};
  for (let i = 0; i < n; i++) { let x = Math.random() * sum, t = (W.find(([, w]) => (x -= w) <= 0) || W[0])[0]; if (SHINY[t] && Math.random() < SHINY_CHANCE) t = SHINY[t]; got[t] = (got[t] || 0) + 1; }
  for (const t in got) addParts(t, got[t]); persist(); return got;
}
export const blockNames = got => Object.entries(got).map(([t, n]) => `${n} ${PARTS[t].name.toLowerCase()}`).join(', ');
export const chestReady = () => !dock.orders.chest && dock.orders.list.length > 0 && dock.orders.list.every(o => o.done);
export function openChest() { if (!chestReady()) return null; dock.orders.chest = true; const g = 100 + 60 * level(), got = giveBlocks(2, Math.floor(level() / 4)); gold(g); xp(20); saveDock(); return { gold: g, got }; }

/* ---------- gifts for reaching a level: fishing looks for your boat, and the fish pets ---------- */
export const GIFTS = { 3: 'schoolwake', 4: 'fp_puffer', 5: 'fishbone', 6: 'seaweed', 7: 'jumpwake', 8: 'fp_sword', 9: 'anchorf', 10: 'scales', 11: 'harborf', 12: 'lanternf', 14: 'koiwake', 15: 'fp_koi', 17: 'shimmerscale' };
const PET = { fp_puffer: 'Puffer', fp_sword: 'Swordfish', fp_koi: 'Golden Koi' }, cosName = id => { for (const k in COSMETICS) if (COSMETICS[k][id]) return COSMETICS[k][id].name; return id; };
export const giftName = id => (PET[id] ? `🐠 ${PET[id]}, a fishing buddy` : `🎨 ${cosName(id)}`);
export function takeGifts() { // everything up to your level that you don't have yet
  const out = []; for (const [l, id] of Object.entries(GIFTS)) { if (+l > level()) continue; const L = PET[id] ? meta.fish.pets : meta.cos.owned; if (L.includes(id)) continue; L.push(id); if (PET[id] && !meta.fish.pet) meta.fish.pet = id; out.push(id); }
  if (out.length) saveMeta(); return out;
}

/* ---------- the smokehouse: 10 of a kind, 2 hours, worth half as much again ---------- */
export const SMOKE = { n: 10, hours: 2, x: 1.5 };
export const smokers = () => (level() >= 8 ? 2 : level() >= 4 ? 1 : 0);
export function smoke(id) { const s = dock.store[id]; if (!s || dock.smoke.length >= smokers()) return false; const n = Math.min(SMOKE.n, s.n), v = take(id, n); dock.smoke.push({ id, n, v, at: clock() + SMOKE.hours * H }); saveDock(); return true; }
export const smoked = () => dock.smoke.filter(q => q.at <= clock());
export function takeSmoked() { const L = smoked(), g = Math.round(L.reduce((s, q) => s + q.v * SMOKE.x, 0)); if (!L.length) return 0; dock.smoke = dock.smoke.filter(q => !L.includes(q)); gold(g); xp(5 * L.length); saveDock(); return g; }

/* ---------- voyages: your own boat, for gold and blocks ----------
   This took over from the idle boat. The gold goes by your best river run (or your boat's health, if that's more), so
   sailing well on the river makes the harbor pay better. The first voyage of each day also brings a few blocks. */
export const TRIPS = [{ name: 'Round the bay', hours: 1, x: 1, pack: 0, n: 2 }, { name: 'The far islands', hours: 4, x: 3.2, pack: 1, n: 3 }, { name: 'Across the ocean', hours: 10, x: 6.5, pack: 2, n: 5 }];
const SHARE = 0.35; // of the hourly rate your best river run sets (idle.js)
export const blocksToday = () => dock.cargo !== dayOf(clock());
export const power = () => { const L = [...attached(save.design)]; return L.length ? Math.round(boatStats(L).hp) : 0; };
export const grade = p => (p >= 12000 ? 3 : p >= 4000 ? 2 : p >= 900 ? 1 : 0); // which block packs it brings
export const tripPay = (k, p = power()) => Math.round(TRIPS[k].x * Math.max(60 + Math.sqrt(p) * 9, SHARE * riverRate()) / 10) * 10;
export const packName = (k, p = power()) => packAt(TRIPS[k].pack + grade(p) - 1).name;
export function sail(k) { if (dock.trip || level() < 5 || !power()) return false; dock.trip = { k, at: clock() + TRIPS[k].hours * H, pow: power(), blocks: blocksToday() }; dock.cargo = dayOf(clock()); saveDock(); return true; }
export const tripBack = () => !!dock.trip && dock.trip.at <= clock();
export function welcome() { if (!tripBack()) return null; const { k, pow, blocks } = dock.trip; dock.trip = null; const g = tripPay(k, pow), got = blocks ? giveBlocks(TRIPS[k].n, TRIPS[k].pack + grade(pow) - 1) : null; gold(g); xp([6, 18, 35][k]); saveDock(); return { name: TRIPS[k].name, gold: g, got }; }

/* ---------- the aquarium: every kind you've caught brings in visitors ---------- */
export const tankRate = () => Object.keys(dock.count).reduce((s, id) => { const f = BY_ID[id]; return s + (1 + f.r) * (f.z + 1) * 0.5; }, 0);
export function tankGold() { if (level() < 6) return 0; if (!dock.tank || dock.tank > clock()) dock.tank = clock(); return Math.floor(Math.min(10, (clock() - dock.tank) / H) * tankRate()); }
export function takeTank() { const g = tankGold(); if (g < 1) return 0; dock.tank = clock(); gold(g); saveDock(); return g; }

/* ---------- the week's big fish ---------- */
export const PRIZES = [{ name: 'Bronze', at: 0.5 }, { name: 'Silver', at: 0.7 }, { name: 'Gold', at: 0.88 }];
export const contestPay = i => [250, 600, 1500][i] * Math.min(3, Math.ceil(level() / 4));
export const sizeFor = (f, k) => Math.round((f.cm[0] + (f.cm[1] - f.cm[0]) * k) * 10) / 10;
export const weekFish = () => { const R = seeded('week ' + weekOf(clock())), L = CATCH.filter(f => f.kit === 'net' || f.kit === 'pot' || f.kit === 'rod').filter(f => f.r < 2 && f.z === 0); return L[Math.floor(R() * L.length)]; };

/* ---------- drifting things and buried treasure ---------- */
export const DIG = 2; // hours a trawler has to work the spot
export function grab(i) {
  const q = dock.drift[i]; if (!q) return null; dock.drift.splice(i, 1); xp(3); let out;
  if (q.k === 'bottle' && !dock.treasure) { const max = lastCol(); let c, r, n = 0; do { c = 2 + Math.floor(Math.random() * (max - 3)); r = 1 + Math.floor(Math.random() * (ROWS - 2)); } while (at(c, r)?.k === 'plank' && n++ < 40); dock.treasure = { c, r, at: clock() }; out = { map: true }; }
  else { const g = Math.round((25 + Math.random() * 35) * (1 + level() / 4) / 5) * 5; gold(g); out = { gold: g }; }
  saveDock(); return out;
}
export const digger = () => { const t = dock.treasure; if (!t) return null; for (const [k, q] of Object.entries(dock.on)) if (q.k === 'trawler') { const [c, r] = pos(k); if (Math.max(Math.abs(c - t.c), Math.abs(r - t.r)) <= 1) return q; } return null; };
export const digLeft = () => { const t = dock.treasure, q = digger(); return q ? Math.max(0, Math.max(t.at, q.since || 0) + DIG * H - clock()) : Infinity; };
export function dig() { if (digLeft() > 0) return null; dock.treasure = null; const g = 200 + 70 * level(), got = giveBlocks(3, Math.floor(level() / 4)); gold(g); xp(30); saveDock(); return { gold: g, got }; }

/* ---------- building ---------- */
const owned = k => Object.values(dock.on).filter(q => q.k === k).length;
export const count = owned;
const round = n => (n < 200 ? Math.round(n / 5) * 5 : n < 5000 ? Math.round(n / 50) * 50 : Math.round(n / 500) * 500);
export const costOf = (k, c) => (k === 'trawler' ? round(KIT.trawler.cost * 4 ** owned(k)) : round(KIT[k].cost * ZONES[zoneOf(c)].x ** (k === 'plank' ? 0.45 : 1) * (k === 'plank' ? 1.012 : 1.08) ** Math.max(0, owned(k) - (k === 'plank' ? 3 : 1))));
export const upCost = (c, q) => round((q.k === 'trawler' ? 900 : KIT[q.k].cost * ZONES[zoneOf(c)].x) * [2, 5, 12][q.lv - 1]);
export const known = k => level() >= KIT[k].lv;
export function canPlace(k, c, r) {
  if (!known(k) || c < 0 || r < 0 || c >= COLS || r >= ROWS || at(c, r) || !zoneOpen(zoneOf(c))) return false; if (k === 'trawler') return true;
  return (k === 'plank' && c === 0) || beside(c, r).some(([a, b]) => at(a, b)?.k === 'plank');
}
// how many nets, pots and rods you can run: more with every level (trawlers and lanterns don't count)
export const gearMax = (lv = level()) => Math.min(18, 5 + lv);
export const gearCount = () => owned('net') + owned('pot') + owned('rod');
export const maxed = k => (k === 'trawler' ? owned(k) >= trawlersAllowed(level()) : !!KIT[k].every && gearCount() >= gearMax());
export function buy(k, c, r) {
  if (!canPlace(k, c, r) || maxed(k)) return false; const p = costOf(k, c); if (save.coins < p) return false;
  save.coins -= p; persist(); tick(); dock.on[c + ',' + r] = { k, lv: 1, last: clock(), since: clock(), got: [] }; saveDock(); return true;
}
export function upgrade(c, r) {
  const q = at(c, r); if (!isGear(q) || q.lv >= MAX_LV) return false; const p = upCost(c, q); if (save.coins < p) return false;
  tick(); save.coins -= p; persist(); q.lv++; saveDock(); return true;
}
// everything must still hang together without the square at c,r
function holdsWithout(c, r) {
  const pl = new Set(Object.keys(dock.on).filter(k => dock.on[k].k === 'plank' && k !== c + ',' + r)), seen = new Set(), todo = [...pl].filter(k => k.startsWith('0,'));
  while (todo.length) { const k = todo.pop(); if (seen.has(k)) continue; seen.add(k); for (const [a, b] of beside(...pos(k))) if (pl.has(a + ',' + b)) todo.push(a + ',' + b); }
  return seen.size === pl.size && Object.entries(dock.on).every(([k, q]) => q.k === 'plank' || q.k === 'trawler' || beside(...pos(k)).some(([a, b]) => seen.has(a + ',' + b)));
}
export const canLift = (c, r) => at(c, r)?.k !== 'plank' || holdsWithout(c, r);
export const refundOf = (c, r) => { const q = at(c, r); delete dock.on[c + ',' + r]; const p = costOf(q.k, c); dock.on[c + ',' + r] = q; return Math.round(p * 0.6); };
export function remove(c, r) { if (!canLift(c, r)) return 0; const g = refundOf(c, r); haul(c, r); delete dock.on[c + ',' + r]; save.coins += g; persist(); saveDock(); return g; }
// Undo: the same thing back in the same place (upgrades too), for the gold you got
export function putBack(c, r, q, g) { if (save.coins < g || !canPlace(q.k, c, r)) return false; save.coins -= g; persist(); dock.on[c + ',' + r] = { ...q, last: clock(), since: clock(), got: [] }; saveDock(); return true; }
// moving is free. Nets, pots, rods and lanterns can't go to water that costs more; trawlers go anywhere that's open
export function canMove(a, b, c, r) { const q = at(a, b); if (!q || q.k === 'plank') return false; delete dock.on[a + ',' + b]; const y = canPlace(q.k, c, r) && (q.k === 'trawler' || zoneOf(c) <= zoneOf(a)); dock.on[a + ',' + b] = q; return y; }
export function move(a, b, c, r) { if (!canMove(a, b, c, r)) return false; tick(); const q = at(a, b); delete dock.on[a + ',' + b]; q.since = clock(); dock.on[c + ',' + r] = q; saveDock(); return true; }

if (!load()) { // a new harbor: a short dock, a net and a crab pot that have been busy all morning, and something floating by
  const now = Date.now(), old = now - 5.6 * H, P = { k: 'plank', lv: 1, last: 0, since: 0, got: [] };
  Object.assign(dock.on, { '0,8': { ...P }, '1,8': { ...P }, '2,8': { ...P }, '2,7': { k: 'net', lv: 1, last: old, since: old, got: [] }, '1,9': { k: 'pot', lv: 1, last: old, since: old, got: [] } }); dock.driftAt = now; dock.drift = [{ c: 4.6, r: 9.4, k: 'crate' }, { c: 5.8, r: 6.6, k: 'crate' }];
}
// anything worth coming back for (the dot on the Fishing tab)
export function news() {
  tick(); const L = level(), out = {}; out.haul = Object.entries(dock.on).some(([k, q]) => isGear(q) && isFull(...pos(k))); out.orders = L >= 2 && (dock.orders.list.some(canFill) || chestReady()); out.smoke = smoked().length > 0 || (L >= 4 && dock.smoke.length < smokers() && Object.values(dock.store).some(q => q.n >= SMOKE.n));
  out.trip = L >= 5 && (tripBack() || (!dock.trip && power() > 0)); out.tank = L >= 6 && tankGold() >= tankRate() * 4; out.dig = digLeft() <= 0; return out;
}
export const anyNews = () => { const n = news(); return n.haul || n.orders || n.dig || (level() >= 5 && tripBack()) || smoked().length > 0; };
