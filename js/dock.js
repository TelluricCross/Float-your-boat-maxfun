// 🐟 The creatures of the Fishing River and of the two fishing games that came before the Deep Sea Diner, and what happens to
// those games' saves: the harbor (10.3 to 10.5) and the fishing boat (11.0) are turned into gold, once.
import { save, persist } from './save.js';
import { rate as riverRate } from './idle.js';
import { meta, saveMeta, COSMETICS } from './meta.js';

// r: 0 common, 1 uncommon, 2 rare, 3 legend. cm: smallest and biggest. v: gold for an average one. 
// kit, home: how and where it was caught in the harbor.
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
export const priceOf = (f, cm) => Math.max(1, Math.round(f.v * (0.7 + 0.6 * (cm - f.cm[0]) / (f.cm[1] - f.cm[0]))));
export function size(f) { const u = (Math.random() + Math.random() + Math.random()) / 3, big = Math.random() < 0.06 ? 1 - Math.random() * 0.15 : u; return Math.round((f.cm[0] + (f.cm[1] - f.cm[0]) * big) * 10) / 10; } // (mostly middling, now and then a whopper)

/* ---------- fishing looks and fish pets (they come out of the diner's prize boxes: diner/game.js) ---------- */
const PET = { fp_puffer: 'Puffer', fp_sword: 'Swordfish', fp_koi: 'Golden Koi' }, cosName = id => { for (const k in COSMETICS) if (COSMETICS[k][id]) return COSMETICS[k][id].name; return id; };
const ownGift = id => (PET[id] ? meta.fish.pets : meta.cos.owned).includes(id);
export const giftName = id => (PET[id] ? `🐠 ${PET[id]}, a fishing buddy` : `🎨 ${cosName(id)}`);
function give(L) { const out = L.filter(id => !ownGift(id)); for (const id of out) { (PET[id] ? meta.fish.pets : meta.cos.owned).push(id); if (PET[id] && !meta.fish.pet) meta.fish.pet = id; } if (out.length) saveMeta(); return out; }

