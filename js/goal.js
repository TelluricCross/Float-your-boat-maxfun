// 🎯 The next goal: always one clear thing to aim for, on the Build tab and at the end of a run.
import { $, fmt } from './util.js';
import { save, packOpen, packHow, slots } from './save.js';
import { meta, PLUS_MAX } from './meta.js';
import { PACKS, SLOTS, SLOT_PRICES, BOAT_TIERS, NORMAL_GOAL, goalFor, packUnlockAt } from './config.js';
import { nextStep, stepReady, sailed } from './unlocks.js';
import { REGIONS, regionCount } from './regions.js';
import { showScreen } from './ui/shell.js';

export function nextGoal() {
  const s = nextStep(), m = (have, need) => ({ have: Math.min(have, need), need });
  if (s) { if (stepReady(s)) return { icon: s.icon, text: `Sail once more to open <b>${s.name}</b>`, have: 0, need: 1, go: 'launch' }; const left = s.runs - sailed(); return { icon: s.icon, text: `Beat stage ${s.stages} to open <b>${s.name}</b>`, sub: `or sail ${left} more run${left === 1 ? '' : 's'}`, ...m(save.best, SLOTS[s.stages].start), unit: 'm', go: 'launch' }; }
  const p = PACKS.find(q => !q.plus && !packOpen(q)); if (p) return { icon: '📦', text: `${packHow(p)} to unlock the <b>${p.name}</b>`, ...m(save.best, packUnlockAt(p)), unit: 'm', go: 'launch' };
  if (!save.treasures) return { icon: '💰', text: 'Reach the <b>treasure</b> at the end of stage 10', ...m(save.best, NORMAL_GOAL), unit: 'm', go: 'launch' };
  const b = BOAT_TIERS[(save.boatTier || 0) + 1]; if (b && meta.plus >= (b.plus || 0)) return save.coins >= b.cost ? { icon: '🚢', text: `You can afford a <b>bigger boat</b>: ${b.max} blocks!`, have: 1, need: 1, go: 'shop' } : { icon: '🚢', text: `Save up for a <b>bigger boat</b> (${b.max} blocks)`, ...m(save.coins, b.cost), unit: 'gold', go: 'shop' };
  const sl = SLOT_PRICES[slots() - 1]; if (sl) return { icon: '💥', text: save.coins >= sl ? `You can afford <b>active slot ${slots() + 1}</b>!` : `Save up for <b>active slot ${slots() + 1}</b>`, ...m(save.coins, sl), unit: 'gold', go: 'shop' };
  if (meta.plus < PLUS_MAX) return { icon: '⭐', text: `Win the River at <b>${meta.plus ? 'River+' + meta.plus : 'Normal'}</b> to unlock ${[`<b>River+${meta.plus + 1}</b>`, ...PACKS.filter(p => p.plus === meta.plus + 1 && !packOpen(p)).map(p => `the <b>${p.name}</b>`)].join(', ').replace(/, ([^,]*)$/, ' and $1')}`, ...m(save.bestPlus?.[meta.plus] || (meta.plus ? 0 : save.best), goalFor(meta.plus)), unit: 'm', go: 'launch' };
  const R = REGIONS.map(r => ({ r, ...regionCount(r.id) })).filter(q => q.have < q.total).sort((a, c) => c.have / c.total - a.have / a.total)[0];
  if (R) return { icon: R.r.icon, text: `Beat ${R.total - R.have} more stage${R.total - R.have === 1 ? '' : 's'} in <b>${R.r.name}</b>`, have: R.have, need: R.total, unit: 'stages', go: 'map' };
  return { icon: '🏆', text: 'Beat your best <b>Endless River</b>', have: 1, need: 1, go: 'launch' };
}
const bar = g => `<i class="goalbar"><i style="width:${Math.round(g.have / g.need * 100)}%"></i></i>`, num = g => (g.unit ? `${fmt(g.have)} / ${fmt(g.need)}${g.unit === 'gold' ? ' gold' : g.unit === 'm' ? ' m' : ''}` : '');
export function renderGoal() {
  const el = $('goal'); if (!el) return; const g = nextGoal();
  el.innerHTML = `<span class="goalic">${g.icon}</span><span class="goaltx"><small>Next goal</small><span>${g.text}${g.sub ? ` <em>${g.sub}</em>` : ''}</span>${bar(g)}</span><span class="goaln">${num(g)}</span>`; el.onclick = () => showScreen(g.go);
}
export const goalLine = () => { const s = nextStep(), g = stepReady(s) ? { icon: s.icon, text: `Something new is open: <b>${s.name}</b>!`, have: 1, need: 1 } : nextGoal(); return `<div class="goal inrun"><span class="goalic">${g.icon}</span><span class="goaltx"><small>${stepReady(s) ? 'New' : 'Next goal'}</small><span>${g.text}${g.sub ? ` <em>${g.sub}</em>` : ''}</span>${bar(g)}</span></div>`; };
