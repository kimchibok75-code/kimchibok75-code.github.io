# 전설 요리 제작 중 아이콘 (은색 뚜껑 덮은 접시). 흰 바탕 지우고 외곽선을 그림에 넣음: PYTHONUTF8=1 python scripts/img-export/cloche-art.py <원본>
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
im = Image.open(sys.argv[1]).convert('RGB'); f = im.copy(); ImageDraw.floodfill(f, (3, 3), (255, 0, 255), thresh=26)
a = np.asarray(f); bg = (a == (255, 0, 255)).all(-1); al = Image.fromarray(((~bg) * 255).astype('uint8')).filter(ImageFilter.MinFilter(5)).filter(ImageFilter.GaussianBlur(1.6))
im = im.convert('RGBA'); im.putalpha(al); im = im.crop(al.getbbox()); P, S = 14, 256; k = (S - P * 2) / max(im.size)
im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS); o = Image.new('RGBA', (S, S)); o.paste(im, ((S - im.width) // 2, (S - im.height) // 2))
R, big = 7, o.getchannel('A').resize((S * 4, S * 4), Image.LANCZOS); m = np.asarray(big) > 127; out = np.zeros(m.shape, bool); r = R * 4
for t in np.linspace(0, 2 * np.pi, 96, endpoint=False): out |= np.roll(m, (round(np.sin(t) * r), round(np.cos(t) * r)), (0, 1))
ink = Image.new('RGBA', (S, S), (27, 32, 44, 255)); ink.putalpha(Image.fromarray(((out | m) * 255).astype('uint8')).resize((S, S), Image.LANCZOS))
Image.alpha_composite(ink, o).save('assets/img/town/item-ldcook.webp', quality=92, method=6)
