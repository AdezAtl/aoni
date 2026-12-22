"""
Aoni Security Systems - procedural drone models for Blender (4.2 or newer, tested on 5.0).

Builds two aircraft from scratch, with real materials and image textures that
survive glTF export:

  Overwatch  - surveillance VTOL quad-plane: 2.15 m wingspan, twin carbon booms
               with four lift motors, rear pusher, solar cells on the wing,
               stabilised camera gimbal in the nose.
  Response   - 10-inch long-range FPV quad on a 450 mm squashed-X carbon frame:
               unibody arms, exposed flight stack on standoffs, tilted camera in a
               carbon cage, strapped 6S pack, VTX and receiver antennas on a TPU
               mount, GPS, and a compact payload release under the belly.

How to run
----------
Inside Blender: open the Scripting tab, load this file, press Run Script.
Both drones are built side by side in a fresh scene.

From a terminal (no window):
    blender --background --python aoni_drones.py -- --which both --out ./build
    blender --background --python aoni_drones.py -- --which overwatch --out ./build --render

Options after "--":
    --which overwatch|response|both   what to build (default both)
    --out DIR                         export a .glb per drone into DIR
    --render                          also render studio shots into DIR (Cycles)
    --samples N                       Cycles samples for renders (default 96)

Units are metres. Blender's Z is up and each aircraft's nose points along -Y.
"""

import math
import os
import sys

import bpy
import bmesh
import numpy as np
from mathutils import Matrix, Vector

# --------------------------------------------------------------------------
# Scene helpers
# --------------------------------------------------------------------------


def reset_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.unit_settings.system = 'METRIC'
    return scene


def new_collection(name):
    col = bpy.data.collections.new(name)
    bpy.context.scene.collection.children.link(col)
    return col


def link(obj, col):
    for c in obj.users_collection:
        c.objects.unlink(obj)
    col.objects.link(obj)
    return obj


def mesh_object(name, verts, faces, col, mat=None, smooth=True, sharp_angle=40):
    me = bpy.data.meshes.new(name)
    me.from_pydata([tuple(v) for v in verts], [], [tuple(f) for f in faces])
    me.validate()
    me.update()
    obj = bpy.data.objects.new(name, me)
    col.objects.link(obj)
    if mat:
        me.materials.append(mat)
    if smooth:
        shade(obj, sharp_angle)
    return obj


def shade(obj, angle=40):
    me = obj.data
    me.shade_smooth()
    if hasattr(me, 'set_sharp_from_angle'):
        me.set_sharp_from_angle(angle=math.radians(angle))


def set_mat(obj, mat):
    obj.data.materials.clear()
    obj.data.materials.append(mat)
    return obj


def add_mod(obj, kind, **props):
    m = obj.modifiers.new(kind.lower(), kind)
    for k, v in props.items():
        setattr(m, k, v)
    return m


def bevel(obj, width=0.002, segments=2, angle=35):
    add_mod(obj, 'BEVEL', width=width, segments=segments, limit_method='ANGLE',
            angle_limit=math.radians(angle), harden_normals=False)
    return obj


def subsurf(obj, levels=2):
    add_mod(obj, 'SUBSURF', levels=levels, render_levels=levels)
    return obj


def apply_all(obj):
    bpy.context.view_layer.objects.active = obj
    for m in list(obj.modifiers):
        with bpy.context.temp_override(object=obj, active_object=obj):
            bpy.ops.object.modifier_apply(modifier=m.name)


def transform(obj, loc=(0, 0, 0), rot=(0, 0, 0), scale=None):
    obj.location = loc
    obj.rotation_euler = rot
    if scale is not None:
        obj.scale = scale
    return obj


def bake_transform(obj):
    """Apply location/rotation/scale into the mesh."""
    obj.data.transform(obj.matrix_basis)
    obj.matrix_basis = Matrix.Identity(4)


def prim(kind, col, name, mat=None, **kw):
    ops = {
        'cyl': bpy.ops.mesh.primitive_cylinder_add,
        'sphere': bpy.ops.mesh.primitive_uv_sphere_add,
        'cube': bpy.ops.mesh.primitive_cube_add,
        'torus': bpy.ops.mesh.primitive_torus_add,
        'cone': bpy.ops.mesh.primitive_cone_add,
    }
    ops[kind](**kw)
    obj = bpy.context.active_object
    obj.name = name
    obj.data.name = name
    link(obj, col)
    if mat:
        set_mat(obj, mat)
    return obj


def tube(col, name, p0, p1, radius, mat, verts=24, smooth=True):
    """Cylinder from point p0 to point p1."""
    p0, p1 = Vector(p0), Vector(p1)
    d = p1 - p0
    obj = prim('cyl', col, name, mat, vertices=verts, radius=radius, depth=d.length)
    obj.location = (p0 + p1) / 2
    obj.rotation_euler = d.to_track_quat('Z', 'Y').to_euler()
    bake_transform(obj)
    if smooth:
        shade(obj, 50)
    return obj


def join(objs, name):
    objs = [o for o in objs if o]
    ctx = {'active_object': objs[0], 'selected_editable_objects': objs, 'object': objs[0]}
    with bpy.context.temp_override(**ctx):
        bpy.ops.object.join()
    objs[0].name = name
    return objs[0]


def boolean(target, cutter, op='DIFFERENCE'):
    m = target.modifiers.new('bool', 'BOOLEAN')
    m.operation = op
    m.object = cutter
    m.solver = 'EXACT'
    apply_all(target)
    bpy.data.objects.remove(cutter, do_unlink=True)


def text_mesh(col, name, body, size, mat, loc, rot, extrude=0.0004, font_weight='BOLD'):
    """Flat lettering converted to a mesh so it exports to glTF."""
    cu = bpy.data.curves.new(name, 'FONT')
    cu.body = body
    cu.size = size
    cu.extrude = extrude
    cu.align_x = 'CENTER'
    cu.align_y = 'CENTER'
    cu.space_character = 1.15
    o = bpy.data.objects.new(name, cu)
    col.objects.link(o)
    o.location = loc
    o.rotation_euler = rot
    bpy.context.view_layer.update()
    deps = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(o.evaluated_get(deps))
    mo = bpy.data.objects.new(name, me)
    col.objects.link(mo)
    mo.matrix_world = o.matrix_world
    bpy.data.objects.remove(o)
    bake_transform(mo)
    set_mat(mo, mat)
    return mo


def surface_strip(col, name, pts_a, pts_b, mat):
    """Thin quad strip between two point rows (panel lines, hinge gaps)."""
    n = len(pts_a)
    verts = list(pts_a) + list(pts_b)
    faces = [(i, i + 1, n + i + 1, n + i) for i in range(n - 1)]
    return mesh_object(name, verts, faces, col, mat, smooth=False)


def cube_uv(obj, size):
    """Box-project UVs so textures keep a real-world scale (size = metres per tile)."""
    me = obj.data
    bm = bmesh.new()
    bm.from_mesh(me)
    uv = bm.loops.layers.uv.verify()
    for f in bm.faces:
        n = f.normal
        ax = max(range(3), key=lambda i: abs(n[i]))
        a, b = [(1, 2), (0, 2), (0, 1)][ax]
        for loop in f.loops:
            co = loop.vert.co
            loop[uv].uv = (co[a] / size, co[b] / size)
    bm.to_mesh(me)
    bm.free()


# --------------------------------------------------------------------------
# Textures (generated with numpy so they export inside the .glb)
# --------------------------------------------------------------------------

_rng = np.random.default_rng(7)


def np_image(name, arr, non_color=False):
    """arr: HxWx3 or HxWx4 floats 0..1, row 0 at the bottom."""
    h, w = arr.shape[:2]
    if arr.shape[2] == 3:
        arr = np.concatenate([arr, np.ones((h, w, 1))], axis=2)
    img = bpy.data.images.new(name, w, h, alpha=False)
    img.pixels.foreach_set(arr.astype(np.float32).ravel())
    img.pack()
    if non_color:
        img.colorspace_settings.name = 'Non-Color'
    img.file_format = 'PNG'
    return img


