/* ============================================================
   LAND, BUILDING AND TOWNS OF YOUR OWN, 0: RULES. PURE: no page, no clock, no saved state, no random number that is not a hash.
   The page, the host's page and the local server (lib/friends/live.mjs) run this same file, so a friend's message is checked by the same words everywhere.

   THE ROWS are a flat map owned by the garden (garden.wd: 'fo.<map version>.<key>'). The version is part of the KEY: a row that arrives late from a device
   which still has the old map is found under the old version and moved (foMoveRow), never lost and never mistaken. Places are in CELLS of that map, times 100, whole numbers.
     l.<id> {x, y, m, k, d, b, p}     a patch of land: its first tile in cells (even), its tiles as runs 'row,from,count;...', kind of size, day, buyer's tag, price paid
     e.<id> {n, g, d, b}              the name of an estate (touching patches are one estate; it is kept under its smallest patch id), its boundary: '', 'hedge', 'wall', 'fence'
     t.<id> 'kind|x|y|h|turn|v|s|on|w|b'   one thing: h = hundredths of a unit over what it stands on, turn 0..359 degrees, v its version, s size in percent, on = the thing it stands on, w = length in hundredths, b = who
     w.<id> 'kind|v|w|flags|b|x,y;dx,dy;...'   a line drawn with the pointer: a fence, hedge, wall, path, street, stream. w = width in hundredths of a unit, flags: c curved, o closed
     a.<id> 'kind|v|n|b|x,y;dx,dy;...'         an area: a pond (n = depth in hundredths), a terrace, a bed, a square
     g.<bx>.<by> {h, p}               the ground of 8 x 8 cells: h = 64 letters of height (a = -2.6 .. m = 0 .. y = +2.4, by .2), p = 64 letters of what lies on it ('.' = as it was)
     h.<id> {x, y, t, w, d, f, st, tn, ro, us, nm, dr, op, at, dy, b, s, lk}   a house (see FO_HOUSE)      r.<house>.<n> {k, w, f, l}   a room of it
     s.<id> {n, x, y, d, b, st, fl, so, fe, mo, pp}   a settlement                  v.<id> {s, h, a, c, j, t, m, d, n}   a household that lives there
     k.<house> {p, t, c, g}   a shop its owners run themselves: price 0..2, takings, customers, goods 'item=n,...'
     q.<id> {s, v, k, a, d, st}   what somebody asks for                nw.<day>-<n> {s, k, a, b, n}   a line of news      day {d, n}
   MESSAGES (gl:fo): {ops: [{o, k, b, t}]}. A visitor asks ('set', 'del', 'many', 'do'), the host's page checks, keeps and tells ('row', 'del', 'many', 'no', 'said').
   ============================================================ */
const FO_OPS_MAX = 12, FO_TEXT_MAX = 2700, FO_ROW_MAX = 1500;
const FO_ASK = Object.freeze(['hi', 'set', 'del', 'many', 'do']), FO_TOLD = Object.freeze(['fresh', 'row', 'del', 'many', 'ready', 'no', 'said']);
const FO_KEY = /^(l|e|t|w|a|h|s|v|q|nw|r|g|k|pn|day)(\.[A-Za-z0-9][A-Za-z0-9_-]{0,31}){0,2}$/;
const _foInt = (v, a, b) => Number.isInteger(v) && v >= a && v <= b, _foObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
const _foId = (v, n) => typeof v === 'string' && v.length <= (n || 32) && /^[A-Za-z0-9][A-Za-z0-9_-]*$/.test(v), _foDay = (v) => typeof v === 'string' && /^\d{4}-\d\d-\d\d$/.test(v);
const _foName = (v) => typeof v === 'string' && v.length <= 32 && foText(v, 32) === v, _foAt = (v) => _foInt(v, 0, 99999);
function foText(v, max) { return typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2066-\u2069\ufeff<>]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max || 32) : ''; }
function foHash(s) { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; return h >>> 0; }
function foRoll(s) { return foHash(s) / 4294967296; }
function _foPick(v, spec, need) { if (!_foObj(v)) return null; const o = {}; for (const k of Object.keys(spec)) { if (v[k] === undefined || v[k] === null) continue; if (!spec[k](v[k])) return null; o[k] = v[k]; } for (const k of need || []) if (o[k] === undefined) return null; return o; }

