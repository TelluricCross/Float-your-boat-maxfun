// The Daily tab (was Max Fun): login streak, daily quests, the Reward Wheel, cosmetics and the collection book.
// The Launch tab: every way to set sail (the river at Normal or River+1-5, the Daily River, the Endless River, Build-as-You-Go).
import { MAPS } from '../game/maps3d.js';
import { load3 } from '../game/run3d.js';
import { savedRun, resumeRun, clearRunSave } from '../game/engine.js';
import { bagHTML, wireBag, bagLine } from '../ui/bag.js';
import { CONSUMABLES, CONS_BY_ID, ownedCons, selected as selectedCons, toggleSel, MAX_PER_RUN } from '../consumables.js';
import { FISH_RIVER } from '../off.js';
import { THEMES, PARTS, CORE, buildCourse } from '../config.js';
import { $, fmt } from '../util.js';
import { save, maxBlocks } from '../save.js';
import { attached } from '../boat.js';
import { meta, saveMeta, refreshQuests, questDef, questGoal, questReward, QUEST_BONUS, QUEST_N, STREAK_GOLD, dailyThemes, dailyBest, PLUS_MAX, plusMods,
  COSMETICS, GOLD_AT, buyCos, equipCos, CREATURES, BOSSES, bookCount, WHEEL, WHEEL_BOSS_MAX, spinWheel, spinsLeftToday } from '../meta.js';
import { updateTopBar, openModal, closeModal, showScreen, currentScreen } from '../ui/shell.js';
import { wireTiles, playBig } from '../ui/cospreview.js';
import { peakStat, takeEarned } from '../game/narrator.js';
import { eventNow, eventNext, eventDaysLeft, eventState, eventPrizeName, TIERS } from '../events.js';
import { worldCount } from '../regions.js';
import { raceList, fetchRival, isFriend, toggleFriend, rivalState, PRIZE, PRIZES_A_DAY } from '../rivals.js';
import { lbName } from '../leaderboard.js';
import { isOpen } from '../unlocks.js';

// the button on a cosmetic: Equip, its price, or where it comes from
function cosBtn(k, id) {
  const c = COSMETICS[k][id], own = meta.cos.owned.includes(id), on = meta.cos[k] === id;
  return `${own ? `<button class="cb" data-k="${k}" data-id="${id}" data-eq="1">${on ? 'Equipped' : 'Equip'}</button>` : c.wheel ? '<button class="cb" disabled>🎡 Wheel only</button>' : c.boss ? `<button class="cb" disabled>🔒 Beat this boss</button>` : c.event ? '<button class="cb" disabled>📅 Weekly event</button>' : c.fish ? `<button class="cb" disabled>🤿 Prize boxes</button>` : `<button class="cb" data-k="${k}" data-id="${id}" ${save.coins < c.cost ? 'disabled' : ''}>${price(c.cost)}</button>`}`;
}
let launch = () => false;
const price = c => `<span class="coin"></span>${fmt(c)}`;

