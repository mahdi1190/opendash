/* ============================================================
   A NUMBER IS SENT ONCE. Every surface of the garden reads the same forty numbers and more (the hour, the snow, the wind, the lamps, the sun's colour), and three.js holds each of them against what
   the card has, for each of the hundred programs of a picture: thousands of questions with the same answer. A program keeps its numbers from picture to picture; so here each shared number is looked
   at once for a camera, and a program is told only of those that have changed since it was last told.
   Nothing here may change a pixel. V.thrift = false: three.js asks everything itself (to compare the two).
   ============================================================ */
{
V.thrift = true;
const LIVE = new Set(['uEye', 'uSee', 'uSeeT', 'uSeePV', 'uGo']);   // changed in the middle of a picture, or each thing's own
const LIGHT = new Set(['ambientLightColor', 'lightProbe', 'directionalLights', 'directionalLightShadows', 'directionalShadowMatrix', 'pointLights', 'pointLightShadows', 'spotLights', 'spotLightShadows', 'spotLightMatrix', 'hemisphereLights', 'rectAreaLights']);   // three.js hands every material the same lists of these
const refs = new WeakMap(), met = new WeakMap(), LIST = [], tmp = []; let clock = 0, no = 0, mat0 = null, cam0 = null, due = true;
/** Every number in v, one after another; false where there is more than numbers in it. */
function flat(v, a) {
  if (typeof v === 'number') a.push(v); else if (typeof v === 'boolean') a.push(+v); else if (v === null || v === undefined || typeof v !== 'object' || v.isTexture === true) return false;
  else if (v.isColor === true) a.push(v.r, v.g, v.b); else if (v.isVector3 === true) a.push(v.x, v.y, v.z); else if (v.isVector4 === true) a.push(v.x, v.y, v.z, v.w); else if (v.isVector2 === true) a.push(v.x, v.y);
  else if (v.isMatrix4 === true || v.isMatrix3 === true) { const e = v.elements; for (let i = 0; i < e.length; i++) a.push(e[i]); }
  else if (Array.isArray(v) || ArrayBuffer.isView(v)) { for (let i = 0; i < v.length; i++) if (!flat(v[i], a)) return false; }
  else if (Object.getPrototypeOf(v) === Object.prototype) { for (const k in v) if (!flat(v[k], a)) return false; } else return false;
  return true;
}
/** Has it changed since the last look? Then it gets a new mark. */
function see(q) { const v = q.light ? q.k : q.k.value, s = q.s; if (typeof v === 'number') { if (s.length !== 1 || s[0] !== v) { s.length = 1; s[0] = v; q.mark = ++clock; } return; } tmp.length = 0; if (!flat(v, tmp)) { q.mark = ++clock; return; } let same = s.length === tmp.length; for (let i = 0; same && i < tmp.length; i++) if (s[i] !== tmp[i]) same = false; if (!same) { q.s = tmp.slice(); q.mark = ++clock; } }
function look() { no++; due = false; let n = 0; for (let i = 0; i < LIST.length; i++) { const q = LIST[i]; if (no - q.used > 400) { q.on = false; continue; } see(q); LIST[n++] = q; } LIST.length = n; }
/** The one mark for a number many read, or null: it is a thing's own. (one that somebody else was seen with before is shared too) */
function refOf(id, h, mp) {
  if (LIVE.has(id)) return null; const light = LIGHT.has(id), k = light ? h.value : h; if (!k || typeof k !== 'object') return null; let q = refs.get(k); if (q) return q;
  if (!light && U[id] !== h) { const w = met.get(h); if (!w) { met.set(h, mp); return null; } if (w === mp) return null; } tmp.length = 0; if (!flat(light ? k : h.value, tmp)) return null; q = { k, light, s: [], mark: 0, used: 0, on: false }; refs.set(k, q); return q;
}
/** What a surface sends, laid out anew: its own numbers and pictures, then the shared ones that are due, then a last one that says it was sent. */
function lay(mp) {
  const V9 = mp.uniforms, N = [], own = [], sh = []; for (const u of mp.uniformsList) { if (u.id === '_told') continue; const h = V9[u.id], q = h ? refOf(u.id, h, mp) : null; if (q) sh.push({ u, h, q, v: q.light ? h.value : null }); else { own.push(u); u._own = true; } }
  N.of = V9; N.own = own; N.sh = sh; N.due = []; N.end = { id: '_told', setValue(_g, _v, t) { if (V.laneTex) V.laneTex(t); const D = N.due; for (let i = 0; i < D.length; i++) { const e = D[i]; if (!e.q.light || e.h.needsUpdate !== false) e.u._mark = e.q.mark; } D.length = 0; } }; V9._told = { value: 0 }; return mp.uniformsList = N;
}
function ready(m) {
  if (m.isShaderMaterial === true) return; const mp = S.r.properties.get(m); let N = mp.uniformsList; if (!N) return; if (N.of !== mp.uniforms) { if (!mp.uniforms) return; N = lay(mp); } if (due) look();
  const own = N.own, sh = N.sh, D = N.due; let n = own.length; if (N.n !== n) { for (let i = 0; i < n; i++) N[i] = own[i]; N.n = n; } D.length = 0;
  for (let i = 0; i < sh.length; i++) { const e = sh[i], q = e.q, u = e.u; if (q.light && e.h.value !== e.v) { mp.uniformsList = own.concat(sh.map(z => z.u)); return; } if (!q.on) { q.on = true; q.used = no; LIST.push(q); see(q); } q.used = no; if (u._mark !== q.mark || u._own === true || !V.thrift) { N[n++] = u; D.push(e); } }
  N[n++] = N.end; N.length = n;
}
V.thriftFor = (cam, m) => { if (cam !== cam0) { cam0 = cam; due = true; mat0 = null; } if (m !== mat0) { mat0 = m; ready(m); } };
V.parts.push({ name: 'thrift', build(S) { const r = S.r, draw = r.renderBufferDirect; r.renderBufferDirect = function (cam, sc, g, m, o, part) { if (S.r !== r) return; /* (this picture has been let go) */ V.thriftFor(cam, m); draw.call(r, cam, sc, g, m, o, part); }; } });
{ const now = V.stillNow; V.stillNow = () => { cam0 = null; now(); }; }
}
