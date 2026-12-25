// 300 more stages (9.2), one per line, read by stages-300-read.js at the bottom of this page's list.
//   key | name | rocks scenery accent | colours | what's in it | what the System AI says
// colours: a set from PALETTES below, nudged a little for every stage so no two rivers look the same.
// what's in it: words like  ramp9:snow (9 ramps, snow look)  rocks.08 (chance per 100 px)  dark (a switch)  -> WORDS below.
export const PALETTES = { // land, bank, water, deep water, trees
  meadow: '#7ab85a #e0d2a4 #3f9fcc #2f86b2 #3f8a3a', autumn: '#b8803a #dcb87a #3f88a0 #2f7088 #d8602a', snow: '#e6eef6 #ffffff #4a96c4 #387eac #3a6a56', ice: '#c4dcee #ecf8ff #4486cc #346eb2 #8ae0ff',
  sand: '#e4c48a #f6e2b4 #36a8b4 #268e9a #7a9a4a', mesa: '#b87450 #dca078 #368e98 #28757f #a4522e', jungle: '#3e7a3a #a8a064 #2e8a72 #206e5a #2a6a2a', swamp: '#56683c #8a8a5a #56765a #425f46 #4a6a34',
  tropic: '#f2deaa #fff4d2 #22bcd0 #16a0b4 #3aa04a', coral: '#f4c8b4 #ffe8dc #28b0c4 #1a94a8 #ff7a6a', night: '#1e2a40 #3a4a66 #224674 #18355c #4a6a9a', neon: '#16122c #302650 #1c2c70 #14205a #ff4ad8',
  space: '#0e0e24 #28285a #221e66 #17144e #8a6aff', lava: '#34201a #5a3628 #6a4236 #52332a #ff7a1a', ash: '#4a4644 #6e6864 #4e5c64 #3c484f #8a5a4a', candy: '#ffd8ea #fff2f8 #8accf4 #70b4e0 #ff6aa4',
  mint: '#c8f0dc #f2fff8 #5ac8c0 #46b0a8 #3ab88a', lilac: '#d4c4f4 #f2ecff #8a9cf0 #7284da #a47af0', stone: '#7a7e78 #aaaca0 #3c7c94 #2c667c #6a7a5a', steel: '#4e565e #7e8892 #346c88 #26566e #8a98a6',
  toy: '#ffe0a0 #fff6dc #4ab4f0 #389cd8 #ff5a5a', gold: '#5e4e28 #947c40 #2f7a7c #226264 #ffcf3a', nile: '#d8b470 #f0d69c #349aa0 #26828a #5a9a4a', storm: '#46566a #6a7c92 #22587e #184566 #a8b8cc',
  graves: '#2a342e #465248 #274a50 #1b393e #4a6a5a', mush: '#5a3f6a #8a6a9c #3e6ca8 #2f588e #e85a7a', crystal: '#2e2648 #524478 #4660c0 #344ca4 #c88aff', tea: '#dfe8c8 #fbf8e8 #b98a5c #a07448 #c8607a',
  rose: '#f4c4d0 #ffecf0 #6ab0dc #5498c4 #e84a7a', sunset: '#d8845a #ffc494 #7a6ab8 #62549e #c8405a', moss: '#4c6a44 #90a070 #347a74 #26625e #3a5a34', mackinac: '#e6eef6 #ffffff #2f8fb8 #1f7099 #2f6a4e', ink: '#20222a #40444e #20384a #142a3a #8a8e9a',
};
export const STAGES_300 = `
# ---- up in the air: ramps ----
frogleap|Leapfrog Ladder|river fern #6ad83a|swamp|ramp10:log lily.04 rocks.05|The frogs built these ramps. They are extremely proud. Say something nice on the way over.
toboggan|Toboggan Trail|arctic pine #e8323c|snow|ramp9:snow roll5:snow rocks.05|One seat, no brakes, zero refunds.
halfpipe|Half Pipe Hollow|neon graffiti #ffd23a|steel|ramp10:half spin4:fan posts rocks.04|Go up, come down, tell nobody how it went.
dunejumper|Dune Jumper|desert cactus #e8323c|sand|ramp10:dirt spout3:dust rocks.05|The dunes were here first. You are about to be on top of them, briefly.
moonjump|Moon Jump Mile|space crater #c8c8d0|space|ramp10:stunt planets.008 rocks.06 holes.003|Low gravity. Low standards. High jumps.
castlevault|Castle Vaulters|castle flag #c8343c|stone|ramp8:log gate3:wood cata.015 rocks.05|Over the wall, through the gate, and mind the boulder with your name on it.
cakewalk|Cakewalk Jumps|candy cupcake #ff5a9a|candy|ramp9:tramp mine4:candy rocks.05|They said it would be a cakewalk. They did not say who was walking.
volcanoleap|Volcano Vault|volcano ashtree #ff7a1a|lava|ramp9:dirt vent6:lava rocks.06|Jump over the lava. That is the whole tip. You are welcome.
bmxbayou|Pedal Bayou|jungle totem #ffd23a|jungle|ramp9:dirt throw.015:monkey rocks.05|The monkeys are scoring you. They only own the number two.
cloudhop|Cloud Hop Heights|storm cloud #ffffff|ice|ramp10:tramp hoop3:cloud wind rocks.04|Bounce on the clouds. Do not ask what is holding up the clouds.
ghostramp|Ghost Train Drop|haunted tomb #7affd8|graves|ramp8:stunt ghosts.008 dark rocks.05|The dead ride free. You are paying full price.
pancakeflip|Pancake Flip Falls|honey checkcloth #ffd23a|tea|ramp9:tramp fall2 sticky.02 rocks.05|Everything here gets flipped once it goes golden. Watch your colour.
# ---- hoops ----
starloop|Star Loop Strait|space crystal #ffe25a|space|hoop6:prism planets.008 rocks.06|Thread the stars. There is a prize for all six. There is a rock for all the others.
goldhoops|Goldfinch Rings|river flower #ffd23a|meadow|hoop5:cloud ship2:harpy rocks.06|The birds do this for fun. You do it for money. I respect only one of you.
firehoops|Inferno Rings|volcano ashtree #ffb02e|ash|hoop6:fire lava.012 rocks.06|Leap through the flames, noble barge.
frosthoops|Frostring Fjord|arctic iceberg #8ae8ff|ice|hoop6:prism throw.015:penguin rocks.06|The rings are ice, the water is ice, and the welcome is also ice.
neonspeed|Neon Speedway|neon neonsign #5affff|neon|hoop6:neon fast fence3:holo rocks.05|You are not the fastest thing here. You are the largest thing here.
circusnight|Midnight Circus|toybox tent #ffd23a|night|hoop5:fire spin4:horse dark rocks.05|The show starts at midnight. So does the insurance claim.
mathloops|Loop the Loop Lane|digital circuit #7affc8|ink|hoop6:neon portal3:worm glitch rocks.05|Loops inside loops. I dream like this.
kitehoops|Kite Hoop Coast|river umbrella #ff5a5a|tropic|hoop6:cloud wind rocks.06|Lovely breeze. It would like you to go left now.
dragonhoops|Drake Ring Ridge|dragon ashtree #ff5a3a|lava|hoop5:fire dragons.02 rocks.06|The dragons light the hoops personally. It is a family business.
rodeorings|Rodeo Rings|goldrush hay #c8743a|mesa|hoop5:fire throw.02:cowboy rocks.05|Yee, and I cannot stress this enough, haw.
# ---- doorways ----
backdoor|Backdoor Bayou|sewer pipe #8aff5a|swamp|portal8:worm gel1 rocks.07|The shortcut is through the slime. It is always through the slime.
hallofmirrors|Hall of Mirrors|toybox mirror #ffb8ff|lilac|portal8:mirror kitty2 rocks.07|One of those boats is you. The good looking one is not you.
runequarry|Rune Quarry|cave totem #7ad8ff|stone|portal7:rune roll5:stone rocks.06|Ancient magic and falling rocks. Pick the magic.
wardrobes|Winter Wardrobe Way|arctic pine #d8b88a|snow|portal8:door deer2 rocks.06|Through the door is a snowy river. Through the next door, also that.
gridjump|Grid Jumpers|digital screen #ff5ad8|neon|portal7:worm fence4:laser glitch rocks.05|You have clipped through the river. I will pretend I meant that.
egyptdoor|Doors of the Pharaoh|nile pyramid #ffd23a|nile|portal7:rune gate3:stone rocks.06|Whoever opens these doors is cursed. There were nine curses left. Hurry.
dreamsea|Counting Sheep Sound|candy cloud #ffffff|lilac|portal7:door lily.05 kitty2 rocks.05|You fell asleep at the wheel. This is what is in there.
tidalgates|Tide Gate Tangle|reef column #5ad8c8|tropic|portal6:mirror gate4:crystal jets.12 rocks.05|In one door, out another, and then the third door slams. It is a farce.
# ---- geysers ----
kettlecreek|Kettle Creek|river stall #e8323c|tea|vent13:steam rocks.07|It whistles when it is ready. You will not be.
yellowsprings|Sulphur Springs|desert fern #ffe25a|sand|vent13:water acid.4 rocks.07|That smell is natural. That smell is also a warning.
whalespouts|Blowhole Bay|arctic iceberg #5ab8ff|ice|vent12:water mosa.005 rocks.06|Those are whales, breathing. That one is not a whale. Row.
colacove|Fizz Bomb Cove|candy bottle #c8402a|rose|vent12:soda mine4:candy rocks.06|Shaken, not stirred, and then launched.
lavaspit|Lava Spit Lagoon|volcano crater #ff5a1a|lava|vent13:lava rocks.08|It spits when it talks. It never stops talking.
bogbubbles|Bog Bubble Burrow|mushroom shroom #c88aff|swamp|vent12:mud rocks.07 throw.01|The swamp has eaten something. You are hearing the review.
pressurepark|Steam Engine Sidings|clockwork pipe #d88a3a|ash|vent11:steam spin4:clock rocks.05|Full steam ahead. Also behind. Also underneath.
mudwrestle|Mudbath Bend|prehistoric fern #a8784a|swamp|vent11:mud choc.03:sludge mosa.006:croc rocks.06|A mudbath costs extra at a spa. Here you get two, and a crocodile.
fountainplaza|Fountain Plaza|castle column #5ac8ff|stone|vent14:water rocks.06 lily.03|Someone choreographed the fountains. You are in the front row and also on stage.
# ---- mines ----
bathbombs|Bath Bomb Basin|toybox balloon #ff8ad8|lilac|mine7:candy lily.05:bubble rocks.05|Relaxing scents. Explosive personalities.
tnttown|Dynamite Diggings|goldrush crate #e8323c|mesa|mine7:cracker tos2:miner rocks.05|The miners are blasting at noon. It is always noon.
seaurchin|Urchin Reach|reef coral #7a3ad8|tropic|mine7:puffer jets.12 rocks.06|Do not step on them. Do not sail on them. Do not make eye contact.
newyear|Lunar New Year Night|ninja lantern #ffd23a|night|mine7:cracker dark rocks.06|Ten, nine, eight. I will not be finishing that countdown.
minesweeper|Sweeper Square|digital screen #7affc8|ink|mine8:iron glitch rocks.04|Every number tells you how close you are. There are no numbers.
wartub|Rubber Duck Regatta War|toybox flag #ffd23a|toy|mine6:puffer toys.012 rocks.05|They look like bath toys. They fight like bath toys with cannons.
lavamines|Cinder Mine Channel|volcano skull #ff8a2a|ash|mine4:rust rocks.05|The sky is falling and the river is loaded. How is your day?
chestnuts|Chestnut Chain Creek|river cypress #a8642a|autumn|mine7:cracker tos2:squirrel rocks.05|The squirrels are hoarding for winter. They hoard explosives. I did ask.
# ---- things that swing ----
gibbongap|Gibbon Gap|jungle palm #c89a5a|jungle|swing8:claw throw.02:monkey rocks.06|They swing for a living. They do not look down. They do not look for boats either.
bellringers|Bell Tower Bend|castle column #ffd23a|stone|swing9:ball rocks.06|For whom does the bell toll? Whoever is under it. Move.
butcherbay|Cleaver Cove|medieval stall #c8c8d0|ash|swing9:axe rocks.06 throw.012|The market is having a cut price sale. Emphasis on cut.
pendulumpark|Tick Tock Trees|clockwork clock #d8a83a|autumn|swing8:ball portal3:time rocks.05|Swinging clocks in an autumn wood. Somebody was going through something.
xmascranes|Peppermint Pulley Pass|arctic gingerhouse #e8323c|snow|swing9:cane roll4:snow rocks.05|Striped, sticky and swinging at head height.
frostfangs|Frostfang Hollow|cave crystal #bfefff|ice|swing9:icicle rocks.07 narrow|The cave has teeth. It is chewing in rhythm.
shipbreakers|Shipbreaker Shore|pirate ribs #8a5a3a|sand|swing8:ball float.05 rocks.05|This is where old boats come to become smaller boats.
vinevalley|Creeper Vine Valley|mushroom beanstalk #5ad84a|moss|swing8:axe termite1 rocks.06|The vines are friendly. The things on the vines have axes.
swingset|Swing Set Shallows|toybox balloon #5ac8ff|toy|swing8:ball ramp4:tramp rocks.05|Remember the playground? It remembers you.
# ---- blades ----
dutchfields|Tulip Mill Canals|river windmill #ff5a8a|meadow|spin9:sail lily.03 rocks.05|Flowers, windmills and a light risk of dismemberment.
turbinealley|Turbine Alley|modern pylonmast #ffffff|steel|spin9:prop wind rocks.05|Clean energy. Messy landing.
carouselbay|Carousel Bay|toybox tent #ffd23a|rose|spin9:horse rocks.06|Up and down, round and round, straight through your boat.
lumberwars|Lumber Yard Lunge|river pine #c89a5a|autumn|spin8:saw float.06 termite1 rocks.04|Your boat is made of wood. Everyone here noticed at the same time.
helipad|Helipad Harbor|modern building #ffd23a|steel|spin8:prop ship2:beetle rocks.05|Keep your head down. Keep everything down.
frostmill|Snowmill Sound|arctic windmill #5ab8ff|snow|spin8:sail spout3:snow rocks.05|They grind the snow into smaller snow. It is a proud tradition.
blendertown|Smoothie Blender Bay|honey bottle #ff5a8a|mint|spin9:fan sticky.02 rocks.05|One part banana, two parts boat.
ferriswheel|Ferris Wheel Firth|toybox flag #5affff|sunset|spin7:horse hoop4:neon rocks.05|The view from the top is lovely. You will be seeing it from underneath.
sundials|Sundial Sands|nile pyramid #ffd23a|nile|spin8:clock spout3:dust rocks.05|It is exactly now o'clock. Dodge.
# ---- gates ----
tollroad|Toll Booth Tributary|modern lantern #ffd23a|steel|gate6:iron tos2:docker rocks.05|Exact change only. You have splinters. We will take splinters.
portcullis|Portcullis Pass|castlewall flag #c8c8d0|stone|gate6:wood cata.02 rocks.05|The drawbridge is down, the gate is up, and that will all change shortly.
submarine|Submarine Hatchery|scifi vat #ff8a3a|tropic|gate5:airlock mosa.006:shark rocks.05|Close the hatch. Close the hatch. You are the wrong side of the hatch.
bankheist|Getaway River|goldrush screen #ffd23a|night|gate5:vault light4:guard dark rocks.05|You have the money. They have the doors. Ready, set, flee.
tombdoors|Sealed Tomb Sluice|nile totem #e8c870|nile|gate5:stone vent5:steam rocks.06|Sealed for a thousand years. Then you turned up and breathed on it.
gearlocks|Gearlock Gully|clockwork pipe #d8a83a|gold|gate6:gear rust1 rocks.05|These locks have no keyhole. They have opinions.
subwayline|Subway Line Nine|modern graffiti #5affc8|ink|gate6:airlock dark rocks.05 fast|Mind the gap. Mind the closing of the gap.
elfgate|Elven Water Gate|river cypress #8affc8|moss|gate5:crystal hoop3:prism lily.04 rocks.05|The elves are very old, very wise and very bad at holding a door.
cattery|Cat Flap Canal|toybox cushion #ffb35a|rose|gate6:wood kitty3 rocks.05|They want in. They want out. They want in. The doors never rest.
dungeonrun|Dungeon Door Dash|castlewall books #ffb04a|graves|gate5:iron swing4:axe dark rocks.05|A door, an axe, a door, an axe. Whoever built this had two ideas.
# ---- twisters ----
bathdrain|Bathplug Whirl|toybox balloon #5ac8ff|mint|spout7:water lily.04:bubble rocks.05|Someone pulled the plug. Someone always does.
pepperstorm|Pepper Mill Plains|desert hay #e8323c|sand|spout7:dust rocks.06 throw.012:cowboy|One of those twisters is spicy. Guess with your boat.
sugarrush|Sugar Rush Squall|candy cone #ff8ad8|candy|spout7:candy mine3:candy rocks.05|High winds and higher blood sugar.
infernado|Emberstorm Estuary|volcano ashtree #ff8a2a|ash|spout5:fire rocks.06|The weather today is no.
whiteout|Whiteout Wash|arctic pine #ffffff|snow|spout7:snow wind dark rocks.05|You cannot see the storm. The storm can see you.
galepoint|Gale Force Point|storm lighthouse #ffd23a|storm|spout6:water light3:house wind rocks.06|Hold on to your hat. Then hold on to the bit of boat under your hat.
leafwhirl|Leaf Whirl Lake|river cypress #ff8a2a|autumn|spout7:dust tos2:squirrel rocks.06|Autumn leaves, all of them, at once, in your face.
sporestorm|Spore Storm Swamp|mushroom shroom #ff6ab8|mush|spout6:candy choc.03:spores rocks.06|Hold your breath. For about four kilometres.
monsoon|Monsoon Market|ninja umbrella #ffb04a|jungle|spout6:water bolts.5 rocks.05|Everything is half price and moving sideways.
# ---- rolling things ----
coconutrun|Coconut Bowling Beach|pirate palm #a8743a|tropic|roll12:stone rocks.05|The palm trees are winning. Do not let that sink in. Do not sink.
boulderdash|Temple Tumble|jungle totem #c8b87a|moss|roll12:stone gate3:stone rocks.05|You took the idol, did you not. I saw you take the idol.
hayroll|Haybale Hill|river hay #e8c84a|meadow|roll12:yarn herd2:sheep g:meadow rocks.05|The sheep push the bales. It is their only joy. Let them have it.
snowfort|Snow Fort Frontier|arctic snowman #5ab8ff|snow|roll11:snow throw.02:penguin rocks.05|Two snow forts, one river, and you, waving politely.
marblerun|Marble Run Rapids|toybox boardpiece #5affc8|toy|roll13:gum fast rocks.04|Built by a child. Defended by gravity.
donutdrop|Donut Drop Delta|honey cupcake #ff8ad8|rose|roll12:gum sticky.02 rocks.05|They are the size of houses and they have sprinkles. Mixed feelings.
pasta|Spaghetti Straits|medieval checkcloth #e8323c|sunset|roll12:meat vent5:steam rocks.05|Al dente is Italian for watch your teeth.
catnap|Yarn Mountain|toybox cushion #ff9ac8|lilac|roll12:yarn cats.015 rocks.04|They knocked it off the shelf. The shelf was a mountain.
lavarocks|Lava Bomb Slopes|volcano crater #ff7a1a|lava|roll12:stone fire.6 rocks.05|The mountain is throwing itself at you. Take it as a compliment.
pumpkinroll|Pumpkin Tumble|haunted pumpkin #ff8a1a|autumn|roll12:meat ghosts.006 dark rocks.05|Smashing pumpkins. Or the other way round.
# ---- searchlights ----
stagelights|Opening Night|toybox tent #ffe25a|night|light7:camera hoop3:neon dark rocks.05|You are on in five. The critics have harpoons.
foglights|Foghorn Firth|pirate lighthouse #ffd23a|storm|light7:house rocks.09 dark|You can hear the rocks. That is not a good sign for how close they are.
owlforest|Owlwatch Woods|haunted pine #ffb81a|graves|light7:owl tos2:squirrel dark rocks.06|Who? You. Obviously you.
alienscan|Specimen Survey|alien slime #7aff5a|space|light7:spy ufo2 dark rocks.05|They are taking samples. Look unappetising.
templeeyes|Eyes of the Idol|jungle totem #ff5a3a|jungle|light7:owl throw.02:monkey dark rocks.06|The statue is watching. The statue is also throwing things. No, that is the monkey.
catburglar|Cat Burglar Quay|modern building #ffb04a|night|light6:guard kitty3 dark rocks.05|They steal only fish and attention.
deepscan|Anglerfish Abyss|reef ribs #7affff|ink|light7:owl mosa.007 dark rocks.06|That is a lovely light. It is attached to a mouth.
bootcamp|Boot Camp Bend|modern flag #8a9a5a|moss|light6:guard ramp5:stunt rows1 rocks.04|Drop and give me twenty. Blocks. Too many. That was too many.
# ---- beams ----
securityfirst|Vault Beam Vestibule|goldrush jewels #ff3a5a|gold|fence10:laser rocks.05|Limbo under the lasers. Boats famously cannot limbo.
teslatown|Coil Town Channel|clockwork pylonmast #8ae0ff|storm|fence9:arc bolts.4 rocks.06|Free electricity. All of it. Right now. In you.
discofloor|Disco Fever Fjord|neon neonsign #ffe25a|neon|fence9:holo spin4:horse rocks.05|Stay on the beat or be the beat.
eelgarden|Eel Garden|reef coral #ffe25a|tropic|fence9:eel lily.03:bubble rocks.06|They sway, they glow, they bill you for the electricity.
prismprison|Prism Prison|cave crystal #ff8af0|crystal|fence9:laser light3:spy dark rocks.05|Every colour of the rainbow, all of them locked.
stormfence|Lightning Farm|storm pylonmast #ffe25a|storm|fence8:arc strikes:bolt rocks.05|They grow lightning here. It is harvest season.
biolab|Bio Lab Leak|cell microbe #ff7aa8|mint|fence8:laser ship2:germ rocks.06|Do not touch the samples. The samples have started touching back.
# ---- the sky is busy ----
griffinnest|Griffin Nest Narrows|desert mesa #ffd23a|mesa|ship3:griffin swing3:ball narrow rocks.05|Half lion, half eagle, entirely annoyed.
harpychoir|Harpy Choir Cliffs|storm column #c8a05a|storm|ship3:harpy hoop3:cloud rocks.07|They sing beautifully. It is the talons that need work.
phoenixdawn|Phoenix Dawn|nile ashtree #ff8a2a|sunset|ship3:phoenix vent5:lava rocks.07|They rise from the ashes. Your job is not to become the ashes.
mothership|Saucer Parade|alien crater #ff5ad8|space|ship3:saucer ufo2 rocks.07|They come in peace. They come in pieces if your cannon is loaded.
sporewar|Spore Pod Siege|mushroom shroom #ffd23a|mush|ship3:spore choc.02:spores rocks.07|The mushrooms have an air force. I am as surprised as you are.
cubefleet|Cube Fleet Formation|digital circuit #ff5a3a|ink|ship3:cube glitch rocks.06|Resistance is geometric.
waspwar|Hive War Hollow|honey giantflower #ffc21a|gold|ship3:wasp deer2:bee sticky.02 rocks.05|The bees and the wasps are fighting. You brought a boat to a sting fight.
beetlemania|Beetle Bomber Bend|jungle giantgrass #7aff5a|jungle|ship3:beetle rocks.07|They fly like they are late and they aim like they are not.
flamefleet|Scarlet Squadron|volcano flag #ff5a3a|ash|ship3:arrow fire.5 rocks.06|They paint a tiny boat on the side for every one they sink. They need more paint.
germwarfare|Petri Dish Passage|cell microbe #ff8ab8|rose|ship3:virus gel1 rocks.06|Wash your hull for at least twenty seconds.
beeline|Beeline Boulevard|honey flower #ffd23a|meadow|deer4:bee lily.05 rocks.06|It is only a honey bomb. It is only four honey bombs.
sleighjam|Sleigh Traffic Jam|arctic snowman #ff3a3a|snow|deer5 rocks.07 fence2:holo|One night a year, the worst traffic in the world is up there.
dragonroost|Dragon Roost|dragon skull #ff5a3a|lava|dragons.028 rocks.07 ramp3:dirt|This is where they sleep. Slept. This is where they slept until you.
# ---- people with a grudge ----
giantsteps|Giant's Doorstep|medieval beanstalk #8a5a2a|moss|tos4:giant rocks.07|Fee, fi, fo, and a boulder.
cyclopsforge|Cyclops Foundry|volcano column #ff8a3a|ash|tos3:cyclops vent5:lava rocks.06|One eye, great arm, no depth perception. That is your chance.
trollmarket|Troll Market Moat|medieval toadstool #7aa84a|swamp|tos4:troll gate2:wood rocks.06|Everything is for sale. Your boat has been sold twice already.
minerstrike|Diamond Miner Drift|cave jewels #ff5ad8|crystal|tos4:miner rows1 rocks.05|They throw gems. If you were clever you would bring a bucket.
nutcracker|Nutcracker Narrows|river pine #a8742a|autumn|tos4:squirrel swing3:ball rocks.06|The squirrels have organised. They have a flag now.
fireworks|Rocket Launcher Row|ninja lantern #ff5ad8|night|tos4:launcher dark rocks.06|Ooh. Aah. Ow.
golfwater|Water Hazard|river flag #ffffff|meadow|tos4:golfer spin3:sail rocks.05|You are the hazard. They are playing through.
tenniscourt|Grand Slam Straits|modern flag #d8ff3a|moss|tos4:tennis gate2:iron rocks.05|Fifteen, love, thirty, hull, forty, splinters.
baseball|Bottom of the Ninth|modern hay #e8323c|mesa|tos4:pitcher ramp3:stunt rocks.05|The pitch is good. You are the plate.
hoopsters|Slam Dunk Sound|neon graffiti #ff8a1a|sunset|tos4:hooper hoop4:neon rocks.05|They finally let you through the hoop.
crabshack|Crab Shack Shoals|reef beachbar #e8503a|tropic|tos4:crabber mosa.004:shark rocks.06|All you can eat. You are on the menu under light bites.
grizzlybend|Grizzly Bend|river pine #8a5a34|autumn|tos4:bear fall2 rocks.06|The bears throw the salmon. The salmon did not sign up for this either.
dockstrike|Dock Workers Strike|modern crate #ffc21a|steel|tos4:docker float.05 rocks.05|They are on strike. Specifically, they are striking you.
goalkeepers|Penalty Shootout Shore|football flag #ffffff|meadow|tos4:striker g:turf rocks.05|You are in goal. The goal is very wide. So are you.
gnomewars|Garden Gnome Uprising|river toadstool #e8323c|rose|tos4:gnome mine3:puffer rocks.05|You laughed at their little hats. Now look.
catapultking|King's Catapult Range|castle flag #ffd23a|meadow|cata.026 ramp3:log rocks.05|The king is testing his new catapults. You are his new target.
cowboyduel|High Noon Narrows|goldrush cactus #ffd23a|mesa|throw.035:cowboy rocks.06|This river is not big enough for both of you. You are quite wide.
ninjadojo|Silent Dojo Stream|ninja pagoda #e8323c|moss|throw.03:ninja gate3:wood rocks.05|Not a sound. Not a warning. Not a scratch on them.
penguinarmy|Emperor's Icewall|arctic iceberg #ffd23a|ice|throw.03:penguin rows1 rocks.06|The Emperor has inspected your boat. Thumbs, or flippers, down.
elfworkshop|Toy Workshop Wash|toybox gingerhouse #3aa84a|snow|elf.025 spin4:clock rocks.05|The elves are behind schedule. You are slowing the line.
turrettown|Turret Town Reach|scifi building #5affff|steel|cats.025:turret fence3:laser rocks.05|They track movement. You are nothing but movement.
# ---- villains at home ----
magnetmoor|Magnet Moor|clockwork pylonmast #ff3a3a|steel|vil2:magnet pyl3 rocks.06|If your fillings are humming, you are close.
frostmanor|Frost Manor Moat|arctic iceberg #8ae8ff|ice|vil2:frost cold rocks.07|She has redecorated in blue. Again. Say you love it.
venomvats|Venom Vat Vale|sewer vat #8aff3a|swamp|vil2:venom acid.6 rocks.06|Do not drink the river. Do not touch the river. You see the problem.
cindercastle|Cinder Castle|volcano skull #ff7a1a|lava|vil2:cinder lava.012 rocks.06|His home is his castle. His castle is on fire. He is fine with it.
gearbolthq|Gearbolt's Garage|clockwork gear #c8d0d8|ash|vil2:gearbolt rust1 spin3:clock rocks.05|He builds things to destroy boats. He has a loyalty card for boats.
confettiking|Confetti Coliseum|toybox tent #ff3d8a|toy|vil2:confetti mine2:cracker rocks.05|Every day is a party. Nobody has been allowed to leave since Tuesday.
octaviasea|Octavia's Opera|reef coral #f2c8d8|rose|vil2:octavia fence3:eel rocks.06|She sings, she strikes, she takes eight bows at once.
bullionbay|Bullion's Bath House|goldrush jewels #ffd23a|gold|vil2:bullion pin4:chest rocks.05|He bathes in money. That is unhygienic and also a bit much.
shadequarter|The Shade Quarter|haunted building #8a6aff|ink|vil2:shade light3:owl dark rocks.05|You will not see him coming. I will. I am not going to say.
sweettooth|Sweet Tooth Straits|candy gingerhouse #ffb8d8|candy|vil2:sweet foreman1 sticky.02 rocks.05|She is lovely until you say you have already eaten.
villainmall|Evil Mall Food Court|villain neonsign #ff3df0|neon|vil3:bullion fence3:laser rocks.05|Even villains need lunch. Even lunch needs a victim.
# ---- under the water ----
sharkweek|Shark Week|reef ribs #5ab8ff|tropic|mosa.012:shark rocks.06|It is always shark week here. They do not get the other weeks.
crocpool|Crocodile Rock Pool|jungle mangrove #7a9a3a|swamp|mosa.012:croc rocks.07|Those are not logs. I will let you work out the rest.
leviathan|Leviathan's Larder|prehistoric ribs #5ad8a8|ink|mosa.012 dark rocks.06|Something large keeps its snacks here. Hello, snack.
swampthing|Something in the Swamp|sewer mangrove #8aff8a|graves|mosa.008:croc gel2 dark rocks.05|It bubbled. Then it stopped bubbling. That is worse.
fossilfjord|Fossil Fjord|prehistoric ribs #e8dcc0|stone|mosa.009 roll4:stone rocks.06|These are extinct. Nobody has told them. You could be the one.
tentangle|Tentacle Tangle|kraken coral #c86aff|crystal|strikes:tentacle hoop3:bubble rocks.06|Eight arms each and not one of them wants to shake your hand.
piranhapark|Snapping Season|jungle fern #ff5a3a|jungle|mosa.009:croc hoop3:bubble rocks.06|Keep all hands inside the boat. Count them now, so you can compare later.
# ---- herds and dry land ----
stampedegulch|Stampede Gulch|desert cactus #a8642a|mesa|herd3:bison g:grass throw.012:cowboy rocks.05|The herd goes where it likes. Right now it likes where you are.
zebrarally|Safari Rally|desert acacia #ffd23a|sand|herd3:zebra g:savanna ramp4:dirt rocks.05|On your left, zebras. On your right, zebras. In your boat, soon, zebras.
muskmarch|Musk Ox March|arctic pine #5a4632|snow|herd3:muskox g:snow roll4:snow rocks.05|They are very warm and very cross.
camelcaravan|Camel Caravan Crossing|nile pyramid #e8c87a|nile|herd3:camel g:sand spout2:dust rocks.05|They can go weeks without water. So can you, apparently, given this river.
sheepdog|Sheepdog Trials|river hay #ffffff|meadow|herd4:sheep g:meadow gate2:wood rocks.05|Get them all in the pen. No, you are not the dog. You are the wolf in this.
# ---- built to break you a bit ----
rusthaven|Rust Haven|clockwork junk #c8642a|ash|rust2 swing4:ball rocks.05|Everything metal here is being eaten. You brought a lovely metal buffet.
termitemound|Termite Metropolis|jungle ribs #a8743a|mesa|termite2 roll4:stone rocks.06|A city of forty million. All of them hungry. All of them polite until dinner.
acidalley|Acid Alley|sewer vat #aaff3a|swamp|acid.8 spin3:fan rocks.05|It strips paint, it strips steel, it strips dignity.
slimequeen|Slime Queen Slough|alien slime #7aff5a|moss|gel3 rocks.06|She oozes charm. She oozes, in general.
pylonpark|Polarity Park|scifi pylonmast #ff5a5a|night|pyl4 fence3:arc rocks.05|Opposites attract. Magnets and your boat are also seeing each other.
brickyard|Brick Wall Bayou|modern crate #c8543a|mesa|rows2 mine3:iron rocks.04|There is a wall. There is always a wall. Behind it is a wall.
tightsqueeze|The Tight Squeeze|cave totem #c8a05a|stone|narrow jets.15 rocks.06 swing3:axe|Breathe in. The boat as well.
hairpins|Hairpin Hollows|desert mesa #ff8a5a|sunset|narrow fast spin3:sail rocks.05|Left, right, left, left, wall.
blackholes|Event Horizon Harbor|space crystal #8a6aff|space|holes.005 rocks.07|Nothing escapes. Not even your best excuses.
lavaflats|Lava Lamp Lagoon|neon crater #ff5ad8|sunset|lava.03 rocks.07|Groovy. Molten. Mostly molten.
gumswamp|Bubblegum Bog|candy cone #ff6ac8|rose|sticky.03 roll5:gum rocks.05|You will be finding this in the hull for years.
chocfactory|Chocolate Fountain Flats|candy cupcake #7a4a2a|tea|choc.035 foreman1 vent4:mud rocks.05|A river of chocolate. Everyone has the same dream and the same dentist.
waterfallsteps|Seven Step Falls|river pine #5ac8ff|moss|fall3 ramp4:log rocks.06|What goes down keeps going down.
robotwars|Robot Rumble Reservoir|scifi junk #ffb000|steel|robot1 rocks.06|Two robots, one river, no referee.
vikingraid|Longship Landing|viking flag #c8342c|snow|viking.02 swing3:axe rocks.06|They have rowed for nine days to be rude to you in person.
battlebay|Dreadnought Downs|modern flag #5a6a7a|storm|navy.002 mine2:iron rocks.05|You are out-gunned, out-sized and out of ideas.
piratecove|Skull Tide Cove|pirate skull #e8e0d0|night|pirate.016 dark rocks.06|Pirates in the dark. They cannot see either. It evens out, painfully.
toynavy|Bathtub Armada|toybox flag #5affff|toy|toys.018 spout2:water rocks.05|Tiny ships. Tiny cannons. Tiny grudges.
# ---- games and odd places ----
chessmaster|Grandmaster Gambit|chess boardpiece #f2f2ea|ink|rocks.12 light3:spy|It is your move. It has been your move for some time.
dicealley|Loaded Dice Delta|dice neonsign #e8323c|gold|rocks.12 pin3:chest|The house always wins. The house is also a rock.
dominofall|Domino Effect|domino books #f6f2e6|steel|rocks.11 roll4:gum|Touch one. I dare you. It will be the last quiet moment.
cardsharp|House of Cards|card boardpiece #e8323c|moss|rocks.11 wind|Built with love, held up by nothing. Relatable.
marblefalls|Cat's Eye Marbles|marble boardpiece #5affff|lilac|rocks.11 kitty2|They are playing for keeps. You are one of the keeps.
jigsaw|Missing Piece Marsh|puzzle books #ffd23a|toy|rocks.11 portal3:door|One piece is missing. It is under your boat. Everyone is very upset.
pinballriver|Tilt|pin neonsign #ff5ad8|neon|rocks.13 fence3:holo|Bounce wisely. Or bounce. Bounce is fine.
tileworks|Mahjong Moorings|tile lantern #3aa86a|autumn|rocks.11 lily.04|Match two and they vanish. Match one with your bow and also they vanish.
statuepark|Hall of Heroes|statue column #c8c8c0|stone|rocks.11 light3:guard|Great leaders, great poses, great big obstacles.
pebblebeach|Skipping Stone Sound|pebble umbrella #ff8a5a|tropic|rocks.13 lily.03|Seven skips is the record. Your boat did one, and it was mostly sinking.
bloodstream|Vein Voyage|cell microbe #ff3a4a|rose|rocks.11 ship2:virus|You are inside someone. Try to be a good influence.
planktonfield|Plankton Prairie|diatom microbe #8affc8|mint|rocks.12 lily.03:bubble|You are the biggest thing here. Enjoy it. It will not happen again.
trafficjam|Rush Hour River|car lantern #ffd23a|steel|rocks.11 fence2:arc|They are honking at you. You are honking at them. Nobody is a goose.
microchip|Motherboard Mainstream|digital circuit #5affa8|moss|rocks.09 fence4:arc glitch|Welcome to my childhood home. Wipe your feet.
librarylake|Overdue Library Lake|haunted books #c8743a|autumn|ghosts.008 gate3:wood rocks.06|Shhh. You are nine hundred years late with that book.
opera|Phantom Opera Pool|haunted mirror #e8323c|night|ghosts.01 swing4:ball dark rocks.05|The chandelier is original. It is due to fall any minute.
dollhouse|Dollhouse Drift|toybox teacup #ffb8d8|rose|toys.01 gate3:wood rocks.05|Everything is tiny and staring at you. How sweet. How awful.
giantkitchen|Kitchen Sink Sea|honey checkcloth #5ac8ff|steel|vent6:steam swing5:axe rocks.05|They threw everything in. Then they threw you in.
attic|Grandma's Attic|toybox clock #c8a05a|tea|ghosts.006 rocks.07 roll4:yarn|Do not touch anything. She will know. She always knew.
icecreamvan|Ice Cream Truck Creek|candy umbrella #8ad8ff|mint|roll6:gum sticky.02 kitty1 rocks.05|You can hear the jingle. You cannot outrun the jingle.
canopyrain|Canopy Rain Run|jungle giantflower #ff5a8a|jungle|bolts.3 lily.05 throw.012:monkey rocks.06|It rains every day at four. It is always four.
goldpanner|Gold Panner's Folly|goldrush crate #ffd23a|sand|pin4:pot roll5:stone tos2:miner rocks.05|There is gold in that river. There is also a boulder in that river.
tidepool|Tide Pool Tangle|reef coral #ff8a5a|coral|mine4:puffer jets.13 lily.03 rocks.06|Everything here is small, bright and capable of ruining your afternoon.
hotairballoons|Balloon Fiesta Flats|desert balloon #ffb04a|sunset|hoop4:cloud ship2:griffin rocks.06|It is a lovely way to travel. Up there. You are down here.
lostluggage|Lost Luggage Lagoon|modern crate #5a8aff|steel|float.07 roll5:barrel rocks.05|Your bag went to a different river. This is everyone else's bag.
meteorshower|Wishing Star Wash|space cloud #ffe25a|night|fire.25 planets.006 dark rocks.05|Make a wish. Then make a hard left.
ricepaddies|Terrace Paddy Path|ninja bamboo #8ad84a|moss|fall3 lily.06 rocks.05|Peaceful steps of water. You will be taking them at speed.
maze|Hedge Maze Moat|castle hedge #ff5a8a|meadow|gate4:wood portal4:rune rocks.05|Keep your hand on the left wall. You have no hands. I see the issue.
submarinevolcano|Black Smoker Trench|volcano coral #ff7a3a|ink|vent8:steam mosa.006 dark rocks.06|A chimney at the bottom of the sea. Something down there is cooking.
beanfield|Magic Bean Backwater|river beanstalk #7ad84a|meadow|tos2:giant ramp4:log rocks.05|He traded a cow for this. The cow got the better deal.
# ---- HARD ----
hx_spikemile|Porcupine Passage|castlewall skull #c8c8d0|ash|HARD=the sides of your boat|spiked narrow swing6:axe rocks.04|HARD STAGE: Porcupine Passage. It is pleased to see you. From every direction.
hx_minesea|Sea of a Thousand Mines|pirate ribs #e8323c|ink|HARD=anything within reach of a mine|mine15:rust dark rocks.03|HARD STAGE: a thousand mines. I rounded down so you would come in.
hx_sawtooth|Sawtooth Gauntlet|clockwork gear #c8642a|steel|HARD=the sides of your boat|spin12:saw jets.12 rocks.04|HARD STAGE: Sawtooth Gauntlet. Measure once. Get cut a lot.
hx_guillotine|Guillotine Alley|castlewall flag #c8343c|graves|HARD=whatever is at the front|gate8:iron swing4:axe rocks.04|HARD STAGE: Guillotine Alley. Heads up. Then heads down. Quickly.
hx_kitchen|The Infernal Kitchen|volcano pipe #ff7a1a|lava|HARD=the middle of your boat, from below|vent20:lava swing3:axe rocks.05|HARD STAGE: The Infernal Kitchen. Today's special is boat, very well done.
hx_meteorrain|Extinction Day|prehistoric crater #ff8a3a|ash|HARD=blocks on top, from above|fire.9 mosa.006 rocks.05|HARD STAGE: Extinction Day. The dinosaurs were also told it would be fine.
hx_tornado|Tornado Trailer Park|storm house #8a8e96|storm|HARD=the blocks on the outside of your boat|spout10:dust roll4:barrel wind rocks.05|HARD STAGE: Tornado Trailer Park. Everything here has moved house. Today.
hx_beamgrid|Beam Grid Breaker|digital circuit #ff3a5a|neon|HARD=any block that crosses a beam|fence12:laser glitch rocks.04|HARD STAGE: Beam Grid Breaker. Twelve beams. They take turns. Mostly.
hx_manhunt|Midnight Manhunt|modern watchwall #ffd23a|night|HARD=everything, once the alarm goes off|light8:guard mine5:iron dark rocks.05|HARD STAGE: Midnight Manhunt. They have dogs. The dogs have lights.
hx_landslide|Mountain Coming Down|desert mesa #a4522e|mesa|HARD=the sides of your boat|roll17:stone rocks.05|HARD STAGE: The mountain is coming down. It has your address.
hx_armada|The Last Armada|pirate flag #c8343c|storm|HARD=your health, one cannonball at a time|pirate.018 mine4:rust rocks.04|HARD STAGE: The Last Armada. There is only one of you. They checked twice.
hx_dragonstorm|Dragonstorm Summit|dragon ashtree #ff5a3a|storm|HARD=anything that burns|dragons.03 bolts.6 wind rocks.05|HARD STAGE: Dragonstorm Summit. Fire from above, thunder from above, regret from within.
hx_termites|Swarm Season|jungle ribs #a8743a|swamp|HARD=wooden blocks|termite3 swing4:axe rocks.05|HARD STAGE: Swarm Season. They can hear wood. You are deafening.
hx_rustbelt|The Rust Belt|clockwork junk #c8642a|mesa|HARD=metal blocks|rust3 spin5:saw rocks.04|HARD STAGE: The Rust Belt. They eat steel for breakfast. It is breakfast.
hx_acidrain|Acid Monsoon|sewer vat #aaff3a|swamp|HARD=every block, slowly|acid1.2 spout4:water rocks.05|HARD STAGE: Acid Monsoon. Umbrellas are available. They dissolve.
hx_gelgauntlet|The Digestive Tract|alien slime #7aff5a|mush|HARD=anything that lingers in the slime|gel4 vent5:mud rocks.05|HARD STAGE: The Digestive Tract. You have been swallowed. Look on the bright side. There is not one.
hx_magnetstorm|Magnetar Maelstrom|space pylonmast #ff5a5a|space|HARD=metal blocks|pyl6 bolts.6 holes.004 rocks.05|HARD STAGE: Magnetar Maelstrom. It pulls the steel out of boats and the fillings out of captains.
hx_wallofwalls|Wall After Wall|castlewall crate #c8b87a|stone|HARD=the front of your boat|rows5 rocks.03|HARD STAGE: Wall After Wall. I looked behind the walls for you. More walls.
hx_stampede|Thunder Hooves|desert hay #8a5a34|mesa|HARD=whatever the herd runs into|herd6:bison g:grass rocks.05|HARD STAGE: Thunder Hooves. The ground is shaking. That is not the ground.
hx_crushdepth|Crush Depth|scifi vat #5ab8ff|ink|HARD=the front and sides of your boat|gate6:airlock mosa.007:shark dark rocks.04|HARD STAGE: Crush Depth. The doors are closing and something down here is not.
hx_cannonfire|No Man's Water|modern skull #ff8a3a|ash|HARD=the front of your boat|cata.04 mine6:iron rocks.04|HARD STAGE: No Man's Water. No one has claimed it. You can see why.
hx_chaosfair|Carnival of Chaos|toybox tent #ff5a5a|sunset|HARD=a bit of everything|swing5:claw spin4:horse mine4:cracker gate2:wood rocks.03|HARD STAGE: Carnival of Chaos. You must be this durable to ride.
hx_eelpit|The Eel Pit|reef ribs #ffe25a|ink|HARD=any block that crosses a beam|fence10:eel bolts.6 dark rocks.05|HARD STAGE: The Eel Pit. Warm, dark, and four thousand volts.
hx_whirlpit|The Great Drain|kraken ribs #8a6aff|storm|HARD=the blocks on the outside of your boat|spout8:water strikes:tentacle rocks.05|HARD STAGE: The Great Drain. The whole river is going down it. So, technically, is your plan.
hx_icebreaker|Icebreaker's End|arctic skull #8ae8ff|ice|HARD=the front of your boat|rocks.18 cold wind|HARD STAGE: Icebreaker's End. The ice is thicker than your hull and has fewer regrets.
hx_forgeline|The Forge Line|volcano gear #ffb02e|ash|HARD=the middle and the sides of your boat|vent10:lava spin7:saw rocks.04|HARD STAGE: The Forge Line. Boats go in. Smaller, flatter boats come out.
hx_skyfall|Skyfall Squadron|scifi flag #ff5a3a|steel|HARD=your health, one bolt at a time|ship4:arrow fence4:laser rocks.04|HARD STAGE: Skyfall Squadron. They fly in fours. You float in ones.
hx_giantwar|War of the Giants|medieval beanstalk #8a5a2a|storm|HARD=blocks on top, from above|tos4:giant cata.02 roll5:stone rocks.04|HARD STAGE: War of the Giants. They are fighting each other. You are in the middle. Classic you.
hx_clockstop|When the Clock Strikes|clockwork clock #ffd23a|night|HARD=the front and sides of your boat|swing7:ball gate4:gear spin4:clock dark rocks.03|HARD STAGE: When the Clock Strikes. It strikes you.
hx_nightmare|Nightmare Fuel|haunted skull #8affd8|graves|HARD=your nerves, then your boat|ghosts.014 swing5:axe light3:owl dark rocks.05|HARD STAGE: Nightmare Fuel. This one is based on something you told me in confidence.
hx_needleseye|Eye of the Needle|cave crystal #ff8af0|crystal|HARD=the sides of your boat|narrow gate5:crystal fence5:laser rocks.04|HARD STAGE: Eye of the Needle. A camel would struggle. You are wider than a camel.
hx_lastlaugh|The Last Laugh|villain tent #ff3df0|neon|HARD=a bit of everything|vil3:confetti mine5:cracker fence4:holo rocks.04|HARD STAGE: The Last Laugh. It is mine. It was always going to be mine.
# ---- BOSS LAIRS ----
lair_jelly|The Glass Ballroom|reef coral #c8a0ff|crystal|BOSS=jelly|fence3:eel lily.03:bubble rocks.05|The Glass Ballroom. The Empress is dancing. Do not cut in.
lair_spider|The Silk Hollow|cave ribs #e8e8f0|graves|BOSS=spider|swing4:claw dark rocks.05|The Silk Hollow. Lovely curtains. Try not to touch the curtains.
lair_junk|Goliath's Scrapheap|clockwork junk #ffc21a|ash|BOSS=junk|roll4:barrel rocks.05|Goliath's Scrapheap. He is made of every boat that came through here.
lair_pumpkin|The Pumpkin King's Patch|haunted pumpkin #ff8a1a|autumn|BOSS=pumpkin|mine4:cracker dark rocks.05|The Pumpkin King's Patch. He is grinning. He was carved that way, but he also means it.
lair_kraken2|The Drowned Cathedral|kraken column #b48cff|ink|BOSS=kraken|spout2:water swing3:ball rocks.05|The Drowned Cathedral. The bells still ring. She has a lot of arms and a lot of bells.
lair_titan2|Obsidian Anvil|volcano crater #ff8a2a|lava|BOSS=titan|vent5:lava roll3:stone rocks.05|The Obsidian Anvil. He is about to make something. The something is a flat boat.
lair_serpent2|Eye of the Tempest|storm lighthouse #8ae0ff|storm|BOSS=serpent|light3:house wind rocks.05|The Eye of the Tempest. It blinked.
lair_mimic2|The Suspicious Gift Shop|goldrush stall #ff5a8a|gold|BOSS=mimic|pin3:gift rocks.05|The Suspicious Gift Shop. Everything here bites. Exit through the mouth.
# ---- CHILL ----
c_kittencruise|Kitten Cruise|toybox cushion #ffb35a|rose|CHILL|pets18:kitty,tiger,galaxycat,snowleopard,angelcat,pixelcat|Kitten Cruise. Eighteen kittens, eighteen rubber rings, no plan.
c_puppypaddle|Puppy Paddle|river hay #ffd23a|meadow|CHILL|pets18:puppy,corgi,husky,shiba,dalmatian,wolf|Puppy Paddle. They are good. Every one of them. I checked individually.
c_bunnybeach|Bunny Beach|river umbrella #ff9ab8|coral|CHILL|pets18:bunny,moonbunny,hamster,mouse lily.04|Bunny Beach. There were two of them this morning.
c_bearcubs|Bear Cub Brook|river pine #8a5a34|moss|CHILL|pets17:bearcub,polarbear,panda,koala,candybear|Bear Cub Brook. Do not look for the mother. Do not make her look for you.
c_foxden|Fox Glen|river cypress #ff8a2a|autumn|CHILL|pets17:fox,arcticfox,redpanda,tanuki,raccoon|Fox Glen. They are being adorable on purpose. Check your pockets.
c_barnyard|Barnyard Float|river hay #e8323c|meadow|CHILL|pets18:lamb,calf,piglet,goat,donkey,llama|Barnyard Float. The farmer said they could swim. The farmer is not here.
c_safari|Safari Splash|desert acacia #ffb04a|sand|CHILL|pets17:lion,giraffe,zebra,elephant,hippo,tiger|Safari Splash. The lion and the zebra share a boat. Do not ask. It is working.
c_birdbath|The Great Bird Bath|castle column #5ab8ff|stone|CHILL|pets18:duck,penguin,swan,flamingo,pelican,puffin|The Great Bird Bath. Splash zone. Everywhere is the splash zone.
c_parrotcove|Parrot Cove|pirate palm #3ac85a|tropic|CHILL|pets17:parrot,toucan,flamingo,owl lily.03|Parrot Cove. They repeat everything you say. Say something flattering about me.
c_aquarium|Open Air Aquarium|reef coral #ff9a4a|tropic|CHILL|pets18:goldfish,clownfish,koi,seahorse,puffer lily.04:bubble|The Open Air Aquarium. No glass. We trust them.
c_whalesong|Whalesong Sound|arctic iceberg #8ab0ff|ice|CHILL|pets13:narwhal,starwhale,manatee,seal|Whalesong Sound. They are singing about you. It is mostly kind.
c_dragonnursery|Dragon Nursery|dragon toadstool #7ad85a|lilac|CHILL|pets16:dragon,icedragon,diamonddragon,rainbowdragon|Dragon Nursery. Only small fires. Tiny ones. Encouraging, really.
c_unicornglade|Unicorn Glade|river fairycastle #ff8ad6|rose|CHILL|pets16:unicorn,angelcat,cloudpuff hoop3:prism|Unicorn Glade. I did not make this one. I do not know who did.
c_woodland|Woodland Teatime|mushroom toadstool #e8323c|tea|CHILL|pets18:hedgehog,squirrel,chipmunk,beaver,fawn,moose|Woodland Teatime. The hedgehog is pouring. Nobody rush him.
c_octogarden|Octopus Garden Party|reef giantflower #c86ad8|coral|CHILL|pets17:octopus,jelly,crab,turtle,axolotl|The Octopus Garden Party. Everybody is holding eight drinks.
c_ghosthouse|Friendly Ghost Fen|haunted pumpkin #c8d0ff|night|CHILL|pets17:ghost,vampbat,gothsloth lantern8|Friendly Ghost Fen. They are only shy. Boo, gently.
c_robotpark|Robot Playground|scifi flag #5affe0|mint|CHILL|pets16:robopup,pixelcat hoop3:neon|Robot Playground. My cousins. Be nice. They look up to me.
c_buglife|Ladybug Lily Pads|river giantflower #e8323c|meadow|CHILL|pets17:bee,ladybug,snail lily.09|Ladybug Lily Pads. The snail set off in April. Give him a wave.
c_axolotls|Axolotl Spa|cave crystal #ff9ac8|mint|CHILL|pets17:axolotl,frog,frogprince lily.05:bubble|Axolotl Spa. They are always smiling. It is not a trick. I would know.
c_slowlane|The Slow Lane|jungle palm #8ab86a|jungle|CHILL|pets16:sloth,turtle,snail,manatee slow|The Slow Lane. You are the fastest thing here. Savour it.
c_royalregatta|Royal Regatta|castle flag #ffd23a|sunset|CHILL|pets15:goldenduck,frogprince,kraken,sunlion,goldotter coins.12|The Royal Regatta. Bow. Lower. That will do.
c_capymoon|Capybara Moonbath|river lantern #ffb04a|night|CHILL|capy14 lantern10 lily.03|Capybara Moonbath. Warm water, soft lights, zero emails.
c_swanlake|Swan Lake at Dusk|castle cypress #ffb8d8|sunset|CHILL|swan15 lantern8 lily.05|Swan Lake at Dusk. There will be ballet. You are the scenery.
c_sealbeach|Seal Pup Sandbar|reef palm #ffd8a8|sand|CHILL|seal15 lily.03|Seal Pup Sandbar. They have never done a day's work. Heroes.
c_froglantern|Firefly Frog Fen|river mangrove #aaff5a|graves|CHILL|frog14 lantern10 lily.07|Firefly Frog Fen. The frogs do vocals. The fireflies do lights.
c_dolphinbay|Dolphin Dawn|reef lighthouse #ff9a7a|sunset|CHILL|dolphin13 hoop4:bubble|Dolphin Dawn. They got up early for this. You could at least wave.
c_hogmaze|Hedgehog Hedge Maze|castle hedge #ff8ad8|meadow|CHILL|hog15 lily.04|Hedgehog Hedge Maze. A hedgehog in a hedge. It is a homecoming.
c_turtlestars|Turtle Constellation|space crystal #ffe25a|night|CHILL|turtle16 lantern8|Turtle Constellation. The stars are out. The turtles are also out. Perfect.
c_ottersnow|Otter Snow Day|arctic snowman #ff5a5a|snow|CHILL|otter16|Otter Snow Day. School is cancelled. Swimming is not.
c_pandamist|Panda Mist Mountain|ninja bamboo #8ad86a|moss|CHILL|panda16 lily.04|Panda Mist Mountain. They ate the sign. This is where it was.
c_everybody|Pet Parade|toybox balloon #ff5a8a|toy|CHILL|pets20:kitty,puppy,bunny,duck,panda,fox,penguin,axolotl,unicorn,dragon,octopus,capybara|Pet Parade. Everybody came. They heard you were driving and came anyway.
c_michigan|Mackinac Menagerie|arctic michigan #e8323c|mackinac|CHILL|pets38:peacock,whitetiger,peacock,whitetiger,peacock,whitetiger,peacock,whitetiger,mi_light,mi_sign,mi_shanty,mi_deer lily.06:ice bridge snowfall|Mackinac Menagerie. Peacocks and white tigers, up north, in January. Ope, just gonna sneak right past ya.
# ---- TREASURE ----
t_moneytree|Money Tree Meadow|river cypress #ffd23a|meadow|TREASURE|pin14:pot fount6 lily.03:coins|Money does not grow on trees. It grows near them. Bump the pots.
t_kingsransom|A King's Ransom|castle jewels #ffd23a|stone|TREASURE|pin20:chest|A King's Ransom. The king is fine. He said keep it. He said it quite quickly.
t_goldrapids|Liquid Gold Rapids|goldrush jewels #ffe25a|gold|TREASURE|fount16 coins.12 fast|Liquid Gold Rapids. Open your hatches. All of them.
t_genielamp|The Genie's Overflow|nile pyramid #8affff|nile|TREASURE|pin14:chest portal4:rune fount5|The genie granted someone too many wishes. This is the leftovers.
t_piggybank|Piggy Bank Beach|toybox palm #ff9ab8|coral|TREASURE|pets12:piglet pin12:pot|Piggy Bank Beach. The pigs are guarding it. The pigs have been bribed.
t_meteorgold|Gold Meteor Crater|space crystal #ffd23a|space|TREASURE|lily.08:goldbar pin8:chest|A solid gold meteor hit here. Nobody was hurt. Everybody was thrilled.
t_diamondreef|Diamond Reef|reef crystal #bff6ff|ice|TREASURE|lily.1:diamond fount6|Diamond Reef. Sharp, shiny, yours.
t_vaultparty|Bank Holiday|goldrush balloon #5affc8|toy|TREASURE|pin22:gift|Bank Holiday. The bank left the vault open and a cake out.
t_piratebooty|X Marks the Spot|pirate palm #e8323c|tropic|TREASURE|pin18:chest ramp3:log|X marks the spot. So does Y. They buried it everywhere.
t_idolgarden|Garden of Idols|jungle totem #ffd23a|jungle|TREASURE|lily.1:idol pin8:pot|The Garden of Idols. Take one. Nothing will roll after you. Probably.
t_luckycats|Lucky Cat Canal|ninja lantern #ffd23a|autumn|TREASURE|goldcat14 fount5|Lucky Cat Canal. They are waving at your wallet.
t_goldhoops|Golden Hoop Highway|neon neonsign #ffd23a|sunset|TREASURE|hoop6:prism pin10:chest|Golden Hoop Highway. Six hoops, one bonus, and gold down both sides.
t_dragonegg|Dragon's Piggy Bank|dragon jewels #ff8a5a|lava|TREASURE|pets8:dragon,diamonddragon pin16:chest|The hatchlings are home alone with the hoard. Bring snacks.
t_wishingwell|Wishing Well Way|river fairycastle #ffe08a|lilac|TREASURE|fount15 lily.05:coins|Wishing Well Way. A thousand wishes, all of them for you to have this.
t_leprechaun|Clover Coin Creek|river flower #5ad85a|moss|TREASURE|pin18:pot hoop3:prism|Clover Coin Creek. Four leaves, forty pots, and one very small angry man looking for them.
`;

