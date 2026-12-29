// Player progress: coins, best distance, block inventory and the boat design.
// Kept in this browser only.
import { parseSynth } from './synth-data.js';
import { SPECIAL_SHOP, SPECIAL_PLUS, PARTS, STARTER, THEMES, BOAT_TIERS, PACKS, packCount, LEGENDARY, packUnlockAt, SHINY, SHINY_CHANCE } from './config.js';

const KEY = 'fyb-max-fun-v1';              // Max Fun's own save...
const MAIN_KEY = 'fyb-is-this-more-fun-v1';  // ...and the first time, it copies your progress from Float Your Boat 3.0, if there is any
// Old blocks -> the new 8-block list
const CONVERT = { stone: 'iron', metal: 'iron', plate: 'iron', obsidian: 'titanium', armor: 'titanium',
  wax: 'bumper', bone: 'spike', prow: 'spike', anchor: 'keel', shell: 'ward', shield: 'ward', roof: 'ward', alloy: 'ward', jammer: 'ward' };
function convertOld(s) {
  const inv = {};
  for (const [t, n] of Object.entries(s.inv || {})) { const k = CONVERT[t] || t; if (PARTS[k]) inv[k] = (inv[k] || 0) + n; }
  s.inv = inv;
  s.design = (s.design || []).map(b => ({ ...b, t: CONVERT[b.t] || b.t })).filter(b => PARTS[b.t]);
  return s;
}

function starterDesign() { // (the ship's wheel is on board, right behind the core)
  const d = [{ c: 6, r: 4, t: 'core' }];
  for (let c = 4; c <= 8; c++) d.push({ c, r: 3, t: 'wood' }, { c, r: 5, t: 'wood' });
  d.push({ c: 4, r: 4, t: 'wood' }, { c: 5, r: 4, t: 'helm' }, { c: 7, r: 4, t: 'wood' }, { c: 8, r: 4, t: 'wood' }, { c: 9, r: 4, t: 'wood' });
  return d;
}

export const save = { ...structuredClone(STARTER), achievements: [], gotHelm: true, design: starterDesign() };

/* ---------- save protection ----------
   The save lives in this browser's storage, where it can get corrupted or be edited by hand. Before the game
   uses it, every field is rebuilt from scratch: only known settings are copied (so nothing can sneak in extra
   properties or change how objects behave), numbers must be real and within sensible limits, block names must be
   real blocks, and boat cells must be on the build grid. Anything else is dropped or reset, so a bad save can't
   crash the game or put odd content on screen. */
