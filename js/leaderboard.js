// Online leaderboards (Firebase, no SDK: plain web requests to its REST API).
// Boards: daily_YYYY-MM-DD (the Daily River, same course for everyone that day), weekly_YYYY-Www (any run this week)
// alltime (all by distance), gold (most gold earned in one run), and endless (furthest on the Endless River).
// Every difficulty has its own copy of each board: normal runs go on 'alltime', River+2 runs on 'alltime_p2', and so on,
// so a player keeps one best entry PER difficulty (a River+ run is never hidden behind a longer normal-difficulty run).
export const LEVELS = 5; // River+1 to River+5
// One entry per player per board, kept only if it beats their previous one.
// Players sign in anonymously (Firebase Anonymous sign-in), so only you can change your own entries.
import { FIREBASE } from './leaderboard-config.js';
import { NORMAL_GOAL, goalFor } from './config.js';
export const lvBoard = (b, L) => (L > 0 ? `${b}_p${L}` : b);
const ENDLESS_MAX = 5000000; // (well past anything reachable; the database rules use the same cap)

export const lbReady = () => !!(FIREBASE.apiKey && FIREBASE.projectId);
const KEY = 'fyb-max-fun-online-v1';
const st = (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } })(); // { name, uid, idToken, refresh, exp, pending: [] }
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch {} };
export const lbName = () => st.name || '';
// beta testers, by a hash of their name (engine.js, diner/game.js)
const TESTERS = new Set([4008112338]);
export const isTester = () => { let h = 5381; for (const c of lbName().trim().toLowerCase()) h = (Math.imul(h, 33) ^ c.charCodeAt(0)) >>> 0; return TESTERS.has(h); };
export const lbUid = () => st.uid || '';
export const lbStatus = () => ({ waiting: (st.pending || []).length, error: st.lastError || '' });
export function setLbName(n) { const c = cleanName(n); if (nameProblem(c)) return st.name || ''; st.name = c; keep(); flushPending(); return st.name; }
export const cleanName = n => String(n || '').replace(/[^\p{L}\p{N} _.\-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 16);
// Names other players will see: no rude words, phone numbers or web addresses. Returns why a name can't be used, or ''.
// (The database rules block the worst of these too; add words to BLOCKED to block more.)
const BLOCKED = ['fuck', 'shit', 'bitch', 'cunt', 'dick', 'cock', 'pussy', 'penis', 'vagina', 'porn', 'sex', 'nazi', 'hitler',
  'rape', 'whore', 'slut', 'fag', 'nigg', 'retard', 'asshole', 'kys', 'boob', 'tits', 'horny'];
export function nameProblem(n) {
  const s = String(n || '');
  if (s.length < 2) return 'At least 2 letters or numbers, please.';
  if (/[0-9]{4,}/.test(s.replace(/[ _.\-]/g, ''))) return "No long numbers, please (that keeps phone numbers off the leaderboard).";
  if (/www|\.(com|net|org|gg|io|tv|me)\b/i.test(s)) return 'No web addresses, please.';
  // look through spaces, dots and number-for-letter swaps (sh1t, f.u.c.k)
  const flat = s.toLowerCase().replace(/[ _.\-]/g, '').replace(/0/g, 'o').replace(/1/g, 'i').replace(/3/g, 'e').replace(/4/g, 'a').replace(/5/g, 's').replace(/7/g, 't').replace(/8/g, 'b');
  if (BLOCKED.some(w => flat.includes(w))) return "That name isn't allowed. Please pick another.";
  return '';
}

// --- board names
const pad = n => String(n).padStart(2, '0');
export const dayBoard = (d = new Date()) => `daily_${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export function weekBoard(d = new Date()) { // ISO week
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())); const day = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - day);
  const y = t.getUTCFullYear(), w = Math.ceil(((t - Date.UTC(y, 0, 1)) / 864e5 + 1) / 7);
  return `weekly_${y}-W${pad(w)}`;
}

// --- sign-in (anonymous), refreshed when the hour-long token runs out
async function token() {
  if (st.idToken && st.exp > Date.now() + 60e3) return st.idToken;
  const k = FIREBASE.apiKey;
  let r;
  if (st.refresh) r = await fetch(`https://securetoken.googleapis.com/v1/token?key=${k}`, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: `grant_type=refresh_token&refresh_token=${encodeURIComponent(st.refresh)}` });
  if (!r || !r.ok) r = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${k}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{"returnSecureToken":true}' });
  if (!r.ok) throw new Error(await why(r, 'Sign-in failed'));
  const j = await r.json();
  st.idToken = j.idToken || j.id_token; st.refresh = j.refreshToken || j.refresh_token; st.uid = j.localId || j.user_id || st.uid;
  st.exp = Date.now() + (+(j.expiresIn || j.expires_in || 3600)) * 1000; keep();
  return st.idToken;
}

