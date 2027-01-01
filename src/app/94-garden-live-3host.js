/* ============================================================
   PLAYING TOGETHER, the host's side (docs/dev/GARDEN_TOGETHER.md). While you are in your own garden: who is at the gate, who is here,
   what they asked for. THE GARDEN IS YOURS: an intent is checked here against the garden as it is, with the same rules your own clicks
   go through (_gdPlaceOk), and only then applied, once, keyed by the visitor's id. Your own coins and bag are never touched by a visitor.
   Every record names who placed it by friend id (`by`), never by name: friend text does not enter the state file. One tab hosts: the server names it (`lead`).

   Exactly once, with ownership. A decoration a visitor placed is theirs while `own` names them (their bag's debit `gl.o.<gi>` stands for it); a plant is theirs while `by` does.
   Once it has been handed back, given or posted, nothing brings it back: a diary line whose record something later touched is `over` (only the newest line
   of a record can be undone; undoing it makes the one before the newest), a line that ended in a post or a gift has `noUndo`, and those records are not restored by Put my garden back (`glt`: '!').

     gardenLiveHostPainted(m)         after every paint: you are here; everyone goes on the stage; what changed goes to who is here
     gardenLiveHostGone()             you left your garden
     gardenLiveWalked(pt) / gardenLiveEmoted(id)     you walked or did a move: they see it
     gardenLiveShareOf(f) / gardenLivePostsSoon()   for 94-garden-1core.js: this friend's share of a harvest; there are posts in the queue
     gardenLiveUndo(key) / gardenLivePutBack()  the diary's Undo, and "Put my garden back"
   ============================================================ */
const _glh = { on: false, beatT: 0, lastGo: 0, watch: null, sent: new Map(), diffT: 0, hud: null, panel: false, unseen: 0, seenAt: 0, drops: new Map(), bugT: 0, bugs: new Map(), posting: false, sprites: new Map(), hoverBound: null };
const _GLH_SEEN_KEY = 'opendash.gardenLive.seen.v1';
function _glhSend(to, k, body) { return _gllPipe('/api/garden-live/host', { to, k, body, tab: _GLL_TAB }); }
function _glhAmbientClock() { const native = window.GardenNative, light = native && native.active() && native.lighting(), clock = light && light.ambientClock ? light.ambientClock() : null; return clock || (typeof gardenTravellerAmbientClock === 'function' ? gardenTravellerAmbientClock() : null); }
function _glhHereBody(on) { const l = gardenLiveLook(); if (typeof _gw !== 'undefined') { l.x = Math.round(_gw.px * 10) / 10; l.y = Math.round(_gw.py * 10) / 10; if (typeof gartMoveWhole === 'function') Object.assign(l, gartMoveWhole()); } return { role: 'host', on, ...glWorldFields(), v: GL_V, look: l, name: _gllMyName(), tab: _GLL_TAB, ...(_GLL_WAS ? { was: _GLL_WAS } : {}), hidden: typeof document !== 'undefined' && !!document.hidden, sees: _glhSeen() }; }
/** The visitors this page has in it: the server tells each of them whether they are seen (gl:ping p). */
function _glhSeen() { const l = []; for (const A of _gll.actors.values()) if (A.f && A.w > 0) l.push(A.w); return l; }
function _glhSeenSay() { clearTimeout(_glh.seenT); _glh.seenT = setTimeout(() => { if (_glh.on) _gllApi('/api/garden-live/here', _glhHereBody(true)).catch(() => {}); }, 60); }
/**
 * Who is here, as the server has it. The page used to hear of each person once, when they came; a page that was loading again at that moment (or whose stream was down) never had them,
 * while their own screen said live. Now the list is compared again and again (event 'list', every beat, the first word of a new stream) and put right.
 */
function _glhPeople(list) {
  if (!_glh.on || !Array.isArray(list)) return;
  const t = Date.now(), has = new Set(); let put = false;   // clock-ok: spacing
  for (const p of list) {
    has.add(p.w);
    const A = _gll.actors.get(p.w);
    if (A && A.f === p.f) continue;
    if (A) _glhEvent({ k: 'leave', w: p.w, why: 'left' });
    try { _glhEvent({ k: 'join', again: true, ...p }); put = true; } catch (e) { console.error('[garden-live]', e); }
  }
  for (const [w, A] of [..._gll.actors]) if (A.f && !has.has(w) && t - (A.inAt || 0) > 4000) { _glhEvent({ k: 'leave', w, why: 'left' }); put = true; }
  if (put) _glhSeenSay();
}
/** The short list ([slot, friend, really there]), every few seconds: the whole one is asked for only when it differs from what is on screen. */
function _glhListIn(l) {
  if (!_glh.on || !Array.isArray(l)) return;
  let same = true; const has = new Set();
  for (const [w, f, on] of l) { has.add(w); const A = _gll.actors.get(w); if (!A || A.f !== f) { same = false; continue; } const off = on ? 0 : A.offAt || Date.now(); if (!!off !== !!A.offAt) { A.offAt = off; if (typeof _glyPaint === 'function') _glyPaint(true); } }   // clock-ok: how long they have been away
  for (const [w, A] of _gll.actors) if (A.f && !has.has(w)) same = false;
  if (!same) gardenLiveLoad(true).then((d) => _glhPeople(d && d.host && d.host.people)).then(_glhHud).catch(() => {});
}
/** What this friend may do here, as the server reads it (lib/friends/live.mjs permOf): full co-op for a friend you made yourself, unless you sent them home; a group-made friend keeps the group rule, and so does one this page does not know (the narrower rule, never the wider one). */
function _glhPerm(fid) {
  const v = _gll.view, p = v && v.perms && v.perms[fid];
  if (p) return p.lv === 'none' ? p : Object.assign({}, p, { lv: 'play', touch: true });
  const f = typeof _gscFriend === 'function' ? _gscFriend(fid) : null;
  if (!f || !f.how || f.how === 'group') return { lv: v && v.groupLook ? 'look' : 'none', touch: false, share: 'keeper' };
  return { lv: 'play', touch: true, share: 'keeper' };
}

