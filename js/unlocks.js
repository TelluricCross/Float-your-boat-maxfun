// 🔓 New games start small: just Build, the River and the Shop. Everything else opens one thing at a time, after a run, as
// you beat stages (or simply keep sailing, so nobody stays stuck). Games from before 10.4 have everything open.
// save.slow: this game opens things up; save.opened: how many of STEPS are open so far.
import { save, persist } from './save.js';
import { SLOTS } from './config.js';

export const STEPS = [ // stages: stages beaten in one run; runs: ...or this many runs sailed
  { id: 'fun',     icon: '★',  name: 'the Daily tab',      stages: 1, runs: 1,  go: 'fun',    what: 'Quests, a login streak and looks for your boat.' },
  { id: 'harbor',  icon: '🎣', name: 'the Deep Sea Diner', stages: 2, runs: 3,  go: 'diner',  what: 'Dive under your own boat, catch weird fish and fill orders for pearls, which buy block packs. It\'s in the 🎣 Fishing tab.' },
  { id: 'pets',    icon: '🐾', name: 'Pets',               stages: 3, runs: 5,  go: 'pets',   what: 'A friend that swims along and does tricks. Find them on the Build tab, and more in the Shop.' },
  { id: 'log',     icon: '🏆', name: 'the Captain\'s Log',  stages: 4, runs: 7,  go: 'ach',    what: 'Silly achievements that pay gold, and leaderboards.' },
  { id: 'daily',   icon: '🌊', name: 'the Daily River',    stages: 5, runs: 9,  go: 'launch', what: 'The same river for everyone, new every day. Find it on the Launch tab.' },
  { id: 'synth',   icon: '⚗️', name: 'the Synthesizer',    stages: 6, runs: 12, go: 'synth',  what: 'Mix two blocks into a brand-new one. It\'s on the Build tab.' },
  { id: 'map',     icon: '🗺️', name: 'the World map',      stages: 7, runs: 15, go: 'map',    what: '12 regions to beat, each with its own boss.' },
  { id: 'event',   icon: '📅', name: 'weekly events',      stages: 8, runs: 18, go: 'launch', what: 'A new twist every Monday, with special prizes.' },
  { id: 'endless', icon: '♾',  name: 'the Endless River and Build-as-You-Go', stages: 9, runs: 22, go: 'launch', what: 'Two rivers that never end. Find them under More ways to sail.' },
];
const SCREEN = { fun: 'fun', diner: 'harbor', fishing: 'harbor', pets: 'pets', ach: 'log', ranks: 'log', synth: 'synth', map: 'map' };
export const beaten = () => (save.treasures ? 10 : SLOTS.filter((s, i) => i && save.best >= s.start).length);
export const sailed = () => save.stats?.runs || 0;
export const isOpen = id => { const i = STEPS.findIndex(s => s.id === id); return !save.slow || i < 0 || (save.opened || 0) > i; };
export const screenOpen = name => !SCREEN[name] || isOpen(SCREEN[name]);
export const nextStep = () => (save.slow ? STEPS[save.opened || 0] || null : null);
export const stepReady = (s = nextStep()) => !!s && (beaten() >= s.stages || sailed() >= s.runs);
export function openNext() { const s = nextStep(); if (!stepReady(s)) return null; save.opened = (save.opened || 0) + 1; persist(); return s; }
