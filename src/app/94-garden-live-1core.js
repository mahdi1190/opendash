/* ============================================================
   PLAYING TOGETHER, what both sides share (docs/dev/GARDEN_TOGETHER.md).
   The people in a garden (an "actor": who, where they are going, how they look), a speech bubble, an emote, a little float over the
   garden, the "Planted by" tip, and the talk with this computer's server (lib/friends/live.mjs). A visit is 94-garden-live-2visit.js,
   hosting is 94-garden-live-3host.js. Every name goes on the page with textContent; looks go through the avatar kit and petSanitize.

     gardenLiveOnEvent(d)           /api/events 'garden' {type: 'live', ev} (94-garden-social-1core.js passes it on)
     gardenLiveLoad(force)          GET /api/garden-live: levels, posts waiting, what the server sees
     gardenLiveLook()               how you look, for friends: allow-listed ids
   ============================================================ */
const _gll = {
  role: '', view: null, viewAt: 0, loading: null,
  actors: new Map(),   // slot -> actor. On a visit you are one of them (me: true). The host is slot 0.
  by: new Map(), byVersion: 1,       // 'p|x|y', 'd|x|y' or 'g|x|y': plants, decor and ground have separate attribution
  tipEl: null,
};
const _GL_ID_RE = /^[A-Za-z0-9_-]{1,64}$/;
const GL_ACT_SPEED = 150, GL_ACT_RUN = 260, GL_ACT_SCALE = 0.74 * GARDEN_ACTOR_SCALE, GL_PET_H = 26 * GARDEN_ACTOR_SCALE;   // the walker's own speeds (GW_SPEED); a pet comes up to the knee
const _GLL_TAB = Math.floor(Math.random() * 2176782336).toString(36) + Math.floor(Math.random() * 2176782336).toString(36);   // this tab, to the server: one tab hosts
/** The tab this page was before it was reloaded ('' for any other way of arriving). A goodbye sent while a page unloads can get lost, and the server
 *  would keep the garden for the tab that has gone, a minute and a half, with nobody hosting the friends in it: the new page says who it was. */
const _GLL_WAS = (() => {
  try {
    const n = performance.getEntriesByType('navigation')[0], was = sessionStorage.getItem('opendash.garden.tab') || '';
    sessionStorage.setItem('opendash.garden.tab', _GLL_TAB);
    return n && n.type === 'reload' ? was : '';
  } catch (e) { return ''; }
})();
/* That goodbye does get lost now and then, and a friend was told "live" for the seven seconds this page took to load. So the new page says it for the old one, first of all. */
if (_GLL_WAS) { try { fetch('/api/garden-live/here', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ role: 'host', on: 'release', tab: _GLL_WAS }) }).catch(() => {}); } catch (e) { /* it is said again when it hosts */ } }
function _gllNewId() { return Math.floor(Date.now()).toString(36).slice(-7) + Math.floor(Math.random() * 2176782336).toString(36);  /* clock-ok: only unique */ }
function _gllApi(path, body, opts) { return _gscApi(path, body, opts); }
/**
 * What a garden says, to this computer's server, one at a time and in the order it was said. Several requests at once can reach the server in any order, and then a landing goes before its strike, or a change before the whole garden.
 * A newer whole list takes the place of one still waiting. -> Promise: the answer, or null.
 */
const _gllQ = { list: [], busy: false, coalesced: 0, highWater: 0, failed: 0 };
const _GLL_WHOLE = Object.freeze(['fs', 'cr', 'sum', 'snap', 'go', 'pp', 'dg']);   // (dg: what someone is doing, whole: a newer one waiting replaces the older)
function _gllStateKey(path, body) {
  const fx = body && body.k === 'fx' && body.body;
  if (!body || !(_GLL_WHOLE.includes(body.k) || fx && (fx.c === 'pose' || fx.e === 'state' && !fx.p && (fx.c === 'soap' || fx.c === 'leaf' || fx.c === 'marble')))) return '';
  const who = body.body && body.body.w;
  return path + '|' + body.to + '|' + body.f + '|' + body.gen + '|' + body.boot + '|' + body.k + (fx ? '|' + fx.c : '') + '|' + (who == null ? 0 : who);
}
function _gllPipe(path, body) {
  return new Promise((res) => {
    const key = _gllStateKey(path, body);
    let was = null;
    // Only pending state can be superseded, never a purchase, catch, intent or result. A state generated after an action stays after it.
    if (key) for (let i = _gllQ.list.length - 1; i >= 0; i--) { const q = _gllQ.list[i]; if (!q.stateKey) break; if (q.stateKey === key) { was = q; break; } }
    if (was) {
      if (body.k === 'pp') { const pets = new Map(); for (const r of (was.body.body && was.body.body.l) || []) pets.set(r.u, r); for (const r of (body.body && body.body.l) || []) pets.set(r.u, r); body = { ...body, body: { ...body.body, l: [...pets.values()].slice(0, 4) } }; }
      if (body.k === 'snap') { const p = was.body.body && was.body.body.p, q = body.body && body.body.p; if (q) { const { p: gone, ...rest } = body.body; void gone; body = { ...body, body: p ? { ...rest, p: [...new Set([...p, ...q])] } : rest }; } }   // (parts of the garden that wait for each other go together; one that takes the place of a whole garden is whole)
      was.body = body; was.waiters.push(res);
      _gllQ.list.splice(_gllQ.list.indexOf(was), 1); _gllQ.list.push(was);
      _gllQ.coalesced++; return;
    }
    _gllQ.list.push({ path, body, stateKey: key, waiters: [res] });
    _gllQ.highWater = Math.max(_gllQ.highWater, _gllQ.list.length);
    _gllPump();
  });
}
/** Which of what waits goes in one letter: the words one after another as they were said, up to twelve. A whole garden goes alone (it is big). */
const _GLL_LETTER = 12, _gllWord = (it) => /\/(?:send|host)$/.test(it.path) && it.body.k !== 'snap';
function _gllStale(it) { return it.path === '/api/garden-live/send' && it.body.f && (_gll.role !== 'visit' || it.body.f !== _glv.fid || it.body.gen != null && it.body.gen !== _glv.gen || it.body.boot != null && it.body.boot !== _glv.boot); }
/* One word a letter took a round trip each, and an answer is only read between two pictures: on a page with much to draw the eleventh word waited more than a second, whatever it was. */
function _gllPump() {
  if (_gllQ.busy) return;
  const its = []; while (_gllQ.list.length && its.length < _GLL_LETTER) { const q = _gllQ.list[0]; if (_gllStale(q)) { _gllQ.list.shift(); for (const resolve of q.waiters) resolve(null); continue; } if (its.length && !(_gllWord(q) && _gllWord(its[0]))) break; its.push(_gllQ.list.shift()); }
  if (!its.length) return;
  _gllQ.busy = true;
  let done = false, t = 0, timedOut = false;
  const controller = new AbortController();
  const answer = (it, v) => { if (v == null) _gllQ.failed++; for (const resolve of it.waiters) resolve(v); };
  // no answer (a busy moment, a hitch): said again, in their place in the order. Each has a number of its own (mid), so the server does it once.
  const again = () => { if (done) return; done = true; clearTimeout(t); _gllQ.busy = false; const back = []; for (const it of its) { if (it.body.k === 'go' || (it.tries = (it.tries || 0) + 1) > 3) answer(it, null); else back.push(it); } if (back.length) { _gllQ.again = (_gllQ.again || 0) + 1; _gllQ.list.unshift(...back); setTimeout(_gllPump, 200 * back[0].tries); } else _gllPump(); };
  for (const it of its) if (!it.body.mid && /\/(?:send|host)$/.test(it.path)) it.body = Object.assign({}, it.body, { mid: _gllNewId().slice(0, 24) });
  const next = (r) => { if (done) return; done = true; clearTimeout(t); _gllQ.busy = false; its.forEach((it, i) => { const v = r && r[i]; answer(it, !v || v.ok === false || v.accepted === false ? null : v); }); _gllPump(); };
  // Abort the local request before advancing; the server also keeps a host's complete updates in one ordered lane.
  t = setTimeout(() => { timedOut = true; controller.abort(); }, 6000);
  const one = its.length === 1; if (!one) _gllQ.letters = (_gllQ.letters || 0) + 1;
  _gllApi(one ? its[0].path : '/api/garden-live/say', one ? its[0].body : { l: its.map(it => Object.assign({ h: it.path.endsWith('/host') ? 1 : 0 }, it.body)) }, { signal: controller.signal }).then((v) => next(timedOut ? null : one ? [v] : v && v.r), (e) => { if (timedOut || !(e && e.status)) again(); else next(null); });
}
function _gllSvgEl(tag, cls) { const e = gardenSceneElement(tag); if (cls) e.setAttribute('class', cls); return e; }
function _gllToday() { return typeof _gdToday === 'function' ? _gdToday() : new Date().toISOString().slice(0, 10); }  // clock-ok: fallback
function _gllReduced() { return typeof gardenMotionOn === 'function' ? !gardenMotionOn() : false; }

