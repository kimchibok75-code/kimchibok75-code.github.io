# 2026-11-24 오늘 넣은 스킨 세트 4개의 세트 이펙트 (등 뒤 문양): 검은 바탕 + 흰 그림 → 밝기를 투명도로, 정사각 판 그대로 512 (town-art.py 14번과 같은 방법)
# 실행: 프로젝트 폴더에서 PYTHONUTF8=1 python scripts/img-export/set-fx.py
import os
import numpy as np
from PIL import Image
SRC = os.path.join('텍스쳐 템플릿', '내 디자인'); OUT = os.path.join('assets', 'img', 'town')
for nm, key in [('바람', 'fx-wind'), ('치타 헌터', 'fx-cheetah'), ('메카', 'fx-mecha'), ('겨울준비', 'fx-winter')]:
    g = np.asarray(Image.open(os.path.join(SRC, f'이펙트_{nm}.png')).convert('L')).astype(np.float32)
    al = np.clip((g - 30) * 255 / 200, 0, 255).astype(np.uint8)
    Image.fromarray(np.dstack([np.full_like(al, 255)] * 3 + [al]), 'RGBA').resize((512, 512), Image.LANCZOS).save(os.path.join(OUT, key + '.webp'), 'WEBP', quality=92, method=6); print(key)

# 2026-12-04 거울 마녀 세트 이펙트 (내 디자인2/이펙트 거울 마녀.png → fx-mirror)
g = np.asarray(Image.open(os.path.join('텍스쳐 템플릿', '내 디자인2', '이펙트 거울 마녀.png')).convert('L')).astype(np.float32)
al = np.clip((g - 30) * 255 / 200, 0, 255).astype(np.uint8)
Image.fromarray(np.dstack([np.full_like(al, 255)] * 3 + [al]), 'RGBA').resize((512, 512), Image.LANCZOS).save(os.path.join(OUT, 'fx-mirror.webp'), 'WEBP', quality=92, method=6); print('fx-mirror')

# 2026-12-24 산타 세트 이펙트 (내 디자인2/이펙트 산타.webp → fx-santa)
g = np.asarray(Image.open(os.path.join('텍스쳐 템플릿', '내 디자인2', '이펙트 산타.webp')).convert('L')).astype(np.float32)
al = np.clip((g - 30) * 255 / 200, 0, 255).astype(np.uint8)
Image.fromarray(np.dstack([np.full_like(al, 255)] * 3 + [al]), 'RGBA').resize((512, 512), Image.LANCZOS).save(os.path.join(OUT, 'fx-santa.webp'), 'WEBP', quality=92, method=6); print('fx-santa')
