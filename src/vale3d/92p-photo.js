/* ============================================================
   PHOTO MODE: the lens leaves your shoulder and is yours to fly. The hands on it and the bar are in 94-garden-zz-7lens.js.
     V.photo.open() -> true when it could; .close()
     V.photo.move(x, y, z)   how it is pushed just now: right, up, forward (-1 to 1 each);  .fast
     V.photo.turn(dyaw, dpitch)   .zoom(steps)   .roll(radians)   .set({ fov, blur, hour })
     V.photo.shoot({ w, aspect, blur, cam }) -> a promise of a 2D canvas: the picture as it is, or from `cam` (V.photo.where() of somebody else's)
     V.photo.where()   the view as small whole numbers, for a friend's own copy of the same picture
   It never goes far from you, under the ground or into a house. The hour is only the picture's: nobody else's garden changes.
   What is out of focus is made only as the picture is taken: the same view from many places on a lens as wide as that, laid over each other. So it costs nothing while you look, on any computer.
   ============================================================ */
{
const C = S.cam, D2R = Math.PI / 180, P = V.photo = { on: false, fast: false, blur: 0, hour: null, focus: null }, at = new THREE.Vector3(), to = new THREE.Vector3(), push = new THREE.Vector3(), vel = new THREE.Vector3(), F = new THREE.Vector3(), R = new THREE.Vector3(), Up = new THREE.Vector3(), E9 = new THREE.Euler(0, 0, 0, 'YXZ'), ray = new THREE.Raycaster(); let yaw = 0, pitch = 0, roll = 0, fov = 40, wy = 0, wp = 0, wr = 0, wf = 40, was = null, busy = false; const FAR = 22;
const face = (y, p, r) => { E9.set(-p, y, r); S.camera.quaternion.setFromEuler(E9); };
/** May the lens be there? Above the ground and the water, near you, not in a house or a tower. */
function free(x, y, z) { const me = U.uHead.value; if (Math.hypot(x - me.x, y - me.y, z - me.z) > FAR) return false; if (V.underground) { let ok = true; ray.set(at, F.set(x, y, z).sub(at).normalize()); ray.far = at.distanceTo(to) + .3; if (S.under9) ok = !ray.intersectObject(S.under9, true).length; return ok && y > me.y - .4 && y < me.y + 3.2; } let inside = false; V.camBoxes.about(x - .1, z - .1, x + .1, z + .1, B => { if (inside || !B.big) return; for (const r of B.rows) if (y > r.y0 - .2 && y < r.y1 && V.camIn(r.p, x, z)) { inside = true; return; } }); return !inside; }
const floor = (x, z) => Math.max(V.height(x, z / ZS), V.waterY(x, z / ZS)) + .14;
/** You begin where nothing stands between you and the lens: every house has its walls again in a picture. The same way as you looked, only nearer; in a tight place somewhere better beside you. */
function clearly() {
  if (V.underground) return; const me = U.uHead.value, y = me.y + .8; F.copy(at).sub(to.set(me.x, y, me.z)); const d = F.length(); if (d < .5) return; F.multiplyScalar(1 / d); const room = V.camRoom(me.x, y, me.z, F.x, F.y, F.z, d); if (room > d - .1 && free(at.x, at.y, at.z)) return;
  if (room > 2.6) { at.copy(to).addScaledVector(F, room - .35); if (free(at.x, at.y, at.z)) { yaw = wy = Math.atan2(F.x, F.z); pitch = wp = Math.asin(clamp(F.y, -1, 1)); fov = wf = Math.max(fov, 38); return; } }
  const q = P.group([[me.x, me.z / ZS]], S.w / S.h); at.set(q[0] / 100, q[1] / 100, q[2] / 100); yaw = wy = q[3] / 1000; pitch = wp = q[4] / 1000; fov = wf = q[6] / 10;
}
P.open = () => { if (P.on || V.cine || C.up || V.inside && V.inside.on || !V.playing) return false; const c = S.camera; at.copy(c.position); c.getWorldDirection(F); yaw = wy = Math.atan2(-F.x, -F.z); pitch = wp = Math.asin(clamp(-F.y, -1, 1)); roll = wr = 0; fov = wf = c.fov; clearly(); was = V.hour == null ? null : V.hour; P.hour = null; P.blur = 0; push.set(0, 0, 0); vel.set(0, 0, 0); P.on = true; V.cine = frame; return true; };
P.close = () => { if (!P.on) return; P.on = false; V.hour = was; if (V.cine === frame) V.cine = null; };
P.move = (x, y, z) => push.set(x, y, z); P.turn = (a, b) => { const k = wf / 45; wy += a * k; wp = clamp(wp + b * k, -1.45, 1.5); }; P.zoom = (n) => { wf = clamp(wf * Math.pow(1.08, n), 12, 85); }; P.roll = (a) => { wr = clamp(wr + a, -.6, .6); if (Math.abs(wr) < .02) wr = 0; };
P.set = (o) => { if (o.fov != null) wf = clamp(o.fov, 12, 85); if (o.blur != null) P.blur = clamp(o.blur, 0, 1); if (o.hour !== undefined) { P.hour = o.hour; V.hour = o.hour == null ? was : o.hour; } if (o.roll != null) wr = o.roll; };
P.get = () => ({ fov: wf, blur: P.blur, hour: P.hour, roll: wr, at: [at.x, at.y, at.z], yaw, pitch });
/** Which way your own figure would look to face the lens, radians as on the map (0 east, towards the south). */
P.facing = () => { const me = U.uHead.value; return Math.atan2(at.z - me.z, at.x - me.x); };
function frame(dt) {
  if (busy) return; const q = V.followAt(false); V.aim(q.x, q.y, dt, false, q.at); const c = S.camera, k = 1 - Math.exp(-dt * 9), t = 1 - Math.exp(-dt * 14);
  yaw += (wy - yaw) * t; pitch += (wp - pitch) * t; roll += (wr - roll) * t; fov += (wf - fov) * t; const sp = P.fast ? 9 : 3.2, s = Math.sin(yaw), w = Math.cos(yaw), cp = Math.cos(pitch); to.set((w * push.x - s * cp * push.z) * sp, (push.y - Math.sin(pitch) * push.z) * sp, (-s * push.x - w * cp * push.z) * sp); vel.lerp(to, k);
  for (const a of ['x', 'y', 'z']) { const d = vel[a] * dt; if (!d) continue; to.copy(at); to[a] += d; if (free(to.x, to.y, to.z) || !free(at.x, at.y, at.z)) at[a] = to[a]; else { const me = U.uHead.value; if (Math.abs(to[a] - me[a]) < Math.abs(at[a] - me[a]) && Math.hypot(to.x - me.x, to.y - me.y, to.z - me.z) > FAR) at[a] = to[a]; else vel[a] = 0; } }   // (out too far, you may still come nearer)
  if (!V.underground) { const g = floor(at.x, at.z); if (at.y < g) at.y = g; } c.position.copy(at); face(yaw, pitch, roll); V.lens(fov, .08); c.updateMatrixWorld();
}
const pack = (p, y, t, r, f) => [Math.round(p.x * 100), Math.round(p.y * 100), Math.round(p.z * 100), Math.round(Math.atan2(Math.sin(y), Math.cos(y)) * 1000), Math.round(t * 1000), Math.round(r * 1000), Math.round(f * 10)];
/** asp: the shape of the picture. Wider than the screen, the lens shows less above and below, just as the bar's frame does. */
P.where = (asp) => { const s = S.w / S.h, f = asp > s ? 2 * Math.atan(Math.tan(fov * D2R / 2) * s / asp) / D2R : fov; return pack(at, yaw, pitch, roll, f); };
/** Is that place near enough that all of it stands in your own garden too? */
P.reaches = (cam) => { const me = U.uHead.value; return Math.hypot(cam[0] / 100 - me.x, cam[1] / 100 - me.y, cam[2] / 100 - me.z) < FAR * 1.4; };
/** A good place to picture these people from (cells, you first): in front of them, near enough for faces, with nothing between. */
P.group = (list, asp) => {
  const me = U.uHead.value, base = V.stand(list[0][0], list[0][1]), h = me.y - base, m = new THREE.Vector3(); let n = 0; for (const [x, y] of list) { const g = Math.abs(V.stand(x, y) - base) < 3 ? V.stand(x, y) : base; m.x += x; m.z += y * ZS; m.y += g; n++; } m.multiplyScalar(1 / n); let wide = .8; for (const [x, y] of list) wide = Math.max(wide, Math.hypot(x - m.x, y * ZS - m.z) + .8); m.y += h + .62; const f = 34, d = clamp(Math.max(list.length > 1 ? 2.9 : 3.7, wide / Math.tan(f * D2R / 2) / Math.min(1.5, asp || 1.5) * 1.12), 2.9, 14), want = LV.me ? LV.me.yaw || 0 : Math.PI; let best = null, bv = -9;
  for (let i = 0; i < 24; i++) for (const e of [.1, .3, .55]) { const a = want + i * Math.PI / 12, x = m.x + Math.sin(a) * d * Math.cos(e), z = m.z + Math.cos(a) * d * Math.cos(e), y = m.y + d * Math.sin(e); if (!free(x, y, z) || !V.underground && y < floor(x, z)) continue; F.set(x, y, z).sub(m).normalize(); const room = V.camRoom(m.x, m.y, m.z, F.x, F.y, F.z, d), v = Math.min(1, room / d) * 3 + Math.cos(a - want) - e * .8; if (v > bv) { bv = v; best = new THREE.Vector3(x, y, z); } }
  if (!best) best = S.camera.position.clone(); F.copy(m).sub(best); return pack(best, Math.atan2(-F.x, -F.z), Math.atan2(-F.y, Math.hypot(F.x, F.z)), 0, f);
};
/** How far off the picture is sharp: you, when you are in it; else whatever is in its middle. */
function sharp(o, y, p, f) { const me = U.uHead.value; F.set(me.x, me.y + .85, me.z).sub(o); const d = F.length(); F.normalize(); R.set(-Math.sin(y) * Math.cos(p), -Math.sin(p), -Math.cos(y) * Math.cos(p)); if (F.dot(R) > Math.cos(f * D2R * .62)) return d; const g = V.point(S.w / 2, S.h / 2); return clamp(Math.hypot(g.x - o.x, g.y * ZS - o.z), 1, 40); }
P.shoot = async (o) => {
  o = o || {}; if (busy || !S.r) return null; const cam = o.cam, a = cam ? { p: new THREE.Vector3(cam[0] / 100, cam[1] / 100, cam[2] / 100), y: cam[3] / 1000, t: cam[4] / 1000, r: cam[5] / 1000, f: cam[6] / 10 } : P.on ? { p: at.clone(), y: yaw, t: pitch, r: roll, f: fov } : (() => { const c = S.camera; c.getWorldDirection(F); /* as you see it now */ return { p: c.position.clone(), y: Math.atan2(-F.x, -F.z), t: Math.asin(clamp(-F.y, -1, 1)), r: 0, f: c.fov }; })();
  const blur = o.blur == null ? P.blur : o.blur, low = GFX.at === 'low', n = blur > .02 ? low ? 14 : 26 : low ? 1 : 4, w = Math.round((o.w || (low ? 1280 : 1920)) / 2) * 2, asp = o.aspect || S.w / S.h, h = Math.round(w / asp / 2) * 2, out = document.createElement('canvas'); out.width = w; out.height = h; const g = out.getContext('2d', { willReadFrequently: true }), sum = n > 1 ? new Float32Array(w * h * 3) : null, f = sharp(a.p, a.y, a.t, a.f), wide = blur * .16, uN = U.uNearCut.value, hk = U.uHoleK.value, h0 = V.hour, sky = o.hour !== undefined && o.hour !== h0;
  const c = S.camera, keep = { p: c.position.clone(), q: c.quaternion.clone(), f: c.fov, n: c.near, a: c.aspect }; if (sky) { V.hour = o.hour; const t0 = performance.now(); await new Promise(q => { const look = () => performance.now() - t0 > 700 || !S.r ? q() : setTimeout(look, 40); look(); }); if (!S.r) return null; }   // (the light of that hour comes up while the garden goes on)
  busy = P.taking = true; const mine = () => { S.r.setPixelRatio(1); S.r.setSize(w, h, false); if (V.presentSize) V.presentSize(w, h); c.aspect = asp; };
  const give = () => { S.r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); S.r.setSize(S.w, S.h, false); V.resize(); c.position.copy(keep.p); c.quaternion.copy(keep.q); c.fov = keep.f; c.near = keep.n; c.updateProjectionMatrix(); c.updateMatrixWorld(); };
  try { for (let i = 0; i < n;) { mine(); const t0 = performance.now(); do { const q = n > 1 ? (i + .5) / n : 0, r = Math.sqrt(q) * wide, th = i * 2.39996, x = Math.cos(th) * r, y = Math.sin(th) * r; R.set(Math.cos(a.y), 0, -Math.sin(a.y)); Up.set(-Math.sin(a.y) * Math.sin(a.t), Math.cos(a.t), -Math.cos(a.y) * Math.sin(a.t)); c.position.copy(a.p).addScaledVector(R, x).addScaledVector(Up, y); face(a.y + Math.atan2(x, f), a.t + Math.atan2(y, f), a.r); c.fov = a.f; c.near = .08; c.updateProjectionMatrix(); if (n > 1) { c.projectionMatrix.elements[8] += (hash2(i, 1) - .5) * 1.6 / w; c.projectionMatrix.elements[9] += (hash2(i, 2) - .5) * 1.6 / h; c.projectionMatrixInverse.copy(c.projectionMatrix).invert(); } c.updateMatrixWorld(); U.uNearCut.value = 2; U.uHoleK.value = 0; V.draw(); g.drawImage(S.r.domElement, 0, 0, w, h); if (sum) { const D = g.getImageData(0, 0, w, h).data; for (let j = 0, k = 0; j < D.length; j += 4) { sum[k++] += D[j] * D[j]; sum[k++] += D[j + 1] * D[j + 1]; sum[k++] += D[j + 2] * D[j + 2]; } } i++; } while (i < n && performance.now() - t0 < 90); if (o.step) o.step(i / n); await new Promise(q => setTimeout(q)); if (!S.r) return null; } }
  finally { busy = P.taking = false; if (sky) V.hour = P.on ? P.hour == null ? was : P.hour : h0; U.uNearCut.value = uN; U.uHoleK.value = hk; if (S.r) { give(); V.draw(); } }
  if (sum) { const I = g.createImageData(w, h), D = I.data; for (let j = 0, k = 0; j < D.length; j += 4) { D[j] = Math.sqrt(sum[k++] / n); D[j + 1] = Math.sqrt(sum[k++] / n); D[j + 2] = Math.sqrt(sum[k++] / n); D[j + 3] = 255; } g.putImageData(I, 0, 0); } return out;   // (light is added up as light: a lamp out of focus is a bright round spot)
};
V.parts.push({ name: 'photo', build() { P.on = false; busy = P.taking = false; } });
}
