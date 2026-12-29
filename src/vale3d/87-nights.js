/* ============================================================
   THE NIGHTS, in the round: the small things that happen after dark (US_NIGHTS in src/app/94-garden-zz-story-4hooks.js picks one, about
   one night in three). Each has somebody behind it, and you can see who: look round, walk up, or wave. They wave back.
     E[name] = { at: a story place to be near, or '' for wherever you are; r: how near; begin() -> false: not here, try again soon;
                 step(dt, t); }
     end()    it is over: whoever is still there goes when you are not looking
   Nobody is placed by hand: they come to kinds of places (usStoryPlace), to the nearest bench, water or open ground.
   V.nights.P: who is out (their steps are heard: 79-body-sound.js). V.nightOut(item): true for a lamp or window that stays dark.
   ============================================================ */
{
const NT = V.nights = { k: '', key: '', done: '', st: null, P: new Map(), T: 0, at: 0, dir: null }, E = {};
const D = (x, y) => Math.hypot(x - _gw.px, (y - _gw.py) * ZS), yawTo = (x, y, a, b) => Math.atan2(a - x, (b - y) * ZS), open = (x, y) => V.story.open(x, y), place = (id) => { const p = usStoryPlace(id); return p && p.ok ? p : null; };
/** The friends who are out here too: where they are, and whether they wave. */
const mates = () => { const L = []; if (_ow.role) for (const [k, F] of _gll.actors) if (!F.me && !F.away && !F.rm && Number.isFinite(F.x)) L.push([F.x, F.y, (LV.friends.get(k) || {}).a]); return L; };
/** How near the nearest of you is: nobody goes while one of you is still looking. */
const DA = (x, y) => { let d = D(x, y); for (const q of mates()) d = Math.min(d, Math.hypot(x - q[0], (y - q[1]) * ZS)); return d; };
/** The nearest open ground to a spot. */
const free = (x, y, r, not) => { const ok = (u, v) => open(u, v) && !(not && Math.hypot(u - not[0], (v - not[1]) * ZS) < .75); if (ok(x, y)) return [x, y]; for (let d = .4; d < (r || 4); d += .4) for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, u = x + Math.cos(a) * d, v = y + Math.sin(a) * d / ZS; if (ok(u, v)) return [u, v]; } return null; };
const twin = (id) => { const c = _usData().cast[id]; return LV.folk.get(c && c.folk || id) || LV.folk.get(id); };
function come(id, x, y, o) {
  o = o || {}; const a = V.story.make(id); if (!a) return null; const p = { id, a, x, y, yaw: o.yaw || 0, pose: o.pose || 'idle', lamp: !!o.lamp, sp: 0, path: null, wv: 0, gt: 0, look: 0 };
  if (p.lamp && a.hold) a.hold('R', V.tool('lantern')); a.yaw = p.yaw; NT.P.set(id, p); return p;
}
function gone(p) { if (!p) return; if (p.said) coDel('np.' + p.id); const w = twin(p.id); if (w && w.a && w.a.root) w.a.root.visible = true; p.a.remove(); NT.P.delete(p.id); }
/** A walkable way, as the garden's own feet find it: [[x, y], ...] and how long; null when there is none or it goes all round the houses. */
function route(x0, y0, x1, y1, most) { let R = null; try { R = _gwRoute({ x: x0, y: y0 }, { x: x1, y: y1 }); } catch (e) { R = null; } if (!R || !R.length) return null; let l = 0, a = x0, b = y0; for (const q of R) { l += Math.hypot(q.x - a, (q.y - b) * ZS); a = q.x; b = q.y; } return l > (most || 1e9) ? null : R.map(q => [q.x, q.y]); }
function walk(p, x, y, v, then, R) { p.path = R || route(p.x, p.y, x, y) || V.story.way(p.x, p.y, x, y).slice(1); p.v = v; p.then = then || null; }
/** Off, away from you, by whichever way is open; gone when out of sight. */
function leave(p, v) {
  if (!p || p.off) return; p.off = true; const a0 = Math.atan2((p.y - _gw.py) * ZS, p.x - _gw.px); let to = null;
  let n = 0, R = null; for (const l of [17, 13, 9]) { for (const d of [0, .5, -.5, 1, -1, 1.5, -1.5]) { const x = p.x + Math.cos(a0 + d) * l, y = p.y + Math.sin(a0 + d) * l / ZS; if (!_gwFree(x, y) || !open(x, y)) continue; if (n++ > 6) break; R = route(p.x, p.y, x, y, l * 1.5); if (R) { to = [x, y]; break; } } if (to) break; }
  if (to) walk(p, to[0], to[1], v || 1.3, () => gone(p), R); else p.fade = 1;
}
function body(p, dt, t) {
  p.sp = 0; if (p.path && p.path.length && !(p.wait > t)) { const [x, y] = p.path[0], dx = x - p.x, dz = (y - p.y) * ZS, l = Math.hypot(dx, dz); if (l < .07) { p.path.shift(); if (!p.path.length) { p.path = null; if (p.then) { p.then(); if (!NT.P.has(p.id)) return; } } } else { const m = Math.min(l, p.v * dt); p.x += dx / l * m; p.y += dz / l * m / ZS; p.yaw = Math.atan2(dx, dz); p.sp = p.v; } }
  const d = D(p.x, p.y), da = DA(p.x, p.y); if (p.off && da > 21) { gone(p); return; } if (p.fade != null) { if (da > 15) { gone(p); return; } }
  const mine = LV.me && LV.me.s.pose; if ((mine === 'wave' && d < 10 || t > p.gt && mates().some(q => q[2] && q[2].s && q[2].s.pose === 'wave' && Math.hypot(p.x - q[0], (p.y - q[1]) * ZS) < 10)) && t > p.gt) { p.gt = t + 4; p.wv = t + 2.1; p.wait = Math.max(p.wait || 0, t + 2.3); p.waved = true; }
  const see = p.wv > t || p.sees, yaw = see ? yawTo(p.x, p.y, _gw.px, _gw.py) : p.yaw, w = twin(p.id); if (w && w.a && w.a.root) w.a.root.visible = false;
  p.a.root.visible = true; p.a.set({ x: p.x, y: p.y, yaw, speed: p.sp, pose: p.wv > t ? 'wave' : p.sp ? p.lamp ? 'lantern' : p.gait || 'idle' : p.pose, look: p.look || 0, lift: p.lift || 0, ground: p.ground }); p.a.frame(dt, t);
  if (p.lamp) V.glims.push({ id: 'n-' + p.id, x: p.x + Math.sin(p.a.yaw || 0) * .3, y: p.a.root.position.y + .75, z: p.y * ZS + Math.cos(p.a.yaw || 0) * .3, w: 4.2 * U.uNight.value });
}
/** A soft disc of light lying on the ground or on the water. */
const _n = new THREE.Vector3(), _u = new THREE.Vector3(0, 0, 1);
function disc(c, s, loose) { const h = V.RK.halo(1, c, 1), m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: h.material.map, color: c, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, opacity: 0, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); m.scale.setScalar(s); m.renderOrder = 6; m.castShadow = m.receiveShadow = false; S.scene.add(m); if (!loose) NT.st.keep.push(m); return m; }
function lay(m, x, y, h) { m.position.set(x, h, y * ZS); _n.set(V.stand(x - .5, y, 0) - V.stand(x + .5, y, 0), 1, V.stand(x, y - .5, 0) - V.stand(x, y + .5, 0)).normalize(); m.quaternion.setFromUnitVectors(_u, _n); }
const seen = () => { if (NT.st.seen) return; NT.st.seen = true; try { usNightSeen(NT.k); } catch (e) { /* unsaid */ } };
function end() { NT.done = NT.key; V.nightOut = null; for (const p of NT.P.values()) if (!p.off && !p.far) leave(p); if (NT.st) for (const m of NT.st.keep) { m.removeFromParent(); m.geometry.dispose(); m.material.dispose(); } NT.st = null; NT.k = ''; }

