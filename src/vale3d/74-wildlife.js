/* ============================================================
   WILD THINGS ABOUT: the garden's visitors where the game says they are, small birds that feed on the ground and go up when anyone
   comes near, gulls over open water, and now and then a fish that jumps. All by the ground they need, never by place.
     A picture only: each screen has its own; nothing here is saved or sent.
   ============================================================ */
{
const WL = V.wild = { guests: new Map(), flock: [], gulls: [], nextFlock: 3, nextJump: 6, on: true };
const wet = (x, y) => L.freshDist(x, y) < .15 || V.waterY(x, y) > V.height(x, y) + .02, open = (x, y) => !wet(x, y) && (typeof _gwFree !== 'function' || _gwFree(x, y, .2));
const near = (x, y, r) => { let d = Math.hypot(_gw.px - x, (_gw.py - y) * ZS); if (LV.friends) for (const f of LV.friends.values()) if (f.px != null) d = Math.min(d, Math.hypot(f.px - x, (f.py - y) * ZS)); return d < r; };
const rnd = (a, b) => a + Math.random() * (b - a);
/** One small creature: feeds, looks up, moves on a little; goes when crowded. */
class Wild {
  constructor(body, x, y, o) { this.b = body; this.x = this.hx = x; this.y = this.hy = y; this.o = o || {}; this.yaw = rnd(0, TAU); this.lift = 0; this.wait = rnd(.2, 2.5); this.mode = 'feed'; this.sp = 0; this.pose = 'idle'; }
  frame(dt, t) {
    const o = this.o, shy = o.shy == null ? 2.1 : o.shy; this.wait -= dt;
    if (this.mode === 'feed') {
      if (shy && near(this.x, this.y, shy)) { this.mode = o.flies ? 'up' : 'run'; const a = Math.atan2(this.x - _gw.px, this.y - _gw.py) + rnd(-.6, .6); this.dx = Math.sin(a); this.dy = Math.cos(a); this.wait = o.flies ? rnd(4, 6) : 1.6; }
      else if (this.to) { const dx = this.to[0] - this.x, dy = this.to[1] - this.y, d = Math.hypot(dx, dy); if (d < .06) { this.to = null; this.sp = 0; this.wait = rnd(1, 4.5); this.pose = Math.random() < .55 ? 'eat' : 'idle'; } else { this.sp = o.pace || .9; const s = Math.min(d, this.sp * dt); this.x += dx / d * s; this.y += dy / d * s; this.yaw = Math.atan2(dx, dy * ZS); this.pose = 'idle'; } }
      else if (this.wait < 0) { const r = o.roam || 1.5; for (let i = 0; i < 5; i++) { const x = this.hx + rnd(-r, r), y = this.hy + rnd(-r, r); if (o.swims ? wet(x, y) : open(x, y)) { this.to = [x, y]; break; } } this.wait = 2; }
    } else if (this.mode === 'up') { const k = Math.min(1, dt * 2); this.sp = lerp(this.sp, 4.2, k); this.x += this.dx * this.sp * dt; this.y += this.dy * this.sp * dt; this.lift += dt * (this.lift < 4 ? 2.6 : .4); this.yaw = Math.atan2(this.dx, this.dy * ZS); this.pose = 'idle'; if (this.wait < 0) { if (o.once) { this.gone = true; } else { this.mode = 'back'; } } }
    else if (this.mode === 'back') { if (near(this.hx, this.hy, 3.5)) { this.b.root.visible = false; return; } if (!this.b.root.visible) { this.b.root.visible = true; this.x = this.hx + 6; this.y = this.hy - 5; this.lift = 4; } const dx = this.hx - this.x, dy = this.hy - this.y, d = Math.hypot(dx, dy); this.sp = d > 1 ? 3.6 : 1.2; const s = Math.min(d, this.sp * dt); if (d > .05) { this.x += dx / d * s; this.y += dy / d * s; this.yaw = Math.atan2(dx, dy * ZS); } this.lift = Math.min(this.lift, d * .9); if (d < .08) { this.mode = 'feed'; this.lift = 0; this.sp = 0; this.wait = 1; } }
    else if (this.mode === 'run') { const nx = this.x + this.dx * 3.4 * dt, ny = this.y + this.dy * 3.4 * dt; if (open(nx, ny)) { this.x = nx; this.y = ny; } else { const q = this.dx; this.dx = -this.dy; this.dy = q; } this.sp = 3.4; this.yaw = Math.atan2(this.dx, this.dy * ZS); if (this.wait < 0) { this.mode = 'feed'; this.to = null; this.sp = 0; this.wait = rnd(3, 6); } }
    const flat = o.swims || wet(this.x, this.y); this.b.set({ x: this.x, y: this.y, yaw: this.yaw, speed: this.sp, pose: this.mode === 'feed' && !this.to ? this.pose : 'idle', lift: this.lift, ground: flat ? V.waterY(this.x, this.y) - .05 : null }); this.b.frame(dt, t);
  }
  remove() { this.b.remove(); }
}
V.Wild = Wild;
const INSECT = /^(insect|mollusc)$/, SHY = { mammal: 3, bird: 1.9, amphibian: 1 };
function guests(dt, t) {
  const list = V.world.model && V.world.model.visitors || [], seen = new Set(), F = U.uFocus.value; for (const v of list) {
    if (!Number.isFinite(v.x) || !Number.isFinite(v.y)) continue; const d = v.def || {}, key = v.id; if (Math.hypot(v.x - F.x, v.y * ZS - F.z) > 26) continue; seen.add(key); let g = WL.guests.get(key);
    if (!g || g.at !== v.x + ',' + v.y) { if (g) g.w.remove(); let b; try { b = V.critter(key); } catch (e) { continue; } g = { at: v.x + ',' + v.y, w: new Wild(b, v.x, v.y, { flies: d.kind === 'bird' || d.kind === 'insect', shy: key === 'garden-cat' || key === 'robin' ? 0 : INSECT.test(d.kind) ? .7 : SHY[d.kind] || 1.6, swims: key === 'mallard' || key === 'newt', roam: d.motion === 'sit' ? .25 : d.kind === 'mammal' ? 2.6 : 1.4, pace: d.motion === 'crawl' ? .25 : d.kind === 'mammal' ? 1.1 : .9 }) }; WL.guests.set(key, g); }
    g.w.frame(dt, t); } for (const [k, g] of WL.guests) if (!seen.has(k)) { g.w.remove(); WL.guests.delete(k); }
}
/* A few small birds down together. They settle out of sight, or come in from above. */
const SMALL = [['blackbird'], ['bluetit', 'robin'], ['pigeon'], ['goldfinch', 'bluetit'], ['wren', 'robin']];
function flock(dt, t) {
  const F = U.uFocus.value, day = U.uNight.value < .4 && U.uWet.value < .5; for (const w of WL.flock) { w.frame(dt, t); if (Math.hypot(w.x - F.x, w.y * ZS - F.z) > 30) w.gone = true; if (!day && w.mode === 'feed') { w.mode = 'up'; w.dx = .6; w.dy = -.8; w.wait = 4; } } WL.flock = WL.flock.filter(w => { if (w.gone) w.remove(); return !w.gone; });
  if (WL.flock.length || !day || t < WL.nextFlock) return; WL.nextFlock = t + 4; const a = rnd(0, TAU), r = rnd(5, 11), x = _gw.px + Math.cos(a) * r, y = _gw.py + Math.sin(a) * r; if (!open(x, y) || !open(x + 1, y) || !open(x, y + 1) || near(x, y, 4)) return; WL.nextFlock = t + rnd(18, 40);
  const kinds = SMALL[Math.random() * SMALL.length | 0], n = 2 + (Math.random() * 3 | 0); for (let i = 0; i < n; i++) { let b; try { b = V.bird(kinds[i % kinds.length]); b.root.scale.multiplyScalar(.68); } catch (e) { return; } const w = new Wild(b, x + rnd(-.9, .9), y + rnd(-.8, .8), { flies: 1, once: 1, roam: 1.2, shy: rnd(1.8, 2.6), pace: .8 }); w.mode = 'back'; w.x += 5 + i * .7; w.y -= 6; w.lift = 5; w.back = 1; WL.flock.push(w); }
}
function gulls(dt, t) {
  const F = U.uFocus.value, y0 = F.z / ZS; let want = 0; if (U.uNight.value < .5) for (const [dx, dy] of [[-9, 0], [9, 0], [0, -9], [0, 8], [-7, -7], [7, 7]]) if (wet(F.x + dx, y0 + dy)) want++; want = want >= 3 ? 2 : 0;
  while (WL.gulls.length < want) { let b; try { b = V.gull(); } catch (e) { return; } WL.gulls.push({ b, a: rnd(0, TAU), r: rnd(4, 7), cx: F.x - Math.sin(S.cam.yaw) * 5.5, cz: F.z - Math.cos(S.cam.yaw) * 5.5, h: rnd(2.8, 4), s: rnd(.28, .42) }); } while (WL.gulls.length > want) WL.gulls.pop().b.remove();
  const away = [Math.sin(S.cam.yaw) * 5.5, Math.cos(S.cam.yaw) * 5.5];   // (they circle on the far side of you: one at the lens was as big as the boat)
  for (const g of WL.gulls) { g.a += g.s * dt; g.cx += (F.x - away[0] - g.cx) * dt * .12; g.cz += (F.z - away[1] - g.cz) * dt * .12; const x = g.cx + Math.cos(g.a) * g.r * 1.4, z = g.cz + Math.sin(g.a) * g.r; g.b.set({ x, y: z / ZS, yaw: Math.atan2(-Math.sin(g.a) * 1.4, Math.cos(g.a)), speed: 2, lift: g.h + Math.sin(t * .5 + g.r) * .4, ground: V.waterY(x, z / ZS) }); g.b.frame(dt, t); }
}
/* A fish clears the water: up, over, in, and a ring spreading. */
const JUMP = ['roach', 'perch', 'brown-trout', 'rudd', 'grayling'];
function jumps(dt, t) {
  const J = WL.jump; if (J) { J.k += dt / .95; const k = J.k, h = Math.sin(Math.min(1, k) * Math.PI) * J.h; J.f.root.position.set(J.x + J.dx * (k - .5) * 1.3, J.w + h - .12, (J.y * ZS) + J.dz * (k - .5) * 1.3); J.f.root.rotation.set(0, Math.atan2(-J.dz, J.dx), Math.cos(Math.min(1, k) * Math.PI) * .95); J.f.frame(dt, t); if (!J.out && k > .02) { J.out = 1; if (V.fx) V.fx('drops', { x: J.f.root.position.x, y: J.w, z: J.f.root.position.z, n: 10 }); } if (k >= 1) { if (V.fx) V.fx('drops', { x: J.f.root.position.x, y: J.w, z: J.f.root.position.z, n: 16 }); if (V.mark) try { V.mark('ring', { x: J.f.root.position.x, y: J.w + .01, z: J.f.root.position.z }); } catch (e) { /* none */ } J.f.remove(); WL.jump = null; } return; }
  if (t < WL.nextJump || U.uIce.value > .5) return; WL.nextJump = t + 1; for (let i = 0; i < 6; i++) { const x = _gw.px + rnd(-9, 9), y = _gw.py + rnd(-9, 6); if (L.freshDist(x, y) > -1.1 || !wet(x, y)) continue; let f; try { f = V.fish(JUMP[Math.random() * JUMP.length | 0]); } catch (e) { return; } S.actors.add(f.root); f.root.scale.multiplyScalar(1.15); const a = rnd(0, TAU); WL.jump = { f, x, y, w: V.waterY(x, y), dx: Math.cos(a), dz: Math.sin(a), h: rnd(.5, .85), k: 0 }; WL.nextJump = t + rnd(9, 22); return; }
}
V.parts.push({ name: 'wild', frame(dt, t) { if (typeof _gw === 'undefined' || !V.playing || !WL.on || !V.Pet) return; guests(dt, t); flock(dt, t); gulls(dt, t); jumps(dt, t); } });
}
