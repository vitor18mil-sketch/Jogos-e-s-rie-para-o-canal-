# Capa do Noite 01 (Natal: Krampus x Tomte). Fundo: quadro limpo do Krampus com o cesto (sem legenda), gerado com
#   QS="&limpo=1" node producao/render_pw.mjs tvs-noite-01-natal stills 47.8
# Uso: python3 producao/tvs-noite-01-natal/capa.py  →  producao/capa_tvsN01_natal.jpg
import os
from PIL import Image, ImageDraw, ImageFont, ImageFilter

A = os.path.dirname(os.path.abspath(__file__))
INTER = '/usr/share/fonts/opentype/inter/InterDisplay-%s.otf'
MONO = '/usr/share/fonts/truetype/jetbrains-mono/JetBrainsMono-ExtraBold.ttf'
CX, LARG = 500, 790   # área segura do TikTok: x 80–920 (com folga)
BRANCO, AMAR, VERDE = (242, 242, 234), (255, 210, 31), (125, 255, 138)

img = Image.open(os.path.join(A, 'stills', 't_47.8.png')).convert('RGB')
W, H = img.size
# escurece embaixo (texto sobre os sinos e as pernas; o rosto do Krampus fica limpo em cima)
sombra = Image.new('L', (W, H), 0); d = ImageDraw.Draw(sombra)
for y in range(H):
    k = max(0.0, (y - 1000) / 380); d.line([(0, y), (W, y)], fill=int(225 * min(1, k)))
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


f = ImageFont.truetype(MONO, 40); et = 'NOITE 01 · ESPECIAL DE NATAL'; lw = g.textlength(et, font=f)
g.rectangle([CX - lw / 2 - 22, 150, CX + lw / 2 + 22, 210], fill=(0, 0, 0))
g.text((CX - lw / 2, 156), et, font=f, fill=VERDE)

y = texto(1230, 'SE OUVIR SINOS NO NATAL…', INTER % 'Black', 66, BRANCO)
y = texto(y + 16, 'NÃO SAIA', INTER % 'Black', 140, AMAR, contorno=12, sombra_px=18)
y = texto(y + 4, 'DA CASA.', INTER % 'Black', 140, AMAR, contorno=12, sombra_px=18)
saida = os.path.join(A, '..', 'capa_tvsN01_natal.jpg')
img.save(saida, quality=92); print('ok', os.path.abspath(saida), img.size)
