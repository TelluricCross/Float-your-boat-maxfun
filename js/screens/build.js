import { renderIdle } from '../ui/idlebar.js';
import { bagHTML, wireBag } from '../ui/bag.js';
import { pickScene } from '../ui/riverbg.js';
import { isSynth } from '../synth-data.js';
// Build screen: place blocks on the grid around the ship core.
import { PARTS, ORDER, S, CORE, REWARDS, SHINY_ORDER, SHINY_CHANCE, STAGE_LUCK } from '../config.js';
import { $, fmt } from '../util.js';
import { save, persist, owned, unlocked, remaining, unlockText, activeTypes, slots, ensureWheels, gridW, gridH, maxBlocks, fitDesignToInv } from '../save.js';
import { boatStats, attached } from '../boat.js';
import { drawBlock, paintIcons } from '../art.js';
import { meta, saveBlueprint, loadBlueprint, clearBlueprint } from '../meta.js';
import { PET_BY_ID, drawPet } from '../game/pets.js';
import { showScreen } from '../ui/shell.js';
import { renderGoal } from '../goal.js';
import { autoBuild } from '../autobuild.js';
import { isOpen } from '../unlocks.js';
import { CONSUMABLES, ownedCons } from '../consumables.js';
import { FISH_RIVER } from '../off.js';

let tool = 'wood', erasing = false, painting = false, msgTimer, onLaunch = () => {};
const undo = [];
const canvas = () => $('bc');

function flash(m) {
  $('msg').textContent = m;
  clearTimeout(msgTimer);
  msgTimer = setTimeout(() => ($('msg').textContent = ''), 2600);
}

let palTab = 'blocks'; // 'blocks' or 'shiny'
function renderPalette() {
  const used = activeTypes(save.design);
  const shinyOwned = SHINY_ORDER.filter(t => owned(t) > 0);
  const synthOwned = Object.keys(save.inv).filter(t => isSynth(t) && owned(t) > 0).sort((a, b) => PARTS[b].hp - PARTS[a].hp); // ⚗️ synthesized blocks you own
  // compact tabs (the parts list is narrow on phones): icon and count on top, a small name underneath
  const tab = (id, cls, icon, name, n) => `<button class="paltab${cls}${palTab === id ? ' on' : ''}" data-ptab="${id}"><span class="pti">${icon}${n == null ? '' : `<b>${n}</b>`}</span><span class="ptn">${name}</span></button>`;
  const tabs = `<div class="paltabs">${tab('blocks', '', '🧱', 'Blocks')}${tab('shiny', ' shinyt', '✨', 'Shiny', shinyOwned.length)}${tab('synth', ' synt', '⚗️', 'Synth', synthOwned.length)}</div>`;
  const list = palTab === 'shiny' ? shinyOwned : palTab === 'synth' ? synthOwned : ORDER;
  const empty = palTab === 'synth' && !list.length ? `<p class="note">No synthesized blocks yet. Make them on the ⚗️ Synth page (top of the Build tab): a base block + a trait block = a brand-new block.</p>` : palTab === 'shiny' && !list.length ? `<p class="note">No shiny blocks yet. Every block from a pack has a ${Math.round(SHINY_CHANCE * 100)}% chance to come out shiny: 10% more health and ram damage.</p>` : '';
  $('pal').innerHTML = `<h3>Your parts</h3>${tabs}<div class="slotline">Active slots: <b>${used.length} / ${slots()}</b></div>${empty}` + list.map(t => {
    const u = unlocked(t), r = remaining(t);
    const count = !u ? unlockText(t) : t === CORE ? (r ? '1 ready' : 'Placed') : r + ' left';
    return `<button class="pb${tool === t && !erasing ? ' on' : ''}" data-t="${t}" ${u ? '' : 'disabled'}>
      <canvas class="ico" data-t="${t}"></canvas>
      <span class="txt"><span class="nm">${u || PARTS[t].active ? PARTS[t].name : 'Locked'}${PARTS[t].active && t !== 'helm' ? ' <i class="actag">active</i>' : ''}</span><span class="ct">${count}</span></span></button>`;
  }).join('') + '<div class="palup" aria-hidden="true">▲</div><div class="palmore" aria-hidden="true">▼ Scroll for more parts ▼</div>';
  paintIcons($('pal'));
  palHint();
  if (!peeked) setTimeout(palPeek, 600);
}
// The parts list scrolls by itself on short screens (phones sideways), where phones hide the scrollbar.
// Make that obvious: a bouncing "more" label and fade at the bottom (gone at the end), ▲ at the top once you've scrolled,
// and a quick peek (scroll down a bit and back) the first time Build opens each session.
let peeked = false;
const SHORT = matchMedia('(max-height:560px)'); // phones sideways: the list is its own scrolling column
function palHint() {
  const p = $('pal');
  // about a screen tall (and at least as tall as the boat grid next to it), whatever sits above it
  if (full) p.style.maxHeight = '';
  else if (SHORT.matches && p.offsetParent) { const g = document.querySelector('#v-build .gridcol'); p.style.maxHeight = Math.max(220, innerHeight - 16, g ? g.offsetHeight : 0) + 'px'; } else p.style.maxHeight = '';
  const can = p.scrollHeight > p.clientHeight + 8;
  p.classList.toggle('scrolls', can);
  p.classList.toggle('atend', !can || p.scrollTop + p.clientHeight >= p.scrollHeight - 12);
  p.classList.toggle('attop', p.scrollTop < 12);
}
function palPeek() {
  const p = $('pal'); if (!p.offsetParent || !p.classList.contains('scrolls') || p.scrollTop > 0) return;
  peeked = true;
  p.scrollTo({ top: 90, behavior: 'smooth' });
  setTimeout(() => p.scrollTo({ top: 0, behavior: 'smooth' }), 650);
}