/* ---------- you are here ---------- */
function gardenLiveHostPainted(m) {
  if (typeof _gw === 'undefined' || !_gw.on) return;
  if (!_glh.on) {
    if (_gll.role === 'visit') return;
    if (!_gscFriendList().length) { if (!_glh.retryT) _glh.retryT = setTimeout(() => { _glh.retryT = 0; gardenLiveHostPainted(); }, 3000); return; }
    _glhClaim();   // (and it asks again by itself)
    return;
  }
  _glhHud();
  _glhHoverBind();
  _glhDiffSoon(250);
  void m;
}
/** Ask the server to be the host. Two tabs on the garden would each apply what a visitor asks, so the other one waits and says so. */
function _glhClaim() {
  if (_glh.claiming || _glh.claimT) return;
  _glh.claiming = true;
  const later = (ms) => { _glh.claimT = setTimeout(() => { _glh.claimT = 0; _glhClaim(); }, ms || 30000); };
  _gllApi('/api/garden-live/here', _glhHereBody(true)).then((d) => {
    _glh.claiming = false;
    if (_glh.on) return;
    if (typeof _gw === 'undefined' || !_gw.on || state.view !== 'garden') {
      // (coop2) the server made this tab the host, but you had already left your garden (off to a friend's within a second or two): it is
      // told so now. Before, your server kept you "at home" for minutes with no page hosting: a friend who came was let into an empty
      // garden where nothing they did arrived, and your next tab (a reload) was told "Your garden is open in another tab".
      if (d && d.lead === true) _gllApi('/api/garden-live/here', { role: 'host', on: false, tab: _GLL_TAB }).catch(() => {});
      return;
    }
    _glh.claimFails = 0;
    if (d && d.lead === false) { _glh.elseN = (_glh.elseN || 0) + 1; if (_glh.elseN > 1) _glhElsewhere(true); later(_glh.elseN < 8 ? 5000 : 30000); return; }   // (a page just closed or reloaded frees its place within seconds: ask again soon, and say so only when it lasts)
    _glh.elseN = 0;
    _glhStart();
  }).catch(() => { _glh.claiming = false; _glh.claimFails = (_glh.claimFails || 0) + 1; later(_glh.claimFails <= 10 ? 4000 : 30000); });   // (2.74.2: a garden just opened may not be saved with its world yet: ask again soon, so a friend's knock finds you home)
}
function _glhStart() {
  _glh.on = true; _gll.role = 'host';
  if (typeof gardenKiteHostStart === 'function') gardenKiteHostStart();
  if (typeof gardenSoapHostStart === 'function') gardenSoapHostStart();
  if (typeof gardenLeafBoatHostStart === 'function') gardenLeafBoatHostStart();
  if (typeof gardenMarbleHostStart === 'function') gardenMarbleHostStart();
  _glhElsewhere(false);
  _glhOldDrops();
  if (typeof _gltHostStart === 'function') _gltHostStart();
  try { _glh.seenAt = Number(localStorage.getItem(_GLH_SEEN_KEY)) || 0; } catch (e) { _glh.seenAt = 0; }
  gardenLiveLoad(true).then((d) => { _glhPeople(d && d.host && d.host.people); _glhHud(); _glhFlushPosts(); _glhQueueRun(d); }).catch(() => {});
  clearInterval(_glh.beatT);
  _glh.beatAt = Date.now();   // clock-ok: spacing
  _glh.beatT = setInterval(_glhBeat, 30000);
  _glhWatchStart();
  if (typeof _glcHostStart === 'function') _glcHostStart();
  if (typeof _glgHostStart === 'function') _glgHostStart();
  _glhHud();
  _glhHoverBind();
  _glhDiffSoon(250);
}
/** I am still here. Also from the fish's clock (94-garden-live-8sync.js), which a hidden tab does not slow. */
function _glhBeat() {
  if (!_glh.on) return;
  _glh.beatAt = Date.now();   // clock-ok: spacing
  if (typeof _gw === 'undefined' || !_gw.on || state.view !== 'garden') { gardenLiveHostGone(); return; }
  _gllApi('/api/garden-live/here', _glhHereBody(true)).then((d) => { if (d && d.lead === false && _glh.on) { gardenLiveHostGone(); _glhClaim(); } else if (d && d.lead && d.host) _glhPeople(d.host.people); }).catch(() => {});
  _glhDiffSoon(0);
}
/** This tab is on your garden, and another one is hosting it. */
function _glhElsewhere(on) {
  const box = typeof _gw !== 'undefined' ? _gw.box : null; if (!box) return;
  let n = box.querySelector(':scope > .gll-elsewhere');
  if (!on) { if (n) n.remove(); return; }
  if (n) return;
  n = _gsvEl('div', 'gll-note gll-elsewhere', 'Your garden is open in another tab, so friends play there.');
  box.appendChild(n);
}
function gardenLiveHostGone() {
  clearTimeout(_glh.claimT); _glh.claimT = 0; _glhElsewhere(false);
  if (!_glh.on) return;
  if (typeof gardenKiteHostStop === 'function') gardenKiteHostStop();
  if (typeof gardenSoapHostStop === 'function') gardenSoapHostStop();
  if (typeof gardenLeafBoatHostStop === 'function') gardenLeafBoatHostStop();
  if (typeof gardenMarbleHostStop === 'function') gardenMarbleHostStop();
  if (typeof gardenLivePhoto === 'function') gardenLivePhoto(null);
  if (typeof _gllPhotoReset === 'function') _gllPhotoReset();
  if (typeof gardenContestHostGone === 'function') gardenContestHostGone();   // (a round ends with a clean stop, while the host can still speak)
  if (typeof _gltHostStop === 'function') _gltHostStop();   // (an open trade is called off while the server can still carry the word)
  _glh.on = false; clearInterval(_glh.beatT);
  if (_gll.role === 'host') _gll.role = '';
  _gllApi('/api/garden-live/here', { role: 'host', on: false, tab: _GLL_TAB }).catch(() => {});
  for (const S of _glh.sprites.values()) S.remove();
  _glh.sprites.clear(); _gll.actors.clear(); _glh.sent.clear();
  if (typeof _grmChipCheck === 'function') _grmChipCheck();
  if (_glh.watch) { _glh.watch.remove(); _glh.watch = null; }
  if (typeof _glcHostStop === 'function') _glcHostStop();
  if (typeof _glgHostStop === 'function') _glgHostStop();
  _glhReturnDrops();
  clearTimeout(_glh.bugT);
}
// A reload: the visit goes on, and whichever tab speaks next is the host.
if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') window.addEventListener('pagehide', () => { if (!_glh.on) return; try { fetch('/api/garden-live/here', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ role: 'host', on: 'release', tab: _GLL_TAB }) }); } catch (e) { /* the server sees the silence */ } });
/** Your own walk: where you are going, once; keys and holding are sent as you go (GL_KEY_WALK). Nothing while nobody is here. */
function gardenLiveWalked(pt) { if (_gll.role === 'visit') { _glvWalked(pt); return; } if (!_glh.on || !_glhAnyone()) return; _glh.lastGo = Date.now(); _glh.goX = pt.x; _glh.goY = pt.y; const tell = typeof gartMoveTell === 'function' ? gartMoveTell() : {}; _glh.goH = tell.h; _glh.keyGo = tell.kw === 1; gardenFloorSaid(); trkSaid(tell); const n = tell.t != null ? 100 : 10; _glhSend('all', 'go', { x: Math.round(pt.x * n) / n, y: Math.round(pt.y * n) / n, ..._glhTurns(_gw.path), ...tell }); }  // clock-ok: spacing messages
/** The way round the beds, as turns on the wire: every point but the last (that is the destination). */
function _glhTurns(path) {
  const pts = (path || []).slice(0, -1).slice(0, 12).map(p => [Math.round(p.x * 10) / 10, Math.round(p.y * 10) / 10]);
  return pts.length ? { r: pts } : {};
}
/** Someone here walks: this page knows the garden, so it works out the way (the same routes your own feet take) and tells everyone, the walker too. */
function _glhWalk(A, ev) {
  clearTimeout(A.restL); if (A.away) _glyAwayIn(A, false);   // (they walk: their page is not hidden any more, and its word for that was lost)
  if (gardenFloorHear(A, ev)) { if (_gll.actors.size > 1) _glhSend('all', 'go', { w: ev.w, x: ev.x, y: ev.y, fl: ev.fl, ...(Number.isInteger(ev.h) ? { h: ev.h } : {}), ...(ev.g ? { g: ev.g } : {}), ...(ev.kw === 1 ? { kw: 1 } : {}), ...(Number.isInteger(ev.t) ? { t: ev.t, ...(ev.v ? { v: ev.v } : {}) } : {}) }); return; }
  if (GARDEN_WORLD.v >= 4) {
    const m = gardenHere();
    if (!Number.isFinite(ev.x) || !Number.isFinite(ev.y) || ev.x < 0 || ev.y < 0 || ev.x >= GARDEN_WORLD.cols || ev.y >= GARDEN_WORLD.rows || gardenZoneLockOf(ev.x, ev.y, m.areas)) { _glhSend(A.f, 'go', { w: A.w, x: A.x, y: A.y }); return; }
  }
  if (_gllGoTrack(A, ev)) { if (_gll.actors.size > 1) _glhSend('all', 'go', { w: ev.w, x: ev.x, y: ev.y, t: ev.t, ...(ev.v ? { v: ev.v } : {}), ...(Number.isInteger(ev.h) ? { h: ev.h } : {}), ...(ev.g ? { g: ev.g } : {}), ...(ev.kw === 1 ? { kw: 1 } : {}) }); return; }   // (their own time goes on with it)
  if (A.top || A.leap6 || A.hop6) { _gllWalkVia(A, null, ev.x, ev.y); if (_gll.actors.size > 1) _glhSend('all', 'go', { w: ev.w, x: ev.x, y: ev.y, ...(Number.isInteger(ev.h) ? { h: ev.h } : {}), ...(ev.g ? { g: ev.g } : {}) }); return; }   // (up on something: straight along it)
  let way = null, routeTried = false;
  const t = Date.now();   // clock-ok: spacing the sums
  // (a hidden tab draws nothing, so the figure is not where it was: it would be routed from an old place, and everyone would see it walk back)
  if (typeof document !== 'undefined' && document.hidden) { A.x = ev.x; A.y = ev.y; A.tx = null; A.way = null; }
  // (a step of a walk that comes ten a second: their own feet have just walked it, and it is less than a stride away)
  else if (ev.kw === 1 && Math.hypot(ev.x - A.x, ev.y - A.y) < 1.2) { /* straight there */ }
  else if (typeof _gwRoute === 'function' && !(A.g && A.g.bt) && t - (A.routeAt || 0) >= 200) {   // (someone in a boat goes straight over the water)
    A.routeAt = t; routeTried = true;
    try {
      const tgt = _gwFree(ev.x, ev.y) ? { x: ev.x, y: ev.y } : _gwNearestFreePt(ev.x, ev.y, 3);   // (a seat is on the bench itself: as near as the feet go, then there)
      way = tgt ? _gwRoute({ x: A.x, y: A.y }, tgt) : null;
      if (way && (tgt.x !== ev.x || tgt.y !== ev.y)) way = way.concat([{ x: ev.x, y: ev.y }]);
    } catch (e) { way = null; }
  }
  // (coop2) no way round from where their figure stands here, though their own screen walked them there: their figure goes there too (a
  // step or two is walked, further is a jump). Sent back instead, their screen never took it (a walker's feet are their own), and the two
  // screens parted for good: a friend who picked up a log and walked off with it stood frozen at the log here, and when they went home the
  // log was set down there, two cells from where they really stood. Locked land is still refused above.
  if (GARDEN_WORLD.v >= 4 && routeTried && !way) {
    if (Math.hypot(ev.x - A.x, ev.y - A.y) > 4) { A.x = ev.x; A.y = ev.y; A.tx = null; A.ty = null; A.way = null; A.stationaryPosition = null; }
    else _gllWalkVia(A, null, ev.x, ev.y);
    if (_gll.actors.size > 1) _glhSend('all', 'go', { w: ev.w, x: ev.x, y: ev.y, ...(Number.isInteger(ev.h) ? { h: ev.h } : {}), ...(ev.g ? { g: ev.g } : {}), ...(ev.kw === 1 ? { kw: 1 } : {}) });
    return;
  }
  const turns = _glhTurns(way);
  _gllWalkVia(A, turns.r, ev.x, ev.y);
  if (_gll.actors.size > 1) _glhSend('all', 'go', { w: ev.w, x: ev.x, y: ev.y, ...turns, ...(Number.isInteger(ev.h) ? { h: ev.h } : {}), ...(ev.g ? { g: ev.g } : {}), ...(ev.kw === 1 ? { kw: 1 } : {}) });   // (with nobody else here, nobody needs telling: the walker's own feet are their own)
}
function _glhWatchStart() {
  if (_glh.watch || typeof gardenWorldAdd !== 'function') return;
  _glh.watch = gardenWorldAdd({
    id: 'gll-watch', svg: '', x: 0, y: 0, still: true,
    update() {
      if (!_glh.on || !_glhAnyone() || (_gw.path && _gw.path.length && !gardenFloorOn())) return;
      // as you go, and once more when you stop: without that last one everyone else saw you stop short, up to a few cells away, until the next check
      const G = gardenRtcFast() ? GL_KEY_WALK.fast : GL_KEY_WALK.slow, t = Date.now(), far = gardenFloorFar(Math.hypot(_gw.px - (_glh.goX || 0), _gw.py - (_glh.goY || 0)));   // clock-ok: spacing messages
      if (_ride.on && t - _glh.lastGo < 1000) return;   // (the seat says where I am)
      trkMine(); if (_gw.moving && t - _glh.lastGo >= G.soon && trkOff() > G.off) { gardenLiveWalked({ x: _gw.px, y: _gw.py }); return; }   // (they have me somewhere else by now: I have turned, or got going)
      if (_gw.moving ? (t - _glh.lastGo >= G.step && far >= G.far) : (_trk.still > 1 && (far >= 0.15 || _glh.keyGo))) gardenLiveWalked({ x: _gw.px, y: _gw.py });
      // (n-move) stood still, turned (pressing against a wall, a turn finishing after you stopped): they see the way you now face
      else if (!_gw.moving && t - _glh.lastGo >= G.turn && !(typeof gartActBusy === 'function' && gartActBusy()) && !(_gw.fishing && _gw.fishing.state !== 'idle') && typeof gartMoveTell === 'function' && _glh.goH != null && gartMoveTell().h !== _glh.goH) gardenLiveWalked({ x: _gw.px, y: _gw.py });
    },
  });
}
function gardenLiveEmoted(id) { if (_gll.role === 'visit') { if (_glvLive() && GL_EMOTES.includes(id)) _glvSend('em', { c: 'em', e: id }); return; } if (_glh.on && _glhAnyone() && GL_EMOTES.includes(id)) _glhSend('all', 'em', { c: 'em', e: id }); }
function _glhAnyone() { return _gll.actors.size > 0; }
/** Is anyone looking? A guest whose tab is hidden says so; what only moves on a screen (fish, creatures, pets, the checks) waits until someone is back, or has a line out. */
function _glhLooking() { for (const A of _gll.actors.values()) if (!A.away || A.fish) return true; return false; }
/** You are in a house (or have another window up) and a friend is out in your garden: it goes on for them (goOn, 94-garden-game-2loop.js). */
function gardenGoesOn() {
  if (_gll.role !== 'host' || !_glh.on || !(document.hidden || GardenNative.away() || typeof _grm !== 'undefined' && _grm.on || typeof _ee !== 'undefined' && _ee.on)) return false;
  for (const A of _gll.actors.values()) if (!A.away && !A.rm) return true; return false;
}
/** Someone has just come in, or is back after a drop: what is going on now that they would otherwise only hear when it ended. A line out, a seat. */
function _glhCatchUp(fid, who) {
  // (what you are doing, where you stand, your pets, and what everybody else here is doing: a page loaded again or a connection that is back has none of it, and there is nobody new to count)
  if (typeof _gad !== 'undefined') _gad.sig = ''; if (who) _glyAwayIn(who, !!who.away);
  if (typeof _gw !== 'undefined' && _gw.on && !_gw.moving && !(typeof _gsea !== 'undefined' && _gsea.me)) { if (!gardenFloorOn() && _gw.px < GARDEN_ROOM_X) coSet('at.0', Date.now() % 1e6, { v: _gw.px.toFixed(1) + ',' + _gw.py.toFixed(1), ttl: 5 });   /* clock-ok: only unique. (I am there: a page that had me elsewhere does not see me walk across the country) */ gardenLiveWalked({ x: _gw.px, y: _gw.py }); }
  for (const A of _gll.actors.values()) if (A !== who && A.dgSaid) { const { k: _k, ...b } = _gllDgAged(A.dgSaid); void _k; _glhSend(fid, 'dg', Object.assign(b, { w: A.w })); }
  if (typeof _gllPhotoTell === 'function') _gllPhotoTell(fid);
  _gllLastSay(_gll.last, (b) => _glhSend(fid, 'fx', b));   // (a line out, a tune, a pose, a toy in your hands: whatever lasts)
  if (typeof _pe !== 'undefined' && _pe.hold) _glhSend(fid, 'em', { c: 'em', e: 'sit' });
  for (const A of _gll.actors.values()) {
    if (A === who) continue;
    _gllLastSay(A.last, (b) => { if (!glFxToHost(b)) _glhSend(fid, 'fx', { w: A.w, ...b }); });
    if (A.hold) _glhSend(fid, 'em', { w: A.w, c: 'em', e: A.hold, x: Math.round(A.x * 10) / 10, y: Math.round(A.y * 10) / 10 });
  }
  for (const B of _glh.bugs.values()) if (B.x != null) _glhSend(fid, 'res', { w: 0, t: 'bug', ok: true, u: B.u, p: B.p, x: B.x, y: B.y });
}
/** Can you say something here now? A visitor on a live visit, or the host while somebody is in the garden (the quick bar asks). */
function gardenLiveCanSay(m) { return !!(m && m.visit ? m.visit.live : _glh.on && _glhAnyone()); }
function _glhQuickSoon() { setTimeout(() => { try { if (typeof gardenHudPaint === 'function' && typeof _gw !== 'undefined' && _gw.on) gardenHudPaint(gardenHere()); } catch (e) { /* the next paint */ } }, 80); }

