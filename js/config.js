// ─────────────────────────────────────────────────────────────
// Game data. Balancing the game = editing numbers in this file.
// ─────────────────────────────────────────────────────────────

export const S = 24;   // block size in world pixels
export const GW = 14;  // build grid width (cells). Column 0 = back, last column = front.
export const GH = 9;   // build grid height (cells)
export const MAX_BLOCKS = 100; // most blocks a boat can have at first, ship core included
// Bigger boats (bought in the Shop): each tier raises the block limit and makes the build grid bigger.
// shift = how many rows the boat moves down when you buy it, so it stays roughly centred in the taller grid.
export const BOAT_TIERS = [
  { max: 100, w: 14, h: 9 },
  { max: 150, w: 17, h: 11, cost: 20000, shift: 1, plus: 1 }, // plus: River+ level you must have unlocked to buy it
  { max: 200, w: 20, h: 13, cost: 50000, shift: 1, plus: 2 },
];

/*
  Part fields
  hp       health
  mass     heavier = more momentum, harder for currents to push, hits harder.
           Negative = it floats: makes the whole boat lighter (see vessel.js; a boat never gets lighter than 40% of its blocks)
  ram      damage multiplier against breakable obstacles and pirate boats
  bounce   restitution on impact (0 = thud, 1 = full bounce)
  spring   extra push away from obstacles on impact, px/s (no part uses it right now)
  cushion  blocks next to this one take this much less crash damage (0.4 = 40% less)
  impact   multiplier on damage this block takes from collisions
  heat     multiplier on lava and fireball damage (0 = fireproof). Default 1.
  choc     multiplier on chocolate damage. Default 1.
  slick    true = sticky candy can't grab it
  grav     multiplier on planet and black hole pull (and black hole damage). Default 1.
  spinDamp each one resists the boat's spinning (keel). Added up across the boat.
  drag     water grip: { along: front/back, side: sideways }
  unlock   (no longer used: blocks only come from packs, see PACKS)
  theme    (no longer used: themed blocks are retired)
  jam      each one scrambles UFO tractor beams (Alien Skies) and homing missiles (Doom Lagoon)
  drop     multiplier on damage from being dropped by a UFO. Default 1.
  bite     multiplier on mosasaur bite damage. Default 1.
  thorns   damage a mosasaur takes when it bites this block (or right next to it)
  ship     multiplier on damage from ramming into enemy ships (pirates, vikings, battleships). Default 1.
  splash   multiplier on catapult boulder and battleship shell damage. Default 1.
  abilities  list of { type, ...params } handled by js/game/abilities.js (steering hooks)
*/
export const PARTS = synthProxy({ // (a Proxy: synthesized blocks are built from their ids on demand: see synth-data.js)
  core:     { name: 'Ship core',      hp: 35,  mass: 1.2, ram: 1,   bounce: 0.25, impact: 1,    heat: 1,   drag: { along: 1, side: 1 }, unlock: 0,
              d: 'The heart of your ship. If it breaks, you lose. Surround it with armor.' },
  wood:     { name: 'Wood block',     hp: 7,  mass: -0.5,   ram: 1,   bounce: 0.25, impact: 1,    heat: 1.6, drag: { along: 1, side: 1 }, unlock: 0,
              d: 'Floats! Negative mass: each one makes your boat lighter, cancelling out heavy blocks. Cheap, breaks easily and burns fast.', tag: 'Floats' },
  hardwood: { name: 'Hardwood block', hp: 22, mass: 0.2,  ram: 1.3, bounce: 0.22, impact: 0.9,  heat: 2.4, acid: 1.6, drag: { along: 1, side: 1 }, unlock: 0, tier: 2,
              d: 'Three times as tough as wood and still fairly light. But it burns even faster than wood, and acid eats it quickly.', tag: 'Wood tier 2' },
  yggdrasil: { name: 'Yggdrasil wood', hp: 58, mass: -0.35, ram: 2.3, bounce: 0.2, impact: 0.7, heat: 1,   drag: { along: 1, side: 1 }, unlock: 0, tier: 4,
              d: 'Wood from the World Tree: 15% better than ironwood (tougher, floats better, hits harder, takes hits better). Termites and jelly cubes still love it.', tag: 'Wood tier 4' },
  ironwood: { name: 'Ironwood block', hp: 50, mass: -0.3, ram: 2,   bounce: 0.2,  impact: 0.8,  heat: 1,   drag: { along: 1, side: 1 }, unlock: 0, tier: 3,
              d: 'The best wood: as tough as iron, and it still floats. Termites and jelly cubes still love it.', tag: 'Wood tier 3' },
  helm:     { name: "Ship's wheel",   hp: 28,  mass: 1.2, ram: 1,   bounce: 0.25, impact: 1,    heat: 1.4, drag: { along: 1, side: 1 }, unlock: 0,
              abilities: [{ type: 'helm', speed: 280, force: 18200, brake: 0.45 }],
              d: "Steer! Hold up or down (or slide the steering stick) to move across the river. You always have exactly 5: put 1 to 5 on your boat. Each wheel adds steering power, so more wheels steer a heavier boat at full strength, and you keep steering if one breaks off. Doesn't use an active slot. Boats without any earn a no-steering bonus.", tag: 'Steering' },
  iron:     { name: 'Iron block',     hp: 49,  mass: 2.4, ram: 2.5, bounce: 0.15, impact: 0.8,  heat: 0.5, drag: { along: 1, side: 1 }, unlock: 1600,
              d: 'Your main armor. Solid and heavy: currents push it around less and it smashes obstacles.', tag: 'Armor' },
  steel:    { name: 'Steel block',    hp: 70, mass: 3.4,  ram: 3,   bounce: 0.15, impact: 0.75, heat: 0.4, drag: { along: 1, side: 1 }, unlock: 0, tier: 2,
              d: 'Tougher than iron, but heavier: too much of it slows your boat down.', tag: 'Metal tier 2' },
  tungsten: { name: 'Tungsten block', hp: 95, mass: 4.6,  ram: 3.6, bounce: 0.12, impact: 0.7, heat: 0.2, zap: 1.6, drag: { along: 1, side: 1 }, unlock: 0, tier: 3,
              d: 'Nearly as tough as titanium, but very heavy (slow, and hard to steer), and lightning hits it extra hard.', tag: 'Metal tier 3' },
  firebumper: { name: 'Fire resistant rubber', hp: 63, mass: -1, ram: 0.5, bounce: 0.02, impact: 0.25, heat: 0.9, choc: 0, slick: true, splash: 0.5, cushion: 0.4, drag: { along: 1, side: 1 }, unlock: 0,
              d: 'A rubber bumper treated against fire: everything the normal bumper does (floats, soaks up hits, cushions the blocks next to it, slides through candy and chocolate), and it takes 25% less burn damage from lava, fire and lasers.', tag: 'Cushion' },
  bumper:   { name: 'Rubber bumper',  hp: 63,  mass: -1, ram: 0.5, bounce: 0.02, impact: 0.25, heat: 1.2, choc: 0, slick: true, splash: 0.5, cushion: 0.4, drag: { along: 1, side: 1 }, unlock: 2600,
              d: 'Floats even better than wood (negative mass: makes your boat lighter). Soaks up hits instead of bouncing: crashes barely hurt it, and blocks right next to it take 40% less crash damage. Also soaks up explosions and slides through sticky candy and chocolate.', tag: 'Cushion' },
  spike:    { name: 'Spiked ram',     hp: 35,  mass: 1.8, ram: 7,   bounce: 0.1,  impact: 0.6,  heat: 0.5, thorns: 45, drag: { along: 1, side: 1 }, unlock: 3200,
              d: 'Wrecks rocks, walls and enemy ships it rams. Anything that bites it gets hurt, and boarders can\'t stay on it long. Put it on the outside.', tag: 'Offense' },
  keel:     { name: 'Keel',           hp: 35,  mass: 1.4, ram: 1,   bounce: 0.25, impact: 1,    heat: 1.4, grav: 0.2, drag: { along: 0.7, side: 8 }, spinDamp: 0.25, unlock: 6000,
              d: 'Grips the water: your boat slides, spins and gets shoved around much less. Barely feels planets and black holes.', tag: 'Stability' },
  ward2:    { name: 'Enhanced warded plate', hp: 97, mass: 1.7, ram: 2.3, bounce: 0.15, impact: 0.52, heat: 0.6, drop: 0.3, bite: 0.26, ship: 0.35, splash: 0.21, jam: 1.15, drag: { along: 1, side: 1 }, unlock: 0, ward: true,
              d: 'A warded plate 15% better all round: tougher, lighter, harder-hitting, and boulders, shells, missiles, UFO beams and drops, bites, boarders, ship rams and fire all do even less. Like the warded plate, it can\'t be splashed and stops splash.', tag: 'Protection+' },
  ward:     { name: 'Warded plate',   hp: 84,  mass: 2,   ram: 2,   bounce: 0.15, impact: 0.6,  heat: 0.7, drop: 0.35, bite: 0.3, ship: 0.4, splash: 0.25, jam: 1, drag: { along: 1, side: 1 }, unlock: 8000,
              d: 'Protection from above and afar: boulders, shells, missiles, UFO beams and drops, bites, boarders and ship rams all do far less.', tag: 'Protection' },
  // map upgrades (Phantom Vault): more of them on your boat = better odds for some random stages (river.js pickCourse)
  chill:    { name: 'Chill block',    hp: 45,  mass: 0.8, ram: 1,   bounce: 0.2,  impact: 0.8,  heat: 0.8, drag: { along: 1, side: 1 }, unlock: 0, stageLuck: 'chill',
              d: 'A map upgrade: each one on your boat gives every random stage a 2% better chance to be a chill stage (up to 20% with 10). Not hard stages, boss stages or the Crazy Stage.', tag: 'Map' },
  treasure: { name: 'Treasure block', hp: 45,  mass: 1.4, ram: 1,   bounce: 0.2,  impact: 0.8,  heat: 0.8, drag: { along: 1, side: 1 }, unlock: 0, stageLuck: 'treasure',
              d: 'A map upgrade: each one on your boat gives every random stage a 1% better chance to be a treasure stage (up to 10% with 10). Not hard stages, boss stages or the Crazy Stage.', tag: 'Map' },
  regen:    { name: 'Zombie block',   hp: 60,  mass: 1.0, ram: 1,   bounce: 0.2,  impact: 0.8,  heat: 0.8, drag: { along: 1, side: 1 }, unlock: 0, regen: true,
              d: 'Won\'t stay broken: when it breaks it goes dormant (still holding your boat together). If any block touching it is still there 15 seconds later it comes back and slowly heals: to full the first time, 50% the second, 25% after that. If every block touching it is lost first, it\'s gone for good.', tag: 'Special' },
  magnet:   { name: 'Coin magnet',    hp: 50,  mass: 1.8, ram: 1,   bounce: 0.2,  impact: 0.8,  heat: 0.6, drag: { along: 1, side: 1 }, unlock: 0, magnet: 280,
              d: 'Pulls in every coin within reach (about four boat-lengths around it) all by itself. More magnets spread around your boat pull from further.', tag: 'Coins' },
  alien:    { name: 'Alien alloy',    hp: 137, mass: 1.4, ram: 3.45, bounce: 0.2, impact: 0.57, heat: 0,   drag: { along: 1, side: 1 }, unlock: 0,
              d: 'Metal from another world: 15% better than titanium all round (tougher, lighter, harder-hitting, takes hits better), and fireproof.', tag: 'Top armor+' },
  titanium: { name: 'Titanium block', hp: 119, mass: 1.6, ram: 3,   bounce: 0.2,  impact: 0.65, heat: 0,   drag: { along: 1, side: 1 }, unlock: 13600,
              d: 'The best armor: very tough, light, and fireproof (lava, dragon fire and lasers can\'t burn it).', tag: 'Top armor' },

  // Active blocks: each adds a button during a run. Bought in the Shop (rarely found in packs).
  // A boat can use as many different active types as you have active slots (the ship's wheel counts as one).
  cannon:   { name: 'Cannon',         hp: 42,  mass: 2,   ram: 1.5, bounce: 0.15, impact: 0.5,  heat: 0.6, drag: { along: 1, side: 1 }, unlock: 0, active: 'cannon',
              d: 'Fires by itself every 5 seconds: a spread of 3 heavy cannonballs at the nearest obstacle in the direction you\'re moving. Smashes rocks, walls and logs, sinks ships, hurts monsters. Never harms friendly creatures. More cannons = bigger volley. Each extra cannon fires its own volley and recharges 10% faster.', tag: 'Active (automatic)' },
  booster:  { name: 'Booster',        hp: 35,  mass: 1.4, ram: 1,   bounce: 0.2,  impact: 0.8,  heat: 0.8, drag: { along: 1, side: 1 }, unlock: 0, active: 'booster',
              d: 'A big burst of speed, in the direction you\'re steering, that keeps pushing for 2 seconds. Rocks and logs you hit while it\'s pushing are smashed instantly and don\'t slow you down (creatures and bosses still do). Each extra copy: 35% more push and 20% faster recharge.', tag: 'Active' },
  bubble:   { name: 'Bubble shield',  hp: 35,  mass: 1.2, ram: 1,   bounce: 0.2,  impact: 0.8,  heat: 0.8, drag: { along: 1, side: 1 }, unlock: 0, active: 'bubble',
              d: 'A solid bubble around your boat for up to 6 seconds: it bursts out hitting everything nearby, knocks off anything clinging to your boat, damages whatever it runs into, and soaks up 160 damage before it pops. Each extra copy: 40% more health, 20% longer and 20% faster recharge.', tag: 'Active' },
  spring:   { name: 'Tow magnet',     hp: 35,  mass: 1.2, ram: 1,   bounce: 0.2,  impact: 0.8,  heat: 1,   drag: { along: 1, side: 1 }, unlock: 0, active: 'spring',
              d: 'Pulls every coin and sponsor box within about two screens straight to your boat. Each extra copy: 30% more reach and 20% faster recharge.', tag: 'Active' },
  horn:     { name: 'Ghost Horn',        hp: 35,  mass: 1.2, ram: 1,   bounce: 0.2,  impact: 0.8,  heat: 1,   drag: { along: 1, side: 1 }, unlock: 0, active: 'horn',
              d: 'Fog rolls in and a ghost pirate ship rises from the water to sail beside you for 15 seconds. Ghosts phase through rocks and logs. It fires glowing cannonballs that hit harder and pass through up to 3 targets, and a 7-ball broadside at bosses and enemy ships. Its crew grabs coins (or fish) it sails through, and clingers on your boat flee in terror. Recharges in 23 seconds. Each extra copy (3 max on a boat) adds another ship: one on each side, then one leading the way.', maxOnBoat: 3, tag: 'Active' },
  revive:   { name: 'Revive block',   hp: 45,  mass: 1.2, ram: 1,   bounce: 0.2,  impact: 0.8,  heat: 0.8, drag: { along: 1, side: 1 }, unlock: 0, active: 'revive', maxOnBoat: 3,
              d: 'Press to bring back a block your boat lost (destroyed, not broken off), good as new, in its old spot. Recharges in 60 seconds. Each extra copy (3 max on a boat) brings back one more block at a time.', tag: 'Active' },
  repair:   { name: 'Repair bench',   hp: 49,  mass: 1.6, ram: 1,   bounce: 0.2,  impact: 0.7,  heat: 1,   drag: { along: 1, side: 1 }, unlock: 0, active: 'repair',
              d: 'Fully repairs 10 random damaged blocks anywhere on your boat. Each extra bench: 5 more blocks and 20% faster recharge.', tag: 'Active' },
  lumber:   { name: 'Lumber launcher', hp: 42, mass: 1.6, ram: 1,   bounce: 0.2,  impact: 0.7,  heat: 1.2, drag: { along: 1, side: 1 }, unlock: 0, active: 'lumber',
              d: 'Hurls 20 wood blocks down the river in a wide spread. They fly over the water and smash rocks, logs and walls in their path, then float off as junk. Each extra copy: 10 more wood blocks and 20% faster recharge.', tag: 'Active' },

  autodrive:{ name: 'Advanced Auto Steer', hp: 42,  mass: 1.4, ram: 1,   bounce: 0.2,  impact: 0.8,  heat: 1,   drag: { along: 1, side: 1 }, unlock: 0, autodrive: true,
              // steers like 5 ship's wheels (5 times a wheel's push), on top of any wheels on the boat
              abilities: [{ type: 'helm', speed: 280, force: 18200 * 5, brake: 0.45, share: 5 }],
              d: 'Steers your boat around rocks, logs, ships and hazards all by itself, judging where moving ones are about to be, and toward coins, treasure, ramps, hoops, doorways and boss minions when the way is clear. Steers as strongly as 5 ship\'s wheels, on top of any wheels you add (you can still steer). Only sold in the Shop.', tag: 'Special' },
  // the plain Auto Steer: only steers around danger, with the push of one ship's wheel
  autosteer:{ name: 'Auto Steer',     hp: 42,  mass: 1.4, ram: 1,   bounce: 0.2,  impact: 0.8,  heat: 1,   drag: { along: 1, side: 1 }, unlock: 0, autodrive: true,
              abilities: [{ type: 'helm', speed: 280, force: 18200, brake: 0.45 }],
              d: 'Steers your boat around rocks, logs, ships and hazards all by itself, no ship\'s wheel needed (you can still steer). Only sold in the Shop. (The Advanced Auto Steer also goes after coins and boss minions, and steers like 5 wheels.)', tag: 'Special' },
  autoclicker:{ name: 'Auto Clicker', hp: 42,  mass: 1.4, ram: 1,   bounce: 0.2,  impact: 0.8,  heat: 1,   drag: { along: 1, side: 1 }, unlock: 0, autoclick: true,
              d: 'Fires each of your active blocks by itself as soon as it\'s charged, every run, while it\'s on your boat. You can still press them yourself. Only sold in the Shop.', tag: 'Special' },

  // Enemy parts (not in your parts list): what enemy ships are built from
  longship: { name: 'Longship oak',   hp: 28,  mass: 1.1, ram: 1.5, bounce: 0.2,  impact: 1,    heat: 1.4, drag: { along: 1, side: 1.5 }, unlock: 0, hidden: true,
              d: 'What viking longships are made of.' },
  hull:     { name: 'Hull steel',     hp: 49,  mass: 2.6, ram: 2.5, bounce: 0.1,  impact: 0.5,  heat: 0.3, drag: { along: 1, side: 1.5 }, unlock: 0, hidden: true,
              d: 'What battleships are made of.' },
  toyplank: { name: 'Toy plank', hp: 21, mass: 1, ram: 1.2, bounce: 0.3, impact: 1, heat: 1.6, drag: { along: 1, side: 1.5 }, unlock: 0, hidden: true,
              d: 'What wind-up toy ships are made of. Snaps like plastic.' },
  ghostplank: { name: 'Ghost plank', hp: 21, mass: 1, ram: 1.2, bounce: 0.25, impact: 1,   heat: 1.6, drag: { along: 1, side: 1.5 }, unlock: 0, hidden: true,
              d: 'What ghost ships are made of. Spooky, and still splintery.' },
  plank:    { name: 'Pirate plank',   hp: 21,  mass: 1,   ram: 1.2, bounce: 0.25, impact: 1,    heat: 1.6, drag: { along: 1, side: 1.5 }, unlock: 0, hidden: true,
              d: 'What pirate ships are made of.' },

  // Future steering parts. Ready to switch on: uncomment, give it art in js/art.js, done.
  // rudder:   { name: 'Rudder',   hp: 30, mass: 1, ram: 1, bounce: .25, impact: 1, drag: { along: 1, side: 2 }, unlock: 800,
  //             abilities: [{ type: 'rudder', power: 1.5 }], d: 'Steer with left and right.' },
  // thruster: { name: 'Thruster', hp: 35, mass: 1.5, ram: 1, bounce: .25, impact: 1, drag: { along: 1, side: 1 }, unlock: 1200,
  //             abilities: [{ type: 'thruster', force: 140, input: 'up' }], d: 'Push forward with up.' },
});
// ✨ Shiny blocks: a rare version of every block you can get from packs (not the core or the ship's wheel).
// 10% more health and 10% more ram damage; everything else (weight, weaknesses, what an active block does) is the same.
// Each block in a pack has a SHINY_CHANCE chance to come out shiny. Shiny ids are 'shiny_' + the normal id.
export const SHINY_CHANCE = 0.03;
export const SHINY = {}; // normal id -> shiny id
for (const [t, p] of Object.entries(PARTS)) {
  if (p.hidden || t === 'core' || t === 'helm' || p.autodrive || t === 'autoclicker' || p.stageLuck || p.regen || p.active === 'revive') continue; // (no shiny map upgrades or regen blocks)
  const id = 'shiny_' + t;
  PARTS[id] = { ...p, name: 'Shiny ' + p.name.charAt(0).toLowerCase() + p.name.slice(1), hp: Math.round(p.hp * 11) / 10, ram: Math.round(p.ram * 110) / 100,
    magnet: p.magnet ? Math.round(p.magnet * 1.1) : undefined, shiny: true, base: t,
    d: `A rare shiny ${p.name.toLowerCase()}: 10% more health and 10% more ram damage. ` + p.d, tag: '✨ Shiny' };
  SHINY[t] = id;
}
export const baseOf = t => PARTS[t]?.base || t;

