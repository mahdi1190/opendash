"""How a recipe looks (files that begin with _ are not run)."""
def rock(v):
    import bpy
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=4, radius=.5, location=(0, 0, .3)); ob = bpy.context.object
    t = bpy.data.textures.new('t', 'VORONOI'); t.noise_scale = .6
    v.mod(ob, 'DISPLACE', texture=t, strength=.25, texture_coords='GLOBAL'); v.paint(ob, 'stone', (.6, .6, .58))
    v.smooth(v.shade(v.decimate(ob, 400)), 40); return ob
MODELS = {'example.rock': rock}
