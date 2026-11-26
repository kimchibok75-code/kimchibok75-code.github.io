# 2026-11-26 사용자: 스킨 악세사리 (안경 7개 · 수염 6개) — 내 디자인/악세 안경*.png · 수염.png → assets/img/town/ac-g1~7.webp · ac-b1~6.webp
# 덩어리(이어진 불투명 칸)별로 잘라 긴 쪽 256px, 둘레 부스러기·흰 바탕은 지움. 수염은 흰색이라 게임이 헤어 색을 곱해 씀
import numpy as np
from PIL import Image
from scipy import ndimage
SRC = '텍스쳐 템플릿/내 디자인/'; OUT = 'assets/img/town/'
def comps(a, min_frac=.08):
    m = a[..., 3] > 60
    lab, n = ndimage.label(ndimage.binary_closing(m, iterations=3))
    objs = ndimage.find_objects(lab); sizes = ndimage.sum(m, lab, range(1, n + 1))
    big = max(sizes); out = []
    for i, sl in enumerate(objs):
        if sizes[i] < big * min_frac: continue
        out.append((sl, i + 1))
    return lab, out
def save(a, lab, idx, sl, name):
    y0, y1, x0, x1 = sl[0].start, sl[0].stop, sl[1].start, sl[1].stop
    sub = a[y0:y1, x0:x1].copy(); keep = lab[y0:y1, x0:x1] == idx; sub[~keep, 3] = 0
    im = Image.fromarray(sub); k = 256 / max(im.size); im = im.resize((max(1, round(im.size[0] * k)), max(1, round(im.size[1] * k))), Image.LANCZOS)
    im.save(OUT + name + '.webp', lossless=True); print(name, im.size, round(im.size[1] / im.size[0], 3))
def light_off(a):   # 흰 · 연회색 바탕 (채도 낮고 밝은 칸) → 투명
    rgb = a[..., :3].astype(int); mx = rgb.max(-1); mn = rgb.min(-1)
    bg = (mn > 200) & (mx - mn < 22); a = a.copy(); a[bg, 3] = 0; return a
# 안경 1 (웰링턴)
a = np.array(Image.open(SRC + '악세 안경.png').convert('RGBA')); a = light_off(a); lab, cs = comps(a); cs.sort(key=lambda c: -(c[0][1].stop - c[0][1].start)); save(a, lab, cs[0][1], cs[0][0], 'ac-g1')
# 안경 2~6 (판 하나, 2줄): 흰 네모 덩어리는 버림
a = np.array(Image.open(SRC + '악세 안경2.png').convert('RGBA')); a = light_off(a); lab, cs = comps(a, .2)
cs = [c for c in cs if (c[0][1].stop - c[0][1].start) > 300]
cs.sort(key=lambda c: (round(c[0][0].start / 300), c[0][1].start))
for j, (sl, idx) in enumerate(cs[:5]):
    if j == 4:   # 2026-11-26 사용자: 픽셀 선글라스 안쪽 흰 칸이 바탕과 같이 지워졌음 → 덩어리 안의 구멍은 흰색으로 다시 채움
        y0, y1, x0, x1 = sl[0].start, sl[0].stop, sl[1].start, sl[1].stop; m = lab[y0:y1, x0:x1] == idx
        hole = ndimage.binary_fill_holes(m) & ~m; sub = a[y0:y1, x0:x1]; sub[hole] = [255, 255, 255, 255]; lab[y0:y1, x0:x1][hole] = idx
    save(a, lab, idx, sl, f'ac-g{j + 2}')
# 안경 7 (동그란, 바탕 있음)
a = np.array(Image.open(SRC + '악세 안경3.png').convert('RGBA')); a = light_off(a); lab, cs = comps(a); cs.sort(key=lambda c: -(c[0][1].stop - c[0][1].start)); save(a, lab, cs[0][1], cs[0][0], 'ac-g7')
# 수염 6개 (3 × 2)
a = np.array(Image.open(SRC + '수염.png').convert('RGBA')); rgb = a[..., :3].astype(int); a[(rgb.max(-1) < 60), 3] = 0; lab, cs = comps(a, .25)
cs.sort(key=lambda c: (round(c[0][0].start / 300), c[0][1].start))
for j, (sl, idx) in enumerate(cs[:6]): save(a, lab, idx, sl, f'ac-b{j + 1}')