// ⚗️ Synthesized blocks (synth-data.js): any valid synthesis id becomes a real block the first time anything looks it up
function synthProxy(defs) {
  const make = (T, k) => {
    if (typeof k !== 'string' || k.charCodeAt(0) !== 115 || k in T || !isSynth(k)) return;
    const R = parseSynth(k); if (!R) return;
    const base = T[R.base]; if (!base) return;
    T[k] = buildSynth(R, base);
  };
  return new Proxy(defs, {
    get(T, k) { make(T, k); return T[k]; },
    has(T, k) { make(T, k); return k in T; },
    getOwnPropertyDescriptor(T, k) { make(T, k); return Object.getOwnPropertyDescriptor(T, k); },
  });
}
// Display order: the wood ladder, then the metal ladder (up to titanium), then everything else
const LADDERS = ['core', 'wood', 'hardwood', 'ironwood', 'yggdrasil', 'iron', 'steel', 'tungsten', 'titanium', 'alien'];
export const ORDER = [...LADDERS, ...Object.keys(PARTS).filter(t => !LADDERS.includes(t))].filter(t => PARTS[t] && !PARTS[t].hidden && !PARTS[t].shiny);
export const SHINY_ORDER = ORDER.filter(t => SHINY[t]).map(t => SHINY[t]);
export const CORE = 'core';

