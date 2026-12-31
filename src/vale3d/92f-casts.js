/* ============================================================
   THE SUN'S MAP IN TWO LAYERS. Nearly everything that throws a shadow stands still: walls, stalls, bridges. It used to be drawn into the sun's map again and again, every other picture. Now what stands
   still is drawn into a map of its own, once, and that one is copied into the sun's map, where only what moves (people, beasts, leaves in the wind) is drawn on top.
   The still map is made anew when the sun's square moves on (90-stage.js: by some two units at a time), three times a second at most while things there come, go or change, and now and then in any
   case (snow deepens, trees put on leaves).
     V.sunStale(now)   something that stands still has changed (now: it is being carried, and its shadow with it)
     V.sunStaleAt(x, y, z, r, now)   the same, if a ball of r there is in the sun's square at all
     V.sunWhole        this picture makes the still map anew: nothing is left out of it that is only out of the lens's sight (92b-still.js)
     V.sunKeep = false one map, all of it drawn every time (to compare the two)
   ============================================================ */
{
V.sunKeep = true; V.sunWhole = false; V.sunAll = false; V.casters = V.sunList = null;
const K = V.sunKept = { map: null, turn: 1, frame: -99, t: -9, stale: true, k: new Float64Array(12), on: false, n: 0, whole: 0, made: 0 }, _k = new Float64Array(12), still = [], moving = [];
V.sunStale = (now) => { K.stale = true; if (now) K.now = true; };
V.sunStaleAt = (x, y, z, r, now) => { if (K.stale && !now) return; const c = S.sun.shadow.camera, e = c.matrixWorld.elements, t = S.sun.target.position, w = c.right + r; x -= t.x; y -= t.y; z -= t.z; if (Math.abs(x * e[0] + y * e[1] + z * e[2]) < w && Math.abs(x * e[4] + y * e[5] + z * e[6]) < w) V.sunStale(now); };
/** Where the sun's square lies: another place, another map. */
function place() { const s = S.sun, h = s.shadow, c = h.camera, p = s.position, q = s.target.position; _k[0] = p.x; _k[1] = p.y; _k[2] = p.z; _k[3] = q.x; _k[4] = q.y; _k[5] = q.z; _k[6] = c.left; _k[7] = c.right; _k[8] = c.top; _k[9] = c.bottom; _k[10] = c.far; _k[11] = h.mapSize.x; for (let i = 0; i < 12; i++) if (Math.abs(_k[i] - K.k[i]) > 1e-4) return true; return false; }
{ const now = V.stillNow; V.stillNow = () => {
  const h = S.sun.shadow; K.on = V.sunKeep && V.rest && V.lean && S.things.parent === S.scene && !V.underground && !V.covered && h.map !== null && h.map.texture.format === THREE.RedFormat && h.map.width === h.mapSize.x;
  const f = V.frame - K.frame; V.sunWhole = K.on && S.sunDue === true && (!K.map || place() || K.now || K.stale && f > 15 && V.t - K.t > .3 || f > 160 || V.t < K.t); if (!K.on) K.k[0] = NaN; now();
}; }
/** May it lie in the still map? Whatever turned out to stir after all does not. */
const keeps = (n) => n.isSkinnedMesh !== true && (n._root !== undefined && n._root.isCell === true || n._calm > 120 && n._root !== undefined && n._root._flat !== null || n.isBatchedMesh === true || n.name === 'city' || n.parent !== null && n.parent.name === 'city' || n.userData.field !== undefined) && !(n._stirs > 4) && (n.userData.field !== undefined || !Object.hasOwn(n, 'onBeforeShadow') || n.onBeforeShadow.still === true) && (!n.customDepthMaterial || n.customDepthMaterial.userData.still === true);
const list = (n) => n.geometry.id * 1e6 + Math.min(n.geometry.drawRange.count, 999999) + (n.isInstancedMesh === true ? n.count * .001 + n.instanceMatrix.version * 7e-6 : 0);
const count = (n) => { if (n._root !== undefined && n._root.isCell === true || n.isBatchedMesh === true) return; if (n._calm > 120) K.calm++; else K.town++; };
function note9(n) { const e = n.matrixWorld.elements, k = n._ks || (n._ks = new Float64Array(7)); k[0] = e[0]; k[1] = e[5]; k[2] = e[8]; k[3] = e[12]; k[4] = e[13]; k[5] = e[14]; k[6] = list(n); }
function note(n) { note9(n); n._kept = K.turn; if (n._stirs > 0) n._stirs -= .1; }
/* what belongs to no block (stands at a fair, the kerbs, a moored boat) lies in the still map too once it has not stirred for so many pictures; if it does after all, the still map is made anew at once */
function rests(n) { if (n._root === undefined || n._root.isCell === true || n.isSkinnedMesh === true || n.isInstancedMesh === true) return; if (n._ks === undefined) { note9(n); n._calm = 0; } else if (lies(n) && n._ks[6] === list(n)) n._calm = (n._calm || 0) + 1; else { note9(n); n._calm = 0; } }
const lies = (n) => { const e = n.matrixWorld.elements, k = n._ks; return Math.abs(k[0] - e[0]) + Math.abs(k[1] - e[5]) + Math.abs(k[2] - e[8]) + Math.abs(k[3] - e[12]) + Math.abs(k[4] - e[13]) + Math.abs(k[5] - e[14]) < 2e-4; };
V.parts.push({ name: 'casts', build(S) {
  const r = S.r, sm = r.shadowMap, render = sm.render, clear = r.clear;
  /* (the sun's map is bound: the still one is laid into it whole) */
  const lay = () => { r.clear = clear; const g = r.getContext(), a = r.properties.get(K.map).__webglFramebuffer, b = r.properties.get(S.sun.shadow.map).__webglFramebuffer, w = K.map.width; g.bindFramebuffer(g.READ_FRAMEBUFFER, a); g.blitFramebuffer(0, 0, w, w, 0, 0, w, w, g.DEPTH_BUFFER_BIT, g.NEAREST); g.bindFramebuffer(g.READ_FRAMEBUFFER, b); };
  /* somebody's shadow is thrown by the simpler of their two bodies (the same corners, half the triangles), unless you stand right before them */
  const swap = [], cheap = (n) => { const f = n.geometry.userData.cheap; if (!f || !V.sunKeep) return; const e = n.matrixWorld.elements, c = S.camera.position; if ((e[12] - c.x) ** 2 + (e[13] - c.y) ** 2 + (e[14] - c.z) ** 2 < 64) return; swap.push(n, n.geometry); n.geometry = f; };
  sm.render = function (L, sc, cam) {
    const sun = V.sunList, h = S.sun.shadow; V.sunList = null; if (!K.on || !sun || !sm.needsUpdate || L.length !== 1 || L[0] !== S.sun || h.map === null || !V.sunWhole && !K.map) return render.call(this, L, sc, cam);
    if (V.sunWhole) {
      if (K.map && K.map.width !== h.map.width) { K.map.depthTexture.dispose(); K.map.dispose(); K.map = null; } if (!K.map) { K.map = V.sunMap(h.map.width); K.map.texture.name = 'sun.still'; }
      place(); K.k.set(_k); K.turn++; K.frame = V.frame; K.t = V.t; K.stale = K.now = false; K.whole++; still.length = 0; K.town = K.calm = 0; for (const n of sun) if (keeps(n)) { still.push(n); note(n); count(n); } K.town0 = K.town; K.calm0 = K.calm;
      const map = h.map; V.casters = still; V.sunAll = true; h.map = K.map; try { render.call(this, L, sc, cam); } finally { h.map = map; V.sunAll = false; V.casters = null; sm.needsUpdate = true; } K.n = still.length; still.length = 0;
    }
    moving.length = 0; K.town = K.calm = 0; for (const n of sun) { if (n._kept === K.turn) { if (n.isBatchedMesh === true) continue; const l = lies(n); if (l && n._ks[6] === list(n)) { count(n); continue; } if (n.userData.field === undefined) n._stirs = (n._stirs || 0) + 1; n._kept = 0; K.stale = true; if (n._calm > 0) { n._calm = 0; n._stirs = 0; K.now = true; } } else rests(n); moving.push(n); if (n.isSkinnedMesh === true) cheap(n); }
    if (K.town < K.town0) K.stale = true; if (K.calm < K.calm0) K.now = true;   // (gone or hidden, and its shadow still lies there)
    V.casters = moving; r.clear = lay; try { render.call(this, L, sc, cam); } finally { r.clear = clear; V.casters = null; K.made++; for (let i = 0; i < swap.length; i += 2) swap[i].geometry = swap[i + 1]; swap.length = moving.length = 0; }
  };
} });
V.leave(() => { if (K.map) { K.map.depthTexture.dispose(); K.map.dispose(); K.map = null; } });
}
