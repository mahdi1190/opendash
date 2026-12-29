/* ============================================================
   THE TRAVELLING FAIR with friends there (FUN-ROADMAP Phase 7, step 1; the plan's section 7). The host is the referee, as for contests
   (94-garden-live-7contest.js) and the kite (94-garden-wonder-c-kite.js): it hands out the carousel's horses, says which coconuts are
   down and keeps the day's bell board, and sends the whole state when it changes and every 10 s while anyone is at the fair. What moves
   on its own (the horses going round, the ducks) comes from the host's shared clock (`ac`), so nothing is streamed.
   The `fair` family of gl:fx, in the wire's own fields (lib/friends/live.mjs keeps only those):
     ride  guest -> host   i 'carousel', n the horse wanted (0..7): the host gives it, or the nearest free one
     off   guest -> host   i 'carousel', n the horse
     throw guest -> host   i 'coconut', n the coconut (0..4), ql 1 a knock-down: the first claim on a standing one wins
     bell  anyone          i 'bell', n the height (0..10): every screen sends the puck up; the host puts the best on the board
     hook  anyone          i 'ducks', n the duck (0..5): every screen lifts it
     state host only       i 'fair', v the visit, n the coconuts down (a mask 0..31), l [[slot, horse + 1 (0: none), the day's best ring]]
   Prizes go to each person's own bag on their own computer. Nothing a guest does here changes the host's bag or wallet.
   ============================================================ */
