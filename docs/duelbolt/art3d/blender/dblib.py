# DUELBOLT 3D prop library — shared by every render (topics, leagues, tokens, scenes).
# Style: chunky rounded props, satin paint (no plastic gloss), DUELBOLT palette,
# one studio light rig and one camera angle for everything, transparent PNG with contact shadow.
import bpy, bmesh, math, random
from mathutils import Vector, Matrix, Euler

# ---------------------------------------------------------------- palette
HEX = {
    'W': '#F6F7FF', 'W2': '#D9DDF2', 'K': '#0E1433', 'K2': '#2A3157',
    'A': '#FFC447', 'CO': '#FF7A66', 'T': '#34D1BF', 'V': '#AC8FFF',
    'P': '#FF8FC0', 'B': '#6FA8FF', 'G': '#7BD88F', 'BR': '#B7774A',
    'WOOD': '#C98A55', 'CREAM': '#FFE9C2', 'SKY': '#BFE3FF',
}

def lin(h):
    h = h.lstrip('#')
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    f = lambda x: x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4
    return (f(c[0]), f(c[1]), f(c[2]), 1.0)

# ---------------------------------------------------------------- scene
def reset():
    for o in list(bpy.data.objects):
        bpy.data.objects.remove(o, do_unlink=True)
    for coll in (bpy.data.meshes, bpy.data.curves, bpy.data.materials, bpy.data.lights,
                 bpy.data.cameras, bpy.data.node_groups, bpy.data.images, bpy.data.fonts):
        for b in list(coll):
            if b.users == 0 or coll in (bpy.data.meshes, bpy.data.curves, bpy.data.materials):
                try:
                    coll.remove(b)
                except Exception:
                    pass
    random.seed(7)

_MATS = {}

def mat(key, rough=0.46, metal=0.0, coat=0.12, emit=0.0, color=None, noise=0.035, alpha=1.0, trans=0.0):
    """Satin paint by default. key = palette key or '#hex'."""
    name = 'm_%s_%s_%s_%s_%s' % (key, rough, metal, coat, emit)
    if trans:
        name += '_t%s' % trans
    if name in _MATS and _MATS[name].name in bpy.data.materials:
        return _MATS[name]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    bs = nt.nodes.get('Principled BSDF')
    col = lin(color or HEX.get(key, key))
    bs.inputs['Base Color'].default_value = col
    bs.inputs['Roughness'].default_value = rough
    bs.inputs['Metallic'].default_value = metal
    try:
        bs.inputs['Coat Weight'].default_value = coat
        bs.inputs['Coat Roughness'].default_value = 0.28
    except KeyError:
        pass
    if emit:
        bs.inputs['Emission Color'].default_value = col
        bs.inputs['Emission Strength'].default_value = emit
    if trans:
        bs.inputs['Transmission Weight'].default_value = trans
        bs.inputs['Roughness'].default_value = 0.08
        bs.inputs['IOR'].default_value = 1.45
    if noise:
        tc = nt.nodes.new('ShaderNodeTexCoord')
        nz = nt.nodes.new('ShaderNodeTexNoise')
        nz.inputs['Scale'].default_value = 38.0
        nz.inputs['Detail'].default_value = 6.0
        bump = nt.nodes.new('ShaderNodeBump')
        bump.inputs['Strength'].default_value = noise
        bump.inputs['Distance'].default_value = 0.02
        nt.links.new(tc.outputs['Object'], nz.inputs['Vector'])
        nt.links.new(nz.outputs['Fac'], bump.inputs['Height'])
        nt.links.new(bump.outputs['Normal'], bs.inputs['Normal'])
        # tiny roughness variation, like brushed paint
        mr = nt.nodes.new('ShaderNodeMapRange')
        mr.inputs['To Min'].default_value = rough * 0.85
        mr.inputs['To Max'].default_value = min(1, rough * 1.18)
        nt.links.new(nz.outputs['Fac'], mr.inputs['Value'])
        nt.links.new(mr.outputs['Result'], bs.inputs['Roughness'])
    _MATS[name] = m
    return m

