// ⛵ The idle boat: earns gold while you're away (real time, even with the game closed), up to a cap, until you
// collect it on the Build tab. Each hour it earns 10% of your best Regular or Daily River payout (the gold paid at the
// end of the run; Endless, Build-as-You-Go and Fishing don't count), so it grows as you go farther and play harder
// River+ levels. Until you've finished a run since it arrived, it goes by your best distance instead.
// It holds 8 hours' worth. Moving the phone's clock back pays nothing.
import { meta, saveMeta, plusMods } from './meta.js';
import { save, persist } from './save.js';

export const IDLE = {
  share: 0.10,    // of your best run's payout, every hour
  estKm: 400,     // until a real payout is on record: a run's gold is estimated at 400 per km of your all-time best distance
                  // x your hardest River+ level's gold boost (the whole river at River+5 = about 38,500, so 3,850 an hour)
  minRate: 40,    // even a brand-new boat makes a little
  capHours: 8,    // it fills up to this many hours of pay, then waits for you
};

const st = () => meta.idle || (meta.idle = { last: Date.now(), bank: 0, best: 0 });
// gold an hour: 10% of your best run's payout (or, before that's known, the distance-based rate)
// your all-time best: the most gold a Regular or Daily River run has paid, or (for runs from before the idle boat) an
// estimate from your furthest distance ever and your hardest River+ level; whichever is higher. It never goes down.
export const estimate = () => Math.round(IDLE.estKm * (save.best || 0) / 1000 * plusMods(meta.plus || 0).gold);
export const rate = () => Math.max(IDLE.minRate, Math.round(IDLE.share * Math.max(st().best || 0, estimate())));
// a Regular or Daily River run just paid out `gold`: remember it if it's your best (what's already earned keeps its old rate)
export function noteBest(gold) { tick(); const S = st(); if (gold > (S.best || 0)) { S.best = Math.round(gold); saveMeta(); } }
export const bestRun = () => st().best || 0;
export const cap = () => Math.round(rate() * IDLE.capHours);

// add what's been earned since last time (call any time; it's cheap)
export function tick() {
  const S = st(), now = Date.now(); if (S.moved) return S.bank;
  if (!(S.last > 0) || now < S.last) { S.last = now; saveMeta(); return S.bank; } // first time, or the clock went backwards: no pay
  const hrs = (now - S.last) / 3.6e6;
  if (hrs > 0) { S.bank = Math.min(cap(), S.bank + rate() * hrs); S.last = now; }
  return S.bank;
}
export const banked = () => Math.floor(tick());
export const full = () => banked() >= cap();
// The idle boat has retired (the fishing boat, js/fleet.js, earns while you're away): whatever was still waiting is paid out once, then it stops earning here.
export function moveOut() { if (meta.idle?.moved) return 0; const had = (meta.idle?.last || 0) > 0, n = had ? collect() : 0; st().moved = true; saveMeta(); return n; }
// how long until it's full (ms)
export const msToFull = () => Math.max(0, (cap() - tick()) / rate() * 3.6e6);

// collect it: the gold goes to your coins. Returns how much.
export function collect() {
  const n = Math.floor(tick()); if (n < 1) return 0;
  const S = st(); S.bank -= n; saveMeta();
  save.coins += n; persist();
  return n;
}