/* ---------- how you look (ids only; the other side draws them through its own kit) ---------- */
function gardenLiveLook() {
  const out = {};
  try { if (typeof profileGet === 'function') { const p = profileGet(), w = typeof profileWire === 'function' ? profileWire(p, {}) : null; const a = (w && w.avatar) || p.avatar; if (a && typeof a === 'object') out.a = a; } } catch (e) { /* the default figure */ }
  // (petGet() has no species of its own, its look is in .look: petPayload() is what friends are given of it, and honours "share" and "stays home")
  try { if (typeof petPayload === 'function') { const w = petPayload(); if (w && w.species && w.walks !== false) out.pet = w; } } catch (e) { /* no pet today */ }
  try { if (typeof gardenGearLook === 'function') out.g = gardenGearLook(); } catch (e) { /* what they carry can wait */ }
  return out;
}
function _gllMyName() { try { if (typeof profileGet === 'function') { const n = String(profileGet().name || '').split(/\s+/)[0]; if (n) return n.slice(0, 40); } } catch (e) { /* below */ } try { const m = window.Friends && Friends.me && Friends.me(); if (m && m.name) return String(m.name).slice(0, 40); } catch (e) { /* below */ } return 'Host'; }

/* ---------- an actor: a person in the garden ---------- */
/** Where someone stands before any message has said (a friend's first word on arriving can carry no place): the visit's arrival point,
 *  where the walker puts a visitor (a step beside the start, gardenWorldStart), a little apart for a second or third guest. It was the old
 *  20 x 20 garden's corner, (9.5, 9.5), which on the island is open sea: the host saw a friend who had just arrived out there, and then
 *  walking across the whole vale to where they really stood. */
