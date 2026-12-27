// 🎓 The first-sail tutorial: a new player builds and sails with a hand to hold (4 short steps here, then game/coach.js
// takes over on the river). It runs once, by itself; Settings and ❓ Help can play it again.
// ❓ Help: a list of topics, each one a short tour of a screen. Tours never open by themselves: when an update adds a page,
// a dot on ❓ Help says so.
import { showScreen, currentScreen, openModal, closeModal } from './shell.js';
import { save, maxBlocks, remaining, gridW, gridH } from '../save.js';
import { openBuilder, closeBuilder, usesFullBuilder, squareRect, pickTool } from '../screens/build.js';
import { coachNext } from '../game/coach.js';
import { harborWaiting, harborReady, lookMode, easyBuy, pickKit, harborRect } from '../screens/dock.js';
import { seen, markSeen, FIRST } from './seen.js';

const OLD = 'fyb-max-fun-tutorial-v1'; // (the first tour ever, before pages were tracked)
const hadOld = () => { try { return !!localStorage.getItem(OLD); } catch { return true; } };
export const isNewPlayer = () => { const s = seen(); return !s.has('intro50') && !s.has(FIRST) && !save.best && !hadOld(); };

const CONTROLS = `<div class="tut-mock">
  <div class="tm-stick"><i></i><b>Steer</b></div>
  <div class="tm-boat">⛵</div>
  <div class="tm-acts"><i>💥</i><i>🚀</i><b>Active blocks</b></div>
  <div class="tm-btns"><i>❚❚</i><i>End run</i><b>Pause (📷 photo inside)</b></div></div>`;

