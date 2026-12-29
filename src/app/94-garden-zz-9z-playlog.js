/* ============================================================
   THE PLAY LOG. While you play, the garden writes down by itself what a player would call a bug: the picture stood still, you pushed and
   did not move, your feet are inside something, you or a friend jumped from one place to another, the camera leapt, the way to a friend broke, an
   error. F8 is for all the rest: one press keeps the place, which way you look, what stands there and a picture; a second one adds words of your own.
   It stays on this computer (data/logs/play, server/routes/garden-log.mjs); tools/play-log.mjs makes a list of it, worst places first.
     gardenPlayNote(k, o)   one line from anywhere: k a short word, o small numbers and words. Never a name.
     gardenPlayLogFrame(f)  after each picture, from src/vale3d/95-playlog.js: { gap, tick, draw, part, ms, calls, tris, cam, born (programs made since the last one), tex (pictures sent), left (things left out) }
   Rows: { k, t (shared seconds, so that two players' logs can be laid side by side), at (time of day), x, y, h, ... }
   ============================================================ */
const PLOG = Object.freeze({ every: 2, slow: 90, send: 10, net: 20, stuck: 1.3, jump: 1.7, cam: 2.2, back: 30, most: 400 });
const _plog = { out: [], ring: [], n: 0, sum: 0, worst: 0, over: 0, at: 0, sent: 0, px: null, py: 0, push: 0, in: 0, said: new Map(), fr: new Map(), link: '', sid: Math.random().toString(36).slice(2, 7), pic: null, el: null, err: '' };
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
  G.n++; G.sum += f.gap; if (f.gap > G.worst) G.worst = f.gap; if (f.gap > 34) G.over++; const x = _gw.px, y = _gw.py, room = typeof _grm !== 'undefined' && _grm.on, ride = !!(_lp.r || _gw.boat || _m6.ride || gardenLayerBlend());
  if (f.gap > PLOG.slow && f.gap < 60000) gardenPlayNote('slow', { ms: Math.round(f.gap), tick: _plogR(f.tick, 0), draw: _plogR(f.draw, 0), part: f.part, pms: _plogR(f.ms, 0), calls: f.calls, ...(f.born ? { born: f.born } : {}), ...(f.tex ? { tex: f.tex } : {}), ...(f.left ? { left: f.left } : {}) }, 1.5);
  if (G.px != null) {
    const d = Math.hypot(x - G.px, (y - G.py) * .8), far = d > 40; if (d > PLOG.jump + dt * 9 && !room && !G.room) gardenPlayNote(far ? 'travel' : 'jump', { d: _plogR(d), fx: _plogR(G.px), fy: _plogR(G.py) });
    const kv = gardenKeyVec(), busy = room || ride || gardenLayer() || _gw.netting; if (kv && !busy && d < dt * .25) { if ((G.push += dt) > PLOG.stuck && G.push - dt <= PLOG.stuck) gardenPlayNote('stuck', { kx: _plogR(kv[0]), ky: _plogR(kv[1]) }, 20); } else G.push = 0;
    if (f.cam > PLOG.cam && d < .4 && !room && !G.room && !(window.Vale3D && Vale3D.cine)) gardenPlayNote('cam', { d: _plogR(f.cam) }, 5);
    if ((G.tick = (G.tick || 0) + dt) > .5) { G.tick = 0; let free = true; try { free = busy || _tops.on || _ght.swim || gardenFeetFree(x, y, -.12); } catch (e) { /* not yet */ } if (free) G.in = 0; else if ((G.in += .5) === 1.5) gardenPlayNote('inside', {}, 20); }
  }
  G.px = x; G.py = y; G.room = room; _plogFriends(); _plogNet(now);
  if (now - G.at > PLOG.every * 1000 && G.n > 3) {
    const A = [..._gll.actors.values()].filter(a => !a.me && Number.isFinite(a.x))[0], S = window.Vale3D && Vale3D.gfx, row = _plogRow('s', { fps: Math.round(1000 * G.n / G.sum), max: Math.round(G.worst), over: Math.round(100 * G.over / G.n), calls: f.calls, tris: Math.round((f.tris || 0) / 1000), ...(S && S.at ? { gfx: String(S.at).slice(0, 8) } : {}), ...(A ? { fx: _plogR(A.x), fy: _plogR(A.y) } : {}) });
    G.at = now; G.n = G.sum = G.worst = G.over = 0; G.out.push(row); G.ring.push(row); if (G.ring.length > PLOG.back / PLOG.every) G.ring.shift(); if (now - G.sent > PLOG.send * 1000) _plogSend();
  }
}
/** Friends: who comes, goes or is suddenly somewhere else. By their place at the table, never by name. */
function _plogFriends() {
  const G = _plog, seen = new Set(); for (const [w, A] of _gll.actors) { if (A.me || !Number.isFinite(A.x)) continue; seen.add(w); const q = G.fr.get(w); if (!q) gardenPlayNote('friend', { w, is: 'here', ax: _plogR(A.x), ay: _plogR(A.y) }); else { const d = Math.hypot(A.x - q.x, (A.y - q.y) * .8); if (d > 2.5 && d < 40 && !A.rm && !q.rm) gardenPlayNote('friendjump', { w, d: _plogR(d), ax: _plogR(A.x), ay: _plogR(A.y) }); } G.fr.set(w, { x: A.x, y: A.y, rm: A.rm }); }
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
/* ---------- F8: something is wrong here ---------- */
/** One press and it is kept, there and then: the place, which way you look, what stands there, and the next picture. You play on; a second press while the line shows adds words. */
function _plogMark() {
  const G = _plog, box = _gw.box; if (!box || G.el) return; if (G.line && G.line.isConnected) { _plogWords(G.last); return; }
  const d = new Date(), p = (n) => String(n).padStart(2, '0'), id = `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}-${G.sid}`; let see = {}; try { see = window.Vale3D && Vale3D.whatIsHere ? Vale3D.whatIsHere() : {}; } catch (e) { /* the place alone, then */ }
  const row = _plogRow('note', { pic: id, before: G.ring.slice(-3).map(r => [r.x, r.y, r.fps, r.max]), ...see }); while (row.near && row.near.length && JSON.stringify(row).length > 1100) row.near.pop();   // (a line of the log is 1200 letters at most)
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
  window.addEventListener('keydown', (ev) => { if (ev.key !== 'F8' || ev.repeat || ev.ctrlKey || ev.altKey || ev.metaKey || typeof _gw === 'undefined' || !_gw.on) return; ev.preventDefault(); _plogMark(); });
  window.addEventListener('error', (ev) => { const m = String(ev.message || '').slice(0, 200); if (m && m !== _plog.err) { _plog.err = m; gardenPlayNote('error', { m, l: ev.lineno || 0 }); } });
  window.addEventListener('unhandledrejection', (ev) => { const m = String(ev.reason && ev.reason.message || ev.reason || '').slice(0, 200); if (m && m !== _plog.err) { _plog.err = m; gardenPlayNote('error', { m }); } });
  window.addEventListener('pagehide', () => { if (_plog.out.length) _plogSend(); });
}
