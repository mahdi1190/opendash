/* ============================================================
   TOPS: the upper side of every thing, as a pair of feet knows it.
   The first time anybody comes near, a thing's own shape is laid
   on a fine grid seen from above, and the grid keeps how high it
   stands. From then on a wall, a table, a crate, a boulder or a
   roof can be stood on, walked along and jumped from, with nothing
   written down for any of them (94-garden-zz-7tops.js does the
   moving; friends' screens read the same grids).
   ============================================================ */
const TP = V.tops = { step: .1, none: -1e6, list: [], at: null, made: 0 }, _ta = new THREE.Vector3(), _tb = new THREE.Vector3(), _tc = new THREE.Vector3(), _tpm = new THREE.Matrix4();
/** Not for standing on: ground paint, crossings (they are ground already), boats, anything drawn as light, mist or glass, and whatever turns. */
const topless = (it) => !it.node || !it.box || it.flat || /^(cross|sea|plant)$/.test(it.kind) || it.box.max.y - it.box.min.y < .28 || (it.box.max.x - it.box.min.x) * (it.box.max.z - it.box.min.z) > 900;
function topGrid(it) {
  const b = it.box, q = (it.box.max.x - it.box.min.x) * (it.box.max.z - it.box.min.z) < 9 ? TP.step / 2 : TP.step, x0 = b.min.x - q, z0 = b.min.z - q, nx = Math.ceil((b.max.x - x0) / q) + 2, nz = Math.ceil((b.max.z - z0) / q) + 2, H = new Float32Array(nx * nz).fill(TP.none), spin = new Set(); for (const p of it.parts || []) if (p.spin && p.node) spin.add(p.node);
  const lay = (a, b2, c) => {
    const lx = Math.min(a.x, b2.x, c.x), hx = Math.max(a.x, b2.x, c.x), lz = Math.min(a.z, b2.z, c.z), hz = Math.max(a.z, b2.z, c.z), i0 = Math.max(0, Math.floor((lx - x0) / q)), i1 = Math.min(nx - 1, Math.ceil((hx - x0) / q)), j0 = Math.max(0, Math.floor((lz - z0) / q)), j1 = Math.min(nz - 1, Math.ceil((hz - z0) / q)), D = (b2.z - c.z) * (a.x - c.x) + (c.x - b2.x) * (a.z - c.z);
    for (const p of [a, b2, c]) { const k = Math.round((p.z - z0) / q) * nx + Math.round((p.x - x0) / q); if (p.y > H[k]) H[k] = p.y; } if (Math.abs(D) < 1e-7) return;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const x = x0 + i * q, z = z0 + j * q, u = ((b2.z - c.z) * (x - c.x) + (c.x - b2.x) * (z - c.z)) / D, v = ((c.z - a.z) * (x - c.x) + (a.x - c.x) * (z - c.z)) / D; if (u < -.001 || v < -.001 || u + v > 1.001) continue; const y = u * a.y + v * b2.y + (1 - u - v) * c.y, k = j * nx + i; if (y > H[k]) H[k] = y; }
  };
  const walk = (o) => {
    if (spin.has(o) || o.userData.noTop) return; if (o.isMesh && o.geometry && o.visible) {
      const m = Array.isArray(o.material) ? o.material[0] : o.material, g = o.geometry, P = g.getAttribute('position'), I = g.index; if (P && !m.isShaderMaterial && !(m.transparent && m.opacity < .9) && m !== mats.water3 && m !== mats.falls && !(m.alphaTest > .2)) {
        const n = I ? I.count : P.count, put = (M) => { for (let k = 0; k + 2 < n; k += 3) { _ta.fromBufferAttribute(P, I ? I.getX(k) : k).applyMatrix4(M); _tb.fromBufferAttribute(P, I ? I.getX(k + 1) : k + 1).applyMatrix4(M); _tc.fromBufferAttribute(P, I ? I.getX(k + 2) : k + 2).applyMatrix4(M); lay(_ta, _tb, _tc); } };
        if (o.isInstancedMesh) for (let k = 0; k < o.count; k++) { o.getMatrixAt(k, _tpm); put(_tpm.premultiply(o.matrixWorld)); } else put(o.matrixWorld);
      }
    }
    for (const c of o.children) walk(c);
  };
  it.node.updateWorldMatrix(true, true); walk(it.node); TP.made++; return { x0, z0, nx, nz, H, q };   // (q: benches, crates and chairs twice as fine: one sits on them anywhere, 94-garden-zz-7rest.js)
}
/** The things about here, looked up again every few steps. */
function topsBy(x, z) {
  const n = W3.items.size; if (TP.at && TP.n === n && Math.abs(TP.at[0] - x) < 3 && Math.abs(TP.at[1] - z) < 3 && V.t - TP.t < 2) return TP.list; TP.at = [x, z]; TP.n = n; TP.t = V.t; TP.list = [];
  for (const it of W3.items.values()) { const b = it.box; if (!b || b.min.x > x + 9 || b.max.x < x - 9 || b.min.z > z + 9 || b.max.z < z - 9 || topless(it)) continue; TP.list.push(it); } return TP.list;
}
/** How high the highest thing stands at (x, y) in cells; null where there is only ground. */
V.topOf = (x, y, feet) => {
  const z = y * ZS; let h = TP.none; for (const it of topsBy(x, z)) { const b = it.box; if (feet && V.soft(it)) continue; if (x < b.min.x - .05 || x > b.max.x + .05 || z < b.min.z - .05 || z > b.max.z + .05) continue; const key = it.sig + '|' + it.node.uuid, G = it.topKey === key ? it.top : (it.topKey = key, it.top = topGrid(it)), i = Math.round((x - G.x0) / G.q), j = Math.round((z - G.z0) / G.q); if (i < 0 || j < 0 || i >= G.nx || j >= G.nz) continue; const v = G.H[j * G.nx + i]; if (v > h) h = v; }
  return h > TP.none ? h : null;
};
/** How far off, along the ground, the thing is that a point is out of sight behind; 0: nothing. Followed from there toward the camera over the same grids. h: how high above sea level. */
V.hiddenAt = (x, z, h) => {
  const c = V.stage.camera.position; let dx = c.x - x, dy = c.y - h, dz = c.z - z; const L = Math.hypot(dx, dy, dz) || 1; dx /= L; dy /= L; dz /= L;
  if (V.underground) { return 0; }   // (down here it is the rock itself: a bend of the wall between you and the picture)
  for (let s = .22; s < Math.min(L - 1, 9); s += .14 + s * .03) { const a = x + dx * s, b = (z + dz * s) / ZS, g = h + dy * s, t = V.topOf(a, b); if (t != null && t > g + .03) return s * Math.hypot(dx, dz); } return 0;
};
/** The same for somebody at p (feet, in the world): both sides of their head are behind things. */
V.hidden = (p) => { V.roofed = false; const c = V.stage.camera.position, dx = c.x - p.x, dz = c.z - p.z, l = Math.hypot(dx, dz) || 1; if (!V.underground && V.coverAt) { const y0 = p.y + 1, t = V.coverAt(p.x, p.z, y0), rise = (c.y - y0) / l; if (t != null && t < c.y && rise > .1) { const s = (t - y0) / rise, u = V.coverAt(p.x + dx / l * s, p.z + dz / l * s, y0); if (u != null && u < c.y) { V.roofed = true; return Math.max(.3, s); } } }   /* (under a roof of the map: a covered bridge, an arcade, a market hall) */
  const rx = dz / l * .15, rz = -dx / l * .15, h = p.y + 1.02; const a = V.hiddenAt(p.x + rx, p.z + rz, h), b = a && V.hiddenAt(p.x - rx, p.z - rz, h); if (b) return Math.min(a, b); const e = V.hiddenAt(p.x + rx, p.z + rz, p.y + .6), f = e > 2 && V.hiddenAt(p.x - rx, p.z - rz, p.y + .6); return f > 2 ? Math.min(e, f) : 0; };   // (a roof further off that takes all of you but the hair counts too)
