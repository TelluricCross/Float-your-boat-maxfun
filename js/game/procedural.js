// Stage 9 of every run is the "procedural" stage (players see it as CRAZY STAGE): a new stage stitched together
// each run from random parts of other stages: the look (colours, and dry ground if that stage has it) from one,
// the rocks from another, the bank scenery from a third, and the hazards of three more stages piled together.
// The Daily River uses a seeded random, so everyone gets the same Crazy Stage that day.
import { THEMES, RANDOM_THEMES, TREASURE_THEMES } from '../config.js';
import { MEGA_THEMES, HARD_RULES } from './mega-themes.js';

export const PROC_SLOT = 8; // stage 9 (index 0 = stage 1)
const LOOK = ['land', 'bank', 'water', 'deep', 'tree', 'ground'];
const NOT_HAZARD = new Set([...LOOK, 'name', 'rockStyle', 'decor', 'decor2', 'hard', 'wrecks', 'treasure', 'chill', 'coins', 'flowMul', 'procedural', 'decorFrom', 'parts',
  'lanes', 'traffic', 'carSkin', 'walkers', 'walkerSkins', 'half', 'bend', 'boss']); // city traffic/people and canyon shapes stay with their own stages
const BASE = { ...MEGA_THEMES.procedural };

export function placeProcedural(themes, rng = Math.random) {
  if (themes.length <= PROC_SLOT) return themes;
  const out = themes.slice(), old = out[PROC_SLOT];
  if (TREASURE_THEMES.includes(old)) { // keep the treasure stage: move it to another normal stage
    const ok = out.map((k, i) => i).filter(i => i > 0 && i !== PROC_SLOT && !HARD_RULES.slots.includes(i));
    out[ok[Math.floor(rng() * ok.length)]] = old;
  }
  out[PROC_SLOT] = 'procedural';
  rollProcedural(rng);
  return out;
}

export function rollProcedural(rng = Math.random, id = 'procedural') {
  const pick = list => list[Math.floor(rng() * list.length)];
  const normal = RANDOM_THEMES.filter(k => !THEMES[k].hard && !THEMES[k].procedural && !THEMES[k].treasure);
  const any = RANDOM_THEMES.filter(k => !THEMES[k].procedural && !THEMES[k].treasure);
  const look = pick(normal), rocks = pick(normal), decor = pick(normal);
  const sources = [pick(normal), pick(normal), pick(any)]; // the last one may be a hard stage
  const P = THEMES[id];
  for (const k of Object.keys(P)) delete P[k];
  Object.assign(P, BASE, id === 'procedural' ? {} : { crazyOf: 'procedural' });
  for (const k of LOOK) if (THEMES[look][k] !== undefined) P[k] = THEMES[look][k];
  P.rockStyle = THEMES[rocks].rockStyle || rocks;
  P.decorFrom = decor;
  for (const s of sources) for (const [k, v] of Object.entries(THEMES[s])) {
    if (NOT_HAZARD.has(k)) continue;
    P[k] = typeof v === 'number' && typeof P[k] === 'number' ? Math.max(P[k], v) : v; // densities: the bigger one
  }
  if (P.ground && !P.herd && !P.bisonCount) { P.bisonCount = 2; P.herd = THEMES[look].herd || 'bison'; } // dry land always gets a herd
  P.parts = { look, rocks, decor, hazards: sources }; // (for testing)
  return P;
}
