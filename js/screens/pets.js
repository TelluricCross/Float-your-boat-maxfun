// The Pets tab: every pet you've found (and silhouettes of the ones you haven't), the Mystery Pet Box, and which pet
// comes with you on your runs. The box is also sold in the Shop (see shop.js).
import { $, fmt } from '../util.js';
import { save } from '../save.js';
import { meta, buyPetBox, choosePet, petLv } from '../meta.js';
import { trickOf, strength, recharge, MAX_LV } from '../game/pet-powers.js';
import { PETS, RARITY, PET_BOX, PET_BY_ID, drawPet } from '../game/pets.js';
import { updateTopBar, openModal, closeModal, currentScreen } from '../ui/shell.js';
import { peakStat, takeEarned } from '../game/narrator.js';
import { sfx } from '../audio/sound.js';

const price = c => `<span class="coin"></span>${fmt(c)}`;
let anim = 0;

// what a pet's trick does at its level, and how close it is to the next one
function trickCard(p) {
  const T = trickOf(p), L = petLv(p.id); if (!T) return '';
  return `<div class="pettrick"><b>${T.icon} ${T.name}</b><span>${T.desc(strength(p, L.lv))} Every ${Math.round(recharge(p, L.lv))} s.</span></div>
    <div class="petlv"><b>Level ${L.lv}</b><div class="qbar"><i style="width:${L.need ? L.have / L.need * 100 : 100}%"></i></div><small>${L.need ? `${fmt(L.have)} / ${fmt(L.need)} XP` : 'Top level!'}</small></div>`;
}
export function boxCard() {
  const n = meta.pets.owned.length, all = n >= PETS.length;
  return `<div class="pack petboxcard">
    <div class="petboxart"><span>?</span></div>
    <h3>Mystery Pet Box</h3>
    <p>A random pet that swims ahead of your boat and bonks obstacles and attackers. Never the same pet twice.</p>
    <p class="own">Found: ${n} / ${PETS.length}</p>
    ${all ? '<button class="buy" disabled>All pets found!</button>' : `<button class="buy petbuy" ${save.coins < PET_BOX.cost ? 'disabled' : ''}>${price(PET_BOX.cost)}</button>`}
  </div>`;
}

export function renderPets() {
  const sel = PET_BY_ID[meta.pets.sel];
  const odds = RARITY.map(r => `<span style="color:${r.col}">${r.name} ${r.weight}%</span>`).join(' · ');
  $('petbox').innerHTML = `
    <div class="petstop">
      <div class="petnow"><canvas id="petNow" width="220" height="180"></canvas>
        <div><h2>${sel ? sel.name : 'No pet yet'}</h2>
        <p>${sel ? `<b style="color:${RARITY[sel.r].col}">${RARITY[sel.r].name}</b> · bonks every ${RARITY[sel.r].cd} s · power ${'★'.repeat(sel.r + 1)}` : 'Open a Mystery Pet Box to get your first pet.'}</p>
        ${sel ? trickCard(sel) + '<button class="tb sm petnone">Sail without a pet</button>' : ''}</div></div>
      ${boxCard()}
    </div>
    <p class="small petodds">Box odds: ${odds} (of the pets you haven't found yet). Rarer pets bonk harder and more often, and so do their tricks.</p>
    <p class="info">✨ <b>Every pet has its own trick</b>, and uses it by itself during a run. Take a pet along to level it up (sailing far and beating bosses teach it the most): each level up to ${MAX_LV} makes its trick stronger and faster.</p>
    <p class="small petrule">🐾 <b>Regular pets join every run except the Fishing River.</b> Fish pets (from Tackle Boxes in the 🎣 Fishing tab) only join the Fishing River, and you can have one of each equipped.</p>
    <div class="petgrid">${PETS.map(p => {
      const own = meta.pets.owned.includes(p.id), on = meta.pets.sel === p.id, R = RARITY[p.r];
      return `<button class="petcard${own ? '' : ' locked'}${on ? ' on' : ''}" data-pet="${p.id}" ${own ? '' : 'disabled'} style="--rc:${own ? R.col : 'rgba(255,255,255,.15)'}">
        <canvas width="150" height="120" data-draw="${p.id}"></canvas>
        ${own && trickOf(p) ? `<i class="pettag" title="${trickOf(p).name}">${trickOf(p).icon}</i><i class="petl${petLv(p.id).lv >= MAX_LV ? ' max' : ''}">Lv ${petLv(p.id).lv}</i>` : ''}<b>${own ? p.name : '???'}</b><small>${own ? (on ? '&#10003; With you' : R.name) : 'Not found yet'}</small></button>`;
    }).join('')}</div>`;
  for (const c of $('petbox').querySelectorAll('canvas[data-draw]')) {
    const p = PET_BY_ID[c.dataset.draw], own = meta.pets.owned.includes(p.id);
    drawPet(c.getContext('2d'), p, 75, 66, 2.6, 1.3, { still: true, silhouette: !own, card: true });
  }
  cancelAnimationFrame(anim);
  const cv = $('petNow');
  if (cv && sel) { // the chosen pet, bobbing along
    const g = cv.getContext('2d'), t0 = performance.now();
    const tick = now => {
      if (currentScreen() !== 'pets' || !$('petNow')) return;
      g.clearRect(0, 0, 220, 180); g.fillStyle = '#2a7fb8'; g.beginPath(); g.roundRect(0, 0, 220, 180, 18); g.fill();
      drawPet(g, sel, 110, 100, 3.8, (now - t0) / 1000, { card: true });
      anim = requestAnimationFrame(tick);
    };
    anim = requestAnimationFrame(tick);
  }
}