/* ---------- the people here ---------- */
function _glhAdd(ev) {
  let A = _gll.actors.get(ev.w);
  if (A && ev.pet && A.petAway) A.petAway = false;
  if (!A) { A = _gllActor(ev); A.f = ev.f; _gll.actors.set(ev.w, A); }
  else { _gllActorLook(A, ev); _gllPlaceTold(A, ev); }   // the same complete look changes nothing on screen; a first place said puts them there
  A.f = ev.f; A.offAt = 0; _gllDgNow(A);
  if (!A.inAt) { A.inAt = Date.now(); _glhSeenSay(); }   // clock-ok: spacing. (and they hear that this page has them)
  if (typeof _gfs !== 'undefined') { _gfs.dirty = true; _gfs.forceTell = true; _gfs.sentAt = 0; }   // (whoever has just come in is told about the fish now, not at the next quiet beat)
  if (!_glh.sprites.has(ev.w) && typeof gardenWorldAdd === 'function') _glh.sprites.set(ev.w, _gllSprite(A, () => _glhPersonMenu(A)));
  _glhQuickSoon();   // (the Say button shows while somebody is here)
  return A;
}
function _glhRemove(w) {
  if (typeof gardenKiteLeft === 'function') gardenKiteLeft(w);
  if (typeof gardenSoapLeft === 'function') gardenSoapLeft(w);
  if (typeof gardenLeafBoatLeft === 'function') gardenLeafBoatLeft(w);
  if (typeof gardenMarbleLeft === 'function') gardenMarbleLeft(w);
  if (typeof _glgLeft === 'function') _glgLeft(w);   // (a slot is given to the next person to come in: what this one did in a shared goal stays counted, and is theirs no longer)
  if (typeof gardenGameGone === 'function') gardenGameGone(w);   // (coop2: out of a game with the folk they were in, and in it again if they come back before it ends)
  const S = _glh.sprites.get(w); if (S) { S.remove(); _glh.sprites.delete(w); }
  const A = _gll.actors.get(w); if (A && typeof _gllPetDrop === 'function') _gllPetDrop(A);
  if (typeof _gllPhotoClear === 'function') _gllPhotoClear(A);
  _gll.actors.delete(w);
  if (typeof _grmChipCheck === 'function') _grmChipCheck();
  _glhQuickSoon();
}
function _glhByName(fid) { try { const f = _gscFriend(fid); return f ? String(f.name || gardenSocialName(f)).split(/\s+/)[0].slice(0, 40) : 'A friend'; } catch (e) { return 'A friend'; } }
function _glhEvent(ev) {
  gardenPlayMark('message ' + ev.k);
  if (document.hidden && _gw.goOnHeard) _gw.goOnHeard();
  switch (ev.k) {
    case 'join': {
      const A = _glhAdd(ev);
      if (!ev.again && !ev.lookOnly) _glhSeenSay();   // (a new visit of somebody whose figure still stands here: they are told that this page has them, not half a minute later)
      if (ev.lookOnly) return;   // (new clothes, nothing else)
      if (typeof _gllPhotoClear === 'function') _gllPhotoClear(A);
      A.away = false;
      _glhSnapshotTake();
      if (!ev.again) setTimeout(() => _gllEmote(A, 'wave'), 400);
      _glhSendSnap(ev.f);
      if (typeof _gfs !== 'undefined') { _gfs.dirty = true; _gfs.forceTell = true; }   // the new person needs the list even when nothing in it changed
      if (typeof _gllRoamTell === 'function') _gllRoamTell(ev.f);
      if (typeof eeTell === 'function') eeTell(ev.f);
      if (typeof gardenRoomTell === 'function') gardenRoomTell(ev.f);
      if (typeof _glcJoin === 'function') _glcJoin(ev.f);
      if (typeof gardenContestJoin === 'function') gardenContestJoin(ev.f);
      if (typeof gardenNightJoin === 'function') gardenNightJoin(ev.f);   // after dark: a rainbow's foot still on the ground (94-garden-zz-afterdark-1kit.js)
      if (typeof gardenGameJoinTell === 'function') gardenGameJoinTell(ev.f, ev.w);   // (coop2) a game with the folk going on: told to them, as if they had been here when it began
      if (typeof _glgJoin === 'function') _glgJoin(ev.f);
      _glhResendDrops(ev.f);
      if (typeof gardenPhysJoin === 'function') gardenPhysJoin(ev.f);
      if (typeof gardenDropTell === 'function') gardenDropTell(ev.f, true);   // (build phase 1: where things lie, and who carries what)
      _glhCatchUp(ev.f, A);
      if (typeof _gly !== 'undefined') _gly.atAt = 0;   // (where everyone stands, at the next tick)
      _glhBugsMaybe();
      gardenLiveLoad(true).then(_glhHud).catch(() => {});
      return;
    }
    case 'tr': if (typeof _gltHostOn === 'function') _gltHostOn(ev); return;
    case 'dz': _glhDesignIn(ev); return;
    case 'leave': if (typeof gardenPhysLeft === 'function') gardenPhysLeft(ev.w); if (typeof gardenDropLeft === 'function') gardenDropLeft(_gll.actors.get(ev.w)); if (typeof _gltHostLeft === 'function') _gltHostLeft(ev.w); _glhRemove(ev.w); if (typeof gardenContestLeave === 'function') gardenContestLeave(ev.w); _glhReturnDrops(ev.w); gardenLiveLoad(true).then(_glhHud).catch(() => {}); return;
    case 'go': { const A = _gll.actors.get(ev.w); if (A && _gllHeldNudge(A, ev)) return; if (A) { if (typeof gardenRoomWalksOutside === 'function') gardenRoomWalksOutside(A); if (typeof gartMoveTold === 'function') gartMoveTold(A, ev); _gllGoPace(A, ev); _glhWalk(A, ev); if (typeof _gwEnsureLoop === 'function') _gwEnsureLoop(); } return; }
    case 'em': {
      const A = _gll.actors.get(ev.w); if (!A) return;
      if (ev.c === 'em' && gardenRoomEmoteIn(A, ev)) return;
      if (ev.c === 'em') _gllEmoteAt(A, ev);
      else if (ev.c === 'say') _gllSay(A, ev.e);
      else if (ev.c === 'do' && typeof gardenBothHeard === 'function' && gardenBothHeard(A, ev)) return;   // a hug, a dance, two mugs (94-garden-zzz-now-3both.js)
      else if (ev.c === 'do' && ev.e === 'high5') { if (window.Vale3D && Vale3D.high5) Vale3D.high5(ev.w, ev.to === 0 ? 'me' : ev.to); _gllEmote(A, 'clap'); if (ev.to === 0 && typeof gartEmoteRun === 'function') gartEmoteRun('clap', { quiet: true }); _gllFloat(_gw.svg, A.x + 0.35, A.y - 1.4, '✋', ''); }
      else if (ev.c === 'do' && (ev.e === 'hand' || ev.e === 'unfollow')) gardenHandsHeard(A, ev);
      else if (ev.c === 'do' && ev.e === 'follow' && ev.to === 0) _gllFloat(_gw.svg, A.x, A.y - 1.4, '🚶', A.n);
      return;
    }
    case 'fx': { const A = _gll.actors.get(ev.w); if (A) _gllLastKeep(A.last || (A.last = new Map()), ev); if (ev.c === 'p3') { if (typeof gardenP3Heard === 'function') gardenP3Heard(A || null, ev); return; }   /* (p3folk) */ if (ev.c === 'gm') { if (typeof gardenGameHeard === 'function') gardenGameHeard(A || null, ev); return; } if (ev.c === 'folk') { if (typeof gardenFolkHeldBy === 'function') gardenFolkHeldBy(A || null, ev); return; } if (ev.c === 'tune') { if (typeof gardenMusicHeard === 'function') gardenMusicHeard(A || null, ev); return; } if (A && typeof _gllFxPlay === 'function') _gllFxPlay(A, ev); return; }
    case 'pp': _gllPlacesIn(ev); return;
    case 'ph': if (typeof gardenPhysIn === 'function') gardenPhysIn(ev, ev.w || 0); return;   // loose things (94-garden-phys-3live.js)
    case 'dg': { const A = _gll.actors.get(ev.w); if (!A) _gllDgLate(ev); else if (typeof gartActDoingIn === 'function') { A.dgSaid = { ev, at: performance.now() }; gartActDoingIn(A, ev); } return; }   // what they are doing, whole (94-garden-zz-7act-3sync.js)
    case 'do': _glhIntent(Object.assign({}, ev, { k: ev.ik })); return;
    case 'queue': clearTimeout(_glh.queueT); _glh.queueT = setTimeout(() => { gardenLiveLoad(true).then(_glhQueueRun).catch(() => {}); }, 300); return;
    case 'list': _glhListIn(ev.l); return;
    case 'gap': _glhTellAgain(ev.f); return;
    case 'lead': if (ev.tab === _GLL_TAB) _glhBeat(); return;   // (another page of mine asks for the garden: this one is still here)
    case 'knock': case 'host': case 'road': case 'budget': if (ev.note && _gll.view) _gll.view.host = Object.assign(_gll.view.host || {}, { note: ev.note }); gardenLiveLoad(true).then(_glhHud).catch(() => {}); return;
    default:
  }
}
/** Those who were here all along are told all of it as it is, as if they had just come in, without a greeting. f: only this one (something between us never came, though it was asked for again and again). */
function _glhTellAgain(f) {
  const W = _glh.toldAgain || (_glh.toldAgain = new Map()), now = performance.now(); if (f) { if (now - W.get(f) < 5000) return; W.set(f, now); }
  gardenLiveLoad(true).then((d) => {
    const L = (d && d.host && d.host.people) || [], had = [..._gll.actors.values()].map(A => A.w + A.f); if (!f) _glhPeople(L);
    for (const p of L) if (had.includes(p.w + p.f) && (!f || p.f === f)) { _glhEvent({ k: 'join', again: true, ...p }); if (_ow.role === 'host') _owTellAll(p.f); }
  }).catch(() => {});
}
/* ---------- the garden as it is, for who just came in ---------- */
function _glhByTable() {
  const g = _gdG(), m = gardenModel(), names = [], idx = new Map(), rows = [];
  const add = (kind, x, y, fid) => { if (!fid) return; let i = idx.get(fid); if (i == null) { if (names.length >= 16) return; i = names.length; names.push(_glhByName(fid)); idx.set(fid, i); } rows.push([kind, x, y, i]); };
  for (const p of m.plants) { const r = g.plants[p.uid]; if (r && r.by) add('p', p.x, p.y, r.by); }
  for (const d of m.decor) { const r = g.decor[d.uid]; if (r && r.by) add(d.def.layer === 'ground' ? 'g' : 'd', d.x, d.y, r.by); }
  return { v: 2, n: names, r: rows };
}
function _glhSendSnap(fid) {
  const s = gardenSnapshot(); if (!s) return; if (!_glh.world) _glh.world = _glhWorldRows(s);
  const ac = _glhAmbientClock(); if (ac) s.ac = ac;
  _glhDiff();   // what has changed goes to everyone first: the line below counts it as told, and everyone else must not miss it
  _glhRemember(gardenModel());
  return _glhSend(fid, 'snap', { g: s, by: _glhByTable() }).then((r) => { if (r == null && typeof _glySendFailed === 'function') _glySendFailed(); if (r != null) _glhAfterWhole(fid); return r; });
}
function _glhAfterWhole(fid) { if (typeof gardenKiteSend === 'function') gardenKiteSend(fid); if (typeof gardenSoapSend === 'function') gardenSoapSend(fid); if (typeof gardenLeafBoatSend === 'function') gardenLeafBoatSend(fid); if (typeof gardenMarbleSend === 'function') gardenMarbleSend(fid); }
/**
 * Plants and decorations go as changes (gl:d). Everything else a snapshot says (the land, what is built, the design, how buildings are painted, rooms, the lake, wonders, weather, the season) has no change message: when any of it differs from
 * what everyone was last given, everyone gets those rows of it (p: their names), and an older app the whole garden (the server knows who takes parts: gl:me pt). It was the whole garden for everybody: at each piece of a sandcastle,
 * each row of soil hoed, each fish, and once a second while a house was being furnished. Looked at every few seconds and only sent on a real change, so it costs next to nothing. The draft in the designer is not in a snapshot: only what is saved.
 */
function _glhWorldRows(s) { const { v, at, ac, plants, decor, hearts, pf, dr, pw, ...rest } = s; void v; void at; void ac; void plants; void decor; void hearts; void pf; void dr; void pw; const out = {}; for (const k of Object.keys(rest)) { const j = JSON.stringify(rest[k]); if (j !== undefined) out[k] = j; } return out; }   // (pf: which way you face, not a change to the garden; dr, build phase 1: where carried things lie travels on its own, gl:dr: never the whole garden again)
const _GLH_WITH = Object.freeze([['areas', 'ls', 'lf', 'lc', 'lz', 'lr', 'fp'], ['tz', 'sr', 'ss']]);   // (one thing said in several rows: never one without the others. gardenSnapshotClean drops fp without lf, and the sun without its zone)
/* ---------- designing together (full co-op, 2.75) ----------
   A friend here draws paths, paints ground, moves fixed things and makes things in your garden as you do (Menu > Design). Their finished
   design comes as text in up to two pieces (gl:dz); every row is checked (gardenDesignClean) and it becomes your garden's design in use,
   with Undo for you. Nothing else of yours goes anywhere: it only ever changes the layout's paths, ground and fixed things. */
