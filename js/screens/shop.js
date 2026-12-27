// Shop screen: block packs (the only way to get blocks; better ones open as you reach further stages),
// the Mystery Pet Box, active slots and bigger boats.
import { CONSUMABLES, ownedCons, buyLeft, buyCons, MAX_PER_RUN, MAX_OWNED, selected as selectedCons, toggleSel } from '../consumables.js';
import { bagHTML } from '../ui/bag.js';
import { SPECIAL_PLUS, PACKS, PARTS, ORDER, SPECIAL_SHOP, ACTIVE_SHOP, SLOT_PRICES, BOAT_TIERS, BLOCK_SHOP, packUnlockAt, packCount, SHINY_CHANCE } from '../config.js';
import { $, fmt } from '../util.js';
import { save, persist, addParts, owned, slots, boatTier, upgradeBoat, rollPack, packOpen, plusUnlocked } from '../save.js';
import { bumpStat, peakStat, takeEarned } from '../game/narrator.js';
import { updateTopBar, openModal, closeModal } from '../ui/shell.js';
import { paintIcons } from '../art.js';
import { sfx } from '../audio/sound.js';
import { boxCard, openPetBox } from './pets.js';
import { isOpen } from '../unlocks.js';

const ACTIVE_LIST = Object.keys(ACTIVE_SHOP);
const price = c => `<span class="coin"></span>${fmt(c)}`;

