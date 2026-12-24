// ⚓ Written tunes for the shanty stages (music.js plays them). Traditional ones are centuries old and free for anyone to use.
// Notes are written like folk sheet music: C D E F G A B then c d e f g a b an octave up, a ' lifts one more octave and a ,
// drops one; a number is the length in steps; z is a rest. Bars are split by |. sharps / flats give the key.
const T = (steps, bpm, sharps, flats, parts, band) => ({ steps, bpm, parts: parts.map(([tune, chords]) => ({ notes: read(tune, steps, sharps, flats), chords: chords.split(' ') })), band });
const BASE = { C: 60, D: 62, E: 64, F: 65, G: 67, A: 69, B: 71 };
function read(tune, steps, sharps, flats) { // -> for every bar: [step, length, MIDI note] ...
  return tune.split('|').map((bar, b) => {
    const out = []; let at = 0;
    for (const [, acc, n, oct, len] of bar.matchAll(/([\^_]?)([A-Ga-gz])([',]*)(\d*)/g)) {
      const L = +len || 1; if (n !== 'z') { const N = n.toUpperCase(); let m = BASE[N] + (n === N ? 0 : 12); for (const o of oct) m += o === "'" ? 12 : -12; if (acc === '^' || (!acc && sharps.includes(N))) m++; if (acc === '_' || (!acc && flats.includes(N))) m--; out.push([at, L, m]); }
      at += L;
    }
    if (at !== steps) console.warn('tune: bar', b + 1, 'has', at, 'steps, not', steps, bar);
    return out;
  });
}
// band: which instruments lead on each time through, and the groove
export const SONGS = {
  // Drunken Sailor (traditional): stomping and rowdy, the whole crew by the end
  drunken: T(8, 126, '', '', [
    ['A2AA A2AA|A2D2 F2A2|G2GG G2GG|G2C2 E2G2|A2AA A2AA|A2B2 c2d2|c2A2 G2E2|D4 D4', 'Dm Dm C C Dm Dm C Dm'],
    ['A4 A3A|A2D2 F2A2|G4 G3G|G2C2 E2G2|A4 A3A|A2B2 c2d2|c2A2 G2E2|D4 D4', 'Dm Dm C C Dm Dm C Dm']], { groove: 'stomp', order: ['fiddle', 'fiddle+harmonica', 'harmonica+fiddle8', 'all'] }),
  // Swallowtail Jig (traditional): quick, dancing 6/8 for a storm of fiddles
  swallow: T(6, 122, 'FC', '', [
    ['G2E B2E|G2E BAG|F2D A2D|d2c dAG|G2E B2E|G2E B2c|dcd AGF|G2E E3', 'Em Em D D Em Em D Em'],
    ['Bcd e2f|e2f edB|Bcd e2f|edB d3|Bcd e2f|e2f edB|dcd AGF|G2E E3', 'Em Em Em D Em Em D Em']], { groove: 'jig', order: ['fiddle', 'fiddle+recorder', 'fiddle+harmonica', 'all'] }),
  // Drowsy Maggie (traditional): a flat-out reel
  maggie: T(8, 208, 'FC', '', [
    ['E2BE dEBE|E2BE AFDF|E2BE dEBE|BABc dAFD|E2BE dEBE|E2BE AFDF|E2BE dEBE|BABc dAFD', 'Em D Em D Em D Em D'],
    ['d2fd c2ec|defg afge|d2fd c2ec|BABc dAFA|d2fd c2ec|defg afge|d2fd c2ec|BABc dAFD', 'D A D A D A D Bm']], { groove: 'reel', order: ['fiddle', 'fiddle', 'fiddle+harmonica', 'all'] }),
  // Storm the Deck (made for this game): a dark, charging 6/8 with cellos, horns and war drums
  storm: T(6, 128, '', 'B', [
    ['D2F A2A|B2A G3|E2G c2c|A2G F3|D2F A2A|d2c B2G|A2G F2E|D3 D3', 'Dm Gm C F Dm Gm Am Dm'],
    ['d3 d2c|B2A G2B|c3 c2B|A2G F2A|B3 B2A|G2F E2G|A2G F2E|D3 D3', 'Dm Gm C F Gm C Am Dm']], { groove: 'charge', order: ['fiddle', 'fiddle+horn', 'horn+fiddle8', 'all'] }),
  // Longship (made for this game): a Viking war march. Horns over cellos, big drums, one long low note underneath
  longship: T(8, 108, '', 'B', [
    ['D3D D2F2|A6 G2|F3F E2C2|D8|D3D F2A2|c4 B2A2|G2F2 E2C2|D8', 'Dm Dm F Dm Dm F C Dm'],
    ['d3d d2c2|A6 F2|B3B B2A2|G8|A3A A2G2|F4 D4|E2F2 E2C2|D4 D2DD', 'Dm Dm Bb Gm F Dm C Dm']], { groove: 'war', drone: 'D', order: ['horn', 'horn+cello', 'warhorn+fiddle', 'all'], all: ['warhorn', 'cello', 'fiddle8', 'fiddle'], solo: 'horn' }),
  // The Irish Washerwoman (traditional): the silliest, bounciest jig there is
  washer: T(6, 126, 'F', '', [
    ['BGG DGG|BGB dcB|cAA EAA|cAc edc|BGG DGG|BGB dcB|cBc Adc|BGG G3', 'G G Am Am G G D G'],
    ['gdg gdg|gdg bag|fdf fdf|fdf agf|egg dgg|cgg Bgg|cBc Adc|BGG G3', 'G G D D C G D G']], { groove: 'romp', order: ['fiddle', 'recorder+glock', 'fiddle+harmonica', 'all'], all: ['fiddle', 'harmonica', 'glock'] }),
  // Fair Winds (made for this game): the gentle one. Harp and whistle, rocking like a boat at anchor
  fair: T(6, 80, 'F', '', [
    ['G2A B2d|c2B A3|B2G E2G|D6|G2A B2d|e2d B2G|c2A F2A|G6', 'G Am Em G G C D G'],
    ['d2e d2B|c2d e3|d2B G2B|A6|B2c d2g|e2d B2G|c2A F2D|G6', 'G C G D G C D G']], { groove: 'lilt', vol: 1.5, order: ['recorder', 'recorder+harp', 'harmonica+harp', 'all'], all: ['recorder', 'harp', 'harmonica'], solo: 'harp' }),
  // Dead Men Row (made for this game): the ghost ship's jig, with a hollow whistle and a bell
  ghost: T(6, 104, 'F', '', [
    ['E2G B2A|G2E ^D3|E2G B2c|B6|c2B A2G|F2A G2E|^D2E F2A|G2E E3', 'Em B Em Em Am D B Em'],
    ['e2^d e2g|f2e ^d3|e2c A2c|B2G E3|A2c e2c|B2G F2G|A2G F2^D|E6', 'Em B Am Em Am Em B Em']], { groove: 'creep', vol: 1.2, drone: 'E', order: ['ocarina', 'ocarina+cello', 'fiddle+ocarina', 'all'], all: ['fiddle', 'ocarina', 'chime'], solo: 'ocarina' }),
  // Caravan at Sea (made for this game): a desert tune in a scale full of spice, over hand drums
  caravan: T(8, 118, 'F', 'BE', [
    ['A2BA G2A2|F2GF E2D2|D2EF G2A2|B2A2 A4|A2BA G2A2|c2BA G2F2|G2FE F2E2|D4 D4', 'D D D D D Cm Eb D'],
    ['d2d2 c2B2|A2BA G2F2|B2B2 A2G2|F2GF E2D2|d2ed c2B2|A2Bc B2A2|G2AG F2E2|D4 D4', 'Gm D Gm D Gm D Eb D']], { groove: 'souk', order: ['recorder', 'recorder+fiddle', 'fiddle+ocarina', 'all'], all: ['fiddle', 'fiddle8', 'recorder'], solo: 'recorder' }),
  // Heave and Haul (made for this game): a bright, bouncing hornpipe
  heave: T(8, 192, 'F', '', [
    ['G2BG d2BG|c2BA G2F2|E2GE A2GE|D2EF G2D2|G2BG d2BG|c2BA G2e2|d2BG A2F2|G4 G4', 'G C C D G C D G'],
    ['e2e2 e2dc|d2B2 G4|c2c2 c2BA|B2G2 D4|e2e2 e2dc|d2g2 B2G2|c2BA d2F2|G4 G4', 'C G C G C G D G']], { groove: 'hornpipe', order: ['harmonica', 'harmonica+fiddle', 'fiddle+recorder', 'all'] }),
};
// Chord name -> root note and its three notes, as pitch classes
const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
export const chordOf = c => { const r = PC[c[0]] + (c[1] === 'b' ? -1 : 0), minor = c.endsWith('m'); return { root: r, third: r + (minor ? 3 : 4), fifth: r + 7 }; };
// Grooves, step by step. sub: how many steps to a beat when the beat is split finely. bass: 1 root, 5 fifth. strum: loudness 0-9. The rest are drum hits, loudness 0-9.
export const GROOVES = {
  stomp:    { sub: 4, bass: '1...5...', strum: '..6...73', chug: '', stomp: '9...9...', claps: '....8...', bodhm: '..4.3.44', tamb: '..5...5.', spoon: '' },
  jig:      { bass: '1..5..', strum: '..5.36', chug: '', stomp: '7.....', bodh: '7..6..', bodhm: '.34.34', claps: '', tamb: '...4..', spoon: '' },
  reel:     { bass: '1.5.1.5.', strum: '..6...6.', chug: '', stomp: '7...7...', bodh: '6...5...', bodhm: '.3434.34', claps: '..5...5.', tamb: '..3...3.', spoon: '' },
  charge:   { bass: '1..1.1', strum: '..4..5', chug: '844644', stomp: '9..7.6', bodh: '6..6..', bodhm: '.3..34', claps: '', tamb: '', timp: '8.....' },
  hornpipe: { bass: '1...5...', strum: '..7...7.', chug: '', stomp: '8...7...', claps: '..7...7.', bodhm: '...3.3.3', tamb: '', spoon: '4.334.33' },
  war:      { sub: 4, bass: '1...1.5.', strum: '........', chug: '8.448.48', stomp: '9...9...', bodh: '7..57.57', timp: '9.......', claps: '....9...', big: 1 },
  romp:     { bass: '1..5..', strum: '..5.36', stomp: '7..5..', claps: '...8..', bodhm: '.34.34', tamb: '..4..4', spoon: '4.44.4' },
  lilt:     { bass: '1.....', strum: '......', arp: '135858', shaker: '3..2..' },
  creep:    { bass: '1..5..', strum: '..3..4', chug: '6..3..', bodh: '5....3', bodhm: '...2..', bell: '6.....' },
  souk:     { sub: 4, bass: '1..1.5..', strum: '..4..4..', darb: '9.4.7.44', conga: '...5..5.', tamb: '..5...53', claps: '......6.' },
};

/* ---------- which songs play where ---------- */
// Each stage gets the songs that suit it best. With more than one they take turns, never the same one twice running.
// A stage's own line comes first, then what kind of stage it is, then its scenery (rockStyle).
const FIRE = ['longship'], JOLLY = ['washer', 'heave'], EERIE = ['ghost'], SOUK = ['caravan'], ROWDY = ['drunken', 'maggie'], RACE = ['maggie', 'swallow'], STORMY = ['storm', 'maggie'], SAIL = ['heave', 'swallow', 'drunken'];
const STAGE = {
  dock: ['fair', 'heave'], river: SAIL,
  // Vikings, dragons, magma and lava that live among other scenery
  aurora: FIRE, frostfire: FIRE, dragonkeep: FIRE, meteor: FIRE,
  comet: EERIE, bison: ROWDY, zebracross: SOUK, tundra: ['longship', 'swallow'], megastampede: ['drunken', 'storm'], anvilalley: ['drunken', 'storm'], phoenixpeak: FIRE,
  witchwood: EERIE, admirallair: EERIE, krakenlair: ['storm', 'ghost'], krakengauntlet: ['storm', 'ghost'], carnival: JOLLY, chaos: STORMY, stuntriver: RACE, salmonleap: ['swallow', 'heave'], sawmill: ROWDY, prisonbreak: ['ghost', 'storm'], spyharbor: ['ghost', 'maggie'],
  lighthouse: ['ghost', 'drunken'], minemarina: ['ghost', 'storm'], mirrormoat: ['ghost', 'swallow'], clocktower: ['ghost', 'storm'], samurai: ['caravan', 'storm'], firecracker: ['caravan', 'maggie'], motocross: RACE, mimiclair: ['washer', 'drunken'], crablair: ['maggie', 'storm'], robodamlair: STORMY,
  slipper: ['swallow', 'heave'], enchantedlake: ['swallow', 'heave'], prismpath: ['swallow', 'heave'], gemminers: ROWDY, pumpkin: ['ghost', 'washer'], skyisles: ['swallow', 'heave'], olympusfalls: ['swallow', 'storm'], griffingorge: ['swallow', 'storm'], rockslide: ROWDY, fleecebay: ['heave', 'swallow'], eelestuary: ['maggie', 'ghost'], sluicecity: ROWDY,
};
const SCENERY = {
  viking: FIRE, dragon: FIRE, volcano: FIRE, pirate: ['drunken', 'swallow', 'heave'], storm: STORMY, kraken: ['storm', 'ghost'],
  haunted: EERIE, cave: EERIE, space: EERIE, alien: ['ghost', 'maggie'], sewer: ['ghost', 'drunken'], mushroom: ['ghost', 'washer'],
  desert: SOUK, nile: SOUK, ninja: SOUK, jungle: SOUK, prehistoric: ['caravan', 'drunken'], statue: SOUK,
  candy: JOLLY, toybox: JOLLY, honey: JOLLY, cats: JOLLY, christmas: JOLLY, football: ['drunken', 'washer'], chess: JOLLY, dice: JOLLY, domino: JOLLY, checker: JOLLY, card: JOLLY, marble: JOLLY, puzzle: JOLLY, tile: JOLLY, pebble: JOLLY, cell: JOLLY, diatom: JOLLY, pin: JOLLY, puck: RACE,
  scifi: STORMY, neon: RACE, digital: RACE, clockwork: ['maggie', 'drunken'], modern: ROWDY, car: RACE, villain: ['storm', 'ghost'], goldrush: ['drunken', 'maggie', 'washer'],
  castle: ['storm', 'drunken'], castlewall: ['storm', 'drunken'], medieval: ['swallow', 'drunken'], waterfall: ['swallow', 'storm'], arctic: ['swallow', 'heave'], reef: ['heave', 'swallow'], river: SAIL,
};
export function songsFor(key, th = {}) {
  if (th.chill) return ['fair'];
  if (th.treasure) return ['heave', 'washer'];
  if (STAGE[key]) return STAGE[key];
  const look = SCENERY[key] || SCENERY[th.rockStyle] || SAIL;
  if (look === FIRE || look === EERIE || look === SOUK) return look;
  return th.hard ? STORMY : look; // hard stages charge along
}
