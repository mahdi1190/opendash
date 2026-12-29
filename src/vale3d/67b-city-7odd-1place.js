{
/* ============================================================
   THE CITY'S ROOMS, 8: THE ONE MORE, where it is and what it does. It is put where nothing else stands (on a table, a chest, a sill, or the
   floor out of everybody's way), after the plan is made, and it is never in P.blocks: it steps aside for you instead.
   Hooks: C.planSoon (adds P.odd), C.folkFrame and C.folkOff (its body, which lives and goes with the people's). Nothing else is touched.
   ============================================================ */
const C = V.rooms3, IN = V.inside, clamp = THREE.MathUtils.clamp, lerp = THREE.MathUtils.lerp, TA = Math.PI * 2, BK = C.BK;
/* how wide (half) each is as a share of its height, and whether it can go up on things */
const WIDE = { cat: .55, dog: .6, parrot: .42, goose: .5, tortoise: .75, mouse: .55, hedgehog: .7, owl: .4, raven: .6, frog: .75, moths: .55, automaton: .45, clockbird: .45, ghost: .4, coatstand: .22, teapot: .7, plant: .34, armchair: .55, snail: .7, hen: .55, rabbit: .6, newt: 2.0, sprite: .5, armour: .25, puppet: .45 };
const UP = { cat: 1, parrot: 1, tortoise: 1, mouse: 1, hedgehog: 0, owl: 1, raven: 1, frog: 1, clockbird: 1, teapot: 1, snail: 1, newt: 1, puppet: 1, sprite: 0 };
/* only what is flat on top: a pot plant and a heap of sacks have a height too */
const FLAT = /^ct-(table-|desk|drawers|chest|trunk|cabinet|dresser|counter|workbench|wall-shelf|tile-stove|bench|case)/;
const boxes = (P) => { const out = []; for (const i of P.items) { const T = C.THINGS[i.t], at = C.place(P, i), sz = T ? T.size : [.3, .3, .3]; if (T && (T.flat || T.hang)) continue; const c = Math.abs(Math.cos(at.ry || 0)), s = Math.abs(Math.sin(at.ry || 0)), [w, d, h] = sz, sc = i.s || 1; out.push({ t: i.t, x: at.x, y: at.y || 0, z: at.z + (T && T.wall ? d / 2 : 0), w: (w * c + d * s) / 2 * sc, d: (w * s + d * c) / 2 * sc, h: h * sc, wall: !!(T && T.wall), top: T && T.top, at, ry: at.ry || 0, i }); }
  for (const g of P.gadgets || []) { const G = C.GADGETS[g.id]; if (G) out.push({ t: g.id, x: g.x, y: g.y || 0, z: g.z + (G.at === 'wall' ? G.size[1] / 2 : 0), w: G.size[0] / 2, d: G.size[1] / 2, h: G.size[2], wall: G.at === 'wall' }); } return out; };
/** Nothing stands in the space of half-width r and height h at x, y, z. */
const clearAt = (B, x, y, z, r, h, skip) => !B.some(b => b !== skip && Math.abs(b.x - x) < b.w + r && Math.abs(b.z - z) < b.d + r * .7 && b.y < y + h && b.y + b.h > y + .02);
/** Not behind anything, as you look in. */
const seen = (B, x, y, z, h, skip) => !B.some(b => b !== skip && !b.wall && b.z > z + .12 && Math.abs(b.x - x) < b.w + .04 && b.y + b.h > y + h * .6 && b.y < y + h);
function* placeOdd(P, o) {
  const K = CITY_ODD[o.kind]; if (!K) return null; const h = clamp(K.h * o.size, .12, .72), r = Math.max(.05, h * (WIDE[o.kind] || .5)), B = boxes(P), R = rng('oddat' + o.id), W = P.W, floorY = (x, z) => (C.floorY ? C.floorY(P, x, z) : 0), places = Object.values(P.stands).map(s => [s.X, s.Z, (.32 + r) ** 2]).concat((P.uses || []).map(u => [u.X, u.Z, (.3 + r) ** 2]));
  const own = (x, z) => places.some(q => (q[0] - x) ** 2 + (q[1] - z) ** 2 < q[2]) || (x < -W / 2 + 1.15 + r && Math.abs(z - C.DOORZ) < .7 + r) || (P.ways || []).some(w => (w.wall === 'b' ? Math.abs(w.x - x) < .5 + r && z < BK + 1.05 + r : x > W / 2 - 1.0 - r && Math.abs(w.z - z) < .55 + r));
  const up = [], floor = [];
  if (UP[o.kind]) {
    for (const b of B) { if (!FLAT.test(b.t) || !b.top || b.i && b.i.key) continue; const y = b.y + b.top; if (y < .24 || y > 1.35 || y + h > P.H - .1) continue; for (let i = 0; i < 9; i++) { const x = b.x + (i / 8 - .5) * 2 * Math.max(0, b.w - r * .8), z = b.z + b.d * (b.t === 'ct-wall-shelf' ? 0 : b.t === 'ct-dresser' ? .8 : .35) - Math.min(b.d * .2, .02); if (b.w < r * .8 || b.d < r * .45 || !clearAt(B, x, y, z, r * .8, h, b) || !seen(B, x, y, z, h, b) || Math.abs(x) > W / 2 - r) continue; up.push([x, y, z, (y < 1 ? 1 : .4) + z * .2 + R()]); } }
    for (const w of P.wins) if (w.y > .35 && w.y < 1.1 && h < .34) for (let i = 0; i < 5; i++) { const x = w.x + (i / 4 - .5) * (w.w - r * 2), z = BK + .1; if (clearAt(B, x, w.y, z + .03, r * .7, h) && seen(B, x, w.y, z, h)) up.push([x, w.y, z, .8 + R()]); }
  }
  /* (every spot of the floor asks only what stands in its own row, or before it: this runs at a door) */
  let n = 0; yield; const rows = []; for (let z = -1.45; z <= .56; z += .1) rows.push([z, B.filter(b => Math.abs(b.z - z) < b.d + (r + .03) * .7), B.filter(b => !b.wall && b.z > z + .12)]);
  for (let x = -W / 2 + .3 + r; x <= W / 2 - .25 - r; x += .11) { if (++n % 8 === 0) yield; for (const [z, near, before] of rows) { const y = floorY(x, z); if (near.length && !clearAt(near, x, y, z, r + .03, h) || own(x, z) || before.length && !seen(before, x, y, z, h)) continue; floor.push([x, y, z, R() * 1.6 - Math.abs(z + .05) * .9 - Math.abs(Math.abs(x) - W * .25) * .12]); } }
  const pick = (L) => L.sort((a, b) => b[3] - a[3])[0];
  let at = null, on = 0; if (up.length && (K.at === 'perch' || R() < .45)) { at = pick(up); on = 1; } if (!at && floor.length) at = pick(floor); if (!at && up.length) { at = pick(up); on = 1; }
  if (!at) { for (let k = 0; k < 400 && !at; k++) { const x = (R() - .5) * (W - .5), z = -1.5 + R() * 2.2; if (clearAt(B, x, floorY(x, z), z, r * .7, h) && !(x < -W / 2 + 1.1 && Math.abs(z - C.DOORZ) < .7)) at = [x, floorY(x, z), z]; } } if (!at) at = [W * .12, floorY(W * .12, .5), .5];
  const [x, y, z] = at; let roam = 0; if (!on) for (const q of [.45, .3, .18]) if ([-1, 1].every(s => [.5, 1].every(f => clearAt(B, x + s * q * f, y, z, r + .02, h) && !own(x + s * q * f, z) && floorY(x + s * q * f, z) === y && Math.abs(x + s * q * f) < W / 2 - r - .15))) { roam = q; break; }
  return Object.assign({}, o, { x, y, z, h, r, on, roam, noct: K.noct, air: K.at === 'air', mode: K.habits[o.habit][0], fx: K.fx });
}
const soon0 = C.planSoon;
C.planSoon = function* (spec) { const P = yield* soon0(spec); yield; try { const o = !spec.own && typeof cityOddOf === 'function' && cityOddOf(spec.id); if (o) P.odd = yield* placeOdd(P, o); } catch (e) { console.error('[odd]', spec.id, e); } return P; };

/* ---------- what is seen when you do the thing ---------- */
const FX = { hearts: (k, s) => { for (const a of [-1, 1]) k.ball(s * .55, '#e0586a', { x: a * s * .4, y: s * .2, sz: .6, glow: .5 }); k.cone(s * .83, s * 1.0, '#e0586a', { y: -s * .28, rz: Math.PI, sz: .55, seg: 12, glow: .5 }); }, notes: (k, s) => { k.ball(s * .45, '#f0d880', { sy: .75, glow: .7 }); k.box(s * .14, s * 1.6, s * .14, '#f0d880', { x: s * .34, r: .001, glow: .7 }); k.box(s * .6, s * .3, s * .14, '#f0d880', { x: s * .65, y: s * 1.3, rz: -.4, r: .001, glow: .7 }); }, dust: (k, s) => k.ball(s * .35, '#e8e4d0', { glow: .9 }), drops: (k, s) => { k.ball(s * .35, '#80c0e0', { glow: .4 }); k.cone(s * .34, s * .6, '#80c0e0', { y: s * .25, glow: .4 }); }, spark: (k, s) => { for (let i = 0; i < 3; i++) k.box(s * 1.3, s * .16, s * .16, '#ffd060', { rz: i * Math.PI / 3, r: .001, glow: 1.6 }); }, steam: (k, s) => k.ball(s * .7, '#e8e8ec', { glow: .25 }), corn: (k, s) => k.ball(s * .3, '#e8b840', { sy: .7, glow: .2 }) };
function fxMake(R, o) { const L = []; for (let i = 0; i < 7; i++) { const k = new C.Kit('oddfx' + i); (FX[o.fx] || FX.hearts)(k, clamp(o.h * .085, .018, .038)); const m = C.mesh(k, { noCast: 1 }); m.visible = false; R.root.add(m); L.push(m); } return L; }
function fxFrame(L, o, s, at) { const floorish = o.fx === 'corn'; L.forEach((m, i) => { const u = (s - i * .14) / 1.7; m.visible = u > 0 && u < 1; if (!m.visible) return; const a = i * 2.4; if (floorish) m.position.set(at.x + Math.cos(a) * o.h * .8 * Math.min(1, u * 2), at.y + Math.max(.012, o.h * (1.1 - u * 3)), at.z + o.h * .5 + Math.sin(a) * o.h * .3); else m.position.set(at.x + Math.cos(a) * (o.r + u * .08), at.y + o.h * .85 + u * (.14 + o.h * .5), at.z + Math.sin(a) * .08 + .06); m.scale.setScalar(Math.sin(Math.min(1, u * 1.3) * Math.PI) * .9 + .1); m.rotation.z = Math.sin(u * 7 + i) * .3; }); }

/* ---------- its life ---------- */
const night = () => { const h = S.light ? S.light.h : 12; return h > 21.75 || h < 6.25; };
function oddMake(R) {
  const o = R.P.odd, F = C.ODD[o.kind]; if (!F) return null; const body = F({ col: o.col, hue: o.hue, seed: o.seed, h: o.h }); R.root.add(body.root);
  const hit = R.hits.odd = { id: 'odd', box: new THREE.Box3(), node: body.root }, q = C.toPx(R.P, o.x, o.z + .25); hit.x = q.x; hit.y = Math.max(q.y, 425);
  return { body, hit, x: o.x, z: o.z, tx: o.x, wait: 2 + o.seed % 4, yaw: ((o.seed % 100) / 100 - .5) * .9, sp: 0, n: null, ax: 0, az: 0, fx: null };
}
/** Made with the room, not in the first picture of it. */
C.oddSoon = (R) => { if (R.P.odd && !R.odd) try { R.odd = oddMake(R); } catch (e) { console.error('[odd]', R.P.odd.kind, e); } };
function oddFrame(R, st, dt, t) {
  const o = R.P.odd; if (!o) return; const e = R.odd || (R.odd = oddMake(R)); if (!e) return;
  const me = IN.people.get('me'), here = me && Number.isFinite(me.x), dx = here ? me.x - e.x : 9, dz = here ? me.z - e.z : 9, near = Math.hypot(dx, dz), talking = st && st.look === 'odd' && typeof _wd !== 'undefined' && !!_wd.talk, done = st && st.odd ? st.odd() : { n: 0, s: 999 }, react = done.s < 3.6 ? done.s : 999, asleep = !talking && react > 3.6 && (o.noct ? !night() && o.mode === 'doze' : night());
  const cyc = (t + o.seed) % 11; let pose = o.mode === 'still' ? 'sit' : o.mode === 'play' ? (cyc < 3.5 ? 'play' : 'idle') : o.mode === 'doze' ? (cyc < 7 ? 'sleep' : 'sit') : 'idle';
  if (asleep) pose = 'sleep'; if (!asleep && near < .9 && pose === 'sleep') pose = 'sit'; if (talking) pose = 'sit'; if (react <= 3.6) pose = react < 1.3 ? 'eat' : 'play';
  // a short walk, now and then, and back
  let speed = 0; if (o.roam && !asleep && !talking && react > 3.6 && near > 1.0 && (o.mode === 'pace' || o.kind === 'coatstand' && near > 2)) { if (e.wait > 0) e.wait -= dt; else { const d = e.tx - e.x; if (Math.abs(d) < .01) { e.wait = 2.5 + (e.tx * 31 % 3 + 3) % 3; e.tx = o.x + (e.tx > o.x ? -1 : 1) * o.roam * (.6 + .4 * Math.abs(Math.sin(t))); } else { const v = Math.min(Math.abs(d), dt * (o.kind === 'tortoise' || o.kind === 'snail' ? .05 : .22)); e.x += Math.sign(d) * v; speed = v / Math.max(dt, .001); pose = 'idle'; e.dir = Math.sign(d); } } }
  const toMe = Math.atan2(dx, dz), facing = speed ? e.dir * Math.PI / 2 : (near < 1.3 || talking) && !asleep && !o.on ? clamp(toMe, -1.7, 1.7) : (near < 1.6 || talking || o.mode === 'stare') && !asleep && o.on ? clamp(toMe, -.8, .8) : e.yaw;
  e.face = e.face == null ? facing : e.face + Math.atan2(Math.sin(facing - e.face), Math.cos(facing - e.face)) * (1 - Math.exp(-dt * 4));
  const look = !asleep && here && (near < 2.4 || talking || o.mode === 'stare') ? clamp(Math.atan2(Math.sin(toMe - e.face), Math.cos(toMe - e.face)), -1.1, 1.1) : 0;
  { let tx = 0, tz = 0; if (!o.on && !o.air && !talking && near < .42 && here) { const an = near < .05 ? 0 : Math.atan2(-dx, -dz), w = .46 - near; tx = Math.sin(an) * w; tz = Math.cos(an) * w; } const k = 1 - Math.exp(-dt * 6); e.ax = lerp(e.ax, tx, k); e.az = lerp(e.az, tz, k); }
  const x = e.x + e.ax, z = e.z + e.az, lift = o.air ? (o.kind === 'ghost' ? .1 : .5) + Math.sin(t * 1.1 + o.seed) * .03 : 0; let X = x;
  if (o.kind === 'coatstand' && react < 3.6) X = x + Math.sin(Math.min(1, react / 3.6) * Math.PI) * (o.roam || .18);
  e.body.frame(t, dt, { x: X, y: o.y + lift, z, yaw: e.face, speed: o.kind === 'coatstand' && react < 3.6 ? .3 : speed, pose, look, react, lean: { x: clamp(dx, -1.2, 1.2), z: clamp(dz, -1, 1) } });
  if (react <= 3.6) { if (!e.fx) e.fx = fxMake(R, o); fxFrame(e.fx, o, react, { x: X, y: o.y + lift, z }); } else if (e.fx) for (const m of e.fx) m.visible = false;
  const wide = Math.max(.09, o.r), up = o.y + lift; e.hit.box.min.set(X - wide, up, z - wide); e.hit.box.max.set(X + wide, up + Math.max(.18, o.h), z + wide); const far = Math.max(.46, wide * 2, o.h * 1.3);   /* the camera bends no closer than this would have it, or what is small thins away before the lens */
  if (!e.hit.raw) e.hit.raw = new THREE.Box3(new THREE.Vector3(), new THREE.Vector3(far, Math.max(.18, o.h), far));
}
const folkFrame0 = C.folkFrame, folkOff0 = C.folkOff;
C.folkFrame = (R, st, dt, t) => { if (folkFrame0) folkFrame0(R, st, dt, t); try { oddFrame(R, st, dt, t); } catch (e) { if (!R.oddBad) { R.oddBad = 1; console.error('[odd]', R.P.odd && R.P.odd.kind, e); } } heldFrame(R, st); };
C.folkOff = (R) => { if (R.odd) { const b = R.odd.body; b.root.removeFromParent(); b.root.traverse(m => { if (m.geometry && m.name !== 'halo') m.geometry.dispose(); }); for (const m of b.own || []) m.dispose(); R.odd = null; delete R.hits.odd; } if (folkOff0) folkOff0(R); };

/* ---------- what somebody made by rule holds at home (94-garden-city-5odd-2traits.js) ---------- */
function heldFrame(R, st) {
  for (const f of (st && st.folk) || []) { const r = R.people.get(f.id); if (!r) continue; const row = typeof cityResident === 'function' ? cityResident(f.id) : null, h = row && row.held; if (!h) continue; if (r.hold) { r.mine = ''; continue; } const idle = /^(idle|look|warm|sit|counter)$/.test(f.pose) && f.act !== 'sleep' && r.sp < .1; if (idle && r.mine !== h) { r.mine = h; let m = null; try { m = V.tool(h); } catch (e) { m = null; } r.a.hold('R', m); } else if (!idle && r.mine) { r.mine = ''; r.a.hold('R', null); } }
}
}
