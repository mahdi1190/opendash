"""What crowns are made of (src/vale3d/30b-crowns.js): one mass of leaves, a conifer's skirt, a willow's lock, a flame, a cap of snow, a fruit.
A mass is a cloud of round puffs of all sizes, so its edge is scalloped and the light on it steps from puff to puff. u: 0 where a puff sinks in, 1 on its top; v: a number of the puff's own.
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

def puffs(n, seed, rings, core, g=lambda p: p, W=.60, soft=.62):
    """A cloud: a ball with n round puffs of all sizes set into it, each a dome that sinks into its neighbours, so every edge is a scallop; then bent into shape by g.
    rings: how many points on each ring of a puff from its middle out; core: how fine the ball beneath is. u of a vert: 0 where a puff sinks in .. 1 on its top; v: the puff's own number."""
    h = Heap(); r = random.Random(seed); D = [(d + Vector((r.uniform(-.12, .12), r.uniform(-.12, .12), r.uniform(-.12, .12)))).normalized() for d in fib(n, seed, .2)]; e = 1e-3
    def bent(p, no):
        no = no.normalized(); t = no.orthogonal().normalized(); w = no.cross(t); q = g(p); N = (g(p + t * e) - q).cross(g(p + w * e) - q); return q, (N if N.length > 1e-12 else no)
    c = Heap(); c.core(.80, core, .5, .0)
    for p, s in zip(c.P, c.S): q, N = bent(Vector(p), Vector(p)); h.vert(q, N, 0, .5, s)
    h.F += c.F
    for i, d in enumerate(D):
        own = r.random(); k = (1.12 if i % 3 == 0 else 1 if i % 3 == 1 else .88) * r.uniform(.96, 1.04); rho = W * k; mid = d * (1.03 - rho)
        if d.z < -.9: continue
        up = (Vector((0, 0, 1)) - d * d.z); up = up.normalized() if up.length > .05 else Vector((1, 0, 0)); sd = up.cross(d).normalized()
        def at(q, a):
            w = q * 1.62; n = d * math.cos(w) + (sd * math.cos(a) + up * math.sin(a)) * math.sin(w); return n, mid + n * rho
        def vert(q, a):
            n, p = at(q, a); m = p.normalized(); P, N = bent(p, n * soft + m * (1 - soft)); sunk = max(0, min(1, (p.length - .70) / .24))   # (how far it stands out of the rest)
            return h.vert(P, N, sunk, own, (.58 + .42 * sunk) * (.84 + .16 * (m.z * .5 + .5)))
        a0 = r.uniform(0, 1); R1 = [vert(0, 0)]; was = None
        for ri, m in enumerate(rings):
            q = 1 if ri == len(rings) - 1 else [.36, .68][ri] if len(rings) > 2 else .52; row = [vert(q, a0 + i / m * TAU) for i in range(m)]
            if was is None: h.F += [(R1[0], row[i], row[(i + 1) % m]) for i in range(m)]
            elif len(was) == m:
                for i in range(m): h.F += [(was[i], row[i], row[(i + 1) % m]), (was[i], row[(i + 1) % m], was[(i + 1) % m])]
            else:   # twice as many points as the ring inside it
                for i in range(len(was)): a, b = was[i], was[(i + 1) % len(was)]; o0, o1, o2 = row[2 * i], row[2 * i + 1], row[(2 * i + 2) % m]; h.F += [(a, o0, o1), (a, o1, b), (b, o1, o2)]
            was = row
    return h

