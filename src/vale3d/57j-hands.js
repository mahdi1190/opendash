/* ============================================================
   WHAT A FRIEND HOLDS WHILE THEY BUILD: its outline on the ground and its name over it, where they hold it (94-garden-found-9two.js says what and where). It glides between two words of
   theirs, and is gone when they put it down or go. Nothing is made or asked while nobody builds.
   ============================================================ */
{
const HD = new Map();
function off(k) { const h = HD.get(k); if (!h) return; FOUND.mark('fr' + k, null); if (h.el) h.el.remove(); HD.delete(k); }
V.parts.push({
  name: 'found-hands', build() {}, frame(dt) {
    const L = V.frame % 6 && !HD.size || typeof foTwoHeld !== 'function' ? [] : foTwoHeld(), seen = new Set(); if (!L.length && !HD.size) return; const box = typeof _gw !== 'undefined' && _gw.box;
    for (const H of L) {
      const k = String(H.w), P = H.polys[0]; seen.add(k); let h = HD.get(k); if (!h || h.P.length !== P.length) { off(k); h = { P: P.map(p => [...p]), el: null, t: '' }; HD.set(k, h); } const u = 1 - Math.exp(-dt * 9), far = Math.hypot(P[0][0] - h.P[0][0], P[0][1] - h.P[0][1]) > 8; P.forEach((p, i) => { for (const j of [0, 1]) h.P[i][j] = far ? p[j] : h.P[i][j] + (p[j] - h.P[i][j]) * u; });
      FOUND.mark('fr' + k, { polys: [h.P.map(p => [+p[0].toFixed(2), +p[1].toFixed(2)])], c: 'look' });
      if (!h.el && box) { h.el = document.createElement('div'); h.el.className = 'fo-word fo-theirs'; box.appendChild(h.el); } if (!h.el) continue; const t = (H.A.n || 'Your friend') + ': ' + (_ftwName(H.kind) || 'building'); if (t !== h.t) { h.t = t; h.el.textContent = t; }
      const q = V.project(H.x, H.y, 0); h.el.hidden = !!q.behind; if (!q.behind) h.el.style.transform = `translate(${Math.round(q.x)}px,${Math.round(q.y + 10)}px) translate(-50%,0)`;
    }
    for (const k of [...HD.keys()]) if (!seen.has(k)) off(k);
  },
});
}
