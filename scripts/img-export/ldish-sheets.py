# 🌟 전설 요리 그림 판 자르기 (2026-11-30 사용자): 텍스쳐 템플릿/내 디자인2/<요리 이름들>.png (파일 이름 = 왼쪽 위부터 순서, 띄어쓰기로 이어 붙임)
#   → 텍스쳐 템플릿/생활/전설요리/<요리 이름>.png 한 장씩. 그다음 ldish-each.py가 외곽선을 넣어 게임 그림으로
#   판 하나 = 격자 (줄 · 칸 수는 그림 개수로 정함: 6개 = 2×3, 8개 = 2×4). 바탕이 투명하지 않은 판(흰 바탕 · 체크무늬)은 가장자리에서 이어진 밝은 무채색을 지움
# 실행 (프로젝트 폴더): PYTHONUTF8=1 python scripts/img-export/ldish-sheets.py
import os, csv, numpy as np
from PIL import Image
from scipy import ndimage
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
SRC = os.path.join(ROOT, '텍스쳐 템플릿', '내 디자인2'); OUT = os.path.join(ROOT, '텍스쳐 템플릿', '생활', '전설요리'); os.makedirs(OUT, exist_ok=True)
names = [r['이름'] for r in csv.DictReader(open(os.path.join(ROOT, '텍스쳐 템플릿', '생활', '전설요리_목록.csv'), encoding='utf-8-sig'))]
names.sort(key=len, reverse=True)   # 긴 이름부터 찾음 (짧은 이름이 긴 이름 안에 들어 있을 수 있어서)
LP = lambda p: '\\\\?\\' + os.path.abspath(p)   # 윈도우 긴 경로

def split_names(fn):
    s, found = os.path.splitext(fn)[0], []
    while s.strip():
        s = s.lstrip(); m = next((n for n in names if s.startswith(n)), None)
        if not m: return None
        found.append(m); s = s[len(m):]
    return found

def alpha_of(im):
    a = np.asarray(im.convert('RGBA')).astype(np.int16)
    if (a[:, :, 3] < 250).mean() > .05: return a.astype(np.uint8)   # 진짜 투명 바탕
    rgb = a[:, :, :3]; light = (rgb.min(2) > 185) & (rgb.max(2) - rgb.min(2) < 22)   # 흰 · 연회색 (체크무늬)
    lab, _ = ndimage.label(light); edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bg = np.isin(lab, list(edge)); a[:, :, 3] = np.where(bg, 0, 255); return a.astype(np.uint8)

n, used = 0, set()
for fn in sorted(os.listdir(SRC), key=len):   # 짧은 파일 이름부터. 이미 다른 판에서 쓴 이름은 빼고 (사용자가 앞 판 이름을 붙인 채 저장한 판)
    if not fn.lower().endswith('.png'): continue
    L = split_names(fn)
    if not L: continue
    L = [x for x in L if x not in used]; used.update(L)
    if not L: continue
    a = alpha_of(Image.open(LP(os.path.join(SRC, fn)))); H, W = a.shape[:2]
    rows = 1 if len(L) == 1 else 2; cols = (len(L) + rows - 1) // rows   # 한 장짜리 판 = 통째로
    # 2026-11-30 사용자: 칸 경계를 넘은 그림 끝이 잘리던 것 → 판 전체에서 덩어리를 찾고, 덩어리 가운데가 있는 칸의 그림으로 (자르는 칸은 덩어리 전체)
    #   덩어리는 진한 부분(알파 128 넘음)으로 찾음 — 옅은 그림자로 옆 그림과 이어져도 따로 잡히게. 자른 뒤 다른 칸 덩어리(+6px)는 지움
    M = a[:, :, 3] > 128; lab, k = ndimage.label(M); sizes = ndimage.sum(M, lab, range(1, k + 1)) if k else []; cents = ndimage.center_of_mass(M, lab, range(1, k + 1)) if k else []
    owner = {}
    for i in range(len(L)):
        r, c = divmod(i, cols); y0, y1, x0, x1 = r * H // rows, (r + 1) * H // rows, c * W // cols, (c + 1) * W // cols
        mine = [j + 1 for j, (cy, cx) in enumerate(cents) if y0 <= cy < y1 and x0 <= cx < x1]
        big = max([sizes[j - 1] for j in mine], default=0)
        for j in mine:
            if sizes[j - 1] >= big * .02: owner[j] = i   # 작은 부스러기 빼고
    for i, nm in enumerate(L):
        m = np.isin(lab, [j for j, o in owner.items() if o == i]); ys, xs = np.nonzero(m)
        if not len(ys): print('  ⚠️ 빈 칸', nm); continue
        other = ndimage.binary_dilation(np.isin(lab, [j for j, o in owner.items() if o != i]), iterations=6)
        cell = a.copy(); cell[other & ~m, 3] = 0
        pad = 10; crop = cell[max(0, ys.min() - pad):ys.max() + pad + 1, max(0, xs.min() - pad):xs.max() + pad + 1].copy()
        sub = crop[:, :, 3] > 24; sl, sk = ndimage.label(sub)
        if sk: ss = ndimage.sum(sub, sl, range(1, sk + 1)); crop[~np.isin(sl, [q + 1 for q, v in enumerate(ss) if v >= ss.max() * .02]), 3] = 0   # 남은 부스러기
        Image.fromarray(crop).save(LP(os.path.join(OUT, nm + '.png'))); n += 1; print('  ', nm, crop.shape[1], 'x', crop.shape[0])
print(f'{n}장')
