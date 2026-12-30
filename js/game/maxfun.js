// Max Fun, during a run:
//   upgrades   as each stage starts the game pauses and offers 3 random upgrades; pick one (it lasts for that stage only)
//   dock       halfway (entering stage 6) a dock lets you spend this run's coins on repairs or extra armor
//   combo      coins and smashed obstacles build a combo; x2 at 25, x3 at 60 (coins are worth that much more);
//              a real hit resets it
//   sponsors   smashing obstacles fills the streak meter; when it's full a sponsor box drops onto the river ahead
//   bosses     at stages 5 and 10 (see bosses.js)
//   ghost      a see-through replay of your best run to race against
//   cosmetics  paint, a flag and a wake trail on your boat (bought in the Daily tab)
//   collection notes every creature you meet for the collection book
import { firstPick, pickedFirst } from './coach.js';
import { boomFx } from './explosions.js';
import { PARTS, S, WORLD, GOAL, ACTIVES, CORE, THEMES, ENDLESS, SPECIAL_SHOP, RANDOM_THEMES, buildCourse } from '../config.js';
import { petLv, petLearn, meta, saveMeta, questEvent, bookSee, bookBoss, plusMods, COSMETICS, trophyGold, onNotice, today, earnSpin } from '../meta.js';
import { replanStage } from '../world/spawner.js';
import { newWake, stepWake, drawWake } from './wake.js';
import { centerY, halfWidth, topBank, bottomBank, stageValue, course, currentAt, stageIndex } from '../world/river.js';
import { save, addParts, boatTier, unlocked } from '../save.js';
import { isSynth } from '../synth-data.js';
import { sfx } from '../audio/sound.js';
import { bumpStat, peakStat, say } from './narrator.js';
import { Vessel } from './vessel.js';
import { $, rand, fmt } from '../util.js';
import { plate } from '../ui/plate.js';
import { drawTrophy, bowOf } from './trophies.js';
import { REGION } from '../regions.js';
import { eventStage, RUSH } from '../events.js';
import { startPet, updatePet, drawPetInRun, drawPet, PET_BY_ID } from './pets.js';
import { shareGhost, beatRival } from '../rivals.js';
import { paintBlockOn } from './render.js';
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
import { BOSS3 } from './run3d.js';
import { startBoss, updateBoss, drawBossUnder, drawBossBar, bossTargets, shootBoss, bossEscape, BOSS_KINDS } from './bosses.js';

/* ---------- upgrades ---------- */
// Each upgrade lasts for one stage: it switches off when the next stage starts (only Thick Hull's repair stays).
// ok(run) = only offered when it makes sense
export const PERKS = {
  patch:    { icon: '🛡️', name: 'Patch Crew', desc: 'Fully repair 20% of your damaged blocks (your core first), and +25% block health this stage.', max: 1 },
  gun:      { icon: '💥', name: 'Gunnery', desc: 'Cannons fire 2 more cannonballs per shot and reload 30% faster.', max: 1, ok: r => hasCannon(r) },
  golden:   { icon: '🪙', name: 'Golden Touch', desc: 'Coins are worth 50% more.', max: 1 },
  keeper:   { icon: '🔒', name: 'Combo Keeper', desc: 'Your combo jumps to its top multiplier (x3) and stays there until the stage ends. Hits can\'t break it.', max: 1 },
  magnet:   { icon: '🧲', name: 'Coin Magnet', desc: 'Coins nearby fly to your boat.', max: 1, ok: r => !r.boat.blocks.some(b => PARTS[b.t]?.magnet) }, // (not offered if your boat has coin magnet blocks)
  overclock:{ icon: '⚡', name: 'Overclock', desc: 'Your active blocks recharge 40% faster.', max: 1, ok: r => hasActives(r) },
  clover:   { icon: '🍀', name: 'Lucky Clover', desc: 'The next pick screen always has a ⭐ rare card.', max: 1, ok: r => !r.fun.clover && canBorrow(r) },
  reinforce:{ icon: '🧱', name: 'Reinforce', desc: '5 of your low or mid tier blocks upgrade to the top tier of their kind for this stage: wood to Yggdrasil wood, metal to alien alloy, rubber to fire resistant rubber, warded plates to enhanced warded plates.', max: 1, ok: r => r.boat.blocks.some(b => REINFORCE[baseOf(b.t)]) },
  reroll:   { icon: '🎲', name: 'Reroll', desc: 'Swap these cards for 3 new ones.', max: 1, ok: r => !r.fun.rerolling && !r.fun.secondPick },
  double:   { icon: '✌️', name: 'Double Pick', desc: 'The next pick screen lets you choose 2 cards instead of 1.', max: 1, ok: r => !r.fun.doublePending && !r.fun.doubleNow },
  petpow:   { icon: '🐾', name: 'Pet Power', desc: 'Your pet hits twice as hard and twice as often, and its trick recharges twice as fast.', max: 1, ok: r => !!r.pet },
};
// (cut in 8.2: Deck Cannon, Padded Hull, Spiked Ram, Coin Rain, Treasure Nose, Log Smasher, Tailwind, Crowd Favorite, Auto Bubble;
//  Bigger Volley + Rapid Fire became Gunnery, Thick Hull became Patch Crew)
const hasActives = r => r.boat.blocks.some(b => PARTS[b.t]?.active);
// ⭐ RARE cards (now and then one of the 3 picks): borrow an active block your boat doesn't have, for this stage.
// It works from your ship core, with its own button (or AUTO, for the cannon).
const RARE_CHANCE = 0.12; // chance a pick screen has one rare card
const LOAN = {
  cannon:  { icon: '💣', desc: 'Fires cannonballs at whatever is ahead, by itself.' },
  booster: { icon: '🚀', desc: 'A burst of speed: tap it to blast forward.' },
  bubble:  { icon: '🫧', desc: 'A bubble shield that soaks up hits.' },
  spring:  { icon: '🧲', desc: 'A tow magnet that pulls you toward coins and away from danger.' },
  horn:    { icon: '📯', desc: 'Calls ghost ships to sail alongside and fight for you.' },
  revive:  { icon: '💖', desc: 'Brings back a block you lost.' },
  repair:  { icon: '🔧', desc: 'Fully repairs your most damaged blocks.' },
  lumber:  { icon: '🪵', desc: 'Launches a spray of wood blocks that smash what\'s ahead.' },
};
// rare cards (and Lucky Clover) only while the boat has 3 or fewer kinds of active block: a borrowed one makes 4 at most
// (Endless and Build-as-You-Go boats can have more; they don't get rare cards)
const MAX_WITH_LOAN = 4;
const activeKinds = r => new Set(r.boat.blocks.map(b => PARTS[b.t]?.active).filter(Boolean));
const canBorrow = r => { const have = activeKinds(r); return have.size < MAX_WITH_LOAN && Object.keys(LOAN).some(t => !have.has(t)); };
// 🔩 UNCOMMON card (now and then the middle card): Spare Part bolts a random block onto your boat, in the open spot
// closest to your core. Any block you've unlocked, except active blocks, the core and the Shop specials. It stays for the run.
const UNCOMMON_CHANCE = 0.25;
const SPARE = { icon: '🔩', name: 'Spare Part', desc: 'Bolts a random block onto your boat, in the open spot closest to your core. It stays for the rest of the run.', uncommon: true };
const spareChoices = () => { const l = Object.keys(PARTS).filter(t => t !== CORE && !PARTS[t].active && !PARTS[t].hidden && !SPECIAL_SHOP[t] && unlocked(t)); return l.length ? l : ['wood']; };
// 🧱 Reinforce: low and mid tier blocks become the top tier of their kind for one stage
const REINFORCE = { wood: 'yggdrasil', hardwood: 'yggdrasil', iron: 'alien', steel: 'alien', tungsten: 'alien', bumper: 'firebumper', ward: 'ward2' };
const baseOf = t => (isSynth(t) ? null : PARTS[t]?.base || t); // (synthesized blocks keep their powers: never reinforced)
// ⭐ RARE card Chill Ahead (one of the rare cards, like the borrowed blocks): turns the next stage into a chill stage
// (no rocks, friendly critters, coins). Not when the next stage is a boss, the Crazy Stage, a treasure or chill stage
// already, or the last stage; and not on the Daily River (everyone sails the same one) or the Fishing River.
const CHILL_NEXT = { icon: '🌴', name: 'Chill Ahead', desc: 'The next stage becomes a chill stage: no rocks, friendly critters and plenty of coins.', rare: true };
const FIRST_CHILL = 'gnomecyber'; // (the first Chill Ahead a player ever picks is always Thanks Beta Testers!; players aren't told)
// Until a player reaches Thanks Beta Testers! through Chill Ahead, it's on every pick screen where it can work (every run),
// and the pick timer never takes it for them. Tapping it but sinking before the stage starts doesn't count: it comes back
// next run. After that it's a normal rare card.
const isBossStage = (run, i) => (run.fun?.event === 'bosses' && RUSH.includes(i)) || (run.endless ? (i + 1) % 5 === 0 : (i === 4 || i === 9 || i === 14));
function chillNextOk(run) {
  const C = course(), n = (run.fun.curSi ?? -1) + 1, nx = C[n];
  if (!nx || n >= C.length - 1 || run.fun.daily || run.fish || run.opts?.three || isBossStage(run, n)) return false;
  const th = THEMES[nx.theme] || {};
  return !th.chill && !th.treasure && !th.procedural && (chillPool(run).length > 0 || !meta.chillAhead); // (the first one ever is always Thanks Beta Testers!)
}
const chillPool = run => { const used = new Set(course().map(s => s.theme)); return Object.keys(THEMES).filter(k => THEMES[k].chill && (RANDOM_THEMES.includes(k) || k === FIRST_CHILL) && !used.has(k)); };
function chillNext(run) {
  const C = course(), n = run.fun.curSi + 1, pool = chillPool(run), first = !meta.chillAhead; if ((!pool.length && !first) || !C[n]) return null;
  const t = first ? FIRST_CHILL : pool[Math.floor(Math.random() * pool.length)], themes = C.map(s => s.theme); themes[n] = t;
  if (first) run.fun.chillSeeAt = n; else { meta.chillAhead = (meta.chillAhead || 0) + 1; saveMeta(); } // (the first one only counts once they reach Thanks Beta Testers!)
  C[n] = buildCourse(themes, C.length > 10)[n]; replanStage(run.world, n); // (its gnomes, otters and so on, instead of what the old stage had coming)
  return C[n];
}
const loanType = k => (typeof k === 'string' && k.startsWith('loan:') ? k.slice(5) : null);
const loanCard = t => ({ icon: LOAN[t]?.icon || '🎁', name: 'Borrowed ' + (PARTS[t]?.name || t), desc: (LOAN[t]?.desc || '') + ' Yours for this stage.', rare: true });
export const funLoan = run => run.fun?.loan || null; // actives.js: the borrowed active block works from the core
// the Fishing River says fish instead of coins
const FISH_PERK = {};
const perk = (run, k) => (k === 'chillnext' && CHILL_NEXT) || (k === 'spare' && SPARE) || (loanType(k) && loanCard(loanType(k))) || (run.fish && FISH_PERK[k]) || PERKS[k] || { icon: '⭐', name: 'Upgrade', desc: '' }; // (an upgrade from before 8.2, in a resumed run)
const hasCannon = r => r.boat.blocks.some(b => PARTS[b.t].active === 'cannon') || !!r.fun.perks.deck;
const P = (run, k) => run.fun?.perks[k] || 0;

