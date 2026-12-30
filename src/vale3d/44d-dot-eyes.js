/* ============================================================
   EYES OF THE SAME KIND, MODELLED INTO THE BODY, for what comes in flocks and is one drawing each (sheep, cows, seals, sparrows): the drawn face (44-toy.js) is a drawing of its own.
     V.toy.dots(kit, soft, [x, y, r, tall], { iris, white, line, bar (a goat's pupil), lid (a colour: half shut), tilt })
   ============================================================ */
{
const T = V.toy, v = new THREE.Vector3();
T.dots = (k, S, e, o) => {
  o = o || {}; const [x, y, r, tall] = e, p = T.front(S, x, y), d = .01, f = S.f, h = tall || 1.15; v.set(f(p[0] + d, p[1], p[2]) - f(p[0] - d, p[1], p[2]), f(p[0], p[1] + d, p[2]) - f(p[0], p[1] - d, p[2]), f(p[0], p[1], p[2] + d) - f(p[0], p[1], p[2] - d)).normalize();
  const ry = Math.atan2(v.x, v.z) * .85, rx = -Math.asin(clamp(v.y, -1, 1)) * .5, q = (a, c, dx, dy, dz, sy, sz, n) => k.ball(a, c, { x: dx, y: dy, z: dz, sy, sz, seg: n || 12, rows: 4, vary: 0, shade: 0, tex: 5 });
  for (const s of [-1, 1]) k.group({ x: s * p[0], y: p[1], z: p[2], ry: s * ry, rx }, () => k.group({ rz: s * (o.tilt || 0) }, () => {
    q(r * 1.13, o.line || '#2a1c20', 0, r * .07, 0, h, .12); q(r, o.white || '#fff6e6', 0, 0, r * .02, h, .16); const gx = -s * r * .06; if (o.iris) q(r * .76, o.iris, gx, -r * .02, r * .07, h, .24);
    if (o.bar) q(r * .52, '#1c1216', gx, 0, r * .14, .42, .36, 10); else q(r * (o.iris ? .5 : .82), '#2a1c20', gx, 0, r * (o.iris ? .14 : .08), h, o.iris ? .36 : .24); q(r * .25, '#ffffff', gx + r * .27, r * .42 * h, r * .24, 1, .5, 7); q(r * .12, '#ffffff', gx - r * .3, -r * .36 * h, r * .24, 1, .6, 5);
    if (o.lid) k.geo(new THREE.SphereGeometry(r * 1.16, 12, 4, 0, TAU, 0, o.shut || 1.05), o.lid, { sy: h, sz: .34, vary: 0, shade: 0, tex: T.FUR });
  }));
};
}
