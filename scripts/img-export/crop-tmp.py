# 2026-12-01 새 과일 11종 임시 그림 (사용자 그림을 받으면 crop-art.py로 덮어씀). 이미 있는 c번호.webp는 안 건드림
import os
from PIL import Image, ImageDraw, ImageFilter
OUT = 'assets/img/crop'
# id: (몸 색, 밝은 색, 모양 ellipse | pear | grape | cherry | spiky, 잎 있음, 금빛)
D = {
 'c41': ((214, 40, 50), (255, 120, 110), 'ellipse', 1, 0), 'c42': ((222, 200, 90), (250, 235, 150), 'pear', 1, 0),
 'c43': ((110, 50, 150), (170, 110, 210), 'grape', 1, 0), 'c44': ((190, 20, 40), (255, 90, 100), 'cherry', 1, 0),
 'c45': ((150, 120, 60), (230, 210, 80), 'ellipse', 0, 0), 'c46': ((240, 140, 40), (255, 210, 90), 'ellipse', 1, 0),
 'c47': ((170, 30, 50), (230, 90, 100), 'ellipse', 0, 0), 'c48': ((150, 160, 50), (200, 210, 90), 'spiky', 0, 0),
 'c49': ((230, 180, 30), (255, 240, 140), 'ellipse', 1, 1), 'c50': ((60, 70, 170), (150, 170, 255), 'grape', 1, 1),
 'c51': ((240, 110, 60), (255, 200, 120), 'ellipse', 1, 1)}
S = 4
def blob(dr, box, col, hi):
    dr.ellipse(box, fill=col)
    x0, y0, x1, y1 = box; w, h = x1 - x0, y1 - y0
    dr.ellipse((x0 + w * .18, y0 + h * .14, x0 + w * .45, y0 + h * .4), fill=hi)
for k, (c, hi, shp, leaf, gold) in D.items():
    p = f'{OUT}/{k}.webp'
    if os.path.exists(p): continue
    W, H = 182 * S, 200 * S
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); dr = ImageDraw.Draw(im)
    cx, cy = W / 2, H * .56
    if shp == 'grape':
        for r, (dx, dy) in enumerate([(-40, -50), (0, -50), (40, -50), (-20, -15), (20, -15), (-40, 20), (0, 20), (40, 20), (-20, 55), (20, 55), (0, 88)]):
            rr = 30 * S; x, y = cx + dx * S, cy + dy * S - 10 * S; blob(dr, (x - rr, y - rr, x + rr, y + rr), c, hi)
    elif shp == 'cherry':
        for dx in (-34, 34):
            rr = 40 * S; x, y = cx + dx * S, cy + 30 * S; blob(dr, (x - rr, y - rr, x + rr, y + rr), c, hi)
            dr.line((x, y - rr, cx, cy - 80 * S), fill=(70, 110, 40), width=7 * S)
    elif shp == 'pear':
        blob(dr, (cx - 70 * S, cy - 20 * S, cx + 70 * S, cy + 80 * S), c, hi); dr.ellipse((cx - 42 * S, cy - 75 * S, cx + 42 * S, cy + 20 * S), fill=c)
    elif shp == 'spiky':
        for a in range(0, 360, 20):
            import math; t = math.radians(a); x, y = cx + math.cos(t) * 82 * S, cy + math.sin(t) * 74 * S
            dr.polygon([(x, y), (cx + math.cos(t - .15) * 66 * S, cy + math.sin(t - .15) * 60 * S), (cx + math.cos(t + .15) * 66 * S, cy + math.sin(t + .15) * 60 * S)], fill=c)
        blob(dr, (cx - 70 * S, cy - 64 * S, cx + 70 * S, cy + 64 * S), c, hi)
    else:
        blob(dr, (cx - 72 * S, cy - 66 * S, cx + 72 * S, cy + 70 * S), c, hi)
    if shp != 'cherry': dr.line((cx, cy - 66 * S, cx + 6 * S, cy - 100 * S), fill=(90, 60, 30), width=8 * S)
    if leaf: dr.ellipse((cx + 6 * S, cy - 108 * S, cx + 56 * S, cy - 82 * S), fill=(80, 160, 60))
    if gold:
        for (x, y) in [(-60, -60), (64, -20), (-30, 70)]:
            x, y = cx + x * S, cy + y * S; dr.polygon([(x, y - 16 * S), (x + 5 * S, y - 5 * S), (x + 16 * S, y), (x + 5 * S, y + 5 * S), (x, y + 16 * S), (x - 5 * S, y + 5 * S), (x - 16 * S, y), (x - 5 * S, y - 5 * S)], fill=(255, 250, 200))
    a = im.split()[3]; ol = a.filter(ImageFilter.MaxFilter(9 * 2 + 1)).point(lambda v: 255 if v > 40 else 0)
    base = Image.new('RGBA', (W, H), (25, 20, 18, 0)); base.putalpha(ol); base = Image.alpha_composite(base, im)
    base = base.resize((182, 200), Image.LANCZOS); base.save(p, 'WEBP', quality=90); print('만듦', p)