export const BLOCK_COLORS = {
  core: '#d62f2f', helm: '#8a5a2b', wood: '#b9793f', iron: '#a3adb7', bumper: '#2b2b2f', spike: '#9aa3ab', keel: '#3d6b8c',
  ward: '#6d4fb3', titanium: '#8fb3cc', ward2: '#8a64d8', alien: '#7af0c8', yggdrasil: '#5a7a3a', firebumper: '#3a1c18', hardwood: '#7a4a22', ironwood: '#4a3a2e', steel: '#7a8590', tungsten: '#4a5058', plank: '#5b3a1e', longship: '#8a5a2b', hull: '#5d6770',
  ghostplank: '#bfe8d8', toyplank: '#ff5a5a', cannon: '#3a3f46', booster: '#e8742a', bubble: '#5fc8f0', spring: '#d9b13a', horn: '#8fe8c8', repair: '#4f9a4f', autodrive: '#2f8fd4', autosteer: '#4fa8c8', autoclicker: '#e8c23a', lumber: '#a8743a', magnet: '#d8343c', chill: '#6fd3c0', treasure: '#e8b828', regen: '#5ad87a', revive: '#f0d24a',
};
for (const [t, id] of Object.entries(SHINY)) BLOCK_COLORS[id] = BLOCK_COLORS[t];
// (synthesized blocks use their base block's colour)
export const BLOCK_COLOR = t => BLOCK_COLORS[t] || BLOCK_COLORS[parseSynth(t)?.base] || '#b9793f';

