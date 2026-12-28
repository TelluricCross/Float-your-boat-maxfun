// App shell: top bar, tab router and the pop-up dialog.
import { $, fmt } from '../util.js';
import { save } from '../save.js';
import { paintIcons } from '../art.js';
import { screenOpen } from '../unlocks.js';
import { FISH_RIVER } from '../off.js';

const screens = {}; // name -> { show() }
let current = 'build';
// The 6 tabs. A tab with more than one screen shows a row of sub-tabs under the tab bar.
// (Photos isn't on a tab: it opens from ⚙ Settings.)
export const GROUPS = { build: ['build', 'parts', 'pets', 'synth'], launch: ['launch', 'map'], fun: ['fun'], fishing: FISH_RIVER ? ['diner', 'fishing'] : ['diner'], shop: ['shop'], log: ['ach', 'ranks'] };
const SUB = { diner: '&#129343; Deep Sea Diner', fishing: '&#127907; Fishing River', launch: '&#128640; Set sail', map: '&#128506;&#65039; World map', build: '&#128296; Build', parts: '&#128230; Parts', shop: '&#128722; Shop', pets: '&#128062; Pets', synth: '&#9879;&#65039; Synth', ach: '&#127941; Achievements', ranks: '&#127942; Ranks', photos: '&#128247; Photos' };
export const groupOf = n => Object.keys(GROUPS).find(g => GROUPS[g].includes(n));
const last = {}; // tab -> the sub-tab you were on last

export function registerScreen(name, screen) { screens[name] = screen; }
export const currentScreen = () => current;

export function showScreen(name) {
  if (name === 'fishing' && !FISH_RIVER) name = 'diner';
  current = name;
  for (const n of ['build', 'launch', 'map', 'fun', 'diner', 'fishing', 'shop', 'pets', 'synth', 'parts', 'ach', 'photos', 'ranks', 'play']) $('v-' + n).hidden = n !== name;
  const g = groupOf(name); if (g) last[g] = name;
  document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === g));
  $('tabs').style.visibility = name === 'play' ? 'hidden' : 'visible';
  showTabs(); const subs = g ? GROUPS[g].filter(screenOpen) : name === 'photos' ? ['photos'] : [];
  $('subtabs').hidden = subs.length < 2 && name !== 'photos';
  $('subtabs').innerHTML = subs.map(n => `<button data-sub="${n}" class="${n === name ? 'on' : ''}">${SUB[n]}</button>`).join('');
  document.body.classList.toggle('playing', name === 'play');
  scrollTo(0, 0);
  screens[name]?.show?.();
  dispatchEvent(new CustomEvent('screenshow', { detail: name })); // (the tutorial listens: first visit -> that screen's tour)
}

// tabs with nothing open in them yet stay hidden (unlocks.js)
export function showTabs() { document.querySelectorAll('#tabs button').forEach(b => { b.hidden = !GROUPS[b.dataset.tab].some(screenOpen); }); }

export function updateTopBar() {
  $('coins').textContent = fmt(save.coins);
  $('best').textContent = fmt(save.best) + ' m';
}

// Every pop-up has an ✕ in its corner that stays put while the pop-up scrolls. It does what the pop-up's own closing button does:
//   data-close  a button that only closes: the ✕ replaces it, so it's never shown
//   data-x      a button to keep that the ✕ stands for ("Not now", "Keep them"); without either, it's the one with id mOk
const closer = () => $('mc').querySelector('[data-close]') || $('mc').querySelector('[data-x]') || $('mc').querySelector('#mOk');
export function openModal(html) {
  $('mc').innerHTML = html;
  paintIcons($('mc'));
  $('modal').hidden = false; $('mX').hidden = !closer();
  $('mc').querySelector('button')?.focus({ preventScroll: true });
}
export function closeModal() { $('modal').hidden = true; }

export function initShell() {
  $('mX').onclick = () => closer()?.click();
  addEventListener('keydown', e => { // Esc closes the top one too
    if (e.key !== 'Escape' || document.querySelector('.tut')) return; const b = !$('sndpanel').hidden ? $('sndClose') : !$('modal').hidden ? $('mX') : null;
    if (b) { e.stopImmediatePropagation(); if (!b.hidden) b.click(); }
  }, true);
  $('tabs').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (b) showScreen(last[b.dataset.tab] || GROUPS[b.dataset.tab].find(screenOpen));
  });
  $('subtabs').addEventListener('click', e => { const b = e.target.closest('button[data-sub]'); if (b) showScreen(b.dataset.sub); });
  updateTopBar();
}
