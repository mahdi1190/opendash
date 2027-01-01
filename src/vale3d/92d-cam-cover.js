/* ============================================================
   NO STALL IN YOUR FACE. The arm along the street (92-cam-open.js) knows houses. A market stall, an awning, a shed or a bandstand is no house,
   so the lens could stand right behind one, or in it, and see cloth and boards with you in a round window. Here nine lines go out from the glass
   into the picture, six times a second, by the things' real shapes (84a-solid.js): where a third of the picture is something right before the lens,
   the arm is shorter, down to the first length with a free view, and it grows again softly when that is past.
   Your back to a wall: there is no room behind you at all, and you would not even be drawn. After half a second the picture comes round by itself, softly,
   to the nearest side where there is room; never while you steer.
   ============================================================ */
{
const arm = V.camArm, C = S.cam, TRY = [1, .78, .6, .44], G9 = [[0, -.2], [-.6, -.6], [0, -.65], [.6, -.6], [-.75, .1], [.75, .1], [-.55, .6], [.55, .6], [0, .5]], R9 = new THREE.Vector3(), U9 = new THREE.Vector3(), Y9 = new THREE.Vector3(0, 1, 0); let k = 1, to = 1, next = -9, free = -9, shut = 0;
/** What share of the picture is a thing close before a lens at T + F * len. */
const cover = (T, F, len) => { const t = Math.tan(S.camera.fov * Math.PI / 360), a = t * S.camera.aspect, x = T.x + F.x * len, y = T.y + F.y * len, z = T.z + F.z * len, far = Math.min(len * .72, 3.2), mine = V.riding && V.riding(), not = mine && (it => it === mine); let n = 0; for (const [u, v] of G9) { const dx = R9.x * u * a + U9.x * v * t - F.x, dy = R9.y * u * a + U9.y * v * t - F.y, dz = R9.z * u * a + U9.z * v * t - F.z, l = Math.hypot(dx, dy, dz); if (V.solid.ray(x, y, z, dx / l, dy / l, dz / l, far, not)) n++; } return n / G9.length; };
/* (once on a spot: where that did not help either, the picture would go round and round while you stand there. And only to where the lens has room about it, not into a gap it cannot stand in) */ const been = { x: 1e9, z: 0, t: 0 }, wide = (T, a, p, l) => !V.camInside(T.x + Math.sin(a) * Math.cos(p) * l, T.y + Math.sin(p) * l, T.z + Math.cos(a) * Math.cos(p) * l, .2);
const round = (T, F, r, len, dt) => {
  shut = r < .9 && !V.camLed() ? shut + dt : 0; if (shut < .5 || V.t - (C.turned == null ? -9 : C.turned) < 1.5 || C.up || Math.hypot(C.x - been.x, C.z - been.z) < .6 && !(C.turned > been.t) && V.t >= been.t) return; shut = -1; const p = Math.asin(clamp(F.y, -1, 1)), cp = Math.cos(p), y0 = Math.atan2(F.x, F.z), need = Math.min(2.4, len * .7);
  for (let d = .3; d < 3.1; d += .3) for (const s of [1, -1]) { const a = y0 + d * s; if (V.camRoom(T.x, T.y, T.z, Math.sin(a) * cp, F.y, Math.cos(a) * cp, need + .3) < need || !wide(T, a, p, need)) continue; been.x = C.x; been.z = C.z; been.t = V.t; C.wantYaw = C.yaw + (d + .15) * s; V.camGentle(d / 1.1 + 1, null, 1.1); return; }
};
V.camArm = (T, F, len, dt, cut) => {
  if (!C.low || V.underground || V.cine || !V.solid || !V.solid.ray || len < 2) { k = to = 1; return arm(T, F, len, dt, cut); }
  if (cut || V.t > next || V.t < next - 1) { next = V.t + .16; R9.crossVectors(Y9, F).normalize(); U9.crossVectors(F, R9); let b = 1, low = 9; for (const m of TRY) { if (m < 1 && len * m < 1.5) break; const c = cover(T, F, len * m); if (c < low - .1) { low = c; b = m; } if (c < .3) break; } if (b < to || low > .3) free = V.t; if (b <= to || V.t - free > .7) to = b; }
  k = cut ? to : to < k ? Math.max(to, k - dt * 1.6) : Math.min(to, k + dt * .5); const r = arm(T, F, len * k, dt, cut); round(T, F, r, len, dt); return r;
};
}
