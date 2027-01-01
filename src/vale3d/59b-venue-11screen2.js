/* ============================================================
   SCREEN ONE, FOR TWO: the piece of popcorn that flies from one seat to the other (filmCorn, 94-garden-x-venue-g-screen2.js). Everybody in the room sees it
   who sits in the game; what is caught is gone, what is not falls on the floor and lies there a moment.
   ============================================================ */
Promise.resolve().then(() => {
  const SP = V.SPECIAL['venue-screenone'], frame0 = SP && SP.frame; if (!frame0 || SP.corn) return; SP.corn = true; let bit = null, fell = 0;
  const at = (i) => { const s = FLM_SEATS[i]; return s ? [s.x + .1, s.y + .93, s.z] : null; };
  SP.frame = function (room, st, dt, t) {
    frame0.call(this, room, st, dt, t); const q = typeof filmCorn === 'function' ? filmCorn() : null, a = q && at(q.from), b = q && at(q.to); if (!a || !b || q.hit && q.k > 1) { if (bit) bit.visible = false; return; }
    if (!bit || bit.parent !== room) { const k = new Kit('flycorn'); k.lump(.035, '#fbf0c8', { det: 1, lump: .5 }); k.lump(.024, '#f0d890', { x: .02, y: .015, det: 1, lump: .5 }); bit = V.mesh(k, mats.actor); bit.castShadow = false; room.add(bit); } bit.visible = true; const k = Math.min(1, q.k), over = Math.max(0, q.k - 1) * 1.5; fell = Math.min(.9, over * over * 4.5);
    bit.position.set(lerp(a[0], b[0], k) + over * .1, lerp(a[1], b[1], k) + Math.sin(k * Math.PI) * .42 - fell, lerp(a[2], b[2], k)); bit.rotation.set(t * 7, t * 5, 0);
  };
});
