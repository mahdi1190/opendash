"""Models for the garden, made in Blender and packed into assets/garden/vale-models.bin.

  blender -b --factory-startup --python-exit-code 1 --python tools/blender/vale.py [-- name ...] [--sheet out.png]
  (no names: every recipe; the pack keeps the models you did not name)

A recipe is a file tools/blender/models/<set>.py with a dict MODELS = { 'set.name': function }. The function gets this module (v), an
empty scene, and returns the object (or a list, joined). Rules:
  - y is up and +z is the front IN THE GAME; model in Blender as usual (z up, front toward -y). 1 unit = 1 cell. The origin stays the origin.
  - every material slot becomes a part named after the material: the game gives each part its colour (or a pattern, or a weave) by that name.
  - shade smooth or by angle: the corner normals are kept. Modifiers are applied. Shade baked with v.shade(ob) rides along as one number a corner.
  - v.sizes(ob, near, mid, far) in place of returning one object gives levels of detail: '<name>', '<name>~1', '<name>~2'.
"""
import bpy, bmesh, sys, os, json, math, struct, importlib.util, random
from mathutils import Vector, Matrix, noise
from mathutils.bvhtree import BVHTree

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
PACK = os.path.join(ROOT, 'assets', 'garden', 'models')
v = sys.modules[__name__]

# ---------------------------------------------------------------- making things
def clear():
    bpy.ops.wm.read_factory_settings(use_empty=True)

def mat(name, colour=(.8, .8, .8)):
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    m.diffuse_color = (*colour[:3], 1)
    return m

def link(name, me):
    ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob); return ob

def mesh(name, verts, faces, material=None):
    me = bpy.data.meshes.new(name); me.from_pydata(verts, [], faces); me.update(); ob = link(name, me)
    if material: me.materials.append(mat(material))
    return ob

def paint(ob, name, colour=(.8, .8, .8)):
    ob.data.materials.clear(); ob.data.materials.append(mat(name, colour)); return ob

def use(ob):
    bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); bpy.context.view_layer.objects.active = ob; return ob

def apply(ob):
    use(ob); bpy.ops.object.convert(target='MESH'); return ob

def mod(ob, kind, **k):
    m = ob.modifiers.new(kind.lower(), kind)
    for a, b in k.items(): setattr(m, a, b)
    return m

def join(obs):
    obs = [apply(o) for o in obs]; bpy.ops.object.select_all(action='DESELECT')
    for o in obs: o.select_set(True)
    bpy.context.view_layer.objects.active = obs[0]
    if len(obs) > 1: bpy.ops.object.join()
    return bpy.context.view_layer.objects.active

def smooth(ob, angle=180):
    """Smooth, but an edge sharper than the angle stays an edge."""
    use(apply(ob)); bpy.ops.object.shade_smooth_by_angle(angle=math.radians(angle)) if angle < 180 else bpy.ops.object.shade_smooth(); return ob

def remesh(ob, size, smooth_steps=4):
    """Melts what overlaps into one skin (balls into a head, trunk into roots). Follow with v.decimate or v.quads."""
    mod(ob, 'REMESH', mode='VOXEL', voxel_size=size); mod(ob, 'SMOOTH', iterations=smooth_steps, factor=.5); return apply(ob)

def decimate(ob, triangles):
    apply(ob); n = sum(len(p.vertices) - 2 for p in ob.data.polygons)
    if n > triangles: mod(ob, 'DECIMATE', ratio=triangles / n); apply(ob)
    return ob

def copy(ob):
    c = ob.copy(); c.data = ob.data.copy(); bpy.context.scene.collection.objects.link(c); return c

def sizes(ob, *triangles):
    """One model in several sizes: levels(ob, 1200, 400, 90) -> near, mid, far."""
    return [decimate(copy(ob), t) for t in triangles]

def shade(ob, reach=.6, rays=40, floor=.35, ground=True):
    """Soft shade in the hollows, one number a corner (attribute 'shade', 1 = open)."""
    apply(ob); me = ob.data; bm = bmesh.new(); bm.from_mesh(me); tree = BVHTree.FromBMesh(bm); rnd = random.Random(7); dirs = []
    while len(dirs) < rays:
        d = Vector((rnd.uniform(-1, 1), rnd.uniform(-1, 1), rnd.uniform(-1, 1)))
        if .1 < d.length < 1: dirs.append(d.normalized())
    at = me.attributes.get('shade') or me.attributes.new('shade', 'FLOAT', 'POINT')
    for i, p in enumerate(me.vertices):
        hit = 0; o = p.co + p.normal * .004
        for d in dirs:
            if d.dot(p.normal) < 0: d = -d
            r = tree.ray_cast(o, d, reach)
            if r[0] is not None: hit += 1 - r[3] / reach
            elif ground and d.z < 0 and o.z + d.z * reach < 0: hit += .5
        at.data[i].value = max(floor, 1 - 1.25 * hit / rays)
    bm.free(); return ob

