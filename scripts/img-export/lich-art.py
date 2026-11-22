# 2026-11-22 리치왕(화면 이름: 서리 해골 군주) 레이드 그림 → assets/img/town/*.webp + meta.json ('lich', 'lichsk', 'lc', 'lich-bg')
#   1) 리치왕 조각 5장 (843×867 판 하나에 위치까지 맞춰 그림: 망토 · 왼팔 · 몸통 · 오른팔(지팡이) · 얼굴) → lk-<조각>.webp (절반 크기) + 판 좌표
#   2) 배경 (1536×1024 → 가운데 4:3만 잘라 레이드 맵 비율에 맞춤) → lich-bg.webp
#   3) 해골 병사 · 궁수 · 거인 (한 판, 배경 투명) → lk-sk1/2/3.webp (셋 다 같은 배율이라 크기 차이 그대로)
#   4) 스킨 한 판(스킨_리치왕.png, 3×2) → 텍스쳐 템플릿 char·weapon/*_guide_리치왕.png → lc-<부위>.webp + meta 'lc' (다른 스킨 세트와 같은 방식)
#   3-2) 해골 병사 모션 (공격 · 쓰러짐) → lk-sk<번호>-atk/dead.webp
#   5) 세트 이펙트 그림(캐릭터 뒤 문양): 이펙트_서리 해골 군주.png → fx-lich.webp
# 실행: 프로젝트 폴더에서 PYTHONUTF8=1 python scripts/img-export/lich-art.py
import os, json, math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

_src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'town-art.py'), encoding='utf-8').read()
exec(_src[:_src.index('# 1) 가게 건물')])                                   # 도우미 (bbox, save, clean, keep_rgba …) 그대로 씀
_a = _src.index('def tpl_set'); exec(_src[_a:_src.index("META['og'] =", _a)])   # 템플릿 세트 → 게임 그림

# 1) 리치왕 조각
LK = {}; floor = 0
for src, n in [('리치왕_망토', 'cape'), ('리치왕_왼팔', 'larm'), ('리치왕_몸통', 'body'), ('리치왕_오른팔', 'rarm'), ('리치왕_얼굴', 'head')]:
    a = keep_rgba(src); b = bbox(a[:, :, 3], pad=1); t = a[b[1]:b[3], b[0]:b[2]]
    save('lk-' + n, t.copy(), width=round(t.shape[1] * .5))
    LK[n] = [int(b[0]), int(b[1]), int(t.shape[1]), int(t.shape[0])]; floor = max(floor, int(b[3]))
META['lich'] = {'parts': LK, 'floor': floor, 'board': [843, 867]}

# 2) 배경: 가운데 4:3
bg = Image.open(os.path.join(SRC, '배경 리치왕.png')).convert('RGB'); W, H = bg.size; cw = round(H * 4 / 3); x0 = (W - cw) // 2
bg = bg.crop((x0, 0, x0 + cw, H)); bg.resize((1344, 1008), Image.LANCZOS).save(os.path.join(OUT, 'lich-bg.webp'), 'WEBP', quality=86, method=6)
META['lich-bg'] = [1344, 1008, x0 / W, cw / W]   # 잘라 낸 왼쪽 끝 · 너비 (원본 비율) → 화로 자리 계산용

# 3) 해골 병사 셋 (왼쪽부터 병사 · 궁수 · 거인)
a = keep_rgba('해골 병사, 해골 궁수, 해골 거인'); al = a[:, :, 3] > 40
cols = al.any(0); runs = []; x = 0
while x < len(cols):
    if cols[x]:
        s = x
        while x < len(cols) and cols[x]: x += 1
        runs.append([s, x])
    x += 1
runs = [r for r in runs if r[1] - r[0] > 40]
while len(runs) > 3:
    g = [runs[i + 1][0] - runs[i][1] for i in range(len(runs) - 1)]; i = int(np.argmin(g)); runs[i:i + 2] = [[runs[i][0], runs[i + 1][1]]]
