// 🗯️ What the supervillains say, in speech bubbles (drawVillainTalk). Each has lines for arriving, attacking, taunting, landing a
// hit, being hit and leaving. They are dealt like a shuffled deck, so nobody repeats themselves until they've said it all.
import { saver } from '../power.js';
const L = {
  doom: {
    intro: ['Welcome to MY lagoon! Admission is one boat.', 'Behold! Lord Mwahaha! Please hold your applause. No, really, clap.', 'Ah, a visitor! I so rarely get to use the good missiles.'],
    fire: ['MWAHAHA!', 'Fetch, my darlings!', 'This one has your name on it. I had it engraved.', 'Special delivery!', 'Missiles away! Mind the paintwork. Mine, not yours.', 'And now, the exciting part!', 'I press this button for fun.'],
    taunt: ['I had a speech prepared. It is forty minutes long.', 'This monocle is not even prescription.', 'My mother said I would never own a lagoon. Who is laughing now?', 'Do you know what a flying throne costs to insure?', 'Your boat offends my interior designer.', 'I was voted Most Likely To Do This.', 'Surrender now and get ten percent off your doom!', 'Is that a boat, or did a shed fall in the river?'],
    hit: ['Bullseye! Write that down, somebody!', 'Ha! That looked expensive!', 'I felt that from here. Lovely.'], ouch: ['My upholstery!', 'You scratched the throne! THE THRONE!', 'Rude! I was monologuing!'],
    leave: ['I am leaving because I WANT to!', 'We shall finish this after my nap!', 'Curses! And also goodbye!'] },
  magnet: {
    intro: ['Baron Von Magnet has arrived! Hold on to your cutlery!', 'I feel strangely drawn to your boat.', 'Good day! I will be taking anything made of iron.'],
    fire: ['ATTRACTIVE!', 'Catch this! You have no choice!', 'Opposites attract. So does this!', 'North pole, meet your bow!', 'Stick around!', 'Full power to the horseshoe!'],
    taunt: ['I have not lost a paperclip in thirty years.', 'I cannot go near a kitchen. Do not ask.', 'Your nails are loosening. I can hear them.', 'I once stole a bridge by accident.', 'My compass only ever points at me.', 'I am very hard to put down.', 'Somewhere, a fridge is missing its door. Mwah.', 'Wooden boats. The coward\'s choice.'],
    hit: ['CLANG! My favourite word!', 'Now that is what I call chemistry!', 'It stuck the landing!'], ouch: ['My poles! You have crossed my poles!', 'That dent was not there before!', 'Repulsive behaviour!'],
    leave: ['This is where we repel!', 'I must go. A tram is stuck to me.', 'The pull of home is too strong!'] },
  frost: {
    intro: ['Doctor Frostbyte will see you now. Dress warmly.', 'Lovely weather! I made it myself.', 'Did somebody order a cold front?'],
    fire: ['CHILL OUT!', 'Ice to see you!', 'Take two of these and freeze in the morning!', 'Have some hail!', 'Brrrace yourself!', 'Snow way out of this one!'],
    taunt: ['I keep my heart in the freezer. It is labelled.', 'Room temperature is for quitters.', 'I have a doctorate in being cold to people.', 'My soup has never once been warm.', 'You would look wonderful as a sculpture.', 'Every snowflake is unique. Every sinking is the same.', 'I sneeze and Tuesday gets cancelled.', 'Your anchor is already frozen. You are welcome.'],
    hit: ['A direct hit! How refreshing!', 'That will leave a frostbite!', 'Cool. Very cool.'], ouch: ['You cracked my ice! And my composure!', 'Ow! Hot! Hot! HOT!', 'My sleigh is a rental!'],
    leave: ['I am melting... out of here!', 'My work here is frozen solid.', 'The ice cream van is calling. Farewell!'] },
  venom: {
    intro: ['Welcome to my greenhouse, darling. Do mind the teeth.', 'Madame Venom, delighted. Do not touch the plants. They touch back.', 'Oh good. The babies have not eaten since breakfast.'],
    fire: ['SSSSPLASH!', 'Time to water you!', 'Open wide, darling!', 'One spritz for you!', 'Acid rain. I adore the acid rain.', 'Drink up, little boat!'],
    taunt: ['I talk to my plants. They have terrible ideas.', 'The snake is called Kevin. He is judging you.', 'You would make such charming compost.', 'I had a husband. The begonia had him first.', 'Wood is just a plant that gave up, darling.', 'My perfume dissolves spoons.', 'Such a pretty boat. Such a pity.', 'Do not fidget. It makes them hungry.'],
    hit: ['Oh, it bubbles! How festive!', 'Right in the petals!', 'Kevin liked that one.'], ouch: ['My petals! You monster!', 'You will wilt for that!', 'Kevin! Bite someone!'],
    leave: ['I must go. Somebody ate the postman.', 'Until next spring, darling!', 'Leaf me alone!'] },
  cinder: {
    intro: ['ARR! Captain Cinder, hottest captain on the river!', 'Who brought a WOODEN boat to a volcano?', 'Ahoy! I smell smoke. Oh wait, that be me.'],
    fire: ['FEEL THE HEAT!', 'Fire in the hole! And in the hat!', 'Have a hot one!', 'Lava you too!', 'Warm welcome, coming up!', 'Burn, ye soggy raft!'],
    taunt: ['Me beard has been on fire since I was six.', 'I lost me eye toasting marshmallows.', 'I cannot own a parrot. We tried.', 'Every ship I ever had burned. I miss them all.', 'The furnace is called Brenda. Say hello to Brenda.', 'Swimming? In WATER? Are ye mad?', 'I take me tea at nine hundred degrees.', 'That be fine kindling ye are floating on.'],
    hit: ['Medium rare! Beautiful!', 'Ha! She burns lovely!', 'Brenda, did ye SEE that?'], ouch: ['Ye got me hat wet!', 'That stung! And I be made of FIRE!', 'Careful! Brenda is sensitive!'],
    leave: ['I be burnt out. See ye!', 'Back to the volcano! The kettle is on!', 'This ship is on fire! As planned! Bye!'] },
  gearbolt: {
    intro: ['Professor Gearbolt! Inventor! Genius! Mildly electrocuted!', 'A test subject! And it delivered itself!', 'Stand still, please. This is for science.'],
    fire: ['IT\'S ALIVE!', 'Shocking, I know!', 'Hypothesis: this will hurt!', 'Watt do you think of THIS?', 'Throwing the big switch!', 'Current events!'],
    taunt: ['I have not slept since I invented the doorbell.', 'My hair does this by itself.', 'Results so far: hilarious.', 'I have forty gears and I have lost two. That is probably fine.', 'I built a robot butler. He quit.', 'Do not worry, I only fail forwards.', 'Your boat is structurally adorable.', 'Please sign this waiver. It is already on fire.'],
    hit: ['Eureka! Again!', 'Data! Delicious data!', 'The experiment is a success! For me!'], ouch: ['You fool! That was load-bearing!', 'Interesting! Painful, but interesting!', 'My rotor! My beautiful rotor!'],
    leave: ['I must dash. Something is beeping.', 'Back to the drawing board! I forgot to feed it!', 'Batteries low! Genius high! Goodbye!'] },
  confetti: {
    intro: ['SURPRISE! It is a party, and you are the piñata!', 'Ladies and gentlemen and boats! Count Confetti!', 'Who wants cake? Trick question. There is no cake.'],
    fire: ['SURPRISE!', 'Open your present!', 'Pop goes the river!', 'Happy un-birthday to your hull!', 'Party time!', 'Here is a little something from me!'],
    taunt: ['I count confetti for a living. Four billion so far.', 'Nobody leaves until somebody has fun!', 'The balloons are load-bearing. Please be gentle.', 'I tell jokes. My lawyer tells people to laugh.', 'Honk honk. That was a threat.', 'You are on the guest list. Under "targets".', 'I live in this box. The rent is a scream.', 'Never trust a man with this much glitter.'],
    hit: ['And the crowd goes WILD!', 'Best. Party. Ever!', 'You should see your face! And your bow!'], ouch: ['You popped Gerald! He was a good balloon!', 'That was not on the programme!', 'Boo! I am a professional!'],
    leave: ['Show is over! Tip your villain!', 'I have a wedding at four. Ta-ta!', 'Back in the box I go!'] },
  octavia: {
    intro: ['Bow before Queen Octavia. Any end of the boat will do.', 'You are trespassing in my dome, tiny driftwood.', 'Eight arms, one crown, no patience.'],
    fire: ['GRAB THEM!', 'Off with their sails!', 'A royal slap!', 'By order of the Queen!', 'Shake hands. All of them.', 'Kneel! Or sink! Either is fine!'],
    taunt: ['I sign eight decrees at once.', 'I have three hearts, and none of them like you.', 'My gloves cost a fortune.', 'I was a normal octopus. Then I tried on a hat.', 'The crabs voted for me. The crabs are not allowed to not.', 'You may address me as Your Tentacle-ness.', 'Do stop bobbing. It is common.', 'I could hug that boat to pieces.'],
    hit: ['We are amused!', 'A knighthood for that tentacle!', 'Splendid! Do scream louder.'], ouch: ['You DARE? In front of the pearls?', 'Guards! Guards! I ate the guards!', 'That was my waving arm!'],
    leave: ['The Queen has a spa appointment.', 'This audience is over!', 'We are bored. Goodbye, driftwood.'] },
  bullion: {
    intro: ['Baron Bullion! Rich, dashing, and rich!', 'Nice boat. I will take it. And the river.', 'You are floating on private property. I just bought it.'],
    fire: ['PAYDAY!', 'Keep the change!', 'Heads I win!', 'Here is my two cents! Times a thousand!', 'Allow me to make a deposit!', 'Money talks. It says DUCK!'],
    taunt: ['The pig is solid gold. So is my toothbrush.', 'I own a mountain. I have never been.', 'I pay a man to be sad for me.', 'Your whole boat costs less than my hat.', 'Time is money, and you are wasting both.', 'I tried sharing once. Dreadful.', 'His name is Sir Oinks. He has a savings account.', 'I would offer you a job, but look at you.'],
    hit: ['Cha-CHING!', 'Put that on your insurance!', 'Worth every penny!'], ouch: ['Do you know what gold polish COSTS?', 'You will hear from my lawyers! All ninety!', 'Not the pig! Never the pig!'],
    leave: ['The markets are opening. Farewell, poor person.', 'I am late for my own statue!', 'Sir Oinks is hungry. We are leaving.'] },
  shade: {
    intro: ['You were alone. Now you are not.', 'I am The Shade. You may shiver.', 'Who turned out the lights? I did. I always do.'],
    fire: ['In the dark...', 'It will find you.', 'Look behind you.', 'Hush now.', 'The shadows have a gift for you.', 'Run. It makes them happy.'],
    taunt: ['I have been standing behind you since stage one.', 'I know what you forgot to pack.', 'There is nobody in this cloak. Not even me.', 'The night has a thousand eyes. Two are mine.', 'I am afraid of nothing. And moths.', 'I practised that laugh all week.', 'Your shadow says hello. It works for me now.', 'It is very hard to find a night light out here.'],
    hit: ['Did you feel that? Good.', 'The dark sends its regards.', 'Now you know how the candle felt.'], ouch: ['Ah! Bright! Too bright!', 'You hit me? But I am mostly fog!', 'That tickled. In a haunting way.'],
    leave: ['I was never here.', 'Sleep well. Or don\'t.', 'It is almost sunrise. Awkward. Bye.'] },
  filament: {
    intro: ['Maestro Filament! Artist! Visionary! Slightly melted!', 'Ah, a boat! I was just printing one. Smaller. Angrier.', 'Welcome to my gallery! Everything must go. AT YOU.'],
    fire: ['Fresh off the bed!', 'Mind out, it is still warm!', 'My finest work! CATCH!', 'Three hours to print, one second to throw!', 'Limited edition! One per boat!', 'Zero supports! Zero mercy!', 'Special delivery, some assembly NOT required!'],
    taunt: ['I printed this moustache myself.', 'My hair is ninety percent infill.', 'It said four minutes left. That was yesterday.', 'I do not make mistakes. I make spaghetti.', 'Your boat has terrible layer lines.', 'I levelled the bed this morning. I feel INVINCIBLE.', 'I once printed a printer. It is my nephew now.', 'You were built? By HAND? How rustic.', 'First layer looks good. The first layer always looks good.', 'I am out of orange. Somebody will pay for that.'],
    hit: ['Perfect adhesion!', 'It sticks! At last, something sticks!', 'Magnifique! Print it again!'], ouch: ['You have ruined the first layer!', 'My nozzle! It is CLOGGED!', 'Eleven hours of printing, GONE!'],
    leave: ['I must go. It is stringing again.', 'Print failed! I shall return at a higher temperature!', 'Paused! Not cancelled! PAUSED!'] },
  sweet: {
    intro: ['Doctor Sweettooth! And how are WE today? Sticky?', 'Say aaah! No, louder. Scream it.', 'You are overdue for a check-up, my little gumdrop.'],
    fire: ['SWEET DREAMS!', 'Open wide!', 'Sugar rush!', 'This will only hurt a lot!', 'A spoonful of doom!', 'Candy is dandy! This is not!'],
    taunt: ['I have a degree in dentistry. And in fudge.', 'I haven\'t blinked since the last batch.', 'Flossing is for cowards.', 'Everything here is edible. Even the fine print.', 'Your boat has cavities. I can see them.', 'I run on frosting and spite.', 'The cherry is real. The smile is not.', 'Nine out of ten dentists ran away.'],
    hit: ['Ooh, that hit a nerve!', 'Crunchy on the outside!', 'Sticker for you! You were very brave!'], ouch: ['My frosting! That took all morning!', 'No sweets for YOU!', 'Ow! Right in the sponge!'],
    leave: ['The sugar is wearing off... zzz...', 'Next patient, please!', 'Brush twice a day! Mwahaha! Goodbye!'] },
};
const decks = {};
function deal(id, kind) { const key = id + kind, all = L[id][kind]; let d = decks[key]; if (!d || !d.left.length) { const left = [...all].sort(() => Math.random() - 0.5); if (d && left.length > 1 && left[left.length - 1] === d.last) left.unshift(left.pop()); d = decks[key] = { left, last: '' }; } return (d.last = d.left.pop()); }
export const linesOf = id => L[id];
// kind: intro, fire, taunt, hit, ouch or leave. Big moments talk over whatever was being said; the rest wait their turn.
const URGENT = { intro: 1, ouch: 1, leave: 1 };
export function villainSay(v, kind) {
  const id = v.skin || 'doom'; if (!L[id] || (v.say && !URGENT[kind] && !(kind === 'hit' && v.say.kind === 'fire')) || (v.say?.kind === kind && URGENT[kind])) return;
  if (kind === 'hit') { if ((v.t || 0) < (v.gloat || 0)) return; v.gloat = (v.t || 0) + 7; }
  const text = deal(id, kind); v.say = { text, kind, t: 0, life: Math.min(4.4, 1.5 + text.length * 0.046) }; v.quiet = 3.2 + Math.random() * 3;
}
export function updateTalk(v, dt) { if (v.say) { v.say.t += dt; if (v.say.t > v.say.life) v.say = null; } else v.quiet = (v.quiet ?? 3) - dt; }
// how wide open the mouth is right now (0 = shut): it moves while the words are still coming out
export const mouth = (v, t) => (v.say && v.say.t < v.say.life * 0.72 ? 0.25 + 0.6 * Math.abs(Math.sin(t * 9) * Math.sin(t * 5.3 + 1)) : 0);