/** The camera goes up over a cliff's edge or a bank that comes between (houses open instead: 92-cam-open.js): how much steeper than `pitch` it wants to look, 0 to .42, for somebody at (x, z), feet at y. Things right beside you are left to the opening. */
const RISE = { at: 0, want: 0, low: 0 };
V.riseFor = (x, y, z, c, pitch) => {
  if (V.t < RISE.at) return RISE.want; RISE.at = V.t + .14; if (c.dist > 26 || V.cine || typeof gardenLayer === 'function' && gardenLayer() || typeof gardenGliding === 'function' && gardenGliding()) return RISE.want = 0;
  /* on a roof: over its ridge, so that you stand before the lens and not behind your own slates */
  if (typeof _tops !== 'undefined' && _tops.on && V.cityAt) { const CT = V.cityMake, u = Math.sin(c.yaw), w = Math.cos(c.yaw); let k = 0; for (; k < 11; k++) { const tn = Math.tan(Math.min(1.25, pitch + k * .07)); let ok = true; for (let s = .3; s < 7 && ok; s += .35) { const X = x + u * s, Z = z - .35 * ZS + w * s, q = V.cityAt(X, Z), r = q && q.up ? CT.roofAt(q, X, Z) : null; if (r != null && r > y + .3 + s * tn) ok = false; } if (ok) break; } const n = k * .07; if (n >= RISE.want) { RISE.want = n; RISE.low = V.t; } else if (V.t - RISE.low > 1.3) { RISE.want = n; RISE.low = V.t; } return RISE.want; }
  let need = 0; for (let k = 0; k <= 8; k++) { const p = pitch + k * .07, u = Math.sin(c.yaw), w = Math.cos(c.yaw), tn = Math.tan(p), L = c.dist * Math.cos(p) + .8; let ok = true; for (let s = 1.9; s < L && ok; s += .3) for (const q of [-.35, .35]) { const X = x + u * s + w * q, Z = z + w * s - u * q, e = y + .75 + s * tn - .3; if (V.height(X, Z / ZS) > e) { ok = false; break; } } if (ok) { need = k * .07; break; } if (k === 8) need = 0; }
  if (need >= RISE.want) { RISE.want = need; RISE.low = V.t; } else if (V.t - RISE.low > 1.3) { RISE.want = need; RISE.low = V.t; } return RISE.want;
};
/** Something solid beside (x, y), at height h over the ground there, looking along the ground at angle a: { d: how far, a: straight at its face }, or null. */
const _wr = new THREE.Raycaster(), _wn = new THREE.Vector3();
V.wallAt = (x, y, a, h, max) => {
  const z = y * ZS, g = V.height(x, y); _wr.near = 0; _wr.far = max; _wr.ray.origin.set(x, g + h, z); _wr.ray.direction.set(Math.cos(a), 0, Math.sin(a)); let best = null;
  for (const it of topsBy(x, z)) { const b = it.box; if (x < b.min.x - max || x > b.max.x + max || z < b.min.z - max || z > b.max.z + max || g + h < b.min.y || g + h > b.max.y) continue; for (const q of _wr.intersectObject(it.node, true)) { const m = Array.isArray(q.object.material) ? q.object.material[0] : q.object.material; if (!q.face || !q.object.visible || m.isShaderMaterial || m.transparent && m.opacity < .9) continue; if (!best || q.distance < best.d) { _wn.copy(q.face.normal).transformDirection(q.object.matrixWorld); best = { d: q.distance, n: [_wn.x, _wn.y, _wn.z] }; } break; } }
  if (!best) return null; let [nx, , nz] = best.n; if (nx * Math.cos(a) + nz * Math.sin(a) > 0) { nx = -nx; nz = -nz; } return { d: best.d, a: Math.hypot(nx, nz) > .8 ? Math.atan2(-nz, -nx) : null };
};
/** Room for feet at (x, y)? { h: how high, thin: they stand on something narrow }, or null. */
V.footing = (x, y) => {
  const c = V.topOf(x, y, 1); if (c == null) return null; let sum = c, n = 1, lost = 0, hi = 0; for (const [dx, dz] of [[.13, 0], [-.13, 0], [0, .13], [0, -.13]]) { const q = V.topOf(x + dx, y + dz / ZS, 1); if (q == null || q < c - .3) { lost++; continue; } if (q > c + .3) { hi++; continue; } sum += q; n++; }
  if (lost > 3 || hi > 2) return null; const h = sum / n; return h - V.height(x, y) < .3 ? null : { h, thin: lost >= 2, pole: lost >= 3 };
};
/** The nearest edge to (x, y) up here with room for a pair of legs over it: { x, y (where to sit), yaw }, or null. */
V.topEdge = (x, y) => {
  const F = V.topOf(x, y); if (F == null) return null; let best = null, cost = 1.05; for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, c = Math.cos(a), s = Math.sin(a); let last = F, at = 0; for (let d = .05; d < cost; d += .05) { const h = V.topOf(x + c * d, y + s * d / ZS); if (h != null && Math.abs(h - last) < .25) { last = h; at = d; continue; } if (h != null && h > last - .55) break; const o = V.topOf(x + c * (d + .3), y + s * (d + .3) / ZS); if (o != null && o > last - .55 || last - V.height(x + c * (d + .3), y + s * (d + .3) / ZS) < .5) break; const k = d + (s < -.3 ? .25 : 0); if (k < cost) { cost = k; best = { x: x + c * (at - .06), y: y + s * (at - .06) / ZS, yaw: Math.atan2(c, s), h: last }; } break; } }
  return best;
};
/** A body up on something, me or a friend: arms out where it is narrow, one leg on a post, legs over the edge when they sit. */
const topBody = (r, x, y, p, id, up) => {
  let to = null; if (up && r.sp < .3 && id === 'sit') { const k = x.toFixed(2) + y.toFixed(2); if (r.edgeAt !== k) { r.edgeAt = k; r.edge = V.topEdge(x, y); } if (r.edge) to = r.edge; } else r.edgeAt = null;
  r.edgeK = clamp((r.edgeK || 0) + (to ? .05 : -.08), 0, 1); if (to) r.edgeTo = to; const e = r.edgeK > 0 && r.edgeTo, q = sstep(0, 1, r.edgeK), out = { p, x, y, yaw: null, h: null }; if (e) { out.x = lerp(x, e.x, q); out.y = lerp(y, e.y, q); if (to) { out.yaw = e.yaw; out.h = e.h; if (r.edgeK > .45) out.p = 'dangle'; } }
  else if (up && r.sp > 3.2 && V.footing) { const F = V.footing(x, y); if (F && F.roof > .5 && -(Math.sin(r.yaw) * F.gx + Math.cos(r.yaw) * F.gz) / F.roof > .7) out.p = 'sledge'; }   /* (down the slates sitting, at a run: the same on every screen, from where they go) */
  else if (up && p === 'idle') { const F = V.footing(x, y); if (F && F.thin) out.p = F.pole && r.sp < .2 ? 'oneleg' : 'balance'; } return out;
};
/** While you are up on something, the picture follows you there. */
{ const top0 = V.top; V.top = (x, y) => { const h = top0(x, y); if (typeof gardenTopHeight !== 'function' || Math.abs(x - _gw.px) > .8 || Math.abs(y - _gw.py) > .8) return h; const g = gardenTopHeight(); return g == null ? h : Math.max(h, g); }; }
