/* ============================================================
   FOUR-PLAYER CHESS, the rules (the other games are in 94-garden-zz-tables-0rules.js, which says what each handle does). PURE: no DOM, no garden.

   The board is 14 x 14 with a 3 x 3 corner cut out of each corner: square i = row * 14 + col, row 0 at the top. s.b is 196 letters: '#' a cut corner,
   '.' empty, a..x a piece: 'a' + player * 6 + kind (p n b r q k). Player 0 is at the bottom, 1 on the right, 2 at the top, 3 on the left; go 0, 1, 2, 3.
     s.out    [0, 0, 0, 0]: 1 when that player is out. Their pieces stay as things in the way: they attack nothing and may be taken.
     s.c      castling still open: a letter a..h, player * 2 + (0 the king's side, 1 the queen's side)
     s.h      goes since a pawn moved or something was taken       s.n   how many play (always 4)
   Every man for himself. If it is your go and you have no move, you are out; the last one in wins. A king that is still in is never taken: whoever is in
   check always gets a go to answer it. A pawn turns into a queen by itself on its eighth row. There is no taking in passing.
   ============================================================ */
const _GT4_KINDS = 'pnbrqk', _GT4_VAL = Object.freeze([1, 3, 4.3, 5.2, 10, 0]), _GT4_DIRS = Object.freeze([[1, 1], [1, -1], [-1, 1], [-1, -1], [1, 0], [-1, 0], [0, 1], [0, -1]]);
const _gt4On = (r, c) => r >= 0 && r < 14 && c >= 0 && c < 14 && !((r < 3 || r > 10) && (c < 3 || c > 10));
/** The square f steps out from player p's own edge and x along from their left hand. */
const _gt4At = (p, f, x) => (p === 0 ? (13 - f) * 14 + x : p === 1 ? (13 - x) * 14 + 13 - f : p === 2 ? f * 14 + 13 - x : x * 14 + f);
const _GT4_FWD = Object.freeze([-14, -1, 14, 1]);   // one step ahead, for each player
/* What never changes, worked out once: the lines out of each square, the knight's jumps, whose pawn attacks along which slant, how far out each square is. */
const _GT4_RAY = [], _GT4_JUMP = [], _GT4_OUT = [], _GT4_WORTH = [], _GT4_SLANT = _GT4_FWD.map(f => _GT4_DIRS.map(([y, x], d) => d < 4 && (Math.abs(f) === 14 ? -y * 14 === f : -x === f)));
for (let i = 0; i < 196; i++) {
  const r = Math.floor(i / 14), c = i % 14, on = _gt4On(r, c);
  for (const [y, x] of _GT4_DIRS) { const l = []; for (let k = 1; on && _gt4On(r + y * k, c + x * k); k++) l.push(i + y * k * 14 + x * k); _GT4_RAY.push(l); }
  _GT4_JUMP.push(on ? [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]].filter(([y, x]) => _gt4On(r + y, c + x)).map(([y, x]) => i + y * 14 + x) : []);
}
for (let p = 0; p < 4; p++) { const l = new Int8Array(196); for (let f = 0; f < 14; f++) for (let x = 0; x < 14; x++) l[_gt4At(p, f, x)] = f; _GT4_OUT.push(l); }
/* What a piece is worth where it stands (code 1..24 = 1 + player * 6 + kind): the middle is good, a pawn nearly home is very good, a king is best tucked away. */
_GT4_WORTH.push(new Float64Array(196));
for (let p = 0; p < 4; p++) for (let k = 0; k < 6; k++) {
  const l = new Float64Array(196);
  for (let f = 0; f < 14; f++) for (let x = 0; x < 14; x++) {
    const mid = 6.5 - Math.max(Math.abs(f - 6.5), Math.abs(x - 6.5));
    l[_gt4At(p, f, x)] = _GT4_VAL[k] + (k === 0 ? [0, 0, 0.08, 0.2, 0.45, 1, 2.4, 0][Math.min(7, f)] + (x > 4 && x < 9 && f > 1 ? 0.08 : 0) : k === 1 ? mid * 0.1 : k === 2 ? mid * 0.06 : k === 3 ? (f ? 0.05 : 0) : k === 4 ? mid * 0.02 : f ? -0.35 * Math.min(4, f) : x === 5 || x === 9 ? 0.45 : 0);
  }
  _GT4_WORTH.push(l);
}
/* Castling: the king goes two along, the rook hops over. */
const _GT4_CASTLE = [0, 1, 2, 3].map(p => { const at = (x) => _gt4At(p, 0, x); return [{ k: at(7), to: at(9), by: at(8), r: at(10), free: [at(8), at(9)] }, { k: at(7), to: at(5), by: at(6), r: at(3), free: [at(4), at(5), at(6)] }]; });

