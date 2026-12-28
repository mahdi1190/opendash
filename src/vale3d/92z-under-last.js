/* ============================================================
   THE LAST WORD BELOW GROUND: whoever is up in the street right over your head (people, whoever sits before the theatre) is not to be seen
   hanging in the dark. Runs after everything else has had its turn; what it hid is given back when you come up.
   ============================================================ */
{
const UND = V.under, HID = new Set(), keep = [];
/** Is this place in a room or passage that is shown? */
const inside = (x, y, z) => { const q = gardenRoomsAt(x, z), s = q && q.s; if (!s || q.d < -.6) return false; if (s.p) return Math.abs(y - (q.h == null ? s.ya : q.h)) < 2.2; return UND.seen && UND.seen.has(s) && Math.abs(y - (q.h == null ? s.y : q.h)) < 2.6; };
V.parts.push({ name: 'under-last', frame() {
  if (!(V.playing && gardenLayer() === 1 && UND.here)) { if (HID.size) { for (const n of HID) n.visible = true; HID.clear(); } return; }
  const me = V.stage.actors; keep.length = 0; if (typeof _gll !== 'undefined' && _gll.actors) for (const A of _gll.actors.values()) if (!A.away && Number.isFinite(A.x)) keep.push([A.x, A.y * ZS]);
  const px = _gw.px, pz = _gw.py * ZS; for (const n of me.children) { if (!n.visible) continue; const p = n.position; if (Math.hypot(p.x - px, p.z - pz) < 2.5 || keep.some(k => Math.hypot(p.x - k[0], p.z - k[1]) < 1.2) || inside(p.x, p.y, p.z)) continue; n.visible = false; HID.add(n); }
  for (const n of V.stage.things.children) { if (!n.visible || n === UND.root) continue; if (n.isCell) continue; const p = n.position; if (!p.x && !p.z || inside(p.x, p.y, p.z)) continue; n.visible = false; HID.add(n); }   // (trams, cabins, whatever travels up there)
} });
}
