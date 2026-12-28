/* ============================================================
   THE UNDERSTORY, rules (the grown-up story of the vale; script: SCENES, PLAY, LINES, given by its writer).
   This file is PURE: no page, no clock, no saved state. The page, the host's page and the local server (lib/friends/live.mjs) all run it,
   so a message from a friend is checked by the same words everywhere.

   THE WORLD'S STORY is a flat map of small rows, owned by the garden (a visitor's page never writes them; it asks, the host answers):
     act 1-5 | wl 0-4 (the water) | end 0-4 | jb.<job> count | lm.<n> 1 (a lamp lit) | bt {d, n, h} (today's beats, heavy ones)
     sc.<scene> {d, s: 1 skipped} | cd.<find> {d, b} | sd.<scene> d (when it was offered) | nt {d, k} (the last night event)
     pk.<packet> {d, t: who told, b: who learned it, dn: 1 face down, x, y (pinned, in hundredths of the wall), w: written on it}
     ti.<a>~<b> {k: knot, d, b, ok: 1} | tr.<who> {n, d, r, f: {friend: n}} | go.<packet> {d, b, s: 1 (it got round)}
     so.<thing> {d, n: coins, b} | fl.<flag> word | lt.<letter> sent, read, kept | sy.<line> d (said once)
   ROWS A PLAYER WITHOUT THE UNDERSTORY GETS: only usRowPublic ones (the water, lamps, the act).
   MESSAGES (gl:us): ops, each {o, k, a, b, n, x, y, t}. Text is text: control characters go, and it is escaped wherever it is shown.
   ============================================================ */