SK = {}; SC = .42   # 셋 다 같은 배율 (거인이 크게)
for i, (s, e) in enumerate(runs):
    t = clean(a[:, s:e].copy(), rel=.02); im = Image.fromarray(t, 'RGBA'); im = im.resize((round(im.width * SC), round(im.height * SC)), Image.LANCZOS)
    im.save(os.path.join(OUT, f'lk-sk{i + 1}.webp'), 'WEBP', quality=90, method=6); SK[f'sk{i + 1}'] = [im.width, im.height]; print('skel', i + 1, im.size)
META['lichsk'] = SK

# 3-2) 2026-11-22 해골 병사 모션 (한 판: 위 줄 = 공격, 아래 줄 = 쓰러짐, 왼쪽부터 병사 · 궁수 · 거인) → lk-sk<번호>-atk/dead.webp + meta 'lichskm'
#   모션 판은 기본 그림보다 작게 그려져 있어서(해골 얼굴 크기 비교) MR배로 키워 기본 그림과 같은 화면 크기가 되게 저장
#   발 자리 [fx, fy] = 그림 안 픽셀 (공격은 바닥 몇 줄의 가운데, 쓰러짐은 무게 중심 x)
import sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from edge_clean import _label, clean as eclean
def bb(al, t=8):
    ys = np.where((al > t).any(1))[0]; xs = np.where((al > t).any(0))[0]
    return xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
mo = keep_rgba('해골 병사, 해골 궁수, 해골 거인 모션'); mal = mo[:, :, 3] > 40
lab, ln = _label(mal[::4, ::4]); comps = []
for i in range(1, ln + 1):
    ys, xs = np.where(lab == i)
    if len(ys) > 30: comps.append((i, xs.min() * 4, ys.min() * 4))
MR = {1: .68, 2: .62, 3: .6}; SKM = {}
for row, nm in [(0, 'atk'), (1, 'dead')]:
    cs = sorted([c for c in comps if (c[2] > 560) == bool(row)], key=lambda c: c[1])
    for k, (i, _, _) in enumerate(cs[:3], 1):
        m = np.kron(lab == i, np.ones((4, 4), bool))[:mal.shape[0], :mal.shape[1]]
        m = np.asarray(Image.fromarray(m.astype(np.uint8) * 255).filter(ImageFilter.MaxFilter(9))) > 0
        t = mo.copy(); t[~m] = 0; t = eclean(t, t[:, :, 3] > 40, keep_holes=True, smooth=1.4, band=3)
        x0, y0, x1, y1 = bb(t[:, :, 3]); t = t[y0:y1, x0:x1]
        sc = SC / MR[k]; im = Image.fromarray(t, 'RGBA'); im = im.resize((round(im.width * sc), round(im.height * sc)), Image.LANCZOS)
        al = np.asarray(im)[:, :, 3] > 60; H = al.shape[0]
        if nm == 'atk': rows = al[int(H * .93):]; fx = float(np.where(rows.any(0))[0].mean())
        else: fx = float(np.where(al)[1].mean())
        im.save(os.path.join(OUT, f'lk-sk{k}-{nm}.webp'), 'WEBP', quality=90, method=6)
        SKM.setdefault(f'sk{k}', {})[nm] = [im.width, im.height, round(fx, 1), H]; print('motion', k, nm, im.size, round(fx))
META['lichskm'] = SKM

# 4) 스킨 판 → 템플릿 (bingo-skin.py와 같은 방식: 사이버 전사 템플릿 그림이 차지한 자리에 맞춰 넣음)
TPL = TPLD = '텍스쳐 템플릿'; REF = '사이버전사'; TAG = '리치왕'; CUT = 200
sheet = np.asarray(Image.open(os.path.join(SRC, '스킨_리치왕.png')).convert('RGBA')).copy()
import sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from edge_clean import clean as eclean
# 2026-11-22 판 바탕이 옅은 안개(알파 ~60)라 예전엔 150으로 자르고 0/255로 만들어 가장자리가 들쭉날쭉·안개 색이 묻었음 (사용자: 지저분함)
#   → 진한 부분(알파 > 200)만 모양으로 잡고 edge_clean으로 부스러기·안개 색을 지우고 가장자리를 부드럽게
hatbox = (20, 0, 515, 470)   # 2026-11-22 오른쪽 끝(530~)은 옆 그림(옷)이라 515에서 자름 (예전 560: 투구 옆에 조각이 묻어 가운데가 틀어졌음)
PARTS = [('hat', hatbox, 'char/hat_guide', 'bottom', 1.4), ('suit', (520, 30, 1015, 480), 'char/suit-front_guide', 'center', 1.0),
         ('eyes', (1010, 150, 1530, 400), 'char/eyes_guide', 'center', 1.3), ('sword', (90, 440, 470, 1020), 'weapon/sword_guide', 'center', 1.0),
         ('bow', (500, 470, 1010, 1000), 'weapon/bow_guide', 'center', 1.0), ('staff', (1080, 430, 1460, 1020), 'weapon/staff_guide', 'center', 1.0)]
