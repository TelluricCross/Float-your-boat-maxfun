// Max Fun: 50 more random stages and 10 hard stages (settings only: no imports, so config.js can load it).
// The usual theme keys work here (rocks, floaters, throwers + throwerKind, mosasaurs + monsterSkin, strikes, jets, ...).
// New keys:
//   decor       which scenery drawer the banks use (mega-art.js), decor2 = its second colour
//   rockStyle   which existing rock look to use
//   bisonCount  herds that charge across the river (mega-hazards.js); herd = which animal (bison, zebra, muskox, camel, sheep)
//   ground      the river is dry land instead of water: grass, savanna, snow, sand or meadow (drawn by mega-hazards.js)
//   hard        a HARD stage, built to wreck particular kinds of block (at most 2 per run, never before stage 4)
//   gelCount, rustCount, termiteCount, pylonCount, wallRows, acid, bolts, spikedBanks: the hard-stage hazards (mega-hazards.js)
import { NEW_THEMES, NEW_LINES } from './new-themes.js';
import { FISH_STAGES, FISH_STAGE_LINES } from './fish-stages.js';
import { GNOME_THEMES, GNOME_TREASURE, GNOME_LINES } from './gnome-themes.js';
import { MORE_THEMES, MORE_TREASURE, MORE_LINES } from './more-themes.js';
import { S300, S300_TREASURE, S300_LINES } from './stages-300.js';
const T = (name, rockStyle, decor, decor2, colors, hz = {}) => ({ name, rockStyle, decor, decor2, ...colors, ...hz });
const C = (land, bank, water, deep, tree) => ({ land, bank, water, deep, tree });