/*
  Stages, by distance in metres. theme picks the look and hazards.
  flow    river current strength (px/s)        half   river half-width (px)        bend  how much it winds
  Spawn chances are per 100 × 300 px patch of river:
  rocks, floaters (logs/barrels), pirates, sticky, choc, lava, planets, holes, jets, eddies, coins
  dragons is per 100 px of river (not per patch).
  jet/eddy  strength of those currents.  coinValue  worth of each river coin.
*/
/*
  The course: 10 stages. Stage 1 is always River Run; stages 2-10 are picked at random for every run
  from RANDOM_THEMES (no repeats). A tunnel at the end of each stage hides the change.

  SLOTS = the 5 places on the course: where each starts and how fast/wide/rich the river is there
  (later slots are faster and pay more). THEMES = what a stage looks like and what's in it.
  A theme's hazard numbers are spawn chances per 100 px of river (rocks, floaters, dragons, mosasaurs,
  catapults, elves, throwers, laserCats, sticky/choc/lava/cute zones), or per patch (pirates, vikings, battleships),
  or exact counts spread along the stage (ufoCount, villainCount, kittyCount, waterfallCount, reindeerCount, robotCount,
  wallCount, otterCount, pandaCount). chill: true = a chill stage (no obstacles, nothing attacks, extra coins).
*/
export const SLOTS = [
  { start: 0,     flow: 420, half: 640, bend: 0.5,  jet: 280, eddy: 0,   coinValue: 1, jets: 0.08, eddies: 0,     coins: 0.06 },
  { start: 3200,  flow: 520, half: 600, bend: 0.75, jet: 420, eddy: 360, coinValue: 1, jets: 0.1,  eddies: 0.04,  coins: 0.058 },
  { start: 7600,  flow: 560, half: 610, bend: 0.75, jet: 450, eddy: 400, coinValue: 1, jets: 0.1,  eddies: 0.045, coins: 0.057 },
  { start: 12000, flow: 590, half: 620, bend: 0.7,  jet: 470, eddy: 420, coinValue: 2, jets: 0.1,  eddies: 0.045, coins: 0.056 },
  { start: 16400, flow: 620, half: 610, bend: 0.75, jet: 480, eddy: 440, coinValue: 2, jets: 0.1,  eddies: 0.05,  coins: 0.055 },
  { start: 20800, flow: 650, half: 620, bend: 0.7,  jet: 490, eddy: 450, coinValue: 2, jets: 0.1,  eddies: 0.05,  coins: 0.054 },
  { start: 25200, flow: 680, half: 600, bend: 0.8,  jet: 500, eddy: 460, coinValue: 2, jets: 0.11, eddies: 0.05,  coins: 0.053 },
  { start: 29600, flow: 700, half: 610, bend: 0.8,  jet: 510, eddy: 460, coinValue: 3, jets: 0.11, eddies: 0.045, coins: 0.052 },
  { start: 34000, flow: 720, half: 600, bend: 0.8,  jet: 520, eddy: 470, coinValue: 3, jets: 0.11, eddies: 0.045, coins: 0.051 },
  { start: 38400, flow: 740, half: 600, bend: 0.85, jet: 530, eddy: 480, coinValue: 3, jets: 0.12, eddies: 0.045, coins: 0.05 },
];
export const NORMAL_GOAL = 42800; // metres to the treasure
// River+ runs are longer: River+N adds N stages after stage 10 (River+5 = 15 stages), and they keep getting harder.
// Stage 14 (River+4 and up) is a hard stage; stage 15 (River+5) ends with a big boss guarding the treasure.
export const EXTRA_SLOTS = [
  { start: 42800, flow: 760, half: 600, bend: 0.85, jet: 540, eddy: 490, coinValue: 3, jets: 0.12, eddies: 0.05,  coins: 0.049 },
  { start: 47200, flow: 780, half: 590, bend: 0.9,  jet: 550, eddy: 500, coinValue: 4, jets: 0.12, eddies: 0.05,  coins: 0.048 },
  { start: 51600, flow: 800, half: 590, bend: 0.9,  jet: 560, eddy: 510, coinValue: 4, jets: 0.13, eddies: 0.05,  coins: 0.047 },
  { start: 56000, flow: 820, half: 580, bend: 0.9,  jet: 570, eddy: 520, coinValue: 4, jets: 0.13, eddies: 0.055, coins: 0.046 },
  { start: 60400, flow: 840, half: 580, bend: 0.95, jet: 580, eddy: 530, coinValue: 5, jets: 0.13, eddies: 0.055, coins: 0.045 },
];
export const PLUS_STAGE_LEN = 4400;
export const goalFor = L => NORMAL_GOAL + PLUS_STAGE_LEN * (L || 0); // where the treasure is at River+L
// GOAL is where the current run ends: the treasure normally, or far, far away on the Endless River. Changed only by setGoal.
export let GOAL = NORMAL_GOAL;
export const setGoal = v => { GOAL = v; };
// Endless River: exactly like a normal run, but it doesn't stop at stage 10: it keeps going until your boat sinks.
// Every block of 10 stages follows the normal pattern: hard stages 4 and 7, bosses at 5 and 10, a Crazy Stage at 9.
// Stages past 10 use stage 10's river settings (4,400 m each).
export const ENDLESS = { stages: 150, len: 4400,
  // Economy: past stage 10 the river keeps paying stage 10's top coin value, so the gold earned there (coins and boss
  // bonuses) is tapered so a long Endless run pays about what normal runs pay per minute, never more:
  // stages 11-20 pay 70%, 21-30 pay 50%, 31 and on pay 35%. (The Endless River never pays the finish or treasure bonus.)
  taper: [1, 0.7, 0.5, 0.35] };
export const endlessTaper = si => ENDLESS.taper[Math.min(ENDLESS.taper.length - 1, Math.floor(si / 10))]; // si = stage index (0 = stage 1)