// turn Firebase's error replies into a plain hint about which setup step is off
async function why(r, what) {
  let msg = ''; try { const j = await r.json(); msg = (j.error && (j.error.message || j.error.status)) || ''; } catch {}
  const m = String(msg);
  if (/ADMIN_ONLY_OPERATION|OPERATION_NOT_ALLOWED/.test(m)) return 'Anonymous sign-in is switched off in Firebase (setup step 4).';
  if (/API key not valid|API_KEY_INVALID/.test(m)) return 'The Firebase apiKey is wrong.';
  if (r.status === 404 || /does not exist|NOT_FOUND/.test(m)) return "Firebase can't find the database. It must be named (default) (setup step 2).";
  if (r.status === 403 || /PERMISSION_DENIED|insufficient permissions/i.test(m)) return 'Firebase refused: the database rules may not be published (setup step 3).';
  return `${what} (${r.status}${m ? ': ' + m : ''})`;
}
const base = () => `https://firestore.googleapis.com/v1/projects/${FIREBASE.projectId}/databases/(default)/documents`;
const val = v => typeof v === 'string' ? { stringValue: v } : typeof v === 'boolean' ? { booleanValue: v } : { integerValue: String(Math.round(v)) };
const unval = f => f.stringValue ?? (f.booleanValue ?? (f.integerValue !== undefined ? +f.integerValue : f.doubleValue));
const fromDoc = d => { const o = { id: d.name.split('/').pop() }; for (const [k, f] of Object.entries(d.fields || {})) o[k] = unval(f); return o; };

// --- reading: the top 50 of a board. level: a River+ level (0 = normal), or 'all' to merge every difficulty
export async function topOf(board, n = 50, level = 'all') {
  if (level !== 'all') return topOne(lvBoard(board, level), n);
  // a River+ board that can't be read (e.g. old database rules) is skipped so the normal board still shows
  const lists = await Promise.all(Array.from({ length: LEVELS + 1 }, (_, L) => L ? topOne(lvBoard(board, L), n).catch(() => []) : topOne(board, n)));
  const seen = new Set(); // each player once: their best run (on a tie, the harder difficulty)
  return lists.flat().sort(rank).filter(e => !seen.has(e.id) && seen.add(e.id)).slice(0, n);
}
// best score first; on a tie, the harder River+ level, then whoever got there first
const rank = (a, b) => b.score - a.score || (b.plus || 0) - (a.plus || 0) || (a.time || 0) - (b.time || 0);
async function topOne(board, n) {
  const r = await fetch(`${base()}:runQuery?key=${FIREBASE.apiKey}`, { method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ structuredQuery: { from: [{ collectionId: board }], orderBy: [{ field: { fieldPath: 'score' }, direction: 'DESCENDING' }], limit: n } }) });
  if (!r.ok) throw new Error(await why(r, 'Could not load the leaderboard'));
  return (await r.json()).filter(x => x.document).map(x => fromDoc(x.document)).sort(rank);
}

