// ⚗️ The Synth page (a page of the Build tab): pick a base block and a trait block, synthesize, wait (or skip with Pearls),
// then collect. Below it, the Synth Codex: every result you've discovered. Rules: synth-data.js, machine: synth.js.
import { $, fmt } from '../util.js';
import { PARTS, ORDER } from '../config.js';
import { save, owned } from '../save.js';
import { meta } from '../meta.js';
import { paintIcons } from '../art.js';
import { openModal, closeModal } from '../ui/shell.js';
import { bumpStat, peakStat, takeEarned } from '../game/narrator.js';
import { showEarned } from './fun.js';
import { TRAITS, SYN, parseSynth, isSynth, LEGENDS, LEGEND_TOTAL, legendOf, legendKey } from '../synth-data.js';
import { state, kindOf, canUse, plan, minutesFor, start, leftMs, ready, skipCost, skip, collect, codex, SYNTH_TIME } from '../synth.js';

let pick = { base: null, trait: null, drop: -1 }, timer = 0;
const ico = (t, big) => `<canvas class="ico${big ? ' icobig' : ''}" data-t="${t}"></canvas>`;
const name = t => PARTS[t]?.name || t;
const mins = m => m >= 60 ? `${Math.floor(m / 60)} h ${m % 60 ? (m % 60) + ' min' : ''}` : `${m} min`;
const clock = ms => { const s = Math.ceil(ms / 1000), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return h ? `${h}:${String(m).padStart(2, '0')}:${String(x).padStart(2, '0')}` : `${m}:${String(x).padStart(2, '0')}`; };
// a block's stats, side by side with what it becomes
const stat = (lbl, a, b, better = 'up', fix = 0) => { const d = b - a, good = better === 'up' ? d > 0.001 : d < -0.001, bad = better === 'up' ? d < -0.001 : d > 0.001;
  return `<tr><td>${lbl}</td><td>${(+a).toFixed(fix)}</td><td class="${good ? 'up' : bad ? 'dn' : ''}">${(+b).toFixed(fix)}</td></tr>`; };
function compare(from, to) {
  const A = PARTS[from], B = PARTS[to];
  return `<table class="synstats"><tr><th></th><th>Before</th><th>After</th></tr>${stat('Health', A.hp, B.hp, 'up')}${stat('Weight', A.mass, B.mass, 'down', 1)}${stat('Ram', A.ram, B.ram, 'up', 1)}${stat('Burns', A.heat, B.heat, 'down', 2)}</table>`;
}

