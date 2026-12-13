# 2026-12-11 사용자 그림: 블랙탄 치와와 6자세 (위: 기본 · 앉기 · 점프 / 아래: 시무룩 · 졸림 · 잠)
# 원본 텍스쳐 템플릿/내 디자인2/펫 블랙탄 치와와.png (배경 투명) → 덩어리마다 잘라 같은 배율로 + 바깥 검은 테두리 → assets/img/town/pet-chi-<자세>.webp
# 발 = 그림 아래 끝 · 가로 가운데 = 몸통 가운데. 모두 오른쪽을 보게 맞춤 (점프는 왼쪽을 보고 있어서 뒤집음). 찍히는 w/h는 game.html PET_ART에
import json, numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage
import sys
# 2026-12-12: 다른 견종도 같은 6자세 판 → python pet-chi.py <원본> <그림 키>  (예: '텍스쳐 템플릿/내 디자인3/시바.webp' pet-shiba)
SRC = sys.argv[1] if len(sys.argv) > 2 else '텍스쳐 템플릿/내 디자인2/펫 블랙탄 치와와.png'
KEY = sys.argv[2] if len(sys.argv) > 2 else 'pet-chi'
NAMES = ['idle', 'sit', 'jump', 'sad', 'sleepy', 'sleep']; FLIP = {'jump'}
SC = .5; OUT = 4   # 줄이는 배율 · 그림에 넣는 얇은 테두리(원본 픽셀). 굵은 바깥 테두리는 게임이 그릴 때 inkImage로 (그림 크기에 맞춰 모양을 따라감)
im = Image.open(SRC).convert('RGBA'); a = np.array(im)
m = a[..., 3] > 24
lab, n = ndimage.label(ndimage.binary_closing(m, iterations=3))
objs = [(s, (lab[s] > 0).sum()) for s in ndimage.find_objects(lab)]
objs = [o for o in objs if o[1] > 3000]   # 부스러기 빼기
H = a.shape[0]; objs.sort(key=lambda o: ((o[0][0].start + o[0][0].stop) / 2 > H / 2, o[0][1].start))   # 2026-12-13 줄은 그림 가운데 높이로 나눔 (스코티시 폴드 자세가 뒤바뀌었음)
assert len(objs) == 6, len(objs)
meta = {}
for name, (sl, _) in zip(NAMES, objs):
    y0, y1, x0, x1 = sl[0].start, sl[0].stop, sl[1].start, sl[1].stop
    P = OUT + 4
    crop = Image.fromarray(a[max(0, y0 - P):y1 + P, max(0, x0 - P):x1 + P])
    al = np.array(crop)[..., 3] > 24
    cl, cn = ndimage.label(ndimage.binary_closing(al, iterations=3))   # 2026-12-13 옆 그림 수염 조각 같은 떨어진 부스러기 지움 (가장 큰 덩어리만)
    if cn > 1:
        big = np.argmax(ndimage.sum(np.ones_like(cl), cl, range(1, cn + 1))) + 1
        keep = ndimage.binary_dilation(cl == big, iterations=2) & al
        ca = np.array(crop); ca[..., 3] = np.where(keep, ca[..., 3], 0); crop = Image.fromarray(ca); al = keep
    al = ndimage.binary_fill_holes(al)
    ring = ndimage.binary_dilation(al, iterations=OUT)
    edge = Image.fromarray((ring * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2))
    base = Image.new('RGBA', crop.size, (28, 22, 24, 0)); base.putalpha(edge)
    base.alpha_composite(crop)
    if name in FLIP: base = base.transpose(Image.FLIP_LEFT_RIGHT)
    w, h = base.size; base = base.resize((max(1, round(w * SC)), max(1, round(h * SC))), Image.LANCZOS)
    base.save(f'assets/img/town/{KEY}-{name}.webp', quality=92, method=6)
    meta[name] = base.size
print(json.dumps(meta))
