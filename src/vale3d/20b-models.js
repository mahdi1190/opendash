/* ============================================================
   MODELS MADE IN BLENDER (tools/blender/vale.py; packed by lib/garden-models.mjs into VALE_MODELS). Shapes only: colour, weave and pattern stay
   the game's, given to each part by its name, so one jacket or one leaf serves every dye and season.
     V.sculpt('tree.oak')                      { parts: [{ n, P, N, S, U, I }], tris } or null; ~1 and ~2 are its smaller sizes
     k.sculpt('tree.oak', { bark: '#7a5a40', leaf: '#5fa04a' }, { x, y, z, ry, s, shade, map })   into any Kit (BKit too)
        a colour may be [hex, o] with raw()'s own o (tex, pat, c2, glow); shade 0..1: how much of the baked shade is used; map(x, y, z) -> [x, y, z] bends it
     V.sculptGeo('tree.oak', colours, o)       a geometry of its own, kept: ask as often as you like, never dispose of it
   ============================================================ */
const _md = { by: null, buf: null, open: new Map(), geo: new Map() };
V.sculpt = (name) => {
  if (_md.open.has(name)) return _md.open.get(name);
  if (!_md.by) { _md.by = new Map(); if (typeof VALE_MODELS !== 'undefined') { for (const h of VALE_MODELS.head) _md.by.set(h.name, h); const s = atob(VALE_MODELS.data), b = _md.buf = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); } }
  const h = _md.by.get(name); if (!h) { _md.open.set(name, null); console.error('[garden 3D] no sculpt ' + name); return null; }
  let tris = 0; const parts = h.parts.map(p => {
    const B = _md.buf.buffer; let at = p.at; const q = new Uint16Array(B, at, p.v * 3); at += p.v * 6; const I = new Uint16Array(B, at, p.i); at += p.i * 2; let U = null; if (p.uv) { const u = new Uint16Array(B, at, p.v * 2); at += p.v * 4; U = Float32Array.from(u, x => x / 65535); }
    const n = new Int8Array(B, at, p.v * 3); at += p.v * 3; const s = new Uint8Array(B, at, p.v), P = new Float32Array(p.v * 3), N = Float32Array.from(n, x => x / 127), S = Float32Array.from(s, x => x / 255); for (let i = 0; i < P.length; i++) P[i] = p.lo[i % 3] + q[i] / 65535 * p.k; tris += p.i / 3; return { n: p.n, P, N, S, U, I };
  }), m = { name, parts, tris }; _md.open.set(name, m); return m;
};
Kit.prototype.sculpt = function (name, cols, o) {
  o = o || {}; const m = V.sculpt(name); if (!m) return this; const use = o.shade == null ? 1 : o.shade;
  for (const p of m.parts) {
    const c = cols && (cols[p.n] != null ? cols[p.n] : cols['*']) || '#ff00ff', own = Array.isArray(c) ? c[1] : null, hex = Array.isArray(c) ? c[0] : c; if (hex === 'none') continue; let P = p.P; if (o.map) { P = new Float32Array(p.P.length); for (let i = 0; i < P.length; i += 3) { const r = o.map(p.P[i], p.P[i + 1], p.P[i + 2]); P[i] = r[0]; P[i + 1] = r[1]; P[i + 2] = r[2]; } }
    const st = this.C.length; this.raw(P, p.N, p.I, hex, Object.assign({ shade: 0, vary: 0 }, o, { map: undefined }, p.U ? { uv: p.U } : null, own)); if (use) for (let i = 0; i < p.S.length; i++) { const s = 1 - (1 - p.S[i]) * use; this.C[st + i * 3] *= s; this.C[st + i * 3 + 1] *= s; this.C[st + i * 3 + 2] *= s; }
  } return this;
};
V.sculptGeo = (name, cols, o) => { const key = name + '|' + JSON.stringify([cols, o]); let g = _md.geo.get(key); if (!g) { const k = new Kit(name); k.sculpt(name, cols, o); _md.geo.set(key, g = k.build()); } return g; };
