// 🎣 Fishing: the Fishing River (2 runs a day), the Fish Hold, the Harbor Board (fill fish orders for Pearls),
// the Pearl Exchange, Tackle Boxes and fish pets. All of it lives in the Fishing tab (screens/fishing.js);
// the run itself is game/fishrun.js. Saved in meta.fish (meta.js).
import { PARTS, THEMES } from './config.js';
import { FISH_STAGE_ORDER } from './game/fish-stages.js';
import { meta, saveMeta } from './meta.js';
import { save, persist, addParts } from './save.js';
import { COSMETICS } from './meta.js';

/* ---------- the fish ---------- */
// r: rarity 0 common, 1 uncommon, 2 rare, 3 legendary. w: how often it turns up. pv: scrap value (hundredths of a pearl)
// only: the stages it lives in (none = everywhere)
export const RARITY_F = [
  { name: 'Common', col: '#e6f2ff' }, { name: 'Uncommon', col: '#7aff8a' }, { name: 'Rare', col: '#6ab8ff' }, { name: 'Legendary', col: '#ffd23a' },
];
const SEA = ['pirate', 'reef', 'kraken', 'coralking', 'smugglers', 'beachbash', 'atlantis', 'cyclopscove', 'fleecebay', 'sharkfin', 'krakengauntlet', 'viking', 'storm', 'aquatoria'];
const COLD = ['viking', 'arctic', 'glacier', 'aurora', 'emeraldfjord', 'frostfjord', 'mistyfjord', 'pinewood', 'canyon', 'waterfall', 'thundergorge', 'serpentcanyon', 'echocanyon', 'beaverdam', 'glacierwall', 'rainforest'];
export const FISH = [
  { id: 'minnow',    name: 'Minnow',     r: 0, w: 30,  pv: 15,  body: '#c8d4e0', fin: '#8a9aac' },
  { id: 'perch',     name: 'Perch',      r: 0, w: 24,  pv: 15,  body: '#a8c85a', fin: '#e8823a' },
  { id: 'bluegill',  name: 'Bluegill',   r: 0, w: 22,  pv: 15,  body: '#5a8ad0', fin: '#2a4a8a' },
  { id: 'trout',     name: 'Trout',      r: 1, w: 12,  pv: 45,  body: '#c8a088', fin: '#e86a6a' },
  { id: 'catfish',   name: 'Catfish',    r: 1, w: 9,   pv: 45,  body: '#8a7a5a', fin: '#5a4a32' },
  { id: 'salmon',    name: 'Salmon',     r: 2, w: 4.5, pv: 140, body: '#ff8a6a', fin: '#c84a3a', only: COLD },
  { id: 'swordfish', name: 'Swordfish',  r: 2, w: 3,   pv: 140, body: '#4a6ad8', fin: '#2a3a8a', only: SEA },
  { id: 'koi',       name: 'Golden Koi', r: 3, w: 0,   pv: 0,   body: '#ffd23a', fin: '#ff8a1a' },
];
export const FISH_BY_ID = Object.fromEntries(FISH.map(f => [f.id, f]));
export const KOI = { chance: 1 / 700, pity: 0.25 }; // per fish caught; +25% per run without one (so nobody waits much past 15 runs)

// Fish pets: fishing only (regular pets join every other run). They also make rarer fish a little more common.
export const FISH_PETS = {
  fp_puffer: { name: 'Puffer',     job: 'Bonks rocks',                     boost: { 1: 1.05 } },
  fp_sword:  { name: 'Swordfish',  job: 'Pokes enemies',                   boost: { 2: 1.10 } },
  fp_koi:    { name: 'Golden Koi', job: 'Pulls nearby fish toward you',    boost: { 2: 1.15 }, koi: 1.25 },
};