/** What a letter of the board is: {p: whose, k: one of 'pnbrqk'}, or null. */
function gt4Piece(ch) { const n = ch ? ch.charCodeAt(0) - 97 : -1; return n >= 0 && n < 24 ? { p: Math.floor(n / 6), k: _GT4_KINDS[n % 6] } : null; }
/** The state as numbers, quick to try moves on. K: where the kings are, V: what each player's pieces are worth. */
function _gt4Open(s) {
  const q = { B: new Int8Array(196), K: [-1, -1, -1, -1], V: [0, 0, 0, 0], out: s.out, c: s.c || '' };
  for (let i = 0; i < 196; i++) { const n = s.b.charCodeAt(i) - 96; if (n < 1 || n > 24) continue; q.B[i] = n; const p = Math.floor((n - 1) / 6); q.V[p] += _GT4_WORTH[n][i]; if ((n - 1) % 6 === 5) q.K[p] = i; }
  return q;
}
/** Is square i attacked by anybody still in, other than p? */
function _gt4Hit(q, i, p) {
  const B = q.B;
  for (const j of _GT4_JUMP[i]) { const n = B[j]; if (n && (n - 1) % 6 === 1) { const w = (n - 2) / 6; if (w !== p && !q.out[w]) return true; } }
  for (let d = 0; d < 8; d++) {
    const l = _GT4_RAY[i * 8 + d];
    for (let k = 0; k < l.length; k++) {
      const n = B[l[k]]; if (!n) continue;
      const w = (n - 1) / 6 | 0, t = (n - 1) % 6; if (w !== p && !q.out[w] && (t === 4 || t === (d < 4 ? 2 : 3) || (k === 0 && (t === 5 || (t === 0 && _GT4_SLANT[w][d]))))) return true;
      break;
    }
  }
  return false;
}
/** Every move of p's, king safety not looked at yet, into L. A move is from + to * 256 + how promising * 65536, so sorting them puts the best captures first. */
function _gt4Raw(q, p, L, takes) {
  const B = q.B, lo = p * 6 + 1, fwd = _GT4_FWD[p], O = _GT4_OUT[p];
  const put = (i, j, k) => { const n = B[j]; if (!n) { if (!takes) L.push(i + j * 256); return true; } const w = (n - 1) / 6 | 0, t = (n - 1) % 6; if (w === p || (t === 5 && !q.out[w])) return false; if (!q.out[w]) L.push(i + j * 256 + (Math.round(_GT4_VAL[t] * 16) + 12 - k * 2) * 65536); else if (!takes) L.push(i + j * 256); return false; };
  for (let i = 3; i < 193; i++) {
    const n = B[i]; if (n < lo || n > lo + 5) continue; const k = n - lo;
    if (k === 0) {
      const f = O[i], j = i + fwd, top = f === 6 ? 144 * 65536 : 0;
      if (f < 13 && !B[j] && (top || !takes)) { L.push(i + j * 256 + top); if (f === 1 && !B[j + fwd]) L.push(i + (j + fwd) * 256); }
      for (let d = 0; d < 4; d++) if (_GT4_SLANT[p][3 - d]) { const l = _GT4_RAY[i * 8 + d]; if (l.length && B[l[0]]) put(i, l[0], 0); }
    } else if (k === 1) for (const j of _GT4_JUMP[i]) put(i, j, 1);
    else {
      for (let d = k === 3 ? 4 : 0; d < (k === 2 ? 4 : 8); d++) { const l = _GT4_RAY[i * 8 + d]; for (let x = 0; x < l.length && put(i, l[x], k) && k !== 5; x++) { /* on along the line */ } }
      if (k === 5 && q.c && !takes) for (let e = 0; e < 2; e++) { const C = _GT4_CASTLE[p][e]; if (i === C.k && q.c.includes('abcdefgh'[p * 2 + e]) && B[C.r] === lo + 3 && C.free.every(j => !B[j]) && !_gt4Hit(q, i, p) && !_gt4Hit(q, C.by, p)) L.push(i + C.to * 256 + 65536); }
    }
  }
  return L;
}
const _gt4Hop = (p, i, j) => { const d = Math.abs(i - j); return d === 2 || d === 28 ? _GT4_CASTLE[p].find(C => C.to === j) : null; };   // (a king only ever goes that far when it castles)
/** Make a move; what comes back undoes it. */
function _gt4Do(q, m) {
  const i = m & 255, j = m >> 8 & 255, n = q.B[i], took = q.B[j], p = (n - 1) / 6 | 0, k = (n - 1) % 6, z = k === 0 && _GT4_OUT[p][j] >= 7 ? n + 4 : n;
  if (took) q.V[(took - 1) / 6 | 0] -= _GT4_WORTH[took][j]; q.V[p] += _GT4_WORTH[z][j] - _GT4_WORTH[n][i]; q.B[i] = 0; q.B[j] = z;
  if (k === 5) { q.K[p] = j; const C = _gt4Hop(p, i, j); if (C) { q.B[C.by] = q.B[C.r]; q.B[C.r] = 0; } }
  return n + took * 256;
}
function _gt4Undo(q, m, u) {
  const i = m & 255, j = m >> 8 & 255, n = u & 255, took = u >> 8, p = (n - 1) / 6 | 0; q.V[p] += _GT4_WORTH[n][i] - _GT4_WORTH[q.B[j]][j]; if (took) q.V[(took - 1) / 6 | 0] += _GT4_WORTH[took][j];
  if ((n - 1) % 6 === 5) { q.K[p] = i; const C = _gt4Hop(p, i, j); if (C) { q.B[C.r] = q.B[C.by]; q.B[C.by] = 0; } } q.B[i] = n; q.B[j] = took;
}
const _gt4Safe = (q, p, m) => { const u = _gt4Do(q, m), ok = !_gt4Hit(q, q.K[p], p); _gt4Undo(q, m, u); return ok; };
const _gt4Legal = (q, p) => _gt4Raw(q, p, [], false).filter(m => _gt4Safe(q, p, m));
const _gt4Any = (q, p) => _gt4Raw(q, p, [], false).some(m => _gt4Safe(q, p, m));
/** Is p's king attacked now by somebody still in? */
function gt4Check(s, p) { if (!s || !s.out || p < 0 || s.out[p]) return false; const q = _gt4Open(s); return q.K[p] >= 0 && _gt4Hit(q, q.K[p], p); }
const _gt4Sq = (i) => 'abcdefghijklmn'[i % 14] + (14 - Math.floor(i / 14));