function _gllArrival(w) {
  const st = GARDEN_WORLD.start || { x: 9, y: 9 }, k = Math.max(0, (Number(w) || 0) - 1) % 4;
  try { const c = _gwNearestFree(st.x - 2, st.y, 8) || _gwNearestFree(st.x, st.y, 8); if (c) { const p = _gwCellPoint(c); return { x: p.x + k * 0.45, y: p.y + (k % 2) * 0.35 }; } } catch (e) { /* the world is not drawn yet */ }
  return { x: st.x + 0.5 + k * 0.45, y: st.y + 0.5 };
}
function _gllActor(o) {
  const told = Number.isFinite(o.x) && Number.isFinite(o.y), at = told ? null : _gllArrival(o.w);
  const A = { w: o.w, n: String(o.n || 'A friend').slice(0, 40), a: o.a || null, g: o.g || null, pet: o.pet || null, lv: o.lv || 'look', x: told ? o.x : at.x, y: told ? o.y : at.y, tx: null, ty: null, then: null, face: 1, dir: 's', moving: false, pose: '', poseUntil: 0, me: !!o.me, key: '', root: null, inner: null, petNode: null, petX: 0, petY: 0, sit: false };
  if (!told) A.unplaced = true;   // (a guess: the first message that says where they are puts them there, _gllPlaceTold)
  A.petX = A.x - 1.1; A.petY = A.y + 0.2;
  if (typeof gartMoveTold === 'function') gartMoveTold(A, o, true);   // (move360) facing the way they face, from the first sight of them
  return A;
}
/** Roster looks are complete state: an omitted pet means it stayed home. */
function _gllActorLook(A, ev) {
  const next = [ev.a || null, ev.g || null, ev.pet || null], changed = A.n !== ev.n || JSON.stringify([A.a, A.g, A.pet]) !== JSON.stringify(next);
  A.n = ev.n; [A.a, A.g, A.pet] = next; A.lv = ev.lv;
  if (typeof gartMoveTold === 'function' && Number.isInteger(ev.h)) gartMoveTold(A, ev, true);   // (move360) a whole-state message says which way they face and how they walk
  if (changed) { A.key = ''; if (A.root) _gllDress(A, A.root); }
}
/** A copy no message has placed yet (standing at the arrival point as a guess) goes where a whole-state message (a join, a roster line) says they are. */
/* What somebody does can be told before they themselves are (they came in this very moment): it waits for them. */
const _gllDgWait = new Map();
function _gllDgLate(ev) { if (_gllDgWait.size > 12) _gllDgWait.clear(); _gllDgWait.set(ev.w, { ev, at: performance.now() }); }
/** The state of a while ago as it would be said now. */
const _gllDgAged = (S) => S.ev.a ? Object.assign({}, S.ev, { t: Math.min(6000, (Number(S.ev.t) || 0) + Math.round((performance.now() - S.at) / 100)) }) : S.ev;
function _gllDgNow(A) { const S = _gllDgWait.get(A.w); if (!S) return; _gllDgWait.delete(A.w); if (performance.now() - S.at < 20000 && typeof gartActDoingIn === 'function') { A.dgSaid = S; gartActDoingIn(A, _gllDgAged(S)); } }
function _gllPlaceTold(A, ev) {
  if (!A || !A.unplaced || !ev || !Number.isFinite(ev.x) || !Number.isFinite(ev.y) || A.tx != null) return;
  A.unplaced = false; A.x = ev.x; A.y = ev.y; A.petX = A.x - 1.1; A.petY = A.y + 0.2; A.stationaryPosition = null; A.key = '';
}
/** Fill a node with this person: the shadow, the figure, their name. The name goes in with textContent. */
function _gllDress(A, root) {
  // A new renderer/scene owns new visual handles; the actor and its source data stay live.
  const native = gardenVisualIsNative(root);
  const stale = node => node && (gardenVisualIsNative(node) !== native || native && (node._dead || node.scene !== root.scene));
  if (A.pp && stale(A.pp.node)) _gllPetDrop(A);
  if (stale(A.photoG)) { A.photoG.remove(); A.photoG = null; }
  if (stale(A.heldG)) { A.heldG.remove(); A.heldG = null; }
  // A roster/look repaint owns the figure, while the catch keeps its original
  // lifetime. Detach the held overlay before the old figure is destroyed.
  if (A.heldG && A.heldG._native && (A.heldG._dead || !A.heldG.target || !A.heldG.target.active)) A.heldG = null;
  if (A.heldG && A.heldG.parentNode) A.heldG.parentNode.removeChild(A.heldG);
  while (root.firstChild) { const old = root.firstChild; root.removeChild(old); if (typeof old.destroy === 'function') old.destroy(); }
  root.classList.add('gll-actor');
  if (A.me) root.classList.add('is-me');
  const sh = _gllSvgEl('ellipse', 'gll-shadow'); sh.setAttribute('cx', '0'); sh.setAttribute('cy', '1'); sh.setAttribute('rx', String(12 * GARDEN_ACTOR_SCALE)); sh.setAttribute('ry', String(3.4 * GARDEN_ACTOR_SCALE));
  root.appendChild(sh);
  const bob = _gllSvgEl('g', 'gll-bob'), inner = _gllSvgEl('g', 'gll-in');
  bob.appendChild(inner); root.appendChild(bob);
  const tag = _gllSvgEl('text', 'gll-name'); tag.setAttribute('y', String(Math.round(-64 * GARDEN_ACTOR_SCALE) - 2)); tag.setAttribute('text-anchor', 'middle'); tag.textContent = A.me ? 'You' : A.n;
  root.appendChild(tag);
  A.root = root; A.inner = inner; A.bob = bob; A.key = '';
  _gllPaint(A);
  _gllSayDraw(A);   // (a repaint of the garden or a new look makes this node new: what they were saying goes back on it)
  if (A.hold) _gllEmote(A, A.hold, true);   // (and if they were sitting, they still are)
}
function _gllPaint(A) {
  if (!A.inner || A.inner._native && (A.inner._dead || !A.inner.target || !A.inner.target.active)) return;
  // (n-move) out of view (gart-off: the garden hides what is far off screen), a new drawing waits until they come back into view: swapped in
  // while hidden it was restyled whole to hidden, 6-20 ms at each of their turns, and again when they came back
  if (A.inner._native && A.inner.firstChild && !(A.swimming || A.ghtClimb || A.actId || A.actHold || A.fish || A.sit || A.hold || A.photo || A.pose) && A.root && A.root.classList && A.root.classList.contains('gart-off')) { A.key = ''; return; }
  const motion = !_gllReduced(), now = Date.now();   // clock-ok: how long a pose lasts
  if (A.pose && now > A.poseUntil) A.pose = '';
  let pose = A.moving && motion ? (typeof gartMoveActor === 'function' ? 'stride' : 'walk') : A.pose || 'idle', dir = A.dir;
  if (A.photo && now < A.photo.until && !A.moving) { pose = A.photo.body.i ? 'hold' : 'idle'; dir = 's'; }
  if (A.fish && !A.moving) { pose = 'fish'; dir = 'e'; }   // a line out (94-garden-live-4fx.js): side on, the rod drawn there
  if (typeof GPL_POSE_FRONT !== 'undefined' && GPL_POSE_FRONT.has(pose)) dir = 's';
  // (move360) walking or standing, the in-between drawing for the way they face (gartMoveActor sets A.yaw); anything else a plain front, side or back
  const yaw = (pose === 'stride' || pose === 'idle' || pose === 'walk') && Number.isFinite(A.yaw) && typeof gplYawDir === 'function' && gplYawDir(A.yaw) === dir ? A.yaw : dir === 'e' ? 90 : dir === 'n' ? 180 : 0;
  const key = pose + dir + yaw + (motion ? 'm' : '');
  if (A.key !== key) {
    let s = '';
    try { s = typeof gartPlayerSvg === 'function' ? gartPlayerSvg(A.a, { dir, pose, motion, stageRod: pose === 'fish', gear: A.g, yaw }) : ''; } catch (e) { s = ''; }
    if (!s) s = '<ellipse cx="0" cy="0.6" rx="11" ry="1.8" fill="#000000" opacity="0.14"/><rect x="-6" y="-40" width="12" height="26" rx="5" fill="#5a8a5a"/><circle cx="0" cy="-48" r="8" fill="#e8b890"/><rect x="-5" y="-14" width="4" height="14" rx="2" fill="#4a5a7a"/><rect x="1" y="-14" width="4" height="14" rx="2" fill="#4a5a7a"/>';
    A.inner.innerHTML = s;   // allow-listed ids through the avatar kit (profileAvatarNormalize), or the fixed figure above
    A.key = key;
    if (typeof gartActRedraw === 'function') { if (A.actId && !A.moving) gartActRedraw(A); }   // (2.74.1) any move, held or not, goes back on the new drawing from where it had got to
    else if (A.actHold && typeof gartActRemote === 'function') { const id = A.actHold; setTimeout(() => { if (A.actHold === id) gartActRemote(A, id); }, 0); }   // a new drawing (they stopped walking, a look changed): the held move from the things-to-do table goes back on it
  }
  const crouch = A.sneakUntil > Date.now() && A.moving ? 0.93 : 1;   // clock-ok: a creep (the net's creep up on a bug)
  A.inner.setAttribute('transform', `scale(${(yaw % 180) && A.face < 0 ? -GL_ACT_SCALE : GL_ACT_SCALE} ${GL_ACT_SCALE * crouch})`);
}
function _gllPose(A, pose, ms) { const now = Date.now(); if (A.pose === pose && A.poseUntil > now && Math.abs(A.poseUntil - now - (ms || 900)) < 500) return; /* (told twice, by the deed and by the hand: one stroke) */ A.pose = pose; A.poseUntil = Date.now() + (ms || 900); A.key = ''; setTimeout(() => { if (_gll.actors.get(A.w) === A) _gllPaint(A); }, 0); setTimeout(() => { if (_gll.actors.get(A.w) === A && A.inner && A.inner.isConnected) _gllPaint(A); }, (ms || 900) + 30); }  // clock-ok: how long a pose lasts
/** Current stationary positions come from existing ordered cast/current-cell messages.
 * They are gameplay facts; a visible figure may still be finishing its interpolation. */
