// Controls: keyboard plus touch buttons. Buttons only show when a block on the boat needs them
// (the ship's wheel adds Up and Down; see abilities.js). Arrow keys or W/S work on a keyboard.
import { $ } from '../util.js';

export const input = { up: false, down: false, left: false, right: false, action: false };

const KEYS = {
  ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down',
  ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', Space: 'action',
};
const LABELS = { left: '◀ Left', right: 'Right ▶', up: '▲ Up', down: '▼ Down', action: 'Action' };

let active = false, side = false; // side: the 3D stage is seen from behind the boat, so the stick lies on its side (left = up the picture, right = down)
export function sideStick(on) {
  if (side === on) return; side = on; input.up = input.down = false;
  const el = document.querySelector('#pad .stick'); if (el) dressStick(el);
}
function dressStick(el) { el.classList.toggle('side', side); el.setAttribute('aria-label', side ? 'Steering stick: slide left or right' : 'Steering stick: slide up or down'); el.querySelector('.ar.up').textContent = side ? '\u25C0' : '\u25B2'; el.querySelector('.ar.dn').textContent = side ? '\u25B6' : '\u25BC'; el.querySelector('.knob').style.transform = 'translate(-50%, -50%)'; }
export function setControlsActive(on) {
  active = on;
  for (const k in input) input[k] = false;
}

const turn = k => (side && k === 'left' ? 'up' : side && k === 'right' ? 'down' : k);
export function initInput(onEscape) {
  addEventListener('keydown', e => {
    if (!active) return;
    const k = turn(KEYS[e.code]);
    if (k) { input[k] = true; e.preventDefault(); }
    if (e.code === 'Escape') onEscape();
  });
  addEventListener('keyup', e => { const k = turn(KEYS[e.code]); if (k) input[k] = false; });
}

// Builds touch controls for the controls this boat uses. Up/down steering is a thumb stick:
// put your thumb on it and slide up or down. You can switch direction without lifting your thumb,
// and sliding back to the middle (or letting go) stops steering.
export function showTouchControls(needed) {
  const pad = $('pad');
  const steer = needed.includes('up') || needed.includes('down');
  const rest = needed.filter(k => k !== 'up' && k !== 'down');
  pad.innerHTML = (steer ? `<div class="stick" aria-label="Steering stick: slide up or down">
      <span class="ar up">&#9650;</span><span class="ar dn">&#9660;</span><span class="knob"></span></div>` : '')
    + rest.map(k => `<button data-k="${k}">${LABELS[k]}</button>`).join('');
  pad.classList.toggle('steer', steer);
  if (steer) initStick(pad.querySelector('.stick'));
  pad.querySelectorAll('button').forEach(b => {
    const k = b.dataset.k;
    const on = () => { input[k] = true; b.classList.add('on'); };
    const off = () => { input[k] = false; b.classList.remove('on'); };
    b.addEventListener('pointerdown', e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (_) {} on(); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(ev => b.addEventListener(ev, off));
    b.addEventListener('contextmenu', e => e.preventDefault());
  });
}

function initStick(el) {
  const knob = el.querySelector('.knob');
  let id = null;
  dressStick(el);
  const set = p => { // p: the finger
    const r = el.getBoundingClientRect(), half = (side ? r.width : r.height) / 2, at = side ? p.clientX - (r.left + half) : p.clientY - (r.top + half);
    const d = Math.max(-1, Math.min(1, at / (half - 20))), move = d * (half - 30); // -1 top (or left) .. 1 bottom (or right)
    knob.style.transform = side ? `translate(calc(-50% + ${move}px), -50%)` : `translate(-50%, calc(-50% + ${move}px))`;
    const dead = 0.18;
    input.up = d < -dead; input.down = d > dead;
    el.classList.toggle('up', input.up); el.classList.toggle('dn', input.down);
  };
  const release = () => {
    id = null; input.up = input.down = false;
    knob.style.transform = 'translate(-50%, -50%)'; el.classList.remove('up', 'dn', 'held');
  };
  el.addEventListener('pointerdown', e => {
    e.preventDefault(); id = e.pointerId;
    try { el.setPointerCapture(id); } catch (_) {}
    el.classList.add('held'); set(e);
  });
  el.addEventListener('pointermove', e => { if (e.pointerId === id) { e.preventDefault(); set(e); } });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(ev => el.addEventListener(ev, e => { if (e.pointerId === id) release(); }));
  // older phones without pointer events
  el.addEventListener('touchstart', e => { e.preventDefault(); if (id === null) { el.classList.add('held'); set(e.touches[0]); } }, { passive: false });
  el.addEventListener('touchmove', e => { e.preventDefault(); if (id === null) set(e.touches[0]); }, { passive: false });
  el.addEventListener('touchend', e => { e.preventDefault(); if (id === null && !e.touches.length) release(); }, { passive: false });
  el.addEventListener('contextmenu', e => e.preventDefault());
}