export const THEMES = {
  river:    { name: 'River Run',      rocks: 0.12, floaters: 0.0375,
              land: '#6aa84f', bank: '#e2c98f', water: '#3b9ccc', deep: '#2b7fb0', tree: '#3f7f34' },
  pirate:   { name: 'Pirate Cove',    rocks: 0.12, floaters: 0.04, pirates: 0.018,
              land: '#e8d39a', bank: '#f6eac4', water: '#1fa4b3', deep: '#11808f', tree: '#3c8d3a' },
  // Candy Factory: a chocolate river, the Gingerbread Foreman lobbing gumdrops from the bank (foremanCount),
  // and the Gingerbread Crew floating by on candy inner tubes (crewCount, harmless) and working on the banks
  candy:    { name: 'Candy Factory',  rocks: 0.12, sticky: 0.03, foremanCount: 2, crewCount: 12,
              land: '#ffd6e8', bank: '#fff0f6', water: '#7a4220', deep: '#5a2e14', tree: '#ff4f8b' },
  dragon:   { name: 'Dragon Peaks',   rocks: 0.12, lava: 0.035, dragons: 0.03,
              land: '#3b2f2f', bank: '#5c4b43', water: '#2f5f73', deep: '#234a5a', tree: '#241c1c' },
  space:    { name: 'Star Stream',    rocks: 0.12, planets: 0.012, holes: 0.008,
              land: '#0b0b1e', bank: '#2a1f55', water: '#3b2a7a', deep: '#271b5e', tree: '#ffffff' },
  alien:    { name: 'Alien Skies',    rocks: 0.13, ufoCount: 3,
              land: '#2a1840', bank: '#4b2f6b', water: '#2f9e74', deep: '#21805c', tree: '#8cff5a' },
  prehistoric: { name: 'Primal Waters', rocks: 0.13, floaters: 0.035, mosasaurs: 0.008,
              land: '#4f7a2a', bank: '#9a8a55', water: '#2f7f7a', deep: '#1f5f5c', tree: '#2f6a1f' },
  viking:   { name: 'Viking Fjord',   rocks: 0.12, floaters: 0.03, vikings: 0.022,
              land: '#e9eff3', bank: '#b9c6cf', water: '#3a6f9a', deep: '#28557a', tree: '#2f5a46' },
  medieval: { name: 'Castle Moat',    rocks: 0.12, floaters: 0.02, catapults: 0.045,
              land: '#5f7f3a', bank: '#a39a80', water: '#4a6f6a', deep: '#355550', tree: '#3b5f28' },
  modern:   { name: 'Harbor War',     rocks: 0.1, battleships: 0.0025,
              land: '#4a4f55', bank: '#8a8f95', water: '#2f4f6a', deep: '#1f3a52', tree: '#c9a23a' },
  football: { name: 'Gridiron Rapids', rocks: 0.1, throwers: 0.035,
              land: '#3f8f3a', bank: '#f4f4f4', water: '#2f8fb5', deep: '#22709a', tree: '#1d4f9e' },
  christmas:{ name: 'Jingle Bay',     rocks: 0.11, elves: 0.028, reindeerCount: 4,
              land: '#f4f8fb', bank: '#d9e6ee', water: '#3a7fa8', deep: '#2a6286', tree: '#1f6b3a' },
  villain:  { name: 'Doom Lagoon',    rocks: 0.11, villainCount: 2,
              land: '#2a2238', bank: '#4a3a5e', water: '#3b4f6b', deep: '#2a3a52', tree: '#ff3df0' },
  cats:     { name: 'Cat Chaos',      rocks: 0.12, laserCats: 0.03, cute: 0.03, kittyCount: 3,
              land: '#ffd6e8', bank: '#fff0f6', water: '#7fd0e8', deep: '#5fb3d0', tree: '#ff8fc7' },
  waterfall:{ name: 'Thunder Falls',  rocks: 0.07, waterfallCount: 3, flowMul: 1.15,
              land: '#5d4a3a', bank: '#8a7458', water: '#3f8fb0', deep: '#2c6f8f', tree: '#3f6b2f' },
  scifi:    { name: 'Robo Canal',     rocks: 0.1, robotCount: 2,
              land: '#1a2430', bank: '#3a4a5c', water: '#2a6f8a', deep: '#1d5670', tree: '#3df0ff' },
  castle:   { name: 'Castle Breach',  rocks: 0.06, wallCount: 3,
              land: '#5f7f3e', bank: '#8f8674', water: '#3f6e72', deep: '#2f5559', tree: '#c8342c' },
  // Chill stages: no obstacles, nothing attacks, extra coins. A freebie.
  otters:   { name: 'Otter Lagoon',   rocks: 0, chill: true, otterCount: 16, coins: 0.11,
              land: '#7fbf6a', bank: '#e6d6a8', water: '#4fb3d0', deep: '#3a98b8', tree: '#4f8f3a' },
  flowers:  { name: 'Blossom Brook',  rocks: 0, chill: true, lilies: 0.09, coins: 0.11,
              land: '#9fd47f', bank: '#f6e7c4', water: '#6fc4d8', deep: '#55aac2', tree: '#ff8fc7' },
  pandas:   { name: 'Panda Grove',    rocks: 0, chill: true, pandaCount: 16, coins: 0.11,
              land: '#8fcf6f', bank: '#e9e2c6', water: '#5abccc', deep: '#43a2b4', tree: '#3f9f3a' },
  // ---- 10 more (3.0) ----
  // ghosts = ghost ships (like pirates); throwerKind/laserKind/monsterSkin/zoneSkin/lilySkin reuse a hazard with new looks;
  // strikes = things that fall from the sky at your boat (HAZARDS.strikes); wind = sandstorms that shove you sideways
  haunted:  { name: 'Haunted Bayou',  rocks: 0.1, floaters: 0.03, ghosts: 0.016,
              land: '#2a302a', bank: '#4a4a3a', water: '#2f4a48', deep: '#22383a', tree: '#6a7a5a' },
  volcano:  { name: 'Magma Run',      rocks: 0.1, lava: 0.03, strikes: 'lava',
              land: '#2a1a14', bank: '#4a2a1a', water: '#4a4a4f', deep: '#3a3236', tree: '#ff6a1a' },
  arctic:   { name: 'Frostbite Floes', rocks: 0.13, throwers: 0.03, throwerKind: 'penguin', jets: 0.12,
              land: '#e8f2f8', bank: '#ffffff', water: '#3a8ab0', deep: '#2a6a90', tree: '#5a8aa0' },
  jungle:   { name: 'Jungle Rapids',  rocks: 0.1, floaters: 0.07, throwers: 0.03, throwerKind: 'monkey', jets: 0.14,
              land: '#2f6a2a', bank: '#7a6a3a', water: '#3a8a6a', deep: '#2a6a50', tree: '#1f5a1f' },
  desert:   { name: 'Sandstorm Gulch', rocks: 0.11, wind: true,
              land: '#e0b86a', bank: '#f0d090', water: '#3aa0b0', deep: '#2a8090', tree: '#5a8a3a' },
  sewer:    { name: 'Sewer Sludge',   rocks: 0.08, choc: 0.04, zoneSkin: 'sludge', floaters: 0.05, barrels: true,
              land: '#3a3a36', bank: '#5a5a50', water: '#4a6a3a', deep: '#3a5a2a', tree: '#8aff3a' },
  neon:     { name: 'Neon Canal',     rocks: 0.1, laserCats: 0.03, laserKind: 'turret', jets: 0.1,
              land: '#14101f', bank: '#2a2040', water: '#1f2f5a', deep: '#151f40', tree: '#ff3df0' },
  reef:     { name: 'Megalodon Reef', rocks: 0.1, mosasaurs: 0.008, monsterSkin: 'shark',
              land: '#f0e0b0', bank: '#fff0c8', water: '#1fb0c8', deep: '#1090b0', tree: '#3c8d3a' },
  ducks:    { name: 'Rubber Duck Pond', rocks: 0, chill: true, duckCount: 16, lilies: 0.08, lilySkin: 'bubble', coins: 0.11,
              land: '#e8f4fa', bank: '#ffffff', water: '#7fd0f0', deep: '#5fb8e0', tree: '#ffd23a' },
  storm:    { name: 'Storm Surge',    rocks: 0.1, strikes: 'bolt', jets: 0.12, eddies: 0.06, eddy: 480,
              land: '#3a4a4a', bank: '#5a6a6a', water: '#2a4a5a', deep: '#1f3a48', tree: '#4a6a4a' },
  // ---- 10 more (3.0, part 2): deerSkin = the Christmas reindeer flyers with a new look; wallSkin = Castle Breach walls restyled;
  //      toys = toy pirate ships; dark = only the area around your boat is lit; glitch = a glitchy screen
  kraken:   { name: 'Kraken Deep',    rocks: 0.08, strikes: 'tentacle', eddies: 0.05, eddy: 440,
              land: '#1f2f3a', bank: '#3a4a52', water: '#1a4a6a', deep: '#123a56', tree: '#4a7a6a' },
  ninja:    { name: 'Ninja River',    rocks: 0.1, throwers: 0.035, throwerKind: 'ninja',
              land: '#5a7a4a', bank: '#d8c8a8', water: '#3a8aa0', deep: '#2a7088', tree: '#ffb7d0' },
  toybox:   { name: 'Toy Box Bay',    rocks: 0.11, toys: 0.018,
              land: '#f2e6d0', bank: '#ffffff', water: '#4ab0e8', deep: '#3a98d0', tree: '#ff5a5a' },
  mushroom: { name: 'Mushroom Marsh', rocks: 0.11, choc: 0.04, zoneSkin: 'spores', floaters: 0.03,
              land: '#3a2f4a', bank: '#5a4a6a', water: '#3a5a5a', deep: '#2a4848', tree: '#c84ae8' },
  cave:     { name: 'Crystal Caverns', rocks: 0.12, dark: true, jets: 0.1,
              land: '#16141e', bank: '#2a2636', water: '#1f3a4a', deep: '#162c3a', tree: '#7ae8ff' },
  honey:    { name: 'Honey Hollow',   rocks: 0.09, choc: 0.035, zoneSkin: 'honey', reindeerCount: 4, deerSkin: 'bee',
              land: '#7aaa3a', bank: '#e8d088', water: '#4aa0a0', deep: '#3a8888', tree: '#ffc21a' },
  clockwork:{ name: 'Clockwork Canal', rocks: 0.11, strikes: 'anvil', jets: 0.2, jet: 520,
              land: '#4a3a2a', bank: '#8a6a3a', water: '#3a6a7a', deep: '#2a5462', tree: '#d8a03a' },
  goldrush: { name: 'Gold Rush Gulch', rocks: 0.1, throwers: 0.035, throwerKind: 'cowboy', coins: 0.09,
              land: '#c89a5a', bank: '#e0c088', water: '#4a90a0', deep: '#3a7888', tree: '#6a8a3a' },
  nile:     { name: 'Nile Run',       rocks: 0.1, mosasaurs: 0.009, monsterSkin: 'croc',
              land: '#e8c880', bank: '#f2dca0', water: '#3a9aa8', deep: '#2a8090', tree: '#3c8d3a' },
  // ---- rare treasure stages: about 1 run in 10 gets one (never more than one), swapped in for a random stage.
  //      No obstacles, nothing attacks, lots of coins, and entering one pays out REWARDS.treasureStage gold.
  incagold:  { name: 'El Dorado',        treasure: true, rocks: 0, coins: 0.15, lilies: 0.1, lilySkin: 'idol',
               land: '#2f6a2a', bank: '#d8a83a', water: '#2a8a8a', deep: '#1f7070', tree: '#ffd23a' },
  treasury:  { name: 'The Gold Treasury', treasure: true, rocks: 0, coins: 0.15, lilies: 0.11, lilySkin: 'goldbar',
               land: '#4a4a52', bank: '#c8a24a', water: '#3a6a8a', deep: '#2a5470', tree: '#ffd23a' },
  goldotters:{ name: 'Golden Otter Grotto', treasure: true, rocks: 0, coins: 0.15, otterCount: 18, critterSkin: 'gold', lilies: 0.06, lilySkin: 'coins',
               land: '#7ab84a', bank: '#ffe08a', water: '#4ab8c8', deep: '#36a0b2', tree: '#ffd23a' },
  goldcats:  { name: 'Golden Cat Palace', treasure: true, rocks: 0, coins: 0.15, goldcatCount: 18, lilies: 0.06, lilySkin: 'coins',
               land: '#a83030', bank: '#ffd23a', water: '#3a9ab0', deep: '#2a8098', tree: '#ffd23a' },
  diamonds:  { name: 'Diamond Mine',     treasure: true, rocks: 0, coins: 0.15, lilies: 0.12, lilySkin: 'diamond',
               land: '#2a2a3a', bank: '#8ab8d8', water: '#2a5a8a', deep: '#1f4a74', tree: '#bfefff' },
  digital:  { name: 'Digital Domain', rocks: 0.08, wallCount: 3, wallSkin: 'firewall', glitch: true,
              land: '#0a0f14', bank: '#14303a', water: '#0f2a3a', deep: '#0a1f2c', tree: '#3dff9a' },
};
// Max Fun: 50 more random stages and 10 hard ones (mega-themes.js)
import { isSynth, parseSynth, buildSynth } from './synth-data.js';
import { MEGA_THEMES, MEGA_RANDOM, HARD_THEMES } from './game/mega-themes.js';
import { MORE_TREASURE_KEYS } from './game/more-themes.js';
import { S300_TREASURE_KEYS } from './game/stages-300.js';
Object.assign(THEMES, MEGA_THEMES);
export const TREASURE_THEMES = ['incagold', 'treasury', 'goldotters', 'goldcats', 'diamonds', 'gnomeyachts', 'gnomebling', 'gnomeluau', ...MORE_TREASURE_KEYS, ...S300_TREASURE_KEYS];
export const TREASURE_CHANCE = 0.1; // chance a run gets one treasure stage (at most one)
// Map upgrades: each Chill block on your boat = +2% (max 20%), each Treasure block = +1% (max 10%) per eligible random stage
export const STAGE_LUCK = { chill: { per: 0.02, max: 0.2 }, treasure: { per: 0.01, max: 0.1 } };
export const RANDOM_THEMES = ['pirate', 'candy', 'dragon', 'space', 'alien', 'prehistoric', 'viking', 'medieval', 'modern',
  'football', 'christmas', 'villain', 'cats', 'waterfall', 'scifi', 'castle', 'otters', 'flowers', 'pandas',
  'haunted', 'volcano', 'arctic', 'jungle', 'desert', 'sewer', 'neon', 'reef', 'ducks', 'storm',
  'kraken', 'ninja', 'toybox', 'mushroom', 'cave', 'honey', 'clockwork', 'goldrush', 'nile', 'digital', ...MEGA_RANDOM, ...HARD_THEMES];

