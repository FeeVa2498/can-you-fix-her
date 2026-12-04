import os
HERE = os.path.dirname(os.path.abspath(__file__))
# run title_keyart_bw.py first (it writes title_keyart_bw_1920x1080.png), then this; lay ui_overlay.png on top
# pixel decorations: what each girl really wants (above her head, black and white, distorted)
# and what she was given (around her body, in colour)
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import random
random.seed(11)
base = Image.open(os.path.join(HERE, 'title_keyart_bw_1920x1080.png')).convert('RGBA')
OUT = (27, 16, 48, 255)
def sprite(rows, pal, outline=OUT):
    h, w = len(rows), max(len(r) for r in rows)
    im = Image.new('RGBA', (w + 2, h + 2), (0, 0, 0, 0)); px = im.load()
    for y, r in enumerate(rows):
        for x, ch in enumerate(r):
            if ch in pal: px[x + 1, y + 1] = pal[ch]
    if outline:
        o = im.copy(); op = o.load()
        for y in range(h + 2):
            for x in range(w + 2):
                if px[x, y][3] == 0 and any(0 <= x + dx < w + 2 and 0 <= y + dy < h + 2 and px[x + dx, y + dy][3] > 0 for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))): op[x, y] = outline
        im = o
    return im
def distort(im, k):   # torn rows and a broken scanline or two: the wish being erased
    w, h = im.size; out = Image.new('RGBA', (w + 8, h), (0, 0, 0, 0))
    for y in range(h):
        dx = 4 + (random.choice([-3, -2, 0, 0, 0, 2, 3]) if random.random() < k else 0)
        if random.random() < k * .25: continue
        out.paste(im.crop((0, y, w, y + 1)), (dx, y))
    return out
def put(im, x, y, s, rot=0, alpha=1):
    im = im.resize((im.width * s, im.height * s), Image.NEAREST)
    if rot: im = im.rotate(rot, Image.NEAREST, expand=True)
    if alpha < 1: im.putalpha(im.split()[3].point(lambda v: int(v * alpha)))
    sh = Image.new('RGBA', im.size, (60, 20, 110, 0)); sh.putalpha(im.split()[3].point(lambda v: int(v * .3))); sh = sh.filter(ImageFilter.GaussianBlur(6))
    base.alpha_composite(sh, (x + 6, y + 8)); base.alpha_composite(im, (x, y))
W, G, D = (245, 245, 245, 255), (150, 150, 150, 255), (40, 40, 40, 255)
BW = {'#': D, 'w': W, 'g': G}
# --- Prim: music (true self), black and white, distorted
note8 = ['...#', '...##', '...#.#', '...#..#', '...#..#', '...#.#', '...#', '.###', '####', '####', '.##']
beam = ['..#######', '..#######', '..#.....#', '..#.....#', '..#.....#', '.##....##', '###...###', '###...###', '.#.....#']
quarter = ['...#', '...#', '...#', '...#', '...#', '...#', '.###', '####', '####', '.##']
sharp = ['.#..#.', '.#..#.', '######', '.#..#.', '.#..#.', '######', '.#..#.', '.#..#.']
NB = {'#': D, 'g': G}
for spr, x, y, s, r in [(beam, 470, 105, 8, -8), (note8, 190, 95, 8, 10), (sharp, 560, 280, 7, 6), (quarter, 135, 300, 7, -12), (note8, 430, 20, 6, -6)]:
    put(distort(sprite(spr, NB, W), .22), x, y, s, r)
# --- Prim: art (the role she was given), colour
PAL = {'p': (255, 214, 170, 255), 'r': (255, 80, 120, 255), 'b': (90, 140, 255, 255), 'y': (255, 210, 60, 255), 'g': (90, 200, 120, 255), 'h': (140, 90, 60, 255), 's': (200, 200, 210, 255), 'k': (255, 95, 168, 255), '.': None}
PAL = {k: v for k, v in PAL.items() if v}
palette = ['...########...', '.############.', '##rr##bb##yy##', '##rr##bb##yy##', '##############', '#gg###..######', '#gg##....#####', '#####.....####', '.##kk###......', '..######......']
brush = ['............kk', '...........kkk', '..........kkk', '.........sss', '........ss', '.......hh', '......hh', '.....hh', '....hh', '...hh', '..hh', '.hh', 'hh']
pencil = ['.kk.', 'kkkk', 'yyyy', 'yyyy', 'yyyy', 'yyyy', 'yyyy', 'yyyy', 'pppp', '.pp.', '.h..']
for spr, x, y, s, r in [(palette, 540, 740, 9, -10), (brush, 120, 830, 8, 0), (pencil, 590, 540, 7, -25)]:
    put(sprite(spr, {**PAL, '#': PAL['p']}), x, y, s, r)
# --- Trix: chess (true self), black and white, distorted
pawn = ['..##..', '.####.', '..##..', '.####.', '######']
rook = ['#.#.#.#', '#######', '.#####.', '.##g##.', '.#####.', '.#####.', '#######', '#######']
king = ['....#....', '...###...', '....#....', '..#####..', '.#######.', '.##g####.', '..#####..', '...###...', '..#####..', '.#######.', '#########']
knight = ['...##....', '..####...', '.####g#..', '######.#.', '###.###..', '....###..', '...####..', '..######.', '.########']
queen = ['#..#..#', '.#.#.#.', '.#####.', '..###..', '..#g#..', '.#####.', '#######']
for spr, x, y, s, r in [(king, 1340, 140, 9, -6), (knight, 1755, 95, 9, 8), (rook, 1800, 330, 8, -10), (pawn, 1380, 420, 8, 12), (queen, 1700, 20, 7, 0)]:
    put(distort(sprite(spr, {'#': D, 'g': G}, W), .22), x, y, s, r)
# --- Trix: streaming (the role she was given), colour
PAD = {'#': (122, 92, 255, 255), 'w': (255, 255, 255, 255), 'r': (255, 80, 140, 255), 'c': (80, 220, 255, 255)}
pad = ['..########..', '.##########.', '##w###r##c##', '#www#r#c####', '##w###r##c##', '############', '####....####', '.##......##.']
put(sprite(pad, PAD), 1290, 840, 9, -8)
def pill(text, col, x, y, rot=0, icon=None):
    f = ImageFont.load_default(); tw = int(ImageDraw.Draw(Image.new('L', (1, 1))).textlength(text, font=f))
    im = Image.new('RGBA', (tw + (16 if icon else 8), 14), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle((0, 0, im.width - 1, 13), 6, fill=col, outline=OUT); d.text((im.width - tw - 4, 1), text, fill=(255, 255, 255, 255), font=f)
    if icon == 'eye': d.ellipse((3, 4, 10, 9), fill=(255, 255, 255, 255)); d.point((6, 6), fill=OUT); d.point((7, 6), fill=OUT)
    if icon == 'heart': d.polygon([(3, 5), (5, 3), (7, 5), (9, 3), (11, 5), (7, 10)], fill=(255, 255, 255, 255))
    put(im, x, y, 4, rot)
pill('LIVE', (235, 40, 70, 255), 1270, 600, 6)
pill('12.4K', (122, 92, 255, 255), 1640, 850, -4, 'eye')
pill('3.2K', (255, 95, 168, 255), 1280, 720, 5, 'heart')
pill('+1 sub', (80, 200, 220, 255), 1720, 940, 3)
base.save(os.path.join(HERE, 'title_keyart_deco_1920x1080.png'))
