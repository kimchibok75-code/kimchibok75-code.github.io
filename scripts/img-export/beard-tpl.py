# 2026-11-26 사용자: 수염 텍스쳐 틀 — 직접 그려서 얹기
# 틀은 다른 캐릭터 틀과 같음: 384×384 · 게임 1칸(32) = 128px (게임 단위 1 = 4px) · 기준점 = 발 (192, 336)
#   python scripts/img-export/beard-tpl.py make   → 텍스쳐 템플릿/char/beard_guide.png (안내) + beard_<이름>.png (지금 게임 자리 그대로 놓은 수염)
#   python scripts/img-export/beard-tpl.py build  → beard_<이름>.png 를 잘라 assets/img/town/ac-bN.webp + game.html ACC_B 줄에 넣을 숫자를 찍음
import sys, re
import numpy as np
from PIL import Image, ImageDraw, ImageFont
DIR = '텍스쳐 템플릿/char/'; OUT = 'assets/img/town/'
NAMES = {'b1': '덥수룩', 'b2': '염소', 'b3': '산신령', 'b4': '땋은바이킹', 'b5': '마법사', 'b6': '신사콧수염', 'b7': '말린콧수염'}
K = 4; OX, OY = 192, 336; HY = -45   # 머리 꼭대기 (게임 단위)
px = lambda x, y: (OX + x * K, OY + y * K)
def acc_b():
    t = open('game.html', encoding='utf-8').read(); m = re.search(r'const ACC_B = (\{[^;]*\});', t)
    return {k: [float(v) for v in vs.split(',')] for k, vs in re.findall(r"(b\d): \[([^\]]*)\]", m.group(1))}
def font(n): return ImageFont.truetype('C:/Windows/Fonts/malgunbd.ttf', n)
def make():
    g = Image.new('RGBA', (384, 384), (244, 247, 250, 255)); d = ImageDraw.Draw(g)
    for i in range(0, 385, 32): d.line([(i, 0), (i, 384)], fill=(220, 228, 236)); d.line([(0, i), (384, i)], fill=(220, 228, 236))
    d.line([(OX, 0), (OX, 384)], fill=(230, 120, 120), width=1); d.line([(0, OY), (384, OY)], fill=(230, 120, 120), width=1)
    # 몸 · 얼굴 (게임과 같은 크기)
    d.rounded_rectangle([*px(-9, -20), *px(9, -6)], 5 * K, fill=(214, 160, 170, 255))
    d.rounded_rectangle([*px(-14, HY), *px(14, HY + 26)], 9 * K, fill=(245, 222, 196, 255), outline=(150, 150, 160), width=2)
    for ex in (-6, 6): x, y = px(ex, HY + 16); d.ellipse([x - 2.4 * K, y - 3.2 * K, x + 2.4 * K, y + 3.2 * K], fill=(30, 32, 44))
    # 입 · 콧수염 줄 · 턱
    y = px(0, HY + 22.5)[1]; d.line([(px(-4, 0)[0], y), (px(4, 0)[0], y)], fill=(200, 60, 60), width=3); d.text((px(5, 0)[0], y - 9), '입 (hy+22.5)', fill=(200, 60, 60), font=font(12))
    y = px(0, HY + 20)[1]; d.line([(px(-12, 0)[0], y), (px(12, 0)[0], y)], fill=(90, 120, 200), width=1); d.text((8, y - 9), '콧수염 윗줄', fill=(90, 120, 200), font=font(12))
    y = px(0, HY + 26)[1]; d.line([(px(-16, 0)[0], y), (px(16, 0)[0], y)], fill=(130, 130, 140), width=1); d.text((8, y - 9), '턱', fill=(110, 110, 120), font=font(12))
    x, y = px(0, 0); d.ellipse([x - 7, y - 7, x + 7, y + 7], fill=(230, 50, 50)); d.text((x + 10, y - 9), '발 (기준점)', fill=(220, 50, 50), font=font(14))
    d.text((10, 8), '수염 템플릿', fill=(30, 40, 60), font=font(18))
    d.text((10, 34), '384×384 · 게임 1칸(32) = 128px · 빨간 점(발)은 옮기지 않기', fill=(60, 70, 90), font=font(12))
    d.text((10, 52), '흰색 · 회색으로 그리면 게임이 수염 색(헤어 색)을 입혀요', fill=(60, 70, 90), font=font(12))
    d.text((10, 70), 'beard_이름.png 위에 그리고, 이 안내 그림은 저장할 때 숨기기', fill=(60, 70, 90), font=font(12))
    g.save(DIR + 'beard_guide.png'); print('beard_guide.png')
    B = acc_b()
    for k, n in NAMES.items():
        w, r, top = B[k]; h = w * r; im = Image.open(OUT + f'ac-{k}.webp').convert('RGBA').resize((round(w * K), round(h * K)), Image.LANCZOS)
        c = Image.new('RGBA', (384, 384), (0, 0, 0, 0)); c.alpha_composite(im, tuple(round(v) for v in px(-w / 2, HY + top))); c.save(DIR + f'beard_{n}.png'); print(f'beard_{n}.png  ({k})')
def build():
    rows = {}
    for k, n in NAMES.items():
        try: a = np.array(Image.open(DIR + f'beard_{n}.png').convert('RGBA'))
        except FileNotFoundError: continue
        ys, xs = np.where(a[..., 3] > 20)
        if not len(xs): continue
        x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
        im = Image.fromarray(a[y0:y1, x0:x1]); s = 256 / max(im.size); im.resize((max(1, round(im.size[0] * s)), max(1, round(im.size[1] * s))), Image.LANCZOS).save(OUT + f'ac-{k}.webp', lossless=True)
        w = (x1 - x0) / K; cx = ((x0 + x1) / 2 - OX) / K; rows[k] = [round(w, 2), round((y1 - y0) / (x1 - x0), 3), round((y0 - OY) / K - HY, 2)]
        print(f'{k} {n}: 너비 {w:.2f} · 세로/가로 {rows[k][1]} · 위 끝 hy+{rows[k][2]}' + (f'  (가운데에서 {cx:+.2f} 벗어남 — 게임은 가운데에 그림)' if abs(cx) > .5 else ''))
    print('ACC_B 줄:', '{ ' + ', '.join(f'{k}: [{v[0]}, {v[1]}, {v[2]}]' for k, v in rows.items()) + ' }')
(make if (sys.argv[1:] or ['make'])[0] == 'make' else build)()
