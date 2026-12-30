/* ============================================================
   THE PLAY LOG. While you play, the garden writes down by itself what a player would call a bug: the picture stood still, you pushed and
   did not move, your feet are inside something, you or a friend jumped from one place to another, the camera leapt, the way to a friend broke, an
   error. F8 is for all the rest: one press keeps the place, which way you look, what stands there and a picture; a second one adds words of your own.
   It stays on this computer (data/logs/play, server/routes/garden-log.mjs); tools/play-log.mjs makes a list of it, worst places first.
     gardenPlayNote(k, o)   one line from anywhere: k a short word, o small numbers and words. Never a name.
     gardenPlayMark(m)      what the page is about to do, in a word ('fish', 'key KeyE', 'act bell') or a part's number: if it never comes back
                            from it, the watcher (/garden-watch.js, a thread of its own) writes that down. About 2 millionths of a second
     gardenPlayLogFrame(f)  after each picture, from src/vale3d/95-playlog.js: { gap, tick, draw, part, ms, calls, tris, cam, born (programs made since the last one), tex (pictures sent), left (things left out) }
   Rows: { k, t (shared seconds, so that two players' logs can be laid side by side), at (time of day), x, y, h, ... }
   ============================================================ */
const PLOG = Object.freeze({ every: 2, slow: 90, send: 10, net: 20, stuck: 1.3, jump: 1.7, cam: 2.2, back: 30, most: 400 });
const _plog = { out: [], ring: [], n: 0, sum: 0, worst: 0, over: 0, at: 0, sent: 0, px: null, py: 0, push: 0, in: 0, said: new Map(), fr: new Map(), link: '', sid: Math.random().toString(36).slice(2, 7), pic: null, el: null, err: '', avg: [0, 0, 0, 0] };
const _plogR = (v, n = 2) => (Number.isFinite(v) ? +v.toFixed(n) : 0);
function _plogRow(k, o) {
  const d = new Date(), V = window.Vale3D, M = V && V.live && V.live.me, room = typeof _grm !== 'undefined' && _grm.on; let t = 0; try { t = gardenSeconds(); } catch (e) { /* no clock yet */ }
  return Object.assign({ k, s: _plog.sid, t: _plogR(t), at: d.toTimeString().slice(0, 8), x: _plogR(_gw.px), y: _plogR(_gw.py), h: _plogR(M && M.gy), pose: String(M && M.s && M.s.pose || '').slice(0, 16), ...(room ? { room: String(_grm.R && _grm.R.id || 1).slice(0, 24) } : {}), ...(gardenLayer() ? { layer: gardenLayer() } : {}), ...(_lp.r ? { lp: String(_lp.r.kind).slice(0, 12) } : {}) }, o);
}
/** One line. The same thing at the same place is written once in a while only: gap seconds. */
function gardenPlayNote(k, o, gap) {
  try {
    if (typeof _gw === 'undefined' || !_gw.on) return; const now = performance.now(), key = k + Math.round(_gw.px) + ',' + Math.round(_gw.py); if (gap && _plog.said.get(key) > now - gap * 1000) return; if (_plog.said.size > 300) _plog.said.clear(); _plog.said.set(key, now);
    if (_plog.out.length < PLOG.most) _plog.out.push(_plogRow(k, o || {}));
  } catch (e) { /* the log never stops the game */ }
}
function _plogSend() {
  const L = _plog.out; _plog.sent = performance.now(); if (!L.length) return; _plog.out = [];
  fetch('/api/garden-log', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ rows: L }), keepalive: JSON.stringify(L).length < 50000 }).catch(() => { /* lost: only a log */ });
}
/** What nobody has to tell us, looked for after each picture. */
function gardenPlayLogFrame(f) {
  const G = _plog, now = performance.now(), dt = Math.min(1, f.gap / 1000); if (!_gw.on || document.hidden) { G.px = null; return; }
  if (f.ms > 4) G.long = f.part; G.n++; G.sum += f.gap; if (f.gap > G.worst) G.worst = f.gap; if (f.gap > 34) G.over++; { const A = G.avg, a = _gw.turnAt || now; A[0] += f.tick; A[1] += f.draw; A[2] += Math.max(0, now - a - f.tick - f.draw); A[3] += Math.max(0, f.gap - (now - a)); } const x = _gw.px, y = _gw.py, room = typeof _grm !== 'undefined' && _grm.on, ride = !!(_lp.r || _gw.boat || _m6.ride || gardenLayerBlend());
  if (f.gap > PLOG.slow && f.gap < 60000) _plogSlow(f, now, { ms: Math.round(f.gap), tick: _plogR(f.tick, 0), draw: _plogR(f.draw, 0), part: f.part, pms: _plogR(f.ms, 0), calls: f.calls, ...(f.born ? { born: f.born } : {}), ...(f.tex ? { tex: f.tex } : {}), ...(f.left ? { left: f.left } : {}) }); _plogW.msg = null;
  if (G.px != null) {
    const d = Math.hypot(x - G.px, (y - G.py) * .8), far = d > 40; if (d > PLOG.jump + dt * 9 && !room && !G.room) gardenPlayNote(far ? 'travel' : 'jump', { d: _plogR(d), fx: _plogR(G.px), fy: _plogR(G.py) });
    const kv = gardenKeyVec(), busy = room || ride || gardenLayer() || _gw.netting; if (kv && !busy && d < dt * .25) { if ((G.push += dt) > PLOG.stuck && G.push - dt <= PLOG.stuck) gardenPlayNote('stuck', { kx: _plogR(kv[0]), ky: _plogR(kv[1]) }, 20); } else G.push = 0;
    if (f.cam > PLOG.cam && d < .4 && !room && !G.room && !(window.Vale3D && Vale3D.cine)) gardenPlayNote('cam', { d: _plogR(f.cam) }, 5);
    if ((G.tick = (G.tick || 0) + dt) > .5) { G.tick = 0; let free = true; try { free = busy || _tops.on || _ght.swim || gardenFeetFree(x, y, -.12); } catch (e) { /* not yet */ } if (free) G.in = 0; else if ((G.in += .5) === 1.5) gardenPlayNote('inside', {}, 20); }
  }
  G.px = x; G.py = y; G.room = room; _plogFriends(f.gap); _plogNet(now);
  if (now - G.at > PLOG.every * 1000 && G.n > 3) {
    const A = [..._gll.actors.values()].filter(a => !a.me && Number.isFinite(a.x))[0], S = window.Vale3D && Vale3D.gfx, row = _plogRow('s', { fps: Math.round(1000 * G.n / G.sum), max: Math.round(G.worst), over: Math.round(100 * G.over / G.n), avg: G.avg.map(v => _plogR(v / G.n, 1)), calls: f.calls, tris: Math.round((f.tris || 0) / 1000), ...(S && S.at ? { gfx: String(S.at).slice(0, 8) } : {}), ...(A ? { fx: _plogR(A.x), fy: _plogR(A.y) } : {}) });
    G.avg = [0, 0, 0, 0]; G.at = now; G.n = G.sum = G.worst = G.over = 0; G.out.push(row); G.ring.push(row); if (G.ring.length > PLOG.back / PLOG.every) G.ring.shift(); if (now - G.sent > PLOG.send * 1000 && now - _plogW.at > 500) _plogSend();
  }
}
/* ---------- where a stop went ----------
   A 'slow' row's tick and draw are only the 3D garden's own share. Of the rest it says:
     turn   the other things done for that picture (walking, creatures, people, the board on the screen)
     out    from the end of the last picture to the start of this one, of which
     by       the scripts that ran there, longest first ("EventSource.onmessage _glhEvent 120")        lay   the page's own layout
     msg      the longest word from a friend worked out there, by its kind
     still    what no script and no layout accounts for: the graphics card, the garbage, another program
   An 's' row's avg is the same for an ordinary picture, in ms: [tick, draw, turn, out].
   gc: a full clearing of garbage ended about then. The browser tells of a long turn a moment after it, so the row is filled in then. */
