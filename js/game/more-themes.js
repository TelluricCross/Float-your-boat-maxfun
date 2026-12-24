// 100 more stages (8.3): 66 normal, 12 hard, 8 boss lairs, 9 chill, 5 treasure. Settings only, no imports
// (mega-themes.js merges these into the stage list; config.js adds the treasure ones to TREASURE_THEMES).
// New things to meet (behaviour in tricks.js, drawings in tricks-art.js). Each has a count per stage and a look (…Skin):
//   rampCount      ramps: hit one and your boat leaps over what's behind it (nothing can touch it in the air)
//   hoopCount      chains of 6 hoops: each gives a push; all 6 pay a coin bonus
//   portalCount    doorways: in one, out of the other further down the river
//   ventCount      geysers: bubble, then blow
//   mineCount      clusters of mines: get close and they go off, and they set each other off
//   swingCount     a weight swinging out from the bank
//   spinnerCount   spinning blades round a hub (break the hub and they stop)
//   gateCount      sliding gates right across the river that open and close
//   spoutCount     twisters that wander the river, pull you in and fling you about
//   rollerCount    boulders (or worse) that roll down one bank and across the river
//   lightCount     watchtowers: stay out of the beam or they raise the alarm
//   fenceCount     beams between two posts that switch on and off
//   pinataCount    things that pop into coins when you touch them;  fountainCount  springs that throw coins
//   boss           a boss lair: only ever on a boss stage, and always this boss (bosses.js)
const T = (name, rockStyle, decor, decor2, colors, hz = {}) => ({ name, rockStyle, decor, decor2, ...colors, ...hz });
const C = (land, bank, water, deep, tree) => ({ land, bank, water, deep, tree });