// A course from a list of 5 themes: each slot's river numbers plus the theme's look and hazards
// extra = true: stages past 10 use EXTRA_SLOTS (River+ runs); otherwise stage 10's settings (the Endless River)
export function buildCourse(themes, extra = false) {
  const last = SLOTS[SLOTS.length - 1];
  return themes.map((t, i) => {
    const sl = SLOTS[i] || (extra && EXTRA_SLOTS[i - SLOTS.length]) || { ...last, start: last.start + (i - SLOTS.length + 1) * ENDLESS.len }, th = THEMES[t];
    return { ...sl, ...th, theme: t, start: sl.start, flow: sl.flow * (th.flowMul || 1) };
  });
}
// The fixed course used outside a run (e.g. before the first launch)
export const STAGES = buildCourse(['river', 'pirate', 'candy', 'dragon', 'space', 'alien', 'prehistoric', 'viking', 'medieval', 'modern']);

// Block packs: the ONLY way to get new blocks (runs don't give any). Each pack opens the first time you reach its
// stage, and drops a handful of blocks (PACK_COUNT: the Driftwood Crate 5 to 10, every other pack 5 to 7), picked by weight from its list.
// Legendary Trove: its first block is always an active block (or the coin magnet).
export const PACK_COUNT = { // how many blocks a pack drops, and how likely each amount is
  starter: [[5, 0.25], [6, 0.22], [7, 0.18], [8, 0.15], [9, 0.12], [10, 0.08]], // Driftwood Crate: 5 to 10
  normal:  [[5, 0.5], [6, 0.35], [7, 0.15]],                                   // every other pack: 5 to 7
};
export const packCount = p => (p.stage === 0 ? PACK_COUNT.starter : PACK_COUNT.normal);
// stage: opens when you first reach it on the River. plus: opens when you beat the River+ before it instead (plus 3: win River+2)
export const PACKS = [
  { name: 'Driftwood Crate', stage: 0, cost: 300,   cls: 'b0', weights: { wood: 50, iron: 30, bumper: 20 } },
  { name: 'Iron Chest',      stage: 4, cost: 1500,  cls: 'b1', weights: { hardwood: 24, steel: 24, keel: 13, spike: 13, iron: 9, bumper: 9 } },
  { name: 'Tungsten Vault',  stage: 7, cost: 4000,  cls: 'h3', weights: { tungsten: 24, steel: 20, ward: 18, hardwood: 10, spike: 9, keel: 7 } },
  { name: 'Titanium Hoard',  stage: 9, plus: 3, cost: 9000,  cls: 'b4', weights: { ironwood: 32, titanium: 32, tungsten: 14, ward: 14, magnet: 4, cannon: 2, booster: 2 } },
  { name: 'Legendary Trove', stage: 9, plus: 3, cost: 25000, cls: 'b5', legendary: true, weights: { titanium: 40, ironwood: 40, ward: 20 } },
  // the top tier: `ultra` = ultra-rare blocks and the chance (per pack) that one of them replaces a block
  { name: 'Phantom Vault',   stage: 9, plus: 5, cost: 75000, cls: 'b6', ultra: { horn: 0.05 }, weights: { alien: 18, yggdrasil: 18, firebumper: 16, ward2: 14, chill: 11, regen: 8, treasure: 8, revive: 7 } },
];
export const LEGENDARY = ['cannon', 'booster', 'bubble', 'spring', 'repair', 'lumber', 'magnet']; // (Phantom Vault blocks, like the Ghost Horn and Revive block, never come from here)
export const packUnlockAt = p => SLOTS[p.stage].start; // metres
// Active blocks in the Shop, and the price of active slots 2 and 3 (everyone starts with 1)
export const SPECIAL_SHOP = { autosteer: 50000, autodrive: 250000, autoclicker: 250000 }; // only sold in the Shop
export const SPECIAL_PLUS = { autodrive: 3, autoclicker: 3 };          // River+ level you must have unlocked to buy it
export const ACTIVE_SHOP = { cannon: 20000, booster: 16000, bubble: 24000, spring: 16000, repair: 28000, lumber: 18000 };
export const SLOT_PRICES = [24000, 60000];
// Special (passive) blocks sold one at a time in the Shop
export const BLOCK_SHOP = {}; // (blocks only come from packs now)
export const ACTIVES = {
  // the cannon fires by itself: a spread of `balls` from every cannon at the nearest obstacle ahead of where you're heading
  cannon:  { cd: 5,  dmg: 120, speed: 950, range: 1150, rock: 220, monster: 110, log: 200, balls: 3, spread: 0.13, auto: true },
  booster: { cd: 6,  speed: 720, side: 560, time: 2 },
  bubble:  { cd: 22, time: 6, hp: 160 },   // a solid bubble: lasts up to `time` s, pops after soaking up `hp` damage
  spring:  { cd: 14, reach: 2200, speed: 1100 }, // Tow magnet (kept the id 'spring'): pulls coins and sponsor boxes within `reach` px
  horn:    { cd: 23, time: 15, noStackCd: true }, // extra Ghost Horns add more ships, not a faster recharge
  revive:  { cd: 60, noStackCd: true },  // brings back 1 destroyed block per Revive block on the boat (3 max)
  repair:  { cd: 20, n: 10, more: 5 },     // fully repairs n random damaged blocks (+more per extra bench)
  // lumber launcher: n wood blocks fanned out over `spread` radians (each side), flying for `fly` seconds before they land
  lumber:  { cd: 10, n: 20, speed: 820, spread: 0.5, fly: 0.85 },
};

