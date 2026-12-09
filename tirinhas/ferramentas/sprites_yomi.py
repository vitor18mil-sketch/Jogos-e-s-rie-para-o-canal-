"""Sprites em pixel art (desenhados por código) do mito de Izanagi e Izanami, para o teste do estilo 2D.

Roupas inspiradas no Japão antigo (período Kofun): túnica branca de mangas largas, hakama amarrada
abaixo do joelho, cabelo em "mizura" (dois laços ao lado das orelhas), contas magatama, espada reta.
Uso: python3 tirinhas/ferramentas/sprites_yomi.py  -> tirinhas/sprites/*.png
"""
import os
from PIL import Image, ImageDraw

AQUI = os.path.dirname(os.path.abspath(__file__))
SAIDA = os.path.join(AQUI, '..', 'sprites')

PELE = (236, 200, 164); PELES = (204, 160, 128)
CAB = (26, 22, 28); CORDAO = (220, 214, 200)
BRANCO = (236, 232, 220); BRANCOS = (196, 190, 178); BRANCOE = (160, 154, 146)
HAKAMA = (214, 208, 196); HAKAMAS = (170, 164, 154)
VERMELHO = (150, 44, 40); VERDE = (60, 170, 110); PRETO = (16, 14, 18)
FERRO = (150, 156, 164)


def A(c, a=255):
    return tuple(c) + (a,)


