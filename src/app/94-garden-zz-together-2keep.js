/* ============================================================
   WHAT IS REMEMBERED, TOGETHER (team SYNC-SCENE, Fleetwater 4.1; docs/dev/GARDEN_TOGETHER.md section 31; the list and its rules: TAH_KEEP).
   While two of you are linked, the garden's own rows are the truth for both: a visitor's page reads them (through _wdG and gpGet, so nobody who asks
   has to know), and what it changes is asked of the garden's page and told to everybody. A change made while you were together (you did it, you were in
   the talk, or you stood near by) is laid on the visitor's own save at the same moment, by the rule of its kind (tahMerge): nothing at home is ever
   undone, and what was there already stays. So nothing has to be carried home at the end, and a lost line loses nothing.
     tahHome(row, was, now, w)   the same for rows with messages of their own (the Understory's, the cases': gl:us, gl:cv)
   ============================================================ */
const _tahk = { on: false, V: new Map(), fresh: false, sent: new Map(), base: false, seen: new Map(), P: null, T: 0, freshAt: 0 };
const _tahOwnGet = (k) => k[0] === '@' ? _gdG().seen['pl.' + k.slice(1)] : _gdG().wd[k];
function _tahOwnSet(k, v) { const M = k[0] === '@' ? _gdG().seen : _gdG().wd, q = k[0] === '@' ? 'pl.' + k.slice(1) : k; if (v === undefined || v === null) delete M[q]; else M[q] = v; }
/** Every row of this garden that is shared: [[row, value]]. */
function _tahKeepAll() { const out = [], g = _gdG(); for (const k in g.wd) if (tahTravels(k) && g.wd[k] != null && tahVal(g.wd[k], 0)) out.push([k, g.wd[k]]); for (const k in g.seen) if (k.startsWith('pl.')) { const q = '@' + k.slice(3); if (tahTravels(q) && g.seen[k] != null && tahVal(g.seen[k], 0)) out.push([q, g.seen[k]]); } return out.slice(-TAH_ROWS_MAX); }
const _tahCopy = (v) => v === undefined ? undefined : JSON.parse(JSON.stringify(v));
/** Were you there? You did it, you are in that talk or in a scene with them, or you stand near whoever did. */
function _tahWith(w) { if (w === _tahMyW()) return true; if (_tah.J || typeof _usp !== 'undefined' && _usp.R && _usp.R.sync || typeof _vsc !== 'undefined' && (_vsc.G || _vsc.S)) return true; const A = _tahActor(w); return _tahHere(A) && _tahDist(A.x, A.y) < 14; }
/** Something changed in the garden you are both in: it counts at home too. */
function tahHome(k, was, now, w) { const r = tahRule(k); if (!r || _usRole() !== 'guest' || !_tahWith(w == null ? 0 : w)) return false; const own = _tahOwnGet(k), v = tahMerge(r, own, was, now); if (_tahSame(own, v)) return false; _tahOwnSet(k, _tahCopy(v)); _wdSave(); _tahLog('home', k); return true; }

/* ---------- a visitor's page ---------- */
/* NOTHING OF IT MAY BE LOST. What a visitor's page asks for carries a number, and is asked again until the garden's page says it has it ('kept'); the garden's
   page takes each number once. And every few seconds the garden's page says the sum of all its rows ('sum'): a visitor's page that has other rows twice
   running, with nothing of its own on the way, has the whole list sent again ('hi'). */
