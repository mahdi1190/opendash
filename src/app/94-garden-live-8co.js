/* ============================================================
   ONE WORLD FOR TWO (team SYNC-WORLD, Fleetwater 4.1; docs/dev/GARDEN_TOGETHER.md section 30). While two friends are linked the host's
   garden IS the world for both. Three things everybody can use:

   1. THE CLOCK. A visitor's _gdNow() is the host's (measured there and back, _ow.skew). gardenParts(), gardenHour(), gardenDay() are the
      time in the garden you stand in: the host's zone on a visit. Use them for anything both can see; _gdToday() stays your own day.
   2. CHANCE. coRand(key, slot) is a number from 0 to 1, the same on every screen; coSlot(key, seconds) says which slot of the clock a thing
      is in and how far along. A thing nobody decides (a crow, a flicker) is worked out from these, so nobody needs telling.
   3. THE STATE OF A THING. coOn(system, { ok, on }) once, then coSet('door.12', 1, { v, ttl }) and coGet('door.12'). The one who does it sees it
      at once; the host's page checks it (ok) and tells everyone; whoever comes later is told all of it. Alone it works the same, on your own.
      coWorld(system, { list, give }) is the same for what is kept in a save (dug, lifted, taken): `list` reads the host's own save for a visitor
      who comes in; `give(key, row)` writes it in the save of the OTHER one too, so both keep it. Nobody ever loses anything by a visit.
   ============================================================ */
var _owSysM, _owfOn;   /* (var, with no value: the systems and finds are named by files that run before this one) */
const _ow = { skew: 0, aim: 0, known: false, S: [], ckAt: 0, ckN: 0, own: new Map(), v: new Map(), sys: _owSysM || (_owSysM = new Map()), out: [], outT: 0, said: new Set(), role: '', gen: '', hiAt: 0, hiN: 0, ready: false, wait: new Map(), sky: '', skyAt: 0 };
const CO_SKEW_MAX = 15 * 60000, CO_ROWS = 2400;
const _owRole = () => typeof _gll === 'undefined' ? '' : _gll.role === 'visit' && typeof _glvHere === 'function' && _glvHere() ? 'guest' : _gll.role === 'host' && typeof _glh !== 'undefined' && _glh.on && _glhAnyone() ? 'host' : '';
/** Are two of you in one world just now? */
function coLinked() { return !!_ow.role; }
const _owAway = () => typeof _gdv !== 'undefined' && _gdv.on;
const _owMap = () => _owAway() ? _ow.v : _ow.own;

/* ---------- the clock ---------- */
/** The time in the garden you stand in: { iso, h (with its part), hh, mi, s, day (Sunday 0), at }. */
function gardenParts(ms) {
  const now = ms == null ? _gdNow() : ms, s = _owAway() ? _gdvSnap() : null;
  if (s && Number.isFinite(s.tz)) { const d = new Date(now + s.tz * 60000), hh = d.getUTCHours(), mi = d.getUTCMinutes(), sc = d.getUTCSeconds(); return { iso: d.toISOString().slice(0, 10), h: hh + mi / 60 + sc / 3600, hh, mi, s: sc, day: d.getUTCDay(), at: now }; }   // clock-ok: their local hour, by their offset
  try { const p = Clock.parts(now); return { iso: p.iso, h: p.h + p.mi / 60 + (Number(p.s) || 0) / 3600, hh: p.h, mi: p.mi, s: Number(p.s) || 0, day: new Date(p.iso + 'T12:00:00Z').getUTCDay(), at: now }; }   // clock-ok: weekday maths
  catch (e) { const d = new Date(now); return { iso: d.toISOString().slice(0, 10), h: d.getHours() + d.getMinutes() / 60, hh: d.getHours(), mi: d.getMinutes(), s: d.getSeconds(), day: d.getDay(), at: now }; }   // clock-ok: Node fallback
}
const gardenHour = () => gardenParts().h, gardenDay = () => gardenParts().iso;
/** The garden's clock in seconds, running evenly from picture to picture: every sway, wave and cloud goes by it. */
let _owOff = null, _owOffAt = 0, _owLast = 0;
/** The time of the picture being made, in seconds: ONE for everything in it. What moves by the clock and is asked twice in a picture (a tram, then whoever
 *  sits in it, ten milliseconds of work later) is in one place, and it goes on by the time between two pictures, not by how long the script took this time.
 *  Out of a picture (a hidden page, a message, Node): the time it is. */
function gardenPicture() { const p = performance.now(), L = typeof document !== 'undefined' && !document.hidden && document.timeline, t = L ? L.currentTime : null; return (t != null && t <= p && p - t < 1500 ? +t : p) / 1000; }
function gardenSeconds() {
  const p = performance.now() / 1000, w = _gdNow() / 1000, q = gardenPicture(); if (_owOff == null) { _owOff = w - p; _owOffAt = p; return (_owLast = q + _owOff); }
  const dt = Math.min(1, Math.max(0, p - _owOffAt)), e = w - p - _owOff; _owOffAt = p; if (Math.abs(e) > .6) { _owOff += e; return (_owLast = q + _owOff); } _owOff += Math.max(-dt * .05, Math.min(dt * .05, e)); const t = q + _owOff; return t < _owLast && _owLast - t < .7 ? _owLast : (_owLast = t);   // (never a step back)
}
function _owClockIn(n, host) {
  const t1 = Date.now(), t0 = _ow.ckN && _ow.ckT && n === _ow.ckN ? _ow.ckT : 0; if (!t0) return; _ow.ckT = 0;   // clock-ok: measuring the two clocks
  const rtt = t1 - t0; if (rtt < 0 || rtt > 6000) return; _ow.S.push({ rtt, off: host - (t0 + t1) / 2 }); if (_ow.S.length > 9) _ow.S.shift();
  const b = _ow.S.reduce((a, q) => q.rtt < a.rtt ? q : a); _ow.aim = Math.max(-CO_SKEW_MAX, Math.min(CO_SKEW_MAX, b.off)); _ow.rtt = b.rtt;
  if (!_ow.known || Math.abs(_ow.aim - _ow.skew) > 1500) { const d = _ow.aim - _ow.skew; _ow.skew = _ow.aim; _ow.known = true; for (const r of _ow.v.values()) { if (r.till) r.till += d; r.at += d; } }
}