def metal(key, rough=0.3):
    return mat(key, rough=rough, metal=1.0, coat=0.0, noise=0.02)

def glass(key='W'):
    return mat(key, rough=0.06, coat=0, noise=0, trans=1.0)

# ---------------------------------------------------------------- object helpers
def _link(ob):
    bpy.context.scene.collection.objects.link(ob)
    return ob

def _finish(ob, m=None, bevel=0.0, seg=4, smooth=True, sub=0):
    if m is not None:
        ob.data.materials.clear()
        ob.data.materials.append(m)
    if ob.type == 'MESH':
        if smooth:
            for p in ob.data.polygons:
                p.use_smooth = True
        if bevel:
            b = ob.modifiers.new('bev', 'BEVEL')
            b.width = bevel
            b.segments = seg
            b.limit_method = 'ANGLE'
            b.angle_limit = math.radians(35)
            b.harden_normals = True
            b.miter_outer = 'MITER_ARC'
        if sub:
            s = ob.modifiers.new('sub', 'SUBSURF')
            s.levels = sub
            s.render_levels = sub
    return ob

def _mesh_from_bm(bm, name):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    return _link(bpy.data.objects.new(name, me))

def place(ob, loc=(0, 0, 0), rot=(0, 0, 0), scale=None):
    ob.location = Vector(loc)
    ob.rotation_euler = Euler([math.radians(a) for a in rot], 'XYZ')
    if scale is not None:
        ob.scale = Vector(scale) if hasattr(scale, '__len__') else Vector((scale,) * 3)
    return ob

def box(size, loc=(0, 0, 0), rot=(0, 0, 0), m=None, bevel=0.06, seg=4, name='box'):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=Vector(size), verts=bm.verts)
    ob = _mesh_from_bm(bm, name)
    _finish(ob, m, bevel=bevel, seg=seg, smooth=True)
    return place(ob, loc, rot)

def cyl(r, h, loc=(0, 0, 0), rot=(0, 0, 0), m=None, bevel=0.04, verts=64, r2=None, name='cyl', seg=4):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=verts,
                          radius1=r, radius2=r if r2 is None else r2, depth=h)
    ob = _mesh_from_bm(bm, name)
    _finish(ob, m, bevel=bevel, seg=seg)
    return place(ob, loc, rot)

def sphere(r, loc=(0, 0, 0), rot=(0, 0, 0), m=None, scale=None, name='sph', seg=48):
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=seg // 2, radius=r)
    ob = _mesh_from_bm(bm, name)
    _finish(ob, m)
    return place(ob, loc, rot, scale)

def torus(R, r, loc=(0, 0, 0), rot=(0, 0, 0), m=None, name='tor', arc=360, seg=96, mseg=24):
    """Torus or partial ring (arc in degrees)."""
    bm = bmesh.new()
    verts_rings = []
    n = seg if arc >= 360 else max(8, int(seg * arc / 360))
    rings = n if arc >= 360 else n + 1
    for i in range(rings):
        a = math.radians(arc) * i / (n if arc < 360 else n)
        c = Vector((R * math.cos(a), R * math.sin(a), 0))
        d = Vector((math.cos(a), math.sin(a), 0))
        ring = []
        for j in range(mseg):
            b = 2 * math.pi * j / mseg
            p = c + d * (r * math.cos(b)) + Vector((0, 0, r * math.sin(b)))
            ring.append(bm.verts.new(p))
        verts_rings.append(ring)
    for i in range(rings if arc >= 360 else rings - 1):
        r0 = verts_rings[i]
        r1 = verts_rings[(i + 1) % rings]
        for j in range(mseg):
            bm.faces.new((r0[j], r0[(j + 1) % mseg], r1[(j + 1) % mseg], r1[j]))
    if arc < 360:
        for ring in (verts_rings[0], verts_rings[-1]):
            ctr = sum((v.co for v in ring), Vector()) / mseg
            cv = bm.verts.new(ctr)
            for j in range(mseg):
                bm.faces.new((ring[j], ring[(j + 1) % mseg], cv))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    ob = _mesh_from_bm(bm, name)
    _finish(ob, m)
    return place(ob, loc, rot)

