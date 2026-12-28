/* ============================================================
   TWO OF YOU: what you do with a friend and not at them. A hug, a dance, an arm round the shoulder to look at something, two mugs of
   beer, a handshake nobody else knows, and rock, paper, scissors for whose round it is.
   You walk up, both do their half (src/vale3d/79-zboth.js), and everybody who is there sees the same two people do it: one short word
   on the wire (an `em` with c 'do'), sent once. Either of you walking off ends it, for everybody.
     gardenBothDo(kind, A)      A: a friend's row of _gll.actors
     gardenBothNear()           the friends close enough to walk up to, nearest first
     gardenBothHeard(A, ev)     true when the word was one of these
   ============================================================ */
const GARDEN_BOTH = Object.freeze({
  hug: { name: 'Hug', icon: 'heart', far: .5 }, dance: { name: 'Dance', icon: 'music', far: .55 }, arm: { name: 'Arm round', icon: 'users', far: .5 }, toast: { name: 'Raise a mug', icon: 'beer', far: .85 },
  whirl: { name: 'Whirl', icon: 'refresh-cw', far: .8 }, shake: { name: 'Secret shake', icon: 'handshake', far: .75 }, fist: { name: 'Fist bump', icon: 'zap', far: .8 }, rps: { name: 'Rock, paper', icon: 'scissors', far: 1 },
});
const _bo = { on: null };
function _boMe() { return typeof _glHandsMe === 'function' ? _glHandsMe() : 0; }
function gardenBothNear() {
  if (typeof _gll === 'undefined' || !_gll.role || typeof _gw === 'undefined' || !_gw.on) return [];
  const me = _boMe(), L = []; for (const A of _gll.actors.values()) { if (A.w === me || A.me || A.away || A.stale || !Number.isFinite(A.x) || !gardenFriendHere(A)) continue; const d = Math.hypot(A.x - _gw.px, (A.y - _gw.py) * .8); if (d < 9) L.push([d, A]); }
  return L.sort((a, b) => a[0] - b[0]).map(q => q[1]);
}
function gardenBothDo(kind, A) {
  const K = GARDEN_BOTH[kind]; if (!K || !A || !(window.Vale3D && Vale3D.both)) return;
  if (typeof _gw.boat !== 'undefined' && _gw.boat || typeof _gwFishBusy === 'function' && _gwFishBusy()) return;
  const dx = _gw.px - A.x, dz = (_gw.py - A.y) * .8, d = Math.hypot(dx, dz) || 1, k = K.far / d, go = d > K.far + .5 ? { x: A.x + dx * k, y: A.y + dz * k / .8 } : null;
  const act = () => {
    if (!_gll.actors.get(A.w)) return; if (Math.hypot(A.x - _gw.px, (A.y - _gw.py) * .8) > 2.3) { gardenToast((A.n || 'Your friend') + ' has walked on.', { icon: 'footprints' }); return; }
    const pick = () => 'rps'[Math.floor(Math.random() * 3)], e = kind === 'rps' ? 'rps-' + pick() + pick() : kind;
    _boSend({ c: 'do', e, to: A.w }); _boShow(e, 'me', A.w, A);
  };
  if (go) gardenWalkToPoint(go, act, { radius: 1.6 }); else act();
}
function _boSend(o) { if (_gll.role === 'visit') _glvSend('em', o); else if (typeof _glhSend === 'function') _glhSend('all', 'em', o); }
/** a, b: 'me' or a slot. other: whoever of the two is not you, when you are one of them. */
function _boShow(e, a, b, other) {
  const kind = e.slice(0, 3) === 'rps' ? 'rps' : e, mine = a === 'me' || b === 'me', V = window.Vale3D; if (!V || !V.both) return;
  if (mine) { _gw.path = []; _gw.then = null; if (typeof gartEmoteStop === 'function') gartEmoteStop(); if (typeof petLifeEvent === 'function') petLifeEvent('emote-' + (kind === 'dance' || kind === 'whirl' ? 'dance' : 'clap')); }
  const o = { end: kind === 'rps' ? e.slice(4) : '', done: (whole) => { if (!mine) return; const told = !_bo.on; _bo.on = null; if (!whole && !told) _boSend({ c: 'do', e: 'done', to: a === 'me' ? b : a }); if (whole && kind === 'rps') _boScore(o.end, a === 'me', other); } };
  if (V.both(kind, a, b, o) && mine) { _bo.on = { kind, a, b }; if (_ga.el) _ga.el.hidden = true; }
}
/** Rock, paper, scissors: both screens say the same thing, each from its own side. */
function _boScore(end, first, other) {
  const W = { r: 'rock', p: 'paper', s: 'scissors' }, mine = end[first ? 0 : 1], theirs = end[first ? 1 : 0], n = (other && other.n) || 'Your friend', won = 'rs sp pr'.split(' ').includes(mine + theirs);
  gardenToast(mine === theirs ? `Both ${W[mine]}. Again.` : won ? `Your ${W[mine]}, ${n}’s ${W[theirs]}. The round is on them.` : `${n}’s ${W[theirs]}, your ${W[mine]}. The round is on you.`, { icon: 'scissors' });
}
function gardenBothHeard(A, ev) {
  const e = String(ev.e || ''), kind = e.slice(0, 4) === 'rps-' ? 'rps' : e, me = _boMe();
  if (e === 'done') { if (window.Vale3D && Vale3D.bothEnd) { if (ev.to === me) _bo.on = null; Vale3D.bothEnd(A.w); } return true; }
  if (!GARDEN_BOTH[kind]) return false;
  const to = ev.to === me ? 'me' : ev.to, t0 = performance.now(); let lx = A.x, ly = A.y;
  // their last steps toward you are still being walked here: a moment, until they stand
  const wait = () => { const now = performance.now(), moved = Math.hypot(A.x - lx, A.y - ly) > .01; lx = A.x; ly = A.y; if (moved && now - t0 < 900 || now - t0 < 90) { setTimeout(wait, 60); return; } _boShow(e, A.w, to, A); }; wait(); return true;
}
if (typeof _gsSfx !== 'undefined') _gsSfx.clink = (c, o, t, R) => { for (const [f, p, d] of [[2310, .1, .5], [3480, .05, .34], [5210, .028, .2]]) _gsTone(c, o, t, { type: 'sine', f: f * (1 + (R() - .5) * .02), a: .001, d, peak: p }); _gsTone(c, o, t, { type: 'triangle', f: 320, f2: 210, a: .002, d: .06, peak: .08, lp: 1200 }); };
