# 2026-11-22 황금 던전 배경: 텍스쳐 템플릿/내 디자인/황금 던전 배경.png (1536×1024) → assets/img/town/gdg-bg.webp (3:2 그대로)
# 몬스터 그림은 mon-art.py (python mon-art.py ggoblin)
# 실행 (프로젝트 폴더): PYTHONUTF8=1 python scripts/img-export/gold-art.py
import os
from PIL import Image
im = Image.open(os.path.join('텍스쳐 템플릿', '내 디자인', '황금 던전 배경.png')).convert('RGB')
im.resize((1344, 896), Image.LANCZOS).save(os.path.join('assets', 'img', 'town', 'gdg-bg.webp'), 'WEBP', quality=86, method=6)
print('gdg-bg', im.size)

# 2026-11-22 황금 던전 티켓: 내 디자인/황금 던전 티켓.png → gdg-ticket.webp (외곽선 다듬기 + 검은 테두리 포함, 가로 360px)
import sys, numpy as np
sys.path.insert(0, os.path.dirname(__file__))
from edge_clean import clean
from PIL import ImageFilter
t = Image.open(os.path.join('텍스쳐 템플릿', '내 디자인', '황금 던전 티켓.png')).convert('RGBA')
t = t.crop(t.getchannel('A').point(lambda v: 255 if v > 100 else 0).getbbox())
W = 344; t = t.resize((W, round(t.height * W / t.width)), Image.LANCZOS)
a = np.asarray(t).copy(); a = clean(a, a[..., 3] > 110, smooth=1.2, band=2)
P, R = 10, 6   # 여백, 테두리 두께(px)
c = Image.new('RGBA', (W + P * 2, t.height + P * 2), (0, 0, 0, 0)); c.paste(Image.fromarray(a), (P, P))
al = c.getchannel('A').point(lambda v: 255 if v > 60 else 0).filter(ImageFilter.MaxFilter(R * 2 + 1)).filter(ImageFilter.GaussianBlur(.8))
ink = Image.new('RGBA', c.size, (20, 14, 8, 255)); ink.putalpha(al)
out = Image.alpha_composite(ink, c); out = out.crop(out.getchannel('A').getbbox())
out.save(os.path.join('assets', 'img', 'town', 'gdg-ticket.webp'), 'WEBP', quality=90, method=6)
print('gdg-ticket', out.size)
