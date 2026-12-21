// 🎣 The Fishing tab: everything fishing. Set sail on the Fishing River (2 runs a day, plus bonus runs), see your
// Fish Hold, fill orders on the Harbor Board for Pearls, swap Pearls for gold at the Pearl Exchange, open Tackle Boxes,
// and pick your fish pet. The rules and numbers are in fishing.js.
import { selected as selectedConsF, CONS_BY_ID } from '../consumables.js';
import { $, fmt } from '../util.js';
import { meta } from '../meta.js';
import { save } from '../save.js';
import { PARTS } from '../config.js';
import { openModal, closeModal, updateTopBar } from '../ui/shell.js';
import { FISH, FISH_BY_ID, RARITY_F, FISH_PETS, FISH_RUNS, fishRunsLeft, useFishRun, weeklyClear, nextClear, RANKS, rankOf, board,
  boardSize, rerollsLeft, rerollOrder, orderPay, canFill, fillOrder, LEGEND_ORDER, legendOpen, legendBack, demandOf, PEARL_GOLD, exchange,
  BOXES, openBox, holdCount, ORDER_EVERY } from '../fishing.js';
import { drawPet, PET_BY_ID } from '../game/pets.js';
import { paintIcons } from '../art.js';
import { bumpStat, peakStat, takeEarned } from '../game/narrator.js';
import { showEarned, boatOk, FIX } from './fun.js';

let launch = () => false;
const left = ms => { ms = Math.max(0, ms); const h = Math.floor(ms / 36e5), m = Math.floor(ms % 36e5 / 6e4); return h >= 24 ? `${Math.floor(h / 24)} d ${h % 24} h` : h ? `${h} h ${m} min` : `${m} min`; };
// a fish drawn as a little icon (the same look as on the river)
const fishIcon = (id, big = false) => `<canvas class="fishico${big ? ' big' : ''}" data-fish="${id}" width="${big ? 64 : 40}" height="${big ? 40 : 26}"></canvas>`;
function paintFish(root) {
  root.querySelectorAll('canvas.fishico').forEach(cv => {
    const f = FISH_BY_ID[cv.dataset.fish]; if (!f) return;
    const g = cv.getContext('2d'), s = cv.width / 40; g.clearRect(0, 0, cv.width, cv.height); g.save(); g.translate(cv.width / 2, cv.height / 2); g.scale(s, s);
    if (f.r) { const gr = g.createRadialGradient(0, 0, 2, 0, 0, 18); gr.addColorStop(0, RARITY_F[f.r].col + '99'); gr.addColorStop(1, RARITY_F[f.r].col + '00'); g.fillStyle = gr; g.fillRect(-20, -13, 40, 26); }
    g.fillStyle = f.fin; g.beginPath(); g.moveTo(-9, 0); g.lineTo(-17, -7); g.lineTo(-17, 7); g.closePath(); g.fill();
    if (f.id === 'swordfish') { g.strokeStyle = f.fin; g.lineWidth = 2; g.beginPath(); g.moveTo(11, -1); g.lineTo(19, -2); g.stroke(); }
    g.fillStyle = f.body; g.beginPath(); g.ellipse(0, 0, 12, 6.5, 0, 0, 7); g.fill();
    if (f.id === 'koi') { g.fillStyle = '#fff'; g.beginPath(); g.arc(-2, -1, 2.6, 0, 7); g.fill(); }
    g.fillStyle = '#fff'; g.beginPath(); g.arc(7, -2, 2, 0, 7); g.fill(); g.fillStyle = '#1a1a2a'; g.beginPath(); g.arc(7.5, -2, 1, 0, 7); g.fill();
    g.restore();
  });
}
const pearls = n => `<b class="pearl">🐚 ${fmt(n)}</b>`;
const needList = o => Object.entries(o.need).map(([id, n]) => { const have = meta.fish.hold[id] || 0; return `<span class="need${have >= n ? ' ok' : ''}">${fishIcon(id)}${n} ${FISH_BY_ID[id].name}<small>${Math.min(have, n)}/${n}</small></span>`; }).join('');

