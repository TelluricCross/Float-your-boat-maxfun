// The System AI. During runs it only speaks when you enter a new stage (what to expect) and every
// 20 blocks your boat loses. It still tracks everything else to hand out achievements, and it talks
// at the dock and on the results screen.
// The game calls narrate(event, data) for everything that happens.
//
// Achievements: most are counted from stats (see achievements-more.js). bumpStat adds to a stat,
// peakStat records a highest value. Each stat is kept twice: for this run, and across all runs
// (save.stats). An achievement's scope says which one it checks.
const SPEAK_DURING_RUNS = true;
const LOST_EVERY = 20; // comment after every this many lost blocks
import { LINES, ACHIEVEMENTS } from './lines.js';
import { PARTS, ORDER, CORE } from '../config.js';
import { save, persist, unlocked } from '../save.js';
import { RANDOM_THEMES, THEMES } from '../config.js';
import { $ } from '../util.js';
import { updateTopBar } from '../ui/shell.js';
import { sfx } from '../audio/sound.js';

const STALE = 20;     // a queued line older than this (seconds) is dropped, it's old news
const READ_CPS = 20; // the one-line caption scrolls at an average reading speed: about 20 letters a second (Settings: Caption speed)
const HOLD = 3.5;     // seconds a finished line stays up (plus reading time)
let state = null;
let outside = [];     // achievements earned outside a run (shop), shown by whoever asks

// "Reach this stage" achievement for each theme
const STAGE_ACH = {
  pirate: 'stage2', candy: 'stage3', dragon: 'stage4', space: 'stage5',
  alien: 'hstage1', prehistoric: 'hstage2', viking: 'hstage3', medieval: 'hstage4', modern: 'hstage5',
  football: 'reachfootball', christmas: 'reachchristmas', villain: 'reachvillain', cats: 'reachcats', waterfall: 'reachwaterfall',
  scifi: 'reachscifi', castle: 'reachcastle', otters: 'reachotters', flowers: 'reachflowers', pandas: 'reachpandas',
  haunted: 'reachhaunted', volcano: 'reachvolcano', arctic: 'reacharctic', jungle: 'reachjungle', desert: 'reachdesert',
  sewer: 'reachsewer', neon: 'reachneon', reef: 'reachreef', ducks: 'reachducks', storm: 'reachstorm',
  kraken: 'reachkraken', ninja: 'reachninja', toybox: 'reachtoybox', mushroom: 'reachmushroom', cave: 'reachcave',
  honey: 'reachhoney', clockwork: 'reachclockwork', goldrush: 'reachgoldrush', nile: 'reachnile', digital: 'reachdigital',
  incagold: 'reachincagold', treasury: 'reachtreasury', goldotters: 'reachgoldotters', goldcats: 'reachgoldcats', diamonds: 'reachdiamonds',
};

// Achievements grouped by the stat they watch
const BY_STAT = {};
for (const [id, a] of Object.entries(ACHIEVEMENTS)) if (a.stat) (BY_STAT[a.stat] = BY_STAT[a.stat] || []).push(id);

/* ---------- stats ---------- */
function check(stat) {
  const ids = BY_STAT[stat];
  if (!ids) return;
  const life = save.stats[stat] || 0, run = state?.run[stat] || 0;
  for (const id of ids) {
    if (has(id)) continue;
    const a = ACHIEVEMENTS[id];
    if ((a.scope === 'run' ? run : life) >= a.need) achieve(id);
  }
}
// Max Fun: other modules can listen to stats (daily quests count active block uses this way)
let statHook = null;
export const onStat = fn => { statHook = fn; };
// A line of the System AI's own, outside the usual events (sponsors, bosses)
export function say(text) { if (state && SPEAK_DURING_RUNS && text) state.queue.push({ text, at: performance.now() / 1000 }); }
export function bumpStat(stat, n = 1) {
  statHook?.(stat, n);
  save.stats = save.stats || {};
  save.stats[stat] = (save.stats[stat] || 0) + n;
  if (state) state.run[stat] = (state.run[stat] || 0) + n;
  check(stat);
}
export function peakStat(stat, v) {
  save.stats = save.stats || {};
  if (v > (save.stats[stat] || 0)) save.stats[stat] = v;
  if (state && v > (state.run[stat] || 0)) state.run[stat] = v;
  check(stat);
}
const has = id => (save.achievements || []).includes(id);
export function takeEarned() { const out = outside.map(id => ACHIEVEMENTS[id]); outside = []; return out; }

