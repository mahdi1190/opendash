/* ============================================================
   WHAT STANDS STILL AND WEARS ONE SURFACE IS ONE DRAW. The town's houses, its landmarks, stalls and stones were some hundred and twenty draws, each with its place and its corners told anew. What has
   not stirred for a while is written down once more, corner by corner where it stands in the world, in a few long lists on the card (a depot); those of one surface that are in the picture are then
   one draw (WEBGL_multi_draw), for the lens and for the sun. The things themselves stay as they are, for hands, feet, rays and outlines.
     Whatever is moved, painted, reshaped or melting is an ordinary thing again in that very picture: V.jointOf looks at it before each.
     The writing down is done beside the pictures, a thing at a time, out of the builders' purse (V.mayTake); corners that only the card still has are asked for and waited for, never fetched at once.
     What has not been seen for half a minute loses its place, and there is never more than V.jointMost bytes of it.
   V.joint = false: each thing is drawn by itself (to compare the two).
   Read by 92g-lane.js, whose notes (L: what a thing was drawn with) it goes by.
   ============================================================ */
{
V.joint = true; V.jointN = { things: 0, bytes: 0, made: 0, refused: 0 };
const KNOWN = new Set(['position', 'normal', 'color', 'glow', 'srf', 'xt', 'lot', 'uv']), REST = 90, BIG = 65000, PAGE = 60000, PART = 6000, KEEP = 3600, SIZE = { 5120: 1, 5121: 1, 5122: 2, 5123: 2, 5124: 4, 5125: 4, 5126: 4 }, N = V.jointN;
let gl = null, mdr = null, pages = [], era = 0, now = 0, queue = [], swept = 0; const _n = new THREE.Matrix3();
const still = (a, b) => { for (let i = 0; i < 16; i++) if (a[i] !== b[i]) return false; return true; }, flat = (e) => { for (let i = 0; i < 16; i++) if (e[i] !== (i % 5 ? 0 : 1)) return false; return true; };
/** Is n, as it is in this picture, written down? Its piece, or null. (asked for each thing that goes the short way: 92g-lane.js) */
V.jointOf = (n, L, no, sun) => {
  now = no; let J = n._jo; if (J === undefined) { n._jo = { e: n.matrixWorld.elements.slice(), g: L.g, vs: L.vs, q: null, dead: L.dead, at: now, state: 0, use: 0, era, page: null, v: 0, i: 0, nv: 0, ni: 0 }; return null; }
  if (J.g !== L.g || J.vs !== L.vs || J.dead !== L.dead || J.era !== era || !still(J.e, n.matrixWorld.elements)) { free(J); J.g = L.g; J.vs = L.vs; J.dead = L.dead; J.era = era; J.at = now; const e = n.matrixWorld.elements; for (let i = 0; i < 16; i++) J.e[i] = e[i]; return null; }
  J.use = now; if (J.state === 2) return J; if (J.state === 0 && !sun && now - J.at > REST && queue.length < 40) { if (can(n, L)) { J.state = 1; queue.push(J.q = { J, L, nv: L.g.attributes.position.count, sync: null, buf: null, R: null }); } else J.at = now + 1e5; } return null;
};
const can = (n, L) => { const g = L.g, p = g.attributes.position; return mdr !== null && n.isMesh === true && n.isInstancedMesh !== true && n.isSkinnedMesh !== true && g.isInstancedBufferGeometry !== true && L.ix !== null && p !== undefined && p.count > 2 && p.count < BIG && L.ix.count < BIG * 4 && n.matrixWorld.determinant() > 0; };
/* ---------- room in the lists ---------- */
const take = (F, n) => { for (let i = 0; i < F.length; i++) { const q = F[i]; if (q[1] < n) continue; const at = q[0]; q[0] += n; q[1] -= n; if (!q[1]) F.splice(i, 1); return at; } return -1; };
const give = (F, at, n) => { let i = 0; while (i < F.length && F[i][0] < at) i++; F.splice(i, 0, [at, n]); if (i + 1 < F.length && at + n === F[i + 1][0]) { F[i][1] += F[i + 1][1]; F.splice(i + 1, 1); } if (i > 0 && F[i - 1][0] + F[i - 1][1] === at) { F[i - 1][1] += F[i][1]; F.splice(i, 1); } };
const free = (J) => { if (J.state === 2 && J.era === era) { give(J.page.fv, J.v, J.nv); give(J.page.fi, J.i, J.ni); J.page.on.delete(J); N.things--; } J.state = 0; J.page = J.q = null; };
function room(sig, A, nv, ni) {
  for (const p of pages) if (p.sig === sig) { const v = take(p.fv, nv); if (v < 0) continue; const i = take(p.fi, ni); if (i < 0) { give(p.fv, v, nv); continue; } return [p, v, i]; }
  const V9 = Math.max(PAGE, nv), I9 = Math.max(PAGE * 3, ni), by = A.reduce((s, a) => s + a.to * V9, 0) + I9 * 4; if (N.bytes + by > (V.jointMost || (V.level === 'low' ? 12e6 : 40e6))) { sweep(600); return null; }
  const p = { sig, A, by, fv: [[0, V9]], fi: [[0, I9]], on: new Set(), buf: {}, ix: gl.createBuffer(), vaos: new Map(), prog: null, vao: null, n: 0, starts: new Int32Array(64), counts: new Int32Array(64) };
  for (const a of A) { const b = p.buf[a.k] = gl.createBuffer(); gl.bindBuffer(gl.COPY_WRITE_BUFFER, b); gl.bufferData(gl.COPY_WRITE_BUFFER, a.to * V9, gl.STATIC_DRAW); } gl.bindVertexArray(null); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, p.ix); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, null); /* (a list of corners has to be known as one from the first) */ gl.bindBuffer(gl.COPY_WRITE_BUFFER, p.ix); gl.bufferData(gl.COPY_WRITE_BUFFER, I9 * 4, gl.STATIC_DRAW); N.bytes += by; pages.push(p); return [p, take(p.fv, nv), take(p.fi, ni)];
}
/** What was not in the picture for so many of them gives its place back, and an empty list goes. */
function sweep(age) {
  swept = now; for (const p of pages) for (const J of p.on) if (now - J.use > age || J.g._dead !== J.dead) { free(J); J.at = now; }
  for (let i = pages.length - 1; i >= 0; i--) { const p = pages[i]; if (p.on.size || queue.some(q => q.R && q.R[0] === p)) continue; for (const k in p.buf) gl.deleteBuffer(p.buf[k]); gl.deleteBuffer(p.ix); for (const v of p.vaos.values()) if (v) gl.deleteVertexArray(v); N.bytes -= p.by; pages.splice(i, 1); }
}
/** The list's corners as a program wants them, or null when it asks for something that is not in it. */
V.jointFor = (p, prog) => {
  if (p.prog === prog) return p.vao; let v = p.vaos.get(prog); if (v === undefined) {
    const T = prog.getAttributes(); v = null; if (Object.keys(T).every(k => T[k].location < 0 || p.buf[k] && T[k].locationSize === 1 || p.none.includes(k))) { const was = gl.getParameter(gl.VERTEX_ARRAY_BINDING), arr = gl.getParameter(gl.ARRAY_BUFFER_BINDING); v = gl.createVertexArray(); gl.bindVertexArray(v); for (const a of p.A) { const t = T[a.k]; if (!t || t.location < 0) continue; gl.bindBuffer(gl.ARRAY_BUFFER, p.buf[a.k]); gl.enableVertexAttribArray(t.location); gl.vertexAttribPointer(t.location, a.size, a.out, a.norm, 0, 0); } gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, p.ix); gl.bindVertexArray(was); gl.bindBuffer(gl.ARRAY_BUFFER, arr); } p.vaos.set(prog, v);
  } p.prog = prog; p.vao = v; return v;
};
/** One more for the next draw of this list. */
V.jointPut = (J) => { const p = J.page, d = J.g.drawRange, a = d.start > 0 ? d.start : 0, k = Math.min(d.start + d.count, J.ni) - a; if (k <= 0) return; if (p.n === p.starts.length) { const s = new Int32Array(p.n * 2), c = new Int32Array(p.n * 2); s.set(p.starts); c.set(p.counts); p.starts = s; p.counts = c; } p.starts[p.n] = (J.i + a) * 4; p.counts[p.n++] = k; };
V.jointDraw = (p, info) => { mdr.multiDrawElementsWEBGL(4, p.counts, 0, 5125, p.starts, 0, p.n); let k = 0; for (let i = 0; i < p.n; i++) k += p.counts[i]; info.calls++; info.triangles += k / 3; p.n = 0; };
/* ---------- writing down ---------- */
/** How its lists lie on the card. */
function read(L) {
  const T = L.prog.getAttributes(), A = [], none = A.none = [], P = (i, q) => gl.getVertexAttrib(i, q); gl.bindVertexArray(L.vao); for (const k in T) { const i = T[k].location; if (i < 0) continue; if (KNOWN.has(k) && L.g.attributes[k] === undefined && !P(i, gl.VERTEX_ATTRIB_ARRAY_ENABLED)) { none.push(k); continue; } /* (its program asks for a list it has not got: a house does not glow. It has none in the depot either, and the card gives the same nought) */ if (!KNOWN.has(k) || T[k].locationSize !== 1 || !P(i, gl.VERTEX_ATTRIB_ARRAY_ENABLED) || P(i, gl.VERTEX_ATTRIB_ARRAY_INTEGER)) return null;
    const size = P(i, gl.VERTEX_ATTRIB_ARRAY_SIZE), type = P(i, gl.VERTEX_ATTRIB_ARRAY_TYPE), norm = P(i, gl.VERTEX_ATTRIB_ARRAY_NORMALIZED), by = size * SIZE[type], st = P(i, gl.VERTEX_ATTRIB_ARRAY_STRIDE); if (st && st !== by || gl.getVertexAttribOffset(i, gl.VERTEX_ATTRIB_ARRAY_POINTER) || P(i, gl.VERTEX_ATTRIB_ARRAY_DIVISOR)) return null; A.push({ k, size, type, norm, by, to: by, out: type, src: P(i, gl.VERTEX_ATTRIB_ARRAY_BUFFER_BINDING) }); }
  return A.sort((a, b) => a.k < b.k ? -1 : 1);
}
function step(q) {   // (true: done with it, one way or the other)
  const { J, L } = q, g = L.g, nv = q.nv; if (J.q !== q) { drop(q); return true; } if (J.state !== 1 || J.era !== era || J.g !== g || J.vs !== L.vs || g._dead !== J.dead || g.index !== L.ix) { if (J.state === 1) { J.state = 0; J.at = now; } drop(q); return true; }
  if (!q.A) { const A = q.A = read(L), I = Object.getOwnPropertyDescriptor(L.ix, 'array'); if (!A || !I || !I.value) { J.state = 0; J.at = now + 1e5; N.refused++; return true; } q.here = flat(J.e); const p = A.find(a => a.k === 'position'), n = A.find(a => a.k === 'normal'); if (p.type !== 5126 || p.size !== 3 || n && n.type !== 5126 && n.type !== 5120) { J.state = 0; J.at = now + 1e5; N.refused++; return true; }
    if (!q.here) { if (n && n.type === 5120) { n.out = 5122; n.to = n.size * 2; } q.p = p; q.n = n; const b = q.buf = gl.createBuffer(); gl.bindBuffer(gl.COPY_WRITE_BUFFER, b); gl.bufferData(gl.COPY_WRITE_BUFFER, nv * (12 + (n ? n.by : 0)), gl.STREAM_READ); gl.bindBuffer(gl.COPY_READ_BUFFER, p.src); gl.copyBufferSubData(gl.COPY_READ_BUFFER, gl.COPY_WRITE_BUFFER, 0, 0, nv * 12); if (n) { gl.bindBuffer(gl.COPY_READ_BUFFER, n.src); gl.copyBufferSubData(gl.COPY_READ_BUFFER, gl.COPY_WRITE_BUFFER, 0, nv * 12, nv * n.by); } q.sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); return false; } }
  if (q.sync) { if (gl.getSyncParameter(q.sync, gl.SYNC_STATUS) !== gl.SIGNALED) return false; gl.deleteSync(q.sync); q.sync = null;
    /* (all of it in one go, from its first byte, and once only. Asked for piece by piece, Chrome gives back a wrong stretch of the memory it shares with the card, and takes somebody else's with it: wrong corners, or the whole page gone) */
    q.raw = new ArrayBuffer(nv * (12 + (q.n ? q.n.by : 0))); gl.bindBuffer(gl.COPY_READ_BUFFER, q.buf); gl.getBufferSubData(gl.COPY_READ_BUFFER, 0, new Uint8Array(q.raw)); gl.deleteBuffer(q.buf); q.buf = null; return false; }
  const ni = L.ix.count, A = q.A, W = gl.COPY_WRITE_BUFFER;
  if (!q.R) { const had = pages.length; q.R = room((q.here ? 'as ' : '') + (A.none.length ? 'without ' + A.none.sort().join() + ' ' : '') + A.map(a => a.k + a.size + a.out + (a.norm ? 'n' : '')).join(), A.map(a => ({ k: a.k, size: a.size, out: a.out, norm: a.norm, to: a.to })), nv, ni); if (q.R) q.R[0].none = A.none; if (!q.R) { J.state = 0; J.at = now + 900; N.refused++; drop(q); return true; } q.at = q.here ? nv : 0; q.ia = 0; if (pages.length !== had) return false; }
  const [p, v, i0] = q.R;
  if (q.at < nv) {   // (some thousand corners a turn)
    const e = J.e, a0 = q.at, n = Math.min(PART, nv - a0), P = new Float32Array(q.raw, a0 * 12, n * 3); q.at += n; for (let i = 0; i < P.length; i += 3) { const x = P[i], y = P[i + 1], z = P[i + 2]; P[i] = e[0] * x + e[4] * y + e[8] * z + e[12]; P[i + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; P[i + 2] = e[2] * x + e[6] * y + e[10] * z + e[14]; } gl.bindBuffer(W, p.buf.position); gl.bufferSubData(W, (v + a0) * 12, P);
    if (q.n) { const s = q.n.size, m = _n.getNormalMatrix({ elements: e }).elements, f = q.n.type === 5126, at = nv * 12 + a0 * q.n.by, B = f ? new Float32Array(q.raw, at, n * s) : new Int8Array(q.raw, at, n * s), O = f ? B : new Int16Array(n * s); for (let i = 0; i < B.length; i += s) { const x = B[i], y = B[i + 1], z = B[i + 2], a = m[0] * x + m[3] * y + m[6] * z, b = m[1] * x + m[4] * y + m[7] * z, c = m[2] * x + m[5] * y + m[8] * z, l = (f ? 1 : 32767) / (Math.sqrt(a * a + b * b + c * c) || 1); O[i] = a * l; O[i + 1] = b * l; O[i + 2] = c * l; } gl.bindBuffer(W, p.buf.normal); gl.bufferSubData(W, (v + a0) * q.n.to, O); }
    if (q.at < nv) return false;
  }
  if (q.ia < ni) { const S = L.ix.array, a0 = q.ia, n = Math.min(PART * 6, ni - a0), I = new Uint32Array(n); for (let i = 0; i < n; i++) I[i] = S[a0 + i] + v; q.ia += n; gl.bindBuffer(W, p.ix); gl.bufferSubData(W, (i0 + a0) * 4, I); if (q.ia < ni) return false; }
  for (const a of A) if (q.here || a !== q.p && a !== q.n) { gl.bindBuffer(gl.COPY_READ_BUFFER, a.src); gl.bindBuffer(W, p.buf[a.k]); gl.copyBufferSubData(gl.COPY_READ_BUFFER, W, 0, v * a.by, nv * a.by); }
  q.R = null; drop(q); J.q = null; J.page = p; J.v = v; J.i = i0; J.nv = nv; J.ni = ni; J.state = 2; p.on.add(J); N.things++; N.made++; return true;
}
const drop = (q) => { if (q.R) { give(q.R[0].fv, q.R[1], q.nv); give(q.R[0].fi, q.R[2], q.L.ix.count); q.R = null; } if (q.buf) gl.deleteBuffer(q.buf); if (q.sync) gl.deleteSync(q.sync); q.buf = q.sync = q.raw = null; };
V.parts.push({ name: 'joint', build(S) { gl = S.r.getContext(); mdr = gl.getExtension('WEBGL_multi_draw'); pages = []; queue = []; era++; N.things = N.bytes = 0; },
  frame() {
    if (!gl || gl.isContextLost()) return; if (now - swept > 900) sweep(KEEP); if (!queue.length || !V.joint) return; const ms = V.mayTake('joint', 1, 60); if (!ms) return; const t0 = performance.now(), was = gl.getParameter(gl.VERTEX_ARRAY_BINDING);
    try { for (let i = 0; i < queue.length && performance.now() - t0 < ms;) if (step(queue[i])) queue.splice(i, 1); else i++; } finally { gl.bindVertexArray(was); gl.bindBuffer(gl.COPY_READ_BUFFER, null); gl.bindBuffer(gl.COPY_WRITE_BUFFER, null); V.took(t0); }
  } });
}
