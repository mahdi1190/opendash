/* ============================================================
   TABLE GAMES, the rules (docs/dev/GARDEN_TABLES.md). PURE: no DOM, no garden, no clock. One row a game, all with the same handles, so the
   table (94-garden-zz-tables-1core.js), its cards (2ui.js) and the board drawn in the world (src/vale3d/79-zz-tables.js) know no game by name.

     GT_GAMES / GT_GAME.get(id)   {id, name, icon, min, max, kind, blurb, how, ...}
       make(n, rnd, o)            a fresh state for n players (o.chips: what each has in front of them). Small, and safe as JSON.
       turn(s)                    whose go it is (a player's number), -1 when it is over
       legal(s)                   every move there is now, as short strings
       play(s, mv, rnd)           makes it (changes s); false when it is not legal
       view(s, p)                 what player p may see (-1: somebody watching): no deck, nobody else's hand
       ai(s, p, lv, rnd)          a move for player p; lv 0 gentle, 1 steady, 2 sharp. It looks only at what p may see.
       think(s, p, skill)         only some: a better move, found in a worker (a promise; null: ai() plays it). skill 1 to 10
       result(s)                  null, or {win: [players], why: 'words'}
     s.last                       the last move's squares, to light up       s.say   what just happened, in words ({p} is a player's number)
   Cards are 0..51: the rank is c % 13 (0 a two, 12 an ace), the suit is c / 13 (spades, hearts, diamonds, clubs).
   Acorns are only for the table. Playing for coins is the table's business (STAKES in 1core.js): nothing here knows about it.
   ============================================================ */
const GT_RANKS = Object.freeze(['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A']);
const GT_SUITS = Object.freeze(['♠', '♥', '♦', '♣']);
const gtRank = (c) => c % 13, gtSuit = (c) => Math.floor(c / 13), gtCard = (c) => GT_RANKS[gtRank(c)] + GT_SUITS[gtSuit(c)];
const _gtPick = (l, rnd) => l[Math.min(l.length - 1, Math.floor(rnd() * l.length))];
function _gtShuffle(l, rnd) { for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; }
const _gtDeck = (rnd) => _gtShuffle(Array.from({ length: 52 }, (_, i) => i), rnd);
const _gtCopy = (s) => JSON.parse(JSON.stringify(s));
/** The best move by looking ahead, for a game of two with everything on the table. score(s, p): how good s is for p. Stops at `ms`. */
function _gtSearch(G, s, p, o, rnd) {
  const t0 = Date.now(), over = () => Date.now() - t0 > o.ms;   // clock-ok: only how long it may think
  const look = (q, d, a, b) => {
    const r = G.result(q); if (r) return r.win.length ? (r.win.includes(p) ? 1e6 + d : -1e6 - d) : 0;
    if (d <= 0 || over()) return G.score(q, p);
    const mine = G.turn(q) === p; let best = mine ? -Infinity : Infinity;
    for (const m of G.order ? G.order(q, G.legal(q)) : G.legal(q)) {
      const c = _gtCopy(q); G.play(c, m, rnd); const v = look(c, d - 1, a, b);
      if (mine) { if (v > best) best = v; if (best > a) a = best; } else { if (v < best) best = v; if (best < b) b = best; }
      if (b <= a) break;
    }
    return best;
  };
  let L = G.order ? G.order(s, G.legal(s)) : G.legal(s); if (L.length < 2) return L[0];
  let pick = L[0];
  for (let d = 1; d <= o.depth; d++) {
    const row = []; let a = -Infinity;
    for (const m of L) { const c = _gtCopy(s); G.play(c, m, rnd); const v = look(c, d - 1, a - (o.slack || 0) - 1, Infinity) + rnd() * 0.01; if (over() && d > 1) break; row.push([v, m]); if (v > a) a = v; }
    if (row.length < L.length && d > 1) break;
    row.sort((x, y) => y[0] - x[0]); L = row.map(r => r[1]);
    const near = o.slack ? row.filter(r => r[0] >= row[0][0] - o.slack) : row.slice(0, 1); pick = _gtPick(near, rnd)[1];
    if (Math.abs(row[0][0]) > 9e5) break;
  }
  return pick;
}
const _GT_THINK = Object.freeze([{ depth: 1, ms: 60, slack: 1.2 }, { depth: 2, ms: 110, slack: 0.25 }, { depth: 5, ms: 220, slack: 0 }]);
const GT_GAMES = [];