const US_KNOTS = Object.freeze(['time', 'hand', 'person', 'not']);
const US_WORDS = Object.freeze({ time: 'same time', hand: 'same hand', person: 'same person', not: 'one of these is not so' });
const US_TEXT_MAX = 140, US_OPS_MAX = 12;
const US_ASK = Object.freeze(['opt', 'job', 'find', 'learn', 'turn', 'pin', 'unpin', 'write', 'tie', 'cut', 'tell', 'sell', 'near', 'scene', 'next', 'pick', 'skip', 'act', 'leave', 'flag', 'light', 'stage', 'said', 'letter', 'all']);
const US_TOLD = Object.freeze(['row', 'del', 'fresh', 'ready', 'scene', 'step', 'pick', 'skip', 'act', 'veil', 'over', 'opt', 'say', 'stage']);
const _usId = (v, n) => typeof v === 'string' && v.length <= (n || 32) && /^[a-z0-9][a-z0-9_-]*$/i.test(v);
const _usInt = (v, a, b) => Number.isInteger(v) && v >= a && v <= b;
const _usDayOk = (v) => typeof v === 'string' && /^\d{4}-\d\d-\d\d$/.test(v);
/** Words someone typed: one line, no control characters, no more than fit on a packet. Still text: esc() or textContent wherever it is drawn. */
function usText(v, max) { return typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2066-\u2069\ufeff]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max || US_TEXT_MAX) : ''; }
const _usObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
/** The fields of a row that are allowed, each checked; anything else is dropped. null: not a row at all. */
function _usPick(v, spec) { if (!_usObj(v)) return null; const out = {}; for (const k of Object.keys(spec)) { if (v[k] === undefined) continue; if (!spec[k](v[k])) return null; out[k] = v[k]; } return out; }
const _usTag = (v) => _usId(v, 16), _usOne = (v) => v === 1;
const US_ROW = Object.freeze({
  act: (v) => _usInt(v, 1, 5) ? v : null,
  wl: (v) => _usInt(v, 0, 4) ? v : null,
  end: (v) => _usInt(v, 0, 4) ? v : null,
  bt: (v) => _usPick(v, { d: _usDayOk, n: (x) => _usInt(x, 0, 99), h: (x) => _usInt(x, 0, 99) }),
  nt: (v) => _usPick(v, { d: _usDayOk, k: _usId }),
  since: (v) => _usDayOk(v) ? v : null,
  'jb.': (v) => _usInt(v, 0, 1e6) ? v : null,
  'lm.': (v) => _usInt(v, 0, 1) ? v : null,
  'sc.': (v) => _usPick(v, { d: _usDayOk, s: _usOne }),
  'sd.': (v) => _usDayOk(v) ? v : null,
  'cd.': (v) => _usPick(v, { d: _usDayOk, b: _usTag }),
  'pk.': (v) => { const r = _usPick(v, { d: _usDayOk, t: _usId, b: _usTag, dn: _usOne, x: (x) => _usInt(x, 0, 10000), y: (x) => _usInt(x, 0, 10000), w: (x) => typeof x === 'string' }); if (r && r.w !== undefined) { r.w = usText(r.w); if (!r.w) delete r.w; } return r; },
  'ti.': (v) => _usPick(v, { k: (x) => US_KNOTS.includes(x), d: _usDayOk, b: _usTag, ok: _usOne }),
  'tr.': (v) => { const r = _usPick(v, { n: (x) => _usInt(x, -9, 20), d: _usDayOk, r: (x) => typeof x === 'string' && /^[a-z,]{0,60}$/.test(x), f: _usObj }); if (r && r.f) { const f = {}; let n = 0; for (const k of Object.keys(r.f)) if (_usTag(k) && _usInt(r.f[k], -99, 999) && n++ < 8) f[k] = r.f[k]; r.f = f; } return r; },
  'go.': (v) => _usPick(v, { d: _usDayOk, b: _usTag, s: _usOne }),
  'so.': (v) => _usPick(v, { d: _usDayOk, n: (x) => _usInt(x, 0, 99999), b: _usTag }),
  'st.': (v) => _usPick(v, { lamp: _usId, bell: _usId, handle: _usId, coat: _usId, laugh: _usId, b: _usTag }),
  'fl.': (v) => _usId(v, 20) ? v : null,
  'lt.': (v) => ['sent', 'read', 'kept', 'held'].includes(v) ? v : null,
  'sy.': (v) => _usDayOk(v) ? v : null,
});
function _usRowSpec(k) { if (typeof k !== 'string' || k.length > 64) return null; const i = k.indexOf('.'); if (i < 0) return Object.prototype.hasOwnProperty.call(US_ROW, k) ? US_ROW[k] : null; const p = k.slice(0, i + 1), rest = k.slice(i + 1); if (!Object.prototype.hasOwnProperty.call(US_ROW, p)) return null; if (p === 'ti.') { const m = rest.split('~'); return m.length === 2 && _usId(m[0], 24) && _usId(m[1], 24) ? US_ROW[p] : null; } return _usId(rest, 40) ? US_ROW[p] : null; }
/** A row as it may be kept: cleaned, or null when the key or the value is not one of ours. */
function usRowClean(k, v) { const f = _usRowSpec(k); if (!f || v == null) return null; const r = f(v); return r === undefined ? null : r; }
/** What everyone in a garden sees of the story, whatever they chose: the water, the lamps, the season of the village. */
function usRowPublic(k) { return k === 'act' || k === 'wl' || k === 'end' || k.startsWith('lm.'); }
/** One message row, cleaned; null when it is not one. toHost: a visitor asking; otherwise the host telling. */
function usOpClean(op, toHost) {
  if (!_usObj(op) || !(toHost ? US_ASK : US_TOLD).includes(op.o)) return null;
  const out = { o: op.o };
  if (op.k !== undefined) { if (typeof op.k !== 'string' || op.k.length > 64 || !/^[A-Za-z0-9][A-Za-z0-9._~-]*$/.test(op.k)) return null; out.k = op.k; }
  for (const f of ['a', 'b']) if (op[f] !== undefined) { if (!_usId(op[f], 32)) return null; out[f] = op[f]; }
  if (op.n !== undefined) { if (!_usInt(op.n, -1, 1e6)) return null; out.n = op.n; }
  for (const f of ['x', 'y']) if (op[f] !== undefined) { if (!_usInt(op[f], 0, 10000)) return null; out[f] = op[f]; }
  if (op.t !== undefined) { if (typeof op.t !== 'string' || op.t.length > 400) return null; out.t = op.o === 'row' ? op.t : usText(op.t); }
  if (out.o === 'row') { let v; try { v = JSON.parse(out.t); } catch (e) { return null; } const c = out.k ? usRowClean(out.k, v) : null; if (c == null) return null; out.t = JSON.stringify(c); }
  return out;
}
/** A whole message body: every op must be one of ours (the server refuses the message otherwise). Returns why not, or ''. */
function usBodyBad(body, toHost) { if (!_usObj(body) || !Array.isArray(body.ops) || !body.ops.length || body.ops.length > US_OPS_MAX) return 'ops'; for (const o of body.ops) if (!usOpClean(o, toHost)) return 'op'; return ''; }