// Which fish a coin spot becomes on this stage (theme), with the fish pet's boost
export function rollFish(theme, petId, koiPity = 0) {
  const P = FISH_PETS[petId], TH = THEMES[theme] || {};
  if (Math.random() < KOI.chance * (1 + KOI.pity * koiPity) * (P?.koi || 1) * (TH.koiX || 1)) return 'koi';
  const ok = f => !f.only || f.only.includes(theme) || (f.only === COLD && TH.cold) || (f.only === SEA && TH.sea); // (each fishing stage says if it's cold or sea water)
  const list = FISH.filter(f => f.w && ok(f));
  const w = list.map(f => f.w * (P?.boost?.[f.r] || 1) * (TH.fishBoost?.[f.id] || 1));
  let x = Math.random() * w.reduce((a, b) => a + b, 0);
  for (let i = 0; i < list.length; i++) { x -= w[i]; if (x <= 0) return list[i].id; }
  return list[0].id;
}

/* ---------- the Fishing River's stages: natural, watery ones (no lava, space, candy or city streets) ---------- */
export const FISH_THEMES = ['pirate', 'viking', 'waterfall', 'otters', 'flowers', 'pandas', 'haunted', 'arctic', 'jungle', 'reef', 'ducks',
  'storm', 'kraken', 'mushroom', 'nile', 'bamboo', 'tulips', 'pinewood', 'canyon', 'glacier', 'aurora', 'bayou', 'coralking', 'crystal',
  'swamp', 'smugglers', 'beachbash', 'rainforest', 'thundergorge', 'emeraldfjord', 'frostfjord', 'mistyfjord', 'serpentcanyon', 'echocanyon',
  'enchantedlake', 'picnicpond', 'oasis', 'samurai', 'atlantis', 'cyclopscove', 'fleecebay', 'lanternfest', 'glowregatta'];
export const FISH_HARD = ['sharkfin', 'krakengauntlet', 'beaverdam', 'glacierwall', 'boulderbarrage', 'banshee'];
export function fishThemes() { return [...FISH_STAGE_ORDER]; } // the Fishing River's own 10 stages, always in this order (game/fish-stages.js)

/* ---------- dates ---------- */
const pad = n => String(n).padStart(2, '0');
const dayKey = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
export const today = () => dayKey(new Date());
// the Fish Hold is cleared at midnight on Sunday night: the "week" is named by its Monday
export function weekKey(d = new Date()) { const m = new Date(d); m.setHours(0, 0, 0, 0); m.setDate(m.getDate() - ((m.getDay() + 6) % 7)); return dayKey(m); }
export function nextClear(d = new Date()) { const m = new Date(weekKey(d) + 'T00:00:00'); m.setDate(m.getDate() + 7); return m; }
// the legendary order comes back on Monday and Thursday
function nextLegendary(after) { const d = new Date(after); d.setHours(0, 0, 0, 0); do d.setDate(d.getDate() + 1); while (d.getDay() !== 1 && d.getDay() !== 4); return d.getTime(); }

/* ---------- state ---------- */
export const FISH_RUNS = 2; // free Fishing River runs a day
const F = () => {
  const f = meta.fish;
  if (f.day !== today()) { f.day = today(); f.used = 0; f.rerolls = 0; }
  return f;
};
export const fishRunsLeft = () => { const f = F(); return Math.max(0, FISH_RUNS - f.used) + f.bonus; };
export function useFishRun() { const f = F(); if (f.used < FISH_RUNS) f.used++; else if (f.bonus > 0) f.bonus--; else return false; saveMeta(); return true; }
export function addFishRun(n = 1) { F().bonus += n; saveMeta(); }
export const fishDot = () => fishRunsLeft() > 0;

