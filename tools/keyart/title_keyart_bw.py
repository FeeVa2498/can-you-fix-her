import os
HERE = os.path.dirname(os.path.abspath(__file__))
from PIL import Image, ImageFilter
import random
random.seed(7)
bg = Image.open(os.path.join(HERE, 'title_bg.png')).convert('RGBA')
# remove "DIVE OS 2.4", Continue and New Game: the pattern repeats every 240 px, so patch from one tile below
x0, y0, x1, y1 = 780, 520, 1140, 730
bg.paste(bg.crop((x0 - 480, y0, x1 - 480, y1)), (x0, y0))   # same row, two tiles to the left: same gradient
# the logo itself sits higher; leave it
def glitch(path, flip=False, frac=.5, gray=None):
    im = Image.open(path).convert('RGBA')
    if flip: im = im.transpose(Image.FLIP_LEFT_RIGHT)
    w, h = im.size; px = im.load()
    hx0, hx1 = int(w * frac), w   # one side of the face pixelating away   # the half of the face away from the logo... toward it
    hy1 = int(h * .32); B = 5
    for y in range(0, hy1, B):
        for x in range(hx0, hx1, B):
            c = px[min(w - 1, x + 2), min(h - 1, y + 2)]
            if c[3] > 20:
                for yy in range(y, min(h, y + B)):
                    for xx in range(x, min(w, x + B)):
                        if px[xx, yy][3] > 0 or c[3] > 0: px[xx, yy] = c
    for k in range(7):   # torn rows
        y = 4 + k * 7; row = im.crop((0, y, w, y + 2)); im.paste((0, 0, 0, 0), (0, y, w, y + 2)); im.paste(row, ((6 if k % 2 else -5), y))
    if gray:   # the head in black and white, the body in colour: a hard cut at the neck
        cut = int(h * gray); head = im.crop((0, 0, w, cut)); r, g, b, a = head.split()
        L = Image.merge('RGB', (r, g, b)).convert('L'); head = Image.merge('RGBA', (L, L, L, a)); im.paste(head, (0, 0))
    return im
def place(im, H, cx, bottom_pad):
    k = H / im.height; im = im.resize((int(im.width * k), H), Image.NEAREST)
    # rim: pink right, cyan left, soft shadow
    a = im.split()[3]
    sh = Image.new('RGBA', im.size, (60, 20, 110, 0)); sh.putalpha(a.point(lambda v: int(v * .35)))
    sh = sh.filter(ImageFilter.GaussianBlur(18))
    pink = Image.new('RGBA', im.size, (255, 60, 140, 0)); pink.putalpha(a.point(lambda v: int(v * .5)))
    cyan = Image.new('RGBA', im.size, (80, 220, 255, 0)); cyan.putalpha(a.point(lambda v: int(v * .45)))
    x, y = int(cx - im.width / 2), 1080 - H + bottom_pad
    bg.alpha_composite(sh, (x, y + 18)); bg.alpha_composite(pink, (x + 9, y)); bg.alpha_composite(cyan, (x - 9, y)); bg.alpha_composite(im, (x, y))
GRAY_P, GRAY_T = .335, .37
src = os.path.join(HERE, '..', '..', 'src', 'art') + '/'
place(glitch(src + 'jirai_body.png', gray=GRAY_P), 980, 330, 60)          # Prim, left, her right half glitching (toward the logo)
place(glitch(src + 'egirl_body.png', flip=True, frac=.6, gray=GRAY_T), 980, 1590, 60)   # Trix, right, mirrored to face in
# the logo stays on top: re-paste the logo region from the original so the girls don't cover it
orig = Image.open(os.path.join(HERE, 'title_bg.png')).convert('RGBA')
bg.save(os.path.join(HERE, 'title_keyart_bw_1920x1080.png'))
print(bg.size)
