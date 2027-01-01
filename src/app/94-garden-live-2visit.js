/* ============================================================
   PLAYING TOGETHER, a visitor's side (docs/dev/GARDEN_TOGETHER.md). A visit is the same world as your own garden (94-garden-visit-0world.js): this file is what is live about it.
   On a friend's garden this knocks at their gate. If they let you in, you are in their garden as it is now: everyone walks in your world as sprites, and what your level allows you
   ask for. You ask; their computer decides. When it says no, or nobody answers, you are in the saved copy, with a plain note in the tag.

     gardenLiveVisitEnter(fid) / gardenLiveVisitLeave()     the page came and went
     gardenLiveOverlay(fid, data)                           the garden as it is NOW instead of the saved copy, while you are there
     _glvWalked(pt)                                         you walked (gardenLiveWalked sends it here): they see where you are going
     _glvIntent(t, f, debit)                                ask for something: it shows at once with a pending look (gardenVisitModel), and goes if it is refused
   ============================================================ */
const _glv = { fid: '', state: '', why: '', lv: 'none', w: null, road: null, touch: false, mode: 'normal', snap: null, beatT: 0, goAt: 0, goT: 0, lastGo: 0, goX: 0, goY: 0, watch: null, pending: new Map(), follow: null, followGo: false, parcels: new Map(), bugs: new Map(), sprites: new Map(), told: new Set(), doQ: [], doT: 0, doAt: 0, selfName: '', ver: 0 };
function _glvLive() { return _glv.state === 'live'; }
/** Still in their garden: live, or the connection has dropped and is being mended. The world stays theirs meanwhile (what is taken, built, said): it never turns into your own for a moment. */
function _glvHere() { return _glv.state === 'live' || _glv.held === true; }
/** Nothing said now gets there: it waits. */
function _glvOff() { return _glv.state !== 'live' || _glv.why === 'resume' || _glvStreamDown(); }
/** This page and its own server do not hear each other just now (it was started again, the computer slept). */
function _glvStreamDown() { return typeof _liveES !== 'undefined' && !!_liveES && _liveES.readyState !== 1; }
/** Their page has not got you in it just now (it is loading again, or the net is slow), for longer than a moment: nothing on your screen says live. */
let _glvDeafAt = 0;
/** This page's own stream of news is down: nothing they do reaches this screen. */
function _glvDeaf() { if (typeof _liveES === 'undefined' || typeof EventSource === 'undefined') return false; if (_liveES && _liveES.readyState === 1) { _glvDeafAt = 0; return false; } if (!_glvDeafAt) _glvDeafAt = Date.now(); return Date.now() - _glvDeafAt > 2500; }   // clock-ok: how long
function _glvUnseen() { return _glv.state === 'live' && (_glv.why === 'resume' || _glvDeaf() || !!_glv.unseenAt && Date.now() - _glv.unseenAt > 2500); }   // clock-ok: how long
function _glvAmbientClock(ac) { const session = [_glv.fid, _glv.boot, _glv.gen].join('|'), traveller = typeof gardenTravellerReceiveClock === 'function' && gardenTravellerReceiveClock(ac, _glv.fid, session); return !!traveller; }
function _glvAmbientClear() { if (typeof gardenTravellerClearClock === 'function') gardenTravellerClearClock(); }
function _glvSend(k, body) { return _gllPipe('/api/garden-live/send', { k, body, f: _glv.fid, gen: _glv.gen, boot: _glv.boot }); }
function _glvLookSig(l) { return JSON.stringify([l.a || null, l.g || null, l.pet || null]); }
function _glvLook() { const l = gardenLiveLook(); l.pt = 1;   /* (this page takes parts of a garden: _glvPartIn) */ if (typeof _gw !== 'undefined' && _gw.on) { l.x = Math.round(_gw.px * 10) / 10; l.y = Math.round(_gw.py * 10) / 10; if (typeof gartMoveWhole === 'function') Object.assign(l, gartMoveWhole()); } return l; }   // (move360: and the way you face and walk, h and gt)
function gardenLiveVisitEnter(fid) {
  if (_glv.fid === fid && _gll.role === 'visit') return;
  _glvClear();
  _gll.role = 'visit'; _glv.fid = fid; _glv.state = 'knocking';
  _gllApi('/api/garden-live/here', { role: 'visit', on: true, ...glWorldFields(), v: GL_V, f: fid, look: { ...gardenLiveLook(), pt: 1 } }).then(_glvTake).catch(() => { _glv.state = 'look'; _glv.why = 'quiet'; _glvHud(); });
  clearInterval(_glv.beatT);
  _glv.beatAt = Date.now();   // clock-ok: spacing
  _glv.beatT = setInterval(_glvBeat, 30000);
  gardenLiveLoad(true).then(() => { if (typeof _gdvTouch === 'function') _gdvTouch(); }).catch(() => {});
}
/** I am still here. Also from the fish's clock (94-garden-live-8sync.js), which a hidden tab does not slow. */
function _glvBeat() {
  if (!_glv.fid) return;
  const fid = _glv.fid;
  _glv.beatAt = Date.now();   // clock-ok: spacing
  _gllApi('/api/garden-live/here', { role: 'visit', on: true, ...glWorldFields(), v: GL_V, f: fid, look: _glvLook(), hidden: typeof document !== 'undefined' && !!document.hidden }).then(_glvTake).catch(() => {});
}
// A page going away says so: unless it comes straight back (a reload), the visit is over soon.
if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') window.addEventListener('pagehide', () => { if (!_glv.fid) return; try { fetch('/api/garden-live/here', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ role: 'visit', on: 'gone', f: _glv.fid }) }); } catch (e) { /* the server sees the silence */ } });
function gardenLiveVisitLeave() {
  if (_gll.role !== 'visit') return;
  if (typeof gardenLivePhoto === 'function') gardenLivePhoto(null);
  const fid = _glv.fid;
  _glvClear();
  _gll.role = '';
  if (fid) _gllApi('/api/garden-live/here', { role: 'visit', on: false, f: fid }).catch(() => {});
}
function _glvPeopleOut() {
  if (typeof _gllPhotoReset === 'function') _gllPhotoReset();
  for (const S of _glv.sprites.values()) S.remove();
  _glv.sprites.clear();
  for (const A of _gll.actors.values()) if (typeof _gllPetDrop === 'function') _gllPetDrop(A);
  if (typeof _gllRoamClear === 'function') _gllRoamClear();
  _gll.actors.clear();
  if (typeof _grmChipCheck === 'function') _grmChipCheck();
  for (const P of _glv.parcels.values()) if (P.sprite) P.sprite.remove();
  for (const B of _glv.bugs.values()) if (B.sprite) B.sprite.remove();
  _glv.parcels.clear(); _glv.bugs.clear();
  if (typeof _glcGuestClear === 'function') _glcGuestClear();
  if (typeof gardenContestGuestClear === 'function') gardenContestGuestClear();
  if (typeof _glgGuestClear === 'function') _glgGuestClear();
  if (_glv.watch) { _glv.watch.remove(); _glv.watch = null; }
}
function _glvClear() {
  if (typeof gardenKiteGuestClear === 'function') gardenKiteGuestClear();
  if (typeof gardenSoapGuestClear === 'function') gardenSoapGuestClear();
  if (typeof gardenLeafBoatGuestClear === 'function') gardenLeafBoatGuestClear();
  if (typeof gardenMarbleGuestClear === 'function') gardenMarbleGuestClear();
  _glvAmbientClear();
  clearInterval(_glv.beatT); clearTimeout(_glv.goT); clearTimeout(_glv.doT); clearTimeout(_glv.kwT);
  _glvPeopleOut();
  _gll.by.clear();
  Object.assign(_glv, { fid: '', state: '', why: '', lv: 'none', w: null, road: null, snap: null, follow: null, unseenAt: 0, hadSeen: false, ver: 0, boot: '', gen: null, here: false, held: false, offAt: 0, againAt: 0, resumeAt: 0, lookSig: '', selfName: '', doT: 0, homeBack: false });
  _glv.pending.clear(); _glv.doQ.length = 0; _glv.told.clear(); _glvGuessLook();
  _gllTip(null, '');
}
/** The page of the garden you are in is a new one (it was loaded again): it knows you by sight and nothing else. So every part that began with a word of greeting says it again;
 *  nothing here is cleared, the answer replaces what is old (what is built in the towns looks after itself: 94-garden-found-1state.js compares sums). (Without it the host told this friend no talk, no sound, no moment and no goose until the friend's own page was loaded again.) */