function gardenLiveActorPosition(A) {
  if (!A) return null; const point = A.stationaryPosition;
  return point && Number.isFinite(point.x) && Number.isFinite(point.y) ? { x: point.x, y: point.y } : Number.isFinite(A.x) && Number.isFinite(A.y) ? { x: A.x, y: A.y } : null;
}
function _gllStationaryAt(A, x, y, source) {
  const W = GARDEN_WORLD; if (!A || !Number.isFinite(x) || !Number.isFinite(y) || x < 0 || y < 0 || x >= W.cols || y >= W.rows) return;
  const previous = A.stationaryPosition;
  if (source === 'cell' && previous && Math.floor(previous.x) === Math.floor(x) && Math.floor(previous.y) === Math.floor(y)) return;
  // a cell report only says which cell: a figure already inside it (sat on a seat at 42.97, behind a trunk, at a band's place) is where it is, never put back
  // to the middle of the cell (a sitter seen later by a friend who was elsewhere when they sat was drawn on the bench's back rail)
  if (source === 'cell' && !A.moving && A.tx == null && Number.isFinite(A.x) && Number.isFinite(A.y) && Math.floor(A.x) === Math.floor(x) && Math.floor(A.y) === Math.floor(y)) { A.stationaryPosition = { x: A.x, y: A.y, source }; return; }
  A.stationaryPosition = { x, y, source };
  // There is no visible walk to preserve when both ends of an already-complete pose are culled.
  if (typeof _gwInView === 'function' && !_gwInView(A.x, A.y, 1.5) && !_gwInView(x, y, 1.5)) { A.x = x; A.y = y; A.tx = null; A.ty = null; A.way = null; A.pace = 0; A.moving = false; A.key = ''; }
}
/** Walk there. Destinations only: the walking is worked out on each side, or the host says which way round the beds (_gllWalkVia). */
/** A place said on the wire a hair from where someone already is, while they hold a move (sat on a bench, on a branch): the rounding
 *  of the walk's tenth-of-a-cell, not a step. It is not walked, so the move is not wiped (they were seen standing in front of the seat). */
function _gllHeldNudge(A, ev) { return !!(A && (A.actHold || A.sit) && ev && !(ev.r && ev.r.length) && Number.isFinite(ev.x) && Number.isFinite(ev.y) && Math.hypot(ev.x - A.x, ev.y - A.y) < 0.12); }
function _gllWalkTo(A, x, y, then) {
  // (2.74.1) the last steps of their walk to the spot they are using (a seat's stand point is a stride from its seat): they are there,
  // doing it. Their whole state (gl:dg) says when they stop; a walk away ends it there. Within 0.35 a sit came ~15 s late on the
  // friend's screen: the stand point's walk message cancelled the move the figure was walking over to do.
  if ((A.actId || A.actWant) && Number.isFinite(A.actX) && Math.hypot(x - A.actX, y - A.actY) < 1.6 && (!then || then === A.then)) { A.goLater = { x, y }; return; }   // (a walk message carries on the walk they had: _gllWalkVia passes their own then on)
  A.actAt = null; A.stationaryPosition = null; A.goLater = null; if (A.actId || A.actWant) { A.actId = ''; A.actWant = ''; _gllEmoteStop(A); } if (typeof _gllPhotoClear === 'function') _gllPhotoClear(A); A.tx = x; A.ty = y; A.gx = x; A.gy = y; A.way = null; A.then = then || null; if (A.sit) { A.sit = false; _gllEmoteStop(A); } }
/** The same with the turns on the way: [[x, y], ...], then there. What they were going to do on arrival still happens. */
function _gllWalkVia(A, turns, x, y) { const then = A.then; _gllWalkTo(A, x, y, then); const way = (turns || []).map(p => [p[0], p[1]]).concat([[x, y]]); const n = way.shift(); A.tx = n[0]; A.ty = n[1]; A.way = way; }
/** Keys and holding send a walk as it goes, a place at a time: the figure takes each at the pace they come in, so it neither arrives early and stands nor falls behind. A destination (a click) walks at the walker's own speed. */
function _gllGoPace(A, ev) {
  const t = Date.now(), gap = t - (A.goAt || 0), W = GARDEN_WORLD;   // clock-ok: how fast the places come
  A.goAt = t; A.goGap = gap; A.pace = 0; A.near = gap < 400 && !ev.r;   // (places that come as they go: this one is followed closely)
  if (gap >= 1400 || ev.r) return;
  const v = Math.hypot((ev.x - A.x) * W.cellW, (ev.y - A.y) * W.cellH) / (Math.max(gap, gap < 180 ? 130 : 200) / 1000);   // (places that come ten a second are followed about an eighth of a second behind, which evens out late ones)
  A.pace = Math.max(70, Math.min(GL_ACT_RUN * 1.1, A.lastPace ? (A.lastPace + v) / 2 : v));
  A.lastPace = A.pace;
}
/** A step told as it goes, with its time and pace: followed as close as the line allows (94-garden-live-1track.js). False: walk there as before. */
function _gllGoTrack(A, ev) {
  if (A.bk) A.bk.went = [ev.x, ev.y, A.bk.at];   // (on their bicycle, as this page has it: kept for when it turns out they have got off)
  if (A.rd && typeof gardenRideOf === 'function' && gardenRideOf(A)) return true;   // (in their seat, or on the way down from it: that says where they are)
  if (A.leap6 && typeof gardenLeapWalked === 'function') gardenLeapWalked(A, ev);   // (still on a wall here, and they walk already)
  if (A.sea || A.top || A.leap6 || A.hop6 || A.link6 || A.ride6 || A.rd || A.flo || A.sit || A.fish || A.unplaced || ev.r || typeof trkHear !== 'function' || typeof document !== 'undefined' && document.hidden || !Number.isFinite(A.x)) return false;
  const at = ev.kw === 1 ? ev : trkFoot(ev.x, ev.y); if (!trkHear(A, 'w', ev, at.x, at.y, A.x, A.y)) return false; _gllWalkVia(A, null, at.x, at.y); if (A.goLater) { A.trk.on = false; return true; } A.tx = A.ty = null; A.way = null; A.pace = 0; A.near = false; A.goAt = Date.now(); return true;   // clock-ok: how fast the places come
}
/** One step along the way, by time. Quiet updates keep host route origins
 * current while an indoor room covers the outdoor figures. */
