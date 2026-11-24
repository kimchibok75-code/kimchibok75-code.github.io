# 2026-11-20 사냥터 몬스터 그림: 텍스쳐 템플릿/내 디자인/몬스터_*.png (4칸 × 2줄 한 판, 배경 투명) → assets/img/town/mon-<종류>.webp
# 다시 만들려면 (프로젝트 폴더에서): PYTHONUTF8=1 python scripts/img-export/mon-art.py
# 덩어리(이어진 부분)를 찾아 가운데가 속한 칸으로 묶음 → 옆 칸으로 삐져나온 날개도 그 몬스터 것으로, 옆 몬스터 조각은 안 섞임
import os, json
from collections import deque
import numpy as np
from PIL import Image

SRC = os.path.join('텍스쳐 템플릿', '내 디자인')
OUT = os.path.join('assets', 'img', 'town')
SHEETS = [
    ('몬스터_풀쥐, 성난 닭, 아기 멧돼지, 숲 늑대, 독버섯, 덩굴 괴물, 협곡 독수리, 돌 거북.png', ['rat', 'hen', 'boar', 'wolf', 'shroom', 'vine', 'eagle', 'turtle']),
    ('몬스터_바위 골렘, 녹슨 드론, 경비 로봇, 폭주 수리봇, 왕 멧돼지, 숲의 거대 곰, 협곡의 주인, 공장장 기계.png', ['golem', 'drone', 'guard', 'fixbot', 'kingboar', 'bear', 'lord', 'boss']),
    # 2026-11-20 폐광·늪지 (한 줄에 4마리)
    ('몬스터 폐광 박쥐 폐광 거미 광석 골렘 거대 두더지.png', ['bat', 'spider', 'ogolem', 'mole']),
    ('몬스터 독 뱀 늪지 악어 독성 슬라임 거대 코브라.png', ['snake', 'croc', 'slime', 'cobra']),
    # 2026-11-22 화산 지대 · 설원 지대 (설원 판은 둘레에 흐린 얼룩 점이 많아서 진한 부분만 덩어리로 보고(th) 작은 조각은 버리고(min) 옅은 번짐은 지움(cut))
    ('불꽃 도마뱀, 용암 슬라임, 화산 전갈, 용암 거인(보스).png', ['flizard', 'lslime', 'vscorp', 'lgiant']),
    # 2026-11-22 황금 던전 몬스터 (한 줄에 4마리)
    ('황금 고블린, 황금 거미, 황금 골렘, 미믹.png', ['ggoblin', 'gspider', 'ggolem', 'mimic']),
    ('설원 늑대, 서리 거미, 얼음 정령, 설원 트롤(보스).png', ['swolf', 'fspider', 'ispirit', 'troll'], {'th': 150, 'min': 40, 'cut': 70, 'cols': [0, 470, 900, 1400]}),
    # 2026-11-24 시계태엽 성채(125~145) · 봉인된 마도서관(145~165)
    ('태엽 기사, 톱니바퀴 드론, 태엽 인형, 기계장치의 군주(보스).png', ['cknight', 'gdrone', 'cdoll', 'clord'], {'th': 120, 'min': 40, 'cut': 60, 'cols': [0, 526, 1036, 1480]}),
    ('마법서, 잉크 괴물, 종이 골렘, 금서의 관리자(보스).png', ['grimoire', 'inkm', 'pgolem', 'keeper'], {'th': 120, 'min': 40, 'cut': 60, 'cols': [0, 494, 940, 1506]}),
]
import sys
ONLY = sys.argv[1:]   # 몬스터 id를 주면 그 판만 다시 만듦 (예: python mon-art.py flizard swolf)
BOSS = {'kingboar', 'bear', 'lord', 'boss', 'mole', 'cobra', 'lgiant', 'troll', 'clord', 'keeper'}   # 2026-11-22 보스는 크게 보이니 768px로
D = 4   # 덩어리 찾기는 1/4 크기로
meta = {}
for fn, ids, *opt in SHEETS:
    if ONLY and not set(ids) & set(ONLY): continue
    O = opt[0] if opt else {}
    im = Image.open(os.path.join(SRC, fn)).convert('RGBA'); W, H = im.size
    W, H = W // D * D, H // D * D; im = im.crop((0, 0, W, H)); ROWS = len(ids) // 4
    A = np.asarray(im)[:, :, 3]
    small = A.reshape(H // D, D, W // D, D).max(axis=(1, 3)) > O.get('th', 24)
    h, w = small.shape; lab = np.zeros((h, w), np.int32); comps = []
    for y in range(h):
        for x in range(w):
            if small[y, x] and not lab[y, x]:
                n = len(comps) + 1; lab[y, x] = n; q = deque([(y, x)]); pts = []
                while q:
                    cy, cx = q.popleft(); pts.append((cy, cx))
                    for dy in (-1, 0, 1):
                        for dx in (-1, 0, 1):
                            ny, nx = cy + dy, cx + dx
                            if 0 <= ny < h and 0 <= nx < w and small[ny, nx] and not lab[ny, nx]: lab[ny, nx] = n; q.append((ny, nx))
                p = np.array(pts); comps.append((n, len(pts), p[:, 0].mean(), p[:, 1].mean()))
    cell = {}
    for n, size, cy, cx in comps:
        if size < O.get('min', 6): continue   # 먼지
        col = sum(1 for v in O['cols'][1:] if cx * D >= v) if O.get('cols') else int(cx * D // (W / 4))   # cols = 칸 나눌 x (옆 칸으로 떠 있는 조각이 있을 때)
        k = int(cy * D // (H / ROWS)) * 4 + col; cell.setdefault(k, []).append(n)
    for k, mid in enumerate(ids):
        m = np.isin(lab, cell.get(k, [])); m = np.kron(m, np.ones((D, D), bool))
        # 경계 한 칸 넓혀서 가장자리 번짐이 안 잘리게
        mm = m.copy(); mm[1:] |= m[:-1]; mm[:-1] |= m[1:]; mm[:, 1:] |= m[:, :-1]; mm[:, :-1] |= m[:, 1:]
        arr = np.asarray(im).copy(); arr[~mm, 3] = 0
        if O.get('cut'): arr[arr[:, :, 3] < O['cut'], 3] = 0
        ys, xs = np.where(arr[:, :, 3] > 8)
        c = Image.fromarray(arr).crop((int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1))
        s = min(1, (768 if mid in BOSS else 256) / max(c.size)); c = c.resize((round(c.width * s), round(c.height * s)), Image.LANCZOS)
        c.save(os.path.join(OUT, f'mon-{mid}.webp'), 'WEBP', quality=90, method=6)
        meta[mid] = [c.width, c.height]; print(mid, c.size)
old = json.load(open(os.path.join(OUT, 'mon-meta.json'))) if os.path.exists(os.path.join(OUT, 'mon-meta.json')) else {}
old.update(meta); meta = old
json.dump(meta, open(os.path.join(OUT, 'mon-meta.json'), 'w'), ensure_ascii=False)
