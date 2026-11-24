# 2026-11-22 사냥터 몬스터 모션 그림: 텍스쳐 템플릿/내 디자인/<이름들> 모션.png (위 줄 = 공격, 아래 줄 = 쓰러짐, 4마리)
#   → assets/img/town/mon-<종류>-atk.webp · mon-<종류>-dead.webp
#   기본 그림(mon-<종류>.webp)과 같은 픽셀 배율이 되게 저장 (모션 판은 기본 판보다 R배 크게 그려져 있음: 얼굴 크기 비교)
#   발 자리(x 비율)는 출력만 함 → game.html MON_MO에 적기
# 실행 (프로젝트 폴더): PYTHONUTF8=1 python scripts/img-export/mon-motion.py
import os, sys
import numpy as np
from PIL import Image, ImageFilter
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from edge_clean import _label, clean
SRC = os.path.join('텍스쳐 템플릿', '내 디자인'); OUT = os.path.join('assets', 'img', 'town')
SETS = [('불꽃 도마뱀, 용암 슬라임, 화산 전갈, 용암 거인(보스)', ['flizard', 'lslime', 'vscorp', 'lgiant'], [1.23, 1.2, 1.12, 1.2], {'cols': [435, 839, 1170], 'row': 560}),
        ('설원 늑대, 서리 거미, 얼음 정령, 설원 트롤(보스)', ['swolf', 'fspider', 'ispirit', 'troll'], [.72, .68, .71, .68], {'cols': [448, 848, 1228], 'row': 520, 'bcols': [470, 900, 1400], 'bth': 150})]   # 2026-11-22 설원: 모션 판이 기본 판보다 작게(약 0.7배, 눈 사이 거리로 잼) 그려져 있음. 기본 판은 mon-art.py와 같게 자름 (흐린 얼룩은 bth로 뺌)   # cols·row = 모션 판 칸 나누기 (거인 휘두르기 자국이 옆 칸까지 뻗어 있음)
SETS += [   # 2026-11-24 시계태엽 성채 · 봉인된 마도서관 (모션 파일 이름이 달라서 mo, 빛 번짐이 진해서 mth · mcut)
    ('태엽 기사, 톱니바퀴 드론, 태엽 인형, 기계장치의 군주(보스)', ['cknight', 'gdrone', 'cdoll', 'clord'], [.65, .72, .65, .6], {'mo': ' 공격, 죽음 모션', 'cols': [540, 1060, 1480], 'row': 390, 'bcols': [526, 1036, 1480], 'bth': 120, 'mth': 150, 'mcut': 110}),
    ('마법서, 잉크 괴물, 종이 골렘, 금서의 관리자(보스)', ['grimoire', 'inkm', 'pgolem', 'keeper'], [.74, .74, .72, .6], {'mo': ' 공격, 죽음 모션', 'cols': [520, 1000, 1570], 'row': 400, 'bcols': [494, 940, 1506], 'bth': 120, 'mth': 150, 'mcut': 110})]
BOSS = {'lgiant', 'troll', 'clord', 'keeper'}
def comps(a, rows, O={}):
    lab, n = _label(a[::4, ::4]); H, W = a.shape; cell = {}
    for i in range(1, n + 1):
        ys, xs = np.where(lab == i)
        if len(ys) < 40: continue   # 떨어진 작은 방울
        cy, cx = ys.mean() * 4, xs.mean() * 4
        r = int(cy >= O['row']) if 'row' in O else int(cy // (H / rows)); c = sum(cx >= v for v in O['cols']) if 'cols' in O else int(cx // (W / 4))
        cell.setdefault((r, c), []).append(i)
    return lab, cell
def cut(rgba, lab, ids):
    m = np.kron(np.isin(lab, ids), np.ones((4, 4), bool))[:rgba.shape[0], :rgba.shape[1]]
    m = np.asarray(Image.fromarray(m.astype(np.uint8) * 255).filter(ImageFilter.MaxFilter(9))) > 0
    t = rgba.copy(); t[~m] = 0; ys, xs = np.where(t[:, :, 3] > 40)
    return t[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
for name, ids, R, *O in SETS:
    O = O[0] if O else {}
    if len(sys.argv) > 1 and not set(ids) & set(sys.argv[1:]): continue   # 인자로 고른 판만 (예: python mon-motion.py swolf)
    st = np.asarray(Image.open(os.path.join(SRC, name + '.png')).convert('RGBA')).copy()
    sl, sc_ = comps(st[:, :, 3] > O.get('bth', 40), 1, {'cols': O['bcols']} if 'bcols' in O else {})
    mo = np.asarray(Image.open(os.path.join(SRC, name + O.get('mo', ' 모션') + '.png')).convert('RGBA')).copy()
    if O.get('mcut'): mo[mo[:, :, 3] < O['mcut']] = 0   # 빛 번짐 지우기
    ml, mc = comps(mo[:, :, 3] > O.get('mth', 40), 2, O)
    for c, mid in enumerate(ids):
        o = cut(st, sl, sc_[(0, c)]); olong = max(o.shape[:2])
        s = min(1, (768 if mid in BOSS else 256) / olong) / R[c]   # 기본 그림 배율 ÷ 모션 판이 큰 만큼
        for r, nm in [(0, 'atk'), (1, 'dead')]:
            t = cut(mo, ml, mc[(r, c)]); t = clean(t, t[:, :, 3] > 40, keep_holes=True, smooth=1.4, band=3)
            im = Image.fromarray(t, 'RGBA'); im = im.resize((max(1, round(im.width * s)), max(1, round(im.height * s))), Image.LANCZOS)
            al = np.asarray(im)[:, :, 3] > 60; H = al.shape[0]
            fx = np.where(al[int(H * .9):].any(0))[0].mean() if nm == 'atk' else np.where(al)[1].mean()
            im.save(os.path.join(OUT, f'mon-{mid}-{nm}.webp'), 'WEBP', quality=90, method=6)
            print(mid, nm, im.size, 'foot', round(fx / im.width, 3))
