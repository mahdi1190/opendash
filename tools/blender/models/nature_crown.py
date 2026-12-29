"""What crowns are made of (src/vale3d/30b-crowns.js): one mass of leaves, a conifer's skirt, a willow's lock, a flame, a cap of snow, a fruit.
Every mass is laid with big leaves like the scales of a cone. u: how far along its leaf (0 the stalk, 1 the tip), v: a number of the leaf's own.
Unit size (radius 1, or 1 tall); four sizes each, the last for a wood on the far side of the vale."""
import math, random
from mathutils import Vector, Matrix
TAU = math.tau

def build(v, name, P, F, N, U, S):
    """verts, faces, a normal, a u v and a shade for every vert"""
    import bpy
    ob = v.mesh(name, P, F, 'leaf'); me = ob.data
    for p in me.polygons: p.use_smooth = True
    uv = me.uv_layers.new(name='u'); 
    for l in me.loops: uv.data[l.index].uv = U[l.vertex_index]
    at = me.attributes.new('shade', 'FLOAT', 'POINT')
    for i, s in enumerate(S): at.data[i].value = s
    me.normals_split_custom_set_from_vertices([Vector(n).normalized() for n in N]); return ob

class Heap:
    def __init__(s): s.P, s.F, s.N, s.U, s.S = [], [], [], [], []
    def vert(s, p, n, u, w, sh): s.P.append(tuple(p)); s.N.append(tuple(n)); s.U.append((u, w)); s.S.append(sh); return len(s.P) - 1
    def leaf(s, o, down, out, L, W, rows, tip, lift, h, soft=.5, bow=.12, sh0=.5, ball=None):
        """a leaf from o along down, its back to out; rows: how wide it is on its way, tip: 0 round .. 1 pointed"""
        down = down.normalized(); side = down.cross(out).normalized(); out = side.cross(down).normalized(); I = []
        for k in range(rows + 1):
            t = k / rows; w = W * (math.sin(math.pi * min(1, .20 + t * .62)) if t < .7 else math.sin(math.pi * .634) * math.sqrt(max(0, 1 - ((t - .7) / .3) ** 2)) * (1 - tip) + tip * math.sin(math.pi * .634) * (1 - t) / .3)
            if k == rows and tip <= .3: w = W * .52
            z = lift * (t ** 1.4) - bow * max(0, t - .55) ** 2 * 3; c = o + down * (L * t) + out * z; row = []
            m = 1 if k == rows and tip > .3 else 2 if k == rows else 3 if rows > 2 and 0 < k else 2
            for e in ([0] if m == 1 else [-1, 1] if m == 2 else [-1, 0, 1]):
                p = c + side * (w * e) - out * (abs(e) * bow * .9 * (W / .3)) + (out * .0)
                n = (out * 1.0 + side * e * .75 + down * (.25 + .5 * t)).normalized(); b = (p - (ball or Vector())).normalized() if ball is not None else out
                row.append(s.vert(p, n * soft + b * (1 - soft), t, h, sh0 + (1 - sh0) * t ** .8 - .06 * abs(e)))
            I.append(row)
        for a, b in zip(I, I[1:]):
            if len(a) == len(b):
                for i in range(len(a) - 1): s.F.append((a[i], a[i + 1], b[i + 1], b[i]))
            elif len(b) == 1:
                for i in range(len(a) - 1): s.F.append((a[i], a[i + 1], b[0]))
            elif len(a) == 3: s.F += [(a[0], a[1], b[0]), (a[1], b[1], b[0]), (a[1], a[2], b[1])]
            else: s.F += [(a[0], b[1], b[0]), (a[0], a[1], b[1]), (a[1], b[2], b[1])]
    def core(s, r, sub, sh=.5, u=.25, sy=1, y=0, wob=0, seed=1):
        import bmesh
        bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=1); rnd = random.Random(seed); at = {}
        for w in bm.verts:
            k = 1 + (rnd.random() - .5) * 2 * wob; n = w.co.normalized(); t = .5 + .5 * n.z; at[w.index] = s.vert(Vector((n.x * r * k, n.y * r * k, y + n.z * r * k * sy)), n, u + (k - 1) / max(wob, .01) * .35 if wob else u, rnd.random(), sh + (1 - sh) * t if wob else sh)
        for f in bm.faces: s.F.append(tuple(at[w.index] for w in f.verts))
        bm.free()

