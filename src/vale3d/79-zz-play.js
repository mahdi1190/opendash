/* ============================================================
   THINGS TO DO OUT OF DOORS, the picture (the rules: src/app/94-garden-zz-9play-*.js): the board that offers them in every town, and whoever is
   somebody else just now is not drawn as themselves.
     V.gamekit.each(f)      f(dt, t) every frame while the garden is up        V.gamekit.prop(name, build) -> a shared small model
   ============================================================ */
{
const PL = V.gamekit = { boards: new Map(), fs: [], t: 0, each(f) { PL.fs.push(f); }, prop: (name, build) => V.kitMesh('play-' + name, build) };
const BOARD = k => {
  for (const s of [-1, 1]) { k.tube([[s * .62, -.2, 0], [s * .62, .7, 0], [s * .6, 1.52, 0]], .045, '#5d4430', { seg: 8 }); k.ball(.062, '#c79a3a', { x: s * .6, y: 1.56, seg: 9, rows: 6 }); }
  k.slab([[-.58, .56], [.58, .56], [.58, 1.3], [.38, 1.42], [0, 1.48], [-.38, 1.42], [-.58, 1.3]], .05, '#22454c', { z: -.01, bevel: .012 }); k.slab([[-.6, .5], [.6, .5], [.6, .57], [-.6, .57]], .08, '#6d5038', { z: .02, bevel: .012 });
  const P = [[-.4, 1.06, .2, .26, '#f3ead2', -.05], [-.13, 1.12, .2, .3, '#e8c98a', .04], [.14, 1.08, .19, .25, '#f6f0e0', -.03], [.4, 1.1, .2, .28, '#d98b6a', .06], [-.3, .74, .3, .2, '#f3ead2', .03], [.05, .75, .24, .22, '#a9c3b6', -.05], [.37, .74, .26, .2, '#f6f0e0', .02]];
  for (const [x, y, w, h, c, a] of P) { const co = Math.cos(a), si = Math.sin(a), at = (u, v) => [x + u * co - v * si, y + u * si + v * co]; k.slab([at(-w / 2, -h / 2), at(w / 2, -h / 2), at(w / 2, h / 2), at(-w / 2, h / 2)], .008, c, { z: .034, bevel: .002 }); for (let i = 0; i < 3; i++) { const v = h * (.22 - i * .2), u = w * (.34 - i * .05); k.slab([at(-u, v - .008), at(u, v - .008), at(u, v + .008), at(-u, v + .008)], .003, '#5a4a3c', { z: .041, bevel: .0005 }); } k.ball(.014, '#b8432f', { x: at(0, h * .42)[0], y: at(0, h * .42)[1], z: .047, seg: 7, rows: 5 }); }
  k.tube([[0, 1.5, .02], [0, 1.6, .02], [.0, 1.62, .1]], .014, '#3a3028', { seg: 6 }); k.ball(.05, '#d8a63e', { x: 0, y: 1.55, z: .1, seg: 10, rows: 7 });
};
V.parts.push({ name: 'play', frame(dt, t) {
  if (!V.playing || typeof playFrame !== 'function' || typeof _gw === 'undefined' || !_gw.on) return; try { playFrame(dt); } catch (e) { if (!PL.bad) { PL.bad = 1; console.error('[play]', e); } }
  if (typeof LV !== 'undefined') { if (LV.me && playHidden(vnSlot())) { LV.me.root.visible = false; LV.me.hidFor = V.t; PL.was = 1; } else if (PL.was) { PL.was = 0; if (LV.me) LV.me.root.visible = true; } for (const [w, r] of LV.friends) if (playHidden(w)) { r.a.root.visible = false; r.a.hidFor = V.t; r.plHid = 1; } else if (r.plHid) { r.plHid = 0; r.a.root.visible = true; } }
  if ((PL.t -= dt) <= 0) { PL.t = .6; const seen = new Set(), f = U.uFocus.value; if (!(typeof gardenLayer === 'function' && gardenLayer())) for (const T of playTowns()) { if (Math.hypot(T.bx - f.x, T.by * ZS - f.z) > 62) continue; seen.add(T.i); if (PL.boards.has(T.i)) continue; const m = PL.prop('board', BOARD); m.position.set(T.bx, V.stand(T.bx, T.by, 0), T.by * ZS); S.actors.add(m); PL.boards.set(T.i, m); } for (const [i, m] of PL.boards) if (!seen.has(i)) { S.actors.remove(m); PL.boards.delete(i); } }
  for (const f of PL.fs) f(dt, t);
} });
}
