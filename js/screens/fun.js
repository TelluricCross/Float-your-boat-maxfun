// The Max Fun tab: login streak, daily quests, the Daily River, the Endless River, River+, cosmetics and the collection book.
import { THEMES, PARTS, CORE, buildCourse } from '../config.js';
import { $, fmt } from '../util.js';
import { save, maxBlocks } from '../save.js';
import { attached } from '../boat.js';
import { meta, saveMeta, refreshQuests, questDef, questReward, QUEST_BONUS, STREAK_GOLD, dailyThemes, dailyBest, PLUS_MAX, plusMods,
  COSMETICS, buyCos, equipCos, CREATURES, BOSSES, bookCount } from '../meta.js';
import { updateTopBar, openModal, closeModal } from '../ui/shell.js';
import { peakStat, takeEarned } from '../game/narrator.js';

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
    ${Q.list.map(q => { const def = questDef(q.id), f = Math.min(1, q.prog / q.need);
      return `<div class="quest${q.done ? ' done' : ''}"><div class="qt"><b>${def.text(q.need)}</b><span>${q.done ? '&#10003; Done' : price(questReward(q))}</span></div>
        <div class="qbar"><i style="width:${f * 100}%"></i></div><small>${fmt(Math.min(q.prog, q.need))} / ${fmt(q.need)}</small></div>`; }).join('')}
    <p class="qbonus${Q.bonus ? ' done' : ''}">${Q.bonus ? '&#10003; All three done! Bonus collected.' : `Finish all three for a ${fmt(QUEST_BONUS)} gold bonus.`} New quests every day.</p></div>`;
  // daily river
  const C = buildCourse(dailyThemes());
  const daily = `<div class="fcard dailyr"><h2>&#127754; Daily River</h2>
    <p class="small">Today's course is the same for everyone. Race your own ghost from today's best run.</p>
    <div class="course">${C.map((s, i) => `<span class="${THEMES[s.theme]?.treasure ? 'tre' : ''}">${i + 1}. ${save.seen?.[s.theme] ? s.name : i === 0 ? s.name : '???'}</span>`).join('')}</div>
    <p>Today's best: <b>${fmt(dailyBest())} m</b></p>
    <button class="big" id="playDaily">Sail the Daily River</button>
    <div class="msg" id="dailyMsg"></div></div>`;
  // endless river
  const endless = `<div class="fcard endlessr"><h2>&#9854; Endless River</h2>
    <p class="small">Just like a normal run, but it doesn't stop at stage 10: hard stages, bosses and Crazy Stages keep coming until your boat sinks. Plays at your River+ level${meta.plusSel ? ` (now <b>River+${meta.plusSel}</b>)` : ''}. Has its own leaderboard in Ranks.</p>
    <p>Your best: <b>${fmt(Math.round(save.bestEndless || 0))} m</b></p>
    <button class="big" id="playEndless">Sail the Endless River</button>
    <div class="msg" id="endlessMsg"></div></div>`;
  // river+
  const lv = Array.from({ length: PLUS_MAX + 1 }, (_, L) => {
    const open = L <= meta.plus, m = plusMods(L), stars = meta.plusWins[L] || 0;
    return `<button class="plv${meta.plusSel === L ? ' on' : ''}" data-plus="${L}" ${open ? '' : 'disabled'}>
      <b>${L ? 'River+' + L : 'Normal'}</b><span class="stars">${stars ? '&#9733;'.repeat(Math.min(5, stars)) + (stars > 5 ? ' ' + stars : '') : open ? 'no wins yet' : '&#128274; locked'}</span>
      <small>${L ? `+${Math.round((m.haz - 1) * 100)}% hazards &middot; hits +${Math.round((m.dmg - 1) * 100)}% &middot; coins picked up +${Math.round((m.gold - 1) * 100)}%` : 'The river as usual'}</small></button>`;
  }).join('');
  const plus = `<div class="fcard plus"><h2>&#9760; River+ difficulty</h2>
    <p class="small">Finish the river to unlock the next level. Harder hazards, more attackers, bigger rewards. Stars count your wins at each level.</p>
    <div class="plvs">${lv}</div></div>`;
  // cosmetics
  const groups = { trail: 'Wake trails', flag: 'Flags', paint: 'Paint jobs' };
  const style = `<div class="fcard style"><h2>&#127912; Boat style</h2><p class="small">Show off. Cosmetics change how your boat looks, nothing else.</p>
    ${Object.entries(groups).map(([k, title]) => `<h3>${title}</h3><div class="cos">${Object.entries(COSMETICS[k]).map(([id, c]) => {
      const own = meta.cos.owned.includes(id), on = meta.cos[k] === id;
      return `<div class="ci${on ? ' on' : ''}"><span class="sw sw-${k} sw-${id}" style="${c.color ? 'background:' + c.color : ''}"></span><b>${c.name}</b>
        ${own ? `<button class="cb" data-k="${k}" data-id="${id}" data-eq="1">${on ? 'Equipped' : 'Equip'}</button>` : `<button class="cb" data-k="${k}" data-id="${id}" ${save.coins < c.cost ? 'disabled' : ''}>${price(c.cost)}</button>`}</div>`;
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

  $('funbox').innerHTML = `<div class="fgrid">${streak}${quests}${daily}${endless}${plus}</div>${style}${book}`;
  $('playDaily').onclick = () => {
    const set = attached(save.design);
    if (!save.design.some(b => b.t === CORE) || save.design.length > maxBlocks() || !set.size) { $('dailyMsg').textContent = 'Fix your boat in Build first (it needs a ship core and no more than ' + maxBlocks() + ' blocks).'; return; }
    launch({ daily: true });
  };
  $('playEndless').onclick = () => {
    const set = attached(save.design);
    if (!save.design.some(b => b.t === CORE) || save.design.length > maxBlocks() || !set.size) { $('endlessMsg').textContent = 'Fix your boat in Build first (it needs a ship core and no more than ' + maxBlocks() + ' blocks).'; return; }
    launch({ endless: true });
  };
  funDot();
}

export function funDot() { const dot = $('funDot'); if (dot) dot.hidden = meta.quests.list.every(q => q.done); }

export function initFun(startRun) {
  launch = startRun;
  $('funbox').addEventListener('click', e => {
    const p = e.target.closest('[data-plus]');
    if (p && !p.disabled) { meta.plusSel = +p.dataset.plus; saveMeta(); renderFun(); return; }
    if (e.target.closest('#pxOpen')) { openPixelEditor(); return; }
    const b = e.target.closest('.cb');
    if (b && !b.disabled) {
      const { k, id } = b.dataset;
      if (b.dataset.eq) equipCos(k, id);
      else if (buyCos(k, id)) { peakStat('cosmetics', meta.cos.owned.length); updateTopBar(); const earned = takeEarned(); if (earned.length) showEarned(earned); }
      renderFun();
    }
  });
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
    <div class="pxrow"><button class="tb" id="pxFill">Fill all</button><button class="tb" id="pxClear">Clear all</button><button class="big" id="pxDone">Save</button></div></div>`);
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

function showEarned(earned) {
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
    <p class="small">Today's 3 daily quests are waiting in the Max Fun tab.</p>
    <button class="big" id="mOk">Let's go!</button>`);
  $('mOk').onclick = closeModal;
  updateTopBar();
}