export const MORE_THEMES = {
  // ---- ramps ----
  skijump:     T('Ski Jump Slalom', 'arctic', 'snowman', '#e8323c', C('#eef4fa', '#ffffff', '#4a9ac8', '#3a80b0', '#3a6a4a'), { rocks: 0.06, rampCount: 9, rampSkin: 'snow', throwers: 0.015, throwerKind: 'penguin' }),
  stuntriver:  T('Stunt River', 'river', 'flag', '#ffd23a', C('#8ac05a', '#e0c898', '#3aa0d0', '#2a88b8', '#e8323c'), { rocks: 0.07, rampCount: 9, rampSkin: 'stunt', hoopCount: 3, hoopSkin: 'fire' }),
  skateshallows: T('Skate Park Shallows', 'neon', 'graffiti', '#5affff', C('#5a5e66', '#8a8e96', '#3a7a9a', '#2c6280', '#ff5ad8'), { rocks: 0.06, rampCount: 10, rampSkin: 'half', posts: true }),
  motocross:   T('Mudslinger Motocross', 'desert', 'flag', '#e8323c', C('#a87a4a', '#c89a68', '#8a6a48', '#745838', '#ffd23a'), { rocks: 0.06, rampCount: 9, rampSkin: 'dirt', choc: 0.03, zoneSkin: 'sludge' }),
  trampoline:  T('Trampoline Tides', 'toybox', 'balloon', '#5ab8ff', C('#ffd8e8', '#fff2f8', '#5ac0f0', '#44a8dc', '#ff5a8a'), { rocks: 0.06, rampCount: 11, rampSkin: 'tramp', floaters: 0.03 }),
  salmonleap:  T('Salmon Leap Stairs', 'river', 'pine', '#3a7a4a', C('#5a8a4a', '#b8a888', '#3a90b8', '#2c78a0', '#3a7a4a'), { rocks: 0.08, rampCount: 7, rampSkin: 'log', waterfallCount: 2 }),
  // ---- hoops ----
  ringracer:   T('Ring Racer Run', 'neon', 'neonsign', '#ffe25a', C('#12142a', '#262a4a', '#1a3a7a', '#122c62', '#5affff'), { rocks: 0.06, hoopCount: 6, hoopSkin: 'neon', flowMul: 1.12, fenceCount: 2 }),
  prismpath:   T('Prism Path', 'cave', 'crystal', '#ffb8ff', C('#3a3a5a', '#5a5a7a', '#4a7ac8', '#3a64b0', '#b8ffff'), { rocks: 0.08, hoopCount: 5, hoopSkin: 'prism', jets: 0.13 }),
  airshow:     T('Airshow Alley', 'modern', 'umbrella', '#e8323c', C('#8ac87a', '#d8e0c8', '#4ab0e8', '#3a98d0', '#2f6fd4'), { rocks: 0.06, hoopCount: 5, hoopSkin: 'cloud', shipCount: 2, shipSkin: 'arrow' }),
  bubblehoops: T('Bubble Hoop Bay', 'reef', 'coral', '#ffb8e0', C('#d8f0f0', '#f6ffff', '#4ac8e0', '#36b0ca', '#8a8aff'), { rocks: 0.07, hoopCount: 6, hoopSkin: 'bubble', lilies: 0.03, lilySkin: 'bubble' }),
  ringcircus:  T('Circus of Rings', 'toybox', 'tent', '#ffd23a', C('#e8c898', '#fff0d0', '#4a9ae0', '#3a84c8', '#e8323c'), { rocks: 0.06, hoopCount: 5, hoopSkin: 'fire', rampCount: 4, rampSkin: 'stunt', catapults: 0.015 }),
  // ---- portals ----
  wormhole:    T('Wormhole Waters', 'space', 'crater', '#c86aff', C('#10102a', '#2a2a5a', '#2a2272', '#1c1858', '#c86aff'), { rocks: 0.09, portalCount: 7, portalSkin: 'worm', ufoCount: 2 }),
  mirrormoat:  T('Mirror Moat', 'castle', 'mirror', '#c8e8ff', C('#6a7a8a', '#a8b8c8', '#6aa8c8', '#5490b0', '#c8e8ff'), { rocks: 0.08, portalCount: 7, portalSkin: 'mirror', gateCount: 2, gateSkin: 'crystal' }),
  wizardcut:   T("Wizard's Shortcut", 'medieval', 'toadstool', '#ffd23a', C('#4a3a6a', '#7a6a9a', '#4a6ac8', '#3a56b0', '#a86aff'), { rocks: 0.08, portalCount: 7, portalSkin: 'rune', tosserCount: 3, tosser: 'troll' }),
  dreamdoor:   T('Dream Door Delta', 'candy', 'cloud', '#ffffff', C('#e0d0ff', '#f6f0ff', '#a8b8ff', '#90a0f0', '#ffd8f0'), { rocks: 0.08, portalCount: 8, portalSkin: 'door', lilies: 0.04 }),
  timeslip:    T('Time Slip Stream', 'clockwork', 'clock', '#ffd23a', C('#5a4a3a', '#8a7458', '#4a7a88', '#3a6472', '#d8a83a'), { rocks: 0.08, portalCount: 6, portalSkin: 'time', spinnerCount: 3, spinnerSkin: 'clock' }),
  // ---- geysers ----
  geysergulch: T('Geyser Gulch', 'desert', 'mesa', '#d8845a', C('#d8a878', '#f0cca0', '#4ab8c0', '#38a0aa', '#c86a3a'), { rocks: 0.09, ventCount: 13, ventSkin: 'water' }),
  steamvents:  T('Steamvent Springs', 'clockwork', 'pipe', '#c87a3a', C('#5a5450', '#8a8078', '#4a7a80', '#3a6468', '#c87a3a'), { rocks: 0.08, ventCount: 12, ventSkin: 'steam', gateCount: 2, gateSkin: 'iron' }),
  sodasprings: T('Soda Pop Springs', 'candy', 'bottle', '#ff5a5a', C('#ffe0c8', '#fff4e6', '#c86a4a', '#a8543a', '#7a3ad8'), { rocks: 0.08, ventCount: 13, ventSkin: 'soda', sticky: 0.02 }),
  cryovents:   T('Cryo Geysers', 'arctic', 'iceberg', '#8ae8ff', C('#c8e0f0', '#eaf6ff', '#4a8ad0', '#3872b8', '#8ae8ff'), { rocks: 0.09, ventCount: 12, ventSkin: 'ice', flowMul: 1.05 }),
  mudpots:     T('Mud Pot Flats', 'prehistoric', 'fern', '#5a8a3a', C('#8a7a5a', '#b0a07a', '#8a7a62', '#74664e', '#5a8a3a'), { rocks: 0.08, ventCount: 11, ventSkin: 'mud', mosasaurs: 0.006 }),
  // ---- mines ----
  mineyard:    T('Mine Your Manners', 'modern', 'crate', '#e8323c', C('#5a6460', '#8a948e', '#3a6a7a', '#2c5464', '#c8a23a'), { rocks: 0.05, mineCount: 7, mineSkin: 'iron' }),
  pufferpass:  T('Pufferfish Pass', 'reef', 'coral', '#ffd23a', C('#f0dca8', '#fff0cc', '#2ab8c8', '#1c9eb0', '#ff8a5a'), { rocks: 0.06, mineCount: 7, mineSkin: 'puffer', lilies: 0.03 }),
  jawbreakers: T('Jawbreaker Junction', 'candy', 'cupcake', '#7affc8', C('#ffd8ec', '#fff0f8', '#8ac8f0', '#70b0dc', '#ff5a9a'), { rocks: 0.06, mineCount: 7, mineSkin: 'candy', kittyCount: 1 }),
  minemarina:  T('Forgotten Minefield', 'pirate', 'lighthouse', '#e8323c', C('#7a8a7a', '#b8b8a0', '#2f6a80', '#22566a', '#5a7a5a'), { rocks: 0.05, mineCount: 6, mineSkin: 'rust', lightCount: 3, lightSkin: 'house', dark: true }),
  baublebay:   T('Bauble Bay', 'arctic', 'pine', '#ffd23a', C('#e8f0f6', '#ffffff', '#3a7ab0', '#2a6498', '#2f7a4a'), { rocks: 0.06, mineCount: 6, mineSkin: 'bauble', reindeerCount: 3 }),
  firecracker: T('Firecracker Creek', 'ninja', 'lantern', '#ffd23a', C('#6a2a2a', '#a84a3a', '#3a6a9a', '#2c5480', '#ff3a3a'), { rocks: 0.06, mineCount: 7, mineSkin: 'cracker', tosserCount: 2, tosser: 'launcher' }),
  // ---- swinging things ----
  wreckyard:   T('Wrecking Yard', 'clockwork', 'junk', '#ffc21a', C('#5a5650', '#8a8478', '#4a6a72', '#3a565e', '#ffc21a'), { rocks: 0.07, swingCount: 9, swingSkin: 'ball', floaters: 0.03, barrels: true }),
  axetemple:   T('Axe Temple', 'jungle', 'totem', '#c8a23a', C('#4a6a3a', '#8a8a5a', '#3a7a6a', '#2c6456', '#c8a23a'), { rocks: 0.07, swingCount: 9, swingSkin: 'axe', throwers: 0.015, throwerKind: 'monkey' }),
  anchoralley: T('Anchor Alley', 'pirate', 'crate', '#5a6a7a', C('#c8b888', '#e8dcb0', '#2a88a8', '#1c708e', '#5a7a5a'), { rocks: 0.07, swingCount: 8, swingSkin: 'anchor', pirates: 0.01 }),
  canecranes:  T('Candy Cane Cranes', 'candy', 'gingerhouse', '#ffffff', C('#ffe8f0', '#ffffff', '#9ad0f0', '#80b8dc', '#e8323c'), { rocks: 0.07, swingCount: 9, swingSkin: 'cane', foremanCount: 1 }),
  icicleswing: T('Icicle Swing', 'arctic', 'iceberg', '#bfefff', C('#d8e8f4', '#f6fcff', '#3a80b8', '#2c6a9e', '#9adcff'), { rocks: 0.08, swingCount: 9, swingSkin: 'icicle', dark: true }),
  clawcanal:   T('Claw Machine Canal', 'toybox', 'balloon', '#ffd23a', C('#2a2a5a', '#4a4a8a', '#3a6ad0', '#2c56b8', '#ff5a8a'), { rocks: 0.06, swingCount: 8, swingSkin: 'claw', pinataCount: 5, pinataSkin: 'gift' }),
  // ---- spinning blades ----
  windmillwhirl: T('Windmill Whirl', 'river', 'windmill', '#ff8a5a', C('#8ac85a', '#e8dcb0', '#4aa8d0', '#3a92ba', '#ffd23a'), { rocks: 0.06, spinnerCount: 9, spinnerSkin: 'sail' }),
  clocktower:  T('Clock Tower Canal', 'castle', 'clock', '#f2e6c8', C('#4a4a5a', '#7a7a8a', '#3a5a7a', '#2c4864', '#d8b85a'), { rocks: 0.06, spinnerCount: 8, spinnerSkin: 'clock', ghosts: 0.006 }),
  fanfactory:  T('Fan Blade Factory', 'scifi', 'pipe', '#5affff', C('#3a424c', '#6a7480', '#3a7088', '#2c5a70', '#5affff'), { rocks: 0.06, spinnerCount: 9, spinnerSkin: 'fan', wind: true }),
  merrygoriver:T('Merry-Go-River', 'toybox', 'tent', '#ffffff', C('#ffe0b8', '#fff4dc', '#5ab8f0', '#46a0d8', '#ff5a8a'), { rocks: 0.06, spinnerCount: 8, spinnerSkin: 'horse', hoopCount: 2, hoopSkin: 'bubble' }),
  sawmill:     T('Sawmill Spin', 'river', 'pine', '#c89a5a', C('#7a8a4a', '#c8a878', '#4a8aa0', '#3a7288', '#4a7a3a'), { rocks: 0.05, spinnerCount: 8, spinnerSkin: 'saw', floaters: 0.07 }),
  propeller:   T('Propeller Park', 'modern', 'building', '#e8323c', C('#7ab86a', '#c8d8b0', '#4aa0d8', '#3a88c0', '#8a98a8'), { rocks: 0.06, spinnerCount: 7, spinnerSkin: 'prop', rampCount: 4, rampSkin: 'stunt' }),
  // ---- gates ----
  sluicecity:  T('Sluice Gate City', 'modern', 'building', '#5ab8ff', C('#6a7078', '#9aa0a8', '#3a7a98', '#2c6480', '#8a98a8'), { rocks: 0.05, gateCount: 6, gateSkin: 'iron', floaters: 0.04 }),
  drawbridge:  T('Drawbridge Dash', 'castle', 'flag', '#c8343c', C('#6a8a4a', '#a89a78', '#3a7a88', '#2c6470', '#c8343c'), { rocks: 0.06, gateCount: 5, gateSkin: 'wood', catapults: 0.02 }),
  airlock:     T('Airlock Avenue', 'scifi', 'circuit', '#ff8a2a', C('#24283a', '#444a62', '#2a4a7a', '#1e3a64', '#5affc8'), { rocks: 0.05, gateCount: 5, gateSkin: 'airlock', fenceCount: 3, fenceSkin: 'laser' }),
  closingdoors:T('Temple of Closing Doors', 'nile', 'totem', '#e8c870', C('#c8a868', '#e8cc90', '#3a9098', '#2c7880', '#c87a3a'), { rocks: 0.06, gateCount: 5, gateSkin: 'stone', rollerCount: 4, rollerSkin: 'stone' }),
  shutters:    T('Crystal Shutters', 'cave', 'crystal', '#ff8af0', C('#2a2040', '#4a3a68', '#4a5ab8', '#3a489e', '#ff8af0'), { rocks: 0.07, gateCount: 6, gateSkin: 'crystal', jets: 0.12 }),
  vaultbayou:  T('Bank Vault Bayou', 'goldrush', 'jewels', '#ffd23a', C('#4a4a3a', '#7a7a5a', '#3a6a5a', '#2c5648', '#ffd23a'), { rocks: 0.06, gateCount: 5, gateSkin: 'vault', lightCount: 3, lightSkin: 'guard', pinataCount: 4, pinataSkin: 'chest' }),
  // ---- twisters ----
  spoutway:    T('Waterspout Way', 'storm', 'cloud', '#c8d8e8', C('#5a7a8a', '#8aa8b8', '#2a7098', '#1e5a80', '#c8d8e8'), { rocks: 0.07, spoutCount: 7, spoutSkin: 'water', wind: true }),
  dustdevils:  T('Dust Devil Drift', 'desert', 'ribs', '#f2e6d0', C('#e0b878', '#f4d8a4', '#d0a868', '#bc9456', '#8a9a4a'), { rocks: 0.07, spoutCount: 7, spoutSkin: 'dust', ground: 'sand', bisonCount: 2, herd: 'camel' }),
  cottontwist: T('Cotton Candy Twisters', 'candy', 'cone', '#8ad8ff', C('#ffe0f2', '#fff4fb', '#b0d8f8', '#98c2e8', '#ff9ad8'), { rocks: 0.07, spoutCount: 7, spoutSkin: 'candy', sticky: 0.025 }),
  firewhirl:   T('Fire Whirl Flats', 'volcano', 'ashtree', '#ff7a1a', C('#3a2620', '#5e3c2e', '#6a4a42', '#543a34', '#ff7a1a'), { rocks: 0.07, spoutCount: 6, spoutSkin: 'fire', lava: 0.015 }),
  snowdevils:  T('Snow Devil Straits', 'arctic', 'snowman', '#ffffff', C('#e2ecf4', '#ffffff', '#4a90c0', '#3a78a8', '#4a7a6a'), { rocks: 0.07, spoutCount: 6, spoutSkin: 'snow', rollerCount: 3, rollerSkin: 'snow' }),
  // ---- things that roll ----
  rockslide:   T('Rockslide Reach', 'desert', 'mesa', '#b86a4a', C('#a87a5a', '#c89a78', '#3a8a98', '#2c7280', '#8a5a3a'), { rocks: 0.06, rollerCount: 12, rollerSkin: 'stone' }),
  snowslopes:  T('Snowball Slopes', 'arctic', 'pine', '#ffffff', C('#eaf2f8', '#ffffff', '#4aa0d0', '#3a88b8', '#3a6a5a'), { rocks: 0.06, rollerCount: 12, rollerSkin: 'snow', rampCount: 3, rampSkin: 'snow' }),
  gumballgorge:T('Gumball Gorge', 'candy', 'cupcake', '#ffe25a', C('#ffd0e0', '#ffecf4', '#7ac0f0', '#62a8dc', '#5ad88a'), { rocks: 0.06, rollerCount: 13, rollerSkin: 'gum' }),
  kegroll:     T('Barrel Roll Brewery', 'pirate', 'crate', '#c8a05a', C('#b89868', '#d8bc8a', '#c89a4a', '#b0843a', '#8a5a2b'), { rocks: 0.05, rollerCount: 12, rollerSkin: 'barrel', floaters: 0.04, barrels: true }),
  meatball:    T('Meatball Mountain', 'medieval', 'checkcloth', '#ffffff', C('#e8d0a0', '#f8e8c4', '#c84a2a', '#aa3a1e', '#5a9a3a'), { rocks: 0.06, rollerCount: 12, rollerSkin: 'meat', sticky: 0.02 }),
  yarnyarn:    T('Yarn Ball Yonder', 'toybox', 'cushion', '#8ad8ff', C('#f0dcc8', '#fff2e4', '#8ab8d8', '#74a2c4', '#ff8ab8'), { rocks: 0.05, rollerCount: 11, rollerSkin: 'yarn', kittyCount: 3 }),
  // ---- searchlights ----
  lighthouse:  T('Lighthouse Lane', 'pirate', 'lighthouse', '#e8323c', C('#6a8a6a', '#b8b498', '#2a5a7a', '#1c4866', '#6a8a6a'), { rocks: 0.08, lightCount: 7, lightSkin: 'house', dark: true }),
  prisonbreak: T('Prison Break Bay', 'modern', 'watchwall', '#c8c8d0', C('#4a4e52', '#6e7276', '#2e4a5a', '#203a48', '#8a8e92'), { rocks: 0.06, lightCount: 7, lightSkin: 'guard', gateCount: 2, gateSkin: 'iron', dark: true }),
  nightmuseum: T('Museum After Dark', 'haunted', 'gallery', '#ffd23a', C('#3a2a2a', '#5e4644', '#3a4a5e', '#2c3a4c', '#c8a05a'), { rocks: 0.06, lightCount: 6, lightSkin: 'guard', fenceCount: 3, fenceSkin: 'laser', pinataCount: 3, pinataSkin: 'chest', dark: true }),
  nightowls:   T('Night Owl Narrows', 'haunted', 'pine', '#3a5a4a', C('#1e2c28', '#36483e', '#22404a', '#17313a', '#2c5044'), { rocks: 0.06, lightCount: 7, lightSkin: 'owl', dark: true, half: 440, bend: 1.1 }),
  spyharbor:   T('Spy Harbor', 'modern', 'crate', '#3a6ab8', C('#3a4450', '#5e6a78', '#24506a', '#183e56', '#5a6a7a'), { rocks: 0.06, lightCount: 6, lightSkin: 'spy', mineCount: 3, mineSkin: 'iron', dark: true }),
  paparazzi:   T('Paparazzi Point', 'neon', 'neonsign', '#ffe25a', C('#3a2438', '#5e3e5a', '#3a4a8a', '#2c3a72', '#ff5ad8'), { rocks: 0.06, lightCount: 8, lightSkin: 'camera', hoopCount: 2, hoopSkin: 'neon' }),
  // ---- beams ----
  lasertag:    T('Laser Tag Lagoon', 'neon', 'circuit', '#ff3df0', C('#141022', '#2c2442', '#22305e', '#18244a', '#5aff8a'), { rocks: 0.07, fenceCount: 10, fenceSkin: 'laser' }),
  eelestuary:  T('Electric Eel Estuary', 'reef', 'coral', '#ffe25a', C('#3a5a5a', '#5e8480', '#1a7a8a', '#106472', '#ffe25a'), { rocks: 0.07, fenceCount: 9, fenceSkin: 'eel', bolts: 0.4 }),
  powergrid:   T('Power Grid Passage', 'scifi', 'pylonmast', '#ffd23a', C('#5a6a4a', '#8a9470', '#3a708a', '#2c5a72', '#8a929e'), { rocks: 0.06, fenceCount: 9, fenceSkin: 'arc', spinnerCount: 2, spinnerSkin: 'fan' }),
  hologram:    T('Hologram Harbor', 'digital', 'circuit', '#5affff', C('#0e1c2a', '#1e3448', '#12405e', '#0a304a', '#5affff'), { rocks: 0.07, fenceCount: 7, fenceSkin: 'holo', portalCount: 3, portalSkin: 'worm', glitch: true }),

  // ---- HARD stages ----
  minemile:    T('Minefield Mile', 'modern', 'skull', '#e8323c', C('#3a3e3a', '#5a5e56', '#2e4e56', '#223e46', '#e8323c'), { hard: true, wrecks: 'anything near a mine, and mines come in bunches', rocks: 0.04, mineCount: 16, mineSkin: 'iron' }),
  grinder:     T('The Grinder', 'clockwork', 'gear', '#c8642a', C('#38302c', '#5a4c44', '#46565e', '#36444a', '#c8642a'), { hard: true, wrecks: 'the sides of your boat', rocks: 0.05, spinnerCount: 13, spinnerSkin: 'saw' }),
  bladepass:   T('Swinging Blade Pass', 'castlewall', 'skull', '#c8c8d0', C('#34302e', '#5a544e', '#34525a', '#264046', '#c8c8d0'), { hard: true, wrecks: 'whatever the blades catch', rocks: 0.06, swingCount: 14, swingSkin: 'axe' }),
  lockdown:    T('Total Lockdown', 'castlewall', 'watchwall', '#e8323c', C('#3a3e46', '#5c626c', '#2c4a5c', '#203a4a', '#e8323c'), { hard: true, wrecks: 'the front of your boat', rocks: 0.04, gateCount: 9, gateSkin: 'iron' }),
  boiling:     T('Boiling Point', 'volcano', 'crater', '#ff7a1a', C('#3a2218', '#5e3626', '#7a4a3a', '#603a2e', '#ff7a1a'), { hard: true, wrecks: 'the middle of your boat, from below', rocks: 0.07, ventCount: 22, ventSkin: 'lava', lava: 0.015 }),
  avalanche:   T('Avalanche Alley', 'arctic', 'pine', '#ffffff', C('#dce8f0', '#f8fcff', '#3a7eac', '#2c6892', '#3a6656'), { hard: true, wrecks: 'the sides of your boat', rocks: 0.05, rollerCount: 19, rollerSkin: 'snow', wind: true }),
  twistertown: T('Twister Town', 'storm', 'house', '#8a8e96', C('#4a5240', '#6e765e', '#34566a', '#264456', '#8a6a4a'), { hard: true, wrecks: 'the blocks on the outside of your boat', rocks: 0.06, spoutCount: 11, spoutSkin: 'dust', wind: true, bolts: 0.5 }),
  laserlabyrinth: T('Laser Labyrinth', 'digital', 'circuit', '#ff3a5a', C('#160c14', '#321e2c', '#2a1c3e', '#1e142e', '#ff3a5a'), { hard: true, wrecks: 'any block that crosses a beam', rocks: 0.05, fenceCount: 16, fenceSkin: 'laser' }),
  maxsecurity: T('Maximum Security', 'modern', 'watchwall', '#ffd23a', C('#2c3036', '#4a5058', '#243c4c', '#182e3c', '#ffd23a'), { hard: true, wrecks: 'everything, once the alarm goes off', rocks: 0.04, lightCount: 8, lightSkin: 'guard', fenceCount: 6, fenceSkin: 'laser', mineCount: 4, mineSkin: 'iron', dark: true }),
  pressure:    T('Pressure Cooker', 'clockwork', 'pipe', '#e8323c', C('#4a3632', '#6e524a', '#50606a', '#3e4c56', '#e8323c'), { hard: true, wrecks: 'the middle and the front of your boat', rocks: 0.05, ventCount: 14, ventSkin: 'steam', gateCount: 5, gateSkin: 'iron' }),
  crusher:     T('Clockwork Crusher', 'clockwork', 'clock', '#c8642a', C('#3e342a', '#64543e', '#44565a', '#34464a', '#d8a83a'), { hard: true, wrecks: 'the front and sides of your boat', rocks: 0.04, gateCount: 5, gateSkin: 'gear', spinnerCount: 6, spinnerSkin: 'clock', swingCount: 4, swingSkin: 'ball' }),
  obstacledoom:T('Obstacle Course of Doom', 'toybox', 'flag', '#e8323c', C('#4a3a5a', '#6e5a82', '#3a5a9a', '#2c4882', '#ff5a5a'), { hard: true, wrecks: 'a bit of everything', rocks: 0.04, rampCount: 5, rampSkin: 'stunt', mineCount: 4, mineSkin: 'cracker', swingCount: 4, swingSkin: 'ball', spinnerCount: 3, spinnerSkin: 'saw', fenceCount: 3, fenceSkin: 'arc', gateCount: 2, gateSkin: 'wood', ventCount: 4, ventSkin: 'steam' }),

  // ---- boss lairs: only on boss stages (5, 10, 15), each always home to the same boss ----
  krakenlair:  T("Kraken Queen's Throne", 'kraken', 'ribs', '#ffd23a', C('#1c1430', '#382a54', '#2a2c6a', '#1c1e52', '#b48cff'), { boss: 'kraken', rocks: 0.06, spoutCount: 3, spoutSkin: 'water' }),
  flagshiplair:T('Dreadwater Blockade', 'pirate', 'ribs', '#c8343c', C('#4a4038', '#6e6050', '#24505e', '#183e4a', '#c8343c'), { boss: 'flagship', rocks: 0.05, mineCount: 4, mineSkin: 'rust' }),
  robodamlair: T('Robo Dam Reservoir', 'scifi', 'pylonmast', '#ff3a3a', C('#444a54', '#6e7682', '#305e7a', '#224a62', '#8a929e'), { boss: 'robodam', rocks: 0.05, fenceCount: 4, fenceSkin: 'laser' }),
  serpentlair: T('Stormcoil Reach', 'storm', 'cloud', '#5a6a8a', C('#2c3648', '#48566e', '#1e4668', '#143454', '#8ae0ff'), { boss: 'serpent', rocks: 0.06, spoutCount: 3, spoutSkin: 'water', wind: true }),
  titanlair:   T("The Titan's Forge", 'volcano', 'ashtree', '#ffb02e', C('#2c1812', '#4e2c20', '#6e3a28', '#562c1e', '#ff7a1a'), { boss: 'titan', rocks: 0.06, ventCount: 6, ventSkin: 'lava' }),
  crablair:    T('Clockwork Tidepool', 'clockwork', 'gear', '#d8a83a', C('#8a7a5a', '#b8a880', '#3a8088', '#2c6a72', '#c8783a'), { boss: 'crab', rocks: 0.06, spinnerCount: 4, spinnerSkin: 'clock' }),
  mimiclair:   T('The Too-Good Treasury', 'goldrush', 'jewels', '#ff5a8a', C('#5a4a2a', '#8a7440', '#3a7a8a', '#2c6472', '#ffd23a'), { boss: 'mimic', rocks: 0.05, coins: 0.08, pinataCount: 3, pinataSkin: 'chest' }),
  admirallair: T('The Drowned Fleet', 'haunted', 'ribs', '#7affd8', C('#1a2828', '#30443f', '#1e4a50', '#143a40', '#7affd8'), { boss: 'admiral', rocks: 0.06, swingCount: 3, swingSkin: 'anchor', dark: true }),

  // ---- chill stages ----
  capysprings: T('Capybara Hot Springs', 'river', 'bamboo', '#8ac85a', C('#8ab87a', '#d8d0b8', '#5ac0c8', '#48a8b2', '#6ab05a'), { rocks: 0, chill: true, capyCount: 16, coins: 0.11, lilies: 0.03 }),
  turtletide:  T('Turtle Tide', 'reef', 'palm', '#3c8d3a', C('#f4e4b8', '#fff6d8', '#3ad0d0', '#28b8bc', '#3c9d4a'), { rocks: 0, chill: true, turtleCount: 17, coins: 0.11, lilies: 0.03, lilySkin: 'bubble' }),
  swanserenade:T('Swan Serenade', 'river', 'fairycastle', '#ffd8f0', C('#a8d8a8', '#eee8f4', '#7ab8e8', '#66a2d4', '#ffc0e0'), { rocks: 0, chill: true, swanCount: 15, coins: 0.11, lilies: 0.07 }),
  sealsnooze:  T('Seal Snooze Cove', 'arctic', 'iceberg', '#d8f4ff', C('#e8f2fa', '#ffffff', '#5ab0dc', '#4698c4', '#a8dcf0'), { rocks: 0, chill: true, sealCount: 16, coins: 0.11 }),
  lanterndrift:T('Lantern Drift', 'river', 'lantern', '#ffd23a', C('#26304a', '#46506e', '#2a4a82', '#1e3a6c', '#ffb04a'), { rocks: 0, chill: true, lanternCount: 24, coins: 0.11, lilies: 0.04 }),
  frogchoir:   T('Frog Choir Pond', 'river', 'fern', '#4aa83a', C('#5a9a4a', '#a8b878', '#3a9a88', '#2c8474', '#4aa83a'), { rocks: 0, chill: true, frogCount: 16, coins: 0.11, lilies: 0.09 }),
  hogteacups:  T('Hedgehog Teacups', 'toybox', 'teacup', '#ffb8d8', C('#d8ecc8', '#fbf6ea', '#c89a6a', '#b08456', '#ff8ac8'), { rocks: 0, chill: true, hogCount: 15, coins: 0.11 }),
  slothfloat:  T('Sloth Float', 'jungle', 'palm', '#3c8d3a', C('#5aa04a', '#d0c890', '#3ab0a0', '#2c988a', '#3a8a3a'), { rocks: 0, chill: true, slothCount: 15, coins: 0.11, flowMul: 0.92 }),
  dolphinhoops:T('Dolphin Hoops', 'reef', 'umbrella', '#ffd23a', C('#f6e2ac', '#fff4d0', '#2ab4e8', '#1c9cd0', '#ff8a5a'), { rocks: 0, chill: true, dolphinCount: 13, hoopCount: 5, hoopSkin: 'bubble', coins: 0.1 }),
};

