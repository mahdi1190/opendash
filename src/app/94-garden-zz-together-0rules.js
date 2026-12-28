/* ============================================================
   TOLD AND HEARD TOGETHER, the rules (team SYNC-SCENE, Fleetwater 4.1; docs/dev/GARDEN_TOGETHER.md section 31). Run by the page and by
   lib/friends/live.mjs alike, so it only knows its own words: no garden, no page.
   MESSAGES (gl:tg): { ops: [{ o, k, b, n, x, y, d, w, t }] }. x, y: where, in tenths of a cell. w: whose slot did it (only the garden's page says so).
     both ways   snd {k name, n seed, x, y, t few numbers}   a sound somebody made (k 'sfx.', 'city.', 'fx.' or 'act.' first)
                 ton {t [[hz, ms, wave 0-3, loudness, after ms]], x, y}   a few notes
                 talk {b talk, n line, x, y, d 1 grown-up, t {a who, l line, c [answers], w speaker, m 1 for everybody}}   what is being said
                 shut {b}   the talk is over                    in {b}   somebody has come into it
                 press {b, n line, x answer}   to whoever leads it        took {b, n, x}   which answer was taken, and by whom (w)
                 keep {t [[row, value, value before]]}   something to remember changed
     a visitor   hi        the garden's page   fresh, rows {t [[row, value]]}, ready
   WHAT IS REMEMBERED (TAH_KEEP): while two are linked the garden's own rows are the truth for both; what changed while they were together is
   also laid on the visitor's own save by the rule of its kind (tahMerge). Nothing there is ever undone.
     late   the later day or the newer row wins    once   the first one stays, a missing one is filled in
     sum    what was added here is added there     max    the higher one
     step   it moves on at home too if home stood at the same place (a story never jumps ahead)
     row    field by field: numbers added, days later, the rest filled in
   Only ids, days and counts travel. Nothing from the dashboard, no friend's id: tahVal has no room for one.
   ============================================================ */