/* ---------- chance, the same for both ---------- */
function coRand(key, slot) { let h = gardenHash(key + '|' + (slot == null ? '' : slot)); h = Math.imul(h ^ h >>> 15, 2246822519); h = Math.imul(h ^ h >>> 13, 3266489917); return ((h ^ h >>> 16) >>> 0) / 4294967296; }
/** Which slot of `len` seconds a thing is in: { i, k (0 to 1 through it), t (seconds into it) }. Each key has its own beginning, so they never all turn at once. */
function coSlot(key, len, at) { const t = (at == null ? gardenSeconds() : at) / len + coRand(key, 'slot'), i = Math.floor(t); return { i, k: t - i, t: (t - i) * len }; }

/* ---------- the state of a thing ---------- */
const _owSys = (k) => k.slice(0, k.indexOf('.')), _owNowMs = () => _gdNow();
function _owLive(r) { return !!r && !(r.till && r.till < _owNowMs()); }
/** { n, v, w } or null. */
function coGet(k) { const r = _owMap().get(k); return _owLive(r) ? r : null; }
function coNum(k, or) { const r = coGet(k); return r ? r.n : or === undefined ? 0 : or; }
/** Every row of a system that holds: [[thing, row], ...]. */
function coAll(sys) { const L = [], p = sys + '.'; for (const [k, r] of _owMap()) if (k.startsWith(p) && _owLive(r)) L.push([k.slice(p.length), r]); return L; }
/** What a system does with its rows: ok(thing, row, slot) may refuse a friend's; on(thing, row or null, mine) runs when one changes. */
function coOn(sys, o) { const M = _owSysM || (_owSysM = new Map()); if (o && o.ok && M.has(sys) && M.get(sys).ok && String(M.get(sys).ok) !== String(o.ok)) /* (the same thing again is the 3D world built anew for a visit) */ console.error('[one world] two things share the name ' + sys); M.set(sys, Object.assign(M.get(sys) || {}, o || {})); }
function coWorld(sys, o) { coOn(sys, Object.assign({ world: true }, o)); }
function _owTellOn(k, r, mine) { const S = _ow.sys.get(_owSys(k)); if (S && S.on) try { S.on(k.slice(k.indexOf('.') + 1), r, mine); } catch (e) { console.error('[one world] ' + k, e); } }
function _owGive(k, r, mine) { const S = _ow.sys.get(_owSys(k)); if (S && S.world && S.give && !mine) try { S.give(k.slice(k.indexOf('.') + 1), r); } catch (e) { console.error('[one world] ' + k, e); } }
function _owPut(M, k, n, v, ttl, w) { if (!M.has(k) && M.size >= CO_ROWS) { let old = null; for (const [q, r] of M) { if (!_owLive(r)) { old = q; break; } if (old == null && r.till) old = q; } M.delete(old == null ? M.keys().next().value : old); } const r = { n, v: v || '', till: ttl ? _owNowMs() + ttl * 1000 : 0, w: w || 0, at: _owNowMs() }; M.set(k, r); return r; }
const _owRow = (k, r) => { const q = { o: 'row', k, n: r.n, w: r.w || 0 }; if (r.v) q.v = r.v; if (r.till) q.t = Math.max(1, Math.min(864000, Math.ceil((r.till - _owNowMs()) / 1000))); return q; };
/** Say how a thing is. o: { v, ttl (seconds) }. It is so at once here; friends see it a moment later. */
function coSet(k, n, o) {
  if (!_OW_KEY.test(k)) return null; const v = o && o.v != null ? String(o.v) : '', ttl = o && o.ttl ? Math.max(1, Math.min(864000, Math.round(o.ttl))) : 0; n = Math.round(Number(n) || 0); if (!_OW_V.test(v)) return null;
  const M = _owMap(), was = M.get(k); if (_owLive(was) && was.n === n && was.v === v && !ttl && !was.till) return was; const r = _owPut(M, k, n, v, ttl, _owAway() && typeof _glv !== 'undefined' ? _glv.w || 0 : 0);
  if (_ow.role === 'guest') { const q = { o: 'set', k, n }; if (v) q.v = v; if (ttl) q.t = ttl; _ow.wait.set(k, { at: performance.now(), q, tries: 0, was: _ow.wait.has(k) ? _ow.wait.get(k).was : was ? was.n + '|' + was.v : '' }); _owSend(q); } else if (_ow.role === 'host') _owSend(_owRow(k, r));
  _owTellOn(k, r, true); return r;
}
function coDel(k) { const M = _owMap(); if (!M.delete(k)) return; if (_ow.role) { const q = { o: 'del', k }; if (_ow.role === 'guest') _ow.wait.set(k, { at: performance.now(), q, tries: 0 }); _owSend(q); } _owTellOn(k, null, true); }
/** Has this been taken, dug, lifted...? In your own garden `mine` (your save) answers; on a visit the host's word does. */
function coTaken(sys, thing, mine) { if (_owAway() && _ow.ready) return !!coGet(sys + '.' + thing); return typeof mine === 'function' ? !!mine() : !!mine; }

