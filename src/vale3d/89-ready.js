/* ============================================================
   READY BEFORE SEEN. A thing whose surface has never been drawn before needs a small program made for it on the graphics card; made at the
   moment it comes into view, that stops the whole game for a quarter of a second. Here it is made to one side: the thing waits, unseen,
   until its program is there, and nothing else waits with it. A program once made is kept, however often things come and go.
     V.ready()        everything in the scene now: a promise, for the first picture
     V.readySoon(o)   what will be wanted later (the floor under the ground)
     V.noStop(on)     while the garden's own picture is drawn: whatever would have to wait for its program is left out of this one picture
     V.tooLate()      is so much left out that the last picture had better stay up a moment longer? (80-air.js)
   ============================================================ */
{
const met = new WeakSet(), know = (p) => { met.add(p); p.met = 1; p.getUniforms(); p.getAttributes(); };
const fresh = V.fresh = [], wait = [], known = new Set(); let r = null, turn = 0, pinned = 0, home = null;
/* A program that says it is there is not yet a quick one: the card's own driver makes it anew for itself, beside everything else, and whoever draws with it before that is through stops the whole card until it is, a quarter
   of a second and up to two of them (the page only sees that nothing is drawn). Nobody tells when it is done. So while you play a new program is left alone for V.settle ms, and what needs it stays out of sight as long;
   what was in the picture already, and whoever plays, does not wait for that (p.now). */
const young = []; V.settle = 2500; const fit = (p) => p.isReady() && (V.covered || !V.playing || p.met === 1 || p.now === 1 || p.at === undefined || p.at > 0 && performance.now() - p.at > (V.under && V.under.wait ? 900 /* (you stand in the dark till it is there: a short halt is not seen, a long wait is) */ : V.settle));
const age = () => { const t = performance.now(); for (let i = young.length - 1; i >= 0; i--) { const p = young[i]; if (!p.at && p.usedTimes > 0) { if (p.isReady()) p.at = t; } else if (p.met === 1 || !p.at || t - p.at > V.settle) { if (!p.at) p.at = undefined; young[i] = young[young.length - 1]; young.pop(); } } };
/* what makes two meshes with one material need two programs */
const kind = (m) => (m.isInstancedMesh ? 1 : 0) | (m.isSkinnedMesh ? 2 : 0) | (m.receiveShadow ? 4 : 0) | (m.geometry && m.geometry.morphAttributes && m.geometry.morphAttributes.position ? 8 : 0) | (m.instanceColor ? 16 : 0) | (m.geometry && m.geometry.attributes.color ? 32 : 0) | (m.isPoints ? 64 : 0) | (S.scene.fog ? 128 : 0) | (m.castShadow ? 256 : 0) | (m.isBatchedMesh ? 512 : 0) | (m._colorsTexture ? 1024 : 0) | (m.geometry && !m.geometry.attributes.normal ? 2048 : 0);
const drawn = (o) => (o.isMesh || o.isPoints || o.isLine || o.isSprite) && o.layers.mask !== V.PAGED /* (it lies in a page: 22b-pages.js) */, mats = (o) => Array.isArray(o.material) ? o.material : [o.material];
const SIDE = { [THREE.FrontSide]: THREE.BackSide, [THREE.BackSide]: THREE.FrontSide, [THREE.DoubleSide]: THREE.DoubleSide }, plain = new Map();
/** What the renderer will draw this mesh's shadow with (the same choice it makes itself). */
function depthOf(m) { const q = m.material, side = q.shadowSide != null ? q.shadowSide : SIDE[q.side], at = q.alphaToCoverage ? .5 : q.alphaTest, cut = at > 0, own = m.customDepthMaterial; if (own) { own.side = side; own.alphaTest = at; own.map = q.map; own.alphaMap = q.alphaMap || null; return own; } const k = side + '|' + (cut || q.map || q.alphaMap ? q.uuid : ''); let d = plain.get(k); if (!d) plain.set(k, d = new THREE.MeshDepthMaterial({ side, map: q.map || null, alphaTest: at, alphaMap: q.alphaMap || null })); return d; }
/* three.js knows a program of our own by the number of its text, and forgets the number when the last surface with that text is thrown away: the next one was a new program, made again (each door's room behind it, each
   window's view, every time). So one surface of each text is kept, never drawn. */
const texts = new Set(); function keeper(m) { const q = m.material; if (!q || !q.isShaderMaterial) return null; const k = q.vertexShader + q.fragmentShader; if (texts.has(k)) return null; texts.add(k); const u = q.uniforms; let c; q.uniforms = {}; try { c = q.clone(); } finally { q.uniforms = u; } c.uniforms = u; c.onBeforeCompile = q.onBeforeCompile; c.customProgramCacheKey = q.customProgramCacheKey; return Object.create(m, { material: { value: c } }); }
/* (the card's own driver makes them one after another, and the page's own drawing, a word or a button of a new kind, stands in the same row: twenty asked for at once were a second and more in which nothing on the
   screen moved. So what is only learned ahead waits till few are being made (tail: or were made less than so many ms ago). What the garden itself has put away goes before any room
   that is only learned: kept waiting behind them, the specks that ask whether you are hidden were not drawn for half a minute, and nothing opened before you) */
const few = (n, tail) => { if (V.covered || !V.playing) return true; let k = 0; const t = performance.now(); for (const p of young) if ((!(p.at > 0) || t - p.at < tail) && ++k >= n) return false; return true; };
function begin(L, sc, by) {   // ask for the programs of these meshes, as they will be drawn: into the deep picture, and into the sun's shadow. (sc, by: in another scene than the garden, with the lamps that hang under `by` as well)
  if (!L.length) return []; sc = sc || S.scene; for (const m of L.slice()) { const c = keeper(m); if (c) L.push(c); } const box = (Q) => ({ traverse: f => { for (const m of Q) f(m); }, traverseVisible: f => { if (by) by.traverseVisible(f); } }), to = r.getRenderTarget(), D = [[], []]; for (const m of L) if (m.castShadow && !Array.isArray(m.material)) D[m.material.alphaToCoverage || m.material.alphaTest > 0 ? 1 : 0].push(m);
  r.setRenderTarget(V.air.rt || null); const fog = sc.fog; try { r.compile(box(L), S.camera, sc); sc.fog = null; for (const Q of D) if (Q.length) r.compile(box(Q.map(m => Object.create(m, { material: { value: depthOf(m) } }))), S.camera, sc); } finally { sc.fog = fog; r.setRenderTarget(to); }   // (a shadow has no fog; what is cut out goes by itself, for two things may share one shadow surface)
  return r.info.programs.filter(p => !p.isReady());
}
/** Every drawn thing under o, with the name of what it needs: one surface drawn in one way. */
function each(o, f) { o.traverse(m => { if (!drawn(m) || !m.material) return; const kd = kind(m) + turn * 4096; if (m._rdM === m.material && m._rdK === kd) return; m._rdM = m.material; m._rdK = kd; let k = kd; for (const q of mats(m)) if (q && q.isMaterial) k += '|' + q.uuid + '|' + q.version; f(m, k); }); }
/** Is it in the garden's own picture? (Things are often put together first and hung in afterwards: then what they hang on is what was added.) */
const rooted = (o) => { while (o.parent) { o = o.parent; } return o === home; };
const show = (w) => { w.m.layers.mask = w.mask; };
/** The programs this thing is drawn with that the card is still making. */
const missing = (m) => { const P = []; for (const q of m.castShadow && !Array.isArray(m.material) ? [m.material, depthOf(m)] : mats(m)) { const X = q && r.properties.get(q).programs; if (X) for (const p of X.values()) if (!fit(p)) P.push(p); } return P; };
/** What it has just been asked for: the program each of its surfaces, and its shadow, will be drawn with here. */
const madeOf = (m) => { const P = []; for (const q of m.castShadow && !Array.isArray(m.material) ? [m.material, depthOf(m)] : mats(m)) { const a = q && r.properties.get(q), p = a && a.currentProgram; if (p) P.push(p); if (q && q.transparent && q.side === THREE.DoubleSide && a.programs) for (const o of a.programs.values()) P.push(o); } return P; };
/** Is it the body of somebody who plays? They are never put aside: what they are drawn with is asked for at once. */ const plays = (m) => { const a = m.isSkinnedMesh && m.parent && m.parent.actor; return !!a && a.first === 1; };
const hold = (m, P, mask) => { if (mask && !plays(m)) { wait.push({ m, P, mask, t: V.t || 0 }); m.layers.mask = 0; } };
/* What is too far off, or out of sight, to be waited for when the garden opens: put away, and asked for afterwards, a few surfaces at a time, nearest first, so the card makes first what you see first. */
const later = [], laterBy = new Map(), _sp = new THREE.Vector3(), tuck = (g, m) => { if (m.layers.mask) g.ms.push([m, m.layers.mask]); m.layers.mask = 0; };
/* (while nothing is drawn nobody works out where things stand: everything new lay at the garden's corner, you yourself 270 cells from yourself, and was put last in the row. So before distances are asked under the cover: placed()) */
const placed = () => { S.scene.updateMatrixWorld(); };
function howFar(m) { if (m.userData.soon) return 0; /* (shown for one picture at a time: its program has to be there from the start) */ for (let o = m; o; o = o.parent) if (!o.visible && o.isCell !== true /* (only behind you: 70-world.js) */) return 1e6; if (m.isInstancedMesh || !m.frustumCulled || !m.geometry) return 0; const g = m.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); const b = g.boundingSphere, f = U.uFocus.value; if (!b || !(b.radius > 0)) return 0; _sp.copy(b.center).applyMatrix4(m.matrixWorld); return Math.hypot(_sp.x - f.x, _sp.z - f.z) - b.radius * m.matrixWorld.getMaxScaleOnAxis(); }
/* A shape's corners go to the card when it is first drawn. Coming into a town that was a hundred and fifty of them in one picture, 36 MB, a lost frame or two. So they are sent beforehand, whether they
   are in view yet or not, a few MB a picture, nearest first (each drawn once, with nothing of it, on a scrap of paper); what is next in the row stays out of sight for those few pictures. */
