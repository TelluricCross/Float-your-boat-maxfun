// "How to play" tour: a spotlight walks through the screens, one card at a time.
// Runs by itself the first time the game is opened (after any pop-up like the daily streak closes),
// and any time from the ❓ Help button in the top bar or "How to play" in Settings.
import { showScreen, currentScreen } from './shell.js';
import { GOAL } from '../config.js';
import { LATEST, showPatchNotes } from '../patchnotes.js';

const KEY = 'fyb-max-fun-tutorial-v1';
const done = () => { try { return !!localStorage.getItem(KEY); } catch { return true; } };
const markDone = () => { try { localStorage.setItem(KEY, '1'); } catch {} };
// Pages added to the tour later carry `added`; players who finished the tour before get shown just the new pages once
const SEEN = 'fyb-max-fun-tutorial-seen-v1';
const seen = () => { try { return new Set(JSON.parse(localStorage.getItem(SEEN) || '[]')); } catch { return new Set(); } };
const markSeen = ids => { try { localStorage.setItem(SEEN, JSON.stringify([...new Set([...seen(), ...ids])])); } catch {} };

const CONTROLS = `<div class="tut-mock">
  <div class="tm-stick"><i></i><b>Steer</b></div>
  <div class="tm-boat">⛵</div>
  <div class="tm-acts"><i>💥</i><i>🚀</i><b>Active blocks</b></div>
  <div class="tm-btns"><i>❚❚</i><i>End run</i><b>Pause (📷 photo inside)</b></div></div>`;

const CORE_HTML = '<p class="tut-core"><span><span class="tgrid"><i class="tc w"></i><i class="tc w"></i><i class="tc w"></i><i class="tc w"></i><i class="tc c">♥</i><i class="tc w"></i><i class="tc w"></i><i class="tc w"></i><i class="tc w"></i></span><b>Safe</b></span><span><span class="tgrid"><i class="tc w"></i><i class="tc w"></i><i class="tc w"></i><i class="tc w"></i><i class="tc c">♥</i><i class="tc e"></i><i class="tc w"></i><i class="tc w"></i><i class="tc w"></i></span><b>Exposed</b></span></p>';
const STEER_HTML = '<p class="tut-side"><button class="tb tut-steer" data-side="left">◀ Left</button> <button class="tb tut-steer" data-side="right">Right ▶</button></p>';
const tab = t => `#tabs [data-tab="${t}"]`;

// 1) The intro: shown once when the game is opened. One card per tab (the tab itself is spotlighted).
const INTRO = [
  { title: 'Welcome aboard! ⛵', text: `Build a boat from blocks, protect its <b>ship core</b>, and sail it down a dangerous river to the <b>treasure</b>.<br>Here's a quick look at each tab. Open a tab later and it shows you its own tour.` },
  { target: tab('build'), title: '🔨 Build', text: 'Design your boat here: place blocks around your ship core, check its stats, and save designs as blueprints. It also has <b>📦 Parts</b> (every block in the game), <b>🐾 Pets</b> (pick a pet to swim along: each has its own trick, and levels up) and <b>⚗️ Synth</b> (combine two blocks into a brand-new one). Your 2 pet spots (your pet and your fishing buddy) show next to your boat.' },
  { target: tab('launch'), title: '🚀 Launch', text: 'Every way to set sail: the river at Normal or harder <b>River+</b> levels, the <b>🗺️ World map</b>, this week\'s <b>📅 event</b>, the <b>Daily River</b>, the <b>Endless River</b>, <b>Build-as-You-Go</b> and the <b>Fishing River</b>.' },
  { target: tab('fun'), title: '★ Daily', text: 'Come back every day: login streak, daily quests, the <b>Reward Wheel</b>, boat cosmetics, boss trophies and your collection book.' },
  { target: tab('fishing'), title: '🎣 Fishing', text: 'The Fishing River (2 runs a day), your Fish Hold, the Harbor Board where you fill fish orders for Pearls, Tackle Boxes and fish pets.' },
  { target: tab('shop'), title: '🛒 Shop', text: 'Spend your gold: block packs (the only way to get new blocks), active slots, a bigger boat, special blocks and the Mystery Pet Box.' },
  { target: tab('log'), title: "🏆 Captain's Log", text: 'Your progress: <b>🏅 Achievements</b> (silly goals that pay gold) and <b>🏆 Ranks</b> (online leaderboards; your name shows there and you can change it any time).' },
  { target: '[data-sndpanel]', title: '⚙ Settings', text: 'Sound, controls, patch notes, and your <b>📷 Photos</b>: snapshots you take during runs, to save or share.' },
  { title: "You're ready! 🏆", text: 'Start with <b>🚀 Launch</b>: it shows how to build your first boat and set sail. Tap <b>❓ Help</b> on any tab to see its tour again.' },
];
// For players who saw the old 10-tab intro: a short tour of where things moved (shown once)
const TABS60 = [
  { title: '🗂️ Tidier tabs!', text: 'The 10 tabs are now 6. Nothing is gone, a few screens just moved:' },
  { target: tab('build'), title: '📦 Parts and 🐾 Pets → Build', text: 'Parts and Pets are now pages inside <b>🔨 Build</b>: tap them in the row under the tabs. Your 2 pet spots (pet and fishing buddy) also show on the Build screen.' },
  { target: tab('log'), title: "🏆 Captain's Log", text: '<b>🏅 Achievements</b> and <b>🏆 Ranks</b> live together here now.' },
  { target: '[data-sndpanel]', title: '📷 Photos → Settings', text: 'Your run snapshots are in <b>⚙ Settings → 📷 Photos</b>.' },
];

