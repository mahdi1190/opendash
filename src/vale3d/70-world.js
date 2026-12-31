/* ============================================================
   THE WORLD AS IT IS NOW: buildings, crossings, everything planted, placed or left about, kept in step with the game's model.
     V.syncWorld(model)       after any change        V.pick(sx, sy)    what is under the pointer: {kind, id, at} or null
   Whatever has no model of its own yet stands as its old drawing on a card, so nothing in the garden is ever missing.
   ============================================================ */
const W3 = V.world = { items: new Map(), props: new Map(), cards: new Map() };
const _box = new THREE.Box3(), _hit = new THREE.Vector3();
/* A thing in the world: key, mesh, its foot, and a box for the pointer. */
function placeItem(key, kind, id, node, x, y, o) {
  if (V.slicing && V.slicing.key === key) { V.slicing.key = ''; V.melt.heir = node; try { dropItem(key); } finally { V.melt.heir = null; } }   // (what stood here stands until its successor is ready, however many frames that takes)
  o = o || {}; node.position.set(x, o.y == null ? V.height(x, y) : o.y, y * ZS); if (o.ry) node.rotation.y = o.ry; if (o.s) node.scale.multiplyScalar(o.s); node.updateMatrixWorld(true); node.traverse(n => { if (!o.moves) n.matrixAutoUpdate = false; }); (o.moves ? S.things : cellFor(x, y * ZS)).add(node);
  const b = new THREE.Box3().setFromObject(node); node.traverse(n => { const l = n.userData.leaves; if (!l) return; delete n.userData.leaves; for (const m of l) { m.matrixAutoUpdate = false; n.add(m); m.updateMatrixWorld(true); } }); for (const p of o.parts || []) { p.live = !!(p.spin || p.sway || p.flicker || p.night || p.frame); if (p.live) p.node.traverse(n => { n.matrixAutoUpdate = true; }); } const it = { key, kind, id, node, box: b, x, y, sig: o.sig, parts: o.parts, flat: b.max.y - b.min.y < .12, floor: o.floor || 0 }; if (V.seesFloor && !V.seesFloor(it.floor)) node.visible = false;   // (made while you are on another floor: it waits for you)
  if (node.parent && node.parent.isCell) node.parent.box.union(it.box);
  W3.items.set(key, it); W3.put = (W3.put || 0) + 1; if (!o.moves) { V.pageItem(it, o.parts); V.melt.comes(node); } return it;
}
/* What stands still is kept in blocks of 14 units, so that a block nobody sees is passed over whole, by the picture and by the sun's: of a thousand things a fifth is in view. */
const CELLS = W3.cells = new Map(), CELL = 14, _cf = new THREE.Frustum(), _cs = new THREE.Frustum(), _cm = new THREE.Matrix4(), _cb = new THREE.Box3();
function cellFor(x, z) { const k = Math.floor(x / CELL) + ',' + Math.floor(z / CELL); let c = CELLS.get(k); if (c && c.parent === S.things) return c; c = new THREE.Group(); c.name = 'cell'; c.isCell = true; c.matrixAutoUpdate = false; c.box = new THREE.Box3(); c.updateMatrixWorld = function (force) { if (this.visible) THREE.Object3D.prototype.updateMatrixWorld.call(this, force); }; CELLS.set(k, c); S.things.add(c); return c; }
let cellTurn = 0; const _csp = new THREE.Sphere();
/** How far a block really reaches: landmarks grow after they are placed, lids open, so one block a frame is measured again. */
function measure(c) { const b = c.box.makeEmpty(); c.traverse(n => { const g = n.geometry; if (!g) return; if (!g.boundingSphere) g.computeBoundingSphere(); _csp.copy(n.boundingSphere || g.boundingSphere); if (!(_csp.radius >= 0)) return; _csp.applyMatrix4(n.matrixWorld); b.expandByPoint(_cv.copy(_csp.center).addScalar(_csp.radius)); b.expandByPoint(_cv.copy(_csp.center).addScalar(-_csp.radius)); }); }
const _cv = new THREE.Vector3();
/** Something that stands still and belongs to no list of ours: into the block it stands in (its position is where it stands). */
V.standIn = (n) => { const c = cellFor(n.position.x, n.position.z); c.box.makeEmpty(); c.add(n); return n; };
V.cullCells = () => {
  const c = S.camera, h = S.sun.shadow.camera; c.updateMatrixWorld(); _cf.setFromProjectionMatrix(_cm.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse)); _cs.setFromProjectionMatrix(_cm.multiplyMatrices(h.projectionMatrix, h.matrixWorldInverse));
  { const n = CELLS.size; if (n) { cellTurn = (cellTurn + 1) % n; let i = 0; for (const q of CELLS.values()) if (i++ === cellTurn) { if (!q.visible) { q.visible = true; q.updateMatrixWorld(); } measure(q); break; } } }
  for (const [k, q] of CELLS) { if (!q.children.length) { q.removeFromParent(); CELLS.delete(k); continue; } if (V.underground) { q.visible = false; continue; } /* (nothing up in the street hangs over a cellar) */ _cb.copy(q.box).expandByScalar(2.5); q.visible = q.box.isEmpty() || _cf.intersectsBox(_cb) || _cs.intersectsBox(_cb); }
};
/* The building queue: nearest first, a few milliseconds a frame, so nothing the world needs ever stops the picture. What it replaces stands until it is ready. */
const seedOf = (t) => { let h = 7; for (const c of String(t)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
const QUEUE = W3.queue = new Map(); V.WAIT = { wait: 1 };   // (thrown by a maker whose shape is being cut beside the page, 09-work.js: the next one's turn, and this one again in three pictures)
/* lead: this many units sooner than it lies away (a building before the lamps and tubs round it) */
function wantItem(key, sig, x, y, make, lead) { const it = W3.items.get(key); if (it && it.sig === sig) { QUEUE.delete(key); return; } const q = QUEUE.get(key); if (q && q.sig === sig) return; QUEUE.set(key, { key, sig, x, y, make, lead: lead || 0 }); }
/** While the way in is still covered: make what stands near you. True when there is nothing left close by. */
V.NEAR = 25; V.nearWanted = (far) => { const f = U.uFocus.value; for (const q of QUEUE.values()) if (!(q.wait > V.frame) && Math.hypot(q.x - f.x, q.y * ZS - f.z) < (far || V.NEAR)) return true; return false; };
/** Whose turn it is: what is near you before anything further off, there the big before the small and what is in the picture before what is behind you; further off by distance, a landmark sooner. (smallest first) */
function turnOf(q, f, e) { const l = Math.hypot(q.x - f.x, q.y * ZS - f.z); if (l > V.NEAR) return l - q.lead; const dx = q.x - e[12], dz = q.y * ZS - e[14], n = Math.hypot(e[8], e[10]) * Math.hypot(dx, dz) || 1; return l - q.lead + (-(dx * e[8] + dz * e[10]) / n < .6 && l > 4 ? 8 : 0) - 100; }
V.buildNear = (ms, far) => { runQueue(ms); const f = U.uFocus.value; for (const q of QUEUE.values()) if (Math.hypot(q.x - f.x, q.y * ZS - f.z) < far) return false; return true; };
function runQueue(ms) {
  if (!QUEUE.size) return; ms = V.mayTake('things', ms); if (!ms) return; const t0 = performance.now(), f = U.uFocus.value, L = [...QUEUE.values()]; const e = S.camera.matrixWorld.elements; for (const q of L) q.d = turnOf(q, f, e); L.sort((a, b) => a.d - b.d);
  for (const q of L) { if (q.wait > V.frame) continue; QUEUE.delete(q.key); const t1 = performance.now(), old = W3.items.get(q.key), Z = V.playing && V.sliceMake && !V.covered ? q.sl || (q.sl = {}) : null; if (Z) { Z.first = 1; Z.far = Math.hypot(q.x - f.x, q.y * ZS - f.z); Z.until = t0 + ms; Z.key = q.key; } else dropItem(q.key); V.slicing = Z; try { try { q.make(); } finally { V.slicing = null; } if (Z && old && W3.items.get(q.key) === old) dropItem(q.key); V.dear(q.key + (q.kind ? ' ' + q.kind : ''), performance.now() - t1); } catch (e) { if (e === V.WAIT) { q.wait = V.covered ? 0 /* (pictures hardly count under the cover: asked again at the next turn) */ : V.frame + 3; if (!QUEUE.has(q.key)) QUEUE.set(q.key, q); continue; } if (e === V.PAUSE) { if (!QUEUE.has(q.key)) QUEUE.set(q.key, q); break; } const bad = W3.bad = W3.bad || new Set(); if (!bad.has(q.key)) { bad.add(q.key); console.warn('[vale3d] ' + q.key, e); } } if (performance.now() - t0 > ms) break; } V.took(t0);
}
V.runQueue = runQueue; V.wantItem = wantItem;
function dropItem(key) { const it = W3.items.get(key); if (!it) return; W3.items.delete(key); V.pageGone(it); it.node.userData.going = true; V.melt.goes(it.node, () => { it.node.userData.going = false; it.node.removeFromParent(); it.node.traverse(n => { if (n.geometry && !n.userData.shared) { n.geometry.userData.last = 1; n.geometry.dispose(); } }); }); }
/** A model with its moving parts: V.PARTS[id]() -> [{mesh, at, spin, sway}] */
/** What stands outside: a street thing is drawn in its page (54-street-0pool.js), the rest as ever. */
function inGoes(id, make, mat) {
  const Z = V.slicing && (V.slicing.mid || V.slicing.first) ? V.slicing : null, rest = () => { if (Z && performance.now() > Z.until) throw V.PAUSE; }; let M = Z && Z.mid; if (M && M.id !== id) M = null;
  if (M) Z.first = 0; else { M = { id, k: make(), n: 0, base: null }; if (Z) { Z.mid = M; rest(); } }
  if (M.n < 1) { M.k = V.snowTop(M.k, id); M.n = 1; rest(); } if (M.n < 2) { M.base = V.mesh(M.k, mat); M.n = 2; rest(); } if (Z) Z.mid = null; return M;
}
const built = (id, o) => V.poolBuild && V.poolBuild(id, o, 1) || build(id, o);
/* (made, snowed on and turned into a mesh in three goes where the queue is short of time: together they were ten ms of one picture) */
function build(id, o, mat) { const g = new THREE.Group(), { k, base } = inGoes(id, () => V.make(id, o), mat); g.add(base); if (k.crowns) g.userData.leaves = V.leavesOf(id, k, base); if (k.smoke) g.userData.smoke = k.smoke; let parts = null; const P = V.PARTS && V.PARTS[id]; if (P) { try { parts = P(o).map(p => { const n = p.mesh.isObject3D ? p.mesh : V.mesh(p.mesh); n.position.set(...(p.at || [0, 0, 0])); g.add(n); return Object.assign({}, p, { node: n, r0: n.rotation.clone() }); }); } catch (e) { console.warn('[vale3d] parts of ' + id, e); } } return { g, parts }; }
V.PARTS = V.PARTS || {};

/* ---------- cards: the old drawing, stood up, facing the camera ---------- */
let cardCss = null; const cardTex = new Map();
/** What the old drawings need of the page's own styles: gathered once, while the garden is still covered. */
V.cardStyle = function () { if (cardCss != null) return; cardCss = ''; try { const want = /\.(gd|gl|gva|gba|gca|gcp|gb|gda|wd|vf|gt)-/; for (const st of document.styleSheets) { let rules; try { rules = st.cssRules; } catch (e) { continue; } for (const r of rules) { const s = r.selectorText; if (s && s.length < 400 && want.test(s)) { const t = r.style.cssText; if (/fill|stroke|opacity|font|display/.test(s + t)) cardCss += s + '{' + t.replace(/animation[^;]*;?/g, '') + '}'; } } } } catch (e) { /* plain */ } };
function cardFor(svg, done) {
  if (cardTex.has(svg)) { const c = cardTex.get(svg); c.t ? done(c) : c.q.push(done); return; } const c = { q: [done], t: null }; cardTex.set(svg, c); if (cardTex.size > 260) cardTex.delete(cardTex.keys().next().value);
  V.cardStyle();
  const holder = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); holder.style.cssText = 'position:absolute;left:-9999px;top:0;width:400px;height:400px;overflow:visible'; holder.setAttribute('viewBox', '-200 -300 400 400'); const wrap = document.createElementNS('http://www.w3.org/2000/svg', 'g'); wrap.innerHTML = svg; holder.appendChild(wrap); document.body.appendChild(holder); let b; try { b = wrap.getBBox(); } catch (e) { b = null; } holder.remove(); if (!b || !(b.width > .5) || !(b.height > .5)) { c.dead = true; return; }
  const pad = 2, x = b.x - pad, y = b.y - pad, w = b.width + pad * 2, h = b.height + pad * 2, k = Math.min(6, 384 / Math.max(w, h)), src = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${w * k}" height="${h * k}" viewBox="${x} ${y} ${w} ${h}"><style>${cardCss.replace(/[<&]/g, '')}</style>${svg}</svg>`, im = new Image();
  im.onload = () => { const t = new THREE.Texture(im); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.needsUpdate = true; Object.assign(c, { t, x, y, w, h }); for (const f of c.q) f(c); c.q = []; }; im.onerror = () => { c.dead = true; }; im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(src);
}
const PX = 1 / 42;                                                  // the old drawings' pixels, in units
const cardGeo = new THREE.PlaneGeometry(1, 1);
class Card {
  constructor(svg) { this.root = new THREE.Group(); this.svg = null; this.draw(svg); S.actors.add(this.root); }
  draw(svg) { if (svg === this.svg || !svg) return; this.svg = svg; cardFor(svg, (c) => { if (this.svg !== svg || this.gone) return; if (!this.m) { this.mat = patch(new THREE.MeshLambertMaterial({ transparent: false, alphaTest: .35, side: THREE.DoubleSide }), { key: 'cardart', noSnow: true, noRim: true }); const b = this.mat.onBeforeCompile; this.mat.onBeforeCompile = (s, r) => { b(s, r); s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal = normalize((viewMatrix * vec4(0., .8, .6, 0.)).xyz); vec3 nonPerturbedNormal = normal;'); }; this.m = new THREE.Mesh(cardGeo, this.mat); this.m.castShadow = true; this.m.userData.shared = true; this.root.add(this.m); this.neu = true; } this.mat.map = c.t; this.mat.needsUpdate = true; this.c = c; this.m.scale.set(c.w * PX, c.h * PX, 1); this.m.position.set((c.x + c.w / 2) * PX, -(c.y + c.h / 2) * PX, 0); this.h = -c.y * PX; if (this.neu) { this.neu = false; V.melt.comes(this.root); } }); }
  at(x, y, lift, flip) { const g = this.root; g.position.set(x, V.stand(x, y) + (lift || 0) * PX + .02, y * ZS + .02); g.scale.x = flip ? -1 : 1; g.rotation.set(V.cardLean(), S.cam.yaw, 0, 'YXZ'); }
  remove() { this.gone = true; S.actors.remove(this.root); if (this.mat) { V.melt.forget(this.mat); this.mat.dispose(); } }
}
V.Card = Card;

/* ---------- the fixed landmarks ---------- */
const PROP_NAME = { 'ld-cottage-1': ['cottage', 0], 'ld-cottage-2': ['cottage', 1], 'ld-cottage-3': ['cottage', 2], 'ld-cottage-4': ['cottage', 3], 'ld-smoke': ['ld-smoke'] };
/** The two ends of a bridge laid on their banks: a little further on where the bank is still rising at its foot, and no higher than the way there. */
function banks(c) {
  const l = c.line, A = [l[0], l[l.length - 1]], len = Math.hypot(A[1][0] - A[0][0], (A[1][1] - A[0][1]) * ZS) || 1, out = [], H = [c.h[0], c.h[c.h.length - 1]].map((h, i) => {
    const p = A[i], q = A[1 - i], ux = (p[0] - q[0]) / len, uy = (p[1] - q[1]) / len, g = (e) => V.height(p[0] + ux * e, p[1] + uy * e), dry = (e) => g(e) > V.waterY(p[0] + ux * e, p[1] + uy * e) + .02; let at = 0, best = 1e9; for (let e = 0; e < 1.25; e += .1) { const m = Math.abs(h - g(e + .15)) + e * .12; if (dry(e + .15) && m < best - .01) { best = m; at = e; } } if (Math.abs(h - g(.15)) < .1) at = 0;
    out.push([p[0] + ux * at, p[1] + uy * at]); return dry(at + .15) ? clamp(g(at + .15) - .04, h - .35, h + .2) : h; });
  return [out[0], out[1], H];
}
function crossings(D) {
  for (const c of D.presentation.crossings) {   // each knows its own line, bank to bank, and how high its deck runs (a town's own bridges are drawn with the town: 53-mark-9town.js)
    const l = c.line, [a, b, hs] = /^(city|tram)-bridge$/.test(c.kind) ? [l[0], l[l.length - 1], c.h] : banks(c), dx = b[0] - a[0], dz = (b[1] - a[1]) * ZS, len = Math.hypot(dx, dz) || 1, ux = dx / len, uz = dz / len, mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, kind = V.has(c.kind) ? c.kind : 'footbridge', w = c.w || 1.5, h0 = hs[0], h1 = hs[hs.length - 1], arch = kind === 'hump-bridge' ? .62 : kind === 'footbridge' ? .2 : .03, ry = Math.atan2(-dz, dx);
    if (c.kind === 'tram-bridge') { const q = V.railBridges().find(r => r.c === c || r.c.id === c.id); if (q) V.bridgeRun(q.a, q.b, q.w, { key: 'rail-' + c.id, hump: 0, ap: 0, level: Math.max(-9, V.waterY(c.x, c.y)) }); } else if (c.kind !== 'city-bridge') wantItem('cross:' + c.id, 1, mx, my, () => { const q = build(kind, { w: len, d: w, len, wide: w + .2, seed: c.id }), g = new THREE.Group(); q.g.rotation.z = Math.atan2(h1 - h0, len); g.add(q.g); placeItem('cross:' + c.id, 'fixed', c.id, g, mx, my, { y: (h0 + h1) / 2, ry, parts: q.parts, sig: 1 }); }, 40);
    const R = len / 2 + Math.max(w, 1.5); V.decks.push({ x: mx - R, y: my - R / ZS, w: R * 2, h: R * 2 / ZS, id: c.id, along: [ux, uz], top(x, y) { const px = x - mx, pz = (y - my) * ZS, t = (px * ux + pz * uz) / len + .5, s = Math.abs(-px * uz + pz * ux), b = /^(city|tram)-bridge$/.test(c.kind) && V.bridgeTop ? V.bridgeTop(x, y * ZS) : null; /* (a town's bridge runs on past the banks) */ if (b != null) return b; if (t < 0 || t > 1 || s > w / 2 + .1) return -99; /* (beside the rail there is only air) */ if (/^(city|tram)-bridge$/.test(c.kind) && V.bridgeTop && V.bridgeTop(mx + ux * (t - .5) * len, my * ZS + uz * (t - .5) * len) != null) return -99; /* (beside the bridge that is drawn here there is only air) */ const y0 = lerp(h0, h1, t); if (/^(city|tram)-bridge$/.test(c.kind)) return y0; return V.humpTop && kind === 'hump-bridge' ? y0 + V.humpTop(t) : y0 + Math.sin(t * Math.PI) * arch + .06; } }); }
}
/** Ground laid on legs (data.decks: { id, poly, h }): feet stand on it, whatever lies lower beneath. */
function boards(D) {
  for (const d of D.decks || []) { const P = d.poly, X = P.map(p => p[0]), Y = P.map(p => p[1]), x = Math.min(...X), y = Math.min(...Y);
    V.decks.push({ x, y, w: Math.max(...X) - x, h: Math.max(...Y) - y, id: d.id, boards: 1, top(u, v) { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > v) !== (P[j][1] > v) && u < (P[j][0] - P[i][0]) * (v - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c ? d.h : -99; } }); }
}
V.parts.push({ name: 'fixed', build() {
  const D = GardenIslandLayout.data; V.decks.length = 0; crossings(D); boards(D); V.syncProps();
} });
/* a landmark is made while you are within sight of it (the tall ones from further) */
const near6 = (x, y, p) => { const f = U.uFocus.value, d = Math.hypot(x - f.x, y * ZS - f.z); return d < 58 + V.span() * 1.2 + (p.tall || 0) * 6 && (d < 58 + S.cam.dist * 1.2 || V.near(x, y * ZS) < 58 + V.span() * 1.2 + (p.tall || 0) * 6 || W3.items.has('prop:' + p.id)); };
/** The map's own word on where a building or a landmark stands and which way it looks (its walls, its door and the paths to it follow that, so the picture must). */
let _own = null;
function mapOwn() { const D = GardenIslandLayout.data; if (_own && _own.D === D) return _own; _own = new Map(); _own.D = D; for (const m of D.static || []) if (m.cx != null) _own.set(m.id, { x: m.x, y: m.y, w: m.w, h: m.h, cx: m.cx, cy: m.cy, turn: m.turn || 0, kind: m.kind, v: m.v }); return _own; }
/** Does a house of the city's plan stand where this one is written? Then that house is the building, and the old model is not made (its name, door and trade live on in the plan). */
const _onLot = new Map(); let _lotsOf = null, _planned = null, _plannedOf = null;
/* (the old places that are houses of the plan now: they keep their door and their trade, not their model) */
function planned() { const S = GardenIslandLayout.data.static; if (_plannedOf !== S) { _plannedOf = S; _planned = new Set(S.filter(p => p.lot).map(p => p.id)); } return _planned; }
function onLot(p, x, y) {
  const C = typeof window !== 'undefined' && window.GardenCity7; if (planned().has(p.id)) return true; if (!C || !C.lots || p.cx != null || p.col && p.col !== 'none') return false; if (_lotsOf !== C) { _lotsOf = C; _onLot.clear(); } const k = p.id + x + ',' + y; if (_onLot.has(k)) return _onLot.get(k); let hit = false;
  for (const l of C.lots) { const P = l.poly; if (Math.abs(P[0][0] - x) > 9 || Math.abs(P[0][1] - y) > 11) continue; let on = false, m = 1e9; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) on = !on; const dx = b[0] - a[0], dz = (b[1] - a[1]) * ZS, t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * ZS * dz) / (dx * dx + dz * dz || 1))); m = Math.min(m, Math.hypot(x - a[0] - dx * t, (y - a[1]) * ZS - dz * t)); } if (on || m < .4) { hit = true; break; } }
  _onLot.set(k, hit); return hit;
}
/* (every landmark of the whole vale is looked over: as you walk that is done a little each picture, all at once only when something has changed) */
const PRN = { L: null, i: 0, seen: null, own: null };
function propsBegin() {
  W3.propAt = { x: U.uFocus.value.x, z: U.uFocus.value.z }; const L = PRN.L = [...(typeof gardenPropsNow === 'function' ? gardenPropsNow() : GardenIslandLayout.data.static)]; PRN.own = mapOwn(); PRN.i = 0; PRN.seen = new Set();
  if (typeof GARDEN_MAP6 !== 'undefined' && GARDEN_MAP6) { const has = new Set(L.map(p => p.id)); for (const p of GardenIslandLayout.data.static) if (p.added && !has.has(p.id)) L.push(p); }   // (the new map's own houses: nobody's shop, always there)
}
const asMapped = (p) => { const m = PRN.own.get(p.id); if (!m) return p; const b = typeof gardenDesignBase === 'function' && gardenDesignBase(p.id), r = b && gardenDesignRow(p.id), dx = r ? r.x - b.x : 0, dy = r ? r.y - b.y : 0; return Object.assign({}, p, m, dx || dy ? { x: m.x + dx, y: m.y + dy, cx: m.cx + dx, cy: m.cy + dy } : null); };   /* (moved by hand in build mode) */
function propRow(p0) {
  const nm = PROP_NAME[p0.id], seen = PRN.seen; let p = asMapped(p0); const id = nm ? nm[0] : V.has(p.id) ? p.id : V.has(p.art) ? p.art : V.has('ld-' + p.art) ? 'ld-' + p.art : V.has(p.kind) ? p.kind : null; if (!id) return; if (onLot(p, p.x + p.w / 2, p.y + p.h / 2)) return; const key = 'prop:' + p.id, old = W3.items.get(key), mapped = p.cx != null, pier = /^pier/.test(p.id); seen.add(key); if (!old && mapped && !near6(!pier && p.cx || p.x + p.w / 2, pier ? p.y + p.h / 2 : p.cy || p.y + p.h / 2, p)) { QUEUE.delete(key); return; }
  const sig = [id, p.x, p.y, p.w, p.h, p.turn || 0].join(); if (old && old.sig === sig) return; const before = pier ? PRN.L.reduce((m, q0) => { if (q0 === p0 || !/^pier(-\d)?$/.test(q0.id)) return m; const q = asMapped(q0); return q.y < p.y && q.x < p.x + p.w && q.x + q.w > p.x ? Math.max(m, q.y + q.h) : m; }, p.y) : 0, ph = pier ? p.y + p.h - before : p.h, x = !pier && p.cx || p.x + p.w / 2, big = p.h > 1 || p.w > 2, y = pier ? before + ph / 2 : p.cy || p.y + p.h / 2; /* (a pier is drawn just where you can walk on it, each stretch from where the last one ends) */ let foot = 1e9;
  if (pier) foot = .2; else { for (const [a, b] of [[0, 0], [-1, -1], [1, -1], [-1, 1], [1, 1]]) foot = Math.min(foot, V.height(x + a * p.w * .4, y + b * p.h * .4)); if (!big) foot = V.height(x, y); } if (pier) { V.decks = V.decks.filter(d => d.id !== p.id); V.decks.push({ id: p.id, x: p.x - .1, y: p.y - .3, w: p.w + .2, h: p.h + .3, top: () => foot + .12 }); }
  const K = mapped && GardenIslandLayout.data.things.kind[p.kind]; if (mapped && !near6(x, y, p)) { QUEUE.delete(key); if (old) dropItem(key); return; }
  wantItem(key, sig, x, y, () => { const at = K && !pier ? seatOf({ x, y, turn: p.turn, K, foot: K.foot }).y : foot, q = built(id, mapped && !pier ? { v: p.v == null ? undefined : p.v, roof: V.roofOf ? V.roofOf(p.id, at) : undefined, seed: p.id, id: p.id } : { w: p.w, d: ph * ZS, v: nm ? nm[1] : seedOf(p.id) % 7, seed: p.id, id: p.id }); foot = at; const it = placeItem(key, 'prop', p.id, q.g, x, y, { sig, parts: q.parts, y: foot, ry: pier ? 0 : -(p.turn || 0) * Math.PI / 180 }); it.model = p.kind; }, big ? 12 : 0);
}
/** Go on for ms milliseconds; true when all have been looked at. */
function propsGo(ms) { const R = PRN, t0 = performance.now(); while (R.i < R.L.length) { propRow(R.L[R.i++]); if (!(R.i & 7) && performance.now() - t0 > ms) return false; } const seen = R.seen; R.L = R.seen = null; for (const k of W3.items.keys()) if (k.startsWith('prop:') && !seen.has(k)) dropItem(k); for (const k of QUEUE.keys()) if (k.startsWith('prop:') && !seen.has(k)) QUEUE.delete(k); return true; }
V.syncProps = function () { propsBegin(); propsGo(1e9); };

/* ---------- things put about to be used (a basket, a telescope, a camp fire): by kind; its old drawing where there is no model ---------- */
const THING_AS = { scope: 'telescope', fire: 'campfire', logseat: 'log-seat', log: 'log-seat', busker: 'busker-pitch' };
/* (every thing of the whole vale is looked over: all in one go that was a stopped picture every .6 of a second, so while you play it is done a little each picture, and only what the sync of a change asks for at once) */
const RND = { L: null, i: 0, seen: null, out: [] };
const thingsBegin = () => { if (typeof gardenActWorldRows !== 'function') return false; try { RND.L = gardenActWorldBegin(); } catch (e) { RND.L = null; return false; } RND.i = 0; RND.seen = new Set(); const M6 = typeof gardenMore6 === 'function' ? gardenMore6() : []; if (W3.laidOf !== M6) { W3.laidOf = M6; W3.laid = new Set(M6.filter(q => q.art && V.has(q.art)).map(q => q.id)); } return true; };
function thingRow(r, seen) {
  if (W3.laid.has(r.id) || r.season && r.season !== S.season || typeof gartActCarried === 'function' && gartActCarried(r.id)) return; let x = r.x, y = r.y, mv = null; try { mv = typeof gartActMovedTo === 'function' ? gartActMovedTo(r.id) : null; } catch (e) { mv = null; } if (mv) { x = mv.x; y = mv.y; }   // (laid: the map's own rows stand already, 71-map.js)
  const key = 'thing:' + r.id, w = r.w || r.row && r.row.w || 1, h = r.h || .5, id = [r.kind, r.art, THING_AS[r.art], r.paint, r.paint && 'ld-' + r.paint].find(q => q && V.has(q)); seen.add(key);
  if (id) { const sig = [id, x, y, w, h].join(); wantItem(key, sig, x, y, () => { const q = built(id, { w, d: Math.max(.5, h) * ZS, seed: r.id, id: r.id }); placeItem(key, 'prop', r.id, q.g, x, y - Math.min(.5, h / 2), { sig, parts: q.parts }); }); return; }
  if (mv || W3.cards.has(key)) return; let svg = ''; try { const A = _GAW_ART[r.art] || typeof VALE_FOLK_ART !== 'undefined' && VALE_FOLK_ART[r.art]; svg = A ? A({}, false, r.row || r, null) : ''; } catch (e) { svg = ''; } if (!svg) return; const c = new Card(svg); c.kind = 'prop'; c.id = r.id; c.x = x; c.y = y; W3.cards.set(key, c);
}
/** Go on with the round for ms milliseconds; true when it is done. */
function thingsGo(ms) {
  const R = RND, t0 = performance.now(), out = R.out; while (R.i < R.L.length) { out.length = 0; _gawRowsOf(R.L[R.i++], out); for (const r of out) thingRow(r, R.seen); if (!(R.i & 7) && performance.now() - t0 > ms) return false; }
  const seen = R.seen; R.L = R.seen = null; for (const k of W3.items.keys()) if (k.startsWith('thing:') && !seen.has(k)) dropItem(k); for (const k of QUEUE.keys()) if (k.startsWith('thing:') && !seen.has(k)) QUEUE.delete(k); for (const [k, c] of W3.cards) if (k.startsWith('thing:') && !seen.has(k)) { c.remove(); W3.cards.delete(k); } return true;
}
V.syncThings = function () { if (thingsBegin()) thingsGo(1e9); };
/* ---------- planted and placed ---------- */
/* One shape for every plant of the same kind, age and state (three seeds of each, so a bed is not a row of twins). */
const plantGeo = new Map();
/** In a row only the first of a kind has its stick with the seed packet. */
const sown0 = new Map(), beside = (p) => sown0.get((p.x - 1) + ',' + p.y) === p.def.id || sown0.get(p.x + ',' + (p.y - 1)) === p.def.id;
function plantMesh(p) {
  const id = p.def.id, tree = p.def.cat === 'tree', winter = tree && S.season === 'winter', o = { variant: p.variant, ripe: winter ? false : p.ripe, dry: p.dry, hue: p.hue, seed: hash2(p.x * 13 + 5, p.y * 7 + 3) * 3 | 0, sign: p.stage === 0 ? !beside(p) : undefined }, key = [id, p.stage, o.variant || 0, o.ripe === false ? 0 : 1, o.dry ? 1 : 0, o.hue || '', o.seed, o.sign === false ? 'n' : ''].join('/'); let q = plantGeo.get(key);
  if (!q) { const m = V.mesh(V.plant(id, p.stage, o)), cr = tree && V.plantCrown ? V.plantCrown(id, p.stage, o) : null; q = { m, cr }; plantGeo.set(key, q); m.userData.shared = true; }
  const g = new THREE.Group(), n = q.m.clone(); n.userData.shared = true; g.add(n); if (q.cr) { const c = new THREE.Mesh(q.cr.geo, q.cr.mat); if (q.cr.depth) c.customDepthMaterial = q.cr.depth; c.castShadow = c.receiveShadow = true; c.userData.shared = true; g.add(c); } return g;
}
/* grown: only a plant has changed by itself (65g-grow-soil.js). The landmarks and the things put about are not looked over for that: they have their own round, a little each picture (all of them in one go is a stopped picture). */
V.syncWorld = function (m, grown) {
  if (!S.r || !m) return; W3.model = m; const seen = new Set(), want = (key, sig, x, y, make) => { seen.add(key); wantItem(key, sig, x, y, make); };
  sown0.clear(); for (const p of m.plants || []) if (p.stage === 0) sown0.set(p.x + ',' + p.y, p.def.id);
  for (const p of m.plants || []) { const key = 'plant:' + p.uid, big = p.def.cat === 'tree', fw = p.def.w || p.fp && p.fp.w || 1, fh = p.def.h || p.fp && p.fp.h || 1, x = p.x + fw / 2, y = p.y + fh / 2, sig = [p.def.id, p.x, p.y, p.stage, p.variant || 0, p.ripe ? 1 : 0, p.dry ? 1 : 0, p.hue || ''].join();
    want(key, sig + (big && S.season === 'winter' ? 'w' : ''), x, y, () => placeItem(key, 'plant', p.uid, plantMesh(p), x, y, { sig: sig + (big && S.season === 'winter' ? 'w' : ''), ry: (hash2(p.x * 7, p.y * 3) - .5) * .7 })); }
  for (const d of m.decor || []) { const def = d.def, r = (d.r || 0) & 3, w = r % 2 ? def.h : def.w, h = r % 2 ? def.w : def.h, key = 'decor:' + d.uid, sig = [def.id, d.x, d.y, r, d.v || 0].join(), id = V.has(def.id) ? def.id : null; if (!id) { V.wantCard(key, 'decor', d.uid, d, def, d.x + w / 2, d.y + h * .92); seen.add(key); continue; } want(key, sig, d.x + w / 2, d.y + h / 2, () => { const q = built(id, { w: def.w, d: def.h * ZS, v: d.v || 0, seed: d.uid, id: def.id, r }); placeItem(key, 'decor', d.uid, q.g, d.x + w / 2, d.y + h / 2, { sig, ry: -r * Math.PI / 2, parts: q.parts }); }); }
  for (const k of [...W3.items.keys()]) if ((k.startsWith('plant:') || k.startsWith('decor:')) && !seen.has(k)) dropItem(k); for (const k of [...QUEUE.keys()]) if ((k.startsWith('plant:') || k.startsWith('decor:')) && !seen.has(k)) QUEUE.delete(k); for (const [k, c] of W3.cards) if (!k.startsWith('thing:') && !seen.has(k)) { c.remove(); W3.cards.delete(k); }
  if (!grown) { V.syncProps(); V.syncThings(); }
};
V.wantCard = function (key, kind, id, d, def, x, y) { if (W3.cards.has(key)) return; let svg = ''; try { svg = typeof gardenDecorArt === 'function' ? gardenDecorArt(def, d) : ''; } catch (e) { svg = ''; } const c = new Card(svg); c.kind = kind; c.id = id; c.x = x; c.y = y; W3.cards.set(key, c); };
/** Whatever turns by itself stands where the garden's clock says, not where this screen's own count has got to: the same for everybody. */
V.spinAt = (n, p, t) => { const b = p.r0; for (const [i, a] of ['x', 'y', 'z'].entries()) if (p.spin[i]) n.rotation[a] = (b ? b[a] : 0) + p.spin[i] * t % (Math.PI * 2); };
V.parts.push({ name: 'things', frame(dt, t) { if (V.playing && (RND.L || t > (W3.thingT || 0) && thingsBegin())) { const a = performance.now(); if (thingsGo(V.covered ? 1e9 : .7)) W3.thingT = t + .6; V.dear('looking over the things', performance.now() - a); } else if (V.playing && W3.propAt && (PRN.L || Math.abs(W3.propAt.x - U.uFocus.value.x) + Math.abs(W3.propAt.z - U.uFocus.value.z) > 6)) { const a = performance.now(); if (!PRN.L) propsBegin(); propsGo(V.covered ? 1e9 : .9); V.dear('looking over the props', performance.now() - a); } runQueue(V.frame < 3 ? 120 : 4); const fx = U.uFocus.value.x, fz = U.uFocus.value.z; if (!V.lean || V.frame % 8 === 0 || !W3.move9) { W3.move9 = []; for (const it of W3.items.values()) if (it.parts && Math.abs(it.x - fx) + Math.abs(it.y * ZS - fz) < 70) W3.move9.push(it); } for (const it of W3.move9) if (it.parts) { if (Math.abs(it.x - fx) + Math.abs(it.y * ZS - fz) > 60) continue; for (const p of it.parts) { if (!p.live) continue; if (p.spin) { V.spinAt(p.node, p, t); } if (p.sway) { const ax = p.axis || 'x'; p.node.rotation[ax] = p.r0[ax] + Math.sin(t * 1.6 + it.x) * p.sway; } if (p.flicker) { const q = Math.sin(t * 11 + it.x * 3) * .5 + Math.sin(t * 17.3 + it.y * 5) * .5; p.node.scale.set(1 - q * .06, 1 + q * .14, 1 - q * .06); } if (p.night) p.node.visible = U.uNight.value > .25; if (p.frame) p.frame(dt, t, p.node); } } for (const c of W3.cards.values()) c.at(c.x, c.y, 0); } });

/* ---------- the pointer ---------- */
V.pick = function (sx, sy, extra) {
  nd.set(sx / S.w * 2 - 1, 1 - sy / S.h * 2); ray.setFromCamera(nd, S.camera); const R = ray.ray, g = V.point(sx, sy), gd = g ? R.origin.distanceTo(v0.set(g.x, V.height(g.x, g.y), g.y * ZS)) : 1e9; let best = null, bd = 1e9;
  const test = (box, hit, pad) => { _box.copy(box); if (pad) _box.expandByScalar(pad); if (!R.intersectBox(_box, _hit)) return; const d = R.origin.distanceTo(_hit); if (d < bd) { bd = d; best = hit; } };
  for (const it of W3.items.values()) { if (it.kind === 'fixed' || it.flat || !it.node.visible || it._cam && it._cam.k > .5) continue; const w = it.box.max.x - it.box.min.x; test(it.box, it, w < .8 ? .06 : -Math.min(.12, w * .06)); } for (const e of extra || []) test(e.box, e, .05);
  if (best && bd < gd + .8) return { kind: best.kind, id: best.id, item: best, at: g }; const flat = g && [...W3.items.values()].find(it => it.flat && g.x >= it.box.min.x && g.x <= it.box.max.x && g.y * ZS >= it.box.min.z && g.y * ZS <= it.box.max.z); if (flat) return { kind: flat.kind, id: flat.id, item: flat, at: g }; return { kind: 'ground', at: g };
};