/* ---------- what is found is found for both ----------
   A find's own key in the save (led, seen or wd) is its name in the shared world too: 'fd.<key>'. In the garden you stand in it is there or it is
   gone, for everybody at once; and what was in it goes into BOTH saves, under the same key, so never twice.
     coFound(k, had)          has it been taken here? had: what your own save says (at home, or before the host has answered)
     coFind(k, own, { c, x, i, how })   you took it: tell the others what was in it (own: the key it has in your save, when that is not k)
   A module whose places differ from garden to garden says so once: coFindOn('td.', { own: (k) => my key for it on a visit, give, today }). */
const _owf = { on: _owfOn || (_owfOn = []), said: [], sayT: 0 };
const OWF_GIFT = /^(?:(?:sh|rp|fos|mat|seed|decor|cur|recipe|bug|keep|crop):[a-z0-9-]{1,32}|fertiliser|bait)$/;
function coFindOn(pre, o) { (_owfOn || (_owfOn = [])).push(Object.assign({ pre }, o)); }
const _owfRule = (k) => { for (const r of _owf.on) if (k.startsWith(r.pre)) return r; return null; };
/** A find's name as it can travel. */
function coFindKey(k) { k = String(k); if (/^[A-Za-z0-9_.,:|-]{1,54}$/.test(k)) return k; return k.replace(/[^A-Za-z0-9_.,:|-]+/g, '-').slice(0, 40) + '-' + (gardenHash(k) >>> 0).toString(36); }
function coFound(k, had) { return coTaken('fd', coFindKey(k), had); }
function _owfPack(o) { const i = Object.entries(o && o.i || {}).filter(([k, n]) => OWF_GIFT.test(k) && n > 0).slice(0, 3).map(([k, n]) => k + ',' + Math.min(5, n | 0)), c = Math.max(0, Math.min(150, Math.round(o && o.c || 0))), x = Math.max(0, Math.min(20, Math.round(o && o.x || 0))); let v = c + ',' + x; for (const q of i) if (v.length + q.length < 78) v += ';' + q; return v; }
function _owfRead(v) { const L = String(v || '').split(';'), a = /^(\d{1,3}),(\d{1,2})$/.exec(L[0]); if (!a) return { c: 0, x: 0, i: {} }; const i = {}; for (const q of L.slice(1, 4)) { const m = /^(.+),([1-5])$/.exec(q); if (m && OWF_GIFT.test(m[1])) i[m[1]] = Number(m[2]); } return { c: Math.min(150, Number(a[1])), x: Math.min(20, Number(a[2])), i }; }
const _owfNight = () => { const p = gardenParts(); return Math.max(60, 86400 - p.s); };
function coFind(k, own, o) { if (!_ow.role) return; const R = _owfRule(k = coFindKey(k)); coSet('fd.' + k, 1, { v: _owfPack(o), ttl: R && R.ttl ? R.ttl(k) : _owfNight() }); }
coWorld('fd', {
  ok: (k, q) => q.o === 'set' && q.n === 1 && !coFoundOwn(k),   // (two at once: the first one has it, the other sees it gone)
  list: () => { const g = _gdG(), out = []; for (const [M, f] of [[g.led, 0], [g.seen, 0], [g.wd, 0]]) for (const k of Object.keys(M || {})) { const R = _owfRule(k); if (R && !R.not && (!R.today || R.today(k, M[k]))) out.push([coFindKey(k), 1, '']); } for (const R of _owf.on) if (R.list) for (const k of R.list()) out.push([k, 1, '']); return out.slice(-600); },
  give: (k, r) => {
    if (!r.n) return; const R = _owfRule(k), away = _owAway(), own = away && R && R.own ? R.own(k) : k, E = _owfRead(r.v), g = _gdG(); if (!own) return;
    if (R && R.give) { if (R.give(k, own, E, r) === false) return; } else { if (g.led[own]) return; const e = { d: _gdToday(), k: R && R.k || 'dp', c: E.c, x: E.x, n: 1 }; if (Object.keys(E.i).length) e.i = E.i; g.led[own] = e; }
    _gdSave(); if (!(R && R.quiet) && (E.c || Object.keys(E.i).length)) _owfSay(r.w, E);
  },
});
/** Is it gone from this garden, says this garden's own save? (the host's page asks, for a friend) */
function coFoundOwn(k) { const g = _gdG(), R = _owfRule(k); return R && R.had ? !!R.had(k) : !!(g.led && g.led[k] || g.seen && g.seen[k] || g.wd && g.wd[k]); }
/** One quiet line for a handful of finds, not one each. */
function _owfSay(w, E) {
  const S = _owf.said[0] || (_owf.said[0] = { c: 0, i: {}, w }); S.c += E.c; for (const [k, n] of Object.entries(E.i)) S.i[k] = (S.i[k] || 0) + n; clearTimeout(_owf.sayT);
  _owf.sayT = setTimeout(() => { _owf.said.length = 0; const A = _gll.actors.get(S.w), who = A && A.n ? String(A.n).split(/\s+/)[0] : 'Your friend', words = typeof gardenShoreGiftWords === 'function' ? gardenShoreGiftWords(S) : S.c + ' coins'; if (words) gardenToast(`${who} found ${words}. The same for you.`, { icon: 'users' }); }, 1800);
}

/* ---------- done together ----------
   What one of you does in the garden you share counts for both: coBothOn('isle', (what) => ...) says what it means in a save, coBoth('isle', 'x')
   tells the other's page, which does it to its own save. coHere(): may you change things and be paid here? At home yes, and with a friend beside you. */
