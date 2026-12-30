"""The great fountain's bronzes: the fish on the top who has seen the rates bill, and the otter who holds the bowl up (there are three of her)."""
import math, importlib.util, pathlib
_s = importlib.util.spec_from_file_location('stone_bits', pathlib.Path(__file__).with_name('stone.py')); _b = importlib.util.module_from_spec(_s); _s.loader.exec_module(_b)
ball, limb, outline = _b.ball, _b.limb, _b.outline

def tone(v, ob, m): return v.smooth(v.paint(v.apply(ob), m), 60)

def fish(v):
    """Plump, standing on its tail in a slow S, its mouth an O to the sky. 0 is the floor of the bowl, the mouth at 1.5."""
    S = [(0, 0, .30, .075), (.05, -.05, .42, .105), (.085, -.05, .56, .17), (.06, .0, .74, .235), (0, .04, .93, .262), (-.05, .04, 1.11, .245), (-.06, .0, 1.27, .20), (-.045, -.02, 1.39, .15), (-.04, -.03, 1.47, .115)]; P = []
    for (x, y, z, r), (X, Y, Z, R) in zip(S, S[1:]): P += [ball(v, x + (X - x) * t / 3, y + (Y - y) * t / 3, z + (Z - z) * t / 3, (r + (R - r) * t / 3) * .92, r + (R - r) * t / 3) for t in range(3)]
    P += limb(v, (0, 0, .30), (.0, .0, .13), .08, .12, 3); ob = v.join(P); v.remesh(ob, .02, 5); v.smooth(v.decimate(v.paint(ob, 'fish'), 900)); more = [ob]
    # (the tail: two broad leaves on the floor, their tips up)
    for s in (-1, 1): more.append(v.smooth(outline(v, [(s * a, b) for a, b in [(0, .33), (.1, .33), (.24, .42), (.37, .56), (.41, .50), (.39, .34), (.30, .18), (.15, .12), (0, .14)]], -.045, .045, 'fin', .03), 50))
    for s in (-1, 1): f = outline(v, [(s * a, b) for a, b in [(.17, .92), (.30, 1.02), (.43, 1.04), (.46, .95), (.42, .82), (.32, .73), (.2, .74)]], -.04, .02, 'fin', .022); more.append(v.smooth(f, 50))
    d = outline(v, [(a, b) for a, b in [(-.2, .58), (-.34, .72), (-.40, .92), (-.36, 1.1), (-.22, 1.22), (-.1, 1.1), (-.1, .7)]], -.03, .03, 'fin', .02); v.use(d); import bpy; d.rotation_euler = (0, 0, -math.pi / 2); bpy.ops.object.transform_apply(rotation=True); d.location = (0, .0, 0); more.append(v.smooth(d, 50))
    # (lips, eyes and one fold over each eye: it is not pleased)
    bpy.ops.mesh.primitive_torus_add(major_segments=16, minor_segments=8, major_radius=.085, minor_radius=.042, location=(-.04, -.03, 1.505)); more.append(tone(v, bpy.context.object, 'fin'))
    m = ball(v, -.04, -.03, 1.495, .075, .075, .02); more.append(tone(v, m, 'dark'))
    for s in (-1, 1):
        e = ball(v, -.055 + s * .165, -.10, 1.30, .07, .07, .075); more.append(tone(v, e, 'eye')); p = ball(v, -.055 + s * .20, -.145, 1.305, .034, .034, .04); more.append(tone(v, p, 'dark')); b = ball(v, -.055 + s * .165, -.11, 1.365, .088, .08, .03, (0, s * .35, 0)); more.append(tone(v, b, 'fish'))
    for r, (z, n, q) in enumerate([(.66, 3, .245), (.80, 4, .27), (.94, 3, .285)]):
        for i in range(n): a = (i - (n - 1) / 2) * .42; m = ball(v, .06 - r * .035 + math.sin(a) * q * .84, .01 - math.cos(a) * q * .84, z, .055, .03, .05, (0, 0, a)); more.append(tone(v, v.decimate(m, 60), 'fin'))
    return v.sizes(v.shade(v.join(more), .45), 2100, 700, 190)

def otter(v):
    """An otter on her hind feet with both paws over her head, flat under the bowl. Feet at 0, paws at 1.43."""
    P = [ball(v, 0, .0, .34, .205, .185, .27), ball(v, 0, .01, .62, .175, .16, .22), ball(v, 0, -.015, .93, .165, .155, .145), ball(v, 0, -.135, .90, .088, .085, .068)]
    for s in (-1, 1):
        P += [ball(v, s * .115, -.10, .05, .08, .13, .05), ball(v, s * .12, -.02, .17, .1, .12, .14), ball(v, s * .135, .02, 1.035, .045, .035, .045)]
        P += limb(v, (s * .14, .0, .74), (s * .275, -.03, 1.0), .082, .072, 9) + limb(v, (s * .275, -.03, 1.0), (s * .20, -.05, 1.36), .072, .066, 12) + [ball(v, s * .2, -.06, 1.385, .08, .085, .045)]
    P += limb(v, (.0, .12, .2), (.2, .16, .07), .1, .085, 4) + limb(v, (.2, .16, .07), (.40, .02, .06), .085, .045, 6)
    ob = v.join(P); v.remesh(ob, .018, 5); v.smooth(v.decimate(v.paint(ob, 'fish'), 1300)); more = [ob, tone(v, ball(v, 0, -.222, .925, .034, .026, .026), 'dark'), tone(v, ball(v, 0, -.125, .50, .125, .08, .21), 'fin')]
    for s in (-1, 1): more.append(tone(v, ball(v, s * .07, -.148, .985, .024, .02, .028), 'dark'))
    # (a sash, for the occasion)
    import bpy; bpy.ops.mesh.primitive_torus_add(major_segments=18, minor_segments=6, major_radius=.172, minor_radius=.036, location=(0, 0, .60), rotation=(0, .3, 0)); t = bpy.context.object; t.scale = (1.02, .95, 1.5); more.append(tone(v, t, 'sash'))
    return v.sizes(v.shade(v.join(more), .45), 1700, 560, 150)

MODELS = {'fount.fish': fish, 'fount.otter': otter}