/* ---------- strings: one thing, one line, one area ---------- */
const _FO_PTS = /^\d{1,5},\d{1,5}(;-?\d{1,5},-?\d{1,5}){0,79}$/;
function foThing(s) {
  if (typeof s !== 'string' || s.length > 120) return null; const p = s.split('|'), n = (i, d) => p[i] === undefined || p[i] === '' ? d : /^-?\d{1,5}$/.test(p[i]) ? +p[i] : NaN; if (p.length < 3 || p.length > 10 || !_foId(p[0], 40)) return null;
  const o = { kind: p[0], x: n(1, -1), y: n(2, -1), h: n(3, 0), turn: n(4, 0), v: n(5, 0), s: n(6, 100), on: p[7] || '', w: n(8, 0), b: p[9] || '' };
  if (!_foAt(o.x) || !_foAt(o.y) || !_foInt(o.h, -300, 2000) || !_foInt(o.turn, 0, 359) || !_foInt(o.v, 0, 63) || !_foInt(o.s, 40, 200) || o.on && !_foId(o.on) || !_foInt(o.w, 0, 1200) || o.b && !_foId(o.b, 24)) return null; return o;
}
function foThingStr(o) { const p = [o.kind, Math.round(o.x), Math.round(o.y), Math.round(o.h || 0) || '', ((Math.round(o.turn || 0) % 360) + 360) % 360 || '', o.v || '', o.s && Math.round(o.s) !== 100 ? Math.round(o.s) : '', o.on || '', o.w ? Math.round(o.w) : '', o.b || '']; while (p.length > 3 && p[p.length - 1] === '') p.pop(); return p.join('|'); }
function foPts(s) { if (!_FO_PTS.test(s)) return null; let x = 0, y = 0; const L = s.split(';').map(q => { const [a, b] = q.split(','); x += +a; y += +b; return [x, y]; }); return L.every(p => _foAt(p[0]) && _foAt(p[1])) ? L : null; }
function foPtsStr(L) { let x = 0, y = 0; return L.map(p => { const a = Math.round(p[0]), b = Math.round(p[1]), r = (a - x) + ',' + (b - y); x = a; y = b; return r; }).join(';'); }
function foLine(s) {
  if (typeof s !== 'string' || s.length > 900) return null; const p = s.split('|'); if (p.length !== 6 || !_foId(p[0], 40) || !/^\d{0,2}$/.test(p[1]) || !/^\d{0,4}$/.test(p[2]) || !/^[a-z]{0,4}$/.test(p[3]) || p[4] && !_foId(p[4], 24)) return null;
  const L = foPts(p[5]); return !L || L.length < 2 ? null : { kind: p[0], v: +p[1] || 0, w: +p[2] || 0, fl: p[3], b: p[4], pts: L };
}
function foLineStr(o) { return [o.kind, o.v || '', o.w ? Math.round(o.w) : '', o.fl || '', o.b || '', foPtsStr(o.pts)].join('|'); }
function foArea(s) { if (typeof s !== 'string' || s.length > 900) return null; const p = s.split('|'); if (p.length !== 5 || !_foId(p[0], 40) || !/^\d{0,2}$/.test(p[1]) || !/^\d{0,4}$/.test(p[2]) || p[3] && !_foId(p[3], 24)) return null; const L = foPts(p[4]); return !L || L.length < 3 ? null : { kind: p[0], v: +p[1] || 0, n: +p[2] || 0, b: p[3], pts: L }; }
function foAreaStr(o) { return [o.kind, o.v || '', o.n ? Math.round(o.n) : '', o.b || '', foPtsStr(o.pts)].join('|'); }