// numbers other modules ask for
// Every hit on your boat: x1.25 in Max Fun (BOAT_DAMAGE), then Padded Hull and River+
export const BOAT_DAMAGE = 1.25;
export const funDmgMul = run => BOAT_DAMAGE * (run.fun ? Math.max(0.4, 0.75 ** P(run, 'padding')) * run.fun.mods.dmg : 1) * (run.cons?.polish ? 0.75 : 1); // (Hull Polish consumable: -25%)
export const funRamMul = run => 1 + 0.6 * P(run, 'ram');
export const funBalls = run => ACTIVES.cannon.balls + 2 * P(run, 'gun');
export const funCannonCd = run => Math.max(1.5, ACTIVES.cannon.cd * 0.7 ** P(run, 'gun'));
export const funDeckCannon = run => !!P(run, 'deck') || !!run.cons?.crew; // (or the Extra Crew consumable)
export const funSmash = run => !!P(run, 'smash');
// Bonuses add up rather than multiply: a x3 combo with one Golden Touch is x3.5, not x4.5.
// (River+ and Treasure Nose boost the coins you pick up, at the end of the run.)
export const funCoinMul = run => (run.fun ? run.fun.mult + 0.5 * P(run, 'golden') : 1);
export const funCdMul = run => (P(run, 'overclock') ? 1 / 1.4 : 1);   // Overclock: active blocks recharge 40% faster
export const funPetPow = run => !!P(run, 'petpow');                   // Pet Power

/* ---------- start ---------- */
let api = null, hooks = null;
export function funStart(run, opts, theApi, theHooks) {
  api = theApi; hooks = theHooks;
  run.fun = {
    daily: !!opts.daily, mods: plusMods(opts.fishing ? 0 : meta.plusSel), perks: {}, picks: 0,
    history: [], lootPicked: 0, combo: 0, mult: 1, bestMult: 1, keep: 0, rating: 0, boxes: [], boxesOpened: 0, loot: {}, bossGold: 0, bossKills: 0,
    stageHits: 0, cleanStages: 0, bubbleT: 10, rec: [], recT: 0, seenT: 0, queue: [], trail: [], trailT: 0,
    event: opts.event || '', region: opts.region || '', ghost: opts.build || opts.fishing || opts.event || opts.region ? null : opts.daily && opts.rival ? rivalGhost(opts.rival) : loadGhost(!!opts.daily), dockDone: false,
  };
  onNotice(t => { if (run && !run.over) api.toast(t); });
  startPet(run, opts.fishing ? meta.fish.pet : meta.pets.sel, opts.fishing ? 1 : petLv(meta.pets.sel).lv); // your pet swims along (fish pets only on the Fishing River; regular pets everywhere else)
  if (opts.fishing && run.pet) setTimeout(() => api?.toast?.(`🐠 ${run.pet.def.name} joins the fishing trip!`), 900);
}

// ⏯ picking a saved run back up (engine.js resumeRun): the saved run.fun, without counting a new daily run
export function funResume(run, fun, petId, theApi, theHooks) {
  api = theApi; hooks = theHooks;
  run.fun = fun || { mods: plusMods(0), perks: {}, picks: 0, history: [], lootPicked: 0, combo: 0, mult: 1, bestMult: 1, keep: 0, rating: 0, boxes: [], boxesOpened: 0, loot: {}, bossGold: 0, bossKills: 0, stageHits: 0, cleanStages: 0, bubbleT: 10, rec: [], recT: 0, seenT: 0, queue: [], trail: [], trailT: 0, ghost: null, dockDone: false };
  onNotice(t => { if (run && !run.over) api.toast(t); });
  if (petId) startPet(run, petId, petLv(petId).lv);
}

/* ---------- the pause screen: dock and upgrade picks ---------- */
const ui = () => $('perks');
function pause(run) { run.paused = true; }
// Pop-ups during a run never wait forever: the upgrade picker picks for you after PICK_TIME seconds,
// and the halfway dock closes itself after DOCK_TIME seconds. (Real seconds: the run is paused meanwhile.)
const PICK_TIME = 8, PICK_TIME_STEER = 15, DOCK_TIME = 15; // boats with a steering block (wheel or Auto Steer) get longer to pick
let popTimer = null;
function countdown(secs, label, onDone) {
  clearInterval(popTimer);
  const el = ui(), end = performance.now() + secs * 1000;
  const bar = document.createElement('div'); bar.className = 'pk-timer';
  bar.innerHTML = `<i></i><span></span>`;
  el.querySelector('.pk-box')?.prepend(bar);
  const tick = () => {
    const left = Math.max(0, end - performance.now());
    const box = ui().querySelector('.pk-timer');
    if (box) { box.querySelector('i').style.width = (left / (secs * 1000) * 100) + '%'; box.querySelector('span').textContent = `${label} ${Math.ceil(left / 1000)}`; }
    if (left <= 0) { clearInterval(popTimer); popTimer = null; onDone(); }
  };
  tick(); popTimer = setInterval(tick, 100);
}
function resume(run) {
  clearInterval(popTimer); popTimer = null;
  if (run.fun.hardFlash && !run.fun.queue.length) { const h = run.fun.hardFlash; run.fun.hardFlash = null; setTimeout(() => { hooks.flash(h.title, h.name, h.sub, 'half'); if (h.fireworks) run.fireworksUntil = run.t + 3.4; }, 50); }
  run.paused = false; ui().hidden = true; ui().innerHTML = '';
  if (run.fun.queue.length) run.fun.queue.shift()();
}
function choose(run, n = 3) {
  const pool = Object.keys(PERKS).filter(k => P(run, k) < PERKS[k].max && (!PERKS[k].ok || PERKS[k].ok(run)) && !(run.fish && k === 'golden')); // (gold-only picks are useless on the Fishing River)
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  const picks = pool.slice(0, n);
  // now and then, a rare card: borrow an active block the boat doesn't have
  const have = activeKinds(run);
  const missing = canBorrow(run) ? Object.keys(ACTIVES).filter(t => !have.has(t) && LOAN[t]) : [];
  const rares = [...missing.map(t => 'loan:' + t), ...(chillNextOk(run) ? ['chillnext'] : [])]; // (⭐ rare cards: the borrowed blocks and Chill Ahead)
  // now and then an uncommon card in the middle: Spare Part
  if (picks.length >= 2 && Math.random() < UNCOMMON_CHANCE) picks[1] = 'spare';
  // (🍀 Lucky Clover: the next pick screen's rare card is guaranteed)
  // (⭐ a player who has never tapped Chill Ahead: it's guaranteed in the last slot, every run, until they do)
  if (chillNextOk(run) && !meta.chillAhead) {
    picks.length >= n ? (picks[n - 1] = 'chillnext') : picks.push('chillnext');
    const i = rares.indexOf('chillnext'); if (i >= 0) rares.splice(i, 1);
    if (rares.length && run.fun.clover && picks.length >= 2) { run.fun.clover = false; picks[n - 2 >= 0 ? n - 2 : 0] = rares[Math.floor(Math.random() * rares.length)]; } // (🍀 still gets its rare card)
    return picks;
  }
  if (rares.length && (run.fun.clover || Math.random() < RARE_CHANCE)) { run.fun.clover = false; const rk = rares[Math.floor(Math.random() * rares.length)]; picks.length >= n ? (picks[n - 1] = rk) : picks.push(rk); }
  return picks;
}
// opts.cards: show these cards (the second pick of a ✌️ Double Pick screen)
function showPerks(run, title, opts = {}) {
  const F = run.fun;
  if (!opts.cards && F.doublePending) { F.doublePending = false; F.doubleNow = true; } // (✌️ Double Pick from last stage: pick 2 this time)
  const picks = opts.cards || choose(run);
  if (!picks.length) { F.doubleNow = false; F.secondPick = false; return resume(run); }
  F.pickTitle = title;
  pause(run);
  const el = ui();
  const first = firstPick(); // 🎓 a new player's first pick
  const sub = first ? 'Pick one upgrade. It lasts for the next stage, then you pick again.' : F.secondPick ? '✌️ Double Pick: pick one more' : F.doubleNow ? '✌️ Double Pick: pick 2 upgrades for this stage' : 'Pick an upgrade for this stage';
  el.innerHTML = `<div class="pk-box"><h2>${title}</h2><p class="pk-sub">${sub}</p><div class="pk-cards">${picks.map((k, i) => {
    const p = perk(run, k);
    return `<button class="pk-card${p.ultra ? ' ultra' : p.rare ? ' rare' : p.uncommon ? ' uncommon' : ''}" data-k="${k}">${p.ultra ? '<i class="pk-rare ult">✦ ULTRA RARE</i>' : p.rare ? '<i class="pk-rare">★ RARE</i>' : p.uncommon ? '<i class="pk-rare unc">◆ UNCOMMON</i>' : ''}<span class="pk-ic">${p.icon}</span><b>${p.name}</b><span>${p.desc}</span><kbd>${i + 1}</kbd></button>`;
  }).join('')}</div></div>`;
  el.hidden = false;
  el.querySelectorAll('.pk-card').forEach(b => b.onclick = () => pickPerk(run, b.dataset.k));
  if (!first) countdown(run.boat.blocks.some(b => b.t === 'helm' || PARTS[b.t]?.autodrive) ? PICK_TIME_STEER : PICK_TIME, 'Picking one for you in', () => { if (!run.over && run.paused) { const ok = picks.filter(k => !(k === 'chillnext' && !meta.chillAhead)), from = ok.length ? ok : picks; pickPerk(run, from[Math.floor(Math.random() * from.length)]); } }); // (a player's first ⭐ Chill Ahead is never picked for them: they have to tap it)
  sfx.achievement();
}
function pickPerk(run, k) {
  const F = run.fun, boat = run.boat;
  if (k === 'reroll') { // 🎲 three new cards (no Reroll among them)
    F.picks++; F.history.push(k); sfx.coin(3); clearInterval(popTimer);
    F.rerolling = true; showPerks(run, F.pickTitle || 'New cards', F.secondPick ? { cards: choose(run) } : {}); F.rerolling = false;
    return;
  }
  if (firstPick()) pickedFirst();
  const picked = k;
  const others = [...ui().querySelectorAll('.pk-card')].map(b => b.dataset.k).filter(x => x !== picked && x !== 'reroll');
  if (F.secondPick) F.perks[k] = 1; else F.perks = { [k]: 1 }; // only this stage's upgrades are on
  F.picks++; F.history.push(k);
  questEvent('perks', 1); bumpStat('perksPicked');
  sfx.coin(5);
  if (k === 'patch') {
    // repair 20% of the damaged blocks for good (the core first, if it's damaged), then +25% health for this stage
    const hurt = boat.blocks.filter(b => b.hp < b.max && !b.dormant);
    for (let i = hurt.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [hurt[i], hurt[j]] = [hurt[j], hurt[i]]; }
    const core = hurt.findIndex(b => b.t === CORE); if (core > 0) hurt.unshift(...hurt.splice(core, 1));
    const fixed = new Set(hurt.slice(0, Math.ceil(hurt.length * 0.2)));
    for (const b of boat.blocks) { b.hullMax = b.max; b.max = Math.round(b.max * 1.25); b.hp = fixed.has(b) ? b.max : b.hp * 1.25; }
    if (fixed.size) api.toast(`🛡️ Patched up ${fixed.size} block${fixed.size === 1 ? '' : 's'}!`);
  }
  if (loanType(k)) { F.loan = loanType(k); hooks.refreshActives(); sfx.achievement(); }
  if (k === 'spare') { const L = spareChoices(), t = L[Math.floor(Math.random() * L.length)]; if (boltOn(run, t, 1)) api.toast(`🔩 ${PARTS[t].name} bolted on!`); }
  if (k === 'chillnext') { const nx = chillNext(run); if (nx) api.toast(`🌴 Next stage: ${nx.name}! Time to relax.`); }
  if (k === 'clover') F.clover = true;
  if (k === 'double') F.doublePending = true;
  if (k === 'reinforce') { // weakest first: 5 low or mid tier blocks become the top tier for this stage
    const L = boat.blocks.filter(b => REINFORCE[baseOf(b.t)] && !b.dormant).sort((a, b) => PARTS[a.t].hp - PARTS[b.t].hp).slice(0, 5);
    for (const b of L) { const to = REINFORCE[baseOf(b.t)], k2 = PARTS[to].hp / PARTS[b.t].hp; b.reinforced = b.t; b.t = to; b.max *= k2; b.hp *= k2; if (b.hullMax) b.hullMax *= k2; b.flash = 0.4; } // (health bonuses it already had carry over)
    if (L.length) { boat.recalc(); api.toast(`🧱 ${L.length} block${L.length === 1 ? '' : 's'} reinforced!`); }
  }
  // ✌️ Double Pick: after the first card, pick one more from the rest
  if (F.doubleNow && !F.secondPick) { for (const x of choose(run)) if (others.length < 2 && x !== picked && !others.includes(x) && x !== 'reroll' && !F.perks[x]) others.push(x); } // (at least 2 to choose from)
  if (F.doubleNow && !F.secondPick && others.length) { F.secondPick = true; clearInterval(popTimer); api.toast(`${perk(run, k).icon} ${perk(run, k).name}: this stage!`); showPerks(run, F.pickTitle, { cards: others }); return; }
  if (F.secondPick) { F.secondPick = false; F.doubleNow = false; } // (lasts until the next pick screen, which is guaranteed a rare card)
  if (k === 'keeper') { F.lock = true; F.combo = Math.max(F.combo, TIERS[0][0]); if (F.mult < 3) { F.mult = 3; F.bestMult = Math.max(F.bestMult, 3); } }
  api.toast(`${perk(run, k).icon} ${perk(run, k).name}: this stage!`);
  resume(run);
}
// a new stage: last stage's upgrade switches off
function expirePerks(run) {
  const F = run.fun;
  if (F.perks.reinforce) { for (const b of run.boat.blocks) if (b.reinforced) { const k2 = PARTS[b.reinforced].hp / PARTS[b.t].hp; b.t = b.reinforced; b.max *= k2; b.hp *= k2; if (b.hullMax) b.hullMax *= k2; delete b.reinforced; } run.boat.recalc(); } // (🧱 back to what they were)
  if (F.perks.patch) for (const b of run.boat.blocks) if (b.hullMax) { b.max = b.hullMax; b.hp = Math.min(b.hp, b.max); delete b.hullMax; }
  if (F.loan) { F.loan = null; hooks.refreshActives(); } // (the borrowed active block goes back)
  F.perks = {}; F.keep = 0; F.lock = false; // (Combo Keeper's combo stays, but hits can break it again)
}
// the halfway dock: spend this run's coins
const DOCK = [
  { id: 'patch', name: 'Quick patch', desc: 'Every block heals 50%.', cost: 40 },
  { id: 'fix', name: 'Full repair', desc: 'Every block back to full health.', cost: 100 },
  { id: 'iron', name: 'Bolt on 4 iron', desc: 'Four iron blocks, as close to your core as they fit.', cost: 70 },
  { id: 'ti', name: 'Bolt on 3 titanium', desc: 'Three titanium blocks around your core.', cost: 130 },
  { id: 'meter', name: 'Max out the streak', desc: 'Fill the streak meter: a sponsor box drops right away.', cost: 90 },
];
function showDock(run) {
  pause(run);
  const F = run.fun, el = ui();
  const draw = () => {
    el.innerHTML = `<div class="pk-box pk-dock"><h2>⚓ Halfway Dock</h2><p class="pk-sub">Spend this run's coins: <b class="pk-coins">${fmt(run.picked)}</b></p><div class="pk-list">${DOCK.map(d =>
      `<button class="pk-row" data-d="${d.id}" ${F['dock_' + d.id] || run.picked < d.cost ? 'disabled' : ''}><b>${d.name}</b><span>${d.desc}</span><em>${F['dock_' + d.id] ? 'Bought' : '🪙 ' + d.cost}</em></button>`).join('')}</div>
      <button class="big pk-go">Set sail</button></div>`;
    el.querySelectorAll('.pk-row').forEach(b => b.onclick = () => {
      const d = DOCK.find(x => x.id === b.dataset.d);
      if (run.picked < d.cost || F['dock_' + d.id]) return;
      run.picked -= d.cost; F['dock_' + d.id] = true; sfx.repair?.(run.boat.x, run.boat.y);
      const boat = run.boat;
      if (d.id === 'patch') for (const x of boat.blocks) x.hp = Math.min(x.max, x.hp + x.max * 0.5);
      if (d.id === 'fix') for (const x of boat.blocks) x.hp = x.max;
      if (d.id === 'iron') boltOn(run, 'iron', 4);
      if (d.id === 'ti') boltOn(run, 'titanium', 3);
      if (d.id === 'meter') F.rating = 100;
      draw();
    });
    el.querySelector('.pk-go').onclick = () => resume(run);
    if (popTimer && !el.querySelector('.pk-timer')) { const bar = document.createElement('div'); bar.className = 'pk-timer'; bar.innerHTML = '<i></i><span></span>'; el.querySelector('.pk-box').prepend(bar); }
  };
  draw(); el.hidden = false;
  countdown(DOCK_TIME, 'Setting sail in', () => { if (run.paused) resume(run); });
}
// keys 1-3 pick an upgrade while the pause screen is up (and keep them from firing active blocks)
addEventListener('keydown', e => {
  const el = $('perks');
  if (!el || el.hidden) return;
  const i = { Digit1: 0, Digit2: 1, Digit3: 2, Numpad1: 0, Numpad2: 1, Numpad3: 2 }[e.code];
  const cards = el.querySelectorAll('.pk-card');
  if (i !== undefined && cards[i]) { cards[i].click(); e.stopImmediatePropagation(); e.preventDefault(); }
  else if (e.code === 'Enter' && el.querySelector('.pk-go')) { el.querySelector('.pk-go').click(); e.preventDefault(); }
  else if (e.code === 'Space' || /^(Digit|Numpad)/.test(e.code)) { e.stopImmediatePropagation(); e.preventDefault(); }
}, true);