def blur(a, r=2):
    k = np.ones(2 * r + 1) / (2 * r + 1)
    a = np.apply_along_axis(lambda m: np.convolve(np.pad(m, r, mode='wrap'), k, 'valid'), 0, a)
    a = np.apply_along_axis(lambda m: np.convolve(np.pad(m, r, mode='wrap'), k, 'valid'), 1, a)
    return a


def tex_carbon(size=512, tows=16):
    """2x2 twill weave: returns (colour, roughness, normal) images."""
    y, x = np.mgrid[0:size, 0:size] / size * tows
    cx, cy = np.floor(x).astype(int), np.floor(y).astype(int)
    fx, fy = x - cx, y - cy
    horiz = ((cx + cy) // 2) % 2 == 0
    across = np.where(horiz, fy, fx)
    along = np.where(horiz, fx, fy)
    crest = np.sin(across * math.pi) ** 0.6 * (0.75 + 0.25 * np.sin(along * math.pi))
    fibre = np.where(horiz, np.sin(y * 90) * 0.5 + 0.5, np.sin(x * 90) * 0.5 + 0.5)
    h = crest * 0.85 + fibre * 0.15
    base = 0.010 + 0.02 * h
    col = np.stack([base, base, base * 1.08], axis=2)
    rough = 0.32 + 0.22 * (1 - h)
    return (np_image('carbon_col', col),
            np_image('carbon_rough', np.repeat(rough[..., None], 3, 2), True),
            np_image('carbon_nrm', height_to_normal(h, 3.0), True))


def height_to_normal(h, strength):
    gy, gx = np.gradient(h)
    nx, ny = -gx * strength, -gy * strength
    nz = np.ones_like(h)
    n = np.stack([nx, ny, nz], axis=2)
    n /= np.linalg.norm(n, axis=2, keepdims=True)
    return n * 0.5 + 0.5


def tex_noise(name, size, base, spread, scale=2, tint=(1, 1, 1)):
    n = _rng.random((size, size))
    n = blur(n, scale) * 0.7 + n * 0.3
    n = (n - n.mean()) / (n.std() + 1e-6)
    v = np.clip(base + n * spread, 0, 1)
    return np_image(name, np.stack([v * tint[0], v * tint[1], v * tint[2]], axis=2), True)


def tex_paint_normal(name, size=512):
    """Very fine orange-peel for painted composite."""
    n = blur(_rng.random((size, size)), 3)
    return np_image(name, height_to_normal(n, 6.0), True)


def tex_solar(size=1024, cells=4):
    """Monocrystalline cells (chamfered squares), busbars, fingers, backsheet gaps."""
    y, x = (np.mgrid[0:size, 0:size] + 0.5) / size * cells
    fx, fy = x % 1, y % 1
    gap = 0.03
    inside = (fx > gap) & (fx < 1 - gap) & (fy > gap) & (fy < 1 - gap)
    cx, cy = np.abs(fx - 0.5), np.abs(fy - 0.5)
    chamfer = (cx + cy) < 0.47 + 0.5 - 0.06
    cell = inside & chamfer
    col = np.zeros((size, size, 3))
    col[:] = (0.62, 0.64, 0.68)  # white backsheet between cells
    shimmer = blur(_rng.random((size, size)), 6)
    blue = np.stack([0.010 + 0.01 * shimmer, 0.018 + 0.015 * shimmer, 0.055 + 0.03 * shimmer], axis=2)
    col[cell] = blue[cell]
    bus = cell & (np.abs(((fx - gap) / (1 - 2 * gap)) * 4 % 1 - 0.5) > 0.485)
    col[bus] = (0.55, 0.56, 0.58)
    finger = cell & ((fy * 60) % 1 < 0.08)
    col[finger] = col[finger] * 0.5 + 0.18
    rough = np.where(cell, 0.18, 0.45)
    metal = np.where(bus, 0.9, 0.2)
    orm = np.stack([np.ones_like(rough), rough, metal], axis=2)
    return np_image('solar_col', col), np_image('solar_orm', orm, True)


def tex_brushed(size=512):
    lines = _rng.random((size, 1)) * np.ones((1, size))
    lines = blur(lines, 1)
    r = 0.25 + 0.2 * lines + 0.05 * _rng.random((size, size))
    return np_image('brushed_rough', np.repeat(r[..., None], 3, 2), True)


def tex_label(name, text_rows, w=512, h=256, bg=(0.04, 0.12, 0.42), fg=(0.92, 0.92, 0.92)):
    """Simple printed battery wrap: coloured band with light stripes (no fonts needed)."""
    img = np.zeros((h, w, 3))
    img[:] = bg
    for i, (y0, y1) in enumerate(text_rows):
        img[int(y0 * h):int(y1 * h), int(0.06 * w):int(0.94 * w)] = fg if i == 0 else np.array(fg) * 0.6
    return np_image(name, img)


# --------------------------------------------------------------------------
# Materials (Principled BSDF only: everything here exports to glTF)
# --------------------------------------------------------------------------


def material(name, color=(0.8, 0.8, 0.8), metallic=0.0, roughness=0.5, coat=0.0, coat_rough=0.05,
             alpha=1.0, emission=None, emission_strength=0.0, col_img=None, rough_img=None,
             nrm_img=None, nrm_strength=1.0, orm_img=None, transmission=0.0, ior=1.45):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    p = nt.nodes['Principled BSDF']
    p.inputs['Base Color'].default_value = (*color, 1)
    p.inputs['Metallic'].default_value = metallic
    p.inputs['Roughness'].default_value = roughness
    p.inputs['IOR'].default_value = ior
    if 'Coat Weight' in p.inputs:
        p.inputs['Coat Weight'].default_value = coat
        p.inputs['Coat Roughness'].default_value = coat_rough
    if transmission:
        p.inputs['Transmission Weight'].default_value = transmission
    if alpha < 1:
        p.inputs['Alpha'].default_value = alpha
        m.surface_render_method = 'BLENDED' if hasattr(m, 'surface_render_method') else m.surface_render_method
    if emission:
        p.inputs['Emission Color'].default_value = (*emission, 1)
        p.inputs['Emission Strength'].default_value = emission_strength

    def img_node(img, x):
        n = nt.nodes.new('ShaderNodeTexImage')
        n.image = img
        n.location = (x, 0)
        return n

    if col_img:
        n = img_node(col_img, -500)
        nt.links.new(n.outputs['Color'], p.inputs['Base Color'])
    if orm_img:
        # glTF packs occlusion/roughness/metallic in R/G/B.
        n = img_node(orm_img, -700)
        sep = nt.nodes.new('ShaderNodeSeparateColor')
        nt.links.new(n.outputs['Color'], sep.inputs['Color'])
        nt.links.new(sep.outputs['Green'], p.inputs['Roughness'])
        nt.links.new(sep.outputs['Blue'], p.inputs['Metallic'])
    elif rough_img:
        n = img_node(rough_img, -700)
        sep = nt.nodes.new('ShaderNodeSeparateColor')
        nt.links.new(n.outputs['Color'], sep.inputs['Color'])
        nt.links.new(sep.outputs['Red'], p.inputs['Roughness'])
    if nrm_img:
        n = img_node(nrm_img, -900)
        nm = nt.nodes.new('ShaderNodeNormalMap')
        nm.inputs['Strength'].default_value = nrm_strength
        nt.links.new(n.outputs['Color'], nm.inputs['Color'])
        nt.links.new(nm.outputs['Normal'], p.inputs['Normal'])
    return m


class Mats:
    """All shared materials, created once per run."""

    def __init__(self):
        c_col, c_rough, c_nrm = tex_carbon()
        s_col, s_orm = tex_solar()
        brushed = tex_brushed()
        paint_n = tex_paint_normal('paint_nrm')
        speckle = tex_noise('matte_rough', 256, 0.62, 0.06)
        self.carbon = material('Carbon fibre', col_img=c_col, rough_img=c_rough, nrm_img=c_nrm,
                               nrm_strength=0.6, coat=1.0, coat_rough=0.06)
        self.paint_white = material('Composite skin - white', color=(0.82, 0.83, 0.84), roughness=0.38,
                                    coat=0.5, coat_rough=0.18, nrm_img=paint_n, nrm_strength=0.08)
        self.paint_grey = material('Composite skin - graphite', color=(0.055, 0.058, 0.064), roughness=0.42,
                                   coat=0.4, coat_rough=0.2, nrm_img=paint_n, nrm_strength=0.08)
        self.accent = material('Aoni orange', color=(0.70, 0.12, 0.025), roughness=0.35, coat=0.6, coat_rough=0.1)
        self.solar = material('Solar cells', col_img=s_col, orm_img=s_orm, coat=1.0, coat_rough=0.02)
        self.glass = material('Smoked canopy', color=(0.02, 0.03, 0.04), roughness=0.03, metallic=0.0,
                              coat=1.0, coat_rough=0.0, alpha=0.93, ior=1.58)
        self.lens = material('Optical glass', color=(0.01, 0.012, 0.02), roughness=0.02, metallic=0.6,
                             coat=1.0, coat_rough=0.0)
        self.motor = material('Motor bell', color=(0.13, 0.13, 0.14), metallic=1.0, roughness=0.32,
                              rough_img=brushed)
        self.motor_accent = material('Motor bell - anodised', color=(0.55, 0.11, 0.03), metallic=1.0,
                                     roughness=0.3, rough_img=brushed)
        self.alu = material('Machined aluminium', color=(0.72, 0.72, 0.74), metallic=1.0, roughness=0.25,
                            rough_img=brushed)
        self.steel = material('Steel', color=(0.55, 0.56, 0.58), metallic=1.0, roughness=0.3)
        self.prop = material('Propeller - glass nylon', color=(0.008, 0.008, 0.009), roughness=0.32)
        self.matte = material('Printed ASA', color=(0.035, 0.037, 0.04), roughness=0.78, rough_img=speckle)
        self.rubber = material('Rubber', color=(0.02, 0.02, 0.02), roughness=0.9)
        self.pcb = material('PCB', color=(0.02, 0.09, 0.05), roughness=0.4, metallic=0.2)
        self.pod = material('Payload pod', color=(0.11, 0.12, 0.095), roughness=0.6, coat=0.2,
                            coat_rough=0.4, nrm_img=paint_n, nrm_strength=0.1)
        self.battery = material('6S LiPo wrap', col_img=tex_label('lipo_wrap', [(0.4, 0.5), (0.58, 0.62)]),
                                roughness=0.35, coat=0.6, coat_rough=0.1)
        self.strap = material('Battery strap', color=(0.012, 0.012, 0.014), roughness=0.85)
        self.nav_red = material('Nav light red', color=(0.3, 0.0, 0.0), emission=(1, 0.05, 0.02),
                                emission_strength=6, roughness=0.2)
        self.nav_green = material('Nav light green', color=(0.0, 0.3, 0.05), emission=(0.1, 1, 0.3),
                                  emission_strength=6, roughness=0.2)
        self.nav_white = material('Strobe', color=(0.8, 0.8, 0.8), emission=(1, 1, 1), emission_strength=4,
                                  roughness=0.2)
        self.gold = material('Antenna gold', color=(0.9, 0.65, 0.25), metallic=1.0, roughness=0.25)


# --------------------------------------------------------------------------
# Geometry builders
# --------------------------------------------------------------------------


def naca4(code='2412', n=40):
    """NACA 4-digit aerofoil, closed loop, chord 1, leading edge at 0."""
    m, p, t = int(code[0]) / 100, int(code[1]) / 10, int(code[2:]) / 100
    beta = np.linspace(0, math.pi, n)
    x = (1 - np.cos(beta)) / 2
    yt = 5 * t * (0.2969 * np.sqrt(x) - 0.1260 * x - 0.3516 * x ** 2 + 0.2843 * x ** 3 - 0.1036 * x ** 4)
    if m:
        yc = np.where(x < p, m / p ** 2 * (2 * p * x - x ** 2), m / (1 - p) ** 2 * ((1 - 2 * p) + 2 * p * x - x ** 2))
        dyc = np.where(x < p, 2 * m / p ** 2 * (p - x), 2 * m / (1 - p) ** 2 * (p - x))
    else:
        yc = np.zeros_like(x)
        dyc = np.zeros_like(x)
    th = np.arctan(dyc)
    xu, yu = x - yt * np.sin(th), yc + yt * np.cos(th)
    xl, yl = x + yt * np.sin(th), yc - yt * np.cos(th)
    # upper TE->LE, then lower LE->TE (skip duplicate LE)
    xs = np.concatenate([xu[::-1], xl[1:-1]])
    ys = np.concatenate([yu[::-1], yl[1:-1]])
    return list(zip(xs, ys))


def loft(rings, cap_start=True, cap_end=True):
    """rings: list of equal-length vertex loops -> (verts, faces)."""
    n = len(rings[0])
    verts = [v for r in rings for v in r]
    faces = []
    for i in range(len(rings) - 1):
        a, b = i * n, (i + 1) * n
        for j in range(n):
            k = (j + 1) % n
            faces.append((a + j, a + k, b + k, b + j))
    if cap_start:
        faces.append(tuple(range(n))[::-1])
    if cap_end:
        base = (len(rings) - 1) * n
        faces.append(tuple(range(base, base + n)))
    return verts, faces


def wing_mesh(sections, foil):
    """sections: (span_x, chord, le_y, z, twist_deg, thickness_scale). Chord runs along +Y (aft)."""
    rings = []
    for sx, chord, le_y, z, twist, tscale in sections:
        tw = math.radians(twist)
        ring = []
        for fx, fz in foil:
            px, pz = fx * chord, fz * chord * tscale
            # twist about quarter chord
            qx = px - 0.25 * chord
            rx = qx * math.cos(tw) - pz * math.sin(tw) + 0.25 * chord
            rz = qx * math.sin(tw) + pz * math.cos(tw)
            ring.append((sx, le_y + rx, z + rz))
        rings.append(ring)
    return loft(rings)


def superellipse_ring(cy, w, h, zc, n=32, e=2.6, flat_bottom=0.0):
    ring = []
    for i in range(n):
        a = 2 * math.pi * i / n
        c, s = math.cos(a), math.sin(a)
        x = w / 2 * math.copysign(abs(c) ** (2 / e), c)
        z = h / 2 * math.copysign(abs(s) ** (2 / e), s)
        if z < 0:
            z *= 1 - flat_bottom
        ring.append((x, cy, zc + z))
    return ring


def fuselage(stations, n=40):
    """stations: (y, width, height, z_centre, exponent)."""
    rings = [superellipse_ring(y, max(w, 1e-4), max(h, 1e-4), z, n, e) for y, w, h, z, e in stations]
    return loft(rings)


def prop_blade_loft(radius, root_chord, tip_chord, pitch_deg, blades=2, hub_r=0.012, sections=12):
    """Twisted propeller (blades about Z). Returns verts, faces for all blades."""
    foil = naca4('4410', 14)
    all_v, all_f = [], []
    for b in range(blades):
        rot = 2 * math.pi * b / blades
        rings = []
        for i in range(sections):
            t = i / (sections - 1)
            r = hub_r + (radius - hub_r) * t
            chord = root_chord + (tip_chord - root_chord) * (t ** 0.8)
            if t > 0.85:  # rounded tip
                chord *= math.sqrt(max(0.05, 1 - ((t - 0.85) / 0.15) ** 2))
            twist = math.radians(pitch_deg * (1 - 0.65 * t) + 4)
            ring = []
            for fx, fz in foil:
                u = (fx - 0.35) * chord
                v = fz * chord * (1.4 - 0.6 * t)
                # blade section lies in the tangential (local Y) / axial (Z) plane
                ty = u * math.cos(twist) - v * math.sin(twist)
                tz = u * math.sin(twist) + v * math.cos(twist)
                x, y = r, ty
                ring.append((x * math.cos(rot) - y * math.sin(rot), x * math.sin(rot) + y * math.cos(rot), tz))
            rings.append(ring)
        v, f = loft(rings)
        off = len(all_v)
        all_v += v
        all_f += [tuple(i + off for i in face) for face in f]
    return all_v, all_f


def propeller(col, name, mats, radius, blades=2, root_chord=0.03, tip_chord=0.018, pitch=18, hub=0.014,
              spin=1, accent=False):
    v, f = prop_blade_loft(radius, root_chord, tip_chord, pitch, blades, hub * 0.8)
    if spin < 0:
        v = [(x, -y, z) for x, y, z in v]
        f = [tuple(reversed(face)) for face in f]
    blade = mesh_object(name + ' blades', v, f, col, mats.prop, sharp_angle=60)
    hub_obj = prim('cyl', col, name + ' hub', mats.prop, vertices=24, radius=hub, depth=0.012)
    nose = prim('sphere', col, name + ' spinner', mats.accent if accent else mats.alu, segments=24,
                ring_count=12, radius=hub * 0.85, location=(0, 0, 0.006))
    nose.scale = (1, 1, 0.8)
    bake_transform(nose)
    for o in (hub_obj, nose):
        shade(o, 50)
    return join([blade, hub_obj, nose], name)


def motor(col, name, mats, radius=0.022, height=0.03, accent=False, slots=12):
    """Outer-runner brushless motor: base, stator gap, slotted bell, shaft."""
    parts = []
    base = prim('cyl', col, name + ' base', mats.motor, vertices=32, radius=radius * 1.02, depth=height * 0.22,
                location=(0, 0, height * 0.11))
    parts.append(base)
    gap = prim('cyl', col, name + ' stator', mats.steel, vertices=32, radius=radius * 0.93, depth=height * 0.12,
               location=(0, 0, height * 0.28))
    parts.append(gap)
    bell = prim('cyl', col, name + ' bell', mats.motor_accent if accent else mats.motor, vertices=48,
                radius=radius, depth=height * 0.62, location=(0, 0, height * 0.65))
    bevel(bell, radius * 0.06, 3, 30)
    apply_all(bell)
    # cooling slots in the bell side
    for i in range(slots):
        a = 2 * math.pi * i / slots
        cut = prim('cube', col, 'cut', size=1, location=(math.cos(a) * radius, math.sin(a) * radius,
                                                          height * 0.62))
        cut.scale = (radius * 0.18, radius * 0.22, height * 0.26)
        cut.rotation_euler = (0, 0, a)
        boolean(bell, cut)
    parts.append(bell)
    shaft = prim('cyl', col, name + ' shaft', mats.steel, vertices=16, radius=radius * 0.16, depth=height * 0.3,
                 location=(0, 0, height * 1.05))
    parts.append(shaft)
    for o in parts:
        shade(o, 35)
    return join(parts, name)


def lift_unit(col, name, mats, loc, radius, blades, spin, accent=False, motor_r=0.024):
    m = motor(col, name + ' motor', mats, motor_r, motor_r * 1.3, accent)
    p = propeller(col, name + ' prop', mats, radius, blades, spin=spin, hub=motor_r * 0.6,
                  root_chord=radius * 0.17, tip_chord=radius * 0.09, accent=accent)
    p.location = (0, 0, motor_r * 1.3 * 1.2)
    p.rotation_euler = (0, 0, math.radians(35))
    bake_transform(p)
    obj = join([m, p], name)
    obj.location = loc
    return obj


def finalize(objs, size_hint):
    for o in objs:
        if o.type != 'MESH':
            continue
        bake_transform(o)  # real-world sizes before bevels and UVs
        apply_all(o)
        mat = o.data.materials[0] if o.data.materials else None
        name = mat.name if mat else ''
        tile = (0.03 if name.startswith('Carbon') else 0.5 if name.startswith('Solar')
                else 0.12 if name.startswith('6S') else 0.25)
        cube_uv(o, tile)


# --------------------------------------------------------------------------
# Overwatch - surveillance VTOL quad-plane
# --------------------------------------------------------------------------


def build_overwatch(mats, origin=(0, 0, 0)):
    col = new_collection('Overwatch')
    objs = []

    # Fuselage pod: rounded nose with gimbal, slim tail cone to the pusher.
    st = [
        (-0.60, 0.010, 0.010, 0.000, 2.2),
        (-0.585, 0.070, 0.075, 0.000, 2.2),
        (-0.55, 0.115, 0.120, 0.004, 2.4),
        (-0.48, 0.150, 0.155, 0.010, 2.6),
        (-0.36, 0.170, 0.175, 0.016, 2.8),
        (-0.20, 0.172, 0.180, 0.020, 2.9),
        (-0.02, 0.165, 0.172, 0.022, 2.9),
        (0.14, 0.150, 0.150, 0.026, 2.8),
        (0.30, 0.118, 0.110, 0.034, 2.6),
        (0.44, 0.082, 0.072, 0.040, 2.4),
        (0.56, 0.058, 0.052, 0.044, 2.2),
        (0.60, 0.050, 0.048, 0.044, 2.2),
    ]
    v, f = fuselage(st, 48)
    fus = mesh_object('Fuselage', v, f, col, mats.paint_white, sharp_angle=60)
    subsurf(fus, 1)
    objs.append(fus)

    # Canopy / avionics hatch: smoked dome over the forward fuselage.
    cst = [
        (-0.44, 0.010, 0.010, 0.088, 2.2),
        (-0.40, 0.080, 0.040, 0.090, 2.2),
        (-0.30, 0.110, 0.060, 0.094, 2.4),
        (-0.16, 0.112, 0.062, 0.096, 2.4),
        (-0.04, 0.100, 0.050, 0.096, 2.3),
        (0.02, 0.010, 0.010, 0.094, 2.2),
    ]
    v, f = fuselage(cst, 32)
    canopy = mesh_object('Canopy', v, f, col, mats.glass, sharp_angle=70)
    subsurf(canopy, 1)
    objs.append(canopy)

    # Accent stripe band around the fuselage.
    stripe = prim('cyl', col, 'Accent band', mats.accent, vertices=48, radius=1, depth=0.018,
                  location=(0, 0.12, 0.026), rotation=(math.pi / 2, 0, 0))
    stripe.scale = (0.0775, 0.0765, 1)
    bake_transform(stripe)
    shade(stripe, 50)
    objs.append(stripe)

    # Main wing: NACA 2412, tapered, slight dihedral, washout, winglets.
    foil = naca4('2412', 36)
    half = []
    span = 1.075
    for i, t in enumerate(np.linspace(0, 1, 8)):
        x = 0.06 + (span - 0.06) * t
        chord = 0.27 - 0.10 * t
        le = -0.12 + 0.05 * t  # mild sweep
        z = 0.105 + math.tan(math.radians(2.5)) * x
        half.append((x, chord, le, z, 1.5 - 3.0 * t, 1.0))
    sections = [(-s[0], *s[1:]) for s in reversed(half)] + half
    v, f = wing_mesh(sections, foil)
    wing = mesh_object('Wing', v, f, col, mats.paint_white, sharp_angle=50)
    bevel(wing, 0.0015, 1, 60)
    objs.append(wing)

    # Winglets: small canted fins at the tips.
    for sgn in (-1, 1):
        tip = half[-1]
        wfoil = naca4('0010', 24)
        secs = []
        for t in np.linspace(0, 1, 4):
            chord = tip[1] * (0.9 - 0.45 * t)
            secs.append((0, chord, tip[2] + tip[1] * 0.25 * t, 0, 0, 1))
        v, f = wing_mesh(secs, wfoil)
        # build in X=0 plane then map: section index -> height
        v2 = []
        for k, (x, y, z) in enumerate(v):
            ring = k // len(wfoil)
            h = 0.065 * ring / 3
            v2.append((sgn * (tip[0] + 0.012 + h * 0.25) + z, y, tip[3] + 0.004 + h))
        wl = mesh_object(f'Winglet {"L" if sgn < 0 else "R"}', v2, f, col, mats.accent, sharp_angle=50)
        objs.append(wl)

    # Solar panels: thin laminated inserts following the wing upper surface.
    for sgn in (-1, 1):
        rings = []
        for t in np.linspace(0.06, 0.90, 8):
            x = 0.06 + (span - 0.06) * t
            chord = 0.27 - 0.10 * t
            le = -0.12 + 0.05 * t
            z = 0.105 + math.tan(math.radians(2.5)) * x
            tw = math.radians(1.5 - 3.0 * t)
            ring = []
            for fx in np.linspace(0.12, 0.74, 32):
                # upper surface height of NACA 2412 at fx
                yt = 5 * 0.12 * (0.2969 * math.sqrt(fx) - 0.1260 * fx - 0.3516 * fx ** 2 + 0.2843 * fx ** 3 - 0.1036 * fx ** 4)
                yc = 0.02 / 0.16 * (0.8 * fx - fx ** 2) if fx < 0.4 else 0.02 / 0.36 * (0.2 + 0.8 * fx - fx ** 2)
                px, pz = fx * chord, (yc + yt) * chord + 0.0008
                qx = px - 0.25 * chord
                rx = qx * math.cos(tw) - pz * math.sin(tw) + 0.25 * chord
                rz = qx * math.sin(tw) + pz * math.cos(tw)
                ring.append((sgn * x, le + rx, z + rz))
            rings.append(ring)
        nv = len(rings[0])
        verts = [p for r in rings for p in r]
        faces = []
        for i in range(len(rings) - 1):
            for j in range(nv - 1):
                a, b = i * nv + j, (i + 1) * nv + j
                faces.append((a, a + 1, b + 1, b) if sgn > 0 else (a, b, b + 1, a + 1))
        panel = mesh_object(f'Solar array {"L" if sgn < 0 else "R"}', verts, faces, col, mats.solar,
                            sharp_angle=80)
        add_mod(panel, 'SOLIDIFY', thickness=0.0015, offset=1)
        objs.append(panel)

    # Twin carbon booms carrying the lift motors and the tail.
    boom_x, boom_r = 0.42, 0.014
    y_front, y_back = -0.52, 0.92
    for sgn in (-1, 1):
        x = sgn * boom_x
        objs.append(tube(col, f'Boom {sgn}', (x, y_front, 0.098), (x, y_back, 0.098), boom_r, mats.carbon, 32))
        # boom-to-wing fairing
        fair = prim('sphere', col, f'Boom fairing {sgn}', mats.paint_white, segments=32, ring_count=16,
                    radius=1, location=(x, 0.02, 0.104))
        fair.scale = (0.026, 0.16, 0.022)
        bake_transform(fair)
        shade(fair, 60)
        objs.append(fair)
        # motor pods at each boom end
        for y in (y_front + 0.04, y_back - 0.30):
            pod = prim('cyl', col, f'Motor mount {sgn} {y:.2f}', mats.paint_grey, vertices=32, radius=0.03,
                       depth=0.018, location=(x, y, 0.112))
            bevel(pod, 0.004, 2)
            objs.append(pod)
        # nav lights at front of boom
        objs.append(prim('sphere', col, f'Nav {sgn}', mats.nav_green if sgn > 0 else mats.nav_red,
                         segments=16, ring_count=8, radius=0.008, location=(x, y_front - 0.004, 0.098)))

    # Lift units (15" two-blade) on the booms.
    for sgn in (-1, 1):
        for y, spin in ((y_front + 0.04, sgn), (y_back - 0.30, -sgn)):
            u = lift_unit(col, f'Lift {sgn} {y:.2f}', mats, (sgn * boom_x, y, 0.121), 0.19, 2, spin,
                          accent=False, motor_r=0.026)
            objs.append(u)

    # H tail: vertical fins on the boom ends and a horizontal stabiliser between them.
    hfoil = naca4('0010', 28)
    secs = [(x, 0.15, y_back - 0.15, 0.205, 0, 1) for x in np.linspace(-boom_x - 0.01, boom_x + 0.01, 3)]
    v, f = wing_mesh(secs, hfoil)
    stab = mesh_object('Stabiliser', v, f, col, mats.paint_white, sharp_angle=50)
    objs.append(stab)
    for sgn in (-1, 1):
        secs = []
        for t in np.linspace(0, 1, 5):
            chord = 0.2 - 0.07 * t
            secs.append((0, chord, y_back - 0.2 + 0.07 * t, 0, 0, 1))
        v, f = wing_mesh(secs, naca4('0009', 24))
        v2 = []
        n = len(naca4('0009', 24))
        for k, (x, y, z) in enumerate(v):
            ring = k // n
            h = 0.06 + 0.15 * ring / 4
            v2.append((sgn * boom_x + z, y, h))
        fin = mesh_object(f'Fin {sgn}', v2, f, col, mats.paint_white, sharp_angle=50)
        objs.append(fin)
        # accent tips on the fins
        tipcap = prim('cube', col, f'Fin tip {sgn}', mats.accent, size=1,
                      location=(sgn * boom_x, y_back - 0.095, 0.214))
        tipcap.scale = (0.007, 0.13, 0.008)
        bevel(tipcap, 0.003, 2)
        objs.append(tipcap)
        objs.append(prim('sphere', col, f'Strobe {sgn}', mats.nav_white, segments=12, ring_count=6,
                         radius=0.006, location=(sgn * boom_x, y_back - 0.02, 0.212)))

    # Pusher: motor and 13" two-blade prop behind the tail cone.
    pm = motor(col, 'Pusher motor', mats, 0.024, 0.032, accent=True)
    pm.rotation_euler = (-math.pi / 2, 0, 0)
    pm.location = (0, 0.595, 0.044)
    objs.append(pm)
    pp = propeller(col, 'Pusher prop', mats, 0.165, 2, spin=1, hub=0.016, root_chord=0.03, tip_chord=0.016,
                   accent=True)
    pp.rotation_euler = (-math.pi / 2, 0, math.radians(10))
    pp.location = (0, 0.640, 0.044)
    objs.append(pp)

    # Gimbal: yoke + stabilised ball with EO/IR windows under the nose.
    yoke = prim('cyl', col, 'Gimbal yoke', mats.paint_grey, vertices=32, radius=0.03, depth=0.016,
                location=(0, -0.47, -0.062))
    bevel(yoke, 0.003, 2)
    objs.append(yoke)
    ball = prim('sphere', col, 'Gimbal ball', mats.paint_grey, segments=48, ring_count=24, radius=0.046,
                location=(0, -0.47, -0.105))
    shade(ball, 60)
    objs.append(ball)
    for dx, r in ((-0.014, 0.016), (0.018, 0.010)):
        lens = prim('cyl', col, 'Gimbal lens', mats.lens, vertices=32, radius=r, depth=0.008,
                    location=(dx, -0.515, -0.108), rotation=(math.pi / 2, 0, 0))
        ring = prim('torus', col, 'Lens ring', mats.alu, major_radius=r + 0.0015, minor_radius=0.0015,
                    major_segments=32, minor_segments=8, location=(dx, -0.518, -0.108),
                    rotation=(math.pi / 2, 0, 0))
        objs += [lens, ring]

    # Belly skids (carbon) and small details.
    for sgn in (-1, 1):
        objs.append(tube(col, f'Skid strut {sgn} f', (sgn * 0.04, -0.25, -0.06), (sgn * 0.09, -0.25, -0.14),
                         0.005, mats.carbon))
        objs.append(tube(col, f'Skid strut {sgn} r', (sgn * 0.04, 0.12, -0.05), (sgn * 0.09, 0.12, -0.14),
                         0.005, mats.carbon))
        objs.append(tube(col, f'Skid {sgn}', (sgn * 0.09, -0.32, -0.14), (sgn * 0.09, 0.2, -0.14), 0.006,
                         mats.rubber))
    objs.append(tube(col, 'Pitot', (0.05, -0.50, 0.03), (0.05, -0.66, 0.03), 0.003, mats.alu))
    gps = prim('cyl', col, 'GPS puck', mats.paint_grey, vertices=32, radius=0.03, depth=0.012,
               location=(0, -0.06, 0.205))
    bevel(gps, 0.004, 3)
    objs.append(gps)
    for sgn in (-1, 1):
        objs.append(tube(col, f'Antenna {sgn}', (sgn * 0.02, 0.32, 0.08), (sgn * 0.02, 0.36, 0.16), 0.0025,
                         mats.rubber))

    # Aileron hinge lines on the upper wing surface (dark gaps at 76% chord).
    def upper_point(t, fx, sgn, lift=0.0011):
        x = 0.06 + (span - 0.06) * t
        chord = 0.27 - 0.10 * t
        le = -0.12 + 0.05 * t
        z = 0.105 + math.tan(math.radians(2.5)) * x
        tw = math.radians(1.5 - 3.0 * t)
        yt = 5 * 0.12 * (0.2969 * math.sqrt(fx) - 0.1260 * fx - 0.3516 * fx ** 2 + 0.2843 * fx ** 3 - 0.1036 * fx ** 4)
        yc = 0.02 / 0.36 * (0.2 + 0.8 * fx - fx ** 2)
        px, pz = fx * chord, (yc + yt) * chord + lift
        qx = px - 0.25 * chord
        rx = qx * math.cos(tw) - pz * math.sin(tw) + 0.25 * chord
        rz = qx * math.sin(tw) + pz * math.cos(tw)
        return (sgn * x, le + rx, z + rz)

    gap = material('Panel gap', color=(0.01, 0.01, 0.012), roughness=0.8)
    for sgn in (-1, 1):
        ts = np.linspace(0.46, 0.93, 8)
        a = [upper_point(t, 0.765, sgn) for t in ts]
        b = [upper_point(t, 0.775, sgn) for t in ts]
        objs.append(surface_strip(col, f'Aileron hinge {sgn}', a if sgn > 0 else b, b if sgn > 0 else a, gap))
        for t in (0.46, 0.93):
            fxs = np.linspace(0.77, 0.99, 6)
            a = [upper_point(t - 0.004, fx, sgn) for fx in fxs]
            b = [upper_point(t + 0.004, fx, sgn) for fx in fxs]
            objs.append(surface_strip(col, f'Aileron end {sgn} {t}', b if sgn > 0 else a, a if sgn > 0 else b, gap))

    # Lettering: AONI on both fuselage sides, platform name on the booms.
    for sgn in (-1, 1):
        objs.append(text_mesh(col, f'AONI {sgn}', 'AONI', 0.032, mats.paint_grey,
                              (sgn * 0.0868, -0.12, 0.0), (math.pi / 2, 0, sgn * math.pi / 2)))
        objs.append(text_mesh(col, f'Boom label {sgn}', 'OVERWATCH', 0.0105, mats.accent,
                              (sgn * (boom_x + boom_r * 0.98), 0.45, 0.098), (math.pi / 2, 0, sgn * math.pi / 2)))
    objs.append(text_mesh(col, 'Wing reg', 'AONI  OW-01', 0.05, mats.paint_grey,
                          (0.55, 0.01, 0.1215), (math.pi, 0, math.pi)))

    finalize(objs, 2.15)
    root = bpy.data.objects.new('Overwatch', None)
    col.objects.link(root)
    for o in objs:
        o.parent = root
    root.location = origin
    return root


# --------------------------------------------------------------------------
# Response - 450 mm rapid-response quad
# --------------------------------------------------------------------------


def plate_outline(points, thickness, z, col, name, mat):
    """Extrude a 2D polygon (x, y) into a plate."""
    n = len(points)
    verts = [(x, y, z) for x, y in points] + [(x, y, z + thickness) for x, y in points]
    faces = [tuple(range(n))[::-1], tuple(range(n, 2 * n))]
    for i in range(n):
        j = (i + 1) % n
        faces.append((i, j, n + j, n + i))
    obj = mesh_object(name, verts, faces, col, mat, sharp_angle=30)
    return obj


def rounded_rect(w, h, r, seg=6):
    pts = []
    for cx, cy, a0 in ((w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 90), (-w / 2 + r, -h / 2 + r, 180),
                       (w / 2 - r, -h / 2 + r, 270)):
        for k in range(seg + 1):
            a = math.radians(a0 + 90 * k / seg)
            pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return pts


def build_response(mats, origin=(0, 0, 0)):
    """10-inch long-range FPV quad on a 450 mm squashed-X carbon frame."""
    col = new_collection('Response')
    objs = []
    gap = material('Panel gap', color=(0.01, 0.01, 0.012), roughness=0.8)
    tpu = material('TPU - Aoni orange', color=(0.62, 0.10, 0.02), roughness=0.62, rough_img=None)
    pcb = mats.pcb
    chip = material('IC package', color=(0.015, 0.015, 0.017), roughness=0.5)
    copper = material('Copper / solder', color=(0.8, 0.55, 0.35), metallic=1.0, roughness=0.3)
    wire_red = material('Silicone wire red', color=(0.45, 0.02, 0.02), roughness=0.55)
    wire_blk = material('Silicone wire black', color=(0.02, 0.02, 0.02), roughness=0.55)
    xt60 = material('XT60 yellow', color=(0.75, 0.55, 0.02), roughness=0.45)
    prop_orange = material('Prop - orange', color=(0.62, 0.07, 0.0), roughness=0.38)

    # Motor positions: squashed X, 450 mm motor-to-motor diagonal.
    mx, my = 0.172, 0.142
    motors = [(-mx, -my, 1), (mx, -my, -1), (-mx, my, -1), (mx, my, 1)]  # front-left, front-right, rear...
    t_bot, t_top, stand = 0.006, 0.0025, 0.032
    z_top = t_bot + stand

    # Unibody bottom plate: centre body + four arms with round motor pads.
    # Each piece is cut on its own, then joined (booleans on overlapping joined
    # pieces are unreliable).
    body = plate_outline(rounded_rect(0.064, 0.14, 0.012), t_bot, 0, col, 'Bottom plate', mats.carbon)
    parts = [body]
    for i, (x, y, _) in enumerate(motors):
        L = math.hypot(x, y)
        a = math.atan2(y, x)
        w0, w1 = 0.026, 0.019
        pts = [(0.02, -w0 / 2), (L - 0.012, -w1 / 2), (L - 0.012, w1 / 2), (0.02, w0 / 2)]
        arm = plate_outline(pts, t_bot, 0, col, f'Arm {i}', mats.carbon)
        for t in (0.42, 0.64):
            cut = prim('cube', col, 'slot', size=1, location=(L * t, 0, t_bot / 2))
            cut.scale = (L * 0.13, 0.0065, 0.03)
            bevel(cut, 0.003, 3, 80)
            apply_all(cut)
            boolean(arm, cut)
        arm.rotation_euler = (0, 0, a)
        bake_transform(arm)
        pad = prim('cyl', col, f'Motor pad {i}', mats.carbon, vertices=40, radius=0.0175, depth=t_bot,
                   location=(0, 0, t_bot / 2))
        for k in range(4):
            bb = math.pi / 4 + k * math.pi / 2
            cut = prim('cyl', col, 'bolt', vertices=12, radius=0.0016, depth=0.03,
                       location=(math.cos(bb) * 0.0095, math.sin(bb) * 0.0095, t_bot / 2))
            boolean(pad, cut)
        cut = prim('cyl', col, 'shaft hole', vertices=20, radius=0.004, depth=0.03, location=(0, 0, t_bot / 2))
        boolean(pad, cut)
        pad.location = (x, y, 0)
        bake_transform(pad)
        parts += [arm, pad]
    for o in parts:
        bevel(o, 0.0007, 1, 30)
        apply_all(o)
    frame = join(parts, 'Frame')
    objs.append(frame)

    # Top plate with cut-outs, on aluminium standoffs.
    top = plate_outline(rounded_rect(0.058, 0.132, 0.010), t_top, z_top, col, 'Top plate', mats.carbon)
    for hy in (-0.03, 0.0, 0.03):
        cut = prim('cube', col, 'cutout', size=1, location=(0, hy, z_top))
        cut.scale = (0.03, 0.016, 0.02)
        bevel(cut, 0.004, 2, 80)
        apply_all(cut)
        boolean(top, cut)
    bevel(top, 0.0006, 1, 30)
    objs.append(top)
    for sx in (-0.022, 0.022):
        for sy in (-0.055, 0.0, 0.055):
            so = prim('cyl', col, 'Standoff', mats.motor_accent, vertices=6, radius=0.0032, depth=stand,
                      location=(sx, sy, t_bot + stand / 2))
            objs.append(so)
            for z in (t_bot - 0.0012, z_top + t_top + 0.0012):
                objs.append(prim('cyl', col, 'Screw', mats.steel, vertices=12, radius=0.0027, depth=0.0024,
                                 location=(sx, sy, z)))

    # Flight stack: ESC and flight controller boards with parts, big low-ESR capacitor.
    for k, (z, name) in enumerate(((t_bot + 0.008, 'ESC'), (t_bot + 0.018, 'Flight controller'))):
        board = prim('cube', col, name, pcb, size=1, location=(0, 0.012, z))
        board.scale = (0.036, 0.036, 0.0016)
        objs.append(board)
        for (cx, cy, w, h) in ((0, 0.012, 0.009, 0.009), (-0.010, 0.002, 0.005, 0.004), (0.011, 0.022, 0.005, 0.006),
                               (0.009, 0.001, 0.004, 0.003)) if k else ((-0.011, 0.002, 0.006, 0.006),
                                                                        (0.011, 0.002, 0.006, 0.006),
                                                                        (-0.011, 0.022, 0.006, 0.006),
                                                                        (0.011, 0.022, 0.006, 0.006)):
            c = prim('cube', col, 'IC', chip, size=1, location=(cx, cy, z + 0.0014))
            c.scale = (w, h, 0.0012)
            objs.append(c)
        for (px, py) in ((-0.016, -0.004), (0.016, -0.004), (-0.016, 0.028), (0.016, 0.028)):
            objs.append(prim('cyl', col, 'Pad', copper, vertices=10, radius=0.0018, depth=0.0006,
                             location=(px, py, z + 0.0011)))
    cap = prim('cyl', col, 'Capacitor', material('Capacitor sleeve', color=(0.02, 0.02, 0.025), roughness=0.4),
               vertices=24, radius=0.0055, depth=0.02, location=(0.014, 0.05, t_bot + 0.007),
               rotation=(math.pi / 2, 0, 0))
    objs.append(cap)
    objs.append(prim('cyl', col, 'Capacitor top', mats.alu, vertices=24, radius=0.005, depth=0.001,
                     location=(0.014, 0.0605, t_bot + 0.007), rotation=(math.pi / 2, 0, 0)))

    # Motor leads along the arms to the ESC.
    for (x, y, _) in motors:
        for k, off in enumerate((-0.0025, 0, 0.0025)):
            a = math.atan2(y, x)
            nx, ny = -math.sin(a) * off, math.cos(a) * off
            objs.append(tube(col, 'Motor lead', (x * 0.82 + nx, y * 0.82 + ny, t_bot + 0.0012),
                             (x * 0.12 + nx, 0.012 + y * 0.12 + ny, t_bot + 0.007), 0.0009,
                             [wire_red, wire_blk, gap][k], 8))

    # Motors and 10-inch tri-blade props (orange props at the front for orientation).
    for i, (x, y, spin) in enumerate(motors):
        front = y < 0
        m = motor(col, f'Motor {i}', mats, 0.0175, 0.024, accent=front, slots=9)
        m.location = (x, y, t_bot)
        objs.append(m)
        p = propeller(col, f'Prop {i}', mats, 0.127, 3, spin=spin, hub=0.010, root_chord=0.022,
                      tip_chord=0.012, pitch=16, accent=front)
        if front:
            p.data.materials[0] = prop_orange
        p.location = (x, y, t_bot + 0.031)
        p.rotation_euler = (0, 0, math.radians(20 + 40 * i))
        objs.append(p)
        # TPU arm guard under each motor pad
        g = prim('cyl', col, f'Arm guard {i}', tpu, vertices=32, radius=0.019, depth=0.004,
                 location=(x, y, -0.002))
        bevel(g, 0.0015, 2)
        objs.append(g)

    # Camera cage: carbon side plates, tilted micro camera with TPU hood.
    for sx in (-0.018, 0.018):
        sp = plate_outline([(-0.058, 0), (-0.078, 0.006), (-0.078, 0.028), (-0.06, stand + 0.002), (-0.04, stand + 0.002),
                            (-0.04, 0)], 0.002, 0, col, 'Cam plate', mats.carbon)
        # plate_outline extrudes in Z: turn it to stand vertically along the Y/Z plane
        sp.rotation_euler = (math.pi / 2, 0, -math.pi / 2)
        sp.location = (sx - 0.001, 0, t_bot)
        bake_transform(sp)
        objs.append(sp)
    tilt = math.radians(28)
    cam_c = Vector((0, -0.064, t_bot + 0.018))
    camb = prim('cube', col, 'FPV camera', chip, size=1, location=cam_c)
    camb.scale = (0.019, 0.019, 0.019)
    camb.rotation_euler = (-tilt, 0, 0)
    bevel(camb, 0.0025, 3)
    objs.append(camb)
    d = Vector((0, -math.cos(tilt), math.sin(tilt)))
    objs.append(tube(col, 'Lens barrel', cam_c + d * 0.009, cam_c + d * 0.02, 0.0072, mats.motor, 32))
    objs.append(tube(col, 'Lens glass', cam_c + d * 0.0195, cam_c + d * 0.021, 0.0058, mats.lens, 32))
    hood = prim('torus', col, 'Lens hood', tpu, major_radius=0.0082, minor_radius=0.0016, major_segments=32,
                minor_segments=10, location=cam_c + d * 0.02)
    hood.rotation_euler = d.to_track_quat('Z', 'Y').to_euler()
    objs.append(hood)
    objs.append(tube(col, 'Cam screw L', (-0.0195, cam_c.y, cam_c.z), (-0.009, cam_c.y, cam_c.z), 0.0016,
                     mats.steel, 12))
    objs.append(tube(col, 'Cam screw R', (0.009, cam_c.y, cam_c.z), (0.0195, cam_c.y, cam_c.z), 0.0016,
                     mats.steel, 12))

    # Battery: long 6S pack on a grip pad, two straps with orange buckles, XT60 lead to the rear.
    zb = z_top + t_top
    pad = prim('cube', col, 'Battery pad', mats.rubber, size=1, location=(0, 0.0, zb + 0.0008))
    pad.scale = (0.04, 0.12, 0.0016)
    objs.append(pad)
    bh = 0.036
    wrap = material('LiPo wrap - black', color=(0.012, 0.012, 0.014), roughness=0.3, coat=0.8, coat_rough=0.08)
    bat = prim('cube', col, '6S LiPo', wrap, size=1, location=(0, -0.004, zb + 0.0016 + bh / 2))
    bat.scale = (0.046, 0.150, bh)
    bevel(bat, 0.004, 3)
    objs.append(bat)
    band = prim('cube', col, 'LiPo band', tpu, size=1, location=(0, -0.066, zb + 0.0016 + bh / 2))
    band.scale = (0.0465, 0.012, bh + 0.0005)
    bevel(band, 0.004, 3)
    objs.append(band)
    for y in (-0.04, 0.035):
        s = prim('cube', col, 'Strap', mats.strap, size=1, location=(0, y, zb + bh / 2 - 0.001))
        s.scale = (0.049, 0.014, bh + 0.006)
        bevel(s, 0.002, 2)
        objs.append(s)
        bk = prim('cube', col, 'Strap buckle', tpu, size=1, location=(0.0255, y, zb + bh * 0.5))
        bk.scale = (0.003, 0.022, 0.014)
        bevel(bk, 0.001, 2)
        objs.append(bk)
    objs.append(text_mesh(col, 'Battery label', 'AONI  6S', 0.012, mats.paint_white,
                          (0, -0.01, zb + 0.0016 + bh + 0.0004), (0, 0, math.pi / 2)))
    ly = -0.004 + 0.075
    objs.append(tube(col, 'Lead +', (0.006, ly, zb + 0.01), (0.008, 0.085, zb + 0.004), 0.0028, wire_red, 12))
    objs.append(tube(col, 'Lead -', (-0.006, ly, zb + 0.01), (-0.004, 0.085, zb + 0.004), 0.0028, wire_blk, 12))
    x = prim('cube', col, 'XT60', xt60, size=1, location=(0.002, 0.092, zb + 0.004))
    x.scale = (0.016, 0.014, 0.008)
    bevel(x, 0.0012, 2)
    objs.append(x)

    # Rear TPU mount: VTX antenna (stubby, angled up) and two receiver T-antennas.
    mount = prim('cube', col, 'Rear antenna mount', tpu, size=1, location=(0, 0.071, z_top - 0.004))
    mount.scale = (0.03, 0.014, 0.016)
    bevel(mount, 0.003, 2)
    objs.append(mount)
    vb = Vector((0, 0.076, z_top + 0.004))
    vd = Vector((0, math.sin(math.radians(35)), math.cos(math.radians(35))))
    objs.append(tube(col, 'VTX coax', vb, vb + vd * 0.05, 0.0028, wire_blk, 16))
    lolly = prim('cyl', col, 'VTX antenna', tpu, vertices=32, radius=0.011, depth=0.009, location=vb + vd * 0.056)
    lolly.rotation_euler = vd.to_track_quat('Z', 'Y').to_euler()
    bevel(lolly, 0.003, 3)
    objs.append(lolly)
    for sx in (-1, 1):
        base = Vector((sx * 0.012, 0.074, z_top - 0.002))
        dirv = Vector((sx * 0.55, 0.55, 0.62)).normalized()
        tip = base + dirv * 0.06
        objs.append(tube(col, 'RX antenna tube', base, base + dirv * 0.03, 0.0022, tpu, 12))
        objs.append(tube(col, 'RX antenna', base + dirv * 0.03, tip, 0.0007, wire_blk, 8))
        objs.append(tube(col, 'RX element', tip - Vector((0, 0, 0.006)), tip + Vector((0, 0, 0.012)), 0.0011,
                         mats.paint_white, 8))

    # GPS on a short mast at the rear, LED strip under the tail.
    objs.append(tube(col, 'GPS mast', (0, 0.058, z_top + t_top), (0, 0.058, z_top + 0.03), 0.0025, mats.carbon, 12))
    g = prim('cube', col, 'GPS', mats.paint_grey, size=1, location=(0, 0.058, z_top + 0.033))
    g.scale = (0.02, 0.02, 0.006)
    bevel(g, 0.002, 2)
    objs.append(g)
    led = prim('cube', col, 'Tail LEDs', mats.nav_red, size=1, location=(0, 0.071, 0.0005))
    led.scale = (0.03, 0.004, 0.002)
    objs.append(led)

    # Payload release under the belly: slim rail with a compact servo release (rated 1 kg).
    rail = prim('cube', col, 'Payload rail', mats.alu, size=1, location=(0, 0.012, -0.004))
    rail.scale = (0.016, 0.09, 0.005)
    bevel(rail, 0.001, 2)
    objs.append(rail)
    rel = prim('cube', col, 'Release unit', mats.matte, size=1, location=(0, 0.012, -0.013))
    rel.scale = (0.024, 0.04, 0.012)
    bevel(rel, 0.002, 2)
    objs.append(rel)
    objs.append(tube(col, 'Release pin', (0, -0.005, -0.019), (0, 0.03, -0.019), 0.0015, mats.steel, 12))

    finalize(objs, 0.45)
    root = bpy.data.objects.new('Response', None)
    col.objects.link(root)
    for o in objs:
        o.parent = root
    root.location = origin
    return root


# --------------------------------------------------------------------------
# Studio, export, render
# --------------------------------------------------------------------------


def studio(scene, target, dist, samples=96, dark=True, floor_z=-0.2):
    world = bpy.data.worlds.new('Studio')
    world.use_nodes = True
    bg = world.node_tree.nodes['Background']
    bg.inputs['Color'].default_value = (0.012, 0.012, 0.014, 1) if dark else (0.75, 0.74, 0.72, 1)
    bg.inputs['Strength'].default_value = 1.0
    scene.world = world

    def area(name, loc, energy, size, color=(1, 1, 1)):
        d = bpy.data.lights.new(name, 'AREA')
        d.energy = energy
        d.size = size
        d.color = color
        o = bpy.data.objects.new(name, d)
        scene.collection.objects.link(o)
        o.location = loc
        o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
        return o

    t = Vector(target)
    area('Key', t + Vector((dist * 0.7, -dist * 0.6, dist * 0.9)), 55 * dist ** 2, dist * 0.8)
    area('Fill', t + Vector((-dist * 0.9, -dist * 0.2, dist * 0.4)), 14 * dist ** 2, dist * 1.2,
         (0.85, 0.9, 1))
    area('Rim', t + Vector((-dist * 0.2, dist * 0.9, dist * 0.5)), 60 * dist ** 2, dist * 0.5,
         (1.0, 0.82, 0.7))
    floor = prim('cube', scene.collection, 'Floor', size=1, location=(t.x, t.y, floor_z - 0.005))
    floor.scale = (40, 40, 0.01)
    fm = material('Floor', color=(0.02, 0.02, 0.022) if dark else (0.8, 0.79, 0.77), roughness=0.55)
    set_mat(floor, fm)
    floor.is_shadow_catcher = True

    scene.render.engine = 'CYCLES'
    scene.cycles.samples = samples
    scene.cycles.use_denoising = True
    scene.cycles.device = 'CPU'
    scene.render.resolution_x = 1600
    scene.render.resolution_y = 1000
    scene.render.film_transparent = True
    scene.render.image_settings.color_mode = 'RGBA'
    scene.view_settings.view_transform = 'AgX'
    scene.view_settings.look = 'AgX - Punchy'
    return floor


def camera(scene, target, az, el, dist, lens=50):
    cam = bpy.data.cameras.new('Cam')
    cam.lens = lens
    o = bpy.data.objects.new('Cam', cam)
    scene.collection.objects.link(o)
    a, e = math.radians(az), math.radians(el)
    t = Vector(target)
    o.location = t + Vector((dist * math.cos(e) * math.sin(a), -dist * math.cos(e) * math.cos(a), dist * math.sin(e)))
    o.rotation_euler = (t - o.location).to_track_quat('-Z', 'Y').to_euler()
    scene.camera = o
    return o


def export_glb(root, path):
    bpy.ops.object.select_all(action='DESELECT')
    root.select_set(True)
    for c in root.children_recursive:
        c.select_set(True)
    bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', use_selection=True, export_apply=True,
                              export_yup=True, export_image_format='JPEG', export_jpeg_quality=88,
                              export_draco_mesh_compression_enable=False)


