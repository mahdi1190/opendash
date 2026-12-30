/* ============================================================
   WALKERS STEP ROUND EACH OTHER. Where everybody is comes from the clock, so that every page says the same, and two whose ways cross would go right through one
   another. Only in the picture, just before it is made, whoever walks takes a small step to the side round whoever else is there (and round you), softly, and is put
   back after it: nothing that asks where they are is told anything else. Who stands, sits or rides is never moved here (45c-apart.js sees to those who stand).
   ============================================================ */
{
const HERE = new Set(), MOVED = [], ROOM = .52, LONG = 1.25, FAR = 26, set0 = V.Actor.prototype.set, draw0 = V.draw; let turn = 0;
V.Actor.prototype.set = function (s) { this.asideT = V.t; if (this.asideN == null) this.asideN = ++turn; HERE.add(this); return set0.call(this, s); };
const open = (x, z) => typeof _ctyFoot !== 'function' || _ctyFoot(x, z / ZS), L = [];
function aside(dt) {
  L.length = 0; const f = U.uFocus.value; for (const a of HERE) { if (V.t - a.asideT > .5 || V.t < a.asideT || !a.root.parent) { HERE.delete(a); a.asideX = a.asideZ = 0; continue; } const p = a.root.position; if (a.root.visible && !a.rdM && (a.root.parent === S.actors || a.root.parent === S.scene) && Math.abs(p.x - f.x) < FAR && Math.abs(p.z - f.z) < FAR) L.push(a); }
  const me = V.live.me; for (const a of L) {
    const p = a.root.position, s = a.s; let tx = 0, tz = 0; if (a !== me && s.speed > .3 && s.speed < 3.6 && !a._drive) {
      const h = a.yaw == null ? s.yaw : a.yaw, fx = Math.sin(h), fz = Math.cos(h), rx = -fz, rz = fx; let k = 0; for (const b of L) if (b !== a) {
        const q = b.root.position, dx = q.x - p.x, dz = q.z - p.z, on = Math.abs(dx * fx + dz * fz); if (on > LONG || Math.abs(q.y - p.y) > .7) continue; const side = dx * rx + dz * rz, w = Math.abs(side); if (w >= ROOM) continue;
        const go = b !== me && b.s.speed > .3, yb = b.yaw == null ? b.s.yaw : b.yaw, meet = go && Math.cos(yb - h) < 0, way = w > .06 ? -Math.sign(side) : meet || !go ? 1 : a.asideN < b.asideN ? 1 : -1; k += way * (ROOM - w) * (go ? .5 : 1) * (1 - sstep(.45, LONG, on)); }
      k = clamp(k, -ROOM, ROOM); if (k) { if (!open(p.x + rx * k, p.z + rz * k)) k = open(p.x - rx * k, p.z - rz * k) ? -k : 0; tx = rx * k; tz = rz * k; }
    }
    const e = 1 - Math.exp(-dt * 5); a.asideX = (a.asideX || 0) + (tx - (a.asideX || 0)) * e; a.asideZ = (a.asideZ || 0) + (tz - (a.asideZ || 0)) * e; if (Math.abs(a.asideX) + Math.abs(a.asideZ) < .004) continue;
    MOVED.push(a, p.x, p.z); p.x += a.asideX; p.z += a.asideZ; a.root.updateMatrixWorld(true);
  }
}
const back = () => { for (let i = 0; i < MOVED.length; i += 3) { const p = MOVED[i].root.position; p.x = MOVED[i + 1]; p.z = MOVED[i + 2]; } MOVED.length = 0; };
V.draw = function () { if (V.hold || V.underground || V.inside && V.inside.on || V.cine && V.cine !== VB.cine) return draw0.apply(this, arguments); aside(Math.min(.1, V.dt || .016)); try { return draw0.apply(this, arguments); } finally { back(); } };
}