function _glvGreetAgain() {
  const on = (f) => { try { f(); } catch (e) { console.error('[garden-live] greeting', e); } };
  on(() => { if (typeof _tah !== 'undefined' && _tah.role === 'guest') { _tah.on = false; _tah.hiAt = -1e9; _tah.hiN = 0; } });
  on(() => { if (typeof _ow !== 'undefined' && _ow.role === 'guest') _owAgain(); });
  on(() => { if (typeof _gco !== 'undefined') { _gco.on = false; _gco.hiAt = 0; _gco.tries = 0; } });
  on(() => { if (typeof _cv !== 'undefined') _cv.hiFor = ''; });
  on(() => { if (typeof _us !== 'undefined') _us.sentOpt = ''; });
}
/** Where I stand and what I am doing, said whole: to a page that is new, or one that missed some of it. gone: how long (ms) nothing got through. */
function _glvTellMe(gone) {
  try { if (typeof _gad !== 'undefined') _gad.sig = ''; if (typeof _gly !== 'undefined') _gly.atAt = 0; if (typeof _ptw !== 'undefined' && _ptw.pets) for (const P of _ptw.pets) if (P.lf) P.lf.force = true; _gllLastSay(_gll.last, (b) => _glvSend('fx', b));
    if (typeof _gw === 'undefined' || !_gw.on) { _glv.owe = 1; return; }   /* (after a reload the visit is live before the garden stands: said as soon as it does, _owTick) */ _glv.owe = 0; if (typeof _gsea !== 'undefined' && _gsea.me) return; if (!gardenFloorOn() && _gw.px < GARDEN_ROOM_X) coSet('at.' + _glv.w, Date.now() % 1e6, { v: _gw.px.toFixed(1) + ',' + _gw.py.toFixed(1), ttl: 5 });   /* clock-ok: only unique. (far from where they last saw me: I am there, I do not slide there) */ _glvGoSend(_gw.px, _gw.py);
  } catch (e) { console.error('[garden-live] again', e); }
}
/** The connection is back: what was said meanwhile is lost for both, so everything is asked for and told again. Nothing on the screen is cleared for it. */
function _glvBack(gone) { _glv.againAt = gone > 5000 ? Date.now() : 0; /* clock-ok: for a moment */ _glvGreetAgain(); _glvTellMe(gone); }
function _glvTake(d) {
  const v = d && d.visit;
  if (v && v.f !== _glv.fid) return;
  if (v && v.boot !== _glv.boot) { _glvAmbientClear(); _glv.boot = v.boot; _glv.ver = 0; }   // (this server restarted: its count started again)
  if (!v || v.f !== _glv.fid || (v.ver || 0) < (_glv.ver || 0)) return;   // (an answer that left before the latest event)
  _glv.ver = v.ver || 0;
  const was = _glv.state, wasWhy = _glv.why, wasGen = _glv.gen, unseen = _glv.state === 'live' && _glv.seen === false;
  _glv.state = v.state; _glv.why = v.why; _glv.next = Number(v.next) || 0; _glv.lv = v.lv; _glv.w = v.w; _glv.road = v.road; _glv.touch = v.touch; _glv.seen = v.seen !== false; if (_glv.state !== 'live') { _glv.unseenAt = 0; _glv.hadSeen = false; } else if (_glv.seen) { _glv.unseenAt = 0; _glv.hadSeen = true; } else if (!_glv.unseenAt) _glv.unseenAt = _glv.hadSeen ? Date.now() : 1;   /* (never seen by them yet: said at once; a short gap later on is not worth a word) */ _glv.mode = v.mode || 'normal'; _glv.gen = v.gen;
  if (wasGen != null && wasGen !== _glv.gen) _glvAmbientClear();
  if ((was === 'live' && _glv.state !== 'live' || wasWhy !== 'resume' && _glv.why === 'resume' || wasGen != null && wasGen !== _glv.gen) && typeof _gllPhotoReset === 'function') _gllPhotoReset();
  if (_glv.state === 'live' && _glv.why === 'resume') { if (wasWhy !== 'resume') _glv.resumeAt = Date.now(); } else _glv.resumeAt = 0;   // clock-ok: a brief drop is not worth a word
  // A dropped connection takes nobody away: everyone stays where they are, the garden stays as it is, until it is back or it really is over (a plain note says so).
  // (and the knock that follows by itself is still the same break: it used to empty the garden for the moment before they let you in again)
  const hold = _glv.here && _glv.state !== 'live' && (_glv.why === 'lost' || _glv.held && _glv.state === 'knocking' && !_glv.why); _glv.held = hold; if (_glvOff() && _glv.here && !_glv.offAt) _glv.offAt = Date.now();   // clock-ok: how long nothing got through
  const back = _glv.offAt && !_glvOff() ? Date.now() - _glv.offAt : 0; if (!_glvOff()) _glv.offAt = 0;   // clock-ok: as above
  if (_glv.here && _glv.state !== 'live' && !hold) { _glv.here = false; if (typeof _gltLost === 'function') _gltLost(); _glvPeopleOut(); _glv.snap = null; _gll.by.clear(); _glv.pending.clear(); _glv.doQ.length = 0; if (typeof _gsvPaint === 'function') _gsvPaint(); }
  if (_glv.state === 'live') _glv.here = true;
  if (was !== 'live' && _glv.state === 'live') { _glv.lookSig = _glvLookSig(_glvLook()); _glvResend(); _glvWatchStart(); if (!_glv.snap) { _glvSend('me', _glvLook()); _glvTellMe(0); } if (typeof _gltResume === 'function') _gltResume(); }   // (this page may be new to a visit the server already has: tell me who is here, and the garden as it is)
  else if (was === 'live' && _glv.state === 'live' && wasWhy === 'resume' && !_glv.why) { _glvResend(); if (typeof _gltResume === 'function') _gltResume(); }   // (back: what I asked for and never heard about, with the same ids)
  if (wasGen != null && wasGen !== _glv.gen && _glv.state === 'live') _glvRosterAgain();
  if (back) _glvBack(back); else if (unseen && _glv.state === 'live' && _glv.seen) { _glvGreetAgain(); _glvTellMe(0); }
  _glvSayWhy(was, wasWhy);
  if (_glv.state === 'knocking') _glvKnockWatch();
  _glvHud();
}
/** (coop2) While knocking, ask this computer's server how it is going every few seconds. Its "you are in" comes by the page's live stream,
 *  and a page that has just loaded (a reload in the middle of a visit) or whose stream was still connecting missed it: it stood at the gate,
 *  showing the saved copy, for up to half a minute (the next heartbeat) while the friend already saw them in their garden. */