// --- writing: your entry on a board, only if it beats what's there
async function submitOne(board, e) {
  const tk = await token(), url = `${base()}/${board}/${st.uid}`;
  const old = await fetch(`${url}?key=${FIREBASE.apiKey}`, { headers: { Authorization: 'Bearer ' + tk } });
  if (old.ok) { const o = fromDoc(await old.json()); if (o.score >= e.score) { if (o.name === e.name) return 'kept'; e = { ...o, name: e.name, score: o.score }; } }
  const fields = {}; for (const [k, v] of Object.entries(e)) fields[k] = val(v);
  const r = await fetch(`${url}?key=${FIREBASE.apiKey}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tk }, body: JSON.stringify({ fields }) });
  if (!r.ok) throw new Error(await why(r, 'Could not save your score'));
  return 'saved';
}

// Called at the end of every run. Scores wait in a queue (kept on the phone) until there's a name and a connection.
export function submitRun({ dist, stage, won, gold, daily, endless, build, fish, plus, boosted }) {
  if (boosted && (endless || build)) return; // 🎒 runs that used consumables don't go on the Endless leaderboards
  if (!lbReady()) return;
  if (fish != null) { // 🎣 the Fishing River's board: most fish in one run
    if (fish < 1) return;
    const e = { score: Math.min(5000, fish | 0), stage: String(stage || '').slice(0, 40), won: !!won, gold: 0, plus: 0, dist: Math.max(0, Math.min(64800, Math.round(dist))), time: Date.now(), v: 1 };
    st.pending = st.pending || []; const had = st.pending.find(p => p.board === 'fish'); if (had) { if (had.e.score < e.score) had.e = e; } else st.pending.push({ board: 'fish', e });
    keep(); flushPending(); return;
  }
  const score = Math.max(0, Math.min(endless ? ENDLESS_MAX : goalFor(daily ? 0 : plus), Math.round(dist))), g = Math.max(0, Math.min(1e6, Math.round(gold || 0)));
  if (score < 50) return;
  const e = { score, stage: String(stage || '').slice(0, 40), won: !!won, gold: g, plus: Math.max(0, Math.min(LEVELS, plus | 0)), time: Date.now(), v: 1 };
  let entries;
  if (build) entries = [['build', e]]; // Build-as-You-Go has its own board
  else if (endless) entries = [['endless', e]]; // the Endless River has its own board (its distances are far beyond the normal river)
  else {
    const boards = ['alltime', weekBoard()]; if (daily) boards.push(dayBoard());
    entries = boards.map(b => [b, e]); if (g > 0) entries.push(['gold', { ...e, score: g, dist: score }]); // most gold in one (normal) run
  }
  const base = b => b.replace(/_p[1-9]$/, '');
  st.pending = (st.pending || []).filter(p => p.board.startsWith('daily_') ? base(p.board) === dayBoard() : p.board.startsWith('weekly_') ? base(p.board) === weekBoard() : true);
  entries = entries.map(([b, x]) => [lvBoard(b, e.plus), x]); // this difficulty's copy of each board
  st.levels = [...new Set([...(st.levels || []), e.plus])];
  for (const [b, x] of entries) { const had = st.pending.find(p => p.board === b); if (had) { if (had.e.score < x.score) had.e = x; } else st.pending.push({ board: b, e: x }); }
  keep(); flushPending();
}
let flushing = null;
export function flushPending() {
  if (!lbReady() || !st.name || !(st.pending || []).length) return Promise.resolve();
  if (flushing) return flushing;
  flushing = (async () => {
    for (const p of [...st.pending]) {
      try { await submitOne(p.board, { ...p.e, name: st.name }); st.pending = st.pending.filter(x => x !== p); st.lastError = ''; keep(); }
      catch (err) { st.lastError = navigator.onLine === false ? 'You are offline.' : String(err.message || err); keep(); break; } // try again later
    }
  })().finally(() => { flushing = null; });
  return flushing;
}
// --- plain documents, for the Daily River ghosts (rivals.js). Yours is the one with your player id.
export async function writeDoc(board, e) { const tk = await token(), fields = {}; for (const [k, v] of Object.entries(e)) fields[k] = val(v); const r = await fetch(`${base()}/${board}/${st.uid}?key=${FIREBASE.apiKey}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tk }, body: JSON.stringify({ fields }) }); if (!r.ok) throw new Error(await why(r, 'Could not save your ghost')); }
export async function dropDoc(board) { const tk = await token(); await fetch(`${base()}/${board}/${st.uid}?key=${FIREBASE.apiKey}`, { method: 'DELETE', headers: { Authorization: 'Bearer ' + tk } }); }
export async function readDoc(board, id) { const r = await fetch(`${base()}/${board}/${encodeURIComponent(id)}?key=${FIREBASE.apiKey}`); if (!r.ok) throw new Error(await why(r, 'Could not load that ghost')); return fromDoc(await r.json()); }
export async function listDocs(board, fields, n) { // just these fields of the top n, by score
  const r = await fetch(`${base()}:runQuery?key=${FIREBASE.apiKey}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ structuredQuery: { select: { fields: fields.map(f => ({ fieldPath: f })) }, from: [{ collectionId: board }], orderBy: [{ field: { fieldPath: 'score' }, direction: 'DESCENDING' }], limit: n } }) });
  if (!r.ok) throw new Error(await why(r, 'Could not load the ghosts')); return (await r.json()).filter(x => x.document).map(x => fromDoc(x.document));
}
// renaming: update your name on today's boards right away
export async function renameEverywhere() {
  if (!lbReady() || !st.name || !st.uid) return;
  for (const b of ['alltime', weekBoard(), dayBoard(), 'gold', 'endless', 'build', 'fish'].flatMap(b => (st.levels || [0]).map(L => lvBoard(b, L)))) {
    try { const tk = await token(); const r = await fetch(`${base()}/${b}/${st.uid}?key=${FIREBASE.apiKey}`, { headers: { Authorization: 'Bearer ' + tk } });
      if (r.ok) { const o = fromDoc(await r.json()); delete o.id; await submitOne(b, { ...o, name: st.name }); } } catch {}
  }
}

// --- for admin.html (the game owner's moderation page): your player id, and deleting an entry.
// Deleting only works for the id listed in isAdmin() in the database rules.
export async function adminId() { await token(); return st.uid; }
export const adminToken = () => token();
export async function deleteEntry(board, id) {
  const tk = await token();
  const r = await fetch(`${base()}/${board}/${encodeURIComponent(id)}?key=${FIREBASE.apiKey}`, { method: 'DELETE', headers: { Authorization: 'Bearer ' + tk } });
  if (!r.ok) throw new Error(await why(r, 'Could not delete'));
}