def fib(n, seed=0, jig=.0):
    r = random.Random(seed); out = []
    for i in range(n):
        y = 1 - 2 * (i + .5) / n; a = i * 2.399963 + r.uniform(-jig, jig); q = math.sqrt(1 - y * y); out.append(Vector((math.cos(a) * q, math.sin(a) * q, y)))
    return out

def mass(tip, n, L, W, seed):
    def make(v):
        obs = []
        for n1, rows, core_r in ((n, 3, 2), (round(n * .7), 2, 1)):
            h = Heap(); h.core(.80, core_r, .42); r = random.Random(seed); k = math.sqrt(n / n1)
            for d in fib(n1, seed, .25):
                up = Vector((0, 0, 1)); down = (d * d.z - up); down = down if down.length > .15 else Vector((math.cos(d.x * 40), math.sin(d.x * 40), 0)); down = (down.normalized() + Vector((r.uniform(-.3, .3), r.uniform(-.3, .3), 0))); down = (down - d * down.dot(d)).normalized()
                q = r.uniform(.88, 1.12); o = d * (.80 + r.uniform(0, .05)) - down * (L * k * .45); o = o.normalized() * .80
                h.leaf(o, down, d, L * k * q, W * k * q, rows, tip, (.20 if tip else .13) + .05 * r.random(), r.random(), soft=.42, ball=Vector())
            obs.append(build(v, 'mass', h.P, h.F, h.N, h.U, h.S))
        for sub, wob in ((2, .085), (1, .05)):
            h = Heap(); h.core(.96, sub if sub > 1 else 1, .62, .5, wob=wob, seed=seed); obs.append(build(v, 'mass', h.P, h.F, h.N, h.U, h.S))
        return obs
    return make

def skirt(v):
    """One tier of a fir: a bell from its top at z 1 to its hem at 0, radius 1 there, the hem in long points."""
    obs = []
    for n, rings, rows in ((13, 3, 3), (11, 2, 2), (9, 1, 0), (6, 1, 0)):
        h = Heap(); r = random.Random(5); prof = lambda t: (.10 + .90 * t ** 1.25, 1 - t * .92 + .05 * t * t)   # (out, up) along the slope
        if rows:
            seg = n; rowsC = 3; ids = []
            for k in range(rowsC + 1):
                t = k / rowsC * .86; q, z = prof(t); ids.append([h.vert((math.cos(i / seg * TAU) * q * .9, math.sin(i / seg * TAU) * q * .9, z - .03), (math.cos(i / seg * TAU), math.sin(i / seg * TAU), .7), .2, .5, .42 + .2 * (1 - t)) for i in range(seg)])
            for a, b in zip(ids, ids[1:]):
                for i in range(seg): h.F.append((a[i], b[i], b[(i + 1) % seg], a[(i + 1) % seg]))
            u = h.vert((0, 0, .30), (0, 0, -1), 0, .5, .3)
            for i in range(seg): h.F.append((ids[-1][(i + 1) % seg], ids[-1][i], u))
            for j in range(rings):
                t0 = (.02, .30, .56)[j] if rings == 3 else (.05, .48)[j]; m = round(n * (.62, .85, 1.1)[j] if rings == 3 else n * (.7, 1.1)[j])
                for i in range(m):
                    a = (i + .5 * (j % 2) + r.uniform(-.12, .12)) / m * TAU; e = Vector((math.cos(a), math.sin(a), 0)); q, z = prof(t0); q2, z2 = prof(min(1, t0 + .47)); o = e * q * .92 + Vector((0, 0, z)); d = e * (q2 - q) + Vector((0, 0, z2 - z)); L = d.length * r.uniform(1.0, 1.16); out = Vector((e.x * -d.z, e.y * -d.z, (e * (q2 - q)).length)); w = TAU * q2 / m * .60
                    h.leaf(o, d, out, L, w, rows, .55, .10, r.random(), soft=.55, bow=.10, sh0=.52)
        else:
            top = h.vert((0, 0, 1), (0, 0, 1), .3, .5, .85); hem = []; m = n * 2
            for i in range(m): a = i / m * TAU; q = 1.02 if i % 2 else .74; hem.append(h.vert((math.cos(a) * q, math.sin(a) * q, .0 if i % 2 else .16), (math.cos(a), math.sin(a), .75), .95 if i % 2 else .25, .5 + .4 * math.sin(i * 7), 1 if i % 2 else .6))
            u = h.vert((0, 0, .3), (0, 0, -1), 0, .5, .3)
            for i in range(m): h.F += [(top, hem[i], hem[(i + 1) % m]), (u, hem[(i + 1) % m], hem[i])]
        obs.append(build(v, 'skirt', h.P, h.F, h.N, h.U, h.S))
    return obs

