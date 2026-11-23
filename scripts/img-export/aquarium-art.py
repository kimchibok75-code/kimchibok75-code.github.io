# 2026-11-23 대형 수조: 내 디자인/건물 대형 수조.png → 층 나누기
#   b-aquarium.webp = 뒤 (그려져 있던 물고기 그림자를 물색으로 지움)
#   aq-front.webp   = 앞 (돌·수초·모래·물방울·유리 윗테두리) → 헤엄치는 물고기 위에 덮음
#   aq-water.webp   = 물고기가 헤엄칠 수 있는 물 (흰색 = 물) → 물고기를 이 모양으로 오림
#   aq-surf.webp    = 위에서 내려다보이는 물 표면 (찰랑이는 물결을 이 모양 안에만)
# 실행: 프로젝트 폴더에서 PYTHONUTF8=1 python scripts/img-export/aquarium-art.py → 끝에 찍히는 비율을 game.html AQ에
import json, os
import numpy as np
from PIL import Image, ImageFilter
SRC = os.path.join('텍스쳐 템플릿', '내 디자인', '건물 대형 수조.png'); OUT = os.path.join('assets', 'img', 'town'); SC = .6
im = Image.open(SRC).convert('RGBA'); a = np.asarray(im).astype(np.int32)
ys = np.where(a[:, :, 3].max(1) > 8)[0]; xs = np.where(a[:, :, 3].max(0) > 8)[0]
x0, y0, x1, y1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
a = a[y0:y1, x0:x1]; H, Wd = a.shape[:2]
r, g, b, al = [a[:, :, i] for i in range(4)]
water = (b - r > 95) & (b > 165) & (al > 200)
Y = np.arange(H)[:, None] + y0; X = np.arange(Wd)[None, :] + x0
SURF0, SURF1, BODY = 245, 386, 408          # 원본 픽셀 줄: 물 표면(위에서 본 면) · 몸통 물 시작
L = lambda m: Image.fromarray((m * 255).astype(np.uint8), 'L')
mf = lambda m, f: np.asarray(m.filter(f)) > 127
# 1) 그려진 물고기 지우기: 물 몸통 안의 어두운 파랑 → 둘레 물색으로 (마스크 낀 흐림)
fish = water & (g < 150) & (Y >= 425) & (Y <= 580) & (X >= 430) & (X <= 1080)
fish = mf(L(fish), ImageFilter.MaxFilter(9))
keep = water & ~fish
img = a[:, :, :3].astype(np.float32); k = keep.astype(np.float32)
num = [np.asarray(Image.fromarray((img[:, :, c] * k).clip(0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(14))).astype(np.float32) for c in range(3)]
den = np.asarray(L(keep).filter(ImageFilter.GaussianBlur(14))).astype(np.float32) / 255
for c in range(3): img[:, :, c] = np.where(fish, num[c] / np.maximum(den, 1e-3), img[:, :, c])
back = np.dstack([img.clip(0, 255), a[:, :, 3]]).astype(np.uint8)
# 2) 헤엄치는 물: 몸통 물에서 자잘한 점(돌 무늬·물방울)을 빼고 매끈하게
swim = water & (Y >= BODY)
swim = mf(L(swim), ImageFilter.MinFilter(9)); swim = mf(L(swim), ImageFilter.MaxFilter(9))
swim = mf(L(swim), ImageFilter.MaxFilter(3)) & (water | fish) & (Y >= BODY)
swim = mf(L(swim), ImageFilter.MinFilter(5))
rockz = mf(L(~water & ~fish & (Y >= 540) & (a[:, :, 3] > 0)), ImageFilter.MaxFilter(15)); rockz = mf(L(rockz), ImageFilter.MinFilter(9))   # 돌·수초 둘레의 자잘한 물 점도 앞층으로
swim = swim & ~rockz
# 3) 앞층: 몸통 줄부터 아래에서 헤엄치는 물이 아닌 것 + 유리 윗테두리 줄
front = (Y >= SURF1) & ~swim & (a[:, :, 3] > 0)
fa = np.where(front, a[:, :, 3], 0)
frontI = np.dstack([back[:, :, :3], fa]).astype(np.uint8)
surf = water & (Y >= SURF0) & (Y < SURF1)
# 2026-11-23 물고기는 바닥 돌·모래보다 위로 (사용자) → 유리 안쪽 전체(줄마다 물의 왼쪽 끝 ~ 오른쪽 끝)를 헤엄 칸 모양으로
inside = np.zeros_like(water)
wy = np.where((water & (Y >= BODY)).any(1))[0]
for y in wy:
    xs_ = np.where(water[y])[0]; inside[y, xs_.min():xs_.max() + 1] = True
swim = inside & (Y >= BODY)
def save(arr, name, mode='RGBA'):
    im = Image.fromarray(arr, mode).resize((round(Wd * SC), round(H * SC)), Image.LANCZOS)
    im.save(os.path.join(OUT, name + '.webp'), 'WEBP', quality=92, method=6)
save(back, 'b-aquarium'); save(frontI, 'aq-front')
save(np.dstack([np.full((H, Wd, 3), 255, np.uint8), (swim * 255).astype(np.uint8)]), 'aq-water')
save(np.dstack([np.full((H, Wd, 3), 255, np.uint8), (surf * 255).astype(np.uint8)]), 'aq-surf')
sy, sx = np.where(swim); fy, fx = np.where(surf)
print(json.dumps({'swim': [round(sx.min() / Wd, 4), round(sy.min() / H, 4), round(sx.max() / Wd, 4), round(sy.max() / H, 4)],
                  'surf': [round(fx.min() / Wd, 4), round(fy.min() / H, 4), round(fx.max() / Wd, 4), round(fy.max() / H, 4)], 'size': [round(Wd * SC), round(H * SC)]}))
