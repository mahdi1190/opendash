/* What each picture cost, for the play log (src/app/94-garden-zz-9z-playlog.js): how long since the last one, how long the parts and the drawing took,
   the part that took longest, and everything drawn for it (shadows and mirrors too: the count runs on over all the passes of one picture). */
{
const F = { gap: 0, tick: 0, draw: 0, part: '', ms: 0, calls: 0, tris: 0, cam: 0, born: 0, tex: 0, left: 0, from: 0 }, was = new THREE.Vector3(), tick0 = V.tick, draw0 = V.draw; let last = 0, told = false, has = false, net = 0, netTold = false, P0 = 0, T0 = 0;
V.tick = function (now) { const a = performance.now(); V.slowest.ms = 0; V.slowest.name = ''; tick0(now); F.tick = performance.now() - a; F.part = V.slowest.name; F.ms = V.slowest.ms; };
V.draw = function () {
  { const now = performance.now(), dt = net ? (now - net) / 1000 : .016; net = now; if (V.playing && !V.covered && typeof gardenNetFrame === 'function') try { gardenNetFrame(dt); } catch (e) { if (!netTold) { netTold = true; console.error('[garden] net', e); } } }   /* (out of holes and walls: src/app/94-garden-zz-9y-net.js) */
  const r = S.r; if (!r || !V.playing || V.covered || typeof gardenPlayLogFrame !== 'function') { last = 0; has = false; return draw0(); }
  const I = r.info, a = performance.now(); I.autoReset = false; I.reset(); try { draw0(); } finally { I.autoReset = true; }
  const b = performance.now(), p = S.camera.position; F.draw = b - a; F.gap = last && last > gardenPlayBack() ? b - last : 16; F.from = F.gap === 16 ? b - 16 : last; last = b;   /* (a page that was out of sight did not stand still) */ F.cam = has ? p.distanceTo(was) : 0; was.copy(p); has = true; F.calls = I.render.calls; F.born = I.programs.length - P0; F.tex = I.memory.textures - T0; F.left = V.leftOut ? V.leftOut() : 0; P0 = I.programs.length; T0 = I.memory.textures; F.tris = I.render.triangles;
  try { gardenPlayLogFrame(F); gardenPlayLogPic(r.domElement); } catch (e) { if (!told) { told = true; console.error('[garden] play log', e); } } F.tick = F.ms = 0; F.part = '';   /* (indoors a picture is drawn without the garden's own step: it is not told the last one's again) */
};
}
/* What stands here, for F8: where the lens is and which way it looks (at: the place in the middle of the picture), and the kinds and map names of the things round you, nearest first. Kinds and places only:
   nothing a player has written, no friend's name, nothing of the dashboard. */
V.whatIsHere = function () {
  const n = (v) => +v.toFixed(1), c = S.camera, d = new THREE.Vector3(); c.getWorldDirection(d); const x = _gw.px, z = _gw.py * ZS, L = [], out = { eye: [n(c.position.x), n(c.position.z / ZS), n(c.position.y)], look: [+d.x.toFixed(2), +d.z.toFixed(2), +d.y.toFixed(2)], hour: n(V.hour == null ? 12 : V.hour), season: S.season };
  try { const b = S.r.domElement.getBoundingClientRect(), h = V.pick(b.width / 2, b.height / 2, V.actorBoxes()); if (h) out.mid = h.kind === 'ground' || h.kind === 'friend' ? h.kind : h.kind + ' ' + String(h.kind === 'decor' ? h.item && h.item.model || '' : h.id).slice(0, 32); } catch (e) { /* without it */ }
  if (V.inside && V.inside.on) return out; const dist = (b) => b && !b.isEmpty() ? Math.hypot(Math.max(b.min.x - x, 0, x - b.max.x), Math.max(b.min.z - z, 0, z - b.max.z)) : 1e9;
  for (const [k, it] of V.world.items) { const e = it.box ? dist(it.box) : Math.hypot(it.x - x, it.y * ZS - z); if (e < 7) L.push([e, String(it.model || it.kind).slice(0, 26), k.startsWith('map:') ? k.slice(4, 34) : n(it.x) + ',' + n(it.y)]); }
  if (!V.underground) { const b = new THREE.Box3(); for (const s of V.stands) if (/^run:/.test(s.key || '') && s.box) { const e = dist(b.copy(s.box).applyMatrix4(s.node.matrixWorld)); if (e < 7) L.push([e, 'run', s.key.slice(4, 34)]); } if (V.cityTown) for (const q of V.cityTown.lots) { const e = Math.hypot(q.c[0] - x, q.c[1] - z) - q.rad; if (e < 7) L.push([Math.max(0, e), 'house', String(q.id).slice(0, 30)]); } }
  out.near = L.sort((a, b) => a[0] - b[0]).slice(0, 14).map(q => [n(q[0]), q[1], q[2]]); return out;
};