/* ---------- land: tiles of 2 x 2 cells ---------- */
const FO_TILE = 2, FO_LAND_MAX = 480;      // cells a side; tiles in one patch
function foRuns(s) { if (typeof s !== 'string' || s.length > 1200 || !/^\d{1,2},\d{1,2},\d{1,2}(;\d{1,2},\d{1,2},\d{1,2})*$/.test(s)) return null; const T = []; for (const q of s.split(';')) { const [r, f, n] = q.split(',').map(Number); if (!n) return null; for (let i = 0; i < n; i++) T.push([f + i, r]); if (T.length > FO_LAND_MAX) return null; } return T; }
/** Tiles [[tx, ty], ...] (world tiles) -> {x, y, m}. */
function foLandOf(tiles) { let x = 1e9, y = 1e9; for (const t of tiles) { x = Math.min(x, t[0]); y = Math.min(y, t[1]); } const by = new Map(); for (const [a, b] of tiles) (by.get(b - y) || by.set(b - y, new Set()).get(b - y)).add(a - x); const R = []; for (const r of [...by.keys()].sort((a, b) => a - b)) { const c = [...by.get(r)].sort((a, b) => a - b); for (let i = 0; i < c.length;) { let j = i; while (j + 1 < c.length && c[j + 1] === c[j] + 1) j++; R.push(r + ',' + c[i] + ',' + (j - i + 1)); i = j + 1; } } return { x: x * FO_TILE, y: y * FO_TILE, m: R.join(';') }; }
/** A patch's tiles in world tiles. */
function foTiles(l) { return (foRuns(l.m) || []).map(t => [t[0] + l.x / FO_TILE, t[1] + l.y / FO_TILE]); }
/** The sizes on offer. r: tiles from the middle; price: the full price (foCost makes it small while everything is cheap). */
const FO_SIZES = Object.freeze([
  { id: 'cottage', name: 'Cottage garden', rx: 3, ry: 3.6, price: 260, say: 'A house, a bench and more beans than you can eat.' },
  { id: 'plot', name: 'Smallholding', rx: 4.6, ry: 5.6, price: 620, say: 'A house, an orchard corner and room to be wrong about the shed.' },
  { id: 'orchard', name: 'Orchard', rx: 6.6, ry: 8, price: 1250, say: 'Thirty trees, or a very small village.' },
  { id: 'field', name: 'Field', rx: 9.2, ry: 11.4, price: 2400, say: 'Enough for a street with houses on both sides.' },
]);
const FO_SIZE = Object.freeze(Object.fromEntries(FO_SIZES.map(s => [s.id, s])));

/* ---------- a house ---------- */
const FO_HOUSE = Object.freeze({ x: _foAt, y: _foAt, t: (v) => _foInt(v, 0, 359), w: (v) => _foInt(v, 300, 1400), d: (v) => _foInt(v, 300, 1200), f: (v) => _foInt(v, 1, 5), st: _foId, tn: (v) => _foInt(v, 0, 11), ro: _foId, us: _foId, lo: _foId, nm: _foName, dr: (v) => _foInt(v, 0, 3), op: (v) => typeof v === 'string' && /^[a-z0-9=,-]{0,120}$/.test(v), at: (v) => _foInt(v, 0, 9e12), dy: _foDay, b: (v) => _foId(v, 24), s: _foId, lk: (v) => v === '' || _foId(v), sh: (v) => _foInt(v, 0, 3) });
/** A house's extras, 'bay=1,arcade' <-> {bay: 1, arcade: 1}. */
function foOpts(s) { const o = {}; for (const q of String(s || '').split(',')) { if (!q) continue; const [k, v] = q.split('='); o[k] = v === undefined ? 1 : /^\d+$/.test(v) ? +v : v; } return o; }
function foOptsStr(o) { return Object.keys(o).filter(k => o[k]).sort().map(k => o[k] === 1 || o[k] === true ? k : k + '=' + o[k]).join(','); }
/** The shapes of a house's ground: how far each corner comes in, as a part of the width: [front left, front right, back right, back left]. Always four corners, never hollow. */
const FO_SHAPES = Object.freeze([['Square', [0, 0, 0, 0]], ['Slanting left side', [0, 0, 0, .2]], ['Slanting right side', [0, 0, .2, 0]], ['Wider at the front', [0, 0, .13, .13]]]);
/** Its four corners in cells * 1 (not hundredths): front left, front right, back right, back left, as somebody in front sees it. turn 0 = the front looks south. */
function foHousePoly(h) { const a = -h.t * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), W = h.w / 200, D = h.d / 200, X = h.x / 100, Z = h.y / 125, K = (FO_SHAPES[h.sh | 0] || FO_SHAPES[0])[1], P = [[-W + K[0] * 2 * W, D], [W - K[1] * 2 * W, D], [W - K[2] * 2 * W, -D], [-W + K[3] * 2 * W, -D]]; return P.map(([u, v]) => [X + u * c + v * s, (Z - u * s + v * c) / .8]); }

