/* ============================================================
   WHOSE WALK IS LAID OVER THE STRIDE. Three of the cast (48-cast.js) sway in a way of their own, added when the feet have already been set down: the feet were dragged along with it.
   While a foot is planted (40-people.js _plant) their hips and legs are put back as the stride had them; the sway of the chest, the head, the arms and the tail stays. Their roll is in MANNER (40b-gait.js).
   ============================================================ */
for (const id of ['cushat', 'morwenna', 'marigold']) { const F = V.FOLK[id], steps = F && F.steps; if (!steps) continue;
  F.steps = function* (a, K) {
    const J = a.J, NM = ['hip', 'legL', 'legR', 'shinL', 'shinR', 'footL', 'footR'], Q = NM.map(() => new THREE.Quaternion()), P = new THREE.Vector3(), f = a.frame;
    a.frame = function (dt, t) { f.call(this, dt, t); if (this._still) return; P.copy(J.hip.position); for (let i = 0; i < NM.length; i++) Q[i].copy(J[NM[i]].quaternion); };
    yield* steps(a, K); V.carve.alive(a, (q) => { const G = q._g; if (!G || !G.on || !(G.w > .02)) return; J.hip.position.copy(P); for (let i = 0; i < NM.length; i++) V.setQ(J[NM[i]].quaternion, Q[i]); });
  }; }