const _plogW = { rows: [], long: [], at: -1e9, gc: [], reg: null, back: 0, hid: 0, tells: false };
function gardenPlayBack() { return _plogW.back; }
/* A word from a friend is worked out between two pictures: the longest one since the last picture, by its kind ('go 120': they walk somewhere, and the way was looked for). */
{
  const long = (f0) => function (ev) { const t = performance.now(); try { return f0.apply(this, arguments); } finally { const d = performance.now() - t; if (d > (_plogW.msg ? _plogW.msg[1] : 8)) _plogW.msg = [String(ev && ev.k || '').replace(/[^\w-]/g, '').slice(0, 12), d]; } };
  if (typeof _glhEvent === 'function') _glhEvent = long(_glhEvent); if (typeof _glvEvent === 'function') _glvEvent = long(_glvEvent);   // eslint-disable-line no-func-assign
}
function _plogSlow(f, now, o) {
  const W = _plogW, G = _plog, n = G.out.length, a = _gw.turnAt || now, e = Math.max(f.from, _gw.turnEnd || 0); gardenPlayNote('slow', { ...o, turn: Math.max(0, Math.round(now - a - f.tick - f.draw)), out: Math.max(0, Math.round(a - e)), ...(W.msg ? { msg: W.msg[0] + ' ' + Math.round(W.msg[1]) } : {}) }, 1.5);
  if (G.out.length > n) { W.at = now; W.rows.push({ r: G.out[n], a: e, b: a, to: now }); if (W.rows.length > 12) W.rows.shift(); _plogName(); }
}
/** Kinds of the page and names of our own functions only: never an address, an id or a word of anybody's. */
const _plogWho = (s) => (/script$/.test(s.invokerType || '') ? 'script' : String(s.invoker || s.invokerType || '').replace(/[#\[].*?(?=\.\w+$|$)/, '').replace(/[^\w.]/g, '').slice(0, 28)) + ' ' + String(s.sourceFunctionName || '').replace(/[^\w.$]/g, '').slice(0, 24);
function _plogName() {
  const W = _plogW, over = (a, b, c, d) => Math.max(0, Math.min(b, d) - Math.max(a, c));
  const t = performance.now(); W.rows = W.rows.filter(q => t - q.to < 3000);   /* (after that all is told, and what it was told from is thrown away) */
  for (const q of W.rows) {
    const by = new Map(); let run = 0, lay = 0;
    for (const L of W.long) { const end = L.at + L.ms; if (end < q.a || L.at > q.b) continue; if (L.lay) lay += over(L.lay, end, q.a, q.b); for (const s of L.by) { const m = over(s.at, s.at + s.ms, q.a, q.b); if (m >= 1) { run += m; by.set(s.who, (by.get(s.who) || 0) + m); } } }
    if (by.size) q.r.by = [...by].sort((x, y) => y[1] - x[1]).slice(0, 3).map(([k, m]) => k + ' ' + Math.round(m)).join(', '); if (lay >= 1) q.r.lay = Math.round(lay);
    if (W.tells) q.r.still = Math.max(0, Math.round(q.b - q.a - run - lay)); if (W.gc.some(t => t > q.a && t < q.to + 60)) q.r.gc = 1;
  }
}
/** Out of sight and back: one row that says how long, how evenly the clocks went on for a friend meanwhile (beats, and the longest wait between two), and nothing that looks like a stop. */
function _plogSight() {
  const W = _plogW, now = performance.now(); if (document.hidden) { W.hid = now; return; } W.back = now; if (!W.hid) return; const s = (now - W.hid) / 1000; W.hid = 0;
  gardenPlayNote('hid', { sec: _plogR(s, 1), with: _gll.role ? _gll.actors.size : 0, ...(_gev.n ? { beats: _gev.n, wait: Math.round(_gev.worst) } : {}) });
}
function _plogWatch() {
  const W = _plogW, junk = () => { let o = {}; W.reg.register(o, 0); setTimeout(() => { o = null; }, 1500); };   /* (held long enough to be old: the young are swept many times a second, and that costs nothing worth a word) */
  try { if ((PerformanceObserver.supportedEntryTypes || []).includes('long-animation-frame')) { new PerformanceObserver((l) => {
    for (const e of l.getEntries()) { W.long.push({ at: e.startTime, ms: e.duration, lay: e.styleAndLayoutStart || 0, by: (e.scripts || []).map(s => ({ at: s.startTime, ms: s.duration, who: _plogWho(s) })) }); if (W.long.length > 40) W.long.shift(); } _plogName();
  }).observe({ type: 'long-animation-frame' }); W.tells = true; } } catch (e) { /* this browser does not tell */ }
  try { W.reg = new FinalizationRegistry(() => { W.gc.push(performance.now()); if (W.gc.length > 12) W.gc.shift(); _plogName(); junk(); }); junk(); } catch (e) { /* without it */ }
  document.addEventListener('visibilitychange', _plogSight);
}
/** Friends: who comes, goes or is suddenly somewhere else. By their place at the table, never by name. */
function _plogFriends(gap) {
  const G = _plog, seen = new Set(); for (const [w, A] of _gll.actors) { if (A.me || !Number.isFinite(A.x)) continue; seen.add(w); const q = G.fr.get(w); if (!q) gardenPlayNote('friend', { w, is: 'here', ax: _plogR(A.x), ay: _plogR(A.y) }); else { const d = Math.hypot(A.x - q.x, (A.y - q.y) * .8); if (d > 2.5 && d < 40 && !A.rm && !q.rm) gardenPlayNote('friendjump', { w, d: _plogR(d), ms: Math.round(gap), ax: _plogR(A.x), ay: _plogR(A.y) }); } G.fr.set(w, { x: A.x, y: A.y, rm: A.rm }); }
  for (const w of [...G.fr.keys()]) if (!seen.has(w)) { G.fr.delete(w); gardenPlayNote('friend', { w, is: 'gone' }); }
  let l = '', ms = 0; try { const R = gardenRoad(); l = [_gll.role || 'alone', _gll.actors.size, R ? R.on ? 'direct' : 'relay' : ''].join(' ').trim(); ms = R && R.ms || 0; } catch (e) { /* alone */ } if (l !== G.link) { G.link = l; gardenPlayNote('link', { is: l.slice(0, 40), ms }); }
}
/** How the messages fared, while somebody is here: what waited, what was asked for again, what never came. Written when a number that says trouble went up. */
function _plogNet(now) {
  const G = _plog; if (!_gll.role || _gll.actors.size < 2 || now - (G.netAt || 0) < PLOG.net * 1000) return; G.netAt = now;
  fetch('/api/garden-live/net').then(r => r.ok ? r.json() : null).then(d => {
    if (!d) return; const o = { again2: _gllQ.again || 0, failed: _gllQ.failed || 0, high: _gllQ.highWater || 0, sums: typeof _ow !== 'undefined' && _ow.sumBad || 0 }; for (const k of ['out', 'in', 'waited', 'lost', 'late', 'ask', 'again', 'gone', 'err', 'twice']) o[k] = d[k] || 0;
    const was = G.net; G.net = o; if (!was || o.out < was.out) return; const up = {}; let bad = 0; for (const k of Object.keys(o)) { const n = k === 'high' ? o[k] : o[k] - was[k]; if (n) { up[k] = n; if (k !== 'out' && k !== 'in' && k !== 'high') bad += n; } }
    if (bad) gardenPlayNote('net', { ...up, ...(up.lost ? { by: Object.entries(d.lostBy || {}).sort((a, b) => b[1] - a[1]).slice(0, 4).map(q => q[0] + ' ' + q[1]).join(', ').slice(0, 80) } : {}) });
  }).catch(() => { /* only a log */ });
}
/* ---------- a page that stops for good ----------
   A hung page can write nothing more, so it says beforehand what it is about to do. Two keep it: the watcher, who notices the silence, asks twice and writes
   a 'freeze' row while the page still hangs (and 'thaw', should it come back); and the browser's own store, once a second, for when the whole
   program goes: a mark that nobody took away is read at the next start and written down as 'cut'. Kinds, places and keys of the game; never a name. */
const _PMK = 'garden-mark-', _pmk = { w: null, tried: false, at: 0, parts: 0, looked: false, cut: null };
function gardenPlayMark(m) { if (_pmk.w) _pmk.w.postMessage(m); }
/** A part of the 3D garden gets its number the first time it runs (src/vale3d/90-stage.js). */
function gardenPlayPart(name) { if (!_pmk.w) return -1; const n = _pmk.parts++; _pmk.w.postMessage({ n, name: String(name).slice(0, 24) }); return n; }
/** At the start of every picture (94-garden-game-2loop.js): where you are and what you do, once a second. */
function gardenPlayBeat() {
  const M = _pmk, now = performance.now(); if (!M.tried) { M.tried = true; try { M.w = new Worker('/garden-watch.js'); M.w.onmessage = () => M.w && M.w.postMessage({ here: 1 }); M.w.onerror = () => { M.w = null; }; } catch (e) { M.w = null; } _pmkLook(); }
  if (now - M.at < 1000) return; M.at = now;
  try {
    const c = typeof _ga !== 'undefined' && _ga.cur, f = _plog.ring[_plog.ring.length - 1], mem = performance.memory, row = _plogRow('mark', { d: new Date().toLocaleDateString('sv'), n: Math.round(now / 1000), ...(c && c.doing ? { act: String(c.id).slice(0, 16) } : {}), ...(f ? { fps: f.fps } : {}), ...(_plog.long ? { long: _plog.long } : {}), ...(mem ? { mb: Math.round(mem.usedJSHeapSize / 1048576) } : {}), with: _gll.role ? _gll.actors.size : 0 });   // clock-ok: the day it was
    if (M.w) M.w.postMessage({ row }); localStorage.setItem(_PMK + _plog.sid, JSON.stringify(row));
  } catch (e) { /* a private window: the watcher alone */ }
}
/** You left, or the page is out of sight: nothing to watch, and nothing went wrong. */
function gardenPlayRest() { _pmk.at = 0; if (_pmk.w) _pmk.w.postMessage({ row: null }); try { localStorage.removeItem(_PMK + _plog.sid); } catch (e) { /* none was kept */ } }
/** Marks of other pages: one that has not moved in five seconds belongs to a page that never said goodbye. */
function _pmkLook() {
  if (_pmk.looked) return; _pmk.looked = true; const all = () => { const L = new Map(); try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith(_PMK) && k !== _PMK + _plog.sid) L.set(k, localStorage.getItem(k)); } } catch (e) { /* none */ } return L; }, was = all(); if (!was.size) return;
  setTimeout(() => { for (const [k, v] of all()) if (was.get(k) === v) try { localStorage.removeItem(k); const r = JSON.parse(v); if (!r || typeof r.s !== 'string') continue; r.k = 'cut'; _plog.out.push(r); _pmk.cut = { d: r.d, at: r.at, x: r.x, y: r.y, act: r.act }; } catch (e) { /* not ours */ } _plogSend(); }, 5000);
}
/* ---------- F8: something is wrong here ---------- */
/** One press and it is kept, there and then: the place, which way you look, what stands there, and the next picture. You play on; a second press while the line shows adds words. */
function _plogMark() {
  const G = _plog, box = _gw.box; if (!box || G.el) return; if (G.line && G.line.isConnected) { _plogWords(G.last); return; }
  const d = new Date(), p = (n) => String(n).padStart(2, '0'), id = `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}-${G.sid}`; let see = {}; try { see = window.Vale3D && Vale3D.whatIsHere ? Vale3D.whatIsHere() : {}; } catch (e) { /* the place alone, then */ }
  const row = _plogRow('note', { pic: id, before: G.ring.slice(-3).map(r => [r.x, r.y, r.fps, r.max]), ...see, ...(_pmk.cut ? { cut: _pmk.cut } : {}) }); while (row.near && row.near.length && JSON.stringify(row).length > 1100) row.near.pop();   // (a line of the log is 1200 letters at most)
  G.pic = G.last = id; G.out.push(row); _plogSend(); _plogLine('This place is kept, with a picture, on this computer only. F8 again to add words.');
}
/** A short line at the foot of the picture. It takes no key and no click from the game. */
function _plogLine(words) { const G = _plog; if (G.line) G.line.remove(); const el = G.line = document.createElement('p'); el.className = 'plog-line'; el.setAttribute('role', 'status'); _gw.box.appendChild(el); el.textContent = words; setTimeout(() => el.remove(), 6000); }
function _plogWords(id) {
  const G = _plog; if (G.line) G.line.remove(); const el = G.el = document.createElement('form'); el.className = 'plog-note'; el.innerHTML = `<label for="plog-in">What is wrong here?</label><input id="plog-in" type="text" maxlength="200" autocomplete="off" placeholder="A few words, then Enter"><p>Kept on this computer only. <a href="/api/garden-log" download>Save the log as a file</a></p>`;
  const done = () => { if (G.el !== el) return; G.el = null; const said = el.querySelector('input').value.trim(); el.remove(); if (said) { G.out.push(_plogRow('words', { pic: id, said: said.slice(0, 200) })); _plogSend(); _plogLine('Your words are kept with it.'); } };
  el.addEventListener('submit', (ev) => { ev.preventDefault(); done(); }); el.addEventListener('keydown', (ev) => { ev.stopPropagation(); if ((ev.key === 'Enter' && !ev.isComposing && !(ev.target && ev.target.tagName === 'A')) || ev.key === 'Escape' || ev.key === 'F8') { ev.preventDefault(); done(); } }); el.addEventListener('keyup', (ev) => ev.stopPropagation()); el.addEventListener('focusout', (ev) => { if (!el.contains(ev.relatedTarget)) setTimeout(done, 200); });
  _gw.keys.clear(); _gw.box.appendChild(el); el.querySelector('input').focus();
}
/** The picture that goes with it: asked for by F8, taken right after the next one is drawn, no wider than 1280. */
function gardenPlayLogPic(cv) {
  const id = _plog.pic; if (!id) return; _plog.pic = null; try { const k = Math.min(1, 1280 / cv.width), c = document.createElement('canvas'); c.width = Math.round(cv.width * k); c.height = Math.round(cv.height * k); c.getContext('2d').drawImage(cv, 0, 0, c.width, c.height); fetch('/api/garden-log/pic', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, jpg: c.toDataURL('image/jpeg', .72) }) }).catch(() => { /* without a picture then */ }); } catch (e) { /* without a picture then */ }
}
if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
  _plogWatch();
  window.addEventListener('keydown', (ev) => { if (ev.key !== 'F8' || ev.repeat || ev.ctrlKey || ev.altKey || ev.metaKey || typeof _gw === 'undefined' || !_gw.on) return; ev.preventDefault(); _plogMark(); });
  window.addEventListener('error', (ev) => { const m = String(ev.message || '').slice(0, 200); if (m && m !== _plog.err) { _plog.err = m; gardenPlayNote('error', { m, l: ev.lineno || 0 }); } });
  window.addEventListener('unhandledrejection', (ev) => { const m = String(ev.reason && ev.reason.message || ev.reason || '').slice(0, 200); if (m && m !== _plog.err) { _plog.err = m; gardenPlayNote('error', { m }); } });
  window.addEventListener('pagehide', () => { if (_plog.out.length) _plogSend(); gardenPlayRest(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) gardenPlayRest(); });
  window.addEventListener('keydown', (ev) => { if (!_pmk.w || ev.repeat || typeof _gw === 'undefined' || !_gw.on) return; const t = ev.target; if (t && t.closest && t.closest('input,textarea,select,[contenteditable]')) return; gardenPlayMark('key ' + ev.code); }, { capture: true });   // (never what is typed into a field)
  window.addEventListener('pointerdown', () => { if (_pmk.w && typeof _gw !== 'undefined' && _gw.on) gardenPlayMark('click'); }, { capture: true, passive: true });
}