/* ---------- reading the list ---------- */
// WORDS: number words are name + count (+ :look); r-words are chances per 100 px; the rest are switches
const COUNT = { ramp: ['rampCount', 'rampSkin'], hoop: ['hoopCount', 'hoopSkin'], portal: ['portalCount', 'portalSkin'], vent: ['ventCount', 'ventSkin'], mine: ['mineCount', 'mineSkin'], swing: ['swingCount', 'swingSkin'], spin: ['spinnerCount', 'spinnerSkin'],
  gate: ['gateCount', 'gateSkin'], spout: ['spoutCount', 'spoutSkin'], roll: ['rollerCount', 'rollerSkin'], light: ['lightCount', 'lightSkin'], fence: ['fenceCount', 'fenceSkin'], pin: ['pinataCount', 'pinataSkin'], fount: ['fountainCount'],
  ship: ['shipCount', 'shipSkin'], tos: ['tosserCount', 'tosser'], vil: ['villainCount', 'villainSkin'], herd: ['bisonCount', 'herd'], deer: ['reindeerCount', 'deerSkin'], ufo: ['ufoCount'], robot: ['robotCount'], fall: ['waterfallCount'], kitty: ['kittyCount'], foreman: ['foremanCount'],
  gel: ['gelCount'], rust: ['rustCount'], termite: ['termiteCount'], pyl: ['pylonCount'], rows: ['wallRows'], pets: ['petCount', 'petKinds'], lantern: ['lanternCount'], capy: ['capyCount'], swan: ['swanCount'], seal: ['sealCount'], frog: ['frogCount'], dolphin: ['dolphinCount'], hog: ['hogCount'],
  turtle: ['turtleCount'], otter: ['otterCount'], panda: ['pandaCount'], goldcat: ['goldcatCount'] };