function _gllStep(A, dt, quiet) {
  const W = GARDEN_WORLD;
  let moving = false; if (A.flo) moving = A.moving;   // (carried and walked by the floor they are on: gardenFloorCarry)
  if (A.back) A.back = false; const K = A.trk && A.trk.on ? A.tx != null || A.flo || A.rd || A.trk.key !== 'w' ? (A.flo ? null : (A.trk.on = false, null)) : trkStep(A, dt, A.x, A.y, typeof _gwFree === 'function' ? _gwFree : null) : null;
  if (K) {
    A.x = K.x; A.y = K.y; moving = K.moving; A.back = K.back; A.drift = null; if (K.done) { A.stopAt = 0; const th = A.then; A.then = null; if (th) { try { th(); } catch (e) { console.error('[garden-live]', e); } } }
  } else if (A.tx != null) {
    const dx = (A.tx - A.x) * W.cellW, dy = (A.ty - A.y) * W.cellH, d = Math.hypot(dx, dy);
    // their own feet run while the whole way is long, turns or no turns, and so does this: a figure that fell behind would not be there when they cast or sat down
    let rem = d;
    if (A.way && A.way.length) { let ax = A.tx, ay = A.ty; for (const p of A.way) { rem += Math.hypot((p[0] - ax) * W.cellW, (p[1] - ay) * W.cellH); ax = p[0]; ay = p[1]; } }
    let step = (A.pace || ((A.gait === 'r' || A.gait === 'w' ? A.gait === 'r' && rem > 90 : rem > 170) ? GL_ACT_RUN : GL_ACT_SPEED)) * dt * (A.sneakUntil > Date.now() ? 0.45 : 1);   // clock-ok: a creep   (move360: the gait they said, as their own feet chose it)
    if (A.near && rem > 60) step = Math.max(step, rem * Math.min(.5, dt * 3));   // (faster than feet, a sledge or a glide: never left further behind than a third of a second)
    // A route turn uses only its distance, leaving the rest of this frame
    // for the next segment. Keep the existing small arrival tolerance.
    while (A.tx != null) {
      const dx = (A.tx - A.x) * W.cellW, dy = (A.ty - A.y) * W.cellH, d = Math.hypot(dx, dy);
      if (d <= Math.max(step, 1.5)) {
        A.x = A.tx; A.y = A.ty; step = Math.max(0, step - d);
        if (A.way && A.way.length) {
          const n = A.way.shift(); A.tx = n[0]; A.ty = n[1]; moving = true;
          if (step > 0) continue;
        } else {
          // (move360 round 3) a walk by the keys goes on (they said k: still going): the figure keeps on the way it was going at that pace until the
          // next place comes, so the first step of every walk is not half a step, a stand of 0.7 s, then the walk
          if (d > 0.5) { A.lux = dx / d; A.luy = dy / d; }   // (the last bit of the way, walked in one frame, says the way too)
          if (A.keyWalk && A.lux != null && typeof gartMoveDrift === 'function') A.drift = { ux: A.lux, uy: A.luy, v: A.pace || (A.gait === 'r' ? GL_ACT_RUN : GL_ACT_SPEED), until: Date.now() + (A.goGap < 180 ? 350 : 950) };   // clock-ok: how long to carry on
          A.tx = null; A.ty = null; A.way = null; A.pace = 0; moving = false;
          A.stopAt = Date.now() + 170;   // clock-ok: the next step of a walk sent as it goes is on its way: no standing pose for a moment
          const th = A.then; A.then = null;
          if (th) { try { th(); } catch (e) { console.error('[garden-live]', e); } }
        }
      } else {
        A.x += dx / d * step / W.cellW; A.y += dy / d * step / W.cellH; moving = true; A.lux = dx / d; A.luy = dy / d;
        if (typeof gartMoveActor !== 'function') {   // (2.74.1: else the turn goes round through the in-between drawings, as your own does: gartMoveActor below)
          const dir = Math.abs(dx) >= Math.abs(dy) * 0.8 ? 'e' : dy > 0 ? 's' : 'n';
          if (Math.abs(dx) > 1) A.face = dx > 0 ? 1 : -1;
          if (dir !== A.dir) { A.dir = dir; A.key = ''; }
        }
      }
      break;   // arrival callbacks can start another action; it gets its own frame
    }
  }
  if (!K && !moving && A.tx == null && A.drift && typeof gartMoveDrift === 'function') moving = gartMoveDrift(A, dt);
  if (!K && !moving && A.moving && !A.flo && A.tx == null && Date.now() < (A.stopAt || 0)) moving = true;   // clock-ok: as above
  if (moving !== A.moving) { A.moving = moving; A.key = ''; }
  if (!quiet && A.bob) { const bt = moving && !_gllReduced() && typeof gartMoveActor !== 'function' ? `translate(0 ${(-Math.abs(Math.sin(Date.now() / 90)) * 1.6).toFixed(2)})` : A.actLift ? `translate(0 ${-A.actLift})` : '';   /* (on a seat or a branch: lifted to its height, 94-garden-zz-7act-1core.js) */ if (A.bobT !== bt) { A.bobT = bt; A.bob.setAttribute('transform', bt); } }  // clock-ok: a little bob
  if (!quiet && !A.key) _gllPaint(A);
  if (!quiet && typeof gartMoveActor === 'function') { try { gartMoveActor(A); } catch (e) { /* the plain walk */ } }   // the stride, the run and the turn, as your own (94-garden-zz-6move.js)
  return moving;
}
/* ---------- what people do ---------- */
function _gllEmote(A, id, instant) {
  if (!A.root || typeof GART_EMOTES === 'undefined') return false;
  if (String(id).startsWith('act-') && A.dg && typeof gartActDoingIn === 'function') return true;   // (2.74.1) they send what they are doing whole (gl:dg): that draws it
  if (String(id).startsWith('act-') && typeof gartActRemote === 'function') return gartActRemote(A, String(id).slice(4));   // something done with the world (94-garden-zz-7act-1core.js)
  const row = GART_EMOTES[id]; if (!row) return false;
  if (GART_GESTURES.has(id) && window.Vale3D && Vale3D.gestureMe && (A.moving || A.hold || A.actHold || A.dg || A.actId)) { A.gest = { id }; return true; }   // (on the walk or sat down: their arms alone, as on their own screen)
  _gllEmoteStop(A);
  A.dir = 's'; A.pose = ''; A.key = ''; _gllPaint(A);
  const node = A.root.querySelector('.gpl'); if (!node) return false;
  let comp = _peCache.get(id); if (!comp) { comp = _peCompile(row); _peCache.set(id, comp); }
  const motion = !_gllReduced(), anims = [];
  for (const [part, frames] of comp) for (const el of node.querySelectorAll(_PE_SEL[part])) {
    try { const a = gardenVisualAnimate(el, frames, { duration: row.ms, fill: row.hold ? 'forwards' : 'none', easing: 'linear' }); if (!motion) { a.pause(); a.currentTime = row.ms * (row.hold ? 1 : 0.5); } else if (instant) a.finish(); anims.push(a); } catch (e) { /* an old browser stands still */ }
  }
  A.em3 = { id }; A.anims = anims; A.sit = !!row.hold; A.hold = row.hold ? id : '';
  if (row.hold && typeof gardenWorldObjects === 'function') {   // (2.74.1) sat on a seat you placed (any decoration that seats): up on it, as on their screen (gartEmoteRun's seat lift)
    try { let best = null, bd = 0.8; for (const o of gardenWorldObjects()) { const d = o.kind === 'decor' && gardenDecor(o.id); if (!d || !d.effect || d.effect.kind !== 'sit' || !o.top) continue; const k = Math.hypot(o.top.x - A.x, o.top.y + 0.35 - A.y); if (k < bd) { bd = k; best = o; } } if (best) { A.actLift = (best.top.lift || 0) + 2; A.emLift = true; } } catch (e) { /* on the ground */ }
  }
  if (!row.hold) A.animT = setTimeout(() => _gllEmoteStop(A), motion ? row.ms : 1200);
  return true;
}
function _gllEmoteStop(A) { A.em3 = null; if (A.emLift) { A.emLift = false; A.actLift = 0; } if (A.actUndo) { const u = A.actUndo; A.actUndo = null; try { u(); } catch (e) { /* gone */ } } clearTimeout(A.animT); for (const a of A.anims || []) { try { a.cancel(); } catch (e) { /* gone */ } } A.anims = null; A.hold = ''; }
/** A move with a place (a seat): walk there first if they are not there yet, rather than jump. */
function _gllEmoteAt(A, ev) {
  if (typeof gardenFolkAnswer === 'function' && Number.isFinite(A.x)) gardenFolkAnswer(ev.e, A.x, A.y);
  A.emAt = Number.isFinite(ev.x) && Number.isFinite(ev.y) ? { e: String(ev.e), x: ev.x, y: ev.y } : null;   // (where their own screen put them for it: a held move keeps them exactly there, 94-garden-zz-7act-3music.js)
  if (String(ev.e).startsWith('act-') && A.dg) return;   // (2.74.1) drawn from what they are doing, whole (gl:dg)
  if (Number.isFinite(ev.x) && !A.moving && A.tx == null && Math.hypot(ev.x - A.x, ev.y - A.y) <= 0.05) { A.x = ev.x; A.y = ev.y; }   // (a hair from it, as a walk sent in tenths leaves them: exactly there, no walk)
  if (A.actHold && String(ev.e) === 'act-' + A.actHold && !A.moving && Number.isFinite(ev.x) && Math.hypot(ev.x - A.x, ev.y - A.y) <= 0.05) { A.actAt = { x: ev.x, y: ev.y }; return; }   // (the held move they are already doing, said again for someone new: it carries on, not starts again)
  // (where they said they did it, kept as theirs while they do it: a seat they are walking to, or sat on, is not free on this screen even
  // when their figure here is still on its way or stopped a little off it; any step of theirs gives it up, _gllWalkTo)
  const at = Number.isFinite(ev.x) && Number.isFinite(ev.y) ? { x: ev.x, y: ev.y } : null;
  if (at && Math.hypot(ev.x - A.x, ev.y - A.y) > 0.05) { _gllWalkVia(A, null, ev.x, ev.y); A.actAt = at; A.then = () => _gllEmote(A, ev.e); return; }
  _gllEmote(A, ev.e); A.actAt = at;
}
/**
 * A speech bubble over someone. Phrases come from the table on this side. The bubble is kept on the person (A.say) and drawn into whatever node
 * they are in now (_gllSayDraw), so a repaint of the garden, which makes a new node, does not take it away before its 3.6 seconds are up.
 */
