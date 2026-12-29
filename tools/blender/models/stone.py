"""Carved stone: the guardians of the squares, the stones at the ends of a town's roads."""
import math

def ball(v, x, y, z, rx, ry=None, rz=None, rot=(0, 0, 0)):
    import bpy
    bpy.ops.mesh.primitive_uv_sphere_add(segments=20, ring_count=12, radius=1, location=(x, y, z), rotation=rot); ob = bpy.context.object
    ob.scale = (rx, ry or rx, rz or rx); return ob

def limb(v, a, b, r0, r1, n=7):
    return [ball(v, *[a[i] + (b[i] - a[i]) * t / (n - 1) for i in range(3)], r0 + (r1 - r0) * t / (n - 1)) for t in range(n)]

def block(v, x, y, z, w, d, h, r=.05, taper=1, mat='stone'):
    """A block on z, its edges rounded, its top a little smaller."""
    import bpy
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, z + h / 2)); ob = bpy.context.object; ob.scale = (w, d, h)
    bpy.ops.object.transform_apply(location=False, scale=True)
    for p in ob.data.vertices:
        if p.co.z > 0: p.co.x *= taper; p.co.y *= taper
    v.mod(ob, 'BEVEL', width=r, segments=2); return v.smooth(v.paint(v.apply(ob), mat), 50)

def outline(v, pts, y0, y1, mat, r=.02):
    """A flat shape (x, z) as a plate from y0 back to y1, its edge rounded."""
    n = len(pts); ob = v.mesh('plate', [(x, y0, z) for x, z in pts] + [(x, y1, z) for x, z in pts], [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(i, i + n, (i + 1) % n + n, (i + 1) % n) for i in range(n)], mat)
    import bpy
    v.use(ob); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.object.mode_set(mode='OBJECT')
    v.mod(ob, 'BEVEL', width=r, segments=2, limit_method='ANGLE', angle_limit=math.radians(60)); return v.smooth(v.apply(ob), 40)

SHIELD = [(-.27, .30), (-.13, .325), (0, .35), (.13, .325), (.27, .30), (.275, .1), (.24, -.08), (.15, -.23), (0, -.35), (-.15, -.23), (-.24, -.08), (-.275, .1)]
def shield(v, x, y, z, s, sign):
    rim = outline(v, [(x + a * s, z + b * s) for a, b in SHIELD], y, y + .07, 'stone', .022)
    inner = outline(v, [(x + a * s * .8, z + b * s * .8) for a, b in SHIELD], y - .022, y + .02, 'moss' if sign is None else 'field', .012)
    out = [rim, inner]
    for pts in sign or []: out.append(outline(v, [(x + a * s, z + b * s) for a, b in pts], y - .045, y, 'rune', .006))
    return out

LEAF = [[(0, .17), (.07, .1), (.105, .0), (.075, -.09), (.018, -.12), (.018, -.2), (-.018, -.2), (-.018, -.12), (-.075, -.09), (-.105, 0), (-.07, .1)]]
STAR = [[(math.sin(i * math.pi / 4) * (.17 if i % 2 == 0 else .062), math.cos(i * math.pi / 4) * (.17 if i % 2 == 0 else .062)) for i in range(8)]]

def plinth(v, w=.92, h=.42):
    return [block(v, 0, 0, 0, w, w, .13, .035), block(v, 0, 0, .11, w * .8, w * .8, h - .17, .03, .95), block(v, 0, 0, h - .1, w * .92, w * .92, .12, .035)]

def body(v, parts, tris):
    ob = v.join(parts); v.remesh(ob, .022, 5); v.paint(ob, 'stone'); return v.smooth(v.decimate(ob, tris))

def badger(v):
    """A badger in a cloak, both paws on a sword that stands point down, a shield against its knees. Worn round by the weather."""
    z = .42; P = [ball(v, 0, .03, z + .34, .30, .26, .36), ball(v, 0, .02, z + .66, .25, .21, .24), ball(v, 0, .0, z + 1.02, .235, .215, .20), ball(v, 0, -.17, z + .97, .13, .15, .11), ball(v, 0, -.30, z + .975, .058, .05, .046)]
    for s in (-1, 1):
        P += [ball(v, s * .185, .05, z + 1.17, .072, .05, .072), ball(v, s * .15, -.12, z + .06, .11, .15, .07), ball(v, s * .16, .02, z + .16, .15, .17, .19)]
        P += limb(v, (s * .23, -.01, z + .74), (s * .25, -.15, z + .56), .092, .082, 5) + limb(v, (s * .25, -.15, z + .56), (s * .05, -.285, z + .60), .08, .072, 5)
    P += limb(v, (0, .16, z + .8), (0, .27, z + .05), .2, .25, 6)     # (the cloak behind)
    ob = body(v, P, 1500)
    more = plinth(v)
    more += [block(v, 0, -.30, z + .02, .095, .045, .60, .014, 1.08), block(v, 0, -.30, z + .60, .34, .07, .07, .02), ball(v, 0, -.30, z + .76, .052)]
    for s in (-1, 1): more.append(v.smooth(outline(v, [(s * .035 + s * a, z + 1.02 + b) for a, b in [(.012, .15), (.075, .165), (.105, .07), (.085, -.03), (.045, -.08), (.03, 0)]], -.235, -.1, 'dark', .012)))
    for o in more:
        if not o.data.materials: v.paint(o, 'stone')
    more[5].data.materials.clear(); v.smooth(v.paint(more[5], 'stone'))
    more += shield(v, .0, -.475, .235, .52, LEAF)
    out = v.shade(v.join([ob] + more), .5); return v.sizes(out, 2300, 700, 180)