const _glhDz = new Map();
function _glhDesignIn(ev) {
  if (!ev || typeof ev.d !== 'string' || !Number.isInteger(ev.n) || !Number.isInteger(ev.of) || ev.n < 0 || ev.n >= ev.of || ev.of > 2) return;
  const A = _gll.actors.get(ev.w); if (!A) return;
  const key = A.f + '|' + String(ev.i || '').slice(0, 40); let P = _glhDz.get(key);
  if (!P) { if (_glhDz.size > 8) _glhDz.clear(); P = { parts: [], at: Date.now() }; _glhDz.set(key, P); }   // clock-ok: only to forget a half-arrived design
  P.parts[ev.n] = ev.d;
  if (P.parts.filter(x => typeof x === 'string').length < ev.of) return;
  _glhDz.delete(key);
  let raw = null; try { raw = JSON.parse(P.parts.join('')); } catch (e) { return; }
  const d = raw && raw.e === 1 ? gardenDesignEmpty() : gardenDesignClean(raw);
  if (!d) return;
  const g = _gdG(), was = JSON.stringify(g.dz || null);
  const z = g.dz && g.dz.lay && g.dz.lay[g.dz.cur] ? JSON.parse(JSON.stringify(g.dz)) : { cur: 'l1', lay: { l1: { n: 'My garden', d: gardenDesignEmpty() } } };
  if (!z.lay[z.cur]) z.lay[z.cur] = { n: 'My garden', d: gardenDesignEmpty() };
  z.lay[z.cur].d = d;
  if (GARDEN_WORLD.v >= 3) z.lay[z.cur].island = [GARDEN_WORLD.v, GARDEN_WORLD.lh];
  if (typeof gardenDesignOn === 'function' && gardenDesignOn() && typeof gardenDesignAbort === 'function') gardenDesignAbort();   // (you were designing too: yours waits, unsaved, and comes back when you open Design again)
  g.dz = z;
  gardenDesignShow(gardenDesignSaved(g));
  _gdSave();
  if (typeof _gd !== 'undefined') { _gd.rev++; _gd.memoKey = ''; }
  if (typeof gardenRepaintSoon === 'function') gardenRepaintSoon();
  _gdEmit('landshow', {});
  if (typeof _gscPublishSoon === 'function') _gscPublishSoon(3000);
  setTimeout(() => { try { _glhSnapAll(); } catch (e) { /* the next world check */ } }, 60);
  if (typeof gardenToast === 'function') gardenToast(`${A.n || 'Your friend'} changed the garden's paths and ground.`, { icon: 'paintbrush', timeout: 9000, action: { label: 'Undo', run: () => { const gg = _gdG(); gg.dz = JSON.parse(was); gardenDesignShow(gardenDesignSaved(gg)); _gdSave(); _gdEmit('landshow', {}); setTimeout(() => { try { _glhSnapAll(); } catch (e) { /* later */ } }, 60); } } });
}
function _glhSnapAll() {
  if (!_glh.on || !_glhAnyone()) return;
  const s = gardenSnapshot(); if (!s) return;
  const now = _glhWorldRows(s), was = _glh.world; _glh.world = now;
  if (!was) { for (const A of _gll.actors.values()) if (A.f) _glhSendSnap(A.f); return; }
  const p = [...new Set([...Object.keys(now), ...Object.keys(was)])].filter(k => now[k] !== was[k]);
  _glhDiff();   // (plants and decorations: their own changes, first)
  if (!p.length) return;
  for (const L of _GLH_WITH) if (p.some(k => L.includes(k))) for (const k of L) if (!p.includes(k)) p.push(k);
  const ac = _glhAmbientClock(); if (ac) s.ac = ac;
  _glhSend('all', 'snap', { g: s, by: _glhByTable(), p }).then((r) => { if (r == null || r.accepted === false) { if (typeof _glySendFailed === 'function') _glySendFailed(); if (r == null) return; } for (const f of r.whole || []) _glhAfterWhole(f); });
}
function _glhWorldCheck() {
  if (!_glh.on || !_glhAnyone() || !_glhLooking()) return;
  const t = Date.now(); if (t - (_glh.worldAt || 0) < 3000) return;   // clock-ok: spacing
  _glh.worldAt = t;
  _glhSnapAll();
}
function _glhRows(m) {
  const g = _gdG(), out = new Map();
  for (const p of m.plants) { const r = g.plants[p.uid]; out.set('p|' + p.x + '|' + p.y, { o: 'p', id: p.def.id, x: p.x, y: p.y, s: p.stage, v: p.variant, f: (p.thirsty ? 1 : 0) | (p.overgrown ? 2 : 0) | (p.ripe ? 4 : 0), by: r && r.by ? r.by : '' }); }
  for (const d of m.decor) { const r = g.decor[d.uid]; out.set((d.def.layer === 'ground' ? 'g|' : 'd|') + d.x + '|' + d.y, { o: 'd', id: d.def.id, x: d.x, y: d.y, r: d.r, v: d.v, by: r && r.by ? r.by : '' }); }
  return out;
}
function _glhRemember(m) { _glh.sent = _glhRows(m); }
function _glhDiffSoon(ms) { clearTimeout(_glh.diffT); if (!_glh.on || !_glhAnyone()) return; _glh.diffT = setTimeout(_glhDiff, ms == null ? 250 : ms); }
function _glhDiff() {
  if (!_glh.on || !_glhAnyone()) return;
  let m; try { m = gardenModel(); } catch (e) { return; }
  const now = _glhRows(m), ops = [];
  for (const [k, r] of now) {
    const was = _glh.sent.get(k);
    if (!was || was.id !== r.id || was.by !== r.by || r.o === 'p' && was.v !== r.v) { ops.push(r.o === 'p' ? { o: '+p', id: r.id, x: r.x, y: r.y, s: r.s, v: r.v, f: r.f, ...(r.by ? { by: _glhByName(r.by) } : {}) } : { o: '+d', id: r.id, x: r.x, y: r.y, r: r.r, v: r.v, ...(r.by ? { by: _glhByName(r.by) } : {}) }); continue; }
    if (r.o === 'p' && (was.s !== r.s || was.f !== r.f)) ops.push({ o: '~p', x: r.x, y: r.y, s: r.s, f: r.f });
    if (r.o === 'd' && (was.r !== r.r || was.v !== r.v)) ops.push({ o: '~d', id: r.id, x: r.x, y: r.y, r: r.r, v: r.v });
  }
  for (const [k, r] of _glh.sent) if (!now.has(k)) ops.push(r.o === 'p' ? { o: '-p', x: r.x, y: r.y } : { o: '-d', id: r.id, x: r.x, y: r.y });
  _glh.sent = now;
  if (!ops.length) return;
  // removals first: something moved within one frame leaves its old cell before it takes its new one
  ops.sort((a, b) => (a.o[0] === '-' ? 0 : 1) - (b.o[0] === '-' ? 0 : 1));
  for (let i = 0; i < ops.length; i += 24) _glhSend('all', 'd', { ops: ops.slice(i, i + 24) }).then((r) => { if (r == null && typeof _glySendFailed === 'function') _glySendFailed(); });
}
/* ---------- an intent ---------- */
function _glhKeyOf(f, i) { return String(f).slice(0, 8) + '.' + String(i).slice(0, 40) + '.0'; }   // (never ends in a word sync takes for a credential's name)
/** Level, May touch and share as the server read them for this very message (it reads the synced file fresh); the page's copy only if there is none. */
function _glhPermOf(ev) { return ev.lv ? { lv: ev.lv, touch: ev.touch === true, share: ev.share || 'keeper' } : _glhPerm(ev.f); }
function _glhCount(f, t) { const today = _gllToday(); let n = 0; for (const e of Object.values(_gdG().gl)) if (e && e.f === f && e.t === t && e.d === today) n++; return n; }
function _glhCell(ev, m) {
  const def = gardenPlant(ev.p);
  if (GL_ACTS[ev.t].on === 'decor') return { d: m.decor.find(q => q.x === ev.x && q.y === ev.y && q.def.id === ev.p) || null };
  if (def && GL_ACTS[ev.t].on !== 'decor') { const p = m.plants.find(q => q.x === ev.x && q.y === ev.y && q.def.id === ev.p); if (p) return { p }; }
  if (GL_ACTS[ev.t].on === 'any') return { d: m.decor.find(q => q.x === ev.x && q.y === ev.y && q.def.id === ev.p) || null };
  return {};
}
function _glhIntent(ev) {
  if (typeof gardenReady !== 'function' || !gardenReady() || !gardenEnsure()) { if (!ev.away) _glhSend(ev.f, 'res', { i: ev.i, w: ev.w, t: ev.t, ok: false, why: 'wait' }); return; }
  const g = _gdG(), key = _glhKeyOf(ev.f, ev.i);
  // the same id again: the same answer, nothing done twice
  if (g.gl[key]) { if (!ev.away) _glhSend('all', 'res', _glhResOf(ev, g.gl[key])); return; }
  // (the server checked level and tables; the page checks them again with the same table)
  if (!g.glc) _glhSnapshotTake();
  const lv = _glhPermOf(ev).lv;
  const no = ev.away && !glSameWorld(ev) ? 'world' : glMayDo(lv, ev.t) || glIntentOk(ev) || (_glhCount(ev.f, ev.t) >= (GL_CAPS[ev.t] || 0) ? 'cap' : '') || (ev.away && !GL_QUEUE.acts.includes(ev.t) ? 'kind' : '');
  const why = no || _glhApply(ev, key);
  if (why) {
    if (ev.away) _glhQueueNo(ev, key, why);
    else _glhSend(ev.f, 'res', { i: ev.i, w: ev.w, t: ev.t, ok: false, why: String(why).slice(0, 80) });
    return;
  }
  const e = g.gl[key];
  if (ev.away) { e.away = ev.away; g.gq['d' + ev.i + '0'] = { to: ev.f, why: 'did', i: ev.i, at: _gdNow() }; }   // (in the same save: the answer cannot be lost)
  _glhLine(key, e);
  _glhPrune();
  if (GL_ACTS[ev.t] && GL_ACTS[ev.t].carry) _gdSaveQuiet(); else _gdSave();   // (build phase 1: a thing picked up or set down is drawn as a sprite of its own: saved, no repaint of the garden)
  if (!ev.away) { const result = _glhResOf(ev, e); _glhSend('all', 'res', result); _gllToolFeedback(result, false); }
  if ((ev.t === 'land' || ev.t === 'build' || ev.t === 'gate' || ev.t === 'solve') && typeof gardenToast === 'function') gardenToast(_glhDiaryWhat(e, 1) + (e.wait ? (ev.t === 'solve' ? '. It is in Land, under discovered places, for you to set out.' : '. There was no room for it nearby: set it out from the land office.') : '!'), { icon: ev.t === 'land' ? 'trees' : ev.t === 'gate' ? 'key' : 'hammer', timeout: e.wait ? 12000 : 9000 });   // (full co-op: a friend's gift to the garden, said out loud)
  const A = _gll.actors.get(ev.w);
  if (A && !(GL_ACTS[ev.t] && GL_ACTS[ev.t].carry)) _gllPose(A, _GL_POSE[ev.t] || 'pick', 760);
  if (ev.x != null && _GL_EMOJI[ev.t]) _gllFloat(_gw.svg, ev.x, ev.y, _GL_EMOJI[ev.t], A ? A.n : '');
  _glhFlushPosts();
  _glh.unseen++;
  _glhHud();
  _glhDiffSoon(60);
  if (typeof _glgApplied === 'function') _glgApplied(ev);   // (a shared goal counts what was really applied)
}
/* ---------- what waited for you ---------- */
/** It could not be done: it is on record, so the same id can never be tried again, and what they spent goes back by the usual post, once. */
function _glhQueueNo(ev, key, why) {
  const g = _gdG();
  g.gl[key] = { f: ev.f, t: 'q-no', i: ev.i, d: _gllToday(), at: _gdNow(), why: String(why).slice(0, 40), noUndo: true };
  g.gq['b' + ev.i + '0'] = { to: ev.f, why: 'back', i: ev.i, at: _gdNow() };
  _glhPrune();
  _gdSave();
}
/**
 * You are back: what friends left for you goes through _glhIntent, in order: the same rules, the same level (read fresh by your server), the same ids, as if they had been here.
 * Only after the save does the server forget them, so a crash can only mean the same ids again, and those do nothing.
 */