const EMPTY = new THREE.BufferGeometry(), sent = new WeakSet(), row = []; let scrap = null, rowNew = false;
const weigh = (g) => { let n = g.index ? g.index.array.byteLength : 0; const seen = new Set(); for (const k in g.attributes) { const a = g.attributes[k], q = a.isInterleavedBufferAttribute ? a.data : a; if (q.array && !seen.has(q)) { seen.add(q); n += q.array.byteLength; } } return n; };
const early = (o) => o.traverse(m => { const g = m.geometry; if (!g || m.isSprite || m.isBatchedMesh || m.layers.mask === V.PAGED || sent.has(g) || !g.attributes || !g.attributes.position) return; sent.add(g); lendable(g); row.push({ m, g, n: weigh(g), d: 0, mask: 0, early: 1 }); rowNew = true; });
const queueUp = (o) => o.traverse(m => { const g = m.geometry; if (!g || !drawn(m) || m.isSprite || sent.has(g) || !g.attributes || !g.attributes.position) return; sent.add(g); if (!m.isBatchedMesh) lendable(g); row.push({ m, g, n: weigh(g), d: 0, mask: 0 }); rowNew = true; });
/* What the card has, the page need not keep: which way corners look, their colours and stuffs are let go once they are sent (the corners themselves and their order stay: things are measured and touched by them).
   Whoever asks for such a list later gets it back from the card, a slow thing for a rare case. A visit to the garden starts from nothing, so nobody needs them after the card is gone. */