// Adds blocks to the boat in free cells next to it, closest to the core first
export function boltOn(run, t, n) {
  const boat = run.boat, core = boat.core();
  if (!core) return 0;
  let added = 0;
  for (let k = 0; k < n; k++) {
    // Build-as-You-Go boats have a block limit
    if (run.build && boat.blocks.length >= boatTier().max) break;
    const taken = new Set(boat.blocks.map(b => b.c + ',' + b.r)), cand = [];
    for (const b of boat.blocks) for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const c = b.c + dc, r = b.r + dr;
      if (!taken.has(c + ',' + r)) cand.push({ c, r, d: (c - core.c) ** 2 + (r - core.r) ** 2 });
    }
    if (!cand.length) break;
    cand.sort((a, b) => a.d - b.d);
    const { c, r } = cand[0], hp = PARTS[t].hp;
    boat.blocks.push({ t, c, r, gx: c * S + S / 2, gy: r * S + S / 2, hp, max: hp, lx: 0, ly: 0, flash: 0.4, mine: true });
    boat.recalc(); added++;
    const p = boat.pos(boat.blocks[boat.blocks.length - 1]); api.burst(p.x, p.y, '#ffffff', 6);
  }
  return added;
}

function coinRain(run) {
  const b = run.boat, v = Math.max(1, Math.round(stageValue(b.x + 600, 'coinValue')));
  for (let i = 0; i < 3 + 2 * P(run, 'rain'); i++) {
    const x = b.x + 350 + i * 120, y = centerY(x) + Math.sin(i * 1.3) * halfWidth(x) * 0.4;
    const C = run.world.coins, n0 = C.length;
    api.coins(x, y, run.fish ? 1 : 4, v);
    if (run.fish) for (let j = n0; j < C.length; j++) C[j].sure = true; // (Fish Frenzy: these are always fish)
  }
}

/* ---------- combo ---------- */
const TIERS = [[60, 3], [25, 2], [0, 1]]; // combo needed for each multiplier (tops out at x3)
function comboAdd(run, n) {
  const F = run.fun; if (F.event === 'combo') n *= 2;
  F.combo += n; questEvent('combo', F.combo);
  const m = TIERS.find(([need]) => F.combo >= need)[1];
  peakStat('comboPeak', F.combo);
  if (m > F.mult) {
    F.mult = m; F.bestMult = Math.max(F.bestMult, m);
    api.toast(`COMBO x${m}!`); sfx.achievement();
  }
}
// called for every real hit on your boat
export function funHurt(run, block, dmg) {
  const F = run.fun;
  if (!F || dmg < 3 || run.won) return;
  F.stageHits++;
  if (F.combo <= 0) return;
  if (F.lock) return; // Combo Keeper: locked at x3 until the stage ends
  if (F.keep > 0) { F.keep--; if (F.combo >= 5) api.toast(`Combo saved! (${F.keep} left)`); return; }
  if (F.combo >= 10) api.toast(`Combo lost (${F.combo})`);
  F.combo = 0; F.mult = 1;
}