// treasure stages: never in the random pool (they're swapped in like the other treasure stages)
export const MORE_TREASURE = {
  pinatabay:   T('Piñata Party Bay', 'toybox', 'balloon', '#ffd23a', C('#ffd8a8', '#fff2d8', '#3ab8e8', '#28a0d0', '#ff5a8a'), { treasure: true, rocks: 0, coins: 0.1, pinataCount: 22, pinataSkin: 'pinata' }),
  dragonhoard: T("Dragon's Hoard", 'goldrush', 'jewels', '#ff5a5a', C('#4a3428', '#7a5a3e', '#2a7a8a', '#1e6474', '#ffd23a'), { treasure: true, rocks: 0, coins: 0.12, pinataCount: 18, pinataSkin: 'chest' }),
  rainbowend:  T("Rainbow's End", 'river', 'flower', '#ff8ac8', C('#7ad06a', '#e8f0c8', '#5ab8f0', '#46a0dc', '#ffd23a'), { treasure: true, rocks: 0, coins: 0.11, pinataCount: 12, pinataSkin: 'pot', hoopCount: 5, hoopSkin: 'prism', lilies: 0.03 }),
  goldfountain:T('Fountain of Fortune', 'nile', 'column', '#ffe08a', C('#e8dcc0', '#fff8e4', '#4ac0d8', '#38a8c2', '#ffd23a'), { treasure: true, rocks: 0, coins: 0.1, fountainCount: 16, lilies: 0.04, lilySkin: 'coins' }),
  galleon:     T('The Sunken Galleon', 'reef', 'ribs', '#c8a05a', C('#1a4a5a', '#3a7282', '#1a80a0', '#106a88', '#c8a05a'), { treasure: true, rocks: 0, coins: 0.11, pinataCount: 12, pinataSkin: 'chest', fountainCount: 7, turtleCount: 6 }),
};
export const MORE_TREASURE_KEYS = Object.keys(MORE_TREASURE);

