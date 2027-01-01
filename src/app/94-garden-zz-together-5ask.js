/* ============================================================
   ASKED ALONG (multiplayer first, 1 Jan 2027): things that have an engine of their own (the villagers' games, what is on at the board, a walk with one of
   the folk, following somebody) ask a friend by the one shared line (94-garden-live-9with.js), wherever that friend is. The engine keeps its rules, its
   host and its pay; the shared round is only the asking: it begins when I am in such a thing, whoever of us began it, and goes when I am out of it.
     askTie(kind, o)        o: withOn's words, and now() -> { id, w, room, go } for what I am in at this moment, or null. w: the 'what'. room: may somebody
                            still come in? go: has it begun? (who is asked then reads that there is room)
     askHolds(kind, what, secs)   should a beginning wait a moment? Somebody is on the way, or was asked only just now. Never long.
     askElse(kind, what, f)       f, when no line came for it (the friend who began it has an older version)
   Saved: nothing. Costs: one look twice a second, and only while somebody is here.
   ============================================================ */
const _ask = { T: [] };
function askTie(kind, o) { withOn(kind, Object.assign({ auto: false }, o)); _ask.T.push({ kind, now: o.now, no: o.no, id: '', r: null, off: false }); }
function _askTick() {
  for (const t of _ask.T) {
    if (!t.r && !coLinked()) continue; let q = null; try { q = t.now(); } catch (e) { console.error('[ask] ' + t.kind, e); }
    if (t.r && (!q || q.id !== t.id || t.r.dead || t.r.res)) { if (!t.r.dead && !t.r.res) t.r.leave(); t.r = null; }
    if (!q) { t.id = ''; for (const r of [..._with.mine]) if (r.kind === t.kind && r.in && !r.dead) { r.askT = r.askT || performance.now(); const age = performance.now() - r.askT, me = r.seats.get(r.mew); if (age > 1500 && !r.askO && me && me.st === 'i') { r.askO = true; try { _with.K.get(t.kind).open(r); } catch (e) { console.error('[ask] ' + t.kind, e); } } /* (the same thing again, straight after the last: they have a seat on the line and are not in the thing itself) */ if (age > 15000) r.leave(); } continue; }   // (came by the line, and it was over before they were in)
    if (q.id !== t.id) { t.id = q.id; t.off = false; }
    if (!t.r && coLinked() && (withFind(t.kind, q.w) || q.room && !t.off && withNear())) t.r = withStart(t.kind, q.w);
    const r = t.r; if (!r) continue; if (q.go && r.ph === 'a') r.go(0); const no = r.who().some(p => !p.me && p.st === 'no');
    if (no && t.no && !t.off && !r.others().length) { t.off = true; try { t.no(q); } catch (e) { console.error('[ask] ' + t.kind, e); } }
    if (!q.room && !r.others().some(p => p.here && p.st === 'coming')) { r.end(0); t.r = null; t.off = t.off || no; }   // (too late for anybody: the line goes. Asked again when there is room again, but not who said no)
  }
}
if (typeof document !== 'undefined') setInterval(_askTick, 500);
function askHolds(kind, what, secs) { const r = withFind(kind, what); if (!r || !coLinked()) return false; const L = r.others(); if (L.some(q => q.here && q.st === 'coming')) return secs < 22; return secs < 9 && !L.some(q => q.st === 'in') && !r.who().some(q => q.st === 'no'); }
function askElse(kind, what, f) { setTimeout(() => { if (!withFind(kind, what)) f(); }, 1800); }
/** What they have joined may be told to this page a moment after they are there: f() until it is true, a few seconds. */
function _askSoon(f, n) { let ok = false; try { ok = f(); } catch (e) { console.error('[ask]', e); } if (!ok && (n || 0) < 12) setTimeout(() => _askSoon(f, (n || 0) + 1), 400); }

