/* What each picture cost, for the play log (src/app/94-garden-zz-9z-playlog.js): how long since the last one, how long the parts and the drawing took,
   the part that took longest, and everything drawn for it (shadows and mirrors too: the count runs on over all the passes of one picture). */
{
const F = { gap: 0, tick: 0, draw: 0, part: '', ms: 0, calls: 0, tris: 0, cam: 0 }, was = new THREE.Vector3(), tick0 = V.tick, draw0 = V.draw; let last = 0, told = false, has = false, net = 0, netTold = false;
V.tick = function (now) { const a = performance.now(); V.slowest.ms = 0; V.slowest.name = ''; tick0(now); F.tick = performance.now() - a; F.part = V.slowest.name; F.ms = V.slowest.ms; };
V.draw = function () {
  { const now = performance.now(), dt = net ? (now - net) / 1000 : .016; net = now; if (V.playing && !V.covered && typeof gardenNetFrame === 'function') try { gardenNetFrame(dt); } catch (e) { if (!netTold) { netTold = true; console.error('[garden] net', e); } } }   /* (out of holes and walls: src/app/94-garden-zz-9y-net.js) */
  const r = S.r; if (!r || !V.playing || V.covered || typeof gardenPlayLogFrame !== 'function') { last = 0; has = false; return draw0(); }
  const I = r.info, a = performance.now(); I.autoReset = false; I.reset(); try { draw0(); } finally { I.autoReset = true; }
  const b = performance.now(), p = S.camera.position; F.draw = b - a; F.gap = last ? b - last : 16; last = b; F.cam = has ? p.distanceTo(was) : 0; was.copy(p); has = true; F.calls = I.render.calls; F.tris = I.render.triangles;
  try { gardenPlayLogFrame(F); gardenPlayLogPic(r.domElement); } catch (e) { if (!told) { told = true; console.error('[garden] play log', e); } }
};
}