def lock(v):
    """A willow's lock: a sheaf of long leaves that hangs from z 0 to -1, .3 or so wide, bellied outward (toward -y)."""
    obs = []
    for n, rows in ((9, 4), (6, 3), (4, 2), (2, 1)):
        h = Heap(); r = random.Random(3)
        for i in range(n):
            t = i / max(1, n - 1); a = (t - .5) * 2.6; e = Vector((math.sin(a), -math.cos(a), 0)); L = 1 - .34 * abs(t - .5) * 2 - r.uniform(0, .12); I = []; w = .30 / n * 2.1 if n > 2 else .22
            c = r.random(); s = Vector((math.cos(a), math.sin(a), 0))
            for k in range(rows + 1):
                q = k / rows; b = .13 + .13 * math.sin(math.pi * min(1, q * .8 + .1)); p = e * b + Vector((0, 0, -L * q)); ww = w * (.55 + .75 * math.sin(math.pi * min(1, .15 + q * .7)));
                if k == rows: I.append([h.vert(p, e + Vector((0, 0, .1)), 1, c, 1)])
                else: I.append([h.vert(p + s * ww * f - e * abs(f) * .02, e + s * f * .5 + Vector((0, 0, .45 * (1 - q))), q, c, .60 + .40 * q) for f in (-1, 1)])
            for a1, b1 in zip(I, I[1:]): h.F.append((a1[0], a1[1], b1[1], b1[0]) if len(b1) > 1 else (a1[0], a1[1], b1[0]))
        obs.append(build(v, 'lock', h.P, h.F, h.N, h.U, h.S))
    return obs

def flame(v):
    """A cypress or a poplar: 1 tall, .5 its widest radius at a third of the way (made that wide by whoever sets it), leaves that point up."""
    obs = []; R = lambda t: .5 * (math.sin(math.pi * min(1, (.10 + .90 * t) ** .72)) ** .85) * (1 if t < .4 else 1 - .10 * (t - .4)) + .01
    for n, rows, seg, rr in ((54, 3, 10, 6), (30, 2, 8, 5), (0, 0, 9, 6), (0, 0, 5, 4)):
        h = Heap(); r = random.Random(4); ids = []; k0 = .84 if n else 1
        for k in range(rr + 1):
            t = k / rr; ids.append([h.vert((math.cos(i / seg * TAU + k * .5) * R(t) * k0 * (1 if n else 1 + .16 * (i + k) % 2 * .5), math.sin(i / seg * TAU + k * .5) * R(t) * k0, t * (.95 if n else 1)), (math.cos(i / seg * TAU + k * .5), math.sin(i / seg * TAU + k * .5), .25), .2 if n else .3 + .5 * ((i + k) % 2), r.random(), .45 if n else .6 + .3 * t) for i in range(seg)])
        for a, b in zip(ids, ids[1:]):
            for i in range(seg): h.F.append((a[i], a[(i + 1) % seg], b[(i + 1) % seg], b[i]))
        for i in range(n):
            t = (i + .5) / n * .86; a = i * 2.399963; e = Vector((math.cos(a), math.sin(a), 0)); L = (.24 if rows > 2 else .32) * r.uniform(.85, 1.2) * (.8 + .4 * math.sin(math.pi * t)); W = .115 if rows > 2 else .16; o = e * R(t) * .84 + Vector((0, 0, t)); d = Vector((0, 0, 1)) + e * ((R(min(1, t + .2)) - R(t)) / .2 * .8 + .1)
            h.leaf(o, d, e, L, W, rows, .7, .05, r.random(), soft=.5, bow=.05, sh0=.5)
        obs.append(build(v, 'flame', h.P, h.F, h.N, h.U, h.S))
    return obs