/* ---------- chess: b is 64 letters from a8 to h1, capitals are player 0 (white) ---------- */
const _GTC_VAL = Object.freeze({ p: 1, n: 3.1, b: 3.25, r: 5, q: 9.2, k: 0 });
const _gtcMine = (ch, w) => ch !== '.' && (ch === ch.toUpperCase()) === w;
const _GTC_N = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]], _GTC_D = [[1, 1], [1, -1], [-1, 1], [-1, -1]], _GTC_S = [[1, 0], [-1, 0], [0, 1], [0, -1]];
/** Is square i attacked by the side w? */
function _gtcHit(b, i, w) {
  const r = i >> 3, c = i & 7, at = (y, x) => (y >= 0 && y < 8 && x >= 0 && x < 8 ? b[y * 8 + x] : ''), is = (ch, l) => !!ch && ch !== '.' && _gtcMine(ch, w) && l.includes(ch.toLowerCase());
  const pr = w ? r + 1 : r - 1; if (is(at(pr, c - 1), 'p') || is(at(pr, c + 1), 'p')) return true;
  for (const [y, x] of _GTC_N) if (is(at(r + y, c + x), 'n')) return true;
  for (const [D, l] of [[_GTC_D, 'bq'], [_GTC_S, 'rq']]) for (const [y, x] of D) for (let k = 1; k < 8; k++) { const ch = at(r + y * k, c + x * k); if (!ch) break; if (k === 1 && is(ch, 'k')) return true; if (ch !== '.') { if (is(ch, l)) return true; break; } }
  return false;
}
function _gtcRaw(s) {
  const b = s.b, w = s.t === 0, out = [];
  for (let i = 0; i < 64; i++) {
    const ch = b[i]; if (!_gtcMine(ch, w)) continue; const r = i >> 3, c = i & 7, k = ch.toLowerCase();
    const put = (y, x) => { if (y < 0 || y > 7 || x < 0 || x > 7) return false; const q = b[y * 8 + x]; if (_gtcMine(q, w)) return false; out.push(i + '-' + (y * 8 + x)); return q === '.'; };
    if (k === 'p') {
      const d = w ? -1 : 1, last = w ? 0 : 7, add = (j) => { if ((j >> 3) === last) for (const q of 'qrbn') out.push(i + '-' + j + q); else out.push(i + '-' + j); };
      const f = i + d * 8; if (b[f] === '.') { add(f); if (r === (w ? 6 : 1) && b[f + d * 8] === '.') out.push(i + '-' + (f + d * 8)); }
      for (const x of [c - 1, c + 1]) if (x >= 0 && x < 8) { const j = f - c + x; if (_gtcMine(b[j], !w) || j === s.ep) add(j); }
    } else if (k === 'n') for (const [y, x] of _GTC_N) put(r + y, c + x);
    else if (k === 'k') {
      for (const [y, x] of _GTC_D.concat(_GTC_S)) put(r + y, c + x);
      const h = w ? 56 : 0, ks = w ? 'K' : 'k', qs = w ? 'Q' : 'q';
      if (i === h + 4 && (s.c.includes(ks) || s.c.includes(qs)) && !_gtcHit(b, i, !w)) {
        if (s.c.includes(ks) && b[h + 5] === '.' && b[h + 6] === '.' && !_gtcHit(b, h + 5, !w)) out.push(i + '-' + (h + 6));
        if (s.c.includes(qs) && b[h + 1] === '.' && b[h + 2] === '.' && b[h + 3] === '.' && !_gtcHit(b, h + 3, !w)) out.push(i + '-' + (h + 2));
      }
    } else for (const [y, x] of (k === 'b' ? _GTC_D : k === 'r' ? _GTC_S : _GTC_D.concat(_GTC_S))) for (let q = 1; q < 8 && put(r + y * q, c + x * q); q++) { /* on along the line */ }
  }
  return out;
}
/** The board after a move, with nothing checked: {b, ep, c, took, pawn}. */
function _gtcAfter(s, mv) {
  const [a, z] = mv.split('-'), i = Number(a), j = parseInt(z, 10), up = z.replace(/\d+/, ''), b = s.b.split(''), ch = b[i], w = s.t === 0; let took = b[j], ep = -1, c = s.c;
  b[i] = '.'; b[j] = up ? (w ? up.toUpperCase() : up) : ch; const pawn = ch.toLowerCase() === 'p';
  if (pawn && j === s.ep && took === '.') { const q = j + (w ? 8 : -8); took = b[q]; b[q] = '.'; }
  if (pawn && Math.abs(i - j) === 16) ep = (i + j) / 2;
  if (ch.toLowerCase() === 'k') { if (j - i === 2) { b[j - 1] = b[j + 1]; b[j + 1] = '.'; } else if (i - j === 2) { b[j + 1] = b[j - 2]; b[j - 2] = '.'; } c = c.replace(w ? /[KQ]/g : /[kq]/g, ''); }
  for (const [q, l] of [[63, 'K'], [56, 'Q'], [7, 'k'], [0, 'q']]) if (i === q || j === q) c = c.replace(l, '');
  return { b: b.join(''), ep, c, took, pawn, up };
}
const _gtSq = (i) => 'abcdefgh'[i & 7] + (8 - (i >> 3));
const _GTC_NAMES = Object.freeze({ p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' });
GT_GAMES.push({
  id: 'chess', name: 'Chess', icon: 'crown', min: 2, max: 2, kind: 'board', blurb: 'The long one. Bring a biscuit.',
  how: 'Trap the other king so it cannot get away. Pick a piece to see where it can go. White moves first.',
  sides: ['White', 'Black'],
  make: () => ({ b: 'rnbqkbnrpppppppp' + '.'.repeat(32) + 'PPPPPPPPRNBQKBNR', t: 0, c: 'KQkq', ep: -1, h: 0, seen: {}, end: null, last: [] }),
  turn: (s) => (s.end ? -1 : s.t),
  legal(s) { if (s.end) return []; const w = s.t === 0; return _gtcRaw(s).filter(m => { const q = _gtcAfter(s, m); return !_gtcHit(q.b, q.b.indexOf(w ? 'K' : 'k'), !w); }); },
  check: (s) => !s.end && _gtcHit(s.b, s.b.indexOf(s.t === 0 ? 'K' : 'k'), s.t !== 0) || !!(s.end && s.end.mate),
  play(s, mv) {
    if (!this.legal(s).includes(mv)) return false;
    const q = _gtcAfter(s, mv), p = s.t, i = Number(mv.split('-')[0]), j = parseInt(mv.split('-')[1], 10), ch = s.b[i].toLowerCase();
    Object.assign(s, { b: q.b, ep: q.ep, c: q.c, t: 1 - p, last: [i, j] }); s.h = q.pawn || q.took !== '.' ? 0 : s.h + 1;
    s.say = q.up ? `{${p}} made a ${_GTC_NAMES[q.up]}.` : q.took !== '.' ? `{${p}}’s ${_GTC_NAMES[ch]} took a ${_GTC_NAMES[q.took.toLowerCase()]}.` : Math.abs(i - j) === 2 && ch === 'k' ? `{${p}} castled.` : `{${p}}: ${_GTC_NAMES[ch]} to ${_gtSq(j)}.`;
    const key = s.b + s.t + s.c + (s.ep >= 0 && this.legal(s).some(m => m.endsWith('-' + s.ep) && s.b[Number(m.split('-')[0])].toLowerCase() === 'p') ? s.ep : ''); if (s.h === 0) s.seen = {}; s.seen = s.seen || {}; s.seen[key] = (s.seen[key] || 0) + 1;
    const men = s.b.replace(/[.kK]/g, ''), chk = this.check(s);
    if (!this.legal(s).length) s.end = chk ? { win: [p], why: 'Checkmate.', mate: 1 } : { win: [], why: 'Stalemate: there is nowhere left to go, and nobody is in check.' };
    else if (s.seen[key] >= 3) s.end = { win: [], why: 'The same position three times. A draw.' };
    else if (s.h >= 100) s.end = { win: [], why: 'Fifty moves each and nothing taken. A draw.' };
    else if (men === '' || /^[bnBN]$/.test(men)) s.end = { win: [], why: 'There is not enough left on the board to win with. A draw.' };
    else if (chk) s.say += ' Check.';
    return true;
  },
  view(s) { const q = Object.assign({}, s); delete q.seen; return q; },
  score(s, p) {
    let v = 0; for (let i = 0; i < 64; i++) { const ch = s.b[i]; if (ch === '.') continue; const w = ch === ch.toUpperCase(), k = ch.toLowerCase(), r = i >> 3, c = i & 7, mid = 3.5 - Math.max(Math.abs(c - 3.5), Math.abs(r - 3.5)); const up = w ? 6 - r : r - 1; v += (w ? 1 : -1) * (_GTC_VAL[k] + (k === 'p' ? up * 0.06 + (c > 1 && c < 6 ? mid * 0.05 : 0) : k === 'n' || k === 'b' ? mid * 0.11 : k === 'k' ? (r === (w ? 7 : 0) && (c === 6 || c === 2) ? 0.35 : -mid * 0.06) : 0)); }
    return p === 0 ? v : -v;
  },
  order: (s, L) => L.map(m => { const [a, z] = m.split('-'), t = s.b[parseInt(z, 10)]; return [t === '.' ? 0 : 10 * _GTC_VAL[t.toLowerCase()] - _GTC_VAL[s.b[Number(a)].toLowerCase()] + 1, m]; }).sort((x, y) => y[0] - x[0]).map(q => q[1]),
  ai(s, p, lv, rnd) {
    // (one ply past a capture is what it misses: the reply is always looked at, so nobody at the table gives a queen away, except the gentle ones, now and then)
    const o = [{ depth: 1, ms: 80, slack: 0.9 }, { depth: 2, ms: 220, slack: 0.12 }, { depth: 4, ms: 420, slack: 0 }][lv]; if (lv === 0 && rnd() < 0.6) return _gtSearch(this, s, p, { depth: 2, ms: 160, slack: 0.6 }, rnd); return _gtSearch(this, s, p, o, rnd);
  },
  result: (s) => s.end,
});

/* ---------- draughts: 64 letters, m M player 0 (from the bottom), o O player 1; capitals are kings ---------- */
function _gtdFrom(s, i, jumps) {
  const b = s.b, ch = b[i], mine = s.t === 0 ? 'mM' : 'oO', foe = s.t === 0 ? 'oO' : 'mM', out = []; if (!mine.includes(ch)) return out;
  const r = i >> 3, c = i & 7, up = s.t === 0 ? -1 : 1;
  for (const y of ch === ch.toUpperCase() ? [-1, 1] : [up]) for (const x of [-1, 1]) {
    const r1 = r + y, c1 = c + x, r2 = r + 2 * y, c2 = c + 2 * x;
    if (jumps) { if (r2 >= 0 && r2 < 8 && c2 >= 0 && c2 < 8 && foe.includes(b[r1 * 8 + c1]) && b[r2 * 8 + c2] === '.') out.push(i + '-' + (r2 * 8 + c2)); } else if (r1 >= 0 && r1 < 8 && c1 >= 0 && c1 < 8 && b[r1 * 8 + c1] === '.') out.push(i + '-' + (r1 * 8 + c1));
  }
  return out;
}
GT_GAMES.push({
  id: 'draughts', name: 'Checkers', icon: 'circle-dot', min: 2, max: 2, kind: 'board', blurb: 'Hop over them. Keep hopping.',
  how: 'Move diagonally. If you can take a piece you must, and keep going while there is another to take. Reach the far side to make a king.',
  sides: ['Red', 'Cream'],
  make() { let b = ''; for (let i = 0; i < 64; i++) { const r = i >> 3, dark = (r + (i & 7)) % 2; b += dark && r < 3 ? 'o' : dark && r > 4 ? 'm' : '.'; } return { b, t: 0, mid: -1, h: 0, end: null, last: [] }; },
  turn: (s) => (s.end ? -1 : s.t),
  legal(s) { if (s.end) return []; if (s.mid >= 0) return _gtdFrom(s, s.mid, true); const J = [], M = []; for (let i = 0; i < 64; i++) { J.push(..._gtdFrom(s, i, true)); if (!J.length) M.push(..._gtdFrom(s, i, false)); } return J.length ? J : M; },
  play(s, mv) {
    if (!this.legal(s).includes(mv)) return false; const [i, j] = mv.split('-').map(Number), b = s.b.split(''), p = s.t, jump = Math.abs(i - j) > 9; let ch = b[i];
    b[i] = '.'; if (jump) b[(i + j) / 2] = '.'; const crowned = ch === ch.toLowerCase() && (j >> 3) === (p === 0 ? 0 : 7); if (crowned) ch = ch.toUpperCase(); b[j] = ch; s.b = b.join('');
    s.last = s.mid >= 0 ? s.last.concat(j) : [i, j]; s.h = jump || crowned ? 0 : s.h + 1; s.say = crowned ? `{${p}} has a king.` : jump ? `{${p}} hopped over one.` : `{${p}} moved.`;
    if (jump && !crowned && _gtdFrom(s, j, true).length) { s.mid = j; return true; }
    s.mid = -1; s.t = 1 - p; if (!this.legal(s).length) s.end = { win: [p], why: new RegExp(p ? 'm' : 'o', 'i').test(s.b) ? 'The other side cannot move.' : 'Every piece is taken.' }; else if (s.h >= 80) s.end = { win: [], why: 'Forty moves each with nothing taken. A draw.' };
    return true;
  },
  view: (s) => s,
  score(s, p) { let v = 0; for (let i = 0; i < 64; i++) { const ch = s.b[i]; if (ch === '.') continue; const r = i >> 3, c = i & 7, a = ch.toLowerCase() === 'm'; v += (a ? 1 : -1) * (ch === ch.toUpperCase() ? 1.6 : 1 + (a ? 7 - r : r) * 0.03) + (a ? 1 : -1) * (c === 0 || c === 7 ? 0.05 : 0); } return p === 0 ? v : -v; },
  ai(s, p, lv, rnd) { return _gtSearch(this, s, p, [{ depth: 1, ms: 60, slack: 0.6 }, { depth: 3, ms: 140, slack: 0.05 }, { depth: 7, ms: 300, slack: 0 }][lv], rnd); },
  result: (s) => s.end,
});

/* ---------- reversi: 64 of . 0 1 ---------- */
const _GT_8 = [[0, 1], [1, 0], [0, -1], [-1, 0], [1, 1], [1, -1], [-1, 1], [-1, -1]];
function _gtrFlips(b, i, p) {
  if (b[i] !== '.') return []; const out = [], r = i >> 3, c = i & 7, me = String(p), foe = String(1 - p);
  for (const [y, x] of _GT_8) { const line = []; let a = r + y, z = c + x; while (a >= 0 && a < 8 && z >= 0 && z < 8 && b[a * 8 + z] === foe) { line.push(a * 8 + z); a += y; z += x; } if (line.length && a >= 0 && a < 8 && z >= 0 && z < 8 && b[a * 8 + z] === me) out.push(...line); }
  return out;
}
const _gtrMoves = (b, p) => { const out = []; for (let i = 0; i < 64; i++) if (_gtrFlips(b, i, p).length) out.push(String(i)); return out; };
const _gtCount = (b, ch) => b.split(ch).length - 1;
GT_GAMES.push({
  id: 'reversi', name: 'Reversi', icon: 'contrast', min: 2, max: 2, kind: 'board', blurb: 'Nobody is winning until the end.',
  how: 'Put a disc down so a row of theirs is caught between two of yours. The caught ones turn over. Most discs at the end wins.',
  sides: ['Dark', 'Light'],
  make: () => { const b = '.'.repeat(64).split(''); b[27] = b[36] = '1'; b[28] = b[35] = '0'; return { b: b.join(''), t: 0, end: null, last: [] }; },
  turn: (s) => (s.end ? -1 : s.t), legal: (s) => (s.end ? [] : _gtrMoves(s.b, s.t)),
  play(s, mv) {
    const i = Number(mv), p = s.t, F = s.end ? [] : _gtrFlips(s.b, i, p); if (!F.length || String(i) !== mv) return false; const b = s.b.split(''); for (const j of F.concat(i)) b[j] = String(p); s.b = b.join(''); s.last = [i]; s.say = `{${p}} turned ${F.length}.`;
    if (_gtrMoves(s.b, 1 - p).length) s.t = 1 - p; else if (_gtrMoves(s.b, p).length) s.say += ` {${1 - p}} cannot go.`; else { const a = _gtCount(s.b, '0'), z = _gtCount(s.b, '1'); s.end = { win: a > z ? [0] : z > a ? [1] : [], why: `${Math.max(a, z)} discs to ${Math.min(a, z)}.` }; }
    return true;
  },
  view: (s) => s,
  score(s, p) { const b = s.b, me = String(p), foe = String(1 - p); let v = (_gtrMoves(b, p).length - _gtrMoves(b, 1 - p).length) * 0.4; for (const [c, L] of [[0, [1, 8, 9]], [7, [6, 14, 15]], [56, [48, 49, 57]], [63, [54, 55, 62]]]) { if (b[c] === me) v += 9; else if (b[c] === foe) v -= 9; else for (const q of L) v += b[q] === me ? -1.6 : b[q] === foe ? 1.6 : 0; } if (_gtCount(b, '.') < 14) v += _gtCount(b, me) - _gtCount(b, foe); return v; },
  ai(s, p, lv, rnd) { return _gtSearch(this, s, p, [{ depth: 1, ms: 50, slack: 3 }, { depth: 2, ms: 120, slack: 0.4 }, { depth: 5, ms: 260, slack: 0 }][lv], rnd); },
  result: (s) => s.end,
});

/* ---------- a line of n on a board of w by h (four in a row drops, five in a row does not) ---------- */
function _gtLine(b, w, h, i, n) { const ch = b[i], r = Math.floor(i / w), c = i % w; if (ch === '.') return null; for (const [y, x] of [[0, 1], [1, 0], [1, 1], [1, -1]]) { const L = [i]; for (const s of [1, -1]) for (let k = 1; k < n; k++) { const a = r + y * k * s, z = c + x * k * s; if (a < 0 || a >= h || z < 0 || z >= w || b[a * w + z] !== ch) break; L.push(a * w + z); } if (L.length >= n) return L; } return null; }
function _gtLineScore(b, w, h, n, p) {
  let v = 0; const me = String(p);
  for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) for (const [y, x] of [[0, 1], [1, 0], [1, 1], [1, -1]]) { const a = r + y * (n - 1), z = c + x * (n - 1); if (a >= h || z < 0 || z >= w) continue; let m = 0, f = 0; for (let k = 0; k < n; k++) { const ch = b[(r + y * k) * w + c + x * k]; if (ch === me) m++; else if (ch !== '.') f++; } if (m && f) continue; v += m ? 4 ** (m - 1) * 0.1 : f ? -(4 ** (f - 1)) * 0.11 : 0; }
  return v;
}
GT_GAMES.push({
  id: 'four', name: 'Four in a row', icon: 'columns-3', min: 2, max: 2, kind: 'board', blurb: 'Drop, drop, drop, oh no.', sides: ['Red', 'Gold'],
  how: 'Drop a disc down a column. Four of yours in a line, any way at all, wins.',
  make: () => ({ b: '.'.repeat(42), t: 0, end: null, last: [] }), turn: (s) => (s.end ? -1 : s.t),
  legal: (s) => (s.end ? [] : [3, 2, 4, 1, 5, 0, 6].filter(c => s.b[c] === '.').map(String)),
  play(s, mv) { if (!this.legal(s).includes(mv)) return false; const c = Number(mv), p = s.t; let r = 5; while (s.b[r * 7 + c] !== '.') r--; const i = r * 7 + c; s.b = s.b.slice(0, i) + p + s.b.slice(i + 1); s.last = [i]; s.say = `{${p}} dropped one.`; s.t = 1 - p; const L = _gtLine(s.b, 7, 6, i, 4); if (L) { s.last = L; s.end = { win: [p], why: 'Four in a row.' }; } else if (!s.b.includes('.')) s.end = { win: [], why: 'The board is full, and nobody has four.' }; return true; },
  view: (s) => s, score: (s, p) => _gtLineScore(s.b, 7, 6, 4, p),
  ai(s, p, lv, rnd) { return _gtSearch(this, s, p, [{ depth: 2, ms: 60, slack: 0.8 }, { depth: 4, ms: 150, slack: 0.1 }, { depth: 7, ms: 300, slack: 0 }][lv], rnd); },
  result: (s) => s.end,
});
const _GT5 = 11;
GT_GAMES.push({
  id: 'five', name: 'Five in a row', icon: 'grid-3x3', min: 2, max: 2, kind: 'board', blurb: 'Pebbles on a grid. Quiet, then not.', sides: ['Slate', 'Chalk'],
  how: 'Take turns to put a pebble anywhere. Five in a line, any way, wins.',
  make: () => ({ b: '.'.repeat(_GT5 * _GT5), t: 0, end: null, last: [] }), turn: (s) => (s.end ? -1 : s.t),
  legal(s) { if (s.end) return []; const out = []; for (let i = 0; i < s.b.length; i++) if (s.b[i] === '.') out.push(String(i)); return out; },
  play(s, mv) { const i = Number(mv), p = s.t; if (s.end || s.b[i] !== '.' || String(i) !== mv) return false; s.b = s.b.slice(0, i) + p + s.b.slice(i + 1); s.last = [i]; s.say = `{${p}} put one down.`; s.t = 1 - p; const L = _gtLine(s.b, _GT5, _GT5, i, 5); if (L) { s.last = L; s.end = { win: [p], why: 'Five in a row.' }; } else if (!s.b.includes('.')) s.end = { win: [], why: 'There is no room left on the board.' }; return true; },
  view: (s) => s,
  // (every empty place near a pebble, weighed by the lines it would make for each side: quick, and hard enough to beat)
  ai(s, p, lv, rnd) {
    const n = _GT5, b = s.b, rows = []; if (!/[01]/.test(b)) return String(Math.floor(n * n / 2));
    const run = (i, who, y, x) => { let k = 1, open = 0; for (const d of [1, -1]) { let a = Math.floor(i / n) + y * d, z = i % n + x * d; while (a >= 0 && a < n && z >= 0 && z < n && b[a * n + z] === String(who)) { k++; a += y * d; z += x * d; } if (a >= 0 && a < n && z >= 0 && z < n && b[a * n + z] === '.') open++; } return k >= 5 ? 1e5 : open ? [0, 1, 8, 60, 900][k] * open * open : 0; };
    for (let i = 0; i < b.length; i++) { if (b[i] !== '.') continue; let v = 0; for (const [y, x] of [[0, 1], [1, 0], [1, 1], [1, -1]]) v += run(i, p, y, x) * 1.15 + run(i, 1 - p, y, x) * [0.45, 0.9, 1][lv]; if (v || rows.length < 1) rows.push([v * (1 - rnd() * [0.55, 0.15, 0][lv]) + rnd() * 0.5, String(i)]); }
    return rows.sort((a, z) => z[0] - a[0])[0][1];
  },
  result: (s) => s.end,
});

/* ---------- nine men's morris: 24 points, three rings of eight clockwise from the top left (outer 0-7, middle 8-15, inner 16-23) ---------- */
const GT_MORRIS_AT = Object.freeze([0, 1, 2].flatMap(k => [[0, 0], [3, 0], [6, 0], [6, 3], [6, 6], [3, 6], [0, 6], [0, 3]].map(([x, y]) => [x + k * Math.sign(3 - x), y + k * Math.sign(3 - y)])));
const _GTM_NEAR = GT_MORRIS_AT.map((_, i) => { const r = Math.floor(i / 8), k = i % 8, L = [r * 8 + (k + 1) % 8, r * 8 + (k + 7) % 8]; if (k % 2) { if (r) L.push(i - 8); if (r < 2) L.push(i + 8); } return L; });
const _GTM_MILLS = (() => { const L = []; for (let r = 0; r < 3; r++) for (let k = 0; k < 8; k += 2) L.push([r * 8 + k, r * 8 + k + 1, r * 8 + (k + 2) % 8]); for (let k = 1; k < 8; k += 2) L.push([k, k + 8, k + 16]); return L; })();
const _gtmMill = (b, i) => _GTM_MILLS.some(m => m.includes(i) && m.every(q => b[q] === b[i]));
GT_GAMES.push({
  id: 'morris', name: 'Nine men’s morris', icon: 'square-dot', min: 2, max: 2, kind: 'board', blurb: 'Older than the church. Meaner, too.', sides: ['Oak', 'Bone'],
  how: 'Put your nine down one at a time, then slide them along the lines. Three in a line lets you take one of theirs. With three left you may jump anywhere; with two you have lost.',
  make: () => ({ b: '.'.repeat(24), t: 0, h: [9, 9], take: 0, n: 0, end: null, last: [] }), turn: (s) => (s.end ? -1 : s.t),
  legal(s) {
    if (s.end) return []; const b = s.b, me = String(s.t), foe = String(1 - s.t), all = [...b].map((_, i) => i);
    if (s.take) { const F = all.filter(i => b[i] === foe), free = F.filter(i => !_gtmMill(b, i)); return (free.length ? free : F).map(i => 'x' + i); }
    if (s.h[s.t]) return all.filter(i => b[i] === '.').map(String);
    const mine = all.filter(i => b[i] === me), out = []; for (const i of mine) for (const j of mine.length === 3 ? all : _GTM_NEAR[i]) if (b[j] === '.') out.push(i + '-' + j); return out;
  },
  play(s, mv) {
    if (!this.legal(s).includes(mv)) return false; const p = s.t, b = s.b.split(''); let at = -1;
    if (mv[0] === 'x') { const i = Number(mv.slice(1)); b[i] = '.'; s.take = 0; s.last = [i]; s.say = `{${p}} took one away.`; s.n = 0; } else if (mv.includes('-')) { const [i, j] = mv.split('-').map(Number); b[i] = '.'; b[j] = String(p); at = j; s.last = [i, j]; s.say = `{${p}} moved.`; s.n++; } else { at = Number(mv); b[at] = String(p); s.h[p]--; s.last = [at]; s.say = `{${p}} put one down.`; }
    s.b = b.join(''); if (at >= 0 && _gtmMill(s.b, at)) { s.take = 1; s.say = `{${p}} has three in a line, and may take one.`; return true; }
    s.t = 1 - p; const left = _gtCount(s.b, String(s.t)) + s.h[s.t]; if (left < 3) s.end = { win: [p], why: 'Only two men left.' }; else if (!this.legal(s).length) s.end = { win: [p], why: 'The other side is blocked in.' }; else if (s.n >= 80) s.end = { win: [], why: 'Round and round, and nothing taken. A draw.' };
    return true;
  },
  view: (s) => s,
  score(s, p) { const b = s.b, n = (q) => _gtCount(b, String(q)) + s.h[q], mv = (q) => { let k = 0; for (let i = 0; i < 24; i++) if (b[i] === String(q)) for (const j of _GTM_NEAR[i]) if (b[j] === '.') k++; return k; }; let v = (n(p) - n(1 - p)) * 3 + (mv(p) - mv(1 - p)) * 0.12; for (const m of _GTM_MILLS) { let a = 0, z = 0; for (const q of m) { if (b[q] === String(p)) a++; else if (b[q] !== '.') z++; } if (a === 2 && !z) v += 0.5; if (z === 2 && !a) v -= 0.6; } if (s.take) v += s.t === p ? 2.5 : -2.5; return v; },
  ai(s, p, lv, rnd) { return _gtSearch(this, s, p, [{ depth: 1, ms: 50, slack: 0.9 }, { depth: 2, ms: 130, slack: 0.1 }, { depth: 4, ms: 300, slack: 0 }][lv], rnd); },
  result: (s) => s.end,
});

/* ---------- mancala (kalah): c = six cups and a store for player 0, then the same for player 1 ---------- */
GT_GAMES.push({
  id: 'mancala', name: 'Mancala', icon: 'bean', min: 2, max: 2, kind: 'board', blurb: 'Six cups each and a lot of beans.', sides: ['Near', 'Far'],
  how: 'Pick up a cup of yours and sow the beans one by one, round to the right. End in your store and go again; end in an empty cup of yours and you take what is opposite. Most beans wins.',
  make: () => ({ c: [4, 4, 4, 4, 4, 4, 0, 4, 4, 4, 4, 4, 4, 0], t: 0, end: null, last: [] }), turn: (s) => (s.end ? -1 : s.t),
  legal(s) { if (s.end) return []; const o = s.t * 7; return [5, 4, 3, 2, 1, 0].filter(i => s.c[o + i]).map(i => String(o + i)); },
  play(s, mv) {
    if (!this.legal(s).includes(mv)) return false; const p = s.t, st = p * 7 + 6, no = (1 - p) * 7 + 6; let i = Number(mv), n = s.c[i]; s.c[i] = 0; s.last = [i];
    while (n) { i = (i + 1) % 14; if (i === no) continue; s.c[i]++; n--; } s.last.push(i); s.say = `{${p}} sowed.`;
    if (i !== st && Math.floor(i / 7) === p && s.c[i] === 1 && s.c[12 - i]) { s.say = `{${p}} took ${s.c[12 - i]} from across.`; s.c[st] += s.c[12 - i] + 1; s.c[i] = s.c[12 - i] = 0; }
    if (i === st) s.say = `{${p}} ends at home and goes again.`; else s.t = 1 - p;
    const side = (q) => s.c.slice(q * 7, q * 7 + 6).reduce((a, b) => a + b, 0); if (!side(0) || !side(1)) { for (const q of [0, 1]) { s.c[q * 7 + 6] += side(q); for (let k = 0; k < 6; k++) s.c[q * 7 + k] = 0; } const [a, b] = [s.c[6], s.c[13]]; s.end = { win: a > b ? [0] : b > a ? [1] : [], why: `${Math.max(a, b)} beans to ${Math.min(a, b)}.` }; }
    return true;
  },
  view: (s) => s, score: (s, p) => { const d = s.c[6] - s.c[13]; return p === 0 ? d : -d; },
  ai(s, p, lv, rnd) { return _gtSearch(this, s, p, [{ depth: 1, ms: 40, slack: 1.5 }, { depth: 3, ms: 100, slack: 0.5 }, { depth: 7, ms: 240, slack: 0 }][lv], rnd); },
  result: (s) => s.end,
});

/* ---------- dots and boxes, 2 to 4: e = the edges (n rows of across, then down), x = who has each box ---------- */
const _GTB = 4, _GTB_H = (_GTB + 1) * _GTB;
const _gtbEdges = (k) => { const r = Math.floor(k / _GTB), c = k % _GTB; return [k, k + _GTB, _GTB_H + r * (_GTB + 1) + c, _GTB_H + r * (_GTB + 1) + c + 1]; };
const _GTB_BOX = Array.from({ length: _GTB * _GTB }, (_, k) => _gtbEdges(k));
GT_GAMES.push({
  id: 'dots', name: 'Dots and boxes', icon: 'square-dashed', min: 2, max: 4, kind: 'board', blurb: 'Friendly for exactly nine moves.',
  how: 'Draw one line between two dots. Close a box and it is yours, and you go again. Most boxes wins.',
  make: (n) => ({ n, e: '0'.repeat(_GTB_H * 2), x: '.'.repeat(_GTB * _GTB), t: 0, end: null, last: [] }), turn: (s) => (s.end ? -1 : s.t),
  legal(s) { if (s.end) return []; const out = []; for (let i = 0; i < s.e.length; i++) if (s.e[i] === '0') out.push(String(i)); return out; },
  play(s, mv) {
    const i = Number(mv), p = s.t; if (s.end || s.e[i] !== '0' || String(i) !== mv) return false; s.e = s.e.slice(0, i) + '1' + s.e.slice(i + 1); s.last = [i]; let got = 0;
    _GTB_BOX.forEach((E, k) => { if (s.x[k] === '.' && E.every(q => s.e[q] === '1')) { s.x = s.x.slice(0, k) + p + s.x.slice(k + 1); got++; } });
    s.say = got ? `{${p}} closed ${got === 1 ? 'a box' : 'two boxes'} and goes again.` : `{${p}} drew a line.`; if (!got) s.t = (p + 1) % s.n;
    if (!s.x.includes('.')) { const n = Array.from({ length: s.n }, (_, q) => _gtCount(s.x, String(q))), hi = Math.max(...n), w = n.map((v, q) => (v === hi ? q : -1)).filter(q => q >= 0); s.end = { win: w.length === s.n ? [] : w, why: `${hi} boxes.` }; }
    return true;
  },
  view: (s) => s,
  ai(s, p, lv, rnd) {
    const L = this.legal(s), sides = (e) => _GTB_BOX.map(E => E.filter(q => e[q] === '1').length), now = sides(s.e), hit = (m) => _GTB_BOX.map((E, k) => (E.includes(Number(m)) ? k : -1)).filter(k => k >= 0);
    const take = L.filter(m => hit(m).some(k => now[k] === 3)); if (take.length && (lv || rnd() < 0.75)) return _gtPick(take, rnd);
    const safe = L.filter(m => hit(m).every(k => now[k] < 2)); if (safe.length && (lv || rnd() < 0.6)) return _gtPick(safe, rnd); if (lv < 2 || !L.length) return _gtPick(L, rnd);
    // nothing safe is left: give away the shortest run
    const cost = (m) => { let e = s.e.slice(0, m) + '1' + s.e.slice(Number(m) + 1), n = 0; for (;;) { const k = sides(e).findIndex((v, q) => v === 3 && s.x[q] === '.'); if (k < 0) return n; const q = _GTB_BOX[k].find(z => e[z] === '0'); e = e.slice(0, q) + '1' + e.slice(q + 1); n++; if (n > 16) return n; } };
    return L.map(m => [cost(m) + rnd() * 0.1, m]).sort((a, b) => a[0] - b[0])[0][1];
  },
  result: (s) => s.end,
});

/* ---------- blackjack: everybody against the dealer ---------- */
function gtBjSum(h) { let v = 0, a = 0; for (const c of h) { const r = gtRank(c); v += r === 12 ? 11 : r > 7 ? 10 : r + 2; if (r === 12) a++; } while (v > 21 && a) { v -= 10; a--; } return { v, soft: a > 0 }; }
const _gtbjNat = (h) => h.length === 2 && gtBjSum(h).v === 21;
function _gtbjNext(s, rnd) {
  s.t++; while (s.t < s.n && (s.out[s.t] || _gtbjNat(s.h[s.t]))) s.t++;
  if (s.t < s.n) return;
  // the dealer turns the hidden card, and draws to seventeen
  const live = s.h.some((h, p) => !s.out[p] && gtBjSum(h).v <= 21 && !_gtbjNat(h)); if (live) while (gtBjSum(s.d).v < 17) s.d.push(s.deck.pop());
  const D = gtBjSum(s.d).v, dn = _gtbjNat(s.d); s.won = s.h.map((h, p) => {
    if (s.out[p]) return 0; const v = gtBjSum(h).v, n = _gtbjNat(h); let w = 0; if (v > 21) w = -s.bet[p]; else if (n && !dn) w = Math.ceil(s.bet[p] * 1.5); else if (dn && !n) w = -s.bet[p]; else if (D > 21 || v > D) w = s.bet[p]; else if (v < D) w = -s.bet[p]; s.chips[p] += w; return w;
  });
  s.end = { win: s.won.map((w, p) => (w > 0 ? p : -1)).filter(p => p >= 0), why: D > 21 ? `The dealer went bust on ${D}.` : dn ? 'The dealer has blackjack.' : `The dealer has ${D}.`, house: 1 }; void rnd;
}
GT_GAMES.push({
  id: 'blackjack', name: 'Blackjack', icon: 'spade', min: 1, max: 4, kind: 'cards', chips: 1, solo: 1, blurb: 'You, the dealer and twenty-one.',
  how: 'Bet some acorns, then get closer to 21 than the dealer without going over. Pictures are ten; an ace is one or eleven. Acorns are only for the table.',
  make: (n, rnd, o) => ({ n, phase: 'bet', deck: _gtDeck(rnd), h: Array.from({ length: n }, () => []), d: [], chips: (o && o.chips || Array(n).fill(100)).slice(), bet: Array(n).fill(0), out: Array.from({ length: n }, (_, p) => (o && o.chips && o.chips[p] < 5 ? 1 : 0)), t: 0, end: null, last: [] }),
  turn: (s) => (s.end ? -1 : s.phase === 'bet' ? s.bet.findIndex((b, p) => !b && !s.out[p]) : s.t),
  legal(s) { if (s.end) return []; const p = this.turn(s); if (p < 0) return []; if (s.phase === 'bet') return [5, 10, 25, 50].filter(b => b <= s.chips[p]).map(b => 'b' + b); const L = ['hit', 'stand']; if (s.h[p].length === 2 && s.chips[p] >= s.bet[p] * 2) L.push('double'); return L; },
  play(s, mv, rnd) {
    const p = this.turn(s); if (!this.legal(s).includes(mv)) return false;
    if (s.phase === 'bet') { s.bet[p] = Number(mv.slice(1)); s.say = `{${p}} bet ${s.bet[p]}.`; if (this.turn(s) < 0) { for (let k = 0; k < 2; k++) { s.h.forEach((h, q) => { if (!s.out[q]) h.push(s.deck.pop()); }); s.d.push(s.deck.pop()); } s.phase = 'play'; s.t = -1; s.say = 'The dealer deals.'; if (_gtbjNat(s.d)) s.t = s.n - 1; _gtbjNext(s, rnd); } return true; }
    if (mv === 'double') s.bet[p] *= 2; if (mv !== 'stand') s.h[p].push(s.deck.pop()); const v = gtBjSum(s.h[p]).v; s.say = mv === 'stand' ? `{${p}} stands on ${v}.` : v > 21 ? `{${p}} went bust on ${v}.` : `{${p}} has ${v}.`; if (mv !== 'hit' || v >= 21) _gtbjNext(s, rnd); return true;
  },
  view(s) { const q = Object.assign({}, s); delete q.deck; if (!s.end && s.d.length) q.d = [s.d[0], -1]; return q; },
  ai(s, p, lv, rnd) {
    if (s.phase === 'bet') { const L = this.legal(s); return L[Math.min(L.length - 1, rnd() < 0.5 ? 1 : lv === 0 && rnd() < 0.3 ? 2 : 0)]; }
    const { v, soft } = gtBjSum(s.h[p]), up = gtRank(s.d[0]), d = up === 12 ? 11 : up > 7 ? 10 : up + 2; if (lv === 0) return v < 16 || v === 16 && rnd() < 0.5 ? 'hit' : 'stand';
    if (lv === 2 && this.legal(s).includes('double') && !soft && (v === 11 || v === 10 && d < 10)) return 'double'; if (soft) return v < 18 ? 'hit' : 'stand'; return v < 12 || v < 17 && d > 6 ? 'hit' : 'stand';
  },
  result: (s) => s.end,
});

/* ---------- poker: Texas hold'em, one hand at a time, the stacks kept between hands ---------- */
const GT_HANDS = Object.freeze(['a high card', 'a pair', 'two pairs', 'three of a kind', 'a straight', 'a flush', 'a full house', 'four of a kind', 'a straight flush']);
/** The worth of the best five of these cards: [the hand, then what breaks a tie], compared one by one. */
function gtPokerRank(cards) {
  const n = Array(13).fill(0), su = [[], [], [], []]; for (const c of cards) { n[gtRank(c)]++; su[gtSuit(c)].push(gtRank(c)); }
  const run = (has) => { for (let h = 12; h >= 4; h--) if ([0, 1, 2, 3, 4].every(k => has(h - k))) return h; return has(12) && has(0) && has(1) && has(2) && has(3) ? 3 : -1; };
  const fl = su.find(q => q.length >= 5); if (fl) { const h = run(r => fl.includes(r)); if (h >= 0) return [8, h]; }
  const by = [...n.keys()].filter(r => n[r]).sort((a, b) => n[b] - n[a] || b - a), rest = (skip, k) => [...n.keys()].filter(r => n[r] && !skip.includes(r)).sort((a, b) => b - a).slice(0, k);
  if (n[by[0]] === 4) return [7, by[0], ...rest([by[0]], 1)]; if (n[by[0]] === 3 && by[1] != null && n[by[1]] >= 2) return [6, by[0], by[1]]; if (fl) return [5, ...fl.sort((a, b) => b - a).slice(0, 5)];
  const st = run(r => n[r] > 0); if (st >= 0) return [4, st]; if (n[by[0]] === 3) return [3, by[0], ...rest([by[0]], 2)]; if (n[by[0]] === 2 && by[1] != null && n[by[1]] === 2) return [2, by[0], by[1], ...rest([by[0], by[1]], 1)]; if (n[by[0]] === 2) return [1, by[0], ...rest([by[0]], 3)]; return [0, ...rest([], 5)];
}
const _gtCmp = (a, b) => { for (let i = 0; i < Math.max(a.length, b.length); i++) { const d = (a[i] || 0) - (b[i] || 0); if (d) return d; } return 0; };
const _gtpIn = (s) => s.fold.map((f, p) => (f ? -1 : p)).filter(p => p >= 0);
function _gtpPut(s, p, n) { n = Math.min(n, s.chips[p]); s.chips[p] -= n; s.bet[p] += n; s.put[p] += n; }
/** The next to speak after p, or the next street, or the end of the hand. */
function _gtpNext(s, p) {
  const L = _gtpIn(s); if (L.length === 1) { const pot = s.put.reduce((a, b) => a + b, 0); s.chips[L[0]] += pot; s.end = { win: L, why: `Everybody else folded. ${pot} acorns.`, quiet: 1 }; return; }
  const hi = Math.max(...s.bet); for (let k = 1; k <= s.n; k++) { const q = (p + k) % s.n; if (!s.fold[q] && s.chips[q] > 0 && (!s.done[q] || s.bet[q] < hi)) { s.t = q; return; } }
  s.bet = Array(s.n).fill(0); s.done = Array(s.n).fill(0); s.raise = 10;
  const can = L.filter(q => s.chips[q] > 0).length; while (s.board.length < 5) { for (let k = s.board.length ? 1 : 3; k; k--) s.board.push(s.deck.pop()); s.say = ['', '', '', 'The first three are down.', 'The fourth card.', 'The last card.'][s.board.length]; if (can > 1) { for (let k = 1; k <= s.n; k++) { const q = (s.btn + k) % s.n; if (!s.fold[q] && s.chips[q] > 0) { s.t = q; return; } } } }
  // the showdown, a pot at a time: nobody wins more from anybody than they put in themselves
  const R = s.h.map((h, q) => (s.fold[q] ? null : gtPokerRank(h.concat(s.board)))), won = Array(s.n).fill(0), put = s.put.slice(); let top = null;
  while (put.some(v => v > 0)) { const lv = Math.min(...put.filter(v => v > 0)), in1 = put.map((v, q) => (v > 0 ? q : -1)).filter(q => q >= 0); let pot = 0; for (const q of in1) { put[q] -= lv; pot += lv; } const ok = in1.filter(q => R[q]); if (!ok.length) { for (const q of in1) won[q] += lv; continue; } const best = ok.reduce((a, q) => (a == null || _gtCmp(R[q], R[a]) > 0 ? q : a), null), W = ok.filter(q => _gtCmp(R[q], R[best]) === 0); W.forEach((q, i) => { won[q] += Math.floor(pot / W.length) + (i < pot % W.length ? 1 : 0); }); if (!top) top = { W, r: R[best] }; }
  won.forEach((v, q) => { s.chips[q] += v; }); s.end = { win: top.W, why: `Won with ${GT_HANDS[top.r[0]]}.`, show: 1 };
}
GT_GAMES.push({
  id: 'poker', name: 'Poker', icon: 'club', min: 2, max: 4, kind: 'cards', chips: 1, blurb: 'Texas hold’em for acorns.',
  how: 'Two cards each, five shared. Make the best five from the seven. Check, call, raise or fold as each card comes. Acorns are only for the table.',
  make(n, rnd, o) {
    const chips = (o && o.chips || Array(n).fill(100)).slice(), out = chips.map(c => (c <= 0 ? 1 : 0)), deck = _gtDeck(rnd), alive = chips.map((c, p) => (c > 0 ? p : -1)).filter(p => p >= 0);
    let btn = (o && o.round || 0) % n; while (out[btn] && alive.length) btn = (btn + 1) % n; const nx = (p) => { do p = (p + 1) % n; while (out[p]); return p; };
    const s = { n, deck, h: chips.map((c) => (c > 0 ? [deck.pop(), deck.pop()] : [])), board: [], chips, bet: Array(n).fill(0), put: Array(n).fill(0), fold: out.slice(), done: Array(n).fill(0), btn, raise: 10, t: 0, end: null, last: [] };
    if (alive.length < 2) { s.end = { win: alive, why: 'Nobody else has any acorns.' }; return s; }
    const sb = alive.length === 2 ? btn : nx(btn), bb = nx(sb); _gtpPut(s, sb, 5); _gtpPut(s, bb, 10); s.t = bb; s.say = `{${sb}} and {${bb}} put in the first acorns.`; _gtpNext(s, bb); return s;
  },
  turn: (s) => (s.end ? -1 : s.t),
  legal(s) { if (s.end) return []; const p = s.t, hi = Math.max(...s.bet), need = hi - s.bet[p], c = s.chips[p], L = need > 0 ? ['fold', 'call'] : ['check']; if (c > need && _gtpIn(s).some(q => q !== p && s.chips[q] > 0)) { const pot = s.put.reduce((a, b) => a + b, 0), mn = need + s.raise; for (const v of new Set([mn, need + Math.max(s.raise, Math.round(pot / 2 / 5) * 5), need + Math.max(s.raise, Math.round(pot / 5) * 5)])) if (v < c) L.push('r' + v); L.push('all'); } return L; },
  play(s, mv) {
    if (!this.legal(s).includes(mv)) return false; const p = s.t, hi = Math.max(...s.bet), need = hi - s.bet[p]; s.done[p] = 1;
    if (mv === 'fold') { s.fold[p] = 1; s.say = `{${p}} folds.`; } else if (mv === 'check') s.say = `{${p}} checks.`; else if (mv === 'call') { _gtpPut(s, p, need); s.say = s.chips[p] ? `{${p}} calls.` : `{${p}} calls with everything.`; } else { const v = mv === 'all' ? s.chips[p] : Number(mv.slice(1)); _gtpPut(s, p, v); const up = s.bet[p] - hi; if (up > 0) { s.raise = Math.max(s.raise, up); for (let q = 0; q < s.n; q++) if (q !== p) s.done[q] = 0; } s.say = mv === 'all' ? `{${p}} pushes in everything.` : `{${p}} raises by ${up}.`; }
    _gtpNext(s, p); return true;
  },
  view(s, p) { const q = Object.assign({}, s); delete q.deck; q.h = s.h.map((h, k) => (k === p || s.end && s.end.show && !s.fold[k] ? h : h.map(() => -1))); return q; },
  // (it deals out the rest of the cards a couple of hundred times, knowing only its own two, and sees how often it wins)
  ai(s, p, lv, rnd) {
    const mine = s.h[p], known = new Set(mine.concat(s.board)), rest = []; for (let c = 0; c < 52; c++) if (!known.has(c)) rest.push(c); const foes = _gtpIn(s).length - 1, N = [40, 110, 220][lv]; let w = 0;
    for (let i = 0; i < N; i++) { const need = foes * 2 + 5 - s.board.length; for (let k = 0; k < need; k++) { const j = k + Math.floor(rnd() * (rest.length - k)); [rest[k], rest[j]] = [rest[j], rest[k]]; } const B = s.board.concat(rest.slice(foes * 2, need)), me = gtPokerRank(mine.concat(B)); let ok = 1; for (let f = 0; f < foes && ok; f++) { const d = _gtCmp(me, gtPokerRank(rest.slice(f * 2, f * 2 + 2).concat(B))); if (d < 0) ok = 0; else if (d === 0) ok = 0.5; } w += ok; }
    const L = this.legal(s), eq = w / N + (rnd() - 0.5) * [0.24, 0.1, 0.04][lv], pot = s.put.reduce((a, b) => a + b, 0), need = Math.min(s.chips[p], Math.max(...s.bet) - s.bet[p]), fair = need / (pot + need || 1), rs = L.filter(m => m[0] === 'r'), good = 1 / (foes + 1);
    if (eq > good + 0.3 && L.includes('all') && s.chips[p] < pot * 1.2) return 'all'; if (rs.length && (eq > good + 0.16 && rnd() < 0.75 || lv === 2 && !need && rnd() < 0.09)) return rs[Math.min(rs.length - 1, eq > good + 0.3 ? 1 : 0)]; if (!need) return 'check'; return eq > fair + (lv === 0 ? -0.08 : 0.02) ? 'call' : 'fold';
  },
  result: (s) => s.end,
});

/* ---------- crazy eights, 2 to 4 ---------- */
function _gteDraw(s, p, rnd) { if (!s.deck.length) { const top = s.pile.pop(); s.deck = _gtShuffle(s.pile, rnd); s.pile = [top]; } if (!s.deck.length) return false; s.h[p].push(s.deck.pop()); return true; }
GT_GAMES.push({
  id: 'eights', name: 'Crazy eights', icon: 'diamond', min: 2, max: 4, kind: 'cards', blurb: 'Get rid of your cards. Be unkind about it.',
  how: 'Play a card that matches the top one by suit or number. An eight goes on anything, and you choose the suit. Cannot go? Draw one. First with no cards wins.',
  make(n, rnd) { const deck = _gtDeck(rnd), h = Array.from({ length: n }, () => deck.splice(0, n === 2 ? 7 : 5)), k = deck.findIndex(c => gtRank(c) !== 6), up = deck.splice(k, 1)[0]; return { n, deck, h, pile: [up], su: gtSuit(up), t: 0, drew: 0, pass: 0, end: null, last: [] }; },
  turn: (s) => (s.end ? -1 : s.t),
  legal(s) { if (s.end) return []; const top = s.pile[s.pile.length - 1], out = []; for (const c of s.h[s.t]) { if (gtRank(c) === 6) for (let q = 0; q < 4; q++) out.push(c + 's' + q); else if (gtSuit(c) === s.su || gtRank(c) === gtRank(top)) out.push(String(c)); } out.push(s.drew ? 'pass' : 'draw'); return out; },
  play(s, mv, rnd) {
    if (!this.legal(s).includes(mv)) return false; const p = s.t;
    if (mv === 'draw') { s.drew = 1; if (_gteDraw(s, p, rnd)) { s.say = `{${p}} draws a card.`; return true; } mv = 'pass'; }
    if (mv === 'pass') { s.say = `{${p}} passes.`; s.pass++; s.drew = 0; s.t = (p + 1) % s.n; if (s.pass >= s.n * 2) { const lo = Math.min(...s.h.map(h => h.length)); s.end = { win: s.h.map((h, q) => (h.length === lo ? q : -1)).filter(q => q >= 0), why: 'Nobody can go. The fewest cards wins.' }; } return true; }
    const c = parseInt(mv, 10); s.h[p] = s.h[p].filter(q => q !== c); s.pile.push(c); s.su = mv.includes('s') ? Number(mv.split('s')[1]) : gtSuit(c); s.pass = 0; s.drew = 0; s.last = [c]; s.say = mv.includes('s') ? `{${p}} played an eight: ${GT_SUITS[s.su]} now.` : `{${p}} played ${gtCard(c)}.${s.h[p].length === 1 ? ' One card left!' : ''}`; s.t = (p + 1) % s.n; if (!s.h[p].length) s.end = { win: [p], why: 'All the cards are gone.' }; return true;
  },
  view(s, p) { const q = Object.assign({}, s, { left: s.deck.length, pile: s.pile.slice(-1), h: s.h.map((h, k) => (k === p || s.end ? h : h.map(() => -1))) }); delete q.deck; return q; },
  ai(s, p, lv, rnd) { const L = this.legal(s), plain = L.filter(m => /^\d+$/.test(m)), eight = L.filter(m => /^\d+s/.test(m)); if (plain.length) { if (!lv) return _gtPick(plain, rnd); const n = [0, 0, 0, 0]; for (const c of s.h[p]) n[gtSuit(c)]++; return plain.sort((a, b) => n[gtSuit(b)] - n[gtSuit(a)] || gtRank(b) - gtRank(a))[0]; } if (eight.length) { const n = [0, 0, 0, 0]; for (const c of s.h[p]) if (gtRank(c) !== 6) n[gtSuit(c)]++; const su = n.indexOf(Math.max(...n)); return eight.find(m => m.endsWith('s' + su)); } return L[L.length - 1]; },
  result: (s) => s.end,
});

/* ---------- dominoes, 2 to 4: draw when you cannot go. A tile is 'ab' ---------- */
const _gtdPips = (h) => h.reduce((a, t) => a + Number(t[0]) + Number(t[1]), 0);
GT_GAMES.push({
  id: 'dominoes', name: 'Dominoes', icon: 'rectangle-ellipsis', min: 2, max: 4, kind: 'tiles', blurb: 'The clack is most of it.',
  how: 'Match a tile to either end of the line. If you cannot, draw one. First to put them all down wins; if everybody is stuck, the fewest spots does.',
  make(n, rnd) { const T = []; for (let a = 0; a < 7; a++) for (let b = a; b < 7; b++) T.push('' + a + b); _gtShuffle(T, rnd); const h = Array.from({ length: n }, () => T.splice(0, n === 2 ? 7 : 5)); let t = 0, hi = -1; h.forEach((q, p) => q.forEach(d => { const v = (d[0] === d[1] ? 100 : 0) + Number(d[0]) + Number(d[1]); if (v > hi) { hi = v; t = p; } })); return { n, deck: T, h, line: [], t, pass: 0, end: null, last: [] }; },
  turn: (s) => (s.end ? -1 : s.t),
  legal(s) { if (s.end) return []; const h = s.h[s.t]; if (!s.line.length) return h.map(t => t + 'r'); const l = s.line[0][0], r = s.line[s.line.length - 1][1], out = []; for (const t of h) { if (t.includes(l)) out.push(t + 'l'); if (t.includes(r) && (l !== r || !t.includes(l))) out.push(t + 'r'); } const left = s.left != null ? s.left : s.deck.length; return out.length ? out : [left ? 'draw' : 'pass']; },
  play(s, mv) {
    if (!this.legal(s).includes(mv)) return false; const p = s.t; if (mv === 'draw') { s.h[p].push(s.deck.pop()); s.say = `{${p}} draws a tile.`; return true; }
    if (mv === 'pass') { s.pass++; s.say = `{${p}} knocks: cannot go.`; } else { const t = mv.slice(0, 2), f = t[1] + t[0]; s.h[p].splice(s.h[p].indexOf(t), 1); s.pass = 0; if (mv[2] === 'l') s.line.unshift(t[1] === s.line[0][0] ? t : f); else s.line.push(!s.line.length || t[0] === s.line[s.line.length - 1][1] ? t : f); s.last = [t]; s.say = `{${p}} played ${t[0]} and ${t[1]}.`; }
    s.t = (p + 1) % s.n; if (!s.h[p].length) s.end = { win: [p], why: 'All the tiles are down.' }; else if (s.pass >= s.n) { const n = s.h.map(_gtdPips), lo = Math.min(...n); s.end = { win: n.map((v, q) => (v === lo ? q : -1)).filter(q => q >= 0), why: `Nobody can go. ${lo} spots is the fewest.` }; } return true;
  },
  view(s, p) { const q = Object.assign({}, s, { left: s.deck.length, h: s.h.map((h, k) => (k === p || s.end ? h : h.map(() => '??'))) }); delete q.deck; return q; },
  ai(s, p, lv, rnd) { const L = this.legal(s); if (L.length < 2 || !lv) return _gtPick(L, rnd); const n = Array(7).fill(0); for (const t of s.h[p]) { n[t[0]]++; if (t[1] !== t[0]) n[t[1]]++; } return L.map(m => [Number(m[0]) + Number(m[1]) + (m[0] === m[1] ? 4 : 0) + (lv === 2 ? (n[m[0]] + n[m[1]]) * 1.2 : 0) + rnd(), m]).sort((a, b) => b[0] - a[0])[0][1]; },
  result: (s) => s.end,
});

/* ---------- liar's dice, 2 to 4 ---------- */
GT_GAMES.push({
  id: 'liar', name: 'Liar’s dice', icon: 'dices', min: 2, max: 4, kind: 'dice', blurb: 'Say something untrue with a straight face.',
  how: 'Everybody rolls in secret. Say how many of one number there are under all the cups; ones count as anything. The next must go higher, or call you a liar. Whoever is wrong loses a die.',
  make(n, rnd) { return this.roll({ n, k: Array(n).fill(4), t: 0, bid: null, by: -1, shown: null, end: null, last: [] }, rnd); },
  roll(s, rnd) { s.h = s.k.map(k => Array.from({ length: k }, () => 1 + Math.floor(rnd() * 6)).sort()); s.bid = null; s.by = -1; return s; },
  turn: (s) => (s.end ? -1 : s.t),
  legal(s) { if (s.end) return []; const all = s.k.reduce((a, b) => a + b, 0), out = s.bid ? ['liar'] : []; for (let q = 1; q <= all; q++) for (let f = 2; f <= 6; f++) if (!s.bid || q > s.bid[0] || q === s.bid[0] && f > s.bid[1]) out.push(q + 'x' + f); return out; },
  play(s, mv, rnd) {
    if (!this.legal(s).includes(mv)) return false; const p = s.t, nx = (q) => { do q = (q + 1) % s.n; while (!s.k[q]); return q; };
    if (mv !== 'liar') { s.bid = mv.split('x').map(Number); s.by = p; s.shown = null; s.say = `{${p}} says there ${s.bid[0] === 1 ? 'is one' : 'are ' + s.bid[0]} ${['', '', 'two', 'three', 'four', 'five', 'six'][s.bid[1]]}${s.bid[0] === 1 ? '' : s.bid[1] === 6 ? 'es' : 's'}.`; s.t = nx(p); return true; }
    const [q, f] = s.bid, n = s.h.flat().filter(d => d === f || d === 1).length, lose = n >= q ? p : s.by; s.shown = { h: s.h, n, bid: s.bid, lose }; s.k[lose]--; s.say = `{${p}} calls it. There ${n === 1 ? 'is' : 'are'} ${n}. {${lose}} loses a die.`; const live = s.k.map((k, z) => (k ? z : -1)).filter(z => z >= 0);
    if (live.length === 1) { s.end = { win: live, why: 'The last one with any dice.' }; return true; } this.roll(s, rnd); s.t = s.k[lose] ? lose : nx(lose); return true;
  },
  view(s, p) { return Object.assign({}, s, { h: s.h.map((h, k) => (k === p || s.end ? h : h.map(() => 0))) }); },
  ai(s, p, lv, rnd) {
    const mine = s.h[p], other = s.k.reduce((a, b) => a + b, 0) - mine.length, have = (f) => mine.filter(d => d === f || d === 1).length, C = (n, k) => { let v = 1; for (let i = 0; i < k; i++) v = v * (n - i) / (i + 1); return v; };
    const odds = (q, f) => { const need = q - have(f); if (need <= 0) return 1; let v = 0; for (let k = need; k <= other; k++) v += C(other, k) * (1 / 3) ** k * (2 / 3) ** (other - k); return v; };
    if (s.bid && odds(s.bid[0], s.bid[1]) < [0.2, 0.32, 0.38][lv]) return 'liar'; const L = this.legal(s).filter(m => m !== 'liar').map(m => { const [q, f] = m.split('x').map(Number); return [odds(q, f), q, m]; }); if (!L.length) return 'liar';
    const ok = L.filter(r => r[0] > [0.4, 0.5, 0.55][lv]); if (!ok.length) return s.bid && L.every(r => r[0] < 0.3) ? 'liar' : L.sort((a, b) => b[0] - a[0])[0][2]; if (rnd() < 0.12 + lv * 0.05) return ok.sort((a, b) => a[0] - b[0])[0][2]; return ok.sort((a, b) => a[1] - b[1] || b[0] - a[0])[Math.floor(rnd() * Math.min(3, ok.length))][2];
  },
  result: (s) => s.end,
});
for (const g of GT_GAMES) Object.freeze(g);   // (the list stays open: four-player chess and Go put theirs in from files of their own)
const GT_GAME = new Map(GT_GAMES.map(g => [g.id, g]));

/* how many stools a table has */
const GT_SEATS = 4;