const num = (v, lo, hi, def = lo) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : def);
const int = (v, lo, hi, def = lo) => Math.floor(num(v, lo, hi, def));
const bool = v => v === true;
const BAD_KEYS = ['__proto__', 'constructor', 'prototype'];
const word = v => typeof v === 'string' && /^[A-Za-z0-9_-]{1,40}$/.test(v) && !BAD_KEYS.includes(v);
const plain = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const realBlock = t => word(t) && Object.prototype.hasOwnProperty.call(PARTS, t);
function sanitize(s) {
  if (!plain(s)) return null;
  const out = {
    coins: int(s.coins, 0, 1e9), best: num(s.best, 0, 1e6), treasures: int(s.treasures, 0, 1e6),
    slots: int(s.slots, 1, 3, 1), musicVol: int(s.musicVol, 0, 100, 100), sfxVol: int(s.sfxVol, 0, 100, 100),
    musicOff: bool(s.musicOff), sfxOff: bool(s.sfxOff), narratorOff: bool(s.narratorOff), saver: bool(s.saver), flagOff: bool(s.flagOff), bgScene: word(s.bgScene) ? s.bgScene : 'river', captionSpeed: int(s.captionSpeed, 8, 40, 20),
    gotHelm: true, slow: bool(s.slow), opened: int(s.opened, 0, 9, 0), imported: bool(s.imported), boatTier: int(s.boatTier, 0, BOAT_TIERS.length - 1, 0), inv: {}, design: [], achievements: [], achievedAt: {}, stats: {}, lineBags: {},
  };
  if (Array.isArray(s.hadPacks)) out.hadPacks = [...new Set(s.hadPacks.filter(i => Number.isInteger(i) && i > 0 && i < PACKS.length))]; // packs opened under the old rules
  out.bestEndless = num(s.bestEndless, 0, 1e7); // furthest on the Endless River
  out.bestBuild = num(s.bestBuild, 0, 1e6); // furthest in Build-as-You-Go
  out.bestPlus = {}; if (s.bestPlus && typeof s.bestPlus === 'object') for (let L = 1; L <= 20; L++) if (s.bestPlus[L]) out.bestPlus[L] = num(s.bestPlus[L], 0, 1e6); // furthest on each River+ level
  // ⚗️ the Synthesizer (synth.js): the running job, and every result discovered (only real recipes are kept)
  const sy = plain(s.synth) ? s.synth : {}, ids = a => Array.isArray(a) ? [...new Set(a.filter(t => word(t) && parseSynth(t)))].slice(0, 20000) : [];
  out.synth = { job: null, found: ids(sy.found), deep: ids(sy.deep) };
  const j = sy.job;
  if (plain(j) && word(j.out) && parseSynth(j.out) && word(j.base) && word(j.trait)) out.synth.job = { out: j.out, base: j.base, trait: j.trait, start: num(j.start, 0, 1e14), end: num(j.end, 0, 1e14), rare: bool(j.rare) };
  if (plain(s.beaten)) { out.beaten = {}; for (const k of Object.keys(s.beaten)) if (word(k) && Object.prototype.hasOwnProperty.call(THEMES, k) && s.beaten[k] === true) out.beaten[k] = true; } // stages beaten at least once
  if (plain(s.seen)) { out.seen = { river: true }; for (const k of Object.keys(s.seen)) if (word(k) && Object.prototype.hasOwnProperty.call(THEMES, k) && s.seen[k] === true) out.seen[k] = true; }
  // (old saves name blocks that no longer exist; convertOld() turns them into today's blocks afterwards)
  if (plain(s.inv)) for (const k of Object.keys(s.inv)) if (word(k)) out.inv[k] = int(s.inv[k], 0, 99999);
  if (Array.isArray(s.design)) {
    const used = new Set(), { w: GW, h: GH } = BOAT_TIERS[out.boatTier];
    for (const b of s.design.slice(0, GW * GH)) {
      if (!plain(b) || !word(b.t)) continue;
      const c = int(b.c, -1, GW, -1), r = int(b.r, -1, GH, -1);
      if (c < 0 || c >= GW || r < 0 || r >= GH || used.has(c + ',' + r)) continue;
      used.add(c + ',' + r); out.design.push({ c, r, t: b.t });
    }
  }
  if (Array.isArray(s.achievements)) out.achievements = [...new Set(s.achievements.filter(word))].slice(0, 2000);
  if (plain(s.achievedAt)) for (const k of Object.keys(s.achievedAt)) if (word(k)) out.achievedAt[k] = num(s.achievedAt[k], 0, 1e14);
  if (plain(s.stats)) for (const k of Object.keys(s.stats)) if (word(k)) out.stats[k] = num(s.stats[k], 0, 1e12);
  if (plain(s.lineBags)) for (const k of Object.keys(s.lineBags)) if (word(k) && Array.isArray(s.lineBags[k])) out.lineBags[k] = s.lineBags[k].filter(i => Number.isInteger(i) && i >= 0 && i < 1000).slice(0, 1000);
  if (typeof s.hardBest === 'number') out.hardBest = num(s.hardBest, 0, 1e6); // only read by the old-save upgrade below
  return out;
}
const readJSON = key => { try { return JSON.parse(localStorage.getItem(key) || 'null'); } catch (e) { return null; } };

