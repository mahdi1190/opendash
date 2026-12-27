/* ============================================================
   A BIG MODEL A LITTLE AT A TIME. A mill or a whole stall is thousands of pieces and took one long breath (up to 150 ms). Now it takes as many short ones as it needs:
   the builder runs until its time is up and is stopped between two pieces; next frame it runs again from the start, and what is made already is only counted, not made again
   (the same dice, the same doors). Nobody who writes a model has to know. runQueue (70-world.js) uses it for the first model of whatever it builds.
     V.sliceTest(ids?)   every model made whole and made in slices, compared corner by corner: the ids that differ. Those belong in WHOLE below.
   ============================================================ */
{
const PAUSE = V.PAUSE = { pause: 1 }, NOT = new Set(['constructor', 'group', 'part', 'crook', '_mat', 'build', 'skin']), WHOLE = V.sliceWhole = new Set([]), HOLD = new Set(['sl', 'm', 'R', 'stack']);
/* what one piece did to the kit: what it laid at the end of its lists, and whatever else it left changed */
const mark = (k) => { const o = {}; for (const n of Object.keys(k)) if (!HOLD.has(n)) { const v = k[n]; o[n] = Array.isArray(v) ? v.length : v; } return o; };
function did(k, was) { const tails = [], set = []; for (const n of Object.keys(k)) { if (HOLD.has(n)) continue; const v = k[n]; if (Array.isArray(v)) { const l = typeof was[n] === 'number' ? was[n] : 0; if (v.length > l || !(n in was) || was[n] == null) tails.push([n, v.slice(l)]); } else if (was[n] !== v) set.push([n, v]); } return [tails, set]; }
function again(k, r) { for (const [n, t] of r.d[0]) { const a = k[n] || (k[n] = []); for (let i = 0; i < t.length; i++) a.push(t[i]); } for (const [n, v] of r.d[1]) k[n] = v; }
let W = null; const teach = () => { W = Object.create(Kit.prototype); for (const n of Object.getOwnPropertyNames(Kit.prototype)) { if (NOT.has(n) || typeof Kit.prototype[n] !== 'function') continue; W[n] = function (...a) {
  const f = Kit.prototype[n], s = this.sl; if (!s || s.deep) return f.apply(this, a); for (const q of a) if (typeof q === 'function') return f.apply(this, a);
  const L = s.L, r = L.recs[s.i]; if (r) { s.i++; for (let q = r.r; q > 0; q--) s.dice(); s.thrown += r.r; again(this, r); return r.back; }
  if (s.ran && (L.every ? s.ran >= L.every : performance.now() > L.until)) throw PAUSE; s.ran++; const t0 = s.thrown, was = mark(this); s.deep = 1; let back; try { back = f.apply(this, a); } finally { s.deep = 0; } L.recs[s.i++] = { r: s.thrown - t0, back, d: did(this, was) }; return back;
}; } };
/** Something done to the whole model at once (bent, weathered): one piece of its own among the others. What it left is kept entire, so it is done once however often the builder starts again. */
V.asOne = (k, fn) => {
  const s = k.sl; if (!s || s.deep) { fn(); return; } const L = s.L, r = L.recs[s.i]; if (r) { s.i++; for (let q = r.r; q > 0; q--) s.dice(); s.thrown += r.r; for (const [n, v] of r.all) k[n] = Array.isArray(v) ? v.slice() : v; return; }
  if (s.ran && (L.every ? s.ran >= L.every : performance.now() > L.until)) throw PAUSE; s.ran++; const t0 = s.thrown; s.deep = 1; try { fn(); } finally { s.deep = 0; } L.recs[s.i++] = { r: s.thrown - t0, all: Object.keys(k).filter(n => !HOLD.has(n)).map(n => [n, Array.isArray(k[n]) ? k[n].slice() : k[n]]) };
};
/** One go at the model: the finished kit, or it throws PAUSE. L: what is kept between the goes { until, every }. */
V.sliceMake = (L, id, o) => {
  if (L.fin) { const k = L.fin; L.fin = null; L.id = null; return k; } if (!W) teach();
  const seed = id + (o && o.seed || ''); if (!L.k || L.id !== seed) { L.k = new Kit(seed); Object.setPrototypeOf(L.k, W); L.id = seed; L.recs = []; L.base = mark(L.k); }
  const k = L.k, dice = rng(seed || 'kit'), s = { L, i: 0, deep: 0, ran: 0, thrown: 0, dice }; for (const n of Object.keys(k)) if (!HOLD.has(n)) { if (n in L.base) k[n] = Array.isArray(k[n]) ? [] : L.base[n]; else delete k[n]; }
  k.m.identity(); k.stack = []; k.sl = s; k.R = () => { s.thrown++; return dice(); };
  const go = (q) => (MODELS[id] || MODELS.crate)(q, Object.assign({ w: 1, d: .8, id }, o));
  try { go(k); } catch (e) { if (e === PAUSE && Object.keys(k).some(n => n !== 'R' && typeof k[n] === 'function')) { WHOLE.add(id); L.k = L.recs = null; const w = new Kit(seed); go(w); return w; } throw e; }   // (one that paints its pieces in its own way is small: made whole)
  Object.setPrototypeOf(k, Kit.prototype); delete k.sl; L.k = L.recs = null;
  if (s.ran && !L.every && performance.now() > L.until) { L.fin = k; throw PAUSE; } return k;
};
const sum = (a) => { let h = a.length; for (let i = 0; i < a.length; i++) h = Math.imul(h ^ Math.round((a[i] || 0) * 1e4), 16777619) + i | 0; return h; };
const print = (k) => [k.P, k.N, k.C, k.G, k.I, k.S4 || [], k.pc || [], k.pi || []].map(sum).join() + '|' + JSON.stringify([k.crowns, k.smoke, (k.cuts || []).map(q => [q.name, q.p0, q.p1, q.v0, q.v1, q.w, q.h, sum(q.old || [])])]);
V.sliceTest = (ids, every) => { const bad = []; let n = 0; for (const id of ids || V.modelIds()) { try { const o = { seed: 'q' + n, id }, a = V.make(id, o, 1), L = { every: every || 60, until: 0 }; let b = null, g = 0; while (!b && g++ < 4000) { try { b = V.slicing9(L, id, o); } catch (e) { if (e !== PAUSE) throw e; } } n++; if (!b || print(a) !== print(b)) bad.push(id + ' ' + g); } catch (e) { bad.push(id + ' ! ' + String(e.message || e).slice(0, 80)); } } return [n, bad]; };
}
