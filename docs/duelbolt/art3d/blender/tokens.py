# DUELBOLT avatar tokens: poker-chip style game tokens, one colour + one symbol each.
import math
from dblib import *
from dblib import _finish, _mesh_from_bm, _link

def crescent(cx=0.42, cy=0.24, r2=0.8, n=360):
    def outside_inner(x, y):
        return (x - cx) ** 2 + (y - cy) ** 2 > r2 ** 2
    th = [2 * math.pi * k / n for k in range(n)]
    keep = [outside_inner(math.cos(a), math.sin(a)) for a in th]
    k0 = next(k for k in range(n) if keep[k] and not keep[k - 1])
    outer = []
    for d in range(n):
        k = (k0 + d) % n
        if not keep[k]:
            break
        outer.append((math.cos(th[k]), math.sin(th[k])))
    keep2 = [math.hypot(cx + r2 * math.cos(a), cy + r2 * math.sin(a)) < 1.0 for a in th]
    k1 = next(k for k in range(n) if keep2[k] and not keep2[k - 1])
    inner = []
    for d in range(n):
        k = (k1 + d) % n
        if not keep2[k]:
            break
        inner.append((cx + r2 * math.cos(th[k]), cy + r2 * math.sin(th[k])))
    pts = outer[::6] + [outer[-1]] + list(reversed(inner))[::6]
    return pts

def heart_poly(n=22):
    pts = []
    for k in range(n):
        t = 2 * math.pi * k / n
        x = 16 * math.sin(t) ** 3
        y = 13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)
        pts.append(('c', x / 17.0, (y + 2.5) / 15.5))
    return pts

def note_parts(m, d):
    head = sphere(0.32, loc=(-0.2, 0, -0.42), m=m, scale=(1.2, 0.6, 0.9))
    stem = box((0.12, d, 1.15), loc=(0.14, 0, 0.12), m=m, bevel=0.04)
    flag = slab([(0, 0), (0.42, -0.18), ('c', 0.5, -0.42), (0.36, -0.6), ('c', 0.3, -0.38), (0, -0.25)], d, loc=(0.16, 0, 0.7), rot=(90, 0, 0), m=m, bevel=0.03)
    return [head, stem, flag]

SYMBOLS = {
    'bolt': lambda: bolt_pts(0.95),
    'star': lambda: star_pts(5, 0.95, 0.42),
    'heart': heart_poly,
    'crown': lambda: [(-0.8, -0.6), (0.8, -0.6), (0.9, 0.55), (0.45, 0.05), (0.0, 0.75), (-0.45, 0.05), (-0.9, 0.55)],
    'moon': crescent,
    'diamond': lambda: [(0, 1.0), (0.72, 0.0), (0, -1.0), (-0.72, 0.0)],
    'spark': lambda: star_pts(4, 1.0, 0.3),
    'drop': lambda: [(0, 1.0), ('c', 0.55, 0.15), ('c', 0.62, -0.42), ('c', 0, -0.9), ('c', -0.62, -0.42), ('c', -0.55, 0.15)],
    'leaf': lambda: [(0, -1.0), ('c', 0.62, -0.25), ('c', 0.48, 0.55), (0, 1.0), ('c', -0.48, 0.55), ('c', -0.62, -0.25)],
    'hex': lambda: [(0.9 * math.cos(math.radians(30 + 60 * i)), 0.9 * math.sin(math.radians(30 + 60 * i))) for i in range(6)],
    'tri': lambda: [(0, 0.95), (0.88, -0.6), (-0.88, -0.6)],
    'plus': lambda: [(-0.3, 0.9), (0.3, 0.9), (0.3, 0.3), (0.9, 0.3), (0.9, -0.3), (0.3, -0.3), (0.3, -0.9), (-0.3, -0.9), (-0.3, -0.3), (-0.9, -0.3), (-0.9, 0.3), (-0.3, 0.3)],
}

COLOURS = [('CO', 'W'), ('B', 'W'), ('A', 'K'), ('T', 'K'), ('V', 'W'), ('P', 'K'), ('K', 'A'), ('G', 'K')]
ORDER = ['bolt', 'star', 'heart', 'crown', 'moon', 'diamond', 'spark', 'drop', 'leaf', 'hex', 'tri', 'plus']

def token_list():
    out = []
    for i in range(24):
        col, ink = COLOURS[i % 8]
        sym = ORDER[(i * 5) % 12]
        out.append((i, col, ink, sym))
    return out

def token(col, ink, sym, edge='W'):
    base = mat(col, rough=0.38, coat=0.35)
    mi = mat(ink, rough=0.35, coat=0.3)
    me = mat(edge if col != 'W' else 'K', rough=0.4)
    parts = []
    parts.append(cyl(1.0, 0.3, loc=(0, 0, 0), m=base, bevel=0.1, verts=96))
    # chip edge inserts
    for k in range(8):
        a = 2 * math.pi * k / 8
        parts.append(box((0.12, 0.36, 0.31), loc=(0.955 * math.cos(a), 0.955 * math.sin(a), 0), rot=(0, 0, math.degrees(a)), m=me, bevel=0.035))
    # inner raised ring and recessed face
    parts.append(torus(0.74, 0.045, loc=(0, 0, 0.16), m=me))
    parts.append(cyl(0.7, 0.04, loc=(0, 0, 0.15), m=base, bevel=0.015, verts=96))
    s = 0.48
    if sym == 'note':
        ps = note_parts(mi, 0.1)
        g = group('sym', ps, loc=(0, 0, 0.2), rot=(90, 0, 0), scale=s)
        g.rotation_euler = Euler((0, 0, 0))
        parts.append(g)
    else:
        pts = SYMBOLS[sym]()
        pts = [(p[0], p[1] * s, p[2] * s) if len(p) == 3 else (p[0] * s, p[1] * s) for p in pts]
        parts.append(slab(pts, 0.14, loc=(0, 0, 0.2), m=mi, bevel=0.035, res=12))
    return group('token', parts, loc=(0, 0, 0), rot=(90 - 14, 0, -8))
