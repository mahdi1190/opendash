/* ============================================================
   NOBODY WHO IS THERE IS EVER UNSEEN: you, and every friend, on every screen, out of doors and in a room.
     1 A friend's body is kept. Going in at a door it is put by and taken out again on the other side, in a room or in the street; it used to be thrown away and sewn again at each door.
         V.friendKeep(k, r)       put by                V.friendBack(k, look)     here it is again, or null (look: only if it is dressed so)
     2 Whose picture fails is drawn plainly, standing or walking where they are, and is never taken down for it: V.friendPlain, V.mePlain, V.standPlain.
     3 The watch, once a second (V.nobodyUnseen, called by V.draw): who is where you are and has not been drawn for longer than a second is drawn by force, and the play log hears why ('unseen').
       It is a net and no mend: every row of it is a fault to be found. A few numbers are read for each player, nothing is made.
   Who hides a player on purpose says so in every picture: a.hidFor = V.t.
   ============================================================ */
{
const KEPT = LV.kept = new Map(), DOWN = (a) => { if (a.remove) a.remove(); else a.root.removeFromParent(); };
V.friendKeep = (k, r) => {
  const a = r && r.a; if (!a || !a.root) return; if (r.next) { r.next.remove(); r.next = null; } for (const p of VB.plays.slice()) if (p.o.key === 'folk:w' + k) p.skip();   /* (on their way through a door: that is over) */
  if (!a.hold || a.broke || LV.friends.has(k)) { DOWN(a); return; } const old = KEPT.get(k); if (old && old.a !== a) old.a.remove();
  V.melt.drop(a.root); a.hold('R', null); a.hold('L', null); a._drive = a._pose = a._turnTo = a._sea = a.rdF = a.rdM = null; a.ex = undefined; a.gy = null; a._lf = null; a.s = { x: 0, y: 0, yaw: a.yaw || 0, speed: 0, pose: 'idle', lift: 0 };
  a.root.removeFromParent(); FACES.delete(a); KEPT.set(k, { a, lookKey: r.lookKey });
};
V.friendBack = (k, look) => {
  if (look == null) { if (V.friendLoose) V.friendLoose(k); } else { if (V.friendLoose) V.friendLoose(k); const r = LV.friends.get(k); if (r && r.lookKey === look) { LV.friends.delete(k); V.friendKeep(k, r); } }
  const q = KEPT.get(k); if (!q || look != null && q.lookKey !== look) return null; KEPT.delete(k); const a = q.a; if (look != null && a.building && !V.bodyNow(a)) { a.remove(); return null; }
  FACES.add(a); S.actors.add(a.root); a.root.visible = true; a.root.rotation.set(0, a.yaw || 0, 0); a._stale = true; if (look == null && !a.building) V.bodyBorn(a); return { a, lookKey: q.lookKey };
};
/** What they wear cannot be sewn: the old clothes stay on, or plain ones. */
V.friendBroke = (r, b) => { if (b === r.next) r.next = null; else r.a = new Actor(V.personSpec({}), 0); b.remove(); };
/** At x, y on this ground, by nothing but where they are: standing, or walking as fast as they go. */
V.standPlain = (r, x, y, ground, dt, t) => {
  const a = r.a, dx = x - (r.plX == null ? x : r.plX), dz = (y - (r.plY == null ? y : r.plY)) * ZS, d = Math.hypot(dx, dz), v = d < 2 ? Math.min(6, d / Math.max(dt, .004)) : 0; r.plX = x; r.plY = y; r.plV = lerp(r.plV || 0, v, 1 - Math.exp(-dt * 8)); if (d > .004 && d < 2) r.yaw = Math.atan2(dx, dz);
  try { a.s.look = 0; a.set({ x, y, yaw: r.yaw || 0, speed: r.plV, pose: 'idle', lift: 0, k: 0, grip: null, under: null, ground }); a.frame(dt, t); } catch (e) { a.root.position.set(x, Number.isFinite(ground) ? ground : 0, y * ZS); a.root.rotation.set(0, r.yaw || 0, 0); }
  a.root.visible = true;
};
/** n: how often this friend has failed in a row. The second time another body is sewn, beside the one they have. */
V.friendPlain = (k, F, dt, t, n) => {
  let r = LV.friends.get(k); if (!r) { r = V.friendBack(k) || { a: new Actor(V.personSpec({}), 'soon') }; LV.friends.set(k, r); } if (r.going) V.melt.back(r, r.a.root); if (r.a.broke) V.friendBroke(r, r.a); if (r.a.building) V.bodyFirst(r.a); if (r.next && !r.next.building) { if (r.next.broke) V.friendBroke(r, r.next); else { const o = r.a; r.a = r.next; r.next = null; o.remove(); r.toolKey = r.toolM = null; } }
  if (n === 2 && !r.next && !r.a.building) try { r.next = new Actor(V.personSpec(F.a || {}), 'soon'); r.next.first = 1; r.look = F.a; r.lookKey = JSON.stringify(F.a || 0); } catch (e) { r.next = null; }
  const l = gardenLayerOf(F); V.standPlain(r, F.x, F.y, V.stand(F.x, F.y, l), dt, t); r.a.root.visible = V.seesFloor(l);
};
V.mePlain = (dt, t) => { if (LV.me && LV.me.broke) { LV.me.remove(); LV.me = null; } if (!LV.me) { LV.me = new Actor(V.personSpec({})); LV.meKey = ''; } const r = LV.mr || (LV.mr = {}); r.a = LV.me; V.standPlain(r, _gw.px, _gw.py, V.stand(_gw.px, _gw.py, gardenLayer()), dt, t); r.a = null; U.uHead.value.copy(LV.me.root.position); };
/* ---------- the watch ---------- */
/** Why this body is not in the picture, or '' (a body the lens does not look at has nothing wrong with it: 92b-still.js). */
const whyNot = (a) => {
  if (!a || !a.root) return 'no body'; if (a.building) return 'still being made'; if (a.broke || !a.mesh) return 'could not be made'; if (!a.root.visible) return 'hidden'; let o = a.root; for (; o.parent; o = o.parent) if (!o.visible) return 'hidden with what it is in'; if (o !== S.scene) return 'not in the picture';
  const p = a.root.position, s = a.root.scale; if (!Number.isFinite(p.x + p.y + p.z)) return 'nowhere'; if (!(Math.min(s.x, s.y, s.z) > .2)) return 'too small'; if (a._out) return ''; if (!a.mesh.visible) return 'mesh hidden'; if (a.mesh.layers.mask === 0) return 'held back';
  const g = a.mesh.geometry.attributes.aGo; return g && g.array[0] !== 0 ? 'half there' : '';
};
V.whyUnseen = whyNot;
/** All of it, now. */
V.bodyShow = (a) => {
  if (a.building) V.bodyNow(a); for (let o = a.root.parent; o; o = o.parent) if (!o.visible) { a.root.removeFromParent(); break; } { let o = a.root; while (o.parent) o = o.parent; if (o !== S.scene) S.actors.add(a.root); } V.melt.drop(a.root); a.root.visible = true; const p = a.root.position, z = a.o && a.o.tall || 1; if (!Number.isFinite(p.x + p.y + p.z)) { p.set(0, 0, 0); a.gy = null; a._lf = null; } if (!(Math.min(a.root.scale.x, a.root.scale.y, a.root.scale.z) > .2)) a.root.scale.setScalar(z);
  if (a.mesh) { a.mesh.visible = true; if (!a._out && a.mesh.layers.mask === 0) a.mesh.layers.mask = 1; a._lay = 1; V.bodyGo(a, 0); } a._stale = true;
};
const MISS = new Map(); let lookAt = 0;
/** key, the body, may they be hidden just now?, make(): a body where there is none. Seen to be missing twice, a second apart, they are drawn. */
const watch9 = (key, a, may, make) => {
  if (a && a.root) a.first = 1; const why = may || a && V.t - a.hidFor < .5 ? '' : whyNot(a); if (!why) { MISS.delete(key); return; } const n = (MISS.get(key) || 0) + 1; MISS.set(key, n); if (n < 2) return;
  try { if (!a || !a.root || a.broke) a = make(); if (a) V.bodyShow(a); } catch (e) { gardenStumbles('unseen ' + key, e, 'unseen '); } if (n === 2 || n % 30 === 0) gardenPlayNote('unseen', { who: key === 'me' ? 'me' : 'friend', why, secs: n });
};
V.nobodyUnseen = () => {
  const now = performance.now(), gap = now - lookAt; if (gap < 1000) return; lookAt = now; if (!V.playing || V.covered || typeof _gw === 'undefined') return; if (gap > 2500) { MISS.clear(); return; }   // (the page was away, or one long stop: nobody was drawn, and it is no fault of theirs)
  const L = typeof _gll !== 'undefined' && _gll.actors || new Map(), IN = V.inside, dt = .016; for (const [k, q] of KEPT) if (!L.has(k)) { KEPT.delete(k); q.a.remove(); }   // (gone home)
  if (IN && IN.on) {
    const P = IN.people, me = P.get('me'); watch9('me', me && me.a, false, () => null); const M = typeof _ee !== 'undefined' && _ee.on ? _ee.m : _grm.m; for (const Q of M.values()) { const key = 'f' + Q.w, r = P.get(key); if (Number.isFinite(Q.x)) watch9(key, r && r.a, false, () => { const a = new Actor(V.personSpec({})); if (r) { if (r.a) r.a.remove(); r.a = a; r.sig = ''; } else P.set(key, { a, sig: '', yaw: 0, sp: 0 }); return a; }); } return;
  }
  const hide = (F) => { const w = typeof gardenLayerBlend === 'function' ? gardenLayerBlend(F) : null; return !!(w && w.body && w.body.hide); }, stuck = (key, F, a) => { const h = hide(F), n = h ? (MISS.get(key + '~') || 0) + 1 : 0; if (n) MISS.set(key + '~', n); else MISS.delete(key + '~'); return h && n < 12; };   // (the dark part of a stair or a lift is a second or two)
  watch9('me', LV.me, stuck('me', null, LV.me), () => { V.mePlain(dt, V.t); return LV.me; });
  for (const [k, F] of L) { if (F.me || F.rm || !Number.isFinite(F.x) || !V.seesFloor(gardenLayerOf(F))) { MISS.delete('f' + k); continue; } const r = LV.friends.get(k); watch9('f' + k, r && r.a, stuck('f' + k, F, r && r.a), () => { V.friendPlain(k, F, dt, V.t); return LV.friends.get(k).a; }); if (F.link6 && (MISS.get('f' + k + '~') || 0) >= 12) F.link6 = null; }
};
V.leave(() => { KEPT.clear(); MISS.clear(); });
}