function _glvKnockWatch() { clearTimeout(_glv.kwT); _glv.kwT = setTimeout(() => { _glv.kwT = 0; if (_glv.fid && _gll.role === 'visit' && _glv.state === 'knocking') _glvBeat(); }, 2500); }
/** Being sent home, or let back in, said out loud on the visitor's screen (a grey dot and a vanished friend told a novice nothing: critic, 21 Nov). */
function _glvSayWhy(was, wasWhy) {
  if (typeof gardenToast !== 'function') return;
  let first = 'Your friend'; try { first = typeof _gdvFirst === 'function' && _gdvFirst() || first; } catch (e) { /* the plain word */ }
  if (_glv.why === 'home') _glv.homeBack = true;
  if (was === 'live' && _glv.state !== 'live' && _glv.why === 'home') gardenToast(`${first} sent you home for now. You can still look round their garden. Tap Knock to ask to come back in.`, { icon: 'log-out', timeout: 12000 });
  else if (was !== 'live' && _glv.state === 'live' && _glv.homeBack) { _glv.homeBack = false; gardenToast(`${first} let you back in. You are playing together again.`, { icon: 'door-open', timeout: 6000 }); }
}
/** A new session (their app restarted): whoever it does not name again within a few seconds has gone. Everyone else never left the screen. */
function _glvRosterAgain() {
  for (const A of _gll.actors.values()) A.stale = true;
  setTimeout(() => { for (const [w, A] of [..._gll.actors]) if (A.stale && _glvLive()) _glvActorGone(w); }, 7000);
}
/** What you asked for before and never heard back about: the same id, so it can only happen once. (What waits for them went by the mailbox: its answer comes by post.) */
function _glvResend() {
  if (typeof gardenReady !== 'function' || !gardenReady()) return;
  const g = _gdG();
  for (const [k, e] of Object.entries(g.led)) {
    if (!k.startsWith('gl.o.') || !e || e.ok || e.q || e.to !== _glv.fid || !e.t) continue;
    const i = k.slice(5);
    const P = _glv.pending.get(i);
    if (P) { if (!P.sent) continue; P.resend = true; P.wait = 0; P.sent = false; _glvSendDo({ i, t: P.t, ...P.f }); continue; }   // (asked on this very page: all of it is still known, not only what the record keeps)
    const f = { p: e.p, x: e.x, y: e.y, ...(e.k2 ? { k: e.k2, item: e.item, to: e.to2 } : {}), ...(e.r != null ? { r: e.r } : {}) };
    _glv.pending.set(i, { t: e.t, debit: true, resend: true, f, wait: 0, tries: 0, sent: false });
    _glvSendDo({ i, t: e.t, ...f });
  }
}
/** The garden as it is now, not the saved copy, while you are there. */
function gardenLiveOverlay(fid, data) {
  if (_gll.role !== 'visit' || fid !== _glv.fid || !_glv.snap || !data) return data;
  return Object.assign({}, data, { garden: Object.assign({ got: 0, hearts: 0 }, data.garden || {}, { snap: _glv.snap, at: Date.now() }) });   // clock-ok: it is live (and they may have let you in without sharing a saved copy)
}
/* ---------- you, walking ---------- */
/** You walked: they see where you are going. (The route is your own: your feet know this garden as well as theirs do.) */
function _glvWalked(pt) {
  if (!_glv.followGo) { _glv.follow = null; if (typeof gardenHandsSelf === 'function') gardenHandsSelf(); }
  if (!_glvLive()) return;
  _glv.lastGo = Date.now(); _glv.goX = pt.x; _glv.goY = pt.y;   // clock-ok: spacing messages
  _glvGoSend(pt.x, pt.y);
}
function _glvGoSend(x, y) {
  const gap = gardenRtcFast(_glv.fid) ? GL_WALK_GAP.fast : _glv.mode === 'thin' ? GL_WALK_GAP.thin : GL_WALK_GAP.normal, t = Date.now();   // clock-ok: spacing messages
  clearTimeout(_glv.goT);
  const go = () => { _glv.goAt = Date.now(); const tell = typeof gartMoveTell === 'function' ? gartMoveTell() : {}; _glv.goH = tell.h; _glv.keyGo = tell.kw === 1; gardenFloorSaid(); trkSaid(tell); const n = tell.t != null ? 100 : 10; /* (a stop as exactly as the steps before it: no shuffle at the end) */ _glvSend('go', { x: Math.round(x * n) / n, y: Math.round(y * n) / n, ...tell }); };  // clock-ok: spacing messages
  if (t - _glv.goAt >= gap || (_gw.moving ? _glv.goSoon : _glv.keyGo && !(_gw.path && _gw.path.length))) go(); else   /* (a stop after steps by the keys, and a turn, do not wait for the next place in the row) */ _glv.goT = setTimeout(go, gap - (t - _glv.goAt));
}
/** Keys and holding have no destination: where you are is sent as you go (GL_KEY_WALK), and once more when you stop. Nothing while you stand still. */
function _glvWatchStart() {
  if (_glv.watch || typeof gardenWorldAdd !== 'function') return;
  _glv.watch = gardenWorldAdd({
    id: 'glv-watch', svg: '', x: 0, y: 0, still: true,
    update() {
      if (!_glvLive() || (_gw.path && _gw.path.length && !gardenFloorOn())) return;
      const G = gardenRtcFast(_glv.fid) ? GL_KEY_WALK.fast : GL_KEY_WALK.slow, t = Date.now(), far = gardenFloorFar(Math.hypot(_gw.px - _glv.goX, _gw.py - _glv.goY));   // clock-ok: spacing messages
      trkMine(); _glv.goSoon = _gw.moving && t - _glv.lastGo >= G.soon && trkOff() > G.off; if (_ride.on && t - _glv.lastGo < 1000) return;   /* (the seat says where I am) */ if (_glv.goSoon) { _glvWalked({ x: _gw.px, y: _gw.py }); return; }   // (they have me somewhere else by now: I have turned, or got going)
      // (after steps of a walk by the keys the stop is always said, however near: until it is, their copy of you walks on)
      if (_gw.moving ? (t - _glv.lastGo >= G.step && far >= G.far) : (_trk.still > 1 && (far >= 0.15 || _glv.keyGo))) _glvWalked({ x: _gw.px, y: _gw.py });
      // (n-move) stood still, turned (pressing against a wall, a turn finishing after you stopped): they see the way you now face
      else if (!_gw.moving && t - _glv.lastGo >= G.turn && !(typeof gartActBusy === 'function' && gartActBusy()) && !(_gw.fishing && _gw.fishing.state !== 'idle') && typeof gartMoveTell === 'function' && _glv.goH != null && gartMoveTell().h !== _glv.goH) _glvWalked({ x: _gw.px, y: _gw.py });
    },
  });
}
/** Sit on a seat: at its foot for your feet, on it for everyone who sees you. Two can. */
function _glvSit(d) {
  const def = d.def, seat = (_glv.w || 0) % 2 ? -0.28 : 0.28, stand = { x: d.x + (def.w || 1) / 2, y: d.y + (def.h || 1) + 0.3 };
  gardenWalkToPoint(stand, () => {
    if (typeof gartEmoteRun === 'function') gartEmoteRun('sit', { quiet: true });
    if (_glvLive()) _glvSend('em', { c: 'em', e: 'sit', x: Math.round((d.x + (def.w || 1) / 2 + seat) * 10) / 10, y: Math.round((d.y + (def.h || 1) * 0.72) * 10) / 10 });
  }, { radius: 1.5 });
}
/* ---------- asking ---------- */
/** What leaves your bag first: one record, a live intent's or one that waits for them (`extra`: q). The sender always pays first; a refusal hands it back. */
function _glvDebit(i, t, f, debit, extra) {
  const g = _gdG();
  // (build phase 1, pay on confirm: build-PLAN 4.2) what it costs is HELD while the host decides (hi, hc: it is out of your bag, so it cannot
  // be spent twice) and only PAID when the host says yes (_glvSettled turns it into i, c); a refusal deletes the record, so nothing is ever paid
  // for something that did not happen
  const ex = Object.assign({}, extra || {}), hc = Number(ex.c) || 0; delete ex.c;
  g.led['gl.o.' + i] = { d: _gllToday(), k: 'gl', ...(debit ? { hi: { [debit]: -1 } } : {}), ...(hc ? { hc } : {}), n: 0, to: _glv.fid, t, p: f.p, x: f.x, y: f.y, ...(f.k ? { k2: f.k, item: f.item, to2: f.to } : {}), ...(f.r != null ? { r: f.r } : {}), ...ex };
  _gscSaveGarden();
}
/** An intent, with an id. `debit`: what leaves your bag now. Sent no faster than the rate allows: a drag across a row is a row of messages. */
function _glvIntent(t, f, debit, extra) {
  if (!_glvLive()) return '';
  const i = _gllNewId();
  if (debit || extra) _glvDebit(i, t, f, debit, extra);   // (extra: {c: -coins}, what buying a friend's land or building there costs you: full co-op, 2.75)
  _glv.pending.set(i, { t, debit: !!(debit || extra), f, wait: 0, tries: 0, sent: false });
  if (typeof gartPlayerAct === 'function' && !(GL_ACTS[t] && GL_ACTS[t].carry)) gartPlayerAct(_GL_POSE[t] || 'pick', 760);
  _glvSendDo({ i, t, ...f });
  if (typeof _gdvTouch === 'function' && !(GL_ACTS[t] && GL_ACTS[t].carry)) _gdvTouch();
  return i;
}
/* ---------- a guess always ends ----------
   What you do in a friend's garden shows at once: a guess, until their page has spoken. None may outlive that, or your picture stays wrong for the
   rest of the visit. Two rules, for every deed of every kind:
   1. a deed with no answer is asked again under its own id (it can only happen once), and given up in the end: then their garden is shown as it is.
      Only time with a working line counts. (What you carry has its own, shorter wait: 94-garden-build-1do.js.)
   2. a picture of a deed beyond the plants and decorations (hoed soil, mown grass) is a gardenGuess: shown while the deed waits, gone when it is
      refused; after a yes it stays only until their garden next speaks of that part, or GL_GUESS.yesMs when nothing changed for them. What arrives
      within lateMs of the yes may have been written before the deed: the picture stays that long, or it would go and come back. */