export function renderFishing() {
  const cleared = weeklyClear();
  const f = meta.fish, runs = fishRunsLeft(), R = rankOf(), next = RANKS[R + 1];
  const orders = board();
  // set sail
  const sail = `<div class="fcard fishsail"><h2>🎣 Fishing River</h2>
    <p class="small">10 stages of fishing waters with docks, marinas and buoys. <b>Fish swim where coins would be</b>: sail into them to catch them (rarer fish glow brighter). No gold here: your pay is fish. Bosses at stages 5 and 10 as usual.</p>
    ${save.design.some(b => b.t === 'helm' || PARTS[b.t]?.autodrive) ? '' : `<p class="steertip">⚠️ <b>Steering recommended!</b> Fish are spread all over the river, so add a <b>Ship's Wheel</b> (or Auto Drive) in Build to steer into them.</p>`}
    ${selectedConsF().length ? `<p class="small">🎒 Bringing: <b>${selectedConsF().map(id => CONS_BY_ID[id].icon + ' ' + CONS_BY_ID[id].name).join(', ')}</b> (change on the Launch tab)</p>` : ''}
    <p>Runs left today: <b>${runs}</b> <small>(${FISH_RUNS} free a day${f.bonus ? `, ${f.bonus} bonus saved` : ''})</small></p>
    <button class="big" id="goFish" ${runs ? '' : 'disabled'}>${runs ? 'Cast off!' : 'Come back tomorrow'}</button>
    <p class="msg" id="fishMsg"></p></div>`;
  // fish hold
  const hold = `<div class="fcard fishhold"><h2>🧊 Fish Hold</h2>
    <p class="small">${holdCount()} fish. Cleared every Sunday at midnight (in ${left(nextClear() - Date.now())}): leftovers sell for scraps, but a Golden Koi is kept.</p>
    <div class="holdgrid">${FISH.map(x => `<span class="hf r${x.r}${f.hold[x.id] ? '' : ' none'}">${fishIcon(x.id)}<b>${f.hold[x.id] || 0}</b><small>${x.name}${demandOf(x.id) < 0.85 ? ' 📉' : ''}</small></span>`).join('')}</div>
    <p class="small">📉 = cheap right now (lots were just turned in: orders with it pay less for a few days).</p></div>`;
  // harbor board
  const L = legendOpen();
  const legend = `<div class="order legend${L && canFill(LEGEND_ORDER) ? ' can' : ''}"><div class="oh"><b>⭐ ${LEGEND_ORDER.who}</b> <span>${pearls(orderPay(LEGEND_ORDER))} + an Angler's Tackle Box</span></div>
    ${L ? `<div class="needs">${needList(LEGEND_ORDER)}</div><button class="tb" data-fill="legend" ${canFill(LEGEND_ORDER) ? '' : 'disabled'}>Fill order</button>` : `<p class="small">Filled! The Sea Witch returns in ${left(legendBack() - Date.now())} (Mondays and Thursdays).</p>`}</div>`;
  const ord = orders.map(o => `<div class="order o-${o.size}${canFill(o) ? ' can' : ''}"><div class="oh"><b>${o.who}</b> <span class="osz">${o.size}</span> <span>${pearls(orderPay(o))}</span></div>
    <div class="needs">${needList(o)}</div>
    <button class="tb" data-fill="${o.id}" ${canFill(o) ? '' : 'disabled'}>Fill order</button> <button class="tb sm ghostb" data-reroll="${o.id}" ${rerollsLeft() > 0 ? '' : 'disabled'}>Swap (${Math.max(0, rerollsLeft())} left today)</button></div>`).join('');
  const harbor = `<div class="fcard harbor"><h2>⚓ Harbor Board</h2>
    <p class="rank">${RANKS[R].icon} <b>${RANKS[R].name}</b> · ${f.filled} orders filled${next ? ` · ${next.at - f.filled} more to ${next.icon} ${next.name} (${next.perk})` : ' · top rank!'}</p>
    ${legend}${ord}
    ${orders.length < boardSize() ? `<p class="small">New order in ${left(f.next - Date.now())} (one every ${ORDER_EVERY / 36e5} hours, up to ${boardSize()}).</p>` : ''}</div>`;
  // pearl exchange + tackle boxes
  const shop = `<div class="fcard pearls"><h2>🐚 Pearls: ${fmt(f.pearls)}</h2>
    <p class="small">Earned by filling orders. Swap them for gold (1 🐚 = ${PEARL_GOLD} gold) or spend them on Tackle Boxes.</p>
    <div class="exrow"><button class="tb" data-ex="1" ${f.pearls >= 1 ? '' : 'disabled'}>1 🐚 → ${PEARL_GOLD}</button><button class="tb" data-ex="10" ${f.pearls >= 10 ? '' : 'disabled'}>10 🐚 → ${fmt(PEARL_GOLD * 10)}</button><button class="tb" data-ex="all" ${f.pearls ? '' : 'disabled'}>All → ${fmt(f.pearls * PEARL_GOLD)}</button></div>
    <div class="boxes">${BOXES.map(b => `<div class="tbox ${b.id}"><div class="ti">${b.icon}</div><b>${b.name}</b><small>${b.says}</small><button class="tb" data-box="${b.id}" ${f.pearls >= b.cost ? '' : 'disabled'}>🐚 ${b.cost}</button></div>`).join('')}</div></div>`;
  // fish pets
  const pet = `<div class="fcard fishpet"><h2>🐠 Fishing buddy</h2>
    <p class="small"><b>Fish pets only join the Fishing River</b> (your regular pet comes on every other run). Each makes rarer fish turn up a little more often. Found in Tackle Boxes.</p>
    <div class="fpets">${Object.entries(FISH_PETS).map(([id, P]) => { const own = f.pets.includes(id), on = f.pet === id;
      return `<div class="fp${own ? '' : ' locked'}${on ? ' on' : ''}"><canvas class="fpc" data-pet="${id}" width="90" height="70"></canvas><b>${own ? P.name : '???'}</b><small>${own ? P.job + '. ' + Object.entries(P.boost).map(([r, m]) => `+${Math.round((m - 1) * 100)}% ${RARITY_F[r].name.toLowerCase()} fish`).join(', ') + (P.koi ? ', Golden Koi a bit more often' : '') : (id === 'fp_koi' ? "Kraken's Treasure Chest" : "Angler's Tackle Box")}</small>
        ${own ? `<button class="tb sm" data-fpet="${id}">${on ? 'Equipped ✓' : 'Equip'}</button>` : ''}</div>`; }).join('')}</div>
    ${f.pet ? '<button class="tb sm" data-fpet="">Fish without a pet</button>' : ''}</div>`;
  $('fishbox').innerHTML = `<div class="fgrid">${sail}${hold}${harbor}${shop}${pet}</div>`;
  paintFish($('fishbox'));
  $('fishbox').querySelectorAll('canvas.fpc').forEach(cv => { const d = PET_BY_ID[cv.dataset.pet], g = cv.getContext('2d'); g.clearRect(0, 0, 90, 70); if (!d) return; g.save(); if (!f.pets.includes(cv.dataset.pet)) g.filter = 'brightness(0) opacity(.35)'; drawPet(g, d, 45, 40, 1.6, performance.now() / 1000); g.restore(); });
  fishDotUpdate();
  if (cleared) setTimeout(() => openModal(`<h2>🧊 Fish Hold cleared</h2><p>It's a new week! ${cleared.n} leftover fish were sold for scraps: <b class="pearl">+${cleared.pearls} 🐚</b>. Any Golden Koi were kept.</p><button class="big" id="mOk">OK</button>`) || ($('mOk').onclick = () => { closeModal(); renderFishing(); }), 50);
}

