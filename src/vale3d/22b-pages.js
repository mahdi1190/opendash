/* ============================================================
   WHAT STANDS STILL SHARES ITS DRAWS. A square full of stalls, boards and walls was two hundred things drawn one by one, though nearly all of them wear one surface. Their corners are laid
   into a few big pages (BatchedMesh) and a page is one draw, for the lens and for the sun.
     new V.Book(name, () => material, o)   pages of one surface (the material made with { melt: 'batch' }, 00-core.js); o: verts, index (room in a page), cast, cull (each thing asked by itself whether it is in the picture), sec (how long a melt takes)
     book.fits(geo)                        can it lie in a page?        book.add(geo, matrix, on) -> h        book.show(h, on)   at once
     book.melt(h, dir, end)                dot by dot: dir -1 it comes, 1 it goes, then end(h) (22-melt.js)     book.drop(h)       its place is free again
     V.pageItem(it, parts)                 a thing just put in the world (70-world.js): its still meshes go into a page. They stay in the tree for hands, feet and outlines, on a layer (V.PAGED) the lens does not look at
     V.pagesPass()                         before every picture: whoever has been moved, painted or taken away meanwhile is an ordinary mesh again
   A shape's lists lie in the page only (its own are windows into it), so they are not kept twice.
   ============================================================ */
{
let passing = false; const PAGED = V.PAGED = 1 << 30, BOOKS = [], ITEMS = new Set(), _c = new THREE.Vector4();   // (a ray meets what lies on this layer as before: 00-a-three.js, which knows the same number)
/* What the card has the page need not keep: of a page and of the shapes in it only the corners' places and their order stay here (rays and feet go by them). A shape that comes later is written straight
   into the card's list, and whoever asks for such a list after all gets it back from there: a slow thing for a rare case, as in 89-ready.js. */
V.pagesLet = { bytes: 0, back: 0 };
/* Two things are asked of nearly every shape long after it went to the card: does anything on it glow (79-life.js), and which way its corners look (a roof keeps the snow off: 21b-cover.js). Fetching the lists
   back for that stopped the picture for as long as the card had work in hand, a tenth of a second and more. So both are written down before the lists go: g.lights, and g.looks (of every g.looks.st-th corner; its length means nothing). */
V.noted = (g) => {
  if (g.lights !== undefined || !g.attributes.position) return; const A = g.attributes, w = A.glow, n = A.normal, plain = (a) => a && a.isBufferAttribute && !a.isInterleavedBufferAttribute && !a.lentOut; g.lights = false; if (plain(w)) { const G = w.array; for (let i = 0; i < G.length; i += 7) if (G[i] > .5) { g.lights = true; break; } }
  if (!plain(n) || g.userData.crown || g.userData.sewn) return; const c = A.position.count, z = n.itemSize, st = Math.max(1, Math.floor(c / 1500)), N = n.array, D = new N.constructor(Math.ceil(c / st) * 3); for (let i = 0, j = 0; i < c; i += st, j += 3) { D[j] = N[i * z]; D[j + 1] = N[i * z + 1]; D[j + 2] = N[i * z + 2]; } g.looks = D; g.looks.st = st;
};
const NOP = () => {}, kept = function () { const g = S.r.getContext(); this.kept = g.getParameter(g.ARRAY_BUFFER_BINDING); this.clearUpdateRanges(); };
const onCard = (a, T, from, n, buf) => { const put = (v) => Object.defineProperty(a, 'array', { value: v, writable: true, configurable: true, enumerable: true }); Object.defineProperty(a, 'array', { configurable: true, enumerable: true, set: put, get() { const v = new T(n), c = S.r && S.r.getContext(); if (c) { const was = c.getParameter(c.ARRAY_BUFFER_BINDING); const t = c.createBuffer(); c.bindBuffer(c.ARRAY_BUFFER, buf); c.bindBuffer(c.COPY_WRITE_BUFFER, t); c.bufferData(c.COPY_WRITE_BUFFER, v.byteLength, c.STREAM_READ); c.copyBufferSubData(c.ARRAY_BUFFER, c.COPY_WRITE_BUFFER, from, 0, v.byteLength); c.getBufferSubData(c.COPY_WRITE_BUFFER, 0, v); /* (never from the middle of a buffer: Chrome may let go of the wrong memory for that, and the page is gone) */ c.bindBuffer(c.COPY_WRITE_BUFFER, null); c.deleteBuffer(t); c.bindBuffer(c.ARRAY_BUFFER, was); } V.pagesLet.back++; put(v); return v; } }); };
const lean = (p) => {
  const G = p.m.geometry, A = G.attributes, L = []; for (const k in A) if (k !== 'position') { const a = A[k]; if (!a.kept || a.updateRanges.length) return; L.push(k); }
  p.T = {}; for (const k of L) p.T[k] = A[k].array.constructor; for (const s of p.all) if (s.g) for (const k of L) windowOf(p, s, k); for (const k of L) { const a = A[k]; V.pagesLet.bytes += a.array.byteLength; onCard(a, p.T[k], 0, a.array.length, a.kept); a.onUploadCallback = NOP; } p.let = true;
};
const windowOf = (p, s, k) => { const a = s.g.attributes[k], w = a.itemSize, R = p.m.getGeometryRangeAt(s.id); onCard(a, p.T[k], R.vertexStart * w * p.T[k].BYTES_PER_ELEMENT, a.count * w, p.m.geometry.attributes[k].kept); };
/** A shape is written into its page: by three.js, or, once the page has let go, its corners' places by three.js and the rest by hand. */
const write = (p, g, f) => {
  if (!p.let) return f(); const G = p.m.geometry, A = G.attributes, c = S.r.getContext(), was = c.getParameter(c.ARRAY_BUFFER_BINDING); let id; G.attributes = { position: A.position }; try { id = f(); } finally { G.attributes = A; }
  const at = p.m.getGeometryRangeAt(id).vertexStart; for (const k in p.T) { c.bindBuffer(c.ARRAY_BUFFER, A[k].kept); c.bufferSubData(c.ARRAY_BUFFER, at * A[k].itemSize * p.T[k].BYTES_PER_ELEMENT, g.attributes[k].array); } c.bindBuffer(c.ARRAY_BUFFER, was); return id;
};
const stale = (h) => V.sunStaleAt(h.x, h.y, h.z, h.r);
V.pageHand = { write, lean, first(p) { const A = p.m.geometry.attributes; for (const k in A) if (k !== 'position' && A[k].onUploadCallback !== kept) A[k].onUploadCallback = kept; } };   // (the street's pages, 54-street-0pool.js)
V.Book = class {
  constructor(name, mat, o) { this.name = name; this.mat = mat; this.o = Object.assign({ verts: 150000, index: 420000, cast: true, cull: false, sec: .5 }, o); this.clear(); BOOKS.push(this); }
  clear() { this.pages = []; this.of = new WeakMap(); this.on = new Set(); }
  /** What its corners are made of; '' when it cannot lie in a page (its lists are on the card already, or not plain ones). */
  fits(g) {
    if (g && this.of.get(g)) return 'laid'; if (!g || g.morphAttributes.position || g.drawRange.start || g.drawRange.count !== Infinity || !g.attributes.position || !g.attributes.position.count) return ''; const L = [];
    for (const k in g.attributes) { const a = g.attributes[k]; if (!a.isBufferAttribute || a.isInstancedBufferAttribute || a.lentOut || a.version && a.updateRanges.length) return ''; L.push(k + a.itemSize + (a.normalized ? 'n' : '') + a.array.constructor.name); } return (g.index ? 'i ' : '- ') + L.sort().join();
  }
  _lay(g) {
    let s = this.of.get(g); if (s) return s; V.noted(g); const sig = this.fits(g), nv = g.attributes.position.count, ni = g.index ? g.index.count : 0; if (!g.boundingSphere) g.computeBoundingSphere();
    for (const p of this.pages) if (p.sig === sig) { const i = p.free.findIndex(q => q.nv >= nv && q.ni >= ni && q.nv <= nv * 1.6 + 300); if (i >= 0) { s = p.free.splice(i, 1)[0]; write(p, g, () => p.m.setGeometryAt(s.id, g)); break; } if (p.m.unusedVertexCount >= nv && (!ni || p.m.unusedIndexCount >= ni)) { s = { p, id: write(p, g, () => p.m.addGeometry(g)), nv, ni }; p.all.push(s); p.slots++; break; } }
    if (!s) { let b = null, P = null; for (const p of this.pages) if (p.sig === sig) for (const q of p.free) if (q.nv >= nv && q.ni >= ni && (!b || q.nv < b.nv)) { b = q; P = p; } if (b) { P.free.splice(P.free.indexOf(b), 1); s = b; write(P, g, () => P.m.setGeometryAt(s.id, g)); } }   // (rather too large a place than another page: a walk through every town made page after page)
    if (!s) { const o = this.o, few = this.pages.some(q => q.sig === sig) ? 1 : .35 /* (a first page is a small one: some kinds of corners are rare) */, m = new THREE.BatchedMesh(256, Math.max(o.verts * few | 0, nv), Math.max(ni ? o.index * few | 0 : 1, ni), this.mat()), p = { m, sig, cap: 256, n: 0, slots: 1, free: [], all: [], let: false }; m._initColorsTexture(); /* (its colours from birth: a page that gets them with its first thing is another program than the one that was asked for) */ m.name = this.name + ' page ' + this.pages.length; m.frustumCulled = false; m.perObjectFrustumCulled = !!o.cull; m.sortObjects = false; m.castShadow = o.cast; m.receiveShadow = true; m.matrixAutoUpdate = false; m.raycast = () => {}; m.userData.noTop = true; s = { p, id: m.addGeometry(g), nv, ni }; p.all.push(s); V.pageHand.first(p); this.pages.push(p); S.things.add(m); }
    s.n = 0; s.g = g; s.keep = !!g.userData.shared; this.of.set(g, s); const R = s.p.m.getGeometryRangeAt(s.id), A = s.p.m.geometry.attributes; for (const k in g.attributes) { const a = g.attributes[k], w = a.itemSize; if (s.p.let && k !== 'position') windowOf(s.p, s, k); else a.array = A[k].array.subarray(R.vertexStart * w, (R.vertexStart + nv) * w); } return s;
  }
  add(g, matrix, on) { const s = this._lay(g), p = s.p, e = matrix.elements, b = g.boundingSphere, k = Math.hypot(e[0], e[1], e[2]); if (p.n >= p.cap) { p.cap *= 2; p.m.setInstanceCount(p.cap); } p.n++; s.n++; const h = { s, i: p.m.addInstance(s.id), on: on !== false, go: 0, dir: 0, end: null, x: e[12], y: e[13], z: e[14], r: (b.radius + b.center.length()) * k }; stale(h); p.m.setMatrixAt(h.i, matrix); this._tint(h, 0); if (!h.on) p.m.setVisibleAt(h.i, false); p.m.visible = true; return h; }
  _tint(h, go) { h.s.p.m.setColorAt(h.i, _c.set(1, 1, 1, 1 + go)); }
  show(h, on) { if (h.dir) { h.dir = 0; h.go = 0; h.end = null; this.on.delete(h); this._tint(h, 0); } if (h.on !== on) { if (!passing) stale(h); h.on = on; h.s.p.m.setVisibleAt(h.i, on); } }
  melt(h, dir, end) { if (h.dir === dir) { h.end = end || null; return; } h.go = h.dir ? 1 - h.go : 0; h.dir = dir; h.end = end || null; if (!h.on) { stale(h); h.on = true; h.s.p.m.setVisibleAt(h.i, true); } this.on.add(h); this._tint(h, dir * V.melt.k(h.go)); }
  drop(h) { const s = h.s, p = s.p; if (h.gone) return; stale(h); h.gone = true; this.on.delete(h); p.m.deleteInstance(h.i); p.n--; if (!p.n) p.m.visible = false; if (!--s.n && !s.keep) { this.of.delete(s.g); s.g = null; p.free.push(s); } }
  /** A shared shape nobody shows any more gives its place back (whoever shared it has forgotten it). */
  forget(g) { const s = this.of.get(g); if (!s || s.n) return; this.of.delete(g); s.g = null; s.p.free.push(s); }
  /** Pages with nothing in them go; one of each kind of corners stays. */
  tidy() { for (const p of this.pages) if (!p.let && p.m.geometry.attributes.position.version) lean(p); for (let i = this.pages.length - 1; i >= 0; i--) { const p = this.pages[i]; if (p.n || p.free.length < p.slots || !this.pages.some(q => q !== p && q.sig === p.sig)) { p.idle = 0; continue; } if (!p.idle) { p.idle = V.t || .01; continue; } if (V.t - p.idle < 20) continue; this.pages.splice(i, 1); p.m.removeFromParent(); p.m.geometry.userData.last = 1; p.m.dispose(); } }
  /** The shape has lists of its own again (its place in the page is given to another). */
  own(h) { const s = h.s; if (s.keep || s.n > 1) return; for (const k in s.g.attributes) { const a = s.g.attributes[k]; a.array = a.array.slice(); } }
  step(dt) { const d = Math.min(.1, dt || 0) / this.o.sec; for (const h of this.on) { if (h.s.p.m.layers.mask === 0) continue; /* (its page is still on the way to the card) */ h.go += d; if (h.go < 1) { this._tint(h, h.dir * V.melt.k(h.go)); continue; } const gone = h.dir > 0, end = h.end; this.show(h, !gone); if (end) end(h); } }
};
let solid = null; const book = () => solid || (solid = new V.Book('still', () => mats.solidPage || (mats.solidPage = V.detail.mat('solidpage', { fDecl: GLSL_HOLE, fColor: HOLE_CUT, melt: 'batch' })))), PLAIN = THREE.Object3D.prototype;
const soft = (b) => { const r = b.min.distanceTo(b.max) / 2; return V.melt.seen((b.min.x + b.max.x) / 2, (b.min.y + b.max.y) / 2, (b.min.z + b.max.z) / 2, r); };
V.pageForget = (g) => { if (solid) solid.forget(g); };
V.pagesTidy = () => { for (const b of BOOKS) b.tidy(); };
V.pageItem = (it, parts) => {
  if (!it.node.parent || !it.node.parent.isCell || V.pagesOff || !V.detail) return; const moving = parts && parts.length ? new Set(parts.map(p => p.node)) : null, B = book(), L = []; let come = null;
  const walk = (o) => {
    if (moving && moving.has(o) || !o.visible) return; if (o.isMesh && o.material === mats.solid && !o.isInstancedMesh && !o.isSkinnedMesh && !o.isBatchedMesh && o.castShadow && o.receiveShadow && o.layers.mask === 1 && !o.renderOrder && !o.customDepthMaterial && o.onBeforeRender === PLAIN.onBeforeRender && o.onAfterRender === PLAIN.onAfterRender && o.geometry.attributes.position && o.geometry.attributes.position.count < 14000 /* (a big thing saves one draw and costs much room) */ && o.matrixWorld.determinant() > 0 && B.fits(o.geometry)) {
      if (come === null) come = soft(it.box); const h = B.add(o.geometry, o.matrixWorld); if (come) B.melt(h, -1); o.layers.mask = PAGED; L.push({ m: o, h, e: o.matrixWorld.elements.slice() });
    }
    for (const c of o.children) walk(c);
  };
  walk(it.node); if (L.length) { it.paged = L; it.pageOn = true; ITEMS.add(it); }
};
/** It is taken away: what lies in a page goes dot by dot by itself. */
V.pageGone = (it) => { if (!it.paged) return; ITEMS.delete(it); const go = it.pageOn && soft(it.box); for (const q of it.paged) if (go && q.h.on) solid.melt(q.h, 1, h => solid.drop(h)); else solid.drop(q.h); it.paged = null; };
const loose = (q) => { solid.own(q.h); solid.drop(q.h); if (q.m.layers.mask === PAGED) q.m.layers.mask = 1; };
const moved = (a, b) => { for (let i = 0; i < 15; i++) if (Math.abs(a[i] - b[i]) > 1e-4) return true; return false; };
V.pagesPass = () => {
  passing = true; try { pass(); } finally { passing = false; }   // (who is out of the picture is not drawn in it: nothing the sun's map need hear of)
};
const pass = () => {
  for (const it of ITEMS) {
    const n = it.node, c = n.parent; if (!c || !c.isCell) { for (const q of it.paged) loose(q); it.paged = null; ITEMS.delete(it); continue; }   // (picked up, carried, sent off: whoever has it now draws it)
    const on = c.visible && n.visible; if (!on) { if (it.pageOn) { it.pageOn = false; for (const q of it.paged) solid.show(q.h, false); } continue; }
    let left = false; for (const q of it.paged) { const m = q.m; let v = true; for (let o = m; o !== n; o = o.parent) if (!o) { v = null; break; } else if (!o.visible) v = false; if (v === null || m.material !== mats.solid || m.layers.mask !== PAGED || moved(m.matrixWorld.elements, q.e)) { loose(q); q.m = null; left = true; } else if (q.h.on !== v) solid.show(q.h, v); }
    it.pageOn = true; if (left) { it.paged = it.paged.filter(q => q.m); if (!it.paged.length) { it.paged = null; ITEMS.delete(it); } }
  }
};
/** For the curious. */
V.pagesNow = () => BOOKS.map(b => b.name + ': ' + b.pages.map(p => p.n + ' things, ' + p.free.length + ' free, ' + Math.round((1 - p.m.unusedVertexCount / p.m._maxVertexCount) * 100) + ' %').join(' | ') + ', melting ' + b.on.size).concat(ITEMS.size + ' things of the world in pages');
V.parts.push({ name: 'pages', build() { ITEMS.clear(); for (const b of BOOKS) b.clear(); }, frame(dt) { for (const b of BOOKS) if (b.on.size) b.step(dt); } });
}