/* ---------- start / visibility ---------- */
export function startNarrator(boat) {
  const blocks = boat.blocks;
  state = {
    queue: [], current: null, shown: 0, hold: 0, since: 99, recent: [],
    count: { rocks: 0, pirates: 0, coins: 0, lavaTime: 0, barely: 0, lost: 0 }, earned: [], run: {},
    startBlocks: blocks.length, lostAtStage: 0, lostTier: 0, lastLoss: 0, lastDist: 0, spin: 0, lowcore: 0,
    allWood: blocks.every(b => b.t === 'wood' || b.t === CORE),
  };
  // launch checks
  bumpStat('runs');
  const n = blocks.length, kinds = new Set(blocks.map(b => b.t)), count = t => blocks.filter(b => b.t === t).length;
  if (n >= 100) achieve('full100');
  if (n <= 10) achieve('tiny');
  if (kinds.size >= 8) achieve('mixed');
  if (count('titanium') + count('iron') >= 50) achieve('fortress');
  if (count('ward') >= 10) achieve('shieldwall');
  if (count('cannon') >= 6) achieve('jammed');
  if (count('helm') >= 1) achieve('helm');
  const core = blocks.find(b => b.t === CORE);
  if (core) {
    const near = new Set(blocks.map(b => b.c + ',' + b.r));
    const open = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dc, dr]) => !near.has((core.c + dc) + ',' + (core.r + dr))).length;
    if (open >= 4) achieve('exposed');
  }
  if (SPEAK_DURING_RUNS) { $('narr').hidden = false; setNarratorVisible(!save.narratorOff); narrate('start'); }
}

// Show or hide the caption bar (remembered). Achievements still pop up.
// fromUser = the player pressed the button (counts for the Shh / I Missed You achievements).
export function setNarratorVisible(on, fromUser = false) {
  save.narratorOff = !on; persist();
  $('narr')?.classList.toggle('off', !on);
  const b = $('kAI');
  if (b) { b.classList.toggle('off', !on); b.textContent = on ? 'On' : 'Off'; b.setAttribute('aria-pressed', String(on)); }
  if (fromUser) achieve(on ? 'unmuted' : 'muted');
}

export function stopNarrator() { if (state) state.queue = []; if ($('narr')) $('narr').hidden = true; }

// Shuffle-bag: goes through every line in a list before any repeats, remembered between runs
function pickFresh(key, list) {
  if (!list || !list.length) return null;
  save.lineBags = save.lineBags || {};
  let bag = (save.lineBags[key] || []).filter(i => i < list.length);
  if (!bag.length) {
    bag = list.map((_, i) => i);
    for (let i = bag.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; }
  }
  const idx = bag.pop();
  save.lineBags[key] = bag; persist();
  return list[idx];
}

function pick(list) {
  if (!list || !list.length) return null;
  const fresh = list.filter(l => !state.recent.includes(l));
  const line = (fresh.length ? fresh : list)[Math.floor(Math.random() * (fresh.length || list.length))];
  state.recent.push(line); if (state.recent.length > 12) state.recent.shift();
  return line;
}

