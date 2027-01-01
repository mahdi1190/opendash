/* ============================================================
   FEET ON LANDMARKS. Every floor a landmark declares (tops: porches, platforms, steps, ramps, the back of a fallen tree; or deck(o, x, z)) carries
   whoever walks there. Nobody is lifted further than a step at a time: under a gallery you stay under it, up the stairs you come out on it.
     V.markFeet(rows)              the rows of the plan that stand (called by layTown, 53x-mark2-9lay.js); [] takes them away
     V.markStair(x, z, feet)       is that a stair or a ramp of theirs?
     V.markStep(x, z, feet, all)   the floor there for feet at that height above the sea (world units), or null; all: also what one only sits or jumps on
   Walking: one entry in V.decks, so V.stand knows it. Jumping up (Space): V.footing asks here where it finds nothing itself.
   ============================================================ */
{
  const STEP = .5, CELL = 6, SITS = /bench|rim|counter|slab|hill/, NEAR = [[0, 0], [.28, 0], [-.28, 0], [0, .28], [0, -.28]]; let grid = new Map(), rows = [];
  const own = (t, x, z) => {   // one floor of mine at (x, z), its own space: box = middle and FULL sizes
    if (t.from && t.to) { const [x0, z0, h0] = t.from, dx = t.to[0] - x0, dz = t.to[1] - z0, L = dx * dx + dz * dz || 1, q = ((x - x0) * dx + (z - z0) * dz) / L; return q < -.04 || q > 1.04 || Math.abs((x - x0) * dz - (z - z0) * dx) / Math.sqrt(L) > (t.w || 1) / 2 ? null : lerp(h0, t.to[2], clamp(q, 0, 1)); }
    if (t.ramp) { if (Math.abs(z) > t.half) return null; for (let i = 1; i < t.ramp.length; i++) { const [a, h] = t.ramp[i - 1], [b, g] = t.ramp[i]; if (x >= a && x <= b) return lerp(h, g, (x - a) / (b - a || 1)); } return null; }
    if (t.at && t.r && Math.hypot(x - t.at[0], z - t.at[1]) <= t.r) return t.h; if (t.box) return Math.abs(x - t.box[0]) <= t.box[2] / 2 && Math.abs(z - t.box[1]) <= t.box[3] / 2 ? t.h : null; return t.r && !t.at && Math.hypot(x - (t.x || 0), z - (t.z || 0)) <= t.r ? t.h : null;
  };
  const higher = (best, h, y) => (h != null && h <= y + STEP && (best == null || h > best) ? h : best);
  const at = (q, X, Z, feet, all) => { const dx = X - q.x, dz = Z - q.z, x = dx * q.c - dz * q.s, z = dx * q.s + dz * q.c, y = feet - q.h; let best = null;
    if (q.spec.two) { const T = q.spec.tops; if (T) for (let i = 0; i < T.length; i++) if (all || !SITS.test(T[i].name || '')) best = higher(best, own(T[i], x, z), y); } else best = higher(best, V.markFloor(q.id, x, z, y + .05), y); if (q.spec.deck) best = higher(best, q.spec.deck(q.o, x, z), y); return best == null ? null : q.h + best; };
  V.markStep = (x, z, feet, all) => { const L = grid.get(Math.floor(x / CELL) * 4096 + Math.floor(z / CELL)); if (!L) return null; let best = null; for (const q of L) { const h = at(q, x, z, feet, all); if (h != null && (best == null || h > best)) best = h; } return best; };
  /** Is there a flight of steps or a ramp under (x, z), or a hand's breadth away, for feet at that height? The shapes feet are held by are the ones for further off, their treads few and tall: there the walker lifts its knees higher (_wfNear, 94-garden-world-6feet.js). */
  V.markStair = (x, z, feet) => { const L = grid.get(Math.floor(x / CELL) * 4096 + Math.floor(z / CELL)); if (!L) return false; for (const q of L) if (q.climb) for (const [a, b] of NEAR) { const dx = x + a - q.x, dz = z + b - q.z, u = dx * q.c - dz * q.s, v = dx * q.s + dz * q.c; for (const t of q.spec.tops) { if (!(t.from || t.strip || t.ramp)) continue; const h = t.strip ? V.markFloor(q.id, u, v, feet - q.h) : own(t, u, v); if (h != null && Math.abs(q.h + h - feet) < .6) return true; } } return false; };
  /* your own feet are remembered from step to step; of others only the place is known, so they get the floor a ramp leads to, or the lowest step */
  const me = { x: 0, y: 0, h: 0, t: -1e9 }, top0 = () => { try { return typeof gardenTopHeight === 'function' ? gardenTopHeight() : null; } catch (e) { return null; } };
  /** What is under the feet without the landmarks: the ground, or the planks and bridges of the streets. */
  const under = (x, y) => { let h = V.height(x, y); for (const d of V.decksAt(x, y)) if (d !== DECK && x >= d.x && x <= d.x + d.w && y >= d.y && y <= d.y + d.h) h = Math.max(h, d.top(x, y)); return h; };
  const DECK = { id: 'marks', x: -1e4, y: -1e4, w: 3e4, h: 3e4, top(x, y) {
    const z = y * ZS, mine = typeof _gw !== 'undefined' && Math.abs(x - _gw.px) + Math.abs(y - _gw.py) < .06; if (!mine && !grid.has(Math.floor(x / CELL) * 4096 + Math.floor(z / CELL))) return -99; const g = under(x, y);
    if (!mine) { let h = V.markStep(x, z, g); for (const q of grid.get(Math.floor(x / CELL) * 4096 + Math.floor(z / CELL))) if (q.climb) { const e = at(q, x, z, 1e4); if (e != null && (h == null || e > h)) h = e; } return h == null ? -99 : h; }
    const now = performance.now(), up = top0(), d = Math.hypot(x - me.x, y - me.y), feet = up != null ? up : now - me.t < 1500 && d < 1.2 || d < .05 ? me.h : g, h = V.markStep(x, z, Math.max(feet, g)); if (Math.abs(x - _gw.px) + Math.abs(y - _gw.py) < 1e-4) { me.x = x; me.y = y; me.t = now; me.h = h == null ? g : Math.max(g, h); } /* (a step that is only tried, over the edge of a stair, is not remembered: it would drop you through the tread you stand on) */ return h == null ? -99 : h;
  } };
  let wired = false; const wire = () => { if (wired || !V.footing) return; wired = true; const foot0 = V.footing; V.footing = (x, y) => { const F = foot0(x, y), z = y * ZS, g = under(x, y), up = top0(), h = V.markStep(x, z, up != null ? up : g + 1.3, true); if (h == null || h - g < .3 || F && F.h >= h - .05) return F; let lost = 0; for (const [a, b] of [[.13, 0], [-.13, 0], [0, .13], [0, -.13]]) { const e = V.markStep(x + a, z + b, h, true); if (e == null || e < h - .3) lost++; } return lost > 3 ? F : { h, thin: lost >= 2, pole: lost >= 3 }; }; };
  V.markFeet = (list) => {
    rows = list; grid = new Map(); for (const m of rows) { const id = V.markOf ? V.markOf(m) : m.kind, spec = V.MARKS[id]; if (!spec || !spec.deck && !(spec.tops || []).length) continue; const t = -(m.turn || 0) * Math.PI / 180, f = spec.foot, R = Math.hypot(Math.max(-f[0], f[1]), Math.max(-f[2], f[3])) + .5, q = { id, spec, o: (spec.opts || (o => o))(Object.assign({ id: m.id }, m.about)), x: m.at[0], z: m.at[1] * ZS, h: m.h, c: Math.cos(t), s: Math.sin(t), climb: (spec.tops || []).some(e => e.from && e.to || e.strip || e.climb) };
      for (let j = Math.floor((q.z - R) / CELL); j <= Math.floor((q.z + R) / CELL); j++) for (let i = Math.floor((q.x - R) / CELL); i <= Math.floor((q.x + R) / CELL); i++) { const k = i * 4096 + j; if (!grid.has(k)) grid.set(k, []); grid.get(k).push(q); } }
  };
  V.parts.push({ name: 'mark-feet', build() {}, frame() { if (!rows.length || !V.decks) return; if (!wired) wire(); if (!V.decks.includes(DECK)) V.decks.push(DECK); /* (the list is made anew with the map: never a picture without these floors, or you sink into the hall you stand in and its slab holds you) */ } });
}
