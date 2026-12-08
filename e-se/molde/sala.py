"""Sala de estar fixa da série "E SE...?": fundo, luz e sprites em pixel art (tudo desenhado por código).

Vem do molde_tirinha_v1.py (teste #01). Resolução lógica do quadro: 125 x 108 px.
Cada pose de sprite é uma função (fr) -> imagem RGBA; o roteiro JSON escolhe a pose pelo nome
(ver POSES no fim do arquivo). Para criar poses novas, acrescente a função e registre em POSES.
"""
import math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

LW, LH = 125, 108

SK = (240, 196, 156); SKD = (212, 158, 120)
HAIR = (58, 40, 36)
SHIRT = (64, 138, 168); SHIRTD = (44, 100, 130)
PANTS = (54, 62, 104); PANTSL = (72, 84, 128)
SHOE = (238, 238, 242)
CAT = (232, 142, 56); CATD = (176, 92, 36); CATL = (250, 224, 178); PINK = (240, 140, 150)
SOFA = (176, 74, 52); SOFAL = (210, 110, 78); SOFAD = (124, 46, 40)
WOOD = (150, 92, 56); WOODL = (194, 130, 82); WOODD = (92, 54, 36)
WHITE = (255, 255, 255); BLACK = (24, 18, 22)
COFFEE = (98, 54, 30)


def A(c):
    return tuple(int(max(0, min(255, v))) for v in c) + (255,)


def SP(w, h):
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    return im, ImageDraw.Draw(im)


def R(d, x0, y0, x1, y1, c):
    d.rectangle([x0, y0, x1, y1], fill=A(c))


def P(d, x, y, c):
    d.point((x, y), fill=A(c))


def LN(d, pts, c, w=1):
    d.line(pts, fill=A(c), width=w)


# ------------------------------------------------------------------ objetos
def sofa_sprite():
    im, d = SP(48, 40)
    R(d, 4, 31, 46, 35, SOFAD)
    R(d, 38, 5, 46, 34, SOFA); R(d, 38, 5, 39, 34, SOFAL); R(d, 39, 4, 45, 4, SOFA)
    R(d, 44, 6, 46, 34, (150, 58, 46))
    R(d, 8, 22, 38, 31, SOFAL); R(d, 8, 22, 38, 23, (226, 130, 96)); R(d, 8, 30, 38, 31, SOFA)
    R(d, 23, 23, 23, 30, SOFA)
    R(d, 2, 14, 10, 34, SOFA); R(d, 3, 13, 9, 13, SOFA); R(d, 2, 14, 3, 34, SOFAL); R(d, 3, 14, 9, 15, SOFAL)
    R(d, 2, 34, 46, 35, SOFAD)
    R(d, 12, 17, 17, 24, (232, 184, 64)); R(d, 12, 17, 17, 18, (248, 214, 110)); R(d, 17, 18, 17, 24, (190, 140, 40))
    R(d, 5, 36, 7, 39, WOODD); R(d, 41, 36, 43, 39, WOODD)
    return im