def lathe(profile, loc=(0, 0, 0), rot=(0, 0, 0), m=None, steps=72, name='lathe'):
    """profile: list of (radius, z) from bottom to top; spun around Z. Caps closed at r=0 points."""
    bm = bmesh.new()
    rings = []
    for (r, z) in profile:
        ring = []
        if r <= 1e-5:
            ring = [bm.verts.new((0, 0, z))]
        else:
            for i in range(steps):
                a = 2 * math.pi * i / steps
                ring.append(bm.verts.new((r * math.cos(a), r * math.sin(a), z)))
        rings.append(ring)
    for k in range(len(rings) - 1):
        A_, B_ = rings[k], rings[k + 1]
        if len(A_) == 1 and len(B_) == 1:
            continue
        if len(A_) == 1:
            for i in range(steps):
                bm.faces.new((A_[0], B_[i], B_[(i + 1) % steps]))
        elif len(B_) == 1:
            for i in range(steps):
                bm.faces.new((A_[i], A_[(i + 1) % steps], B_[0]))
        else:
            for i in range(steps):
                bm.faces.new((A_[i], A_[(i + 1) % steps], B_[(i + 1) % steps], B_[i]))
    # close open ends
    for ring in (rings[0], rings[-1]):
        if len(ring) > 1:
            bm.faces.new(ring)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    ob = _mesh_from_bm(bm, name)
    _finish(ob, m)
    return place(ob, loc, rot)