/* ---------- 📱 the full-screen builder (phones) ----------
   On a phone the Build tab shows your boat up close with a Build button. That (or a tap on the boat) opens the builder
   over the whole screen: parts on the left, the boat in the middle, tools on the right. It zooms to fit your boat plus
   a couple of empty squares; pinch to zoom, swipe to move around. On a computer the grid works as it always has. */
const PHONE = matchMedia('(max-height:560px), (max-width:760px)');
let full = false, view = null; // view: x, y = the grid square at the top left corner (can be a fraction), z = pixels per square, W, H = its size on screen
const MAX_Z = 76;
export const builderOpen = () => full;
export const usesFullBuilder = () => PHONE.matches;
export function openBuilder() { if (full || !PHONE.matches) return; full = true; view = null; document.body.classList.add('bfull'); scrollTo(0, 0); renderBuild(); }
export function closeBuilder() { if (!full) return; full = false; view = null; document.body.classList.remove('bfull', 'bstats'); if ($('v-build').offsetParent || !$('v-build').hidden) renderBuild(); }
// the part of the grid to show: your boat and a little room around it
function around(m) {
  const GW = gridW(), GH = gridH(), D = save.design; if (!D.length) return { a: 0, b: 0, w: GW, h: GH };
  const cs = D.map(q => q.c), rs = D.map(q => q.r), a = Math.max(0, Math.min(...cs) - m), b = Math.max(0, Math.min(...rs) - m);
  return { a, b, w: Math.min(GW, Math.max(...cs) + m + 1) - a, h: Math.min(GH, Math.max(...rs) + m + 1) - b };
}
const wholeZ = v => Math.min(v.W / gridW(), v.H / gridH());
function clampView(v) {
  const GW = gridW(), GH = gridH(); v.z = Math.max(wholeZ(v), Math.min(MAX_Z, v.z));
  const w = v.W / v.z, h = v.H / v.z;
  v.x = w >= GW ? (GW - w) / 2 : Math.max(0, Math.min(GW - w, v.x)); v.y = h >= GH ? (GH - h) / 2 : Math.max(0, Math.min(GH - h, v.y));
  return v;
}
function fitView(W, H) {
  let R = around(2), z = Math.min(W / R.w, H / R.h); if (z < 44) { R = around(1); z = Math.min(W / R.w, H / R.h); }
  z = Math.min(z, 60); return clampView({ W, H, z, x: R.a + R.w / 2 - W / z / 2, y: R.b + R.h / 2 - H / z / 2 });
}
const zoomedOut = () => !view || view.z <= wholeZ(view) * 1.02;
let gliding = 0;
function glide(to) { // move smoothly to another view
  cancelAnimationFrame(gliding); const from = { ...view }, t0 = performance.now();
  const go = now => { if (!full || !view) return; const k = Math.min(1, (now - t0) / 180), e = k * (2 - k); for (const q of ['x', 'y', 'z']) view[q] = from[q] + (to[q] - from[q]) * e; drawGrid(); if (k < 1) gliding = requestAnimationFrame(go); };
  gliding = requestAnimationFrame(go);
}
// a block placed at the very edge of the view: make room for the next one
function makeRoom() {
  if (!full || !view) return; const R = around(1), v = view, e = 0.05;
  if (R.a >= v.x - e && R.b >= v.y - e && R.a + R.w <= v.x + v.W / v.z + e && R.b + R.h <= v.y + v.H / v.z + e) return;
  if (v.pinched) return; // (you've zoomed in on something yourself: stay there)
  glide(fitView(v.W, v.H));
}
function drawView() {
  const bc = canvas(), box = bc.parentElement, cs = getComputedStyle(box), GW = gridW(), GH = gridH();
  const W = box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight); if (W < 20) return;
  if (full) {
    const H = box.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom); if (H < 20) return;
    if (!view || Math.abs(view.W - W) > 1 || Math.abs(view.H - H) > 1) view = fitView(W, H);
  } else { // the Build tab: your boat up close, just to look at
    const R = around(1), z = Math.min(W / R.w, Math.max(140, innerWidth < 620 ? innerHeight * 0.3 : innerHeight - box.getBoundingClientRect().top - scrollY - 24) / R.h, 56); view = { W: R.w * z, H: R.h * z, z, x: R.a, y: R.b };
  }
  const v = view, d = Math.min(2.5, devicePixelRatio || 1), pw = Math.round(v.W * d), ph = Math.round(v.H * d);
  if (bc.width !== pw || bc.height !== ph) { bc.width = pw; bc.height = ph; }
  bc.style.width = v.W + 'px'; bc.style.height = v.H + 'px';
  const g = bc.getContext('2d'), k = v.z / S * d; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, pw, ph); g.setTransform(k, 0, 0, k, -v.x * v.z * d, -v.y * v.z * d);
  gridAndBoat(g, k, GW, GH);
  $('tZoomT').textContent = zoomedOut() ? 'My boat' : 'Zoom out';
}
// where a grid square is on the screen (for the tutorial's spotlight)
export function squareRect(c, r, w = 1, h = 1) {
  const q = canvas().getBoundingClientRect(), whole = !view || !PHONE.matches, z = whole ? q.width / gridW() : view.z, x = whole ? 0 : view.x, y = whole ? 0 : view.y;
  return new DOMRect(q.left + (c - x) * z, q.top + (r - y) * z, w * z, h * z);
}
export function pickTool(t) { tool = t; erasing = false; $('tErase').classList.remove('on'); palTab = 'blocks'; renderPalette(); }

