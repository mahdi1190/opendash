/* ============================================================
   A BIG MODEL A LITTLE AT A TIME. A mill or a whole stall is thousands of pieces and took one long breath (up to 150 ms). Now it takes as many short ones as it needs:
   the builder runs until its time is up and is stopped between two pieces; next frame it runs again from the start, and what is made already is only counted, not made again
   (the same dice, the same doors). Nobody who writes a model has to know. runQueue (70-world.js) uses it for the first model of whatever it builds.
     V.sliceTest(ids?)   every model made whole and made in slices, compared corner by corner: the ids that differ. Those belong in WHOLE below.
   ============================================================ */
{
const PAUSE = V.PAUSE = { pause: 1 }, NOT = new Set(['constructor', 'few', 'group', 'part', 'crook', '_mat', 'build', 'skin']), WHOLE = V.sliceWhole = new Set([]), HOLD = new Set(['sl', 'm', 'R', 'stack', 'hands']);
/* What one piece did to the kit: how long it made the long lists (they stay as they are between the goes, so starting again lays nothing twice), and whatever else it left changed.
   A builder that looks into the long lists itself, between two pieces, would find them too full the next time round: such a one is begun again in the plain way (RAW), where every piece lays its own part again. */
const BIG = ['P', 'N', 'C', 'G', 'I', 'S4'], isBig = new Set(BIG), RAW = V.sliceRaw = new Map(), AGAIN = { again: 1 };
const mark = (k) => { const o = {}; for (const n of Object.keys(k)) if (!HOLD.has(n)) { const v = k[n]; o[n] = Array.isArray(v) ? v.length : v; } return o; };
function did(k, was, log) { const tails = [], set = [], big = []; for (const n of Object.keys(k)) { if (HOLD.has(n)) continue; const v = k[n]; if (Array.isArray(v)) { const l = typeof was[n] === 'number' ? was[n] : 0; if (log && isBig.has(n)) { if (!log[n]) log[n] = v; if (v.length > l) big.push([n, v.length]); } else if (v.length > l || !(n in was) || was[n] == null) tails.push([n, v.slice(l)]); } else if (was[n] !== v) set.push([n, v]); } return [tails, set, big]; }
function again(k, r, len) { for (const [n, t] of r.d[0]) { const a = k[n] || (k[n] = []); for (let i = 0; i < t.length; i++) a.push(t[i]); } for (const [n, v] of r.d[1]) k[n] = v; for (const [n, l] of r.d[2]) len[n] = l; }
/* To the builder's own hand the long lists have a length; whoever wants more of them is noted. */
function lists(k, L) {
  const len = L.len = {}, log = L.log; for (const n of BIG) {
    const had = Array.isArray(k[n]); if (!had && !log[n]) continue; if (!log[n]) log[n] = []; len[n] = had ? 0 : null; const counting = () => k.sl.i < L.recs.length, touch = () => { const s = k.sl; if (!s || s.deep) return; if (!RAW.has(L.kind)) L.raw = V.sliceWhy ? String(new Error().stack).split('\n').slice(3, 6).join(' < ') : n; if (counting()) { RAW.set(L.kind, L.raw); throw AGAIN; } };
    const sham = new Proxy([], { get(t, p) { if (p === 'length') return k.sl && !k.sl.deep && counting() ? len[n] : log[n].length; touch(); const a = log[n], v = a[p]; return typeof v === 'function' ? v.bind(a) : v; }, set(t, p, v) { touch(); log[n][p] = v; return true; } });
    Object.defineProperty(k, n, { configurable: true, enumerable: true, get() { const s = k.sl; if (!s || s.deep) return log[n]; return (counting() ? len[n] === null : !log[n]) ? undefined : sham; }, set(v) { touch(); log[n] = v; } });
  }
}
const plain = (k) => { for (const n of BIG) { const d = Object.getOwnPropertyDescriptor(k, n); if (d && d.get) { const v = k[n]; if (v) Object.defineProperty(k, n, { configurable: true, enumerable: true, writable: true, value: v }); else delete k[n]; } } };
const late = (s, L) => s.ran && (L.every ? s.ran >= L.every : performance.now() > Math.max(L.until, s.from + 1.5));   // (every go gets something done, however long the counting took)
/** One new piece, whatever it is; its record. */
const fresh = (k, s, L, fn, rec) => { if (late(s, L)) throw PAUSE; if (!s.ran++) s.from = performance.now(); const t0 = s.thrown; s.deep = 1; try { rec(fn); } finally { s.deep = 0; } const r = L.recs[L.recs.length - 1]; r.r = s.thrown - t0; s.i++; return r; };
let W = null; const teach = () => { W = Object.create(Kit.prototype); for (const n of Object.getOwnPropertyNames(Kit.prototype)) { if (NOT.has(n) || typeof Kit.prototype[n] !== 'function') continue; W[n] = function (...a) {
  const s = this.sl, f = this.hands && this.hands[n] || Kit.prototype[n]; if (!s || s.deep) return f.apply(this, a); for (const q of a) if (typeof q === 'function') return f.apply(this, a);
  const L = s.L, r = L.recs[s.i]; if (r) { s.i++; for (let q = r.r; q > 0; q--) s.dice(); s.thrown += r.r; again(this, r, L.len); return r.back; }
  return fresh(this, s, L, () => f.apply(this, a), (go) => { const was = mark(this), back = go(); L.recs.push({ r: 0, back, d: did(this, was, L.log) }); }).back;
}; } };
/** Something done to all that is laid (bent, weathered): one piece of its own among the others, done once however often the builder starts again. It may look into the long lists and change what is in them. */
V.asOne = (k, fn) => {
  const s = k.sl; if (!s || s.deep) { fn(); return; } const L = s.L, r = L.recs[s.i]; if (r) { s.i++; for (let q = r.r; q > 0; q--) s.dice(); s.thrown += r.r; for (const [n, v] of r.all) k[n] = Array.isArray(v) ? v.slice() : v; for (const n in r.len) L.len[n] = r.len[n]; return; }
  fresh(k, s, L, fn, (go) => { go(); const rec = { r: 0, all: [], len: {} }; for (const n of Object.keys(k)) { if (HOLD.has(n)) continue; const v = k[n]; if (L.log && isBig.has(n)) { if (v) { L.log[n] = v; rec.len[n] = v.length; } } else rec.all.push([n, Array.isArray(v) ? v.slice() : v]); } L.recs.push(rec); });
};
/** The same for work done corner by corner over everything laid from number a (of k.P) on: fn(from, to), in runs of 1200 corners (3600 numbers), so that ageing a whole mill is not one long breath. */
V.overAll = (k, a, fn) => { const s = k.sl, n = k.P.length; if (!s || s.deep) { fn(a, n); return; } for (let i = a; i < n; i += 3600) V.asOne(k, () => fn(i, Math.min(n, i + 3600))); };
/** A maker with a hand of its own (every piece a shade crooked, every colour weathered): H { raw, box, cyl } stand in for the kit's until V.hands(k, null). They call Kit.prototype's; what they keep from piece to piece must be a plain number on the kit. */
V.hands = (k, H) => { if (k.sl) k.hands = H; else if (H) Object.assign(k, H); else for (const n of ['raw', 'box', 'cyl']) delete k[n]; };
/** One go at the model: the finished kit, or it throws PAUSE. L: what is kept between the goes { until, every }. */
V.sliceMake = (L, id, o) => {
  if (L.fin) { const k = L.fin; L.fin = null; L.id = null; return k; } if (!W) teach();
  const seed = id + (o && o.seed || ''); if (!L.k || L.id !== seed) { L.k = V.toyKit(seed); /* (as V.make's: 20c-story.js) */ Object.setPrototypeOf(L.k, W); L.id = seed; L.kind = id; L.recs = []; L.base = mark(L.k); L.log = RAW.has(id) ? null : {}; }
  L.raw = '';
  const k = L.k, dice = rng(seed || 'kit'), s = { L, i: 0, deep: 0, ran: 0, thrown: 0, dice, from: 0 }; delete k.sl; delete k.hands; for (const n of BIG) { const d = Object.getOwnPropertyDescriptor(k, n); if (d && d.get) Object.defineProperty(k, n, { configurable: true, enumerable: true, writable: true, value: [] }); } for (const n of Object.keys(k)) if (!HOLD.has(n)) { if (n in L.base) k[n] = typeof L.base[n] === 'number' && Array.isArray(k[n]) ? [] : L.base[n]; else delete k[n]; }
  if (L.log) lists(k, L); else L.len = {}; k.m.identity(); k.stack = []; k.sl = s; k.R = () => { s.thrown++; return dice(); };
  const go = (q) => (MODELS[id] || MODELS.crate)(q, Object.assign({ w: 1, d: .8, id }, o));
  try { go(k); } catch (e) { if (e === AGAIN || e === PAUSE && L.raw) { RAW.set(id, L.raw); L.k = L.recs = L.log = null; throw PAUSE; } if (e === PAUSE && Object.keys(k).some(n => n !== 'R' && n !== 'skin' && !isBig.has(n) && typeof k[n] === 'function')) { WHOLE.add(id); L.k = L.recs = L.log = null; const w = V.toyKit(seed); go(w); return w; } throw e; }   // (one that paints its pieces in its own way is small: made whole)
  delete k.sl; delete k.hands; plain(k); Object.setPrototypeOf(k, Kit.prototype); L.k = L.recs = L.log = null;
  if (s.ran && !L.every && performance.now() > L.until) { L.fin = k; throw PAUSE; } return k;
};
const sum = (a) => { let h = a.length; for (let i = 0; i < a.length; i++) h = Math.imul(h ^ Math.round((a[i] || 0) * 1e4), 16777619) + i | 0; return h; };
const print = (k) => [k.P, k.N, k.C, k.G, k.I, k.S4 || [], k.pc || [], k.pi || []].map(sum).join() + '|' + JSON.stringify([k.crowns, k.smoke, (k.cuts || []).map(q => [q.name, q.p0, q.p1, q.v0, q.v1, q.w, q.h, sum(q.old || [])])]);
V.sliceTest = (ids, every) => { const bad = []; let n = 0; for (const id of ids || V.modelIds()) { try { const o = { seed: 'q' + n, id }, a = V.make(id, o, 1), L = { every: every || 60, until: 0 }; let b = null, g = 0; while (!b && g++ < 4000) { try { b = V.slicing9(L, id, o); } catch (e) { if (e !== PAUSE) throw e; } } n++; if (!b || print(a) !== print(b)) bad.push(id + ' ' + g); } catch (e) { bad.push(id + ' ! ' + String(e.message || e).slice(0, 80)); } } return [n, bad]; };
}