/* ---------- every row ---------- */
const FO_ROW = Object.freeze({
  l: (v) => { const r = _foPick(v, { x: (n) => _foInt(n, 0, 4000) && n % 2 === 0, y: (n) => _foInt(n, 0, 4000) && n % 2 === 0, m: (s) => !!foRuns(s), k: (q) => _foId(q, 16), d: _foDay, b: (q) => _foId(q, 24), p: (n) => _foInt(n, 0, 99999) }, ['x', 'y', 'm']); return r; },
  e: (v) => _foPick(v, { n: _foName, g: (q) => q === '' || _foId(q, 24), d: _foDay, b: (q) => _foId(q, 24) }),
  t: (v) => (foThing(v) ? v : null), w: (v) => (foLine(v) ? v : null), a: (v) => (foArea(v) ? v : null),
  g: (v) => { const r = _foPick(v, { h: (s) => /^[a-y]{64}$/.test(s), p: (s) => /^[.a-z]{64}$/.test(s) }); return r && (r.h || r.p) ? r : null; },
  h: (v) => _foPick(v, FO_HOUSE, ['x', 'y', 't', 'w', 'd', 'f', 'st']),
  r: (v) => _foPick(v, { k: _foId, w: _foId, f: _foId, n: _foName, x: (n) => _foInt(n, 0, 12), wp: _foId, c: _foId, i: (q) => typeof q === 'string' && /^[a-z0-9:;-]{0,1200}$/.test(q) }),   // wp: paper, f: floor, c: cloth, i: what was moved, taken away and brought in (67b-city-5mine.js)
  s: (v) => _foPick(v, { n: _foName, x: _foAt, y: _foAt, d: _foDay, b: (q) => _foId(q, 24), st: (n) => _foInt(n, 0, 6), fl: (q) => typeof q === 'string' && /^[a-z0-9.-]{0,40}$/.test(q), so: (n) => _foInt(n, 0, 999999), fe: (q) => typeof q === 'string' && /^\d\d-\d\d$/.test(q), mo: (n) => _foInt(n, 0, 100), pp: (n) => _foInt(n, 0, 9999), c: (n) => _foInt(n, 0, 999999), lo: (q) => typeof q === 'string' && /^[a-z-]{0,24}$/.test(q) }, ['n', 'x', 'y']),
  v: (v) => _foPick(v, { s: _foId, h: _foId, a: (n) => _foInt(n, 0, 1e9), c: (n) => _foInt(n, 1, 6), j: _foId, t: (q) => _foId(q, 40), m: (n) => _foInt(n, 0, 100), d: _foDay, n: _foName, o: (q) => q === '' || _foId(q), l: _foId, w: _foId, u: (n) => _foInt(n, 0, 99) }, ['s', 'n']),
  q: (v) => _foPick(v, { s: _foId, v: _foId, k: _foId, a: _foId, d: _foDay, st: (n) => _foInt(n, 0, 3), n: (n) => _foInt(n, 0, 999) }, ['s', 'k']),
  k: (v) => _foPick(v, { p: (n) => _foInt(n, 0, 2), t: (n) => _foInt(n, 0, 999999), c: (n) => _foInt(n, 0, 99999), g: (q) => typeof q === 'string' && /^[a-z0-9:=,_-]{0,240}$/i.test(q) }),
  nw: (v) => _foPick(v, { s: _foId, k: _foId, a: _foName, b: _foName, n: (n) => _foInt(n, -99999, 99999) }, ['k']),
  pn: (v) => _foPick(v, { x: _foAt, y: _foAt, n: _foName, i: (q) => typeof q === 'string' && /^[a-z0-9-]{0,20}$/.test(q), d: _foDay, b: (q) => _foId(q, 24) }, ['x', 'y']),   // a pin on the town map (94-garden-zz-9townmap-0data.js)
  day: (v) => _foPick(v, { d: _foDay, n: (n) => _foInt(n, 0, 99999) }),
});
function foRowClean(k, v) { if (typeof k !== 'string' || k.length > 70 || !FO_KEY.test(k) || v == null) return null; const p = k.split('.'), f = FO_ROW[p[0]]; if (!f || p.length !== (p[0] === 'day' ? 1 : p[0] === 'g' || p[0] === 'r' ? 3 : 2)) return null; if (p[0] === 'g' && !(/^\d{1,3}$/.test(p[1]) && /^\d{1,3}$/.test(p[2]))) return null; const r = f(v); return r == null || JSON.stringify(r).length > FO_ROW_MAX ? null : r; }
/** A list of rows in one message: [[key, value or null], ...] */
function _foMany(t) { let v; try { v = JSON.parse(t); } catch (e) { return null; } if (!Array.isArray(v) || !v.length || v.length > 120) return null; const out = []; for (const q of v) { if (!Array.isArray(q) || q.length !== 2 || typeof q[0] !== 'string' || !FO_KEY.test(q[0])) return null; if (q[1] === null) { out.push([q[0], null]); continue; } const c = foRowClean(q[0], q[1]); if (c == null) return null; out.push([q[0], c]); } return out; }
/** The verbs of 'do': small asks which only the host's page can answer. */
const FO_DO = Object.freeze(['found', 'talk', 'grant', 'refuse', 'flag', 'name', 'feast', 'song', 'settle', 'evict', 'shop', 'buy', 'council', 'fund', 'stage']);
function foOpClean(op, toHost) {
  if (!_foObj(op) || !(toHost ? FO_ASK : FO_TOLD).includes(op.o)) return null; const out = { o: op.o };
  if (op.k !== undefined) { if (typeof op.k !== 'string' || op.k.length > 70) return null; out.k = op.k; } if (op.b !== undefined) { if (!_foId(op.b, 40)) return null; out.b = op.b; }
  if (op.t !== undefined) { if (typeof op.t !== 'string' || op.t.length > FO_TEXT_MAX) return null; out.t = op.t; }
  if (op.o === 'set' || op.o === 'row') { let v; try { v = JSON.parse(out.t); } catch (e) { return null; } const c = foRowClean(out.k, v); if (c == null) return null; out.t = JSON.stringify(c); }
  else if (op.o === 'del') { if (!out.k || !FO_KEY.test(out.k)) return null; }
  else if (op.o === 'many') { const m = out.t ? _foMany(out.t) : null; if (!m) return null; out.t = JSON.stringify(m); }
  else if (op.o === 'do') { if (!FO_DO.includes(out.k)) return null; if (out.t !== undefined) { let v; try { v = JSON.parse(out.t); } catch (e) { return null; } if (!_foObj(v) || Object.keys(v).length > 8 || !Object.keys(v).every(q => _foId(q, 12) && (typeof v[q] === 'number' ? Number.isFinite(v[q]) && Math.abs(v[q]) < 1e7 : typeof v[q] === 'string' && foText(v[q], 60) === v[q]))) return null; } }
  else if (out.t !== undefined) out.t = foText(out.t, 200); return out;
}
/** Why a whole message body is not one, or ''. (The server refuses it then.) */
function foBodyBad(body, toHost) { if (!_foObj(body) || !Array.isArray(body.ops) || !body.ops.length || body.ops.length > FO_OPS_MAX) return 'ops'; for (const o of body.ops) if (!foOpClean(o, toHost)) return 'op'; return ''; }