// Sunday-night clear-out: every fish but the Golden Koi goes; leftovers are sold for scraps (a quarter of their value)
export function weeklyClear() {
  const f = meta.fish, wk = weekKey();
  if (f.week === wk) return null;
  const first = !f.week; f.week = wk;
  let pv = 0, n = 0;
  for (const [id, c] of Object.entries(f.hold)) { if (id === 'koi' || !c) continue; pv += (FISH_BY_ID[id]?.pv || 0) * c; n += c; delete f.hold[id]; }
  const pearls = n ? Math.max(1, Math.round(pv * 0.25 / 100)) : 0;
  f.pearls += pearls; saveMeta();
  return first || !n ? null : { n, pearls };
}

/* ---------- harbor ranks ---------- */
export const RANKS = [
  { name: 'Deckhand',      icon: '🪝', at: 0,   perk: 'Small orders' },
  { name: 'Angler',        icon: '🎣', at: 10,  perk: 'Medium orders show up' },
  { name: 'Fishmonger',    icon: '🐟', at: 30,  perk: 'Big orders show up, +1 free reroll a day' },
  { name: 'Captain',       icon: '⚓', at: 60,  perk: '5 orders on the board' },
  { name: 'Harbor Master', icon: '👑', at: 100, perk: '+10% pearls on every order, and the Harbor Master flag' },
];
export const rankOf = (n = meta.fish.filled) => RANKS.reduce((r, k, i) => (n >= k.at ? i : r), 0);
export const boardSize = () => (rankOf() >= 3 ? 5 : 4);
export const rerollsLeft = () => (rankOf() >= 2 ? 2 : 1) - F().rerolls;

/* ---------- the Harbor Board ---------- */
const PEOPLE = ['Old Salt Pete', 'Granny Gill', 'Chef Bouillabaisse', 'The Lighthouse Keeper', 'Fishmonger Fran', 'Sushi Sam', 'Mayor Mackerel',
  'Captain Marlo', 'Pelican Pat', 'Auntie Anchovy', 'Barnacle Bill', 'Lady Lobster', 'Professor Plaice', 'Cod Father', 'Little Finn', 'Skipper Skye'];
