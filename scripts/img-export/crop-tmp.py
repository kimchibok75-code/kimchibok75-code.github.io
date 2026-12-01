# 2026-12-01 새 곡물 11종 임시 그림 (사용자 그림을 받으면 덮어씀). 이미 있는 c번호.webp는 안 건드림
import os, math
from PIL import Image, ImageDraw, ImageFilter
OUT = 'assets/img/crop'
# id: (알곡 색, 밝은 색, 줄기 수, 이삭 모양 bend(휘어짐) | up(곧음) | bush(수수), 금빛)
D = {'c41': ((220, 190, 90), (250, 230, 150), 3, 'bend', 0), 'c42': ((200, 170, 80), (235, 215, 140), 3, 'up', 0),
     'c43': ((215, 165, 70), (245, 210, 120), 3, 'up', 0), 'c44': ((60, 40, 60), (120, 90, 120), 3, 'bend', 0),
     'c45': ((150, 110, 80), (200, 170, 130), 3, 'bush', 0), 'c46': ((170, 60, 40), (220, 110, 80), 2, 'bush', 0),
     'c47': ((235, 200, 150), (250, 235, 200), 3, 'bush', 0), 'c48': ((110, 70, 40), (170, 120, 80), 3, 'bend', 0),
     'c49': ((240, 190, 30), (255, 245, 150), 3, 'bend', 1), 'c50': ((120, 140, 240), (210, 220, 255), 3, 'up', 1),
     'c51': ((250, 230, 170), (255, 255, 230), 3, 'up', 1)}
S = 4
for k, (c, hi, n, shp, gold) in D.items():
    p = f'{OUT}/{k}.webp'
    if os.path.exists(p): continue
    W, H = 182 * S, 200 * S
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); dr = ImageDraw.Draw(im)
    base = (W / 2, H * .95)
    for j in range(n):
        ang = (j - (n - 1) / 2) * .28
        tx, ty = base[0] + math.sin(ang) * 120 * S, base[1] - math.cos(ang) * 150 * S
        dr.line((base, (tx, ty)), fill=(110, 150, 60), width=7 * S)
        dr.polygon([(base[0] + (j - 1) * 10 * S, base[1] - 40 * S), (base[0] + (j - 1) * 50 * S, base[1] - 95 * S), (base[0] + (j - 1) * 16 * S, base[1] - 60 * S)], fill=(120, 170, 70))
        for i in range(7 if shp != 'bush' else 9):
            t = i / 6
            if shp == 'bend': x, y = tx + math.sin(ang + .9 * t) * 70 * S * t, ty - 10 * S + 60 * S * t * t - 20 * S * t
            elif shp == 'bush': x, y = tx + (i % 3 - 1) * 16 * S, ty - 20 * S + (i // 3) * 20 * S
            else: x, y = tx + math.sin(ang) * -14 * S * i, ty - 16 * S * i + 70 * S
            for side in (-1, 1):
                ex, ey = x + side * 10 * S, y
                dr.ellipse((ex - 11 * S, ey - 16 * S, ex + 11 * S, ey + 16 * S), fill=c)
                dr.ellipse((ex - 6 * S, ey - 12 * S, ex + 1 * S, ey - 2 * S), fill=hi)
    if gold:
        for (x, y) in [(-62, -150), (60, -110), (-40, -40)]:
            x, y = W / 2 + x * S, H * .6 + y * S; dr.polygon([(x, y - 16 * S), (x + 5 * S, y - 5 * S), (x + 16 * S, y), (x + 5 * S, y + 5 * S), (x, y + 16 * S), (x - 5 * S, y + 5 * S), (x - 16 * S, y), (x - 5 * S, y - 5 * S)], fill=(255, 250, 200))
    a = im.split()[3]; ol = a.filter(ImageFilter.MaxFilter(19)).point(lambda v: 255 if v > 40 else 0)
    bg = Image.new('RGBA', (W, H), (25, 20, 18, 0)); bg.putalpha(ol); bg = Image.alpha_composite(bg, im)
    bb = bg.getbbox(); bg = bg.crop(bb); bg.thumbnail((182, 200), Image.LANCZOS)
    out = Image.new('RGBA', (182, 200), (0, 0, 0, 0)); out.alpha_composite(bg, ((182 - bg.width) // 2, 200 - bg.height)); out.save(p, 'WEBP', quality=90); print('만듦', p)
