# 2026-12-14 사용자: 건물 창문(밤에 빛날 곳)을 직접 칠함 → '텍스쳐 템플릿/창문 지정/<그림>.png'의 진한 빨강만 뽑아
# assets/img/town/win-<그림>.webp (흰색 + 투명도 = 칠한 정도) 를 만들고, 칠한 그림 목록을 찍어 줌 (game.html LIT_WMASK에 넣기)
import glob, os
from PIL import Image, ImageFilter
import numpy as np
src = '텍스쳐 템플릿/창문 지정'; out = 'assets/img/town'
keys = []
for f in sorted(glob.glob(src + '/*.png')):
    k = os.path.basename(f)[:-4]
    a = np.asarray(Image.open(f).convert('RGB')).astype(np.float32)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    m = np.clip(((r - np.maximum(g, b)) - 60) / 120, 0, 1) * (r > 140)   # 진한 빨강일수록 1 (흐린 원래 그림의 붉은색은 0)
    if (m > .5).sum() < 30: continue
    al = Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.6))
    im = Image.new('RGBA', al.size, (255, 255, 255, 0)); im.putalpha(al)
    im.save(f'{out}/win-{k[2:] if k.startswith("b-") else k}.webp', lossless=True)
    keys.append(k[2:] if k.startswith('b-') else k)
print("const LIT_WMASK = new Set([" + ", ".join(f"'{k}'" for k in keys) + "]);")