export function fishDotUpdate() { const d = $('fishDot'); if (d) d.hidden = !fishRunsLeft(); }

function showPrize(title, res) {
  const lines = res.out.map(p => `<li class="pz ${p.k}">${p.k === 'gold' ? '🪙' : p.k === 'cos' ? '🎨' : p.k === 'spin' ? '🎡' : p.k === 'run' ? '🎣' : p.k === 'pet' ? '🐠' : '🧱'} ${p.text}</li>`).join('');
  openModal(`<h2>${title}</h2><ul class="prizes">${lines}</ul><p class="small">Cosmetics go to Boat style in the Daily tab; fish pets to the Fishing buddy slot.</p><button class="big" id="mOk">Nice!</button>`);
  $('mOk').onclick = () => { closeModal(); renderFishing(); const e = takeEarned(); if (e.length) showEarned(e); };
}

export function initFishing(startRun) {
  launch = startRun;
  setInterval(fishDotUpdate, 60e3);
  $('fishbox').addEventListener('click', e => {
    const t = e.target.closest('button'); if (!t || t.disabled) return;
    if (t.id === 'goFish') {
      if (!boatOk()) { $('fishMsg').textContent = FIX(); return; } // (checked before the run is used up)
      if (!useFishRun()) return renderFishing();
      launch({ fishing: true }); fishDotUpdate();
      return;
    }
    if (t.dataset.fill) {
      const r = fillOrder(t.dataset.fill); if (!r) return;
      bumpStat('ordersFilled'); updateTopBar();
      if (r.box) return showPrize(`⭐ Legendary order filled! +${r.pearls} 🐚`, r.box);
      if (r.rankUp) openModal(`<h2>${r.rankUp.icon} Promoted: ${r.rankUp.name}!</h2><p>+${r.pearls} 🐚 for the order.</p><p><b>New:</b> ${r.rankUp.perk}.</p><button class="big" id="mOk">Aye aye!</button>`) || ($('mOk').onclick = () => { closeModal(); renderFishing(); });
      renderFishing(); const ea = takeEarned(); if (ea.length) showEarned(ea);
      return;
    }
    if (t.dataset.reroll) { rerollOrder(t.dataset.reroll); return renderFishing(); }
    if (t.dataset.ex) { const n = t.dataset.ex === 'all' ? meta.fish.pearls : +t.dataset.ex; exchange(n); updateTopBar(); return renderFishing(); }
    if (t.dataset.box) { const res = openBox(t.dataset.box); if (res) { updateTopBar(); peakStat('cosmetics', meta.cos.owned.length); showPrize(`${res.box.icon} ${res.box.name}`, res); } return; }
    if (t.dataset.fpet !== undefined) { meta.fish.pet = t.dataset.fpet; import('../meta.js').then(m => m.saveMeta()); return renderFishing(); }
  });
}
