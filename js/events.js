// 📅 The weekly event: one twist a week, the same for everyone, changing every Monday. Sail it from the Launch tab.
// Every stage you clear in it counts towards three prizes; the last is a cosmetic you can only get from that event.
// (When an event comes round again and you already have its cosmetic, the last prize is gold instead.)
import { save, persist } from './save.js';
import { meta, saveMeta, COSMETICS } from './meta.js';
import { wheelCons } from './consumables.js';

export const EVENTS = [
  { id: 'ducks', icon: '🦆', name: 'Duck Parade', col: '#ffd23a', kind: 'flag', prize: 'duckf', text: 'Rubber ducks on every stage. Sail close to one and it quacks up coins.' },
  { id: 'bosses', icon: '👹', name: 'Boss Rush', col: '#ff5a4a', kind: 'flag', prize: 'skullf', text: 'Five bosses instead of two: stages 3, 5, 7, 9 and 10. Every one pays its bonus and counts for its trophy.' },
  { id: 'gold', icon: '💰', name: 'Gold Rush', col: '#ffb52a', kind: 'trail', prize: 'gemw', text: 'The river is stuffed with coins: almost twice as many as usual.' },
  { id: 'pets', icon: '🐾', name: 'Pet Party', col: '#ff8ac8', kind: 'trail', prize: 'pawsw', text: 'Your pet does its trick twice as often and learns twice as fast.' },
  { id: 'combo', icon: '🔥', name: 'Combo Fever', col: '#ff7a2a', kind: 'paint', prize: 'disco', text: 'Every coin and smash counts double for your combo.' },
  { id: 'gnomes', icon: '🍄', name: 'Gnome Invasion', col: '#7ad85a', kind: 'trail', prize: 'hatsw', text: 'Gnomes in floaties on every stage. They tip well if you sail close.' },
];
const DAY = 864e5, dayNo = d => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY); // (your own calendar, like the daily quests)
export const weekNo = (d = new Date()) => Math.floor((dayNo(d) + 3) / 7); // (day 0 was a Thursday: weeks start on Monday)
export const eventNow = (d = new Date()) => EVENTS[weekNo(d) % EVENTS.length];
export const eventNext = () => EVENTS[(weekNo() + 1) % EVENTS.length];
export const eventDaysLeft = (d = new Date()) => 7 - (dayNo(d) + 3) % 7;
export const TIERS = [{ need: 5, gold: 1500, text: '1,500 gold' }, { need: 12, cons: true, text: 'a 🎒 one-run boost' }, { need: 25, cos: true }];
const fresh = () => { const w = weekNo(); if (meta.event.week !== w) { meta.event = { week: w, stages: 0, got: 0 }; saveMeta(); } return meta.event; };
export const eventState = () => ({ ...fresh() });
export const eventPrizeName = E => COSMETICS[E.kind][E.prize].name;
// a stage cleared in an event run. Prizes are handed over on the spot; returns what they were, for a toast
export function eventStage(id) {
  const E = eventNow(), S = fresh(); if (E.id !== id) return null; S.stages++; let won = null; const T = TIERS[S.got]; // (a run that was still going when the week changed no longer counts)
  if (T && S.stages >= T.need) { S.got++; if (T.gold) { save.coins += T.gold; won = T.text; } else if (T.cons) { const c = wheelCons(); won = `${c.icon} ${c.name}`; } else if (meta.cos.owned.includes(E.prize)) { save.coins += 8000; won = '8,000 gold'; } else { meta.cos.owned.push(E.prize); won = eventPrizeName(E) + ' (★ Daily → Boat style)'; } persist(); }
  saveMeta(); return won;
}
// the twist on the river itself: a course for this event
export function eventCourse(C, id) {
  return C.map((st, i) => { const o = { ...st }; if (id === 'ducks') o.duckCount = Math.max(o.duckCount || 0, i ? 9 : 6); if (id === 'gnomes') { o.gnomeTubeCount = Math.max(o.gnomeTubeCount || 0, i ? 7 : 5); o.gnomeTanCount = Math.max(o.gnomeTanCount || 0, 3); } if (id === 'gold') o.coins = Math.min(0.24, Math.max(0.05, o.coins ?? 0.07) * 1.8); return o; });
}
export const RUSH = [2, 4, 6, 8, 9]; // Boss Rush: the stages (from 0) with a boss