def parse_args():
    argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
    opts = {'which': 'both', 'out': None, 'render': False, 'samples': 96}
    i = 0
    while i < len(argv):
        a = argv[i]
        if a == '--which':
            opts['which'] = argv[i + 1]; i += 1
        elif a == '--out':
            opts['out'] = argv[i + 1]; i += 1
        elif a == '--samples':
            opts['samples'] = int(argv[i + 1]); i += 1
        elif a == '--render':
            opts['render'] = True
        i += 1
    return opts


def main():
    opts = parse_args()
    scene = reset_scene()
    mats = Mats()
    built = {}
    if opts['which'] in ('overwatch', 'both'):
        built['overwatch'] = build_overwatch(mats, (0, 0, 0) if opts['which'] != 'both' else (-1.4, 0, 0))
    if opts['which'] in ('response', 'both'):
        built['response'] = build_response(mats, (0, 0, 0) if opts['which'] != 'both' else (0.6, 0, 0))

    if opts['out']:
        os.makedirs(opts['out'], exist_ok=True)
        for name, root in built.items():
            export_glb(root, os.path.join(opts['out'], f'{name}.glb'))
            print('exported', name)

    if opts['render'] and opts['out'] and len(built) == 1:
        name, root = next(iter(built.items()))
        if name == 'overwatch':
            target, shots = (0, 0.1, 0.05), [('hero', 35, 18, 3.4), ('side', 90, 4, 3.3), ('top', 20, 70, 3.3)]
        else:
            target, shots = (0, 0, 0.025), [('front', 32, 18, 0.95), ('top', 15, 65, 0.95)]
        zmin = min((o.matrix_world @ Vector(c)).z for o in root.children_recursive if o.type == 'MESH'
                   for c in o.bound_box)
        studio(scene, target, 3 if name == 'overwatch' else 1, opts['samples'], floor_z=zmin)
        for shot, az, el, dist in shots:
            camera(scene, target, az, el, dist)
            scene.render.filepath = os.path.join(opts['out'], f'{name}-{shot}.png')
            bpy.ops.render.render(write_still=True)
            print('rendered', shot)


if __name__ == '__main__':
    main()
