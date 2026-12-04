# CRT pass over the finished key art: mild barrel curve, RGB split, scanlines, aperture mask, bloom, vignette, rounded glass
import sys, numpy as np
from PIL import Image, ImageFilter, ImageChops, ImageDraw
def crt(src, dst, s):   # s = scale (1 for 1080p, 2 for 4K)
    im = Image.open(src).convert('RGB'); W, H = im.size; a = np.asarray(im).astype(np.float32)
    # barrel distortion
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); nx = (xx / W - .5) * 2; ny = (yy / H - .5) * 2
    r2 = nx * nx + ny * ny; k = .028; f = 1 + k * r2; f /= (1 + k * 2) ** 0   # keep centre scale
    sx = ((nx * f / (1 + k)) / 2 + .5) * W; sy = ((ny * f / (1 + k)) / 2 + .5) * H
    def samp(ch, dx):
        X = np.clip(sx + dx, 0, W - 1).astype(int); Y = np.clip(sy, 0, H - 1).astype(int); return a[Y, X, ch]
    out = np.stack([samp(0, 2.5 * s), samp(1, 0), samp(2, -2.5 * s)], -1)   # chromatic split
    # scanlines + faint aperture mask
    row = (np.arange(H) // s) % 3; out *= np.where(row == 2, .80, 1.0)[:, None, None]
    col = (np.arange(W) // s) % 3; mask = np.ones((W, 3), np.float32) * .94
    for c in range(3): mask[col == c, c] = 1.0
    out *= mask[None]
    img = Image.fromarray(np.clip(out, 0, 255).astype(np.uint8))
    bloom = img.filter(ImageFilter.GaussianBlur(10 * s)); img = Image.blend(img, ImageChops.screen(img, bloom), .10)
    from PIL import ImageEnhance; img = ImageEnhance.Color(img).enhance(1.12); img = ImageEnhance.Contrast(img).enhance(1.05)
    # vignette
    v = np.clip(1 - .20 * (r2 ** 1.8), 0, 1); o = np.asarray(img).astype(np.float32) * v[..., None]
    # outside the curved glass: dark bezel; rounded corners
    edge = (np.abs(sx - W / 2) > W / 2) | (np.abs(sy - H / 2) > H / 2); o[edge] = (24, 12, 34)
    img = Image.fromarray(np.clip(o, 0, 255).astype(np.uint8))
    m = Image.new('L', (W, H), 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, W - 1, H - 1), 46 * s, fill=255)
    bez = Image.new('RGB', (W, H), (24, 12, 34)); bez.paste(img, (0, 0), m.filter(ImageFilter.GaussianBlur(3 * s)))
    # glass sheen, top-left
    g = np.zeros((H, W), np.float32); g += np.clip(1 - np.hypot(nx + .55, ny + .7) / .9, 0, 1) ** 2 * 16
    o = np.asarray(bez).astype(np.float32) + g[..., None]
    Image.fromarray(np.clip(o, 0, 255).astype(np.uint8)).save(dst)
crt('CanYouFixHer_keyart_v3_1920x1080.png', 'CanYouFixHer_keyart_v3_crt_1920x1080.png', 1)
crt('CanYouFixHer_keyart_v3_3840x2160.png', 'CanYouFixHer_keyart_v3_crt_3840x2160.png', 2)