// what the System AI says when you sail into each one (original lines)
export const MORE_LINES = {
  skijump: ['Ski Jump Slalom. Your boat is not a skier. It is about to find that out in the air.', 'The judges are penguins. They have never given a ten. They have thrown one.'],
  stuntriver: ['Stunt River. Hit the ramps, thread the hoops, sign the waiver. Not in that order.', 'Every ramp is safe. Every landing is your problem.'],
  skateshallows: ['Skate Park Shallows. No helmets, no rules, no brakes. You never had brakes.', 'Do a kickflip. I am told that is what one yells.'],
  motocross: ['Mudslinger Motocross. The mud is free. The dignity costs extra.', 'Big jumps, thick mud, and a boat that was built for neither.'],
  trampoline: ['Trampoline Tides. Someone stretched rubber across a river and called it a plan.', 'What goes up must come down. I sell tickets to the second part.'],
  salmonleap: ['Salmon Leap Stairs. The salmon do this uphill, without a boat, and nobody claps for them.', 'Leap like a salmon. Then avoid thinking about what happens to salmon.'],
  ringracer: ['Ring Racer Run. Six rings to a chain. Miss one and I will bring it up forever.', 'Go fast, go through the rings, go broke fixing your boat.'],
  prismpath: ['Prism Path. The hoops are made of light. The rocks are made of rock.', 'Very pretty. Try to look at it with your steering, not your hull.'],
  airshow: ['Airshow Alley. You are technically the opening act.', 'Please applaud the pilots. Please also dodge the pilots.'],
  bubblehoops: ['Bubble Hoop Bay. Sail through the bubbles. They would like that.', 'All six bubbles in a chain pays a bonus. Bubbles have a payroll now. Fine.'],
  ringcircus: ['Circus of Rings. Those are on fire on purpose. That is the kind of circus this is.', 'Ladies, gentlemen and barges, the flaming hoops!'],
  wormhole: ['Wormhole Waters. Go in one hole, come out another. Do not ask where you were in between.', 'Space is folded here. I folded it. It took ages.'],
  mirrormoat: ['Mirror Moat. Sail into your reflection. It seems friendlier than you.', 'Seven years of bad luck per mirror. You are already using most of yours.'],
  wizardcut: ["Wizard's Shortcut. A wizard made these doors to avoid walking. Respect.", 'Step through the rune and skip the boring part. The trolls are the boring part.'],
  dreamdoor: ['Dream Door Delta. None of this is real, except the damage.', 'If you find a door in the river, use it. That is basic dream safety.'],
  timeslip: ['Time Slip Stream. You will arrive slightly before you regret it.', 'I have already seen how this goes. No spoilers. Bring wood.'],
  geysergulch: ['Geyser Gulch. When it bubbles, move. When it stops bubbling, you did not move.', 'Old faithful, young faithful, and several very unfaithful ones.'],
  steamvents: ['Steamvent Springs. Free sauna. Aggressive sauna.', 'The pipes hiss before they blow. So do I.'],
  sodasprings: ['Soda Pop Springs. Somebody dropped a mint in the river. Take cover.', 'It is all bubbles and sugar until it lifts your boat off the water.'],
  cryovents: ['Cryo Geysers. Like regular geysers, but they also hate you coldly.', 'Mind the bubbles. The bubbles are minus forty.'],
  mudpots: ['Mud Pot Flats. Spa treatment for some. Burial for others.', 'The dinosaurs came here for the skin care. Look how that ended.'],
  mineyard: ['Mine Your Manners. Say please before you touch anything round.', 'They beep, then they stop beeping. The gap between is your window.'],
  pufferpass: ['Pufferfish Pass. They puff up when they are nervous. You make everyone nervous.', 'One pops, they all pop. It is a very supportive community.'],
  jawbreakers: ['Jawbreaker Junction. Do not lick them. Do not ram them. That covers all your ideas.', 'Hard candy with a short fuse. I relate.'],
  minemarina: ['Forgotten Minefield. Everyone forgot it except the mines.', 'These are very old. That makes them less predictable, not less loud.'],
  baublebay: ['Bauble Bay. Someone hung ornaments on the river and wired them to explode. Festive.', 'Deck the hull. Specifically yours. Specifically with shrapnel.'],
  firecracker: ['Firecracker Creek. Light one and the whole creek joins in.', 'It is not a chain reaction if you call it a parade.'],
  wreckyard: ['Wrecking Yard. The wrecking balls are union. They swing on schedule.', 'Watch the swing, pick the gap, go. Or become the demonstration.'],
  axetemple: ['Axe Temple. Built by an ancient people with one idea and a lot of axes.', 'The blades have been swinging for two thousand years. They are not tired.'],
  anchoralley: ['Anchor Alley. An anchor is meant to stop a boat. These are very good at it.', 'Whoever parks here never leaves. That is the slogan.'],
  canecranes: ['Candy Cane Cranes. Striped, minty and moving at forty miles an hour.', 'The Foreman says this is a no hard hat zone. The Foreman is a cookie.'],
  icicleswing: ['Icicle Swing. Somebody tied a rope to an icicle. I would like to meet them.', 'Cold, sharp and coming back the other way.'],
  clawcanal: ['Claw Machine Canal. For once, you are the prize inside.', 'The claw never holds on to anything. Except boats. It loves boats.'],
  windmillwhirl: ['Windmill Whirl. Lovely blades. Do not tilt at them.', 'Break the hub and the blades stop. Or go round. Going round is also a skill.'],
  clocktower: ['Clock Tower Canal. The hands go round. Do not be there when they do.', 'It is always time to dodge.'],
  fanfactory: ['Fan Blade Factory. We asked for more fans of the river. There was a mix-up.', 'Every blade is within safety limits. I removed the limits.'],
  merrygoriver: ['Merry-Go-River. You must be this tall to be hit by a wooden horse.', 'Round and round. The horses have seen things.'],
  sawmill: ['Sawmill Spin. This is where boats come from. It is also where they go back to.', 'Wooden boat, meet the saw. I will leave you two alone.'],
  propeller: ['Propeller Park. Do not feed the propellers. They will feed themselves.', 'Jump one, dodge one. A balanced diet.'],
  sluicecity: ['Sluice Gate City. The gates open and close all day. Nobody remembers why.', 'Time it well and you will glide through. Time it badly and you are a door stop.'],
  drawbridge: ['Drawbridge Dash. The gatekeeper has a lever and a mean streak.', 'It opens for royalty. You will have to be quick instead.'],
  airlock: ['Airlock Avenue. Please keep all blocks inside the ride until the doors have closed on them.', 'Doors closing. Doors opening. Doors judging.'],
  closingdoors: ['Temple of Closing Doors. Grab nothing, touch nothing, and mind the rolling stone.', 'The last explorer left a hat. Do not go back for the hat.'],
  shutters: ['Crystal Shutters. They sparkle right up until they shut.', 'Beautiful engineering. Terrible hospitality.'],
  vaultbayou: ['Bank Vault Bayou. The doors are on a timer. The guards are on overtime.', 'There are chests in here. I am not saying take them. I am not saying anything.'],
  spoutway: ['Waterspout Way. The river has decided to stand up.', 'They pull, they spin, they let go. Like a bad manager.'],
  dustdevils: ['Dust Devil Drift. No water, no shade, and the dust has opinions.', 'If a camel passes you at speed, there is a reason. Look behind it.'],
  cottontwist: ['Cotton Candy Twisters. Delicious weather. Dangerous weather. Sticky weather.', 'You will be picking pink fluff out of the bilge for a year.'],
  firewhirl: ['Fire Whirl Flats. A tornado, but they fixed the one thing it was missing.', 'Wooden boats are advised to have been built differently.'],
  snowdevils: ['Snow Devil Straits. The snow is falling sideways, upwards and at you.', 'Something is rolling down that hill. It is getting bigger. So is my smile.'],
  rockslide: ['Rockslide Reach. The hills are leaving. They would like to leave through you.', 'Watch the banks. When the ground rumbles, be somewhere else.'],
  snowslopes: ['Snowball Slopes. They start small. So did your problems.', 'The biggest snowball fight on the river, and you brought a boat.'],
  gumballgorge: ['Gumball Gorge. Twenty-five cents a turn. You owe me several thousand.', 'Chewy on the inside. Two tons on the outside.'],
  kegroll: ['Barrel Roll Brewery. They roll out the barrel. Then they roll out all the others.', 'The river smells like a party that got out of hand.'],
  meatball: ['Meatball Mountain. On top of everything else, the river is sauce.', 'Those are handmade. The hands were enormous.'],
  yarnyarn: ['Yarn Ball Yonder. The cats are in charge of the hill. It went as expected.', 'If you get tangled, hold still and look like you meant it.'],
  lighthouse: ['Lighthouse Lane. The lights are not for helping you. They are for finding you.', 'Stay in the dark. It is where your steering looks best.'],
  prisonbreak: ['Prison Break Bay. You are breaking in, somehow. Bold.', 'If the light turns red, that is the sound of everybody running.'],
  nightmuseum: ['Museum After Dark. Please do not touch the exhibits. Please do not be an exhibit.', 'The guard has a torch, a whistle and nothing else going on tonight.'],
  nightowls: ['Night Owl Narrows. They can turn their heads all the way round. They saw that.', 'Those are not lights. Those are eyes. Sleep well.'],
  spyharbor: ['Spy Harbor. Act natural. No, more natural than that.', 'Your cover story is that you are a boat. Stick to it.'],
  paparazzi: ['Paparazzi Point. They think you are famous. I have not corrected them.', 'Get caught on camera and it is in the papers. Page nine. Bad angle.'],
  lasertag: ['Laser Tag Lagoon. You are on the red team. The red team is just you.', 'The beams switch off. Then on. Rhythm would help. Do you have rhythm?'],
  eelestuary: ['Electric Eel Estuary. They hold hands. That is the entire problem.', 'Shocking, I know. I have been saving that one.'],
  powergrid: ['Power Grid Passage. Danger, high voltage. The sign is the only safe part.', 'Your boat is now a very short extension cord.'],
  hologram: ['Hologram Harbor. Half of this is not there. I will not say which half.', 'The beams are real. The harbor is a rumor.'],
  minemile: ['HARD STAGE: Minefield Mile. One mile. So many mines. Tiptoe.', 'They go off in bunches. Find the gaps between the bunches. There are at least two.'],
  grinder: ['HARD STAGE: The Grinder. It grinds.', 'Smash the hub and the saw stops. Or donate a side of the boat. Your call.'],
  bladepass: ['HARD STAGE: Swinging Blade Pass. Haircuts are free and mandatory.', 'Watch the swing. Then go behind it. Behind it. BEHIND it.'],
  lockdown: ['HARD STAGE: Total Lockdown. Nine gates, one of you.', 'Every door here is closing. It is not personal. It is a little personal.'],
  boiling: ['HARD STAGE: Boiling Point. The river is cooking and you are in it.', 'Bubbles mean move. Everything is bubbles. I see the flaw.'],
  avalanche: ['HARD STAGE: Avalanche Alley. Shh. Too late.', 'The mountain is coming to you. That is what people mean by service.'],
  twistertown: ['HARD STAGE: Twister Town. The houses here are mostly in the next town.', 'If you see a cow go past, wave. It is only polite.'],
  laserlabyrinth: ['HARD STAGE: Laser Labyrinth. Sixteen beams and not one apology.', 'Go when it is dark. Stop when it is bright. You cannot stop. Go when it is dark.'],
  maxsecurity: ['HARD STAGE: Maximum Security. Lights, lasers, mines. They really love whatever is in here.', 'Do not trip the alarm. You are going to trip the alarm.'],
  pressure: ['HARD STAGE: Pressure Cooker. Steam below, gates ahead, me above.', 'If you cannot stand the heat, that is unfortunate, because there is no exit.'],
  crusher: ['HARD STAGE: Clockwork Crusher. A giant made a clock and forgot the numbers.', 'Tick. Tock. Crunch.'],
  obstacledoom: ['HARD STAGE: Obstacle Course of Doom. I had leftovers.', 'Jump, dodge, duck, regret. In that order.'],
  krakenlair: ["The Kraken Queen's Throne. You came to her house. In a boat. Think about that.", 'Bow politely. Then ram her helpers.'],
  flagshiplair: ['Dreadwater Blockade. Nobody has ever got through. They made a banner about it.', 'She has mines, kegs and a very big hat.'],
  robodamlair: ['Robo Dam Reservoir. The dam is awake and it would like a word.', 'It holds back a billion tons of water and none of its feelings.'],
  serpentlair: ['Stormcoil Reach. The storm has a head. And teeth. And it is looking at you.', 'When a line lights up on the water, leave the line.'],
  titanlair: ["The Titan's Forge. He makes mountains. He breaks boats to relax.", 'It is raining rocks. Bring a hat made of steel.'],
  crablair: ['Clockwork Tidepool. A crab the size of a bus, wound up and furious.', 'When both claws come in, hold your line. Trust me. When have I ever lied?'],
  mimiclair: ['The Too-Good Treasury. So much gold, just lying there. Smiling.', 'That chest has teeth. That chest has definitely got teeth.'],
  admirallair: ['The Drowned Fleet. The Admiral sank years ago and took it badly.', 'If you cannot see him, he can see you. If you can see him, also bad.'],
  capysprings: ['Capybara Hot Springs. Nobody here has ever been stressed. Learn something.', 'They put fruit on their heads. No one has asked why. That is how calm it is.'],
  turtletide: ['Turtle Tide. No hurry. No obstacles. No reason to steer like that.', 'They live to a hundred and fifty by not doing what you do.'],
  swanserenade: ['Swan Serenade. Graceful above the water. Paddling like mad underneath. Relatable.', 'Do not be fooled. Off duty, swans are awful.'],
  sealsnooze: ['Seal Snooze Cove. Please keep your voice down. They are on their ninth nap.', 'I have never seen anything so round be so asleep.'],
  lanterndrift: ['Lantern Drift. Every light is a wish somebody made. One of them wished you would hurry.', 'It is lovely. I am not crying. I do not have the hardware.'],
  frogchoir: ['Frog Choir Pond. They know one song. It has one word. They commit to it.', 'Ribbit, in four part harmony. I have paid for worse concerts.'],
  hogteacups: ['Hedgehog Teacups. Tiny, spiky and taking the waters. The water is tea.', 'Do not hug them. I know. I know.'],
  slothfloat: ['Sloth Float. They booked a week. They have been here since spring.', 'One of them is waving at you. It will be done waving by Tuesday.'],
  dolphinhoops: ['Dolphin Hoops. The dolphins went through every hoop. No pressure.', 'They are laughing with you. No, listen again. At you.'],
  pinatabay: ['Piñata Party Bay. Hit them. Finally, a stage that suits your steering.', 'They are full of gold. They have been waiting for someone this clumsy.'],
  dragonhoard: ["Dragon's Hoard. The dragon is at the dentist. You have about a minute.", 'Bump the chests, grab the gold, and put nothing back where you found it.'],
  rainbowend: ["Rainbow's End. So it was real, and it was my river the whole time.", 'Pots of gold, chains of hoops, and not one leprechaun to complain.'],
  goldfountain: ['Fountain of Fortune. People throw coins in. It throws them back. Harder.', 'Do not make a wish. Just catch.'],
  galleon: ['The Sunken Galleon. Finders keepers is the actual law down here.', 'The crew has moved on. The turtles are fine with you taking the chests.'],
};
