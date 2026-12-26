/* ============================================================
   WET SPONGES (3.1): whenever somebody (a friend, or one of the folk) has their head and hands in the stocks, anyone near may throw a wet
   sponge at them, as at any village fete. By kind: every set of stocks. The thrower's screen decides where it lands and tells the others:
   gl:fx p3 { e: 'sponge', i: 'friend' or the villager, n: 0 over the top, 1 the woodwork, 2 square in the face }. src/vale3d/78-sponge.js
   draws it. Five in the face in a row is written in the journal, once.
   ============================================================ */
const _p3sg = { at: 0, row: 0, who: '', best: 0 };
const P3_SPONGE = Object.freeze({ near: 5.6, gapMs: 1000, words: 'Throw a wet sponge',
  over: Object.freeze(['Over the top. A hedge got it.', 'High. Somebody’s washing will need doing again.', 'It went a long way, in the wrong direction.']),
  wood: Object.freeze(['The woodwork took that one.', 'A solid hit on the stocks.', 'Close enough to flinch at.']),
  face: Object.freeze(['Square in the face.', 'Right on the nose.', 'That one went up the sleeve as well.']),
  folk: Object.freeze(['“I volunteered for this,” says {n}.', '“Colder than last year,” says {n}.', '“Is that the good sponge?” asks {n}.', '“My mother is watching,” says {n}.']),
  you: Object.freeze(['Over your head. You felt the wind of it.', 'It hit the wood. You got the drips.', 'Square in the face. It is very cold.']) });
/** Who is in the stocks near (x, y): { id, w (a friend's slot), name, x, y }, the nearest. mine: count yourself too. */
function p3SpongeTarget(x, y, mine) {
  const out = [], near = (o) => { const d = Math.hypot(o.x - x, o.y - y); if (d < P3_SPONGE.near && d > 0.9) out.push([d, o]); }, on = (w) => w === 'p-stocks' || w === 'p2-stocks';
  if (typeof _gll !== 'undefined' && _gll.actors) for (const A of _gll.actors.values()) if (!A.me && !A.away && !A.rm && Number.isFinite(A.x) && on(A.actId || A.actWant)) near({ id: 'friend', w: A.w, name: A.n, x: A.x, y: A.y });
  if (typeof _vfr !== 'undefined' && _vfr.on) { for (const V of _vfr.list || []) if (!V.inside && V.x != null && V.arrived && (on(_vfrWorkWord(V.entry)) || V.visit && V.visit.arr && on(V.visit.word))) near({ id: V.id, name: p3Name(V.id), x: V.x, y: V.y }); }
  else if (typeof _vfg !== 'undefined' && _vfg.V) for (const [id, V] of _vfg.V) if (on(V.a)) near({ id, name: p3Name(id), x: V.x, y: V.y });
  if (mine && typeof _ga !== 'undefined' && _ga.cur && _ga.cur.doing && on(_ga.cur.id)) near({ id: 'me', name: 'you', x: _gw.px, y: _gw.py });
  return out.length ? out.sort((a, b) => a[0] - b[0])[0][1] : null;
}
const _p3sgPick = (L) => L[Math.floor(Math.random() * L.length)];
function _p3sgShow(from, T, n) { try { if (window.Vale3D && Vale3D.sponge) Vale3D.sponge(from, T, n); } catch (e) { console.error('[p3folk] sponge', e); } setTimeout(() => { try { gardenSfx(n ? 'splash' : 'plop'); } catch (e) { /* quiet */ } }, 560); }
function p3SpongeThrow() {
  const now = performance.now(); if (now - _p3sg.at < P3_SPONGE.gapMs) return; const T = p3SpongeTarget(_gw.px, _gw.py); if (!T) return; _p3sg.at = now;
  const d = Math.hypot(T.x - _gw.px, T.y - _gw.py), q = Math.random(), n = q < 0.72 - d * 0.07 ? 2 : q < 0.88 ? 1 : 0; _gw.face = T.x < _gw.px ? -1 : 1;
  _p3sgShow({ me: true, x: _gw.px, y: _gw.py }, T, n); p3Fx('sponge', { i: T.id, n });
  setTimeout(() => {
    const said = n === 2 ? _p3sgPick(P3_SPONGE.face) + (T.id !== 'friend' ? ' ' + _p3sgPick(P3_SPONGE.folk).replace('{n}', p3Lower(T.id)) : '') : _p3sgPick(n ? P3_SPONGE.wood : P3_SPONGE.over); gardenMessage(said, { ms: 2600 });
    const who = T.id + (T.w || ''); _p3sg.row = n === 2 && _p3sg.who === who ? _p3sg.row + 1 : n === 2 ? 1 : 0; _p3sg.who = who;
    if (n === 2) p3Xp('sponge', 1); if (_p3sg.row === 5) { try { const g = _gdG(); if (!g.seen['p3.sponge5']) { g.seen['p3.sponge5'] = _gdToday(); _gdSave(); p3Toast('Five in the face, one after another. They are asking for a towel.', 'award'); p3Grant('sponge5', { coins: 60 }); } } catch (e) { /* only a boast */ } }
  }, 640);
}
p3On('rows', (px, py) => {
  if (typeof _gw === 'undefined' || _gw.boat || _gw.inRoom || (typeof gardenGameBusy === 'function' && gardenGameBusy()) || (_ga.cur && _ga.cur.doing)) return [];
  const T = p3SpongeTarget(px, py); return T ? [{ key: 'p3s-throw', act: 'p3', src: 'p3s:' + T.id + (T.w || ''), run: p3SpongeThrow, words: P3_SPONGE.words, x: T.x, y: T.y, promptY: T.y - 2.2, pri: 1.2 }] : [];
});
/** A friend threw one: at whoever is in the stocks nearest them, on every screen. */
p3On('heard', (A, ev) => {
  if (!A || !Number.isFinite(A.x)) return; const n = Math.max(0, Math.min(2, Number(ev.n) || 0)), T = p3SpongeTarget(A.x, A.y, true); if (!T) return;
  _p3sgShow({ w: A.w, x: A.x, y: A.y }, T, n); if (T.id === 'me') setTimeout(() => gardenMessage(P3_SPONGE.you[n], { ms: 2600 }), 640);
}, 'sponge');
