# DUELBOLT topic props. Each builder makes one prop standing on the floor (z=0), roughly 2 units across.
import math
from dblib import *
from dblib import _finish, _mesh_from_bm, _link

T = {}

def topic(fn):
    T[fn.__name__.rstrip('_')] = fn
    return fn

# ------------------------------------------------------------ start-screen set
@topic
def pop():
    # vintage stage mic on a short stand
    head = lathe(smooth_profile([(0, 1.28), (0.34, 1.32), (0.50, 1.55), (0.53, 1.90), (0.48, 2.22), (0.27, 2.42), (0, 2.46)], 6),
                 m=grille('#3B4577', 26, rough=0.38, metal=0.6), name='head')
    band = torus(0.525, 0.075, loc=(0, 0, 1.86), m=mat('W', rough=0.35), name='band')
    neck = cyl(0.16, 0.28, loc=(0, 0, 1.20), m=mat('K'), bevel=0.03)
    rod = cyl(0.07, 1.05, loc=(0, 0, 0.62), m=mat('W'), bevel=0.02)
    knob = cyl(0.12, 0.14, loc=(0, 0, 0.96), m=mat('K'), bevel=0.03)
    base = lathe([(0, 0), (0.62, 0), (0.66, 0.05), (0.62, 0.14), (0.20, 0.20), (0, 0.21)], m=mat('K'), name='base')
    g = group('pop', [head, band, neck, rod, knob, base], rot=(0, 0, 0))
    head.rotation_euler.x = 0
    return g

@topic
def movies():
    k, w = mat('K'), mat('W')
    body = box((1.9, 0.22, 1.25), loc=(0, 0, 0.66), m=k, bevel=0.05)
    lines = [box((1.3 - i * 0.25, 0.04, 0.09), loc=(-0.2 + i * 0.12, -0.12, 0.92 - i * 0.24), m=w, bevel=0.02) for i in range(3)]
    hinge = cyl(0.07, 0.26, loc=(-0.92, 0, 1.33), rot=(90, 0, 0), m=mat('W2'), bevel=0.01)
    # clapper stick, opened ~18 degrees
    stick = box((1.92, 0.22, 0.26), loc=(0, 0, 0), m=k, bevel=0.04)
    stripes = [slab([(-0.12, -0.13), (0.06, -0.13), (0.18, 0.13), (0.0, 0.13)], 0.24, loc=(-0.62 + i * 0.42, 0, 0), rot=(90, 0, 0), m=w, bevel=0.01) for i in range(4)]
    for o in [stick] + stripes:
        o.location.x += 0.96
        o.location.z += 0.14
    clap = group('clap', [stick] + stripes, loc=(-0.92, 0, 1.33), rot=(0, -16, 0))
    stand = group('movies', [body, hinge, clap] + lines, rot=(0, 0, 8))
    return stand

@topic
def capitals():
    w, w2, k, a = mat('W'), mat('W2'), mat('K'), mat('A', rough=0.3, metal=0.6)
    base = box((2.1, 1.0, 0.2), loc=(0, 0, 0.1), m=w2, bevel=0.04)
    step = box((1.8, 0.85, 0.12), loc=(0, 0, 0.26), m=w, bevel=0.03)
    roof = box((1.7, 0.8, 0.14), loc=(0, 0, 1.0), m=w, bevel=0.04)
    cols = [cyl(0.075, 0.62, loc=(-0.6 + i * 0.24, -0.3, 0.63), m=w, bevel=0.015, verts=24) for i in range(6)]
    back = box((1.5, 0.5, 0.6), loc=(0, 0.08, 0.63), m=k, bevel=0.02)
    drum = cyl(0.42, 0.34, loc=(0, 0, 1.24), m=w, bevel=0.03)
    drumcols = [cyl(0.035, 0.30, loc=(0.44 * math.cos(a_), 0.44 * math.sin(a_), 1.24), m=w2, bevel=0.0, verts=12) for a_ in [math.radians(200 + i * 20) for i in range(8)]]
    dome = lathe(smooth_profile([(0.46, 1.40), (0.46, 1.48), (0.40, 1.70), (0.26, 1.86), (0.0, 1.92)], 6), m=w, name='dome')
    lantern = cyl(0.07, 0.16, loc=(0, 0, 1.98), m=w2, bevel=0.01)
    pole = cyl(0.018, 0.36, loc=(0, 0, 2.2), m=k, bevel=0, verts=12)
    flag = slab([(0, 0), (0.26, 0.02), (0.24, -0.15), (0, -0.14)], 0.02, loc=(0.0, 0, 2.38), rot=(90, 0, 0), m=mat('CO'), bevel=0.005)
    return group('capitals', [base, step, roof, back, drum, dome, lantern, pole, flag] + cols + drumcols, rot=(0, 0, 0))

@topic
def football():
    b = soccer_ball(0.85, loc=(0, 0, 0.85))
    return group('football', [b], rot=(0, 0, 0))

@topic
def space():
    p = sphere(0.78, loc=(0, 0, 1.05), m=mat_bands('#8E6CF5', '#C9B6FF', scale=2.0), name='planet')
    p.rotation_euler = Euler((math.radians(18), math.radians(-12), 0))
    ring = torus(1.28, 0.07, loc=(0, 0, 1.05), rot=(16, -10, 0), m=mat('A', rough=0.38), name='ring')
    ring.scale = (1, 1, 0.4)
    ring2 = torus(1.10, 0.04, loc=(0, 0, 1.05), rot=(16, -10, 0), m=mat('CREAM'), name='ring2')
    ring2.scale = (1, 1, 0.4)
    moon = sphere(0.18, loc=(1.15, -0.4, 1.95), m=mat('W'))
    star = slab(star_pts(4, 0.16, 0.05), 0.06, loc=(-1.15, -0.2, 1.9), rot=(80, 0, 10), m=mat('A', emit=0.4))
    return group('space', [p, ring, ring2, moon, star])

@topic
def animals():
    o, w, k = mat('CO'), mat('W'), mat('K')
    head = sphere(0.72, loc=(0, 0, 0.9), m=o, scale=(1.0, 0.85, 0.82), name='head')
    snout = sphere(0.42, loc=(0, -0.48, 0.72), m=w, scale=(1.0, 1.1, 0.7))
    nose = sphere(0.1, loc=(0, -0.92, 0.80), m=k, scale=(1.2, 0.9, 0.8))
    cheekL = sphere(0.34, loc=(-0.42, -0.36, 0.72), m=w, scale=(1, 0.8, 0.7))
    cheekR = sphere(0.34, loc=(0.42, -0.36, 0.72), m=w, scale=(1, 0.8, 0.7))
    eyeL = sphere(0.075, loc=(-0.26, -0.58, 1.08), m=k)
    eyeR = sphere(0.075, loc=(0.26, -0.58, 1.08), m=k)
    ears = []
    for sx in (-1, 1):
        e = lathe([(0, 0), (0.28, 0), (0.22, 0.25), (0.08, 0.5), (0, 0.56)], loc=(sx * 0.46, 0.05, 1.32), rot=(-8, sx * 22, 0), m=o, name='ear')
        e.scale = (1, 0.45, 1)
        ei = lathe([(0, 0), (0.17, 0), (0.12, 0.2), (0.04, 0.36), (0, 0.4)], loc=(sx * 0.45, -0.04, 1.36), rot=(-8, sx * 22, 0), m=mat('K2'), name='eari')
        ei.scale = (1, 0.35, 1)
        ears += [e, ei]
    return group('animals', [head, snout, nose, cheekL, cheekR, eyeL, eyeR] + ears, rot=(0, 0, 10))

@topic
def food():
    cheese = slab([(0, -1.05), (0.72, 0.62), (-0.72, 0.62)], 0.18, loc=(0, 0, 0.12), rot=(0, 0, 0), m=mat('A', rough=0.5), bevel=0.05)
    crust = tube([(-0.80, 0.66, 0.14), (0, 0.80, 0.17), (0.80, 0.66, 0.14)], 0.16, m=mat('WOOD', rough=0.6))
    peps = [cyl(0.15, 0.05, loc=(x, y, 0.235), m=mat('CO'), bevel=0.02) for x, y in [(-0.18, 0.25), (0.25, 0.18), (0.02, -0.3), (-0.05, 0.0)]]
    basil = [slab([('c', 0, -0.08), ('c', 0.05, 0), ('c', 0, 0.08), ('c', -0.05, 0)], 0.02, loc=(x, y, 0.225), rot=(0, 0, r), m=mat('G')) for x, y, r in [(0.2, 0.42, 30), (-0.3, 0.42, -20)]]
    g = group('food', [cheese, crust] + peps + basil, rot=(28, 0, 18))
    g.location.z = 0.55
    return g

@topic
def history():
    w, w2 = mat('CREAM', rough=0.62), mat('#E9D3A8', rough=0.65)
    def fluted(r, h, flutes=14, depth=0.06):
        bm = bmesh.new()
        n = flutes * 8
        rings = []
        for zi in range(2):
            ring = []
            for i in range(n):
                a = 2 * math.pi * i / n
                rr = r * (1 - depth * (0.5 + 0.5 * math.cos(flutes * a)) ** 2)
                ring.append(bm.verts.new((rr * math.cos(a), rr * math.sin(a), zi * h)))
            rings.append(ring)
        for i in range(n):
            bm.faces.new((rings[0][i], rings[0][(i + 1) % n], rings[1][(i + 1) % n], rings[1][i]))
        bm.faces.new(list(reversed(rings[0])))
        bm.faces.new(rings[1])
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        return _mesh_from_bm(bm, 'flute')
    shaft = _finish(fluted(0.34, 1.35), w, bevel=0.02)
    shaft.location = (-0.35, 0, 0.22)
    plinth = box((0.95, 0.95, 0.22), loc=(-0.35, 0, 0.11), m=w2, bevel=0.04)
    torusb = torus(0.36, 0.06, loc=(-0.35, 0, 0.27), m=w)
    cap = box((0.92, 0.92, 0.16), loc=(-0.35, 0, 1.64), m=w2, bevel=0.04)
    echinus = cyl(0.36, 0.1, r2=0.44, loc=(-0.35, 0, 1.52), m=w, bevel=0.02)
    frag = _finish(fluted(0.3, 0.7), w, bevel=0.02)
    frag.location = (0.15, -0.2, 0.3)
    frag.rotation_euler = Euler((0, math.radians(90), math.radians(-20)))
    chip = box((0.18, 0.14, 0.12), loc=(0.15, -0.55, 0.06), rot=(10, 20, 35), m=w2, bevel=0.03)
    return group('history', [shaft, plinth, torusb, cap, echinus, frag, chip], rot=(0, 0, 0))

@topic
def games():
    pad_outline = [('c', -1.0, 0.1), ('c', -0.75, 0.45), ('c', 0.0, 0.40), ('c', 0.75, 0.45), ('c', 1.0, 0.1), ('c', 0.92, -0.42), ('c', 0.62, -0.5), ('c', 0.3, -0.18), ('c', 0.0, -0.16), ('c', -0.3, -0.18), ('c', -0.62, -0.5), ('c', -0.92, -0.42)]
    body = slab(pad_outline, 0.34, loc=(0, 0, 0.2), m=mat('W'), bevel=0.12)
    dx = box((0.36, 0.11, 0.08), loc=(-0.55, 0.02, 0.41), m=mat('K'), bevel=0.025)
    dy = box((0.11, 0.36, 0.08), loc=(-0.55, 0.02, 0.41), m=mat('K'), bevel=0.025)
    btn = [cyl(0.07, 0.08, loc=(0.55 + x, 0.02 + y, 0.41), m=mat(c), bevel=0.025) for x, y, c in [(0, 0.14, 'A'), (0.14, 0, 'T'), (0, -0.14, 'CO'), (-0.14, 0, 'V')]]
    sticks = [cyl(0.1, 0.1, loc=(x, -0.22, 0.42), m=mat('K2'), bevel=0.03) for x in (-0.22, 0.22)]
    g = group('games', [body, dx, dy] + btn + sticks, rot=(52, 0, 0))
    g.location.z = 0.45
    return g