try {
  let s = sanitize(readJSON(KEY));
  if (!s) { const m = sanitize(readJSON(MAIN_KEY)); if (m) { s = m; s.imported = true; } }
  if (s && s.inv) {
    Object.assign(save, s); if (!s.hadPacks) delete save.hadPacks; // (meta.js fills it in: it knows your River+ level)
    // You only ever need one ship's wheel. Older saves get one if they had none; extra wheels become stone blocks.
    ensureWheels();
    save.stats = save.stats || {};
    // first-time stage bonus: saves from before it existed count every stage they've already been to as beaten
    if (!save.beaten) save.beaten = Object.fromEntries(Object.keys(save.seen || { river: true }).map(k => [k, true]));
    // v3.0: stages are random and parts/packs unlock by stage theme. Older saves: count stages already reached.
    if (!s.seen) {
      save.seen = { river: true };
      const b = save.best || 0, hb = s.hardBest || 0, ho = (s.treasures || 0) > 0;
      if (b >= 3200) save.seen.pirate = true; if (b >= 8000) save.seen.candy = true;
      if (b >= 13600) save.seen.dragon = true; if (b >= 19200) save.seen.space = true;
      if (ho) save.seen.alien = true; if (ho && hb >= 3200) save.seen.prehistoric = true;
      if (ho && hb >= 8000) save.seen.viking = true; if (ho && hb >= 13600) save.seen.medieval = true;
      if (ho && hb >= 19200) save.seen.modern = true;
    }
    for (const k of ['hardBest', 'hardTreasures', 'course']) delete save[k];
    convertOld(save); // drop or convert parts that no longer exist
    save.design = save.design.filter(b => realBlock(b.t) && !PARTS[b.t].hidden);
    for (const k of Object.keys(save.inv)) if (!realBlock(k) || PARTS[k].hidden) delete save.inv[k];
    { // a boat needs exactly one core: keep the first, or add one in the middle (or the first free cell)
      let seen = false; save.design = save.design.filter(b => b.t !== 'core' || (!seen && (seen = true)));
      if (!seen) {
        const taken = new Set(save.design.map(b => b.c + ',' + b.r)); let at = { c: 6, r: 4 };
        const GW = gridW(), GH = gridH();
        if (taken.has('6,4')) for (let r = 0; r < GH && at.c === 6; r++) for (let c = 0; c < GW; c++) if (!taken.has(c + ',' + r)) { at = { c, r }; break; }
        save.design.push({ ...at, t: 'core' });
      }
    }
    // never more of a block on the boat than you own (fixes boats left with '-1 left' blocks)
    fitDesignToInv();
    save.slots = save.slots || 1;
    // at most `slots` different active types on the boat
    const types = []; save.design = save.design.filter(b => { const a = PARTS[b.t].active; if (!a || types.includes(a)) return true; if (types.length >= save.slots) return false; types.push(a); return true; });
  }
} catch (e) { /* storage unavailable: play without saving */ }

// Wipe all progress and start a new game. Sound settings and the commentator choice are kept.
export function resetProgress() {
  const keep = { musicOff: save.musicOff, sfxOff: save.sfxOff, musicVol: save.musicVol, sfxVol: save.sfxVol, narratorOff: save.narratorOff, captionSpeed: save.captionSpeed };
  try { localStorage.setItem(KEY, JSON.stringify({ ...structuredClone(STARTER), achievements: [], gotHelm: true, design: starterDesign(), ...keep })); } catch (e) { /* ignore */ }
  location.reload();
}

export function persist() {
  try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { /* ignore */ }
}