const GL_GUESS = Object.freeze({ again: Object.freeze([4000, 6000, 10000]), endMs: 10000, carryMs: 10000, yesMs: 5000, lateMs: 2500 });
const _glvG = { list: [], at: 0 };
/** i: the deed's id (_gdvDo gives it). part: the row of the garden that will say the same ('gw'). Look at .on. */
function gardenGuess(i, part) { const P = i ? _glv.pending.get(i) : null, G = { i, P, part, on: !!P, src: null, at: 0 }; if (P) _glvG.list.push(G); return G; }
function _glvGuessLook() {
  if (!_glvG.list.length) return;
  const now = performance.now(); let ended = false;
  _glvG.list = _glvG.list.filter((G) => {
    if (_glv.pending.get(G.i) === G.P) return true;
    const src = (_glv.snap || {})[G.part];
    if (G.P.yes && !G.at) { G.at = now; G.src = src; return true; }
    if (G.P.yes && now - G.at < (G.src === src ? GL_GUESS.yesMs : GL_GUESS.lateMs)) return true;
    G.on = false; ended = true; return false;
  });
  if (ended && typeof _gdvTouch === 'function') _gdvTouch();
}
/** Four times a second (_glyTick). */
function _glvPendTick(now) {
  const dt = Math.max(0, Math.min(1000, now - (_glvG.at || now))); _glvG.at = now;
  if (_glv.pending.size && _glvLive() && !_glvOff()) for (const [i, P] of [..._glv.pending]) {
    if (!P.sent) continue;
    P.wait = (P.wait || 0) + dt; const n = P.tries || 0, carry = !!(GL_ACTS[P.t] && GL_ACTS[P.t].carry);
    if (P.wait < (carry ? GL_GUESS.carryMs : GL_GUESS.again[n] || GL_GUESS.endMs)) continue;
    if (!carry && n < GL_GUESS.again.length) { P.tries = n + 1; P.wait = 0; P.sent = false; _glvSendDo({ i, t: P.t, ...P.f }); continue; }
    _glv.pending.delete(i);   // (what it cost stays held on record: _glvResend asks again when the line has been away, and a week gives it back)
    if (typeof gardenPlayNote === 'function') gardenPlayNote('noanswer', { t: P.t }, 5);
    if (!carry) { _gdvTouch(); gardenLiveFx('sync', 'sum'); }
  }
  _glvGuessLook();
}
function _glvSendDo(body) { _glv.doQ.push(body); _glvDoPump(); }
function _glvDoPump() {
  if (_glv.doT || !_glv.doQ.length) return;
  const wait = Math.max(0, _glv.doAt + 180 - Date.now());   // clock-ok: spacing messages
  _glv.doT = setTimeout(() => { _glv.doT = 0; const b = _glv.doQ.shift(); if (b) { _glv.doAt = Date.now(); const P = _glv.pending.get(b.i); if (P) P.sent = true; _glvSend('do', b); } _glvDoPump(); }, wait);   // clock-ok: spacing messages
}
/** It happened: your spending stands, and what you planted is on record, so a crop posted for it can be taken. The same whichever road it took. */
function _glvSettled(i, led, t) {
  const g = _gdG();
  led.ok = 1; led.x = t === 'plant' ? 2 : t === 'place' ? 1 : 0;
  if (led.hi) { led.i = led.hi; delete led.hi; }   // (paid now, once: the host has said yes)
  if (led.hc) { led.c = led.hc; delete led.hc; }
  if (t === 'plant' && led.p) { g.gv[i] = { f: led.to, p: led.p, at: _gscNow() }; const ks = Object.keys(g.gv); if (ks.length > 240) for (const k of ks.sort((x, y) => g.gv[x].at - g.gv[y].at).slice(0, 40)) delete g.gv[k]; }
}
/** The host said yes: what you see stays, until their next change says the same. */
function _glvEcho(t, f) {
  const s = _glv.snap; if (!s || !f) return;
  const name = _glv.selfName, same = (r) => r[1] === f.x && r[2] === f.y && (!f.p || r[0] === f.p);
  if (t === 'plant') { if (!s.plants.some(r => r[1] === f.x && r[2] === f.y)) s.plants.push([f.p, f.x, f.y, 0, 0, 0]); if (name) _gll.by.set('p|' + f.x + '|' + f.y, name); }
  else if (t === 'place') { if (!s.decor.some(same)) s.decor.push([f.p, f.x, f.y, f.r || 0, 0]); const def = gardenDecor(f.p); if (name) _gll.by.set((def && def.layer === 'ground' ? 'g|' : 'd|') + f.x + '|' + f.y, name); }
  else if (t === 'water') { const r = s.plants.find(same); if (r) r[5] &= ~1; }
  else if (t === 'weed') { const r = s.plants.find(same); if (r) r[5] &= ~2; }
  else if (t === 'harvest') { const r = s.plants.find(same); if (r) { r[5] &= ~4; r[3] = Math.min(3, r[3]); } }
  else if (t === 'dig') { s.plants = s.plants.filter(r => !same(r)); _gll.by.delete('p|' + f.x + '|' + f.y); }
  else if (t === 'take' || t === 'give') {
    const def = gardenDecor(f.p), layer = def && def.layer === 'ground' ? 'g|' : 'd|';
    if (t === 'take') s.decor = s.decor.filter(r => !same(r)); _gll.by.delete(layer + f.x + '|' + f.y);
  }
  else if (t === 'move') {
    const plant = s.plants.find(same), r = plant || s.decor.find(same);
    if (r) {
      const def = !plant && gardenDecor(r[0]), layer = plant ? 'p|' : def && def.layer === 'ground' ? 'g|' : 'd|', from = layer + f.x + '|' + f.y, to = layer + f.tx + '|' + f.ty, owner = _gll.by.get(from);
      _gll.by.delete(from); if (owner) _gll.by.set(to, owner); else _gll.by.delete(to);
      r[1] = f.tx; r[2] = f.ty;
    }
  }
  else if (t === 'turn') {
    const r = s.decor.find(same), def = r && gardenDecor(r[0]);
    if (def && f.r !== 1 && def.rot) r[3] = ((Number(r[3]) || 0) + 1) & 3;
    else if (def && def.v > 1) r[4] = ((Number(r[4]) || 0) + 1) % def.v;
  }
}
function _glvResult(b) {
  const me = b.w === _glv.w;
  const A = _gll.actors.get(b.w);
  if (b.t === 'bug') { _glvBugAdd(b); return; }
  if (b.t === 'bugend') { const B = _glv.bugs.get(b.u); if (B) { if (B.sprite) B.sprite.remove(); _glv.bugs.delete(b.u); } return; }
  if (b.t === 'undo') { _gllFloat(_glvSvg(), b.x || 10, b.y || 8, '↩️', ''); return; }
  if (!b.ok) {
    if (me && b.i && _glv.pending.has(b.i)) {
      const P = _glv.pending.get(b.i); _glv.pending.delete(b.i);
      _glvGuessLook();
      if ((P.resend || P.tries) && (b.why === 'level' || b.why === 'wait')) { _gdvTouch(); return; }   // asked again and not looked at: it may have happened the first time, when the answer was lost. It stays spent until a real answer or a week.
      _glvRefund(b.i, P); _gdvTouch();
      if ((P.t === 'grab' || P.t === 'set') && typeof gardenCarryRefused === 'function') { gardenCarryRefused(P, b.why); return; }   // (build phase 1: someone else got it first)
      if (P.t === 'donate' && typeof gardenB2VisitRefused === 'function') gardenB2VisitRefused(b, P);   // (coop2: the museum's keeper says so too)
      const at = _glvCellAt(P.f && P.f.x, P.f && P.f.y);
      if (b.why === 'level' && typeof gardenVisitDenied === 'function') gardenVisitDenied(P.t);
      else gameDeny(null, { at: at || undefined, say: P.t === 'solve' ? (b.why === 'have' ? 'It was solved here already.' : 'That did not reach their garden. It is solved on your screen.') : P.t === 'gate' ? (b.why === 'have' ? 'It is open already.' : 'That gate needs its find first.') : (P.t === 'land' || P.t === 'build') ? ({ have: 'They have that already. Your coins are back.', 'not-yet': 'That is not open in this garden yet. Your coins are back.', spot: 'Something is in the way there. Your coins are back.' }[b.why] || 'That did not go through. Your coins are back.') : / /.test(String(b.why || '')) ? String(b.why).slice(0, 100) + '.' : 'That did not work here.', kind: 'tool' });   // (build phase 1: the rules file's own plain reason, the same words you would see at home)
    }
    return;
  }
  if (b.i && b.w) { const k = b.w + '|' + b.i; if (_glv.told.has(k)) return; if (_glv.told.size > 400) _glv.told.clear(); _glv.told.add(k); }   // (asked twice, answered twice: it happened once)
  if (b.t === 'water' && typeof _gdgWaterVisualMark === 'function') {
    if (Array.isArray(b.cells) && b.cells.length) {
      for (const row of b.cells.slice(0, _GLL_TOOL_CELLS)) if (Array.isArray(row) && Number.isInteger(row[0]) && Number.isInteger(row[1]) && (typeof _gwInView !== 'function' || _gwInView(row[0] + row[2] / 2, row[1] + row[2], 1))) _gdgWaterVisualMark(_glv.fid, row[0], row[1], b.i);
    } else _gdgWaterVisualMark(_glv.fid, b.x, b.y, b.i);
  }
  const pendingFeedback = me && b.i && _glv.pending.get(b.i);
  _gllToolFeedback(pendingFeedback ? Object.assign({}, pendingFeedback.f, b) : b, me);
  if (A && !(GL_ACTS[b.t] && GL_ACTS[b.t].carry)) _gllPose(A, _GL_POSE[b.t] || 'pick', 760);
  if (b.t === 'drop') { _glvParcelAdd(b); }
  if (!me && (b.t === 'land' || b.t === 'build') && b.p && typeof gardenToast === 'function') { const r = b.t === 'land' ? gardenLandRow(b.p) : gardenLandFeature(b.p); gardenToast(`${A ? A.n : 'A friend'} ${b.t === 'land' ? 'bought' : 'built'} ${r ? r.name : 'something'} for ${_gdvFirst()}’s garden`, { icon: b.t === 'land' ? 'trees' : 'hammer' }); }
  // a gift is what this page saw left for you, not what any message says it is
  if (b.t === 'pick' || b.t === 'dropend') { const P = _glv.parcels.get(b.u); if (P) { if (P.sprite) P.sprite.remove(); _glv.parcels.delete(b.u); if (b.t === 'pick' && b.to === _glv.w && P.to === _glv.w) _glvGot(b.u, P.k, P.item); } }
  if (b.x != null && _GL_EMOJI[b.t]) _gllFloat(_glvSvg(), b.x, b.y, _GL_EMOJI[b.t], me ? 'You' : A ? A.n : '');
  if (me && b.i) {
    const P = _glv.pending.get(b.i);
    _glv.pending.delete(b.i);
    if (P) { P.yes = true; if (P.tries || P.resend) gardenLiveFx('sync', 'sum'); else _glvEcho(P.t, P.f); _glvGuessLook(); }   // (asked again: their change has long been here, and a thing turned must not turn twice; the sums say if it is not)
    if (P && P.t === 'donate' && typeof gardenB2VisitDone === 'function') { try { gardenB2VisitDone(b, P); } catch (e) { /* said next time */ } }   // (build2) your gift is in their museum
    if (P && P.t === 'p1' && typeof gardenP1VisitDone === 'function') { try { gardenP1VisitDone(b, P); } catch (e) { /* said next time */ } }   // (p1pockets)
    if (P && P.t === 'p3' && typeof gardenP3VisitDone === 'function') { try { gardenP3VisitDone(b, P); } catch (e) { /* said next time */ } }   // (p3folk) your name on their villager's card, your find at their tin
    if (P && GL_ACTS[P.t] && GL_ACTS[P.t].grow && typeof gardenGrowVisitDone === 'function') { try { gardenGrowVisitDone(b, P); } catch (e) { /* said next time */ } }   // (Phase 5) a jar of their honey is yours (94-garden-grow-9friends.js)
    const g = _gdG(), led = g.led['gl.o.' + b.i];
    if (led && !led.ok) { _glvSettled(b.i, led, b.t); _gscSaveGarden(); }
    if (b.t === 'water') _gscXp('water', _glv.fid, _gllToday());
    if (b.t === 'harvest' && P && P.f && b.n && typeof gardenPickedFor === 'function') gardenPickedFor(P.f.p, b.n, _glv.selfName && _gll.by.get('p|' + P.f.x + '|' + P.f.y) === _glv.selfName);   // (who gets it: 94-garden-grow-f2hands.js)
    if (b.t === 'gate' && P && P.f && typeof gardenToast === 'function') { const gt = gardenGateOf(P.f.p), z = gt && gardenZone(gt.n); gardenToast(`You opened the way into ${z ? String(z.name).replace(/^The /, 'the ') : 'a new part'} of ${_gdvFirst()}’s garden!`, { icon: 'key' }); }
    if ((b.t === 'land' || b.t === 'build') && P && P.f && typeof gardenToast === 'function') {
      const r = b.t === 'land' ? gardenLandRow(P.f.p) : gardenLandFeature(P.f.p), name = r ? r.name : 'It';
      // (a build says where it went up: by you, a walk away, or waiting in the land office when there was no room anywhere: critic, 21 Nov)
      let where = '';
      if (b.t === 'build' && b.why === 'wait') where = ` There was no clear spot near you, so it waits in their land office, ready to set out where there is room.`;
      else if (b.t === 'build' && Number.isInteger(b.tx) && typeof _gw !== 'undefined') { const d = Math.hypot(b.tx + .5 - _gw.px, b.ty + .5 - _gw.py); where = d <= 4 ? ' It stands just by you.' : ` It went up a short walk ${Math.abs(b.tx + .5 - _gw.px) > Math.abs(b.ty + .5 - _gw.py) ? (b.tx + .5 > _gw.px ? 'east' : 'west') : (b.ty + .5 > _gw.py ? 'south' : 'north')} of you, where there was room.`; try { _gllFloat(_glvSvg(), b.tx, b.ty, '🔨', 'Here'); } catch (e) { /* only a marker */ } }
      gardenToast(`${name} is part of ${_gdvFirst()}’s garden now.${where} Thank you for chipping in!`, { icon: b.t === 'land' ? 'trees' : 'hammer', timeout: where ? 10000 : 6000 });
    }
    if (b.t === 'catch') _glvGotBug(b.u, b.item);
    if (P && (b.t === 'take' || b.t === 'dig') && b.u) {   // back in your bag (a post says the same, if this answer is lost); a gift or a seed you take back too
      const d = g.led['gl.o.' + b.u];
      if (d && d.to === _glv.fid) {
        delete g.led['gl.o.' + b.u]; if (g.gv) delete g.gv[b.u]; _gscSaveGarden();
        const def = P.f && (b.t === 'dig' ? gardenPlant(P.f.p) : gardenDecor(P.f.p));
        if (def && typeof gardenToast === 'function') gardenToast(b.t === 'dig' ? `The ${def.name.toLowerCase()} seed is back in your bag.` : `The ${def.name.toLowerCase()} ${/s$/i.test(def.name) ? 'are' : 'is'} back in your bag.`, { icon: 'package' });
      }
    }
    if (P && b.t === 'give' && b.u && b.p && gardenDecor(b.p)) {
      // given for good: it stays spent. (If a week's refund already handed it back, this is where it leaves your bag again.)
      const d = g.led['gl.o.' + b.u];
      if (d) { if (d.to === _glv.fid) { if (!d.ok) _glvSettled(b.u, d, 'place'); d.t = 'gave'; d.ok = 1; } } else g.led['gl.o.' + b.u] = { d: _gllToday(), k: 'gl', i: { ['decor:' + b.p]: -1 }, n: 0, to: _glv.fid, t: 'gave', ok: 1 };
      _gscSaveGarden();
    }
    if (P && P.f && P.f.x != null && typeof gameCheer === 'function' && !(GL_ACTS[b.t] && GL_ACTS[b.t].carry)) { const at = _glvCellAt(P.f.x, P.f.y); if (at) gameCheer(null, { at, text: b.t === 'plant' ? '+2' : '', tone: b.t === 'water' ? 'water' : 'xp' }); }
    if (!(GL_ACTS[b.t] && GL_ACTS[b.t].carry)) _gdvTouch();   // (build phase 1: picking up and setting down change nothing a repaint draws: the list, gl:dr, moves the thing by itself)
  }
}
function _glvSvg() { return typeof _gw !== 'undefined' ? _gw.svg : null; }
function _glvCellAt(x, y) {
  try { const svg = _glvSvg(), m = svg.getScreenCTM(), p = svg.createSVGPoint(); p.x = (x + 0.5) * GARDEN_WORLD.cellW; p.y = GARDEN_WORLD.sky + (y + 0.5) * GARDEN_WORLD.cellH; const q = p.matrixTransform(m); return { x: q.x, y: q.y }; } catch (e) { return null; }
}
function _glvRefund(i, P) { const g = _gdG(); if (g.led['gl.o.' + i] && !g.led['gl.o.' + i].ok) { delete g.led['gl.o.' + i]; _gscSaveGarden(); } void P; }
/* ---------- gifts at your feet ---------- */
function _glvParcelAdd(b) {
  if (_glv.parcels.size >= 24 || !gsocGiftOk(b.k, b.item)) return;
  const P = { u: b.u || b.i, x: Number.isFinite(b.x) ? b.x + 0.5 : 10, y: Number.isFinite(b.y) ? b.y + 0.9 : 9, to: b.to, k: b.k, item: b.item };
  _glv.parcels.set(P.u, P);
  P.sprite = gardenWorldAdd({ id: 'gll-p-' + P.u, svg: _GLL_PARCEL_SVG, x: P.x, y: P.y, still: true, hit: 0.7, cursor: P.to === _glv.w ? 'hand' : 'no', label: P.to === _glv.w ? 'A parcel for you' : 'A parcel', onClick() { _glvGetParcel(P); } });
}
function _glvGetParcel(P) {
  if (P.to !== _glv.w) { gameDeny(P.sprite && P.sprite.node, { say: 'That parcel is for someone else.', kind: 'lock' }); return; }
  _glvIntent('pick', { u: P.u });
}
/** No garden gives you more in a day than this, whatever it says: the host's own caps. */
function _glvGotFull() { const today = _gllToday(); let n = 0; for (const [k, e] of Object.entries(_gdG().led)) if (k.startsWith('gl.g.') && e && e.d === today && e.f === _glv.fid) n++; return n >= GSOC_CAPS.recv.gift[0] + GL_CAPS.catch; }
function _glvGot(u, k, item) {
  const g = _gdG(), key = 'gl.g.' + u;
  if (g.led[key] || !gsocGiftOk(k, item) || _glvGotFull()) return;
  g.led[key] = { d: _gllToday(), k: 'gl', i: { [k + ':' + item]: 1 }, n: 0, f: _glv.fid };
  if (k === 'decor' && !g.disc[item]) g.disc[item] = _gllToday();
  if ((k === 'fish' || k === 'bug') && typeof gardenCatchReceived === 'function') gardenCatchReceived(k, item);
  _gscSaveGarden();
  if (typeof gameCheer === 'function') gameCheer(null, { text: '🎁', tone: 'gold' });
}
/* ---------- a bug everyone can see ---------- */
function _glvBugAdd(b) {
  if (_glv.bugs.has(b.u)) return;
  const def = typeof gardenBugDef === 'function' ? gardenBugDef(b.p) : null; if (!def) return;
  const B = { u: b.u, p: b.p, x: (b.x || 8) + 0.5, y: (b.y || 8) + 0.5 };
  const art = typeof gardenCatchSvg === 'function' ? `<g class="gll-bug"><g transform="translate(-14 -36) scale(0.6)">${String(gardenCatchSvg('bug', b.p, 46, { uid: 'gl' + b.u })).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g></g>` : '<circle class="gll-bug" cy="-22" r="4" fill="#d9a441"/>';   // the catalogue's own drawing
  B.sprite = gardenWorldAdd({ id: 'gll-b-' + b.u, svg: art, x: B.x, y: B.y, still: true, hit: 0.9, cursor: 'net', label: def.name, onClick() { _glvIntent('catch', { u: B.u, p: B.p }); } });
  _glv.bugs.set(b.u, B);
}
function _glvGotBug(u, item) {
  const g = _gdG(), key = 'gl.g.' + u;
  if (g.led[key] || !gsocGiftOk('bug', item) || _glvGotFull()) return;
  g.led[key] = { d: _gllToday(), k: 'gl', i: { ['bug:' + item]: 1 }, n: 0, f: _glv.fid };
  if (typeof gardenCatchReceived === 'function') gardenCatchReceived('bug', item);
  _gscSaveGarden();
}
/* ---------- the people here: sprites in your world, as they are in the host's ---------- */
function _glvActorAdd(ev) {
  let A = _gll.actors.get(ev.w);
  if (ev.w === 0 && !Number.isInteger(ev.h) && _glv.snap && Array.isArray(_glv.snap.pf)) ev = { ...ev, h: _glv.snap.pf[0], gt: _glv.snap.pf[1] };   // (move360) the host: the way they faced when the garden was last sent
  if (A && ev.pet && A.petAway) A.petAway = false;
  if (!A) { A = _gllActor(ev); _gll.actors.set(ev.w, A); }
  else { if (_glv.againAt && Date.now() - _glv.againAt < 8000 && Math.hypot(ev.x - A.x, ev.y - A.y) > 5) { A.unplaced = true; A.tx = A.ty = A.way = null; } /* clock-ok: how long ago. (they went on while nothing got through: they are there, they do not slide there) */ _gllActorLook(A, ev); _gllPlaceTold(A, ev); }   // the same complete look changes nothing on screen; a first place said puts them there
  A.stale = false; _gllDgNow(A);
  if (!_glv.sprites.has(ev.w)) _glv.sprites.set(ev.w, _gllSprite(A, () => _glvPersonMenu(A)));
  return A;
}
function _glvActorGone(w) {
  const S = _glv.sprites.get(w); if (S) { S.remove(); _glv.sprites.delete(w); }
  const A = _gll.actors.get(w); if (A && typeof _gllPetDrop === 'function') _gllPetDrop(A);
  if (typeof _gllPhotoClear === 'function') _gllPhotoClear(A);
  _gll.actors.delete(w);
  if (typeof _grmChipCheck === 'function') _grmChipCheck();
  if (_glv.follow === w) _glv.follow = null;
}
/* ---------- what you can say to someone ---------- */
function _glvPersonMenu(A) {
  openPopover(gardenFriendAnchor(A), (el, close) => {
    el.classList.add('gsv-pop', 'gll-menu');
    el.appendChild(_gsvEl('b', null, A.n));
    { const carries = typeof gardenGearRow === 'function' ? gardenGearRow(A.g) : null; if (carries) el.appendChild(carries); }
    const r = _gsvEl('div', 'gll-menu-row');
    const go = (label, ic, fn) => r.appendChild(_gsvBtn(label, { icon: ic, kind: 'btn-ghost', run: () => { close(); fn(); } }));
    go('Wave', 'hand', () => { if (typeof gartEmoteRun === 'function') gartEmoteRun('wave', { quiet: true }); _glvSend('em', { c: 'em', e: 'wave', to: A.w }); });
    go('High five', 'hand', () => _glvHigh5(A));
    go(_glv.follow === A.w ? 'Stop following' : 'Follow', 'footprints', () => { _glv.follow = _glv.follow === A.w ? null : A.w; _glvSend('em', { c: 'do', e: _glv.follow != null ? 'follow' : 'unfollow', to: A.w }); if (_glv.follow != null) _glvFollowGo(A.x - 0.8, A.y + 0.3); });
    go(gardenHandsWith(_glv.w, A.w) ? 'Let go' : 'Hold hands', 'heart', () => gardenHandsTake(A));
    if (!glMayDo(_glv.lv, 'drop')) go('Give something', 'gift', () => _glvGiveMenu(A));
    if (glAtLeast(_glv.lv, GL_TRADE.lv)) go('Trade', 'repeat', () => gardenLiveTradeOpen(A));
    if (typeof gardenGameFriendButtons === 'function') for (const b of gardenGameFriendButtons(A, close)) r.appendChild(b);   // (folk3: ask the host for a race or hide and seek)
    el.appendChild(r);
  }, { align: 'center' });
}
function _glvFollowGo(x, y) { _glv.followGo = true; try { gardenWalkToPoint({ x, y }, null, { radius: 3 }); } finally { _glv.followGo = false; } }
function _glvHigh5(A) {
  gardenWalkToPoint({ x: A.x - 0.7, y: A.y + 0.1 }, () => {
    if (typeof gartEmoteRun === 'function') gartEmoteRun('clap', { quiet: true });
    _glvSend('em', { c: 'do', e: 'high5', to: A.w }); if (window.Vale3D && Vale3D.high5) Vale3D.high5('me', A.w);
    _gllFloat(_glvSvg(), A.x - 0.35, A.y - 1.4, '✋', '');
  }, { radius: 2 });
}
function _glvGiveMenu(A) {
  const list = _gsvGiftables();
  openPopover(gardenFriendAnchor(A), (el, close) => {
    el.classList.add('gsv-pop', 'gsv-gifts');
    el.appendChild(_gsvEl('div', 'pop-label', `For ${A.n}`));
    const box = _gsvEl('div', 'gsv-gift-list');
    let any = false;
    for (const k of ['seed', 'decor', 'fish', 'bug']) for (const it of list[k].slice(0, 30)) {
      any = true;
      const id = k === 'fish' ? it.def.id + '-' + it.q : it.id;
      const b = _gsvEl('button', 'gsv-gift'); b.type = 'button';
      const t = _gsvEl('span', 'gsv-gift-t'); t.appendChild(_gsvEl('b', null, it.def.name)); b.appendChild(t); b.appendChild(_gsvEl('span', 'gsv-gift-n', '×' + it.n));
      b.onclick = () => { close(); const x = Math.max(0, Math.min(GARDEN_WORLD.cols - 1, Math.floor(_gw.px))), y = Math.max(0, Math.min(GARDEN_WORLD.rows - 1, Math.floor(_gw.py))); _glvIntent('drop', { k, item: id, to: A.w, x, y }, k + ':' + id); };
      box.appendChild(b);
    }
    if (!any) box.appendChild(_gsvEl('p', 'muted gsv-small', 'Your bag is empty for now.'));
    el.appendChild(box);
  }, { align: 'center', width: 300 });
}
/* ---------- the notes for the tag ---------- */
const _GLV_NOTES = Object.freeze({
  ask: 'You knocked. They can let you in from their garden.',
  closed: 'Their gate is closed just now. This is their garden as they last shared it.',
  away: 'They are not in their garden just now. One of you stays in your own garden and the other knocks. This is the garden as they last shared it.',
  full: 'Their garden is full just now. Try again in a little while.',
  old: 'Their Freeflo needs an update before you can play together. Ask them to update it (Settings > Updates). Until then, this is the garden as they last shared it.',
  newer: 'Your Freeflo needs an update to play together: theirs is newer. Update it under Settings > Updates. Until then, this is the garden as they last shared it.',
  road: 'The way to their garden did not open just now. It is tried again by itself. If it stays like this, the relay you share may need its update. Until then, this is the garden as they last shared it.',
  world: 'One of you needs to update Freeflo to play together: gardens are in Fleetwater Vale now, and both of you need the same version (Settings > Updates).',
  quiet: 'No answer yet. If they are in their garden, they can let you in and you walk straight in. Their Freeflo has to be open and up to date. Until then, this is the garden as they last shared it.',
  unsent: 'Your knock could not be sent just now. It is tried again by itself. If it stays like this, check Settings > Your connection to friends. Until then, this is the garden as they last shared it.',
  limit: 'Their relay is turning your messages away for now (too many today). It opens again after midnight UTC, or at once when they press Update my connection under Settings > Your connection to friends. This is the garden as they last shared it.',
  lost: 'The connection dropped. Trying again…',
  home: 'They sent you home for now. This is the garden as they last shared it.',
  budget: 'That is all the live play for today. This is the garden as they last shared it.',
  rest: 'The relay is resting for a little while. It is tried again by itself. This is the garden as they last shared it.',
  gate: 'There was a lot of coming and going, so the relay lets nobody new in for a while, a quarter of an hour at most. You do not have to do anything: you walk in by yourself when it opens. Until then, this is the garden as they last shared it.',
});
/** How you are here changed: the tag says so, and what your level reaches is worked out again. */
function _glvHud() { if (typeof _gdvTouch === 'function') _gdvTouch(); }
function _glvKnockAgain() {
  _glv.state = 'knocking'; _glv.why = ''; _glvHud();
  _gllApi('/api/garden-live/here', { role: 'visit', on: 'again', ...glWorldFields(), v: GL_V, f: _glv.fid, look: _glvLook() }).then(_glvTake).catch(() => {});
}
/** The phrases anyone in a live garden can say: the host too (2.28), to everyone who is there. */
function gardenLivePhrases(anchor) {
  openPopover(anchor, (el, close) => {
    el.classList.add('gsv-pop', 'gll-menu');
    const grid = _gsvEl('div', 'gll-menu-col');
    for (const p of GL_PHRASES) grid.appendChild(_gsvBtn(p.t, { kind: 'btn-ghost', run: () => { close(); gardenLiveSay(p.id); } }));
    el.appendChild(grid);
  }, { align: 'center' });
}
/** Say one: your own bubble at once, and everyone else's a moment later. */
function gardenLiveSay(id) {
  if (!GL_PHRASE_IDS.includes(id)) return;
  if (_gll.role === 'visit') { if (!_glvLive()) return; _gllSay(_gllMe, id); _glvSend('em', { c: 'say', e: id }); return; }
  if (typeof _glh !== 'undefined' && _glh.on && _glhAnyone()) { _gllSay(_gllMe, id); _glhSend('all', 'em', { c: 'say', e: id }); }
}
/* ---------- what the server hears ---------- */
function _glvEvent(ev) {
  gardenPlayMark('message ' + ev.k);
  if (typeof _gly !== 'undefined') _gly.heard = Date.now();   // clock-ok: when the host was last heard
  switch (ev.k) {
    case 'state': _glvTake(ev); return;
    case 'budget': _glv.mode = ev.mode || 'normal'; return;
    case 'who': {
      if (ev.w === _glv.w) { _glv.selfName = ev.n; _gdvTouch(); return; }
      if (!ev.on) { _glvActorGone(ev.w); return; }
      _glvActorAdd(ev);
      return;
    }
    case 'go': {
      const A = _gll.actors.get(ev.w); if (!A) return;   // (you are not one of them: your own feet are the world's)
      clearTimeout(A.restL); if (typeof gardenRoomWalksOutside === 'function') gardenRoomWalksOutside(A);
      if (gardenFloorHear(A, ev)) return;   // (a step on a tram, a deck, a basket: in its own measures)
      if (_gllHeldNudge(A, ev)) return;
      if (typeof gartMoveTold === 'function') gartMoveTold(A, ev); if (!_gllGoTrack(A, ev)) { _gllGoPace(A, ev); _gllWalkVia(A, ev.r, ev.x, ev.y); } if (_glv.follow === ev.w) { const q = gardenHandsWith(_glv.w, ev.w) ? gardenHandsBeside(A, ev) : { x: ev.x - 0.8, y: ev.y + 0.3 }; _glvFollowGo(q.x, q.y); }
      return;
    }
    case 'em': {
      const A = _gll.actors.get(ev.w); if (!A) return;
      if (ev.c === 'em' && gardenRoomEmoteIn(A, ev)) return;
      if (ev.c === 'em') _gllEmoteAt(A, ev);
      else if (ev.c === 'say') _gllSay(A, ev.e);
      else if (ev.c === 'do' && typeof gardenBothHeard === 'function' && gardenBothHeard(A, ev)) return;   // a hug, a dance, two mugs (94-garden-zzz-now-3both.js)
      else if (ev.c === 'do' && ev.e === 'high5') { if (window.Vale3D && Vale3D.high5) Vale3D.high5(ev.w, ev.to === _glv.w ? 'me' : ev.to); _gllEmote(A, 'clap'); if (ev.to === _glv.w && typeof gartEmoteRun === 'function') gartEmoteRun('clap', { quiet: true }); _gllFloat(_glvSvg(), A.x + 0.35, A.y - 1.4, '✋', ''); }
      else if (ev.c === 'do' && (ev.e === 'hand' || ev.e === 'unfollow')) gardenHandsHeard(A, ev);
      else if (ev.c === 'do' && ev.e === 'follow' && ev.to === _glv.w) _gllFloat(_glvSvg(), A.x, A.y - 1.4, '🚶', A.n);
      return;
    }
    case 'res': _glvResult(Object.assign({}, ev, { k: ev.ik })); return;
    case 'snap': {
      if (Array.isArray(ev.part)) { _glvPartIn(ev); return; }
      const first = !_glv.snap;
      _glv.snap = ev.snap;
      if (!_glvAmbientClock(ev.snap && ev.snap.ac)) _glvAmbientClear();
      _gll.by.clear();
      _gll.byVersion = ev.by && ev.by.v === 2 ? 2 : 1;
      if (ev.by) for (const [kind, x, y, n] of ev.by.r) _gll.by.set(kind + '|' + x + '|' + y, ev.by.n[n]);
      if (typeof _glySnapIn === 'function') _glySnapIn();
      if (typeof gardenDropSnapIn === 'function') gardenDropSnapIn(ev.snap);   // (build phase 1: where things lie)
      if (first && typeof _gsvPaint === 'function') _gsvPaint();   // (no saved copy to look at: this may be the first the page has seen of it)
      _gdvTouch();
      return;
    }
    case 'cr': _glcGuestCr(ev.l); return;
    case 'fk': if (typeof gardenFolkGuestIn === 'function') gardenFolkGuestIn(ev.l); return;   // the host's folk, where they really are (94-garden-wonder-0vale-folk.js)
    case 'fs': if (typeof _gfsIn === 'function') _gfsIn(ev.l); return;
    case 'sum': if (typeof _glySumIn === 'function') _glySumIn(ev); return;
    case 'snap-missed': if (typeof _glyAsk === 'function') _glyAsk(false); return;
    case 'gap': _glvBack(0); if (typeof _glyAsk === 'function') _glyAsk(false); return;   // (something of theirs never came, though it was asked for again and again: everything as it is, both ways)
    case 'pp': _gllPlacesIn(ev); return;
    case 'ph': if (typeof gardenPhysIn === 'function') gardenPhysIn(ev, ev.w || 0); return;   // loose things (94-garden-phys-3live.js)
    case 'dg': { const A = _gll.actors.get(ev.w); if (!A) _gllDgLate(ev); else if (typeof gartActDoingIn === 'function') { A.dgSaid = { ev, at: performance.now() }; gartActDoingIn(A, ev); } return; }   // what they are doing, whole (94-garden-zz-7act-3sync.js)
    case 'tr': if (typeof _gltFromHost === 'function') _gltFromHost(ev); return;
    case 'goal': if (typeof _glgGuestIn === 'function') _glgGuestIn(ev); return;
    case 'fx': {
      if (ev.c === 'tune') { if (typeof gardenMusicHeard === 'function') gardenMusicHeard(_gll.actors.get(ev.w) || null, ev); return; }   // playing music together: the host's clock, who plays where (94-garden-zz-7act-3music.js)
      if (ev.c === 'tg') { if (typeof gardenTablesGuest === 'function') gardenTablesGuest(ev); return; }   // table games: the host's tables (94-garden-zz-tables-1core.js)
      if (!gardenActivityFxAllowed(ev.c)) return;
      if (ev.c === 'soap') { if (typeof gardenSoapGuestState === 'function') gardenSoapGuestState(ev); return; }
      if (ev.c === 'leaf') { if (typeof gardenLeafBoatGuestState === 'function') gardenLeafBoatGuestState(ev); return; }
      if (ev.c === 'marble') { if (typeof gardenMarbleGuestState === 'function') gardenMarbleGuestState(ev); return; }
      if (ev.c === 'kite') { if (typeof gardenKiteGuestState === 'function') gardenKiteGuestState(ev); return; }
      if (ev.c === 'fair') { if (typeof gardenFairGuestState === 'function') gardenFairGuestState(ev, _gll.actors.get(ev.w) || null); return; }   // (p7fair) the travelling fair: the host's horses, coconuts and board (94-garden-zz-8fair-4live.js)
      if (ev.c === 'ct') { if (typeof _ctGuestEvent === 'function') _ctGuestEvent(ev); return; }   // the host's contest round (94-garden-live-7contest.js)
      if (ev.c === 'gm') { if (typeof gardenGameGuestEvent === 'function') gardenGameGuestEvent(ev); return; }
      if (ev.c === 'mo') { if (typeof gardenSceneGuestEvent === 'function') gardenSceneGuestEvent(ev); return; }   // (folk3: the host's public moment, a festival's opening)   // (folk3: the host's game with the vale's folk, 94-garden-wonder-folk3-1games.js)

      if (ev.c === 'p3') { if (typeof gardenP3GuestEvent === 'function') gardenP3GuestEvent(ev); return; }   // (p3folk: the host's bunting, tea, a walk's words)
      const A = _gll.actors.get(ev.w); if (A && typeof _gllFxPlay === 'function') _gllFxPlay(A, ev); return;
    }
    case 'd': _glvDelta(ev.ops); return;
    case 'dr': if (typeof gardenDropIn === 'function') gardenDropIn(ev); return;   // (build phase 1: where things lie in their garden)
    default:
  }
}
/* ---------- the garden changed ---------- */
/** Only what is new in it (part: the names of those rows; one that is named and not there is gone). Everything else stays as I have it, plants and decorations too: they have changes of their own. */
function _glvPartIn(ev) {
  if (!_glv.snap || !ev.snap) return;   // (the whole is on its way, and newer; if it is not, it is asked for: _glyNoSnap)
  const s = { ..._glv.snap }; for (const k of ev.part) { if (k === 'plants' || k === 'decor') continue; if (ev.snap[k] !== undefined) s[k] = ev.snap[k]; else delete s[k]; }
  _glv.snap = s; _gdvTouch();
}
function _glvDelta(ops) {
  const s = _glv.snap; if (!s || !Array.isArray(ops)) return;
  // (a path and a bench can share a cell: a decoration's row is told apart by what it is, and by its layer)
  const layer = (id) => { const d = gardenDecor(id); return d && d.layer === 'ground' ? 1 : 0; };
  for (const o of ops) {
    const key = (o.o.endsWith('p') ? 'p|' : o.id && layer(o.id) ? 'g|' : 'd|') + o.x + '|' + o.y;
    if (o.o === '+p') { s.plants = s.plants.filter(r => !(r[1] === o.x && r[2] === o.y)); s.plants.push([o.id, o.x, o.y, o.s || 0, o.v || 0, o.f || 0]); if (o.by) _gll.by.set(key, o.by); else _gll.by.delete(key); }
    else if (o.o === '-p') { s.plants = s.plants.filter(r => !(r[1] === o.x && r[2] === o.y)); _gll.by.delete(key); }
    else if (o.o === '~p') { const r = s.plants.find(q => q[1] === o.x && q[2] === o.y); if (r) { r[3] = o.s ?? r[3]; r[4] = o.v ?? r[4]; r[5] = o.f ?? r[5]; } }
    else if (o.o === '+d') { s.decor = s.decor.filter(r => !(r[1] === o.x && r[2] === o.y && layer(r[0]) === layer(o.id))); s.decor.push([o.id, o.x, o.y, o.r || 0, o.v || 0]); if (o.by) _gll.by.set(key, o.by); else _gll.by.delete(key); }
    else if (o.o === '-d') { s.decor = s.decor.filter(r => !(r[1] === o.x && r[2] === o.y && (!o.id || r[0] === o.id))); _gll.by.delete(key); }
    else if (o.o === '~d') { const r = s.decor.find(q => q[1] === o.x && q[2] === o.y && (!o.id || q[0] === o.id)); if (r) { r[3] = o.r ?? r[3]; r[4] = o.v ?? r[4]; } }
  }
  _gdvTouch();
}

/* 2.28: a change of clothes or of pet while you are in somebody's garden shows at once, not at your next visit */
(function _glvLookWatch() {
  if (typeof document === 'undefined') return;
  let t = 0;
  // (only a real change: the same look again means "tell me everything", and a pet says it changed for many small reasons)
  const soon = () => { clearTimeout(t); t = setTimeout(() => { try { if (_gll.role !== 'visit' || !_glvLive()) return; const l = _glvLook(), sig = _glvLookSig(l); if (sig === _glv.lookSig) return; _glv.lookSig = sig; _glvSend('me', { ...l, cl: 1 }); } catch (e) { /* the next beat has it */ } }, 1500); };
  document.addEventListener('opendash:profile', soon); document.addEventListener('opendash:pet', soon);
  document.addEventListener('opendash:garden', (ev) => { const k = ev && ev.detail && ev.detail.name; if (k === 'buy' || k === 'gear' || k === 'tool') soon(); });   // (a new rod: they see it now; build2: the tool in your hand)
})();
