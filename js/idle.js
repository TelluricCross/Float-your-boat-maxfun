// ⛵ The idle boat: earns gold while you're away (real time, even with the game closed), up to a cap, until you
// collect it on the Build tab. Each hour it earns 10% of your best Regular or Daily River payout (the gold paid at the
// end of the run; Endless, Build-as-You-Go and Fishing don't count), so it grows as you go farther and play harder
// River+ levels. Until you've finished a run since it arrived, it goes by your best distance instead.
// It holds 8 hours' worth. Moving the phone's clock back pays nothing.
import { meta, saveMeta } from './meta.js';
import { save, persist } from './save.js';

export const IDLE = {
  share: 0.10,    // of your best run's payout, every hour
  perKm: 10.8,    // gold an hour per km of your best distance (the whole river, 42.8 km, is ~460 an hour)
  plusBonus: 0.1, // +10% for each River+ level unlocked
  minRate: 40,    // even a brand-new boat makes a little
  capHours: 8,    // it fills up to this many hours of pay, then waits for you
};

const st = () => meta.idle || (meta.idle = { last: Date.now(), bank: 0, best: 0 });
// gold an hour: 10% of your best run's payout (or, before that's known, the distance-based rate)
export const rate = () => Math.max(IDLE.minRate, Math.round(IDLE.share * (st().best || 0)), Math.round(IDLE.perKm * (save.best || 0) / 1000 * (1 + IDLE.plusBonus * (meta.plus || 0))));
// a Regular or Daily River run just paid out `gold`: remember it if it's your best (what's already earned keeps its old rate)
export function noteBest(gold) { tick(); const S = st(); if (gold > (S.best || 0)) { S.best = Math.round(gold); saveMeta(); } }
export const bestRun = () => st().best || 0;
export const cap = () => Math.round(rate() * IDLE.capHours);

// add what's been earned since last time (call any time; it's cheap)
export function tick() {
  const S = st(), now = Date.now();
  if (!(S.last > 0) || now < S.last) { S.last = now; saveMeta(); return S.bank; } // first time, or the clock went backwards: no pay
  const hrs = (now - S.last) / 3.6e6;
  if (hrs > 0) { S.bank = Math.min(cap(), S.bank + rate() * hrs); S.last = now; }
  return S.bank;
}
export const banked = () => Math.floor(tick());
export const full = () => banked() >= cap();
// how long until it's full (ms)
export const msToFull = () => Math.max(0, (cap() - tick()) / rate() * 3.6e6);

// collect it: the gold goes to your coins. Returns how much.
export function collect() {
  const n = Math.floor(tick()); if (n < 1) return 0;
  const S = st(); S.bank -= n; saveMeta();
  save.coins += n; persist();
  return n;
}
