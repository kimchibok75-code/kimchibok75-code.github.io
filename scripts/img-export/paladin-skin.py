# 2026-11-23 팔라딘 스킨 세트 (투구 · 갑옷 · 눈 · 검 4부위만, 활·지팡이 그림은 안 씀). 전직관 헤럴드의 '스킨' 탭 보상
# 사용자 그림 한 판(내 디자인/스킨_팔라딘.png) → hero-skin.py와 같은 방법: 부위마다 잘라 사이버 전사 템플릿 자리에 맞춰
# 텍스쳐 템플릿/char·weapon/*_guide_팔라딘.png 를 만들고, town-art.py의 tpl_set만 따로 돌려 assets/img/town/pl-<부위>.webp + meta.json의 pl
# 실행: 프로젝트 폴더에서 PYTHONUTF8=1 python scripts/img-export/paladin-skin.py
import ast, json, os
from collections import deque
import numpy as np
from PIL import Image, ImageFilter

TPL = '텍스쳐 템플릿'; REF = '사이버전사'; CUT = 120
PARTS = [   # (부위, 판에서 자리, 틀, 맞추는 방법, 크기 배율, 돌리기(반시계 도), 좌우 뒤집기)
    ('hat', (20, 0, 500, 470), 'char/hat_guide', 'bottom', 1.25, 0, False),
    ('suit', (505, 50, 1040, 470), 'char/suit-front_guide', 'center', 1.0, 0, False),
    ('eyes', (1040, 200, 1510, 420), 'char/eyes_guide', 'center', 1.1, 0, False),
    ('sword', (20, 470, 500, 1000), 'weapon/sword_guide', 'center', 1.0, -45, False),   # 칼날 왼쪽 위 → 위로 세움
]

def bbox0(al, t=8):
    ys = np.where((al > t).any(1))[0]; xs = np.where((al > t).any(0))[0]
    return xs.min(), ys.min(), xs.max() + 1, ys.max() + 1

sheet = np.asarray(Image.open(os.path.join(TPL, '내 디자인', '스킨_팔라딘.png')).convert('RGBA')).copy()
for n, (x0, y0, x1, y1), dst, how, grow, rot, flip in PARTS:
    p = sheet[y0:y1, x0:x1].copy()
    p[p[:, :, 3] < CUT] = 0; p[:, :, 3] = np.where(p[:, :, 3] > 0, 255, 0)
    bx = bbox0(p[:, :, 3]); p = p[bx[1]:bx[3], bx[0]:bx[2]]
    im = Image.fromarray(p, 'RGBA')
    if rot: im = im.rotate(rot, resample=Image.BICUBIC, expand=True)
    if flip: im = im.transpose(Image.FLIP_LEFT_RIGHT)
    a = np.asarray(im).copy(); bx = bbox0(a[:, :, 3], 60); im = Image.fromarray(a[bx[1]:bx[3], bx[0]:bx[2]], 'RGBA')
    ref = Image.open(os.path.join(TPL, f'{dst}_{REF}.png')).convert('RGBA'); W, H = ref.size
    rx0, ry0, rx1, ry1 = bbox0(np.asarray(ref)[:, :, 3], 140); rw, rh = (rx1 - rx0) * grow, (ry1 - ry0) * grow
    sc = min(rw / im.width, rh / im.height); im = im.resize((max(1, round(im.width * sc)), max(1, round(im.height * sc))), Image.LANCZOS)
    a = np.asarray(im).copy(); a[:, :, 3] = np.where(a[:, :, 3] > 127, 255, 0); a[a[:, :, 3] == 0] = 0; im = Image.fromarray(a, 'RGBA')
    cx = (rx0 + rx1) / 2; px = round(cx - im.width / 2)
    py = round(ry1 - im.height) if how == 'bottom' else round((ry0 + ry1) / 2 - im.height / 2)
    out = Image.new('RGBA', (W, H), (0, 0, 0, 0)); out.alpha_composite(im, (px, py))
    out.save(os.path.join(TPL, f'{dst}_팔라딘.png')); print(n, im.size, (px, py))

code = open('scripts/img-export/town-art.py', encoding='utf-8').read(); tree = ast.parse(code)
G = {'np': np, 'Image': Image, 'ImageFilter': ImageFilter, 'deque': deque, 'os': os, 'json': json,
     'SRC': os.path.join(TPL, '내 디자인'), 'OUT': os.path.join('assets', 'img', 'town'), 'TPL': TPL, 'META': {}}
for node in tree.body:
    if isinstance(node, ast.FunctionDef): exec(compile(ast.Module([node], []), 'town-art.py', 'exec'), G)
mp = os.path.join('assets', 'img', 'town', 'meta.json'); meta = json.load(open(mp, encoding='utf-8'))
meta['pl'] = G['tpl_set']('팔라딘', 'pl'); print('pl', json.dumps(meta['pl']))
json.dump(meta, open(mp, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
