/* ============================================================
   STAYING IN STEP (2.34.1, docs/dev/GARDEN_TOGETHER.md section 21). The owner, 31 Oct and 1 Nov 2026: "how do you tell if we are synced or desynced, and how can we improve and fix it if it does happen".

   A visitor gets the whole garden when they arrive, then only the changes (gl:d). A change that was lost used to stay lost until they left and came back. Now:
     gl:sum        every 30 seconds the host says what it has told everyone: a fingerprint of the plants and decorations. Everything still on its way goes first.
     fx sync ask   a guest whose copy differs twice running asks for the whole garden again, by itself (at most GL_SYNC.autoAsks times a visit), or when you press Refresh garden.
     fx sync at    every 30 seconds each person says which cell they are in, and what they are doing that lasts: a line out (n, tt: its cell + 1; i: the bait), sitting (nw bit 2). nw bit 1 says it is this kind of check, so
                   no line named means no line. Someone another screen shows more than 1.5 cells away walks there; someone fishing or sitting slides there without being disturbed. So a line or a seat that someone missed (a dropped connection) comes right by itself.
     fx sync away / back   a guest's tab has been hidden for a while / is back: to the host alone. While everyone is away nothing that only moves on a screen is sent (fish, creatures, pets, these checks), and it all comes again at once when someone is back.
   A change the host could not send at all sends the whole garden to everyone there, a moment later.
     gardenLookOver(why, ms)   after ANY gap (this page stood still, was hidden, the line was silent, the direct link went) both pages are compared whole and put
                   right, by themselves, whoever had the gap. Compared: the shared rows with the doors, the rooms' marks and the lateness of trams and trains
                   (sm.0, sm.1), the clock (ck), plants and decorations (h, h2), things lying about (h3). Told again whole by whoever decides it: where each
                   person stands or rides, what they do, hold, wear and lead, fish, creatures, pets, the sky. Who is in which room has numbers of its own (94-garden-world-4rooms*.js). Not compared: loose
                   things on their way (a ball in the air), what is over in a moment (a wave, a sound), and what each screen draws for itself.

   The sign in the garden shows only when something is wrong: Catching up, Slow connection, Reconnecting. It also says when your connection to friends needs its update,
   and when a host is on an older version, so its fish are not shared.
   ============================================================ */
const GL_SYNC = Object.freeze({ sumMs: 30000, atMs: 10000, askGap: 20000, handGap: 4000, autoAsks: 6, asked: 8000, slowMs: 45000, near: 1.5, oldHostMs: 12000, relayMs: 300000, awayMs: 15000, overMs: 4000, stoodMs: 3000, sumSoonMs: 3000, resumeSayMs: 1500, beatMs: 31000 });
const _gly = { sumAt: 0, atAt: 0, heard: 0, bad: 0, asks: 0, askAt: 0, catching: 0, liveAt: 0, oldTold: false, failT: 0, asked: new Map(), paintAt: 0, relayAt: 0, stale: false, sig: '' };

