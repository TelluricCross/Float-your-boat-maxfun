// 🎣 The Fishing River's page (one tap from your harbor): set sail on it (2 runs a day, plus bonus runs) and pick your fish
// pet. What you catch goes to the harbor's store. The rules and numbers are in fishing.js.
import { selected, CONS_BY_ID } from '../consumables.js';
import { $ } from '../util.js';
import { meta, saveMeta } from '../meta.js';
import { save } from '../save.js';
import { PARTS } from '../config.js';
import { showScreen } from '../ui/shell.js';
import { RARITY_F, FISH_PETS, FISH_RUNS, fishRunsLeft, useFishRun } from '../fishing.js';
import { drawPet, PET_BY_ID } from '../game/pets.js';
import { GIFTS, RIVER } from '../dock.js';
import { boatOk, FIX } from './fun.js';

let launch = () => false;
export function renderFishing() {
  const f = meta.fish, runs = fishRunsLeft(), at = id => Object.keys(GIFTS).find(l => GIFTS[l] === id);
  const sail = `<div class="fcard fishsail"><h2>🎣 Fishing River</h2>
    <p class="info">Sail into fish to catch them: 10 stages, with bosses at 5 and 10. They go to your harbor's store and sell for <b>${RIVER} times as much</b> as fish your gear catches.</p>
    ${save.design.some(b => b.t === 'helm' || PARTS[b.t]?.autodrive) ? '' : `<p class="steertip">⚠️ <b>Steering recommended!</b> Add a <b>Ship's Wheel</b> in Build so you can steer into the fish.</p>`}
    ${selected().length ? `<p class="info">🎒 Bringing: <b>${selected().map(id => CONS_BY_ID[id].icon + ' ' + CONS_BY_ID[id].name).join(', ')}</b></p>` : ''}
    <p>Runs left today: <b>${runs}</b> <small>(${FISH_RUNS} free a day${f.bonus ? `, ${f.bonus} bonus saved` : ''})</small></p>
    <button class="big" id="goFish" ${runs ? '' : 'disabled'}>${runs ? 'Cast off!' : 'Come back tomorrow'}</button>
    <button class="tb" id="goDock" style="width:100%">🚤 Back to your fishing boat</button>
    <p class="msg" id="fishMsg"></p></div>`;
  const pet = `<div class="fcard fishpet"><h2>🐠 Fishing buddy</h2>
    <p class="info">These pets come only on the Fishing River, and help you find rarer fish. They're gifts for levelling up your harbor.</p>
    <div class="fpets">${Object.entries(FISH_PETS).map(([id, P]) => { const own = f.pets.includes(id), on = f.pet === id;
      return `<div class="fp${own ? '' : ' locked'}${on ? ' on' : ''}"><canvas class="fpc" data-pet="${id}" width="90" height="70"></canvas><b>${own ? P.name : '???'}</b><small>${own ? P.job + '. ' + Object.entries(P.boost).map(([r, m]) => `+${Math.round((m - 1) * 100)}% ${RARITY_F[r].name.toLowerCase()} fish`).join(', ') : `Harbor level ${at(id)}`}</small>
        ${own ? `<button class="tb sm" data-fpet="${id}">${on ? 'Equipped ✓' : 'Equip'}</button>` : ''}</div>`; }).join('')}</div>
    ${f.pet ? '<button class="tb sm" data-fpet="">Fish without a pet</button>' : ''}</div>`;
  $('fishbox').innerHTML = `<div class="fgrid">${sail}${pet}</div>`;
  $('fishbox').querySelectorAll('canvas.fpc').forEach(cv => { const d = PET_BY_ID[cv.dataset.pet], g = cv.getContext('2d'); g.clearRect(0, 0, 90, 70); if (!d) return; g.save(); if (!f.pets.includes(cv.dataset.pet)) g.filter = 'brightness(0) opacity(.35)'; drawPet(g, d, 45, 40, 1.6, performance.now() / 1000); g.restore(); });
}
export function initFishing(startRun) {
  launch = startRun;
  $('fishbox').addEventListener('click', e => {
    const t = e.target.closest('button'); if (!t || t.disabled) return;
    if (t.id === 'goDock') return showScreen('fleet');
    if (t.id === 'goFish') { if (!boatOk()) { $('fishMsg').textContent = FIX(); return; } if (!useFishRun()) return renderFishing(); launch({ fishing: true }); return; } // (the boat is checked before the run is used up)
    if (t.dataset.fpet !== undefined) { meta.fish.pet = t.dataset.fpet; saveMeta(); renderFishing(); }
  });
}
