/* ============================================================
   YOUR OWN LAND'S NAME BOARD (team GROW, Fleetwater 4.0): a small slate on a post at the gate of every piece of land you own, with its name in
   chalk. Which: gardenPlotsMine() (src/app/94-garden-grow-f4plots.js). At it E asks what the land is to be.
   ============================================================ */
{
const PB = { by: new Map(), at: 0, want: [] };
const put = (g, L) => { g.at = L.x + ',' + L.y; g.position.set(L.x, V.height(L.x, L.y), L.y * ZS); };
function board(L) {
  const g = new THREE.Group(), k = new Kit('plotboard' + L.id), R = rng('plotboard' + L.id), nm = String(L.name).toUpperCase(), words = nm.split(' '), lines = []; for (const w of words) { const q = lines[lines.length - 1]; if (q && (q + ' ' + w).length <= 12) lines[lines.length - 1] = q + ' ' + w; else lines.push(w); } const top = lines.slice(0, 3), size = Math.min(.1, .74 / Math.max(6, ...top.map(l => l.length)) * 1.25);
  k.tube([[0, -.1, 0], [.01, .45, 0], [0, .86, 0]], [.045, .04, .036], '#5a3d28', { seg: 7 }); k.group({ y: .56, z: .045, rx: -.12, rz: (R() - .5) * .05 }, () => { k.box(.82, .42, .04, '#7d5a3b', { r: .014 }); k.box(.74, .34, .016, '#3a4247', { y: .04, z: .022, r: .008, lite: 1 }); const h = size * 1.35, y0 = .04 + .17 + h * (top.length - 1) / 2 - size * .5; top.forEach((l, i) => V.words(k, l, size, '#ece6d4', { y: y0 - i * h, z: .034 })); });
  for (const [x, z, c] of [[-.16, .06, '#c9a13a'], [.15, .08, '#a8483a'], [.05, .12, '#d9cfb8']]) { k.tube([[x, 0, z], [x * 1.1, .1, z + .02]], [.008, .006], '#55702e', { seg: 5 }); k.ball(.026, c, { x: x * 1.12, y: .115, z: z + .02, seg: 6, rows: 4 }); }
  const m = V.mesh(k); m.castShadow = m.receiveShadow = true; g.add(m); put(g, L); g.userData.solid = 'plot-board'; S.things.add(g); return g;
}
V.parts.push({ name: 'plot-boards', build() { PB.by.clear(); PB.want = []; }, frame(dt) {
  if (typeof gardenPlotsMine !== 'function' || typeof _gw === 'undefined' || !V.playing) return; PB.at += dt; if (PB.at > .9) { PB.at = 0; let list = []; try { list = gardenPlotsMine(); } catch (e) { list = []; } PB.want = list.filter(L => Math.hypot(L.x - _gw.px, (L.y - _gw.py) * ZS) < 44); const ids = new Set(PB.want.map(L => L.id)); for (const [id, g] of PB.by) if (!ids.has(id)) { S.things.remove(g); g.traverse(n => { if (n.geometry) n.geometry.dispose(); }); PB.by.delete(id); } }
  for (const L of PB.want) if (!PB.by.has(L.id)) { PB.by.set(L.id, board(L)); break; } for (const L of PB.want) { const g = PB.by.get(L.id); if (g && g.at !== L.x + ',' + L.y) put(g, L); } for (const g of PB.by.values()) g.visible = !V.underground;
} });
}
