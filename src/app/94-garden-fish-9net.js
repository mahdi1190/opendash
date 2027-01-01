/* ============================================================
   THE LANDING NET: one has the rod, the other has the net, and the fish is for both. (Multiplayer first, 1 Jan 2027.)
   Beside a friend who is fishing you are offered "Hold the net". You stand by with it for as long as you stay near them; walk off and that is that.
   Each time their fish comes up (the last round, the bar half full) a ring closes round it on YOUR screen: press as it meets the net. Netted, it is landed there and
   then, whatever it was about to do, it is one quality better, and both of you have it: in the bag, in the book, held up. Miss, and there is time for another go while they still have it on.
   The rod never waits for the net: they can land it alone as ever, and then it is theirs alone.
   WHO DECIDES: the one with the rod says when the fish is up and has the last word on landing it; the one with the net says it is in. Three rows of the shared world (coSet):
     fnu.<rod's slot>   0 somebody is fishing here and knows about nets; n > 0 fish number n is up      said again every 15 s, gone after 40
     fnh.<rod's slot>   the slot of whoever has the net, plus one                                      said again every 5 s, gone after 13
     fnn.<rod's slot>   fish number n is in the net                                                    gone after 12 s
   A friend on a version before this says no fnu row, so nothing is offered. Lines break: the rows run out by themselves and the rod goes on.
     gardenFishNetRows(A)        the offer beside a friend (94-garden-zz-7reach.js)        gardenFishNetFrame(dt)   both sides, once a frame (94-garden-fish-3game.js)
     gardenFishNetKey(ev, down)  the press                                                 gardenFishNetCaught(A, ev)   their fish was landed: is it mine too?
     gardenCatchShare(A, ev) a fish landed by two goes into your bag and book as well (the second line uses it too: 94-garden-fish-8catch.js)
   ============================================================ */
const GNET = Object.freeze({ offer: 3.4, stay: 6.5, from: .5, beat: 1150, good: .15, again: 420 });
const _gnet = { of: null, saidAt: 0, up: 0, t0: 0, last: 0, in: 0, inAt: 0, el: null, missed: 0, rodAt: 0, rodOn: false, n: 0, ask: null, askAt: 0, askTo: 0 };
coOn('fnu', {}); coOn('fnh', {}); coOn('fnn', {});
/* Further off: one line, once in ten minutes, when you begin to fish. Join brings them to your side with the net in hand. */
withOn('net', { auto: false, name: () => 'a day by the water', ask: (r, who) => who + ' is fishing. Come and hold the net?', open: (r) => { const A = _gnetActor(r.by); r.leave(); if (A && A.w !== _gfsSlot()) gardenFishNetTake(A); } });
function _gnetAsk(now) {
  const r = _gnet.ask; if (r && (now > _gnet.askTo || r.others().some(q => q.st === 'in'))) { r.leave(); _gnet.ask = null; } if (_gnet.ask || now < _gnet.askAt || !withNear() || _gw.boat) return;
  _gnet.askAt = now + 600000; if ([..._gll.actors.keys()].every(w => { const A = _gnetActor(w); return A && _gnetFar(A) < 9; })) return;   // (who stands by has it on offer already)
  _gnet.ask = withStart('net'); _gnet.askTo = now + 27000;
}
function _gnetActor(w) { const A = typeof _gll !== 'undefined' && _gll.actors ? _gll.actors.get(w) : null; return A && !A.me && !A.stale && !A.away && Number.isFinite(A.x) && gardenFriendHere(A) ? A : null; }
function _gnetFar(A) { return Math.hypot(A.x - _gw.px, (A.y - _gw.py) * .8); }
/** You are the one with the net: for whom, or null. */
function gardenFishNetOn() { return _gnet.of == null ? null : _gnetActor(_gnet.of); }
function gardenFishNetRows(A) {
  if (!A || !coLinked() || _gnet.of === A.w || !A.fish || _gwFishBusy() || _gw.boat || !coGet('fnu.' + A.w) || _gnetFar(A) > GNET.offer) return [];
  const has = coNum('fnh.' + A.w); if (has && has - 1 !== _gfsSlot()) return [];   // (somebody has it already)
  return [{ key: 'net:' + A.w, src: 'net:' + A.w, act: 'net', words: 'Hold the net for ' + (A.n || 'your friend'), icon: 'fish', name: A.n || 'your friend', x: A.x, y: A.y, promptY: A.y - 2.2, pri: 1.1, run: () => gardenFishNetTake(A) }];
}
function gardenFishNetTake(A) {
  gardenFishNetLeave(); _gnet.of = A.w; _gnet.saidAt = 0; _gnet.in = 0; _gnet.up = 0; try { gardenB2PickTool('net'); } catch (e) { /* as you are */ }
  gardenToast('You have the net. When the fish comes up, press as the ring meets it.', { icon: 'fish' }); return true;
}
function gardenFishNetLeave() {
  _gnetRing(null); if (_gnet.of == null) return; if (coNum('fnh.' + _gnet.of) === _gfsSlot() + 1) coDel('fnh.' + _gnet.of); _gnet.of = null; _gnet.up = 0; _gnet.in = 0;
}

