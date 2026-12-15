# final/*.png -> webp with app names
import os, sys
from PIL import Image
F = '/home/claude/bb/blender/final'
OUT = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/bb/blender/webp'
os.makedirs(OUT, exist_ok=True)
plan = []
for g, pre in (('topics', 't3d_'), ('rewards', 'rw_'), ('volt', ''), ('tokens', '')):
    d = f'{F}/{g}'
    if not os.path.isdir(d):
        continue
    for f in sorted(os.listdir(d)):
        if f.endswith('.png'):
            plan.append((f'{d}/{f}', f'{OUT}/{pre}{f[:-4]}.webp'))
tot = 0
for a, b in plan:
    im = Image.open(a).convert('RGBA')
    im.save(b, 'WEBP', quality=88, method=6, alpha_quality=92)
    tot += os.path.getsize(b)
print(len(plan), 'files', round(tot / 1024), 'KB')
