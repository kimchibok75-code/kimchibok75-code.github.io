# 🌟 전설 요리 그림 한 장씩 (2026-11-30): 텍스쳐 템플릿/생활/전설요리/<요리 이름 또는 키>.png → assets/img/town/item-ld_<그림 키>.webp (검은 외곽선, 2026-11-30 사용자: 얇게 r=6)
#   요리 목록 · 이름 · 키는 텍스쳐 템플릿/생활/전설요리_목록.csv (node scripts/ldish-list.mjs로 다시 만듦). 이름 있는 13개는 예전 그림 키(kimchi_jjim 등)로 저장
# 실행 (프로젝트 폴더): PYTHONUTF8=1 python scripts/img-export/ldish-each.py
import os, csv, importlib.util, numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
spec = importlib.util.spec_from_file_location('ls', os.path.join(HERE, 'life-sheets.py')); LS = importlib.util.module_from_spec(spec); spec.loader.exec_module(LS)
DIR = os.path.join(ROOT, '텍스쳐 템플릿', '생활', '전설요리'); TOWN = os.path.join(ROOT, 'assets', 'img', 'town')
rows = list(csv.DictReader(open(os.path.join(ROOT, '텍스쳐 템플릿', '생활', '전설요리_목록.csv'), encoding='utf-8-sig')))
by = {}
for r in rows: by[r['키']] = r['그림 키']; by[r['이름']] = r['그림 키']; by[r['이름'].replace(' ', '')] = r['그림 키']
n = 0
for f in sorted(os.listdir(DIR)):
    if not f.lower().endswith('.png'): continue
    nm = os.path.splitext(f)[0]; k = by.get(nm) or by.get(nm.replace(' ', ''))
    if not k: print('  ⚠️ 모르는 이름:', f); continue
    a = np.asarray(Image.open(os.path.join(DIR, f)).convert('RGBA')).copy()
    if (a[:, :, 3] == 0).mean() < .02:   # 바탕이 투명하지 않으면 흰 바탕 지움
        w = (a[:, :, :3].min(2) > 235); a[w, 3] = 0
    LS.item_png(a, r=6).save(os.path.join(TOWN, f'item-ld_{k}.webp'), quality=92); n += 1; print('  ', nm, '→', k)
print(f'{n}장')