def tv_sprite(fr):
    im, d = SP(32, 26)
    R(d, 0, 0, 31, 22, (48, 44, 58)); R(d, 0, 0, 31, 1, (86, 80, 100)); R(d, 0, 22, 31, 22, (30, 26, 38))
    R(d, 6, 23, 10, 25, WOODD); R(d, 21, 23, 25, 25, WOODD)
    sx0, sy0, sx1, sy1 = 3, 3, 28, 18
    for y in range(sy0, sy1 + 1):
        f = (y - sy0) / (sy1 - sy0)
        R(d, sx0, y, sx1, y, (int(120 + 70 * f), int(184 + 40 * f), int(236 + 10 * f)))
    R(d, sx0, 14, sx1, sy1, (92, 164, 84))
    for x in range(sx0, sx1 + 1):
        hh = int(2 + 1.6 * math.sin(x * 0.6))
        R(d, x, 13 - hh, x, 14, (92, 164, 84))
    sun = sx0 + 2 + (fr * 0.5) % 22
    d.ellipse([sun - 2, 5, sun + 2, 9], fill=A((255, 236, 120)))
    cl = sx0 + 24 - (fr * 0.3) % 26
    R(d, int(cl), 6, int(cl) + 5, 7, WHITE); R(d, int(cl) + 1, 5, int(cl) + 3, 5, WHITE)
    ball = sx0 + 3 + abs(((fr * 0.9) % 40) - 20) * 1.0
    d.ellipse([ball - 1, 12 - (fr % 6 if fr % 12 < 6 else 6 - fr % 6) // 2, ball + 1, 14], fill=A((230, 70, 60)))
    for y in range(sy0, sy1 + 1, 2):
        d.line([sx0, y, sx1, y], fill=(0, 0, 0, 28))
    d.line([sx0 + 2, sy0 + 1, sx0 + 8, sy0 + 1], fill=(255, 255, 255, 90))
    R(d, 29, 5, 30, 6, (150, 146, 160)); R(d, 29, 9, 30, 10, (150, 146, 160))
    return im


def table_sprite():
    im, d = SP(38, 14)
    R(d, 0, 0, 37, 3, WOOD); R(d, 0, 0, 37, 0, WOODL); R(d, 0, 3, 37, 3, WOODD)
    R(d, 2, 4, 4, 13, WOODD); R(d, 33, 4, 35, 13, WOODD)
    R(d, 5, 9, 32, 10, WOOD); R(d, 5, 9, 32, 9, WOODL)
    return im


def table_cracked():
    im = table_sprite(); d = ImageDraw.Draw(im)
    LN(d, [(17, 0), (19, 2), (18, 3)], BLACK); LN(d, [(19, 2), (22, 1)], BLACK)
    return im


def cup_sprite(fill=1.0):
    im, d = SP(11, 11)
    R(d, 1, 2, 7, 9, (214, 206, 192)); R(d, 7, 2, 7, 9, (176, 166, 152)); R(d, 1, 9, 7, 9, (160, 150, 138))
    R(d, 1, 1, 7, 1, (226, 218, 204))
    if fill > 0.5:
        R(d, 2, 2, 6, 3, COFFEE); P(d, 3, 2, (150, 100, 66))
    else:
        R(d, 2, 2, 6, 2, (120, 70, 44))
    R(d, 8, 4, 9, 4, (214, 206, 192)); R(d, 9, 5, 9, 6, (214, 206, 192)); R(d, 8, 7, 9, 7, (214, 206, 192))
    return im


# ------------------------------------------------------------------ rapaz
def boy_sit(blink=False):
    im, d = SP(40, 52)
    R(d, 7, 47, 14, 49, SHOE); R(d, 7, 49, 14, 49, (190, 190, 204)); R(d, 7, 47, 8, 48, WHITE)
    R(d, 10, 31, 14, 46, PANTS); R(d, 10, 31, 10, 46, PANTSL)
    R(d, 12, 29, 26, 33, PANTS); R(d, 12, 29, 26, 29, PANTSL)
    R(d, 19, 15, 28, 30, SHIRT); R(d, 27, 15, 28, 30, SHIRTD); R(d, 19, 15, 28, 16, (88, 164, 194))
    R(d, 22, 18, 25, 26, SHIRTD); R(d, 14, 25, 24, 27, SHIRTD); R(d, 12, 25, 14, 27, SK)
    R(d, 9, 25, 11, 26, (40, 40, 46)); P(d, 10, 25, (224, 70, 70))
    R(d, 21, 13, 25, 15, SKD)
    R(d, 17, 3, 26, 13, SK)
    R(d, 16, 2, 27, 5, HAIR); R(d, 23, 5, 27, 11, HAIR); R(d, 17, 5, 18, 5, HAIR)
    if blink:
        R(d, 18, 8, 20, 8, (30, 24, 34))
    else:
        R(d, 19, 7, 19, 9, (30, 24, 34)); P(d, 20, 7, WHITE)
    R(d, 18, 6, 20, 6, HAIR)
    R(d, 16, 9, 16, 10, SKD); P(d, 18, 11, (176, 92, 84)); R(d, 24, 8, 24, 9, SKD)
    return im


def boy_sit_shock():
    """Sentado, de susto: olho arregalado, boca aberta, cabelo em pé (pose nova)."""
    im = boy_sit(); d = ImageDraw.Draw(im)
    R(d, 17, 6, 21, 10, SK)
    R(d, 18, 6, 20, 9, WHITE); R(d, 19, 7, 19, 8, BLACK)
    R(d, 17, 11, 18, 12, (120, 40, 50))
    for x in (17, 20, 23, 26):
        LN(d, [(x, 2), (x - 1, 0)], HAIR)
    return im


def boy_float(fr):
    im, d = SP(40, 40)
    w = fr % 2
    for (x0, y0, x1, y1) in [(18, 25, 10, 36 + w), (22, 25, 30, 34 - w)]:
        LN(d, [x0, y0, x1, y1], PANTS, 3)
        R(d, x1 - 2, y1, x1 + 1, y1 + 1, SHOE)
    R(d, 16, 13, 24, 26, SHIRT); R(d, 23, 13, 24, 26, SHIRTD)
    for (x0, y0, x1, y1) in [(16, 15, 6, 8 + w * 3), (24, 15, 34, 11 - w * 3)]:
        LN(d, [x0, y0, x1, y1], SHIRT, 3)
        R(d, x1 - 1, y1 - 1, x1 + 1, y1 + 1, SK)
    R(d, 15, 2, 25, 12, SK); R(d, 14, 1, 26, 4, HAIR); R(d, 14, 2, 15, 6, HAIR); R(d, 25, 2, 26, 6, HAIR)
    R(d, 17, 6, 19, 8, WHITE); R(d, 21, 6, 23, 8, WHITE)
    px = 18 + (fr // 2) % 2
    P(d, px, 7, BLACK); P(d, px + 4, 7, BLACK)
    LN(d, [17, 5, 19, 4], HAIR); LN(d, [21, 4, 23, 5], HAIR)
    R(d, 19, 10, 21, 11, (120, 40, 50))
    return im


def boy_float_look(fr):
    """Flutuando, olhando de lado para a bolha de café, olhos vesgos (pose nova)."""
    im = boy_float(fr); d = ImageDraw.Draw(im)
    R(d, 17, 6, 19, 8, WHITE); R(d, 21, 6, 23, 8, WHITE)
    P(d, 19, 7, BLACK); P(d, 21, 7, BLACK)
    R(d, 19, 10, 21, 10, (120, 40, 50))
    return im


def boy_dizzy(fr):
    im, d = SP(36, 34)
    sway = [-1, 0, 1, 0][fr % 4]
    LN(d, [14, 24, 6, 30], PANTS, 4); LN(d, [22, 24, 30, 30], PANTS, 4)
    R(d, 3, 30, 8, 32, SHOE); R(d, 28, 30, 33, 32, SHOE)
    R(d, 12, 13, 24, 26, SHIRT); R(d, 22, 13, 24, 26, SHIRTD)
    LN(d, [12, 15, 6, 25], SHIRTD, 3); LN(d, [24, 15, 30, 25], SHIRTD, 3)
    R(d, 5, 25, 7, 27, SK); R(d, 29, 25, 31, 27, SK)
    hx = 18 + sway
    R(d, hx - 6, 1, hx + 5, 11, SK); R(d, hx - 7, 0, hx + 6, 3, HAIR)
    R(d, hx - 7, 2, hx - 6, 6, HAIR); R(d, hx + 5, 2, hx + 6, 6, HAIR)
    offs = [(-1, 0), (0, -1), (1, 0), (0, 1)]
    for ex in (hx - 3, hx + 2):
        R(d, ex - 1, 5, ex + 1, 7, WHITE)
        ox, oy = offs[fr % 4]
        P(d, ex + ox, 6 + oy, BLACK)
    for k, yy in enumerate([9, 10, 9, 10, 9]):
        P(d, hx - 2 + k, yy, (170, 70, 70))
    return im


# ------------------------------------------------------------------ gato
def cat_lie(fr):
    im, d = SP(26, 16)
    br = fr % 2
    tip = [24, 25][fr % 2]
    LN(d, [(20, 12), (23, 12), (24, 9), (tip, 6)], CAT, 2)
    P(d, tip, 5, CATD)
    d.ellipse([6, 6 + br, 21, 15], fill=A(CAT))
    for x in (10, 13, 16):
        LN(d, [(x, 6 + br), (x, 9 + br)], CATD)
    d.ellipse([0, 6, 9, 14], fill=A(CAT))
    d.polygon([(1, 7), (2, 3), (5, 6)], fill=A(CAT)); d.polygon([(5, 6), (7, 3), (9, 7)], fill=A(CAT))
    P(d, 2, 5, PINK); P(d, 7, 5, PINK)
    LN(d, [(2, 10), (3, 10)], BLACK); P(d, 0, 11, PINK)
    R(d, 2, 12, 4, 12, CATL)
    R(d, 3, 14, 6, 15, CATL); R(d, 9, 14, 12, 15, CATL)
    return im


def cat_air(fr, mode='swim', flip=False):
    im, d = SP(30, 22)
    k = fr % 4
    fdx = [-3, 0, 3, 0][k]; bdx = [3, 0, -3, 0][k]
    if mode == 'spread':
        fdx, bdx = -4, 4
    tail = [(22, 11), (26, 9), (28, 5)] if k % 2 == 0 else [(22, 11), (26, 11), (28, 8)]
    LN(d, tail, CAT, 2)
    legs = [(10, 14, 10 + fdx - (4 if mode == 'spread' else 0), 20), (13, 15, 13 + fdx, 21),
            (19, 15, 19 + bdx, 21), (22, 14, 22 + bdx + (4 if mode == 'spread' else 0), 20)]
    for (x0, y0, x1, y1) in legs:
        LN(d, [(x0, y0), (x1, y1)], CAT, 2)
        R(d, x1 - 1, y1, x1 + 1, y1 + 1, CATL)
    d.ellipse([7, 7, 23, 16], fill=A(CAT))
    for x in (12, 15, 18):
        LN(d, [(x, 7), (x, 10)], CATD)
    d.ellipse([1, 4, 11, 13], fill=A(CAT))
    d.polygon([(2, 5), (3, 0), (6, 4)], fill=A(CAT)); d.polygon([(6, 4), (9, 0), (11, 5)], fill=A(CAT))
    P(d, 3, 2, PINK); P(d, 9, 2, PINK)
    R(d, 3, 6, 5, 8, WHITE); R(d, 7, 6, 9, 8, WHITE)
    P(d, 4, 7, BLACK); P(d, 8, 7, BLACK)
    P(d, 1, 9, PINK)
    if mode != 'swim':
        R(d, 3, 11, 5, 12, (120, 40, 50))
    else:
        R(d, 3, 11, 4, 11, (120, 40, 50))
    if flip:
        im = im.transpose(Image.FLIP_LEFT_RIGHT)
    return im


def cat_stand(sq=0):
    im, d = SP(24, 18)
    for x in (6, 9, 15, 18):
        R(d, x, 11 + sq, x + 1, 17, CAT)
        R(d, x, 16, x + 1, 17, CATL)
    d.ellipse([5, 5 + sq, 20, 13 + sq], fill=A(CAT))
    for x in (9, 12, 15):
        LN(d, [(x, 5 + sq), (x, 8 + sq)], CATD)
    LN(d, [(20, 9 + sq), (22, 7 + sq), (23, 3 + sq)], CAT, 2)
    d.ellipse([0, 3 + sq, 9, 11 + sq], fill=A(CAT))
    d.polygon([(1, 4 + sq), (2, 0 + sq), (5, 3 + sq)], fill=A(CAT)); d.polygon([(5, 3 + sq), (7, 0 + sq), (9, 4 + sq)], fill=A(CAT))
    R(d, 2, 6 + sq, 3, 7 + sq, WHITE); R(d, 6, 6 + sq, 7, 7 + sq, WHITE)
    P(d, 2, 7 + sq, BLACK); P(d, 6, 7 + sq, BLACK); P(d, 0, 8 + sq, PINK)
    return im


def cat_front(blink=False, smug=False):
    im, d = SP(20, 20)
    d.ellipse([4, 9, 15, 19], fill=A(CAT)); R(d, 7, 12, 12, 19, CATL)
    R(d, 6, 17, 8, 19, CATL); R(d, 11, 17, 13, 19, CATL)
    LN(d, [(15, 16), (18, 14), (18, 11)], CAT, 2)
    d.ellipse([3, 2, 16, 11], fill=A(CAT))
    d.polygon([(3, 5), (4, 0), (8, 3)], fill=A(CAT)); d.polygon([(11, 3), (15, 0), (16, 5)], fill=A(CAT))
    P(d, 4, 2, PINK); P(d, 15, 2, PINK)
    for ex in (6, 11):
        if blink:
            R(d, ex, 6, ex + 2, 6, BLACK)
        else:
            R(d, ex, 5, ex + 2, 7, (255, 244, 170))
            P(d, ex + 1, 6, BLACK)
            R(d, ex, 5, ex + 2, 5 + (1 if smug else 0), CATD)
    R(d, 9, 8, 10, 8, PINK); LN(d, [(8, 9), (9, 10), (10, 10), (11, 9)], (120, 60, 50))
    LN(d, [(0, 8), (3, 8)], (240, 230, 220)); LN(d, [(16, 8), (19, 8)], (240, 230, 220))
    for x in (7, 12):
        LN(d, [(x, 3), (x, 4)], CATD)
    return im


# ------------------------------------------------------------------ fundo e luz
def make_bg():
    r = np.random.default_rng(3)
    im = Image.new('RGB', (LW, LH), (0, 0, 0)); d = ImageDraw.Draw(im)
    d.polygon([(0, 0), (LW, 0), (113, 8), (12, 8)], fill=(120, 76, 62))
    d.polygon([(0, 0), (12, 8), (12, 62), (0, 84)], fill=(172, 108, 78))
    d.polygon([(LW, 0), (113, 8), (113, 62), (LW, 84)], fill=(156, 98, 72))
    for y in range(8, 63):
        f = (y - 8) / 54
        d.line([(12, y), (112, y)], fill=(int(232 - 26 * f), int(172 - 32 * f), int(114 - 20 * f)))
    for _ in range(260):
        x = int(r.integers(12, 113)); y = int(r.integers(8, 46)); k = int(r.integers(-8, 9))
        c = im.getpixel((x, y)); d.point((x, y), fill=(c[0] + k, c[1] + k, c[2] + k))
    d.rectangle([12, 46, 112, 61], fill=(142, 86, 54)); d.line([(12, 46), (112, 46)], fill=(196, 132, 84))
    for x in range(20, 112, 14):
        d.line([(x, 49), (x, 59)], fill=(112, 66, 42))
    d.rectangle([12, 60, 112, 62], fill=(86, 50, 34))
    fm = Image.new('L', (LW, LH), 0)
    ImageDraw.Draw(fm).polygon([(0, 84), (12, 62), (113, 62), (LW, 84), (LW, LH), (0, LH)], fill=255)
    fl = Image.new('RGB', (LW, LH)); fd = ImageDraw.Draw(fl)
    vp = (62.5, 20)
    xs = [-70 + k * 10 for k in range(0, 30)]
    tones = [(176, 112, 66), (166, 104, 60), (182, 118, 72), (170, 108, 62)]
    for k in range(len(xs) - 1):
        fd.polygon([vp, (xs[k], LH), (xs[k + 1], LH)], fill=tones[k % 4])
    for xk in xs:
        fd.line([vp, (xk, LH)], fill=(122, 74, 44))
    for y in (67, 73, 80, 88, 97, 107):
        for k in range(len(xs) - 1):
            if r.random() < 0.45:
                xa = vp[0] + (xs[k] - vp[0]) * (y - vp[1]) / (LH - vp[1])
                xb = vp[0] + (xs[k + 1] - vp[0]) * (y - vp[1]) / (LH - vp[1])
                fd.line([(xa, y), (xb, y)], fill=(122, 74, 44))
    im.paste(fl, (0, 0), fm)
    d.ellipse([14, 86, 90, 107], fill=(120, 38, 40))
    d.ellipse([17, 88, 87, 105], fill=(226, 200, 150))
    d.ellipse([20, 90, 84, 103], fill=(166, 56, 52))
    d.ellipse([28, 92, 76, 101], fill=(226, 200, 150))
    d.ellipse([31, 93, 73, 100], fill=(190, 72, 60))
    for x in range(36, 70, 8):
        d.polygon([(x, 96), (x + 3, 94), (x + 6, 96), (x + 3, 98)], fill=(226, 200, 150))
    d.rectangle([79, 11, 109, 43], fill=(96, 58, 40))
    for y in range(13, 42):
        f = (y - 13) / 29
        d.line([(81, y), (107, y)], fill=(int(150 + 105 * f), int(86 + 130 * f), int(150 - 20 * f)))
    d.ellipse([88, 28, 102, 42], fill=(255, 196, 120)); d.ellipse([91, 31, 99, 39], fill=(255, 238, 190))
    for (x, w_, h_) in [(81, 5, 9), (86, 4, 14), (91, 6, 7), (98, 4, 12), (102, 6, 8)]:
        d.rectangle([x, 41 - h_, x + w_, 41], fill=(122, 64, 98))
    d.line([(94, 13), (94, 41)], fill=(96, 58, 40)); d.line([(81, 27), (107, 27)], fill=(96, 58, 40))
    d.rectangle([77, 43, 111, 45], fill=(120, 74, 48))
    d.rectangle([76, 9, 112, 10], fill=(110, 66, 42))
    d.rectangle([78, 10, 85, 44], fill=(170, 68, 54)); d.rectangle([104, 10, 111, 44], fill=(170, 68, 54))
    for x in (80, 83, 106, 109):
        d.line([(x, 11), (x, 43)], fill=(132, 48, 42))
    d.rectangle([48, 14, 70, 31], fill=(110, 66, 42))
    d.rectangle([50, 16, 68, 29], fill=(242, 206, 130))
    d.ellipse([56, 18, 63, 25], fill=(224, 100, 64)); d.polygon([(50, 29), (58, 22), (68, 29)], fill=(124, 150, 100))
    d.rectangle([18, 53, 48, 66], fill=WOOD); d.rectangle([18, 53, 48, 55], fill=WOODL); d.rectangle([18, 65, 48, 66], fill=WOODD)
    d.line([(33, 56), (33, 64)], fill=WOODD); d.rectangle([30, 59, 31, 60], fill=(230, 190, 100)); d.rectangle([35, 59, 36, 60], fill=(230, 190, 100))
    d.rectangle([20, 67, 23, 68], fill=WOODD); d.rectangle([43, 67, 46, 68], fill=WOODD)
    return im


def make_light():
    L = np.zeros((LH, LW, 3), np.float32)
    m = Image.new('L', (LW, LH), 0); md = ImageDraw.Draw(m)
    md.polygon([(78, 63), (106, 63), (96, 104), (46, 104)], fill=255)
    md.polygon([(80, 44), (108, 44), (112, 62), (76, 62)], fill=140)
    m = np.asarray(m.filter(ImageFilter.GaussianBlur(2.5)), np.float32) / 255
    L += m[..., None] * np.array([0.42, 0.24, 0.06], np.float32)
    yy, xx = np.mgrid[0:LH, 0:LW].astype(np.float32)
    g = np.clip(1 - np.sqrt(((xx - 94) / 34) ** 2 + ((yy - 30) / 30) ** 2), 0, 1) ** 2
    L += g[..., None] * np.array([0.5, 0.3, 0.08], np.float32)
    return L


BG = make_bg()
LUZ = make_light()

# ------------------------------------------------------------------ catálogo de poses (nome usado no JSON)
_c = {}


def _cache(k, fn):
    if k not in _c:
        _c[k] = fn()
    return _c[k]


POSES = {
    'sofa': lambda fr: _cache('sofa', sofa_sprite),
    'tv': lambda fr: _cache(('tv', fr % 480), lambda: tv_sprite(fr)),
    'mesa': lambda fr: _cache('mesa', table_sprite),
    'mesa_rachada': lambda fr: _cache('mesa_r', table_cracked),
    'xicara_cheia': lambda fr: _cache('xc', lambda: cup_sprite(1.0)),
    'xicara_vazia': lambda fr: _cache('xv', lambda: cup_sprite(0.0)),
    'rapaz_sentado': lambda fr: _cache(('bs', fr % 40 < 2), lambda: boy_sit(fr % 40 < 2)),
    'rapaz_susto': lambda fr: _cache('bss', boy_sit_shock),
    'rapaz_flutua': lambda fr: _cache(('bf', fr % 8), lambda: boy_float(fr)),
    'rapaz_vesgo': lambda fr: _cache(('bfl', fr % 8), lambda: boy_float_look(fr)),
    'rapaz_tonto': lambda fr: _cache(('bd', fr % 4), lambda: boy_dizzy(fr)),
    'gato_deitado': lambda fr: _cache(('cl', (fr // 6) % 2), lambda: cat_lie(fr // 6)),
    'gato_assustado': lambda fr: _cache(('cs', fr % 4), lambda: cat_air(fr, 'spread')),
    'gato_nada': lambda fr: _cache(('cw', (fr // 2) % 4), lambda: cat_air(fr // 2, 'swim', True)),
    'gato_amassado': lambda fr: _cache('cq', lambda: cat_stand(2)),
    'gato_em_pe': lambda fr: _cache('ct', lambda: cat_stand(0)),
    'gato_frente': lambda fr: _cache(('cf', fr % 30 < 2), lambda: cat_front(fr % 30 < 2)),
    'gato_convencido': lambda fr: _cache('cfs', lambda: cat_front(False, True)),
}


# ------------------------------------------------------------------ extras (bolha de café, respingo, vazio)
def bubble_big():
    im, d = SP(9, 9)
    d.ellipse([0, 0, 8, 8], fill=A(COFFEE)); d.ellipse([1, 1, 7, 7], fill=A((124, 72, 42)))
    P(d, 2, 2, (230, 200, 170)); P(d, 3, 2, (190, 150, 120))
    return im


def splash():
    im, d = SP(13, 11)
    for (x, y, r) in [(6, 5, 3), (2, 2, 1), (11, 3, 1), (1, 8, 1), (10, 9, 1), (6, 0, 1)]:
        d.ellipse([x - r, y - r, x + r, y + r], fill=A(COFFEE))
    return im


POSES.update({
    'bolha': lambda fr: _cache('bb', bubble_big),
    'respingo': lambda fr: _cache('sp', splash),
    'nada': lambda fr: _cache('nada', lambda: SP(1, 1)[0]),
})
