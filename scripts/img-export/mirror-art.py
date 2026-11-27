# 2026-11-28 사용자: 거울 마녀 레이드 그림 (텍스쳐 템플릿/내 디자인2/)
#   PYTHONUTF8=1 python scripts/img-export/mirror-art.py → assets/img/town/mw-*.webp · mirror-bg.webp + 끝에 찍히는 MWP 줄을 game.html에
import numpy as np
from PIL import Image
SRC = '텍스쳐 템플릿/내 디자인2/'; OUT = 'assets/img/town/'
def clean(im, cut=45):
    a = np.array(im.convert('RGBA')); al = a[..., 3].astype(np.int32)
    al[al < cut] = 0; a[..., 3] = al.astype(np.uint8); return Image.fromarray(a)
# 1) 보스 자세 8가지: 원본 픽셀 크기 그대로 ×S (판 크기가 달라도 같은 배율), 발 = 그림 아래 끝
S = .42; rows = []
for k, n in [('idle', '기본'), ('mag1', '마법1'), ('mag2', '마법2'), ('atk1', '공격1'), ('atk2', '공격2'), ('def', '방어'), ('hit', '피격'), ('into', '거울 속으로')]:
    im = clean(Image.open(f'{SRC}보스 거울마녀 {n}.png')); bb = im.getbbox(); im = im.crop(bb)
    im = im.resize((round(im.width * S), round(im.height * S)), Image.LANCZOS); im.save(f'{OUT}mw-{k}.webp', quality=88)
    rows.append(f"{k}: [{im.width}, {im.height}]")
print('MWP = { ' + ', '.join(rows) + ' }')
# 2) 거울 · 이펙트 (빛 번짐은 남김)
for src, k, w, cut in [('보스 거울마녀 거울', 'mirror', 300, 40), ('보스 거울마녀 이펙트1', 'fx1', 620, 18), ('보스 거울마녀 이펙트2', 'fx2', 560, 18)]:
    im = clean(Image.open(f'{SRC}{src}.png'), cut); im = im.crop(im.getbbox()); im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS); im.save(f'{OUT}mw-{k}.webp', quality=88); print(k, im.size)
# 3) 마법진: 검은 바탕 흰 선 → 흰 그림 + 밝기 = 투명도 (게임이 색을 입힘)
g = np.array(Image.open(f'{SRC}보스 거울마녀 마법진.png').convert('L').resize((512, 512), Image.LANCZOS)).astype(np.uint8)
c = np.zeros((512, 512, 4), np.uint8); c[..., :3] = 255; c[..., 3] = g; Image.fromarray(c).save(f'{OUT}mw-circle.webp', quality=90); print('circle')
# 4) 배경: 3:2 → 레이드 맵(4:3) 가운데를 잘라 1200×900
bg = Image.open(f'{SRC}배경 거울 보스방.png').convert('RGB'); w = round(bg.height * 4 / 3); x0 = (bg.width - w) // 2
bg.crop((x0, 0, x0 + w, bg.height)).resize((1200, 900), Image.LANCZOS).save(f'{OUT}mirror-bg.webp', quality=84); print('bg')