/* ---------- the fingerprint: the same sum from what was sent and from what arrived ---------- */
function _glySum(rows) { return { h: gardenHash(rows.sort().join(';')) >>> 0, n: rows.length }; }
function _glyHostRows(detail) {
  const rows = [];
  const by = new Map();
  if (detail) { const table = _glhByTable(); for (const [kind, x, y, i] of table.r) by.set(kind + '|' + x + '|' + y, table.n[i] || ''); }
  for (const [key, r] of _glh.sent) {
    if (!detail) rows.push(r.o === 'p' ? `p|${r.id}|${r.x}|${r.y}|${r.s || 0}` : `d|${r.id}|${r.x}|${r.y}|${r.r || 0}`);
    else rows.push(JSON.stringify(r.o === 'p' ? ['p', r.id, r.x, r.y, r.s || 0, r.v || 0, r.f || 0, by.get(key) || ''] : [key[0], r.id, r.x, r.y, r.r || 0, r.v || 0, by.get(key) || '']));
  }
  return rows;
}
function _glyGuestRows(s, detail) {
  const layer = (id) => { const d = gardenDecor(id); return d && d.layer === 'ground' ? 'g' : 'd'; }, seen = new Map();
  for (const r of s.plants || []) { const key = 'p|' + r[1] + '|' + r[2]; seen.set(key, detail ? JSON.stringify(['p', r[0], r[1], r[2], r[3] || 0, r[4] || 0, r[5] || 0, _gll.by.get(key) || '']) : `p|${r[0]}|${r[1]}|${r[2]}|${r[3] || 0}`); }
  for (const r of s.decor || []) { const kind = layer(r[0]), key = kind + '|' + r[1] + '|' + r[2]; seen.set(key, detail ? JSON.stringify([kind, r[0], r[1], r[2], r[3] || 0, r[4] || 0, _gll.by.get(key) || '']) : `d|${r[0]}|${r[1]}|${r[2]}|${r[3] || 0}`); }
  return [...seen.values()];
}
/** A garden too big for a snapshot can never match one: no sum for it. */
function _glyTooBig() {
  let p = 0, d = 0;
  for (const r of _glh.sent.values()) { if (r.o === 'p') p++; else d++; }
  return p > GARDEN_SNAPSHOT_MAX.plants || d > GARDEN_SNAPSHOT_MAX.decor;
}

/* ---------- the look over, after any gap ---------- */
function _glyDiffer(what, o) { if (typeof gardenPlayNote === 'function') gardenPlayNote('differ', Object.assign({ what }, o || {}), 5); }
/** why: stood, hidden, line, link. ms: how long. At most one every few seconds; one that comes sooner waits its turn. */
function gardenLookOver(why, ms) {
  const guest = _gll.role === 'visit' && _glvLive(), host = _gll.role === 'host' && _glh.on && _glhAnyone(); if (!guest && !host || typeof _gw === 'undefined' || !_gw.on) return;
  const now = performance.now(), left = GL_SYNC.overMs - (now - (_gly.overAt == null ? -1e9 : _gly.overAt)); if (left > 0) { if (!_gly.overT) _gly.overT = setTimeout(() => { _gly.overT = 0; gardenLookOver(why, ms); }, left); return; }
  _gly.overAt = now; if (typeof gardenPlayNote === 'function') gardenPlayNote('whole', { why, ms: Math.round(ms || 0) });
  if (guest) { gardenLiveFx('sync', 'back'); _glvTellMe(ms || 0); if (typeof _ow !== 'undefined') _ow.ckAt = -1e9; return; }   // (the host answers with everything it decides and its sums; the clock's word brings the sums of the shared rows)
  for (const A of _gll.actors.values()) if (A.f) _glhCatchUp(A.f, A);
  coSet('ag.0', Date.now() % 1e6, { ttl: 5 });   // clock-ok: only unique. (and each of them says where they are and what they do)
}

