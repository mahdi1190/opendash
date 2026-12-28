/* ============================================================
   THE ROOF RUNS: a way over seven roofs, from ridge to ridge, found by the roofs themselves: every step of it is one a runner can make. The same on every screen (the houses of
   the map and their own numbers say). The running, the times and the friends are in 94-garden-zz-8tops-run.js.
     V.roofRuns(x, z, r)   the runs that begin by a point (units): [{ id: the first house, P: [{ x, y, h }, ...], d }]
     V.roofFlags(list)     [{ x, y, h, k: 0 next, 1 to come, 2 the start of one }] pennants to stand there now
   ============================================================ */
{
const RUNS = new Map(), hash = (s) => { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; }, N = 7; let src = null, starts = [];
/** Can a runner go from a to b: no gap wider than a leap, nothing higher than a scramble, no drop that hurts? */
function goes(a, b) { const L = Math.hypot(b.x - a.x, b.z - a.z); if (L < 2.2 || L > 13) return false; let gap = 0, h = a.h; for (let d = .2; d <= L; d += .2) { const x = a.x + (b.x - a.x) * d / L, z = a.z + (b.z - a.z) * d / L, F = V.footing(x, z / ZS); if (!F || F.awn) { gap += .2; if (gap > 2.3) return false; continue; } if (F.h - h > (gap ? .8 : .5) || h - F.h > 3.4) return false; h = F.h; gap = 0; } return true; }
function way(q0) {
  if (RUNS.has(q0.id)) return RUNS.get(q0.id); RUNS.set(q0.id, null); const L = V.cityTown.lots, spot = (q) => V.roofSpot(q, .5), first = spot(q0); if (!first || !V.climbWays(q0.c[0], q0.c[1], q0.rad + 1).some(p => p.q === q0)) return null; const P = [first], used = new Set([q0.id]); let q = q0, dx = 0, dz = 0;
  while (P.length < N) { const a = P[P.length - 1], C = []; for (const o of L) { const d = Math.hypot(o.c[0] - q.c[0], o.c[1] - q.c[1]); if (d > 13 || d < 1 || used.has(o.id) || o.mine) continue; const ux = (o.c[0] - q.c[0]) / d, uz = (o.c[1] - q.c[1]) / d; C.push([-(ux * dx + uz * dz) + (hash(q0.id + o.id) % 100) / 160, o, ux, uz]); } C.sort((m, n) => m[0] - n[0]); let ok = false; for (const [, o, ux, uz] of C) { const b = spot(o); if (b && goes(a, b)) { P.push(b); used.add(o.id); q = o; dx = ux; dz = uz; ok = true; break; } } if (!ok) break; }
  if (P.length < 5) return null; const R = { id: q0.id, P: P.map(p => ({ x: p.x, y: p.z / ZS, h: p.h })) }; RUNS.set(q0.id, R); return R;
}
V.roofRuns = (x, z, r) => { const L = V.cityTown && V.cityTown.lots; if (!L || !L.length || !V.playing) return []; if (src !== L) { src = L; RUNS.clear(); starts = L.filter(q => !q.mine && q.lot.floors >= 2 && hash('run' + q.id) % 19 === 0); } const out = []; let fresh = 0; for (const q of starts) { const d = Math.hypot(q.c[0] - x, q.c[1] - z); if (d > r) continue; if (!RUNS.has(q.id) && fresh++) continue; const R = way(q); if (R) out.push(Object.assign({ d }, R)); } return out.sort((a, b) => a.d - b.d); };
const on = new Map(); let want = [];
V.roofFlags = (L) => { want = L || []; };
V.parts.push({ name: 'roof-run', build() { on.clear(); want = []; }, frame(dt, t) {
  const seen = new Set(); for (const f of want) { const k = f.x.toFixed(1) + ',' + f.y.toFixed(1); seen.add(k); let m = on.get(k); if (!m) { m = V.kitMesh('roofflag', q => { q.cyl(.022, .016, 1.5, '#5a4632', { seg: 7 }); q.ball(.035, '#d8a83a', { y: 1.52, seg: 8, rows: 6 }); q.slab([[0, 0], [.62, .17], [0, .34]], .012, '#b8402e', { y: 1.12, bevel: 0 }); }); m.position.set(f.x, f.h - .02, f.y * ZS); m.scale.setScalar(.01); S.actors.add(m); on.set(k, m); } const s = f.k === 0 ? 1.12 + Math.sin(t * 5) * .05 : f.k === 2 ? 1 : .8; m.scale.setScalar(lerp(m.scale.x, s, 1 - Math.exp(-dt * 7))); m.rotation.y = Math.sin(t * 1.7 + f.x) * .35 + .6; if (f.k === 0 && V.fx && Math.random() < dt * 3) V.fx('glint', { x: f.x, y: f.h + 1.3, z: f.y * ZS, n: 1 }); }
  for (const [k, m] of on) if (!seen.has(k)) { S.actors.remove(m); on.delete(k); }
} });
}
/* ---------- birds along the ridges: they sit in a row, and go up all at once when somebody comes over the tiles ---------- */
{
const ROWS = new Map(), h01 = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) % 9973 / 9973; }; let at = -9, list = [];
const people = (f) => { if (typeof _gw === 'undefined') return; const me = U.uHead.value; f(me.x, me.z, me.y); if (LV.friends) for (const r of LV.friends.values()) if (r.a && r.a.root) { const p = r.a.root.position; f(p.x, p.z, p.y); } };
V.parts.push({ name: 'ridge birds', build() { ROWS.clear(); at = -9; }, frame(dt, t) {
  if (!V.playing || !V.bird || !V.roofsAbout) return; const F = U.uFocus.value, day = U.uNight.value < .45 && U.uWet.value < .6 && !V.underground; if (t - at > 1.7 || t < at) { at = t; let d = ''; try { d = _gdToday(); } catch (e) { d = ''; } list = day ? V.roofsAbout(F.x, F.z, 24).filter(q => h01(d + 'birds' + q.id) < .12).slice(0, 4) : []; }
  for (const q of list) if (!ROWS.has(q.id)) { const s = V.roofSpot(q, h01('b' + q.id)); if (!s) { ROWS.set(q.id, { B: [], q }); continue; } const n = 2 + Math.floor(h01('n' + q.id) * 3), B = []; for (let i = 0; i < n; i++) { const S9 = q.slopes[0], l = Math.hypot(S9[3][0] - S9[2][0], S9[3][2] - S9[2][2]) || 1, x = s.x + (S9[2][0] - S9[3][0]) / l * i * .3, z = s.z + (S9[2][2] - S9[3][2]) / l * i * .3, G = V.footing(x, z / ZS); if (!G || !G.roof && G.roof !== 0) continue; let b; try { b = V.bird('pigeon'); b.root.scale.multiplyScalar(.72); } catch (e) { return; } B.push({ b, x, z, h: G.h + .06, X: x, Z: z, up: 0, yaw: h01(q.id + i) * TAU, dx: 0, dz: 0, k: h01(i + q.id) }); } ROWS.set(q.id, { B, q, off: 0 }); break; }
  for (const [id, R] of ROWS) { const far = !list.includes(R.q) && R.B.every(o => Math.hypot(o.X - F.x, o.Z - F.z) > 27 || !day && o.up > 6); if (far || !R.q.up) { for (const o of R.B) o.b.remove(); ROWS.delete(id); continue; }
    let scare = 0; if (R.B.length) people((x, z, y) => { const o = R.B[0]; if (Math.hypot(x - o.x, z - o.z) < 3.4 && Math.abs(y - o.h) < 2.6) { scare = 1; R.fx = x; R.fz = z; } }); if (scare || !day) { if (!R.off && scare) try { gardenSfx('swing', { x: R.B[0].x, y: R.B[0].z / ZS }); } catch (e) { /* quiet */ } R.off = t + 16; }
    for (const o of R.B) { if (R.off > t) { const a = Math.atan2(o.x - (R.fx || 0), o.z - (R.fz || 0)) + (o.k - .5) * 1.2; if (!o.dx && !o.dz) { o.dx = Math.sin(a); o.dz = Math.cos(a); } o.up = Math.min(16, o.up + dt * (2.4 + o.k)); if (o.up < 15) { o.X += o.dx * dt * 4; o.Z += o.dz * dt * 4; } } else if (o.up > 0) { R.off = 0; const dx = o.x - o.X, dz = o.z - o.Z, d = Math.hypot(dx, dz), s = Math.min(d, dt * Math.max(1.2, Math.min(4.5, d))); if (d > .02) { o.X += dx / d * s; o.Z += dz / d * s; } o.up = Math.max(0, Math.min(o.up, d * .8) - dt * .5); o.dx = dx; o.dz = dz; if (!o.up && d < .05) { o.X = o.x; o.Z = o.z; o.dx = o.dz = 0; } }
      const fly = o.up > .02, seen = o.up < 14; o.b.root.visible = seen; if (!seen) continue; if (fly) o.yaw = Math.atan2(o.dx, o.dz); o.b.set({ x: o.X, y: o.Z / ZS, yaw: o.yaw, speed: fly ? 3.6 : 0, pose: !fly && Math.sin(t * .4 + o.k * 40) > .93 ? 'eat' : 'idle', lift: o.up, ground: o.h }); o.b.frame(dt, t); } }
} });
}
