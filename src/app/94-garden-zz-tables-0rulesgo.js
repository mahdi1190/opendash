/* ============================================================
   TABLE GAMES: GO, on 9, 13 or 19 lines. The rows go into GT_GAMES like the others (the contract is at the top of 0rules.js).
     s: {z: lines, b: z*z letters ('x' black: player 0, 'o' white: player 1, '.'), t, ko: the point barred this turn or -1, ps: passes in a row,
         cap: [stones black took, stones white took], n: moves made, last, own: at the end whose point each is ('x' 'o' '.'), end, say}
     A move is a point ('40'), 'pass' or 'resign'. Two passes end it. Area counting (stones and the points they hold), and 6.5 to White for going second.
   Which stones are dead at the end is judged by playing the position out many times at random and seeing who ends up with each point.
   The villagers look for a move the same way (a Monte Carlo tree search): in a worker, so the garden does not stutter. This very file is the worker too
   (server/routes/garden-chess.mjs serves it as /garden-go.js), so nothing up here may use the page or the rest of the app.
   ============================================================ */
const GTGO_KOMI = 6.5;
/** The board as numbers with an edge round it: 0 empty, 1 black, 2 white, 3 edge. */
function _gtgBoard(s) { const z = s.z, w = z + 2, B = new Int8Array(w * w).fill(3); for (let i = 0; i < z * z; i++) B[(Math.floor(i / z) + 1) * w + i % z + 1] = s.b[i] === 'x' ? 1 : s.b[i] === 'o' ? 2 : 0; return { z, w, B, ko: s.ko >= 0 ? _gtgIn(s.ko, z) : 0, D: [1, -1, w, -w], X: [w + 1, w - 1, -w + 1, -w - 1], mark: new Int32Array(w * w), stamp: 0, Q: new Int32Array(w * w) }; }
const _gtgIn = (i, z) => (Math.floor(i / z) + 1) * (z + 2) + i % z + 1, _gtgOut = (p, z) => (Math.floor(p / (z + 2)) - 1) * z + p % (z + 2) - 1;
/** How many free points the stones joined to p have, counted up to `most`; the stones are left in g.Q[0..g.qn), the last free point in g.lib. */
function _gtgLibs(g, p, most) {
  const { B, D, Q, mark } = g, c = B[p], st = ++g.stamp; let n = 1, libs = 0; Q[0] = p; mark[p] = st;
  for (let h = 0; h < n; h++) for (let k = 0; k < 4; k++) { const q = Q[h] + D[k]; if (mark[q] === st) continue; if (B[q] === 0) { mark[q] = st; g.lib = q; if (++libs >= most) { g.qn = n; return libs; } } else if (B[q] === c) { mark[q] = st; Q[n++] = q; } }
  g.qn = n; return libs;
}
/** May c play at p: free, not the ko, and it leaves the stones some room or takes something. */
function _gtgCan(g, p, c) {
  const { B, D } = g; if (B[p] !== 0 || p === g.ko) return false; for (let k = 0; k < 4; k++) if (B[p + D[k]] === 0) return true;
  for (let k = 0; k < 4; k++) { const q = p + D[k]; if (B[q] === 3) continue; const l = _gtgLibs(g, q, 2); if (B[q] === c ? l > 1 : l < 2) return true; } return false;
}
/** Plays it (it has to be allowed). How many stones it took. */
function _gtgPut(g, p, c) {
  const { B, D } = g, o = 3 - c; let took = 0, one = 0; B[p] = c; for (let k = 0; k < 4; k++) { const q = p + D[k]; if (B[q] === o && _gtgLibs(g, q, 1) === 0) { for (let i = 0; i < g.qn; i++) B[g.Q[i]] = 0; took += g.qn; one = g.Q[0]; } }
  g.ko = 0; if (took === 1 && _gtgLibs(g, p, 2) === 1 && g.qn === 1) g.ko = one; return took;
}
/** A point c should leave alone: an eye of their own. */
function _gtgEye(g, p, c) { const { B, D, X } = g; for (let k = 0; k < 4; k++) { const v = B[p + D[k]]; if (v !== c && v !== 3) return false; } let bad = 0, edge = 0; for (let k = 0; k < 4; k++) { const v = B[p + X[k]]; if (v === 3) edge = 1; else if (v === 3 - c) bad++; } return bad + edge < 2; }
/** Plays on at random to the end, answering threats to the last stone; adds to own[] who got each point. Black's points less White's. seen: who first played where (1, 2). */
function _gtgRoll(g, c, last, own, seen) {
  const { B, D, z, w } = g, E = g.E || (g.E = new Int32Array(z * z)); let n = 0, pass = 0; for (let r = 1; r <= z; r++) for (let x = 1; x <= z; x++) if (B[r * w + x] === 0) E[n++] = r * w + x;
  for (let turn = 0; turn < z * z * 3 && pass < 2; turn++, c = 3 - c) {
    let m = 0;
    if (last) {
      if (B[last] === 3 - c && _gtgLibs(g, last, 2) === 1 && _gtgCan(g, g.lib, c)) m = g.lib;   // (take it)
      else for (let k = 0; k < 4 && !m; k++) { const q = last + D[k]; if (B[q] === c && _gtgLibs(g, q, 2) === 1) { const l = g.lib; if (_gtgCan(g, l, c)) { B[l] = c; const free = _gtgLibs(g, l, 2) > 1; B[l] = 0; if (free) m = l; } } }   // (or get away)
    }
    if (!m && n) { const at = Math.floor(Math.random() * n); for (let k = 0; k < n; k++) { const i = at + k < n ? at + k : at + k - n, p = E[i]; if (B[p] !== 0) { continue; } if (!_gtgEye(g, p, c) && _gtgCan(g, p, c)) { m = p; break; } } }
    if (!m) { pass++; last = 0; g.ko = 0; continue; }
    pass = 0; if (seen && !seen[m]) seen[m] = c; const took = _gtgPut(g, m, c); last = m;
    if (took || turn % 24 === 23) { n = 0; for (let r = 1; r <= z; r++) for (let x = 1; x <= z; x++) if (B[r * w + x] === 0) E[n++] = r * w + x; }
  }
  let sum = 0; for (let r = 1; r <= z; r++) for (let x = 1; x <= z; x++) { const p = r * w + x; let v = B[p]; if (!v) { let a = 0, b = 0; for (let k = 0; k < 4; k++) { if (B[p + D[k]] === 1) a = 1; else if (B[p + D[k]] === 2) b = 1; } v = a && !b ? 1 : b && !a ? 2 : 0; } if (v === 1) { sum++; if (own) own[p]++; } else if (v === 2) { sum--; if (own) own[p]--; } }
  return sum;
}
/** Whose is each point, if it stopped now: {own, black, white}. The dead come off first. */
function gtgCount(s) {
  const g = _gtgBoard(s), z = s.z, own = new Int32Array(g.w * g.w), keep = g.B.slice(), N = z > 13 ? 160 : 260; for (let k = 0; k < N; k++) { g.B.set(keep); g.ko = 0; _gtgRoll(g, 1 + (k & 1), 0, own, null); } g.B.set(keep);
  // stones joined together live or die together
  const done = new Uint8Array(g.w * g.w); for (let i = 0; i < z * z; i++) { const p = _gtgIn(i, z), c = keep[p]; if (!c || done[p]) continue; g.B.set(keep); _gtgLibs(g, p, 1e6); const S = Array.from(g.Q.subarray(0, g.qn)); let v = 0; for (const q of S) { done[q] = 1; v += own[q]; } if ((c === 1 ? v : -v) / S.length / N < -0.3) for (const q of S) done[q] = 2; }
  g.B.set(keep); for (let p = 0; p < done.length; p++) if (done[p] === 2) g.B[p] = 0;
  const out = Array(z * z).fill('.'), been = new Uint8Array(g.w * g.w); let black = 0, white = 0;
  for (let i = 0; i < z * z; i++) {
    const p = _gtgIn(i, z), c = g.B[p]; if (c) { out[i] = c === 1 ? 'x' : 'o'; continue; } if (been[p]) continue;
    const S = [p]; let a = 0, b = 0; been[p] = 1; for (let h = 0; h < S.length; h++) for (const d of g.D) { const q = S[h] + d, v = g.B[q]; if (v === 1) a = 1; else if (v === 2) b = 1; else if (v === 0 && !been[q]) { been[q] = 1; S.push(q); } } if (a !== b) for (const q of S) out[_gtgOut(q, z)] = a ? 'x' : 'o';
  }
  for (const v of out) { if (v === 'x') black++; else if (v === 'o') white++; } return { own: out.join(''), black, white };
}
const _gtgLater = typeof performance !== 'undefined' ? () => performance.now() : () => 0;   // clock-ok: only how long it may think
/** The search. games: how many it plays in its head; ms: never longer than this; skill 1 to 10. A move as a word. */
function gtgThink(s, p, skill, games, ms) {
  const z = s.z, me = p + 1, t0 = _gtgLater(), g = _gtgBoard(s), keep = g.B.slice(), ko = g.ko, { w } = g, own = new Int32Array(w * w), lastP = s.last && s.last.length ? _gtgIn(s.last[0], z) : 0;
  // the opening on the bigger boards: a corner nobody has been to yet
  if (z > 9 && s.n < (z > 13 ? 8 : 5)) { const e = z > 13 ? 3 : 3, far = z - 1 - e, C = [[e, e], [e, far], [far, e], [far, far]].filter(([r, c]) => { for (let y = -3; y < 4; y++) for (let x = -3; x < 4; x++) { const R = r + y, K = c + x; if (R >= 0 && K >= 0 && R < z && K < z && s.b[R * z + K] !== '.') return false; } return true; }); if (C.length) { const c = C[Math.floor(Math.random() * C.length)], k = skill > 3 && Math.random() < 0.4 ? (c[0] < z / 2 ? -1 : 1) : 0; return String((c[0] + k) * z + c[1]); } }
  const busy = s.b.replace(/\./g, '').length;
  /** What a move looks like before it is tried: 0 to 1. */
  const hunch = (q, c, last) => {
    const i = _gtgOut(q, z), r = Math.floor(i / z), x = i % z, line = Math.min(r, x, z - 1 - r, z - 1 - x); let v = 0.5, near = 0; for (let y = -2; y < 3; y++) for (let k = -2; k < 3; k++) { const Q = q + y * w + k; if (Q > 0 && Q < g.B.length && (g.B[Q] === 1 || g.B[Q] === 2)) near++; }
    if (!near) v += line === 0 ? -0.35 : line === 1 ? -0.15 : line < 4 ? 0.08 : 0; if (line === 0 && near < 3) v -= 0.12; if (z > 9 && !near && busy > z) v -= 0.05;
    if (last) { const d = Math.abs(Math.floor(q / w) - Math.floor(last / w)) + Math.abs(q % w - last % w); if (d < 4) v += 0.12 - d * 0.025; }
    for (const d of g.D) { const Q = q + d; if (g.B[Q] === 1 || g.B[Q] === 2) { const l = _gtgLibs(g, Q, 3); if (l === 1) v += (g.B[Q] === c ? 0.16 : 0.24) + Math.min(0.1, g.qn * 0.02); else if (l === 2 && g.B[Q] !== c) v += 0.04; } }
    g.B[q] = c; if (_gtgLibs(g, q, 2) < 2) v -= 0.25; g.B[q] = 0; return Math.max(0.02, Math.min(0.98, v));
  };
  const fresh = (c, last) => { const K = []; for (let i = 0; i < z * z; i++) { const q = _gtgIn(i, z); if (g.B[q] === 0 && !_gtgEye(g, q, c) && _gtgCan(g, q, c)) K.push({ m: q, n: 0, w: 0, an: 12, aw: 12 * hunch(q, c, last), k: null }); } if (z > 9 && K.length > 60) { K.sort((a, b) => b.aw - a.aw); K.length = 60; } return { n: 0, K }; };
  const root = fresh(me, lastP), seen = new Uint8Array(w * w); if (!root.K.length) return 'pass'; let done = 0;
  for (; done < games && (done & 7 || _gtgLater() - t0 < ms); done++) {
    g.B.set(keep); g.ko = ko; seen.fill(0); const path = []; let node = root, c = me, last = lastP;
    for (;;) {
      if (!node.K.length) break; let best = null, top = -1; const ln = Math.log(node.n + 2); for (const k of node.K) { const b = k.an / (k.n + k.an + k.n * k.an / 300), v = (1 - b) * (k.n ? k.w / k.n : 0) + b * k.aw / k.an + 0.12 * Math.sqrt(ln / (k.n + 1)); if (v > top) { top = v; best = k; } }
      path.push([node, best, c]); if (!seen[best.m]) seen[best.m] = c; if (!_gtgCan(g, best.m, c)) { best.aw = 0; best.w = 0; best.n += 5; break; } _gtgPut(g, best.m, c); last = best.m; c = 3 - c; if (best.n < 6) break; if (!best.k) best.k = fresh(c, last); node = best.k;
    }
    const black = _gtgRoll(g, c, last, own, seen) > GTGO_KOMI; for (const [nd, k, who] of path) { const won = (who === 1) === black ? 1 : 0; nd.n++; k.n++; k.w += won; for (const q of nd.K) if (seen[q.m] === who) { q.an++; q.aw += won; } }
  }
  g.B.set(keep); g.ko = ko; const L = root.K.slice().sort((a, b) => b.n - a.n), top = L[0], rate = top.w / Math.max(1, top.n), sure = (q) => Math.abs(own[q]) > done * 0.9;
  // nothing left to fight for: every point is somebody's already. Or the other one has passed and it is won as it stands
  if (done > 60 && busy > z * 2 && root.K.every(k => sure(k.m) && Math.abs(own[k.m]) > done * 0.9)) return 'pass';
  if (s.ps && busy > z) { const r = gtgCount(s); if ((r.black - r.white > GTGO_KOMI) === (me === 1)) return 'pass'; }
  if (skill > 2 && done > 200 && s.n > z * z * 0.45 && rate < 0.04) return 'resign';
  const slip = [0.45, 0.3, 0.2, 0.12, 0.06][skill - 1] || 0; if (slip && Math.random() < slip) return String(_gtgOut(L[Math.floor(Math.random() * Math.min(L.length, 8))].m, z));   // (a beginner sees a good move and plays the one beside it)
  return String(_gtgOut(top.m, z));
}
const GTGO_GAMES = Object.freeze([60, 120, 220, 400, 800, 1500, 3000, 6000, 12000, 30000]);
if (typeof document === 'undefined') { if (typeof self !== 'undefined') self.onmessage = (e) => { const d = e.data; let mv = null; try { mv = gtgThink(d.s, d.p, d.skill, GTGO_GAMES[d.skill - 1] || 400, d.skill > 8 ? 3500 : 2200); } catch (x) { console.error('[go]', x); } self.postMessage({ id: d.id, mv }); }; }
else {
  const W = { w: null, n: 0, off: 0, ask: new Map() }, quit = () => { if (W.w) W.w.terminate(); W.w = null; for (const f of W.ask.values()) f(null); W.ask.clear(); };
  /** A villager's move, from the worker. null when it could not answer: ai() plays that one. */
  const think = (s, p, skill) => new Promise((res) => {
    if (performance.now() < W.off) { res(null); return; } const id = ++W.n, t = setTimeout(() => { W.off = performance.now() + 60000; quit(); }, 12000); W.ask.set(id, (mv) => { clearTimeout(t); res(mv); });
    try { if (!W.w) { W.w = new Worker('/garden-go.js'); W.w.onerror = (e) => { console.warn('[tables] Go did not start', e.message || ''); W.off = performance.now() + 60000; quit(); }; W.w.onmessage = (e) => { const f = W.ask.get(e.data.id); W.ask.delete(e.data.id); if (f) f(e.data.mv); }; } W.w.postMessage({ id, s, p, skill }); } catch (e) { W.off = performance.now() + 60000; quit(); }
  });
  const row = (z, name, blurb) => Object.freeze({
    id: 'go' + z, name, icon: 'circle-dot', min: 2, max: 2, kind: 'board', blurb, sides: ['Black', 'White'], think,
    how: 'Put stones on the crossings. Stones with no free point beside them are taken. Hold more of the board than the other side; when there is nothing left to gain, pass. White has 6.5 points for going second.',
    make: () => ({ z, b: '.'.repeat(z * z), t: 0, ko: -1, ps: 0, cap: [0, 0], n: 0, last: [], own: null, end: null }), turn: (s) => (s.end ? -1 : s.t),
    legal(s) { if (s.end) return []; const g = _gtgBoard(s), L = []; for (let i = 0; i < z * z; i++) if (s.b[i] === '.' && _gtgCan(g, _gtgIn(i, z), s.t + 1)) L.push(String(i)); L.push('pass', 'resign'); return L; },
    play(s, mv) {
      if (s.end) return false; const p = s.t;
      if (mv === 'resign') { s.end = { win: [1 - p], why: `${p ? 'White' : 'Black'} gave it up.` }; s.say = `{${p}} gave it up.`; return true; }
      if (mv === 'pass') s.last = [], s.ko = -1, s.ps++, s.say = `{${p}} passed.`;
      else {
        const i = Number(mv); if (String(i) !== mv || !(i >= 0 && i < z * z) || s.b[i] !== '.') return false; const g = _gtgBoard(s), q = _gtgIn(i, z); if (!_gtgCan(g, q, p + 1)) return false;
        const took = _gtgPut(g, q, p + 1); let b = ''; for (let k = 0; k < z * z; k++) b += '.xo'[g.B[_gtgIn(k, z)]]; s.b = b; s.ko = g.ko ? _gtgOut(g.ko, z) : -1; s.cap[p] += took; s.ps = 0; s.last = [i]; s.say = took ? `{${p}} took ${took} ${took === 1 ? 'stone' : 'stones'}.` : `{${p}} put one down.`;
      }
      s.t = 1 - p; s.n++;
      if (s.ps > 1 || s.n > z * z * 3) { const r = gtgCount(s), w = r.white + GTGO_KOMI; s.own = r.own; s.end = { win: [r.black > w ? 0 : 1], why: `Black ${r.black}, White ${w}.` }; }
      return true;
    },
    view: (s) => s, ai: (s, p, lv) => gtgThink(s, p, [2, 5, 8][lv], 1e5, [40, 90, 160][lv]), result: (s) => s.end });
  const L = [row(9, 'Go, 9 by 9', 'The small board. A quick one.'), row(13, 'Go, 13 by 13', 'Room for a plan or two.'), row(19, 'Go, full board', 'The real thing. Bring a flask.')];
  GT_GAMES.splice(GT_GAMES.findIndex(g => g.id === 'five') + 1, 0, ...L); for (const g of L) GT_GAME.set(g.id, g);
}