var _owBothOn; const _owBoth = _owBothOn || (_owBothOn = new Map());
function coHere() { return !(typeof gardenVisitOn === 'function' && gardenVisitOn()) || coLinked(); }
function coBothOn(kind, fn) { (_owBothOn || (_owBothOn = new Map())).set(kind, fn); }
function coBoth(kind, what) { if (_ow.role) coSet('bo.' + kind + '.' + coFindKey(what), Math.floor(_owNowMs() / 1000) % 1e8, { ttl: 6 }); }
coOn('bo', { ok: (t, q) => q.o === 'set' && _owBoth.has(t.split('.')[0]), on(t, r, mine) { if (mine || !r) return; const i = t.indexOf('.'), f = _owBoth.get(t.slice(0, i)); if (f) f(t.slice(i + 1), r); } });

/* ---------- to and fro ---------- */
function _owSend(op) { _ow.out.push(op); if (!_ow.outT) _ow.outT = setTimeout(_owFlush, 45); }
function _owBody(L, send) { for (let i = 0; i < L.length;) { const ops = []; let n = 60; while (i < L.length && ops.length < GCO2_OPS_MAX) { const l = JSON.stringify(L[i]).length + 1; if (ops.length && n + l > 3500) break; n += l; ops.push(L[i++]); } send({ ops }); } }
function _owFlush() {
  _ow.outT = 0; const M = new Map(); for (const q of _ow.out) M.set(q.k ? q.o === 'del' || q.o === 'row' || q.o === 'set' ? 'r' + q.k : q.k : q.o + (q.n || ''), q); _ow.out = []; const L = [...M.values()].filter(q => coOpClean(q, _ow.role === 'guest')); if (!L.length) return;   // (only the last word about a thing)
  if (_ow.role === 'guest') _owBody(L, (b) => _glvSend('co', b)); else if (_ow.role === 'host') { const now = performance.now(), R = _ow.rep || (_ow.rep = new Map()); for (const q of L) if (q.k && !(q.t <= 5)) R.set(q.k, { at: now, n: 0 }); _owBody(L, (b) => _glhSend('all', 'co', b)); }
}
/** (a friend's page) Say it all again: they are back after a break, or their sum is another than mine. What I have stands till the answer is whole, so nothing blinks. */
function _owAgain() { if (_ow.role !== 'guest') return; _ow.ask = true; _ow.hiAt = -1e9; _ow.hiN = 0; for (const w of _ow.wait.values()) { w.at = -1e9; w.tries = 0; } }
/** One number for all that holds till it is changed: the same on both pages, or one of them has missed something. */
function _owSum(rows) { let h = 0, n = 0; for (const q of rows) { if (q.t || q.till || /^(?:sky|at|sm)\./.test(q.k)) continue; h = (h + (gardenHash(q.k + '|' + q.n + '|' + (q.v || '')) >>> 0)) % 1e9; n++; } return (h + n) % 1e9; }
/** And one for what ends by itself, with the sky: only what still has a while to go, for at its very end one page has let go of it and the other not yet. */
function _owSumT(rows) { let h = 0, n = 0; const now = _owNowMs(); for (const q of rows) { const left = q.t ? q.t * 1000 : q.till ? q.till - now : 0; if (/^(?:at|sm|bo)\./.test(q.k) || !(left > 12000 || !left && q.k.startsWith('sky.'))) continue; h = (h + (gardenHash(q.k + '|' + q.n + '|' + (q.v || '')) >>> 0)) % 1e9; n++; } return (h + n) % 1e9; }
const _owSumRow = (L) => ({ o: 'row', k: 'sm.0', n: _owSum(L), w: 0 }), _owSumTRow = (L) => ({ o: 'row', k: 'sm.1', n: _owSumT(L), w: 0 });
/** (a friend's page) One sum was wrong: ask for the next in three seconds, not in twenty. */
function _owSoon(now) { if (now >= (_ow.badAt || 0)) _ow.ckAt = Math.min(_ow.ckAt, now - 17000); }
function _owSumTIn(n) {
  if (_ow.re || !_ow.ready || _ow.ask || _ow.wait.size || _ow.out.length) return; const L = [], now = performance.now(); for (const [k, r] of _ow.v) if (_owLive(r)) L.push({ k, n: r.n, v: r.v, till: r.till });
  if (_owSumT(L) === n) { _ow.badT = 0; return; } if ((_ow.badT = (_ow.badT || 0) + 1) < 2 || now < (_ow.badTAt || 0)) { _owSoon(now); return; } _ow.badT = 0; _ow.badTAt = now + 60000; _ow.sumBad = (_ow.sumBad || 0) + 1; if (typeof _glyDiffer === 'function') _glyDiffer('ending rows'); _owAgain();
}
function _owSumIn(n) {
  if (_ow.re) { _ow.reSum = n; return; }
  if (!_ow.ready || _ow.ask || _ow.wait.size || _ow.out.length) return; const L = []; for (const [k, r] of _ow.v) if (_owLive(r)) L.push({ k, n: r.n, v: r.v, till: r.till });
  if (_owSum(L) === n) { _ow.bad = 0; _ow.badN = 0; return; } const now = performance.now(); if ((_ow.bad = (_ow.bad || 0) + 1) < 2 || now < (_ow.badAt || 0)) { _owSoon(now); return; } _ow.bad = 0; _ow.badN = Math.min(5, (_ow.badN || 0) + 1); _ow.badAt = now + 15000 * 2 ** _ow.badN; _ow.sumBad = (_ow.sumBad || 0) + 1; if (typeof _glyDiffer === 'function') _glyDiffer('rows'); _owAgain();   // (twice running; and rarer and rarer if it does not help)
}
/** Everything as it is, for somebody who has just come in. */
function _owAllFor() {
  const M = new Map(); for (const [s, S] of _ow.sys) if (S.world && S.list) try { for (const [k, n, v] of S.list() || []) { const q = coOpClean({ o: 'row', k: s + '.' + k, n: Math.round(n) || 0, v: v || undefined, w: 0 }, false); if (q) M.set(q.k, q); } } catch (e) { console.error('[one world] ' + s, e); }
  for (const [k, r] of _ow.own) if (_owLive(r)) M.set(k, _owRow(k, r)); return [...M.values()].slice(-CO_ROWS);
}
/** (the garden's page) Everything, unasked: this page did not hear or was not heard for a while. */
function _owTellAll(f) { const L = _owAllFor(); _owBody([{ o: 'fresh' }].concat(L, [_owSumRow(L), { o: 'ready' }]), (b) => _glhSend(f, 'co', b)); }
function _owHostIn(ev) {
  for (const raw of ev.ops || []) {
    const q = coOpClean(raw, true); if (!q) continue;
    if (q.o === 'ck') { const now = performance.now(), S = _ow.sumTo || (_ow.sumTo = new Map()), sum = !(now - S.get(ev.f) < 2500); if (sum) S.set(ev.f, now); _glhSend(ev.f, 'co', { ops: [{ o: 'ck', n: q.n, v: String(Math.round(_gdNow())) }].concat(sum ? ((L) => [_owSumRow(L), _owSumTRow(L)])(_owAllFor()) : []) }); continue; }
    if (q.o === 'hi') { _owSkySay(true); _owTellAll(ev.f); continue; }
    const S = _ow.sys.get(_owSys(q.k)), had = _ow.own.get(q.k); let ok = !!S && !S.mine; if (ok && q.o === 'set' && S.ok) try { ok = S.ok(q.k.slice(q.k.indexOf('.') + 1), q, ev.w) !== false; } catch (e) { ok = false; }
    if (!ok) { _glhSend(ev.f, 'co', { ops: [_owLive(had) ? _owRow(q.k, had) : { o: 'del', k: q.k }] }); continue; }
    if (q.o === 'del') { _ow.own.delete(q.k); _owSend({ o: 'del', k: q.k }); _owTellOn(q.k, null, false); continue; }
    const r = _owPut(_ow.own, q.k, q.n, q.v, q.t, ev.w); _owSend(_owRow(q.k, r)); _owGive(q.k, r, false); _owTellOn(q.k, r, false);
  }
}
function _owGuestIn(ev) {
  for (const raw of ev.ops || []) {
    const q = coOpClean(raw, false); if (!q) continue;
    if (q.o === 'ck') { _owClockIn(q.n, Number(q.v)); continue; }
    if (q.o === 'fresh') { _ow.re = new Set(); if (!_ow.ready) _ow.v.clear(); continue; }   // (told again: the old stands till the new is whole)
    if (q.k === 'sm.0') { _owSumIn(q.n); continue; } if (q.k === 'sm.1') { _owSumTIn(q.n); continue; }
    if (q.o === 'ready') { const re = _ow.re; _ow.re = null; _ow.ask = false; if (re && _ow.ready && _owSum([...re].map(k => Object.assign({ k }, _ow.v.get(k)))) === _ow.reSum) /* (a part of it lost on the way takes nothing away: the next sum finds it) */ for (const k of [..._ow.v.keys()]) if (!re.has(k) && !_ow.wait.has(k)) { _ow.v.delete(k); _owTellOn(k, null, false); } _ow.ready = true; _ow.restAt = performance.now();   /* (greeted: where I stand is said now, whatever of it was lost before) */ for (const [s, S] of _ow.sys) if (S.ready) try { S.ready(); } catch (e) { console.error('[one world] ' + s, e); } continue; }
    const W = _ow.wait.get(q.k), mine = !!W, qv = q.n + '|' + (q.v || ''); if (W && !W.tries && q.o === 'row' && qv !== W.q.n + '|' + (W.q.v || '') && (q.w === _glv.w || qv === W.was)) continue;   // (an older word about it, from before what I have just done: mine is on its way)
    if (_ow.re && q.o === 'row') { _ow.re.add(q.k); if (mine) continue; } _ow.wait.delete(q.k);   // (what I have just done and they have not answered yet is newer than the list)
    if (q.o === 'del') { if (_ow.v.delete(q.k)) _owTellOn(q.k, null, false); continue; }
    const was = _ow.v.get(q.k), same = _owLive(was) && was.n === q.n && was.v === (q.v || ''), r = _owPut(_ow.v, q.k, q.n, q.v, q.t, q.w); if (same && mine) continue; if (_ow.ready && q.w !== _glv.w && !(same && (_ow.re || _owNowMs() - was.at < 8000))) _owGive(q.k, r, false); if (!same) _owTellOn(q.k, r, false);
  }
}

