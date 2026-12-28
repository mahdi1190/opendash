/* ============================================================
   WILD THINGS ABOUT: the garden's visitors where the game says they are, small birds that feed on the ground and go up when anyone
   comes near, and gulls over open water, most of all where boats and piers are. (Fish that jump: 77d-leaps.js.) All by the ground they need, never by place.
     The same on every screen: worked out from the shared clock, and what frightens them is told (V.cw below).
   ============================================================ */
{
const WL = V.wild = { guests: new Map(), flock: [], gulls: [], nextFlock: 3, on: true };
const wet = (x, y) => L.freshDist(x, y) < .15 || V.waterY(x, y) > V.height(x, y) + .02, open = (x, y) => !wet(x, y) && (typeof _gwFree !== 'function' || _gwFree(x, y, .2));
const near = (x, y, r) => { let d = Math.hypot(_gw.px - x, (_gw.py - y) * ZS); if (LV.friends) for (const f of LV.friends.values()) if (f.px != null) d = Math.min(d, Math.hypot(f.px - x, (f.py - y) * ZS)); return d < r; };
/* ---------- the same animal on every screen (94-garden-live-8co.js) ----------
   Nobody sends where a sparrow is. Where it feeds comes from its key and the garden's clock: every slot it goes to a new place near its home and stays there. When somebody
   comes too near, THEIR page says so (coSet 'wl.<key>': when, and which way it went), and every page works the flight out from that. Whoever comes later sees the same bird in the same place.
     V.cw.T()                      the shared clock, in seconds
     V.cw.walk(key, hx, hy, o)     { x, y, yaw, sp, pose } now: o { roam, pace, len, ok(x, y) }
     V.cw.fear(key)                { e: seconds since, a: which way, m: 'u' up, 'r' run, 'h' away } or null
     V.cw.scare(key, a, m)         I frightened it */
const CW = V.cw = { T: () => gardenSeconds() % 1e7, W: new Map() }, R01 = coRand, ss = (k) => k * k * (3 - 2 * k);
coOn('wl', { ok: (k, r) => /^[urh]-?\d{1,3}$/.test(r.v || '') });
CW.walk = (key, hx, hy, o) => {
  const len = o.len || 7, s = coSlot(key, len, CW.T()), r = o.roam || 1.5, at = (i) => { for (let k = 0; k < 5; k++) { const x = hx + (R01(key + 'x' + k, i) * 2 - 1) * r, y = hy + (R01(key + 'y' + k, i) * 2 - 1) * r; if (o.ok(x, y)) return [x, y]; } return [hx, hy]; };
  let w = CW.W.get(key); if (!w || w.i !== s.i || w.hx !== hx || w.hy !== hy) { if (CW.W.size > 400) CW.W.clear(); w = { i: s.i, hx, hy, a: w && w.i === s.i - 1 && w.hx === hx ? w.b : at(s.i - 1), b: at(s.i), eat: R01(key + 'e', s.i) < .55 }; CW.W.set(key, w); }
  const dx = w.b[0] - w.a[0], dy = w.b[1] - w.a[1], d = Math.hypot(dx, dy), pace = o.pace || .9, k = d > .01 ? Math.min(1, s.t * pace / d) : 1, q = CW.o; q.x = w.a[0] + dx * k; q.y = w.a[1] + dy * k; q.yaw = d > .01 ? Math.atan2(dx, dy * ZS) : R01(key, 'yaw') * TAU; q.sp = k < 1 ? pace : 0; q.pose = k < 1 ? 'idle' : w.eat ? 'eat' : 'idle'; return q;
};
CW.o = { x: 0, y: 0, yaw: 0, sp: 0, pose: 'idle' }; const _fe = { e: 0, a: 0, m: 'u', t: 0 };
CW.fear = (key) => { const r = coGet('wl.' + key); if (!r) return null; _fe.e = Math.max(0, CW.T() - r.n / 10); _fe.a = (Number(r.v.slice(1)) || 0) / 57.2958; _fe.m = r.v[0]; _fe.t = r.n; return _fe; };
CW.scare = (key, a, m, ttl) => coSet('wl.' + key, Math.round(CW.T() * 10), { v: m + Math.round(Math.atan2(Math.sin(a), Math.cos(a)) * 57.2958), ttl: ttl || 40 });
/** Am I (I alone: a friend's page answers for them) this near? */
CW.mine = (x, y, r) => Math.hypot(_gw.px - x, (_gw.py - y) * ZS) < r && !(typeof gardenLayer === 'function' && gardenLayer() === 1);
/** One small creature: feeds, looks up, moves on a little; goes when crowded, and comes back when it is quiet. o: { flies, once, shy, swims, roam, pace, from (the second it came), till } */
class Wild {
  constructor(body, x, y, o, key) { this.b = body; this.hx = this.x = x; this.hy = this.y = y; this.o = Object.assign({ ok: o && o.swims ? wet : open }, o); this.key = key; this.lift = 0; this.mode = 'feed'; this.sp = 0; }
  frame(dt, t) {
    const o = this.o, shy = o.shy == null ? 2.1 : o.shy, F = CW.fear(o.group || this.key), w = CW.walk(this.key, this.hx, this.hy, o); let x = w.x, y = w.y, yaw = w.yaw, sp = w.sp, pose = w.pose, lift = 0, show = true; this.mode = 'feed'; const T = CW.T();
    if (F && !(o.once && F.t / 10 < o.from)) {
      const e = Math.max(0, F.e - (o.group ? R01(this.key, 'd') * .3 : 0)), a = F.a + (o.group ? (R01(this.key, 'a') - .5) * .8 : 0), ax = Math.sin(a), ay = Math.cos(a), fx = this.fx, fy = this.fy;
      if (this.ft !== F.t) { this.ft = F.t; this.fx = fx == null || F.e > 1 ? x : this.x; this.fy = fy == null || F.e > 1 ? y : this.y; this.L = 0; if (F.m === 'r') for (this.L = 0; this.L < (o.run || 5.4); this.L += .3) if (!o.ok(this.fx + ax * (this.L + .3), this.fy + ay * (this.L + .3))) break; }
      if (F.m === 'r') { const v = o.dash || 3.4, go = Math.min(v * e, this.L), rx = this.fx + ax * go, ry = this.fy + ay * go, D = Math.max(1, Math.hypot(rx - x, ry - y) / 1.1), k = (e - 5) / D; if (k < 1) { this.mode = 'run'; const q = k > 0 ? k : 0; sp = go < this.L ? v : q > 0 ? 1.1 : 0; yaw = q > 0 ? Math.atan2(x - rx, (y - ry) * ZS) : Math.atan2(ax, ay * ZS); x = lerp(rx, x, q); y = lerp(ry, y, q); pose = 'idle'; } }
      else { const out = F.m === 'h' ? 0 : 6, back = out + 5; if (e < out) { this.mode = 'up'; const s = 4.2 * (e - (1 - Math.exp(-2 * e)) / 2); x = this.fx + ax * s; y = this.fy + ay * s; lift = e < 1.54 ? 2.6 * e : 4 + .4 * (e - 1.54); yaw = Math.atan2(ax, ay * ZS); sp = 4.2; pose = 'idle'; } else if (o.once) { show = false; this.gone = e > out + 1; } else if (e < back) { this.mode = 'up'; show = false; } else { const k = (e - back) / 2.4; if (k < 1) { this.mode = 'back'; const q = ss(k), x0 = x + 6 * (1 - q), y0 = y - 5 * (1 - q); yaw = Math.atan2(-6, 5 * ZS); x = x0; y = y0; lift = 4 * (1 - q); sp = 3.6; pose = 'idle'; } }
        if (!show && !o.once && e > out + 2 && CW.mine(this.hx, this.hy, 3.5)) CW.scare(this.key, F.a, 'h'); }
    }
    if (o.from != null && this.mode === 'feed') { const e = T - o.from, l = o.till - T; if (e < 0) show = false; else if (e < 2.4) { this.mode = 'back'; const q = ss(e / 2.4); x += (5 + R01(this.key, 'in') * 2) * (1 - q); y -= 6 * (1 - q); lift = 5 * (1 - q); yaw = Math.atan2(-5, 6 * ZS); sp = 3.6; pose = 'idle'; } else if (l < 0) { const u = -l, a = R01(this.key, 'off') * TAU, s = 4.2 * (u - (1 - Math.exp(-2 * u)) / 2); this.mode = 'up'; x += Math.sin(a) * s; y += Math.cos(a) * s; lift = 2.4 * u; yaw = Math.atan2(Math.sin(a), Math.cos(a) * ZS); sp = 4.2; if (u > 6) this.gone = true; } }
    if (shy && this.mode === 'feed' && CW.mine(x, y, shy)) CW.scare(o.group || this.key, Math.atan2(x - _gw.px, y - _gw.py) + (R01(this.key, Math.floor(T)) - .5) * 1.2, o.flies ? 'u' : 'r', o.once ? 60 : 40);
    this.x = x; this.y = y; this.sp = sp; this.lift = lift; this.b.root.visible = show; if (!show) return;
    const flat = o.swims || wet(x, y); this.b.set({ x, y, yaw, speed: sp, pose, lift, ground: flat ? V.waterY(x, y) - (o.swims ? V.draught(this.b) : .05) : null }); this.b.frame(dt, t); if (flat && !(lift > .1) && V.paddle) V.paddle(this, dt, x, y, sp, .13);
  }
  remove() { this.b.remove(); }
}
V.Wild = Wild;
const INSECT = /^(insect|mollusc)$/, SHY = { mammal: 3, bird: 1.9, amphibian: 1 };
function guests(dt, t) {
  const list = V.world.model && V.world.model.visitors || [], seen = new Set(), F = U.uFocus.value; for (const v of list) {
    if (!Number.isFinite(v.x) || !Number.isFinite(v.y)) continue; const d = v.def || {}, key = v.id; if (Math.hypot(v.x - F.x, v.y * ZS - F.z) > 26) continue; seen.add(key); let g = WL.guests.get(key);
    if (!g || g.at !== v.x + ',' + v.y) { if (g) g.w.remove(); let b; try { b = V.critter(key); } catch (e) { continue; } g = { at: v.x + ',' + v.y, w: new Wild(b, v.x, v.y, { flies: d.kind === 'bird' || d.kind === 'insect', shy: key === 'garden-cat' || key === 'robin' ? 0 : INSECT.test(d.kind) ? .7 : SHY[d.kind] || 1.6, swims: key === 'mallard' || key === 'newt', roam: d.motion === 'sit' ? .25 : d.kind === 'mammal' ? 2.6 : 1.4, pace: d.motion === 'crawl' ? .25 : d.kind === 'mammal' ? 1.1 : .9 }, 'g:' + key) }; WL.guests.set(key, g); }
    g.w.frame(dt, t); } for (const [k, g] of WL.guests) if (!seen.has(k)) { g.w.remove(); WL.guests.delete(k); }
}
/* A few small birds down together. They settle out of sight, or come in from above. */
const SMALL = [['blackbird'], ['bluetit', 'robin'], ['pigeon'], ['goldfinch', 'bluetit'], ['wren', 'robin']];
/* The map in squares of 14 cells by 12: now and then a few come down in one, stay three quarters of a minute, and go. */
const FX = 14, FY = 12, FLEN = 46, FL = new Map();
function flock(dt, t) {
  const F = U.uFocus.value, day = U.uNight.value < .4 && U.uWet.value < .5, T = CW.T(), i0 = Math.floor(F.x / FX), j0 = Math.floor(F.z / ZS / FY), live = new Set(); WL.flock.length = 0;
  if (day) for (let j = j0 - 2; j <= j0 + 2; j++) for (let i = i0 - 2; i <= i0 + 2; i++) {
    const tile = i + ',' + j, s = coSlot('fl' + tile, FLEN, T); if (R01('fl?' + tile, s.i) > .2) continue; const key = tile + ':' + s.i; let G = FL.get(key);
    if (!G) { let at = null; for (let k = 0; k < 5 && !at; k++) { const x = (i + .15 + R01(key, 'x' + k) * .7) * FX, y = (j + .15 + R01(key, 'y' + k) * .7) * FY; if (open(x, y) && open(x + 1, y) && open(x, y + 1) && open(x - 1, y)) at = [x, y]; } FL.set(key, G = { at, L: null, from: T - s.t }); }
    if (!G.at || Math.hypot(G.at[0] - F.x, G.at[1] * ZS - F.z) > 24) continue; live.add(key);
    if (!G.L) { G.L = []; G.n = 2 + (R01(key, 'n') * 3 | 0); } if (G.L.length < G.n) { const kinds = SMALL[R01(key, 'k') * SMALL.length | 0]; for (let q = G.L.length; q < G.n; q++) { let b; try { b = V.birdSoon(() => V.bird(kinds[q % kinds.length])); if (!b) break; b.root.scale.multiplyScalar(.68); } catch (e) { G.n = G.L.length; break; } G.L.push(new Wild(b, G.at[0] + (R01(key, 'a' + q) - .5) * 1.8, G.at[1] + (R01(key, 'b' + q) - .5) * 1.6, { flies: 1, once: 1, group: 'f:' + key, roam: 1.2, shy: 1.8 + R01(key, 's' + q) * .8, pace: .8, from: G.from + q * .25, till: G.from + FLEN - 7 }, 'f:' + key + ':' + q)); } }
    for (const w of G.L) if (!w.gone) { w.frame(dt, t); if (w.gone) w.b.root.visible = false; else WL.flock.push(w); }
  }
  for (const [k, G] of FL) if (!live.has(k)) { if (G.L) for (const w of G.L) w.remove(); G.L = null; if (FL.size > 60) FL.delete(k); }
}
/* a harbour, a quay, a fishing beach: wherever two or more things of that sort stand by the water. The water in squares of 20 units: each has its own gulls, round and round by the clock */
const HARB = /pier|jetty|quay|crab-pot|creel|net|boat|mooring|slip|crane|buoy|fish/, GT = 20, GQ = new Map(); let harbs = null;
function gullsOf(i, j) {
  const k = i + ',' + j; let q = GQ.get(k); if (q) return q; if (!harbs) { harbs = []; try { for (const p of gardenIslandData().static || []) if (HARB.test(p.kind || p.id || '')) harbs.push([p.x, p.y * ZS]); } catch (e) { harbs = []; } }
  const cx = (i + .5) * GT, cz = (j + .5) * GT; let n = 0; for (const [dx, dz] of [[0, 0], [-7, 0], [7, 0], [0, -7], [0, 7], [-5, -5], [5, 5]]) if (wet(cx + dx, (cz + dz) / ZS)) n++; let h = 0; if (n >= 4) for (const p of harbs) if (Math.abs(p[0] - cx) + Math.abs(p[1] - cz) < 26) h++; q = { cx, cz, n: n < 4 ? 0 : h >= 2 ? 3 : R01('gull', k) < .35 ? 1 : 0, k }; if (GQ.size > 300) GQ.clear(); GQ.set(k, q); return q;
}
const GB = new Map();
function gulls(dt, t) {
  const F = U.uFocus.value, T = CW.T(), seen = new Set(), i0 = Math.floor(F.x / GT), j0 = Math.floor(F.z / GT), cam = S.camera && S.camera.position; WL.gulls.length = 0;
  if (U.uNight.value < .5) for (let j = j0 - 1; j <= j0 + 1; j++) for (let i = i0 - 1; i <= i0 + 1; i++) { const q = gullsOf(i, j); for (let n = 0; n < q.n; n++) {
    const key = q.k + ':' + n; seen.add(key); let b = GB.get(key); if (!b) { if (GB.size > 14) continue; try { b = V.birdSoon(V.gull); } catch (e) { return; } if (!b) continue; GB.set(key, b); } const r = 4 + R01(key, 'r') * 4, a = (R01(key, 'a') * TAU + T * (.28 + R01(key, 's') * .14)) % TAU, x = q.cx + Math.sin(T * .021 + n) * 4 + Math.cos(a) * r * 1.4, z = q.cz + Math.cos(T * .017 + n * 2) * 4 + Math.sin(a) * r, h = 3 + R01(key, 'h') * 1.6 + Math.sin(T * .5 + r) * .4, g = V.waterY(x, z / ZS);
    b.root.visible = !cam || Math.hypot(cam.x - x, cam.y - g - h, cam.z - z) > 3.2;   // (never one at the lens as big as a boat)
    b.set({ x, y: z / ZS, yaw: Math.atan2(-Math.sin(a) * 1.4, Math.cos(a)), speed: 2, lift: h, ground: g }); b.frame(dt, t); WL.gulls.push({ b, x, y: z / ZS, key }); } }
  for (const [k, b] of GB) if (!seen.has(k)) { b.remove(); GB.delete(k); }
}
V.parts.push({ name: 'wild', frame(dt, t) { if (typeof _gw === 'undefined' || !V.playing || !WL.on || !V.Pet) return; guests(dt, t); flock(dt, t); gulls(dt, t); } });
}
