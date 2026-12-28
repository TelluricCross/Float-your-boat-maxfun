// 🎣 The Fishing River (2 runs a day), its fish and the fish pets. What you catch is sold after the run (sellRiver).
// The page is screens/fishing.js; the run itself is game/fishrun.js. Saved in meta.fish (meta.js).
import { THEMES } from './config.js';
import { FISH_STAGE_ORDER } from './game/fish-stages.js';
import { meta, saveMeta } from './meta.js';
import { save, persist } from './save.js';
import { BY_ID, priceOf, size } from './dock.js';
import { addPearls } from './diner.js';
import { FISH_RIVER } from './off.js';
import { CHUM } from './consumables.js';

/* ---------- the fish ---------- */
// r: rarity 0 common, 1 uncommon, 2 rare, 3 legendary. w: how often it turns up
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

/* ---------- the Fishing River's stages ---------- */
export function fishThemes() { return [...FISH_STAGE_ORDER]; } // the Fishing River's own 10 stages, always in this order (game/fish-stages.js)

/* ---------- dates ---------- */
const pad = n => String(n).padStart(2, '0');
const dayKey = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
export const today = () => dayKey(new Date());

/* ---------- state ---------- */
export const FISH_RUNS = 2; // free Fishing River runs a day
const F = () => {
  const f = meta.fish;
  if (f.day !== today()) { f.day = today(); f.used = 0; }
  return f;
};
export const fishRunsLeft = () => { const f = F(); return Math.max(0, FISH_RUNS - f.used) + f.bonus; };
export function useFishRun() { const f = F(); if (f.used < FISH_RUNS) f.used++; else if (f.bonus > 0) f.bonus--; else return false; saveMeta(); return true; }
export function addFishRun(n = 1) { F().bonus += n; saveMeta(); }

/* ---------- after a Fishing River run ---------- */
// catch = { fishId: n }: counted here; the fish themselves are sold by sellRiver
export function landCatch(catchMap, gotKoi) {
  const f = meta.fish, n = Object.values(catchMap).reduce((a, c) => a + c, 0);
  f.caught += n; f.koiPity = gotKoi ? 0 : f.koiPity + 1; f.best = Math.max(f.best, n);
  saveMeta();
  return n;
}
export const RIVER = 3; // hand-caught fish sell for this many times their usual price
export function sellRiver(caught) {
  let gold = 0; for (const [k, n] of Object.entries(caught)) { const f = BY_ID[k === 'swordfish' ? 'sword' : k]; if (f) for (let i = 0; i < Math.min(n || 0, 2000); i++) gold += priceOf(f, size(f)) * RIVER; }
  if (gold) { save.coins += gold; persist(); } return gold;
}
// While the River is put away (off.js): saved bonus runs become pearls (as on the Reward Wheel now) and Chum Buckets become gold again. Once.
export function riverRefund() {
  if (FISH_RIVER) return null; const C = meta.cons, chum = C?.inv?.chum || 0, runs = meta.fish.bonus || 0; if (!chum && !runs) return null;
  if (chum) { delete C.inv.chum; C.sel = (C.sel || []).filter(s => s !== 'chum'); save.coins += chum * CHUM; persist(); } meta.fish.bonus = 0; meta.fish.pearls += runs * 10; saveMeta(); return { gold: chum * CHUM, pearls: runs * 10 };
}
// A save from before 10.4: its Pearls go to the diner, and the fish in its Fish Hold are sold. Once.
export function moveIn() {
  const f = meta.fish; if (f.moved) return null;
  const pearls = f.pearls, hold = { ...f.hold }, n = Object.values(hold).reduce((a, c) => a + (c || 0), 0);
  f.moved = true; f.pearls = 0; f.hold = {}; f.orders = []; if (pearls) addPearls(pearls); saveMeta(); return pearls || n ? { pearls, n, gold: sellRiver(hold) } : null;
}