export function renderFun() {
  refreshQuests();
  // streak
  const d = meta.streak ? (meta.streak - 1) % 7 : -1;
  const streak = `<div class="fcard streak"><h2>&#128293; ${meta.streak || 0}-day streak</h2>
    <p class="small">Play every day for more gold. Day 7: ${fmt(STREAK_GOLD[6])} gold plus a free block pack (the best one you've opened). Best streak: ${meta.streakPeak || 0} days.</p>
    <div class="days">${STREAK_GOLD.map((g, i) => `<div class="day${i < d ? ' past' : i === d ? ' now' : ''}${i === 6 ? ' big' : ''}"><b>Day ${i + 1}</b><span>${i === 6 ? '&#127873; ' : ''}${fmt(g)}</span></div>`).join('')}</div></div>`;
  // quests
  const Q = meta.quests;
  const quests = `<div class="fcard quests"><h2>&#128220; Daily quests</h2>
    ${Q.list.map(q => { const def = questDef(q.id), goal = questGoal(q), f = Math.min(1, q.prog / goal);
      return `<div class="quest${q.done ? ' done' : ''}"><div class="qt"><b>${def.text(q.need)}</b><span>${q.done ? '&#10003; Done' : price(questReward(q))}</span></div>
        <div class="qbar"><i style="width:${f * 100}%"></i></div><small>${fmt(Math.min(q.prog, goal))} / ${fmt(goal)}</small></div>`; }).join('')}
    <p class="qbonus${Q.bonus ? ' done' : ''}">${Q.bonus ? `&#10003; All ${QUEST_N} done! Bonus collected.` : `Finish all ${QUEST_N} for a <b>${fmt(QUEST_BONUS)} gold</b> bonus.`} New quests every day, and they grow as you get farther.</p></div>`;
  // 🎡 reward wheel
  const wheel = `<div class="fcard wheelc"><h2>&#127905; Reward Wheel</h2>
    <p class="small">Earn spins on the <b>Daily River</b>: reach the end for 1 spin, and beat its bosses for 1 more each (up to ${WHEEL_BOSS_MAX} a day). Rare <b>glowing</b> cosmetics can only be won here.</p>
    <div class="wheelmini" style="background:${wheelGradient()}"></div>
    <p>Spins: <b>${meta.wheel.spins}</b> &middot; still to earn today: ${spinsLeftToday()}</p>
    <button class="big" id="spinBtn" ${meta.wheel.spins ? '' : 'disabled'}>${meta.wheel.spins ? 'Spin the wheel!' : 'No spins yet'}</button></div>`;
  // cosmetics
  const groups = { trail: 'Wake trails', flag: 'Flags', paint: 'Paint jobs', trophy: '🏆 Boss trophies' };
  const about = { trophy: `Beat a boss to win its trophy for the front of your boat. Beat it ${GOLD_AT} times for a gold mount.` };
  const style = `<div class="fcard style"><h2>&#127912; Boat style</h2><p class="small">Show off. Cosmetics change how your boat looks, nothing else. <b>👁 Tap any picture</b> to try it on your own boat, even if you don't have it yet.</p>
    ${Object.entries(groups).map(([k, title]) => `<h3${k === 'trophy' ? ' id="trophyHead"' : ''}>${title}</h3>${about[k] ? `<p class="small">${about[k]}</p>` : ''}<div class="cos">${Object.entries(COSMETICS[k]).map(([id, c]) => {
      const on = meta.cos[k] === id;
      return `<div class="ci${on ? ' on' : ''}${c.wheel || c.glow ? ' rare' : ''}${c.fish && !c.glow ? ' fishc' : ''}"><button class="cosb" data-pk="${k}" data-pid="${id}" aria-label="Preview ${c.name}"><canvas data-cosk="${k}" data-cosid="${id}"></canvas><i>👁</i></button><b>${c.wheel ? '✨ ' : ''}${c.name}</b>
        ${cosBtn(k, id)}</div>`;
    }).join('')}</div>`).join('')}
    ${meta.cos.owned.includes('custom') ? '<button class="tb" id="pxOpen">🎨 Open the pixel editor</button>' : '<p class="small">Buy <b>Custom paint</b> to design your own paint job in the pixel editor.</p>'}</div>`;
  // collection book
  const bc = bookCount();
  const page = (title, items) => `<h3>${title}</h3><div class="book">${items.map(([seen, name, extra]) => `<span class="bk${seen ? '' : ' no'}">${seen ? name : '???'}${seen && extra ? `<i>${extra}</i>` : ''}</span>`).join('')}</div>`;
  const book = `<div class="fcard bookc"><h2>&#128214; Collection book: ${bc.have} / ${bc.total}</h2>
    <div class="qbar"><i style="width:${bc.have / bc.total * 100}%"></i></div>
    <p class="small">Every new stage, creature or boss you meet goes in the book (+50 gold for each new creature).</p>
    ${page('Bosses', Object.entries(BOSSES).map(([k, n]) => [meta.book.bosses[k], n, meta.book.bosses[k] ? 'beaten x' + meta.book.bosses[k] : '']))}
    ${page('Creatures', Object.entries(CREATURES).map(([k, n]) => [meta.book.seen[k], n]))}
    ${page('Stages', Object.keys(THEMES).map(t => [save.seen?.[t], THEMES[t].name, THEMES[t].treasure ? '&#10024; treasure' : '']))}</div>`;

  $('funbox').innerHTML = `<div class="fgrid">${streak}${quests}${wheel}</div>${style}${book}`;
  wireTiles($('funbox'));
  funDot();
}

/* ---------- 👻 who to race on the Daily River ---------- */
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
let rival = null, rivalDay = ''; // the ghost picked for your next Daily River runs (just for today)
export function openRivals() {
  openModal(`<div class="rivals"><h2>👻 Race a ghost</h2><p class="info">Everyone's best run on today's Daily River. Beat a player's distance for <b>${PRIZE} gold</b> (up to ${PRIZES_A_DAY} players a day). Tap ⭐ to keep your friends at the top.</p>
    ${lbName() ? '' : '<p class="note">Pick a name in 🏆 Captain\'s Log → Ranks to put your own ghost up for others.</p>'}
    <div class="rlist" id="rvList"><p class="info">Looking for ghosts…</p></div><button data-close id="rvX">Close</button></div>`);
  const close = () => { closeModal(); if (currentScreen() === 'launch') renderLaunch(); }; $('rvX').onclick = close;
  const beat = new Set(rivalState().beat); raceList().then(L => { const box = $('rvList'); if (!box) return;
    const draw = () => { box.innerHTML = `<div class="rv${rival ? '' : ' on'}"><button class="rvgo" data-i="-1"><b>Your own best</b><span>${dailyBest() ? fmt(dailyBest()) + ' m' : 'none yet today'}</span></button></div>` + (L.length ? L.map((e, i) => `<div class="rv${rival?.id === e.id ? ' on' : ''}"><button class="rvstar${isFriend(e.id) ? ' on' : ''}" data-f="${i}" aria-label="Friend" aria-pressed="${isFriend(e.id)}">★</button><button class="rvgo" data-i="${i}"><b>${esc(e.name)}${beat.has(e.id) ? ' ✓' : ''}</b><span>${fmt(e.score)} m</span></button></div>`).join('') : '<p class="info">Nobody else has sailed today\'s river yet. Yours could be the ghost to beat!</p>'); }; draw();
    box.onclick = async ev => { const f = ev.target.closest('[data-f]'), g = ev.target.closest('[data-i]'); if (f) { const e = L[+f.dataset.f]; toggleFriend(e.id, e.name); draw(); return; } if (!g) return; const e = L[+g.dataset.i]; if (!e) { rival = null; close(); return; }
      g.querySelector('span').textContent = 'Loading…'; let R = null; try { R = await fetchRival(e); } catch {} if (!$('rvList')) return; if (!R) { g.querySelector('span').textContent = "Couldn't load it. Try again?"; return; } rival = R; rivalDay = new Date().toDateString(); close(); }; })
    .catch(err => { const box = $('rvList'); if (box) box.innerHTML = `<p class="info">${/setup step/.test(err.message) ? 'Racing other players opens soon. For now, race your own best!' : 'Couldn\'t reach the ghosts. Check your connection and try again.'}</p>`; }); // (setup step: the database rules don't have ghosts yet)
}

