// Max Fun: the things outside a run that keep you coming back.
//   daily quests (3 a day, same for everyone on that day), the login streak, the Daily River (a set course per day),
//   River+ difficulty levels, cosmetics (wake trails, flags, paint), the collection book and saved boat blueprints.
// Kept in its own save slot (KEY) next to the main save, and checked field by field when it loads.
import { save, persist, addParts, owned, rollPack, packOpen } from './save.js';
import { PARTS, THEMES, ACTIVE_SHOP, PACKS, RANDOM_THEMES, TREASURE_THEMES } from './config.js';
import { PETS, PET_BY_ID, PET_BOX, rollPet } from './game/pets.js';
import { limitHard } from './game/mega-themes.js';
import { placeProcedural } from './game/procedural.js';

const KEY = 'fyb-max-fun-meta-v1';

export const meta = {
  streak: 0, lastDay: '', streakPeak: 0,
  quests: { day: '', list: [], bonus: false },
  daily: { day: '', best: 0, runs: 0 },
  cos: { owned: [], trail: '', flag: '', paint: '' },
  plus: 0, plusSel: 0, plusWins: [0, 0, 0, 0, 0, 0],
  book: { seen: {}, bosses: {} },
  blueprints: [null, null, null, null, null],
  pets: { owned: [], sel: '' },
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
    if (Array.isArray(s.quests.list)) meta.quests.list = s.quests.list.slice(0, 3).filter(q => plain(q) && word(q.id) && QUESTS.some(Q => Q.id === q.id))
      .map(q => ({ id: q.id, need: int(q.need, 1, 1e7, 1), prog: num(q.prog, 0, 1e9), done: q.done === true }));
  }
  if (plain(s.daily)) { meta.daily.day = day(s.daily.day); meta.daily.best = num(s.daily.best, 0, 1e6); meta.daily.runs = int(s.daily.runs, 0, 1e5); }
  if (plain(s.cos)) {
    const all = Object.values(COSMETICS).flatMap(k => Object.keys(k));
    meta.cos.owned = Array.isArray(s.cos.owned) ? [...new Set(s.cos.owned.filter(id => word(id) && all.includes(id)))] : [];
    for (const k of ['trail', 'flag', 'paint']) meta.cos[k] = word(s.cos[k]) && has(COSMETICS[k], s.cos[k]) && meta.cos.owned.includes(s.cos[k]) ? s.cos[k] : '';
    // the pixel editor's colours, one per build-grid square ("column,row": "#rrggbb")
    meta.cos.pix = {};
    if (plain(s.cos.pix)) for (const [k, v] of Object.entries(s.cos.pix).slice(0, 600)) if (/^\d{1,2},\d{1,2}$/.test(k) && /^#[0-9a-f]{6}$/i.test(v)) meta.cos.pix[k] = v;
  }
  meta.plus = int(s.plus, 0, PLUS_MAX); meta.plusSel = Math.min(meta.plus, int(s.plusSel, 0, PLUS_MAX));
  if (Array.isArray(s.plusWins)) meta.plusWins = Array.from({ length: PLUS_MAX + 1 }, (_, i) => int(s.plusWins[i], 0, 1e6));
  if (plain(s.book)) for (const part of ['seen', 'bosses']) if (plain(s.book[part])) for (const k of Object.keys(s.book[part])) if (word(k)) meta.book[part][k] = int(s.book[part][k], 0, 1e7);
  if (plain(s.pets)) {
    meta.pets.owned = Array.isArray(s.pets.owned) ? [...new Set(s.pets.owned.filter(id => word(id) && has(PET_BY_ID, id)))] : [];
    meta.pets.sel = word(s.pets.sel) && meta.pets.owned.includes(s.pets.sel) ? s.pets.sel : '';
  }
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
export const QUESTS = [
  { id: 'coins',   text: n => `Pick up ${n} coins`, needs: [150, 300, 500], key: 'coins' },
  { id: 'rocks',   text: n => `Smash ${n} rocks`, needs: [20, 40, 70], key: 'rocks' },
  { id: 'logs',    text: n => `Break ${n} logs or barrels`, needs: [10, 20], key: 'logs' },
  { id: 'ships',   text: n => `Sink ${n} enemy ship${n > 1 ? 's' : ''}`, needs: [2, 4], key: 'ships' },
  { id: 'stages',  text: n => `Clear ${n} stages`, needs: [5, 10, 15], key: 'stages' },
  { id: 'dist',    text: n => `Reach ${n.toLocaleString()} m in one run`, needs: [8000, 15000, 25000], key: 'dist', best: true },
  { id: 'combo',   text: n => `Reach a x${n} combo`, needs: [2, 3], key: 'comboMult', best: true },
  { id: 'sponsor', text: n => `Open ${n} sponsor box${n > 1 ? 'es' : ''}`, needs: [1, 3], key: 'sponsor' },
  { id: 'boss',    text: () => 'Defeat a boss', needs: [1], key: 'boss' },
  { id: 'perks',   text: n => `Pick ${n} upgrades`, needs: [6, 12], key: 'perks' },
  { id: 'clean',   text: n => `Clear ${n} stage${n > 1 ? 's' : ''} without a scratch`, needs: [1, 2], key: 'cleanStages' },
  { id: 'daily',   text: () => 'Sail the Daily River', needs: [1], key: 'dailyRuns' },
  { id: 'actives', text: n => `Use active blocks ${n} times`, needs: [10, 20], key: 'activesUsed' },
  { id: 'treasure',text: () => 'Finish all 10 stages', needs: [1], key: 'win' },
];
export const QUEST_GOLD = [300, 500, 800]; // by how hard the quest is (its place in needs)
export const QUEST_BONUS = 1000;             // for finishing all three
export const questDef = id => QUESTS.find(q => q.id === id);
export function questReward(q) { const d = questDef(q.id); return QUEST_GOLD[Math.max(0, d.needs.indexOf(q.need))] || QUEST_GOLD[0]; }

export function refreshQuests() {
  const t = today();
  if (meta.quests.day === t && meta.quests.list.length === 3) return;
  const rng = seeded('quests ' + t), pool = [...QUESTS];
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  meta.quests = { day: t, bonus: false, list: pool.slice(0, 3).map(q => ({ id: q.id, need: q.needs[Math.floor(rng() * q.needs.length)], prog: 0, done: false })) };
  saveMeta();
}

export function questEvent(key, n = 1) {
  refreshQuests();
  let changed = false;
  for (const q of meta.quests.list) {
    const d = questDef(q.id);
    if (q.done || d.key !== key) continue;
    q.prog = d.best ? Math.max(q.prog, n) : q.prog + n; changed = true;
    if (q.prog >= q.need) {
      q.done = true; const gold = questReward(q); save.coins += gold;
      notice(`Quest done: ${d.text(q.need)}! +${gold.toLocaleString()} gold`);
    }
  }
  if (changed && !meta.quests.bonus && meta.quests.list.every(q => q.done)) {
    meta.quests.bonus = true; save.coins += QUEST_BONUS;
    notice(`All 3 daily quests done! +${QUEST_BONUS.toLocaleString()} bonus gold`);
  }
  if (changed) { persist(); saveMeta(); }
}

/* ---------- Daily River ---------- */
// The same course for everyone on the same day (the river layout inside each stage still varies a little).
export function dailyThemes(t = today()) {
  const rng = seeded('river ' + t), pool = [...RANDOM_THEMES];
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  const picks = pool.slice(0, 9);
  if (rng() < 0.25) picks[Math.floor(rng() * 9)] = TREASURE_THEMES[Math.floor(rng() * TREASURE_THEMES.length)]; // a better chance of treasure
  return placeProcedural(limitHard(['river', ...picks], RANDOM_THEMES, rng), rng); // (stages 4 and 7 are always hard, stage 9 is the Crazy Stage)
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
  },
};
export function buyCos(kind, id) {
  const c = COSMETICS[kind]?.[id];
  if (!c || meta.cos.owned.includes(id) || save.coins < c.cost) return false;
  save.coins -= c.cost; meta.cos.owned.push(id); meta.cos[kind] = id;
  persist(); saveMeta(); return true;
}
export function equipCos(kind, id) {
  if (id && !meta.cos.owned.includes(id)) return;
  meta.cos[kind] = meta.cos[kind] === id ? '' : id; saveMeta();
}