// Open a box (from the Pets tab or the Shop), show what came out, then refresh whatever screen you're on
export function openPetBox(after = () => {}) {
  const p = buyPetBox();
  if (!p) return;
  updateTopBar(); peakStat('pets', meta.pets.owned.length);
  const earned = takeEarned(), R = RARITY[p.r];
  sfx.achievement(); for (let i = 0; i < 6; i++) setTimeout(() => sfx.coin(5), 100 + i * 80);
  openModal(`<h2>New pet!</h2>
    <div class="petreveal" style="--rc:${R.col}"><canvas id="petReveal" width="240" height="190"></canvas></div>
    <p class="petrname"><b>${p.name}</b> <span style="color:${R.col}">${R.name}</span></p>
    ${trickOf(p) ? `<p class="petrtrick"><b>${trickOf(p).icon} ${trickOf(p).name}</b><br>${trickOf(p).desc(strength(p, 1))}</p>` : ''}
    <p class="small">${meta.pets.sel === p.id ? 'Your new pet will come with you on your next run.' : 'Choose it on the 🐾 Pets page (in 🔨 Build) to bring it on your runs.'} Found ${meta.pets.owned.length} of ${PETS.length}.</p>
    ${earned.map(a => `<div class="achl"><div><b>Achievement: ${a.title}</b> <span>${a.desc} +${a.gold || 0} gold</span></div></div>`).join('')}
    <div class="petrbtns">${meta.pets.sel !== p.id ? '<button class="big" id="mTake">Bring it along</button>' : ''}<button class="big" id="mOk">Yay!</button></div>`);
  const c = $('petReveal'), g = c.getContext('2d'), t0 = performance.now();
  const tick = now => {
    if (!$('petReveal')) return;
    const t = (now - t0) / 1000, pop = Math.min(1, t * 2.5);
    g.clearRect(0, 0, 240, 190);
    g.save(); g.translate(120, 105); g.rotate(t * 0.4);
    for (let i = 0; i < 12; i++) { g.rotate(Math.PI / 6); g.fillStyle = i % 2 ? 'rgba(255,255,255,.08)' : R.col + '33'; g.beginPath(); g.moveTo(0, 0); g.lineTo(160, -24); g.lineTo(160, 24); g.fill(); }
    g.restore();
    drawPet(g, p, 120, 105, 4.2 * (0.4 + 0.6 * (1 - Math.pow(1 - pop, 3))), t, { card: true });
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  $('mOk').onclick = () => { closeModal(); after(); };
  if ($('mTake')) $('mTake').onclick = () => { choosePet(p.id); closeModal(); after(); };
}

export function initPets() {
  $('petbox').addEventListener('click', e => {
    if (e.target.closest('.petbuy')) { openPetBox(renderPets); return; }
    if (e.target.closest('.petnone')) { choosePet(''); renderPets(); return; }
    const c = e.target.closest('.petcard');
    if (c && !c.disabled) { choosePet(c.dataset.pet); sfx.coin(2); renderPets(); }
  });
}
