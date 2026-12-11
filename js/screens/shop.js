// Shop screen: tier packs (open as you sail further), active blocks, and active slots.
// Every block in a pack has a small chance to be a random active block instead.
import { PACKS, PARTS, ORDER, ACTIVE_SHOP, SLOT_PRICES, BOAT_TIERS, BLOCK_SHOP } from '../config.js';
import { $, fmt } from '../util.js';
import { save, persist, addParts, owned, slots, boatTier, upgradeBoat } from '../save.js';
import { bumpStat, peakStat, takeEarned } from '../game/narrator.js';
import { updateTopBar, openModal, closeModal } from '../ui/shell.js';
import { paintIcons } from '../art.js';
import { boxCard, openPetBox } from './pets.js';

const packOpen = p => save.best >= p.unlock;
const ACTIVE_LIST = Object.keys(ACTIVE_SHOP);
const price = c => `<span class="coin"></span>${fmt(c)}`;

export function renderShop() {
  const packs = PACKS.map((p, i) => {
    const open = packOpen(p);
    const icons = p.parts.map(t => `<canvas class="ico" data-t="${t}" title="${PARTS[t].name}"></canvas>`).join('');
    return `<div class="pack${open ? '' : ' locked'}">
      <div class="box ${p.cls}"></div>
      <h3>${p.name}</h3>
      <p>${p.n} blocks · ${Math.round(p.activeChance * 100 * 10) / 10}% active chance each</p>
      <div class="contents">${icons}<span class="qm rare" title="Rare: a random active block">★</span></div>
      ${open
        ? `<button class="buy" data-i="${i}" ${save.coins < p.cost ? 'disabled' : ''}>${price(p.cost)}</button>`
        : `<button class="buy" disabled>Reach ${fmt(p.unlock)} m</button>`}
    </div>`;
  }).join('');

  const actives = ACTIVE_LIST.map(t => `<div class="pack act">
      <canvas class="ico big" data-t="${t}"></canvas>
      <h3>${PARTS[t].name}</h3>
      <p>${PARTS[t].d}</p>
      <p class="own">Owned: ${owned(t)}</p>
      <button class="buy" data-a="${t}" ${save.coins < ACTIVE_SHOP[t] ? 'disabled' : ''}>${price(ACTIVE_SHOP[t])}</button>
    </div>`).join('');

  const specials = Object.keys(BLOCK_SHOP).map(t => `<div class="pack act">
      <canvas class="ico big" data-t="${t}"></canvas>
      <h3>${PARTS[t].name}</h3>
      <p>${PARTS[t].d}</p>
      <p class="own">Owned: ${owned(t)}</p>
      <button class="buy" data-sp="${t}" ${save.coins < BLOCK_SHOP[t] ? 'disabled' : ''}>${price(BLOCK_SHOP[t])}</button>
    </div>`).join('');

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
      ${nextB ? `<button class="buy" data-boat="1" ${save.coins < nextB.cost ? 'disabled' : ''}>${price(nextB.cost)}</button>` : '<button class="buy" disabled>Maxed out</button>'}
    </div>`;
  $('packs').innerHTML = `<h2 class="shead">Pets</h2>${boxCard()}
    <h2 class="shead">Upgrades</h2>${slotCard}${boatCard}
    <h2 class="shead">Special blocks</h2>${specials}
    <h2 class="shead">Active blocks</h2>${actives}
    <h2 class="shead">Tier packs</h2>${packs}`;
  paintIcons($('packs'));
}

function rollPack(p) {
  const got = {};
  for (let n = 0; n < p.n; n++) {
    const t = Math.random() < p.activeChance
      ? ACTIVE_LIST[Math.floor(Math.random() * ACTIVE_LIST.length)]
      : p.parts[Math.floor(Math.random() * p.parts.length)];
    got[t] = (got[t] || 0) + 1;
  }
  return got;
}

function showGot(title, got, extra = '') {
  const earned = takeEarned();
  const cards = Object.keys(got).sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b)).map((t, i) =>
    `<div class="gi${PARTS[t].active ? ' rare' : ''}" style="animation-delay:${i * 0.12}s"><canvas class="ico" data-t="${t}"></canvas><b>+${got[t]}</b><span>${PARTS[t].name}</span></div>`).join('');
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
  const rare = Object.keys(got).some(t => PARTS[t].active);
  persist(); updateTopBar(); renderShop();
  showGot(`${p.name} opened!`, got, rare ? '<p class="rarehit">★ Rare find: an active block! ★</p>' : '');
}

function buyActive(t) {
  if (save.coins < ACTIVE_SHOP[t]) return;
  save.coins -= ACTIVE_SHOP[t];
  addParts(t, 1);
  persist(); updateTopBar(); renderShop();
  showGot(`Bought: ${PARTS[t].name}`, { [t]: 1 }, '<p class="small">Place it in Build. It adds a button during runs.</p>');
}

function buySpecial(t) {
  if (save.coins < BLOCK_SHOP[t]) return;
  save.coins -= BLOCK_SHOP[t];
  addParts(t, 1);
  persist(); updateTopBar(); renderShop();
  showGot(`Bought: ${PARTS[t].name}`, { [t]: 1 }, '<p class="small">Place it in Build. It works by itself (no button, no active slot).</p>');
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
  if (!next || save.coins < next.cost) return;
  save.coins -= next.cost; upgradeBoat();
  peakStat('boatSize', next.max);
  const earned = takeEarned();
  persist(); updateTopBar(); renderShop();
  openModal(`<h2>Bigger boat: ${next.max} blocks!</h2><p>Your build grid is now ${next.w} &times; ${next.h}, and your boat can have up to ${next.max} blocks. Your current boat has been moved to stay centred.</p>
    ${earned.map(a => `<div class="achl"><div><b>Achievement: ${a.title}</b> <span>${a.desc} +${a.gold || 0} gold</span></div></div>`).join('')}<button class="big" id="mOk">Nice!</button>`);
  $('mOk').onclick = closeModal;
}

export function initShop() {
  $('packs').addEventListener('click', e => {
    const b = e.target.closest('.buy');
    if (!b || b.disabled) return;
    if (b.classList.contains('petbuy')) openPetBox(renderShop);
    else if (b.dataset.sp) buySpecial(b.dataset.sp);
    else if (b.dataset.i) openPack(PACKS[+b.dataset.i]);
    else if (b.dataset.a) buyActive(b.dataset.a);
    else if (b.dataset.slot) buySlot();
    else if (b.dataset.boat) buyBoat();
  });
}