const CORE_HTML = '<p class="tut-core"><span><span class="tgrid"><i class="tc w"></i><i class="tc w"></i><i class="tc w"></i><i class="tc w"></i><i class="tc c">♥</i><i class="tc w"></i><i class="tc w"></i><i class="tc w"></i><i class="tc w"></i></span><b>Safe</b></span><span><span class="tgrid"><i class="tc w"></i><i class="tc w"></i><i class="tc w"></i><i class="tc w"></i><i class="tc c">♥</i><i class="tc e"></i><i class="tc w"></i><i class="tc w"></i><i class="tc w"></i></span><b>Exposed</b></span></p>';
const STEER_HTML = '<p class="tut-side"><button class="tb tut-steer" data-side="left">◀ Left</button> <button class="tb tut-steer" data-side="right">Right ▶</button></p>';
// The Help topics, one tour per screen. A page with `added` (a version) puts a dot on ❓ Help until it's been seen.
// builder: the page is about the full-screen builder (phones), so it opens it. phone: only on phones.
const TOURS = {
  build: [
    { target: '#bc', title: 'Your boat', text: 'Your boat, seen from above (the front faces right). The glowing piece is the <b>ship core</b>: if it breaks, the run is over. Tap a square to place a block. To fill a line, hold still for a moment, then drag.', builder: true },
    { id: 'build-full103', added: '10.3', phone: true, builder: true, target: '#bc', title: '📱 Bigger builder', text: 'Building now fills the whole screen. <b>Pinch</b> to zoom and <b>swipe</b> to move around. The parts are on the side, <b>Stats</b> opens your numbers, and <b>Done</b> takes you back.' },
    { target: '#pal', title: 'Your blocks', text: 'Pick a block here, then tap the grid. Blocks are <b>never used up</b>: the number is how many you can place. <b>✨ Shiny</b> blocks are rare, tougher versions. <b>Active</b> blocks get a button during a run and need an active slot.', builder: true },
    { title: '🛡️ Protect your core', text: 'Obstacles hit the blocks on the outside; the ones inside only feel 25% splash. Your core takes <b>no damage at all</b> while it has a block on all <b>4 sides</b>. Put tough blocks (iron, steel) at the front.', html: CORE_HTML },
    { target: '#stats', title: 'Boat stats', text: 'Health, weight and more. Metal is tough but heavy (slower); wood is weak but floats. The <b>🌴 Chill</b> and <b>💰 Treasure</b> rows show how much your map-upgrade blocks boost those stages.' },
    { id: 'build-synth7', added: '7.0', news: true, target: '#subtabs [data-sub="synth"]', title: '⚗️ New: Block Synthesizing!', text: 'Combine two blocks into a brand-new one: a <b>base</b> block plus a <b>trait</b> block. There are thousands to discover, and sometimes a rare third block joins in. Tap <b>⚗️ Synth</b> to try it.' },
    { id: 'build-pets6', added: '6.0', target: '.bpets', title: '🐾 Your 2 pet spots', text: 'Your <b>pet</b> joins every run except the Fishing River; your <b>fishing buddy</b> joins only the Fishing River. Tap a spot to change it.' },
    { id: 'build-idle10', added: '10.0', target: '#bc', title: '🌅 Watch your boat sail', text: 'Leave this screen alone for <b>10 seconds</b> and the menus fade away, so you can watch your boat go by with its paint, flag, wake, trophy and pet. Tap anywhere to bring them back.' },
    { id: 'build-view101', added: '10.1', target: '#tView', title: '🌅 Pick a view', text: 'Tap here to choose where your boat sails behind this screen: the river, or <b>any chill stage</b>, from Otter Lagoon to the neon city of Thanks Beta Testers! Can\'t decide? Tap <b>🎲 Surprise me</b>.' },
    { target: '#bps', title: 'Blueprints', text: 'Save up to 5 boat designs and load them back any time.' },
    { target: '[data-sndpanel]', title: '🎮 Stick on the left or right?', text: 'Pick the side for the steering stick. (You can change it later in ⚙ Settings, which also has the patch notes.)', html: STEER_HTML },
  ],
  launch: [
    { target: '.diffc', title: '⚙ River difficulty', text: 'Tap a level to <b>choose</b> it (it doesn\'t launch). Every launch plays at it: the River, the World map, the weekly event, Daily, Endless and Build-as-You-Go (fishing is always Normal). Win the River at a level to unlock the next <b>River+</b>: more stages, tougher hazards, bigger rewards.' },
    { target: '.riverl', title: '⛵ River', text: '<b>Normal</b>: 10 random stages to the treasure. Stages 4 and 7 are <b>HARD</b>; stages 5 and 10 have a <b>boss</b>. Each River+ adds a stage. Tap <b>Sail the river</b> to launch.' },
    { id: 'launch-cons', added: '7.1', target: '.consl', title: '🎒 Bring consumables', text: 'Pick up to <b>3 one-run boosts</b> here before you sail. They\'re used up when the run starts, but only the ones that work in that mode (the Chum Bucket only on the Fishing River). Buy them in the 🛒 Shop or win them on the Reward Wheel. Runs with consumables don\'t count on the Endless leaderboards.' },
    { id: 'launch-diff', added: '6.1', news: true, target: '.diffc', title: '⚙ Difficulty is now a choice', text: 'Tapping a difficulty now just <b>selects</b> it, and it applies to every launch (fishing is always Normal). Use the new <b>Sail the river</b> button to launch the regular river.' },
    { id: 'launch-cards82', added: '8.2', news: true, target: '.riverl', title: '🃏 New: upgrade cards!', text: 'At the end of each stage, pick an upgrade for the next stage. Look for <b>★ Rare</b> cards (borrow an active block, or turn the next stage into a chill stage) and the <b>◆ Uncommon</b> Spare Part (a free block for the whole run). <b>Reroll</b> and <b>Double Pick</b> give you more choice.' },
    { id: 'launch-runui82', added: '8.2', news: true, title: '🖥️ New run screen', text: 'Buttons moved to the bottom so you can see the river. <b>Pause</b> has <b>📷 Take a photo</b> and <b>⚙ Settings</b>. If you brought an Auto Clicker, the <b>🤖 Auto</b> button turns it on or off.' },
    { id: 'launch-capn82', added: '8.2', news: true, target: '[data-sndpanel]', title: '💬 Caption speed', text: 'In <b>⚙ Settings</b>, make the System AI\'s scrolling text faster or slower.' },
    { id: 'launch-river83', added: '9.0', news: true, target: '.riverl', title: '🛹 New things on the river!', text: 'Aim for these: <b>ramps</b> (nothing can touch you in the air), <b>hoops</b> (all 6 in a chain pay a bonus) and <b>doorways</b> (a shortcut down the river).<br>Watch out for <b>mines</b> (they set each other off), <b>gates</b> and <b>beams</b> that open and close, <b>geysers</b> that bubble before they blow, and <b>searchlights</b> (stay in the dark).' },
    { id: 'launch-lairs83', added: '9.0', news: true, target: '.riverl', title: '👹 Boss lairs', text: 'Many boss stages are now a <b>boss\'s own lair</b>, and there are <b>12 bosses</b> to meet. Each has a special move: when a line or circle lights up on the water, get out of it. Destroy a boss\'s helpers to bring it down.' },
    { id: 'launch-event10', added: '10.0', target: '.eventc', title: '📅 Weekly event', text: 'A new twist every Monday, like five bosses in one run or gnomes on every stage. Clear <b>5, 12 and 25 stages</b> in it for prizes. The last one is a cosmetic you can only get from that event.' },
    { id: 'launch-map10', added: '10.0', target: '.mapc', title: '🗺️ World map', text: 'Every stage belongs to one of <b>12 regions</b>, each with its own boss. Pick a region and sail the stages you haven\'t beaten, with prizes along the way.' },
    { target: '.dailyr', title: '🌊 Daily River', text: 'The same course for everyone today, with its own leaderboard. Reach the end, or beat its bosses, to earn <b>Reward Wheel</b> spins.' },
    { id: 'launch-race10', added: '10.0', target: '#pickRival', title: '👻 Race other players', text: 'Tap here to race another player\'s <b>ghost</b>: their best run on today\'s river, in their own boat. Beat it for <b>500 gold</b> (up to 3 players a day). Tap ⭐ to keep friends at the top. Your own best run goes up for others to race once you\'ve picked a name in <b>🏆 Ranks</b>.' },
    { target: '.endlessr', title: '♾ Endless River', text: 'Like a normal run that never ends: hard stages, bosses and Crazy Stages keep coming until your boat sinks.' },
    { target: '.buildr', title: '🧱 Build-as-You-Go', text: 'Start with <b>just your core</b> and grab floating blocks as you go: they snap on where they touch. Better blocks float by the further you get, and it never ends.' },
    { id: 'launch-fish6', added: '6.0', target: '.fishl', title: '🎣 Fishing River', text: 'Catch fish instead of coins, 2 runs a day. Fill fish orders on the Harbor Board for <b>Pearls</b>, then spend them on Tackle Boxes or swap them for gold. It all lives in the <b>Fishing</b> tab.' },
    { title: '🎮 Sailing', html: CONTROLS, text: 'Your boat drifts with the current. <b>Steer</b> with the stick (or arrow keys) if you have a ship\'s wheel or Auto Steer. <b>Active blocks</b> get round buttons. Collect coins, smash obstacles for combos, and pick an upgrade card at the end of each stage (★ rare and ◆ uncommon cards turn up now and then).' },
  ],
  fun: [
    { target: '.fcard.streak', title: '🔥 Login streak', text: 'Play every day for more gold. Day 7 also gives a free block pack.' },
    { target: '.fcard.quests', title: '📜 Daily quests', text: 'Five new quests every day, and any river will do. Finish all five for <b>10,000 gold</b>.' },
    { target: '.fcard.wheelc', title: '🎡 Reward Wheel', text: 'Spin it with spins earned on the <b>Daily River</b> (reach the end, and beat its bosses). Mostly gold, sometimes a cosmetic, and rarely a ✨ <b>glowing</b> cosmetic you can\'t get anywhere else.' },
    { target: '.fcard.style', title: '🎨 Boat style', text: 'Wake trails, flags, paint jobs and boss trophies. Tap any picture to <b>try it on your boat</b>. <b>Custom paint</b> opens a pixel editor so you can colour every block yourself. ✨ Glowing items come from the Reward Wheel, and some only from weekly events.' },
    { id: 'fun-trophy10', added: '10.0', target: '.cosb[data-pk="trophy"]', at: 'center', title: '🏆 Boss trophies', text: 'Beat a boss to win its <b>trophy</b>, a figurehead for the front of your boat. Beat the same boss <b>10 times</b> and its mount turns gold. Bosses you beat before count too.' },
    { target: '.fcard.bookc', title: '📖 Collection book', text: 'Every creature, boss and stage you\'ve met.' },
  ],
  synth: [
    { target: '.synm', title: '⚗️ The Synthesizer', text: 'Put a <b>base</b> block in the first slot: it sets the shape, look and main stats. Put a <b>trait</b> block in the second: it adds its special power (bouncy rubber, thorns, wards, frost, undying...). <b>Both blocks are used up</b> and you get a brand-new block.' },
    { target: '.synm', title: '⏳ It takes time', text: 'Synthesizing takes a few minutes to a couple of hours (tougher blocks take longer). You can leave: a dot on the <b>Build</b> tab shows when it\'s ready. In a hurry? Finish it now with <b>🐚 Pearls</b>.' },
    { target: '.synm', title: '✨ Rare finds', text: 'Sometimes a <b>random third block joins in</b>, giving a rare block with two traits. The same block twice makes a <b>Reinforced</b> block. Shiny blocks make shiny results.' },
    { target: '.syncodex', title: '📖 Synth Codex', text: 'Every block you discover goes here. There are <b>thousands</b> of Gen I blocks to find. A synthesized block can go back in as the base for <b>Gen II</b> and <b>Gen III</b> (up to 3 traits).' },
  ],
  fishing: [
    { target: '.fishsail', title: '🎣 The Fishing River', text: '10 stages of fishing waters. <b>Fish swim where coins would be</b>: sail into them to catch them. Rarer fish glow brighter, and the <b>Golden Koi</b> is very rare. No gold here: your pay is fish. <b>Steering is recommended</b> (a Ship\'s Wheel or Auto Steer) so you can chase fish. You get <b>2 runs a day</b> (bonus runs come from the Reward Wheel and Tackle Boxes). Breakable docks and marinas reach out from the banks.' },
    { target: '.fishhold', title: '🧊 Fish Hold', text: 'Every fish you catch lands here. It\'s <b>cleared every Sunday at midnight</b>: leftovers sell for scraps, but a Golden Koi is kept. So fill orders through the week!' },
    { target: '.harbor', title: '⚓ Harbor Board', text: 'Townsfolk post fish orders: fill one to earn <b>🐚 Pearls</b>. New orders turn up every 3 hours and you can swap one a day. Fish that lots of people just turned in pay less for a few days. The ⭐ <b>legendary order</b> pays big and comes back on Mondays and Thursdays. Fill orders to rise from Deckhand to Harbor Master.' },
    { target: '.pearls', title: '🐚 Pearls and Tackle Boxes', text: 'Swap Pearls for gold (1 🐚 = 100 gold), or open <b>Tackle Boxes</b>: gold, fishing cosmetics (some glow), Reward Wheel spins, bonus runs, Phantom Vault blocks and fish pets.' },
    { target: '.fishpet', title: '🐠 Fishing buddy', text: '<b>Fish pets only join the Fishing River</b>, and your regular pet joins every other run: you can have one of each equipped. Fish pets make rarer fish a little more common.' },
  ],
  shop: [
    { target: '.blockpack', title: 'Block packs', text: 'Packs are the <b>only</b> way to get new blocks. Better packs open as you reach further stages; the <b>Phantom Vault</b> needs River+3 and holds the rarest blocks. Every block has a small chance to come out ✨ shiny.' },
    { id: 'shop-cons', added: '7.1', target: '#consHead', title: '🎒 Consumables', text: 'One-run boosts: an <b>Auto Clicker</b> that fires your active blocks for you, <b>Auto Pilot</b>, <b>Hull Polish</b> (25% less damage), <b>Ram Grease</b>, an <b>Extra Crew</b> cannon, a <b>Life Ring</b>, a <b>Pit Stop</b> repair, a <b>Treasure Map</b> and a <b>Chum Bucket</b> for fishing. Each has a daily limit. The <b>💰 Lucky Doubloon</b> (double coins) only comes from the Reward Wheel.' },
    { target: '.petboxcard', title: 'Mystery Pet Box', text: 'A random pet that swims ahead, bonks obstacles and has its own trick. Never the same one twice.' },
    { target: '.pack.slot', title: 'Upgrades', text: '<b>Active slots</b> let you use more kinds of active block at once. A <b>bigger boat</b> raises your block limit (needs River+1, then River+2).' },
    { target: '.pack.special', title: '🤖 Auto Steer', text: 'Blocks that steer around danger for you. The Advanced one also chases coins and boss minions (needs River+3).' },
  ],
  pets: [
    { target: '.petnow', title: '🐾 Your pet', text: 'Pick which pet comes along. Pets smash obstacles and pester attackers, can\'t be hurt, and never get in your way. Win more from the Mystery Pet Box.' },
    { id: 'pets-trick10', added: '10.0', target: '.pettrick', title: '✨ Every pet has a trick', text: 'Dragons breathe fire, otters fetch coins, penguins freeze attackers... Your pet does its trick <b>by itself</b> whenever it\'s charged: watch the little bar under it. The picture in a card\'s corner shows that pet\'s trick.' },
    { id: 'pets-level10', added: '10.0', target: '.petlv', title: '⬆️ Pets level up', text: 'Take a pet along and it learns from every run: the further you sail and the more bosses you beat, the more <b>XP</b>. Each level, up to <b>10</b>, makes its trick stronger and faster. A level 10 pet glows.' },
  ],
  map: [
    { target: '.wmap', title: '🗺️ The World map', text: '12 regions, each ruled by a boss. The bar shows how much of a region you\'ve beaten. Beating a stage on <b>any</b> river counts, even from before the map.' },
    { target: '.isle[data-r="jungle"]', title: '⛵ Set sail for a region', text: 'Tap a region to see its boss and prizes, then sail there. You get the stages you <b>haven\'t beaten first</b>. It pays like any river, but isn\'t on the leaderboards.' },
    { target: '.mapall', title: '🎁 Prizes', text: 'Each region pays gold at <b>25, 50, 75 and 100%</b>. A 🎁 on the map means a prize is waiting: tap the region to collect it.' },
  ],
  parts: [{ target: '#plist', title: '📦 Parts', text: 'Every block in the game with its stats, what it\'s good and bad at, and which pack it comes from.' }],
  ach: [{ target: '#achlist', title: '🏅 Achievements', text: 'Silly goals with gold rewards. Some are secret until you get them.' }],
  photos: [{ target: '#photobox', title: '📷 Photos', text: 'Pause a run and tap <b>📷 Take a photo</b> to snapshot the river. The best moments (like a boss going down) are saved too. Save or share them from here.' }],
  ranks: [{ target: '#rankbox', title: '🏆 Ranks', text: 'Leaderboards for the Daily River, this week, all time, most gold, the Endless River and Build-as-You-Go. Filter by River+ level, and change your name here. On the Daily River board you can <b>👻 race</b> the other players.' }],
};