def rough(n, seed, W, g, sub, soft=.62):
    """The same cloud from further off: one closed skin of few triangles drawn over the very same puffs."""
    h = Heap(); c = Heap(); c.core(1, sub); r = random.Random(seed); D = [(d + Vector((r.uniform(-.12, .12), r.uniform(-.12, .12), r.uniform(-.12, .12)))).normalized() for d in fib(n, seed, .2)]; B = []; e = 1e-3
    for i, d in enumerate(D): own = r.random(); rho = W * (1.12 if i % 3 == 0 else 1 if i % 3 == 1 else .88) * r.uniform(.96, 1.04); r.uniform(0, 1); B.append((d * (1.03 - rho), rho, own))
    for p in c.P:
        m = Vector(p).normalized(); best = (.80, m, .5)
        for q, rho, own in B:
            b = m.dot(q); k = rho * rho - q.length_squared + b * b
            if k > 0 and b + math.sqrt(k) > best[0]: R = b + math.sqrt(k); best = (R, (m * R - q) / rho, own)
        R, n, own = best; q = g(m * R); n = (n * soft + m * (1 - soft)).normalized(); t = n.orthogonal().normalized(); w = n.cross(t); N = (g(m * R + t * e) - q).cross(g(m * R + w * e) - q); u = max(0, min(1, (R - .70) / .30)); h.vert(q, N, u, own, (.58 + .42 * u) * (.84 + .16 * (m.z * .5 + .5)))
    h.F = c.F; return h

def sizes(kind, L, g):
    def make(v):
        obs = []
        for n, seed, rings, core, W in L: h = puffs(n, seed, rings, core, g, W) if rings else rough(n, seed, W, g, core); obs.append(build(v, kind, h.P, h.F, h.N, h.U, h.S))
        h = Heap(); h.core(1, 1, .72, .5, seed=2); obs.append(build(v, kind, [g(Vector(p)) for p in h.P], h.F, h.N, h.U, h.S)); return obs
    return make

def egg(p):   # a round mass drawn up to a blunt point
    z = p.z; k = 1 - .30 * max(-.3, z) - .10 * z * z; return Vector((p.x * k, p.y * k, z * (1.16 if z > 0 else .92)))
def candle(p):   # 1 tall, .5 at its widest, a third of the way up
    L = p.length or 1; t = max(0, min(1, .5 + .5 * p.z / L)); f = .5 * math.sin(math.pi * min(1, (.06 + .94 * t) ** .74)) ** .8 if t < 1 else 0; q = math.hypot(p.x, p.y) or 1e-6; w = f * L * min(1, q / L * 6); return Vector((p.x / q * w, p.y / q * w, .5 + .5 * p.z))
def brick(p):   # a length of clipped hedge: 1 long and a little over, 1 high from the ground, 1 deep
    L = p.length or 1; d = p / L; e = 5.5; k = (abs(d.x) ** e + abs(d.y) ** e + abs(d.z) ** e) ** (-1 / e); return Vector((d.x * k * L * .53, d.y * k * L * .5, .5 + d.z * k * L * .5))

def skirt(v):
    """One tier of a fir: a bell from its top at z 1 to its hem at 0, radius 1 there, the hem in broad round tongues."""
    obs = []
    for m, seg, rings in ((9, 4, 4), (8, 2, 2), (7, 2, 1), (5, 2, 1)):
        h = Heap(); r = random.Random(5); n = m * seg; own = [r.random() for _ in range(m)]; size = [r.uniform(.93, 1.07) for _ in range(m)]
        def at(a, t):   # the point of the bell at a turns round, t down the slope; how far from the crease
            f = (a * m) % 1 * 2 - 1; j = int(a * m) % m; b = math.sqrt(max(0, 1 - f * f)); k = t ** 1.6; q = (.06 + .94 * t ** 1.15) * (1 + k * (.17 * b * size[j] - .15)); z = 1 - t * .93 + .10 * t * t + k * (.15 * (1 - b) - .02) - k * .06 * b; an = (a + r0) * TAU
            return Vector((math.cos(an) * q, math.sin(an) * q, z)), b, j
        r0 = .03; ids = []
        for k in range(rings + 1):
            t = k / rings; row = []
            for i in range(n):
                a = i / n; p, b, j = at(a, max(t, .02)); e = 1e-3; tu = at(a + e, max(t, .02))[0] - at(a - e, max(t, .02))[0]; tv = at(a, min(1, max(t, .02) + .02))[0] - at(a, max(.01, t - .02))[0]; N = tv.cross(tu); N = N if N.z > 0 else -N; o = Vector((p.x, p.y, 0)); o = o.normalized() if o.length > 1e-6 else Vector((0, 0, 1)); N = (N.normalized() * .75 + (o * .6 + Vector((0, 0, .8))) * .25).normalized()
                row.append(h.vert(p, N, (.35 + .65 * b) * t ** .5 if t else .4, own[j], (.58 + .42 * b) * (.60 + .40 * t)))
            ids.append(row)
        for a, b in zip(ids, ids[1:]):
            for i in range(n): h.F.append((a[i], b[i], b[(i + 1) % n], a[(i + 1) % n]))
        u = h.vert((0, 0, .34), (0, 0, -1), 0, .5, .34); hem = [h.vert(h.P[i], (h.P[i][0] * .3, h.P[i][1] * .3, -1), .1, .5, .42) for i in ids[-1]]
        for i in range(n): h.F.append((hem[(i + 1) % n], hem[i], u))
        obs.append(build(v, 'skirt', h.P, h.F, h.N, h.U, h.S))
    return obs