@topic
def flags():
    pole = cyl(0.05, 2.3, loc=(-0.75, 0, 1.15), m=mat('W2', rough=0.3, metal=0.7), bevel=0.01, verts=24)
    knob = sphere(0.1, loc=(-0.75, 0, 2.33), m=mat('A', rough=0.3, metal=0.6))
    base = cyl(0.3, 0.12, loc=(-0.75, 0, 0.06), m=mat('K'), bevel=0.03)
    # waving cloth in three stripes
    bm = bmesh.new()
    nx, ny = 28, 12
    W_, H_ = 1.55, 1.0
    vs = [[bm.verts.new((W_ * i / nx, 0.12 * math.sin(i / nx * 2.6 * math.pi) * (i / nx) ** 0.7, -H_ * j / ny)) for j in range(ny + 1)] for i in range(nx + 1)]
    for i in range(nx):
        for j in range(ny):
            f = bm.faces.new((vs[i][j], vs[i + 1][j], vs[i + 1][j + 1], vs[i][j + 1]))
            f.material_index = 0 if j < ny / 3 else (1 if j < 2 * ny / 3 else 2)
    cloth = _mesh_from_bm(bm, 'cloth')
    for mm in (mat('W'), mat('B'), mat('CO')):
        cloth.data.materials.append(mm)
    for p in cloth.data.polygons:
        p.use_smooth = True
    so = cloth.modifiers.new('sol', 'SOLIDIFY'); so.thickness = 0.03
    cloth.location = (-0.72, 0, 2.18)
    return group('flags', [pole, knob, base, cloth], rot=(0, 0, 12))

@topic
def dinosaurs():
    g_, w, k = mat('W', rough=0.5), mat('W'), mat('K')
    body = sphere(0.62, loc=(0, 0, 0.75), m=g_, scale=(1.25, 0.72, 0.78), name='body')
    neck = tube([(0.5, 0, 0.95, 0.30), (0.85, 0, 1.45, 0.20), (0.92, 0, 1.85, 0.17)], 1.0, m=g_)
    head = sphere(0.26, loc=(1.05, 0, 1.98), m=g_, scale=(1.35, 0.85, 0.8))
    eye = sphere(0.045, loc=(1.12, -0.2, 2.05), m=k)
    tail = tube([(-0.6, 0, 0.75, 0.30), (-1.05, 0, 0.55, 0.18), (-1.4, 0, 0.42, 0.08), (-1.6, 0, 0.5, 0.02)], 1.0, m=g_)
    legs = [cyl(0.13, 0.5, loc=(x, y, 0.25), m=g_, bevel=0.06) for x in (-0.4, 0.4) for y in (-0.22, 0.22)]
    belly = sphere(0.5, loc=(0, -0.12, 0.62), m=mat('A'), scale=(1.15, 0.6, 0.55))
    plates = [slab([(-0.09, 0), (0, 0.16), (0.09, 0)], 0.05, loc=(x, 0, z), rot=(90, 0, -r), m=mat('CO')) for x, z, r in [(-0.45, 1.18, 20), (-0.12, 1.24, 0), (0.22, 1.2, -15)]]
    return group('dinosaurs', [body, neck, head, eye, tail, belly] + legs + plates, rot=(0, 0, -12))

@topic
def heroes():
    nx, ny = 20, 16
    def bands(i, j):
        return 0
    cape = wave_cloth(1.5, 1.6, nx, ny, 0.12, bands, (-0.75, 0.3, 1.9), name='cape', mats=[mat('CO', rough=0.6)])
    # taper cape: narrow at the top
    for v in cape.data.vertices:
        t = -v.co.z / 1.6
        v.co.x = 0.75 + (v.co.x - 0.75) * (0.55 + 0.45 * t)
        v.co.y = 0.12 * math.sin((v.co.x / 1.5) * 3 * math.pi) * t
    collar = tube([(-0.45, 0.2, 1.92), (0, 0.05, 1.97), (0.45, 0.2, 1.92)], 0.08, m=mat('A'))
    mask = slab([('c', -0.95, 0.05), ('c', -0.7, 0.32), ('c', 0, 0.12), ('c', 0.7, 0.32), ('c', 0.95, 0.05), ('c', 0.7, -0.25), ('c', 0.2, -0.18), ('c', 0, -0.05), ('c', -0.2, -0.18), ('c', -0.7, -0.25)], 0.14, loc=(0, -0.3, 1.3), rot=(84, 0, 0), m=mat('K'), bevel=0.05)
    eyes = [slab([('c', -0.2, 0), ('c', 0, 0.1), ('c', 0.2, 0.02), ('c', 0, -0.08)], 0.08, loc=(x, -0.38, 1.32), rot=(84, 0, -s * 8), m=mat('W')) for x, s in ((-0.42, 1), (0.42, -1))]
    emblem = slab(bolt_pts(0.26), 0.07, loc=(0, -0.1, 0.62), rot=(84, 0, 0), m=mat('A'), bevel=0.02)
    return group('heroes', [cape, collar, mask, emblem] + eyes)

# ------------------------------------------------------------ batch A
def heart_pts(s=1.0):
    return [('c', 0, -0.95 * s), ('c', -0.62 * s, -0.25 * s), ('c', -0.95 * s, 0.25 * s), ('c', -0.8 * s, 0.72 * s), ('c', -0.42 * s, 0.86 * s), (0, 0.55 * s),
            ('c', 0.42 * s, 0.86 * s), ('c', 0.8 * s, 0.72 * s), ('c', 0.95 * s, 0.25 * s), ('c', 0.62 * s, -0.25 * s)]

def pin(loc, s=1.0, m=None, rot=(0, 0, 0)):
    head = sphere(0.32 * s, loc=(0, 0, 0.62 * s), m=m)
    tip = cyl(0.25 * s, 0.5 * s, r2=0.0, loc=(0, 0, 0.36 * s), rot=(180, 0, 0), m=m, bevel=0, verts=48)
    tip.location.z = 0.42 * s
    dot = sphere(0.12 * s, loc=(0, -0.24 * s, 0.66 * s), m=mat('W'))
    return group('pin', [head, tip, dot], loc=loc, rot=rot)

@topic
def geo():
    globe = sphere(0.72, loc=(0, 0, 1.18), m=mat('B', rough=0.45))
    # continents: blobs slightly proud of the surface
    land = []
    rnd = random.Random(3)
    for k in range(9):
        th, ph = rnd.uniform(0, 2 * math.pi), rnd.uniform(-0.9, 0.9)
        d = Vector((math.cos(ph) * math.cos(th), math.cos(ph) * math.sin(th), math.sin(ph)))
        b = sphere(rnd.uniform(0.2, 0.32), loc=Vector((0, 0, 1.18)) + d * 0.66, m=mat('G', rough=0.55))
        b.scale = (1.5, 1.1, 0.55)
        b.rotation_euler = d.to_track_quat('Z', 'Y').to_euler()
        land.append(b)
    arc = torus(0.86, 0.035, loc=(0, 0, 1.18), rot=(90, 0, 25), m=mat('W2', rough=0.3, metal=0.7), arc=200)
    arc.rotation_euler = Euler((math.radians(90), math.radians(-110), math.radians(25)))
    stem = cyl(0.06, 0.4, loc=(0, 0, 0.26), m=mat('W2', rough=0.3, metal=0.7), bevel=0.01)
    base = lathe([(0, 0), (0.5, 0), (0.52, 0.06), (0.42, 0.14), (0.12, 0.18), (0, 0.18)], m=mat('K'))
    p = pin((0.35, -0.42, 1.55), 0.75, m=mat('CO'), rot=(-15, 20, 0))
    return group('geo', [globe, arc, stem, base] + land + [p])

@topic
def body():
    h = slab(heart_pts(0.95), 0.62, loc=(0, 0, 1.0), rot=(90, 0, 0), m=mat('#E8475F', rough=0.42), bevel=0.28)
    line = tube([(-1.15, -0.42, 0.98), (-0.55, -0.42, 0.98), (-0.38, -0.42, 1.32), (-0.18, -0.42, 0.62), (0.02, -0.42, 1.15), (0.18, -0.42, 0.98), (1.15, -0.42, 0.98)], 0.055, m=mat('W'), res=4)
    for bp in line.data.splines[0].bezier_points:
        bp.handle_left_type = bp.handle_right_type = 'VECTOR'
    return group('body', [h, line], rot=(0, 0, 0))

@topic
def olympics():
    cup = lathe(smooth_profile([(0, 0.0), (0.09, 0.0), (0.12, 0.9), (0.34, 1.45), (0.38, 1.6), (0, 1.6)], 3), m=mat('A', rough=0.3, metal=0.75))
    grip = [torus(0.125 + 0.02 * i, 0.03, loc=(0, 0, 0.35 + i * 0.18), m=mat('K')) for i in range(3)]
    rim = torus(0.38, 0.05, loc=(0, 0, 1.6), m=mat('A', rough=0.3, metal=0.75))
    fl1 = lathe(smooth_profile([(0, 1.55), (0.3, 1.65), (0.33, 1.9), (0.18, 2.25), (0.04, 2.55), (0, 2.6)], 6), m=mat('#FF8A3D', emit=1.0))
    fl2 = lathe(smooth_profile([(0, 1.6), (0.18, 1.7), (0.2, 1.88), (0.1, 2.1), (0, 2.25)], 6), m=mat('A', emit=1.8))
    fl2.location.y = -0.08
    g = group('olympics', [cup, rim, fl1, fl2] + grip, rot=(0, 14, 0))
    return g

@topic
def tv():
    case = box((1.8, 0.9, 1.25), loc=(0, 0, 0.78), m=mat('W'), bevel=0.2, seg=6)
    screen = box((1.15, 0.1, 0.88), loc=(-0.18, -0.44, 0.8), m=mat('V', emit=0.25), bevel=0.14, seg=6)
    glass_ = box((1.1, 0.06, 0.83), loc=(-0.18, -0.48, 0.8), m=mat('#B8A7FF', rough=0.1, coat=1.0), bevel=0.12, seg=6)
    knobs = [cyl(0.09, 0.1, loc=(0.66, -0.47, 1.05 - i * 0.28), rot=(90, 0, 0), m=mat('K'), bevel=0.03) for i in range(2)]
    grill = [box((0.22, 0.04, 0.03), loc=(0.66, -0.46, 0.52 - i * 0.07), m=mat('K2'), bevel=0.01) for i in range(3)]
    legs = [cyl(0.06, 0.24, loc=(x, 0, 0.1), m=mat('K'), bevel=0.02) for x in (-0.6, 0.6)]
    ants = [tube([(0, 0.1, 1.38), (x * 0.5, 0.1, 2.15)], 0.025, m=mat('K')) for x in (-1, 1)]
    tips = [sphere(0.06, loc=(x * 0.5, 0.1, 2.16), m=mat('CO')) for x in (-1, 1)]
    hub = sphere(0.13, loc=(0, 0.1, 1.42), m=mat('K'), scale=(1, 1, 0.6))
    return group('tv', [case, screen, glass_, hub] + knobs + grill + legs + ants + tips, rot=(0, 0, 10))