function drawGrid() {
  const GW = gridW(), GH = gridH(), bc = canvas();
  if (PHONE.matches) return drawView();
  view = null; bc.style.width = bc.style.height = '';
  // the grid canvas matches the boat size you've bought (40 px per cell)
  if (bc.width !== GW * 40 || bc.height !== GH * 40) { bc.width = GW * 40; bc.height = GH * 40; }
  const g = bc.getContext('2d'), k = bc.width / (GW * S);
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, bc.width, bc.height); g.setTransform(k, 0, 0, k, 0, 0);
  gridAndBoat(g, k, GW, GH);
}
function gridAndBoat(g, k, GW, GH) {
  g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 1 / k;
  for (let c = 0; c <= GW; c++) { g.beginPath(); g.moveTo(c * S, 0); g.lineTo(c * S, GH * S); g.stroke(); }
  for (let r = 0; r <= GH; r++) { g.beginPath(); g.moveTo(0, r * S); g.lineTo(GW * S, r * S); g.stroke(); }
  const set = attached(save.design);
  for (const b of save.design) {
    g.fillStyle = 'rgba(0,20,40,.3)'; g.fillRect(b.c * S + 2, b.r * S + 3, S, S);
  }
  for (const b of save.design) {
    drawBlock(g, b.t, b.c * S, b.r * S, S, 1, 0.3);
    if (!set.has(b)) { g.fillStyle = 'rgba(255,60,40,.5)'; g.fillRect(b.c * S, b.r * S, S, S); }
  }
}