def smooth_profile(pts, n=6):
    """Chaikin-smooth a lathe profile (keeps endpoints)."""
    for _ in range(n // 3 or 1):
        out = [pts[0]]
        for i in range(len(pts) - 1):
            a, b = Vector(pts[i]), Vector(pts[i + 1])
            out.append(tuple(a.lerp(b, 0.25)))
            out.append(tuple(a.lerp(b, 0.75)))
        out.append(pts[-1])
        pts = out
    return pts

def slab(pts, depth, loc=(0, 0, 0), rot=(0, 0, 0), m=None, bevel=0.03, name='slab', res=12):
    """Extrude a closed 2D polygon / spline (list of (x,y)) along local Z, centred, rounded edges.
    Points may be tuples (x,y) or ('c', x, y) for smooth spline points."""
    cu = bpy.data.curves.new(name, 'CURVE')
    cu.dimensions = '2D'
    cu.fill_mode = 'BOTH'
    cu.extrude = max(0.0, depth / 2 - bevel)
    cu.bevel_depth = bevel
    cu.bevel_resolution = 4
    cu.resolution_u = res
    sp = cu.splines.new('BEZIER')
    sp.bezier_points.add(len(pts) - 1)
    for bp, p in zip(sp.bezier_points, pts):
        smooth = len(p) == 3
        x, y = (p[1], p[2]) if smooth else p
        bp.co = (x, y, 0)
        bp.handle_left_type = bp.handle_right_type = 'AUTO' if smooth else 'VECTOR'
    sp.use_cyclic_u = True
    ob = _link(bpy.data.objects.new(name, cu))
    if m is not None:
        cu.materials.append(m)
    return place(ob, loc, rot)

def tube(points, r, m=None, name='tube', closed=False, res=12, cap=True):
    """Round tube along a 3D poly-spline (smooth)."""
    cu = bpy.data.curves.new(name, 'CURVE')
    cu.dimensions = '3D'
    cu.bevel_depth = r
    cu.bevel_resolution = 6
    cu.resolution_u = res
    cu.use_fill_caps = cap
    sp = cu.splines.new('BEZIER')
    sp.bezier_points.add(len(points) - 1)
    for bp, p in zip(sp.bezier_points, points):
        bp.co = p[:3]
        bp.radius = p[3] if len(p) > 3 else 1.0
        bp.handle_left_type = bp.handle_right_type = 'AUTO'
    sp.use_cyclic_u = closed
    ob = _link(bpy.data.objects.new(name, cu))
    if m is not None:
        cu.materials.append(m)
    return ob

def text(s, size=1.0, depth=0.1, loc=(0, 0, 0), rot=(0, 0, 0), m=None, font=None, bevel=0.02, align='CENTER', name='txt'):
    cu = bpy.data.curves.new(name, 'FONT')
    cu.body = s
    cu.size = size
    cu.extrude = max(0.0, depth / 2 - bevel)
    cu.bevel_depth = bevel
    cu.bevel_resolution = 3
    cu.align_x = align
    cu.align_y = 'CENTER'
    if font:
        try:
            cu.font = bpy.data.fonts.load(font, check_existing=True)
        except Exception:
            pass
    ob = _link(bpy.data.objects.new(name, cu))
    if m is not None:
        cu.materials.append(m)
    return place(ob, loc, rot)

def group(name, objs, loc=(0, 0, 0), rot=(0, 0, 0), scale=1.0):
    e = bpy.data.objects.new(name, None)
    _link(e)
    for o in objs:
        o.parent = e
    return place(e, loc, rot, scale)

def star_pts(n=5, r1=1.0, r2=0.45, rot=90):
    out = []
    for i in range(n * 2):
        a = math.radians(rot) + math.pi * i / n
        r = r1 if i % 2 == 0 else r2
        out.append((r * math.cos(a), r * math.sin(a)))
    return out

def circle_pts(r=1.0, n=48, cx=0, cy=0):
    return [(cx + r * math.cos(2 * math.pi * i / n), cy + r * math.sin(2 * math.pi * i / n)) for i in range(n)]

BOLT = [(0.136, 0.976), (-0.664, -0.112), (-0.144, -0.112), (-0.314, -0.942), (0.596, 0.238), (0.056, 0.238), (0.246, 0.976)]

def bolt_pts(s=1.0):
    return [(x * s, y * s) for x, y in BOLT]

# ---------------------------------------------------------------- studio
VIEW = {'vt': 'Standard', 'look': 'None', 'exp': -0.55}
def studio(res=512, samples=96, hue=None, shadow=0.55, fit=0.76, elev=20, azim=-28, lens=70, floor=True):
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'
    try:
        sc.cycles.device = 'GPU'
        prefs = bpy.context.preferences.addons['cycles'].preferences
        for t in ('METAL', 'OPTIX', 'CUDA'):
            try:
                prefs.compute_device_type = t
                prefs.refresh_devices()
                if any(d.type == t for d in prefs.devices):
                    for d in prefs.devices:
                        d.use = True
                    break
            except Exception:
                continue
        else:
            sc.cycles.device = 'CPU'
    except Exception:
        sc.cycles.device = 'CPU'
    sc.cycles.samples = samples
    sc.cycles.use_denoising = True
    try:
        sc.cycles.denoiser = 'OPENIMAGEDENOISE'
    except Exception:
        pass
    sc.cycles.max_bounces = 6
    sc.cycles.transparent_max_bounces = 8
    sc.render.film_transparent = True
    sc.render.resolution_x = res
    sc.render.resolution_y = res
    sc.render.resolution_percentage = 100
    sc.render.image_settings.file_format = 'PNG'
    sc.render.image_settings.color_mode = 'RGBA'
    sc.render.image_settings.color_depth = '8'
    sc.view_settings.view_transform = VIEW.get('vt', 'Standard')
    try:
        sc.view_settings.look = VIEW.get('look', 'None')
    except Exception:
        pass
    sc.view_settings.exposure = VIEW.get('exp', -0.15)
    # world: soft neutral ambient
    w = sc.world or bpy.data.worlds.new('w')
    sc.world = w
    w.use_nodes = True
    bg = w.node_tree.nodes.get('Background')
    bg.inputs['Color'].default_value = lin('#3A4270')
    bg.inputs['Strength'].default_value = 0.55
    # lights: big warm key top-left, cool fill right, coloured rim behind
    def area(name, loc, power, size, color, target=(0, 0, 0.35)):
        ld = bpy.data.lights.new(name, 'AREA')
        ld.energy = power
        ld.size = size
        ld.color = color[:3]
        lo = _link(bpy.data.objects.new(name, ld))
        lo.location = loc
        d = Vector(target) - Vector(loc)
        lo.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
        return lo
    area('key', (-3.2, -3.6, 5.2), 900, 4.5, (1.0, 0.96, 0.9))
    area('fill', (4.4, -2.6, 1.8), 260, 3.5, (0.86, 0.92, 1.0))
    rim_col = lin(HEX[hue]) if hue in HEX else (1, 1, 1, 1)
    area('rim', (2.2, 4.6, 3.6), 520, 3.0, tuple(0.55 + 0.45 * c for c in rim_col[:3]))
    # shadow catcher floor
    if floor:
        bm = bmesh.new()
        bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=20)
        fl = _mesh_from_bm(bm, 'floor')
        fl.is_shadow_catcher = True
        fl.data.materials.append(mat('W', noise=0))
    # camera
    cd = bpy.data.cameras.new('cam')
    cd.lens = lens
    cam = _link(bpy.data.objects.new('cam', cd))
    sc.camera = cam
    sc['_fit'] = fit
    sc['_elev'] = elev
    sc['_azim'] = azim
    return cam