// The bubble, in the villain's colours, kept inside the picture. box: { x0, y0, x1, y1 } = what's on screen (and free of buttons)
export function drawVillainTalk(g, v, head, C, box) {
  const s = v.say; if (!s) return; const inn = saver() ? 1 : Math.min(1, s.t / 0.16), out = Math.min(1, (s.life - s.t) / 0.25), pop = inn < 1 ? 0.6 + inn * 0.5 : 1 + Math.max(0, 0.26 - s.t) * 0.3; if (out <= 0) return;
  const loud = s.kind === 'fire' || s.kind === 'ouch', F = 19; g.save(); g.font = `${F}px "Lilita One", sans-serif`;
  if (!s.rows) { s.rows = ['']; for (const w of s.text.split(' ')) { const r = s.rows[s.rows.length - 1], n = r ? r + ' ' + w : w; if (r && g.measureText(n).width > 250) s.rows.push(w); else s.rows[s.rows.length - 1] = n; } s.w = Math.max(...s.rows.map(r => g.measureText(r).width)) + 30; }
  const w = s.w, h = s.rows.length * (F + 3) + 18; let x = Math.max(box.x0 + w / 2, Math.min(box.x1 - w / 2, head[0])), y = head[1] - h - 20, under = false, beside = false;
  if (y < box.y0) { if (head[0] + 96 + w < box.x1) { beside = true; x = head[0] + 96 + w / 2; y = Math.max(box.y0, head[1] + 34 - h / 2); } else { y = head[2] + 20; under = true; } } // no room above: next to their head, or below the machine
  const tipX = Math.max(x - w / 2 + 26, Math.min(x + w / 2 - 26, head[0])), base = under ? y : y + h, tip = beside ? y + h / 2 + 6 : under ? y - 16 : y + h + 16, tx = beside ? x - w / 2 - 22 : tipX; g.globalAlpha = out; g.translate(tx, tip); g.scale(pop, pop); g.translate(-tx, -tip); g.lineJoin = 'round';
  const shape = () => { g.beginPath(); if (loud) { const n = 22; for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * Math.PI * 2 - Math.PI / 2, k = i % 2 ? 1.0 : 1.1 + 0.05 * Math.sin(i * 2.7), c = Math.cos(a), q = Math.sin(a), p = 0.42; g.lineTo(x + Math.sign(c) * Math.abs(c) ** p * w / 2 * k, y + h / 2 + Math.sign(q) * Math.abs(q) ** p * h / 2 * (i % 2 ? 1 : 1.18)); } g.closePath(); } else g.roundRect(x - w / 2, y, w, h, 15); };
  const tail = () => { g.beginPath(); if (beside) { g.moveTo(x - w / 2 + 4, y + h / 2 - 9); g.lineTo(x - w / 2 + 4, y + h / 2 + 9); g.lineTo(tx, tip); g.closePath(); return; } g.moveTo(tipX - 9, base + (under ? 3 : -3)); g.lineTo(tipX + 11, base + (under ? 3 : -3)); g.lineTo(tipX - 3, tip); g.closePath(); };
  g.fillStyle = 'rgba(0,10,25,.35)'; g.save(); g.translate(3, 4); shape(); g.fill(); g.restore(); g.strokeStyle = C.ink; g.lineWidth = 7; shape(); g.stroke(); tail(); g.stroke(); g.strokeStyle = C.trim; g.lineWidth = 3.4; shape(); g.stroke(); tail(); g.stroke(); g.fillStyle = C.paper; tail(); g.fill(); shape(); g.fill();
  g.fillStyle = C.text; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; s.rows.forEach((r, i) => g.fillText(r, x, y + 9 + F * 0.86 + i * (F + 3))); g.restore();
}