/* ---------- trust: doors, not numbers ---------- */
const US_WHY = Object.freeze({ visit: 1, post: 1, dull: 1, ask: 1, sit: 1, like: 1, kept: 1, repeat: -4, press: -1, house: -1, pity: -1, sold: -1 });
const US_DOORS = Object.freeze(['shut', 'on the latch', 'ajar', 'open']);
function usDoor(n) { return n >= 8 ? 3 : n >= 4 ? 2 : n >= 1 ? 1 : 0; }
/** Trust moved for a reason, once a day for each reason. Returns the new row, or null when nothing moves. */
function usTrustMove(row, why, day, by) {
  const d = US_WHY[why]; if (!d) return null;
  const r = _usObj(row) ? row : { n: 0 }, used = r.d === day ? String(r.r || '').split(',').filter(Boolean) : []; if (used.includes(why)) return null;
  const f = Object.assign({}, r.f); f[by] = Math.max(-99, Math.min(999, (Number(f[by]) || 0) + d)); const keep = Object.keys(f).sort((a, b) => f[b] - f[a]).slice(0, 8), ff = {}; for (const k of keep) ff[k] = f[k];
  used.push(why); return { n: Math.max(-9, Math.min(20, (Number(r.n) || 0) + d)), d: day, r: used.slice(0, 9).join(','), f: ff };
}
/** The friend someone leans towards: the one who does the things they value. '' when nobody yet. */
function usLean(row) { let b = '', n = 0; if (_usObj(row) && _usObj(row.f)) for (const k of Object.keys(row.f)) if (row.f[k] > n) { n = row.f[k]; b = k; } return b; }

/* ---------- the wall: ties that hold ---------- */
const US_TIES = Object.freeze([
  { a: 'ticket', b: 'calendar', k: 'not', grow: 'toolate' },
  { a: 'marrow', b: 'roundbook', k: 'person', grow: 'notveg' },
  { a: 'page', b: 'logpage', k: 'hand', grow: 'fivefifty' },
  { a: 'minutes', b: 'joke', k: 'time', grow: 'whenjoke' },
  { a: 'chest', b: 'outlatch', k: 'time', grow: 'sawlatch' },
  { a: 'fivefifty', b: 'fivefiftyfive', k: 'time', grow: 'fiveminutes' },
  { a: 'deathbed', b: 'outlatch', k: 'not', grow: '' },
]);
function usTieKey(a, b) { return 'ti.' + [a, b].sort().join('~'); }
function usTieRight(a, b, k) { return US_TIES.find(t => t.k === k && (t.a === a && t.b === b || t.a === b && t.b === a)) || null; }

/* ---------- the letters: whose they are, and what they decide ---------- */
const US_LETTERS = Object.freeze(['quince', 'thistle', 'avens', 'wren', 'isbel']);
/** What each letter's owner wants done, by what has happened. g(k) reads a row. Nobody's letter goes where they do not want it. */
function usLetterWish(id, g) {
  if (id === 'quince') return g('fl.told_quince') === 'yes' ? 'kept' : g('lt.avens') === 'sent' && g('fl.together') === 'yes' ? 'sent' : 'read';
  if (id === 'thistle') return g('fl.latch') === 'herself' ? 'sent' : 'kept';
  if (id === 'avens') return g('fl.toast') === 'public' ? 'read' : 'sent';
  if (id === 'wren') return g('cd.wrenlast') ? 'sent' : 'read';
  return 'sent';
}
/** The ending the letters make: 1 sent, 2 read, 3 kept, 4 given to Cushat. A draw is settled by Perpetua: it is post. */
function usEnding(g) {
  if (g('fl.bag') === 'cushat') return 4;
  const n = { sent: 0, read: 0, kept: 0 }; for (const id of US_LETTERS) { const v = g('lt.' + id) || usLetterWish(id, g); if (n[v] !== undefined) n[v]++; }
  const top = Math.max(n.sent, n.read, n.kept); return n.sent === top ? 1 : n.read === top ? 2 : 3;
}