const RATE = { rocks: ['rocks'], float: ['floaters'], lily: ['lilies', 'lilySkin'], jets: ['jets'], cats: ['laserCats', 'laserKind'], sticky: ['sticky'], choc: ['choc', 'zoneSkin'], lava: ['lava'], cute: ['cute'], mosa: ['mosasaurs', 'monsterSkin'], pirate: ['pirates'], viking: ['vikings'], navy: ['battleships'],
  ghosts: ['ghosts'], dragons: ['dragons'], throw: ['throwers', 'throwerKind'], cata: ['catapults'], elf: ['elves'], toys: ['toys'], holes: ['holes'], planets: ['planets'], acid: ['acid'], fire: ['fireRain'], bolts: ['bolts'], coins: ['coins'] };
const SWITCH = { wind: { wind: true }, dark: { dark: true }, glitch: { glitch: true }, cold: { cold: true }, posts: { posts: true }, spiked: { spikedBanks: true }, barrels: { barrels: true }, narrow: { half: 420, bend: 1.25 }, fast: { flowMul: 1.12 }, slow: { flowMul: 0.92 }, bridge: { bridge: true }, snowfall: { snowfall: true } };
const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
function nudge(hex, dh, dl) { // turn a colour a little round the wheel and make it a little lighter or darker
  const n = parseInt(hex.slice(1), 16), r = (n >> 16) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255, M = Math.max(r, g, b), m = Math.min(r, g, b), d = M - m; let h = !d ? 0 : M === r ? ((g - b) / d + 6) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4, l = (M + m) / 2; const s = d ? d / (1 - Math.abs(2 * l - 1)) : 0;
  h = (h * 60 + dh + 360) % 360; l = Math.max(0.05, Math.min(0.98, l * (1 + dl))); const f = k => { const q = (k + h / 30) % 12; return Math.round(255 * (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(q - 3, 9 - q, 1)))).toString(16).padStart(2, '0'); }; return '#' + f(0) + f(8) + f(4); }