/* ---------- one at a time ---------- */
/* Wick's telescope, from the mountain: a small round of light that keeps you company. Wave, and it blinks twice. */
E.glint = { at: '', begin() { NT.st.x = _gw.px + 3.4; NT.st.y = _gw.py - 2.6; NT.st.o = 0; NT.st.m = disc('#dfe9ff', 1.7); return true; }, step(dt, t) {
  const q = NT.st, k = 1 - Math.exp(-dt * 1.5); q.x = lerp(q.x, _gw.px + 1.25, k); q.y = lerp(q.y, _gw.py - .75, k); if (q.t > 3.5) seen(); if (LV.me && LV.me.s.pose === 'wave' && !q.bk) q.bk = t; const b = q.bk ? t - q.bk : 0, on = q.bk ? b < .9 ? 1 : b < 1.15 ? 0 : b < 1.5 ? 1 : b < 1.75 ? 0 : b < 2.2 ? 1 : 0 : q.t > 48 ? 0 : 1;
  q.o = lerp(q.o, on, 1 - Math.exp(-dt * (q.bk ? 22 : 2))); q.m.material.opacity = q.o * .62; lay(q.m, q.x, q.y, V.stand(q.x, q.y, 0) + .05); V.glims.push({ id: 'n-glint', x: q.x, y: V.stand(q.x, q.y, 0) + .7, z: q.y * ZS, w: 1.1 * q.o }); if (b > 3 || q.t > 52) end();
} };
/* Ten past four was Isbel's time. Perpetua goes by with her lamp, and slows, and looks where the old post house is. */
E.fourten = { at: '', begin() {
  const out = (s) => { for (const dy of [0, -3, 3, -6, 6]) for (const l of [13, 11.5]) { const x = _gw.px + s * l, y = _gw.py + dy; if (_gwFree(x, y) && open(x, y)) return [x, y]; } return null; }, by = free(_gw.px + .3, _gw.py - 2.4, 3) || free(_gw.px, _gw.py + 2.4, 3), l = out(-1), r = out(1); if (!by || !l || !r) return false;
  const s = Math.random() < .5 ? 1 : -1, A = s > 0 ? r : l, B = s > 0 ? l : r, R = route(A[0], A[1], by[0], by[1], 24), Q = R && route(by[0], by[1], B[0], B[1], 24); if (!Q) return false; const p = come('perpetua', A[0], A[1], { lamp: 1, yaw: -s * Math.PI / 2 }); if (!p) return false; const q = NT.st; q.p = p;
  walk(p, by[0], by[1], 1.25, () => { q.slow = V.t; p.wait = V.t + 3; const h = place('posthouse'); p.pose = 'gaze'; if (h) p.yaw = yawTo(p.x, p.y, h.x, h.y); walk(p, B[0], B[1], 1.25, () => { gone(p); if (NT.st === q) end(); }, Q); }, R); return true;
}, step(dt, t) { const q = NT.st, p = q.p; if (D(p.x, p.y) < 7.5) seen(); } };
/* Noll, at your gate, facing out. He is looking at the lamp in the lake. */
E.gate = { at: 'gate', r: 13, begin() { const g = place('gate'), h = place('garden') || g, l = place('lamp-19'); const s = g && free(g.x + .8, g.y + .5, 3); if (!s) return false; NT.st.p = come('noll', s[0], s[1], { lamp: 1, pose: 'gaze', yaw: l ? yawTo(s[0], s[1], l.x, l.y) : yawTo(h.x, h.y, g.x, g.y) }); return !!NT.st.p; }, step(dt, t) {
  const q = NT.st, p = q.p, d = D(p.x, p.y); if (d < 8) seen(); if (!q.met && d < 2.6) { q.met = t; p.sees = true; p.pose = 'tiphat'; } if (q.met && t - q.met > 2.6) { p.sees = false; end(); } if (d > 22 && q.seen) end();
} };
/* Somebody who puts the plants back better than you had them. If you are quick you see him go. */
E.bed = { at: '', begin() { let g = null, bd = 14; for (const it of W3.items.values()) if (it.kind === 'plant') { const d = D(it.x, it.y); if (d > 4 && d < bd) { bd = d; g = it; } } const s = g && free(g.x + .1, g.y + .75, 2.5); if (!s) return false; NT.st.p = come('cushat', s[0], s[1], { pose: 'plant', yaw: Math.PI }); for (let i = 0; i < 9; i++) V.mark('spot', { x: s[0] - 1 + (i % 5) * .5, z: s[1] * ZS - .55 + (i / 5 | 0) * .34, size: .17, c: '#4a3222', a: .7, life: 240 }); return !!NT.st.p; }, step(dt, t) {
  const q = NT.st, p = q.p, d = D(p.x, p.y); if (d < 9.5) seen(); if (!q.up && d < 6.5) { q.up = t; p.pose = 'halt'; p.look = .8; } if (q.up && t - q.up > .9) { p.gait = 'sneak'; p.off = false; leave(p, 1.7); end(); } if (d > 22 && q.seen) end();
} };
/* The frogs stop because Pip has gone in. He comes up to see who is there. */
E.frogs = { at: '', begin() { for (let r = 3.5; r < 12; r += 1) for (let i = 0; i < 14; i++) { const a = -Math.PI / 2 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * Math.PI / 7, x = _gw.px + Math.cos(a) * r, y = _gw.py + Math.sin(a) * r / ZS; if (_ghtSwimFree(x, y) && _ghtSwimFree(x + .5, y) && _ghtSwimFree(x - .5, y) && _ghtSwimFree(x, y + .5) && !V.iceAt(x, y)) { NT.st.x = x; NT.st.y = y; return true; } } return false; }, step(dt, t) {
  const q = NT.st, z = q.y * ZS, w = V.waterY(q.x, q.y); if (!q.h) { q.h = 1; if (typeof gardenHush === 'function') gardenHush(9); } if (q.t > 1.4) seen();
  if (q.t > 3 && q.t < 5.6 && t > (q.rt || 0)) { q.rt = t + .5; V.ring(q.x + Math.sin(t * 9) * .25, z + Math.cos(t * 7) * .2, .12); }
  if (q.t > 5.6 && !q.p) { q.p = come('pip', q.x, q.y, { pose: 'swimming' }); if (!q.p) { end(); return; } q.p.sees = true; V.fx('drop', { x: q.x, y: w + .05, z, n: 10, up: 1.9, out: .8 }); V.ring(q.x, z, .3); try { gardenSfx('plop'); } catch (e) { /* quiet */ } }
  if (q.p) { const u = clamp((q.t - 5.6) / .5, 0, 1), v = clamp((q.t - 12 - (q.p.waved ? 1.5 : 0)) / .7, 0, 1); q.p.ground = w - .1 - (1 - u) * .9 - v * 1.3; if (v >= 1) { V.fx('drop', { x: q.x, y: w + .05, z, n: 7, up: 1.4, out: .6 }); V.ring(q.x, z, .26); gone(q.p); end(); } }
} };
/* Wet feet up to your step, two sizes of small; and the two of them, not getting away with it. */
E.feet = { at: 'wrens-cottage', r: 13, begin() {
  const h = place('wrens-cottage'), d = h && V.doorNear(h.x, h.y, 4); if (!d) return false; const s = Math.sin(d.yaw), c = Math.cos(d.yaw), X = d.at[0], Z = d.at[1]; for (let i = 0; i < 12; i++) for (const o of [-.22, .24]) { const l = .45 + i * .34, side = (i % 2 ? .07 : -.07) + o + Math.sin(i * .5) * .16; V.mark('print', { x: X + s * l + c * side, z: Z + c * l - s * side, size: o < 0 ? .1 : .088, ry: d.yaw, c: U.uSnow.value > .3 ? '#35507c' : '#26303c', a: .85, life: 260 }); }
  const e = [X + s * 5.4 + c * 1.5, (Z + c * 5.4 - s * 1.5) / ZS], a = free(e[0], e[1], 4), b = a && free(a[0] + .8, a[1] + .2, 3, a); if (a && b) { NT.st.a = come('nib', a[0], a[1], { pose: 'crouch', yaw: d.yaw + Math.PI }); NT.st.b = come('tuck', b[0], b[1], { pose: 'shh', yaw: d.yaw + Math.PI }); } NT.st.x = X; NT.st.y = Z / ZS; return true;
}, step(dt, t) { const q = NT.st, d = D(q.x, q.y); if (d < 7) seen(); const near = q.a ? Math.min(D(q.a.x, q.a.y), D(q.b.x, q.b.y)) : d; if (near < 4.2 && !q.go && q.t > 2.5) q.go = t; if (q.go && t - q.go > .7) { for (const p of [q.a, q.b]) if (p) leave(p, 3.1); end(); } if (d > 22 && q.seen) end(); } };
E.laugh = { at: '', begin: () => true, step() { if (NT.st.t > 2) { seen(); end(); } } };
/* Fennick dusts. Anyone's bench, at any hour. */
E.chairs = { at: '', begin() { let best = null, bd = 12; for (const it of W3.items.values()) { if (!/bench|chair|stool|settle/.test(it.model || it.key)) continue; const d = D(it.x, it.y); if (d > 2.5 && d < bd) { const s = free(it.x + .2, it.box.max.z / ZS + .5, 2); if (s) { bd = d; best = [it, s]; } } } if (!best) return false; const [it, s] = best; NT.st.p = come('fennick', s[0], s[1], { pose: 'rub', yaw: yawTo(s[0], s[1], it.x, it.y) }); return !!NT.st.p; }, step(dt, t) { const q = NT.st, p = q.p, d = D(p.x, p.y); if (d < 7) seen(); if (!q.met && d < 2.4) { q.met = t; p.sees = true; p.pose = 'bow'; } if (q.met && t - q.met > 2.2) { p.sees = false; end(); } if (d > 22 && q.seen) end(); } };
/* A light under the pool, looking for something. It goes out when it hears you. */
E.cellar = { at: 'pool', r: 14, begin() { const g = place('pool'); let w = null; for (let r = 0; r < 5 && !w; r += .5) for (let i = 0; i < 12 && !w; i++) { const a = i * Math.PI / 6, x = g.x + Math.cos(a) * r, y = g.y + Math.sin(a) * r / ZS; if (V.waterY(x, y) > V.stand(x, y, 0) + .1 || V.iceAt(x, y)) w = [x, y]; } NT.st.dry = !w; if (!w) w = [g.x, g.y + .3]; NT.st.x = w[0]; NT.st.y = w[1]; NT.st.o = 0; NT.st.m = disc('#5fe0a0', NT.st.dry ? 2 : 3); NT.st.n = disc('#d8ffe4', .7);   /* (under ice, or up through the snow on the grating) */ return true; }, step(dt, t) {
  const q = NT.st, w = q.dry ? .35 : 1, x = q.x + Math.sin(t * .37) * .8 * w, y = q.y + Math.sin(t * .53 + 1) * .5 * w, d = D(q.x, q.y), h = q.dry ? V.stand(x, y, 0) + .06 : Math.max(V.waterY(x, y), V.stand(x, y, 0)) + .035; if (d < 9) seen(); if (d < 2.7 && !q.out) q.out = t; q.o = lerp(q.o, q.out ? 0 : 1, 1 - Math.exp(-dt * (q.out ? 9 : 1.2))); const f = q.o * (.85 + .15 * Math.sin(t * 5.3) * Math.sin(t * 3.1)); for (const m of [q.m, q.n]) { lay(m, x, y, h); m.quaternion.setFromUnitVectors(_u, _n.set(0, 1, 0)); } q.m.material.opacity = f * .6; q.n.material.opacity = f * .7; if (q.out && t - q.out > 1.5) end(); if (d > 24 && q.seen) end();
} };
/* Two people by the Hall. One of them is talking. */
E.hall = { at: 'hall', r: 14, begin() { const g = place('hall'), a = g && free(g.x + .2, g.y + 1.2, 5), b = a && free(a[0] + 1.15, a[1] + .1, 3, a); if (!b) return false; const q = NT.st; q.a = come('cushat', a[0], a[1], { pose: 'tell', yaw: yawTo(a[0], a[1], b[0], b[1]) }); q.b = come('thistle', b[0], b[1], { pose: 'lookaway', yaw: yawTo(b[0], b[1], a[0], a[1]), lamp: 1 }); return !!(q.a && q.b); }, step(dt, t) {
  const q = NT.st, d = D(q.a.x, q.a.y); if (d < 8.5) seen(); if (!q.met && t > (q.mt || 0)) { q.mt = t + .17 + Math.random() * .2 + (Math.random() < .12 ? .7 : 0); if (typeof gardenBodySound === 'function') gardenBodySound('mutter', clamp(1 - d / 13, 0, 1) * .9, clamp((q.a.x - _gw.px) / 9, -.7, .7)); }
  if (!q.met && d < 4) { q.met = t; q.a.sees = q.b.sees = true; q.a.pose = 'idle'; q.b.pose = 'idle'; } if (q.met && t - q.met > 1.5 && !q.hat) { q.hat = 1; q.a.pose = 'tiphat'; } if (q.met && t - q.met > 3.6) { q.a.sees = q.b.sees = false; end(); } if (d > 24 && q.seen) end();
} };
/* No light in the Oak: she has gone up to the old house, to look at the door. */
E.dark = { at: '', begin() { const o = place('oak'), h = place('oldhouse'); if (!o || Math.min(D(o.x, o.y), h ? D(h.x, h.y) : 99) > 18) return false; V.nightOut = (it) => Math.hypot(it.x - o.x, (it.y - o.y) * ZS) < 7; NT.st.o = o; NT.st.h = h; return true; }, step() { const q = NT.st; if (D(q.o.x, q.o.y) < 10) seen(); if (q.h && !q.p && D(q.h.x, q.h.y) < 15) { const s = free(q.h.x + .3, q.h.y + 1.4, 4); if (s) q.p = come('thistle', s[0], s[1], { pose: 'gaze', lamp: 1, yaw: yawTo(s[0], s[1], q.h.x, q.h.y) }); } } };
/* Nib and Tuck, honestly doing maintenance. */
E.oil = { at: 'hatch', r: 15, begin() { const g = place('hatch'), a = g && free(g.x - .4, g.y + .8, 4), b = a && free(a[0] + .9, a[1] + .2, 3, a); if (!b) return false; const q = NT.st; q.a = come('nib', a[0], a[1], { pose: 'rub', yaw: yawTo(a[0], a[1], g.x, g.y) }); q.b = come('tuck', b[0], b[1], { pose: 'lantern', lamp: 1, yaw: yawTo(b[0], b[1], a[0], a[1]) }); return !!(q.a && q.b); }, step(dt, t) { const q = NT.st, d = D(q.a.x, q.a.y); if (d < 9) seen(); if (d < 3 && !q.met) { q.met = t; q.a.wv = t + 2; q.b.wv = t + 2.4; q.a.gt = q.b.gt = t + 5; } if (d > 21 && q.seen) end(); } };
/* They are not hiding. They are ashamed, and do not want to be seen looking. */
E.lights = { at: '', begin() { let n = 0; for (const it of W3.items.values()) if (it.lit && it.glows && D(it.x, it.y) < 13) n++; if (n < 2) return false; V.nightOut = (it) => D(it.x, it.y) < 9.5; return true; }, step() { if (NT.st.t > 4) seen(); if (NT.st.t > 170) end(); } };

