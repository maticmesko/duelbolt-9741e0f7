# DUELBOLT rewards: league badges, Quiz Cup trophy, coin, coin stack, streak flame, bolt.
import math
from dblib import *
from dblib import _finish, _mesh_from_bm, _link

R = {}

def reward(fn):
    R[fn.__name__] = fn
    return fn

METALS = {
    'bronze': ('#C07A45', '#8A4F2A'),
    'silver': ('#D4D9E6', '#8C93A8'),
    'gold': ('#FFC447', '#C98F1E'),
    'diamond': ('#3E9BEA', '#2A62B8'),
    'genius': ('#C3A6FF', '#6B48D8'),
}

SHIELD = [('c', 0, 0.98), (0.8, 0.92), ('c', 0.8, 0.15), ('c', 0.5, -0.6), (0, -1.02), ('c', -0.5, -0.6), ('c', -0.8, 0.15), (-0.8, 0.92)]

def shield(scale, depth, loc, m, bevel=0.06):
    return slab([(p[0], p[1] * scale, p[2] * scale) if len(p) == 3 else (p[0] * scale, p[1] * scale) for p in SHIELD], depth, loc=loc, rot=(90, 0, 0), m=m, bevel=bevel, res=16)

def laurel(side, m, z0=0.35, n=6, r=0.92):
    parts = []
    stem_pts = []
    for i in range(n + 1):
        a = math.radians(-100 + i * 16)
        stem_pts.append((side * r * math.cos(a) * -1 * -1, -0.02, z0 + r * math.sin(a) + r * 0.0))
    for i in range(n):
        a = math.radians(-95 + i * 17)
        x = side * (r * math.cos(a))
        z = z0 + r * math.sin(a)
        leaf = slab([('c', 0, 0), ('c', 0.09, 0.12), ('c', 0, 0.28), ('c', -0.09, 0.12)], 0.05, loc=(x, -0.02, z), rot=(90, 0, 0), m=m, bevel=0.02)
        leaf.rotation_euler = Euler((math.radians(90), math.radians(side * (-a * 180 / math.pi + 20) - 0), 0))
        leaf.rotation_euler = Euler((math.radians(90), 0, 0))
        leaf.rotation_euler.rotate(Euler((0, math.radians(-side * (math.degrees(a) + 90) * 0.0), 0)))
        # orient the leaf tangentially, pointing upward along the wreath
        ang = math.degrees(a) + 90
        leaf.rotation_euler = Euler((math.radians(90), math.radians(-side * ang * 0.9 if side > 0 else ang * 0.9), 0))
        parts.append(leaf)
    return parts

def badge(tier, emblem='bolt', wreath=False, crown=False, star=False, gem=False):
    face, rim = METALS[tier]
    mface = mat(face, rough=0.32, metal=0.85 if tier in ('bronze', 'silver', 'gold') else 0.2, coat=0.5)
    mrim = mat(rim, rough=0.35, metal=0.85 if tier in ('bronze', 'silver', 'gold') else 0.2, coat=0.4)
    parts = [shield(1.0, 0.26, (0, 0.04, 1.1), mrim, bevel=0.08), shield(0.84, 0.3, (0, 0.0, 1.1), mface, bevel=0.07)]
    if gem:
        g = lathe([(0, -0.5), (0.5, 0.0), (0.38, 0.18), (0, 0.19)], m=mat('#D8FBFF', rough=0.04, coat=1.0, trans=0.35), steps=8, name='gem')
        for p in g.data.polygons:
            p.use_smooth = False
        g.location = (0, -0.2, 1.12)
        g.rotation_euler = Euler((math.radians(90), 0, math.radians(22.5)))
        parts.append(g)
    else:
        parts.append(slab(bolt_pts(0.5), 0.14, loc=(0, -0.16, 1.1), rot=(90, 0, 0), m=mat('K' if tier != 'genius' else 'W', rough=0.3, coat=0.6), bevel=0.03))
    if wreath:
        lm = mat('#FFC447' if tier != 'silver' else '#D4D9E6', rough=0.3, metal=0.85)
        for side in (-1, 1):
            for i in range(6):
                a = math.radians(-108 - i * 22) if side < 0 else math.radians(-72 + i * 22)
                x = 1.02 * math.cos(a)
                z = 1.12 + 1.02 * math.sin(a)
                leaf = slab([('c', 0, -0.17), ('c', 0.09, 0), ('c', 0, 0.17), ('c', -0.09, 0)], 0.06, loc=(x, 0.05, z), rot=(90, 0, 0), m=lm, bevel=0.02)
                leaf.rotation_euler = Euler((math.radians(90), -a + math.radians(side * 14), 0))
                parts.append(leaf)
    if star:
        parts.append(slab(star_pts(5, 0.24, 0.1), 0.12, loc=(0, -0.02, 2.28), rot=(90, 0, 0), m=mat('#FFC447', metal=0.85, rough=0.28), bevel=0.03))
    if crown:
        cm = mat('#FFC447', metal=0.85, rough=0.25)
        band = box((0.9, 0.22, 0.16), loc=(0, -0.0, 2.2), m=cm, bevel=0.05)
        pts = []
        spikes = [slab([(-0.14, 0), (0.0, 0.34), (0.14, 0)], 0.16, loc=(x, 0.0, 2.27), rot=(90, 0, 0), m=cm, bevel=0.03) for x in (-0.32, 0, 0.32)]
        balls = [sphere(0.06, loc=(x, 0.0, 2.64), m=mat('#FF5FA2', rough=0.1, coat=1.0)) for x in (-0.32, 0, 0.32)]
        parts += [band] + spikes + balls
    return group('badge_' + tier, parts, rot=(0, 0, 14))