/* ---------- events ---------- */
// Main entry: something happened in the game
export function narrate(evt, d = {}) {
  if (!state) return;
  const c = state.count;
  // achievements happen even if the AI doesn't speak
  switch (evt) {
    case 'blockLost': {
      const lost = Math.max(c.lost + 1, state.startBlocks - (d.n ?? 0)), k = lost - c.lost; // counts blocks that fell off with it
      c.lost = lost; achieve('firstBlock');
      bumpStat('lost', k); peakStat('lostRun', lost);
      state.lastLoss = state.lastDist;
      break;
    }
    case 'rock': c.rocks++; if (c.rocks >= 10) achieve('rocks10'); bumpStat('rocks'); if (d.planet) achieve('planet'); if (d.wall) bumpStat('wallBlocks'); break;
    case 'robot': achieve('robot'); break;
    case 'shockwave': bumpStat('shockwaves'); break;
    case 'robotLaser': if (d.hit) bumpStat('robotLasers'); break;
    case 'breach': bumpStat('breaches'); break;
    case 'log': bumpStat('logs'); break;
    case 'pirate': {
      const kind = d.kind || 'pirate';
      if (kind === 'pirate') { c.pirates++; achieve('pirate1'); if (c.pirates >= 3) achieve('pirate3'); bumpStat('pirates'); }
      else bumpStat(kind === 'viking' ? 'vikings' : kind === 'ghost' ? 'ghosts' : kind === 'toy' ? 'toyships' : 'bships');
      if (kind === 'battleship' && d.blocks && d.blocks <= 30) achieve('goliath');
      break;
    }
    case 'hullBroken': bumpStat('hullBroken'); break;
    case 'boarded':
      bumpStat('boarders'); peakStat('aboard', d.aboard || 0);
      if (d.shield) achieve('shieldbash');
      break;
    case 'vikingDone': if (!d.broke) achieve('nochop'); break;
    case 'abduct': {
      bumpStat('abducts');
      state.ufoIds = state.ufoIds || new Set(); state.ufoIds.add(d.id);
      if (state.ufoIds.size >= 3) achieve('thirdkind');
      break;
    }
    case 'coin': c.coins = d.n; if (d.n >= 50) achieve('coins50'); peakStat('coinsRun', d.n); bumpStat('coins', d.v || 1); break;
    case 'stage':
      achieve(STAGE_ACH[d.theme]);
      if (d.blocks <= 5) achieve('lastblocks');
      if (state.startBlocks <= 15) achieve('tinystage');
      if (d.index === 1 && state.allWood) achieve('allwood');
      // got all the way through a stage without its hazard getting you
      if (d.prev === 'alien' && !state.run.abducts) achieve('unbothered');
      if (d.prev === 'medieval' && !state.run.boulderHits) achieve('moatwalk');
      // a chill stage, all the way through, without losing a block
      if (THEMES[d.prev]?.chill && c.lost === state.lostAtStage) achieve('chillout');
      state.lostAtStage = c.lost;
      if (['otters', 'flowers', 'pandas', 'ducks'].every(t => save.seen && save.seen[t])) achieve('zen');
      // stage themes ever reached, and tunnels gone through
      peakStat('themes', RANDOM_THEMES.filter(t => save.seen && save.seen[t]).length);
      bumpStat('tunnels');
      break;
    case 'zones':
      if (d.sticky) bumpStat('sticky', d.dt);
      if (d.choc) bumpStat('choc', d.dt);
      if (d.cute) bumpStat('cute', d.dt);
      break;
    case 'lava': c.lavaTime += d.dt || 0; if (c.lavaTime >= 3) achieve('toasty'); bumpStat('lavaTime', d.dt || 0); break;
    case 'hole': if (d.survived) { achieve('spaghetti'); bumpStat('holes'); } break;
    case 'fireball': bumpStat('fireballs'); break;
    // stage monsters
    case 'drop': if (!d.broke) achieve('dropsafe'); break;
    case 'ufoEscape': bumpStat('escapes'); break;
    case 'ufoFizzle': achieve('fizzle'); break;
    case 'bite':
      bumpStat('bitten'); if (d.bone) achieve('bonebite');
      if (d.blocks <= 15) achieve('biggerboat');
      if (d.broke >= 3) achieve('jaws');
      break;
    case 'mosasaur': bumpStat('mosas'); if (d.clean) achieve('reptilerammer'); break;
    case 'boulder':
      if (d.hit) bumpStat('boulderHits'); else bumpStat('boulderMiss');
      if (d.roof) achieve('roofsave');
      if (d.broke >= 3) achieve('pulverized');
      break;
    // newer stages
    case 'football': bumpStat('footballs'); break;
    case 'present': if (d.hit) bumpStat('presentHits'); else bumpStat('presentCoins'); break;
    case 'missile': if (d.hit) bumpStat('missileHits'); if (d.rock) achieve('guidancefail'); if (!d.hit && d.jammed) achieve('jammedmissile'); break;
    case 'laser': if (d.hit) bumpStat('laserHits'); break;
    case 'kitty': achieve('kitty'); break;
    case 'waterfall': bumpStat('falls'); if (d.onRock === 0) achieve('cleanfall'); if (d.broke >= 5) achieve('wipeout'); break;
    case 'shell': if (d.hit) bumpStat('shellHits'); if (d.roof) achieve('roofsave'); break;
  }

  if (!SPEAK_DURING_RUNS) return;
  // Only two things get a comment during a run
  let text = null;
  if (evt === 'start') text = pickFresh('stage.river', LINES.stage.river);
  else if (evt === 'stage') text = pickFresh('stage.' + d.theme, LINES.stage[d.theme]);
  else if (evt === 'blockLost' && Math.floor(c.lost / LOST_EVERY) > state.lostTier) {
    state.lostTier = Math.floor(c.lost / LOST_EVERY);       // 20, 40, 60, 80...
    const tier = Math.min(LINES.lost.length - 1, state.lostTier - 1);
    text = pickFresh('lost.' + tier, LINES.lost[tier]);
  }
  if (text) state.queue = [{ text, prio: 5, at: performance.now() / 1000 }];
}

function achieve(id) {
  const a = ACHIEVEMENTS[id];
  if (!a || has(id)) return;
  save.achievements = [...(save.achievements || []), id];
  save.achievedAt = { ...(save.achievedAt || {}), [id]: Date.now() };
  save.coins += a.gold || 0;
  persist(); updateTopBar();
  const inRun = state && !$('v-play').hidden;
  if (inRun) { state.earned.push(id); showAchievement(a); } else outside.push(id);
  peakStat('held', save.coins);
  peakStat('achCount', save.achievements.length);
}