/* ---------- the first-sail tutorial: building ---------- */
const at = t => save.design.find(b => b.t === t);
// the empty square to fill: touching the boat, towards the front, near the middle
function freeSquare() {
  const D = save.design, has = (c, r) => D.some(b => b.c === c && b.r === r); let best = null;
  for (const b of D) for (const [dc, dr] of [[1, 0], [0, 1], [0, -1], [-1, 0]]) { const c = b.c + dc, r = b.r + dr; if (c < 0 || r < 0 || c >= gridW() || r >= gridH() || has(c, r)) continue; const v = c - Math.abs(r - (gridH() - 1) / 2) * 0.6 + D.filter(q => Math.abs(q.c - c) + Math.abs(q.r - r) === 1).length * 3; if (!best || v > best.v) best = { c, r, v }; }
  return best;
}
function firstSteps() {
  const core = at('core'), helm = at('helm'), sq = freeSquare(), canAdd = sq && remaining('wood') > 0 && save.design.length < maxBlocks();
  const box = b => () => squareRect(b.c, b.r);
  return [
    ...(core ? [{ rect: box(core), title: 'This is your core', text: 'Keep it safe! If it breaks, your run is over. The blocks around it take the hits.' }] : []),
    helm ? { rect: box(helm), title: 'This is your ship\'s wheel', text: 'It lets you steer. If you lose it, you can only drift.' }
      : { target: usesFullBuilder() ? '#pal' : '#pal .pb[data-t="helm"]', title: 'Want to steer?', text: 'Put a <b>ship\'s wheel</b> from your parts on your boat. Without one you can only drift.' },
    ...(canAdd ? [{ rect: box(sq), act: 'place', title: 'Add a block', text: 'Wood is already picked. <b>Tap the bright square</b> to put it on your boat.' }] : []),
    { target: usesFullBuilder() ? '#tGo' : '#launch', act: 'launch', title: 'You\'ve built a boat!', text: 'More blocks come from the Shop later. For now, tap <b>Launch</b> to hit the river.' },
  ];
}
export function startTutorial() {
  stop(); if (currentScreen() !== 'build') showScreen('build');
  pickTool('wood'); openBuilder(); begin(firstSteps(), FIRST);
}