export function renderSynth() {
  clearInterval(timer);
  const S = state(), j = S.job, C = codex();
  let machine;
  if (j) { // working, or done
    const done = ready(), R = parseSynth(j.out), shown = j.rare && !done ? j.out.replace(/-[a-z0-9]{2}$/, '') : j.out; // (a rare 3rd block stays a surprise until it's done)
    const prog = Math.min(1, (Date.now() - j.start) / Math.max(1, j.end - j.start));
    machine = `<div class="fcard synm ${done ? 'done' : 'busy'}"><h2>⚗️ ${done ? 'Ready!' : 'Synthesizing…'}</h2>
      <div class="synrow">${ico(j.base)}<span class="op">+</span>${ico(j.trait)}<span class="op">→</span>${done ? ico(j.out, true) : '<div class="synq">?</div>'}</div>
      <p class="synout">${done ? `<b>${name(j.out)}</b>` : `Making: <b>${PARTS[shown].legend ? '??? Something special…' : name(shown)}</b>`}</p>
      ${done ? `<button class="big" id="synCollect">Collect</button>` : `<div class="synbar"><i style="width:${Math.round(prog * 100)}%"></i></div>
      <p class="syntime">Done in <b id="synLeft">${clock(leftMs())}</b></p>
      <button class="tb" id="synSkip" ${(meta.fish?.pearls || 0) >= skipCost() ? '' : 'disabled'}>Finish now for 🐚 ${skipCost()}</button> <span class="small">You have 🐚 ${fmt(meta.fish?.pearls || 0)}</span>`}
    </div>`;
  } else {
    const P = plan(pick.base, pick.trait, pick.drop), B = pick.base && parseSynth(pick.base);
    const drop = P.needDrop || (B && B.traits.length >= SYN.maxTraits && pick.trait) ? `<div class="syndrop"><p>It already has 3 traits. Pick one to drop:</p>${B.traits.map((t, i) => `<button class="tb sm${pick.drop === i ? ' on' : ''}" data-drop="${i}">${TRAITS[t].adj}</button>`).join(' ')}</div>` : '';
    const slot = (k, lbl, hint) => `<button class="synslot" data-slot="${k}">${pick[k] ? ico(pick[k]) + `<b>${name(pick[k])}</b><small>${owned(pick[k])} owned</small>` : `<div class="synq">+</div><b>${lbl}</b><small>${hint}</small>`}</button>`;
    const secret = P.ok && PARTS[P.id].legend; // (a legendary result stays a mystery until you collect it)
    const preview = secret ? `<div class="synprev"><div class="synq">?</div><div><b>??? Something special…</b><small>This combination feels different. Synthesize it to find out!</small>
        <p class="small">Takes about <b>${mins(minutesFor(pick.base, pick.trait, P.R))}</b> · Both blocks are used up</p></div></div>`
      : P.ok ? `<div class="synprev">${ico(P.id, true)}<div><b>${name(P.id)}</b><small>${PARTS[P.id].tag}</small>
        <ul>${P.R.base === P.R.traits[0] ? '<li>Reinforced: 15% more health</li>' : P.R.traits.map(t => `<li><b>${TRAITS[t].adj}</b>: ${TRAITS[t].does}</li>`).join('')}</ul>
        ${compare(pick.base, P.id)}
        <p class="small">Takes about <b>${mins(minutesFor(pick.base, pick.trait, P.R))}</b> · Both blocks are used up · ${P.R.base === P.R.traits[0] ? '' : `${Math.round(SYN.rareThird * 100)}% chance a random 3rd block joins in!`}</p></div></div>`
      : (pick.base || pick.trait) ? `<p class="msg">${P.why}</p>` : '';
    machine = `<div class="fcard synm"><h2>⚗️ Synthesizer</h2>
      <p class="small">Put a <b>base</b> block (its shape and main stats) and a <b>trait</b> block (adds its special power) in the slots. Both are used up, and you get a brand-new block.</p>
      <div class="synrow">${slot('base', 'Base', 'any block, or a synthesized one')}<span class="op">+</span>${slot('trait', 'Trait', 'a basic block')}</div>
      ${drop}${preview}
      <button class="big" id="synGo" ${P.ok ? '' : 'disabled'}>Synthesize</button></div>`;
  }
  // the codex
  const found = [...S.found].reverse(), deep = [...S.deep].reverse();
  const tiles = l => l.slice(0, 120).map(t => `<button class="syntile" data-info="${t}" title="${name(t)}">${ico(t)}</button>`).join('');
  const cdx = `<div class="fcard syncodex"><h2>📖 Synth Codex</h2>
    <p>Discovered <b>${fmt(C.found)} / ${fmt(C.total)}</b> Gen I blocks${C.deep ? ` · <b>${C.deep}</b> Gen II-III` : ''}</p>
    <div class="synbarc"><i style="width:${Math.max(0.5, C.found / C.total * 100).toFixed(2)}%"></i></div>
    ${found.length ? `<div class="syntiles">${tiles(found)}</div>` : '<p class="small">Nothing yet: synthesize your first block!</p>'}
    ${deep.length ? `<h3>Gen II and III</h3><div class="syntiles">${tiles(deep)}</div>` : ''}
    <h3>👑 Legendary recipes: ${legendsFound().size} / ${LEGEND_TOTAL}</h3>
    <div class="synlegs">${Object.entries(LEGENDS).map(([k, L]) => legendsFound().has(k) ? `<span class="leg got">👑 ${L.name}</span>` : `<span class="leg">??? <small>on ${PARTS[k.split(':')[0]].name.replace(/ block$/, '')}${k.split(':')[1].split(',').length > 1 ? ', ' + k.split(':')[1].split(',').length + ' traits' : ''}</small></span>`).join('')}</div>
    <p class="small">Tip: a synthesized block can go back in as the base, up to <b>Gen III</b>, with up to 3 traits. The same block twice makes a <b>Reinforced</b> block.</p></div>`;
  $('synthbox').innerHTML = `<div class="fgrid">${machine}${cdx}</div>`;
  paintIcons($('synthbox'));
  if (j && !ready()) timer = setInterval(() => { const el = $('synLeft'); if (!el || !document.body.contains(el)) return clearInterval(timer); if (ready()) { renderSynth(); synthDotUpdate(); } else el.textContent = clock(leftMs()); }, 1000);
}