function _glhQueueRun(d) {
  const list = d && Array.isArray(d.queue) ? d.queue : [];
  if (!_glh.on || !list.length || _glh.queueBusy || typeof gardenReady !== 'function' || !gardenReady() || !gardenEnsure()) return;
  _glh.queueBusy = true;
  const pass = Math.floor(_gdNow()), done = [];
  _glhSnapshotTake();   // (Put my garden back can undo this too)
  for (const q of list) {
    if (!_GL_ID_RE.test(String(q.i || ''))) continue;
    _glhIntent({ k: 'do', away: pass, wv: q.wv, lh: q.lh, f: q.f, i: q.i, t: q.t, p: q.p, x: q.x, y: q.y, ...(q.r != null ? { r: q.r } : {}), lv: q.lv || 'none', touch: q.touch === true, share: q.share || 'keeper' });
    done.push(q.f + '.' + q.i);
  }
  _glhFlushPosts(); _glhDiffSoon(60); _glhHud();
  // The durable diary already contains these applied changes. Keep a few
  // useful summaries in Recent while viewing home, without a popup schedule
  // that could run over a later activity or a different garden.
  if (typeof _gw !== 'undefined' && _gw.on && _gdOnPage() && !(typeof gardenVisitOn === 'function' && gardenVisitOn())) {
    for (const G of _glhDiaryGroups().filter(x => x.e.away === pass).slice(0, 3)) gardenMessage(_glhDiaryLine(G.e, G.keys.length), { ambient: true, source: 'return-diary:' + G.keys[0], icon: 'book-open' });
  }
  _gllApi('/api/garden-live/queued', { ids: done }).then(() => gardenLiveLoad(true)).then(_glhHud).catch(() => {}).finally(() => { _glh.queueBusy = false; });
}
function _glhResOf(ev, e) {
  return { i: ev.i, w: ev.w, t: e.t, ok: true, ...(e.wait ? { why: 'wait' } : {}), ...(e.p ? { p: e.p } : {}), ...(e.x != null ? { x: e.x, y: e.y } : {}), ...(e.tx != null ? { tx: e.tx, ty: e.ty } : {}), ...(e.gi ? { u: e.gi } : {}), ...(e.n ? { n: e.n } : {}), ...(e.t === 'harvest' && e.gold === true ? { gold: true } : {}), ...(e.bug ? { item: e.bug, u: ev.u } : {}), ...(e.dropU ? { u: e.dropU, k: e.k, item: e.item, to: e.to } : {}) };
}
/** A new line in the diary: the lines before it about the same record can no longer be undone, nor your own Undo steps on it, and Put my garden back knows what it did. */
function _glhLine(key, e) {
  if (!e.u) return;
  const g = _gdG();
  for (const [k, o] of Object.entries(g.gl)) if (k !== key && o && o.u === e.u && !o.undone && !o.over) o.over = key;
  if (e.mp) { _gdUndoDrop(e.mp, e.u); if (e.noUndo) g.glt[e.u] = '!'; else if (g.glt[e.u] !== '!') g.glt[e.u] = e.mp; }
}
/** Apply one intent. '' when done (the entry is written, with what Undo needs), else why not. */
function _glhApply(ev, key) {
  const g = _gdG(), m = gardenModel(), today = m.today, now = m.now, t = ev.t, f = ev.f;
  const act = GL_ACTS[t];
  const hit = act.on ? _glhCell(ev, m) : {};
  const rec = hit.p ? g.plants[hit.p.uid] : hit.d ? g.decor[hit.d.uid] : null;
  if (act.on && !rec) return 'gone';
  // Whose it is: a plant is its planter's, a decoration its owner's (`own`: given to the host, it is the host's); no name there, the host's.
  const owner = !rec ? '' : hit.p ? rec.by || '' : rec.own || rec.from || '', mine = !!rec && owner === f;   // (from: a friend's gift here, theirs to take back)
  // full co-op (2.75): a friend with Play together may do to anything here what you may, yours or another friend's; what is someone else's still goes home to them (a take posts it back)
  if (act.mine && !mine && !_glhPermOf(ev).touch) return 'not-yours';
  const mp = hit.p ? 'plants' : hit.d ? 'decor' : '';
  const entry = { f, t, i: ev.i, d: today, at: _gdNow(), p: ev.p, x: ev.x, y: ev.y, ...(mp ? { mp } : {}) };   // (m.now is the model's, up to a minute behind: this one sorts against the visit's start)
  const put = (mark, extra) => { g.gl[key] = Object.assign(entry, { mark }, extra || {}); return ''; };
  // (build phase 1, build-PLAN 2.1) what a friend does to the garden is an op, checked and applied by the SAME rules file as your own
  // (94-garden-build-0rules.js), so the two pages can never disagree about what is allowed. Their op costs this garden nothing.
  const W = gardenOpWorld(m), opDo = (op, extra) => { const why = gardenOpCheck(W, op, f); if (why) return why; const mark = _gdMark(gardenOpTouches(op, g, f)); gardenOpApply(g, op, f, W); return put(mark, extra); };
  switch (t) {
    case 'house': return typeof gardenHouseHostDo === 'function' ? gardenHouseHostDo(ev, put, g) : 'kind';   // your house: the same house rules as your own page (94-garden-house-6share.js)
    case 'p1': return typeof gardenP1HostIntent === 'function' ? gardenP1HostIntent(ev, put, g, m) : 'kind';   // (p1pockets) the odd thing found or hidden again, a shell for the museum, a catch in your tank (94-garden-p1pockets-1kit.js)
    case 'p3': return typeof gardenP3HostDo === 'function' ? gardenP3HostDo(ev, put, g) : 'kind';   // (p3folk: a friend signs a birthday card, digs at your tin)
    case 'plant': {
      const def = gardenPlant(ev.p); if (!def) return 'Unknown seed';
      const uid = _gdUid('p'), variants = (def.look.v || []).length || 1;
      return opDo({ o: 'plant', i: 'seed:' + def.id, x: ev.x, y: ev.y, u: uid, v: gardenHash(uid) % variants, gi: ev.i, at: now }, { u: uid, mp: 'plants' });
    }
    case 'place': {
      const def = gardenDecor(ev.p); if (!def) return 'Unknown decoration';
      // (build phase 1, friends are trusted: one shared economy) what a friend puts down is a gift to this garden, marked `from`; the garden's
      // ledger gains it (keyed by the friend's op id, once), so when anyone puts it away it goes into this garden's bag, never back by post
      const uid = _gdUid('d');
      return opDo({ o: 'put', i: 'decor:' + def.id, x: ev.x, y: ev.y, ...(ev.r != null ? { r: ev.r } : {}), u: uid, gi: ev.i, gift: 'gl.f.' + ev.i, at: now }, { u: uid, mp: 'decor', noUndo: true });
    }
    case 'water': {
      const p = hit.p;
      const op = { o: 'water', u: p.uid, at: now, day: today }, why = gardenOpCheck(W, op, f); if (why) return why;
      const mark = _gdMark([['plants', p.uid]]);
      gardenOpApply(g, op, f, W);   // (the rules file's watering: how thirsty it was, and when; a friend's own can, never this garden's)
      // the friend-garden rules: a little faster, once a plant a day, a few a day
      const boosted = Object.values(g.gl).filter(e => e && e.t === 'water' && e.d === today && e.b);
      const b = boosted.length < GSOC_BOOST.perDay && !boosted.some(e => e.u === p.uid) ? 1 : 0;
      if (b) rec.fb = (Number(rec.fb) || 0) + GSOC_BOOST.hours;
      return put(mark, { u: p.uid, b });
    }
    case 'weed': {
      const p = hit.p; if (p.stage < 3) return 'young';
      if (rec.pr && now - rec.pr < 20 * 3600000) return 'done';
      const mark = _gdMark([['plants', p.uid]]);
      rec.pr = now;
      return put(mark, { u: p.uid });
    }
    case 'harvest': {
      const p = hit.p; if (!p.def.yield) return 'looks'; if (!p.ripe) return 'not-ripe';
      const lk = 'h.' + today + '.' + p.uid + '.' + (p.hc || 0);
      const r = _gdHarvestOne(m, p, { visitor: true, by: ev.f });
      if (g.led[lk]) g.led[lk].x = 0;   // the host earns no XP for a friend's picking
      // a harvest of their own plant has been posted: it is theirs, there is no taking it back
      return put(r.mark, { u: p.uid, n: r.n, noUndo: !!mine, ...(r.gold ? { gold: true } : {}) });
    }
    case 'dig': {
      // (their own seed, dug up again soon after they planted it: taking back a mistake, so the seed goes back into their bag on the answer)
      const back = mine && rec.gi && now - (Number(rec.t) || 0) < 30 * 60000 ? rec.gi : '';
      return opDo({ o: 'dig', u: hit.p.uid, at: now }, { u: hit.p.uid, noUndo: !!mine, ...(back ? { gi: back } : {}) });
    }
    case 'feed': {
      const p = hit.p; if (p.def.special === 'heart') return 'heart';
      if (rec.f && _gdDayOf(rec.f) === today) return 'fed';
      if (p.stage >= 4 && !p.def.yield) return 'grown';
      const mark = _gdMark([['plants', p.uid]]);
      rec.f = now; rec.fb = (Number(rec.fb) || 0) + 12;
      return put(mark, { u: p.uid });
    }
    case 'turn': {
      const d = hit.d, def = d.def;
      if (!(ev.r !== 1 && def.rot) && !(def.v > 1)) return 'same';
      return opDo({ o: 'turn', u: d.uid, ...(ev.r === 1 || !def.rot ? { s: true } : {}), at: now }, { u: d.uid });
    }
    case 'move': {
      const it = hit.p || hit.d;
      return opDo({ o: 'move', u: it.uid, m: hit.p ? 'plants' : 'decor', x: ev.tx, y: ev.ty, at: now }, { u: it.uid, tx: ev.tx, ty: ev.ty });
    }
    case 'take': {
      const d = hit.d, op = { o: 'lift', u: d.uid, at: now }, why = gardenOpCheck(W, op, f); if (why) return why;
      // the friend who put it down takes it back (build-PLAN 1.3: anything put down can be picked up again): it goes back into their own
      // bag, not this garden's, so this garden's ledger forgets the gift it had gained (their page puts it back in their bag on the answer)
      const back = !rec.own && rec.from === f && rec.gi && _gbOwnLed(g, 'gl.f.' + rec.gi) ? 'gl.f.' + rec.gi : '';
      const mark = _gdMark([...gardenOpTouches(op, g, f), ...(back ? [['led', back]] : [])]);
      const gi = rec.own || back ? rec.gi : '';
      if (rec.own) _gdDecorBack(rec);
      if (back) delete g.led[back];                         // back in its owner's bag, whoever put it away: its own post too, so if the answer is lost it still comes back, once
      gardenOpApply(g, op, f, W);
      return put(mark, { u: d.uid, noUndo: !!rec.own || !!back, ...(gi ? { gi } : {}) });
    }
    case 'land': case 'build': case 'gate': case 'solve': case 'tunnel': return _glhLand(ev, put, m);   // (tunnel: the depth lane's ways underground, 94-garden-zz-8depth-7secret.js wraps _glhLand)
    case 'grab': case 'set': return typeof gardenDropIntent === 'function' ? gardenDropIntent(ev, put) : 'kind';   // (build phase 1: 94-garden-build-1do.js)
    case 'give': {
      if (!mine) return 'not-yours';
      const d = hit.d, lk = 'gl.d.' + ev.i, gi = rec.gi, mark = _gdMark([['decor', d.uid], ['led', lk]]);
      delete rec.own; delete rec.by; delete rec.gi;           // now it is the host's, for good: nothing here points back at their bag
      g.led[lk] = { d: today, k: 'gl', i: { ['decor:' + d.def.id]: 1 }, n: 0 };   // (a placed decoration comes off the bag's count)
      return put(mark, { u: d.uid, noUndo: true, ...(gi ? { gi } : {}) });
    }
    case 'drop': {
      const to = ev.to;
      if (to !== 0 && ![..._gll.actors.values()].some(A => A.w === to)) return 'who';
      const A = _gll.actors.get(ev.w), toF = to === 0 ? 'host' : (_gll.actors.get(to) || {}).f;
      const u = 'c' + ev.i;   // (the same parcel whichever tab or try made it)
      _glh.drops.set(u, { u, key, from: ev.f, fromW: ev.w, i: ev.i, to, toF, k: ev.k, item: ev.item, x: ev.x, y: ev.y });
      void A;
      if (to === 0) _glhParcelAdd(_glh.drops.get(u));
      return put([], { noUndo: true, dropU: u, k: ev.k, item: ev.item, to });
    }
    case 'pick': {
      const D = _glh.drops.get(ev.u);
      if (!D || D.toF !== f) return 'gone';
      if (Object.values(g.gl).filter(e => e && e.t === 'pick' && e.d === today).length >= GSOC_CAPS.recv.gift[0]) return 'cap';
      _glh.drops.delete(ev.u);
      if (D.key && g.gl[D.key]) g.gl[D.key].closed = 1;
      return put([], { noUndo: true, dropU: ev.u, k: D.k, item: D.item, to: ev.w });
    }
    case 'catch': {
      const B = _glh.bugs.get(ev.u);
      if (!B || B.caught.has(f)) return 'gone';
      B.caught.add(f);
      return put([], { noUndo: true, bug: B.p });
    }
    default: { const r = typeof gardenB2HostIntent === 'function' ? gardenB2HostIntent(ev, put, m, W) : 'kind'; return r === 'kind' && typeof gardenGrowHostIntent === 'function' ? gardenGrowHostIntent(ev, put, m, W) : r; }   // (build2) a gift to your museum (94-garden-build2-3museum.js); (Phase 5) a jar from one of your hives (94-garden-grow-9friends.js)
  }
}
function _gbOwnLed(g, k) { return !!g.led && Object.prototype.hasOwnProperty.call(g.led, k); }
/** A friend buys a piece of this garden's land, or builds one of its things (full co-op, 2.75). They paid with their own coins before asking (their page's ledger); here it costs
 *  you nothing and is yours for good, the same rows your own purchase writes (land:<id> / feat:<id> in the ledger, so the snapshot, the map, the gates and what you can walk on
 *  follow by themselves). A thing that stands is set out near where they stand. No Undo: their coins are spent. Your own coins and level are never touched. */
