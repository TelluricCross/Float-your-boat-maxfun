// Parts screen: every block, its stats, and which pack it comes from.
import { PARTS, ORDER, THEMES, SHINY } from '../config.js';
import { $, fmt } from '../util.js';
import { owned, unlocked, unlockText } from '../save.js';
import { paintIcons } from '../art.js';

export function renderParts() {
  // each block, followed by its ✨ shiny version once you own one
  $('plist').innerHTML = ORDER.flatMap(t => SHINY[t] && owned(SHINY[t]) ? [t, SHINY[t]] : [t]).map(t => {
    const p = PARTS[t], u = unlocked(t);
    const tags = [`Health ${p.hp}`, `Mass ${p.mass}`, `Ram ${p.ram}×`];
    if (p.shiny) tags.unshift('✨ Shiny: +10% health and ram');
    if (p.mass < 0) tags.push('Floats: lightens your boat');
    if (p.impact !== 1) tags.push(`Takes ${Math.round(p.impact * 100)}% impact damage`);
    const heat = p.heat ?? 1;
    tags.push(heat === 0 ? 'Fireproof' : `Fire damage ${Math.round(heat * 100)}%`);
    if (p.acid) tags.push(`Acid damage ${Math.round(p.acid * 100)}%`);
    if (p.zap) tags.push(`Lightning damage ${Math.round(p.zap * 100)}%`);
    if (p.choc === 0) tags.push('Chocolate-proof');
    if (p.slick) tags.push('Never sticks');
    if ((p.grav ?? 1) < 1) tags.push(`Gravity ${Math.round(p.grav * 100)}%`);
    if (p.drag.side !== 1) tags.push(`Side grip ${p.drag.side}×`);
    if (p.spring) tags.push('Extra bounce');
    if (p.cushion) tags.push(`Neighbours take ${Math.round(p.cushion * 100)}% less crash damage`);
    if (p.spinDamp) tags.push('Stops spinning');
    if ((p.abilities || []).some(a => a.type === 'helm')) tags.push('Steer up and down');
    if (p.jam) tags.push('Jams UFO beams');
    if (p.drop !== undefined) tags.push(`Drop damage ${Math.round(p.drop * 100)}%`);
    if (p.bite !== undefined) tags.push(`Bite damage ${Math.round(p.bite * 100)}%`);
    if (p.thorns) tags.push(`Bites back ${p.thorns}`);
    if (p.ship !== undefined) tags.push(`Ship ram damage ${Math.round(p.ship * 100)}%`);
    if (p.splash !== undefined) tags.push(`Boulder & shell damage ${Math.round(p.splash * 100)}%`);
    if (p.active && t !== 'helm') tags.push('Active: adds a button');
    if (p.active) tags.push('Uses an active slot');
    if (u) tags.push(`Owned ${owned(t)}`);
    // every block is listed by name; ones you don't own yet say which pack has them
    return `<div class="pc${u ? '' : ' lock'}${p.shiny ? ' shinyc' : ''}"><canvas class="ico" data-t="${t}"></canvas>
      <h3>${p.name}${u ? '' : ' <span class="lockt">🔒 not owned yet</span>'}</h3><div class="d">${p.d}</div>${u ? '' : `<div class="tag">${unlockText(t)}</div>`}
      <div class="sp">${tags.map(x => `<span>${x}</span>`).join('')}</div></div>`;
  }).join('');
  paintIcons($('plist'));
}