/* ---------- 🚀 the Launch tab: every way to set sail ---------- */
export const boatOk = () => { const set = attached(save.design); return save.design.some(b => b.t === CORE) && save.design.length <= maxBlocks() && set.size > 0; };
export const FIX = () => 'Fix your boat in Build first (it needs a ship core and no more than ' + maxBlocks() + ' blocks).';
// The page shows the River, today's special, and everything else under one button. Which special: by the day of the week.
const SPECIAL = ['event', 'event', 'daily', 'map', 'daily', 'build', 'endless']; // Sunday to Saturday
let dim = '3'; // the Launch tab's two halves: '3' the 3D run, '2' every other river
let more = false, way = ''; // more: the list is open; way: the one picked from it
// 🗺️ every 3D map: tap one to start there. You can search, or look at one kind
const KIND3 = { all: ['All', () => true], boss: ['👑 Bosses', t => t.boss], hard: ['💀 Hard', t => t.hard], rich: ['💰 Treasure', t => t.treasure], calm: ['🌴 Chill', t => t.chill && !t.treasure] };
let kind3 = 'all';
function mapList() {
  openModal(`<h2>🗺️ 3D maps</h2><div class="mapf">${Object.entries(KIND3).map(([k, [n]]) => `<button data-k3="${k}">${n}</button>`).join('')}<input id="mapq" type="search" placeholder="Search maps" aria-label="Search maps" autocomplete="off"></div><p class="small" id="mapn"></p><div class="mapl3"></div><button data-close id="m3x">Close</button>`);
  const q = $('mapq'), box = document.querySelector('.mapl3'), sorted = [...MAPS].sort((a, b) => THEMES[a].name.localeCompare(THEMES[b].name)), fill = () => {
    const w = q.value.trim().toLowerCase(), L = sorted.filter(k => KIND3[kind3][1](THEMES[k]) && THEMES[k].name.toLowerCase().includes(w));
    for (const b of document.querySelectorAll('[data-k3]')) b.classList.toggle('on', b.dataset.k3 === kind3);
    $('mapn').textContent = L.length ? `${L.length} map${L.length === 1 ? '' : 's'}. Tap one to start a 3D run there.` : 'No maps match. Try another word.';
    box.innerHTML = L.map(k => `<button data-m3="${k}" style="--a:${THEMES[k].land};--b:${THEMES[k].water}">${THEMES[k].name}</button>`).join('');
  };
  q.oninput = fill; for (const b of document.querySelectorAll('[data-k3]')) b.onclick = () => { kind3 = b.dataset.k3; fill(); }; fill();
  $('m3x').onclick = closeModal; box.onclick = e => { const b = e.target.closest('[data-m3]'); if (!b) return; closeModal(); if (!boatOk()) { $('msg3').textContent = FIX(); return; } launch({ three: b.dataset.m3 }); };
}
export function renderLaunch() {
  if (rival && rivalDay !== new Date().toDateString()) rival = null; // (yesterday's river is gone)
  const L = meta.plusSel, lvName = L ? 'River+' + L : 'Normal', m = plusMods(L);
  const chip = `<span class="lvchip${L ? ' plus' : ''}">&#9973; ${lvName}</span>`;
  // river difficulty: tap to choose (it doesn't launch); every launch below plays at it
  const lv = Array.from({ length: PLUS_MAX + 1 }, (_, l) => {
    const open = l <= meta.plus, stars = meta.plusWins[l] || 0;
    return `<button class="plv${L === l ? ' on' : ''}" data-plus="${l}" ${open ? '' : 'disabled'}>
      <b>${l ? 'River+' + l : 'Normal'}</b><span class="stars">${stars ? '&#9733;'.repeat(Math.min(5, stars)) + (stars > 5 ? ' ' + stars : '') : open ? 'no wins yet' : '&#128274; locked'}</span></button>`;
  }).join('');
  const diff = !meta.plus ? '' : `<div class="plus diffc"><h3>&#9881; Difficulty <small>(for every river)</small></h3>
    <div class="plvs">${lv}</div>
    <p class="lvinfo">${L ? `<b>${lvName}</b>: ${10 + L} stages &middot; +${Math.round((m.haz - 1) * 100)}% hazards &middot; hits +${Math.round((m.dmg - 1) * 100)}% &middot; coins picked up +${Math.round((m.gold - 1) * 100)}%` : '<b>Normal</b>: the river as usual (10 stages)'}</p></div>`;
  // the regular river
  const river = bag => `<div class="fcard riverl"><h2>&#9973; River</h2>${meta.plus ? chip : ''}
    <p class="info">${10 + L} stages to the treasure, with bosses along the way.${meta.plus ? '' : ' Win it to unlock harder rivers.'}</p>
    <button class="big" id="playRiver">Sail the river</button>${diff}${bag}
    <div class="msg" id="plusMsg"></div></div>`;
  // daily river
  const C = buildCourse(dailyThemes());
  const daily = `<div class="fcard dailyr"><h2>&#127754; Daily River</h2>${chip}
    <p class="small">Today's course is the same for everyone. Race your own ghost from today's best run, or another player's.</p>
    <button class="tb rivalb" id="pickRival">👻 Racing: <b>${rival ? esc(rival.name) + ', ' + fmt(rival.score) + ' m' : dailyBest() ? 'your own best' : 'nobody yet'}</b> <u>Change</u></button>
    <div class="course">${C.map((s, i) => `<span class="${THEMES[s.theme]?.treasure ? 'tre' : ''}">${i + 1}. ${save.seen?.[s.theme] ? s.name : i === 0 ? s.name : '???'}</span>`).join('')}</div>
    <p>Today's best: <b>${fmt(dailyBest())} m</b></p>
    <button class="big" id="playDaily">Sail the Daily River</button>${bagLine()}
    <div class="msg" id="dailyMsg"></div></div>`;
  // 📅 this week's event, and the World map
  const E = eventNow(), S = eventState(), dl = eventDaysLeft(), top = TIERS[TIERS.length - 1].need, own = meta.cos.owned.includes(E.prize) && S.got < TIERS.length;
  const eventc = `<div class="fcard eventc" style="--ec:${E.col}"><h2>${E.icon} Weekly event: ${E.name}</h2>${chip}
    <p class="info">${E.text}</p>
    <div class="evbar"><div class="qbar"><i style="width:${Math.min(1, S.stages / top) * 100}%"></i></div>${TIERS.map((T, i) => `<span class="${i < S.got ? 'got' : ''}" style="left:${T.need / top * 100}%"><b>${i < S.got ? '✓' : T.need}</b></span>`).join('')}</div>
    <p class="evp">${TIERS.map((T, i) => `<span class="${i < S.got ? 'got' : ''}">${i < S.got ? '✓ ' : ''}${T.need} stages: <b>${T.text || (own ? '8,000 gold' : eventPrizeName(E))}</b></span>`).join('')}</p>
    <p class="info">${S.stages} stage${S.stages === 1 ? '' : 's'} cleared &middot; ${dl === 1 ? 'last day!' : dl + ' days left'} &middot; next week: ${eventNext().icon} ${eventNext().name}. Not on the leaderboards.</p>
    <button class="big" id="playEvent">Join the ${E.name}</button>${bagLine()}
    <div class="msg" id="eventMsg"></div></div>`;
  const wc = worldCount(), mapc = `<div class="fcard mapc"><h2>&#128506;&#65039; World map</h2>
    <p class="info">12 regions, each with its own boss, ${fmt(wc.total)} stages in all. Pick a region and sail the stages you're missing, with prizes along the way.</p>
    <div class="qbar"><i style="width:${wc.have / wc.total * 100}%"></i></div><p><b>${fmt(wc.have)}</b> of ${fmt(wc.total)} stages beaten</p>
    <button class="big" id="goMap">Open the map</button></div>`;
  // endless river
  const endless = `<div class="fcard endlessr"><h2>&#9854; Endless River</h2>${chip}
    <p class="small">Just like a normal run, but it doesn't stop at stage 10: hard stages, bosses and Crazy Stages keep coming until your boat sinks. Has its own leaderboard.</p>
    <p>Your best: <b>${fmt(Math.round(save.bestEndless || 0))} m</b></p>
    <button class="big" id="playEndless">Sail the Endless River</button>${bagLine()}
    <div class="msg" id="endlessMsg"></div></div>`;
  // Build-as-You-Go
  const buildr = `<div class="fcard buildr"><h2>&#129521; Build-as-You-Go</h2>${chip}
    <p class="small">Start with <b>just your ship core</b>. Loose blocks float down the river: touch one and it snaps onto your boat. Better blocks float by the further you get, and it never ends: keep going until your boat sinks.</p>
    <p>Your best: <b>${fmt(Math.round(save.bestBuild || 0))} m</b></p>
    <button class="big" id="playBuild">Start with just a core</button>${bagLine()}</div>`;
  // the Fishing River lives in its own tab
  // 🎒 consumables to bring on the next run (consumables.js)
  const sel = selectedCons(), mine = CONSUMABLES.filter(c => ownedCons(c.id) > 0);
  const consc = mine.length ? `<div class="consl">${bagHTML()}</div>` : '';
  const fishr = `<div class="fcard fishl"><h2>&#127907; Fishing River</h2><span class="lvchip">&#9973; Always Normal</span>
    <p class="info">Catch fish instead of coins. 2 runs a day.</p>
    <button class="big" id="goFishTab">Go fishing</button></div>`;
  // ⏯ a run left to finish later
  const sv = savedRun(), I = sv?.info || {};
  const resume = sv ? `<div class="fcard resumec"><h2>⏯ Your saved run</h2><p class="small"><b>${I.mode || 'Run'}</b>: stage ${(I.si ?? 0) + 1} (${I.stage || ''}), ${(I.dist || 0).toLocaleString()} m, ${I.mode === 'Fishing River' ? `🐟 ${I.fishN || 0} fish` : `🪙 ${(I.gold || 0).toLocaleString()} picked up`}.</p>
    <button class="big" id="resumeRun">▶ Resume run</button><button class="tb danger" id="endSaved" style="margin-top:6px;width:100%">End it (get paid for how far you got)</button></div>` : '';
  const WAYS = { daily: ['daily', '🌊', 'Daily River', 'Same course for everyone', daily], event: ['event', E.icon, E.name, 'This week\'s event', eventc], map: ['map', '🗺️', 'World map', '12 regions, 12 bosses', mapc],
    endless: ['endless', '♾', 'Endless River', 'Until your boat sinks', endless], build: ['endless', '🧱', 'Build-as-You-Go', 'Start with just a core', buildr], ...(FISH_RIVER && { fish: ['harbor', '🎣', 'Fishing River', 'Catch fish instead of coins', fishr] }) };
  const ways = Object.keys(WAYS).filter(k => isOpen(WAYS[k][0])), want = SPECIAL[new Date().getDay()], special = ways.includes(want) ? want : ways.includes('daily') ? 'daily' : '', rest = ways.filter(k => k !== special);
  if (!rest.includes(way)) way = '';
  const moreBox = rest.length ? `<div class="fcard morec"><button class="tb morebtn" id="moreBtn" aria-expanded="${more}">⛵ More ways to sail <b>${rest.length}</b><span>${more ? '▴' : '▾'}</span></button>
    ${more ? `<div class="ways">${rest.map(k => `<button class="tb way${way === k ? ' on' : ''}" data-way="${k}"><i>${WAYS[k][1]}</i><span><b>${WAYS[k][2]}</b><small>${WAYS[k][3]}</small></span></button>`).join('')}</div>` : ''}</div>` : '';
  const tagged = special ? WAYS[special][4].replace('<div class="fcard ', '<div class="fcard special ') : '';
  // 🧊 the 3D run has its own tab here, once you've sailed your first river
  const d3 = !!save.stats.runs; if (d3) { load3(); const wins = save.stats.town || 0, tabs = `<div class="dtab" role="tablist"><button data-dim="3" class="${dim === '3' ? 'on' : ''}">🧊 3D run</button><button data-dim="2" class="${dim === '2' ? 'on' : ''}">⛵ Rivers</button></div>`, wire = () => { for (const b of $('launchbox').querySelectorAll('[data-dim]')) b.onclick = () => { dim = b.dataset.dim; renderLaunch(); }; }; if (dim === '3') {
    $('launchbox').innerHTML = `${tabs}<div class="fgrid">${sv ? resume : ''}<div class="d3card"><div class="pic" role="img" aria-label="Your ship in Pirate Cove"></div><div class="in"><h2>Bring them home</h2>${meta.plus ? chip : ''}
      <p>A great flood washed your town down the river. Every run sails through 10 of the ${MAPS.length} maps in 3D, with bosses in stages 5 and 10. Find your neighbors and bring them home.</p>
      <button class="big" id="play3">Set sail in 3D</button>${bagLine()}<div class="msg" id="msg3"></div>
      <button class="tb maps3" id="maps3">🗺️ All ${MAPS.length} maps</button>
      <p class="town">🏠 Your town: ${wins ? `${wins} homecoming${wins === 1 ? '' : 's'}. Every one makes it grow.` : 'just an empty shore. Finish a 3D run to build the first house.'}</p></div></div></div>`; wire(); wireBag($('launchbox'), renderLaunch);
    $('maps3').onclick = mapList;
    $('play3').onclick = () => { if (!boatOk()) { $('msg3').textContent = FIX(); return; } launch({ three: true }); };
    if (sv) { $('resumeRun').onclick = () => { if (!resumeRun(savedRun())) { clearRunSave(); renderLaunch(); } }; $('endSaved').onclick = () => { if (!resumeRun(savedRun(), true)) { clearRunSave(); renderLaunch(); } }; } return; } setTimeout(wire); }
  $('launchbox').innerHTML = `${d3 ? `<div class="dtab"><button data-dim="3">🧊 3D run</button><button data-dim="2" class="on">⛵ Rivers</button></div>` : ''}<div class="fgrid">${resume}${river(consc)}${tagged}</div>${moreBox}${more && way ? `<div class="fgrid onew">${WAYS[way][4]}</div>` : ''}`;
  if ($('moreBtn')) $('moreBtn').onclick = () => { more = !more; way = ''; renderLaunch(); if (more) document.querySelector('.morec')?.scrollIntoView({ block: 'nearest' }); };
  for (const b of $('launchbox').querySelectorAll('[data-way]')) b.onclick = () => { way = way === b.dataset.way ? '' : b.dataset.way; renderLaunch(); document.querySelector(way ? '.onew' : '.morec')?.scrollIntoView({ block: 'nearest' }); };
  const go = (id, f) => { if ($(id)) $(id).onclick = f; }; // (only the cards that are showing)
  if (sv) { $('resumeRun').onclick = () => { if (!resumeRun(savedRun())) { clearRunSave(); renderLaunch(); } }; $('endSaved').onclick = () => { if (!resumeRun(savedRun(), true)) { clearRunSave(); renderLaunch(); } }; }
  wireBag($('launchbox'), renderLaunch);
  go('goFishTab', () => showScreen('fishing'));
  go('playRiver', () => { if (!boatOk()) { $('plusMsg').textContent = FIX(); return; } launch({}); });
  go('goMap', () => showScreen('map'));
  go('playEvent', () => { if (!boatOk()) { $('eventMsg').textContent = FIX(); return; } launch({ event: E.id }); });
  go('playDaily', () => { if (!boatOk()) { $('dailyMsg').textContent = FIX(); return; } launch({ daily: true, rival }); });
  go('pickRival', openRivals);
  go('playBuild', () => launch({ build: true, endless: true })); // endless, like the Endless River (no boat needed: you start with a core)
  go('playEndless', () => { if (!boatOk()) { $('endlessMsg').textContent = FIX(); return; } launch({ endless: true }); });
}

