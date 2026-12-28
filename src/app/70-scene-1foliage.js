/* ============================================================
   SCENE ENGINE: leaves on near crowns (docs/dev/WORLD_LOOK.md 4). Private names: _scfo. Pure but for the canvas it is handed.
   The library's trees and shrubs are lobed masses in two or three flat tones: right at a distance, a smooth coloured blob when one
   stands beside the viewer. When such a mass is drawn large (SCENE_FOLIAGE_PX and up), its sprite is dressed as it is painted: leaves
   along and over its edge, so the outline is broken, and clusters inside it, lighter toward the sky and darker below. Same colours
   (the mass's own, after the light's grade), same sprite, no cost per frame. Objects drawn leaf by leaf are left as they are.
   ============================================================ */
const SCENE_FOLIAGE_PX = 84;           // a mass at least this many device px across both ways gets leaves
const _SCFO_SLOT = /^@(leaf|leaves|crown|canopy|foliage|alt|ivy|hedge|bush)(\.|\d|$)/;
/** Is a raw shape's paint a leafy mass of this object? (sceneObjShapes marks it: r.leaf) */
function sceneFoliageSlot(id, f, op) { return typeof f === 'string' && (op == null || op >= 0.7) && _SCFO_SLOT.test(f) && /^(tree|plant)\./.test(id); }
/** How far (object units) the leaves of a drawn part reach past its masses at device scale k (its bitmap's margin). */
function sceneFoliageMargin(shapes, k) { for (const s of shapes || []) if (_scfoLeaf(s, k)) return _scfoSize(k) * 1.1; return 0; }
const _scfoSize = (k) => Math.max(5.5, 9 / k);   // a leaf cluster's length, object units (about 20 cm on a 12 m tree)
const _scfoMass = new Map();
function _scfoLeaf(s, k) {
  if (!s || !s.leaf || typeof s.f !== 'string' || typeof s.d !== 'string') return null;
  let m = _scfoMass.get(s.d);
  if (m === undefined) {
    const b = typeof scenePathBox === 'function' ? scenePathBox(s.d) : null, subs = (s.d.match(/M/gi) || []).length;
    // a few big rounded lobes, not a crown already drawn as hundreds of leaves
    m = b && subs <= 260 && s.d.length / subs > 45 && (b[2] - b[0]) * (b[3] - b[1]) / subs > 160 ? b : null;
    if (_scfoMass.size > 4000) _scfoMass.clear();
    _scfoMass.set(s.d, m);
  }
  return m && Math.min(m[2] - m[0], m[3] - m[1]) * k >= SCENE_FOLIAGE_PX ? m : null;
}
/** Dress the mass just filled on cx (its transform still set; colour: the filled hex; path: its Path2D; k: device px a unit; id: the object). */
function sceneFoliageDress(cx, s, path, colour, k, id) {
  const b = _scfoLeaf(s, k);
  if (!b || !/^#[0-9a-f]{6}$/i.test(String(colour)) || typeof cx.isPointInPath !== 'function') return false;
  const size = _scfoSize(k), step = Math.max(size * 0.72, Math.sqrt((b[2] - b[0]) * (b[3] - b[1]) / 9000)), rnd = typeof sceneRnd === 'function' ? sceneRnd(s.d.length * 31 + Math.round(b[0] * 7)) : Math.random;
  const T = cx.getTransform(), hang = /willow|weep/.test(id), needle = /pine|fir|spruce|conifer|yew/.test(id), slim = hang ? 0.2 : needle ? 0.16 : 0.42;
  const hit = (x, y) => cx.isPointInPath(path, T.a * x + T.c * y + T.e, T.b * x + T.d * y + T.f, 'nonzero');
  const tones = [new Path2D(), new Path2D(), new Path2D(), new Path2D()], H = Math.max(1, b[3] - b[1]), W = Math.max(1, b[2] - b[0]);
  for (let y = b[1]; y <= b[3]; y += step) for (let x = b[0]; x <= b[2]; x += step) {
    const px = x + (rnd() - 0.5) * step * 1.5, py = y + (rnd() - 0.5) * step * 1.5, u = rnd(), w = rnd(), z = rnd();
    if (!hit(px, py)) continue;
    // near the edge every leaf is drawn (the outline breaks up); inside, patches (neighbours share a light or a dark cluster)
    const edge = !(hit(px + size * 1.1, py) && hit(px - size * 1.1, py) && hit(px, py - size * 1.1) && hit(px, py + size * 1.1));
    const patch = Math.sin(px * 0.075 + Math.sin(py * 0.06) * 2) + Math.sin(py * 0.09 + 1.3 + px * 0.03), up = 1 - (py - b[1]) / H + 0.35 * (0.5 - (px - b[0]) / W);
    if (!edge && u > (hang ? 0.9 : 0.62) + 0.14 * patch) continue;
    const v = up - 0.45 + 0.2 * patch + (z - 0.5) * 0.7, tone = edge && z < 0.45 ? 1 : v > 0.42 ? 3 : v > 0.05 ? 2 : v > -0.3 ? 1 : 0;
    const len = size * (0.6 + 0.6 * w) * (hang ? 1.8 : 1), a = hang ? Math.PI / 2 + (u - 0.5) * 0.35 : (u * 7.3 + z * 5.1) % 6.283, ca = Math.cos(a) * len, sa = Math.sin(a) * len, nx = -sa * slim, ny = ca * slim, P = tones[tone];
    P.moveTo(px - ca * 0.55, py - sa * 0.55); P.quadraticCurveTo(px + nx, py + ny, px + ca * 0.55, py + sa * 0.55); P.quadraticCurveTo(px - nx, py - ny, px - ca * 0.55, py - sa * 0.55);
  }
  const n = parseInt(colour.slice(1), 16), C = [n >> 16 & 255, n >> 8 & 255, n & 255], mix = (to, q) => '#' + C.map((v, i) => Math.round(v + (to[i] - v) * q).toString(16).padStart(2, '0')).join('');
  // (the light tone leans to the mass's own bright side: a green lights toward yellow, a rust toward gold; at night the mass is dark and so are its leaves)
  const top = Math.max(C[0], C[1], C[2], 1), lit = C.map((v, i) => Math.min(255, v * 1.45 + top * [0.16, 0.13, 0.02][i]));
  const fills = [mix(C.map(v => v * 0.62), 0.8), colour, mix(lit, 0.38), mix(lit, 0.85)];
  tones.forEach((P, i) => { cx.fillStyle = fills[i]; cx.fill(P); });
  return true;
}