const _tahkw = new Map(), TAHK = Object.freeze({ again: 3000, sum: 5000, give: 90000 });
const _tahks = { n: 1 + Math.floor(Math.random() * 9e8), got: new Map(), sumAt: 0, bad: 0, tried: '', tries: 0 };   // random-ok: where this page's numbers begin
/** The sum of [row, its JSON], in whatever order they come. */
function _tahSum(it) { let s = 0; for (const [k, j] of it) { const t = k + '=' + j; let h = 2166136261; for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619); s = (s + (h >>> 0)) % 999999937; } return s; }
function* _tahRowsOf(V) { for (const [k, v] of V) yield [k, JSON.stringify(v)]; }
function _tahSumIn(n) {
  if (!_tahk.on) return; _tahLook(); if (_tahk.ask || _tahkw.size) { _tahks.bad = 0; return; } const mine = _tahSum(_tahRowsOf(_tahk.V)); if (mine === n) { _tahks.bad = 0; _tahks.tried = ''; _tahks.tries = 0; return; }
  if (++_tahks.bad < 2) return; _tahks.bad = 0; const k = mine + ' ' + n; _tahks.tries = _tahks.tried === k ? _tahks.tries + 1 : 1; _tahks.tried = k; if (_tahks.tries > 3) return; _tahLog('again', _tahks.tried); _glvSend('tg', { ops: [{ o: 'hi' }] });   // (three times for the same difference: a row this page may not take is not asked for for ever)
}
function _tahKeepSay(n, L) { _tahkw.set(n, { L, at: performance.now(), t0: performance.now() }); _tahSay({ o: 'keep', n, t: JSON.stringify(L) }); }
/** (a visitor's page) What was not heard yet is said again, by the same number. */
function _tahKeepAgain() { const now = performance.now(); for (const [n, q] of _tahkw) if (now - q.t0 > TAHK.give) _tahkw.delete(n); else if (now - q.at > TAHK.again) { q.at = now; _tahSay({ o: 'keep', n, t: JSON.stringify(q.L) }); } }
/** (the garden's page) Has this page's number been taken already? It is told so either way. */
function _tahKeepGot(fid, n) { if (n == null || !fid) return false; let S = _tahks.got.get(fid); if (!S) _tahks.got.set(fid, S = new Set()); const had = S.has(n); S.add(n); if (S.size > 400) S.delete(S.values().next().value); _tahSay({ o: 'kept', n }, { to: fid }); return had; }
function _tahKeepFresh() { _tahk.on = false; _tahk.V.clear(); _tahk.seen.clear(); }
function _tahKeepRows(L) { for (const [k, v] of L) if (v != null) _tahk.V.set(k, v); }
function _tahKeepReady() { _tahk.on = true; _tahk.askT = 0; if (!_tahk.P) _tahk.P = _tahProxy(); }
function _tahKeepOff() { _tahKeepFresh(); _tahkw.clear(); _tahks.got.clear(); _tahks.bad = 0; _tahks.tried = ''; _tahk.sent.clear(); _tahk.base = false; }
const _tahShared = (k) => _tahk.on && typeof k === 'string' && tahTravels(k);
/** A row read by this page. It is remembered as it was: whoever changes it in place is found out at the next save. */
function _tahRead(k) { const v = _tahk.V.get(k); if (v && typeof v === 'object' && !_tahk.seen.has(k)) _tahk.seen.set(k, JSON.stringify(v)); return v; }
function _tahWrite(k, v) { if (v != null && !tahVal(v, 0)) return; const j = _tahk.seen.get(k), was = j ? JSON.parse(j) : _tahk.V.get(k); _tahk.seen.delete(k); if (_tahSame(was, v)) return; if (v == null) _tahk.V.delete(k); else _tahk.V.set(k, _tahCopy(v)); tahHome(k, was, v == null ? null : v, _tahMyW()); if (v == null || tahVal(v, 0)) _tahk.ask = (_tahk.ask || []).concat([[k, v == null ? null : _tahCopy(v), was == null ? null : was]]); if (!_tahk.T) _tahk.T = setTimeout(_tahAskNow, 60); }
function _tahAskNow() { _tahk.T = 0; const L = _tahk.ask || []; _tahk.ask = null; for (let i = 0; i < L.length; i += 12) _tahKeepSay(_tahks.n++, L.slice(i, i + 12)); }
/** What was changed in place since it was read. */
function _tahLook() { for (const [k, j] of [..._tahk.seen]) { const v = _tahk.V.get(k); if (JSON.stringify(v) !== j) _tahWrite(k, v); } }
/** garden.wd as a visitor's page sees it: the garden's rows where they are shared, its own everywhere else. */
function _tahProxy() {
  const own = () => _gdG().wd; return new Proxy({}, {
    get: (t, k) => _tahShared(k) ? _tahRead(k) : own()[k], set: (t, k, v) => { if (_tahShared(k)) _tahWrite(k, v); else own()[k] = v; return true; }, deleteProperty: (t, k) => { if (_tahShared(k)) _tahWrite(k, null); else delete own()[k]; return true; },
    has: (t, k) => _tahShared(k) ? _tahk.V.has(k) : k in own(), ownKeys: () => [...new Set(Object.keys(own()).filter(k => !_tahShared(k)).concat([..._tahk.V.keys()].filter(k => k[0] !== '@')))], getOwnPropertyDescriptor: (t, k) => { const v = _tahShared(k) ? _tahRead(k) : own()[k]; return v === undefined ? undefined : { value: v, writable: true, enumerable: true, configurable: true }; },
  });
}