def izanagi(pose='tocha'):
    """Izanagi em pé, 3/4 para a direita. pose: 'tocha' (braço erguido) ou 'empurra' (braços à frente)."""
    im = Image.new('RGBA', (30, 54), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    R = lambda x0, y0, x1, y1, c: d.rectangle([x0, y0, x1, y1], fill=A(c))
    # hakama (calça larga) e pernas amarradas
    d.polygon([(9, 31), (21, 31), (23, 43), (16, 43), (15, 36), (14, 43), (7, 43)], fill=A(HAKAMA))
    d.polygon([(17, 31), (21, 31), (23, 43), (18, 43)], fill=A(HAKAMAS))
    R(8, 43, 13, 43, VERMELHO); R(17, 43, 22, 43, VERMELHO)
    R(9, 44, 12, 49, HAKAMAS); R(18, 44, 21, 49, HAKAMAS)
    R(8, 50, 13, 52, PRETO); R(17, 50, 23, 52, PRETO)
    # túnica
    d.polygon([(9, 16), (21, 16), (22, 32), (8, 32)], fill=A(BRANCO))
    d.polygon([(17, 16), (21, 16), (22, 32), (18, 32)], fill=A(BRANCOS))
    d.line([(15, 16), (12, 24)], fill=A(BRANCOE)); d.line([(15, 16), (18, 22)], fill=A(BRANCOE))
    R(8, 27, 22, 28, VERMELHO)
    # espada reta na cintura (lado esquerdo da imagem)
    d.line([(9, 27), (4, 41)], fill=A(FERRO), width=1); R(9, 25, 11, 27, (110, 80, 50))
    # manga esquerda (pendurada)
    d.polygon([(9, 17), (5, 19), (3, 30), (8, 31), (9, 24)], fill=A(BRANCO))
    R(4, 30, 6, 32, PELE)
    if pose == 'tocha':
        d.polygon([(20, 17), (24, 17), (27, 6), (25, 4), (22, 10), (21, 16)], fill=A(BRANCOS))
        R(24, 2, 26, 4, PELE)          # mão erguida segurando o dente do pente
        R(25, 0, 25, 2, (120, 80, 40))
    else:
        d.polygon([(20, 17), (24, 18), (29, 22), (28, 25), (22, 22)], fill=A(BRANCOS))
        R(27, 22, 29, 25, PELE)
    # pescoço, contas magatama
    R(13, 13, 17, 16, PELES)
    for x in (11, 13, 15, 17, 19):
        R(x, 17, x, 18, VERDE)
    # cabeça
    R(10, 4, 20, 13, PELE); R(18, 5, 20, 13, PELES)
    R(9, 2, 21, 5, CAB); R(9, 5, 10, 8, CAB); R(20, 5, 21, 7, CAB)
    for (cx, cy) in ((8, 10), (22, 10)):            # mizura: laços de cabelo ao lado das orelhas
        d.ellipse([cx - 2, cy - 1, cx + 2, cy + 5], fill=A(CAB))
        R(cx - 1, cy + 1, cx + 1, cy + 1, CORDAO)
    R(13, 8, 14, 8, PRETO); R(17, 8, 18, 8, PRETO)
    R(12, 7, 14, 7, CAB); R(16, 7, 18, 7, CAB)
    R(15, 9, 15, 10, PELES); R(14, 11, 17, 11, (170, 110, 100))
    return im


def izanagi_costas():
    """Izanagi de costas, braço direito erguido com a chama (para a cena por cima do ombro)."""
    im = Image.new('RGBA', (30, 54), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    R = lambda x0, y0, x1, y1, c: d.rectangle([x0, y0, x1, y1], fill=A(c))
    d.polygon([(9, 31), (21, 31), (23, 43), (16, 43), (15, 36), (14, 43), (7, 43)], fill=A(HAKAMAS))
    R(8, 43, 13, 43, VERMELHO); R(17, 43, 22, 43, VERMELHO)
    R(9, 44, 12, 49, HAKAMAS); R(18, 44, 21, 49, HAKAMAS); R(8, 50, 13, 52, PRETO); R(17, 50, 22, 52, PRETO)
    d.polygon([(9, 16), (21, 16), (22, 32), (8, 32)], fill=A(BRANCOS))
    d.line([(15, 17), (15, 31)], fill=A(BRANCOE)); R(8, 27, 22, 28, VERMELHO)
    d.polygon([(9, 17), (5, 19), (3, 30), (8, 31), (9, 24)], fill=A(BRANCOS)); R(4, 30, 6, 32, PELES)
    d.polygon([(20, 17), (24, 17), (27, 6), (25, 4), (22, 10), (21, 16)], fill=A(BRANCOE))
    R(24, 2, 26, 4, PELES); R(25, 0, 25, 2, (120, 80, 40))
    d.line([(21, 27), (27, 40)], fill=A(FERRO))
    R(13, 13, 17, 16, PELES)
    R(10, 2, 20, 13, CAB)                              # nuca: só cabelo
    for (cx, cy) in ((8, 10), (22, 10)):
        d.ellipse([cx - 2, cy - 1, cx + 2, cy + 5], fill=A(CAB)); R(cx - 1, cy + 1, cx + 1, cy + 1, CORDAO)
    return im


def izanami_yomi():
    """Izanami em Yomi: sentada, curvada, o cabelo cobrindo o rosto. Sem gore; a decomposição é sugerida."""
    im = Image.new('RGBA', (32, 40), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    R = lambda x0, y0, x1, y1, c: d.rectangle([x0, y0, x1, y1], fill=A(c))
    ROUPA = (84, 76, 92); ROUPAS = (60, 54, 68); PELEM = (140, 150, 132); PELEMS = (104, 112, 98)
    d.polygon([(4, 39), (8, 24), (14, 18), (22, 18), (27, 26), (30, 39)], fill=A(ROUPA))
    d.polygon([(20, 18), (27, 26), (30, 39), (22, 39)], fill=A(ROUPAS))
    for (x, y) in ((9, 31), (15, 35), (24, 30), (12, 26), (26, 36)):   # rasgos/manchas
        R(x, y, x + 1, y, ROUPAS)
    R(10, 30, 13, 32, PELEM); R(20, 31, 23, 33, PELEM); R(12, 31, 13, 32, PELEMS)
    for (x, y) in ((11, 31), (21, 32)):
        R(x, y, x, y, (70, 76, 64))
    # cabeça curvada para a frente, cabelo longo caindo sobre o rosto
    d.ellipse([10, 8, 22, 20], fill=A(CAB))
    d.polygon([(10, 13), (7, 30), (11, 30), (13, 20)], fill=A(CAB))
    d.polygon([(22, 13), (25, 31), (21, 30), (19, 20)], fill=A(CAB))
    d.polygon([(12, 17), (20, 17), (19, 27), (13, 27)], fill=A(CAB))
    R(15, 18, 15, 25, PELEMS)                       # uma fresta do rosto, sem detalhe
    R(17, 21, 17, 21, (210, 220, 200))              # um brilho de olho
    return im


def main():
    os.makedirs(SAIDA, exist_ok=True)
    izanagi('tocha').save(os.path.join(SAIDA, 'izanagi_tocha.png'))
    izanagi('empurra').save(os.path.join(SAIDA, 'izanagi_empurra.png'))
    izanagi_costas().save(os.path.join(SAIDA, 'izanagi_costas.png'))
    izanami_yomi().save(os.path.join(SAIDA, 'izanami_yomi.png'))
    print('ok', sorted(os.listdir(SAIDA)))


if __name__ == '__main__':
    main()