const pick = a => a[Math.floor(Math.random() * a.length)];
const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
export const ORDER_EVERY = 3 * 3600e3; // a new order every 3 hours (until the board is full)
export const ORDER_PAY = { small: 3, medium: 6, big: 12, legend: 60 };
// demand: each fish's price falls a little when lots are turned in (down to 60%) and recovers 10% a day
export const demandOf = id => { const d = meta.fish.demand[id]; if (!d) return 1; const days = (Date.now() - d.t) / 864e5; return Math.min(1, d.v + 0.1 * days); };
function makeOrder() {
  const R = rankOf(), size = R >= 2 && Math.random() < 0.3 ? 'big' : R >= 1 && Math.random() < 0.45 ? 'medium' : 'small';
  const commons = FISH.filter(f => f.r === 0).map(f => f.id), uncommon = ['trout', 'catfish'], rare = ['salmon', 'swordfish'];
  const need = {};
  const add = (id, n) => { need[id] = (need[id] || 0) + n; };
  if (size === 'small') { const a = pick(commons); add(a, ri(8, 14)); if (Math.random() < 0.6) add(pick(commons.filter(c => c !== a)), ri(6, 10)); }
  else if (size === 'medium') { add(pick(commons), ri(12, 18)); add(pick(commons), ri(8, 12)); add(pick(uncommon), ri(5, 9)); }
  else { add(pick(commons), ri(12, 16)); add(pick(uncommon), ri(6, 9)); add(pick(rare), ri(2, 4)); }
  return { id: Math.random().toString(36).slice(2, 8), who: pick(PEOPLE), size, need };
}
export function orderPay(o) {
  if (o.size === 'legend') return ORDER_PAY.legend;
  const ids = Object.keys(o.need), dm = ids.reduce((a, id) => a + demandOf(id), 0) / ids.length;
  return Math.max(1, Math.round(ORDER_PAY[o.size] * dm * (rankOf() >= 4 ? 1.1 : 1)));
}
export const LEGEND_ORDER = { id: 'legend', who: 'The Sea Witch of the Harbor', size: 'legend', need: { koi: 1, swordfish: 3, salmon: 6 } };
// the board as it stands now (tops it up: one new order per 3 hours, all at once the very first time)
export function board() {
  const f = meta.fish, now = Date.now();
  if (!f.orders.length && !f.next) { while (f.orders.length < boardSize()) f.orders.push(makeOrder()); f.next = now + ORDER_EVERY; saveMeta(); }
  let changed = false;
  while (f.orders.length < boardSize() && f.next && now >= f.next) { f.orders.push(makeOrder()); f.next += ORDER_EVERY; changed = true; }
  if (f.orders.length >= boardSize()) { if (f.next < now) { f.next = now + ORDER_EVERY; changed = true; } }
  if (changed) saveMeta();
  return f.orders;
}
export const legendOpen = () => !meta.fish.legendDone || Date.now() >= nextLegendary(meta.fish.legendDone);
export const legendBack = () => (meta.fish.legendDone ? nextLegendary(meta.fish.legendDone) : 0);
export const canFill = o => Object.entries(o.need).every(([id, n]) => (meta.fish.hold[id] || 0) >= n);
// Fill an order: fish out of the hold, pearls in. Returns { pearls, rankUp, box } or null.
export function fillOrder(id) {
  const f = meta.fish, o = id === 'legend' ? (legendOpen() ? LEGEND_ORDER : null) : f.orders.find(x => x.id === id);
  if (!o || !canFill(o)) return null;
  const pearls = orderPay(o), before = rankOf();
  for (const [fid, n] of Object.entries(o.need)) {
    f.hold[fid] -= n;
    const d = demandOf(fid); f.demand[fid] = { v: Math.max(0.6, d - 0.004 * n * (FISH_BY_ID[fid].r ? 3 : 1)), t: Date.now() };
  }
  f.pearls += pearls; f.filled++; f.pearlsEver += pearls;
  let box = null;
  if (o.size === 'legend') { f.legendDone = Date.now(); box = openBox('tackle', true); }
  else { f.orders = f.orders.filter(x => x !== o); if (!f.next || f.next < Date.now()) f.next = Date.now() + ORDER_EVERY; }
  const rankUp = rankOf() > before ? RANKS[rankOf()] : null;
  if (rankUp && rankOf() === 4 && !meta.cos.owned.includes('harborf')) meta.cos.owned.push('harborf'); // the Harbor Master flag
  saveMeta();
  return { pearls, rankUp, box };
}
export function rerollOrder(id) {
  const f = F(); if (rerollsLeft() <= 0) return false;
  const i = f.orders.findIndex(o => o.id === id); if (i < 0) return false;
  f.orders[i] = makeOrder(); f.rerolls++; saveMeta(); return true;
}

/* ---------- the Pearl Exchange ---------- */
export const PEARL_GOLD = 100;
export function exchange(n) {
  const f = meta.fish; n = Math.min(n, f.pearls); if (n <= 0) return 0;
  f.pearls -= n; save.coins += n * PEARL_GOLD; persist(); saveMeta(); return n * PEARL_GOLD;
}