/* ---------- the sky both stand under ---------- */
const _owV = () => typeof window !== 'undefined' && window.Vale3D && window.Vale3D.U ? window.Vale3D : null;
/** The host's sky, whole: rain or snow now, how deep the puddles and the snow are, how long since it changed. */
function _owSkySay(now) {
  if (_owAway()) return; let v = ''; try { const m = gardenModel(), r = m && m.rain || {}, sn = typeof gardenSnowNow === 'function' ? gardenSnowNow() : null, V = _owV(), U = V && V.U, c = (x) => Math.round(Math.max(0, Math.min(1, Number(x) || 0)) * 100); v = [r.snow ? 2 : r.now ? 1 : 0, c(U && U.uPud && U.uPud.value), c(U && U.uWet && U.uWet.value), c(sn && sn.falling), c(sn && sn.lying), U && U.uTrod ? c(U.uTrod.value) : 100, c(gardenFog(m))].join(','); } catch (e) { return; }
  const kind = v.split(',')[0] + '|' + v.split(',')[3] + '|' + v.split(',')[4] + '|' + v.split(',')[6], t = performance.now(); if (!now && kind === _ow.sky && t - _ow.skyAt < 20000) return; _ow.sky = kind; _ow.skyAt = t; coSet('sky.w', 0, { v });
}
/** How thick the fog is, 0 to 1: the live weather's fog or mist, or a damp or cold dawn (the same rule the stories go by). In a friend's garden: theirs. */
function gardenFog(m) {
  const sk = coSky(); if (sk) return sk.fog; let c = ''; try { const w = typeof _gdWeather === 'function' ? _gdWeather() : null; c = w && w.current && w.current.cond || ''; } catch (e) { /* no weather */ }
  return c === 'fog' ? 1 : c === 'mist' ? .65 : typeof wdTaleFog === 'function' && wdTaleFog(m) ? .5 : typeof gardenEventOn === 'function' && gardenEventOn('fog') && !(m && m.rain && m.rain.snow) ? .8 : 0;
}
/** { wx, pud, wet, falling, lying, trod, fog } of the friend's garden you stand in, or null. */
function coSky() { const r = _owAway() ? coGet('sky.w') : null; if (!r) return null; if (r.sk) return r.sk; const a = r.v.split(',').map(Number); if (a.length < 6 || a.some(x => !Number.isFinite(x))) return null; return (r.sk = { wx: a[0], pud: a[1] / 100, wet: a[2] / 100, falling: a[3] / 100, lying: a[4] / 100, trod: a[5] / 100, fog: Math.max(0, Math.min(1, (a[6] || 0) / 100)), at: r.at }); }
coOn('sky', { mine: true, on() { if (_owAway() && typeof _gdvTouch === 'function') _gdvTouch(); } });