/* ---------- the same night for both ----------
   One page has it happen (whoever it came to first; of two at once the lower place at the table) and says a few times a second where its people
   are and what they do. The others draw them there. Nothing that is told is ever carried out again by the page that hears it. */
const slot = () => (_ow.role === 'guest' ? _glv.w : 0), NPV = /^\d{1,3}\.\d\d,\d{1,3}\.\d\d,-?\d{1,4},[A-Za-z0-9]{1,16},[01],\d{1,2},(?:-?\d{1,4})?$/;
coOn('np', { ok: (k, q) => q.o === 'del' || (k === 'out' ? /^\d{1,3}\.\d\d,\d{1,3}\.\d\d$/.test(q.v || '') && q.n > 0 && q.n <= 200 : k === 'lamp' ? /^\d{1,3}\.\d\d,\d{1,3}\.\d\d,[0-9a-f]{6},\d{1,3}$/.test(q.v || '') : /^[a-z]{2,12}$/.test(k) && !!_usData().cast[k] && NPV.test(q.v || '')) });
const theirs = (t) => { if (t < NT.listT && NT.listT - t < 1) return NT.list; NT.listT = t + .1; return (NT.list = _ow.role ? coAll('np').filter(([, r]) => (r.w || 0) !== slot()) : []); };   // (ten times a second is enough to look)
function tellNight(t) {
  if (!_ow.role || t < (NT.tellT || 0)) return; NT.tellT = t + .3;
  for (const p of NT.P.values()) { if (p.far) continue; const yaw = Math.round((p.a.yaw || 0) * 100) % 629, v = [p.x.toFixed(2), p.y.toFixed(2), yaw, String(p.a.s && p.a.s.pose || p.pose).replace(/[^A-Za-z0-9]/g, '').slice(0, 16) || 'idle', p.lamp ? 1 : 0, Math.round((p.sp || 0) * 10), p.ground == null ? '' : Math.round(p.ground * 100)].join(','); if (p.said === v && t < p.saidT + 2) continue; p.said = v; p.saidT = t; coSet('np.' + p.id, 0, { v, ttl: 6 }); }
  const q = NT.st; if (!q) return; const o = NT.k === 'lights' ? [_gw.px, _gw.py, 9.5] : q.o && q.o.x != null ? [q.o.x, q.o.y, 7] : null; if (o) coSet('np.out', Math.round(o[2] * 10), { v: o[0].toFixed(2) + ',' + o[1].toFixed(2), ttl: 4 });
  if (NT.k === 'glint') coSet('np.lamp', 0, { v: q.x.toFixed(2) + ',' + q.y.toFixed(2) + ',dfe9ff,' + Math.round(clamp(q.o, 0, 1) * 100), ttl: 3 });
}
function theirNight(dt, t) {
  const L = theirs(t), here = new Set(); let out = null, lamp = null;
  for (const [id, r] of L) {
    const a = r.v.split(','), x = +a[0], y = +a[1]; if (id === 'out') { out = [x, y, r.n / 10]; continue; } if (id === 'lamp') { lamp = [x, y, a[2], +a[3] / 100]; continue; } if (D(x, y) > 42) continue; here.add(id);
    let p = NT.P.get(id); if (p && !p.far) continue; if (!p) { p = come(id, x, y, { lamp: a[4] === '1', yaw: a[2] / 100 }); if (!p) continue; p.far = 1; }
    const dx = x - p.x, dz = (y - p.y) * ZS, l = Math.hypot(dx, dz), v = a[5] / 10, m = l > 6 ? l : Math.min(l, Math.max(v, l * 2.5) * dt); if (l > .005) { p.x += dx / l * m; p.y += dz / l * m / ZS; } p.sp = l > .04 && v > 0 ? Math.max(v, m / Math.max(dt, .004)) : 0; const w = twin(id); if (w && w.a && w.a.root) w.a.root.visible = false;
    p.a.root.visible = true; p.a.set({ x: p.x, y: p.y, yaw: a[2] / 100, speed: p.sp, pose: a[3], look: 0, lift: 0, ground: a[6] === '' ? undefined : a[6] / 100 }); p.a.frame(dt, t); if (p.lamp) V.glims.push({ id: 'n-' + id, x: p.x + Math.sin(p.a.yaw || 0) * .3, y: p.a.root.position.y + .75, z: p.y * ZS + Math.cos(p.a.yaw || 0) * .3, w: 4.2 * U.uNight.value });
    if (D(p.x, p.y) < 8) seenToo();
  }
  for (const p of [...NT.P.values()]) if (p.far && !here.has(p.id)) gone(p);
  if (out) { V.nightOut = (it) => Math.hypot(it.x - out[0], (it.y - out[1]) * ZS) < out[2]; NT.outFar = 1; } else if (NT.outFar) { NT.outFar = 0; if (!NT.st) V.nightOut = null; }
  if (lamp && D(lamp[0], lamp[1]) < 42) { let q = NT.lampM; if (!q) { q = NT.lampM = disc('#' + lamp[2], 1.7, 1); q.at = [lamp[0], lamp[1]]; } const k = 1 - Math.exp(-dt * 6); q.at[0] = lerp(q.at[0], lamp[0], k); q.at[1] = lerp(q.at[1], lamp[1], k); q.material.opacity = lamp[3] * .62; lay(q, q.at[0], q.at[1], V.stand(q.at[0], q.at[1], 0) + .05); if (D(lamp[0], lamp[1]) < 9) seenToo(); } else if (NT.lampM) { const m = NT.lampM; NT.lampM = null; m.removeFromParent(); m.geometry.dispose(); m.material.dispose(); }
  return L.length ? Math.min(...L.map(q => q[1].w || 0)) : -1;
}
const seenToo = () => { const n = usGet('nt'), k = n && n.k + '|' + n.d; if (!n || NT.sawFar === k) return; NT.sawFar = k; NT.done = k; try { usNightSeen(n.k); } catch (e) { /* unsaid */ } };