export function renderShop() {
  const stageOf = p => `stage ${p.stage + 1} (${fmt(packUnlockAt(p))} m)`;
  const packs = PACKS.map((p, i) => {
    const open = packOpen(p), list = Object.entries(p.weights), total = list.reduce((a, [, w]) => a + w, 0);
    const icons = list.map(([t, w]) => `<span class="pk-odds"><canvas class="ico" data-t="${t}" title="${PARTS[t].name}"></canvas><i>${Math.max(1, Math.round(w / total * 100))}%</i>${owned(t) ? '' : '<em>NEW</em>'}</span>`).join('');
    return `<div class="pack blockpack${open ? '' : ' locked'}">
      <div class="box ${p.cls}"></div>
      <h3>${p.name}</h3>
      <p>${packCount(p)[0][0]} to ${packCount(p).at(-1)[0]} blocks${p.legendary ? ', and one is always an <b>active block</b>' : ''}</p>
      <div class="contents">${p.legendary ? '<span class="qm rare" title="One guaranteed active block (or a coin magnet)">★</span>' : ''}${Object.entries(p.ultra || {}).map(([t, c]) => `<span class="pk-odds ultra"><canvas class="ico" data-t="${t}" title="${PARTS[t].name} (ultra rare)"></canvas><i>${Math.round(c * 100)}%</i>${owned(t) ? '' : '<em>NEW</em>'}</span>`).join('')}${icons}</div>
      ${open
        ? `<button class="buy" data-i="${i}" ${save.coins < p.cost ? 'disabled' : ''}>${price(p.cost)}</button>`
        : `<button class="buy" disabled>${p.plus && save.best >= packUnlockAt(p) ? `Unlock River+${p.plus}` : `Reach ${stageOf(p)}`}</button>`}
    </div>`;
  }).join('');

  const n = slots(), next = SLOT_PRICES[n - 1];
  const slotCard = `<div class="pack slot">
      <div class="slots">${[1, 2, 3].map(k => `<span class="sl${k <= n ? ' on' : ''}">${k}</span>`).join('')}</div>
      <h3>Active slots: ${n} of 3</h3>
      <p>Each slot lets your boat use one more kind of active block (the ship's wheel counts as one).</p>
      ${next ? `<button class="buy" data-slot="1" ${save.coins < next ? 'disabled' : ''}>Slot ${n + 1}: ${price(next)}</button>` : '<button class="buy" disabled>All slots unlocked</button>'}
    </div>`;

  const bt = save.boatTier || 0, nextB = BOAT_TIERS[bt + 1];
  const boatCard = `<div class="pack boatup">
      <div class="grid3">${BOAT_TIERS.map((t, i) => `<span class="${i <= bt ? 'on' : ''}" style="width:${t.w * 2.2}px;height:${t.h * 3.3}px" title="${t.max} blocks"></span>`).join('')}</div>
      <h3>Bigger boat: ${boatTier().max} blocks</h3>
      <p>${nextB ? `Raise your boat's block limit to ${nextB.max} and get a bigger build grid (${nextB.w} &times; ${nextB.h}).` : `Biggest boat: ${boatTier().max} blocks on a ${boatTier().w} &times; ${boatTier().h} grid.`}</p>
      ${!nextB ? '<button class="buy" disabled>Maxed out</button>' : plusUnlocked() < (nextB.plus || 0) ? `<button class="buy" disabled>Unlock River+${nextB.plus}</button>` : `<button class="buy" data-boat="1" ${save.coins < nextB.cost ? 'disabled' : ''}>${price(nextB.cost)}</button>`}
    </div>`;
  // Special blocks (Auto Steer, Auto Clicker): one of each, sold only here, once you've unlocked their River+ level
  const autoCard = Object.keys(SPECIAL_SHOP).map(t => {
    const cost = SPECIAL_SHOP[t], has = owned(t) > 0, need = SPECIAL_PLUS[t] || 0;
    return `<div class="pack special">
      <canvas class="ico big" data-t="${t}"></canvas>
      <h3>${PARTS[t].name}</h3>
      <p>${PARTS[t].d}</p>
      ${has ? '<button class="buy" disabled>Owned: place it in Build</button>' : plusUnlocked() < need ? `<button class="buy" disabled>Unlock River+${need}</button>` : `<button class="buy" data-auto="${t}" ${save.coins < cost ? 'disabled' : ''}>${price(cost)}</button>`}
    </div>`;
  }).join('');
  // block packs first: they're the main thing to buy
  $('packs').innerHTML = `<h2 class="shead" id="packHead">Block packs</h2><p class="note">Packs are the only way to get new blocks. Reach further stages to open better packs. ✨ Every block has a ${Math.round(SHINY_CHANCE * 100)}% chance to come out <b>shiny</b> (10% more health and ram damage).</p>${packs}
    ${isOpen('pets') ? `<h2 class="shead">Pets</h2>${boxCard()}` : ''}
    <h2 class="shead">Upgrades</h2>${slotCard}${boatCard}
    <h2 class="shead" id="consHead">🎒 Consumables</h2><p class="note consnote">One-run boosts. Pick up to ${MAX_PER_RUN} to bring (here, or on the Build or 🚀 Launch tab); they're used up when your next run starts. Runs with consumables don't count on the Endless leaderboards.</p>
    ${bagHTML()}
    <div class="consgrid">${CONSUMABLES.map(c => { const own = ownedCons(c.id), left = buyLeft(c.id);
      const on = selectedCons().includes(c.id), full = selectedCons().length >= MAX_PER_RUN;
      return `<div class="cons${c.price ? '' : ' wheelonly'}${on ? ' picked' : ''}">${on ? '<span class="cpicked">🎒 Next run</span>' : ''}<div class="ci">${c.icon}</div><b>${c.name}</b><small>${c.desc}</small><span class="cown">You have ${own}${own >= MAX_OWNED ? ' (max)' : ''}</span>
        ${own ? `<button class="bring${on ? ' on' : ''}" data-bag="${c.id}" ${!on && full ? 'disabled' : ''}>${on ? '✓ Bringing' : full ? 'Bag full (3)' : '🎒 Bring next run'}</button>` : ''}
        ${c.price ? `<button class="buy" data-cons="${c.id}" ${left && save.coins >= c.price && own < MAX_OWNED ? '' : 'disabled'}>${left ? `🪙 ${fmt(c.price)}` : 'Sold out today'}</button><span class="cleft">${left} of ${c.daily} left today</span>` : '<span class="cleft">🎡 Reward Wheel only</span>'}</div>`; }).join('')}</div>
    <h2 class="shead">Special</h2>${autoCard}`;
  paintIcons($('packs'));
}

function showGot(title, got, extra = '') {
  const earned = takeEarned();
  const cards = Object.keys(got).sort((a, b) => (PARTS[b].shiny ? 1 : 0) - (PARTS[a].shiny ? 1 : 0) || ORDER.indexOf(PARTS[a].base || a) - ORDER.indexOf(PARTS[b].base || b)).map((t, i) =>
    `<div class="gi${PARTS[t].active ? ' rare' : ''}${PARTS[t].shiny ? ' shinyg' : ''}" style="animation-delay:${i * 0.12}s"><canvas class="ico" data-t="${t}"></canvas><b>+${got[t]}</b><span>${PARTS[t].shiny ? '✨ ' : ''}${PARTS[t].name}</span></div>`).join('');
  openModal(`<h2>${title}</h2>${extra}<div class="got">${cards}</div>
    ${earned.length ? `<div class="achl">${earned.map(a => `<div><b>Achievement: ${a.title}</b> <span>${a.desc} +${a.gold || 0} gold</span></div>`).join('')}</div>` : ''}
    <button class="big" id="mOk">Nice!</button>`);
  $('mOk').onclick = closeModal;
}

function openPack(p) {
  if (save.coins < p.cost || !packOpen(p)) return;
  save.coins -= p.cost;
  const got = rollPack(p);
  for (const t in got) addParts(t, got[t]);
  bumpStat('packs', 1);
  const rare = Object.keys(got).some(t => PARTS[t].active || PARTS[t].shiny || t === 'magnet');
  persist(); updateTopBar(); renderShop();
  const ks = Object.keys(got), shiny = ks.some(t => PARTS[t].shiny), act = ks.some(t => PARTS[t].active && !PARTS[t].shiny);
  const ultra = ks.find(t => p.ultra && p.ultra[t]);
  const hit = [ultra && `👻 the ULTRA RARE ${PARTS[ultra].name}`, shiny && '✨ a shiny block', act && !ultra && 'an active block'].filter(Boolean).join(' and ');
  showGot(`${p.name} opened!`, got, hit ? `<p class="rarehit">★ Rare find: ${hit}! ★</p>` : '');
  if (shiny || ultra) shinyMoment();
}

// ✨ a shiny block: trumpets, and the whole screen flashes shiny gold with sparkles for a moment
function shinyMoment() {
  sfx.shinyFanfare?.();
  const el = document.createElement('div'); el.className = 'shinyflash';
  el.innerHTML = Array.from({ length: 26 }, () => `<i style="left:${Math.random() * 100}%;top:${Math.random() * 100}%;animation-delay:${(Math.random() * 0.6).toFixed(2)}s;font-size:${14 + Math.random() * 26}px">✦</i>`).join('');
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1800);
}

function buySlot() {
  const n = slots(), cost = SLOT_PRICES[n - 1];
  if (!cost || save.coins < cost) return;
  save.coins -= cost; save.slots = n + 1;
  peakStat('slots', save.slots);
  const earned = takeEarned();
  persist(); updateTopBar(); renderShop();
  openModal(`<h2>Active slot ${n + 1} unlocked!</h2><p>Your boat can now use ${n + 1} kinds of active blocks at once.</p>
    ${earned.map(a => `<div class="achl"><div><b>Achievement: ${a.title}</b> <span>${a.desc} +${a.gold || 0} gold</span></div></div>`).join('')}<button class="big" id="mOk">Nice!</button>`);
  $('mOk').onclick = closeModal;
}

function buyBoat() {
  const next = BOAT_TIERS[(save.boatTier || 0) + 1];
  if (!next || save.coins < next.cost || plusUnlocked() < (next.plus || 0)) return;
  save.coins -= next.cost; upgradeBoat();
  peakStat('boatSize', next.max);
  const earned = takeEarned();
  persist(); updateTopBar(); renderShop();
  openModal(`<h2>Bigger boat: ${next.max} blocks!</h2><p>Your build grid is now ${next.w} &times; ${next.h}, and your boat can have up to ${next.max} blocks. Your current boat has been moved to stay centred.</p>
    ${earned.map(a => `<div class="achl"><div><b>Achievement: ${a.title}</b> <span>${a.desc} +${a.gold || 0} gold</span></div></div>`).join('')}<button class="big" id="mOk">Nice!</button>`);
  $('mOk').onclick = closeModal;
}

const SPECIAL_GOT = { autosteer: 'It steers around obstacles by itself, and you can still steer too.', autodrive: 'It steers around obstacles, goes after coins and boss minions, and steers like 5 ship\'s wheels. You can still steer too.', autoclicker: 'It fires your active blocks by itself as soon as they charge, and you can still press them too.' };
function buyAuto(t) {
  const cost = SPECIAL_SHOP[t];
  if (!cost || owned(t) > 0 || save.coins < cost || plusUnlocked() < (SPECIAL_PLUS[t] || 0)) return;
  save.coins -= cost; addParts(t, 1);
  persist(); updateTopBar(); renderShop(); sfx.achievement?.();
  openModal(`<h2>${PARTS[t].name}!</h2><div class="got"><div class="gi rare"><canvas class="ico" data-t="${t}"></canvas><b>+1</b><span>${PARTS[t].name}</span></div></div><p>Place it on your boat in the Build tab. ${SPECIAL_GOT[t] || ''}</p><button class="big" id="mOk">Nice!</button>`);
  paintIcons(document.getElementById('mc')); $('mOk').onclick = closeModal;
}

export function initShop() {
  $('packs').addEventListener('click', e => {
    const bg = e.target.closest('[data-bag]'); if (bg) { if (!bg.disabled) { toggleSel(bg.dataset.bag); renderShop(); } return; }
    const cb = e.target.closest('[data-cons]'); if (cb) { if (!cb.disabled && buyCons(cb.dataset.cons)) { updateTopBar(); renderShop(); } return; }
    const b = e.target.closest('.buy');
    if (!b || b.disabled) return;
    if (b.classList.contains('petbuy')) openPetBox(renderShop);
    else if (b.dataset.i) openPack(PACKS[+b.dataset.i]);
    else if (b.dataset.slot) buySlot();
    else if (b.dataset.boat) buyBoat();
    else if (b.dataset.auto) buyAuto(b.dataset.auto);
  });
}