const _gflv = { sentAt: 0, hidden: new Set(), lastSig: '' };
function _gflHost() { return typeof _gll !== 'undefined' && _gll.role === 'host' && typeof _glh !== 'undefined' && _glh.on; }
function _gflGuest() { return typeof _gll !== 'undefined' && _gll.role === 'visit' && typeof _glvLive === 'function' && _glvLive(); }
function _gflMySlot() { return _gflGuest() ? _glv.w : 0; }
function _gflSend(e, o) { try { if (typeof gardenLiveFx === 'function') gardenLiveFx('fair', e, o); } catch (e2) { /* alone */ } }
/** The host's whole state (to everyone, or one friend who just came). */
function gardenFairLiveState(force, to) {
  if (!_gflHost() || !(typeof _glhAnyone === 'function' && _glhAnyone())) return;
  const P = _gfa.P; if (!P) return;
  const rows = new Map();
  for (const [i, s] of _gfg.horses) { const slot = s === 'me' ? 0 : s; rows.set(slot, [slot, i + 1, 0]); }
  for (const [s, best] of _gfg.board) { const slot = s === 'me' ? 0 : s; const r = rows.get(slot) || [slot, 0, 0]; r[2] = Math.max(0, Math.min(10, best)); rows.set(slot, r); }
  const body = { c: 'fair', e: 'state', i: 'fair', v: String(P.vn), n: _gfg.nutsDown & 31, l: [...rows.values()].slice(0, GL_PEOPLE) };
  const sig = JSON.stringify(body);
  if (!force && sig === _gflv.lastSig && performance.now() - _gflv.sentAt < FAIR_CAPS.beatMs) return;
  _gflv.lastSig = sig; _gflv.sentAt = performance.now();
  try { if (glFxOk(body)) return; _glhSend(to || 'all', 'fx', body); } catch (e) { /* alone */ }
}
/* ---------- what each screen sends ---------- */
/** A guest asks the host for a horse (true: asked; the state answers). The host keeps its own (returns false: ride at once). */
function gardenFairLiveRide(i) { if (!_gflGuest()) return false; _gflv.want = i; _gflv.wantAt = performance.now(); _gflSend('ride', { i: 'carousel', n: i }); return true; }
function gardenFairLiveOff(i) { if (_gflGuest()) _gflv.off = { n: i == null ? 0 : i, at: performance.now(), k: 0 }; if (_gflGuest()) _gflSend('off', { i: 'carousel', n: i == null ? 0 : i }); else if (_gflHost()) gardenFairLiveState(true); }
function gardenFairLiveThrow(n, hit) { if (_gflGuest()) { if (hit) _gflv.nut = { n, at: performance.now(), k: 0 }; _gflSend('throw', { i: 'coconut', n, ql: hit ? 1 : 0 }); } else if (_gflHost()) gardenFairLiveState(true); }
function gardenFairLiveBell(n) { if (_gflGuest() || _gflHost()) _gflSend('bell', { i: 'bell', n }); if (_gflHost()) { _gfg.board.set('me', Math.max(_gfg.board.get('me') || 0, n)); gardenFairLiveState(true); } }
function gardenFairLiveHook(n) { if (_gflGuest() || _gflHost()) _gflSend('hook', { i: 'ducks', n }); }
/* ---------- the host hears a guest (94-garden-live-4fx.js _gllFxPlay) ---------- */
function gardenFairHeard(A, ev) {
  if (!A || !ev || ev.c !== 'fair' || glFxOk(ev)) return;
  const n = Number(ev.n) || 0, e = ev.e;
  if (e === 'c4') { if (_gflHost() && typeof gardenFairC4Heard === 'function') gardenFairC4Heard(A, n); return; }   // (step 2: four in a row with a friend, 94-garden-zz-8fair-7four.js)
  if (e === 'bell') { if (A.w !== _gflMySlot()) _gfg.puck = { n, t0: performance.now() }; if (_gflHost()) { _gfg.board.set(A.w, Math.max(_gfg.board.get(A.w) || 0, n)); gardenFairLiveState(true); } return; }
  if (e === 'hook') { _gfg.duckLift = { i: n, t0: performance.now() }; return; }
  if (!_gflHost()) return;
  if (e === 'ride') {
    if (!_gfa.P || _gfa.P.phase !== 'open') { gardenFairLiveState(true, A.f); return; }
    for (const [i, s] of _gfg.horses) if (s === A.w) _gfg.horses.delete(i);
    let got = _gfg.horses.has(n) ? -1 : n;
    if (got < 0) for (let k = 1; k < 8 && got < 0; k++) for (const j of [(n + k) % 8, (n + 8 - k) % 8]) if (!_gfg.horses.has(j)) { got = j; break; }
    if (got >= 0) { _gfg.horses.set(got, A.w); if (typeof _gfgRedrawHorse === 'function') _gfgRedrawHorse(got); }
    gardenFairLiveState(true); return;
  }
  if (e === 'off') { for (const [i, s] of _gfg.horses) if (s === A.w) { _gfg.horses.delete(i); if (typeof _gfgRedrawHorse === 'function') _gfgRedrawHorse(i); } gardenFairLiveState(true); return; }
  if (e === 'throw') { if (ev.ql === 1 && !((_gfg.nutsDown >> n) & 1)) { if (typeof _gfgNutDown === 'function') _gfgNutDown(n, false); gardenFairLiveState(true); } return; }
}
/* ---------- a guest hears the host (94-garden-live-2visit.js, case 'fx') ---------- */
function gardenFairGuestState(ev, A) {
  if (!ev || ev.c !== 'fair' || glFxOk(ev)) return;
  if (ev.e === 'f4') { if (typeof gardenFairF4Guest === 'function') gardenFairF4Guest(ev); return; }   // (step 2: the host's board)
  if (ev.e === 'bell' || ev.e === 'hook') { if (A) gardenFairHeard(A, ev); return; }
  if (ev.e !== 'state') return;
  const me = _gflMySlot(), next = new Map(), boards = new Map();
  for (const r of ev.l || []) { if (r[1] > 0) next.set(r[1] - 1, r[0] === me ? 'me' : r[0]); if (r[2] > 0) boards.set(r[0] === me ? 'me' : r[0], r[2]); }
  // the horses: who is on which, drawn again where it changed; my own ride, when the host gave me one
  const was = new Map(_gfg.horses);
  const mine = [...next.entries()].find(([, s]) => s === 'me');
  if (_gfg.riding && _gfg.riding.pending) { if (mine && typeof _gfgRideOn === 'function') { const spot = _gfg.riding.spot; _gfg.riding = null; next.delete(mine[0]); _gfg.horses = new Map([...next]); _gfgRideOn(mine[0], spot); } else if (next.size >= 8 || performance.now() - _gfg.riding.t0 > 12000) { _gfg.riding = null; wdWhisper(next.size >= 8 ? 'Every horse is taken! Wait for the next turn.' : 'Nobody heard you over the organ. Try once more.', 4000); try { if (_ga.cur && _ga.cur.id === 'ride') gartActStop(true); } catch (e) { /* fine */ } } }
  if (!(_gfg.riding && _gfg.riding.i != null) && mine) { next.delete(mine[0]); if (!_gflv.off) gardenFairLiveOff(mine[0]); } else if (!mine) _gflv.off = null;   // (the host still has me on: I got off, and it is told again, or that horse would stay taken)
  if (_gfg.riding && _gfg.riding.i != null && !mine && !_gfg.riding.pending) next.set(_gfg.riding.i, 'me');
  _gfg.horses = next;
  for (let i = 0; i < 8; i++) if (String(was.get(i)) !== String(next.get(i)) && typeof _gfgRedrawHorse === 'function') _gfgRedrawHorse(i);
  // the coconuts: one the host says is down, falls here too
  const nd = (Number(ev.n) || 0) & 31; for (let i = 0; i < 5; i++) if ((nd >> i) & 1 && !((_gfg.nutsDown >> i) & 1)) _gfg.nutAnim.set(i, { kind: 'fall', t0: performance.now() });
  _gfg.nutsDown = nd; _gfg.nutsAt = performance.now(); if (_gflv.nut && (nd >> _gflv.nut.n) & 1) _gflv.nut = null;
  _gfg.board = boards;
  if (typeof _gfgPaintRow === 'function') _gfgPaintRow();
}
/* ---------- each tick: the host's beat; friends who ride are drawn on their horses, not standing by the step ---------- */
function gardenFairLiveTick(m, P) {
  if (_gflHost()) {
    // (a friend who left gets off)
    for (const [i, s] of _gfg.horses) if (s !== 'me' && !(_gll.actors && _gll.actors.has(s))) { _gfg.horses.delete(i); if (typeof _gfgRedrawHorse === 'function') _gfgRedrawHorse(i); }
    if (P && (P.phase === 'open' || P.phase === 'night') && _gfa.near) gardenFairLiveState(false);
  }
  else if (_gflGuest()) {   // (what was asked and not answered is asked again: a horse, a coconut knocked down. The host does each of them once)
    const now = performance.now(), Q = _gfg.riding, N = _gflv.nut; if (Q && Q.pending && now - _gflv.wantAt > 1500 && now - Q.t0 < 11000) { _gflv.wantAt = now; _gflSend('ride', { i: 'carousel', n: _gflv.want }); }
    const O = _gflv.off; if (O && Q) _gflv.off = null; else if (O && now - O.at > 1500) { if (O.k >= 5) _gflv.off = null; else { O.k++; O.at = now; _gflSend('off', { i: 'carousel', n: O.n }); } }
    if (N && now - N.at > 1500) { if (N.k >= 4) _gflv.nut = null; else { N.k++; N.at = now; _gflSend('throw', { i: 'coconut', n: N.n, ql: 1 }); } }
  }
  const riders = new Set(); if (typeof _gfgRidersDrawn !== 'function' || _gfgRidersDrawn()) for (const s of _gfg.horses.values()) if (s !== 'me') riders.add(s);   // (hidden only where their rider is drawn on the horse)
  try {
    if (typeof _gll !== 'undefined' && _gll.actors) for (const [w, A] of _gll.actors) {
      const hide = riders.has(w), was = _gflv.hidden.has(w); if (hide === was && !hide) continue;
      const n = A.root; if (!n) continue;
      if (n.target && typeof n.target.setAlpha === 'function') n.target.setAlpha(hide ? 0 : 1); else n.setAttribute('opacity', hide ? '0' : '1');
      if (hide) _gflv.hidden.add(w); else _gflv.hidden.delete(w);
    }
  } catch (e) { /* drawn as it is */ }
  void m;
}
/** The bell board's words: today's best here (you and the friends with you), and friends' bests this year from their snapshots. */
function gardenFairBoard() {
  const out = [];
  try { for (const [s, n] of _gfg.board) { const A = s === 'me' ? null : (_gll.actors && _gll.actors.get(s)); out.push({ name: s === 'me' ? 'You' : (A ? A.n : 'A friend'), n }); } } catch (e) { /* alone */ }
  for (const f of typeof gardenFairFriendBests === 'function' ? gardenFairFriendBests() : []) if (f.bell) out.push({ name: f.name, n: f.bell, year: true });
  return out.sort((a, b) => b.n - a.n).slice(0, 8);
}