/* ---------- collection book ---------- */
export const CREATURES = {
  otter: 'Otter', panda: 'Panda', duck: 'Rubber duck', goldcat: 'Golden cat', goldotter: 'Golden otter', kitty: 'Kitten',
  dragon: 'Dragon', mosasaur: 'Sea monster', ufo: 'UFO', robot: 'Giant robot', villain: 'Supervillain', reindeer: 'Flying reindeer',
  pirate: 'Pirate ship', viking: 'Viking longship', battleship: 'Battleship', ghost: 'Ghost ship', toy: 'Toy ship',
  catapult: 'Catapult', thrower: 'Bank thrower', lasercat: 'Laser cat', foreman: 'Gingerbread Foreman', crew: 'Gingerbread crew',
  bison: 'Bison', zebra: 'Zebra herd', muskox: 'Musk ox', camel: 'Camel', sheep: 'Stampeding sheep', gelcube: 'Gelatinous Cube', rust: 'Rust Monster', termite: 'Termite swarm', pylon: 'Magnet pylon',
};
export const BOSSES = { kraken: 'Kraken Queen', flagship: 'Dread Flagship', robodam: 'Robo Dam' };
export const BOOK_GOLD = 50; // for every new page in the book
export function bookSee(id) {
  if (meta.book.seen[id]) return false;
  meta.book.seen[id] = 1; save.coins += BOOK_GOLD; persist(); saveMeta();
  notice(`New in your collection book: ${CREATURES[id] || id}! +${BOOK_GOLD} gold`);
  return true;
}
export function bookBoss(id) { meta.book.bosses[id] = (meta.book.bosses[id] || 0) + 1; saveMeta(); }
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
// players who already reached the treasure (here or in 3.0) start with River+1 open
if ((save.treasures || 0) > 0 && meta.plus < 1) { meta.plus = 1; saveMeta(); }
refreshQuests();
