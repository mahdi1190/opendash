/* ============================================================
   THE ONE LIGHT. Every lit material of the garden (land, houses, people, plants, props, rooms) is shaded by what is written here, and only here: it goes into the pieces that three.js puts into
   every Lambert, Phong and Standard shader, so a new material has it without asking, and there is nothing to copy.
     the sun, a lamp   falls in clear steps with a soft-edged line between them: shade, half light, full light. A shadow has the same crisp edge.
     the shade         is the sky's light (S.hemi: blue-violet, its table is in 89b-grade.js). A colour in the shade grows richer, never grey.
                       Green stays green there: on leaves and grass the blue of it is held back, or every bush at dusk goes the same murky teal.
     the rim           a thin clean line of light where a round thing turns away from you. Flat walls and the ground get none (a flat face does not turn).
     a glint           one small clear spot, and only where a thing is glazed, wet or metal: a Phong material's specularStrength of .1 and more.
   To tune it for everything at once: V.toon.set({ soft, from, half, rim })
     soft  how wide the line between two steps is (.02 like cut paper .. .2 like clay)       from  how far round the light reaches before the shade begins (0 a true half .. .3 less)
     half  how strong the half light is (1: two steps only)                                 rim   how strong the rim is (0 none)
   One material can go without the rim: V.patch(mat, { noRim: true }). GLSL for whoever lights by hand: float toon(float nDotL), vec3 greenly(vec3 skyLight, vec3 colour).
   (the openings, 85*, keep their own softer light: this file is not given to them)
   ============================================================ */
U.uSkToon = { value: new THREE.Vector4(.05, .10, .66, .85) };   /* (the name begins with uSk: 88-sky.js hands those to every material, a plain one too) */
V.toon = { set(o) { const v = U.uSkToon.value; if (o.soft != null) v.x = Math.max(.005, o.soft); if (o.from != null) v.y = o.from; if (o.half != null) v.z = o.half; if (o.rim != null) v.w = o.rim; return v; } };
{
  const C = THREE.ShaderChunk, put = (k, a, b) => { if (C[k].includes(b)) return; /* (three.js is one for the page, this runs for every garden you enter: put in twice, no lit thing compiled and a friend's garden was all haze) */ if (C[k].includes(a)) C[k] = C[k].split(a).join(b); else console.warn('[vale3d] light: ' + k); }, NL = 'float dotNL = saturate( dot( geometryNormal, directLight.direction ) );';
  if (!C.common.includes('uSkToon')) C.common += `
#define TOON
uniform vec4 uSkToon;
vec3 greenly( vec3 light, vec3 c ) { float bl = clamp( ( c.b - max( c.r, c.g ) ) / max( c.b, .001 ) * 2., 0., 1. ); light = mix( light, vec3( dot( light, vec3( .3, .6, .1 ) ) * 1.12 ), .62 * bl ); /* (slate and blue iron in blue light would be ink) */ float wh = smoothstep( .75, .95, min( c.r, min( c.g, c.b ) ) / max( max( c.r, max( c.g, c.b ) ), .001 ) ) * smoothstep( .45, .75, c.g ); light = mix( light, dot( light, vec3( .3, .6, .1 ) ) * vec3( .98, 1.02, 1.12 ), .36 * wh ); /* (and snow by night a blue roof) */ return mix( light, dot( light, vec3( .3, .6, .1 ) ) * vec3( .90, 1.05, .68 ), .58 * clamp( ( c.g - max( c.r * .92, c.b ) ) / max( c.g, .001 ) * 2.2, 0., 1. ) ); }
float toon( float l ) { vec4 k = uSkToon.x > 0. ? uSkToon : vec4( .05, .10, .66, .85 ); return smoothstep( k.y - k.x, k.y + k.x, l ) * mix( k.z, 1., smoothstep( .50 - k.x * 1.4, .50 + k.x * 1.4, l ) ); }
`;
  for (const k of ['lights_lambert_pars_fragment', 'lights_phong_pars_fragment', 'lights_physical_pars_fragment']) put(k, NL, 'float dotNL = toon( dot( geometryNormal, directLight.direction ) );');
  for (const k of ['lights_lambert_pars_fragment', 'lights_phong_pars_fragment']) put(k, 'reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );', 'vec3 dc = material.diffuseColor, ir = greenly( irradiance, dc ); reflectedLight.indirectDiffuse += ir * RECIPROCAL_PI * mix( dc, dc * dc / max( max( dc.r, max( dc.g, dc.b ) ), .001 ), .16 );');
  /* close to a lamp there is no end to its light by the rule of squares, and a face beside one was burnt away: past a warm full light it grows only slowly */
  for (const l of ['pointLight', 'spotLight']) put('lights_pars_begin', `light.color *= getDistanceAttenuation( lightDistance, ${l}.distance, ${l}.decay );`, `light.color *= getDistanceAttenuation( lightDistance, ${l}.distance, ${l}.decay ); float lk = max( light.color.r, max( light.color.g, light.color.b ) ); light.color *= lk > 3. ? ( 3. + 2.2 * ( 1. - exp( ( 3. - lk ) * .16 ) ) ) / lk : 1.;`);
  put('lights_phong_pars_fragment', 'reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;',
    'if ( material.specularStrength > .08 ) { float gp = pow( saturate( dot( geometryNormal, normalize( directLight.direction + geometryViewDir ) ) ), material.specularShininess ); reflectedLight.directSpecular += irradiance * material.specularColor * material.specularStrength * smoothstep( .08, .16, material.specularStrength ) * min( .08 * ( material.specularShininess * .5 + 1. ), 1.6 ) * smoothstep( .42, .60, gp ); }');
  put('lights_fragment_end', '#if defined( RE_IndirectDiffuse )', `#if defined( RE_IndirectDiffuse ) && NUM_HEMI_LIGHTS > 0 && ! defined( FLAT_SHADED ) && ! defined( V3_NORIM )
  { vec3 rn = normalize( vNormal ), rd = fwidth( rn ); float rv = 1. - abs( dot( rn, geometryViewDir ) ), rk = smoothstep( .60, .70, rv ) * smoothstep( .006, .020, rd.x + rd.y + rd.z ) * smoothstep( -.5, .3, dot( geometryNormal, hemisphereLights[ 0 ].direction ) ); irradiance += ( hemisphereLights[ 0 ].skyColor * .75 + .25 ) * rk * uSkToon.w; }
#endif
#if defined( RE_IndirectDiffuse )`);
}