export const owned = t => (t === 'core' ? 1 : save.inv[t] || 0);
// Stage themes you've reached at least once (they unlock stage parts and packs)
export const seenTheme = th => !!(save.seen && save.seen[th]);
// Unlocked by reaching its stage or distance, or simply by owning one (a stage reward or pack can hand you
// a block early, and anything you own should be usable)
export const isActive = t => !!PARTS[t]?.active;
// Blocks only come from packs: you can build with a block once you own one
export const unlocked = t => owned(t) > 0;
export const packFor = t => { t = PARTS[t]?.base || t; return PACKS.find(p => p.weights[t] || (p.ultra && p.ultra[t]) || (p.legendary && LEGENDARY.includes(t))); };
export const unlockText = t => { if (SPECIAL_SHOP[t]) return `Buy it in the Shop (${SPECIAL_SHOP[t].toLocaleString('en-US')} gold${SPECIAL_PLUS[t] ? `, needs River+${SPECIAL_PLUS[t]}` : ''})`; const p = packFor(t); return p ? `Find in the ${p.name}` : 'Not in any pack'; };
// River+ level unlocked so far (meta.js plugs this in; save.js can't import meta.js, which imports it)
let plusLevel = () => 0;
export const setPlusLevel = f => { plusLevel = f; };
export const plusUnlocked = () => plusLevel();
// packs open by stage, or by beating a River+. hadPacks: the ones a game had open before 12.6 moved them (by number); those stay open
export const packOpen = p => (p.plus ? plusLevel() >= p.plus : save.best >= packUnlockAt(p)) || !!save.hadPacks?.includes(PACKS.indexOf(p));
export const packHow = p => (p.plus ? `Beat River+${p.plus - 1}` : `Reach stage ${p.stage + 1}`); // what to do to open it
const OLD_PACKS = [[0], [7600], [16400], [25200], [38400], [38400, 3]]; // [metres, River+ level] before 12.6
export function keepPacks() { if (Array.isArray(save.hadPacks)) return; save.hadPacks = OLD_PACKS.map(([m, l = 0], i) => (save.best >= m && plusLevel() >= l ? i : -1)).filter(i => i > 0); persist(); }
// Open a pack: 5 to 10 blocks (Driftwood Crate) or 5 to 7 (other packs), by the pack's weights. A Legendary Trove's first block is always legendary.
export function rollPack(p) {
  const counts = packCount(p);
  let r = Math.random(), n = counts[0][0];
  for (const [k, w] of counts) { if (r < w) { n = k; break; } r -= w; }
  const list = Object.entries(p.weights), total = list.reduce((a, [, w]) => a + w, 0), got = {};
  for (let i = 0; i < n; i++) {
    let t;
    if (p.legendary && i === 0) t = LEGENDARY[Math.floor(Math.random() * LEGENDARY.length)];
    else { let x = Math.random() * total; for (const [k, w] of list) { x -= w; if (x <= 0) { t = k; break; } } t = t || list[0][0]; }
    if (SHINY[t] && Math.random() < SHINY_CHANCE) t = SHINY[t]; // ✨ rare shiny version
    got[t] = (got[t] || 0) + 1;
  }
  // ultra-rare drop: a small chance per pack that one block is swapped for it
  for (const [u, chance] of Object.entries(p.ultra || {})) if (Math.random() < chance) {
    const k = Object.keys(got)[0]; if (--got[k] <= 0) delete got[k];
    got[u] = (got[u] || 0) + 1;
  }
  return got;
}
// Different active types on a boat design (the ship's wheel counts), and how many you may use
export const activeTypes = design => [...new Set(design.map(b => PARTS[b.t]?.active).filter(Boolean))];
export const slots = () => save.slots || 1;
// Boat size: block limit and build grid, from the bigger-boat upgrades bought in the Shop
export function boatTier() { return BOAT_TIERS[Math.min(BOAT_TIERS.length - 1, save.boatTier || 0)]; }
export function gridW() { return boatTier().w; }
export function gridH() { return boatTier().h; }
export function maxBlocks() { return boatTier().max; }
// Buying the next size: the boat moves down a row or so to stay centred in the taller grid
export function upgradeBoat() {
  const next = BOAT_TIERS[(save.boatTier || 0) + 1];
  if (!next) return false;
  save.boatTier = (save.boatTier || 0) + 1;
  save.design = save.design.map(b => ({ ...b, r: b.r + (next.shift || 0) }));
  return true;
}
// A ship's wheel is only ever handed out if you have none; after that rewards and packs give something else
export const ONCE = ['helm'];
// You always have exactly 5 ship's wheels (none more from rewards or packs), and up to 5 on the boat
// (a plain number here: this runs while the save is first loading, before constants further down exist)
export function ensureWheels() {
  save.inv.helm = 5;
  let n = 0; save.design = save.design.filter(b => b.t !== 'helm' || ++n <= 5);
}
export const skipReward = t => ONCE.includes(t) && owned(t) > 0;
export const placed = t => save.design.filter(b => b.t === t).length;
export const remaining = t => owned(t) - placed(t);
// Takes blocks off the boat when it holds more of a block than you own (e.g. both blocks used up by the Synthesizer
// while they were on the boat): the copies farthest from the core come off first. Returns how many came off.
export function fitDesignToInv() {
  const core = save.design.find(b => b.t === 'core') || { c: 0, r: 0 };
  const far = b => (b.c - core.c) ** 2 + (b.r - core.r) ** 2;
  let off = 0;
  for (const t of new Set(save.design.map(b => b.t))) {
    if (t === 'core') continue;
    // (counted here directly: this also runs while the save is first loaded, before owned()/placed() exist)
    let extra = save.design.filter(b => b.t === t).length - (save.inv[t] || 0);
    if (extra <= 0) continue;
    const drop = new Set(save.design.filter(b => b.t === t).sort((a, b) => far(b) - far(a)).slice(0, extra));
    save.design = save.design.filter(b => !drop.has(b)); off += drop.size;
  }
  return off;
}
export const addParts = (t, n) => { save.inv[t] = (save.inv[t] || 0) + n; };
