/* ============================================================
   THE BOARD "LAND FOR SALE", IN THE WORLD, wherever foSales() (94-garden-found-9start.js) says: two posts, a painted board on both sides, a jar for the money. Gone when the ground is sold.
   ============================================================ */
{
V.street.kind('fo-sale', '1.3 .3 1.7', { bend: .01, solid: 1 }, (k) => {
  k.as('wood', () => { for (const s of [-1, 1]) { k.box(.09, 1.95, .09, s > 0 ? '#74603f' : '#6b583a', { x: s * .56, y: -.25, r: .012 }); k.turn([[0, .1], [.075, 0], [0, 0]], '#5d4c33', { x: s * .56, y: 1.7, seg: 4, ry: Math.PI / 4 }); } k.box(1.3, .05, .16, '#5d4c33', { y: 1.6, r: .01 }); k.box(1.02, .05, .05, '#6b583a', { y: .62, r: .008 }); });
  k.as('paint', () => { k.box(1.06, .7, .035, '#38564c', { y: .84, r: .006, keep: 1 }); for (const s of [-1, 1]) k.box(1, .64, .006, '#e2d6b8', { y: .87, z: s * .021, r: 0, keep: 1 }); });
  const far = k.l; k.l = Math.min(1, far); /* (few boards, read from afar) */ for (const s of [0, Math.PI]) k.group({ ry: s }, () => { k.words('LAND', .22, '#2f3a34', { y: 1.25, z: .028, bold: 1.35 }); k.words('FOR SALE', .125, '#8c3a2c', { y: 1.01, z: .028, bold: 1.35 }); }); k.l = far;
  k.as('clay', () => k.turn([[0, 0], [.075, 0], [.095, .1], [.07, .17], [.08, .2]], '#a06a48', { x: .34, y: .67, seg: 12 }));
});
const UP = new Map(); let due = 0; V.found.saleBoards = () => [...UP.values()].map(h => h.s9).filter(Boolean);
V.parts.push({ name: 'found sale', build() { UP.clear(); }, frame() {
  if (V.t < due || !V.street.ready && V.street.ready !== undefined) return; due = V.t + 1; const f = U.uFocus.value, L = foSales(), want = new Set();
  for (const s of L) { if (Math.hypot(f.x - s.x, f.z - s.y * ZS) > (UP.has(s.id) ? 84 : 74)) continue; want.add(s.id); if (UP.has(s.id)) continue; const h = V.streetAdd('fo-sale', { x: s.x, y: V.height(s.x, s.y), z: s.y * ZS, ry: -s.turn * Math.PI / 180, id: s.id }); if (h) { h.s9 = s; UP.set(s.id, h); V.found.clear(); foSolids(s.id, [{ x: s.x, z: s.y * ZS, hx: .62, hz: .1, c: Math.cos(-s.turn * Math.PI / 180), s: Math.sin(-s.turn * Math.PI / 180), round: false, h: 1.7, shape: 1 }]); } }
  for (const [id, h] of UP) if (!want.has(id)) { h.drop(); UP.delete(id); foSolids(id, null); }
} });
}