/* ---------- sponsor boxes ---------- */
const SPONSORS = ['Glorp Energy Drink', 'Crunchy Barnacle Snacks', "Captain Socks Ltd.", 'Moist Towelette Co.', "Big Bob's Anchors", 'Squid Ink Pens', 'Soggy Biscuit Bakery', 'Doom-Proof Insurance'];
function rate(run, n) {
  const F = run.fun;
  if (!F || run.won) return;
  F.rating = Math.min(100, F.rating + n * (1 + 0.6 * P(run, 'lucky')));
}
function dropBox(run) {
  const b = run.boat, x = b.x + 700, hw = halfWidth(x);
  const y = Math.max(centerY(x) - hw * 0.7, Math.min(centerY(x) + hw * 0.7, b.y + rand(-120, 120)));
  run.fun.boxes.push({ x, y, t: 0, sponsor: SPONSORS[Math.floor(Math.random() * SPONSORS.length)], hue: Math.floor(rand(0, 4)) });
  api.toast('🔥 Streak full! A sponsor box is dropping!'); sfx.achievement();
}
const BOX_REWARDS = ['gold', 'gold', 'repair', 'shield', 'armor', 'nuke', 'charge']; // (no free blocks: packs are the only source)
function openBox(run, box) {
  const pool = run.fish ? BOX_REWARDS.filter(k => k !== 'gold') : BOX_REWARDS; // (no gold on the Fishing River)
  const F = run.fun, boat = run.boat, kind = pool[Math.floor(Math.random() * pool.length)];
  const v = Math.max(1, Math.round(stageValue(boat.x, 'coinValue')));
  let what;
  if (kind === 'gold') { const n = 20 * v; run.picked += n; what = `+${n} coins`; }
  else if (kind === 'repair') { for (const b of boat.blocks) b.hp = Math.min(b.max, b.hp + b.max * 0.6); what = 'a full crew of repair gnomes (blocks healed)'; }
  else if (kind === 'shield') { if (run.act) run.act.bubble = 6; what = 'a 6-second bubble shield'; }
  else if (kind === 'armor') { const n = boltOn(run, 'titanium', 3); what = `${n} titanium blocks, bolted on`; }
  else if (kind === 'nuke') {
    let n = 0;
    for (const r of run.world.rocks) if (!r.dead && Math.abs(r.x - boat.x) < 1000 && Math.abs(r.y - boat.y) < 700) { hooks.damageRock(r, 99999); n++; }
    for (const l of run.world.logs) if (!l.dead && Math.abs(l.x - boat.x) < 1000) { l.dead = true; api.burst(l.x, l.y, '#8a5a2b', 10, true); n++; }
    boomFx(run, boat.x + 260, boat.y, 220, 'fire'); boomFx(run, boat.x + 520, boat.y - 160, 150, 'fire'); boomFx(run, boat.x + 420, boat.y + 190, 150, 'fire'); sfx.explosion(boat.x + 300, boat.y, true);
    api.shake(0.5); what = `a sponsored explosion (${n} obstacles gone)`;
  } else { if (run.act) for (const t of run.act.types) run.act.cd[t] = 0; what = 'all active blocks recharged'; }
  F.boxesOpened++; bumpStat('sponsorBoxes');
  for (let i = 0; i < 3; i++) api.burst(box.x, box.y, ['#ff4a6a', '#ffd23a', '#3ac8ff'][i], 12, true);
  api.ring(box.x, box.y); sfx.coin(5); sfx.achievement();
  api.toast(`🎁 ${box.sponsor}: ${what}!`);
  // (no commentator line for sponsor boxes: the toast says what you got)
}

/* ---------- events from the engine ---------- */
export function funEvent(run, e, d = {}) {
  const F = run.fun;
  if (!F || run.over) return;
  switch (e) {
    case 'coin': comboAdd(run, 1); questEvent('coins', d.v || 1); if (P(run, 'loot')) F.lootPicked += d.got || d.v || 1; break;
    case 'rock': comboAdd(run, 2); rate(run, 4); questEvent('smash', 1); break;
    case 'log': comboAdd(run, 1); rate(run, 2); questEvent('smash', 1); break;
    case 'ship': comboAdd(run, 5); rate(run, 12); questEvent('smash', 1); break;
  }
}

// a new stage: clean-stage bonus, upgrade pick, the dock, coin rain, bosses
export function funStageChange(run, si, prevSi) {
  const F = run.fun;
  if (!F) return;
  F.curSi = si; // (the ✦ Chill Ahead card changes the stage after this one)
  if (F.chillSeeAt != null && si >= F.chillSeeAt) { F.chillSeeAt = null; if (!meta.chillAhead) { meta.chillAhead = 1; saveMeta(); } } // they made it to Thanks Beta Testers!: stop forcing the card
  if (course()[si]?.theme === FIRST_CHILL && !meta.testerTreat) { meta.testerTreat = 1; saveMeta(); }
  questEvent('stages', 1);
  if (F.event) { const w = eventStage(F.event); if (w) setTimeout(() => { if (!run.over) { api.toast(`📅 Event prize: ${w}!`); sfx.achievement(); } }, 700); }
  if (F.stageHits === 0) { F.cleanStages++; api.toast('✨ Flawless stage!'); }
  F.stageHits = 0;
  if (run.boss && run.boss.si === prevSi) run.fun.bossGold += bossEscape(run, api);
  expirePerks(run);
  // bosses at stages 5 and 10 (index 4 and 9), never in a treasure stage
  const th = course()[si].theme;
  if (THEMES[th]?.hard) { F.hardFlash = { title: 'HARD STAGE!', name: THEMES[th].name + ': wrecks ' + THEMES[th].wrecks, sub: '' }; bumpStat('hardStages'); }
  if (THEMES[th]?.procedural) F.hardFlash = { title: 'CRAZY STAGE!', name: 'Anything can happen', sub: '', fireworks: true };
  if (isBossStage(run, si) && !THEMES[th]?.treasure) { // (stage 15 only exists on River+5) // bosses: stages 5 and 10 (and every 5th on the Endless River)
    const kinds = Object.keys(BOSS_KINDS).filter(k => k !== F.lastBoss);
    F.lastBoss = (run.opts?.three && !THEMES[th]?.boss && BOSS3[si]) || THEMES[th]?.boss || REGION[F.region]?.boss || kinds[Math.floor(Math.random() * kinds.length)]; // (a boss lair always has its own)
    F.bossAt = { t: run.t + 3, si, kind: F.lastBoss };
  }
  if (si === 5 && run.cons?.pit && !F.pitDone) { F.pitDone = true; document.querySelector('#buffs .buff[data-c="pit"]')?.classList.add('used'); for (const b of run.boat.blocks) { b.hp = b.max; b.dormant = false; } api.toast('🔧 PIT STOP! Every block fully repaired.'); } // (Pit Stop consumable)
  // (no Halfway Dock on the Fishing River: it costs coins, and fishing pays in fish)
  if (si === 5 && !F.dockDone && !run.fish) { F.dockDone = true; F.queue.push(() => showPerks(run, `Stage ${si + 1}: ${course()[si].name}`)); showDock(run); }
  else showPerks(run, `Stage ${si + 1}: ${course()[si].name}`);
}

// the core is about to break: Second Wind saves it once
export function funSecondWind(run, core) {
  const F = run.fun;
  if (!F || !P(run, 'wind') || F.windUsed) return false;
  F.windUsed = true; core.hp = core.max * 0.4;
  if (run.act) run.act.bubble = 3;
  api.toast('❤️ SECOND WIND! Your core holds on!'); sfx.achievement(); api.shake(0.4);
  return true;
}

/* ---------- every physics step ---------- */
export function funStep(run, dt) {
  const n = P(run, 'turbo') + (run.gust > run.t ? 1.5 : 0), boat = run.boat; // (a pet's Tailwind blows too)
  if (!n || run.over || !boat.blocks.length || boat.lift || boat.fall) return;
  const c = currentAt(boat.x, boat.y, run.world.active), cs = Math.hypot(c.x, c.y) || 1;
  boat.vx += c.x / cs * 70 * n * dt; boat.vy += c.y / cs * 70 * n * dt;
}

/* ---------- every frame ---------- */
export function funFrame(run, dt) {
  const F = run.fun, boat = run.boat, w = run.world;
  if (!F) return;
  const live = !run.over && boat.blocks.length;
  // boss arrival and the fight
  if (run.opts?.three && !F.lair0) { F.lair0 = 1; const k = THEMES[course()[0].theme]?.boss; if (k && run.t < 2) F.bossAt = { t: run.t + 4, si: 0, kind: F.lastBoss = k }; } // (a lair picked as the first map)
  if (F.bossAt && run.t >= F.bossAt.t && live && !run.won) {
    startBoss(run, F.bossAt.si, F.bossAt.kind, F.mods.L); F.bossAt = null;
    hooks.flash('BOSS FIGHT!', BOSS_KINDS[run.boss.kind].name, 'Destroy its minions!', run.opts?.three ? 'half' : undefined); // (small in 3D, so you can see the boss)
    say(`Oh good, the ${BOSS_KINDS[run.boss.kind].name.toLowerCase()} is here. I booked it myself. Smash its little helpers and it falls apart. Or don't, and I get a new boat to sink.`);
  }
  updatePet(run, dt, api, { combo: n => { comboAdd(run, n); F.keep = Math.max(F.keep, 1); }, fast: (P(run, 'petpow') ? 2 : 1) * (F.event === 'pets' ? 2 : 1) });
  if (run.boss) updateBoss(run, dt, api, {
    dmgMul: () => funDmgMul(run), ramMul: () => funRamMul(run),
    minion: m => { comboAdd(run, 3); rate(run, 6); },
    defeated: (B, gold) => {
      const g = gold; // a flat bonus (River+ only boosts coins you pick up)
      F.bossGold += g; F.bossKills++; if (bookBoss(B.kind)) setTimeout(() => { if (!run.over) api.toast(`🏆 New trophy: ${BOSS_KINDS[B.kind].name}! See ★ Daily → Boat style`); }, 2600); bumpStat('bossKills'); rate(run, 40);
      api.coins(B.x - 200, B.y, 10, Math.max(2, Math.round(stageValue(B.x, 'coinValue'))));
      hooks.flash('BOSS DEFEATED!', BOSS_KINDS[B.kind].name, run.fish ? '🎣 Back to fishing!' : '+' + fmt(g) + ' GOLD');
      if (F.daily && earnSpin('boss')) api.toast('🎡 +1 Reward Wheel spin!');
    },
  });
  if (!live) return;
  // victory lap: no more bosses
  if (run.won && run.boss && !run.boss.dead) bossEscape(run, api);

  // pulls add the boat's own speed, so coins and fish behind a fast boat still catch up
  const chase = Math.hypot(boat.vx, boat.vy);
  // coin magnet blocks: each pulls in the coins within its reach
  const mags = boat.blocks.filter(b => PARTS[b.t].magnet); // coin magnets (and shiny ones, with 10% more reach)
  if (mags.length) {
    const pts = mags.map(b => ({ ...boat.pos(b), reach: PARTS[b.t].magnet })), reach = Math.max(...pts.map(p => p.reach));
    for (const c of w.coins) {
      if (c.taken) continue;
      let best = null, bd = reach;
      for (const p of pts) { const d = Math.hypot(p.x - c.x, p.y - c.y); if (d < p.reach && d < bd) { bd = d; best = p; } }
      if (best && bd > 1) { const sp = (700 + 500 * (1 - bd / best.reach) + chase) * dt; c.x += (best.x - c.x) / bd * Math.min(sp, bd); c.y += (best.y - c.y) / bd * Math.min(sp, bd); c.pulled = true; }
    }
  }
  // coin magnet (upgrade)
  const mag = P(run, 'magnet');
  if (mag) {
    const R = 160 + 120 * mag;
    for (const c of w.coins) {
      if (c.taken) continue;
      const dx = boat.x - c.x, dy = boat.y - c.y, d = Math.hypot(dx, dy);
      if (d < R && d > 1) { const sp = ((500 + 300 * mag) * (1 - d / R * 0.5) + chase) * dt; c.x += dx / d * Math.min(sp, d); c.y += dy / d * Math.min(sp, d); }
    }
  }
  // 📅 ducks and gnomes tip you when you sail close (Duck Parade, Gnome Invasion)
  if (F.event === 'ducks' || F.event === 'gnomes') for (const c of w.critters) if (!c.tip && (F.event === 'ducks' ? c.kind === 'duck' : c.kind.startsWith('gnome')) && Math.abs(c.x - boat.x) < 210 && Math.abs(c.y - boat.y) < 190) { c.tip = true; api.coins(c.x, c.y, 3, Math.max(1, Math.round(stageValue(c.x, 'coinValue')))); api.burst(c.x, c.y, '#ffd84a', 8); }
  // self-repair
  // auto bubble
  if (P(run, 'bubble') && run.act) { F.bubbleT -= dt; if (F.bubbleT <= 0) { F.bubbleT = 10; run.act.bubble = Math.max(run.act.bubble, 2); sfx.bubble?.(boat.x, boat.y); } }
  // sponsor meter and boxes
  if (F.rating >= 100 && !run.won) { F.rating = 0; dropBox(run); }
  for (const bx of F.boxes) {
    bx.t += dt; bx.x += stageValue(bx.x, 'flow') * 0.25 * dt;
    if (bx.tow) { const dx = boat.x - bx.x, dy = boat.y - bx.y, d = Math.hypot(dx, dy) || 1, sp = Math.min(d, (1100 + chase) * dt); bx.x += dx / d * sp; bx.y += dy / d * sp; } // Tow magnet
    if (bx.t < 1) continue; // still parachuting down
    for (const b of boat.blocks) { const p = boat.pos(b); if ((p.x - bx.x) ** 2 + (p.y - bx.y) ** 2 < 44 ** 2) { bx.gone = true; openBox(run, bx); break; } }
    if (bx.x < boat.x - 900) bx.gone = true;
  }
  F.boxes = F.boxes.filter(b => !b.gone);
  // ghost: record this run
  F.recT -= dt;
  if (F.recT <= 0 && !run.won) { F.recT = GHOST_STEP; F.rec.push(Math.round(boat.x), Math.round(boat.y), Math.round(boat.a * 100) / 100); }
  // the wake: a white V from the front of the boat, and the wake cosmetic riding on it (wake.js)
  stepWake(run.wake || (run.wake = newWake()), boat, meta.cos.trail, dt, run.t, !THEMES[course()[stageIndex(run.dist)]?.theme]?.ground, !boat.hop && !boat.lift && !boat.fall);
  // collection book: creatures you meet
  F.seenT -= dt;
  if (F.seenT <= 0) { F.seenT = 0.5; lookAround(run); }
}