/* ---------- what is on at the board: w = the game and the town's number ---------- */
const _askPlay = (w) => { const k = String(w).lastIndexOf('_'); return { g: String(w).slice(0, k), i: Number(String(w).slice(k + 1)) }; };
askTie('play', {
  name: (w) => { const q = _askPlay(w), G = VENUE_GAMES[q.g], T = playTown(q.i); return (G ? G.name : 'a game') + (T ? ', in ' + T.name : ''); },
  now: () => { const R = playRound(); return R && vnMe(R) >= 0 && R.ph !== 'end' ? { id: R.i, w: R.g + '_' + R.i.split(':')[1], room: vnRoom(R), go: R.ph === 'play' } : R && vnMe(R) >= 0 && _ask.T[0].r ? { id: R.i, w: R.g + '_' + R.i.split(':')[1], room: true, go: true } : null; },
  no: (q) => { const R = vnRound(q.id); if (R && R.ph === 'open' && vnMe(R) >= 0) vnReady(R.i, 1); },   // (they would rather not: it begins, nobody waits)
  open: (r) => { const q = _askPlay(r.what), i = 'out-' + q.g + ':' + q.i; _askSoon(() => { if (!vnRound(i)) return false; playJoin(i); return true; }); },
});

/* ---------- the villagers' games: w = the game ---------- */
askTie('vg', {
  name: (w) => (VALE_GAMES[w] ? VALE_GAMES[w].name : 'a game'),
  now: () => { const s = _vgMeSlot(), R = _vgHostSide() ? _vgm.R : null, G = R ? null : _vgm.G; if (R) { const p = R.people.get(s); return p && !p.left && R.phase !== 'result' ? { id: R.i, w: R.game, room: R.phase === 'gather' || !!R.I.late, go: R.phase === 'play' } : null; } return G && G.joined && !G.over && !G.ended ? { id: G.i, w: G.game, room: !G.phase || !!G.I.late, go: G.phase === 2 } : null; },
  open: (r) => _askSoon(() => { if (_vgHostSide()) { const R = _vgm.R; if (!R || R.game !== r.what) return false; _vgJoinMe(); return true; } const G = _vgm.G; if (!G || G.game !== r.what || G.over) return false; _vgGuestJoin(); return true; }),
});

/* ---------- a walk with one of the folk: w = who ---------- */
const _askFolk = (id) => (typeof _vfg !== 'undefined' && _vfg.V.get(id)) || p3V(id), _askBeside = (id) => { const V = _askFolk(id); return V && Number.isFinite(V.x) ? 'g:' + Math.round(V.x * 10) + ':' + Math.round(V.y * 10) + ':0' : ''; };
askTie('walk', {
  name: (w) => 'a walk with ' + p3Lower(w), ask: (r, who) => `${who} is off for a walk with ${p3Lower(r.what)}. Come along?`, late: (r, who) => `${who} is out walking with ${p3Lower(r.what)}. Come along?`,
  now: () => { if (!(_p3.m && _p3.m.visit)) { const W = _p3w.W; return W && W.me ? { id: W.id, w: W.id, room: true, go: true } : null; } for (const [id, g] of _p3w.guest) if (g.joined && performance.now() - g.t < 60000) return { id, w: id, room: true, go: true }; return null; },
  bring: (r) => { const at = _askBeside(r.what); return at ? withBring(at) : false; }, open: (r) => _askSoon(() => p3WalkAlong(r.what)),
});

/* ---------- following somebody through the lanes: w = whom ---------- */
askTie('crf', {
  name: () => 'following somebody', ask: (r, who) => `${who} is following somebody through the lanes. Two are harder to notice than one.`, late: (r, who) => `${who} is following somebody through the lanes. Two are harder to notice than one.`,
  now: () => { const T = _cr.task; return T ? { id: T.key, w: T.key, room: true, go: true } : null; },
  open: (r) => _askSoon(() => !!_cr.task || !!coGet('crf.s') && crFollow(r.what, true)),
});

/* ---------- the bunting over a birthday's door: w = whose. One holds each end, and up it goes when both stand there ---------- */
withOn('bunt', {
  auto: false, name: () => 'the bunting', ask: (r, who) => `${who} is putting up the bunting for ${p3Lower(r.what)}. Will you take the other end?`, late: (r, who) => `${who} is putting up the bunting for ${p3Lower(r.what)}. Will you take the other end?`,
  open: (r) => { const m = _p3M(), door = m && _p3bDoor(r.what, m), P = door && _p3bPosts(door); if (!P) { r.leave(); return; } p3Toast('Take this end, and up with it!', 'feather'); gardenWalkToPoint({ x: P[1].x + .2, y: P[1].y + .3 }, () => { if (!r.in) return; r.put('end', 1); gartEmoteRun('cheer', { quiet: true }); }, { radius: .6 }); r.on((what) => { if (what === 'over' && r.res && r.res.n === 1) _p3bBuntPaid(r.what, true); }); setTimeout(() => { if (r.in && !r.res) r.put('end', 1); }, 9000); },   // (something in the way: near is near enough)
});
