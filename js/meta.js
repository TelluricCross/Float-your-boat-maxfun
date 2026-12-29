// Max Fun: the things outside a run that keep you coming back.
//   daily quests (5 a day, the same 5 for everyone on that day, sized to how far you get), the login streak, the Daily River (a set course per day),
//   River+ difficulty levels, cosmetics (wake trails, flags, paint), the collection book and saved boat blueprints.
// Kept in its own save slot (KEY) next to the main save, and checked field by field when it loads.
import { wheelCons } from './consumables.js';
import { FISH_RIVER } from './off.js';
import { save, persist, addParts, owned, rollPack, packOpen, setPlusLevel, keepPacks } from './save.js';
import { PARTS, THEMES, ACTIVE_SHOP, PACKS, RANDOM_THEMES, TREASURE_THEMES } from './config.js';
import { PETS, PET_BY_ID, PET_BOX, rollPet } from './game/pets.js';
import { levelOf } from './game/pet-powers.js';
import { limitHard, placeLairs } from './game/mega-themes.js';
import { placeProcedural } from './game/procedural.js';

const KEY = 'fyb-max-fun-meta-v1';

export const meta = {
  streak: 0, lastDay: '', streakPeak: 0,
  quests: { day: '', list: [], bonus: false },
  daily: { day: '', best: 0, runs: 0 },
  cos: { owned: [], trail: '', flag: '', paint: '', trophy: '' },
  plus: 0, plusSel: 0, plusWins: [0, 0, 0, 0, 0, 0],
  book: { seen: {}, bosses: {} },
  blueprints: [null, null, null, null, null],
  pets: { owned: [], sel: '', xp: {} }, // xp: what each pet has learned (its level: game/pet-powers.js levelOf)
  wheel: { spins: 0, day: '', fin: false, bosses: 0, total: 0 },
  // 🎣 fishing (fishing.js): runs used today + bonus runs, the Fish Hold, pearls, the Harbor Board, fish pets
  fish: { day: '', used: 0, bonus: 0, rerolls: 0, week: '', hold: {}, pearls: 0, pearlsEver: 0, orders: [], next: 0, filled: 0,
    legendDone: 0, demand: {}, pets: [], pet: '', koiPity: 0, caught: 0, best: 0, boxes: 0 },
  chillAhead: 0, // how many times the ⭐ Chill Ahead card has been picked (the very first one always gives Thanks Beta Testers!)
  testerTreat: 0, // 1 once a guaranteed Thanks Beta Testers! has been reached (engine.js)
  map: {}, // 🗺️ how many prizes each region has paid out (regions.js)
  rivals: { day: '', up: 0, beat: [], last: '', friends: {} }, // 👻 Daily River ghosts (rivals.js): how far your shared one got today, who you've beaten today, the day it's from, your friends { player id: name }
  event: { week: 0, stages: 0, got: 0 }, // 📅 this week's event: stages cleared in it, prizes collected (events.js)
  idle: { last: 0, bank: 0, best: 0 }, // ⛵ the idle boat (idle.js): when it last counted, the gold waiting, your best run payout
};