/** Looking ahead for `me`: my move, then the one reply (by any of the others) that hurts most, then mine again. Quicker than all four in turn, and it sees what hangs. */
function _gt4Think(q, me, foes, till) {
  const w = [0, 1, 0.6, 0.42][foes.length], T = { off: false, n: 0 }, two = foes.length === 1;   // (a rival's loss is worth less to you the more of them there are)
  const worth = () => {
    let v = q.V[me]; for (const p of foes) v -= q.V[p] * w;
    if (two && v > 3) { const a = q.K[me], z = q.K[foes[0]], y = Math.floor(z / 14), x = z % 14; v += Math.max(Math.abs(y - 6.5), Math.abs(x - 6.5)) * 0.12 - Math.max(Math.abs(y - Math.floor(a / 14)), Math.abs(x - a % 14)) * 0.08; }   // (well ahead: drive the last king to the edge)
    return v;
  };
  const list = (mine, takes) => { const L = []; if (mine) _gt4Raw(q, me, L, takes); else for (const p of foes) _gt4Raw(q, p, L, takes); return L.sort((x, y) => y - x); };
  const look = (mine, d, a, b) => {
    if ((++T.n & 127) === 0 && performance.now() > till) T.off = true; if (T.off) return 0;
    const calm = d <= 0; let best = mine ? -Infinity : Infinity, any = false;
    if (calm) {
      if (mine && _gt4Hit(q, q.K[me], me) && !_gt4Any(q, me)) return -900; if (!mine && two && _gt4Hit(q, q.K[foes[0]], foes[0]) && !_gt4Any(q, foes[0])) return 900;
      best = worth(); any = true; if (d <= -4) return best; if (mine) { if (best >= b) return best; if (best > a) a = best; } else { if (best <= a) return best; if (best < b) b = best; }
    }
    for (const m of list(mine, calm)) {
      const u = _gt4Do(q, m), p = ((u & 255) - 1) / 6 | 0; if (_gt4Hit(q, q.K[p], p)) { _gt4Undo(q, m, u); continue; }
      any = true; const v = look(!mine, d - 1, a, b); _gt4Undo(q, m, u); if (T.off) return 0;
      if (mine) { if (v > best) best = v; if (best > a) a = best; } else { if (v < best) best = v; if (best < b) b = best; }
      if (b <= a) break;
    }
    return any ? best : mine ? -1000 - d : 1000 + d;
  };
  T.look = look; return T;
}