/* ---------- the harbor tutorial: the first time you open the Fishing tab (and from ❓ Help) ---------- */
const HARBOR = 'harbor103'; let buy = null;
function harborSteps() {
  return [
    ...(harborWaiting() ? [{ target: '.dkhaul', act: 'haul', title: 'Welcome to your harbor!', text: 'Your net and crab pot have been catching fish on their own. Tap <b>Haul in</b> to see what you got.' }] : []),
    { target: '[data-a="build"]', act: 'build', title: 'Now add to it', text: 'More gear catches more fish. Tap <b>Build</b>.', wait: harborReady },
    { rect: () => harborRect(buy.c, buy.r), act: 'place', title: () => ({ net: 'Add a net', pot: 'Add a crab pot', plank: 'Make your dock longer' })[buy.k], text: 'Tap the <b>bright square</b> to put it there. Gear has to touch your dock.', before: () => { buy = easyBuy(); if (buy) pickKit(buy.k); return !!buy; } },
    { title: 'That\'s it!', text: 'Your gear keeps fishing while the game is closed, and fills up in about 6 hours. Check in a few times a day: there are new orders daily, fish on the move, and things floating by to tap. New stuff opens as your harbor levels up.', before: () => { lookMode(); return true; }, wait: harborReady },
  ];
}
function startHarbor() { if (currentScreen() !== 'dock') showScreen('dock'); lookMode(); begin(harborSteps(), HARBOR); }
addEventListener('screenshow', e => { if (e.detail === 'dock') setTimeout(() => { if (currentScreen() === 'dock' && !el && !seen().has(HARBOR)) startHarbor(); }, 500); else if (el && tourKey === HARBOR) stop(); });
addEventListener('harboract', e => { if (el && list[i].act === e.detail) go(1); });