/* ---------- the host ---------- */
function _glySendFailed() {
  if (_gly.failT) return;
  _gly.failT = setTimeout(() => { _gly.failT = 0; if (_glh.on && _glhAnyone()) for (const A of _gll.actors.values()) if (A.f) _glhSendSnap(A.f); }, 3000);
}
function _glyAsked(A) {
  if (_gll.role !== 'host' || !_glh.on || !A || !A.f) return;
  const now = Date.now();   // clock-ok: spacing
  if (now - (_gly.asked.get(A.w) || 0) < GL_SYNC.asked) return;
  _gly.asked.set(A.w, now);
  _glhSendSnap(A.f);
}
/* ---------- a guest ---------- */
function _glySumIn(ev) {
  _gly.heard = Date.now();   // clock-ok: when the host was last heard
  if (ev.ac && typeof _glvAmbientClock === 'function') _glvAmbientClock(ev.ac);
  const s = _glv.snap;
  if (!s) { _glyNoSnap(); return; }   // (live with no garden from the host at all: a page reloaded mid-visit, whose server let it straight back in)
  if (!Number.isInteger(ev.h)) return;
  const detail = Number.isInteger(ev.h2), mine = _glySum(_glyGuestRows(s, detail));
  const drOk = !Number.isInteger(ev.h3) || typeof gardenDropSum !== 'function' || gardenDropSum(s.dr || []) === ev.h3;   // (build phase 1: where things lie, too)
  if (mine.h === (detail ? ev.h2 : ev.h) && mine.n === ev.n && drOk) { _gly.bad = 0; _gly.asks = 0; _gly.catching = 0; return; }   // (alike again: what was asked for has helped, so the count of asks begins anew. It used to end after six for the whole visit)
  _gly.bad += 1; _glyDiffer(drOk ? 'garden' : 'lying', { n: _gly.bad });
  if (_gly.bad === 1) setTimeout(() => { if (_gly.bad === 1 && _glvLive()) gardenLiveFx('sync', 'sum'); }, GL_SYNC.sumSoonMs);   // (a change may be on its way: looked at again in three seconds, not in thirty)
  if (_gly.bad >= 2 && _gly.asks < GL_SYNC.autoAsks) _glyAsk(false);
}
function _glyAsk(byHand) {
  if (!_glvLive()) return;
  const now = Date.now();   // clock-ok: spacing
  if (now - _gly.askAt < (byHand ? GL_SYNC.handGap : GL_SYNC.askGap)) return;
  _gly.askAt = now; _gly.catching = now; if (!byHand) _gly.asks += 1;
  gardenLiveFx('sync', 'ask');
  _glyPaint(true);
  setTimeout(() => { if (_gly.catching === now) { _gly.catching = 0; _glyPaint(true); } }, 9000);
}
/** Live, but this page has never had the host's whole garden (it was reloaded during a visit: the server let it back in as the same
 *  person, so nobody sent it again). Ask for it, a few seconds apart, until it comes; not counted against the visit's own asks. */