@topic
def retro():
    shell = box((2.0, 0.26, 1.25), loc=(0, 0, 0.68), m=mat('K'), bevel=0.08)
    label = box((1.66, 0.04, 0.62), loc=(0, -0.13, 0.86), m=mat('A'), bevel=0.04)
    stripe = box((1.66, 0.045, 0.1), loc=(0, -0.135, 1.02), m=mat('CO'), bevel=0.02)
    win = box((0.95, 0.05, 0.34), loc=(0, -0.15, 0.78), m=mat('K2', rough=0.15, coat=1.0), bevel=0.06)
    reels = []
    for x in (-0.33, 0.33):
        reels.append(cyl(0.15, 0.06, loc=(x, -0.17, 0.78), rot=(90, 0, 0), m=mat('W'), bevel=0.02))
        reels += [box((0.04, 0.07, 0.12), loc=(x + 0.07 * math.cos(a), -0.2, 0.78 + 0.07 * math.sin(a)), rot=(0, -math.degrees(a), 0), m=mat('K'), bevel=0.01) for a in [i * 2.094 for i in range(3)]]
    bottom = slab([(-0.75, 0), (0.75, 0), (0.6, 0.3), (-0.6, 0.3)], 0.08, loc=(0, -0.13, 0.08), rot=(90, 0, 0), m=mat('K2'), bevel=0.02)
    holes = [cyl(0.05, 0.1, loc=(x, -0.17, 0.25), rot=(90, 0, 0), m=mat('K'), bevel=0.01) for x in (-0.45, -0.15, 0.15, 0.45)]
    g = group('retro', [shell, label, stripe, win, bottom] + reels + holes, rot=(0, 0, -6))
    return g

@topic
def inventions():
    bulb = lathe(smooth_profile([(0, 0.5), (0.24, 0.5), (0.26, 0.78), (0.52, 1.15), (0.62, 1.55), (0.5, 1.98), (0.25, 2.14), (0, 2.17)], 6), m=glass('W'), name='bulb')
    inner = lathe(smooth_profile([(0, 0.5), (0.21, 0.5), (0.23, 0.78), (0.49, 1.15), (0.59, 1.55), (0.47, 1.96), (0.23, 2.11), (0, 2.14)], 6), m=mat('A', emit=0.6, rough=0.2, coat=0.0, noise=0), name='innerglow')
    inner.hide_render = True
    screw = lathe([(0, 0.1), (0.2, 0.1), (0.24, 0.18), (0.22, 0.26), (0.25, 0.34), (0.22, 0.42), (0.25, 0.5), (0.22, 0.56), (0, 0.56)], m=mat('W2', rough=0.3, metal=0.9))
    tip = cyl(0.1, 0.1, loc=(0, 0, 0.07), m=mat('K'), bevel=0.03)
    fil = tube([(-0.12, 0, 0.6), (-0.14, 0, 1.2), (-0.12, 0, 1.42), (-0.06, 0, 1.36), (0, 0, 1.44), (0.06, 0, 1.36), (0.12, 0, 1.42), (0.14, 0, 1.2), (0.12, 0, 0.6)], 0.022, m=mat('A', emit=6.0))
    glow = sphere(0.18, loc=(0, 0, 1.4), m=mat('A', emit=3.0, noise=0))
    glow.scale = (1.4, 0.6, 0.5)
    rays = [box((0.06, 0.06, 0.26), loc=(1.0 * math.cos(math.radians(a)), 0, 1.45 + 1.0 * math.sin(math.radians(a))), rot=(0, 90 - a, 0), m=mat('A', emit=0.8), bevel=0.025) for a in (20, 60, 120, 160)]
    return group('inventions', [bulb, screw, tip, fil, glow] + rays)

@topic
def art():
    pal = slab([('c', -1.0, 0.05), ('c', -0.75, 0.62), ('c', 0.1, 0.75), ('c', 0.9, 0.45), ('c', 1.0, -0.15), ('c', 0.55, -0.62), ('c', 0.1, -0.45), ('c', -0.05, -0.2), ('c', -0.35, -0.38), ('c', -0.85, -0.42)], 0.12, loc=(0, 0, 0.15), m=mat('WOOD', rough=0.55), bevel=0.05)
    hole = cyl(0.13, 0.2, loc=(-0.22, -0.18, 0.15), m=mat('K2'), bevel=0.03)
    dabs = [sphere(0.15, loc=(x, y, 0.23), m=mat(c, rough=0.25, coat=0.6), scale=(1, 1, 0.45)) for x, y, c in [(-0.62, 0.15, 'CO'), (-0.3, 0.45, 'A'), (0.12, 0.5, 'T'), (0.5, 0.32, 'B'), (0.6, -0.12, 'V')]]
    handle = cyl(0.06, 1.6, loc=(0.2, -0.05, 0.62), rot=(0, 62, 40), m=mat('K'), bevel=0.02)
    ferrule = cyl(0.075, 0.25, loc=(-0.45, -0.58, 0.28), rot=(0, 62, 40), m=mat('W2', rough=0.3, metal=0.9), bevel=0.01)
    tipb = cyl(0.075, 0.25, r2=0.0, loc=(-0.6, -0.71, 0.2), rot=(0, 62 + 180, 40), m=mat('P'), bevel=0.0)
    g = group('art', [pal, hole, handle, ferrule, tipb] + dabs, rot=(22, 0, 8))
    g.location.z = 0.35
    return g

@topic
def books():
    parts = []
    specs = [(0.0, 0.0, 'B', 0), (0.32, 0.06, 'CO', 8), (0.6, -0.04, 'A', -6)]
    for z, dx, c, rz in specs:
        cov = box((1.55, 1.05, 0.3), loc=(dx, 0, 0.16 + z), rot=(0, 0, rz), m=mat(c), bevel=0.05)
        pages = box((1.45, 0.98, 0.22), loc=(dx + 0.06, -0.02, 0.16 + z), rot=(0, 0, rz), m=mat('CREAM', rough=0.8), bevel=0.02)
        band = box((0.08, 1.07, 0.31), loc=(dx - 0.55, 0, 0.16 + z), rot=(0, 0, rz), m=mat('K'), bevel=0.02)
        parts += [cov, pages, band]
    rib = slab([(0, 0), (0.12, 0), (0.12, -0.42), (0.06, -0.34), (0, -0.42)], 0.02, loc=(0.2, -0.53, 0.88), rot=(90, 0, -6), m=mat('V'), bevel=0.005)
    return group('books', parts + [rib], rot=(0, 0, 10))

@topic
def science():
    flask = lathe(smooth_profile([(0, 0.0), (0.62, 0.0), (0.7, 0.1), (0.66, 0.24), (0.22, 1.25), (0.2, 1.7), (0.26, 1.78), (0.26, 1.86), (0.0, 1.86)], 3), m=glass('W'), name='flask')
    liquid = lathe([(0, 0.06), (0.6, 0.06), (0.64, 0.14), (0.61, 0.24), (0.43, 0.68), (0, 0.68)], m=mat('T', rough=0.15, coat=0.5, emit=0.25), name='liquid')
    surface = cyl(0.42, 0.02, loc=(0, 0, 0.68), m=mat('#7FF0E0', emit=0.4), bevel=0)
    bubbles = [sphere(r, loc=(x, 0, z), m=mat(c, rough=0.2, coat=0.8)) for x, z, r, c in [(0.32, 2.15, 0.13, 'V'), (0.55, 2.45, 0.08, 'V'), (0.12, 1.98, 0.07, 'T')]]
    cork = cyl(0.17, 0.2, r2=0.2, loc=(0, 0, 1.92), m=mat('WOOD'), bevel=0.03)
    return group('science', [flask, liquid, surface, cork] + bubbles)

@topic
def words():
    b1 = slab([('c', -0.9, 0.1), ('c', -0.8, 0.62), (0, 0.72), ('c', 0.8, 0.62), ('c', 0.9, 0.1), ('c', 0.8, -0.42), (-0.25, -0.5), (-0.6, -0.8), (-0.55, -0.45), ('c', -0.82, -0.35)], 0.28, loc=(-0.3, 0.2, 1.35), rot=(90, 0, 0), m=mat('V'), bevel=0.1)
    aa = text('Aa', size=0.72, depth=0.14, loc=(-0.3, 0.0, 1.38), rot=(90, 0, 0), m=mat('W'), bevel=0.02)
    b2 = slab([('c', -0.62, 0.05), ('c', -0.55, 0.4), (0, 0.48), ('c', 0.55, 0.4), ('c', 0.62, 0.05), ('c', 0.55, -0.32), (0.4, -0.36), (0.55, -0.62), (0.15, -0.38), ('c', -0.55, -0.32)], 0.26, loc=(0.62, -0.35, 0.72), rot=(90, 0, 0), m=mat('W'), bevel=0.1)
    dots = [sphere(0.075, loc=(0.42 + i * 0.2, -0.5, 0.74), m=mat('K')) for i in range(3)]
    return group('words', [b1, aa, b2] + dots, rot=(0, 0, 6))

@topic
def europe():
    p = pin((0, 0, 0.55), 1.55, m=mat('CO'))
    stars = [slab(star_pts(5, 0.12, 0.05), 0.06, loc=(0.95 * math.cos(2 * math.pi * i / 12), -0.2, 1.45 + 0.95 * math.sin(2 * math.pi * i / 12)), rot=(90, 0, 0), m=mat('A', rough=0.32, metal=0.4)) for i in range(12)]
    disc = cyl(0.65, 0.06, loc=(0, 0, 0.03), m=mat('B', rough=0.5), bevel=0.02)
    ring = torus(0.65, 0.035, loc=(0, 0, 0.06), m=mat('W'))
    return group('europe', [p, disc, ring] + stars)

@topic
def classical():
    k, w = mat('K', rough=0.25, coat=0.6), mat('W')
    body_pts = [(-0.95, -0.55), (0.95, -0.55), (0.95, 0.15), ('c', 0.55, 0.55), ('c', 0.2, 1.25), ('c', -0.4, 1.4), ('c', -0.95, 1.1)]
    body = slab(body_pts, 0.5, loc=(0, 0, 0.95), m=k, bevel=0.05)
    lid = slab(body_pts, 0.05, loc=(0, 0, 1.22), m=k, bevel=0.02)
    lid.rotation_euler = Euler((math.radians(-28), 0, 0))
    lid.location = (0, 0.35, 1.42)
    prop_ = cyl(0.02, 0.6, loc=(0.55, 0.35, 1.4), rot=(-20, 0, 0), m=mat('A', metal=0.8, rough=0.3), bevel=0)
    keybed = box((1.9, 0.32, 0.12), loc=(0, -0.68, 0.84), m=k, bevel=0.03)
    whites = [box((0.115, 0.3, 0.06), loc=(-0.88 + i * 0.126, -0.72, 0.92), m=w, bevel=0.015) for i in range(15)]
    blacks = [box((0.07, 0.18, 0.06), loc=(-0.82 + i * 0.126, -0.66, 0.96), m=k, bevel=0.01) for i in range(14) if i % 7 not in (2, 6)]
    legs = [cyl(0.07, 0.75, loc=(x, y, 0.38), m=k, bevel=0.02) for x, y in [(-0.8, -0.4), (0.8, -0.4), (-0.4, 1.0)]]
    pedal = box((0.3, 0.06, 0.5), loc=(0, 0.1, 0.3), m=mat('A', metal=0.8, rough=0.3), bevel=0.02)
    return group('classical', [body, lid, prop_, keybed, pedal] + whites + blacks + legs, rot=(0, 0, 18))