def cap(v):
    """Snow on a bough's end: a soft heap, flat below, radius 1, .6 high."""
    obs = []
    for sub in (2, 1):
        h = Heap(); h.core(1, sub, .8, .6, sy=1, wob=.04 if sub > 1 else 0, seed=2)
        P = [(x, y, z * .62 if z > 0 else z * .16) for x, y, z in h.P]; obs.append(build(v, 'cap', P, h.F, h.N, h.U, h.S))
    return obs + [obs[1], obs[1]]

def ball(v):
    obs = []
    for sub in (2, 1):
        h = Heap(); h.core(1, sub, .7, .8, seed=2); obs.append(build(v, 'ball', h.P, h.F, h.N, h.U, h.S))
    return obs + [obs[1], obs[1]]

def block(v):
    """A length of clipped hedge: 1 long (its ends open, so lengths stand end to end), 1 high, 1 deep, its shoulders round, in courses of leaves."""
    obs = []; K = .84
    def sect(steps, k):   # (y across, z up, its normal) from the foot of one side over the top to the other's
        P = [(-.5 * k, -.04, -1, .0), (-.5 * k, .40, -1, .05)]; q = .20
        for i in range(steps + 1): a = math.pi - i / steps * math.pi / 2; P.append(((-.5 + q + math.cos(a) * q) * k, (1 - q + math.sin(a) * q) * (1 - (1 - k) * .5), math.cos(a), math.sin(a)))
        return P + [(-y, z, -a, b) for y, z, a, b in reversed(P)]
    for rows, per, seg, steps in ((5, 4, 1, 2), (3, 3, 1, 1), (0, 0, 4, 2), (0, 0, 1, 1)):
        h = Heap(); r = random.Random(9); S = sect(steps, K if rows else 1); ids = []
        for i in range(seg + 1): ids.append([h.vert((-.5 + i / seg, y, z), (0, a, b), .25 if rows else (.2 + .5 * ((i + j) % 2)), r.random(), (.42 if rows else .62 + .38 * z)) for j, (y, z, a, b) in enumerate(S)])
        for a, b in zip(ids, ids[1:]):
            for j in range(len(S) - 1): h.F.append((a[j], b[j], b[j + 1], a[j + 1]))
        for e, C in ((-1, ids[0]), (1, ids[-1])):   # (its two ends)
            I2 = [h.vert(h.P[i], (e, 0, 0), .3, .5, .55) for i in C]
            for j in range(1, len(I2) - 1): h.F.append((I2[0], I2[j + 1], I2[j]) if e > 0 else (I2[0], I2[j], I2[j + 1]))
        for e in (-1, 1):
            for k in range(rows):
                for i in range(per):
                    x = max(-.40, min(.40, -.5 + (i + .5 * (k % 2) + .25) / per + r.uniform(-.04, .04))); L = 1.55 / rows; z = 1.02 - k / rows * .92; out = Vector((r.uniform(-.1, .1), e, .30 if k == 0 else .12))
                    h.leaf(Vector((x, e * (.40 if k else .34), z)), Vector((r.uniform(-.2, .2), e * (.35 if k == 0 else .10), -1)), out, L, .72 / per, 3 if rows > 3 else 2, .2, .09, r.random(), soft=.5, bow=.09, sh0=.5)
        for k in range(3 if rows > 3 else 2 if rows else 0):
            m = per
            for i in range(m): x = -.5 + (i + .5 * (k % 2) + .25) / m; y = (k / (2 if rows > 3 else 1) - .5) * .62; h.leaf(Vector((max(-.38, min(.38, x)), y * .55, .95)), Vector((r.uniform(-.35, .35), (1 if y > .01 else -1 if y < -.01 else r.choice((-1, 1))), .0)), Vector((0, y * .5, 1)), .34, .62 / m, 3 if rows > 3 else 2, .1, .05, r.random(), soft=.5, bow=.08, sh0=.66)
        obs.append(build(v, 'block', h.P, h.F, h.N, h.U, h.S))
    return obs

MODELS = { 'crown.block': block, 'crown.round': mass(0, 42, .62, .33, 1), 'crown.point': mass(1, 44, .62, .27, 2), 'crown.skirt': skirt, 'crown.lock': lock, 'crown.flame': flame, 'crown.cap': cap, 'crown.ball': ball }