function coreCover(list) {
  const core = list.find(b => b.t === CORE);
  if (!core) return 0;
  return list.filter(b => b !== core && Math.abs(b.c - core.c) <= 1 && Math.abs(b.r - core.r) <= 1).length;
}

function renderStats() {
  const set = attached(save.design), list = save.design.filter(b => set.has(b));
  const st = boatStats(list), core = list.find(b => b.t === CORE), loose = save.design.length - list.length;
  const cover = coreCover(list);
  let status, cls;
  if (save.design.length > maxBlocks()) { status = `Too many blocks: ${save.design.length} of ${maxBlocks()}. Remove ${save.design.length - maxBlocks()} to launch.`; cls = 'bad'; }
  else if (!core) { status = 'Place your ship core to launch.'; cls = 'bad'; }
  else if (cover < 5) { status = `Your core is exposed (${cover} of 8 sides covered). Surround it with blocks to protect it.`; cls = 'warn'; }
  else { status = 'Ready to drift! Your boat floats with the current.'; cls = 'ok'; }
  if (core && loose) status += ` ${loose} loose block${loose > 1 ? 's' : ''} will fall off.`;
  $('stats').innerHTML = (CONSUMABLES.some(c => ownedCons(c.id)) ? bagHTML() : '') + `<h3>Boat stats</h3>
    <div class="row${save.design.length >= maxBlocks() ? ' full' : ''}"><span>Blocks</span><b>${save.design.length} / ${maxBlocks()}</b></div>
    <div class="row" title="Heavier boats are slower to push around: harder to steer, harder for currents and hits to shove"><span>Mass (weight)</span><b>${st.mass.toFixed(1)}</b></div>
    <div class="row"><span>Total health</span><b>${Math.ceil(st.hp - 1e-9).toLocaleString()}</b></div>
    <div class="row"><span>Core armor</span><b>${st.armor}</b></div>
    <div class="row opt"><span>Water grip</span><b>${st.grip.toFixed(1)}×</b></div>
    <div class="status ${cls}">${status}</div>
    ${list.some(b => b.t === 'helm')
      ? `<div class="bonus off">Steering on board: no no-steering bonus</div>`
      : `<div class="bonus">No-steering bonus: +${Math.round(REWARDS.noWheelCoins * 100)}% coins</div>`}
    <div class="row"><span>Active slots</span><b>${activeTypes(list).length} / ${slots()}</b></div>
    ${['chill', 'treasure'].map(k => { const n = list.filter(b => PARTS[b.t]?.stageLuck === k).length, L = STAGE_LUCK[k], pct = Math.round(Math.min(L.max, n * L.per) * 100);
      return `<div class="row luck${n ? '' : ' none'}" title="Chance per random stage (not hard, boss or Crazy stages). ${n} ${PARTS[k].name.toLowerCase()}${n === 1 ? '' : 's'} on board, max ${Math.round(L.max * 100)}%"><span>${k === 'chill' ? '🌴 Chill stages' : '💰 Treasure stages'}</span><b>+${pct}%</b></div>`; }).join('')}
    ${petCard()}
    <div class="course locked"><span>Stage 1 is River Run. Stages 2&ndash;10 are random every run (10 stages to bring your neighbors home).</span></div>
    <button class="big" id="launch" ${cls === 'bad' ? 'disabled' : ''}>Launch!</button>`;
  $('launch').onclick = $('tGo').onclick = () => onLaunch();
  $('tGo').disabled = cls === 'bad';
  // on the full-screen builder: how many blocks, and what's wrong (if anything)
  $('bchip').innerHTML = `<b class="${save.design.length >= maxBlocks() ? 'full' : ''}">🧱 ${save.design.length} / ${maxBlocks()}</b>${cls === 'ok' && !loose ? '' : `<span class="${cls === 'ok' ? 'warn' : cls}">${cls === 'ok' ? `${loose} loose block${loose > 1 ? 's' : ''} will fall off.` : !core ? 'Place your ship core to launch.' : cls === 'bad' ? `Remove ${save.design.length - maxBlocks()} to launch.` : 'Your core is exposed: put blocks around it.'}</span>`}`;
  for (const [id, pid] of [['bpetc0', meta.pets.sel], ['bpetc1', meta.fish?.pet]]) {
    const pc = $(id), p = PET_BY_ID[pid]; if (!pc || !p) continue;
    const g = pc.getContext('2d'); g.clearRect(0, 0, pc.width, pc.height); drawPet(g, p, pc.width / 2, pc.height / 2 + 4, 1.3, 0, { card: true });
  }
  if ($('bpet0')) $('bpet0').onclick = () => showScreen('pets');
  if ($('bpet1')) $('bpet1').onclick = () => showScreen('fishing'); // (fish pets are picked on the Fishing River page)
  wireBag($('stats'), renderStats);
}
// your 2 pet spots: the regular pet (every run but fishing) and the fishing buddy (Fishing River only). Tap one to change it.
function petCard() {
  const p = PET_BY_ID[meta.pets.sel], f = PET_BY_ID[meta.fish?.pet];
  const spot = (n, pet, label, where, empty) => `<button class="bpet" id="bpet${n}"><canvas id="bpetc${n}" width="76" height="56"></canvas><span>${label}</span><b>${pet ? pet.name : empty}</b><small>${where}</small></button>`;
  const a = isOpen('pets') ? spot(0, p, '🐾 Pet', FISH_RIVER ? 'Every run but fishing' : 'Every run', 'None: pick one') : '', b = FISH_RIVER && isOpen('harbor') && meta.fish?.pets.length ? spot(1, f, '🐠 Fishing buddy', 'Fishing River only', 'None yet') : ''; // (the fishing buddy's spot shows once you have one)
  return a || b ? `<div class="bpets">${a}${b}</div>` : '';
}