def owl(v):
    """An owl with folded wings on a round of stone, a star at its breast."""
    z = .42; P = [ball(v, 0, .02, z + .42, .30, .27, .42), ball(v, 0, -.02, z + .90, .285, .25, .235)]
    for s in (-1, 1): P += [ball(v, s * .27, .07, z + .45, .10, .21, .36, (0, s * .16, 0)), ball(v, s * .2, .0, z + 1.12, .06, .06, .12, (0, s * -.5, 0)), ball(v, s * .11, -.2, z + .05, .085, .12, .06)]
    P += [ball(v, 0, .22, z + .16, .16, .1, .2)]
    ob = body(v, P, 1300); more = plinth(v)
    for s in (-1, 1):
        d = ball(v, s * .125, -.215, z + .93, .125, .045, .125); v.smooth(v.paint(v.apply(d), 'stone')); e = ball(v, s * .118, -.258, z + .93, .056, .03, .056); v.smooth(v.paint(v.apply(e), 'rune')); more += [d, e]
    b = ball(v, 0, -.272, z + .83, .04, .05, .075, (.4, 0, 0)); v.smooth(v.paint(v.apply(b), 'dark')); more.append(b)
    for r in range(3):
        for i in range(4 - r % 2): x = (i - (3 - r % 2) / 2) * .115; f = ball(v, x, -.262 + abs(x) * .22 + r * .012, z + .52 - r * .11, .062, .03, .075); v.smooth(v.paint(v.apply(f), 'stone')); more.append(f)
    more += [outline(v, [(a * .62, .215 + b * .62) for a, b in STAR[0]], -.40, -.33, 'rune', .008)]
    for o in more:
        if not o.data.materials: v.paint(o, 'stone')
    out = v.shade(v.join([ob] + more), .5); return v.sizes(out, 2300, 700, 180)

RUNES = [[[(-.02, .16), (.02, .16), (.02, .05), (.1, .12), (.12, .085), (.02, -.0), (.02, -.16), (-.02, -.16)]],
  [[(0, .16), (.1, .02), (.07, -.01), (.018, .06), (.018, -.16), (-.018, -.16), (-.018, .06), (-.07, -.01), (-.1, .02)]],
  [[(0, .13), (.085, .0), (0, -.13), (-.085, 0)]]]
def cut_in(v, stone, sign):
    """Lays a flat sign on the face of a stone, a hair proud of it, so that it follows the bulges."""
    from mathutils import Vector; from mathutils.bvhtree import BVHTree; import bpy
    v.apply(sign); v.apply(stone); t = BVHTree.FromObject(stone, bpy.context.evaluated_depsgraph_get())
    for p in sign.data.vertices:
        h = t.ray_cast(Vector((p.co.x, -2, p.co.z)), Vector((0, 1, 0)))[0]
        if h is not None: p.co.y = h.y - .012 if p.co.y < -.25 else h.y + .02
    return sign

def waystone(k):
    def make(v):
        """A stone at the end of a road: broad at the foot, bowed at the top, a cut band round it and three runes one over the other."""
        import bpy; from mathutils import noise
        rows, seg = 13, 16; V, F = [], []
        for j in range(rows):
            t = j / (rows - 1); z = 1.45 * t; w = .30 * (1 - .22 * t) * (1 if t < .72 else math.sqrt(max(0, 1 - ((t - .72) / .28) ** 2.2))); d = w * .62
            for i in range(seg):
                a = i / seg * math.tau; c, s = math.cos(a), math.sin(a); q = 3.2; m = (abs(c) ** q + abs(s) ** q) ** (-1 / q); n = 1 + .10 * noise.noise((c * 1.3 + k * 7, s * 1.3, z * 1.7))
                V.append((c * m * w * n + .05 * t * (k - 1), s * m * d * n, z))
        for j in range(rows - 1):
            for i in range(seg): F.append((j * seg + i, j * seg + (i + 1) % seg, (j + 1) * seg + (i + 1) % seg, (j + 1) * seg + i))
        F.append(tuple(range((rows - 1) * seg, rows * seg))); ob = v.smooth(v.mesh('stone', V, F, 'stone'), 60)
        more = [ob, block(v, 0, 0, 0, .86, .62, .11, .04)]
        for i in range(3): more.append(cut_in(v, ob, outline(v, [(a * 1.15 + .05 * (k - 1) * (.4 + i * .2), .47 + i * .27 + b * .78) for a, b in RUNES[(i + k) % 3][0]], -.30, -.20, 'rune', .004)))
        for s, r in ((-1, .16), (1, .2)): m = ball(v, s * .3, -.12 * s, .1, r, r * .8, .07); v.smooth(v.paint(v.decimate(v.apply(m), 70), 'moss')); more.append(m)
        m = ball(v, .05 * (k - 1) - .06, .03, 1.36, .17, .13, .07); v.smooth(v.paint(v.decimate(v.apply(m), 90), 'moss')); more.append(m)
        out = v.shade(v.join(more), .4); return v.sizes(out, 900, 380, 110)
    return make

MODELS = {'stone.badger': badger, 'stone.owl': owl, 'stone.way0': waystone(0), 'stone.way1': waystone(1), 'stone.way2': waystone(2)}
