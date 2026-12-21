// 🎒 The "next run" bag: which consumables you're bringing on your next run, shown the same way on the
// Build, Shop and Launch tabs. Picked ones sit in the slots (tap one to take it out); the ones you own but
// haven't picked are listed underneath (tap to add). They're used up when the next run starts.
import { CONSUMABLES, CONS_BY_ID, ownedCons, selected, toggleSel, MAX_PER_RUN } from '../consumables.js';

const chip = (id, on) => `<button class="bagc${on ? ' on' : ''}" data-bag="${id}" aria-label="${on ? 'Take out' : 'Bring'} ${CONS_BY_ID[id].name}">${CONS_BY_ID[id].icon}<small>×${ownedCons(id)}</small></button>`;

export function bagHTML() {
  const sel = selected(), spare = CONSUMABLES.filter(c => ownedCons(c.id) > 0 && !sel.includes(c.id));
  const slots = sel.map(id => chip(id, true)).join('') + '<span class="bagslot"></span>'.repeat(MAX_PER_RUN - sel.length);
  const names = sel.length ? sel.map(id => CONS_BY_ID[id].name).join(', ') : (spare.length ? 'Nothing picked: tap one below to bring it.' : 'You have none: get them in the 🛒 Shop.');
  return `<div class="bag"><div class="baghead">🎒 Next run <b>${sel.length} / ${MAX_PER_RUN}</b></div>
    <div class="bagslots">${slots}</div><div class="bagnames">${names}</div>
    ${spare.length && sel.length < MAX_PER_RUN ? `<div class="bagadd"><span>Add</span>${spare.map(c => chip(c.id, false)).join('')}</div>` : ''}</div>`;
}

// make the chips inside `root` work; `redraw` re-renders the screen afterwards
export function wireBag(root, redraw) {
  root.querySelectorAll('[data-bag]').forEach(b => b.onclick = e => { e.stopPropagation(); toggleSel(b.dataset.bag); redraw(); });
}

// a one-line summary for under the launch buttons ('' when nothing is picked)
export function bagLine() {
  const sel = selected();
  return sel.length ? `<p class="bagline">🎒 Bringing ${sel.map(id => CONS_BY_ID[id].icon).join(' ')}</p>` : '';
}