function _gllSay(A, id) {
  const row = GL_PHRASES.find(p => p.id === id); if (!row) return;
  A.say = { id, until: Date.now() + 3600 };   // clock-ok: how long a bubble stays
  _gllSayDraw(A);
  clearTimeout(A.sayT); A.sayT = setTimeout(() => { A.say = null; _gllSayDraw(A); }, 3600);
}
function _gllSayDraw(A) {
  const root = A.root; if (!root) return;
  const old = root.querySelector(':scope > .gll-say'); if (old) old.remove();
  const s = A.say; if (!s || Date.now() >= s.until) return;   // clock-ok: how long a bubble stays
  const row = GL_PHRASES.find(p => p.id === s.id); if (!row) return;   // (a phrase from the table; set with textContent, on no wire)
  const lines = [];
  for (const word of String(row.t).split(/\s+/)) { const last = lines[lines.length - 1]; if (last != null && (last + ' ' + word).length <= 34) lines[lines.length - 1] = last + ' ' + word; else lines.push(word); }
  const g = _gllSvgEl('g', 'gll-say'); g.setAttribute('transform', 'translate(0 ' + (Math.round(-74 * GARDEN_ACTOR_SCALE) - 3) + ')');
  const w = Math.max(...lines.map(l => l.length)) * 5.4 + 14, h = 17 + (lines.length - 1) * 12;
  const r = _gllSvgEl('rect', 'gll-say-b'); r.setAttribute('x', String(-w / 2)); r.setAttribute('y', String(-2 - h)); r.setAttribute('width', String(w)); r.setAttribute('height', String(h)); r.setAttribute('rx', '8');
  const tail = _gllSvgEl('path', 'gll-say-b'); tail.setAttribute('d', 'M-4 -3 L0 3 L4 -3Z');
  g.append(r, tail);
  lines.forEach((l, i) => { const t = _gllSvgEl('text', 'gll-say-t'); t.setAttribute('text-anchor', 'middle'); t.setAttribute('y', String(-7 - (lines.length - 1 - i) * 12)); t.textContent = l; g.appendChild(t); });
  root.appendChild(g);
}
/** You, in your own garden or on a visit: your figure's node is made again whenever the stage is painted (94-garden-world-0walk.js asks for the bubble back). */
const _gllMe = { say: null, sayT: 0, get root() { return typeof _gw !== 'undefined' ? _gw.node : null; } };
function gardenLiveMineRedraw() { if (_gllMe.say) _gllSayDraw(_gllMe); }
/** A little float over a cell: what happened, and who. */
function _gllFloat(svg, x, y, emoji, who) {
  const fx = svg && svg.querySelector('.gd-actors'); if (!fx || _gllReduced()) return;
  const W = GARDEN_WORLD, g = _gllSvgEl('g', 'gll-float');
  g.setAttribute('transform', `translate(${((x + 0.5) * W.cellW).toFixed(1)} ${(W.sky + y * W.cellH - 8).toFixed(1)})`);
  const inner = _gllSvgEl('g', 'gll-float-in');
  const t = _gllSvgEl('text', 'gll-float-t'); t.setAttribute('text-anchor', 'middle'); t.textContent = (emoji ? emoji + ' ' : '') + (who || '');
  inner.appendChild(t); g.appendChild(inner); fx.appendChild(g);
  setTimeout(() => g.remove(), 1900);
}
const _GL_EMOJI = Object.freeze({ plant: '🌱', water: '💧', weed: '✂️', harvest: '🧺', dig: '🪴', place: '🪑', move: '↔️', take: '📦', give: '🎁', drop: '🎁', pick: '🎁', catch: '🦋', feed: '🌿', turn: '↻', land: '🗺️', build: '🔨', gate: '🗝️' });
const _GL_POSE = Object.freeze({ plant: 'dig', water: 'water', weed: 'pick', harvest: 'pick', dig: 'dig', place: 'pick', move: 'pick', take: 'pick', give: 'pick', drop: 'pick', pick: 'pick', catch: 'pick', feed: 'pick', turn: 'pick', land: 'pick', build: 'dig', gate: 'pick' });
const _GLL_PARCEL_SVG = '<ellipse cx="0" cy="1" rx="11" ry="3" fill="#000000" fill-opacity="0.16"/><rect x="-9" y="-15" width="18" height="15" rx="2" fill="#e8799a" stroke="#b84a6f"/><rect x="-2" y="-15" width="4" height="15" fill="#fff0c8"/><path d="M0 -15c-6 -7 -10 -2 -6 0zM0 -15c6 -7 10 -2 6 0z" fill="#fff0c8" stroke="#d9c188"/>';
/** Someone in the world: a sprite like anything else that moves, sorted with everything else. The host's page and a visitor's use the same one. */
function _gllSprite(A, onClick) {
  return A.spr = gardenWorldAdd({   // (A.spr: the native world draws them over what they stand behind, 94-garden-native-world.js placeFriends)
    id: 'gl-' + A.w, keep: true, svg: '', x: A.x, y: A.y, hit: 0.75, hitUp: 30, cursor: 'hand', label: A.n,
    update(dt, sp) {
      if (sp.dressed !== sp.node) { sp.dressed = sp.node; _gllDress(A, sp.node); }
      if (!gardenRests(A)) try { _gllStep(A, dt); } catch (e) { gardenFriendAfresh(A, gardenStumbles(A, e, 'friend')); }
      sp.x = A.x; sp.y = A.y; sp.lift = A.hLift || 0;
      // up on a floor (94-garden-zz-7act-3height.js) at its floor's depth; else sat on a bench: drawn on it (94-garden-zz-7act-1core.js); any held move at its exact row,
      // not the row of a third of a cell it was last sorted in: a friend hiding behind a trunk was sorted in front of it, as the last step of their walk had left it
      sp.z = A.hZ != null ? A.hZ : A.seatZ != null && !A.moving ? Math.max(A.y, A.seatZ) : A.actHold && !A.moving ? A.y : null;
      if (typeof gardenHeightRail === 'function') gardenHeightRail(A, sp.node);   // (its floor's rail in front of its legs)
      if (!gardenRests(sp.petKey || (sp.petKey = {}))) try { _gllPetStep(A, dt, _gw.svg); } catch (e) { gardenStumbles(sp.petKey, e, 'friend pet'); try { _gllPetDrop(A); } catch (x) { A.pp = null; } }
      if (typeof _gllFxStep === 'function') _gllFxStep(A, dt);
      if (typeof gartActFriendTick === 'function') gartActFriendTick(A);   // (2.74.2) the coin's glow, the splash: where theirs is
    },
    onClick,
  });
}