/* A sewn body is asked by nobody (hands and shoulders go by its joints): of that every list goes, sixty bytes a corner more. (userData.sewn: 40-people.js) */
const LEND = ['normal', 'color', 'srf', 'xt', 'uv', 'glow', 'aW', 'aF', 'sq', 'tan', 'lift'], LENDS = [...LEND, 'position', 'aPat', 'aC2', 'skinWeight', 'skinIndex'], lends = (g) => g.userData.sewn ? LENDS : LEND, arrived = new Set(), held = function () { const g = r.getContext(); this.kept = g.getParameter(g.ARRAY_BUFFER_BINDING); arrived.add(this.of); };
V.lent = { n: 0, bytes: 0, back: 0 }; const spared = new WeakSet();
function lend(g) {
  V.noted(g); const L = []; for (const k of lends(g)) { const a = g.attributes[k]; if (!a || !a.isBufferAttribute || a.isInstancedBufferAttribute || a.usage !== THREE.StaticDrawUsage || a.updateRanges.length || a.onUploadCallback !== held || !a.kept || !a.array || a.lentOut || a === g.attributes.position && !g.userData.sewn || a.array.byteLength < 6000) continue; L.push(a); }
  for (const a of L) { const T = a.array.constructor, n = a.array.length, by = a.array.byteLength, w = new WeakRef(a.array); a.lentOut = true; a.lentBy = by; V.lent.n++; V.lent.bytes += by;
    const put = (v) => { Object.defineProperty(a, 'array', { value: v, writable: true, configurable: true, enumerable: true }); less(a); a.lentOut = false; a.kept = a.of = null; a.onUploadCallback = NOP; };
    Object.defineProperty(a, 'array', { configurable: true, enumerable: true, set: put, get() { let v = w.deref(); if (v) { put(v); return v; } v = new T(n); const c = r && r.getContext(); if (c && a.kept) { const was = c.getParameter(c.ARRAY_BUFFER_BINDING); c.bindBuffer(c.ARRAY_BUFFER, a.kept); c.getBufferSubData(c.ARRAY_BUFFER, 0, v); c.bindBuffer(c.ARRAY_BUFFER, was); } V.lent.back++; put(v); return v; } }); }
}
const less = (a) => { if (a.lentBy) { V.lent.n--; V.lent.bytes -= a.lentBy; a.lentBy = 0; } }, NOP = () => {}, lendable = (g) => {
  if (g.userData.noLend) return; let any = false; for (const k of lends(g)) { const a = g.attributes[k]; if (a && (a !== g.attributes.position || g.userData.sewn) && a.isBufferAttribute && !a.isInstancedBufferAttribute && a.usage === THREE.StaticDrawUsage && a.version === 0 && !Object.hasOwn(a, 'onUploadCallback')) { a.onUploadCallback = held; a.of = g; any = true; } }
  /* (asked before the renderer lets go of the buffers: this listener stands first in the row. userData.last: whoever throws it away says that nobody will draw it again) */
  if (any) g.addEventListener('dispose', () => { for (const k of lends(g)) { const a = g.attributes[k]; if (a && a.lentOut) { if (g.userData.last) { a.kept = null; a.lentOut = false; } else spared.add(a.kept); less(a); } } });   /* (else the card's own copy is let live for as long as the list itself: fetching it back here stopped the picture, thousands of times when a town was cleared) */
};
/* (two papers: a shape that knows which way it looks and one that does not are drawn by two programs, and the second one was made in the middle of a walk, thirty ms. Both lie ready from the start) */
function paper() { if (!scrap) { const plain = () => new THREE.MeshBasicMaterial({ depthTest: false, depthWrite: false }), g = new THREE.BufferGeometry(); for (const k of ['position', 'normal']) g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(9), 3)); g.setDrawRange(0, 0); scrap = { s: new THREE.Scene(), c: new THREE.Camera(), rt: new THREE.WebGLRenderTarget(1, 1, { depthBuffer: false }), mat: plain(), matN: plain(), P: [] }; scrap.s.matrixWorldAutoUpdate = false; scrap.P = [new THREE.Mesh(EMPTY, scrap.mat), new THREE.Mesh(g, scrap.matN)]; for (const p of scrap.P) { p.frustumCulled = false; scrap.s.add(p); } } }
function sendRow(left, reach) {
  if (rowNew) { rowNew = false; for (const q of row) q.d = q.now ? -1 : howFar(q.m); row.sort((a, b) => b.d - a.d); } paper();
  let k = 0, was = null; const range = []; while (row.length && left > 0 && k < 60) { let q = row[row.length - 1]; if (q.d > reach) { if (q.d < 1e6) break; if (howFar(q.m) >= 1e6) { if (q.mask) q.m.layers.mask = q.mask; q = null; } } row.pop(); if (!q) continue; if (q.mask) q.m.layers.mask = q.mask; if (q.m.geometry !== q.g || !q.m.parent || !q.g.attributes.position) continue; left -= q.n; let p = scrap.P[k]; if (!p) { p = scrap.P[k] = new THREE.Mesh(q.g, scrap.mat); p.frustumCulled = false; scrap.s.add(p); } p.geometry = q.g; p.material = q.g.attributes.normal ? scrap.matN : scrap.mat; p.visible = true; range.push([q.g, q.g.drawRange.start, q.g.drawRange.count]); q.g.setDrawRange(0, 0); k++; }
  for (let i = k; i < scrap.P.length; i++) { scrap.P[i].visible = false; scrap.P[i].geometry = EMPTY; }
  if (k) { was = r.getRenderTarget(); const sm = r.shadowMap, au = sm.autoUpdate, need = sm.needsUpdate; sm.autoUpdate = false; sm.needsUpdate = false; try { r.setRenderTarget(scrap.rt); r.render(scrap.s, scrap.c); } finally { r.setRenderTarget(was); sm.autoUpdate = au; sm.needsUpdate = need; for (const [g, a, n] of range) g.setDrawRange(a, n); } } return k;
}
function sendSome() {
  if (!row.length) return; if (V.covered || !V.playing) { for (const q of row) if (q.mask) { q.m.layers.mask = q.mask; q.mask = 0; } return; }
  sendRow(V.rushing() ? 5e6 : 2.5e6, 2e6); for (const q of row) if (!q.early && !q.mask && q.m.layers.mask && q.d < 1e6 && !plays(q.m)) { q.mask = q.m.layers.mask; q.m.layers.mask = 0; }
}
/** Under the cover only what stands within 40 cells is asked for, whenever it was hung in: the way in waits for every program that was asked for, and on a card with other work each one is long. What is farther goes to `later`. (Out of sight just now: may be shown in a moment, so it is asked for.) */
const FAR = 40, putOff = (k, M) => { let d = 1e9; for (const m of M) d = Math.min(d, plays(m) ? 0 : howFar(m)); if (d < FAR || d >= 1e6) return false; const g = { k, d, ms: [] }; for (const m of M) tuck(g, m); if (!g.ms.length) return false; later.push(g); laterBy.set(k, g); return true; };
/** What has been hung in the garden since the last time: its programs are asked for, and it stays out of sight until they are there. */
function takeFresh() {
  if (!fresh.length) return; const L = [], N = [], cover = V.covered && S.scene === home; for (const o of fresh.splice(0)) if (o.parent && rooted(o)) { if (cover) o.updateWorldMatrix(true, true); each(o, (m, k) => { const g = laterBy.get(k); if (g) { if (plays(m)) L.push(m); else tuck(g, m); return; } if (!known.has(k)) { known.add(k); if (cover && putOff(k, [m])) return; L.push(m); } N.push(m); }); }
  if (L.length) begin(L); if (N.length && (young.length || r.info.programs.some(p => !p.isReady()))) for (const m of N) { const P = missing(m); if (P.length) hold(m, P, m.layers.mask); }
}
/** A new picture on a new canvas: nothing is known of it yet. */
function begun() { texts.clear(); row.length = 0; scrap = null; for (const w of wait.splice(0)) show(w); for (const g of later.splice(0)) for (const [m, mask] of g.ms) m.layers.mask = mask; laterBy.clear(); flag = null; known.clear(); plain.clear(); pinned = 0; turn++; r = S.r; r.debug.checkShaderErrors = false; guard(); const g = r.getContext(), del = g.deleteBuffer; g.deleteBuffer = function (b) { if (b && spared.has(b)) { spared.delete(b); return; } del.call(g, b); }; }
/* A question to the card is answered when it has done all it was given before: asked in the middle of its work that is a lost frame. So a mark is laid behind the last picture, and only when
   the card has come to it is anything asked (or after a dozen pictures, on a card that never rests). */