/* ---------- when the map changes: a row of version a as a row of version b ---------- */
/** How far everything that existed moved, in cells, from one map to the next. */
const FO_SHIFT = Object.freeze({ '6>7': [40, 112] });
function foMoveKey(k, dx, dy) { const p = k.split('.'); if (p[0] === 'g') return dx % 8 || dy % 8 ? '' : 'g.' + (+p[1] + dx / 8) + '.' + (+p[2] + dy / 8); return k; }
function foMoveRow(k, v, dx, dy) {
  const p = k.split('.')[0], X = dx * 100, Y = dy * 100; if (p === 'l') return Object.assign({}, v, { x: v.x + dx, y: v.y + dy }); if (p === 'h' || p === 's' || p === 'pn') return Object.assign({}, v, { x: v.x + X, y: v.y + Y });
  const S = p === 't' ? [foThing, foThingStr] : p === 'w' ? [foLine, foLineStr] : p === 'a' ? [foArea, foAreaStr] : null; if (!S) return v; const o = S[0](v); if (!o) return v; if (o.pts) o.pts = o.pts.map(q => [q[0] + X, q[1] + Y]); else { o.x += X; o.y += Y; } return S[1](o);
}
/** Moves every 'fo.<v>.' row of a wd map up to version `to`. Changes W; says how many. Used by lib/garden-move.mjs and by the page whenever it meets an old row. */
function foMoveAll(W, to) {
  let n = 0; const L = new Map(); for (const key of Object.keys(W)) { const m = /^fo\.(\d+)\.(.+)$/.exec(key); if (!m || +m[1] >= to || W[key] == null) continue; let k = m[2], v = W[key], ok = true; for (let q = +m[1]; q < to; q++) { const s = FO_SHIFT[q + '>' + (q + 1)] || [0, 0], k2 = foMoveKey(k, s[0], s[1]); if (!k2) { /* ground that does not fall into whole blocks is dealt out cell by cell */ let X = 0, Y = 0; for (let z = q; z < to; z++) { const e = FO_SHIFT[z + '>' + (z + 1)] || [0, 0]; X += e[0]; Y += e[1]; } const p = k.split('.'); for (let i = 0; i < 64; i++) { const h = v.h ? v.h[i] : 'm', c = v.p ? v.p[i] : '.'; if (h === 'm' && c === '.') continue; const x = +p[1] * 8 + (i & 7) + X, y = +p[2] * 8 + (i >> 3) + Y; if (x < 0 || y < 0) continue; const b = 'g.' + (x >> 3) + '.' + (y >> 3), r = L.get(b) || { h: Array(64).fill('m'), p: Array(64).fill('.') }, j = (y & 7) * 8 + (x & 7); r.h[j] = h; r.p[j] = c; L.set(b, r); } delete W[key]; n++; ok = false; break; } v = foMoveRow(k, v, s[0], s[1]); k = k2; } if (!ok) continue; const nk = 'fo.' + to + '.' + k; if (W[nk] == null) W[nk] = v; delete W[key]; n++; } for (const [b, r] of L) { const nk = 'fo.' + to + '.' + b, o = {}; if (r.h.some(q => q !== 'm')) o.h = r.h.join(''); if (r.p.some(q => q !== '.')) o.p = r.p.join(''); if (W[nk] == null) W[nk] = o; } return n;
}

/* ---------- prices: the full table. foCost(n) is what is asked today ---------- */
const FO_PRICE = Object.freeze({ thing: 12, big: 60, lamp: 24, tree: 18, plant: 3, line: 4, hedge: 5, wall: 9, path: 3, street: 14, stream: 10, pond: 16, ground: 2, paint: 1, area: 5, house: 320, floor: 140, room: 90, extra: 45, settlement: 500 });
