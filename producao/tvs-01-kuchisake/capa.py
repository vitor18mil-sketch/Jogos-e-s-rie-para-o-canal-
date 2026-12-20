# Capa do Meio-dia 01 (Kuchisake-onna). Fundo: quadro limpo do vídeo (sem legenda), gerado com
#   QS="&limpo=1" node producao/render_pw.mjs producao/tvs-01-kuchisake stills 91
# Uso: python3 producao/tvs-01-kuchisake/capa.py  →  producao/capa_tvs01_kuchisake.jpg
import os
from PIL import Image, ImageDraw, ImageFont, ImageFilter

A = os.path.dirname(os.path.abspath(__file__))
INTER = '/usr/share/fonts/opentype/inter/InterDisplay-%s.otf'
MONO = '/usr/share/fonts/truetype/jetbrains-mono/JetBrainsMono-ExtraBold.ttf'
CX, LARG = 500, 840   # área segura do TikTok: x 80–920, texto até y 1500
BRANCO, VERM, VERDE = (242, 242, 234), (255, 59, 59), (125, 255, 138)

img = Image.open(os.path.join(A, 'stills', 't_91.png')).convert('RGB')
W, H = img.size
# escurece de baixo para cima (texto legível sobre o casaco)
sombra = Image.new('L', (W, H), 0); d = ImageDraw.Draw(sombra)
for y in range(H):
    k = max(0.0, (y - 760) / (H - 760)); d.line([(0, y), (W, y)], fill=int(235 * min(1, k * 1.35)))
img = Image.composite(Image.new('RGB', (W, H), (8, 6, 12)), img, sombra)
g = ImageDraw.Draw(img)


def texto(y, s, fonte, px, cor, contorno=10, sombra_px=0):
    f = ImageFont.truetype(fonte, px)
    while g.textlength(s, font=f) > LARG: px -= 4; f = ImageFont.truetype(fonte, px)
    x = CX - g.textlength(s, font=f) / 2
    if sombra_px:   # brilho escuro atrás
        cam = Image.new('RGBA', (W, H), (0, 0, 0, 0)); ImageDraw.Draw(cam).text((x, y), s, font=f, fill=(0, 0, 0, 230))
        img.paste(cam.filter(ImageFilter.GaussianBlur(sombra_px)), (0, 0), cam.filter(ImageFilter.GaussianBlur(sombra_px)))
    g.text((x, y), s, font=f, fill=cor, stroke_width=contorno, stroke_fill=(10, 8, 12))
    return y + px


# etiqueta de teletexto (mesma linguagem da roleta de TVs)
f = ImageFont.truetype(MONO, 40); et = 'CH 01 · JAPÃO'; lw = g.textlength(et, font=f)
g.rectangle([CX - lw / 2 - 22, 950, CX + lw / 2 + 22, 1010], fill=(0, 0, 0))
g.text((CX - lw / 2, 956), et, font=f, fill=VERDE)

y = texto(1060, 'ELA VAI PERGUNTAR', INTER % 'Black', 78, BRANCO)
y = texto(y + 14, 'SE É BONITA.', INTER % 'Black', 128, VERM, contorno=12, sombra_px=18)
texto(y + 36, 'O QUE VOCÊ RESPONDE?', INTER % 'ExtraBold', 60, BRANCO, contorno=8)

saida = os.path.join(A, '..', 'capa_tvs01_kuchisake.jpg')
img.save(saida, quality=92); print('ok', os.path.abspath(saida), img.size)
