/* ============================================================
   THE GAME'S SIDE OF THE 3D WORLD'S DOINGS (src/vale3d/76..79). The game goes in at doors, opens shops, holds up catches and opens
   chests as it always has; while the 3D garden is what you see, each of those is handed to it to show first. Everything here falls
   straight through to the game's own function when the 3D world is not on, and a moment that is skipped still ends the same way.
   ============================================================ */
/* eslint-disable no-func-assign, no-global-assign */
Promise.resolve().then(function gardenVale3dVerbs() {                      // after the whole app script has run, so every function is the last one of its name
  const V3 = () => { try { return window.GardenVale3D && GardenVale3D.on() && window.Vale3D && Vale3D.goIn ? Vale3D : null; } catch (e) { return null; } };
  // (70-world.js stands up the old drawing of anything with no model yet, and asks for it by this name)
  if (typeof gardenDecorArt === 'undefined' && typeof _gdaDecor === 'function') window.gardenDecorArt = (def, o) => { const s = _gdaDecor(def, o || {}); return def.layer === 'ground' ? `<g transform="scale(1 1.3333)">${s}</g>` : s; };
  const wrap = (f, fn) => typeof f === 'function' ? fn(f) : f;
  const doorOf = (V, id, P) => { const d = V.doors[id]; return d && d.y - V.height(d.at[0], d.at[1] / V.ZS) < .8 ? d : P ? V.doorNear(P.x, P.y, 2.2) || V.wayIn(P.x, P.y) : null; };
  if (typeof gardenRoomGo === 'function') gardenRoomGo = wrap(gardenRoomGo, (go0) => function (R, here) {
    const V = V3(); if (!V || !R) return go0(R, here); const hold = () => !V.roomReady(R.id), ahead = (near) => _grmAheadOf(V, R, near);   // (the room is made while the door swings: 66b-inside-ahead.js)
    if (!gardenMotionOn()) { if (R.shut && !gpVisiting() && R.shut(gardenHere()) || !_grmMayEnter() || V.verbs.going || !V.roomAhead) return go0(R, here); ahead(); gardenRoomTellAhead(R); V.goIn(null, { hold, then() { V.verbs.inside = null; go0(R, here); if (!GardenNative.inRoom()) gardenRoomTellBack(R); } }); return undefined; }
    const P = _grmDoorPt(R), why = !gpVisiting() && R.shut ? R.shut(gardenHere()) : '', d = doorOf(V, R.at || (R.museum ? 'lake-hall' : ''), P || { x: _gw.px, y: _gw.py - .6 }), near = P && Math.hypot(_gw.px - P.x, _gw.py - P.y) < 2.4;
    if (why) { if (near && !d.way) { V.face('me', d.at[0], d.at[1] / V.ZS, 1.2); V.pose('me', 'reach', .7); setTimeout(() => V.rattle(d), 180); } return go0(R, here); } if (V.verbs.going) return undefined; gardenBubbleClose();
    const go = () => { if (!_grmMayEnter() || V.verbs.going) return; if (!V3()) { go0(R, true); return; } _gw.path = []; ahead(); gardenRoomTellAhead(R); V.goIn(d, { hold, then() { const ok = gardenRoomEnter(R); if (ok === false) { V.verbs.inside = null; gardenRoomTellBack(R); return; } let n = 0; const t = setInterval(() => { const q = V.verbs.inside; if (!q || ++n > 80) { clearInterval(t); if (q && !q.seen) V.verbs.inside = null; return; } if (GardenNative.inRoom()) { q.seen = 1; clearInterval(t); } }, 100); } }); };
    if (here || !P || near) go(); else { ahead(true); if (!gardenWalkToPoint(P, go, { radius: 2 })) go(); } return undefined;
  });
  if (typeof _gwOpenProp === 'function') _gwOpenProp = wrap(_gwOpenProp, (open0) => function (p, ...a) { const V = V3(), d = V && p && V.doors[p.id]; if (d && gardenMotionOn() && Math.hypot(d.at[0] - _gw.px, d.at[1] / V.ZS - _gw.py) < 4) { V.face('me', d.at[0], d.at[1] / V.ZS, .8); V.peekIn(d, () => open0(p, ...a)); return undefined; } if (V && p) V.nudge(p.id); return open0(p, ...a); });
  if (typeof gardenCatchMoment === 'function') gardenCatchMoment = wrap(gardenCatchMoment, (held0) => function (kind, id, o) { const r = held0(kind, id, o), V = r && V3(); if (V) { try { const s = gardenMomentSpec(kind, id, o || {}); if (s) V.moment(kind === 'keep' || kind === 'gear' || kind === 'craft' || kind === 'shore' || kind === 'lost' ? '' : kind, id, gardenMomentMs(s), { title: (_gscA(s.name) + '!').replace(/^./, c => c.toUpperCase()), sub: s.sub, flag: s.isNew ? 'New' : s.record ? 'Record' : '', svg: s.art(56), rank: s.rank, cm: s.cm }); } catch (e) { console.warn('[garden 3D] moment', e); } } return r; });
  const bug = (got) => (f) => function (b, ...a) { const V = V3(); if (V && b) { try { V.netted('bug', b.def && b.def.id, b.x, b.y, got); } catch (e) { /* only to look at */ } } return f(b, ...a); };
  if (typeof _gwBugTaken === 'function') _gwBugTaken = bug(true)(_gwBugTaken); if (typeof _gwBugMissed === 'function') _gwBugMissed = bug(false)(_gwBugMissed);
  const lid = (kind) => (f) => function (...a) { const V = V3(); if (V) { try { V.openThing(kind); } catch (e) { /* only to look at */ } } return f(...a); };
  if (typeof gardenChestLanded === 'function') gardenChestLanded = lid('chest')(gardenChestLanded); if (typeof gardenSocialUnwrap === 'function') gardenSocialUnwrap = lid('parcel')(gardenSocialUnwrap); if (typeof _wdgOpen === 'function') _wdgOpen = lid('parcel')(_wdgOpen);
  // friends' work: what the painted garden marks on the ground, unless it was you who just did it there
  let own = { t: 0, x: 0, y: 0 }; document.addEventListener('opendash:garden', (e) => { const d = e.detail || {}, c = d.cells && d.cells[0]; own = { t: performance.now(), x: c ? c[0] : d.x, y: c ? c[1] : d.y, all: !!d.cells }; });
  const A = window.GardenNativeActions; if (A && typeof A.effect === 'function') { const e0 = A.effect; try { A.effect = function (kind, x, y, o) { const V = V3(); if (V) setTimeout(() => { const W = GARDEN_WORLD, cx = x / W.cellW, cy = (y - W.sky) / W.cellH; if (performance.now() - own.t < 1600 && (own.all || Math.hypot(own.x + .5 - cx, own.y + .5 - cy) < 1.8)) return; if (V3()) V.mark3(kind, cx, cy); }, 60); return e0.call(this, kind, x, y, o); }; } catch (e) { /* sealed: friends' marks stay as they are */ } }
});
/** What a room needs to be made ahead of you (66b-inside-ahead.js). near: you are only at its door yet. */
function _grmAheadOf(V, R, near) { if (!V.roomAhead) return; let av = null; try { const w = profileWire(profileGet(), {}); av = w && w.avatar; } catch (e) { av = state.profile && state.profile.avatar; } V.roomAhead({ id: R.id, R, av, house: GardenVale3D.houseWant(R) }, false, !!near); }
/** The prompt's own row, five times a second (94-garden-zz-7act-1core.js): stood before a door for half a second, the room behind it is begun on, so that it is there when you go in. row.into(): that room. */
const _grmBy = { id: '', at: 0 };
function gardenRoomSoon(row) {
  const now = performance.now(); let R = null; try { R = row && row.into ? row.into() : null; } catch (e) { R = null; } if (!R || !R.id) { _grmBy.id = ''; return; } if (_grmBy.id !== R.id) { _grmBy.id = R.id; _grmBy.at = now; return; } if (now - _grmBy.at < 500) return;
  try { const V = window.GardenVale3D && GardenVale3D.on() && window.Vale3D; if (V && V.verbs && !V.verbs.going) _grmAheadOf(V, R, true); } catch (e) { _grmBy.at = Infinity; console.warn('[garden 3D] the room behind this door', e); }
}
/** On into another room behind a fade: it is made meanwhile (66b-inside-ahead.js), and the fade (el, .grm-through: closed after ms) holds still until it is there. Every way from room to room, and over the sea, goes through here. */
function gardenRoomThrough(R, ms, then, el) {
  const V = (() => { try { return window.GardenVale3D && (GardenVale3D.on() || GardenVale3D.inside()) && window.Vale3D && Vale3D.roomAhead ? Vale3D : null; } catch (e) { return null; } })(), t0 = performance.now(), W = el && el.getAnimations ? () => el.getAnimations({ subtree: true }) : () => []; let held = false;
  if (V) { try { _grmAheadOf(V, R); } catch (e) { console.warn('[garden 3D] the next room', e); } }
  setTimeout(function go() {
    if (V && !V.roomReady(R.id) && performance.now() - t0 < 5000) { if (!held) { held = true; for (const a of W()) a.pause(); } setTimeout(go, 25); return; }
    try { then(); } finally { if (held) for (const a of W()) a.play(); if (el) setTimeout(() => el.remove(), 900); }
  }, ms);
}
