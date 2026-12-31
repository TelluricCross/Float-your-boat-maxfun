// 👋 How many people open the game each day. Just two numbers for each day in the database (visits/YYYY-MM-DD): people (every device adds 1, once
// a day) and fresh (how many of them had never played before). No name, no player id, no sign-in: nothing that says who it was.
// The game's owner sees the numbers on admin.html. A failed try is silent and is made again the next time the game opens.
import { FIREBASE } from './leaderboard-config.js';
import { TEST } from './diner.js';
const KEY = 'fyb-visits', pad = n => String(n).padStart(2, '0'); // (not fyb-max-fun-*: a save moved to another phone leaves this behind)
export const dayId = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const path = day => `projects/${FIREBASE.projectId}/databases/(default)/documents/visits/${day}`, api = `https://firestore.googleapis.com/v1/projects/${FIREBASE.projectId}/databases/(default)/documents`;
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } }, keep = s => { try { localStorage.setItem(KEY, JSON.stringify(s)); return true; } catch { return false; } };
// the owner's own phone can be left out (a tick box on admin.html)
export const skipping = () => !!read().skip, setSkip = on => keep({ ...read(), skip: on ? 1 : 0 });

let busy = false;
export async function countVisit(isNew) {
  const day = dayId(), s = read(); if (busy || TEST || !FIREBASE.projectId || /^(localhost|127\.|\[::1)/.test(location.hostname) || !/^https?:$/.test(location.protocol)) return;
  if (s.first === undefined) s.first = isNew ? 1 : 0; // (a first visit stays one until it has been counted)
  if (s.skip || s.day === day || !keep(s)) return; // (a browser that can't remember it was counted isn't counted, or it would be again every time)
  busy = true; try {
    const add = (fieldPath, n) => ({ fieldPath, increment: { integerValue: String(n) } });
    const r = await fetch(`${api}:commit?key=${FIREBASE.apiKey}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ writes: [{ update: { name: path(day), fields: {} }, updateMask: { fieldPaths: [] }, updateTransforms: [add('people', 1), add('fresh', s.first)] }] }) });
    if (r.ok) keep({ ...read(), day, first: 0 });
  } catch { /* offline: next time */ } finally { busy = false; }
}
// called once when the game starts; a game left open is counted again the next day, when it's looked at
export function startCounting(isNew) { const go = () => { if (!document.hidden) countVisit(isNew); }; setTimeout(go, 4000); document.addEventListener('visibilitychange', () => { if (!document.hidden) setTimeout(go, 1500); }); }

// admin.html: the last n days, newest first: [{ day, people, fresh }]. token: the owner's sign-in
export async function lastDays(n, token) {
  const days = Array.from({ length: n }, (_, i) => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - i); return dayId(d); });
  const r = await fetch(`${api}:batchGet?key=${FIREBASE.apiKey}`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token }, body: JSON.stringify({ documents: days.map(path) }) });
  if (!r.ok) throw new Error(r.status === 403 ? 'rules' : `Could not load the numbers (${r.status}).`);
  const got = Object.fromEntries((await r.json()).filter(x => x.found).map(x => [x.found.name.split('/').pop(), x.found.fields || {}])); return days.map(day => ({ day, people: +(got[day]?.people?.integerValue || 0), fresh: +(got[day]?.fresh?.integerValue || 0) }));
}