def lock(v):
    """A willow's lock: a sheaf of long leaves that hangs from z 0 to -1, .3 or so wide, bellied outward (toward -y)."""
    obs = []
    for n, rows in ((11, 4), (8, 3), (5, 2), (2, 1)):
        h = Heap(); r = random.Random(3)
        for i in range(n):
            t = i / max(1, n - 1); a = (t - .5) * 2.6; e = Vector((math.sin(a), -math.cos(a), 0)); L = 1 - .34 * abs(t - .5) * 2 - r.uniform(0, .12); I = []; w = .30 / n * 2.1 if n > 2 else .22
            c = r.random(); s = Vector((math.cos(a), math.sin(a), 0))
            for k in range(rows + 1):
                q = k / rows; b = .13 + .13 * math.sin(math.pi * min(1, q * .8 + .1)); p = e * b + Vector((0, 0, -L * q)); ww = w * (.62 + .42 * math.sin(math.pi * min(1, .15 + q * .7)));
                if k == rows: I.append([h.vert(p, e + Vector((0, 0, .1)), 1, c, 1)])
                else: I.append([h.vert(p + s * ww * f - e * abs(f) * .02, e + s * f * .5 + Vector((0, 0, .45 * (1 - q))), q, c, .60 + .40 * q) for f in (-1, 1)])
            for a1, b1 in zip(I, I[1:]): h.F.append((a1[0], a1[1], b1[1], b1[0]) if len(b1) > 1 else (a1[0], a1[1], b1[0]))
        obs.append(build(v, 'lock', h.P, h.F, h.N, h.U, h.S))
    return obs

def cap(v):
    """Snow on a bough's end: a soft heap, flat below, radius 1, .6 high."""
    obs = []
    for sub in (2, 1):
        h = Heap(); h.core(1, sub, .8, .6, sy=1, wob=.04 if sub > 1 else 0, seed=2)
        P = [(x, y, z * .80 if z > 0 else z * .22) for x, y, z in h.P]; obs.append(build(v, 'cap', P, h.F, h.N, h.U, h.S))
    return obs + [obs[1], obs[1]]

def ball(v):
    obs = []
    for sub in (2, 1):
        h = Heap(); h.core(1, sub, .7, .8, seed=2); obs.append(build(v, 'ball', h.P, h.F, h.N, h.U, h.S))
    return obs + [obs[1], obs[1]]

MODELS = {
    'crown.round': sizes('round', ((14, 1, (6, 12, 12), 1, .50), (14, 1, (6, 6), 1, .50), (14, 1, 0, 2, .50)), lambda p: p), 'crown.point': sizes('point', ((14, 2, (6, 12, 12), 1, .50), (14, 2, (6, 6), 1, .50), (14, 2, 0, 2, .50)), egg),
    'crown.flame': sizes('flame', ((21, 3, (6, 12, 12), 1, .43), (21, 3, (6, 6), 1, .43), (21, 3, 0, 2, .43)), candle), 'crown.block': sizes('block', ((20, 4, (6, 12, 12), 2, .44), (20, 4, (6, 6), 2, .44), (20, 4, 0, 2, .44)), brick),
    'crown.skirt': skirt, 'crown.lock': lock, 'crown.cap': cap, 'crown.ball': ball }