/* ---------- somewhere else at once ----------
   Off a train, through a map, out of a cellar: whoever is suddenly far away is there on every screen, and is not seen sliding across the country. */
coOn('at', { ok: (k, q, w) => k === String(w), on(k, r, mine) { if (mine || !r) return; const A = _gll.actors.get(Number(k)), W = r.v.split(','), still = W[2] === '0', a = W.slice(0, 2).map(Number); if (A && !A.rd) { if (W[3]) { const o = A.flo, f = W[3].split('_'); if (!o || o.R.id !== f[0] || o.car !== +f[1] || o.part !== +f[2] || !A.moving && Math.hypot(o.tx - f[3] / 100, o.tz - f[4] / 100) > .12) gardenFloorHear(A, { fl: W[3] }); return; } A.flTold = null; if (A.flo && a.every(Number.isFinite)) { A.flo = null; A.trk && (A.trk.on = false); A.moving = false; A.x = a[0]; A.y = a[1]; A.key = ''; } }   /* (at rest on a floor that moves it is that floor and the place on it that is said; and who rests on the ground is on no floor, whatever was missed) */ if (still) { if (A && a.length === 2 && a.every(Number.isFinite)) _owRest(A, a[0], a[1]); return; } if (!A || a.length !== 2 || !a.every(Number.isFinite) || a[0] < 0 || a[1] < 0 || a[0] >= GARDEN_WORLD.cols || a[1] >= GARDEN_WORLD.rows || Math.hypot(a[0] - A.x, a[1] - A.y) < 5) return; _owStandAt(A, a[0], a[1]); } });
function _owStandAt(A, x, y) { A.x = x; A.y = y; A.tx = null; A.ty = null; A.way = null; A.pace = 0; A.moving = false; A.drift = null; A.stationaryPosition = null; A.goLater = null; A.leap6 = null; if (A.trk) A.trk.on = false; A.key = ''; }   /* (nor is a leap still in the air there, nor a step kept from where they were: goLater walked them all the way back there the next time they got up) */
/* The host's page has missed what its own server told it (its stream was down): every visitor says whole what they are doing and where they are. */
coOn('ag', { ok: (k, q, w) => k === '0' && w === 0, on(k, r, mine) { if (!mine && r && _gll.role === 'visit') _glvTellMe(0); } });
/** Where a friend has come to rest, said once when they stand still (they were nudged aside, or slid the last half step): their body goes there softly. */
function _owRest(A, x, y, n9) {
  if (!n9) A.restSaid = { x, y, t: performance.now(), n: 0 }; clearTimeout(A.restL); if (A.leap6 && !A.rd && (n9 || 0) < 20) { A.restL = setTimeout(() => _owRest(A, x, y, (n9 || 0) + 1), 400); return; }   // (still coming down, as seen from here: afterwards. A new step of theirs calls it off)
  if (typeof trkFoot === 'function') { const p = trkFoot(x, y); x = p.x; y = p.y; }
  if (typeof trkRest === 'function' && trkRest(A, x, y)) return;   // (the word of their stop was lost: this one stops them)
  if (A.moving && !A.rd && !A.top && !A.leap6 && !A.rm && !A.away && Math.hypot(x - A.x, y - A.y) > 8) { _owStandAt(A, x, y); return; }   // (they stand there, and here they are still walking to it from far off, after a reload: they are there)
  if (A.moving || A.rd || A.top || A.leap6 || A.rm || A.away || !(Math.hypot(x - A.x, y - A.y) > .12 || typeof gardenFeetOn === 'function' && gardenFeetOn() && Math.abs(_wfFloor(x, y) - _wfFloor(A.x, A.y)) > .15)) return;   /* (a hand's breadth is nothing on the flat, and a whole step on a stair) */ clearInterval(A.restT); let n = 0;
  // (standing somewhere else altogether, and nothing on its way there: the word that took them there was lost. They are there now; a walk that does set off in the next moment is left alone)
  if (Math.hypot(x - A.x, y - A.y) > 3) { const x0 = A.x, y0 = A.y; A.restT = setInterval(() => { if (A.moving || A.tx != null || A.rd || A.flo || A.top || A.leap6 || A.rm || A.away || A.bk || A.bkOn != null || A.x !== x0 || A.y !== y0) { clearInterval(A.restT); return; } if (++n < 24) return; clearInterval(A.restT); _owStandAt(A, x, y); }, 33); return; }
  A.restT = setInterval(() => { if (A.moving || A.rd || ++n > 14) { clearInterval(A.restT); return; } A.x += (x - A.x) * .3; A.y += (y - A.y) * .3; A.stationaryPosition = null; A.key = ''; }, 33);
}
function _owHere(now) {
  if (typeof _gw === 'undefined' || !_gw.on || !Number.isFinite(_gw.px) || _gw.px >= GARDEN_ROOM_X) { _ow.px = null; return; } const dt = (now - (_ow.pt || 0)) / 1000, far = _ow.px == null ? 0 : Math.hypot(_gw.px - _ow.px, _gw.py - _ow.py), O = gardenFloorOn(), key = O ? O.R.id + O.car + O.part : '', lx = O ? O.lx : _gw.px, ly = O ? O.lz : _gw.py, at = 'at.' + (_ow.role === 'guest' ? _glv.w : 0), on = !O && typeof gardenRiding === 'function' && gardenRiding();
  if (far > 6 + 14 * dt) { coSet(at, Math.round(now) % 1e6, { v: _gw.px.toFixed(1) + ',' + _gw.py.toFixed(1) + (O ? ',1,' + gardenFloorWire() : ''), ttl: 5 }); _ow.restAt = now; } else if (key !== _ow.pk || Math.hypot(lx - _ow.lx, ly - _ow.ly) > .02) _ow.restAt = now; else if (_ow.restAt && now - _ow.restAt > 600 && !on) { _ow.restAt = 0; coSet(at, Math.round(now) % 1e6, { v: _gw.px.toFixed(2) + ',' + _gw.py.toFixed(2) + ',0' + (O ? ',' + gardenFloorWire() : ''), ttl: 5 }); }
  _ow.px = _gw.px; _ow.py = _gw.py; _ow.pt = now; _ow.pk = key; _ow.lx = lx; _ow.ly = ly;
}