/* ---------- dates and a seeded random (so everyone gets the same quests and Daily River on a day) ---------- */
export function today(d = new Date()) {
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
function yesterday() { const d = new Date(); d.setDate(d.getDate() - 1); return today(d); }
function hashStr(s) { let h = 2166136261; for (const ch of s) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
export function seeded(seedText) { // mulberry32
  let a = hashStr(seedText);
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/* ---------- load / save ---------- */
const num = (v, lo, hi, def = lo) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : def);
const int = (v, lo, hi, def = lo) => Math.floor(num(v, lo, hi, def));
const BAD = ['__proto__', 'constructor', 'prototype'];
const word = v => typeof v === 'string' && /^[A-Za-z0-9_-]{1,40}$/.test(v) && !BAD.includes(v);
const day = v => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : '';
const plain = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);

function load() {
  let s = null;
  try { s = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { s = null; }
  if (!plain(s)) return;
  meta.streak = int(s.streak, 0, 1e5); meta.lastDay = day(s.lastDay); meta.streakPeak = int(s.streakPeak, 0, 1e5);
  if (plain(s.quests)) {
    meta.quests.day = day(s.quests.day); meta.quests.bonus = s.quests.bonus === true;
    if (Array.isArray(s.quests.list)) meta.quests.list = s.quests.list.slice(0, QUEST_N).filter(q => plain(q) && word(q.id) && QUESTS.some(Q => Q.id === q.id))
      .map(q => ({ id: q.id, t: int(q.t, -1, 2, -1), need: int(q.need, 1, 1e7, 1), prog: num(q.prog, 0, 1e9), done: q.done === true })); // (t -1: from before the quests were sized, see refreshQuests)
  }
  if (plain(s.daily)) { meta.daily.day = day(s.daily.day); meta.daily.best = num(s.daily.best, 0, 1e6); meta.daily.runs = int(s.daily.runs, 0, 1e5); }
  if (plain(s.cos)) {
    const all = Object.values(COSMETICS).flatMap(k => Object.keys(k));
    meta.cos.owned = Array.isArray(s.cos.owned) ? [...new Set(s.cos.owned.filter(id => word(id) && all.includes(id)))] : [];
    for (const k of ['trail', 'flag', 'paint', 'trophy']) meta.cos[k] = word(s.cos[k]) && has(COSMETICS[k], s.cos[k]) && meta.cos.owned.includes(s.cos[k]) ? s.cos[k] : '';
    // the pixel editor's colours, one per build-grid square ("column,row": "#rrggbb")
    meta.cos.pix = {};
    if (plain(s.cos.pix)) for (const [k, v] of Object.entries(s.cos.pix).slice(0, 600)) if (/^\d{1,2},\d{1,2}$/.test(k) && /^#[0-9a-f]{6}$/i.test(v)) meta.cos.pix[k] = v;
  }
  if (plain(s.wheel)) { meta.wheel.spins = int(s.wheel.spins, 0, 999); meta.wheel.day = day(s.wheel.day); meta.wheel.fin = s.wheel.fin === true; meta.wheel.bosses = int(s.wheel.bosses, 0, 9); meta.wheel.total = int(s.wheel.total, 0, 1e6); }
  if (plain(s.fish)) { // (checked field by field: it comes from this phone's storage)
    const f = s.fish, m = meta.fish, num = (v, hi) => int(v, 0, hi);
    m.day = day(f.day); m.used = num(f.used, 9); m.bonus = num(f.bonus, 999); m.rerolls = num(f.rerolls, 9); m.week = day(f.week);
    m.pearls = num(f.pearls, 1e7); m.pearlsEver = num(f.pearlsEver, 1e8); m.next = num(f.next, 1e14); m.filled = num(f.filled, 1e6); m.legendDone = num(f.legendDone, 1e14);
    m.koiPity = num(f.koiPity, 999); m.caught = num(f.caught, 1e8); m.best = num(f.best, 1e5); m.boxes = num(f.boxes, 1e6);
    if (plain(f.hold)) for (const [k, v] of Object.entries(f.hold)) if (/^[a-z]{2,12}$/.test(k)) m.hold[k] = num(v, 1e6);
    if (plain(f.demand)) for (const [k, v] of Object.entries(f.demand)) if (/^[a-z]{2,12}$/.test(k) && plain(v)) m.demand[k] = { v: Math.min(1, Math.max(0.6, Number(v.v) || 1)), t: num(v.t, 1e14) };
    if (Array.isArray(f.pets)) m.pets = f.pets.filter(p => ['fp_puffer', 'fp_sword', 'fp_koi'].includes(p)).slice(0, 3);
    m.pet = m.pets.includes(f.pet) ? f.pet : ''; m.moved = f.moved === true;
    if (Array.isArray(f.orders)) m.orders = f.orders.filter(o => plain(o) && plain(o.need) && ['small', 'medium', 'big'].includes(o.size)).slice(0, 5)
      .map(o => ({ id: String(o.id).slice(0, 8), who: String(o.who).slice(0, 40), size: o.size, need: Object.fromEntries(Object.entries(o.need).filter(([k]) => /^[a-z]{2,12}$/.test(k)).map(([k, v]) => [k, int(v, 1, 99)])) }));
  }
  if (plain(s.cons)) { // 🎒 consumables (consumables.js)
    const C = s.cons, counts = (o, hi) => Object.fromEntries((plain(o) ? Object.entries(o) : []).filter(([k, v]) => /^[a-z]{2,12}$/.test(k) && int(v, 0, hi) > 0).map(([k, v]) => [k, int(v, 0, hi)]));
    meta.cons = { inv: counts(C.inv, 10), sel: [], day: day(C.day), bought: counts(C.bought, 99) }; if (Array.isArray(C.sel)) meta.cons.sel = [...new Set(C.sel.filter(id => typeof id === 'string' && has(meta.cons.inv, id)))].slice(0, 3);
  }
  meta.plus = int(s.plus, 0, PLUS_MAX); meta.plusSel = Math.min(meta.plus, int(s.plusSel, 0, PLUS_MAX));
  if (Array.isArray(s.plusWins)) meta.plusWins = Array.from({ length: PLUS_MAX + 1 }, (_, i) => int(s.plusWins[i], 0, 1e6));
  if (plain(s.book)) for (const part of ['seen', 'bosses']) if (plain(s.book[part])) for (const k of Object.keys(s.book[part])) if (word(k)) meta.book[part][k] = int(s.book[part][k], 0, 1e7);
  if (plain(s.pets)) {
    meta.pets.owned = Array.isArray(s.pets.owned) ? [...new Set(s.pets.owned.filter(id => word(id) && has(PET_BY_ID, id)))] : [];
    meta.pets.sel = word(s.pets.sel) && meta.pets.owned.includes(s.pets.sel) ? s.pets.sel : '';
    meta.pets.xp = {}; if (plain(s.pets.xp)) for (const id of meta.pets.owned) if (has(s.pets.xp, id)) meta.pets.xp[id] = int(s.pets.xp[id], 0, 1e6);
  }
  meta.chillAhead = num(s.chillAhead, 0, 1e6, 0); meta.testerTreat = num(s.testerTreat, 0, 1, 0);
  if (plain(s.map)) for (const [k, v] of Object.entries(s.map)) if (/^[a-z]{3,10}$/.test(k)) meta.map[k] = int(v, 0, 4);
  if (plain(s.rivals)) { const R = s.rivals, id = v => typeof v === 'string' && /^[\w-]{4,128}$/.test(v) && !BAD.includes(v); meta.rivals = { day: day(R.day), up: int(R.up, 0, 1e6), beat: Array.isArray(R.beat) ? R.beat.filter(id).slice(0, 200) : [], last: day(R.last), friends: {} }; if (plain(R.friends)) for (const [k, v] of Object.entries(R.friends).slice(0, 100)) if (id(k)) meta.rivals.friends[k] = String(v).replace(/[^\p{L}\p{N} _.\-]/gu, '').slice(0, 16); }
  if (plain(s.event)) meta.event = { week: int(s.event.week, 0, 1e5), stages: int(s.event.stages, 0, 1e5), got: int(s.event.got, 0, 3) };
  if (plain(s.idle)) meta.idle = { last: num(s.idle.last, 0, 1e14, 0), bank: num(s.idle.bank, 0, 1e8, 0), best: num(s.idle.best, 0, 1e8, 0), moved: s.idle.moved === true };
  if (Array.isArray(s.blueprints)) meta.blueprints = Array.from({ length: 5 }, (_, i) => {
    const b = s.blueprints[i];
    if (!plain(b) || !Array.isArray(b.design)) return null;
    const used = new Set(), design = [];
    for (const x of b.design.slice(0, 400)) {
      if (!plain(x) || !word(x.t) || !has(PARTS, x.t)) continue;
      const c = int(x.c, -1, 40, -1), r = int(x.r, -1, 40, -1);
      if (c < 0 || r < 0 || used.has(c + ',' + r)) continue;
      used.add(c + ',' + r); design.push({ c, r, t: x.t });
    }
    return design.length ? { design, at: num(b.at, 0, 1e14) } : null;
  });
}
export function saveMeta() { try { localStorage.setItem(KEY, JSON.stringify(meta)); } catch (e) { /* ignore */ } }

/* ---------- little notices (shown as toasts during a run) ---------- */
let notice = () => {};
export const onNotice = fn => { notice = fn; };

/* ---------- login streak ---------- */
// Every day you play in a row: more gold. Day 7 is the big one (gold plus a free block pack, the best one you've opened), then it starts over.
// Missing a day starts the count again from day 1; nothing you already have is taken away.
export const STREAK_GOLD = [100, 150, 200, 300, 400, 500, 1500];
export function checkStreak() {
  const t = today();
  if (meta.lastDay === t) return null;
  meta.streak = meta.lastDay === yesterday() ? meta.streak + 1 : 1;
  meta.lastDay = t; meta.streakPeak = Math.max(meta.streakPeak, meta.streak);
  const d = (meta.streak - 1) % 7, gold = STREAK_GOLD[d];
  save.coins += gold;
  let block = null;
  let pack = null, got = null;
  if (d === 6) { pack = [...PACKS].reverse().find(p => packOpen(p)) || PACKS[0]; got = rollPack(pack); for (const t in got) addParts(t, got[t]); } // day 7: the best pack you've opened, free
  persist(); saveMeta();
  return { streak: meta.streak, dayInWeek: d, gold, block, pack, got };
}

/* ---------- daily quests ---------- */
// key = the event that counts (see questEvent); best = the best single value counts instead of the total
// Only things every run gives you, whatever rivers come up: nothing that needs ships, bosses or a certain block.
// needs: one line for each questLevel, each with an easy, a medium and a hard number. best quests must fit in one run.
// times: how many runs have to reach the number (the others count up to it).
export const QUESTS = [
  { id: 'coins',   text: n => `Pick up ${n.toLocaleString()} coins`, key: 'coins', needs: [[40, 60, 80], [500, 750, 1000], [1500, 2200, 3000], [3500, 5000, 6500]] },
  { id: 'smash',   text: n => `Smash ${n} things in your way`, key: 'smash', needs: [[10, 15, 20], [30, 45, 60], [100, 150, 200], [220, 310, 400]] },
  { id: 'stages',  text: n => `Clear ${n} stage${n === 1 ? '' : 's'}`, key: 'stages', needs: [[1, 1, 2], [4, 6, 8], [8, 11, 14], [10, 14, 18]] },
  { id: 'dist',    text: n => `Reach ${n.toLocaleString()} m in one run`, key: 'dist', best: true, needs: [[2500, 3500, 4500], [12000, 16000, 20000], [22000, 27000, 32000], [35000, 39000, 42800]] },
  { id: 'sail',    text: n => `Sail ${n.toLocaleString()} m in total`, key: 'dist', needs: [[4000, 6000, 8000], [18000, 26000, 34000], [35000, 48000, 60000], [50000, 65000, 80000]] },
  { id: 'combo2',  text: n => `Get a combo of ${n}`, key: 'combo', best: true, needs: [[10, 15, 20], [40, 60, 80], [120, 180, 240], [200, 275, 350]] },
  { id: 'perks',   text: n => `Pick ${n} upgrade${n === 1 ? '' : 's'}`, key: 'perks', needs: [[1, 1, 2], [4, 6, 8], [8, 11, 14], [10, 14, 18]] },
  { id: 'runs',    text: n => `Reach ${n.toLocaleString()} m in 2 different runs`, key: 'dist', times: 2, needs: [[1500, 2000, 2500], [8000, 10000, 13000], [15000, 19000, 24000], [25000, 30000, 35000]] },
];
// How big today's numbers are: 0 = still in the first stages, 1 = partway down the river, 2 = close to the treasure, 3 = beaten River+1
export const questLevel = () => (meta.plus >= 2 ? 3 : save.treasures || save.best >= 35000 ? 2 : save.best >= 10000 ? 1 : 0);
export const QUEST_N = 5;                     // how many a day
export const QUEST_GOLD = [300, 500, 800];    // by how hard the quest is (its place in needs)
export const QUEST_BONUS = 10000;             // for finishing them all
export const questDef = id => QUESTS.find(q => q.id === id);
export const questGoal = q => questDef(q.id).times || q.need; // what the progress bar fills up to
export const questReward = q => QUEST_GOLD[q.t] || QUEST_GOLD[0];

export function refreshQuests() {
  const t = today(), Q = meta.quests, same = Q.day === t && Q.list.length === QUEST_N;
  if (same && Q.list.every(q => q.t >= 0)) return;
  const rng = seeded('quests ' + t), pool = [...QUESTS], L = questLevel();
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  const list = pool.slice(0, QUEST_N).map(q => { const k = Math.floor(rng() * 3); return { id: q.id, t: k, need: q.needs[L][k], prog: 0, done: false }; });
  // the day this update arrives: finished quests stay finished, the others keep their progress toward the new number
  if (same) for (const q of list) {
    const old = Q.list.find(o => o.id === q.id); if (!old) continue;
    if (old.done) { q.done = true; q.need = old.need; q.prog = questGoal(q); } else if (!questDef(q.id).times) q.prog = Math.min(old.prog, q.need - 1);
  }
  meta.quests = { day: t, bonus: same && Q.bonus, list };
  saveMeta();
}

let questSave = 0;
const keepQuests = () => { if (questSave) { clearTimeout(questSave); questSave = 0; saveMeta(); } };
if (typeof addEventListener === 'function') addEventListener('pagehide', keepQuests);
if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { if (document.hidden) keepQuests(); });
export function questEvent(key, n = 1) {
  refreshQuests();
  let changed = false, won = false;
  for (const q of meta.quests.list) {
    const d = questDef(q.id);
    if (q.done || d.key !== key || (d.best && n <= q.prog) || (d.times && n < q.need)) continue;
    q.prog = d.best ? n : q.prog + (d.times ? 1 : n); changed = true;
    if (q.prog >= questGoal(q)) {
      q.done = won = true; const gold = questReward(q); save.coins += gold;
      notice(`Quest done: ${d.text(q.need)}! +${gold.toLocaleString()} gold`);
    }
  }
  if (changed && !meta.quests.bonus && meta.quests.list.every(q => q.done)) {
    meta.quests.bonus = true; save.coins += QUEST_BONUS;
    notice(`All ${QUEST_N} daily quests done! +${QUEST_BONUS.toLocaleString()} bonus gold`);
  }
  if (won) { persist(); saveMeta(); }
  else if (changed && !questSave) questSave = setTimeout(() => { questSave = 0; saveMeta(); }, 2000); // (coins come thick and fast: saving on each one made the game stutter)
}

/* ---------- Daily River ---------- */
// The same course for everyone on the same day (the river layout inside each stage still varies a little).
export function dailyThemes(t = today()) {
  const rng = seeded('river ' + t), pool = [...RANDOM_THEMES];
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  const picks = pool.slice(0, 9);
  if (rng() < 0.25) picks[Math.floor(rng() * 9)] = TREASURE_THEMES[Math.floor(rng() * TREASURE_THEMES.length)]; // a better chance of treasure
  const out = placeProcedural(limitHard(['river', ...picks], RANDOM_THEMES, rng), rng); // (stages 4 and 7 are always hard, stage 9 is the Crazy Stage)
  // a treasure stage on the Daily River only comes early (stage 2 or 3: stage 1 is River Run, 4 is hard, 5 is a boss),
  // where its gold is worth less, so replaying the Daily River isn't a gold farm
  const ti = out.findIndex(k => TREASURE_THEMES.includes(k)), EARLY = [1, 2];
  if (ti > 0 && !EARLY.includes(ti)) { const j = EARLY[Math.floor(rng() * EARLY.length)]; [out[ti], out[j]] = [out[j], out[ti]]; }
  return placeLairs(out, [4, 9], rng);
}
export function dailyBest() { return meta.daily.day === today() ? meta.daily.best : 0; }
export function dailyDone(dist) {
  const t = today();
  if (meta.daily.day !== t) meta.daily = { day: t, best: 0, runs: 0 };
  meta.daily.runs++;
  const better = dist > meta.daily.best;
  meta.daily.best = Math.max(meta.daily.best, dist);
  saveMeta();
  return better;
}

/* ---------- River+ ---------- */
// Win the river to unlock River+1, win River+1 to unlock River+2, and so on. Each level: more and nastier hazards,
// harder hits, and bigger rewards. Stars count your wins at each level.
export const PLUS_MAX = 5;
setPlusLevel(() => meta.plus || 0); // (the best packs open with River+ levels)
export function plusMods(L = meta.plusSel) {
  return { L, haz: 1 + 0.2 * L, dmg: 1 + 0.15 * L, gold: 1 + 0.25 * L, finish: 1 + 0.5 * L, mobs: L };
}
export function plusWin(L) {
  meta.plusWins[L] = (meta.plusWins[L] || 0) + 1;
  let opened = false;
  if (L === meta.plus && meta.plus < PLUS_MAX) { meta.plus++; opened = true; }
  saveMeta();
  return opened;
}

/* ---------- cosmetics ---------- */
export const COSMETICS = {
  trail: {
    bubbles: { name: 'Bubble wake', cost: 3000 },
    hearts:  { name: 'Heart wake', cost: 6000 },
    fire:    { name: 'Fire wake', cost: 8000 },
    sparkle: { name: 'Star sparkle wake', cost: 12000 },
    rainbow: { name: 'Rainbow wake', cost: 15000 },
    leaves:  { name: 'Autumn leaf wake', cost: 7000 },
    snow:    { name: 'Snowflake wake', cost: 8000 },
    music:   { name: 'Music note wake', cost: 9000 },
    confetti:{ name: 'Confetti wake', cost: 10000 },
    lightning:{ name: 'Lightning wake', cost: 14000 },
    coinw:   { name: 'Gold coin wake', cost: 20000 },
    // ✨ rare, glowing, Reward Wheel only (wheel: true = can't be bought)
    aurora:  { name: 'Aurora wake', wheel: true },
    phoenix: { name: 'Phoenix wake', wheel: true },
    galaxy:  { name: 'Galaxy wake', wheel: true },
    // 🎣 from the Deep Sea Diner's prize boxes (fish: true; which box: diner/game.js)
    schoolwake: { name: 'School of fish wake', fish: true },
    jumpwake:   { name: 'Leaping fish wake', fish: true },
    // 📅 only from a weekly event (event: true)
    gemw:    { name: 'Gemstone wake', event: true },
    pawsw:   { name: 'Paw print wake', event: true },
    hatsw:   { name: 'Gnome hat wake', event: true },
    koiwake:    { name: '✨ Golden Koi wake', fish: true, glow: true },
  },
  flag: {
    jolly:   { name: 'Jolly Roger', cost: 2500 },
    checker: { name: 'Checkered flag', cost: 4000 },
    rainbowf:{ name: 'Rainbow flag', cost: 6000 },
    crown:   { name: 'Royal banner', cost: 9000 },
    dragonf: { name: 'Dragon pennant', cost: 12000 },
    heartf:  { name: 'Heart flag', cost: 5000 },
    wavef:   { name: 'Ocean wave flag', cost: 7000 },
    boltf:   { name: 'Lightning flag', cost: 9000 },
    moonf:   { name: 'Moon and stars', cost: 11000 },
    prismf:  { name: 'Prism flag', wheel: true },
    glowf:   { name: 'Radiant banner', wheel: true },
    duckf:    { name: 'Rubber duck flag', event: true },
    skullf:   { name: 'Boss hunter flag', event: true },
    fishbone: { name: 'Fish-bone flag', fish: true },
    anchorf:  { name: 'Anchor flag', fish: true },
    lanternf: { name: '✨ Lantern-fish flag', fish: true, glow: true },
    harborf:  { name: 'Harbor Master flag', fish: true },
  },
  paint: {
    ocean:   { name: 'Ocean blue', cost: 2000, color: '#2a8fe8' },
    candy:   { name: 'Bubblegum pink', cost: 4000, color: '#ff5fb0' },
    royal:   { name: 'Royal purple', cost: 5000, color: '#8a4fe8' },
    camo:    { name: 'Swamp camo', cost: 6000, color: '#4f7a2a' },
    gold:    { name: 'Gold leaf', cost: 25000, color: '#ffd23a' },
    mint:    { name: 'Mint green', cost: 3000, color: '#3ae8b0' },
    sunset:  { name: 'Sunset orange', cost: 4000, color: '#ff8a3a' },
    midnight:{ name: 'Midnight navy', cost: 5000, color: '#1a2a5a' },
    lava:    { name: 'Lava red', cost: 7000, color: '#e8342a' },
    chrome:  { name: 'Chrome', cost: 18000, color: '#d8e0e8' },
    custom:  { name: 'Custom paint (pixel editor)', cost: 20000, custom: true },
    holo:    { name: 'Holographic', wheel: true, anim: 'holo' },
    pearl:   { name: 'Shimmering pearl', wheel: true, anim: 'pearl' },
    neon:    { name: 'Neon glow', wheel: true, anim: 'neon' },
    disco:        { name: 'Disco floor', event: true, anim: 'disco' },
    seaweed:      { name: 'Seaweed green', fish: true, color: '#3a8a52' },
    scales:       { name: 'Fish scales', fish: true, anim: 'scales' },
    shimmerscale: { name: '✨ Shimmering scales', fish: true, anim: 'shimmer', glow: true },
  },
  // 🏆 beat the boss to get its trophy (boss: which one; drawn by game/trophies.js)
  trophy: {
    t_kraken: { name: 'Kraken Queen trophy', boss: 'kraken' },
    t_flagship: { name: 'Dread Flagship trophy', boss: 'flagship' },
    t_robodam: { name: 'Robo Dam trophy', boss: 'robodam' },
    t_serpent: { name: 'Storm Serpent trophy', boss: 'serpent' },
    t_titan: { name: 'Magma Titan trophy', boss: 'titan' },
    t_crab: { name: 'Clockwork Crab trophy', boss: 'crab' },
    t_mimic: { name: 'Mega Mimic trophy', boss: 'mimic' },
    t_admiral: { name: 'Phantom Admiral trophy', boss: 'admiral' },
    t_jelly: { name: 'Glass Empress trophy', boss: 'jelly' },
    t_spider: { name: 'Silk Queen trophy', boss: 'spider' },
    t_junk: { name: 'Scrap Goliath trophy', boss: 'junk' },
    t_pumpkin: { name: 'Pumpkin King trophy', boss: 'pumpkin' },
  },
};

/* ---------- 🎡 Reward Wheel ---------- */
// Spins: reaching the end of the Daily River (once a day) and every boss beaten on the Daily River (up to 2 a day).
// Slices: mostly gold; a shop cosmetic you don't own yet; a spin again; and the rare glowing wheel-only cosmetics.
export const WHEEL_BOSS_MAX = 2;
export const WHEEL = [
  { id: 'g500',  label: '500', gold: 500,   w: 14, col: '#3a9aff' },
  { id: 'cos',   label: 'Style', cos: true, w: 14, col: '#ff5fb0' },
  { id: 'g1000', label: '1,000', gold: 1000, w: 12, col: '#4ade5a' },
  { id: 'again', label: 'Again!', again: true, w: 10, col: '#ff9a2e' },
  { id: 'g2500', label: '2,500', gold: 2500, w: 14, col: '#9a5aff' },
  { id: 'rare',  label: 'RARE', rare: true,  w: 8,  col: '#ffd23a' },
  { id: 'g5000', label: '5,000', gold: 5000, w: 6,  col: '#e8342a' },
  { id: 'g750',  label: '750', gold: 750,   w: 4,  col: '#2ac8c8' },
  FISH_RIVER ? { id: 'fishrun', label: '🎣 +1', fishrun: true, w: 8, col: '#1aa8a0' } // a bonus Fishing River run (saved until used)
    : { id: 'pearls', label: '🦪 +10', pearls: 10, w: 8, col: '#1aa8a0' }, // pearls for the Deep Sea Diner, kept in meta.fish.pearls until you go there
  { id: 'cons',  label: '🎁', cons: true, w: 10, col: '#c85aff' }, // a random consumable (consumables.js); the Lucky Doubloon comes most often
];
const wheelDay = () => { const t = today(); if (meta.wheel.day !== t) { meta.wheel.day = t; meta.wheel.fin = false; meta.wheel.bosses = 0; } };
// kind 'finish' (reached the end of the Daily River) or 'boss' (beat a boss on it); true if a spin was earned
export function earnSpin(kind) {
  wheelDay();
  if (kind === 'finish') { if (meta.wheel.fin) return false; meta.wheel.fin = true; }
  else { if (meta.wheel.bosses >= WHEEL_BOSS_MAX) return false; meta.wheel.bosses++; }
  meta.wheel.spins++; saveMeta(); return true;
}
export const spinsLeftToday = () => { wheelDay(); return (meta.wheel.fin ? 0 : 1) + (WHEEL_BOSS_MAX - meta.wheel.bosses); };
const notOwned = rare => Object.entries(COSMETICS).flatMap(([k, list]) => Object.entries(list).filter(([id, c]) => !!c.wheel === rare && !c.custom && !c.fish && !c.boss && !c.event && !meta.cos.owned.includes(id)).map(([id]) => [k, id]));
// Uses a spin: picks a slice and gives its prize. Returns { i (slice index), text, kind, id } or null.
export function spinWheel(rng = Math.random) {
  if (meta.wheel.spins <= 0) return null;
  meta.wheel.spins--; meta.wheel.total++;
  let x = rng() * WHEEL.reduce((a, s) => a + s.w, 0), i = 0;
  for (; i < WHEEL.length - 1; i++) { x -= WHEEL[i].w; if (x <= 0) break; }
  const S = WHEEL[i], out = { i };
  const giveCos = list => { const [k, id] = list[Math.floor(rng() * list.length)]; meta.cos.owned.push(id); out.kind = k; out.id = id; out.text = COSMETICS[k][id].name; };
  if (S.gold) { save.coins += S.gold; out.text = S.gold.toLocaleString() + ' gold'; }
  else if (S.again) { meta.wheel.spins++; out.text = 'a free spin'; }
  else if (S.fishrun) { meta.fish.bonus++; out.text = 'a bonus Fishing River run (saved until you use it)'; }
  else if (S.pearls) { meta.fish.pearls += S.pearls; out.text = `${S.pearls} pearls for the Deep Sea Diner`; }
  else if (S.cons) { const c = wheelCons(); out.text = `a ${c.icon} ${c.name} (a one-run boost: pick it on the Launch tab)`; }
  else if (S.rare) { const l = notOwned(true); if (l.length) { giveCos(l); out.rare = true; } else { save.coins += 10000; out.text = '10,000 gold (you have every rare!)'; } }
  else { const l = notOwned(false); if (l.length) giveCos(l); else { save.coins += 3000; out.text = '3,000 gold'; } }
  persist(); saveMeta(); return out;
}
export function buyCos(kind, id) {
  const c = COSMETICS[kind]?.[id];
  if (!c || c.wheel || c.fish || c.boss || c.event || meta.cos.owned.includes(id) || save.coins < c.cost) return false; // (wheel-only looks and fishing looks can't be bought)
  save.coins -= c.cost; meta.cos.owned.push(id); meta.cos[kind] = id;
  persist(); saveMeta(); return true;
}
export function equipCos(kind, id) {
  if (id && !meta.cos.owned.includes(id)) return;
  meta.cos[kind] = meta.cos[kind] === id ? '' : id; saveMeta();
}

/* ---------- collection book ---------- */
export const CREATURES = { pal: 'Drifting pets',
  capy: 'Capybara', turtle: 'Sea turtle', swan: 'Swan', seal: 'Sleepy seal', lantern: 'Wish lantern', frog: 'Choir frog', hog: 'Teacup hedgehog', sloth: 'Floating sloth', dolphin: 'Dolphin',
  otter: 'Otter', panda: 'Panda', gnometube: 'Floatie gnome', gnometan: 'Sunbathing gnome', gnomecyber: 'Cybergnome', yacht: 'Gnome party yacht', duck: 'Rubber duck', goldcat: 'Golden cat', goldotter: 'Golden otter', kitty: 'Kitten',
  dragon: 'Dragon', mosasaur: 'Sea monster', ufo: 'UFO', robot: 'Giant robot', villain: 'Supervillain', reindeer: 'Flying reindeer',
  pirate: 'Pirate ship', viking: 'Viking longship', battleship: 'Battleship', ghost: 'Ghost ship', toy: 'Toy ship',
  catapult: 'Catapult', thrower: 'Bank thrower', lasercat: 'Laser cat', foreman: 'Gingerbread Foreman', crew: 'Gingerbread crew',
  bison: 'Bison', zebra: 'Zebra herd', muskox: 'Musk ox', camel: 'Camel', sheep: 'Stampeding sheep', gelcube: 'Gelatinous Cube', rust: 'Rust Monster', termite: 'Termite swarm', pylon: 'Magnet pylon',
};
export const BOSSES = { kraken: 'Kraken Queen', flagship: 'Dread Flagship', robodam: 'Robo Dam', serpent: 'Storm Serpent', titan: 'Magma Titan', crab: 'Clockwork Crab', mimic: 'Mega Mimic', admiral: 'Phantom Admiral', jelly: 'Glass Empress', spider: 'Silk Queen', junk: 'Scrap Goliath', pumpkin: 'Pumpkin King' };
export const BOOK_GOLD = 50; // for every new page in the book
export function bookSee(id) {
  if (meta.book.seen[id]) return false;
  meta.book.seen[id] = 1; save.coins += BOOK_GOLD; persist(); saveMeta();
  notice(`New in your collection book: ${CREATURES[id] || id}! +${BOOK_GOLD} gold`);
  return true;
}
export function bookBoss(id) { // returns true if this win earned its trophy (put on your boat right away if it has none)
  meta.book.bosses[id] = (meta.book.bosses[id] || 0) + 1; const t = 't_' + id, first = !!COSMETICS.trophy[t] && !meta.cos.owned.includes(t); if (first) { meta.cos.owned.push(t); if (!meta.cos.trophy) meta.cos.trophy = t; } saveMeta(); return first;
}
export const GOLD_AT = 10, trophyGold = id => (meta.book.bosses[String(id).slice(2)] || 0) >= GOLD_AT; // (a gold mount for beating it this many times)
export function bookCount() {
  const stages = Object.keys(THEMES).filter(t => save.seen?.[t]).length, creatures = Object.keys(CREATURES).filter(k => meta.book.seen[k]).length;
  const bosses = Object.keys(BOSSES).filter(k => meta.book.bosses[k]).length;
  return { have: stages + creatures + bosses, total: Object.keys(THEMES).length + Object.keys(CREATURES).length + Object.keys(BOSSES).length };
}

/* ---------- pets ---------- */
// The Mystery Pet Box: a random pet you don't have yet (null once you have all of them). Your first pet joins you right away.
export function buyPetBox() {
  if (save.coins < PET_BOX.cost) return null;
  const p = rollPet(meta.pets.owned);
  if (!p) return null;
  save.coins -= PET_BOX.cost; meta.pets.owned.push(p.id);
  if (!meta.pets.sel) meta.pets.sel = p.id;
  persist(); saveMeta(); return p;
}
export const petLv = id => levelOf(meta.pets.xp[id]); // { lv, have, need }
export function petLearn(id, xp) { // after a run; returns its new { lv, have, need, up } (up: it went up a level)
  if (!meta.pets.owned.includes(id)) return null; const was = petLv(id).lv; meta.pets.xp[id] = Math.min(1e6, (meta.pets.xp[id] || 0) + Math.max(0, Math.round(xp))); saveMeta(); const now = petLv(id); return { ...now, up: now.lv > was };
}
export function choosePet(id) { meta.pets.sel = id && meta.pets.owned.includes(id) ? id : ''; saveMeta(); }

/* ---------- blueprints ---------- */
export function saveBlueprint(i, design) { meta.blueprints[i] = { design: design.map(b => ({ c: b.c, r: b.r, t: b.t })), at: Date.now() }; saveMeta(); }
export function clearBlueprint(i) { meta.blueprints[i] = null; saveMeta(); }
// Loads as much of a blueprint as your parts allow (blocks you don't have enough of are left out) and says what's missing
export function loadBlueprint(i, GW, GH) {
  const bp = meta.blueprints[i];
  if (!bp) return null;
  const left = {}, design = [], missing = {};
  for (const b of bp.design) {
    if (b.c >= GW || b.r >= GH) { missing[b.t] = (missing[b.t] || 0) + 1; continue; }
    const have = b.t === 'core' ? 1 : owned(b.t);
    left[b.t] = left[b.t] ?? have;
    if (left[b.t] <= 0) { missing[b.t] = (missing[b.t] || 0) + 1; continue; }
    left[b.t]--; design.push({ ...b });
  }
  return { design, missing };
}

load();
for (const k of Object.keys(BOSSES)) if (meta.book.bosses[k] && COSMETICS.trophy['t_' + k] && !meta.cos.owned.includes('t_' + k)) meta.cos.owned.push('t_' + k); // (bosses beaten before there were trophies count too)
// players who already reached the treasure (here or in 3.0) start with River+1 open
if ((save.treasures || 0) > 0 && meta.plus < 1) { meta.plus = 1; saveMeta(); }
keepPacks(); // (needs the River+ level read above)
refreshQuests();
