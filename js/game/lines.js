import { MEGA_LINES } from './mega-themes.js';
import { MORE } from './lines-more.js';
import { STAGE_LINES } from './lines-stages.js';
import { NEW_LINES } from './lines-new.js';
import { X_LINES } from './lines-x.js';
import { Y_LINES } from './lines-y.js';
import { MORE_ACHIEVEMENTS } from './achievements-more.js';

// Everything the System AI says. Add lines freely: one is picked at random each time.
// {n} is replaced with a number from the event (blocks left, coins, etc.).

export const LINES = {
  start: [
    "Welcome, Adventurer! You are now floating toward almost certain doom on a raft you built yourself. The audience is thrilled. Your mother is not.",
    "Good news! The river is open. Bad news! The river is also hungry.",
    "Remember: if your core breaks, you lose. If it doesn't break, you might still lose. We call that suspense!",
    "Today's run is brought to you by Splinter-Free Wood Glue. Splinters not included. Actually, splinters very much included.",
    "Adventurer detected. Boat detected. Common sense... still scanning.",
    "Lights! Camera! Drowning! Sorry, drifting. Legal says I have to say drifting.",
    "Another brave Adventurer hits the water! Place your bets, folks. Most of you bet on the rocks.",
  ],
  // Said when the boat enters each stage (River Run is said at launch): what to expect, with attitude.
  stage: {
    river: [
      "Welcome to River Run, Adventurer! Expect rocks, logs, and the slow realization that you cannot steer. Enjoy the scenery while your boat is still in one piece.",
      "Stage one: River Run. It's basically the tutorial. People die in the tutorial all the time. Mostly from rocks.",
      "River Run ahead! The rocks are hard, the logs are rude, and the current does not care about your feelings. Good luck!",
    ],
    pirate: [
      "Pirate Cove ahead! Expect wooden ships full of people who skipped the class on personal space. They can't outrun the river, but they will park right in front of you.",
      "Now entering Pirate Cove. Sink a ship and its gold is yours. Get sunk and your gold is... also theirs, technically.",
      "Pirate Cove! The pirates here are patient, persistent, and extremely bad at sharing the river. Spiked rams are very fashionable this season.",
    ],
    candy: [
      "The Candy Factory! A river of chocolate, a crew of gingerbread workers, and a Foreman who throws gumdrops like he's paid by the splat.",
      "Welcome to the Candy Factory. The little cookies on inner tubes are on their lunch break. The big one on the bank is not.",
      "Candy Factory ahead: a chocolate river, sticky taffy patches, and gumdrops the size of your boat falling from the sky. Watch for the red rings.",
    ],
    dragon: [
      "Dragon Peaks! Fire from above, lava from below. Wood burns, Adventurer. I'm just saying it out loud so it's on the record.",
      "Now entering Dragon Peaks. The dragons are very generous. They share their fire with everyone.",
      "Dragon Peaks, where the river becomes a barbecue and you are the main course. Titanium is very in this season.",
    ],
    space: [
      "Star Stream! Yes, the river goes to space now. Planets pull you in, black holes eat you, and physics has taken a leave of absence.",
    ],
  },
  // Said every 20 blocks your boat loses: [20, 40, 60, 80+]
  lost: [
    [
      "Twenty blocks gone! Your boat is shedding like a dog in summer. A very wooden dog.",
      "That's twenty blocks lost, Adventurer. They didn't fall off. They chose freedom.",
      "Twenty blocks down! Look on the bright side: you're more aerodynamic now. Boats don't need to be aerodynamic. But still.",
    ],
    [
      "Forty blocks lost! At this point the river owns more of your boat than you do.",
      "Forty! You're not sailing a boat anymore. You're sailing the idea of a boat.",
      "Forty blocks gone. Somewhere downstream, a beaver is building a mansion out of your mistakes.",
    ],
    [
      "Sixty blocks lost. Your boat is now mostly hope, held together by stubbornness.",
      "Sixty! I'd call this a shipwreck, but there isn't enough ship left to wreck.",
      "Sixty blocks gone. The audience has started a fundraiser. For the rocks. They're exhausted.",
    ],
    [
      "Eighty blocks gone! Honestly, Adventurer, I'm impressed. Not by the sailing. By the commitment.",
      "Eighty blocks lost. You are one strong sneeze away from swimming.",
      "Eighty! There's more boat floating behind you than under you. That's not how boats work.",
    ],
  ],
  cleared: [
    "Stage cleared! I'm as shocked as you are.",
    "You survived a whole stage! The audience demands a sequel.",
    "Stage complete! Somewhere, a statistician just lost a bet.",
  ],
  blockLost: [
    "And there goes a piece of your boat. Wave goodbye! It's not coming back.",
    "Structural integrity: decreasing! Drama: increasing! Ratings: through the roof!",
    "Ooh. That block had a family.",
    "Your boat is down to {n} blocks. Think of it as a diet.",
    "A block has left the party. It says it's not you, it's the rock.",
    "Lost another one! At this rate you'll reach the treasure as one very determined plank.",
    "The audience gasps. One viewer faints. Another orders nachos.",
    "That block is floating away to start a new life. Honestly? Good for it.",
  ],
  bigHit: [
    "OOF. Even I felt that, and I don't have a body.",
    "Replay! Let's see that one again in slow motion. Beautiful. Terrible. Beautiful.",
    "That's going straight on the highlight reel.",
    "Crunch! That's the sound of ratings going up.",
  ],
  coreLow: [
    "Your core is hurting, Adventurer. I'd make a joke, but my lawyers say I should look concerned. This is my concerned face.",
    "Core health critical! The viewers are on the edge of their seats. Some have fallen off.",
    "If your core could talk, it would be screaming. Luckily, it can't. Luckily for ME.",
  ],
  rock: [
    "Rock destroyed! Geologists everywhere are weeping.",
    "You beat a rock in a fight. Put that on your résumé.",
    "That rock was ten thousand years old. Was.",
    "Rock smashed! It had it coming. It was a very smug rock.",
  ],
  pirate: [
    "Pirate ship sunk! Their loot is now your loot. The circle of life, maritime edition.",
    "Down goes the pirate! Their last words were 'Arr?' which is pirate for 'wait, what?'",
    "Another pirate sinks! Somewhere, a parrot is now unemployed.",
  ],
  coin: [
    "Shiny! Coins buy blocks. Blocks prevent death. That's practically a plan.",
    "Ka-ching! Your greed is noted and admired.",
    "{n} coins this run. The audience respects a hoarder.",
    "Oh, you like coins? Everybody likes coins. Coins are the best.",
  ],
  sticky: [
    "You are stuck in taffy. This is not a metaphor. Well, it's a little bit a metaphor.",
    "Sticky situation! I've been waiting all season to say that.",
  ],
  choc: [
    "Chocolate is eating your boat. Cover your edges, Adventurer! Exposed blocks melt first.",
    "Ah, the chocolate river. Rich, creamy, and corrosive.",
  ],
  lava: [
    "You are floating on lava. In a boat. I'll let you do the math.",
    "Is something burning? Oh. It's you.",
  ],
  fireball: [
    "Direct hit from a dragon! It says it's nothing personal. It's a little personal.",
    "Fireball! Hope you brought marshmallows. And titanium. Mostly titanium.",
  ],
  hole: [
    "Black hole! Try not to get spaghettified. That's a real word. Look it up later, if there is a later.",
    "Gravity: undefeated since the beginning of time. You are not going to be the exception.",
  ],
  ambient: [
    "Fun fact: eighty-seven percent of Adventurers never reach the treasure. The other thirteen percent are lying.",
    "This run is sponsored by Mystery Meat on a Stick. It's on a stick!",
    "Viewer poll: will this Adventurer survive? Results so far: 'lol.'",
    "Just drifting along. Very relaxing. Very suspicious.",
    "Please rate your current experience from one to 'AAAAA.'",
    "Can't steer? That's not a bug. That's a feature. I'm told it builds character.",
    "Reminder: hydration is important. You are currently surrounded by it.",
    "The producers would like more explosions. Just putting that out there.",
  ],
  newBest: [
    "New personal best! Nobody else cares, but I'm contractually obligated to clap. Clap.",
    "A new record! I'll have it engraved on a very small plaque.",
  ],
  end: {
    core: [
      "And your core goes BOOM! Thanks for playing, Adventurer. Same time next run?",
      "Core destroyed! The viewers have voted, and they want you to do that again. But worse.",
      "You died! Don't worry, it's a river. It'll still be here tomorrow.",
    ],
    stuck: ["You got stuck. The audience has started throwing popcorn. Some of it at you."],
    quit: ["You quit! Bold. Cowardly, but bold."],
    win: ["YOU FOUND THE TREASURE! I'm genuinely surprised. I had money on the rocks."],
  },
  dock: [
    "Welcome back to the dock, Adventurer. Build something that floats. Or don't! Content is content.",
    "Pro tip from your favorite System AI: put the core in the middle. Amateur tip: don't, I need ratings.",
    "The rocks have been sharpened. Just thought you should know.",
    "Every block you place is a promise. Most promises end up broken on rocks.",
    "Armor your core. The pirates certainly remember where it is.",
    "Back so soon? The river missed you. It said so. Rivers can't talk, but I believe it.",
    "Ship's wheels are in, Adventurer! Hold up or down to dodge. You can steer now. You no longer have an excuse.",
    "One ship's wheel is all you get, Adventurer. Big boats steer slower with it. Physics is rude like that.",
    "Leave the wheel at home and the sponsors pay extra. Fifty percent more coins and double blocks, for the brave. Or the foolish. Same thing, really.",
    "No wheel, no control, more loot. That's the deal, Adventurer. The audience loves a drifter.",
  ],
};

