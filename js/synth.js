// ⚗️ The Synthesizer: put a base block and a trait block in, wait, and get a synthesized block out (rules in synth-data.js).
// State lives in save.synth: { job, found, deep }
//   job    the one synthesis running: { out (result id), base, trait, start, end (ms), rare (a 3rd block joined) } or null
//   found  every Gen I result discovered (normal versions: the codex counts these, out of CODEX_TOTAL)
//   deep   Gen II and III results discovered
import { PARTS } from './config.js';
import { save, persist, owned, fitDesignToInv } from './save.js';
import { meta, saveMeta } from './meta.js';
import { SYN, SYN_BASIC, SYN_ACTIVE, TRAITS, parseSynth, synthId, isSynth, CODEX_TOTAL } from './synth-data.js';

export { CODEX_TOTAL };
export const SYNTH_TIME = { min: 5, max: 120, genX: [1, 1, 1.5, 2], pearlPer: 10 }; // minutes; Gen II takes 1.5x, Gen III 2x; 1 Pearl skips 10 minutes
export const state = () => (save.synth ||= { job: null, found: [], deep: [] });

// what a block is to the synthesizer
const plain = t => String(t).replace(/^shiny_/, '');
const isShiny = t => /^shiny_/.test(t) || /^syn\ds/.test(t);
export function kindOf(t) {
  if (isSynth(t)) return 'synth';
  const p = plain(t);
  if (SYN_BASIC.includes(p)) return 'basic';
  if (SYN_ACTIVE.includes(p)) return 'active';
  return null; // the core, wheels, planks, autodrive... can't be synthesized
}
export const canUse = t => !!kindOf(t) && !(kindOf(t) === 'synth' && parseSynth(t).reinforced);

// Works out the result of base + trait (before any rare 3rd block). drop = which trait to drop when the base already has 3.
// Returns { ok: true, R (recipe), id } or { ok: false, why }
export function plan(base, trait, drop = -1) {
  if (!base || !trait) return { ok: false, why: 'Put a block in each slot.' };
  const kb = kindOf(base), kt = kindOf(trait);
  if (!kb || !kt) return { ok: false, why: 'That block can\'t be synthesized.' };
  if (kt !== 'basic') return { ok: false, why: kt === 'active' ? 'Active blocks can only go in the base slot.' : 'Synthesized blocks can only go in the base slot.' };
  const need = base === trait ? 2 : 1;
  if (owned(base) < need || owned(trait) < 1) return { ok: false, why: base === trait ? 'You need two of that block.' : 'You don\'t have that block.' };
  const shiny = isShiny(base) || isShiny(trait), tp = plain(trait);
  let R;
  if (kb === 'synth') {
    const B = parseSynth(base);
    if (B.reinforced) return { ok: false, why: 'Reinforced blocks are finished: they can\'t be synthesized again.' };
    if (B.gen >= SYN.maxGen) return { ok: false, why: 'Gen III is as far as a block can go.' };
    if (B.traits.includes(tp) || B.base === tp) return { ok: false, why: `It already has the ${TRAITS[tp].adj} trait.` };
    let traits = [...B.traits];
    if (traits.length >= SYN.maxTraits) { if (drop < 0 || drop >= traits.length) return { ok: false, why: 'It already has 3 traits: pick one to drop.', needDrop: true }; traits.splice(drop, 1); }
    R = { gen: B.gen + 1, shiny: shiny || B.shiny, base: B.base, traits: [...traits, tp] };
  } else {
    const bp = plain(base);
    if (bp === tp) R = { gen: 1, shiny, base: bp, traits: [tp] }; // Reinforced
    else R = { gen: 1, shiny, base: bp, traits: [tp] };
  }
  const id = synthId(R);
  if (!PARTS[id]) return { ok: false, why: 'That combination doesn\'t work.' };
  return { ok: true, R, id };
}

export function minutesFor(base, trait, R) {
  const hp = Math.max(PARTS[base]?.hp || 40, PARTS[trait]?.hp || 40);
  const m = SYNTH_TIME.min + Math.max(0, Math.min(1, (hp - 35) / (137 - 35))) * (SYNTH_TIME.max - SYNTH_TIME.min);
  return Math.round(m * SYNTH_TIME.genX[R.gen]);
}

// Starts a synthesis: both blocks are used up. Returns the job, or null.
export function start(base, trait, drop = -1) {
  const S = state(); if (S.job) return null;
  const P = plan(base, trait, drop); if (!P.ok) return null;
  let R = P.R, rare = false;
  // the rare 3rd block: a random extra trait joins in for free (Gen I non-reinforced, or any result with room for one)
  if (P.R.base !== P.R.traits[0] && R.traits.length < SYN.maxTraits && Math.random() < SYN.rareThird) {
    const pool = SYN_BASIC.filter(t => t !== R.base && !R.traits.includes(t));
    R = { ...R, traits: [...R.traits, pool[Math.floor(Math.random() * pool.length)]] }; rare = true;
  }
  save.inv[base] -= 1; save.inv[trait] -= 1;
  for (const t of [base, trait]) if (save.inv[t] <= 0) delete save.inv[t];
  // if those blocks were on the boat, take them off it (farthest from the core first)
  fitDesignToInv();
  const now = Date.now(), mins = minutesFor(base, trait, R);
  S.job = { out: synthId(R), base, trait, start: now, end: now + mins * 60e3, rare };
  persist();
  return S.job;
}
export const leftMs = () => { const j = state().job; return j ? Math.max(0, j.end - Date.now()) : 0; };
export const ready = () => !!state().job && leftMs() === 0;
export const skipCost = () => Math.max(1, Math.ceil(leftMs() / 60e3 / SYNTH_TIME.pearlPer));
export function skip() { // pay Pearls to finish now
  const c = skipCost(); if (!state().job || ready() || (meta.fish?.pearls || 0) < c) return false;
  meta.fish.pearls -= c; saveMeta(); state().job.end = Date.now(); persist(); return true;
}
// Collects the finished block. Returns { id, rare, newFind } or null.
export function collect() {
  const S = state(), j = S.job; if (!j || !ready()) return null;
  save.inv[j.out] = (save.inv[j.out] || 0) + 1;
  const R = parseSynth(j.out), key = j.out.replace(/^syn(\d)s/, 'syn$1'); // the codex counts the normal version
  const list = R.gen === 1 ? S.found : S.deep, newFind = !list.includes(key);
  if (newFind) list.push(key);
  S.job = null; persist();
  return { id: j.out, rare: j.rare, newFind };
}
export const codex = () => ({ found: state().found.length, total: CODEX_TOTAL, deep: state().deep.length });
export const synthDot = () => ready();