/* ---------- the old harbor ---------- */
const KEY = 'fyb-max-fun-harbor-v1', H = 36e5;
const plain = v => v !== null && typeof v === 'object' && !Array.isArray(v), has = (o, k) => Object.prototype.hasOwnProperty.call(o, k), num = (v, hi) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(hi, Math.max(0, v)) : 0);
let old = null; try { old = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch {} if (!plain(old)) old = null;
const COST = { plank: 25, net: 100, pot: 140, rod: 200, lantern: 220, trawler: 600 }, LEVELS = [0, 20, 90, 260, 520, 900, 1450, 2150, 3100, 4300, 5800, 7600];
const round = n => (n < 200 ? Math.round(n / 5) * 5 : n < 5000 ? Math.round(n / 50) * 50 : Math.round(n / 500) * 500), deep = k => { const c = +k.split(',')[0]; return c >= 17 ? 8 : c >= 8 ? 3 : 1; };
// Turn it all into gold: the full price of everything built and its upgrades, and every fish, smoked or not, voyage and
// aquarium coin that was waiting. Its levels' gifts are handed over too. Returns null if there's nothing to do.
export function closeHarbor() {
  if (!old || old.closed || !plain(old.on)) return null; const n = {}; let gear = 0, fish = 0, lv = 1; const now = Date.now() + num(old.skip, 1e12);
  const L = Object.entries(old.on).filter(([, q]) => plain(q) && has(COST, q.k)).sort((a, b) => deep(a[0]) - deep(b[0]));
  for (const [k, q] of L) { // (each one cost a bit more than the one before)
    const i = n[q.k] = (n[q.k] ?? -1) + 1, x = deep(k), tr = q.k === 'trawler', pl = q.k === 'plank'; gear += tr ? round(600 * 4 ** Math.min(i, 2)) : round(COST[q.k] * x ** (pl ? 0.45 : 1) * (pl ? 1.012 : 1.08) ** Math.max(0, i - (pl ? 3 : 1)));
    for (let l = 1; l < Math.min(4, num(q.lv, 9)); l++) if (!pl && q.k !== 'lantern') gear += round((tr ? 900 : COST[q.k] * x) * [2, 5, 12][l - 1]);
    if (Array.isArray(q.got)) for (const g of q.got.slice(0, 80)) if (Array.isArray(g) && has(BY_ID, g[0])) fish += priceOf(BY_ID[g[0]], num(g[1], 1e4));
  }
  if (plain(old.store)) for (const id in old.store) if (has(BY_ID, id)) fish += num(old.store[id]?.v, 1e7);
  if (Array.isArray(old.smoke)) for (const q of old.smoke.slice(0, 2)) fish += num(q?.v, 1e6) * 1.5;
  for (const xp = num(old.xp, 1e8); lv < LEVELS.length ? xp >= LEVELS[lv] : xp >= LEVELS[11] + (lv - 11) * 2200; lv++);
  if (plain(old.trip)) fish += [1, 3.2, 6.5][Math.floor(num(old.trip.k, 2))] * Math.max(60 + Math.sqrt(num(old.trip.pow, 1e7)) * 9, 0.35 * riverRate());
  if (lv >= 6 && num(old.tank, 1e14)) fish += Math.min(10, Math.max(0, now - old.tank) / H) * Object.keys(plain(old.count) ? old.count : {}).filter(id => has(BY_ID, id)).reduce((s, id) => s + (1 + BY_ID[id].r) * (BY_ID[id].z + 1) * 0.5, 0);
  const gifts = give(Object.entries({ 3: 'schoolwake', 4: 'fp_puffer', 5: 'fishbone', 6: 'seaweed', 7: 'jumpwake', 8: 'fp_sword', 9: 'anchorf', 10: 'scales', 11: 'harborf', 12: 'lanternf', 14: 'koiwake', 15: 'fp_koi', 17: 'shimmerscale' }).filter(([l]) => +l <= lv).map(([, id]) => id));
  const gold = Math.round(gear + fish); old = { closed: true, gold, was: old }; try { localStorage.setItem(KEY, JSON.stringify(old)); } catch {} save.coins += gold; persist(); return { gold, gear, fish: Math.round(fish), gifts, used: L.length > 5 || num(old.was.hauls, 1e9) > 0 };
}

/* ---------- the old fishing boat (11.0) ---------- */
const BOAT = 'fyb-max-fun-fleet-v1', SIZE_COST = [0, 1500, 8000, 30000], GEAR_UP = { net: 500, rod: 500, box: 400, motor: 600, pot: 600, winch: 800, lantern: 700, radar: 1000, pump: 800, harpoon: 1200 };
const TRIP = [300, 500, 800, 1300, 2000, 2800, 4000, 5500]; // for a trip that was still out, by its stage
// The full price of the boat and its gear upgrades, and a good catch for a trip that was still out. What it won you is yours to keep.
export function closeBoat() {
  let b = null; try { b = JSON.parse(localStorage.getItem(BOAT) || 'null'); } catch {} if (!plain(b) || b.closed) return null;
  let gold = 0; for (let i = 1; i <= Math.floor(num(b.size, 3)); i++) gold += SIZE_COST[i]; if (plain(b.lv)) for (const k in GEAR_UP) { const l = num(b.lv[k], 3); if (l >= 2) gold += GEAR_UP[k]; if (l >= 3) gold += GEAR_UP[k] * 5; }
  const trip = plain(b.trip) ? TRIP[Math.floor(num(b.trip.spot, 7))] : 0; gold += trip; try { localStorage.setItem(BOAT, JSON.stringify({ closed: true, gold, was: b })); } catch {} if (gold) { save.coins += gold; persist(); } return { gold, trip, used: gold > 0 || num(b.trips, 1e9) > 0 };
}
