/* ============================================================
   THE UNDERSTORY, one scene on every page although words get lost (docs/dev/GARDEN_TOGETHER.md, section 35).
   A scene, a step, its end and a row of the books used to be said once. Now the host's page says the whole state of a scene every two seconds while it
   runs (who is asked in, the step everyone stands on, who wants what, what was done with the hands), its end for twelve seconds more, and every ten
   seconds a short sum of the books; whoever hears that it stands elsewhere puts itself right or asks again. What is heard twice changes nothing.
   ============================================================ */
const US_BEAT = Object.freeze({ ms: 2000, over: 12000, sum: 10000, live: 600000, gone: 4000, ask: 2200, parts: 16 });
const _usb = { over: null, last: '', sumAt: 0, soon: 0, at: -1e9, heard: null, gone: null, left: null, join: null, wrong: new Map(), was: new Map(), full: false };
function _usbClear() { _usb.at = -1e9; _usb.heard = _usb.gone = _usb.left = _usb.join = null; _usb.wrong.clear(); _usb.was.clear(); _usb.full = false; }

/* ---------- the host's page: the whole state, again and again ---------- */
/** What has been said that a page may have missed (called by _usTell). */
function _usbTold(op) { if (_US_PLAY.has(op.o) && !_usb.soon) _usb.soon = setTimeout(() => { _usb.soon = 0; _usBeat(); }, 700); if (op.o === 'over') _usb.over = { k: op.k, a: op.a, at: Date.now() }; else if (op.o === 'scene' && _usb.over && _usb.over.k === op.k) _usb.over = null; }   // clock-ok: how long ago it ended
/** What was found and said in this scene, as it goes with a step. */
function _usbOv(L) { const out = []; let n = 0; for (const q of [...(L.ov || new Map())].reverse()) { const s = q[0] + '=' + q[1]; if (n + s.length > 380) break; n += s.length + 1; out.push(s); } return out.reverse().join(';'); }
function _usbOvKeep(L, t) { if (!t) return; L.ov = L.ov || new Map(); for (const q of String(t).split(';')) { const i = q.indexOf('='); if (i > 0) { L.ov.delete(q.slice(0, i)); L.ov.set(q.slice(0, i), q.slice(i + 1)); } } }
function _usbStep(L, x) { const t = _usbOv(L); return Object.assign({ o: 'step', k: L.id, n: L.seq, x, a: 'in', y: L.hold ? 1 : 0 }, L.y ? { b: 'y' + L.y } : {}, t ? { t } : {}); }
function _usbOps(g, now) {
  const L = _usp.lead, out = []; if (_usb.over && now - _usb.over.at < US_BEAT.over && !(L && !L.done && L.id === _usb.over.k)) out.push(Object.assign({ o: 'over', k: _usb.over.k }, _usb.over.a ? { a: _usb.over.a } : {}));
  if (!L || L.done || !L.in.size || now - L.at > US_BEAT.live) return out;
  if (!L.in.has(g.tag)) { out.push(g.dark || usForAll(L.id) ? { o: 'scene', k: L.id, n: L.seq, a: L.tag === g.tag ? 'host' : L.tag, x: L.x, y: L.hold ? 1 : 0 } : { o: 'veil', k: L.id }); return out; }
  out.push(_usbStep(L, L.x)); if (L.pick) for (const [t, v] of L.pick) out.push({ o: 'pick', k: L.id, n: L.seq, x: v[0], y: v[1], a: t });
  for (const t of L.skip) out.push({ o: 'skip', k: L.id, a: t, n: 1 }); if (!L.skip.size && L.no && now - L.no.at < US_BEAT.over) out.push({ o: 'skip', k: L.id, a: L.no.a, n: 0 });
  const A = L.acts || []; for (let i = Math.max(0, A.length - 10); i < A.length; i++) out.push({ o: 'act', k: L.id, n: L.seq, a: A[i][0], y: A[i][1], x: i + 1, b: 'in' });
  return out;
}
function _usBeat() {
  if (typeof _gll === 'undefined' || _gll.role !== 'host' || typeof _glhSend !== 'function') return; const now = Date.now(), L = _usp.lead, id = L && !L.done ? L.id : '';   // clock-ok: how long ago something was said
  if (_usb.last && _usb.last !== id && !(_usb.over && _usb.over.k === _usb.last)) _usb.over = { k: _usb.last, a: undefined, at: now }; _usb.last = id;
  const G = _usGuests(); if (!G.length) return; const sum = now - _usb.sumAt >= US_BEAT.sum; if (sum) _usb.sumAt = now;
  for (const g of G) { const ops = _usbOps(g, now).filter(o => _usMayHear(o, g.dark)); if (sum && _us.on.has(g.tag)) ops.push({ o: 'ready', k: 'sum', t: usSums(g.dark).join('.') }); if (ops.length) _usSendTo((b) => _glhSend(g.f, 'us', b), ops); }
}
setInterval(() => { try { _usBeat(); } catch (e) { console.error('[story] said again', e); } }, US_BEAT.ms);

