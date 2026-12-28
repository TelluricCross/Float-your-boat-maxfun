// 🎒 Consumables: one-run boosts. Bought in the Shop (with daily limits) or won on the Reward Wheel.
// Pick up to MAX_PER_RUN on the Launch tab; they're used up when a run starts (only the ones that work in that mode).
// Runs that use any consumable don't go on the Endless leaderboards (the Endless River and Build-as-You-Go).
// State: meta.cons = { inv: { id: count }, sel: [ids], day, bought: { id: count today } }
import { meta, saveMeta, today } from './meta.js';
import { save, persist } from './save.js';
import { FISH_RIVER } from './off.js';

export const MAX_PER_RUN = 3, MAX_OWNED = 10;
// price: gold (null = Reward Wheel only); daily: how many you can buy per day; modes: where it works
// (river = every run except fishing; fish = the Fishing River only; all = both)
export const CONSUMABLES = [
  { id: 'autoclick', icon: '⚡', name: 'Auto Clicker', price: 600,  daily: 3, modes: 'all',   desc: 'Fires each of your active blocks by itself as soon as it\'s charged.' },
  { id: 'autopilot', icon: '🧭', name: 'Auto Pilot',   price: 1000, daily: 3, modes: 'all',   desc: 'Steers around rocks and away from the banks, and toward coins and boss minions, when you\'re not steering (like the Auto Steer block).' },
  { id: 'polish',    icon: '🛡️', name: 'Hull Polish',  price: 800,  daily: 3, modes: 'all',   desc: 'Your boat takes 25% less damage.' },
  { id: 'grease',    icon: '💥', name: 'Ram Grease',   price: 600,  daily: 3, modes: 'all',   desc: 'Your boat deals 25% more damage when it rams things.' },
  { id: 'crew',      icon: '🔫', name: 'Extra Crew',   price: 1200, daily: 2, modes: 'all',   desc: 'A free extra cannon fires from your ship core (doesn\'t use an active slot).' },
  { id: 'coin',      icon: '💰', name: 'Lucky Doubloon', price: null, daily: 0, modes: 'river', desc: 'Coins you pick up are worth double (not the finish or boss bonus). Only from the Reward Wheel!' },
  { id: 'ring',      icon: '🛟', name: 'Life Ring',    price: 2000, daily: 1, modes: 'all',   desc: 'The first time your ship core would be destroyed, it survives with half its health.' },
  { id: 'pit',       icon: '🔧', name: 'Pit Stop',     price: 1000, daily: 2, modes: 'all',   desc: 'Fully repairs every block when you reach stage 6.' },
  { id: 'map',       icon: '🗺️', name: 'Treasure Map', price: 1500, daily: 2, modes: 'river', desc: 'One random stage is guaranteed to be a treasure stage (not the Daily River or Endless).' },
  { id: 'chum',      icon: '🪣', name: 'Chum Bucket',  price: 1500, daily: 2, modes: 'fish',  desc: '25% more fish on the Fishing River.' },
].filter(c => FISH_RIVER || c.modes !== 'fish');
export const CHUM = 1500; // what a Chum Bucket cost: paid back while the Fishing River is put away (fishing.js riverRefund)
export const CONS_BY_ID = Object.fromEntries(CONSUMABLES.map(c => [c.id, c]));

export function consState() {
  const C = meta.cons ||= { inv: {}, sel: [], day: '', bought: {} };
  if (C.day !== today()) { C.day = today(); C.bought = {}; }
  return C;
}
export const ownedCons = id => consState().inv[id] || 0;
export const boughtToday = id => consState().bought[id] || 0;
export const buyLeft = id => Math.max(0, (CONS_BY_ID[id]?.daily || 0) - boughtToday(id));
export function addCons(id, n = 1) { const C = consState(); C.inv[id] = Math.min(MAX_OWNED, (C.inv[id] || 0) + n); saveMeta(); }
// buys one: false if it's wheel-only, out of today's limit, you can't afford it, or you already have the most you can hold
export function buyCons(id) {
  const c = CONS_BY_ID[id]; if (!c || !c.price || !buyLeft(id) || save.coins < c.price || ownedCons(id) >= MAX_OWNED) return false;
  save.coins -= c.price; persist();
  const C = consState(); C.bought[id] = boughtToday(id) + 1; addCons(id, 1);
  return true;
}
// the "bring on your next run" picks (up to MAX_PER_RUN, only ones you own)
export function toggleSel(id) {
  const C = consState(); C.sel = C.sel.filter(s => CONS_BY_ID[s] && ownedCons(s) > 0);
  if (C.sel.includes(id)) C.sel = C.sel.filter(s => s !== id);
  else if (C.sel.length < MAX_PER_RUN && ownedCons(id) > 0) C.sel.push(id);
  saveMeta(); return C.sel;
}
export const selected = () => consState().sel.filter(s => CONS_BY_ID[s] && ownedCons(s) > 0);
const worksIn = (c, opts) => c.modes === 'all' || (c.modes === 'fish' ? !!opts.fishing : !opts.fishing) && !(c.id === 'map' && (opts.daily || opts.endless || opts.build || opts.fishing));
// At launch: uses up the picked consumables that work in this mode and returns them as { id: true } (run.cons)
export function takeForRun(opts) {
  const C = consState(), out = {};
  for (const id of selected()) {
    const c = CONS_BY_ID[id]; if (!c || !worksIn(c, opts)) continue;
    C.inv[id] -= 1; if (C.inv[id] <= 0) delete C.inv[id];
    out[id] = true;
  }
  C.sel = C.sel.filter(s => ownedCons(s) > 0); // (keep the picks you still have, for next time)
  saveMeta();
  return out;
}
// a random consumable for the Reward Wheel (the Lucky Doubloon turns up most, since it can't be bought)
export function wheelCons() {
  const pool = CONSUMABLES.flatMap(c => Array(c.id === 'coin' ? 4 : 1).fill(c.id));
  const id = pool[Math.floor(Math.random() * pool.length)];
  addCons(id, 1); return CONS_BY_ID[id];
}