const ready = () => typeof usGet === 'function' && typeof usNightSeen === 'function' && typeof _usNight === 'function' && V.playing && !V.cine && !V.underground && !(V.inside && V.inside.on) && !(typeof usSceneBusy === 'function' && usSceneBusy());
V.parts.push({ name: 'nights', build() { NT.P.clear(); NT.st = null; NT.k = ''; NT.no = null; NT.lampM = null; NT.tellT = NT.listT = 0; NT.list = []; V.nightOut = null; }, frame(dt, t) {
  if (typeof _gw === 'undefined' || !_gw.on) return; const other = theirNight(dt, t); for (const p of [...NT.P.values()]) if (!p.far) body(p, dt, t); tellNight(t); if (!ready()) return;
  if (other >= 0) { if (NT.st && other < slot()) { for (const p of [...NT.P.values()]) if (!p.far) gone(p); end(); } else if (!NT.st) return; }   // (theirs is the one: mine steps back)
  if (NT.st) { NT.st.t += dt; if (U.uNight.value < .3) { end(); return; } E[NT.k].step(dt, t); return; }
  if (t < NT.at) return; NT.at = t + 1.5; const n = usGet('nt'), key = n && n.k + '|' + n.d; if (!n || key === NT.done || !E[n.k] || n.d !== _usToday() || !_usNight() || usMine('quiet') === 1 || U.uNight.value < .5 || _gw.boat) return;
  if (NT.no && NT.no[2] === key && D(NT.no[0], NT.no[1]) < 3) return;   // (there was no way for them here: looked for again when you have gone a few steps)
  const e = E[n.k]; if (e.at) { const p = place(e.at); if (!p) { NT.done = key; return; } if (D(p.x, p.y) > e.r) return; } NT.k = n.k; NT.key = key; NT.st = { t: 0, keep: [], seen: false }; let ok = false; try { ok = e.begin(); } catch (x) { console.error('[nights]', n.k, x); NT.done = key; } if (!ok) { for (const p of [...NT.P.values()]) gone(p); for (const m of NT.st.keep) m.removeFromParent(); NT.st = null; NT.k = ''; NT.no = [_gw.px, _gw.py, key]; }
} });
}