export const MEGA_THEMES = {
  bison:      T('Bison Plains', 'river', 'grass', '#ffd23a', C('#7ab84a', '#9a8a4a', '#6cc04a', '#58ac3a', '#5a9a3a'), { rocks: 0.1, bisonCount: 3, ground: 'grass' }),
  zebracross: T('Zebra Crossing', 'desert', 'acacia', '#c8a05a', C('#c8a858', '#a88a48', '#d8bc62', '#c8a850', '#6a8a3a'), { rocks: 0.09, bisonCount: 3, herd: 'zebra', ground: 'savanna' }),
  tundra:     T('Musk Ox Tundra', 'arctic', 'pine', '#ffffff', C('#dfe8ee', '#b8c8d4', '#f2f6fa', '#e2eaf2', '#3a6a4a'), { rocks: 0.1, bisonCount: 3, herd: 'muskox', ground: 'snow' }),
  dunes:      T('Camel Dunes', 'desert', 'cactus', '#ff6a8a', C('#e8c070', '#c89a50', '#f0cc80', '#e2bc6c', '#4a8a3a'), { rocks: 0.08, bisonCount: 3, herd: 'camel', ground: 'sand' }),
  meadow:     T('Sheep Meadow', 'river', 'flower', '#ff8fc7', C('#8ad05a', '#a08a50', '#7ccc52', '#6abc44', '#4a9a3a'), { rocks: 0.08, bisonCount: 4, herd: 'sheep', ground: 'meadow' }),
  savanna:    T('Savanna Run', 'desert', 'acacia', '#c8a05a', C('#d8b86a', '#f0d898', '#4aa0b0', '#3a8898', '#6a8a3a'), { rocks: 0.09, mosasaurs: 0.008, monsterSkin: 'croc', throwers: 0.025, throwerKind: 'monkey' }),
  bamboo:     T('Bamboo Bend', 'ninja', 'bamboo', '#9ad85a', C('#5a8a3a', '#d8c8a0', '#3a9aa0', '#2a8088', '#6ac83a'), { rocks: 0.1, throwers: 0.03, throwerKind: 'ninja', floaters: 0.04 }),
  tulips:     T('Tulip Canals', 'river', 'windmill', '#ff5a7a', C('#7ac85a', '#e8dcb8', '#4aa8d0', '#3a90b8', '#ff5a7a'), { rocks: 0.09, floaters: 0.05, lilies: 0.04, wind: true }),
  pinewood:   T('Pinewood Creek', 'river', 'pine', '#2f6a3a', C('#4f8a4a', '#c8b88a', '#3a90b0', '#2a7898', '#2f6a3a'), { rocks: 0.11, floaters: 0.07, jets: 0.12 }),
  canyon:     T('Red Rock Canyon', 'desert', 'mesa', '#c8583a', C('#c8784a', '#e0a070', '#3a98a8', '#2a8090', '#a84a2a'), { rocks: 0.16, jets: 0.14 }),
  glacier:    T('Glacier Gorge', 'arctic', 'iceberg', '#bfefff', C('#e6f2fa', '#ffffff', '#3a88b8', '#2a6a98', '#8ac8e8'), { rocks: 0.14, throwers: 0.025, throwerKind: 'penguin', eddies: 0.05, eddy: 420 }),
  aurora:     T('Aurora Fjord', 'arctic', 'pine', '#7affc8', C('#dfe8f2', '#f6fafc', '#2a5a8a', '#1f4670', '#2f5a46'), { rocks: 0.11, vikings: 0.02 }),
  bayou:      T('Gator Bayou', 'haunted', 'cypress', '#5a7a4a', C('#3a4a2a', '#5a5a3a', '#3a5a4a', '#2a4a3a', '#5a7a4a'), { rocks: 0.08, mosasaurs: 0.01, monsterSkin: 'croc', floaters: 0.05 }),
  coralking:  T('Coral Kingdom', 'reef', 'coral', '#ff7aa8', C('#f6e0b8', '#fff2d0', '#1ab8d0', '#109ab8', '#ff7aa8'), { rocks: 0.1, mosasaurs: 0.006, monsterSkin: 'shark', lilies: 0.04, lilySkin: 'bubble' }),
  abyss:      T('The Abyss', 'kraken', 'coral', '#3a5aff', C('#0a1420', '#1a2a3a', '#0f2a4a', '#081a32', '#3a5aff'), { rocks: 0.08, dark: true, strikes: 'tentacle' }),
  moon:       T('Moon River', 'space', 'crater', '#c8c8d8', C('#2a2a3a', '#8a8aa0', '#3a3a6a', '#2a2a52', '#d8d8e8'), { rocks: 0.1, planets: 0.01, holes: 0.004 }),
  mars:       T('Red Planet', 'alien', 'crater', '#e86a3a', C('#8a3a22', '#c8603a', '#3a6a8a', '#2a5270', '#ff8a4a'), { rocks: 0.11, ufoCount: 3, wind: true }),
  comet:      T('Comet Tail', 'space', 'crystal', '#9ad8ff', C('#10102a', '#2a2a5a', '#2a2a6a', '#1a1a4e', '#9ad8ff'), { rocks: 0.08, strikes: 'lava', planets: 0.008 }),
  crystal:    T('Crystal Springs', 'cave', 'crystal', '#c88aff', C('#2a2440', '#4a3a6a', '#3a7aa0', '#2a6088', '#c88aff'), { rocks: 0.13, jets: 0.12 }),
  glowshroom: T('Glowshroom Grotto', 'mushroom', 'shroom', '#5affd8', C('#1a1630', '#2a2440', '#1f3a4a', '#162c3a', '#5affd8'), { rocks: 0.1, dark: true, choc: 0.03, zoneSkin: 'spores' }),
  madlab:     T('Mad Lab', 'scifi', 'gear', '#5aff8a', C('#2a3038', '#4a5460', '#3a7a6a', '#2a6050', '#5aff8a'), { rocks: 0.09, robotCount: 2, choc: 0.03, zoneSkin: 'sludge' }),
  steelmill:  T('Steel Mill', 'clockwork', 'gear', '#ff8a2a', C('#3a3a3e', '#6a6a70', '#3a5a6a', '#2a4a58', '#ff8a2a'), { rocks: 0.1, strikes: 'anvil', jets: 0.14 }),
  cybercity:  T('Cyber City', 'neon', 'neonsign', '#ff3df0', C('#100c1e', '#241c3a', '#1a2a5a', '#121e44', '#3df0ff'), { rocks: 0.09, laserCats: 0.03, laserKind: 'turret', glitch: true }),
  arcade:     T('Retro Arcade', 'toybox', 'neonsign', '#ffe25a', C('#1a1430', '#2a2048', '#2a3a7a', '#1e2c62', '#ff5ad8'), { rocks: 0.1, toys: 0.016, laserCats: 0.02, laserKind: 'turret' }),
  bigtop:     T('Big Top Bay', 'toybox', 'tent', '#ffffff', C('#e8d0a8', '#fff0d8', '#4ab0e0', '#3a98c8', '#e8323c'), { rocks: 0.1, catapults: 0.03 }),
  icecream:   T('Ice Cream Inlet', 'candy', 'cone', '#ff9ac8', C('#ffe6f0', '#fff6fa', '#a8e0f0', '#88cce0', '#8ad8ff'), { rocks: 0.11, sticky: 0.035, kittyCount: 2 }),
  bakery:     T('Bakery Brook', 'honey', 'cupcake', '#ff7ab8', C('#f2dcc0', '#fff0e0', '#c8885a', '#a86a40', '#ff7ab8'), { rocks: 0.1, choc: 0.03, zoneSkin: 'honey', foremanCount: 1 }),
  teaparty:   T('Tea Party Pond', 'toybox', 'teacup', '#7ad8ff', C('#c8e6b8', '#f6f2e6', '#b8885a', '#986a40', '#ff8ac8'), { rocks: 0.09, cute: 0.03, throwers: 0.025 }),
  library:    T('Haunted Library', 'haunted', 'books', '#c8343c', C('#2a2028', '#4a3a3a', '#2a3a4a', '#1e2a38', '#c8a05a'), { rocks: 0.09, ghosts: 0.014, dark: true }),
  graveyard:  T('Graveyard Gulch', 'haunted', 'tomb', '#9aa0a8', C('#2a3028', '#4a4a40', '#2f4440', '#22343a', '#6a7a5a'), { rocks: 0.09, ghosts: 0.016, strikes: 'bolt' }),
  pumpkin:    T('Pumpkin Patch', 'haunted', 'pumpkin', '#ff8a1a', C('#4a3a24', '#7a6040', '#3a5048', '#2a3e38', '#ff8a1a'), { rocks: 0.09, floaters: 0.05, ghosts: 0.01 }),
  samurai:    T('Samurai Shores', 'ninja', 'pagoda', '#c8343c', C('#6a8a4a', '#e0d0b0', '#3a8aa8', '#2a7090', '#ffb7d0'), { rocks: 0.1, throwers: 0.035, throwerKind: 'ninja' }),
  pharaoh:    T("Pharaoh's Pass", 'nile', 'pyramid', '#e8c870', C('#e6c27a', '#f2dca0', '#3a9aa8', '#2a8090', '#3c8d3a'), { rocks: 0.1, mosasaurs: 0.008, monsterSkin: 'croc', wind: true }),
  atlantis:   T('Lost Atlantis', 'reef', 'column', '#e6f0ff', C('#c8d8e0', '#e6f0f6', '#1a9ac8', '#107ab0', '#7ad8c8'), { rocks: 0.1, mosasaurs: 0.007, monsterSkin: 'shark', jets: 0.12 }),
  skyisles:   T('Sky Islands', 'storm', 'cloud', '#ffffff', C('#bfe0ff', '#ffffff', '#4ab0f0', '#3a98e0', '#7ac85a'), { rocks: 0.08, waterfallCount: 2, reindeerCount: 3 }),
  thunder:    T('Thunderhead', 'storm', 'cloud', '#5a6a7a', C('#4a5a6a', '#6a7a8a', '#2a4a62', '#1f3a50', '#ffe25a'), { rocks: 0.1, strikes: 'bolt', eddies: 0.06, eddy: 460 }),
  swamp:      T('Stinky Swamp', 'sewer', 'cypress', '#8aaa3a', C('#3a4a28', '#5a6038', '#4a6a3a', '#3a5a2a', '#8aaa3a'), { rocks: 0.08, choc: 0.04, zoneSkin: 'sludge', floaters: 0.04 }),
  junkyard:   T('Junkyard Jaunt', 'clockwork', 'junk', '#c8783a', C('#4a4640', '#6a645a', '#4a6060', '#3a4e4e', '#c8783a'), { rocks: 0.1, floaters: 0.06, barrels: true, strikes: 'anvil' }),
  smugglers:  T("Smuggler's Strait", 'pirate', 'crate', '#8a5a2b', C('#d8c89a', '#f0e2b8', '#1f8aa0', '#146e84', '#3c8d3a'), { rocks: 0.1, pirates: 0.016, ghosts: 0.008 }),
  navybay:    T('Battleship Bay', 'modern', 'crate', '#5a6470', C('#4a5058', '#8a9098', '#2f4f6a', '#1f3a52', '#c9a23a'), { rocks: 0.09, battleships: 0.003, pirates: 0.01 }),
  dinodelta:  T('Dino Delta', 'prehistoric', 'fern', '#3a8a2a', C('#4a7a2a', '#9a8a55', '#2f7f7a', '#1f5f5c', '#2f6a1f'), { rocks: 0.12, mosasaurs: 0.009, floaters: 0.04 }),
  waspnest:   T('Wasp Nest', 'honey', 'flower', '#ffd23a', C('#7aaa3a', '#e8d088', '#4aa0a0', '#3a8888', '#ffc21a'), { rocks: 0.09, reindeerCount: 5, deerSkin: 'bee', choc: 0.02, zoneSkin: 'honey' }),
  gnomes:     T('Gnome Glen', 'river', 'flower', '#ff5a5a', C('#7ac85a', '#e6d6a8', '#4ab0c8', '#3a98b0', '#ff5a5a'), { rocks: 0.11, tosserCount: 4, tosser: 'gnome', gnomeTubeCount: [11, 20] }),
  farmyard:   T('Farmyard Float', 'river', 'hay', '#e8c85a', C('#9ac85a', '#e8d8a0', '#4aa8c8', '#3a90b0', '#c8343c'), { rocks: 0.09, floaters: 0.05, bisonCount: 2 }),
  rodeo:      T('Rodeo River', 'goldrush', 'cactus', '#5a8a3a', C('#c89a5a', '#e0c088', '#4a90a0', '#3a7888', '#6a8a3a'), { rocks: 0.1, throwers: 0.03, throwerKind: 'cowboy', bisonCount: 3 }),
  cactus:     T('Cactus Canyon', 'desert', 'cactus', '#4a8a3a', C('#e0b86a', '#f0d090', '#3aa0b0', '#2a8090', '#4a8a3a'), { rocks: 0.12, wind: true }),
  oasis:      T('Mirage Oasis', 'desert', 'palm', '#3c8d3a', C('#ecc884', '#f6e0b0', '#3ab8c8', '#2a9cb0', '#3c8d3a'), { rocks: 0.09, mosasaurs: 0.007, monsterSkin: 'croc', lilies: 0.03 }),
  ashlake:    T('Ash Lake', 'volcano', 'ashtree', '#ff6a1a', C('#2a2220', '#4a3a34', '#4a4a50', '#3a383e', '#ff6a1a'), { rocks: 0.1, lava: 0.03, strikes: 'lava' }),
  frostfire:  T('Frost & Fire', 'arctic', 'crystal', '#ff6a3a', C('#d8e6f0', '#f2f6fa', '#3a7aa8', '#2a6088', '#ff6a3a'), { rocks: 0.11, lava: 0.02, throwers: 0.025, throwerKind: 'penguin' }),
  dragonkeep: T('Dragon Kingdom', 'medieval', 'pine', '#2f5a28', C('#5f7f3a', '#a39a80', '#4a6f6a', '#355550', '#3b5f28'), { rocks: 0.1, dragons: 0.025, catapults: 0.03 }),
  carnival:   T('Cosmic Carnival', 'space', 'neonsign', '#ffe25a', C('#140c2a', '#2a1a4a', '#2a2a6a', '#1e1e52', '#ff5ad8'), { rocks: 0.09, ufoCount: 2, toys: 0.012 }),
  disco:      T('Disco Rapids', 'neon', 'neonsign', '#5affff', C('#1a0c24', '#2e1840', '#2a1a5a', '#1e1244', '#ff5ad8'), { rocks: 0.1, laserCats: 0.03, laserKind: 'turret', jets: 0.14 }),
  beachbash:  T('Beach Bash', 'pirate', 'palm', '#3c8d3a', C('#f2dca0', '#fff2d0', '#2ac0d8', '#1aa4c0', '#3c8d3a'), { rocks: 0.1, throwers: 0.035, lilies: 0.03, lilySkin: 'bubble' }),
  rainforest: T('Rainforest Falls', 'jungle', 'fern', '#2a7a2a', C('#2a6a2a', '#6a6a3a', '#3a8a6a', '#2a6a50', '#1f5a1f'), { rocks: 0.1, waterfallCount: 2, throwers: 0.025, throwerKind: 'monkey' }),

  // ---- HARD stages: each is built to wreck certain kinds of block (aim: about 10% of a typical boat per stage) ----
  gelgulch:   T('Gelatinous Gulch', 'sewer', 'slime', '#7aff8a', C('#2a3a2a', '#4a5a3a', '#3a6a5a', '#2a5248', '#7aff8a'), { hard: true, wrecks: 'wood, rubber and crystal blocks (metal is safe)', rocks: 0.06, gelCount: 4 }),
  rustbayou:  T('Rust Bayou', 'clockwork', 'junk', '#c8642a', C('#4a3a2a', '#6a5038', '#5a5a40', '#4a4834', '#c8642a'), { hard: true, wrecks: 'metal blocks', rocks: 0.07, rustCount: 3 }),
  wallbreak:  T('The Great Walls', 'castle', 'pine', '#3b5f28', C('#5f7f3e', '#8f8674', '#3f6e72', '#2f5559', '#c8342c'), { hard: true, wrecks: 'the front of your boat', rocks: 0.04, wallRows: 4 }),
  termites:   T('Termite Tide', 'jungle', 'fern', '#a8783a', C('#5a4a2a', '#8a7048', '#4a7a5a', '#3a6048', '#a8783a'), { hard: true, wrecks: 'wooden blocks', rocks: 0.07, floaters: 0.04, termiteCount: 3 }),
  acidrain:   T('Acid Rain Rapids', 'sewer', 'skull', '#aaff3a', C('#2a3020', '#4a5038', '#4a6a2a', '#3a5420', '#aaff3a'), { hard: true, wrecks: 'the blocks on the outside of your boat', rocks: 0.08, acid: true }),
  magnetmire: T('Magnet Marsh', 'scifi', 'gear', '#ff3a3a', C('#303844', '#505a68', '#3a5a6a', '#2a4858', '#ff3a3a'), { hard: true, wrecks: 'metal blocks', rocks: 0.07, pylonCount: 6 }),
  firestorm:  T('Firestorm Canyon', 'volcano', 'ashtree', '#ff8a1a', C('#3a1a10', '#5a2a18', '#5a3a30', '#4a2c24', '#ff8a1a'), { hard: true, wrecks: 'wood and other blocks that burn', rocks: 0.08, strikes: 'lava', fireRain: true }),
  thunderdome:T('Lightning Ladder', 'storm', 'cloud', '#5a6a7a', C('#2a3440', '#4a5462', '#22364a', '#182a3c', '#ffe25a'), { hard: true, wrecks: 'metal blocks (lightning loves metal)', rocks: 0.08, bolts: true, eddies: 0.04, eddy: 420 }),
  gauntlet:   T('Spike Gauntlet', 'castlewall', 'skull', '#c8c8d0', C('#3a3a3e', '#7a7a82', '#3a5a6a', '#2a4858', '#c8c8d0'), { hard: true, wrecks: 'the sides of your boat', rocks: 0.12, spikedBanks: true, jets: 0.3, jet: 700 }),
  bumperbash: T('Bumper Bash', 'toybox', 'neonsign', '#ff5ad8', C('#1a1430', '#2a2048', '#3a2a7a', '#2a1e62', '#ff5ad8'), { hard: true, wrecks: 'everything, in a pinball machine', rocks: 0.1, eddies: 0.08, eddy: 520, jets: 0.1, jet: 600, posts: true }),

  procedural: T('Crazy Stage', 'river', 'pine', '#ffffff', C('#7ab84a', '#c8b078', '#3a8ab0', '#2a7298', '#3a8a3a'), { procedural: true }), // stage 9: rebuilt every run by procedural.js
  // Endless River: one more Crazy Stage for every block of 10 stages (stage 19, 29, ...), each its own random mix
  // ---- 30 more hard stages ----
  scrapjaw:   T('Scrapyard Chompers', 'clockwork', 'junk', '#c8642a', C('#3a3028', '#5a4a3a', '#4a4a3a', '#3a3a2e', '#c8642a'), { hard: true, wrecks: 'metal blocks', rocks: 0.07, rustCount: 3 }),
  tesla:      T('Tesla Towers', 'scifi', 'gear', '#5ac8ff', C('#202838', '#3a4458', '#26405a', '#1a3048', '#5ac8ff'), { hard: true, wrecks: 'metal blocks', rocks: 0.06, bolts: 1.3, pylonCount: 3 }),
  rustrapids: T('Rusty Rapids', 'sewer', 'junk', '#aaff3a', C('#2e2a20', '#4e4632', '#4a5a34', '#3a4a28', '#c8642a'), { hard: true, wrecks: 'metal and outer blocks', rocks: 0.07, rustCount: 3, acid: 0.6 }),
  magmines:   T('Magnet Mines', 'cave', 'crystal', '#ff3a3a', C('#2a2228', '#4a3a44', '#34404e', '#26323e', '#ff3a3a'), { hard: true, wrecks: 'metal blocks', rocks: 0.12, pylonCount: 5 }),
  thundergorge:T('Thunder Gorge', 'storm', 'mesa', '#ffe25a', C('#3a3030', '#5a4a44', '#2a3a4a', '#1e2c3c', '#ffe25a'), { hard: true, wrecks: 'metal blocks', rocks: 0.08, bolts: 1.5, eddies: 0.06, eddy: 460 }),
  ironisles:  T('Iron-Eater Isles', 'pirate', 'palm', '#c8642a', C('#c8b070', '#e0cc90', '#2a8aa8', '#1e7090', '#3a8a3a'), { hard: true, wrecks: 'metal blocks', rocks: 0.07, rustCount: 3, mosasaurs: 0.008, monsterSkin: 'shark' }),
  woodchipper:T('Woodchipper Woods', 'jungle', 'pine', '#a8783a', C('#3a4a2a', '#5a6a3a', '#3a6a4a', '#2a5038', '#a8783a'), { hard: true, wrecks: 'wooden blocks', rocks: 0.07, floaters: 0.06, termiteCount: 3 }),
  bonfire:    T('Bonfire Bay', 'volcano', 'ashtree', '#ff6a1a', C('#3a2418', '#5a3424', '#4a3a3a', '#3a2c2c', '#ff6a1a'), { hard: true, wrecks: 'wood and other blocks that burn', rocks: 0.06, strikes: 'lava', fireRain: 1.3 }),
  emberfalls: T('Ember Falls', 'volcano', 'crater', '#ff8a1a', C('#2a1810', '#4a2818', '#5a3a2a', '#4a2c20', '#ff8a1a'), { hard: true, wrecks: 'blocks that burn', rocks: 0.07, lava: 0.03, fireRain: 0.8 }),
  beaverdam:  T('Beaver Dam Breakers', 'castlewall', 'pine', '#8a5a2b', C('#4a5a2e', '#6a5a3a', '#3a6a6a', '#2a5454', '#8a5a2b'), { hard: true, wrecks: 'the front of your boat and wood', rocks: 0.05, wallRows: 3, termiteCount: 3 }),
  jellyswamp: T('Jelly Swamp', 'mushroom', 'cypress', '#7aff8a', C('#2a3a28', '#3e5034', '#3a5a40', '#2c4a34', '#7aff8a'), { hard: true, wrecks: 'wood, rubber and crystal blocks', rocks: 0.06, gelCount: 3, sticky: 0.03 }),
  slimesewer: T('Slime Sewers', 'sewer', 'slime', '#aaff3a', C('#262a20', '#3e4432', '#3a4a30', '#2c3a24', '#aaff3a'), { hard: true, wrecks: 'non-metal and outer blocks', rocks: 0.06, gelCount: 3, acid: 0.5 }),
  shatter:    T('Shatter Canyon', 'cave', 'crystal', '#c8a0ff', C('#2a2238', '#443a58', '#34305a', '#262448', '#c8a0ff'), { hard: true, wrecks: 'crystal blocks (wards and bubbles)', rocks: 0.08, sonic: 1 }),
  banshee:    T('Banshee Bayou', 'haunted', 'cypress', '#c8a0ff', C('#1e2228', '#343a40', '#2a3a3a', '#1e2e2e', '#c8a0ff'), { hard: true, wrecks: 'crystal blocks', rocks: 0.07, sonic: 1.3, dark: true }),
  megastampede:T('Mega Stampede', 'river', 'grass', '#ffd23a', C('#6aa83e', '#8a7a40', '#5cb03e', '#4c9c32', '#4a8a2a'), { hard: true, wrecks: 'everything the herds run into', rocks: 0.06, bisonCount: 7, ground: 'grass' }),
  toxictyphoon:T('Toxic Typhoon', 'storm', 'skull', '#aaff3a', C('#262e22', '#404a36', '#34503a', '#28402c', '#aaff3a'), { hard: true, wrecks: 'the blocks on the outside of your boat', rocks: 0.07, acid: 1.3, wind: true }),
  meteor:     T('Meteor Mayhem', 'space', 'crater', '#ff8a3a', C('#0e0e22', '#22224a', '#1a1a44', '#121238', '#ff8a3a'), { hard: true, wrecks: 'everything the meteors land on', rocks: 0.07, strikes: 'lava', fireRain: 1.2 }),
  anvilalley: T('Anvil Alley', 'modern', 'books', '#8a8a92', C('#3a3a40', '#5a5a62', '#3a5068', '#2a3e56', '#c8c8d0'), { hard: true, wrecks: 'the blocks on the outside of your boat', rocks: 0.1, strikes: 'anvil', throwers: 0.025, throwerKind: 'ninja' }),
  krakengauntlet:T('Kraken Gauntlet', 'kraken', 'coral', '#ff5a8a', C('#1a2a3a', '#2a3e52', '#163a5a', '#0e2c4a', '#ff5a8a'), { hard: true, wrecks: 'everything in reach of the tentacles', rocks: 0.06, strikes: 'tentacle', mosasaurs: 0.01, monsterSkin: 'shark' }),
  siege:      T('Castle Siege', 'castle', 'tent', '#c8342c', C('#5a6a3a', '#8a8070', '#3a6066', '#2a4c52', '#c8342c'), { hard: true, wrecks: 'the front of your boat', rocks: 0.05, wallRows: 5, throwers: 0.02, throwerKind: 'ninja' }),
  glacierwall:T('Glacier Walls', 'arctic', 'iceberg', '#bfefff', C('#dfe9f0', '#b8cad8', '#4a8ab0', '#3a7298', '#bfefff'), { hard: true, wrecks: 'the front of your boat', rocks: 0.06, wallRows: 4, throwers: 0.02, throwerKind: 'penguin' }),
  boulderbarrage:T('Boulder Barrage', 'prehistoric', 'fern', '#8a7a6a', C('#5a5a3a', '#7a6a4a', '#3a6a6a', '#2a5454', '#5a8a3a'), { hard: true, wrecks: 'the front and sides of your boat', rocks: 0.22, throwers: 0.03, throwerKind: 'monkey' }),
  sharkfin:   T('Shark Fin Straits', 'reef', 'coral', '#c8c8d0', C('#e0cc90', '#f0dcaa', '#1a8ab0', '#107098', '#3a9a6a'), { hard: true, wrecks: 'the sides of your boat', rocks: 0.08, spikedBanks: true, mosasaurs: 0.012, monsterSkin: 'shark' }),
  cactuscanyon:T('Cactus Canyon', 'desert', 'cactus', '#5a8a3a', C('#c8945a', '#e0b07a', '#4a90a0', '#3a7888', '#5a8a3a'), { hard: true, wrecks: 'the sides of your boat', rocks: 0.1, spikedBanks: true, jets: 0.25, jet: 650 }),
  thorntunnel:T('Thorn Tunnel', 'haunted', 'skull', '#8a3a5a', C('#1a1418', '#2e2428', '#2a2a34', '#1e1e28', '#8a3a5a'), { hard: true, wrecks: 'the sides of your boat', rocks: 0.08, spikedBanks: true, dark: true }),
  pinball:    T('Pinball Panic', 'neon', 'neonsign', '#5affff', C('#140e2a', '#241a44', '#2a1e6a', '#1e1658', '#5affff'), { hard: true, wrecks: 'everything, at high speed', rocks: 0.08, posts: true, jets: 0.15, jet: 700, eddies: 0.06, eddy: 520 }),
  chaos:      T('Chaos Rapids', 'digital', 'junk', '#ff5ad8', C('#2a2030', '#443448', '#3a3a5a', '#2c2c4a', '#ff5ad8'), { hard: true, wrecks: 'a bit of everything', rocks: 0.07, acid: 0.5, bolts: 0.6, rustCount: 2, termiteCount: 1 }),
  dragonfire: T("Dragon's Gauntlet", 'dragon', 'mesa', '#ff5a1a', C('#3a2a22', '#5a4030', '#4a3a3a', '#3a2c2c', '#ff5a1a'), { hard: true, wrecks: 'the front of your boat and anything that burns', rocks: 0.05, wallRows: 2, fireRain: 1.1, strikes: 'lava' }),
  glitchgrid: T('Glitch Grid', 'digital', 'neonsign', '#5aff8a', C('#0e1a14', '#1e3424', '#14302a', '#0e241e', '#5aff8a'), { hard: true, wrecks: 'metal blocks', rocks: 0.08, glitch: true, bolts: 1.2 }),
  doomfog:    T('Doom Fog', 'haunted', 'tomb', '#7aff8a', C('#16181c', '#2a2e34', '#22302e', '#182422', '#7aff8a'), { hard: true, wrecks: 'everything you can\'t see coming', rocks: 0.06, dark: true, gelCount: 2, rustCount: 3 }),
};
// Supervillain lairs: 3 villains per stage, each with a signature attack (villain-data.js, villain-art.js)
Object.assign(MEGA_THEMES, {
  magnetlair: T('Magnet Foundry', 'clockwork', 'screen', '#e8eef4', C('#34343a', '#6a6a72', '#3a5a6a', '#2a4858', '#ff3a3a'), { rocks: 0.09, villainCount: 3, villainSkin: 'magnet' }),
  frostlair:  T('Frostbyte Fortress', 'arctic', 'lair', '#bfe8ff', C('#dfe8f2', '#f6fafc', '#2a6a98', '#1f5480', '#5ad8ff'), { rocks: 0.1, villainCount: 3, villainSkin: 'frost' }),
  venomlair:  T('Venom Greenhouse', 'sewer', 'vat', '#5a2a7a', C('#26361e', '#4a5a34', '#3a5a2a', '#2c4a20', '#aaff3a'), { rocks: 0.09, villainCount: 3, villainSkin: 'venom', choc: 0.02, zoneSkin: 'sludge' }),
  cinderlair: T('Cinder Caldera', 'volcano', 'lair', '#ffd23a', C('#2a1a18', '#4a2e26', '#5a3022', '#44221a', '#ff7a1a'), { rocks: 0.1, villainCount: 3, villainSkin: 'cinder' }),
  gearlair:   T('Gearbolt Labs', 'scifi', 'vat', '#5affff', C('#262c34', '#4a5460', '#2a6a7a', '#1f5260', '#5affff'), { rocks: 0.09, villainCount: 3, villainSkin: 'gearbolt' }),
  confettilair: T('Confetti Funhouse', 'toybox', 'tent', '#ffd23a', C('#3a2a4a', '#ffe6f2', '#4ab0e0', '#3a98c8', '#ff3d8a'), { rocks: 0.1, villainCount: 3, villainSkin: 'confetti' }),
  octavialair: T("Octavia's Dome", 'reef', 'coral', '#ffd23a', C('#1e2c4a', '#3a5a7a', '#1a6ab0', '#105298', '#c85ab8'), { rocks: 0.09, villainCount: 3, villainSkin: 'octavia', lilies: 0.03, lilySkin: 'bubble' }),
  bullionlair: T('Bullion Vault', 'goldrush', 'crate', '#ffd84a', C('#3a3020', '#6a5a38', '#3a6a7a', '#2a5262', '#d4a52a'), { rocks: 0.1, villainCount: 3, villainSkin: 'bullion' }),
  shadelair:  T('Shadow Spire', 'haunted', 'lair', '#6a4a9a', C('#14101e', '#2a2238', '#1e2440', '#141a32', '#b48cff'), { rocks: 0.08, villainCount: 3, villainSkin: 'shade', dark: true }),
  printlair:  T('Filament Foundry', 'scifi', 'printer', '#ff8a2a', C('#33424e', '#5c7284', '#1f98a6', '#167684', '#ff8a2a'), { rocks: 0.07, villainCount: 3, villainSkin: 'filament' }),
  sweetlair:  T('Sugar Rush Lab', 'candy', 'cupcake', '#7ad8ff', C('#ffe6f0', '#fff6fa', '#c88ae0', '#a870c8', '#ff7ab8'), { rocks: 0.1, villainCount: 3, villainSkin: 'sweet' }),
});
Object.assign(MEGA_THEMES, NEW_THEMES); // 97 more stages (new-themes.js)
Object.assign(MEGA_THEMES, GNOME_THEMES, GNOME_TREASURE); // 🎉 party gnome stages (gnome-themes.js): 2 chill, 3 treasure
Object.assign(MEGA_THEMES, S300, S300_TREASURE); // 300 more (stages-300.js): 214 normal, 32 hard, 8 boss lairs, 31 chill, 15 treasure
Object.assign(MEGA_THEMES, MORE_THEMES, MORE_TREASURE); // 100 more stages (more-themes.js): 66 normal, 12 hard, 8 boss lairs, 9 chill, 5 treasure
Object.assign(MEGA_THEMES, FISH_STAGES); // the Fishing River's 10 stages (fish-stages.js): never in the random, hard or daily pools
for (let k = 1; k <= 15; k++) MEGA_THEMES['procedural' + k] = { ...MEGA_THEMES.procedural, crazyOf: 'procedural' };
export const MEGA_RANDOM = Object.keys(MEGA_THEMES).filter(k => !MEGA_THEMES[k].hard && !MEGA_THEMES[k].procedural && !MEGA_THEMES[k].fishing && !MEGA_THEMES[k].treasure && !MEGA_THEMES[k].boss);
// Boss lairs: a boss stage has a good chance of being one, and then you know who you'll meet. They never turn up anywhere else.
export const BOSS_LAIRS = Object.keys(MEGA_THEMES).filter(k => MEGA_THEMES[k].boss);
export const LAIR_CHANCE = 0.6;
export function placeLairs(themes, slots, rng = Math.random) {
  const out = themes.slice(), left = BOSS_LAIRS.slice();
  for (const i of slots) { if (i >= out.length || MEGA_THEMES[out[i]]?.treasure || rng() >= LAIR_CHANCE) continue; if (!left.length) left.push(...BOSS_LAIRS); out[i] = left.splice(Math.floor(rng() * left.length), 1)[0]; }
  return out;
}
export const HARD_THEMES = Object.keys(MEGA_THEMES).filter(k => MEGA_THEMES[k].hard && !MEGA_THEMES[k].fishing);
export const HARD_RULES = { slots: [3, 6] }; // stages 4 and 7 of every run are always hard stages (index 0 = stage 1, River Run)
// themes = the full course (index 0 = River Run). Puts a different random hard stage in each hard slot and
// swaps any other hard stage for an unused normal one. A treasure stage that landed on a hard slot moves to another stage.
export function limitHard(themes, pool, rng = Math.random, slots = HARD_RULES.slots) {
  const isHard = k => !!MEGA_THEMES[k]?.hard, used = new Set(themes);
  const spare = pool.filter(k => !used.has(k) && !isHard(k));
  const take = list => list.length ? list.splice(Math.floor(rng() * list.length), 1)[0] : 'river';
  const out = themes.map((k, i) => (i === 0 || slots.includes(i) || !isHard(k)) ? k : take(spare));
  const hardPool = HARD_THEMES.slice();
  for (const i of slots) {
    if (i >= out.length) continue;
    const old = out[i];
    if (!isHard(old) && !pool.includes(old)) { // a treasure stage: move it to another normal stage
      const others = out.map((k, j) => j).filter(j => j > 0 && !slots.includes(j));
      out[others[Math.floor(rng() * others.length)]] = old;
    }
    if (isHard(old) && hardPool.includes(old)) hardPool.splice(hardPool.indexOf(old), 1);
    else out[i] = take(hardPool);
  }
  return out;
}

