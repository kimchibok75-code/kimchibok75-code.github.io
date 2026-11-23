# 2026-11-23 전직관 NPC 3명 전용 스킨 (전사 영웅 · 궁수 영웅 · 마법사 영웅). 플레이어는 못 얻음, NPC만 입음
# 사용자가 한 판(내 디자인/스킨_<직업> 영웅.png)에 모자·옷·눈·무기 1개를 그림 → lumber-skin.py와 같은 방법으로
# 부위마다 잘라 사이버 전사 템플릿 자리에 맞춰 텍스쳐 템플릿/char·weapon/*_guide_<직업>영웅.png 를 만들고,
# town-art.py의 tpl_set만 따로 돌려 assets/img/town/<jw|ja|jm>-<부위>.webp + meta.json의 jw·ja·jm 을 씀 (meta의 다른 값은 그대로 둠)
# 실행: 프로젝트 폴더에서 PYTHONUTF8=1 python scripts/img-export/hero-skin.py
import ast, json, os
from collections import deque
import numpy as np
from PIL import Image, ImageFilter

TPL = '텍스쳐 템플릿'; REF = '사이버전사'; CUT = 120
# 직업: (판 그림, 템플릿 이름, 게임 그림 앞글자, [(부위, 판에서 자리, 틀, 맞추는 방법, 크기 배율, 돌리기(반시계 도), 좌우 뒤집기)])
SETS = [
    ('스킨_전사 영웅', '전사영웅', 'jw', [
        ('hat', (30, 0, 490, 470), 'char/hat_guide', 'bottom', 1.25, 0, False),
        ('suit', (520, 80, 1020, 465), 'char/suit-front_guide', 'center', 1.0, 0, False),
        ('eyes', (1050, 200, 1510, 400), 'char/eyes_guide', 'center', 1.1, 0, False),
        ('sword', (50, 500, 510, 970), 'weapon/sword_guide', 'center', 1.0, 225, False),   # 손잡이 오른쪽 위 → 칼날이 위로
    ]),
    ('스킨_궁수 영웅', '궁수영웅', 'ja', [
        ('hat', (10, 80, 450, 560), 'char/hat_guide', 'bottom', 1.25, 0, False),
        ('suit', (415, 170, 865, 545), 'char/suit-front_guide', 'center', 1.0, 0, False),
        ('eyes', (860, 285, 1235, 450), 'char/eyes_guide', 'center', 1.1, 0, False),
        ('bow', (470, 610, 740, 1190), 'weapon/bow_guide', 'center', 1.0, 0, True),          # 줄이 왼쪽으로
    ]),
    ('스킨_마법사 영웅', '마법사영웅', 'jm', [
        ('hat', (5, 50, 470, 540), 'char/hat_guide', 'bottom', 1.25, 0, False),
        ('suit', (465, 160, 860, 520), 'char/suit-front_guide', 'center', 1.0, 0, False),
        ('eyes', (860, 225, 1254, 465), 'char/eyes_guide', 'center', 1.1, 0, False),
        ('staff', (880, 570, 1250, 1170), 'weapon/staff_guide', 'center', 1.0, 0, False),
    ]),
]

def bbox0(al, t=8):
    ys = np.where((al > t).any(1))[0]; xs = np.where((al > t).any(0))[0]
    return xs.min(), ys.min(), xs.max() + 1, ys.max() + 1

for src, tag, _, parts in SETS:
    sheet = np.asarray(Image.open(os.path.join(TPL, '내 디자인', src + '.png')).convert('RGBA')).copy()
    for n, (x0, y0, x1, y1), dst, how, grow, rot, flip in parts:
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
        out.save(os.path.join(TPL, f'{dst}_{tag}.png'))
        print(tag, n, im.size, (px, py))

# town-art.py에서 tpl_set과 그 도우미 함수만 꺼내 씀 (파일 전체를 돌리면 meta.json을 새로 써서 다른 스크립트 값이 사라짐)
code = open('scripts/img-export/town-art.py', encoding='utf-8').read(); tree = ast.parse(code)
G = {'np': np, 'Image': Image, 'ImageFilter': ImageFilter, 'deque': deque, 'os': os, 'json': json,
     'SRC': os.path.join(TPL, '내 디자인'), 'OUT': os.path.join('assets', 'img', 'town'), 'TPL': TPL, 'META': {}}
for node in tree.body:
    if isinstance(node, ast.FunctionDef): exec(compile(ast.Module([node], []), 'town-art.py', 'exec'), G)
mp = os.path.join('assets', 'img', 'town', 'meta.json'); meta = json.load(open(mp, encoding='utf-8'))
for _, tag, pf, _ in SETS:
    meta[pf] = G['tpl_set'](tag, pf); print(pf, json.dumps(meta[pf]))
json.dump(meta, open(mp, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