// which legendary recipes you've made (from everything in the codex)
function legendsFound() { const S = state(), out = new Set(); for (const t of [...S.found, ...S.deep]) { const R = parseSynth(t); if (R && legendOf(R)) out.add(legendKey(R)); } return out; }
export function synthDotUpdate() { const d = $('synthDot'); if (d) d.hidden = !ready(); }

// the block picker: what you own that can go in this slot
function picker(slot) {
  const ok = t => owned(t) > 0 && canUse(t) && (slot === 'base' ? (kindOf(t) !== 'synth' || parseSynth(t).gen < SYN.maxGen) : kindOf(t) === 'basic');
  const mine = Object.keys(save.inv).filter(ok);
  const order = t => { const i = ORDER.indexOf(String(t).replace(/^shiny_/, '')); return (isSynth(t) ? 2000 : /^shiny_/.test(t) ? 1000 : 0) + (i < 0 ? 999 : i); };
  mine.sort((a, b) => order(a) - order(b));
  openModal(`<h2>Pick the ${slot === 'base' ? 'base' : 'trait'} block</h2>
    <p class="synd">${slot === 'base' ? 'The base sets the shape and main stats. Basic, active, shiny or synthesized (up to Gen II) blocks.' : 'The trait adds its special power. Basic blocks only (not active or synthesized ones).'}</p>
    <div class="synpick">${mine.map(t => `<button class="pb" data-pickt="${t}">${ico(t)}<span class="txt"><span class="nm">${name(t)}</span><span class="ct">${owned(t)} owned${slot === 'trait' && TRAITS[t.replace(/^shiny_/, '')] ? ' · ' + TRAITS[t.replace(/^shiny_/, '')].adj : ''}</span></span></button>`).join('') || '<p>You don\'t have any blocks for this slot.</p>'}</div>
    <button class="tb" id="mOk">Cancel</button>`);
  paintIcons($('modal'));
  $('mOk').onclick = closeModal;
  $('modal').querySelectorAll('[data-pickt]').forEach(b => b.onclick = () => { pick[slot] = b.dataset.pickt; pick.drop = -1; closeModal(); renderSynth(); });
}
function info(t) {
  const p = PARTS[t];
  openModal(`<div class="syninfo">${ico(t, true)}<div><h2>${p.name}</h2><small>${p.tag}</small></div></div><p class="synd">${p.d}</p>
    <p class="synd">Health ${p.hp} · Weight ${p.mass} · Ram ${p.ram} · You own ${owned(t)}</p><button class="big" id="mOk">OK</button>`);
  paintIcons($('modal')); $('mOk').onclick = closeModal;
}

export function initSynth() {
  setInterval(synthDotUpdate, 15e3); synthDotUpdate();
  $('synthbox').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    if (b.dataset.slot) return picker(b.dataset.slot);
    if (b.dataset.drop !== undefined) { pick.drop = +b.dataset.drop; return renderSynth(); }
    if (b.dataset.info) return info(b.dataset.info);
    if (b.id === 'synGo') { if (start(pick.base, pick.trait, pick.drop)) { pick = { base: null, trait: null, drop: -1 }; renderSynth(); } return; }
    if (b.id === 'synSkip') { if (skip()) { renderSynth(); synthDotUpdate(); } return; }
    if (b.id === 'synCollect') {
      const r = collect(); if (!r) return;
      bumpStat('synths'); if (r.rare) bumpStat('synthRare');
      peakStat('synthGen', parseSynth(r.id).gen); peakStat('synthFound', state().found.length); peakStat('legends', legendsFound().size);
      synthDotUpdate(); renderSynth();
      const leg = PARTS[r.id].legend;
      openModal(`<div class="synreveal${leg ? ' leg' : ''}">${ico(r.id, true)}</div><h2>${leg ? '👑 LEGENDARY!' : r.newFind ? '🆕 New discovery!' : 'Synthesized!'}</h2><p><b>${name(r.id)}</b></p>
        ${r.rare ? '<p class="rare">✨ Rare! A random third block joined in.</p>' : ''}<p class="synd">${PARTS[r.id].d}</p>
        <p class="synd">It's in your parts list: find it in Build under <b>⚗️ Synth</b>.</p><button class="big" id="mOk">Nice!</button>`);
      paintIcons($('modal')); $('mOk').onclick = () => { closeModal(); const ea = takeEarned(); if (ea.length) showEarned(ea); };
    }
  });
}