export const STARTER = { slow: true, coins: 0, best: 0, treasures: 0, seen: { river: true }, hadPacks: [], beaten: {}, stats: {}, slots: 1, inv: { wood: 20, helm: 5 } }; // new games start with the one ship's wheel you'll ever need (already on the starter boat: see starterDesign in save.js)

export const WORLD = {
  W: 960, H: 540,   // view size in world pixels
  PX: 8,            // world pixels per metre
  START_X: 160,
  MOBS_PER_STAGE: 6, // most attackers (ships, monsters, bank shooters) that can appear in one stage
  ZOOM: 0.72,       // camera zoom (lower = see more of the river)
  MID_Y: 0,         // river centre line baseline
};

export const PHYSICS = {
  STEP: 1 / 120,        // fixed physics step (s)
  WATER_DRAG: 0.9,      // force per (px/s) of water speed difference, per block
  ANGULAR_DAMP: 0.2,    // extra spin damping
  BANK_HARDNESS: 0.45,  // banks are softer than rocks
  DAMAGE_THRESHOLD: 60, // impacts slower than this (px/s) do no damage
  DAMAGE_SCALE: 0.3,    // damage per px/s above the threshold (a hard 300 px/s hit = 72, before the block's impact %)
  BANK_JET_CHANCE: 0.1,  // chance per 100 px, per bank, of a fast current that shoots boats back to mid-river (every stage)
  BANK_JET_POWER: 2,     // its strength compared with the centre current
  CONTACT_DAMAGE: 12,   // damage per second to a block for as long as it touches a rock or log
  FRICTION: 0.2,
  MAX_SPEED: 1500,
  OBSTACLE_HIT: 0.45,   // obstacle damage per px/s of impact, times the block's ram
  GRIND: 7,             // obstacle damage per second for each block pressing on it, times ram
  LOG: { safe: 25, hit: 0.6, grind: 10 }, // logs and barrels: damage per px/s of impact above `safe`, and per second pressed on something
  SHEAR_BANDS: 0.3,     // strength of faster/slower bands in the water (makes boats spin)
};

