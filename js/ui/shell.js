// App shell: top bar, tab router and the pop-up dialog.
import { $, fmt } from '../util.js';
import { save } from '../save.js';
import { paintIcons } from '../art.js';

const screens = {}; // name -> { show() }
let current = 'build';

export function registerScreen(name, screen) { screens[name] = screen; }
export const currentScreen = () => current;

export function showScreen(name) {
  current = name;
  for (const n of ['build', 'launch', 'fun', 'fishing', 'shop', 'pets', 'parts', 'ach', 'photos', 'ranks', 'play']) $('v-' + n).hidden = n !== name;
  document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === name));
  $('tabs').style.visibility = name === 'play' ? 'hidden' : 'visible';
  document.body.classList.toggle('playing', name === 'play');
  scrollTo(0, 0);
  screens[name]?.show?.();
}

export function updateTopBar() {
  $('coins').textContent = fmt(save.coins);
  $('best').textContent = fmt(save.best) + ' m';
}

export function openModal(html) {
  $('mc').innerHTML = html;
  paintIcons($('mc'));
  $('modal').hidden = false;
  $('mc').querySelector('button')?.focus();
}
export function closeModal() { $('modal').hidden = true; }

export function initShell() {
  $('tabs').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (b) showScreen(b.dataset.tab);
  });
  updateTopBar();
}