def bb(al, t=8):
    ys = np.where((al > t).any(1))[0]; xs = np.where((al > t).any(0))[0]
    return xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
for n, (x0, y0, x1, y1), dst, how, grow in PARTS:
    p = sheet[y0:y1, x0:x1].copy()
    if n == 'hat': p[445 - y0:, 200 - x0:340 - x0] = 0                 # 모자 아래 가운데로 올라온 검 끝은 지움
    if n == 'sword': p[:max(0, 470 - y0), :] = 0                       # 검 칸 위쪽의 모자 조각은 지움
    m = p[:, :, 3] > CUT
    p = eclean(p, m, keep_holes=True, smooth=1.2 if n == 'eyes' else 1.6, band=2 if n == 'eyes' else 3)
    bx = bb(p[:, :, 3]); p = p[bx[1]:bx[3], bx[0]:bx[2]]
    im = Image.fromarray(p, 'RGBA')
    if n == 'bow': im = im.rotate(43, expand=True, resample=Image.BICUBIC).transpose(Image.FLIP_LEFT_RIGHT); im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 127 else 0).getbbox())   # 대각선 활 → 세움 (활대가 오른쪽) + 빈 모서리 자르기
    ref = Image.open(os.path.join(TPLD, f'{dst}_{REF}.png')).convert('RGBA'); W, H = ref.size
    rx0, ry0, rx1, ry1 = bb(np.asarray(ref)[:, :, 3], 140); rw, rh = (rx1 - rx0) * grow, (ry1 - ry0) * grow
    sc = min(rw / im.width, rh / im.height); im = im.resize((max(1, round(im.width * sc)), max(1, round(im.height * sc))), Image.LANCZOS)
    q = np.asarray(im).copy(); q[q[:, :, 3] < 8] = 0; im = Image.fromarray(q, 'RGBA')
    cx = (rx0 + rx1) / 2; px = round(cx - im.width / 2)
    py = round(ry1 - im.height) if how == 'bottom' else round((ry0 + ry1) / 2 - im.height / 2)
    out = Image.new('RGBA', (W, H), (0, 0, 0, 0)); out.alpha_composite(im, (px, py)); out.save(os.path.join(TPLD, f'{dst}_{TAG}.png'))
    print('skin', n, im.size, (px, py))
META['lc'] = tpl_set(TAG, 'lc')

# 5) 세트 이펙트: 사용자 그림 '이펙트_서리 해골 군주.png' (검은 바탕 흰 그림, 다른 세트 이펙트와 같은 틀) → 밝기를 투명도로 → fx-lich.webp
g = np.asarray(Image.open(os.path.join(SRC, '이펙트_서리 해골 군주.png')).convert('L')).astype(np.float32)
al = np.clip((g - 30) * 255 / 200, 0, 255).astype(np.uint8)
save('fx-lich', np.dstack([np.full_like(al, 255)] * 3 + [al]), width=512)

mp = os.path.join(OUT, 'meta.json'); M = json.load(open(mp, encoding='utf-8'))
for k in ['lich', 'lich-bg', 'lichsk', 'lichskm', 'lc', 'fx-lich'] + [k for k in META if k.startswith(('lk-', 'lc-'))]: M[k] = META[k]
json.dump(M, open(mp, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print({k: META[k] for k in ('lich', 'lichsk', 'lc')})