/* ---------- not inside each other ----------
   Two who have both come to rest in one spot (off the same ramp, through the same door): one of them takes half a step aside, on a floor that moves as on the ground.
   Each page moves its own player only: the one with the higher place in the garden, or whoever has nothing to do when the other sits, plays or fishes. Nothing stops
   anybody: you walk through a friend as ever, and a key of yours comes first. */
const OW_APART = Object.freeze({ near: .38, to: .56, turns: [0, .6, -.6, 1.2, -1.2, 1.9, -1.9, 2.6, -2.6, Math.PI] });
function _owMeBusy() { return !!(_gw.moving || _gw.keys && _gw.keys.size || _gw.path && _gw.path.length || _gw.then || _gw.hold || _gw.boat || _gw.netting || _ride.on || _lp.r || _tops.on || _ght.swim || _ga.cur || _bo.on || _pe.H || _gwFishBusy() || usSceneBusy()); }
function _owApart() {
  if (!_gll.actors || !_gll.actors.size || _gw.px >= GARDEN_ROOM_X || _grm.on || _owMeBusy()) { _ow.in = 0; return; }
  const O = gardenFloorOn(), me = _glHandsMe(), x = _gw.px, z = _gw.py * .8; let F = null, fx = 0, fz = 0;
  for (const A of _gll.actors.values()) {
    if (!A || A.me || A.away || A.stale || A.rm || A.moving || A.tx != null || A.rd || A.leap6 || A.hop6 || A.top || A.bk || !Number.isFinite(A.x) || !gardenFriendHere(A)) continue; if (O ? !A.flo || A.flo.R !== O.R || A.flo.car !== O.car || A.flo.part !== O.part || Math.abs((A.flo.ry || 0) - O.ry) > .5 : A.flo) continue;
    const dx = x - A.x, dz = z - A.y * .8; if (Math.hypot(dx, dz) >= OW_APART.near || !(me > A.w || A.actId || A.fish)) continue; F = A; fx = dx; fz = dz; break;
  }
  if (!F) { _ow.in = 0; return; } if (++_ow.in < 3) return; _ow.in = 0;   // (three looks running, most of a second: nobody is only passing)
  const l = Math.hypot(fx, fz), way = l > .04 ? Math.atan2(fz, fx) : (_gmv.h || 0) * Math.PI / 180 + Math.PI / 2, y0 = O ? O.ry : _wfFloor(_gw.px, _gw.py);
  for (const t of OW_APART.turns) {
    const X = F.x + Math.cos(way + t) * OW_APART.to, Z = F.y * .8 + Math.sin(way + t) * OW_APART.to;
    if (O) { const L = _flLocal(_fl.g, X, Z, {}), r = _flRect(O.R.floor[O.part], L.x, L.z, -.1, null, O.ry); if (!r || r[5] && (r[5].gate || r[5].rim) || Math.abs(_flAt(r, L.x, L.z) - y0) > .2) continue; }
    else if (!_gwFree(X, Z / .8) || Math.abs(_wfFloor(X, Z / .8) - y0) > .25 || !_gwLos({ x: _gw.px, y: _gw.py }, { x: X, y: Z / .8 })) continue;
    _gw.clickRun = false; _gw.path = [{ x: X, y: Z / .8 }]; _gwEnsureLoop(); return;
  }
}