/* ---------- the spotlight and its cards ---------- */
let i = 0, el = null, onKey = null, list = [], tourKey = '';
const isFirst = () => tourKey === FIRST, handsOn = () => isFirst() || tourKey === HARBOR;
function begin(steps, key) {
  stop(); i = 0; list = steps; tourKey = key;
  el = document.createElement('div'); el.className = 'tut' + (handsOn() ? ' first' : ''); el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'How to play');
  el.innerHTML = '<div class="tut-block"></div><div class="tut-hole"></div><div class="tut-card"></div>';
  document.body.appendChild(el);
  onKey = e => { if (e.key === 'Escape') finish(); else if (list[i].act) return; else if (e.key === 'ArrowRight' || e.key === 'Enter') { e.preventDefault(); go(1); } else if (e.key === 'ArrowLeft') go(-1); };
  addEventListener('keydown', onKey, true);
  addEventListener('resize', replace);
  show();
}
const replace = () => { place(); setTimeout(place, 250); };
function stop() { if (el) el.remove(); el = null; if (onKey) removeEventListener('keydown', onKey, true); removeEventListener('resize', replace); onKey = null; }
function finish() {
  const key = tourKey;
  if (key === FIRST) { firstDone(); closeBuilder(); } else { markSeen([key, ...list.filter(s => s.id).map(s => s.id)]); closeBuilder(); }
  stop(); helpDot();
}
// a new player starts with nothing marked as new: the dot is for things added later
const firstDone = () => markSeen([FIRST, ...allPages().map(s => s.id)]);
function go(d) { const n = i + d; if (n < 0) return; if (n >= list.length) return finish(); i = n; show(); }
// the two steps you do yourself
addEventListener('boatchange', () => { if (el && list[i].act === 'place') { go(1); } });
document.addEventListener('click', e => { if (el && list[i].act === 'launch' && e.target.closest('#tGo,#launch')) coachNext(); }, true); // (before the button's own click: this run is the tutorial's)
addEventListener('screenshow', e => { if (el && e.detail === 'play') stop(); });
addEventListener('coachdone', () => { firstDone(); helpDot(); });

