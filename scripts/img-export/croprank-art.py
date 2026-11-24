# 2026-11-24 🏆 작물 순위대 (사용자 그림 내 디자인/건물 작물 순위.png: 1·2·3위 진열대). 대형 수조처럼 제일 무거운 작물 1~3위를 진열대 위에 올려 보여 줌 (그림은 game.html drawCropRank)
# → assets/img/town/b-croprank.webp + 끝에 찍히는 진열대 윗면 자리(그림 비율)를 game.html CRK.spots에
# 실행: 프로젝트 폴더에서 PYTHONUTF8=1 python scripts/img-export/croprank-art.py
import os, json
import numpy as np
from PIL import Image
SRC = os.path.join('텍스쳐 템플릿', '내 디자인', '건물 작물 순위.png'); OUT = os.path.join('assets', 'img', 'town')
im = np.asarray(Image.open(SRC).convert('RGBA')).copy()
a = im[:, :, 3]; im[a < 40] = 0
ys, xs = np.where(im[:, :, 3] > 40); x0, y0, x1, y1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
c = im[y0:y1, x0:x1]; H, W = c.shape[:2]
Image.fromarray(c, 'RGBA').resize((720, round(720 * H / W)), Image.LANCZOS).save(os.path.join(OUT, 'b-croprank.webp'), 'WEBP', quality=92, method=6)
# 진열대 윗면 가운데 (작물이 서는 자리, 원본 픽셀) · 윗면 너비 — [1위, 2위, 3위]
spots = [(830, 420, 560), (292, 455, 440), (1382, 470, 450)]
print(json.dumps([[round((x - x0) / W, 4), round((y - y0) / H, 4), round(w / W, 4)] for x, y, w in spots]), W, H)
