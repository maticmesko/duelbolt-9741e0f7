# Final renders: topics 512px, rewards 512px, volt 512px, tokens 256px. Usage: run_final.py [group ...]
import sys, os, time
sys.path.insert(0, '/home/claude/bb/blender')
import bpy, dblib, topics, rewards, tokens, volt, json
OUT = os.environ.get('OUT', '/home/claude/bb/blender/final')
SPP = int(os.environ.get('SPP', 64))
groups = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
only = os.environ.get('ONLY', '').split(',') if os.environ.get('ONLY') else None
def go(path, build, res, fit=None, elev=None, azim=None, floor=True):
    if only and os.path.basename(path)[:-4] not in only:
        return
    t0 = time.time()
    dblib.reset(); dblib._MATS.clear(); dblib.studio(res=res, samples=SPP, floor=floor)
    build()
    dblib.render(path, fit=fit, elev=elev, azim=azim)
    print('RENDERED', os.path.basename(path), round(time.time() - t0, 1), flush=True)
for g in groups:
    os.makedirs(f'{OUT}/{g}', exist_ok=True)
    if g == 'topics':
        for t in json.load(open('/home/claude/bb/blender/topics.json')):
            go(f'{OUT}/topics/{t[0]}.png', topics.T[t[0]], 512)
    elif g == 'rewards':
        for n in rewards.R:
            go(f'{OUT}/rewards/{n}.png', rewards.R[n], 512)
    elif g == 'volt':
        for mood in ('happy', 'wow', 'think'):
            go(f'{OUT}/volt/volt_{mood}.png', lambda m=mood: volt.volt(m), 512, fit=0.86, elev=8, azim=-12)
    elif g == 'tokens':
        for (i, col, ink, sym) in tokens.token_list():
            go(f'{OUT}/tokens/tok_{i:02d}.png', lambda c=col, k=ink, s=sym: tokens.token(c, k, s), 256, fit=0.94, elev=4, azim=0, floor=False)
