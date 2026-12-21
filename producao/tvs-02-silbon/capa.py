# Capa do Meio-dia 02 (El Silbón). Fundo: quadro limpo do susto (sem legenda), gerado com
#   QS="&limpo=1" node producao/render_pw.mjs tvs-02-silbon stills 77.9
# Uso: python3 producao/tvs-02-silbon/capa.py  →  producao/capa_tvs02_silbon.jpg
import os
from PIL import Image, ImageDraw, ImageFont, ImageFilter

A = os.path.dirname(os.path.abspath(__file__))
INTER = '/usr/share/fonts/opentype/inter/InterDisplay-%s.otf'
MONO = '/usr/share/fonts/truetype/jetbrains-mono/JetBrainsMono-ExtraBold.ttf'
CX, LARG = 500, 790   # área segura do TikTok: x 80–920 (com folga)
BRANCO, AMAR, VERDE = (242, 242, 234), (255, 210, 31), (125, 255, 138)

img = Image.open(os.path.join(A, 'stills', 't_77.9.png')).convert('RGB')
W, H = img.size
# escurece de cima para baixo (texto legível sobre o céu e as pernas do Silbón; o rosto do Davi fica limpo embaixo)
sombra = Image.new('L', (W, H), 0); d = ImageDraw.Draw(sombra)
for y in range(H):
    k = max(0.0, 1 - y / 760); d.line([(0, y), (W, y)], fill=int(215 * min(1, k * 1.25)))
img = Image.composite(Image.new('RGB', (W, H), (6, 8, 12)), img, sombra)
g = ImageDraw.Draw(img)


def texto(y, s, fonte, px, cor, contorno=10, sombra_px=0):
    f = ImageFont.truetype(fonte, px)
    while g.textlength(s, font=f) > LARG: px -= 4; f = ImageFont.truetype(fonte, px)
    x = CX - g.textlength(s, font=f) / 2
    if sombra_px:
        cam = Image.new('RGBA', (W, H), (0, 0, 0, 0)); ImageDraw.Draw(cam).text((x, y), s, font=f, fill=(0, 0, 0, 230))
        b = cam.filter(ImageFilter.GaussianBlur(sombra_px)); img.paste(b, (0, 0), b)
    g.text((x, y), s, font=f, fill=cor, stroke_width=contorno, stroke_fill=(10, 8, 12))
    return y + px


f = ImageFont.truetype(MONO, 40); et = 'CH 02 · VENEZUELA'; lw = g.textlength(et, font=f)
g.rectangle([CX - lw / 2 - 22, 190, CX + lw / 2 + 22, 250], fill=(0, 0, 0))
g.text((CX - lw / 2, 196), et, font=f, fill=VERDE)

y = texto(290, 'SE O ASSOBIO PARECE LONGE…', INTER % 'Black', 70, BRANCO)
y = texto(y + 16, 'ELE TÁ PERTO.', INTER % 'Black', 130, AMAR, contorno=12, sombra_px=18)
texto(y + 30, 'VOCÊ CORRERIA?', INTER % 'ExtraBold', 60, BRANCO, contorno=8)

saida = os.path.join(A, '..', 'capa_tvs02_silbon.jpg')
img.save(saida, quality=92); print('ok', os.path.abspath(saida), img.size)