// Silly achievements. Each unlocks once per save, pays a little gold, and comes with a joke 'reward'.
export const ACHIEVEMENTS = {
  firstBlock: { title: 'Splinter Feeling', desc: 'Lose your first block.', reward: 'emotional growth', gold: 5 },
  rocks10:    { title: 'Rock and Rolled', desc: 'Smash 10 rocks in one run.', reward: 'a pebble (imaginary)', gold: 15 },
  pirate1:    { title: 'Walk the Plank', desc: 'Sink a pirate ship.', reward: 'one (1) eyepatch, not included', gold: 15 },
  pirate3:    { title: 'Pirate Problems, Solved', desc: 'Sink 3 pirate ships in one run.', reward: 'the respect of a parrot', gold: 30 },
  coins50:    { title: 'Tiny Dragon Hoard', desc: 'Pick up 50 coins in one run.', reward: 'a sense of greed', gold: 20 },
  barely:     { title: 'Barely Afloat', desc: 'Keep going with 3 blocks or fewer for 10 seconds.', reward: 'nothing, and you were lucky to get it', gold: 25 },
  speedrun:   { title: 'Speedrun to Nowhere', desc: 'Lose your core in under 300 m.', reward: 'a participation sticker', gold: 5 },
  toasty:     { title: 'Toasty', desc: 'Spend 3 seconds in lava and live.', reward: 'a mild tan', gold: 25 },
  spaghetti:  { title: 'Spaghetti Code', desc: 'Touch a black hole\'s center and survive.', reward: 'free noodles (in theory)', gold: 40 },
  stage2:     { title: 'Ahoy There', desc: 'Reach Pirate Cove.', reward: 'a pirate hat made of disappointment', gold: 10 },
  stage3:     { title: 'Sugar Rush', desc: 'Reach the Candy Factory.', reward: 'cavities', gold: 20 },
  stage4:     { title: 'Hot Tub Time', desc: 'Reach Dragon Peaks.', reward: 'singed eyebrows', gold: 30 },
  stage5:     { title: 'Space Case', desc: 'Reach Star Stream.', reward: 'an astronaut ice cream, already eaten', gold: 40 },
  treasure:   { title: 'X Marks the Spot', desc: 'Reach the treasure.', reward: 'actual treasure, weirdly', gold: 75 },
};

// Add the extra commentary (lines-more.js) to the stage and lost-block lines
for (const k in MORE.stage) LINES.stage[k].push(...MORE.stage[k]);
MORE.lost.forEach((list, i) => LINES.lost[i].push(...list));
// Commentary for the later stage themes, and the extra achievements
Object.assign(LINES.stage, STAGE_LINES.stage, NEW_LINES.stage, X_LINES.stage, Y_LINES.stage, MEGA_LINES);
LINES.dock.push(...STAGE_LINES.dock, ...NEW_LINES.dock, ...X_LINES.dock, ...Y_LINES.dock);
Object.assign(ACHIEVEMENTS, MORE_ACHIEVEMENTS);
