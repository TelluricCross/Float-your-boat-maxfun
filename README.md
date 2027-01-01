# Float Your Boat: Max Fun

An experimental version of Float Your Boat 3.0 with lots of extra things to do. See "Max Fun" below for everything new.

- **Block tiers:** wood → hardwood (22 hp, burns faster and hates acid) → ironwood (50 hp, still floats); iron → steel (70 hp, heavier) → tungsten (95 hp, very heavy, lightning hits it 60% harder) → titanium (119 hp, light, fireproof). Plus bumper, spiked ram, keel, warded plate and coin magnet.
- **Crash toughness (Dec 2026):** metal no longer gets both high health AND tiny crash damage. Crash damage taken: iron 80%, steel 75%, tungsten 70%, titanium 65%, ironwood 80%, warded plate 60% (`impact` in PARTS). Top metal is now about 26× as tough as wood in crashes (was 68×).
- **First-time stage bonus:** the first time you ever beat a stage type (Bison Plains, Rust Bayou, the Crazy Stage...), +200 gold on the spot (`REWARDS.firstBeat`), never boosted by combos, perks or River+. Saves from before this count every stage they had already been to as beaten.
- **✨ Shiny blocks:** every block you can get from packs has a shiny version (`shiny_` + its id, made in config.js). Each block from a pack has a 3% chance (`SHINY_CHANCE`) to come out shiny: 10% more health and ram damage, otherwise the same (a shiny cannon fires like a cannon). The Parts tab shows a shiny right after its normal block once you own one; the Build screen has a ✨ Shiny tab.
- **Block packs are the only way to get blocks** (runs, ships, sponsor boxes and the streak give none; day 7 of the streak gives a free pack). The Driftwood Crate drops 5 to 10 blocks and every other pack 5 to 7 (`PACK_COUNT`), by weight (`PACKS` in config.js), and opens when you first reach its stage: Driftwood Crate 300 (start), Iron Chest 1,500 (stage 3), Tungsten Vault 4,000 (stage 5), Titanium Hoard 9,000 (stage 7), Legendary Trove 25,000 (stage 10, one active block guaranteed). The Shop shows each block's odds and NEW on blocks you don't own.
- Candy Factory stage (theme `candy`, js/game/candy.js): a chocolate river with swirls, lollipop trees, gumdrop bushes and candy-cane smokestacks puffing pink steam. The Gingerbread Crew (original little gingerbread workers in a mix of hats: hard hats, chef hats, propeller beanies, party hats, candy-striped top hats and caps) float by on candy inner tubes and work on the banks. The Gingerbread Foreman wades along the bank lobbing giant gumdrops (red warning ring first); 3 cannon hits send him on his break, and a foghorn makes him flinch.
- Active blocks with buttons: cannon, booster, bubble shield, spring, foghorn, repair bench, lumber launcher (js/game/actives.js).
  The lumber launcher hurls 20 wood blocks downstream in a wide spread; they fly for a moment, smash rocks, logs and walls, then float off.
  Found in the Legendary Trove (one guaranteed per pack) and, rarely, the Titanium Hoard.
- Active slots: start with 1, buy slot 2 (24,000) and slot 3 (60,000). The ship's wheel doesn't use a slot.
- Bigger boats (Shop > Upgrades): 150 blocks and a 17x11 grid for 20,000, then 200 blocks and a 20x13 grid for 50,000 (BOAT_TIERS in config.js).
- Ship's wheels: you always have exactly 5 (reset whenever Build opens); place 1-5. More wheels = more steering power.
- The cannon is automatic: every 5 s it fires a 3-ball spread from every cannon at the nearest obstacle ahead of where you're moving (never at friendly creatures).
- Tier packs (4 tiers, opening at 0 / 3,200 / 8,000 / 13,600 m; 600 / 2,700 / 6,600 / 13,500 coins) replace the stage packs.
- 10 stages per run: River Run, then 9 random stages (treasure at 42,800 m).
- 29 random stages. Added in 3.0 part 1: Haunted Bayou (ghost ships), Magma Run (lava flows + lava bombs from the sky),
  Frostbite Floes (icebergs, snowball-throwing penguins), Jungle Rapids (log jams, coconut-throwing monkeys),
  Sandstorm Gulch (gusts push you sideways and hide the view), Sewer Sludge (toxic sludge pools, barrels),
  Neon Canal (floating laser turrets), Megalodon Reef (giant shark), Rubber Duck Pond (chill: giant rubber ducks),
  Storm Surge (lightning strikes with warning rings). Code: js/game/stages-x.js, js/game/theme-art-x.js, js/game/lines-x.js.
- 39 random stages. Added in 3.0 part 2 (no chill ones): Kraken Deep (tentacle slams), Ninja River (shuriken), Toy Box Bay
  (wind-up toy pirate ships), Mushroom Marsh (spore clouds), Crystal Caverns (pitch dark except around your boat),
  Honey Hollow (honey pools, bees dropping honey bombs), Clockwork Canal (spinning gears, conveyor currents, falling anvils),
  Gold Rush Gulch (extra coins, dynamite-throwing cowboys), Nile Run (crocodiles), Digital Domain (firewalls to break through,
  glitchy screen). Code: js/game/theme-art-y.js, js/game/lines-y.js.
- Stage rewards by stage number; never actives.
- Battery: up to 60 fps (8 fps behind the end-of-run recap), batched water streaks, cached coin glows, no music work
  while music is off, audio asleep when everything is muted. Settings > Battery saver: 30 fps, lower resolution,
  fewer particles and streaks, no glow (js/power.js).