def _scene_bbox():
    dg = bpy.context.evaluated_depsgraph_get()
    pts = []
    for ob in bpy.context.scene.objects:
        if ob.type not in ('MESH', 'CURVE', 'FONT') or ob.name == 'floor' or ob.hide_render:
            continue
        ev = ob.evaluated_get(dg)
        try:
            me = ev.to_mesh()
        except Exception:
            continue
        mw = ev.matrix_world
        for v in me.vertices:
            pts.append(mw @ v.co)
        ev.to_mesh_clear()
    return pts

def frame(fit=None, elev=None, azim=None, center_bias=(0, 0)):
    """Aim the camera from (elev, azim) and move it so every vertex fits in fit*frame."""
    sc = bpy.context.scene
    cam = sc.camera
    fit = fit or sc.get('_fit', 0.8)
    elev = sc.get('_elev', 20) if elev is None else elev
    azim = sc.get('_azim', -28) if azim is None else azim
    pts = _scene_bbox()
    if not pts:
        return
    mn = Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts)))
    mx = Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))
    ctr = (mn + mx) / 2
    e, a = math.radians(elev), math.radians(azim)
    d = Vector((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e)))
    rot = (-d).to_track_quat('-Z', 'Y')
    cam.rotation_euler = rot.to_euler()
    lens = cam.data.lens
    half = (cam.data.sensor_width / 2) / lens  # tan(fov/2)
    # iterate: project points in camera space, adjust distance and centre
    target = ctr.copy()
    dist = (mx - mn).length * 2.0
    for _ in range(6):
        cam.location = target + d * dist
        bpy.context.view_layer.update()
        inv = cam.matrix_world.inverted()
        xs, ys = [], []
        for p in pts:
            q = inv @ p
            z = -q.z
            xs.append(q.x / (z * half))
            ys.append(q.y / (z * half))
        cx, cy = (max(xs) + min(xs)) / 2, (max(ys) + min(ys)) / 2
        ext = max(max(xs) - min(xs), max(ys) - min(ys)) / 2
        # shift target by the centre offset (in world units at target depth)
        right = cam.matrix_world.to_3x3() @ Vector((1, 0, 0))
        up = cam.matrix_world.to_3x3() @ Vector((0, 1, 0))
        target = target + right * (cx - center_bias[0]) * dist * half + up * (cy - center_bias[1]) * dist * half
        dist = dist * ext / fit
    cam.location = target + d * dist
    bpy.context.view_layer.update()

def render(path, fit=None, elev=None, azim=None, center_bias=(0, 0)):
    frame(fit, elev, azim, center_bias)
    sc = bpy.context.scene
    sc.render.filepath = path
    bpy.ops.render.render(write_still=True)
    return path