export function funDot() { const dot = $('funDot'); if (dot) dot.hidden = meta.quests.list.every(q => q.done); }

export function initFun(startRun) {
  launch = startRun;
  $('launchbox').addEventListener('click', e => {
    const p = e.target.closest('[data-plus]');
    if (!p || p.disabled) return;
    meta.plusSel = +p.dataset.plus; saveMeta(); renderLaunch(); // (choosing a difficulty doesn't launch: the launch buttons do)
  });
  $('funbox').addEventListener('click', e => {
    if (e.target.closest('#pxOpen')) { openPixelEditor(); return; }
    if (e.target.closest('#spinBtn')) { openWheel(); return; }
    const pv = e.target.closest('.cosb');
    if (pv) { openPreview(pv.dataset.pk, pv.dataset.pid); return; }
    const b = e.target.closest('.cb');
    if (b && !b.disabled) useCos(b);
  });
}
// buy or equip; returns the achievements it earned (shown here unless quiet)
function useCos(b, quiet = false) {
  const { k, id } = b.dataset; let earned = [];
  if (b.dataset.eq) equipCos(k, id);
  else if (buyCos(k, id)) { peakStat('cosmetics', meta.cos.owned.length); updateTopBar(); earned = takeEarned(); if (earned.length && !quiet) showEarned(earned); }
  renderFun(); return earned;
}
// 👁 the big preview: your boat wearing it (with whatever else you have equipped), and arrows to flick through the rest
function openPreview(k, id) {
  const ids = Object.keys(COSMETICS[k]), c = COSMETICS[k][id], i = ids.indexOf(id), go = d => openPreview(k, ids[(i + d + ids.length) % ids.length]);
  openModal(`<div class="cpv"><h2>${c.wheel ? '✨ ' : ''}${c.name}</h2><div class="cpvs"><button class="cpva" id="cpPrev" aria-label="Previous">‹</button><canvas id="cpBig" aria-label="Your boat with ${c.name}"></canvas><button class="cpva" id="cpNext" aria-label="Next">›</button></div>
    <p class="small">${i + 1} of ${ids.length}${c.wheel ? ' &middot; Only from the 🎡 Reward Wheel' : c.boss ? ` &middot; ${meta.book.bosses[c.boss] ? 'Beaten ' + meta.book.bosses[c.boss] + ' time' + (meta.book.bosses[c.boss] === 1 ? '' : 's') : 'Beat the ' + BOSSES[c.boss] + ' to win it'}` : c.event ? ' &middot; Only from a 📅 Weekly event' : c.fish ? ` &middot; From prize boxes in the 🤿 Deep Sea Diner` : ''}${k === 'flag' && save.flagOff ? ' &middot; Your flag is hidden in runs: turn it on in ⚙ Settings' : ''}${c.custom && !Object.keys(meta.cos.pix || {}).length ? ' &middot; An example: you paint your own' : ''}</p>
    <div class="cpvb">${cosBtn(k, id)}<button data-close id="cpClose">Close</button></div></div>`);
  playBig($('cpBig'), k, id); $('cpPrev').onclick = () => go(-1); $('cpNext').onclick = () => go(1); $('cpClose').onclick = closeModal;
  const b = document.querySelector('.cpvb .cb'); if (b) b.onclick = () => { const earned = useCos(b, true); if (earned.length) showEarned(earned); else openPreview(k, id); };
  let x0 = null; const cv = $('cpBig'); cv.onpointerdown = e => { x0 = e.clientX; }; cv.onpointerup = e => { const dx = e.clientX - (x0 ?? e.clientX); x0 = null; if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1); }; // swipe
}
// Pixel editor (Custom paint): your boat's design on a grid; tap or drag over blocks to paint them any colour
const PX_COLS = ['#e8323c', '#ff8a1a', '#ffd23a', '#7ac83a', '#2fa84a', '#3ae8b0', '#3ac8ff', '#2f6fd4', '#1a2a5a', '#9b3fd4', '#ff5fb0', '#ffffff', '#c8ccd4', '#5a5e66', '#1a1a1e', '#8a5a2a'];
function openPixelEditor() {
  const d = save.design, pix = { ...(meta.cos.pix || {}) };
  if (!d.length) return;
  const cs = d.map(b => b.c), rs = d.map(b => b.r), c0 = Math.min(...cs), c1 = Math.max(...cs), r0 = Math.min(...rs), r1 = Math.max(...rs);
  const W = c1 - c0 + 1, H = r1 - r0 + 1, size = Math.max(12, Math.min(30, Math.floor(Math.min(420 / W, 230 / H))));
  const at = new Map(d.map(b => [b.c + ',' + b.r, b]));
  let col = PX_COLS[0];
  const cells = []; for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) { const b = at.get(c + ',' + r), k = c + ',' + r; cells.push(`<i data-k="${k}" class="${b ? 'b' + (b.t === 'core' ? ' core' : '') : ''}" style="${b && pix[k] ? 'background:' + pix[k] : ''}"></i>`); }
  openModal(`<h2>🎨 Pixel editor</h2><div class="pxed">
    <p class="small">Tap or drag over your boat's blocks to paint them. The paint shows on your boat during runs (the core keeps its colour).</p>
    <div class="pxgrid" id="pxg" style="grid-template-columns:repeat(${W},var(--px));--px:${size}px">${cells.join('')}</div>
    <div class="pxpal" id="pxp">${PX_COLS.map((c, i) => `<button data-c="${c}" class="${i ? '' : 'on'}" style="background:${c}" aria-label="${c}"></button>`).join('')}<button data-c="" class="erase" aria-label="Eraser"></button></div>
    <div class="pxrow"><button class="tb" id="pxFill">Fill all</button><button class="tb" id="pxClear">Clear all</button><button class="big" id="pxDone">Save</button><button data-close id="pxX"></button></div></div>`);
  const was = JSON.stringify(pix); $('pxX').onclick = () => (JSON.stringify(pix) === was ? closeModal() : $('pxDone').click()); // ✕ keeps what you painted
  const grid = $('pxg');
  const paintCell = el => { if (!el || !el.classList.contains('b') || el.classList.contains('core')) return; const k = el.dataset.k; if (col) { pix[k] = col; el.style.background = col; } else { delete pix[k]; el.style.background = ''; } };
  let down = false;
  grid.addEventListener('pointerdown', e => { down = true; grid.setPointerCapture(e.pointerId); paintCell(e.target.closest('i')); });
  grid.addEventListener('pointermove', e => { if (down) paintCell(document.elementFromPoint(e.clientX, e.clientY)?.closest?.('#pxg i')); });
  grid.addEventListener('pointerup', () => { down = false; });
  $('pxp').onclick = e => { const b = e.target.closest('button'); if (!b) return; col = b.dataset.c; for (const o of $('pxp').children) o.classList.toggle('on', o === b); };
  $('pxFill').onclick = () => { for (const el of grid.querySelectorAll('i.b')) paintCell(el); };
  $('pxClear').onclick = () => { for (const k of Object.keys(pix)) delete pix[k]; for (const el of grid.querySelectorAll('i.b')) el.style.background = ''; };
  $('pxDone').onclick = () => { meta.cos.pix = pix; if (meta.cos.paint !== 'custom') meta.cos.paint = 'custom'; saveMeta(); closeModal(); renderFun(); };
}

