/* ============================================================
   THE MOMENTS' PICTURE (team SYNC-SCENE, Fleetwater 4.1; the director: src/app/94-garden-wonder-folk3-8scene.js). A moment of the vale is seen from one place by
   everybody who is there: whoever leads it works the picture out here and the others are told it.
     V.folkMoment({x0, x1, y0, y1}, secs, only)   everybody in that box of cells, faces above the talk card -> [x, y, height, turn, tilt, how far, secs] or null
     (not V.moment: that is a catch held up over your head, 78-doings.js)
     V.momentSet(that)                  the same picture, as told
                                        only: the picture is reckoned for the friends who watch, your own lens is left alone
     V.momentEnd(secs)                  the camera is yours again
   ============================================================ */
{
const T = Math.tan(Math.PI / 180 * 16), TILT = .24; let on = false;   // (the lens of a shot is 32 degrees high)
const out = () => !V.playing || V.underground || V.inside && V.inside.on;
V.folkMoment = (b, secs, only) => {
  if (out()) return null; const x = (b.x0 + b.x1) / 2, foot = b.y1 - .6, back = Math.max(b.y0 + 2, b.y1 - 6), y = (foot + back) / 2, wide = Math.min(12, b.x1 - b.x0), deep = Math.max(0, foot - back) * ZS;
  const ar = S.camera.aspect || 1.7, dist = Math.min(15, Math.max(5.6, wide / 2 / (T * ar * .72), (2 + deep * Math.sin(TILT)) / 2 / (T * .5)) + deep / 2);
  const to = { x, z: y * ZS, h: V.height(x, y) + 1.05 - dist * T * .3, yaw: 0, pitch: TILT, dist }; if (only) { V.verbs.roomFor(to); return [to.x, to.z / ZS, to.h, Math.atan2(Math.sin(to.yaw), Math.cos(to.yaw)), to.pitch, to.dist, secs]; }
  V.shot(to, secs); const q = V.verbs && V.verbs.cm.to || V.verbs && V.verbs.cm.q; if (V.cine !== (V.verbs && V.verbs.cine) || !q) return null;
  on = true; return [q.x, q.z / ZS, q.h, Math.atan2(Math.sin(q.yaw), Math.cos(q.yaw)), q.pitch, q.dist, secs];
};
V.momentSet = (a) => { if (out()) return; V.shot({ x: a[0], z: a[1] * ZS, h: a[2], yaw: a[3], pitch: a[4], dist: a[5] }, a[6], true); on = true; };
V.momentEnd = (secs) => { if (!on) return; on = false; V.shotEnd(secs || .9); };
}