/* ---------- the books: sixteen parts, a sum of each ---------- */
const _usPart = (k) => (gardenHash('usp|' + k) >>> 0) % US_BEAT.parts;
function usSums(dark) { const P = Array.from({ length: US_BEAT.parts }, () => 0); for (const k of usKeys('')) if (dark || usRowPublic(k)) { const v = usRowClean(k, usGet(k)), i = _usPart(k); if (v == null) continue; P[i] = (P[i] + (gardenHash(k + '|' + JSON.stringify(v)) >>> 0)) % 999983; } return P.map(n => n.toString(36)); }
/** On a friend's page: a part that is wrong twice running is asked for (once may be a row on its way). */
function _usSumsIn(t) {
  const host = String(t || '').split('.'), mine = usSums(usDark()); if (host.length !== US_BEAT.parts || !_us.W) return; let ask = 0, bad = 0;
  for (let i = 0; i < host.length; i++) { if (host[i] === mine[i]) { _usb.wrong.delete(i); continue; } bad++; const n = (_usb.wrong.get(i) || 0) + 1; _usb.wrong.set(i, n); if (n >= 2 && n < 40 && ask < 6) { ask++; usDo({ o: 'all', n: i }); } }
  if (!bad) _usb.full = true;
}
/** One part of the books, whole (host). */
function _usTellPart(g, i) { const ops = [{ o: 'fresh', n: i }]; for (const k of usKeys('')) if (_usPart(k) === i) ops.push({ o: 'row', k, t: JSON.stringify(usGet(k)) }); _usSendTo((b) => _glhSend(g.f, 'us', b), ops.filter(o => _usMayHear(o, g.dark))); }
/** ... and heard: what is no longer told is no longer so. */
function _usPartIn(i) { for (const k in _us.W || {}) if (_usPart(k) === i) { _usb.was.set(k, _us.W[k]); delete _us.W[k]; } _usb.part = { i, at: performance.now() }; }

/* ---------- a friend's page: heard twice is heard once ---------- */
const _usbGone = (k) => !!_usb.gone && _usb.gone.k === k && performance.now() - _usb.gone.at < US_BEAT.gone;
/** A scene is going on and this page is not in it. */
function _usSceneHeard(c, mine) {
  const now = performance.now(), n = c.n || 0, h = _usb.heard, R = _usp.R; _usb.at = now; if (_usbGone(c.k) && !(c.a === mine && n === 0 && c.k !== _usb.gone.k)) return;
  const same = h && h.k === c.k && now - h.at < 75000; if (same && n < h.n && now - h.at < US_BEAT.gone) return;   // (an old word that was held up on the way)
  const old = same && n >= h.n; _usb.heard = { k: c.k, n, at: now, asked: old ? h.asked : false }; if (R && R.sc.id === c.k && R.sync) return;
  if (c.a === mine && !(_usb.left && _usb.left.k === c.k)) { _usRunStart(c.k, 0, { seq: 0, hold: c.y }); return; }
  if (_usb.join && _usb.join.k === c.k && !R) { if (now - _usb.join.at > 1500) { _usb.join.at = now; usDo({ o: 'scene', k: c.k, a: 'join' }); } return; }
  if (_usb.heard.asked || R) return; _usb.heard.asked = true; _usAskIn(c.k, c.x || 0, n, c.a);
}
function _usbY(c) { const m = /^y(\d{1,2})$/.exec(c.b || ''); return m ? Number(m[1]) : 0; }
function _usStepHeard(c) {
  const R = _usp.R, now = performance.now(), beat = c.a === 'in'; if (_usbGone(c.k)) return; if (beat) _usb.at = now;
  if (R) {
    if (R.sc.id !== c.k) return; if (R.sync) { _usStepIn(beat ? { k: c.k, n: c.n, x: c.x, y: _usbY(c), t: c.t } : c); return; }
    if (!beat || R.lostAt == null) return; const big = R.lostBig, x = R.at; R.sync = true; R.over = 0; R.seq = R.lostAt; R.lostAt = null;   // (it went on alone because nobody answered: here they are again)
    if (c.n > R.seq) _usStepIn({ k: c.k, n: c.n, x: c.x, y: _usbY(c), t: c.t }); else if (big || x <= (c.x || 0)) _usRunTo(c.x || 0, c.n || 0); else usDo({ o: 'next', k: c.k, n: R.seq, x }); return;
  }
  if (!beat || !US_SCENES[c.k]) return;
  if (_usb.left && _usb.left.k === c.k) { if (now - _usb.left.at > 1500) { _usb.left.at = now; usDo({ o: 'leave', k: c.k, a: _usb.left.a }); } return; }   // (the host has not heard that this page stepped out)
  _usRunStart(c.k, c.x || 0, { seq: c.n || 0, hold: c.y, t: c.t });
}
function _usOverHeard(c) { _usb.gone = { k: c.k, at: performance.now() }; _usb.heard = _usb.join = _usb.left = null; _usOverIn(c); }
/** This page has stepped out of a scene, or into one. */
function _usbLeft(k, a) { _usb.left = { k, a, at: performance.now() }; _usb.join = null; }
function _usbJoin(k) { _usb.join = { k, at: performance.now() }; _usb.left = null; }
/** Asked of the host, and asked again until it shows (a friend's page only). */
function _usbAgain(op, seen, times) { if (_usRole() !== 'guest') return; const fid = _glv.fid; let i = 0; const go = () => { if (_usRole() !== 'guest' || _glv.fid !== fid || seen() || i++ >= (times || 3)) return; usDo(op); setTimeout(go, US_BEAT.ask); }; setTimeout(go, US_BEAT.ask); }

/* ---------- things done with the hands: the same ones, in the same order, on every page ---------- */
function _usActHeard(c) {
  const R = _usp.R; if (!R || R.sc.id !== c.k || c.n !== R.seq || !R.sync) return; const x = c.x || 0, have = R.actN || 0; if (x <= have || x > have + 1 && c.b !== 'in') return;   // (one is missing: the next beat brings it)
  R.actN = x; if (c.a === usMyTag()) R.actMe = (R.actMe || 0) + 1; (R.acq = R.acq || []).push([c.y || 0, c.a]); if (R.acq.length === 1) _usActPump(R);
}
function _usActPump(R) { while (R.acq && R.acq.length) { if (!R.act || R.act(R.acq[0][0], R.acq[0][1]) === false) { _usAfter(R, .2, () => _usActPump(R)); return; } R.acq.shift(); } }
