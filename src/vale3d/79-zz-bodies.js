/* ============================================================
   WHO STANDS WHERE: everybody who is drawn with a body (townspeople, patrols, sellers, players at the fair, people of a scene, drivers, friends), by the place they are drawn at, whoever put them there.
     V.bodiesNear(x, z, h, r, f)    f(bx, bz) for each of them within r of (x, z) whose feet are near height h; never you yourself
   Your feet go round them (gardenPhysWalk, src/app/94-garden-phys-2world.js). Nobody keeps a list for it: being drawn is enough.
   ============================================================ */
{
const HERE = new Set(), set0 = Actor.prototype.set;
Actor.prototype.set = function (s) { this.bodyT = V.t; HERE.add(this); return set0.call(this, s); };
V.bodiesNear = (x, z, h, r, f) => {
  for (const a of HERE) { if (V.t - a.bodyT > .4 || V.t < a.bodyT) { if (V.t - a.bodyT > 3 || V.t < a.bodyT) HERE.delete(a); continue; } if (a === LV.me || a.rdM || !a.root.visible || !a.root.parent) continue; const m = a.root.matrixWorld.elements, dx = m[12] - x, dz = m[14] - z; if (dx * dx + dz * dz > r * r || Math.abs(m[13] - h) > .7) continue; f(m[12], m[14]); }
};
V.leave(() => HERE.clear());
}