const _GT4_ROW = Object.freeze({
  id: 'chess4', name: 'Four-player chess', icon: 'crown', min: 4, max: 4, kind: 'board', blurb: 'Three rivals, one king each, and nobody to trust.',
  how: 'Everybody for themselves, going round clockwise from Red. If it is your go and you have no move, you are out, and your pieces stay where they are, in the way. The last king standing wins. A pawn becomes a queen when it reaches the middle (its eighth row). You can castle, but there is no taking in passing.',
  sides: Object.freeze(['Red', 'Blue', 'Gold', 'Green']),
  make() {
    const b = Array.from({ length: 196 }, (_, i) => (_gt4On(Math.floor(i / 14), i % 14) ? '.' : '#'));
    for (let p = 0; p < 4; p++) for (let x = 0; x < 8; x++) { b[_gt4At(p, 0, x + 3)] = String.fromCharCode(97 + p * 6 + _GT4_KINDS.indexOf('rnbqkbnr'[x])); b[_gt4At(p, 1, x + 3)] = String.fromCharCode(97 + p * 6); }
    return { b: b.join(''), t: 0, out: [0, 0, 0, 0], last: [], h: 0, n: 4, c: 'abcdefgh', end: null, say: '' };
  },
  turn: (s) => (s.end ? -1 : s.t),
  legal: (s) => (s.end ? [] : _gt4Legal(_gt4Open(s), s.t).map(m => (m & 255) + '-' + (m >> 8 & 255))),
  check: (s) => !s.end && gt4Check(s, s.t),
  play(s, mv) {
    if (s.end) return false; const p = s.t, q = _gt4Open(s), m = _gt4Legal(q, p).find(v => (v & 255) + '-' + (v >> 8 & 255) === mv); if (m === undefined) return false;
    const i = m & 255, j = m >> 8 & 255, k = (q.B[i] - 1) % 6, took = q.B[j], hop = k === 5 && _gt4Hop(p, i, j), name = (n) => _GTC_NAMES[_GT4_KINDS[n]]; _gt4Do(q, m);
    s.b = s.b.replace(/[^#]/g, (_, at) => (q.B[at] ? String.fromCharCode(96 + q.B[at]) : '.')); s.last = [i, j]; s.h = k === 0 || took ? 0 : s.h + 1;
    if (s.c) s.c = [...s.c].filter(ch => { const e = ch.charCodeAt(0) - 97, C = _GT4_CASTLE[e >> 1][e & 1]; return i !== C.k && i !== C.r && j !== C.r; }).join('');
    const w = took ? (took - 1) / 6 | 0 : -1, up = k === 0 && (q.B[j] - 1) % 6 === 4;
    s.say = hop ? `{${p}} castled.` : took ? `{${p}}’s ${name(k)} took a ${name((took - 1) % 6)}${s.out[w] ? ' left behind' : ` from {${w}}`}${up ? ' and became a queen' : ''}.` : up ? `{${p}} made a queen.` : `{${p}}: ${name(k)} to ${_gt4Sq(j)}.`;
    // whose go now: anybody who cannot move is out, and it goes on round
    q.c = s.c; s.out = s.out.slice(); q.out = s.out; let t = p, left = 4 - s.out.reduce((a, b) => a + b, 0);
    for (;;) { do t = (t + 1) % 4; while (s.out[t]); if (left < 2 || _gt4Any(q, t)) break; s.say += ` {${t}} is out: ${_gt4Hit(q, q.K[t], t) ? 'checkmate' : 'no move to make'}.`; s.out[t] = 1; left--; }
    s.t = t;
    if (left < 2) s.end = { win: [t], why: 'The last king standing.' };
    else if (!q.B.some(n => n && !s.out[(n - 1) / 6 | 0] && (n - 1) % 6 !== 5)) s.end = { win: [], why: 'Only kings are left. A draw.' };
    else if (s.h >= 120) s.end = { win: [], why: 'A long while and nothing taken. A draw.' };
    else for (let r = 0; r < 4; r++) if (!s.out[r] && _gt4Hit(q, q.K[r], r)) s.say += ` {${r}} is in check.`;
    return true;
  },
  view: (s) => Object.assign({}, s),
  /** Gentle: one move ahead, and now and then it does not look at what can be taken back. Steady: every reply is looked at. Sharp: as deep as it gets in its time. */
  ai(s, p, lv, rnd) {
    if (s.end || s.t !== p) return undefined; const t0 = performance.now(), q = _gt4Open(s), str = (m) => (m & 255) + '-' + (m >> 8 & 255), L = _gt4Legal(q, p); if (L.length < 2) return L.length ? str(L[0]) : undefined;   // clock-ok: only how long it may think
    const foes = [1, 2, 3].map(d => (p + d) % 4).filter(r => !s.out[r]), T = _gt4Think(q, p, foes, t0 + [50, 100, 190][lv]), rash = lv === 0 && rnd() < 0.3, deep = foes.length < 2 ? [3, 4, 9][lv] : [1, 2, 7][lv];   // (with only two left everybody looks further, or it would never finish)
    let R = L.map(m => {
      const u = _gt4Do(q, m), n = u & 255; let x = rnd() * [0.9, 0.15, 0.03][lv];
      if (u > 255 && !s.out[((u >> 8) - 1) / 6 | 0] || (n - 1) % 6 === 0) x += s.h * 0.012;   // (the longer nothing happens, the more it wants something to)
      if (lv && foes.length > 1) foes.forEach((r, at) => { if (_gt4Hit(q, q.K[r], r)) x += _gt4Any(q, r) ? 0.05 : at ? 5 : 14; });   // (a mate on the table: sure when they are next, likely when they are not)
      const v = q.V[p] - foes.reduce((a, r) => a + q.V[r], 0) * 0.42; _gt4Undo(q, m, u); return { m, x, v: v + x };
    }).sort((a, b) => b.v - a.v);
    if (rash) return str(R[0].m);
    for (let d = 1; d <= deep; d++) {
      let top = -Infinity, n = 0;
      for (const r of R) { const u = _gt4Do(q, r.m), v = T.look(false, d - 1, top - r.x, Infinity) + r.x; _gt4Undo(q, r.m, u); if (T.off) break; r.v = v; r.at = n++; if (v > top) top = v; else r.v = Math.min(v, top - 1e-6); }
      if (T.off) { if (n) R = R.slice(0, n).sort((a, b) => b.v - a.v || a.at - b.at); break; }   // (out of time: the best of those it did get to look at)
      R.sort((a, b) => b.v - a.v || a.at - b.at); if (Math.abs(top) > 800) break;
    }
    return str(R[0].m);
  },
  result: (s) => s.end,
});
GT_GAME.set('chess4', _GT4_ROW);
if (!Object.isFrozen(GT_GAMES)) GT_GAMES.splice(GT_GAMES.findIndex(g => g.id === 'chess') + 1, 0, _GT4_ROW);   // (the list has to be left open by 0rules.js for this one to show among the games)