function _glhLand(ev, put, m) {
  if (ev.t === 'build' && /^sea-/.test(String(ev.p || '')) && typeof gardenSeaBuildFor === 'function') return gardenSeaBuildFor(ev, put, m);   // (Phase 4: a friend builds a mooring on an isle, 94-garden-zz-9sea-5isles.js)
  if (ev.t === 'gate') return _glhGate(ev, put, m);
  if (ev.t === 'solve') return _glhSolve(ev, put, m);
  const feat = ev.t === 'build', id = String(ev.p || '');
  if (feat) {
    const info = typeof gardenLandFeatureInfo === 'function' ? gardenLandFeatureInfo(id, m) : null;
    if (!info) return 'gone'; if (info.built) return 'have'; if (info.why) return 'not-yet'; if (info.spot) return 'spot';
  } else {
    const info = typeof gardenLandInfo === 'function' ? gardenLandInfo(id, m) : null;
    if (!info) return 'gone'; if (info.owned) return 'have'; if (!info.lvOk || !info.reach || !info.keyOk) return 'not-yet';
  }
  const g = _gdG(), lk = 'gl.l.' + ev.i, mark = _gdMark([['led', lk]]);
  g.led[lk] = { d: m.today, k: 'b', c: 0, x: 0, i: { [(feat ? 'feat:' : 'land:') + id]: 1 }, n: 1, by: ev.f };   // (k b: it counts as bought here; c 0: they paid)
  const def = feat ? gardenLandFeature(id) : gardenLandRow(id);
  if (!feat && def) _gdEmit('land', { id, x: def.x, y: def.y, w: def.w, h: def.h });
  gardenModel();   // (the land on screen, and what you can walk on, are the garden's from this moment)
  let out = true, placed = null;
  if (feat && GARDEN_WORLD.v >= 3 && typeof gardenFeatureSetNearby === 'function') {
    // whatever you own shows (the owner's rule): next to the friend who built it, else next to you, else by the garden's arrival point; only when none of them has room does it wait in the land office
    // (the nearest clear spot to the friend first, close and then a little wider, so it goes up where they can see it; only then by you, or the arrival point)
    const A = _gll.actors.get(ev.w), them = ev.x != null ? { x: ev.x, y: ev.y } : A && Number.isFinite(A.x) ? { x: Math.floor(A.x), y: Math.floor(A.y) } : null;
    const spots = [them && { ...them, r: 6 }, them && { ...them, r: 11 }, typeof _gw !== 'undefined' && Number.isFinite(_gw.px) ? { x: Math.floor(_gw.px), y: Math.floor(_gw.py), r: 8 } : null, GARDEN_WORLD.start ? { x: Math.floor(GARDEN_WORLD.start.x), y: Math.floor(GARDEN_WORLD.start.y), r: 12 } : null].filter(Boolean);
    out = false;
    for (const at of spots) { try { if (gardenFeatureSetNearby(id, at).ok && gardenFeatureIsSetOut(id)) { out = true; break; } } catch (e) { /* the next spot */ } }
    if (out) { const p = gardenFeatureRow(gardenLandFeature(id)); if (p && Number.isInteger(p.x) && Number.isInteger(p.y)) { placed = { tx: p.x + Math.floor((p.w || 1) / 2), ty: p.y + (p.h || 1) - 1 }; } }
  }
  setTimeout(() => { try { _glhSnapAll(); } catch (e) { /* the next world check */ } }, 60);   // everybody here sees the new land at once
  return put(mark, { noUndo: true, land: id, ...(feat ? { feat: 1 } : {}), ...(placed || {}), ...(out ? {} : { wait: 1 }) });
}
/** A friend opens one of your gates (full co-op, 2.75): with the find you hold, or one they bring themselves (r 1: friends are trusted). The same row your own opening writes, and its little prize is the garden's. */
function _glhGate(ev, put, m) {
  const gate = typeof gardenGateOf === 'function' ? gardenGateOf(String(ev.p || '')) : null, rule = gate && gardenGateRule(gate);
  if (!rule) return 'gone';
  if (gardenGateIsOpen(gate, m.areas)) return 'have';
  if (!gardenGateHas(rule.key) && ev.r !== 1) return 'not-yet';
  const g = _gdG(), lk = 'gt.' + gate.id, mark = _gdMark([['led', lk]]), P = GARDEN_GATE_PRIZE;
  if (!g.led[lk]) g.led[lk] = { d: m.today, k: 'gk', c: P.c, x: P.x, i: { ['gate:' + gate.id]: 1 }, n: 1, by: ev.f };
  gardenModel();
  if (typeof _glFx === 'function') { try { _glFx(gate.door.x + 0.5, gate.door.y + 0.5, 'sparkle', { lift: 20 }); _glSound('twinkle'); } catch (e) { /* only a flourish */ } }
  _gdEmit('landshow', {});
  return put(mark, { noUndo: true, land: gate.id, gate: 1 });
}
/** A friend solved one of your trail puzzles (full co-op, 2.75): it is solved in your garden, as if you had, and the place it leads to is set out next to them when there is room. */
function _glhSolve(ev, put, m) {
  const id = String(ev.p || ''); if (typeof gardenExploreIds !== 'function' || !gardenExploreIds().includes(id)) return 'gone';
  if (typeof gpGet === 'function' && gpGet('explore.' + id)) return 'have';
  const g = _gdG(), lk = 'gl.s.' + ev.i, mark = _gdMark([['led', lk]]);
  if (typeof gpSet === 'function') gpSet('explore.' + id, m.today);
  g.led[lk] = { d: m.today, k: 'gl', i: {}, n: 0, by: ev.f };
  let out = typeof gardenIslandDefaultSight === 'function' && gardenIslandDefaultSight(id);   // (a place the layout already holds stands where it is)
  if (!out && typeof gardenSightSetNearby === 'function' && typeof gardenSightIsSetOut === 'function' && !gardenSightIsSetOut(id)) {
    const A = _gll.actors.get(ev.w), them = ev.x != null ? { x: ev.x, y: ev.y } : A && Number.isFinite(A.x) ? { x: Math.floor(A.x), y: Math.floor(A.y) } : null;   // (next to them, else by you)
    for (const at of them ? [them, null] : [null]) { try { if (gardenSightSetNearby(id, at).ok && gardenSightIsSetOut(id)) { out = true; break; } } catch (e) { /* by you, then the land office */ } }
  }
  _gdEmit('landshow', {});
  setTimeout(() => { try { _glhSnapAll(); } catch (e) { /* the next world check */ } }, 60);
  return put(mark, { noUndo: true, land: id, solve: 1, ...(out ? {} : { wait: 1 }) });
}
function _glhPrune() {
  const g = _gdG(), ks = Object.keys(g.gl);
  if (ks.length <= 340) return;
  for (const k of ks.sort((a, b) => (g.gl[a].at || 0) - (g.gl[b].at || 0)).slice(0, ks.length - 300)) delete g.gl[k];
}
/* ---------- what 94-garden-1core.js asks: a harvest's share, and the queue ---------- */
function gardenLiveShareOf(f) { return _glhPerm(f).share || 'keeper'; }
function gardenLivePostsSoon() { clearTimeout(_glh.flushT); _glh.flushT = setTimeout(_glhFlushPosts, 100); }
/** What is queued goes out. A post waiting out your Undo stays; when it goes, that Undo step goes with it. */
function _glhFlushPosts() {
  if (_glh.posting) { _glh.flushAgain = true; return; }
  const g0 = _gdG(), t = _gdNow(), ids = Object.keys(g0.gq);
  if (!ids.length) return;
  const waiting = ids.map(id => (g0.gq[id] && g0.gq[id].hold) || 0).filter(h => h > t);
  if (waiting.length) { clearTimeout(_glh.flushT); _glh.flushT = setTimeout(_glhFlushPosts, Math.min(...waiting) - t + 50); }
  const due = ids.filter(id => !(g0.gq[id] && g0.gq[id].hold > t));
  if (!due.length) return;
  _glh.posting = true;
  (async () => {
    let changed = false, failed = false;
    for (const id of due.slice(0, 20)) {
      const g = _gdG(), p = g.gq[id];
      if (!p || !p.to) { delete g.gq[id]; changed = true; continue; }
      _gdUndoDrop('gq', id);
      try { await _gllApi('/api/garden-live/post', { to: p.to, id, why: p.why, ...(p.i ? { i: p.i } : {}), ...(p.d ? { d: p.d } : {}), ...(p.items ? { items: p.items } : {}) }); delete _gdG().gq[id]; changed = true; }
      catch (e) { if (e && e.status === 400) { delete _gdG().gq[id]; changed = true; } else failed = true; }
    }
    if (changed && typeof saveUI === 'function') saveUI();
    if (due.length > 20 || failed) { clearTimeout(_glh.flushT); _glh.flushT = setTimeout(_glhFlushPosts, failed ? 60000 : 200); }
  })().finally(() => { _glh.posting = false; if (_glh.flushAgain) { _glh.flushAgain = false; clearTimeout(_glh.flushT); _glh.flushT = setTimeout(_glhFlushPosts, 50); } });
}
/* ---------- Undo ---------- */
/** Why this line cannot be undone just now, or ''. Something that would come back needs its place free, and what it would change must still be there. */
function _glhUndoWhy(e) {
  const g = _gdG(), cur = e.u && e.mp ? g[e.mp][e.u] : null;
  if (!cur && ['plant', 'place', 'water', 'weed', 'move', 'feed', 'turn'].includes(e.t)) return 'That has already gone.';
  const m = gardenModel();
  for (const [k, id, old] of e.mark || []) {
    if ((k !== 'plants' && k !== 'decor') || !old) continue;
    const def = k === 'plants' ? gardenPlant(old.p) : gardenDecor(old.d);
    if (def && _gdPlaceOk(m, def, old.x, old.y, k === 'plants' ? 'plant' : 'decor', id, { back: true })) return 'Something else is there now.';
  }
  return '';
}
function gardenLiveUndo(key, o) {
  const g = _gdG(), e = g.gl[key], quiet = !!(o && o.quiet);
  if (!e || e.undone || e.noUndo || e.over) return false;
  const why = _glhUndoWhy(e);
  if (why) { if (!quiet && typeof toast === 'function') gardenToast(why, { icon: 'undo-2' }); return false; }
  // what they spent goes back to them, if it is still theirs: never twice, never for what was picked or given meanwhile
  const cur = e.u && e.mp ? g[e.mp][e.u] : null;
  const refund = !!cur && (e.t === 'feed' || (cur.gi === e.i && (e.t === 'plant' ? cur.by === e.f && !cur.hc : e.t === 'place' && cur.own === e.f)));
  // (nothing was there: a saved mark says null, one not yet saved says undefined)
  for (const [k, id, old] of (e.mark || []).slice().reverse()) { if (!g[k]) g[k] = {}; if (old === undefined || old === null) delete g[k][id]; else g[k][id] = old; }
  e.undone = _gdNow(); e.mark = [];
  if (refund) g.gq['b' + e.i + '0'] = { to: e.f, why: 'back', i: e.i, at: _gdNow() };
  for (const x of Object.values(g.gl)) if (x && x.over === key) delete x.over;   // the line before this one is the newest again
  _gd.rev++; _gd.memoKey = '';
  if (!quiet) { _gdSave(); _glhFlushPosts(); _glhDiffSoon(60); _glhHud(); if (typeof toast === 'function') gardenToast('Undone', { icon: 'undo-2' }); }
  return true;
}
/** The copy Put my garden back goes back to, in the state (it is the same on every device). Someone arriving again never makes a new one: only when it has done its work, or is over a day old with nothing newer than it. */
function _glhSnapshotTake() {
  const g = _gdG(), c = g.glc;
  if (c && c.at) {
    const young = _gdNow() - c.at < 86400000, newer = Object.values(g.gl).some(e => e && (e.at || 0) >= c.at && !e.undone);
    if (young || newer) return;
  }
  g.glc = { at: _gdNow(), plants: JSON.parse(JSON.stringify(g.plants)), decor: JSON.parse(JSON.stringify(g.decor)) };
  g.glt = {};
  if (typeof saveUI === 'function') saveUI();
}
/** Everything visitors did since the copy, newest first; then anything they touched is as it was in the copy, even if its line has left the diary. What you did yourself stays, and what has been handed back, given or posted stays gone. */
function gardenLivePutBack() {
  const g = _gdG(), snap = g.glc && g.glc.at ? g.glc : null, today = _gllToday();
  // (no copy: only today's, never a month of friends' plants with no question)
  const list = Object.entries(g.gl).filter(([, e]) => e && (snap ? (e.at || 0) >= snap.at : e.d === today)).sort((a, b) => (b[1].at || 0) - (a[1].at || 0));
  let n = 0;
  for (const [k] of list) if (gardenLiveUndo(k, { quiet: true })) n++;
  if (snap) for (const [uid, mp] of Object.entries(g.glt)) {
    if (mp !== 'plants' && mp !== 'decor') continue;
    const was = snap[mp] && snap[mp][uid], cur = g[mp][uid];
    if (was) {
      if (JSON.stringify(was) === JSON.stringify(cur || null)) continue;
      const def = mp === 'plants' ? gardenPlant(was.p) : gardenDecor(was.d);
      if (def && !_gdPlaceOk(gardenModel(), def, was.x, was.y, mp === 'plants' ? 'plant' : 'decor', uid, { back: true })) { g[mp][uid] = JSON.parse(JSON.stringify(was)); _gd.rev++; _gd.memoKey = ''; n++; }
    } else if (cur && cur.gi && (mp === 'plants' ? cur.by && !cur.hc : cur.own)) {
      // theirs, new since the copy, and its line is gone: it goes back to them
      const to = mp === 'plants' ? cur.by : cur.own;
      g.gq['b' + cur.gi + '0'] = { to, why: 'back', i: cur.gi, at: _gdNow() };
      delete g[mp][uid]; _gd.rev++; _gd.memoKey = ''; n++;
    }
  }
  g.glc = null; g.glt = {};
  if (_glhAnyone()) _glhSnapshotTake();
  _gdSave(); _glhFlushPosts(); _glhDiffSoon(60); _glhHud();
  if (typeof toast === 'function') gardenToast(n ? (snap ? `Your garden is back as it was (${n} undone)` : `Today's changes are undone (${n}). Older ones stay: there is no copy from before them.`) : 'Nothing to put back', { icon: 'undo-2', kind: n ? 'ok' : '' });
  return n;
}
/* ---------- parcels and bugs ---------- */
function _glhParcelAdd(D) {
  if (typeof gardenWorldAdd !== 'function') return;
  D.sprite = gardenWorldAdd({
    id: 'gll-p-' + D.u, svg: _GLL_PARCEL_SVG,
    x: (D.x || 10) + 0.5, y: (D.y || 9) + 0.9, still: true, hit: 0.7, cursor: 'hand', label: 'A parcel',
    onClick() { _glhPick(D); },
  });
}
function _glhPick(D) {
  if (!_glh.drops.has(D.u) || D.to !== 0) return;
  const g = _gdG(), key = 'gl.g.' + D.u;
  _glh.drops.delete(D.u);
  if (D.key && g.gl[D.key]) g.gl[D.key].closed = 1;
  if (D.sprite) D.sprite.remove();
  if (!g.led[key] && gsocGiftOk(D.k, D.item)) {
    g.led[key] = { d: _gllToday(), k: 'gl', i: { [D.k + ':' + D.item]: 1 }, n: 0 };
    if (D.k === 'decor' && !g.disc[D.item]) g.disc[D.item] = _gllToday();
    if ((D.k === 'fish' || D.k === 'bug') && typeof gardenCatchReceived === 'function') gardenCatchReceived(D.k, D.item);
    _gdSave();
  }
  _glhSend('all', 'res', { w: 0, t: 'pick', ok: true, u: D.u, k: D.k, item: D.item, to: 0 });
  if (typeof gameCheer === 'function') gameCheer(null, { text: '🎁', tone: 'gold' });
}
function _glhResendDrops(fid) { for (const D of _glh.drops.values()) _glhSend(fid, 'res', { w: D.fromW, t: 'drop', ok: true, u: D.u, k: D.k, item: D.item, to: D.to, x: D.x, y: D.y }); }
/** Parcels from before this page was opened: their picker is gone, so they go back to who left them. */
function _glhOldDrops() {
  const g = _gdG(); let changed = false;
  for (const [k, e] of Object.entries(g.gl)) {
    if (!e || e.t !== 'drop' || e.closed || _glh.drops.has(e.dropU)) continue;
    e.closed = 1; changed = true;
    if (e.i) g.gq['b' + e.i + '0'] = { to: e.f, why: 'back', i: e.i, at: _gdNow() };
  }
  if (changed) { if (typeof saveUI === 'function') saveUI(); setTimeout(_glhFlushPosts, 500); }
}
/** A parcel nobody picked up goes back to who left it. */
function _glhReturnDrops(w) {
  const g = _gdG();
  for (const D of [..._glh.drops.values()]) {
    if (w != null && D.fromW !== w && D.to !== w) continue;
    _glh.drops.delete(D.u);
    if (D.sprite) D.sprite.remove();
    if (D.key && g.gl[D.key]) g.gl[D.key].closed = 1;
    if (D.from) g.gq['b' + D.i + '0'] = { to: D.from, why: 'back', i: D.i, at: _gdNow() };
    _glhSend('all', 'res', { w: D.fromW, t: 'dropend', ok: true, u: D.u });
  }
  _glhFlushPosts();
}
/** Now and then, with two or more here, a bug everyone can see and each can catch once. */
function _glhBugsMaybe() {
  clearTimeout(_glh.bugT);
  if (!_glh.on || _gll.actors.size < 1) return;
  _glh.bugT = setTimeout(() => {
    _glhBugsMaybe();
    if (document.hidden || typeof GARDEN_BUGS === 'undefined') return;
    const m = gardenModel(), pool = GARDEN_BUGS.filter(b => !b.needs && (b.rarity === 'common' || b.rarity === 'uncommon') && b.lv <= m.level.level && b.seasons.includes(m.season));
    if (!pool.length) return;
    const def = pool[Math.floor(Math.random() * pool.length)], u = 'b' + _gllNewId(), x = 4 + Math.floor(Math.random() * 12), y = 5 + Math.floor(Math.random() * 5);
    _glh.bugs.set(u, { u, p: def.id, x, y, caught: new Set() });
    _glhSend('all', 'res', { w: 0, t: 'bug', ok: true, u, p: def.id, x, y });
    setTimeout(() => { _glh.bugs.delete(u); _glhSend('all', 'res', { w: 0, t: 'bugend', ok: true, u }); }, 45000);
  }, 90000);
}
/* ---------- the tip: "Planted by Sam" ---------- */
function _glhHoverBind() {
  const box = _gw.box; if (!box || _glh.hoverBound === box) return;
  _glh.hoverBound = box;
  box.addEventListener('pointermove', (ev) => {
    if (_gll.role !== 'host') return;
    const visual = typeof gardenWorldVisualPick === 'function' ? gardenWorldVisualPick(ev) : null;
    const n = visual && visual.node ? visual.node.closest('.gd-it[data-uid]') : ev.target && ev.target.closest ? ev.target.closest('.gd-it[data-uid]') : null;
    if (!n) { _gllTip(box, '', ev); return; }
    const g = _gdG(), uid = n.getAttribute('data-uid'), plant = n.classList.contains('gd-plant'), r = plant ? g.plants[uid] : g.decor[uid];
    _gllTip(box, r && r.by ? _gllByLine(plant ? 'p' : 'd', _glhByName(r.by)) : '', ev);
  }, { passive: true });
  box.addEventListener('pointerleave', (ev) => _gllTip(box, '', ev));
}
/* ---------- your gate: who is here, what they may do, what happened ---------- */
/** A high five with a friend here, whoever is visiting whom. */
function gardenLiveHigh5(A) {
  if (_gll.role === 'visit') return _glvHigh5(A);
  gardenWalkToPoint({ x: A.x - 0.7, y: A.y + 0.1 }, () => { if (typeof gartEmoteRun === 'function') gartEmoteRun('clap', { quiet: true }); _gllEmote(A, 'clap'); if (window.Vale3D && Vale3D.high5) Vale3D.high5('me', A.w); _glhSend('all', 'em', { c: 'do', e: 'high5', to: A.w }); });
}
function _glhPersonMenu(A) {
  const f = A.f;
  openPopover(gardenFriendAnchor(A), (el, close) => {
    el.classList.add('gsv-pop', 'gll-menu');
    el.appendChild(_gsvEl('b', null, A.n));
    { const carries = typeof gardenGearRow === 'function' ? gardenGearRow(A.g) : null; if (carries) el.appendChild(carries); }
    const r = _gsvEl('div', 'gll-menu-row');
    r.appendChild(_gsvBtn('Wave', { icon: 'hand', kind: 'btn-ghost', run: () => { close(); if (typeof gartEmoteRun === 'function') gartEmoteRun('wave', { quiet: true }); _glhSend('all', 'em', { c: 'em', e: 'wave', to: A.w }); } }));
    r.appendChild(_gsvBtn('High five', { icon: 'hand', kind: 'btn-ghost', run: () => { close(); gardenLiveHigh5(A); } }));
    r.appendChild(_gsvBtn(gardenHandsWith(0, A.w) ? 'Let go' : 'Hold hands', { icon: 'heart', kind: 'btn-ghost', tip: 'Walk about hand in hand', run: () => { close(); gardenHandsTake(A); } }));
    r.appendChild(_gsvBtn('Trade', { icon: 'repeat', kind: 'btn-ghost', tip: 'Swap things from your bags, face to face', run: () => { close(); gardenLiveTradeOpen(A); } }));
    r.appendChild(_gsvBtn('Send home', { icon: 'log-out', kind: 'btn-ghost', tip: 'Ends their visit and turns their permission off', run: () => { close(); _gllApi('/api/garden-live/home', { id: f }).then(() => gardenLiveLoad(true)).then(_glhHud).catch(() => {}); } }));
    if (typeof gardenGameFriendButtons === 'function') for (const b of gardenGameFriendButtons(A, close)) r.appendChild(b);   // (folk3: a race or hide and seek with them)
    el.appendChild(r);
  }, { align: 'center' });
}
function _glhDiary() {
  const g = _gdG();
  return Object.entries(g.gl).filter(([, e]) => e && e.t && e.t !== 'catch' && e.t !== 'q-no').sort((a, b) => (b[1].at || 0) - (a[1].at || 0)).slice(0, 60);
}
/** The diary's lines: what one friend left for you, of one kind, is one line ("While you were away, Sam planted 3 carrots"), with one Undo for all of it. */
function _glhDiaryGroups() {
  const out = [];
  for (const [k, e] of _glhDiary()) {
    const G = out[out.length - 1];
    if (G && e.away && G.e.away === e.away && G.e.f === e.f && G.e.t === e.t && G.e.p === e.p) G.keys.push(k); else out.push({ e, keys: [k] });
  }
  return out;
}
function _glhMany(name) { return /y$/.test(name) ? name.slice(0, -1) + 'ies' : /s$/.test(name) ? name : name + 's'; }
function _glhDiaryLine(e, n) {
  const line = _glhDiaryWhat(e, n || 1);
  return e.away ? 'While you were away, ' + line : line;
}
function _glhDiaryWhat(e, n) {
  const who = _glhByName(e.f), p = e.p ? gardenPlant(e.p) : null, d = e.p ? gardenDecor(e.p) : null, what = (p || d) ? (p || d).name.toLowerCase().replace(/^the /, '') : 'something';
  const some = n > 1 ? n + ' ' + _glhMany(what) : _gscA(what);
  if (typeof gardenB2DiaryWhat === 'function') { const own = gardenB2DiaryWhat(e, n, who); if (own) return own; }   // (build2) "Sam gave your museum a perch"
  if (typeof gardenP1DiaryWhat === 'function') { const own = gardenP1DiaryWhat(e, n, who); if (own) return own; }   // (p1pockets) "Sam found today's odd thing"
  if (typeof gardenGrowDiaryWhat === 'function') { const own = gardenGrowDiaryWhat(e, n, who); if (own) return own; }   // (Phase 5) "Sam took a jar of clover honey from your hive"
  switch (e.t) {
    case 'plant': return `${who} planted ${some}`;
    case 'place': return `${who} placed ${some}`;
    case 'water': return n > 1 ? `${who} watered ${n} of your ${_glhMany(what)}` : `${who} watered your ${what}`;
    case 'feed': return `${who} fed your ${what}`;
    case 'turn': return `${who} turned the ${what}`;
    case 'gate': { const gate = typeof gardenGateOf === 'function' ? gardenGateOf(e.p) : null, rule = gate && gardenGateRule(gate); return `${who} opened ${rule && rule.name ? rule.name.replace(/^The /, 'the ') : 'a gate'}`; }
    case 'weed': return `${who} tidied your ${what}`;
    case 'harvest': return `${who} picked the ${what}`;
    case 'dig': return `${who} dug up the ${what}`;
    case 'move': return `${who} moved the ${what}`;
    case 'take': return e.gi ? `${who} took back the ${what}` : `${who} took your ${what}`;
    case 'give': return `${who} gave you the ${what}`;
    case 'drop': return `${who} left a parcel`;
    case 'grab': return `${who} picked something up`;
    case 'set': return `${who} set something down`;
    case 'pick': return `${who} picked up a parcel`;
    case 'land': { const r = typeof gardenLandRow === 'function' ? gardenLandRow(e.land || e.p) : null; return `${who} bought ${r ? r.name : 'a piece of land'} for your garden`; }
    case 'build': { const r = typeof gardenLandFeature === 'function' ? gardenLandFeature(e.land || e.p) : null; return `${who} built ${r ? _gscA(r.name.toLowerCase().replace(/^the /, '')) : 'something'} in your garden`; }
    case 'solve': { const sg = typeof gardenLandSight === 'function' ? gardenLandSight(e.land || e.p) : null; return `${who} solved the trail puzzle to ${sg ? String(sg.name).replace(/^The /, 'the ') : 'a hidden place'} in your garden`; }
    case 'gate': { const gt = typeof gardenGateOf === 'function' ? gardenGateOf(e.land || e.p) : null, z = gt && gardenZone(gt.n); return `${who} opened the way into ${z ? String(z.name).replace(/^The /, 'the ') : 'a new part'} of your garden`; }
    case 'trade': return e.f2 ? `${who} and ${_glhByName(e.f2)} traded` : `${who} traded with you`;
    case 'house': return typeof gardenHouseDiary === 'function' ? gardenHouseDiary(e, who, n) : `${who} helped in your house`;

    case 'p3': return e.u === 'sign' ? `${who} signed a birthday card` : e.u === 'tin' ? `${who} found your tin` : `${who} was here`;   // (p3folk)
    default: return `${who} was here`;
  }
}
function _glhHud() {
  if (!_glh.on || typeof _gw === 'undefined' || !_gw.box || !_gw.box.isConnected) return;
  const box = _gw.box;
  let hud = box.querySelector(':scope > .gll-gate');
  if (!hud) { hud = document.createElement('div'); hud.className = 'gll-gate'; box.appendChild(hud); }
  hud.textContent = '';
  const v = _gll.view || {}, people = [..._gll.actors.values()], knocks = (v.host && v.host.knocks) || [], asks = ((v.host && v.host.asks) || []).filter(id => !knocks.includes(id));
  const b = _gsvBtn('', { icon: v.open === false ? 'lock' : 'fence', cls: 'gll-gate-b' + (knocks.length || asks.length ? ' is-knock' : ''), kind: 'btn-secondary', tip: 'Your gate: who may come in and what happened', aria: 'Your gate', pressed: !!_glh.panel, run: () => { _glh.panel = !_glh.panel; _glhHud(); } });
  const unseen = Object.values((_gdG() || {}).gl || {}).filter(e => e && (e.at || 0) > _glh.seenAt && e.t !== 'catch' && e.t !== 'q-no').length;
  if (people.length) b.appendChild(_gsvEl('span', 'gll-count', String(people.length)));
  if (unseen || knocks.length || asks.length) b.appendChild(_gsvEl('i', 'gll-dot'));
  hud.appendChild(b);
  if (typeof gardenContestHostBtn === 'function') gardenContestHostBtn(hud);
  for (const A of people.slice(0, 7)) { const p = _gsvEl('span', 'gll-person', A.n.slice(0, 1).toUpperCase()); p.title = A.n; if (A.offAt) p.style.opacity = '.45'; hud.appendChild(p); }
  // someone at the gate (only a friend you sent home, or one a group made): one tap lets them in to play together
  for (const id of knocks.slice(0, 3)) {
    const k = _gsvEl('div', 'gll-knock');
    k.appendChild(_gsvEl('span', null, `${_gscFirst(id)} is at your gate`));
    for (const lv of ['play']) k.appendChild(_gsvBtn('Let them in', { kind: 'btn-ghost', run: () => { _gllApi('/api/garden-live/perm', { id, lv, touch: true }).then(() => gardenLiveLoad(true)).then(_glhHud).catch(() => {}); } }));
    hud.appendChild(k);
  }
  // someone here, or away, asking to do more: one tap says yes
  for (const id of asks.slice(0, 3)) {
    const k = _gsvEl('div', 'gll-knock');
    k.appendChild(_gsvEl('span', null, `${_gscFirst(id)} asks to do more`));
    for (const lv of ['play']) k.appendChild(_gsvBtn('Play together', { kind: 'btn-ghost', run: () => { _gllApi('/api/garden-live/perm', { id, lv, touch: true }).then(() => gardenLiveLoad(true)).then(_glhHud).catch(() => {}); } }));
    hud.appendChild(k);
  }
  let panel = box.querySelector(':scope > .gll-panel');
  if (!_glh.panel) { if (panel) panel.remove(); return; }
  if (!panel) { panel = document.createElement('aside'); panel.className = 'gll-panel'; box.appendChild(panel); }
  _glhPanel(panel, v);
}
function _glhPanel(el, v) {
  const keepY = el.scrollTop;
  el.textContent = '';
  el.appendChild(_gsvBtn('', { icon: 'x', cls: 'gll-panel-x', kind: 'btn-ghost', aria: 'Close', run: () => { _glh.panel = false; _glhHud(); } }));
  el.appendChild(_gsvEl('h3', 'gd-h3', 'Your gate'));
  const row = _gsvEl('div', 'gll-switch');
  const sw = (label, on, fn) => { const b = _gsvEl('button', 'gll-seg' + (on ? ' is-on' : ''), label); b.type = 'button'; b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.onclick = fn; return b; };
  const prefs = (o) => _gllApi('/api/garden-live/prefs', o).then(() => gardenLiveLoad(true)).then(_glhHud).catch((e) => gardenToast(e.message, { kind: 'err' }));
  row.append(sw('Open', v.open !== false, () => prefs({ open: true })), sw('Closed', v.open === false, () => prefs({ open: false })));
  el.appendChild(row);
  const note = v.host && v.host.note;
  if (note) { const msg = { 'old-mine': 'Friends on another network can only play here after a quick update: Settings > Your connection to friends > Update.', 'old-theirs': 'Friends on another network can only play here once the relay you share is updated.', norelay: 'Friends on another network need a relay to play here: Settings > Your connection to friends. On the same network they can play now.', unreachable: 'Your connection to friends cannot be reached just now.', refused: 'Your connection to friends does not let you host rooms now: its owner may have taken your access back.', rest: `There was a lot of coming and going, so the relay lets no friends in${v.host.restUntil > Date.now() ? ` until about ${_calTime(new Date(v.host.restUntil))}` : ' for a little while'}. They walk in by themselves after that. You can visit them meanwhile.` /* clock-ok: a time to read */ }[note]; if (msg) el.appendChild(_gsvEl('p', 'muted gsv-small gll-panel-note', msg)); }
  if (v.budget && v.budget.mode === 'over') el.appendChild(_gsvEl('p', 'muted gsv-small gll-panel-note', 'That is all the live play through your connection to friends for today. It keeps your sync safe. Friends on your network can still play.'));
  el.appendChild(_gsvEl('h4', 'gll-h', 'Who may come in'));
  el.appendChild(_gsvEl('p', 'muted gsv-small gll-panel-note', 'Friends play here just as you do: plant, pick, build, buy land and trade, and it all goes into this garden. They only ever see the garden, never your tasks, calendar, mail or money.'));
  const list = _gsvEl('div', 'gll-friends');
  const setP = (id, o) => _gllApi('/api/garden-live/perm', { id, ...o }).then(() => gardenLiveLoad(true)).then(_glhHud).catch((e) => gardenToast(e.message, { kind: 'err' }));
  for (const f of _gscFriendList().slice(0, 60)) {
    const p = _glhPerm(f.id);
    const r = _gsvEl('div', 'gll-friend');
    const top = _gsvEl('div', 'gll-friend-t'); top.appendChild(_gsvEl('b', null, gardenSocialName(f)));
    const here = [..._gll.actors.values()].find(A => A.f === f.id);
    if (here) { top.appendChild(_gsvEl('span', 'gll-here', 'here now')); top.appendChild(_gsvBtn('Send home', { kind: 'btn-ghost', icon: 'log-out', run: () => _gllApi('/api/garden-live/home', { id: f.id }).then(() => gardenLiveLoad(true)).then(_glhHud).catch(() => {}) })); }
    r.appendChild(top);
    const seg = _gsvEl('div', 'gll-switch');
    const levels = p.lv === 'look' || p.lv === 'help' ? [p.lv, 'play', 'none'] : ['play', 'none'];   // (full co-op: playing together or sent home; a group-made friend may still be on Look)
    for (const lv of levels) seg.appendChild(sw(GL_LEVEL_NAMES[lv], p.lv === lv, () => setP(f.id, { lv, touch: lv === 'play' })));
    r.appendChild(seg);
    if (p.lv === 'help' || p.lv === 'play') {
      const opt = _gsvEl('div', 'gll-friend-o');
      const s = document.createElement('select'); s.className = 'input gll-select'; s.setAttribute('aria-label', 'Sharing the harvest'); for (const k of GL_SHARES) { const o = document.createElement('option'); o.value = k; o.textContent = GL_SHARE_NAMES[k]; if (p.share === k) o.selected = true; s.appendChild(o); } s.onchange = () => setP(f.id, { share: s.value });
      opt.appendChild(s);
      r.appendChild(opt);
    }
    list.appendChild(r);
  }
  if (!list.children.length) list.appendChild(_gsvEl('p', 'muted gsv-small', 'Add a friend first.'));
  el.appendChild(list);
  { const c = document.createElement('label'); c.className = 'gll-check'; const i = document.createElement('input'); i.type = 'checkbox'; i.checked = !!v.groupLook; i.onchange = () => prefs({ groupLook: i.checked }); c.append(i, _gsvEl('span', null, 'People in my groups may look')); el.appendChild(c); }
  { const c = document.createElement('label'); c.className = 'gll-check'; const i = document.createElement('input'); i.type = 'checkbox'; i.checked = v.queueOn !== false; i.onchange = () => prefs({ queue: i.checked }); c.append(i, _gsvEl('span', null, 'Friends can leave things for when I am back')); el.appendChild(c); }
  if (typeof gardenLiveGoalsOn === 'function') { const c = document.createElement('label'); c.className = 'gll-check'; const i = document.createElement('input'); i.type = 'checkbox'; i.checked = gardenLiveGoalsOn(); i.onchange = () => gardenLiveGoalsSet(i.checked); c.append(i, _gsvEl('span', null, 'Suggest shared goals while friends are here')); el.appendChild(c); }
  el.appendChild(_gsvEl('h4', 'gll-h', 'What happened here'));
  const diary = _gsvEl('ul', 'gll-diary');
  for (const { e, keys } of _glhDiaryGroups()) {
    const li = _gsvEl('li', e.undone ? 'is-undone' : ((e.at || 0) > _glh.seenAt ? 'is-new' : ''));
    const em = _gsvEl('span', 'gll-diary-e', _GL_EMOJI[e.t] || '🌿'); li.appendChild(em);
    const tx = _gsvEl('span', 'gll-diary-t'); tx.appendChild(_gsvEl('span', null, _glhDiaryLine(e, keys.length))); tx.appendChild(_gsvEl('span', 'muted gsv-small', _gsvAgo(e.at))); li.appendChild(tx);
    if (!e.undone && !e.noUndo && !e.over && e.mark && e.mark.length) li.appendChild(_gsvBtn('Undo', { kind: 'btn-ghost', icon: 'undo-2', run: () => { for (const k of keys.slice(0, -1)) gardenLiveUndo(k, { quiet: true }); gardenLiveUndo(keys[keys.length - 1]); } }));
    diary.appendChild(li);
  }
  if (!diary.children.length) diary.appendChild(_gsvEl('li', 'muted gsv-small', 'Nothing yet. When friends play here, it shows up here, and you can undo any of it.'));
  el.appendChild(diary);
  el.appendChild(_gsvBtn('Put my garden back', { icon: 'rotate-ccw', kind: 'btn-secondary', tip: 'Undoes what visitors did since the first of them came in. What you did yourself stays.', run: () => gardenLivePutBack() }));
  // reading it: what is new is seen
  _glh.seenAt = _gdNow(); try { localStorage.setItem(_GLH_SEEN_KEY, String(_glh.seenAt)); } catch (e) { /* this page only */ }
  el.scrollTop = keepY;
}
/** One bounded presentation packet per visitor. The canonical action is
 * complete; nearest-cell selection only limits what that screen animates. */