/* ---------- Tackle Boxes ---------- */
// fishing cosmetics (box only): tier 1 (Bait Bucket and up), tier 2 (Angler's and up), rare (glowing, Kraken's chest)
const COS_T1 = ['schoolwake', 'fishbone', 'seaweed'], COS_T2 = ['jumpwake', 'anchorf', 'scales'], COS_RARE = ['koiwake', 'lanternf', 'shimmerscale'];
export const PHANTOM_BLOCKS = ['alien', 'yggdrasil', 'firebumper', 'ward2', 'regen', 'revive'];
export const BOXES = [
  { id: 'bait',   name: 'Bait Bucket',             icon: '🪣', cost: 10,  says: 'Gold, a chance of a fishing cosmetic, and sometimes a Reward Wheel spin.' },
  { id: 'tackle', name: "Angler's Tackle Box",     icon: '🧰', cost: 40,  says: 'More gold, better fishing cosmetics, wheel spins, bonus Fishing River runs, and a 5% chance of a fish pet.' },
  { id: 'kraken', name: "Kraken's Treasure Chest", icon: '🦑', cost: 150, says: 'Lots of gold, a guaranteed glowing fishing cosmetic, a chance of a Phantom Vault block, and a 10% chance of the Golden Koi pet.' },
];
const kindOf = id => Object.keys(COSMETICS).find(k => COSMETICS[k][id]);
const giveCos = (list, out) => { const left = list.filter(id => !meta.cos.owned.includes(id)); if (!left.length) return false; const id = pick(left); meta.cos.owned.push(id); out.push({ k: 'cos', id, kind: kindOf(id), text: COSMETICS[kindOf(id)][id].name }); return true; };
const giveGold = (n, out) => { save.coins += n; out.push({ k: 'gold', n, text: n.toLocaleString() + ' gold' }); };
const givePet = (ids, out) => { const left = ids.filter(id => !meta.fish.pets.includes(id)); if (!left.length) return false; const id = pick(left); meta.fish.pets.push(id); if (!meta.fish.pet) meta.fish.pet = id; out.push({ k: 'pet', id, text: FISH_PETS[id].name + ' (fish pet)' }); return true; };
// free = a prize (the legendary order's box): no pearls taken
export function openBox(id, free = false) {
  const B = BOXES.find(b => b.id === id), f = meta.fish;
  if (!B || (!free && f.pearls < B.cost)) return null;
  if (!free) f.pearls -= B.cost;
  const out = [];
  if (id === 'bait') {
    giveGold(ri(5, 20) * 100, out);
    if (Math.random() < 0.35 && !giveCos(COS_T1, out)) giveGold(300, out);
    if (Math.random() < 0.08) { meta.wheel.spins++; out.push({ k: 'spin', text: '1 Reward Wheel spin' }); }
  } else if (id === 'tackle') {
    giveGold(ri(20, 60) * 100, out);
    if (Math.random() < 0.45 && !giveCos([...COS_T2, ...COS_T1], out)) giveGold(800, out);
    if (Math.random() < 0.25) { const n = ri(1, 2); meta.wheel.spins += n; out.push({ k: 'spin', text: n + ' Reward Wheel spin' + (n > 1 ? 's' : '') }); }
    if (Math.random() < 0.2) { f.bonus++; out.push({ k: 'run', text: '+1 Fishing River run' }); }
    if (Math.random() < 0.05) givePet(['fp_puffer', 'fp_sword'], out);
  } else {
    giveGold(ri(80, 200) * 100, out);
    if (!giveCos(COS_RARE, out)) giveGold(10000, out);
    if (Math.random() < 0.5) { const t = pick(PHANTOM_BLOCKS); addParts({ [t]: 1 }); out.push({ k: 'block', id: t, text: `${PARTS[t]?.name || 'a block'} (Phantom Vault block)` }); }
    if (Math.random() < 0.1) givePet(['fp_koi'], out);
  }
  f.boxes++; persist(); saveMeta();
  return { box: B, out };
}

/* ---------- after a Fishing River run ---------- */
// catch = { fishId: n }: into the hold; returns totals for the end screen
export function landCatch(catchMap, gotKoi) {
  const f = meta.fish; let n = 0;
  for (const [id, c] of Object.entries(catchMap)) { f.hold[id] = (f.hold[id] || 0) + c; n += c; }
  f.caught += n; f.koiPity = gotKoi ? 0 : f.koiPity + 1; f.best = Math.max(f.best, n);
  saveMeta();
  return n;
}
export const holdCount = () => Object.values(meta.fish.hold).reduce((a, b) => a + (b || 0), 0);
