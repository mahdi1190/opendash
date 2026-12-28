/* ============================================================
   THE CITY'S ROOMS, 6: WHO IS IN THEM. st = S.city3() of the room's play: {folk: [{id, x, y, stand, pose, act}], look: what the camera leans to
   ('b3' a thing of theirs, 'who:<id>' somebody's face, '' nothing), talk: who you are talking to}.
     C.folkSync / folkFrame / folkOff   their bodies: walking to a new place, sitting down, looking up when you come near
     C.leanTo(R, key)                   the camera bends down to a thing or up to a face, or back to the room
   ============================================================ */
{
const C = V.rooms3, IN = V.inside, clamp = THREE.MathUtils.clamp, lerp = THREE.MathUtils.lerp, reach9 = V.reach;   // (kept from 40-people.js: 91-cam.js has another V.reach)
const POSE = { sit: 'chair', sitwrite: 'chairwrite', sitmend: 'chairmend', sitread: 'chairread', sitdrink: 'chairdrink', siteat: 'chaireat', nod: 'nod', lie: 'abed', warm: 'warm', look: 'gaze', stir: 'stir', counter: 'counter', hammer: 'hammer', lean: 'lean', idle: 'idle', standdrink: 'standsip' }, HOLD = { standdrink: 'mug', sitread: 'book', sitdrink: 'mug' };
V.POSES.gaze = V.POSES.gaze || { ex: 'calm', f(A, t, a) { reach9(A, a, 'R', [-.12, .1, -.1], -.9); reach9(A, a, 'L', [.1, .1, -.1], .9); A.hy = Math.sin(t * .22 + a.seed) * .4; A.hx = -.03; A.lRx = -.12; A.sR = .3; A.kR = .2; } };
const tool = (id) => { let m = null; try { m = V.tool(id); } catch (e) { m = null; } return m; };
C.folkSync = (R, st) => { R.want = st; };
/** At most one new body a frame. */
C.folkFrame = (R, st, dt, t) => {
  const L = st && st.folk || [], M = R.people, me = IN.people.get('me'), row = (id) => typeof cityResident === 'function' ? cityResident(id) : null; let made = 0; const seen = new Set();
  for (const f of L) {
    seen.add(f.id); let r = M.get(f.id); const s = R.P.stands[f.stand]; if (!s) continue; if (!r) { if (made) continue; made = 1; const q = f.look || (row(f.id) || {}).look; r = { a: V.resident(q, f.id), x: s.X, z: s.Z, yaw: s.yaw, sp: 0, stand: f.stand }; M.set(f.id, r); }
    const dx = s.X - r.x, dz = s.Z - r.z, d = Math.hypot(dx, dz), far = d > .05; let pose = POSE[f.pose] || 'idle', yaw = s.yaw; if (far) { const v = Math.min(d, dt * 1.0); r.x += dx / d * v; r.z += dz / d * v; yaw = Math.atan2(dx, dz); pose = 'idle'; } r.sp = lerp(r.sp, far ? 1.0 : 0, 1 - Math.exp(-dt * 8));
    const pal = st.talk !== f.id && typeof cityChatting === 'function' ? cityChatting(f.id) : null, me = (pal && IN.people.get('f' + pal.w)) || IN.people.get('me'), mine = st.talk === f.id || !!pal, asleep = f.act === 'sleep', seat = /^chair|^nod/.test(pose), up = me ? Math.atan2(me.x - r.x, me.z - r.z) : yaw, near = me ? Math.hypot(me.x - r.x, me.z - r.z) : 9; if (mine && !seat && !asleep && !far) { yaw = me ? up : yaw; if (/warm|gaze|hammer|stir|lean/.test(pose)) pose = 'idle'; }
    const h = far ? '' : HOLD[f.pose] || ''; if (r.hold !== h) { r.hold = h; r.a.hold('R', h ? tool(h) : null); }
    r.yaw += Math.atan2(Math.sin(yaw - r.yaw), Math.cos(yaw - r.yaw)) * (1 - Math.exp(-dt * 6)); let look = 0; if (!asleep && !far && near < (mine ? 9 : 2.1)) { const q = Math.atan2(Math.sin(up - r.yaw), Math.cos(up - r.yaw)); if (Math.abs(q) < 1.9) look = clamp(q, -1.1, 1.1); } r.look = lerp(r.look || 0, look, 1 - Math.exp(-dt * 4)); if (Math.abs(r.look) > .15 && /chairread|chairwrite|chaireat/.test(pose)) pose = 'chair';
    if (mine && typeof citySpeaking === 'function' && (pal ? t % 14 < 8 : citySpeaking() === f.id) && t > (r.g || 0)) { r.g = t + 2.4 + Math.random() * 1.8; r.a.gesture('talk', 2.2); }
    const lie = pose === 'abed', a = r.a; C.cover(R, r, lie, s, t); a.set({ x: r.x, y: r.z / V.ZS, yaw: r.yaw, speed: r.sp, pose, lift: 0, ground: lie ? s.h || .3 : f.stand === 'counter' ? r.box || 0 : 0, look: r.look }); if (r.first == null) { r.first = 1; r.a.root.updateMatrixWorld(true); r.a.J.head.getWorldPosition(HP); r.box = Math.max(0, 1.02 - HP.y + r.a.root.position.y); if (r.box < .04) r.box = 0; for (let i = 0; i < 24; i++) a.frame(.05, t - 1.2 + i * .05); } a.frame(dt, t); if (a.bent && !lie) { a.J.torso.rotation.x += a.bent * .55; a.J.head.rotation.x -= a.bent * .4; }
    if (seat && s.h) { const hip = a.J.hip.position.y * a.root.scale.y; r.seat = lerp(r.seat == null ? s.h + .045 - hip : r.seat, s.h + .045 - hip, 1 - Math.exp(-dt * 5)); a.root.position.y = r.seat; } else r.seat = null;
    const H = R.hits['who:' + f.id] || (R.hits['who:' + f.id] = { id: 'who:' + f.id, box: new THREE.Box3() }); H.x = f.x; H.y = f.y; const ht = lie ? .5 : seat ? 1.15 : 1.3; H.box.min.set(r.x - (lie ? .7 : .26), 0, r.z - .3); H.box.max.set(r.x + (lie ? .7 : .26), ht + (s.h && lie ? s.h : 0), r.z + .3);
  }
  for (const [id, r] of M) if (!seen.has(id)) { r.a.remove(); C.cover(R, r, false); M.delete(id); delete R.hits['who:' + id]; } C.leanTo(R, st && st.look, t); if (me) me.a.root.visible = !(R.lean && !R.lean.keep && R.v.lk > .4); C.usesFrame(R, st, dt, t);
};
/* ---------- what you and your friends do here (S.use / Q.use, 94-garden-city-2use.js): st.uses { me: id, f3: id } ---------- */
const DOES = { sit: ['chair'], drink: ['chairdrink', 'mug'], lie: ['abed'], warm: ['warm'], cook: ['stir', 'spoon'], play: ['chairplay'], read: ['read', 'book'], wash: ['rub'], look: ['gaze'], work: ['hammer', 'hammer'] };
V.POSES.chairplay = V.POSES.chairplay || Object.assign({}, V.POSES.chairwrite, { f(A, t, a) { const p = Math.floor(t / .43), l = Math.sin(p * 2.3) * .09, r = Math.sin(p * 1.7 + 1) * .11, d = Math.abs(Math.sin(t * 7.3)) * .02; A.tx = .14 + Math.sin(t * .8) * .04; reach9(A, a, 'R', [-.13 + r, .24 + d, .28], -.3); reach9(A, a, 'L', [.13 + l, .24 + .02 - d, .28], .3); A.hy = Math.sin(t * .5) * .2; A.hx = .22 + Math.sin(t * 1.4) * .06; } });
const useOf = (R, key) => { const id = R.st && R.st.uses && R.st.uses[key]; return id ? (R.P.uses || []).find(u => u.id === id) : null; };
/** Where somebody stands who does something: they go to its place and turn to it. null: they walk about. */
C.usePlace = (R, key, r, dt) => { const u = useOf(R, key); if (!u) { r.useP = null; return null; } if (r.x == null) { r.x = u.X; r.z = u.Z; } const d = Math.hypot(u.X - r.x, u.Z - r.z), v = Math.min(1, dt * 1.9 / Math.max(d, .001)), x = r.x + (u.X - r.x) * v, z = r.z + (u.Z - r.z) * v, there = d < .12; const to = there ? u.yaw : Math.atan2(u.X - r.x, u.Z - r.z), yaw = r.yaw + Math.atan2(Math.sin(to - r.yaw), Math.cos(to - r.yaw)) * (1 - Math.exp(-dt * 9)); r.useP = there ? u : null; const lie = there && u.k === 'lie'; return { x, z, yaw, set: there ? { pose: DOES[u.k][0], speed: 0, ground: lie ? u.h || .3 : 0 } : {} }; };
C.usesFrame = (R, st, dt, t) => { for (const [k, r] of IN.people) { const u = r.useP, h = u && DOES[u.k][1] || ''; if ((r.useH || '') !== h) { r.useH = h; r.a.hold('R', h ? tool(h) : null); } if (u && u.k === 'lie') C.cover(R, r, true, u, t); else if (r.quilt) C.cover(R, r, false); if (u && u.h && u.k !== 'lie') { const hip = r.a.J.hip.position.y * r.a.root.scale.y, to = u.h + .045 - hip; r.seat = r.seat == null ? to : lerp(r.seat, to, 1 - Math.exp(-dt * 5)); r.a.root.position.y = r.seat; } else r.seat = null; void k; } };

/** The blanket over somebody in bed: a sheet over a long low shape, rising and falling. */
C.cover = (R, r, on, s, t) => {
  if (!on) { if (r.quilt) { r.quilt.removeFromParent(); r.quilt.geometry.dispose(); r.quilt = null; } return; }
  if (!r.quilt) { const bed = R.P.items.find(i => /^ct-(bed|cot|bunk)/.test(i.t) && Math.abs((i.x || 0) - s.X) < .5), cl = bed && bed.o && bed.o.cloth || R.P.sty.cloth || '#6a5a4a', k = new C.Kit('quilt' + r.stand), rows = [], n = V.U && V.U.noise; const nz = (a, b) => Math.sin(a * 5.1 + b * 3.3) * .5 + Math.sin(a * 11.7 - b * 6.1) * .3;
    for (let j = 0; j <= 16; j++) { const v = j / 16 * 2 - 1, q = []; for (let i = 0; i <= 26; i++) { const u = i / 26, x = -.2 + u * .9, h = lerp(.215, .15, Math.min(1, u * 2.2)) + Math.exp(-Math.pow((u - .9) / .06, 2)) * .06, c = Math.max(0, 1 - Math.pow(Math.abs(v) / (.62 - u * .16), 2.6)), end = u > .94 ? 1 - (u - .94) / .06 * .8 : 1; q.push([x + (i === 0 ? .02 * nz(v, 1) : 0), .012 + h * Math.pow(c, .55) * end + .012 * nz(u * 2.2, v * 1.7) - Math.pow(Math.max(0, Math.abs(v) - .84) / .16, 2) * .12, v * .33]); } rows.push(q); }
    k.sheet(rows, cl, { mt: 'cloth' }); r.quilt = C.mesh(k); r.quilt.castShadow = r.quilt.receiveShadow = true; r.quilt.position.set(s.X - .06, s.h, s.Z); R.root.add(r.quilt); }
  r.quilt.scale.y = 1 + Math.sin(t * 1.0) * .025;
};
C.folkOff = (R) => { for (const r of R.people.values()) r.a.remove(); R.people.clear(); const me = IN.people.get('me'); if (me) me.a.root.visible = true; };
const HP = new THREE.Vector3(), SZ = new THREE.Vector3();
/** From which side a face can be seen: the wanted side first, then a step to the left or right, until nothing as tall as the face (a press, a loom, a cupboard) stands between. */
const freeYaw = (R, h, want, d) => {
  const P = R.P, tall = []; for (const i of P.items) { const T = C.THINGS[i.t]; if (!T || T.wall || T.hang || T.flat || !T.size) continue; const at = C.place(P, i); if ((at.y || 0) + T.size[2] < h.y - .22 || (at.y || 0) > h.y + .3) continue; tall.push([at.x, at.z, T.size[0] / 2 + .1, T.size[1] / 2 + .08, Math.cos(at.ry || 0), Math.sin(at.ry || 0)]); }
  const clear = (a) => { const sx = Math.sin(a), sz = Math.cos(a); if (Math.abs(h.x + sx * d) > P.W / 2 - .12) return false; for (let s = .3; s <= d + .1; s += .1) for (const [x, z, w, e, c, q] of tall) { const dx = h.x + sx * s - x, dz = h.z + sz * s - z; if (Math.abs(dx * c - dz * q) < w && Math.abs(dx * q + dz * c) < e) return false; } return true; };
  for (const o of [0, .3, -.3, .6, -.6, .9, -.9, 1.2, -1.2]) { const a = want + (h.x > 0 ? -o : o); if (Math.abs(a) <= 1.25 && clear(a)) return a; } return want;
};
C.leanTo = (R, key, t) => {
  if (!key) { R.lean = null; R.leanK = ''; return; } if (key.startsWith('use:')) { const u = (R.P.uses || []).find(q => q.id === key.slice(4)), me = IN.people.get('me'); if (!u || !me) { R.lean = null; return; } if (u.k === 'look' && u.win) { const w = u.win; if (R.leanK !== key) R.lean = { p: new THREE.Vector3(w.x + .12, w.y + Math.min(w.h * .55, .85), C.BK - .1), d: 1.05, yaw: .12, pitch: .05 }; R.leanK = key; return; } if (!me.useP) return; if (R.leanK !== 'who-' + key) { R.lean = { p: new THREE.Vector3(u.X, .78 + u.h * .5, u.Z), d: 2.75, yaw: clamp(-u.X * .1, -.3, .3), pitch: .2, keep: 1 }; R.leanK = 'who-' + key; } return; }   // (a step nearer to what you do; at the window: out)
  if (key.startsWith('who:')) { const r = R.people.get(key.slice(4)); if (!r) { R.lean = null; return; } r.a.J.head.getWorldPosition(HP); if (!R.lean || R.leanK !== key) { const me = IN.people.get('me'), y = me ? clamp(Math.atan2(me.x - r.x, me.z - r.z), -.75, .75) : 0; R.lean = { p: HP.clone(), d: 1.75, yaw: freeYaw(R, HP, y * .75, 1.75), pitch: .03 }; R.leanK = key; } const p = R.lean.p; p.x = lerp(p.x, HP.x, .08); p.z = lerp(p.z, HP.z, .08); p.y = lerp(p.y, HP.y - .1, .08); return; }
  if (R.leanK === key) return; const h = R.hits[key]; if (!h) { R.lean = null; return; } (h.raw || h.box).getSize(SZ); const p = h.box.getCenter(new THREE.Vector3()), big = Math.max(SZ.x, SZ.y * 1.3, SZ.z), side = p.x > R.P.W / 2 - .5 ? -1 : p.x < -R.P.W / 2 + .4 ? 1 : 0, low = p.y < 1.05; R.lean = { p, d: clamp(big * 2.3 + .42, .72, 2.1), yaw: side * 1.05, pitch: SZ.y < .1 ? .82 : low ? .4 : .1 }; p.y -= clamp(big * .22, .03, .16); R.leanK = key;
};
}
