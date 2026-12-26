# ☕ 카페 타이쿤 사용자 그림: 텍스쳐 템플릿/카페타이쿤/<이름>.png → assets/img/tycoon/<이름>.webp + 목록 assets/js/game-tycoon-img.js
#   PYTHONUTF8=1 python scripts/img-export/tycoon-art.py
# 있는 그림만 바꿈 (없는 것은 코드 그림 그대로). 이름 · 크기는 그 폴더 README.md. '_'로 시작하는 파일은 건너뜀
import os, re, sys
from PIL import Image
SRC, OUT, LIST = '텍스쳐 템플릿/카페타이쿤', 'assets/img/tycoon', 'assets/js/game-tycoon-img.js'
KIND = 'coffee grind steam auto brew blend juice ice cake fridge prep pan toast dough proof oven choco kiln indus robot till kiosk table chair'.split()
FLOOR = 'street wood cream pink tile gray marble red moss grass deck plaza'.split()
DECO = 'plant lamp statue sofa book tree tree2 fount bench light bush box cone sack isle'.split()
OK = {k + t for k in KIND for t in ('', '-0', '-1', '-2', '-3')} | {'counter'} | {'floor-' + f for f in FLOOR} | {'wall-' + f for f in FLOOR} | {'deco-' + d for d in DECO}
os.makedirs(OUT, exist_ok=True); done = []
for f in sorted(os.listdir(SRC)):
    n, e = os.path.splitext(f)
    if e.lower() != '.png' or n.startswith('_'): continue
    if n not in OK: print('모르는 이름이라 건너뜀:', f); continue
    im = Image.open(os.path.join(SRC, f)).convert('RGBA')
    if not n.startswith(('floor-', 'wall-')):
        b = im.getchannel('A').point(lambda a: 255 if a > 24 else 0).getbbox()   # 둘레의 투명한 곳을 잘라 아래 끝 = 바닥
        if b: im = im.crop(b)
    if max(im.size) > 512: im.thumbnail((512, 512), Image.LANCZOS)
    im.save(f'{OUT}/{n}.webp', quality=92, method=6); done.append(n); print(n, im.size)
for f in os.listdir(OUT):
    if f.endswith('.webp') and f[:-5] not in done: os.remove(f'{OUT}/{f}')
s = open(LIST, encoding='utf8').read()
open(LIST, 'w', encoding='utf8', newline='\n').write(re.sub(r'TY_IMG = \[.*?\];', 'TY_IMG = [' + ', '.join(f"'{n}'" for n in done) + '];', s, flags=re.S))
print(len(done), '개')