function lookAround(run) {
  const w = run.world, b = run.boat, near = o => Math.abs(o.x - b.x) < 900 && Math.abs(o.y - b.y) < 600;
  for (const c of w.critters) if (near(c)) bookSee(c.kind === 'otter' && c.gold ? 'goldotter' : c.kind);
  const lists = { kitty: w.kitties, dragon: w.dragons, mosasaur: w.mosasaurs, ufo: w.ufos, robot: w.robots, villain: w.villains, reindeer: w.reindeer, foreman: w.foremen, catapult: w.catapults, lasercat: w.lasercats, thrower: w.throwers, yacht: w.yachts || [] };
  for (const [id, list] of Object.entries(lists)) if (list.some(o => o.state !== 'wait' && near(o))) bookSee(id);
  for (const ps of w.pirates) if (near(ps)) bookSee(ps.kind || 'pirate');
  for (const m of w.mega) if (m.state !== 'wait' && near(m) && ['bison', 'gel', 'rust', 'termite', 'pylon'].includes(m.kind)) bookSee(m.kind === 'gel' ? 'gelcube' : m.kind === 'bison' ? (m.skin || 'bison') : m.kind);
}

/* ---------- ghost: your best run, replayed ---------- */
const GHOST_STEP = 0.25, GHOST_KEY = 'fyb-max-fun-ghost', GHOST_DAILY = 'fyb-max-fun-ghost-daily';
function loadGhost(daily) {
  let g = null;
  try { g = JSON.parse(localStorage.getItem(daily ? GHOST_DAILY : GHOST_KEY) || 'null'); } catch (e) { g = null; }
  if (!g || typeof g !== 'object' || !Array.isArray(g.path) || !Array.isArray(g.design) || typeof g.dist !== 'number') return null;
  if (daily && g.day !== today()) return null;
  const path = g.path.slice(0, 30000).map(v => (typeof v === 'number' && Number.isFinite(v) ? v : 0));
  const design = g.design.slice(0, 400).filter(b => b && typeof b === 'object' && Object.prototype.hasOwnProperty.call(PARTS, b.t) && Number.isInteger(b.c) && Number.isInteger(b.r) && b.c >= 0 && b.r >= 0 && b.c < 40 && b.r < 40)
    .map(b => ({ c: b.c, r: b.r, t: b.t }));
  if (!design.length || path.length < 6) return null;
  return { dist: g.dist, path, shape: new Vessel(design) };
}
// 👻 another player's run (rivals.js), ready to sail beside you
const rivalGhost = R => ({ dist: R.score, path: R.path, step: R.step, shape: new Vessel(R.design), rival: { id: R.id, name: R.name }, look: R.look, paint: paintOf(R.look.paint) });
export function funSaveGhost(run, dist, design) {
  const F = run.fun;
  if (!F || F.rec.length < 12 || run.endless) return false; // (no ghost for the Endless River)
  if (F.ghost?.rival ? (loadGhost(true)?.dist || 0) >= dist : F.ghost && F.ghost.dist >= dist) return false;
  try { localStorage.setItem(F.daily ? GHOST_DAILY : GHOST_KEY, JSON.stringify({ dist, day: today(), path: F.rec, design })); } catch (e) { return false; }
  return true;
}
export function ghostAt(run) {
  const G = run.fun.ghost;
  if (!G) return null;
  const f = run.t / (G.step || GHOST_STEP), i = Math.floor(f), n = G.path.length / 3;
  if (i >= n - 1) { const k = (n - 1) * 3; return { x: G.path[k], y: G.path[k + 1], a: G.path[k + 2], done: true }; }
  const k = i * 3, q = f - i;
  return { x: G.path[k] + (G.path[k + 3] - G.path[k]) * q, y: G.path[k + 1] + (G.path[k + 4] - G.path[k + 1]) * q, a: G.path[k + 2] + (G.path[k + 5] - G.path[k + 2]) * q };
}