const TAH_OPS_MAX = 24, TAH_ROWS_MAX = 3000;
/** A row of garden.wd by the beginning of its name; '@' is a row of the play shelf (gpGet). What is not listed stays each player's own. */
const TAH_KEEP = Object.freeze({
  late: ['fv', 'fy', 'fw', 'tg', 'fs', 'fd', 'fq', 'vgv', 'vgm', 'vgms', 'p3d', 'p3f', 'p3dpd', 'p3cn', 'p3mor', 'us.w.sd', 'us.w.sy', 'cv.w.x.crime.y'],
  once: ['sx', 'sg', 'sc', 'kp', 'rp', 'l', 'lr', 'ch', 'che', 'vx', 'tga', 'sp', 'p3fn', 'p3bn', 'p3mo', 'p3wish', 'p3tea', 'p3drop', 'p3ch', 'p3sw', 'us.w.sc', 'us.w.cd', 'us.w.pk', 'us.w.ti', 'us.w.go', 'us.w.lm', 'us.w.st', 'cv.w.x.crime.s', 'cv.w.x.crime.n'],
  step: ['sf', 'us.w.act', 'us.w.wl', 'us.w.end', 'us.w.fl', 'us.w.lt', 'cv.w.x.crime.f'],
  sum: ['fn', 'fh', 'vgp', 'vr', 'p3cr', 'p3st', 'us.w.jb', 'cv.w.x.crime.r'],
  max: ['p3fh', 'p3k', 'dl', 'df'],
  here: ['tds'],
  row: ['@cz', 'us.w.tr', 'cv.w.x.crime.c'],
});
const _TAH_RULE = (() => { const M = new Map(); for (const r in TAH_KEEP) for (const p of TAH_KEEP[r]) M.set(p, r); return M; })();
const _TAH_KEY = /^@?[a-z][A-Za-z0-9]{0,7}(\.[A-Za-z0-9_,:~-]{1,60}){0,5}$/, _TAH_DAY = /^\d{4}-\d\d-\d\d$/;
/** The rule of a row, or ''. The longest listed beginning that ends at a dot counts. */
function tahRule(k) { if (typeof k !== 'string' || k.length > 90 || !_TAH_KEY.test(k)) return ''; for (let i = k.length; i > 0; i = k.lastIndexOf('.', i - 1)) { const r = _TAH_RULE.get(k.slice(0, i)); if (r) return r; } return ''; }
/** Rows that travel here. The Understory's and the city's have messages of their own (gl:us, gl:cv); only their rule is kept here. */
function tahTravels(k) { return !!tahRule(k) && !/^(us|cv)\./.test(k); }
/** A value a row may have: a number, a short word, or a small list or set of those. */
function tahVal(v, deep) {
  if (v === null) return deep > 0; if (typeof v === 'number') return Number.isFinite(v) && Math.abs(v) < 1e9; if (typeof v === 'string') return v.length <= 80 && /^[A-Za-z0-9 _.,:|~@+/-]*$/.test(v);
  if (!v || typeof v !== 'object' || (deep || 0) > 2) return false; const L = Array.isArray(v) ? v : Object.values(v); if (L.length > 24 || !Array.isArray(v) && !Object.keys(v).every(q => /^[A-Za-z0-9_.:-]{1,40}$/.test(q))) return false; return L.every(q => tahVal(q, (deep || 0) + 1));
}
const _tahObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v), _tahSame = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const _tahDayOf = (v) => typeof v === 'string' && _TAH_DAY.test(v) ? v : _tahObj(v) && typeof v.d === 'string' ? v.d : '';
/** Lay a change (was -> now, in the garden both were in) on what somebody has at home. -> the new value there (undefined: no such row). */
function tahMerge(rule, own, was, now) {
  if (rule === 'here') return own;   // (true of this garden only: a visitor reads it and takes nothing home)
  if (now !== undefined && now !== null && !tahVal(now, 0) || typeof was === 'number' && !Number.isFinite(was)) return own;   // (a sum gone wrong somewhere is nobody's news)
  if (now === undefined || now === null) return _tahSame(own, was) ? undefined : own;   // (taken away here: only if it was the very same thing at home)
  if (own === undefined || own === null) return rule === 'sum' && typeof now === 'number' ? now - (Number(was) || 0) || undefined : rule === 'row' && _tahObj(now) ? _tahRow({}, _tahObj(was) ? was : {}, now) : now;
  if (rule === 'once') return own;
  if (rule === 'step') return _tahSame(own, was) ? now : own;
  if (rule === 'max') return Math.max(Number(own) || 0, Number(now) || 0);
  if (rule === 'sum') return typeof now === 'number' ? (Number(own) || 0) + (now - (Number(was) || 0)) : own;
  if (rule === 'late') { const a = _tahDayOf(own), b = _tahDayOf(now); return b && b >= a ? now : a ? own : now; }
  return _tahObj(own) && _tahObj(now) ? _tahRow(own, _tahObj(was) ? was : {}, now) : own;
}
function _tahRow(own, was, now) {
  const r = Object.assign({}, own); for (const f of Object.keys(now)) { const a = own[f], b = now[f], c = was[f]; if (_tahSame(b, c)) continue; if (f === 'f' && a) continue; if (typeof b === 'number') r[f] = f === 'b' ? (Number(a) || 0) | b : f === 'l' || f === 'k' ? Math.max(Number(a) || 0, b) : Math.max(-999, Math.min(9999, (Number(a) || 0) + b - (Number(c) || 0))); else if (_TAH_DAY.test(String(b))) r[f] = _TAH_DAY.test(String(a)) && String(a) > b ? a : b; else if (a == null || a === '' || _tahSame(a, c)) r[f] = b; } return r;
}
const _tahInt = (v, a, b) => Number.isInteger(v) && v >= a && v <= b;
/** Words somebody says: one line, no control characters. Text: it is only ever set as text. */
const tahText = (v, max) => typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2066-\u2069\ufeff]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max) : '';
function _tahJson(t) { try { return JSON.parse(t); } catch (e) { return undefined; } }
const TAH_SND = /^(sfx|city|fx|act)\.[A-Za-z0-9:.]{1,28}$/;
function _tahBodyOf(o, t) {
  if (o === 'snd') { if (!_tahObj(t)) return null; const r = {}; for (const k of ['k', 'g', 'far', 'sp']) if (t[k] !== undefined) { if (k === 'sp' ? !(typeof t[k] === 'string' && /^[a-z0-9-]{1,20}$/i.test(t[k])) : !(typeof t[k] === 'number' && Math.abs(t[k]) <= 200)) return null; r[k] = t[k]; } if (t.rare) r.rare = 1; return r; }
  if (o === 'ton') return Array.isArray(t) && t.length && t.length <= 16 && t.every(q => Array.isArray(q) && q.length === 5 && _tahInt(q[0], 20, 12000) && _tahInt(q[1], 5, 6000) && _tahInt(q[2], 0, 3) && _tahInt(q[3], 0, 2000) && _tahInt(q[4], 0, 9000)) ? t : null;
  if (o === 'talk') { if (!_tahObj(t) || !Array.isArray(t.c) || t.c.length > 9) return null; const r = { a: tahText(t.a, 60), l: tahText(t.l, 900), c: t.c.map(q => tahText(q, 90)) }; if (t.w !== undefined) { if (typeof t.w !== 'string' || !/^[A-Za-z0-9_.:-]{1,40}$/.test(t.w)) return null; r.w = t.w; } if (t.m) r.m = 1; return r.l && r.c.every(Boolean) ? r : null; }
  if (o === 'rows' || o === 'keep') return Array.isArray(t) && t.length && t.length <= 90 && t.every(q => Array.isArray(q) && q.length >= 2 && q.length <= 3 && tahTravels(q[0]) && (q[1] === null || tahVal(q[1], 0)) && (q[2] === undefined || q[2] === null || tahVal(q[2], 0))) ? t : null;
  if (o === 'bird') return Array.isArray(t) && t.length === 4 && _tahInt(t[0], 0, 99) && _tahInt(t[1], 0, 10000) && _tahInt(t[2], 0, 10000) && _tahInt(t[3], -320, 320) ? t : null;
  if (o === 'days') { if (!_tahObj(t) || !Array.isArray(t.p) || t.p.length > 4 || !Array.isArray(t.c) || t.c.length > 5 || !_tahInt(t.j, 0, 1)) return null; const R = [[0, 3], [0, 100000], [0, 100000], [-100, 100], [-100, 100], [0, 200], [0, 2], [0, 100000], [0, 100000]]; return t.p.every(q => Array.isArray(q) && q.length === 9 && q.every((v, i) => _tahInt(v, R[i][0], R[i][1]))) && t.c.every(q => Array.isArray(q) && q.length === 2 && typeof q[0] === 'string' && /^[a-z0-9-]{1,40}$/.test(q[0]) && _tahInt(q[1], 1, 99999)) ? { p: t.p, c: t.c, j: t.j } : null; }
  if (o === 'shot') return Array.isArray(t) && t.length === 5 && _tahInt(t[0], -500, 6000) && _tahInt(t[1], -700, 700) && _tahInt(t[2], 0, 150) && _tahInt(t[3], 200, 4000) && _tahInt(t[4], 0, 1000) ? t : null;
  return null;
}
const _TAH_BOTH = ['snd', 'ton', 'talk', 'shut', 'in', 'press', 'took', 'keep', 'bird'], _TAH_BODY = ['snd', 'ton', 'talk', 'rows', 'keep', 'shot', 'days'];
/** One op as the other page may read it (its text already opened as .v), or null. */
function tahOpClean(op, toHost) {
  if (!_tahObj(op) || !(_TAH_BOTH.includes(op.o) || (toHost ? op.o === 'hi' : ['fresh', 'rows', 'ready', 'shot', 'days'].includes(op.o)))) return null; const o = op.o, r = { o };
  if (op.k !== undefined) { if (o !== 'snd' || typeof op.k !== 'string' || !TAH_SND.test(op.k)) return null; r.k = op.k; } else if (o === 'snd') return null;
  if (op.b !== undefined) { if (typeof op.b !== 'string' || !/^[a-z0-9]{4,24}$/.test(op.b)) return null; r.b = op.b; } else if (['talk', 'shut', 'in', 'press', 'took'].includes(o)) return null;
  if (op.n !== undefined) { if (!_tahInt(op.n, 0, 1e9)) return null; r.n = op.n; } if (op.x !== undefined) { if (!_tahInt(op.x, 0, 10000)) return null; r.x = op.x; } if (op.y !== undefined) { if (!_tahInt(op.y, 0, 10000)) return null; r.y = op.y; }
  if (op.d !== undefined) { if (!_tahInt(op.d, 0, 1)) return null; r.d = op.d; } if (op.w !== undefined) { if (toHost || !_tahInt(op.w, 0, 9)) return null; r.w = op.w; }
  if (o === 'bird') { if (r.n === undefined || r.n > 99) return null; if (toHost || r.n === 99) return op.t === undefined ? r : null; if (r.x === undefined || r.y === undefined || typeof op.t !== 'string' || op.t.length > 60) return null; r.v = _tahBodyOf(o, _tahJson(op.t)); return r.v ? r : null; }
  if (_TAH_BODY.includes(o)) { if (op.t === undefined && o === 'snd') { r.v = {}; return r; } if (typeof op.t !== 'string' || op.t.length > 3400) return null; r.v = _tahBodyOf(o, _tahJson(op.t)); return r.v ? r : null; } return op.t === undefined ? r : null;
}
/** '' when a whole message is in order, else why not. */
function tahBodyBad(body, toHost) { if (!_tahObj(body) || !Array.isArray(body.ops) || !body.ops.length || body.ops.length > TAH_OPS_MAX) return 'ops'; for (const q of body.ops) if (!tahOpClean(q, toHost)) return 'op'; return ''; }