@reward
def league_bronze():
    return badge('bronze')

@reward
def league_silver():
    return badge('silver', wreath=True)

@reward
def league_gold():
    return badge('gold', wreath=True, star=True)

@reward
def league_diamond():
    return badge('diamond', wreath=True, gem=True)

@reward
def league_genius():
    return badge('genius', wreath=True, crown=True, gem=False)

@reward
def trophy():
    g = mat('#FFC447', metal=0.9, rough=0.22)
    cup = lathe(smooth_profile([(0, 1.0), (0.12, 1.0), (0.18, 1.12), (0.48, 1.35), (0.68, 1.75), (0.74, 2.25), (0.78, 2.3), (0.7, 2.3), (0.64, 1.9), (0.0, 1.85)], 6), m=g)
    stem = lathe(smooth_profile([(0, 0.4), (0.3, 0.4), (0.14, 0.55), (0.1, 0.8), (0.18, 0.95), (0.12, 1.02), (0, 1.02)], 3), m=g)
    handles = []
    for s in (-1, 1):
        h = torus(0.32, 0.06, loc=(s * 0.72, 0, 1.82), rot=(90, 0, 0), m=g, arc=200)
        h.rotation_euler = Euler((math.radians(90), math.radians(100 if s > 0 else -80 + 180), 0))
        handles.append(h)
    base = box((1.05, 0.8, 0.42), loc=(0, 0, 0.21), m=mat('K', rough=0.25, coat=0.8), bevel=0.06)
    plate = box((0.6, 0.04, 0.16), loc=(0, -0.41, 0.22), m=mat('#FFC447', metal=0.9, rough=0.3), bevel=0.02)
    boltf = slab(bolt_pts(0.26), 0.08, loc=(0, -0.62, 1.72), rot=(84, 0, 0), m=mat('K'), bevel=0.02)
    return group('trophy', [cup, stem, base, plate, boltf] + handles, rot=(0, 0, 10))

def coin_obj(loc=(0, 0, 0), rot=(0, 0, 0), r=0.85, name='coin'):
    g = mat('#FFC447', metal=0.9, rough=0.26)
    body = cyl(r, 0.2, loc=(0, 0, 0), m=g, bevel=0.05, verts=96)
    rim_in = torus(r * 0.8, 0.035, loc=(0, 0, 0.1), m=mat('#E0A62E', metal=0.9, rough=0.3))
    b = slab(bolt_pts(r * 0.52), 0.06, loc=(0, 0, 0.11), m=mat('#E0A62E', metal=0.9, rough=0.3), bevel=0.02)
    rim_in2 = torus(r * 0.8, 0.035, loc=(0, 0, -0.1), m=mat('#E0A62E', metal=0.9, rough=0.3))
    ridges = []
    for k in range(48):
        a = 2 * math.pi * k / 48
        ridges.append(box((0.02, 0.05, 0.16), loc=(r * math.cos(a), r * math.sin(a), 0), rot=(0, 0, math.degrees(a)), m=mat('#E0A62E', metal=0.9, rough=0.3), bevel=0.0))
    return group(name, [body, rim_in, rim_in2, b] + ridges, loc=loc, rot=rot)

@reward
def coin():
    return coin_obj(loc=(0, 0, 0.9), rot=(72, 0, 12))

@reward
def coins():
    parts = []
    for i in range(4):
        parts.append(coin_obj(loc=(0.35 + (i % 2) * 0.03, 0.1, 0.11 + i * 0.21), rot=(0, 0, i * 17), r=0.72, name='c%d' % i))
    parts.append(coin_obj(loc=(-0.55, -0.35, 0.72), rot=(68, 0, -20), r=0.72, name='front'))
    return group('coins', parts)

FLAME = [('c', 0, -1.0), ('c', 0.72, -0.5), ('c', 0.66, 0.22), (0.44, 0.86), ('c', 0.24, 0.42), (0.04, 1.3), ('c', -0.36, 0.62), (-0.56, 0.76), ('c', -0.72, 0.08), ('c', -0.68, -0.52)]

@reward
def flame():
    def fl(sc, depth, loc, m):
        return slab([(p[0], p[1] * sc, p[2] * sc) if len(p) == 3 else (p[0] * sc, p[1] * sc) for p in FLAME], depth, loc=loc, rot=(90, 0, 0), m=m, bevel=depth * 0.42, res=16)
    outer = fl(1.0, 0.55, (0, 0, 1.05), mat('#FF6A3D', emit=0.5, rough=0.4))
    mid = fl(0.68, 0.5, (0.02, -0.12, 0.8), mat('#FFA23D', emit=0.8, rough=0.4))
    core = fl(0.4, 0.45, (0.03, -0.24, 0.6), mat('#FFE07A', emit=1.2, rough=0.4))
    return group('flame', [outer, mid, core], rot=(0, 0, 12))

@reward
def bolt():
    b = slab(bolt_pts(1.15), 0.42, loc=(0, 0, 1.15), rot=(90, 0, 0), m=mat('#FFC447', rough=0.3, coat=0.6, emit=0.15), bevel=0.1)
    return group('bolt', [b], rot=(0, 0, 18))

@reward
def x2():
    disc = cyl(0.95, 0.3, loc=(0, 0, 0), m=mat('CO', rough=0.3, coat=0.7), bevel=0.1, verts=96)
    txt = text('×2', size=0.95, depth=0.16, loc=(0, 0, 0.17), m=mat('W', rough=0.35), bevel=0.03)
    return group('x2', [disc, txt], loc=(0, 0, 0.95), rot=(74, 0, 10))