export const S300 = {}, S300_TREASURE = {}, S300_LINES = {};
for (const row of STAGES_300.split('\n')) {
  if (!row || row[0] === '#') continue; const p = row.split('|'), [key, name, look, pal] = p, tag = p.length > 6 || /^(CHILL|TREASURE|HARD=|BOSS=)/.test(p[4]) ? p.splice(4, 1)[0] : '', [, , , , words, line] = p, [rockStyle, decor, decor2] = look.split(' ');
  const h = hash(key), dh = (h % 21) - 10, dl = ((h >> 8) % 13 - 6) / 100, [land, bank, water, deep, tree] = PALETTES[pal].split(' ').map(c => nudge(c, dh, dl)), T = { name, rockStyle, decor, decor2, land, bank, water, deep, tree, rocks: tag === 'CHILL' || tag === 'TREASURE' ? 0 : 0.06 };
  if (tag === 'CHILL') Object.assign(T, { chill: true, coins: 0.11 }); if (tag === 'TREASURE') Object.assign(T, { treasure: true, coins: 0.11 }); if (tag.startsWith('HARD=')) Object.assign(T, { hard: true, wrecks: tag.slice(5) }); if (tag.startsWith('BOSS=')) T.boss = tag.slice(5);
  for (const w of words.split(' ').filter(Boolean)) {
    if (SWITCH[w]) { Object.assign(T, SWITCH[w]); continue; } if (w.startsWith('strikes:')) { T.strikes = w.slice(8); continue; } if (w.startsWith('g:')) { T.ground = w.slice(2); continue; }
    const [, k, n, skin] = w.match(/^([a-z]+)([\d.]+)(?::(.+))?$/) || [], F = COUNT[k] && !n.includes('.') ? COUNT[k] : RATE[k]; if (!F) { console.warn('stage word?', key, w); continue; }
    T[F[0]] = +n; if (skin) T[F[1]] = k === 'pets' ? skin.split(',') : skin; if (k === 'herd' && skin === 'bison') delete T.herd; }
  (tag === 'TREASURE' ? S300_TREASURE : S300)[key] = T; S300_LINES[key] = [line];
}
export const S300_TREASURE_KEYS = Object.keys(S300_TREASURE);