/* ---------- both ---------- */
/** (the garden's page) What is different from what was last told: said to everybody, with whose doing it was. */
function _tahScan(w) {
  if (!_tah.peers.size) { _tahk.sent.clear(); _tahk.base = false; return; } const S = _tahk.sent, first = !_tahk.base, L = [], now = new Set(); for (const [k, v] of _tahKeepAll()) { now.add(k); const j = JSON.stringify(v), was = S.get(k); if (was === j) continue; S.set(k, j); if (!first) L.push([k, v, was === undefined ? null : JSON.parse(was)]); } for (const k of [...S.keys()]) if (!now.has(k)) { L.push([k, null, JSON.parse(S.get(k))]); S.delete(k); } _tahk.base = true;
  for (let i = 0; i < L.length; i += 12) { const op = { o: 'keep', t: JSON.stringify(L.slice(i, i + 12)) }; if (w) op.w = w; _tahSay(op); }
}
/** An open book or board shows what your friend has just changed, where you are in it. */
function _tahSeen(L) { try { document.dispatchEvent(new CustomEvent('opendash:together', { detail: { rows: L.map(q => q[0]) } })); } catch (e) { /* nobody listens */ } if (_tahk.popT || typeof _gdpPopOpen !== 'function' || !_gdpPopOpen()) return; _tahk.popT = setTimeout(() => { _tahk.popT = 0; const t = document.activeElement; if (_gdpPopOpen() && !(t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) gardenPopupRefresh(); }, 400); }
function _tahKeepIn(L, w, fid, n) {
  if (_tah.role === 'own') { if (_tahKeepGot(fid, n)) return; _tahScan(0); for (const [k, v, was] of L) { const own = _tahOwnGet(k), r = _tahSame(own === undefined ? null : own, was == null ? null : was) ? v : tahMerge(tahRule(k), own, was == null ? undefined : was, v); _tahOwnSet(k, _tahCopy(r)); } _wdSave(); _tahScan(w); _tahLog('kept', L.map(q => q[0]).join(' ')); _tahSeen(L); return; }
  if (!_tahk.on) return; _tahLook(); for (const [k, v] of L) { const was = _tahk.V.get(k); _tahk.seen.delete(k); if (v == null) _tahk.V.delete(k); else _tahk.V.set(k, v); if (w !== _tahMyW()) tahHome(k, was, v, w); } _tahSeen(L);
}
function _tahKeepTick(role) { if (role === 'own') { if (_tah.peers.size && performance.now() - (_tahk.at || 0) > 900) { _tahk.at = performance.now(); _tahScan(0); if (performance.now() - _tahks.sumAt > TAHK.sum) { _tahks.sumAt = performance.now(); _tahSay({ o: 'sum', n: _tahSum(_tahk.sent) }); } } } else if (role === 'guest' && _tahk.on) { _tahLook(); if (_tahkw.size) _tahKeepAgain(); } else if (role === 'guest' && _tah.on) { const now = performance.now(); if (!_tahk.askT) _tahk.askT = now; else if (now - _tahk.askT > 3500) { _tahk.askT = now; _glvSend('tg', { ops: [{ o: 'hi' }] }); } } }   // (the end of the list was lost: it is asked for again, or this page would go on with its own rows for good)
{
  /* eslint-disable no-func-assign */
  { const f = _wdG; _wdG = function () { return _tahk.on && _tahk.P && _tah.role === 'guest' ? _tahk.P : f(); }; }
  { const f = _wdSave; _wdSave = function () { if (_tahk.on && _tahk.seen.size) _tahLook(); return f.apply(this, arguments); }; }
  { const f = gpGet; gpGet = function (k, d) { if (_tahShared('@' + k)) { const v = _tahRead('@' + k); return v === undefined ? d : v; } return f.apply(this, arguments); }; }
  { const f = gpSet; gpSet = function (k, v) { if (_tahShared('@' + k)) { _tahWrite('@' + k, v); _gdSave(); return undefined; } return f.apply(this, arguments); }; }
  /* eslint-enable no-func-assign */
}