let flag = null, flagAt = 0; const idle = () => { if (!flag) return !!V.covered; const g = r.getContext(); if (g.getSyncParameter(flag, g.SYNC_STATUS) !== g.SIGNALED && V.frame - flagAt < 12) return false; g.deleteSync(flag); flag = null; return true; };
V.readyAfter = () => { if (arrived.size) { for (const g of arrived) lend(g); arrived.clear(); } if (flag || !wait.length && !asked.size || !r || S.r !== r) return; const g = r.getContext(); flag = g.fenceSync(g.SYNC_GPU_COMMANDS_COMPLETE, 0); flagAt = V.frame; g.flush(); };
/* In a room the same, for what comes into it after it was opened (somebody in the hall, the thing on the block): out of sight until the card knows it. What is there in the first picture is waited for by V.roomFirst, which looks once: what came while it waited is in here too. */
let roomOf = null, roomN = 0, roomK = null; function inRoom() {
  const IN = V.inside; if (!IN || !IN.on) { roomOf = null; return; } const at = IN.sp && IN.sp.room || IN.room, open = roomOf === at; if (!open) { roomOf = at; roomN++; roomK = new Set(); } const L = [], N = [];
  S.scene.traverse(m => { if (m._rmN === roomN && m._rmM === m.material || !drawn(m) || !m.material) return; m._rmN = roomN; m._rmM = m.material; let k = '' + kind(m); for (const q of mats(m)) if (q && q.isMaterial) k += '|' + q.uuid; if (!roomK.has(k)) { roomK.add(k); L.push(m); } N.push(m); });
  if (!open) return; if (L.length) begin(L, S.scene); if (N.length && (young.length || r.info.programs.some(p => !p.isReady()))) for (const m of N) { const P = missing(m); if (P.length) hold(m, P, m.layers.mask); }
}
/** May these be drawn by themselves (the outline round a thing: 83-glow.js draws marks nobody else draws)? Not before the card has their programs, for as many lamps as burn here: they are asked for, and the outline comes a moment later. */
const alone = { at: null, n: 0, k: new Set(), P: [] }; V.readyAlone = function (nodes) {
  if (!r || S.r !== r) return true; const at = S.scene === home ? home : roomOf; if (alone.at !== at) { alone.at = at; alone.n++; alone.k.clear(); alone.P.length = 0; } const L = [];
  for (const o of nodes) o.traverse(m => { if (m._raN === alone.n && m._raM === m.material || !drawn(m) || !m.material) return; m._raN = alone.n; m._raM = m.material; let k = '' + kind(m); for (const q of mats(m)) if (q && q.isMaterial) k += '|' + q.uuid; if (!alone.k.has(k)) { alone.k.add(k); L.push(m); } });
  if (L.length) { const was = new Set(r.info.programs); begin(L, S.scene); for (const p of r.info.programs) if (!was.has(p)) alone.P.push(p); } if (!alone.P.length) return true; if (alone.P.some(p => !p.isReady()) || !V.meetSome(alone.P, 3)) return false; alone.P.length = 0; return true;
};
/** Before every picture: keep what has been made, ask for what is new, and let in what is ready. */
V.readyPass = function () {
  if (S.r !== r) { begun(); fresh.length = 0; } if (V.roomWork) V.roomWork();
  if (S.scene !== home) inRoom(); else roomOf = null;
  if (S.scene === home) { const f = V.covered || !V.playing ? early : queueUp; for (const o of fresh) if (o.parent && rooted(o)) f(o); takeFresh(); sendSome(); }
  if (later.length && !V.covered && V.frame % 20 === 0) { for (const g of later) { g.d = 1e9; for (const [m] of g.ms) g.d = Math.min(g.d, howFar(m)); } later.sort((a, b) => a.d - b.d); }   // (you walk on, and what was hidden is shown)
  if (later.length && !V.covered && S.scene === home && (later[0].d < 40 /* (it is in your sight by now: in turn with the room behind the door) */ ? few(6, 0) : !V.roomBusy /* (that goes first) */ && few(4, 0))) { const G = later.splice(0, 2); for (const g of G) { laterBy.delete(g.k); for (const [m, mask] of g.ms) m.layers.mask = mask; } begin(G.map(g => g.ms[0][0])); for (const g of G) { const P = missing(g.ms[0][0]); if (P.length) for (const [m, mask] of g.ms) hold(m, P, mask); } }
  if (fresh.length > 4000) { const K = fresh.filter(o => o.parent && rooted(o)); fresh.length = 0; for (const o of K) fresh.push(o); }   // (indoors nothing is looked at: what never got hung in the garden is let go)
  age(); const t0 = performance.now(); let free = null; for (let i = wait.length - 1; i >= 0; i--) { const w = wait[i]; let in1 = w.P.every(fit); if (in1) for (const p of w.P) if (!met.has(p)) { if (free == null) free = idle(); if (!free || performance.now() - t0 > 3) { in1 = false; break; } know(p); }   // (a program's first use asks the card a dozen things: a few a picture)
    if (!in1 && (V.t || 0) - w.t > 25) { w.P = missing(w.m); w.t = V.t || 0; in1 = !w.P.length; }   // (its surface may have become another one meanwhile. What the card is still at is waited for, however long: shown without it, one thing on a busy computer stopped the whole game for twenty seconds)
    if (in1) { show(w); wait[i] = wait[wait.length - 1]; wait.pop(); } }
  if (asked.size) { if (free == null) free = idle(); if (free) for (const p of asked) { if (performance.now() - t0 > 3) break; if (!r.info.programs.includes(p)) asked.delete(p); else if (fit(p)) { asked.delete(p); if (!met.has(p)) know(p); } } }
  const P = r.info.programs; if (P.length !== pinned) { for (const p of P) if (!p.kept) { p.kept = 1; p.usedTimes++; watch(p); } pinned = P.length; }
};
/** A program that is drawn with before anybody got to know it stops the picture: who they were, and for how long (V.readyLate). */
/* (and in what it differs from the nearest of its name: place in the key, theirs, its own) */
function unlike(p) { const K = p.cacheKey.split(','); let best = null; for (const q of r.info.programs) { if (q === p) continue; const Q = q.cacheKey.split(','); if (Q.length !== K.length || Q[Q.length - 1] !== K[K.length - 1]) continue; const D = []; for (let i = 0; i < K.length; i++) if (K[i] !== Q[i]) D.push(i + ':' + Q[i].slice(0, 12) + '>' + K[i].slice(0, 12)); if (!best || D.length < best.length) best = D; } return best ? best.slice(0, 5).join(' ') : 'the only one'; }
V.readyLate = []; function watch(p) { if (p.met || p.watched) return; p.watched = true; const g = p.getUniforms; p.getUniforms = function () { if (strict && !p.met) { if (!asked.has(p)) { asked.add(p); V.readyLate.push([p.cacheKey.split(',').pop() || p.name || p.type, 0, Math.round(performance.now())]); } LATE.p = p; throw LATE; } p.getUniforms = g; if (p.met) return g.call(p); const t0 = performance.now(), u = g.call(p), d = performance.now() - t0; met.add(p); p.met = 1; if (d > 4) V.readyLate.push([p.cacheKey.split(',').pop() || p.name || p.type, Math.round(d), Math.round(t0), unlike(p)]); return u; }; }
/* THE PICTURE NEVER WAITS FOR A PROGRAM. All of the above asks ahead; this is for what slips through (a surface that becomes another one, a shadow of a new kind, a computer so busy that the card is a minute behind).
   three.js asks a program for its list of names before it touches anything on the card: a program that is not finished, or not known yet, says no there, and that one thing is left out of that one picture. It is got to know
   as soon as the card has it (V.readyPass), and is there a few pictures later. If something goes missing that was in the picture a moment ago, or much of it, the last picture stays up instead, while the game goes on. */