let palHooked = false;
function hookPal() { if (palHooked) return; palHooked = true;
  addEventListener('resize', () => { if (!$('v-build').hidden) { view = null; renderBuild(); } }); addEventListener('screenshow', e => { if (e.detail !== 'build') closeBuilder(); });
  $('pal').addEventListener('scroll', palHint, { passive: true }); addEventListener('resize', () => $('pal').offsetParent && palHint()); }
export function renderBuild() {
  document.body.classList.toggle('bphone', PHONE.matches); if (full && !PHONE.matches) { full = false; document.body.classList.remove('bfull', 'bstats'); }
  ensureWheels(); hookPal();
  for (let i = 1; i <= 2; i++) document.body.classList.toggle('boat' + i, (save.boatTier || 0) === i); // bigger build area for bigger boats
  renderPalette(); drawGrid(); renderStats(); renderBlueprints(); renderIdle(); renderGoal();
}

// Blueprints (Max Fun): 5 slots to save boat designs and load them back later
function renderBlueprints() {
  $('bps').innerHTML = `<b class="bpt">Blueprints</b>` + meta.blueprints.map((bp, i) => `<div class="bp${bp ? '' : ' empty'}">
      <span>${i + 1}. ${bp ? bp.design.length + ' blocks' : 'Empty'}</span>
      <button class="tb sm" data-bp="${i}" data-act="save" title="Save the current boat here">Save</button>
      ${bp ? `<button class="tb sm" data-bp="${i}" data-act="load" title="Load this boat">Load</button><button class="tb sm x" data-bp="${i}" data-act="del" title="Delete">&times;</button>` : ''}</div>`).join('');
}
function blueprintClick(e) {
  const b = e.target.closest('[data-bp]');
  if (!b) return;
  const i = +b.dataset.bp, act = b.dataset.act;
  if (act === 'save') { saveBlueprint(i, save.design); flash(`Saved to blueprint ${i + 1}.`); }
  else if (act === 'del') { clearBlueprint(i); }
  else if (act === 'load') {
    const r = loadBlueprint(i, gridW(), gridH());
    if (!r) return;
    undo.push(JSON.stringify(save.design));
    const types = []; // no more kinds of active block than you have slots
    save.design = r.design.filter(b => { const a = PARTS[b.t].active; if (!a || types.includes(a)) return true; if (types.length >= slots()) { r.missing[b.t] = (r.missing[b.t] || 0) + 1; return false; } types.push(a); return true; });
    ensureWheels();
    const miss = Object.entries(r.missing);
    flash(miss.length ? `Loaded blueprint ${i + 1}, but you're short of: ${miss.map(([t, n]) => n + ' ' + PARTS[t].name.toLowerCase()).join(', ')}.` : `Loaded blueprint ${i + 1}.`);
    persist();
  }
  renderBuild();
}
function changed() { persist(); renderBuild(); dispatchEvent(new Event('boatchange')); }