@topic
def folk():
    # accordion: two boxes with pleated bellows
    lb = box((0.42, 0.7, 1.1), loc=(-0.78, 0, 0.62), m=mat('CO'), bevel=0.06)
    rb = box((0.42, 0.7, 1.1), loc=(0.78, 0, 0.62), m=mat('CO'), bevel=0.06)
    pleats = []
    for i in range(10):
        x = -0.5 + i * 0.111
        a = 32 if i % 2 == 0 else -32
        pleats.append(box((0.13, 0.03, 1.02), loc=(x, -0.33, 0.62), rot=(0, 0, a), m=mat('K' if i % 2 else 'W'), bevel=0.01))
        pleats.append(box((0.13, 0.03, 1.02), loc=(x, 0.33, 0.62), rot=(0, 0, -a), m=mat('K' if i % 2 else 'W'), bevel=0.01))
    pleats.append(box((1.12, 0.62, 1.0), loc=(0, 0, 0.62), m=mat('K2'), bevel=0.02))
    keys = [box((0.06, 0.1, 0.08), loc=(-1.0, -0.2 + (i % 2) * 0.16, 0.28 + i * 0.1), m=mat('W'), bevel=0.02) for i in range(8)]
    btns = [sphere(0.045, loc=(1.0, -0.22 + (i % 3) * 0.15, 0.4 + (i // 3) * 0.16), m=mat('A')) for i in range(12)]
    grill = [cyl(0.03, 0.02, loc=(-0.78 + (i % 3 - 1) * 0.11, -0.36, 0.95 + (i // 3) * 0.1), rot=(90, 0, 0), m=mat('A', metal=0.8, rough=0.3), bevel=0) for i in range(6)]
    strap = tube([(-0.45, 0, 1.18), (0, 0, 1.38), (0.45, 0, 1.18)], 0.05, m=mat('K'))
    return group('folk', [lb, rb, strap] + pleats + keys + btns + grill, rot=(0, 0, -12))

@topic
def rivers():
    hull = slab([(-0.9, 0.0), (0.9, 0.0), ('c', 0.62, -0.32), (-0.62, -0.32)], 0.5, loc=(0, 0, 0.5), rot=(90, 0, 0), m=mat('W'), bevel=0.08)
    deck = box((1.5, 0.4, 0.05), loc=(0, 0, 0.5), m=mat('WOOD'), bevel=0.01)
    mast = cyl(0.04, 1.6, loc=(0.05, 0, 1.3), m=mat('K'), bevel=0.01)
    sail = slab([(0, 0), (0, 1.35), (0.85, 0.05)], 0.04, loc=(0.1, 0, 0.62), rot=(90, 0, 0), m=mat('W'), bevel=0.012)
    jib = slab([(0, 0), (0, 1.1), (-0.65, 0.05)], 0.04, loc=(0.0, 0, 0.62), rot=(90, 0, 0), m=mat('CO'), bevel=0.012)
    flag = slab([(0, 0), (0.25, -0.07), (0, -0.14)], 0.02, loc=(0.05, 0, 2.12), rot=(90, 0, 0), m=mat('CO'))
    waves = []
    for i, (x, y) in enumerate([(-0.9, -0.5), (0.6, -0.6), (-0.2, 0.55)]):
        pts = [(x - 0.35 + j * 0.1, y, 0.12 + 0.05 * math.sin(j * 1.6)) for j in range(8)]
        waves.append(tube(pts, 0.04, m=mat('W')))
    water = cyl(1.25, 0.1, loc=(0, 0, 0.05), m=mat('#4F8FF0', rough=0.15, coat=0.8), bevel=0.04)
    water.scale = (1, 0.7, 1)
    return group('rivers', [hull, deck, mast, sail, jib, flag, water] + waves, rot=(0, 0, -15))

@topic
def islands():
    water = cyl(1.2, 0.1, loc=(0, 0, 0.05), m=mat('#4F8FF0', rough=0.15, coat=0.8), bevel=0.04)
    water.scale = (1, 0.75, 1)
    sand = sphere(0.85, loc=(0, 0, 0.0), m=mat('#FFD98A', rough=0.7), scale=(1.0, 0.75, 0.42))
    trunk = tube([(-0.05, 0.05, 0.3, 0.09), (0.08, 0.05, 0.9, 0.07), (0.25, 0.05, 1.5, 0.06)], 1.0, m=mat('WOOD'))
    leaves = []
    for k in range(6):
        a = 2 * math.pi * k / 6
        d = Vector((math.cos(a), math.sin(a), 0))
        tip = Vector((0.25, 0.05, 1.52)) + d * 0.75 + Vector((0, 0, -0.35))
        mid = Vector((0.25, 0.05, 1.52)) + d * 0.4 + Vector((0, 0, 0.12))
        l = tube([(0.25, 0.05, 1.52, 0.05), tuple(mid) + (0.14,), tuple(tip) + (0.02,)], 1.0, m=mat('G', rough=0.5))
        l.data.bevel_resolution = 2
        leaves.append(l)
    coco = [sphere(0.08, loc=(0.25 + x, 0.05 + y, 1.42), m=mat('BR')) for x, y in [(0.07, 0.0), (-0.05, 0.06), (0.0, -0.07)]]
    return group('islands', [water, sand, trunk] + leaves + coco)

@topic
def mountains():
    def peak(r, h, loc, col, snow=True):
        bm = bmesh.new()
        bmesh.ops.create_cone(bm, cap_ends=True, segments=7, radius1=r, radius2=0.0, depth=h)
        rnd = random.Random(int(r * 100))
        for v in bm.verts:
            if v.co.z < h / 2 - 0.01:
                v.co.x *= rnd.uniform(0.85, 1.1)
                v.co.y *= rnd.uniform(0.85, 1.1)
        ob = _mesh_from_bm(bm, 'peak')
        _finish(ob, mat(col, rough=0.6), bevel=0.05, smooth=False)
        ob.location = (loc[0], loc[1], h / 2)
        parts = [ob]
        if snow:
            bm = bmesh.new()
            bmesh.ops.create_cone(bm, cap_ends=True, segments=7, radius1=r * 0.38, radius2=0.0, depth=h * 0.38)
            s = _mesh_from_bm(bm, 'snow')
            _finish(s, mat('W', rough=0.5), bevel=0.03, smooth=False)
            s.location = (loc[0], loc[1], h - h * 0.38 / 2 + 0.01)
            s.scale = (1.06, 1.06, 1.0)
            parts.append(s)
        return parts
    parts = peak(0.95, 2.0, (-0.15, 0.1), '#6C5BD6') + peak(0.7, 1.35, (0.75, -0.25), '#8E7CF0') + peak(0.55, 1.0, (-0.95, -0.35), '#8E7CF0', snow=False)
    return group('mountains', parts, rot=(0, 0, 8))

# ------------------------------------------------------------ batch B
def wave_cloth(w, h, nx, ny, amp, bands, loc, name='cloth', mats=None, band_axis='y'):
    bm = bmesh.new()
    vs = [[bm.verts.new((w * i / nx, amp * math.sin(i / nx * 2.6 * math.pi) * (i / nx) ** 0.7, -h * j / ny)) for j in range(ny + 1)] for i in range(nx + 1)]
    for i in range(nx):
        for j in range(ny):
            f = bm.faces.new((vs[i][j], vs[i + 1][j], vs[i + 1][j + 1], vs[i][j + 1]))
            f.material_index = bands(i, j)
    ob = _mesh_from_bm(bm, name)
    for mm in mats:
        ob.data.materials.append(mm)
    for p in ob.data.polygons:
        p.use_smooth = True
    so = ob.modifiers.new('sol', 'SOLIDIFY'); so.thickness = 0.03
    ob.location = loc
    return ob

@topic
def usstates():
    pole = cyl(0.05, 2.3, loc=(-0.75, 0, 1.15), m=mat('W2', rough=0.3, metal=0.7), bevel=0.01, verts=24)
    knob = sphere(0.1, loc=(-0.75, 0, 2.33), m=mat('A', rough=0.3, metal=0.6))
    base = cyl(0.3, 0.12, loc=(-0.75, 0, 0.06), m=mat('K'), bevel=0.03)
    nx, ny = 28, 14
    def bands(i, j):
        if i < 12 and j < 8:
            return 2
        return 0 if (j // 2) % 2 == 0 else 1
    cloth = wave_cloth(1.6, 1.0, nx, ny, 0.12, bands, (-0.72, 0, 2.18), mats=[mat('CO'), mat('W'), mat('#2F5BD6')])
    stars = []
    for r in range(2):
        for c in range(3):
            u = 0.12 + c * 0.17 + (0.085 if r else 0)
            y = 0.12 * math.sin(u / 1.6 * 2.6 * math.pi) * (u / 1.6) ** 0.7
            stars.append(slab(star_pts(5, 0.06, 0.025), 0.035, loc=(-0.72 + u, y - 0.03, 2.07 - r * 0.17), rot=(90, 0, 0), m=mat('W')))
    return group('usstates', [pole, knob, base, cloth] + stars, rot=(0, 0, 12))

@topic
def landmarks():
    k = mat('K2', rough=0.5)
    legs = []
    for sx in (-1, 1):
        for sy in (-1, 1):
            legs.append(tube([(sx * 0.62, sy * 0.62, 0.0, 0.11), (sx * 0.38, sy * 0.38, 0.6, 0.08), (sx * 0.2, sy * 0.2, 1.1, 0.06)], 1.0, m=k))
    deck1 = box((1.0, 1.0, 0.08), loc=(0, 0, 0.62), m=mat('A', metal=0.6, rough=0.35), bevel=0.02)
    arch = []
    for ang in (0, 90):
        a = torus(0.42, 0.05, loc=(0, 0, 0.22), rot=(90, 0, ang), m=k, arc=180)
        arch.append(a)
    deck2 = box((0.48, 0.48, 0.06), loc=(0, 0, 1.12), m=mat('A', metal=0.6, rough=0.35), bevel=0.015)
    mid = lathe([(0.24, 1.12), (0.1, 1.9), (0.06, 2.0), (0, 2.0)], m=k)
    deck3 = box((0.2, 0.2, 0.05), loc=(0, 0, 1.92), m=mat('A', metal=0.6, rough=0.35), bevel=0.01)
    spire = cyl(0.03, 0.42, r2=0.005, loc=(0, 0, 2.15), m=k, bevel=0)
    lattice = []
    for z in (0.3, 0.85, 1.4):
        w = 0.55 - z * 0.22 if z < 1.2 else 0.16
        lattice.append(torus(w * 1.1, 0.018, loc=(0, 0, z), m=k, seg=4, mseg=6))
        lattice[-1].rotation_euler.z = math.radians(45)
    return group('landmarks', legs + arch + lattice + [deck1, deck2, mid, deck3, spire], rot=(0, 0, 12))

@topic
def chemistry():
    rack = box((1.7, 0.5, 0.12), loc=(0, 0, 0.62), m=mat('WOOD'), bevel=0.03)
    base = box((1.7, 0.5, 0.1), loc=(0, 0, 0.05), m=mat('WOOD'), bevel=0.03)
    posts = [box((0.08, 0.08, 0.6), loc=(x, 0, 0.35), m=mat('WOOD'), bevel=0.02) for x in (-0.8, 0.8)]
    tubes = []
    for x, h, c in [(-0.5, 0.55, 'CO'), (0.0, 0.85, 'T'), (0.5, 0.4, 'V')]:
        tubes.append(lathe(smooth_profile([(0, 0.1), (0.13, 0.12), (0.16, 0.25), (0.16, 1.75), (0.19, 1.8), (0.0, 1.8)], 3), loc=(x, 0, 0), m=glass('W')))
        tubes.append(lathe(smooth_profile([(0, 0.13), (0.11, 0.15), (0.135, 0.26), (0.135, 0.26 + h), (0, 0.26 + h)], 3), loc=(x, 0, 0), m=mat(c, rough=0.15, coat=0.6, emit=0.3)))
    return group('chemistry', [rack, base] + posts + tubes, rot=(0, 0, 10))

@topic
def physics():
    c0 = Vector((0, 0, 1.15))
    nuc = [sphere(0.2, loc=c0 + Vector(v), m=mat(c)) for v, c in [((0, 0, 0), 'CO'), ((0.17, -0.05, 0.1), 'W'), ((-0.14, -0.08, 0.12), 'CO'), ((0.05, -0.15, -0.13), 'W'), ((-0.1, 0.05, -0.12), 'W'), ((0.12, 0.1, -0.05), 'CO')]]
    orbits, elec = [], []
    for k, a in enumerate((0, 60, 120)):
        o = torus(1.0, 0.04, loc=c0, rot=(90, 0, 0), m=mat('W'))
        o.scale = (1, 0.36, 1)
        o.rotation_euler = Euler((math.radians(90), math.radians(a), math.radians(-28)), 'XYZ')
        orbits.append(o)
    bpy.context.view_layer.update()
    for k, o in enumerate(orbits):
        t = math.radians(30 + k * 110)
        p = o.matrix_world @ Vector((math.cos(t), math.sin(t), 0))
        elec.append(sphere(0.1, loc=p, m=mat('A', emit=0.6)))
    return group('physics', nuc + orbits + elec)

@topic
def weather():
    sun = sphere(0.55, loc=(0.4, 0.3, 1.55), m=mat('A', emit=0.5))
    rays = [box((0.07, 0.07, 0.24), loc=(0.4 + 0.82 * math.cos(math.radians(a)), 0.3, 1.55 + 0.82 * math.sin(math.radians(a))), rot=(0, 90 - a, 0), m=mat('A', emit=0.5), bevel=0.03) for a in range(0, 360, 45) if a not in (225, 270, 180)]
    puffs = [sphere(r, loc=(x, -0.1, z), m=mat('W', rough=0.6)) for x, z, r in [(-0.55, 0.85, 0.42), (0.0, 1.05, 0.55), (0.55, 0.85, 0.42), (-0.2, 0.75, 0.4), (0.3, 0.75, 0.4)]]
    flat = box((1.5, 0.8, 0.5), loc=(0, -0.1, 0.62), m=mat('W', rough=0.6), bevel=0.24, seg=8)
    drops = [lathe(smooth_profile([(0, 0), (0.08, 0.05), (0.07, 0.12), (0, 0.24)], 3), loc=(x, -0.2, z), m=mat('B', rough=0.2, coat=0.6)) for x, z in [(-0.45, 0.05), (0.05, -0.05), (0.5, 0.08)]]
    for d in drops:
        d.location.z += 0.0
    return group('weather', [sun, flat] + rays + puffs, rot=(0, 0, 0))

@topic
def math_():
    body = box((1.25, 0.32, 1.85), loc=(0, 0, 0.95), rot=(0, 0, 0), m=mat('K'), bevel=0.12, seg=6)
    screen = box((0.95, 0.06, 0.38), loc=(0, -0.16, 1.55), m=mat('T', emit=0.35), bevel=0.04)
    digits = text('42', size=0.28, depth=0.03, loc=(0.25, -0.2, 1.55), rot=(90, 0, 0), m=mat('K'), bevel=0.0)
    keys = []
    cols_ = ['W', 'W', 'W', 'CO']
    for r in range(4):
        for c in range(4):
            keys.append(box((0.19, 0.08, 0.17), loc=(-0.36 + c * 0.24, -0.17, 1.15 - r * 0.24), m=mat(cols_[c] if r < 3 or c < 3 else 'A'), bevel=0.05))
    return group('math', [body, screen, digits] + keys, rot=(-8, 0, 12))

@topic
def oceans():
    body = sphere(0.6, loc=(0, 0, 1.0), m=mat('A', rough=0.4), scale=(1.45, 0.62, 0.92))
    belly = sphere(0.5, loc=(0.05, -0.05, 0.85), m=mat('W'), scale=(1.4, 0.6, 0.6))
    tail = slab([(0, 0), (0.55, 0.45), ('c', 0.45, 0), (0.55, -0.45)], 0.08, loc=(0.78, 0, 1.0), rot=(90, 0, 0), m=mat('CO'), bevel=0.03)
    fin = slab([(0, 0), (0.3, 0.38), ('c', 0.5, 0.05)], 0.06, loc=(-0.1, 0, 1.45), rot=(90, 0, 0), m=mat('CO'), bevel=0.02)
    side = slab([(0, 0), (0.32, 0.15), ('c', 0.3, -0.1)], 0.05, loc=(-0.1, -0.38, 0.92), rot=(80, 0, 0), m=mat('CO'), bevel=0.02)
    eye = sphere(0.14, loc=(-0.55, -0.3, 1.12), m=mat('W'))
    pupil = sphere(0.075, loc=(-0.58, -0.4, 1.13), m=mat('K'))
    stripes = []
    bubbles = [sphere(r, loc=(x, -0.1, z), m=glass('W')) for x, z, r in [(-1.05, 1.5, 0.11), (-1.2, 1.85, 0.07), (-0.95, 2.05, 0.05)]]
    return group('oceans', [body, belly, tail, fin, side, eye, pupil] + stripes + bubbles, rot=(0, 0, -12))

@topic
def birds():
    body = sphere(0.62, loc=(0, 0, 0.95), m=mat('W'), scale=(1.0, 0.85, 0.95))
    head = sphere(0.42, loc=(0.32, 0, 1.6), m=mat('W'))
    beak = cyl(0.13, 0.3, r2=0.0, loc=(0.82, 0, 1.6), rot=(0, 90, 0), m=mat('CO'), bevel=0.0)
    eye = sphere(0.065, loc=(0.48, -0.32, 1.72), m=mat('K'))
    wing = sphere(0.36, loc=(-0.12, -0.42, 1.0), m=mat('A'), scale=(1.15, 0.35, 0.75))
    wing.rotation_euler = Euler((0, math.radians(-25), 0))
    tailf = slab([(0, 0), (-0.42, 0.28), (-0.4, -0.05)], 0.12, loc=(-0.55, 0, 1.08), rot=(90, 0, 0), m=mat('A'), bevel=0.04)
    tuft = tube([(0.3, 0, 1.98), (0.25, 0, 2.15), (0.36, 0, 2.22)], 0.035, m=mat('A'))
    legs = [tube([(x, 0, 0.42), (x, 0, 0.12), (x + 0.15, 0, 0.04)], 0.035, m=mat('CO')) for x in (-0.12, 0.15)]
    return group('birds', [body, head, beak, eye, wing, tailf, tuft] + legs, rot=(0, 0, -20))

@topic
def plants():
    pot = lathe([(0, 0), (0.42, 0), (0.55, 0.75), (0.6, 0.78), (0.6, 0.92), (0.5, 0.92), (0.48, 0.82), (0, 0.82)], m=mat('CO', rough=0.65))
    soil = cyl(0.5, 0.05, loc=(0, 0, 0.84), m=mat('BR', rough=0.9), bevel=0.0)
    stem = tube([(0, 0, 0.85), (0.05, 0, 1.4), (0, 0, 1.95)], 0.04, m=mat('G'))
    leaves = []
    for (z, side, s) in [(1.25, -1, 0.9), (1.6, 1, 0.8), (1.95, -1, 0.6)]:
        lf = slab([('c', 0, 0), ('c', 0.3 * s, 0.18 * s), ('c', 0.7 * s, 0.05 * s), ('c', 0.3 * s, -0.12 * s)], 0.06, loc=(0.02, 0, z), rot=(90, side * -25, 90 if side > 0 else -90), m=mat('G', rough=0.45), bevel=0.025)
        lf.rotation_euler = Euler((math.radians(90), math.radians(-30 * side), 0 if side > 0 else math.radians(180)))
        leaves.append(lf)
    return group('plants', [pot, soil, stem] + leaves, rot=(0, 0, 0))

@topic
def pets():
    pad = sphere(0.55, loc=(0, -0.1, 0.0), m=mat('W'), scale=(1.15, 1.0, 0.45))
    toes = [sphere(0.24, loc=(x, y, 0.0), m=mat('W'), scale=(0.9, 1.1, 0.5)) for x, y in [(-0.72, 0.42), (-0.28, 0.78), (0.28, 0.78), (0.72, 0.42)]]
    beans = [sphere(0.33, loc=(0, -0.12, 0.13), m=mat('P'), scale=(1.15, 0.95, 0.4))] + [sphere(0.13, loc=(x, y, 0.1), m=mat('P'), scale=(0.9, 1.1, 0.45)) for x, y in [(-0.72, 0.44), (-0.28, 0.8), (0.28, 0.8), (0.72, 0.44)]]
    g = group('pets', [pad] + toes + beans, rot=(55, 0, 0))
    g.location.z = 0.8
    return g

@topic
def tennis():
    ball = sphere(0.45, loc=(0.55, -0.35, 0.45), m=mat('#D7F25A', rough=0.85))
    seam = torus(0.45, 0.025, loc=(0.55, -0.35, 0.45), rot=(60, 20, 0), m=mat('W'))
    seam.scale = (1, 0.75, 1)
    frame_ = torus(0.62, 0.065, loc=(-0.2, 0.15, 1.45), rot=(80, 0, -30), m=mat('K'))
    frame_.scale = (0.82, 1.0, 1.0)
    strs = []
    for i in range(-5, 6):
        L = 2 * math.sqrt(max(0.0, 0.6 ** 2 - (i * 0.1) ** 2))
        strs.append(box((0.012, 0.012, L), loc=(i * 0.1 * 0.82, 0, 0), m=mat('W'), bevel=0))
        strs.append(box((L * 0.82, 0.012, 0.012), loc=(0, 0, i * 0.1), m=mat('W'), bevel=0))
    head = group('strings', strs, loc=(-0.2, 0.15, 1.45), rot=(80 - 90, 0, -30))
    head.rotation_euler = Euler((math.radians(-10), 0, math.radians(-30)))
    throat = tube([(-0.2, 0.17, 0.85), (-0.2, 0.2, 0.55)], 0.05, m=mat('K'))
    handle = cyl(0.075, 0.55, loc=(-0.2, 0.22, 0.32), rot=(-10, 0, 0), m=mat('CO'), bevel=0.03)
    return group('tennis', [ball, seam, frame_, head, throat, handle], rot=(0, 0, 0))

@topic
def basketball():
    r = 0.82
    ball = sphere(r, loc=(0, 0, r), m=mat('#F28A3C', rough=0.7))
    k = mat('K')
    lines = [torus(r * 1.005, 0.03, loc=(0, 0, r), rot=(90, 0, 0), m=k), torus(r * 1.005, 0.03, loc=(0, 0, r), rot=(0, 90, 0), m=k)]
    for sgn in (-1, 1):
        lines.append(torus(r * 0.70, 0.03, loc=(0, sgn * r * 0.715, r), rot=(90, 0, 0), m=k))
    return group('basketball', [ball] + lines, rot=(20, 0, -35))

@topic
def f1():
    body = slab([(-1.05, 0.0), (1.1, 0.0), (1.15, 0.1), (0.4, 0.2), (0.1, 0.36), (-0.6, 0.36), (-0.9, 0.22), (-1.05, 0.22)], 0.36, loc=(0, 0, 0.26), rot=(90, 0, 0), m=mat('CO', rough=0.3, coat=0.6), bevel=0.06)
    cockpit = sphere(0.2, loc=(-0.15, 0, 0.64), m=mat('K', rough=0.2, coat=1.0), scale=(1.4, 0.8, 0.6))
    halo = torus(0.2, 0.025, loc=(-0.15, 0, 0.72), rot=(0, 0, 0), m=mat('K'))
    wing_f = box((0.32, 1.1, 0.05), loc=(1.1, 0, 0.12), m=mat('K'), bevel=0.02)
    wing_r = box((0.3, 1.0, 0.07), loc=(-1.12, 0, 0.78), m=mat('K'), bevel=0.02)
    ends = [box((0.36, 0.04, 0.3), loc=(-1.12, s * 0.5, 0.65), m=mat('K'), bevel=0.015) for s in (-1, 1)]
    pylon = box((0.1, 0.05, 0.3), loc=(-1.0, 0, 0.6), m=mat('K'), bevel=0.01)
    wheels = []
    for x in (0.7, -0.75):
        for s in (-1, 1):
            w = cyl(0.26 if x < 0 else 0.22, 0.24, loc=(x, s * 0.42, 0.26 if x < 0 else 0.22), rot=(90, 0, 0), m=mat('K', rough=0.8), bevel=0.06)
            hub = cyl(0.1, 0.25, loc=(x, s * 0.43, 0.26 if x < 0 else 0.22), rot=(90, 0, 0), m=mat('A', metal=0.6, rough=0.3), bevel=0.02)
            wheels += [w, hub]
    num = text('1', size=0.22, depth=0.02, loc=(0.25, -0.185, 0.36), rot=(90, 0, 0), m=mat('W'), bevel=0.0)
    return group('f1', [body, cockpit, halo, wing_f, wing_r, pylon, num] + ends + wheels, rot=(0, 0, 30))

@topic
def winter():
    k = mat('W', rough=0.25, coat=0.6)
    arms = []
    for a in range(0, 180, 60):
        arms.append(box((0.12, 0.12, 2.0), loc=(0, 0, 1.15), rot=(0, a, 0), m=k, bevel=0.05))
        for s in (-1, 1):
            for d in (0.55, 0.8):
                base = Matrix.Rotation(math.radians(a), 3, 'Y') @ Vector((0, 0, s * d))
                for t in (-1, 1):
                    br = box((0.08, 0.08, 0.32), loc=Vector((0, 0, 1.15)) + base, rot=(0, a + t * 45 + (0 if s > 0 else 180), 0), m=k, bevel=0.035)
                    br.location += Matrix.Rotation(math.radians(a + t * 45 + (0 if s > 0 else 180)), 3, 'Y') @ Vector((0, 0, 0.14))
                    arms.append(br)
    hubg = cyl(0.22, 0.14, loc=(0, 0, 1.15), rot=(90, 0, 0), m=mat('B', rough=0.2, coat=0.8), bevel=0.05, verts=6)
    g = group('winter', arms + [hubg], rot=(0, 0, 0))
    return g

@topic
def cycling():
    k = mat('K')
    wheels = []
    for x in (-0.75, 0.75):
        wheels.append(torus(0.5, 0.06, loc=(x, 0, 0.56), rot=(90, 0, 0), m=k))
        wheels.append(torus(0.43, 0.02, loc=(x, 0, 0.56), rot=(90, 0, 0), m=mat('W2', metal=0.8, rough=0.3)))
        wheels.append(cyl(0.06, 0.1, loc=(x, 0, 0.56), rot=(90, 0, 0), m=mat('W2', metal=0.8, rough=0.3), bevel=0.02))
        for a in range(0, 180, 30):
            wheels.append(box((0.86, 0.01, 0.01), loc=(x, 0, 0.56), rot=(0, a, 0), m=mat('W2', metal=0.8, rough=0.3), bevel=0))
    f = mat('A', rough=0.35, coat=0.6)
    P = {'rear': (-0.75, 0, 0.56), 'bb': (0.0, 0, 0.56), 'seat': (-0.2, 0, 1.15), 'head': (0.58, 0, 1.15), 'fork': (0.75, 0, 0.56)}
    frame_ = []
    for a_, b_ in [('rear', 'bb'), ('rear', 'seat'), ('bb', 'seat'), ('bb', 'head'), ('seat', 'head'), ('head', 'fork')]:
        A_, B_ = Vector(P[a_]), Vector(P[b_])
        t = tube([tuple(A_), tuple(A_.lerp(B_, 0.5)), tuple(B_)], 0.045, m=f)
        for bp in t.data.splines[0].bezier_points:
            bp.handle_left_type = bp.handle_right_type = 'VECTOR'
        frame_.append(t)
    seatp = tube([(-0.2, 0, 1.15), (-0.24, 0, 1.3)], 0.035, m=k)
    saddle = sphere(0.16, loc=(-0.26, 0, 1.35), m=k, scale=(1.4, 0.6, 0.35))
    stem = tube([(0.58, 0, 1.15), (0.55, 0, 1.36)], 0.035, m=k)
    bar = tube([(0.55, -0.28, 1.36), (0.6, -0.15, 1.38), (0.6, 0.15, 1.38), (0.55, 0.28, 1.36)], 0.035, m=k)
    crank = cyl(0.14, 0.05, loc=(0, -0.06, 0.56), rot=(90, 0, 0), m=mat('W2', metal=0.8, rough=0.3), bevel=0.01)
    return group('cycling', wheels + frame_ + [seatp, saddle, stem, bar, crank], rot=(0, 0, 25))

@topic
def animated():
    reel = cyl(0.85, 0.14, loc=(0, 0, 1.0), rot=(90, 0, 0), m=mat('K', rough=0.35), bevel=0.04)
    holes = [cyl(0.2, 0.2, loc=(0.47 * math.cos(math.radians(a)), -0.0, 1.0 + 0.47 * math.sin(math.radians(a))), rot=(90, 0, 0), m=mat('A'), bevel=0.03) for a in range(30, 390, 72)]
    hub = cyl(0.13, 0.2, loc=(0, 0, 1.0), rot=(90, 0, 0), m=mat('W2', metal=0.8, rough=0.3), bevel=0.03)
    film = slab([(0, 0), (0.9, -0.15), (1.0, 0.05), (0.1, 0.25)], 0.05, loc=(0.4, 0.05, 0.25), rot=(90, 0, -10), m=mat('K2'), bevel=0.01)
    stand = box((1.2, 0.4, 0.14), loc=(0, 0.05, 0.07), m=mat('W'), bevel=0.05)
    star = slab(star_pts(5, 0.3, 0.13), 0.12, loc=(0.75, -0.35, 1.7), rot=(90, 0, 12), m=mat('A', emit=0.3), bevel=0.04)
    return group('animated', [reel, hub, film, stand, star] + holes, rot=(0, 0, 8))

# ------------------------------------------------------------ batch C
@topic
def sitcoms():
    c = mat('B', rough=0.7)
    seat = box((1.9, 0.85, 0.32), loc=(0, 0, 0.42), m=c, bevel=0.12, seg=6)
    back = box((1.9, 0.32, 0.75), loc=(0, 0.32, 0.85), m=c, bevel=0.14, seg=6)
    arms = [box((0.3, 0.9, 0.62), loc=(s * 1.0, 0, 0.55), m=c, bevel=0.14, seg=6) for s in (-1, 1)]
    cushions = [box((0.86, 0.72, 0.18), loc=(s * 0.44, -0.05, 0.66), m=mat('#8DB9FF', rough=0.75), bevel=0.08, seg=6) for s in (-1, 1)]
    pillows = [box((0.42, 0.14, 0.38), loc=(s * 0.62, 0.08, 0.95), rot=(-12, 0, s * 10), m=mat(cc, rough=0.7), bevel=0.07, seg=6) for s, cc in ((-1, 'A'), (1, 'CO'))]
    legs = [cyl(0.06, 0.2, r2=0.04, loc=(sx * 0.95, sy * 0.35, 0.1), m=mat('WOOD'), bevel=0.01) for sx in (-1, 1) for sy in (-1, 1)]
    return group('sitcoms', [seat, back] + arms + cushions + pillows + legs, rot=(0, 0, 12))

@topic
def rock():
    body_pts = [('c', -0.62, -0.25), ('c', -0.55, 0.35), ('c', -0.22, 0.42), (0.05, 0.22), ('c', 0.35, 0.5), ('c', 0.62, 0.3), ('c', 0.5, 0.0), ('c', 0.7, -0.45), ('c', 0.25, -0.72), ('c', -0.35, -0.68)]
    body = slab(body_pts, 0.26, loc=(0, 0, 0.0), m=mat('W', rough=0.25, coat=0.8), bevel=0.07)
    guard = slab([('c', -0.1, -0.1), ('c', 0.25, 0.15), ('c', 0.45, -0.1), ('c', 0.2, -0.5), ('c', -0.25, -0.45)], 0.27, loc=(0.0, 0, 0.005), m=mat('K'), bevel=0.02)
    neck = box((1.35, 0.2, 0.1), loc=(-0.9, 0.0, 0.12), m=mat('WOOD'), bevel=0.03)
    frets = [box((0.015, 0.21, 0.105), loc=(-0.4 - i * 0.14, 0, 0.125), m=mat('W2', metal=0.8, rough=0.3), bevel=0) for i in range(8)]
    head = slab([(0, -0.13), (0.42, -0.18), (0.48, 0.12), (0, 0.13)], 0.1, loc=(-1.98, 0, 0.12), rot=(0, 0, 180), m=mat('K'), bevel=0.03)
    pegs = [cyl(0.03, 0.12, loc=(-2.05 - i * 0.12, s * 0.17, 0.12), rot=(90, 0, 0), m=mat('W2', metal=0.8, rough=0.3), bevel=0.01) for i in range(3) for s in (-1, 1)]
    pups = [box((0.08, 0.32, 0.05), loc=(x, 0, 0.17), m=mat('W2', metal=0.7, rough=0.3), bevel=0.015) for x in (-0.05, 0.22)]
    knobs = [cyl(0.06, 0.07, loc=(x, y, 0.16), m=mat('A', metal=0.8, rough=0.3), bevel=0.015) for x, y in [(0.35, -0.38), (0.5, -0.2)]]
    strings = [box((2.45, 0.008, 0.008), loc=(-0.85, -0.06 + i * 0.024, 0.19), m=mat('W2', metal=0.9, rough=0.3), bevel=0) for i in range(6)]
    g = group('rock', [body, guard, neck, head] + frets + pegs + pups + knobs + strings, rot=(90, 52, 0))
    g.location.z = 1.2
    return g

@topic
def hiphop():
    case = box((2.0, 0.55, 1.05), loc=(0, 0, 0.6), m=mat('W2'), bevel=0.12, seg=6)
    spk = []
    for x in (-0.55, 0.55):
        spk.append(cyl(0.36, 0.08, loc=(x, -0.27, 0.55), rot=(90, 0, 0), m=mat('K'), bevel=0.03))
        spk.append(cyl(0.2, 0.1, loc=(x, -0.29, 0.55), rot=(90, 0, 0), m=mat('K2'), bevel=0.04))
        spk.append(sphere(0.08, loc=(x, -0.32, 0.55), m=mat('V', rough=0.3, coat=0.8)))
    deck = box((0.5, 0.06, 0.22), loc=(0, -0.28, 0.85), m=mat('K'), bevel=0.03)
    win = box((0.36, 0.04, 0.12), loc=(0, -0.31, 0.85), m=mat('V', emit=0.3), bevel=0.02)
    btns = [box((0.12, 0.08, 0.06), loc=(-0.55 + i * 0.16, 0, 1.13), m=mat(c), bevel=0.02) for i, c in enumerate(['K', 'K', 'CO', 'K'])]
    handle = tube([(-0.7, 0, 1.12), (-0.6, 0, 1.45), (0.6, 0, 1.45), (0.7, 0, 1.12)], 0.06, m=mat('K'))
    for bp in handle.data.splines[0].bezier_points:
        bp.handle_left_type = bp.handle_right_type = 'AUTO'
    return group('hiphop', [case, deck, win, handle] + spk + btns, rot=(0, 0, 10))

@topic
def eurovision():
    h = slab(heart_pts(0.95), 0.62, loc=(0, 0.25, 1.15), rot=(90, 0, 0), m=mat('#FF5FA2', rough=0.25, coat=0.9), bevel=0.14, res=24)
    mic_head = sphere(0.26, loc=(0.62, -0.32, 0.92), m=grille('A', 26, rough=0.3, metal=0.9))
    mband = torus(0.2, 0.04, loc=(0.58, -0.32, 0.72), rot=(0, 18, 0), m=mat('K'))
    mic_body = cyl(0.12, 0.7, r2=0.07, loc=(0.5, -0.32, 0.38), rot=(0, 18, 0), m=mat('K', rough=0.3), bevel=0.02)
    sparks = [slab(star_pts(4, s, s * 0.3), 0.05, loc=(x, -0.2, z), rot=(90, 0, 0), m=mat('A', emit=0.6)) for x, z, s in [(-0.95, 2.05, 0.18), (0.95, 1.95, 0.13), (-1.0, 0.6, 0.11)]]
    return group('eurovision', [h, mic_head, mband, mic_body] + sparks)

@topic
def instruments():
    shell = cyl(0.75, 0.8, loc=(0, 0, 0.5), m=mat('CO', rough=0.3, coat=0.7), bevel=0.04)
    head = cyl(0.74, 0.04, loc=(0, 0, 0.92), m=mat('W', rough=0.7), bevel=0.01)
    hoops = [torus(0.77, 0.05, loc=(0, 0, z), m=mat('W2', metal=0.85, rough=0.3)) for z in (0.12, 0.9)]
    lugs = []
    for k in range(8):
        a = 2 * math.pi * k / 8 + 0.2
        p0 = Vector((0.8 * math.cos(a), 0.8 * math.sin(a), 0.14))
        lugs.append(tube([tuple(p0), (0.8 * math.cos(a + 0.39), 0.8 * math.sin(a + 0.39), 0.88)], 0.02, m=mat('W2', metal=0.85, rough=0.3)))
    sticks = [cyl(0.045, 1.4, r2=0.03, loc=(x, -0.1, 1.45), rot=(0, ang, 15), m=mat('WOOD'), bevel=0.02) for x, ang in ((-0.3, -30), (0.3, 30))]
    tips = [sphere(0.06, loc=(x, -0.27, 0.92 + 0.0), m=mat('WOOD')) for x in ()]
    return group('instruments', [shell, head] + hoops + lugs + sticks, rot=(0, 0, 0))

@topic
def egypt():
    def pyr(s, loc, col):
        bm = bmesh.new()
        bmesh.ops.create_cone(bm, cap_ends=True, segments=4, radius1=s, radius2=0.0, depth=s * 1.05)
        ob = _mesh_from_bm(bm, 'pyr')
        _finish(ob, mat(col, rough=0.75), bevel=0.03, smooth=False)
        ob.location = (loc[0], loc[1], s * 1.05 / 2)
        ob.rotation_euler.z = math.radians(45)
        return ob
    a = pyr(1.05, (-0.25, 0.2), '#F2C46D')
    b = pyr(0.62, (0.85, -0.25), '#E8B35A')
    sand = cyl(1.4, 0.06, loc=(0, 0, 0.03), m=mat('#FFD98A', rough=0.9), bevel=0.03)
    sand.scale = (1, 0.7, 1)
    sun = sphere(0.22, loc=(0.9, 0.5, 1.6), m=mat('CO', emit=0.4))
    return group('egypt', [a, b, sand, sun], rot=(0, 0, 0))

@topic
def rome():
    prof = smooth_profile([(0, 0.0), (0.32, 0.0), (0.26, 0.12), (0.22, 0.25), (0.48, 0.6), (0.66, 1.05), (0.62, 1.45), (0.36, 1.75), (0.2, 1.95), (0.22, 2.15), (0.32, 2.22), (0.3, 2.28), (0.0, 2.25)], 6)
    def r_at(z):
        for (r0, z0), (r1, z1) in zip(prof, prof[1:]):
            if z0 <= z <= z1 and z1 > z0:
                return r0 + (r1 - r0) * (z - z0) / (z1 - z0)
        return 0.5
    body = mat('K', rough=0.35, coat=0.5)
    terra = mat('#E8874F', rough=0.6)
    vase = lathe(prof, m=body)
    bands = [torus(r_at(z) + 0.004, 0.028, loc=(0, 0, z), m=terra) for z in (0.62, 1.38)]
    figs = []
    for k in range(9):
        a = 2 * math.pi * k / 9
        z = 1.0
        r = r_at(z)
        f = box((0.1, 0.05, 0.3), loc=(r * math.cos(a), r * math.sin(a), z), rot=(0, 0, math.degrees(a) + 90), m=terra, bevel=0.02)
        figs.append(f)
        h = sphere(0.055, loc=((r + 0.005) * math.cos(a), (r + 0.005) * math.sin(a), z + 0.22), m=terra, scale=(1, 1, 1))
        figs.append(h)
    handles = []
    for sx in (-1, 1):
        handles.append(tube([(sx * 0.26, 0, 1.95), (sx * 0.6, 0, 2.0), (sx * 0.64, 0, 1.72), (sx * 0.5, 0, 1.55)], 0.055, m=body))
    return group('rome', [vase] + bands + figs + handles, rot=(0, 0, 10))

@topic
def ww2():
    ribbon = slab([(-0.32, 0.0), (0.32, 0.0), (0.32, 0.95), (-0.32, 0.95)], 0.05, loc=(0, 0.02, 1.25), rot=(90, 0, 0), m=mat('#2F5BD6', rough=0.7), bevel=0.01)
    stripes = [box((0.1, 0.06, 0.95), loc=(x, 0.0, 1.72), m=mat(c, rough=0.7), bevel=0.005) for x, c in ((-0.14, 'CO'), (0.14, 'CO'))]
    for s_ in stripes:
        s_.location.z = 1.25 + 0.475
    clasp = box((0.72, 0.1, 0.14), loc=(0, 0, 1.25), m=mat('A', metal=0.85, rough=0.3), bevel=0.03)
    ring = torus(0.08, 0.03, loc=(0, 0, 1.1), rot=(90, 0, 0), m=mat('A', metal=0.85, rough=0.3))
    medal = cyl(0.5, 0.1, loc=(0, 0, 0.55), rot=(90, 0, 0), m=mat('A', metal=0.85, rough=0.32), bevel=0.04)
    rim = torus(0.5, 0.04, loc=(0, 0, 0.55), rot=(90, 0, 0), m=mat('A', metal=0.85, rough=0.25))
    star = slab(star_pts(5, 0.3, 0.13), 0.06, loc=(0, -0.07, 0.55), rot=(90, 0, 0), m=mat('#C99A2E', metal=0.9, rough=0.3), bevel=0.02)
    return group('ww2', [ribbon, clasp, ring, medal, rim, star] + stripes, rot=(0, 0, 8))

@topic
def explorers():
    case = cyl(0.9, 0.24, loc=(0, 0, 0.14), m=mat('A', metal=0.8, rough=0.3), bevel=0.06)
    face = cyl(0.78, 0.04, loc=(0, 0, 0.27), m=mat('W'), bevel=0.01)
    ticks = [box((0.04, 0.12 if k % 2 == 0 else 0.07, 0.02), loc=(0.68 * math.sin(math.radians(k * 45)), 0.68 * math.cos(math.radians(k * 45)), 0.3), rot=(0, 0, -k * 45), m=mat('K'), bevel=0.005) for k in range(8)]
    n = slab([(0, 0.6), (0.13, 0), (-0.13, 0)], 0.06, loc=(0, 0, 0.33), m=mat('CO'), bevel=0.015)
    s = slab([(0, -0.6), (0.13, 0), (-0.13, 0)], 0.06, loc=(0, 0, 0.33), m=mat('K'), bevel=0.015)
    pivot = cyl(0.06, 0.1, loc=(0, 0, 0.36), m=mat('A', metal=0.8, rough=0.3), bevel=0.02)
    glass_ = sphere(0.8, loc=(0, 0, 0.1), m=glass('W'), scale=(1, 1, 0.3))
    bow = torus(0.15, 0.04, loc=(0, 0.98, 0.2), rot=(90, 0, 0), m=mat('A', metal=0.8, rough=0.3))
    g = group('explorers', [case, face, n, s, pivot, glass_, bow] + ticks, rot=(30, 0, 15))
    g.location.z = 0.4
    return g

@topic
def coffee():
    cup = lathe(smooth_profile([(0, 0.18), (0.38, 0.18), (0.48, 0.3), (0.58, 0.75), (0.6, 1.05), (0.55, 1.05), (0.53, 0.78), (0.44, 0.34), (0, 0.32)], 3), m=mat('W'))
    coffee_ = cyl(0.52, 0.02, loc=(0, 0, 0.98), m=mat('BR', rough=0.25, coat=0.8), bevel=0)
    handle = torus(0.2, 0.06, loc=(0.6, 0, 0.66), rot=(90, 0, 0), m=mat('W'), arc=230)
    handle.rotation_euler = Euler((math.radians(90), math.radians(-115), 0))
    saucer = lathe(smooth_profile([(0, 0.0), (0.6, 0.0), (0.88, 0.1), (0.9, 0.16), (0.6, 0.12), (0, 0.13)], 3), m=mat('W'))
    steam = [tube([(x, 0, 1.2), (x + 0.08, 0, 1.4), (x - 0.06, 0, 1.6), (x + 0.05, 0, 1.8)], 0.04, m=mat('W', rough=0.9)) for x in (-0.18, 0.12)]
    band = torus(0.555, 0.03, loc=(0, 0, 0.72), m=mat('CO'))
    return group('coffee', [cup, coffee_, handle, saucer, band] + steam, rot=(0, 0, 0))

@topic
def cars():
    c = mat('CO', rough=0.28, coat=0.8)
    lower = box((2.1, 0.95, 0.42), loc=(0, 0, 0.48), m=c, bevel=0.18, seg=6)
    cabin = slab([(-0.62, 0.0), (0.5, 0.0), (0.2, 0.42), (-0.48, 0.42)], 0.86, loc=(-0.12, 0, 0.66), rot=(90, 0, 0), m=c, bevel=0.12)
    glass_c = mat('K2', rough=0.08, coat=1.0)
    win = slab([(-0.5, 0.06), (0.36, 0.06), (0.14, 0.34), (-0.4, 0.34)], 0.9, loc=(-0.12, 0, 0.66), rot=(90, 0, 0), m=glass_c, bevel=0.05)
    pillar = box((0.06, 0.92, 0.32), loc=(-0.17, 0, 0.86), m=c, bevel=0.02)
    stripe = box((2.12, 0.97, 0.06), loc=(0, 0, 0.55), m=mat('W'), bevel=0.025)
    wheels = []
    for x in (-0.62, 0.62):
        for s_ in (-1, 1):
            wheels.append(cyl(0.27, 0.22, loc=(x, s_ * 0.42, 0.27), rot=(90, 0, 0), m=mat('K', rough=0.8), bevel=0.07))
            wheels.append(cyl(0.13, 0.24, loc=(x, s_ * 0.43, 0.27), rot=(90, 0, 0), m=mat('W2', metal=0.8, rough=0.3), bevel=0.03))
    lights = [sphere(0.08, loc=(1.04, s_ * 0.3, 0.55), m=mat('A', emit=0.8), scale=(0.5, 1, 1)) for s_ in (-1, 1)]
    return group('cars', [lower, cabin, win, pillar, stripe] + wheels + lights, rot=(0, 0, 32))

@topic
def fashion():
    hook = tube([(0, 0, 2.0), (0.12, 0, 2.18), (0.0, 0, 2.32), (-0.12, 0, 2.2)], 0.03, m=mat('W2', metal=0.85, rough=0.3))
    hanger = tube([(-0.75, 0, 1.6), (0, 0, 1.98), (0.75, 0, 1.6)], 0.04, m=mat('WOOD'))
    for bp in hanger.data.splines[0].bezier_points:
        bp.handle_left_type = bp.handle_right_type = 'VECTOR'
    dress = lathe(smooth_profile([(0, 1.62), (0.28, 1.62), (0.3, 1.3), (0.22, 1.05), (0.5, 0.6), (0.85, 0.2), (0.82, 0.12), (0, 0.12)], 6), m=mat('P', rough=0.6))
    dress.scale = (1.0, 0.55, 1.0)
    belt = torus(0.235, 0.04, loc=(0, 0, 1.08), m=mat('K'))
    belt.scale = (1, 0.6, 1)
    straps = [tube([(s * 0.22, 0, 1.6), (s * 0.4, 0, 1.75)], 0.03, m=mat('P')) for s in (-1, 1)]
    return group('fashion', [hook, hanger, dress, belt] + straps, rot=(0, 0, 0))

@topic
def desserts():
    wrap = lathe([(0, 0), (0.42, 0), (0.58, 0.72), (0, 0.72)], m=mat('B', rough=0.6), steps=24)
    for p in wrap.data.polygons:
        p.use_smooth = False
    cream = []
    for i, (r, z) in enumerate([(0.62, 0.82), (0.5, 1.05), (0.36, 1.25), (0.2, 1.4)]):
        t = torus(r, 0.16 - i * 0.02, loc=(0, 0, z), m=mat('W', rough=0.5))
        cream.append(t)
    top = sphere(0.18, loc=(0, 0, 1.45), m=mat('W', rough=0.5))
    cherry = sphere(0.17, loc=(0.02, 0, 1.66), m=mat('#E8475F', rough=0.15, coat=1.0))
    stem = tube([(0.02, 0, 1.8), (0.08, 0, 1.98), (0.2, 0, 2.08)], 0.02, m=mat('G'))
    sprinkles = []
    rnd = random.Random(5)
    for k in range(14):
        a = rnd.uniform(0, 2 * math.pi); r = rnd.uniform(0.2, 0.55); z = 1.0 + (0.6 - r) * 0.7
        sprinkles.append(box((0.03, 0.09, 0.03), loc=(r * math.cos(a), r * math.sin(a), z + 0.12), rot=(rnd.uniform(0, 90), 0, rnd.uniform(0, 180)), m=mat(rnd.choice(['A', 'CO', 'T', 'V'])), bevel=0.012))
    return group('desserts', [wrap, top, cherry, stem] + cream + sprinkles)

@topic
def myth():
    gold = mat('A', metal=0.85, rough=0.28)
    shaft = cyl(0.06, 2.3, loc=(0, 0, 1.15), m=gold, bevel=0.02)
    bar = tube([(-0.5, 0, 2.05), (0, 0, 1.92), (0.5, 0, 2.05)], 0.06, m=gold)
    prongs = []
    for x in (-0.5, 0, 0.5):
        prongs.append(cyl(0.055, 0.55, loc=(x, 0, 2.3 if x else 2.25), m=gold, bevel=0.015))
        tip = slab([(-0.14, 0), (0, 0.3), (0.14, 0)], 0.1, loc=(x, 0, 2.55 if x else 2.5), rot=(90, 0, 0), m=gold, bevel=0.02)
        prongs.append(tip)
    waves = []
    for i in range(3):
        waves.append(tube([(-1.0 + i * 0.1, -0.2 + i * 0.25, 0.15 + 0.04 * i), (-0.5, -0.2 + i * 0.25, 0.3), (0.0, -0.2 + i * 0.25, 0.12), (0.5, -0.2 + i * 0.25, 0.3), (1.0, -0.2 + i * 0.25, 0.15)], 0.08, m=mat('B' if i % 2 else '#4F8FF0', rough=0.2, coat=0.8)))
    return group('myth', [shaft, bar] + prongs + waves, rot=(0, 12, 0))

@topic
def architecture():
    bld = []
    specs = [(-0.65, 0.1, 0.55, 1.5, 'V'), (0.0, -0.1, 0.6, 2.3, 'W'), (0.62, 0.15, 0.5, 1.2, 'B')]
    for x, y, w, h, c in specs:
        bld.append(box((w, w, h), loc=(x, y, h / 2), m=mat(c), bevel=0.03))
        rows = int((h - 0.3) / 0.22)
        for r in range(rows):
            for cc in range(2):
                bld.append(box((0.12, 0.03, 0.12), loc=(x - w / 4 + cc * w / 2, y - w / 2 - 0.005, 0.3 + r * 0.22), m=mat('K2' if c != 'W' else 'B', rough=0.15, coat=0.8), bevel=0.01))
    crane = tube([(0, -0.1, 2.3), (0, -0.1, 2.6)], 0.03, m=mat('K'))
    return group('architecture', bld + [crane], rot=(0, 0, 20))

@topic
def boardgames():
    def die(size, loc, rot, col, pips_col, face_pips):
        d = box((size, size, size), loc=(0, 0, 0), m=mat(col, rough=0.3, coat=0.7), bevel=size * 0.18, seg=6)
        parts = [d]
        h = size / 2 + 0.002
        o = size * 0.26
        layouts = {1: [(0, 0)], 2: [(-o, -o), (o, o)], 3: [(-o, -o), (0, 0), (o, o)], 4: [(-o, -o), (o, o), (-o, o), (o, -o)], 5: [(-o, -o), (o, o), (-o, o), (o, -o), (0, 0)], 6: [(-o, -o), (-o, 0), (-o, o), (o, -o), (o, 0), (o, o)]}
        for (axis, sign, n) in face_pips:
            for (u, v) in layouts[n]:
                if axis == 'z':
                    p = (u, v, sign * h)
                elif axis == 'y':
                    p = (u, sign * h, v)
                else:
                    p = (sign * h, u, v)
                parts.append(sphere(size * 0.085, loc=p, m=mat(pips_col, rough=0.3), scale=(1, 1, 1)))
        return group('die', parts, loc=loc, rot=rot)
    d1 = die(0.9, (-0.45, 0.1, 0.45), (0, 0, 18), 'W', 'K', [('z', 1, 5), ('y', -1, 2), ('x', 1, 3)])
    d2 = die(0.8, (0.55, -0.2, 0.62), (24, 12, -20), 'CO', 'W', [('z', 1, 6), ('y', -1, 4), ('x', 1, 1), ('x', -1, 1)])
    return group('boardgames', [d1, d2])

@topic
def chess():
    k = mat('K', rough=0.25, coat=0.7)
    king = lathe(smooth_profile([(0, 0), (0.62, 0), (0.64, 0.12), (0.5, 0.2), (0.42, 0.3), (0.3, 0.42), (0.22, 0.95), (0.2, 1.25), (0.38, 1.32), (0.36, 1.42), (0.24, 1.48), (0.3, 1.75), (0.36, 1.95), (0.28, 2.05), (0, 2.08)], 3), m=k)
    collar = torus(0.3, 0.06, loc=(0, 0, 1.3), m=k)
    crossv = box((0.12, 0.12, 0.42), loc=(0, 0, 2.28), m=k, bevel=0.04)
    crossh = box((0.32, 0.12, 0.12), loc=(0, 0, 2.32), m=k, bevel=0.04)
    pawn = lathe(smooth_profile([(0, 0), (0.42, 0), (0.44, 0.1), (0.32, 0.18), (0.18, 0.4), (0.13, 0.62), (0.26, 0.68), (0.2, 0.74), (0, 0.74)], 3), loc=(0.75, -0.45, 0), m=mat('W', rough=0.25, coat=0.7))
    phead = sphere(0.22, loc=(0.75, -0.45, 0.92), m=mat('W', rough=0.25, coat=0.7))
    return group('chess', [king, collar, crossv, crossh, pawn, phead], rot=(0, 0, 0))

@topic
def internet():
    base = box((1.9, 1.25, 0.1), loc=(0, -0.2, 0.05), m=mat('W2', metal=0.6, rough=0.35), bevel=0.04)
    keys = box((1.6, 0.6, 0.02), loc=(0, -0.05, 0.11), m=mat('K2'), bevel=0.01)
    pad = box((0.5, 0.3, 0.02), loc=(0, -0.62, 0.11), m=mat('W2', rough=0.5), bevel=0.01)
    lid = box((1.9, 0.08, 1.25), loc=(0, 0.47, 0.7), rot=(-12, 0, 0), m=mat('W2', metal=0.6, rough=0.35), bevel=0.04)
    scr = box((1.7, 0.03, 1.05), loc=(0, 0.42, 0.71), rot=(-12, 0, 0), m=mat('B', emit=0.35), bevel=0.02)
    wifi = []
    for i, r in enumerate((0.42, 0.28, 0.14)):
        t = torus(r, 0.04, loc=(0, 0.38, 0.62), rot=(90 - 12, 0, 0), m=mat('W', emit=0.4), arc=90)
        t.rotation_euler = Euler((math.radians(78), math.radians(-45 - 90), 0))
        wifi.append(t)
    dot = sphere(0.06, loc=(0, 0.36, 0.6), m=mat('W', emit=0.4))
    return group('internet', [base, keys, pad, lid, scr, dot] + wifi, rot=(0, 0, 14))
