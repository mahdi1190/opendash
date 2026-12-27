/* ============================================================
   A BIG MODEL A LITTLE AT A TIME. A mill or a whole stall is thousands of pieces and took one long breath (up to 150 ms). Now it takes as many short ones as it needs:
   the builder runs until its time is up and is stopped between two pieces; next frame it runs again from the start, and what is made already is only counted, not made again
   (the same dice, the same doors). Nobody who writes a model has to know. runQueue (70-world.js) uses it for the first model of whatever it builds.
     V.sliceTest(ids?)   every model made whole and made in slices, compared corner by corner: the ids that differ. Those belong in WHOLE below.
   ============================================================ */
{
const PAUSE = V.PAUSE = { pause: 1 }, NOT = new Set(['constructor', 'group', 'part', 'crook', '_mat', 'build', 'skin']), WHOLE = V.sliceWhole = new Set([]), HOLD = new Set(['sl', 'm', 'R', 'stack']);
/* What one piece did to the kit: how much it laid at the end of the long lists (they go into one running log, so starting again only copies the log once), and whatever else it left changed.
   A builder that looks into the long lists itself, between two pieces, would see the log too early: the first time one does, it is begun again in the plain way (RAW), where every piece lays its own part again. */
const BIG = ['P', 'N', 'C', 'G', 'I', 'S4'], isBig = new Set(BIG), RAW = V.sliceRaw = new Set(), AGAIN = { again: 1 };
const mark = (k) => { const o = {}; for (const n of Object.keys(k)) if (!HOLD.has(n)) { const v = k[n]; o[n] = Array.isArray(v) ? v.length : v; } return o; };
function did(k, was, log) { const tails = [], set = [], big = []; for (const n of Object.keys(k)) { if (HOLD.has(n)) continue; const v = k[n]; if (Array.isArray(v)) { const l = typeof was[n] === 'number' ? was[n] : 0; if (log && isBig.has(n)) { if (v.length > l) { const t = log[n] || (log[n] = []); for (let i = l; i < v.length; i++) t.push(v[i]); big.push([n, v.length]); } } else if (v.length > l || !(n in was) || was[n] == null) tails.push([n, v.slice(l)]); } else if (was[n] !== v) set.push([n, v]); } return [tails, set, big]; }
function again(k, r, len) { for (const [n, t] of r.d[0]) { const a = k[n] || (k[n] = []); for (let i = 0; i < t.length; i++) a.push(t[i]); } for (const [n, v] of r.d[1]) k[n] = v; for (const [n, l] of r.d[2]) len[n] = l; }
/* The long lists while pieces are only being counted: they have a length and nothing else. */
function lists(k, L) {
  const own = L.own = {}, len = L.len = {}, sham = {}; for (const n of BIG) {
    if (!Array.isArray(k[n]) && !L.log[n]) continue; L.log[n] = L.log[n] || []; own[n] = null; len[n] = Array.isArray(k[n]) ? 0 : null; const real = () => own[n] || (len[n] === null ? undefined : own[n] = L.log[n].slice(0, len[n])), counting = () => { const s = k.sl; return !!s && !s.deep && s.i < L.recs.length; }, touch = () => { if (counting()) { RAW.add(L.kind); throw AGAIN; } return real(); };
    sham[n] = new Proxy([], { get(t, p) { if (p === 'length') return counting() ? len[n] : real().length; const a = touch(), v = a[p]; return typeof v === 'function' ? v.bind(a) : v; }, set(t, p, v) { touch()[p] = v; return true; } });
    Object.defineProperty(k, n, { configurable: true, enumerable: true, get: () => counting() && len[n] !== null ? sham[n] : real(), set(v) { own[n] = v; } });
  }
}
const plain = (k) => { for (const n of BIG) { const d = Object.getOwnPropertyDescriptor(k, n); if (d && d.get) { const v = k[n]; Object.defineProperty(k, n, { configurable: true, enumerable: true, writable: true, value: v }); } } };
const late = (s, L) => s.ran && (L.every ? s.ran >= L.every : performance.now() > Math.max(L.until, s.from + 1.5));   // (every go gets something done, however long the counting took)
let W = null; const teach = () => { W = Object.create(Kit.prototype); for (const n of Object.getOwnPropertyNames(Kit.prototype)) { if (NOT.has(n) || typeof Kit.prototype[n] !== 'function') continue; W[n] = function (...a) {
  const f = Kit.prototype[n], s = this.sl; if (!s || s.deep) return f.apply(this, a); for (const q of a) if (typeof q === 'function') return f.apply(this, a);
  const L = s.L, r = L.recs[s.i]; if (r) { s.i++; for (let q = r.r; q > 0; q--) s.dice(); s.thrown += r.r; again(this, r, L.len); return r.back; }
  if (late(s, L)) throw PAUSE; if (!s.ran++) s.from = performance.now(); const t0 = s.thrown, was = mark(this); s.deep = 1; let back; try { back = f.apply(this, a); } finally { s.deep = 0; } L.recs.push({ r: s.thrown - t0, back, d: did(this, was, L.log) }); s.i++; return back;
}; } };
/** Something done to what was laid from corner number `from` on (bent, weathered): one piece of its own among the others, done once however often the builder starts again. It may change the long lists, never shorten them; with `from` only places, faces and colours, from there on. */
V.asOne = (k, fn, from) => {
  const s = k.sl; if (!s || s.deep) { fn(); return; } const L = s.L, r = L.recs[s.i]; if (r) { s.i++; for (let q = r.r; q > 0; q--) s.dice(); s.thrown += r.r; for (const [n, v] of r.all) k[n] = Array.isArray(v) ? v.slice() : v; if (L.len) for (const n in r.len) L.len[n] = r.len[n]; return; }
  if (late(s, L)) throw PAUSE; if (!s.ran++) s.from = performance.now(); const t0 = s.thrown; s.deep = 1; try { fn(); } finally { s.deep = 0; }
  const rec = { r: s.thrown - t0, all: [], len: {} }; s.deep = 1; for (const n of Object.keys(k)) { if (HOLD.has(n)) continue; const v = k[n]; if (L.log && isBig.has(n)) { if (!v) continue; const t = L.log[n] || (L.log[n] = []), a = from == null ? 0 : n === 'P' || n === 'N' || n === 'C' ? from * 3 : t.length; for (let i = a; i < v.length; i++) t[i] = v[i]; rec.len[n] = v.length; } else rec.all.push([n, Array.isArray(v) ? v.slice() : v]); } s.deep = 0; L.recs.push(rec); s.i++;
};
/** One go at the model: the finished kit, or it throws PAUSE. L: what is kept between the goes { until, every }. */
V.sliceMake = (L, id, o) => {
  if (L.fin) { const k = L.fin; L.fin = null; L.id = null; return k; } if (!W) teach();
  const seed = id + (o && o.seed || ''); if (!L.k || L.id !== seed) { L.k = new Kit(seed); Object.setPrototypeOf(L.k, W); L.id = seed; L.kind = id; L.recs = []; L.base = mark(L.k); L.log = RAW.has(id) ? null : {}; }
  const k = L.k, dice = rng(seed || 'kit'), s = { L, i: 0, deep: 0, ran: 0, thrown: 0, dice, from: 0 }; delete k.sl; for (const n of BIG) { const d = Object.getOwnPropertyDescriptor(k, n); if (d && d.get) Object.defineProperty(k, n, { configurable: true, enumerable: true, writable: true, value: [] }); } for (const n of Object.keys(k)) if (!HOLD.has(n)) { if (n in L.base) k[n] = typeof L.base[n] === 'number' && Array.isArray(k[n]) ? [] : L.base[n]; else delete k[n]; }
  if (L.log) lists(k, L); else L.len = {}; k.m.identity(); k.stack = []; k.sl = s; k.R = () => { s.thrown++; return dice(); };
  const go = (q) => (MODELS[id] || MODELS.crate)(q, Object.assign({ w: 1, d: .8, id }, o));
  try { go(k); } catch (e) { if (e === AGAIN) { L.k = L.recs = L.log = null; throw PAUSE; } if (e === PAUSE && Object.keys(k).some(n => n !== 'R' && !isBig.has(n) && typeof k[n] === 'function')) { WHOLE.add(id); L.k = L.recs = L.log = null; const w = new Kit(seed); go(w); return w; } throw e; }   // (one that paints its pieces in its own way is small: made whole)
  delete k.sl; plain(k); Object.setPrototypeOf(k, Kit.prototype); L.k = L.recs = L.log = L.own = null;
  if (s.ran && !L.every && performance.now() > L.until) { L.fin = k; throw PAUSE; } return k;
};
const sum = (a) => { let h = a.length; for (let i = 0; i < a.length; i++) h = Math.imul(h ^ Math.round((a[i] || 0) * 1e4), 16777619) + i | 0; return h; };
const print = (k) => [k.P, k.N, k.C, k.G, k.I, k.S4 || [], k.pc || [], k.pi || []].map(sum).join() + '|' + JSON.stringify([k.crowns, k.smoke, (k.cuts || []).map(q => [q.name, q.p0, q.p1, q.v0, q.v1, q.w, q.h, sum(q.old || [])])]);
V.sliceTest = (ids, every) => { const bad = []; let n = 0; for (const id of ids || V.modelIds()) { try { const o = { seed: 'q' + n, id }, a = V.make(id, o, 1), L = { every: every || 60, until: 0 }; let b = null, g = 0; while (!b && g++ < 4000) { try { b = V.slicing9(L, id, o); } catch (e) { if (e !== PAUSE) throw e; } } n++; if (!b || print(a) !== print(b)) bad.push(id + ' ' + g); } catch (e) { bad.push(id + ' ! ' + String(e.message || e).slice(0, 80)); } } return [n, bad]; };
}