/* ---------- the rod's side ---------- */
function _gnetRod(now) {
  const F = _gw.fishing, mine = _gfsSlot(), busy = _gwFishBusy() && F.state !== 'help';
  if (!busy) { if (_gnet.ask) { _gnet.ask.leave(); _gnet.ask = null; } if (_gnet.rodOn) { _gnet.rodOn = false; coSet('fnu.' + mine, 0, { ttl: 40 }); } return; }
  const R = _gw.reel; if (!_gnet.rodOn || now - _gnet.rodAt > 15000) { _gnet.rodOn = true; _gnet.rodAt = now; coSet('fnu.' + mine, R && R.netUp || 0, { ttl: 40 }); }
  if (!F.plan.contest) _gnetAsk(now);
  if (F.state !== 'reel' || !R || R.helper || F.plan.contest) return;
  const w = coNum('fnh.' + mine) - 1, A = w >= 0 && w !== mine ? _gnetActor(w) : null; if (!A) return;
  const who = A.n || 'Your friend';
  if (!R.netUp) { if (R.round < R.rounds || R.rest > 0 || R.p < GNET.from) return; R.netUp = ++_gnet.n; _gnet.rodAt = now; coSet('fnu.' + mine, R.netUp, { ttl: 40 }); R.note = 'It is up. ' + who + ' has the net.'; R.noteTo = R.t + 2.5; return; }
  if (coNum('fnn.' + mine) === R.netUp) { F.net = w; _gwFishLand({ perfect: R.perfect, net: 1, mate: w }); }
}