- Security: the save is rebuilt field by field on load (js/save.js sanitize): bad, corrupted or hand-edited data is
  dropped or reset, and it can't add properties or crash the game. _headers gives Netlify a strict
  Content-Security-Policy (only the game's own scripts; Google Fonts; no framing; no sending data anywhere) plus
  other standard protections. The offline cache only stores the game's own files and its fonts.
Tuning: ACTIVES, ACTIVE_SHOP, SLOT_PRICES, PACKS in js/config.js.

# Float Your Boat: Max Fun

A top-down boat-building game. You build a boat around a ship core, launch it, and it drifts down a
river on its own. Currents push and spin it, and rocks, logs and banks break its blocks. If the core
breaks, the run is over. Going farther earns coins for block packs and unlocks new parts.

Plain HTML, CSS and JavaScript modules. No build step. Serve the folder with any static server
(for example `python3 -m http.server`) and open `index.html`. Modules won't load from `file://`.

## Max Fun (experimental version)
This is an experimental copy of Float Your Boat 3.0 with extra systems to make runs more varied and give you reasons to come back.
It has its own save (`fyb-max-fun-v1`). The first time it opens, it copies your 3.0 progress over; 3.0 itself is untouched.

**During a run** (`js/game/maxfun.js`, `js/game/bosses.js`)
- **Pick 1 of 3 upgrades as each stage starts.** The game pauses at every new stage and offers 3 random upgrades that last **for that stage only** (they switch off when the next stage starts): Bigger Volley, Rapid Fire, Deck Cannon, Coin Magnet, Golden Touch, Thick Hull, Spiked Ram, Padded Hull, Tailwind, Crowd Favorite, Combo Keeper, Auto Bubble, Coin Rain, Treasure Nose and Log Smasher. They don't stack. Thick Hull fully repairs 10 random damaged blocks (always the core, if it's damaged) for good, plus +25% block health for the stage. Coin Rain drops one coin shower; Treasure Nose adds 25% to the coins picked up during its stage; Combo Keeper saves your combo from up to 2 hits that stage. Second Wind and Self-Repair have been removed. Tap a card or press 1, 2 or 3.
- **Combo meter.** Coins (+1), logs (+1), rocks (+2), minions (+3) and sunk ships (+5) build a combo: x2 coins at 25 and x3 at 60. Bonuses add together (a x3 combo with one Golden Touch makes coins worth x3.25). A real hit resets it (Combo Keeper saves it).
- **Sponsor boxes.** Flashy play fills the Viewers meter: coins, smashed obstacles, sunk ships, combo milestones, flawless stages and boss kills. When it's full, a sponsor box parachutes onto the river ahead. Sail into it for gold, repairs, a 6-second shield, bolted-on titanium, an explosion that clears the screen, or recharged actives.
- **Bosses at stages 5 and 10** (not in treasure stages): Kraken Queen, Dread Flagship or Robo Dam, with a health bar. Each one takes turns slamming the water around you (red rings) and sending minions at you (tentacles, powder kegs, drones). Every minion destroyed, by ramming or by cannon, knocks off a chunk of the boss's health. A win pays +400 gold (+900 at stage 10). If you just outlast the stage, you get +120.
- **Halfway dock** (entering stage 6): spend this run's coins on a patch, a full repair, bolted-on iron or titanium, or a bribe that fills the sponsor meter.
- **Ghost boat:** a see-through replay of your best run (or today's best on the Daily River), with "Ghost: X m ahead/behind" in the corner.

**Mega stages, hard stages and tougher boats** (`js/game/mega-themes.js`, `js/game/mega-art.js`, `js/game/mega-hazards.js`)
- Your boat takes 25% more damage from everything (`BOAT_DAMAGE` in `js/game/maxfun.js`).
- 55 more random stages (104 in all). Five are surprise land stages where the river is dry ground and a herd stampedes across it: Bison Plains (grass), Zebra Crossing (savanna), Musk Ox Tundra (snow), Camel Dunes (sand) and Sheep Meadow (flowers). Bison also charge through Farmyard Float and Rodeo River.
- 10 hard stages, each built to wreck one kind of block: Gelatinous Gulch (huge jelly cubes you must sail through; they dissolve everything but metal), Rust Bayou (Rust Monsters eat metal), The Great Walls (stone walls across the river to smash through), Termite Tide (wood), Acid Rain Rapids (outer blocks), Magnet Marsh (pylons pull metal apart), Firestorm Canyon, Lightning Ladder (bolts hunt metal), Spike Gauntlet (spiked banks) and Bumper Bash (pinball posts). Stages 4 and 7 of every run are always hard stages (two different ones), with a HARD STAGE banner; no other stage is hard. Tuned to wreck roughly a tenth of a typical boat; tuning numbers are in `MEGA` in mega-hazards.js.
- 40 hard stages in all (30 more added Dec 2026, built from the same hazards plus sonic shockwaves that shatter crystal blocks).
- **Stage 9 is always the Crazy Stage** (`procedural` in the code, js/game/procedural.js): rebuilt every run from random parts of other stages (look, rocks, scenery and the hazards of three stages). It opens with a half-size CRAZY STAGE! banner and fireworks.
- **♾ Endless River** (Max Fun tab): exactly like a normal run, but it doesn't stop at stage 10. Every block of 10 stages has hard stages at 4 and 7, bosses at 5 and 10 and a Crazy Stage at 9 (a new mix each time), until the boat sinks (`ENDLESS` in config.js, `pickEndlessCourse` in river.js). Plays at your River+ level. Economy: gold earned past stage 10 is tapered (stages 11-20 pay 70%, 21-30 50%, 31+ 35%) and there's no finish or treasure bonus, so it pays about what normal runs do per minute. It keeps its own best distance and has its own leaderboard; it doesn't count for the Most gold board.
- Leaderboard entries show the River+ level they were played on. Each difficulty keeps its own copy of every board (`alltime_p2` = River+2, etc.), so players keep one best entry per difficulty; the Ranks tab has a difficulty filter (All / Normal / River+1-5; "All" shows each player once, with their best run). Ties (everyone who reaches the treasure scores 42,800 m) rank the harder difficulty first, then whoever got there first.
- **How to play tour** (js/ui/tutorial.js): 12 steps with a spotlight on each part of the game. It starts by itself once for every player who hasn't seen it (new or veteran, it only looks and never changes the save), and replays from ❓ Help in the top bar or "How to play" in Settings. The Shop now lists block packs first.
- **Install on iPhone (Settings, `js/ui/install.js`):** step-by-step Add to Home Screen instructions, with a link to send when it's opened on another device. iPhones keep the installed game's save separate from Safari's, so it offers the save code too. Hidden once the game runs from the Home Screen icon.
- **Pause:** the ⏸ button in a run (or P on a keyboard) freezes everything, music included, behind a Paused screen with Resume and End run. The run also pauses by itself when you switch away from the game.
- **Online leaderboards (Ranks tab):** Daily River, This week and All time by distance, and Most gold in one run (js/leaderboard.js, js/screens/ranks.js). Uses Firebase (Firestore + anonymous sign-in) through plain web requests; the settings go in `js/leaderboard-config.js` and the database rules are in `firestore-rules.txt`. Scores are kept on the phone until there's a name and a connection, and an entry only ever goes up.
- **Player count (js/visits.js):** every device adds 1 to `visits/YYYY-MM-DD` once a day (people, and fresh for a first visit), with no name, player id or sign-in. The owner sees it on admin.html. Needs the `visits` part of `firestore-rules.txt` published. Never counts from the test copy (TEST) or localhost.
- **Fish shows (js/diner/shows.js, run by tank.js):** 33 groups of aquarium fish. With enough of a group in the tank they put on a show: a way of swimming (MOVES), a tune (TUNES, eighth notes played with tone()), lights and lines. Pearls the first time. Found ones and hints are under Fish, then Fish shows.
- **Fish eggs (js/diner/babies.js):** two different fish of level 3 (EGG_LV) lay one egg. It takes 1, 4 or 8 hours (EGG_HOURS) for a rare, legendary or mythic baby: `egg.till` is when it's ready. Pearls hatch it sooner (EGG_RUSH for every hour left). A fish can be a parent once a day (`ld`). A baby is `{ k, tail }`: the front half of one kind's painting and the back half of the other's, cut and matched on a canvas, so new fish work by themselves. kindOf() in tankbook.js says what it's worth. It counts as both kinds in shows.
- **Aquarium themes (js/diner/themes.js: names and prices; themeart.js: paintings, frames, colors and what drifts in the water):** 50 to buy, in five pages under Decorate, for Sand Dollars or pearls. `grow` picks what stands on the sand in 3D (tankgrow.js). Tap a picture to look closer and try it on: `tryT` in tank.js shows it for a few seconds without saving. The six old backgrounds, the Pirate Cove and the Moon Base are the Classics page.
- **More aquariums (TANKS in js/diner/tankbook.js):** the Pirate Cove and the Moon Pool, bought with pearls. Each has its own fish, size, spots, decorations, visitors, egg and frame (PER). `save.tank` is always the one on the screen and the others wait in `save.tank.more`; swap() in tank.js trades places. Bought decorations, shows, races and the wish are shared.
- **Snapshots:** the 📷 button in a run saves a photo to the Photos tab (js/snapshots.js, js/screens/photos.js), where you can save it to your phone, share it or delete it.
- Rust monsters eat the block they latch onto plus the metal blocks touching it edge to edge (one step, no further).
- Cannonballs and pets drive off bison, rust monsters, termites and pylons.
- New block in the Shop: **Coin magnet** (6,000 gold) pulls in coins around it.

**Pets** (`js/game/pets.js`, `js/screens/pets.js`; the Pets tab, and the Mystery Pet Box in the Shop)
- 104 pets in 4 rarities (including the Goth Sloth): Common, Rare, Epic and Legendary. Rarer pets bonk harder and more often.
- Your chosen pet stays just ahead of your boat. Swimmers swim (the otters float on their backs); the rest ride inner tubes or dinghies.
- Every few seconds it zips off and bonks the nearest obstacle or attacker ahead: rocks, logs, ships, monsters, bank shooters and boss minions. Obstacles (rocks, walls, logs, barrels) break in one bonk. It never touches friendly creatures, can't be hurt, and has no collision.
- The Mystery Pet Box costs 10,000 gold and gives a random pet you don't have yet; you never get the same pet twice. Choose your companion in the Pets tab, or sail without one.

**Pop-up timers during a run:** the upgrade picker picks one at random after 8 seconds, and the halfway dock closes itself after 15 seconds.

**Outside a run** (`js/meta.js`, `js/screens/fun.js`; the new Max Fun tab)
- **Login streak:** 100 to 500 gold for days 1 to 6. Day 7 gives 1,500 gold plus a free block pack (the best one you've opened). Missing a day starts the count over, but nothing is taken away.
- **Daily quests:** 3 per day, the same for everyone that day, worth 300 to 800 gold each, plus 1,000 for finishing all three. A dot on the tab means quests are left.
- **Daily River:** the same course for everyone that day, with today's best distance saved and its own ghost.
- **River+ 1 to 5:** finish the river to unlock the next level. Each level adds +20% hazards, one more attacker per stage and +15% damage, with +25% to +125% on the coins you pick up. Stars count your wins at each level. If you've already reached the treasure, River+1 starts unlocked.
- **Boat style:** 5 wake trails, 5 flags and 5 paint jobs. They're cosmetic only.
- **Collection book:** every stage, creature and boss you've met, with ??? for the rest. Each new creature pays +50 gold.
- **Blueprints** (Build screen): 5 slots to save and load boat designs. Loading uses only the parts you own and tells you what's missing.
- **13 new achievements** for bosses, sponsors, combos, upgrades, streaks, style and River+.

## Treasure stages and winning (3.0-b4)
- **Treasure stages**: about 1 run in 10 swaps one random stage for a treasure stage (never more than one per run): El Dorado (Inca gold pyramids), The Gold Treasury, Golden Otter Grotto, Golden Cat Palace, Diamond Caverns. No obstacles at all, and entering one pays **+1,000 gold** with a big flashing banner. Tuning: `TREASURE_CHANCE` and `REWARDS.treasureStage` in `js/config.js`.
- **Finishing all 10 stages** pays **+2,500 gold** (`REWARDS.finish`).
- **Gold, second trim (Dec 2026):** coins are worth 1 to 3 by stage (was 1 to 7), combo x2 at 25 and x3 at 60, Golden Touch +25% (max 2), sponsor gold 20 per coin value, boss wins +250 / +500 (+80 for surviving), treasure stage +1,000, no-steering bonus +25%, daily streak 100 to 1,500, daily quests 300 to 800 (+1,000 for all three).
- **WINNER!**: at the end of stage 10 a giant WINNER! banner appears and the boat keeps sailing for a 10-second victory lap (nothing can damage it) while confetti, trophies, diamonds and fireworks fly across the screen. Then the recap shows. "End run" during the lap skips straight to the recap with the win counted. The celebration is drawn by `drawWinParty` in `js/game/theme-art-z.js`.

## Install it on your phone

The game is an installable web app: once it's on a website, phones can add it to the home
screen, open it full screen, and play offline.

1. Put the folder online. The easiest free way: unzip it, open https://app.netlify.com/drop on a
   computer, and drag the `treasure-river` folder onto the page. You get a link ending in
   `netlify.app`. Make a free Netlify account and claim the site if you want to keep it.
   (GitHub Pages or any other static web host works too.)
2. Open that link on your phone.
   - iPhone: in Safari, tap Share, then **Add to Home Screen**.
   - Android: in Chrome, tap the ⋮ menu, then **Install app** (or **Add to Home screen**).
3. Open it from the home screen icon. Turn the phone sideways for the best view.

Progress saves on the phone itself, so each device has its own save.
When you change any game file, change `VERSION` in `sw.js` so installed copies pick up the update.

## Folder layout

```
index.html               page markup (screens, tabs, dialog)
manifest.webmanifest     app name, icons and full-screen settings for installing on a phone
sw.js                    service worker: keeps the game on the phone so it works offline
icons/                   home-screen icons
css/styles.css           all styles
js/
  main.js                entry point: wires screens, shell and game together
  config.js              ALL game data: parts, stages, packs, physics and reward numbers
  util.js                small helpers
  save.js                player progress (coins, best distance, inventory, boat design)
  boat.js                boat helpers shared by build screen and game (stats, attached blocks)
  art.js                 block drawings
  ui/shell.js            top bar, tab router, pop-up dialog
  screens/build.js       build grid
  screens/shop.js        block packs
  screens/parts.js       parts list
  physics/body.js        2D rigid body (position, angle, velocity, forces, impulses)
  physics/contact.js     collision response (bounce, friction, spin from glancing hits)
  world/river.js         river shape, stages, current field (main flow, jets, eddies)
  world/spawner.js       places rocks, logs, jets and eddies ahead of the boat
  game/vessel.js         the boat as a rigid body made of blocks; rebalances when blocks break off
  game/hazards.js        stage hazards: sticky candy, chocolate, lava, gravity, enemy ship AI, dragons and fireballs
  game/monsters.js       UFO abductions, mosasaurs, catapults, battleship guns, viking boarders, boulders, shells, presents
  game/stages-new.js     football throwers, reindeer and elves, the supervillain and missiles, laser cats, jetpack kitties, waterfalls
  game/theme-art-new.js  drawings for those, and the tunnels
  game/narrator.js       the System AI: commentary, stats and achievements
  game/lines.js          commentary lines and the original achievements
  game/lines-more.js     extra commentary
  game/lines-stages.js   commentary for the alien/prehistoric/viking/castle/harbor stages
  game/lines-new.js      commentary for the football/Christmas/villain/cat/waterfall stages
  game/achievements-more.js  about 100 more achievements, counted from stats
  screens/achievements.js    achievements tab
  game/theme-art.js      drawings for each stage theme (decor, rocks, pirates, zones, dragons, black holes)
  game/abilities.js      special block behaviours (steering hooks live here)
  game/input.js          keyboard and touch controls
  audio/sound.js         Web Audio setup, music/sound on-off settings, and every sound effect (all synthesized)
  audio/music.js         the procedural sea shanty, with a different style for each stage
  game/engine.js         the run: physics loop, collisions, damage, progress, results
  game/render.js         drawing the river, boat and HUD
```

## Steering

The ship's wheel (available from the start: new games get 2, and every run's River Run reward is one; it's never on your boat unless you place it) lets you hold up/down (arrow keys, W/S, or the on-screen buttons) to slide across
the river at up to 280 px/s, four times as fast as a pirate ship. It reacts fast and stops the slide when you let go. Each wheel pushes about 25 wood blocks' worth of weight at full
strength (big heavy boats steer slower). You only ever get one: new games start with it, and extras become stone. It pushes on the boat's centre, so it doesn't spin you.

No-steering bonus: launch without a ship's wheel and the run pays +25% river coins
(`REWARDS.noWheelCoins` in `config.js`). It's decided at launch.

## Stages

| Stage | Theme | Dangers | Helpful part |
|---|---|---|---|
| River Run | normal river | rocks, logs | stone, rubber bumper |
| Pirate Cove | tropical | 16-plank boat-shaped pirate ships that wait ahead of you and drift into your path (they can't catch you from behind), barrels | spiked ram |
| Candy Land | candy | sticky candy (slows you), chocolate (hurts exposed blocks) | wax hull |
| Dragon Peaks | volcanic | dragons with fireballs, lava (hurts wood most) | obsidian, metal |
| Star Stream | space | planets and black holes that pull you in | gravity anchor |

## Stages (v3.0: random course)

Every run: stage 1 is River Run, then 4 stages picked at random from 19 (no repeats). A dark tunnel with
lanterns covers each stage change. Runs don't give blocks: blocks only come from the block packs in the Shop,
and reaching stages 3, 5, 7 and 10 for the first time opens the better packs.

| Stage | Dangers | Helpful parts |
|---|---|---|
| Pirate Cove | pirate ships that line up in your path | spiked ram |
| Candy Land | sticky taffy, chocolate that melts outer blocks | wax hull, keel |
| Dragon Peaks | dragons and fireballs, lava | obsidian, titanium |
| Star Stream | planets and black holes pull you in | gravity anchor |
| Alien Skies | 3 UFOs that lift your boat and drop its front on a rock | beam jammer, alien alloy |
| Primal Waters | giant mosasaurs that stalk, lunge and bite | turtle shell, bone spikes |
| Viking Fjord | longships that slide into you; vikings board and chop | round shield, dragon prow |
| Castle Moat | catapult boulders (red ring = landing spot), outer blocks only | slate roof, plate armor |
| Harbor War | 200-block battleships with 4 gun turrets | reactive armor, battleship steel |
| Gridiron Rapids | quarterbacks throw footballs that hit and shove | bumper, shield |
| Jingle Bay | reindeer and elves drop presents; misses burst into coins | slate roof |
| Doom Lagoon | a supervillain fires homing missiles; jammers confuse them, rocks block them | reactive armor, jammer |
| Cat Chaos | laser cats, cuteness overload zones that slow you, jetpack kitties that drop coins | obsidian (laser-proof) |
| Thunder Falls | waterfalls drop you onto rocks below; steer for the gaps | alien alloy (drop-proof) |
| Robo Canal | a giant robot stomps (shockwave rings) and fires an eye laser | titanium, obsidian, reactive armor |
| Castle Breach | 3 castle walls across the river, each with a weaker wooden gate | spiked ram, dragon prow |
| Otter Lagoon | chill: no obstacles, nothing attacks, giant otters floating, extra coins | - |
| Blossom Brook | chill: lily pads, flowers, butterflies, extra coins | - |
| Panda Grove | chill: pandas floating with bamboo, extra coins | - |

Stage positions and river speed are in `config.js` `SLOTS`; each stage's look and hazards in `THEMES`; hazard strengths in `HAZARDS`.
Block packs are in `PACKS` (five tiers, opened by reaching stages 1, 3, 5, 7 and 10).

## Sound (v2.3 Sound Update)

Everything is synthesized with Web Audio, so there are no sound files. Music and sound effects each have an
on/off button and a volume slider (⚙ Volume in the top bar, or ⚙ next to End run during a run); the choice is saved. The same Settings panel has Reset game (asks first), which wipes all progress but keeps sound settings.

- Music: a meandering sea shanty, written as it plays. Each stage has its own style in `audio/music.js`
  (`STYLES`): scale, tempo, instruments and drums. Accordion shanty on the river, fiddle in Pirate Cove,
  music box in Candy Land, horns and drones in Dragon Peaks and Viking Fjord, glassy echoes in space,
  a theremin for the aliens, marimba and toms in Primal Waters, recorder and lute at the castle, brass march at war.
- Hits sound like the block's material (wood knock, metal clang, stone crunch, rubber thump, crystal ping, bone clack),
  and broken blocks crumble in their own way. Far-away sounds are quieter and panned left/right.
- Pirates shout "yargh", vikings yell as they board, aliens chatter, mosasaurs growl and chomp, catapults creak and whoosh,
  shells and sinking battleships explode.

## How the physics works

- The boat is one rigid body. Each block adds mass at its own position, so the centre of mass and
  spin inertia come from your design. When blocks break off, they're recalculated.
- Every block feels water drag toward the local current, split into front/back and sideways grip.
  Because each block feels the current at its own spot, uneven currents twist the boat.
- Collisions use impulses at the contact point, so off-centre hits spin the boat. Damage depends on
  impact speed, the obstacle's hardness, and the block's `impact` value.

## Adding a steering block (ready to go)

Two steering behaviours already exist in `js/game/abilities.js`: `rudder` and `thruster`.

1. In `js/config.js`, uncomment the `rudder` (or `thruster`) part at the end of `PARTS`.
2. In `js/art.js`, add a drawing function named after it (`rudder(g) { ... }`) inside `ART`.
3. Add its colour to `BLOCK_COLORS`.

That's all. Touch buttons for the controls it needs appear automatically during a run
(see `inputsNeeded` in `abilities.js` and `showTouchControls` in `input.js`). Keyboard: arrows or WASD.

To make a new kind of ability, add an entry to `ABILITIES` with an `update()` that applies forces to
the boat (`body.applyForceAt(x, y, fx, fy)` or `body.applyTorque(t)`), then list it on a part:
`abilities: [{ type: 'myAbility', power: 2 }]`.

## v3.2 changes
- At most 6 mobs per stage (ships, monsters, bank shooters, flyers), spread through the stage. `WORLD.MOBS_PER_STAGE` in config.js.
- All block hit points cut by 30%.
- Mobs stay in their own stage (js/game/fence.js): they can't enter tunnels, hunters leave when you go into the tunnel, bank shooters stop firing, boarders jump off.
- Creatures (mosasaurs, dragons, UFOs, robots, etc.) pass through obstacles. Boats and enemy ships hit rocks, logs and banks, and enemy ships now also bump into each other.

## Change name and End run check
- Ranks tab: a large gold **✏️ Change name** button (also in Settings: "Change leaderboard name"). Renaming updates your name on every board and difficulty you have a score on, with Cancel and a "Name changed" confirmation. (The old button used the `small` style, which short landscape screens hide, so it was invisible on phones.)
- Ranks messages ("No scores yet", upload errors) now stay visible on short screens.
- **End run** (the in-run button, the pause menu and the keyboard shortcut) now pauses and asks "End this run?" with Keep sailing / Yes, end run. After you reach the treasure it ends straight away, since there's nothing to lose.
- Build screen: Total health is rounded up to a whole number (shiny blocks add 10%, which can leave decimals).
- Leaderboards: if River+ boards can't be read (old database rules), the "All" view still shows the normal scores.

## Updates
- Installing a new version always downloads fresh files from the website (never the browser's older saved copies), so a phone can't end up with a mix of old and new files.
- When a new version has downloaded, a gold "New version ready: tap to update" banner appears (never during a run; it waits until the run ends). The game checks for updates when it comes back on screen and every 20 minutes.
- Settings shows which version is running, e.g. "Version 4.52". The number after "4." is the service worker VERSION number in sw.js, and release zips are named to match (float-your-boat-max-fun-4.52.zip).
- GitHub Pages can keep serving old files for up to about 10 minutes after an upload.
- Rust monsters and termite swarms latch onto a block they like (metal / wood) and stay until it is destroyed, then leave (one block each). While eating, the blocks of the same material touching that block (edge to edge, not the core) take damage in step, ending at 50% of their health when the eaten block is destroyed. With nothing they like in reach they take a short timed bite of another block, then leave. Cannonballs and pets still drive them off.
- Every stage with rust monsters or termite swarms has exactly 3 of them (Chaos Rapids: 2 rust monsters + 1 termite swarm).

## Enemy projectiles
- Fireballs, catapult and thrower lobs (boulders, presents, anvils, lava, gumdrops, honey, acid, bolts, tentacles), missiles, battleship shells and thrown balls only hit **exposed (outer) blocks**. A big projectile does full damage to every exposed block in its blast (no falloff).
- Every block touching a hit block (edge to edge) takes **25% splash** (the biggest one if it touches several hit blocks).
- **Warded plates** take no splash, and a Warded plate that is hit passes no splash to the blocks behind it. (Warded plate and Rubber bumper still take reduced boulder/shell damage from their own stat.)
- Lightning, acid rain, boss slams, monster bites, waves and laser beams are unchanged.

## Patch notes and new tour pages (do this for every update)
- **Patch notes:** Settings → 📜 Patch notes, from `js/patchnotes.js`. Every update adds an entry at the top of `PATCH_NOTES` (`v` = the number after "4." = VERSION in sw.js).
- **Tutorial (10.3):** new players get the first-sail tutorial (js/ui/tutorial.js `firstSteps`, then js/game/coach.js on the river). Tours never open by themselves: they're topics in ❓ Help (`TOURS`). A new page gets `id` and `added: '<version>'`, which puts a dot on ❓ Help until it's seen.
- **Full-screen builder (10.3, phones):** js/screens/build.js `openBuilder`/`drawView`, body.bphone and body.bfull at the end of css/styles.css.
- *(before 10.3)* **New tour pages:** a page added to the tour later gets `id` and `added: '<version>'` in `STEPS` (js/ui/tutorial.js). Players who already finished the tour see only the pages they haven't seen, once, at game start ("New in the tour"); new players get the whole tour. Seen pages are kept in localStorage `fyb-max-fun-tutorial-seen-v1`.
- Pinball bumper posts (Pinball Panic, Bumper Bash) kick whatever touches them away at 460 px/s (`POST_KICK` in engine.js), once per bump.

## Supervillain lairs (4.61)
- 10 standard stages (`magnetlair` … `sweetlair` in mega-themes.js), each with `villainCount: 3` and `villainSkin`. Villain stats, colours and catchphrases: `js/game/villain-data.js`; drawings, new projectiles (magnet, ice, coin sack, shadow orb) and lair scenery (lair spire, vat, monitors): `js/game/villain-art.js`.
- Villains reuse Doom Lagoon's villain behaviour (hover, fire, leave after a while; cannons and pets drive them off). Lob attacks use the projectile rule via `api.blast`.

## 97 more stages (4.62)
- Settings: `js/game/new-themes.js` (merged into the stage list by mega-themes.js). Mechanics: `js/game/new-stages.js`. Drawings: `js/game/new-stages-art.js`.
- New stage keys: `shipCount`/`shipSkin` (strafing flyers firing laser bursts; each bolt hits one outer block via `api.blast`; 3 hits shoot one down), `tosserCount`/`tosser` (bank characters lobbing things, 1 hit knocks them over), `traffic`/`carSkin` (moving rocks of style `car` crossing the road, max 6), `walkers`/`walkerSkins` (people/animals that flee the boat and never touch it, max 12), `lanes` (road markings), new grounds (road, cobble, wetroad, snowroad, sandroad, lane, turf, dirt), and `half`/`bend` for narrow winding canyons (tested with a 200-block boat: never stuck).
- City traffic, walkers, road markings and canyon shapes are never copied into the Crazy Stage.
- 15 new rock styles (car, pebble, chess, dice, domino, checker, card, marble, puzzle, tile, statue, cell, diatom, pin, puck) and 15 bank scenery types.
- Steering stick side (4.63): Settings → Steering stick Left/Right, saved per device in localStorage `fyb-max-fun-steer-v1`. Right adds `body.steer-right`, which mirrors the run screen (stick right; active buttons, End run, Commentator and pause/photo/sound on the left; subtitles shifted right).
- Tour page `steerside` (added 4.64) lets players pick the stick side right in the tour; shown once to anyone who hasn't seen it.
- 4.65: boss slams/minions no longer apply the damage multiplier twice (api.hit already applies funDmgMul).

## 4.66
- Auto Drive block (`autodrive`, Shop only, `SPECIAL_SHOP`, 250,000): uses the helm ability with inputs from `steerInput()` in engine.js, which scores lanes ahead (obstacles, banks) every 0.12 s when the player isn't steering. Counts as steering for the no-steering bonus.
- Keels: `keelTurn()` turns the boat so the keel blocks' centre points upstream; turning speed grows with the number of keels.
- Actives: Tow magnet (id `spring`, reach 2200 px), Bubble shield with `shieldHp` pool (`soak()`), solid collision (`shieldCollide()`), 6 s, cd 22; Repair bench fully repairs 10 random damaged blocks (+5 per extra bench); Booster 720/560.
- Rust monsters/termites aren't cannon or pet targets. Bison shove 300. Broken pieces collect coins (`takeCoin`).
- Viewers meter renamed Streak; it only fills from smashing obstacles (rocks, logs, ships, minions, boss kills).
- Cosmetics: 31 in total, bigger trails, Custom paint (pixel editor in fun.js, colours saved in meta `cos.pix` as "column,row": colour).
- Upgrade picker: 15 s with a wheel or Auto Drive (`PICK_TIME_STEER`). Spaceships drawn 2x bigger (hit radius 70).
- iPhone: no pinch/double-tap zoom, notch-safe play area, Add to Home Screen tip (iPhone Safari only); iPad uses webkitRequestFullscreen.
- 4.67: stacking active blocks (STACK in actives.js): per extra copy, button blocks recharge 20% faster (max 2x), cannon 10% faster, and each block gets its own bonus. Run buttons show ×N.
- 4.68: pinball bumper posts break on your boat's 3rd bump (POST_BREAK in engine.js); cracks drawn from r.bumps.
- 4.69: removed the #v-play safe-area padding (it pushed the run screen off the right edge on cutout phones); HUD/buttons still offset by safe-area rules.
- 4.70: coreSafe() in engine.js: a fully covered core ignores hit/burn/touch (all direct, splash and area damage).
- 4.71: tour page core470 (exposed blocks + core armour, mini grid diagram .tut-core).
- 4.72: .acts fits between HUD and End run (--n set in actives.js, container query sizing); kAI moved to Settings (vrow); End run + icon row at bottom:10px; sound.js only relabels .sndt[data-snd].
- 4.73 (hidden, no patch note): Settings panel fits short screens (2-column buttons, scrolls).
- 4.74: Parts cards (.pc): fixed 48px icon column, .tag sits in the text column, .lockt on its own line.
- 4.75: bubbleHits() in actives.js: BUBBLE_POP=2 hits on spawn, BUBBLE_BUMP=1 on contact every 0.5 s; kicks rust/termite (rest) and vikings.
- 4.76: booster thrust (ACTIVES.booster.time=2, run.act.thrust/thrustDir); collideVessel + shieldCollide smash rocks/logs while thrusting; bubble-kicked rust/termite go to 'leave'.
- 4.77: api.damageLog (byPlayer) used by hitTarget; pieces count via run.pieces.includes(v) in collideVessel.
- 5.0: Launch tab (renderLaunch in screens/fun.js), Daily tab; Build-as-You-Go (game/buildrun.js); Reward Wheel (meta.js WHEEL); River+ extra stages (config EXTRA_SLOTS, river.js courseSlots); Phantom Vault + new blocks; Ghost Horn; tutorial rewrite (INTRO + TOURS in ui/tutorial.js); name prompt (main.js askName). Firestore rules updated (build board, River+ score caps).
- 5.0-r2 (hidden, no patch note): Build-as-You-Go floating blocks 2.5x size (BUILD.float), snap on at normal size. sw '-rN' tag = hidden update; Settings shows the part before it.
- 5.0-r3 (hidden): Build-as-You-Go spawns by rarity (pack tier weights TIER_W, ACTIVE_CHANCE 0.05-1%), rarer blocks and actives more common deeper (depthOf).
- 6.0: Fishing update. js/fishing.js (fish, orders, ranks, pearls, Tackle Boxes, weekly hold clear), js/game/fishrun.js (Fishing River: fish replace coins, docks/marinas, deco, net, zoom 0.85, FISHRUN.keep 0.13), js/screens/fishing.js (Fishing tab), fish pets (game/pets.js FISH_PET_DEFS), fish leaderboard + firestore rules, wheel fishrun slice. Boss minions spawn behind the boss. sound.js boulderLand crash fixed.
- 6.1: 6 tabs (ui/shell.js GROUPS + #subtabs; Photos from Settings #photosBtn), tutorial INTRO rewritten + TABS60 'where things moved' tour (key tabs60), tab tours on 'screenshow' event; Build shows 2 pet spots (petCard); parts list scroll cues (palHint/palPeek, list sized to screen on short screens); Build-as-You-Go coreHelm (steering grows with mass); fishing: bigger fish (FISHRUN.size/catchR), keep 0.10, steering tip, no halfway dock, Fish Magnet / Fish Frenzy, no gold sponsor boxes.
- 6.1-r1: ghost ship sails closer (actives.js allyTarget uses side-to-side half-width, GHOST.gap 15); 6.1 patch note added.
- 6.1-r2 (hidden): Ghost Horn upgrade: one 50-block ship per horn (fleet: sides then ahead), 15 s, phases through rocks/logs (no collideVessel), piercing ghost cannonballs (power 1.5, pierce 3, 3 per volley), broadside vs bosses/ships, crew grabs coins/fish (api.takeCoin), clingers flee (shakeOffClingers), fog/crew/wake visuals. run.act.ally -> run.act.allies.
- 6.1-r3 (hidden): Launch tab: River difficulty is a selector (no auto-launch), new River card with 'Sail the river', difficulty tags on each launch card, fishing always Normal (maxfun mods fixed); Launch tour updated + one-time 'news' page for existing players (news pages skipped in first tours).
- 6.1-r4 (hidden): Neon glow paint redone: dark hull, glowing light-tube edges, pulse, slow shared colour cycle, glow on the water (render.js neonHalo/neonHue); swatch cycles colour.
- 7.0: 10 custom Fishing River stages (game/fish-stages.js settings + game/fish-stage-art.js scenery; fixed order via fishThemes; per-stage fish odds cold/sea/fishBoost/koiX in rollFish; per-stage water deco fdeco in fishrun.js: lobster, lily, lantern, crate, icefloe; new tossers crabber/bear/docker with crab/salmonfish/crate shots; fishing scenery drawn 1.6x).
- 7.0: Block Synthesizing: js/synth-data.js (rules, codes, traits, legends, id format syn<gen>[s]_<codes>), PARTS is a Proxy in config.js that builds synth blocks from ids on demand, js/synth.js (machine: plan/start/skip/collect, save.synth), js/screens/synth.js (Synth page + codex), art.js synthArt (emblems, teal corner, legend crown), Build palette Synth tab, achievements, tutorial.
- 7.1: Consumables: js/consumables.js (10 one-run boosts, prices, daily limits, inventory, pick up to 3 on Launch, takeForRun), Shop section, Launch card, wheel 'cons' slice (Lucky Doubloon wheel-only), hooks in engine/maxfun/actives/fishrun, boosted runs skip Endless/Build boards, tutorial pages shop-cons/launch-cons.
- 7.2: Bug fixes: render.js resetLines() after stage decor and before the boat (canvas state leaks made Haunted/Pumpkin slow), spawner prunes ztossers, Revive picks nearest-to-core first and run.lost capped at 80, block cap in boltOn/Revive for Build-as-You-Go, active stack badge bottom-left; Jaws lines/achievement titles and manifest tagline replaced with original text; unused FISH_THEMES/FISH_HARD removed.
- 7.2-r1 (hidden): leaderboard name filter (nameProblem in leaderboard.js, client + firestore-rules.txt), admin.html/js/admin.js (owner deletes entries; owner id in isAdmin()), privacy.html linked from Settings (contact email still to add), fonts bundled in fonts/ (Lilita One + Nunito variable, OFL), Google Fonts removed, _headers CSP allows only own files + Firebase.
- 7.2-r2 (hidden): Crystal Caverns no longer dark (cave overlay removed from drawOverlayY, cave lines reworded); pinball posts (Pinball Panic, Bumper Bash) are plain obstacles with rock hp (postKick removed), crack as they take damage, cannons can target them.
- 7.3: Bug fix: save.js fitDesignToInv() takes blocks off the boat when it holds more than you own (called by synth.start and on load), fixing '-1 left' after synthesizing placed blocks; outdated 'pitch dark' dock line replaced.
- 7.4: Bug fix: coin/fish pulls (magnet blocks, magnet upgrade, Tow magnet coins and boxes) add the boat's speed so items behind a fast boat catch up.
- 7.4-r1 (hidden): Auto Drive steers toward coins (fish on the Fishing River, at higher priority) and boss minions, capped below obstacle cost (AUTO in engine.js); new Shop-only Auto Clicker block (autoclicker, 250,000 gold, River+3) fires actives when charged; Shop Special section generalized over SPECIAL_SHOP.
- 7.4-r2 (hidden): Build parts list tabs are compact (icon + count over a short name) so they fit the narrow phone palette.
- 7.4-r3 (hidden): Auto Drive steers like 5 ship's wheels on top of placed wheels (helm ability share: wheel 1, Auto Drive 5; wheelCount sums shares).
- 7.4-r4 (hidden): long-press no longer selects text or opens the phone's Copy/Share menu (user-select none on the page, text fields excepted; contextmenu blocked outside fields).
- 7.4-r5 (hidden): the old Auto Drive (id autodrive) is now Advanced Auto Drive; new plain Auto Drive (autosteer, 50,000 gold, no River+ lock) only avoids danger with one wheel's push. unlockText reads SPECIAL_SHOP/SPECIAL_PLUS.
- 7.4-r6 (hidden): new Advanced Auto Steer brain (js/game/autosteer.js: whole-boat, per-block timing, dodges lobs/boss slams, protects core/inner blocks; 50-run tests: finish 12%->60%, +37% gold, -21% damage/km); names Auto Steer / Advanced Auto Steer; Hull Polish and Ram Grease 25%; run-screen boost icons (tap for info, pulse at launch); 'Next run' bag (js/ui/bag.js) on Build, Shop and Launch.
- 7.5: Quit and finish later (pause screen) + automatic resume point every 3 s and on hide/close (engine.js saveRunState/resumeRun/leaveRun, key fyb-max-fun-run-v1); resume prompt on start (main.js offerResume) and Launch-tab card; Golden Koi drawn as a pond koi (pets.js drawPondKoi).
- 7.5.1: Bug fixes: Build grid tap places one block, drag-painting on touch only after a hold (no accidental painting while swiping); Undo runs fitDesignToInv; full-boat counter shakes red.
- 8.0: Idle boat (js/idle.js, js/ui/idlebar.js): Build-tab banner earns 10% of your best Regular/Daily River payout per hour (falls back to distance x River+ rate), 8-hour cap, Collect button; engine.js endRun calls noteIdleBest; meta.idle {last, bank, best}. No patch note (new feature).
- 8.0-r1 (hidden): Build parts list on short screens is about a screen tall (at least the boat grid's height) instead of ending at the screen bottom (the idle banner had made it short).
- 8.1: 6 party gnome stages (js/game/gnome-themes.js settings, gnome-stages.js behaviour, gnome-art.js drawings): chill Gnome Float Lagoon, Gnome Tanning Cove, Best Beta Tester (cybergnomes, double coins); treasure Gnome Yacht Club, Bling Gnome Regatta, Tiki Gnome Luau (yachts throw gold). Idle boat rate = 10% of max(best payout, estimate from all-time best distance x River+ gold). River+ best per level (save.bestPlus) for the progress bar. Boost icons sit beside the River+/Ghost tag.
- 8.1-r1 (hidden): Golden Koi pet: tail points out behind (was reversed), plus twinkling glints and a sparkle trail. Daily River treasure stage only on stage 2 or 3 (meta.js dailyThemes).
- 8.1-r2 (hidden): Settings > Back up / move save (js/ui/backup.js): share/copy/file a save code (FYB1: gzip+base64 of all fyb-max-fun-* keys), restore on another phone.
- 8.1-r3 (hidden): Build grid placing is back to how it was before 7.5.1: a block goes down on touch and dragging paints straight away (no hold). The 7.5.1 Undo fix and red full-boat counter stay.
- 8.2: End-of-stage upgrade revamp (js/game/maxfun.js): rare cards (Borrowed active blocks up to 4 kinds, Chill Ahead), uncommon Spare Part, Lucky Clover, Reroll, Double Pick, Reinforce; Combo Keeper holds max combo. A player's first Chill Ahead is guaranteed on every pick screen until tapped (never auto-picked) and always gives Thanks Beta Testers! (renamed from Best Beta Tester). New run screen layout A (js/ui/hudlayout.js), Auto Clicker switch, pause-menu photo (clean shot) and Settings, one-line caption ticker + caption speed setting. Gnomes drawn in 3/4 view (js/game/gnome34.js): yacht crews, sunbathers, cyber speedboats with water-skiers and jetskis; tube gnomes stay top-down (cyber tube gnomes get the tech belt, visor and pants).
- 8.2-r1 (hidden): The forced first Chill Ahead only counts once the player reaches Thanks Beta Testers! (run.fun.chillSeeAt); sinking or quitting before then brings the card back next run. Run-screen achievement banner wraps long names onto 2 lines instead of cutting them off.
- 8.2-r2 (hidden): A borrowed active block (rare card) starts ready and the Auto Clicker leaves it for you to press for 5 s (run.act.hold) instead of firing it the moment the river starts again. Rebuilding the active buttons mid-run (initActives) keeps the other blocks' cooldowns instead of resetting them all to 0.
- 9.0 (first put out as 8.3, which is what the code comments call it): 100 new stages (js/game/more-themes.js: 66 normal, 12 hard, 8 boss lairs, 9 chill, 5 treasure); 13 new mechanics (tricks.js + tricks-art.js: ramps, hoops, doorways, geysers, mines, swinging weights, spinning blades, gates, twisters, rollers, searchlights, beams, pinatas/fountains) and 9 chill creatures; 5 new bosses with a third move (bosses.js SPECIAL, bosses-art.js); a boss slot has a 60% chance of a lair (mega-themes.js placeLairs). WebGL2 water (water.js), mob lighting (mobshade.js), block finish (js/blockfx.js), explosions (explosions.js), all with an automatic step-down on slow phones. Recorded instruments and effects (audio/*.mp3 CC0, js/audio/samples.js, real.js, sound-index.js). All music is 10 songs (js/audio/songs.js; songsFor picks by stage); the old made-up tunes are gone. Both Auto Steers predict the new obstacles (trickPlan, trickLook).
- 9.0-r1 (hidden): The Chill Ahead card changed the next stage but not what was planned to spawn in it, so its gnomes, otters and so on never came (spawner.js replanStage fixes it). Every gnome stage has 15 to 30 gnomes (a count can now be a [min, max] pair); cyber boats are extras (cyberBoatCount). Gnome Glen has gnomes instead of monkeys. TESTERS in engine.js: a guaranteed Thanks Beta Testers! as stage 2 until it's reached once (meta.testerTreat).
- 9.1: Blurred side view of your boat on an endless river behind the Build screen (js/ui/riverbg.js; see-through menus, solid while touched: body.bfocus, --firm). Bow wave wake for every boat (js/game/wake.js, drawn by the water shader; simple version on flat water), wake cosmetics ride on it. Cosmetic previews (js/ui/cospreview.js). Flags 2x (FLAG_SIZE in maxfun.js), right way up, and save.flagOff hides them in runs.
- 9.1-r1 (silent): the Phoenix wake is drawn in solid fire colours (it was additive and turned white on bright water).
- 9.1-r2 (silent): the slow-phone check in water.js counts only real play (pauses, upgrade picks and the end-of-run screen run slowly on purpose and used to switch the realistic water off for a week). Phones stuck on flat water go back to the real one; each new run and smooth play try one step better; a slow frame caused by a huge boat no longer blames the water.
- 9.2: 300 stages (js/game/stages-300.js, format explained at its top; 214 normal, 32 hard, 8 lairs, 31 chill with drifting pets, 15 treasure) and 4 bosses (jelly, spider, junk, pumpkin: bosses.js, bosses-new-art.js). Textured menus (img/, end of css/styles.css) and HUD plates (js/ui/plate.js). Creature skins and one shared light for river and pets (mobshade.js, creature-art.js, ship-art.js); monsters 15% bigger (dragons not), spaceships dragon-size. All 104 pets redrawn (pet-art.js; pet-heads.js for animals with their own head or build). Build screen: 15 s untouched fades the menus (body.bidle) and shows the side-view boat with its paint, flag, wake and pet (riverbg.js). 5 daily quests that any run can do, 10,000 gold for all. White water around swimmers and bosses.
- 10.0: Pet tricks and levels (js/game/pet-powers.js: 15 tricks, WHO says which pet has which; XP in meta.pets.xp). World map (js/regions.js sorts every stage into 12 regions; js/screens/map.js; a voyage = opts.region). Weekly events (js/events.js, 6 in turn, changes on Mondays; opts.event). Boss trophies (js/game/trophies.js, COSMETICS.trophy). Daily River ghosts of other players (js/rivals.js; needs the ghosts_ rules in firestore-rules.txt published in Firebase, until then the list says it opens soon). Voyages and events don't go on leaderboards or earn River+ stars. New tutorial pages ('10.0'). privacy.html mentions ghosts.
- 10.0-r1 (silent): on the end-of-run screen a short amount always stays on one line (a long 'First time beating' list used to squeeze '+1,600 gold' into a sliver), and big amounts there have commas.
- 10.0-r2 (silent): the boat behind the Build menus is a real one with your blocks built into its hull (js/ui/ships.js): raft up to 50 blocks, sloop to 100, schooner to 150, galleon to 200. Its crew at work: js/ui/crew.js (JOBS = one pose function per job).
- 10.0-r3 (silent): Build grid: tap places one block, hold then drag paints (js/screens/build.js). Villains redrawn in 3/4 view, each in a machine of their own (js/game/villain34.js: CAST) with about 25 lines each in speech bubbles (js/game/villain-lines.js). Build background: all clear after 10 s; cosmetic wakes are a fountain and ribbon there (js/ui/riverbg.js wake, pieces in js/ui/wakeart.js).
- 10.0-r4 (silent): the wakes behind the Build menus toned down to about two thirds (js/ui/riverbg.js wake).
- 10.1: places to sail behind the Build menus (🌅 View button, save.bgScene): the usual river or Thanks Beta Testers! seen from the side (js/ui/scenes.js: SCENES, one entry per place).
- 10.2: every chill stage is a view behind the Build menus (js/ui/scenes-chill.js: RECIPES, one line per stage; js/ui/scene-props.js: what stands on the shore). A new chill stage needs a RECIPES line to show up in the picker.
- 10.2-r1 (silent): chill stage Mackinac Menagerie (c_michigan): peacocks and white tigers on ice floes (js/game/royal-art.js), both also pets from the Mystery Pet Box (Peacock: epic, Cheer Squad; White Tiger: legendary, Mighty Roar), Michigan in winter (js/game/michigan-art.js: state outline, landmarks, Mackinac Bridge over the river and on the horizon). Stage words `bridge` and `snowfall`, lily look `ice`. Also a View (scenes-chill.js), 50 places.
- 10.2-r2 (silent): visitors in the views behind the Build menus, 10 seconds after the menus have gone and then every couple of minutes: a cardinal that pecks at the glass (Michigan, js/ui/cardinal.js) and a cyber gnome who cleans it (Thanks Beta Testers!, js/ui/windowgnome.js). Cyber Gnome pet (legendary, Chain Zap; hoverGnome in js/game/gnome34.js). Villain Maestro Filament and his lair Filament Foundry (printlair): what he prints is in js/game/print-art.js; every third throw is a big one that stays in the river as an obstacle (rock style 'printed'). Its view: js/ui/scene-print.js. A view can now move and shrink the boat (ship) and knock it about (jolt). 51 places.
- 10.2-r3 (silent): Ghost Horn recharges in 23 s (was 35).
- 10.2-r4 (silent): view Mackinac Island (mackinacisland in scenes-chill.js, art in js/ui/mackinac-art.js), a view without a stage of its own: a recipe can borrow a stage's colours (of), have a name and set down big landmarks (big). 52 places.
- 10.2-r5 (silent): no ice floating in the Mackinac Island view.
- 10.3: full-screen builder on phones (build.js openBuilder/drawView; pinch, swipe, auto-zoom; the Build tab shows a close-up of the boat), first-sail tutorial (tutorial.js firstSteps + game/coach.js), tours only from ❓ Help with a dot for new pages (ui/seen.js), ship's wheel on the starter boat, no countdown on a new player's first upgrade pick, daily reward and name question wait until after a new player's first run.
- 10.3: the fishing harbor, first page of the Fishing tab: js/dock.js (all rules and state, localStorage fyb-max-fun-harbor-v1; its top comment lists what changes hourly, daily and weekly), js/dock-art.js (map, buildings, 60 catches), js/screens/dock.js (camera, taps, town sheet; `TEST` shows a test menu, always false in a release). The first time it opens, a 4-step hands-on tutorial runs (tutorial.js harborSteps; also in ❓ Help). The Fishing River is unchanged, one tap away. The idle boat moved in as Voyages (idle.js moveOut pays what it had once). When changing prices, check that deeper fish stay worth more than shallow ones.
- 10.4: new games open up one thing at a time (js/unlocks.js `STEPS`; save.slow is only true for new or reset games, so older saves have everything open), next goal card on Build and after a run (js/goal.js), Launch page = River + today's special + More ways to sail (fun.js `SPECIAL`), `✨ Build it for me` (js/autobuild.js), no more Pearls or Tackle Boxes (js/fishing.js `moveIn` turns Pearls into gold once and moves old hold fish to the harbor; dock.js `receive` stores river catches, `GIFTS` gives fishing looks and fish pets at harbor levels), skipping a synth wait costs gold. Closing: every pop-up gets an ✕ (`.mx`) in its top right corner, outside the scrolling part (ui/shell.js `openModal`; mark a button that only closes with `data-close`, or one to keep with `data-x`); the builder, harbor, Settings and pause screen have the same ✕. New tabs or features: add a step to `STEPS` if new players shouldn't see them right away.
- 10.5: Remove tool in the harbor's build bar (screens/dock.js tool 'remove', `takeOut`, red marks from `findLoose`; dock.js `putBack` is its Undo).
- 11.0: the fishing boat takes the harbor's place (the harbor notes above are history: js/screens/dock.js is gone, and js/dock.js now holds only the creatures `CATCH`, the gifts `GIFTS` and `closeHarbor`, which turns an old harbor into gold once and keeps the old save under `was`). js/fleet.js: rules and state (localStorage fyb-max-fun-fleet-v1): `SIZES`, `GEAR`, `SPOTS` (the 8 stages), `MONSTERS`, `simulate` (a trip is decided by its seed when it sails), `TEST` (skip-the-wait and start-over buttons, always false in a release), `sellRiver` (Fishing River fish are sold after the run). js/fleet-art.js: boat, gear, water, dangers, monsters, fight scenes. js/screens/fleet.js: the screen. js/screens/tug.js: the tug-of-war. Landing monsters gives the fishing looks and fish pets. A 3-step tutorial runs the first time (tutorial.js `boatSteps`; also in ❓ Help). The River view is repainted (js/ui/scene-river.js), with a 5-minute day.
- 12.0: the Deep Sea Diner takes the fishing boat's place (js/fleet*.js and screens/tug.js are gone; dock.js `closeBoat` and `closeHarbor` turn the old saves into gold once, keeping them under `was`). js/diner/game.js: the whole game, in a shadow root on `#v-diner`, loaded the first time the Fishing tab opens (screens/diner.js); js/diner/view.js: its page and styles; js/diner/art.js: all its painting; js/diner/boat.js: your ship, blocks and looks; js/diner.js: the light part (`KEY` fyb-max-fun-diner-v1, `TEST` for the skip-the-wait button, always false in a release, `dinerNews` for the tab's dot). Orders pay Pearls, one new order every 3 hours; Pearls buy the Shop's packs (same `packOpen` rules) and prize boxes with real gold, looks, wheel spins, blocks and fish pets. Its cash only buys diving gear. The same packs can be had for fish off the ice (`TRADES`), `TRADES_A_DAY` a day and each kind once (12.1). Its How it works pages are `HOW` in diner/game.js (from its first card, the ? button and ❓ Help). Fishing River fish are sold after the run (fishing.js `sellRiver`). The idle boat is back on the Build tab (js/idle.js, js/ui/idlebar.js), hidden until a new player's first run.
- 12.3: js/off.js `FISH_RIVER` = false puts the Fishing River away everywhere (true brings it back); fishing.js `riverRefund` turns saved bonus runs into pearls and Chum Buckets into gold. The diner's money is Sand Dollars (game.js `SAND`, `sand()`, `price()`; still `save.money`). js/diner/looks.js: backgrounds, diver outfits and boat skins bought with it (`save.own`, `save.on`; art.js `sea` and `dress`, ships.js `o.skin`). Fish pets dive along (game.js `PALS`, `palStep`; art.js `pal`). meta.js now loads consumables back.
- 12.4: the diner's boat is painted on its own sheet a few pieces a frame (diner/boat.js `draw`, ui/ships.js `shipSteps`); rays, bubbles and specks are stamped pictures (diner/art.js). diner/game.js `CAP` remembers a lowered sharpness for the day.
- 12.5: the end of a run is lighter: the river comes to rest as a still picture behind the recap (engine.js `loop`, `run.still`), the WINNER banner animates only opacity and size (`.tflash`), fireworks are stamps (theme-art-z.js). Diving: js/diner/fishbook.js has all 25 fish and the 5 Big Ones (`FISH`, `BIGS`), js/diner/creatures.js their drawings and the submarine, js/diner/big.js the fights. A fifth depth, the Abyss (`ZONES`, `reach()`), needs `GEAR.sub`; `save.met`, `save.best`, `save.bigs` and `save.book` hold the fish book.
- 12.5, more diving: js/diner/reef.js has the coral reef's rules (`CORALS`, spots, growth, pay; saved in `save.reef`); game.js `reefStep`, `drawReef`, `reefPage`. Fish stars (`starUp`, `save.stars`, fishbook.js `starNeeds`) make a fish pay 5% more each. The Big Ones have 5 ranks (`TIERS`); once landed, one a day wakes up (`bigAwake`), tougher each time (big.js `L`). Packs in the diner cost pearls and fish together (`PACK_FISH`); the free fish trades of 12.1 are gone.
- 12.5, more waters: several to dive in. js/diner/areas.js has one entry each (`home`, `fjord`: fish, Big Ones, gear, diner, crates sold); game.js `use(id)` switches everything, `sail(id)` swaps the `AREA_FIELDS` of the save with `save.away[id]`, `map()` is the card. An area opens when its River+ level is beaten (`plus`, 5 at most) or that many metres are sailed in one Build-as-You-Go run (`build`) and the one before it is finished (`after`, `finished()`: all gear, all 5 Big Ones). Packs (config.js `PACKS`): 1 to 3 open by stage (1, 5, 8), 4 and 5 by beating River+2, 6 by River+4; save.js `hadPacks` keeps what a game had open before. js/diner/ice.js: the Fjord's ice rules; js/diner/fjord.js: its paintings; big.js `ACT` is picked by a Big One's `trick`.
- 12.6: the third water is `ghost`: js/diner/lantern.js has its lantern, skull lamps, key and cabins (`save.cab`), js/diner/ghost.js its paintings.
- 13.0: the 3D run (Launch tab, `opts.three`). run3d.js switches worlds inside the tunnels and falls back to the flat picture if a phone can't do 3D; the rules of a run are the same files as always. river3d.js draws the river and your boat, ship3d.js builds a ship round any boat's blocks, foes3d.js and actors3d.js draw everything dangerous, harbor3d.js the town at the end (`save.stats.town` = homecomings). Maps: maps3d.js has the list, worlds3d.js the ten made by hand, worlds-auto.js makes the rest from each stage's colors with the models in props3d.js. gl3d.js is the engine (three.js, js/vendor). Art and licenses: art3d/CREDITS.txt. 3D runs don't count for leaderboards, ghosts or River+ stars.
- Shelved, in git tags: `mini-games-shelved`, `mini-all-200`, `encounters-shelved`.
- 14.0: 554 more 3D maps (664: every stage but `procedural1` to `procedural15`, which are copies of the Crazy Stage). tricks3d.js draws the dangers of tricks.js (ramps, hoops, geysers, mines, swinging heads, blades, twisters, rolling boulders). works3d.js draws what's built in the river (gates, walls, cars, fences, watch lights, portals, pinatas, fountains), cast3d.js who's in it (ships, throwers, walkers, villains, pets) and bosses3d.js the bosses of the lairs.  The newest stages pick their sky and scenery by their name (`vary` in worlds-auto.js); give one a line in `OWN` to choose yourself. A new kind of danger needs a model in one of these files before its stage goes on the MAPS list.
- Every river is drawn in 3D now: River, Daily, event, World map, Endless and Build-as-You-Go (`run.opts.three`; only the shelved Fishing River isn't). The course and the rules are the usual ones (world/river.js). Runs with an end tell the story (`tale` in engine.js): you find a neighbor in each stage, and the harbor town grows. Build-as-You-Go's loose blocks are `loose` in river3d.js, and `rim` measures the boat again as it grows. The flat drawing (render.js) is still there for phones that can't do 3D. The version with flat rivers, the 3D tab and the map list is the git tag `flat-river-shelved`.
- Shelved: 24 mini games in 3D, git tag `mini-3d-shelved` (js/mini/, img/mini/, the button in js/screens/fun.js).
- 15.0, the aquarium: every water has 3 legendary fish and a mythic one (js/diner/legends.js, `rare` 2 and 3). diner/game.js `visit` brings one now and then (`save.guest`, `save.luck`); it slips off the line `lives - 1` times. Rare, legendary and mythic fish go to `save.deck` and `keepOrSell` asks. js/diner/tankbook.js has the numbers of the aquarium and the fish races, tank.js runs them, tankart.js paints them; both are in `save.tank` and the same in every water. diner/game.js mode `tank` hands everything over to tank.js.
- 15.0, the fourth water: `volcano` in areas.js. js/diner/heat.js has its heat meter, cold springs, hot bubbles and lava rushes (embers share `save.cab`), js/diner/volcano.js its paintings, big.js five more tricks (geyser, fire, boil, lava, krak).
- 15.1: fish in the aquarium can be sold (tank.js `sellFish`; game.js `worth` has the price, 5% more a level).
- 15.2: spots for fish cost pearls (tankbook.js `SPOT_PEARLS`, `save.tank.room`); a bigger tank brings decorations and hearts.
- 15.3: a fourth legendary fish at home (`gnome` in legends.js). After a while without a touch (game.js `quiet`) it takes a break: legends.js `reading`, tank.js `BORED`. Do not tell the players.
- 15.4: every bigger tank brings one more spot for a fish (tankbook.js `spotsOf`), 16 at most. js/diner/legendshapes.js paints the legendary and mythic fish with bodies of their own; js/diner/kit.js has the short hand for it and the kinds of tails (`TAILS`). A new legendary fish should be told from the others by its outline alone. Borealis stays as it is.
- 15.5: rare, legendary and mythic fish have one price (game.js `worth`), on the way up and in the aquarium, and don't use up the customers' appetite.
- 15.6: what the aquarium's visitors leave stays in the jar (`save.tank.jar`, tankbook.js `inJar`) until Collect is tapped, or until you sail to other waters, which collects it (tank.js `empty`). Call `settle()` before anything that changes the tank and `mark()` after.
- 15.7: searchlight beams run from the lamp to their circle on the water (they pointed away from it). works3d.js.
- 15.7: 150 more legendary and mythic fish (js/diner/legendary/: two files for each water have names, depths and paint; index.js gives areas.js the list). New ones come up more often than ones you've caught. The fish book has three more prizes for each water.
- 15.7: the 2D River is back as its own button on the Launch page (`startRun({ flat: true })`), drawn by render.js like on phones without 3D.
- 15.8: the 3D aquarium's shapes are closed all the way round (tank3d.js `solid`: only thick where the paint never has a hole), so fish aren't see-through while they turn.
- 15.7: the aquarium in 3D (js/diner/tank3d.js), turned on with the 3D view button. It puffs every fish and decoration painting up into a shape, so new fish work in it by themselves. Drag to look around; decorations can also be moved forward and back (`z` in the save).
- 15.9: the Volcano Vents open with 100,000 m in one Build-as-You-Go run (`build` in areas.js, `save.bestBuild`) instead of River+6, which doesn't exist.
- 16.0: two more aquariums (TANKS in tankbook.js), 50 themes (themes.js, themeart.js, tankgrow.js), fish shows (shows.js), eggs and babies (babies.js), and the daily player count (js/visits.js; needs the `visits` rule from firestore-rules.txt).
- 16.1: 6 fish races a day (RACES_A_DAY), at most 3 for one fish (FISH_RACES; `rd` and `rn` on each fish).
- 16.2: four fish redrawn, same ids so saves keep them: `pegl` is now the Swashbuckler Pike, `mstick` the Firecracker Eel, plus the Wailing Eel and S'mackerel. Keep clear of a round head on a thin tail, and of anything hanging under a fish.
- 16.3: egg timers by rarity, hatching sooner for pearls, one egg a day for each fish.
- 16.4: some babies have odd habits (js/diner/gags.js: seven little gags, played one at a time; tap the baby to catch it out). Long baby tails fade out at the edge. River: cannons, pets and ghost ships can hit dragons (4 hits and they leave), and the Ghost Horn's fleet has whole ships in 3D again (look `fleet` in ship3d.js) with glowing shots.
- 16.5: Build-as-You-Go boats are rearranged at the end of every stage (`tidy`, `tidyPlan` in buildrun.js) instead of only moving the core every 10 blocks. Revive fills the open spots nearest the core there.
- Next version: the Volcano Vents open with 50,000 m in one Build-as-You-Go run.