# ---------------------------------------------------------------- packing
def packed(name, ob):
    ob = apply(ob); me = ob.data; me.transform(ob.matrix_world); ob.matrix_world = Matrix(); me.calc_loop_triangles()
    nor = me.corner_normals; at = me.attributes.get('shade'); uv = me.uv_layers.active
    names = [m.name if m else 'x' for m in me.materials] or ['x']; parts = {}
    for t in me.loop_triangles:
        n = names[min(t.material_index, len(names) - 1)]; p = parts.setdefault(n, dict(P=[], N=[], S=[], U=[], I=[], at={}))
        for l, i in zip(t.loops, t.vertices):
            c = me.vertices[i].co; q = nor[l].vector; u = uv.data[l].uv if uv else (0, 0)
            key = (i, round(q.x, 2), round(q.y, 2), round(q.z, 2), round(u[0], 4), round(u[1], 4)); k = p['at'].get(key)
            if k is None:
                k = p['at'][key] = len(p['P']) // 3; p['P'] += [c.x, c.z, -c.y]; p['N'] += [q.x, q.z, -q.y]; p['S'].append(at.data[i].value if at else 1); p['U'] += [u[0], u[1]]
            p['I'].append(k)
    out, blob = [], bytearray()
    for n, p in parts.items():
        lo = [min(p['P'][a::3]) for a in range(3)]; hi = [max(p['P'][a::3]) for a in range(3)]; size = max(1e-6, max(h - l for h, l in zip(hi, lo))); nv = len(p['S']); wide = nv > 65535
        assert not wide, f'{name}/{n}: more than 65535 corners'
        at0 = len(blob); blob += struct.pack(f'<{nv * 3}H', *[min(65535, max(0, round((x - lo[i % 3]) / size * 65535))) for i, x in enumerate(p['P'])])
        blob += struct.pack(f'<{len(p["I"])}H', *p['I']); has = bool(uv)
        if has: blob += struct.pack(f'<{nv * 2}H', *[min(65535, max(0, round(x * 65535))) for x in p['U']])
        blob += struct.pack(f'<{nv * 3}b', *[max(-127, min(127, round(x * 127))) for x in p['N']]); blob += struct.pack(f'<{nv}B', *[max(0, min(255, round(x * 255))) for x in p['S']])
        while len(blob) % 4: blob.append(0)
        out.append(dict(n=n, at=at0, v=nv, i=len(p['I']), lo=[round(x, 5) for x in lo], k=round(size, 6), uv=1 if has else 0))
    return dict(name=name, parts=out), bytes(blob)

def write(name, ob):
    """One file a model (so two people never touch the same bytes); lib/garden-models.mjs joins them."""
    head, blob = packed(name, ob); j = json.dumps(head, separators=(',', ':')).encode()
    while (len(j) + 4) % 4: j += b' '
    os.makedirs(PACK, exist_ok=True)
    with open(os.path.join(PACK, name + '.vm'), 'wb') as f: f.write(struct.pack('<I', len(j)) + j + blob)
    print(f'[vale] {name}: {sum(p["i"] for p in head["parts"]) // 3} triangles, {len(blob)} bytes, parts {[p["n"] for p in head["parts"]]}')

def picture(path, ob, w=900, h=900, yaw=30, pitch=15):
    """A quick look at one model (Workbench, its material colours)."""
    s = bpy.context.scene; s.render.engine = 'BLENDER_WORKBENCH'; s.display.shading.light = 'STUDIO'; s.display.shading.color_type = 'MATERIAL'; s.display.shading.show_cavity = True
    pts = [ob.matrix_world @ Vector(c) for c in ob.bound_box]; mid = sum(pts, Vector()) / 8; r = max((p - mid).length for p in pts)
    cam = bpy.data.objects.new('eye', bpy.data.cameras.new('eye')); s.collection.objects.link(cam); cam.data.type = 'ORTHO'; cam.data.ortho_scale = r * 2.1; a, b = math.radians(yaw), math.radians(pitch)
    d = Vector((math.sin(a) * math.cos(b), -math.cos(a) * math.cos(b), math.sin(b))); cam.location = mid + d * r * 4; cam.rotation_euler = (-d).to_track_quat('-Z', 'Y').to_euler(); s.camera = cam
    s.world = s.world or bpy.data.worlds.new('w'); s.render.resolution_x = w; s.render.resolution_y = h; s.render.filepath = os.path.abspath(path); s.render.image_settings.file_format = 'PNG'; bpy.ops.render.render(write_still=True); bpy.data.objects.remove(cam)

def main():
    args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []; pics = None
    if '--pics' in args: i = args.index('--pics'); pics = args[i + 1]; del args[i:i + 2]
    d = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'models'); sys.path.insert(0, d); seen = 0
    for f in sorted(os.listdir(d)):
        if not f.endswith('.py') or f.startswith('_'): continue
        src = open(os.path.join(d, f), encoding='utf-8').read()
        if args and not any(repr(a)[1:-1].split('.')[0] in src for a in args): continue
        spec = importlib.util.spec_from_file_location(f[:-3], os.path.join(d, f)); m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
        for name, make in m.MODELS.items():
            if args and not any(name == a or (a.endswith('*') and name.startswith(a[:-1])) for a in args): continue
            clear(); random.seed(name); got = make(v); obs = got if isinstance(got, list) else [got]; seen += 1
            for i, ob in enumerate(obs):
                n = name + (f'~{i}' if i else ''); write(n, ob)
                if pics and not i:
                    os.makedirs(pics, exist_ok=True)
                    for o in list(bpy.context.scene.objects): o.hide_render = o is not ob
                    picture(os.path.join(pics, name + '.png'), ob)
    if not seen: raise SystemExit('no recipe has that name')

if __name__ == '__main__': sys.modules['vale'] = v; main()