/* ---------- the net's side ---------- */
function _gnetNet(now) {
  const A = gardenFishNetOn(); if (_gnet.of == null) return;
  if (!A || !coLinked() || _gnetFar(A) > GNET.stay || _gwFishBusy() || _gw.boat) { gardenFishNetLeave(); return; }
  if (now - _gnet.saidAt > 5000) {
    const has = coNum('fnh.' + A.w); if (_gnet.saidAt && has && has !== _gfsSlot() + 1) { _gnetRing(null); _gnet.of = null; return; }   // (two reached for it: the last one has it)
    _gnet.saidAt = now; coSet('fnh.' + A.w, _gfsSlot() + 1, { ttl: 13 });
  }
  const n = A.fish && A.fish.state === 'reel' ? coNum('fnu.' + A.w) : 0;
  if (n !== _gnet.up) { _gnet.up = n; _gnet.t0 = now + 500; if (n) { gardenSfx('splash'); try { Vale3D.face('me', A.fish.bx, A.fish.by, .6); } catch (e) { /* as you stand */ } } }
  _gnetRing(n && _gnet.in !== n ? A : null, now);
}
/** How far the ring is from the net: 1 wide open .. 0 on it. */
function _gnetBeat(now) { const u = (now - _gnet.t0) / GNET.beat; return u < 0 ? 1 : 1 - (u - Math.floor(u)); }
function _gnetRing(A, now) {
  let el = _gnet.el; if (!A) { if (el) { el.remove(); _gnet.el = null; } return; }
  const box = _gdgBox(); if (!box) return;
  if (!el || !el.isConnected) { el = _gnet.el = document.createElement('button'); el.type = 'button'; el.className = 'gd-netring'; el.setAttribute('aria-label', 'Net the fish: press as the ring meets the net'); el.innerHTML = '<i></i><b></b><span>Net it</span>'; el.onpointerdown = (ev) => { ev.stopPropagation(); ev.preventDefault(); _gnetPress(); }; box.appendChild(el); }
  const p = A.fish && _ghProject(A.fish.bx, A.fish.by), W = box.clientWidth, H = box.clientHeight, x = p && !p.behind ? Math.max(80, Math.min(W - 80, p.x)) : W / 2, y = p && !p.behind ? Math.max(90, Math.min(H - 170, p.y)) : H * .4;
  el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`; const k = _gnetBeat(now); el.firstChild.style.transform = `scale(${(1 + k * 1.9).toFixed(3)})`; el.firstChild.style.opacity = (1 - k * .65).toFixed(2); el.classList.toggle('is-near', k <= GNET.good || k >= 1 - GNET.good * .6); el.classList.toggle('is-miss', now < _gnet.missed);
}
function _gnetPress() {
  const now = performance.now(), A = gardenFishNetOn(); if (!A || !_gnet.up || _gnet.in === _gnet.up || now < _gnet.t0 || now - _gnet.last < GNET.again) return; _gnet.last = now;
  const u = (now - _gnet.t0) / GNET.beat, e = Math.abs(u - Math.round(u)), ok = Math.round(u) > 0 && e <= GNET.good; _gwNetAir(); gardenSfx('swing');
  if (!ok) { _gnet.missed = now + 380; gardenMessage('Just missed it. Wait for the ring.', { ambient: true, source: 'net', icon: 'fish' }); return; }
  _gnet.in = _gnet.up; _gnet.inAt = now; coSet('fnn.' + A.w, _gnet.up, { ttl: 12 }); gardenSfx('splash'); _gnetRing(null);
}
/** The button, or Enter, while you have the net and their fish is on: a press too early is not a swing at the air. */
function gardenFishNetKey(ev, down) {
  const k = ev.key; if (_gnet.of == null || k !== 'e' && k !== 'E' && k !== 'Enter' && k !== ' ') return false; const A = gardenFishNetOn(); if (!A || !A.fish || A.fish.state !== 'reel') return false;
  ev.preventDefault(); if (down && !ev.repeat) { if (_gnet.up) _gnetPress(); else gardenMessage('Not yet. Wait till it comes up.', { ambient: true, source: 'net', icon: 'fish' }); } return true;
}
function gardenFishNetFrame() {
  if (!_ow.role) { if (_gnet.of != null || _gnet.el) { _gnetRing(null); _gnet.of = null; } _gnet.rodOn = false; return; } const now = performance.now(); _gnetRod(now); _gnetNet(now);
}

/* ---------- one result ---------- */
/** They landed a fish: if it was in your net it is yours as well. True when it was. */
function gardenFishNetCaught(A, ev) { if (_gnet.of !== A.w || !_gnet.in || performance.now() - _gnet.inAt > 9000) return false; _gnet.in = 0; _gnet.up = 0; return gardenCatchShare(A, ev); }
/** A fish two people landed, in the other one's bag and book: the same kind, size and quality. */
function gardenCatchShare(A, ev) {
  const def = gardenFishDef(ev.i); if (!def || def.cat !== 'fish' || typeof gardenContestLive === 'function' && gardenContestLive('fish')) return false;
  const r = gardenCatchFish({ id: def.id, def, cm: Number(ev.n) || 0, v: ev.v || '' }, { q: Math.max(0, Math.min(3, ev.ql | 0)) }); if (!r.ok) return false;
  setTimeout(() => {
    gardenCatchMoment('fish', def.id, { cm: r.cm, q: r.q, isNew: r.isNew, record: r.record, v: r.v, tell: false }); gardenSfx('catch', { rare: !!r.isNew || !!r.record });
    const name = (r.v ? gardenSpecName('fish', def.id, r.v) : def.name).toLowerCase(); _gwCatchCard({ svg: gardenCatchSvg('fish', def.id, 64, { uid: 'cc', v: r.v }), newV: !!(r.spec && r.spec.newVariant), name: `You two caught ${_gscA(name)}!`, sub: `${r.cm} cm${r.q ? ' · ' + gardenQuality(r.q).label : ''}. One for you, one for ${A.n || 'your friend'}.`, q: r.q, isNew: r.isNew, record: r.record, rare: ['rare', 'epic', 'legendary'].includes(def.rarity), open: 'fish', ms: 5200, item: gardenFishKey(def.id, r.q || 0) });
  }, 350); return true;
}
/** What a fish landed by two brings, said by the page with the rod, once: the finer and the rarer the more. */
function gardenFishTwoWin(w, r) { gardenWin({ game: 'fish-two', round: _gdUid('ft'), good: Math.min(1, .3 + ['common', 'uncommon', 'rare', 'epic', 'legendary'].indexOf(r.def.rarity) * .13 + (r.q || 0) * .12), won: true, with: [w], tell: true }); }
/** On the rod's screen: the friend who helped holds theirs up too. */
function gardenFishNetShown(w, r) {
  const A = _gnetActor(w), spec = A && gardenMomentSpec('fish', r.def.id, { cm: r.cm, q: r.q, v: r.v }); if (!spec) return '';
  try { document.dispatchEvent(new CustomEvent('opendash:grow', { detail: { do: 'held', who: w, id: 'fish|' + r.def.id, ms: gardenMomentMs(spec), cm: r.cm } })); } catch (e) { /* only to look at */ } return A.n || 'your friend';
}