/* ---------- 🎡 the Reward Wheel ---------- */
const wheelTotal = () => WHEEL.reduce((a, s) => a + s.w, 0);
// slices drawn equal-sized (the odds are by weight, not by size)
function wheelGradient() { const n = WHEEL.length; return `conic-gradient(${WHEEL.map((s, i) => `${s.col} ${i / n * 360}deg ${(i + 1) / n * 360}deg`).join(',')})`; }
let wheelTurn = 0;
// the wheel face: equal slices, labels reading outwards, the RARE slice in shimmering gold
function drawWheel(cv) {
  const g = cv.getContext('2d'), R = cv.width / 2, n = WHEEL.length;
  g.translate(R, R);
  WHEEL.forEach((s, i) => {
    const a0 = -Math.PI / 2 + i / n * Math.PI * 2, a1 = a0 + Math.PI * 2 / n;
    g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, R - 4, a0, a1); g.closePath();
    if (s.rare) { const gr = g.createRadialGradient(0, 0, R * 0.2, 0, 0, R); gr.addColorStop(0, '#fff6c8'); gr.addColorStop(0.6, '#ffd23a'); gr.addColorStop(1, '#c8901a'); g.fillStyle = gr; } else g.fillStyle = s.col;
    g.fill(); g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 3; g.stroke();
    g.save(); g.rotate((a0 + a1) / 2); g.textAlign = 'right'; g.textBaseline = 'middle';
    g.font = `${s.rare ? 40 : 36}px "Lilita One", sans-serif`; g.lineWidth = 7; g.strokeStyle = s.rare ? '#7a4a00' : 'rgba(0,0,0,.55)';
    const txt = s.rare ? '✨RARE' : s.label; g.strokeText(txt, R - 26, 0); g.fillStyle = s.rare ? '#fffbe8' : '#ffffff'; g.fillText(txt, R - 26, 0);
    if (s.gold) { g.fillStyle = '#ffd23a'; g.beginPath(); g.arc(R * 0.3, 0, 12, 0, 7); g.fill(); g.strokeStyle = '#a87a10'; g.lineWidth = 3; g.stroke(); }
    g.restore();
  });
  g.fillStyle = '#5a3a00'; g.beginPath(); g.arc(0, 0, 34, 0, 7); g.fill(); g.fillStyle = '#ffd23a'; g.beginPath(); g.arc(0, 0, 24, 0, 7); g.fill();
}
function openWheel() {
  const n = WHEEL.length;
  openModal(`<div class="wheelbox"><div class="wheelwrap"><div class="wpointer">▼</div><canvas class="wheel" id="wheel" width="520" height="520" style="transform:rotate(${wheelTurn}deg)"></canvas></div>
    <div class="wside"><h2>🎡 Reward Wheel</h2><p id="wheelMsg" class="wmsg">Spins: <b>${meta.wheel.spins}</b></p>
    <button class="big" id="wSpin" ${meta.wheel.spins ? '' : 'disabled'}>Spin!</button><button data-close id="wClose">Close</button></div></div>`);
  drawWheel($('wheel'));
  $('wClose').onclick = () => { closeModal(); renderFun(); };
  $('wSpin').onclick = () => {
    const r = spinWheel(); if (!r) return;
    $('wSpin').disabled = true; $('wClose').disabled = true;
    // land the middle of slice i under the pointer (top), after several full turns
    const target = 360 - (r.i + 0.5) / n * 360 + (Math.random() - 0.5) * (300 / n);
    wheelTurn += 360 * 5 + ((target - wheelTurn) % 360 + 360) % 360;
    const w = $('wheel'); w.style.transition = 'transform 4s cubic-bezier(.15,.85,.2,1)'; w.style.transform = `rotate(${wheelTurn}deg)`;
    setTimeout(() => {
      if (r.id) peakStat('cosmetics', meta.cos.owned.length);
      $('wheelMsg').innerHTML = r.rare ? `<span class="wrare">✨ RARE! You won <b>${r.text}</b>! ✨</span><br><small>Equip it in Boat style below.</small>`
        : `You won <b>${r.text}</b>!${r.id ? ' <small>(equip it in Boat style)</small>' : ''}<br><small>Spins left: ${meta.wheel.spins}</small>`;
      if (r.rare) document.querySelector('.wheelwrap')?.classList.add('rarewin');
      $('wSpin').disabled = !meta.wheel.spins; $('wClose').disabled = false; updateTopBar();
      const earned = takeEarned(); if (earned.length) setTimeout(() => showEarned(earned), 1200);
    }, 4100);
  };
}