function show() {
  const s = list[i], card = el.querySelector('.tut-card');
  if (s.wait && !s.wait()) { el.style.display = 'none'; const me = el; setTimeout(() => { if (el === me && list[i] === s) show(); }, 200); return; } // (a pop-up or the haul is still going: step aside until it's done)
  if (s.before && !s.before()) return go(1); // (nothing to do here: on to the next one)
  el.style.display = '';
  if (!isFirst()) { if (s.builder) openBuilder(); else closeBuilder(); }
  card.innerHTML = `<div class="tut-top"><span class="tut-n">${list.length > 1 ? `${i + 1} / ${list.length}` : ''}</span><button class="tut-skip">${list.length > 1 ? 'Skip' : 'Close'}</button></div>
    <h3>${typeof s.title === 'function' ? s.title() : s.title}</h3><p>${s.text}</p>${s.html || ''}
    ${s.act ? '' : `<div class="tut-nav">${i && tourKey !== HARBOR ? '<button class="tb tut-back">&larr; Back</button>' : '<span></span>'}<button class="tb tut-next">${i === list.length - 1 ? 'Got it!' : 'Next &rarr;'}</button></div>`}`;
  card.querySelector('.tut-skip').onclick = finish;
  const nx = card.querySelector('.tut-next'); if (nx) nx.onclick = () => go(1);
  const b = card.querySelector('.tut-back'); if (b) b.onclick = () => go(-1);
  for (const sb of card.querySelectorAll('.tut-steer')) {
    const cur = () => { try { return localStorage.getItem('fyb-max-fun-steer-v1') === 'right' ? 'right' : 'left'; } catch { return 'left'; } };
    sb.classList.toggle('on', sb.dataset.side === cur());
    sb.onclick = () => { try { localStorage.setItem('fyb-max-fun-steer-v1', sb.dataset.side); } catch {} dispatchEvent(new Event('steerchange')); for (const o of card.querySelectorAll('.tut-steer')) o.classList.toggle('on', o === sb); };
  }
  el.querySelector('.tut-hole').style.opacity = 0; el.classList.toggle('do', !!s.act);
  setTimeout(place, 140); setTimeout(place, 420); // let the screen draw first (and any zoom settle)
}