def wobble(objs, deg=2.5, seed=None):
    """Hand-placed feel: tiny random rotation on each part."""
    rnd = random.Random(seed)
    for o in objs:
        o.rotation_euler.x += math.radians(rnd.uniform(-deg, deg) * 0.4)
        o.rotation_euler.y += math.radians(rnd.uniform(-deg, deg) * 0.4)
        o.rotation_euler.z += math.radians(rnd.uniform(-deg, deg))

def mat_bands(k1, k2, scale=3.0, rough=0.5, axis='Z', distort=1.5):
    name = 'bands_%s_%s_%s' % (k1, k2, scale)
    if name in bpy.data.materials:
        return bpy.data.materials[name]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    bs = nt.nodes.get('Principled BSDF')
    bs.inputs['Roughness'].default_value = rough
    tc = nt.nodes.new('ShaderNodeTexCoord')
    wv = nt.nodes.new('ShaderNodeTexWave')
    wv.bands_direction = axis
    wv.inputs['Scale'].default_value = scale
    wv.inputs['Distortion'].default_value = distort
    wv.inputs['Detail'].default_value = 2
    ramp = nt.nodes.new('ShaderNodeValToRGB')
    ramp.color_ramp.interpolation = 'CONSTANT'
    ramp.color_ramp.elements[0].color = lin(HEX.get(k1, k1))
    ramp.color_ramp.elements[1].position = 0.5
    ramp.color_ramp.elements[1].color = lin(HEX.get(k2, k2))
    nt.links.new(tc.outputs['Object'], wv.inputs['Vector'])
    nt.links.new(wv.outputs['Fac'], ramp.inputs['Fac'])
    nt.links.new(ramp.outputs['Color'], bs.inputs['Base Color'])
    return m

def grille(key='W2', scale=60.0, rough=0.35, metal=0.9):
    """Mic-grille / mesh look: metal with a fine checker bump."""
    name = 'grille_%s_%s' % (key, scale)
    if name in bpy.data.materials:
        return bpy.data.materials[name]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    bs = nt.nodes.get('Principled BSDF')
    bs.inputs['Base Color'].default_value = lin(HEX.get(key, key))
    bs.inputs['Metallic'].default_value = metal
    bs.inputs['Roughness'].default_value = rough
    tc = nt.nodes.new('ShaderNodeTexCoord')
    ck = nt.nodes.new('ShaderNodeTexChecker')
    ck.inputs['Scale'].default_value = scale
    bump = nt.nodes.new('ShaderNodeBump')
    bump.inputs['Strength'].default_value = 0.6
    bump.inputs['Distance'].default_value = 0.01
    nt.links.new(tc.outputs['Object'], ck.inputs['Vector'])
    nt.links.new(ck.outputs['Fac'], bump.inputs['Height'])
    nt.links.new(bump.outputs['Normal'], bs.inputs['Normal'])
    return m

def soccer_ball(r=0.8, loc=(0, 0, 0.8), white='W', dark='K', name='ball'):
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=1, radius=1.0)
    bmesh.ops.bevel(bm, geom=list(bm.verts), offset=100/3, offset_type='PERCENT', affect='VERTICES', segments=1)
    # percent offset of 1/3 edge length
    bmesh.ops.inset_individual(bm, faces=list(bm.faces), thickness=0.018, depth=-0.012)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me); bm.free()
    ob = _link(bpy.data.objects.new(name, me))
    ob.data.materials.append(mat(white, rough=0.42))
    ob.data.materials.append(mat(dark, rough=0.42))
    for p in ob.data.polygons:
        p.use_smooth = True
        p.material_index = 1 if len(p.vertices) == 5 else 0
    s = ob.modifiers.new('sub', 'SUBSURF'); s.subdivision_type = 'SIMPLE'; s.levels = 3; s.render_levels = 3
    c = ob.modifiers.new('cast', 'CAST'); c.factor = 1.0
    s2 = ob.modifiers.new('sub2', 'SUBSURF'); s2.levels = 1; s2.render_levels = 1
    ob.scale = (r, r, r)
    ob.location = loc
    return ob