export function showEarned(earned) {
  openModal(`<h2>Looking sharp!</h2>${earned.map(a => `<div class="achl"><div><b>Achievement: ${a.title}</b> <span>${a.desc} +${a.gold || 0} gold</span></div></div>`).join('')}<button class="big" id="mOk">Nice!</button>`);
  $('mOk').onclick = closeModal;
}

// The welcome-back pop-up for the login streak
export function showStreak(r) {
  if (!r) return;
  const days = STREAK_GOLD.map((g, i) => `<div class="day${i < r.dayInWeek ? ' past' : i === r.dayInWeek ? ' now' : ''}${i === 6 ? ' big' : ''}"><b>Day ${i + 1}</b><span>${fmt(g)}</span></div>`).join('');
  openModal(`<h2>&#128293; Day ${r.streak} streak!</h2>
    <p>${r.streak > 1 ? 'You came back! ' : 'Welcome aboard! '}Here's <b>${fmt(r.gold)} gold</b>${r.pack ? ` and a free <b>${r.pack.name}</b>: ${Object.entries(r.got).map(([t, n]) => `${n} ${PARTS[t].name.toLowerCase()}`).join(', ')}` : ''}. Come back tomorrow for more.</p>
    <div class="days">${days}</div>
    <p class="small">Today's ${QUEST_N} daily quests are waiting in the Daily tab.</p>
    <button class="big" id="mOk">Let's go!</button>`);
  $('mOk').onclick = closeModal;
  updateTopBar();
}