/* ---------- drawing ---------- */
// a rival's boat: see-through, but in its own paint and flag, with its trophy, its pet out in front and its name over it
function drawRival(g, run, gp, drawBlock) {
  const G = run.fun.ghost, L = G.look, t = run.t; if (Math.abs(gp.x - run.boat.x) > 1700) return; const sh = G.shape; sh.x = gp.x; sh.y = gp.y; sh.a = gp.a; g.save(); g.globalAlpha = 0.5;
  for (const b of sh.blocks) { const p = sh.pos(b); g.save(); g.translate(p.x, p.y); g.rotate(gp.a); drawBlock(g, b.t, -S / 2, -S / 2, S, 1, t); if (typeof G.paint === 'string') { g.globalAlpha = 0.3; g.fillStyle = G.paint; g.fillRect(-S / 2, -S / 2, S, S); } g.restore(); if (G.paint?.anim) paintBlockOn(g, G.paint, b, t, p.x, p.y, S); }
  const q = bowOf(sh), core = sh.core(); if (L.trophy && q) drawTrophy(g, L.trophy, q.x, q.y, gp.a, t); if (L.flag && core) { const p = sh.pos(core); drawFlagAt(g, L.flag, p.x, p.y, Math.PI, t); }
  if (L.pet) { g.globalAlpha = 0.6; drawPet(g, PET_BY_ID[L.pet], gp.x + 235, gp.y + Math.sin(t * 0.8) * 60, 2, t); }
  g.globalAlpha = 1; g.font = '19px "Lilita One", sans-serif'; g.textAlign = 'center'; const top = gp.y - 26 - Math.max(...sh.blocks.map(b => Math.hypot(b.lx, b.ly))); g.lineWidth = 5; g.lineJoin = 'round'; g.strokeStyle = 'rgba(6,24,38,.8)'; g.strokeText('👻 ' + G.rival.name, gp.x, top); g.fillStyle = '#bff5ff'; g.fillText('👻 ' + G.rival.name, gp.x, top); g.restore();
}
const BOX_COL = [['#ff4a6a', '#ffd23a'], ['#3ac8ff', '#ffffff'], ['#7aff6a', '#c87aff'], ['#ffd23a', '#ff4a6a']];
export function funDrawUnder(g, run, drawBlock) {
  const F = run.fun;
  if (!F) return;
  if (run.wake) drawWake(g, run.wake, run.t, drawWakeBit, !run.realWater);
  // ghost boat
  const gp = ghostAt(run);
  if (gp && F.ghost?.rival) drawRival(g, run, gp, drawBlock);
  else if (gp && F.ghost && Math.abs(gp.x - run.boat.x) < 1700) {
    const sh = F.ghost.shape, c = Math.cos(gp.a), s = Math.sin(gp.a);
    g.save(); g.globalAlpha = 0.32;
    for (const b of sh.blocks) {
      const x = gp.x + b.lx * c - b.ly * s, y = gp.y + b.lx * s + b.ly * c;
      g.save(); g.translate(x, y); g.rotate(gp.a); drawBlock(g, b.t, -S / 2, -S / 2, S, 1, run.t);
      g.fillStyle = 'rgba(200,240,255,.5)'; g.fillRect(-S / 2, -S / 2, S, S); g.restore();
    }
    g.globalAlpha = 0.75; g.font = '16px "Lilita One", sans-serif'; g.textAlign = 'center'; g.fillStyle = '#dff6ff';
    g.fillText(F.daily ? 'TODAY\'S BEST' : 'BEST RUN', gp.x, gp.y - 70); g.textAlign = 'left';
    g.restore();
  }
  // sponsor boxes
  for (const bx of F.boxes) {
    const drop = Math.max(0, 1 - bx.t), [c1, c2] = BOX_COL[bx.hue], bob = Math.sin(run.t * 3 + bx.x) * 3;
    g.save(); g.translate(bx.x, bx.y + bob - drop * 160);
    if (drop > 0) { // parachute
      g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-18, -14); g.lineTo(-34, -60); g.moveTo(18, -14); g.lineTo(34, -60); g.stroke();
      g.fillStyle = c2; g.beginPath(); g.arc(0, -60, 38, Math.PI, 0); g.fill();
    } else { const gl = 0.5 + 0.5 * Math.sin(run.t * 5); g.fillStyle = `rgba(255,230,120,${0.2 + gl * 0.2})`; g.beginPath(); g.arc(0, 0, 44 + gl * 6, 0, 7); g.fill(); }
    g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(-18, -12, 40, 34);
    g.fillStyle = c1; g.fillRect(-22, -18, 44, 36);
    g.fillStyle = c2; g.fillRect(-4, -18, 8, 36); g.fillRect(-22, -4, 44, 8);
    g.beginPath(); g.ellipse(-8, -22, 9, 6, -0.5, 0, 7); g.ellipse(8, -22, 9, 6, 0.5, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.font = '12px "Lilita One", sans-serif'; g.textAlign = 'center'; g.fillText('SPONSOR', 0, 34); g.textAlign = 'left';
    g.restore();
  }
  drawBossUnder(g, run);
}
// ✨ Reward Wheel wakes
function rareTrail(g, p, a, t) {
  g.save(); if (p.k === 'aurora') g.globalCompositeOperation = 'lighter'; // (the galaxy and the phoenix keep their colours: added light turns white on bright water)
  if (p.k === 'aurora') { // shifting green-cyan-violet ribbons of light
    const h = 140 + 120 * (0.5 + 0.5 * Math.sin(t * 0.8 + p.a)), r = (8 + (1 - a) * 14) * p.s;
    const gr = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, r); gr.addColorStop(0, `hsla(${h},100%,75%,${a * 0.7})`); gr.addColorStop(1, `hsla(${h + 40},100%,50%,0)`);
    g.fillStyle = gr; g.beginPath(); g.ellipse(p.x, p.y, r * 1.6, r * 0.7, p.a, 0, 7); g.fill();
  } else if (p.k === 'phoenix') { // fiery orange glow with ember feathers in it, cooling to red
    const r = (6 + a * 8) * p.s, R = r * 1.7, gr = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, R), hot = 90 + a * 60;
    gr.addColorStop(0, `rgba(255,${hot},10,${a * 0.75})`); gr.addColorStop(0.45, `rgba(255,${hot * 0.6},0,${a * 0.5})`); gr.addColorStop(1, 'rgba(220,30,0,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(p.x, p.y, R, 0, 7); g.fill();
    g.save(); g.translate(p.x, p.y); g.rotate(p.a + Math.sin(t * 3 + p.a) * 0.5); const L = r * 1.15, W = r * 0.42, fade = Math.min(1, a * 1.6);
    g.fillStyle = `rgba(226,52,8,${fade})`; g.beginPath(); g.moveTo(-L, 0); g.quadraticCurveTo(-L * 0.1, -W * 2, L, 0); g.quadraticCurveTo(-L * 0.1, W * 2, -L, 0); g.fill();
    g.fillStyle = `rgba(255,${140 + a * 60},30,${fade})`; g.beginPath(); g.moveTo(-L * 0.75, 0); g.quadraticCurveTo(0, -W * 1.1, L * 0.7, 0); g.quadraticCurveTo(0, W * 1.1, -L * 0.75, 0); g.fill();
    g.restore();
  } else { // galaxy: a violet nebula with twinkling stars
    const r = (9 + (1 - a) * 12) * p.s, gr = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
    gr.addColorStop(0, `rgba(70,20,150,${a * 0.75})`); gr.addColorStop(0.6, `rgba(140,70,255,${a * 0.4})`); gr.addColorStop(1, 'rgba(40,20,120,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(p.x, p.y, r, 0, 7); g.fill();
    const tw = 0.5 + 0.5 * Math.sin(t * 9 + p.a * 5); g.fillStyle = `rgba(255,255,255,${a * tw})`; star(g, p.x + Math.cos(p.a) * r * 0.5, p.y + Math.sin(p.a) * r * 0.5, 2.5 + 2 * tw, p.a);
  }
  g.restore();
}
// 🎣 fishing wakes: a little school of fish, fish leaping out of the wake, or glowing golden koi
function fishTrail(g, p, a, t) {
  const fish = (x, y, ang, s, body, fin) => { g.save(); g.translate(x, y); g.rotate(ang); g.scale(s, s);
    g.fillStyle = fin; g.beginPath(); g.moveTo(-7, 0); g.lineTo(-13, -5); g.lineTo(-13, 5); g.closePath(); g.fill();
    g.fillStyle = body; g.beginPath(); g.ellipse(0, 0, 9, 4.5, 0, 0, 7); g.fill(); g.restore(); };
  if (p.k === 'schoolwake') { g.globalAlpha = a; for (let i = 0; i < 3; i++) fish(p.x + Math.cos(p.a + i * 2.1) * 9, p.y + Math.sin(p.a + i * 2.1) * 9, p.a + Math.sin(t * 6 + i) * 0.3, p.s * 0.9, '#c8d8e8', '#8aa0b8'); g.globalAlpha = 1; }
  else if (p.k === 'jumpwake') { const h = Math.sin((1 - a) * Math.PI) * 18; g.fillStyle = `rgba(0,30,60,${0.25 * a})`; g.beginPath(); g.ellipse(p.x, p.y, 8, 3, 0, 0, 7); g.fill();
    g.globalAlpha = a; fish(p.x, p.y - h, -0.6 + (1 - a) * 1.2, p.s, '#ff9a6a', '#c84a3a'); g.globalAlpha = 1; }
  else { g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, 18 * p.s); gr.addColorStop(0, `rgba(255,210,80,${a * 0.6})`); gr.addColorStop(1, 'rgba(255,160,30,0)'); g.fillStyle = gr; g.beginPath(); g.arc(p.x, p.y, 18 * p.s, 0, 7); g.fill(); g.restore();
    g.globalAlpha = a; fish(p.x, p.y, p.a + Math.sin(t * 5 + p.a) * 0.4, p.s * 1.1, '#ffd23a', '#ff8a1a'); g.globalAlpha = 1; }
}
function heart(g, x, y, r) { g.beginPath(); g.moveTo(x, y + r * 0.8); g.bezierCurveTo(x - r * 1.4, y - r * 0.2, x - r * 0.6, y - r * 1.2, x, y - r * 0.4); g.bezierCurveTo(x + r * 0.6, y - r * 1.2, x + r * 1.4, y - r * 0.2, x, y + r * 0.8); g.fill(); }
function star(g, x, y, r, a) { g.beginPath(); for (let i = 0; i < 10; i++) { const rr = i % 2 ? r * 0.45 : r, an = a + i * Math.PI / 5; g.lineTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr); } g.fill(); }

