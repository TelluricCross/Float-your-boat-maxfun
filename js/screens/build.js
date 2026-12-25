import { bagHTML, wireBag } from '../ui/bag.js';
import { renderIdle } from '../ui/idlebar.js';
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
  // about a screen tall (and at least as tall as the boat grid next to it), whatever sits above it (the idle boat banner)
  if (SHORT.matches && p.offsetParent) { const g = document.querySelector('#v-build .gridcol'); p.style.maxHeight = Math.max(220, innerHeight - 16, g ? g.offsetHeight : 0) + 'px'; } else p.style.maxHeight = '';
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

function drawGrid() {
  const GW = gridW(), GH = gridH(), bc = canvas();
  // the grid canvas matches the boat size you've bought (40 px per cell)
  if (bc.width !== GW * 40 || bc.height !== GH * 40) { bc.width = GW * 40; bc.height = GH * 40; }
  const g = bc.getContext('2d'), k = bc.width / (GW * S);
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, bc.width, bc.height); g.setTransform(k, 0, 0, k, 0, 0);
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
  $('stats').innerHTML = bagHTML() + `<h3>Boat stats</h3>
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
    <div class="course locked"><span>Stage 1 is River Run. Stages 2&ndash;10 are random every run (10 stages to the treasure).</span></div>
    <button class="big" id="launch" ${cls === 'bad' ? 'disabled' : ''}>Launch!</button>`;
  $('launch').onclick = () => onLaunch();
  for (const [id, pid] of [['bpetc0', meta.pets.sel], ['bpetc1', meta.fish?.pet]]) {
    const pc = $(id), p = PET_BY_ID[pid]; if (!pc || !p) continue;
    const g = pc.getContext('2d'); g.clearRect(0, 0, pc.width, pc.height); drawPet(g, p, pc.width / 2, pc.height / 2 + 4, 1.3, 0, { card: true });
  }
  $('bpet0').onclick = () => showScreen('pets');
  $('bpet1').onclick = () => document.querySelector('#tabs [data-tab="fishing"]')?.click(); // (fish pets are picked in the Fishing tab)
  wireBag($('stats'), renderStats);
}
// your 2 pet spots: the regular pet (every run but fishing) and the fishing buddy (Fishing River only). Tap one to change it.
function petCard() {
  const p = PET_BY_ID[meta.pets.sel], f = PET_BY_ID[meta.fish?.pet];
  const spot = (n, pet, label, where, empty) => `<button class="bpet" id="bpet${n}"><canvas id="bpetc${n}" width="76" height="56"></canvas><span>${label}</span><b>${pet ? pet.name : empty}</b><small>${where}</small></button>`;
  return `<div class="bpets">${spot(0, p, '🐾 Pet', 'Every run but fishing', 'None: pick one')}${spot(1, f, '🐠 Fishing buddy', 'Fishing River only', 'None yet')}</div>`;
}

let palHooked = false;
function hookPal() { if (palHooked) return; palHooked = true; $('pal').addEventListener('scroll', palHint, { passive: true }); addEventListener('resize', () => $('pal').offsetParent && palHint()); }
export function renderBuild() {
  ensureWheels(); hookPal();
  for (let i = 1; i <= 2; i++) document.body.classList.toggle('boat' + i, (save.boatTier || 0) === i); // bigger build area for bigger boats
  renderPalette(); drawGrid(); renderStats(); renderBlueprints(); renderIdle();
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
function changed() { persist(); renderBuild(); }

function cellAt(e) {
  const r = canvas().getBoundingClientRect();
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
    clearTimeout(hold); start = null; if (!painting) return; painting = false;
    if (JSON.stringify(save.design) !== before) { undo.push(before); if (undo.length > 60) undo.shift(); }
  };
  bc.addEventListener('pointerdown', e => {
    e.preventDefault();
    if (e.pointerType === 'mouse') { try { bc.setPointerCapture(e.pointerId); } catch {} begin(e, e.button === 2); return; }
    if (!e.isPrimary) { end(); return; } // a second finger: not a tap, so place nothing
    try { bc.setPointerCapture(e.pointerId); } catch {}
    end(); start = { x: e.clientX, y: e.clientY, e };
    hold = setTimeout(() => { if (start) { begin(start.e, false); flash(erasing ? 'Erasing: drag over the blocks to remove.' : 'Painting: drag to place a line of blocks.'); } }, 350);
  });
  bc.addEventListener('pointermove', e => {
    if (painting) { if (e.isPrimary) paint(e, e.buttons === 2); return; }
    if (start && Math.hypot(e.clientX - start.x, e.clientY - start.y) > 12) { clearTimeout(hold); start = null; } // a swipe: place nothing
  });
  bc.addEventListener('pointerup', e => { if (!e.isPrimary) return; if (!painting && start) begin(start.e, false); end(); }); // (a quick tap places its block here)
  bc.addEventListener('pointercancel', end);
  bc.addEventListener('contextmenu', e => e.preventDefault());
  $('bps').addEventListener('click', blueprintClick);
  $('tErase').onclick = () => { erasing = !erasing; $('tErase').classList.toggle('on', erasing); renderPalette(); };
  // (Undo never brings back blocks you no longer have, e.g. ones used up in the Synthesizer since)
  $('tView').onclick = pickScene;
  $('tUndo').onclick = () => { if (undo.length) { save.design = JSON.parse(undo.pop()); fitDesignToInv(); changed(); } };
  $('tClear').onclick = () => { undo.push(JSON.stringify(save.design)); save.design = save.design.filter(b => b.t === CORE); changed(); };
}
