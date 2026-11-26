# 2026-11-27 치복 온라인 로고 · 빙고 레이스 · 점프 레이스 · 시작 · 끝 그림 (원본 텍스쳐 템플릿/내 디자인2)
#   PYTHONUTF8=1 python scripts/img-export/logo-art.py
from PIL import Image, ImageDraw
SRC = '텍스쳐 템플릿/내 디자인2/'
def trim(n):
    im = Image.open(SRC + n).convert('RGBA'); return im.crop(im.getbbox())
def save(im, out, w):
    im = im.copy(); im.thumbnail((w, w * 4)); im.save(out, 'WEBP', quality=90, method=6); print(out, im.size)
save(trim('로고 가로.png'), 'assets/img/logo-h.webp', 1100)
save(trim('로고 세로.png'), 'assets/img/logo-v.webp', 760)
for n, o in [('빙고 레이스.png', 'race-bingo'), ('점프 레이스.png', 'race-jump'), ('게임 시작.png', 'race-start'), ('게임 끝.png', 'race-end')]:
    save(trim(n), f'assets/img/town/{o}.webp', 900)
# 앱 아이콘: 하늘 → 풀빛 바탕 + 세로 로고 (가운데 76% 안 = 둥글게 잘려도 보임)
logo = trim('로고 세로.png')
def icon(s):
    bg = Image.new('RGBA', (s, s)); d = ImageDraw.Draw(bg)
    for y in range(s):
        t = y / (s - 1); c = tuple(round(a + (b - a) * t) for a, b in zip((141, 212, 255), (196, 236, 168))); d.line([(0, y), (s, y)], fill=c + (255,))
    k = .78 * s / max(logo.size); L = logo.resize((round(logo.width * k), round(logo.height * k)), Image.LANCZOS)
    bg.alpha_composite(L, ((s - L.width) // 2, (s - L.height) // 2 + round(s * .01))); return bg
big = icon(1024)
for s in (192, 512): big.resize((s, s), Image.LANCZOS).convert('RGB').save(f'assets/img/game-{s}.png'); print('game', s)
big.resize((256, 256), Image.LANCZOS).save('windows-app/icon.ico', sizes=[(16, 16), (32, 32), (48, 48), (64, 64), (128, 128), (256, 256)]); print('ico')