function cellAt(e) {
  const r = canvas().getBoundingClientRect();
  if (view) return { c: Math.floor(view.x + (e.clientX - r.left) / view.z), r: Math.floor(view.y + (e.clientY - r.top) / view.z) };
  return { c: Math.floor((e.clientX - r.left) / r.width * gridW()), r: Math.floor((e.clientY - r.top) / r.height * gridH()) };
}

function paint(e, del) {
  const { c, r } = cellAt(e);
  if (c < 0 || r < 0 || c >= gridW() || r >= gridH()) return;
  const i = save.design.findIndex(b => b.c === c && b.r === r);
  if (del || erasing) { if (i >= 0) { save.design.splice(i, 1); changed(); } return; }
  if (i >= 0 && save.design[i].t === tool) return;
  const hasCore = save.design.some(b => b.t === CORE);
  if (i < 0 && !(tool === CORE && hasCore) && save.design.length >= maxBlocks()) {
    flash(`Your boat is full: ${maxBlocks()} blocks max. Remove one to add another, or tap an existing block to swap this one in its place.`);
    // make it hard to miss: the Blocks counter shakes and glows red
    const row = document.querySelector('#stats .row.full'); if (row) { row.classList.remove('nope'); void row.offsetWidth; row.classList.add('nope'); }
    return;
  }
  const act = PARTS[tool].active, used = activeTypes(save.design.filter((b, k) => k !== i));
  if (act && !used.includes(act) && used.length >= slots()) {
    flash(`Active slots full (${used.length}/${slots()}). Remove an active block, or buy another slot in the Shop.`); return;
  }
  const cap = PARTS[tool].maxOnBoat; // e.g. Ghost Horn: 3 per boat
  if (cap && save.design.filter((b, k) => k !== i && (PARTS[b.t].base || b.t) === (PARTS[tool].base || tool)).length >= cap) { flash(`${PARTS[tool].name}: ${cap} per boat max.`); return; }
  if (tool === CORE) save.design = save.design.filter(b => b.t !== CORE);
  else if (remaining(tool) <= 0) { flash(`Out of ${PARTS[tool].name.toLowerCase()}s. Buy packs in the Shop.`); return; }
  const j = save.design.findIndex(b => b.c === c && b.r === r);
  if (j >= 0) save.design.splice(j, 1);
  save.design.push({ c, r, t: tool });
  changed();
}

