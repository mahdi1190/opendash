/* ============================================================
   THE RAINBOW: a real arc standing over the land while the garden has one (_adr.bow, 94-garden-zz-afterdark-6rain.js: the host's page puts its foot
   down and tells everybody, whoever comes later too). One foot is that very place, the arc goes over from there across the sun's way, so two
   friends see one rainbow in one place, each from where they stand.
   ============================================================ */
{
  const R = 46, W = 4.6, C = ['#7a4ac0', '#4a68e0', '#3f9ae0', '#5fc06a', '#f0dc52', '#f09a3e', '#e8504e'], n = 9;
  let mesh = null, key = '', k = 0;
  const make = () => {
    const g = new THREE.RingGeometry(R - W, R, 72, n - 1, 0, Math.PI), P = g.attributes.position, A = new Float32Array(P.count * 4), q = new THREE.Color();
    for (let i = 0; i < P.count; i++) { const r = Math.hypot(P.getX(i), P.getY(i)), u = clamp((r - R + W) / W, 0, 1) * (n - 1), j = Math.round(u); q.set(C[clamp(j - 1, 0, C.length - 1)]); A.set([q.r, q.g, q.b, j === 0 || j === n - 1 ? 0 : 1], i * 4); }
    g.setAttribute('color', new THREE.BufferAttribute(A, 4)); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, fog: false, blending: THREE.AdditiveBlending })); m.renderOrder = 4; m.raycast = () => {}; m.matrixAutoUpdate = true; return m;
  };
  V.parts.push({ name: 'rainbow', build() { if (mesh) { S.scene.remove(mesh); mesh.geometry.dispose(); mesh.material.dispose(); mesh = null; key = ''; } }, frame(dt) {
    const B = typeof _adr !== 'undefined' && !V.underground && !(V.inside && V.inside.on) ? _adr.bow : null, left = B ? (B.until - performance.now()) / 1000 : 0;
    k += ((B && left > 5 ? 1 : 0) - k) * Math.min(1, dt * .5); if (!B && k < .01) { if (mesh) mesh.visible = false; k = 0; return; }
    if (B && key !== B.i) { key = B.i; if (!mesh) S.scene.add(mesh = make()); const s = V.sky && V.sky.sun ? V.sky.sun.dir : { x: 1, z: 0 }, a = Math.atan2(s.x, s.z), c = Math.cos(a), t = -Math.sin(a), y = V.height(B.x, B.y); mesh.rotation.set(0, a, 0); mesh.position.set(B.x + c * (R - W / 2), (Number.isFinite(y) ? y : 0) - 1, B.y * ZS + t * (R - W / 2)); }
    if (mesh) { mesh.visible = true; mesh.material.opacity = .34 * k * (1 - .85 * (V.sky && V.sky.night || 0)); }
  } });
}