// Two lines from the System AI for each new stage
export const MEGA_LINES = {
  zebracross: ["Zebra Crossing! Unlike the road kind, these zebras do NOT wait for you to pass.", "Black and white and charging all over. Brace."],
  tundra: ["Musk Ox Tundra! The river froze solid, and the musk oxen would like you off their snow.", "They're shaggy, they're grumpy, and they're coming in sideways."],
  dunes: ["Camel Dunes! The river dried up. The camels did not. They have opinions about your boat.", "One hump or two? Doesn't matter. Both will hit you."],
  meadow: ["Sheep Meadow! Soft, fluffy, and absolutely relentless. Counting them won't put them to sleep.", "Baaaa. That's sheep for 'incoming'."],
  bison: ["Bison Plains! The locals charge first and ask questions never. Thousands of pounds of angry beef, coming in sideways.", "Welcome to the plains. If the ground starts rumbling, that's not your stomach. That's a stampede."],
  savanna: ["Savanna Run. Crocodiles in the water, monkeys on the bank, and a sunset you won't live to enjoy.", "Ah, the savanna. Circle of life. You're the part of the circle that gets eaten."],
  bamboo: ["Bamboo Bend. Ninjas in the reeds. You won't see them. That's rather the point.", "Lovely bamboo. Very peaceful. The throwing stars are less peaceful."],
  tulips: ["Tulip Canals! Windmills, flowers, and a breeze that wants you in the bank.", "Welcome to the canals. Mind the wind. It does not mind you."],
  pinewood: ["Pinewood Creek. The logs here are fresh. Very fresh. Coming straight at you fresh.", "Ah, the smell of pine. And of a boat getting splintered."],
  canyon: ["Red Rock Canyon. More rocks than river. Good luck threading that needle.", "Welcome to the canyon. Every rock here has a name. Most of them are your boat's."],
  glacier: ["Glacier Gorge! Penguins with a grudge and ice that does not move for you.", "It's cold, it's crowded, and the penguins have aim."],
  aurora: ["Aurora Fjord. Gorgeous lights overhead. Vikings underneath. Pick one to look at.", "Ooh, pretty lights. Don't stare too long. The longships are real."],
  bayou: ["Gator Bayou. That log is not a log. That log has teeth.", "Welcome to the bayou. The gators have been expecting you. And they're hungry."],
  coralking: ["The Coral Kingdom! Beautiful reefs, curious sharks. One of those is a problem.", "Look at all the colours. Now look at the fin. Now steer."],
  abyss: ["The Abyss. It's dark down here, and something big is reaching up.", "Welcome to the deep. Watch for tentacles. You won't see them coming. That's the fun part."],
  moon: ["Moon River! Craters, planets and the occasional black hole. Pack a lunch.", "Low gravity, high stakes. Don't fall in a black hole. It's very hard to climb out."],
  mars: ["The Red Planet. Dusty winds and UFOs that would love a closer look at your boat.", "Mars! Wipe your feet. And dodge the abduction beams."],
  comet: ["Comet Tail. It's raining fire, and the planets are in the way. Typical Tuesday.", "Hot rocks from the sky. Duck. Your boat can't duck. You'll have to steer."],
  crystal: ["Crystal Springs. Shiny, sharp and absolutely everywhere.", "Ooh, crystals! Don't hit them. They hit back."],
  glowshroom: ["Glowshroom Grotto. It's dark, it glows and the spores make blocks melt.", "Welcome to the grotto. Breathe in. No, wait. Don't."],
  madlab: ["The Mad Lab! Robots, slime and a scientist who has stopped taking notes.", "Experiment number four hundred: does the boat float through toxic sludge? Let's find out."],
  steelmill: ["Steel Mill. Anvils fall from the sky here. Yes, really. Watch the shadows.", "Welcome to the mill. Hard hats recommended. You don't have one."],
  cybercity: ["Cyber City. Turrets on every corner and a screen that glitches when you panic.", "Neon, lasers and static. Your boat is now a video game. Try not to lose."],
  arcade: ["The Retro Arcade! Toy ships, laser turrets and an extremely high score to beat.", "Insert coin. Actually, collect coins. It's that kind of arcade."],
  bigtop: ["Big Top Bay! Step right up and get fired at by circus cannons.", "Welcome to the circus. You're the act where things get thrown at you."],
  icecream: ["Ice Cream Inlet! The sprinkles are sticky and the kittens are tiny tyrants.", "Brain freeze ahead. And sticky patches. And kittens. Mostly kittens."],
  bakery: ["Bakery Brook. A river of caramel and a Foreman who throws dessert at you.", "Smells amazing in here. Mind the caramel. It's sticky and it's hungry."],
  teaparty: ["The Tea Party Pond! Everyone's invited. Some of the guests throw things.", "Pinkies up. Heads down. Something is flying at you."],
  library: ["The Haunted Library. Shh. The ghost ships are reading. Don't disturb them. Too late.", "Lights out in the stacks. The ghosts check you out. Permanently."],
  graveyard: ["Graveyard Gulch. Ghost ships, lightning and very old neighbours.", "Welcome to the graveyard. Please don't join the residents."],
  pumpkin: ["Pumpkin Patch! Floating gourds and the odd ghost. Spooky, but squishy.", "The great pumpkin is out there. And so are the logs. Mostly logs."],
  samurai: ["Samurai Shores. The ninjas are back and they've been practising.", "Honour, cherry blossoms and throwing stars. Two of those are pleasant."],
  pharaoh: ["Pharaoh's Pass. Pyramids, sandstorms and crocodiles with royal appetites.", "Welcome to the Nile's angrier cousin. Keep your boat out of the crocs."],
  atlantis: ["Lost Atlantis! Ruined columns, strong currents and sharks that live in them.", "The lost city. Lost because everyone who found it got eaten."],
  skyisles: ["Sky Islands! Waterfalls off the edge of the world and flying sleighs.", "Up here the river falls off cliffs. Hold on to something. Anything."],
  thunder: ["Thunderhead. The clouds are angry and they aim for boats.", "Lightning ahead. If your hair stands up, steer. You don't have hair. Steer anyway."],
  swamp: ["Stinky Swamp. The sludge eats blocks and the logs don't care.", "Welcome to the swamp. Hold your nose. Your boat doesn't have one, lucky thing."],
  junkyard: ["Junkyard Jaunt. Barrels, scrap and anvils from nowhere.", "One person's junk is another person's hull breach."],
  smugglers: ["Smuggler's Strait. Pirates and ghost ships, all looking for loot. You are loot.", "Keep your cargo close. The pirates here are very motivated."],
  navybay: ["Battleship Bay. The big guns are out. So are the pirates.", "Welcome to the navy's playground. You are not in the navy."],
  dinodelta: ["Dino Delta! Sea monsters, swamp logs and very old teeth.", "Something prehistoric is hungry. And it's under you."],
  waspnest: ["The Wasp Nest! Bees with jet packs and honey that won't let go.", "Bzzzz. That's the sound of you having a bad time."],
  gnomes: ["Gnome Glen. Tiny garden gnomes with big throwing arms.", "Aww, gnomes! Aww, they're throwing things. Less aww."],
  farmyard: ["Farmyard Float! Hay bales, cows, and a couple of bison who escaped the plains.", "Moo. That's farm for 'move'."],
  rodeo: ["Rodeo River! Cowboys on the bank and bison in the water. Yee-haw, unfortunately.", "Hold on tight. This river bucks."],
  cactus: ["Cactus Canyon. Spiky plants, sandy winds, nowhere to hide.", "Welcome to the desert. Everything here is pointy or angry."],
  oasis: ["Mirage Oasis. Is that water real? Is that crocodile real? Yes. Both. Steer.", "Palm trees, lily pads and a crocodile pretending to be a log."],
  ashlake: ["Ash Lake. It's raining lava again. Fireproof blocks, anyone?", "The lake is grey, the sky is red and your wood is nervous."],
  frostfire: ["Frost and Fire! Ice on the banks, lava in the water. Pick a problem.", "It's either freezing or on fire. Some days both."],
  dragonkeep: ["The Dragon Kingdom. Dragons above, catapults on the walls, you in the middle.", "Welcome to the kingdom. The king says hello. The dragons say something else."],
  carnival: ["The Cosmic Carnival! Toy ships and UFOs, step right up.", "Rides, prizes and alien abductions. Fun for the whole fleet."],
  disco: ["Disco Rapids! Lasers, currents and a beat you can't escape.", "Get down. Seriously. Lasers."],
  beachbash: ["Beach Bash! Sun, sand and beach balls thrown at your head. Nobody here is relaxing.", "Surf's up. So are the beach balls. Duck."],
  rainforest: ["Rainforest Falls. Monkeys throw, waterfalls drop and the river doesn't care.", "It's very green, very wet and very loud. Hang on."],
  scrapjaw: ["HARD STAGE: Scrapyard Chompers. Three rust monsters, one menu: your metal.", "Everything here used to be a boat. Think about that."],
  tesla: ["HARD STAGE: Tesla Towers. Lightning and magnets. Metal boats, please hold still.", "Fun fact: you are now a lightning rod."],
  rustrapids: ["HARD STAGE: Rusty Rapids. Acid in the air, rust monsters in the water. Pick a favorite.", "Your iron is about to have a very bad day."],
  magmines: ["HARD STAGE: Magnet Mines. The walls want your metal. Badly.", "Steer away from the red horseshoes. Or don't. I'm not your mother."],
  thundergorge: ["HARD STAGE: Thunder Gorge. More lightning than sky. It's hunting your metal.", "Every bolt here has your name on it. Your metal's name, anyway."],
  ironisles: ["HARD STAGE: Iron-Eater Isles. Sharks below, rust monsters beside. Lovely beaches though.", "Beautiful islands. Terrible neighbours."],
  woodchipper: ["HARD STAGE: Woodchipper Woods. The termites have been waiting all year for a wooden boat.", "Planks? Delicious. Keels? Gourmet."],
  bonfire: ["HARD STAGE: Bonfire Bay. It's raining fire. Your wood is kindling.", "Bring marshmallows. Your boat is the campfire."],
  emberfalls: ["HARD STAGE: Ember Falls. Lava on the water, fire from the sky.", "Hot tip: don't touch anything. Hotter tip: you have to."],
  beaverdam: ["HARD STAGE: Beaver Dam Breakers. Walls to smash, termites to snack on your planks.", "The beavers built it. You break it. Teamwork!"],
  jellyswamp: ["HARD STAGE: Jelly Swamp. Jelly cubes and sticky water. Metal floats through fine.", "Wobble wobble. That's the sound of your wood dissolving."],
  slimesewer: ["HARD STAGE: Slime Sewers. Jelly in the tunnels, acid from the ceiling.", "It smells as bad as it looks. Worse, actually."],
  shatter: ["HARD STAGE: Shatter Canyon. Sonic waves roll across the river. Crystal blocks hate this one.", "Wards and bubbles: I'm so sorry."],
  banshee: ["HARD STAGE: Banshee Bayou. In the dark, something screams. Your crystal blocks crack.", "Hear that? That's your ward block's last thought."],
  megastampede: ["HARD STAGE: Mega Stampede. Seven herds. One river of grass. Zero mercy.", "The plains have had enough of boats."],
  toxictyphoon: ["HARD STAGE: Toxic Typhoon. Wind pushes you around while acid rains down.", "Hold on to your outside blocks. Tightly."],
  meteor: ["HARD STAGE: Meteor Mayhem. Space rocks, on fire, falling on you specifically.", "Make a wish on a falling star. Then dodge it."],
  anvilalley: ["HARD STAGE: Anvil Alley. Anvils from the sky and ninjas on the banks. Classic.", "Look up. No, the other up."],
  krakengauntlet: ["HARD STAGE: Kraken Gauntlet. Tentacles slam the water and sharks circle below.", "The kraken would like a word. Several words. All of them 'smash'."],
  siege: ["HARD STAGE: Castle Siege. Five walls between you and freedom. Battering ram time.", "Your boat is the siege engine now. Congratulations."],
  glacierwall: ["HARD STAGE: Glacier Walls. Ice walls across the river, penguins throwing snowballs.", "Break the ice. Literally. Four times."],
  boulderbarrage: ["HARD STAGE: Boulder Barrage. So many rocks. So many monkeys throwing more rocks.", "It's not a river anymore. It's a rock collection."],
  sharkfin: ["HARD STAGE: Shark Fin Straits. Spiked banks on both sides and sharks in the middle.", "Stay in the middle. The sharks also stay in the middle."],
  cactuscanyon: ["HARD STAGE: Cactus Canyon. Spiny banks and jets that shove you right into them.", "Don't hug the cactus. It doesn't hug back."],
  thorntunnel: ["HARD STAGE: Thorn Tunnel. Spiked banks you can barely see.", "Steer by memory. Good luck with that."],
  pinball: ["HARD STAGE: Pinball Panic. Bumpers, jets and whirlpools. You are the ball.", "Tilt! No, wait, that's just your boat breaking."],
  chaos: ["HARD STAGE: Chaos Rapids. Acid, lightning, rust and termites. Something for every block.", "I couldn't decide what to throw at you. So I picked all of it."],
  dragonfire: ["HARD STAGE: Dragon's Gauntlet. Walls to smash while fire rains down.", "The dragons are watching. They're rooting for the fire."],
  glitchgrid: ["HARD STAGE: Glitch Grid. The river glitches and the lightning loves metal.", "Error 404: boat not found. Yet."],
  doomfog: ["HARD STAGE: Doom Fog. You can't see what's in the dark. Jelly cubes and rust monsters can see you.", "Spooky. Also bad for your boat."],
  ...Object.fromEntries(Array.from({ length: 15 }, (_, k) => ['procedural' + (k + 1), ['CRAZY STAGE again! New spare parts, new chaos.', 'Another Crazy Stage. I shook the box of stages again.']])),
  procedural: ["CRAZY STAGE! I built this one out of spare parts from other stages. Even I don't know what's in it.", "Random everything. Good luck. You're going to need it."],
  gelgulch: ["HARD STAGE: Gelatinous Gulch. Giant jelly cubes fill the river. You can't go around. You go through. Wood melts. Metal doesn't.", "The cubes are hungry and wobbly. Steel yourself. Literally: metal blocks are safe in there."],
  rustbayou: ["HARD STAGE: Rust Bayou. Rust monsters love iron. Your iron. They'll eat it right off the boat.", "Metal boat? Oh dear. The rust monsters can smell it from here. Shoot them before they latch on."],
  wallbreak: ["HARD STAGE: The Great Walls. Wall after wall, bank to bank. The only way is through.", "Hope your bow is tough. You're about to use it as a battering ram. Repeatedly."],
  termites: ["HARD STAGE: Termite Tide. Swarms of termites. They will eat every wooden block you own.", "Wooden boat? Not for long. The termites are on their way. Shoot the swarms or wave goodbye."],
  acidrain: ["HARD STAGE: Acid Rain Rapids. Green drops from the sky melt whatever's on the outside of your boat.", "Don't look up. Actually, do. Watch the green rings and dodge."],
  magnetmire: ["HARD STAGE: Magnet Marsh. Giant magnets drag metal boats into the banks and pull your iron apart.", "Feel that tug? That's the pylons. They want your metal. All of it."],
  firestorm: ["HARD STAGE: Firestorm Canyon. Fire from above, lava below. Wood burns very nicely here.", "Hot hot hot. Titanium laughs at this. Wood screams."],
  thunderdome: ["HARD STAGE: Lightning Ladder. The lightning hunts for metal. Every iron block is a lightning rod.", "Count the seconds between the flash and the boom. Don't bother. It's zero."],
  gauntlet: ["HARD STAGE: Spike Gauntlet. The banks are lined with spikes and the currents shove you sideways.", "Stay in the middle. The middle is very small. Good luck."],
  bumperbash: ["HARD STAGE: Bumper Bash. A river-sized pinball machine and you're the ball.", "Tilt! Tilt! Oh, you can't tilt a river. Just survive."],
  ...FISH_STAGE_LINES,
};
Object.assign(MEGA_LINES, NEW_LINES, GNOME_LINES, MORE_LINES, S300_LINES);
Object.assign(MEGA_LINES, {
  magnetlair: ["Magnet Foundry. Baron Von Magnet finds your metal irresistible. Literally.", "Everything here sticks to everything else. Including bad decisions."],
  frostlair: ["Frostbyte Fortress. Doctor Frostbyte wants to put your boat on ice.", "Ice shards incoming. Dress warmly. Steer warmer."],
  venomlair: ["Venom Greenhouse. Madame Venom grows plants that eat boats.", "Acid drops from above. Your hull did not sign up for this."],
  cinderlair: ["Cinder Caldera. Captain Cinder's lair is hot, and so is his temper.", "Lava bombs! The floor is lava. The sky is also lava."],
  gearlair: ["Gearbolt Labs. Professor Gearbolt is testing his lightning on volunteers. You volunteered.", "Science! Mostly the exploding kind."],
  confettilair: ["Confetti Funhouse. Count Confetti throws a party. The presents explode.", "Surprise! It's a trap. Also a party. Mostly a trap."],
  octavialair: ["Octavia's Dome. Queen Octavia has eight arms and all of them want your boat.", "Tentacles from below. Royalty from above. Panic in the middle."],
  bullionlair: ["Bullion Vault. Baron Bullion pays his debts in sacks of gold. Thrown at your face.", "Money can't buy happiness. It can dent a hull, though."],
  shadelair: ["Shadow Spire. The Shade hunts in the dark. Those glowing orbs? They're looking for you.", "Can't see a thing. The Shade can see you fine."],
  printlair: ["Filament Foundry. Maestro Filament 3D prints boats, barrels and sharks, and then he throws them at you.", "He could print anything in the world. He chose ammunition."],
  sweetlair: ["Sugar Rush Lab. Doctor Sweettooth's gumdrop bombs are sweet, sticky and very explosive.", "Mind your fillings. And your hull."],
});
