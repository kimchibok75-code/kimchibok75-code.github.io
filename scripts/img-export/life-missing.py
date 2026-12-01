# 아직 사용자 그림이 없는 생활 그림 목록 (2026-11-26): PYTHONUTF8=1 python scripts/img-export/life-missing.py [--furn]
# 임시 그림 = life-art.py가 그린 것과 픽셀까지 같은 PNG (사용자가 덮어쓰면 달라짐) 또는 파일이 아예 없음. 기본은 가구 빼고
import os, sys, importlib.util, numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); sp = importlib.util.spec_from_file_location('la', os.path.join(HERE, 'life-art.py')); la = importlib.util.module_from_spec(sp); sp.loader.exec_module(la)
D = la.data(); TPL = la.TPL; out = []
def chk(group, name, path, make):
    if not os.path.exists(path): out.append((group, name, os.path.relpath(path, la.ROOT), '파일 없음')); return
    try: same = np.array_equal(np.asarray(Image.open(path).convert('RGBA')), np.asarray(make().convert('RGBA')))
    except Exception: same = False
    if same: out.append((group, name, os.path.relpath(path, la.ROOT), '임시 그림'))
for m in D['materials']:
    if m['phase'] == 1 and m['id'] not in ('wood', 'stone'): chk('재료', m['n'], os.path.join(TPL, '재료', m['img'].replace('.webp', '.png')), lambda m=m: la.item_icon(m))
for m in [x for x in D['materials'] if x['phase'] == 3]: chk('식재료', m['n'], os.path.join(TPL, '재료', m['img'].replace('.webp', '.png')), lambda m=m: la.food_icon(m))
for m in D['food']: chk('요리', m['n'], os.path.join(TPL, '재료', m['img'].replace('.webp', '.png')), lambda m=m: la.food_icon(m))
for m in la.LURE_ITEMS: chk('특수 미끼 · 비료', m['n'], os.path.join(TPL, '재료', 'item-' + m['id'] + '.png'), lambda m=m: la.lure_icon(m))
for a in D['accessories']: chk('장신구', a['n'], os.path.join(TPL, '재료', 'item-' + a['id'] + '.png'), lambda a=a: la.acc_icon(a))
NK = {'fine': '고급', 'magic': '마력', 'legend': '전설', 'metal': '금속', 'crystal': '수정'}
for k, kinds in (('tree', ['fine', 'magic', 'legend']), ('rock', ['metal', 'crystal', 'legend'])):
    for kind in kinds: chk('희귀 노드', f"{NK[kind]} {'나무' if k == 'tree' else '광맥'}", os.path.join(TPL, '노드', f'gather-{k}-{kind}.png'), lambda k=k, kind=kind: la.node_icon(k, kind))
for i in la.BLD: chk('건물', la.BLD[i][1], os.path.join(TPL, '건물', f'b-{i}.png'), lambda i=i: la.bld_icon(i))
if '--furn' in sys.argv:
    for f in map(la.furn_fix, D['furniture']): chk('가구', f['n'], os.path.join(TPL, '가구', f['img'].replace('.webp', '.png')), lambda f=f: la.furn_icon(f))
# 게임이 부르는데 webp가 없는 것 (가공품 등 phase 2 재료 · 요리)
for m in D['materials'] + D['food']:
    w = os.path.join(la.ROOT, 'assets', 'img', 'town', m['img']) if str(m.get('img') or '').endswith('.webp') else None
    if w and not os.path.exists(w) and not any(o[1] == m['n'] for o in out): out.append(('게임 그림 없음', m['n'], os.path.relpath(w, la.ROOT), 'webp 없음'))
g0 = None
for g, n, p, why in out:
    if g != g0: print(f'\n## {g}'); g0 = g
    print(f'- {n} · {why} · {p}')
print(f'\n총 {len(out)}개')