// paint colour for the player's boat (or none)
// a paint job: one colour, or (Custom paint) a colour per build-grid square from the pixel editor
/* ---------- cosmetics (also drawn by the previews: ui/cospreview.js) ---------- */
// one bit of a wake: p = { x, y, life 1 to 0, k: which wake, h: hue, s: size, a: angle }
export function drawWakeBit(g, p, t) {
  const a = Math.max(0, p.life);
  if (p.k === 'bubbles') { g.strokeStyle = `rgba(230,250,255,${a * 0.8})`; g.lineWidth = 3; g.beginPath(); g.arc(p.x, p.y, 4 + (1 - a) * 6 * p.s, 0, 7); g.stroke(); }
  else if (p.k === 'leaves') { g.save(); g.translate(p.x, p.y); g.rotate(p.a + t * 2); g.fillStyle = `hsla(${20 + (p.h % 30)},85%,50%,${a})`; g.beginPath(); g.ellipse(0, 0, 6 * p.s, 3 * p.s, 0, 0, 7); g.fill(); g.restore(); }
  else if (p.k === 'snow') { g.strokeStyle = `rgba(255,255,255,${a})`; g.lineWidth = 1.8; const r = 5 * p.s; for (let k = 0; k < 3; k++) { const an = p.a + k * Math.PI / 3; g.beginPath(); g.moveTo(p.x - Math.cos(an) * r, p.y - Math.sin(an) * r); g.lineTo(p.x + Math.cos(an) * r, p.y + Math.sin(an) * r); g.stroke(); } }
  else if (p.k === 'music') { g.fillStyle = `rgba(255,255,255,${a})`; const r = 3.5 * p.s; g.beginPath(); g.ellipse(p.x, p.y, r, r * 0.75, -0.4, 0, 7); g.fill(); g.fillRect(p.x + r * 0.7, p.y - r * 3, 1.8, r * 3); if (p.h % 2 < 1) g.fillRect(p.x + r * 0.7, p.y - r * 3, r * 1.6, 2); }
  else if (p.k === 'confetti') { g.save(); g.translate(p.x, p.y); g.rotate(p.a + t * 4); g.fillStyle = `hsla(${(p.a * 60) % 360},90%,60%,${a})`; g.fillRect(-3 * p.s, -1.5 * p.s, 6 * p.s, 3 * p.s); g.restore(); }
  else if (p.k === 'lightning') { g.strokeStyle = `rgba(180,230,255,${a})`; g.lineWidth = 2.5; g.beginPath(); g.moveTo(p.x, p.y - 8 * p.s); g.lineTo(p.x + 3 * p.s, p.y - 1); g.lineTo(p.x - 2 * p.s, p.y + 1); g.lineTo(p.x + 2 * p.s, p.y + 8 * p.s); g.stroke(); }
  else if (p.k === 'gemw') { const r = 7 * p.s, tw = 0.5 + 0.5 * Math.sin(t * 7 + p.a * 5), h = [350, 200, 140, 285, 45][Math.floor(p.a * 3) % 5]; g.save(); g.translate(p.x, p.y); g.rotate(Math.sin(t * 2 + p.a) * 0.4); g.globalAlpha = Math.min(1, a * 1.5); for (const [c, q] of [[`hsl(${h},80%,34%)`, 1.18], [`hsl(${h},90%,58%)`, 1]]) { g.fillStyle = c; g.beginPath(); g.moveTo(-r * q, -r * 0.3 * q); g.lineTo(-r * 0.5 * q, -r * 0.9 * q); g.lineTo(r * 0.5 * q, -r * 0.9 * q); g.lineTo(r * q, -r * 0.3 * q); g.lineTo(0, r * q); g.fill(); } g.fillStyle = `rgba(255,255,255,${0.35 + tw * 0.5})`; g.beginPath(); g.moveTo(-r * 0.5, -r * 0.8); g.lineTo(r * 0.15, -r * 0.8); g.lineTo(-r * 0.1, -r * 0.3); g.lineTo(-r * 0.8, -r * 0.3); g.fill(); g.restore(); }
  else if (p.k === 'pawsw') { const r = 4.6 * p.s; g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.fillStyle = `rgba(255,150,205,${a})`; g.beginPath(); g.ellipse(0, r * 0.4, r, r * 0.8, 0, 0, 7); g.fill(); for (const [x, y] of [[-1.1, -0.5], [-0.42, -1.05], [0.42, -1.05], [1.1, -0.5]]) { g.beginPath(); g.ellipse(x * r, y * r, r * 0.33, r * 0.43, x * 0.3, 0, 7); g.fill(); } g.restore(); }
  else if (p.k === 'hatsw') { const r = 8 * p.s, c = ['#e8323c', '#2fa84a', '#2f76d8', '#9b3fd4'][Math.floor(p.a * 2) % 4]; g.save(); g.translate(p.x, p.y + Math.sin(t * 4 + p.a) * 2); g.rotate(Math.sin(t * 2 + p.a) * 0.35); g.globalAlpha = Math.min(1, a * 1.5); g.fillStyle = '#5a1a14'; g.beginPath(); g.moveTo(-r * 0.85, r * 0.7); g.quadraticCurveTo(-r * 0.2, -r * 0.4, r * 0.4, -r * 1.35); g.quadraticCurveTo(r * 0.5, 0, r * 0.85, r * 0.7); g.fill(); g.fillStyle = c; g.beginPath(); g.moveTo(-r * 0.7, r * 0.58); g.quadraticCurveTo(-r * 0.1, -r * 0.35, r * 0.36, -r * 1.12); g.quadraticCurveTo(r * 0.42, 0, r * 0.7, r * 0.58); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(0, r * 0.66, r * 0.88, r * 0.24, 0, 0, 7); g.fill(); g.restore(); }
  else if (p.k === 'coinw') { g.fillStyle = `rgba(255,210,58,${a})`; g.beginPath(); g.ellipse(p.x, p.y, 5 * p.s * Math.abs(Math.cos(t * 6 + p.a)) + 1, 5 * p.s, 0, 0, 7); g.fill(); }
  else if (p.k === 'fire') { g.fillStyle = `rgba(255,${120 + a * 120},40,${a * 0.85})`; g.beginPath(); g.arc(p.x, p.y, 4 + a * 10 * p.s, 0, 7); g.fill(); }
  else if (p.k === 'rainbow') { g.fillStyle = `hsla(${p.h},95%,62%,${a * 0.8})`; g.beginPath(); g.arc(p.x, p.y, (4 + (1 - a) * 8) * p.s, 0, 7); g.fill(); }
  else if (p.k === 'hearts') { g.fillStyle = `rgba(255,90,150,${a * 0.9})`; heart(g, p.x, p.y, 5 + p.s * 4); }
  else if (p.k === 'aurora' || p.k === 'phoenix' || p.k === 'galaxy') rareTrail(g, p, a, t); // ✨ glowing wheel-only wakes
  else if (p.k === 'schoolwake' || p.k === 'jumpwake' || p.k === 'koiwake') fishTrail(g, p, a, t); // 🎣 fishing gift wakes
  else { g.fillStyle = `rgba(255,240,160,${a})`; star(g, p.x, p.y, 3 + p.s * 4 * a, t * 3 + p.h); }
}
// a flag on its pole at (x0, y0), blowing towards the angle `back`
const FLAG_SIZE = 2; // (they used to be 1: too small to make out on a phone)
export function drawFlagAt(g, flag, x0, y0, back, t, deck = true) { // deck: false = up on a mast (no pole top or shadow under it)
  g.save(); g.translate(x0, y0 - 4);
  if (deck) { // its shadow, falling across the boat, then the pole
    g.save(); g.translate(7, 11); g.rotate(back); g.fillStyle = 'rgba(0,15,30,.26)'; g.beginPath();
    const w = 46 * FLAG_SIZE, h = 14 * FLAG_SIZE; for (let i = 0; i <= 10; i++) g.lineTo(w * i / 10, -h + Math.sin(t * 9 - i * 0.7) * 3 * i / 10 * FLAG_SIZE); for (let i = 10; i >= 0; i--) g.lineTo(w * i / 10, h + Math.sin(t * 9 - i * 0.7) * 3 * i / 10 * FLAG_SIZE); g.fill(); g.restore();
    g.fillStyle = '#5a3a1e'; g.beginPath(); g.arc(0, 0, 6.5, 0, 7); g.fill(); g.fillStyle = '#ffd23a'; g.beginPath(); g.arc(0, 0, 3.5, 0, 7); g.fill();
  }
  g.scale(FLAG_SIZE, FLAG_SIZE);
  g.rotate(back); if (Math.cos(back) < 0) g.scale(1, -1); // (blowing left: keep the picture the right way up)
  const W2 = 46, H2 = 28;
  g.beginPath(); for (let i = 0; i <= 10; i++) { const x = W2 * i / 10, y = -H2 / 2 + Math.sin(t * 9 - i * 0.7) * 3 * i / 10; i ? g.lineTo(x, y) : g.moveTo(x, y); }
  for (let i = 10; i >= 0; i--) { const x = W2 * i / 10, y = H2 / 2 + Math.sin(t * 9 - i * 0.7) * 3 * i / 10; g.lineTo(x, y); }
  g.closePath();
  if (flag === 'lanternf') { g.save(); g.shadowBlur = 14 + 6 * Math.sin(t * 3); g.shadowColor = '#7affd8'; g.fillStyle = '#0a2a3a'; g.fill(); g.restore(); } // ✨ glow
  if (flag === 'glowf' || flag === 'prismf') { g.save(); g.shadowBlur = 16 + 6 * Math.sin(t * 4); g.shadowColor = flag === 'glowf' ? '#ffe066' : `hsl(${(t * 90) % 360},100%,70%)`; g.fillStyle = flag === 'glowf' ? '#ffd23a' : '#ffffff'; g.fill(); g.restore(); } // ✨ glow
  g.save(); g.clip();
  if (flag === 'fishbone') { g.fillStyle = '#1a2a3a'; g.fillRect(0, -20, 50, 40); g.strokeStyle = '#f2f2ea'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(10, 0); g.lineTo(40, 0); for (let i = 0; i < 4; i++) { g.moveTo(16 + i * 6, -8); g.lineTo(18 + i * 6, 0); g.lineTo(16 + i * 6, 8); } g.stroke(); g.fillStyle = '#f2f2ea'; g.beginPath(); g.arc(42, 0, 4, 0, 7); g.fill(); g.beginPath(); g.moveTo(10, 0); g.lineTo(4, -7); g.lineTo(4, 7); g.closePath(); g.fill(); }
  else if (flag === 'anchorf') { g.fillStyle = '#1a4a8a'; g.fillRect(0, -20, 50, 40); g.strokeStyle = '#ffffff'; g.lineWidth = 3; g.beginPath(); g.moveTo(24, -11); g.lineTo(24, 10); g.moveTo(17, -6); g.lineTo(31, -6); g.moveTo(14, 4); g.quadraticCurveTo(24, 16, 34, 4); g.stroke(); g.beginPath(); g.arc(24, -13, 3, 0, 7); g.stroke(); }
  else if (flag === 'lanternf') { g.fillStyle = '#0a2a3a'; g.fillRect(0, -20, 50, 40); const pul = 0.5 + 0.5 * Math.sin(t * 4); g.fillStyle = '#3a5a6a'; g.beginPath(); g.ellipse(22, 3, 13, 8, 0, 0, 7); g.fill(); g.strokeStyle = '#3a5a6a'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(30, -3); g.quadraticCurveTo(38, -16, 42, -10); g.stroke(); const gr = g.createRadialGradient(42, -10, 0, 42, -10, 9); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.4, `rgba(122,255,216,${0.6 + pul * 0.4})`); gr.addColorStop(1, 'rgba(122,255,216,0)'); g.fillStyle = gr; g.beginPath(); g.arc(42, -10, 9, 0, 7); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(28, 1, 1.8, 0, 7); g.fill(); }
  else if (flag === 'harborf') { g.fillStyle = '#0a3a5a'; g.fillRect(0, -20, 50, 40); g.fillStyle = '#ffd23a'; g.fillRect(0, -20, 50, 10); g.fillRect(0, 10, 50, 10); g.font = '18px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('👑', 25, 0); }
  else if (flag === 'prismf') { // ✨ holographic: rainbow bands sliding across, with a bright sheen
    for (let i = -2; i < 10; i++) { g.fillStyle = `hsl(${(i * 40 + t * 120) % 360},95%,65%)`; g.fillRect(i * 7 + (t * 30) % 7, -20, 7.5, 40); }
    const sx = ((t * 60) % 90) - 20; g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.moveTo(sx, -20); g.lineTo(sx + 8, -20); g.lineTo(sx - 4, 20); g.lineTo(sx - 12, 20); g.fill();
  } else if (flag === 'glowf') { // ✨ radiant golden banner with a pulsing sun
    g.fillStyle = '#c8901a'; g.fillRect(0, -20, 50, 40); const pul = 0.5 + 0.5 * Math.sin(t * 5);
    const gr = g.createRadialGradient(24, 0, 0, 24, 0, 20); gr.addColorStop(0, '#fffbe0'); gr.addColorStop(0.5, `rgba(255,220,90,${0.7 + pul * 0.3})`); gr.addColorStop(1, 'rgba(255,200,40,0)');
    g.fillStyle = gr; g.fillRect(0, -20, 50, 40); g.fillStyle = '#fff6c8'; star(g, 24, 0, 7 + pul * 2, t);
  } else if (flag === 'jolly') { g.fillStyle = '#111'; g.fillRect(0, -20, 50, 40); g.fillStyle = '#eee'; g.beginPath(); g.arc(22, -2, 7, 0, 7); g.fill(); g.fillRect(18, 3, 8, 5); g.strokeStyle = '#eee'; g.lineWidth = 3; g.beginPath(); g.moveTo(12, -10); g.lineTo(32, 8); g.moveTo(32, -10); g.lineTo(12, 8); g.stroke(); }
  else if (flag === 'checker') { for (let i = 0; i < 8; i++) for (let j = 0; j < 5; j++) { g.fillStyle = (i + j) % 2 ? '#111' : '#fff'; g.fillRect(i * 6, -15 + j * 6, 6, 6); } }
  else if (flag === 'rainbowf') { ['#ff3b3b', '#ff9a2e', '#ffd23a', '#4ade5a', '#3a9aff', '#9a5aff'].forEach((c, i) => { g.fillStyle = c; g.fillRect(0, -15 + i * 5, 50, 5); }); }
  else if (flag === 'duckf') { g.fillStyle = '#3ab8e8'; g.fillRect(0, -20, 50, 40); g.fillStyle = '#8adcf4'; for (let x = -4; x < 50; x += 9) { g.beginPath(); g.arc(x + (t * 6) % 9, 13, 6, 0, 7); g.fill(); } g.fillStyle = '#ffd23a'; g.beginPath(); g.ellipse(22, 4, 10, 6.4, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(13, 3); g.lineTo(8, -3); g.lineTo(18, 0); g.fill(); g.beginPath(); g.arc(29, -4, 5.6, 0, 7); g.fill(); g.fillStyle = '#ff8a1a'; g.beginPath(); g.moveTo(33.4, -5.4); g.lineTo(40, -3.4); g.lineTo(33.4, -1.4); g.fill(); g.fillStyle = '#1a1a1e'; g.beginPath(); g.arc(30.6, -5.4, 1.1, 0, 7); g.fill(); g.fillStyle = '#f0a81a'; g.beginPath(); g.ellipse(20, 3.4, 4.6, 2.6, 0.2, 0, 7); g.fill(); }
  else if (flag === 'skullf') { g.fillStyle = '#7a0f1a'; g.fillRect(0, -20, 50, 40); g.fillStyle = '#ffd23a'; g.fillRect(0, -14, 50, 2.4); g.fillRect(0, 11.6, 50, 2.4); g.fillStyle = '#fff2dc'; g.beginPath(); g.arc(24, 0, 7.4, 0, 7); g.fill(); g.fillRect(20, 4, 8, 5); g.fillStyle = '#7a0f1a'; g.beginPath(); g.arc(21.2, 0.6, 2.1, 0, 7); g.arc(26.8, 0.6, 2.1, 0, 7); g.fill(); g.fillRect(21.8, 6, 0.9, 3); g.fillRect(23.6, 6, 0.9, 3); g.fillRect(25.4, 6, 0.9, 3); g.fillStyle = '#ffd23a'; g.beginPath(); g.moveTo(17, -5); g.lineTo(16, -11); g.lineTo(20.4, -8); g.lineTo(24, -12); g.lineTo(27.6, -8); g.lineTo(32, -11); g.lineTo(31, -5); g.fill(); }
  else if (flag === 'heartf') { g.fillStyle = '#ff9ac8'; g.fillRect(0, -20, 50, 40); g.fillStyle = '#e8323c'; heart(g, 24, 0, 9); }
  else if (flag === 'wavef') { g.fillStyle = '#2a8fe8'; g.fillRect(0, -20, 50, 40); g.strokeStyle = '#ffffff'; g.lineWidth = 3; for (const yy of [-6, 4]) { g.beginPath(); for (let x = 0; x <= 50; x += 2) g.lineTo(x, yy + Math.sin(x * 0.3 + t * 4) * 3); g.stroke(); } }
  else if (flag === 'boltf') { g.fillStyle = '#1a1a2e'; g.fillRect(0, -20, 50, 40); g.fillStyle = '#ffd23a'; g.beginPath(); g.moveTo(26, -13); g.lineTo(16, 2); g.lineTo(24, 2); g.lineTo(20, 13); g.lineTo(32, -3); g.lineTo(24, -3); g.closePath(); g.fill(); }
  else if (flag === 'moonf') { g.fillStyle = '#14204a'; g.fillRect(0, -20, 50, 40); g.fillStyle = '#ffe9a0'; g.beginPath(); g.arc(20, 0, 8, 0, 7); g.fill(); g.fillStyle = '#14204a'; g.beginPath(); g.arc(24, -3, 7, 0, 7); g.fill(); g.fillStyle = '#ffffff'; star(g, 36, -6, 3, 0); star(g, 40, 6, 2.4, 0); }
  else if (flag === 'crown') { g.fillStyle = '#6a2fa8'; g.fillRect(0, -20, 50, 40); g.fillStyle = '#ffd23a'; g.beginPath(); g.moveTo(12, 6); g.lineTo(12, -6); g.lineTo(18, 0); g.lineTo(24, -9); g.lineTo(30, 0); g.lineTo(36, -6); g.lineTo(36, 6); g.closePath(); g.fill(); }
  else { g.fillStyle = '#b8231c'; g.fillRect(0, -20, 50, 40); g.fillStyle = '#ffd23a'; g.beginPath(); g.moveTo(10, 4); g.quadraticCurveTo(22, -12, 36, -4); g.lineTo(30, 0); g.quadraticCurveTo(22, -4, 14, 8); g.closePath(); g.fill(); }
  g.restore(); g.restore();
}
export const paintOf = (id, pix = meta.cos.pix || {}) => { const c = id ? COSMETICS.paint[id] : null; return !c ? null : c.custom ? { pix } : c.anim ? { anim: c.anim } : c.color; };
export const funPaint = () => paintOf(meta.cos.paint);

export function funDrawOver(g, run) {
  const F = run.fun, boat = run.boat;
  if (!F) return;
  if (meta.cos.trophy && boat.blocks.length) { const q = bowOf(boat); if (q) drawTrophy(g, meta.cos.trophy, q.x, q.y, boat.a, run.t, 62, trophyGold(meta.cos.trophy)); } // 🏆 on the bow
  const flag = meta.cos.flag, core = boat.core(); // flag on the ship core, streaming back from where the boat is heading
  if (flag && !save.flagOff && core && boat.blocks.length) { // (⚙ Settings can hide it)
    const p = boat.pos(core), sp = Math.hypot(boat.vx, boat.vy), back = sp > 20 ? Math.atan2(-boat.vy, -boat.vx) : boat.a + Math.PI;
    drawFlagAt(g, flag, p.x, p.y, back, run.t);
  }
  drawPetInRun(g, run);
}

// 🧭 new run screen layouts: combo and streak in one small card
function compactCombo(g, run, panel, y) {
  const F = run.fun;
  panel(12, y, 236, 40);
  g.fillStyle = F.mult >= 3 ? '#ffb340' : F.mult >= 2 ? '#ffe27a' : '#f6e3b8';
  g.font = '15px "Lilita One", sans-serif'; g.fillText(`COMBO ${F.combo}`, 22, y + 17);
  g.textAlign = 'right'; g.fillText('x' + F.mult + (F.lock ? ' 🔒' : F.keep ? ' 🔒' + F.keep : ''), 238, y + 17); g.textAlign = 'left';
  const next = [...TIERS].reverse().find(([need]) => need > F.combo), prev = TIERS.find(([need]) => F.combo >= need)[0];
  g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(118, y + 9, 70, 6);
  g.fillStyle = '#ffe27a'; g.fillRect(118, y + 9, next ? 70 * (F.combo - prev) / (next[0] - prev) : 70, 6);
  g.fillStyle = '#f6e3b8'; g.font = '800 11px Nunito, sans-serif'; g.fillText('🔥 Streak', 22, y + 33);
  g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(84, y + 26, 154, 6);
  const gr = g.createLinearGradient(84, 0, 238, 0); gr.addColorStop(0, '#ff4a6a'); gr.addColorStop(1, '#ffd23a');
  g.fillStyle = gr; g.fillRect(84, y + 26, 154 * F.rating / 100, 6);
  return y + 46;
}
export function funHud(g, run, W, H) {
  const F = run.fun;
  if (!F) return;
  const panel = (x, y, w, h) => plate(g, x, y, w, h, Math.min(10, h / 2));
  // combo
  let y = run.hudTop || 80;
  const compact = document.body.dataset.hud && document.body.dataset.hud !== 'classic';
  if (compact) y = compactCombo(g, run, panel, y);
  else {
  if (F.combo > 0) {
    const next = [...TIERS].reverse().find(([need]) => need > F.combo), prev = TIERS.find(([need]) => F.combo >= need)[0];
    panel(12, y, 220, 34);
    g.fillStyle = F.mult >= 5 ? '#ff7ad9' : F.mult >= 3 ? '#ffb340' : F.mult >= 2 ? '#ffe27a' : '#f6e3b8';
    g.font = '18px "Lilita One", sans-serif'; g.fillText(`COMBO ${F.combo}`, 22, y + 22);
    g.font = '22px "Lilita One", sans-serif'; g.textAlign = 'right'; g.fillText('x' + F.mult, 222, y + 24); g.textAlign = 'left';
    if (next) { g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(120, y + 14, 60, 6); g.fillStyle = '#ffe27a'; g.fillRect(120, y + 14, 60 * (F.combo - prev) / (next[0] - prev), 6); }
    if (F.lock || F.keep) { g.fillStyle = '#9fe6ff'; g.font = '800 11px Nunito, sans-serif'; g.fillText(F.lock ? '🔒' : '🔒' + F.keep, 186, y + 22); }
    y += 40;
  }
  // streak meter (sponsor boxes): fills as you smash obstacles
  panel(12, y, 220, 26);
  g.fillStyle = '#f6e3b8'; g.font = '800 12px Nunito, sans-serif'; g.fillText('🔥 Streak', 20, y + 17);
  g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(100, y + 9, 122, 8);
  const gr = g.createLinearGradient(100, 0, 222, 0); gr.addColorStop(0, '#ff4a6a'); gr.addColorStop(1, '#ffd23a');
  g.fillStyle = gr; g.fillRect(100, y + 9, 122 * F.rating / 100, 8);
  y += 32;
  }
  // this stage's upgrade
  const icons = Object.keys(F.perks).map(k => `${perk(run, k).icon} ${perk(run, k).name}: this stage`).join(' ');
  if (icons) { g.font = '800 13px Nunito, sans-serif'; const w = Math.min(220, g.measureText(icons).width + 16); panel(12, y, w, 24); g.fillStyle = '#fff'; g.fillText(icons, 20, y + 17); y += 30; }
  // River+ and ghost
  const tags = [];
  if (F.mods.L) tags.push('River+' + F.mods.L);
  if (F.daily) tags.push('Daily River');
  const gp = ghostAt(run);
  if (gp && F.ghost && run.boat.blocks.length) { const d = Math.round((run.boat.x - gp.x) / WORLD.PX); const who = F.ghost.rival?.name || 'Ghost'; if (F.ghost.rival && !run.over) { const lead = d > 4 ? 1 : d < -4 ? -1 : F.lead || 0; if (F.lead && lead !== F.lead) api.toast(lead > 0 ? `💨 You passed ${who}!` : `${who} got past you!`); F.lead = lead; } tags.push(gp.done ? `${who} finished at ${fmt(F.ghost.dist)} m` : d >= 0 ? `${who}: ${fmt(d)} m behind you` : `${who}: ${fmt(-d)} m ahead`); }
  let tagW = 0;
  if (tags.length) { g.font = '800 12px Nunito, sans-serif'; const t = tags.join(' · '); tagW = g.measureText(t).width + 16; panel(12, y, tagW, 22); g.fillStyle = '#bfe6ff'; g.fillText(t, 20, y + 15); }
  // the 🎒 boost icons (an HTML row) sit on that line, just right of the River+/Ghost tag, so they never cover it (or the steering stick)
  const bx = document.getElementById('buffs');
  if (bx) { const m = g.getTransform(), cv = g.canvas, k = cv.clientWidth / (cv.width / (m.a || 1)) || 1; // game pixels -> page pixels
    const top = Math.round((y - 4) * k) + 'px', left = Math.round((m.e / (m.a || 1) + 12 + tagW + (tagW ? 8 : 0)) * k) + 'px'; if (bx.style.top !== top) bx.style.top = top; if (bx.style.left !== left) bx.style.left = left; }
  drawBossBar(g, run, W);
}

/* ---------- end of run ---------- */
// extra gold and lines for the recap
export function funEnd(run, win, dist) {
  const F = run.fun;
  if (!F) return { gold: 0, lines: [] };
  const lines = [];
  // (F.loot is no longer filled: blocks only come from packs)
  if (F.bossGold) lines.push(['Boss bonus', '+' + fmt(F.bossGold)]);
  if (F.boxesOpened) lines.push(['Sponsor boxes opened', String(F.boxesOpened)]);
  if (F.bestMult > 1) lines.push(['Best combo', 'x' + F.bestMult]);
  if (run.pet) lines.push([run.pet.def.name + ' bonked', run.pet.hits + ' thing' + (run.pet.hits === 1 ? '' : 's')]);
  if (run.pet?.trick) { // the pet learns from every trip
    const T = run.pet.trick, xp = Math.round((dist / 100 + 25 * F.bossKills) * (F.event === 'pets' ? 2 : 1)), r = petLearn(run.pet.def.id, xp); if (run.pet.tricks) lines.push([`${T.icon} ${T.name}`, run.pet.tricks + ' time' + (run.pet.tricks === 1 ? '' : 's')]);
    if (r) lines.push([run.pet.def.name, r.up ? `⬆️ Level ${r.lv}!` : r.need ? `Level ${r.lv} · +${xp} XP` : 'Level ' + r.lv + ' (max)']);
  }
  if (F.picks) lines.push(['Upgrades', F.history.map(k => perk(run, k).icon).join(' ')]);
  if (F.ghost?.rival) { const R = F.ghost.rival, won = dist > F.ghost.dist, gold = won ? beatRival(R.id) : 0; lines.push([won ? `👻 You beat ${esc(R.name)}!` : `👻 ${esc(R.name)} got to`, won ? (gold ? '+' + fmt(gold) + ' gold' : 'again!') : fmt(F.ghost.dist) + ' m']); }
  if (F.daily) shareGhost(F.rec, run.design, dist, run.pet?.def.id); // (your best of the day goes up for others to race)
  questEvent('dist', dist);
  questEvent('runs', 1);
  return { gold: F.bossGold, lines, lootMul: 1 + (run.picked > 0 ? 0.25 * Math.min(run.picked, F.lootPicked) / run.picked : 0) };
}
export { bossTargets, shootBoss };