function showAchievement(a) {
  sfx.achievement();
  const el = $('ach');
  el.innerHTML = `<b>Achievement!</b><span class="at">${a.title}</span><span class="ag">+${a.gold || 0} gold</span><span class="ad">Plus ${a.reward}.</span>`;
  el.hidden = false; el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop');
  clearTimeout(showAchievement.t);
  showAchievement.t = setTimeout(() => (el.hidden = true), 4500);
}

/* ---------- every frame ---------- */
export function tickNarrator(dt, run) {
  if (!state) return;
  if (run && !run.over) {
    const boat = run.boat, n = boat.blocks.length;
    // "Barely Afloat": 3 blocks or fewer for 10 seconds
    if (n && n <= 3) { state.count.barely += dt; if (state.count.barely >= 10) achieve('barely'); }
    // distance, total metres, distance without losing a block
    if (run.dist > state.lastDist) { bumpStat('metres', run.dist - state.lastDist); state.lastDist = run.dist; }
    if (state.lastDist - (state.peakDistSeen || 0) >= 25 || !state.peakDistSeen) {
      state.peakDistSeen = state.lastDist;
      peakStat('dist', run.dist);
      peakStat('clean', run.dist - state.lastLoss);
    }
    if (n && !boat.lift) {
      peakStat('speed', Math.hypot(boat.vx, boat.vy) / 8);
      state.spin += Math.abs(boat.w) * dt / (Math.PI * 2);
      if (state.spin >= 1) { bumpStat('spin', Math.floor(state.spin)); state.spin -= Math.floor(state.spin); }
    }
    const core = boat.core();
    if (core && core.hp / core.max < 0.4) bumpStat('lowcore', dt);
  }

  if (!SPEAK_DURING_RUNS) return;
  // typewriter caption bar (or, on the new run screen, a scrolling one-line ticker)
  const box = $('ntext');
  if (state.current && document.body.dataset.hud) {
    // new run screen: one line that scrolls slowly from right to left (it stays up until it has scrolled past)
    const t = state.current.text;
    if (!state.current.tick) {
      state.current.tick = true; box.textContent = '';
      const sp = document.createElement('span'); sp.className = 'mq'; sp.textContent = t; box.appendChild(sp);
      const textW = Math.max(1, sp.offsetWidth - box.clientWidth), pxps = (save.captionSpeed || READ_CPS) * textW / Math.max(1, t.length); // letters a second -> pixels a second
      const dur = Math.max(4, sp.offsetWidth / pxps); sp.style.animationDuration = dur + 's'; state.hold = dur + 0.3; state.shown = t.length;
    } else if ((state.hold -= dt) <= 0) state.current = null;
  } else if (state.current) {
    const t = state.current.text;
    if (state.shown < t.length) {
      state.shown = Math.min(t.length, state.shown + dt * 55);
      box.textContent = t.slice(0, Math.floor(state.shown));
    } else if ((state.hold -= dt) <= 0) {
      state.current = null;
    }
  } else if (state.queue.length) {
    const next = state.queue.shift();
    if (performance.now() / 1000 - next.at <= STALE) {
      state.current = next; state.shown = 0; state.since = 0;
      state.hold = HOLD + next.text.length / 30;
    }
  }
  state.since += dt;
  $('narr').classList.toggle('dim', !state.current);
}

/* ---------- end of run ---------- */
// A closing line for the results screen, plus achievements earned this run
export function narratorWrapUp(kind, newBest, dist) {
  if (!state) return { line: '', earned: [] };
  if (kind === 'core' && dist < 300) achieve('speedrun');
  if (kind === 'stuck') achieve('stuck');
  if (kind === 'quit' && dist < 100) achieve('ragequit');
  if (kind === 'win') {
    achieve('treasure');
    peakStat('treasures', save.treasures || 0);
  }
  peakStat('dist', dist);
  if (ORDER.filter(t => !PARTS[t].active).every(unlocked)) achieve('allparts');
  if (ORDER.filter(t => PARTS[t].active).every(t => (save.inv[t] || 0) > 0)) achieve('allstageparts');
  const lines = [pick(LINES.end[kind])];
  if (newBest) lines.push(pick(LINES.newBest));
  return { line: lines.join(' '), earned: state.earned.map(id => ACHIEVEMENTS[id]) };
}

export const dockLine = () => {
  const l = LINES.dock;
  return l[Math.floor(Math.random() * l.length)];
};
