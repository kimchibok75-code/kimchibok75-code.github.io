# 2026-12-13 사용자 그림: 무한의 탑 한 층 → assets/img/town/tw-floor.webp (바깥 검은 외곽선)
# 원본 텍스쳐 템플릿/내 디자인3/무한의 탑 층.webp (배경 투명). 오른쪽 아래 반짝이 표시 같은 떨어진 작은 조각은 지움
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage
import sys
# 2026-12-13 레이드 층: python tower-floor.py '텍스쳐 템플릿/내 디자인3/무한의 탑 레이드 층.webp' tw-floor-raid
SRC = sys.argv[1] if len(sys.argv) > 2 else '텍스쳐 템플릿/내 디자인3/무한의 탑 층.webp'; KEY = sys.argv[2] if len(sys.argv) > 2 else 'tw-floor'; W = 720; OUT = 9
a = np.array(Image.open(SRC).convert('RGBA'))
if KEY == 'tw-floor-raid':   # 레이드 층은 오른쪽 아래 반짝이 표시(회색 별)가 기둥 · 받침돌에 붙어 있어서 그 자리만 둘레 색으로
    X0, Y0 = 1250, 545; B = a[Y0:625, X0:1330].astype(int); rgb = B[..., :3]
    hit = ndimage.binary_dilation((rgb.mean(2) > 60) & ((rgb.max(2) - rgb.min(2)) < 30) & (B[..., 3] > 0), iterations=2)
    for y, x in zip(*np.where(hit)):
        Y, X = Y0 + y, X0 + x
        a[Y, X, :3] = a[Y, 1252, :3] if Y >= 582 else a[556, 1290, :3]   # 받침돌 줄은 왼쪽 같은 줄 색, 그 위는 기둥 색
m = a[..., 3] > 24
lab, n = ndimage.label(ndimage.binary_closing(m, iterations=3))
sz = ndimage.sum(np.ones_like(lab), lab, range(1, n + 1)); big = np.argmax(sz) + 1
keep = ndimage.binary_dilation(lab == big, iterations=2) & m
a[..., 3] = np.where(keep, a[..., 3], 0)
ys, xs = np.where(keep); P = OUT + 4
a = a[max(0, ys.min() - P):ys.max() + P, max(0, xs.min() - P):xs.max() + P]
al = ndimage.binary_fill_holes(a[..., 3] > 24)
ring = ndimage.binary_dilation(al, iterations=OUT)
edge = Image.fromarray((ring * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.5))
base = Image.new('RGBA', (a.shape[1], a.shape[0]), (30, 24, 28, 0)); base.putalpha(edge)
base.alpha_composite(Image.fromarray(a))
w, h = base.size; base = base.resize((W, round(h * W / w)), Image.LANCZOS)
base.save(f'assets/img/town/{KEY}.webp', quality=92, method=6)
print(base.size, round(base.size[0] / base.size[1], 3))
