# 2026-11-24 바람의 정령 스킨 세트 (스킨샵, 6부위: 투구 · 갑옷 · 눈 · 검 · 활 · 지팡이) — warlock-skin.py를 복사
# 사용자 그림 한 판(내 디자인/스킨 바람의 정령.png) → 부위마다 잘라 사이버 전사 템플릿 자리에 맞춰 텍스쳐 템플릿/char·weapon/*_guide_바람의정령.png
# → town-art.py의 tpl_set만 따로 돌려 assets/img/town/wd-<부위>.webp + meta.json의 wd
# 실행: 프로젝트 폴더에서 PYTHONUTF8=1 python scripts/img-export/wind-skin.py
import ast, json, os
from collections import deque
import numpy as np
from PIL import Image, ImageFilter
import sys; sys.path.insert(0, os.path.dirname(__file__))
from edge_clean import _label

TPL = '텍스쳐 템플릿'; REF = '사이버전사'; CUT = 120
PARTS = [   # (부위, 판에서 자리, 틀, 맞추는 방법, 크기 배율, 돌리기(반시계 도), 좌우 뒤집기)
    ('hat', (0, 100, 425, 520), 'char/hat_guide', 'bottom', 1.25, 0, False),
    ('suit', (420, 160, 850, 525), 'char/suit-front_guide', 'center', 1.0, 0, False),
    ('eyes', (850, 255, 1254, 440), 'char/eyes_guide', 'center', 1.1, 0, False),
    ('sword', (60, 610, 380, 1205), 'weapon/sword_guide', 'center', 1.0, 0, False),
    ('bow', (450, 630, 800, 1210), 'weapon/bow_guide', 'center', 1.0, 0, True),   # 줄이 오른쪽 → 뒤집어 왼쪽으로
    ('staff', (860, 610, 1230, 1195), 'weapon/staff_guide', 'center', 1.0, 0, False),
]

def bbox0(al, t=8):
    ys = np.where((al > t).any(1))[0]; xs = np.where((al > t).any(0))[0]
    return xs.min(), ys.min(), xs.max() + 1, ys.max() + 1

sheet = np.asarray(Image.open(os.path.join(TPL, '내 디자인', '스킨 바람의 정령.png')).convert('RGBA')).copy()
for n, (x0, y0, x1, y1), dst, how, grow, rot, flip in PARTS:
    p = sheet[y0:y1, x0:x1].copy()
    p[p[:, :, 3] < CUT] = 0; p[:, :, 3] = np.where(p[:, :, 3] > 0, 255, 0)
    lab, n = _label(p[:, :, 3] > 0)   # 바탕의 지저분한 점 지우기: 가장 큰 덩어리의 4% 넘는 덩어리만
    if n: sz = np.bincount(lab.ravel()); sz[0] = 0; keep = sz > sz.max() * .04; p[~keep[lab]] = 0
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
    out.save(os.path.join(TPL, f'{dst}_바람의정령.png')); print(n, im.size, (px, py))

code = open('scripts/img-export/town-art.py', encoding='utf-8').read(); tree = ast.parse(code)
G = {'np': np, 'Image': Image, 'ImageFilter': ImageFilter, 'deque': deque, 'os': os, 'json': json,
     'SRC': os.path.join(TPL, '내 디자인'), 'OUT': os.path.join('assets', 'img', 'town'), 'TPL': TPL, 'META': {}}
for node in tree.body:
    if isinstance(node, ast.FunctionDef): exec(compile(ast.Module([node], []), 'town-art.py', 'exec'), G)
mp = os.path.join('assets', 'img', 'town', 'meta.json'); meta = json.load(open(mp, encoding='utf-8'))
meta['wd'] = G['tpl_set']('바람의정령', 'wd'); print('wd', json.dumps(meta['wd']))
json.dump(meta, open(mp, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
