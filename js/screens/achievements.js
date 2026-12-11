// Achievements tab: every achievement, with the ones you've earned (from all runs) first.
// Each one can only be earned once per save.
import { ACHIEVEMENTS } from '../game/lines.js';
import { save } from '../save.js';
import { $ } from '../util.js';

const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const when = ms => ms ? new Date(ms).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : '';

export function renderAchievements() {
  const got = new Set(save.achievements || []), at = save.achievedAt || {};
  const ids = Object.keys(ACHIEVEMENTS);
  const earned = ids.filter(id => got.has(id)).sort((a, b) => (at[b] || 0) - (at[a] || 0));
  const locked = ids.filter(id => !got.has(id));
  const card = (id, has) => {
    const a = ACHIEVEMENTS[id];
    return `<div class="acard ${has ? 'earned' : 'no'}">
      <h3>${esc(a.title)}</h3>
      <div class="ad">${esc(a.desc)}</div>
      ${has ? `<div class="ar">+${a.gold || 0} gold, plus ${esc(a.reward)}</div>${at[id] ? `<div class="aw">Earned ${when(at[id])}</div>` : ''}` : `<div class="aw">Not earned yet · worth ${a.gold || 0} gold</div>`}
    </div>`;
  };
  $('achlist').innerHTML = `
    <div class="achhead"><h2>Achievements</h2><p>${earned.length} of ${ids.length} earned · ${earned.reduce((t, id) => t + (ACHIEVEMENTS[id].gold || 0), 0)} gold won</p></div>
    <div class="achbar"><i style="width:${Math.round(earned.length / ids.length * 100)}%"></i></div>
    <div class="achgrid">${earned.map(id => card(id, true)).join('')}${locked.map(id => card(id, false)).join('')}</div>
    ${earned.length ? '' : '<p class="small" style="margin-top:12px">No achievements yet. The System AI is watching, waiting, and frankly a little bored.</p>'}`;
}
