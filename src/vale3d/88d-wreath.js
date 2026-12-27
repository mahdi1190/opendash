/* ============================================================
   CLOUDS BELOW YOU: a mountain high enough wears a wreath of cloud under its top. By terrain alone: wherever the land passes WREATH (30) units there are puffs along that height; no high land, nothing is made.
   They lie further apart by day and close up towards morning and in the wet; they drift by the shared clock, so both players see them in one place; they part round whoever walks there and round the lens.
     V.sky.wreath { n, mesh, level }      V.sky.wreathAt(level)   build it again for another height (what the pictures are checked with)
   ============================================================ */
{
const SKY = V.sky, W = SKY.wreath = { n: 0, mesh: null, level: 30 };
const WU = { uThick: { value: .5 } };
function mat() {
  return new THREE.ShaderMaterial({ fog: true, transparent: true, depthWrite: false, uniforms: Object.assign(THREE.UniformsUtils.merge([THREE.UniformsLib.fog]), U, SKY.farU, WU), vertexShader: `attribute vec4 aP; attribute vec3 aD; uniform float uTime, uThick; uniform vec3 uFocus; varying vec2 vQ; varying vec3 vP; varying float vA, vS;
    #include <fog_pars_vertex>
    void main(){ float t = uTime * .021 + aD.z * 6.2831; vec3 c = aP.xyz + vec3(aD.x, 0., aD.y) * sin(t) * 7. + vec3(0., sin(t * 1.7) * .8, 0.); float on = smoothstep(aD.z * .8, aD.z * .8 + .2, uThick);
      vec3 up = vec3(0., 1., 0.), to = cameraPosition - c; float cd = length(to); to /= cd; vec3 rt = normalize(cross(up, to) + vec3(1e-4, 0., 0.)), u2 = cross(to, rt); vQ = position.xy; float lean = .42 + .5 * abs(to.y); vP = c + rt * position.x * aP.w + u2 * position.y * aP.w * lean;
      vA = on * smoothstep(10., 24., distance(c.xz, uFocus.xz)) * smoothstep(aP.w * .9, aP.w * 2.2, cd); vS = aD.z; if (vA < .01) vP = vec3(0., -900., 0.); vec4 mvPosition = viewMatrix * vec4(vP, 1.); gl_Position = projectionMatrix * mvPosition;
      #include <fog_vertex>
    }`, fragmentShader: `varying vec2 vQ; varying vec3 vP; varying float vA, vS; uniform sampler2D tHeight; uniform vec4 uMap; ${GLSL_COMMON}
    #include <fog_pars_fragment>
    uniform vec3 uFSun, uFSky, uFGnd;
    void main(){ float d = length(vQ); if (d > 1.) discard; vec2 q = vQ * .11 + vS * 7.3, dr = vec2(uTime * .0022, 0.); float a = n1(q + dr), b = n1(q * 2.3 - dr * 1.7 + .4), c = n2(q * 3.1 + dr * 2.); float m = a * .5 + b * .32 + c * .18, body = smoothstep(.26, .74, m + (1. - d) * .62 - .30) * smoothstep(1., .55, d);
      float gh = texture2D(tHeight, (vP.xz - uMap.xy) * uMap.zw).r; body *= smoothstep(-.6, 4.5, vP.y - gh); float al = body * vA * .82; if (al < .008) discard;
      float top = clamp(.5 + vQ.y * .5 + (m - .5) * .9, 0., 1.); vec3 n = normalize(vec3(vQ.x * .7, .35 + vQ.y * .8, .5)); float sun = .45 + .55 * clamp(uSunDir.y + .35, 0., 1.); vec3 col = vec3(.93, .95, 1.) * (uFSun * sun * mix(.42, .92, top) + mix(uFGnd, uFSky, .35 + .65 * top) * .9); gl_FragColor = vec4(col, al);
      #include <fog_fragment>
    }` });
}
SKY.wreathAt = (level) => {
  if (W.mesh) { S.scene.remove(W.mesh); W.mesh.geometry.dispose(); W.mesh = null; } W.n = 0; W.level = level; const x0 = L0 + 3, x1 = L0 + LS - 3, st = 3, pts = []; const h = (x, y) => V.height(x, y * ZS);
  for (let y = x0; y < x1; y += st) for (let x = x0; x < x1; x += st) { const c = h(x, y); if (Math.abs(c - level) > 4.5) continue; const gx = h(x + 2, y) - h(x - 2, y), gz = h(x, y + 2) - h(x, y - 2), g = Math.hypot(gx, gz); if (g < .7) continue; const r = seedOf('wr' + Math.round(x) + ',' + Math.round(y)) % 1000 / 1000, px = x - gx / g * 3.5, pz = y * ZS - gz / g * 3.5; if (pts.some(p => Math.hypot(p[0] - px, p[2] - pz) < 7.5)) continue; pts.push([px, level + (r - .5) * 3, pz, 9 + r * 7, -gz / g, gx / g, (r * 7.31) % 1]); if (pts.length >= 90) break; }
  if (pts.length < 6) return 0; const g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(2, 2); g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('aP', new THREE.InstancedBufferAttribute(new Float32Array(pts.flatMap(p => p.slice(0, 4))), 4)); g.setAttribute('aD', new THREE.InstancedBufferAttribute(new Float32Array(pts.flatMap(p => p.slice(4))), 3)); g.instanceCount = pts.length;
  { let x = 0, z = 0; for (const p of pts) { x += p[0]; z += p[2]; } x /= pts.length; z /= pts.length; let r = 0; for (const p of pts) r = Math.max(r, Math.hypot(p[0] - x, p[2] - z)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(x, level, z), r + 26); } const m = W.mesh = new THREE.Mesh(g, mat()); m.renderOrder = 5; m.name = 'sky-wreath'; S.scene.add(m); return W.n = pts.length;
};
V.parts.push({ name: 'wreath', build() { if (V.height) SKY.wreathAt(30); }, frame() { const m = W.mesh; if (!m) return; m.visible = !V.underground && !(V.inside && V.inside.on); if (!m.visible) return; const h = S.light ? S.light.h : 12, dawn = clamp(1 - Math.abs(h - 6.8) / 3.4, 0, 1), n = U.uNight.value, w = SKY.wet || 0; WU.uThick.value = clamp(.52 + dawn * .42 + n * .16 + w * .4, 0, 1); } });
}