function _glhBulkFeedback(detail) {
  const rows = [], harvest = detail.kind === 'harvest', kind = harvest ? 'harvest' : 'water';
  for (const cell of detail.cells) {
    if (!Array.isArray(cell) || !Number.isInteger(cell[0]) || !Number.isInteger(cell[1]) || cell[0] < 0 || cell[0] >= GARDEN_WORLD.cols || cell[1] < 0 || cell[1] >= GARDEN_WORLD.rows) continue;
    const def = harvest && gardenPlant(cell[3]); if (harvest && !def) continue;
    rows.push({ x: cell[0], y: cell[1], fp: Math.max(1, Math.min(4, Math.round(Number(cell[2]) || def && def.fp || 1))), id: def && def.id, gold: harvest && cell[4] === true });
  }
  if (!rows.length) return;
  const operation = _gllNewId(), sent = new Set();
  for (const A of _gll.actors.values()) {
    if (!A.f || sent.has(A.f)) continue; sent.add(A.f);
    const chosen = [], x = Number(A.x) || 0, y = Number(A.y) || 0;
    for (const row of rows) {
      const dx = row.x + row.fp / 2 - x, dy = row.y + row.fp - y, distance = dx * dx + dy * dy * 2.25;
      let at = chosen.length; while (at > 0 && distance < chosen[at - 1].distance) at--;
      if (at >= _GLL_TOOL_CELLS) continue;
      chosen.splice(at, 0, { row, distance }); if (chosen.length > _GLL_TOOL_CELLS) chosen.pop();
    }
    const anchor = chosen[0].row;
    _glhSend(A.f, 'res', { i: operation, w: 0, t: kind, ok: true, ...(anchor.id ? { p: anchor.id } : {}), x: anchor.x, y: anchor.y, ...(anchor.gold ? { gold: true } : {}), cells: chosen.map(({ row }) => [row.x, row.y, row.fp, row.gold ? 1 : 0]) });
  }
}
/* your own garden actions, for who is here: the can tips, the plant appears */
document.addEventListener('opendash:garden', (ev) => {
  if (!_glh.on || !_glhAnyone()) return;
  const d = ev && ev.detail;
  // land, something built, a find: everyone here sees it now, not when they next come (after the action has finished saving)
  if (d && (d.kind === 'land' || d.kind === 'landshow')) { setTimeout(() => { if (_glh.on) _glhSnapAll(); }, 0); return; }
  if (d && d.what && d.x != null) { gardenLiveFx('use', d.what === 'wish' ? 'wish' : 'collect', { x: Math.floor(d.x), y: Math.floor(d.y) }); return; }   // (a wish in the well, the honey: they see you do it)
  if (d && (d.kind === 'harvest' || d.kind === 'water') && Array.isArray(d.cells)) { _glhBulkFeedback(d); return; }
  if (!d || d.x == null) return;
  const t = { water: 'water', plant: 'plant', harvest: 'harvest', prune: 'weed', feed: 'feed', move: 'move', dig: 'dig', take: 'take', decor: 'place' }[d.kind]; if (!t) return;
  const p = d.id || (d.uid && _gdG().plants[d.uid] || {}).p;
  _glhSend('all', 'res', { i: _gllNewId(), w: 0, t, ok: true, x: Math.floor(d.x), y: Math.floor(d.y), ...(p ? { p } : {}), ...(t === 'harvest' && d.gold === true ? { gold: true } : {}), ...(Number.isFinite(d.tx) && Number.isFinite(d.ty) ? { tx: Math.floor(d.tx), ty: Math.floor(d.ty) } : {}) });
});

/* 2.28: the same for the host: the server tells everyone who is here as soon as your look changes (it hears it with the next "here") */
(function _glhLookWatch() {
  if (typeof document === 'undefined') return;
  let t = 0;
  const soon = () => { clearTimeout(t); t = setTimeout(() => { try { if (_glh.on && _glhAnyone()) _gllApi('/api/garden-live/here', _glhHereBody(true)).catch(() => {}); } catch (e) { /* the next beat has it */ } }, 1500); };
  document.addEventListener('opendash:profile', soon); document.addEventListener('opendash:pet', soon);
  document.addEventListener('opendash:garden', (ev) => { const k = ev && ev.detail && ev.detail.name; if (k === 'buy' || k === 'gear' || k === 'tool') soon(); });   // (a new rod: they see it now; build2: the tool in your hand)
})();