/* ---------- "Planted by Sam": a small tip that follows the pointer ---------- */
function _gllTip(box, text, ev) {
  let el = _gll.tipEl;
  if (!text) { if (el) el.hidden = true; return; }
  if (!el || !el.isConnected) { el = document.createElement('div'); el.className = 'gll-by'; document.body.appendChild(el); _gll.tipEl = el; }
  el.textContent = text; el.hidden = false;
  el.style.left = Math.round(ev.clientX + 14) + 'px'; el.style.top = Math.round(ev.clientY + 14) + 'px';
}
function _gllByLine(kind, name) { return name ? (kind === 'p' ? `Planted by ${name}` : `Placed by ${name}`) : ''; }
/* ---------- what the server knows ---------- */
function gardenLiveLoad(force) {
  // (asked for anew while an older answer is on its way: that one was put together before whatever you are asking about, so one more follows it)
  if (_gll.loading) { if (!force) return _gll.loading; const next = () => { _gll.again = null; return gardenLiveLoad(true); }; return _gll.again || (_gll.again = _gll.loading.then(next, next)); }
  if (!force && _gll.view && Date.now() - _gll.viewAt < 15000) return Promise.resolve(_gll.view);   // clock-ok: a cache age
  _gll.loading = _gllApi('/api/garden-live').then((d) => { _gll.view = d; _gll.viewAt = Date.now(); _gllApplyPosts(); if (_gll.role === 'visit' && typeof _gdvTouch === 'function') _gdvTouch(); return d; }).finally(() => { _gll.loading = null; });   // clock-ok: a cache age
  return _gll.loading;
}
/* ---------- things posted to you: a crop, something handed back ---------- */
function _gllApplyPosts() {
  const d = _gll.view; if (!d || !Array.isArray(d.posts) || !d.posts.length) return;
  if (typeof gardenReady !== 'function' || !gardenReady() || !state.garden || !state.garden.since) { setTimeout(_gllApplyPosts, 5000); return; }
  const g = _gdG(), today = _gllToday(), done = [];
  let changed = false;
  for (const p of d.posts) {
    if (!p || !_GL_ID_RE.test(String(p.id || ''))) continue;
    const key = 'gl.p.' + p.id;
    if (g.led[key]) { done.push(p.id); continue; }
    const debit = p.i ? g.led['gl.o.' + p.i] : null;
    const theirs = debit && debit.to === p.f;
    if (p.why === 'back') {
      // (something that was waiting for them could not be done: it is back in your bag, once, and you are told)
      if (theirs && debit.q && !debit.ok && typeof toast === 'function') gardenToast(`${_gscFirst(p.f)}'s garden could not take that${debit.p && (gardenPlant(debit.p) || gardenDecor(debit.p)) ? ': your ' + (gardenPlant(debit.p) || gardenDecor(debit.p)).name.toLowerCase() + (debit.t === 'water' ? ' was not watered' : ' is back in your bag') : ''}.`, { icon: 'undo-2', now: true, timeout: 6000 });
      if (theirs) { delete g.led['gl.o.' + p.i]; if (g.gv[p.i]) delete g.gv[p.i]; changed = true; }
      g.led[key] = { d: today, k: 'gl', n: 0 }; done.push(p.id); changed = true;
      continue;
    }
    if (p.why === 'did') {
      // what was waiting for them has happened: your spending stands, and it is on record as if you had been there
      if (theirs && !debit.ok && typeof _glvSettled === 'function') { _glvSettled(p.i, debit, debit.t); if (debit.t === 'water') _gscXp('water', p.f, today); }
      g.led[key] = { d: today, k: 'gl', n: 0 }; done.push(p.id); changed = true;
      continue;
    }
    if (p.why === 'trade') {
      // the host's decision about a trade you held things for: it goes, or it does not (94-garden-live-7trade.js; only the host the hold names may decide)
      if (typeof gardenLiveTradePost === 'function') gardenLiveTradePost(p);
      g.led[key] = { d: today, k: 'gl', n: 0 }; done.push(p.id); changed = true;
      continue;
    }
    if (p.why === 'crop') {
      // only for a plant you really planted there, and no more than that plant could have made by now
      const items = {};
      const mine = p.i ? g.gv[p.i] : null;   // a record of what you planted there: a crop for anything else is refused
      const planted = mine && mine.f === p.f ? gardenPlant(mine.p) : null;
      // (a quarter of the regrow time at the fastest: water, the season and friends' help all speed it up)
      const picks = planted && planted.yield ? (planted.yield.regrow > 0 ? 1 + Math.floor(Math.max(0, _gscNow() - (mine.at || 0)) / (planted.yield.regrow * 900000)) : 1) : 0;
      if (planted) for (const [item, n] of p.items || []) {
        if (!glPostItemOk(item)) continue;
        const m = /^crop:(.+)$/.exec(item);
        if (m) {
          const per = planted.yield ? (planted.yield.n[1] + 1) * 2 : 0;
          if (mine.p !== m[1] || n > per || (mine.got || 0) + n > picks * per) continue;
          mine.got = (mine.got || 0) + n;
        } else {
          if (n > 1 || (mine.sd || 0) + n > picks) continue;
          mine.sd = (mine.sd || 0) + n;
        }
        items[item] = (items[item] || 0) + n;
      }
      g.led[key] = { d: today, k: 'gl', i: items, n: 0 }; done.push(p.id); changed = true;
      const first = Object.entries(items)[0];
      if (first && typeof toast === 'function') { const m = /^crop:(.+)$/.exec(first[0]), def = m ? gardenPlant(m[1]) : null; gardenToast(`From ${_gscFirst(p.f)}: ${first[1]} ${def ? def.name.toLowerCase() : 'things'} in your basket.`, { icon: 'shopping-basket', kind: 'ok', timeout: 5000 }); }
    }
  }
  if (changed) _gscSaveGarden();
  if (done.length) { d.posts = d.posts.filter(p => !done.includes(p.id)); _gllApi('/api/garden-live/applied', { ids: done }).catch(() => {}); }
}
/** What you spent long ago and never heard about (the garden was never open again): back in your bag after a week. */
function _gllRefundOld() {
  if (typeof gardenReady !== 'function' || !gardenReady() || !state.garden || !state.garden.since) return;
  const g = _gdG(); let changed = false;
  const cut = _gdAddDays(_gllToday(), -7), cutQ = _gdAddDays(_gllToday(), -(GL_QUEUE.days + 2));   // (what waits for them keeps longer, and two days longer than their computer would still take it)
  const known = !!(window.Friends && Friends.me && Friends.me());
  for (const [k, e] of Object.entries(g.led)) {
    if (!k.startsWith('gl.o.') || !e || e.ok) continue;
    const f = e.q && known ? _gscFriend(e.to) : null, gone = !!e.q && known && !(f && f.status === 'friend');   // no longer friends: nothing will ever answer
    if (gone || e.d < (e.q ? cutQ : cut)) { delete g.led[k]; changed = true; }
  }
  if (changed) _gscSaveGarden();
}
/* ---------- /api/events ---------- */
/** The page's stream from its own server came back (the computer woke, the server restarted): what it said meanwhile is gone, so everything is asked for again. */
function gardenLiveStreamBack() {
  if (typeof _gllPhotoReset === 'function') _gllPhotoReset();
  // (coop2) the server may have restarted (this computer was off a moment, or it was updated): it then knows of no visit and no host. A
  // visitor's page went on as if live, and nothing it did arrived, until its next heartbeat half a minute away: it says it is here now (a
  // server that kept the visit just hears a heartbeat).
  if (_gll.role === 'visit' && typeof _glvBeat === 'function' && _glv.fid) _glvBeat();
  if (_gll.role === 'visit' && typeof _glvLive === 'function' && _glvLive()) _glvSend('me', _glvLook());   // (the same look: who is here and the whole garden)
  else if (_gll.role === 'host' && typeof _glh !== 'undefined' && _glh.on) {
    // (coop2) the host says at once that they are home: a friend's knock meanwhile was told "away", and they waited a minute or more. And whoever
    // the server no longer has has gone (a restarted server has nobody until they knock again): their figures stood there for good, frozen.
    if (typeof _glhBeat === 'function') _glhBeat();
    coSet('ag.0', Date.now() % 1e6, { ttl: 5 });   /* clock-ok: only unique. (what the visitors do and where they stand was said meanwhile too: each says it again) */
    _glhTellAgain();   // (the whole garden again, and the state of every thing in it: what was said meanwhile never left this page)
  }
}
function gardenLiveOnEvent(d) {
  const ev = d && d.ev;
  if (!ev || typeof ev !== 'object') return;
  if (ev.k === 'rtc') { if (typeof gardenRtcEvent === 'function') gardenRtcEvent(ev); return; }   // the channel to their page (94-garden-live-8rtc.js)
  if (ev.k === 'post') { gardenLiveLoad(true).catch(() => {}); return; }
  if (ev.k === 'theirs') {
    gardenLiveLoad(true).then(() => {
      if (typeof _gdvTouch === 'function') _gdvTouch();
      // The host just let me in (a tap at their gate) while I stand outside in the copy: knock again now, instead of waiting for me to find the Knock button
      const t = _gll.view && _gll.view.theirs && _gll.view.theirs[ev.f];
      if (_gll.role === 'visit' && ev.f === _glv.fid && _glv.state === 'look' && t && t.lv && t.lv !== 'none' && typeof _glvKnockAgain === 'function') _glvKnockAgain();
    }).catch(() => {});
    return;
  }
  if (Number.isInteger(ev.w) && ev.k !== 'state') _gll.wordAt = Date.now();   // clock-ok: when a friend's word last came, by whichever road (94-garden-live-8rtc.js gardenRoad)
  if (_gll.role === 'visit' && typeof _glvEvent === 'function') { try { _glvEvent(ev); } catch (e) { console.error('[garden-live]', e); } }
  else if (_gll.role === 'host' && typeof _glhEvent === 'function') { try { _glhEvent(ev); } catch (e) { console.error('[garden-live]', e); } }
}
setTimeout(function _gllBoot() {
  if (typeof _gscServer === 'function' && !_gscServer()) { setTimeout(_gllBoot, 30000); return; }
  // (what the assistant picked or put away while no page was open is posted now)
  Promise.resolve(window.Friends && Friends.ready).then(() => { _gllRefundOld(); if (_gscFriendList().length) return gardenLiveLoad(true).then(() => { if (typeof _glhFlushPosts === 'function' && typeof gardenReady === 'function' && gardenReady()) _glhFlushPosts(); if (typeof gardenVisitQueueFlush === 'function') gardenVisitQueueFlush(); }); return null; }).catch(() => {});
}, 8000);
