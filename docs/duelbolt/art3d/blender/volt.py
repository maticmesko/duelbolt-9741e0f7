# Volt, the DUELBOLT mascot, in 3D. Moods: happy, wow, think.
import math
from dblib import *
from dblib import _finish, _mesh_from_bm, _link

SVG_BOLT = [(62, 2.5), (67, 8), (60, 40), (84, 40), (90, 46.5), (89, 51), (44, 115), (38.5, 118.5), (35, 111), (42, 76), (18, 76), (12, 71), (13, 65), (54, 6)]

def P(x, y, s=1.0):
    return ((x - 50) / 50 * s, (60 - y) / 50 * s)

def volt(mood='happy'):
    s = 1.0
    body_m = mat('#FFC447', rough=0.4, coat=0.35)
    body = slab([P(x, y, s) for x, y in SVG_BOLT], 0.52, loc=(0, 0, 0), m=body_m, bevel=0.17, res=12)
    feats = []
    fz = 0.27  # front surface (local +z)
    ink = mat('K', rough=0.25, coat=0.8)
    eye_l, eye_r = P(44, 54), P(62, 52)
    for (ex, ey) in (eye_l, eye_r):
        e = sphere(0.1, loc=(ex, ey, fz - 0.02), m=ink, scale=(0.95, 1.25, 0.55))
        hx, hy = (0.035, 0.05) if mood != 'think' else (0.05, 0.07)
        hl = sphere(0.032, loc=(ex + hx, ey + hy, fz + 0.03), m=mat('W', emit=0.4, noise=0))
        feats += [e, hl]
    for (cx, cy) in (P(35.5, 63), P(70.5, 59.5)):
        feats.append(sphere(0.075, loc=(cx, cy, fz - 0.03), m=mat('#FF8FA0', rough=0.6), scale=(1.1, 0.8, 0.35)))
    mx, my = P(53.5, 64.5)
    if mood == 'happy':
        pts = [(mx - 0.13, my + 0.03, fz + 0.01), (mx, my - 0.08, fz + 0.02), (mx + 0.13, my + 0.04, fz + 0.01)]
        feats.append(tube(pts, 0.03, m=ink))
    elif mood == 'wow':
        feats.append(sphere(0.075, loc=(mx, my - 0.03, fz - 0.01), m=ink, scale=(0.8, 1.05, 0.45)))
    else:
        pts = [(mx - 0.05, my - 0.01, fz + 0.01), (mx + 0.04, my + 0.0, fz + 0.015), (mx + 0.12, my + 0.03, fz + 0.01)]
        feats.append(tube(pts, 0.026, m=ink))
        # thinking: a small floating spark
    if mood == 'wow':
        for (x, y, r) in [(0.85, 0.95, 0.12), (-0.75, 0.75, 0.08)]:
            feats.append(slab(star_pts(4, r, r * 0.3), 0.05, loc=(x, y, 0.0), m=mat('#FFC447', emit=0.6)))
    g = group('volt', [body] + feats, loc=(0, 0, 1.35), rot=(90, 0, 0))
    g.rotation_euler = Euler((math.radians(90), math.radians(-6 if mood != 'think' else 8), 0))
    return g