// Stage hazards
export const HAZARDS = {
  // Pirate ships: 8 planks. They can't sail faster than the river: they slow down (brake = share of the
  // current they keep) and drift up/down (side px/s) to get in your way. push limits their strength.
  // A ship sinks when only sinkAt blocks or fewer are left. hardness = how hard ship-vs-ship hits are.
  // layout = plank positions [column, row]; higher column = bow (front). 16 planks, boat shaped:
  //   ███
  //   █████>
  //   █████>
  //   ███
  // loot = share of the old reward (3 coins of the stage's value) a sunk ship drops, as 1-value coins (at least 1)
  pirate:   { brake: 0.25, side: 70, push: 260, chaseRange: 1500, hardness: 0.5, sinkAt: 4, coins: 3, loot: 0.2,
              layout: [[0, 0], [1, 0], [2, 0],
                       [0, 1], [1, 1], [2, 1], [3, 1], [4, 1],
                       [0, 2], [1, 2], [2, 2], [3, 2], [4, 2],
                       [0, 3], [1, 3], [2, 3]] },
  sticky:   { grip: 0.08, drag: 3 },   // inside sticky candy, blocks move at grip × the current and are held 3× harder
  choc:     { dps: 9 },                // damage per second to EXPOSED blocks (open side) in chocolate
  lava:     { dps: 24 },               // damage per second to EXPOSED blocks (open side) in lava, × the block's heat
  dragon:   { every: 2.3, life: 14, fireSpeed: 430, fireDamage: 34, size: 3, fireSize: 2 }, // size: how big dragons are drawn; fireSize: fireball size (and its hit and splash area)
  planet:   { pull: 9000 },
  hole:     { pull: 42000, coreRadius: 55, dps: 70 },

  // ---- stage enemies ----
  // Viking longships: like pirate ships but longer, tougher and much more aggressive sideways
  // Boarders: when a longship gets within boardRange of you, a viking jumps onto an outer block of your boat
  // every `every` seconds (up to `crew` per ship). Each one chops for `stay` seconds (dps damage per second,
  // times the block's ship value, so round shields shrug them off), then disappears.
  viking:   { brake: 0.15, side: 130, push: 380, chaseRange: 1600, hardness: 0.7, sinkAt: 6, coins: 4, loot: 0.3, part: 'longship',
              boardRange: 340, every: 1.6, crew: 4, jump: 0.7, stay: 10, dps: 6, maxAboard: 8,
              layout: [[1, 0], [2, 0], [3, 0], [4, 0], [5, 0], [6, 0],
                       [0, 1], [1, 1], [2, 1], [3, 1], [4, 1], [5, 1], [6, 1], [7, 1], [8, 1],
                       [1, 2], [2, 2], [3, 2], [4, 2], [5, 2], [6, 2]] },
  // Battleships: 200 steel blocks (10 rows, boat shaped). Slow to turn, hit very hard, and fire shells from 4 turrets.
  // A battleship sinks once it is down to sinkAt blocks.
  battleship: { brake: 0.3, side: 50, push: 300, chaseRange: 2000, hardness: 0.9, sinkAt: 160, coins: 6, loot: 1, part: 'hull',
              gunRange: 1200, every: 2.4, shellTime: 1.3, shellDamage: 42, shellRadius: 54, turrets: [-170, -70, 80, 180],
              layout: [[2,0],[3,0],[4,0],[5,0],[6,0],[7,0],[8,0],[9,0],[10,0],[11,0],[12,0],[13,0],[14,0],[15,0],[16,0],[1,1],[2,1],[3,1],[4,1],[5,1],[6,1],[7,1],[8,1],[9,1],[10,1],[11,1],[12,1],[13,1],[14,1],[15,1],[16,1],[17,1],[18,1],[0,2],[1,2],[2,2],[3,2],[4,2],[5,2],[6,2],[7,2],[8,2],[9,2],[10,2],[11,2],[12,2],[13,2],[14,2],[15,2],[16,2],[17,2],[18,2],[19,2],[20,2],[0,3],[1,3],[2,3],[3,3],[4,3],[5,3],[6,3],[7,3],[8,3],[9,3],[10,3],[11,3],[12,3],[13,3],[14,3],[15,3],[16,3],[17,3],[18,3],[19,3],[20,3],[21,3],[22,3],[0,4],[1,4],[2,4],[3,4],[4,4],[5,4],[6,4],[7,4],[8,4],[9,4],[10,4],[11,4],[12,4],[13,4],[14,4],[15,4],[16,4],[17,4],[18,4],[19,4],[20,4],[21,4],[22,4],[0,5],[1,5],[2,5],[3,5],[4,5],[5,5],[6,5],[7,5],[8,5],[9,5],[10,5],[11,5],[12,5],[13,5],[14,5],[15,5],[16,5],[17,5],[18,5],[19,5],[20,5],[21,5],[22,5],[0,6],[1,6],[2,6],[3,6],[4,6],[5,6],[6,6],[7,6],[8,6],[9,6],[10,6],[11,6],[12,6],[13,6],[14,6],[15,6],[16,6],[17,6],[18,6],[19,6],[20,6],[21,6],[22,6],[0,7],[1,7],[2,7],[3,7],[4,7],[5,7],[6,7],[7,7],[8,7],[9,7],[10,7],[11,7],[12,7],[13,7],[14,7],[15,7],[16,7],[17,7],[18,7],[19,7],[20,7],[1,8],[2,8],[3,8],[4,8],[5,8],[6,8],[7,8],[8,8],[9,8],[10,8],[11,8],[12,8],[13,8],[14,8],[15,8],[16,8],[17,8],[18,8],[2,9],[3,9],[4,9],[5,9],[6,9],[7,9],[8,9],[9,9],[10,9],[11,9],[12,9],[13,9],[14,9],[15,9],[16,9]] },
  // UFOs hover over you, lock a tractor beam on, lift your boat and drop it on the nearest rock ahead.
  // Only exposed (outer) blocks take drop damage.
  // lockTime = seconds to lock on (+ jamPer for every beam jammer). jamMax jammers = can't grab you at all.
  ufo:      { range: 150, lockTime: 1.6, jamPer: 0.7, jamMax: 6, carry: 1.7, dropDamage: 58, life: 22, rest: 5, seek: 1300 },
  // Mosasaurs stalk next to you, then lunge and bite. Blocks bite back a little (their ram); bone spikes a lot.
  // size = drawing and reach scale (3 = three times the original size)
  mosasaur: { size: 4.6, hp: 170, stalk: [2, 3.5], lunge: 560, bite: 96, life: 30, coins: 3 },
  // Catapults on the banks lob boulders at where you're going to be. Boulders that miss become rocks.
  // ---- new stages ----
  // Gridiron Rapids: quarterbacks on the banks throw footballs straight at you (a hit also shoves the boat)
  football: { range: 950, every: 2.4, speed: 640, damage: 30, push: 150, radius: 12, life: 2.4 },
  // Jingle Bay: reindeer fly across dropping presents, elves on the banks toss them.
  // A present that hits your boat explodes (outer blocks only); one that misses bursts into coins.
  reindeer: { speed: 300, dropEvery: 0.55, flight: 1.0, damage: 60, radius: 42, coins: 2 },
  elf:      { range: 900, every: 2.8, flight: 1.3, damage: 50, radius: 40, spread: 60, coins: 2 },
  // Doom Lagoon: a supervillain hovers ahead and fires homing missiles. Each beam jammer weakens their homing
  // (jamPer of the turning power); missiles that hit a rock explode on it instead of you.
  villain:  { life: 26, every: 2.6, missileSpeed: 340, turn: 2.4, missileLife: 5, damage: 42, radius: 44, jamPer: 0.16 },
  // Cat Chaos: laser cats on the banks charge (a warning line) then fire. Laser damage uses each block's heat value.
  // Cuteness overload zones slow you down; jetpack kitties zoom across leaving a trail of coins.
  laserCat: { range: 900, every: 3.6, charge: 1.1, fire: 0.35, dps: 150, width: 16 },
  cute:     { grip: 0.35, drag: 1.5 },
  kitty:    { speed: 520, coinEvery: 60 },
  // Thunder Falls: going over a waterfall drops the boat onto the rocks below. Blocks that land on a rock take
  // `damage` × their impact × drop values. There are gaps between the rocks: steer for them!
  waterfall:{ damage: 95, fall: 0.7, rocks: 7 },
  // Robo Canal: a giant robot wades ahead of you. It stomps (a shockwave ring that hits outer blocks as it passes)
  // and sweeps an eye laser (damage uses each block's heat value, like the cat lasers).
  robot:    { life: 30, keep: 560, stompEvery: 3.4, waveSpeed: 360, waveMax: 440, waveDamage: 18,
              laserEvery: 4.8, charge: 1.0, fire: 0.45, dps: 120, width: 20 },
  // Castle Breach: castle walls across the river. Stone wall blocks are tough, the wooden gate in each wall is weaker:
  // steer for the gate, or ram straight through.
  castle:   { wallHp: 130, gateHp: 55, gate: 200 },

  // Boulders only damage exposed (outer) blocks.
  catapult: { range: 1000, every: 3.2, flight: 1.6, damage: 250, radius: 48, spread: 50 },
};
// Ghost ships: pirate ships made of ghostly planks
HAZARDS.ghost = { ...HAZARDS.pirate, part: 'ghostplank' };
// Things falling from the sky at your boat (Magma Run lava bombs, Storm Surge lightning): every = seconds between them,
// warn = seconds of warning ring before it lands, dmg/rad = damage and blast radius (only outer blocks get hit)
HAZARDS.strikes = { lava: { every: 2.6, warn: 1.4, dmg: 55, rad: 52 }, bolt: { every: 2.2, warn: 1.1, dmg: 65, rad: 44 },
  tentacle: { every: 2.4, warn: 1.3, dmg: 60, rad: 60 }, anvil: { every: 2.6, warn: 1.2, dmg: 70, rad: 40 } };
// Toy pirate ships (Toy Box Bay): like pirates, made of bright toy planks
HAZARDS.toy = { ...HAZARDS.pirate, part: 'toyplank' };
// Sandstorm Gulch: gusts come and go; while one blows, the boat is pushed sideways (accel px/s²) and the view fills with sand
HAZARDS.wind = { calm: [5, 9], gust: [4, 6], accel: 140 };


// River coin looks by value
export const COIN_TIERS = {
  1: { name: 'Bronze', fill: '#c98a4b', edge: '#7a4a1f' },
  2: { name: 'Silver', fill: '#d6dde4', edge: '#7f8a95' },
  3: { name: 'Gold', fill: '#ffc83d', edge: '#a86f0c' },
  4: { name: 'Ruby', fill: '#ff5a6e', edge: '#8e1e30' },
  5: { name: 'Diamond', fill: '#8fe3ff', edge: '#2a7fa6' },
  6: { name: 'Emerald', fill: '#4fe08a', edge: '#1b7a45' },
  7: { name: 'Platinum', fill: '#f2f4ff', edge: '#8b8fb8' },
};

// (NO LONGER USED: runs don't give blocks, packs are the only source.) Free blocks at the end of EVERY run: `count` random picks for the stage the run ended in and for
// every stage before it, from that stage number's list.
export const STAGE_REWARDS = { // (no longer used: runs don't give blocks)
  count: 0,
  // by stage number (1-5), whatever the theme. Active blocks never come from stage rewards.
  bySlot: [['wood', 'iron', 'bumper'], ['iron', 'bumper', 'spike'], ['iron', 'spike', 'keel'], ['iron', 'spike', 'keel', 'ward'], ['keel', 'ward', 'spike'],
    ['keel', 'ward', 'spike', 'titanium'], ['ward', 'spike', 'titanium'], ['ward', 'titanium'], ['ward', 'titanium'], ['titanium']],
};

// Coins come from the river (and sunk pirates drop coins into it), plus the treasure.
// noWheel: bonus for launching without a ship's wheel: extra share of river coins (noWheelBlocks and freeOnUnlock are no longer used: runs don't give blocks)
export const REWARDS = {
  treasureStage: 1000,
  firstBeat: 200,       // the first time you ever beat a stage (each stage type pays once); never boosted by anything // gold paid out the moment you enter a treasure stage
  finish: 2500,        // gold paid out automatically for reaching the end of all 10 stages
  noWheelCoins: 0.25, noWheelBlocks: 2, freeOnUnlock: 3, treasureFirst: 500, treasureRepeat: 250,
};