/* ---------- its beat ---------- */
/** (the garden's page) What changed is said twice more once it has settled, as it stands then: a row that got lost was found by the sum only, half a minute later. */
function _owRepeat(now) {
  const R = _ow.rep; if (!R || !R.size) return; const L = []; for (const [k, q] of R) if (now - q.at > (q.n ? 2300 : 1100)) { const r = _ow.own.get(k); L.push(_owLive(r) ? _owRow(k, r) : { o: 'del', k }); if (q.n) R.delete(k); else { q.n = 1; q.at = now; } }
  if (L.length && !R.size && now - (_ow.sumAt || -1e9) > 2500) { _ow.sumAt = now; const A = _owAllFor(); L.push(_owSumRow(A), _owSumTRow(A)); }   // (all is said and quiet: with the sum, so that a row lost all three times is missed now and not at the next look round)
  if (L.length) _owBody(L, (b) => _glhSend('all', 'co', b));
}
function _owTick() {
  const role = _owRole(), gen = role === 'guest' ? [_glv.fid, _glv.boot, _glv.gen].join('|') : role, now = performance.now();
  if (gen !== _ow.gen) {
    const was = _ow.role, same = role === 'guest' && was === 'guest' && _ow.fid === _glv.fid; if (same) { _ow.gen = gen; _owAgain(); } else { _ow.fid = role === 'guest' ? _glv.fid : ''; _ow.re = null; _ow.ask = false; _ow.bad = _ow.badN = _ow.badAt = 0; _ow.gen = gen; _ow.role = role; _ow.out = []; _ow.wait.clear(); _ow.ready = false; _ow.hiAt = -1e9; _ow.hiN = 0; _ow.S = []; _ow.ckAt = -1e9; _ow.ckT = 0; if (role === 'guest' || was === 'guest') _ow.v.clear(); if (role !== 'guest') { _ow.known = false; _ow.skew = _ow.aim = 0; }
    for (const [s, S] of _ow.sys) if (S.link) try { S.link(role); } catch (e) { console.error('[one world] ' + s, e); }
    }
  }
  if (!_owAway() && !role && _ow.skew) _ow.skew = _ow.aim = 0;
  if (role === 'guest' && _glvOff()) { if (!_glv.offAt) _glv.offAt = Date.now(); }   // clock-ok: since when nothing gets through (_glvTake tells it all again when it does)
  else if (role === 'guest') {
    for (const [k, w] of _ow.wait) if (now - w.at > (w.tries < 2 ? 1400 : w.tries < 5 ? 4000 : 10000)) { w.at = now; if (++w.tries > 12 || w.q.t <= 5 && now - (w.born || (w.born = now)) > 8000) _ow.wait.delete(k); else _owSend(w.q); }   // (before the hello: so their list has it. A page always answers: no answer means it did not hear, so it is said again for a minute and a half, only where somebody stood is soon old. While nothing gets through it all waits)
    if ((!_ow.ready || _ow.ask) && now - _ow.hiAt > (_ow.hiN < 4 ? 3000 : 15000)) { _ow.hiAt = now; _ow.hiN++; _owSend({ o: 'hi' }); }
    if (now - _ow.ckAt > (_ow.S.length < 6 ? 900 : 20000)) { _ow.ckAt = now; _ow.ckN = (_ow.ckN + 1) % 1e9; _ow.ckT = Date.now(); _glvSend('co', { ops: [{ o: 'ck', n: _ow.ckN }] }); }   // clock-ok: measuring the two clocks
    const d = _ow.aim - _ow.skew; if (d) _ow.skew += Math.max(-8, Math.min(8, d));
  }
  if (role) { _owHere(now); _owApart(); } else _ow.px = null; if (role === 'host') { _owSkySay(false); _owRepeat(now); } else if (_ow.rep) _ow.rep.clear();
  if ((_ow.sweep = (_ow.sweep || 0) + 1) % 80 === 0) for (const M of [_ow.own, _ow.v]) for (const [k, r] of M) if (!_owLive(r)) { M.delete(k); if (M === _owMap()) _owTellOn(k, null, false); }
}
{
  let on = false; const start = () => {
    if (on || typeof _glhEvent !== 'function' || typeof _glvEvent !== 'function') return; on = true;
    /* eslint-disable no-func-assign */
    { const f = _glhEvent; _glhEvent = function (ev) { if (ev && ev.k === 'co') { _owHostIn(ev); return; } return f.apply(this, arguments); }; }
    { const f = _glvEvent; _glvEvent = function (ev) { if (ev && ev.k === 'co') { _owGuestIn(ev); return; } return f.apply(this, arguments); }; }
    /* eslint-enable no-func-assign */
    setInterval(() => { if (typeof _gw !== 'undefined' && _gw.on) { try { if (_glv.owe && _glv.state === 'live') _glvTellMe(0); _owTick(); } catch (e) { if (!_ow.err) { _ow.err = 1; console.error('[one world]', e); } } } }, 250);
  }; if (typeof document !== 'undefined') setTimeout(start, 0);
}
