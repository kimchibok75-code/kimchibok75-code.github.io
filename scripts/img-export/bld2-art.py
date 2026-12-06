# 2026-11-28 사용자: 내 디자인2 의 새 건물 그림 → assets/img/town/b-<id>.webp (가장자리 빛 번짐 지우고 다듬기, 가로 720)
#   PYTHONUTF8=1 python scripts/img-export/bld2-art.py
import sys, numpy as np
from PIL import Image
sys.path.insert(0, 'scripts/img-export'); from edge_clean import clean
import sys as _s
ONLY = _s.argv[1:]   # 2026-12-03 이름을 주면 그것만 (예: petshop)
for src, bid in [('텍스쳐 템플릿/내 디자인2/건물 레스토랑.png', 'restaurant'), ('텍스쳐 템플릿/내 디자인2/건물 사우나.png', 'sauna'), ('텍스쳐 템플릿/내 디자인2/펫샵.png', 'petshop'), ('텍스쳐 템플릿/내 디자인2/건물 미니 게임 센터.png', 'minigame')]:
    if ONLY and bid not in ONLY: continue
    im = Image.open(src).convert('RGBA'); s = 900 / im.width; im = im.resize((900, round(im.height * s)), Image.LANCZOS)
    a = np.array(im); m = a[..., 3] > 200          # 빛 번짐(반투명)은 버리고 진한 부분만
    out = Image.fromarray(clean(a, m)); bb = out.getbbox(); out = out.crop(bb)
    out = out.resize((720, round(out.height * 720 / out.width)), Image.LANCZOS); out.save(f'assets/img/town/b-{bid}.webp', lossless=True); print(bid, out.size)