export function initBuild(launch) {
  onLaunch = launch;
  const bc = canvas();
  $('pal').addEventListener('click', e => {
    const tb = e.target.closest('[data-ptab]');
    if (tb) { palTab = tb.dataset.ptab; renderPalette(); return; }
    const b = e.target.closest('.pb');
    if (!b || b.disabled) return;
    tool = b.dataset.t; erasing = false; $('tErase').classList.remove('on'); renderPalette();
  });
  // Placing blocks: a tap places one. Dragging paints a line of blocks straight away with a mouse, but on a phone only after
  // you hold your finger still for a moment (so a swipe, or a palm resting on the screen, never changes the boat by accident).
  let hold = null, start = null, before = '';
  const begin = (e, del) => { painting = true; before = JSON.stringify(save.design); paint(e, del); };
  const end = () => { // one Undo step per tap or line, and none if nothing changed
    clearTimeout(hold); start = null; if (!painting) return; painting = false; makeRoom();
    if (JSON.stringify(save.design) !== before) { undo.push(before); if (undo.length > 60) undo.shift(); }
  };
  // two fingers: zoom and move; one finger swiping (not held still first): move
  const fingers = new Map(); let pinch = null, pan = null;
  const two = () => { const [a, b] = [...fingers.values()], q = bc.getBoundingClientRect(); return { d: Math.max(20, Math.hypot(a.x - b.x, a.y - b.y)), x: (a.x + b.x) / 2 - q.left, y: (a.y + b.y) / 2 - q.top }; };
  const lift = e => { fingers.delete(e.pointerId); pinch = null; pan = null; };
  bc.addEventListener('click', () => { if (PHONE.matches && !full) openBuilder(); });
  bc.addEventListener('wheel', e => { if (!full) return; e.preventDefault(); const q = bc.getBoundingClientRect(), px = e.clientX - q.left, py = e.clientY - q.top, v = view, gx = v.x + px / v.z, gy = v.y + py / v.z, z = Math.max(wholeZ(v), Math.min(MAX_Z, v.z * Math.exp(-e.deltaY * 0.002))); view = clampView({ ...v, z, x: gx - px / z, y: gy - py / z, pinched: true }); drawGrid(); }, { passive: false });
  bc.addEventListener('pointerdown', e => {
    if (PHONE.matches && !full) return; // (the boat on the Build tab: a tap opens the builder)
    e.preventDefault(); cancelAnimationFrame(gliding); document.body.classList.remove('bstats');
    if (full && e.pointerType !== 'mouse') {
      fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (fingers.size === 2) { end(); pan = null; const t = two(); pinch = { ...t, z: view.z, gx: view.x + t.x / view.z, gy: view.y + t.y / view.z }; }
    }
    if (e.pointerType === 'mouse') { try { bc.setPointerCapture(e.pointerId); } catch {} begin(e, e.button === 2); return; }
    if (!e.isPrimary) { end(); return; } // a second finger: not a tap, so place nothing
    try { bc.setPointerCapture(e.pointerId); } catch {}
    end(); start = { x: e.clientX, y: e.clientY, e };
    hold = setTimeout(() => { if (start) { begin(start.e, false); flash(erasing ? 'Erasing: drag over the blocks to remove.' : 'Painting: drag to place a line of blocks.'); } }, 350);
  });
  bc.addEventListener('pointermove', e => {
    if (fingers.has(e.pointerId)) fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinch && fingers.size === 2) { const t = two(), z = Math.max(wholeZ(view), Math.min(MAX_Z, pinch.z * t.d / pinch.d)); view = clampView({ ...view, z, x: pinch.gx - t.x / z, y: pinch.gy - t.y / z, pinched: true }); drawGrid(); return; }
    if (pan && e.isPrimary) { view = clampView({ ...view, x: pan.vx - (e.clientX - pan.x) / view.z, y: pan.vy - (e.clientY - pan.y) / view.z }); drawGrid(); return; }
    if (painting) { if (e.isPrimary) paint(e, e.buttons === 2); return; }
    if (start && Math.hypot(e.clientX - start.x, e.clientY - start.y) > 12) { clearTimeout(hold); if (full && view) pan = { x: start.x, y: start.y, vx: view.x, vy: view.y }; start = null; } // a swipe: place nothing (it moves the view in the full-screen builder)
  });
  bc.addEventListener('pointerup', e => { lift(e); if (!e.isPrimary) return; if (!painting && start) begin(start.e, false); end(); }); // (a quick tap places its block here)
  bc.addEventListener('pointercancel', e => { lift(e); end(); });
  bc.addEventListener('contextmenu', e => e.preventDefault());
  $('bps').addEventListener('click', blueprintClick);
  $('tErase').onclick = () => { erasing = !erasing; $('tErase').classList.toggle('on', erasing); renderPalette(); };
  // (Undo never brings back blocks you no longer have, e.g. ones used up in the Synthesizer since)
  $('tView').onclick = pickScene;
  $('tEdit').onclick = openBuilder; $('tDone').onclick = () => (document.body.classList.contains('bstats') ? document.body.classList.remove('bstats') : closeBuilder()); // ✕ (closes the Stats drawer first)
  $('tStats').onclick = () => document.body.classList.toggle('bstats');
  $('tZoom').onclick = () => { if (!view) return; const v = view; if (zoomedOut()) glide(fitView(v.W, v.H)); else glide(clampView({ ...v, z: 0 })); view.pinched = false; };
  addEventListener('keydown', e => { if (e.key === 'Escape' && full && !document.querySelector('.tut')) closeBuilder(); });
  $('tUndo').onclick = () => { if (undo.length) { save.design = JSON.parse(undo.pop()); fitDesignToInv(); changed(); } };
  $('tAuto').onclick = () => { const d = autoBuild(); if (d.length < 2) return flash('You need some blocks first: open a pack in the Shop.'); undo.push(JSON.stringify(save.design)); save.design = d; erasing = false; $('tErase').classList.remove('on'); changed(); if (full && view) { view.pinched = false; glide(fitView(view.W, view.H)); } flash('Built from your best blocks! Undo brings your old boat back.'); };
  $('tClear').onclick = () => { undo.push(JSON.stringify(save.design)); save.design = save.design.filter(b => b.t === CORE); changed(); };
}
