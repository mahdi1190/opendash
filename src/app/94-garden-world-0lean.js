/* ============================================================
   WHAT NEED NOT BE DONE IN EVERY PICTURE under the 3D garden (its half of it: src/vale3d/06-eye.js).
     gardenLean()              the 3D garden while it shows and spares itself, else null: then the painted ones are seen by nobody
     gardenLeft(V, o, dt, i)   somebody some way off and out of the picture: 0 = not in this one, else the seconds since the last time
     gardenRideYet(L, i)       this coach was so far from you a moment ago that it cannot be here yet; gardenRideGap(R, k, i, gap) notes how far
   ============================================================ */
function gardenLean() { const V = window.Vale3D; return V && V.lean && V.inEye && V.stage && V.stage.r && window.GardenVale3D && GardenVale3D.on && GardenVale3D.on() ? V : null; }
function gardenLeft(V, o, dt, i) {
  const owe = (o.owe9 || 0) + dt; if ((V.frame + i) % 5 && Math.abs(o.x - _gw.px) + Math.abs(o.y - _gw.py) > 14 && !V.inEye(o.x, V.U.uFocus.value.y, o.y * .8, 6)) { o.owe9 = owe; return 0; }
  o.owe9 = 0; return Math.min(.25, owe) || 1e-4;
}
const gardenRideYet = (L, i) => !!L && L[i] > _ride.ct && L[i] < _ride.ct + 1;
function gardenRideGap(R, k, i, gap) { (R[k] || (R[k] = []))[i] = gap > 4 && gardenLean() ? _ride.ct + Math.min(.7, gap / 40) : 0; }
/** You were put somewhere else at one stroke: every coach is asked again. */
function gardenRideLeapt(x, z) { if (Math.abs(x - _ride.x9) + Math.abs(z - _ride.z9) > 2) for (const R of _ride.rides.values()) R.w8 = R.w9 = null; _ride.x9 = x; _ride.z9 = z; }
