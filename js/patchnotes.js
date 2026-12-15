// Patch notes: what changed in each update, newest first. Shown from Settings → 📜 Patch notes.
// Every update: add an entry at the top (v = the number after "4." matches VERSION in sw.js).
export const PATCH_NOTES = [
  { v: '4.72', date: 'Dec 15, 2026', notes: [
    'Active block buttons no longer cover End run: they fit between the top bar and the bottom buttons, and shrink a little when you have lots of them.',
    'The Commentator on/off switch moved to ⚙ Settings. End run now sits in its old spot in the bottom corner, level with the pause, camera and sound buttons.',
  ] },
  { v: '4.71', date: 'Dec 15, 2026', notes: [
    'New tutorial page: Protect your core. Explains exposed blocks and how a core with blocks on all 4 sides takes no damage.',
  ] },
  { v: '4.70', date: 'Dec 15, 2026', notes: [
    'Core armour: your core can only be damaged while it has an open side. Fully surrounded by blocks, it takes nothing: no hits, no splash, no area attacks (boss slams, explosions, lightning, lava, black holes).',
  ] },
  { v: '4.69', date: 'Dec 15, 2026', notes: [
    'Fixed: on phones with a camera cutout, the run screen was pushed right and cut off on the right edge. The game fills the screen again and the buttons keep clear of the cutout.',
  ] },
  { v: '4.68', date: 'Dec 15, 2026', notes: [
    'Pinball Panic and Bumper Bash: bumper posts now crack each time your boat bumps them and break on the 3rd bump (counts as smashing a rock for your combo and streak).',
  ] },
  { v: '4.67', date: 'Dec 15, 2026', notes: [
    'Stacking active blocks: every extra copy of the same active block makes it clearly stronger, and its run button shows ×2, ×3...',
    'Every button block recharges 20% faster per extra copy (up to twice as fast). Booster: +35% push. Bubble shield: +40% health and +20% time. Tow magnet: +30% reach. Foghorn: +25% range and +1 s stun. Repair bench: +5 blocks. Lumber launcher: +10 wood. Cannon: each one fires its own volley and recharges 10% faster.',
  ] },
  { v: '4.66', date: 'Dec 15, 2026', notes: [
    'New block: Auto Drive (Shop only, 250,000 gold). It steers around rocks, logs, ships and hazards by itself; you can still steer.',
    'Keels now swing your boat round so the keels sit at the back. More keels turn it faster.',
    'Spring replaced by the Tow magnet: pulls every coin and sponsor box within about two screens straight to your boat.',
    'Bubble shield: now solid (obstacles bounce off it), soaks up 160 damage before it pops, lasts up to 6 seconds, and has a longer cooldown (22 s).',
    'Repair bench: fully repairs 10 random damaged blocks anywhere on your boat (each extra bench: 5 more).',
    'Booster: much stronger burst of speed.',
    'Rust monsters and termites can no longer be hurt or driven off by cannons and pets.',
    'Bison stampedes shove a little harder.',
    'Broken-off pieces of your boat now collect the coins they float into.',
    'Viewers is now the 🔥 Streak meter: it fills as you smash obstacles; a full streak drops a sponsor box.',
    'Build screen: Mass (weight) is now always shown.',
    'Spaceships are much bigger.',
    'The upgrade picker gives you 15 seconds (instead of 8) if your boat has a ship\'s wheel or Auto Drive.',
    'Cosmetics: 6 new wake trails (autumn leaves, snowflakes, music notes, confetti, lightning, gold coins), 4 new flags, 5 new paint jobs, and all trails are bigger.',
    'New cosmetic: Custom paint, with a pixel editor to colour every block of your boat yourself.',
    'iPhone: tidier full screen (no zooming, notch-safe layout) and a tip on adding the game to your Home Screen, the only way to hide Safari\'s bars. iPads now go full screen on a tap.',
    'The tour has 3 new pages about these changes (shown once if you already finished the tour).',
  ] },
  { v: '4.65', date: 'Dec 15, 2026', notes: [
    'Bug fix: boss slams and boss minions were getting the boat damage bonus twice, so they hit about 25% harder than intended (even more on River+). They now do the right amount.',
  ] },
  { v: '4.64', date: 'Dec 12, 2026', notes: [
    'The tour has a new page where you can pick the steering stick side. If you already finished the tour, you\'ll see just that page once.',
  ] },
  { v: '4.63', date: 'Dec 12, 2026', notes: [
    'New: choose which side the steering stick goes on (⚙ Settings → Steering stick: Left or Right).',
    'On the right, the run screen flips: the active block buttons, End run, the commentator button and pause/photo/sound move to the left side.',
  ] },
  { v: '4.62', date: 'Dec 12, 2026', notes: [
    '97 new stages! There are now over 200 standard stages.',
    'Space Wars (10): alien home worlds where 3 enemy ships strafe you with short laser bursts. Shoot them down with cannons!',
    'Canyons, Fjords & Caves (10): narrow, winding rivers. The current always carries you round the bends, even without a ship\'s wheel.',
    'City Roads (10): your boat rolls down the road. Dodge the traffic (cars hurt, but you can wreck them). People and animals always jump out of your way.',
    'Fairy Tale Forest, Board Game Rivers, Backyard Giants, Myths & Legends, Festival Nights, Microscopic World (10 each) and Sports Arenas (7).',
    'New enemies: trolls, giants, a cyclops, gem miners, squirrels and firework launchers who throw things from the bank, plus golfers, pitchers, strikers, basketball players and tennis ball machines.',
    'New flyers: harpies, griffins, phoenixes, germs and viruses. All new attacks follow the projectile rule.',
  ] },
  { v: '4.61', date: 'Dec 12, 2026', notes: [
    '10 new supervillain lair stages! Each has its own villain (3 per stage) with a signature attack:',
    'Magnet Foundry (Baron Von Magnet), Frostbyte Fortress (Doctor Frostbyte), Venom Greenhouse (Madame Venom), Cinder Caldera (Captain Cinder), Gearbolt Labs (Professor Gearbolt),',
    'Confetti Funhouse (Count Confetti), Octavia\'s Dome (Queen Octavia), Bullion Vault (Baron Bullion), Shadow Spire (The Shade) and Sugar Rush Lab (Doctor Sweettooth).',
    'Their attacks follow the projectile rule (outer blocks, 25% splash, Warded plates block splash). Cannons and pets drive them off.',
  ] },
  { v: '4.60', date: 'Dec 12, 2026', notes: [
    'Pinball Panic and Bumper Bash: the bumper posts now fire your boat away with a big pinball bounce.',
  ] },
  { v: '4.59', date: 'Dec 12, 2026', notes: [
    'The Self-Repair stage upgrade has been removed.',
  ] },
  { v: '4.58', date: 'Dec 12, 2026', notes: [
    'New: 📜 Patch notes in Settings, so you can see what changed in every update.',
    'The tour has a new page about patch notes. If you already finished the tour, you\'ll see just that page once.',
  ] },
  { v: '4.57', date: 'Dec 12, 2026', notes: [
    'Enemy projectiles (fireballs, catapult and thrower lobs, missiles, battleship shells, thrown balls) now only hit your outer blocks.',
    'Big projectiles do full damage to every outer block in their blast.',
    'Blocks touching a hit block take 25% splash damage.',
    'Warded plates take no splash, and a Warded plate that gets hit stops the splash from reaching the blocks behind it.',
  ] },
  { v: '4.56', date: 'Dec 12, 2026', notes: [
    'Rust monsters fully eat the metal block they latch onto, and the metal blocks touching it lose 50% of their health. Termites do the same to wood.',
  ] },
  { v: '4.55', date: 'Dec 12, 2026', notes: [
    'Every stage with rust monsters or termites now has exactly 3 of them.',
  ] },
  { v: '4.54', date: 'Dec 12, 2026', notes: [
    'Rust monsters and termites stay on the block they picked until it\'s destroyed, then leave. Cannonballs and pets still scare them off.',
  ] },
  { v: '4.53', date: 'Dec 12, 2026', notes: [
    'Stage upgrades now last for one stage only (they were too strong stacking all run).',
    'Thick Hull fully repairs 10 random damaged blocks (always your core, if it\'s damaged), plus +25% block health for that stage.',
    'Second Wind has been removed for now.',
  ] },
  { v: '4.52', date: 'Dec 12, 2026', notes: ['Versions are now numbered 4.xx. Settings shows which one you\'re playing.'] },
  { v: '4.51', date: 'Dec 12, 2026', notes: ['Leaderboards: the "All" view shows each player once, with their best run.'] },
  { v: '4.50', date: 'Dec 12, 2026', notes: [
    'New "tap to update" banner when a new version is ready (never during a run).',
    'Updates always download fresh files, so they show up properly.',
  ] },
  { v: '4.49', date: 'Dec 12, 2026', notes: ['Build screen: boat health is shown as a whole number.'] },
  { v: '4.47', date: 'Dec 12, 2026', notes: [
    'Big ✏️ Change name button on the Ranks tab, and in Settings.',
    'End run now asks "Are you sure?" first.',
  ] },
  { v: '4.46', date: 'Dec 12, 2026', notes: [
    'Leaderboards keep a separate entry for each River+ difficulty, with a difficulty filter.',
    'Tied distances rank the harder difficulty first.',
  ] },
  { v: 'Earlier', date: '', notes: [
    '♾ Endless River mode, with its own leaderboard.',
    'Online leaderboards: Daily River, this week, all time, most gold and Endless.',
    'The "How to play" tour.',
    '✨ Shiny blocks (3% from packs, 10% tougher), with a fanfare when you find one.',
    'Pause button, snapshots and the Photos tab.',
    '200 gold the first time you beat a stage.',
    'Block packs and block tiers (wood to ironwood, iron to titanium).',
    'Hard stages (4 and 7), the Crazy Stage (9) and bosses (5 and 10).',
  ] },
];
export const LATEST = PATCH_NOTES[0];

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export function patchNotesHtml() {
  return `<h2>📜 Patch notes</h2><div class="patchlist">${PATCH_NOTES.map((p, i) => `<section class="patch${i ? '' : ' newest'}">
    <h3>${p.v === 'Earlier' ? 'Earlier updates' : 'Version ' + esc(p.v)}${i ? '' : ' <em>Latest</em>'}${p.date ? ` <small>${esc(p.date)}</small>` : ''}</h3>
    <ul>${p.notes.map(n => `<li>${esc(n)}</li>`).join('')}</ul></section>`).join('')}</div>
    <button class="big" id="patchClose">Close</button>`;
}

import { openModal, closeModal } from './ui/shell.js';
export function showPatchNotes() {
  openModal(patchNotesHtml());
  const c = document.getElementById('patchClose'); if (c) c.onclick = closeModal;
  const mc = document.getElementById('mc'); if (mc) { mc.scrollTop = 0; requestAnimationFrame(() => { mc.scrollTop = 0; }); } // start at the newest update
}