function _glyNoSnap() {
  if (!_glvLive() || _glv.snap) return;
  const now = Date.now();   // clock-ok: spacing
  if (now - (_gly.noSnapAt || 0) < 6000) return;
  _gly.noSnapAt = now;
  gardenLiveFx('sync', 'ask');
}
/** The whole garden has just arrived. */
function _glySnapIn() { _gly.bad = 0; _gly.catching = 0; _gly.heard = Date.now(); _glyPaint(true); }   // clock-ok: when the host was last heard
function gardenLiveRefresh() { _glyAsk(true); }
/** Where someone says they are, and what they are doing. Close enough is left alone. */
function _glyAtIn(A, ev) {
  if (!A || !Number.isInteger(ev.x) || !Number.isInteger(ev.y)) return;
  const told = (Number(ev.nw) & 1) === 1, t = Date.now();   // clock-ok: how long a line has been quiet
  if (told) {
    const bx = Number(ev.n) - 1, by = Number(ev.tt) - 1, line = Number.isInteger(ev.n) && Number.isInteger(ev.tt) && bx >= 0 && bx < GARDEN_ROOM_X + 24 && by >= 0 && by < GARDEN_WORLD.rows;
    if (line) {
      const F = A.fish;
      if (F && Math.floor(F.bx) === bx && Math.floor(F.by) === by) F.at = t;
      else { A.fish = { state: 'wait', t: 0, bx: bx + 0.5, by: by + 0.5, at: t, bait: typeof ev.i === 'string' ? ev.i : '' }; A.key = ''; if (typeof _gllFxClear === 'function') _gllFxClear(A); }   // (a line I never heard go out)
    } else if (A.fish && A.fish.state !== 'land' && t - A.fish.at > 4000) { A.fish = null; A.key = ''; if (typeof _gllFxClear === 'function') _gllFxClear(A); }   // (a line I never heard come in)
    if (!A.moving && !A.dg) { if ((Number(ev.nw) & 2) && !A.sit) _gllEmote(A, 'sit', true); else if (!(Number(ev.nw) & 2) && A.sit) { A.sit = false; _gllEmoteStop(A); A.key = ''; } }
  }
  if (A.fish || A.sit || !A.moving && A.tx == null) _gllStationaryAt(A, ev.x + .5, ev.y + .5, 'cell');
  if (A.moving || A.flo || A.rd) return;   // (on a ride the seat says where they are, and it is somewhere else by the time a word of it is here)
  const x = ev.x + 0.5, y = ev.y + 0.5;
  if (Math.hypot(A.x - x, A.y - y) <= GL_SYNC.near) return;
  _glyDiffer('place', { d: Math.round(Math.hypot(A.x - x, A.y - y) * 10) / 10 });
  if (A.fish || A.sit) { A.tx = x; A.ty = y; A.way = null; return; }   // (they stay as they are while the figure is put right)
  if (typeof _gllWalkVia === 'function') _gllWalkVia(A, null, x, y);
}
function _glyAtBody() {
  const F = _gw.fishing, b = { x: Math.max(0, Math.min(GARDEN_WORLD.cols - 1, Math.floor(_gw.px))), y: Math.max(0, Math.min(GARDEN_WORLD.rows - 1, Math.floor(_gw.py))), nw: (typeof _pe !== 'undefined' && _pe.hold) || (typeof _ga !== 'undefined' && _ga.cur && _ga.cur.doing && _ga.cur.row.hold) ? 3 : 1 };   // (a held move from the things-to-do table counts as sitting: their copy of you keeps its pose)
  if (F && F.state && F.state !== 'idle' && F.state !== 'land') { b.n = Math.floor(F.bx) + 1; b.tt = Math.floor(F.by) + 1; if (F.plan && F.plan.baitDef) b.i = F.plan.baitDef.id; }
  return b;
}
/** A guest's tab went away or came back. Back: everything that was held for them, at once. */
function _glyAwayIn(A, away) {
  if (_gll.role !== 'host' || !A) return;
  A.away = away;
  if (away) return;
  if (typeof _gfs !== 'undefined') { _gfs.dirty = true; _gfs.forceTell = true; }
  if (typeof _glc !== 'undefined') { _glc.sentAt = 0; }
  if (typeof _ptw !== 'undefined' && _ptw.pets) for (const P of _ptw.pets) if (P.lf) P.lf.force = true;
  _gly.sumAt = 0; _gly.atAt = 0;
}
/** My own tab: hidden for a while means nobody is looking from here. Figures that went on walking while nothing was drawn are simply where they were going. */
function _glyVisible() {
  if (typeof document === 'undefined' || typeof _gll === 'undefined') return;
  if (document.hidden) { _gly.hiddenAt = Date.now(); return; }   // clock-ok: how long it has been hidden
  const hid = _gly.hiddenAt ? Date.now() - _gly.hiddenAt : 0; _gly.hiddenAt = 0; _gly.tickAt = 0;   // clock-ok: as above
  _gly.awaySaid = false; if (hid > GL_SYNC.stoodMs) gardenLookOver('hidden', hid); else if (hid && _gll.role === 'visit' && _glvLive()) gardenLiveFx('sync', 'back');
  for (const A of _gll.actors.values()) {
    if (A.tx == null) continue;
    const end = A.way && A.way.length ? A.way[A.way.length - 1] : [A.tx, A.ty];
    A.x = end[0]; A.y = end[1]; A.tx = null; A.ty = null; A.way = null; A.pace = 0;
    const th = A.then; A.then = null;
    if (th) { try { th(); } catch (e) { console.error('[garden-live]', e); } }
  }
}
if (typeof document !== 'undefined') document.addEventListener('visibilitychange', _glyVisible);
/* ---------- the line in the garden ---------- */
function _glyPaint(force) {
  if (typeof _gw === 'undefined' || !_gw.box || !_gw.box.isConnected) return;
  const now = Date.now(), guest = _gll.role === 'visit', host = _gll.role === 'host' && _glh.on;   // clock-ok: how long it has been quiet
  if (!force && now - _gly.paintAt < 900) return;
  _gly.paintAt = now;
  let say = '', tone = '', btn = '';
  if (guest && _glvLive()) {
    if (_glv.why === 'resume') { if (_glv.resumeAt && now - _glv.resumeAt > GL_SYNC.resumeSayMs) { say = 'Reconnecting…'; tone = 'is-wait'; } }   // (a brief drop is not worth a word)
    else if (typeof _glvUnseen === 'function' && _glvUnseen()) { say = 'Reconnecting…'; tone = 'is-wait'; }   // (their page is loading again, or has not got you yet)
    else if (_gly.catching) { say = 'Catching up…'; tone = 'is-wait'; }
    else if (_gly.heard && now - _gly.heard > GL_SYNC.slowMs) { say = 'Slow connection…'; tone = 'is-wait'; btn = 'refresh'; }
  } else if (guest && _glv.fid && _glv.why === 'lost') { say = 'Reconnecting…'; tone = 'is-wait'; }
  else if (guest && _glv.fid && (_glv.state === 'knocking' && !_glv.why || _glv.why === 'road' || _glv.why === 'unsent')) { let first = ''; try { first = typeof _gdvFirst === 'function' && _gdvFirst() || ''; } catch (e) { /* the plain word */ } say = first && first !== 'Your friend' ? `Connecting to ${first}…` : 'Connecting to your friend…'; tone = 'is-wait'; }   // (the garden is there and they are not, yet: said, so nobody stands in it wondering)
  else if (host) { const off = [..._gll.actors.values()].filter(A => A.offAt && now - A.offAt > 2500); if (off.length) { say = off.length === 1 ? `Reconnecting with ${String(off[0].n || 'your friend').split(/\s+/)[0]}…` : 'Reconnecting with your friends…'; tone = 'is-wait'; } }

  if (_gll.role !== 'visit' && _gly.stale) { btn = 'relay'; if (!say) say = 'Your connection to friends needs a quick update'; else say += '. Your connection to friends needs a quick update'; tone = tone || 'is-wait'; }
  // all is well: which road the two of you are on, small and quiet, and a button when it is the slow one
  let note = '';
  if (!say && (guest ? _glvLive() : host && _glhAnyone()) && typeof gardenRoad === 'function') {
    const R = gardenRoad();
    if (R) { say = R.text; tone = 'is-road' + (R.on ? ' is-direct' : ''); note = R.note; if (!R.on) btn = R.st === 'try' || now - (_gly.againAt || 0) < 4000 ? 'trying' : 'again'; }
  }
  const sig = say + '|' + tone + '|' + btn + '|' + note;
  const top = gardenMessageHost();
  let el = top ? top.querySelector(':scope > .gll-link') : null;
  if (!say) { if (el) el.remove(); _gly.sig = ''; return; }
  if (el && sig === _gly.sig) return;
  _gly.sig = sig;
  if (!el) { el = document.createElement('div'); el.className = 'gll-link'; el.setAttribute('role', 'status'); if (!top) return; top.prepend(el); }
  el.className = 'gll-link ' + tone; el.textContent = ''; el.title = note;
  const t = document.createElement('span'); t.textContent = say; el.appendChild(t);
  if (btn) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'gll-link-b';
    b.textContent = btn === 'relay' ? 'Update' : btn === 'again' ? 'Try again' : btn === 'trying' ? 'Trying…' : 'Refresh garden';
    if (btn === 'trying') b.disabled = true;
    b.onclick = (e) => { e.stopPropagation(); if (btn === 'relay') { if (typeof _frOpenRelaySettings === 'function') _frOpenRelaySettings(false); } else if (btn === 'again') { _gly.againAt = Date.now(); gardenRoadAgain(); if (note) gardenToast(note, { icon: 'link' }); _glyPaint(true); } else gardenLiveRefresh(); };   // clock-ok: spacing
    el.appendChild(b);
  }
}
/** Four times a second, from the fish's clock (which keeps going while the tab is hidden). */
function _glyTick() {
  const now = Date.now();   // clock-ok: spacing
  if (typeof _gll === 'undefined' || typeof _gw === 'undefined' || !_gw.on) return;
  _glvPendTick(now);   // (what I asked for here and have no answer to, and what I show ahead of the answer)
  if (!document.hidden) { if (_gly.tickAt && now - _gly.tickAt > GL_SYNC.stoodMs) gardenLookOver('stood', now - _gly.tickAt); _gly.tickAt = now; }   // (this page stood still, or this computer slept)
  if (typeof gardenDropTick === 'function') gardenDropTick();   // (build phase 1: where carried things lie, drawn, and told to friends: alone too)
  if (now - _gly.relayAt > GL_SYNC.relayMs) { _gly.relayAt = now; _gllApi('/api/relay').then((st) => { _gly.stale = !!(st && st.mine && st.stale); _glyPaint(true); }).catch(() => {}); }
  const hostLive = _gll.role === 'host' && _glh.on && _glhAnyone(), guestLive = _gll.role === 'visit' && _glvLive();
  if (guestLive && !_gly.liveAt) { _gly.liveAt = now; _gly.asks = 0; _gly.bad = 0; _gly.heard = 0; _gly.oldTold = false; }
  if (!guestLive) _gly.liveAt = 0;
  if (guestLive && !_glv.snap && now - _gly.liveAt > 2500) _glyNoSnap();
  if (!guestLive || _gll.actors.has(0)) _gly.whoAt = _gly.whoN = 0; else if (!_gly.whoAt) _gly.whoAt = now + 3000; else if (now >= _gly.whoAt) { _gly.whoAt = now + Math.min(60000, 6000 * 2 ** _gly.whoN++); _glvSend('me', _glvLook()); }   // (you are in their garden and they are not in it, whatever the reason: ask who is here, a little later each time. A friend must never stay unseen)
  // the pages' beats go by this clock too: a hidden tab's own timers can be a minute late
  if (_gll.role === 'visit' && _glv.fid && now - (_glv.beatAt || 0) >= GL_SYNC.beatMs && typeof _glvBeat === 'function') _glvBeat();
  if (_gll.role === 'host' && _glh.on && now - (_glh.beatAt || 0) >= GL_SYNC.beatMs && typeof _glhBeat === 'function') _glhBeat();
  const lineOut = !!(_gw.fishing && _gw.fishing.state && _gw.fishing.state !== 'idle');   // (a line that has ended leaves its record behind)
  if (guestLive && _gly.hiddenAt && !_gly.awaySaid && now - _gly.hiddenAt >= GL_SYNC.awayMs && !lineOut) { _gly.awaySaid = true; gardenLiveFx('sync', 'away'); }
  const looking = guestLive ? !(_gly.awaySaid && !lineOut) : hostLive && _glhLooking();
  if (hostLive) _glhWorldCheck();
  if (hostLive && looking && now - _gly.sumAt >= GL_SYNC.sumMs) {
    _gly.sumAt = now;
    _glhDiff();   // (what is still to go goes first)
    if (!_glyTooBig()) { const s = _glySum(_glyHostRows()); s.h2 = _glySum(_glyHostRows(true)).h; if (typeof gardenDropSum === 'function') s.h3 = gardenDropSum(gardenDropRows(_gdG())); const ac = _glhAmbientClock(); if (ac) s.ac = ac; _glhSend('all', 'sum', s); }   // (build phase 1: h3, where things lie)
  }
  if ((hostLive || guestLive) && looking && now - _gly.atAt >= GL_SYNC.atMs && !_gw.moving) {
    _gly.atAt = now;
    gardenLiveFx('sync', 'at', _glyAtBody());
  }
  if (guestLive && !_gly.oldTold && now - _gly.liveAt > GL_SYNC.oldHostMs && typeof _gfs !== 'undefined' && !_gfs.hostSeen && !_gly.heard) {
    _gly.oldTold = true;
    if (typeof _gllFeed === 'function') _gllFeed('Their Freeflo is older, so you each see your own fish. Ask them to update.');
  }
  if ((hostLive || guestLive) && typeof gartActDoingTick === 'function') gartActDoingTick();   // what you are doing, when it changes (94-garden-zz-7act-3sync.js)
  _glyPaint();
  const un = guestLive && typeof _glvUnseen === 'function' && _glvUnseen();
  if (un !== !!_gly.unseen) { _gly.unseen = un; if (typeof _glvHud === 'function') _glvHud(); }
}