// 2) Tab tours: shown the first time each tab is opened (and from ❓ Help while on that tab).
// A page with `added` (a version) is shown on its own, once, to players who saw that tab's tour before it was added.
const TOURS = {
  build: [
    { target: '#bc', title: 'Your boat', text: 'Your boat, seen from above (the front faces right). The glowing piece is the <b>ship core</b>: if it breaks, the run is over. Tap a square to place a block. To fill a line, hold your finger still for a moment, then drag.' },
    { target: '#pal', title: 'Your blocks', text: 'Pick a block here, then tap the grid. Blocks are <b>never used up</b>: the number is how many you can place. <b>✨ Shiny</b> blocks are rare, tougher versions. <b>Active</b> blocks get a button during a run and need an active slot.' },
    { target: '#stats', title: 'Boat stats', text: 'Health, weight and more. Metal is tough but heavy (slower); wood is weak but floats. The <b>🌴 Chill</b> and <b>💰 Treasure</b> rows show how much your map-upgrade blocks boost those stages.' },
    { id: 'build-synth7', added: '7.0', news: true, target: '#subtabs [data-sub="synth"]', title: '⚗️ New: Block Synthesizing!', text: 'Combine two blocks into a brand-new one: a <b>base</b> block plus a <b>trait</b> block. There are thousands to discover, and sometimes a rare third block joins in. Tap <b>⚗️ Synth</b> to try it.' },
    { id: 'build-pets6', added: '6.0', target: '.bpets', title: '🐾 Your 2 pet spots', text: 'Your <b>pet</b> joins every run except the Fishing River; your <b>fishing buddy</b> joins only the Fishing River. Tap a spot to change it.' },
    { id: 'build-idle10', added: '10.0', target: '#bc', title: '🌅 Watch your boat sail', text: 'Leave this screen alone for <b>10 seconds</b> and the menus fade away, so you can watch your boat go by with its paint, flag, wake, trophy and pet. Tap anywhere to bring them back.' },
    { id: 'build-view101', added: '10.1', target: '#tView', title: '🌅 Pick a view', text: 'Tap here to choose where your boat sails behind this screen: the river, or <b>any chill stage</b>, from Otter Lagoon to the neon city of Thanks Beta Testers! Can\'t decide? Tap <b>🎲 Surprise me</b>.' },
    { target: '#bps', title: 'Blueprints', text: 'Save up to 5 boat designs and load them back any time.' },
    { target: '[data-sndpanel]', title: '🎮 Stick on the left or right?', text: 'Pick the side for the steering stick. (You can change it later in ⚙ Settings, which also has the patch notes.)', html: STEER_HTML },
  ],
  launch: [
    { title: '🔨 Building your first boat', text: 'Go to <b>Build</b> and place blocks around your <b>ship core</b>. Put tough blocks (iron, steel) on the <b>front</b> (right side) to smash rocks, and fill the gaps with wood, which floats. Bigger boats are tougher but heavier.' },
    { title: '🛡️ Protect your core', text: 'An <b>exposed</b> block has at least one open side. Obstacles and attacks hit exposed blocks; the blocks inside only feel 25% splash.<br>Your core is <b>armoured</b>: with a block on all <b>4 sides</b> it takes <b>no damage at all</b>. Lose one of those blocks and it can be hurt, and if the core breaks, the run is over.', html: CORE_HTML },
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

let i = 0, el = null, onKey = null, list = INTRO, tourKey = 'intro50', homeScreen = null;
// steps: a list of cards; key: what to mark as seen when it's finished or skipped
export function startTutorial(steps = INTRO, key = 'intro50') {
  stop();
  i = 0; list = steps; tourKey = key;
  el = document.createElement('div'); el.className = 'tut'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'How to play');
  el.innerHTML = '<div class="tut-hole"></div><div class="tut-card"></div>';
  document.body.appendChild(el);
  onKey = e => { if (e.key === 'Escape') finish(); else if (e.key === 'ArrowRight' || e.key === 'Enter') go(1); else if (e.key === 'ArrowLeft') go(-1); };
  addEventListener('keydown', onKey, true);
  addEventListener('resize', place);
  show();
}
function stop() { if (el) el.remove(); el = null; if (onKey) removeEventListener('keydown', onKey, true); removeEventListener('resize', place); onKey = null; }
function finish() { markDone(); markSeen([tourKey, ...(tourKey === 'intro50' ? ['tabs60'] : []), ...(TOURS[tourKey.replace('tab:', '')] || list).filter(s => s.id).map(s => s.id)]); stop(); if (tourKey === 'intro50') { showScreen('launch'); setTimeout(() => maybeTabTour('launch'), 400); } else setTimeout(() => maybeTabTour(currentScreen()), 300); }
function go(d) { const n = i + d; if (n < 0) return; if (n >= list.length) return finish(); i = n; show(); }

function show() {
  const s = list[i], card = el.querySelector('.tut-card');
  if (s.screen) showScreen(s.screen);
  card.innerHTML = `<div class="tut-top"><span class="tut-n">${list.length > 1 ? `${i + 1} / ${list.length}` : ''}</span><button class="tut-skip">${list.length > 1 ? 'Skip' : 'Close'}</button></div>
    <h3>${s.title}</h3><p>${typeof s.text === 'function' ? s.text() : s.text}</p>${s.html || ''}
    <div class="tut-dots">${list.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('')}</div>
    <div class="tut-nav">${i ? '<button class="tb tut-back">&larr; Back</button>' : '<span></span>'}<button class="tb tut-next">${i === list.length - 1 ? 'Got it!' : 'Next &rarr;'}</button></div>`;
  card.querySelector('.tut-skip').onclick = finish;
  card.querySelector('.tut-next').onclick = () => go(1);
  const b = card.querySelector('.tut-back'); if (b) b.onclick = () => go(-1);
  for (const sb of card.querySelectorAll('.tut-steer')) {
    const cur = () => { try { return localStorage.getItem('fyb-max-fun-steer-v1') === 'right' ? 'right' : 'left'; } catch { return 'left'; } };
    sb.classList.toggle('on', sb.dataset.side === cur());
    sb.onclick = () => { try { localStorage.setItem('fyb-max-fun-steer-v1', sb.dataset.side); } catch {} dispatchEvent(new Event('steerchange')); for (const o of card.querySelectorAll('.tut-steer')) o.classList.toggle('on', o === sb); };
  }
  const pn = card.querySelector('.tut-patch'); if (pn) pn.onclick = () => { finish(); showPatchNotes(); };
  el.querySelector('.tut-hole').style.opacity = 0;
  setTimeout(place, 140); // let the screen draw first
}

function place() {
  if (!el) return;
  const s = list[i], card = el.querySelector('.tut-card'), hole = el.querySelector('.tut-hole');
  const W = innerWidth, H = innerHeight, t = s.target && document.querySelector(s.target);
  card.style.left = card.style.top = ''; card.classList.remove('side');
  if (!t || !t.offsetParent) { hole.style.opacity = 0; el.classList.add('dim'); center(card); return; }
  el.classList.remove('dim');
  t.scrollIntoView({ block: s.at || 'nearest', inline: 'nearest' });
  const r = t.getBoundingClientRect(), pad = 6;
  const x = Math.max(4, r.left - pad), y = Math.max(4, r.top - pad), w = Math.min(W - x - 4, r.width + pad * 2), h = Math.min(H - y - 4, r.height + pad * 2);
  Object.assign(hole.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px', opacity: 1 });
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

// When the game opens: the intro once (after any pop-up, like the daily streak or the name prompt, closes)
const idle = () => !document.body.classList.contains('playing') && !el && document.getElementById('modal')?.hidden !== false;
export function maybeStartTutorial() {
  if (seen().has('intro50') && seen().has('tabs60')) return;
  const [steps, key] = seen().has('intro50') ? [TABS60, 'tabs60'] : [INTRO, 'intro50']; // (old players: just where the tabs moved)
  const tryIt = () => { if (!idle()) return setTimeout(tryIt, 700); startTutorial(steps, key); };
  setTimeout(tryIt, 900);
}
// A tab's tour: the whole tour the first time; afterwards just pages added since (once)
export function maybeTabTour(name, tries = 0) {
  const T = TOURS[name]; if (!T || !seen().has('intro50')) return;
  if (!idle()) { if (!el && tries < 25 && currentScreen() === name) setTimeout(() => maybeTabTour(name, tries + 1), 700); return; } // (a pop-up is open: wait for it to close)
  const k = 'tab:' + name;
  if (!seen().has(k)) return startTutorial(T.filter(s => !s.news), k); // ("what changed" pages are only for players who saw the old version)
  const fresh = T.filter(s => s.added && !seen().has(s.id));
  if (fresh.length) startTutorial(fresh, k);
}
export const tabTour = name => startTutorial(TOURS[name] ? TOURS[name].filter(s => !s.news) : INTRO, TOURS[name] ? 'tab:' + name : 'intro50'); // ❓ Help on a tab
// open a tab -> its tour (first time)
export function initTabTours() {
  addEventListener('screenshow', e => setTimeout(() => maybeTabTour(e.detail), 250)); // any tab or sub-tab, opened for the first time
}