function place() {
  if (!el) return;
  const s = list[i], card = el.querySelector('.tut-card'), hole = el.querySelector('.tut-hole'), block = el.querySelector('.tut-block');
  const W = innerWidth, H = innerHeight, t = s.target && document.querySelector(s.target);
  card.style.left = card.style.top = ''; card.classList.remove('side'); block.style.clipPath = '';
  if (!s.rect && (!t || !t.offsetParent && getComputedStyle(t).position !== 'fixed')) { hole.style.opacity = 0; el.classList.add('dim'); center(card); return; }
  el.classList.remove('dim');
  if (t) t.scrollIntoView({ block: s.at || 'nearest', inline: 'nearest' }); else if (!usesFullBuilder()) document.getElementById('bc').scrollIntoView({ block: 'nearest' });
  const r = s.rect ? s.rect() : t.getBoundingClientRect(), pad = s.rect ? 3 : 6;
  const x = Math.max(4, r.left - pad), y = Math.max(4, r.top - pad), w = Math.min(W - x - 4, r.width + pad * 2), h = Math.min(H - y - 4, r.height + pad * 2);
  Object.assign(hole.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px', opacity: 1 });
  if (s.act) block.style.clipPath = `path(evenodd,"M0 0H${W}V${H}H0ZM${x} ${y}h${w}v${h}h${-w}Z")`; // (taps go through the bright part only)
  const cw = Math.min(380, W - 24); card.style.width = cw + 'px';
  const ch = card.offsetHeight;
  // below, above, then whichever side has more room, else centred
  let cx = Math.min(Math.max(12, x + w / 2 - cw / 2), W - cw - 12), cy;
  if (y + h + 12 + ch < H) cy = y + h + 12;
  else if (y - 12 - ch > 0) cy = y - 12 - ch;
  else {
    // no room above or below: sit beside it, shrinking the card to fit the wider side (it may cover a little)
    const left = x, right = W - (x + w), room = Math.max(left, right) - 20;
    if (room >= 230) {
      const sw = Math.min(380, room); card.style.width = sw + 'px';
      cx = right >= left ? Math.min(x + w + 10, W - sw - 6) : Math.max(6, x - sw - 10);
      cy = Math.min(Math.max(8, y), H - card.offsetHeight - 8); card.classList.add('side');
    } else { // last resort: the bottom corner, leaving the middle of the target visible
      cx = W - cw - 8; cy = H - ch - 8;
    }
  }
  card.style.left = cx + 'px'; card.style.top = Math.max(8, cy) + 'px';
}
function center(card) {
  const cw = Math.min(420, innerWidth - 24); card.style.width = cw + 'px';
  card.style.left = (innerWidth - cw) / 2 + 'px'; card.style.top = Math.max(8, (innerHeight - card.offsetHeight) / 2) + 'px';
}

const idle = () => !document.body.classList.contains('playing') && !el && document.getElementById('modal')?.hidden !== false;
// When the game opens for the very first time
export function maybeStartTutorial() {
  const tryIt = () => { if (!isNewPlayer()) return; if (!idle()) return setTimeout(tryIt, 700); startTutorial(); };
  setTimeout(tryIt, 350);
}

/* ---------- ❓ Help ---------- */
const TOPICS = { build: '🔨 Build', dock: '⚓ Harbor', launch: '🚀 Launch', fun: '★ Daily', fishing: '🎣 Fishing River', shop: '🛒 Shop', pets: '🐾 Pets', synth: '⚗️ Synth', map: '🗺️ World map', parts: '📦 Parts', ach: '🏅 Achievements', ranks: '🏆 Ranks', photos: '📷 Photos' };
const pages = name => (TOURS[name] || []).filter(s => !s.phone || usesFullBuilder());
const allPages = () => Object.values(TOURS).flat().filter(s => s.added);
const fresh = name => { const S = seen(); return pages(name).filter(s => s.added && !S.has(s.id)); };
export function helpDot() { const d = document.getElementById('helpDot'); if (d) d.hidden = !Object.keys(TOPICS).some(n => fresh(n).length); }
export function showHelp() {
  const here = currentScreen(), names = Object.keys(TOPICS).sort((a, b) => (b === here) - (a === here));
  openModal(`<h2>❓ Help</h2><button class="big" id="hTut">▶ Play the tutorial</button><p class="small helpq">Or pick something to read about:</p>
    <div class="helpt">${names.map(n => `<button class="tb${n === here ? ' here' : ''}" data-topic="${n}">${TOPICS[n]}${fresh(n).length ? '<em>New</em>' : ''}</button>`).join('')}</div>
    <button class="tb" id="hClose">Close</button>`);
  const mc = document.getElementById('mc'); mc.scrollTop = 0;
  document.getElementById('hTut').onclick = () => { closeModal(); startTutorial(); };
  document.getElementById('hClose').onclick = closeModal;
  for (const b of mc.querySelectorAll('[data-topic]')) b.onclick = () => { closeModal(); topic(b.dataset.topic); };
}
// a topic: anything new first, then the rest
function topic(name) {
  if (name === 'dock') { showScreen('dock'); return seen().has(HARBOR) ? setTimeout(startHarbor, 300) : 0; } // (the first time, opening it starts the tutorial by itself)
  if (currentScreen() !== name) showScreen(name);
  const f = fresh(name), rest = pages(name).filter(s => !s.news && !f.includes(s));
  setTimeout(() => begin([...f, ...rest], 'tab:' + name), 200);
}
