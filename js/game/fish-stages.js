// 🎣 The Fishing River's own 10 stages (settings only: no imports, so config.js can load it through mega-themes.js).
// They're only ever used by the Fishing River (fishing: true keeps them out of every random, hard and daily pool).
// The usual theme keys work (rocks, floaters, mosasaurs + monsterSkin, strikes, jets, eddies, wind, lilies, tosser...). Fishing keys:
//   fdeco       which floating things sit out on the water (fishrun.js): buoy, trap, cork, lobster, lily, lantern, crate, icefloe
//   fishBoost   multiplies how often a fish turns up here, e.g. { trout: 2 }
//   cold / sea  lets Salmon (cold) or Swordfish (sea) swim here
//   koiX        multiplies the Golden Koi chance here
const T = (name, rockStyle, decor, decor2, colors, hz = {}) => ({ name, rockStyle, decor, decor2, fishing: true, ...colors, ...hz });
const C = (land, bank, water, deep, tree) => ({ land, bank, water, deep, tree });

export const FISH_STAGES = {
  troutcreek:  T('Trout Creek', 'river', 'fishcamp', '#c8603a', C('#5a8a4a', '#c8b88a', '#3a98b8', '#2a80a0', '#2f6a3a'),
    { rocks: 0.09, floaters: 0.06, cold: true, fishBoost: { trout: 2 }, fdeco: ['cork', 'trap', 'lily'] }),
  mangrove:    T('Mangrove Bay', 'jungle', 'mangrove', '#7a5a3a', C('#4a6a3a', '#8a7a52', '#3a8a7a', '#2a7262', '#3f7a3a'),
    { rocks: 0.07, floaters: 0.05, mosasaurs: 0.006, monsterSkin: 'croc', fishBoost: { catfish: 2 }, fdeco: ['trap', 'cork'] }),
  lobsterharbor: T('Lobster Harbor', 'pirate', 'lobstershack', '#e8323c', C('#8a9a8a', '#d8d0c0', '#2a7aa8', '#1f6290', '#e8323c'),
    { rocks: 0.08, tosserCount: 2, tosser: 'crabber', sea: true, fdeco: ['lobster', 'lobster', 'buoy'] }),
  trawlerbanks: T('Stormy Trawler Banks', 'storm', 'lighthouse', '#ffe27a', C('#3a4a4a', '#5a6a6a', '#2a4a5a', '#1f3a48', '#e8e8e0'),
    { hard: true, wrecks: 'boats that can\'t hold their line', rocks: 0.09, strikes: 'bolt', wind: true, eddies: 0.06, eddy: 460, jets: 0.1, sea: true, fdeco: ['buoy', 'cork'] }),
  bayoubackwater: T('Bayou Backwater', 'haunted', 'cypress', '#7a8a5a', C('#3a4a2a', '#5a5a3a', '#3a5a4a', '#2a4a3a', '#5a7a4a'),
    { rocks: 0.07, mosasaurs: 0.01, monsterSkin: 'croc', floaters: 0.05, lilies: 0.04, fishBoost: { catfish: 2 }, fdeco: ['lily', 'trap'] }),
  koigarden:   T('Koi Garden', 'river', 'pagoda', '#e8323c', C('#6a9a5a', '#d8c8a0', '#4aa8b0', '#3a909a', '#ff9ac8'),
    { rocks: 0.04, chill: true, lilies: 0.07, koiX: 3, fdeco: ['lantern', 'lily', 'lantern'] }),
  salmonrun:   T('Salmon Run', 'river', 'salmonbank', '#2f5a3a', C('#5a6a4a', '#8a8a7a', '#3a88a8', '#2a7090', '#4a8a5a'),
    { hard: true, wrecks: 'the front of your boat', rocks: 0.1, half: 360, bend: 1.3, jets: 0.2, jet: 600, tosserCount: 3, tosser: 'bear', cold: true, fishBoost: { salmon: 3 }, fdeco: ['cork'] }),
  oldwharf:    T('Old Wharf', 'pirate', 'wharf', '#8a6a4a', C('#6a6a6a', '#9a8a70', '#2a6a8a', '#1f5470', '#8a6a4a'),
    { rocks: 0.07, floaters: 0.06, tosserCount: 2, tosser: 'docker', sea: true, fdeco: ['crate', 'cork', 'crate'] }),
  frozenfjord: T('Frozen Fjord', 'arctic', 'icehut', '#e8323c', C('#dfe8f2', '#f6fafc', '#2a5a8a', '#1f4670', '#8ac8e8'),
    { rocks: 0.08, throwers: 0.025, throwerKind: 'penguin', cold: true, fdeco: ['icefloe', 'icefloe', 'cork'] }),
  corallagoon: T('Coral Lagoon', 'reef', 'coral', '#ff7aa8', C('#f6e0b8', '#fff2d0', '#1ab8d0', '#109ab8', '#ff7aa8'),
    { rocks: 0.08, mosasaurs: 0.006, monsterSkin: 'shark', lilies: 0.04, lilySkin: 'bubble', sea: true, fishBoost: { swordfish: 1.6 }, fdeco: ['trap', 'buoy'] }),
};
// the course, in order (stages 4 and 7 are HARD; bosses at 5 and 10 as usual)
export const FISH_STAGE_ORDER = ['troutcreek', 'mangrove', 'lobsterharbor', 'trawlerbanks', 'bayoubackwater', 'koigarden', 'salmonrun', 'oldwharf', 'frozenfjord', 'corallagoon'];

// what the System AI says as each stage starts
export const FISH_STAGE_LINES = {
  troutcreek: ["Trout Creek! A gentle start. The trout are plentiful and the rocks are, sadly, also plentiful.", "Welcome to Trout Creek, Adventurer. Cast off. Literally. You are the bait."],
  mangrove: ["Mangrove Bay. The roots are tangled, the water is murky and something with teeth just blinked.", "Catfish love the mangroves. So do crocodiles. Nobody asked the catfish how they feel about that."],
  lobsterharbor: ["Lobster Harbor! Mind the lobster buoys. And the crabbers. They throw what they catch.", "Welcome to the harbor. The locals are friendly. The crabs they're throwing at you are not."],
  trawlerbanks: ["HARD STAGE: Stormy Trawler Banks. Lightning, gusts and whirlpools. The lighthouse can't save you.", "The trawlers stayed in port today. Smart trawlers. You, on the other hand..."],
  bayoubackwater: ["Bayou Backwater. Slow water, big catfish, bigger gators.", "Welcome to the backwater, Adventurer. Things here bite. Mostly the fish. Mostly."],
  koigarden: ["The Koi Garden. Calm water, paper lanterns, and Golden Koi turn up three times as often. Breathe.", "Ahh, the Koi Garden. Peaceful. Serene. Fish shaped like money."],
  salmonrun: ["HARD STAGE: Salmon Run! Rapids, rocks and grizzly bears flinging salmon. Salmon everywhere. Including at you.", "The salmon swim upstream. You sail downstream. The bears throw in both directions."],
  oldwharf: ["The Old Wharf. Rotten pilings, floating crates and dockworkers with excellent aim.", "Welcome to the wharf, Adventurer. Everything here is for sale. Except your dignity. That's free."],
  frozenfjord: ["Frozen Fjord. Ice floes, ice huts and penguins who never miss. Salmon love the cold.", "Brrr. The ice fishers have been out here for days. They look at your boat with envy. And pity."],
  corallagoon: ["Coral Lagoon! Crystal water, bright coral, swordfish in the deep. And sharks. There are always sharks.", "The final stretch, Adventurer. Bring home a full hold."],
};