const LATE = { late: true, p: null }, asked = new Set(); let on = false, strict = false, drew = 0, left = 0, gap = false, stood = 0;
/* a hole where a wall belongs is worse than a plain wall: what fills much of the view is drawn in bare stone till its own surface is there (the program for that is asked for with the first ones) */
const STONE = new THREE.MeshLambertMaterial({ color: '#8f8677', side: THREE.DoubleSide }), _wp = new THREE.Vector3(); STONE.name = 'bare stone';
function wide(m, g, q, cam) { if (!m.isMesh || m.isSkinnedMesh || m.isInstancedMesh || m.isBatchedMesh || q.transparent || !q.depthWrite || !q.colorWrite || !g.attributes.normal) return false; const b = g.boundingSphere; if (!b || !(b.radius > 0)) return false; const R = b.radius * m.matrixWorld.getMaxScaleOnAxis(); return R > 1.5 && R > .25 * _wp.copy(b.center).applyMatrix4(m.matrixWorld).distanceTo(cam.position); }
function stoneSoon() { const g = new THREE.BufferGeometry(); for (const k of ['position', 'normal']) g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(9), 3)); const m = new THREE.Mesh(g, STONE); m.frustumCulled = false; m.receiveShadow = true; m.matrixAutoUpdate = false; m.userData.noTop = true; m.name = 'bare stone'; S.scene.add(m); }
function guard() {
  asked.clear(); young.length = 0; on = strict = gap = false; stood = 0; const P = r.info.programs, push = P.push, draw = r.renderBufferDirect; P.push = function (p) { p.at = 0; young.push(p); watch(p); return push.call(P, p); };
  r.renderBufferDirect = function (cam, sc, g, q, m, part) {
    if (!on || sc !== null && sc !== S.scene) return draw(cam, sc, g, q, m, part); drew++; strict = true;
    try { draw(cam, sc, g, q, m, part); if (sc !== null && m._inPic !== true) m._inPic = true; }
    catch (e) { if (e !== LATE) throw e; if (sc !== null && (m._inPic === true || plays(m))) LATE.p.now = 1; let there = false; if (sc !== null && wide(m, g, q, cam)) try { draw(cam, sc, g, STONE, m, part); there = true; } catch (e2) { if (e2 !== LATE) throw e2; } if (sc !== null && m._inPic === true) { gap = true; left++; } else if (!there) left++; } finally { strict = false; }
  };
}
V.noStop = (v) => { on = !!(v && r && S.r === r && !(V.photo && V.photo.taking)); if (v) { drew = left = 0; gap = false; } };
V.tooLate = () => { if (!on || !left || !gap && left * 5 < drew) { stood = 0; return false; } const t = performance.now(); if (!stood) stood = t; return t - stood < 4000; };
V.leftOut = () => left;
/** Ask for the programs of what hangs under o, and wait until the card has them and they are known. */
V.readyFor = async function (o, most) { V.readySoon(o); const r0 = S.r, t0 = performance.now(), slow = () => r0.info.programs.some(p => !p.isReady()); while (S.r === r0 && slow() && performance.now() - t0 < (most || 8000)) await new Promise(f => setTimeout(f, 60)); if (S.r !== r0 || most && slow()) return false; if (V.playing && !V.covered) await new Promise(f => setTimeout(f, V.settle)); /* (and the card's own driver is done with them) */ await V.caughtUp(); if (S.r === r0) await meet(() => S.r !== r0); return S.r === r0; };
/** When the card has done all it has been given so far. (Any question put to it before that makes the whole page wait for the answer.) */
/** Has the card done what it was given up to now? Asked again and again; true once each time it has. (A finished program that is asked its first question while the card is busy with others stops the page until it is through: nearly four seconds of the first opening.) */
let mark = null; V.cardFree = () => { const g = S.r && S.r.getContext(); if (!g || g.isContextLost()) return true; if (mark && mark.g !== g) mark = null; if (!mark) { mark = { g, s: g.fenceSync(g.SYNC_GPU_COMMANDS_COMPLETE, 0) }; g.flush(); return false; } if (g.getSyncParameter(mark.s, g.SYNC_STATUS) !== g.SIGNALED) return false; g.deleteSync(mark.s); mark = null; return true; };
V.caughtUp = (most) => new Promise(done => { const g = S.r && S.r.getContext(), t0 = performance.now(); if (!g || g.isContextLost()) return done(0); const s = g.fenceSync(g.SYNC_GPU_COMMANDS_COMPLETE, 0); g.flush(); const look = () => { if (!S.r || g.isContextLost() || g.getSyncParameter(s, g.SYNC_STATUS) === g.SIGNALED || performance.now() - t0 > (most || 8000)) { g.deleteSync(s); done(performance.now() - t0); } else setTimeout(look, 6); }; setTimeout(look, 0); });
/** Get to know every program that is there: its first use asks the card a dozen things, so it is done while the card is idle, a few at a time. */
async function meet(gone) { let t = performance.now(); for (const p of r.info.programs.slice()) { if (met.has(p) || !p.isReady()) continue; know(p); if (performance.now() - t > 14) { await new Promise(f => setTimeout(f)); if (gone()) return; t = performance.now(); } } }
/** The same for a few of them, for as many ms as there are: true when all are known. */
V.meetSome = (P, ms) => { const t = performance.now(); for (const p of P) { if (met.has(p)) continue; if (performance.now() - t > ms) return false; know(p); } return true; };
const note = (n) => { try { performance.mark('garden3d ' + n); } catch (e) { /* only a note */ } };
/** The pictures the whole vale is drawn with (heights, masks, whose stones: a hundred megabytes), one a turn while the programs are waited for: with the first picture they went in one go, a fifth of a second. True when all are on the card. */
function vastSent() { for (const Q of [V.U, V.treeU || {}]) for (const n in Q) { const t = Q[n] && Q[n].value; if (!t || !(t.isDataTexture && t.image && t.image.width >= 512 || t.isDataArrayTexture && !t.isRenderTargetTexture && t.image && t.image.width >= 256) || !(t.version > 0) || !t.image.data) continue; const p = r.properties.get(t); if (p.__version === t.version) continue; try { r.initTexture(t); } catch (e) { return true; } return false; } return true; }
V.ready = async function () {
  if (S.r !== r) begun(); stoneSoon(); placed(); fresh.length = 0; early(S.scene); paper(); { const was = r.getRenderTarget(); r.setRenderTarget(scrap.rt); r.render(scrap.s, scrap.c); r.setRenderTarget(was); }   /* (its own little program first, before the long row of the others) */ const G = new Map(); each(S.scene, (m, k) => { if (known.has(k)) return; const d = howFar(m); let g = G.get(k); if (!g) G.set(k, g = { k, d: 1e9, ms: [] }); if (d < g.d) { g.d = d; g.ms.unshift(m); } else g.ms.push(m); });
  const O = [...G.values()].sort((a, b) => a.d - b.d), N0 = []; for (const g of O) { known.add(g.k); if (g.d < FAR) N0.push(g.ms[0]); else { const M = g.ms; g.ms = []; for (const m of M) tuck(g, m); if (g.ms.length) { later.push(g); laterBy.set(g.k, g); } } } begin(N0); V.readyNear = [N0.length, later.length]; V.presentSoon(); if (V.cardStyle) V.cardStyle(); const t0 = performance.now(), sig = V.ends && V.ends.signal;
  V.readyMs = {}; const there = (n, ok) => { if (ok && !V.readyMs[n]) V.readyMs[n] = Math.round(performance.now() - t0); return ok ? 1 : 0; };   // (what it was that one waited for)
  const gone = () => !S.r || !!(sig && sig.aborted); await new Promise(done => { let built = false; const go = () => { if (gone()) { done(0); return; } /* (the garden was shut while it opened: nothing more is sent with its picture) */ if (!built) { built = V.buildNear(60, 30) || performance.now() - t0 > 5000; /* (nobody sees an empty plot where a house belongs) */ for (const o of fresh) if (o.parent && rooted(o)) early(o); takeFresh(); } const sentNow = built && sendRow(16e6, 60); if (built && !sentNow && !r.info.programs.every(p => p.isReady()) && (!V.markNear || V.markNear(12, V.SEEN)) && V.cityNear) V.cityNear(12, V.SEEN);   /* (the card is busy, the page is not: what is wanted next is made meanwhile) */ if (performance.now() - t0 > (r.info.programs.every(p => p.isReady()) ? 12000 : 60000) /* (a picture drawn too early waits just as long, and the page with it) */ || there('things', built) & there('leaves', V.leavesIn()) & there('sky', V.skyIn(1)) & there('vast', vastSent()) & there('walls', !V.markFirst || V.markFirst(12)) & there('town', !V.cityFar || V.cityFar(10)) & there('map', typeof gardenMapAhead !== 'function' || gardenMapAhead()) & there('shaders', r.info.programs.every(p => p.isReady()))) done(performance.now() - t0); else setTimeout(go, built && !sentNow ? 12 : 0); }; go(); });
  if (gone()) return 0; note('programs'); V.waiting = true; await V.caughtUp(); if (gone()) return 0; note('card'); await meet(gone); if (gone()) return 0; note('met'); if (V.detail) { V.detail.now = 1; V.detail.paint(V.detail.want ? V.detail.want() : 512); } await V.caughtUp(); V.waiting = false; return performance.now() - t0;
};
/** What the last round of the world's parts has made still needs its programs: the same wait again, a short one, so that the first picture finds everything there. */
V.readyAgain = async function () {
  if (!r || S.r !== r) return; placed(); for (const o of fresh) if (o.parent && rooted(o)) early(o); takeFresh(); const N = [], G = new Map(); each(S.scene, (m, k) => { const M = G.get(k); if (M) M.push(m); else if (!known.has(k)) { known.add(k); G.set(k, [m]); } }); for (const [k, M] of G) if (!putOff(k, M)) N.push(M[0]); if (N.length) begin(N);   // (what hung there already and has become another kind since)
  if (V.sky && V.sky.mirrorAhead) V.sky.mirrorAhead(); if (V.lightAhead) V.lightAhead(); const t0 = performance.now(), r0 = r, C = V.seenMs = {}; while (S.r === r0 && (performance.now() - t0 < 3000 && sendRow(16e6, 60) || performance.now() - t0 < 60000 && r.info.programs.some(p => !p.isReady()))) { nearWork(C, true); await new Promise(f => setTimeout(f, 4)); }
  if (S.r !== r0) return; await V.caughtUp(); if (S.r === r0) await meet(() => S.r !== r0); note('again');
};
/** Behind the cover, a turn of work on what stands within reach (V.SEEN cells): built, looked at from here, cut, its programs asked for, its corners sent to the card. What is not done yet, by name; C: how long each took. */
V.SEEN = 25; function nearWork(C, finer) {
  const w = [], ask = (n, ok) => { const a = performance.now(), y = ok(); C[n] = (C[n] || 0) + performance.now() - a; if (!y) w.push(n); };
  if (!(performance.now() - C.at < 120)) { C.at = performance.now(); placed(); if (V.markLook) V.markLook(45); for (const o of fresh) if (o.parent && rooted(o)) early(o); takeFresh(); nearIn(40); rowNew = true; }
  ask('things', () => !V.nearWanted() || V.buildNear(14, V.SEEN)); if (V.markNear) ask('marks', () => V.markNear(14, V.SEEN, true));
  if (!w.length && finer && !(C.finer > 300) /* (they stand there in a plainer form: the finest one is only made while the card has to be waited for) */) ask('finer', () => (!V.markNear || V.markNear(14, V.SEEN)) && (!V.cityNear || V.cityNear(14, V.SEEN)));
  if (!w.length && fresh.length) { C.at = 0; w.push('new'); } else ask('shapes', () => !sendRow(16e6, 60)); return w;
}
/** Still under the cover: picture after picture (frame), until one has everything in it that stands within reach, you and your friends with it. Never longer than `most` ms. */
V.seenAll = async function (frame, most) {
  const r0 = r, t0 = performance.now(), over = () => performance.now() - t0 > most, C = V.seenMs = Object.assign(V.seenMs || {}, { rounds: 0, why: '' });
  for (let whole = false; S.r === r0 && (C.rounds < 2 || !whole && !over()); C.rounds++) {
    const a0 = performance.now(); await frame(); if (S.r !== r0) return; const why = new Set(), a1 = performance.now(); C.at = 0;
    for (let w; (w = nearWork(C)).length && !over();) { for (const q of w) why.add(q); await new Promise(f => setTimeout(f)); if (S.r !== r0) return; }
    const held = () => left > 0 || wait.some(w => howFar(w.m) < V.SEEN); while (r.info.programs.some(p => !p.isReady()) && held() && !over()) { why.add('programs'); await new Promise(f => setTimeout(f, 8)); if (S.r !== r0) return; }
    if (held()) why.add('held'); const a2 = performance.now(); await V.caughtUp(over() ? 400 : 2000); if (S.r !== r0) return; await meet(() => S.r !== r0); if (S.r !== r0) return;
    whole = !why.size; C.why += (whole ? 'whole' : [...why].join('+')) + ':' + [a1 - a0, a2 - a1, performance.now() - a2].map(Math.round).join('/') + ' ';
  } C.ms = Math.round(performance.now() - t0); note('seen');
};
/** What was put away as too far or out of sight, and is neither: asked for now. */
function nearIn(far) { for (let i = later.length - 1; i >= 0; i--) { const g = later[i]; if (!g.ms.some(([m]) => howFar(m) < far)) continue; later.splice(i, 1); laterBy.delete(g.k); for (const [m, mask] of g.ms) m.layers.mask = mask; if (!g.ms.length) continue; begin([g.ms[0][0]]); const P = missing(g.ms[0][0]); if (P.length) for (const [m, mask] of g.ms) hold(m, P, mask); } }
/** The rooms (66b-inside-ahead.js): shapes sent to the card before anything else in the row; are they all there?; and the row moved on while the garden itself is not what is drawn. */
V.readySend = (o) => { const G = new Set(); o.traverse(m => { const g = m.geometry; if (!g || !drawn(m) || m.isSprite || sent.has(g) || !g.attributes || !g.attributes.position) return; sent.add(g); g.userData.noLend = true; row.push({ m, g, n: weigh(g), d: -1, mask: 0, early: 1, now: 1 }); G.add(g); }); return G; };
V.readySent = (G) => !row.some(q => G.has(q.g)); V.readyRow = () => { if (S.scene !== home && row.length) sendRow(2.5e6, 0); };
/** One step after another until every program asked for (own: only these) is there and known: 'wait' = nothing to do in this picture. */
V.readyMet = function* (own) { const r0 = S.r, P = (own ? [...own] : r0.info.programs).filter(p => !met.has(p)); let n = 0; while (S.r === r0 && P.some(p => !p.isReady())) for (n = 0; n < (V.dt > .03 ? 1 : 3); n++) yield 'wait'; n = 0; const t0 = performance.now(); while (S.r === r0 && P.length && !V.cardFree() && n++ < 12 && (n < 3 || performance.now() - t0 < 250)) yield 'wait'; while (S.r === r0 && !V.meetSome(P, 3)) yield 'wait'; };
/** All that `roots` will be drawn with in the scene sc (lit by what stands in it and under `by`), asked for a little at a time, then waited for. env: what shines on it there. */
V.readyRoom = function* (sc, roots, by, env, hush) {
  if (!r || S.r !== r) return; const L = [], seen = new Set(), T = new Set(), own = new Set(), r0 = r, tex = (v) => { if (v && v.isTexture && v.version > 0 && !v.isRenderTargetTexture && !v.isDataArrayTexture) T.add(v); };
  for (const o of roots) o.traverse(m => { if (!drawn(m) || !m.material) return; let k = kind(m); for (const q of mats(m)) { k += '|' + q.uuid; if (seen.has(q)) continue; seen.add(q); for (const n of ['map', 'alphaMap', 'emissiveMap', 'normalMap']) tex(q[n]); for (const U0 of [q.uniforms, q.userData.u]) for (const n in U0) tex(U0[n] && U0[n].value); } if (!seen.has(k)) { seen.add(k); L.push(m); } });
  for (let i = 0; i < L.length && r === r0; i += 2) { const e = sc.environment; if (env) sc.environment = env; if (hush) hush(true); try { const Q = L.slice(i, i + 2); begin(Q, sc, by); for (const m of Q) for (const p of madeOf(m)) own.add(p); } finally { if (hush) hush(false); sc.environment = e; } yield; while (r === r0 && (V.roomLearns ? later.length || !few(3, 1200) : !few(6, 0))) yield 'wait'; }
  for (const t of T) { if (r !== r0) return; const p = r.properties.get(t); if (p.__version === t.version) continue; try { r.initTexture(t); } catch (e) { /* then at its first picture */ } yield; }
  if (r === r0) yield* V.readyMet(own);   // (its own, not the long row of a garden that has just been opened: at the first door that was seven seconds)
};
V.readySoon = function (o) { if (!r || S.r !== r) return; const L = []; each(o, (m, k) => { if (!known.has(k)) { known.add(k); L.push(m); } }); begin(L); };
V.readyState = () => ({ waiting: wait.length, later: later.length, next: later.length ? later[0].d : 1e9, row: row.length, lent: V.lent, near: V.readyNear, known: known.size, programs: r ? r.info.programs.length : 0 });
V.parts.push({ name: 'ready', build(S1) { home = S1.scene; } });
}
